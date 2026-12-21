'use client';

import { useEffect } from 'react';
import { preload } from 'react-dom';
import type { createEngine, Frame } from './light-engine';
import type { makeSound } from './light-sound';

const clamp=(x:number)=>Math.max(0,Math.min(1,x));
function ease(x:number){ x=clamp(x);return x*x*(3-2*x); }

export function StackPlayer() {
  preload('/images/stack-light.webp',{as:'image',fetchPriority:'high'});
  useEffect(start,[]);
  return null;
}

function start(){
  const root=document.querySelector<HTMLElement>('.light-story')!;
  const stage=root.querySelector<HTMLElement>('.light-stage')!;
  const canvas=stage.querySelector('canvas')!;
  const debug=stage.querySelector('output')!;
  const ring=stage.querySelector<HTMLElement>('.light-ring')!;
  const sound=document.querySelector<HTMLButtonElement>('.light-sound')!;
  const hint=document.querySelector<HTMLButtonElement>('.sound-invite')!;
  const pause=root.querySelector<HTMLButtonElement>('#light-pause')!;
  const rail=root.querySelector<HTMLElement>('.scene-rail')!;
  const ticks=rail.querySelectorAll('a');
  const anchors=Array.from(root.querySelectorAll<HTMLElement>('[data-anchor]'));
  const cards=Array.from(root.querySelectorAll<HTMLElement>('.light-card'));
  const layers=root.querySelectorAll<HTMLButtonElement>('[data-layer]');
  const bands=root.querySelectorAll<HTMLElement>('[data-band]');
  const captions=root.querySelectorAll<HTMLAnchorElement>('.layer-caption a');
  const hero=root.querySelector<HTMLElement>('.light-hero')!;
  const statement=root.querySelector('.light-work h2')!;
  const words=Array.from(statement.querySelectorAll('span'));
  const abort=new AbortController();
  const options={signal:abort.signal,passive:true};
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const stops=new Float64Array(12), boxes=new Float32Array(36);
  const v:Frame={time:0,scene:0,intro:0,open:0,hovered:-1,selected:-1,x:-2000,y:-2000,
    hold:0,shock:2,burstX:0,burstY:0,strength:0,boxes,dark:0,photoWidth:0,photoHeight:0};
  let engine:ReturnType<typeof createEngine>, audio:ReturnType<typeof makeSound>|undefined;
  let enabled=false, soundPending=false, loading=false, gpu=false, paused=false, visible=false,dirty=true;
  let top=0,w=0,h=0,end=0,frame=0,last=0,pos=0,velocity=0,previous=-1;
  let blueprintEnd=0;
  let selected=-1,hover=-1,holdTimer=0,held=0,down=-1,px=0,py=0;
  let note=-1,current=-1,visited=-1,flash=0,fps=0,debugTime=0;
  const measure=(scroll:number)=>{
    const bounds=stage.getBoundingClientRect();
    top=parseFloat(getComputedStyle(stage).top);
    w=bounds.width;h=bounds.height;
    end=root.getBoundingClientRect().bottom+scroll-top-h;
    anchors.forEach((el,index)=>{
      const i=index?index+1:0;
      const rect=el.getBoundingClientRect();
      boxes[i*3]=rect.left+rect.width/2;
      boxes[i*3+1]=h/2;
      boxes[i*3+2]=rect.width/600;
      if(i===2){
        // The worker samples the full 640 × 427 original at 600 units wide.
        // Match object-fit: cover on both wide and narrow screens.
        v.photoWidth=rect.width;
        v.photoHeight=rect.height;
        boxes[i*3+2]=Math.max(rect.width/600,rect.height*640/(427*600));
      }
      const parent=el.closest('.light-chapter')?.getBoundingClientRect();
      const y=rect.top+rect.height/2;
      const center=parent?parent.top+parent.height/2:y;
      stops[i]=center+scroll-top-h/2;
      boxes[i*3+1]+=y-center;
    });
    stops[1]=stops[0]+(stops[2]-stops[0])*.47;
    blueprintEnd=stops[9]+anchors[8].offsetHeight;
    boxes[3]=w/2;boxes[4]=h/2;boxes[5]=Math.min(w/760,h/450);
    engine?.resize(w,h);
    dirty=false;
  };

  function paint(p:number){
    if(p===previous)return;
    previous=p;
    const dark=ease((p-2.08)/.43)*(1-ease((p-9.53)/.36));
    v.dark=dark;
    const style=stage.style;
    style.setProperty('--dark',String(dark));
    style.setProperty('--progress',String(p/11));
    anchors[1].style.setProperty('--develop',String(ease((p-1.76)/.18)*(1-ease((p-2.08)/.31))));
    anchors[1].style.setProperty('--figure',String(ease((p-1.94)/.06)));
    anchors[1].style.setProperty('--beam',((p-2)*470)+'%');
    for(let i=0;i<6;i++){
      const dist=Math.abs(p-3-i);
      const reveal=reduce.matches?1:1-ease((dist-.31)/.79)*.09;
      cards[i].style.setProperty('--reveal',String(reveal));
      cards[i].style.setProperty('--rise',(1-reveal)*210+'px');
    }
    for(let i=0;i<words.length;i++){
      words[i].style.opacity=String(reduce.matches?1:.6+.4*ease((p-9.58)*10-i*.8));
    }
    const index=Math.round(p);
    if(index===current)return;
    current=index;
    rail.toggleAttribute('data-visible',index>=3 && index<=8);
    visited=Math.max(visited,index-3);
    ticks.forEach((tick,i)=>{
      if(i===index-3)tick.setAttribute('aria-current','step');else tick.removeAttribute('aria-current');
      tick.toggleAttribute('data-visited',i<=visited);
    });
    if(index>=3 && index!==10 && !paused && !reduce.matches){
      audio?.morph(index,clamp(Math.abs(velocity)*.32));
      flash=index;
    }
  }

  function ripple(x:number,y:number){
    ring.style.left=x+'px';ring.style.top=y+'px';
    ring.setAttribute('data-flash','');
  }
  ring.addEventListener('animationend',()=>ring.removeAttribute('data-flash'),options);

  function tick(now:number){
    frame=0;
    const ms=last?now-last:0;
    last=now;
    const dt=Math.min(.08,ms/1000);
    const y=window.scrollY;
    const moved=dirty;
    if(dirty)measure(y);
    let i=0;
    while(i<10 && y>stops[i+1])i++;
    const f=clamp((y-stops[i])/Math.max(1,stops[i+1]-stops[i]));
    // Hold the resolved photograph for the central portion of the transition.
    const local=i===1?clamp(f/.76):i>=2 && i<=8?clamp((f-.14)/.72):
      i===9?clamp((y-blueprintEnd)/Math.max(1,stops[10]-blueprintEnd)):f;
    const target=i+local;
    const still=paused||reduce.matches;
    if(still||moved||!ms){pos=target;velocity=0;}
    else {
      // Exact critically damped solution for a fixed target over this time step.
      const delta=pos-target, decay=Math.exp(-19*dt), k=velocity+19*delta;
      pos=target+(delta+k*dt)*decay;
      velocity=(velocity-19*k*dt)*decay;
      if(Math.abs(pos-target)<.0001 && Math.abs(velocity)<.002){pos=target;velocity=0;}
    }
    const p=Math.min(10.99999,Math.max(0,pos));
    paint(p);
    v.scene=p;
    // Anchor the stack and the signature to their HTML slots even on long mobile pages.
    boxes[1]=h/2+stops[0]-y;
    boxes[7]=h/2+Math.max(-h*.48,Math.min(h*.48,stops[2]-y));
    boxes[34]=h/2+stops[11]-Math.min(y,end);
    if(p>0)boxes[1]=h/2+Math.max(-h*.32,stops[0]-y);
    boxes[28]=h/2+Math.max(-h*.62,Math.min(h*.36,stops[9]-y));
    if(gpu){
      v.time+=still?0:dt;
      v.intro=still||selected>=0?4:v.intro+dt;
      if(!still && note<6 && v.intro>=.23*(note+1)){note++;audio?.chime(note);}
      v.open=still?Number(selected>=0):v.open+(Number(selected>=0)-v.open)*(1-Math.exp(-12*dt));
      if(selected>=0)v.selected=selected;
      v.hold+=((held?1:0)-v.hold)*(1-Math.exp(-9*dt));
      v.shock+=dt;
      if(flash && Math.abs(flash-p)<.25){
        ripple(boxes[3*flash],boxes[3*flash+1]);flash=0;
      }
      engine?.draw(v,ms);
    }
    if(now-debugTime>240){
      audio?.update(p/11,clamp(Math.abs(velocity)*.32));
      if(!debug.hidden){
        const count=gpu?engine?.count:0;
        debug.textContent=Math.round(fps)+' fps · '+(count===60000?'High':count===30000?'Mid':count?'Low':'Static')+' · '+count+' particles · '+(p/11*100).toFixed(1)+'%';
      }
      debugTime=now;
    }
    if(ms)fps=fps*.9+100/ms;
    if(!still && ((gpu && p<10.995) || Math.abs(pos-target)>.00001))wake();
  }
  function wake(){
    if(visible && !frame && !document.hidden && !document.documentElement.classList.contains('intro-playing')) frame=requestAnimationFrame(tick);
  }
  function suspend(){
    cancelAnimationFrame(frame);frame=last=0;
    window.clearTimeout(holdTimer);down=-1;held=0;
    audio?.mute(document.hidden||document.documentElement.classList.contains('intro-playing'));
    wake();
  }
  const resize=new ResizeObserver(()=>{dirty=true;wake()});
  resize.observe(root);resize.observe(stage);
  const view=new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    suspend();
  });
  view.observe(root);
  const intro=new MutationObserver(suspend);
  intro.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  window.addEventListener('scroll',wake,options);
  document.addEventListener('visibilitychange',suspend,options);
  debug.hidden=!new URLSearchParams(location.search).has('debug');
  root.setAttribute('data-live','');

  let available=false;
  function fallback(){
    gpu=false;
    root.removeAttribute('data-gpu');
    pause.hidden=reduce.matches;
    wake();
  }
  async function init(){
    if(loading||reduce.matches||abort.signal.aborted||!window.WebGL2RenderingContext)return;
    loading=true;
    try{
      const {createEngine}=await import('./light-engine');
      if(abort.signal.aborted||reduce.matches)return;
      engine=createEngine(canvas,()=>{
        available=true;
        if(reduce.matches)return;
        gpu=true;dirty=true;v.intro=0;
        root.setAttribute('data-gpu','');
        wake();
      },()=>{available=false;fallback();});
    }catch{fallback();}
    finally{loading=false;}
  }
  const idle=window.requestIdleCallback?.(()=>void init(),{timeout:1200});
  const delay=idle===undefined?window.setTimeout(init,150):0;
  reduce.addEventListener('change',()=>{
    previous=-1;
    if(reduce.matches){fallback();stopSound();}
    else {
      pause.hidden=false;
      if(available){gpu=true;v.intro=4;root.setAttribute('data-gpu','');}
      else if(!engine)void init();
    }
    wake();
  },options);
  pause.hidden=reduce.matches;
  pause.addEventListener('click',()=>{
    paused=!paused;
    pause.toggleAttribute('data-paused',paused);
    root.toggleAttribute('data-paused',paused);
    pause.setAttribute('aria-label',paused?'Resume motion':'Pause motion');
    wake();
  },options);

  function highlight(index:number){
    if(index===hover)return;
    hover=index;v.hovered=index;
    layers.forEach((l,i)=>{
      l.toggleAttribute('data-hover',i===hover);
      bands[i].toggleAttribute('data-hover',i===hover);
    });
    if(index>=0)audio?.chime(index,true);
    wake();
  }
  function choose(index:number){
    selected=selected===index?-1:index;
    highlight(-1);
    layers.forEach((l,i)=>{
      l.setAttribute('aria-pressed',String(i===selected));
      captions[i].hidden=i!==selected;
    });
    if(selected>=0)audio?.chime(index);
    wake();
  }
  layers.forEach((el,i)=>{
    el.addEventListener('click',()=>choose(i),options);
    el.addEventListener('focus',()=>highlight(i),options);
    el.addEventListener('blur',()=>highlight(-1),options);
    for(const target of [el,bands[i]]){
      target.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')highlight(i)},options);
      target.addEventListener('pointerleave',()=>highlight(-1),options);
    }
  });
  function point(e:PointerEvent){v.x=e.clientX;v.y=e.clientY-top;}
  hero.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||(e.target as Element).closest('a,button'))return;
    down=e.pointerId;point(e);px=v.x;py=v.y;
    if(!gpu||paused)return;
    holdTimer=window.setTimeout(()=>{
      held=performance.now();audio?.gather();highlight(-1);wake();
    },220);
  },options);
  window.addEventListener('pointermove',e=>{
    if(!e.isPrimary || paused || !gpu || pos>1)return;
    point(e);
    if(down>=0&&!held&&Math.hypot(v.x-px,v.y-py)>12){window.clearTimeout(holdTimer);down=-1;}
  },options);
  function release(e:PointerEvent){
    if(e.pointerId!==down)return;
    down=-1;window.clearTimeout(holdTimer);
    if(held){
      v.shock=0;v.burstX=v.x;v.burstY=v.y;
      v.strength=Math.min(w,520)*(1.2+clamp((performance.now()-held)/1700)*2);
      v.hold=0;held=0;
      if(e.type==='pointerup'){
        ripple(v.x,v.y);audio?.release();
        if(e.pointerType==='touch')navigator.vibrate?.(18);
      }
    }else if(e.type==='pointerup'){
      const band=(e.target as Element).closest<HTMLElement>('[data-band]');
      if(band)choose(Number(band.dataset.band));
    }
    if(e.pointerType==='touch')v.x=v.y=-2000;
    wake();
  }
  window.addEventListener('pointerup',release,options);
  window.addEventListener('pointercancel',release,options);
  hero.addEventListener('contextmenu',e=>{if(held)e.preventDefault()},{signal:abort.signal});

  function stopSound(){
    enabled=false;
    sound.setAttribute('aria-pressed','false');
    void audio?.destroy();audio=undefined;
  }
  async function play(){
    if(soundPending||enabled)return;
    soundPending=true;
    try{
      const {makeSound}=await import('./light-sound');
      if(abort.signal.aborted)return;
      audio=makeSound();await audio.resume();
      if(!audio)return;
      enabled=true;sound.setAttribute('aria-pressed','true');
      audio.chime(0);
    }catch{stopSound();}
    finally{soundPending=false;}
  }
  sound.hidden=!window.AudioContext;
  let preference='';
  try{preference=localStorage.getItem('fs-light-sound')||'';}catch{}
  hint.hidden=!!preference||reduce.matches||sound.hidden;
  hint.addEventListener('click',()=>{sound.focus();sound.click()},options);
  const hideHint=window.setTimeout(()=>{if(document.activeElement!==hint)hint.hidden=true},5500);
  try{if(!preference)localStorage.setItem('fs-light-sound','seen')}catch{}
  sound.addEventListener('click',()=>{
    hint.hidden=true;
    preference=enabled?'off':'on';
    if(enabled)stopSound();else void play();
    try{localStorage.setItem('fs-light-sound',preference)}catch{}
  },options);
  function unlock(e:Event){
    if(preference==='on'&&!reduce.matches&&!sound.contains(e.target as Node))void play();
  }
  document.addEventListener('click',unlock,{...options,once:true});
  return ()=>{
    abort.abort();resize.disconnect();view.disconnect();intro.disconnect();
    cancelAnimationFrame(frame);window.clearTimeout(holdTimer);window.clearTimeout(hideHint);
    window.clearTimeout(delay);if(idle!==undefined)window.cancelIdleCallback(idle);
    engine?.destroy();stopSound();
  };
}
