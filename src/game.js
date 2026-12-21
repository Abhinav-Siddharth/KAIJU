const tasks=[
 ['down',3,'Flatten 3 buildings'],['throws',2,'Relocate 2 vehicles'],['slam',2,'Shake up the district twice'],
 ['traffic',5,'Clear 5 vehicles'],['offices',2,'Open up 2 offices'],['domino',1,'Topple a tower into another'],
 ['down',6,'Reduce the skyline by 6'],['boss',1,'Dismiss the compliance bot']
];
class Shift{
 constructor(){
  game=this;this.life=100;this.district=1;this.used=new Set();this.eventAt=15;this.limit=[90,40,Infinity,Infinity][mode];this.phase='ready';this.s=ledger();this.time=0;this.clock=0;this.cars=[];this.next=0;this.stop=0;
  this.p={cast:0,rush:0,cool:0,pos:vec(1.48,0,-.44),prev:vec(1.48,0,-.44),render:vec(1.48,0,-.44),vel:vec(),scale:1,squish:0,wind:0,stride:0,charge:0,mods:{},yaw:1.27,goal:1.27,side:1,vy:0,run:0,air:false,slam:0,floor:0,roar:0,whip:0,streak:0,giant:0,last:-1};
  this.root=group(view.scene);this.city=new City(this.root);this.physics=new Physics();
  for(let b of this.city.buildings)pushBuilding(b);
  fleet();this.avatar=new Mochi(this.root);fx=new Effects(this.root);
  this.events=[];this.newAwards=[];this.enemies=[];this.nextPatrol=11;this.task=0;this.baseline=0;this.target=this.city.buildings.find(b=>b.type==='office'&&abs(b.x-10)<1&&abs(b.z+10)<1);
  view.goal=view.angle=-.24;view.kick=0;this.display=0;this.queue=null;this.settle=0;
  this.avatar.animate(this.p,0,0);view.draw(.04,true);ui.reset()
 }
 after(delay,fn){this.events.push({time:this.time+delay,fn})}
 start(){if(this.phase==='ready'){this.phase='play';audio.start();this.p.goal=2.6}return this.phase==='play'}
 pay(chain,key,n,energy){
  const gain=credit(this.s,this.time,chain,key,n*(this.double>this.time?2:1),energy);
  if(mode===2&&gain&&key.endsWith('fall'))this.life=min(100,this.life+3);
  if(gain&&chain.keys.size>=4&&chain.keys.size%4===0)ui.pop('CHAIN REACTION ×'+chain.keys.size,1.14,1)
 }
 warnHQ(){this.warned=true;ui.pop('PLEASE DO NOT DESTROY THE OFFICE.',2,3)}
 achieve(key){
  if(mode===3||best.achievements.includes(key))return;
  best.achievements.push(key);this.newAwards.push(key);
  storage.set('records',best);ui.pop(key,1.45,2);audio.play('award')
 }
 mutate(type){
  if(!this.p.mods[type]){
   this.p.mods[type]=true;this.p.active=powers(this.p).filter(k=>combos[k]&&k.split('+').includes(type)).at(-1)||type;
   ui.pop((input.mobile?'TAP POWER':'PRESS E')+'  /  '+abilityName(this.p.active).toUpperCase(),2.2,4);audio.play('award');
   if(type==='reactor')this.p.giant=8
  }else this.pay(freshChain(),'duplicate',172000,7);
  fx.ring(this.p.pos.clone().setY(2),mutations[type][0],5,.52,1)
 }
 taskProgress(){let [k,n]=tasks[this.task%tasks.length];return min(n,this.s[k]-this.baseline)}
 progress(dt){
  let s=this.s,p=this.p;
  if(this.time>s.expiry&&s.combo){s.combo=max(0,s.combo-1);s.expiry=this.time+.24}
  if(mode!==1&&mode!==3&&this.taskProgress()>=tasks[this.task%tasks.length][1]){
   this.task++;s.completed++;
   while(this.task%tasks.length===7&&(s.boss||this.time<62))this.task++;
   this.baseline=s[tasks[this.task%tasks.length][0]];this.pay(freshChain(),'task',940000,14);
   ui.pop('TASK COMPLETE   +₹9,40,000',1.52,2);audio.play('award')
  }
  if(!this.warned&&dist(this.city.hq,p.pos)<19)this.warnHQ();
  if(s.down>=12)this.achieve('VERTICAL DOWNSIZING');
  if(s.chain>=10)this.achieve("STRUCTURAL ENGINEER’S NIGHTMARE");
  if(s.completed>=3)this.achieve('ACCIDENTALLY PRODUCTIVE');
  if(s.cash>=1e8)this.achieve('EMPLOYEE OF THE MONTH');
  if(s.fury>0)s.fury=max(0,s.fury-dt);
  else if(s.energy>=tune.rampage){
   s.fury=7;s.energy=0;p.cast=.79;view.kick=.52;audio.play('roar');shock(p.pos,10,1.13,freshChain(),'slam');audio.play('rage');ui.pop('RAMPAGE!',1.52,5);
   fx.ring(p.pos,gold,15,.59);fx.burst(p.pos.clone().setY(2),'spark',38)
  }
  p.giant=max(0,p.giant-dt);
  p.scale=ease(p.scale,(this.size||1)+min(.19,s.down*.008)+(s.fury>0?.46:p.giant>0?.32:0),4,dt);
 }
 finish(){
  this.phase='review';this.p.air=false;this.p.pos.y=this.p.floor;this.p.prev.copy(this.p.pos);this.p.vel.set(0,0,0);this.p.act=null;this.p.charge=0;this.p.slam=0;
  if(this.p.carry){this.p.carry.o.visible=false;this.p.carry=null}
  payout(this);if(mode===0){this.record=this.s.cash>best.score;best.runs++;
  for(let [a,b] of [['score','cash'],['peak','peak'],['chain','chain'],['down','down'],['throws','throws']])best[a]=max(best[a],this.s[b]);
  if(this.record||best.grade==='–')best.grade=grade(this.s);
  storage.set('records',best)}ui.results();audio.play('award')
 }
 step(dt){
  this.clock+=dt;
  if(this.phase==='review')return;
  const p=this.p;p.prev.copy(p.pos);
  if(this.phase==='ready'){updateTraffic(dt);return}
  this.time+=dt;
  if(this.phase==='play')tickMode(this,dt);
  if(this.phase==='play'){
   control(dt);if(mode!==3||this.defence||this.enemies.length)updateEnemies(dt);updateTraffic(dt)
  }else{
   this.settle+=dt;
   if(this.settle>=tune.endGrace){this.finish();return}
  }
  const due=this.events.filter(e=>e.time<=this.time);this.events=this.events.filter(e=>e.time>this.time);
  for(const ev of due)ev.fn();
  for(let b of this.city.buildings)if(!b.dead&&(b.fall||b.history.length))fallStep(b,dt);
  this.physics.step(dt);fx.update(dt);this.progress(dt);
  if(this.nextClean===undefined||this.time>this.nextClean){
   this.cars=this.cars.filter(v=>v.mode!=='gone');this.enemies=this.enemies.filter(e=>!e.dead);
   this.nextClean=this.time+2
  }
  this.display=ease(this.display,this.s.cash,13,dt)
 }
 render(alpha,dt){
  let p=this.p;p.render.lerpVectors(p.prev,p.pos,alpha);
  this.physics.interpolate(alpha);this.avatar.animate(p,this.clock,dt);
  if(p.carry){
   const hand=this.avatar.carry;hand.updateWorldMatrix(true,false);
   let v=p.carry.o,target=hand.getWorldPosition(vec());
   const k=p.act?.type==='grab'?clamp(p.act.t/.3):1;
   v.position.lerpVectors(p.pickupAt,target,1-(1-k)**2);v.rotation.set(.09,p.yaw+pi/2,hand.rotation.z)
  }
  view.draw(dt);ui.paint(dt)
 }
}
function aim(){
 const p=game.p;
 if(input.aim){
  const to=view.ground(input.aim.x,input.aim.y,p.pos.y+1.3).sub(p.pos);
  if(hypot(to.x,to.z)>1.2)return atan2(to.x,to.z)
 }
 return p.vel.length()>1?atan2(p.vel.x,p.vel.z):p.goal
}
function punchYaw(){
 const p=game.p,t=game.target;
 if(!game.s.hits&&!t.dead&&!t.fall&&dist(t,p.pos)<14&&game.time<3&&!game.s.throws)
  return atan2(t.x-p.pos.x,t.z-p.pos.z);
 const raw=aim(),fw=dir(raw);let selected=null,lowest=Infinity;
 for(const b of game.city.buildings){
  if(b.dead||b.fall)continue;
  const at=nearPoint(b,p.pos),d=dist(at,p.pos);
  if(d>(tune.reach+3*p.charge)*p.scale)continue;
  const delta=at.sub(p.pos).setY(0).normalize(),alignment=delta.dot(fw);
  if(alignment<.34&&d>4)continue;
  const priority=d-6*alignment-(p.focus===b?1.2:0)+(b.root.visible?0:1.2);
  if(priority<lowest){lowest=priority;selected=b}
 }
 p.focus=selected;
 if(!selected)return raw;
 const toward=atan2(selected.x-p.pos.x,selected.z-p.pos.z);
 return raw+clamp(wrap(toward-raw),-.45,.45)*.62
}
function pickup(){return selectable()}
function act(type,value=0){
 const g=game,p=g.p;
 if(!g.start())return;
 if(type==='power'){unleash();return}
 if(type==='jump'){
  if(p.air||p.wind>0){if(p.slam)return;p.slam=1;p.fallEnergy=max(p.pos.y-p.floor,abs(p.vy)*.12);p.wind=0;p.vy=-40;p.air=true;audio.play('swish')}
  else{p.wind=.086;p.squish=.27}
  return
 }
 if(p.act&&p.act.t<p.act.duration*.68){g.queue={type,value,until:g.time+.55};return}
 const a={type,t:0,duration:.36,impact:.127,side:p.side,value,chain:freshChain(),yaw:aim()};g.queue=null;
 if(type==='grab'||type==='punch'&&p.carry){
  if(p.carry){
   a.bat=type==='punch';a.type='throw';a.duration=.34;a.impact=.128
  }else{
   const target=pickup();if(!target){ui.hint('Move closer to traffic or a street prop',1.35);return}
   const v=take(target);p.carry=v;p.pickupAt=v.pos.clone();
   a.yaw=atan2(v.pos.x-p.pos.x,v.pos.z-p.pos.z);a.duration=.32;a.impact=1;audio.play('grab')
  }
 }else if(type==='punch'){
  p.streak=g.time-p.last<.85?p.streak%3+1:1;p.last=g.time;
  a.finisher=p.streak===3;a.running=p.run>.54;a.aerial=p.air;a.yaw=punchYaw();a.first=!g.s.hits&&!g.target.dead&&!g.target.fall&&dist(g.target,p.pos)<14&&g.time<3&&!g.s.throws;
  if(a.first)a.yaw=atan2(g.target.x-p.pos.x,g.target.z-p.pos.z);
  a.duration=value>.45?.41:a.finisher?.38:.29;a.impact=value>.45?.147:.094;p.side=-p.side;audio.play('swish')
 }else if(type==='whip'){
  if(p.whip>0)return;p.whip=1.61;a.duration=.53;a.impact=.22;audio.play('swish')
 }else if(type==='roar'){
  if(p.roar>0)return;p.roar=4.8;a.duration=.76;a.impact=.231;audio.play('roar')
 }
 p.act=a;p.goal=a.yaw;p.charge=0
}
function strike(a){
 const g=game,p=g.p,s=g.s,pos=p.pos,fw=dir(a.yaw),chain=a.chain;
 if(a.type==='throw'){
  const v=p.carry;if(!v)return;
  const {origin,velocity}=ballistics(a.yaw);
  p.carry=null;
  if(a.bat){
   const center=pos.clone().addScaledVector(fw,5*p.scale);
   shock(center,6*p.scale,1.39,chain,'club');velocity.copy(fw).multiplyScalar(17).setY(10);
   origin.y=pos.y+3.1;fx.hit(center.setY(origin.y),1);ui.hint('Home run!  Punch again to juggle',1.1)
  }else{s.throws++;g.pay(chain,'throw',p.air?267000:139000,5)}
  v.pos.copy(origin);
  v.o.rotation.y=p.yaw+pi/2;
  fling(v,velocity,chain);audio.play('swish');
  fx.ring(v.pos,white,2.2,.33,1);return
 }
 if(a.type==='whip'||a.type==='roar'){
  const tail=a.type==='whip',r=(tail?8.3:p.mods.sonic?17:11.4)*p.scale;
  shock(pos,r,(tail?.8:.89)*(s.fury?1.45:1),chain,tail?'tail':'roar');
  if(tail)ui.hint('Punch a flying vehicle to redirect it',1.2);
  else for(const e of g.enemies)if(!e.dead&&dist(pos,e.pos)<r+3)e.stun=g.time+1.65;
  fx.ring(pos,tail?gold:0xa1faff,r);
  if(!tail){
   for(let j=0;j<3;j++)g.after(j*.112,()=>fx.ring(p.pos.clone().add(vec(0,2+j,0)),0x9cfcff,r,.54,.09));
   if(p.mods.fire){
    for(let j=1;j<6;j++){
     const e=pos.clone().addScaledVector(fw,j*3).setY(pos.y+3.6);
     g.after(j*.048,()=>{fx.burst(e,'flame',14);shock(e,4.55,1.22,chain,'blast')})
    }
   }
  }
  return
 }
 s.hits++;
 const strong=a.value>.42,force=(strong?1.21+a.value*.69:a.first?1.06:a.finisher?1.28:.68)*(a.running?1.47:a.aerial?1.34:1)*(p.mods.armour?1.32:1)*(s.fury?1.72:1);
 const reach=(tune.reach+3*a.value)*p.scale;
 const center=pos.clone().add(vec(0,2.54*p.scale,0));
 const targets=[];
 for(const b of g.city.buildings){
  if(b.dead||b.fall)continue;
  let pt=nearPoint(b,center),d=center.distanceTo(pt),dot=pt.clone().sub(center).setY(0).normalize().dot(fw);
  if(d<=reach+.31&&(dot>.25||input.mobile||d<3.9||a.first&&b===g.target))targets.push({b,pt,d,rank:d-4*dot-(a.first&&b===g.target?30:0)})
 }
 targets.sort((a,b)=>a.rank-b.rank);
 let landed=false;
 for(const q of g.physics.objects){
  if(!q.vehicle||q.age<.1||q.prev.distanceTo(center)>reach||q.prev.clone().sub(pos).dot(fw)<-2)continue;
  q.body.velocity.copy(fw.clone().multiplyScalar(39).setY(7));q.chain=chain;q.seen.clear();q.touched=false;
  fx.hit(q.prev,1);g.pay(chain,'jug'+q.vehicle.id,325000,7);ui.pop('HOME RUN!',1,2);landed=true
 }
 for(const {b,pt} of targets.slice(0,strong||s.fury?3:1)){
  damage(b,pt,fw,force,chain,strong?'charge':'punch');landed=true;
  if(p.mods.electric){
   const nearby=g.city.buildings.filter(q=>q!==b&&!q.dead&&dist(q,b)<12).slice(0,2);
   for(const q of nearby){let point=nearPoint(q,pt);fx.bolt(pt,point);damage(q,point,fw,.87,chain,'arc')}
   audio.play('zap')
  }
 }
 for(let v of g.cars){
  const delta=v.pos.clone().sub(pos);
  if(v.mode!=='road'||delta.length()>reach||delta.dot(fw)<.35||a.first&&v.type==='bus')continue;
  fling(v,fw.clone().multiplyScalar(12+force*6).setY(a.finisher?18:7+force),chain);if(strong||v.type==='tank')wreck(v,chain);
  g.pay(chain,'kick'+v.id,80000,2);landed=true
 }
 for(let e of g.enemies)if(!e.dead&&center.distanceTo(e.pos)<reach+e.radius&&e.pos.clone().sub(pos).dot(fw)>-1){enemyHit(e,force*1.65,chain);landed=true}
 for(let q of g.city.props)if(!q.dead&&dist(q,pos)<reach&&fw.dot(vec(q.x-pos.x,0,q.z-pos.z))>1)scatter(q,chain);
 const point=center.clone().addScaledVector(fw,4.1*p.scale);
 if(targets.length){
  const pt=targets[0].pt;
  const to=pt.clone().sub(pos).setY(0);
  if(to.length()>4.8*p.scale&&to.length()<10){
   const dash=to.normalize().multiplyScalar(min(2.15,(dist(pt,pos)-4.7*p.scale)*.74));
   p.vel.addScaledVector(dash,9.7)
  }
 }
 fx.ring(point,strong?gold:white,strong?4:1.91,.21,1);
 if(landed&&strong){fx.burst(point,'spark',18);shock(point,3+a.value*3,1.05+a.value*.23,chain,'charge');audio.play('boom')}
 if(landed&&(a.running||a.aerial||a.finisher))g.pay(chain,'style',156000,3);
 if(!landed)p.streak=0;
 if(!landed)fx.burst(point,white,4,.43)
}
function movePlayer(p,dt){
 const h=input.held;
 let dx=(h.KeyD||h.ArrowRight?1:0)-(h.KeyA||h.ArrowLeft?1:0),dz=(h.KeyS||h.ArrowDown?1:0)-(h.KeyW||h.ArrowUp?1:0);
 if(input.joy){dx=input.joy.x;dz=input.joy.z}
 const wish=dir(view.angle).multiplyScalar(dz).addScaledVector(dir(view.angle+pi/2),dx);
 const sprint=h.ShiftLeft||h.ShiftRight||input.joy&&wish.length()>.9;
 p.run=ease(p.run,sprint&&wish.length()>.1?1:0,9,dt);
 wish.clampLength(0,1).multiplyScalar((sprint?tune.sprint:tune.speed)*(game.s.fury?1.28:1)*(p.charge>0?.69:1));
 if(p.carry&&p.carry.d>4)wish.multiplyScalar(.86);
 if(p.rush>0)wish.copy(p.rushDir).multiplyScalar(25);
 p.vel.lerp(wish,1-Math.exp(-dt*tune.accel));
 if(p.act)p.goal=p.act.yaw;else if(input.down)p.goal=aim();else if(wish.length()>.01)p.goal=atan2(wish.x,wish.z);
 if(p.carry&&!p.act&&input.aim)p.goal=aim();
 p.yaw+=wrap(p.goal-p.yaw)*(1-Math.exp(-dt*(p.act?30:17)));
 p.pos.addScaledVector(p.vel,dt);
 let floorY=0;
 for(let b of game.city.buildings){
  if(b.dead)continue;
  const hit=nearPoint(b,p.pos),delta=p.pos.clone().sub(hit).setY(0),d=delta.length(),r=p.scale*1.48;
  if(d>=r)continue;
  if(p.pos.y>=b.h-.21){floorY=max(floorY,b.h);continue}
  if(d>.001)p.pos.addScaledVector(delta,(r-d)/d);
  if(!b.fall&&!p.air&&(game.s.fury>0||p.rush>0||p.run>.57&&p.vel.length()>11.8&&game.time>(p.bump||0))){
   p.bump=game.time+.45;
   damage(b,hit,p.vel.clone().normalize(),p.rush>0||game.s.fury>0?1.5:p.vel.length()*.055*(p.mods.armour?1.5:1),freshChain(),'charge');
   p.vel.multiplyScalar(.53);p.squish=.34
  }
 }
 p.floor=floorY;
 for(const key of ['x','z'])p.pos[key]=clamp(p.pos[key],-tune.bound,tune.bound);
 const step=p.pos.distanceTo(p.prev),old=floor(p.stride/pi);
 p.stride+=step*.935;
 if(!p.air&&floor(p.stride/pi)>old){
  fx.burst(p.pos,'dust',3,.48);audio.play('step');
  for(let q of game.city.props)if(!q.dead&&dist(q,p.pos)<1.86*p.scale)scatter(q,freshChain())
 }
 if(p.wind>0){
  p.wind-=dt;if(p.wind<=0){p.wind=0;p.air=true;p.vy=tune.jump;audio.play('jump');fx.burst(p.pos,'dust',7)}
 }
 if(p.pos.y>floorY+.01)p.air=true;
 if(p.air){
  p.vy-=dt*tune.gravity;p.pos.y+=p.vy*dt;
  if(p.pos.y<=floorY&&p.vy<0){
   p.air=false;p.pos.y=floorY;p.squish=p.slam?1:.49;p.vy=0;
   if(p.slam){
    const chain=freshChain();game.s.slam++;p.slam=0;
    fx.cracks(p.pos);fx.ring(p.pos,gold,13*p.scale);fx.ring(p.pos,white,9*p.scale,.31);
    fx.burst(p.pos,'dust',23,1.45);fx.burst(p.pos,'rubble',28,1.71);view.kick=.64;game.stop=.061;
    const power=clamp((p.fallEnergy||0)/8);shock(p.pos,(10+4*power)*p.scale,1.15+.42*power,chain,'slam');audio.play('boom')
   }else{fx.burst(p.pos,'dust',8);audio.play('step')}
  }
 }else p.pos.y=floorY
}
function control(dt){
 const p=game.p;
 if(input.held.KeyZ||input.held.KeyC)view.goal+=dt*(input.held.KeyZ?1:-1)*2;
 p.rush=max(0,p.rush-dt);p.cool=max(0,p.cool-dt*(game.s.fury?2:1));p.cast=max(0,p.cast-dt);p.squish=max(0,p.squish-dt*4);p.roar=max(0,p.roar-dt);p.whip=max(0,p.whip-dt);
 if(input.down){
  p.charge=clamp((game.time-input.since-.11)/tune.charge);
  if(p.charge>.13&&Math.random()<dt*28){
   const at=game.avatar.arms.find(q=>q.s===p.side).hand.getWorldPosition(vec());
   fx.burst(at,gold,3,.25);
   if(Math.random()<.2)fx.ring(at,gold,1.32,.2,1)
  }
 }
 movePlayer(p,dt);
 if(p.act){
  const a=p.act;a.t+=dt;
  if(!a.hit&&a.t>=a.impact){a.hit=true;strike(a)}
  if(a.t>=a.duration)p.act=null
 }
 if(game.queue&&(!p.act||p.act.t>=p.act.duration*.68)){const q=game.queue;game.queue=null;if(game.time<q.until)act(q.type,q.value)}
}
