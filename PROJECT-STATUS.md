# ZETIX — Project Status (Authoritative Handoff)

Last updated: Phase 1 completion (Core Functionality & Accessibility).

## Current project architecture

- **Repository:** `https://github.com/liviu2075/zetix`, branch `main`.
- **Site type:** single static page — `index.html`, `404.html`, `css/styles.css`, three plain
  scripts (`js/main.js`, `js/brief.js`, `js/nav.js`). No build step, no framework, no backend,
  no database, no runtime dependencies.
- **Hosting (verified in Phase 5 docs):** Cloudflare Pages project `zetix` (`zetix.pages.dev`),
  custom domain `https://zetix.dev`, DNS on Cloudflare (`javier.ns.cloudflare.com`,
  `kinsley.ns.cloudflare.com`), Git deploy on `main`. `_headers` in repo root is applied by
  Cloudflare Pages. GitHub Pages is not used.
- **Security headers:** `_headers` defines CSP (including SHA-256 hash for `404.html` inline
  style), HSTS, X-Frame-Options DENY, Permissions-Policy, X-Content-Type-Options, Referrer-Policy.
- **Runtime privacy posture:** no third-party requests, no page-set cookies, no trackers, no
  analytics, no audio; contact form prepares text in the browser and opens a mailto draft /
  copies text (no Zetix server submission).
- **Fonts/assets:** self-hosted WOFF2 fonts (Space Grotesk, JetBrains Mono, OFL 1.1 licenses in
  `assets/fonts/`), local SVG/PNG logo assets. Provenance in `assets/PROVENANCE.md`.

## Completed phases

- **Phase 1 — Core Functionality & Accessibility (this task): COMPLETE, committed to `main` and published via Cloudflare Pages.**
  See `PHASE-1-REPORT.md` for full detail:
  - Navigation cube enlarged to 136px so all five `.nv-c` columns are ≥24×24 CSS px (24.7px wide,
    44px+ tall) with unchanged logo identity, labels, active state and focus ring.
  - All five main sections (`#what`, `#steps`, `#proof`, `#verify`, `#brief`) map one-to-one to
    the five columns in page order. Active indicator uses a 25% probe, activates last section
    Brief at page end on tall viewports, falls back to first section after hero on short
    landscape, and locks to the clicked column until real user input/resize.
  - Hero progressive enhancement: essential hero message visible in normal flow without JS /
    failed init; `html.js` added only after successful main.js initialization; existing cube
    animation, reduced-motion and Pause/Resume behavior preserved.
  - Proof distinguishes browser measurements from the generated simulated network; simulated
    cells/notes/button output explicitly say "not real infrastructure / network measurements".
  - Privacy/measurement copy updated: session/device scope, caching/extensions/blocked requests
    caveat, Verify performs additional independent checks; footer claims qualified to the page.
- **Previous implementation work already in repository (see `docs/DECIZII.md`, `docs/BASELINE.md`):**
  Phase 0 baseline, initial Proof/accessibility work, motion control/reduced-motion hardening,
  SEO/metadata, static-host security headers and Cloudflare Pages release checks, responsive
  layout/text copy corrections, Brief field removal, yellow tagline, smaller X markers.

## Current implementation state

- Phase 1 changes are saved in the files listed in `PHASE-1-REPORT.md`, committed to `main`
  and published through the existing Cloudflare Pages deployment.
- Tests (last run in this state):
  - `node tests/run-tests.js` — **79 passed**
  - `node tests/run-phase3-tests.js` — **95 passed**
  - `node tests/run-phase4-tests.js` — **51 passed**
  - `tests/measure-phase4-browser.py` — **125 passed** (Playwright Chromium headless)
  - topology fixture vs `tests/fixtures/topology-before.json` — identical.
- Local preview: `python3 -m http.server 8000` → `http://localhost:8000/` (also works by
  opening `index.html`; JS-enabled mode animates, no-JS fallback shows hero message).
- Git: Phase 1 was committed on `main` and pushed for publication. `graphify-out/` remains
  untracked generated tooling output; do not add it to product commits unless intentionally desired.

## Approved decisions that must not be reversed

- No build step, no backend/database, no framework, no external runtime dependencies; keep
  static Cloudflare Pages compatibility and `_headers` untouched unless explicitly planned.
- Keep `js/main.js` as one file; `js/brief.js` stays separate so contact works if graphics fail.
- Deterministic network topology (125 nodes, seeded `rnd(5)`, PRNG call order) and its fixture
  must stay unchanged. Traffic/blockages use `Math.random` only after topology generation.
- Brief has only "What needs to exist" and "When, and anything we should know"; do not
  reintroduce "Who sent you", stale Proof placeholder or old technical explanation.
- Hero essential text must remain visible without JS / failed initialization; animation enhances
  rather than owns content visibility. Keep `prefers-reduced-motion` and Pause/Resume control.
- Navigation keeps the existing five-column logo (same SVG/proportions/colors), active indicator,
  aria labels and visible gold focus ring; hit targets must stay ≥24×24 CSS px.
- Simulated network values must always be labelled as generated simulation, never as real
  infrastructure/measurements. Do not claim browser readings certify delivery infrastructure or
  make absolute privacy/security guarantees beyond evidence (page-scoped wording only).
- No audio, analytics, trackers, third-party requests, page-set cookies or JS storage.
- Privacy claims remain brief-browser/mailto-accurate and prove no server submission of brief.
- Do not publish/push/change hosting or DNS without explicit human approval.

## Outstanding issues / known limitations

- Automated browser checks are Chromium headless only; physical mobile devices, real screen
  readers and Firefox were not run in this environment.
- Delayed JS after first paint can visibly switch from no-JS hero fallback to animated idle hero.
- Browser timing/resource values are inherently affected by caching, extensions and blocked
  requests; copy now states this limitation.
- `www.zetix.dev` serves 200 without apex redirect (canonical link points to `zetix.dev`); edge
  cache TTL / exact Cloudflare dashboard settings remain to verify manually.
- Nav cube is now 136px (148px box with padding) on desktop/mobile — larger than the prior 76/52px
  visually. This is intentional to meet 24px target width without overlapping columns.
- `docs/BASELINE.md` is a historical Phase 0 snapshot; use this file, `PHASE-1-REPORT.md` and
  `docs/DECIZII.md` for current state.

## Next phase

**Next phase: Phase 2 — Security and Deployment.** Not started. Do not perform Phase 2 or later
work until instructed.
