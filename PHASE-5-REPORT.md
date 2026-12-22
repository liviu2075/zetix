# ZETIX — Phase 5 Report: Architecture & Maintainability

Status: **complete — changes saved, tested and committed locally; NOT pushed or deployed
automatically.** Phase 6 has not been started.

Precondition verified: Phase 4 commit `f8a171a` is on `origin/main` and live at
`https://zetix.dev` (including `?v=phase4` assets and 4 consolidated `@font-face` rules). Phase 1–4
work, design, navigation, messaging, security policy and hosting model were preserved.

## 1. Initial architecture findings

Audited the current repository and production/local rendering without changing behavior:

- **Architecture is coherent and intentionally minimal:** static HTML/CSS/JS, no build step,
  no framework/backend, Cloudflare Pages + Git, privacy/security boundaries and tests documented.
- **Real maintenance issue — duplicate font files still shipped in repo:** Phase 4 consolidated
  CSS to 4 variable `@font-face` declarations referencing only the `*-300-*` WOFF2 files, but the
  six byte-identical weight-named duplicates (`jetbrains-mono-400/700-*`, `space-grotesk-500-*`)
  remained under `assets/fonts/`. They were not requested at runtime, but created confusion and
  stale documentation (README/PROVENANCE described 300/400/500/700 as separate files), and added
  deploy/repo weight.
- **Real maintenance issue — release token and report-path lists hardcoded in
  `tests/check-security.js`:** every phase had to manually edit `?v=phaseN` assertions and the list
  of `PHASE-*-REPORT.md` paths. That invited drift between `index.html`, `404.html`, CSS and the
  test/security boundary.
- **Dead CSS references:** `--stub` custom property and `.lead + .lead` rule had no remaining
  usage after previous copy/layout changes. (Phase 4 already removed `.kicker`, `.grid`, `.card*`,
  `.badge*`, `.sub-h`.)
- **Generated tooling output not ignored:** `graphify-out/` kept appearing as untracked in every
  status; ignoring it prevents accidental inclusion while preserving the directory.
- **Unused brand asset:** `assets/logo.svg` is not referenced by any HTML/CSS/JS, but is a
  documented shared brand asset (`PROVENANCE.md`, README, DECIZII) and was intentionally kept.
- **HTML/JS structure:** semantic sections, headings, labels, focus/ARIA and single-file
  `main.js`/`nav.js`/`brief.js` separation remain appropriate; no rewrite or module split was
  justified (Phase 1 explicitly kept single-file `main.js` for no-build previews). Deterministic
  PRNG/topology and Phase 1 simulation/privacy behavior untouched.
- **Decorative right-side logo:** re-inspected DOM, SVG/IMG tags, computed backgrounds,
  pseudo-elements and CSS URLs on local and production. There is **no separate decorative logo
  element**. The positive identification is the **main navigation logo (`#nv`, fixed top-right)**:
  it is `148×148` CSS px on mobile (390×664: `x=230,y=12`) and `150×150` on desktop (1440×900:
  `x=1272,y=16`), and it transiently overlaps section headings/paragraphs at the top-right while
  scrolling (measured at all five sections on mobile and four on desktop; `h2`/`.lead` intersect
  the fixed box). It is the five-column navigation required by Phase 1 and must not be removed or
  modified here. Recommended separate targeted visual correction: reserve a top-right safe area
  (e.g. offset title/lead content or `scroll-padding-top`/section top padding) or use a transient
  collapsed state for the nav on narrow screens, with its own visual review; not implemented in
  Phase 5 to keep scope architectural. `assets/logo.svg` is not rendered.
- **Docs consistency:** active README/PROVENANCE still described the pre-Phase-4 font filenames and
  `?v=phase4` was documented as current; Phase 4 publication status was missing from
  PROJECT-STATUS.

## 2. Changes implemented (smallest coherent maintenance benefits)

1. **Removed the six unused duplicate WOFF2 files** (`assets/fonts/`):
   `jetbrains-mono-400-latin.woff2`, `jetbrains-mono-400-latin-ext.woff2`,
   `jetbrains-mono-700-latin.woff2`, `jetbrains-mono-700-latin-ext.woff2`,
   `space-grotesk-500-latin.woff2`, `space-grotesk-500-latin-ext.woff2`.
   Confirmed: no runtime/HTML/CSS/JS/test reference (only historical `docs/BASELINE.md` snapshot and
   active docs updated); SHA-256 identical to the retained `*-300-*` files before removal; OFL
   license files kept. `assets/logo.svg` kept as documented brand asset.
2. **Updated `assets/PROVENANCE.md` and `README.md`** to describe the actual two variable WOFF2
   files per family (300–500/300–700 ranges) instead of nonexistent per-weight files.
3. **Removed dead CSS** `--stub` custom property and `.lead + .lead` rule (CSS-only; no visual
   change). Removed the now-obsolete `stub` contrast assertion from
   `tests/measure-phase4-browser.py` (no remaining UI used `--stub`). Because CSS changed, bumped
   release token **`?v=phase4` → `?v=phase5`** consistently in `index.html`, `404.html`,
   `css/styles.css` and font URLs, per Phase 2/4 cache policy.
4. **Made `tests/check-security.js` self-maintaining:**
   - derives the current release token from the stylesheet URL in `index.html` and verifies every
     local HTML asset, all 4 CSS font URLs and the 404 favicon use the same token (future bumps no
     longer require editing the test);
   - discovers `PHASE-*-REPORT.md` files dynamically and checks each is in `_redirects` and has
     `X-Robots-Tag: noindex` in `_headers` (plus the existing tests/docs/README/PROJECT-STATUS
     paths), so new phase reports cannot silently bypass the Phase 2 boundary.
5. **Added `graphify-out/` to `.gitignore`** so generated tooling output stays untracked without
   polluting status; directory and history preserved.
6. Added `/PHASE-5-REPORT.md` to existing `_redirects`/`_headers` boundary (no policy change) and
   documented Phase 5 in README/PROJECT-STATUS/DECIZII.

No visual identity, typography, colors, animation, hero, nav behavior, messaging, security
policies, hosting, DNS or JS runtime behavior was changed. No build step/framework/dependency
added.

## 3. Files modified (Phase 5)

- Deleted: `assets/fonts/jetbrains-mono-400-latin-ext.woff2`,
  `assets/fonts/jetbrains-mono-400-latin.woff2`,
  `assets/fonts/jetbrains-mono-700-latin-ext.woff2`,
  `assets/fonts/jetbrains-mono-700-latin.woff2`,
  `assets/fonts/space-grotesk-500-latin-ext.woff2`,
  `assets/fonts/space-grotesk-500-latin.woff2`.
- `css/styles.css` — removed dead `--stub` and `.lead + .lead`; font URLs `?v=phase5`.
- `index.html`, `404.html` — release token `?v=phase5`.
- `tests/check-security.js` — dynamic release-token and phase-report boundary checks.
- `tests/measure-phase4-browser.py` — removed obsolete `--stub` contrast assertion (dead UI).
- `.gitignore` — ignore `graphify-out/`.
- `assets/PROVENANCE.md`, `README.md` — accurate font/provenance/cache docs and Phase 5 report entry.
- `_headers`, `_redirects` — only added `/PHASE-5-REPORT.md` to existing noindex/302 boundary.
- `PHASE-5-REPORT.md` — this report (new).
- `PROJECT-STATUS.md`, `docs/DECIZII.md` — Phase 5 state/decisions.

## 4. Tests and results (executed in this state)

| Check | Result |
|---|---|
| `node tests/run-tests.js` | **ALL PASSED (79)** |
| `node tests/run-phase3-tests.js` | **ALL PASSED (95)** |
| `node tests/run-phase4-tests.js` | **ALL PASSED (51)** |
| `node tests/check-security.js` | **ALL PASSED (44)** (dynamic token + 5 phase reports: 44 checks) |
| `python3 tests/measure-phase4-browser.py` | **ALL PASSED (124)** |
| `node tests/capture-fixture.js` vs `tests/fixtures/topology-before.json` | **identical** desktop + narrow |
| Desktop 1440×900 / mobile 390×664 render checks | no horizontal overflow, no console/page errors, 2 font files loaded, all `?v=phase5` refs, layout heights unchanged (5651 / 8454 px) |

## 5. Remaining technical debt / deferred recommendations

- **Nav overlay over section text on scroll (positive identification above):** recommend a separate
  targeted visual fix (safe-area padding/offset or compact state) as a future design change; do not
  remove the main navigation logo.
- **`assets/logo.svg` unused by the page:** keep as brand source/asset; not loaded at runtime.
- **`docs/BASELINE.md`** remains a historical Phase 0 snapshot referencing old duplicate font
  files/old counts; PROJECT-STATUS and phase reports are current. Do not treat BASELINE as current.
- `main.js` remains a single intentionally unmodularized file (Phase 1 decision) and contains a
  few tiny wrapper functions (`setSub`/`setStageText`) and test-exported helpers (`qpt`,
  `blockMark`); splitting/cleaning further would add risk without meaningful maintenance gain.
- Tests are still split across phase-named files (`run-phase3`, `run-phase4`, browser measurement)
  as established history; consolidating them would be a larger, non-essential refactor.
- Phase 5 `?v=phase5`/dead-CSS/doc changes are local only until approved deployment; production is
  still Phase 4 (`f8a171a`, `?v=phase4`). Post-deploy verify `?v=phase5` and 4 font-face rules.
- No Phase 6 work was started.

## 6. Phase confirmation

**Phase 5 is complete in the repository and committed locally. Phase 6 has NOT been started.**
No push, deployment, redesign, messaging change, security-policy change or unrelated refactor was
performed.
