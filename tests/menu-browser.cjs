// Optional real browser regression. Run with a local HTTP server and playwright-core.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu']});
 const url=process.env.URL||'http://127.0.0.1:8731/';
 try{
  const context=await browser.newContext({viewport:{width:1440,height:900}});
  const p=await context.newPage();
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())});
  await p.goto(url);
  assert(await p.locator('#skipIntro').isVisible());
  await p.locator('#skipIntro').click();
  await p.locator('#arcaneMode').click();
  await p.waitForURL('**/arcane.html?environment=01-arcane-temple');
  assert.equal(await p.locator('#board .sq').count(),64);
  assert.equal(await p.getByText('Chaos mode',{exact:true}).count(),0);
  await p.keyboard.press('Escape');
  await p.waitForURL('**/index.html?menu=1&lastEnvironment=*');
  assert(!await p.locator('#skipIntro').isVisible());
  await p.locator('#chaosMode').click();
  await p.waitForURL('**/chaos.html?environment=02-volcanic-fortress&new=1');
  assert.equal(await p.locator('#cards .card').count(),57);
  await p.selectOption('#category','legend');
  const mist=p.locator('#cards .card').filter({has:p.getByText('The Mist',{exact:true})});
  assert.equal(await mist.count(),1);
  await mist.locator('.plus').click();await mist.locator('.plus').click();
  assert(!await mist.locator('.plus').isEnabled());
  assert(await p.evaluate(()=>deck['The Mist']===2&&legendary()===0));
  await p.selectOption('#category','all');
  await p.click('#auto');await p.click('#startgame');
  assert.equal(await p.locator('#liveboard .sq').count(),64);
  await p.evaluate(()=>{G.hand=[['The Mist'],[]];G.hidden=false;paint()});
  await p.locator('#hand .card').filter({hasText:'The Mist'}).click();
  await p.waitForFunction(()=>Mist.active(G)&&document.querySelector('.mist-layer'));
  assert(await p.locator('#mistClock').isVisible());
  assert(!await p.locator('#viewLastTurn').isEnabled());
  assert.equal(await p.locator('.mist-contours').count(),1);
  await p.evaluate(()=>{G.mistUntil=Date.now()-1;paint()});
  assert(!await p.locator('#mistClock').isVisible());
  assert.equal(await p.locator('.mist-layer').count(),0);
  await p.keyboard.press('Escape');
  await p.waitForURL('**/index.html?menu=1&lastEnvironment=*');
  assert(await p.locator('#arcaneMode').isVisible());
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
    await p.setViewportSize({width,height});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    for(const id of ['arcaneMode','chaosMode']){
      const r=await p.locator('#'+id).boundingBox();assert(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1);
    }
  }
  const fresh=await browser.newContext({reducedMotion:'reduce'});
  const r=await fresh.newPage();await r.goto(url);assert(!await r.locator('#skipIntro').isVisible());
  await fresh.close();assert.deepEqual(errors,[]);
  console.log('Real browser title, both modes, Mist deck cap/cast/expiry, Escape and responsive layout passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
