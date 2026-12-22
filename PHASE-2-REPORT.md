# ZETIX — Phase 2 Report: Security & Deployment Hardening

Status: **implemented, tested and committed in the working repository; NOT pushed/deployed automatically**
(per Phase 2 instructions, deployment is left to the existing approved workflow).

## 1. Original security and deployment findings

### Repository and local inspection

- The repository already had a restrictive baseline: `_headers` with CSP `default-src 'none'`,
  `script-src 'self'`, a SHA-256 style hash for `404.html`, HSTS, X-Frame-Options DENY,
  Permissions-Policy, X-Content-Type-Options nosniff and Referrer-Policy.
- CSP did not explicitly name `frame-src`, `media-src`, `worker-src` or `script-src-attr`
  (covered by `default-src 'none'` / `script-src 'self'`, but explicit is clearer for review).
- Response-hardening headers `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` and
  `X-Permitted-Cross-Domain-Policies` were absent.
- Permissions-Policy covered camera, microphone, geolocation, payment and USB, but not unused
  motion/fullscreen sensors.
- No explicit cache policy existed for HTML/CSS/JS/assets in `_headers`. Production assets were
  served with `cache-control: public, max-age=14400, must-revalidate` while HTML was
  `max-age=0, must-revalidate`; with unversioned asset URLs, a browser could keep old CSS/JS for up
  to 4 hours after a new HTML release. This was a release-consistency risk (not a header break).
- Cloudflare Pages publishes the repository root with no separate build output directory, so
  development/test/handoff files (`README.md`, `PHASE-1-REPORT.md`, `PROJECT-STATUS.md`,
  `docs/*`, `tests/*`) were publicly reachable at `https://zetix.dev/...`. They contain no
  secrets (verified by scan), but should not be public site content or indexed.
- No `_redirects` existed; `www.zetix.dev` serves 200 without redirecting to the apex domain
  (canonical link in HTML points to `https://zetix.dev/`).

### Production behavior verified before Phase 2 changes (read-only checks)

- `https://zetix.dev/` → HTTP 200 with CSP, HSTS (`max-age=31536000`), XFO DENY, nosniff,
  Referrer-Policy, Permissions-Policy, Cloudflare server headers, no `Set-Cookie`.
- `http://zetix.dev/` → HTTP 301 to `https://zetix.dev/`.
- `https://www.zetix.dev/` → HTTP 200 (no redirect; duplicate host, canonical points to apex).
- A missing path → HTTP 404 with custom `404.html`, `cache-control: no-store`, CSP and XFO.
- CSS/JS/fonts on `zetix.dev` → `cache-control: public, max-age=14400, must-revalidate`, ETag,
  `cf-cache-status` present; HTTP content types correct. On `zetix.pages.dev`, CSS had
  `max-age=0, must-revalidate`.
- Public-file check confirmed `README.md`, reports, `docs/*`, and `tests/*` returned 200 (they are
  in the Pages publish root); `_headers` and `_redirects` returned 404.
- No external runtime dependencies: Google Fonts, third-party scripts, trackers, analytics and
  network-call APIs are absent from site code (verified by static checks).

## 2. Changes implemented

### `_headers` (applied by Cloudflare Pages when deployed)

Added without relaxing existing policy:

- CSP additions: `script-src-attr 'none'; media-src 'none'; frame-src 'none'; worker-src 'none'`.
  Existing `default-src 'none'`, `script-src 'self'`, style SHA-256 hash, `connect-src 'none'`,
  `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`, `frame-ancestors 'none'` retained.
  No `unsafe-inline` or `unsafe-eval`.
- Added `Cross-Origin-Opener-Policy: same-origin`,
  `Cross-Origin-Resource-Policy: same-origin`,
  `X-Permitted-Cross-Domain-Policies: none`.
- Permissions-Policy adds unused feature denials:
  `accelerometer=(), gyroscope=(), magnetometer=(), fullscreen=()`.
- Explicit revalidation `Cache-Control: public, max-age=0, must-revalidate` for `/`,
  `/index.html`, `/css/*`, `/js/*`, `/assets/*`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`.
  No Cache-Control rule was added for `/404.html`/missing paths, keeping the host's `no-store`
  behavior for 404 responses.
- `X-Robots-Tag: noindex` for `/docs/*`, `/tests/*`, `/README.md`, `/PHASE-1-REPORT.md`,
  `/PHASE-2-REPORT.md`, `/PROJECT-STATUS.md` as defense in depth.

### `_redirects` (new, Cloudflare Pages)

Development/test/handoff files remain in the repository but are redirected away from public site
content with HTTP 302 to `/`:

```
/tests/* / 302
/docs/* / 302
/README.md / 302
/PHASE-1-REPORT.md / 302
/PHASE-2-REPORT.md / 302
/PROJECT-STATUS.md / 302
```

Intentionally still public: `llms.txt`, `robots.txt`, `sitemap.xml`, `BingSiteAuth.xml`, font
license files (`assets/fonts/OFL-*.txt`) and `assets/PROVENANCE.md` (license/attribution
transparency). No files were deleted.

### Cache/release strategy (simplest reliable static approach)

- Added a release version query `?v=phase2` to every local stylesheet, script, icon and font URL:
  - `index.html`: favicon, apple-touch-icon, stylesheet, `js/brief.js`, `js/main.js`, `js/nav.js`.
  - `404.html`: favicon.
  - `css/styles.css`: all 10 `@font-face` WOFF2 URLs.
- With versioned URLs, a new HTML release requests new CSS/JS/font URLs, bypassing any previously
  cached unversioned asset (including CDN/browser cache from the old 4-hour policy).
- `_headers` now asks browsers/CDN to revalidate HTML and assets (`max-age=0, must-revalidate`)
  so future asset updates that keep the same version token still cannot silently mix with new HTML.
  Bump `?v=` on the next release when asset content changes (documented here and in README).
- No build step, hashed manifest or new dependency was introduced.

### Regression/security test

- Added `tests/check-security.js` (Node, no dependencies) that verifies repository configuration:
  required headers, restrictive CSP and 404 hash match, cache rules, asset `?v=phase2` coverage,
  `_redirects`/noindex boundaries, no third-party runtime resources, no network-call APIs in JS,
  no executable inline script/style attributes in `index.html`, and no secret-like values.

## 3. Exact files modified (Phase 2)

- `_headers` — hardened CSP/response headers, explicit cache rules, noindex for dev paths.
- `_redirects` — new public-boundary redirects for docs/tests/reports.
- `index.html` — `?v=phase2` on local stylesheet/script/icon URLs.
- `404.html` — `?v=phase2` on favicon.
- `css/styles.css` — `?v=phase2` on all 10 local WOFF2 font URLs.
- `tests/check-security.js` — new repository security/deployment check script.
- `README.md` — caching/versioning note, `_redirects`, security test command.
- `docs/DECIZII.md` — Phase 2 decisions and production caveat.
- `PROJECT-STATUS.md` — authoritative handoff updated with Phase 2 completion.
- `PHASE-2-REPORT.md` — this report (new).

No Phase 1 behavior, logo, typography, messaging, `js/brief.js` behavior, network simulation,
PRNG/topology or existing security restrictions were changed.

## 4. Security configuration before/after (repository)

| Header / directive | Before | After |
|---|---|---|
| Content-Security-Policy | restrictive; `script-src 'self'`, style hash, connect/form/object/base/frame-ancestors none | same plus explicit `script-src-attr 'none'`, `media-src 'none'`, `frame-src 'none'`, `worker-src 'none'` |
| X-Frame-Options | `DENY` | unchanged `DENY` |
| Strict-Transport-Security | `max-age=31536000` | unchanged (no `includeSubDomains`/preload added; external zone behavior not changed) |
| X-Content-Type-Options | `nosniff` | unchanged |
| Referrer-Policy | `strict-origin-when-cross-origin` | unchanged |
| Permissions-Policy | camera, microphone, geolocation, payment, usb | plus accelerometer, gyroscope, magnetometer, fullscreen |
| Cross-Origin-Opener-Policy | absent | `same-origin` |
| Cross-Origin-Resource-Policy | absent | `same-origin` |
| X-Permitted-Cross-Domain-Policies | absent | `none` |
| Cache-Control (repo) | no explicit rules in `_headers`; production HTML max-age=0, assets max-age=14400 | explicit `public, max-age=0, must-revalidate` for HTML/CSS/JS/assets/text metadata; 404 keeps host `no-store` |
| Asset URL versioning | none | `?v=phase2` on local CSS/JS/icons/fonts |
| Public dev files | served 200 | `_redirects` 302 to `/` + `X-Robots-Tag: noindex` (effective after deployment) |

## 5. Tests performed and actual results

Repository/local verification in this working tree:

| Command | Result |
|---|---|
| `node tests/run-tests.js` | **ALL PASSED (79)** |
| `node tests/run-phase3-tests.js` | **ALL PASSED (95)** |
| `node tests/run-phase4-tests.js` | **ALL PASSED (51)** |
| `node tests/check-security.js` | **ALL PASSED (36)** |
| `python3 tests/measure-phase4-browser.py` (Chromium headless) | **ALL PASSED (125)** |
| `node tests/capture-fixture.js` vs `tests/fixtures/topology-before.json` | **identical** desktop + narrow |

## 6. Production checks and limitations

### Verified in production before these Phase 2 repo edits (live `https://zetix.dev`)

- Current production returns the baseline security headers, HTTP→HTTPS 301, custom 404 with
  `no-store`, correct MIME types for HTML/CSS/JS/fonts, no `Set-Cookie`, and only same-origin
  resources (0 third-party requests in browser tests on local; production live asset URLs verified).
- Production currently serves docs/tests/reports (200) and uses `max-age=14400` on assets; this
  is exactly what the Phase 2 `_redirects`, `_headers` and `?v=phase2` changes address.

### Not verified / not changed (requires the approved deployment workflow and Cloudflare access)

- **Phase 2 changes are committed but not pushed/deployed automatically.** The new `_headers`,
  `_redirects`, asset version queries and security headers will take effect only after the normal
  approved deploy; production hardening is therefore **pending verification post-deploy**.
- Cloudflare dashboard settings (project/branch settings, zone cache TTL/Browser Cache TTL,
  email obfuscation rule) cannot be inspected from the repository; whether Cloudflare overrides
  `_headers` Cache-Control on the custom domain must be confirmed after deployment.
- `www.zetix.dev` still serves 200 without apex redirect; fixing this requires a Cloudflare zone
  Redirect Rule (external configuration, not authorized in Phase 2).
- HSTS `includeSubDomains`/preload was not added because subdomain/DNS behavior is outside repo
  authorization.
- `tests/*`, `docs/*` etc. remain in the public GitHub repo (by design for transparency) even
  when redirected on the website; repo visibility is not changed.
- External scanner services (SecurityHeaders/SSL Labs/PageSpeed/MDN Observatory) were not
  re-queried via API; only direct `curl`/browser checks of production responses were performed.
- Chromium headless was used for browser checks; no physical devices/screen reader/Firefox test.

## 7. Remaining risks and unresolved issues

- Must verify after approved deployment that Cloudflare Pages applies `_redirects` and the new
  `_headers` blocks (including cache/noindex) as expected; this cannot be proven pre-deploy.
- Cloudflare CDN/zone may still apply a longer edge/browser TTL to assets; versioned `?v=` URLs
  protect release coherence, but the exact post-deploy `cache-control` should be checked.
- `www` vs apex duplicate host remains until an edge redirect rule is approved.
- No CSP reporting endpoint (`report-uri`/`report-to`) is configured; failures are silent to
  the owner (intentional: no third-party/backend endpoint introduced).
- HSTS preload/`includeSubDomains` remains a future infrastructure decision.

## 8. Phase confirmation

**Phase 2 is implemented, tested, documented and committed on the local repository. Phase 3
(Commercial Story and Messaging) has NOT been started.** No push/deploy was performed in this
Phase 2 step; production deployment is left to the existing approved workflow.
