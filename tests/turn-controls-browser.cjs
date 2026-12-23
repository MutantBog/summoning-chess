// Run with the game served on localhost. Each run has an isolated browser profile.
const {chromium}=require('playwright-core');
const path=require('node:path'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-gpu']});
 try{
  for(const stale of [false,true])for(const mode of ['arcane','chaos']){
   const page=await browser.newPage({viewport:stale?{width:390,height:844}:{width:1280,height:900}});
   const errors=[];let result='';
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.text()==='ALL PASSED'||m.text().startsWith('FAIL '))result=m.text()});
   if(stale)await page.route('**/last-spell.js*',async route=>{
    const response=await route.fetch();
    await route.fulfill({response,body:(await response.text()).replace('return {reset,settle,show,snapshot,restore};','return {reset,settle,show};')});
   });
   await page.goto(new URL(mode+'.html?new=1',process.env.URL||'http://127.0.0.1:8731/').href);
   await page.addScriptTag({path:path.join(__dirname,'turn-controls.js')});
   for(let i=0;i<450&&!result&&!errors.length;i++)await page.waitForTimeout(100);
   assert.deepEqual(errors,[]);assert.equal(result,'ALL PASSED');
   console.log('PASS',mode,stale?'older LastSpell API':'current LastSpell API');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
