import { render } from './light-render.js?v=5';
import { stack, randomSource } from './light-stack.js';

// Keep indices stable across tiers: each prefix contains every layer and every stroke.
function sample(pixels,w,h) {
  const pool=[];
  for(let i=0;i<w*h;i++){
    const k=i*4;
    if(pixels[k+3]>100) {
      pool.push(i%w-w/2,Math.floor(i/w)-h/2,pixels[k]>100?2:pixels[k+1]>100?1:0);
    }
  }
  return pool;
}

function pick(pool,random) {
  return Math.floor(random()*pool.length/3)*3;
}

// Pair the stack and photograph in horizontal bands, left to right. Sampling
// once by weight keeps thin edges at every tier without sorting every pixel.
function matchPhoto(plates,photo,{data,width,height},random) {
  const count=photo.length/4, rows=32, cols=64;
  const offsets=new Uint32Array(rows*cols+1), ids=new Uint32Array(count);
  const bin=i=>Math.floor((plates[i+1]+300)*rows/600)*cols+Math.floor((plates[i]+300)*cols/600);
  for(let i=0;i<plates.length;i+=4)offsets[bin(i)+1]++;
  for(let i=1;i<offsets.length;i++)offsets[i]+=offsets[i-1];
  for(let i=0;i<plates.length;i+=4)ids[offsets[bin(i)]++]=i;

  const weights=new Float32Array(width*height), edges=new Uint8Array(width*height);
  let total=0;
  for(let i=0;i<weights.length;i++){
    const k=i*4,ink=1-data[k]/255;
    const dx=i%width===width-1?0:Math.abs(data[k]-data[k+4]);
    const dy=i+width>=weights.length?0:Math.abs(data[k]-data[k+4*width]);
    edges[i]=Math.min(32,dx+dy);
    weights[i]=Math.min(1,ink*ink+(dx+dy)/120);
    total+=weights[i];
  }
  let accumulated=0,n=0,threshold=random()*total/count;
  for(let row=0;row<rows;row++){
    const start=Math.floor(row*height/rows),end=Math.floor((row+1)*height/rows);
    for(let x=0;x<width;x++)for(let y=start;y<end;y++){
      const pixel=y*width+x;
      accumulated+=weights[pixel];
      while(n<count && accumulated>=threshold){
        const i=ids[n++];
        photo[i]=(x-width/2)*600/width;
        photo[i+1]=(y-height/2)*600/width;
        photo[i+2]=edges[pixel]/32;
        photo[i+3]=weights[pixel];
        threshold=(n+random())*total/count;
      }
    }
  }
}

// Distribute samples so each quality tier covers the whole contour.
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
  // Stack, photo, clear, enterprise, clear, signature and hero previews.
  // The first transparent slot also holds the photo caption.
  const data=new Float32Array(count*4*7);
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
  // Reuse the sampled outlines at card scale, without extra WebGL contexts.
  const cards=icons.slice(0,6).map(pool=>{
    const points=new Float32Array(1500*4);
    contour(points,pool,random);
    return points;
  });
  self.postMessage({cards},cards.map(points=>points.buffer));
  const plates=frame(0), preview=frame(6);
  stack(plates,random);
  for(let i=0;i<plates.length;i+=4){
    const pool=icons[Math.floor(plates[i+3]/10)];
    const j=pick(pool,random);
    preview[i]=pool[j];preview[i+1]=pool[j+1];preview[i+3]=pool[j+2];
  }
  const image=await createImageBitmap(await (await fetch(photoUrl)).blob());
  ctx.canvas.width=640;ctx.canvas.height=427;
  ctx.drawImage(image,0,0,640,427);
  image.close();
  matchPhoto(plates,frame(1),ctx.getImageData(0,0,640,427),random);
  const logo=sample(word,600,180);
  contour(frame(2),sample(caption,600,210),random);
  contour(frame(3),icons[6],random);
  const signature=frame(5);
  for(let i=0;i<signature.length;i+=4){
    const j=pick(logo,random);
    signature[i]=logo[j]+random()-.5;
    signature[i+1]=logo[j+1]+random()-.5;
    signature[i+3]=logo[j+2];
  }
  return data;
}

self.onmessage=e=>render(e.data,build)
  .catch(error=>{ console.error(error);self.postMessage('fallback'); });
