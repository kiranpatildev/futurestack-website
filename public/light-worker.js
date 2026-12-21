// All geometry is generated once. Each frame is a prefix of randomly distributed
// points, so changing the draw count preserves the whole composition.
export function randomSource() {
  let seed = 87433;
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
}

export function stack(points, random, icons) {
  for (let i=0; i<points.length; i+=4) {
    const layer = Math.floor(random()*7);
    let u = random()*2-1, v = random()*2-1, drop=0, kind=0;
    const r=random();
    if (r<.21) {
      // A folded mark on the upper face, product glyphs when opened.
      const row=Math.floor(random()*3);
      u=(random()*(1-row*.3)-.5)*.95;
      v=(row-1)*.36+(random()-.5)*.22;
      kind=4;
      if(icons && (layer || r<.125)) {
        if(!layer)kind=5;
        const icon=icons[layer], j=Math.floor(random()*icon.length/3)*3;
        // Keep glyphs upright on the selected bevel, inside the front corners.
        u=icon[j]*.00155+icon[j+1]*.002; v=-icon[j]*.00155+icon[j+1]*.002;
      }
    } else if (r<.45) {
      if (random()<.5) u=random()<.5?-1:1; else v=random()<.5?-1:1;
      kind=1;
    } else if (r<.67) {
      if(random()<.5)u=1;else v=1;
      kind=r<.61?2:1;
      drop=kind===2?random()*16:16;
    } else if (r<.70) {
      u*=1.18; v*=1.18; drop=(random()-.5)*68; kind=3;
    } else if (r<.77) {
      u=Math.round(u*17)/17;
    }
    const scatter=kind===1?1.2:kind>=4?1:2.6;
    points[i]=(u-v)*122+(random()-.5)*scatter;
    points[i+1]=(layer-3)*62+(u+v)*35+drop-8+(random()-.5)*scatter;
    points[i+2]=(u+v)*95;
    points[i+3]=layer*10+kind;
  }
}

function sample(pixels,w,h,photo=false) {
  const pool=[];
  for(let i=0;i<w*h;i++){
    const k=i*4;
    if(photo) {
      const ink=1-pixels[k]/255;
      if(ink>.08)pool.push((i%w-w/2)*600/w,(Math.floor(i/w)-h/2)*600/w,ink);
    } else if(pixels[k+3]>50) {
      pool.push(i%w-w/2,Math.floor(i/w)-h/2,pixels[k]>100?2:pixels[k+1]>100?1:0);
    }
  }
  return pool;
}

// Only the cloud has visible connections. Search the nine adjacent cells.
function network(p) {
  const cells=new Map(), lines=[], limit=1200;
  const key=i=>Math.floor(p[i*4]/46)+128*Math.floor(p[i*4+1]/46);
  for(let i=0;i<limit;i++){
    const k=key(i);
    if(!cells.has(k)) cells.set(k,[]);
    cells.get(k).push(i);
  }
  for(let i=0;i<limit;i++){
    const near=[];
    for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){
      for(const j of cells.get(key(i)+x+128*y)||[]){
        if(j===i)continue;
        const d=(p[i*4]-p[j*4])**2+(p[i*4+1]-p[j*4+1])**2;
        if(d<46**2)near.push([j,d]);
      }
    }
    for(const [j] of near.sort((a,b)=>a[1]-b[1]).slice(0,3))lines.push(i,j);
  }
  return new Uint16Array(lines);
}

async function build({count, forms, word, photoUrl}) {
  const random=randomSource();
  const data=new Float32Array(count*4*12);
  const frame=n=>data.subarray(n*count*4,(n+1)*count*4);
  const ctx=new OffscreenCanvas(600,440).getContext('2d',{willReadFrequently:true});
  ctx.lineCap=ctx.lineJoin='round';
  const icons=forms.map(paths=>{
    ctx.clearRect(0,0,600,440);
    paths.forEach((d,i)=>{
      ctx.lineWidth=[5,3,6][i];
      ctx.strokeStyle=['blue','lime','red'][i];
      ctx.stroke(new Path2D(d));
    });
    return sample(ctx.getImageData(0,0,600,440).data,600,440);
  });
  stack(frame(0),random,[icons[5],icons[1],icons[4],icons[2],icons[0],icons[3],icons[6]]);
  const cloud=frame(1);
  for(let i=0;i<cloud.length;i+=4){
    const x=random()*800-400;
    cloud[i]=x;
    cloud[i+1]=Math.sin(x*.011)*76+(random()+random()-1)*290;
    cloud[i+2]=random()*260-130;
    cloud[i+3]=random();
  }
  const lines=network(cloud);
  const image=await createImageBitmap(await (await fetch(photoUrl)).blob());
  ctx.canvas.width=640;ctx.canvas.height=427;
  ctx.drawImage(image,0,0,640,427);
  image.close();
  const photo=sample(ctx.getImageData(0,0,640,427).data,640,427,true);
  const logo=sample(word,600,180);
  [photo,...icons,[],logo].forEach((pool,n)=>{
    const points=frame(n+2);
    if(!pool.length){points.set(cloud);return;}
    for(let i=0;i<points.length;i+=4){
      let j;
      do { j=Math.floor(random()*pool.length/3)*3; } while(!n && random()>pool[j+2]);
      const scatter=!n?1:n===9?0.8:random()<.12?36:random()<.3?9:2;
      points[i]=pool[j]+(random()-.5)*scatter;
      points[i+1]=pool[j+1]+(random()-.5)*scatter;
      points[i+2]=!n?(pool[j+2]-.45)*100:(random()-.5)*18;
      points[i+3]=pool[j+2]+(scatter>10?.5:0);
    }
  });
  return {targets:data,edges:lines};
}

if(typeof self!=='undefined') self.onmessage=e=>import('./light-render.js')
  .then(({render})=>render(e.data,build))
  .catch(error=>{ console.error(error);self.postMessage('fallback'); });
