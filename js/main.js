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
    hc=$("halo-spiky"),
    hx=hc&&hc.getContext("2d"),
    motionBtn=$("motion-toggle"),
    vs=[],
    txtCache={};
function setText(id,txt){
  var el=$(id);
  if(!el||txtCache[id]===txt)return;
  txtCache[id]=txt;
  el.textContent=txt;
}

var rmQuery=matchMedia("(prefers-reduced-motion: reduce)"),
    sysReduce=rmQuery.matches,
    userMotion=null, /* null: follow the system; true: visitor asked for motion; false: visitor paused */
    reduce=userMotion===null?sysReduce:!userMotion;

var NARROW=Math.min(window.innerWidth,window.innerHeight)<700,
    PORT=false,OX=560,OY=190,PX=150,PY=100,
    SX=function(c){return OX+c*PX},
    SY=function(r){return OY+r*PY},
    CW=1920,CH=1080,BS=1,T0=3,DUR=4,
    /* Background network lives in a fixed virtual space (VW x VH, wrap period VH+VPAD).
       Node geometry never depends on the viewport: the viewport only crops it.
       VX = horizontal offset that centres the virtual space in the viewport. */
    VW=1920,VH=1080,VPAD=260,VX=0;

cx.scale(2,2);

var bcBS=0;
function sizeBg(){
  var dpr=Math.min(window.devicePixelRatio||1,2);
  CW=window.innerWidth;
  CH=window.innerHeight;
  BS=NARROW?Math.min(dpr,1.5):dpr;
  VX=Math.round((CW-VW)/2);
  var bw=Math.max(1,Math.floor(CW*BS)),bh=Math.max(1,Math.floor(CH*BS)),changed=false;
  if(bc.width!==bw||bc.height!==bh){bc.width=bw;bc.height=bh;changed=true}
  if(changed||bcBS!==BS){bcBS=BS;bx.setTransform(BS,0,0,BS,0,0)}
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
/* NODE IDENTITY — three label levels on the same 125 nodes. Names live in this
   small static table; assignment is deterministic and never touches the seeded
   PRNG, so positions, tiers, connections and ids are exactly as generated above.
   A (lv 2, the 10 large anchors): landmarks. B (lv 1, 30 of the 38 medium nodes):
   FAMILY-NN. C (lv 0, the other 85): compact codes. Drawn on the existing
   background canvas; one font/opacity per level, no extra DOM, no effects. */
var LN=["CORE","ORIGIN","VECTOR","SIGNAL","NEXUS","MATRIX","GATE","PROTOCOL","RELAY","ZENITH"],
    LF=["NODE","TRACE","AXIS","LINK","GRID"],LM="NXRPVTKQ",
    LFONT=["300 7px 'JetBrains Mono',monospace","300 9px 'JetBrains Mono',monospace","400 11px 'JetBrains Mono',monospace"],
    LSZ=[7,9,11],LAL=[.34,.58,.82],LI=[[],[],[]];
(function(){
  var t2=[],t1=[],rest=[],k=0,j=0;
  function pd(v){return v<10?"0"+v:""+v}
  BN.forEach(function(n,i){if(n.tier===2)t2.push(i);else if(n.tier===1)t1.push(i)});
  var c=t2[0],o=-1;
  t2.forEach(function(i){var a=BN[i],b=BN[c];if(Math.hypot(a.nx-.5,a.ny-.5)<Math.hypot(b.nx-.5,b.ny-.5))c=i});
  t2.forEach(function(i){if(i!==c&&(o<0||BN[i].nx+BN[i].ny<BN[o].nx+BN[o].ny))o=i});
  var names=LN.slice(2),q=0;
  t2.forEach(function(i){BN[i].lv=2;BN[i].lb=i===c?LN[0]:i===o?LN[1]:names[q++]});
  t1.forEach(function(i,pos){
    if(Math.floor((pos+1)*30/38)>Math.floor(pos*30/38)){BN[i].lv=1;BN[i].lb=LF[k%5]+"-"+pd((k*11+5)%97+1);k++}
  });
  BN.forEach(function(n,i){
    if(n.lv===undefined){n.lv=0;n.lb=LM[j%8]+(j%3?"":"-")+pd((j*13+7)%99+1);j++}
    LI[n.lv].push(i);
  });
  /* Static placement: right of the node, else left, else hidden if it would sit on
     another label or node (checked on the base layout, wrap-around included). */
  var VPb=VH+VPAD,placed=[];
  function hit(r){
    for(var m=0;m<placed.length;m++){var q2=placed[m];
      for(var w=-1;w<=1;w++){var y0=q2[1]+w*VPb,y1=q2[3]+w*VPb;
        if(r[0]<q2[2]+12&&r[2]>q2[0]-12&&r[1]<y1+7&&r[3]>y0-7)return true}}
    return false;
  }
  BN.forEach(function(n){var x=n.nx*VW,y=n.ny*VPb;placed.push([x-n.r-2,y-n.r-2,x+n.r+2,y+n.r+2])});
  for(var lv=2;lv>=0;lv--)LI[lv].forEach(function(i){
    var n=BN[i],x=n.nx*VW,y=n.ny*VPb,w=n.lb.length*.6*LSZ[lv],h=LSZ[lv]/2,e=n.r+4;
    var rr=[x+e,y-h,x+e+w,y+h],ll=[x-e-w,y-h,x-e,y+h],me=placed[i];
    placed[i]=[0,0,0,0];
    var dy=LSZ[lv]+3,ru=[rr[0],rr[1]-dy,rr[2],rr[3]-dy],rd=[rr[0],rr[1]+dy,rr[2],rr[3]+dy];
    n.sd=0;n.oy=0;
    if(!hit(rr)){n.sd=1;placed.push(rr)}
    else if(!hit(ll)){n.sd=-1;placed.push(ll)}
    else if(!hit(ru)){n.sd=1;n.oy=-dy;placed.push(ru)}
    else if(!hit(rd)){n.sd=1;n.oy=dy;placed.push(rd)}
    else if(lv===2){n.sd=1;placed.push(rr)}
    placed[i]=me;
  });
})();
setText("t-nodes",String(BN.length));
BE.forEach(function(e){e.fl=(e.k*29)%100<24;e.pd=7+((e.k*37)%100)/9;e.ph=((e.k*53)%100)/100});
/* NETWORK TRAFFIC — NS independent signals travel node to node along the existing
   connections (BE) and choose their next connection at every node, weighted by
   how busy each connection is (occupancy + decaying load), never straight back
   unless there is no alternative. BLK holds at most 9 blocked connections; a
   blocked connection is a real barrier at its midpoint: signals stop before the X,
   reverse to the node they came from and re-route. The seeded PRNG (R) is never
   touched: traffic uses Math.random, so nodes/edges are exactly as generated. */
var NS=160,ADJ=[],XL=[],BLK=[],RCV=[],WB=[],CC0=0,CC1=0,bkIni=0,bkT0=-1,bkNext=0,
    ST_OPEN=0,ST_PEND=1,ST_BLOCKED=2,ST_RECOVER=3,RECOVER_DUR=.625,
    TR={e:new Int16Array(NS),f:new Int16Array(NS),u:new Float32Array(NS),v:new Float32Array(NS),
        h:new Float32Array(NS),a:new Float32Array(NS),l:new Float32Array(NS),r:new Uint8Array(NS),rv:0,rr:0};
BN.forEach(function(){ADJ.push([])});
BE.forEach(function(e,k){
  var pa=BN[e.a],pb=BN[e.b];
  e.len0=Math.max(40,Math.hypot((pb.nx-pa.nx)*VW,(pb.ny-pa.ny)*(VH+VPAD)));
  e.oc=0;e.ld=0;e.lt=0;e.st=ST_OPEN;e.ba=0;e.cd=0;e.sm=false;e.tc=0;e.recEnd=0;
  ADJ[e.a].push(k);ADJ[e.b].push(k);
});
/* Per-frame node positions and connection control/midpoint geometry, reused by
   drawing, traffic, X markers and visibility checks instead of recomputing. */
var P=[],EGCX=new Float64Array(BE.length),EGCY=new Float64Array(BE.length),
    EGMX=new Float64Array(BE.length),EGMY=new Float64Array(BE.length);
BN.forEach(function(){P.push([0,0])});
function setEdgeState(e,st,t){
  e.st=st;
  if(st===ST_RECOVER)e.recEnd=(t||0)+RECOVER_DUR;
  else if(st===ST_OPEN)e.recEnd=0;
}
function barrierOn(e){return e.st===ST_BLOCKED||e.st===ST_RECOVER}
function edgeClosed(e){return e.st===ST_BLOCKED||e.st===ST_RECOVER}
function barrierStopL(e){return .5-Math.min(.28,20/Math.max(1,e.len0))}
function barrierStopR(e){return 1-barrierStopL(e)}
function trailSpan(e,fw,u,tl,out){
  var sp=fw?u:1-u,
      behind=fw?Math.max(0,sp-tl):Math.min(1,sp+tl),
      lo=Math.min(sp,behind),hi=Math.max(sp,behind);
  if(barrierOn(e)){
    if(sp<.5){
      var bL=Math.max(sp,barrierStopL(e));
      if(hi>bL)hi=bL;
      if(lo>hi)lo=hi;
      if(lo<0)lo=0;
    }else if(sp>.5){
      var bR=Math.min(sp,barrierStopR(e));
      if(lo<bR)lo=bR;
      if(hi<lo)hi=lo;
      if(hi>1)hi=1;
    }else{lo=hi=sp}
  }
  out=out||[0,0];
  out[0]=lo;out[1]=hi;
  return out;
}
(function(){
  var perm=[],q,w,x,i;
  for(q=0;q<BE.length;q++)if(ADJ[BE[q].a].length&&ADJ[BE[q].b].length)perm.push(q);
  for(q=perm.length-1;q>0;q--){w=(Math.random()*(q+1))|0;x=perm[q];perm[q]=perm[w];perm[w]=x}
  for(i=0;i<NS;i++){
    var ei=perm[i%perm.length],e=BE[ei];
    TR.e[i]=ei;TR.f[i]=Math.random()<.5?e.a:e.b;TR.u[i]=Math.random()*.95;
    TR.v[i]=55+Math.random()*85;TR.a[i]=.55+Math.random()*.4;TR.l[i]=14+Math.random()*14;
    e.oc++;
  }
})();
function ldNow(e,t){return e.ld*Math.exp((e.lt-t)/25)}
function pick(node,arr,t){
  var ad=ADJ[node],tot=0,k,e;
  for(k=0;k<ad.length;k++){
    e=BE[ad[k]];
    if(edgeClosed(e)||e.sm||ad[k]===arr){WB[k]=0;continue}
    WB[k]=1/(1+1.2*e.oc+.5*ldNow(e,t));tot+=WB[k];
  }
  if(tot<=0)return(arr>=0&&!edgeClosed(BE[arr])&&!BE[arr].sm)?arr:-1;
  var r=Math.random()*tot;
  for(k=0;k<ad.length;k++){r-=WB[k];if(r<=0&&WB[k]>0)return ad[k]}
  for(k=ad.length-1;k>=0;k--)if(WB[k]>0)return ad[k];
  return -1;
}
function enter(i,ei,from,t){
  var e=BE[ei];
  if(!e||edgeClosed(e)||e.sm)return false;
  TR.e[i]=ei;TR.f[i]=from;TR.u[i]=0;
  e.oc++;e.ld=ldNow(e,t)+1;e.lt=t;
  return true;
}
function stepTraffic(dt,t){
  for(var i=0;i<NS;i++){
    var ei=TR.e[i],nx;
    if(TR.h[i]>0){
      TR.h[i]-=dt;
      if(TR.h[i]<=0&&ei<0){
        if(!(TR.f[i]>=0&&TR.f[i]<BN.length))TR.f[i]=0;
        nx=pick(TR.f[i],-1,t);
        if(nx<0||!enter(i,nx,TR.f[i],t))TR.h[i]=.4;
      }
      continue;
    }
    if(ei<0){
      if(!(TR.f[i]>=0&&TR.f[i]<BN.length))TR.f[i]=0;
      nx=pick(TR.f[i],-1,t);
      if(nx<0||!enter(i,nx,TR.f[i],t))TR.h[i]=.4;
      continue;
    }
    var e=BE[ei];
    if(!e){
      TR.e[i]=-1;TR.h[i]=.4;
      if(!(TR.f[i]>=0&&TR.f[i]<BN.length))TR.f[i]=0;
      continue;
    }
    var u0=TR.u[i],du=TR.v[i]*dt/e.len0,u1=u0+du;
    if(TR.f[i]!==e.a&&TR.f[i]!==e.b){TR.f[i]=e.a;TR.u[i]=1-u0;u0=TR.u[i];u1=u0+du}
    if(barrierOn(e)){
      var fw=TR.f[i]===e.a,sp=fw?u0:1-u0,sp1=fw?sp+du:sp-du,
          stopL=barrierStopL(e),stopR=barrierStopR(e),hit=false,bounceS=0;
      if(fw){if(sp<=.5&&(sp>=stopL||sp1>=stopL)){hit=true;bounceS=stopL}}
      else{if(sp>=.5&&(sp<=stopR||sp1<=stopR)){hit=true;bounceS=stopR}}
      if(hit){
        /* barrier at the X: stop before it, turn back to the node we came from */
        TR.f[i]=fw?e.b:e.a;
        var nfw=TR.f[i]===e.a;
        TR.u[i]=nfw?bounceS:1-bounceS;
        TR.h[i]=.25+Math.random()*.35;TR.r[i]=1;TR.rv++;
        continue;
      }
    }
    if(u1<1){TR.u[i]=u1;continue}
    var node=e.a===TR.f[i]?e.b:e.a;
    e.oc--;e.tc++;
    nx=pick(node,ei,t);
    if(TR.r[i]){TR.r[i]=0;TR.rr++}
    TR.v[i]=Math.max(45,Math.min(150,TR.v[i]*(.85+Math.random()*.3)));
    if(nx<0||!enter(i,nx,node,t)){TR.e[i]=-1;TR.f[i]=node;TR.h[i]=.4}
  }
}
function blkVis(e,P){
  var a=P[e.a],b=P[e.b],x=(a[0]+b[0])/2+VX,y=(a[1]+b[1])/2;
  return x>28&&x<CW-28&&y>28&&y<CH-28;
}
function addBlock(P,t,st){
  for(var n=0;n<80;n++){
    var ei=(Math.random()*BE.length)|0,e=BE[ei];
    if(e.st!==ST_OPEN||e.sm||t<e.cd||e.len0<70||!blkVis(e,P))continue;
    setEdgeState(e,ST_PEND,t);
    BLK.push({e:ei,st:st,end:st+12+Math.random()*28});
    return true;
  }
  return false;
}
function stepBlocks(P,t){
  var k,b,e;
  if(bkT0<0){bkT0=t;bkNext=t+3}
  /* 5 initial blockages, staggered ~0.9 s apart */
  while(bkIni<5&&addBlock(P,t,reduce?t:t+bkIni*.9)){
    if(reduce)BLK[BLK.length-1].end=Infinity;
    bkIni++;
  }
  for(k=BLK.length-1;k>=0;k--){
    b=BLK[k];e=BE[b.e];
    if(!reduce&&b.end===Infinity)b.end=t+12+Math.random()*28;
    if(e.st===ST_PEND&&t>=b.st){setEdgeState(e,ST_BLOCKED,t)}
    else if(e.st===ST_BLOCKED&&t>=b.end){
      setEdgeState(e,ST_RECOVER,t);
      e.cd=t+60;
      BLK.splice(k,1);
      RCV.push(b.e);
    }
  }
  for(k=RCV.length-1;k>=0;k--){
    e=BE[RCV[k]];
    if(e.st===ST_RECOVER&&t>=e.recEnd){setEdgeState(e,ST_OPEN,t);RCV.splice(k,1)}
    else if(e.st!==ST_RECOVER){RCV.splice(k,1)}
  }
  if(!reduce&&bkIni>=5){
    var tgt=t-bkT0>28?6+Math.round(1.5+1.5*Math.sin(t*.09)):Math.min(9,5+Math.floor((t-bkT0)/7));
    if(BLK.length<tgt&&t>=bkNext&&addBlock(P,t,t))bkNext=t+2+Math.random()*4;
  }
}
function ctl(e,a,b,t){
  var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,j=reduce?0:10*(1+E)*Math.sin(t*.8+e.k);
  CC0=(a[0]+b[0])/2-dy/L*j;CC1=(a[1]+b[1])/2+dx/L*j;
}
function blockMark(e,P,t){
  var a=P[e.a],b=P[e.b];
  ctl(e,a,b,t);
  return[.25*a[0]+.5*CC0+.25*b[0],.25*a[1]+.5*CC1+.25*b[1]];
}
function trail(a,b,cx,cy,s0,s1){
  /* quadratic curve a-(cx,cy)-b between s0 and s1, 6 samples, no allocation */
  bx.beginPath();
  for(var k=0;k<=6;k++){
    var u=s0+(s1-s0)*k/6,v=1-u,x=v*v*a[0]+2*v*u*cx+u*u*b[0],y=v*v*a[1]+2*v*u*cy+u*u*b[1];
    k?bx.lineTo(x,y):bx.moveTo(x,y);
  }
  bx.stroke();
}
function updateNodePositions(t,A,scrollShift,VP){
  for(var i=0;i<BN.length;i++){
    var n=BN[i],p=P[i];
    p[0]=n.nx*VW+Math.sin(t*n.a1+n.p1)*A;
    var rawY=n.ny*VP+Math.cos(t*n.a2+n.p2)*A-scrollShift;
    p[1]=((rawY%VP)+VP)%VP-VPAD/2;
  }
}
function updateEdgeGeom(t){
  var eE=1+E;
  for(var k=0;k<BE.length;k++){
    var e=BE[k];
    if(e.sm)continue;
    var a=P[e.a],b=P[e.b],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,
        j=reduce?0:10*eE*Math.sin(t*.8+e.k),
        cx=(a[0]+b[0])/2-dy/L*j,cy=(a[1]+b[1])/2+dx/L*j;
    EGCX[k]=cx;EGCY[k]=cy;
    EGMX[k]=.25*a[0]+.5*cx+.25*b[0];EGMY[k]=.25*a[1]+.5*cy+.25*b[1];
  }
}
if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load("300 8px 'JetBrains Mono'"),document.fonts.load("400 11px 'JetBrains Mono'")]).then(function(){if(reduce)requestStaticRedraw()},function(){});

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
  fc=[];W=pts.map(function(p){return[p[0],p[1]]});
  for(var c=0;c<5;c++){
    var m=1;
    D.forEach(function(p,i){if(p[0]==c)m=Math.min(m,sf[i])});
    fc.push(m);
  }
}
layout();

function qpt(a,c,b,u){var v=1-u;return[v*v*a[0]+2*v*u*c[0]+u*u*b[0],v*v*a[1]+2*v*u*c[1]+u*u*b[1]]}
function seg(a,b,cx,cy,u0,u1){
  bx.beginPath();
  for(var k=0;k<=10;k++){
    var u=u0+(u1-u0)*k/10,v=1-u,
        x=v*v*a[0]+2*v*u*cx+u*u*b[0],y=v*v*a[1]+2*v*u*cy+u*u*b[1];
    k?bx.lineTo(x,y):bx.moveTo(x,y);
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

var fr=0,live=0,last=0,t0=0,go=0,E=0,mx=-999,my=-999,nd=0,tn=0,rafId=0,ftPrev=0,ftT=[],ftD=[],FT_WIN=5000,scrollPct=0,
    OFFS=[],offN=0,TS=[0,0],haloNone=false,resizePending=false,staticPending=false,ticking=false,teleTimer=0,
    heroVisible=true,proofVisible=true,HERO_IO=false,PROOF_IO=false,lastK=NaN;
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

function setStageText(label){setText("t-state",label)}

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

function render(now,measure){
  var raw=now-last,dt=Math.min(.05,raw/1000)||.016;
  last=now;
  /* Frame-rate measurement uses the real interval between frames (raw, in ms),
     separate from the clamped simulation delta. The window is the last FT_WIN ms. */
  if(measure&&!reduce){
    if(ftPrev){
      var mraw=now-ftPrev;
      if(mraw>0){
        ftT.push(now);ftD.push(mraw);
        while(ftT.length>1&&now-ftT[0]>FT_WIN){ftT.shift();ftD.shift()}
      }
    }
    ftPrev=now;
  }
  E*=Math.exp(-dt*.5);
  if(!reduce&&nd&&now-tn<800)E=Math.max(E,ease((now-tn)/800));
  renderBackground(now,dt);
  if(heroVisible)renderHero(now,dt);
}

function renderBackground(now,dt){
  var t=now/1000;
  var scrollShift=window.scrollY*0.18;
  /* Global constellation rendered across entire viewport */
  var bgBase=0.72;
  var A=reduce?0:10+E*28;
  var VP=VH+VPAD;
  updateNodePositions(t,A,scrollShift,VP);
  for(var qi=0;qi<BE.length;qi++){
    var qe=BE[qi];
    qe.sm=Math.abs(P[qe.b][1]-P[qe.a][1])>VH*0.75;
  }
  stepBlocks(P,t);
  XL.length=0;
  for(var qi=0;qi<BE.length;qi++){
    var qe=BE[qi];
    if(reduce)qe.ba=qe.st===ST_BLOCKED?1:0;
    else if(qe.st===ST_BLOCKED){if(qe.ba<1)qe.ba=Math.min(1,qe.ba+dt*2)}
    else if(qe.st===ST_RECOVER){if(qe.ba>0)qe.ba=Math.max(0,qe.ba-dt*1.6)}
    else qe.ba=0;
    if((qe.st===ST_BLOCKED||qe.st===ST_RECOVER)&&qe.ba>0)XL.push(qe);
  }
  if(!reduce)stepTraffic(dt,t);
  updateEdgeGeom(t);
  bx.clearRect(0,0,CW,CH);
  /* Copies of the virtual space needed to cover the viewport (1 on <=1920x1080;
     more only on larger screens, so they never show blank areas). Same scale always. */
  offN=0;
  for(var ky=0;ky<4;ky++){
    var oy=ky*VP;
    if(oy-VPAD/2-60>=CH)break;
    for(var kx=-3;kx<=3;kx++){
      var ox=VX+kx*VW;
      if(ox-60<CW&&ox+VW+60>0){
        var oo=OFFS[offN];
        if(!oo){oo=[0,0];OFFS.push(oo)}
        oo[0]=ox;oo[1]=oy;offN++;
      }
    }
  }
  bx.lineCap="round";bx.lineWidth=.5;
  for(var oi=0;oi<offN;oi++){
    var o=OFFS[oi];
    /* Fixed-scale crop: only translate (DPR scale BS stays 1:1 with CSS pixels). */
    bx.setTransform(BS,0,0,BS,o[0]*BS,o[1]*BS);
    bx.lineWidth=.5;bx.lineCap="round";
    var vx0=-o[0]-60,vx1=CW-o[0]+60,vy0=-o[1]-60,vy1=CH-o[1]+60;
    for(var ei=0;ei<BE.length;ei++){
      var e=BE[ei];
      if(e.sm)continue;
      var a=P[e.a],b=P[e.b];
      if((a[0]<vx0&&b[0]<vx0)||(a[0]>vx1&&b[0]>vx1)||(a[1]<vy0&&b[1]<vy0)||(a[1]>vy1&&b[1]>vy1))continue;
      var pu=reduce?.85:.72+.28*Math.sin(t*1.1+e.k*1.7);
      bx.globalAlpha=bgBase*pu;bx.strokeStyle="#7fa0c4";
      seg(a,b,EGCX[ei],EGCY[ei],0,1);
    }
    if(!reduce){
      /* traffic: faint trail + bright head, one signal per entry of TR */
      bx.lineWidth=1;bx.strokeStyle="#9fc4ee";bx.fillStyle="#e4f1ff";
      for(var si=0;si<NS;si++){
        var sei=TR.e[si];
        if(sei<0){
          var wp=P[TR.f[si]];
          if(wp[0]<vx0||wp[0]>vx1||wp[1]<vy0||wp[1]>vy1)continue;
          bx.globalAlpha=.35;bx.beginPath();bx.arc(wp[0],wp[1],1.5,0,6.283);bx.fill();
          continue;
        }
        var se=BE[sei];
        if(se.sm)continue;
        var sa=P[se.a],sb=P[se.b];
        if((sa[0]<vx0&&sb[0]<vx0)||(sa[0]>vx1&&sb[0]>vx1)||(sa[1]<vy0&&sb[1]<vy0)||(sa[1]>vy1&&sb[1]>vy1))continue;
        var scx=EGCX[sei],scy=EGCY[sei],
            fw=TR.f[si]===se.a,sp=fw?TR.u[si]:1-TR.u[si],tl=TR.l[si]/se.len0,
            ts=trailSpan(se,fw,TR.u[si],tl,TS),s0=ts[0],s1=ts[1],
            sv=1-sp,hx=sv*sv*sa[0]+2*sv*sp*scx+sp*sp*sb[0],hy=sv*sv*sa[1]+2*sv*sp*scy+sp*sp*sb[1];
        bx.globalAlpha=TR.a[si]*.5;trail(sa,sb,scx,scy,s0,s1);
        bx.globalAlpha=TR.h[si]>0?TR.a[si]*.6:TR.a[si];
        bx.beginPath();bx.arc(hx,hy,1.8,0,6.283);bx.fill();
      }
    }
    bx.fillStyle="#7fa0c4";bx.font="300 8px 'JetBrains Mono',monospace";bx.textBaseline="middle";
    for(var ni=0;ni<BN.length;ni++){
      var p=P[ni];
      if(p[0]<vx0||p[0]>vx1||p[1]<vy0||p[1]>vy1)continue;
      var n=BN[ni],al=(reduce?.75:.5+.35*Math.sin(t*1.3+ni*2.1))*bgBase;
      bx.globalAlpha=al*(n.tier===2?1:n.tier===1?.85:.62)*n.br;bx.beginPath();bx.arc(p[0],p[1],n.r,0,6.283);bx.fill();
    }
    /* Blocked connections: red X on the connection's midpoint */
    for(var xi=0;xi<XL.length;xi++){
      var xe=XL[xi],ek=xe.k;
      if(xe.st===ST_OPEN||xe.sm)continue;
      var xa=P[xe.a],xb=P[xe.b];
      if((xa[0]<vx0&&xb[0]<vx0)||(xa[0]>vx1&&xb[0]>vx1)||(xa[1]<vy0&&xb[1]<vy0)||(xa[1]>vy1&&xb[1]>vy1))continue;
      var mx2=EGMX[ek],my2=EGMY[ek];
      bx.globalAlpha=xe.ba*.6;bx.fillStyle="#07090c";bx.beginPath();bx.arc(mx2,my2,7,0,6.283);bx.fill();
      bx.globalAlpha=xe.ba;bx.strokeStyle="#ff4545";bx.lineWidth=1.8;
      bx.beginPath();bx.moveTo(mx2-5,my2-5);bx.lineTo(mx2+5,my2+5);bx.moveTo(mx2-5,my2+5);bx.lineTo(mx2+5,my2-5);bx.stroke();
    }
    bx.fillStyle="#7fa0c4";
    /* Labels: one pass per level (micro level skipped on narrow screens). */
    for(var lv=2;lv>=(NARROW?1:0);lv--){
      bx.font=LFONT[lv];bx.globalAlpha=LAL[lv];
      var list=LI[lv];
      for(var li=0;li<list.length;li++){
        var lni=list[li],ln=BN[lni],lp=P[lni];
        if(!ln.sd||lp[0]<vx0||lp[0]>vx1||lp[1]<vy0||lp[1]>vy1)continue;
        bx.textAlign=ln.sd>0?"left":"right";
        bx.fillText(ln.lb,lp[0]+ln.sd*(ln.r+4),lp[1]+.5+ln.oy);
      }
    }
    bx.textAlign="left";
  }
  bx.setTransform(BS,0,0,BS,0,0);
  bx.globalAlpha=1;
}

function renderHero(now,dt){
  var t=now/1000;
  /* Spiky, soft, randomly wandering halo around hanging cube (idle, visible hero only) */
  if(hc&&!live&&!(NARROW&&(fr++&1))){
    hx.clearRect(0,0,512,512);
    if(!haloNone){hc.style.transform="none";haloNone=true}
    var cx0=256,cy0=256,spikes=48;
    hx.save();
    /* Stable central glow; only the outer edge breathes in smooth waves. */
    hx.filter="blur(10px)";
    hx.beginPath();
    for(var k=0;k<=spikes*2;k++){
      var ang=(k/(spikes*2))*Math.PI*2;
      var wave=reduce?0:(Math.sin(ang*5+t*1.35)*10+Math.sin(ang*9-t*.8)*4);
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
  if(!live)return;
  cx.clearRect(0,0,1280,800);
  var el=reduce?99:(now-t0)/1000;
  if(el>=T0&&!go){go=1;st.classList.add("go")}
  var wp=reduce?2:(el-T0)/DUR,pr=cl(wp),ga=nd?1:0;

  /* Foreground hero constellation: thinner golden lines (0.45px) */
  if(W.length!==pts.length)W=pts.map(function(p){return[p[0],p[1]]});
  for(var wi=0;wi<pts.length;wi++){
    var pp=pts[wi],ww=W[wi];
    ww[0]=pp[0]+(reduce?0:Math.sin(t*2+wi)*E*8);
    ww[1]=pp[1]+(reduce?0:Math.cos(t*1.7+wi)*E*8);
  }
  cx.lineCap="round";cx.lineJoin="round";
  var Lp=pr*TL,vis=sub(0,Lp);
  if(pr>0){
    cx.globalAlpha=.85;cx.strokeStyle="#D9A441";cx.lineWidth=0.45;poly(vis);
    cx.globalAlpha=1;if(pr<1)spark(Lp);
  }
  var ps=reduce?-1:(el-T0-DUR-.3)/1.8,pl=ps>0&&ps<1.03;
  if(pl)spark(Math.min(TL,ps*TL));

  for(var di=0;di<D.length;di++){
    var p=D[di],i=di,w=W[si[i]],lit=cl((wp-sf[i])*40),r=MG[i]/2,fl=pl?cl(1-Math.abs(ps-sf[i])*10):0;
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
  }
  cx.globalAlpha=1;
  for(var vi=0;vi<vs.length;vi++){
    var op=cl((wp-fc[vi])*16),vel=vs[vi];
    if(vel._op!==op){vel._op=op;vel.style.opacity=op}
  }
}

function stopLoop(){if(rafId){cancelAnimationFrame(rafId);rafId=0}ftPrev=0}
function requestTick(){
  if(rafId||document.hidden||ticking)return;
  rafId=requestAnimationFrame(tick);
}
function requestStaticRedraw(){
  if(document.hidden)return;
  staticPending=true;
  requestTick();
}
function tick(now){
  rafId=0;
  if(document.hidden)return;
  ticking=true;
  var resized=false;
  if(resizePending){resizePending=false;resized=true;fit()}
  if(reduce){
    if(staticPending||resized){staticPending=false;render(now,false)}
  }else{
    staticPending=false;
    render(now,true);
  }
  ticking=false;
  if(!reduce&&!document.hidden)requestTick();
  else if(reduce&&(staticPending||resizePending))requestTick();
}
function startLoop(){
  if(document.hidden)return;
  ftT.length=0;ftD.length=0;ftPrev=0;
  last=performance.now();
  if(reduce){
    if(rafId){cancelAnimationFrame(rafId);rafId=0}
    if(resizePending){resizePending=false;fit()}
    staticPending=false;
    render(last,false);
    return;
  }
  requestTick();
}
function syncMotionControl(){
  if(motionBtn){
    var label=reduce?"Resume motion":"Pause motion";
    if(motionBtn.textContent!==label)motionBtn.textContent=label;
    if(motionBtn.hidden!==false)motionBtn.hidden=false;
  }
  var de=document.documentElement;
  if(de&&de.setAttribute)de.setAttribute("data-motion",reduce?"paused":"running");
}
function freezeReducedScene(){
  clearTimers();
  E=0;
  if(live||(st.classList&&st.classList.contains&&st.classList.contains("live"))){
    live=1;
    sg(2);
    st.classList.add("map");
    go=1;
    st.classList.add("go");
    swap();
  }
  /* The reduced state is the same on every visit: five static blocked
     connections, no traffic and no animation loop. */
  for(var i=0;i<BE.length;i++){
    var e=BE[i];
    e.st=ST_OPEN;e.ba=0;e.recEnd=0;e.cd=0;
  }
  BLK.length=0;RCV.length=0;bkIni=0;bkT0=-1;bkNext=0;
}
function applyMotionMode(){
  stopLoop();
  clearTimers();
  syncMotionControl();
  if(reduce){
    stopTelemetry();
    freezeReducedScene();
    startLoop();
  }else{
    startLoop();
    if(proofVisible&&!document.hidden)startTelemetry();
  }
  updateTelemetry();
}
function setEffectiveReduce(next){
  next=!!next;
  if(next===reduce){syncMotionControl();return}
  reduce=next;
  applyMotionMode();
}
function onSystemMotionChange(e){
  sysReduce=!!(e&&e.matches);
  if(userMotion===null)setEffectiveReduce(sysReduce);
  else{syncMotionControl();updateTelemetry()}
}
if(rmQuery.addEventListener)rmQuery.addEventListener("change",onSystemMotionChange);
else if(rmQuery.addListener)rmQuery.addListener(onSystemMotionChange);
if(motionBtn){
  motionBtn.addEventListener("click",function(){
    var next=!reduce;
    userMotion=!next;
    setEffectiveReduce(next);
  });
}
function rectVisible(r){
  if(!r)return true;
  var top=r.top||0,left=r.left||0,
      bottom=r.bottom!==undefined?r.bottom:top+(r.height||0),
      right=r.right!==undefined?r.right:left+(r.width||0);
  return bottom>0&&top<window.innerHeight&&right>0&&left<window.innerWidth;
}
function updateHeroVisibility(){
  if(HERO_IO)return;
  heroVisible=rectVisible(hero&&hero.getBoundingClientRect?hero.getBoundingClientRect():null);
}
function setProofVisible(v){
  v=!!v;
  if(v===proofVisible)return;
  proofVisible=v;
  if(v){if(!document.hidden&&!reduce){updateTelemetry();startTelemetry()}}
  else stopTelemetry();
}
function updateProofVisibility(){
  if(PROOF_IO)return;
  var pe=$("proof");
  setProofVisible(rectVisible(pe&&pe.getBoundingClientRect?pe.getBoundingClientRect():null));
}
function setupObservers(){
  if(typeof IntersectionObserver==="function"){
    if(hero){
      var ho=new IntersectionObserver(function(entries){
        var en=entries[entries.length-1],was=heroVisible;
        heroVisible=!!(en&&en.isIntersecting);
        if(heroVisible&&!was){if(reduce)requestStaticRedraw();else requestTick()}
      },{threshold:0});
      ho.observe(hero);HERO_IO=true;
    }
    var pe=$("proof");
    if(pe){
      var po=new IntersectionObserver(function(entries){
        var en=entries[entries.length-1];
        setProofVisible(!!(en&&en.isIntersecting));
      },{threshold:0});
      po.observe(pe);PROOF_IO=true;
    }
  }
  if(!HERO_IO)updateHeroVisibility();
  if(!PROOF_IO)updateProofVisibility();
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
  /* #hit disappears now: keyboard focus moves to the Back control, the only control left in the hero. */
  $("bk").focus({preventScroll:true});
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
  vs.forEach(function(v){v.style.opacity=0;v._op=0});
  st.classList.add("snap");
  sg(0);
  void st.offsetWidth;
  st.classList.remove("snap");
  if(reduce)requestStaticRedraw();
  /* #bk becomes hidden now: focus goes back to the control that opened the scene. */
  $("hit").focus({preventScroll:true});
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

function scrollPctNow(){
  var maxScroll=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  return Math.round(cl(window.scrollY/maxScroll)*100);
}
function refreshScrollText(){
  var pct=scrollPctNow();
  scrollPct=pct;
  setText("t-scroll",pct+"%");
}
function updateScroll(){
  refreshScrollText();
  if(!HERO_IO)updateHeroVisibility();
  if(!PROOF_IO)updateProofVisibility();
  if(reduce)requestStaticRedraw();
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
  if(k!==lastK){lastK=k;st.style.setProperty("--k",k)}
  fitSub();
  setText("t-vp",window.innerWidth+"×"+window.innerHeight+" @ "+(window.devicePixelRatio||1).toFixed(2)+"x");
  refreshScrollText();
  if(!HERO_IO)updateHeroVisibility();
  if(!PROOF_IO)updateProofVisibility();
}
function queueResize(){resizePending=true;requestTick()}
addEventListener("resize",queueResize,{passive:true});

document.addEventListener("visibilitychange",function(){
  if(document.hidden){stopLoop();stopTelemetry()}
  else{
    if(!HERO_IO)updateHeroVisibility();
    if(!PROOF_IO)updateProofVisibility();
    startLoop();
    if(proofVisible)updateTelemetry();
    startTelemetry();
  }
});
/* TELEMETRY — Proof section: values read from this browser's navigation and
   resource timing entries for this page. No extra requests are made to
   measure them. Over file:// there are no timing entries, so cells say n/a.
   What each cell counts:
   - dom ready / load finished / first contentful paint: the original page load; they do not change.
   - data transferred: sum of transferSize (headers + body) over the HTML page and its resources.
     A cached file reports transferSize 0 but still an encoded size, so it is counted as "from cache".
     An entry with both at 0 is "not reported" (the browser hides it).
   - encoded body: sum of encodedBodySize (compressed body, no headers).
   - resources loaded: the number of resource timing entries, i.e. what the page requested,
     not counting the HTML page itself.
   - frame rate: frames / elapsed time over the last FT_WIN ms, plus the slowest single frame. */
var rmKnown=rmQuery.media!=="not all";
function kb(b){return (b/1024).toFixed(1)+" KB"}
function setSub(id,txt){setText(id,txt)}
function frameStats(){
  var n=ftD.length;
  if(n<20)return null;
  var sum=0,worst=0,slow=0,i,d;
  for(i=0;i<n;i++){d=ftD[i];sum+=d;if(d>worst)worst=d;if(d>50)slow++}
  return{fps:1000*n/sum,worst:worst,slow:slow,n:n};
}
function updateTelemetry(){
  var nav=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];
  var res=(performance.getEntriesByType&&performance.getEntriesByType("resource"))||[];
  setText("t-dom",nav&&nav.domContentLoadedEventEnd?Math.round(nav.domContentLoadedEventEnd)+" ms":"n/a");
  setText("t-load",nav&&nav.loadEventEnd?Math.round(nav.loadEventEnd)+" ms":(nav?"…":"n/a"));
  var paints=performance.getEntriesByType&&performance.getEntriesByType("paint");
  var fp=paints&&paints.filter(function(p){return p.name==="first-contentful-paint"})[0];
  setText("t-fp",fp?Math.round(fp.startTime)+" ms":"not reported");
  setText("t-rm",reduce?"on":(rmKnown?"off":"unknown"));
  setSub("t-rm-sub",reduce?(sysReduce&&userMotion!==true?"animation and traffic are off":"motion paused: animation and traffic are off"):(rmKnown?(userMotion===true&&sysReduce?"full animation (resumed by you)":"full animation"):"this browser does not report it"));
  var overHttp=/^https?:$/.test(location.protocol);
  var entries=nav?[nav].concat(res):res;
  var tr=0,enc=0,cached=0,unrep=0;
  entries.forEach(function(r){
    var t=r.transferSize||0,e=r.encodedBodySize||0;
    tr+=t;enc+=e;
    if(!t&&e)cached++;else if(!t&&!e)unrep++;
  });
  if(overHttp&&entries.length){
    setText("t-size",kb(tr));
    setSub("t-size-sub","encoded body "+kb(enc)+(cached?" · "+cached+" from cache":"")+(unrep?" · "+unrep+" not reported":""));
  }else{
    setText("t-size","n/a");
    setSub("t-size-sub","no timing entries over "+location.protocol);
  }
  setText("t-req",overHttp?String(res.length):"n/a");
  var third=0;
  if(overHttp)res.forEach(function(r){
    try{if(new URL(r.name).origin!==location.origin)third++}catch(e){third++}
  });
  setText("t-third",overHttp?String(third):"n/a");
  var fs=frameStats();
  if(reduce){
    setText("t-fps","static");
    setSub("t-fps-sub",sysReduce&&userMotion!==true?"reduced motion: no animation loop":"motion paused: no animation loop");
  }else if(fs){
    setText("t-fps",Math.round(fs.fps)+" fps");
    setSub("t-fps-sub","slowest frame "+Math.round(fs.worst)+" ms · "+fs.slow+" of "+fs.n+" over 50 ms (last "+(FT_WIN/1000)+" s)");
  }else{
    setText("t-fps","sampling…");
    setSub("t-fps-sub","");
  }
}
function telemetryTick(){
  if(document.hidden||reduce||!proofVisible){if(!proofVisible)stopTelemetry();return}
  updateTelemetry();
}
function startTelemetry(){
  if(teleTimer||document.hidden||reduce||!proofVisible)return;
  teleTimer=setInterval(telemetryTick,1500);
}
function stopTelemetry(){
  if(teleTimer){clearInterval(teleTimer);teleTimer=0}
}

/* PROOF TEST BUTTONS — each runs a real check in this tab and writes the
   result into #t-result. Nothing is sent anywhere. */
function tOut(msg){setText("t-result",msg)}
if($("t-btn-measure"))$("t-btn-measure").addEventListener("click",function(){
  updateTelemetry();
  /* This reads the browser's timing entries again. It does not reload or re-run the page load. */
  tOut("Readings refreshed from the browser's timing entries. Dom ready ("+$("t-dom").textContent+"), load finished ("+$("t-load").textContent+") and first contentful paint ("+$("t-fp").textContent+") belong to this page's original load and stay the same until you reload the page. Data transferred, resources loaded and frame rate are current as of now.");
});
if($("t-btn-network"))$("t-btn-network").addEventListener("click",function(){
  var breaks=BE.filter(function(e){return e.st===ST_BLOCKED}).length;
  if(reduce)tOut("Simulated network illustration: "+BN.length+" generated nodes · "+BE.length+" connections · "+breaks+" blocked, drawn static (the red × on the map) · 0 signals moving: reduced motion or the Pause motion control turns the traffic off. Generated in this browser for the animation; not real infrastructure or network measurements.");
  else tOut("Simulated network illustration: "+BN.length+" generated nodes · "+BE.length+" connections · "+breaks+" blocked right now (the red × on the map) · "+NS+" animated signals moving between nodes. Generated in this browser for the animation; not real infrastructure or network measurements.");
});
if($("t-btn-third"))$("t-btn-third").addEventListener("click",function(){
  var res=(performance.getEntriesByType&&performance.getEntriesByType("resource"))||[];
  if(!/^https?:$/.test(location.protocol)){tOut("No resource timing over "+location.protocol+" — serve the page over http(s) and run this again.");return}
  var third=res.filter(function(r){try{return new URL(r.name).origin!==location.origin}catch(e){return true}});
  tOut(third.length?third.length+" third-party request(s) on this load: "+third.map(function(r){try{return new URL(r.name).origin}catch(e){return r.name}}).join(", "):"0 third-party requests — all "+res.length+" resources on this load came from "+location.origin+".");
});
if($("t-btn-fonts"))$("t-btn-fonts").addEventListener("click",function(){
  /* Read-only. This check never loads, requests or triggers any font itself: it reports what the
     page's own @font-face rules did on their own, plus the font requests the browser logged. */
  if(!document.fonts||!document.fonts.forEach){tOut("This browser does not expose the Font Loading API, so fonts cannot be inspected this way.");return}
  var c={loaded:0,loading:0,unloaded:0,error:0},bad=[];
  document.fonts.forEach(function(f){
    c[f.status]=(c[f.status]||0)+1;
    if(f.status==="error")bad.push(f.family.replace(/['"]/g,"")+" "+f.weight);
  });
  var total=c.loaded+c.loading+c.unloaded+c.error;
  var res=(performance.getEntriesByType&&performance.getEntriesByType("resource"))||[];
  var files=res.filter(function(r){return /\.woff2?(\?|$)/.test(r.name)});
  var local=files.filter(function(r){try{var u=new URL(r.name);return u.origin===location.origin&&/\/assets\/fonts\//.test(u.pathname)}catch(e){return false}}).length;
  var google=res.filter(function(r){return /fonts\.(googleapis|gstatic)\.com/.test(r.name)}).length;
  if(!total){tOut("No @font-face rules were found, so there is nothing to inspect.");return}
  var msg=c.loaded+" of "+total+" declared font files are loaded, "+local+" font request(s) from assets/fonts/ on this address and "+google+" to Google Fonts. "+
    "The other "+(total-c.loaded)+" are declared but not needed by this page's text so far; this check does not load them.";
  if(c.error)msg=c.error+" font file(s) failed to load ("+bad.join(", ")+"): the page is falling back to system fonts. "+c.loaded+" of "+total+" loaded, "+google+" request(s) to Google Fonts.";
  else if(c.loading)msg+=" "+c.loading+" still loading: run the check again in a moment.";
  tOut(msg);
});

if(document.fonts&&document.fonts.load)document.fonts.load("300 26px 'Space Grotesk'").then(fitSub,function(){});
window.addEventListener("load",fitSub);
sg(0);
setupObservers();
fit();
updateScroll();
syncMotionControl();
updateTelemetry();
startTelemetry();
startLoop();
/* Add .js only after initialization succeeds; if this script fails to load or
   throws earlier, the CSS fallback keeps the hero message visible. */
document.documentElement.classList.add("js");
})();
