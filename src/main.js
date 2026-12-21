let lastStamp=0,accumulator=0,frames=0,total=0,qualityLock=3;
function restart(){
 if(game){
  fx.dispose();game.avatar.skin.dispose();game.avatar.heat.dispose();game.avatar.throat.material.dispose();
  const found=new Set();game.avatar.head.traverse(o=>{if(o.material&&!Array.from(mats.values()).includes(o.material)&&!found.has(o.material)){o.material.dispose();found.add(o.material)}});
  disposeGroup(game.root)
 }
 menu='';confirmReset=false;clearInput();accumulator=0;qualityLock=3;total=frames=0;lastStamp=0;new Shift()
}
function clearInput(){input.held={};input.down=false;input.throwId=null;input.joy=null;input.pointer=null;input.joyId=null;input.aim=null;if(game){game.p.charge=0;game.queue=null}}
function pause(){
 if(!game||game.phase==='review')return;
 game.paused=!game.paused;clearInput();lastStamp=0;ui.paint(0)
}
function command(key,e){
 if(!game)return;
 if(key==='mute'){audio.toggle();ui.paint(0);return}
 if(key==='restart'){restart();return}
 if(key==='pause'){if(menu){menu='';ui.paint(0)}else pause();return}
 if(menuCommand(key))return;
 if(game.paused){
  if(key==='quality'){const a=['Auto','Low','Medium','High','Ultra'];prefs.quality=a[(a.indexOf(prefs.quality)+1)%5];if(prefs.quality==='Auto')view.level=input.mobile?1:2;view.resize();view.draw(0)}
  if(key==='shake')prefs.shake=!prefs.shake;
  if(key==='effects')prefs.fx=!prefs.fx;
  storage.set('prefs',prefs);ui.paint(0);return
 }
 if(game.phase==='review'){if(key==='jump'||key==='punch')restart();return}
 audio.start();
 if(key==='punch'){
  if(!game.start())return;
  input.down=true;input.since=game.time;input.pointer=e.pointerId??'J'
 }else if(key==='joy'){
  game.start();input.joyId=e.pointerId;joystick(e)
 }else if(key)act(key)
}
function joystick(e){
 const j=ui.joy,x=(e.clientX/ui.scale-j.x)/j.r,z=(e.clientY/ui.scale-j.y)/j.r,d=max(1,hypot(x,z));
 input.joy={x:x/d,z:z/d}
}
function bind(){
 const canvas=ui.el;
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{
  e.preventDefault();canvas.setPointerCapture?.(e.pointerId);
  const zone=ui.pick(e.clientX,e.clientY);
  if(e.pointerType==='touch')input.aim=null;
  if(!zone&&e.pointerType!=='touch')input.aim={x:e.clientX,y:e.clientY};
  if(!zone&&e.button===2&&game.p.carry&&!game.paused){input.throwId=e.pointerId;return}
  command(zone||(e.button===2?'grab':'punch'),e)
 });
 canvas.addEventListener('pointermove',e=>{
  if(input.joyId===e.pointerId)joystick(e);
  else if(e.pointerType!=='touch'){
   input.aim={x:e.clientX,y:e.clientY};canvas.style.cursor=ui.pick(e.clientX,e.clientY)?'pointer':'crosshair'
  }
 });
 const release=e=>{
  if(input.throwId===e.pointerId&&e.button===2){
   input.throwId=null;if(e.type==='pointerup'&&!game.paused&&game.p.carry)act('grab')
  }
  if(input.joyId===e.pointerId){input.joy=null;input.joyId=null}
  if(input.down&&input.pointer===e.pointerId&&e.button!==2){
   input.down=false;
   if(e.type==='pointerup'&&!game.paused&&game.phase==='play')act('punch',game.p.charge);
   game.p.charge=0
  }
 };
 canvas.addEventListener('wheel',e=>{e.preventDefault();if(!game.paused&&game.phase==='play')cyclePower(e.deltaY>0?1:-1)},{passive:false});
 canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
 addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const hot={KeyQ:'whip',KeyJ:'punch',KeyK:'grab',KeyE:'power',KeyX:'cycle',KeyF:'roar',Space:'jump',KeyM:'mute',KeyR:'restart',Escape:'pause'}[e.code];
  if(!hot&&!['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','ShiftLeft','ShiftRight','KeyZ','KeyC'].includes(e.code))return;
  e.preventDefault();if(e.repeat)return;
  input.held[e.code]=true;if(['KeyJ','KeyK'].includes(e.code))input.aim=null;
  if(hot)command(hot,e);
  else if(!game.paused&&!e.code.startsWith('Shift')&&!['KeyZ','KeyC'].includes(e.code))game.start()
 });
 addEventListener('keyup',e=>{delete input.held[e.code];if(e.code==='KeyJ')release({pointerId:'J',type:'pointerup'})});
 addEventListener('blur',()=>{clearInput();if(game.phase==='play'&&!game.paused)pause()});
 addEventListener('resize',()=>{if(game.paused){view.draw(0);ui.paint(0)}});
 document.addEventListener('visibilitychange',()=>{lastStamp=0;if(document.hidden&&game.phase==='play'&&!game.paused)pause()})
}
function frame(stamp){
 const elapsed=lastStamp?max(0,(stamp-lastStamp)*.001):tune.dt;lastStamp=stamp;
 if(!game.paused&&!document.hidden){
  const dt=min(.18,elapsed);
  const freeze=min(dt,max(0,game.stop));game.stop-=freeze;accumulator+=dt-freeze;
  while(accumulator>=tune.dt){game.step(tune.dt);accumulator-=tune.dt;
   if(game.nextDistrict){
    const carry=game.nextDistrict;restart();const {mods,active,...rest}=carry;
    Object.assign(game,rest);Object.assign(game.p,{mods,active});
    game.nextPatrol=game.time+3;game.eventAt=game.time+9;game.start();ui.pop('DISTRICT '+game.district,2,4);break
   }}
  game.render(accumulator/tune.dt,dt);audio.music();
  if(prefs.quality==='Auto'){
   if(qualityLock>0)qualityLock-=dt;
   else if((total+=elapsed)>2){
    const fps=frames/total;
    const level=clamp(view.level+(fps<34?-1:fps>57&&view.level<2?1:0),0,3);
    if(level!==view.level){view.level=level;view.resize();qualityLock=4}
    total=frames=0
   }else frames++
  }
 }
 requestAnimationFrame(frame)
}
async function boot(){
 try{
  await Promise.all(['32px Lilita','32px Barlow','32px Signs','32px Money'].map(f=>document.fonts.load(f)));
  view=new CameraView();audio=new Sound();ui=new Hud();restart();bind();requestAnimationFrame(frame)
 }catch(e){
  console.error(e);el('problem').hidden=false;el('problem').textContent='Mochi couldn’t open the city. Use a browser with WebGL enabled. '+e.message
 }
}
boot();
