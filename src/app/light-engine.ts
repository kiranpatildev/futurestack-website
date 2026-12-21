import { fragment, vertex } from './light-shaders';

function signature() {
  const c=document.createElement('canvas');
  c.width=600; c.height=180;
  const ctx=c.getContext('2d')!;
  ctx.translate(8,38);
  ctx.fill(new Path2D(document.querySelector('.light-signature path')!.getAttribute('d')!));
  ctx.font='510 90px '+getComputedStyle(document.body).fontFamily;
  ctx.letterSpacing='-4px';
  ctx.fillText('FutureStack',150,91,430);
  return ctx.getImageData(0,0,600,180).data;
}

export type Frame = {
  time:number; scene:number; open:number; intro:number; hovered:number; selected:number;
  x:number; y:number; hold:number; shock:number; burstX:number; burstY:number; strength:number;
  boxes:Float32Array; dark:number; photoWidth:number; photoHeight:number;
};

export function createEngine(canvas:HTMLCanvasElement, ready:()=>void, fallback:()=>void) {
  if (!canvas.transferControlToOffscreen) return;
  const worker=new Worker('/light-worker.js',{type:'module'});
  const surface=canvas.transferControlToOffscreen();
  const forms=Array.from(document.querySelectorAll('.light-form'),svg=>Array.from(svg.querySelectorAll('path'),p=>p.getAttribute('d')));
  const word=signature();
  worker.postMessage({forms,word,canvas:surface,vertex,fragment,devicePixelRatio,mobile:innerWidth<=820,
    photoUrl:'/images/futurestack-architecture-640.webp'},[surface,word.buffer]);
  // Keep at most one draw in flight. Coalesce slow frames to the latest state.
  const message={width:0,height:0,elapsed:0,state:null as Frame|null};
  let busy=false,count=0;
  function send(){
    worker.postMessage(message);
    busy=true;
    message.elapsed=0;
    message.state=null;
  }
  worker.onerror=fallback;
  worker.onmessage=({data})=>{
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
    get count(){return count;},
    destroy(){worker.terminate();}
  };
}
