/* Phase 3 rendering-efficiency regression tests. Run with: node tests/run-phase3-tests.js */
"use strict";
const { loadMain, topologyProjection } = require("./harness");

let passed = 0;
let failed = 0;
const failures = [];

function check(name, cond, detail) {
  if (cond) {
    passed++;
    console.log("  ok   " + name);
  } else {
    failed++;
    failures.push(name + (detail ? " :: " + detail : ""));
    console.log("  FAIL " + name + (detail ? " :: " + detail : ""));
  }
}
function near(a, b, eps) { return Math.abs(a - b) <= (eps === undefined ? 1e-6 : eps); }
function calls(h, id, name) {
  const st = h.contexts[id].state;
  if (name) return st.calls[name] || 0;
  let n = 0;
  for (const k of Object.keys(st.calls)) n += st.calls[k];
  return n;
}
function totalTextWrites(h) {
  let n = 0;
  for (const id of Object.keys(h.docEls)) n += h.docEls[id]._textWrites || 0;
  return n;
}
function makeP(X, t, scrollShift, A) {
  const g = X.geom();
  const VP = g.VH + g.VPAD;
  return X.BN.map((n) => {
    const px = n.nx * g.VW + Math.sin(t * n.a1 + n.p1) * A;
    const rawY = n.ny * VP + Math.cos(t * n.a2 + n.p2) * A - scrollShift;
    const py = ((rawY % VP) + VP) % VP - g.VPAD / 2;
    return [px, py];
  });
}

console.log("\n[1] Scheduler: one pending rAF, suspend/resume on hidden tab");
{
  const h = loadMain({ w: 1440, h: 900, seed: 101 });
  const X = h.X;
  check("init: one pending continuous rAF", h.pendingRaf() === 1, "pending=" + h.pendingRaf());
  check("init: telemetry timer running", h.intervals.size === 1, "intervals=" + h.intervals.size);
  X.startLoop();
  X.startLoop();
  X.requestTick();
  check("duplicate start/tick calls keep one pending rAF", h.pendingRaf() === 1, "pending=" + h.pendingRaf());
  h.stepRaf(1016);
  check("after frame: still exactly one pending rAF", h.pendingRaf() === 1, "pending=" + h.pendingRaf());
  check("first frame does not record a frame interval", X.flags().ftN === 0);
  h.stepRaf(1032);
  check("second frame records one interval", X.flags().ftN === 1);
  check("recorded interval is the real frame delta", X.ftD[0] === 16, "got " + X.ftD[0]);

  const cbBefore = calls(h, "cb", "clearRect");
  h.setHidden(true);
  check("hidden: pending rAF cancelled", h.pendingRaf() === 0, "pending=" + h.pendingRaf());
  check("hidden: telemetry timer stopped", h.intervals.size === 0 && X.flags().teleTimer === 0);
  check("hidden: no frame callbacks run", h.stepRaf(5000) === 0);
  check("hidden: canvas is not redrawn", calls(h, "cb", "clearRect") === cbBefore);

  h.setHidden(false);
  check("visible again: one pending rAF", h.pendingRaf() === 1, "pending=" + h.pendingRaf());
  check("visible again: measurement window cleared", X.flags().ftN === 0 && X.flags().ftPrev === 0);
  check("visible again: telemetry timer restarted", h.intervals.size === 1);
  h.stepRaf(5016);
  check("resume frame redraws background", calls(h, "cb", "clearRect") === cbBefore + 1);
  check("resume first frame does not record a huge interval", X.flags().ftN === 0);
  h.stepRaf(5032);
  check("resume second frame records normal 16ms interval", X.flags().ftN === 1 && X.ftD[0] === 16, "ftD=" + X.ftD);
}

console.log("\n[2] Hero rendering suspended when hero is offscreen");
{
  const h = loadMain({ w: 1440, h: 900, seed: 102 });
  const X = h.X;
  h.stepRaf(1016);
  const halo0 = calls(h, "halo-spiky", "clearRect");
  const cv0 = calls(h, "cv", "clearRect");
  const cb0 = calls(h, "cb", "clearRect");
  const tr0 = Array.from(X.TR.u);
  h.setIntersecting("hero", false);
  check("hero observer marks hero hidden", X.flags().heroVisible === false);
  h.stepRaf(1032);
  h.stepRaf(1048);
  check("background still redraws while hero offscreen", calls(h, "cb", "clearRect") === cb0 + 2);
  check("background traffic still advances while hero offscreen", Array.from(X.TR.u).some((v, i) => v !== tr0[i]));
  check("halo is not drawn while hero offscreen", calls(h, "halo-spiky", "clearRect") === halo0);
  check("hero canvas is not cleared while hero offscreen", calls(h, "cv", "clearRect") === cv0);
  h.setIntersecting("hero", true);
  check("hero observer marks hero visible", X.flags().heroVisible === true);
  h.stepRaf(1064);
  check("halo redraws when hero returns", calls(h, "halo-spiky", "clearRect") === halo0 + 1);
}
{
  const h = loadMain({ w: 1440, h: 900, seed: 103 });
  const X = h.X;
  h.stepRaf(1016);
  h.docEls.hit.onclick();
  h.runTimeouts();
  check("hero click enters live scene", X.flags().live === 1);
  h.stepRaf(1032);
  const cv1 = calls(h, "cv", "clearRect");
  check("live hero draws while visible", cv1 >= 1);
  h.setIntersecting("hero", false);
  h.stepRaf(1048);
  h.stepRaf(1064);
  check("live hero canvas is not cleared while offscreen", calls(h, "cv", "clearRect") === cv1);
  check("background still redraws while live hero is offscreen", calls(h, "cb", "clearRect") >= 3);
  h.setIntersecting("hero", true);
  h.stepRaf(1080);
  check("live hero resumes drawing when visible", calls(h, "cv", "clearRect") === cv1 + 1);
}

console.log("\n[3] Reduced motion: static redraws only, coalesced scroll/resize");
{
  const h = loadMain({ w: 1440, h: 900, seed: 104, reduce: true });
  const X = h.X;
  check("reduce init: no pending rAF", h.pendingRaf() === 0, "pending=" + h.pendingRaf());
  check("reduce init: no telemetry interval", h.intervals.size === 0);
  const cbInit = calls(h, "cb", "clearRect");
  const haloInit = calls(h, "halo-spiky", "clearRect");
  check("reduce init: one static background draw", cbInit >= 1, "cb=" + cbInit);
  check("reduce init: one static halo draw", haloInit === 1, "halo=" + haloInit);
  const tr0 = Array.from(X.TR.u);
  check("reduce: no scheduled frame callbacks", h.stepRaf(2000) === 0);
  check("reduce: traffic does not move", Array.from(X.TR.u).every((v, i) => v === tr0[i]));

  const scrollEl = h.docEls["t-scroll"];
  const w0 = scrollEl._textWrites;
  h.sandbox.scrollY = 300;
  h.fireWin("scroll");
  h.fireWin("scroll");
  h.fireWin("scroll");
  check("reduce scroll: coalesced into one pending rAF", h.pendingRaf() === 1 && X.flags().staticPending === true);
  check("reduce scroll: DOM text written once per changed percentage", scrollEl._textWrites === w0 + 1, "writes=" + scrollEl._textWrites);
  h.stepRaf(2016);
  check("reduce scroll: one static redraw, no loop scheduled", h.pendingRaf() === 0 && calls(h, "cb", "clearRect") === cbInit + 1);
  check("reduce scroll: hero halo redrawn once statically", calls(h, "halo-spiky", "clearRect") === haloInit + 1);
  check("reduce scroll: traffic still static", Array.from(X.TR.u).every((v, i) => v === tr0[i]));
  h.fireWin("scroll");
  h.stepRaf(2032);
  check("reduce scroll: same scroll percentage does not rewrite text", scrollEl._textWrites === w0 + 1);
  h.sandbox.scrollY = 600;
  h.fireWin("scroll");
  h.stepRaf(2048);
  check("reduce scroll: changed scroll percentage rewrites text once", scrollEl._textWrites === w0 + 2);

  const sets0 = h.docEls.cb._sizeSets;
  h.sandbox.innerWidth = 1200;
  h.sandbox.innerHeight = 700;
  h.fireWin("resize");
  h.fireWin("resize");
  h.fireWin("resize");
  check("reduce resize: coalesced into one pending rAF", h.pendingRaf() === 1 && X.flags().resizePending === true);
  check("reduce resize: work deferred until frame", h.docEls.cb._sizeSets === sets0);
  h.stepRaf(2064);
  check("reduce resize: one backing-store resize", h.docEls.cb._sizeSets === sets0 + 2, "sets=" + h.docEls.cb._sizeSets);
  check("reduce resize: geometry updated once", X.geom().CW === 1200 && X.geom().CH === 700 && X.geom().VX === Math.round((1200 - 1920) / 2));
  check("reduce resize: no loop scheduled after static redraw", h.pendingRaf() === 0);
  h.fireWin("resize");
  h.stepRaf(2080);
  check("reduce resize: unchanged dimensions do not reallocate canvas", h.docEls.cb._sizeSets === sets0 + 2);
}
{
  const h = loadMain({ w: 1440, h: 900, seed: 105 });
  const X = h.X;
  h.stepRaf(1016);
  h.stepRaf(1032);
  check("normal loop running before media change", h.pendingRaf() === 1 && h.intervals.size === 1);
  h.setReduceMedia(true);
  check("switch to reduce stops rAF loop", h.pendingRaf() === 0);
  check("switch to reduce stops telemetry timer", h.intervals.size === 0 && X.flags().teleTimer === 0);
  const cb1 = calls(h, "cb", "clearRect");
  check("switch to reduce renders one static frame", cb1 >= 2);
  check("switch to reduce does not reschedule", h.stepRaf(2000) === 0 && calls(h, "cb", "clearRect") === cb1);
  h.setReduceMedia(false);
  check("switch back to motion schedules one rAF", h.pendingRaf() === 1);
  check("switch back to motion restarts telemetry timer", h.intervals.size === 1);
  h.stepRaf(2016);
  check("switch back to motion resumes continuous loop", h.pendingRaf() === 1 && X.flags().ftN === 0);
  h.stepRaf(2032);
  check("switch back to motion records frame intervals", X.flags().ftN === 1 && X.ftD[0] === 16);
}
{
  const h = loadMain({ w: 1440, h: 900, seed: 106, reduce: true });
  const X = h.X;
  const sets0 = h.docEls.cb._sizeSets;
  h.sandbox.innerWidth = 1000;
  h.sandbox.innerHeight = 600;
  h.fireWin("resize");
  check("reduce resize pending before hiding", h.pendingRaf() === 1 && X.flags().resizePending === true);
  h.setHidden(true);
  check("hiding cancels pending static resize frame", h.pendingRaf() === 0 && X.flags().resizePending === true);
  h.setHidden(false);
  check("returning visible processes pending resize statically", X.flags().resizePending === false && h.pendingRaf() === 0);
  check("returning visible applies resize geometry", X.geom().CW === 1000 && X.geom().CH === 600 && h.docEls.cb._sizeSets === sets0 + 2);
}

console.log("\n[4] Geometry computed once per frame and reused");
{
  const h = loadMain({ w: 1440, h: 900, seed: 107 });
  const X = h.X;
  X.setLast(1000);
  X.render(1016);
  const g = X.geom();
  const P = X.P;
  const expected = makeP(X, 1016 / 1000, 0, 10);
  let pErr = 0;
  for (let i = 0; i < X.BN.length; i++) {
    pErr = Math.max(pErr, Math.abs(P[i][0] - expected[i][0]), Math.abs(P[i][1] - expected[i][1]));
  }
  check("node positions match formula", pErr < 1e-9, "maxErr=" + pErr);
  let smErr = 0;
  for (const e of X.BE) {
    const expectedSm = Math.abs(P[e.b][1] - P[e.a][1]) > g.VH * 0.75;
    if (!!e.sm !== expectedSm) smErr++;
  }
  check("short-edge visibility uses cached node positions", smErr === 0, "errors=" + smErr);
  let geomErr = 0, markErr = 0, checkedEdges = 0;
  for (let k = 0; k < X.BE.length; k++) {
    const e = X.BE[k];
    if (e.sm) continue;
    const a = P[e.a], b = P[e.b];
    X.ctl(e, a, b, 1016 / 1000);
    const cc = X.cc();
    geomErr = Math.max(geomErr, Math.abs(X.EGCX[k] - cc[0]), Math.abs(X.EGCY[k] - cc[1]));
    const mk = X.blockMark(e, P, 1016 / 1000);
    markErr = Math.max(markErr, Math.abs(X.EGMX[k] - mk[0]), Math.abs(X.EGMY[k] - mk[1]));
    checkedEdges++;
  }
  check("edge control points match per-frame cache", checkedEdges > 0 && geomErr < 1e-9, "edges=" + checkedEdges + " err=" + geomErr);
  check("X marker midpoints match per-frame cache", markErr < 1e-9, "err=" + markErr);
  const e0 = X.BE.find((e) => !e.sm);
  const fw = X.TR.f[0] === e0.a;
  const span = X.trailSpan(e0, fw, 0.4, 0.2);
  const out = [9, 9];
  const span2 = X.trailSpan(e0, fw, 0.4, 0.2, out);
  check("trailSpan reuses caller buffer without changing values", span2 === out && span2[0] === span[0] && span2[1] === span[1]);
}

console.log("\n[5] Simulation delta clamped separately from measurement delta");
{
  const h = loadMain({ w: 1440, h: 900, seed: 108 });
  const X = h.X;
  h.stepRaf(1016);
  const uBefore = Array.from(X.TR.u);
  const eBefore = Array.from(X.TR.e);
  const hBefore = Array.from(X.TR.h);
  const vBefore = Array.from(X.TR.v);
  h.stepRaf(1216);
  check("measurement records the raw 200ms frame interval", X.flags().ftN === 1 && X.ftD[0] === 200, "ftD=" + X.ftD);
  let candidates = 0, simErr = 0, minSimDt = Infinity, maxSimDt = -Infinity;
  for (let i = 0; i < X.NS; i++) {
    const ei = eBefore[i];
    if (ei < 0 || X.TR.e[i] !== ei) continue;
    if (hBefore[i] > 0 || X.TR.h[i] > 0) continue;
    const e = X.BE[ei];
    if (e.sm || X.barrierOn(e)) continue;
    const du = X.TR.u[i] - uBefore[i];
    if (du <= 0 || X.TR.u[i] >= 1) continue;
    const simDt = du * e.len0 / vBefore[i];
    candidates++;
    simErr = Math.max(simErr, Math.abs(simDt - 0.05));
    minSimDt = Math.min(minSimDt, simDt);
    maxSimDt = Math.max(maxSimDt, simDt);
  }
  check("simulation candidates found for delta check", candidates > 0, "candidates=" + candidates);
  check("simulation delta is clamped to 50ms despite 200ms frame", candidates > 0 && simErr < 1e-4 && minSimDt > 0.049 && maxSimDt < 0.051,
    "err=" + simErr + " range=" + minSimDt + ".." + maxSimDt);
}

console.log("\n[6] DOM and telemetry updates deduplicated");
{
  const h = loadMain({ w: 1440, h: 900, seed: 109 });
  const X = h.X;
  h.stepRaf(1016);
  h.stepRaf(1032);
  const ids = ["t-dom", "t-load", "t-fp", "t-rm", "t-rm-sub", "t-size", "t-size-sub", "t-req", "t-third", "t-fps", "t-fps-sub"];
  X.updateTelemetry();
  const w1 = ids.map((id) => h.docEls[id]._textWrites);
  X.updateTelemetry();
  const w2 = ids.map((id) => h.docEls[id]._textWrites);
  check("unchanged telemetry values do not rewrite DOM", w2.every((v, i) => v === w1[i]), JSON.stringify(w1) + " -> " + JSON.stringify(w2));

  h.setIntersecting("proof", false);
  check("proof offscreen: visibility flag false", X.flags().proofVisible === false);
  check("proof offscreen: telemetry interval stopped", h.intervals.size === 0 && X.flags().teleTimer === 0);
  const tw0 = totalTextWrites(h);
  h.fireIntervals();
  check("proof offscreen: no telemetry DOM writes", totalTextWrites(h) === tw0);
  h.setIntersecting("proof", true);
  check("proof visible: telemetry interval restarted", X.flags().proofVisible === true && h.intervals.size === 1);
}
{
  const h = loadMain({ w: 1440, h: 900, seed: 110, noIO: true,
    rects: {
      hero: { left: 0, top: -500, width: 100, height: 100, right: 100, bottom: -400 },
      proof: { left: 0, top: 2000, width: 100, height: 100, right: 100, bottom: 2100 }
    } });
  const X = h.X;
  check("fallback visibility: hero starts offscreen", X.flags().heroVisible === false);
  check("fallback visibility: proof starts offscreen", X.flags().proofVisible === false);
  check("fallback visibility: proof offscreen suppresses telemetry timer", h.intervals.size === 0);
  h.stepRaf(1016);
  check("fallback visibility: hero not drawn offscreen", calls(h, "halo-spiky", "clearRect") === 0);
  check("fallback visibility: background still drawn", calls(h, "cb", "clearRect") >= 1);
  h.setRect("hero", { left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 });
  h.fireWin("scroll");
  check("fallback visibility: scroll detects hero visible", X.flags().heroVisible === true);
  h.stepRaf(1032);
  check("fallback visibility: halo drawn after scroll", calls(h, "halo-spiky", "clearRect") >= 1);
  h.setRect("proof", { left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 });
  h.fireWin("scroll");
  check("fallback visibility: scroll detects proof visible", X.flags().proofVisible === true);
  check("fallback visibility: proof visible starts telemetry timer", h.intervals.size === 1);
}

console.log("\n[7] Resize coalescing preserves topology (motion on)");
{
  const h = loadMain({ w: 1440, h: 900, seed: 111 });
  const X = h.X;
  h.stepRaf(1016);
  const beforeTopo = JSON.stringify(topologyProjection(X));
  const beRefs = X.BE.slice();
  const bnRefs = X.BN.slice();
  const sets0 = h.docEls.cb._sizeSets;
  h.sandbox.innerWidth = 1200;
  h.sandbox.innerHeight = 700;
  h.fireWin("resize");
  h.fireWin("resize");
  h.fireWin("resize");
  check("motion resize: coalesced into one pending rAF", h.pendingRaf() === 1 && X.flags().resizePending === true);
  check("motion resize: no canvas work before frame", h.docEls.cb._sizeSets === sets0);
  h.stepRaf(1032);
  check("motion resize: one backing-store resize", h.docEls.cb._sizeSets === sets0 + 2, "sets=" + h.docEls.cb._sizeSets);
  check("motion resize: geometry updated", X.geom().CW === 1200 && X.geom().CH === 700);
  check("motion resize: resize flag cleared", X.flags().resizePending === false);
  check("motion resize: topology values unchanged", JSON.stringify(topologyProjection(X)) === beforeTopo);
  check("motion resize: node and edge objects not rebuilt", X.BE.every((e, i) => e === beRefs[i]) && X.BN.every((n, i) => n === bnRefs[i]));
  h.fireWin("resize");
  h.stepRaf(1048);
  check("motion resize: same dimensions skip canvas reallocation", h.docEls.cb._sizeSets === sets0 + 2);
}

console.log("\n[8] Scheduler/render separation and helper availability");
{
  const h = loadMain({ w: 1440, h: 900, seed: 112 });
  const X = h.X;
  check("separate background renderer exists", typeof X.renderBackground === "function");
  check("separate hero renderer exists", typeof X.renderHero === "function");
  check("scheduler tick exists", typeof X.tick === "function");
  check("scheduler tick is the rAF callback", h.pendingRaf() === 1);
}

console.log("\n" + (failed ? "FAILED (" + failed + " of " + (passed + failed) + ")" : "ALL PASSED (" + passed + ")"));
if (failed) {
  console.log(failures.join("\n"));
  process.exit(1);
}
