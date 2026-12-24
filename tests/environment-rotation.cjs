// Actual menu integration in VM pages; no browser or GPU required.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(p,'utf8');
const code=name=>read('assets/environments/'+name+'.js');
const cfg=code('environment-config'),rotate=code('rotation'),menu=code('menu-rotation'),back=read('assets/menu/return-menu.js');
const state=new Map(),session=new Map();
const store=m=>({getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)});
const denied={getItem(){throw Error('Unavailable')},setItem(){throw Error('Unavailable')}};
function context(search='',storage='normal'){
  const scripts={localStorage:storage==='normal'?store(state):denied,sessionStorage:storage==='none'?denied:store(session)};
  const c=vm.createContext({URLSearchParams,encodeURIComponent,location:{search},...scripts});
  c.window=c;vm.runInContext(cfg+rotate,c);return c;
}
function choose(search,id,storage='normal'){
  const c=context(search,storage),links={};
  for(const [k,file] of [['arcaneMode','arcane.html'],['chaosMode','chaos.html']]){
    links[k]={href:file,addEventListener(name,fn){this[name]=fn},setAttribute(key,value){this[key]=value}};
  }
  links.modeChoices={inert:false};
  c.document={getElementById:k=>links[k]};vm.runInContext(menu,c);
  links[id].click({defaultPrevented:false});
  return links[id].href;
}
const ids=Array.from(context().SCEnvironmentRotation.ids);
assert.equal(ids.length,10);assert.equal(new Set(ids).size,10);
for(let i=0;i<22;i++){
  const mode=i%2?'chaosMode':'arcaneMode';
  const href=choose('?menu=1',mode);
  assert.equal(href,mode.replace('Mode','')+'.html?environment='+ids[i%10]+'&new=1');
  const search=href.slice(href.indexOf('?'));
  const game=context(search);
  assert.equal(game.SCEnvironmentRotation.current(search),ids[i%10]);
  assert.equal(context(search).SCEnvironmentRotation.current(search),ids[i%10]); // reload
}
console.log('PASS shared menu rotation: 22 alternating mode choices, two wraparounds, stable reload');
{
  const c=context('?environment=../../outside');
  assert.equal(c.SCEnvironmentRotation.current(c.location.search),ids[0]);
  const saved=state.get('summoning-chess.environment.last.v1');
  assert.equal(c.SCEnvironmentRotation.current(''),ids[0]);
  assert.equal(state.get('summoning-chess.environment.last.v1'),saved);
  assert.equal(c.SCEnvironmentRotation.setQuality('ultra'),true);
  assert.equal(context().SCEnvironmentRotation.quality(),'ultra');
  assert.equal(c.SCEnvironmentRotation.setQuality('unsafe'),false);
}
console.log('PASS invalid/direct URL fallback, preserved cycle on direct link, shared graphics settings');
{
  session.clear();
  assert.equal(choose('','arcaneMode','session'),'arcane.html?environment='+ids[0]+'&new=1');
  assert.equal(choose('','chaosMode','session'),'chaos.html?environment='+ids[1]+'&new=1');
  assert.equal(choose('?lastEnvironment='+ids[8],'arcaneMode','none'),'arcane.html?environment='+ids[9]+'&new=1');
  assert.equal(choose('?lastEnvironment='+ids[9],'chaosMode','none'),'chaos.html?environment='+ids[0]+'&new=1');
  const c=context('?environment='+ids[5],'none'),events={},dest=[];
  c.SCGameEnvironment={id:ids[5]};
  c.location.replace=v=>dest.push(v);
  c.document={querySelectorAll:()=>[],querySelector:()=>null,addEventListener:(k,fn)=>events[k]=fn};
  vm.runInContext(back,c);
  events.keydown({key:'Escape',defaultPrevented:false,repeat:false,preventDefault(){}});
  assert.deepEqual(dest,['index.html?menu=1&lastEnvironment='+ids[5]]);
  assert.equal(choose(dest[0].split('?')[1],'chaosMode','none'),'chaos.html?environment='+ids[6]+'&new=1');
}
console.log('PASS storage restrictions, return URL fallback, cycle preserved without persistent storage');
{
  const c=context(),link={href:'arcane.html',addEventListener(k,f){this[k]=f},setAttribute(k,v){this[k]=v}};
  c.document={getElementById:id=>id==='modeChoices'?{inert:true}:link};
  vm.runInContext(menu,c);link.click({defaultPrevented:false});assert.equal(link.href,'arcane.html');
}
console.log('PASS intro guard');
{
 const manifest=JSON.parse(read('assets/environments/source-manifest.json'));
 assert.equal(manifest.assets.length,20);
 for(const a of manifest.assets){
   const file='assets/environments/backgrounds/'+a.orientation+'/'+a.environment+'.webp';
   assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),a.artifacts.optimized.sha256);
 }
 for(const f of ['arcane.html','chaos.html']){
   const html=read(f);
   assert(html.includes('assets/environments/game-environment.js'));
   assert(html.includes('data-sc-graphics'));assert(html.includes('content="0.9.0"'));
 }
}
console.log('PASS all 20 approved WebP hashes and both game entry points');
