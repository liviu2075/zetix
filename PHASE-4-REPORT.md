# ZETIX — Phase 4 Report: Performance & Optimization

Status: **complete — changes saved, tested and committed locally; NOT pushed or deployed
automatically.** Phase 5 has not been started.

Precondition verified before starting: Phase 3 commit `bd0bb37` was on `origin/main` and its copy
was confirmed live at `https://zetix.dev`. Phase 1/2/3 work, design, navigation, security policy,
hosting and messaging were preserved.

## 1. Initial performance audit

Audited with local Chromium headless (Playwright 1.65 / bundled Chromium), mobile viewport
390×664 @3x, reduced motion, fresh context. Two modes were measured:
- **normal** local (`http://127.0.0.1:8000/`, Python static server, no compression);
- **slow4g** emulation: CDP cache disabled, 150 ms latency, 1.6 Mbps down / 750 kbps up, CPU 4×
  throttling.

Baseline local (`perf-before-local.json`):

| Metric | Normal | Slow 4G |
|---|---:|---:|
| Resource entries (excluding HTML) | 9 | 9 |
| Total transfer (HTML + resources, uncompressed local) | 263,079 B | 263,079 B |
| Font files requested | 5 (163,000 B transfer) | 5 (163,000 B) |
| FCP | 172 ms | 592 ms |
| LCP | 172 ms | 592 ms |
| CLS | 0.00116 | 0.00105 |
| Load finished | 194 ms | 1,526 ms |

Production reference measured read-only before changes (`https://zetix.dev/`, same browser):
9 resource entries, 199,606 B transfer normally (Cloudflare compression), 5 font requests
(163,000 B), FCP/LCP 836 ms normal, 928/1,192 ms slow4G, load 1,109 ms / 1,865 ms. Production was
not changed in Phase 4 and is not used as a before/after target because the new changes are not
deployed yet.

### Actual bottlenecks identified

1. **Duplicate font downloads — primary bottleneck (≈163 KB, 5 requests).**
   `css/styles.css` declared 10 `@font-face` blocks (3 JetBrains Mono weights + 2 Space Grotesk
   weights, each latin + latin-ext). The repository files for 300/400/700 JetBrains Mono are
   byte-identical (`sha256 18be4527…` latin, `79bfdab9…` latin-ext), and Space Grotesk 300/500 are
   also byte-identical (`sha256 06408904…` latin, `952dddb4…` latin-ext). The browser therefore
   downloaded the same file repeatedly under different names: 3 JetBrains Mono files (3 × 40,404 B)
   + 2 Space Grotesk files (2 × 22,288 B) = 163,000 B body / 163,000 B local transfer.
2. **CSS was larger than necessary.** The stylesheet contained unused legacy selectors
   (`.kicker`, `.grid`, `.card*`, `.badge*`, `.sub-h`) with no references in HTML, JS or tests.
3. **No other meaningful payload bottlenecks:** no page images (only 3.5 KB SVG favicon, 9 KB
   PNG touch icon), no third-party requests, no analytics/trackers, 3 small JS files, sensible
   `font-display:swap`, and Phase 2 already provides versioned, revalidating assets. HTML/CSS/JS
   are compressed by Cloudflare in production. Removing/ minifying CSS/JS further or adding a
   build step would add complexity for small gain.
4. **Attempted preload rejected:** a `<link rel="preload">` for Space Grotesk latin was tested and
   removed after slow-4G measurement showed it delayed FCP/LCP (732 ms vs 592 ms baseline) by
   competing with the render-blocking stylesheet. Kept font-display swap without preload.

## 2. Changes implemented

- **Consolidated `@font-face` declarations in `css/styles.css` from 10 to 4** using variable font
  weight ranges over the existing identical files:
  - JetBrains Mono `font-weight:300 700` → `jetbrains-mono-300-latin.woff2` and
    `jetbrains-mono-300-latin-ext.woff2`.
  - Space Grotesk `font-weight:300 500` → `space-grotesk-300-latin.woff2` and
    `space-grotesk-300-latin-ext.woff2`.
  - Same `font-display:swap`, same `unicode-range` values, same font files (byte-identical to the
    removed weight duplicates), so typography/weights render unchanged. Duplicate files remain in
    `assets/` and licenses/provenance untouched (no useful file deleted).
- **Removed confirmed-unused CSS selectors** (`.kicker`, `.grid`, `.card`, `.card-head`, `.card h3`,
  `.card p`, `.badge`, `.badge.live`, `.badge.stub`, `.sub-h`). `.audit-list` grid/media rules were
  kept (split from the removed shared `.grid` selectors).
- **Release token bumped from `?v=phase2` to `?v=phase4`** on local stylesheet, scripts, icons and
  CSS font URLs (`index.html`, `404.html`, `css/styles.css`) and in `tests/check-security.js`, so the
  new CSS is fetched fresh while preserving Phase 2 cache coherence. No `_headers` cache/security
  policy changes.
- **No JS changes**; animation network, navigation, Proof measurements and Brief logic untouched.
- **Decorative right-side logo audit/removal:** inspected all DOM elements, SVG/IMG tags, computed
  backgrounds, pseudo-element rules and CSS asset URLs. The page currently contains **no separate
  large decorative right-side logo element**: the only SVG logos are the fixed five-column
  navigation cube (top-right, required to preserve) and the Back button (top-left, functional), and
  `assets/logo.svg` is not referenced by any HTML/CSS/JS. No decorative element, empty placeholder
  or associated CSS existed to remove; no layout gap/occlusion was found at 1440×900 or 390×664
  (no horizontal overflow, all five nav destinations intact). No main navigation logo or shared
  logo asset was modified or deleted.

## 3. Before / after measurements (same local environment)

Final local single-run measurements (`perf-before-local.json` → `perf-after-final-local.json`):

| Metric | Before | After | Change |
|---|---:|---:|---|
| Resource entries (excl. HTML) | 9 | 6 | **−3 requests** |
| Font files loaded | 5 (163,000 B) | 2 (63,292 B body; 63,292 B local transfer) | **−3 files, −99,708 B** |
| Total transfer (HTML + resources, local uncompressed) | 263,079 B | 155,427 B | **−107,652 B (−40.9%)** |
| CSS raw / gzip−9 size | 22,887 / 5,426 B | 19,231 / 5,253 B | **−3,656 B raw / −173 B gzip** |
| FCP normal / slow4G | 172 / 592 ms | 172 / 536 ms | 0 / **−56 ms** |
| LCP normal / slow4G | 172 / 592 ms | 172 / 536 ms | 0 / **−56 ms** |
| CLS normal / slow4G | 0.00116 / 0.00105 | 0.00116 / 0.00025 | same / **−0.00080** |
| Load finished normal / slow4G | 194 / 1,526 ms | 203 / 1,192 ms | +9 ms noise / **−334 ms** |

Measured, not estimated: resource count, transfer bytes, loaded font files, CSS size, and the
single-run Chromium timings above. Normal-run load/LCP differ by a few ms/noise on localhost; the
clear deterministic gains are request count, transferred bytes and CSS size, plus the slow-4G
improvement. No Lighthouse/PageSpeed score was run, so none is claimed. Production before/after
was not measured because Phase 4 is not deployed; expected production asset reduction is the same
two font files instead of five (Cloudflare compression changes absolute transfer bytes).

### Visual/functional verification

- Production-vs-local full-page screenshots at 1440×900 and 390×664 (reduced motion): identical
  document heights (5651 px desktop, 8454 px mobile), identical SVG elements (nav 136 px, Back 52/44
  px), no console/page errors; pixel differences limited to the animated/canvas constellation
  content, no layout shifts or styling regressions from font consolidation/unused CSS removal.
- Font check message now reports 2 of 4 declared font files loaded (the 2 latin files needed by the
  page); typography size/family/weight unchanged.
- No horizontal overflow at desktop/mobile; all five nav targets/sections unchanged.

## 4. Exact files modified (Phase 4)

- `css/styles.css` — 10→4 consolidated variable `@font-face` declarations, `?v=phase4` font URLs,
  unused selectors removed.
- `index.html` — `?v=phase4` release token on local stylesheet/script/icon URLs (no copy changes).
- `404.html` — `?v=phase4` favicon token.
- `tests/check-security.js` — expects current `?v=phase4` token and 4 font URLs; includes
  `/PHASE-4-REPORT.md` in the existing Phase 2 public-boundary checks (+2 checks).
- `_headers`, `_redirects` — only added `/PHASE-4-REPORT.md` to the existing noindex/302 boundary
  for the new report; no security/caching policy change.
- `PHASE-4-REPORT.md` — this report (new).
- `PROJECT-STATUS.md`, `docs/DECIZII.md`, `README.md` — Phase 4 state/decisions/cache token docs.

No changes to `js/*`, `assets/*`, logo, `_headers` security/cache directives, `_redirects`
existing rules, hosting or DNS.

## 5. Tests executed and actual results

| Check | Result |
|---|---|
| `node tests/run-tests.js` | **ALL PASSED (79)** |
| `node tests/run-phase3-tests.js` | **ALL PASSED (95)** |
| `node tests/run-phase4-tests.js` | **ALL PASSED (51)** |
| `node tests/check-security.js` | **ALL PASSED (40)** |
| `python3 tests/measure-phase4-browser.py` | **ALL PASSED (125)** |
| Topology fixture vs `tests/fixtures/topology-before.json` | **identical** desktop + narrow |
| Desktop 1440×900 / mobile 390×664 layout + console check | no overflow, no errors, equal heights vs production |

## 6. Remaining limitations and recommendations

- Phase 4 changes are local/committed only and not live; post-deploy measure production
  (`https://zetix.dev`) with fresh cache and verify `?v=phase4` assets + cache behavior.
- Old duplicate font files (`*-400-*`, `*-500-*`, `*-700-*` and Space Grotesk `*-500-*`) remain in
  `assets/fonts/` as unused byte-identical copies (kept to avoid deleting provenance/license-covered
  files and enable easy rollback). A future cleanup can remove them from the repo after confirming
  no external references; it does not affect runtime requests.
- Local performance runs are headless Chromium single-run samples with throttling emulation, not
  real-device/RUM/Lighthouse field data; timings on normal localhost vary by a few milliseconds.
  Production Cloudflare compression/cache effects were not measured for Phase 4 code.
- No separate decorative right-side logo exists in the current implementation (see audit); if a
  future design adds one, it should be kept out of text flow on mobile.
- Existing security/performance limitations from Phase 2 remain: `www` 200 without apex redirect,
  zone may override asset `Cache-Control` (versioned URLs protect release coherence), no CSP report
  endpoint, no image/OG asset beyond favicon/touch icon.
- Phase 5 has NOT been started.
