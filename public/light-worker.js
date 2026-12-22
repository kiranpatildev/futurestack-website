import { render } from './light-render.js';
import { stack, randomSource } from './light-stack.js';

// Keep indices stable across tiers: each prefix contains every layer and every stroke.
function sample(pixels,w,h,photo=false) {
  const pool=[];
  for(let i=0;i<w*h;i++){
    const k=i*4;
    if(photo) {
      const ink=1-pixels[k]/255;
      if(ink<=.08)continue;
      const edge=Math.abs(pixels[k]-pixels[k+4]||0)+Math.abs(pixels[k]-pixels[k+4*w]||0);
      pool.push((i%w-w/2)*600/w,(Math.floor(i/w)-h/2)*600/w,Math.min(1,ink*ink+edge/120));
    } else if(pixels[k+3]>100) {
      pool.push(i%w-w/2,Math.floor(i/w)-h/2,pixels[k]>100?2:pixels[k+1]>100?1:0);
    }
  }
  return pool;
}

// A folded mesh. The first points carry the edges and the rest trace its contours.
function network(points,random) {
  const lines=[], cols=55, rows=13;
  for(let i=0;i<points.length/4;i++){
    const node=i<cols*rows;
    const u=node?(i%cols)/(cols-1):random();
    const v=node?Math.floor(i/cols)/(rows-1):Math.round(random()*(rows-1))/(rows-1);
    const x=u*2-1, z=v*2-1;
    const twist=x*4.5+z*1.15;
    points[4*i]=x*350+Math.sin(twist)*z*34;
    points[4*i+1]=Math.sin(twist)*104+Math.sin(x*2.1-1)*z*103;
    points[4*i+2]=Math.cos(twist)*z*98;
    points[4*i+3]=node?1:0;
    if(!node)continue;
    if(i%cols)lines.push(i,i-1);
    if(i>=cols){
      lines.push(i,i-cols);
      if(i%cols)lines.push(i,i-cols-1);
    }
  }
  return new Uint16Array(lines);
}

function pick(pool,random) {
  return Math.floor(random()*pool.length/3)*3;
}

// Match nearby strokes across product scenes. Bucket once, then distribute the
// ordered samples through the buffer so a lower draw count still covers the icon.
function contour(points,pool,random) {
  const bins=Array.from({length:30},()=>[]);
  // Pixels arrive in scanline order, so each vertical strip is already sorted.
  for(let j=0;j<pool.length;j+=3)bins[Math.floor((pool[j]+300)/20)].push(j);
  const ordered=bins.flat();
  const count=points.length/4;
  for(let n=0;n<count;n++){
    const j=ordered[Math.floor(n*ordered.length/count)];
    const i=((n*7919)%count)*4;
    points[i]=pool[j]+random()-.5;
    points[i+1]=pool[j+1]+random()-.5;
    points[i+2]=random()*2-1;
    points[i+3]=pool[j+2];
  }
}

async function build({count, forms, word, caption, photoUrl}) {
  const random=randomSource();
  // One contiguous allocation: 12 scroll targets followed by the seven interleaved previews.
  const data=new Float32Array(count*4*13);
  const frame=n=>data.subarray(n*count*4,(n+1)*count*4);
  const ctx=new OffscreenCanvas(600,440).getContext('2d',{willReadFrequently:true});
  ctx.lineCap=ctx.lineJoin='round';
  const icons=forms.map(paths=>{
    ctx.clearRect(0,0,600,440);
    paths.forEach((d,i)=>{
      ctx.lineWidth=[4,3,5][i];
      ctx.strokeStyle=['blue','lime','red'][i];
      ctx.stroke(new Path2D(d));
    });
    return sample(ctx.getImageData(0,0,600,440).data,600,440);
  });
  const plates=frame(0), preview=frame(12);
  stack(plates,random);
  for(let i=0;i<plates.length;i+=4){
    const pool=icons[Math.floor(plates[i+3]/10)];
    const j=pick(pool,random);
    preview[i]=pool[j];preview[i+1]=pool[j+1];preview[i+3]=pool[j+2];
  }
  const lines=network(frame(1),random);
  const image=await createImageBitmap(await (await fetch(photoUrl)).blob());
  ctx.canvas.width=640;ctx.canvas.height=427;
  ctx.drawImage(image,0,0,640,427);
  image.close();
  const photo=sample(ctx.getImageData(0,0,640,427).data,640,427,true);
  const logo=sample(word,600,180);
  // Scene 10 is transparent behind the principles. Its unused coordinates
  // store the photo lettering without increasing the particle buffer size.
  [photo,...icons,sample(caption,600,210),logo].forEach((pool,n)=>{
    const points=frame(n+2);
    if(n>=1 && n<=icons.length+1)return contour(points,pool,random);
    for(let i=0;i<points.length;i+=4){
      let j;
      do { j=pick(pool,random); } while(!n && random()>pool[j+2]);
      points[i]=pool[j]+random()-.5;
      points[i+1]=pool[j+1]+random()-.5;
      points[i+2]=random()*2-1;
      points[i+3]=pool[j+2];
    }
  });
  return {targets:data,edges:lines};
}

self.onmessage=e=>render(e.data,build)
  .catch(error=>{ console.error(error);self.postMessage('fallback'); });
