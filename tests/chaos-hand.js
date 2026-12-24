// Use a fresh Chaos workshop in an isolated browser profile. Creates a test match.
(async()=>{
 const el=id=>document.getElementById(id),wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const check=(value,label)=>{if(!value)throw Error(label);console.warn('PASS '+label)};
 try{
  if(document.readyState!=='complete')await new Promise(resolve=>addEventListener('load',resolve));
  el('auto').click();el('startgame').click();
  const cardsInHand=()=>[...el('hand').querySelectorAll('.card')];
  const clean=()=>!el('hand').querySelector('button,.discardCard')&&cardsInHand().every(c=>c.querySelector('svg.art')&&c.querySelector('.cardname')&&c.querySelector('.cardtype'));
  check(cardsInHand().length===6&&clean(),'opening AI match has six cards without buttons');
  G.hand[0]=['Dispel','Mind Control','Sanctuary','Remove Enchantment','Awakening','Recall'];paint();
  await wait(450);
  window.scrollTo(0,Math.max(0,el('hand').getBoundingClientRect().bottom+scrollY-innerHeight+70));
  await wait(3600);
  const before=G.discard[0].length;
  cardsInHand()[2].querySelector('.cardtype').click();
  check(spell==='Sanctuary'&&G.hand[0].length===6&&G.discard[0].length===before,'bottom of card selects a spell without discarding');
  el('cancelspell').click();
  G.ai=false;G.moved=true;G.hidden=false;
  G.hand[0].push('Stasis','Blink','Haste','Black Hole','Apocalypse');paint();
  el('endturn').click();
  const choices=[...el('parityBody').querySelectorAll('button')];
  check(el('parityDialog').open&&choices.length===9&&choices.every(b=>!['Black Hole','Apocalypse'].includes(b.textContent)),'over-limit prompt excludes both locked cards');
  choices.find(b=>b.textContent==='Haste').click();
  check(G.discard[0].length===before+1&&G.discard[0][before]==='Haste'&&!el('parityDialog').open&&clean(),'hand-limit discard removes only the chosen card');
  el('endturn').click();
  check(G.s===1&&G.hidden,'turn passes with eight counted cards');
  el('reveal').click();
  check(cardsInHand().length>0&&clean(),'Black also has no discard buttons');
  console.warn('ALL PASSED');
 }catch(err){console.error('FAIL '+err.stack)}
})();
