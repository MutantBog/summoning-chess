// Intended for the owner's functioning Chromium on Omarchy; not a release gate pass until executed.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu','--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:940}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const url=process.env.URL||'http://127.0.0.1:8731/chaos.html';
  const go=()=>p.goto(url.endsWith('/')?url+'chaos.html':url);
  const run=fn=>p.evaluate(fn);
  await go();
  assert(await p.locator('#draftArt').evaluate(e=>Math.abs(e.offsetWidth/e.offsetHeight-5/7)<0.025&&e.offsetWidth<=180),'draft deck uses portrait card proportions');

  await p.selectOption('#newDeckKind','prebuilt');await p.selectOption('#theme','Temporal');await p.click('#prebuilt');
  assert(await run(()=>validDeck(deck)));
  await p.selectOption('#newDeckKind','custom');
  await p.locator('#cards .plus').first().click();const partial=await run(()=>({...deck}));
  await p.click('#fill');assert(await run(()=>validDeck(deck)));
  const complete=await run(()=>({...deck}));for(const [k,n] of Object.entries(partial))assert(complete[k]>=n);
  for(let i=0;i<5;i++){
    await p.hover('#draftBox');await p.fill('#name','Test deck '+i);await p.click('#save');
    if(i<4){await p.selectOption('#newDeckKind','custom');await p.click('#auto')}
  }
  assert.equal(await p.locator('#saved .deck-case').count(),5);
  assert(await p.locator('#saved .deck-cover').evaluateAll(es=>es.every(e=>Math.abs(e.offsetWidth/e.offsetHeight-5/7)<0.025)),'saved deck covers use portrait card proportions');
  await p.selectOption('#newDeckKind','custom');await p.click('#auto');await p.hover('#draftBox');await p.fill('#name','Sixth');await p.click('#save');
  assert.match(await p.locator('#msg').innerText(),/Five decks/);
  await p.reload();assert.equal(await p.locator('#saved .deck-case').count(),5);assert(await p.locator('#saved').isVisible());
  await p.locator('#saved .deck-cover').first().click();assert(await run(()=>validDeck(deck)));
  await run(()=>{window.demoSounds=[];spellTone=k=>demoSounds.push(k)});
  await p.locator('#cards .card').filter({has:p.locator('strong',{hasText:'Haste'})}).first().getByRole('button',{name:'Preview'}).click();
  assert(await p.locator('#board .demo-piece svg').count()>0);assert(await run(()=>demoSounds.includes('Haste')));
  await p.locator('#cards .card').filter({has:p.locator('strong',{hasText:'Blink'})}).first().getByRole('button',{name:'Preview'}).click();
  await p.waitForTimeout(350);assert(await p.locator('[data-demo-square="37"] .demo-piece svg').count());
  await p.click('#startgame');const original=await run(()=>JSON.stringify(matchSetup));
  assert(await run(()=>{
    const gradients=[...document.querySelectorAll('[data-sc-piece-gradient]')];
    const ids=gradients.map(e=>e.id);
    const visible=[...document.querySelectorAll('#liveboard svg[data-sc-piece]')];
    return new Set(ids).size===ids.length&&visible.length===32&&visible.every(svg=>{
      const gradient=svg.querySelector('[data-sc-piece-gradient]'),fill=svg.querySelector('[data-sc-piece-fill]');
      return gradient&&fill&&fill.getAttribute('fill').includes('url(#'+gradient.id+')')&&document.getElementById(gradient.id)===gradient;
    });
  }),'piece gradients must be independent even while demonstration is hidden');
  await run(()=>{G.hand[0]=['Haste','Slow','Stasis','Blink','Dispel','Counterspell','Awakening','Sanctuary'];paint()});
  assert.equal(await p.locator('#hand .card').count(),8);
  const fan=await p.locator('#hand').boundingBox();await p.mouse.move(fan.x+30,fan.y+60);let left=await run(()=>[...$('hand').children].findIndex(e=>e.classList.contains('fan-raised')));
  await p.mouse.move(fan.x+fan.width-30,fan.y+60);let right=await run(()=>[...$('hand').children].findIndex(e=>e.classList.contains('fan-raised')));assert(right>left);
  await p.setViewportSize({width:390,height:844});assert.equal(await run(()=>document.documentElement.scrollWidth),390);
  await p.setViewportSize({width:1440,height:940});
  await p.click('[data-square="52"]');await p.click('[data-square="36"]');await p.waitForFunction(()=>G.moved&&!fxBusy);
  assert.equal(await p.locator('[data-square="36"] .count').innerText(),'2');
  assert(await p.locator('[data-square="36"] .count').evaluate(e=>{const r=e.getBoundingClientRect();return Math.abs(r.width-20)<2&&parseFloat(getComputedStyle(e).fontSize)===13&&getComputedStyle(e).borderTopWidth==="2px"}));
  await p.click('#restartMatch');await p.getByRole('button',{name:'Restart',exact:true}).last().click();await p.waitForFunction(()=>!G.moved&&G.turn[0]===1);
  assert.equal(await run(()=>JSON.stringify(matchSetup)),original);
  await p.click('#exitmatch');await p.getByRole('button',{name:'Return to decks',exact:true}).click();await p.waitForFunction(()=>$('match').hidden&&!$('workshop').hidden);
  assert.deepEqual(errors,[]);console.log('PASS refinement real browser paths');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
