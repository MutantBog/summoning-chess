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

 assert.deepEqual(errors,[]);
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
