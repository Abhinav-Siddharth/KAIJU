const carPaint=[0xf04139,0xffae22,0x38aadc,0x32b881,0xf6e9cf,0xdb536f,0x425f84];
function vehicleShape(type,c){
 const k=new Kit(),bus=type==='bus',train=type==='train',van=type==='van',tank=type==='tank';
 const w=bus?1.66:train?2.29:tank?1.97:1.29,d=bus?4.86:train?6.5:van?2.93:tank?3.08:2.44,h=bus?1.96:train?2.45:van?1.75:tank?1.4:1.17;
 const t=d/2;
 k.b(0,.35,0,w*.99,.33,d,navy).b(0,.57,0,w,.44,d,c);
 if(tank){
  for(let s of [-1,1])k.b(.82*s,.36,0,.46,.69,d+.09,navy);
  k.b(0,.89,0,1.71,.44,2.39,c).cyl(0,1.29,-.22,1.39,.61,1.56,c).b(0,1.42,1.12,.18,.18,2.11,navy)
 }else if(bus||train){
  k.b(0,h*.61,0,w,.77*h,d,white).b(0,h*.69,0,w+.05,h*.36,d+.036,0x30526b,18);
  for(let j=-t+.07;j<t+.12;j+=d/6)k.b(0,h*.675,j,w+.085,h*.399,.089,navy);
  for(let j of [-1,1]){
   k.b((w*.5+.041)*j,.71,0,.066,.43,d,c).b((w*.5+.074)*j,.68,0,.04,.105,d,train?coral:0xf24627);
   if(bus)k.b((w*.5+.091)*j,1,t-.76,.07,1.43,.71,navy,17)
  }
  k.b(0,h-.096,0,w+.11,.231,d+.067,c).b(0,h+.087,0,w*.65,.26,d*.51,0xe1e7df);
  k.b(0,h-.17,t+.048,w*.69,.22,.11,navy).b(0,.683,t+.02,w+.02,.24,.086,c)
 }else{
  k.b(0,.871,-.12,w*.89,.47,d*.66,0x365776,17).b(0,1.119,-.21,w*.887,.16,d*.571,c);
  for(let s of [-1,1])k.b(s*w*.448,.9,-.153,.084,.43,.084,navy);
  if(van)k.b(0,1.1,-.459,w+.06,1.31,1.978,white,31);
  if(type==='police')k.b(0,.61,0,w+.008,.197,d,navy).b(.198,1.304,0,.36,.2,.28,coral).b(-.198,1.304,0,.36,.2,.28,0x208cff);
  if(type==='taxi')k.b(0,1.29,0,.51,.21,.21,white)
 }
 for(let s of [-1,1]){
  k.b(s*w*.34,.57,t+.055,w*.23,.19,.11,0xfff8bd).b(s*w*.358,.557,-t-.029,w*.212,.161,.126,0xf6402c);
  if(!train&&!tank)for(let j of [-1,1]){
   k.cyl(s*w*.441,.32,t*.61*j,.59,.27,.59,0x1b2440,0,0,0,1.571).cyl(s*(w*.44+.143),.32,t*.61*j,.322,.034,.322,0xcdd8da,0,0,0,1.571)
  }
 }
 k.b(0,.32,t+.038,w*.75,.116,.13,cream);
 const geo=k.geo();geo.translate(0,-h*.5,0);return {geo,w,h,d}
}
function traffic(city,type,x,z,a,speed){
 if(game.cars.length>110){const oldest=game.cars.find(v=>v.mode==='road'&&v.type!=='train');if(oldest){oldest.mode='gone';oldest.shadow.removeFromParent();disposeGroup(oldest.o);game.cars.splice(game.cars.indexOf(oldest),1)}}
 const c=({bus:gold,police:white,taxi:gold,train:0x32b8bf,tank:0x718563})[type]||pick(carPaint);
 const {geo,w,h,d}=vehicleShape(type,c),o=mesh(city.root,geo,cityMat);
 const y=(type==='train'?3*L+.73:0)+h/2;
 o.position.set(x,y,z);o.rotation.y=a;
 const car={type,o,w,h,d,pos:o.position,mode:'road',forward:dir(a),a,speed,base:y,hp:type==='tank'?2:1,id:'v'+game.next++,shadow:shadow(city.root,x,z,w*1.76,d*1.48)};
 car.shadow.rotation.z=a;
 if(type==='train')car.shadow.visible=false;
 game.cars.push(car);return car
}
function fleet(){
 for(let i=-2;i<=2;i++)for(let s of [-1,1])for(let l=0;l<2;l++){
  for(let j=0;j<3;j++){
   const q=rand(-13,13)+(j-1)*39,p=i*28+2.63*s;
   if(abs(q)<10&&!i)continue;
   traffic(game.city,pick(['car','car','car','taxi','bus','van']),l?q:p,l?p:q,l?s*pi*.5:s>0?pi:0,rand(3,6))
  }
 }
 traffic(game.city,'bus',-.76,-3.39,-pi*.5,3.68);
 traffic(game.city,'taxi',-9.5,2.52,pi/2,4.1);
 traffic(game.city,'car',2.41,-11,pi,5.1);
 for(let j=0;j<6;j++)traffic(game.city,'train',6-j*6.79,-28,pi/2,10)
}
function updateTraffic(dt){
 const g=game,p=g.p;
 for(const v of g.cars){
  if(v.mode!=='road'||v.stun>g.time)continue;
  if(v.type==='bus'&&v.speed===3.68&&g.phase==='ready'){v.pos.x=-.76+sin(g.clock*.66)*2.27;v.shadow.position.x=v.pos.x;continue}
  const pos=v.pos,r=dist(pos,p.pos),train=v.type==='train';
  if(!train&&r<2.18*p.scale+.41&&p.pos.y<1&&g.phase==='play'){
   fling(v,pos.clone().sub(p.pos).setY(0).normalize().multiplyScalar(8+p.vel.length()*.68).setY(4),freshChain());continue
  }
  if(train){
   const support=g.city.rail[floor((pos.x+56)/8)];
   if(support?.dead&&abs(pos.x-support.x)<3){
    fling(v,vec(10,-2,rand(-4,4)),support.chain||freshChain());continue
   }
  }
  if(r<8&&!train&&g.phase==='play'){
   if(Math.random()<dt*.34)audio.play('honk');
   if(v.type==='tank'&&g.time>(v.fireAt||0)){enemyShot(pos);v.fireAt=g.time+4}
  }
  const braking=r<7&&v.forward.dot(p.pos.clone().sub(pos))>0&&g.phase==='play';
  pos.addScaledVector(v.forward,dt*v.speed*(train?1:braking?.25:r<8&&g.phase==='play'?1.7:1));
  if(abs(pos.x)>60)pos.x=-Math.sign(pos.x)*59.9;
  if(abs(pos.z)>60)pos.z=-Math.sign(pos.z)*59.9;
  v.shadow.position.set(pos.x,.038,pos.z)
 }
}
function spawnEnemy(type){
 const boss=type==='boss',heli=type==='heli';
 const k=new Kit(),pos=game.p.pos.clone().addScaledVector(dir(view.angle),-21);
 if(!boss)pos.addScaledVector(dir(view.angle+pi/2),rand(-10,10));pos.x=clamp(pos.x,-52,52);pos.z=clamp(pos.z,-52,52);pos.y=boss?4.8:heli?8.7:6.2;
 const o=group(game.root,...pos.toArray()),arms=[];
 if(boss){
  k.b(0,.55,0,4.62,3.38,2.86,0x394967).b(0,2.85,0,3.18,1.82,2.12,white).b(0,2.94,1.11,3.27,.69,.28,navy).b(0,2.94,1.32,2.19,.34,.16,coral);
  k.b(0,1.13,1.48,2.31,1.22,.24,white,24).ball(0,-.42,1.53,1.19,1.21,.61,coral);
  for(let s of [-1,1])k.b(s*1.29,-2.39,0,1.58,3.69,1.78,0x8399ae).b(s*1.29,-4.13,.41,1.86,1.39,2.56,navy).b(s*2.91,1.18,0,1.94,2.34,2.98,coral).b(s*3,1.48,1.55,1.35,.56,.13,white,24)
  for(const s of [-1,1]){
   const arm=new Kit().b(0,-1.5,.2,1.43,2.74,1.69,navy).b(0,-2.63,.37,1.92,1.88,2.13,white).b(0,-2.63,1.46,1.3,.8,.12,coral,24).put(o,s*3,.82,0);
   arms.push(arm)
  }
  k.b(-1.4,.79,1.58,1.12,1.55,.14,white,31,0,0,.15);
  orb(o,0,-.44,1.87,.43,.45,.16,mat(0xff3020,true));
 }else{
  k.ball(0,0,0,2.92,1.77,2.57,heli?0x4171aa:0xcdd9e5).b(0,.09,1,1.64,.77,.67,navy).b(0,.11,1.4,.92,.23,.16,coral);
  if(heli)k.b(0,.12,-2,.52,.6,3.39,0x476084).b(0,.52,-3.53,.32,1.53,.62,coral);
  for(let s of [-1,1])k.b(s*.91,-.83,0,.2,.27,2.62,navy);
 }
 k.put(o);const rot=boss?null:new Kit().b(0,0,0,6.29,.104,.21,navy).b(0,0,0,.21,.104,6.29,navy).put(o,0,1.02,0);
 game.enemies.push({type,boss,o,rot,arms,turn:0,shield:0,pos:o.position,base:pos.y,hp:boss?18:1.6,radius:boss?3.2:1.42,next:game.time+2,id:'e'+game.next++})
}
function enemyShot(start){
 const target=game.p.pos.clone().setY(.32);fx.ring(target,coral,2.68,.79);audio.play('alarm');
 game.after(.79,()=>{
  if(game.reflect>game.time){
   fx.bolt(target,start,0xff84d6);shock(start,4,1.5,freshChain(),'sonic');return
  }
  fx.bolt(start,target,coral,.06);fx.burst(target,'spark',10);
  const p=game.p;if(target.distanceTo(p.pos)<2.62){if(mode===2)game.life-=p.mods.armour?1:4;p.vel.addScaledVector(p.pos.clone().sub(start).setY(0).normalize(),p.mods.armour?2:7);view.kick=.15}
 })
}
function enemyHit(e,power,chain){
 if(e.dead)return;
 if(e.shield>game.time&&!(e.stun>game.time)&&power<3)power*=.22;
 e.hp-=power;
 if(e.boss&&e.hp<10&&e.hp>0&&!e.barrier){e.barrier=true;e.shield=game.time+3;
  ui.pop('SHIELD UP  /  THROW A VEHICLE',2,4);fx.ring(e.pos,mint,7,1,1)}
 fx.hit(e.pos,.83);
 if(e.hp<=0){
  e.dead=true;game.pay(chain,e.id,e.boss?8400000:650000,e.boss?32:8);
  if(e.boss){game.s.boss++;game.achieve('HOSTILE TAKEOVER');e.shield=0;
   const at=e.pos.clone();for(let j=0;j<4;j++)game.after(j*.14,()=>{fx.burst(at,'flame',19,1.5);fx.ring(at,gold,6+j*2);audio.play('boom')});
   shock(at,10,1.2,chain,'blast')}
  fx.burst(e.pos,'flame',21);fx.drop(e.boss?'reactor':e.type==='drone'?'electric':'armour',e.pos);
  game.physics.spawn(e.o,e.boss?[6,8,3]:[2.3,1.5,2.8],8,dir(game.p.yaw).multiplyScalar(14).setY(4),vec(1,1,2),{chain})
 }
}
function bossAttack(e){
 const g=game,center=g.p.pos.clone().setY(.3),kind=e.turn++%3;
 e.wind=g.time+.87;
 fx.ring(center,coral,kind===0?7:3,.88);audio.play('alarm');
 const heading=center.clone().sub(e.pos).setY(0).normalize();
 g.after(.87,()=>{
  if(e.dead||e.stun>g.time||g.phase!=='play')return;
  if(kind===1){e.dash=.46;e.heading=heading;return}
  if(kind===2){
   const v=g.cars.find(v=>v.mode==='road'&&v.type!=='train'&&dist(v.pos,e.pos)<13);
   if(v){v.pos.copy(e.pos).addScaledVector(heading,4);fling(v,heading.multiplyScalar(23).setY(4),freshChain());v.item.seen.add(e)}
   enemyShot(e.pos);return
  }
  fx.cracks(center);fx.ring(center,coral,7);fx.burst(center,'dust',20);audio.play('boom');
  if(dist(g.p.pos,center)<7&&g.p.pos.y<2){
   g.p.vel.addScaledVector(heading,17);view.kick=.55;if(mode===2)g.life-=9
  }
 })
}
function updateEnemies(dt){
 const g=game,p=g.p;
 if((mode!==3||g.defence)&&g.time>g.nextPatrol){
  let a=Math.round(p.pos.x/28)*28+2.62,z=clamp(p.pos.z-20,-57,58);
  traffic(g.city,g.time<26?'police':'tank',a,z,0,g.time<26?8:4.7);
  if(g.time>25&&g.enemies.filter(e=>!e.dead).length<4)spawnEnemy(g.time>55?'drone':'heli');
  g.nextPatrol+=max(4,8/tune.resistance-(mode===2?g.time*.023:0))
 }
 if(mode!==3&&g.time>=70&&!g.bossSent){g.bossSent=true;spawnEnemy('boss');ui.pop('COMPLIANCE HAS ARRIVED',2.3,3);audio.play('alarm')}
 for(let e of g.enemies){
  if(e.dead||e.stun>g.time||mode===3&&!g.defence&&!e.boss)continue;
  const d=p.pos.clone().sub(e.pos).setY(0),len=d.length();
  e.o.rotation.y=atan2(d.x,d.z);if(e.rot){
   e.rot.rotation.y+=dt*29;
   e.pos.addScaledVector(dir(e.o.rotation.y+pi/2),dt*(e.id.charCodeAt(e.id.length-1)%2?4:-4))
  }
  e.pos.addScaledVector(d.normalize(),dt*clamp(len-(e.boss?5:7),-1.6,e.boss?5.9:7.3));
  e.pos.y=e.base+sin(g.time*3)*.23;
  if(e.boss){
   if(e.shield>g.time&&Math.random()<dt*8)fx.ring(e.pos,mint,5,.55,1);
   if(e.dash>0){
    e.dash-=dt;e.pos.addScaledVector(e.heading,dt*27);
    if(len<4&&!e.tagged){e.tagged=true;p.vel.addScaledVector(e.heading,22);view.kick=.4;if(mode===2)g.life-=7}
   }else e.tagged=false;
   e.arms.forEach((arm,i)=>arm.rotation.x=e.wind>g.time?-2.63:.46*sin(g.time*5+pi*i))
  }
  if(g.time>e.next&&len<16){e.next=g.time+(e.boss?2.62:5.8);if(e.boss)bossAttack(e);else enemyShot(e.pos)}
 }
}
