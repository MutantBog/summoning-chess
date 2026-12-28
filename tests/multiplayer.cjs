'use strict';
const assert=require('node:assert/strict'),{once}=require('node:events'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const WebSocket=require('ws');
const serve=require('../online/server.cjs'),Duel=require('../online/duel.cjs');
let url=process.env.URL,app,folder;
const peers=[];
async function local(){
 folder??=fs.mkdtempSync(path.join(os.tmpdir(),'sc9-'));
 app=serve(path.join(folder,'test.sqlite')).listen(0,'127.0.0.1');await once(app,'listening');
 url='http://127.0.0.1:'+app.address().port
}
async function api(body,token='',seat='',status=200){
 const r=await fetch(url+'/duel',{method:'POST',headers:{'content-type':'application/json','x-seat':seat,'x-player':token},body:JSON.stringify(body)});
 const data=await r.json();assert.equal(r.status,status,data.error);return data
}
async function connect(code,token,seat){
 const {ticket}=await api({type:'connect',code},token,seat);
 const ws=new WebSocket(url.replace('http','ws')+'/live',['sc-v1',ticket],{origin:url});
 peers.push(ws);
 const pending=[],inbox=[];
 ws.on('message',b=>{const d=JSON.parse(b);if("presence" in d)return;if(pending.length)pending.shift()(d);else inbox.push(d)});
 let id=0;
 ws.take=()=>inbox.length?Promise.resolve(inbox.shift()):new Promise((ok,fail)=>{
  const timer=setTimeout(()=>fail(Error('Missing socket update')),4500);
  pending.push(d=>{clearTimeout(timer);ok(d)})
 });
 ws.act=async a=>{ws.send(JSON.stringify({...a,id:++id}));return ws.take()};
 await once(ws,'open');return ws
}
async function run(){
 if(!url)await local();
 assert.equal((await fetch(url+'/')).status,200);
 const name='test'+Date.now().toString(36);
 const white=await api({type:'register',name}),black=await api({type:'register',name:name+'b'});
 await api({type:'register',name:name.toUpperCase()},'','',409);
 await api({type:'login',name,secret:'wrong'},'','',401);
 await api({type:'queue',mode:'arcane'},'','',401);
 const w=white.token,b=black.token;
 const {code}=await api({type:'create',mode:'chaos',theme:'Spatial'},w);
 await api({type:'join',code},w,'',409);
 const a=await connect(code,w);assert.equal((await a.take()).state,null);
 await api({type:'join',code,theme:'Temporal'},b);
 const c=await connect(code,b);
 const start=await a.take(),blackStart=await c.take();
 assert.equal(start.state.side,0);assert.equal(blackStart.state.side,1);
 assert.equal(start.state.moves.length,20);assert(!blackStart.state.moves.length);
 assert.equal((await c.act({type:'move',from:12,to:28,rev:1})).status,400);
 const move=await a.act({type:'move',from:52,to:36,rev:1});
 assert.equal(move.rev,2);assert.equal((await c.take()).state.board[36].p,'P');
 assert.equal((await a.act({type:'end',rev:1})).status,409);
 a.close();c.close();
 await Promise.all([a,c].map(ws=>ws.readyState===3?null:once(ws,'close')));
 if(app){await new Promise(ok=>app.close(ok));await local()}
 const fresh=await api({type:'login',name,secret:white.secret});
 assert((await api({type:'hello'},fresh.token)).games.some(g=>g.code===code));
 const resumed=await connect(code,fresh.token);
 assert.deepEqual((await resumed.take()).state,move.state);
 assert.equal((await resumed.act({type:'end',rev:2})).status,409);
 const partner=await connect(code,b);await partner.take();
 assert.equal((await resumed.act({type:'end',rev:2})).state.active,1);partner.close();
 resumed.close();
 console.log('PASS private invitation, hidden hands, socket push, stale and illegal moves, account resume'+(app?' after SQLite restart':''));
 const queue=(token,mode)=>api({type:'queue',mode},token);
 assert((await queue(w,'arcane')).waiting);
 assert((await queue(w,'arcane')).waiting);
 assert((await queue(b,'chaos')).waiting);
 assert((await api({type:'cancelQueue'},b)).canceled);
 const paired=await queue(b,'arcane');
 assert.equal((await queue(w,'arcane')).code,paired.code);
 await api({type:'join',code:paired.code},'','',409);
 const pw=await connect(paired.code,w),pb=await connect(paired.code,b);
 const av=await pw.take(),bv=await pb.take();
 assert(av.public&&bv.public);assert.equal(av.state.side,0);assert.equal(bv.state.side,1);
 assert.equal(av.mode,'arcane');
 const quit=await pw.act({type:'resign',rev:av.rev});
 assert.match(quit.state.result,/Black wins/);assert.equal((await pb.take()).state.result,quit.state.result);
 await api({type:'logout'},w);
 await api({type:'connect',code},w,'',401);
 console.log('PASS mode separation, no self-match, queue cancellation, pairing, resignation, logout');
 for(const m of ['arcane','chaos']){
  const d=new Duel(m,['Balanced','Chaos']);
  d.rules.hand(0).splice(0,99,'Stasis','Counterspell');d.rules.hand(1).splice(0,99,'Counterspell');
  await d.act(0,{type:'cast',index:0,targets:[8]});
  const copy=new Duel(m,null,JSON.parse(JSON.stringify(d.snapshot())));
  await copy.act(1,{type:'counter'});
  const again=new Duel(m,null,JSON.parse(JSON.stringify(copy.snapshot())));
  await again.act(0,{type:'counter'});assert(again.view(1).board[8].f)
 }
 console.log('PASS suspended spell and counter chain restore in both modes')
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
 for(const p of peers)if(p.readyState===1)p.terminate();
 if(app)await new Promise(ok=>app.close(ok));if(folder)fs.rmSync(folder,{recursive:true,force:true})
})
