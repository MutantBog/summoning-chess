/* Visual-only adapter: no game state mutations, input interception, or audio. */
(function(global){
  'use strict';
  const rotation=global.SCEnvironmentRotation;
  const config=global.SummoningChessEnvironmentConfig;
  if(!rotation||!config)return;
  let id=rotation.current(location.search);
  let entry=config.entries.find(e=>e.id===id);
  const layer=document.createElement('div');
  layer.id='sc-environment';layer.setAttribute('aria-hidden','true');
  layer.dataset.environment=id;
  document.body.prepend(layer);
  document.body.classList.add('sc-environment-active');
  let renderer=null,quality=rotation.quality(),disposed=false;
  const qualities=['static','low','high','ultra'];
  const fallback=()=>{
    const orientation=layer.clientHeight>layer.clientWidth?'portrait':'landscape';
    layer.style.backgroundImage='url("assets/environments/backgrounds/'+orientation+'/'+id+'.webp")';
    layer.dataset.orientation=orientation;
  };
  fallback();
  function refresh(){
    for(const e of document.querySelectorAll('[data-sc-environment-name]'))e.textContent=entry.name;
    for(const b of document.querySelectorAll('[data-sc-graphics]')){
      b.textContent='Graphics: '+quality.charAt(0).toUpperCase()+quality.slice(1);
      b.setAttribute('aria-label',b.textContent+'. Activate to change graphics quality.');
    }
  }
  function setQuality(q){
    if(!rotation.setQuality(q))return false;
    quality=q;
    try{renderer?.setQuality(q);}catch(e){console.warn('Environment graphics:',e);}
    refresh();
    return true;
  }
  function fail(e){
    console.warn('Environment animation unavailable; showing still artwork.',e);
    try{renderer?.destroy();}catch(_){}
    renderer=null;layer.querySelectorAll('canvas').forEach(c=>c.remove());fallback();
  }
  try{
    renderer=new global.SummoningChessEnvironmentRenderer(layer,{
      assetRoot:'assets/environments/backgrounds',environment:id,orientation:'auto',quality,
      onScene:scene=>{layer.dataset.orientation=scene.orientation;},
      onError:fail
    });
    renderer.ready.catch(fail);
  }catch(e){fail(e);}
  for(const b of document.querySelectorAll('[data-sc-graphics]')){
    b.addEventListener('click',()=>setQuality(qualities[(qualities.indexOf(quality)+1)%qualities.length]));
  }
  refresh();
  global.SCGameEnvironment=Object.freeze({
    get id(){return id},rotate(index){
      id=Number.isInteger(index)?rotation.ids[index%rotation.ids.length]:rotation.next();
      entry=config.entries.find(e=>e.id===id);layer.dataset.environment=id;fallback();refresh();
      renderer?.setEnvironment(id).catch(fail)
    }, setQuality, getStats:()=>renderer?.getStats()||{environment:id,orientation:layer.dataset.orientation,quality:'static'},
    // Call only from established, public gameplay effects. Never throws into rules.
    pulse(kind,target){
      try{
        const r=target?.getBoundingClientRect();
        const p=r?{x:(r.left+r.width/2)/Math.max(1,layer.clientWidth),y:(r.top+r.height/2)/Math.max(1,layer.clientHeight)}:undefined;
        return renderer?.trigger(kind,p)||false;
      }catch(_){return false;}
    }
  });
  addEventListener('resize',fallback);
  addEventListener('pagehide',e=>{
    if(e.persisted){renderer?.setPaused(true);return;}
    disposed=true;renderer?.destroy();removeEventListener('resize',fallback);
  });
  addEventListener('pageshow',e=>{if(e.persisted&&!disposed)renderer?.setPaused(false);});
})(window);
