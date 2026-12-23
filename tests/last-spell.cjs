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

 const panel=page.locator('#lastSpell');
 const expectSpell=async(name,outcome)=>{
   assert.equal(await panel.locator('h2').innerText(),name);
   assert((await panel.innerText()).includes(outcome));
   assert.equal(await panel.locator('svg.art').count(),1);
 };
 for(const chaos of [false,true]){
   await page.goto(url+(chaos?'chaos.html':'arcane.html'));
   if(chaos){assert(!await panel.isVisible());await page.click('#auto');await page.click('#startgame')}
   assert(await panel.isVisible(),'desktop placeholder');
   assert((await panel.innerText()).includes('No public spell'));
   await run(async()=>{
     if(typeof G==='undefined'){
       hand[-1]=['Stasis'];hand[1]=['Haste'];s=-1;render();await cast('Stasis',48);s=1;render();
     }else{
       G.s=1;G.hand=[['Haste'],['Stasis']];paint();await cast('Stasis',[48]);G.s=0;paint();
     }
   });
   await expectSpell('Stasis','Resolved');
   const board=page.locator(chaos?'#liveboard':'#board');
   const hand=page.locator(chaos?'#hand .card':'#bottom .card').first();
   for(const [width,height] of [[1898,940],[1440,900],[1366,768],[1251,640],[1024,768],[980,640],[390,844],[320,568],[844,390]]){
     await page.setViewportSize({width,height});
     await run(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));await page.mouse.move(1,1);
     const r=await board.boundingBox();assert(Math.abs(r.x+r.width/2-width/2)<6,'centered '+width);
     if(width>=980){
       await hand.hover();const right=await page.locator('#spellLens').boundingBox();
       assert(right&&right.x>=r.x+r.width,'right rail '+width);
       if(width>=1251){const left=await panel.boundingBox();assert(left.x+left.width<=r.x);assert.equal(left.width,right.width)}
       assert((await page.locator('#spellLens').innerText()).includes('Haste'));
       const fits=await run(()=>{
         const box=e=>e.getBoundingClientRect();
         const wizards=Array.from(document.querySelectorAll('.sc-mage'),box);
         const separate=(a,b)=>a.right<=b.left||a.left>=b.right||a.top>=b.bottom||a.bottom<=b.top;
         return ['lastSpell','spellLens'].every(id=>{
           const el=document.getElementById(id),rect=box(el);
           if(!rect.width)return id==='lastSpell'&&innerWidth<1251;
           const art=el.querySelector('.art');
           return rect.left>=0&&rect.right<=document.documentElement.clientWidth&&rect.top>=0&&rect.bottom<=innerHeight&&
             el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1&&
             box(art).bottom<=box(art.parentElement.nextElementSibling).top+1&&
             wizards.every(w=>separate(w,rect));
         });
       });
       assert(fits,'Cards must fit beside the board and clear the wizards at '+width);
     }else{
       const button=page.locator('#lastSpellToggle');assert(!await panel.isVisible());
       await button.scrollIntoViewIfNeeded();
       const before=(await board.boundingBox()).y;
       await button.click();await expectSpell('Stasis','Resolved');
       const close=page.locator('#lastSpellSheet[open] button');
       const bounds=await close.boundingBox();assert(bounds&&bounds.y>=0&&bounds.y+bounds.height<=height);
       assert(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth));
       await close.click();await page.waitForSelector('#lastSpellSheet[open]',{state:'detached'});
       assert(Math.abs(before-(await board.boundingBox()).y)<2,'board scroll restored');
     }
   }
   await page.setViewportSize({width:1440,height:940});await expectSpell('Stasis','Resolved');
   await run(()=>{if(typeof G==='undefined'){ai=false;s=-1;render()}else{G.ai=false;G.s=1;paint()}});
   assert((await panel.innerText()).includes('No public spell'));
   await run(()=>{if(typeof G==='undefined'){s=1;render()}else{G.s=0;paint()}});await expectSpell('Stasis','Resolved');
   await run(()=>{
     if(typeof G==='undefined'){
       s=-1;revealed=true;used=false;hand[-1]=['Sanctuary'];render();selectCard(0);$('cancel').click();s=1;render();
     }else{
       G.s=1;G.hidden=false;G.used=false;G.hand[1]=['Sanctuary'];paint();$('hand').querySelector('.card').click();$('cancelspell').click();G.s=0;paint();
     }
   });await expectSpell('Stasis','Resolved');
   if(chaos){
     await run(async()=>{
       G.s=1;G.hand=[[],['Ward','Echo','Meteor']];paint();await cast('Ward',[8]);await cast('Echo',[9]);
       await cast('Meteor',[60]);G.s=0;paint();
     });await expectSpell('Stasis','Resolved');
     await run(()=>{new MutationObserver(()=>{const d=document.querySelector('#reactionDialog[open]');if(d)d.querySelector('#reactionChoices button')?.click()}).observe(document.getElementById('reactionDialog'),{attributes:true,attributeFilter:['open']})});
     for(const depth of [1,2,3]){
       await page.evaluate(async n=>{
         G.s=1;G.hand=[Array(Math.ceil(n/2)).fill('Counterspell'),['Sanctuary',...Array(Math.floor(n/2)).fill('Counterspell')]];paint();
         await cast('Sanctuary',[8]);G.s=0;paint();
       },depth);
       await expectSpell(depth===1?'Sanctuary':'Counterspell',depth%2?'Countered':'Resolved');
       await run(()=>{G.s=1;paint()});await expectSpell('Counterspell',depth===2?'Countered':'Resolved');
     }
     await page.click('#exitmatch');await page.getByRole('button',{name:'Return to decks',exact:true}).click();await page.waitForFunction(()=>$('match').hidden);assert(!await panel.isVisible());await page.click('#startgame');
   }else{
     await run(()=>{
       ai=false;s=1;revealed=true;used=false;hand[1]=['Sanctuary','Counterspell'];hand[-1]=['Counterspell'];render();
       window.chainTest=cast('Sanctuary',50);
     });
     for(let i=0;i<2;i++){
       await page.getByRole('button',{name:'Ready',exact:true}).click({timeout:4000});
       await page.getByRole('button',{name:'Cast Counterspell',exact:true}).click({timeout:4000});
     }
     await run(()=>window.chainTest);await expectSpell('Counterspell','Countered');
     await run(()=>{s=-1;render()});await expectSpell('Counterspell','Resolved');
     await run(async()=>{
       ai=true;s=1;hand[1]=['Sanctuary'];hand[-1]=['Counterspell'];used=false;render();
       const random=Math.random;try{Math.random=()=>0;await cast('Sanctuary',49)}finally{Math.random=random}
     });await expectSpell('Counterspell','Resolved');
     await run(()=>{ai=false;s=-1;render()});await expectSpell('Sanctuary','Countered');await run(()=>reset());
   }
   assert((await panel.innerText()).includes('No public spell'));
   console.log(chaos?'Chaos':'Arcane','opponent spell, privacy, chains, reset, layout and hover passed');
 }

 assert.deepEqual(errors,[]);
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
