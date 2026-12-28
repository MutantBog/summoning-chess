'use strict';
const assert=require('node:assert/strict'),Duel=require('../online/duel.cjs');
const fresh=()=>new Duel('chaos',['Balanced','Balanced']);
(async()=>{
 // Slow maps the current visible waiting count to the user's specified values.
 for(const [prior,expected] of [[0,2],[1,3],[2,4],[3,4]]){
  const d=fresh(),r=d.rules,g=r.snapshot();g.b[8].c=prior;
  const after=r.trial('Slow',[8]);assert(after,'Slow target should be legal at '+prior);
  assert.equal(after.b[8].c,expected);assert.equal(after.b[8].slowImmune,true)
 }
 {
  const d=fresh(),r=d.rules,g=r.snapshot();g.b[8].c=4;
  assert.equal(r.trial('Slow',[8]),null,'Slow cannot add waiting time beyond four');
  g.b[8].c=0;g.b[8].w=1;
  const blocked=r.trial('Slow',[8]);assert(blocked);assert.equal(blocked.b[8].c,0);assert.equal(blocked.b[8].slowImmune,undefined,'a warded Slow does not apply the Haste lock')
 }
 {
  const d=fresh(),r=d.rules,g=r.snapshot();g.hand[0]=['Slow'];g.hand[1]=[];
  g.b[1].c=1; // Black knight is eligible for the immediate granted Haste.
  await d.act(0,{type:'cast',index:0,targets:[8]});
  assert.equal(d.pending.kind,'slow-haste');assert.deepEqual(d.pending.targets,[1]);
  assert.equal(d.view(1).pending.respond,true);assert.equal(r.board(1)[8].slowImmune,true);
  await assert.rejects(d.act(0,{type:'haste',target:1}),/Wait for/);
  await assert.rejects(d.act(1,{type:'haste',target:8}),/highlighted/);
  await d.act(1,{type:'haste',target:1});
  assert.equal(d.pending,null);assert.equal(r.board(1)[1].c,0);assert.equal(r.board(1)[1].slowImmune,false);
  assert.equal(r.board(1)[8].c,2);assert.equal(r.board(1)[8].slowImmune,true);
  assert.deepEqual(r.discard(1),['Haste']);assert.equal(r.used(),true,'granted Haste does not spend the responder’s turn spell');
 }
 {
  const d=fresh(),r=d.rules,g=r.snapshot();g.hand[0]=['Slow'];g.hand[1]=['Counterspell'];
  await d.act(0,{type:'cast',index:0,targets:[8]});assert.equal(d.pending.publicName,'Slow');
  await d.act(1,{type:'counter'});assert.equal(d.pending,null);
  assert.equal(r.board(1)[8].c,0);assert.equal(r.board(1)[8].slowImmune,false);
  assert(!r.hand(1).includes('Haste'),'a countered Slow grants no Haste')
 }
 {
  const d=fresh(),r=d.rules,g=r.snapshot();g.hand[0]=['Slow'];g.hand[1]=Array(8).fill('Dispel');
  await d.act(0,{type:'cast',index:0,targets:[8]});
  assert.equal(d.pending,null);assert.equal(r.hand(1).length,9);assert.equal(r.hand(1).at(-1),'Haste');
  g.moved=true;g.b[12].c=1;g.b[12].s=0;
  assert.equal(r.hand(1).length,9);assert.equal(d.view(1).over,0);
  assert.equal(r.hand(1).filter(k=>!r.locked(k)).length,9,'stored Haste is included in the hand count');
  assert.equal(r.limit,8)
 }
 {
  const d=fresh(),r=d.rules,g=r.snapshot();g.hand[0]=['Slow'];g.hand[1]=[];g.b[1].c=1;
  await d.act(0,{type:'cast',index:0,targets:[8]});
  await d.act(1,{type:'pass'});assert.equal(d.pending,null);assert.deepEqual(r.hand(1),['Haste']);assert.deepEqual(r.discard(1),[])
 }
 {
  const d=fresh(),r=d.rules,g=r.snapshot();g.b[8].c=0;
  const after=r.trial('Slow',[8]);g.b=after.b;
  assert.equal(r.board(1)[8].c,2);
  g.moved=true;r.end();assert.equal(r.board(1)[8].c,1);assert.equal(r.board(1)[8].slowImmune,true);
  g.moved=true;r.end();g.moved=true;r.end();assert.equal(r.board(1)[8].c,0);assert.equal(r.board(1)[8].slowImmune,false,'Slow immunity expires when the piece becomes active')
 }
 console.log('PASS Slow count mapping, capped targets, ward blocking, immediate Haste choice/decline, counter cancellation, hand-limit fallback and immunity expiry')
})().catch(e=>{console.error(e);process.exitCode=1});
