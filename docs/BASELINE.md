# Baseline — Phase 0

Document de referință verificabil, generat **înainte** de orice modificare. Nu schimbă aplicația. Scop: ca fazele următoare să poată fi comparate cu valorile de aici.

## 0. Cum a fost obținut

- Data raportului: 2026-12-20. Sursa: clonă proaspătă a `https://github.com/liviu2075/zetix.git`, branch `main`, în sandbox (nu pe mașina lui Liviu).
- **HEAD:** `e89d6debd851b7c8d6121ae1545e1796b09f8588` (2026-12-20T15:03:09-05:00), „Add Permissions-Policy header”.
- Working tree curat în clonă. Repo-ul local al lui Liviu (`/home/flo/Projects/zetix`) a fost verificat separat: `git status --short --branch` arată `main...origin/main` fără fișiere modificate, ultimul commit `e89d6de` (2026-12-20 15:03:09 -0500), identic cu GitHub. Același rezultat pe backup-ul `/home/flo/zetix-backup-20261220-154441`.
- Topologia a fost extrasă rulând **fișierul real `js/main.js`** (needitat) într-un DOM fals sub Node 22.24.0. Doar o copie în memorie primește un cârlig la final care expune variabilele interne. Nimic nu s-a scris în repo. Scriptul este în Anexa B.
- `Math.random` (folosit de trafic și blocaje, nu de generator) a fost înlocuit în simulări cu un PRNG cu seed, ca rezultatele simulării să fie reproductibile. Comportamentul real din browser folosește `Math.random` nativ și **nu** este reproductibil bit cu bit.

## 1. Git

| Element | Valoare |
|---|---|
| Branch | `main` (singurul; `origin/HEAD -> origin/main`) |
| Remote | `origin` = `https://github.com/liviu2075/zetix.git` (fetch și push) |
| Commit curent | `e89d6de` |
| Fișiere urmărite | 25 |
| Workflow-uri GitHub Actions | 0 (API: `total_count: 0`) |
| Deployments GitHub | 0 |

Istoric (toate pe 2026-12-20, ora −05:00):

```
e89d6de 15:03 Add Permissions-Policy header
b039b7a 14:48 Add HSTS header
e2612f0 14:44 Add Content-Security-Policy and frame protection via _headers
4424eaa 14:24 Add proper 404 handling
3c8d67b 14:21 Add llms.txt for agent discoverability
0eaae36 14:09 Restore dynamic network traffic and visual behavior
55256a2 09:29 zetix.dev: fonturi locale, Proof reconstruit cu butoane de test, retea de fundal 125 noduri base-5, domeniu si contact actualizate
87c47a0 08:02 zetix v24: site structurat
```

## 2. Inventar

Roluri: HTML = `index.html`, `404.html`. CSS = `css/styles.css`. JS = `js/main.js` (752 linii), `js/nav.js` (46 linii). Documentație = `README.md`, `docs/DECIZII.md`, `llms.txt`. Deployment/securitate = `_headers`, `.nojekyll`, `robots.txt`, `404.html`. Active = `assets/`.

Nu există: `package.json`, teste, workflow CI, `sitemap.xml`, `CNAME`, imagine Open Graph.

| Fișier | Bytes | SHA-256 |
|---|---|---|
| `.gitignore` | 40 | `2661c771f7681f539c6505e4c1753095c77ef339934c6ac1ec41c3ac92b463fd` |
| `.nojekyll` | 0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `404.html` | 744 | `7a20d5d94ca23176fbdda59ef06273001087a979b76c6abaa19bbf2100691112` |
| `README.md` | 2152 | `4913fdc8d105a6b15c7fec7cbf6792ca5e34257e97523c9b11eb0d88fa0ff2f0` |
| `_headers` | 426 | `122b2b995ef665b605ec92b932795640ab09bc3081bcae372810c8625f736142` |
| `assets/apple-touch-icon.png` | 8995 | `b6d4129ac3d457b0d6bd10e9242f76837c13c1a5bbf5cb46d86068ec0c13ca57` |
| `assets/favicon.svg` | 3507 | `6f732b8c4b4ee553791a207d99c53f7752528bc9193ff76d5b4b04044af58417` |
| `assets/fonts/jetbrains-mono-300-latin-ext.woff2` | 15196 | `79bfdab9ba467e26eea4122e6f2567e188dd8a09a8c730d501fc487c4ab99c6e` |
| `assets/fonts/jetbrains-mono-300-latin.woff2` | 40404 | `18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e` |
| `assets/fonts/jetbrains-mono-400-latin-ext.woff2` | 15196 | `79bfdab9ba467e26eea4122e6f2567e188dd8a09a8c730d501fc487c4ab99c6e` |
| `assets/fonts/jetbrains-mono-400-latin.woff2` | 40404 | `18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e` |
| `assets/fonts/jetbrains-mono-700-latin-ext.woff2` | 15196 | `79bfdab9ba467e26eea4122e6f2567e188dd8a09a8c730d501fc487c4ab99c6e` |
| `assets/fonts/jetbrains-mono-700-latin.woff2` | 40404 | `18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e` |
| `assets/fonts/space-grotesk-300-latin-ext.woff2` | 18940 | `952dddb45d2f96f71cbf3b7f510b24379afc3c89ea02fcf89d377b45d62c0166` |
| `assets/fonts/space-grotesk-300-latin.woff2` | 22288 | `0640890476fc1198ab4de571fb658de443c4d85b66466ec09534a8737ab1ce9d` |
| `assets/fonts/space-grotesk-500-latin-ext.woff2` | 18940 | `952dddb45d2f96f71cbf3b7f510b24379afc3c89ea02fcf89d377b45d62c0166` |
| `assets/fonts/space-grotesk-500-latin.woff2` | 22288 | `0640890476fc1198ab4de571fb658de443c4d85b66466ec09534a8737ab1ce9d` |
| `assets/logo.svg` | 3460 | `ea1d3c623fea5e18b72c30a14c35d1ba94b4b46cb6fc96182b506ca2d54ba2a8` |
| `css/styles.css` | 18692 | `1dc94a10b02574400191c1d6c03e230494fae78d6663a2fab9e9e0e4ef9a6fb2` |
| `docs/DECIZII.md` | 6239 | `bd057db3aa42ab6cb2e5a3afdd12ddbf478e2c25869ebf8dfab72990bf757f69` |
| `index.html` | 19908 | `bc61b3321c81cd196b2efb6ae584b762bfb3f3994c10ac75150aa7a6386eaa43` |
| `js/main.js` | 30282 | `65b9741098b4bfcb7ed0b273fc6eb6c98676e6cce4f05452b6b7c8fdfcb7612e` |
| `js/nav.js` | 1590 | `272c31359fdebdc212f669e032e86e454515bae930a1058e285ee4f8b2b2b757` |
| `llms.txt` | 1926 | `ac6e607d31be1b8b813cdf244cb827259b12579927faf3571e5bbfee352abc6c` |
| `robots.txt` | 23 | `16ceb5ee3e0dc13aa9adf31a3ebbe45a1d965b8c2b9f72eaf84e5911e140ed95` |

Observație: fișierele de font cu aceeași dimensiune au același hash (JetBrains Mono 300/400/700 `latin` și `latin-ext`; Space Grotesk 300/500 `latin` și `latin-ext`). Sunt aceleași fișiere variabile salvate sub nume diferite. Neschimbat.

## 3. Topologie executabilă

### 3.1 Generatorul determinist (`js/main.js`, linia 47 și următoarele)

- PRNG: `rnd(5)` (mulberry32, seed `5`), variabila `R`.
- Ordinea apelurilor `R()`:
  1. amestecul cardurilor de nivel (`tiers`): 124 apeluri (`ts` de la 124 la 1);
  2. pentru fiecare nod, în ordinea id: `nx, ny, a1, a2, p1, p2, br` (7 apeluri);
  3. pentru fiecare nod `i`, de două ori (`j`), până la 40 de încercări: `R()` pentru candidat, iar dacă e acceptat încă un `R()` pentru steagul `br` (`R()<.3`); la acceptare se iese din bucla de 40.
- `R()` apare doar în aceste locuri (verificat prin grep). Eticheta nodurilor, traficul și blocajele **nu** consumă `R`.
- Pragul de acceptare al unei muchii: `NARROW ? 0.1 : 0.045`, unde `NARROW = min(innerWidth, innerHeight) < 700`, calculat **o singură dată la încărcare** (nu se actualizează la `resize`). Doar muchiile depind de `NARROW`; nodurile nu.
- Maxim teoretic de muchii: 250 (125 × 2). Obținute: 231 (desktop), 248 (NARROW).

### 3.2 Noduri

| Mărime | Valoare |
|---|---|
| Număr | 125 (id-uri unice: 125), id `000` … `444` (base-5, prima cifră = grupa) |
| Grupe | [25, 25, 25, 25, 25] (5 × 25) |
| Dimensiuni | 77 mici (r 0.9) / 38 medii (r 1.35) / 10 mari (r 2.1) |
| Etichete (nivel 0/1/2) | 85 / 30 / 10 (micro / FAMILIE-NN / primare) |
| Etichete plasate | 125 pe desktop; pe NARROW nivelul micro nu se desenează (se desenează 40) |
| Spațiu virtual | 1920 × 1080 (+260 înfășurare verticală), indiferent de viewport |
| Amprentă SHA-256 noduri | `f24e8f6248087ddfb85869c0b12f46cad0eb261c447ec60cfb731b499c5c466e` |

Amprenta nodurilor este **identică** în toate cele 4 configurații măsurate (1440×900, 1920×1080, 800×600, 390×664). Câmpuri incluse în amprentă: `i,id,grp,tier,nx,ny,a1,a2,p1,p2,r,br,lv,lb,sd,oy,tx` (valori rotunjite la 6 zecimale).

Tabelul complet (poziții normalizate `nx`, `ny` în [0,1); `lv` = nivel etichetă; `sd/oy` = partea și deplasarea etichetei) este în Anexa A.

### 3.3 Conexiuni

| Variantă | Muchii | Grad min/max/medie | Noduri izolate | Perechi cu ≥2 muchii | Muchii `br` | SHA-256 muchii |
|---|---|---|---|---|---|---|
| Desktop (`NARROW=false`) | 231 | 0/9/3.696 | 3 (212, 320, 414) | 36 | 74 | `9dbad8c6550a02a49fe4a95922891606ebce30301000de1671b3c51dbd7c02d4` |
| NARROW (`NARROW=true`) | 248 | 1/8/3.968 | 0 | 15 | 72 | `fa1b762a9e90aa34756865545cd72c75e25b2961c2e679fd64f00902480795c9` |

Câmpuri incluse în amprenta muchiilor: `k,a,b,br,fl,pd,ph,len0` (rotunjite la 6 zecimale). Fără bucle (`a == b`): 0 în ambele. Ordinea endpoint-urilor este cea generată (`a` = nodul curent `i`, `b` = candidatul), iar `k` este indexul în ordinea de generare. În Anexa A, `*` marchează `br`.

### 3.4 Graful auriu (cele 11 ancore)

- Sigla: coloane `B = 11010, 00101, 10100, 01001, 11000` (Z, E, T, I, X). Numărul de biți 1: **11**.
- `D` (listă hardcodată în cod) este **exact** lista biților 1 din `B`, în ordinea coloană, rând: verificat programatic.
- `D` = `(col,rând)`: (0,0) (0,1) (0,3) (1,2) (1,4) (2,0) (2,2) (3,1) (3,4) (4,0) (4,1).
- Calea desenată are **31** puncte: 11 ancore + 2 puncte intermediare pe fiecare dintre cele 10 segmente, cu jitter determinist (formule fixe, fără PRNG). Indexuri ancore în cale: `[0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30]`.
- Poziții ancore (px, în scena 1280×800):
  - landscape (`OX=560, OY=190, PX=150, PY=100`): (560,190), (560,290), (560,490), (710,390), (710,590), (860,190), (860,390), (1010,290), (1010,590), (1160,190), (1160,290)
  - portret (`OX=432, OY=232, PX=PY=104`): (432,232), (432,336), (432,544), (536,440), (536,648), (640,232), (640,440), (744,336), (744,648), (848,232), (848,336)
- Dimensiuni (diametru) noduri aurii, `MG`: `[20, 13, 16, 24, 12, 17, 14, 22, 13, 19, 16]`.
- Graful auriu nu are defecte sau blocaje (nu intră în `BE`/`BLK`).
- Punctele complete ale căii (31, ambele moduri) sunt în Anexa A.4.

### 3.5 Populația de semnale

- `NS = 160`, constant, aceeași valoare pe desktop și NARROW.
- Stare: `Int16Array`/`Float32Array`/`Uint8Array` de lungime 160 (`TR.e, f, u, v, h, a, l, r`).
- Inițializare (linia ~140): permutare a muchiilor cu `Math.random`, primele 160 de muchii primesc câte un semnal (160 < 231 și < 248, deci la start fiecare pe o muchie distinctă). Viteză inițială 55–140 px/s, apoi limitată la 45–150. Capul semnalului are coadă 14–28 px.
- Semnalele **nu** sunt deterministe între încărcări (folosesc `Math.random`). Doar numărul lor și regulile sunt fixe.
- Alegerea următoarei muchii: ponderată cu `1/(1+1.2·ocupare+0.5·încărcare)`, exclude muchiile blocate (`bk`), muchiile care se înfășoară vertical (`sm`: |dy| > 0,75·VH) și muchia din care vine semnalul, dacă există alternativă.

### 3.6 Blocaje: stare și limite

Constante din cod (`addBlock`, `stepBlocks`, linii ~204–235):

| Regulă | Valoare |
|---|---|
| Blocaje inițiale | 5, eșalonate la 0.9 s (`st = t + bkIni·0.9`) |
| Durată | 12 + random·28 s (12–40 s) |
| Pauză pe aceeași muchie după eliberare | 60 s (`e.cd`) |
| Lungime minimă a muchiei | `len0 ≥ 70` |
| Vizibilitate la alegere | mijlocul muchiei la > 28 px de marginile viewportului |
| Țintă în primele 28 s de la primul cadru | `min(9, 5 + floor(Δt/7))` → 5–8 |
| Țintă după 28 s | `6 + round(1.5 + 1.5·sin(0.09·t))` → între 6 și 9 |
| Limită superioară prin construcție | 9 intrări în `BLK` (inclusiv cele „pending”) |
| `prefers-reduced-motion` | fără trafic, 5 blocaje statice (`end = Infinity`), confirmat: 5 pe 1440×900 și 5 pe 390×664 |
| Barieră | un semnal care trece de `u = 0.5` pe o muchie blocată se oprește la `u = 0.503`, face cale întoarsă către nodul de unde a venit |

Simulare 120 s, 60 fps, `Math.random` înlocuit cu PRNG cu seed (**simulare, nu măsurătoare din browser**):

| Config | Muchii | Max muchii blocate | Max intrări `BLK` | Min blocate după 40 s | Semnale pe muchii + la nod | Max ocupare muchie | Întoarceri |
|---|---|---|---|---|---|---|---|
| desktop 1440×900 | 231 | 8 | 8 | 3 | 159+1 | 4 | 11 |
| desktop 1920×1080 | 231 | 8 | 8 | 5 | 159+1 | 4 | 9 |
| narrow 800×600 | 248 | 8 | 8 | 3 | 160+0 | 3 | 13 |
| mobil 390×664 | 248 | 8 | 8 | 3 | 158+2 | 3 | 12 |

Începutul simulării pe desktop (secundă:blocate): 0s:1 1s:2 2s:3 3s:4 4s:5 5s:5 6s:5 7s:5 8s:6 9s:6 10s:6 11s:6 20s:7. Apar 5 blocaje în ~4 s, în acord cu eșalonarea. În simulările de 120 s maximul observat a fost 8; **9 este atins doar teoretic** (vârful sinusoidei după 28 s), limita de 9 rezultă din cod, nu din simulare.
La sfârșitul simulărilor, 0–2 semnale așteptau la un nod (coloana „la nod”).

## 4. Documentația față de cod

### 4.1 Confirmat (cod = documentație)

- 125 de noduri, id-uri `000`–`444`, 5 grupe × 25.
- Ierarhie 77 mici / 38 medii / 10 mari.
- 10 etichete primare, 30 secundare, 85 micro; micro ascunse pe `NARROW`.
- 231 conexiuni (desktop) și 248 (ecrane înguste); 160 de semnale; maximum 9 blocaje, 5 la început; 5 X statice la `prefers-reduced-motion`.
- Generatorul și etichetele nu se ating de PRNG-ul cu seed; traficul folosește `Math.random`.
- Spațiu virtual fix 1920×1080 + 260; DPR maxim 1.5 pe NARROW; halo redesenat la fiecare al doilea cadru pe NARROW; câmpuri de 16 px pe mobil (`css/styles.css` linia 582).
- Sigla: coloane `11010 / 00101 / 10100 / 01001 / 11000`; 11 ancore aurii.
- Fără sunet (niciun `Audio`/`AudioContext` în cod); fără storage, fără cereri de rețea din JS.
- Fade 2.4 s pentru cele două texte (`css/styles.css` liniile 187–188); `prefers-reduced-motion` respectat.
- Eticheta „Proof” în cubul de navigare (`js/nav.js`); toate cele 33 de ID-uri referite de JS există în `index.html`.
- Formularul Brief folosește `mailto:` și copiere în clipboard, fără backend; `llms.txt` descrie la fel.

### 4.2 Diferențe

| # | Unde | Documentația zice | Codul / realitatea |
|---|---|---|---|
| 1 | `README.md`, „Publicare (GitHub Pages + Cloudflare)”; fișierul `.nojekyll` | Site publicat din GitHub Pages (Deploy from a branch), cu înregistrări DNS `A` către IP-urile GitHub | Pe HEAD rulează check-run-ul **„Cloudflare Pages”** (succes). Headerele de producție se potrivesc cu `_headers` (§5). Dovezile arată Cloudflare Pages. Pașii din README nu descriu ce rulează. `.nojekyll` este rest. |
| 2 | `docs/DECIZII.md` (Mobil, rețeaua de fundal) și comentariul din `js/main.js` (liniile ~49–52) | „doar 6 noduri cu etichetă vizibilă” (id-ul base-5) | Se desenează etichete pe toate cele 125 de noduri pe desktop (125) și pe 40 pe NARROW. Același document (`DECIZII.md`) descrie și sistemul 10+30+85, deci documentul se contrazice. Câmpul `tx` și variabila `namedCount` (valoare 6) se calculează, dar **nu sunt citite niciodată** (cod mort). |
| 3 | `docs/DECIZII.md`, „Trafic în rețea” | „160 de semnale … (231 pe desktop, 248 pe ecrane înguste)” | Cifrele din paranteză sunt numărul de **conexiuni**, nu de semnale. Valorile sunt corecte, formularea e ambiguă. |
| 4 | `README.md`, „Structură” | Listă de fișiere | Lipsesc din listă: `404.html`, `_headers`, `llms.txt`, `robots.txt`, `.nojekyll`. |
| 5 | `docs/DECIZII.md` | — | Nu menționează `_headers`/CSP, 404, `llms.txt`. Lacună, nu contradicție. |
| 6 | `docs/DECIZII.md`, „Verificat în browser headless la 390×664 și 1440×900” | Verificare în browser headless | Neverificabilă din acest raport (§7). |

Observații (nu sunt diferențe de documentație, dar nu sunt scrise nicăieri):
- Topologia muchiilor depinde de `NARROW`, calculat o dată la încărcare. O fereastră desktop cu înălțimea sub 700 px încarcă varianta cu 248 de muchii și ascunde etichetele micro.
- Desktop: 3 noduri fără nicio muchie (212, 320, 414) și 36 perechi de noduri cu muchii paralele. NARROW: 0 izolate, 15 perechi paralele.

## 5. Hosting și securitate

### 5.1 `_headers` din repo

```
/*
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'sha256-Y0x9z34iBcHHk0UqQQAvVTnd+oKq/47uZQ5sDUE/9U0='; img-src 'self'; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  X-Frame-Options: DENY
  Strict-Transport-Security: max-age=31536000
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
```

### 5.2 Producție (`curl -sI https://zetix.dev`, 2026-12-20 20:49:33 GMT, rulat de Liviu)

| Header | În `_headers` | În producție | Identic |
|---|---|---|---|
| `content-security-policy` | da | da | da (șir identic, comparat programatic) |
| `x-frame-options` | da | da | da |
| `strict-transport-security` | da | da | da |
| `permissions-policy` | da | da | da |
| `referrer-policy: strict-origin-when-cross-origin` | nu | da | — |
| `x-content-type-options: nosniff` | nu | da | — |
| `access-control-allow-origin: *` | nu | da | — |
| `cache-control: public, max-age=0, must-revalidate` | nu | da | — |

Concluzie: `_headers` **este aplicat în producție**. Cele patru headere din fișier ajung identice. Ultimele patru nu vin din repo. Provin din platformă (inferență: sunt valorile implicite ale Cloudflare Pages). Dacă platforma se schimbă, ele dispar, iar repo-ul nu le definește.

Dovezi pentru platformă: răspunsul are `server: cloudflare`, nu are `x-github-request-id`, `etag` sau `last-modified`; API-ul GitHub arată check-run-ul „Cloudflare Pages” cu succes pentru `e89d6de` (început 20:03:25 UTC).

### 5.3 Corpul `index.html`: producție față de HEAD

Comparat cu `diff` între `raw.githubusercontent.com/.../main/index.html` și `https://zetix.dev/` (2026-12-20, rulat de Liviu). Hash-urile diferă (`bc61b332…` în repo, `8fe6ecdb…` în producție), iar diff-ul arată **exact 3 diferențe**, toate rescrieri Cloudflare „Email Address Obfuscation”:

- linia 220 și linia 229: `<a href="mailto:hello@zetix.dev">hello@zetix.dev</a>` devine `<a href="/cdn-cgi/l/email-protection#…"><span class="__cf_email__" data-cfemail="…">[email&#160;protected]</span></a>`;
- linia 232: se injectează `<script data-cfasync="false" src="/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js"></script>` înaintea lui `js/main.js`.

Consecințe (cele marcate „inferență” nu au fost măsurate):
- Setarea este în panoul Cloudflare, **nu în repo**. Repo-ul nu o controlează.
- Fără JavaScript sau pentru crawlere/agenți, adresa se vede ca „[email protected]”, deși `llms.txt` și README o dau în clar.
- Scriptul injectat este same-origin, deci intră sub `script-src 'self'` (nu e blocat de CSP) și nu contează ca third-party. Inferență: în Proof, „requests” și „page weight” sunt cu o cerere și câțiva KB mai mari în producție decât local.
- `js/main.js` are adresa hardcodată pentru `mailto:` și nu este afectat.
- Pagina 404: HTTP **404** confirmat pe `/nu-exista` (corpul nu a fost comparat).

### 5.4 Observații de securitate (fără modificări)

- Hash-ul `sha256-Y0x9z…9U0=` din CSP corespunde **exact** blocului `<style>` din `404.html` (297 caractere). `index.html` nu are `<style>`, `<script>` inline sau atribute `style=`/`on*=`.
- `main.js` și `nav.js` nu folosesc `eval`, `new Function`, `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, storage, cookie sau audio. Stilurile se setează prin CSSOM (`element.style.*`), ceea ce CSP permite. O singură `innerHTML` (linia 252) cu șiruri statice proprii.
- `css/styles.css` nu folosește `data:` URI-uri (compatibil cu `img-src 'self'`) și `main.js` nu cere resurse externe. Singurele URL-uri externe sunt link-urile `<a>` către cele patru scannere.
- HSTS: `max-age=31536000`, fără `includeSubDomains`, fără `preload`.
- CSP fără `report-uri`/`report-to`.
- `form-action 'none'`: formularul Brief apelează `preventDefault` și navighează cu `location.href = "mailto:…"`; comportamentul real al acestei navigări sub CSP nu a fost testat într-un browser.
- Pagina canonică și Open Graph: `canonical` și `og:url` = `https://zetix.dev/`; nu există `og:image`.

## 6. Teste și instrumente

- **Teste în repo:** niciunul. Fără `package.json`, fără CI.
- Instrumente locale, fără dependențe în site: `git`, `python3 -m http.server`, `curl`, `sha256sum`, `node` (rulare `node --check js/*.js`; harness-ul din Anexa B). `node --check` rulat: `js/main.js` OK, `js/nav.js` OK.
- Pe sandbox: Node 22.24.0, Python 3.12.3, git 2.43.0. Pe mașina lui Liviu versiunile nu au fost verificate.
- Regresie pentru fazele următoare: re-rulează Anexa B și compară amprentele SHA-256 din §3 (`nodes`, `edges`) și valorile 125/231/248/160/11/5.

## 7. Ce nu a putut fi verificat

- Randarea reală într-un browser (aspect, animație, FPS, hero, fluxul click). Harness-ul folosește un DOM fals; nu desenează nimic.
- Comportamentul pe telefon real (afirmat „neverificat” și în `DECIZII.md`).
- Traficul real și blocajele cu `Math.random` nativ: există doar simulări cu PRNG înlocuit.
- Dacă restul fișierelor din producție (`css/styles.css`, `js/*.js`, `404.html`, fonturi, `robots.txt`, `llms.txt`) sunt identice cu HEAD: doar `index.html` a fost comparat (§5.3). Pentru 404 s-a confirmat doar codul HTTP, nu corpul. Headerele de pe alte căi decât `/` nu au fost verificate.
- Setările din panourile Cloudflare (regulile de transformare, DNS, HSTS la edge, „Always HTTPS”) și setările GitHub Pages (API-ul `pages` cere autentificare, iar o parte din apeluri a fost limitată de rate limit).
- Starea locală față de `origin` reflectă ultimul `fetch` făcut local; nu s-a rulat un `fetch` nou.
- Rezultatele scannerelor (SecurityHeaders, SSL Labs, PageSpeed, MDN Observatory): nu au fost rulate.
- Validarea HTML/CSS cu un validator extern, accesibilitate, comportamentul sub `prefers-reduced-motion` într-un browser.

## Anexa A — Topologie completă

### A.1 Noduri (identice în toate configurațiile)

| i | id | mărime | nx | ny | lv | etichetă | sd/oy |
|---|---|---|---|---|---|---|---|
| 0 | 000 | S | 0.253312 | 0.984669 | 0 | N-08 | 1/0 |
| 1 | 001 | S | 0.655665 | 0.019327 | 0 | X21 | 1/0 |
| 2 | 002 | S | 0.593489 | 0.868583 | 0 | R34 | 1/0 |
| 3 | 003 | M | 0.227033 | 0.890921 | 0 | P-47 | 1/0 |
| 4 | 004 | S | 0.894313 | 0.774566 | 0 | V60 | 1/0 |
| 5 | 010 | S | 0.293732 | 0.765814 | 0 | T73 | 1/0 |
| 6 | 011 | S | 0.665274 | 0.809562 | 0 | K-86 | 1/0 |
| 7 | 012 | M | 0.199249 | 0.106402 | 1 | NODE-06 | 1/0 |
| 8 | 013 | S | 0.465225 | 0.384094 | 0 | Q99 | 1/0 |
| 9 | 014 | S | 0.661148 | 0.358850 | 0 | N13 | 1/0 |
| 10 | 020 | S | 0.129807 | 0.136539 | 0 | X-26 | 1/0 |
| 11 | 021 | S | 0.208672 | 0.983258 | 0 | R39 | 1/0 |
| 12 | 022 | S | 0.518282 | 0.226431 | 0 | P52 | 1/0 |
| 13 | 023 | S | 0.679769 | 0.494565 | 0 | V-65 | 1/0 |
| 14 | 024 | M | 0.181675 | 0.231679 | 1 | TRACE-17 | 1/0 |
| 15 | 030 | S | 0.005255 | 0.432194 | 0 | T78 | 1/0 |
| 16 | 031 | M | 0.442623 | 0.318550 | 1 | AXIS-28 | 1/0 |
| 17 | 032 | S | 0.280694 | 0.814702 | 0 | K91 | 1/0 |
| 18 | 033 | S | 0.080778 | 0.108952 | 0 | Q-05 | 1/0 |
| 19 | 034 | L | 0.004545 | 0.560869 | 2 | ORIGIN | 1/0 |
| 20 | 040 | S | 0.933891 | 0.879052 | 0 | N18 | 1/0 |
| 21 | 041 | S | 0.694859 | 0.059015 | 0 | X31 | 1/0 |
| 22 | 042 | M | 0.693156 | 0.573959 | 0 | R-44 | 1/0 |
| 23 | 043 | S | 0.552807 | 0.380484 | 0 | P57 | 1/0 |
| 24 | 044 | M | 0.385266 | 0.773983 | 1 | LINK-39 | 1/0 |
| 25 | 100 | M | 0.803512 | 0.456355 | 1 | GRID-50 | 1/0 |
| 26 | 101 | M | 0.558183 | 0.732235 | 1 | NODE-61 | 1/0 |
| 27 | 102 | S | 0.095331 | 0.004886 | 0 | V70 | 1/0 |
| 28 | 103 | S | 0.822633 | 0.134824 | 0 | T-83 | 1/0 |
| 29 | 104 | S | 0.713892 | 0.381164 | 0 | K96 | 1/0 |
| 30 | 110 | L | 0.886383 | 0.757422 | 2 | VECTOR | 1/0 |
| 31 | 111 | L | 0.577465 | 0.017111 | 2 | SIGNAL | 1/0 |
| 32 | 112 | M | 0.381705 | 0.498988 | 1 | TRACE-72 | 1/0 |
| 33 | 113 | S | 0.712711 | 0.357415 | 0 | Q10 | 1/0 |
| 34 | 114 | M | 0.519675 | 0.511110 | 0 | N-23 | 1/0 |
| 35 | 120 | S | 0.159530 | 0.769342 | 0 | X36 | 1/0 |
| 36 | 121 | S | 0.512942 | 0.482331 | 0 | R49 | 1/0 |
| 37 | 122 | L | 0.606001 | 0.884563 | 2 | NEXUS | 1/0 |
| 38 | 123 | S | 0.772198 | 0.841618 | 0 | P-62 | 1/0 |
| 39 | 124 | S | 0.495187 | 0.747916 | 0 | V75 | 1/0 |
| 40 | 130 | L | 0.439821 | 0.243918 | 2 | MATRIX | 1/0 |
| 41 | 131 | S | 0.945169 | 0.350729 | 0 | T88 | 1/0 |
| 42 | 132 | S | 0.013784 | 0.044944 | 0 | K-02 | 1/0 |
| 43 | 133 | S | 0.949653 | 0.378757 | 0 | Q15 | 1/-10 |
| 44 | 134 | S | 0.598342 | 0.984510 | 0 | N28 | 1/0 |
| 45 | 140 | M | 0.205249 | 0.617962 | 1 | AXIS-83 | 1/0 |
| 46 | 141 | M | 0.593250 | 0.418267 | 1 | LINK-94 | 1/0 |
| 47 | 142 | S | 0.713196 | 0.009282 | 0 | X-41 | 1/0 |
| 48 | 143 | M | 0.247011 | 0.680443 | 1 | GRID-08 | 1/0 |
| 49 | 144 | M | 0.532310 | 0.665646 | 1 | NODE-19 | 1/0 |
| 50 | 200 | S | 0.768015 | 0.566188 | 0 | R54 | 1/0 |
| 51 | 201 | S | 0.981289 | 0.303965 | 0 | P67 | 1/0 |
| 52 | 202 | S | 0.316744 | 0.787581 | 0 | V-80 | 1/0 |
| 53 | 203 | M | 0.458013 | 0.747667 | 0 | T93 | 1/0 |
| 54 | 204 | L | 0.404991 | 0.901273 | 2 | GATE | 1/0 |
| 55 | 210 | S | 0.944029 | 0.572105 | 0 | K07 | 1/0 |
| 56 | 211 | M | 0.188040 | 0.072831 | 1 | TRACE-30 | 1/0 |
| 57 | 212 | M | 0.353597 | 0.497615 | 1 | AXIS-41 | -1/0 |
| 58 | 213 | S | 0.024440 | 0.365916 | 0 | Q-20 | 1/0 |
| 59 | 214 | S | 0.719617 | 0.093012 | 0 | N33 | 1/0 |
| 60 | 220 | L | 0.345849 | 0.323625 | 2 | PROTOCOL | 1/0 |
| 61 | 221 | M | 0.852791 | 0.150407 | 1 | LINK-52 | 1/0 |
| 62 | 222 | S | 0.225050 | 0.435425 | 0 | X46 | 1/0 |
| 63 | 223 | S | 0.756101 | 0.949062 | 0 | R-59 | 1/0 |
| 64 | 224 | M | 0.536624 | 0.194152 | 1 | GRID-63 | -1/0 |
| 65 | 230 | S | 0.026568 | 0.583938 | 0 | P72 | 1/0 |
| 66 | 231 | S | 0.030764 | 0.513899 | 0 | V85 | 1/0 |
| 67 | 232 | M | 0.766582 | 0.377090 | 0 | T-98 | 1/0 |
| 68 | 233 | S | 0.511583 | 0.506476 | 0 | K12 | -1/0 |
| 69 | 234 | S | 0.604966 | 0.684696 | 0 | Q25 | 1/0 |
| 70 | 240 | M | 0.175767 | 0.324245 | 1 | NODE-74 | 1/0 |
| 71 | 241 | S | 0.240680 | 0.712885 | 0 | N-38 | 1/0 |
| 72 | 242 | S | 0.796483 | 0.570666 | 0 | X51 | 1/0 |
| 73 | 243 | M | 0.794837 | 0.000493 | 1 | TRACE-85 | 1/0 |
| 74 | 244 | S | 0.960583 | 0.497329 | 0 | R64 | 1/0 |
| 75 | 300 | L | 0.057305 | 0.601672 | 2 | RELAY | 1/0 |
| 76 | 301 | S | 0.692892 | 0.947705 | 0 | P-77 | 1/0 |
| 77 | 302 | S | 0.083308 | 0.993679 | 0 | V90 | 1/0 |
| 78 | 303 | S | 0.158633 | 0.504496 | 0 | T04 | 1/0 |
| 79 | 304 | S | 0.833156 | 0.372781 | 0 | K-17 | 1/0 |
| 80 | 310 | S | 0.316775 | 0.923822 | 0 | Q30 | 1/0 |
| 81 | 311 | M | 0.019128 | 0.269777 | 1 | AXIS-96 | 1/0 |
| 82 | 312 | S | 0.225223 | 0.392867 | 0 | N43 | 1/0 |
| 83 | 313 | S | 0.237483 | 0.643907 | 0 | X-56 | 1/0 |
| 84 | 314 | M | 0.718793 | 0.679150 | 0 | R69 | 1/0 |
| 85 | 320 | S | 0.980366 | 0.055660 | 0 | P82 | 1/0 |
| 86 | 321 | S | 0.894549 | 0.286707 | 0 | V-95 | 1/0 |
| 87 | 322 | S | 0.150256 | 0.960863 | 0 | T09 | 1/0 |
| 88 | 323 | M | 0.508102 | 0.656665 | 1 | LINK-10 | -1/0 |
| 89 | 324 | M | 0.695196 | 0.070568 | 1 | GRID-21 | 1/0 |
| 90 | 330 | M | 0.234568 | 0.330420 | 1 | NODE-32 | 1/0 |
| 91 | 331 | S | 0.498165 | 0.272436 | 0 | K22 | 1/0 |
| 92 | 332 | M | 0.165196 | 0.621612 | 1 | TRACE-43 | 1/0 |
| 93 | 333 | M | 0.576554 | 0.807360 | 0 | Q-35 | 1/0 |
| 94 | 334 | S | 0.040580 | 0.105795 | 0 | N48 | 1/0 |
| 95 | 340 | L | 0.953887 | 0.384699 | 2 | ZENITH | 1/14 |
| 96 | 341 | M | 0.997766 | 0.907503 | 1 | AXIS-54 | 1/0 |
| 97 | 342 | S | 0.566647 | 0.197553 | 0 | X61 | 1/0 |
| 98 | 343 | M | 0.184817 | 0.086988 | 1 | LINK-65 | 1/0 |
| 99 | 344 | M | 0.529029 | 0.354764 | 1 | GRID-76 | 1/0 |
| 100 | 400 | S | 0.437655 | 0.877809 | 0 | R-74 | 1/0 |
| 101 | 401 | M | 0.352393 | 0.668282 | 1 | NODE-87 | 1/0 |
| 102 | 402 | S | 0.014562 | 0.774495 | 0 | P87 | 1/0 |
| 103 | 403 | S | 0.561062 | 0.135445 | 0 | V01 | 1/0 |
| 104 | 404 | S | 0.337962 | 0.261433 | 0 | T-14 | 1/0 |
| 105 | 410 | S | 0.715191 | 0.782253 | 0 | K27 | 1/0 |
| 106 | 411 | S | 0.530767 | 0.021221 | 0 | Q40 | 1/0 |
| 107 | 412 | M | 0.224929 | 0.042189 | 0 | N-53 | 1/0 |
| 108 | 413 | S | 0.760668 | 0.192935 | 0 | X66 | 1/0 |
| 109 | 414 | M | 0.366037 | 0.083083 | 1 | TRACE-01 | 1/0 |
| 110 | 420 | S | 0.133795 | 0.842144 | 0 | R79 | 1/0 |
| 111 | 421 | L | 0.402395 | 0.387888 | 2 | CORE | 1/0 |
| 112 | 422 | S | 0.993373 | 0.277487 | 0 | P-92 | 1/0 |
| 113 | 423 | S | 0.157594 | 0.641641 | 0 | V06 | 1/0 |
| 114 | 424 | S | 0.297696 | 0.296236 | 0 | T19 | 1/0 |
| 115 | 430 | M | 0.041736 | 0.702440 | 1 | AXIS-12 | 1/0 |
| 116 | 431 | S | 0.777809 | 0.293156 | 0 | K-32 | 1/0 |
| 117 | 432 | S | 0.132207 | 0.641926 | 0 | Q45 | 1/0 |
| 118 | 433 | S | 0.662306 | 0.949881 | 0 | N58 | 1/0 |
| 119 | 434 | S | 0.574495 | 0.504178 | 0 | X-71 | 1/0 |
| 120 | 440 | M | 0.816271 | 0.751627 | 1 | LINK-23 | 1/0 |
| 121 | 441 | S | 0.742776 | 0.081368 | 0 | R84 | 1/0 |
| 122 | 442 | M | 0.609209 | 0.053105 | 1 | GRID-34 | 1/0 |
| 123 | 443 | S | 0.565558 | 0.237489 | 0 | P97 | 1/0 |
| 124 | 444 | S | 0.875983 | 0.607755 | 0 | V-11 | 1/0 |

### A.2 Muchii, varianta desktop (231), format `k:a>b`, `*` = `br`

```
0:000>032 1:000>003 2:001>441 3:001>041 4:002>124 5:002>124 6:003>310 7:003>241
8:010>313 9:010>143* 10:011>002 11:011>123 12:012>102 13:012>102 14:013>121 15:013>022
16:014>113 17:014>431 18:020>211 19:020>343 20:021>322 21:021>322 22:022>013 23:022>130
24:023>042 25:023>141 26:024>012 27:024>033 28:030>231* 29:030>231 30:031>022 31:031>224*
32:032>021* 33:032>143 34:033>343 35:033>024 36:034>213 37:034>030* 38:040>004 39:040>004*
40:041>441* 41:041>142 42:042>200 43:042>314 44:043>233 45:043>031* 46:044>124* 47:044>032
48:100>023 49:100>113* 50:101>122* 51:101>144 52:102>343* 53:102>211 54:103>321 55:103>431
56:104>431* 57:104>042 58:110>123* 59:110>123 60:111>411 61:111>224* 62:112>121* 63:112>233
64:113>100 65:113>304 66:114>141* 67:114>121 68:120>423* 69:120>332 70:121>013 71:121>434
72:122>333 73:122>134 74:123>004* 75:123>314* 76:124>323 77:124>203* 78:130>342* 79:130>404
80:131>304 81:131>321 82:132>334* 83:133>304* 84:133>321* 85:134>002 86:140>010 87:140>143
88:141>014* 89:141>331 90:142>413* 91:142>441 92:143>241 93:143>241* 94:144>124 95:144>233
96:200>314* 97:200>440 98:201>133* 99:201>422 100:202>204* 101:202>044 102:203>101 103:203>204
104:204>400 105:204>400 106:210>244 107:210>244 108:211>024 109:211>412 110:213>311* 111:214>142
112:214>324 113:220>130 114:220>031 115:221>321 116:221>321 117:222>313 118:222>312 119:223>433*
120:224>111 121:224>342 122:230>030* 123:230>034* 124:231>034* 125:231>300* 126:232>023 127:232>242
128:233>013 129:233>434* 130:234>410 131:234>333 132:240>312 133:240>024 134:241>032 135:241>423*
136:242>023* 137:242>444 138:243>103 139:243>103 140:244>210* 141:244>201 142:300>230 143:300>423*
144:301>223* 145:302>322* 146:302>322 147:303>332 148:303>332 149:304>133 150:304>340 151:310>000
152:310>204 153:311>213 154:311>030 155:312>220 156:312>222 157:313>332 158:313>202 159:314>123
160:314>023* 161:321>422 162:321>422* 163:322>302 164:322>003* 165:323>124 166:323>124 167:324>111
168:324>243* 169:330>404* 170:331>224 171:331>031* 172:332>241* 173:332>313* 174:333>323* 175:333>124*
176:334>033* 177:334>033 178:340>244 179:340>422* 180:341>040* 181:341>040 182:342>022 183:343>024
184:343>020* 185:344>331* 186:344>141* 187:400>310* 188:400>310 189:401>032* 190:401>203* 191:402>430
192:402>420* 193:403>022 194:403>224 195:404>421* 196:410>122 197:410>042 198:411>442 199:411>022
200:412>020 201:413>142* 202:413>441 203:420>430* 204:420>120 205:421>121 206:421>121 207:422>133
208:422>340 209:423>140 210:423>332 211:424>330 212:424>024* 213:430>300 214:430>231* 215:431>304*
216:431>014 217:432>231* 218:432>332 219:433>410 220:433>122* 221:434>121* 222:434>121 223:440>242
224:441>142 225:442>142* 226:442>411 227:443>014 228:443>141 229:444>100 230:444>110
```

### A.3 Muchii, varianta NARROW (248)

```
0:000>032 1:000>400 2:001>142* 3:001>224* 4:002>433 5:002>124 6:003>332 7:003>313
8:004>410 9:004>223 10:010>310 11:010>143* 12:011>433* 13:011>234 14:012>334 15:012>132
16:013>421* 17:013>014* 18:014>232* 19:014>013 20:020>024 21:020>424* 22:021>010 23:021>143*
24:022>114 25:022>233 26:023>100 27:023>113 28:024>312 29:024>311 30:030>230 31:030>231
32:031>344 33:031>414 34:032>423 35:032>420 36:033>102 37:033>311 38:034>432 39:034>430
40:040>440 41:040>223 42:041>001* 43:041>142 44:042>431 45:042>444 46:043>130 47:043>141*
48:044>310* 49:044>101 50:100>413 51:100>221* 52:101>301 53:101>042 54:102>132 55:102>012
56:103>142 57:103>214* 58:104>242* 59:104>141 60:110>410* 61:110>341* 62:111>224* 63:111>001
64:112>143 65:112>222 66:113>232 67:113>103* 68:114>331 69:114>323* 70:120>230 71:120>322
72:121>323* 73:121>342 74:122>234 75:122>333 76:123>134* 77:123>444 78:124>233 79:124>101*
80:130>331 81:130>344 82:131>444* 83:131>340 84:132>033* 85:132>311 86:133>304* 87:133>232
88:134>124 89:134>333 90:140>032 91:140>202 92:141>434 93:141>014 94:142>041* 95:142>041*
96:143>312 97:143>021 98:144>204 99:144>203 100:200>234* 101:200>042 102:201>422 103:201>321
104:202>010 105:202>423* 106:203>204 107:203>121 108:204>333 109:204>400 110:210>304 111:210>131*
112:211>414* 113:211>012* 114:212>140 115:212>202 116:213>034* 117:213>240 118:214>232 119:214>221
120:220>212 121:220>240 122:221>413 123:221>441* 124:222>421 125:222>240 126:223>433* 127:223>440
128:224>121 129:224>233* 130:230>423* 131:230>300 132:231>402 133:231>332 134:232>221 135:232>340
136:233>013 137:233>014 138:234>114 139:234>134 140:240>404 141:240>024 142:241>202 143:241>401
144:242>100* 145:242>340 146:243>142* 147:243>324 148:244>201 149:244>110 150:300>030 151:300>120
152:301>002 153:301>410* 154:302>120* 155:302>322* 156:303>034 157:303>034 158:304>131 159:304>444
160:310>241 161:310>420 162:311>102 163:311>034* 164:312>024 165:312>424 166:313>241* 167:313>420
168:314>200 169:314>110 170:320>422 171:321>422 172:321>340 173:322>010 174:322>021 175:323>043*
176:323>400 177:324>104* 178:324>221* 179:330>024 180:330>412 181:331>233* 182:331>434* 183:332>202*
184:332>034 185:333>433 186:333>410 187:334>012 188:334>024 189:340>210* 190:340>131 191:341>040*
192:342>113* 193:342>141 194:343>211 195:343>024* 196:344>130 197:344>113 198:400>401* 199:400>144
200:401>400* 201:401>400* 202:402>302 203:402>432 204:403>111 205:403>130 206:404>012 207:404>330
208:410>242 209:410>234* 210:411>111* 211:411>224 212:412>240* 213:412>334 214:413>441* 215:413>321
216:414>343* 217:414>421 218:420>313* 219:420>310 220:421>414 221:421>013 222:422>103 223:422>221
224:423>241* 225:423>300* 226:424>414* 227:424>012 228:430>231 229:430>303* 230:431>321 231:431>023
232:432>120 233:432>241* 234:433>002 235:433>002* 236:434>203* 237:434>013 238:440>301 239:440>410
240:441>103 241:441>104 242:442>443 243:442>342 244:443>214 245:443>421 246:444>210 247:444>131*
```

### A.4 Calea aurie (31 de puncte, px în scena 1280×800)

Landscape:
```
0*:(560,190) 1:(561,224.333) 2:(554,251.667) 3*:(560,290)
4:(554,351.667) 5:(555,419.333) 6*:(560,490) 7:(612,458.667)
8:(656,420.333) 9*:(710,390) 10:(705,452.667) 11:(707,521.333)
12*:(710,590) 13:(763,459.667) 14:(808,322.333) 15*:(860,190)
16:(856,253.667) 17:(859,323.333) 18*:(860,390) 19:(914,360.667)
20:(960,324.333) 21*:(1010,290) 22:(1007,388) 23:(1011,492)
24*:(1010,590) 25:(1065,461.667) 26:(1112,326.333) 27*:(1160,190)
28:(1158,222.333) 29:(1163,260.667) 30*:(1160,290)
```
Portret:
```
0*:(432,232) 1:(433,267.667) 2:(426,296.333) 3*:(432,336)
4:(426,400.333) 5:(427,470.667) 6*:(432,544) 7:(468.667,511.333)
8:(497.333,471.667) 9*:(536,440) 10:(531,505.333) 11:(533,576.667)
12*:(536,648) 13:(573.667,512.333) 14:(603.333,369.667) 15*:(640,232)
16:(636,298.333) 17:(639,370.667) 18*:(640,440) 19:(678.667,409.333)
20:(709.333,371.667) 21*:(744,336) 22:(741,438) 23:(745,546)
24*:(744,648) 25:(783.667,514.333) 26:(815.333,373.667) 27*:(848,232)
28:(846,265.667) 29:(851,305.333) 30*:(848,336)
```

## Anexa B — Scriptul de extragere

Rulare: `node extract.js js/main.js` din directorul repo-ului, cu un director `out/` lângă script. Nu modifică repo-ul.

```js
// Baseline extractor: runs the REAL js/main.js (unmodified file, read-only) inside a fake DOM.
// Only an in-memory copy gets a tail hook that exposes internals. Nothing is written to the repo.
const fs=require('fs'),vm=require('vm'),crypto=require('crypto');
const SRC=process.argv[2];
let code=fs.readFileSync(SRC,'utf8');
const tail=code.lastIndexOf('})();');
if(tail<0)throw new Error('IIFE tail not found');
code=code.slice(0,tail)+`globalThis.__X={BN:BN,BE:BE,BLK:function(){return BLK},TR:TR,NS:NS,D:D,B:B,MG:MG,LI:LI,ADJ:ADJ,
 pts:function(){return pts},si:function(){return si},PORT:function(){return PORT},NARROW:NARROW,reduce:function(){return reduce},
 CW:function(){return CW},CH:function(){return CH},VX:function(){return VX},tiers:tiers,namedCount:namedCount,step:function(n){render(n)}};`+code.slice(tail);

function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function run(cfg){
  const rafQ=[];let nowMs=1000;
  const ctx=new Proxy(function(){},{get(t,p){if(p==='measureText')return()=>({width:10});return function(){return ctx}},set(){return true},apply(){return ctx}});
  const els={};
  function el(id){
    return {id,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},textContent:'',innerHTML:'',value:'',children:[],
      width:cfg.w,height:cfg.h,clientWidth:cfg.w,clientHeight:cfg.h,offsetWidth:cfg.w,
      appendChild(c){return c},addEventListener(){},getContext(){return ctx},getBoundingClientRect(){return{width:100,height:20,left:0,top:0}},
      querySelector(){return el('q')},querySelectorAll(){return[]},onclick:null,setAttribute(){},removeAttribute(){}};
  }
  const doc={getElementById(id){return els[id]||(els[id]=el(id))},createElement(t){return el(t)},querySelector(s){return el(s)},querySelectorAll(){return[]},
    documentElement:{scrollHeight:3000},fonts:{load(){return Promise.resolve([])}},hidden:false,addEventListener(){},
    createRange(){return{selectNodeContents(){},getBoundingClientRect(){return{width:100}}}}};
  const sb={document:doc,innerWidth:cfg.w,innerHeight:cfg.h,devicePixelRatio:cfg.dpr||1,scrollY:0,
    matchMedia(){return{matches:!!cfg.reduce,addEventListener(){}}},
    performance:{now(){return nowMs},getEntriesByType(){return[]}},
    requestAnimationFrame(f){rafQ.push(f);return rafQ.length},cancelAnimationFrame(){},
    setTimeout(){return 1},clearTimeout(){},setInterval(){return 1},location:{protocol:'http:',origin:'x',href:''},navigator:{},
    addEventListener(){},Promise,URL,Math:Object.create(Math),console};
  sb.window=sb;
  vm.createContext(sb);
  sb.Math.random=mulberry(cfg.seed||12345); // simulation PRNG for Math.random only (real file uses Math.random for traffic/blocks)
  vm.runInContext(code,sb,{filename:'main.js'});
  const X=sb.__X;
  return {X,sb,rafQ,setNow(v){nowMs=v}};
}

function sha(o){return crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex')}
const r4=v=>Math.round(v*1e6)/1e6;

function topo(X){
  const nodes=X.BN.map((n,i)=>({i,id:n.id,grp:n.grp,tier:n.tier,nx:r4(n.nx),ny:r4(n.ny),a1:r4(n.a1),a2:r4(n.a2),p1:r4(n.p1),p2:r4(n.p2),r:n.r,br:r4(n.br),lv:n.lv,lb:n.lb,sd:n.sd,oy:n.oy,tx:n.tx}));
  const edges=X.BE.map(e=>({k:e.k,a:e.a,b:e.b,br:e.br,fl:e.fl,pd:r4(e.pd),ph:r4(e.ph),len0:r4(e.len0)}));
  return{nodes,edges};
}

const cfgs=[
 {name:'desktop_1440x900',w:1440,h:900},
 {name:'desktop_1920x1080',w:1920,h:1080},
 {name:'narrow_landscape_800x600',w:800,h:600},
 {name:'mobile_portrait_390x664',w:390,h:664,dpr:3}
];
const summary={};
for(const c of cfgs){
  const {X,sb,rafQ,setNow}=run(c);
  const T=topo(X);
  const ids=new Set(T.nodes.map(n=>n.id));
  const tierC=[0,0,0],grpC=[0,0,0,0,0];
  T.nodes.forEach(n=>{tierC[n.tier]++;grpC[n.grp]++});
  const deg=X.ADJ.map(a=>a.length);
  const lvC=[0,0,0],lvVis=[0,0,0];
  T.nodes.forEach(n=>{lvC[n.lv]++;if(n.sd)lvVis[n.lv]++});
  const dup=new Set(),dupSet=new Set();
  T.edges.forEach(e=>{const key=Math.min(e.a,e.b)+'-'+Math.max(e.a,e.b);if(dup.has(key))dupSet.add(key);dup.add(key)});
  const selfLoops=T.edges.filter(e=>e.a===e.b).length;
  const gold={
    anchors:X.D.map((p,i)=>({i,col:p[0],row:p[1],bitOnes:true})),
    ones:X.B.join('').split('').filter(ch=>ch==='1').length,
    ptsCount:X.pts().length,si:X.si(),port:X.PORT(),
    pts:X.pts().map(p=>[r4(p[0]),r4(p[1])]),MG:X.MG
  };
  // simulation, reduce=false, 120 s @60fps, with seeded Math.random substitute
  let sim=null;
  if(!c.reduce){
    const frames=7200,dt=1000/60;let now=1000;
    // consume the initial rAF registered by startLoop
    let maxBk=0,minBkLate=99,maxBLK=0,bkAt={},maxRv=0;const tl=[];
    for(let f=0;f<frames;f++){
      const cb=rafQ.shift();if(!cb)break;
      now+=dt;setNow(now);cb(now);
      const bk=X.BE.reduce((s,e)=>s+(e.bk?1:0),0);
      const tsec=(now-1000)/1000;
      if(bk>maxBk)maxBk=bk;
      if(tsec>40&&bk<minBkLate)minBkLate=bk;
      if(X.BLK().length>maxBLK)maxBLK=X.BLK().length;
      if(f%60===0&&tsec<=12||f%600===0)tl.push([Math.round(tsec*10)/10,bk,X.BLK().length]);
    }
    let sumOc=0;X.BE.forEach(e=>sumOc+=e.oc);
    let inEdge=0,atNode=0;for(let i=0;i<X.NS;i++){if(X.TR.e[i]>=0)inEdge++;else atNode++}
    sim={frames:7200,seconds:120,maxBlockedEdges:maxBk,minBlockedAfter40s:minBkLate,maxBLKEntries:maxBLK,timeline:tl,
      signals:X.NS,signalsOnEdges:inEdge,signalsWaitingAtNode:atNode,sumEdgeOccupancy:sumOc,reversals:X.TR.rv,rerouted:X.TR.rr,
      maxEdgeOccupancy:Math.max(...X.BE.map(e=>e.oc)),totalTraversals:X.BE.reduce((s,e)=>s+e.tc,0)};
  }
  summary[c.name]={cfg:c,NARROW:X.NARROW,PORT:X.PORT(),nodes:T.nodes.length,edges:T.edges.length,uniqueIds:ids.size,
    idFirst:T.nodes[0].id,idLast:T.nodes[T.nodes.length-1].id,tierCounts:{small:tierC[0],medium:tierC[1],large:tierC[2]},groupCounts:grpC,
    degree:{min:Math.min(...deg),max:Math.max(...deg),isolated:deg.filter(d=>d===0).length,mean:r4(deg.reduce((a,b)=>a+b,0)/deg.length)},
    duplicateUndirectedPairs:dupSet.size,selfLoops,edgesBr:T.edges.filter(e=>e.br).length,edgesFl:T.edges.filter(e=>e.fl).length,
    labels:{perLevel:{lv0:lvC[0],lv1:lvC[1],lv2:lvC[2]},visiblePlaced:{lv0:lvVis[0],lv1:lvVis[1],lv2:lvVis[2]}},
    txNonEmpty:T.nodes.filter(n=>n.tx).length,namedCount:X.namedCount,
    sha256:{nodes:sha(T.nodes),edges:sha(T.edges),both:sha(T)},gold,sim};
  fs.writeFileSync(`/home/claude/baseline/out/topology_${c.name}.json`,JSON.stringify(T));
}
// reduce-motion runs
for(const c of [{name:'reduce_1440x900',w:1440,h:900,reduce:true},{name:'reduce_390x664',w:390,h:664,dpr:3,reduce:true}]){
  const {X}=run(c);
  summary[c.name]={cfg:c,edges:X.BE.length,blockedStatic:X.BE.filter(e=>e.bk).length,BLK:X.BLK().length,TRactive:X.TR.rv};
}
fs.writeFileSync('/home/claude/baseline/out/summary.json',JSON.stringify(summary,null,1));
console.log(JSON.stringify(Object.fromEntries(Object.entries(summary).map(([k,v])=>[k,{nodes:v.nodes,edges:v.edges,NARROW:v.NARROW,PORT:v.PORT}])),null,1));

```
