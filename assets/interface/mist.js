// Chaos-only battlefield illusion. Wall-clock expiry, independent of turn count.
const Mist=(()=>{
 const duration=300000;let serial=0;
 const active=g=>!!g&&!g.done&&g.mistUntil>Date.now();
 function visible(g,side){let v=new Set();g.b.forEach((p,i)=>{if(p&&!p.wall&&p.s===side){v.add(i);geo(g.b,i,true).forEach(j=>v.add(j))}});return v}
 function hidden(g,i,side){return active(g)&&!visible(g,side).has(i)&&(!g.b[i]||g.b[i].s!==side)}
 const cloud='M-18 800 L-18 125 Q-45 75 25 66 Q15 0 100 18 Q150 -45 225 8 Q300 -35 365 4 Q440 -35 510 8 Q590 -32 655 18 Q750 -20 775 65 Q850 65 818 145 L818 800 Q760 845 700 800 Q630 850 560 800 Q480 850 400 800 Q320 850 240 800 Q160 850 80 800 Q20 845 -18 800Z';
 function layer(board,revealed,neutral=false){
  const id='mist'+(++serial),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 800 800');svg.setAttribute('class','mist-layer');svg.setAttribute('aria-hidden','true');
  // Density only affects the cloud body. Contours are a separate continuous layer.
  const thin=new Set(revealed),cells=Array.from({length:64},(_,j)=>{
   const density=neutral?1:thin.has(j)?.13:j>=32?.18:1;
   return `<rect x="${j%8*100}" y="${(j>>3)*100}" width="100.5" height="100.5" fill="white" opacity="${density}"/>`;
  }).join('');
  svg.innerHTML=`<defs><linearGradient id="${id}g" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#c4bddb"/><stop offset=".42" stop-color="#77718f"/><stop offset="1" stop-color="#b9b2d1"/></linearGradient><filter id="${id}soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="8"/></filter><mask id="${id}m" maskUnits="userSpaceOnUse" x="-40" y="-40" width="880" height="880"><g filter="url(#${id}soft)">${cells}</g></mask></defs><path d="${cloud}" fill="url(#${id}g)" mask="url(#${id}m)"/><g class="mist-contours" fill="none" stroke="#e0d8f4" stroke-width="5" stroke-linecap="round"><path d="${cloud}" stroke-opacity=".48"/><g class="mist-roll" stroke-opacity=".29">${Array.from({length:5},(_,r)=>Array.from({length:5},(_,c)=>`<path d="M${c*190-50+(r%2)*60} ${r*160+100} q75 -115 160 0 q45 -65 100 0"/>`).join('')).join('')}</g><path d="M0 145 Q400 -120 800 145" stroke-opacity=".42" stroke-width="7"/></g>`;
  board.append(svg);return svg;
 }
 function paint(g,order){let board=$('liveboard');$('mistClock').hidden=!active(g);$('viewLastTurn').disabled=active(g);if(!active(g))return;let side=g.ai?1-(g.aiSide??1):g.s,neutral=!g.ai&&g.hidden,v=visible(g,side);layer(board,order.map((i,j)=>v.has(i)?j:-1).filter(j=>j>=0),neutral);clock(g)}
 function clock(g){let n=Math.max(0,Math.ceil((g.mistUntil-Date.now())/1000));$('mistClock').textContent='✦ The Mist · '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
 function art(){const id='mistart'+(++serial);return `<svg class="art mist-art" viewBox="0 0 100 80" aria-hidden="true"><defs><linearGradient id="${id}sky" x2="0" y2="1"><stop stop-color="#171025"/><stop offset="1" stop-color="#665578"/></linearGradient><linearGradient id="${id}cloud" x2="0" y2="1"><stop stop-color="#e9def9"/><stop offset=".4" stop-color="#a99bc8"/><stop offset="1" stop-color="#403451"/></linearGradient><radialGradient id="${id}glow"><stop stop-color="#fff5dc" stop-opacity=".85"/><stop offset="1" stop-color="#b6a2ec" stop-opacity="0"/></radialGradient></defs><rect width="100" height="80" fill="url(#${id}sky)"/><circle cx="72" cy="15" r="10" fill="#e5d7b4" opacity=".7"/><path d="M0 60L14 42V28H19V24H24V28H29V45L42 53L65 44V24H70V19H76V24H81V45L100 58V80H0Z" fill="#252033" stroke="#877696" stroke-width=".5"/><path d="M0 70L50 36L100 70V80H0" fill="#373044"/><path d="M50 36V80M25 53H75M10 64H90M25 80L50 36L75 80" stroke="#b6a8ca" opacity=".45"/><g class="mist-art-back" fill="url(#${id}cloud)" stroke="#d5c8eb" stroke-width=".6"><path d="M-15 39Q-8 22 8 27Q9 11 29 17Q41 0 57 14Q76 3 87 20Q111 14 115 39Q99 52 77 44Q60 58 42 45Q20 56 -15 39Z"/></g><ellipse class="mist-art-flash" cx="55" cy="35" rx="35" ry="26" fill="url(#${id}glow)"/><path class="mist-lightning" d="M58 18L46 37H55L44 56L68 30H57Z" fill="#fff4ce"/><g class="mist-card-roll" fill="url(#${id}cloud)" stroke="#e0d2f5" stroke-width=".65"><path d="M-12 58Q0 40 17 48Q30 31 46 48Q64 32 79 48Q96 36 112 52V64Q90 76 67 64Q45 76 24 65Q5 75 -12 65Z" opacity=".83"/></g><path d="M3 20V3H22M78 3H97V20M3 60V77H22M78 77H97V60" fill="none" stroke="#e7c77a" stroke-width="1.1"/></svg>`}
 let audio=null;
 function stopSound(){if(audio){audio.pause();audio.currentTime=0}}
 function sound(){if(!paritySound)return;stopSound();audio=audio|| new Audio('assets/audio/the-mist.wav?v=0.5.6');audio.volume=.85;audio.play().catch(error=>console.warn('Mist audio playback unavailable',error));}
 return {duration,active,visible,hidden,paint,clock,layer,art,sound,stopSound};
})();
