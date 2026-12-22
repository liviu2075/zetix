# Decizii și lucruri de păstrat

Document viu. Se actualizează în același commit cu schimbarea.

## Stare

Pornit de la zetix_v18 (aprobat), apoi v19–v24 în sesiuni separate. Ultima versiune din fișiere separate: **v24** (sigla nouă, mobil). De aici înainte versiunile sunt commit-uri.

Actualizare: domeniul canonic este exclusiv `https://zetix.dev` (fișierul `CNAME` cu vechiul domeniu, rămas de la GitHub Pages, a fost eliminat). Adresa publică unică de contact este `hello@zetix.dev`. Fonturile sunt auto-găzduite în `assets/fonts/` (@font-face în `css/styles.css`), fără dependențe Google Fonts.

## Pagina, de sus în jos

1. **Hero** (scenă fixă 1280×800 în landscape, scenă separată pentru portret, scalată să încapă).
2. **What we do**: Websites, Apps, Everything behind them.
3. **Five steps**: Z Listen, E Design, T Build, I Prove, X Send. Fiecare literă are coloana ei de pătrate din siglă.
4. **Proof** („Don't take our word. Inspect the work.”): măsurători reale citite din browser (navigation/resource timing) și, distinct, valori ale scenei simulate („simulated scene nodes”, „hero scene state”) etichetate explicit ca animație generată, nu infrastructură reală. Valorile în auriu, inclusiv progresul „scrolled %”. Butoane de test care rulează măsurători reale în tab și scriu rezultatul sub ele (reîmprospătare citiri, inspectarea rețelei simulate, cereri third-party, fonturi locale). Fără afirmații despre numărul de fișiere și fără statistici inventate. Ce numără fiecare celulă este descris în comentariul din `js/main.js` și în nota din pagină. Link text discret către repository.
5. **Verify**: SecurityHeaders, SSL Labs, PageSpeed, MDN Observatory. Destinația finală este direct în `href` în HTML (funcționează și fără JavaScript).
6. **Brief**: formular care deschide un draft de email (mailto) sau copiază textul. Două câmpuri: „What needs to exist” și „When, and anything we should know” (câmpul „Who sent you” a fost eliminat). Logica este în `js/brief.js`, separat de grafică.

## Hero: flux și gusturi stabilite

- Cubul auriu singur, deasupra textului „Internet is complicated.”.
- Click: cubul se sparge în 25, apare „You get the simple part.”; cuburile se strâng în constelația aurie; începe graficul, apare „We carry the complexity.”; un fulger auriu unește punctele.
- Fără sfoară, fără săritură a cubului, fără dublare la click. La revenire cubul e deja la loc.
- Fade lung (2,4 s) pentru ambele texte. „We carry the complexity.” are exact lățimea lui „You get the simple part.”.
- Fundalul: constelația albastră (internetul); aproximativ un sfert dintre rute cedează pe rând (gol + X roșu stins). Graficul auriu nu are defecte.
- **Fără sunet.** Note, hum, sabie, clinchet: toate respinse.
- După click, sus în stânga apare un pătrat cu sigla (înlocuiește vechiul „zetix” text). Click pe el = înapoi la început.
- Respectă `prefers-reduced-motion`.

## Cubul de navigare

- Sus în dreapta, **este sigla**. Cinci coloane = cele cinci pagini (What, Steps, Proof, Verify, Brief) — la Proof eticheta este „Proof”, nu „Live proof”.
- **Excepție: hero.** Cât timp hero-ul e pe ecran, cubul e ascuns.
- Click pe o coloană duce la pagina ei.

## Sigla

- Grilă 5×5: pătrat plin = bit 1, contur = bit 0; în ultima celulă goală a fiecărei coloane stă litera (z e t i x).
- Coloane: Z 11010, E 00101, T 10100, I 01001, X 11000.
- Auriu: `#E3B341`. Contur celule goale: `#2a332e`. Fundal închis: `#0b0d0c`.
- Fișiere: `assets/favicon.svg` (cu fundal), `assets/logo.svg` (transparent), `assets/apple-touch-icon.png`.

## Conținut

- Fără portofoliu afișat și fără secțiunea „No portfolio” (scoasă la cerere).
- Text în engleză, scurt, direct, fără exagerări. Nu se inventează clienți, prețuri sau termene.
- Promisiuni din text de confirmat: „We answer every brief, and if we are not the right people for it, we say so.”

## Mobil

- Portret: constelație mai strânsă, etichete Listen…Send mari, titlul centrat sus; logica e în `js/main.js` (`setMode`, `layout`).
- Rețeaua de fundal: exact 125 de noduri (5×5×5), identificate cu cele 125 de valori base-5 de la `000` la `444` (prima cifră = grupa, 5 grupe × 25), generate determinist din același PRNG cu seed; ierarhie de dimensiuni 77 mici / 38 medii / 10 ancore, doar 6 noduri cu etichetă vizibilă. Pe ecrane mici se păstrează DPR maxim 1,5, halo redesenat la fiecare al doilea cadru, câmpuri de 16 px (fără zoom pe iOS).
- Rețeaua de fundal este desenată într-un spațiu virtual fix 1920×1080 (+260 px de înfășurare verticală): ecranul doar o decupează (centrat pe orizontală), nu o întinde. Pe ecrane mai mari decât 1920×1080 aceeași rețea se repetă la aceeași scară.
- Identitatea nodurilor (aceleași 125 de noduri, geometrie neschimbată): 10 etichete primare (CORE, ORIGIN, VECTOR, SIGNAL, NEXUS, MATRIX, GATE, PROTOCOL, RELAY, ZENITH) pe ancorele mari, 30 secundare de forma FAMILIE-NN (NODE, TRACE, AXIS, LINK, GRID) pe nodurile medii, 85 micro (N-08, X21, R34…) pe restul. Tabel static în `js/main.js`, desenate pe canvas-ul existent, fără DOM nou. Pe ecrane înguste (`NARROW`) se ascund etichetele micro. Atribuirea nu consumă PRNG-ul cu seed.
- Secțiunile (`main`) nu mai au voal întunecat peste fundal: rețeaua albastră are aceeași luminozitate în hero și pe pagini. Cardurile își păstrează panoul propriu.
- Trafic în rețea: 160 de semnale independente circulă de la nod la nod pe conexiunile existente (231 pe desktop, 248 pe ecrane înguste), aleg conexiunea următoare la fiecare nod în funcție de încărcare, fără rute prestabilite și fără întoarcere imediată. Maximum 9 conexiuni blocate simultan (5 la început, eșalonate, apoi apar și expiră dinamic), fiecare cu un X roșu mare pe mijlocul conexiunii; blocajul este o barieră reală: semnalele se opresc înaintea X-ului, se întorc la nodul de unde au venit și își caută altă cale. Cu `prefers-reduced-motion`: fără trafic, 5 X-uri statice. Codul nu atinge PRNG-ul cu seed (traficul folosește `Math.random`).
- Verificat în browser headless la 390×664 și 1440×900; **neverificat pe telefon real**.

## Faza 1: încredere, Proof, accesibilitate

- FPS: media pe ultimele 5 s calculată din intervalele reale dintre cadre (cadre / timp scurs), plus cel mai lent cadru și câte au depășit 50 ms. Intervalul `dt` al simulării rămâne limitat la 50 ms, dar nu mai e folosit la măsurare. Fereastra se golește la fiecare `startLoop`.
- Date transferate: `transferSize` (cu headere) separat de `encodedBodySize` (corpul comprimat). Fișierele servite din cache (transfer 0, corp > 0) și intrările fără nicio valoare sunt numărate separat, nu amestecate în total.
- Eticheta „first contentful paint” (valoarea citită era deja FCP; eticheta spunea „first paint”). Dacă browserul nu raportează FCP, celula spune „not reported”.
- „Resources loaded” = intrările Resource Timing, fără documentul HTML. Cererile blocate de browser sau de extensii pot lipsi.
- Reduced motion: celula spune „on / off / unknown”, iar butonul „Inspect simulated network” spune 0 semnale în mișcare cu mișcare redusă (traficul este oprit) și etichetează rețeaua drept simulare generată, nu infrastructură reală.
- Testul fonturilor este doar de citire: citește `document.fonts` și intrările Resource Timing, nu cere nimic singur. Numește fișierele eșuate.
- „Refresh readings” doar reîmprospătează citirile; nu pretinde că reia navigarea. Dom ready, load și FCP aparțin încărcării inițiale.
- Controlul Back (`#bk`) este `visibility:hidden` cât timp nu e activ (nu mai e oprire Tab). Focusul trece pe `#bk` la deschiderea scenei și revine pe `#hit` la Back.
- Brief: câmpul obligatoriu nu acceptă doar spații; câmpurile nu sunt golite niciodată. Clipboard refuzat sau lipsă: textul apare selectat într-un câmp doar-citire. Mesajul după mailto nu spune „trimis”. Un mailto prea lung (peste ~1900 de caractere) nu se încearcă; se oferă copierea manuală.
- Adresa de contact este învelită în `<!--email_off-->` ca Cloudflare să nu o transforme în „[email protected]” (care cere JavaScript). De verificat după publicare cu `curl`.
- `form-action 'none'` din CSP rămâne: draftul de email se deschide printr-un `<a href="mailto:…">` creat de script, nu prin trimiterea formularului.

## Faza 4: controlul mișcării, ținte și verificări

- `prefers-reduced-motion` complet: se respectă la încărcare și la schimbarea preferinței sistemului în timpul vizitei. Fără o alegere explicită, pagina urmează sistemul; după ce vizitatorul apasă butonul, alegerea lui rămâne peste schimbările sistemului doar pentru vizita curentă (nu se salvează). `html[data-motion="paused|running"]` conduce CSS-ul: fără tranziții/animații și fără scroll lin în pauză/reduced.
- Butonul `#motion-toggle` e vizibil doar cu JavaScript (`hidden` în HTML, dezvăluit la inițializare), `type="button"`, cu text „Pause motion” / „Resume motion” și țintă de minim 44px. Stă jos-dreapta; în hero pe landscape scund urcă sus-dreapta, iar după hero se mută jos-dreapta când apare cubul. Nu ascunde conținutul și nu blochează navigarea. Sub 460px indiciul de scroll se mută în stânga, iar footer-ul rezervă spațiu pentru buton.
- Pauza în timpul tranziției de 2,2s duce scena live în starea completă (etichete la opacitate 1, clasele `live/map/go/nodes`, Back activ și focalizat) și o îngheață; reluarea repornește bucla fără a ascunde conținutul. La încărcarea cu reduced motion: fără buclă, trafic sau timer de telemetrie, un singur cadru static cu 5 conexiuni blocate și X-uri statice; butonul de numărare spune 0 semnale în mișcare.
- Telemetria arată FPS „static” în pauză/reduced; subtextele disting „animation and traffic are off” (sistem reduced), „motion paused…” (pauză explicită) și „full animation (resumed by you)” (reluare explicită sub reduced). Se actualizează imediat și când preferința sistemului se schimbă sub o alegere explicită.
- Formularul Brief are `novalidate` și validare proprie în `js/brief.js`: câmpul obligatoriu respinge doar spații, păstrează valorile, marchează `aria-invalid` și readuce focusul; brief-ul prea lung pentru mailto (~1900 caractere) nu încearcă trimiterea, ci arată textul manual selectat și focalizat; clipboard reușit/refuzat/lipsă au mesaje distincte, iar succesul mailto spune că se deschide un draft și nimic nu a fost trimis. Textul manual se reîmprospătează la editare.
- Cubul de navigare: toate cele 14 celule `rect.o` din SVG au 22×22; în Phase 1 cubul a fost mărit la 136px (aceeași grilă 5×5, aceeași identitate vizuală), astfel încât fiecare dintre cele 5 coloane `.nv-c` are 24.7px lățime CSS, peste minimul de 24×24, cu înălțime peste 44px. Prima și ultima coloană păstrează extensia de 14px în lateral. Sunt acoperite de etichete `aria-label` clare și `aria-current="location"`. Cele cinci coloane corespund în ordine celor cinci secțiuni principale (`#what`, `#steps`, `#proof`, `#verify`, `#brief`); indicatorul activ folosește un prag de 25%, activează `#brief` la capătul paginii pe ecrane înalte, revine la prima secțiune după hero pe landscape scund și păstrează coloana apăsată activă până la o interacțiune reală de scroll/tastatură sau resize.
- `scroll-padding-bottom:120px` ține controalele focalizate de la tastatură deasupra butonului fix de mișcare. Butonul fix poate acoperi tranzitoriu text neinteractiv la unele poziții de scroll și conținut interactiv care nu este focalizat, dar nu acoperă țintele din hero/nav și nu ascunde permanent conținut; țintele focalizate rămân libere.
- Contrast verificat din stilurile calculate: text 17.86:1, muted 12.72:1, dim 9.52:1, auriu 10.04:1, stub 5.26:1, succes 7.82:1, eroare 8.73:1, placeholder 7.00:1, text pe buton auriu 18.81:1. Focus auriu vizibil de 2px pe linkuri, butoane și câmpuri. Ordinea Tab: buton mișcare → „Open zetix” → scroll cue; Back și linkurile din nav ascunse sunt sărite; focusul pe coloana din nav arată eticheta și setează `aria-current`. Un singur `h1`, nume accesibile pe toate controalele, regiuni `aria-live="polite"`, canvas decorativ `aria-hidden`.
- Verificat automat: `node tests/run-tests.js` (79), `node tests/run-phase3-tests.js` (95), `node tests/run-phase4-tests.js` (50) și `tests/measure-phase4-browser.py` (109, Chromium headless) — toate trec. Matrice viewport: 320×568, 360×640, 390×664, 430×740, 768×1024, 1024×768, 1440×900 și landscape 568×320, 640×360, 844×390, 720×450, 1024×500, 512×384; fără scroll orizontal, depășiri, suprapuneri între butonul de mișcare și controalele hero/nav sau ținte invalide. Zoom 200% verificat prin echivalență de layout (viewport CSS înjumătățit cu DPR 2: 1280×720→640×360, 1024×768→512×384, 1440×900→720×450), nu prin zoom nativ în browser.
- Neverificat: telefon/tabletă fizică, cititor de ecran real, Firefox (binarul Playwright lipsește), înțelegerea de către vizitatori a faptului că hero-ul se poate activa. `#hit` este buton real de 120×120 cu numele „Open zetix”, focalizabil și activabil cu Enter/Space, dar comprehensiunea umană rămâne de testat; ritmul hero-ului nu a fost schimbat fără dovezi.

## Faza 5: securitate, documentație și release

### Arhitectura confirmată (2026-12-22)

- Repository `https://github.com/liviu2075/zetix`, branch `main`. Remote-ul nu se modifică fără confirmare explicită.
- Hosting real: **Cloudflare Pages**, proiectul `zetix` (`https://zetix.pages.dev` servește același conținut ca `https://zetix.dev`). GitHub Pages nu este configurat (API 404; `liviu2075.github.io/zetix/` 404) și nu există workflow-uri GitHub Actions.
- DNS în Cloudflare (`javier.ns.cloudflare.com`, `kinsley.ns.cloudflare.com`), apex și `www` proxied către IP-uri anycast Cloudflare. CDN/proxy: Cloudflare.
- `_headers` este aplicat efectiv de Cloudflare Pages: `zetix.pages.dev` întoarce identic CSP, HSTS, XFO și Permissions-Policy din fișier, inclusiv pe CSS, fonturi și 404. `X-Content-Type-Options` și `Referrer-Policy` sunt acum scrise și în `_headers` (înainte veneau din default-urile Pages).
- Obfuscarea email-ului din zona Cloudflare respectă `<!--email_off-->` pe `zetix.dev`: comentariile sunt eliminate din răspuns, adresa rămâne text simplu. Pe `zetix.pages.dev` comentariile rămân.
- `www.zetix.dev` răspunde 200 (fără redirect); HTTP → HTTPS face 301 la marginea Cloudflare. Nu există `_redirects`.
- 404: `404.html` cu status 404 și `no-store`. Hash-ul SHA-256 din CSP corespunde exact blocului `<style>` din `404.html`; orice modificare a acelui stil cere recalcularea hash-ului.
- Cache: HTML `public, max-age=0, must-revalidate` (edge `DYNAMIC`); pe `zetix.dev` CSS/fonturile primesc `public, max-age=14400, must-revalidate` de la CDN, pe `zetix.pages.dev` `max-age=0, must-revalidate`. Fără nume cu hash, deci nu se mărește TTL-ul.
- Trigger deployment: push pe `main` prin integrarea Git Cloudflare Pages (fără build command, output `/`), dedus din conținutul identic cu `main` și absența GitHub Pages/Actions. Confirmarea exactă a setărilor rămâne de făcut în dashboard-ul Cloudflare (necesită acces manual).

### Approved invariants

- Fără build step, fără backend aplicațional, fără baze de date, fără dependențe externe la runtime; pagina merge și deschisă local, și servită ca fișiere statice.
- Fără audio, fără analytics, fără trackere, fără cereri third-party; fără cookie-uri setate de pagină și fără storage din JS.
- `js/main.js` rămâne un singur fișier (nu se fragmentează în module) ca preview-ul local fără build să funcționeze; `js/brief.js` rămâne separat pentru ca formularul să funcționeze chiar dacă grafica eșuează.
- Generatorul determinist al rețelei (125 noduri, PRNG `rnd(5)`, ordinea apelurilor `R()`) rămâne neschimbat; `Math.random` este folosit doar pentru trafic/blocaje și NU se elimină apelurile care influențează secvența generării.
- CSP nu blochează fonturile locale, SVG-urile, CSS-ul, JavaScript-ul propriu sau comportamentul de contact (mailto prin link creat de script, clipboard, fallback manual). `connect-src 'none'` și `form-action 'none'` rămân.
- Brief-ul este pregătit în browser și nu este trimis către un server zetix; formularea publică spune explicit că draftul se deschide în aplicația de email și utilizatorul îl trimite de acolo.
- Fără date structurate inventate (fără ratinguri, recenzii, locații, premii, testimoniale); sitemap-ul conține doar pagina rădăcină, fără ancore.
- Accesibilitatea și controlul mișcării din Fazele 1–4 rămân valide (reduced motion, Pause/Resume, focus, contrast).
- Nu se publică automat și nu se modifică remote-ul (push, descriere repo, homepage) fără verificare finală explicită.

### Current implementation

- `_headers`: CSP cu hash pentru 404, HSTS max-age=31536000, X-Frame-Options DENY, Permissions-Policy, X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin. `frame-ancestors 'none'` în CSP + XFO acoperă frame restrictions.
- `index.html`: texte Proof/Brief/footer corectate — host static fără server aplicațional, brief pregătit în browser și netrimis la serverul zetix, footer „no cookies set by this page · no trackers · no analytics · no application backend”. Meta: title, description, canonical `https://zetix.dev/`, OG/Twitter, JSON-LD Organization + WebSite (doar câmpuri reale: nume, URL, descriere, email, sameAs GitHub). Fără `og:image` pentru că nu există imaginea.
- `llms.txt`: actualizat cu arhitectura statică (Cloudflare Pages, fără backend aplicațional), formularea despre cookies/trackers/analytics și sursa GitHub.
- `README.md`: arhitectura reală de deployment, proprietarul antetelor, cache, DNS, redirecturi, 404, trigger și ce rămâne de confirmat în dashboard.
- `assets/PROVENANCE.md` + `assets/fonts/OFL-*.txt`: proveniența și licențele (Space Grotesk și JetBrains Mono, SIL OFL 1.1; sigla/iconițele proprii).
- `robots.txt` + `sitemap.xml`: o singură URL canonică; `BingSiteAuth.xml` păstrat.
- Curățenie: eliminat fișierul neversionat accidental `.txt sitemap.xml` (output de paginare, fără referințe). Nu s-a șters cod din `js/main.js`: `qpt` este folosit de teste, iar `blockMark` este expus de `tests/harness.js`; niciun apel `R()`/`Math.random` nu a fost atins.
- Verificări automate: `run-tests.js` 79, `run-phase3-tests.js` 95, `run-phase4-tests.js` 50, `measure-phase4-browser.py` 109 — toate trec. Fixture-ul topologic curent coincide cu `tests/fixtures/topology-before.json` pe desktop și narrow (hash noduri/muchii identic). Verificat producția: antete, MIME (`text/html`, `text/css`, `application/javascript`, `font/woff2`, `application/xml`, `text/plain`, `image/svg+xml`, `image/png`), HTTPS, 301 HTTP→HTTPS, 404, resurse locale, emailul neofuscat.
- Diferențe vizuale: capturi full-page înainte/după la 1440×900 (5959→6003 px înălțime) și 390×664 (7946→8008 px) — creșterea vine din textele mai lungi din Proof/Brief/footer; verificările de viewport, scroll orizontal, suprapuneri și zoom 200% din `measure-phase4-browser.py` trec, fără schimbări de stil sau structură. Toate linkurile externe din `#verify` și GitHub răspund (SecurityHeaders întoarce 403 la `curl`, protecție anti-bot, nu link mort).

### Superseded decisions

- „GitHub Pages + Cloudflare” din README-ul anterior este înlocuit: producția rulează pe Cloudflare Pages, nu pe GitHub Pages; `_headers` este interpretat de Pages, nu de GitHub.
- „nu există sitemap.xml / CNAME” din `docs/BASELINE.md` rămâne istoric (sitemap-ul există din Faza 3; CNAME nu există).
- „no backend” simplu și „Nothing is stored or sent from this page” sunt înlocuite cu formulări precise: host static fără server aplicațional / brief pregătit în browser și netrimis către serverul zetix.
- „Layout fără imagine Open Graph” rămâne decizie deschisă (propunere în lista de mai jos), nu se inventează o imagine.
- `docs/BASELINE.md` descrie starea Phase 0 și nu se mai actualizează ca sursă curentă; sursa curentă este acest document + `README.md`.

### Known limitations

- Dashboard-ul Cloudflare nu a fost accesibil din repo: numele exact al proiectului Pages, branch-ul de build, regula pentru `Referrer-Policy`/`nosniff` și TTL-ul de cache al zonei trebuie confirmate manual acolo.
- `www.zetix.dev` servește pagina cu 200 fără redirect către apex; canonical-ul din HTML indică `https://zetix.dev/`, dar nu există redirect la nivel de DNS/edge.
- Testat doar în Chromium headless; telefon/tabletă fizică, cititor de ecran real și Firefox (testul phase3-browser necesită Firefox+Marionette) rămân neverificate. `measure-phase3-browser.py` nu rulează fără Firefox și argumentele before/after.
- Pagina 404 folosește un hash CSP care trebuie actualizat manual dacă se schimbă stilul inline.
- Fișierele din repo (`README.md`, `docs/`, `tests/`, `.nojekyll`) sunt servite public de host din moment ce sunt în root; nu conțin secrete, dar sunt vizibile.
- Fără `og:image`, fără manifest PWA.
- Cache-ul de asset-uri nu folosește nume versionate cu hash; TTL-ul mare pe `zetix.dev` poate întârzia actualizările la CSS/fonturi până la revalidare.

### Pending experiments

- Redirect `www` → apex la Cloudflare (Page Rule/Redirect Rule) — de testat impactul SEO și eventualele linkuri existente.
- Imagine Open Graph 1200×630 PNG + `og:image`/`twitter:image` (fără a inventa conținut).
- Formular real cu Worker + anti-spam (doar dacă se dorește backend; ar schimba invariantul „fără backend”).
- Pauză pentru constelația de fundal când tab-ul/hero-ul nu e vizibil.
- Confirmarea setărilor Cloudflare Pages din dashboard și eventual mutare a regulilor de headers complet în `_headers`.
- Testare pe dispozitive fizice și cu cititor de ecran real.

### Regression checklist

- [ ] `node tests/run-tests.js` → 79 pass
- [ ] `node tests/run-phase3-tests.js` → 95 pass
- [ ] `node tests/run-phase4-tests.js` → 50 pass
- [ ] `python3 tests/measure-phase4-browser.py` → 109 pass (Playwright Chromium)
- [ ] `node tests/capture-fixture.js` comparat cu `tests/fixtures/topology-before.json` → desktop + narrow identice
- [ ] hash-ul `<style>` din `404.html` = hash-ul `style-src` din `_headers`
- [ ] `curl https://zetix.dev/` → 200, CSP/HSTS/XFO/nosniff/Referrer-Policy/Permissions-Policy prezente, fără `Set-Cookie`
- [ ] `curl https://zetix.dev/nonexistent` → 404 cu `404.html` și `no-store`
- [ ] `curl -I http://zetix.dev/` → 301 HTTPS
- [ ] toate resursele locale se încarcă (CSS, JS, fonturi, SVG, PNG) cu MIME corect; 0 cereri third-party
- [ ] `hello@zetix.dev` rămâne text simplu în HTML-ul servit (nu `[email protected]`)
- [ ] capturi vizuale desktop 1440×900 și mobil 390×664 comparate înainte/după
- [ ] fără audio, analytics, cookie/storage în JS
- [ ] linkuri externe din Verify și GitHub accesibile
- [ ] după modificări în repo: commit local + confirmare explicită înainte de push

## Phase 2: securitate și deployment hardening

- `_headers` păstrează abordarea restrictivă (fără `unsafe-inline`/`unsafe-eval`, fără resurse externe) și adaugă explicit `script-src-attr 'none'`, `media-src 'none'`, `frame-src 'none'`, `worker-src 'none'`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `X-Permitted-Cross-Domain-Policies: none` și extinde `Permissions-Policy` cu senzori/fullscreen nefolosiți. Hash-ul SHA-256 al stilului inline din `404.html` rămâne obligatoriu și este verificat de `tests/check-security.js`.
- Cache/release: toate referințele locale de CSS/JS/iconițe/fonturi din `index.html`, `404.html` și `css/styles.css` poartă `?v=phase2`; `_headers` cere `Cache-Control: public, max-age=0, must-revalidate` pentru HTML/CSS/JS/assets/metadata (404 rămâne `no-store`). La schimbări viitoare de asset-uri se bump-uiește tokenul; nu se revine la asset-uri neversionate cu cache lung fără plan de invalidare.
- Public boundary: `_redirects` trimite cu 302 la `/` către `/tests/*`, `/docs/*`, `/README.md`, rapoartele de fază și `PROJECT-STATUS.md`; `_headers` adaugă `X-Robots-Tag: noindex` pentru ele. `llms.txt`, `robots.txt`, `sitemap.xml`, `BingSiteAuth.xml`, licențele OFL și `assets/PROVENANCE.md` rămân public intenționat.
- Ce nu se schimbă fără autorizare: DNS, redirectul `www`→apex (necesită regulă Cloudflare), `includeSubDomains`/preload HSTS, setările din dashboard-ul Cloudflare. Phase 2 se comite local și se publică doar prin fluxul aprobat; producția curentă are setările vechi până la deploy, deci verificarea post-deploy rămâne obligatorie.

## Phase 3: poveste comercială și mesaje

- Păstrat firul central: ZETIX preia complexitatea, clientul primește rezultatul simplu. Cele trei idei (ce se vede: website/aplicație; ce se întâmplă dedesubt: dezvoltare, infrastructură, lansare, mentenanță unde se aplică; ce dovedim: măsurători reale, simulare etichetată, cod public, verificări independente) sunt legate în toate cele cinci secțiuni.
- What: publicul țintă explicit (primul website, aplicație pentru echipă, partener tehnic), rezultatul predat gata de folosit; Websites/Apps orientate pe beneficiu; „Everything behind them” clarifică domeniu, hosting, securitate, viteză, baza legală practică, updates/mentenanță unde se aplică, conturi pe numele clientului, fără lock-in.
- Steps: Listen include cine folosește și ce intră/nu intră în scope; Design lămurește layout+copy+comportament; Build spune explicit că datele/codul/conturile (domeniu, hosting, unelte) sunt pe numele clientului din prima zi; Prove folosește „privacy” în loc de „cookies”, leagă rezultatele înainte/după lansare și spune că simulările sunt etichetate; Send adaugă predarea (adresă live, conturi, cod) și relația după lansare (fixes/changes, documentație pentru continuitate cu alt dezvoltator).
- Proof: lead-ul pornește de la „calitatea trebuie să fie vizibilă, nu pe încredere” și leagă pagina de modul de lucru; rămân neatinse formulările verificabile Phase 1 („generated illustration, not real infrastructure”, nota de simulare, limitele măsurătorilor din browser, privacy). Verify leagă scanerele externe de verificările făcute pe proiectele clienților înainte de lansare. Brief cere ce are în minte clientul, când contează și ce a mers prost înainte; câmpurile și comportamentul rămân neschimbate.
- Fără fapte inventate: fără clienți, testimoniale, ratinguri, premii, prețuri, termene, SLA sau garanții. Ideile de caz demonstrativ, prețuri/pachete, testimonial, FAQ, imagine OG și funcții interactive noi rămân amânate și sunt documentate în `PHASE-3-REPORT.md`.
- Metadata (`description`, OG/Twitter, JSON-LD Organization) și `llms.txt` aliniate la mesajul nou; fără schimbări de CSS/JS, securitate, hosting, DNS, logo sau design.

## Phase 4: performanță și optimizare

- Fonturi: cele 10 blocuri `@font-face` au fost reduse la 4 (JetBrains Mono `font-weight:300 700`, Space Grotesk `300 500`, latin + latin-ext) folosind fișierele existente identice byte-cu-byte. Pagina încarcă acum 2 fișiere WOFF2 latin în loc de 5 duplicate (transfer local 263.079→155.427 B, −40,9%; requests 9→6). `font-display:swap` păstrat; preload-ul de font a fost testat și respins pentru că întârzia FCP/LCP pe slow-4G. Fișierele duplicate 300/400/500/700 rămân nefolosite în `assets/fonts/` (nu se șterg fără confirmare externă).
- CSS: eliminate selectoarele nefolosite confirmate (`.kicker`, `.grid`, `.card*`, `.badge*`, `.sub-h`); fișierul 22.887→19.231 B raw. Nu s-a atins JS-ul, animația, măsurătorile Proof, navigația sau designul.
- Cache/release: tokenul local de asset-uri a fost urcat de la `?v=phase2` la `?v=phase4` în `index.html`, `404.html`, `css/styles.css` și `tests/check-security.js`; politica `_headers`/cache rămâne neschimbată. `/PHASE-4-REPORT.md` a fost adăugat doar în lista existentă de noindex/302.
- Logo decorativ dreapta: auditul DOM/CSS/SVG nu găsește niciun astfel de element separat (doar logo-ul de navigare din dreapta-sus și butonul Back din stânga-sus; `assets/logo.svg` e nefolosit în pagină). Nu s-a modificat logo-ul de navigare și nu s-a inventat o eliminare; nu există suprapunere de logo decorativ pe mobil.
- Phase 4 rămâne commit local până la publicarea aprobată; producția curentă e Phase 3 live (`bd0bb37`, `?v=phase2`).

## Phase 5: arhitectură și mentenabilitate

- Fonturi: eliminate cele 6 fișiere WOFF2 duplicate nefolosite din `assets/fonts/` (`jetbrains-mono-400/700-*`, `space-grotesk-500-*`), identice byte-cu-byte cu fișierele `*-300-*` păstrate; `assets/PROVENANCE.md` și README descriu acum corect cele 2 fișiere variabile per familie. `assets/logo.svg` rămâne asset de brand nefolosit în pagină (păstrat).
- CSS mort eliminat (`--stub`, `.lead + .lead`); tokenul de release urcat la `?v=phase5` în `index.html`, `404.html`, `css/styles.css` (inclusiv font URL-uri). `tests/check-security.js` extrage automat tokenul din HTML și descoperă dinamic `PHASE-*-REPORT.md`, verificând redirect 302 + noindex pentru fiecare; nu mai trebuie editat manual la fiecare fază. `graphify-out/` adăugat în `.gitignore` (rămâne prezent, netracked).
- Logo decorativ dreapta: nu există un element decorativ separat; identificarea pozitivă este logo-ul principal de navigare `#nv` (fixed dreapta-sus, 148×148 mobil / 150×150 desktop), care se suprapune tranzitoriu peste titluri/paragrafe la scroll. NU se modifică în Phase 5; se recomandă o corecție vizuală separată (safe-area/offset sau stare compactă), fără a elimina logo-ul de navigare.
- Phase 5 rămâne commit local până la publicarea aprobată; producția curentă e Phase 4 live (`f8a171a`, `?v=phase4`).

## Phase 6: design responsive și accesibilitate

- Navigația fixă mare (`#nv`, cubul-logo 136px / 148×148 mobil, 150×150 desktop) a fost înlocuită cu un rail vertical compact de text: 54×238 px, cinci linkuri `What/Steps/Proof/Verify/Brief` de 44×44px, cu `aria-label` complete, indicator activ auriu + `aria-current="location"`, focus ring auriu păstrat, ascuns în hero și cu logica de scrollspy/page-end Brief/lock păstrată. SVG-ul mare, `.nv-box/.nv-in`, celulele și `#nv-l` au fost eliminate; `#bk` (Back) și `assets/logo.svg` rămân neatinse.
- `main` are gutter dreapta 64px desktop / 52px mobil, `footer` 64px / 72px, ca rail-ul fix să nu acopere titluri, paragrafe, câmpuri sau controale; verificat la 320×640, 360×800, 390×664, 768×1024, 1024×768, 1440×900 și 568×320 (0 suprapuneri, fără overflow). Compromis: pe mobil conținutul e mai îngust (390px: înălțime pagină 8454→8901px); o navigație colapsabilă ar putea elimina gutter-ul într-o fază viitoare.
- Token release urcat la `?v=phase6`; `tests/check-security.js` îl derivă automat. Testele browser verifică acum nav compact (fără SVG, lățime ≤64px, 5 linkuri text cu etichete și ținte ≥24×24) și lipsa suprapunerii cu conținutul. `/PHASE-6-REPORT.md` adăugat în boundary-ul existent noindex/302.
- Phase 6 rămâne commit local până la publicare aprobată; producția curentă e Phase 5 live (`395f8d8`, `?v=phase5`).

## Phase 7: polish final și oportunități viitoare

- Audit final client/tehnic/vizual: oferta, călătoria și promisiunile sunt coerente; fără ID-uri duplicate, ancore rupte, controale fără nume sau imagini fără alt; un singur `h1` cu nume accesibil corect; linkuri externe valide (SecurityHeaders dă 403 la `curl`, anti-bot). Singura inconsistență vizuală reală era pagina 404 (paletă veche `#0b0d0c/#e8ece9/#9aa5a0/#E3B341` și lipsa focus-ului vizibil) — aliniată la tokenurile site-ului (`#07090c/#eef3f8/#c4d0dc/#E3B04B`) cu `a:focus-visible`; hash-ul CSP `style-src` din `_headers` actualizat corespunzător, fără slăbirea politicii.
- Documentație corectată: Phase 6 e publicat live (`ae96166`, `?v=phase6`), Phase 7 e doar commit local; proiectul nu e declarat production-complete până la auditul final end-to-end și publicarea aprobată. `/PHASE-7-REPORT.md` adăugat în boundary-ul existent noindex/302; testul de securitate descoperă dinamic rapoartele (48 verificări).
- Fără funcții speculative, secțiuni noi, schimbări de JS/CSS sau bump de token în Phase 7. Oportunitățile viitoare prioritizate (caz demonstrativ verificat, ofertă mentenanță/SLA aprobată, redirect www/apex + HSTS, imagine OG, testare dispozitive/reale, alternativă la gutter-ul mobil, CSP reporting, curățenie asset-uri) sunt în `PHASE-7-REPORT.md` și rămân neimplementate.

## Post-audit: eliminarea completă a navigației flotante

- La cerere explicită, navigația flotantă rămasă (`#nv`, rail-ul compact din Phase 6) a fost eliminată complet: markup `<nav>`, cele cinci linkuri, CSS-ul `.nv/.nv-c`, scriptul `js/nav.js` (scroll tracking, active state, click lock, `aria-current`), referencia din `index.html` și gutters-urile `main/footer` (64/52px, respectiv 72px) care existau doar pentru nav. Nu există nicio navigație de înlocuire, meniu flotant sau hamburger.
- Cele cinci secțiuni și ID-urile lor (`#what`, `#steps`, `#proof`, `#verify`, `#brief`), heading-urile, conținutul, anchorul `#scroll-cue`, logo-ul Back `#bk` și asset-urile de brand rămân neschimbate. Fără gutters, pagina revine la lățimea naturală (390×664: 8901→8454px; 320×640: 10446→9492px).
- În landscape scund, butonul de mișcare rămâne în poziția implicită jos-dreapta (regula specială top-right depindea de nav); testele de geometrie confirmă că nu acoperă controalele.
- Tokenul de release urcă la `?v=phase7`; `tests/check-security.js` acceptă 5 asset-uri locale (fără `js/nav.js`) și derivă tokenul automat. Testele nav-specifice din `tests/measure-phase4-browser.py` au fost eliminate; rămân verificările de secțiuni, absență nav (`navCount=0`), accesibilitate, formulare, contrast, viewport și zoom.
- Documentația (`PROJECT-STATUS.md`, `README.md`, `assets/PROVENANCE.md`) reflectă absența intenționată a navigației; producția rămâne la `415e607` până la publicarea acestui commit local.

## De făcut (propuneri rămase)

- Indiciu discret că cubul se poate apăsa (pulsație sau „click” după câteva secunde).
- Formular real: Cloudflare Worker care primește brief-ul și trimite email, cu anti-spam.
- Imagine Open Graph (1200×630, PNG). `canonical` este deja setat pe `https://zetix.dev/`.
- Pauză pentru constelația de fundal când tab-ul sau hero-ul nu e vizibil, pe lângă ce există.
