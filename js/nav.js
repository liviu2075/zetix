(function(){
var nav=document.getElementById("nv"),lab=document.getElementById("nv-l"),hero=document.getElementById("hero");
if(!nav||!lab||!hero)return;
var cols=[].slice.call(nav.querySelectorAll(".nv-c")),
    grp=[].slice.call(nav.querySelectorAll(".lc")),
    ids=["what","steps","proof","verify","brief"],
    names=["What we do","Five steps","Live proof","Verify","Brief"],
    act=-1,hov=-1,tick=0;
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
  var probe=window.innerHeight*.4,a=-1;
  /* The hero is the exception: while it covers the probe line, the cube stays hidden. */
  if(hero.getBoundingClientRect().bottom<=probe){
    ids.forEach(function(id,i){
      var e=document.getElementById(id);
      if(e&&e.getBoundingClientRect().top<=probe)a=i;
    });
  }
  if(a!==act){act=a;paint()}
}
function req(){if(!tick)tick=requestAnimationFrame(calc)}
addEventListener("scroll",req,{passive:true});
addEventListener("resize",req,{passive:true});
cols.forEach(function(c,i){
  function on(){hov=i;paint()}
  function off(){hov=-1;paint()}
  c.addEventListener("mouseenter",on);
  c.addEventListener("mouseleave",off);
  c.addEventListener("focus",on);
  c.addEventListener("blur",off);
});
calc();
})();
