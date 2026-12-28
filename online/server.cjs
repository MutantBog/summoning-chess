// Private two-seat games. Run behind HTTPS for remote play.
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {Directory,check,failure}=require('./directory.cjs'),Room=require('./room.cjs');
const {DatabaseSync}=require('node:sqlite');
let WebSocketServer;
try{({WebSocketServer}=require('ws'))}catch{}
const base=path.resolve(__dirname,'..');
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.wav':'audio/wav','.mp3':'audio/mpeg','.woff2':'font/woff2','.avif':'image/avif'};
function server(filename=':memory:'){
 const db=new DatabaseSync(filename);
 db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS positions(code TEXT PRIMARY KEY, value TEXT)');
 const run=(s,...args)=>db.prepare(s).run(...args),all=(s,...args)=>db.prepare(s).all(...args);
 const tx=fn=>{db.exec('BEGIN IMMEDIATE');try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}};
 const dir=new Directory({run,all,tx},!!WebSocketServer);
 const room=new Room({
  load:code=>{const row=all('SELECT value FROM positions WHERE code=?',code)[0];return row&&JSON.parse(row.value)},
  save:(code,value)=>tx(()=>{
   run('INSERT OR REPLACE INTO positions VALUES(?,?)',code,JSON.stringify(value));
   if(value.finished)dir.finish(code)
  })
 });
 const clients=new Set(),budget=new Map();
 const clean=setInterval(()=>budget.clear(),60000);clean.unref();
 function play(g,a,source){
  return room.execute(g,a,views=>{
   for(const peer of clients)if(peer!==source&&peer.grant.code===g.code&&peer.readyState===1)
    peer.send(JSON.stringify(views[peer.grant.side]))
  })
 }
 const app=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
  const send=(obj,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))};
  try{
   const url=new URL(req.url,'http://localhost');
   if(url.pathname!=='/duel'){
    let file=decodeURIComponent(url.pathname).slice(1)||'index.html';
    const type=mime[path.extname(file)];
    if(req.method!=='GET'||!type||!(/^(index|online|arcane|chaos)\.html$|^online\/client\.(css|js)$|^assets\//.test(file))||file.includes('..')||file.includes('\\'))return send({},404);
    const dest=path.resolve(base,file);
    if(!dest.startsWith(base+path.sep)||!fs.existsSync(dest)||!fs.statSync(dest).isFile())return send({},404);
    res.writeHead(200,{'Content-Type':type});
    if(file==='index.html')return res.end(fs.readFileSync(dest,'utf8').replace('id="onlineMode" hidden','id="onlineMode"'));
    fs.createReadStream(dest).on('error',()=>res.destroy()).pipe(res);return
   }
   if(req.method!=='POST'||req.headers['content-type']!=='application/json'||req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return send({error:'Use the game server address.'},403);
   const ip=req.socket.remoteAddress;
   budget.set(ip,(budget.get(ip)||0)+1);
   if(budget.get(ip)>1200)return send({error:'Please slow down.'},429);
   let data='';for await(const chunk of req){data+=chunk;if(data.length>2048)return send({},413)}
   let a;try{a=JSON.parse(data)}catch{return send({error:'Invalid JSON.'},400)}
   const result=await dir.request(a,req.headers['x-player']||'',req.headers['x-seat']||'');
   send(result.grant?await play(result.grant,a):result)
  }catch(e){const f=failure(e);send(f,f.status)}
 });
 if(WebSocketServer){
  const wss=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:false});
  app.on('upgrade',async(req,socket,head)=>{
   try{
    check(req.url==='/live'&&(!req.headers.origin||new URL(req.headers.origin).host===req.headers.host),'Invalid origin.');
    const [protocol,key]=(req.headers['sec-websocket-protocol']||'').split(/,\s*/);
    check(protocol==='sc-v1'&&/^[a-f0-9]{64}$/.test(key),'Invalid ticket.');
    const g=await dir.consume(key);
    wss.handleUpgrade(req,socket,head,ws=>{
     for(const old of clients)if(old.grant.code===g.code&&g.side===old.grant.side)old.close(4001,'Opened on another device');
     clients.add(ws);ws.grant=g;const peers=()=>[...clients].filter(p=>p.readyState===1&&p.grant.code===g.code);
     const paired=()=>peers().some(p=>p.grant.side!==g.side);
     const presence=()=>{for(const p of peers())p.send(JSON.stringify({presence:new Set(peers().map(q=>q.grant.side)).size===2}))};
     ws.on('close',()=>{clients.delete(ws);presence()});ws.on('error',()=>ws.terminate());
     let second=0,count=0;
     async function handle(text){
      let a;
      try{
       const now=Math.floor(Date.now()/1000);
       if(second!==now){second=now;count=0}
       if(++count>12)return ws.close(1008);
       a=JSON.parse(text);
       if(!['poll','ready','resign'].includes(a.type))check(paired(),'Paused until your opponent reconnects.',409);const result=await play(g,a,ws);
       ws.send(JSON.stringify({...result,id:a.id}))
      }catch(e){ws.send(JSON.stringify({...failure(e),id:a?.id}))}
     }
     ws.on('message',handle);handle('{"type":"poll"}').then(presence)
    })
   }catch{socket.destroy()}
  });
  // Only actively connected rooms need an expiry notification for The Mist.
  const mist=setInterval(()=>{
   const seen=new Set();
   for(const ws of clients){
    const code=ws.grant.code;if(seen.has(code))continue;seen.add(code);
    const row=all('SELECT value FROM positions WHERE code=?',code)[0];
    if(row&&JSON.parse(row.value).fog)play(ws.grant,{type:'poll'}).catch(console.error)
   }
  },3000);mist.unref();app.on('close',()=>clearInterval(mist))
 }
 app.on('close',()=>{clearInterval(clean);db.close()});return app
}
module.exports=server;
if(require.main===module){
 const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||8732);
 const filename=process.env.SC_DATABASE||path.join(require('node:os').homedir(),'.summoning-chess','games.sqlite');
 fs.mkdirSync(path.dirname(filename),{recursive:true,mode:0o700});
 server(filename).listen(port,host,()=>console.log('Summoning Chess http://'+host+':'+port+'/online.html'))
}
