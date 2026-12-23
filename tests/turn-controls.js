// Exercise the actual buttons, dialogs, rendering and AI animation. Run on a fresh test origin.
(async()=>{
 const el=id=>document.getElementById(id),chaos=!!el('workshop');
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 const wait=async(fn,msg)=>{let start=performance.now();while(!fn()){if(performance.now()-start>12000)throw Error(msg);await new Promise(r=>setTimeout(r,75))}};
 const click=id=>{assert(el(id)&&!el(id).disabled,'disabled '+id);el(id).click()};
 const choose=(id,v)=>{el(id).value=v;el(id).dispatchEvent(new Event('change',{bubbles:true}))};
 const confirm=async(index=0)=>{await wait(()=>el('reactionDialog').open,'missing confirm');el('reactionChoices').children[index].click();await wait(()=>!el('reactionDialog').open,'confirmation stuck')};
 const ready=()=>chaos?G&&G.s===1&&G.turn[1]===1&&!aiRunning&&!fxBusy:s===-1&&turn===2&&!busy;
 const check=async(label)=>{
  await wait(ready,label+' did not hand off to Black');
  assert(chaos?G.history.filter(e=>e.actor===0&&e.kind==='move').length===1:st.b.slice(16,48).some(p=>p!=='.'&&p===p.toUpperCase()),'no White move');
  assert(chaos?el('liveboard').firstElementChild.dataset.square==='63':el('board').firstElementChild.id==='sq63','orientation');
  assert(el('top').querySelectorAll('.card').length===0,'AI hand exposed');
  assert(el('mode').getBoundingClientRect().width>0&&el('difficulty').getBoundingClientRect().width>0,'invisible controls');
  console.warn('PASS '+label);
 };
 try{
  const opt=el('difficulty').options;
  assert(opt.length===10&&opt[9].value==='10','missing levels');
  for(const id of ['mode','difficulty']){
   const css=getComputedStyle(Array.from(el(id).options).find(o=>!o.selected));
   assert(css.color==='rgb(255, 245, 220)'&&css.backgroundColor==='rgb(26, 32, 48)','option contrast '+css.color+' '+css.backgroundColor);
  }
  choose('difficulty','10');choose('mode','aiWhite');
  if(chaos){click('auto');click('startgame')}
  await check('White opening level 10');
  choose('difficulty','1');click(chaos?'restartMatch':'new');
  if(chaos)await confirm();
  await wait(()=>chaos?G.s===0:s===1,'restart did not begin');
  await check('White opens again level 1');
  click(chaos?'parityRules':'help');
  const guide=el(chaos?'chaosBody':'rulesBody');
  assert(guide.getBoundingClientRect().height>0&&guide.scrollHeight>guide.clientHeight,'scrollable rules');
  guide.scrollTop=guide.scrollHeight;assert(guide.scrollTop>0,'scroll blocked');
  guide.scrollTop=0;
  console.warn('PASS readable rules');
  await new Promise(r=>setTimeout(r,1800));
  click(chaos?'chaosGuideClose':'rulesClose');
  if(chaos){
   const decks=JSON.stringify([matchSetup.a,matchSetup.b]);
   click('exitmatch');await confirm(1);
   assert(G&&el('workshop').hidden,'cancel lost match');
   choose('mode','ai');await confirm();
   await wait(()=>G.aiSide===1&&G.s===0,'switch to White');
   assert(JSON.stringify([matchSetup.b,matchSetup.a])===decks,'deck assignment');
   choose('mode','aiWhite');await confirm();await check('change sides from board');
   click('exitmatch');await confirm();
   await wait(()=>G===null&&!el('workshop').hidden&&el('match').hidden,'return failed');
   assert(el('mode').getBoundingClientRect().width>0&&el('startgame').getBoundingClientRect().width>0,'deck setup missing');
   assert(SCGameSave.read('chaos')?.state.game.s===1,'save lost');
   console.warn('PASS return to decks and cancel, saved game intact');
  }
  console.warn('ALL PASSED');
 }catch(e){console.error('FAIL '+e.stack)}
})();
