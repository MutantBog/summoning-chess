'use strict';
const assert=require('node:assert/strict');
const Duel=require('../online/duel.cjs');
let seed=20270101;
Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const fresh=()=>new Duel('chaos',['Balanced','Balanced']);
function safe(r){
 const g=r.snapshot(),s=g.s;
 for(g.s of [0,1]) assert(!r.checked(),'unsafe king');
 g.s=s;
}
(async()=>{
 const seen=new Set(),asked=new Set();
 for(let n=0;n<100;n++){
  const d=fresh(),r=d.rules,g=r.snapshot();
  const side=g.s=n%2;
  g.hand=[[],[]];g.hand[side]=['Chaos Storm'];
  await d.act(side,{type:'cast',index:0,targets:[]});
  const b=r.snapshot().b,layout=b.map(p=>p?.uid);
  b.forEach((p,i)=>{if(p)seen.add(i)});
  assert.equal(new Set(layout.filter(Boolean)).size,32);
  safe(r);
  for(let p;(p=d.response());){
   assert.equal(p.kind,'storm');
   asked.add(p.respond);
   for(const o of p.options){
    const pawn=b[o.i];
    assert.equal(pawn.s,p.respond);
    assert.equal(pawn.k,'p');
    assert(p.respond?o.i<8:o.i>=56);
    b[o.i]={...pawn,k:o.k};safe(r);b[o.i]=pawn;
   }
   const opt=p.options[Math.floor(Math.random()*p.options.length)];
   await d.act(p.respond,{type:'decision',target:opt.i,promote:opt.k});
   assert.deepEqual(r.snapshot().b.map(p=>p?.uid),layout);
  }
 }
 assert.equal(seen.size,64);assert.equal(asked.size,2);
 const d=fresh(),r=d.rules,g=r.snapshot(),b=g.b.slice();
 g.b.fill(null);g.b[60]=b[60];g.b[44]=b[4];g.b[48]=b[48];g.hand=[[],[]];
 await assert.rejects(d.act(0,{type:'move',from:60,to:52}));
 g.b[52]=g.b[44];g.b[44]=null;
 assert(r.checked());
 await assert.rejects(d.act(0,{type:'move',from:48,to:40}));
 await assert.rejects(d.act(0,{type:'move',from:60,to:52}));
 assert.equal(g.b[48].k,'p');
 console.log('PASS full board, both kings, every offered promotion, stable squares and illegal moves');
})().catch(e=>{console.error(e);process.exitCode=1});
