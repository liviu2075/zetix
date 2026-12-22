# Proveniența și licențele asset-urilor

## Fonturi (`assets/fonts/`)

- **Space Grotesk** — font variabil, acoperă greutățile 300–500, subseturi `latin` și `latin-ext`
  (WOFF2: `space-grotesk-300-latin.woff2`, `space-grotesk-300-latin-ext.woff2`).
  - Autor: Florian Karsten / The Space Grotesk Project Authors
  - Sursă: <https://github.com/floriankarsten/space-grotesk>
  - Licență: SIL Open Font License 1.1 — text complet în `OFL-SpaceGrotesk.txt`
- **JetBrains Mono** — font variabil, acoperă greutățile 300–700, subseturi `latin` și `latin-ext`
  (WOFF2: `jetbrains-mono-300-latin.woff2`, `jetbrains-mono-300-latin-ext.woff2`).
  - Autor: JetBrains / The JetBrains Mono Project Authors
  - Sursă: <https://github.com/JetBrains/JetBrainsMono>
  - Licență: SIL Open Font License 1.1 — text complet în `OFL-JetBrainsMono.txt`

Fișierele sunt subseturi WOFF2 găzduite local, fără cereri către Google Fonts sau alte servicii externe.
În Phase 4 CSS-ul declara 10 `@font-face`-uri, deși fișierele 300/400/500/700 erau identice byte-cu-byte;
în Phase 5 copiile duplicate nefolosite au fost eliminate, iar CSS-ul păstrează câte un fișier per
familie/subset cu `font-weight` interval (300 500 / 300 700). Licențele OFL rămân atașate.

## Marcă și iconițe (`assets/`)

- `favicon.svg`, `logo.svg` și `apple-touch-icon.png` — create pentru zetix (grila 5×5 cu literele
  `z e t i x`), parte din identitatea proiectului; nu provin din biblioteci externe.
- Nu există imagini de stoc, iconițe de terță parte, audio, fonturi sau scripturi încărcate de pe
  alte domenii.

## Cod

- `index.html`, `404.html`, `css/styles.css`, `js/main.js`, `js/brief.js`, `js/nav.js` — cod propriu
  al proiectului, fără dependențe externe la runtime. Scripturile de testare din `tests/` folosesc
  Node.js și, pentru testele de browser, Playwright instalat local în mediul de dezvoltare (nu este
  încărcat de site).
