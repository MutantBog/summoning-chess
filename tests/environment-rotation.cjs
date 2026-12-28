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
let previous,bag=new Set();
for(let i=0;i<30;i++){
 const mode=i%2?'chaosMode':'arcaneMode',href=choose('?menu=1',mode),search=href.slice(href.indexOf('?'));
 const id=context(search).SCEnvironmentRotation.current(search);
 assert(ids.includes(id));assert.notEqual(previous,id);assert(!bag.has(id));
 bag.add(id);previous=id;
 if(bag.size===10)bag.clear();
 assert.equal(context(search).SCEnvironmentRotation.current(search),id)
}
assert.equal(context().SCEnvironmentRotation.setQuality('ultra'),true);
assert.equal(context().SCEnvironmentRotation.quality(),'ultra');
assert.equal(context().SCEnvironmentRotation.setQuality('unsafe'),false);
assert(!choose('?lastEnvironment='+ids[8],'arcaneMode','none').includes(ids[8]));
console.log('PASS 30 random backgrounds without repeats, stable links, graphics settings');
{
  const c=context('?environment='+ids[5],'none'),events={},dest=[];
  c.SCGameEnvironment={id:ids[5]};
  c.location.replace=v=>dest.push(v);
  c.document={querySelectorAll:()=>[],querySelector:()=>null,addEventListener:(k,fn)=>events[k]=fn};
  vm.runInContext(back,c);
  events.keydown({key:'Escape',defaultPrevented:false,repeat:false,preventDefault(){}});
  assert.deepEqual(dest,['index.html?menu=1&lastEnvironment='+ids[5]]);
  assert(!choose(dest[0].split('?')[1],'chaosMode','none').includes(ids[5]));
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
   assert(html.includes('data-sc-graphics'));assert(html.includes('content="0.11.0"'));
 }
}
console.log('PASS all 20 approved WebP hashes and both game entry points');
