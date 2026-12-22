# ZETIX — Phase 1 Report: Core Functionality & Accessibility

Status: **complete** (implemented, saved, committed to `main`, and published via the existing Cloudflare Pages hosting).

## 1. Original problems found

- The five navigation columns were only ~9.5px wide on mobile and ~13.8px on desktop, below the
  WCAG 2.2 minimum target size of 24×24 CSS pixels. The logo artwork itself was correct, but the
  interactive hit areas depended on the narrow rendered columns.
- The hero's main message ("You get the simple part." / "We carry the complexity.") was hidden by
  CSS (`opacity: 0`) until `js/main.js` ran and the visitor clicked the cube. Without JavaScript or
  if initialization failed, the stage was unscaled at a fixed 1280×800 and could be clipped on
  narrow screens; the only visible text was "Internet is complicated.".
- The Proof section mixed genuine browser measurements (DOM ready, load, FCP, transfer size,
  resource count, third-party requests, frame rate, viewport, reduced motion, scroll) with
  generated scene values ("background nodes" 125, "hero stage" state) without saying that the
  blue network is a simulation. The network test result also called it "the blue network behind
  the page right now" with no explanation that nodes/signals/connections are generated animation.
- Privacy-related wording around measurements did not explain that browser timing can be affected
  by browser caching, extensions or blocked requests, and that Verify is a separate independent
  check. Some wording could imply browser readings certify the delivery infrastructure.
- Documentation no longer matched the latest state: the Brief description still mentioned the
  removed "Who sent you" field, and the navigation target-size limitation was recorded as accepted.

## 2. Changes implemented

### A. Navigation target sizes and accessibility

- Enlarged the existing five-column logo cube from 76px (desktop) / 52px (mobile) to a responsive
  **136px** square while keeping the same SVG, 5×5 grid, colors, hover/active highlighting and
  section behavior.
- Each `.nv-c` column is now **24.7px wide** and over 44px tall at every tested viewport, meeting
  the 24×24 CSS px target requirement without overlapping hit areas.
- Preserved `aria-label`s, `aria-current="location"`, hover/focus label (`#nv-l`), keyboard focus
  order, gold `:focus-visible` ring and the existing hero-hides-navigation behavior.
- First/last columns keep their 14px lateral target extension.

#### Additional correction: complete section mapping and active indicator

- Audited the complete page structure: the five main sections are `#what`, `#steps`, `#proof`,
  `#verify` and `#brief` (the Brief/contact section is the one below Verify; footer is not a main
  section). The five nav columns already mapped one-to-one to these sections in order — no extra
  column or logo redesign was needed or added.
- The defect was the active-section calculation: with the old 40% probe, the Brief section could
  never become active on tall viewports (e.g. 2560×1440 / 1440×1300) because scrolling stops before
  its top reaches the probe; clicking Verify at 1440×900 could also jump the highlight to Brief.
- `js/nav.js` now uses a 25% reading line, activates the last section (`#brief`) at page end so it
  is reachable on tall viewports, falls back to the first section after the hero on short landscape
  screens, and applies an explicit clicked-column lock (`aria-current` follows the clicked
  destination) that clears on real user input (wheel, touch, pointer, keyboard) or resize.
- Verified all five destinations, hashes, active indicators and hover/focus labels on desktop
  (1440×900, 1440×1300) and mobile (390×664). No additional navigation columns or visual elements
  were introduced.

### B. Hero progressive enhancement

- Added `html.js` as the hook for the animated hero state. The class is added by `js/main.js` only
  **after** successful initialization (at the end of the script). If the script fails to load or
  throws earlier, the class is absent and the fallback stays active.
- Default (no-JS / failed-JS) CSS now keeps the full essential hero message visible in normal
  flow: "Internet is complicated.", "You get the simple part.", "We carry the complexity.".
  The fallback uses the same typography tokens and centers content within the viewport on desktop
  and mobile; it hides animation-only controls/canvases (`#hit`, empty canvases, star layers).
- With successful JS initialization, the existing cube animation, 2.4s text reveals, click/Back
  behavior, reduced-motion handling and Pause/Resume behavior are preserved. The hidden initial
  state is scoped to `html.js`, and no fade-from-visible transition runs during initialization.
- `tests/harness.js` document element mock now supports `classList` so Node tests can exercise
  the new initialization class.

### C. Actual measurements vs simulated network data

- Proof copy now states plainly that timing/resource readings are measured by the browser on this
  visit, while the animated blue network is a generated illustration, not real infrastructure.
- Grid labels changed:
  - `background nodes` → `simulated scene nodes`, with sub-label "generated animation; not real
    infrastructure".
  - `hero stage` → `hero scene state`, with sub-label "interface state, not a network reading".
- Added visible note `#sim-note`: the blue network, its nodes, signals, connections and red X
  markers are decorative simulations generated in the browser; they do not describe real servers,
  traffic or infrastructure.
- Network test button renamed to "Inspect simulated network". Both running and reduced-motion
  result messages now begin with "Simulated network illustration:" and end with "Generated in
  this browser for the animation; not real infrastructure or network measurements.".
- Existing interactive visualization, deterministic topology, signal/barrier simulation, buttons
  and measurements remain intact.

### D. Privacy claims and technical accuracy

- Updated Proof explanatory copy to: browser session/device scope; caching, extensions or blocked
  requests can affect reported results; Verify links perform additional independent checks.
- Footer wording qualified to the page: "no cookies set by this page · no trackers or analytics in
  the page · no application backend" instead of implying broader infrastructure guarantees.
- Updated `llms.txt` Proof description with the simulation distinction and browser-reading limits.
- Existing Brief privacy copy remains accurate: text is prepared in the browser and not sent to a
  zetix server; the visitor's mail app sends the draft.

## 3. Exact files modified

- `index.html` — Proof lead, simulated-value labels/sub-labels, `#sim-note`, button text, concise
  privacy/measurement note, footer wording.
- `css/styles.css` — hero no-JS fallback and `html.js` scoping; navigation cube size `--w:136px`
  and removal of the 52px mobile override.
- `js/main.js` — network result messages explicitly label simulation; add `js` class only after
  successful initialization.
- `js/nav.js` — scrollspy 25% probe, page-end activation for `#brief`, post-hero first-section
  fallback and clicked-column active lock cleared on user input/resize; all five sections mapped.
- `tests/harness.js` — `documentElement.classList` support.
- `tests/run-phase4-tests.js` — assert simulated-network wording in both paused and running modes.
- `tests/measure-phase4-browser.py` — no-JS hero visibility, JS initialization class, Proof/privacy
  wording, simulated-network result, and navigation minimum 24px width checks.
- `README.md` — structure entries for new handoff documents and updated test counts.
- `llms.txt` — updated Proof description and privacy wording.
- `docs/DECIZII.md` — corrected stale Brief/nav/Proof notes.
- `PHASE-1-REPORT.md` — this report (new).
- `PROJECT-STATUS.md` — authoritative project handoff (new).

## 4. Important implementation decisions

- **Preserve the logo identity rather than replace it.** Enlarging the existing cube to 136px is
  the smallest size that makes five side-by-side columns at least 24px wide without overlap;
  it keeps the exact SVG geometry, colors, labels and behavior.
- **No inline script for the progressive-enhancement class** (CSP `script-src 'self'` stays
  unchanged). `main.js` adds `js` synchronously at the end of initialization; CSS defaults are
  the readable fallback.
- **Do not change the deterministic network generation** or any `R()`/`Math.random` sequence;
  topology fixture remains identical.
- **Keep the 12-cell Proof grid** instead of redesigning it; distinguish simulated cells through
  explicit labels, sub-labels and explanatory copy. The simulated network remains interactive.
- **No new dependencies, build step, backend or framework.** Static HTML/CSS/JS architecture and
  hosting configuration remain untouched.
- **Respect reduced motion**: no-JS fallback has no animation; JS mode keeps the existing static
  reduced scene and motion override behavior.

## 5. Tests executed and actual results

All results below were produced by running the commands in this working tree:

| Command | Result |
|---|---|
| `node tests/run-tests.js` | **ALL PASSED (79)** |
| `node tests/run-phase3-tests.js` | **ALL PASSED (95)** |
| `node tests/run-phase4-tests.js` | **ALL PASSED (51)** |
| `python3 tests/measure-phase4-browser.py` (Playwright Chromium) | **ALL PASSED (125)** |
| `node tests/capture-fixture.js` vs `tests/fixtures/topology-before.json` | **identical** desktop + narrow |

Additional manual browser verification in headless Chromium:
- 1440×900, 390×664 and 320×568 with JavaScript disabled: essential hero text visible, inside
  viewport, no horizontal overflow; `#hit` hidden.
- 1440×900 and 390×664 with JavaScript: `html.js` added after init; initial h2 hidden as before;
  navigation visible after hero with all five targets 24.7px wide; no console errors.
- Existing viewport matrix (13 desktop/mobile/landscape sizes), 200% zoom equivalence, keyboard
  focus ring/traversal and reduced-motion checks all pass.

## 6. Known limitations

- Automated verification is Chromium headless with Playwright; no physical phone/tablet, real
  screen-reader session or Firefox run was performed here.
- Enlarging the nav cube makes the fixed top-right logo larger on all screens (148px box including
  padding); it no longer has the old 52px mobile size. This is the direct trade-off for disjoint
  ≥24px column targets while keeping all five columns clickable.
- No-JS fallback shows the hero message in centered normal flow; JS-enabled mode still hides the
  h2 initially until the hero is activated, as designed. If JS is delayed after first paint, the
  handoff from fallback to animated idle state can be visible.
- Browser timing/resource entries can still be incomplete due to browser privacy features,
  extensions or caching; the page explains this rather than claiming completeness.
- Cloudflare edge behavior (headers/caching/email obfuscation) was not re-tested in this phase
  because no deployment or hosting change was made.

## 7. Items deliberately left unchanged

- Brand identity, logo SVG geometry, typography, color tokens, spacing language and all section
  layouts outside the requested fixes.
- `_headers`, CSP, DNS, hosting, deployment configuration, remote repository metadata.
- `js/brief.js` validation/clipboard/mailto behavior (only documentation notes were corrected).
- Deterministic 125-node topology, PRNG seed/order, traffic/blockage model and fixture.
- Existing Proof measurements, buttons' functionality, Verify links and no-JS Proof/Brief notes.
- No audio, no analytics, no trackers, no third-party requests, no cookies/storage introduced.

## 8. Phase confirmation

**Phase 1 is complete, committed to `main` and published to the existing production hosting.
Phase 2 (Security and Deployment) has NOT been started.** Deployment was verified live against
`https://zetix.dev` after the push; no hosting or DNS configuration was changed.
