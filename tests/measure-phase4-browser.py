#!/usr/bin/env python3
"""Phase 4 browser audit: motion lifecycle, keyboard/focus, screen-reader tree,
form feedback, contrast, responsive geometry and 200% zoom layout equivalence.

Usage: python3 tests/measure-phase4-browser.py
Requires the Python Playwright package with its bundled Chromium. This runs
headless Chromium automation only; it is not a physical-device, real screen-reader
or visitor-comprehension test.
"""
import functools
import http.server
import math
import socketserver
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = str(Path(__file__).resolve().parent.parent)
PASSED = 0
FAILED = 0
FAILURES = []


def check(name, cond, detail=""):
    global PASSED, FAILED
    if cond:
        PASSED += 1
        print("  ok   " + name)
    else:
        FAILED += 1
        msg = name + (" :: " + str(detail) if detail != "" else "")
        FAILURES.append(msg)
        print("  FAIL " + msg)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class ThreadingServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def start_server():
    srv = ThreadingServer(("127.0.0.1", 0), functools.partial(QuietHandler, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


def new_page(browser, w=390, h=664, reduce="no-preference", dpr=1, init=None, js=True, url=""):
    ctx = browser.new_context(
        viewport={"width": w, "height": h},
        reduced_motion=reduce,
        device_scale_factor=dpr,
        java_script_enabled=js,
    )
    if init:
        ctx.add_init_script(init)
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    pg.on("console", lambda m: errs.append("console: " + m.text) if m.type == "error" else None)
    pg.goto(url or URL, wait_until="load")
    pg.wait_for_timeout(200)
    pg._errs = errs
    return pg


def canvas_changes(pg, selector, ms=280):
    a = pg.evaluate("s => document.querySelector(s).toDataURL()", selector)
    pg.wait_for_timeout(ms)
    b = pg.evaluate("s => document.querySelector(s).toDataURL()", selector)
    return a != b


def ax_nodes(pg):
    cdp = pg.context.new_cdp_session(pg)
    cdp.send("Accessibility.enable")
    tree = cdp.send("Accessibility.getFullAXTree")["nodes"]
    cdp.detach()
    out = []
    for n in tree:
        if n.get("ignored"):
            continue
        role = n.get("role", {}).get("value")
        name = n.get("name", {}).get("value", "")
        props = {x["name"]: x["value"].get("value") for x in n.get("properties", [])}
        out.append({"role": role, "name": name, "props": props})
    return out


def motion_state(pg):
    return pg.evaluate(
        """() => {
          const b = document.getElementById('motion-toggle');
          return {
            hidden: b.hidden, label: b.textContent,
            dm: document.documentElement.dataset.motion,
            trm: document.getElementById('t-rm').textContent,
            fps: document.getElementById('t-fps').textContent
          };
        }"""
    )


def parse_rgb(s):
    s = s.strip()
    if s.startswith("#"):
        h = s.lstrip("#")
        if len(h) == 3:
            h = "".join(c * 2 for c in h)
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    nums = [int(float(x)) for x in s[s.index("(") + 1:s.index(")")].split(",")[:3]]
    return tuple(nums)


def luminance(rgb):
    def f(v):
        v = v / 255.0
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = map(f, rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(fg, bg):
    la, lb = luminance(parse_rgb(fg)), luminance(parse_rgb(bg))
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


srv, PORT = start_server()
URL = f"http://127.0.0.1:{PORT}/index.html"

with sync_playwright() as p:
    browser = p.chromium.launch()

    # ------------------------------------------------------------------ static
    print("\n[1] Static markup, nav SVG cells and no-script state")
    pg = new_page(browser, 390, 664, reduce="reduce", js=False)
    raw = pg.content()
    r = pg.evaluate(
        """() => {
          const b = document.getElementById('motion-toggle');
          const cs = getComputedStyle(b);
          const form = document.getElementById('brief-form');
          return {
            hiddenAttr: b.hasAttribute('hidden'),
            display: cs.display,
            novalidate: form.hasAttribute('novalidate'),
            rect: b.getBoundingClientRect().width + 'x' + b.getBoundingClientRect().height
          };
        }"""
    )
    check("motion control hidden in markup/without JS and not rendered", r["hiddenAttr"] and r["display"] == "none", r)
    check("motion control markup has type=button + hidden", 'id="motion-toggle"' in raw and 'type="button"' in raw and 'hidden' in raw, r)
    check("brief form uses novalidate custom validation", r["novalidate"])
    hero = pg.evaluate(
        """() => {
          const vis = e => { const cs = getComputedStyle(e), r = e.getBoundingClientRect();
            return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.95 &&
              r.width > 0 && r.height > 0 && r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1; };
          const tg = document.getElementById('tg'), b = document.querySelector('#h2 b'), i = document.querySelector('#h2 i');
          const hit = document.getElementById('hit');
          return {js: document.documentElement.classList.contains('js'),
            tg: vis(tg), b: vis(b), i: vis(i),
            text: [tg.innerText, b.innerText, i.innerText].join(' ').replace(/\\s+/g, ' ').trim(),
            hitHidden: getComputedStyle(hit).display === 'none'};
        }"""
    )
    check("no-JS hero: essential message visible in initial HTML without animation",
          not hero["js"] and hero["tg"] and hero["b"] and hero["i"] and "You get the simple part." in hero["text"] and "We carry the complexity." in hero["text"] and hero["hitHidden"], hero)
    proof_text = pg.evaluate("document.body.innerText")
    check("proof copy distinguishes simulation, limits browser readings and points to Verify",
          "generated illustration, not real infrastructure" in proof_text and
          "decorative simulation" in proof_text and
          "not describe real servers, traffic or infrastructure" in proof_text and
          "Browser caching, extensions or blocked requests can affect what is reported." in proof_text and
          "Verify links below perform additional independent tests" in proof_text, proof_text[proof_text.find("Don’t take"):][:500])
    check("privacy wording is qualified to the page and verified scope",
          "no cookies set by this page" in proof_text and "no trackers or analytics in the page" in proof_text and "no application backend" in proof_text, proof_text[-300:])
    pg.context.close()

    pg = new_page(browser, 390, 664, reduce="reduce")
    nav = pg.evaluate(
        """() => {
          const n = document.getElementById('nv');
          const box = n.getBoundingClientRect();
          const links = [...n.querySelectorAll('a.nv-c')].map(a => {
            const r = a.getBoundingClientRect();
            return {href: a.getAttribute('href'), label: a.getAttribute('aria-label'), text: a.textContent.trim(), w: r.width, h: r.height};
          });
          return {svg: n.querySelectorAll('svg').length, boxW: box.width, boxH: box.height, links};
        }"""
    )
    check("compact nav replaces the oversized logo cube with no SVG logo",
          nav["svg"] == 0 and nav["boxW"] <= 64 and nav["boxH"] <= 260, nav)
    check("compact nav has five text links with labels and >=24x24 targets",
          len(nav["links"]) == 5 and
          [x["text"] for x in nav["links"]] == ["What", "Steps", "Proof", "Verify", "Brief"] and
          [x["label"] for x in nav["links"]] == ["What we do", "Five steps", "Proof", "Verify", "Brief"] and
          all(x["w"] >= 24 and x["h"] >= 44 for x in nav["links"]), nav["links"])
    mapping = pg.evaluate(
        """() => ({sections: [...document.querySelectorAll('main > section[id]')].map(s => '#' + s.id),
                    links: [...document.querySelectorAll('.nv-c')].map(a => a.getAttribute('href'))})"""
    )
    check("all five main sections map to the five nav links in page order",
          mapping["sections"] == ["#what", "#steps", "#proof", "#verify", "#brief"] and mapping["links"] == mapping["sections"], mapping)
    check("no page/console errors on load", not pg._errs, pg._errs)
    pg.context.close()

    # --------------------------------------------------------- motion lifecycle
    print("\n[2] Motion lifecycle, pause during transition and runtime OS changes")
    pg = new_page(browser, 1024, 768, reduce="no-preference")
    st = motion_state(pg)
    check("default load: control visible, Pause motion, data-motion=running", not st["hidden"] and st["label"] == "Pause motion" and st["dm"] == "running", st)
    check("default load: main.js marks the animated stage only after initialization", pg.evaluate("document.documentElement.classList.contains('js') && parseFloat(getComputedStyle(document.querySelector('#h2 b')).opacity) < 0.05"))
    check("default load: background canvas animates", canvas_changes(pg, "#cb"))
    pg.click("#motion-toggle")
    pg.wait_for_timeout(120)
    st = motion_state(pg)
    check("pause: label Resume motion, paused, telemetry static", st["label"] == "Resume motion" and st["dm"] == "paused" and st["trm"] == "on" and st["fps"] == "static", st)
    check("pause: background canvas frozen", not canvas_changes(pg, "#cb"))
    hit = pg.evaluate(
        """() => {
          const h = document.getElementById('hit'), cs = getComputedStyle(h), b = h.getBoundingClientRect();
          return {display: cs.display, visibility: cs.visibility, opacity: cs.opacity, w: b.width, h: b.height};
        }"""
    )
    check("paused idle: hero activation control stays visible with >=44px target", hit["display"] != "none" and hit["visibility"] == "visible" and float(hit["opacity"]) > 0 and hit["w"] >= 44 and hit["h"] >= 44, hit)
    pg.click("#hit")
    pg.wait_for_timeout(150)
    live = pg.evaluate(
        """() => {
          const q = s => document.querySelector(s), op = e => +getComputedStyle(e).opacity;
          return {
            live: q('#st').classList.contains('live'), map: q('#st').classList.contains('map'),
            nodes: q('#st').classList.contains('nodes'), b: op(q('#h2 b')), i: op(q('#h2 i')),
            labels: [...q('#vb').children].map(op), tg: op(q('#tg')),
            bk: getComputedStyle(q('#bk')).visibility, focus: document.activeElement.id,
            hit: getComputedStyle(q('#hit')).display
          };
        }"""
    )
    check("paused hero click: complete live content/labels shown, Back focused",
          live["live"] and live["map"] and live["b"] > 0.95 and live["i"] > 0.95 and all(x > 0.95 for x in live["labels"]) and live["tg"] < 0.05 and live["bk"] == "visible" and live["focus"] == "bk" and live["hit"] == "none", live)
    check("paused live: hero canvas frozen", not canvas_changes(pg, "#cv"))
    pg.click("#motion-toggle")
    pg.wait_for_timeout(120)
    st = motion_state(pg)
    check("resume: label Pause motion, running, telemetry off", st["label"] == "Pause motion" and st["dm"] == "running" and st["trm"] == "off", st)
    check("resume: background canvas animates again", canvas_changes(pg, "#cb"))
    pg.click("#bk")
    pg.wait_for_timeout(120)
    r = pg.evaluate("() => ({focus: document.activeElement.id, live: document.getElementById('st').classList.contains('live'), hit: getComputedStyle(document.getElementById('hit')).display})")
    check("Back returns to hero idle and focuses activation control", r["focus"] == "hit" and not r["live"] and r["hit"] != "none", r)
    check("no console/page errors in pause/resume flow", not pg._errs, pg._errs)
    pg.context.close()

    pg = new_page(browser, 1024, 768, reduce="no-preference")
    pg.click("#hit")
    pg.wait_for_timeout(420)
    pg.click("#motion-toggle")
    pg.wait_for_timeout(120)
    r = pg.evaluate(
        """() => {
          const q = s => document.querySelector(s), op = e => +getComputedStyle(e).opacity;
          return {
            live: q('#st').classList.contains('live'), map: q('#st').classList.contains('map'),
            nodes: q('#st').classList.contains('nodes'), b: op(q('#h2 b')), i: op(q('#h2 i')),
            labels: [...q('#vb').children].map(op), label: q('#motion-toggle').textContent,
            dm: document.documentElement.dataset.motion
          };
        }"""
    )
    check("pausing during 2.2s transition completes live scene immediately", r["live"] and r["map"] and r["nodes"] and r["b"] > 0.95 and r["i"] > 0.95 and all(x > 0.95 for x in r["labels"]), r)
    check("mid-transition pause updates control and freezes canvas", r["dm"] == "paused" and r["label"] == "Resume motion" and not canvas_changes(pg, "#cv"), r)
    pg.click("#motion-toggle")
    pg.wait_for_timeout(160)
    check("mid-transition resume animates live scene again", canvas_changes(pg, "#cv"))
    pg.context.close()

    pg = new_page(browser, 1024, 768, reduce="no-preference")
    check("runtime: starts animating", canvas_changes(pg, "#cb"))
    pg.emulate_media(reduced_motion="reduce")
    pg.wait_for_timeout(180)
    st = motion_state(pg)
    check("runtime OS reduce: pauses and updates label/data/telemetry", st["label"] == "Resume motion" and st["dm"] == "paused" and st["trm"] == "on" and st["fps"] == "static", st)
    check("runtime OS reduce: canvas freezes", not canvas_changes(pg, "#cb"))
    pg.emulate_media(reduced_motion="no-preference")
    pg.wait_for_timeout(220)
    st = motion_state(pg)
    check("runtime OS back: resumes without override", st["label"] == "Pause motion" and st["dm"] == "running" and st["trm"] == "off", st)
    check("runtime OS back: canvas animates", canvas_changes(pg, "#cb"))
    pg.click("#motion-toggle")
    pg.wait_for_timeout(80)
    pg.emulate_media(reduced_motion="reduce")
    pg.wait_for_timeout(100)
    pg.emulate_media(reduced_motion="no-preference")
    pg.wait_for_timeout(100)
    st = motion_state(pg)
    check("explicit user pause persists across OS preference changes", st["label"] == "Resume motion" and st["dm"] == "paused" and st["trm"] == "on", st)
    pg.context.close()

    pg = new_page(browser, 390, 664, reduce="reduce")
    st = motion_state(pg)
    r = pg.evaluate("() => ({sub: document.getElementById('t-rm-sub').textContent, fpsSub: document.getElementById('t-fps-sub').textContent})")
    check("reduced load: Resume motion, paused, telemetry names reduced motion",
          st["label"] == "Resume motion" and st["dm"] == "paused" and st["trm"] == "on" and st["fps"] == "static" and "off" in r["sub"] and "reduced motion" in r["fpsSub"], (st, r))
    check("reduced load: background canvas static", not canvas_changes(pg, "#cb"))
    net = pg.evaluate(
        """() => { document.getElementById('t-btn-network').click(); return document.getElementById('t-result').textContent; }"""
    )
    check("network test labels generated values as simulated, not real infrastructure",
          "Simulated network illustration" in net and "not real infrastructure" in net and "5 blocked" in net and "0 signals moving" in net, net)
    pg.click("#hit")
    pg.wait_for_timeout(120)
    r = pg.evaluate(
        """() => {
          const q = s => document.querySelector(s), op = e => +getComputedStyle(e).opacity;
          return {b: op(q('#h2 b')), i: op(q('#h2 i')), labels: [...q('#vb').children].map(op), bk: getComputedStyle(q('#bk')).visibility};
        }"""
    )
    check("reduced click: live content and all labels shown immediately", r["b"] > 0.95 and r["i"] > 0.95 and all(x > 0.95 for x in r["labels"]) and r["bk"] == "visible", r)
    check("reduced click: live canvas static", not canvas_changes(pg, "#cv"))
    pg.click("#motion-toggle")
    pg.wait_for_timeout(120)
    st = motion_state(pg)
    r = pg.evaluate("document.getElementById('t-rm-sub').textContent")
    check("explicit Resume under system reduce enables motion for this visit", st["label"] == "Pause motion" and st["dm"] == "running" and st["trm"] == "off" and "resumed by you" in r, (st, r))
    check("explicit Resume under system reduce animates canvas", canvas_changes(pg, "#cv"))
    pg.emulate_media(reduced_motion="no-preference")
    pg.wait_for_timeout(100)
    pg.emulate_media(reduced_motion="reduce")
    pg.wait_for_timeout(100)
    st = motion_state(pg)
    check("explicit Resume persists across OS preference changes", st["label"] == "Pause motion" and st["dm"] == "running" and st["trm"] == "off", st)
    pg.context.close()

    # -------------------------------------------------- keyboard and focus rings
    print("\n[3] Keyboard order, activation and focus visibility")
    pg = new_page(browser, 390, 664, reduce="no-preference")
    seq = []
    for _ in range(6):
        pg.keyboard.press("Tab")
        pg.wait_for_timeout(20)
        seq.append(
            pg.evaluate(
                """() => {
                  const a = document.activeElement, cs = getComputedStyle(a), r = a.getBoundingClientRect();
                  return {id: a.id, tag: a.tagName, label: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 40),
                    outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor,
                    offset: cs.outlineOffset, w: r.width, h: r.height};
                }"""
            )
        )
    check("initial tab order starts motion control, hero control, scroll cue", [x["id"] for x in seq[:3]] == ["motion-toggle", "hit", "scroll-cue"], [(x["id"], x["tag"]) for x in seq])
    check("hidden nav links and Back are skipped in initial tab order", all(x["id"] not in ("bk",) and x["tag"] != "A" or x["id"] == "scroll-cue" for x in seq[:3]), [(x["id"], x["tag"]) for x in seq[:3]])
    check("motion control keyboard focus ring is visible gold", seq[0]["outline"].startswith("solid 2px") and seq[0]["outline"].endswith("rgb(227, 176, 75)"), seq[0])
    check("hero activation control keyboard focus ring is visible gold", seq[1]["outline"].startswith("solid 2px") and seq[1]["outline"].endswith("rgb(227, 176, 75)"), seq[1])
    check("scroll cue keyboard focus ring is visible gold", seq[2]["outline"].startswith("solid 2px") and seq[2]["outline"].endswith("rgb(227, 176, 75)"), seq[2])

    pg.reload(wait_until="load")
    pg.wait_for_timeout(150)
    pg.keyboard.press("Tab")
    pg.keyboard.press("Tab")
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(140)
    r = pg.evaluate(
        """() => {
          const a = document.activeElement, bk = document.getElementById('bk'), cs = getComputedStyle(bk);
          return {id: a.id, vis: getComputedStyle(a).visibility, outline: getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineWidth + ' ' + getComputedStyle(a).outlineColor};
        }"""
    )
    check("Enter on hero activates scene and moves focus to visible Back with ring", r["id"] == "bk" and r["vis"] == "visible" and r["outline"].startswith("solid 2px"), r)
    pg.keyboard.press("Space")
    pg.wait_for_timeout(100)
    check("Space on Back returns idle and focus to hero activation control", pg.evaluate("document.activeElement.id === 'hit' && !document.getElementById('st').classList.contains('live')"))
    pg.keyboard.press("Shift+Tab")
    pg.wait_for_timeout(20)
    check("Shift+Tab from hero returns to motion control", pg.evaluate("document.activeElement.id === 'motion-toggle'"))
    pg.keyboard.press("Space")
    pg.wait_for_timeout(90)
    check("Space toggles motion control to paused", pg.evaluate("document.getElementById('motion-toggle').textContent === 'Resume motion' && document.documentElement.dataset.motion === 'paused' && document.activeElement.id === 'motion-toggle'"))
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(90)
    check("Enter toggles motion control back to running", pg.evaluate("document.getElementById('motion-toggle').textContent === 'Pause motion' && document.documentElement.dataset.motion === 'running'"))

    pg.evaluate("document.getElementById('brief').scrollIntoView()")
    pg.wait_for_timeout(200)
    pg.focus("#b-notes")
    pg.keyboard.press("Shift+Tab")
    pg.wait_for_timeout(30)
    r = pg.evaluate("() => { const a = document.activeElement, cs = getComputedStyle(a); return {id: a.id, outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor, border: cs.borderColor}; }")
    check("form field keyboard focus has visible gold outline", r["id"] == "b-scope" and r["outline"].startswith("solid 2px") and r["outline"].endswith("rgb(227, 176, 75)"), r)
    pg.keyboard.press("Tab")
    check("Tab moves to next form field", pg.evaluate("document.activeElement.id === 'b-notes'"))

    pg.wait_for_timeout(1200)
    nav = pg.evaluate(
        """() => {
          const n = document.getElementById('nv');
          return {show: n.classList.contains('show'), vis: getComputedStyle(n).visibility,
            links: [...document.querySelectorAll('.nv-c')].map(a => a.getAttribute('aria-label'))};
        }"""
    )
    check("compact nav appears after hero with five labelled links", nav["show"] and nav["vis"] == "visible" and nav["links"] == ["What we do", "Five steps", "Proof", "Verify", "Brief"], nav)
    pg.evaluate("document.querySelector('.nv-c[href=\"#proof\"]').focus()")
    pg.wait_for_timeout(100)
    r = pg.evaluate(
        """() => {
          const a = document.activeElement, cs = getComputedStyle(a);
          return {href: a.getAttribute('href'), label: a.getAttribute('aria-label'), text: a.textContent.trim(),
            outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor};
        }"""
    )
    check("nav link keyboard focus keeps visible label and focus ring",
          r["href"] == "#proof" and r["label"] == "Proof" and r["text"] == "Proof" and
          r["outline"].startswith("solid 2px") and r["outline"].endswith("rgb(227, 176, 75)"), r)
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(700)
    r = pg.evaluate("() => { const c = document.querySelector('.nv-c[aria-current=\"location\"]'); return {hash: location.hash, cur: c && c.getAttribute('href')}; }")
    check("Enter on nav link navigates and sets aria-current", r["hash"] == "#proof" and r["cur"] == "#proof", r)
    check("no console/page errors in keyboard flow", not pg._errs, pg._errs)
    pg.context.close()

    for w, h in [(1440, 900), (390, 664)]:
        pg = new_page(browser, w, h, reduce="reduce")
        pg.evaluate("window.scrollTo(0, document.getElementById('what').getBoundingClientRect().top + window.scrollY)")
        pg.wait_for_timeout(120)
        dests = ["#what", "#steps", "#proof", "#verify", "#brief"]
        seen = []
        for href in dests:
            pg.click(f'.nv-c[href="{href}"]')
            pg.wait_for_timeout(120)
            seen.append(pg.evaluate(
                """() => { const c = document.querySelector('.nv-c[aria-current="location"]'); return {hash: location.hash, cur: c && c.getAttribute('href'), shown: document.getElementById('nv').classList.contains('show')}; }"""
            ))
        check(f"nav reaches all five main sections in order at {w}x{h}",
              all(seen[i]["hash"] == dests[i] and seen[i]["cur"] == dests[i] and seen[i]["shown"] for i in range(5)), seen)
        pg.context.close()

    for w, h in [(1440, 900), (390, 664)]:
        pg = new_page(browser, w, h, reduce="reduce")
        pg.evaluate("document.getElementById('verify').scrollIntoView()")
        pg.wait_for_timeout(150)
        r = pg.evaluate(
            """() => { const c = document.querySelector('.nv-c[aria-current="location"]'); return {cur: c && c.getAttribute('href')}; }"""
        )
        check(f"verify section is active when reached at {w}x{h}", r["cur"] == "#verify", r)
        pg.context.close()

    for w, h in [(1440, 900), (1440, 1300), (390, 664)]:
        pg = new_page(browser, w, h, reduce="reduce")
        pg.evaluate("window.scrollTo(0, document.getElementById('what').getBoundingClientRect().top + window.scrollY)")
        pg.wait_for_timeout(120)
        pg.click('.nv-c[href="#verify"]')
        pg.wait_for_timeout(120)
        r = pg.evaluate(
            """() => { const c = document.querySelector('.nv-c[aria-current="location"]'); return {hash: location.hash, cur: c && c.getAttribute('href')}; }"""
        )
        check(f"clicking Verify highlights Verify at {w}x{h}", r["hash"] == "#verify" and r["cur"] == "#verify", r)
        pg.context.close()

    for w, h in [(1440, 900), (1440, 1300), (390, 664)]:
        pg = new_page(browser, w, h, reduce="reduce")
        pg.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
        pg.wait_for_timeout(150)
        r = pg.evaluate(
            """() => { const c = document.querySelector('.nv-c[aria-current="location"]'); return {cur: c && c.getAttribute('href'), detail: Boolean(document.getElementById('brief'))}; }"""
        )
        check(f"page end on tall/narrow viewport activates Brief below Verify at {w}x{h}",
              r["cur"] == "#brief" and r["detail"], r)
        pg.context.close()

    # ----------------------------------------------------- accessibility tree
    print("\n[4] Accessibility tree and live regions")
    pg = new_page(browser, 390, 664, reduce="no-preference")
    r = pg.evaluate(
        """() => ({
          vb: {live: document.getElementById('vb').getAttribute('aria-live'), hidden: document.getElementById('vb').getAttribute('aria-hidden')},
          status: document.getElementById('b-status').getAttribute('aria-live'),
          result: document.getElementById('t-result').getAttribute('aria-live'),
          decorative: [document.getElementById('cb'), document.getElementById('cv'), document.getElementById('halo-spiky')].every(e => e.getAttribute('aria-hidden') === 'true')
        })"""
    )
    check("live regions present: hero labels, form status, test result", r["vb"]["live"] == "polite" and r["status"] == "polite" and r["result"] == "polite", r)
    check("decorative canvases hidden from assistive tech", r["decorative"])
    nodes = ax_nodes(pg)
    check("AX: motion control is button named Pause motion", any(n["role"] == "button" and n["name"] == "Pause motion" for n in nodes))
    check("AX: hero activation control is button named Open zetix", any(n["role"] == "button" and n["name"] == "Open zetix" for n in nodes))
    check("AX: Back button absent until live", not any(n["role"] == "button" and n["name"] == "Back to the start" for n in nodes))
    check("AX: hidden nav not exposed during hero", not any(n["role"] == "navigation" and n["name"] == "The five pages" for n in nodes))
    headings = [n for n in nodes if n["role"] == "heading"]
    check("AX: exactly one h1 heading", sum(1 for n in headings if n["props"].get("level") == 1) == 1, [(n["name"], n["props"].get("level")) for n in headings[:8]])
    fields = [n for n in nodes if n["role"] == "textbox"]
    field_names = [n["name"].lower() for n in fields]
    check("AX: two form fields labelled and removed field absent", len(fields) == 2 and all(any(frag in nm for nm in field_names) for frag in ["what needs to exist", "when, and anything"]) and not any("who sent you" in nm for nm in field_names), field_names)
    interactive = [n for n in nodes if n["role"] in ("button", "link", "textbox")]
    check("AX: every interactive control has an accessible name", all(n["name"].strip() for n in interactive), [(n["role"], n["name"]) for n in interactive if not n["name"].strip()])
    pg.click("#hit")
    pg.wait_for_timeout(140)
    nodes = ax_nodes(pg)
    check("AX: after hero click, Open zetix gone and Back exposed", not any(n["role"] == "button" and n["name"] == "Open zetix" for n in nodes) and any(n["role"] == "button" and n["name"] == "Back to the start" for n in nodes))
    names = [n["name"] for n in nodes]
    check("AX: live step labels exposed (Listen/Design/Build/Prove/Send)", all(any(step in nm for nm in names) for step in ["Listen", "Design", "Build", "Prove", "Send"]), [nm for nm in names if any(s in nm for s in ["Listen", "Design", "Build", "Prove", "Send"])][:10])
    pg.evaluate("document.getElementById('what').scrollIntoView()")
    pg.wait_for_timeout(650)
    nodes = ax_nodes(pg)
    check("AX: nav exposed after scroll with five named links", any(n["role"] == "navigation" and n["name"] == "The five pages" for n in nodes) and all(any(n["role"] == "link" and n["name"] == nm for n in nodes) for nm in ["What we do", "Five steps", "Proof", "Verify", "Brief"]))
    pg.click("#motion-toggle")
    pg.wait_for_timeout(90)
    nodes = ax_nodes(pg)
    check("AX: motion button name changes to Resume motion", any(n["role"] == "button" and n["name"] == "Resume motion" for n in nodes) and not any(n["role"] == "button" and n["name"] == "Pause motion" for n in nodes))
    pg.context.close()

    # --------------------------------------------------------------- contrast
    print("\n[5] Contrast ratios from computed styles")
    pg = new_page(browser, 390, 664, reduce="no-preference")
    cols = pg.evaluate(
        """() => {
          const cs = getComputedStyle(document.documentElement);
          const root = n => cs.getPropertyValue(n).trim();
          const lead = getComputedStyle(document.querySelector('.lead'));
          const mono = getComputedStyle(document.querySelector('.mono-sub'));
          const btn = getComputedStyle(document.querySelector('.btn'));
          const scope = document.getElementById('b-scope');
          return {
            bg: root('--bg'), tx: root('--tx'), mu: root('--mu'), dim: root('--dim'),
            logo: root('--logo'), ok: root('--ok'),
            lead: lead.color, mono: mono.color,
            btnColor: btn.color, btnBg: btn.backgroundColor,
            placeholder: getComputedStyle(scope, '::placeholder').color,
            panel: root('--panel')
          };
        }"""
    )
    # Error colour comes from a real invalid form status.
    pg.evaluate("document.getElementById('brief').scrollIntoView()")
    pg.click("#brief-form button[type=submit]")
    pg.wait_for_timeout(60)
    err_color = pg.evaluate("getComputedStyle(document.getElementById('b-status')).color")
    ok_color = pg.evaluate("(() => { const e = document.createElement('span'); e.className = 'status-msg ok'; e.textContent = 'ok'; document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; })()")
    pairs = [
        ("body text --tx", cols["tx"], cols["bg"]),
        ("muted --mu / lead", cols["mu"], cols["bg"]),
        ("dim --dim / mono-sub", cols["dim"], cols["bg"]),
        ("gold --logo", cols["logo"], cols["bg"]),
        ("success status", ok_color, cols["bg"]),
        ("error status", err_color, cols["bg"]),
        ("input placeholder", cols["placeholder"], cols["bg"]),
        ("primary button text on gold", cols["btnColor"], cols["btnBg"]),
        ("focus outline gold on background", cols["logo"], cols["bg"]),
    ]
    for name, fg, bg in pairs:
        cr = contrast(fg, bg)
        check(f"contrast {name}: {cr:.2f}:1 >= 4.5", cr >= 4.5, (fg, bg, cr))
    pg.context.close()

    # ------------------------------------------------------------- brief form
    print("\n[6] Brief form feedback: error, mailto draft, manual copy, clipboard")
    init = """
      window.__anchors = [];
      const originalClick = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function() {
        if (this.href && this.href.indexOf('mailto:') === 0) { window.__anchors.push(this.getAttribute('href')); return; }
        return originalClick.call(this);
      };
      window.__clip = {mode: 'ok', text: null, calls: 0};
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText(t) {
          window.__clip.calls++;
          if (window.__clip.mode === 'reject') return Promise.reject(new Error('blocked'));
          window.__clip.text = t; return Promise.resolve();
        }}
      });
    """
    pg = new_page(browser, 390, 664, reduce="no-preference", init=init)
    pg.evaluate("document.getElementById('brief').scrollIntoView()")
    pg.wait_for_timeout(80)
    pg.click("#brief-form button[type=submit]")
    pg.wait_for_timeout(60)
    r = pg.evaluate(
        """() => ({status: document.getElementById('b-status').textContent, cls: document.getElementById('b-status').className,
          inv: document.getElementById('b-scope').getAttribute('aria-invalid'), valid: document.getElementById('b-scope').validationMessage,
          focus: document.activeElement.id, anchors: window.__anchors.length, manual: document.getElementById('b-manual').hidden})"""
    )
    check("empty submit: error feedback, aria-invalid, focus on scope, no mailto", "Write what needs to exist first" in r["status"] and "err" in r["cls"] and r["inv"] == "true" and r["focus"] == "b-scope" and r["anchors"] == 0 and r["manual"] is True, r)
    check("empty submit: custom validity explains spaces rule", "spaces alone" in r["valid"], r["valid"])
    pg.fill("#b-scope", "   ")
    pg.fill("#b-notes", "my notes")
    pg.click("#brief-form button[type=submit]")
    pg.wait_for_timeout(60)
    r = pg.evaluate("() => ({status: document.getElementById('b-status').textContent, inv: document.getElementById('b-scope').getAttribute('aria-invalid'), notes: document.getElementById('b-notes').value, anchors: window.__anchors.length})")
    check("whitespace-only submit: rejected, values preserved", "Write what needs to exist" in r["status"] and r["inv"] == "true" and r["notes"] == "my notes" and r["anchors"] == 0, r)
    pg.fill("#b-scope", "a website for my clinic")
    r = pg.evaluate("() => ({inv: document.getElementById('b-scope').getAttribute('aria-invalid'), valid: document.getElementById('b-scope').validationMessage})")
    check("typing clears aria-invalid and custom validity", r["inv"] is None and r["valid"] == "", r)
    pg.click("#brief-form button[type=submit]")
    pg.wait_for_timeout(60)
    r = pg.evaluate(
        """() => ({status: document.getElementById('b-status').textContent, cls: document.getElementById('b-status').className,
          anchors: window.__anchors.slice(), scope: document.getElementById('b-scope').value,
          notes: document.getElementById('b-notes').value, refGone: document.getElementById('b-ref') === null})"""
    )
    href = r["anchors"][0] if r["anchors"] else ""
    check("valid submit: opens mailto draft and says nothing was sent", len(r["anchors"]) == 1 and href.startswith("mailto:hello@zetix.dev?subject=") and "Nothing has been sent" in r["status"] and "Your mail app should open" in r["status"] and "err" not in r["cls"], (len(r["anchors"]), r["status"]))
    check("valid submit: exact encoded scope/notes body and values preserved; removed field absent",
          "scope%3A%20a%20website%20for%20my%20clinic" in href and "constraints%3A%20my%20notes" in href and "sent%20by" not in href and
          r["scope"] == "a website for my clinic" and r["notes"] == "my notes" and r["refGone"] is True, href)
    pg.fill("#b-scope", "x" * 1500)
    pg.fill("#b-notes", "y" * 800)
    pg.click("#brief-form button[type=submit]")
    pg.wait_for_timeout(60)
    r = pg.evaluate(
        """() => { const m = document.getElementById('b-manual'), t = document.getElementById('b-manual-text');
          return {status: document.getElementById('b-status').textContent, cls: document.getElementById('b-status').className,
            manual: m.hidden, val: t.value, focus: document.activeElement.id,
            sel: [t.selectionStart, t.selectionEnd], len: t.value.length, anchors: window.__anchors.length}; }"""
    )
    check("too-long brief: no new mailto; manual text shown, selected, focused", r["manual"] is False and r["focus"] == "b-manual-text" and r["sel"] == [0, r["len"]] and r["len"] > 100 and "too long for a mail link" in r["status"] and "err" in r["cls"] and r["anchors"] == 1, r)
    check("too-long brief: manual text contains copied content", "x" * 100 in r["val"] and "y" * 100 in r["val"])
    pg.fill("#b-notes", "short edit")
    v = pg.evaluate("document.getElementById('b-manual-text').value")
    check("editing fields refreshes visible manual copy", "short edit" in v and "x" * 100 in v)
    pg.fill("#b-scope", "an app for my team")
    pg.fill("#b-notes", "next month")
    pg.click("#b-copy")
    pg.wait_for_timeout(80)
    r = pg.evaluate(
        """() => ({status: document.getElementById('b-status').textContent, cls: document.getElementById('b-status').className,
          manual: document.getElementById('b-manual').hidden, clip: window.__clip.text, calls: window.__clip.calls,
          scope: document.getElementById('b-scope').value})"""
    )
    check("copy success: clipboard gets brief, success status, manual hidden, fields kept", r["status"] == "Copied to the clipboard." and "ok" in r["cls"] and r["manual"] is True and "scope: an app for my team" in (r["clip"] or "") and "constraints: next month" in (r["clip"] or "") and r["scope"] == "an app for my team", r)
    pg.evaluate("window.__clip.mode = 'reject'")
    pg.click("#b-copy")
    pg.wait_for_timeout(100)
    r = pg.evaluate(
        """() => { const t = document.getElementById('b-manual-text');
          return {status: document.getElementById('b-status').textContent, cls: document.getElementById('b-status').className,
            manual: document.getElementById('b-manual').hidden, focus: document.activeElement.id,
            sel: [t.selectionStart, t.selectionEnd], len: t.value.length, val: t.value}; }"""
    )
    check("copy rejected: manual fallback shown selected/focused with honest error", r["manual"] is False and r["focus"] == "b-manual-text" and r["sel"] == [0, r["len"]] and "blocked automatic copying" in r["status"] and "err" in r["cls"] and "an app for my team" in r["val"], r)
    pg.evaluate("Object.defineProperty(navigator, 'clipboard', {configurable: true, value: undefined})")
    calls0 = pg.evaluate("window.__clip.calls")
    pg.click("#b-copy")
    pg.wait_for_timeout(60)
    r = pg.evaluate("() => ({status: document.getElementById('b-status').textContent, cls: document.getElementById('b-status').className, manual: document.getElementById('b-manual').hidden, focus: document.activeElement.id, calls: window.__clip.calls})")
    check("no clipboard API: manual fallback explains it, no call", r["manual"] is False and r["focus"] == "b-manual-text" and "not available" in r["status"] and "err" in r["cls"] and r["calls"] == calls0, r)
    pg.fill("#b-scope", "")
    pg.click("#b-copy")
    pg.wait_for_timeout(60)
    r = pg.evaluate("() => ({status: document.getElementById('b-status').textContent, inv: document.getElementById('b-scope').getAttribute('aria-invalid'), focus: document.activeElement.id})")
    check("empty copy: same required validation, focus returns to scope", "Write what needs to exist" in r["status"] and r["inv"] == "true" and r["focus"] == "b-scope", r)
    check("no console/page errors in form flow", not pg._errs, pg._errs)
    pg.context.close()

    # ------------------------------------------- viewport geometry and collisions
    print("\n[7] Viewport matrix: layout, controls, nav targets and collisions")
    cases = [
        (320, 568), (360, 640), (390, 664), (430, 740),
        (768, 1024), (1024, 768), (1440, 900),
        (568, 320), (640, 360), (844, 390), (720, 450), (1024, 500), (512, 384),
    ]
    geometry_issues = []
    min_col_widths = []
    text_overlap_cases = []
    control_overlap_cases = []
    for w, h in cases:
        pg = new_page(browser, w, h, reduce="reduce")
        def geo_probe():
            return pg.evaluate(
                """() => {
                  const vw = window.innerWidth, vh = window.innerHeight;
                  const isVis = el => {
                    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
                    return cs.display !== 'none' && cs.visibility === 'visible' && parseFloat(cs.opacity) > 0.01 && r.width > 0 && r.height > 0 &&
                      r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
                  };
                  const rect = el => { const r = el.getBoundingClientRect(); return {l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height}; };
                  const inter = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;
                  const motion = document.getElementById('motion-toggle');
                  const mR = rect(motion);
                  const controls = [motion, ...document.querySelectorAll('a, button, input, textarea')].filter(el => {
                    if (el === motion) return false;
                    if (el.closest('#nv') && getComputedStyle(el).visibility !== 'visible') return false;
                    if (!isVis(el)) return false;
                    return true;
                  });
                  const motionHits = controls.filter(el => inter(mR, rect(el))).map(el => (el.id || el.className || el.tagName) + ':' + (el.getAttribute('href') || el.textContent.trim().slice(0, 24)));
                  const navHits = controls.filter(el => (el.closest('#nv') || ['bk', 'scroll-cue', 'hit'].indexOf(el.id) >= 0) && inter(mR, rect(el))).map(el => (el.id || el.className || el.tagName));
                  const overflowEls = [...document.querySelectorAll('h1, h2, h3, p, label, input, textarea, .btn, .audit-btn, .mono-val, .v, .v *')].filter(el => {
                    const cs = getComputedStyle(el);
                    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.01) return false;
                    const r = el.getBoundingClientRect();
                    if (r.width === 0 || r.height === 0) return false;
                    return r.left < -1 || r.right > vw + 1;
                  }).slice(0, 4).map(el => (el.id || el.className || el.tagName) + ':' + Math.round(el.getBoundingClientRect().left) + '..' + Math.round(el.getBoundingClientRect().right));
                  const cue = document.getElementById('scroll-cue');
                  const cueR = rect(cue);
                  const cueCollision = isVis(cue) && inter(mR, cueR);
                  const nav = document.getElementById('nv');
                  const navShow = nav.classList.contains('show');
                  const cols = [...document.querySelectorAll('.nv-c')].map(c => rect(c));
                  const navR = rect(nav);
                  const navTextEls = [...document.querySelectorAll('main h2, main h3, main p, main label, main input, main textarea, main .btn, main .audit-btn, footer span, footer a')].filter(el => {
                    if (el.closest('#nv') || !isVis(el)) return false;
                    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
                    return cs.display !== 'none' && cs.visibility === 'visible' && parseFloat(cs.opacity) > 0.05 && r.width > 0 && r.height > 0;
                  });
                  const navTextHits = isVis(nav) ? navTextEls.filter(el => inter(navR, el.getBoundingClientRect())).map(el => (el.id || el.className || el.tagName) + ':' + el.textContent.trim().slice(0, 24)).slice(0, 4) : [];
                  return {vw, vh, sw: document.documentElement.scrollWidth,
                    motion: {vis: isVis(motion), w: mR.w, h: mR.h, l: mR.l, t: mR.t, r: mR.r, b: mR.b},
                    cue: {vis: isVis(cue), w: cueR.w, h: cueR.h}, cueCollision, motionHits, navHits, overflowEls,
                    navShow, navTextHits, colHeights: cols.map(c => c.h), colWidths: cols.map(c => c.w),
                    navBox: rect(nav)};
                }"""
            )

        p0 = geo_probe()
        if p0["sw"] > w + 0.5:
            geometry_issues.append((w, h, "horizontal scroll", p0["sw"]))
        if p0["overflowEls"]:
            geometry_issues.append((w, h, "element overflows viewport", p0["overflowEls"]))
        if not p0["motion"]["vis"] or p0["motion"]["w"] < 44 or p0["motion"]["h"] < 44:
            geometry_issues.append((w, h, "motion target", p0["motion"]))
        if not p0["cue"]["vis"] or p0["cueCollision"]:
            geometry_issues.append((w, h, "scroll cue/motion collision", (p0["cue"], p0["cueCollision"])))
        if p0["navBox"]["w"] > 64:
            geometry_issues.append((w, h, "compact nav wider than 64px", p0["navBox"]))
        if min(p0["colHeights"]) < 44:
            geometry_issues.append((w, h, "nav link target height", p0["colHeights"]))
        if min(p0["colWidths"]) < 24:
            geometry_issues.append((w, h, "nav link target width < 24px", p0["colWidths"]))
        if p0["navShow"]:
            geometry_issues.append((w, h, "nav visible while hero covers probe", p0["navShow"]))
        if p0["motionHits"]:
            geometry_issues.append((w, h, "motion overlaps control at idle", p0["motionHits"]))
        min_col_widths.append((w, h, round(min(p0["colWidths"]), 1)))

        # live scene under reduced motion (uses the actual button)
        pg.click("#hit")
        pg.wait_for_timeout(80)
        p1 = geo_probe()
        if p1["sw"] > w + 0.5 or p1["overflowEls"]:
            geometry_issues.append((w, h, "live overflow", (p1["sw"], p1["overflowEls"])))
        if p1["motionHits"]:
            geometry_issues.append((w, h, "motion overlaps control in live top", p1["motionHits"]))
        labels = pg.evaluate(
            """() => {
              const vw = innerWidth, vh = innerHeight, bad = [];
              for (const el of document.querySelectorAll('.v, .v *')) {
                const cs = getComputedStyle(el);
                if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.01) continue;
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) continue;
                if (r.left < -1 || r.right > vw + 1 || r.top < -1 || r.bottom > vh + 1)
                  bad.push((el.className || el.tagName) + ':' + Math.round(r.left) + ',' + Math.round(r.top) + '..' + Math.round(r.right) + ',' + Math.round(r.bottom));
              }
              return bad.slice(0, 5);
            }"""
        )
        if labels:
            geometry_issues.append((w, h, "live label outside viewport", labels))

        # scroll checkpoints including section tops and page end
        checkpoints = ["what", "steps", "proof", "verify", "brief"]
        for sec in checkpoints:
            pg.evaluate("id => { const e = document.getElementById(id); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 90); }", sec)
            pg.wait_for_timeout(80)
            p2 = geo_probe()
            if p2["sw"] > w + 0.5 or p2["overflowEls"]:
                geometry_issues.append((w, h, "overflow at " + sec, (p2["sw"], p2["overflowEls"])))
            if p2["navHits"]:
                geometry_issues.append((w, h, "motion overlaps nav control at " + sec, p2["navHits"]))
            if p2["motionHits"]:
                control_overlap_cases.append((w, h, sec, p2["motionHits"][:2]))
            if p2["cue"]["vis"] and p2["cueCollision"]:
                geometry_issues.append((w, h, "scroll cue collision at " + sec, p2["cue"]))
            if p2["navTextHits"]:
                geometry_issues.append((w, h, "compact nav overlaps content at " + sec, p2["navTextHits"]))
            if sec == "what" and not p2["navShow"]:
                geometry_issues.append((w, h, "compact nav hidden after hero", p2["navShow"]))
            # record, but do not fail on, fixed control over non-interactive text
            overlap = pg.evaluate(
                """() => {
                  const m = document.getElementById('motion-toggle').getBoundingClientRect();
                  const els = [...document.querySelectorAll('main h2, main h3, main p, main .lead, label')].filter(el => {
                    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
                    return cs.display !== 'none' && cs.visibility === 'visible' && parseFloat(cs.opacity) > 0.05 && r.width > 0 && r.height > 0 &&
                      Math.min(m.right, r.right) - Math.max(m.left, r.left) > 1 && Math.min(m.bottom, r.bottom) - Math.max(m.top, r.top) > 1;
                  });
                  return els.map(el => (el.tagName + ':' + el.textContent.trim().slice(0, 18)));
                }"""
            )
            if overlap:
                text_overlap_cases.append((w, h, sec, overlap))
        pg.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
        pg.wait_for_timeout(80)
        p3 = geo_probe()
        if p3["motionHits"]:
            geometry_issues.append((w, h, "motion overlaps control at page end", p3["motionHits"]))
        if p3["overflowEls"]:
            geometry_issues.append((w, h, "overflow at page end", p3["overflowEls"]))
        if p3["navTextHits"]:
            geometry_issues.append((w, h, "compact nav overlaps content at page end", p3["navTextHits"]))
        # Keyboard focus traversal: every focused control stays visible, ringed and
        # not covered by the fixed motion control.
        pg.reload(wait_until="load")
        pg.wait_for_timeout(120)
        focus_bad = []
        tabs = 0
        for _ in range(40):
            pg.keyboard.press("Tab")
            pg.wait_for_timeout(8)
            d = pg.evaluate(
                """() => {
                  const a = document.activeElement;
                  if (!a || a === document.body) return null;
                  const r = a.getBoundingClientRect(), m = document.getElementById('motion-toggle').getBoundingClientRect();
                  const cs = getComputedStyle(a);
                  const inter = Math.min(r.right, m.right) - Math.max(r.left, m.left) > 1 && Math.min(r.bottom, m.bottom) - Math.max(r.top, m.top) > 1;
                  return {id: a.id, tag: a.tagName, inter: inter && a.id !== 'motion-toggle',
                    outside: r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1,
                    ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2,
                    label: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 24)};
                }"""
            )
            if d is None:
                break
            tabs += 1
            if d["inter"] or d["outside"] or not d["ring"]:
                focus_bad.append(d)
        if tabs < 15 or focus_bad:
            geometry_issues.append((w, h, "focus traversal", (tabs, focus_bad[:4])))
        check(f"viewport {w}x{h}: no scroll/overflow, valid targets, focus clear and no motion/nav collisions", not any(x[0] == w and x[1] == h for x in geometry_issues), [x for x in geometry_issues if x[0] == w and x[1] == h][:4])
        pg.context.close()

    check("viewport matrix summary has no geometry issues", not geometry_issues, geometry_issues[:8])
    print("  info   narrowest nav column widths (CSS px): " + ", ".join(f"{w}x{h}:{v}" for w, h, v in min_col_widths))
    print("  info   fixed motion control transiently overlaps non-interactive text at " + str(len(text_overlap_cases)) + " mid-scroll checkpoints")
    print("  info   fixed motion control transiently overlaps scrolling interactive content at " + str(len(control_overlap_cases)) + " mid-scroll checkpoints; focused controls are kept clear and nav/hero controls never collide")

    # ------------------------------------------------- 200% zoom layout equivalence
    print("\n[8] 200% zoom layout equivalence (halved CSS viewport at DPR 2)")
    zoom_cases = [(640, 360), (512, 384), (720, 450)]
    for w, h in zoom_cases:
        pg = new_page(browser, w, h, reduce="reduce", dpr=2)
        r = pg.evaluate(
            """() => {
              const m = document.getElementById('motion-toggle').getBoundingClientRect();
              const hit = document.getElementById('hit').getBoundingClientRect();
              const cue = document.getElementById('scroll-cue').getBoundingClientRect();
              return {
                dpr: window.devicePixelRatio, sw: document.documentElement.scrollWidth, vw: innerWidth,
                m: [m.width, m.height], hit: [hit.width, hit.height],
                cueVis: getComputedStyle(document.getElementById('scroll-cue')).visibility
              };
            }"""
        )
        check(f"200% zoom {w*2}x{h*2} -> {w}x{h} @2x: no horizontal scroll and controls fit", r["sw"] <= w + 0.5 and r["m"][0] >= 44 and r["m"][1] >= 44 and r["hit"][0] >= 44 and r["hit"][1] >= 44, r)
        pg.click("#hit")
        pg.wait_for_timeout(90)
        r = pg.evaluate(
            """() => {
              const vw = innerWidth, vh = innerHeight;
              const bad = [];
              for (const el of document.querySelectorAll('.v, .v *, #h2 b, #h2 i, #bk, #motion-toggle')) {
                const cs = getComputedStyle(el);
                if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
                const q = el.getBoundingClientRect();
                if (q.width === 0 || q.height === 0) continue;
                if (q.left < -1 || q.right > vw + 1 || q.top < -1 || q.bottom > vh + 1)
                  bad.push((el.id || el.className || el.tagName) + ':' + Math.round(q.left) + ',' + Math.round(q.top) + '..' + Math.round(q.right) + ',' + Math.round(q.bottom));
              }
              return {bad: bad.slice(0, 5), sw: document.documentElement.scrollWidth};
            }"""
        )
        check(f"200% zoom {w*2}x{h*2}: live labels and controls stay inside viewport", r["sw"] <= w + 0.5 and not r["bad"], r)
        pg.evaluate("document.getElementById('what').scrollIntoView()")
        pg.wait_for_timeout(550)
        r = pg.evaluate("() => ({nav: document.getElementById('nv').classList.contains('show'), sw: document.documentElement.scrollWidth, cols: [...document.querySelectorAll('.nv-c')].map(c => c.getBoundingClientRect().height)})")
        check(f"200% zoom {w*2}x{h*2}: nav visible and usable after hero", r["nav"] and r["sw"] <= w + 0.5 and all(x >= 44 for x in r["cols"]), r)
        pg.context.close()

    browser.close()

srv.shutdown()
print(f"\n{'FAILED ' + str(FAILED) + ' / ' + str(PASSED + FAILED) if FAILED else 'ALL PASSED (' + str(PASSED) + ')'}")
if FAILURES:
    print("\n".join(FAILURES))
    sys.exit(1)
