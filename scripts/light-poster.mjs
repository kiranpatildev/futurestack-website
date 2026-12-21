// Generate two transparent plates from the same points as the live stack.
// The first is the brand plate. The second repeats for the six lower layers.
import sharp from 'sharp';
import { stack, randomSource } from '../public/light-stack.js';

const size=540, height=144, scale=size/600;
const points=new Float32Array(24500*4);
stack(points,randomSource());
const image=Buffer.alloc(size*height*2*4);
for(let i=0;i<points.length;i+=4){
  const kind=points[i+3]%10, layer=Math.floor(points[i+3]/10);
  if(layer>1)continue;
  const x=points[i], y=points[i+1]-(layer-3)*72;
  if(layer && y< -7-Math.abs(x)*.232)continue;
  const u=size/2+x*scale, v=height*(layer+.5)+y*scale;
  const color=kind===2 && x>0?[20,27,60]:[35,55,198];
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){
    const a=Math.round(u)+dx, b=Math.round(v)+dy;
    const opacity=Math.max(0,Math.min(1,1.48-Math.hypot(a-u,b-v)))*[.38,.9,.74,1][kind];
    if(!opacity)continue;
    const j=(b*size+a)*4;
    image.set(color,j);
    image[j+3]+=Math.round((255-image[j+3])*opacity);
  }
}
// Quantised alpha keeps the palette small enough for lossless WebP.
for(let i=3;i<image.length;i+=4)image[i]=Math.round(image[i]/51)*51;
await sharp(image,{raw:{width:size,height:height*2,channels:4}}).webp({lossless:true,effort:6}).toFile('public/images/stack-light.webp');
