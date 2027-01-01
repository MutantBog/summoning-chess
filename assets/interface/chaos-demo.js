// Illustrative workshop scenes. Never modifies match state and never runs spell trials.
const ChaosDemo=(()=>{
 let epoch=0,board,squares=[],art;
 const base={4:'k',18:'p',27:'r',36:'N',45:'R',60:'K'};
 const put=(i,p)=>{const square=squares[i];square.replaceChildren();if(!p)return;const span=document.createElement('span');span.className='piece demo-piece';span.innerHTML=art(p);square.append(span)};
 function restore(position=base){squares.forEach((e,i)=>{e.getAnimations?.().forEach(a=>a.cancel());put(i,position[i])})}
 function init(b,pieceArt){board=b;art=pieceArt;for(let j=0;j<64;j++){let e=document.createElement('div');e.className='sq '+((j%8+(j>>3))%2?'dark':'');e.dataset.demoSquare=j;b.append(e);squares.push(e)}restore()}
 function scene(name,illustration){
  if(name==='The Mist')return {before:{...base},after:{...base},points:[],links:[],area:[]};
  const [mode,points]=illustration, before={...base}, after={...base}, links=[],area=[];
  const patch=(i,p)=>{if(p)after[i]=p;else delete after[i]};
  const prepare=(i,p)=>{before[i]=p;after[i]=p};
  const clear=i=>{delete before[i];delete after[i]};
  const relocate=(i,j)=>{prepare(i,before[i]||'N');clear(j);patch(j,before[i]);patch(i,null);links.push([i,j])};
  switch(mode){
   case 'move':case 'reverse':case 'phantom':relocate(points[0],points.slice(-1)[0]);break;
   case 'trap':prepare(36,'P');prepare(27,'b');relocate(27,36);patch(36,'b');break;
   case 'double':prepare(36,'R');relocate(36,38);links.splice(0,1,[36,37],[37,38]);break;
   case 'swap':{const [i,j]=points;prepare(i,'N');prepare(j,'R');patch(i,'R');patch(j,'N');links.push([i,j],[j,i]);break}
   case 'shuffle':{points.forEach((i,n)=>{const j=[60,36,4,45,27,18][n];patch(j,before[i]);links.push([i,j])});break}
   case 'meteor':prepare(17,'B');prepare(19,'q');patch(17,null);patch(18,null);break;case 'vanish':patch(points.slice(-1)[0],null);break;
   case 'blackhole':case 'apocalypse':area.push(...points);points.forEach(i=>{if(before[i]&&before[i].toLowerCase()!=='k')patch(i,null)});break;
   case 'raise':points.forEach(i=>{clear(i);patch(i,name==='Resurrection'?'R':'P')});break;
   case 'transform':prepare(27,'r');patch(27,'p');break;
   case 'ascend':prepare(36,'P');patch(36,'N');break;
   case 'possess':prepare(18,'p');patch(18,'P');break;
   case 'exchange':prepare(36,'P');patch(36,'Q');break;
   case 'phoenix':prepare(19,'b');patch(19,null);links.push([19,36]);break;
   case 'mirror':prepare(19,'b');patch(18,'q');patch(19,'n');patch(27,'p');break;
   case 'hades':patch(60,null);patch(27,'K');break;
   case 'fire':case 'rift':case 'portal':points.forEach(clear);if(mode==='portal')links.push(points);break;
   case 'chain':points.forEach(i=>prepare(i,before[i]||'p'));points.slice(1).forEach((j,n)=>links.push([points[n],j]));break;
   case 'counter':links.push([3,27],[60,27]);break;
   case 'snow':points.forEach(i=>prepare(i,'p'));area.push(...points);break;
   case 'quake':case 'holy':area.push(...points);break;
  }
  return {before,after,points,links,area,center:points[0],mode};
 }
 function play(c,illustration,pieceArt,sound,enabled){
  const token=++epoch,d=document.getElementById('demonstration'),status=document.getElementById('preview');d.open=true;d.scrollIntoView({block:'center'});
  board.querySelectorAll('.mist-layer,.spell-overlay,.demo-effect').forEach(e=>e.remove());
  // Remove only prior workshop effect layers, never actual gameplay effects.
  document.querySelectorAll('.castLight[data-demo]').forEach(e=>e.remove());
  SpellAudio.stop();Mist.stopSound();
  let card=document.getElementById('demoCard');
  if(!card){card=document.createElement('div');card.id='demoCard';status.before(card)}
  card.innerHTML=c.name==='The Mist'?Mist.art():Grimoire.art(c.name);
  status.textContent=c.name+' — '+c.description;
  for(const cell of squares)cell.classList.remove('iced','demoAim','mirrored');
  const fixture=scene(c.name,illustration);restore(fixture.before);
  for(const i of fixture.points)squares[i].classList.add('demoAim');
  const counts={'Earthquake':[{18:1},{18:3,27:2,36:2}],'Lightning Strike':[{27:2},{}],'Chain Lightning':[{18:1,27:2,28:1},{}],Slow:[{27:2,18:1},{27:4}],Haste:[{36:2},{}],Awakening:[{36:2,45:1},{36:1}],'Time Warp':[{18:1,27:2},{18:2,27:3}],'Time Collapse':[{18:1,27:4,36:2,45:1},{}],'Soul Exchange':[{},{36:2}],'Vengeful Spirit':[{},{36:4}],'Divine Shield':[{36:2},{36:'⬡'}],'Chaos Storm':[{18:1,36:2},{}]};
  function mark(n){for(const [i,label] of Object.entries(counts[c.name]?.[n]||{})){
   const badge=document.createElement('span');badge.className='demoCount';badge.textContent=label;
   badge.style.borderColor=['','#489cff','#ab78ff','#ffb838','#f44367'][label]||'#88e1cb';squares[i].append(badge)
  }}
  mark(0);
  if(c.name==='The Mist'){let layer=Mist.layer(board,[18,27]);if(enabled)Mist.sound();setTimeout(()=>{if(token===epoch)layer.remove()},5000);return}
  if(enabled)sound(c.name);
  // Ensure the pre/post change is visible even if Web Animations is unavailable.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const commit=()=>{
   if(token!==epoch)return;restore(fixture.after);mark(1);
   if(['Stasis','Frostbite','Eternal Prison','Blizzard'].includes(c.name))for(const i of fixture.points)squares[i].classList.add('iced');
   if(c.name==='Mirror Image')for(const i of fixture.points)if(fixture.after[i])squares[i].classList.add('mirrored');
   if(c.name==='Meteor')Cinema.meteor([17,18,19],i=>squares[i]);
   if(c.name==='Phoenix Rising')Cinema.phoenix(36,i=>squares[i]);
   const prev=new Set(document.querySelectorAll('.castLight'));
   try{SpellFX.play(c.name,board,i=>squares[i],{points:fixture.points,links:fixture.links,area:fixture.area,center:fixture.center})}catch(error){console.warn('Demo animation unavailable',error)}
   for(const e of document.querySelectorAll('.castLight'))if(!prev.has(e))e.dataset.demo='true';
   if(fixture.points.length)for(const i of fixture.points){
    const marker=document.createElement('span');marker.className='demo-effect';marker.style.setProperty('--demo-color',Grimoire.scenes[c.name].color);squares[i].append(marker);
   }
  };
  if(reduced)commit();else setTimeout(commit,680);
  setTimeout(()=>{if(token!==epoch)return;status.textContent=c.name+' — '+c.description+' · Preview complete. Choose Preview to replay.';},1600);
 }
 return {init,play,scene};
})();
