// Pure deterministic deck completion; injected random source makes tests repeatable.
// Balance is a transparent heuristic, not a claim of competitive equivalence.
const DeckComposer = (() => {
 const core=['Temporal','Spatial','Necromancy','Elemental','Illusion','Protective','Arcane'];
 const themes=['Balanced',...core,'Chaos'];
 const basicWeights={Temporal:7,Spatial:5,Necromancy:3,Elemental:6,Illusion:4,Protective:6,Arcane:7,Chaos:2};
 function seeded(seed){let n=2166136261;for(const c of seed){n^=c.charCodeAt(0);n=Math.imul(n,16777619)}return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
 function validate(inventory,d,complete=false){
  const count=Object.values(d).reduce((a,b)=>a+b,0);
  return count<=(40)&&(!complete||count===40)&&Object.entries(d).every(([k,v])=>Number.isInteger(v)&&v>=0&&inventory.some(c=>c.name===k&&v<=c.max))&&inventory.filter(c=>c.group===7&&c.name!=='The Mist').reduce((a,c)=>a+(d[c.name]||0),0)<=2;
 }
 function fill(inventory,partial={},theme='Balanced',random=Math.random){
  if(!validate(inventory,partial))throw Error('Invalid partial deck');
  let d={...partial};let n=Object.values(d).reduce((a,b)=>a+b,0);
  const countSchool=s=>inventory.filter(c=>c.school===s).reduce((a,c)=>a+(d[c.name]||0),0);
  const legendary=()=>inventory.filter(c=>c.group===7&&c.name!=='The Mist').reduce((a,c)=>a+(d[c.name]||0),0);
  const goals={...basicWeights};if(core.includes(theme)){goals[theme]+=8;for(const s of core)if(s!==theme)goals[s]*=.76;}
  while(n<40){
   const legal=inventory.filter(c=>(d[c.name]||0)<c.max&&(c.group!==7||c.name==='The Mist'||legendary()<2));
   if(!legal.length)throw Error('Insufficient legal cards');
   // Guarantee useful core options when there are still slots; otherwise preserve the user's picks.
   const needs=[['Counterspell',2],['Haste',2],['Dispel',2],['Sanctuary',1],['Arcane Insight',1]].filter(([k,min])=>(d[k]||0)<min);
   let pick;
   if(needs.length){pick=legal.find(c=>c.name===needs[0][0]);}
   if(!pick){
    let weights=legal.map(c=>{
     const school=c.school,deficit=Math.max(.12,(goals[school]||1)-countSchool(school));
     const qty=d[c.name]||0;
     return deficit/(1+qty*qty*1.8)*(c.group===7&&c.name!=='The Mist'?(theme==='Chaos'?2:.7):1);
    });
    let r=random()*weights.reduce((a,b)=>a+b,0);let i=0;
    while(i<weights.length-1&&r>=weights[i])r-=weights[i++];
    pick=legal[i];
   }
   d[pick.name]=(d[pick.name]||0)+1;n++;
  }
  return d;
 }
 const prebuilt=(inventory,theme)=>fill(inventory,{},theme,seeded('summoning-chess-prebuilt-v1:'+theme));
 function profile(inventory,d){
  const groups=themes.slice(1).map(s=>({school:s,count:inventory.filter(c=>c.school===s).reduce((a,c)=>a+(d[c.name]||0),0)})).sort((a,b)=>b.count-a.count);
  const featured=inventory.filter(c=>d[c.name]>0).sort((a,b)=>(d[b.name]-d[a.name])||(a.name.localeCompare(b.name)))[0];
  const signature=inventory.map(c=>d[c.name]||0).join(',');const rng=seeded(signature);return {primary:groups[0]?.count?groups[0].school:'Balanced',secondary:groups[1]?.count?groups[1].school:'Balanced',featured:featured?.name||null,angle:Math.floor(rng()*180),spacing:6+Math.floor(rng()*11)};
 }
 return {themes,fill,prebuilt,validate,profile,seeded};
})();
