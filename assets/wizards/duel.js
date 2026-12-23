/* Presentation adapter. It sees public coordinates and the viewing side only.
   A missing, paused or disabled renderer must never hold up a turn. */
(function(){
'use strict';
const el=id=>document.getElementById(id),match=el('match')||document.querySelector('main'),
 board=el('liveboard')||el('board'),topLabel=el('topLabel'),bottomLabel=el('bottomLabel'),
 button=match.querySelector('[data-wizards]'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),
 pref='summoning-chess-wizards-v1',body=document.body;
if(!globalThis.SCFigures||!button)return;
let enabled=true,side=0,compact=false,visible=false,quality='high',still=false,dirty=true,queued=0,timer=0,last=0;
try{enabled=localStorage.getItem(pref)!=='off'}catch(_){}
const originalTop=document.createComment('opponent stats'),originalBottom=document.createComment('player stats');
topLabel.before(originalTop);bottomLabel.before(originalBottom);
function canvas(cls){
 const c=document.createElement('canvas');c.className=cls;c.hidden=true;c.setAttribute('aria-hidden','true');body.append(c);return c
}
const actors=[0,1].map(i=>{
 const c=canvas('sc-mage'),color=i?'#cc63ff':'#42cfff';
 c.dataset.side=i?'black':'white';c.style.setProperty('--aura',color+'68');
 return {c,color,draw:SCFigures.create(c,i),last:-Infinity,spell:null}
});
const fx=canvas('sc-conduit'),ctx=fx.getContext('2d');
function updateButton(){
 button.textContent='Wizards: '+(enabled?'On':'Off');button.setAttribute('aria-pressed',String(enabled))
}
function redraw(){for(let a of actors)a.last=-Infinity}
function invalidate(){
 dirty=true;clearTimeout(timer);if(!queued)queued=requestAnimationFrame(frame)
}
function reset(){
 for(const a of actors)a.spell=null;
 fx.hidden=true;redraw();invalidate()
}
function settings(){
 quality=globalThis.SCEnvironmentRotation?.quality()||'high';
 still=quality==='static'||reduced.matches;
 updateButton();reset()
}
function layout(){
 dirty=false;
 visible=enabled&&!match.hidden&&board.clientWidth>0;
 // Both sides reserve space even with no hovered card, so the figures stay put.
 const playing=!match.hidden&&board.clientWidth>0;
 const rails=playing&&matchMedia('(min-width:980px) and (min-height:481px)').matches;
 body.classList.toggle('sc-rails',rails);
 const r=board.getBoundingClientRect(),vw=document.documentElement.clientWidth,h=innerHeight;
 const gap=Math.floor(Math.min(r.left,vw-r.right));
 const columns=rails&&visible&&gap>=492;
 const small=visible&&(gap<144||(rails&&!columns&&h<640));
 const stacked=rails&&visible&&!columns&&!small;
 if(small!==compact){
  compact=small;
  if(compact){board.before(topLabel);board.after(bottomLabel)}
  else{originalTop.after(topLabel);originalBottom.after(bottomLabel)}
  redraw()
 }
 body.classList.toggle('sc-compact',small);
 body.classList.toggle('sc-stack',stacked);
 const panelWidth=columns?Math.min(310,Math.floor(gap*.50)):Math.min(310,gap-26);
 const figureRoom=columns?gap-panelWidth-38:gap-8;
 const size=Math.floor(small?Math.min(110,Math.max(78,vw*.22)):
  Math.min(356,figureRoom,r.height*.54,stacked?Math.min(h*.35,h-468):h-16));
 if(rails){
  const available=stacked?h-size-42:h-28;
  const inset=columns?gap-panelWidth-size-20:Math.floor((gap-panelWidth)/2);
  body.style.setProperty('--sc-panel-inset',inset+'px');
  body.style.setProperty('--sc-panel-width',panelWidth+'px');
  body.style.setProperty('--sc-panel-height',available+'px');
  body.style.setProperty('--sc-art-height',Math.floor((panelWidth-36)*.8)+'px');
  body.classList.toggle('sc-dense',available<550||panelWidth<258);
 }else body.classList.remove('sc-dense');
 if(!visible){
  for(const a of actors){a.c.hidden=true;a.spell=null}
  fx.hidden=true;return
 }
 if(small)body.style.setProperty('--figure',size+'px');
 const b=board.getBoundingClientRect();
 for(let i=0;i<2;i++){
  const a=actors[i],bottom=i===side,c=a.c;
  const label=(bottom?bottomLabel:topLabel).getBoundingClientRect();
  let x=small?(bottom?label.left:label.right-size):(bottom?b.left-size-4:b.right+4);
  let y=small?label.top:bottom?Math.max(b.top+b.height*.40,Math.min(h-size-4,b.bottom-size)):Math.min(b.bottom-size,Math.max(b.top,4));
  if(stacked){
   x=bottom?(gap-size)/2:vw-(gap+size)/2;
   y=bottom?h-size-12:12;
  }
  const pixels=Math.round(size*(quality==='low'?1:quality==='ultra'?2:1.55));
  if(c.width!==pixels||c.height!==pixels){c.width=c.height=pixels;a.last=-Infinity}
  a.x=Math.round(x);a.y=Math.round(y);a.size=size;a.bottom=bottom;
  c.style.transform='translate('+a.x+'px,'+a.y+'px)';c.style.width=c.style.height=size+'px';
  c.hidden=y+size<0||y>innerHeight;
 }
}
function center(target){
 const r=target.getBoundingClientRect();
 return [r.left+r.width/2,r.top+r.height/2]
}
function act(i,type,targets,tint){
 if(!enabled||still||document.hidden||!targets.length||targets.some(e=>!e))return false;
 try{
  layout();const a=actors[i];
  if(!visible||a.c.hidden)return false;
  for(const other of actors)other.spell=null;
  // A spell may replace all square elements before its last frame.
  const b=board.getBoundingClientRect();
  const coords=targets.map(target=>{
   const [x,y]=center(target);return [(x-b.left)/b.width,(y-b.top)/b.height]
  });
  const [x,y]=center(targets[0]);
  a.spell={type,coords,color:tint||a.color,start:performance.now(),
   aim:Math.max(-.74,Math.min(.74,Math.atan2(a.y+a.size*.47-y,Math.abs(x-a.x-a.size/2))))};
  a.last=-Infinity;invalidate();return true
 }catch(_){return false}
}
// Parametric energy ribbon follows the animated palm in viewport coordinates.
function ribbon([x,y],[u,v],color,progress,opacity,time,power){
 const dx=u-x,dy=v-y,d=Math.max(1,Math.hypot(dx,dy)),sag=Math.min(45,d*.10);
 function path(t,n){
  let wave=Math.sin(Math.PI*t)*(sag+Math.sin(t*13+n*2.1-time*16)*(n?10:3));
  return [x+dx*t+dy/d*wave,y+dy*t-dx/d*wave]
 }
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 for(let n of [0,1,2,3]){
  ctx.beginPath();ctx.moveTo(x,y);
  for(let j=1;j<=36;j++)ctx.lineTo(...path(progress*j/36,n===3?0:n));
  ctx.lineWidth=(n===0?9:n===3?1.8:1.2)*power;ctx.strokeStyle=n===3?'#fff':color;
  ctx.globalAlpha=opacity*(n===0?.24:n===3?.93:.7);
  ctx.shadowBlur=n===0?13:3;ctx.shadowColor=color;ctx.stroke()
 }
 const [a,b]=path(progress,0);
 ctx.globalAlpha=opacity;ctx.fillStyle='#fff';ctx.shadowBlur=9;
 ctx.beginPath();ctx.arc(a,b,3*power,0,Math.PI*2);ctx.fill();
 if(progress>.94){
  ctx.beginPath();ctx.arc(u,v,11+4*Math.sin(time*23),0,2*Math.PI);ctx.strokeStyle=color;ctx.stroke()
 }
 ctx.restore()
}
function light(actor,now){
 const {spell,points,size,c}=actor,t=(now-spell.start)/1000,casting=spell.type==='cast';
 const opacity=Math.min(1,t*9,Math.max(0,((casting?.54:.83)-t)*10));
 if(!opacity)return;
 const toScreen=p=>[actor.x+p[0]*size/c.width,actor.y+p[1]*size/c.height];
 const hand=toScreen(points.hand),staff=toScreen(points.crystal);
 if(casting)ribbon(staff,hand,actor.color,Math.min(1,t*7),opacity*.74,t,.68);
 if(t<.11)return;
 const b=board.getBoundingClientRect();
 const end=spell.coords.map(([x,y])=>[b.left+b.width*x,b.top+b.height*y]);
 if(!casting){
  const p=Math.max(0,Math.min(1,(t-.31)/.22));
  end[0]=end[0].map((n,i)=>n+(end[1][i]-n)*p*p*(3-2*p));end.length=1
 }
 for(const target of end)ribbon(hand,target,spell.color,Math.min(1,(t-.11)/(casting?.22:.19)),opacity,t,casting?1:.63)
}
function frame(now){
 queued=0;
 if(document.hidden)return;
 try{
  if(dirty)layout();
  if(!visible)return;
  let live=false,onscreen=false;
  for(let a of actors){
   if(a.c.hidden)continue;
   onscreen=true;
   if(a.spell&&now-a.spell.start>1150){a.spell=null;a.last=-Infinity}
   const action=a.spell,elapsed=action?Math.max(0,now-action.start)/1000:0;
   const interval=action?(quality==='low'?65:32):still?Infinity:quality==='low'?230:quality==='ultra'?66:100;
   if(a.last===-Infinity||now-a.last>=interval){
    a.points=a.draw(still?0:now/1000,{mirror:!a.bottom,action:action?.type,elapsed,aim:action?.aim});
    a.last=now
   }
   if(action&&elapsed<.86)live=true;
  }
  fx.hidden=!live;
  if(live){
   if(fx.width!==innerWidth||fx.height!==innerHeight){fx.width=innerWidth;fx.height=innerHeight}
   ctx.clearRect(0,0,fx.width,fx.height);
   for(let a of actors)if(a.spell&&!a.c.hidden)light(a,now)
  }
  if(onscreen&&!still){
   const active=actors.some(a=>a.spell&&!a.c.hidden);
   timer=setTimeout(()=>{if(!queued)queued=requestAnimationFrame(frame)},active?12:quality==='low'?112:quality==='ultra'?30:47);
  }
 }catch(e){
  enabled=false;updateButton();layout();console.warn('Wizard rendering paused',e)
 }
}
button.onclick=()=>{
 enabled=!enabled;try{localStorage.setItem(pref,enabled?'on':'off')}catch(_){}
 settings()
};
match.querySelector('[data-sc-graphics]').addEventListener('click',settings);
reduced.addEventListener('change',settings);
addEventListener('scroll',invalidate,{passive:true});addEventListener('resize',invalidate);
document.addEventListener('visibilitychange',reset);
addEventListener('pageshow',settings);
new MutationObserver(invalidate).observe(match,{attributes:true,attributeFilter:['hidden']});
if(globalThis.ResizeObserver){
 const observer=new ResizeObserver(invalidate);
 for(let node of [match,board,el('top'),el('opponentRecord')])if(node)observer.observe(node)
}
globalThis.SCWizards=Object.freeze({
 orient(bottom){if(side!==bottom){side=bottom;reset()}else invalidate()},
 move:(i,src,dst)=>act(i,'move',[src,dst]),cast:(i,targets,color)=>act(i,'cast',targets,color),reset
});
side=el('liveboard')?(typeof G!=='undefined'&&G?(G.ai?1-(G.aiSide??1):G.s):0):(viewSide()===1?0:1);
settings();
})();
