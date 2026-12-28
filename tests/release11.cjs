const assert=require('node:assert/strict'),Duel=require('../online/duel.cjs'),Room=require('../online/room.cjs');
const fresh=()=>new Duel('chaos',['Balanced','Balanced']);
const move=(from,to)=>({type:'move',from,to});
(async()=>{
 for(const mode of ['arcane','chaos']){
  const d=new Duel(mode,['Balanced','Balanced']);
  await d.act(0,move(52,36));assert.equal(d.view(0).board[36].c,2);
  await d.act(0,{type:'end'});await d.act(1,move(12,28));await d.act(1,{type:'end'});
  assert.equal(d.view(0).board[36].c,1)
 }
 const d=fresh(),r=d.rules,g=r.snapshot();
 assert(!r.trial('Meteor',[8]));assert(!r.trial('Meteor',[15]));assert(!r.trial('Meteor',[3]));
 let z=r.trial('Meteor',[2]);assert(!z.b[1]&&!z.b[2]&&z.b[3].k==='q');
 z=r.trial('Meteor',[53]);assert(!z.b[52]&&!z.b[53]&&!z.b[54]);
 g.portal={squares:[36,26],life:6};await d.act(0,move(52,36));assert.equal(g.b[26].c,0);assert.equal(d.response().kind,'step');
 await d.act(0,{type:'decision',target:25,promote:''});assert(g.b[25]&&g.moved);assert.equal(g.b[25].c,0);
 for(let j=0;j<30;j++){
  const a=fresh(),rr=a.rules,h=rr.snapshot();h.hand=[['Chaos Storm'],[]];await a.act(0,{type:'cast',index:0,targets:[]});
  for(let n=0;a.response();n++){assert(n<100);const o=a.response(),first=o.options[0];await a.act(o.respond,{type:'decision',target:first.i,promote:first.k})}
  const b=rr.snapshot().b;assert(!rr.checked());
  for(const i of [0,1]){assert(!b.slice(i?56:0,i?64:8).some(p=>p?.k==='p'&&p.s===i));assert(b.filter(p=>p?.s===i&&p.k==='q').length<=2)}
 }
 for(const king of [true,false]){
  const a=fresh(),h=a.rules.snapshot();h.b[44]={...h.b[8],rebirth:true};h.b[52]=null;
  if(king){h.b[52]=h.b[60];h.b[60]=null}else{h.b[52]=h.b[56];h.b[56]=null}
  await a.act(0,move(52,44));assert.equal(h.b[44].k,'p');assert.equal(!!h.b[52],king);assert.equal(h.moved,!king)
 }
 let saved;const room=new Room({load:()=>structuredClone(saved),save:(c,v)=>saved=structuredClone(v)});
 const seat=side=>({code:'ABCD',decks:['Balanced','Balanced'],mode:'chaos',side});
 await room.execute(seat(0),{type:'poll'});saved.game.rules.hand=[['Phantom'],['Counterspell']];
 const v=await room.execute(seat(0),{type:'cast',index:0,targets:[56],rev:1});assert(v.barrier);
 assert(!JSON.stringify(v.state.events).includes('Phantom'));
 await assert.rejects(room.execute(seat(1),{type:'counter',rev:2}));
 await room.execute(seat(0),{type:'ready',rev:2});assert(saved.barrier);
 await room.execute(seat(1),{type:'ready',rev:2});assert(!saved.barrier);
 await room.execute(seat(1),{type:'counter',rev:3});assert(!saved.game.rules.b[56].phantom);
 console.log('PASS wait, Meteor, Portal, 30 Storms, Phoenix, blind counter, synchronized playback')
})().catch(e=>{console.error(e);process.exitCode=1})
