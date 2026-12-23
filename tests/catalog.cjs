const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = p => fs.readFileSync(p,'utf8');
const chaos = read('chaos.html'), arcane = read('arcane.html');
const inventory='assets/interface/chaos-catalog.js';
assert(chaos.includes(inventory));
const cards=vm.runInNewContext(read(inventory)+';cards.map((c,i)=>({...c,cast:castSteps[i]}))');
assert(cards.every(c=>c.cast&&c.description&&c.max));
const shared = arcane.match(/names=\[(.*?)\]/)[1].replaceAll("'",'').split(',');
assert.equal(shared.length,6);
assert.equal(new Set(cards.map(c=>c.name)).size,57);
const context = vm.createContext({});
for(const [,src] of chaos.matchAll(/<script src="(assets\/(?:cards|effects|audio)\/[^" ]+)"/g)) {
  assert(arcane.includes(src)); vm.runInContext(read(src.split('?')[0]),context,{filename:src});
}
assert.equal(vm.runInContext('typeof Grimoire',context),'object');
const book = vm.runInContext('Grimoire',context);
for(const name of shared) assert(cards.some(c=>c.name===name));
const unique = new Set();
for(const {name} of cards.filter(c=>c.name!=="The Mist")){
  const svg=book.art(name);
  assert.match(svg,/<svg.*(?:haste-runes|motion-)/s,name);
  assert(!/undefined|NaN/.test(svg),name);
  unique.add(svg.replace(/sc\d+/g,'sc'));
}
assert.equal(unique.size,56);
console.log('Shared',shared.length,'distinct animated SVGs',unique.size);

const fx=vm.runInContext('typeof SpellFX!=="undefined" && SpellFX',context);
const sounds=vm.runInContext('typeof SpellAudio!=="undefined" && SpellAudio',context);
for(const {name} of cards.filter(c=>c.name!=="The Mist")){
  assert(fx.defs?.[name],name+' effect');
  assert(fx.frames[fx.defs[name][1]],name+" motion");
  assert(book.shapes[fx.defs[name][0]],name+' geometry');
  assert(sounds.scores?.[name],name+' sound');
}
for(const map of [fx.defs,sounds.scores])assert.equal(new Set(Object.values(map).map(v=>JSON.stringify(v))).size,56);
console.log('56 effect and 56 sound signatures');

const animationCSS=read('assets/cards/card-animations.css');
for(const {name} of cards.filter(c=>c.name!=="The Mist")){
  for(const [,motion] of book.art(name).matchAll(/class="(motion-\w+|haste-runes)"/g)){
    assert(animationCSS.includes('.'+motion+'{'),name+' missing '+motion);
  }
}
assert(animationCSS.includes('prefers-reduced-motion'));
assert(arcane.includes('Grimoire.art(names[k])')&&chaos.includes('Grimoire.art(c.name)'));
for(const html of [arcane,chaos]){
  for(const [,src] of html.matchAll(/(?:src|href)="(assets\/[^" ]+)"/g))assert(fs.existsSync(src.split('?')[0]),src);
  for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script);
}
