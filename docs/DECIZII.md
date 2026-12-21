# Decizii și lucruri de păstrat

Document viu. Se actualizează în același commit cu schimbarea.

## Stare

Pornit de la zetix_v18 (aprobat), apoi v19–v24 în sesiuni separate. Ultima versiune din fișiere separate: **v24** (sigla nouă, mobil). De aici înainte versiunile sunt commit-uri.

Actualizare: domeniul canonic este exclusiv `https://zetix.dev` (fișierul `CNAME` cu vechiul domeniu, rămas de la GitHub Pages, a fost eliminat). Adresa publică unică de contact este `hello@zetix.dev`. Fonturile sunt auto-găzduite în `assets/fonts/` (@font-face în `css/styles.css`), fără dependențe Google Fonts.

## Pagina, de sus în jos

1. **Hero** (scenă fixă 1280×800 în landscape, scenă separată pentru portret, scalată să încapă).
2. **What we do**: Websites, Apps, Everything behind them.
3. **Five steps**: Z Listen, E Design, T Build, I Prove, X Send. Fiecare literă are coloana ei de pătrate din siglă.
4. **Proof** („Don't take our word. Inspect the work.”): măsurători reale citite din browser (navigation/resource timing), valorile în auriu, inclusiv celula „background nodes” și progresul „scrolled %”. Butoane de test care rulează măsurători reale în tab și scriu rezultatul sub ele (reîmprospătare citiri, numărare noduri/conexiuni, cereri third-party, fonturi locale). Fără afirmații despre numărul de fișiere și fără statistici inventate. Ce numără fiecare celulă este descris în comentariul din `js/main.js` și în nota din pagină. Link text discret către repository.
5. **Verify**: SecurityHeaders, SSL Labs, PageSpeed, MDN Observatory. Destinația finală este direct în `href` în HTML (funcționează și fără JavaScript).
6. **Brief**: formular care deschide un draft de email (mailto) sau copiază textul. Câmp opțional „Who sent you”. Logica este în `js/brief.js`, separat de grafică.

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
- Reduced motion: celula spune „on / off / unknown”, iar butonul „Count nodes & connections” spune 0 semnale în mișcare cu mișcare redusă (traficul este oprit).
- Testul fonturilor este doar de citire: citește `document.fonts` și intrările Resource Timing, nu cere nimic singur. Numește fișierele eșuate.
- „Refresh readings” doar reîmprospătează citirile; nu pretinde că reia navigarea. Dom ready, load și FCP aparțin încărcării inițiale.
- Controlul Back (`#bk`) este `visibility:hidden` cât timp nu e activ (nu mai e oprire Tab). Focusul trece pe `#bk` la deschiderea scenei și revine pe `#hit` la Back.
- Brief: câmpul obligatoriu nu acceptă doar spații; câmpurile nu sunt golite niciodată. Clipboard refuzat sau lipsă: textul apare selectat într-un câmp doar-citire. Mesajul după mailto nu spune „trimis”. Un mailto prea lung (peste ~1900 de caractere) nu se încearcă; se oferă copierea manuală.
- Adresa de contact este învelită în `<!--email_off-->` ca Cloudflare să nu o transforme în „[email protected]” (care cere JavaScript). De verificat după publicare cu `curl`.
- `form-action 'none'` din CSP rămâne: draftul de email se deschide printr-un `<a href="mailto:…">` creat de script, nu prin trimiterea formularului.

## De făcut (propuneri rămase)

- Indiciu discret că cubul se poate apăsa (pulsație sau „click” după câteva secunde).
- Formular real: Cloudflare Worker care primește brief-ul și trimite email, cu anti-spam.
- Imagine Open Graph (1200×630, PNG). `canonical` este deja setat pe `https://zetix.dev/`.
- Pauză pentru constelația de fundal când tab-ul sau hero-ul nu e vizibil, pe lângă ce există.
