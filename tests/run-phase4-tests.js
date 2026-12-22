/* Phase 4 regression tests: motion lifecycle, overrides, reduced scene and brief form.
   Run with: node tests/run-phase4-tests.js */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { loadMain } = require("./harness");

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
function calls(h, id, name) {
  return h.contexts[id].state.calls[name] || 0;
}
function blockedCount(X) {
  return X.BE.filter((e) => e.st === X.ST.BLOCKED).length;
}

console.log("\n[1] Motion control: default loop, pause freezes, resume restarts");
{
  const h = loadMain({ w: 1440, h: 900, seed: 201 });
  const X = h.X;
  let m = X.motion();
  check("motion load: button visible and labelled Pause motion", m.label === "Pause motion" && m.hidden === false, JSON.stringify(m));
  check("motion load: data-motion running, follows system default", m.attr === "running" && m.reduce === false && m.sysReduce === false && m.userMotion === null, JSON.stringify(m));
  check("motion load: one rAF and telemetry timer", h.pendingRaf() === 1 && h.intervals.size === 1);

  h.stepRaf(1016);
  h.stepRaf(1032);
  const uBefore = Array.from(X.TR.u);
  const cbBefore = calls(h, "cb", "clearRect");
  h.fireEl("motion-toggle", "click", {});
  m = X.motion();
  check("pause click: label Resume motion, data-motion paused", m.label === "Resume motion" && m.attr === "paused" && m.reduce === true && m.userMotion === false, JSON.stringify(m));
  check("pause click: rAF and telemetry timer stopped", h.pendingRaf() === 0 && h.intervals.size === 0 && X.flags().teleTimer === 0);
  check("pause click: one static render happened", calls(h, "cb", "clearRect") === cbBefore + 1, "cb=" + calls(h, "cb", "clearRect"));
  check("pause click: five blocked connections in BLK", blockedCount(X) === 5 && X.BLK.length === 5, "blocked=" + blockedCount(X) + " BLK=" + X.BLK.length);
  check("paused: no frame callbacks or traffic after stepping frames", h.stepRaf(4000) === 0 && Array.from(X.TR.u).every((v, i) => v === uBefore[i]));

  h.fireEl("motion-toggle", "click", {});
  m = X.motion();
  check("resume click: label Pause motion, data-motion running", m.label === "Pause motion" && m.attr === "running" && m.reduce === false && m.userMotion === true, JSON.stringify(m));
  check("resume click: rAF and telemetry timer restart", h.pendingRaf() === 1 && h.intervals.size === 1);
  h.stepRaf(4016);
  h.stepRaf(4032);
  check("resume: continuous loop schedules next frame and records interval", h.pendingRaf() === 1 && X.flags().ftN === 1 && X.ftD[0] === 16, "ftD=" + X.ftD);
  check("resume: traffic advances again", Array.from(X.TR.u).some((v, i) => v !== uBefore[i]));
}

console.log("\n[2] Pausing mid-transition completes the live scene and labels");
{
  const h = loadMain({ w: 1024, h: 768, seed: 202 });
  const X = h.X;
  h.stepRaf(1016);
  h.docEls.hit.onclick();
  check("hero click: live class added and transition timers pending", h.docEls.st.classList.contains("live") && h.timeouts.size > 0);
  h.fireEl("motion-toggle", "click", {});
  const st = h.docEls.st;
  const m = X.motion();
  check("mid-transition pause: live/map/go/nodes classes set", st.classList.contains("live") && st.classList.contains("map") && st.classList.contains("go") && st.classList.contains("nodes"));
  check("mid-transition pause: only Back remains in hero (hit hidden by live class)", st.classList.contains("live"));
  check("mid-transition pause: timers cleared, loop static", h.timeouts.size === 0 && h.pendingRaf() === 0 && h.intervals.size === 0 && m.label === "Resume motion" && m.attr === "paused", JSON.stringify({ timers: h.timeouts.size, raf: h.pendingRaf(), m }));
  check("mid-transition pause: all five live labels are fully visible", X.vs.length === 5 && X.vs.every((v) => +v.style.opacity === 1), X.vs.map((v) => v.style.opacity));
  const cb0 = calls(h, "cb", "clearRect");
  check("mid-transition pause: frozen frame does not redraw", h.stepRaf(2500) === 0 && calls(h, "cb", "clearRect") === cb0);
  h.fireEl("motion-toggle", "click", {});
  h.stepRaf(2516);
  check("mid-transition resume: live loop redraws", h.pendingRaf() === 1 && calls(h, "cb", "clearRect") > cb0);
}

console.log("\n[3] System reduced-motion changes at runtime (no override)");
{
  const h = loadMain({ w: 1440, h: 900, seed: 203 });
  const X = h.X;
  h.stepRaf(1016);
  h.stepRaf(1032);
  const tr0 = Array.from(X.TR.u);
  h.setReduceMedia(true);
  let m = X.motion();
  check("runtime reduce: pauses loop/telemetry and updates control", m.reduce === true && m.sysReduce === true && m.label === "Resume motion" && m.attr === "paused" && h.pendingRaf() === 0 && h.intervals.size === 0, JSON.stringify(m));
  check("runtime reduce: static frame has five blockers", blockedCount(X) === 5 && X.BLK.length === 5);
  check("runtime reduce: traffic does not move", h.stepRaf(4000) === 0 && Array.from(X.TR.u).every((v, i) => v === tr0[i]));
  h.setReduceMedia(false);
  m = X.motion();
  check("runtime motion restored: resumes automatically", m.reduce === false && m.sysReduce === false && m.label === "Pause motion" && m.attr === "running" && m.userMotion === null && h.pendingRaf() === 1 && h.intervals.size === 1, JSON.stringify(m));
  h.stepRaf(4016);
  h.stepRaf(4032);
  check("runtime motion restored: traffic advances", Array.from(X.TR.u).some((v, i) => v !== tr0[i]));
}

console.log("\n[4] Explicit visitor choice persists across system preference changes");
{
  const h = loadMain({ w: 1440, h: 900, seed: 204 });
  const X = h.X;
  h.fireEl("motion-toggle", "click", {});
  h.setReduceMedia(true);
  h.setReduceMedia(false);
  let m = X.motion();
  check("explicit Pause persists while OS preference changes", m.reduce === true && m.userMotion === false && m.sysReduce === false && m.label === "Resume motion" && m.attr === "paused" && h.pendingRaf() === 0 && h.intervals.size === 0, JSON.stringify(m));
}
{
  const h = loadMain({ w: 1440, h: 900, seed: 205, reduce: true });
  const X = h.X;
  let m = X.motion();
  check("reduced load: control says Resume motion and is paused", m.label === "Resume motion" && m.attr === "paused" && m.reduce === true && m.sysReduce === true && m.userMotion === null && h.pendingRaf() === 0 && h.intervals.size === 0, JSON.stringify(m));
  check("reduced load: static frame has five blockers", blockedCount(X) === 5 && X.BLK.length === 5);
  h.fireEl("motion-toggle", "click", {});
  m = X.motion();
  check("explicit Resume under system reduce enables motion for visit", m.reduce === false && m.sysReduce === true && m.userMotion === true && m.label === "Pause motion" && m.attr === "running" && h.pendingRaf() === 1 && h.intervals.size === 1, JSON.stringify(m));
  check("telemetry names explicit resume under system reduce", /full animation \(resumed by you\)/.test(h.docEls["t-rm-sub"].textContent), h.docEls["t-rm-sub"].textContent);
  const writes0 = h.docEls["t-rm-sub"]._textWrites;
  h.setReduceMedia(false);
  let sub = h.docEls["t-rm-sub"].textContent;
  check("OS change while explicitly resumed refreshes telemetry without pausing", /^full animation$/.test(sub) && h.docEls["t-rm-sub"]._textWrites === writes0 + 1 && h.pendingRaf() === 1, sub + " writes=" + (h.docEls["t-rm-sub"]._textWrites - writes0));
  h.setReduceMedia(true);
  m = X.motion();
  sub = h.docEls["t-rm-sub"].textContent;
  check("explicit Resume persists across OS preference changes", m.reduce === false && m.userMotion === true && m.sysReduce === true && m.label === "Pause motion" && m.attr === "running" && /resumed by you/.test(sub), JSON.stringify(m) + " " + sub);
  h.fireEl("motion-toggle", "click", {});
  m = X.motion();
  check("explicit Pause under system reduce returns to paused", m.reduce === true && m.userMotion === false && m.label === "Resume motion" && m.attr === "paused" && h.pendingRaf() === 0, JSON.stringify(m));
}

console.log("\n[5] Transport and phase text still reflect reduced state");
{
  const h = loadMain({ w: 1440, h: 900, seed: 206 });
  const X = h.X;
  h.fireEl("motion-toggle", "click", {});
  check("paused telemetry: reduced motion reads on, fps static", h.docEls["t-rm"].textContent === "on" && h.docEls["t-fps"].textContent === "static", h.docEls["t-rm"].textContent + " / " + h.docEls["t-fps"].textContent);
  check("paused telemetry sub explains no animation loop", /motion paused: no animation loop/.test(h.docEls["t-fps-sub"].textContent), h.docEls["t-fps-sub"].textContent);
  check("paused network test text says traffic is off", (function () {
    const outEl = h.doc.getElementById("t-result");
    const before = outEl.textContent;
    h.fireEl("t-btn-network", "click", {});
    const out = outEl.textContent;
    return out !== before && /Simulated network illustration/.test(out) && /not real infrastructure/.test(out) && /5 blocked, drawn static/.test(out) && /0 signals moving/.test(out);
  })(), h.docEls["t-result"].textContent);
  check("running network test also labels values as simulated", (function () {
    const h2 = loadMain({ w: 1440, h: 900, seed: 207 });
    h2.fireEl("t-btn-network", "click", {});
    const out = h2.docEls["t-result"].textContent;
    return /Simulated network illustration/.test(out) && /not real infrastructure/.test(out) && /animated signals/.test(out);
  })());
}

/* ---------- Brief form: fake DOM around the real js/brief.js ---------- */
function makeBriefEnv() {
  const clicked = []; // mailto anchors clicked
  let clipboardCalls = 0;
  const clipboard = {
    mode: "ok",
    text: null,
    writeText(t) {
      clipboardCalls++;
      if (clipboard.mode === "reject") return Promise.reject(new Error("blocked"));
      clipboard.text = t;
      return Promise.resolve();
    }
  };
  const listeners = {};
  const document = {
    activeElement: null,
    body: {
      children: [],
      appendChild(el) { this.children.push(el); },
      removeChild(el) { const i = this.children.indexOf(el); if (i >= 0) this.children.splice(i, 1); }
    },
    createElement(tag) {
      return {
        tagName: tag.toUpperCase(),
        href: "",
        hidden: false,
        click() { if (this.href.indexOf("mailto:") === 0) clicked.push(this.href); }
      };
    }
  };
  function makeEl(id, opts) {
    opts = opts || {};
    const attrs = {};
    const el = {
      id,
      value: "",
      hidden: !!opts.hidden,
      className: "",
      textContent: "",
      selectionStart: 0,
      selectionEnd: 0,
      validityMessage: "",
      reportCount: 0,
      addEventListener(type, fn) { (listeners[id] = listeners[id] || {}); (listeners[id][type] = listeners[id][type] || []).push(fn); },
      setAttribute(k, v) { attrs[k] = String(v); },
      removeAttribute(k) { delete attrs[k]; },
      getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; },
      setCustomValidity(msg) { this.validityMessage = msg; },
      reportValidity() { this.reportCount++; },
      focus() { document.activeElement = this; },
      select() { this.selectionStart = 0; this.selectionEnd = this.value.length; },
      setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; }
    };
    return el;
  }
  const els = {
    "brief-form": makeEl("brief-form"),
    "b-scope": makeEl("b-scope"),
    "b-notes": makeEl("b-notes"),
    "b-status": makeEl("b-status"),
    "b-copy": makeEl("b-copy"),
    "b-manual": makeEl("b-manual", { hidden: true }),
    "b-manual-text": makeEl("b-manual-text")
  };
  document.getElementById = (id) => els[id] || null;
  const navigator = { clipboard };
  const code = fs.readFileSync(path.join(__dirname, "..", "js", "brief.js"), "utf8");
  vm.runInNewContext(code, {
    document,
    navigator,
    encodeURIComponent,
    Promise,
    Math,
    console
  });
  function fire(id, type, ev) {
    (listeners[id] && listeners[id][type] || []).forEach((fn) => fn(ev || {}));
  }
  function submit() {
    const ev = { prevented: false, preventDefault() { this.prevented = true; } };
    fire("brief-form", "submit", ev);
    return ev;
  }
  return { els, clicked, clipboard, navigator, fire, submit, document, clipboardCalls: () => clipboardCalls };
}
function flush() {
  return new Promise((resolve) => setImmediate(resolve));
}

(async function formTests() {
  console.log("\n[6] Brief form validation, mailto and manual fallback");
  {
    const env = makeBriefEnv();
    const { els, clicked } = env;
    env.submit();
    check("empty submit: prevented, error feedback, aria-invalid, focus back on scope",
      els["b-status"].className === "status-msg err" &&
      /Write what needs to exist first/.test(els["b-status"].textContent) &&
      els["b-scope"].getAttribute("aria-invalid") === "true" &&
      env.document.activeElement === els["b-scope"] &&
      clicked.length === 0,
      JSON.stringify({ status: els["b-status"].textContent, cls: els["b-status"].className, inv: els["b-scope"].getAttribute("aria-invalid") }));
    check("empty submit: custom validity mentions spaces alone", /spaces alone/.test(els["b-scope"].validityMessage), els["b-scope"].validityMessage);
    check("empty submit: manual area stays hidden", els["b-manual"].hidden === true);

    els["b-scope"].value = "   ";
    els["b-notes"].value = "my notes";
    env.submit();
    check("whitespace-only submit: rejected and fields untouched",
      /Write what needs to exist first/.test(els["b-status"].textContent) &&
      els["b-notes"].value === "my notes" && clicked.length === 0);

    els["b-scope"].value = "a website for my clinic";
    env.fire("b-scope", "input", {});
    check("typing in scope clears custom validity and aria-invalid",
      els["b-scope"].validityMessage === "" && els["b-scope"].getAttribute("aria-invalid") === null);

    els["b-notes"].value = "my notes";
    env.submit();
    const href = clicked[0] || "";
    const expectedUrl = "mailto:hello@zetix.dev?subject=" +
      encodeURIComponent("zetix brief: a website for my clinic") + "&body=" + encodeURIComponent(
        "zetix brief\nscope: a website for my clinic\nconstraints: my notes\nfrom: zetix.dev"
      );
    check("valid submit: opens one mailto draft with exact encoded fields", clicked.length === 1 && href === expectedUrl, href);
    check("valid submit: status says draft may open and nothing has been sent",
      /mail app should open with a draft/.test(els["b-status"].textContent) &&
      /Nothing has been sent/.test(els["b-status"].textContent) &&
      !/err/.test(els["b-status"].className));
    check("valid submit: preserves all field values and keeps manual hidden",
      els["b-scope"].value === "a website for my clinic" && els["b-notes"].value === "my notes" &&
      els["b-manual"].hidden === true);

    els["b-scope"].value = "x".repeat(1500);
    els["b-notes"].value = "y".repeat(800);
    env.submit();
    check("too-long brief: no second mailto, manual area shown, selected and focused",
      clicked.length === 1 && els["b-manual"].hidden === false &&
      env.document.activeElement === els["b-manual-text"] &&
      els["b-manual-text"].selectionStart === 0 &&
      els["b-manual-text"].selectionEnd === els["b-manual-text"].value.length &&
      /too long for a mail link/.test(els["b-status"].textContent) &&
      /err/.test(els["b-status"].className) &&
      els["b-scope"].value === "x".repeat(1500) && els["b-notes"].value === "y".repeat(800));
    check("too-long brief: manual text contains the brief",
      els["b-manual-text"].value.indexOf("x".repeat(100)) >= 0 &&
      els["b-manual-text"].value.indexOf("y".repeat(100)) >= 0);

    els["b-notes"].value = "short edit";
    env.fire("b-notes", "input", {});
    check("editing while manual copy is open refreshes its text",
      els["b-manual-text"].value.indexOf("short edit") >= 0 &&
      els["b-manual-text"].value.indexOf("x".repeat(100)) >= 0);
  }
  {
    const env = makeBriefEnv();
    const { els } = env;
    els["b-scope"].value = "an app for my team";
    els["b-notes"].value = "next month";
    env.fire("b-copy", "click", {});
    await flush();
    check("copy success: clipboard receives brief and status confirms",
      env.clipboard.text.indexOf("scope: an app for my team") >= 0 &&
      env.clipboard.text.indexOf("constraints: next month") >= 0 &&
      els["b-status"].textContent === "Copied to the clipboard." &&
      els["b-status"].className === "status-msg ok" &&
      els["b-manual"].hidden === true &&
      els["b-scope"].value === "an app for my team");

    env.clipboard.mode = "reject";
    env.fire("b-copy", "click", {});
    await flush();
    check("copy rejected: manual fallback is shown, selected, focused and honest",
      els["b-manual"].hidden === false &&
      env.document.activeElement === els["b-manual-text"] &&
      els["b-manual-text"].selectionStart === 0 &&
      els["b-manual-text"].selectionEnd === els["b-manual-text"].value.length &&
      /blocked automatic copying/.test(els["b-status"].textContent) &&
      /err/.test(els["b-status"].className) &&
      els["b-manual-text"].value.indexOf("an app for my team") >= 0);

    env.navigator.clipboard = undefined;
    const callsBefore = env.clipboardCalls();
    env.fire("b-copy", "click", {});
    await flush();
    check("clipboard API absent: manual fallback explains it",
      env.clipboardCalls() === callsBefore &&
      els["b-manual"].hidden === false &&
      /not available/.test(els["b-status"].textContent) &&
      /err/.test(els["b-status"].className));

    els["b-scope"].value = "   ";
    env.fire("b-copy", "click", {});
    check("copy with empty scope: same validation, no clipboard write",
      env.clipboardCalls() === callsBefore &&
      /Write what needs to exist first/.test(els["b-status"].textContent) &&
      els["b-scope"].getAttribute("aria-invalid") === "true" &&
      env.document.activeElement === els["b-scope"]);
  }

  console.log("\n" + (failed ? "FAILED (" + failed + " of " + (passed + failed) + ")" : "ALL PASSED (" + passed + ")"));
  if (failed) {
    console.log(failures.join("\n"));
    process.exit(1);
  }
})();
