import { fragment, vertex } from './light-shaders';

function lettering() {
  const c=document.createElement('canvas');
  c.width=600; c.height=210;
  const ctx=c.getContext('2d')!;
  const message=document.querySelector('.photo-message')!;
  const [first,second]=message.querySelectorAll('span');
  const style=getComputedStyle(message);
  ctx.font=style.fontWeight+' 100px '+style.fontFamily;
  // Match the reading layer at the 100px particle sampling size.
  ctx.letterSpacing=(parseFloat(style.letterSpacing)*100/parseFloat(style.fontSize))+'px';
  ctx.fillText(first.textContent,0,85);
  ctx.fillText(second.textContent,0,185);
  ctx.fillStyle='red';
  ctx.fillText(message.querySelector('b')!.textContent,ctx.measureText(second.textContent).width,185);
  const caption=ctx.getImageData(0,0,600,210).data;
  ctx.clearRect(0,0,600,210);
  ctx.fillStyle='black';
  ctx.translate(8,38);
  ctx.fill(new Path2D(document.querySelector('.light-signature path')!.getAttribute('d')!));
  ctx.font='510 90px '+getComputedStyle(document.body).fontFamily;
  ctx.letterSpacing='-4px';
  ctx.fillText('FutureStack',150,91,430);
  return {word:ctx.getImageData(0,0,600,180).data,caption};
}

export type Frame = {
  scene:number; open:number; lift:number; hovered:number; selected:number;
  assembly:number; tiltX:number; tiltY:number; pulse:number;
  boxes:Float32Array; photoOpacity:number; photoWidth:number; photoHeight:number;
  captionPhase:number; captionScale:number; captionX:number; captionY:number;
};

export function createEngine(canvas:HTMLCanvasElement, ready:()=>void, fallback:()=>void) {
  if (!canvas.transferControlToOffscreen) { fallback(); return; }
  const worker=new Worker('/light-worker.js?v=5',{type:'module'});
  const surface=canvas.transferControlToOffscreen();
  const forms=Array.from(document.querySelectorAll('.light-form'),svg=>Array.from(svg.querySelectorAll('path'),p=>p.getAttribute('d')));
  const {word,caption}=lettering();
  worker.postMessage({forms,word,caption,canvas:surface,vertex,fragment,devicePixelRatio,mobile:innerWidth<=820,
    photoUrl:'/images/futurestack-architecture-640.webp'},[surface,word.buffer,caption.buffer]);
  // Keep at most one draw in flight. Coalesce slow frames to the latest state.
  const message={width:0,height:0,elapsed:0,state:null as Frame|null};
  let busy=false,count=0;
  let cards:Float32Array[]=[];
  function send(){
    worker.postMessage(message);
    busy=true;
    message.elapsed=0;
    message.state=null;
  }
  worker.onerror=fallback;
  worker.onmessage=({data})=>{
    if(data.cards){cards=data.cards;return;}
    busy=false;
    if(data==='fallback')return fallback();
    if(data==='ready')return ready();
    count=data;
    if(message.state)send();
  };
  return {
    resize(width:number,height:number){message.width=width;message.height=height;},
    draw(state:Frame,dt:number){
      message.state=state;
      message.elapsed+=dt;
      if(!busy)send();
    },
    get cards(){return cards;},
    get count(){return count;},
    destroy(){worker.terminate();}
  };
}
