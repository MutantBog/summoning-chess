// Optional real Chromium end-to-end release test. Serve repository first.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu']});
 const url=process.env.URL||'http://127.0.0.1:8731/';
 try{
  const ctx=await browser.newContext({viewport:{width:1280,height:800}});
  const p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url()+':'+r.status())});
  await p.goto(url);if(await p.locator('#skipIntro').isVisible())await p.click('#skipIntro');
  const ids=await p.evaluate(()=>Array.from(SCEnvironmentRotation.ids));
  for(let i=0;i<11;i++){
   const id=ids[i%10],mode=i%2?'chaos':'arcane';
   await p.click('#'+mode+'Mode');
   await p.waitForURL(u=>u.pathname.endsWith('/'+mode+'.html')&&u.searchParams.get('environment')===id);
   await p.waitForFunction(id=>window.SCGameEnvironment?.getStats().environment===id&&SCGameEnvironment.getStats().frames>0,id);
   assert.equal(await p.evaluate(()=>getComputedStyle(document.getElementById('sc-environment')).pointerEvents),'none');
   const canvas=p.locator('#sc-environment canvas');
   const a=await canvas.evaluate(c=>c.toDataURL());await p.waitForTimeout(300);
   assert.notEqual(await canvas.evaluate(c=>c.toDataURL()),a);
   if(i===1){
     await p.click('#auto');await p.click('#startgame');
     assert.equal(await p.locator('#liveboard .sq').count(),64);
     assert.equal(await p.evaluate(()=>SCGameEnvironment.id),id);
     await p.setViewportSize({width:390,height:844});
     await p.waitForFunction(()=>SCGameEnvironment.getStats().orientation==='portrait');
     assert.equal(await p.evaluate(()=>SCGameEnvironment.id),id);
     await p.setViewportSize({width:1280,height:800});
     await p.waitForFunction(()=>SCGameEnvironment.getStats().orientation==='landscape');
   }
   if(i===2){
     await p.reload();await p.waitForFunction(id=>window.SCGameEnvironment?.getStats().environment===id&&SCGameEnvironment.getStats().frames>0,id);
     await p.evaluate(()=>SCGameEnvironment.setQuality('static'));
     const a=await canvas.evaluate(c=>c.toDataURL());await p.waitForTimeout(300);
     assert.equal(await canvas.evaluate(c=>c.toDataURL()),a);
     await p.evaluate(()=>SCGameEnvironment.setQuality('high'));
   }
   await p.keyboard.press('Escape');
   await p.waitForURL(u=>u.pathname.endsWith('/index.html')&&u.searchParams.get('lastEnvironment')===id);
   console.log('PASS',mode,id);
  }
  await p.emulateMedia({reducedMotion:'reduce'});await p.click('#arcaneMode');
  await p.waitForFunction(()=>window.SCGameEnvironment?.getStats().reducedMotion);
  assert.equal(await p.evaluate(()=>SCGameEnvironment.pulse('check')),false);
  assert.deepEqual(errors,[]);
  console.log('PASS real-browser rotation, artwork motion, gameplay entry, orientation, static, reload, reduced motion');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
