const assert=require('node:assert/strict'),test=require('node:test');
const {weaken,makeFloors,ledger,credit,tune,grade}=require('../src/rules.js');
test('load transfers to adjacent columns on the floor that was struck',()=>{
 const f=makeFloors(3);assert.ok(!weaken(f,1,3,-1,.45).fail);assert.equal(f[0].support,1);
 assert.ok(f[1].pillars[2]<f[1].pillars[0]);assert.ok(weaken(f,1,3,-1,1.4).fail)
});
test('maximum charge breaks support faster than a jab',()=>{
 const a=weaken(makeFloors(1),0,1,0,.68),b=weaken(makeFloors(1),0,1,0,1.9);
 assert.ok(a.support>b.support);assert.ok(b.fail);
});
test('repeated contact in one chain cannot duplicate rewards',()=>{
 const s=ledger(),ch={keys:new Set()};credit(s,1,ch,'a',100,1);credit(s,1,ch,'a',100,1);
 assert.equal(s.cash,100);assert.equal(s.combo,1);credit(s,1,ch,'b',100,3);assert.equal(s.cash,210);assert.equal(s.chain,2)
});
test('chain and energy caps hold',()=>{
 const s=ledger(),ch={keys:new Set()};for(let i=0;i<500;i++)credit(s,1,ch,String(i),5,10);
 assert.equal(s.energy,tune.rampage);assert.equal(s.chain,125)
});
test('Rampage doubles pay and cannot refill itself',()=>{
 const s=ledger();s.fury=3;credit(s,1,{keys:new Set()},'a',100,9);assert.equal(s.cash,200);assert.equal(s.energy,0);assert.equal(grade(s),'D')
});
