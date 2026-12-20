# zetix

Landing page pentru zetix (site-uri și aplicații). HTML, CSS și JavaScript simplu: fără backend, fără build, fără dependențe în afară de fonturile Google (Space Grotesk, JetBrains Mono).

## Structură

```
index.html          pagina (hero + cinci pagini: what, steps, proof, verify, brief)
css/styles.css      tot stilul
js/main.js          hero interactiv, constelația de fundal, telemetrie, formularul brief
js/nav.js           cubul de navigare (sigla, o coloană per pagină)
assets/             sigla (favicon.svg, logo.svg) și iconița iOS (apple-touch-icon.png)
docs/DECIZII.md     ce s-a decis și ce trebuie păstrat între versiuni
CNAME               domeniul pentru GitHub Pages (zetix.ro)
```

## Rulare locală

Merge și deschizând `index.html` direct în browser. Pentru un test mai apropiat de producție:

```
python3 -m http.server 8000
```

apoi `http://localhost:8000`.

## Publicare (GitHub Pages + Cloudflare)

1. Repo pe GitHub, fișierele la rădăcină, branch `main`.
2. Settings → Pages → *Deploy from a branch* → `main` / `/ (root)`.
3. Custom domain: `zetix.ro` (fișierul `CNAME` îl setează deja). Bifează *Enforce HTTPS* după ce apare certificatul.
4. Cloudflare DNS, pentru `zetix.ro`: patru înregistrări `A` către `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` și un `CNAME` pentru `www` către `<utilizator>.github.io`. Lasă-le pe *DNS only* (norișor gri) până se emite certificatul, apoi poți activa proxy-ul.

Adresele IP sunt cele din documentația GitHub Pages; verific-le acolo dacă ceva nu merge.

## Reguli de lucru

- Orice schimbare = un commit, cu mesaj clar (ce și de ce).
- Înainte de a schimba ceva, citește `docs/DECIZII.md`: acolo sunt lucrurile care s-au stabilit și nu trebuie pierdute.
- Versiunile vechi nu mai stau în fișiere separate: sunt în istoricul git.
