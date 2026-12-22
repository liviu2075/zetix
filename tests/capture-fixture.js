/* Captures the topology fixture used to prove Phase 2 did not change the network.
   Run once on the pre-change code (already done) or to inspect the current fixture:
     node tests/capture-fixture.js > tests/fixtures/topology-before.json
*/
"use strict";
const crypto = require("crypto");
const path = require("path");
const fs = require("fs");
const { loadMain, topologyProjection } = require("./harness");

function hash(v) {
  return crypto.createHash("sha256").update(JSON.stringify(v)).digest("hex");
}

function snapshot(w, h) {
  const harn = loadMain({ w, h, seed: 424242 });
  const X = harn.X;
  const proj = topologyProjection(X);
  const tierCounts = { 0: 0, 1: 0, 2: 0 };
  X.BN.forEach((n) => { tierCounts[n.tier]++; });
  return {
    narrow: X.geom().NARROW,
    nodeCount: X.BN.length,
    edgeCount: X.BE.length,
    tierCounts,
    nodesHash: hash(proj.nodes),
    edgesHash: hash(proj.edges),
    nodes: proj.nodes,
    edges: proj.edges
  };
}

const fixture = {
  note: "Topology fixture captured from js/main.js before Phase 2 changes.",
  desktop: snapshot(1440, 900),
  narrow: snapshot(390, 664)
};

process.stdout.write(JSON.stringify(fixture, null, 2));
