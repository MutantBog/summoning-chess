const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8');
const clip=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j)};
const line=(s,a)=>s.split('\n').find(l=>l.startsWith(a));
function context(){
 const db=new Map(), nodes={};const $=id=>nodes[id]||={value:id==='difficulty'?'5':id==='mode'?'ai':'',children:[],hidden:false,replaceChildren(){this.children=[]},prepend(e){this.children.unshift(e)}};
 let c=vm.createContext({console,URL,URLSearchParams,document:{getElementById:$,createElement:()=>({}),querySelector:()=>null},localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)},location:{search:'?environment=02-volcanic-fortress'},setTimeout:()=>1,clearTimeout(){},window:{scrollTo(){}},$: $,debug:db});
 for(const p of ['assets/interface/variant-ai.js','assets/interface/game-save.js'])vm.runInContext(read(p),c);
 return {c,run:s=>vm.runInContext(s,c),db,nodes};
}
(async()=>{
 const {run,c}=context();
 assert(run(`Array.from({length:10},(_,i)=>VariantAI.profile(i+1).level).join(',')==='1,2,3,4,5,6,7,8,9,10'`));
 assert(run(`Array.from({length:9},(_,i)=>VariantAI.profile(i+2).noise<VariantAI.profile(i+1).noise).every(Boolean)&&VariantAI.profile(10).depth===3`));
 // Tactical fixture: tempting capture is punished on the next turn.
 assert.equal(run(`VariantAI.choose({apply:(z,a,m)=>m,legal:(z,a)=>z==='bait'?['punish']:z==='steady'?['quiet']:[],other:a=>-a,checked:()=>false,evaluate:z=>({bait:9,steady:2,punish:-9,quiet:2}[z]||0)},'start',1,['bait','steady'],10,()=>.5)`),'steady');
 assert.equal(run(`VariantAI.choose({apply:(z,a,m)=>m,legal:()=>[],other:a=>-a,checked:()=>false,evaluate:z=>z==='bait'?9:2},'start',1,['bait','steady'],1,()=>.5)`),'bait');
 assert(run(`SCGameSave.save('chaos',{game:{x:1}},{turn:2})`));
 assert.equal(run('SCGameSave.url(SCGameSave.read())'),'chaos.html?resume=1&environment=02-volcanic-fortress');
 assert.equal(run(`location.search='?new=1';SCGameSave.requested('chaos')`),null);
 assert(run(`location.search='?resume=1';SCGameSave.requested('chaos').state.game.x===1`));
 c.localStorage.setItem=()=>{throw Error('quota')};assert.equal(run(`SCGameSave.save('arcane',{x:2})`),false);
 assert.equal(run('SCGameSave.read().mode'),'chaos');
 run("SCGameSave.clear('arcane')");assert(run('SCGameSave.read()'));
 run("SCGameSave.clear('chaos')");assert.equal(run('SCGameSave.read()'),null);
 console.log('PASS ten distinct AI profiles, deeper search avoids tactical bait, atomic save, mode guard and quota preservation');

 const a=context(),as=read('arcane.html'),ar=a.run;
 ar(clip(as,'const $=id','// Original synthesized sound effects')+clip(as,'function targets(b,i','let st,s,deck')+
 clip(as,'let st,s,deck','function shuffle(a)')+clip(as,'function shuffle(a)','function ask(t,choices)')+
 `let revealed=false,instantMarks={},reactionSide=0,scheduled=0;
 const LastSpell={reset(){},snapshot(){return []},restore(){}};
 function render(){}function status(){}function kingHaptic(){}function privateReady(){return true}
 function computer(){scheduled++}
 function escapeOptions(){return [...new Set(hand[s])].flatMap(c=>opts(st,s,c).filter(i=>legal(effect(st,s,c,i),s).length).map(i=>[c,i]))}
 `+clip(as,'function finish(t)','function selectCard(i)')+clip(as,'function arcEvaluate','async function computer()'));
 ar("$('mode').value='aiWhite';$('difficulty').value='8';reset()");
 assert(ar('ai&&humanSide===-1&&s===1&&aiLevel===8&&scheduled===1'));
 assert(ar("SCGameSave.read('arcane').state.hand[1].length===4"));
 const original=ar('JSON.stringify({st,s,deck,hand,discard,turn,used,moved})');
 ar("st.b[52]='.';deck[1]=[];location.search='?resume=1';restoreArcane()");
 assert.equal(ar('JSON.stringify({st,s,deck,hand,discard,turn,used,moved})'),original);
 assert(ar('scheduled===2&&turn===1'));
 ar("$('mode').value='local';reset();st=move(st,s,legal(st,s)[0]);moved=true;checkpointArcane();revealed=true;restoreArcane()");
 assert(ar('moved&&turn===1&&hand[1].length===4&&!revealed'));
 // Test every side/level using the original engine and strategy projection.
 for(let side of [1,-1])for(let level=1;level<=10;level++){
  assert(ar(`(()=>{let actor=${side},ms=legal(st,actor),m=VariantAI.choose(arcStrategy,st,actor,ms,${level},()=>.5);return ms.some(x=>JSON.stringify(x)===JSON.stringify(m))&&!check(move(st,actor,m).b,actor)})()`));
 }
 console.log('PASS Arcane White AI initial schedule, level restore, exact board/deck/hand/turn resume without draw, local hand privacy, all 20 color/level legal selections');

 const h=context(),cs=read('chaos.html'),cr=h.run;
 for(const p of ['assets/interface/chaos-catalog.js','assets/interface/deck-composer.js'])vm.runInContext(read(p),h.c);
 cr(`let padCard=-1,fxBusy=false;const LastSpell={reset(){},snapshot(){return []},restore(){}},CardLens={hide(){}},Mist={active:()=>false,hidden:()=>false},SpellFX={hidden:new Set(['Ward','Fortify','Phoenix Rising'])};
 function paint(){}function recordPosition(){}function parityAlert(){}function histAdd(){}
 async function cast(k,t){let g=trial(k,t);if(!g)return false;let actor=G.s;G=g;G.hand[actor].splice(G.hand[actor].indexOf(k),1);G.discard[actor].push(k);G.used=true;return true}
 async function move(i,j){shift(G,i,j);G.moved=true;G.extra=null}
 function showDiscard(){throw Error('AI hand limit violation')}
 `+clip(cs,'let G=null, second=null','const histSquare=')+
 clip(cs,'const locked=k','function spellTone(k)')+clip(cs,'function end(){','function pieceArt(p)')+
 clip(cs,'function escapeExists(){','function recordPosition()')+
 clip(cs,'function chaosEvaluate','$(\'mode\').onchange'));
 cr("const a=DeckComposer.prebuilt(cards,'Temporal'),b=DeckComposer.prebuilt(cards,'Elemental');startMatch(a,b,true,0,9)");
 assert(cr('G.aiSide===0&&G.difficulty===9&&G.s===0&&G.turn[0]===1&&!G.hidden&&aiTimer!==null'));
 const snapshot=cr('JSON.stringify(G)');
 cr("G.b[52]=null;G.hand[0]=[];location.search='?resume=1';restoreChaos()");
 assert.equal(cr('JSON.stringify(G)'),snapshot);
 assert(cr('matchSetup.aiSide===0&&matchSetup.difficulty===9'));
 for(let side of [0,1])for(let level=1;level<=10;level++){
  cr(`startMatch(a,b,true,${side},${level});if(G.s!==${side}){G.s=${side};begin()}`);
  const before=cr('JSON.stringify(G.b)');
  await cr('aiTurn()');
  assert(cr(`G.s===${1-side}&&!aiRunning&&!fxBusy`),'AI must advance the turn '+side+'/'+level);
  assert.notEqual(cr('JSON.stringify(G.b)'),before);
  assert(cr('G.hand[1-G.s].filter(k=>!locked(k)).length<=8'));
 }
 cr("startMatch(a,b,false);G.hidden=false;shift(G,52,36);G.moved=true;checkpointChaos();G.b[36]=null;restoreChaos()");
 assert(cr('G.b[36]?.k==="p"&&G.b[36].c===3&&G.moved&&G.hidden&&G.turn[0]===1'));
 console.log('PASS Chaos White AI initial schedule, exact snapshot and match setup, 20 complete AI turns across both colors/levels using actual legal and spell rules, local privacy and no duplicate draw');
})().catch(e=>{console.error(e);process.exitCode=1});
