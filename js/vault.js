(function(){
"use strict";

/* Accordions: all closed by default, buttons carry aria-expanded/aria-controls. */
var buttons=[].slice.call(document.querySelectorAll("article button[aria-controls]"));
var heightHook=null;
function setOpen(btn,open){
  var panel=document.getElementById(btn.getAttribute("aria-controls"));
  if(!panel)return;
  btn.setAttribute("aria-expanded",open?"true":"false");
  panel.hidden=!open;
  if(heightHook)heightHook();
}
buttons.forEach(function(btn){
  setOpen(btn,false);
  btn.addEventListener("click",function(){
    setOpen(btn,btn.getAttribute("aria-expanded")!=="true");
  });
});

/* Chapter indicator (decorative, aria-hidden) on wide screens only. */
var rail=document.querySelector(".rail");
if(rail){
  var current="";
  var updateRail=function(){
    var mid=window.innerHeight/2,found=null;
    var chapters=document.querySelectorAll(".ch");
    for(var i=0;i<chapters.length;i++){
      var r=chapters[i].getBoundingClientRect();
      if(r.top<mid&&r.bottom>mid){found=chapters[i];break}
    }
    if(!found){
      if(current){current="";rail.classList.remove("show")}
      return;
    }
    if(found.id===current)return;
    current=found.id;
    var tpl=found.querySelector("template.rb");
    rail.innerHTML="<b>"+current+"</b>"+(tpl?tpl.innerHTML:"");
    rail.classList.add("show");
  };
  addEventListener("scroll",updateRail,{passive:true});
  addEventListener("resize",updateRail,{passive:true});
  updateRail();
}

/* VAULT background: a constant-size, vertically layered neural network that
   spans the full document height. Node geometry is generated for the maximum
   expanded page height (all accordion panels open); the canvas itself is
   resized to the current content height so it scrolls with the page and always
   covers the complete content. The viewport only crops it, never scales it. */
function createVaultNetwork(){
  var canvas=document.getElementById("vault-net");
  if(!canvas||!canvas.getContext)return null;
  var ctx=canvas.getContext("2d");
  if(!ctx)return null;

  var VW=3200,LAYERS=12,
      CW=0,CH=0,canvasHeight=1,BS=1,
      reduce=true,running=false,rafId=0,last=0,
      ptrTX=0,ptrTY=0,ptrX=0,ptrY=0,
      ptrAmp=0,curCX=0,curCY=0,targetCX=0,targetCY=0,hasPointer=false,
      pe=0,lastPX=0,lastPY=0,hasLastP=false,
      heightRaf=0,resizeTimer=0,
      maxHeight=4600,canvasReady=false,
      nodes=[],layers=[],edges=[],entryEdges=[],particles=[];

  function rnd(a){
    return function(){
      a|=0;a=a+0x6D2B79F5|0;
      var t=Math.imul(a^a>>>15,1|a);
      t=t+Math.imul(t^t>>>7,61|t)^t;
      return((t^t>>>14)>>>0)/4294967296;
    };
  }

  function contentHeight(){
    var prev=canvas.style.height;
    canvas.style.height="0px";
    var h=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight);
    canvas.style.height=prev;
    return Math.max(1,Math.round(h));
  }
  function measureMaxHeight(){
    var panels=[].slice.call(document.querySelectorAll("article .panel")),
        states=[],i,
        sx=window.scrollX||0,sy=window.scrollY||0,
        prev=canvas.style.height;
    canvas.style.height="0px";
    for(i=0;i<panels.length;i++){states[i]=panels[i].hidden;panels[i].hidden=false}
    var h=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight);
    for(i=0;i<panels.length;i++)panels[i].hidden=states[i];
    canvas.style.height=prev;
    if((window.scrollX||0)!==sx||(window.scrollY||0)!==sy){
      var de=document.documentElement,bd=document.body,
          sb1=de.style.scrollBehavior,sb2=bd.style.scrollBehavior;
      de.style.scrollBehavior="auto";bd.style.scrollBehavior="auto";
      window.scrollTo(sx,sy);
      de.style.scrollBehavior=sb1;bd.style.scrollBehavior=sb2;
    }
    return Math.max(1,Math.round(h));
  }

  function nearest(list,y,depth){
    var lo=0,hi=list.length-1;
    if(hi<0)return [];
    while(lo<hi){
      var mid=(lo+hi)>>1;
      if(list[mid].y<y)lo=mid+1;else hi=mid;
    }
    var start=Math.max(0,Math.min(list.length-depth,lo-((depth/2)|0))),
        c=list.slice(start,start+depth);
    c.sort(function(p,q){return Math.abs(p.y-y)-Math.abs(q.y-y)});
    return c;
  }

  function generateNetwork(H){
    maxHeight=Math.max(1200,Math.round(H));
    var R=rnd(37),
        COUNTS=[18,22,20,24,19,21,20,23,18,22,21,19],
        X0=210,X1=VW-210,
        stepX=(X1-X0)/(LAYERS-1),
        factor=maxHeight/4600;
    nodes=[];layers=[];edges=[];entryEdges=[];particles=[];

    for(var lk=0;lk<LAYERS;lk++){
      var row=[],cnt=Math.max(4,Math.round(COUNTS[lk]*factor)),
          xBase=X0+lk*stepX,
          top=-120,span=maxHeight+240,
          stepY=span/cnt;
      for(var ni=0;ni<cnt;ni++){
        var baseY=top+(ni+.5)*stepY,
            y=baseY+(R()-.5)*stepY*.62,
            x=xBase+(R()-.5)*46;
        var anchor=R()<0.075,
            n={id:nodes.length,layer:lk,x:x,y:y,px:x,py:y,
               r:(.86+R()*.58)+(anchor?.14:0),
               a:Math.min(1,2*((.33+R()*.18)+(anchor?.07:0))),
               active:R()<(0.09+((lk%3)*0.025)),
               ph:R()*6.283,sp:.24+R()*.34,
               heat:0,out:[],label:"",side:1};
        if(R()<0.032){
          var len=3+((R()*3)|0),bits="";
          for(var bi=0;bi<len;bi++)bits+=R()<.5?"0":"1";
          n.label=bits;n.side=R()<.5?1:-1;
        }
        nodes.push(n);row.push(n);
      }
      row.sort(function(p,q){return p.y-q.y});
      layers.push(row);
    }

    var edgeKeys={};
    function addEdge(a,b,skip){
      if(!a||!b||a===b)return;
      var key=a.id+">"+b.id;
      if(edgeKeys[key])return;
      edgeKeys[key]=true;
      var dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy)),
          e={a:a,b:b,len:len,k:edges.length,
             curv:(R()-.5)*.07,
             alpha:(skip?.56:.64+R()*.32)};
      edges.push(e);a.out.push(e);
      if(a.layer===0)entryEdges.push(e);
    }
    for(var lk2=0;lk2<LAYERS-1;lk2++){
      var A=layers[lk2],B=layers[lk2+1],C=lk2+2<LAYERS?layers[lk2+2]:null;
      for(var ai=0;ai<A.length;ai++){
        var a=A[ai],
            near=nearest(B,a.y,Math.min(B.length,7)),
            used={};
        if(!near.length)continue;
        var b1=near[(R()*Math.min(2,near.length))|0];
        addEdge(a,b1);used[b1.id]=1;
        var extra=1+((R()*3)|0);
        for(var ex=0;ex<extra;ex++){
          var pool=[],pi;
          for(pi=0;pi<near.length;pi++)if(!used[near[pi].id])pool.push(near[pi]);
          if(!pool.length)break;
          var reach=R()<0.24?Math.min(pool.length,7):Math.min(pool.length,3),
              b2=pool[(R()*reach)|0];
          used[b2.id]=1;addEdge(a,b2);
        }
        if(C&&R()<0.045){
          var cy=nearest(C,a.y,Math.min(C.length,3));
          if(cy.length)addEdge(a,cy[(R()*cy.length)|0],true);
        }
      }
    }
    if(!entryEdges.length)entryEdges=edges.slice(0,Math.max(1,edges.length));

    var NS=Math.max(28,Math.round(28*factor));
    for(var pi2=0;pi2<NS;pi2++){
      if(!edges.length)break;
      particles.push({e:edges[(R()*edges.length)|0],t:R()*.94,
        sp:32+R()*30,a:.54+R()*.22,len:16+R()*20,rad:1.25+R()*.32});
    }
  }

  function sizeCanvas(){
    CW=window.innerWidth;CH=window.innerHeight;
    var h=Math.max(1,Math.round(canvasHeight)),
        area=CW*h,
        dpr=Math.min(window.devicePixelRatio||1,2),
        scale=Math.min(dpr,Math.sqrt(18000000/Math.max(1,area)),60000/h);
    scale=Math.max(.25,scale);
    BS=scale;
    var bw=Math.max(1,Math.floor(CW*scale)),
        bh=Math.max(1,Math.floor(h*scale));
    if(canvas.width!==bw||canvas.height!==bh){
      canvas.width=bw;canvas.height=bh;
    }
  }

  function stepParticles(dt){
    for(var i=0;i<nodes.length;i++){
      var n=nodes[i];
      if(n.heat>0.004)n.heat*=Math.exp(-dt*.95);
      else n.heat=0;
    }
    for(var p=0;p<particles.length;p++){
      var s=particles[p],e=s.e;
      s.t+=(s.sp*dt)/e.len;
      var guard=0;
      while(s.t>=1&&guard++<4){
        s.t-=1;
        var b=e.b;
        b.heat=Math.min(1,b.heat+.95);
        if(b.out.length)s.e=b.out[(Math.random()*b.out.length)|0];
        else{s.e=entryEdges[(Math.random()*entryEdges.length)|0];s.t=0}
        e=s.e;
      }
    }
  }

  function draw(t,dt){
    if(!canvasReady)return;
    var i,sy=window.scrollY||window.pageYOffset||0;
    if(!reduce){
      var k=1-Math.exp(-dt*2.8),kp=1-Math.exp(-dt*5.5);
      ptrX+=(ptrTX-ptrX)*k;ptrY+=(ptrTY-ptrY)*k;
      ptrAmp+=((hasPointer?1:0)-ptrAmp)*kp;
      curCX+=(targetCX-curCX)*kp;curCY+=(targetCY-curCY)*kp;
      pe*=Math.exp(-dt*.5);
      if(pe<.001)pe=0;
    }else{
      ptrX=0;ptrY=0;ptrAmp=0;pe=0;
    }
    var originX=(CW-VW)/2-ptrX*14,
        yShift=-ptrY*10,
        pvx=curCX-originX,
        pvy=sy+curCY-yShift,
        R2=190*190,inf=reduce?0:ptrAmp;

    var swayAmp=reduce?0:pe*16;
    for(i=0;i<nodes.length;i++){
      var n=nodes[i];
      n.px=n.x;n.py=n.y;
      if(swayAmp>0.01){
        n.px+=Math.sin(t*(.65+n.sp*1.1)+n.ph)*swayAmp;
        n.py+=Math.cos(t*(.55+n.sp)+n.ph*1.37)*swayAmp;
      }
      if(inf>0.01){
        var dx=n.px-pvx,dy=n.py-pvy,d2=dx*dx+dy*dy;
        if(d2<R2&&d2>0.01){
          var d=Math.sqrt(d2),f=1-d/190,push=5.2*f*f*inf;
          n.px+=dx/d*push;n.py+=dy/d*push;
        }
      }
    }

    /* Clear only the visible document slice; the rest of the full-page canvas
       keeps its own coordinates and scrolls naturally with the document. */
    ctx.setTransform(BS,0,0,BS,0,0);
    ctx.clearRect(0,sy-340,CW,CH+680);
    ctx.setTransform(BS,0,0,BS,originX*BS,yShift*BS);
    ctx.lineCap="round";

    var vx0=-originX-160,vx1=CW-originX+160,
        vy0=sy-380-yShift,vy1=sy+CH+380-yShift;

    /* Fine layered connections */
    ctx.strokeStyle="#8fb3d9";
    ctx.lineWidth=.5;
    for(i=0;i<edges.length;i++){
      var e=edges[i],a=e.a,b=e.b;
      if(((a.px<vx0&&b.px<vx0)||(a.px>vx1&&b.px>vx1)||
          (a.py<vy0&&b.py<vy0)||(a.py>vy1&&b.py>vy1)))continue;
      var cx=(a.px+b.px)/2-(b.py-a.py)*e.curv,
          cy=(a.py+b.py)/2+(b.px-a.px)*e.curv;
      ctx.globalAlpha=e.alpha*(reduce?.94:.86+.14*Math.sin(t*.24+e.k*1.61));
      ctx.beginPath();
      ctx.moveTo(a.px,a.py);
      ctx.quadraticCurveTo(cx,cy,b.px,b.py);
      ctx.stroke();
      if(!reduce&&a.heat>.01){
        ctx.globalAlpha=a.heat*.48;
        ctx.stroke();
      }
    }

    /* Sparse binary detail, kept in the neutral structural tone */
    ctx.fillStyle="#8fb3d9";
    ctx.font="300 8px 'JetBrains Mono',monospace";
    ctx.textBaseline="middle";
    ctx.globalAlpha=.92;
    for(i=0;i<nodes.length;i++){
      var ln=nodes[i];
      if(!ln.label||ln.px<vx0||ln.px>vx1||ln.py<vy0||ln.py>vy1)continue;
      ctx.textAlign=ln.side>0?"left":"right";
      ctx.fillText(ln.label,ln.px+ln.side*(ln.r+4),ln.py+.5);
    }
    ctx.textAlign="left";

    /* Nodes: neutral by default; a brief warm activation on visited paths */
    for(i=0;i<nodes.length;i++){
      var nd=nodes[i];
      if(nd.px<vx0||nd.px>vx1||nd.py<vy0||nd.py>vy1)continue;
      var nr=nd.r,na=nd.a,hot=!reduce&&nd.heat>.012;
      if(!reduce&&nd.active)na*=.88+.12*Math.sin(t*nd.sp+nd.ph);
      if(hot){
        na=Math.min(.88,nd.a+nd.heat*.34);
        nr+=nd.heat*.22;
        ctx.fillStyle="#E3B04B";
      }else{
        ctx.fillStyle="#8fb3d9";
      }
      ctx.globalAlpha=na;
      ctx.beginPath();
      ctx.arc(nd.px,nd.py,nr,0,6.283);
      ctx.fill();
    }

    /* Signals travel through selected connections; yellow is reserved for
       these few active paths and the nodes they wake. */
    if(!reduce){
      for(i=0;i<particles.length;i++){
        var pt=particles[i],pe2=pt.e,pa=pe2.a,pb=pe2.b;
        if((pa.px<vx0&&pb.px<vx0)||(pa.px>vx1&&pb.px>vx1)||
           (pa.py<vy0&&pb.py<vy0)||(pa.py>vy1&&pb.py>vy1))continue;
        var pcx=(pa.px+pb.px)/2-(pb.py-pa.py)*pe2.curv,
            pcy=(pa.py+pb.py)/2+(pb.px-pa.px)*pe2.curv,
            s1=Math.min(1,pt.t),
            s0=Math.max(0,s1-pt.len/pe2.len);
        if(s1>s0){
          ctx.globalAlpha=Math.min(1,pt.a*1.36);
          ctx.strokeStyle="#E3B04B";
          ctx.lineWidth=.65;
          ctx.beginPath();
          for(var q=0;q<=4;q++){
            var u=s0+(s1-s0)*q/4,v=1-u,
                qx=v*v*pa.px+2*v*u*pcx+u*u*pb.px,
                qy=v*v*pa.py+2*v*u*pcy+u*u*pb.py;
            q?ctx.lineTo(qx,qy):ctx.moveTo(qx,qy);
          }
          ctx.stroke();
        }
        var hu=1-s1,
            hx=hu*hu*pa.px+2*hu*s1*pcx+s1*s1*pb.px,
            hy=hu*hu*pa.py+2*hu*s1*pcy+s1*s1*pb.py;
        ctx.globalAlpha=pt.a;
        ctx.fillStyle="#E3B04B";
        ctx.beginPath();
        ctx.arc(hx,hy,pt.rad,0,6.283);
        ctx.fill();
      }
    }
    ctx.globalAlpha=1;
  }

  function frame(now){
    if(!running)return;
    if(!last)last=now;
    var dt=Math.min(.05,(now-last)/1000)||.016;
    last=now;
    stepParticles(dt);
    draw(now/1000,dt);
    rafId=requestAnimationFrame(frame);
  }
  function start(){
    if(running||reduce||document.hidden)return;
    running=true;last=0;
    rafId=requestAnimationFrame(frame);
  }
  function stop(){
    if(rafId){cancelAnimationFrame(rafId);rafId=0}
    running=false;last=0;
  }
  function refreshCanvasHeight(){
    var h=contentHeight();
    if(h!==canvasHeight||canvas.style.height!==h+"px"){
      canvasHeight=h;
      canvas.style.height=h+"px";
      sizeCanvas();
      draw(performance.now()/1000,0);
    }
  }
  function scheduleHeightRefresh(){
    if(heightRaf)return;
    heightRaf=requestAnimationFrame(function(){
      heightRaf=0;
      refreshCanvasHeight();
    });
  }
  function setMotion(on){
    var next=!on;
    if(next===reduce&&!running&&rafId===0&&next)return;
    reduce=next;
    stop();
    if(reduce){
      hasPointer=false;ptrTX=ptrTY=0;ptrX=ptrY=0;ptrAmp=0;pe=0;
      for(var i=0;i<nodes.length;i++)nodes[i].heat=0;
      draw(0,0);
    }else{
      start();
    }
  }

  function onPointerMove(e){
    if(e.pointerType==="touch")return;
    var x=e.clientX,y=e.clientY;
    if(hasLastP){
      var md=Math.hypot(x-lastPX,y-lastPY);
      if(md>2)pe=Math.min(1,pe+Math.min(md,200)/700);
    }
    lastPX=x;lastPY=y;hasLastP=true;
    hasPointer=true;
    targetCX=x;targetCY=y;
    ptrTX=Math.max(-1,Math.min(1,(x-CW/2)/(CW/2||1)));
    ptrTY=Math.max(-1,Math.min(1,(y-CH/2)/(CH/2||1)));
  }
  function onPointerLeave(){
    hasPointer=false;ptrTX=0;ptrTY=0;
  }
  function onScroll(){
    if(canvasReady)draw(performance.now()/1000,0);
  }
  function rebuildForSize(){
    var h=measureMaxHeight();
    if(Math.abs(h-maxHeight)>1)generateNetwork(h);
    refreshCanvasHeight();
    sizeCanvas();
    draw(performance.now()/1000,0);
  }
  function onResize(){
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(rebuildForSize,120);
  }

  window.addEventListener("pointermove",onPointerMove,{passive:true});
  document.addEventListener("mouseleave",onPointerLeave);
  window.addEventListener("blur",onPointerLeave);
  window.addEventListener("resize",onResize,{passive:true});
  window.addEventListener("scroll",onScroll,{passive:true});
  document.addEventListener("visibilitychange",function(){
    if(document.hidden)stop();
    else if(!reduce)start();
  });

  CW=window.innerWidth;CH=window.innerHeight;
  canvasHeight=contentHeight();
  canvas.style.height=canvasHeight+"px";
  generateNetwork(measureMaxHeight());
  canvasReady=true;
  sizeCanvas();
  syncHeightFromContent();
  draw(0,0);

  var ro=null;
  if(window.ResizeObserver){
    ro=new ResizeObserver(function(){scheduleHeightRefresh()});
    var mainEl=document.querySelector("main");
    if(mainEl)ro.observe(mainEl);
  }
  if(document.fonts&&document.fonts.load){
    Promise.all([
      document.fonts.load("300 8px 'JetBrains Mono'")
    ]).then(function(){rebuildForSize()},function(){});
  }
  if(document.fonts&&document.fonts.ready){
    document.fonts.ready.then(function(){rebuildForSize()},function(){});
  }
  function syncHeightFromContent(){
    var h=contentHeight();
    if(h!==canvasHeight||canvas.style.height!==h+"px"){
      canvasHeight=h;
      canvas.style.height=h+"px";
      sizeCanvas();
    }
  }
  return {setMotion:setMotion,refreshHeight:function(){scheduleHeightRefresh()}};
}

/* Footer Pause motion control: same visit-only behaviour and reduced-motion respect. */
var net=createVaultNetwork();
if(net)heightHook=net.refreshHeight;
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
  if(net)net.setMotion(!reduce);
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
