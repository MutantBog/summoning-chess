(() => {
  const screen = document.getElementById('titleScreen');
  const choices = document.getElementById('modeChoices');
  const skip = document.getElementById('skipIntro');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const flag = 'summoning-title-intro-seen-v1';
  let returning = new URLSearchParams(location.search).get('menu') === '1';
  try { returning=returning|| sessionStorage.getItem(flag) === 'yes'; } catch (_) {}
  let intro = false, timer;
  function finish(transition = false) {
    if (!intro) return;
    intro = false;
    clearTimeout(timer);
    screen.classList.remove('intro');
    screen.classList.toggle('arrived', transition && !reduced.matches);
    choices.inert = false;
    choices.removeAttribute('aria-hidden');
    const hadFocus = document.activeElement === skip;
    skip.hidden = true;
    document.getElementById('embers').replaceChildren();
    try { sessionStorage.setItem(flag, 'yes'); } catch (_) {}
    if (hadFocus) choices.querySelector('a').focus({preventScroll:true});
  }
  function begin() {
    intro = true;
    choices.inert = true;
    choices.setAttribute('aria-hidden','true');
    screen.classList.add('intro');
    skip.hidden = false;
    const sparks = document.getElementById('embers');
    for (let i=0;i<42;i++) {
      const el=document.createElement('i');
      const angle=i*2.39996323, distance=19+(i*7%31);
      el.className='ember';
      el.style.setProperty('--x', (Math.cos(angle)*distance).toFixed(2)+'vmin');
      el.style.setProperty('--y', (Math.sin(angle)*distance).toFixed(2)+'vmin');
      el.style.setProperty('--delay',(1.68+(i%9)*.018)+'s');
      el.style.setProperty('--spark',['#edd6ff','#a5edff','#ffe6a3'][i%3]);
      sparks.appendChild(el);
    }
    timer=setTimeout(()=>finish(true), 4100);
  }
  if (!returning && !reduced.matches) begin();
  skip.addEventListener('click',()=>finish(true));
  document.addEventListener('keydown',e=>{
    if (intro && (e.key==='Escape'||e.key==='Enter'||e.key===' ')) {
      e.preventDefault();finish(true);
    }
  });
  reduced.addEventListener?.('change',e=>{if(e.matches)finish(false)});
  addEventListener('pageshow',e=>{if(e.persisted)finish(false)});
  // Standard gamepad navigation: D-pad/stick to focus, A/Cross to choose.
  let links=[...choices.querySelectorAll('a')].filter(a=>!a.hidden);
  let selected=0,previous=new Map();
  function tick(){
    links=[...choices.querySelectorAll('a')].filter(a=>!a.hidden);selected=Math.min(selected,links.length-1);
    const active=new Map();
    for(const pad of navigator.getGamepads?.()||[]){
      if(!pad)continue;
      const direction=(pad.buttons[13]?.pressed||pad.buttons[15]?.pressed||pad.axes[1]>.55||pad.axes[0]>.55?1:0)-(pad.buttons[12]?.pressed||pad.buttons[14]?.pressed||pad.axes[1]<-.55||pad.axes[0]<-.55?1:0);
      const confirm=!!pad.buttons[0]?.pressed;
      const prev=previous.get(pad.index);
      if(prev){
        if(intro && confirm&&!prev.confirm){finish(true);links[selected].focus({preventScroll:true});}
        else if(!intro){
          if(direction&&direction!==prev.direction){selected=(selected+direction+links.length)%links.length;links[selected].focus({preventScroll:true});}
          if(confirm&&!prev.confirm){if(links.includes(document.activeElement))document.activeElement.click();else links[selected].focus({preventScroll:true});}
        }
      }
      active.set(pad.index,{direction,confirm});
    }
    previous=active;
    requestAnimationFrame(tick);
  }
  if(navigator.getGamepads)requestAnimationFrame(tick);
})();
