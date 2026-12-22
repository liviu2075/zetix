(function(){
var nav=document.getElementById("nv"),hero=document.getElementById("hero");
if(!nav||!hero)return;
var cols=[].slice.call(nav.querySelectorAll(".nv-c")),
    ids=["what","steps","proof","verify","brief"],
    act=-1,tick=0,lock=-1;
function paint(){
  nav.classList.toggle("show",act>=0);
  cols.forEach(function(c,i){
    if(i===act)c.setAttribute("aria-current","location");else c.removeAttribute("aria-current");
  });
}
function calc(){
  tick=0;
  var vh=window.innerHeight,probe=vh*.25,a=-1,
      doc=document.documentElement,
      atBottom=window.scrollY+vh>=doc.scrollHeight-2;
  if(lock>=0){
    a=lock;
  }else if(hero.getBoundingClientRect().bottom<=vh*.4){
    /* The hero is the exception: while it covers the probe line, the nav stays hidden. */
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
  c.addEventListener("click",function(){lock=i;if(act!==i){act=i;paint()}});
});
calc();
})();
