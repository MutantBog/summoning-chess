/* One shared deterministic cycle for the two main-menu choices. */
(function (global) {
  'use strict';
  const ids = global.SummoningChessEnvironmentConfig.entries.map(e => e.id);
  const key = 'summoning-chess.environment.last.v1';
  const qualityKey = 'summoning-chess.environment.quality.v1';
  const qualities = ['static', 'low', 'high', 'ultra'];
  let memory = null, memoryQuality = 'high';
  const valid = id => ids.includes(id);
  function read(key, accept) {
    for (const name of ['localStorage', 'sessionStorage']) {
      try {
        const value = global[name].getItem(key);
        if (accept(value)) return value;
      } catch (_) { /* Private browsing or file URL storage restrictions. */ }
    }
    return null;
  }
  function write(key, value) {
    for (const name of ['localStorage', 'sessionStorage']) {
      try { global[name].setItem(key,value); } catch (_) {}
    }
  }
  function param(search, name) {
    try { return new URLSearchParams(search || '').get(name); } catch (_) { return null; }
  }
  function current(search) {
    const id = param(search, 'environment');
    return valid(id) ? id : next(search);
  }
  function next(search) {
    const fallback = param(search, 'lastEnvironment');
    const last = read(key, valid) || memory || (valid(fallback) ? fallback : null);
    let bag=[];
    try{bag=JSON.parse(read(key+'.bag',Boolean)||'[]').filter(valid)}catch{}
    if(!bag.length){
      bag=ids.slice();
      for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
    }
    if(bag.at(-1)===last&&bag.length>1)bag.unshift(bag.pop());
    const id=bag.pop();write(key+'.bag',JSON.stringify(bag));
    memory = id;
    write(key,id);
    return id;
  }
  function quality() {
    return read(qualityKey,q=>qualities.includes(q)) || memoryQuality;
  }
  function setQuality(q) {
    if (!qualities.includes(q)) return false;
    memoryQuality=q;write(qualityKey,q);return true;
  }
  global.SCEnvironmentRotation = Object.freeze({ids:Object.freeze(ids),valid,current,next,quality,setQuality});
})(window);
