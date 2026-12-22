(function(){
var nav=document.getElementById("nv"),lab=document.getElementById("nv-l"),hero=document.getElementById("hero");
if(!nav||!lab||!hero)return;
var cols=[].slice.call(nav.querySelectorAll(".nv-c")),
    grp=[].slice.call(nav.querySelectorAll(".lc")),
    ids=["what","steps","proof","verify","brief"],
    names=["What we do","Five steps","Proof","Verify","Brief"],
    act=-1,hov=-1,tick=0,lock=-1;
function paint(){
  nav.classList.toggle("show",act>=0);
  cols.forEach(function(c,i){
    if(i===act)c.setAttribute("aria-current","location");else c.removeAttribute("aria-current");
  });
  grp.forEach(function(g,i){
    g.classList.toggle("on",i===act);
    g.classList.toggle("hv",i===hov&&i!==act);
  });
  var s=hov>=0?hov:act;
  lab.textContent=s>=0?names[s]:"";
  lab.style.opacity=s>=0?1:0;
}
function calc(){
  tick=0;
  var vh=window.innerHeight,probe=vh*.25,a=-1,
      doc=document.documentElement,
      atBottom=window.scrollY+vh>=doc.scrollHeight-2;
  if(lock>=0){
    a=lock;
  }else if(hero.getBoundingClientRect().bottom<=vh*.4){
    /* The hero is the exception: while it covers the probe line, the cube stays hidden. */
    if(atBottom){
      /* The last section (#brief) may never cross the probe line on tall
         viewports because the page can no longer scroll; at page end it is active. */
      a=ids.length-1;
    }else{
      ids.forEach(function(id,i){
        var e=document.getElementById(id);
        if(e&&e.getBoundingClientRect().top<=probe)a=i;
      });
      if(a<0)a=0;
    }
  }
  if(a!==act){act=a;paint()}
}
function req(){if(!tick)tick=requestAnimationFrame(calc)}
function unlock(){if(lock>=0){lock=-1;req()}}
addEventListener("scroll",req,{passive:true});
addEventListener("resize",function(){if(lock>=0)lock=-1;req()},{passive:true});
addEventListener("wheel",unlock,{passive:true});
addEventListener("touchstart",unlock,{passive:true});
addEventListener("pointerdown",unlock,{passive:true});
addEventListener("keydown",unlock);
cols.forEach(function(c,i){
  function on(){hov=i;paint()}
  function off(){hov=-1;paint()}
  c.addEventListener("click",function(){lock=i;if(act!==i){act=i;paint()}});
  c.addEventListener("mouseenter",on);
  c.addEventListener("mouseleave",off);
  c.addEventListener("focus",on);
  c.addEventListener("blur",off);
});
calc();
})();
