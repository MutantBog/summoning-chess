// Shared SQLite lobby. All decisions after credential hashing run in one synchronous transaction.
'use strict';
const {themes}=require('./rules.cjs');
const hex=b=>Array.from(b,n=>n.toString(16).padStart(2,'0')).join('');
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const digest=async s=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));
const codePattern=/^[A-F0-9]{12}$/;
function check(condition,message,status=400){
 if(!condition)throw Object.assign(new Error(message),{status})
}
function failure(e){
 if(!e.status)console.error('Service failure',e.message);
 return {error:e.status?e.message:'Service unavailable. Please retry.',status:e.status||500}
}
const schema=[
 'CREATE TABLE IF NOT EXISTS scenery(code TEXT PRIMARY KEY,scene INTEGER)',
 'CREATE TABLE IF NOT EXISTS players(name TEXT PRIMARY KEY COLLATE NOCASE, verifier TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, name TEXT, expires INTEGER)',
 'CREATE INDEX IF NOT EXISTS exp ON sessions(expires)',
 'CREATE TABLE IF NOT EXISTS games(code TEXT PRIMARY KEY, mode TEXT, a TEXT, b TEXT, da TEXT, db TEXT, public INTEGER, created INTEGER, finished INTEGER DEFAULT 0)',
 'CREATE INDEX IF NOT EXISTS whites ON games(a,finished,created)',
 'CREATE INDEX IF NOT EXISTS blacks ON games(b,finished,created)',
 'CREATE TABLE IF NOT EXISTS queue(name TEXT PRIMARY KEY,mode TEXT,theme TEXT,seen INTEGER,code TEXT)',
 'CREATE INDEX IF NOT EXISTS waiting ON queue(mode,code,seen)',
 'CREATE TABLE IF NOT EXISTS tickets(id TEXT PRIMARY KEY, code TEXT, side INTEGER, expires INTEGER)',
 'CREATE INDEX IF NOT EXISTS deadlines ON tickets(expires)'
];
class Directory{
 constructor(db,sockets=true){this.db=db;this.sockets=sockets;for(const s of schema)db.run(s)}
 async request(a,auth='',seat=''){
  check(a&&typeof a.type==='string','Invalid request.');
  const session=await digest(auth),guest='@'+await digest(seat);
  const signin=['register','login'].includes(a.type);
  const secret=a.type==='register'?random(20):String(a.secret||'').trim().toLowerCase();
  const verifier=signin?await digest(secret):'',token=signin||a.type==='connect'?random(32):'';
  const key=token?await digest(token):'',gift=['join','create'].includes(a.type)?random(32):'';
  const giftId=gift?'@'+await digest(gift):'';
  return this.db.tx(()=>{
   const {run,all}=this.db,one=(...args)=>all(...args)[0];
   const now=Date.now(),name=auth&&one('SELECT name FROM sessions WHERE id=? AND expires>?',session,now)?.name;
   const type=a.type,mode=a.mode,theme=a.deck?JSON.stringify(a.deck):themes.includes(a.theme)?a.theme:'Balanced';
   if(a.deck)check(typeof a.deck==='object'&&!Array.isArray(a.deck)&&require('./rules.cjs').validDeck(a.deck),'Choose a valid 40-card deck.',400);
   const list=()=>name?all('SELECT code, mode, a, b, public FROM games WHERE (a=? OR b=?) AND finished=0 ORDER BY created DESC LIMIT 50',name,name).map(r=>({
    code:r.code,mode:r.mode,side:r.a===name?0:1,waiting:!r.b,public:!!r.public
   })):[];
   if(signin){
    const user=String(a.name||'').trim();
    check(/^[a-zA-Z0-9_]{3,20}$/.test(user),'Use 3–20 letters, numbers or underscores.');
    const existing=one('SELECT name,verifier FROM players WHERE name=?',user);
    if(type==='register'){
     check(!existing,'Name already taken.',409);
     run('INSERT INTO players VALUES(?,?)',user,verifier)
    }else check(existing&&existing.verifier===verifier,'Check your player name and sign-in key.',401);
    run('DELETE FROM sessions WHERE expires<=?',now);
    run('INSERT INTO sessions VALUES(?,?,?)',key,existing?.name||user,now+30*86400000);
    return {token,secret:type==='register'?secret:undefined,name:existing?.name||user}
   }
   if(type==='hello')return {name:name||'',themes,games:list(),sockets:this.sockets};
   if(type==='logout'){
    run('DELETE FROM sessions WHERE id=?',session);
    if(name)run('DELETE FROM queue WHERE name=? AND code IS NULL',name);
    return {ok:true}
   }
   if(auth&&!name)check(false,'Sign in again to continue.',401);
   const newCode=()=>{
    const code=random(6).toUpperCase();
    const scene=Number.isInteger(a.scene)&&a.scene>=0&&a.scene<10?a.scene:parseInt(code.slice(0,2),16)%10;
    run('INSERT INTO scenery VALUES(?,?)',code,scene);
    return code
   };
   if(type==='queue'||type==='cancelQueue'){
    check(name,'Sign in to find an opponent.',401);
    const current=one('SELECT * FROM queue WHERE name=?',name);
    if(current?.code)return {code:current.code,seat:'account'};
    if(type==='cancelQueue'){
     run('DELETE FROM queue WHERE name=?',name);return {canceled:true}
    }
    check(['chaos','arcane'].includes(mode),'Choose a game.');
    const other=one('SELECT * FROM queue WHERE mode=? AND code IS NULL AND name<>? AND seen>? ORDER BY seen LIMIT 1',mode,name,now-25000);
    if(!other){
     run('INSERT OR REPLACE INTO queue VALUES(?,?,?,?,NULL)',name,mode,theme,now);
     return {waiting:true}
    }
    const code=newCode();
    run('INSERT INTO games VALUES(?,?,?,?,?,?,1,?,0)',code,mode,other.name,name,other.theme,theme,now);
    run('UPDATE queue SET code=? WHERE name=?',code,other.name);
    run('INSERT OR REPLACE INTO queue VALUES(?,?,?,?,?)',name,mode,theme,now,code);
    return {code,seat:'account'}
   }
   if(type==='create'){
    check(['arcane','chaos'].includes(mode),'Choose a game.');
    const code=newCode();
    run('INSERT INTO games VALUES(?,?,?,NULL,?,NULL,0,?,0)',code,mode,name||giftId,theme,now);
    return {code,seat:name?'account':gift}
   }
   check(typeof a.code==='string'&&codePattern.test(a.code),'Enter the 12-character invitation code.',404);
   const room=one('SELECT * FROM games WHERE code=?',a.code);
   check(room,'Room not found.',404);
   if(type==='join'){
    if(mode)check(mode===room.mode,'Select '+room.mode+' before joining.',400);
    check(!room.public&&!room.b&&!room.finished,'Both seats are taken.',409);
    check(room.a!==name&&room.a!==guest,'You already have White.',409);
    run('UPDATE games SET b=?,db=? WHERE code=?',name||giftId,theme,a.code);
    return {code:a.code,seat:name?'account':gift}
   }
   const side=[room.a,room.b].findIndex(id=>id&&(id===name||id===guest));
   check(side>=0,'Sign in with the correct account or reopen the original browser.',403);
   const grant=this.grant(room,side);
   if(type==='connect'||type==='poll')run('DELETE FROM queue WHERE name=? AND code=?',name||'',room.code);
   if(type==='connect'){
    run('DELETE FROM tickets WHERE expires<=?',now);
    run('INSERT INTO tickets VALUES(?,?,?,?)',key,a.code,side,now+30000);
    return {ticket:token}
   }
   return {grant}
  })
 }
 grant(room,side){
  const player=v=>!v||v.startsWith('@')?'':v;
  return {code:room.code,scene:this.db.all('SELECT scene FROM scenery WHERE code=?',room.code)[0]?.scene,side,mode:room.mode,decks:[room.da,room.db],players:[player(room.a),player(room.b)],public:!!room.public}
 }
 async consume(ticket){
  const id=await digest(ticket);
  return this.db.tx(()=>{
   const t=this.db.all('SELECT * FROM tickets WHERE id=? AND expires>?',id,Date.now())[0];
   check(t,'Expired connection. Please retry.',403);
   this.db.run('DELETE FROM tickets WHERE id=?',id);
   return this.grant(this.db.all('SELECT * FROM games WHERE code=?',t.code)[0],t.side)
  })
 }
 finish(code){
  this.db.run('UPDATE games SET finished=1 WHERE code=?',code);
  this.db.run('DELETE FROM queue WHERE code=?',code)
 }
}
module.exports={Directory,check,failure};
