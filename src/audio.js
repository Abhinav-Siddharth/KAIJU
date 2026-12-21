// Original music and effects, built from short Web Audio envelopes. No audio downloads.
class Sound{
 constructor(){this.cool={};this.beat=0;this.next=0}
 start(){
  if(!prefs.sound)return;
  try{
   if(!this.ctx){
    const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
    const limit=c.createDynamicsCompressor();limit.threshold.value=-14;limit.ratio.value=9;limit.connect(c.destination);
    this.out=c.createGain();this.out.gain.value=.56;this.out.connect(limit);
    const buf=this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=rand(-1,1)
   }
   if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
   this.out.gain.setTargetAtTime(.56,this.ctx.currentTime,.015)
  }catch{this.ctx=null}
 }
 toggle(){prefs.sound=!prefs.sound;if(prefs.sound)this.start();else if(this.ctx)this.out.gain.setTargetAtTime(0,this.ctx.currentTime,.015);storage.set('prefs',prefs)}
 voice(wave,a,b,life,volume,delay=0){
  const c=this.ctx,t=c.currentTime+delay,g=c.createGain();g.connect(this.out);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+life);
  let src,osc;
  if(wave==='noise'){
   src=c.createBufferSource();src.buffer=this.noise;osc=c.createBiquadFilter();osc.type='lowpass';src.connect(osc)
  }else{src=osc=c.createOscillator();osc.type=wave}
  osc.connect(g);osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+life);
  src.start(t);src.stop(t+life+.02)
 }
 play(k){
  const c=this.ctx;if(!prefs.sound||!c||this.cool[k]>c.currentTime)return;
  this.cool[k]=c.currentTime+({crumble:.22,step:.14,metal:.124,award:.24,honk:.79}[k]||.068);
  const note=this.voice.bind(this),f=rand(.91,1.12);
  if(k==='step'||k==='hit'||k==='crumble'||k==='boom'){
   const n=['step','hit','crumble','boom'].indexOf(k);
   note('sine',(113+15*n)*f,28,.24+n*.104,n?.51:.24);
   note('noise',n===1?5000:550+n*533,80,.24+.24*n,n?.42:.13);
   if(n===1)for(let j=0;j<5;j++)note('triangle',rand(1200,5000),900,.15,.057,j*.018);
   if(n>1)for(let j=0;j<4;j++)note('noise',rand(300,1400),86,.44,.29,j*.084)
  }else if(k==='award'||k==='rage'){
   [0,4,7,12,16].forEach((n,i)=>note('triangle',391*2**(n/12),395*2**(n/12),.26,.18,i*.067))
  }else if(k==='roar'){
   for(let f of [95,141,188]){note('sawtooth',f*.49,f*1.75,.32,.114);note('sawtooth',f*1.75,f*.52,.76,.14,.165)}
   note('noise',760,230,.91,.26)
  }else if(k==='honk'){note('square',381,362,.24,.037);note('square',482,474,.24,.032)}
  else if(k==='metal'){note('triangle',879,149,.25,.19);note('noise',5500,251,.33,.19)}
  else if(k==='zap'){note('sawtooth',969,38,.28,.13);note('noise',3400,440,.34,.21)}
  else if(k==='alarm')note('square',657,511,.19,.051);
  else if(k==='swish')note('noise',230,2200,.19,.31);
  else note('triangle',179,k==='jump'?578:911,.23,.15)
 }
 music(){
  const c=this.ctx;if(!prefs.sound||!c||game.phase!=='play'||game.paused)return;
  if(this.next<c.currentTime)this.next=c.currentTime;
  const heat=game.time>54||game.s.fury>0;
  while(this.next<c.currentTime+.093){
   const i=this.beat++%32,d=this.next-c.currentTime,beat=60/(heat?156:137)/4;
   const bass=[0,0,12,0,7,10,7,5,3,3,15,3,5,5,7,10][floor(i/2)],hz=55*2**(bass/12);
   if(i%2===0||i%8===7)this.voice('triangle',hz*2,hz*1.97,beat*2.86,.157,d);
   if(i%8===0||i%16===11||heat&&i%4===0)this.voice('sine',166,39,.23,.26,d);
   if(i%8===4)this.voice('noise',2309,370,.147,.17,d);
   if(i%2===0||heat)this.voice('noise',8060,4000,.055,.048,d);
   if(i%8===3||i%8===6)for(let n of [2,3,4])this.voice('square',hz*n,hz*n,.142,.022,d);
   if(game.time>25&&i%4===2||heat&&i%2===1)this.voice('sawtooth',hz*5.99,hz*6,.11,.031,d);
   this.next+=beat
  }
 }
}
