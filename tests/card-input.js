(async()=>{
 const wait=t=>new Promise(r=>setTimeout(r,t)),q=id=>document.getElementById(id),chaos=!!q('match');
 const check=(ok,msg)=>{if(!ok)throw Error(msg);console.warn('PASS '+msg)};
 try{
 if(document.readyState!=='complete')await new Promise(r=>addEventListener('load',r));
 if(chaos){q('auto').click();q('startgame').click();G.hand[0]=['Arcane Insight','Stasis','Sanctuary','Portal','Dispel','Awakening','Haste','Counterspell'];G.hand[1]=[];paint()}
 else{hand[1]=['Awakening','Stasis','Sanctuary','Dispel','Counterspell'];hand[-1]=[];st.c[48]=2;render()}
 const handCard=n=>q(chaos?'hand':'bottom').querySelectorAll('.card')[n];
 await wait(650);window.scrollTo(0,0);
 if(handCard(0).getBoundingClientRect().bottom>innerHeight)handCard(0).scrollIntoView({block:'center'});
 await wait(60);
 console.warn('action bottom '+q(chaos?'endturn':'end').getBoundingClientRect().bottom+' hand '+handCard(0).getBoundingClientRect().top);
 const pop=q('readingCard');
 const rect=n=>handCard(n).getBoundingClientRect();
 const emit=(type,n,card=handCard(0),pointerType='touch')=>card.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType,clientX:rect(n).left+rect(n).width/2,clientY:rect(n).top+40,pointerId:1}));
 emit('pointerover',0,handCard(0),'mouse');
 check(!pop.hidden&&pop.querySelectorAll('p').length===3,'mouse preview');
 emit('pointerdown',0);emit('pointermove',2);check(pop.querySelector('h2').textContent==='Sanctuary','swipe preview');
 emit('pointerup',2);handCard(0).dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
 check(!(chaos?G.used||spell:used||cardSel!==null),'swipe without play');
 await wait(390);handCard(0).click();await wait(100);
 check(!pop.hidden&&pop.querySelectorAll('p').length===3&&!(chaos?G.used:used),'select without casting');
 await wait(2950);
 pop.querySelector('button:last-child').click();
 check(pop.hidden&&!(chaos?G.used:used),'cancel');
 handCard(1).click();check(document.querySelectorAll(chaos?'.spellTarget':'.sq.target').length>0,'highlight');
 q(chaos?'cancelspell':'cancel').click();
 handCard(0).click();handCard(0).click();await wait(2100);
 check(chaos?G.used&&G.discard[0].includes('Arcane Insight'):used&&discard[1].includes('Awakening'),'second tap casts');console.warn('ALL PASSED')
 }catch(e){console.error(e.stack)}
})();
