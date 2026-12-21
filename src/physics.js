function nearPoint(b,pos){
 const x=b.type==='rail'?.81:b.w/2,z=b.type==='rail'?.83:b.w/2;
 return vec(clamp(pos.x,b.x-x,b.x+x),clamp(pos.y,.2,b.h),clamp(pos.z,b.z-z,b.z+z))
}
function pushBuilding(b){
 if(b.body)game.physics.world.removeBody(b.body);
 if(!b.dead)b.body=game.physics.staticBlock(b)
}
class Physics{
 constructor(){
  const world=this.world=new C.World();world.gravity.set(0,-26,0);world.allowSleep=true;world.solver.iterations=6;
  world.broadphase=new C.SAPBroadphase(world);world.defaultContactMaterial.restitution=.12;world.defaultContactMaterial.friction=.59;
  const ground=new C.Body({mass:0,shape:new C.Plane()});
  ground.quaternion.setFromEuler(-pi/2,0,0);world.addBody(ground);
  this.objects=[];this.contacts=[];this.free=[];
 }
 staticBlock(b){
  const size=b.type==='rail'?[.65,b.h/2,.75]:[b.w/2,b.h/2,b.w/2];
  const body=new C.Body({mass:0,shape:new C.Box(new C.Vec3(...size))});body.position.set(b.x,b.h/2,b.z);
  body.structure=b;this.world.addBody(body);return body
 }
 spawn(o,size,mass,vel,spin,data={}){
  if(this.objects.length>=tune.bodies)this.remove(this.objects.find(x=>!x.vehicle)||this.objects[0]);
  const body=new C.Body({mass,shape:new C.Box(new C.Vec3(...size.map(x=>x/2))),linearDamping:.081,angularDamping:.34});
  body.position.copy(o.position);body.quaternion.copy(o.quaternion);body.velocity.copy(vel);body.angularVelocity.copy(spin);
  const item={o,body,prev:o.position.clone(),rot:o.quaternion.clone(),age:0,chain:freshChain(),size,seen:new Set(),...data};
  body.item=item;this.objects.push(item);this.world.addBody(body);
  body.addEventListener('collide',({body:other,contact})=>{
   if(this.contacts.length>=tune.contacts)return;
   let speed=abs(contact.getImpactVelocityAlongNormal());
   if(speed>3&&!item.done)this.contacts.push({item,other,speed})
  });
  return item
 }
 remove(item){
  if(item.done)return;item.done=true;this.world.removeBody(item.body);
  this.objects.splice(this.objects.indexOf(item),1);
  if(item.vehicle){item.vehicle.mode='gone';item.vehicle.shadow.visible=false;if(item.vehicle.shadow.isObject3D)item.vehicle.shadow.removeFromParent()}
  disposeGroup(item.o)
 }
 resolve(item,b,speed){
  if(item.seen.has(b)||b.dead||b.fall||b===item.source||item.chain.targets.has(b.id))return;
  if(item.chain.depth>5||speed<3.1||item.vehicle?.wrecked&&speed<12)return;
  if(item.source&&item.chain.depth>2&&speed<11)return;
  item.seen.add(b);item.chain.targets.add(b.id);item.chain.depth++;
  const pos=vec().copy(item.body.position),normal=vec(b.x-pos.x,0,b.z-pos.z).normalize();
  const v=item.vehicle,force=v?(v.type==='bus'||v.type==='train'?1.49:1.08):item.source?.n>=6?1.12:.72;
  damage(b,nearPoint(b,pos),normal,force*clamp(speed/8,.5,1.2)*(item.chain.depth>2?.62:1),item.chain,'domino');
  if(v){if(v.type==='bus')game.pay(item.chain,'bus'+v.id,460000,8);wreck(v,item.chain)}
 }
 step(dt){
  for(let item of this.objects){
   item.prev.copy(item.body.position);item.rot.copy(item.body.quaternion);
   // A swept box around fast throws catches a wall before the projectile can cross it.
   const {body,vehicle}=item;
   if(vehicle&&body.velocity.length()>16){
    let end=item.prev.clone().addScaledVector(body.velocity,dt);
    for(let b of game.city.buildings){
     if(b.dead||b.fall||b.type==='rail'&&end.y>b.h+1)continue;
     const r=item.size[0]*.51;
     if(nearPoint(b,end).distanceToSquared(end)<r*r||nearPoint(b,item.prev).distanceToSquared(item.prev)<r*r)this.resolve(item,b,body.velocity.length())
    }
   }
  }
  this.world.step(dt);
  for(const {item,other,speed} of this.contacts){
   if(item.done)continue;
   if(other.structure)this.resolve(item,other.structure,speed);
   if(!other.mass&&speed>5&&!item.touched){
    item.touched=true;const point=vec().copy(item.body.position);fx.burst(point,'dust',7);
    if(item.water)fx.burst(point,0x57deff,36,1.4);
    if(item.source)audio.play('crumble');
    if(item.vehicle&&speed>9)wreck(item.vehicle,item.chain)
   }
   if(other.item?.vehicle&&speed>6&&item.source)wreck(other.item.vehicle,item.chain)
  }
  this.contacts.length=0;
  for(let i=this.objects.length-1;i>=0;i--){
   const item=this.objects[i];if(!item||item.done)continue;const q=item.body.position;item.age+=dt;
   if(!Number.isFinite(q.x+q.y+q.z)||item.age>tune.lifetime||q.y< -9||abs(q.x)>77||abs(q.z)>77){this.remove(item);continue}
   const r=item.source?3.5:1.45;
   if((item.source||item.vehicle)&&q.y<4&&item.body.velocity.length()>4){
    for(let v of game.cars)if(v.mode==='road'&&v.type!=='train'&&dist(v.pos,q)<r){
     fling(v,vec().copy(item.body.velocity).multiplyScalar(.66).setY(6),item.chain);wreck(v,item.chain)
    }
    for(let prop of game.city.props)if(!prop.dead&&hypot(prop.x-q.x,prop.z-q.z)<r)scatter(prop,item.chain)
   }
   for(const e of game.enemies)if(!e.dead&&!item.seen.has(e)&&e.pos.distanceTo(q)<r+e.radius&&item.body.velocity.length()>4){
    item.seen.add(e);enemyHit(e,3,item.chain)
   }
  }
 }
 interpolate(k){
  for(let q of this.objects){
   q.o.position.lerpVectors(q.prev,q.body.position,k);
   q.o.quaternion.copy(q.rot).slerp(q.body.quaternion,k);
   if(q.age>tune.lifetime-.65)q.o.scale.setScalar(clamp((tune.lifetime-q.age)/.65))
  }
 }
}
function scatter(prop,chain){
 if(prop.dead)return;prop.dead=true;prop.o.visible=false;
 const pos=vec(prop.x,1.28,prop.z);
 fx.burst(pos,prop.type==='tree'?0x79c34d:prop.type==='sakura'?0xff978e:0x9eaeb7,11);
 game.pay(chain,'prop'+prop.o.id,12500,.2)
}
function fling(v,velocity,chain){
 if(v.mode==='gone'||v.mode==='air')return;
 v.mode='air';v.shadow.visible=false;
 game.root.attach(v.o);
 const heavy=['bus','tank','train'].includes(v.type);
 v.item=game.physics.spawn(v.o,[v.w,v.h,v.d],heavy?6:2.5,velocity,vec(rand(-3,3),rand(-1,1),rand(-5,5)),{chain,vehicle:v})
}
function wreck(v,chain){
 if(v.wrecked)return;
 v.wrecked=true;game.s.traffic++;game.pay(chain,v.id,v.type==='tank'?480000:85000,2);
 fx.burst(v.pos,'spark',9);fx.burst(v.pos,navy,5);audio.play('metal');
 if(v.mode==='road')fling(v,vec(rand(-5,5),6,rand(-5,5)),chain);
 if(v.prize){game.pay(chain,'gold'+v.id,2280000,16);ui.pop('GOLDEN HANDSHAKE!',1,2)}
 if(v.type==='tank')fx.drop('armour',v.pos)
}
function damage(b,point,forward,power,chain,source){
 if(b.dead||b.fall||power<.08)return;
 const hard=b.type==='hq'?1.24:b.type==='rail'?.63:b.n>=7?1.13:1;
 power*=tune.impact/hard;
 const level=source==='slam'||source==='charge'||source==='blast'?0:clamp(floor(point.y/L),0,b.live-1);
 separate(b);const f=b.floors[level],hit=weaken(b.floors,level,point.x-b.x,point.z-b.z,power);
 b.integrity=min(b.integrity,hit.support);b.history.push({level,power,face:hit.face,time:game.time});
 if(hit.broken||b.history.length===1)game.pay(chain,b.id+':'+level+':'+hit.face,128000,3.4);
 if(b.type!=='rail'){
  const old=b.parts[level],newGeo=facade(b,level,f.walls.map((x,i)=>x<.32?i:-1)).geo();
  old.geometry.dispose();old.geometry=newGeo;
 }
 b.tilt.addScaledVector(forward,.044*power);
 if(source==='punch'||source==='charge'||source==='domino')fx.hit(point,clamp(power,.78,1.51));
 else fx.burst(point,'glass',11);
 if(hit.fail||power>1.22||b.history.length>=4||b.integrity<.47&&power>.72){
  const start=level>=2&&level<b.live&&power<1.56&&source!=='domino'?level:0;
  b.fall={start,chain,forward:forward.clone(),age:0,power,source,style:source==='slam'?'pancake':hit.face%2?'corner':'topple'};
  b.chain=chain;chain.targets.add(b.id);
  if(b.type==='hq'&&!game.warned)game.warnHQ();
  if(!start){
   if(b.type!=='rail'){game.s.down++;if(source==='slam')game.s.slamDown++}
   if(b.type==='office')game.s.offices++;
   if(source==='domino'&&b.type!=='rail')game.s.domino++;
   game.pay(chain,b.id+'fall',b.n*252000+(energyByKind[b.type]?1780000:280000),9);
   if(b.type==='hq'){game.s.hq=true;game.achieve('REMOTE WORK APPROVED');game.after(.61,()=>ui.pop('HR WOULD LIKE TO SPEAK WITH YOU.',2.3,4))}
  }else game.pay(chain,b.id+'cut'+start,(b.live-start)*211000,6)
 }
}
function fallStep(b,dt){
 const f=b.fall;
 if(!f){
  b.root.rotation.z=-clamp(b.tilt.x,-.12,.12);b.root.rotation.x=clamp(b.tilt.z,-.12,.12);return
 }
 const {forward,chain,style,start,power}=f;
 f.age+=dt;const u=clamp(f.age/.41),tilt=(style==='pancake'?.04:.26)*u*u;
 b.root.rotation.z=-forward.x*tilt;b.root.rotation.x=forward.z*tilt;
 if(u<1)return;
 b.fall=null;b.dead=!start;const oldH=b.h,oldCount=b.live;
 b.live=start;b.h=L*start;pushBuilding(b);
 const anchor=vec(b.x,b.h+.65,b.z);
 fx.burst(anchor,'dust',18);fx.burst(anchor,'rubble',13);audio.play('crumble');
 if(dist(anchor,game.p.pos)<20)view.kick=.29;
 b.root.updateMatrixWorld(true);
 for(let i=oldCount-1;i>=start;i--){
  const o=b.parts[i];game.root.attach(o);o.visible=true;
  if(i===oldCount-1&&b.cap){
   o.attach(b.cap);
   if(b.type==='flats')game.after(.85,()=>fx.burst(anchor,0x5acfff,26))
  }
  const pancake=style==='pancake';
  const speed=pancake?1.48:(i-start+.75)*min(2.68,power*1.8)+1;
  const vel=forward.clone().multiplyScalar(speed);vel.y=pancake?-5.2:-1;
  vel.x+=rand(-1.05,1.05);vel.z+=rand(-1.05,1.05);
  const spin=vec(forward.z*1.1,rand(-.54,.54),-forward.x*1.1).multiplyScalar(pancake?.18:1);
  if(style==='corner')spin.y+=.55;
  game.physics.spawn(o,b.type==='rail'?[1.1,L*.91,1.4]:[b.w*.92,L*.85,b.w*.91],14+oldCount,vel,spin,{chain,source:b})
 }
 b.parts.length=start;b.cap=null;b.root.rotation.set(0,0,0);b.tilt.set(0,0,0);b.integrity=1;b.history=[];
 if(b.dead){
  b.shade.visible=false;const k=new Kit(),w=b.w;
  k.b(0,.24,0,w,.31,w,0x586675,0,0,0,0);
  for(let j=0;j<19;j++)k.b(rand(-.49,.49)*w,rand(.34,.66),rand(-.45,.45)*w,rand(.58,2.46),rand(.22,.76),rand(.34,1.39),pick([0x7e848d,b.color,0x586c7b,0xa49d90]),0,rand(-.32,.32),rand(0,pi),rand(-.48,.48));
  k.put(game.root,b.x,0,b.z);
  if(energyByKind[b.type])fx.drop(energyByKind[b.type],anchor.clone().setY(3.8));
  if(b.type==='fuel'||b.type==='power')game.after(.18,()=>blast(anchor,b.type,chain));
  if(b.type==='works'||b.type==='radio')game.after(.35,()=>shock(anchor,14,1.17,chain,'domino'));
 }
}
function shock(at,radius,power,chain,type){
 for(let b of game.city.buildings){
  if(b.dead||b.fall||chain.targets.has(b.id))continue;
  const hit=nearPoint(b,at),d=dist(hit,at);if(d>radius)continue;
  let normal=vec(b.x-at.x,0,b.z-at.z).normalize();
  damage(b,hit,normal,power*(1-.31*d/radius),chain,type)
 }
 for(let car of game.cars)if(car.mode==='road'&&car.pos.distanceTo(at)<radius+1){
  const v=car.pos.clone().sub(at).setY(0).normalize().multiplyScalar(power*12);
  fling(car,v.setY(rand(5,13)),chain);if(power>.92&&type!=='tail')wreck(car,chain)
 }
 for(const q of game.physics.objects)if((type==='slam'||type==='sonic')&&q.age>.08&&dist(q.prev,at)<radius){
  const push=q.prev.clone().sub(at).setY(0).normalize().multiplyScalar(power*8);
  q.body.wakeUp();q.body.velocity.x+=push.x;q.body.velocity.z+=push.z;q.body.velocity.y=max(7,q.body.velocity.y)
 }
 for(let prop of game.city.props)if(!prop.dead&&dist(prop,at)<radius)scatter(prop,chain);
 for(let enemy of game.enemies)if(!enemy.dead&&dist(enemy.pos,at)<radius+enemy.radius)enemyHit(enemy,power*1.6,chain)
}
function blast(at,type,chain){
 const spark=type==='power',c=spark?0x68eaff:0xff7221;
 fx.flash.position.copy(at);fx.flash.intensity=230;
 fx.ring(at,c,tune.blast,.52);fx.burst(at,spark?c:'flame',37,1.65);fx.burst(at,'smoke',12,1.2);
 audio.play(spark?'zap':'boom');view.kick=.43;
 if(spark){
  for(const v of [...game.cars,...game.enemies])if(!v.dead&&v.mode!=='gone'&&v.pos.distanceTo(at)<18){
   fx.bolt(at,v.pos);v.stun=game.time+3
  }
 }
 if(chain.depth++<5)shock(at,tune.blast,spark?1.18:1.51,chain,'blast')
}
