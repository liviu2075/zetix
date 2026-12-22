/* Phase 2 evaluation: how often red X markers sit on or near other connections.
   Read-only geometry report. Does not move nodes, edges or landmarks. */
"use strict";
const { loadMain } = require("./harness");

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
function distPointSeg(p, a, b) {
  const vx = b[0] - a[0], vy = b[1] - a[1];
  const l2 = vx * vx + vy * vy;
  let u = l2 ? ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l2 : 0;
  u = Math.max(0, Math.min(1, u));
  return Math.hypot(p[0] - (a[0] + u * vx), p[1] - (a[1] + u * vy));
}
function edgePolyline(X, e, P, t, n) {
  const a = P[e.a], b = P[e.b];
  // ctl writes module globals CC0/CC1; replicate the formula from js/main.js.
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const j = 10 * Math.sin(t * 0.8 + e.k);
  const c = [(a[0] + b[0]) / 2 - dy / L * j, (a[1] + b[1]) / 2 + dx / L * j];
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(X.qpt(a, c, b, i / n));
  return pts;
}
function polyDist(p, pts) {
  let m = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const d = distPointSeg(p, pts[i - 1], pts[i]);
    if (d < m) m = d;
  }
  return m;
}

function evaluate(label, w, h) {
  const harn = loadMain({ w, h, seed: 424242 });
  const X = harn.X;
  const g = X.geom();
  const VH = g.VH;
  const edgePolys = [];
  let samples = 0, onOtherEdge = 0, within5 = 0, within11 = 0;
  let minOther = Infinity, minNode = Infinity;
  let markerOverlaps = 0, markerPairs = 0;
  const worst = [];

  for (let ti = 0; ti < 60; ti += 2) {
    const t = ti;
    for (const scroll of [0, 300, 600]) {
      const P = makeP(X, t, scroll * 0.18, 10);
      // Seam-skip edges are not drawn.
      const polys = X.BE.map((e) => {
        const seam = Math.abs(P[e.b][1] - P[e.a][1]) > VH * 0.75;
        return seam ? null : edgePolyline(X, e, P, t, 12);
      });
      // Pick every 5th blockable edge (same length rule as addBlock) as a representative X.
      for (let ei = 0; ei < X.BE.length; ei += 5) {
        const e = X.BE[ei];
        if (!polys[ei] || e.len0 < 70) continue;
        const marker = X.blockMark(e, P, t);
        samples++;
        let bestOther = Infinity, bestOtherEi = -1;
        for (let k = 0; k < X.BE.length; k++) {
          if (k === ei || !polys[k]) continue;
          const d = polyDist(marker, polys[k]);
          if (d < bestOther) { bestOther = d; bestOtherEi = k; }
        }
        if (bestOther <= 0.5) onOtherEdge++;
        if (bestOther <= 5) within5++;
        if (bestOther <= 11) within11++;
        if (bestOther < minOther) minOther = bestOther;
        if (bestOther <= 11 && worst.length < 8) {
          worst.push({ t, scroll, edge: ei, other: bestOtherEi, dist: +bestOther.toFixed(2) });
        }
        for (let ni = 0; ni < X.BN.length; ni++) {
          const d = Math.hypot(marker[0] - P[ni][0], marker[1] - P[ni][1]);
          if (d < minNode) minNode = d;
        }
      }
      // Marker vs marker overlap on a realistic set of simultaneously blocked edges.
      const active = [];
      for (let k = 0; k < X.BE.length; k++) {
        if (polys[k] && (k % 7 === 0)) active.push(X.blockMark(X.BE[k], P, t));
      }
      for (let a = 0; a < active.length; a++) for (let b = a + 1; b < active.length; b++) {
        markerPairs++;
        if (Math.hypot(active[a][0] - active[b][0], active[a][1] - active[b][1]) < 22) markerOverlaps++;
      }
    }
  }
  console.log("[" + label + "]");
  console.log("  marker samples: " + samples);
  console.log("  marker on another drawn connection (<=0.5px): " + onOtherEdge + " (" + (100 * onOtherEdge / samples).toFixed(1) + "%)");
  console.log("  marker within 5px of another connection: " + within5 + " (" + (100 * within5 / samples).toFixed(1) + "%)");
  console.log("  marker within 11px (marker radius) of another connection: " + within11 + " (" + (100 * within11 / samples).toFixed(1) + "%)");
  console.log("  min distance to another connection: " + minOther.toFixed(2) + "px");
  console.log("  min distance to any node center: " + minNode.toFixed(2) + "px");
  console.log("  overlapping marker pairs (<22px apart): " + markerOverlaps + "/" + markerPairs);
  console.log("  examples within 11px: " + JSON.stringify(worst));
}

evaluate("desktop 1440x900", 1440, 900);
evaluate("narrow 390x664", 390, 664);
