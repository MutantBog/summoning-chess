const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const server=require('../online/server.cjs');
(async()=>{
 const app=process.env.URL?null:server().listen(0,'127.0.0.1');
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-gpu']});
 const url=(process.env.URL||'http://127.0.0.1:'+app.address().port)+'/online.html';
 const errors=[];
 async function open(w=390,h=844){
  const ctx=await browser.newContext({viewport:{width:w,height:h}});
  const p=await ctx.newPage();p.setDefaultTimeout(14000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')console.log('Browser:',m.text().slice(0,125))});
  await p.goto(url);await p.waitForSelector('#account');return p
 }
 const snap=async(p,name)=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})};
 const wait=(p,s)=>p.waitForSelector(s);
 try{
  const a=await open(),b=await open(844,390);
  await snap(a,'lobby');
  await a.selectOption('#mode','chaos');await a.click('#create');await wait(a,'#invite');
  await b.goto(a.url());await b.waitForFunction(()=>document.getElementById('code').value.length===12);await b.selectOption('#mode','chaos');await b.click('#enter button');
  await wait(a,'#sq52');await wait(b,'#sq52');await a.click('#sq52');await a.click('#sq36');
  await wait(b,'#sq36 svg');
  await b.context().setOffline(true);await wait(b,'#connection');
  await b.context().setOffline(false);
  await b.waitForSelector('#connection',{state:'hidden'});await wait(b,'#sq12');await a.waitForSelector('#connection',{state:'hidden'});await a.click('#end');
  await b.waitForFunction(()=>document.getElementById('notice').innerText.includes('Your turn'));
  await b.click('#sq12');await b.click('#sq28');await wait(a,'#sq28 svg');
  await a.goto(url);await a.click('#saves > button');await a.click('#savedGames button');await wait(a,'#sq28 svg');
  await snap(a,'resumed');
  console.log('PASS guest invitation, synchronized moves, reconnect after offline turn and resume from lobby');
  await a.goto(url);await b.goto(url);await wait(a,'#account');await wait(b,'#account');
  const root='browser'+Date.now().toString(36);
  async function register(p,name){
   await p.click('#account');await p.fill('#player',name);await p.click('#register');await wait(p,'#shownKey');
   const secret=await p.textContent('#shownKey');assert.equal(secret.length,40);await p.click('#savedKey');
   await p.waitForFunction(x=>document.getElementById('identity').textContent===x,name);
   return secret
  }
  const key=await register(a,root);await register(b,root+'b');
  await a.click('#publicTab');await a.click('#find');await wait(a,'#stop:enabled');
  await b.click('#publicTab');await b.click('#find');await wait(b,'#sq52');await wait(a,'#sq52');
  await a.click('#sq52');await a.click('#sq36');await wait(b,'#sq36 svg');
  await a.reload();await wait(a,'#sq36 svg');
  await a.click('#matchMenu');await a.click('#tools a');await a.click('#account');await wait(a,'#account');
  const fresh=await open(1280,900);await fresh.click('#account');await fresh.fill('#player',root);await fresh.fill('#secret',key);
  await fresh.click('#signIn');await fresh.click('#saves > button');await fresh.click('#savedGames button');await wait(fresh,'#sq36 svg');
  await fresh.click('#end');await b.waitForFunction(()=>document.getElementById('notice').innerText.includes('Your turn'));
  console.log('PASS public matchmaking, reload, sign-out and recovery in a third browser profile');
  assert.deepEqual(errors,[])
 }catch(e){
  for(const ctx of browser.contexts())for(const p of ctx.pages())console.log((await p.locator('body').innerText()).replace(/[0-9a-f]{40}/ig,'[private]').slice(0,220));
  console.log(errors);throw e
 }finally{await browser.close();app?.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
