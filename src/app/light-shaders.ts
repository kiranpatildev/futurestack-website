export const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 aPosA;
layout(location=1) in vec4 aPosB;
layout(location=2) in vec4 preview;
layout(location=3) in vec4 ribbon;
uniform vec3 boxA,boxB;
uniform vec2 screen,photoSize;
uniform vec4 motion; // scene, point diameter, answer sheet descent, connector pulse
uniform vec4 action; // hover, hover mix, selection, open mix
uniform float lines;
out vec4 tint;
const vec3 cobalt=vec3(35.,55.,198.)/255.;
const vec3 ink=vec3(20.,27.,60.)/255.;
const vec3 gold=vec3(232.,137.,12.)/255.;
const float pi=3.14159265;
float hash(float x){ x=fract(x*.1031); x*=x+33.33; return fract(x*(x+x)); }
vec3 pigment(float part,float id){
  if(id==9.)return part==1.?ink:cobalt;
  return part==2.?gold:part==1.?cobalt:ink;
}

vec2 plate(vec4 p,out vec4 color){
  float level=floor(p.w*.1), kind=mod(p.w,10.);
  vec2 q=p.xy;
  float local=q.y-(level-3.)*72.;
  float edge=-7.-abs(q.x)*.232;
  float alpha=kind==0.?.36:kind==1.?.9:kind==2.?.74:1.;
  if(level>0.)alpha*=smoothstep(edge-1.,edge+1.,local);
  vec3 rgb=kind==2.?mix(cobalt,ink,step(0.,q.x)*.65):mix(cobalt,ink,level*.065);
  float hover=action.x==level?action.y:0.;
  q.y-=hover*10.;
  if(action.x!=level)alpha*=1.-.65*action.y;
  float open=action.w;
  if(level==action.z && open>0.){
    // Pull the plate forward first, then rotate its plane upright around the centre.
    float turn=smoothstep(.14,1.,open);
    float arc=sin(pi*open);
    q.x+=arc*68.;
    q.y=mix(q.y,local,open)-arc*18.;
    vec2 face=vec2(preview.x,preview.y*sin(turn*pi*.5))*.89;
    q=mix(q,face,turn);
    rgb=mix(rgb,pigment(preview.w,level+3.),turn);
    alpha=mix(alpha,.94,turn);
  }else alpha*=1.-smoothstep(0.,.6,open);
  color=vec4(rgb,alpha);
  return q;
}

vec2 target(vec4 p,float id,vec3 box,out vec4 color){
  vec2 q=p.xy;
  if(id==0.)q=plate(p,color);
  else if(id==1.){
    color=vec4(mix(cobalt,ink,smoothstep(-98.,98.,p.z)),p.w==1.?.92:.23);
  }else if(id==2.){
    // Match object-fit:cover, the 52% focal point and the original clipped corner.
    vec2 pixel=q*box.z;
    pixel.y-=(600.*427./640.*box.z-photoSize.y)*.02;
    vec2 edge=photoSize*.5-abs(pixel), corner=photoSize*.5-pixel;
    float inset=min(min(edge.x,edge.y),dot(corner,vec2(1.,30./39.))-30.);
    float visible=smoothstep(0.,3.,inset);
    color=vec4(mix(cobalt,ink,p.w),(.25+p.w*.74)*visible);
    return box.xy+pixel;
  }else if(id==10.){
    color=vec4(ink,0.);
  }else if(id==11.){
    color=vec4(cobalt,.94);
  }else{
    color=vec4(pigment(p.w,id),.84);
    if(id==9. && p.w==2.){
      float along=(q.x<0.?q.x+135.:q.x-75.)/60.;
      float pulse=1.-smoothstep(0.,.26,abs(along-motion.w));
      color.a=.22+.78*pulse;
      q.y+=p.z*5.*pulse;
    }
  }
  return box.xy+q*box.z;
}

void main(){
  float scene=motion.x,id=floor(scene),t=fract(scene);
  float r=hash(float(gl_VertexID)+.27), s=hash(float(gl_VertexID)+14.31);
  // Draw the new contour across the old one instead of scattering an entire shape.
  float sweep=clamp(.5+aPosB.x/660.,0.,1.);
  float f=smoothstep(.52*sweep,.48+.52*sweep,t);
  if(id==1.)f=smoothstep(.45*sweep,.31+.45*sweep,t);
  if(id==2.)f=smoothstep(.19+.45*sweep,.55+.45*sweep,t);
  vec4 ca,cb;
  vec2 a=target(aPosA,id,boxA,ca);
  vec2 b=target(aPosB,id+1.,boxB,cb);
  float spread=4.*f*(1.-f);
  vec2 q=mix(a,b,f);
  float scale=mix(boxA.z,boxB.z,f);
  tint=mix(ca,cb,f);
  if(id==0. || id==2. || id==8.){
    // Fold into a travelling ribbon; both endpoints are exact in either direction.
    float phase=id==2.?smoothstep(.18,.82,t):smoothstep(0.,1.,t);
    float fold=sin(phase*pi);
    vec2 center=mix(boxA.xy,boxB.xy,phase);
    if(id==0.)center.y+=fold*screen.y*(screen.x<=620.?.39:.18);
    if(id==8. && screen.x<=820.)center.y+=fold*scale*68.;
    vec2 flow=center+scale*ribbon.xy*vec2(.66,id==8.?.37:id==2.?.4:.53);
    q=mix(q,flow,fold*fold);
    tint.a=mix(tint.a,.36,fold*fold);
    tint.rgb=mix(tint.rgb,cobalt,fold);
  }else{
    q+=spread*scale*vec2(16.*(s-.5),44.*(r-.5));
    tint.a*=1.-.87*spread;
  }
  if(id==9.)q=a;
  if(id==10.)q=b;
  float size=motion.y*(.86+.28*s);
  if(id==0. && aPosA.w==3.)size*=1.+.5*(1.-action.w);
  if(id==1. || id==2.)size*=1.+.54*(id==1.?f:1.-f)*(1.-smoothstep(2.18,2.5,scene));
  if(id==0. && gl_VertexID<300 && lines<.5 && action.w==0. && motion.z>0.){
    float path=motion.z;
    vec2 page=vec2(r,s)-.5;
    if(gl_VertexID<212)page/=max(.001,2.*max(abs(page.x),abs(page.y)));
    else page=vec2(page.x*.65,floor(page.y*4.)*.16);
    vec2 down=vec2(142.+38.*sin(path*pi),mix(-239.,221.,path));
    float lead=smoothstep(0.,.82,t);
    q=mix(boxA.xy+boxA.z*down,boxB.xy,lead)+page*vec2(35.,46.)*boxA.z;
    if(screen.x<=620.)q.y+=sin(lead*pi)*screen.y*.20;
    tint=vec4(gold,smoothstep(.0,.07,path)*(1.-smoothstep(.48,.82,t)));
    size*=1.4;
  }
  if(lines>.5)tint=vec4(mix(ink,cobalt,r),.40*(1.-smoothstep(.03,.16,abs(scene-1.))));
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
    alpha*=1.-smoothstep(.095,.25,dot(d,d));
  }
  light=vec4(tint.rgb,alpha);
}`;
