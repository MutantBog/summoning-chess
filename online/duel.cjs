'use strict';
const engines=require('./rules.cjs');
function requirePlay(ok,why='That action is unavailable.'){if(!ok)throw Error(why)}
const square=i=>Number.isInteger(i)&&i>=0&&i<64;
const name=i=>i?'Black':'White';
const coord=i=>'abcdefgh'[i%8]+(8-(i>>3));
class Duel{
 constructor(mode,decks,save){
  this.rules=engines[mode](decks,save?.rules);this.turn=1;this.log='White moves first.';this.pending=null;
  this.history=[];this.sequence=0;this.resigned='';this.last=[null,null];
  if(save)for(const k of ['turn','log','pending','history','sequence','resigned','last'])this[k]=save[k]
 }
 snapshot(){
  const {turn,log,pending,history,sequence,resigned,last}=this;
  return {turn,log,pending,history,sequence,resigned,last,rules:this.rules.snapshot()}
 }
 event(e){this.history.push({...e,id:++this.sequence});if(this.history.length>12)this.history.shift()}
 response(){
  const o=this.rules.returnQuestion?.();
  return this.pending||(o&&!this.resigned?{kind:'return',respond:o.owner,publicName:o.name,t:[o.square]}:null)
 }
 view(side){
  const r=this.rules,p=this.response(),active=r.active(),result=this.resigned||r.result(),mine=active===side&&!result&&!p;
  const mask=r.mist?.(),h=r.hand(side),count=h.filter(k=>!r.locked(k)).length;
  return {help:mine&&r.checked()&&!r.used()?r.helpfulSpells?.()||[]:[],lastInfo:this.last[1-side]?r.info(this.last[1-side].name):null,side,active,result,turn:this.turn,log:this.log,checked:r.checked(),canEnd:!!mine&&r.canEnd(),
   waiting:[0,1].map(x=>r.returnIcons?.(x)||''),extra:!!mine&&r.extra?.(),over:mine?Math.max(0,count-r.limit):0,
   moves:mine?r.moves():[],board:r.board(side),events:this.history,last:this.last[1-side],
   pending:p?{kind:p.kind||'counterspell',respond:p.respond===side,spell:p.kind==='slow-haste'?'Slow compensation':p.n?'Counterspell':p.publicName||'Concealed spell',
    targets:p.kind==='slow-haste'?(p.respond===side?p.targets:[]):p.publicName&&!mask?p.t:[]}:null,
   counts:[0,1].map(x=>({hand:r.hand(x).length,deck:r.deck(x),discard:r.discard(x).length})),
   hand:h.map(k=>({info:r.info(k),locked:r.locked(k),arity:k==='Echo'&&r.secret?.(k)?0:r.arity(k),
    why:!mine?'':r.extra?.()?'Finish your bonus move first.':r.beforeMove?.(k)?'Cast before moving.':r.gravityLocked?.(k)?'Available on your third turn.':r.used()?'No more spells this turn.':r.locked(k)?'Locked for five turns.':k==='Counterspell'?'Use in response to a spell.':k==='Echo'&&r.secret(k)?'No public spell to echo.':r.reason?.(k)||null}))}
 }
 spend(x,i){const r=this.rules;r.discard(x).push(r.hand(x).splice(i,1)[0])}
 resolve(pass){
  const r=this.rules,p=this.pending;
  if(!pass&&r.hand(p.respond).includes('Counterspell'))return;
  const canceled=!!(p.n%2);
  const prior=r.snapshot(),isSlow=p.k==='Slow'||p.k==='Echo'&&prior.last==='Slow';
  const blocked=isSlow&&(prior.b[p.t[0]].w||prior.b[p.t[0]].divine);
  const awakened=p.k==='Awakening'?r.awakeningTargets?.():null;
  r.apply(p.k,p.g,canceled);
  const label=p.publicName||'Concealed spell';
  this.log=label+(canceled?' was countered.':' resolved.');
  if(p.publicName)this.last[r.active()]={name:p.publicName,result:canceled?'Countered':'Resolved'};
  if(p.n)this.last[1-r.active()]={name:'Counterspell',result:canceled?'Resolved':'Countered'};
  this.event({kind:'cast',who:r.active(),spell:p.publicName,targets:p.publicName&&!r.mist?.()?(awakened||p.t):[],canceled});
  this.pending=null;
  if(!canceled&&isSlow&&!blocked&&r.board(1-r.active())[p.t[0]]?.slowImmune){
   const owner=1-r.active(),targets=r.hasteTargets(owner);
   if(targets.length){this.pending={kind:'slow-haste',respond:owner,targets,source:p.t[0]};this.log='Slow resolved. The opponent may use granted Haste on another waiting piece.'}
   else{r.addGrantedHaste(owner);this.log='Slow resolved. No other waiting piece can use Haste, so Haste was added to the opponent’s hand.';this.event({kind:'reaction',who:owner,spell:'Haste',granted:true,targets:[]})}
  }
 }

 async act(x,a){
  const r=this.rules,p=this.response(),h=r.hand(x),i=a.index,k=Number.isInteger(i)?h[i]:null;
  requirePlay(!this.resigned&&!r.result());
  if(a.type==='resign'){this.resigned=name(1-x)+' wins by resignation.';this.pending=null;return}
  if(p){
   requirePlay(x===p.respond,'Wait for the current response.');
   if(p.kind==='return'){
    requirePlay(['awaitReturn','declineReturn'].includes(a.type));
    r.answerReturn(a.type==='awaitReturn');return
   }
   if(p.kind==='slow-haste'){
    requirePlay(['haste','pass'].includes(a.type));
    if(a.type==='haste'){
     requirePlay(p.targets.includes(a.target),'Choose a highlighted waiting piece.');
     r.useGrantedHaste(x,a.target);this.last[x]={name:'Haste',result:'Used immediately'};
     this.event({kind:'cast',who:x,spell:'Haste',targets:[a.target],granted:true});this.log='Granted Haste activated '+coord(a.target)+'.'
    }else{this.event({kind:'reaction',who:x,spell:'Haste',declined:true,targets:[]});this.log=name(x)+' declined granted Haste.'}
    this.pending=null;return
   }
   requirePlay(['counter','pass'].includes(a.type));
   if(a.type==='counter'){
    const j=h.indexOf('Counterspell');requirePlay(j>=0);this.spend(x,j);p.n++;p.respond=1-x;
    this.event({kind:'cast',who:x,spell:'Counterspell',targets:[]})
   }
   this.resolve(a.type==='pass');return
  }
  requirePlay(x===r.active(),'Wait for your turn.');
  if(a.type==='move'){
   const m=r.moves().find(m=>m[0]===a.from&&m[1]===a.to&&(!m[2]||m[2]===a.promote));
   requirePlay(m,'Choose a legal move.');
   const capture=!!r.board(x)[m[1]];await r.move(m);
   this.log=name(x)+(r.mist?.()?' moved in the mist.':' '+coord(m[0])+' → '+coord(m[1]));
   if(!r.mist?.())this.event({kind:'move',who:x,targets:m.slice(0,2),capture});return
  }
  if(a.type==='skip'){requirePlay(r.extra?.());r.skip();return}
  if(a.type==='end'){
   requirePlay(r.canEnd(),'Finish your move or escape check first.');
   requirePlay(h.filter(k=>!r.locked(k)).length<=r.limit,'Reduce your hand first.');
   r.end();this.turn++;return
  }
  if(a.type==='discard'){
   requirePlay(r.canEnd()&&k&&!r.locked(k)&&h.filter(n=>!r.locked(n)).length>r.limit);
   this.spend(x,i);return
  }
  requirePlay(!r.extra?.()&&!r.gravityLocked?.(k)&&k&&k!=='Counterspell'&&!r.used()&&!r.locked(k)&&!(k==='Echo'&&r.secret(k)));
  const t=a.targets;
  requirePlay(Array.isArray(t)&&t.length<=2&&t.every(square));
  if(a.type==='targets'){
   requirePlay(t.length<r.arity(k));return {targets:r.targets(k,t)}
  }
  requirePlay(a.type==='cast'&&t.length===r.arity(k));
  const menu=r.spellChoice?.(k,t);
  if(menu)requirePlay(menu.options.length,'No eligible piece for that square.');
  if(menu&&a.choice===undefined)return {menu};
  requirePlay(!menu||menu.options.includes(a.choice),'Choose an available piece.');
  const g=r.trial(k,t,false,menu?a.choice:undefined);requirePlay(g,'No valid target or your king would be in check.');
  this.pending={k,t,g,n:0,respond:1-x,publicName:r.secret?.(k)?null:k};this.spend(x,i);this.resolve(false)
 }
}
module.exports=Duel;
