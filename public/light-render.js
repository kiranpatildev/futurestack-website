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
  const ready=()=>self.postMessage('ready');
  const gl=canvas.getContext('webgl2',{antialias:false,depth:false,powerPreference:'low-power'});
  if (!gl) return fallback();
  let width=0,height=0,ratio=1,tier=initialTier(gl,mobile,devicePixelRatio);
  const capacity=counts[tier];
  const {targets,edges}=await build({...input,count:capacity});
  let program, active=-1;
  const buffers=[];
  const uniforms={};
  const frames=new Float32Array(30);
  let samples=0,sum=0,grace=45;
  function resize(w,h){
    width=w;height=h;
    ratio=Math.min(devicePixelRatio,w<=820?1.5:1.75)*[.74,.88,1][tier];
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  function setup(){
    if (!targets || !gl || gl.isContextLost()) return;
    program=gl.createProgram();
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return fallback();
    }
    gl.useProgram(program);
    for(const name of ['screen','motion','action','strike','boxA','boxB','lines','photoSize'])uniforms[name]=gl.getUniformLocation(program,name);
    uniforms.pointer=gl.getUniformLocation(program,'pointer');
    buffers.length=0;
    for(let i=0;i<2;i++){
      const buffer=gl.createBuffer();
      buffers.push(buffer);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,capacity*16,gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,4,gl.FLOAT,false,0,0);
    }
    const indices=gl.createBuffer();
    buffers.push(indices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,edges,gl.STATIC_DRAW);
    gl.enable(gl.BLEND);
    active=-1;
    ready();
  }
  function draw(v,dt){
    if(!gl || !program || gl.isContextLost())return;
    if(grace>0)grace--;
    else if(tier && dt>0){
      const slot=samples++%30;
      sum+=Math.min(dt,80)-frames[slot];
      frames[slot]=Math.min(dt,80);
      if(samples>=30 && sum>600){
        tier--;resize(width,height);
        samples=sum=0;frames.fill(0);grace=45;active=-1;
      }
    }
    const index=Math.floor(v.scene);
    if(active!==index){
      for(let i=0;i<2;i++){
        gl.bindBuffer(gl.ARRAY_BUFFER,buffers[i]);
        gl.bufferSubData(gl.ARRAY_BUFFER,0,targets,(index+i)*capacity*4,counts[tier]*4);
      }
      active=index;
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uniforms.screen,width,height);
    if(index===1 || index===2)gl.uniform2f(uniforms.photoSize,v.photoWidth,v.photoHeight);
    gl.uniform2f(uniforms.pointer,v.x,v.y);
    gl.uniform4f(uniforms.action,v.hovered,v.selected,v.hold,v.shock);
    gl.uniform4f(uniforms.strike,v.burstX,v.burstY,v.strength,v.intro);
    gl.uniform3fv(uniforms.boxA,v.boxes,index*3,3);
    gl.uniform3fv(uniforms.boxB,v.boxes,index*3+3,3);
    const size=ratio*Math.max(2.6,Math.min(4.2,width*.0031))*Math.pow(60000/counts[tier],.37);
    gl.uniform4f(uniforms.motion,v.time,v.scene,v.open,v.scene>2.6?size*.73:size);
    gl.blendFuncSeparate(gl.SRC_ALPHA,v.dark>.65?gl.ONE:gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    if(v.scene>.25 && v.scene<1.75){
      gl.uniform1f(uniforms.lines,1);
      gl.drawElements(gl.LINES,edges.length,gl.UNSIGNED_SHORT,0);
    }
    gl.uniform1f(uniforms.lines,0);
    gl.drawArrays(gl.POINTS,0,counts[tier]);
  }
  function lost(e){e.preventDefault();fallback();}
  canvas.addEventListener('webglcontextlost',lost);
  canvas.addEventListener('webglcontextrestored',setup);
  self.onmessage=({data})=>{
    if(data.width!==width || data.height!==height)resize(data.width,data.height);
    draw(data.state,data.elapsed);
    self.postMessage(counts[tier]);
  };
  setup();
}
