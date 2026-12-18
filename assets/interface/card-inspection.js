// Bind only face-up cards. Do not look up hands, indexes or game state here.
const CardLens = (() => {
  const data = new WeakMap();
  const lens = document.createElement('aside');
  lens.id='spellLens'; lens.hidden=true; lens.setAttribute('aria-label','Spell inspection');
  let active;
  const observer = new IntersectionObserver(entries=>{
    for(const entry of entries) entry.target.classList.toggle('sleeping',!entry.isIntersecting);
  });
  function visit(node,adding){
    if(node.nodeType!==1)return;
    const track=svg=>adding?observer.observe(svg):observer.unobserve(svg);
    if(node.matches('svg.art'))track(node);
    node.querySelectorAll('svg.art').forEach(track);
  }
  function hide(){active=null;lens.hidden=true;lens.replaceChildren()}
  function show(card){
    if(!card || !data.has(card) || !card.isConnected || !card.getClientRects().length ||
        innerWidth<980 || document.querySelector('dialog[open]')) return hide();
    if(active===card)return;
    active=card;
    const {name,school,description,cast,timing}=data.get(card);
    lens.style.setProperty('--accent',Grimoire.scenes[name].color);
    lens.replaceChildren();
    function add(tag,text){const el=document.createElement(tag);el.textContent=text;lens.append(el);return el}
    add('small',school);add('h2',name);
    add('div','').innerHTML=Grimoire.art(name);
    for(const [label,text] of [['Effect',description],['Casting',cast],['Timing',timing]]){
      add('small',label);add('p',text);
    }
    lens.hidden=false;
  }
  const cardOf=node=>node.closest?.('.card');
  document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')show(cardOf(e.target))});
  document.addEventListener('pointerout',e=>{if(active && !active.contains(e.relatedTarget)) hide()});
  document.addEventListener('focusin',e=>show(cardOf(e.target)));
  document.addEventListener('focusout',hide);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
  window.addEventListener('blur',hide);window.addEventListener('resize',hide);
  document.addEventListener('DOMContentLoaded',()=>{
    document.body.append(lens);visit(document.body,true);
    new MutationObserver(records=>{
      for(const r of records){r.addedNodes.forEach(n=>visit(n,true));r.removedNodes.forEach(n=>visit(n,false))}
      if(active && (!active.isConnected || !active.getClientRects().length || document.querySelector('dialog[open]')))hide();
    }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']});
  });
  return {bind:(e,info)=>data.set(e,info),show,hide};
})();
