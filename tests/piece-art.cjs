const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const PieceArt=vm.runInNewContext(fs.readFileSync('assets/interface/piece-art.js','utf8')+'\nPieceArt');
const types='rnbqkbnrppppppppPPPPPPPPRNBQKBNR';
const hidden=[...types].map(p=>PieceArt.render(p));
const board=[...types].map(p=>PieceArt.render(p));
const inspection=[...types].map(p=>PieceArt.render(p));
const all=[...hidden,...board,...inspection];
const ids=all.map(s=>s.match(/id="(sc-piece-paint-\d+)"/)[1]);
assert.equal(new Set(ids).size,all.length);
all.forEach((s,n)=>{
 assert(s.includes('fill="url(#'+ids[n]+') #'));
 assert(s.includes('data-sc-piece-fill'));
});
function mockSvg(p,id){
 let gradient={id, setAttribute(k,v){this[k]=v}};
 let fill={fill:'url(#'+id+')',setAttribute(k,v){this[k]=v}};
 return {
  gradient,fill,
  getAttribute:k=>k==='data-sc-piece'?p:null,
  matches:s=>s==='svg[data-sc-piece]',
  querySelector:s=>s==='[data-sc-piece-gradient]'?gradient:fill,
  querySelectorAll:()=>[],
  cloneNode:()=>mockSvg(p,id)
 }
}
const original=mockSvg('P',ids[0]),copies=Array.from({length:32},()=>PieceArt.clone(original));
assert.equal(original.gradient.id,ids[0]);
for(const copy of copies){
 assert(!ids.includes(copy.gradient.id));ids.push(copy.gradient.id);
 assert.equal(copy.fill.fill,'url(#'+copy.gradient.id+') #ded0aa');
}
const wrapper={cloneNode(){return {matches:()=>false,querySelectorAll:()=>[mockSvg('r',ids[1])]}}};
const copied=PieceArt.clone(wrapper);
assert(copied);
for(const page of ['arcane.html','chaos.html']){
 const s=fs.readFileSync(page,'utf8');
 assert(s.includes('assets/interface/piece-art.js'));
 assert(s.includes('function pieceArt(p){return PieceArt.render(p)}'));
 assert(s.includes('const part=PieceArt.clone(el)'));
}
assert(fs.readFileSync('assets/effects/spell-effects.js','utf8').includes('PieceArt.clone(piece.firstElementChild)'));
console.log('PASS 96 independent paint IDs (board, hidden workshop, inspection), 32 capture copies, opaque fallbacks, common renderer and moving spell integration');
(async()=>{
 // The isolated SVG renderer can also validate fill pixels; optional native dependency.
 let sharp;try{sharp=require('sharp')}catch{console.log('SKIP optional SVG raster check: sharp not installed');return}
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="512" height="256" viewBox="0 0 512 256">'+board.map((markup,i)=>'<g transform="translate('+(i%8)*64+' '+Math.floor(i/8)*64+')">'+markup.replace('<svg ','<svg width="64" height="64" ')+'</g>').join('')+'</svg>';
 const {data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const expected={};
 for(let i=0;i<32;i++){
   const at=((Math.floor(i/8)*64+49)*info.width+(i%8)*64+32)*4;
   const pixel=[...data.subarray(at,at+4)];
   assert.equal(pixel[3],255,'opaque base interior '+types[i]);
   if(expected[types[i]])assert.deepEqual(pixel,expected[types[i]],'consistent duplicate fill '+types[i]);
   else expected[types[i]]=pixel;
 }
 console.log('PASS rasterized all 32 pieces: opaque base interiors and consistent repeated-piece colors');
})().catch(e=>{console.error(e);process.exitCode=1});
