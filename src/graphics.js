// One texture atlas shared by all baked architecture, vehicles and street furniture.
function signs(g,w,h){
 g.fillStyle='white';g.fillRect(0,0,w,h);
 const tile=(i,fn)=>{g.save();g.translate(i%4*512,floor(i/4)*256);fn();g.restore()};
 const fill=(c,...args)=>{g.fillStyle=c;g.fillRect(...args)};
 const circle=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()};
 const txt=(s,x,y,size,c='#fff6ce',font='Lilita',maxw=472)=>{
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.font=size+'px '+font+', Signs, sans-serif';g.fillText(s,x,y,maxw)};
 const boards=[
 ['#e93835','ラーメン','RAMEN  •  24H'],['#0e8587','MIDORI','みどり  BANK'],['#ffb219','ニコニコ','NIKO MART'],['#ed526c','さくら','SAKURA  HOTEL'],
 ['#3677bb','AOZORA','青空  OFFICE'],['#e95335','す  し','SUSHI  CLUB'],['#273459','TRD','COMPANY  HQ'],['#ff7c24','FUEL','KITSUNE  OIL'],
 ['#008cbe','VOLT','でんき  POWER'],['#7953ba','NOVA','RESEARCH'],['#45a680','KOJI','工事  WORKS'],['#f6aa28','MOMO','フード  PLAZA'],
 ['#3372b7','テレビ','RADIO  86.5'],['#43628f','P   24h','PARKING'],['#fd6370','カラオケ','KARAOKE'],['#e04434','焼き鳥','TORI  GRILL']
 ];
 boards.forEach(([bg,a,b],i)=>tile(i+1,()=>{
  fill(bg,0,0,512,256);g.strokeStyle='#fff6cc';g.lineWidth=7;g.strokeRect(13,13,486,230);
  const c=i===2||i===11?'#182746':'#fff9df';
  txt(a,256,98,130,c);txt(b,256,195,49,c,'Barlow')
 }));
 for(let j=0;j<5;j++)tile(17+j,()=>{
  const grad=g.createLinearGradient(0,0,0,250);
  grad.addColorStop(0,['#214164','#356893','#345471','#326371','#344464'][j]);
  grad.addColorStop(.14,['#346187','#4e98b4','#60829e','#529ca7','#56658d'][j]);
  grad.addColorStop(1,['#8bb8cd','#ace2e6','#a8bcc7','#9ad8da','#c4cae1'][j]);g.fillStyle=grad;g.fillRect(0,0,512,256);
  for(let k=0;k<3;k++){g.fillStyle='rgba(240,255,255,.15)';g.beginPath();const x=k*217;g.moveTo(x,0);g.lineTo(x+85,0);g.lineTo(x-100,256);g.lineTo(x-185,256);g.fill()}
  for(let q=0;q<8;q++)fill('#14294733',q*70,206-15*cos(q*29),70,80);
  fill('#152b4c88',0,228,512,27);fill('#ffffff77',0,12,512,4);
 });
 tile(22,()=>{
  fill('#ff9157',0,0,512,256);circle(105,128,93,'#ffdb5b');circle(108,94,62,'#fff6ce');circle(80,90,7,'#29233d');circle(130,90,7,'#29233d');txt('ω',106,110,37,'#29233d');
  fill('#ec4542',43,136,130,15);txt('もち',341,100,116,'#fff8da','Lilita',280);txt('MOCHI  SNACKS',343,189,42,'#2a2742','Barlow',270)
 });
 tile(23,()=>{fill('#dae4ec',0,0,512,256);for(let i=0;i<18;i++)fill('#667e95',i*29,14,13,225)});
 tile(24,()=>{fill('#2c3753',0,0,512,256);for(let i=-1;i<6;i++){g.fillStyle='#ffba20';g.beginPath();g.moveTo(110*i,0);g.lineTo(110*i+58,0);g.lineTo(110*i+164,256);g.lineTo(110*i+106,256);g.fill()}});
 for(let j=0;j<5;j++)tile(25+j,()=>{
  fill(['#f1382f','#008c98','#f68e21','#304478','#ee5878'][j],0,0,512,256);
  g.save();g.translate(256,128);g.rotate(-pi/2);txt(['ラーメン','みどり','食堂','ホテル','カラオケ'][j],0,0,202,whiteCSS(),'Lilita',234);g.restore()
 });
 tile(30,()=>{fill('#ffdc92',0,0,512,256);for(let i=0;i<11;i++)fill('#ffecb0',i*50,0,32,256)});
 tile(31,()=>{fill('#ee4347',0,0,512,256);circle(118,126,77,'#fff1c4');txt('急',118,132,109,'#e94441');txt('EXPRESS',333,125,73,'white','Lilita',306)});
}
function whiteCSS(){return '#fff4db'}
let atlas,cityMat,shadeMat;
const cube=new T.BoxGeometry(1,1,1),pipe=new T.CylinderGeometry(.5,.5,1,10),round=new T.SphereGeometry(.5,9,6),leaf=new T.DodecahedronGeometry(.53,0);
const colCache=new Map();
class Kit{
 constructor(){this.p=[];this.t=[];this.c=[];this.i=[];this.offset=vec();this.yaw=0}
 pivot(x=0,y=0,z=0,a=0){this.offset.set(x,y,z);this.yaw=a;return this}
 add(geo,x,y,z,w,h,d,c,tx=0,rx=0,ry=0,rz=0){
  const n=this.p.length/3,rot=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),v=vec(),s=sin(this.yaw),co=cos(this.yaw);
  const a=geo.attributes.position,u=geo.attributes.uv,idx=geo.index,o=this.offset;
  if(!colCache.has(c))colCache.set(c,new T.Color(c));const color=colCache.get(c);
  for(let j=0;j<a.count;j++){
   v.set(a.getX(j)*w,a.getY(j)*h,a.getZ(j)*d).applyQuaternion(rot);
   const X=v.x+x,Z=v.z+z;
   this.p.push(o.x+co*X+s*Z,o.y+v.y+y,o.z+co*Z-s*X);
   const f=.72+.28*clamp(.5+v.y/h);
   this.c.push(color.r*f,color.g*f,color.b*f);
   this.t.push((tx%4+.025+.95*u.getX(j))/4,1-(floor(tx/4)+.966-.932*u.getY(j))/8)
  }
  for(let j=0;j<(idx?idx.count:a.count);j++)this.i.push(n+(idx?idx.getX(j):j));
  return this
 }
 b(...args){return this.add(cube,...args)}
 cyl(...args){return this.add(pipe,...args)}
 ball(...args){return this.add(round,...args)}
 bush(...args){return this.add(leaf,...args)}
 beam(a,b,w,c,d=w){
  const v=vec(...b).sub(vec(...a)),m=vec(...a).addScaledVector(v,.5);
  const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),v.clone().normalize()));
  return this.b(m.x,m.y,m.z,w,v.length(),d,c,0,rot.x,rot.y,rot.z)
 }
 geo(){return buffer(this.p,this.t,this.i,this.c)}
 put(parent,x=0,y=0,z=0,cast=true){return mesh(parent,this.geo(),cityMat,x,y,z,cast)}
}
function shadow(parent,x,z,w,d,y=.04){
 const m=mesh(parent,cached('shade',()=>new T.PlaneGeometry(1,1)),shadeMat,x,y,z,false);
 m.scale.set(w,d,1);m.rotation.x=-pi/2;m.receiveShadow=false;return m
}
function surroundings(scene){
 scene.background=new T.Color(0x8ed6fc);scene.fog=new T.FogExp2(0x9cd9fd,.011);
 const sky=mesh(scene,new T.SphereGeometry(230,32,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 P;void main(){float h=normalize(P).y;gl_FragColor=vec4(mix(vec3(.86,.94,1.),vec3(.16,.65,1.),smoothstep(-.09,.4,h)),1.);}'
 }),0,0,0,false);sky.renderOrder=-1;
 const k=new Kit();
 k.b(0,-.94,0,350,1.4,350,0x3cbfd1);
 for(let i=0;i<105;i++){
  const a=tau*i/105,r=rand(83,109),h=rand(6,33);
  k.b(sin(a)*r,h/2,cos(a)*r,rand(5,10),h,8,pick([0x89b3cc,0xc6dce4,0x6298bc,0xffe1cf]),0,0,a);
  if(i%2===0)k.b(sin(a)*r,h,cos(a)*r,3,4,3,0x9dbad0)
 }
 k.put(scene,0,0,0,false);
 const clouds=new Kit();
 for(let j=0;j<22;j++){
  let a=tau*j/22;const y=rand(16,39);
  for(let i=0;i<6;i++)clouds.ball(145*sin(a)+rand(-13,13),y+rand(-3,3),145*cos(a)+rand(-12,12),rand(11,29),rand(8,16),17,white)
 }
 const m=clouds.put(scene,0,0,0,false);m.material=new T.MeshBasicMaterial({color:0xfffcf1,vertexColors:true,fog:false});
 sky.userData.clouds=m;return sky
}
class CameraView{
 constructor(){
  this.renderer=new T.WebGLRenderer({canvas:el('scene'),antialias:true,powerPreference:'high-performance',alpha:false});
  this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;
  this.camera=new T.PerspectiveCamera(tune.fov,1,.25,340);
  const s=this.scene=new T.Scene();
  atlas=canvasTex(2048,2048,signs);
  cityMat=new T.MeshLambertMaterial({map:atlas,vertexColors:true});
  shadeMat=new T.MeshBasicMaterial({map:canvasTex(96,96,g=>{let c=g.createRadialGradient(48,48,5,48,48,48);c.addColorStop(0,'#181635a6');c.addColorStop(.6,'#19183960');c.addColorStop(1,'#19243800');g.fillStyle=c;g.fillRect(0,0,96,96)}),transparent:true,depthWrite:false});
  s.add(new T.HemisphereLight(0xeefaff,0xb1a0eb,1.69));
  const light=this.sun=new T.DirectionalLight(sunColor,2.94);
  light.castShadow=true;s.add(light,light.target);
  Object.assign(light.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:2,far:129});
  light.shadow.camera.updateProjectionMatrix();light.shadow.bias=-.0004;light.shadow.normalBias=.046;
  this.sky=surroundings(s);this.pos=vec();this.angle=this.goal=-.24;this.zoom=1;this.kick=0;this.level=input.mobile?1:2;this.resize();
  addEventListener('resize',()=>this.resize())
 }
 resize(){
  const r=this.renderer,c=this.camera;
  if(prefs.quality!=='Auto')this.level=['Low','Medium','High','Ultra'].indexOf(prefs.quality);
  const size=[512,1024,2048,3072][this.level];
  if(this.sun.shadow.mapSize.x!==size){
   this.sun.shadow.mapSize.set(size,size);
   if(this.sun.shadow.map){this.sun.shadow.map.dispose();this.sun.shadow.map=null}
  }
  r.setPixelRatio(min(devicePixelRatio,[.72,1,1.4,2][this.level],sqrt([7e5,13e5,24e5,49e5][this.level]/(innerWidth*innerHeight))));
  r.setSize(innerWidth,innerHeight,false);
  c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()
 }
 draw(dt,reset=false){
  const p=game.p,c=this.camera,review=game.phase==='review';
  this.angle+=wrap(this.goal-this.angle)*(1-Math.exp(-dt*10));
  const back=dir(this.angle),side=dir(this.angle+pi/2);
  const target=p.pos.clone().addScaledVector(p.vel,.13);target.y=p.pos.y*.72;
  if(review)target.addScaledVector(side,innerWidth<700?0:6.2);
  this.pos.lerp(target,reset?1:1-Math.exp(-dt*8));
  if(p.air)this.pos.y=ease(this.pos.y,p.pos.y*.9,11,dt);
  const z=(.977+.05*p.scale+(p.scale-1)*.65)*(c.aspect<1?1.27:1)*(review?.92:1);
  const framed=z*(game.enemies.some(e=>e.boss&&!e.dead)&&!review?1.12:1);this.zoom=reset?framed:ease(this.zoom,framed,5,dt);
  const kick=prefs.shake?this.kick:0;this.kick*=Math.exp(-14*dt);
  c.position.copy(this.pos).addScaledVector(back,tune.distance*this.zoom);c.position.y+=tune.height*this.zoom+rand(-kick,kick);
  const aim=this.pos.clone().addScaledVector(back,-2.3*this.zoom);aim.y+=4.74*this.zoom;
  aim.addScaledVector(side,rand(-kick,kick));c.lookAt(aim);
  c.fov=ease(c.fov,tune.fov+3.8*p.run+2*p.slam-2.7*p.charge+1.8*clamp(this.kick*4),7,dt);c.updateProjectionMatrix();c.updateMatrixWorld();
  this.sky.position.copy(c.position);this.sky.userData.clouds.rotation.y=game.clock*.004;
  for(const e of game.enemies)if(!e.dead){
   let offset=e.pos.clone().sub(p.pos);
   e.o.visible=!review&&!(offset.dot(back)>3.3&&abs(offset.dot(side))<(e.boss?4.5:2.2))
  }
  for(const q of game.physics.objects){
   const v=q.o.position.clone().sub(c.position);
   q.o.visible=!review&&v.lengthSq()>max(12,q.size[0]*q.size[0]*.75)
  }
  this.sun.target.position.copy(this.pos);this.sun.position.copy(this.pos).add(vec(-42,54,21));
  for(const b of game.city.buildings){
   if(b.dead)continue;
   const d=vec(b.x-p.pos.x,0,b.z-p.pos.z),t=d.dot(back),l=abs(d.dot(side));
   const hide=t>1.4&&t<tune.distance*this.zoom+6&&l<b.w*.64+2.45&&b.h>max(0,(t-6)*.55)+p.pos.y+.5;
   b.root.visible=!hide;
  }
  this.renderer.render(this.scene,c)
 }
 project(v){let p=v.clone().project(this.camera);return [(1+p.x)*innerWidth*.5,(1-p.y)*innerHeight*.5]}
 ground(x,y,h){
  const c=this.camera,v=vec(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(c).sub(c.position).normalize();
  return c.position.clone().addScaledVector(v,(h-c.position.y)/min(-.001,v.y))
 }
}
