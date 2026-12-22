export const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 aPosA;
layout(location=1) in vec4 aPosB;
layout(location=2) in vec4 preview;
layout(location=3) in vec4 ribbon;
uniform vec3 boxA,boxB;
uniform vec2 screen;
uniform vec4 photoSize; // photo dimensions and caption origin relative to its centre
uniform vec3 motion; // scene, point diameter, connector pulse
uniform vec3 stackMotion; // initial assembly, pointer tilt
uniform vec3 lettering; // caption phase, type scale, photograph opacity
uniform vec4 action; // hover, hover mix, selection, open mix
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
  float alpha=kind==0.?.105:kind==1.?.94:kind==2.?.72:1.;
  vec3 rgb=kind==2.?mix(cobalt,ink,step(0.,q.x)*.82):mix(cobalt,ink,level*.055);
  float hover=action.x==level?action.y:0.;
  // Keep the roof mark between the two groups.
  if(kind==3.){
    q=vec2(q.x*.82+10.,-227.+(local+7.)*.82);
    rgb=mix(ink,cobalt,.35);
  }
  if(level>0.)alpha*=mix(.28*hover,1.,smoothstep(edge-1.,edge+1.,local));
  q+=stackMotion.yz*(p.z*2.+(3.-level)*.65)*(1.-action.w);
  if(level<action.x)q.y-=action.y*32.;
  q+=vec2(16.,-13.)*hover;
  if(kind==2.)rgb=mix(rgb,cobalt,hover);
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
    q=(p.zw-60.)*2.35;
    color=vec4(mix(ink,cobalt,.28),.98);
  }
  else if(id==2.){
    // Match object-fit:cover, the 52% focal point and the original clipped corner.
    vec2 pixel=q*box.z;
    pixel.y-=(600.*427./640.*box.z-photoSize.y)*.02;
    vec2 edge=photoSize.xy*.5-abs(pixel), corner=photoSize.xy*.5-pixel;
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
      float pulse=1.-smoothstep(0.,.26,abs(along-motion.z));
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
  if(id==0.)f=smoothstep(.05,.46,t);
  if(id==1.){
    // Reveal the architecture along the same diagonal as the light in the photo.
    float diagonal=clamp(.5+dot(aPosB.xy,vec2(.0011,-.0008)),0.,1.);
    float delay=.08+.16*diagonal+.16*(1.-aPosB.z);
    f=smoothstep(delay,delay+.35,t);
  }
  if(id==2.)f=smoothstep(.19+.45*sweep,.55+.45*sweep,t);
  vec4 ca,cb;
  vec2 a=target(aPosA,id,boxA,ca);
  vec2 b=target(aPosB,id+1.,boxB,cb);
  float spread=4.*f*(1.-f);
  vec2 q=mix(a,b,f);
  float scale=mix(boxA.z,boxB.z,f);
  tint=mix(ca,cb,f);
  if(id==0.){
    // Keep each bar filled as it levels out from the angle of the plates.
    float fill=smoothstep(.32,.78,t);
    vec2 mark=aPosB.zw-60.;
    mark.y=mark.y*.86-mark.x*.18;
    vec2 strokes=boxB.xy+mark*boxB.z*2.35;
    strokes.y-=max(0.,boxB.y-screen.y*.5)*.39;
    q=mix(mix(a,strokes,f),b,fill);
    // Feather the handoff where the particles pass behind the controls.
    float fromStack=q.y-(boxA.y+300.*boxA.z);
    float fade=smoothstep(0.,52.,max(-fromStack,fromStack-44.));
    tint.a*=mix(1.,fade,4.*f*(1.-f));
  }else if(id==1.){
    tint.a*=1.-.66*spread;
  }else if(id==2. || id==8.){
    // Fold into a travelling ribbon; both endpoints are exact in either direction.
    float phase=id==2.?smoothstep(.18,.82,t):smoothstep(0.,1.,t);
    float fold=sin(phase*pi);
    vec2 center=mix(boxA.xy,boxB.xy,phase);
    if(id==8. && screen.x<=820.)center.y+=fold*scale*68.;
    vec2 flow=center+scale*ribbon.xy*vec2(.66,id==8.?.37:.4);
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
  // Increase coverage on the solid mark without adding points to the buffer.
  if(id==0.)size*=1.+.6*f;
  if(id==1.)size*=1.+.6*(1.-f);
  if(id==0. && stackMotion.x<1.){
    // Reuse each point's final position and stable ID. Loose streams curl into
    // the base first, with the three bars on the top face settling last.
    float level=floor(aPosA.w*.1);
    float delay=(6.-level)*.07+.1*r+(aPosA.w==3.?.04:0.);
    float loose=(1.-smoothstep(delay,delay+.44,stackMotion.x))*(1.-action.w)*(1.-smoothstep(0.,.2,t));
    float angle=s*1.75*pi+level*.84+stackMotion.x*5.;
    float radius=192.+(r-.5)*106.+30.*sin(angle*2.+level);
    vec2 cloud=vec2(cos(angle)*radius,(level-3.)*57.+sin(angle)*radius*.28+40.*aPosA.z);
    q=mix(q,boxA.xy+cloud*boxA.z,loose);
    tint=mix(tint,vec4(mix(cobalt,ink,r*.48),.06+.35*s*s),sqrt(loose));
    size*=1.-loose*.08;
  }
  if(id==0. && aPosA.w==3.)size*=1.+.5*(1.-action.w)*(1.-f);
  if(id==1. || id==2.)size*=1.+.54*(id==1.?f:1.-f)*(1.-smoothstep(2.18,2.5,scene));
  if(id==1. || id==2.){
    // Reassign a subset of the photo particles to the two lines on the wall.
    float phase=lettering.x;
    tint.a*=1.-lettering.z;
    if(phase>0. && phase<2. && gl_VertexID%3!=0){
      vec2 glyph=preview.xy+vec2(300.,105.);
      float sweep=glyph.x/600.+glyph.y/600.;
      float gather=smoothstep(.49*sweep,.39+.49*sweep,phase);
      float drift=smoothstep(1.+.35*sweep,1.53+.35*sweep,phase);
      vec2 center=id==1.?boxB.xy:boxA.xy;
      vec2 letter=center+photoSize.zw+glyph*lettering.y;
      // Follow the diagonal shaft of sunlight, fading before the figure.
      letter+=vec2(1.,-.72)*drift*(.035+.13*r)*photoSize.x;
      q=mix(q,letter,gather);
      vec3 letterColor=preview.w==2.?gold:ink;
      float opacity=smoothstep(.95,.999,gather)*(1.-smoothstep(.0,.68,drift));
      tint=mix(tint,vec4(letterColor,opacity),smoothstep(.0,.5,gather));
      // Keep spaces between letters open when the caption is small on phones.
      float dotScale=clamp(lettering.y*1.55,.64,1.);
      size=mix(size,motion.y*(.95+.3*s)*dotScale,gather);
    }
  }
  gl_Position=vec4(q/screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  gl_PointSize=max(1.,size);
}`;

export const fragment = `#version 300 es
precision highp float;
in vec4 tint;
out vec4 light;
void main(){
  vec2 d=gl_PointCoord-.5;
  float alpha=tint.a*(1.-smoothstep(.095,.25,dot(d,d)));
  light=vec4(tint.rgb,alpha);
}`;
