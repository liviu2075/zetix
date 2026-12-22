#!/usr/bin/env python3
"""Real-browser before/after measurement for Zetix Phase 3.

Usage: python3 tests/measure-phase3-browser.py <before-main.js> [after-main.js]
Requires headless Firefox with Marionette and MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1
(local profiling + chrome context). Serves temporary copies of the site on
127.0.0.1 and measures hero idle, hero active, scroll and Proof scenarios in a
fresh Firefox process per (version, scenario).

Metrics:
  * frame intervals from requestAnimationFrame timestamps
  * scripting / layout / DOM / graphics CPU from Firefox profiler samples
  * rendering markers (RefreshDriverTick, rAF callbacks, Styles, Reflow)
  * retained content-process RSS delta across the measured window
"""
import json
import os
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import threading
import time
import http.server
import socketserver
import functools

SCENARIOS = ["hero-idle", "hero-active", "scroll", "proof"]
MEASURE_MS = 2000


class Marionette:
    def __init__(self, port, timeout=30):
        self.sock = socket.create_connection(("127.0.0.1", port), timeout=timeout)
        self.buf = b""
        self.id = 0

    def _readmsg(self):
        while b":" not in self.buf:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise RuntimeError("marionette closed")
            self.buf += chunk
        length, rest = self.buf.split(b":", 1)
        n = int(length)
        while len(rest) < n:
            chunk = self.sock.recv(1048576)
            if not chunk:
                raise RuntimeError("marionette closed mid-message")
            rest += chunk
        msg = json.loads(rest[:n])
        self.buf = rest[n:]
        return msg

    def hello(self):
        return self._readmsg()

    def cmd(self, name, params=None):
        self.id += 1
        payload = json.dumps([0, self.id, name, params or {}]).encode()
        self.sock.sendall(str(len(payload)).encode() + b":" + payload)
        while True:
            msg = self._readmsg()
            if len(msg) >= 2 and msg[0] == 1 and msg[1] == self.id:
                if msg[2]:
                    raise RuntimeError("%s: %s" % (name, msg[2]))
                return msg[3]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def find_free_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    return port


def build_site(root, name, main_src):
    dest = os.path.join(root, name)
    os.makedirs(dest)
    repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    shutil.copy2(os.path.join(repo, "index.html"), os.path.join(dest, "index.html"))
    for d in ("css", "assets", "js"):
        shutil.copytree(os.path.join(repo, d), os.path.join(dest, d))
    shutil.copy2(main_src, os.path.join(dest, "js", "main.js"))
    return dest


def wait_port(port, proc, timeout=20):
    end = time.time() + timeout
    while time.time() < end:
        if proc.poll() is not None:
            raise RuntimeError("firefox exited early with %s" % proc.returncode)
        try:
            s = socket.create_connection(("127.0.0.1", port), timeout=0.5)
            s.close()
            return
        except OSError:
            time.sleep(0.1)
    raise RuntimeError("timed out waiting for marionette on %d" % port)


def proc_children_map():
    out = {}
    for entry in os.listdir("/proc"):
        if not entry.isdigit():
            continue
        try:
            with open("/proc/%s/stat" % entry, "rb") as f:
                raw = f.read()
            # comm may contain spaces/parentheses; split after last ')'
            tail = raw.rsplit(b")", 1)[1].split()
            ppid = int(tail[1])
            out[int(entry)] = ppid
        except Exception:
            pass
    return out


def rss_bytes(pid):
    try:
        with open("/proc/%d/status" % pid, "r") as f:
            for line in f:
                if line.startswith("VmRSS:"):
                    return int(line.split()[1]) * 1024
    except Exception:
        pass
    return None


def rss_for_firefox_tree(root_pid):
    children = proc_children_map()
    descendants = set()
    changed = True
    while changed:
        changed = False
        for pid, ppid in children.items():
            if ppid == root_pid or ppid in descendants:
                if pid not in descendants:
                    descendants.add(pid)
                    changed = True
    return {pid: rss_bytes(pid) for pid in descendants}


ANALYZE_PROFILE_JS = r"""
const cb = arguments[arguments.length - 1];
const urlNeedle = arguments[0];
Services.profiler.getProfileDataAsync().then(p => {
  try {
    const all = [p].concat(p.processes || []);
    const active = all.find(pr => (pr.pages || []).some(x => (x.url || "").indexOf(urlNeedle) >= 0));
    if (!active) { cb({err: "content process not found"}); return; }
    const cats = (active.meta && active.meta.categories || []).map(c => c.name);
    const gm = (active.threads || []).find(t => t.name === "GeckoMain");
    if (!gm) { cb({err: "GeckoMain not found"}); return; }
    const s = gm.samples;
    const cols = s.schema;
    const data = s.data;
    const stackTable = gm.stackTable.data;
    const stackCols = gm.stackTable.schema;
    const frameTable = gm.frameTable.data;
    const fcols = gm.frameTable.schema;
    const strings = gm.stringTable;
    const byCat = {};
    const byFn = {};
    let total = 0;
    let canvasMs = 0;
    let sampleCount = 0;
    let firstT = null, lastT = null;
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const cpu = row[cols.threadCPUDelta] || 0;
      const tm = row[cols.time];
      if (firstT === null || tm < firstT) firstT = tm;
      if (lastT === null || tm > lastT) lastT = tm;
      if (cpu <= 0) continue;
      sampleCount++;
      total += cpu;
      let cat = "none";
      let fname = "none";
      const st = row[cols.stack];
      if (st != null && stackTable[st]) {
        let cur = st, depth = 0;
        while (cur != null && depth < 30) {
          const sr = stackTable[cur];
          const fr = sr[stackCols.frame];
          const f = frameTable[fr];
          if (f) {
            const ci = f[fcols.category];
            if (ci != null) {
              cat = cats[ci] || String(ci);
              const loc = f[fcols.location];
              fname = String(strings[loc] || ("loc" + loc));
              break;
            }
          }
          cur = sr[stackCols.prefix];
          depth++;
        }
      }
      byCat[cat] = (byCat[cat] || 0) + cpu;
      byFn[fname] = (byFn[fname] || 0) + cpu;
      if (fname.indexOf("CanvasRenderingContext2D.") === 0) canvasMs += cpu;
    }
    // Markers on content GeckoMain: pair split start/end (phase 2/3) and intervals (phase 1).
    const mk = gm.markers;
    const mcols = mk && mk.schema;
    const markerStats = {};
    if (mk && mk.data && mcols) {
      const wanted = /Paint|RefreshDriverTick|requestAnimationFrame|Styles|Reflow|ScriptExecution|Composite|Layer|GC/i;
      const open = {};
      for (let i = 0; i < mk.data.length; i++) {
        const row = mk.data[i];
        const nm = strings[row[mcols.name]] || String(row[mcols.name]);
        if (!wanted.test(nm)) continue;
        let ent = markerStats[nm];
        if (!ent) ent = markerStats[nm] = {count: 0, durMs: 0};
        const st = row[mcols.startTime], en = row[mcols.endTime], ph = row[mcols.phase];
        if (ph === 1 && typeof st === "number" && typeof en === "number" && en > st) {
          ent.count++;
          ent.durMs += en - st;
        } else if (ph === 2 && typeof st === "number" && st > 0) {
          open[nm] = st;
        } else if (ph === 3 && typeof en === "number" && en > 0 && open[nm] != null) {
          ent.count++;
          ent.durMs += en - open[nm];
          delete open[nm];
        }
      }
    }
    for (const k in markerStats) {
      markerStats[k].durMs = +markerStats[k].durMs.toFixed(2);
      markerStats[k].meanMs = markerStats[k].count ? +(markerStats[k].durMs / markerStats[k].count).toFixed(3) : 0;
    }

    // Parent-process renderer/compositor threads, Graphics category CPU.
    const parentGraphics = {totalMs: 0, threads: {}};
    const parentThreads = (p.threads || []);
    const graphicsIdx = cats.indexOf("Graphics");
    for (let ti = 0; ti < parentThreads.length; ti++) {
      const t = parentThreads[ti];
      if (!/Renderer|WR|Compositor|SwComposite|SceneBuilder|RenderBackend/i.test(t.name)) continue;
      const ts = t.samples;
      if (!ts || !ts.data || !ts.data.length) continue;
      const tcols = ts.schema;
      const tstack = t.stackTable.data;
      const tscols = t.stackTable.schema;
      const tframe = t.frameTable.data;
      const tfcols = t.frameTable.schema;
      let gms = 0;
      for (let i = 0; i < ts.data.length; i++) {
        const row = ts.data[i];
        const cpu = row[tcols.threadCPUDelta] || 0;
        if (cpu <= 0) continue;
        let isG = false;
        const st = row[tcols.stack];
        if (st != null && tstack[st]) {
          let cur = st, depth = 0;
          while (cur != null && depth < 30) {
            const sr = tstack[cur];
            const fr = sr[tscols.frame];
            const f = tframe[fr];
            if (f && f[tfcols.category] != null) {
              if (f[tfcols.category] === graphicsIdx) isG = true;
              break;
            }
            cur = sr[tscols.prefix];
            depth++;
          }
        }
        if (isG) gms += cpu;
      }
      if (gms > 0) {
        parentGraphics.totalMs += gms / 1e6;
        parentGraphics.threads[t.name] = +(gms / 1e6).toFixed(2);
      }
    }
    parentGraphics.totalMs = +parentGraphics.totalMs.toFixed(2);

    Services.profiler.StopProfiler();
    const catsMs = {};
    for (const k in byCat) catsMs[k] = +(byCat[k] / 1e6).toFixed(2);
    const topFns = Object.entries(byFn).sort((a, b) => b[1] - a[1]).slice(0, 12)
      .map(([k, v]) => [k, +(v / 1e6).toFixed(2)]);
    cb({
      pid: gm.pid,
      sampleCount,
      sampleRows: data.length,
      profilingStartTime: active.meta && active.meta.profilingStartTime,
      profilingEndTime: active.meta && active.meta.profilingEndTime,
      firstT, lastT,
      sampleWindowMs: (firstT !== null && lastT !== null) ? +(lastT - firstT).toFixed(1) : 0,
      totalCpuMs: +(total / 1e6).toFixed(2),
      canvasMs: +(canvasMs / 1e6).toFixed(2),
      categoriesMs: catsMs,
      topFns,
      markers: markerStats,
      parentGraphics
    });
  } catch (e) {
    cb({err: String(e), stack: String(e.stack)});
  }
}, e => cb({err: String(e)}));
"""


MEASURE_PAGE_JS = r"""
const cb = arguments[arguments.length - 1];
const scenario = arguments[0];
const duration = arguments[1];
const start = performance.now();
const ts = [];
const maxY = Math.max(0, document.documentElement.scrollHeight - innerHeight);
function frame(t) {
  ts.push(t);
  if (scenario === "scroll") {
    const p = Math.min(1, (t - start) / duration);
    window.scrollTo(0, p * maxY);
  }
  if (t - start < duration) requestAnimationFrame(frame);
  else {
    const ds = [];
    for (let i = 1; i < ts.length; i++) ds.push(ts[i] - ts[i - 1]);
    const sorted = ds.slice().sort((a, b) => a - b);
    const sum = ds.reduce((a, b) => a + b, 0);
    const q = p => sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] : 0;
    cb({
      frames: ts.length,
      elapsedMs: +(ts[ts.length - 1] - ts[0]).toFixed(1),
      fps: ds.length ? +(1000 * ds.length / sum).toFixed(2) : 0,
      intervalMeanMs: ds.length ? +(sum / ds.length).toFixed(3) : 0,
      intervalP50Ms: +q(0.5).toFixed(3),
      intervalP95Ms: +q(0.95).toFixed(3),
      intervalMaxMs: +(sorted.length ? sorted[sorted.length - 1] : 0).toFixed(3),
      over20ms: ds.filter(d => d > 20).length,
      over50ms: ds.filter(d => d > 50).length,
      innerWidth: innerWidth,
      innerHeight: innerHeight,
      scrollY: window.scrollY,
      maxY: maxY,
      flags: window.__X && window.__X.flags ? window.__X.flags() : null
    });
  }
}
requestAnimationFrame(frame);
"""


def measure_once(browser_exe, profile_root, base_url, version, scenario):
    port = find_free_port()
    profile = os.path.join(profile_root, "%s-%s-%d" % (version, scenario, port))
    os.makedirs(profile)
    with open(os.path.join(profile, "user.js"), "w") as f:
        f.write('user_pref("marionette.port", %d);\n' % port)
        f.write('user_pref("browser.shell.checkDefaultBrowser", false);\n')
        f.write('user_pref("browser.startup.homepage_override.mstone", "ignore");\n')
        f.write('user_pref("datareporting.policy.dataSubmissionEnabled", false);\n')
        f.write('user_pref("toolkit.telemetry.enabled", false);\n')
        f.write('user_pref("media.volume_scale", "0.0");\n')
    env = dict(os.environ, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS="1")
    proc = subprocess.Popen(
        [browser_exe, "--headless", "--no-remote", "--profile", profile, "--marionette"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env=env,
        start_new_session=True
    )
    m = None
    try:
        wait_port(port, proc)
        m = Marionette(port)
        m.hello()
        m.cmd("WebDriver:NewSession", {"capabilities": {"alwaysMatch": {"browserName": "firefox"}}})
        m.cmd("WebDriver:SetWindowRect", {"width": 1440, "height": 900})
        url = base_url + "/" + version + "/"
        m.cmd("WebDriver:Navigate", {"url": url})
        time.sleep(0.6)
        setup = {
            "hero-idle": "window.scrollTo(0, 0); return {y: window.scrollY};",
            "hero-active": "window.scrollTo(0, 0); var h=document.getElementById('hit'); if(h) h.click(); return {y: window.scrollY};",
            "scroll": "window.scrollTo(0, 0); return {y: window.scrollY};",
            "proof": "var pe=document.getElementById('proof'); if(pe) pe.scrollIntoView({block:'start'}); return {y: window.scrollY};",
        }[scenario]
        m.cmd("WebDriver:ExecuteScript", {"script": setup, "args": []})
        if scenario == "hero-active":
            # click schedules hand() at 2.2s; animation starts T0=3s later and runs 4s.
            # Warm-up profiling takes 1.5s, so the measured windows land inside 5.2-9.2s.
            time.sleep(3.7)
        else:
            time.sleep(0.7)
        # Warm the profiler up so the content process is registered before the
        # measured window. Without this the first content samples only appear
        # ~1.5s after StartProfiler and the profile covers a fraction of the run.
        m.cmd("Marionette:SetContext", {"value": "chrome"})
        m.cmd("WebDriver:ExecuteScript", {
            "script": 'Services.profiler.StartProfiler(2000000, 1, ["js","stackwalk","cpu","samplingallthreads"], [], 0, "warmup"); Services.profiler.StopProfiler(); Services.profiler.StartProfiler(2000000, 1, ["js","stackwalk","cpu","samplingallthreads"], [], 0, "warmup"); return true;',
            "args": []
        })
        time.sleep(1.5)
        m.cmd("WebDriver:ExecuteScript", {"script": "Services.profiler.StopProfiler(); return true;", "args": []})
        m.cmd("Marionette:SetContext", {"value": "content"})
        # 1) Memory + clean frame-interval pass (no profiler attached).
        rss_before_tree = rss_for_firefox_tree(proc.pid)
        page = m.cmd("WebDriver:ExecuteAsyncScript", {
            "script": MEASURE_PAGE_JS, "args": [scenario, MEASURE_MS], "scriptTimeout": 30000
        })["value"]
        rss_after_tree = rss_for_firefox_tree(proc.pid)
        # 2) Profiling pass for CPU categories and rendering markers.
        if scenario == "scroll":
            m.cmd("WebDriver:ExecuteScript", {"script": "window.scrollTo(0, 0); return true;", "args": []})
            time.sleep(0.15)
        m.cmd("Marionette:SetContext", {"value": "chrome"})
        m.cmd("WebDriver:ExecuteScript", {
            "script": 'Services.profiler.StartProfiler(2000000, 1, ["js","stackwalk","cpu","samplingallthreads"], [], 0, "measure"); return true;',
            "args": []
        })
        m.cmd("Marionette:SetContext", {"value": "content"})
        page_prof = m.cmd("WebDriver:ExecuteAsyncScript", {
            "script": MEASURE_PAGE_JS, "args": [scenario, MEASURE_MS], "scriptTimeout": 30000
        })["value"]
        m.cmd("Marionette:SetContext", {"value": "chrome"})
        prof = m.cmd("WebDriver:ExecuteAsyncScript", {
            "script": ANALYZE_PROFILE_JS, "args": [url], "scriptTimeout": 30000
        })["value"]
        pid = prof.get("pid") if isinstance(prof, dict) else None
        rss_base = rss_before_tree.get(pid) if pid else None
        rss_after = rss_after_tree.get(pid) if pid else None
        return {
            "version": version,
            "scenario": scenario,
            "page": page,
            "pageProfiled": page_prof,
            "profile": prof,
            "contentPid": pid,
            "rssBeforeBytes": rss_base,
            "rssAfterBytes": rss_after,
            "rssDeltaBytes": (rss_after - rss_base) if (rss_after is not None and rss_base is not None) else None,
        }
    finally:
        if m is not None:
            try:
                m.sock.close()
            except Exception:
                pass
        try:
            os.killpg(proc.pid, signal.SIGKILL)
        except Exception:
            pass
        try:
            proc.wait(timeout=5)
        except Exception:
            pass
        shutil.rmtree(profile, ignore_errors=True)


def main():
    if len(sys.argv) < 2:
        print(__doc__, file=sys.stderr)
        sys.exit(2)
    before_src = os.path.abspath(sys.argv[1])
    repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    after_src = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(repo, "js", "main.js")
    browser = shutil.which("firefox") or "/usr/bin/firefox"
    root = tempfile.mkdtemp(prefix="zetix-measure-", dir="/tmp/opencode")
    profile_root = tempfile.mkdtemp(prefix="zetix-ffprof-", dir="/tmp/opencode")
    server = None
    try:
        build_site(root, "before", before_src)
        build_site(root, "after", after_src)
        port = find_free_port()
        handler = functools.partial(QuietHandler, directory=root)
        server = ThreadingHTTPServer(("127.0.0.1", port), handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base_url = "http://127.0.0.1:%d" % port
        results = {}
        for version in ("before", "after"):
            results[version] = {}
            for scenario in SCENARIOS:
                print("measuring %s / %s ..." % (version, scenario), file=sys.stderr, flush=True)
                results[version][scenario] = measure_once(browser, profile_root, base_url, version, scenario)
        out = {"before": before_src, "after": after_src, "results": results}
        print(json.dumps(out, indent=2))
    finally:
        if server:
            server.shutdown()
            server.server_close()
        shutil.rmtree(root, ignore_errors=True)
        shutil.rmtree(profile_root, ignore_errors=True)


if __name__ == "__main__":
    main()
