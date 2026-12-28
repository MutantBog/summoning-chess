import { DurableObject } from 'cloudflare:workers';
import directory from './directory.cjs';
import Room from './room.cjs';
const {Directory,check,failure}=directory;
const lobby=env=>env.LOBBY.getByName('summoning-chess-v1');
const reply=data=>Response.json(data,{status:data.status||200,headers:{'Cache-Control':'no-store'}});
const protocol='sc-v1';
export default {
 async fetch(request,env){
  try{
   const url=new URL(request.url);
   if(url.pathname==='/'){url.pathname='/index.html';return env.ASSETS.fetch(new Request(url,request))}
   if(!['/duel','/live'].includes(url.pathname))return env.ASSETS.fetch(request);
   const origin=request.headers.get('Origin');
   check(!origin||origin===url.origin,'Use the same game server.',403);
   const ip=request.headers.get('CF-Connecting-IP')||'local';
   if(env.LIMIT)check((await env.LIMIT.limit({key:ip})).success,'Too many requests.',429);
   if(url.pathname==='/live'){
    const [version,ticket]=(request.headers.get('Sec-WebSocket-Protocol')||'').split(/,\s*/);
    check(request.headers.get('Upgrade')?.toLowerCase()==='websocket'&&version===protocol&&/^[0-9a-f]{64}$/.test(ticket),'Missing ticket.',403);
    const grant=await lobby(env).consume(ticket);
    if(grant.error)return reply(grant);
    const headers=new Headers(request.headers);
    headers.set('X-Grant',JSON.stringify(grant));
    return env.MATCH.getByName(grant.code).fetch(new Request(request,{headers}))
   }
   check(request.method==='POST'&&request.headers.get('Content-Type')==='application/json','Invalid request.',400);
   check(Number(request.headers.get('Content-Length')||0)<=2048,'Request too large.',413);
   const body=await request.text();check(body.length<=2048,'Request too large.',413);
   let a;try{a=JSON.parse(body)}catch{return reply({status:400,error:'Invalid request.'})}
   return reply(await lobby(env).handle(a,request.headers.get('X-Player')||'',request.headers.get('X-Seat')||''))
  }catch(e){return reply(failure(e))}
 }
};
export class Lobby extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);
  const sql=ctx.storage.sql;
  this.dir=new Directory({all:(s,...args)=>sql.exec(s,...args).toArray(),run:(s,...args)=>sql.exec(s,...args),tx:fn=>ctx.storage.transactionSync(fn)})
 }
 async handle(a,auth,seat){
  try{
   const result=await this.dir.request(a,auth,seat);
   check(!result.grant,'Connect to the match first.',400);
   return result
  }catch(e){return failure(e)}
 }
 async consume(ticket){try{return await this.dir.consume(ticket)}catch(e){return failure(e)}}
 finish(code){this.dir.finish(code)}
}
export class Match extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);
  const sql=ctx.storage.sql;
  sql.exec('CREATE TABLE IF NOT EXISTS position(id INTEGER PRIMARY KEY, value TEXT)');
  this.room=new Room({
   load:()=>{const row=sql.exec('SELECT value FROM position WHERE id=1').toArray()[0];return row&&JSON.parse(row.value)},
   save:(code,value)=>sql.exec('INSERT OR REPLACE INTO position VALUES(1,?)',JSON.stringify(value))
  });
 }
 async fetch(request){
  const grant=JSON.parse(request.headers.get('X-Grant'));
  const pair=new WebSocketPair(),ws=pair[1];
  for(const old of this.ctx.getWebSockets(String(grant.side)))old.close(4001,'Opened on another device');
  this.ctx.acceptWebSocket(ws,[String(grant.side)]);
  ws.serializeAttachment({grant});
  await this.run(ws,{type:'poll'});this.presence();
  return new Response(null,{status:101,webSocket:pair[0],headers:{'Sec-WebSocket-Protocol':protocol}})
 }
 presence(exclude){
  const live=this.ctx.getWebSockets().filter(w=>w!==exclude&&w.readyState===1);
  const paired=new Set(live.map(w=>w.deserializeAttachment().grant.side)).size===2;
  for(const peer of live)try{peer.send(JSON.stringify({presence:paired}))}catch{}
 }
 async run(ws,a){
  const {grant}=ws.deserializeAttachment();
  if(!['poll','ready','resign'].includes(a.type))check(this.ctx.getWebSockets(String(1-grant.side)).some(w=>w.readyState===1),'Paused until your opponent reconnects.',409);
  const result=await this.room.execute(grant,a,(views,save)=>{
   for(const peer of this.ctx.getWebSockets()){
    if(peer===ws)continue;
    try{peer.send(JSON.stringify(views[peer.deserializeAttachment().grant.side]))}catch{}
   }
   if(save.finished)this.ctx.waitUntil(lobby(this.env).finish(grant.code));
   if(save.fog)this.ctx.waitUntil(this.ctx.storage.setAlarm(save.game.rules.mistUntil+1))
  });
  ws.send(JSON.stringify({...result,id:a.id}))
 }
 async webSocketMessage(ws,text){
  let a;
  try{
   check(typeof text==='string'&&text.length<=2048,'Invalid request.');
   a=JSON.parse(text);check(a&&Number.isSafeInteger(a.id),'Invalid message.');
   const meta=ws.deserializeAttachment(),second=Math.floor(Date.now()/1000);
   meta.count=meta.second===second?meta.count+1:1;meta.second=second;
   if(meta.count>12){ws.close(1008,'Please slow down');return}
   ws.serializeAttachment(meta);
   await this.run(ws,a)
  }catch(e){ws.send(JSON.stringify({...failure(e),id:a?.id}))}
 }
 async alarm(){
  const socket=this.ctx.getWebSockets()[0];
  if(socket)await this.run(socket,{type:'poll'})
 }
 webSocketClose(ws,code,reason){this.presence(ws);ws.close(1000,'Closed')}
 webSocketError(ws){this.presence(ws);ws.close(1011,'Reconnect')}
}
