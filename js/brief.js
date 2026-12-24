/* BRIEF — the contact form. Kept apart from js/main.js on purpose: if the graphics script
   fails for any reason (no canvas, an exception, a blocked file), contact still works.
   Nothing here is stored or sent anywhere: it opens a mail draft or copies text. */
(function(){
"use strict";
var MAIL="hello@zetix.dev",HOST="zetix.dev",MAX_URL=1900;
var $=function(i){return document.getElementById(i)},
    form=$("brief-form"),scope=$("b-scope"),notes=$("b-notes"),
    status=$("b-status"),copyBtn=$("b-copy"),manual=$("b-manual"),manualText=$("b-manual-text");
if(!form||!scope||!notes||!status||!copyBtn||!manual||!manualText)return;
function tr(s){
  var i=typeof window!=="undefined"?window.ZetixI18n:null;
  return i&&typeof i.t==="function"?i.t(s):s;
}

function say(msg,kind){
  status.textContent=msg;
  status.className="status-msg"+(kind?" "+kind:"");
}
function briefText(){
  var n=notes.value.trim();
  var i=typeof window!=="undefined"?window.ZetixI18n:null;
  if(i&&i.lang==="ro")return "brief zetix\nce trebuie să existe: "+scope.value.trim()+"\ncând și alte detalii: "+(n||"(nimic)")+"\nde la: "+HOST;
  return "zetix brief\nscope: "+scope.value.trim()+"\nconstraints: "+(n||"(none)")+"\nfrom: "+HOST;
}
/* The scope is required and spaces alone do not count. Fields are never cleared or edited. */
function scopeOk(){
  var empty=!scope.value.trim();
  scope.setCustomValidity(empty?tr("Please write what needs to exist: spaces alone are not enough."):"");
  if(empty){
    scope.setAttribute("aria-invalid","true");
    say("Write what needs to exist first. Nothing was opened or copied, and what you typed is still here.","err");
    scope.focus();
    if(scope.reportValidity)scope.reportValidity();
  }
  return !empty;
}
function showManual(text){
  manualText.value=text;
  manual.hidden=false;
  manualText.focus();
  manualText.select();
  if(manualText.setSelectionRange)manualText.setSelectionRange(0,manualText.value.length);
}
function openMail(url){
  var a=document.createElement("a");
  a.href=url;
  a.hidden=true;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

[scope,notes].forEach(function(f){
  f.addEventListener("input",function(){
    if(f===scope){scope.setCustomValidity("");scope.removeAttribute("aria-invalid")}
    if(!manual.hidden&&scope.value.trim())manualText.value=briefText();
  });
});

form.addEventListener("submit",function(e){
  e.preventDefault();
  if(!scopeOk())return;
  var url="mailto:"+MAIL+"?subject="+encodeURIComponent(tr("zetix brief")+": "+scope.value.trim())+"&body="+encodeURIComponent(briefText());
  if(url.length>MAX_URL){
    showManual(briefText());
    say("This brief is too long for a mail link. It is selected below: copy it and send it to "+MAIL+".","err");
    return;
  }
  openMail(url);
  /* Opening the mail app is not sending: say so, and say what to do if nothing opened. */
  say("Your mail app should open with a draft. Nothing has been sent until you send it there. If nothing opened, use “Copy the brief” and write to "+MAIL+".");
});

copyBtn.addEventListener("click",function(){
  if(!scopeOk())return;
  var text=briefText();
  function byHand(why){
    showManual(text);
    say(why+" The text is selected below: press Ctrl+C (⌘C on a Mac) to copy it.","err");
  }
  if(!(navigator.clipboard&&navigator.clipboard.writeText)){byHand("Automatic copying is not available in this browser.");return}
  try{
    navigator.clipboard.writeText(text).then(function(){
      manual.hidden=true;
      say("Copied to the clipboard.","ok");
    },function(){byHand("The browser blocked automatic copying.")});
  }catch(err){byHand("The browser blocked automatic copying.")}
});
var i18n=typeof window!=="undefined"?window.ZetixI18n:null;
if(i18n&&typeof i18n.onChange==="function"){
  i18n.onChange(function(){
    if(!manual.hidden)manualText.value=briefText();
  });
}
})();
