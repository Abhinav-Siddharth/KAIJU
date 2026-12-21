// Execute the shipped scripts in a clean VM. Only renderer, audio and host DOM are stubbed.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const handlers={},db=new Map(),noop=()=>{};
function on(name,fn){(handlers[name]??=[]).push(fn)}
function emit(name,ev={}){for(const fn of handlers[name]||[])fn({type:name,preventDefault:noop,pointerId:3,pointerType:'mouse',button:0,clientX:803,clientY:270,...ev})}
const ctx=new Proxy({measureText:t=>({width:t.length*9}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx},{get:(o,k)=>o[k]||noop});
const canvas=()=>({style:{},addEventListener:on,getContext:()=>ctx});
const elements={hud:canvas(),scene:canvas(),problem:{}};
const env={document:{addEventListener:on,getElementById:k=>elements[k],createElement:canvas,fonts:{load:noop}},console,performance,matchMedia:()=>({matches:false}),requestAnimationFrame:noop,innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener:on,localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)},TextDecoder,TextEncoder};
env.window=env;env.self=env;vm.createContext(env);
vm.runInContext('let seed=642;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)',env);
const scripts=[...fs.readFileSync('index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
vm.runInContext(scripts[0],env);
env.THREE.WebGLRenderer=class{constructor(){this.shadowMap={}}setSize(){}setPixelRatio(){}render(scene){scene.updateMatrixWorld()}};
vm.runInContext(scripts[1].replace('boot();','window.inspectGame=()=>({game,fx,best,career,mode,act,ui,view,frame,input,powers,command,preview,freshChain,damage,shock,traffic,spawnEnemy,enemyHit,vec,dir,nearPoint,prefs});boot();'),env);
const read=()=>env.inspectGame(),G=()=>read().game;
const key=(code,down=true)=>emit(down?'keydown':'keyup',{code,pointerId:undefined});
const tap=code=>{key(code);key(code,false)};
const click=(button=0)=>{emit('pointerdown',{button});emit('pointerup',{button})};
const run=(name,fn)=>{fn();console.log('PASS',name)};
let peak=0,steps=0;
function step(n){
 const g=G();
 for(let i=0;i<n;i++){
  g.step(1/60);steps++;
  peak=Math.max(peak,g.physics.objects.length);assert.ok(peak<=76);
  const {x,y,z}=g.p.pos;assert.ok(Number.isFinite(x+y+z+g.s.cash));
  for(const {body:b} of g.physics.objects)assert.ok(Number.isFinite(b.position.x+b.position.y+b.position.z+b.velocity.length()+b.quaternion.w));
  if(i%30===0)g.render(1,1/60);
 }
}
function startMode(i){read().command('modeMenu');read().command('mode-'+i);assert.equal(read().mode,i)}
setImmediate(()=>{
 assert.ok(G(),elements.problem.textContent);
 run('city and 10 restart cycles',()=>{
  const sizes=[];
  for(let i=0;i<10;i++){
   click();step(36);tap('KeyR');
   assert.equal(G().city.buildings.filter(b=>b.type!=='rail').length,64);
   assert.equal(G().physics.objects.length,0);assert.equal(G().physics.world.bodies.length,79);
   assert.equal(G().time+G().s.cash+G().events.length+G().enemies.length,0);
   assert.ok(!G().p.carry&&!read().input.down);assert.equal(G().phase,'ready');
   global.gc?.();sizes.push(Math.round(process.memoryUsage().heapUsed/1048576))
  }
  console.log('restart heap MiB',sizes.join(' '));if(global.gc)assert.ok(sizes.at(-1)<sizes[1]+16)
 });
 run('mouse punch, three-input string, charge, movement and keyboard slam',()=>{
  click();step(7);assert.equal(G().s.down,1);step(7);click();step(14);click();step(7);assert.equal(G().s.hits,3);
  emit('pointerdown');step(60);assert.equal(G().p.charge,1);emit('pointerup');assert.equal(G().p.act.value,1);
  key('KeyW');step(31);key('KeyW',false);assert.ok(G().p.pos.z< -2);
  tap('Space');step(22);assert.ok(G().p.air);tap('Space');step(19);assert.equal(G().s.slam,1)
 });
 run('repeated grabs, release-to-throw and held-object swing',()=>{
  for(let j=0;j<5;j++){
   tap('KeyR');click(2);step(19);
   const v=G().p.carry;assert.ok(v);assert.equal(v.mode,'held');assert.ok(read().preview().length>1);
   emit('pointerdown',{button:2});step(6);assert.equal(G().p.carry,v);
   emit('pointerup',{button:2});step(12);assert.ok(!G().p.carry);assert.equal(G().s.throws,1);assert.equal(v.mode,'air');
   step(80);assert.ok(v.wrecked||v.item.seen.size)
  }
  tap('KeyR');tap('KeyK');step(20);tap('KeyJ');step(15);assert.equal(G().s.throws,0);assert.ok(!G().p.carry)
 });
 run('focus loss, 20 pause cycles, resize, sound and settings',()=>{
  emit('pointerdown');emit('blur');assert.ok(G().paused&&!read().input.down);tap('Escape');
  for(let j=0;j<20;j++){tap('Escape');assert.ok(G().paused);emit('resize');tap('Escape');assert.ok(!G().paused)}
  tap('KeyM');tap('Escape');read().command('quality');tap('Escape');tap('KeyR');
  assert.equal(read().prefs.sound,false);assert.equal(JSON.parse(db.get('ki.v1.prefs')).quality,'Low')
 });
 run('multi-touch joystick plus punch and cancel',()=>{
  tap('KeyR');read().input.mobile=true;env.innerWidth=844;env.innerHeight=390;emit('resize');G().render(1,.016);
  const h=read().ui;
  function point(action,id){
   const z=h.zones.find(z=>z.action===action);
   return {pointerId:id,pointerType:'touch',clientX:(z.x+z.w*.5)*h.scale,clientY:(z.y+z.h*(action==='joy'?.15:.5))*h.scale}
  }
  emit('pointerdown',point('joy',5));emit('pointerdown',point('punch',6));step(7);emit('pointerup',point('punch',6));step(10);
  assert.ok(G().s.hits&&G().p.pos.z< -1);emit('pointercancel',point('joy',5));assert.equal(read().input.joy,null);
  read().input.mobile=false;env.innerWidth=1280;env.innerHeight=720;emit('resize')
 });
 run('30, 60, 120 Hz frame scheduling',()=>{
  for(const hz of [30,60,120]){
   tap('KeyR');key('KeyW');for(let i=1;i<=hz;i++)read().frame(i*1000/hz);
   key('KeyW',false);assert.ok(Math.abs(G().time-1)<.05);assert.ok(G().p.pos.z< -7)
  }
 });
 run('sandbox, 6 evolutions, 6 hybrids, 12 casts, collapse stress and boss',()=>{
  startMode(3);const g=G(),t=read();
  for(const k of ['fire','electric','sonic','armour','mech','reactor'])g.mutate(k);
  const all=t.powers(g.p);assert.equal(all.length,12);
  for(const k of all){g.p.active=k;t.act('power');assert.ok(g.p.cool>0);step(55)}
  assert.equal(g.s.hybrids,6);assert.ok(g.s.down>=8);assert.ok(g.s.chain>5);
  t.spawnEnemy('boss');const boss=g.enemies.find(e=>e.boss);step(350);assert.ok(boss.turn>0);t.enemyHit(boss,100,t.freshChain());assert.equal(g.s.boss,1);
  step(150);assert.equal(t.career.xp,0);assert.equal(g.phase,'play')
 });
 run('contract medals and separate career save',()=>{
  startMode(1);const g=G();g.start();g.s.throws=8;step(2520);assert.equal(g.phase,'review');assert.equal(g.medal,3);assert.equal(read().best.score,0);assert.equal(JSON.parse(db.get('ki.v1.career2')).medals[0],3)
 });
 run('endless failure and district renewal',()=>{
  startMode(2);G().start();G().s.down=40;read().frame(10);assert.equal(G().district,2);G().life=.01;step(105);assert.equal(G().phase,'review')
 });
 run('three full arcade shifts with sustained inputs, settlement, records and achievements',()=>{
  startMode(0);
  for(let j=0;j<3;j++){
   tap('KeyR');const g=G();click();
   for(let i=0;i<180;i++){
    if(i%8===0){read().input.held={};key(['KeyW','KeyD','KeyS','KeyA'][(i/8+j)%4]);key('ShiftLeft')}
    tap(['KeyJ','KeyQ','KeyF','KeyK','Space','Space','KeyE','KeyJ'][i%8]);step(30)
   }
   step(2);assert.equal(g.phase,'settle');step(110);assert.equal(g.phase,'review');assert.ok(g.bossSent);
   const score=g.s.cash;step(120);assert.equal(g.s.cash,score);
   console.log('arcade',j+1,g.s.down,'buildings',g.s.peak,'combo',score,'cash')
  }
  assert.equal(read().best.runs,3);assert.ok(read().best.achievements.length);assert.ok(JSON.parse(db.get('ki.v1.records')).score>0)
 });
 console.log('steps',steps,'peak rigid bodies',peak,'elapsed s',(performance.now()/1000).toFixed(2))
});
