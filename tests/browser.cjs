const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:940}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))});
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 const url=process.env.URL||'http://127.0.0.1:8731/';
 const run=fn=>page.evaluate(fn);

 for(const [file,version] of [['arcane.html','v0.6.12'],['chaos.html','v0.5.20']]){
  await page.goto(url+file+'?new=1');assert((await page.locator('body').innerText()).toLowerCase().includes(version));
  if(file==='chaos.html'){await page.click('#auto');await page.click('#startgame');await page.click('#parityUpdates')}
  else await page.click('#updates');
  assert((await page.locator('dialog[open]').innerText()).toLowerCase().includes(version));
 }
for(const file of ['arcane.html','chaos.html']){
  await page.goto(url+file+'?new=1');
  const card=page.locator('.card').first(); await card.hover();
  const rail=page.locator(file==='chaos.html'?'#spellLens':'#readingCard');
  assert(await rail.isVisible(),file+' preview');
  assert((await rail.innerText()).includes(await card.locator('strong,.cardname').first().innerText()));
  if(file==='chaos.html')assert((await rail.boundingBox()).x >= (await run(()=>(document.querySelector('#cards')||document.querySelector('#board')).getBoundingClientRect().right)));
  await page.mouse.move(1,1); assert(!(await rail.isVisible()));
 }

 await page.goto(url+'chaos.html?new=1');
 assert.equal(await page.locator('#cards .card').count(),57);
 assert.equal(await page.locator('#category').count(),1);
 await page.selectOption('#category','legend');assert.equal(await page.locator('#cards .card').count(),6);
 await page.selectOption('#category','all');await page.fill('#search','horizontal');
 assert.equal(await page.locator('#cards .card strong').innerText(),'Firewall');

 await page.locator('#cards button').filter({hasText:'+'}).first().click();assert.equal(await run(()=>total()),1);
 await page.locator('#cards button').filter({hasText:'−'}).first().click();assert.equal(await run(()=>total()),0);
 await page.fill('#search','');await page.hover('#draftBox');await page.fill('#name','Ember');await page.click('#auto');
 const built=await run(()=>validDeck(deck)&&JSON.stringify(deck));assert(built);
 await page.click('#save');await page.reload();if(!await page.locator('#library').evaluate(e=>e.open))await page.click('#library summary');await page.hover('#saved .deck-case');await page.getByRole('button',{name:'Load',exact:true}).click();
 assert.equal(await run(()=>JSON.stringify(deck)),built);await page.click('#startgame');
 assert.equal(await page.locator('#liveboard .sq').count(),64);console.log('Workshop filters, add/remove, save, reload, start');

 await page.goto(url+'chaos.html?new=1');await page.click('#auto');await page.click('#startgame');
 assert(await run(()=>{
   G.reps={};G.b[22]={wall:true,life:3,appearance:'Firewall'};recordPosition();
   G.b[22].appearance='Mirror Image';recordPosition();
   return Object.keys(G.reps).length===1;
 }),'visual metadata must not change repetition');

 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const file of ['arcane.html','chaos.html']){
   await page.goto(url+file+'?new=1');
   const chaos=file==='chaos.html';
   if(chaos){
     assert.equal(await run(()=>document.documentElement.scrollWidth),390);
     await page.click('#auto');await page.click('#startgame');
     await run(()=>{G.hand[0]=['Dimensional Rift','Temporal Reversal','Awakening','Counterspell','Black Hole','Army of the Fallen','Resurrection'];paint()});
   }else await run(()=>{hand[1]=[...names,'Haste'];render()});
   const first=page.locator(chaos?'#hand .card':'#bottom .card').first();
   assert.equal(await run(()=>document.documentElement.scrollWidth),390);
   assert(await first.evaluate(e=>e.clientWidth>=(document.getElementById("match")?72:40)),'hand readability');
   assert.equal(await first.evaluate(e=>e.querySelector('svg').getAnimations({subtree:true}).length),0);
   await first.scrollIntoViewIfNeeded();
   const rect=await first.boundingBox();
   const session=await page.context().newCDPSession(page);
   await session.send('Emulation.setTouchEmulationEnabled',{enabled:true});
   await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x+25,y:rect.y+30}]});
   await page.waitForTimeout(620);
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   assert(await page.locator('#readingCard').isVisible());
   assert(!(await page.locator('#spellLens').isVisible()));
   await session.send('Emulation.setTouchEmulationEnabled',{enabled:false});await session.detach();
 }
 await page.emulateMedia({reducedMotion:'no-preference'});await page.setViewportSize({width:1440,height:940});
 console.log('Mobile touch preview, hand readability, reduced motion');

 await page.goto(url+'arcane.html?new=1');
 await run(()=>{padActive=true;padAction(5);padPaint()});
 assert(await page.locator('#readingCard').isVisible());
 await run(()=>padAction(3));assert(await page.locator('#cardInfo').isVisible());
 await page.goto(url+'chaos.html?new=1');
 await page.click('#auto');await page.click('#startgame');
 await run(()=>{
   const pad={buttons:Array.from({length:17},(_,i)=>({pressed:i===5})),axes:[0,0]};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
 });
 await page.waitForTimeout(180);
 assert(await page.locator('#readingCard').isVisible());
 await run(()=>{G.hidden=true;paint();navigator.getGamepads()[0].buttons[3].pressed=true});
 await page.waitForTimeout(120);
 assert(!(await page.locator('#readingCard').isVisible()));assert(!(await page.locator('#inspect').isVisible()));
 console.log('Controller focus and hidden-hand inspection guard');

 await page.goto(url+'arcane.html?new=1');
 await page.selectOption('#mode','local');await page.click('#new');
 await page.locator('#bottom .back').first().click();
 await page.click('#sq52');await page.click('#sq36');
 await page.waitForFunction(()=>moved&&!busy);
 assert(await run(()=>st.b[36]==='P'&&st.c[36]>0));
 await page.click('#end');await page.waitForFunction(()=>s===-1);
 assert.equal(await page.locator('#bottom .card').count(),0);
 await page.goto(url+'chaos.html?new=1');
 await page.selectOption('#mode',{index:1});
 for(let i=0;i<2;i++){await page.click('#auto');await page.click('#startgame')}
 assert.equal(await page.locator('#hand .card').count(),0);
 await page.click('#reveal');
 await page.click('[data-square="52"]');await page.click('[data-square="36"]');
 await page.waitForFunction(()=>G.moved&&!fxBusy);
 assert(await run(()=>G.b[36].k==='p'&&G.b[36].c>0&&G.history.at(-1).replay));
 await page.click('#endturn');
 assert(await run(()=>G.s===1&&G.hidden&&$('liveboard').firstElementChild.dataset.square==='63'));
 await page.click('#viewLastTurn');await page.waitForFunction(()=>$('lastReplay').naturalWidth>0);
 console.log('Two-player starts, e2–e4, countdown, hidden handoff, Chaos rotation and replay');

 await page.goto(url+'chaos.html?new=1');
 await page.click('#auto');await page.click('#startgame');
 await run(async()=>{
  G.hand=[['Blink'],[]];paint();await cast('Blink',[48,40]);
  if(!document.querySelector('.castLight .traveller'))throw Error('missing movement ghost');
  if(!G.b[40]||G.b[48])throw Error('blink placement');
 });
 await page.waitForTimeout(1500);
 assert.equal(await page.locator('.castLight').count(),0);

 await page.goto(url+'chaos.html?new=1');
 await run(()=>{paritySound=false;cards.forEach((c,i)=>preview(c,i));});
 await page.waitForTimeout(550);
 console.log('Collection demonstrations exercised');

 await page.goto(url+'chaos.html?new=1');
 assert.equal(await run(async()=>{
   let count=0;
   for(const {name} of cards.filter(c=>c.name!=='The Mist')){
     const offline=new OfflineAudioContext(1,16000,16000);
     SpellAudio.play(offline,name);
     const wave=(await offline.startRendering()).getChannelData(0);
     const peak=wave.reduce((max,x)=>Math.max(max,Math.abs(x)),0);
     if(peak>.001&&peak<1)count++;else throw Error(name+' peak '+peak);
   }return count;
 }),56);console.log('Offline Web Audio: 56 non-silent renders below clipping');

 await page.goto(url+'arcane.html?new=1');
 await run(async()=>{
   for(const name of names){
     if(name==='Counterspell')continue;
     reset();hand[1]=[name];hand[-1]=[];
     const i=name==='Awakening'?-1:['Stasis','Dispel'].includes(name)?8:48;
     if(i<0)st.c[48]=2;else if(['Haste','Dispel'].includes(name))st.c[i]=2;
     render();await cast(name,i);
     if(!discard[1].includes(name)||!document.querySelector('.castLight[data-spell="'+name+'"]')&&name!=='Awakening')throw Error(name);
     if(name==='Awakening'&&st.c[48]!==1)throw Error('awakening');
   }
   reset();hand[1]=['Haste'];hand[-1]=['Counterspell'];st.c[48]=2;render();
   const random=Math.random;try{Math.random=()=>0;await cast('Haste',48)}finally{Math.random=random}
   if(!discard[-1].includes('Counterspell')||st.c[48]!==2)throw Error('Arcane cancel');
 });console.log('Arcane controlled casts and cancellation');

 await page.goto(url+'chaos.html?new=1');
 await page.evaluate(()=>{new MutationObserver(()=>{const d=document.querySelector('#reactionDialog[open]');if(d)d.querySelector('#reactionChoices button')?.click()}).observe(document.getElementById('reactionDialog'),{attributes:true,attributeFilter:['open']})});
 await page.click('#auto');await page.click('#startgame');
 const played=await run(async()=>{
   const tested=[];
   paritySound=false;
   const initial=clone(G);
   const originalCounter=counterVisual;
   let observedCounters=[];
   counterVisual=async(...args)=>{
     const animation=originalCounter(...args);
     const title=document.querySelector('.counterTitle');
     if(!title||title.querySelector('.counterWord')?.textContent!=='COUNTERSPELL')throw Error('missing counter title');
     if(document.querySelectorAll('.counterTitle').length!==1)throw Error('overlapping counters');
     observedCounters.push(args[0]);await animation;
   };
   // Keep the live cast, trial, counter, history and paint paths; supply controlled positions.
   async function exercise(k,t,count=0,ward=false){
     observedCounters=[];G=clone(initial);G.ai=false;G.hidden=false;G.turn[0]=7;
     G.b=Array(64).fill(null);
     for(const [i,p,s] of [[60,'k',0],[4,'k',1],[35,'p',0],[36,'r',0],[27,'p',1],[26,'p',1]])G.b[i]=pc(p,s,i);
     G.b[35].i=51;G.b[27].w=+ward;
     G.b[35].c=+['Haste','Time Collapse','Awakening','Echo'].includes(k);
     if(['Dispel','Slow','Lightning Strike'].includes(k))G.b[27].c=2;
     if(['Purify','Remove Enchantment'].includes(k))G.b[35].f=1;
     G.hand=[[k],['Slow']];G.discard=[['Blink'],[]];G.grave[0]=['p','p','p','n'].map(p=>pc(p,0,48));
     G.last='Haste';G.prev={i:19,j:27,p:clone(G.b[27]),q:null};
     if(count)G.hand[1].push('Counterspell');if(count===2)G.hand[0].push('Counterspell');
     paint();document.querySelectorAll('.castLight').forEach(e=>e.remove());
     if(!await cast(k,t))throw Error('failed '+k+' '+t);
     const layers=[...document.querySelectorAll('.castLight')];
     const names=layers.map(e=>e.dataset.spell);
     const hits=[...new Set(layers.flatMap(e=>[...e.querySelectorAll('[data-at]')].map(x=>+x.dataset.at)))].sort((a,b)=>a-b);
     if(count){if(observedCounters.length!==count || names.includes(k)!==(count===2) || G.b[35].c!==count%2)throw Error('counter parity');return}
     if(!layers.length)throw Error('missing '+k);
     if(ward){if(names.includes('Meteor')||!G.b[27]||G.b[27].w)throw Error('ward');return}
     if(SpellFX.hidden.has(k)&&(hits.length||names.includes(k)||G.log.includes(k)))throw Error('secret '+k);
     const expected={Firewall:[16,17,18],'Dimensional Rift':[16,17,24,25],'Mirror Image':[16],Portal:[16,17],
       'Gravity Well':[27,28],Blink:[34,35],Transposition:[35,36],Awakening:[35],Echo:[35],Blizzard:[26,27],
       'Raise Dead':[48],'Temporal Reversal':[19,27],Apocalypse:[27,28,35,36],Guardian:[35,36],Earthquake:[18,19,20,26,27,28,34,35,36]};
     if(expected[k]&&String(hits)!==String(expected[k]))throw Error(k+' hit '+hits);
     tested.push(k);
   }
   for(const {name:k} of cards){
     if(k==='Counterspell'||k==='The Mist')continue;
     const specific={Blink:[35,34],Recall:[35,51],Gust:[27,28],'Mind Control':[26,34],'Gravity Well':[27,28],Transposition:[35,36],Mimic:[35,36],Portal:[16,17],Phantom:[36],Guardian:[36],Firewall:[16],'Dimensional Rift':[16],'Mirror Image':[16]};
     const hostile=['Slow','Stasis','Eternal Prison','Banishment','Possession','Frostbite','Lightning Strike','Chain Lightning','Earthquake','Meteor','Polymorph','Dispel','Black Hole'];
     await exercise(k,specific[k]||(zero.has(k)?[]:[hostile.includes(k)?27:35]));
   }
   await exercise('Haste',[35],1);await exercise('Haste',[35],2);await exercise('Meteor',[27],0,true);
   return tested.length;
 });
 assert.equal(played,55);console.log('Chaos:',played,'controlled resolutions, odd/even Counterspell and Ward');

 await page.goto(url+'chaos.html?new=1'); await page.click('#auto');await page.click('#startgame');
 await run(async()=>{
   G.hand=[['Black Hole'],[]];G.turn[0]=6;G.b[27]=pc('p',1,27);G.b[27].fort=1;G.b[28]=pc('p',1,28);paint();
   await cast('Black Hole',[27]);
   if(!G.b[27]||G.b[28]||!document.querySelector('[data-spell="Fortify"] [data-at="27"]'))throw Error('missing destruction protection reveal');
 });

 await page.goto(url+'chaos.html?new=1');
 await run(()=>{
   const legends=cards.filter(c=>c.group===7);
   legends.forEach(c=>add(c));if(legendary()!==2)throw Error('legendary limit');
   for(let i=0;i<=cards[0].max;i++)add(cards[0]);if(deck.Haste!==cards[0].max)throw Error('quantity');
   $('clear').click();$('auto').click();$('startgame').click();
   G.hand[1]=['Stasis'];G.draw[1].push('Stasis');G.hand[0]=['Blink'];paint();
   $('paritySound').click();if(paritySound)throw Error('mute');
 });
 await page.click('[data-square="52"]');await page.click('[data-square="36"]');
 await page.waitForFunction(()=>G.moved&&!fxBusy);await page.click('#endturn');
 await page.waitForFunction(()=>G.s===0&&G.turn[0]===2,null,{timeout:10000});
 assert(await run(()=>G.history.some(x=>x.actor===1&&x.kind==='spell')&&!paritySound));
 assert.equal(await page.locator('#lastSpell h2').innerText(),'Stasis');
 await page.goto(url+'arcane.html?new=1');
 await run(()=>{hand[-1]=[];deck[-1]=[];hand[1]=['Haste'];render();$('sound').click()});
 await page.click('#sq52');await page.click('#sq36');await page.waitForFunction(()=>moved&&!busy);await page.click('#end');
 await page.waitForFunction(()=>turn===3&&s===1&&!busy,null,{timeout:10000});
 assert(await run(()=>!soundOn));
 console.log('AI reply in each mode, sound toggles, quantity and legendary limits');

 assert.deepEqual(errors,[]);
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
