/* INSIDE page: keeps the supplied background slightly larger than the page,
   and wires the footer Pause motion control like VAULT. */
(function(){
  "use strict";
  var svg=document.querySelector(".kintsugi svg");
  function sizeBackground(){
    if(!svg)return;
    var vw=window.innerWidth||document.documentElement.clientWidth||900;
    var main=document.querySelector("main");
    var mainW=main?main.getBoundingClientRect().width:0;
    var bodyH=Math.max(
      document.documentElement.scrollHeight,
      document.body?document.body.scrollHeight:0,
      window.innerHeight||0
    );
    var baseW=Math.max(vw,mainW,900)+(vw<700?0:2);
    var lengthW=(bodyH+2)*1920/8000;
    var w=Math.ceil(Math.max(baseW,lengthW));
    var h=Math.ceil(w*8000/1920);
    svg.setAttribute("width",String(w));
    svg.setAttribute("height",String(h));
  }

  var resizeTimer;
  function scheduleSize(){
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(sizeBackground,120);
  }
  sizeBackground();
  window.addEventListener("resize",scheduleSize,{passive:true});
  window.addEventListener("load",sizeBackground);
  if(document.fonts&&document.fonts.ready){
    document.fonts.ready.then(sizeBackground,function(){});
  }
  if(window.ResizeObserver){
    var main=document.querySelector("main");
    if(main)new ResizeObserver(scheduleSize).observe(main);
  }

  var motionBtn=document.getElementById("motion-toggle");
  var rm=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):{matches:false};
  var sysReduce=!!rm.matches,userChoice=null;
  function applyMotion(){
    var reduce=userChoice===null?sysReduce:userChoice;
    if(motionBtn){
      motionBtn.hidden=false;
      motionBtn.textContent=reduce?"Resume motion":"Pause motion";
    }
    document.documentElement.setAttribute("data-motion",reduce?"paused":"running");
  }
  if(motionBtn){
    motionBtn.addEventListener("click",function(){
      var reduce=userChoice===null?sysReduce:userChoice;
      userChoice=!reduce;
      applyMotion();
    });
  }
  if(rm.addEventListener)rm.addEventListener("change",function(e){sysReduce=!!e.matches;if(userChoice===null)applyMotion()});
  else if(rm.addListener)rm.addListener(function(e){sysReduce=!!e.matches;if(userChoice===null)applyMotion()});
  applyMotion();
})();
