(function(){
"use strict";
var D=[[0,0],[0,1],[0,3],[1,2],[1,4],[2,0],[2,2],[3,1],[3,4],[4,0],[4,1]],
    B=["11010","00101","10100","01001","11000"],
    V=[["Listen","You say. We hear."],["Design","We shape it."],["Build","We write it."],["Prove","We test it."],["Send","It goes live."]],
    MG=[20,13,16,24,12,17,14,22,13,19,16];

var $=function(i){return document.getElementById(i)},
    hero=$("hero"),
    st=$("st"),
    cv=$("cv"),
    cx=cv.getContext("2d"),
    bc=$("cb"),
    bx=bc.getContext("2d"),
    vs=[];

var rmQuery=matchMedia("(prefers-reduced-motion: reduce)"),
    reduce=rmQuery.matches;

var NARROW=Math.min(window.innerWidth,window.innerHeight)<700,
    PORT=false,OX=560,OY=190,PX=150,PY=100,
    SX=function(c){return OX+c*PX},
    SY=function(r){return OY+r*PY},
    CW=1920,CH=1080,BS=1,T0=3,DUR=4;

cx.scale(2,2);

function sizeBg(){
  var dpr=Math.min(window.devicePixelRatio||1,2);
  CW=window.innerWidth;
  CH=window.innerHeight;
  BS=NARROW?Math.min(dpr,1.5):dpr;
  bc.width=Math.max(1,Math.floor(CW*BS));
  bc.height=Math.max(1,Math.floor(CH*BS));
  bx.setTransform(BS,0,0,BS,0,0);
}

function cl(v){return Math.max(0,Math.min(1,v))}
function ease(v){v=cl(v);return v*v*(3-2*v)}
function rnd(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

var R=rnd(5),BN=[],BE=[];
/* Background network: exactly 125 nodes = 5x5x5, generated in id order.
   Ids are the 125 three-digit base-5 values 000..444; the first digit is the
   group (5 groups of 25), not a screen region — positions are drawn from the
   same seeded PRNG for every node, so a node keeps its id, tier, size,
   brightness and label on every load. Tier quotas (10 large anchors,
   38 medium, 77 small) are shuffled once with the seeded PRNG; only 6 of the
   large nodes carry a visible label (their base-5 id). */
var tiers=[];
for(var ti=0;ti<125;ti++)tiers.push(ti<10?2:ti<48?1:0);
for(var ts=tiers.length-1;ts>0;ts--){var tj=(R()*(ts+1))|0,tt=tiers[ts];tiers[ts]=tiers[tj];tiers[tj]=tt}
var namedCount=0;
for(var i=0;i<125;i++){
  var bg=(i/25)|0,bd2=((i/5)|0)%5,bd3=i%5,tier=tiers[i];
  var named=tier===2&&namedCount<6;
  if(named)namedCount++;
  var bid=""+bg+bd2+bd3;
  BN.push({id:bid,grp:bg,tier:tier,
    nx:R(),ny:R(),a1:.3+R()*.6,a2:.3+R()*.6,p1:R()*6.3,p2:R()*6.3,
    r:tier===2?2.1:tier===1?1.35:.9,
    br:.8+R()*.35,
    tx:named?bid:""});
}
for(var i=0;i<BN.length;i++)for(var j=0;j<2;j++)for(var n=0;n<40;n++){
  var b=(R()*BN.length)|0,dx=(BN[b].nx-BN[i].nx)*1.6,dy=BN[b].ny-BN[i].ny;
  if(b!=i&&dx*dx+dy*dy<(NARROW?0.1:0.045)){BE.push({a:i,b:b,k:BE.length,br:R()<.3});break}
}
if($("t-nodes"))$("t-nodes").textContent=BN.length;
BE.forEach(function(e){e.fl=(e.k*29)%100<24;e.pd=7+((e.k*37)%100)/9;e.ph=((e.k*53)%100)/100});
if(document.fonts&&document.fonts.load)document.fonts.load("300 8px 'JetBrains Mono'");

V.forEach(function(v,i){
  var d=document.createElement("div");
  d.className="v";
  d.style.left=(SX(i)-75)+"px";
  d.innerHTML="<small>"+"ZETIX"[i]+" · "+B[i]+"</small><b>"+v[0]+".</b><em>"+v[1]+"</em>";
  $("vb").appendChild(d);
  vs.push(d);
});

var pts=[],si=[],cum=[0],TL=1,sf=[],fc=[],W=pts;
function layout(){
  var vw=PORT?PX:150;
  vs.forEach(function(d,i){
    d.style.left=(SX(i)-vw/2)+"px";
    d.style.width=vw+"px";
    d.style.top=PORT?(OY+4*PY+22)+"px":"";
  });
  pts=[];si=[];
  D.forEach(function(p,i){
    var x=SX(p[0]),y=SY(p[1]);
    if(i){
      var z=pts[pts.length-1],n=i*29;
      for(var j=1;j<3;j++)pts.push([z[0]+(x-z[0])*j/3+((n*j*7)%15)-7,z[1]+(y-z[1])*j/3+((n*j*11)%13)-6]);
    }
    si[i]=pts.length;
    pts.push([x,y]);
  });
  cum=[0];
  for(var i=1;i<pts.length;i++)cum[i]=cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  TL=cum[cum.length-1];
  sf=si.map(function(k){return cum[k]/TL});
  fc=[];W=pts;
  for(var c=0;c<5;c++){
    var m=1;
    D.forEach(function(p,i){if(p[0]==c)m=Math.min(m,sf[i])});
    fc.push(m);
  }
}
layout();

function qpt(a,c,b,u){var v=1-u;return[v*v*a[0]+2*v*u*c[0]+u*u*b[0],v*v*a[1]+2*v*u*c[1]+u*u*b[1]]}
function seg(a,c,b,u0,u1){
  bx.beginPath();
  for(var k=0;k<=10;k++){
    var p=qpt(a,c,b,u0+(u1-u0)*k/10);
    k?bx.lineTo(p[0],p[1]):bx.moveTo(p[0],p[1]);
  }
  bx.stroke();
}
function at(L){
  for(var i=1;i<cum.length;i++){
    if(cum[i]>=L||i==cum.length-1){
      var f=cl((L-cum[i-1])/(cum[i]-cum[i-1]||1));
      return[W[i-1][0]+(W[i][0]-W[i-1][0])*f,W[i-1][1]+(W[i][1]-W[i-1][1])*f];
    }
  }
  return W[0];
}
function sub(a,b){
  var r=[at(a)];
  for(var i=0;i<cum.length;i++)if(cum[i]>a&&cum[i]<b)r.push(W[i]);
  r.push(at(b));
  return r;
}
function poly(a){
  cx.beginPath();
  a.forEach(function(p,i){i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])});
  cx.stroke();
}
function spark(L){
  var tl=sub(Math.max(0,L-18),L),h=tl[tl.length-1];
  cx.strokeStyle="#fff6dc";cx.lineWidth=0.75;poly(tl);
  cx.fillStyle="#fff6dc";cx.shadowColor="#F3D28A";cx.shadowBlur=10;
  cx.beginPath();cx.arc(h[0],h[1],1.9,0,6.283);cx.fill();
  cx.shadowBlur=0;
}

var fr=0,live=0,last=0,t0=0,go=0,E=0,mx=-999,my=-999,nd=0,tn=0,rafId=0,fpsSamples=[],scrollPct=0;
var S=[],tm=[];
function T(f,ms){tm.push(setTimeout(f,ms))}
function clearTimers(){tm.forEach(clearTimeout);tm=[]}

D.forEach(function(){var e=document.createElement("div");e.className="s";$("stars").appendChild(e);S.push(e)});
for(var c=0;c<5;c++)for(var r=0;r<5;r++){
  var d=document.createElement("div");
  d.className="dc";
  d.style.left=(540+c*40)+"px";
  d.style.top=(230+r*40)+"px";
  $("dm").appendChild(d);
}

function setStageText(label){var el=$("t-state");if(el)el.textContent=label}

function sg(m){
  st.dataset.m=m;
  setStageText(live?"live (m="+m+")":"idle (m="+m+")");
  D.forEach(function(p,i){
    var e=S[i],w,x,y;
    if(m==0){w=26;x=627;y=312}
    else if(m==1){w=34;x=540+p[0]*40;y=230+p[1]*40}
    else{w=17.5;x=SX(p[0])-w/2;y=SY(p[1])-w/2}
    e.style.width=e.style.height=w+"px";
    e.style.left=x+"px";
    e.style.top=y+"px";
    e.style.borderRadius=m==2?"0":"3px";
  });
}

function render(now){
  var dt=Math.min(.05,(now-last)/1000)||.016;
  last=now;
  if(dt>0){fpsSamples.push(1/dt);if(fpsSamples.length>30)fpsSamples.shift()}
  cx.clearRect(0,0,1280,800);
  bx.clearRect(0,0,CW,CH);

  var t=now/1000;
  var scrollShift=window.scrollY*0.18;

  /* Spiky, soft, randomly wandering halo around hanging cube */
  var hc=$("halo-spiky");
  if(hc&&!(NARROW&&(fr++&1))){
    var hx=hc.getContext("2d");
    hx.clearRect(0,0,512,512);
    if(!live){
      hc.style.transform="none";
      var cx0=256,cy0=256,spikes=48;
      hx.save();
      /* Stable central glow; only the outer edge breathes in smooth waves. */
      hx.filter="blur(10px)";
      hx.beginPath();
      for(var k=0;k<=spikes*2;k++){
        var ang=(k/(spikes*2))*Math.PI*2;
        var wave=reduce?0:(Math.sin(ang*5+t*1.35)*10+Math.sin(ang*9-t*0.8)*4);
        var rad=150+wave;
        var px=cx0+Math.cos(ang)*rad;
        var py=cy0+Math.sin(ang)*rad;
        k===0?hx.moveTo(px,py):hx.lineTo(px,py);
      }
      hx.closePath();
      var rg=hx.createRadialGradient(cx0,cy0,28,cx0,cy0,190);
      rg.addColorStop(0,"rgba(243,210,138,.58)");
      rg.addColorStop(.48,"rgba(227,176,75,.24)");
      rg.addColorStop(1,"rgba(227,176,75,0)");
      hx.fillStyle=rg;
      hx.fill();
      hx.restore();
    }
  }
  E*=Math.exp(-dt*.5);
  if(!reduce&&nd&&now-tn<800)E=Math.max(E,ease((now-tn)/800));

  /* Global constellation rendered across entire viewport */
  var bgBase=0.72;
  var A=reduce?0:10+E*28;
  var P=BN.map(function(n){
    var px=(n.nx*CW+Math.sin(t*n.a1+n.p1)*A);
    var rawY=n.ny*(CH+260)+Math.cos(t*n.a2+n.p2)*A - scrollShift;
    var py=((rawY%(CH+260))+(CH+260))%(CH+260)-130;
    return[px,py];
  });
  bx.lineCap="round";bx.lineWidth=.5;
  BE.forEach(function(e){
    var a=P[e.a],b=P[e.b],dx=b[0]-a[0],dy=b[1]-a[1];
    if(Math.abs(dy)>CH*0.75)return;
    var L=Math.hypot(dx,dy)||1;
    var j=reduce?0:10*(1+E)*Math.sin(t*.8+e.k);
    var c=[(a[0]+b[0])/2-dy/L*j,(a[1]+b[1])/2+dx/L*j];
    var pu=reduce?.85:.72+.28*Math.sin(t*1.1+e.k*1.7);
    bx.globalAlpha=bgBase*pu;bx.strokeStyle="#7fa0c4";
    var fa=0;
    if(e.fl){
      if(reduce)fa=e.k%3===0?1:0;
      else{var x=(t/e.pd+e.ph)%1;if(x<.22)fa=Math.min(1,x*25,(.22-x)*25)}
    }
    if(fa>0){
      seg(a,c,b,0,.5-.1*fa);seg(a,c,b,.5+.1*fa,1);
      var m=qpt(a,c,b,.5);
      bx.globalAlpha=Math.min(1,bgBase*fa*1.2);bx.strokeStyle="#d98a8a";bx.lineWidth=.9;
      bx.beginPath();bx.moveTo(m[0]-4.5,m[1]-4.5);bx.lineTo(m[0]+4.5,m[1]+4.5);
      bx.moveTo(m[0]-4.5,m[1]+4.5);bx.lineTo(m[0]+4.5,m[1]-4.5);bx.stroke();
      bx.lineWidth=.5;
    }else seg(a,c,b,0,1);
  });
  bx.fillStyle="#7fa0c4";bx.font="300 8px 'JetBrains Mono',monospace";bx.textBaseline="middle";
  BN.forEach(function(n,i){
    var p=P[i],al=(reduce?.75:.5+.35*Math.sin(t*1.3+i*2.1))*bgBase;
    bx.globalAlpha=al*(n.tier===2?1:n.tier===1?.85:.62)*n.br;bx.beginPath();bx.arc(p[0],p[1],n.r,0,6.283);bx.fill();
    if(n.tx){bx.globalAlpha=al*0.9;bx.fillText(n.tx,p[0]+4,p[1]+.5)}
  });
  bx.globalAlpha=1;

  if(!live)return;

  var el=reduce?99:(now-t0)/1000;
  if(el>=T0&&!go){go=1;st.classList.add("go")}
  var wp=reduce?2:(el-T0)/DUR,pr=cl(wp),ga=nd?1:0;

  /* Foreground hero constellation: thinner golden lines (0.45px) */
  W=pts.map(function(p,i){return[p[0]+(reduce?0:Math.sin(t*2+i)*E*8),p[1]+(reduce?0:Math.cos(t*1.7+i)*E*8)]});
  cx.lineCap="round";cx.lineJoin="round";
  var Lp=pr*TL,vis=sub(0,Lp);
  if(pr>0){
    cx.globalAlpha=.85;cx.strokeStyle="#D9A441";cx.lineWidth=0.45;poly(vis);
    cx.globalAlpha=1;if(pr<1)spark(Lp);
  }
  var ps=reduce?-1:(el-T0-DUR-.3)/1.8,pl=ps>0&&ps<1.03;
  if(pl)spark(Math.min(TL,ps*TL));

  D.forEach(function(p,i){
    var w=W[si[i]],lit=cl((wp-sf[i])*40),r=MG[i]/2,fl=pl?cl(1-Math.abs(ps-sf[i])*10):0;
    var tw=reduce?1:.75+.25*Math.sin(t*1.7+i*.8);
    if(lit<1){
      cx.globalAlpha=(1-lit)*ga;cx.strokeStyle="#5a4220";cx.lineWidth=1.2;cx.strokeRect(w[0]-8,w[1]-8,16,16);
    }
    if(lit>0){
      var rr=r*(.55+.45*lit)*(1+.3*fl);
      cx.globalAlpha=Math.min(1,lit*tw+fl);
      var g=cx.createRadialGradient(w[0]-rr*.35,w[1]-rr*.35,rr*.1,w[0],w[1],rr);
      g.addColorStop(0,"#fff1c8");g.addColorStop(.5,"#F3D28A");g.addColorStop(1,"#C58F2E");
      cx.shadowColor="rgba(227,176,75,.8)";cx.shadowBlur=24*lit+22*fl;
      cx.fillStyle=g;cx.beginPath();cx.arc(w[0],w[1],rr,0,6.283);cx.fill();
      cx.shadowBlur=0;cx.globalAlpha=lit*.35;cx.strokeStyle="#F3D28A";cx.lineWidth=0.6;
      cx.beginPath();cx.arc(w[0],w[1],rr+7,0,6.283);cx.stroke();
    }
  });
  cx.globalAlpha=1;
  vs.forEach(function(v,i){v.style.opacity=cl((wp-fc[i])*16)});
}

function stopLoop(){if(rafId){cancelAnimationFrame(rafId);rafId=0}}
function loop(now){
  rafId=0;
  if(document.hidden)return;
  render(now);
  if(!reduce)rafId=requestAnimationFrame(loop);
}
function startLoop(){
  if(document.hidden)return;
  last=performance.now();
  if(reduce){render(last);return}
  if(!rafId)rafId=requestAnimationFrame(loop);
}

function swap(){nd=1;tn=performance.now();st.classList.add("nodes")}
function hand(){
  live=1;go=0;E=0;nd=0;
  st.classList.add("map");
  t0=performance.now();
  setStageText("live (m=2)");
  if(reduce)swap();else T(swap,600);
  startLoop();
}

$("hit").onclick=function(){
  clearTimers();
  st.classList.add("live");
  if(reduce){sg(2);hand();return}
  sg(1);
  T(function(){sg(2)},1500);
  T(hand,2200);
};
$("bk").onclick=function(){
  clearTimers();
  live=0;nd=0;go=0;
  cx.clearRect(0,0,1280,800);
  st.classList.remove("live","go","map","nodes");
  vs.forEach(function(v){v.style.opacity=0});
  st.classList.add("snap");
  sg(0);
  void st.offsetWidth;
  st.classList.remove("snap");
  if(reduce)render(performance.now());
};

function mv(e){
  if(reduce)return;
  var x=e.clientX,y=e.clientY;
  var d=Math.hypot(x-mx,y-my);
  mx=x;my=y;
  if(d>2)E=Math.min(1,E+Math.min(d,200)/700);
}
window.addEventListener("pointermove",mv,{passive:true});
window.addEventListener("pointerdown",function(e){if(!reduce){mv(e);E=0.9}},{passive:true});

function updateScroll(){
  var maxScroll=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  scrollPct=Math.round(cl(window.scrollY/maxScroll)*100);
  var el=$("t-scroll");
  if(el)el.textContent=scrollPct+"%";
  if(reduce)render(performance.now());
}
window.addEventListener("scroll",updateScroll,{passive:true});

function fitSub(){
  var b=document.querySelector("#h2 b"),i=document.querySelector("#h2 i");
  if(!b||!i)return;
  function tw(el){var r=document.createRange();r.selectNodeContents(el);return r.getBoundingClientRect().width}
  i.style.fontSize="100px";
  var wi=tw(i),wb=tw(b);
  i.style.fontSize=(wi>0&&wb>0)?(100*wb/wi)+"px":"";
}
function setMode(){
  var p=hero.clientWidth/hero.clientHeight<.82;
  if(p===PORT)return;
  PORT=p;
  if(p){PX=104;PY=104;OX=640-2*PX;OY=232}else{PX=150;PY=100;OX=560;OY=190}
  st.classList.toggle("pt",p);
  layout();
  if(st.dataset.m!==undefined)sg(+st.dataset.m);
}
function fit(){
  sizeBg();
  setMode();
  var k=PORT?Math.min(hero.clientWidth/540,hero.clientHeight/810):Math.min(hero.clientWidth/1280,hero.clientHeight/800);
  st.style.setProperty("--k",k);
  fitSub();
  var vp=$("t-vp");
  if(vp)vp.textContent=window.innerWidth+"×"+window.innerHeight+" @ "+(window.devicePixelRatio||1).toFixed(2)+"x";
  if(reduce)render(performance.now());
}
addEventListener("resize",fit,{passive:true});

document.addEventListener("visibilitychange",function(){
  if(document.hidden)stopLoop();else startLoop();
});
if(rmQuery.addEventListener){
  rmQuery.addEventListener("change",function(e){
    reduce=e.matches;
    $("t-rm").textContent=reduce?"reduce":"no-preference";
    stopLoop();
    startLoop();
  });
}

/* TELEMETRY — Proof section: values read from this browser's navigation and
   resource timing entries for this page. No extra requests are made to
   measure them. Over file:// there are no timing entries, so cells say n/a. */
function updateTelemetry(){
  var nav=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];
  var res=(performance.getEntriesByType&&performance.getEntriesByType("resource"))||[];
  $("t-dom").textContent=nav&&nav.domContentLoadedEventEnd?Math.round(nav.domContentLoadedEventEnd)+" ms":"n/a";
  $("t-load").textContent=nav&&nav.loadEventEnd?Math.round(nav.loadEventEnd)+" ms":(nav?"…":"n/a");
  var paints=performance.getEntriesByType&&performance.getEntriesByType("paint");
  var fp=paints&&paints.filter(function(p){return p.name==="first-contentful-paint"})[0];
  $("t-fp").textContent=fp?Math.round(fp.startTime)+" ms":"n/a";
  $("t-rm").textContent=reduce?"reduce":"no-preference";
  var entries=nav?[nav].concat(res):res;
  var enc=0,dec=0;
  entries.forEach(function(r){enc+=r.encodedBodySize||0;dec+=r.decodedBodySize||0});
  var bytes=enc||dec;
  $("t-size").textContent=bytes?(bytes/1024).toFixed(1)+" KB":"n/a";
  var overHttp=/^https?:$/.test(location.protocol);
  $("t-req").textContent=overHttp?String(res.length):"n/a";
  var third=0;
  if(overHttp)res.forEach(function(r){
    try{if(new URL(r.name).origin!==location.origin)third++}catch(e){third++}
  });
  $("t-third").textContent=overHttp?String(third):"n/a";
  var fpsEl=$("t-fps");
  if(fpsSamples.length&&!reduce){
    var avg=fpsSamples.reduce(function(a,b){return a+b},0)/fpsSamples.length;
    fpsEl.textContent=Math.round(avg)+" fps";
  }else{
    fpsEl.textContent=reduce?"static (reduced-motion)":"sampling…";
  }
}

/* PROOF TEST BUTTONS — each runs a real check in this tab and writes the
   result into #t-result. Nothing is sent anywhere. */
function tOut(msg){var el=$("t-result");if(el)el.textContent=msg}
if($("t-btn-measure"))$("t-btn-measure").addEventListener("click",function(){
  updateTelemetry();
  tOut("Re-measured just now: dom ready "+$("t-dom").textContent+", load finished "+$("t-load").textContent+", page weight "+$("t-size").textContent+" — the cells above are updated.");
});
if($("t-btn-network"))$("t-btn-network").addEventListener("click",function(){
  var breaks=BE.filter(function(e){return e.fl}).length;
  tOut(BN.length+" background nodes · "+BE.length+" connections · "+breaks+" of them marked as breaks (the × on the map). This is the blue network behind the page right now.");
});
if($("t-btn-third"))$("t-btn-third").addEventListener("click",function(){
  var res=(performance.getEntriesByType&&performance.getEntriesByType("resource"))||[];
  if(!/^https?:$/.test(location.protocol)){tOut("No resource timing over "+location.protocol+" — serve the page over http(s) and run this again.");return}
  var third=res.filter(function(r){try{return new URL(r.name).origin!==location.origin}catch(e){return true}});
  tOut(third.length?third.length+" third-party request(s) on this load: "+third.map(function(r){try{return new URL(r.name).origin}catch(e){return r.name}}).join(", "):"0 third-party requests — all "+res.length+" resources on this load came from "+location.origin+".");
});
if($("t-btn-fonts"))$("t-btn-fonts").addEventListener("click",function(){
  var wanted=[["Space Grotesk",300],["Space Grotesk",500],["JetBrains Mono",300],["JetBrains Mono",400],["JetBrains Mono",700]];
  if(!document.fonts||!document.fonts.load){tOut("This browser does not expose the Font Loading API, so fonts cannot be checked this way.");return}
  Promise.all(wanted.map(function(w){return document.fonts.load(w[1]+" 16px '"+w[0]+"'")})).then(function(results){
    var loaded=results.filter(function(r){return r.length&&r[0].status==="loaded"}).length;
    var res=(performance.getEntriesByType&&performance.getEntriesByType("resource"))||[];
    var google=res.filter(function(r){return /fonts\.(googleapis|gstatic)\.com/.test(r.name)}).length;
    tOut(loaded+" of "+wanted.length+" font variants the page uses are loaded from assets/fonts/ · "+google+" requests to Google Fonts on this load.");
  },function(){tOut("Font check failed in this browser.")});
});

/* AUDIT LINKS — the canonical domain, also when previewed locally */
var targetHost="zetix.dev";
var targetUrl=encodeURIComponent("https://"+targetHost+"/");
document.querySelectorAll("#audit-links a").forEach(function(a){
  a.href=a.dataset.tpl.replace("{H}",targetUrl).replace("{D}",encodeURIComponent(targetHost));
});

/* BRIEF CTA */
function buildBriefText(){
  var scope=$("b-scope").value.trim()||"(no scope)";
  var notes=$("b-notes").value.trim()||"(none)";
  var ref=$("b-ref").value.trim();
  return "zetix brief\nscope: "+scope+"\nconstraints: "+notes+(ref?"\nsent by: "+ref:"")+"\nfrom: "+targetHost;
}
$("brief-form").addEventListener("submit",function(e){
  e.preventDefault();
  var body=encodeURIComponent(buildBriefText());
  var subj=encodeURIComponent("zetix brief: "+($("b-scope").value.trim()||"new project"));
  location.href="mailto:hello@zetix.dev?subject="+subj+"&body="+body;
  $("b-status").textContent="mail draft triggered";
});
$("b-copy").addEventListener("click",function(){
  var txt=buildBriefText();
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(function(){
      $("b-status").textContent="copied to clipboard";
    }).catch(function(){
      $("b-status").textContent="clipboard blocked";
    });
  }else{
    $("b-status").textContent="clipboard unavailable";
  }
});

if(document.fonts&&document.fonts.load)document.fonts.load("300 26px 'Space Grotesk'").then(fitSub,function(){});
window.addEventListener("load",fitSub);
sg(0);
fit();
updateScroll();
updateTelemetry();
startLoop();
setInterval(updateTelemetry,1500);
})();
