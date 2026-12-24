// No native graphics dependency needed. Read the depth-buffered mesh pixels before glows.
const assert=require('node:assert/strict'),crypto=require('node:crypto');
require('../assets/wizards/figures.js');
const {create,poses}=globalThis.SCFigures;
assert.equal(poses.length,10);assert.equal(new Set(poses).size,10);
const width=300,height=300;
let pixels;
const ctx=new Proxy({canvas:{width,height},createImageData:()=>({data:new Uint8ClampedArray(width*height*4)}),
 putImageData:img=>pixels=new Uint32Array(img.data.buffer),createRadialGradient:()=>({addColorStop(){}})},
 {get:(o,k)=>o[k]||(()=>{})});
const digest=()=>crypto.createHash('sha256').update(pixels).digest('hex');
const meshes=new Set();
for(let side=0;side<2;side++){
 const draw=create({getContext:()=>ctx},side);
 for(let i=0;i<10;i++){
  const t=draw(0,{pose:i});assert.equal(t.index,i);
  assert(pixels.filter(x=>x!==0).length>6500);meshes.add(digest());
  const flip=draw(0,{pose:i,mirror:true});
  for(let key of ['hand','crystal']){
   assert(Math.abs(t[key][0]+flip[key][0]-width)<.0001);
   assert.equal(t[key][1],flip[key][1])
  }
 }
 const idle=draw(0,{pose:0});
 for(const action of ['move','cast']){
  for(const aim of [-.74,0,.74]){
   const peak=draw(0,{pose:0,action,elapsed:.32,aim});
   assert(peak.hand[0]>idle.hand[0]+9);
   assert(peak.crystal[1]>18);
   const settled=draw(0,{pose:0,action,elapsed:1.2,aim});
   assert.deepEqual(settled.hand,idle.hand)
  }
 }
 const seen=new Set();
 for(let time=0;time<80;time+=2)seen.add(draw(time).index);
 assert.equal(seen.size,10)
}
assert.equal(meshes.size,20);
console.log('PASS 20 distinct 3D poses, ten automatic stances per side, mirrored hand and staff projections, high and low gestures, return to idle')
for(const side of [0,1]){
 const draw=create({getContext:()=>ctx},side);
 const render=o=>{draw(2,o);return digest()};
 const casts=['Temporal','Spatial','Necromancy','Elemental','Illusion','Protective','Arcane','Chaos'];
 assert.equal(new Set(casts.map(school=>render({action:'cast',elapsed:.37,school}))).size,8);
 assert.equal(new Set(['capture','check','victory','defeat'].map(reaction=>render({reaction,age:.52}))).size,4);
 assert.equal(render({reaction:'check',age:2}),render({}))
}
console.log('PASS eight casting styles, four reactions and recovery for both wizards')
