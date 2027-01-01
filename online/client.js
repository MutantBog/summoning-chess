(()=>{
'use strict';
const el=id=>document.getElementById(id),display=(id,t)=>el(id).textContent=t,who=x=>x?'Black':'White';
const prompt=el('prompt');
if(location.hash.startsWith('#decks=')){
 try{
  const incoming=JSON.parse(decodeURIComponent(location.hash.slice(7))).slice(0,5);
  if(incoming.every(d=>typeof d.name==='string'&&d.deck&&typeof d.deck==='object'))sessionStorage.setItem('sc.imports',JSON.stringify(incoming))
 }catch{}
 history.replaceState(null,'',location.pathname)
}
let code=location.hash.slice(1).toUpperCase(),seat='',rev=-1,state,mode,lastEvent=0;
let paired=false,presenting=false,queue=Promise.resolve(),busy=false,sel=-1,spell=-1,chosen=[],allowed=[],errorTimer;
const fail=err=>{
 display('error',err.message);el('error').hidden=false;clearTimeout(errorTimer);
 errorTimer=setTimeout(()=>el('error').hidden=true,4500)
};
const authKey='sc.player.v1',guestKey='sc.guest.games.v1';
let token=localStorage.getItem(authKey)||'',player='',sockets=true,connected=false,ws,retry,attempt=0,stopped=false;
let players=[],nextId=0;
const pending=new Map();
const issue=d=>Object.assign(Error(d.error||'Could not reach the game server.'),{status:d.status});
async function request(a){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);
 try{
  const r=await fetch('duel',{method:'POST',headers:{'Content-Type':'application/json','X-Seat':seat,'X-Player':token},body:JSON.stringify({code,rev,...a}),signal:ctrl.signal});
  const data=await r.json();
  if(!r.ok)throw issue({...data,status:r.status});return data
 }finally{clearTimeout(timer)}
}
function status(message){
 const banner=el('connection');banner.hidden=!message;banner.textContent=message||'';
 if(message){const a=document.createElement('a');a.href='online.html';a.textContent='Lobby';banner.append(a)}
}
function remember(){
 if(!seat||seat==='account')return;
 const games=JSON.parse(localStorage.getItem(guestKey)||'{}');
 if(state?.result)delete games[code];
 else games[code]={seat,mode,waiting:!state,side:state?.side??0,code};
 localStorage.setItem(guestKey,JSON.stringify(games))
}
function action(a){
 if(!sockets)return request(a);
 if(!connected||ws?.readyState!==1)return Promise.reject(Error('Reconnecting. Wait for your board to refresh.'));
 return new Promise((resolve,reject)=>{
  const id=++nextId;
  const timer=setTimeout(()=>{pending.delete(id);reject(Error('Reply delayed. Restoring saved position.'));reopen()},10000);
  pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({code,rev,id,...a}))
 })
}
function detach(){
 connected=false;clearTimeout(retry);
 if(ws){const old=ws;ws=null;old.close()}
 for(const entry of pending.values()){clearTimeout(entry.timer);entry.reject(Error('Connection interrupted.'))}
 pending.clear()
}
function again(err){
 detach();if(stopped)return;
 if([401,403,404].includes(err?.status)){stopped=true;status(err.message+' ');return}
 status('Reconnecting… ');retry=setTimeout(openGame,Math.min(12000,500*2**Math.min(attempt++,5)))
}
function reopen(){
 if(!seat||stopped)return;
 detach();openGame()
}
let generation=0;
async function openGame(){
 if(stopped||!seat)return;
 const n=++generation;
 try{
  if(!sockets){
   const data=await request({type:'poll'});
   if(n!==generation)return;
   connected=true;status();attempt=0;receive(data);
   retry=setTimeout(openGame,2600);return
  }
  const {ticket}=await request({type:'connect'});
  if(n!==generation||stopped)return;
  const url=new URL('live',location.href);url.protocol=location.protocol==='https:'?'wss:':'ws:';
  const link=ws=new WebSocket(url,['sc-v1',ticket]);
  retry=setTimeout(()=>{if(ws===link&&!connected)again()},11000);
  link.onmessage=e=>{
   if(ws!==link)return;
   const data=JSON.parse(e.data);
   if('presence' in data){
    paired=data.presence;
    if(state&&!state.result)status(paired?'':'Paused · Waiting for your opponent to reconnect. ');
    return
   }
   const job=pending.get(data.id);
   if(job){
    clearTimeout(job.timer);pending.delete(data.id);
    if(data.error)job.reject(issue(data));else job.resolve(data);
    return
   }
   if(data.error)return again(issue(data));
   if(!connected){connected=true;clearTimeout(retry);attempt=0;status();rev=-1}
   receive(data)
  };
  link.onclose=e=>{
   if(ws!==link)return;
   if(e.code===4001){stopped=true;detach();status('Game opened in another tab. ');return}
   again()
  }
 }catch(e){if(n===generation)again(e)}
}
addEventListener('online',reopen);
addEventListener('offline',()=>{if(seat){generation++;again()}});
addEventListener('pagehide',()=>{generation++;detach()});
addEventListener('pageshow',e=>{if(e.persisted)reopen()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&seat&&!stopped&&!busy){
 if(!connected)reopen();else action({type:'poll'}).then(receive).catch(()=>reopen())
}});
function ask(title,text,items){
 display('question',title);display('explain',text);el('buttons').replaceChildren();
 for(const [label,action,disabled] of items){
  const b=document.createElement('button');b.textContent=label;b.disabled=!!disabled;
  b.onclick=()=>{prompt.close();action?.()};el('buttons').append(b)
 }
 if(!prompt.open)prompt.showModal()
}
prompt.oncancel=e=>{if(state?.pending?.respond)e.preventDefault()};
function clear(){PlayingHand.hide();sel=spell=-1;chosen=[];allowed=[]}
function receive(data){
 queue=queue.then(()=>applyView(data)).catch(e=>{console.error(e);fail(e);presenting=false});
 return queue
}
async function applyView(data){
 if(data.unchanged||data.rev<=rev)return;
 const first=!state;
 rev=data.rev;mode=data.mode;state=data.state;
 players=data.players||[];remember();
 if(!state)return waiting();
 el('again').hidden=!state.result;el('end').hidden=!!state.result;el('cancelspell').hidden=!!state.result;
 el('lobby').hidden=true;el('match').hidden=false;
 clear();prompt.close();
 if(first){if(SCGameEnvironment.id!==SCEnvironmentRotation.ids[data.scene])SCGameEnvironment.rotate(data.scene??0);paint();if(sockets&&!paired)status('Paused · Waiting for your opponent to reconnect. ')}
 presenting=true;
 if(data.barrier&&!data.barrier.done&&first)lastEvent=data.barrier.from;
 for(const evt of state.events){
  if(evt.id<=lastEvent)continue;
  lastEvent=evt.id;
  if(first&&(!data.barrier||data.barrier.done||evt.id<=data.barrier.from))continue;
  try{await Cinema.play(evt)}catch(err){console.warn('Presentation',err)}
 }
 paint();
 if(data.barrier){
  if(!data.barrier.done)action({type:'ready'}).then(receive).catch(()=>reopen());
  return
 }
 presenting=false;
 if(state.result.includes('wins')){
  const w=state.result.startsWith('White')?0:1;
  SCWizards.react(w,'victory');SCWizards.react(1-w,'defeat')
 }else if(state.checked)SCWizards.react(state.active,'check');
 if(state.pending?.respond){
  const p=state.pending;
  if(p.options){
   ask(p.kind==='placement'?'Return piece':p.kind==='step'?'Portal · Free step':'Chaos Storm · Promotion',p.kind==='placement'?'Choose an adjacent return square.':p.kind==='step'?'Choose an empty adjacent square or stay here.':'Choose a pawn and piece. Queens first.',p.options.map(o=>[o.label,()=>send('decision',{target:o.i,promote:o.k})]))
  }else if(p.kind==='return'){
   ask('Return '+p.spell+'?', 'You have reached the limit for this piece. Wait for an opening or give it up permanently.',[['Await return',()=>send('awaitReturn')],['Decline permanently',()=>send('declineReturn')]])
  }else if(p.kind==='slow-haste'){
   const names={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen'};
   const choices=p.targets.map(i=>{
    const piece=state.board[i]?.p?.toLowerCase()||'piece';
    return ['Use Haste on '+names[piece]+' at '+square(i),()=>send('haste',{target:i})]
   });
   choices.push(['Keep Haste',()=>send('pass')]);
   ask('Slow — Haste compensation','Choose a different waiting piece to activate now. The slowed piece cannot receive this Haste. Or keep Haste in your hand for later.',choices)
  }else ask('Counter '+p.spell+'?',p.targets.length?'Target '+p.targets.map(square).join(', '):'You can play Counterspell now.',
   [['Counterspell',()=>send('counter')],['Pass',()=>send('pass')]])
 }
}
async function send(type,args={}){
 if(busy||presenting||!connected)return;
 if(sockets&&!paired&&type!=='resign')return fail(Error('Paused until your opponent reconnects.'));
 busy=true;
 try{
  const data=await action({type,...args});
  if(data.menu){
   const {soul,keys,options,square:destination}=data.menu;
   return ask(data.menu.revive?'Resurrection':soul?'Soul Exchange':'Pawn promotion',data.menu.revive?'Choose a captured piece.':soul?'Sacrifice the piece on '+square(args.targets[0])+' and return your choice there with a count of two.':'Choose the new piece on '+square(destination)+'.',[...keys.map(k=>[pieceNames[k],()=>send('cast',{...args,choice:k}),!options.includes(k)]),['Cancel',()=>{clear();paint()}]])
  }
  if(type==='targets'){
   allowed=data.targets;
   if(!allowed.length){clear();fail(Error('No legal targets for this spell.'))}
   paint();if(!chosen.length&&spell>=0)PlayingHand.selected()
  }else receive(data)
 }catch(e){
  fail(e);clear();if(state)paint();if(connected)reopen()
 }finally{busy=false}
}
function square(i){return 'abcdefgh'[i%8]+(8-(i>>3))}
const pieceNames={q:'Queen',r:'Rook',n:'Knight',b:'Bishop',p:'Pawn'};
function tap(i){
 if(presenting||busy||state.side!==state.active||state.pending||state.result)return;
 PlayingHand.hide();
 if(spell>=0){
  if(!state.hand[spell].arity||!allowed.includes(i))return;
  chosen.push(i);
  return send(chosen.length===state.hand[spell].arity?'cast':'targets',{index:spell,targets:chosen})
 }
 if(state.checked&&state.board[i]?.p&&state.board[i].p.toLowerCase()!=='k'&&((state.board[i].p===state.board[i].p.toUpperCase())===(state.side===0)))Cinema.toast(Cinema.warning,4200);
 const moves=state.moves.filter(m=>m[0]===sel&&m[1]===i);
 if(moves.length){
  const play=m=>send('move',{from:m[0],to:m[1],promote:m[2]});
  if(mode==='chaos'&&moves[0][2])return ask('Pawn promotion','Choose an available piece.',[...'qrbn'].map(k=>{const m=moves.find(m=>m[2]===k);return [pieceNames[k],()=>play(m),!m]}));
  if(moves.length===1)return play(moves[0]);
  return ask('Promote pawn','Choose a piece.',moves.map(m=>[({q:'Queen',r:'Rook',b:'Bishop',n:'Knight'})[m[2].toLowerCase()],()=>play(m)]))
 }
 sel=state.moves.some(m=>m[0]===i)&&i!==sel?i:-1;paint()
}
function select(i){
 if(busy||presenting)return;
 const count=state.hand[i].arity;
 if(spell===i&&!count)return send('cast',{index:i,targets:[]});
 clear();spell=i;
 if(!count&&mode==='arcane'&&state.hand[i].info.name==='Awakening')allowed=state.board.flatMap((p,i)=>p?.c&&((p.p===p.p.toUpperCase())===(state.side===0))?[i]:[]);
 if(count)return send('targets',{index:i,targets:[]});
 paint();PlayingHand.selected()
}
function paint(){
 const s=state,x=s.side,our=x===s.active&&!s.pending&&!s.result;
 const label=i=>who(i)+(i===x?' (you)':players[i]?' · '+players[i]:'')+' · Deck '+s.counts[i].deck+' · Discard '+s.counts[i].discard+' · Hand '+s.counts[i].hand+(s.waiting?.[i]?' · Awaiting '+s.waiting[i]:'');
 display('topLabel',label(1-x));display('bottomLabel',label(x));
 if(s.last)LastSpell.restore([[1-x,s.last]]);
 LastSpell.show(1-x,k=>s.lastInfo||({...cards.find(c=>c.name===k),cast:castingByName[k],timing:k==='Counterspell'?'Reaction on either turn.':'Before or after moving.'}));
 const board=el('liveboard');board.replaceChildren();
 for(let j=0;j<64;j++){
  const i=x?63-j:j,p=s.board[i],b=document.createElement('button');b.id='sq'+i;
  b.className='sq'+((i+(i>>3))%2?' dark':'');
  b.title=square(i);
  if(p?.fog){b.classList.add('fog');b.textContent='☁'}
  if(p?.wall)b.textContent='▥';
  if(p?.p){
   b.innerHTML=PieceArt.render(p.p);
   if(p.f)b.classList.add('iced');if(p.mirror)b.classList.add('mirrored');b.title=[square(i),p.c?'Waiting '+p.c+(p.dispel?' · Exposed':' · Protected from capture'):'',p.f?'Frozen':'',p.h?'Shielded':'',p.slowImmune?'Immune to Haste':''].filter(Boolean).join(' · ');
   b.setAttribute('aria-label',p.p+' '+b.title);
   if(p.c){
    const badge=document.createElement('span');badge.className='count';badge.textContent=p.c;
    b.classList.add('waiting');b.style.setProperty('--aura',p.c===2?'#b375fb':'#75bfff');
    badge.style.setProperty('--r',p.c===2?'#b375fb':'#75bfff');b.append(badge)
   }
   const mark=document.createElement('em');mark.textContent=(p.f?'❄':'')+(p.h||p.ward?'⬡':'')+(p.slowImmune?'⊘':'')+(p.dispel?'✧':'')+(p.portal?'◉':'');if(p.slowImmune)mark.title='Slow — immune to Haste until active';b.append(mark)
  }
  if(i===sel||chosen.includes(i)||s.pending?.targets.includes(i))b.classList.add('chosen');
  if(allowed.includes(i))b.classList.add('spellTarget');
  if(sel!==-1&&s.moves.some(m=>m[0]===sel&&m[1]===i))b.classList.add('legal');
  if(s.gates?.includes(i))b.classList.add('gateSquare');
  if(allowed.includes(i)&&s.hand[spell]?.info.name==='Meteor'){
   b.onpointerenter=b.onpointerdown=b.onfocus=()=>Cinema.preview(i);b.onpointerleave=b.onblur=()=>Cinema.preview()
  }
  b.onclick=()=>tap(i);board.append(b)
 }
 const hand=el('hand');hand.replaceChildren();
 s.hand.forEach(({info,why,arity},i)=>{
  const b=document.createElement('button');
  b.className='card'+(i===spell?' sel':'');b.style.setProperty('--c',Grimoire.scenes[info.name].color);
  b.textContent=info.name;b.insertAdjacentHTML('beforeend',Grimoire.art(info.name));hand.append(b);
  PlayingHand.bind(b,info,arity,our?why:'Wait for your turn.',()=>select(i))
 });
 HandFan.refresh(hand);
 Cinema.update({active:s.active,turn:s.turn,view:x,board:s.board.map(p=>p?.fog?'?':p?.p?p.p+p.c:'.'),events:s.events,counts:s.counts.map(c=>c.deck),checked:s.checked,done:s.result,draw:s.events.findLast(e=>e.kind==='draw')?.draw});SCWizards.orient(x);
 el('end').disabled=!s.canEnd;el('resign').disabled=!!s.result;
 display('cancelspell',s.extra&&spell<0&&sel<0?'Skip extra move':'Cancel');
 const turn=s.pending?(s.pending.options?'Waiting for '+(s.pending.kind==='storm'?'promotion':'Portal')+' choice…':s.pending.kind==='return'?'Waiting for return decision…':s.pending.kind==='slow-haste'?'Waiting for Haste decision…':'Waiting for Counterspell response…'):(our?'Your turn':who(s.active)+' to play')+(s.checked?' · Check':'')+(s.help?.length?' · Escape options: '+s.help.join(', '):'');
 display('notice',s.result||(spell>=0?(s.hand[spell].arity?'Choose a highlighted target':'Tap again to cast'):turn+' · '+(s.extra==='spirit'?'Vengeful Spirit · Move another non-king or skip.':s.extra?'Overclock · Move again or skip.':s.log)));
}
el('cancelspell').onclick=()=>{
 if(!state||busy)return;
 if(state.extra&&sel===-1&&spell===-1)return send('skip');
 clear();paint()
};
el('end').onclick=()=>{
 if(!state.canEnd)return;
 if(state.over)return ask('Hand limit','Choose one card to discard. Then end your turn.',
  [...state.hand.flatMap((h,i)=>h.locked?[]:[[h.info.name,()=>send('discard',{index:i})]]),['Go back']]);
 send('end')
};
el('resign').onclick=()=>ask('Resign this game?','Your opponent wins the duel.',[['Keep playing'],['Resign',()=>send('resign')]]);
el('sync').onclick=()=>{stopped=false;reopen()};
function start(room){
 code=room.code;seat=room.seat;mode=room.mode||el('mode').value;stopped=false;
 history.replaceState(null,'','#'+code);
 el('options').hidden=true;el('waiting').hidden=true;display('welcome','Opening your game…');
 remember();openGame()
}
function waiting(){
 el('waiting').hidden=false;display('invite',code.match(/.{4}/g).join(' '));
 display('welcome','Share this code or invitation link privately. White moves first.')
}
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);display('copy','Link copied')}catch{display('welcome','Share the code below or copy your address bar.')}};
el('mute').onclick=()=>display('mute',Cinema.muting()?'Sound off':'Sound on');
const decks=JSON.parse(localStorage.getItem('summoning-chaos-decks-v1')||'[]');
for(const [i,d] of JSON.parse(sessionStorage.getItem('sc.imports')||'[]').entries())decks.push({name:d.name,deck:d.deck,id:'import'+i});
for(const d of decks)if(d.deck?.Guardian){d.deck['On Guard']=1;delete d.deck.Guardian}
const selection=()=>({scene:SCEnvironmentRotation.ids.indexOf(SCGameEnvironment.id),mode:el('mode').value,theme:el('theme').value,deck:el('mode').value==='chaos'?decks.find(d=>'deck'+d.id===el('theme').value)?.deck:undefined});
el('buildDeck').onclick=()=>{sessionStorage.setItem('sc.invite',el('code').value);el('buildDeck').href='chaos.html?multiplayer=1&new=1'+location.hash};

async function enter(type){
 if(busy||seat)return;busy=true;
 try{
  const roomCode=type==='join'?el('code').value.replace(/\s/g,'').toUpperCase():'';
  if(roomCode&&JSON.parse(localStorage.getItem(guestKey)||'{}')[roomCode])return fail(Error('You already have this game. Choose Resume.'));
  start(await request({type,code:roomCode,...selection()}))
 }catch(e){fail(e)}finally{busy=false}
}
el('create').onclick=()=>enter('create');
el('enter').onsubmit=e=>{e.preventDefault();enter('join')};
el('mode').onchange=()=>el('choose').hidden=el('mode').value!=='chaos';
function toggle(pub){
 el('public').hidden=!pub;el('private').hidden=pub;
 el('publicTab').setAttribute('aria-pressed',String(pub));el('privateTab').setAttribute('aria-pressed',String(!pub));
 display('find',player?'Find opponent':'Sign in to play')
}
el('privateTab').onclick=()=>toggle(false);el('publicTab').onclick=()=>toggle(true);
let timer,searching=false,queueBusy=false;
function searchUI(on){
 searching=on;clearTimeout(timer);el('searching').hidden=!on;el('setup').hidden=on;
 el('saves').hidden=on||!el('savedGames').children.length;el('account').disabled=on
}
async function matchmake(cancel=false){
 if(queueBusy||seat)return;
 if(!player)return el('auth').showModal();
 queueBusy=true;searchUI(true);el('stop').disabled=true;
 display('queueStatus','Looking for an opponent in '+el('mode').selectedOptions[0].textContent+'…');
 try{
  const r=await request({type:cancel?'cancelQueue':'queue',...selection()});
  if(r.code){searchUI(false);start(r)}
  else if(r.waiting)timer=setTimeout(()=>matchmake(),7000);
  else searchUI(false)
 }catch(e){searchUI(false);fail(e)}finally{queueBusy=false;el('stop').disabled=false}
}
el('stop').onclick=()=>matchmake(true);el('find').onclick=()=>matchmake();
el('account').onclick=async()=>{
 if(!player)return el('auth').showModal();
 try{await request({type:'logout'});localStorage.removeItem(authKey);location.replace('online.html')}catch(e){fail(e)}
};
el('back').onclick=()=>el('auth').close();
el('auth').oncancel=e=>{if(!el('newKey').hidden)e.preventDefault()};
async function sign(type){
 if(busy||!el('player').reportValidity())return;
 busy=true;
 try{
  const data=await request({type,name:el('player').value.trim(),secret:el('secret').value.trim()});
  el('secret').value='';localStorage.setItem(authKey,data.token);
  if(type==='register'){
   el('credentials').hidden=true;el('newKey').hidden=false;display('shownKey',data.secret)
  }else location.reload()
 }catch(e){display('authError',e.message)}finally{busy=false}
}
el('credentials').onsubmit=e=>{e.preventDefault();sign('login')};
el('register').onclick=()=>sign('register');
el('copyKey').onclick=async()=>{try{await navigator.clipboard.writeText(el('shownKey').textContent);display('copyKey','Copied')}catch{display('copyKey','Select and copy the key above')}};
el('savedKey').onclick=()=>{display('shownKey','');location.reload()};
addEventListener('storage',e=>{if(e.key===authKey&&token!==e.newValue)location.replace('online.html')});
addEventListener('hashchange',()=>{if(seat)return location.reload();code=location.hash.slice(1).toUpperCase();el('code').value=code;toggle(false)});
request({type:'hello'}).then(data=>{
 sockets=data.sockets;player=data.name;
 if(token&&!player){token='';localStorage.removeItem(authKey)}
 for(const theme of data.themes)el('theme').add(new Option(theme,theme));
 for(const d of decks){
  const value='deck'+d.id;
  el('theme').add(new Option(d.name,value));
  const b=document.createElement('button');b.type='button';b.className='scBack';b.textContent=d.name;
  b.onclick=e=>{e.preventDefault();el('theme').value=value;el('theme').dispatchEvent(new Event('change'))};el('deckCases').append(b)
 }
 el('theme').onchange=()=>[...el('deckCases').children].forEach((b,i)=>b.setAttribute('aria-pressed',String('deck'+decks[i].id===el('theme').value)));
 if(location.search.includes('deck=1')){
  el('mode').value='chaos';el('mode').onchange();el('theme').value='deck'+sessionStorage.getItem('sc.selected');code=code||sessionStorage.getItem('sc.invite')||''
 }
 el('theme').onchange();const games=[...data.games,...Object.values(JSON.parse(localStorage.getItem(guestKey)||'{}'))];
 const resume=games.find(g=>g.code===code);
 if(resume)return start({...resume,seat:resume.seat||'account'});
 for(const g of games){
  const b=document.createElement('button');
  b.textContent=(g.mode==='chaos'?'Chaos':'Arcane')+' · '+who(g.side)+' · '+(g.waiting?'Waiting':g.public?'Public':'Private')+' · '+g.code.slice(-5);
  b.onclick=()=>start({...g,seat:g.seat||'account'});el('savedGames').append(b)
 }
 el('saves').hidden=!games.length;
 el('savedGames').hidden=true;
 const reconnect=el('saves').querySelector('h2'),btn=document.createElement('button');btn.textContent=reconnect.textContent;btn.onclick=()=>el('savedGames').hidden=!el('savedGames').hidden;reconnect.replaceWith(btn);el('options').hidden=false;el('code').value=code;
 display('identity',player||'Guest');display('account',player?'Sign out':'Sign in or register');
 display('welcome',player?'Your games are saved to this account.':'Guest games stay linked to this browser. Sign in first to play across devices.');
 toggle(false)
}).catch(()=>display('welcome','Open the game on a multiplayer server. For local play run node online/server.cjs and open http://127.0.0.1:8732/online.html.'));
})();
