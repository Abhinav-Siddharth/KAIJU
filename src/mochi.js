// Mochi's rounded volumes are lofts in local bind space. Forward is +Z.
class Mochi{
 constructor(container){
  const root=this.root=group(container), hips=this.hips=group(root,0,1.9),body=this.body=group(hips),head=this.head=group(body,0,2.85,.18);
  const green=0x15c7a7,dark=0x079982,belly=0xffe6a2,spot=0x09ab92,under=0xf7c878,pink=0xff836f;
  this.heat=new T.MeshStandardMaterial({color:0xff634c,roughness:.48});
  this.skin=new T.MeshStandardMaterial({color:green,roughness:.56});
  const skin=this.skin,heat=this.heat;
  this.back=shape(body,[[-1.3,.1,.1],[-1.16,.84,.87],[-.78,1.35,1.12],[-.3,1.54,1.37],[.21,1.58,1.43],[.81,1.44,1.29],[1.56,1.2,1.07],[2.27,.96,.89],[2.63,.49,.49],[2.7,0,0]],skin);
  shape(body,[[-1.08,0,0,.51],[-.9,.67,.4,.74],[-.38,1.08,.54,.84],[.15,1.16,.57,.91],[.74,1.01,.51,.87],[1.45,.8,.47,.66],[2.13,.71,.39,.54],[2.24,0,0,.47]],belly);
  for(let i=0;i<4;i++){
   const y=-.57+i*.46,w=[.83,1.07,1.01,.87][i],z=[1.34,1.47,1.49,1.34][i];
   cable(body,[[-w,y+.09,z-.33],[0,y,z],[w,y+.09,z-.33]],.027,under)
  }
  shape(head,[[-1.05,0,0],[-.91,1.02,1.01],[-.48,1.57,1.39],[.01,1.72,1.55],[.69,1.67,1.45],[1.15,1.4,1.23],[1.41,.94,.88],[1.54,.42,.4],[1.56,0,0]],skin,0,0,0,.8,36);
  this.jaw=group(head,0,-.51,.56);
  const jaw=this.jaw;
  shape(jaw,[[-.71,.2,.18,.54],[-.57,.94,.85,.56],[-.29,1.32,1.06,.61],[-.08,1.41,1.11,.62],[-.025,1.33,.98,.62],[0,0,0,.62]],belly);
  orb(jaw,0,.014,.77,1.33,.124,1.06,0x661f37);
  orb(jaw,0,.06,1.19,.79,.152,.58,0xff6c77);
  shape(head,[[-.51,0,0,1.16],[-.48,1.19,.88,1.18],[-.32,1.5,1.08,1.18],[.04,1.52,1.15,1.16],[.39,1.3,.92,1.15],[.51,.74,.57,1.15],[.53,0,0,1.15]],0x27d7a7,0,0,0,.75,32);
  this.throat=orb(body,0,1.94,.92,.67,.55,.26,new T.MeshStandardMaterial({color:0xff8321,emissive:0xff3300}));
  this.eyes=[];this.arms=[];this.feet=[];this.upgrades={};
  for(let key of ['fire','electric','armour','mech','sonic','reactor'])this.upgrades[key]=[];
  const add=(id,m)=>this.upgrades[id].push(m);
  add('fire',this.throat);
  for(let s of [-1,1]){
   const eye=group(head,s*1.02,.52,1.12);eye.rotation.y=s*.44;
   orb(eye,0,0,0,.477,.595,.33,white);
   orb(eye,-s*.052,-.025,.196,.354,.463,.225,0x162036);
   orb(eye,-.135,.153,.396,.112,.121,.048,0xffffff,12);
   orb(eye,.067,-.185,.398,.047,.044,.026,0x8bfff4,10);
   let brow=orb(head,s*.981,1.089,1.043,.48,.139,.193,0x087765);
   brow.rotation.y=s*.44;this.eyes.push({eye,brow,s});
   orb(head,s*.54,.372,2.021,.139,.082,.113,0x07695e,12);
   orb(head,s*1.42,-.069,1.29,.236,.139,.173,pink,14);
   for(let i=0;i<3;i++){
    orb(head,s*1.659,.08+.228*cos(i*2),.39+i*.224,.079,.091,.087,0x068b7b,10);
    orb(body,s*(1.38-i*.12),.27+.34*i,-.54,.14,.115,.119,spot,10)
   }
   shape(head,[[-.77,.025,.02,.06],[-.69,.109,.097],[-.44,.174,.165],[-.38,0,0]],white,s*.968,0,2.041,.9,12);
   shape(jaw,[[-.05,.14,.14],[.13,.11,.102],[.22,0,0]],white,s*1.231,0,1.21,.93,12);
   const horn=shape(head,[[0,.32,.33],[.34,.31,.26,-.1],[.8,.17,.19,-.38],[1.12,0,0,-.75]],new T.MeshStandardMaterial({color:0x50fafa,emissive:0x0088ff}),s*1.04,1.08,-.37);
   horn.rotation.z=-s*.43;add('electric',horn);
   for(let i=0;i<3;i++){
    let f=orb(head,s*1.42,(i-1)*.53,-.38,.79,.39,.235,i%2?gold:pink);f.rotation.z=s*(i-1)*.45;add('sonic',f)
   }
   const shoulder=group(body,s*1.46,1.35,.05),elbow=group(shoulder,0,-.99,.06),hand=group(elbow,0,-.82,.36);
   shape(shoulder,[[-1.39,0,0],[-1.18,.46,.43],[-.75,.593,.55],[-.08,.654,.657],[.31,.54,.55],[.54,.22,.22],[.57,0,0]],skin);
   shape(elbow,[[-1.04,.35,.33,.34],[-.87,.64,.59,.28],[-.36,.671,.63,.15],[0,.54,.54],[.34,.31,.33],[.44,0,0]],green);
   orb(hand,0,-.113,.13,.69,.631,.685,green);
   orb(hand,-s*.51,-.09,.451,.31,.346,.36,0x26d9a9);
   for(let j=-1;j<2;j++){
    orb(hand,j*.341,-.372,.414,.246,.346,.326,0x29d0a0);
    orb(hand,j*.341,-.632,.54,.147,.2,.166,cream,12);
    add('mech',orb(hand,j*.344,-.731,.57,.176,.477,.202,0x8798bc))
   }
   const plate=shape(shoulder,[[-.37,.764,.73],[-.15,.831,.82],[.46,.686,.639],[.62,.38,.38],[.69,0,0]],0x475776,0,.07,0,.51,16);
   add('armour',plate);add('armour',orb(shoulder,s*.77,.112,0,.1,.207,.213,gold));
   this.arms.push({s,shoulder,elbow,hand});
   const hip=group(root,s*1.013,1.76,-.05),foot=group(hip,0,-1.24,.12);
   shape(hip,[[-1.52,.52,.46,.08],[-1.35,.684,.682,.06],[-.73,.79,.75],[-.05,.88,.87],[.39,.76,.75],[.71,.42,.5],[.82,0,0]],dark);
   orb(hip,s*.145,-.19,.006,.823,.95,.897,green);
   shape(foot,[[-.51,.56,.74,.25],[-.46,.77,.99,.34],[-.24,.833,1.039,.33],[.12,.763,.96,.26],[.49,.51,.59,.08],[.61,0,0]],skin);
   for(let j=-1;j<=1;j++)orb(foot,j*.463,-.292,1.19-.11*abs(j),.219,.21,.441,cream,12);
   this.feet.push({s,hip,foot});
   cable(body,[[0,1.58,-1.104],[s*.99,1.66,-.786],[s*1.184,1.82,.03],[s*.85,1.64,.79],[0,.95,1.365]],.083,gold)
  }
  this.tag=group(body,0,.99,1.419);
  const k=new Kit().b(0,-.49,0,.89,1.01,.106,navy).b(0,-.519,.058,.802,.832,.042,white).b(0,-.2,.095,.816,.204,.035,coral).b(0,-.03,.1,.22,.23,.068,gold);
  k.ball(-.141,-.54,.09,.373,.381,.087,teal).b(.214,-.477,.106,.19,.048,.032,navy).b(.214,-.636,.106,.19,.048,.032,navy).b(0,-.821,.12,.581,.11,.026,white,23).put(this.tag);
  this.spikes=[];
  for(const [p,y,z,l,a] of [[head,1.41,-.29,.65,-.34],[head,1.22,-1.02,.82,-.78],[head,.54,-1.39,.84,-1.28],[head,-.21,-1.41,.75,-1.66],[body,1.83,-.86,.84,-1.44],[body,1.01,-1.11,1,-1.31],[body,.1,-1.27,1.09,-1.37]]){
   this.fin(p,y,z,l,a)
  }
  this.tail=[];let parent=group(hips,0,-.49,-.72);
  for(let j=0;j<10;j++){
   const r=.94-j*.085,n=max(.06,r-.077);
   let joint=group(parent,0,0,j?-.65:0);
   const part=shape(joint,[[-.86,.006,.01],[-.72,n*.86,n*.88],[-.61,n,n],[-.02,r,r],[.26,r*.83,r*.82],[.37,0,0]],j<4?dark:green,0,0,0,.95,16);
   part.rotation.x=pi/2;
   if(!(j%2))this.fin(joint,r*.86,-.42,.91-j*.073,-.56);
   this.tail.push(joint);parent=joint
  }
  const reactor=group(body,0,1.462,-1.118);
  for(let s of [-1,1]){
   for(let j=0;j<3;j++)orb(reactor,s*(.66+j*.2),-.42*j,0,.182,.35,.224,0xe839f4)
  }
  add('reactor',reactor);
  this.shadow=shadow(container,0,0,6,5);
  this.carry=group(root,0,7,1);
  this.hat=group(head,0,1.36,0);
  orb(this.hat,0,0,.3,1.76,.14,1.73,gold);
  orb(this.hat,0,.09,0,1.49,.8,1.36,gold);
  orb(this.hat,0,.21,0,.21,.8,1.47,0xffd456);
  this.goggles=group(head,0,.58,1.42);
  for(let s of [-1,1])orb(this.goggles,s*1.01,0,0,.636,.457,.195,navy).rotation.y=s*.32;
  orb(this.goggles,0,.14,.166,.62,.064,.13,navy);
 }
 fin(p,y,z,l,a){
  const m=shape(p,[[-.29,.064,.29],[-.11,.283,.61],[.18,.311,.59],[.45,.248,.479,-.1],[.86,.124,.224,-.24],[.93,.059,.124,-.261],[.956,0,0,-.25]],this.heat,0,y,z,.8,16);
  m.scale.setScalar(l);m.rotation.x=a;this.spikes.push(m)
 }
 animate(p,t,dt){
  const rest=game.phase==='ready',review=game.phase==='review',move=clamp(p.vel.length()/10),swing=sin(p.stride),wave=sin(t*3),breath=.055*wave;
  const a=p.act,kind=a?.type,u=a?clamp(a.t/a.duration):0;
  const punch=kind==='punch'?sin(pi*pow(u,.73)):0,hit=kind==='punch'?max(0,sin((u-.09)*pi*1.1))**2:0;
  const roar=kind==='roar'?sin(u*pi):sin(pi*clamp(p.cast/.8)),whip=kind==='whip'?u*u*(3-2*u):0;
  const grab=kind==='grab'?1-(1-u)**3:p.carry?1:kind==='throw'?1-u:0, toss=kind==='throw'?sin(u*pi):0;
  const airborne=p.air?clamp((p.pos.y-p.floor)*.44):0,slam=p.slam?1:0;
  const charge=p.charge,crouch=p.squish+p.wind,turn=wrap(p.goal-p.yaw);
  const root=this.root;
  if(review||rest)p.face=review?view.angle:1.27+sin(t*.81)*.104;
  else p.face=p.yaw;
  root.position.copy(p.render);root.rotation.y=p.face+whip*tau;root.scale.setScalar(p.scale);
  this.shadow.position.set(p.pos.x,.201,p.pos.z);this.shadow.scale.set(6.75*p.scale,5.64*p.scale,1);
  this.hips.position.y=1.91+breath+.106*abs(swing)*move-.64*crouch-.31*charge;
  this.hips.rotation.y=.13*move*swing;
  this.body.rotation.set(.19*move+.43*crouch+.21*hit-.29*roar-.14*grab,-.23*swing*move+(a?.side||1)*(.74*charge-.78*punch)+.31*toss,.044*wave+.08*swing*move);
  this.body.scale.y=1+breath*.32-.13*crouch+.055*roar;
  this.head.rotation.set(-.024+.074*sin(t*2.3)-.42*roar+.15*charge-.12*move,rest?-1.04+.13*sin(t*1.4):clamp(turn*.31,-.64,.64)-this.body.rotation.y*.46,rest?-.148:.071*sin(t*2));
  this.jaw.rotation.x=.21+.055*wave+.664*roar+.21*review+.092*move-.162*charge;
  for(const {eye,brow,s} of this.eyes){eye.scale.y=.995-.94*clamp((sin(t*2.13)-.981)*62);brow.rotation.z=s*(.19+charge*.48+roar*.21-.31*rest)}
  this.tag.rotation.set(-.2-.17*move*abs(swing)-.55*airborne,-.06,.17*sin(t*4)+move*.42*swing+.39*hit);
  for(const {s,hip,foot} of this.feet){
   const phase=p.stride+(s===1?0:pi),lift=max(0,sin(phase))*move;
   hip.rotation.x=-.51*cos(phase)*move+.66*airborne;
   hip.position.y=1.76+.388*lift-.15*charge-.22*crouch+.126*airborne;
   foot.rotation.x=-hip.rotation.x+.24*lift+.45*airborne;
   foot.position.y=-1.24-.136*(1-cos(hip.rotation.x))+.172*charge+.23*crouch
  }
  for(const {s,shoulder,elbow,hand} of this.arms){
   const side=s===(a?.side||p.side),attack=side?hit:0,pull=side?charge:0;
   shoulder.rotation.set(-.35+s*.64*swing*move-(a?.finisher?1.85:1.12)*attack+.91*pull-1.98*grab-1.79*slam-.48*airborne-1.24*toss,
    -s*(.15+.41*attack+.21*grab),s*(.39+.24*pull+.1*move+.64*roar+1.01*airborne+.36*whip+.08*wave+.3*review));
   shoulder.scale.y=1+1.54*attack+.77*grab;
   elbow.rotation.x=-.54-.32*pull+.525*attack-.46*roar-.43*grab;
   hand.scale.setScalar(1+.36*attack+.19*pull)
  }
  this.tail.forEach((joint,i)=>{
   joint.rotation.y=(rest?.153:.038)+.118*sin(2.8*t-i*.51)+.058*swing*move+clamp(turn*.071,-.17,.17);
   joint.rotation.x=(i===0?-.205:i<3?-.044:.069)+.032*sin(t*4-i*.49)+.032*move-.03*airborne+.052*charge
  });
  const hot=game.s.fury>0;
  this.heat.color.set(hot?0xffff61:p.mods.fire?0xff592e:0xff6250);
  this.heat.emissive.set(hot?0xff7e14:p.mods.electric?0x004bb8:p.mods.fire?0xb61300:0x3a0902);
  this.skin.emissive.set(hot?0x227d32:p.mods.reactor?0x260338:0x001609);
  for(let [key,parts] of Object.entries(this.upgrades))for(let part of parts)part.visible=!!p.mods[key];
  this.goggles.visible=career.look===1;
  this.hat.visible=career.look===2;
  this.skin.color.set(career.look===3?0x4460bb:career.look===4?0xffa31d:0x15c7a7);
  this.jaw.rotation.x+=.18*clamp(game.s.combo/30);
  this.carry.position.set(0,7.36+(p.carry?.h||1)*.42-.52*sin(pi*grab),.86+1.52*toss);
  this.carry.rotation.z=.067*wave
 }
}
