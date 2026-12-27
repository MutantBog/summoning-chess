// Local visual preferences are independent of accounts and match saves.
(()=>{
 const root=document.querySelector('.playing'),key='sc.display.v1';
 if(!root)return;
 const settings={size:100,contrast:true,compact:false,focus:false};
 try{Object.assign(settings,JSON.parse(localStorage.getItem(key)))}catch{}
 const tools=document.createElement('div');
 tools.className='displayTools';
 tools.innerHTML='<button type="button" aria-haspopup="dialog">Display</button><button type="button" aria-pressed="false">Focus</button>';
 const modal=document.createElement('dialog');
 modal.id='displayPanel';modal.setAttribute('aria-labelledby','displayTitle');
 modal.innerHTML='<form method="dialog"><h2 id="displayTitle">Board display</h2><label>Board width <output></output><input type="range" min="70" max="100" step="5" name="size"></label><label><input type="checkbox" name="contrast"> High contrast pieces</label><label><input type="checkbox" name="compact"> Collapse player information</label><label><input type="checkbox" name="focus"> Focus mode</label><button>Done</button></form>';
 document.body.append(modal);
 root.querySelector('#matchMenu').after(tools);
 const [open,focus]=tools.children;
 function apply(){
  const size=Math.max(70,Math.min(100,Number(settings.size)||100));
  root.style.setProperty('--board-size',size+'%');
  root.style.setProperty('--board-scale',size/100);
  modal.querySelector('output').value=size+'%';
  for(const input of modal.querySelectorAll('input')){
   if(input.type==='range')input.value=size;
   else {input.checked=!!settings[input.name];document.body.classList.toggle('display-'+input.name,input.checked)}
  }
  focus.textContent=settings.focus?'Exit focus':'Focus';
  focus.setAttribute('aria-pressed',String(!!settings.focus));
  try{localStorage.setItem(key,JSON.stringify(settings))}catch{}
  window.dispatchEvent(new Event('resize'))
 }
 focus.onclick=()=>{settings.focus=!settings.focus;apply()};
 open.onclick=()=>modal.showModal();
 modal.oninput=e=>{const t=e.target;settings[t.name]=t.type==='range'?+t.value:t.checked;apply()};
 apply();
 const board=root.querySelector('#board,#liveboard');
 const tray=document.createElement('div');tray.id='returnTray';board.before(tray);
 function colors(){
  tray.textContent=['topLabel','bottomLabel'].map(id=>document.getElementById(id)?.textContent||'').filter(t=>t.includes(' · Awaiting ')).map(t=>t.split(' · ')[0]+' · Awaiting '+t.split(' · Awaiting ')[1]).join('   ');
  for(const badge of board.querySelectorAll('.count')){
   const color=['','#489cff','#ab78ff','#ffb838','#f44367'][Number(badge.textContent)];
   if(!color)continue;
   badge.classList.add('numberBadge');
   badge.style.setProperty('--r',color);
   badge.parentElement.style.setProperty('--r',color);
   badge.closest('.sq')?.style.setProperty('--aura',color)
  }
 }
 new MutationObserver(colors).observe(board,{childList:true,subtree:true});colors()
})();
