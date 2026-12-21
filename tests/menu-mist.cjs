// Deterministic source-level regression tests, no browser dependency.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const read = p => fs.readFileSync(p, 'utf8');
const menu = read('index.html'), arcane = read('arcane.html'), chaos = read('chaos.html');
assert.match(menu, /id="arcaneMode"[^>]*>/);
assert.match(menu, /href="arcane.html"/);
assert.match(menu, /href="chaos.html"/);
assert(!arcane.includes('href=\'chaos.html\''));
assert(!arcane.includes('href="chaos.html"'));
assert(!chaos.includes('Return to Arcane'));
for(const p of [menu,arcane,chaos]){
  for(const [,file] of p.matchAll(/(?:src|href)="(assets\/[^" ?]+)/g)) assert(fs.existsSync(file),file);
}
assert(fs.existsSync('assets/menu/duel.webp'));
const image=fs.readFileSync('assets/menu/duel.webp');
assert.equal(image.toString('ascii',0,4),'RIFF');
assert.equal(image.toString('ascii',8,12),'WEBP');
const audio=fs.readFileSync('assets/audio/the-mist.wav');
assert.equal(audio.toString('ascii',0,4),'RIFF');
assert.equal(audio.readUInt16LE(22),2);
assert.equal(audio.readUInt32LE(24),48000);
assert.equal(audio.readUInt16LE(34),24);
assert.equal(audio.readUInt32LE(40)/(48000*2*3),2);
assert.equal(crypto.createHash('sha256').update(audio).digest('hex'),'4a58e36a63b363f4005f76bacc5a06fbf0b63da4abeee299021761e3e43b7bc2');
console.log('Page and asset links, WebP and exact 2 s approved Mist audio verified.');

function element() {
  const classes=new Set(), children=[],attrs={},listeners={};
  return {children,attrs,listeners,hidden:false,inert:false,style:{setProperty(){}},
    classList:{add:(...a)=>a.forEach(c=>classes.add(c)),remove:(...a)=>a.forEach(c=>classes.delete(c)),contains:c=>classes.has(c),toggle:(c,v)=>v?classes.add(c):classes.delete(c)},
    setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k],
    appendChild:e=>children.push(e),append:e=>children.push(e),replaceChildren:()=>children.splice(0),
    addEventListener:(n,f)=>listeners[n]=f,querySelector:()=>children[0],querySelectorAll:()=>children,
    focus(){this.focused=true}
  };
}
function menuFixture({returning=false,reduced=false,seen=false}={}){
  const ids=Object.fromEntries(['titleScreen','modeChoices','skipIntro','embers'].map(k=>[k,element()]));
  ids.skipIntro.hidden=true;ids.modeChoices.children.push(element(),element());
  const events={},timers=[],state=new Map(seen?[['summoning-title-intro-seen-v1','yes']]:[]);
  const doc={getElementById:id=>ids[id],createElement:element,addEventListener:(k,v)=>events[k]=v,activeElement:null};
  const context=vm.createContext({document:doc,matchMedia:()=>({matches:reduced,addEventListener(){}}),URLSearchParams,
    location:{search:returning?'?menu=1':''},sessionStorage:{getItem:k=>state.get(k),setItem:(k,v)=>state.set(k,v)},
    navigator:{},addEventListener(){},setTimeout:(f,n)=>(timers.push({f,n}),1),clearTimeout(){}});
  vm.runInContext(read('assets/menu/menu.js'),context);
  return {ids,events,timers,state,doc};
}
{
  const {ids,timers,state}=menuFixture();
  assert(ids.titleScreen.classList.contains('intro')&&ids.modeChoices.inert&&!ids.skipIntro.hidden);
  assert.equal(ids.embers.children.length,42);assert.equal(timers[0].n,4100);
  timers[0].f();
  assert(!ids.titleScreen.classList.contains('intro')&&!ids.modeChoices.inert&&ids.skipIntro.hidden);
  assert.equal(state.get('summoning-title-intro-seen-v1'),'yes');assert.equal(ids.embers.children.length,0);
}
for(const props of [{returning:true},{reduced:true},{seen:true}]){
  const {ids,timers}=menuFixture(props);assert.equal(timers.length,0);assert(!ids.modeChoices.inert);
}
{
  const {ids,events}=menuFixture();let prevented=false;events.keydown({key:'Escape',preventDefault(){prevented=true}});
  assert(prevented&&!ids.modeChoices.inert);
}
{
  const {ids,doc}=menuFixture();doc.activeElement=ids.skipIntro;ids.skipIntro.listeners.click();
  assert(ids.skipIntro.hidden&&ids.modeChoices.children[0].focused);
}
{
  const button=element(),events={},dest=[];let dialog=false;
  vm.runInNewContext(read('assets/menu/return-menu.js'),{location:{replace:v=>dest.push(v)},document:{querySelectorAll:()=>[button],querySelector:()=>dialog?{}:null,addEventListener:(k,v)=>events[k]=v}});
  const escape=()=>events.keydown({key:'Escape',repeat:false,defaultPrevented:false,preventDefault(){}});
  dialog=true;escape();assert.equal(dest.length,0);
  dialog=false;escape();button.listeners.click({preventDefault(){}});
  assert.deepEqual(dest,['index.html?menu=1','index.html?menu=1']);
}
console.log('Intro completion, skip, focus, reduced motion, return path and modal guard passed.');

(async()=>{
  const ids=Object.fromEntries(['liveboard','mistClock','viewLastTurn'].map(k=>[k,element()]));
  const recordings=[],history=[],reactions=[],settles=[];
  let now=1000000,counterChoice=true;
  const fakeDate={now:()=>now};
  class Audio {
    constructor(path){this.path=path;recordings.push(this)}
    play(){this.playing=(this.playing||0)+1;return Promise.resolve()}
    pause(){this.paused=true}
  }
  const ctx=vm.createContext({document:{createElementNS:element},$:(id)=>ids[id],Date:fakeDate,Audio,
    console,fxArrow:async()=>{},counterVisual:async(...args)=>reactions.push(args),
    counterPrompt:async()=>counterChoice,SpellFX:{hidden:new Set()},LastSpell:{settle:(...args)=>settles.push(args)},
    histDiff:()=>[],histAdd:(...args)=>history.push(args),paint:()=>vm.runInContext('Mist.paint(G,Array.from({length:64},(_,i)=>G.ai||G.s===0?i:63-i))',ctx)});
  const source=(start,end)=>chaos.slice(chaos.indexOf(start),chaos.indexOf(end,chaos.indexOf(start)));
  vm.runInContext(read('assets/interface/chaos-catalog.js')+';'+read('assets/interface/mist.js'),ctx);
  vm.runInContext('let G, paritySound=true, spell, targets;'+source('const validDeck=','function startMatch')+source('const locked=','function spellTone')+source('async function cast(k,t)','function end(){'),ctx);
  const run=(expr)=>vm.runInContext(expr,ctx);
  assert.equal(run('cards.find(c=>c.name==="The Mist").max'),2);
  assert.equal(run('cards.find(c=>c.name==="The Mist").group'),7);
  assert(run('castSteps[cards.findIndex(c=>c.name==="The Mist")].includes("five-minute")'));
  assert.equal(run('arity("The Mist")'),0);
  const legalDeck=run('(()=>{let d={"The Mist":2};let l=cards.find(c=>c.group===7&&c.name!=="The Mist");d[l.name]=Math.min(2,l.max);let l2=cards.find(c=>c.group===7&&c.name!=="The Mist"&&c.name!==l.name);if(d[l.name]===1)d[l2.name]=1;for(let c of cards.filter(c=>c.group!==7)){let n=40-Object.values(d).reduce((a,b)=>a+b,0);if(n<=0)break;d[c.name]=Math.min(c.max,n)}return d})()');
  ctx.decks=legalDeck;
  assert(run('validDeck(decks)'));
  const withThree={...legalDeck,'The Mist':3};let normal=Object.keys(withThree).find(k=>run('cards.find(c=>c.name==='+JSON.stringify(k)+').group')!==7&&withThree[k]>0);withThree[normal]--;
  ctx.invalid=withThree;assert(!run('validDeck(invalid)'));
  assert(run('Mist.art().includes("mist-card-roll")&&Mist.art().includes("mist-lightning")'));
  const init=()=>run(`G={b:Array(64).fill(null),s:0,turn:[1,1],hand:[["The Mist"],[]],discard:[[],[]],grave:[[],[]],done:false,ai:false,hidden:false};G.b[60]=pc("k",0,60);G.b[4]=pc("k",1,4);G.b[28]=pc("n",0,28);G.b[28].c=2;G.b[11]=pc("p",1,11);G.b[8]=pc("p",1,8);`);
  init();
  assert(await run('cast("The Mist",[])'));
  assert(run('G.used&&G.discard[0].includes("The Mist")&&G.mistUntil===Date.now()+300000&&Mist.active(G)'));
  assert(run('Mist.visible(G,0).has(11)&&!Mist.hidden(G,11,0)&&Mist.hidden(G,8,0)'));
  assert(!ids.mistClock.hidden&&ids.mistClock.textContent.includes('5:00')&&ids.viewLastTurn.disabled);
  assert(ids.liveboard.children.at(-1).innerHTML.includes('mist-contours'));
  assert.equal(recordings[0].path,'assets/audio/the-mist.wav?v=0.5.6');assert.equal(recordings[0].playing,1);
  now+=120000;run('Mist.clock(G)');assert(ids.mistClock.textContent.includes('3:00'));
  now+=180000;run('Mist.paint(G,Array.from({length:64},(_,i)=>i))');assert(ids.mistClock.hidden&&!ids.viewLastTurn.disabled);
  init();run('G.hand[1]=["Counterspell"]');assert(await run('cast("The Mist",[])'));
  assert(run('!Mist.active(G)&&G.discard[1].includes("Counterspell")'));assert.equal(reactions.length,1);
  init();run('G.hand[0].push("Counterspell");G.hand[1]=["Counterspell"]');
  assert(await run('cast("The Mist",[])'));assert(run('Mist.active(G)'));assert.equal(reactions.length,3);
  console.log('Mist catalog, legal deck, waiting-knight attack reveal, hidden enemy, 5-minute timer, expiry, sound request and Counterspell parity passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
