/* Test harness: runs the real js/main.js inside a fake DOM + vm context.
   Nothing in the site loads this file; it exists only for regression tests. */
"use strict";
const fs = require("fs");
const vm = require("vm");
const path = require("path");

function mulberry(a) {
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeContext(canvasId, record) {
  const state = {
    canvasId,
    tf: [1, 0, 0, 1, 0, 0],
    events: [],
    path: [],
    fillStyle: "",
    strokeStyle: "",
    globalAlpha: 1,
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    font: "",
    textAlign: "start",
    textBaseline: "alphabetic",
    shadowColor: "",
    shadowBlur: 0,
    filter: "",
    calls: {}
  };
  function bump(name) {
    state.calls[name] = (state.calls[name] || 0) + 1;
  }
  const ctx = {
    canvas: { width: 0, height: 0 },
    scale(x, y) {
      state.tf = [state.tf[0] * x, 0, 0, state.tf[3] * y, state.tf[4], state.tf[5]];
    },
    setTransform(a, b, c, d, e, f) {
      bump("setTransform");
      state.tf = [a, b, c, d, e, f];
    },
    clearRect(x, y, w, h) {
      bump("clearRect");
      if (record) state.events = [];
    },
    save() {},
    restore() {},
    beginPath() {
      bump("beginPath");
      state.path = [];
    },
    closePath() {
      bump("closePath");
    },
    moveTo(x, y) {
      bump("moveTo");
      state.path.push({ op: "M", x, y });
    },
    lineTo(x, y) {
      bump("lineTo");
      state.path.push({ op: "L", x, y });
    },
    arc(x, y, r, a0, a1) {
      bump("arc");
      state.path.push({ op: "A", x, y, r });
      if (record) {
        state.events.push({
          type: "arc",
          x, y, r,
          tf: state.tf.slice(),
          fillStyle: state.fillStyle,
          strokeStyle: state.strokeStyle,
          globalAlpha: state.globalAlpha
        });
      }
    },
    fill() {
      bump("fill");
    },
    stroke() {
      bump("stroke");
    },
    fillText(text, x, y) {
      bump("fillText");
      if (record) state.events.push({ type: "fillText", text, x, y, tf: state.tf.slice() });
    },
    strokeRect() {
      bump("strokeRect");
    },
    createRadialGradient() {
      bump("createRadialGradient");
      return { addColorStop() {} };
    },
    measureText() {
      return { width: 10 };
    },
    get fillStyle() { return state.fillStyle; },
    set fillStyle(v) { state.fillStyle = v; },
    get strokeStyle() { return state.strokeStyle; },
    set strokeStyle(v) { state.strokeStyle = v; },
    get globalAlpha() { return state.globalAlpha; },
    set globalAlpha(v) { state.globalAlpha = v; },
    get lineWidth() { return state.lineWidth; },
    set lineWidth(v) { state.lineWidth = v; },
    get lineCap() { return state.lineCap; },
    set lineCap(v) { state.lineCap = v; },
    get lineJoin() { return state.lineJoin; },
    set lineJoin(v) { state.lineJoin = v; },
    get font() { return state.font; },
    set font(v) { state.font = v; },
    get textAlign() { return state.textAlign; },
    set textAlign(v) { state.textAlign = v; },
    get textBaseline() { return state.textBaseline; },
    set textBaseline(v) { state.textBaseline = v; },
    get shadowColor() { return state.shadowColor; },
    set shadowColor(v) { state.shadowColor = v; },
    get shadowBlur() { return state.shadowBlur; },
    set shadowBlur(v) { state.shadowBlur = v; },
    get filter() { return state.filter; },
    set filter(v) { state.filter = v; }
  };
  return { ctx, state };
}

function makeEl(id, ctx) {
  const styleTarget = { _writes: 0 };
  styleTarget.setProperty = function (k, v) {
    styleTarget._writes++;
    styleTarget[k] = v;
  };
  const style = new Proxy(styleTarget, {
    set(t, k, v) {
      if (k !== "_writes") t._writes++;
      t[k] = v;
      return true;
    }
  });
  const listeners = {};
  const el = {
    id,
    style,
    dataset: {},
    classList: {
      _s: new Set(),
      add(...c) { c.forEach((x) => this._s.add(x)); },
      remove(...c) { c.forEach((x) => this._s.delete(x)); },
      toggle(c, f) { if (f === undefined) f = !this._s.has(c); if (f) this._s.add(c); else this._s.delete(c); },
      contains(c) { return this._s.has(c); }
    },
    innerHTML: "",
    value: "",
    children: [],
    clientWidth: 100,
    clientHeight: 100,
    offsetWidth: 100,
    offsetHeight: 100,
    _listeners: listeners,
    _attrs: {},
    _text: "",
    _textWrites: 0,
    _sizeSets: 0,
    _w: 0,
    _h: 0,
    _rect: null,
    appendChild(c) { this.children.push(c); return c; },
    addEventListener(type, fn) {
      (listeners[type] = listeners[type] || []).push(fn);
    },
    removeEventListener(type, fn) {
      const a = listeners[type];
      if (!a) return;
      const i = a.indexOf(fn);
      if (i >= 0) a.splice(i, 1);
    },
    getContext() { return ctx; },
    getBoundingClientRect() {
      return this._rect || { width: 100, height: 20, left: 0, top: 0, right: 100, bottom: 20 };
    },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    onclick: null,
    hidden: id === "motion-toggle",
    setAttribute(k, v) { this._attrs[k] = String(v); },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this._attrs, k) ? this._attrs[k] : null; },
    removeAttribute(k) { delete this._attrs[k]; },
    hasAttribute(k) { return Object.prototype.hasOwnProperty.call(this._attrs, k); },
    focus() {},
    click() {}
  };
  Object.defineProperty(el, "textContent", {
    get() { return el._text; },
    set(v) {
      v = String(v);
      if (el._text !== v) { el._text = v; el._textWrites++; }
    }
  });
  Object.defineProperty(el, "width", {
    get() { return el._w; },
    set(v) {
      if (el._w !== v) {
        el._w = v;
        el._sizeSets++;
        if (ctx && ctx.canvas) ctx.canvas.width = v;
      }
    }
  });
  Object.defineProperty(el, "height", {
    get() { return el._h; },
    set(v) {
      if (el._h !== v) {
        el._h = v;
        el._sizeSets++;
        if (ctx && ctx.canvas) ctx.canvas.height = v;
      }
    }
  });
  return el;
}

function loadMain(cfg) {
  cfg = cfg || {};
  const srcPath = cfg.src || path.join(__dirname, "..", "js", "main.js");
  let code = fs.readFileSync(srcPath, "utf8");
  const tail = code.lastIndexOf("})();");
  if (tail < 0) throw new Error("IIFE tail not found");
  const hook = `
globalThis.__X = {
  BN: BN, BE: BE, ADJ: ADJ, TR: TR, NS: NS, BLK: BLK,
  RCV: (typeof RCV !== "undefined" ? RCV : null),
  D: D, B: B, MG: MG, LI: LI, tiers: tiers, namedCount: namedCount,
  render: render, stepTraffic: stepTraffic, stepBlocks: stepBlocks,
  enter: enter, pick: pick, addBlock: addBlock, layout: layout, fit: fit,
  blockMark: (typeof blockMark !== "undefined" ? blockMark : null),
  qpt: qpt, ctl: ctl, cc: function () { return [CC0, CC1]; },
  trailSpan: (typeof trailSpan !== "undefined" ? trailSpan : null),
  barrierStopL: (typeof barrierStopL !== "undefined" ? barrierStopL : null),
  barrierStopR: (typeof barrierStopR !== "undefined" ? barrierStopR : null),
  barrierOn: (typeof barrierOn !== "undefined" ? barrierOn : null),
  edgeClosed: (typeof edgeClosed !== "undefined" ? edgeClosed : null),
  setEdgeState: (typeof setEdgeState !== "undefined" ? setEdgeState : null),
  P: (typeof P !== "undefined" ? P : null),
  EGCX: (typeof EGCX !== "undefined" ? EGCX : null),
  EGCY: (typeof EGCY !== "undefined" ? EGCY : null),
  EGMX: (typeof EGMX !== "undefined" ? EGMX : null),
  EGMY: (typeof EGMY !== "undefined" ? EGMY : null),
  OFFS: (typeof OFFS !== "undefined" ? OFFS : null),
  ftD: ftD,
  ftT: ftT,
  updateScroll: (typeof updateScroll !== "undefined" ? updateScroll : null),
  updateTelemetry: (typeof updateTelemetry !== "undefined" ? updateTelemetry : null),
  startLoop: (typeof startLoop !== "undefined" ? startLoop : null),
  stopLoop: (typeof stopLoop !== "undefined" ? stopLoop : null),
  tick: (typeof tick !== "undefined" ? tick : null),
  requestTick: (typeof requestTick !== "undefined" ? requestTick : null),
  requestStaticRedraw: (typeof requestStaticRedraw !== "undefined" ? requestStaticRedraw : null),
  updateHeroVisibility: (typeof updateHeroVisibility !== "undefined" ? updateHeroVisibility : null),
  updateProofVisibility: (typeof updateProofVisibility !== "undefined" ? updateProofVisibility : null),
  setProofVisible: (typeof setProofVisible !== "undefined" ? setProofVisible : null),
  telemetryTick: (typeof telemetryTick !== "undefined" ? telemetryTick : null),
  startTelemetry: (typeof startTelemetry !== "undefined" ? startTelemetry : null),
  stopTelemetry: (typeof stopTelemetry !== "undefined" ? stopTelemetry : null),
  frameStats: (typeof frameStats !== "undefined" ? frameStats : null),
  fitSub: (typeof fitSub !== "undefined" ? fitSub : null),
  setText: (typeof setText !== "undefined" ? setText : null),
  updateEdgeGeom: (typeof updateEdgeGeom !== "undefined" ? updateEdgeGeom : null),
  updateNodePositions: (typeof updateNodePositions !== "undefined" ? updateNodePositions : null),
  renderBackground: (typeof renderBackground !== "undefined" ? renderBackground : null),
  renderHero: (typeof renderHero !== "undefined" ? renderHero : null),
  S: (typeof S !== "undefined" ? S : null),
  vs: (typeof vs !== "undefined" ? vs : null),
  tm: (typeof tm !== "undefined" ? tm : null),
  ST: {
    OPEN: (typeof ST_OPEN !== "undefined" ? ST_OPEN : 0),
    PEND: (typeof ST_PEND !== "undefined" ? ST_PEND : 1),
    BLOCKED: (typeof ST_BLOCKED !== "undefined" ? ST_BLOCKED : 2),
    RECOVER: (typeof ST_RECOVER !== "undefined" ? ST_RECOVER : 3)
  },
  RECOVER_DUR: (typeof RECOVER_DUR !== "undefined" ? RECOVER_DUR : 0),
  geom: function () {
    return { VW: VW, VH: VH, VPAD: VPAD, CW: CW, CH: CH, VX: VX, BS: BS, NARROW: NARROW, PORT: PORT };
  },
  state: function () {
    return { live: live, reduce: reduce, sysReduce: sysReduce, userMotion: userMotion, NARROW: NARROW, CW: CW, CH: CH, VX: VX };
  },
  motion: function () {
    return {
      sysReduce: sysReduce, userMotion: userMotion, reduce: reduce,
      label: motionBtn ? motionBtn.textContent : null,
      hidden: motionBtn ? motionBtn.hidden : null,
      attr: document.documentElement.getAttribute("data-motion")
    };
  },
  applyMotionMode: (typeof applyMotionMode !== "undefined" ? applyMotionMode : null),
  flags: function () {
    return {
      live: live, reduce: reduce, go: go, nd: nd, t0: t0,
      last: last, rafId: rafId, ftPrev: (typeof ftPrev !== "undefined" ? ftPrev : 0),
      ftN: ftD.length, ftT: ftT.length, scrollPct: scrollPct,
      heroVisible: (typeof heroVisible !== "undefined" ? heroVisible : true),
      proofVisible: (typeof proofVisible !== "undefined" ? proofVisible : true),
      resizePending: (typeof resizePending !== "undefined" ? resizePending : false),
      staticPending: (typeof staticPending !== "undefined" ? staticPending : false),
      ticking: (typeof ticking !== "undefined" ? ticking : false),
      teleTimer: (typeof teleTimer !== "undefined" ? teleTimer : 0),
      docHidden: document.hidden
    };
  },
  setReduce: function (v) { reduce = v; },
  setLast: function (v) { last = v; }
};
`;
  code = code.slice(0, tail) + hook + code.slice(tail);

  let nowMs = cfg.now || 1000;
  const rafMap = new Map();
  let rafNext = 1;
  const timeouts = new Map();
  const intervals = new Map();
  let timerNext = 1;
  const docEls = {};
  const canvases = {};
  const contexts = {};
  const winListeners = {};
  const docListeners = {};
  const mqListeners = [];
  const ioInstances = [];
  let reduceMedia = !!cfg.reduce;

  function addToMap(map, type, fn) {
    (map[type] = map[type] || []).push(fn);
  }
  function fireMap(map, type, ev) {
    (map[type] || []).slice().forEach((fn) => fn(ev));
  }
  function fireEl(id, type, ev) {
    const el = docEls[id];
    if (el && el._listeners[type]) el._listeners[type].slice().forEach((fn) => fn(ev));
  }

  const getCtx = (id, record) => {
    if (!contexts[id]) contexts[id] = makeContext(id, record);
    return contexts[id];
  };
  const doc = {
    hidden: false,
    documentElement: {
      scrollHeight: cfg.scrollHeight || 3000,
      _attrs: {},
      classList: {
        _s: new Set(),
        add(...c) { c.forEach((x) => this._s.add(x)); },
        remove(...c) { c.forEach((x) => this._s.delete(x)); },
        contains(c) { return this._s.has(c); }
      },
      setAttribute(k, v) { this._attrs[k] = String(v); },
      getAttribute(k) { return Object.prototype.hasOwnProperty.call(this._attrs, k) ? this._attrs[k] : null; }
    },
    getElementById(id) {
      if (!docEls[id]) {
        const isCanvas = id === "cb" || id === "cv" || id === "halo-spiky";
        const c = isCanvas ? getCtx(id, id === "cb").ctx : null;
        if (isCanvas) canvases[id] = { ctx: c, state: getCtx(id, id === "cb").state };
        docEls[id] = makeEl(id, c);
      }
      return docEls[id];
    },
    createElement(tag) {
      return makeEl(tag, null);
    },
    querySelector(sel) {
      if (sel === "#h2 b") return docEls["#h2 b"] || (docEls["#h2 b"] = makeEl("#h2 b", null));
      if (sel === "#h2 i") return docEls["#h2 i"] || (docEls["#h2 i"] = makeEl("#h2 i", null));
      return null;
    },
    querySelectorAll() { return []; },
    addEventListener(type, fn) { addToMap(docListeners, type, fn); },
    removeEventListener(type, fn) {
      const a = docListeners[type];
      if (!a) return;
      const i = a.indexOf(fn);
      if (i >= 0) a.splice(i, 1);
    },
    createRange() {
      return {
        selectNodeContents() {},
        getBoundingClientRect() { return { width: 100 }; }
      };
    },
    fonts: {
      load() { return Promise.resolve([]); },
      forEach() {}
    }
  };

  const mq = {
    get matches() { return reduceMedia; },
    media: "(prefers-reduced-motion: reduce)",
    addEventListener(type, fn) { if (type === "change") mqListeners.push(fn); },
    removeEventListener(type, fn) {
      const i = mqListeners.indexOf(fn);
      if (i >= 0) mqListeners.splice(i, 1);
    }
  };

  function FakeIO(cb, opts) {
    this.cb = cb;
    this.opts = opts || {};
    this.targets = [];
    ioInstances.push(this);
  }
  FakeIO.prototype.observe = function (t) {
    if (this.targets.indexOf(t) < 0) this.targets.push(t);
  };
  FakeIO.prototype.unobserve = function (t) {
    const i = this.targets.indexOf(t);
    if (i >= 0) this.targets.splice(i, 1);
  };
  FakeIO.prototype.disconnect = function () { this.targets.length = 0; };

  const win = {
    document: doc,
    innerWidth: cfg.w || 1440,
    innerHeight: cfg.h || 900,
    devicePixelRatio: cfg.dpr || 1,
    scrollY: cfg.scrollY || 0,
    matchMedia() { return mq; },
    addEventListener(type, fn) { addToMap(winListeners, type, fn); },
    removeEventListener(type, fn) {
      const a = winListeners[type];
      if (!a) return;
      const i = a.indexOf(fn);
      if (i >= 0) a.splice(i, 1);
    },
    performance: {
      now() { return nowMs; },
      getEntriesByType() { return []; }
    },
    requestAnimationFrame(f) {
      const id = rafNext++;
      rafMap.set(id, f);
      return id;
    },
    cancelAnimationFrame(id) { rafMap.delete(id); },
    setTimeout(f, ms) {
      const id = timerNext++;
      timeouts.set(id, { f, ms });
      return id;
    },
    clearTimeout(id) { timeouts.delete(id); },
    setInterval(f, ms) {
      const id = timerNext++;
      intervals.set(id, { f, ms });
      return id;
    },
    clearInterval(id) { intervals.delete(id); },
    location: { protocol: "http:", origin: "http://localhost", href: "http://localhost/" },
    navigator: {},
    Promise,
    URL,
    Math: Object.create(Math),
    console
  };
  win.IntersectionObserver = cfg.noIO ? undefined : FakeIO;
  win.window = win;
  win.self = win;
  win.globalThis = win;
  win.Math.random = mulberry(cfg.seed || 12345);
  if (cfg.rects) {
    Object.keys(cfg.rects).forEach((id) => {
      doc.getElementById(id)._rect = cfg.rects[id];
    });
  }
  vm.createContext(win);
  vm.runInContext(code, win, { filename: srcPath });

  return {
    X: win.__X,
    sandbox: win,
    doc,
    docEls,
    canvases,
    contexts,
    rafMap,
    timeouts,
    intervals,
    ioInstances,
    winListeners,
    docListeners,
    mqListeners,
    pendingRaf() { return rafMap.size; },
    stepRaf(ts) {
      if (ts !== undefined) nowMs = ts;
      const cbs = Array.from(rafMap.values());
      rafMap.clear();
      for (const f of cbs) f(nowMs);
      return cbs.length;
    },
    runTimeouts() {
      const list = Array.from(timeouts.values());
      timeouts.clear();
      list.forEach((t) => t.f());
      return list.length;
    },
    fireIntervals() {
      const list = Array.from(intervals.values());
      list.forEach((t) => t.f());
      return list.length;
    },
    fireWin(type, ev) { fireMap(winListeners, type, ev || {}); },
    fireDoc(type, ev) { fireMap(docListeners, type, ev || {}); },
    fireEl(id, type, ev) { fireEl(id, type, ev || {}); },
    setHidden(h) {
      doc.hidden = !!h;
      fireMap(docListeners, "visibilitychange", {});
    },
    setReduceMedia(v) {
      reduceMedia = !!v;
      mqListeners.slice().forEach((fn) => fn({ matches: reduceMedia }));
    },
    setRect(id, rect) { doc.getElementById(id)._rect = rect; },
    setIntersecting(id, isIntersecting) {
      const target = doc.getElementById(id);
      ioInstances.forEach((io) => {
        if (io.targets.indexOf(target) >= 0) {
          io.cb([{ target, isIntersecting: !!isIntersecting }]);
        }
      });
    },
    setNow(v) { nowMs = v; },
    getNow() { return nowMs; }
  };
}

function topologyProjection(X) {
  const nodes = X.BN.map((n) => ({
    id: n.id, grp: n.grp, tier: n.tier,
    nx: n.nx, ny: n.ny, a1: n.a1, a2: n.a2, p1: n.p1, p2: n.p2,
    r: n.r, br: n.br, lv: n.lv, lb: n.lb, sd: n.sd, oy: n.oy, tx: n.tx
  }));
  const edges = X.BE.map((e) => ({
    a: e.a, b: e.b, k: e.k, br: e.br, fl: e.fl, pd: e.pd, ph: e.ph, len0: e.len0
  }));
  return { nodes, edges };
}

module.exports = { loadMain, topologyProjection, mulberry };
