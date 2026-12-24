'use strict';
const Duel=require('./duel.cjs');
const {check}=require('./directory.cjs');
// A room can be reconstructed on every message. Commit before publishing any change.
class Room{
 constructor(store){this.store=store;this.chain=Promise.resolve()}
 execute(grant,a,publish=()=>{}){
  const next=this.chain.then(()=>this.handle(grant,a,publish));
  this.chain=next.catch(()=>{});return next
 }
 async handle(grant,a,publish){
  const {side,code}=grant;
  let saved=this.store.load(code),changed=false;
  if(!saved&&grant.decks[1]){
   const duel=new Duel(grant.mode,grant.decks);
   saved={schema:1,rev:1,mode:grant.mode,game:duel.snapshot(),players:grant.players,public:grant.public};
   changed=true
  }
  if(!saved)return {rev:0,mode:grant.mode,state:null};
  check(saved.schema===1,'This saved game requires a different version.',409);
  const duel=new Duel(saved.mode,null,saved.game);
  if(saved.fog&&!duel.rules.mist?.()){changed=true;saved.rev++}
  if(a.type!=='poll'){
   check(a.rev===saved.rev,'Turn changed. Refreshing.',409);
   let reply;
   try{reply=await duel.act(side,a)}catch(e){if(e.constructor===Error)e.status=400;throw e}
   if(reply)return reply;
   changed=true;saved.rev++
  }
  const view=x=>({rev:saved.rev,mode:saved.mode,players:saved.players,public:saved.public,state:duel.view(x)});
  if(changed){
   saved.game=duel.snapshot();saved.fog=!!duel.rules.mist?.();
   saved.updated=Date.now();saved.finished=!!(duel.resigned||duel.rules.result());
   this.store.save(code,saved);
   publish([view(0),view(1)],saved)
  }
  return a.rev===saved.rev?{unchanged:true}:view(side)
 }
}
module.exports=Room;
