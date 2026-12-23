/* Bounded, rules-aware strategy shared by Arcane and Chaos. No network or opponent card access. */
(function(root){
'use strict';
const profiles=Array.from({length:10},(_,i)=>Object.freeze({
 level:i+1, noise:[7,5,3.6,2.5,1.6,1,.55,.28,.12,0][i],
 depth:[1,1,1,1,2,2,2,2,3,3][i], beam:[3,3,4,5,4,5,6,7,4,6][i],
 budget:[40,48,56,64,110,145,180,220,260,340][i],
 spells:[14,22,32,42,56,72,88,110,135,160][i],
 patience:[.15,.22,.3,.38,.48,.57,.65,.72,.8,.9][i]
}));
function profile(n){return profiles[Math.min(10,Math.max(1,Math.round(Number(n)||5)))-1]}
const material={p:1,n:3.1,b:3.25,r:5,q:9,k:0};
function position(pieces,actor){
 let score=0;
 pieces.forEach((p,i)=>{
  if(!p||p.wall)return;
  let sign=p.side===actor?1:-1,v=material[p.kind]||0;
  let center=7-Math.abs(i%8-3.5)-Math.abs((i>>3)-3.5);
  let advance=p.white?6-(i>>3):(i>>3)-1;
  let positional=p.kind==='k'?-center*.045:center*(p.kind==='n'||p.kind==='b'?.065:.035);
  if(p.kind==='p')positional+=Math.max(0,advance)*.11;
  score+=sign*(v+positional-.08*v*Math.min(3,p.cool||0)-.14*v*Math.min(3,p.frozen||0)+.07*v*(p.shield?1:0));
 });
 return score;
}
function choose(adapter,state,actor,moves,level,rng=Math.random){
 const p=profile(level);if(!moves.length)return null;
 let remaining=p.budget;
 const score=(z)=>adapter.evaluate(z,actor);
 function ranked(z,s,ms){
  return ms.map(m=>{let next=adapter.apply(z,s,m);remaining--;return {m,next,v:score(next)}})
   .sort((a,b)=>(s===actor?b.v-a.v:a.v-b.v));
 }
 function search(z,s,depth){
  if(depth<=0||remaining<=0)return score(z);
  const ms=adapter.legal(z,s);
  if(!ms.length)return score(z)+(adapter.checked(z,s)?(s===actor?-100:100):0);
  if(ms.length>remaining)return score(z);
  const choices=ranked(z,s,ms).slice(0,p.beam);
  let v=s===actor?-Infinity:Infinity;
  for(const x of choices){
   const a=search(x.next,adapter.other(s),depth-1);
   v=s===actor?Math.max(v,a):Math.min(v,a);
  }
  return v;
 }
 let candidates=ranked(state,actor,moves);
 if(p.depth===1){return candidates.map(x=>({...x,total:x.v+(rng()-.5)*p.noise})).sort((a,b)=>b.total-a.total)[0].m;}
 // Equal per-root budgets avoid favoring the first candidate when a search runs out.
 let top=candidates.slice(0,p.beam),per=Math.max(0,Math.floor(remaining/top.length));
 for(let x of top){remaining=per;x.total=search(x.next,adapter.other(actor),p.depth-1)+(rng()-.5)*p.noise}
 return top.sort((a,b)=>b.total-a.total)[0].m;
}
const api=Object.freeze({profile,position,choose});
if(typeof module==='object'&&module.exports)module.exports=api;
else root.VariantAI=api;
})(globalThis);
