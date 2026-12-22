# ZETIX — Phase 3 Report: Commercial Story & Messaging

Status: **complete — copy and documentation changes saved and committed locally; NOT pushed or
deployed automatically.** Phase 4 has not been started.

## 1. Original commercial problems found

Reading the five sections as a potential customer:

- **Offer was understandable but scattered.** The site said "websites and apps" and listed
  domain/hosting/security, but the main lead explained the problem from the studio's viewpoint
  ("we build...") more than the customer's outcome. A non-technical visitor had to assemble the
  offer from separate pieces.
- **Target audience was implicit.** The trio described sites for people who need to be found and
  apps for teams, but did not directly say who ZETIX is for (first website, internal tool, or a
  technical partner handling the hidden work).
- **What happens underneath was a technical list with little commercial translation.** The third
  What column listed services ("dull legal parts") without clearly saying what changes for the
  customer: accounts in their name, no lock-in, explanations in plain words.
- **Ownership and handover were split across Steps** (Build mentioned source/accounts, Send
  mentioned "a person to write to"), and the What section did not reinforce that the customer owns
  the result.
- **Post-launch relationship was vague and slightly contradictory.** What said things were
  "Handled once, handled properly", while Send said "we stay reachable... If something breaks, we
  fix it." There was no plain explanation that support is for fixes/changes where applicable, and
  that documentation enables handover or another developer.
- **Proof was developer-centric.** The old lead opened with "This is a static page: HTML, CSS and
  JavaScript..." and explained implementation before saying why a customer should care. It did not
  connect the inspectable page to how client work is built.
- **Verify tested this page only, without connecting it to client work.** "Now ask someone who
  isn't us" was a strong line, but a visitor could reasonably ask what that has to do with their
  project.
- **Brief CTA was brief but not instructive.** It said "Two lines are enough" but did not help the
  visitor understand what to include; a repeated "needs to exist" phrase would also have been
  repetitive if copied directly into the lead.
- **Some internal repetition:** the same infrastructure list appeared in the What lead and the
  "Everything behind them" column; "we answer every brief" and "You get" formulas were good but
  the offer needed a clearer A (what you see) → B (what happens underneath) → C (what we prove)
  thread.
- **Metadata and llms.txt** repeated the older phrasing and did not mention launch/handover.

No fabricated testimonials, clients, ratings, deadlines, prices, certifications or guarantees
were present before, and none were added.

## 2. Existing story and positioning

The existing identity was coherent and worth preserving:

- Hero: "Internet is complicated." → "You get the simple part. We carry the complexity."
- What: Websites, Apps, Everything behind them.
- Steps: Listen, Design, Build, Prove, Send (ZETIX letters, each with "You get:" deliverable).
- Proof: browser measurements, public source, explicit distinction between measured data and the
  simulated blue network.
- Verify: independent scanners linked directly.
- Brief: mailto/clipboard contact that runs in the browser, no backend submission.
- Voice: short, direct, plain English, quietly confident, no hype.

Positioning kept: ZETIX is a small studio that builds websites and apps and takes responsibility
for the technical layer underneath, with transparent, inspectable work and no lock-in.

## 3. Strategic decisions

- Keep the central story intact: **ZETIX handles the complexity so the customer gets the simple
  result.** Do not force the exact phrase into every section; make each section advance it.
- Keep the five-section, five-column structure, section IDs, nav labels, logo, typography, colors,
  animation and all Phase 1/2 accessibility, privacy, security, cache and deployment decisions.
- Speak to the customer first, then show technical proof: plain outcome → clear deliverables →
  ownership/handover → inspectable evidence → next step.
- State ownership and handover plainly using only existing commitments: code and accounts in the
  client's name from day one, full source in the client's repository, documentation so another
  developer can continue.
- Explain post-launch relationship honestly without inventing SLA/support plans: reachable for
  fixes and changes, maintenance/updates where applicable, fixes if something breaks.
- Connect Proof and Verify to client work: the page demonstrates how ZETIX builds; Verify checks
  this site and the same kind of outside checks are used on client projects before launch.
- Preserve all Phase 1 honesty requirements: simulations labelled, browser measurements scoped
  with cache/extension caveats, no absolute privacy/security claims, no fabricated facts.
- Do not add new features or speculative service promises.

## 4. Changes implemented (by section)

- **Head metadata / structured data:** updated description, `og:description`,
  `twitter:description` and Organization JSON-LD description to include domain, hosting, security,
  speed, launch and handover. Title, URL, canonical and schema types unchanged.
- **What:**
  - Lead now names the hidden decisions, explicitly addresses first website / team app / technical
    partner, and states the handover outcome ("you describe the result you need. We build it, handle
    what sits underneath, and hand it over ready to use.").
  - Websites: leading with a site that explains what you do and makes the next step obvious.
  - Apps: focused daily-use tool, "Not a demo, not a dashboard nobody opens."
  - Everything behind them: domain, hosting, security, speed, practical legal basics, updates and
    maintenance where applicable; accounts in the client's name, no lock-in.
- **Five steps:**
  - Intro connects the five steps from first conversation to launch and after.
  - Listen: who will use it, practical questions, plain-word scope including what is included and
    what is not; same one-page brief deliverable.
  - Design: layout, words and behaviour settled together; same clickable design deliverable.
  - Build: code and every account behind it (domain, hosting, tools) set up in the client's name
    from day one; same full-source deliverable.
  - Prove: speed, security, privacy, accessibility checked with public tools; results before and
    after launch; measured shown as a number, simulated labelled as simulation; same report
    deliverable.
  - Send: publish, connect domain, outside check; live address, accounts and source in client's
    name; stays reachable for fixes/changes, fixes breakage, documents handover; deliverable is a
    live site, its accounts and a person to write to.
- **Proof:** lead now frames quality as visible/not taken on trust and explains this page is built
  the way client work is built (plain files, no unnecessary dependencies, public source), while
  retaining the exact Phase 1 language for browser measurements and the generated network
  illustration. Measurements, labels, buttons, simulation note, privacy note and source link are
  unchanged.
- **Verify:** added one connecting sentence: these tools check this site, not the visitor's future
  project; on client projects the same kind of outside checks are used before launch and results
  are shown. Links and labels unchanged.
- **Brief:** lead now guides what to send (what you have in mind, when it matters, anything that
  went wrong before) while keeping "Two lines are enough" and the approved answer/right-fit
  promise. Fields, validation, mailto/clipboard behavior, privacy note and noscript fallback are
  unchanged.
- **Housekeeping:** updated `llms.txt` summaries to match the sharper commercial copy (including
  launch/handover and labelled simulation), README structure entry for this report, project status
  and decision log. To preserve the Phase 2 public boundary for the new report, `/PHASE-3-REPORT.md`
  was added to the existing `_redirects` list and `X-Robots-Tag: noindex` block (no policy change);
  `tests/check-security.js` now checks that path too. No CSS, JS, hosting, DNS or asset versioning
  changes.

## 5. Exact files modified (Phase 3)

- `index.html` — section copy, metadata/JSON-LD descriptions.
- `llms.txt` — public agent summary aligned with the new wording.
- `PHASE-3-REPORT.md` — this report (new).
- `PROJECT-STATUS.md` — Phase 3 completion, Phase 2 live status, Phase 4 next.
- `docs/DECIZII.md` — Phase 3 messaging decisions.
- `README.md` — structure entry for `PHASE-3-REPORT.md`.
- `_redirects`, `_headers`, `tests/check-security.js` — minimal addendum mapping
  `/PHASE-3-REPORT.md` into the existing Phase 2 noindex/redirect boundary (+2 checks).

No changes to `css/styles.css`, `js/*`, `404.html`, logo, assets, hosting, DNS or cache/security
policy.

## 6. New ideas evaluated

| Idea | Problem it solves | Customer benefit | Fit with ZETIX | Cost/complexity | Decision |
|---|---|---|---|---|---|
| Documented demonstration project / case study | Proof is about the site itself; visitor cannot see a client outcome | Tangible example of process and result | High, but requires a real project and permission | Medium-high: needs real project data/screenshots/case narrative; cannot invent | **Postponed** — no real project/testimonial data available and fabricating prohibited |
| Clear deliverables, ownership and handover | Offer felt scattered; ownership split between sections | Knows what they receive and that accounts/code are theirs | Very high; already promised in Steps | Low: clarified existing commitments | **Adopted** in What/Steps/Proof copy |
| Maintenance/support explanation | "Handled once" vs "stay reachable" was vague | Realistic expectation after launch | High; must avoid invented SLA | Low: honest wording with "where applicable" | **Adopted** at high level; formal support plans/retainers **postponed** (no established terms/pricing) |
| Better service presentation | Hidden technical work looked like a feature list | Understands outcome and risks handled | High | Low: copy restructuring in existing sections | **Adopted** |
| Stronger What → Steps → Proof → Verify thread | Sections felt independent | Follows a clear journey from need to trust to action | High | Low: connecting copy, no new layout | **Adopted** |
| Demonstration of complexity without overwhelming | Technical details could compete with offer | Sees sophistication without needing jargon | High; existing interactive canvas and simulation labels | Low for copy framing; high for new interactive feature | **Adopted via existing Proof framing/simulation clarity**; new demo feature **postponed** |
| Pricing/packages/turnaround table | Visitors may want ranges | Faster self-qualification | Could fit, but no approved pricing or timelines exist | Medium: requires business decisions | **Postponed** — would invent commercial facts |
| Testimonials, logos, certifications, results stats | Social proof missing | Trust shortcut | Would fit only if genuine | Low to display, impossible to source honestly here | **Rejected for now** — none exist/verified; do not fabricate |
| Dedicated FAQ section | Some questions remain (support scope, process details) | Reduces uncertainty | Possible, but adds a sixth section and nav mapping work | Medium: new section/nav/accessibility maintenance | **Postponed** — keep five-section identity and scope |
| OG image / visual assets | Social preview lacks image | Better sharing appearance | Fits identity | Medium: needs designed asset and metadata | **Postponed** (outside Phase 3 copy scope) |

## 7. Tests and verification (executed)

| Check | Result |
|---|---|
| `node tests/run-tests.js` | **ALL PASSED (79)** |
| `node tests/run-phase3-tests.js` | **ALL PASSED (95)** |
| `node tests/run-phase4-tests.js` | **ALL PASSED (51)** |
| `node tests/check-security.js` | **ALL PASSED (38)** |
| `python3 tests/measure-phase4-browser.py` (Chromium headless) | **ALL PASSED (125)** |
| Topology fixture vs `tests/fixtures/topology-before.json` | **identical** desktop + narrow |
| Desktop 1440×900 copy/layout check | no horizontal overflow; all five `h2` one line; sections present |
| Mobile 390×664 copy/layout check | no horizontal overflow; natural heading wrapping; sections present |

Existing tests continue to guard Phase 1/2 behavior: no-JS hero text, nav targets/mapping,
browser measurement and simulation wording, privacy wording, security headers/config, cache
versioning, brief validation/clipboard/mailto. No test was weakened.

## 8. Remaining limitations

- Commercial proof is still limited to the site itself; there is no verified client case study,
  testimonial, pricing or turnaround information (none invented).
- "We answer every brief" and "If something breaks, we fix it" remain service promises without
  published response/fix times or formal SLA; operational capacity must support them.
- Maintenance/updates are described "where applicable" because no packaged maintenance terms are
  established.
- Phase 3 copy is committed locally only and not pushed/deployed; production still shows the
  Phase 2 content until the approved deployment workflow is run.
- Automated browser verification remains Chromium headless; no physical-device/screen-reader/
  Firefox validation in this phase.

## 9. Phase confirmation

**Phase 3 is complete in the repository and committed locally. Phase 4 has NOT been started.**
No push, deployment, security-configuration change, logo change, redesign or unrelated refactor
was performed in this phase.
