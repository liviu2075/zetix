# zetix

Landing page pentru zetix (site-uri și aplicații). HTML, CSS și JavaScript simplu: fără backend, fără build, fără dependențe externe. Fonturile (Space Grotesk, JetBrains Mono) sunt auto-găzduite în `assets/fonts/`. Domeniul canonic este `https://zetix.dev`, iar adresa publică de contact este `hello@zetix.dev`.

## Structură

```
index.html          pagina (hero + cinci pagini: what, steps, proof, verify, brief)
404.html            pagina 404 personalizată (stil inline acoperit de hash-ul din CSP)
css/styles.css      tot stilul
js/main.js          hero interactiv, constelația de fundal, telemetria din Proof
js/brief.js         formularul brief (validare, draft de email, copiere); independent de main.js
                    (fără navigație flotantă; cele cinci secțiuni rămân accesibile prin scroll și anchorul din hero)
assets/             sigla (favicon.svg, logo.svg), iconița iOS (apple-touch-icon.png) și fonturile locale (fonts/)
assets/PROVENANCE.md proveniența și licențele asset-urilor
assets/fonts/       WOFF2 variabile: Space Grotesk (300–500), JetBrains Mono (300–700), latin + latin-ext + licențele OFL
_headers            antetele HTTP aplicate de Cloudflare Pages (securitate + cache + noindex)
_redirects          redirecționează către / fișierele de dev/docs/test neexpuse public
robots.txt          permite indexarea și indică sitemap.xml
sitemap.xml         o singură intrare: https://zetix.dev/
BingSiteAuth.xml    verificarea Bing Webmaster
docs/DECIZII.md     ce s-a decis și ce trebuie păstrat între versiuni
docs/BASELINE.md    raportul de referință Phase 0
PROJECT-STATUS.md   starea curentă a proiectului și handoff-ul autoritativ
PHASE-1-REPORT.md   raportul pentru Phase 1 (funcționalitate și accesibilitate)
PHASE-2-REPORT.md   raportul pentru Phase 2 (securitate și deployment hardening)
PHASE-3-REPORT.md   raportul pentru Phase 3 (poveste comercială și mesaje)
PHASE-4-REPORT.md   raportul pentru Phase 4 (performanță și optimizare)
PHASE-5-REPORT.md   raportul pentru Phase 5 (arhitectură și mentenabilitate)
PHASE-6-REPORT.md   raportul pentru Phase 6 (design responsive și accesibilitate)
PHASE-7-REPORT.md   raportul pentru Phase 7 (polish final și oportunități viitoare)
FINAL-AUDIT-REPORT.md auditul final end-to-end al tuturor fazelor 1–7
tests/              testele Node (fără dependențe) și testele Playwright
```

## Rulare locală

Merge și deschizând `index.html` direct în browser. Pentru un test mai apropiat de producție:

```
python3 -m http.server 8000
```

apoi `http://localhost:8000`. Nu există build step; fișierele din rădăcină sunt servite ca atare.

## Arhitectura reală de producție (verificată 2026-12-22)

| Element | Valoare |
|---|---|
| Repository | `https://github.com/liviu2075/zetix`, branch `main` (singurul) |
| Hosting / origin | **Cloudflare Pages**, proiectul `zetix` (`https://zetix.pages.dev` servește același conținut ca `https://zetix.dev`) |
| DNS | Cloudflare (`javier.ns.cloudflare.com`, `kinsley.ns.cloudflare.com`); apex și `www` rezolvă către IP-urile anycast Cloudflare (`104.21.53.194`, `172.67.217.247`, IPv6 `2606:4700:...`), deci înregistrările sunt proxied |
| CDN / proxy | Cloudflare (`server: cloudflare`, `cf-ray`, NEL/Report-To) |
| TLS | certificat emis de Google Trust Services pentru `zetix.dev` (Cloudflare Universal SSL); HTTP → HTTPS 301 |
| Trigger deployment | push pe `main` via integrarea Git Cloudflare Pages (fără build command, output directory `/`). Conținutul de pe `zetix.pages.dev` corespunde commit-ului `main`; nu există GitHub Actions sau GitHub Pages configurat (`api/.../pages` → 404). Confirmarea exactă a sursei Git se face în dashboard-ul Cloudflare Pages. |
| GitHub Pages | **nu este folosit** (API-ul Pages întoarce 404; `liviu2075.github.io/zetix/` → 404) |
| Redirecturi | HTTP → HTTPS (301) și `www` → același site fără redirect (200) la marginea Cloudflare; `_redirects` din repo trimite cu 302 la `/` fișierele de dev/docs/test/rapoarte |
| 404 | `404.html` servit cu status 404 și `cache-control: no-store` |

### Antete HTTP: cine le controlează

- `_headers` din rădăcină este citit și aplicat de **Cloudflare Pages** (nu de GitHub Pages).
  Confirmat: `https://zetix.pages.dev` întoarce exact aceleași `Content-Security-Policy`,
  `Strict-Transport-Security`, `X-Frame-Options` și `Permissions-Policy` din `_headers`, inclusiv pe
  CSS, fonturi și pagina 404.
- `X-Content-Type-Options: nosniff` și `Referrer-Policy: strict-origin-when-cross-origin` sunt acum
  scrise explicit și în `_headers` (Cloudflare Pages le adăuga oricum implicit).
- CSP: `default-src 'none'`; scripturile doar de pe același domeniu; CSS extern din `css/styles.css`;
  singurul stil inline este în `404.html` și este acoperit printr-un hash SHA-256 (orice modificare a
  stilului din `404.html` cere actualizarea hash-ului din `_headers`). `connect-src 'none'` blochează
  cererile de rețea din pagină; `form-action 'none'` este OK pentru că draftul de email se deschide
  printr-un link `mailto:` creat de script, nu prin trimiterea formularului.
- Obfuscarea adresei de email este activă în zona Cloudflare pe `zetix.dev`: comentariile
  `<!--email_off-->` sunt eliminate din HTML-ul servit, iar adresa rămâne text simplu (verificat cu
  `curl`). Pe `zetix.pages.dev` comentariile rămân vizibile.
- Cache: `_headers` cere `Cache-Control: public, max-age=0, must-revalidate` pentru `/`,
  `index.html`, `css/*`, `js/*`, `assets/*` și fișierele text metadata; 404 păstrează `no-store` de la
  host. Toate URL-urile locale de CSS/JS/iconițe/fonturi din HTML și CSS poartă tokenul de release
  `?v=phase7` (urcat de la `?v=phase6` la eliminarea navigației), ca o versiune nouă de HTML să nu
  rămână cu asset-uri vechi din cache (inclusiv când CDN-ul aplică un TTL mai lung). La următoarea
  schimbare de asset-uri, bump-uiește tokenul; `tests/check-security.js` extrage tokenul din HTML și
  verifică consistența în HTML/CSS/404. Producția live curentă e `415e607` (Phase 7 + audit final,
  `?v=phase6`); eliminarea navigației flotante (`?v=phase7`) rămâne commit local până la publicare.

### Ce rămâne de verificat manual în Cloudflare

Dashboard-ul Cloudflare nu este accesibil din repository. De confirmat acolo: numele exact al
proiectului Pages, branșa și comenzile de build, regula care adaugă `Referrer-Policy`/`nosniff`
(dacă nu sunt doar default-urile Pages), TTL-ul de cache al zonei și eventuala regulă de obfuscation
email. `README`-ul nu poate dovedi singur aceste setări.

## Verificări și teste

```
node tests/run-tests.js            # 79 teste
node tests/run-phase3-tests.js     # 95 teste
node tests/run-phase4-tests.js     # 51 teste
node tests/check-security.js       # 50 verificări de configurare securitate/cache/public boundary
python3 tests/measure-phase4-browser.py   # 105 verificări Chromium headless (necesită Playwright)
```

`tests/measure-phase3-browser.py` este un instrument de măsurare în Firefox headless, nu un test
pass/fail; cere calea către versiunea `before` și opțional `after` a lui `main.js`.
`tests/capture-fixture.js` extrage topologia curentă; rezultatul trebuie să coincidă cu
`tests/fixtures/topology-before.json` (aceleași noduri, muchii, grupuri și hash-uri).

## Reguli de lucru

- Orice schimbare = un commit, cu mesaj clar (ce și de ce).
- Înainte de a schimba ceva, citește `docs/DECIZII.md`: acolo sunt lucrurile care s-au stabilit și nu trebuie pierdute.
- Versiunile vechi nu mai stau în fișiere separate: sunt în istoricul git.
- Nu publica automat și nu modifica remote-ul (push, descriere repo, homepage) fără o verificare
  finală explicită.
