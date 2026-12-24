'use strict';
const assert=require('node:assert/strict'),server=require('../online/server.cjs'),Duel=require('../online/duel.cjs');
async function main(){
 const app=server();await new Promise(ok=>app.listen(0,'127.0.0.1',ok));
 try{
 const base='http://127.0.0.1:'+app.address().port+'/';
 const call=async(a,seat='',status=200)=>{
  const res=await fetch(base+'duel',{method:'POST',headers:{'Content-Type':'application/json','X-Seat':seat},body:JSON.stringify(a)});
  const data=await res.json();assert.equal(res.status,status,JSON.stringify(data).slice(0,90));return data
 };
 assert.equal((await fetch(base+'online/server.cjs')).status,404);
 for(const mode of ['arcane','chaos']){
  const {code,seat:w}=await call({type:'create',mode,theme:'Spatial'});
  assert.equal((await call({type:'poll',code},w)).state,null);
  const {seat:b}=await call({type:'join',code,theme:'Temporal'});
  assert.notEqual(w,b);
  await call({type:'join',code},'',409);await call({type:'poll',code},'invalid',403);
  let v=await call({type:'poll',code},w);
  assert.equal(v.state.active,0);assert.equal(v.state.hand.length,mode==='arcane'?4:6);
  assert.equal(v.state.moves.length,20);assert(!JSON.stringify(v).includes(b));
  const mv={type:'move',from:52,to:36,code,rev:v.rev};
  await call(mv,b,400);await call({...mv,to:4},w,400);
  v=await call(mv,w);await call(mv,w,409);
  assert.deepEqual((await call({type:'poll',code},w)),v);
  v=await call({type:'end',code,rev:v.rev},w);
  const black=await call({type:'poll',code},b);
  assert.equal(black.state.active,1);assert.equal(black.state.board[36].p,'P');assert.equal(black.state.board[36].c,2);
  assert(!v.state.moves.length);assert.equal(black.state.hand.length,mode==='arcane'?4:6);
  v=await call({code,type:'move',from:12,to:28,rev:v.rev},b);
  v=await call({code,type:'end',rev:v.rev},b);
  assert.equal((await call({type:'poll',code},w)).state.board[28].p,'p');
  v=await call({type:'resign',code,rev:v.rev},w);
  assert.match(v.state.result,/Black wins/);
  console.log('PASS',mode,'HTTP seats, invalid credentials, out of turn, stale move, reconnect, two turns, resignation');
  const duel=new Duel(mode,['Balanced','Temporal']),r=duel.rules;
  r.hand(0).splice(0,99,'Stasis','Counterspell');r.hand(1).splice(0,99,'Counterspell','Haste');
  assert(!JSON.stringify(duel.view(0)).includes('Haste'));
  assert(!JSON.stringify(duel.view(1)).includes('Stasis'));
  assert((await duel.act(0,{type:'targets',index:0,targets:[]})).targets.includes(8));
  await duel.act(0,{type:'cast',index:0,targets:[8]});
  assert(duel.view(1).pending.respond);await assert.rejects(duel.act(0,{type:'pass'}));
  await duel.act(1,{type:'counter'});await duel.act(0,{type:'counter'});
  assert(duel.view(0).board[8].f);assert(!duel.view(0).pending);
  assert.equal(r.discard(0).length,2);assert.equal(r.discard(1).length,1);
  console.log('PASS',mode,'private hands, targeted spell and counter chain')
 }
 for(const [k,t] of [['Ward',[48]],['The Mist',[]],['Portal',[23,27]],['Arcane Insight',[]]]){
  const d=new Duel('chaos',['Spatial','Arcane']);d.rules.hand(0).splice(0,99,k);d.rules.hand(1).splice(0);
  await d.act(0,{type:'cast',index:0,targets:t});
  if(k==='Ward')assert(!JSON.stringify(d.view(1)).includes('Ward'));
  if(k==='The Mist')assert.deepEqual(d.view(1).board[60],{fog:true});
  if(k==='Arcane Insight')assert.equal(d.view(0).hand.length,2)
 }
 console.log('PASS concealed spell, Mist privacy, portal, draw two');
 }finally{app.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
