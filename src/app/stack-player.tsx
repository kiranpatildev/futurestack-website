'use client';

import { useEffect } from 'react';
import { preload } from 'react-dom';
import type { createEngine, Frame } from './light-engine';
import type { makeSound } from './light-sound';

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
  const sound=document.querySelector<HTMLButtonElement>('.light-sound')!;
  const pause=root.querySelector<HTMLButtonElement>('#light-pause')!;
  const rail=get('.scene-rail');
  const ticks=Array.from(rail.querySelectorAll('a'));
  const select=rail.querySelector('select')!;
  const productStage=get('.product-stage');
  const products=get('#products');
  const cards=Array.from(root.querySelectorAll<HTMLElement>('.light-chapter'));
  const object=get('.light-object');
  const layers=root.querySelectorAll<HTMLButtonElement>('[data-layer]');
  const bands=root.querySelectorAll<HTMLElement>('[data-band]');
  const previews=root.querySelectorAll<HTMLElement>('.layer-preview');
  const stack=get('.light-stack');
  const previewSymbol=stack.querySelector('.layer-symbol use')!;
  const photo=get('.light-photo');
  const photoTrack=get('.light-connect');
  const caption=get('.photo-message');
  const network=get('.light-network');
  const enterprise=get('.light-enterprise [data-anchor]');
  const signature=get('.light-signature');
  const abort=new AbortController();
  const options={signal:abort.signal,passive:true};
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const stops=new Float64Array(12), boxes=new Float32Array(36);
  const v:Frame={scene:0,open:0,hovered:-1,selected:-1,lift:0,assembly:0,tiltX:0,tiltY:0,pulse:-.3,
    boxes,photoOpacity:0,photoWidth:0,photoHeight:0,captionPhase:0,captionScale:1,captionX:0,captionY:0};
  let engine:ReturnType<typeof createEngine>, audio:ReturnType<typeof makeSound>|undefined;
  let soundEnabled=true,soundPending=false,loading=false,available=false,paused=false,visible=false,dirty=true;
  let frame=0,last=0,h=0,top=0,previous=-1,current=-1,selected=-1,hover=-1;
  let morphY=0,following=false;
  let activeCue:'logo'|'quote'|null=null,letterFill=-1;
  let end=0,stackY=0,networkY=0,deckY=0,enterpriseY=0,photoHold=0;
  let pulseStarted=false,initialHash=true,heroEnd=0,cleared=false;
  let introPlaying=!!document.querySelector('#fs-intro[open]:not([data-landing])');
  let landing=!!document.querySelector('#fs-intro[data-landing]');
  let arrival=performance.now(),tiltX=0,tiltY=0;
  try{
    paused=sessionStorage.getItem('fsMotionPaused')==='1';
    soundEnabled=sessionStorage.getItem('fsSoundMuted')!=='1';
  }catch{/* Storage is optional. */}
  const staticMode=()=>reduce.matches||paused||!available;
  function mode(){
    if(reduce.matches||paused)v.assembly=1;
    if(staticMode())stack.removeAttribute('data-working');
    root.toggleAttribute('data-gpu',!staticMode());
    root.toggleAttribute('data-static',staticMode());
    root.toggleAttribute('data-paused',paused);
    pause.hidden=reduce.matches||!available;
    pause.toggleAttribute('data-paused',paused);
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
    networkY=locate(network,1);
    const gap=network.offsetHeight;
    heroEnd=networkY-gap/2;
    boxes[5]=Math.min(w/620,gap/540,h/525);
    stops[1]=networkY-h/2;
    // On phones the product list sits below the graphic. Keep the lower
    // plates intact while the visitor scrolls to reach those buttons.
    const leaveStack=w<=620?stackY+boxes[2]*260:Math.max(h*.4,stackY-h*.12);
    stops[0]=Math.min(stops[1]-h*.28,leaveStack);
    const track=photoTrack.getBoundingClientRect();
    const rect=photo.getBoundingClientRect();
    const pinTop=top+(h-rect.height)/2;
    stops[2]=track.top+scroll-pinTop;
    photoHold=track.height-rect.height;
    v.captionScale=parseFloat(getComputedStyle(caption).fontSize)/100;
    v.captionX=caption.offsetLeft-rect.width/2;
    v.captionY=caption.offsetTop-rect.height/2;
    boxes[6]=rect.left+rect.width/2;
    v.photoWidth=rect.width;v.photoHeight=rect.height;
    boxes[8]=Math.max(rect.width/600,rect.height*640/(427*600));

    // A sticky element's viewport position depends on scroll. Measure its inner
    // offset instead so direct links, resizes and backwards scroll stay aligned.
    const start=products.getBoundingClientRect().top+scroll-top;
    const step=(products.offsetHeight-h)/5;
    deckY=locate(get('.light-chapter [data-anchor]'),3)-productStage.getBoundingClientRect().top-scroll+top;
    for(let i=3;i<=8;i++){
      stops[i]=start+(i-3)*step;
      boxes[i*3]=boxes[9];
      boxes[i*3+2]=boxes[11];
    }
    enterpriseY=locate(enterprise,9);
    stops[9]=Math.max(stops[8]+1,enterpriseY-h*.56);
    stops[10]=enterpriseY+enterprise.offsetHeight*.38;
    stops[11]=locate(signature,11)-h/2;
    boxes[30]=boxes[33];boxes[32]=boxes[35];
    photo.style.setProperty('--photo-top',pinTop+'px');
    engine?.resize(w,h);
    dirty=false;
    if(initialHash){
      initialHash=false;
      const anchor=document.getElementById(location.hash.slice(1));
      if(anchor && root.contains(anchor))anchor.scrollIntoView({behavior:'instant'});
    }
  }

  function showProduct(index:number){
    if(index===current)return;
    const focused=cards.findIndex(c=>c.contains(document.activeElement));
    current=index;
    cards.forEach((card,i)=>{
      card.toggleAttribute('data-current',i===index);
      card.inert=i!==index;
      if(i===index)ticks[i].setAttribute('aria-current','step');
      else ticks[i].removeAttribute('aria-current');
    });
    select.selectedIndex=index;
    if(focused>=0){
      const target=cards[index].querySelector<HTMLAnchorElement>('a')!;
      target.focus({preventScroll:true});
    }
  }
  function syncReveals(scene:number){
    // Let the dots resolve into native type, then release the fill before
    // the individual particles drift away. The phase also runs in reverse.
    const phase=v.captionPhase;
    const fill=.68*ease((phase-.76)/.21)*(1-ease((phase-1)/.14));
    if(fill!==letterFill){
      caption.style.setProperty('--letter-fill',String(fill));
      letterFill=fill;
    }

    // Leave a wider reset zone around each cue so small wheel movements
    // near the reveal don't play it repeatedly.
    if(activeCue==='logo' && (scene<.24 || scene>1.36))activeCue=null;
    if(activeCue==='quote' && (phase<.48 || phase>1.5))activeCue=null;
    if(activeCue)return;
    if(scene>=.43 && scene<=1.16)activeCue='logo';
    else if(phase>=.8 && phase<=1.14)activeCue='quote';
    if(activeCue && previous>=0 && !staticMode())audio?.reveal(activeCue);
  }

  function setScene(y:number){
    let i=0;
    while(i<10 && morphY>=stops[i+1])i++;
    const f=between(morphY,stops[i]+(i===2?photoHold:0),stops[i+1]);
    // Leave a dwell on both sides of each product, and a clean hold on the photograph.
    const local=i===2?clamp((f-.26)/.67):
      i>=3 && i<=7?clamp((f-.23)/.54):i===8?clamp((f-.05)/.82):
      i===9?clamp((f-.6)/.4):i===10?clamp((f-.6)/.34):f;
    const p=selected>=0 && i===0?0:i+local;
    v.scene=Math.min(10.99999,p);
    boxes[1]=stackY-y;
    boxes[4]=h/2+Math.max(0,stops[1]-morphY);
    const photoScroll=y-stops[2];
    boxes[7]=h/2-Math.max(0,photoScroll-photoHold);
    // The photo stays centred through the reading interval. Scroll drives
    // the lettering independently while the main scene holds at 2.
    v.captionPhase=p<2?clamp((p-1.56)/.44):1+between(morphY-stops[2],photoHold*.46,photoHold*.83);
    syncReveals(p);
    for(let j=3;j<=8;j++)boxes[j*3+1]=deckY+Math.max(0,stops[3]-y)-Math.max(0,y-stops[8]);
    boxes[28]=enterpriseY-y;
    boxes[31]=boxes[34]=h/2+stops[11]-Math.min(y,end);
    // Cancel the sticky photo's native offset while the particles develop,
    // including a reverse scroll that starts just inside the reading hold.
    if((p>1.63 && p<=2)||(previous>1.63 && previous<=2))
      photo.style.setProperty('--photo-offset',(p>1.63?Math.min(0,photoScroll):0)+'px');
    if(p===previous)return;
    const index=Math.round(p);
    showProduct(Math.max(0,Math.min(5,index-3)));
    const opacity=ease((p-1.63)/.37)*(1-ease((p-2)/.18));
    if(previous<0 || opacity!==v.photoOpacity){
      v.photoOpacity=opacity;
      photo.style.setProperty('--develop',String(opacity));
    }
    // Keep the incoming product controls out of the photo-to-dashboard morph.
    rail.toggleAttribute('data-entering',p<2.93);
    if(p<2.93 && (p>2.78 || previous>2.78 || previous<0))
      rail.style.setProperty('--arrival',String(ease((p-2.78)/.15)));
    progress.style.setProperty('--progress',String(p/11));
    if(previous>=0 && index!==Math.round(previous) && !staticMode() && index>=3 && index!==10)
      audio?.morph(index,Math.min(1,Math.abs(p-previous)*30));
    if(p>=9 && p<9.1 && !staticMode())pulseStarted=true;
    previous=p;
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
    if(reset || selected>=0 || (y<=stops[0] && morphY<=stops[0]) || y>=stops[8] ||
       Math.abs(distance)>h*.8 || Math.abs(distance)<.75){
      morphY=y;
    }else{
      const delta=!following && elapsed>50?16:dt;
      morphY+=distance*(1-Math.exp(-delta/40));
    }
    setScene(y);
    following=morphY!==y;
    if(staticMode())return;
    // Demand-driven frames. Scroll itself is the clock for every reversible morph.
    if(hover>=0 && !v.lift)v.hovered=hover;
    if(selected>=0)v.selected=selected;
    v.lift=hover>=0 && v.hovered===hover?Math.min(1,v.lift+dt/150):Math.max(0,v.lift-dt/90);
    v.open=selected>=0?Math.min(1,v.open+dt/460):Math.max(0,v.open-dt/320);
    const pulsing=pulseStarted && v.scene===9 && v.pulse<1.3;
    if(pulsing)v.pulse=Math.min(1.3,v.pulse+dt/750);
    if(!debug.hidden){
      debug.textContent='Scene '+v.scene.toFixed(2)+' · '+engine?.count+' particles';
    }
    const moving=animateStack(dt)||(v.scene===0 && (v.open!==Number(selected>=0)||v.lift!==Number(hover>=0)))||pulsing;
    const blank=v.scene===10 || (v.photoOpacity===1 && v.captionPhase>=2);
    if(!blank||!cleared)engine?.draw(v,elapsed);
    cleared=blank;
    if(moving || following)wake();
    last=now;
  }
  function wake(){
    if(visible && !frame && !document.hidden && !introPlaying)
      frame=requestAnimationFrame(tick);
  }
  function suspend(){
    cancelAnimationFrame(frame);frame=last=0;
    stack.removeAttribute('data-working');
    if(audio)audio.mute(!visible||document.hidden||introPlaying);
    else void startSound();
    wake();
  }
  root.setAttribute('data-live','');
  debug.hidden=!new URLSearchParams(location.search).has('debug');
  const resize=new ResizeObserver(()=>{dirty=true;wake()});
  for(const el of [root,stage,stack,productStage,photo])resize.observe(el);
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
    if(loading||reduce.matches||abort.signal.aborted)return;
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

  function jump(index:number){
    const i=(index+cards.length)%cards.length;
    const target=document.getElementById(select.options[i].value)!;
    target.scrollIntoView({behavior:staticMode()?'instant':'smooth'});
  }
  rail.querySelectorAll('button').forEach((button,i)=>
    button.addEventListener('click',()=>jump(current+(i?1:-1)),options));
  select.addEventListener('change',()=>jump(select.selectedIndex),options);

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
      audio?.chime(index,true);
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
    audio?.chime(index);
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

  function syncSoundButton(){
    const blocked=audio && !audio.running;
    sound.setAttribute('aria-pressed',String(soundEnabled && !blocked));
    sound.setAttribute('aria-label',blocked?'Start sound':'Homepage sound');
    sound.querySelector('span')!.textContent=blocked?'Start sound':'Sound off';
  }
  function stopSound(){
    soundEnabled=false;
    void audio?.destroy();audio=undefined;
    syncSoundButton();
  }
  async function startSound(){
    if(!soundEnabled || soundPending || audio || !visible || document.hidden || introPlaying)return;
    soundPending=true;
    try{
      const {makeSound}=await import('./light-sound');
      if(abort.signal.aborted || !soundEnabled || !visible || document.hidden || introPlaying)return;
      const track=audio=makeSound();
      syncSoundButton();
      void track.resume().then(()=>{
        if(track!==audio)return;
        syncSoundButton();
        if(!visible || document.hidden || introPlaying)return;
        if(activeCue && !staticMode())track.reveal(activeCue);
        else track.chime(0);
      }).catch(()=>{/* A browser may require a gesture before playback. */});
    }catch{stopSound();}
    finally{soundPending=false;}
  }
  sound.hidden=!window.AudioContext;
  soundEnabled=soundEnabled && !sound.hidden;
  syncSoundButton();
  // Resume synchronously within a trusted gesture when autoplay was blocked.
  function unlock(event:Event){
    if(!audio || audio.running || sound.contains(event.target as Node))return;
    void audio.resume().then(syncSoundButton).catch(()=>{/* Retry on the next gesture. */});
  }
  document.addEventListener('pointerup',unlock,options);
  document.addEventListener('keydown',unlock,options);
  sound.addEventListener('click',()=>{
    if(audio && !audio.running){
      void audio.resume().then(syncSoundButton).catch(stopSound);
      return;
    }
    if(soundEnabled)stopSound();
    else{
      soundEnabled=true;
      syncSoundButton();
      void startSound();
    }
    try{sessionStorage.setItem('fsSoundMuted',soundEnabled?'0':'1')}catch{/* Storage is optional. */}
  },options);
  return ()=>{
    abort.abort();resize.disconnect();view.disconnect();
    cancelAnimationFrame(frame);
    window.clearTimeout(delay);if(idle!==undefined)window.cancelIdleCallback(idle);
    engine?.destroy();stopSound();
  };
}
