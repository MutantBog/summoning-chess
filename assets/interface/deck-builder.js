// Chaos only. Read the game's deck and limits; keep quantity edits local to avoid restarting the art.
function updateCounts(refresh=true){
  const n=total(), legends=legendary();
  $('startgame').hidden=n!==40;
  $('deckProgress').hidden=false;
  $('deckProgress').classList.toggle('complete',n===40);
  $('deckProgressCount').textContent=n+'/40 cards';
  $('deckProgressRemaining').textContent=legends+'/2 legendary · '+(deck['The Mist']||0)+'/2 Mist · '+(n===40?'Ready':(40-n)+' left');
  $('deckProgressBar').value=n;
  $('count').textContent=n+'/40 cards · '+legends+'/2 legendary · '+(deck['The Mist']||0)+'/2 Mist';
  $('deck').replaceChildren();
  for(const c of cards){
    if(!deck[c.name])continue;
    const chip=btn(c.name+' ×'+deck[c.name]+'  −',$('deck'),()=>remove(c));
    chip.setAttribute('aria-label','Remove one '+c.name);
    chip.style.borderColor=colors[c.group];
  }
  for(const article of $('cards').children){
    const c=cards[article.dataset.index],qty=deck[c.name]||0;
    article.classList.toggle('chosen',!!qty);
    article.querySelector('small').textContent=c.school+(c.group===7?' · Legendary':'')+' · '+qty+'/'+c.max;
    article.querySelector('.minus').disabled=!qty;
    article.querySelector('.plus').disabled=n>=40||qty>=c.max||(c.group===7&&c.name!=="The Mist"&&legends>=2);
  }
  $('fill').disabled=n>=40; $('save').disabled=n!==40; drawDeckCover($('draftArt'),deck,$('name').value.trim()||'Unsaved deck');
  if(refresh && ['deck','available'].includes($('category').value))renderCollection();
}
function renderCollection(){
  const school=$('filter').value,category=$('category').value;
  const words=$('search').value.toLowerCase().trim().split(/\s+/);
  const list=$('cards');
  list.replaceChildren();
  cards.forEach((c,i)=>{
    if(school!=='All'&&school!==c.school)return;
    const qty=deck[c.name]||0;
    const capped=total()>=40||qty>=c.max||(c.group===7&&c.name!=="The Mist"&&legendary()>=2);
    if(category==='legend'&&c.group!==7 || category==='deck'&&!qty || category==='available'&&capped)return;
    const search=[c.name,c.description,c.school,castSteps[i]].join(' ').toLowerCase();
    if(words.some(w=>!search.includes(w)))return;
    const e=el('article','',list);e.dataset.index=i;e.className='card';e.classList.toggle('chosen',!!qty);
    e.style.setProperty('--c',Grimoire.scenes[c.name].color);
    e.innerHTML=art(c,i);el('strong',c.name,e);
    el('small',c.school+(c.group===7?' · Legendary':'')+' · '+qty+'/'+c.max,e);
    el('p',c.description,e);
    const controls=el('div','',e);controls.className='adjust';
    const minus=btn('−',controls,()=>remove(c)),plus=btn('+',controls,()=>add(c));
    minus.className='minus';plus.className='plus';minus.disabled=!qty;plus.disabled=capped;
    minus.setAttribute('aria-label','Remove '+c.name);plus.setAttribute('aria-label','Add '+c.name);
    btn('Info',controls,()=>inspect(c,i));btn('Preview',controls,()=>preview(c,i));holdCard(e,c,i);
  });
  $('results').textContent=list.childElementCount?list.childElementCount+' spells':'No matching spells. Try clearing your filters.';
}
function drawDeckCover(cover,d,name){
 const profile=DeckComposer.profile(cards,d);
 const primary=colors[schools.indexOf(profile.primary)]||'#49345d',secondary=colors[schools.indexOf(profile.secondary)]||'#8d744b';
 cover.style.setProperty('--deck-primary',primary);cover.style.setProperty('--deck-secondary',secondary);cover.style.setProperty('--deck-angle',profile.angle+'deg');cover.style.setProperty('--deck-spacing',profile.spacing+'px');
 cover.replaceChildren();
 const artwork=el('div','',cover);artwork.className='deck-cover-art';
 if(profile.featured)artwork.innerHTML=Grimoire.art(profile.featured);
 else {const empty=el('span','✦',artwork);empty.className='deck-cover-empty'}
 const title=el('strong',name,cover);title.title=name;el('small',profile.primary+' · '+Object.values(d).reduce((a,b)=>a+b,0)+'/40',cover);
}
function render(){
 renderCollection();updateCounts(false);
 $('saved').replaceChildren();
 if(!saved.length)el('small','No decks saved in this browser yet.',$('saved'));
 saved.forEach(d=>{
   const e=el('div','',$('saved'));e.className='deck-case';e.tabIndex=0;e.setAttribute('aria-label',d.name);
   const cover=el('div','',e);cover.className='deck-cover';drawDeckCover(cover,d.deck,d.name);
   const actions=el('div','',e);actions.className='deck-case-actions';
   const load=()=>{id=d.id;deck={...d.deck};$('name').value=d.name;$('description').value=d.description||'';$('theme').value=DeckComposer.themes.includes(d.theme)?d.theme:'Balanced';$('customTools').hidden=false;$('themePicker').hidden=true;$('msg').textContent='Editing '+d.name+' · Saving updates this deck.';render()};
   cover.onclick=load;btn('Load',actions,load);
   btn('Delete',actions,()=>{if(!legacyArchiveReady){$('msg').textContent='Legacy deck archive unavailable; saved decks have not been changed.';return}if(!confirm('Delete saved deck "'+d.name+'"?'))return;let next=saved.filter(x=>x.id!==d.id);try{localStorage.setItem(key,JSON.stringify(next));saved=next;if(id===d.id)id=null;$('msg').textContent='Deck deleted.';render()}catch{$('msg').textContent='Browser storage unavailable; deck not deleted.'}});
 });
}
