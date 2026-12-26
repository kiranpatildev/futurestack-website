'use client';

import { useEffect } from 'react';
import { preload } from 'react-dom';
import type { createEngine, Frame } from './light-engine';

const clamp=(x:number)=>Math.max(0,Math.min(1,x));
function ease(x:number){ x=clamp(x);return x*x*(3-2*x); }
const between=(y:number,a:number,b:number)=>clamp((y-a)/Math.max(1,b-a));

export function StackPlayer() {
  preload('/images/stack-light.webp',{as:'image',fetchPriority:'high'});
  useEffect(start,[]);
  return null;
}

function start(){
  const root=document.querySelector<HTMLElement>('.light-story')!;
  const get=(selector:string)=>root.querySelector<HTMLElement>(selector)!;
  const stage=get('.light-stage');
  const progress=get('.light-progress');
  const canvas=stage.querySelector('canvas')!;
  const debug=stage.querySelector('output')!;
  const pause=root.querySelector<HTMLButtonElement>('#light-pause')!;
  const productStage=get('.product-stage');
  const decks=Array.from(productStage.querySelectorAll<HTMLElement>('.product-deck'),el=>({
    el, art:el.querySelector<HTMLCanvasElement>('.chapter-art canvas')!,
    width:0,
  }));
  let productStart=0,productEnd=0,current=-1,started=0,drawn=-1;
  let source:Float32Array|undefined, positions:Float32Array|undefined;
  const object=get('.light-object');
  const layers=root.querySelectorAll<HTMLButtonElement>('[data-layer]');
  const bands=root.querySelectorAll<HTMLElement>('[data-band]');
  const previews=root.querySelectorAll<HTMLElement>('.layer-preview');
  const stack=get('.light-stack');
  const previewSymbol=stack.querySelector('.layer-symbol use')!;
  const photo=get('.light-photo');
  const photoTrack=get('.light-connect');
  const caption=get('.photo-message');
  const enterprise=get('.light-enterprise [data-anchor]');
  const signature=get('.light-signature');
  const abort=new AbortController();
  const options={signal:abort.signal,passive:true};
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const boxes=new Float32Array(18);
  const v:Frame={scene:0,open:0,hovered:-1,selected:-1,lift:0,assembly:0,tiltX:0,tiltY:0,pulse:-.3,
    boxes,photoOpacity:0,photoWidth:0,photoHeight:0,captionPhase:0,captionScale:1,captionX:0,captionY:0};
  let engine:ReturnType<typeof createEngine>;
  let loading=false,available=false,paused=false,visible=false,dirty=true;
  let frame=0,last=0,h=0,top=0,previous=-1,selected=-1,hover=-1;
  let morphY=0,following=false;
  let letterFill=-1;
  let end=0,stackY=0,photoStart=0,photoPin=0,photoCenter=0,signatureY=0,enterpriseY=0,photoHold=0;
  let pulseStarted=false,initialHash=true,heroEnd=0,cleared=false;
  let introPlaying=!!document.querySelector('#fs-intro[open]:not([data-landing])');
  let landing=!!document.querySelector('#fs-intro[data-landing]');
  let arrival=performance.now(),tiltX=0,tiltY=0;
  try{
    paused=sessionStorage.getItem('fsMotionPaused')==='1';
  }catch{/* Storage is optional. */}
  const staticMode=()=>reduce.matches||paused||!available;
  function mode(){
    // Adding or removing the photo's sticky travel changes all later offsets.
    // Preserve the visible content even if the visitor has left the URL anchor.
    const before=productStage.getBoundingClientRect().top;
    if(reduce.matches||paused)v.assembly=1;
    if(staticMode())stack.removeAttribute('data-working');
    root.toggleAttribute('data-gpu',!staticMode());
    root.toggleAttribute('data-static',staticMode());
    root.toggleAttribute('data-paused',paused);
    pause.hidden=reduce.matches||!available;
    pause.toggleAttribute('data-paused',paused);
    if(before<=stage.getBoundingClientRect().top+1){
      const shift=productStage.getBoundingClientRect().top-before;
      if(Math.abs(shift)>.5)window.scrollBy({top:shift,behavior:'instant'});
    }
    dirty=true;
    wake();
  }

  function measure(scroll:number){
    const stageRect=stage.getBoundingClientRect();
    top=parseFloat(getComputedStyle(stage).top);
    h=stageRect.height;
    const w=stageRect.width;
    end=root.getBoundingClientRect().bottom+scroll-top-h;
    const locate=(el:HTMLElement,i:number)=>{
      const r=el.getBoundingClientRect();
      boxes[i*3]=r.left+r.width/2;
      boxes[i*3+2]=r.width/600;
      return r.top+scroll-top+r.height/2;
    };
    stackY=locate(stack,0);
    const track=photoTrack.getBoundingClientRect();
    const rect=photo.getBoundingClientRect();
    // On tall screens, keep the plates intact while the entire stack is visible.
    const travel=Math.min(h*.72,rect.height*.95);
    const stackTop=stack.getBoundingClientRect().top;
    const pinTop=top+Math.max(0,Math.min((h-rect.height)/2,track.top-stackTop-travel));
    heroEnd=track.top+scroll-top;
    photoPin=track.top+scroll-pinTop;
    photoCenter=pinTop-top+rect.height/2;
    // Keep the mobile list clear. The photograph develops in its own bounds.
    photoStart=Math.max(stackY-h*.34,photoPin-travel);
    if(w<=620)photoStart=Math.max(photoStart,stackY+boxes[2]*280);
    photoHold=track.height-rect.height;
    v.captionScale=parseFloat(getComputedStyle(caption).fontSize)/100;
    v.captionX=caption.offsetLeft-rect.width/2;
    v.captionY=caption.offsetTop-rect.height/2;
    boxes[3]=rect.left+rect.width/2;
    v.photoWidth=rect.width;v.photoHeight=rect.height;
    boxes[5]=Math.max(rect.width/600,rect.height*640/(427*600));

    const productRect=productStage.getBoundingClientRect();
    productStart=productRect.top+scroll-top;
    productEnd=productRect.bottom+scroll-top;
    const artWidth=productStage.querySelector<HTMLCanvasElement>('.product-deck:not([hidden]) canvas')!.clientWidth;
    for(const deck of decks)deck.width=artWidth*2;
    drawn=-1;
    enterpriseY=locate(enterprise,3);
    signatureY=locate(signature,5);
    photo.style.setProperty('--photo-top',pinTop+'px');
    engine?.resize(w,h);
    dirty=false;
    if(initialHash){
      initialHash=false;
      const anchor=document.getElementById(location.hash.slice(1));
      if(anchor && root.contains(anchor))anchor.scrollIntoView({behavior:'instant'});
    }
  }

  function syncReveals(){
    // Let the dots resolve into native type, then release the fill before
    // the individual particles drift away. The phase also runs in reverse.
    const phase=v.captionPhase;
    const fill=.68*ease((phase-.76)/.21)*(1-ease((phase-1)/.14));
    if(fill!==letterFill){
      caption.style.setProperty('--letter-fill',String(fill));
      letterFill=fill;
    }
  }

  function updateProducts(y:number,now:number){
    const active=Number(productStage.dataset.active);
    const deck=decks[active];
    const points=engine?.cards[active];
    if(staticMode() || !points || y < productStart-h*.75 || y > productEnd){
      current=-1;
      positions=undefined;
      return false;
    }
    if(current!==active){
      // Capture the last painted frame so rapid tab changes never snap to an intermediate icon.
      source=positions;
      positions=new Float32Array(points.length);
      current=active;
      started=now;
      drawn=-1;
    }
    if(!deck.width || !positions)return false;
    const phase=clamp((now-started)/(source?720:930));
    if(phase===drawn)return phase<1;
    const ctx=deck.art.getContext('2d');
    if(!ctx)return false;
    drawn=phase;
    if(deck.art.width!==deck.width){
      deck.art.width=deck.width;
      deck.art.height=Math.round(deck.width*440/600);
    }
    ctx.clearRect(0,0,deck.art.width,deck.art.height);
    const scale=deck.width/600;
    const dot=Math.max(1.7,scale*4.6);
    const colors=['#141b3c','#2337c6','#e8890c'];
    for(let j=0;j<points.length;j+=4){
      const x=points[j],z=points[j+1],seed=points[j+2];
      const t=ease((phase-.23*(x/600+.5)-.09*(seed+1)/2)/.68);
      const arc=4*t*(1-t);
      const startX=source?source[j]:seed*285;
      const startY=source?source[j+1]:((j*73)%420)-210;
      positions[j]=x+(startX-x)*(1-t)+arc*seed*44;
      positions[j+1]=z+(startY-z)*(1-t)+arc*seed*72;
      positions[j+2]=(source?source[j+2]*(1-t):0)+t;
      positions[j+3]=source && t<.5?source[j+3]:points[j+3];
      ctx.globalAlpha=positions[j+2]*(1-.57*arc);
      ctx.fillStyle=colors[positions[j+3]];
      ctx.fillRect((300+positions[j]+seed*2)*scale,(220+positions[j+1]-seed*2)*scale,dot,dot);
    }
    deck.art.parentElement!.setAttribute('data-ready','');
    return phase<1;
  }

  function setScene(y:number){
    boxes[1]=stackY-y;
    const scroll=y-photoPin;
    boxes[4]=photoCenter-Math.min(0,scroll)-Math.max(0,scroll-photoHold);
    boxes[10]=enterpriseY-y;
    // Keep the particle mark anchored to its section all the way through the footer.
    boxes[16]=signatureY-y;
    const arrival=between(morphY,photoStart,photoPin);
    const hold=between(morphY,photoPin,photoPin+photoHold);
    v.captionPhase=arrival<1?clamp((arrival-.5)/.5):1+ease((hold-.44)/.46);
    syncReveals();
    const opacity=ease((arrival-.35)/.65);
    if(previous<0 || opacity!==v.photoOpacity){
      v.photoOpacity=opacity;
      photo.style.setProperty('--develop',String(opacity));
    }
    // Leave the canvas clear throughout the interactive workspaces.
    let scene=selected>=0?0:arrival;
    if(hold>=1)scene=2;
    if(boxes[10]<h*1.18){
      scene=2+ease((h*1.18-boxes[10])/(h*.48))+ease((h*.3-boxes[10])/(h*.55));
    }
    if(boxes[16]<h)scene=4+.99999*ease((h-boxes[16])/(h*.48));
    v.scene=scene;
    progress.style.setProperty('--progress',String(clamp(y/end)));
    if(scene===3 && !staticMode())pulseStarted=true;
    previous=scene;
  }

  function animateStack(dt:number){
    if(v.scene>0 || selected>=0)v.assembly=1;
    const inView=boxes[1]-boxes[2]*280<h && boxes[1]+boxes[2]*280>0;
    const active=inView && v.scene===0 && selected<0 && !landing;
    if(active && v.assembly<1){
      v.assembly=Math.min(1,v.assembly+dt/(hover>=0?420:1750));
    }
    // After assembly the small SVG gestures run independently. There is no
    // need to redraw the full WebGL canvas while the building is resting.
    const built=v.assembly>=.94 && v.scene<.04 && !landing;
    stack.toggleAttribute('data-built',built);
    stack.toggleAttribute('data-working',built && active);
    if(!active)return false;
    if(v.assembly<1)return true;
    if(Math.abs(tiltX-v.tiltX)+Math.abs(tiltY-v.tiltY)>.005){
      v.tiltX+=(tiltX-v.tiltX)*dt/90;
      v.tiltY+=(tiltY-v.tiltY)*dt/90;
      return true;
    }
    v.tiltX=tiltX;v.tiltY=tiltY;
    return false;
  }

  function tick(now:number){
    frame=0;
    const elapsed=last?now-last:0;
    const dt=Math.min(50,elapsed||16);
    const y=window.scrollY;
    const reset=dirty || !last || staticMode();
    if(dirty)measure(y);
    if(selected>=0 && y>=heroEnd)close(false);
    // Smooth coarse wheel steps only on the particle timeline. Native scroll,
    // focus, anchors and the positions of the DOM elements remain synchronous.
    const distance=y-morphY;
    if(reset || selected>=0 || (y<=photoStart && morphY<=photoStart) || y>=photoPin+photoHold ||
       Math.abs(distance)>h*.8 || Math.abs(distance)<.75){
      morphY=y;
    }else{
      const delta=!following && elapsed>50?16:dt;
      morphY+=distance*(1-Math.exp(-delta/40));
    }
    const morphing=updateProducts(y,now);
    setScene(y);
    following=morphY!==y;
    if(staticMode())return;
    // Demand-driven frames. Scroll itself is the clock for every reversible morph.
    if(hover>=0 && !v.lift)v.hovered=hover;
    if(selected>=0)v.selected=selected;
    v.lift=hover>=0 && v.hovered===hover?Math.min(1,v.lift+dt/150):Math.max(0,v.lift-dt/90);
    v.open=selected>=0?Math.min(1,v.open+dt/460):Math.max(0,v.open-dt/320);
    const pulsing=pulseStarted && v.scene===3 && v.pulse<1.3;
    if(pulsing)v.pulse=Math.min(1.3,v.pulse+dt/750);
    if(!debug.hidden){
      debug.textContent='Scene '+v.scene.toFixed(2)+' · '+engine?.count+' particles';
    }
    const moving=animateStack(dt)||(v.scene===0 && (v.open!==Number(selected>=0)||v.lift!==Number(hover>=0)))||pulsing;
    const blank=v.scene===4 || v.scene===2 || (v.scene===1 && v.captionPhase>=2);
    if(!blank||!cleared)engine?.draw(v,elapsed);
    cleared=blank;
    if(moving || following || morphing)wake();
    last=now;
  }
  function wake(){
    if(visible && !frame && !document.hidden && !introPlaying)
      frame=requestAnimationFrame(tick);
  }
  function suspend(){
    cancelAnimationFrame(frame);frame=last=0;
    stack.removeAttribute('data-working');
    wake();
  }
  root.setAttribute('data-live','');
  debug.hidden=!new URLSearchParams(location.search).has('debug');
  const resize=new ResizeObserver(()=>{dirty=true;wake()});
  for(const el of [root,stage,stack,productStage,photo,...decks.map(deck=>deck.el)])resize.observe(el);
  const view=new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    suspend();
  });
  view.observe(root);
  function syncIntro(event:Event){
    introPlaying=event.type==='fs-intro-start';
    landing=event.type==='fs-intro-reveal';
    arrival=performance.now();
    if(!paused && !reduce.matches)v.assembly=0;
    suspend();
  }
  window.addEventListener('fs-intro-start',syncIntro,options);
  window.addEventListener('fs-intro-reveal',syncIntro,options);
  window.addEventListener('fs-intro-done',syncIntro,options);
  window.addEventListener('scroll',wake,options);
  document.addEventListener('visibilitychange',suspend,options);

  async function init(){
    if(engine||loading||reduce.matches||abort.signal.aborted)return;
    if(!window.WebGL2RenderingContext)return mode();
    loading=true;
    try{
      const {createEngine}=await import('./light-engine');
      if(abort.signal.aborted||reduce.matches)return;
      engine=createEngine(canvas,()=>{
        // Do not unwind a poster the visitor has already been reading.
        if(!introPlaying && performance.now()-arrival>900)v.assembly=1;
        available=true;
        mode();
      },()=>{available=false;mode()});
    }catch{available=false;mode();}
    finally{loading=false;}
  }
  if(reduce.matches||paused)mode();
  const idle=window.requestIdleCallback?.(()=>void init(),{timeout:1200});
  const delay=idle===undefined?window.setTimeout(init,150):0;
  reduce.addEventListener('change',()=>{
    if(!reduce.matches && !engine)void init();
    mode();
  },options);
  pause.addEventListener('click',()=>{
    paused=!paused;
    try{sessionStorage.setItem('fsMotionPaused',paused?'1':'0')}catch{/* Keep the in-memory preference. */}
    mode();
  },options);

  function highlight(index:number){
    if(index===hover)return;
    hover=index;
    layers.forEach((l,i)=>{
      l.toggleAttribute('data-hover',i===index);
      bands[i].toggleAttribute('data-hover',i===index);
    });
    if(index>=0){
      // Start with the action on focus, even if the idle gesture was resting.
      if(!staticMode()){
        const team=bands[index].querySelector('.floor-team')!;
        for(const motion of team.getAnimations({subtree:true})){
          if(motion instanceof CSSAnimation)motion.currentTime=0;
        }
      }
    }
    wake();
  }
  function close(restore:boolean){
    if(selected<0)return;
    const index=selected;
    selected=-1;
    object.removeAttribute('data-open');
    previews[index].hidden=true;
    layers[index].setAttribute('aria-expanded','false');
    previewSymbol.removeAttribute('href');
    if(restore)layers[index].focus({preventScroll:true});
    wake();
  }
  function choose(index:number){
    selected=index;
    highlight(-1);
    layers[index].setAttribute('aria-expanded','true');
    previews[index].hidden=false;
    previewSymbol.setAttribute('href','#symbol-'+index);
    object.setAttribute('data-open','');
    previews[index].querySelector('button')!.focus({preventScroll:true});
    const panel=previews[index].getBoundingClientRect();
    const graphic=stack.getBoundingClientRect();
    if(panel.bottom>innerHeight || graphic.top<top){
      const center=(graphic.top+Math.max(graphic.bottom,panel.bottom))/2;
      window.scrollBy({top:center-(innerHeight+top)/2,behavior:staticMode()?'instant':'smooth'});
    }
    wake();
  }
  // Touch browsers can snap a click to the neighbouring plate at a slanted
  // edge. Keep the original hit, but only open on click so swipes still scroll.
  let touchedLayer:number|undefined;
  stack.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||staticMode()||selected>=0||!boxes[2])return;
    tiltX=(event.clientX-boxes[0])/(300*boxes[2]);
    tiltY=(event.clientY-top-boxes[1])/(300*boxes[2]);
    wake();
  },options);
  stack.addEventListener('pointerleave',()=>{tiltX=tiltY=0;wake()},options);
  stack.addEventListener('pointerdown',event=>{
    touchedLayer=undefined;
    if(event.pointerType!=='touch')return;
    const hit=document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLElement>('[data-band]');
    if(hit)touchedLayer=Number(hit.dataset.band);
  },options);
  layers.forEach((el,i)=>{
    el.addEventListener('click',()=>choose(i),options);
    bands[i].addEventListener('click',()=>choose(touchedLayer??i),options);
    el.addEventListener('focus',()=>highlight(i),options);
    el.addEventListener('blur',()=>highlight(-1),options);
    for(const target of [el,bands[i]]){
      target.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')highlight(i)},options);
      target.addEventListener('pointerleave',()=>highlight(-1),options);
    }
    previews[i].querySelector('button')!.addEventListener('click',()=>close(true),options);
    previews[i].querySelector('a')!.addEventListener('click',()=>close(false),options);
  });
  object.addEventListener('keydown',e=>{
    if(e.key==='Escape' && selected>=0){
      e.preventDefault();
      close(true);
    }
  },{signal:abort.signal,capture:true});
  document.addEventListener('pointerdown',e=>{
    if(selected>=0 && !previews[selected].contains(e.target as Node))close(false);
  },options);
  document.addEventListener('focusin',e=>{
    if(selected>=0 && !previews[selected].contains(e.target as Node))close(false);
  },options);

  return ()=>{
    abort.abort();resize.disconnect();view.disconnect();
    cancelAnimationFrame(frame);
    window.clearTimeout(delay);if(idle!==undefined)window.cancelIdleCallback(idle);
    engine?.destroy();
  };
}
