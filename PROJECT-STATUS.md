# ZETIX — Project Status (Authoritative Handoff)

Last updated: Phase 4 completion (Performance & Optimization).

## Current project architecture

- **Repository:** `https://github.com/liviu2075/zetix`, branch `main`.
- **Site type:** single static page — `index.html`, `404.html`, `css/styles.css`, three plain
  scripts (`js/main.js`, `js/brief.js`, `js/nav.js`), local assets/fonts. No build step, no
  framework, no backend, no database, no runtime dependencies.
- **Hosting (verified in prior phases):** Cloudflare Pages project `zetix` (`zetix.pages.dev`),
  custom domain `https://zetix.dev`, DNS on Cloudflare (`javier.ns.cloudflare.com`,
  `kinsley.ns.cloudflare.com`), Git deploy on `main`. `_headers` in repo root is applied by
  Cloudflare Pages. GitHub Pages is not used. `_redirects` is now also in repo root for Pages.
- **Security headers (`_headers`, repo config):** CSP with `default-src 'none'`,
  `script-src 'self'`, `script-src-attr 'none'`, style SHA-256 hash for `404.html`, `img/font-src
  'self'`, `connect/object/media/frame/worker-src 'none'`, `base-uri/form-action/frame-ancestors
  'none'`; HSTS `max-age=31536000`; X-Frame-Options DENY; X-Content-Type-Options nosniff;
  Referrer-Policy strict-origin-when-cross-origin; Permissions-Policy restricted; COOP
  `same-origin`; CORP `same-origin`; `X-Permitted-Cross-Domain-Policies: none`.
- **Caching/release:** local stylesheet/script/icon/font URLs now carry `?v=phase4` (bumped from
  `?v=phase2` for Phase 4 assets); `_headers` asks for `Cache-Control: public, max-age=0,
  must-revalidate` on HTML/CSS/JS/assets/text metadata; 404 paths keep host `no-store`. Do not
  remove the version query without replacing the cache-invalidation strategy; bump token on asset
  changes.
- **Font loading (Phase 4):** `css/styles.css` declares 4 variable `@font-face` blocks (JetBrains
  Mono `font-weight:300 700`, Space Grotesk `300 500`; latin + latin-ext) over the existing
  byte-identical font files; only 2 latin WOFF2 files load on this page instead of 5 duplicate
  requests. Duplicate weight-named files remain in `assets/fonts/` unused (kept for provenance/
  rollback); `font-display:swap` retained; no preload (tested, hurt slow-4G FCP/LCP). Unused legacy
  CSS selectors were removed.
- **Public boundary:** `_redirects` sends `/tests/*`, `/docs/*`, `/README.md`,
  `/PHASE-1-REPORT.md`, `/PHASE-2-REPORT.md`, `/PHASE-3-REPORT.md`, `/PHASE-4-REPORT.md`,
  `/PROJECT-STATUS.md` with 302 to `/`; `_headers` adds `X-Robots-Tag: noindex` for those paths. `llms.txt`, `robots.txt`,
  `sitemap.xml`, `BingSiteAuth.xml`, OFL licenses and `assets/PROVENANCE.md` stay intentionally
  public.
- **Runtime privacy posture:** no third-party requests, no page-set cookies, no trackers, no
  analytics, no audio; contact form prepares text in the browser and opens a mailto draft /
  copies text (no Zetix server submission).

## Completed phases

- **Phase 1 — Core Functionality & Accessibility: COMPLETE, committed (`407381b`) and published.**
  - Navigation cube 136px; all five columns ≥24×24 CSS px (24.7px wide × over 44px tall), same
    five-column logo identity; all five main sections map in order (`#what`, `#steps`, `#proof`,
    `#verify`, `#brief`). Scrollspy uses 25% probe, activates `#brief` at page end on tall
    viewports, falls back to first post-hero section, and locks clicked column until real user
    input/resize.
  - Hero progressive enhancement: essential message visible in normal flow without JS/failed
    init; `html.js` added only after successful main.js init; existing animation/reduced-motion/
    Pause-Resume behavior preserved.
  - Proof separates browser measurements from generated simulation: labels/notes/output say
    "simulated scene nodes", "hero scene state", "not real infrastructure or network
    measurements".
  - Privacy/measurement copy is session/device scoped with cache/extensions/blocked-request
    caveats and Verify as separate independent checks; footer claims qualified to the page.
  - Detail: `PHASE-1-REPORT.md`.
- **Phase 2 — Security & Deployment Hardening: COMPLETE, committed (`90d5c54`) and published.**
  - `_headers`: added CSP explicit frame/media/worker/script-src-attr; COOP/CORP/
    X-Permitted-Cross-Domain-Policies; extended Permissions-Policy; explicit revalidating
    Cache-Control for app shells/assets/text metadata; `X-Robots-Tag: noindex` for dev paths.
  - `_redirects`: new 302 boundary for tests/docs/internal handoff files.
  - Release consistency: `?v=phase2` on local CSS/JS/icons/font URLs in `index.html`, `404.html`
    and all 10 `@font-face` URLs in `css/styles.css`.
  - `tests/check-security.js` added (36 checks; later 38 with PHASE-3 report boundary entry).
  - Published live via Cloudflare Pages; production headers/redirects/versioned assets verified.
  - Detail: `PHASE-2-REPORT.md` (historical report written before publication; live status noted here).
- **Phase 3 — Commercial Story & Messaging: COMPLETE in repository, committed locally; NOT
  pushed/deployed automatically.**
  - Rewrote What/Steps/Proof/Verify/Brief copy around one story: visible result → hidden technical
    work handled → inspectable proof → clear next step. Clarified audience (first website, team
    app, technical partner), ownership/handover (code and accounts in client's name, docs so another
    developer can continue), post-launch reachability (fixes/changes, maintenance where applicable),
    and connected Proof/Verify to client work.
  - Updated meta/OG/Twitter/JSON-LD descriptions and `llms.txt` to match.
  - Preserved all Phase 1/2 behavior, security/cache configuration, simulation/privacy wording, logo
    and visual identity. No fabricated clients, testimonials, pricing, ratings or guarantees.
  - Detail: `PHASE-3-REPORT.md`.
- **Phase 4 — Performance & Optimization: COMPLETE in repository, committed locally; NOT
  pushed/deployed automatically.**
  - Consolidated 10 `@font-face` declarations to 4 variable weight-range declarations over the
    existing byte-identical files → 2 loaded font requests instead of 5 (local transfer
    263,079 → 155,427 B, −40.9%; 9 → 6 resource entries). Removed confirmed-unused legacy CSS
    selectors (stylesheet 22,887 → 19,231 B raw). Bumped release token to `?v=phase4`.
  - No decorative right-side logo element exists in the current DOM/CSS (only main nav logo and
    Back button; `assets/logo.svg` unreferenced); nothing to remove, no mobile overlap from a
    decorative logo. Main navigation logo untouched.
  - No JS/security-policy/hosting changes; only added `/PHASE-4-REPORT.md` to existing public
    boundary. Detail: `PHASE-4-REPORT.md`.
- **Earlier repository work (historical docs):** Phase 0 baseline, initial Proof/accessibility,
  motion/reduced-motion hardening, SEO/metadata, static-host security headers, Cloudflare Pages
  release checks, responsive layout/text copy corrections, Brief field removal, yellow tagline,
  smaller X markers.

## Current implementation state

- Phase 1 (`407381b`), Phase 2 (`90d5c54`) and Phase 3 (`bd0bb37`) commits are on GitHub `main`
  and live at https://zetix.dev (Phase 3 live copy was verified before Phase 4 started). Phase 4
  changes are saved and committed locally only; they are **pending the approved deployment
  workflow**.
- Tests last run in this Phase 4 state:
  - `node tests/run-tests.js` — **79 passed**
  - `node tests/run-phase3-tests.js` — **95 passed**
  - `node tests/run-phase4-tests.js` — **51 passed**
  - `node tests/check-security.js` — **40 passed**
  - `tests/measure-phase4-browser.py` — **125 passed** (Playwright Chromium headless)
  - topology fixture vs `tests/fixtures/topology-before.json` — **identical**
- Phase 4 local before/after performance: resource entries 9→6, total local transfer
  263,079→155,427 B (−40.9%), fonts 5→2 loaded, CSS 22,887→19,231 B; slow-4G FCP/LCP 592→536 ms,
  load 1,526→1,192 ms (single-run local Chromium; production not measured post-Phase 4).
- Local preview: `python3 -m http.server 8000` → `http://localhost:8000/` (also works by
  opening `index.html`; JS mode animates, no-JS fallback shows hero message).
- `graphify-out/` remains untracked generated tooling output; do not add it to product commits
  unless intentionally desired.

## Approved decisions that must not be reversed

- No build step, no backend/database, no framework, no external runtime dependencies; preserve
  static Cloudflare Pages compatibility.
- Preserve restrictive CSP/headers; do not add `unsafe-inline`/`unsafe-eval` or third-party
  scripts/fonts/trackers/analytics/audio; keep `_headers` and `_redirects` compatible with
  Cloudflare Pages (`_headers` static style hash must match `404.html` inline style exactly).
- Keep asset cache coherence: bump `?v=` token on future asset changes; keep HTML/assets
  revalidating; do not reintroduce unversioned long-cached assets without a replacement plan.
- Keep `js/main.js` as one file; `js/brief.js` separate; preserve deterministic 125-node topology
  and `rnd(5)` PRNG call order + fixtures.
- Brief has only two fields; do not reintroduce "Who sent you", stale Proof placeholder or old
  long technical explanation.
- Hero essential text remains visible without JS/failed init; keep `prefers-reduced-motion`,
  Pause/Resume, keyboard/focus semantics.
- Navigation keeps the existing five-column logo (same SVG/colors/labels), target sizes ≥24×24,
  active-section mapping/scrollspy behavior, hover/focus labels and gold focus ring.
- Simulated network values always labelled generated simulation, never real infrastructure.
  Privacy claims remain page-scoped, qualified, no absolute security/privacy guarantees.
- Commercial story must stay coherent across What → Steps → Proof → Verify → Brief: visible result
  (websites/apps), hidden work handled (domain/hosting/security/speed/launch, updates/maintenance
  where applicable), proof/verify, clear next step. Ownership/handover stays explicit (code and
  accounts in client's name, source in client's repo, documentation). Do not invent clients,
  testimonials, results, statistics, certifications, pricing, timelines, SLAs or guarantees; keep
  the approved "We answer every brief..." promise and honest post-launch wording.
- Do not change hosting provider, DNS, Cloudflare account settings or external infrastructure
  without explicit authorization; do not expose private config/credentials.
- Do not publish/push/change remote without explicit human approval (Phase 2 remains local).

## Outstanding issues / known limitations

- Phase 4 performance/CSS/token changes are not yet deployed; production still serves Phase 3
  with `?v=phase2` assets until the approved deployment workflow is run. Additional simplification:
  duplicate weight-named font files remain unused in repo (no runtime requests) — optional future
  cleanup after confirming no external references.
- The requested "large decorative right-side logo" is absent from current source; nothing was
  removed. If it was expected from another branch/design, reconcile before a future design pass;
  main navigation logo and Back button were preserved.
- No verified client case study/testimonial/pricing/turnaround exists; these were deliberately not
  invented. "We answer every brief" and "If something breaks, we fix it" are promises without
  published response/fix times or a formal SLA; maintenance/updates are described "where
  applicable" because no packaged terms exist.
- Cloudflare dashboard settings (branch/build, zone cache/browser TTL, email obfuscation) remain
  not inspectable from repo; zone rules still override asset `Cache-Control` to `max-age=14400` on
  the custom domain (versioned `?v=` URLs protect release coherence; HTML revalidates).
- `www.zetix.dev` still serves 200 without apex redirect; requires an approved Cloudflare edge
  redirect rule (DNS/infrastructure change not authorized here).
- HSTS `includeSubDomains`/preload not enabled; no CSP reporting endpoint (no third-party/backend).
- Automated browser verification is Chromium headless only; no physical-device/Firefox/screen-
  reader validation here.
- Delayed JS after first paint can switch visibly from no-JS hero fallback to animated idle hero.
- `docs/BASELINE.md` is a historical Phase 0 snapshot; use this file, phase reports and
  `docs/DECIZII.md` for current state.

## Next phase

**Next phase: Phase 5.** Not started. Do not start Phase 5 or later work until instructed.
