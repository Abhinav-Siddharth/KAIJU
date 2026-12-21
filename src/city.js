const shopSigns=[1,3,4,6,12,15,16,22];
const zoneStyle={
 office:[2,0xabc4da],flats:[4,0xf9ac89],shop:[1,0xffe4ab],power:[9,0x4faadb],fuel:[8,0xff7051],
 lab:[10,0xc6c0e8],works:[11,0xa8b9ce],hq:[7,0x395178],mall:[12,0xffac6b],radio:[13,0xf57162],parking:[14,0xc7d8dd],rail:[32,0xa0bece]
};
const energyByKind={power:'electric',fuel:'fire',works:'mech',radio:'sonic',lab:'reactor'};
function blockSpec(i,j,a,b){
 const id=[i,j,a,b].join('/');
 const designed={
  '0/-1/0/1':['office',4,5],'0/-1/1/1':['shop',3,1],'0/-1/0/0':['power',3,9],'0/-1/1/0':['flats',7,4],
  '-1/-1/1/1':['shop',3,22],'-1/-1/0/1':['flats',6,4],'-1/-1/1/0':['office',8,2],'-1/-1/0/0':['radio',4,13],
  '-1/0/1/0':['fuel',2,8],'0/0/0/0':['mall',3,12],'0/0/1/0':['parking',4,14],
  '0/-2/0/1':['hq',10,7],'-1/-2/1/1':['shop',4,3],'-1/-2/1/0':['office',11,5],
  '1/-1/0/1':['works',3,11],'1/-1/1/1':['works',2,11],'1/0/0/0':['lab',5,10],
  '-1/0/1/1':['lab',4,10],'-1/0/0/0':['power',2,9],'-1/1/1/0':['works',2,11],'-2/-1/1/1':['fuel',2,8],
  '-2/0/1/0':['radio',3,13],'0/1/0/1':['power',3,9],'0/1/1/0':['fuel',2,8],'1/-2/0/1':['fuel',3,8]};
 if(designed[id])return designed[id];
 const type=pick(['office','office','flats','flats','shop','shop','parking','mall']);
 return [type,type==='office'?floor(rand(5,12)):type==='shop'?floor(rand(2,4)):floor(rand(3,7)),type==='shop'?pick(shopSigns):zoneStyle[type][0]]
}
function facade(b,i,broken=[]){
 const k=new Kit(),r=b.w/2,top=L*.5,m=b.color,ground=i===0;
 const dark=0x4a6174,pale=0xfff2dc,blue=0x7695ac;
 k.b(0,-top+.08,0,b.w+.18,.16,b.w+.18,pale);
 k.b(0,top-.11,0,b.w+.08,.18,b.w+.08,b.type==='office'?blue:pale);
 k.b(0,0,0,b.w*.57,1.45,b.w*.57,dark);
 for(let j=0;j<4;j++){
  k.pivot(0,0,0,j*pi/2);
  if(b.floors[i].pillars[j]>.05)k.b(-r+.14,0,r-.14,.35,L,.35,m);
  if(broken.includes(j)){
   for(let l=-1;l<=1;l+=2)k.b(l*(r-.67),-.34,r-.13,.89,.92,.23,m,0,0,0,l*.24);
   k.b(.7,.15,r-.9,.13,1.63,.13,dark,0,0,0,.47);
   continue
  }
  k.b(0,0,r-.22,b.w-.25,L-.12,.23,m);
  const n=b.type==='flats'?3:4,w=(b.w-.62)/n;
  for(let l=0;l<n;l++){
   const x=(l-(n-1)/2)*w,h=ground?1.22:b.type==='office'||b.type==='hq'?1.26:.93;
   k.b(x,ground?-.02:.035,r-.052,w-(ground?.09:.16),h,.13,white,b.type==='parking'?0:i>0&&(i*9+l*7+j)%23===2?30:b.glass);
   if(b.type==='parking')k.b(x,0,r+.03,w,.84,.07,0x374660);
   if(!ground&&b.type!=='flats')k.b(x,.048,r+.04,.046,h,.045,m);
  }
  if(b.type==='office'||b.type==='hq'||b.type==='lab'){
   k.b(0,-top+.1,r+.02,b.w,.22,.16,m);
   for(let l=-1;l<=1;l+=2)k.b(l*(r-.29),.04,r+.06,.21,L,.19,pale)
  }else if(!ground&&(b.type==='flats'||b.type==='parking')){
   k.b(0,-.63,r+.25,b.w-.47,.15,.78,b.type==='flats'?pale:blue);
   k.b(0,-.41,r+.56,b.w-.51,.41,.13,b.type==='flats'?m:blue);
   k.b(0,-.16,r+.55,b.w-.5,.07,.13,pale);
   if(b.type==='flats'&&j===b.front&&i%2===1){
    k.b(1,.45,r+.28,2.1,.04,.04,navy);
    for(let f=0;f<3;f++)k.b(.27+f*.66,.22,r+.31,.47,.48,.04,[white,coral,teal][f])
   }
  }
  if(ground&&b.type!=='parking'){
   if(b.type==='shop'||b.type==='mall'||b.type==='fuel'||b.type==='flats'){
    for(let f=0;f<12;f++)k.b((f-5.5)*(b.w-.26)/12,.52,r+.33,(b.w-.26)/12+.008,.21,1,f%2?white:b.accent,0,.31);
    k.b(0,.29,r+.79,b.w-.25,.21,.07,b.accent)
   }else k.b(0,.64,r+.19,b.w-.31,.17,.74,b.accent);
  }
  if(i===1&&(j===b.front||j===b.alt)&&(b.type==='shop'||b.type==='fuel'||b.type==='mall')){
   k.b(0,.09,r+.08,b.w-.25,1.55,.25,b.accent);
   k.b(0,.09,r+.24,3.2,1.54,.12,white,b.sign)
  }
  if(i===b.n-1&&j===b.front&&b.type!=='shop'&&b.type!=='flats'){
   k.b(.32,-.24,r+.2,4.2,2.07,.34,white,b.sign)
  }
 }
 return k
}
function roof(b){
 const k=new Kit(),r=b.w/2,m=b.color,type=b.type;
 k.b(0,.06,0,b.w+.08,.15,b.w+.08,0x9baab5);
 for(let j=0;j<4;j++)k.pivot(0,0,0,j*pi/2).b(0,.21,r,b.w+.18,.41,.18,cream);
 k.pivot(0,0,0,b.front*pi/2);
 if(type==='power'||type==='fuel'){
  for(let x of [-1.76,1.76]){
   k.cyl(x,1.58,-.42,2.71,3,2.71,white).ball(x,2.99,-.42,2.65,.84,2.65,m);
   for(let y of [.56,2.45])k.cyl(x,y,-.42,2.78,.28,2.78,type==='fuel'?coral:0x22b5cf);
   k.b(x,1.53,.95,1.88,.95,.08,white,b.sign)
  }
 }else if(type==='radio'||type==='works'){
  const radio=type==='radio',h=radio?18:9,c=radio?coral:gold;
  for(let j=0;j<4;j++){
   k.pivot(0,0,0,j*pi/2);
   for(let f=0;f<6;f++){
    const w=radio?2-f*.31:.53,e=radio?w-.31:w,paint=radio&&f%2?white:c;
    k.beam([-w,h*f/6,w],[-e,h*(f+1)/6,e],.24,paint);
    k.beam([w,h*f/6,w],[-e,h*(f+1)/6,e],.12,paint)
   }
  }
  k.pivot();
  if(radio){
   k.cyl(0,9,0,4.2,1.65,4.2,navy).cyl(0,10,0,4.4,.36,4.4,white).cyl(0,h+1,0,.24,4,.24,white).ball(0,h+3,0,.55,.55,.55,coral)
  }else{
   k.b(-3,8,0,12,.48,.69,c).b(1.9,7.95,0,2,1.3,1.2,navy).b(-7,6,0,.09,4,.09,navy).b(-7,4,0,2,1.2,1.2,coral);
   k.beam([-9,8,0],[0,9.2,0],.084,navy)
  }
 }else{
  k.b(-1.1,.8,-1.4,3,1.5,2.5,m).b(-1.1,1.61,-1.4,3.18,.16,2.62,white);
  for(let i=0;i<2;i++){
   k.b(1.73,.47,-1.7+i*1.55,1.51,.76,1.24,0xd9e1df).cyl(1.73,.89,-1.7+i*1.55,.91,.1,.91,0x5e6e82);
   k.b(1.73,.5,-1.07+i*1.55,1.25,.51,.05,white,23)
  }
  if(type==='shop'||type==='hq'||type==='mall'){
   if(type==='mall'){
    k.b(0,.63,0,5.55,.95,2.9,0x8cb7ca,18).b(0,1.21,0,5.77,.27,3.03,0xf7896b);
   }else k.b(0,1.58,r-.37,5.92,2.76,.41,white,b.sign);
   if(type!=='mall')for(let x of [-2.1,2.1])k.beam([x,.3,r-2],[x,2.64,r-.6],.13,navy);
   if(b.sign===1||b.sign===22){
    const cat=b.sign===22;
    k.ball(0,3.73,r-1,3.33,cat?2.9:1.99,2.61,cat?cream:coral);
    if(!cat){
     k.cyl(0,4,r-1,3.37,.21,2.64,white).ball(0,4.2,r-1,3,1.1,2.19,gold);
     k.beam([0,4,r-1],[1.32,6.35,r-1],.115,navy);k.beam([.4,4,r-1],[1.75,6.15,r-1],.115,navy)
    }
    for(let x of [-1,1]){
     if(cat)k.bush(1*x,4.88,r-1,1.07,1.64,1.3,0xffa764,0,0,0,x*-.38);
     k.ball(.57*x,3.86,r+.22,.2,.31,.21,navy).ball(.83*x,3.58,r+.09,.37,.17,.29,0xff9983)
    }
    k.ball(0,3.55,r+.29,.35,.19,.17,navy)
   }
  }else{
   k.cyl(-1.72,2.71,-1.66,.069,2.45,.069,navy).b(-1.72,3.37,-1.66,1.62,.069,.069,navy);
   if(type==='flats')k.cyl(1,1.18,1.41,1.76,2.11,1.76,0xb4d2db).cyl(1,2.29,1.41,1.89,.19,1.89,white);
  }
  if(type==='shop'||type==='flats'||type==='office'){
   const x=(r-.38)*(b.front%2?1:-1);
   k.b(x,-1.58,r+.5,1.04,4.04,.5,b.accent);
   k.b(x,-1.58,r+.77,4,1,.05,white,25+b.sign%5,0,0,-pi/2)
  }
 }
 return k
}
function storey(b,i){
 return b.type==='rail'?new Kit().b(0,0,0,1.2,L,1.5,0x849caa):facade(b,i)
}
function separate(b){
 if(!b.batch)return;
 disposeGroup(b.batch);b.batch=null;
 for(let i=0;i<b.live;i++)b.parts.push(storey(b,i).put(b.root,0,L*(i+.5),0))
}
function makeBuilding(city,x,z,type,n,sign,front,alt,w=7.3){
 const root=group(city.root,x,0,z),h=n*L;
 const b={id:'b'+city.buildings.length,x,z,w,h,n,front,alt,type,sign,root,live:n,parts:[],floors:makeFloors(n),history:[],
 color:type==='office'?pick([0x9cc0da,0xc9dae1,0xf1ece2]):zoneStyle[type][1],glass:pick([17,18,19,20,21]),accent:type==='fuel'?coral:pick([coral,0x127e93,0xff9138,0xf5535a]),tilt:vec(),dead:false,integrity:1};
 // Draw an intact tower as one mesh. Only split it into physical floors on the first strike.
 const batch=new Kit();
 for(let i=0;i<n;i++){
  const kit=storey(b,i),offset=batch.p.length/3;
  for(let j=1;j<kit.p.length;j+=3)kit.p[j]+=L*(i+.5);
  batch.p.push(...kit.p);batch.c.push(...kit.c);batch.t.push(...kit.t);
  for(const j of kit.i)batch.i.push(j+offset)
 }
 b.batch=batch.put(root);
 if(type==='rail'){
  const k=new Kit().b(0,.18,0,w,.74,3.6,0xa7bac1).b(0,-.41,0,3.62,.49,3.48,cream);
  for(let l of [-1,1])k.b(0,.62,l*1.67,w,.27,.16,white).b(0,.53,l*.73,w,.14,.14,navy);
  b.cap=k.put(root,0,h,0)
 }else b.cap=roof(b).put(root,0,h,0);
 b.shade=shadow(city.root,x,z,w*1.85,type==='rail'?5:w*1.85,.19);
 city.buildings.push(b);return b
}
function propKit(type){
 const k=new Kit();
 if(type==='tree'||type==='sakura'){
  k.cyl(0,.72,0,.22,1.55,.22,0x81563a);k.cyl(0,.17,0,1,.29,1,0x73876f);
  const pink=type==='sakura';
  k.bush(0,1.9,0,1.77,2,1.83,pink?0xff8aa7:0x67bc59).bush(-.48,1.79,.29,1.35,1.22,1.31,pink?0xffbbbf:0x8ad049).bush(.5,1.61,0,1.15,1.41,1.27,pink?0xf583ac:0x3eae6e).bush(.21,2.4,-.1,1.62,1.43,1.53,pink?0xffb9c8:0xb1dd54)
 }else if(type==='signal'||type==='lamp'){
  k.cyl(0,1.86,0,.115,3.7,.115,navy).cyl(0,.47,0,.22,.92,.22,0x476077).b(.62,3.61,0,1.36,.11,.12,navy);
  if(type==='signal'){
   k.b(1.41,3.49,0,1.64,.63,.39,navy);
   for(let f=0;f<3;f++)k.ball(.93+f*.48,3.52,.21,.37,.37,.22,[0x0eff9f,0xfbb433,0xdd493f][f])
  }else k.b(1.13,3.58,0,.74,.21,.48,cream)
 }else if(type==='vend'){
  k.b(0,.83,0,1.07,1.56,.6,coral).b(0,1.07,.31,.92,.64,.06,white).b(0,.38,.34,.71,.22,.06,navy);
  for(let i=-2;i<=2;i++)k.b(i*.17,1.11,.35,.12,.29,.05,i%2?gold:0x409fac)
 }else if(type==='cone')k.cyl(0,.31,0,.27,.6,.27,coral).cyl(0,.39,0,.28,.12,.28,white).b(0,.1,0,.44,.09,.44,coral);
 else if(type==='bench')k.b(0,.56,0,1.88,.17,.69,0xb97651).b(0,.88,-.29,1.88,.57,.1,0xda9365).b(-.72,.3,0,.1,.55,.57,navy).b(.72,.3,0,.1,.55,.57,navy);
 else if(type==='stop')k.b(0,1.2,0,2.62,2.2,.18,0x5197a9).b(0,2.36,.45,2.87,.17,1.4,gold).b(0,1.22,.13,2.43,1.27,.11,white,22);
 else if(type==='container')k.b(0,.86,0,2.79,1.53,1.56,coral,23).b(0,.88,.8,1.2,.7,.09,white,11);
 return k.geo()
}
function groundKit(){
 const k=new Kit().b(0,-.16,0,122,.3,122,0x48586a);
 for(let n=0;n<2;n++){
  k.pivot(0,0,0,n*pi/2);
  for(let i=-2;i<=2;i++){
   const x=i*28;
   for(let j=-2;j<=2;j++){
    const z=j*28;
    for(let s of [-1,1]){
     for(let a=-4;a<=4;a++)k.b(x+a*.94,.014,z+s*5.02,.51,.022,1.78,0xfff7dd);
     k.b(x+s*2.3,.015,z+s*6.48,4.47,.023,.22,cream);
     if(j<2){
      k.b(x+s*4.7,.014,z+14,.115,.021,16.2,0xece8cf);
      k.b(x+s*.115,.014,z+14,.087,.022,14.7,0xffb934);
      for(let t=-2;t<=2;t++)k.b(x+2.45*s,.014,z+14+t*2.9,.095,.021,1.32,cream)
     }
    }
   }
  }
 }
 k.pivot();for(let i=-2;i<2;i++)for(let j=-2;j<2;j++){
  let x=i*28+14,z=j*28+14;
  k.b(x,.065,z,17.75,.16,17.75,0xd4c9bc);
  for(let n=0;n<4;n++){
   k.pivot(x,0,z,n*pi/2).b(0,.15,8.74,17.5,.045,.24,0xffefd9);
   for(let a=-4;a<=4;a++)k.b(a*1.95,.15,8,.033,.015,1.35,0xbfbfb9)
  }
  k.pivot()
 }
 return k
}
class City{
 constructor(root){
  this.root=group(root);this.buildings=[];this.props=[];this.rail=[];
  groundKit().put(this.root,0,0,0,false);
  for(let i=-2;i<=1;i++)for(let j=-2;j<=1;j++){
   const x=28*i+14,z=28*j+14;
   for(let a=0;a<2;a++)for(let b=0;b<2;b++){
    const [type,n,sign]=blockSpec(i,j,a,b);
    const front=b?0:2,alt=a?1:3;
    makeBuilding(this,x+(2*a-1)*3.92,z+(2*b-1)*3.92,type,n,sign,(i===0&&j===-1&&a===0&&b===1)?0:(a===0&&b===0?alt:front),alt)
   }
   for(let l=0;l<4;l++){
    let a=l*pi/2;
    for(let u=-1;u<=1;u+=2){
     this.prop(x+sin(a)*8.18+u*4.8*cos(a),z+cos(a)*8.18-u*4.8*sin(a),(i+j+l+u)%4===0?'sakura':'tree',a)
    }
    this.prop(x+sin(a)*8.29,z+cos(a)*8.29,pick(['lamp','lamp','vend','bench','stop']),a);
    this.prop(x+sin(a)*8.42+cos(a)*7.9,z+cos(a)*8.42-sin(a)*7.9,l%2?'cone':'signal',a)
   }
  }
  for(let i=-7;i<7;i++)this.rail.push(makeBuilding(this,8*i+4,-28,'rail',3,32,0,1,8));
  this.hq=this.buildings.find(b=>b.type==='hq')
 }
 prop(x,z,type,a){
  const geo=cached(type,()=>propKit(type));geo.userData.shared=true;
  const o=mesh(this.root,geo,cityMat,x,.14,z);o.rotation.y=a;
  this.props.push({o,type,x,z,dead:false})
 }
}
