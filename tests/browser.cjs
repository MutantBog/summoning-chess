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
for(const file of ['index.html','chaos.html']){
  await page.goto(url+file);
  const card=page.locator('.card').first(); await card.hover();
  const rail=page.locator('#spellLens');
  assert(await rail.isVisible(),file+' preview');
  assert((await rail.innerText()).includes(await card.locator('strong,.cardname').first().innerText()));
  assert((await rail.boundingBox()).x >= (await run(()=>(document.querySelector('#cards')||document.querySelector('#board')).getBoundingClientRect().right)));
  await page.mouse.move(1,1); assert(!(await rail.isVisible()));
 }

 await page.goto(url+'chaos.html');
 assert.equal(await run(async()=>{
   let count=0;
   for(const {name} of cards){
     const offline=new OfflineAudioContext(1,16000,16000);
     SpellAudio.play(offline,name);
     const wave=(await offline.startRendering()).getChannelData(0);
     const peak=wave.reduce((max,x)=>Math.max(max,Math.abs(x)),0);
     if(peak>.001&&peak<1)count++;else throw Error(name+' peak '+peak);
   }return count;
 }),56);console.log('Offline Web Audio: 56 non-silent renders below clipping');

 await page.goto(url+'index.html');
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

 await page.goto(url+'chaos.html');
 page.on('dialog',dialog=>dialog.accept());
 await page.click('#auto');await page.click('#startgame');
 const played=await run(async()=>{
   const tested=[];
   paritySound=false;
   const initial=clone(G);
   // Keep the live cast, trial, counter, history and paint paths; supply controlled positions.
   async function exercise(k,t,count=0,ward=false){
     G=clone(initial);G.ai=false;G.hidden=false;G.turn[0]=7;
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
     if(!layers.length)throw Error('missing '+k);
     if(count){if(names.filter(n=>n==='Counterspell').length!==count || names.includes(k)!==(count===2) || G.b[35].c!==count%2)throw Error('counter parity');return}
     if(ward){if(names.includes('Meteor')||!G.b[27]||G.b[27].w)throw Error('ward');return}
     if(SpellFX.hidden.has(k)&&(hits.length||names.includes(k)||G.log.includes(k)))throw Error('secret '+k);
     const expected={Firewall:[16,17,18],'Dimensional Rift':[16,17,24,25],'Mirror Image':[16],Portal:[16,17],
       'Gravity Well':[27,28],Blink:[34,35],Transposition:[35,36],Awakening:[35],Echo:[35],Blizzard:[26,27],
       'Raise Dead':[48],'Temporal Reversal':[19,27],Apocalypse:[27,28,35,36],Guardian:[35,36],Earthquake:[18,19,20,26,27,28,34,35,36]};
     if(expected[k]&&String(hits)!==String(expected[k]))throw Error(k+' hit '+hits);
     tested.push(k);
   }
   for(const {name:k} of cards){
     if(k==='Counterspell')continue;
     const specific={Blink:[35,34],Recall:[35,51],Gust:[27,28],'Mind Control':[26,34],'Gravity Well':[27,28],Transposition:[35,36],Mimic:[35,36],Portal:[16,17],Phantom:[36],Guardian:[36],Firewall:[16],'Dimensional Rift':[16],'Mirror Image':[16]};
     const hostile=['Slow','Stasis','Eternal Prison','Banishment','Possession','Frostbite','Lightning Strike','Chain Lightning','Earthquake','Meteor','Polymorph','Dispel','Black Hole'];
     await exercise(k,specific[k]||(zero.has(k)?[]:[hostile.includes(k)?27:35]));
   }
   await exercise('Haste',[35],1);await exercise('Haste',[35],2);await exercise('Meteor',[27],0,true);
   return tested.length;
 });
 assert.equal(played,55);console.log('Chaos:',played,'controlled resolutions, odd/even Counterspell and Ward');

 assert.deepEqual(errors,[]);
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
