/* Main-page translation (English / Romanian).
   Loaded only by index.html. The default language stays English; the switch
   changes the main page in place and back without reloading or storing anything. */
(function(){
"use strict";

var DICT = {
  /* Hero */
  "Internet is complicated.": "Internetul este complicat.",
  "You get the": "Tu primești",
  "simple part.": "partea simplă.",
  "We carry the": "Noi ne ocupăm",
  "complexity.": "de complexitate.",
  "what we do ↓": "ce facem ↓",
  "Open zetix": "Deschide zetix",
  "Back to the start": "Înapoi la început",
  "zetix interactive stage": "scena interactivă zetix",

  /* Hero stage labels */
  "Listen": "Ascultă",
  "You say. We hear.": "Tu spui. Noi ascultăm.",
  "Design": "Proiectează",
  "We shape it.": "Îl modelăm.",
  "Build": "Construiește",
  "We write it.": "Îl scriem.",
  "Prove": "Demonstrează",
  "We test it.": "Îl testăm.",
  "Send": "Lansează",
  "It goes live.": "Intră online.",

  /* What we do */
  "Websites and apps.": "Site-uri și aplicații.",
  "The hard part stays with us.": "Partea grea rămâne la noi.",
  "The internet is complicated, and most of what makes it complicated is invisible: the many small technical decisions between an idea and a working product. Whether you need a first website, an app for your team, or someone to take the technical side off your hands, you describe the result you need. We build it, handle what sits underneath, and hand it over ready to use.":
    "Internetul este complicat, iar cea mai mare parte din ceea ce îl face complicat este invizibilă: numeroasele mici decizii tehnice dintre o idee și un produs funcțional. Fie că ai nevoie de un prim site, de o aplicație pentru echipa ta sau de cineva care să preia partea tehnică de pe mâinile tale, tu descrii rezultatul de care ai nevoie. Noi îl construim, ne ocupăm de tot ce se află în spate și ți-l predăm gata de folosit.",
  "Websites": "Site-uri",
  "A site that explains what you do and makes the next step obvious. Built to be found, understood and trusted in the first ten seconds. Fast, clear, finished.":
    "Un site care explică ce faci și face pasul următor evident. Construit să fie găsit, înțeles și în care să se aibă încredere în primele zece secunde. Rapid, clar, terminat.",
  "Apps": "Aplicații",
  "A focused tool that does one job well, made for the people who use it every day. Not a demo, not a dashboard nobody opens.":
    "Un instrument concentrat care face bine un singur lucru, creat pentru oamenii care îl folosesc zilnic. Nu un demo, nu un panou pe care nu-l deschide nimeni.",
  "Everything behind them": "Tot ce se află în spatele lor",
  "Domain, hosting, security, speed, the practical legal basics and, where applicable, updates and maintenance. Set up properly, explained in plain words, with the accounts in your name and no lock-in.":
    "Domeniu, găzduire, securitate, viteză, elementele juridice practice de bază și, acolo unde se aplică, actualizări și mentenanță. Configurate cum trebuie, explicate în cuvinte simple, cu conturile pe numele tău și fără nicio dependență de noi.",

  /* Five steps */
  "Five steps. One word each.": "Cinci pași. Câte un cuvânt fiecare.",
  "Every project moves through the same five, from first conversation to launch and after. They are the letters of our name, and the squares are the letters as the logo draws them.":
    "Fiecare proiect trece prin aceiași cinci pași, de la prima conversație până la lansare și după. Sunt literele numelui nostru, iar pătratele sunt literele așa cum le desenează logo-ul.",
  "Listen.": "Ascultă.",
  "Before anything, we listen.": "Înainte de orice, ascultăm.",
  "You tell us what has to exist, who will use it, and what it has to survive. We ask the practical questions early, so nothing surprising happens late.":
    "Ne spui ce trebuie să existe, cine îl va folosi și la ce trebuie să reziste. Punem întrebările practice devreme, ca nimic să nu te surprindă mai târziu.",
  "You leave the first conversation with the work described back to you in plain words, what is included, and what is not. If we got it wrong, that is the cheapest moment to find out.":
    "Pleci din prima conversație cu lucrarea descrisă înapoi în cuvinte simple, cu ce este inclus și ce nu. Dacă am înțeles greșit, acesta este cel mai ieftin moment să aflăm.",
  "You get:": "Primești:",
  "A one-page brief you can read in two minutes.": "Un brief de o pagină, pe care îl citești în două minute.",
  "Design.": "Proiectează.",
  "Quiet on the surface.": "Liniștit la suprafață.",
  "We shape it so the person using it never has to think about us. Few screens, few words, one clear next step.":
    "Îl modelăm astfel încât persoana care îl folosește să nu trebuiască niciodată să se gândească la noi. Puține ecrane, puține cuvinte, un singur pas următor clar.",
  "Everything that does not help is removed, until only the parts that work remain. Layout, words and behaviour are settled together, not left for later.":
    "Tot ce nu ajută este eliminat, până când rămân doar părțile care funcționează. Aspectul, cuvintele și comportamentul se stabilesc împreună, nu se lasă pe mai târziu.",
  "A design you can click through before anything is built.": "Un design pe care îl poți parcurge cu clicuri înainte să se construiască ceva.",
  "Build.": "Construiește.",
  "Written by hand, kept small.": "Scris de mână, păstrat mic.",
  "Plain code and few dependencies, nothing you could not hand to another developer tomorrow. Fast on a slow phone, safe by default.":
    "Cod simplu și puține dependențe, nimic pe care să nu-l poți da altui dezvoltator mâine. Rapid pe un telefon lent, sigur din start.",
  "The code and every account behind it—domain, hosting, tools—are set up in your name from the first day.":
    "Codul și fiecare cont din spatele lui — domeniu, găzduire, instrumente — sunt configurate pe numele tău din prima zi.",
  "The full source, in your own repository.": "Întregul cod sursă, în propriul tău repository.",
  "Prove.": "Demonstrează.",
  "Tested where anyone can see.": "Testat acolo unde poate vedea oricine.",
  "Speed, security, privacy, accessibility. We check them with public tools, not with our opinion.":
    "Viteză, securitate, confidențialitate, accesibilitate. Le verificăm cu instrumente publice, nu cu propria noastră părere.",
  "You see the results before launch, and you can run the same checks yourself any day after. Where something can be measured, we show the number; where it is simulated, we label it as a simulation.":
    "Vezi rezultatele înainte de lansare și poți rula aceleași verificări singur în orice zi după aceea. Acolo unde ceva poate fi măsurat, arătăm numărul; acolo unde este simulat, îl etichetăm ca simulare.",
  "A report you can verify without us.": "Un raport pe care îl poți verifica fără noi.",
  "Send.": "Lansează.",
  "Live, then quiet.": "Live, apoi liniște.",
  "We publish it, connect the domain, and check it again from the outside. You get the live address, the accounts and the source in your name.":
    "Îl publicăm, conectăm domeniul și îl verificăm din nou din exterior. Primești adresa live, conturile și codul sursă pe numele tău.",
  "After launch we stay reachable for fixes and changes, and stay out of the way. If something breaks, we fix it. Everything is documented so you can keep working with us—or continue with another developer.":
    "După lansare rămânem accesibili pentru corecții și modificări și nu stăm în cale. Dacă ceva se strică, îl reparăm. Totul este documentat, ca să poți continua să lucrezi cu noi — sau cu alt dezvoltator.",
  "A live site, the accounts behind it, and a person to write to.": "Un site live, conturile din spatele lui și o persoană căreia să îi scrii.",

  /* Proof */
  "Don’t take our word. Inspect the work.": "Nu ne crede pe cuvânt. Inspectează lucrarea.",
  "Quality should be visible, not taken on trust. This page is built the way we build client work: plain files, no unnecessary dependencies, and the source public for anyone to inspect. The timing and resource readings below are measured by your browser on this visit; the animated blue network is a generated illustration, not real infrastructure.":
    "Calitatea ar trebui să fie vizibilă, nu luată pe încredere. Această pagină este construită așa cum construim lucrările pentru clienți: fișiere simple, fără dependențe inutile și cod sursă public, pe care oricine îl poate inspecta. Citirile de timp și de resurse de mai jos sunt măsurate de browserul tău în această vizită; rețeaua albastră animată este o ilustrație generată, nu infrastructură reală.",
  "dom ready": "dom gata",
  "load finished": "încărcare terminată",
  "data transferred": "date transferate",
  "resources loaded": "resurse încărcate",
  "scripts, styles, fonts and images; not the HTML page itself": "scripturi, stiluri, fonturi și imagini; nu pagina HTML în sine",
  "third-party requests": "cereri terțe",
  "frame rate": "rata cadrelor",
  "viewport": "viewport",
  "reduced motion": "mișcare redusă",
  "scrolled": "derulat",
  "simulated scene nodes": "noduri simulate în scenă",
  "generated animation; not real infrastructure": "animație generată; nu infrastructură reală",
  "hero scene state": "stare scenă principală",
  "interface state, not a network reading": "stare a interfeței, nu o citire a rețelei",
  "first contentful paint": "prima randare cu conținut",

  /* Verify */
  "Now ask someone who isn’t us.": "Acum întreabă pe cineva care nu suntem noi.",
  "Free, independent scanners test this page’s live address. They don’t know us and have no reason to be kind. These tools check this site, not your future project; on your project we use the same kind of outside checks before launch and show you the results.":
    "Scanere gratuite și independente testează adresa live a acestei pagini. Nu ne cunosc și nu au niciun motiv să fie blânzi. Aceste instrumente verifică acest site, nu viitorul tău proiect; la proiectul tău folosim același tip de verificări externe înainte de lansare și îți arătăm rezultatele.",

  /* Brief */
  "Say what needs to exist.": "Spune ce trebuie să existe.",
  "Two lines are enough. Tell us what you have in mind, when it matters, and anything that went wrong before. We answer every brief, and if we are not the right people for it, we say so.":
    "Două rânduri sunt de ajuns. Spune-ne ce ai în minte, când contează și orice a mers greșit înainte. Răspundem la fiecare brief și, dacă nu suntem oamenii potriviți pentru el, o spunem.",
  "What needs to exist": "Ce trebuie să existe",
  "e.g. a website for my clinic, an app for my team": "ex. un site pentru clinica mea, o aplicație pentru echipa mea",
  "When, and anything we should know": "Când și orice ar trebui să știm",
  "a date, a budget, something that went wrong before": "o dată, un buget, ceva ce a mers greșit înainte",
  "Write to us": "Scrie-ne",
  "Copy the brief": "Copiază brief-ul",
  "Copy this text by hand": "Copiază acest text manual",
  "The brief is prepared in your browser and is not sent to a zetix server. This opens a draft in your mail app, addressed to":
    "Brief-ul este pregătit în browserul tău și nu este trimis către un server zetix. Se deschide o schiță în aplicația ta de e-mail, adresată la",
  "; you send it from your mail app.": "; îl trimiți din aplicația ta de e-mail.",
  "Please write what needs to exist: spaces alone are not enough.": "Te rugăm să scrii ce trebuie să existe: doar spațiile nu sunt suficiente.",
  "Write what needs to exist first. Nothing was opened or copied, and what you typed is still here.":
    "Scrie mai întâi ce trebuie să existe. Nu s-a deschis și nu s-a copiat nimic, iar ce ai tastat este încă aici.",
  "This brief is too long for a mail link. It is selected below: copy it and send it to hello@zetix.dev.":
    "Acest brief este prea lung pentru un link de e-mail. Este selectat mai jos: copiază-l și trimite-l la hello@zetix.dev.",
  "Your mail app should open with a draft. Nothing has been sent until you send it there. If nothing opened, use “Copy the brief” and write to hello@zetix.dev.":
    "Aplicația ta de e-mail ar trebui să se deschidă cu o schiță. Nimic nu a fost trimis până când nu îl trimiți de acolo. Dacă nu s-a deschis nimic, folosește „Copiază brief-ul” și scrie la hello@zetix.dev.",
  "Automatic copying is not available in this browser. The text is selected below: press Ctrl+C (⌘C on a Mac) to copy it.":
    "Copierea automată nu este disponibilă în acest browser. Textul este selectat mai jos: apasă Ctrl+C (⌘C pe Mac) pentru a-l copia.",
  "The browser blocked automatic copying. The text is selected below: press Ctrl+C (⌘C on a Mac) to copy it.":
    "Browserul a blocat copierea automată. Textul este selectat mai jos: apasă Ctrl+C (⌘C pe Mac) pentru a-l copia.",
  "Copied to the clipboard.": "Copiat în clipboard.",
  "zetix brief": "brief zetix",

  /* Footer */
  "zetix · websites and apps": "zetix · site-uri și aplicații",
  "no cookies set by this page · no trackers or analytics in the page · no application backend":
    "fără cookie-uri setate de această pagină · fără trackere sau analitice în pagină · fără backend de aplicație",
  "Pause motion": "Oprește animația",
  "Resume motion": "Reia animația",

  /* Telemetry dynamic values */
  "on": "pornit",
  "off": "oprit",
  "unknown": "necunoscut",
  "not reported": "neraportat",
  "static": "static",
  "sampling…": "eșantionare…",
  "animation and traffic are off": "animația și traficul sunt oprite",
  "motion paused: animation and traffic are off": "mișcare oprită: animația și traficul sunt oprite",
  "full animation (resumed by you)": "animație completă (reluată de tine)",
  "full animation": "animație completă",
  "this browser does not report it": "acest browser nu raportează acest lucru",
  "reduced motion: no animation loop": "mișcare redusă: fără buclă de animație",
  "motion paused: no animation loop": "mișcare oprită: fără buclă de animație"
};

var HEAD_RO = window.ZETIX_HEAD_RO || {
  title: "zetix · site-uri și aplicații",
  description: "zetix construiește site-uri și aplicații și se ocupă de partea tehnică din spate: domeniu, găzduire, securitate, viteză, lansare și predare."
};

var DICT_KEYS = Object.prototype.hasOwnProperty;
if (window.ZETIX_RO_EXTRA && typeof window.ZETIX_RO_EXTRA === "object") {
  for (var extraKey in window.ZETIX_RO_EXTRA) {
    if (DICT_KEYS.call(window.ZETIX_RO_EXTRA, extraKey)) DICT[extraKey] = window.ZETIX_RO_EXTRA[extraKey];
  }
}
function storedLang(){
  try {
    var v = window.localStorage ? window.localStorage.getItem("zetix-lang") : null;
    return v === "ro" || v === "en" ? v : "en";
  } catch (e) { return "en"; }
}
var lang = storedLang();
var TXT = typeof WeakMap === "function" ? new WeakMap() : null;
var ATTRMAP = typeof WeakMap === "function" ? new WeakMap() : null;
var ATTRS = ["placeholder", "aria-label", "title", "alt"];
var SKIP_TAGS = {SCRIPT:1, STYLE:1, NOSCRIPT:1, CANVAS:1, SVG:1, TEMPLATE:1};

var head = {
  title: document.title,
  description: "",
  ogTitle: "",
  ogDescription: "",
  twTitle: "",
  twDescription: ""
};
var metaDesc = document.querySelector('meta[name="description"]');
var metaOgTitle = document.querySelector('meta[property="og:title"]');
var metaOgDesc = document.querySelector('meta[property="og:description"]');
var metaTwTitle = document.querySelector('meta[name="twitter:title"]');
var metaTwDesc = document.querySelector('meta[name="twitter:description"]');
if (metaDesc) head.description = metaDesc.getAttribute("content") || "";
if (metaOgTitle) head.ogTitle = metaOgTitle.getAttribute("content") || "";
if (metaOgDesc) head.ogDescription = metaOgDesc.getAttribute("content") || "";
if (metaTwTitle) head.twTitle = metaTwTitle.getAttribute("content") || "";
if (metaTwDesc) head.twDescription = metaTwDesc.getAttribute("content") || "";

function translateCore(core){
  if (DICT_KEYS.call(DICT, core)) return DICT[core];
  var m, s = core;
  if ((m = /^idle \(m=(\d+)\)$/.exec(s))) return "inactiv (m=" + m[1] + ")";
  if ((m = /^live \(m=(\d+)\)$/.exec(s))) return "activ (m=" + m[1] + ")";
  if ((m = /^slowest frame (\d+) ms · (\d+) of (\d+) over 50 ms \(last ([\d.]+) s\)$/.exec(s)))
    return "cel mai lent cadru " + m[1] + " ms · " + m[2] + " din " + m[3] + " peste 50 ms (ultimele " + m[4] + " s)";
  if (/^encoded body /.test(s) || / · \d+ from cache/.test(s) || / · \d+ not reported/.test(s)) {
    s = s.replace(/^encoded body /, "corp codificat ")
      .replace(/ · (\d+) from cache/g, " · $1 din cache")
      .replace(/ · (\d+) not reported/g, " · $1 neraportat");
    if (s !== core) return s;
  }
  if (/^no timing entries over /.test(s)) {
    s = s.replace(/^no timing entries over /, "fără înregistrări de timp pentru ");
    if (s !== core) return s;
  }
  return core;
}

function translatePreserve(str){
  var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(str);
  if (!m || !m[2]) return str;
  var out = translateCore(m[2]);
  return out === m[2] ? str : m[1] + out + m[3];
}

function isSkipped(el){
  for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
    if (n.id === "lang-toggle" || n.getAttribute("data-i18n-skip") !== null) return true;
    if (SKIP_TAGS[String(n.tagName || "").toUpperCase()]) return true;
  }
  return false;
}

function translateTextNode(node){
  if (lang !== "ro" || !TXT) return;
  var cur = node.data;
  if (!/\S/.test(cur)) return;
  var rec = TXT.get(node);
  if (rec && cur === rec.ro) return;
  var ro = translatePreserve(cur);
  if (ro === cur) {
    if (!rec || cur !== rec.en) TXT.set(node, {en: cur, ro: cur});
    return;
  }
  TXT.set(node, {en: cur, ro: ro});
  node.data = ro;
}

function translateAttr(el, attr){
  if (lang !== "ro" || !ATTRMAP) return;
  var cur = el.getAttribute(attr);
  if (cur === null || !/\S/.test(cur)) return;
  var rec = ATTRMAP.get(el);
  if (!rec) { rec = {}; ATTRMAP.set(el, rec); }
  if (rec[attr] && cur === rec[attr].ro) return;
  var ro = translatePreserve(cur);
  if (ro === cur) {
    if (!rec[attr] || cur !== rec[attr].en) rec[attr] = {en: cur, ro: cur};
    return;
  }
  rec[attr] = {en: cur, ro: ro};
  el.setAttribute(attr, ro);
}

function processTree(root){
  if (!root) return;
  if (root.nodeType === 3) { translateTextNode(root); return; }
  if (root.nodeType !== 1) return;
  if (isSkipped(root)) return;
  for (var a = 0; a < ATTRS.length; a++) translateAttr(root, ATTRS[a]);
  for (var c = root.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 3) translateTextNode(c);
    else if (c.nodeType === 1) processTree(c);
  }
}

function restoreTree(root){
  if (!root || !TXT) return;
  if (root.nodeType === 3) {
    var rec = TXT.get(root);
    if (rec && root.data === rec.ro) root.data = rec.en;
    return;
  }
  if (root.nodeType !== 1) return;
  if (isSkipped(root)) return;
  var arec = ATTRMAP && ATTRMAP.get(root);
  if (arec) {
    for (var attr in arec) {
      if (!DICT_KEYS.call(arec, attr)) continue;
      if (root.getAttribute(attr) === arec[attr].ro) root.setAttribute(attr, arec[attr].en);
    }
  }
  for (var c = root.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 3) restoreTree(c);
    else if (c.nodeType === 1) restoreTree(c);
  }
}

function applyHead(){
  var ro = lang === "ro";
  var roTitle = HEAD_RO.title || head.title;
  var roDesc = HEAD_RO.description || head.description;
  var roOgDesc = HEAD_RO.ogDescription || roDesc;
  document.documentElement.lang = ro ? "ro" : "en";
  document.title = ro ? roTitle : head.title;
  if (metaDesc) metaDesc.setAttribute("content", ro ? roDesc : head.description);
  if (metaOgTitle) metaOgTitle.setAttribute("content", ro ? roTitle : head.ogTitle);
  if (metaOgDesc) metaOgDesc.setAttribute("content", ro ? roOgDesc : head.ogDescription);
  if (metaTwTitle) metaTwTitle.setAttribute("content", ro ? roTitle : head.twTitle);
  if (metaTwDesc) metaTwDesc.setAttribute("content", ro ? roOgDesc : head.twDescription);
}

var btn = document.getElementById("lang-toggle");
function syncButton(){
  if (!btn) return;
  var ro = lang === "ro";
  if (btn.querySelectorAll) {
    var opts = btn.querySelectorAll(".lang-opt");
    for (var i = 0; i < opts.length; i++) {
      var isRo = opts[i].getAttribute("data-lang") === "ro";
      opts[i].className = "lang-opt" + ((ro === isRo) ? " is-active" : "");
    }
  }
  btn.setAttribute("aria-label", ro ? "Schimbă limba în engleză" : "Switch language to Romanian");
  btn.setAttribute("title", ro ? "Schimbă limba în engleză" : "Switch language to Romanian");
}

var listeners = [];
function notify(){
  for (var i = 0; i < listeners.length; i++) {
    try { listeners[i](lang); } catch (e) {}
  }
}

function setLang(next){
  next = next === "ro" ? "ro" : "en";
  if (next === lang) return;
  lang = next;
  try { if (window.localStorage) window.localStorage.setItem("zetix-lang", lang); } catch (e) {}
  if (lang === "ro") {
    applyHead();
    processTree(document.body);
  } else {
    applyHead();
    restoreTree(document.body);
  }
  syncButton();
  notify();
  try { window.dispatchEvent(new Event("resize")); } catch (e) {}
}

if (btn) {
  btn.addEventListener("click", function(){
    setLang(lang === "ro" ? "en" : "ro");
  });
}
if (lang === "ro") { applyHead(); processTree(document.body); }
syncButton();

if (typeof MutationObserver === "function" && document.body) {
  var mo = new MutationObserver(function(records){
    if (lang !== "ro") return;
    for (var i = 0; i < records.length; i++) {
      var r = records[i];
      if (r.type === "characterData") {
        translateTextNode(r.target);
      } else if (r.type === "childList") {
        for (var j = 0; j < r.addedNodes.length; j++) {
          var n = r.addedNodes[j];
          if (n.nodeType === 3) translateTextNode(n);
          else if (n.nodeType === 1) processTree(n);
        }
      }
    }
  });
  mo.observe(document.body, {childList: true, subtree: true, characterData: true});
}

window.addEventListener("storage", function(e){
  if (!e || e.key !== "zetix-lang") return;
  var next = e.newValue === "ro" ? "ro" : "en";
  if (next !== lang) setLang(next);
});

window.ZetixI18n = {
  get lang(){ return lang; },
  t: function(s){ return lang === "ro" ? translateCore(s) : s; },
  setLang: setLang,
  onChange: function(fn){ if (typeof fn === "function") listeners.push(fn); }
};
})();
