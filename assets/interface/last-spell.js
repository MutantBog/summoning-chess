// Public presentation state only. Never read a hand, a target, replay or discard pile.
const LastSpell = (()=>{
  const latest=new Map();
  let panel, toggle, summary, content, announcement, displayed, sheet, root;
  const title="Opponent's Last Spell";
  const desktop=matchMedia('(min-width:1251px) and (min-height:600px)');
  function layout(){
    if(desktop.matches&&sheet.open)sheet.close();
    if(desktop.matches)root.insertBefore(panel,sheet);
    else sheet.insertBefore(panel,sheet.firstChild);
    toggle.hidden=desktop.matches;
    panel.hidden=!desktop.matches&&!sheet.open;
    toggle.setAttribute('aria-expanded',String(sheet.open));
  }
  function mount(){
    root=document.createElement('div');
    root.id='opponentRecord';
    root.innerHTML=`<button type="button" id="lastSpellToggle" aria-controls="lastSpellSheet" aria-haspopup="dialog"></button>
      <aside id="lastSpell" class="spellPanel" aria-label="${title}">
        <header>${title}</header><strong></strong><div></div>
      </aside><dialog id="lastSpellSheet" aria-label="${title}">
        <button type="button" autofocus>Close</button>
      </dialog><span role="status" aria-atomic="true"></span>`;
    toggle=root.querySelector('button');panel=root.querySelector('aside');
    summary=panel.querySelector('strong');content=panel.querySelector('div');
    announcement=root.querySelector('[role=status]');
    sheet=root.querySelector('dialog');
    sheet.querySelector('button').onclick=()=>sheet.close();
    let savedY;
    function restoreScroll(){
      if(savedY!==undefined&& !desktop.matches)window.scrollTo(0,savedY);
    }
    sheet.onclose=()=>{
      if(sheet.open)return;
      toggle.setAttribute('aria-expanded','false');panel.hidden=!desktop.matches;
      restoreScroll();savedY=undefined;
    };
    sheet.onclick=e=>{if(e.target===sheet){
      const b=sheet.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close();
    }};
    toggle.onclick=()=>{
      if(desktop.matches||sheet.open)return;
      savedY=window.scrollY;panel.hidden=false;sheet.showModal();panel.scrollTop=0;restoreScroll();
      toggle.setAttribute('aria-expanded','true');
    };
    document.getElementById('topLabel').before(root);
    desktop.addEventListener('change',layout);layout();
  }
  function reset(){
    latest.clear();displayed=undefined;if(sheet?.open)sheet.close();
    if(panel){layout();content.replaceChildren();summary.textContent=toggle.textContent=announcement.textContent=''}
  }
  // Only the final response survives. Each previous link alternates success/failure.
  function settle(caster,other,publicName,reactions){
    for(let i=0;i<=reactions;i++){
      const name=i?'Counterspell':publicName;
      if(name)latest.set(i%2?other:caster,{name,result:(reactions-i)%2?'Countered':'Resolved'});
    }
  }
  function show(opponent,lookup){
    if(!panel)mount();
    const entry=latest.get(opponent)||null;
    if(displayed===entry)return;
    displayed=entry;panel.scrollTop=0;
    const text=entry?entry.name+' · '+entry.result:'No public spell yet';
    toggle.textContent=title+' · '+text;
    announcement.textContent=title+': '+text;
    summary.textContent=entry?entry.result:text;
    panel.dataset.result=entry?.result||'';
    panel.style.setProperty('--accent',entry?Grimoire.scenes[entry.name].color:'#bca67f');
    if(!entry){content.replaceChildren();return}
    CardLens.present(content,lookup(entry.name));
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const target=panel.hidden?toggle:panel;
      target.animate?.([{boxShadow:'0 0 24px var(--accent,#f8d894)'},{boxShadow:getComputedStyle(target).boxShadow}],750);
    }
  }
  function snapshot(){return [...latest.entries()]}
  function restore(entries){reset();for(const [side,entry] of Array.isArray(entries)?entries:[]){if(Number.isInteger(side)&&entry&&Grimoire.scenes[entry.name]&&['Countered','Resolved'].includes(entry.result))latest.set(side,entry)}}
  return {reset,settle,show,snapshot,restore};
})();
