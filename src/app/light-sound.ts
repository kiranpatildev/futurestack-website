// Synthesize the soundtrack locally. Never queue effects behind blocked autoplay.
export function makeSound(onStateChange: () => void) {
  const ctx=new AudioContext();
  ctx.onstatechange=onStateChange;
  const master=ctx.createGain(), compressor=ctx.createDynamicsCompressor();
  master.gain.value=.16;
  master.connect(compressor).connect(ctx.destination);
  const pad=ctx.createBiquadFilter(),level=ctx.createGain();
  pad.type='lowpass';pad.frequency.value=200;level.gain.value=.12;
  pad.connect(level).connect(master);
  for(const hz of [55,82,165]){
    const o=ctx.createOscillator();
    o.frequency.value=hz;o.detune.value=hz===82?-4:3;o.connect(pad);o.start();
  }
  const wave=ctx.createBuffer(1,ctx.sampleRate*.55,ctx.sampleRate);
  const noise=wave.getChannelData(0);
  for(let i=0;i<noise.length;i++)noise[i]=Math.random()*2-1;
  const scale=[294,330,370,440,494,588,660];
  function tone(hz:number,amp:number,duration:number,delay=0,end=hz){
    const start=ctx.currentTime+delay;
    const osc=ctx.createOscillator(), gain=ctx.createGain();
    osc.frequency.value=hz;
    osc.frequency.exponentialRampToValueAtTime(end,start+duration);
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(amp,start+.015);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(gain).connect(master);
    osc.start(start);osc.stop(start+duration);
  }
  function chime(i:number,tick=false){
    if(ctx.state!=='running')return;
    const hz=scale[i%scale.length];
    tone(hz,tick?.085:.33,tick?.16:1.2);
    tone(hz*2.005,tick?.018:.06,tick?.07:.54);
  }
  return {
    chime,
    reveal(scene:'logo'|'quote'){
      if(ctx.state!=='running')return;
      if(scene==='logo'){
        // Three distinct attacks to echo the three bars of the mark.
        [294,440,588].forEach((hz,i)=>tone(hz,.26,1.25,i*.085));
      }else{
        // A quieter, sustained chord as the last letters settle.
        [220,330,440,554].forEach((hz,i)=>tone(hz,.16,1.9,i*.025));
      }
    },
    morph(i:number,speed:number){
      if(ctx.state!=='running')return;
      const now=ctx.currentTime;
      const source=ctx.createBufferSource(),band=ctx.createBiquadFilter(),gain=ctx.createGain();
      source.buffer=wave;band.type='bandpass';band.frequency.value=180;
      band.frequency.exponentialRampToValueAtTime(1750,now+.48);
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(.035+speed*.14,now+.21);
      gain.gain.linearRampToValueAtTime(0,now+.53);
      source.connect(band).connect(gain).connect(master);source.start();
      if(i===11)[147,220,294,370].forEach((hz,j)=>tone(hz,.19,2.6,j*.06));
      else chime(i);
    },
    update(progress:number,speed:number){
      pad.frequency.setTargetAtTime(160+progress*530+speed*750,ctx.currentTime,.16);
      level.gain.setTargetAtTime(.09+speed*.07,ctx.currentTime,.16);
    },
    mute(quiet:boolean){master.gain.setTargetAtTime(quiet?0:.16,ctx.currentTime,.035)},
    get running(){return ctx.state==='running'},
    resume:()=>ctx.resume(),
    destroy:()=>{
      ctx.onstatechange=null;
      return ctx.close();
    },
  };
}
