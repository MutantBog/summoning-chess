// Shared live presentation and replay. Frames contain public board glyphs only.
window.Cinema=(()=>{
 const $=id=>document.getElementById(id), board=()=>$('liveboard')||$('board'),sq=i=>$('sq'+i)||board()?.querySelector('[data-square="'+i+'"]');
 const delay=n=>new Promise(ok=>setTimeout(ok,n));
 const node=(cls,parent=document.body,tag='div')=>{const e=document.createElement(tag);e.className=cls;parent.append(e);return e};
 const coord=i=>'abcdefgh'[i%8]+(8-(i>>3));
 let firstGame=true,audio,muted=false,frames=[],turn=-1,view=0,active=0,lastCheck=false,previous='',key='',busy=false;
 const enabled=()=>!muted&&(typeof paritySound==='undefined'||paritySound)&&(typeof soundOn==='undefined'||soundOn);
 function unlock(){try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state!=='running')audio.resume().catch(()=>{})}catch{}}
 for(const n of ['pointerdown','keydown','touchend'])addEventListener(n,unlock,{capture:true,passive:true});
 function tone(a,b,d=.3,v=.08,t=0,w='sine'){
  if(!audio||!enabled())return;
  const o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+t;
  o.type=w;o.frequency.setValueAtTime(a,at);o.frequency.exponentialRampToValueAtTime(b,at+d);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+.016);g.gain.exponentialRampToValueAtTime(.0001,at+d);
  o.connect(g).connect(audio.destination);o.start(at);o.stop(at+d)
 }
 function sound(name){
  if(audio&&enabled()&&typeof SpellAudio!=='undefined'&&SpellAudio.scores[name])SpellAudio.play(audio,name);
  else tone(280,860)
 }
 function flight(e,dx,dy,reverse=false,ms=410){
  let a=[{transform:'translate('+dx+'px,'+dy+'px) scale(.32) rotate(-18deg)',opacity:.3},{transform:'none',opacity:1}];
  if(reverse)a.reverse();
  tone(reverse?760:180,reverse?130:870,.4,.055,0,'triangle');
  return e.animate(a,{duration:ms,easing:'ease-in-out',fill:'both'}).finished.catch(()=>{})
 }
 const warning='Your king is in check! Move your king to safety, capture the attacking piece, block the attack, or cast a spell that removes the threat.';
 function toast(msg,ms=1500){
  $('scToast')?.remove();const t=node('scToast');t.id='scToast';t.role='status';t.textContent=msg;setTimeout(()=>t.remove(),ms)
 }
 function mark(points,cls='scTarget'){for(const i of points)sq(i)?.classList.add(cls)}
 function preview(i){
  document.querySelectorAll('.scImpact').forEach(n=>n.classList.remove('scImpact'));
  if(i!=null&&i%8&&i%8!==7)mark([i-1,i,i+1],'scImpact')
 }
 function save(){if(key)try{localStorage.setItem(key,JSON.stringify(frames))}catch{}}
 function record(e){
  if(!e.board)return;
  frames.push({...e,turn:e.turn??turn,targets:e.targets||[]});save()
 }
 function reset(mode,resume=false){
  key='sc.movies.11.'+mode;frames=[];turn=-1;previous='';lastCheck=false;
  if(resume)try{frames=JSON.parse(localStorage.getItem(key)||'[]');turn=frames.at(-1)?.turn??-1}catch{}
  else{save();if(!firstGame)window.SCGameEnvironment?.rotate()}firstGame=false
 }
 function decks(counts){
  for(const [j,id] of ['topLabel','bottomLabel'].entries()){
   const host=$(id);if(!host)continue;
   const stack=node('scStack scBack',host);stack.id='deck'+j;stack.title='Draw pile';
   stack.textContent=counts[j?view:1-view];stack.setAttribute('aria-label',stack.textContent+' cards remaining')
  }
 }
 function draw(side){
  const stack=$('deck'+Number(side===view));if(!stack?.offsetWidth)return;
  const a=stack.getBoundingClientRect(),b=(side===view?$('hand')||$('bottom'):$('top')||$('topLabel')).getBoundingClientRect();
  const e=node('scBack scFly');e.style.cssText='left:'+a.x+'px;top:'+a.y+'px;width:'+a.width+'px;height:'+a.height+'px';
  tone(130,560,.38,.04,0,'triangle');
  e.animate([{transform:'none'},{transform:'translate('+(b.x+b.width*.5-a.x)+'px,'+(b.y-a.y)+'px) rotateY(75deg)',opacity:.15}],{duration:540,easing:'ease-in-out'}).finished.then(()=>e.remove())
 }
 function update(x){
  const fresh=x.turn!==turn;
  active=x.active;view=x.view;turn=x.turn;
  const mine=active===view,end=$('endturn')||$('end');
  if(end){end.textContent=mine?'End Turn':'Wait';end.classList.toggle('scWait',!mine);end.classList.toggle('scEnd',mine)}
  ($('hand')||$('bottom'))?.classList.toggle('scDim',!mine);
  document.querySelectorAll('.sc-mage').forEach((e,i)=>e.classList.toggle('scAura',i===active));
  decks(x.counts);
  const k=x.board.findIndex(v=>v?.[0]===(active?'k':'K'));
  if(x.checked&&k>=0){
   sq(k)?.classList.add('scChecked');
   for(const [j,c] of x.board.entries()){
    if(!c||!/[prnbqk]/i.test(c[0])||((c[0]===c[0].toUpperCase())===!active))continue;
    const dx=k%8-j%8,dy=(k>>3)-(j>>3),u=Math.abs(dx),v=Math.abs(dy),p=c[0].toLowerCase();
    if(!(p==='n'?u*v===2:p==='p'?u===1&&dy===(active?-1:1):p==='k'?Math.max(u,v)===1:(p!=='r'&&u===v||p!=='b'&&u*v===0)))continue;
    let line=[j];if(p!=='n')for(let z=j+Math.sign(dx)+8*Math.sign(dy);z!==k;z+=Math.sign(dx)+8*Math.sign(dy))line.push(z);
    if(line.slice(1).every(z=>x.board[z]==='.'))mark(line,'scThreat')
   }
  }
  if(x.checked&&!lastCheck){toast('CHECK');tone(196,65,.55);if(navigator.userActivation?.hasBeenActive)navigator.vibrate?.(90)}
  lastCheck=x.checked;
  if(x.events)frames=x.events.filter(e=>e.board);
  else if(fresh||previous!==x.board.join(''))record({kind:fresh?'draw':'position',who:active,board:x.board});
  previous=x.board.join('');
  if(fresh&&!x.done){
   if(mine){if(!x.checked)toast('YOUR TURN',1050);tone(520,780);tone(780,980,.54,.05,.12);if(navigator.userActivation?.hasBeenActive)navigator.vibrate?.(35);
    board().animate([{boxShadow:'0 0 35px #ffce67'},{boxShadow:'none'}],950)}
   if(x.draw!==false)requestAnimationFrame(()=>draw(active))
  }
  const old=$('scThinking');if(old)old.remove();
  if(!mine&&!x.done){const e=node('scThinking',$('topLabel'));e.id='scThinking';e.textContent=' · Opponent’s turn'}
  let hist=$('viewLastTurn')||$('historyButton');
  if(!hist&&end){hist=node('',end.parentNode,'button');hist.id='historyButton';}
  if(hist){hist.textContent='Match History';hist.onclick=open}
 }
 function info(name){
  if(typeof arcaneDetails==='function')return arcaneDetails(names.indexOf(name));
  return typeof cards!=='undefined'?cards.find(c=>c.name===name):null
 }
 async function show(name,points=[],who=active,description,against){
  const card=node(name?'scShow':'scShow scBack'),b=board().getBoundingClientRect();
  if(name){
   const title=node('scTitle',card);title.textContent=name;
   if(Grimoire.scenes?.[name])node('scArt',card).innerHTML=Grimoire.art(name);
   node('scDesc',card).textContent=against?'Countering '+against:description||info(name)?.description||'';
   if(points.length)node('scCoords',card).textContent=points.length>10?points.length+' affected squares':points.map(coord).join(' · ')
  }
  mark(points);
  const r=card.getBoundingClientRect(),above=points.length&&points.reduce((n,i)=>n+(sq(i)?.getBoundingClientRect().y||0),0)/points.length>b.y+b.height/2;
  card.style.left=(b.left>r.width+24?b.left-r.width-12:(innerWidth-r.width)/2)+'px';
  card.style.top=Math.max(6,Math.min(innerHeight-r.height-6,b.left>r.width+24?b.top+b.height/2-r.height/2:above?b.y-r.height-6:b.bottom+6))+'px';
  const a=card.getBoundingClientRect(),origin=(who===view?$('hand')||$('bottom'):$('top')||$('topLabel'))?.getBoundingClientRect();
  const from=origin?.height?origin.y+origin.height/2:who===view?innerHeight:0;
  await flight(card,innerWidth/2-a.x-a.width/2,from-a.y);
  await delay(4000);
  const pile=$(who===view?'bottomLabel':'topLabel').getBoundingClientRect();
  await flight(card,pile.x+pile.width*.66-a.x-a.width/2,pile.y-a.y-a.height/2,true);
  card.remove();document.querySelectorAll('.scTarget').forEach(e=>e.classList.remove('scTarget'))
 }
 function fxAt(target,html,keys,ms,wait=0){
  if(!target)return;
  const r=target.getBoundingClientRect(),e=node('scBurst',target.closest('dialog')||document.body);
  e.style.cssText='left:'+r.x+'px;top:'+r.y+'px;width:'+r.width+'px;height:'+r.height+'px';e.innerHTML=html;
  e.animate(keys,{duration:ms,delay:wait,fill:'both'}).finished.then(()=>e.remove())
 }
 async function phoenix(i,cell=sq,speed=1){
  const t=cell(i);sound('Phoenix Rising');tone(70,630,1.3,.09);tone(690,1820,.65,.05,.55);tone(150,36,.5,.2,1.25);
  const bird='<svg viewBox="0 0 120 120"><path fill="#ff7920" stroke="#fff1a3" stroke-width="2" d="M60 112Q38 96 49 69Q19 69 4 24L32 44L15 12L52 48Q52 20 73 32L83 39L68 40L67 50L106 10L91 44L117 24Q102 67 71 69Q87 88 60 112Z"/><path fill="#fff9be" d="M60 92L48 60L26 42L60 60L96 42L72 60Z"/></svg>';
  fxAt(t,bird,[{transform:'scale(.1) translateY(90%)',opacity:0},{transform:'scale(2.8) translateY(-12%)',opacity:1,offset:.53},{transform:'scale(1.5) translateY(-105%)',opacity:0}],1800/speed);
  for(let n=0;n<24;n++)fxAt(t,'✦',[{transform:'scale(.1)'},{transform:'translate('+Math.round(Math.random()*160-80)+'%,-160%) scale(.28)',opacity:0}],1150/speed,n*24/speed);
  await delay(1800/speed)
 }
 function meteor(points,cell=sq,speed=1){
  points.forEach((i,n)=>{
   const t=cell(i);fxAt(t,'<i></i>',[{transform:'translate(150%,-750%)'},{transform:'none'}],530/speed,n*105/speed);
   fxAt(t,'✹',[{transform:'scale(.2)'},{transform:'scale(2.2)',opacity:0}],600/speed,(520+n*105)/speed);
   tone(135,30,.6,.18,(.52+n*.105)/speed,'triangle')
  })
 }
 function travel(e,cell=sq,speed=1){
  const [i,j]=e.targets,a=cell(i),b=cell(j);if(!a||!b)return;
  const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
  const glyph=e.unit||e.board?.[j]?.[0];
  fxAt(a,/[kqbnrp]/i.test(glyph||'')?PieceArt.render(glyph):'✧',[{transform:'none'},{transform:'translate('+(y.x-x.x)+'px,'+(y.y-x.y)+'px)'}],410/speed);
  tone(210,76,.26,.14);
  if(e.capture){tone(165,27,.6,.28,.29,'triangle');fxAt(b,'✴',[{transform:'scale(.4)'},{opacity:0,transform:'scale(2)'}],610/speed,300/speed)}
 }
 async function play(e){
  const dest=e.targets.map(sq).filter(Boolean),w=window.SCWizards;
  if(e.kind==='move'){e.unit=frames.at(-1)?.board?.[e.targets[0]]?.[0];w?.move(e.who,...dest);travel(e);if(e.capture)w?.react(1-e.who,'capture');await delay(470)}
  if(e.kind==='phoenix')await phoenix(e.targets[1]);
  if(e.kind==='reveal')toast('Phoenix Rising revealed · Choose another move',2700);
  if(e.kind==='cast'){
   await show(e.spell,e.targets,e.who,e.description,e.against);
   if(!e.granted&&e.spell!=='Counterspell')return
  }
  if(e.kind==='resolve'&&e.canceled){toast('COUNTERED');tone(440,64);await delay(750);return}
  if(!e.spell||!['cast','resolve','choice'].includes(e.kind))return;
  const k=e.spell;sound(k);w?.cast(e.who,dest.length?dest:[board()],Grimoire.scenes[k]?.color||'#fb6');
  if(k==='Meteor')meteor(e.targets.slice(0,3));
  if(k==='Awakening'&&e.targets.length)drawAwakening(board(),e.targets,sq);
  if(typeof SpellFX!=='undefined')SpellFX.play(k,board(),sq,{points:e.targets,area:e.targets,center:e.targets[0]});
  await delay(1350)
 }
 function open(){
  if(!frames.length)return;
  const data=frames.slice(),turns=[...new Set(data.map(e=>e.turn))];
  const d=node('scMovie',document.body,'dialog');
  d.innerHTML='<div><select aria-label="Turn"></select> <button>Previous</button> <button>Next</button></div><section></section><p></p><button>Pause</button> <button>Restart</button> <select aria-label="Speed"><option>0.5×</option><option selected>1×</option><option>2×</option></select> <button>Return to game</button>';
  const [list,rate]=d.querySelectorAll('select'),[prev,next,pause,restart,close]=d.querySelectorAll('button'),grid=d.querySelector('section'),label=d.querySelector('p');
  for(const n of turns)list.add(new Option('Turn '+n,n));
  let index=turns.length-1,token=0,paused=false,complete=false;
  if(index>0&&!data.some(e=>e.turn===turns[index]&&!['draw','position'].includes(e.kind)))index--;
  const wizard=node('scActor',d,'canvas');wizard.width=wizard.height=112;
  const wizards=[0,1].map(x=>window.SCFigures?.create(wizard,x));
  const cells=Array.from({length:64},()=>node('',grid));
  const cell=i=>cells[view?63-i:i];
  function paint(b,t=[]){
   b.forEach((v,i)=>{const c=cell(i);c.innerHTML=/[kqbnrp]/i.test(v[0])?PieceArt.render(v[0])+(+v[1]?'<b>'+v[1]+'</b>':''):v==='.'?'':v;c.classList.toggle('scTarget',t.includes(i))})
  }
  async function run(){
   const id=++token;paused=complete=false;pause.textContent='Pause';list.selectedIndex=index;prev.disabled=index===0;next.disabled=index===turns.length-1;
   const seq=data.filter(e=>e.turn===turns[index]);
   for(const e of seq){
    if(id!==token)return;
    const speed=parseFloat(rate.value),t=e.targets,kind=e.kind;
    const before=data[data.indexOf(e)-1]?.board||e.board;
    let ticks=0;
    function pose(){
     if(e.who!=null)wizards[e.who]?.(ticks/1000,{action:kind==='move'?'move':kind==='cast'||kind==='resolve'?'cast':null,elapsed:ticks/1000,mirror:e.who!==view})
    }
    pose();
    paint(kind==='draw'?e.board:before,t);
    label.textContent=(e.who==null?'':(e.who?'Black':'White')+' · ')+(e.against?'Counterspell → '+e.against:e.spell||({draw:'Turn begins',cast:'Concealed spell',position:'Board position',move:e.capture?'Capture':'Move'}[kind]||kind))+(t.length&&t.length<10?' · '+t.map(coord).join(' → '):'')+(e.canceled?' · Countered':'');
    if(kind==='cast'){
     label.textContent+=' '+(e.description||info(e.spell)?.description||'');
     const face=node(e.spell?'scMini':'scMini scBack',label);
     if(e.spell)face.innerHTML=Grimoire.art(e.spell);
     face.animate([{transform:'translateY(60%) scale(.3)'},{transform:'none'}],400/speed);tone(180,840)
    }
    if(kind==='draw'&&e.draw!==false){const back=node('scMini scBack',label);back.animate([{transform:'translateX(-130%)'},{transform:'none'}],480/speed);tone(150,580)}
    if(kind==='move')travel(e,cell,speed);
    if(kind==='phoenix')phoenix(t[1],cell,speed);
    if(e.spell&&!e.canceled&&(kind==='resolve'||e.against||e.granted)){
     sound(e.spell);
     if(typeof SpellFX!=='undefined')SpellFX.play(e.spell,grid,cell,{points:t,area:t,center:t[0]});
     if(e.spell==='Meteor')meteor(t.slice(0,3),cell,speed);
     else for(const i of t)fxAt(cell(i),'✧',[{transform:'scale(.3)'},{transform:'scale(1.8)',opacity:0}],950/speed)
    }
    for(let left=kind==='cast'?4000:kind==='phoenix'?1800:kind==='resolve'?1300:740;left>0;){
     await delay(40);if(token!==id)return;if(!paused){const elapsed=40*parseFloat(rate.value);left-=elapsed;ticks+=elapsed;if(ticks<1400)pose()}
    }
    if(kind==='cast'){
     const face=label.querySelector('.scMini');if(face)await flight(face,100,50,true,330/speed);
     if(id!==token)return
    }
    paint(e.board,t)
   }
   complete=true;pause.textContent='Replay'
  }
  prev.onclick=()=>{index--;run()};next.onclick=()=>{index++;run()};restart.onclick=run;list.onchange=()=>{index=list.selectedIndex;run()};
  pause.onclick=()=>{if(complete)return run();paused=!paused;pause.textContent=paused?'Play':'Pause';for(const a of d.getAnimations({subtree:true}))paused?a.pause():a.play()};
  close.onclick=()=>d.close();d.onclose=()=>{token++;d.remove()};d.showModal();run()
 }
 return {update,reset,show,record,play,meteor,phoenix,toast,warning,preview,open,muting(){return muted=!muted}}
})();
