// Shared by the WebGL worker and the pre-rendered transparent plate sprite.
export function randomSource() {
  let seed = 87433;
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
}

export function stack(points, random) {
  for (let i=0; i<points.length; i+=4) {
    const layer = (i/4)%7;
    let u=random()*2-1, v=random()*2-1, drop=0, kind=0;
    const r=random();
    if(layer===0 && r<.30) {
      // FutureStack's three slanted bars on the top plate.
      const row=Math.floor(Math.sqrt(random())*3), t=random();
      u=(random()*(.4+.3*row-.2*t)-.45)*1.22;
      v=(.5-row*.375-t*.25)*1.22;
      kind=3;
    } else if(r<(layer===0?.59:.34)) {
      if(random()<.5)u=random()<.5?-1:1;else v=random()<.5?-1:1;
      kind=1;
    } else if(r<(layer===0?.87:.66)) {
      if(random()<.5)u=1;else v=1;
      kind=random()<.72?2:1;
      drop=kind===2?random()*14:14;
    }
    const x=(u-v)*125;
    const y=(u+v)*29+drop-7;
    points[i]=x+random()-.5;
    points[i+1]=(layer-3)*72+y+random()-.5;
    points[i+2]=(u+v)*.5;
    points[i+3]=layer*10+kind;
  }
}
