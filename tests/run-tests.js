/* Phase 2 regression tests. Run with: node tests/run-tests.js */
"use strict";
const assert = require("assert");
const path = require("path");
const { loadMain, topologyProjection } = require("./harness");
const topologyBefore = require("./fixtures/topology-before.json");
const initialBefore = require("./fixtures/initial-blocks-before.json");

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
function eqJson(name, a, b) {
  const ja = JSON.stringify(a), jb = JSON.stringify(b);
  check(name, ja === jb, ja === jb ? "" : "got " + ja.slice(0, 200) + " expected " + jb.slice(0, 200));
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
function sideOf(u, fw) { return (fw ? u : 1 - u) < 0.5 ? -1 : 1; }
function checkInvariants(X, label, tracker) {
  const BN = X.BN, BE = X.BE, TR = X.TR, NS = X.NS;
  const counts = new Array(BE.length).fill(0);
  let assigned = 0;
  for (let i = 0; i < NS; i++) {
    const ei = TR.e[i];
    const f = TR.f[i];
    if (!(f >= 0 && f < BN.length)) {
      return { ok: false, why: label + ": signal " + i + " has invalid from-node " + f };
    }
    if (ei === -1) {
      if (!(TR.h[i] > 0)) return { ok: false, why: label + ": waiting signal " + i + " has h=" + TR.h[i] };
    } else {
      if (!(ei >= 0 && ei < BE.length)) {
        return { ok: false, why: label + ": signal " + i + " has invalid edge index " + ei };
      }
      const e = BE[ei];
      if (!(TR.f[i] === e.a || TR.f[i] === e.b)) {
        return { ok: false, why: label + ": signal " + i + " from-node " + TR.f[i] + " not endpoint of edge " + ei };
      }
      if (!(TR.u[i] >= 0 && TR.u[i] <= 1.000001)) {
        return { ok: false, why: label + ": signal " + i + " u out of range " + TR.u[i] };
      }
      counts[ei]++;
      assigned++;
    }
  }
  let sumOc = 0;
  for (let k = 0; k < BE.length; k++) {
    const e = BE[k];
    if (!(e.oc >= 0)) return { ok: false, why: label + ": negative occupancy on edge " + k + " = " + e.oc };
    if (e.oc !== counts[k]) {
      return { ok: false, why: label + ": occupancy mismatch on edge " + k + " oc=" + e.oc + " actual=" + counts[k] };
    }
    sumOc += e.oc;
    if (!(e.st === 0 || e.st === 1 || e.st === 2 || e.st === 3)) {
      return { ok: false, why: label + ": invalid edge state on " + k + " = " + e.st };
    }
    if ("bk" in e || "pend" in e) return { ok: false, why: label + ": scattered lifecycle boolean on edge " + k };
    if (e.st === 2 || e.st === 3) {
      // head and trail must stay on their side of the X (s = 0.5)
      for (let i = 0; i < NS; i++) {
        if (TR.e[i] !== k) continue;
        const fw = TR.f[i] === e.a;
        const sp = fw ? TR.u[i] : 1 - TR.u[i];
        if (sp === 0.5) return { ok: false, why: label + ": signal " + i + " head exactly on X on edge " + k };
        const span = X.trailSpan(e, fw, TR.u[i], TR.l[i] / e.len0);
        if (sp < 0.5) {
          if (!(span[1] < 0.5 && span[0] >= 0 && span[0] <= span[1] + 1e-9 && span[1] >= sp - 1e-9)) {
            return { ok: false, why: label + ": left-side trail crosses X on edge " + k + " span=" + span + " sp=" + sp };
          }
        } else {
          if (!(span[0] > 0.5 && span[1] <= 1 && span[0] <= span[1] + 1e-9 && span[0] <= sp + 1e-9)) {
            return { ok: false, why: label + ": right-side trail crosses X on edge " + k + " span=" + span + " sp=" + sp };
          }
        }
        if (tracker) {
          const prev = tracker.get(i);
          const side = sp < 0.5 ? -1 : 1;
          if (prev && prev.edge === k && prev.closed && prev.side !== side) {
            return { ok: false, why: label + ": signal " + i + " crossed the X side on edge " + k };
          }
          tracker.set(i, { edge: k, closed: true, side });
        }
      }
    } else if (tracker) {
      for (let i = 0; i < NS; i++) {
        if (TR.e[i] === k) tracker.set(i, { edge: k, closed: false, side: 0 });
      }
    }
  }
  if (sumOc !== assigned) return { ok: false, why: label + ": sum oc " + sumOc + " != assigned " + assigned };
  if (X.BLK.length > 9) return { ok: false, why: label + ": BLK length " + X.BLK.length + " > 9" };
  return { ok: true };
}

console.log("\n[1] Topology fixture: before vs after");
{
  for (const [name, w, h] of [["desktop", 1440, 900], ["narrow", 390, 664]]) {
    const harn = loadMain({ w, h, seed: 424242 });
    const X = harn.X;
    const proj = topologyProjection(X);
    const before = topologyBefore[name];
    eqJson(name + ": node projection unchanged", proj.nodes, before.nodes);
    eqJson(name + ": edge projection unchanged", proj.edges, before.edges);
    check(name + ": 125 nodes", X.BN.length === 125, "got " + X.BN.length);
    check(name + ": edge count unchanged (" + before.edgeCount + ")", X.BE.length === before.edgeCount, "got " + X.BE.length);
    const tiers = { 0: 0, 1: 0, 2: 0 };
    X.BN.forEach((n) => { tiers[n.tier]++; });
    check(name + ": 10 large / 38 medium / 77 small", tiers[2] === 10 && tiers[1] === 38 && tiers[0] === 77, JSON.stringify(tiers));
    const ids = new Set(X.BN.map((n) => n.id));
    check(name + ": ids 000..444 unique", ids.size === 125 && ids.has("000") && ids.has("444"));
    check(name + ": 160 signals", X.NS === 160, "got " + X.NS);
    check(name + ": edges start OPEN", X.BE.every((e) => e.st === 0 && !("bk" in e) && !("pend" in e)));
    const inv = checkInvariants(X, name + " initial");
    check(name + ": initial occupancy/invariants", inv.ok, inv.why);
  }
}

console.log("\n[2] Initial five blockages and max nine");
{
  const harn = loadMain({ w: 1440, h: 900, seed: 424242 });
  const X = harn.X;
  const P = makeP(X, 0, 0, 10);
  X.stepBlocks(P, 0);
  const after0 = JSON.parse(JSON.stringify(X.BLK));
  X.stepBlocks(P, 4);
  const after4 = JSON.parse(JSON.stringify(X.BLK));
  eqJson("initial 5 after stepBlocks(0) match pre-change fixture", after0, initialBefore.after0);
  eqJson("initial 5 after stepBlocks(4) match pre-change fixture", after4, initialBefore.after4);
  check("initial five are blocked at t=4", X.BE.filter((e) => e.st === 2).length === 5, "blocked=" + X.BE.filter((e) => e.st === 2).length);
  check("initial five keep staggered starts (~0.9s)", after4.every((b, i) => near(b.st, i * 0.9, 1e-9)));
}

console.log("\n[3] Blocked connection refuses new entries; enter rejects closed edges");
{
  const harn = loadMain({ w: 1440, h: 900, seed: 7 });
  const X = harn.X;
  const e = X.BE[0];
  const ei = 0;
  X.setEdgeState(e, X.ST.BLOCKED, 1);
  check("blocked edge is closed", X.edgeClosed(e) === true && X.barrierOn(e) === true && e.st === X.ST.BLOCKED);
  let hit = 0;
  for (let k = 0; k < 200; k++) if (X.pick(e.a, -1, 1) === ei) hit++;
  check("pick never returns blocked edge", hit === 0, "hits=" + hit);
  check("enter refuses blocked edge", X.enter(0, ei, e.a, 1) === false);
  X.setEdgeState(e, X.ST.RECOVER, 1);
  check("recovering edge is closed", X.edgeClosed(e) === true && X.barrierOn(e) === true && e.st === X.ST.RECOVER);
  hit = 0;
  for (let k = 0; k < 200; k++) if (X.pick(e.a, -1, 1) === ei) hit++;
  check("pick never returns recovering edge", hit === 0, "hits=" + hit);
  check("enter refuses recovering edge", X.enter(0, ei, e.a, 1) === false);
}

console.log("\n[4] Signal stops before X and reverses (approach from a, then from b)");
{
  // Approach from a -> b (fw true)
  const harn = loadMain({ w: 1440, h: 900, seed: 11 });
  const X = harn.X;
  const TR = X.TR;
  const ei = TR.e[0];
  const e = X.BE[ei];
  const stopL = X.barrierStopL(e);
  X.setEdgeState(e, X.ST.BLOCKED, 1);
  TR.f[0] = e.a; TR.h[0] = 0; TR.r[0] = 0; TR.v[0] = 100; TR.e[0] = ei;
  const dt = 0.016;
  const du = TR.v[0] * dt / e.len0;
  TR.u[0] = Math.max(0, stopL - du * 0.5);
  const ocBefore = e.oc;
  X.stepTraffic(dt, 1);
  check("a->b: reversal flag set", TR.r[0] === 1 && TR.rv >= 1);
  check("a->b: from-node flipped to b", TR.f[0] === e.b);
  check("a->b: stopped at stop line before X", near(1 - TR.u[0], stopL, 1e-6) && stopL < 0.5, "s=" + (1 - TR.u[0]) + " stopL=" + stopL);
  check("a->b: occupancy unchanged during reversal", e.oc === ocBefore);
  const spanAfter = X.trailSpan(e, false, TR.u[0], TR.l[0] / e.len0);
  check("a->b: trail after reversal stays before X", spanAfter[0] >= 0 && spanAfter[1] <= stopL + 1e-6 && spanAfter[1] < 0.5, JSON.stringify(spanAfter));
  const invA = checkInvariants(X, "reversal a->b");
  check("a->b: invariants hold", invA.ok, invA.why);

  // Approach from b -> a (fw false)
  const harn2 = loadMain({ w: 1440, h: 900, seed: 12 });
  const X2 = harn2.X;
  const TR2 = X2.TR;
  const ei2 = TR2.e[0];
  const e2 = X2.BE[ei2];
  const stopR = X2.barrierStopR(e2);
  X2.setEdgeState(e2, X2.ST.BLOCKED, 1);
  TR2.f[0] = e2.b; TR2.h[0] = 0; TR2.r[0] = 0; TR2.v[0] = 100; TR2.e[0] = ei2;
  const du2 = TR2.v[0] * dt / e2.len0;
  TR2.u[0] = Math.max(0, 1 - (stopR + du2 * 0.5));
  const ocBefore2 = e2.oc;
  X2.stepTraffic(dt, 1);
  check("b->a: reversal flag set", TR2.r[0] === 1 && TR2.rv >= 1);
  check("b->a: from-node flipped to a", TR2.f[0] === e2.a);
  check("b->a: stopped at stop line before X", near(TR2.u[0], stopR, 1e-6) && stopR > 0.5, "s=" + TR2.u[0] + " stopR=" + stopR);
  check("b->a: occupancy unchanged during reversal", e2.oc === ocBefore2);
  const spanAfter2 = X2.trailSpan(e2, true, TR2.u[0], TR2.l[0] / e2.len0);
  check("b->a: trail after reversal stays after X", spanAfter2[0] >= stopR - 1e-6 && spanAfter2[1] <= 1 && spanAfter2[0] > 0.5, JSON.stringify(spanAfter2));
  const invB = checkInvariants(X2, "reversal b->a");
  check("b->a: invariants hold", invB.ok, invB.why);
}

console.log("\n[5] After reversal signal returns to origin node; occupancy stays consistent");
{
  const harn = loadMain({ w: 1440, h: 900, seed: 21 });
  const X = harn.X;
  const TR = X.TR;
  const ei = TR.e[0];
  const e = X.BE[ei];
  X.setEdgeState(e, X.ST.BLOCKED, 1);
  const stopL = X.barrierStopL(e);
  TR.f[0] = e.a; TR.h[0] = 0; TR.r[0] = 0; TR.v[0] = 100; TR.e[0] = ei;
  const dt = 0.016, du = TR.v[0] * dt / e.len0;
  TR.u[0] = Math.max(0, stopL - du * 0.5);
  X.stepTraffic(dt, 1);
  const tracker = new Map();
  // Let the hold expire and travel back toward node a (u increases from 1-stopL to 1).
  let t = 1;
  let left = false;
  for (let step = 0; step < 4000 && !left; step++) {
    t += dt;
    X.stepTraffic(dt, t);
    const inv = checkInvariants(X, "return step " + step, tracker);
    if (!inv.ok) { check("return: invariants at step " + step, false, inv.why); break; }
    if (TR.e[0] !== ei) {
      left = true;
      check("return: signal left the blocked edge toward origin node a", TR.f[0] === e.a && e.oc >= 0);
    }
  }
  check("return: signal exited the edge (no infinite barrier loop)", left);
  const inv = checkInvariants(X, "after return");
  check("return: occupancy matches assigned signals", inv.ok, inv.why);
}

console.log("\n[6] Waiting at a node: valid node, occupancy released, then re-entry");
{
  const harn = loadMain({ w: 1440, h: 900, seed: 31 });
  const X = harn.X;
  const TR = X.TR;
  // Find a degree-1 node so pick(node, previousEdge) deterministically has no alternative.
  let node = -1, ei = -1;
  for (let i = 0; i < X.ADJ.length; i++) {
    if (X.ADJ[i].length === 1) { node = i; ei = X.ADJ[i][0]; break; }
  }
  check("found a degree-1 node for wait test", node >= 0 && ei >= 0);
  const e = X.BE[ei];
  const other = e.a === node ? e.b : e.a;
  // Move signal 0 onto the degree-1 edge heading into the node.
  const oldE = TR.e[0];
  if (oldE !== ei) {
    if (oldE >= 0) X.BE[oldE].oc--;
    TR.e[0] = ei;
    e.oc++;
  }
  TR.f[0] = other; TR.u[0] = 0.99; TR.h[0] = 0; TR.v[0] = 150; TR.r[0] = 0;
  X.setEdgeState(e, X.ST.BLOCKED, 1);
  const dt = 0.02 * e.len0 / TR.v[0] + 0.001;
  const ocBefore = e.oc;
  X.stepTraffic(dt, 1);
  check("wait: signal reached node and is waiting", TR.e[0] === -1 && TR.f[0] === node && TR.h[0] > 0);
  check("wait: waiting signal is attached to a valid node", TR.f[0] >= 0 && TR.f[0] < X.BN.length);
  check("wait: occupancy released on exit", e.oc === ocBefore - 1 && e.oc >= 0);
  const invW = checkInvariants(X, "waiting");
  check("wait: invariants hold", invW.ok, invW.why);
  // Hold timer expires while the only edge is still blocked: stays waiting at same valid node.
  let t = 1;
  for (let k = 0; k < 60; k++) {
    t += 0.05;
    X.stepTraffic(0.05, t);
    if (TR.e[0] !== -1 || TR.f[0] !== node) { check("wait: stays waiting at valid node", false, "k=" + k); break; }
  }
  check("wait: still waiting at valid node after retries", TR.e[0] === -1 && TR.f[0] === node);
  // Reopen: allow the edge again; after the hold expires the signal enters it.
  X.setEdgeState(e, X.ST.OPEN, t);
  let reentered = false;
  for (let k = 0; k < 200 && !reentered; k++) {
    t += 0.05;
    X.stepTraffic(0.05, t);
    if (TR.e[0] === ei) reentered = true;
  }
  check("wait: signal re-enters after connection is open", reentered);
  const invR = checkInvariants(X, "re-entered");
  check("wait: occupancy matches after re-entry", invR.ok, invR.why);
}

console.log("\n[7] State machine: BLOCKED -> RECOVER (no entries) -> OPEN (eligible)");
{
  const harn = loadMain({ w: 1440, h: 900, seed: 41 });
  const X = harn.X;
  let node = -1, ei = -1;
  for (let i = 0; i < X.ADJ.length; i++) {
    if (X.ADJ[i].length === 1) { node = i; ei = X.ADJ[i][0]; break; }
  }
  const e = X.BE[ei];
  const P = makeP(X, 0, 0, 10);
  X.setEdgeState(e, X.ST.BLOCKED, 1);
  X.BLK.push({ e: ei, st: 1, end: 2 });
  X.stepBlocks(P, 2);
  check("recovery: state is RECOVER after block end", e.st === X.ST.RECOVER && X.edgeClosed(e));
  check("recovery: X fade/RCV entry created", X.RCV.indexOf(ei) >= 0 && e.recEnd > 2);
  check("recovery: not eligible for pick", X.pick(node, -1, 2) === -1);
  check("recovery: enter rejected", X.enter(0, ei, node, 2) === false);
  X.stepBlocks(P, e.recEnd - 0.01);
  check("recovery: still closed before recovery completes", e.st === X.ST.RECOVER && X.pick(node, -1, e.recEnd - 0.01) === -1);
  X.stepBlocks(P, e.recEnd + 0.001);
  check("recovery: OPEN after recovery completes", e.st === X.ST.OPEN && !X.edgeClosed(e));
  check("recovery: eligible for pick after repair", X.pick(node, -1, e.recEnd + 0.001) === ei);
  // put signal 0 into waiting state at node for a clean enter test
  const oldE = X.TR.e[0];
  if (oldE >= 0) X.BE[oldE].oc--;
  X.TR.e[0] = -1; X.TR.f[0] = node; X.TR.h[0] = 0.1;
  check("recovery: enter succeeds after repair", X.enter(0, ei, node, e.recEnd + 0.001) === true);
  const inv = checkInvariants(X, "after recovery open");
  check("recovery: invariants hold", inv.ok, inv.why);
}

console.log("\n[8] Full simulation: occupancy, waiting nodes, barrier sides, X never crossed");
{
  const harn = loadMain({ w: 1440, h: 900, seed: 51 });
  const X = harn.X;
  const tracker = new Map();
  let ok = true, why = "";
  // 20 simulated seconds at 50 ms steps (render updates P, blocks, traffic, X markers).
  for (let k = 0; k < 400 && ok; k++) {
    const now = 1000 + k * 50;
    harn.setNow(now);
    X.render(now);
    const inv = checkInvariants(X, "sim frame " + k, tracker);
    if (!inv.ok) { ok = false; why = inv.why; }
  }
  check("simulation: all invariants hold for 400 frames", ok, why);
  check("simulation: BLK never above 9", X.BLK.length <= 9, "BLK=" + X.BLK.length);
  const proj = topologyProjection(X);
  eqJson("simulation: topology unchanged after traffic", proj.nodes, topologyBefore.desktop.nodes);
  eqJson("simulation: edges unchanged after traffic", proj.edges, topologyBefore.desktop.edges);
}

console.log("\n[9] Reduced motion: no traffic, five static blockages, five X markers");
{
  const harn = loadMain({ w: 1440, h: 900, seed: 61, reduce: true });
  const X = harn.X;
  const before = Array.from(X.TR.u);
  harn.setNow(5000);
  X.render(5000);
  check("reduced motion: 5 blocked edges", X.BE.filter((e) => e.st === X.ST.BLOCKED).length === 5);
  check("reduced motion: signals did not move", Array.from(X.TR.u).every((v, i) => v === before[i]));
  const events = harn.canvases.cb.state.events;
  const markers = events.filter((ev) => ev.type === "arc" && ev.r === 11);
  check("reduced motion: X markers drawn (5 visible)", markers.length >= 5, "markers=" + markers.length);
}

console.log("\n[10] X marker stays attached to its curve across scroll, resize, recovery");
{
  const harn = loadMain({ w: 1440, h: 900, seed: 71 });
  const X = harn.X;
  const g0 = X.geom();
  const t0 = 10;
  const P0 = makeP(X, t0, 0, 10);
  // Choose a visible edge not crossing the seam whose midpoint is inside the viewport.
  let ei = -1;
  for (let k = 0; k < X.BE.length; k++) {
    const e = X.BE[k];
    if (Math.abs(P0[e.b][1] - P0[e.a][1]) > g0.VH * 0.75) continue;
    const mk = X.blockMark(e, P0, t0);
    const sx = mk[0] + g0.VX, sy = mk[1];
    if (sx > 60 && sx < g0.CW - 60 && sy > 60 && sy < g0.CH - 60) { ei = k; break; }
  }
  check("marker test: found a visible edge", ei >= 0);
  const e = X.BE[ei];
  X.setEdgeState(e, X.ST.BLOCKED, t0);
  harn.setNow(t0 * 1000);
  X.setLast(t0 * 1000 - 16);
  X.render(t0 * 1000);
  const mk0 = X.blockMark(e, P0, t0);
  // curve midpoint from qpt/ctl for independent check
  const a = P0[e.a], b = P0[e.b];
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const j = 10 * Math.sin(t0 * 0.8 + e.k);
  const c = [(a[0] + b[0]) / 2 - dy / L * j, (a[1] + b[1]) / 2 + dx / L * j];
  const qm = X.qpt(a, c, b, 0.5);
  check("marker: center equals quadratic curve midpoint", near(mk0[0], qm[0], 1e-6) && near(mk0[1], qm[1], 1e-6));
  let evs = harn.canvases.cb.state.events.filter((ev) => ev.type === "arc" && ev.r === 11);
  let hit = evs.find((ev) => near(ev.x, mk0[0], 1e-6) && near(ev.y, mk0[1], 1e-6));
  check("marker: drawn at the blocked edge midpoint", !!hit);
  check("marker: drawn in the visible virtual copy", !!hit && near(hit.tf[4], g0.VX, 1e-6) && near(hit.tf[5], 0, 1e-6));

  // Scroll: marker follows the same edge curve.
  harn.sandbox.scrollY = 200;
  const t1 = t0 + 0.016;
  const P1 = makeP(X, t1, 200 * 0.18, 10);
  const mk1 = X.blockMark(e, P1, t1);
  harn.setNow(t1 * 1000);
  X.setLast(t0 * 1000);
  X.render(t1 * 1000);
  evs = harn.canvases.cb.state.events.filter((ev) => ev.type === "arc" && ev.r === 11);
  hit = evs.find((ev) => near(ev.x, mk1[0], 1e-6) && near(ev.y, mk1[1], 1e-6));
  check("marker: attached after scroll", !!hit);

  // Resize: marker still attached to the same curve, new virtual copy offset.
  harn.sandbox.innerWidth = 1200;
  harn.sandbox.innerHeight = 700;
  X.fit();
  const g1 = X.geom();
  const t2 = t1 + 0.016;
  const P2 = makeP(X, t2, 200 * 0.18, 10);
  const mk2 = X.blockMark(e, P2, t2);
  harn.setNow(t2 * 1000);
  X.setLast(t1 * 1000);
  X.render(t2 * 1000);
  evs = harn.canvases.cb.state.events.filter((ev) => ev.type === "arc" && ev.r === 11);
  hit = evs.find((ev) => near(ev.x, mk2[0], 1e-6) && near(ev.y, mk2[1], 1e-6));
  check("marker: attached after resize", !!hit);
  check("marker: resize updated virtual offset", g1.VX === Math.round((1200 - 1920) / 2) && !!hit && near(hit.tf[4], g1.VX, 1e-6), "VX=" + g1.VX + " tf=" + (hit && hit.tf[4]));

  // Recovery -> OPEN: marker fades while recovering and disappears once open.
  X.setEdgeState(e, X.ST.RECOVER, t2);
  X.RCV.push(ei);
  harn.setNow((t2 + 0.02) * 1000);
  X.setLast(t2 * 1000);
  X.render((t2 + 0.02) * 1000);
  const mk3 = X.blockMark(e, makeP(X, t2 + 0.02, 200 * 0.18, 10), t2 + 0.02);
  evs = harn.canvases.cb.state.events.filter((ev) => ev.type === "arc" && ev.r === 11);
  check("marker: still visible while recovering (fading X)", !!evs.find((ev) => near(ev.x, mk3[0], 1e-6) && near(ev.y, mk3[1], 1e-6)));
  harn.setNow((t2 + 0.8) * 1000);
  X.setLast((t2 + 0.02) * 1000);
  X.render((t2 + 0.8) * 1000);
  check("marker: edge OPEN after recovery", e.st === X.ST.OPEN && e.ba === 0);
  const mk4 = X.blockMark(e, makeP(X, t2 + 0.8, 200 * 0.18, 10), t2 + 0.8);
  evs = harn.canvases.cb.state.events.filter((ev) => ev.type === "arc" && ev.r === 11);
  check("marker: does not persist after recovery completes", !evs.find((ev) => near(ev.x, mk4[0], 1e-6) && near(ev.y, mk4[1], 1e-6)));
}

console.log("\n[11] Barrier stop line leaves clear space before the X marker");
{
  let minDist = Infinity, minInfo = null;
  for (const [w, h] of [[1440, 900], [390, 664]]) {
    const harn = loadMain({ w, h, seed: 424242 });
    const X = harn.X;
    for (const t of [0, 2, 7, 14]) {
      const P = makeP(X, t, 0, 10);
      for (let ei = 0; ei < X.BE.length; ei++) {
        const e = X.BE[ei];
        if (e.len0 < 70) continue;
        if (Math.abs(P[e.b][1] - P[e.a][1]) > X.geom().VH * 0.75) continue;
        const a = P[e.a], b = P[e.b];
        X.ctl(e, a, b, t);
        const cc = X.cc();
        const c = [cc[0], cc[1]];
        const mid = X.qpt(a, c, b, 0.5);
        const stop = X.qpt(a, c, b, X.barrierStopL(e));
        const d = Math.hypot(stop[0] - mid[0], stop[1] - mid[1]);
        if (d < minDist) { minDist = d; minInfo = { edge: ei, len0: e.len0, stopL: X.barrierStopL(e), stopR: X.barrierStopR(e) }; }
      }
    }
  }
  check("stop line is at least one marker radius (11px) before X center", minDist >= 12, "min=" + minDist.toFixed(2) + " " + JSON.stringify(minInfo));
  check("stop lines are strictly on the near sides of the midpoint", minInfo && minInfo.stopL < 0.5 && minInfo.stopR > 0.5);
}

console.log("\n" + (failed ? "FAILED " + failed + " / " + (passed + failed) : "ALL PASSED (" + passed + ")"));
if (failed) {
  console.log(failures.join("\n"));
  process.exit(1);
}
