/* Deterministic Phase 3 before/after workload measurement.
   Usage: node --expose-gc tests/measure-phase3.js <before-main.js> [after-main.js]
   Loads both versions in the fake DOM harness and runs the same four scenarios:
   hero idle, hero active, scroll, and Proof. Reports canvas draw calls (rendering
   workload proxy), DOM/style writes, JS scripting time per frame, frame intervals,
   and retained heap. Real-browser numbers are produced by measure-phase3-browser.py. */
"use strict";
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const { loadMain } = require("./harness");

const beforePath = process.argv[2];
const afterPath = process.argv[3] || path.join(__dirname, "..", "js", "main.js");
if (!beforePath) {
  console.error("usage: node --expose-gc tests/measure-phase3.js <before-main.js> [after-main.js]");
  process.exit(2);
}

function calls(h, id) {
  const c = h.contexts[id].state.calls;
  let n = 0;
  for (const k of Object.keys(c)) n += c[k];
  return n;
}
function textWrites(h) {
  let n = 0;
  for (const id of Object.keys(h.docEls)) n += h.docEls[id]._textWrites || 0;
  return n;
}
function styleWrites(h) {
  let n = 0;
  for (const id of Object.keys(h.docEls)) {
    const s = h.docEls[id].style;
    n += (s && s._writes) || 0;
  }
  return n;
}
function snapshot(h) {
  return {
    cb: calls(h, "cb"),
    halo: calls(h, "halo-spiky"),
    cv: calls(h, "cv"),
    text: textWrites(h),
    style: styleWrites(h)
  };
}
function delta(a, b) {
  return {
    cb: b.cb - a.cb,
    halo: b.halo - a.halo,
    cv: b.cv - a.cv,
    text: b.text - a.text,
    style: b.style - a.style
  };
}
function stats(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const pct = (p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
  return {
    mean: sum / values.length,
    p50: pct(0.5),
    p95: pct(0.95),
    max: sorted[sorted.length - 1]
  };
}

function runScenario(src, scenario, cfg) {
  const h = loadMain(Object.assign({ src, w: 1440, h: 900, seed: 4242 }, cfg || {}));
  const X = h.X;
  const hasIO = h.ioInstances.length > 0;
  const doc = h.doc;
  const frameMs = 1000 / 60;
  let ts = 1000;
  let scrollY = 0;

  function step() {
    ts += frameMs;
    return h.stepRaf(ts);
  }
  function scrollTo(y, heroVisible, proofVisible) {
    h.sandbox.scrollY = y;
    h.fireWin("scroll");
    if (hasIO) {
      h.setIntersecting("hero", heroVisible);
      h.setIntersecting("proof", proofVisible);
    }
  }

  if (scenario === "hero-idle") {
    scrollTo(0, true, false);
  } else if (scenario === "hero-active") {
    scrollTo(0, true, false);
    h.docEls.hit.onclick();
    h.runTimeouts();
    h.runTimeouts();
  } else if (scenario === "scroll") {
    scrollTo(0, true, false);
  } else if (scenario === "proof") {
    scrollTo(2200, false, true);
  }

  // Warm up: 30 frames (also lets initial blockages/traffic settle).
  for (let i = 0; i < 30; i++) {
    if (scenario === "scroll") scrollTo(0, true, false);
    step();
  }

  const startSnap = snapshot(h);
  const times = [];
  const intervals = [];
  const frames = 180;
  for (let i = 0; i < frames; i++) {
    if (scenario === "scroll") {
      const p = (i + 1) / frames;
      const maxY = Math.max(1, doc.documentElement.scrollHeight - h.sandbox.innerHeight);
      scrollY = p * maxY;
      scrollTo(scrollY, scrollY < h.sandbox.innerHeight * 0.75, scrollY > 1200);
    }
    if (scenario === "proof" && i > 0 && i % 90 === 0) h.fireIntervals();
    const t0 = process.hrtime.bigint();
    step();
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    times.push(ms);
    intervals.push(frameMs);
  }
  const endSnap = snapshot(h);
  const ops = delta(startSnap, endSnap);
  const js = stats(times);
  const heap = process.memoryUsage().heapUsed;
  const flags = X.flags ? X.flags() : {};
  return {
    frames,
    requestedIntervalMs: frameMs,
    frameIntervalStatsMs: stats(intervals),
    scriptingMsPerFrame: js,
    opsTotal: ops,
    opsPerFrame: {
      cb: ops.cb / frames,
      halo: ops.halo / frames,
      cv: ops.cv / frames,
      text: ops.text / frames,
      style: ops.style / frames
    },
    retainedHeapBytes: heap,
    flags: {
      live: flags.live,
      reduce: flags.reduce,
      heroVisible: flags.heroVisible,
      proofVisible: flags.proofVisible,
      ftN: flags.ftN
    }
  };
}

function runSingle(src, scenario) {
  const result = runScenario(src, scenario);
  if (typeof global.gc === "function") global.gc();
  result.retainedHeapBytes = process.memoryUsage().heapUsed;
  return result;
}

if (process.argv[2] === "--single") {
  const src = process.argv[3];
  const scenario = process.argv[4];
  process.stdout.write(JSON.stringify(runSingle(src, scenario)));
  process.exit(0);
}

function runVersion(src) {
  const out = {};
  for (const scenario of ["hero-idle", "hero-active", "scroll", "proof"]) {
    const raw = cp.execFileSync(
      process.execPath,
      ["--expose-gc", __filename, "--single", src, scenario],
      { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }
    );
    out[scenario] = JSON.parse(raw);
  }
  return out;
}

const before = runVersion(beforePath);
const after = runVersion(afterPath);

const table = [];
for (const scenario of ["hero-idle", "hero-active", "scroll", "proof"]) {
  const b = before[scenario], a = after[scenario];
  table.push({
    scenario,
    "before ms/frame": +b.scriptingMsPerFrame.mean.toFixed(4),
    "after ms/frame": +a.scriptingMsPerFrame.mean.toFixed(4),
    "before p95 ms": +b.scriptingMsPerFrame.p95.toFixed(4),
    "after p95 ms": +a.scriptingMsPerFrame.p95.toFixed(4),
    "before canvas ops/frame": +(b.opsPerFrame.cb + b.opsPerFrame.halo + b.opsPerFrame.cv).toFixed(1),
    "after canvas ops/frame": +(a.opsPerFrame.cb + a.opsPerFrame.halo + a.opsPerFrame.cv).toFixed(1),
    "before halo ops/frame": +b.opsPerFrame.halo.toFixed(1),
    "after halo ops/frame": +a.opsPerFrame.halo.toFixed(1),
    "before text writes/frame": +b.opsPerFrame.text.toFixed(2),
    "after text writes/frame": +a.opsPerFrame.text.toFixed(2),
    "before style writes/frame": +b.opsPerFrame.style.toFixed(2),
    "after style writes/frame": +a.opsPerFrame.style.toFixed(2),
    "before heap KB": +(b.retainedHeapBytes / 1024).toFixed(0),
    "after heap KB": +(a.retainedHeapBytes / 1024).toFixed(0)
  });
}
console.log(JSON.stringify({ beforePath, afterPath, scenarios: { before, after }, table }, null, 2));
