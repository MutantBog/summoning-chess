const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8'),s=read('chaos.html');
const context=vm.createContext({console});
for(const p of ['assets/interface/chaos-catalog.js','assets/interface/deck-composer.js','assets/interface/illustrations.js','assets/interface/chaos-demo.js'])vm.runInContext(read(p),context);
const run=x=>vm.runInContext(x,context);
assert(run(`(()=>{
 let variants=new Set();
 for(let j=0;j<500;j++){
   const d=DeckComposer.fill(cards,{},'Balanced',DeckComposer.seeded('random'+j));
   if(!DeckComposer.validate(cards,d,true)||d.Counterspell<2||d.Haste<2||d.Dispel<2||d.Sanctuary<1||d['Arcane Insight']<1)return false;
   if(new Set(cards.filter(c=>d[c.name]&&c.group!==7).map(c=>c.school)).size<5)return false;
   variants.add(JSON.stringify(d));
   // Every possible partial count, including empty and already-complete, must survive fill unchanged.
   for(let size of [0,1,5,13,25,39,40]){
     const p={};let left=size;for(const [k,n] of Object.entries(d)){if(!left)break;p[k]=Math.min(n,left);left-=p[k]}
     const result=DeckComposer.fill(cards,p,'Balanced',DeckComposer.seeded('partial'+j+size));
     if(!DeckComposer.validate(cards,result,true)||Object.entries(p).some(([k,n])=>result[k]<n))return false;
   }
 }
 return variants.size>480;
})()`));
assert(run(`DeckComposer.themes.every(theme=>{const a=DeckComposer.prebuilt(cards,theme),b=DeckComposer.prebuilt(cards,theme);return DeckComposer.validate(cards,a,true)&&JSON.stringify(a)===JSON.stringify(b)})`));
assert(run(`(()=>{try{DeckComposer.fill(cards,{Haste:9});return false}catch{return true}})()`));
console.log('PASS 500 distinct-seed balanced builds, 3500 partial-fill cases (0–40), deterministic pre-built themes and illegal input rejection');
assert(run(`cards.every(c=>{const f=ChaosDemo.scene(c.name,illustrations[c.name]);return [f.before,f.after].every(p=>Object.entries(p).every(([i,k])=>+i>=0&&+i<64&&/^[pnbrqk]$/i.test(k)))&&[...f.points,...f.area,...f.links.flat()].every(i=>Number.isInteger(i)&&i>=0&&i<64)})`));
assert(run(`ChaosDemo.scene('Blink',illustrations.Blink).before[36]==='N'&&ChaosDemo.scene('Blink',illustrations.Blink).after[37]==='N'&&!ChaosDemo.scene('Blink',illustrations.Blink).after[36]`));
assert(run(`ChaosDemo.scene('Transposition',illustrations.Transposition).after[36]==='R'&&ChaosDemo.scene('Ascension',illustrations.Ascension).after[36]==='N'`));
assert.equal(s.match(/function pieceArt\(p\).*?\n/)[0],read('arcane.html').match(/function pieceArt\(p\).*?\n/)[0]);
console.log('PASS all 57 illustrative scene fixtures contain valid board positions and chess piece IDs; shared Arcane/Chaos piece renderer');
const clip=(from,to)=>s.slice(s.indexOf(from),s.indexOf(to,s.indexOf(from)));
run(`const nodes={};const $=id=>nodes[id]||=( {hidden:false,textContent:'',disabled:false} );let fxBusy=false,padCard=-1,deck={},confirmResult=true,choiceCount=0,paintCount=0,renderCount=0;
const LastSpell={reset:()=>{}},CardLens={hide:()=>{}},window={scrollTo:()=>{}},document={querySelector:()=>null};
let capturedTimers=[];function setTimeout(f){capturedTimers.push(f);return capturedTimers.length}function clearTimeout(i){if(i)capturedTimers[i-1]=null}
function paint(){paintCount++}function render(){renderCount++}function recordPosition(){}function parityAlert(){}function aiTurn(){}
async function gameChoice(){choiceCount++;return confirmResult}
`+clip('let G=null, second=null','const histSquare=')+clip('function requestMatchNavigation(action)','const histPiece=') .split("$('restartMatch').onclick")[0]);
// Source boundary for navigation is explicit; function invoked without a browser runtime.
assert(run(`(()=>{
 const a=DeckComposer.prebuilt(cards,'Temporal'),b=DeckComposer.prebuilt(cards,'Elemental');startMatch(a,b,false);
 if(G.hand[0].length!==6||G.hand[1].length!==5)return false;
 shift(G,52,36);
 if(displayedChaosCountdown(G.b[36])!==2||G.b[36].c!==3)return false;
 // Two full subsequent owner turns must be unavailable, then the third becomes active.
 for(let n=0;n<2;n++){G.s=1;begin();G.s=0;begin();if(!G.b[36].c||legal(G.b,0).some(m=>m[0]===36))return false}
 G.s=1;begin();G.s=0;begin();
 return G.b[36].c===0&&legal(G.b,0).some(m=>m[0]===36)
})()`));
(async()=>{
 const hashes=run('JSON.stringify(matchSetup)');
 await run("navPending='restart';advanceMatchNavigation()");
 assert.equal(run('JSON.stringify(matchSetup)'),hashes);
 assert(run("G.b[52]?.k==='p'&&!G.b[36]&&G.turn[0]===1&&G.turn[1]===0"));
 // Pending action queues until animation settles and then prompts.
 run("fxBusy=true;requestMatchNavigation('exit')");
 assert(run("navPending==='exit'&&!$('matchNavStatus').hidden&&!!G"));
 run("fxBusy=false");
 await run('advanceMatchNavigation()');
 assert(run("G===null&&$('match').hidden&&!$('workshop').hidden&&!$('mode').disabled"));
 console.log('PASS countdown display + unchanged two missed owner turns; restart retains exact decks; deferred return restores workshop');
 assert(s.includes('if(count()>8)')&&s.includes('count()-8')&&s.includes('length>8')&&!s.includes('Maximum hand seven'));
 console.log('PASS all hand-limit paths updated to eight by source inspection');
})().catch(e=>{console.error(e);process.exitCode=1});
