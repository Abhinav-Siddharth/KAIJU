const mutations={
 fire:[0xff5b26,'FIRE','Flame breath'],electric:[0x5bedff,'VOLT','Chain lightning'],armour:[0xb6cfed,'ARMOUR','Iron rush'],
 sonic:[0xff8dce,'SONIC','Sonic boom'],mech:[0xffc331,'MECH','Magnet'],reactor:[0xc992ff,'CORE','Giant form']
};
class Effects{
 constructor(parent){
  this.root=group(parent);this.marks=[];this.rings=[];this.arcs=[];this.drops=[];this.bits=[];this.active=0;
  this.boxes=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),tune.particles);
  this.puffs=new T.InstancedMesh(new T.DodecahedronGeometry(.55),new T.MeshLambertMaterial({transparent:true,opacity:.63,depthWrite:false}),tune.particles);
  for(const m of [this.boxes,this.puffs]){m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);this.root.add(m)}
  this.pool=Array.from({length:tune.particles},()=>({pos:vec(),vel:vec(),color:new T.Color(),shape:vec()}));
  this.tmp=new T.Object3D();
  this.flash=new T.PointLight(0xff9149,0,14);this.root.add(this.flash)
 }
 burst(pos,kind,n=14,strength=1){
  if(!prefs.fx)n*=.45;if(view.level<2)n*=.76;
  const smoke=kind==='smoke'||kind==='dust';
  for(let i=0;i<n&&this.pool.length;i++){
   const q=this.pool.pop(),a=rand(0,tau),v=rand(3,12)*strength;
   q.pos.copy(pos);q.smoke=smoke;q.pos.x+=rand(-.4,.4);q.pos.z+=rand(-.4,.4);
   q.vel.set(v*sin(a),v*rand(.35,1.71),v*cos(a));
   q.life=q.max=rand(.31,1.02);q.spin=rand(1,6);
   let c=kind,sz=rand(.08,.31)*strength;q.shape.set(sz,sz,sz);
   switch(kind){
   case 'spark':q.life=q.max=rand(.14,.34);c=pick([gold,0xffee75,white,coral]);q.shape.set(.089,rand(.45,1.27),.094);q.vel.multiplyScalar(1.58);break;
   case 'glass':c=pick([0xa1eaff,white,0x59a9cf]);q.shape.set(sz,.045,.41);break;
   case 'rubble':c=pick([0xd2c2ad,0x51677c,0x939ead,cream]);q.shape.multiplyScalar(1.6);break;
   case 'flame':c=pick([0xff7419,gold,0xffde38,0xff4e20]);q.shape.setScalar(rand(.61,1.97)*strength);q.life=q.max=.5;q.vel.y+=4;break;
   case 'dust':case 'smoke':c=kind==='dust'?pick([0xffe8c8,0xe8dfcd,0xb2b2b4]):pick([0x5e5c6b,0x8d7b7e]);q.life=q.max=rand(.75,1.39);q.vel.multiplyScalar(.43);q.shape.multiplyScalar(8);break;
   }
   q.color.set(c);this.bits.push(q)
  }
 }
 hit(pos,k=1){
  if(this.marks.length<5&&dist(game.p.pos,pos)<20)this.marks.push({at:pos.clone(),t:game.time,k});
  this.flash.position.copy(pos);this.flash.intensity=58*k;
  this.burst(pos,'glass',14*k,k);this.burst(pos,'spark',23*k,k);this.burst(pos,'rubble',13*k,k);this.burst(pos,'dust',5,k);
  this.ring(pos,gold,3.61*k,.27,1);
  view.kick=max(view.kick,.31*k);game.stop=max(game.stop,k>1.2?.052:.03);
  audio.play('hit')
 }
 ring(pos,c,r,sec=.46,tilt=0){
  if(this.rings.length>18)return;
  const m=mesh(this.root,new T.RingGeometry(.916,1,48),new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,depthWrite:false}),...pos.toArray(),false);
  m.position.y=max(m.position.y,.26);
  if(tilt===1)m.quaternion.copy(view.camera.quaternion);else m.rotation.x=-pi/2+tilt;
  this.rings.push({m,r,age:0,sec})
 }
 bolt(start,end,c=0x9affff,variance=.54){
  if(this.arcs.length>17)return;
  const points=[];
  for(let j=0;j<=9;j++){
   const p=start.clone().lerp(end,j/9);if(j&&j<9)p.add(vec(rand(-1,1),rand(-1,1),rand(-1,1)).multiplyScalar(variance));
   points.push(p)
  }
  const o=mesh(this.root,new T.TubeGeometry(new T.CatmullRomCurve3(points),14,.095,4),new T.MeshBasicMaterial({color:c}),0,0,0,false);
  this.arcs.push({o,life:.18})
 }
 cracks(center){
  const k=new Kit();
  for(let i=0;i<9;i++){
   let a=tau*i/9,pt=vec();
   for(let j=0;j<4;j++){
    const to=pt.clone().addScaledVector(dir(a+rand(-.65,.65)),rand(.7,2.4));
    k.beam(pt.toArray(),to.toArray(),.18-j*.034,0x243149,.055);pt=to
   }
  }
  const o=k.put(game.root,center.x,.084,center.z,false);
  game.after(6,()=>disposeGroup(o))
 }
 drop(type,at){
  const m=mesh(this.root,new T.OctahedronGeometry(.68),new T.MeshBasicMaterial({color:mutations[type][0]}),...at.toArray(),false);
  this.drops.push({type,m,age:0});this.ring(at,mutations[type][0],4)
 }
 update(dt){
  this.marks=this.marks.filter(q=>game.time-q.t<.38);
  this.flash.intensity*=Math.exp(-12*dt);
  this.boxes.count=this.puffs.count=0;
  for(let i=this.bits.length-1;i>=0;i--){
   const q=this.bits[i];q.life-=dt;
   if(q.life<=0){this.pool.push(q);this.bits[i]=this.bits.at(-1);this.bits.pop();continue}
   q.pos.addScaledVector(q.vel,dt);q.vel.y-=dt*(q.smoke?1.1:31);
   if(q.pos.y<.25){q.pos.y=.25;q.vel.y*=-.29;q.vel.x*=.71;q.vel.z*=.71}
   const m=q.smoke?this.puffs:this.boxes,o=this.tmp,f=q.life/q.max;
   o.position.copy(q.pos);o.scale.copy(q.shape).multiplyScalar(q.smoke?sin(pi*f)**.6:clamp(f*4));
   o.rotation.set(q.spin*f,q.spin*2*f,2*q.spin*f);o.updateMatrix();m.setMatrixAt(m.count,o.matrix);m.setColorAt(m.count++,q.color)
  }
  for(const m of [this.boxes,this.puffs]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  this.rings=this.rings.filter(q=>{
   q.age+=dt;const u=clamp(q.age/q.sec);q.m.scale.setScalar(q.r*(1-(1-u)**2));q.m.material.opacity=1-u;
   if(u>=1){q.m.material.dispose();disposeGroup(q.m);return false}return true
  });
  this.arcs=this.arcs.filter(q=>{if((q.life-=dt)>0)return true;q.o.material.dispose();disposeGroup(q.o);return false});
  this.drops=this.drops.filter(q=>{
   q.age+=dt;const p=q.m.position,t=game.p.pos.clone().add(vec(0,3,0));
   q.m.rotation.y+=dt*6;
   if(q.age<.39)p.y+=dt*5;else p.lerp(t,clamp(dt*(3+q.age*2)));
   if(Math.random()<dt*31)this.burst(p,mutations[q.type][0],2,.33);
   if(p.distanceTo(t)<1||q.age>3){game.mutate(q.type);q.m.material.dispose();disposeGroup(q.m);return false}return true
  })
 }
 dispose(){for(const o of [this.boxes,this.puffs,...this.rings.map(q=>q.m),...this.drops.map(q=>q.m),...this.arcs.map(q=>q.o)])o.material.dispose()}
}
