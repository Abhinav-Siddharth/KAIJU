// World units are roughly two metres. All time in seconds.
const tune = {
  speed:10.2,sprint:16.5,accel:13,jump:23,gravity:33,reach:8.7,impact:1,charge:.73,
  blast:12, support:.40, lifetime:4.6, bodies:76, contacts:30, particles:620,
  fov:49, distance:19, height:13, evolve:1, resistance:1, combo:3.1,rampage:213,
  duration:90, endGrace:1.6, dt:1/60, bound:54
};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const mix=(a,b,k)=>a+(b-a)*k;
function makeFloors(n){
  return Array.from({length:n},()=>({walls:[1,1,1,1],pillars:[1,1,1,1],support:1}));
}
// Corners are clockwise in local XZ. Loads weaken adjacent columns on either side of the breach.
function weaken(floors,i,x,z,power){
  const f=floors[i], face=Math.abs(x)>Math.abs(z)?(x>0?1:3):(z>0?0:2);
  const corner=z>0?(x>0?1:0):(x>0?2:3);
  const old=f.walls[face];
  f.walls[face]=clamp(old-power*1.4);
  f.pillars=f.pillars.map((hp,j)=>clamp(hp-power*(j===corner?1.24:j===face||j===(face+1)%4?.91:.38)));
  f.support=f.pillars.reduce((s,v)=>s+v,0)*.25;
  return {face,broken:old>0&&!f.walls[face],support:f.support,fail:f.support<tune.support};
}
function ledger(){
  return {slamDown:0, hybrids:0,cash:0, combo:0, peak:0, chain:0, throws:0, down:0, traffic:0, slam:0, offices:0, domino:0, boss:0, hq:false, energy:0, fury:0, expiry:0, completed:0, hits:0};
}
function credit(s,now,chain,key,base,energy=0){
  if(chain.keys.has(key)||chain.keys.size>=125)return 0;
  chain.keys.add(key);
  if(now>s.expiry)s.combo=Math.max(0,s.combo-Math.ceil((now-s.expiry)*4));
  s.expiry=now+tune.combo;
  s.combo++; s.peak=Math.max(s.combo,s.peak);s.chain=Math.max(s.chain,chain.keys.size);
  const rate=(1+Math.min(4,Math.floor((s.combo-1)/4)*.25))*(s.fury>0?2:1);
  const value=Math.round(base*rate*(1+.1*Math.min(14,chain.keys.size-1)));
  s.cash+=value;
  if(s.fury<=0)s.energy=Math.min(tune.rampage,s.energy+energy);
  return value;
}
const grade=s=>s.cash>=19e8?'S+':s.cash>=12e8?'S':s.cash>=6e8?'A':s.cash>=2e8?'B':s.cash>=35e6?'C':'D';
if(typeof module!=='undefined') module.exports={weaken,makeFloors,ledger,credit,tune,grade};
