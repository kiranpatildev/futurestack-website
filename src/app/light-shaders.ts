export const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 aPosA;
layout(location=1) in vec4 aPosB;
uniform vec3 boxA,boxB; // centre and scale in CSS pixels
uniform vec2 screen, pointer, photoSize;
uniform vec4 motion; // time, normalised scene, opening time, point radius
uniform vec4 action; // hover, selection, hold amount, shock age
uniform vec4 strike; // burst origin, strength, assembly time
uniform float lines;
out vec4 tint;
float seed(float n){return fract(sin(n)*43758.5453);}
vec2 spin(vec2 v,float a){return mat2(cos(a),sin(a),-sin(a),cos(a))*v;}
const vec3 gold=vec3(1.,.59,.095);

// Analytic curl of a sum of sinusoidal stream functions.
vec2 curl(vec2 p,float z){
  return vec2(cos(p.y+z),-sin(p.x-z))+.53*vec2(1.,-1.)*sin(dot(p,vec2(1.81))+z);
}
vec2 target(vec4 p, float id, vec3 box, float r, float time, out vec4 color){
  vec2 q=p.xy;
  float a=.55;
  vec3 rgb=vec3(.07,.20,.86);
  if(id==0.){
    float level=floor(p.w*.1), type=mod(p.w,10.);
    float pick=action.y;
    float selected=1.-step(.5,abs(level-pick));
    float open=motion.z;
    float hover=1.-step(.5,abs(level-action.x));
    float yaw=.055*sin(time*.61);
    if(pointer.x>=0.)yaw+=.11*clamp((pointer.x-box.x)/box.z/275.,-1.,1.);
    float local=q.y-(level-3.)*62.;
    float behind=1.-smoothstep(10.,22.,local+abs(q.x)*.287);
    float pulse=exp(-pow(abs(mod(time*2.,12.)-level-1.),2.)*2.);
    float lift=level<pick?-70.:17.;
    q+=vec2(yaw*p.z,2.8*sin(time*1.22-level*.62)-hover*6.);
    q+=vec2(36.*selected,mix(lift,12.,selected))*open;
    rgb=mix(vec3(.005,.65,.87),vec3(.44,.06,.95),level/6.);
    rgb.b=1.;
    a=type==1.?.91:type==2.?.78:type==3.?.22:.44;
    if(type==2.)rgb*=.68;
    if(level>0. && type!=3.) a*=mix(1.-.95*behind,1.,selected*open);
    if(type==0. || type==3.)a*=1.-.86*selected*open;
    if(type>=4.){
      a=level==0. && type==4.?1.-selected*open:selected*open;
      rgb=vec3(.015,.07,.72);
      q.y+=selected*open*(local*.47+5.);
    }
    a*=1.+.56*pulse+.42*hover;
    rgb=mix(rgb,vec3(.03,.12,.86),.34*hover);
    float intro=1.-smoothstep(0.,.96,strike.w-(6.-level)*.23-r*.26);
    q=mix(q,spin(vec2(770.+r*460.,0.),r*62.+intro*1.7),intro*intro);
    rgb*=1.-intro*.88;
  }else if(id==1. || id==10.){
    q+=curl(q*.012,time*.38)*27.;
    rgb=r>.96?vec3(.96,.3,.02):vec3(.08,.25,.88);
    a=id==10.?.022:.32;
  }else if(id==2.){
    float settled=1.-smoothstep(.0,.30,abs(motion.y-2.));
    q.x+=p.z*.07*sin(time*.74)*(1.-settled);
    rgb=r>.992?vec3(.95,.29,0.):r>.98?rgb:vec3(.08,.09,.13);
    float person=1.-smoothstep(21.,39.,length((q-vec2(77.,12.))*vec2(1.6,.68)));
    // Match the photograph's 52% vertical focal point and clipped corner.
    vec2 pixel=q*box.z;
    pixel.y-=(600.*427./640.*box.z-photoSize.y)*.02;
    vec2 edge=photoSize*.5-abs(pixel);
    vec2 corner=photoSize*.5-pixel;
    float inset=min(min(edge.x,edge.y),dot(corner,vec2(1.,30./39.))-30.);
    float visible=smoothstep(0.,6.,inset);
    a=p.w*visible*(1.-person*(1.-smoothstep(1.85,2.,motion.y)));
    color=vec4(rgb,a);
    return box.xy+pixel;
  }else if(id==11.){
    rgb=vec3(.01,.03,.42);
    a=.86;
  }else{
    float part=floor(p.w);
    float arrival=clamp((motion.y-id+.42)*2.8,0.,1.);
    float scan=mod(time*.32,1.);
    rgb=part==2.?gold:part==1.?vec3(.39,.66,1.):vec3(.07,.32,1.);
    a=fract(p.w)>.1?.065:.40;
    if(id==3.){
      float order=clamp((q.y+120.)/240.+q.x/1200.,0.,1.);
      if(part==1.){a*=smoothstep(order-.12,order,arrival);rgb+=vec3(1.)*exp(-abs(scan-order)*70.);}
      if(part==2.)a*=smoothstep(.76,1.,arrival);
    }
    if(id==4.){
      float y=(q.y+150.)/300.;
      rgb+=vec3(.45,.8,1.)*exp(-abs(scan-y)*74.);
      if(r>.97){
        q=vec2((r-.985)*6800.-18.,scan*207.-131.);
        rgb=vec3(.12,.54,1.);a=.18;
      }
      if(part==2.)a*=smoothstep(y-.1,y,arrival);
    }
    if(id==5. && part==2.)a*=.76+.36*sin(time*3.);
    if(id==6. && part==2. && q.y<0.)q.y-=10.*max(0.,sin(time*5.-floor((q.x+34.)/28.)*1.5));
    if(id==7. && part==2.)q+=spin(vec2(14.,0.),time+floor((q.x+300.)/200.)*2.);
    if(id==8. && part==1. && q.y>0.)q.y=mix(126.,q.y,.45+.55*arrival+.04*sin(time*2.+floor(q.x/80.)));
    if(id==9.){
      rgb=part==1.?vec3(1.,.55,.26):vec3(1.,.19,.01);
      if(part==2.)rgb+=vec3(1.)*exp(-abs(scan-fract((q.x+155.)/220.))*35.);
    }
  }
  color=vec4(rgb,a);
  return box.xy+q*box.z;
}

void main(){
  float time=motion.x, id=floor(motion.y), t=fract(motion.y);
  float r=seed(float(gl_VertexID)+.37), s=seed(float(gl_VertexID)*.17+6.);
  float f=smoothstep(.18*r,.82+.18*r,t);
  vec4 ca,cb;
  vec2 a=target(aPosA,id,boxA,r,time,ca), b=target(aPosB,id+1.,boxB,r,time,cb);
  vec2 q=mix(a,b,f);
  float wave=4.*f*(1.-f);
  vec2 centre=mix(boxA.xy,boxB.xy,f);
  float scale=mix(boxA.z,boxB.z,f);
  q+=wave*scale*(curl(vec2(r,s)*14.,t*4.)*105.+vec2(aPosA.z*.45,0.))+(q-centre)*wave*.1;
  tint=mix(ca,cb,f);
  tint.a*=1.-.69*wave;
  float size=motion.w*(.72+.42*s+.13*sin(time*2.+r*58.));
  if(id==0. && mod(aPosA.w,10.)>=4.)size*=1.+.46*motion.z*(1.-f);
  if(r<.012 && lines<.5){
    // A separate gold page follows the composition, with a delayed tail.
    float trail=pow(r/.012,3.);
    float g=smoothstep(trail*.36,.92+trail*.08,t);
    vec2 start=id==0.?vec2(242.,-142.):id==8.?vec2(170.,-19.):vec2(207.,-144.);
    vec2 end=id+1.==8.?vec2(170.,-19.):vec2(207.,-144.);
    if(id==1.)end.y=-.30*photoSize.y/boxB.z;
    if(id==2.)start.y=-.30*photoSize.y/boxA.z;
    vec2 page=vec2(s-.5,seed(s*117.)-.5);
    if(r<.008)page/=max(.001,2.*max(abs(page.x),abs(page.y)));
    else page=vec2(page.x*.64,floor(page.y*4.)*.17);
    page=spin(page*vec2(27.,36.),.22*sin(time));
    q=mix(boxA.xy+boxA.z*start,boxB.xy+boxB.z*end,g)+scale*(vec2(0.,sin(time*1.6)*6.-sin(g*3.14)*148.)+page);
    tint=vec4(gold,.72-trail*.6);
    tint.a*=(1.-smoothstep(8.,9.,motion.y))*smoothstep(.25,.96,strike.w);
    size*=1.1;
  }
  vec2 delta=q-pointer;
  float d=length(delta);
  if(motion.y<1.){
    q+=delta/max(1.,d)*exp(-d*d/2700.)*18.;
    tint.rgb+=vec3(.06,.2,.26)*exp(-d*d/8600.);
  }
  if(action.z>0.){
    float arm=floor(s*5.)*1.25664;
    vec2 orbit=spin(vec2((17.+r*129.)*scale,0.),arm+6.*r+time*2.5+.6*sin(s*304.));
    orbit.y*=.75;
    q=pointer+mix(spin(delta,action.z*3.),spin(orbit,-.32),action.z);
  }
  if(action.w<1.){
    float k=1.-action.w;
    vec2 ray=spin(vec2(1.,0.),s*30.+time*4.);
    q=mix(q,strike.xy+ray*((22.+r*84.)*scale+sin(action.w*3.14159)*strike.z*r),k*k);
  }
  if(lines>.5)tint=vec4(.06,.18,.58,.25*(1.-abs(motion.y-1.)));
  gl_Position=vec4(q/screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  gl_PointSize=max(1.,size);
}`;

export const fragment = `#version 300 es
precision highp float;
in vec4 tint;
uniform float lines;
out vec4 light;
void main(){
  float alpha=tint.a;
  if(lines<.5){
    vec2 d=gl_PointCoord-.5;
    float z=dot(d,d);
    alpha*=exp(-z*23.)+.13*exp(-z*10.);
  }
  light=vec4(tint.rgb,clamp(alpha,0.,1.));
}`;
