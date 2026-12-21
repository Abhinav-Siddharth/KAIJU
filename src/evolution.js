// Session rules. Arcade score, contract medals and endurance records stay separate.
const jobs=[
 ['throws','Rush delivery','Throw vehicles',3,5,8],
 ['domino','Chain of command','Domino collapses',1,3,6],
 ['slamDown','Seismic survey','Slam demolitions',3,7,12],
 ['hybrids','Lab assistant','Use distinct hybrids',1,2,3]
];
const ranks=['Unpaid intern','Junior demolition associate','Assistant property disruptor','Senior infrastructure specialist','Regional damage manager','Director of structural failure','Vice president of chaos','Chief destruction officer'];
const modes=['Arcade','Contract','Endless','Sandbox'];
let mode=0,job=0,selection=0,menu='',confirmReset=false;
let career=storage.read('career2',{xp:0,medals:[0,0,0,0],look:0,endless:0});
const rank=()=>min(7,floor(career.xp/400));
const kits=['Classic','Shades','Hard hat','Midnight','Gold rush'];
const medal=['Training','Bronze','Silver','Gold'];
const combos={
 'electric+fire':'Plasma chain','electric+sonic':'EMP wave','fire+sonic':'Blast furnace',
 'armour+reactor':'Titan armour','electric+mech':'Magnet storm','armour+mech':'Pile driver'
};
function powers(p){
 const keys=Object.keys(p.mods),list=keys.slice();
 for(const pair in combos)if(pair.split('+').every(k=>p.mods[k]))list.push(pair);
 return list
}
function cyclePower(delta){
 const p=game.p,list=powers(p);
 if(list.length)p.active=list[(max(0,list.indexOf(p.active))+delta+list.length)%list.length];
 else ui.hint('Break a fuel depot or power station to evolve')
}
const abilityName=k=>combos[k]||({armour:'Iron rush',reactor:'Overload',fire:'Fire breath',mech:'Magnet',sonic:'Sonic boom',electric:'Lightning'})[k]||'Find power';
function unleash(){
 const g=game,p=g.p,k=p.active;
 if(!k){ui.hint('Crush a fuel depot or power station to evolve');return}
 if(p.cool>0){ui.hint('Recharging   '+p.cool.toFixed(1)+' s',.6);return}
 const has=t=>k.split('+').includes(t),combo=!!combos[k],ch=freshChain(),org=p.pos.clone(),yaw=aim(),fw=dir(yaw);
 const color=combo?0xffffff:mutations[k][0];
 p.cool=mode===3?.8:combo?5:3.4;p.goal=yaw;p.cast=.6;
 if(combo){g.used.add(k);g.s.hybrids=g.used.size}
 ui.pop(abilityName(k).toUpperCase(),.94,4);
 fx.ring(org,color,9,.4);view.kick=.29;
 if(has('electric')){
  audio.play('zap');
  let prev=org.clone().add(vec(0,4,0));
  const candidates=[...g.enemies.filter(e=>!e.dead),...g.cars.filter(v=>v.mode==='road'),...g.city.buildings.filter(b=>!b.dead&&!b.fall).map(b=>({b,pos:vec(b.x,3,b.z)}))];
  for(let i=0;i<(combo?8:5);i++){
   const a=candidates.sort((a,b)=>dist(a.pos,prev)-dist(b.pos,prev)).shift();
   if(!a||dist(a.pos,prev)>20)break;
   const at=a.pos.clone();fx.bolt(prev,at);prev=at;
   if(a.b)damage(a.b,nearPoint(a.b,at),at.clone().sub(org).setY(0).normalize(),1.02,ch,'arc');
   else if(a.mode){a.stun=g.time+4;if(!has('mech'))wreck(a,ch)}
   else{a.stun=g.time+3;enemyHit(a,2.5,ch)}
   if(has('fire'))g.after(.1+i*.06,()=>{fx.burst(at,'flame',11);shock(at,5,1.12,ch,'blast')})
  }
 }
 if(has('fire')){
  audio.play('boom');
  for(let i=1;i<=8;i++){
   const point=org.clone().addScaledVector(fw,2+i*2.7).setY(org.y+3.8-i*.25);
   g.after(.039*i,()=>{fx.burst(point,'flame',18,1.04);shock(point,has('sonic')?7:4.1,1.25,ch,'blast')})
  }
 }
 if(has('sonic')){
  audio.play('roar');g.reflect=g.time+2;
  for(let j=1;j<=4;j++)g.after(j*.09,()=>{
   const at=org.clone().addScaledVector(fw,j*2);fx.ring(at,0xff8dce,j*5,.53);
   if(j===4)shock(at,19,1.17,ch,'sonic')
  });
  if(has('electric'))for(let e of g.enemies)e.stun=g.time+5
 }
 if(has('reactor')){
  p.giant=7;audio.play('rage');fx.cracks(org);shock(org,has('armour')?21:16,1.5,ch,'slam')
 }
 if(has('mech')){
  audio.play('metal');let i=0;
  for(const v of g.cars)if(v.mode==='road'&&dist(v.pos,org)<24&&i++<10){
   fx.bolt(org,v.pos,gold,.23);
   const delta=org.clone().sub(v.pos).setY(0);
   fling(v,delta.multiplyScalar(1.6).setY(11),ch);
   const item=v.item,angle=i*2.4;
   if(combo)g.after(.5,()=>{if(item.done)return;item.body.velocity.copy(has('armour')?fw.clone().multiplyScalar(38).setY(1):dir(angle).multiplyScalar(32).setY(6))})
  }
 }
 if(has('armour')){
  audio.play('hit');p.rush=.48;p.rushDir=fw;
  fx.ring(org,gold,12);shock(org,10,1.33,ch,'slam')
 }
}
function newEvent(g){
 const p=g.p.pos,kind=pick(['convoy','storm','delivery','audit','bonus'].filter(k=>k!==g.event));
 g.event=kind;g.eventAt=g.time+19;
 if(kind==='convoy'){
  for(let i=0;i<3;i++){
   const t=traffic(g.city,'taxi',clamp(Math.round(p.x/28)*28+2,-54,54),clamp(p.z,-29,44)-9-i*6,0,6);
   t.prize=true
  }
  ui.pop('GOLD CONVOY  /  WRECK THE TAXIS',2,3)
 }else if(kind==='storm'){
  ui.pop('STORM  /  SECURITY OFFLINE',2,3);
  for(let e of g.enemies)if(!e.dead){e.stun=g.time+6;fx.bolt(e.pos.clone().setY(35),e.pos)}
  fx.drop('electric',p.clone().add(vec(4,6,1)));audio.play('zap')
 }else if(kind==='delivery'){
  fx.drop(pick(Object.keys(mutations).filter(k=>!g.p.mods[k]))||'reactor',p.clone().add(vec(-6,8,1)));ui.pop('EXPRESS DELIVERY  /  NEW DNA',1.6,3)
 }else if(kind==='audit'){
  spawnEnemy('drone');spawnEnemy('heli');ui.pop('SURPRISE INSPECTION',1.7,3)
 }else{g.double=g.time+8;ui.pop('OVERTIME  /  DOUBLE PAY FOR 8s',2,3)}
}
function tickMode(g,dt){
 if(mode!==3&&g.time>g.eventAt)newEvent(g);
 if(mode===2){
  g.life=max(0,g.life-dt*(1.8+g.time*.014));
  if(g.s.down>=40*g.district){
   g.district++;
   const carry={s:g.s,life:g.life,time:g.time,mods:g.p.mods,active:g.p.active,district:g.district,used:g.used,task:g.task,baseline:g.baseline,newAwards:g.newAwards};
   g.nextDistrict=carry
  }
 }
 if(g.time>=g.limit||g.life<=0){g.phase='settle';input.down=false;g.p.charge=0;g.p.vel.set(0,0,0)}
}
function payout(g){
 const s=g.s;
 if(mode===3)return;
 if(mode===1){
  const [key,,,a,b,c]=jobs[job];
  g.medal=Number(s[key]>=a)+Number(s[key]>=b)+Number(s[key]>=c);
  career.medals[job]=max(career.medals[job],g.medal)
 }
 if(mode===2)career.endless=max(career.endless,Math.floor(g.time-g.settle));
 const before=rank();
 g.xp=50+min(220,4*s.down)+s.completed*25+20*Object.keys(g.p.mods).length+30*g.newAwards.length+(g.medal||0)*50;
 career.xp+=g.xp;g.promoted=rank()>before;storage.set('career2',career)
}

// All targeting is in world space, with cursor preference and a retention bonus.
function selectable(){
 const p=game.p;
 let bestPick,lowest=Infinity;
 const check=(v,pos,bias=0)=>{
  const d=pos.distanceTo(p.pos);
  if(d>(p.mods.mech?12:9)*p.scale)return;
  const [x,y]=view.project(pos),mouse=input.aim;
  const score=d+bias+(mouse?min(6,9*hypot(x-mouse.x,y-mouse.y)/innerHeight):0)-(v===p.lock?1.8:0);
  if(score<lowest){lowest=score;bestPick=v}
 };
 for(const v of game.cars)if((v.mode==='road'||v.mode==='air'&&v.item.age>.16&&!v.wrecked)&&(v.type!=='train'||p.mods.mech))check(v,v.mode==='air'?v.item.prev:v.pos,v.type==='bus'?-3:0);
 for(const v of game.city.props)if(!v.dead)check(v,v.o.position,3.7);
 if(p.mods.mech)for(const q of game.physics.objects)if(q.source&&q.age>.27)check(q,q.prev,1);
 return p.lock=bestPick
}
function take(v){
 let q=v.body?v:v.mode==='air'?v.item:null;
 if(q){
  game.physics.world.removeBody(q.body);q.done=true;
  game.physics.objects.splice(game.physics.objects.indexOf(q),1);
  q.o.position.copy(q.body.position);q.o.scale.setScalar(1);
  if(q.source){
   const [w,h,d]=q.size;
   v={o:q.o,type:'slab',w,h,d,id:'s'+game.next++,pos:q.o.position,shadow:{visible:false}}
  }else{game.pay(freshChain(),'catch',220000,4);ui.hint('Caught it! Punch to bat it back')}
 }else if(!v.mode){
  v.dead=true;
  const o=v.o,geo=o.geometry.clone();geo.userData.shared=false;geo.computeBoundingBox();
  const m=geo.boundingBox.getCenter(vec()),size=geo.boundingBox.getSize(vec());
  geo.center();o.geometry=geo;o.position.add(m.applyQuaternion(o.quaternion));
  v={o,type:v.type,w:size.x,h:size.y,d:size.z,id:'p'+game.next++,pos:o.position,shadow:{visible:false}}
 }
 v.o.visible=true;v.mode='held';v.shadow.visible=false;return v
}
function ballistics(yaw){
 const p=game.p,v=p.carry,heavy=v.d>4||v.type==='tank',speed=(heavy?24:30)*(p.mods.mech?1.35:1)*(game.s.fury?1.25:1);
 const origin=p.pos.clone().addScaledVector(dir(yaw),2.3*p.scale);origin.y+=6.6*p.scale;
 const target=input.aim?view.ground(input.aim.x,input.aim.y,1.7):null;
 const t=target?clamp(dist(origin,target)/speed,.37,1.65):1;
 const vy=clamp((1.7-origin.y)/t+13*t,-12,15);
 return {origin,velocity:dir(yaw).multiplyScalar(speed).setY(vy)}
}
function preview(){
 const p=game.p,throwing=!!p.carry,yaw=throwing?aim():punchYaw();
 const {origin,velocity}=throwing?ballistics(yaw):{origin:p.pos.clone().add(vec(0,2.1,0)),velocity:dir(yaw).multiplyScalar((tune.reach+3*p.charge)*p.scale)};
 let points=[];
 for(let i=0;i<=28;i++){
  const t=i/(throwing?14:28),v=origin.clone().addScaledVector(velocity,t);if(throwing)v.y-=13*t*t;
  points.push(v);
  if(v.y<.5||game.city.buildings.some(b=>!b.dead&&!b.fall&&nearPoint(b,v).distanceTo(v)<(throwing?p.carry.w*.51:.25)))break
 }
 return points
}
