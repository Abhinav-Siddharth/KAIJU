class Hud{
 constructor(){
  this.el=el('hud');this.g=this.el.getContext('2d');this.zones=[];this.resize();
  addEventListener('resize',()=>this.resize())
 }
 resize(){
  this.small=innerWidth<innerHeight*.95;
  this.touch=this.small||input.mobile;
  const dpr=min(2,devicePixelRatio);
  this.el.width=Math.round(innerWidth*dpr);this.el.height=Math.round(innerHeight*dpr);
  this.scale=this.small?innerWidth/480:min(1.54,innerWidth/1280,innerHeight/600);
  this.W=innerWidth/this.scale;this.H=innerHeight/this.scale;
  this.g.setTransform(dpr*this.scale,0,0,dpr*this.scale,0,0)
 }
 text(str,x,y,size,c=paper,align='center',outline=0,font='Lilita',width=2000){
  const g=this.g;g.font=size+'px '+font+', Money, sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;
  if(outline){g.strokeStyle=ink;g.lineWidth=outline;g.strokeText(str,x,y,width)}
  g.fillText(str,x,y,width)
 }
 reset(){this.banner=null;this.tip=null;this.zones=[];this.paint(0)}
 pop(title,life=1.3,priority=0){
  if(!this.banner||this.banner.priority<=priority||this.banner.life<.37)this.banner={title,life,priority,max:life}
 }
 hint(text,life=2){this.tip={text,life}}
 zone(x,y,w,h,action){this.zones.push({x,y,w,h,action})}
 pick(x,y){return this.zones.find(r=>x/this.scale>=r.x&&x/this.scale<=r.x+r.w&&y/this.scale>=r.y&&y/this.scale<=r.y+r.h)?.action}
 plate(x,y,w,h,r=13,fill=ink,skew=-.08,border=3){
  const g=this.g;g.save();g.translate(x,y);g.transform(1,0,skew,1,0,0);
  box(g,0,4,w,h,r,'#0c1a36a8',ink,border+1);
  box(g,0,0,w,h,r,fill,paper,border);
  g.restore()
 }
 heads(){
  const {g,W,small}=this,s=game.s,p=game.p,time=max(0,Math.ceil(game.limit-game.time)),urgent=time<=10;
  g.save();
  if(small)g.scale(.7,.7);
  this.plate(51,23,243,70);
  box(g,73,89,192,26,9,'#14213b');
  icon(g,'mochi',59,60,89);
  this.text('PROPERTY DAMAGE',111,41,16,yellow,'left',0,'Barlow');
  this.text(cash(game.display),108,69,36,paper,'left',0,'Lilita',167);
  icon(g,'cup',106,101,18,yellow);this.text('BEST  '+cash(best.score),122,102,15,paper,'left',0,'Barlow',129);
  g.restore();
  g.save();g.translate(small?W-115:W/2,0);if(small)g.scale(.72,.72);
  this.plate(-85,19,170,61,16,urgent?'#ae2832':ink,0,3.5);icon(g,'timer',-55,47,40);
  const clock=mode===3?'FREE':mode===2?Math.ceil(game.life)+'%':'0'+floor(time/60)+':'+String(time%60).padStart(2,'0');
  this.text(clock,20,48,42,urgent?yellow:paper,'center',0,'Lilita',106);
  box(g,-57,74,114,5,3,'#394664');if(time)box(g,-57,74,114*(mode===2?game.life/100:mode===3?1:clamp((game.limit-game.time)/game.limit)),5,3,urgent?yellow:orange);
  g.restore();
  let [key,total,label]=tasks[game.task%tasks.length],done=game.taskProgress();
  if(mode===1){key=jobs[job][0];total=jobs[job][5];label=jobs[job][2];done=min(total,s[key])}
  if(mode===3){label='Open the lab for powers';done=Object.keys(p.mods).length;total=6}
  g.save();g.translate(small?W/2-138:W-336,small?93:23);if(small)g.scale(.83,.79);
  this.plate(0,0,256,70,12,ink,-.07,3);
  icon(g,'clip',23,23,32);
  this.text(mode===1?jobs[job][1]:mode===3?'SANDBOX':mode===2?'DISTRICT '+game.district:'SHIFT TASK',48,18,16,yellow,'left',0,'Barlow');
  this.text(done+' / '+total,237,18,18,mint,'right');
  this.text(label,16,43,21,paper,'left',0,'Lilita',219);
  box(g,15,57,218,5,3,'#485574');if(done)box(g,15,57,218*done/total,5,3,mint);
  g.restore();
  for(let i=0;i<(small?1:2);i++){
   const x=W-(small?30:40),y=(small?34:38)+47*i;
   dot(g,x,y+3,20,ink);dot(g,x,y,20,ink,paper,2.5);icon(g,i?(prefs.sound?'sound':'mute'):'pause',x,y,37);
   this.zone(x-23,y-23,46,46,i?'mute':'pause')
  }
  if(s.combo>=3&&game.phase!=='ready'){
   const x=small?81:115,y=small?178:164;
   g.save();g.translate(x,y);g.rotate(-.07);
   this.text('×'+s.combo,0,0,small?38:53,yellow,'center',8);
   this.text(s.combo>=25?'MAYHEM!':'COMBO',0,small?29:37,20,paper,'center',5);
   box(g,-42,small?44:54,84,7,4,ink);const timeLeft=clamp((s.expiry-game.time)/tune.combo);
   if(timeLeft>0)box(g,-40,small?46:56,80*timeLeft,3,2,orange);
   g.restore()
  }
 }
 meter(){
  const {g,W,H,small}=this,s=game.s,p=game.p,active=s.fury>0,charge=p.charge>.07;
  const y=small?H-46:H-49;
  g.save();g.translate(W/2,y);if(small)g.scale(.79,.79);
  const rate=active?s.fury/7:s.energy/tune.rampage;
  this.plate(-143,-11,292,34,10,ink,-.11,2.5);
  const grad=g.createLinearGradient(-128,0,132,0);grad.addColorStop(0,'#ffc71f');grad.addColorStop(1,orange);
  g.save();g.transform(1,0,-.13,1,0,0);
  for(let i=0;i<12;i++){
   const x=-119+i*21.61;box(g,x,-4,19.4,20,3,'#3d4d69');
   const f=clamp(rate*12-i);if(f)box(g,x,-4,19.4*f,20,2,active?yellow:grad)
  }
  g.restore();dot(g,-139,5,26,orange,paper,3);icon(g,'bolt',-138,4,48,yellow);
  this.text(active?'RAMPAGE  ×2':'RAMPAGE',1,-22,22,active?yellow:paper,'center',5);
  if(charge){
   this.text(p.charge>=1?'FULL POWER!':'CHARGING',0,-75,22,yellow,'center',5);
   box(g,-74,-62,148,12,6,ink);box(g,-71,-59,p.charge*142,6,3,yellow)
  }else{
   if(p.active){
    const keys=powers(p),label=abilityName(p.active).toUpperCase();
    box(g,-134,-79,268,34,9,ink,paper,2);
    const color=p.cool>0?paper:combos[p.active]?yellow:mint;
    this.text((this.touch?'USE':'E')+'   '+label+(p.cool>0?'   '+p.cool.toFixed(1)+'s':''),keys.length>1?-21:0,-61,18,color,'center',0,'Barlow',205);
    const k=small?.79:1;
    this.zone(W/2-134*k,y-83*k,(keys.length>1?217:268)*k,41*k,'power');
    if(keys.length>1){this.text('›',108,-62,34,paper);this.zone(W/2+83*k,y-83*k,55*k,41*k,'cycle')}
   }
  }
  g.restore()
 }
 controls(){
  const {g,W,H,touch,small}=this,p=game.p;
  if(!touch){
   const key=(x,w,k,action)=>{
    const y=H-45;box(g,x,y-16,w,33,7,ink,ink,3);box(g,x,y-18,w,31,6,paper,ink,2);
    this.text(k,x+w/2,y-2,19,ink,'center',0,'Barlow');
    this.text(action,x+w+9,y,18,paper,'left',4,'Barlow')
   };
   key(26,62,'WASD','MOVE');key(165,61,'SHIFT','SPRINT');
   key(320,32,'Q',p.whip>0?p.whip.toFixed(1)+'s':'TAIL');
   key(W-385,54,'RMB',p.carry?'THROW':'GRAB');key(W-257,63,'SPACE',p.air?'SLAM':'JUMP');
   key(W-123,32,'F',p.roar>0?Math.ceil(p.roar)+'s':'ROAR')
  }else{
   let x=small?86:126,y=H-(small?179:121),r=small?68:87;
   this.joy={x,y,r};dot(g,x,y,r,'#14213b68','#fff9e799',3);dot(g,x+(input.joy?.x||0)*r*.66,y+(input.joy?.z||0)*r*.66,r*.39,'#fff9e7d9',ink,3);
   this.zone(x-r-18,y-r-18,r*2+36,r*2+36,'joy');
   const btn=(id,text,x,y,r,c)=>{
    dot(g,x,y+5,r,ink);dot(g,x,y,r,c,paper,3);
    if(id==='punch')icon(g,'fist',x,y,1.42*r);
    else this.text(text,x,y,small?16:21,ink,'center',0,'Lilita',r*1.68);
    this.zone(x-r,y-r,r*2,r*2,id)
   };
   x=W-(small?71:97);y=H-(small?160:112);let u=small?1:1.25;
   btn('punch','',x,y,46*u,orange);btn('jump',p.air?'SLAM':'JUMP',x-91*u,y+18,33*u,yellow);
   btn('grab',p.carry?'THROW':'GRAB',x-68*u,y-65*u,32*u,mint);
   btn('roar',p.roar>0?Math.ceil(p.roar)+'s':'ROAR',x+16*u,y-95*u,30*u,paper);
   btn('whip',p.whip>0?Math.ceil(p.whip)+'s':'TAIL',x-145*u,y-53*u,29*u,paper)
  }
 }
 context(dt){
  const {g,W,H,small}=this,p=game.p,s=game.s;
  const tag=(game.phase==='ready'&&!s.hits&&!s.cash&&!p.active&&game.time<2.4&&!p.act&&!p.carry&&!p.air&&!input.down&&!game.target.dead);
  if(tag){
   const b=game.target,[x,y]=view.project(vec(b.x-1,b.h+1.29,b.z+1.1));
   g.save();g.translate(clamp(x/this.scale,130,W-133),clamp(y/this.scale+(small?17:0),small?198:131,H*.42)+sin(game.clock*4)*4);
   g.rotate(-.045);if(small)g.scale(.82,.82);
   poly(g,[-14,17,14,17,0,40],yellow,ink,5);box(g,-106,-24,219,50,13,yellow,ink,5);
   icon(g,'fist',-88,-4,56,paper);
   this.text(this.touch?'TAP TO PUNCH':'CLICK TO PUNCH',18,1,23,ink,'center',0,'Lilita',173);
   g.restore()
  }else if(!p.carry&&!input.down&&!p.act&&!p.air&&!this.touch){
   const v=pickup();if(v){
    const [x,y]=view.project((v.pos||v.o.position).clone().add(vec(0,(v.h||2)*.6+.44,0)));
    if(y/this.scale>138&&y/this.scale<H-111&&abs(x/this.scale-W*.5)>83){
     box(g,x/this.scale-24,y/this.scale-15,48,30,8,ink,mint,2);
     this.text('RMB',x/this.scale,y/this.scale+1,16,mint)
    }
   }
  }
  const hint=input.down?'':game.time<5?'Hold punch to charge':game.time<9?'Jump twice to ground slam':game.time<13?'Q swings your tail':game.time<17?'Z / C rotate the camera':game.time<21?'Wheel or X cycles powers':'';
  if(this.tip&&(this.tip.life-=dt)<=0)this.tip=null;
  if(this.banner&&(this.banner.life-=dt)<=0)this.banner=null;
  if(this.banner||game.phase==='settle'){
   const b=this.banner;g.save();g.translate(W/2,small?215:130);g.rotate(-.042);
   this.text(game.phase==='settle'?'SHIFT OVER!':b.title,0,0,small?23:32,yellow,'center',7,'Lilita',small?308:510);
   g.restore()
  }else if(this.tip||p.carry||!this.touch&&!tag&&hint&&game.phase==='play'){
   const label=this.tip?.text||(p.carry?(this.touch?'Tap THROW or punch to swing':p.carry.type.toUpperCase()+'   /   Right click to throw   •   Punch to swing   •   Estimated arc'):hint);
   g.font='19px Barlow';const w=min(W-12,g.measureText(label).width+34);
   const y=small?184:120;box(g,W/2-w/2,y-17,w,34,17,'#14213be6');this.text(label,W/2,y,19,paper,'center',0,'Barlow',W-38)
  }
 }
 results(){this.banner=null;this.tip=null}
 overlay(){
  const {g,W,H,small}=this,review=game.phase==='review',s=game.s;
  g.fillStyle=review?'#10204349':'#07132899';g.fillRect(0,0,W,H);
  const k=min(1,(H-32)/586,(W-25)/474),cx=small||!review?W/2:W*.708,cy=H/2;
  g.save();g.translate(cx,cy);g.scale(k,k);
  box(g,-229,-279,458,572,24,ink);box(g,-229,-286,458,572,24,paper,ink,5);
  this.text('TOTALLY RESPONSIBLE DEMOLITION LTD.',0,-252,18,ink,'center',0,'Barlow');
  this.text(review&&!menu?'PERFORMANCE REVIEW':'KAIJU INTERN',0,-206,review?36:49,ink);
  const btn=(x,y,w,h,text,id,c=yellow)=>{
   box(g,x,y+4,w,h,12,ink);box(g,x,y,w,h,12,c,ink,3);this.text(text,x+w/2,y+h/2,22,ink);
   this.zone(cx+x*k,cy+y*k,w*k,h*k,id)
  };
  if(menu){drawMenu(this,btn)}
  else if(review){
   this.text(ranks[rank()].toUpperCase()+'    +'+game.xp+' XP',0,-168,18,'#52627c','center',0,'Barlow',400);
   box(g,-195,-145,390,77,12,ink);
   this.text(game.record?'NEW PERSONAL BEST':'PROPERTY DAMAGE',-177,-126,16,yellow,'left',0,'Barlow');
   this.text(cash(s.cash),-177,-96,32,paper,'left',0,'Lilita',276);
   this.text(grade(s),146,-105,46,yellow);
   const rows=[['Buildings down',s.down],['Vehicles thrown',s.throws],['Best combo  /  chain',s.peak+'  /  '+s.chain],['Mutations acquired',Object.keys(game.p.mods).length],['Company HQ',s.hq?'Demolished':'Still standing']];
   rows.forEach(([t,v],i)=>{this.text(t,-185,-41+29*i,21,ink,'left',0,'Barlow');this.text(String(v),185,-41+29*i,20,ink,'right')});
   const line=s.hq?'“We’ll discuss your raise over a video call.”':s.boss?'“You demolished middle management.”':s.down>12?'“Your references are all rubble.”':s.throws>4?'“People asked for more frequent buses.”':'“We’ll put that down as training.”';
   this.text(line,0,112,19,'#4e596e','center',0,'Barlow',405);
   this.text(mode===1?jobs[job][1]+'  /  '+medal[game.medal]:mode===2?'SURVIVED '+floor(game.time-game.settle)+'s':game.promoted?'PROMOTED!':s.hq?'REMOTE WORK APPROVED':s.down>=12?'PROMOTED TO SENIOR LIABILITY':'PROBATION EXTENDED',0,150,21,'#c33928','center',0,'Lilita',402);
   this.text(game.newAwards[0]||'BEST  '+cash(best.score),0,177,16,ink,'center',0,'Barlow');
   btn(-198,202,208,54,'ONE MORE SHIFT','restart');btn(21,202,88,54,'MODES','modeMenu',mint);btn(120,202,78,54,'ME','profile',paper)
  }else{
   this.text('YOUR FIRST DAY DESTROYING CIVILISATION.',0,-164,19,'#be3826','center',0,'Barlow');
   const rows=[['WASD  /  SHIFT','Move   /   sprint smash'],['CLICK  /  J','Punch   •   Hold to charge'],['RIGHT CLICK  /  K','Grab   /   aim and throw'],['SPACE  /  TWICE','Jump   /   slam'],['Q   /   F','Tail whip   /   roar'],['E   /   WHEEL OR X','Use power   /   cycle'],['Z C   /   M   /   R','Camera   /   sound   /   restart']];
   rows.forEach(([key,v],i)=>{this.text(key,-190,-121+i*28,18,ink,'left',0,'Barlow');this.text(v,190,-121+i*28,19,ink,'right',0,'Barlow')});
   btn(-191,72,236,36,'Graphics • '+prefs.quality,'quality',mint);btn(56,72,135,36,prefs.sound?'Sound on':'Sound off','mute');
   btn(-191,117,184,36,prefs.shake?'Shake on':'Shake off','shake',paper);btn(7,117,184,36,prefs.fx?'Full effects':'Reduced FX','effects',paper);
   btn(-191,162,184,36,'MODES','modeMenu',mint);btn(7,162,184,36,mode===3?'LAB':'CAREER',mode===3?'lab':'profile',mint);
   btn(-191,212,146,47,'RESTART','restart',orange);btn(-31,212,222,47,'RESUME','pause')
  }
  g.restore()
 }
 paint(dt){
  const {g,W,H}=this;g.clearRect(0,0,W,H);g.lineJoin='round';g.lineCap='round';this.zones.length=0;
  if(game.paused||game.phase==='review'){this.overlay();return}
  drawImpacts(this);guidance(this);this.heads();this.meter();this.controls();this.context(dt)
 }
}
