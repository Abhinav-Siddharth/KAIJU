// Pause and review share a compact mode switcher. All menu hit areas use HUD coordinates.
function menuCommand(key){
 if(key==='modeMenu'||key==='settings'||key==='lab'||key==='profile'){
  if(!game.paused&&game.phase!=='review')pause();
  menu=key;confirmReset=false;ui.paint(0);return true
 }
 if(key==='runLab'){menu='';pause();game.start();return true}
 if(key==='back'){menu='';confirmReset=false;ui.paint(0);return true}
 if(key==='cycle'){if(!game.paused&&game.phase==='play')cyclePower(1);return true}
 if(!menu)return false;
 if(key?.startsWith('mode-')){mode=+key.slice(5);job=selection;restart();return true}
 if(key==='job'){selection=(selection+1)%jobs.length}
 if(key==='look'){
  career.look=(career.look+1)%min(kits.length,rank()+1);
  storage.set('career2',career);game.avatar.animate(game.p,game.clock,0);view.draw(0)
 }
 if(key==='erase'){
  if(confirmReset){
   best={score:0,peak:0,chain:0,down:0,throws:0,achievements:[],grade:'–',runs:0};
   career={xp:0,medals:[0,0,0,0],look:0,endless:0};
   storage.set('records',best);storage.set('career2',career);mode=0;job=selection=0;restart();return true
  }
  confirmReset=true
 }
 if(mode===3&&menu==='lab'){
  if(key?.startsWith('dna-')){
   const id=key.slice(4);
   if(game.p.mods[id]){delete game.p.mods[id];game.p.active=powers(game.p).at(-1)}
   else game.mutate(id);
   game.p.cool=0
  }
  if(key==='size')game.size=game.size===1.5?.75:game.size===.75?1:1.5;
  if(key==='patrol')game.defence=!game.defence;
  if(key==='bus'){
   const pt=game.p.pos.clone().addScaledVector(dir(view.angle),-5);
   traffic(game.city,'bus',pt.x,pt.z,pi/2,0)
  }
  if(key==='hr'&&!game.enemies.some(e=>e.boss&&!e.dead))spawnEnemy('boss')
 }
 ui.paint(0);return true
}
function drawMenu(h,btn){
 const g=h.g;
 const title=(t,y,z=23,c=ink)=>h.text(t,0,y,z,c,'center',0,'Lilita',400);
 if(menu==='modeMenu'){
  title('Choose a new shift',-162);
  btn(-190,-130,380,45,'ARCADE    /    90 SECONDS','mode-0',mint);
  btn(-190,-67,380,45,'CONTRACT    /    40 SECONDS','mode-1');
  const [k,name,label,a,b,c]=jobs[selection];
  btn(-190,-10,380,40,name+'    >','job',paper);
  title(label+'     '+a+'  /  '+b+'  /  '+c,55,18);
  title('Best medal  •  '+(medal[career.medals[selection]]||'Training'),80,16,'#b43a22');
  btn(-190,106,184,48,'ENDLESS','mode-2',mint);
  btn(6,106,184,48,'SANDBOX','mode-3',mint);
  title('Endless drains stamina. Bring down buildings to refill.',181,15)
 }else if(menu==='lab'){
  title('Sandbox lab',-163);
  Object.keys(mutations).forEach((key,i)=>btn(i%2?6:-190,-128+floor(i/2)*55,184,41,mutations[key][1],'dna-'+key,game.p.mods[key]?mint:paper));
  btn(-190,43,184,43,'Size  '+(game.size||1)+'×','size');
  btn(6,43,184,43,game.defence?'Patrols on':'Patrols off','patrol');
  btn(-190,100,184,43,'Add bus','bus',mint);btn(6,100,184,43,game.enemies.some(e=>e.boss&&!e.dead)?'Boss active':'Add boss','hr',mint);
  title('Combine powers here, then cycle them in play.',175,17)
 }else{
  title(ranks[rank()],-162);
  title(career.xp+' XP   /   '+(rank()===7?'MAX RANK':400-career.xp%400+' to next rank'),-127,19,'#a33726');
  btn(-190,-95,380,44,'Outfit    /    '+kits[career.look]+'    >','look',mint);
  title(min(rank()+1,kits.length)+' of 5 styles unlocked by promotion',-23,17);
  title(best.runs+' arcade shifts   •   '+best.achievements.length+' awards',13,20);
  title('Longest survival    '+career.endless+'s',44,18);
  title('Best combo  ×'+best.peak+'    /    Best chain  ×'+best.chain,72,18);
  btn(-190,111,380,43,confirmReset?'Confirm erase and restart':'Reset career and scores','erase',confirmReset?orange:paper);
  title('Progress is saved locally on this device.',181,16)
 }
 btn(-190,208,380,51,menu==='lab'?'PLAY':'BACK',menu==='lab'?'runLab':'back',paper)
}
function guidance(h){
 const {W,H,small,g,scale}=h,p=game.p;
 if(game.phase==='play'&&(p.carry||p.charge>.12)){
  const pts=preview().map(v=>view.project(v).map(n=>n/scale));
  const col=p.carry?mint:yellow;
  for(const [x,y] of pts)dot(g,x,y,5,col,ink,2);
  const [x,y]=pts.at(-1);
  dot(g,x,y,12,'transparent',ink,5);dot(g,x,y,11,'transparent',col,3);
 }
 const boss=game.enemies.find(e=>e.boss&&!e.dead);
 if(boss){
  const x=small?W/2:W-189,y=small?262:136;
  box(g,x-112,y-18,224,44,11,ink,paper,2);
  h.text(boss.shield>game.time?'H.R.-9000    /    SHIELD':'H.R.-9000',x,y-3,17,paper);
  box(g,x-98,y+10,196,7,4,'#495677');box(g,x-98,y+10,max(1,196*boss.hp/18),7,4,boss.shield>game.time?mint:orange)
 }
 if(mode===3){
  const x=small?W-62:W-69,y=small?178:game.enemies.some(e=>e.boss&&!e.dead)?191:137;
  box(g,x-44,y-19,88,38,10,mint,ink,3);h.text('LAB',x,y,21,ink);h.zone(x-44,y-19,88,38,'lab')
 }
 if(game.phase==='ready'&&!small){
  box(g,24,127,164,33,10,ink,paper,2);h.text(modes[mode].toUpperCase()+'    /    MODES',106,144,16,mint);
  h.zone(24,124,164,42,'modeMenu')
 }
}
// Short, projected impact marks stay readable at reduced rendering resolution.
function drawImpacts(h){
 const {g,W,H,scale}=h;
 if(!prefs.fx)return;
 const heat=game.s.fury>0;
 if(heat||game.p.run>.86||game.p.charge>.8){
  const f=heat?.35:.18;
  const shade=g.createRadialGradient(W*.5,H*.54,H*.34,W*.5,H*.54,max(W,H)*.58);
  shade.addColorStop(0,'rgba(255,197,28,0)');shade.addColorStop(1,'rgba(255,117,29,'+f+')');g.fillStyle=shade;g.fillRect(0,0,W,H);
  g.save();g.translate(W*.5,H*.5);g.scale(W,H);
  for(let i=0;i<52;i++){
   const a=i*2.4,r=.5/max(abs(sin(a)),abs(cos(a))),l=.018+.077*(.5+.5*sin(i*17+game.clock*19));
   g.save();g.rotate(a);poly(g,[r,.002,r-l,0,r,-.002],'rgba(255,252,195,.46)',ink,0);g.restore()
  }
  g.restore()
 }
 for(const q of fx.marks){
  const age=(game.time-q.t)/.38;if(age>=1)continue;
  const [x,y]=view.project(q.at);g.save();g.translate(x/scale,y/scale);
  const r=(h.small?54:87)*q.k*(.6+age*.83);g.globalAlpha=(1-age)**1.2;
  for(let i=0;i<11;i++){
   const a=i*tau/11+q.t;g.save();g.rotate(a);
   const m=r*(.84+.28*sin(i*2.7+age));
   poly(g,[m*.46,-4,m*1.16,0,m*.46,4,m*.59,0],i%2?yellow:paper,'#ff7324',1.5);g.restore()
  }
  g.restore()
 }

}
