// Run with node scripts/light-poster.mjs after changing the stack geometry.
import sharp from 'sharp';
import { stack, randomSource } from '../public/light-worker.js';

const size=560;
const points=new Float32Array(36000*4);
stack(points,randomSource());
const ink=new Float32Array(size*size);
for(let i=0;i<points.length;i+=4){
  const kind=points[i+3]%10;
  const layer=Math.floor(points[i+3]/10);
  if(layer && (kind===4 || points[i+1] < (layer-3)*62+16-Math.abs(points[i])*.287))continue;
  const x=size*(.5+points[i]/600),y=size*(.5+points[i+1]/600);
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
    const u=Math.round(x)+a,v=Math.round(y)+b;
    ink[v*size+u]+=Math.exp(-((u-x)**2+(v-y)**2)/2)*[.38,.48,.58,.12,.94][kind];
  }
}
const image=Buffer.alloc(size*size*3);
ink.forEach((d,i)=>{
  const t=Math.floor(i/size)/size;
  const colors=[125*t*t,Math.max(19,187-t*210),242];
  for(let c=0;c<3;c++)image[3*i+c]=colors[c]+([250,249,246][c]-colors[c])*Math.exp(-d);
});
await sharp(image,{raw:{width:size,height:size,channels:3}}).webp({quality:63}).toFile('public/images/stack-light.webp');
