'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function clip(file,a,b){
 const i=file.indexOf(a),j=file.indexOf(b,i+a.length);
 if(i<0||j<0)throw Error('Missing rule boundary '+a+' / '+b);
 return file.slice(i,j)+'\n'
}
const arc=read('arcane.html'),cha=read('chaos.html');
const A=(a,b)=>clip(arc,a,b),C=(a,b)=>clip(cha,a,b);
const shared=read('assets/interface/chaos-catalog.js')+'\n'+read('assets/interface/deck-composer.js');

const arcane=`function arcane(decks,saved){
 const document={getElementById:()=>({value:'local',replaceChildren(){}})};
 ${A('const $=id','// Original synthesized sound effects')}
 ${A('function targets(b,i','function note(t)')}
 ${A('const fullDesc=','function inspectCard(k)')}
 ${A('function helpfulSpells()','function status()')}
 ${A('function begin(){','function selectCard(i)')}
 ${A('function canEndTurn()', 'async function endTurn(')}
 let revealed=false,instantMarks={},reactionSide=0,result='';
 const LastSpell={reset(){}};
 function render(){}function status(){}function checkpointArcane(){}function privateReady(){return true}
 function finish(msg){done=true;result=msg}
 if(saved)({st,s,deck,hand,discard,used,moved,done,turn,seen,result}=saved);
 else reset();
 const key=x=>x?-1:1;
 return {
 snapshot:()=>({st,s,deck,hand,discard,used,moved,done,turn,seen,result}),
 active:()=>s===1?0:1, hand:x=>hand[key(x)], deck:x=>deck[key(x)].length,discard:x=>discard[key(x)],
 board:()=>st.b.map((p,i)=>p==='.'?null:{p,c:st.shortWait===i&&Math.abs(st.c[i])===2?1:Math.min(2,Math.abs(st.c[i])),f:st.f[i],h:st.h[i],dispel:st.c[i]<0}),
 exhausted:()=>moved&&(used||!hand[s].some(k=>k!=='Counterspell'&&opts(st,s,k).length)),
 moves:()=>moved?[]:legal(st,s),move:m=>{st=move(st,s,m);moved=true},
 checked:()=>check(st.b,s),helpfulSpells,reason:k=>opts(st,s,k).length?'':arcaneReason(names.indexOf(k)),
 awakeningTargets:()=>st.b.flatMap((p,i)=>side(p)===s&&st.c[i]?[i]:[]),used:()=>used,info:k=>arcaneDetails(names.indexOf(k)),
 result:()=>result, limit:5, locked:()=>false,
 arity:k=>k==='Awakening'?0:1,targets:k=>opts(st,s,k).filter(i=>i>=0),
 trial:(k,t)=>opts(st,s,k).includes(t[0]??-1)?effect(st,s,k,t[0]):null,
 apply:(k,g,canceled)=>{if(!canceled)st=g;used=true;if(!moved&&check(st.b,s)&&!legal(st,s).length)finish(who(-s)+' wins by checkmate')},
 canEnd:canEndTurn,end(){st.b.forEach((p,i)=>{if(side(p)===s)st.f[i]=0});s=-s;turn++;begin()}
 }
}`;
const chaos=`function chaos(decks,saved){
 ${read('assets/interface/mist.js')}
 const $=()=>({}),LastSpell={reset(){}};
 let padCard=-1;
 function paint(){}function parityAlert(){}function illuminate(){}function chaosTeleport(){}function chaosCapture(){}
 ${C('let G=null, second=null','function histDiff(')}
 ${C('async function move(i,j,promotion)','function spellTone(k)')}
 ${C('function end(){','function pieceArt(p)')}
 ${C('function bonusMoves(g)','let spellIndex=')}
 ${C('function playable(k){','function showDiscard()')}
 if(saved){G=saved;if(G.mistUntil>Date.now()&&!G.mistMoves)G.mistMoves=[0,0];delete G.mistUntil;if(G.last==='Guardian')G.last='On Guard';for(const pile of [...G.hand,...G.draw,...G.discard])for(let i=0;i<pile.length;i++)if(pile[i]==='Guardian')pile[i]='On Guard'}else startMatch(...decks.map(t=>t.startsWith('{')?JSON.parse(t):DeckComposer.prebuilt(cards,t)),false);
 ${clip(read('assets/effects/spell-effects.js'),'const hidden=new Set(',');')});
 return {
 snapshot:()=>G,decision(){let d=decision();return d&&{...d,options:decisionOptions(d)}},chooseDecision,
 gates:()=>G.portal?.squares||[],
 active:()=>G.s, hand:x=>G.hand[x], deck:x=>G.draw[x].length,discard:x=>G.discard[x],
 board:x=>G.b.map((p,i)=>Mist.hidden(G,i,x)?{fog:true}:!p?null:p.wall?{wall:true}:{
 mirror:!!p.mirror,p:p.s?(p.mirror?.k||p.k):(p.mirror?.k||p.k).toUpperCase(),c:displayedChaosCountdown(p),h:p.h,f:p.f,dispel:p.dispel,slowImmune:!!p.slowImmune,
 ward:p.s===x&&!!p.w,portal:G.portal?.squares.includes(i)}),
 mist:()=>Mist.active(G),beforeMove:k=>G.moved&&k==='Overclock',
 hasteTargets:x=>G.b.map((p,i)=>p&&p.s===x&&p.k!=='k'&&p.c>0&&!p.slowImmune&&!Mist.hidden(G,i,x)?i:-1).filter(i=>i>=0),
 useGrantedHaste(x,i){let p=G.b[i];if(!p||p.s!==x||p.k==='k'||!p.c||p.slowImmune||Mist.hidden(G,i,x))throw Error('That piece cannot receive Haste.');wait(p,0);G.discard[x].push('Haste')},
 addGrantedHaste:x=>G.hand[x].push('Haste'),
 moves:()=>selectableMoves({...G,hidden:false}),move:async m=>{await move(...m);G.history=[]},
 checked:()=>check(G.b,G.s),used:()=>G.used||!!G.silence[G.s],
 info:k=>({...cards.find(c=>c.name===k),cast:castingByName[k],timing:k==='Counterspell'?'Reaction on either turn.':k==='Overclock'?'Before moving.':k==='Break Hades'?'Reaction to checkmate. Uses your move.':'Before or after moving. Arcane Insight can grant a second spell.'}),
 result:()=>G.done?G.log:!G.ban.length&&G.b.every(p=>!p||p.wall||p.k==='k')?'Draw — only kings remain.':'',
 exhausted:()=>G.moved&&!G.extra&&![...new Set(G.hand[G.s])].some(k=>!(k==='Echo'&&hidden.has(G.last))&&playable(k)),
 guard:k=>guards(G,k),reason:k=>!playable(k)?'No eligible target or effect.':'',
 limit:8,locked,gravityLocked,returnQuestion,answerReturn,returnIcons,spellChoice,arity,targets:spellSquares,trial,secret:k=>hidden.has(k==='Echo'?G.last:k),
 apply(k,g,canceled){
  const s=G.s,n=Number(canceled);
  if(!canceled){
   ${C('let h=G.hand,d=G.discard;let old=G;', 'let diff=n%2?')}
  finishSpell(k,canceled)
 },
 extra:()=>G.extra?.kind||!!G.extra,skip:()=>{G.extra=null},canEnd:()=>!G.extra&&(G.moved||!legal(G.b,G.s).length)&&(!check(G.b,G.s)||!escapeExists()),end
 }
 }`;
const source=`// Generated by node online/build.cjs from the two local game modes.
'use strict';
${shared}
${arcane}
${chaos}
${C('const validDeck=', 'const clone=')}
module.exports={arcane,chaos,validDeck,themes:DeckComposer.themes};
`;
fs.writeFileSync(path.join(__dirname,'rules.cjs'),source);
// Reject incomplete checkouts before packaging concealed hands.
if(!read('assets/interface/rune-back.svg').includes('<svg'))throw Error('Missing rune card back');
const dest=path.join(__dirname,'../public');
fs.mkdirSync(path.join(dest,'online'),{recursive:true});
for(const file of ['assets','arcane.html','chaos.html','online.html','online/client.js','online/client.css']){
 fs.cpSync(path.join(__dirname,'..',file),path.join(dest,file),{recursive:true});
}
fs.writeFileSync(path.join(dest,'index.html'),read('index.html').replace('id="onlineMode" hidden','id="onlineMode"'));
fs.writeFileSync(path.join(dest,'_headers'),'/*\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n');
