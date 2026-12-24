// Shared preview and input policy. Only face-up cards are bound.
const PlayingHand=(()=>{
 const root=document.getElementById('match')||document.querySelector('main');
 const hand=document.getElementById('hand')||document.getElementById('bottom');
 const cancel=document.getElementById('cancelspell')||document.getElementById('cancel');
 const pop=document.createElement('article'),copy=document.createElement('div'),footer=document.createElement('footer');
 pop.id='readingCard';pop.hidden=true;pop.setAttribute('aria-label','Spell card');copy.className='readingText';
 pop.append(copy,footer);document.body.append(pop);
 const data=new WeakMap();
 let current,press,until=0,locked=false,muted=false;
 function hide(){
  current?.classList.remove('reading');current=null;locked=false;pop.hidden=true;copy.replaceChildren();footer.replaceChildren()
 }
 function position(){
  if(!current)return;
  const r=current.getBoundingClientRect(),w=document.documentElement.clientWidth,h=innerHeight;
  pop.style.maxWidth=(w-12)+"px";
  const b=hand.getBoundingClientRect();
  const gutter=w>=980?Math.max(6,b.left):6;
  const x=Math.max(gutter,Math.min(w-pop.offsetWidth-gutter,r.left+r.width/2-pop.offsetWidth/2));
  const bottom=Math.min(h-5,r.top+10);
  let y=bottom-pop.offsetHeight;
  if(r.top<0||r.top>=h||r.bottom<0){hide();return}
  if(y<5&&r.bottom+pop.offsetHeight<h)y=r.bottom+3;
  pop.style.left=x+'px';pop.style.top=Math.max(5,y)+'px';
  if(innerWidth>innerHeight&&h<=600){pop.style.left='6px';pop.style.top=Math.max(5,(h-pop.offsetHeight)/2)+'px'}
 }
 function show(card,pin=false){
  if(!card||!data.has(card)||!card.isConnected||document.querySelector('dialog[open]'))return;
  if(card===current&&locked===pin)return;
  if(!pin&&card.classList.contains('padFocus')){
   const b=card.getBoundingClientRect();
   if(b.bottom>innerHeight||b.top<0)card.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  hide();current=card;locked=pin;
  const {info,why,count}=data.get(card);
  card.classList.add('reading');
  CardLens.present(copy,info);pop.style.setProperty('--accent',copy.style.getPropertyValue('--accent'));
  pop.classList.toggle('pinned',pin);pop.hidden=false;copy.scrollTop=0;
  function button(text,fn){
   let b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;footer.append(b)
  }
  if(pin){
   if(!why)button(count?'Choose target'+(count>1?'s':''):'Cast '+info.name,()=>{
    hide();if(!count&&card.isConnected)card.click()
   });
   else {let t=document.createElement('span');t.textContent=why;footer.append(t)}
   button(why?'Close':'Cancel',()=>{hide();if(!why)cancel.click()})
  }else footer.textContent=why||'Select to play';
  position()
 }
 function bind(card,info,count,why,fn){
  data.set(card,{info,count,why});card.setAttribute('aria-disabled',String(!!why));
  card.setAttribute('aria-label',info.name+'. '+info.description+' '+info.cast+' '+(why||''));
  if(card.tagName!=='BUTTON'){
   card.tabIndex=0;card.setAttribute('role','button');
   card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)card.click()}}
  }
  card.oncontextmenu=e=>e.preventDefault();
  card.onclick=e=>{
   if(!card.isConnected||e.detail&&performance.now()<until||document.querySelector('dialog[open]'))return;
   if(why){show(card,true);return}
   hide();muted=true;fn();
  };
 }
 function selected(){
  const card=hand.querySelector('.card.sel');
  if(card)show(card,true)
 }
 function hit(e){
  const list=[...hand.querySelectorAll('.card')];
  if(hand.classList.contains('fan-hand'))return list[HandFan.indexAt(e.clientX)];
  return list.find(c=>{const b=c.getBoundingClientRect();return e.clientX>=b.left&&e.clientX<=b.right})
 }
 hand.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.card'))return;
  press={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};muted=false;
  if(e.pointerType!=='mouse')show(e.target.closest('.card'));

 });
 hand.addEventListener('pointermove',e=>{
  if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>8)press.moved=true;
  if(!press&&e.pointerType!=='mouse'||locked&&!press?.moved)return;
  if(muted&&!e.movementX&&!e.movementY)return;
  muted=false;
  const c=hit(e);if(c)show(c);else if(!locked)hide()
 });
 function up(e){
  if(!press||press.id!==e.pointerId)return;
  if(press.moved||Math.hypot(e.clientX-press.x,e.clientY-press.y)>8||e.type==='pointercancel'){until=performance.now()+360;hide()}
  press=null
 }
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
 hand.addEventListener('pointerleave',()=>{if(!locked&&!press)hide()});
 hand.addEventListener('pointerover',e=>{
  if(e.pointerType==='mouse'&&!locked&&!muted&&!press)show(e.target.closest('.card'))
 });
 hand.addEventListener('focusin',e=>{if(!press&&!locked)show(e.target.closest('.card'))});
 document.addEventListener('pointerdown',e=>{if(!pop.contains(e.target)&&!hand.contains(e.target))hide()},true);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&current){e.preventDefault();hide();cancel.click()}
 },true);
 new MutationObserver(()=>{if(current&&!current.isConnected)hide()}).observe(hand,{childList:true});
 window.addEventListener('resize',hide);window.addEventListener('blur',hide);window.addEventListener('scroll',position,{passive:true});
 // Keep actions available. Settings expand in place on compact screens.
 root.classList.add('playing');
 const gear=document.createElement('button');gear.id='matchMenu';gear.type='button';gear.textContent='☰  Game';
 gear.setAttribute('aria-expanded','false');
 gear.onclick=()=>gear.setAttribute('aria-expanded',String(root.classList.toggle('settings-open')));
 root.prepend(gear);
 return {bind,show,selected,hide,owns:c=>data.has(c)};
})();
globalThis.PlayingCardUI=PlayingHand;
