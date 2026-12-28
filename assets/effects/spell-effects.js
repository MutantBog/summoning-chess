// Geometry and motion are independent of rules. Only animate committed changes.
const SpellFX = (()=>{
  const defs={
    "Haste": ["bolt", "rush"],
    "Slow": ["hour", "sink"],
    "Stasis": ["shard", "freeze"],
    "Awakening": ["star", "rise"],
    "Time Warp": ["spiral", "twist"],
    "Eternal Prison": ["gate", "lock"],
    "Overclock": ["bolt", "double"],
    "Time Collapse": ["hour", "break"],
    "Blink": ["gate", "blink"],
    "Transposition": ["arrow", "swap"],
    "Recall": ["castle", "home"],
    "Portal": ["gate", "open"],
    "Gravity Well": ["spiral", "pull"],
    "Banishment": ["moon", "vanish"],
    "Dimensional Rift": ["crack", "split"],
    "Raise Dead": ["tomb", "rise"],
    "Vengeful Spirit": ["skull", "haunt"],
    "Resurrection": ["wings", "rise"],
    "Soul Exchange": ["skull", "swap"],
    "Possession": ["eye", "haunt"],
    "Undead Legion": ["skull", "rise"],
    "Phoenix Rising": ["bird", "burn"],
    "Frostbite": ["snow", "freeze"],
    "Lightning Strike": ["bolt", "strike"],
    "Gust": ["gust", "sweep"],
    "Firewall": ["flame", "burn"],
    "Chain Lightning": ["bolt", "chain"],
    "Earthquake": ["crack", "quake"],
    "Blizzard": ["snow", "storm"],
    "Meteor": ["comet", "impact"],
    "Mirror Image": ["gate", "mirror"],
    "Phantom": ["knight", "vanish"],
    "Mimic": ["eye", "mirror"],
    "Polymorph": ["pawn", "twist"],
    "Ascension": ["knight", "rise"],
    "Mind Control": ["strings", "pull"],
    "Sanctuary": ["shield", "guard"],
    "Purify": ["star", "cleanse"],
    "Ward": ["eye", "guard"],
    "Fortify": ["castle", "lock"],
    "Guardian": ["wings", "guard"],
    "Divine Shield": ["shield", "open"],
    "Holy Ground": ["ring", "guard"],
    "Dispel": ["shield", "break"],
    "Counterspell": ["star", "cancel"],
    "Arcane Insight": ["book", "draw"],
    "Spell Recall": ["card", "home"],
    "Remove Enchantment": ["chain", "break"],
    "Spell Theft": ["card", "sweep"],
    "Silence": ["bell", "sink"],
    "Echo": ["gate", "echo"],
    "Black Hole": ["vortex", "pull"],
    "Chaos Storm": ["spiral", "swap"],
    "Army of the Fallen": ["tomb", "haunt"],
    "Apocalypse": ["flame", "impact"],
    "Temporal Reversal": ["hour", "reverse"]
  };
  const hidden=new Set(['Phoenix Rising','Vengeful Spirit','Ward','Fortify','Phantom','Mimic']);
  const moves=new Set(['Gust','Blink','Gravity Well','Mind Control','Recall','Transposition','Temporal Reversal','Chaos Storm']);
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function plan(name,t,before,after,actor,prev){
    if(hidden.has(name))return {private:true,points:[],links:[],blocked:[],area:[]};
    const indices=before.map((_,i)=>i);
    const changes=indices.filter(i=>JSON.stringify(before[i])!==JSON.stringify(after[i]));
    const blocked=changes.filter(i=>name!=='Remove Enchantment' && before[i]?.s!==actor && before[i]?.w &&
      after[i]?.uid===before[i].uid && !after[i].w);
    const area=['Black Hole','Earthquake','Chain Lightning'].includes(name)?indices.filter(i=>
      Math.abs(i%8-t[0]%8)<=1 && Math.abs((i>>3)-(t[0]>>3))<=1):name==='Apocalypse'?[27,28,35,36]:[];
    let points=changes.filter(i=>!blocked.includes(i)), links=[];
    if(name==='Portal'){points=t;links=[t]}
    if(moves.has(name))for(const i of points){
      if(!before[i]?.uid)continue;
      const j=after.findIndex(p=>p?.uid===before[i].uid);
      if(j!==-1 && i!==j)links.push([i,j]);
    }
    if(name==='Temporal Reversal' && prev)links=[[prev.j,prev.i]];
    if(['Guardian','Holy Ground'].includes(name))points=indices.filter(i=>before[i]?.s===actor && before[i].k!=='k' && Math.abs(i%8-t[0]%8)<=1 && Math.abs((i>>3)-(t[0]>>3))<=1 && (name==='Holy Ground'||i===t[0]||before[i].k==='p'));
    if(!points.length && !blocked.length && !area.length && t.length)points=t;
    if(name==='Chain Lightning')links=points.slice(1).map((p,i)=>[points[i],p]);
    if(name==='Soul Exchange' && points.length===2)links=[[t[0],points.find(x=>x!==t[0])]];
    return {points,links,blocked,area,center:t[0]};
  }
  const frames={
    rush:['translate(-35%,45%) scale(.3)','scale(1.15)','translate(35%,-60%)'],
    sink:['translateY(-55%)','scale(1)','translateY(25%) scale(.6)'],
    freeze:['translateY(36%) scaleY(.1)','scaleY(1.2)','scale(1)'],
    rise:['translateY(50%) scale(.5)','scale(1)','translateY(-60%)'],
    twist:['rotate(-130deg) scale(.2)','rotate(0)','rotate(120deg) scale(.5)'],
    lock:['scale(1.6)','scale(.84)','scale(.9)'],
    double:['translateX(-45%)','translateX(22%)','translateX(65%)'],
    break:['scale(.8)','rotate(-12deg) scale(1.1)','rotate(24deg) scale(1.65)'],
    blink:['scaleX(.05)','scaleX(1.3)','scaleX(.1)'],
    swap:['rotate(-180deg)','rotate(0)','rotate(180deg)'],
    home:['scale(1.7)','scale(.9)','scale(1)'],
    open:['scaleX(.1)','scale(1.2)','scale(1.08)'],
    pull:['rotate(-180deg) scale(1.4)','rotate(0)','rotate(210deg) scale(.05)'],
    vanish:['scale(1.2)','scale(.9)','scale(0)'],
    split:['scaleX(.1)','scaleX(1.2)','scaleX(1.7)'],
    haunt:['translateY(25%)','rotate(-10deg)','translateY(-25%) rotate(10deg)'],
    burn:['scaleY(.2)','scaleY(1.25) skewX(-8deg)','translateY(-30%) skewX(10deg)'],
    strike:['translateY(-140%)','scale(1.4)','scaleY(.2)'],
    sweep:['translateX(-70%)','translateX(0)','translateX(70%)'],
    chain:['rotate(30deg)','rotate(-20deg)','scale(1.5)'],
    quake:['translateX(-7%)','translateX(8%)','translateX(-5%)','translateX(4%)','translateX(0)'],
    storm:['translateY(-60%) rotate(0)','rotate(100deg)','translateY(40%) rotate(200deg)'],
    impact:['translate(130%,-180%) scale(.5)','translate(0) scale(1.2)','scale(.2)'],
    mirror:['scaleX(-1)','scaleX(.1)','scaleX(1)'],
    guard:['scale(.1)','scale(1.25)','scale(1)'],
    cleanse:['rotate(0) scale(0)','rotate(60deg)','rotate(120deg) scale(1.5)'],
    cancel:['scaleX(2)','rotate(40deg) scale(.9)','scale(0)'],
    draw:['scaleY(.1)','scale(1)','translateY(35%)'],
    echo:['scale(.2)','scale(.8)','scale(1.5)'],
    reverse:['rotate(150deg)','rotate(0)','rotate(-150deg)']
  };
  function play(name,board,square,{points=[],links=[],area=[],center,blocked=[],private:secret=false}={},reaction=0){
    if(!board || !board.offsetWidth || !defs[name] || !board.animate)return;
    const [shape,action]=defs[name], color=secret?'#d6c9ed':Grimoire.scenes[name].color;
    const rect=board.getBoundingClientRect(), unit=rect.width/8, still=reduced();
    const layer=document.createElement('div');layer.className='castLight';
    layer.setAttribute('aria-hidden','true');
    layer.dataset.spell=secret?'Concealed':name;
    layer.style.cssText=`position:absolute;pointer-events:none;z-index:10001;left:${rect.left+scrollX}px;top:${rect.top+scrollY}px;width:${rect.width}px;height:${rect.height}px;overflow:clip;color:${color}`;
    const movie=board.closest?.('.scMovie');
    if(movie){layer.style.position='fixed';layer.style.left=rect.left+'px';layer.style.top=rect.top+'px'}
    (movie||document.body).append(layer);
    const xy=i=>{
      const r=Number.isInteger(i)&&square(i)?.getBoundingClientRect();
      return r?[r.x-rect.x+r.width/2,r.y-rect.y+r.height/2]:[rect.width/2,rect.height/2];
    };
    function node(i,size=1){
      const [x,y]=xy(i),d=unit*size,e=document.createElement('div');
      if(Number.isInteger(i))e.dataset.at=i;
      e.style.cssText=`position:absolute;left:${x-d/2}px;top:${y-d/2}px;width:${d}px;height:${d}px`;
      layer.append(e);return e;
    }
    let lifetime=0;
    function animate(e,keys,delay=0,duration=810){
      if(still){keys=[{opacity:.75},{opacity:0}];duration=380;delay=0}
      lifetime=Math.max(lifetime,delay+duration);
      e.animate(keys,{delay,duration,fill:'both',easing:'ease-out'});
    }
    for(const i of area){
      const e=node(i,.98);e.style.boxShadow='inset 0 0 16px currentColor';
      animate(e,[{opacity:0},{opacity:.65},{opacity:0}]);
    }
    function trail(from,to,delay){
      const [x,y]=xy(from),[u,v]=xy(to),e=node(from,.19);
      e.style.cssText+=';border-radius:50%;background:white;box-shadow:0 0 9px 4px currentColor';
      animate(e,[{opacity:0,transform:'translate(0px,0px)'},{opacity:1,offset:.22},{transform:`translate(${u-x}px,${v-y}px)`,opacity:.95,offset:.9},{opacity:0,transform:`translate(${u-x}px,${v-y}px)`}],delay,520);
    }
    if(!still){
      links.forEach(([i,j],n)=>{
        const delay=Math.min(300,n*56);
        trail(i,j,delay);
        if(!moves.has(name) || name==='Chaos Storm')return;
        const piece=square(j)?.querySelector('.piece');
        if(!piece)return;
        const ghost=node(i,.8),[x,y]=xy(i),[u,v]=xy(j);
        ghost.className='traveller';ghost.append(PieceArt.clone(piece.firstElementChild));
        ghost.firstElementChild.setAttribute('width','100%');ghost.firstElementChild.setAttribute('height','100%');
        ghost.style.filter='drop-shadow(0 0 6px currentColor)';
        const destination=`translate(${u-x}px,${v-y}px)`;
        const blink=name==='Blink';
        animate(ghost,[{transform:'scale(1)',opacity:1},
          {transform:`translate(${(u-x)/2}px,${(v-y)/2}px) scale(${blink?.05:.86})`,opacity:blink?0:.88},
          {transform:destination,opacity:1,offset:.93},{transform:destination,opacity:0}],delay,565);
        piece.animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],{delay,duration:580,fill:'backwards'});
      });
      if(name==='Awakening')points.forEach(i=>trail(null,i,0));
      if(name==='Black Hole')area.forEach(i=>trail(i,center,90));
      if(name==='Counterspell'){trail(24,points[0],0);trail(39,points[0],0)}
    }
    function emblem(i,key,mode,delay){
      const e=node(i,Number.isInteger(i)?1.04:1.8);
      e.style.filter='drop-shadow(0 0 5px currentColor)';
      e.innerHTML=`<svg viewBox="0 0 100 80" width="100%" height="100%"><path d="${Grimoire.shapes[key]}" fill="currentColor" fill-opacity=".58" fill-rule="evenodd" stroke="#fff6da" stroke-width="2.5"/></svg>`;
      if(reaction){const label=document.createElement('strong');label.textContent='Counter × '+reaction;
        label.style.cssText='position:absolute;left:0;bottom:8%;font: bold 14px Georgia;color:white;background:#221231';e.append(label)}
      animate(e,frames[mode].map((transform,j,a)=>({transform,opacity:j===a.length-1?0:j===0?.55:1})),delay);
      if(!still && ['break','impact','burn','freeze','rush','pull','cancel'].includes(mode)){
        for(let j=0;j<8;j++){
          const p=node(i,.074);p.style.background='currentColor';p.style.boxShadow='0 0 5px white';
          const spread={transform:`translate(${Math.cos(j*.785)*unit*.66}px,${Math.sin(j*.785)*unit*.66}px) rotate(145deg)`,opacity:0};
          const center={opacity:1,transform:'scale(1.5)'};
          animate(p,mode==='pull'?[spread,center,{opacity:0,transform:'scale(1.5)'}]:[center,spread],delay+240,480);
        }
      }
    }
    if(secret)emblem(null,'moon','haunt',0);
    else if(!points.length&&!blocked.length&&!area.length)emblem(null,shape,action,0);
    for(const i of blocked)emblem(i,'shield','lock',0);
    points.forEach((i,n)=>emblem(i,shape,action,Math.min(n*65,320)+(links.some(l=>l[1]===i)?220:0)));
    if(action==='quake'&&!still)for(const i of area)square(i)?.animate(frames.quake.map(transform=>({transform})),360);
    setTimeout(()=>layer.remove(),lifetime+50);
  }
  return {defs,frames,plan,hidden,play};
})();
