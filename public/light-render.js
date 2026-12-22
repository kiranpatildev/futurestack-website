const counts = [14000, 30000, 60000];

function initialTier(gl, mobile, devicePixelRatio) {
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
  const memory = navigator.deviceMemory ?? 6;
  const cores = navigator.hardwareConcurrency || 4;
  if (memory<=2 || cores<=3 || /SwiftShader|llvmpipe|Mali-G5|Adreno.*[45]\d\d/i.test(gpu)) return 0;
  return mobile || memory<6 || cores<8 || devicePixelRatio>2 || /UHD Graphics/i.test(gpu) ? 1 : 2;
}

export async function render(input, build) {
  const {canvas,vertex,fragment,devicePixelRatio,mobile}=input;
  const fallback=()=>self.postMessage('fallback');
  const gl=canvas.getContext('webgl2',{antialias:false,depth:false,powerPreference:'low-power'});
  if (!gl) return fallback();
  let width=0,height=0,ratio=1,tier=initialTier(gl,mobile,devicePixelRatio);
  const capacity=counts[tier];
  const {targets,edges}=await build({...input,count:capacity});
  let program, active=-1;
  const uniforms={};
  let samples=0,sum=0;
  function resize(w,h){
    width=w;height=h;
    ratio=Math.min(devicePixelRatio,tier===0?1.25:tier===1?1.6:2);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  function offset(attribute,index){
    gl.vertexAttribPointer(attribute,4,gl.FLOAT,false,0,capacity*16*index);
  }
  function setup(){
    if(gl.isContextLost())return;
    program=gl.createProgram();
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
        console.error(gl.getShaderInfoLog(shader));
        return fallback();
      }
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return fallback();
    gl.useProgram(program);
    for(const name of ['screen','motion','stackMotion','action','boxA','boxB','lines','photoSize','lettering'])
      uniforms[name]=gl.getUniformLocation(program,name);

    // All particle targets share one immutable buffer. Change offsets, never re-upload on scroll.
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,targets,gl.STATIC_DRAW);
    for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);
    offset(3,1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,edges,gl.STATIC_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    active=-1;
    self.postMessage('ready');
  }
  function draw(v,dt){
    if(!program || gl.isContextLost())return;
    if(tier && dt>0 && dt<100){
      sum+=dt;
      if(++samples===45){
        if(sum>45*(mobile?32:19)){tier--;resize(width,height);}
        samples=sum=0;
      }
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    if(v.scene===10 || (v.photoOpacity===1 && v.captionPhase>=2))return;
    const index=Math.floor(v.scene);
    if(active!==index){
      offset(0,index);
      offset(1,index+1);
      offset(2,index===1 || index===2?10:12);
      active=index;
    }
    gl.uniform2f(uniforms.screen,width,height);
    gl.uniform4f(uniforms.photoSize,v.photoWidth,v.photoHeight,v.captionX,v.captionY);
    gl.uniform3f(uniforms.lettering,v.captionPhase,v.captionScale,v.photoOpacity);
    gl.uniform4f(uniforms.action,v.hovered,v.lift,v.selected,v.open);
    if(index===0)gl.uniform2f(uniforms.stackMotion,v.assembly,v.ripple);
    gl.uniform3fv(uniforms.boxA,v.boxes,index*3,3);
    gl.uniform3fv(uniforms.boxB,v.boxes,index*3+3,3);
    const size=Math.max(1.5,Math.min(2.05,width*.00146))*Math.pow(14000/counts[tier],.19);
    gl.uniform4f(uniforms.motion,v.scene,ratio*size,v.wave,v.pulse);
    if(Math.abs(v.scene-1)<.16){
      gl.uniform1f(uniforms.lines,1);
      gl.drawElements(gl.LINES,edges.length,gl.UNSIGNED_SHORT,0);
    }
    gl.uniform1f(uniforms.lines,0);
    gl.drawArrays(gl.POINTS,0,counts[tier]);
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});
  canvas.addEventListener('webglcontextrestored',setup);
  self.onmessage=({data})=>{
    if(data.width!==width || data.height!==height)resize(data.width,data.height);
    draw(data.state,data.elapsed);
    self.postMessage(counts[tier]);
  };
  setup();
}
