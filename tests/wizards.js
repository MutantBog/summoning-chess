// Run in a disposable game tab with ?new=1. Exercises the live game presentation.
(async()=>{
 const wait=t=>new Promise(r=>setTimeout(r,t)),el=id=>document.getElementById(id),chaos=!!el('liveboard'),board=el('liveboard')||el('board');
 const check=(ok,label)=>{if(!ok)throw Error(label);console.warn('PASS '+label)};
 try{
  const events=[],original=SCWizards;
  globalThis.SCWizards={...original};
  for(const name of ['move','cast'])globalThis.SCWizards[name]=(...args)=>{
   const result=original[name](...args);events.push({name,side:args[0],target:args[1],result});return result
  };
  if(chaos){el('auto').click();el('startgame').click();G.hand[0]=['Stasis'];G.hand[1]=[];paint()}
  else{hand[1]=['Stasis'];hand[-1]=[];render()}
  const toggle=document.querySelector('[data-wizards]'),mages=[...document.querySelectorAll('.sc-mage')];
  if(toggle.getAttribute('aria-pressed')==='false')toggle.click();
  await wait(800);board.scrollIntoView({block:'center'});await wait(1100);
  const box=n=>n.getBoundingClientRect(),outside=(a,b)=>a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;
  check(mages.length===2&&mages.every(m=>box(m).width>0&&outside(box(m),box(board))&&getComputedStyle(m).pointerEvents==='none'),'two wizards outside squares');
  const painted=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>150);
  check(mages.every(painted),'both meshes painted');
  async function action(promise,label,side){
   const e=events[events.length-1];
   check(e&&e.result&&e.name===label&&e.side===side,'wizard '+side+' '+label);
   await wait(325);
   const beam=document.querySelector('.sc-conduit');
   check(!beam.hidden&&painted(beam),'lit '+label+' effect');
   await promise;await wait(450)
  }
  await action(chaos?cast('Stasis',[12]):cast('Stasis',12),'cast',0);
  check(chaos?G.b[12].f>0:st.f[12]>0,'Stasis applied to e7');
  await action(chaos?move(52,36):play(legal(st,1).find(m=>m[0]===52&&m[1]===36)),'move',0);
  check(chaos?G.b[36]?.k==='p':st.b[36]==='P','pawn reached e4');
  await action(chaos?counterVisual(1,36,1):counterVisual(-1,36,0,1),'cast',1);
  if(chaos){
   const secret=[...SpellFX.hidden][0];
   await fxArrow(secret,[12]);
   const e=events[events.length-1];
   check(e.target.length===1&&e.target[0]===board,'concealed target stays private');
   const n=events.length;G.mistUntil=Date.now()+10000;
   await fxArrow('Stasis',[12]);G.mistUntil=0;
   check(events.length===n,'no wizard target through Mist')
  }
  toggle.click();await wait(300);
  check(mages.every(m=>m.hidden)&&!original.cast(0,[board]),'wizard toggle and fallback');
  toggle.click();await wait(450);
  original.orient(1);await wait(350);
  check(box(mages[1]).top>box(mages[0]).top,'black viewer at bottom');
  original.orient(0);
  const gfx=toggle.parentElement.querySelector('[data-sc-graphics]');
  const previous=SCEnvironmentRotation.quality();
  for(let i=0;i<4&&SCEnvironmentRotation.quality()!=='static';i++)gfx.click();
  await wait(300);
  check(!original.cast(0,[board])&&mages.every(painted),'static graphics retain still models');
  for(let i=0;i<4&&SCEnvironmentRotation.quality()!==previous;i++)gfx.click();
  console.warn('ALL PASSED')
 }catch(e){console.error('FAIL '+e.stack)}
})();
