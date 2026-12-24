// Stable hit-test slots prevent a raised card from swallowing neighboring cards.
const HandFan=(()=>{
 let zone, active=-1, start=null, moved=false, suppressUntil=0;
 function cards(){return zone?[...zone.querySelectorAll(':scope > .card')]:[]}
 function select(i){const list=cards();active=i;list.forEach((card,n)=>card.classList.toggle('fan-raised',i===n));if(i>=0&&list[i])CardLens.show(list[i]);}
 function indexAt(x){const list=cards();if(!list.length)return -1;const r=zone.getBoundingClientRect(),w=Number(zone.dataset.fanWidth),step=Number(zone.dataset.fanStep),left=(r.width-(w+step*(list.length-1)))/2;
  return Math.max(0,Math.min(list.length-1,Math.round((x-r.left-left-w/2)/Math.max(step,1))));
 }
 function refresh(el){
  zone=el;const list=cards();active=-1;zone.classList.toggle('fan-hand',list.length>0);if(!list.length)return;
  const w=Math.min(112,Math.max(84,zone.clientWidth*.24)),step=list.length<=1?0:Math.min(w*.86,Math.max(16,(zone.clientWidth-w-26)/(list.length-1)));
  zone.dataset.fanWidth=w;zone.dataset.fanStep=step;zone.style.setProperty('--fan-width',w+'px');
  list.forEach((card,n)=>{const d=n-(list.length-1)/2;card.style.setProperty('--fan-x',d*step+'px');card.style.setProperty('--fan-y',Math.abs(d)*4+'px');card.style.setProperty('--fan-angle',d*3+'deg');card.style.setProperty('--fan-order',n+1);});
  if(zone.dataset.fanBound)return;zone.dataset.fanBound='1';
  zone.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY};moved=false;if(e.pointerType!=='mouse')select(indexAt(e.clientX))});
  zone.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||start){if(start&&Math.abs(e.clientX-start.x)>9)moved=true;select(indexAt(e.clientX))}});
  zone.addEventListener('pointerleave',()=>{if(!start)select(-1)});
  zone.addEventListener('pointerup',()=>{if(moved)suppressUntil=performance.now()+300;start=null;moved=false});
  zone.addEventListener('pointercancel',()=>{start=null;moved=false;select(-1)});
  window.addEventListener('resize',()=>{if(zone?.isConnected)refresh(zone)});
 }
 return {refresh,indexAt,dragged:()=>performance.now()<suppressUntil};
})();
