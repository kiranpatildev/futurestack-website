import { render } from './light-render.js?v=3';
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

// Keep the ribbon for later transitions in xy. Group adjacent plates into
// the three bars of the 120-unit mark so the particles never cross en masse.
function transition(points,random) {
  for(let i=0;i<points.length/4;i++){
    const u=random(),v=Math.round(random()*12)/12;
    const x=u*2-1, z=v*2-1;
    const twist=x*4.5+z*1.15;
    points[4*i]=x*350+Math.sin(twist)*z*34;
    points[4*i+1]=Math.sin(twist)*104+Math.sin(x*2.1-1)*z*103;
    const layer=i%7,row=Math.floor(layer/3);
    const y=(layer%3+random())/(row===2?1:3);
    points[4*i+2]=random()*(120-row*36-24*y);
    points[4*i+3]=row*45+30*y;
  }
}

function pick(pool,random) {
  return Math.floor(random()*pool.length/3)*3;
}

// Pair the mark and photograph in horizontal bands, left to right. Sampling
// once by weight keeps thin edges at every tier without sorting every pixel.
function matchPhoto(mark,photo,{data,width,height},random) {
  const count=photo.length/4, rows=32, cols=64;
  const offsets=new Uint32Array(rows*cols+1), ids=new Uint32Array(count);
  const bin=i=>Math.floor(mark[i+3]*rows/120)*cols+Math.floor(mark[i+2]*cols/120);
  for(let i=0;i<mark.length;i+=4)offsets[bin(i)+1]++;
  for(let i=1;i<offsets.length;i++)offsets[i]+=offsets[i-1];
  for(let i=0;i<mark.length;i+=4)ids[offsets[bin(i)]++]=i;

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
  transition(frame(1),random);
  const image=await createImageBitmap(await (await fetch(photoUrl)).blob());
  ctx.canvas.width=640;ctx.canvas.height=427;
  ctx.drawImage(image,0,0,640,427);
  image.close();
  matchPhoto(frame(1),frame(2),ctx.getImageData(0,0,640,427),random);
  const logo=sample(word,600,180);
  // Scene 10 is transparent behind the principles. Its unused coordinates
  // store the photo lettering without increasing the particle buffer size.
  icons.forEach((pool,n)=>contour(frame(n+3),pool,random));
  contour(frame(10),sample(caption,600,210),random);
  const signature=frame(11);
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
