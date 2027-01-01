// Voice, opening / transition / release frequencies in Hz, note spacing in seconds.
const SpellAudio = (() => {
  const scores={
    "Haste": ["triangle", 240, 720, 1440, 0.07],
    "Slow": ["sine", 490, 330, 160, 0.19],
    "Stasis": ["glass", 1250, 1580, 2110, 0.09],
    "Awakening": ["glass", 392, 494, 587, 0.12],
    "Time Warp": ["sine", 660, 415, 220, 0.13],
    "Eternal Prison": ["glass", 880, 585, 294, 0.18],
    "Overclock": ["square", 220, 440, 660, 0.055],
    "Time Collapse": ["grit", 820, 320, 90, 0.09],
    "Blink": ["sine", 880, 180, 1175, 0.085],
    "Transposition": ["triangle", 330, 988, 330, 0.14],
    "Recall": ["glass", 784, 523, 392, 0.11],
    "Portal": ["sine", 146, 440, 587, 0.2],
    "Gravity Well": ["bass", 260, 110, 53, 0.16],
    "Banishment": ["sine", 640, 310, 65, 0.18],
    "Dimensional Rift": ["grit", 196, 622, 165, 0.12],
    "Raise Dead": ["bass", 73, 147, 349, 0.14],
    "Vengeful Spirit": ["sine", 222, 209, 440, 0.17],
    "Resurrection": ["glass", 196, 392, 659, 0.18],
    "Soul Exchange": ["bass", 220, 82, 330, 0.14],
    "Possession": ["sine", 196, 207, 294, 0.2],
    "Undead Legion": ["bass", 87, 130, 174, 0.11],
    "Phoenix Rising": ["triangle", 196, 587, 1175, 0.12],
    "Frostbite": ["glass", 1880, 1493, 990, 0.075],
    "Lightning Strike": ["grit", 1140, 260, 104, 0.045],
    "Gust": ["wind", 280, 560, 140, 0.13],
    "Firewall": ["wind", 108, 196, 95, 0.095],
    "Chain Lightning": ["grit", 940, 1250, 420, 0.082],
    "Earthquake": ["bass", 94, 63, 46, 0.115],
    "Blizzard": ["wind", 725, 1200, 930, 0.15],
    "Meteor": ["grit", 760, 120, 52, 0.16],
    "Mirror Image": ["glass", 587, 880, 590, 0.12],
    "Phantom": ["sine", 440, 466, 220, 0.15],
    "Mimic": ["triangle", 392, 523, 392, 0.1],
    "Polymorph": ["square", 587, 330, 262, 0.085],
    "Ascension": ["triangle", 294, 440, 880, 0.14],
    "Mind Control": ["sine", 466, 233, 247, 0.12],
    "Sanctuary": ["glass", 261, 392, 523, 0.1],
    "Purify": ["glass", 660, 988, 1318, 0.135],
    "Ward": ["sine", 220, 329, 440, 0.18],
    "Fortify": ["bass", 110, 147, 220, 0.1],
    "The Mist":["wind",90,120,60,.24],
    "Break Hades": ["grit", 135, 55, 32, 0.26],
    "On Guard": ["triangle", 294, 370, 440, 0.145],
    "Divine Shield": ["glass", 392, 587, 784, 0.13],
    "Holy Ground": ["glass", 196, 247, 294, 0.16],
    "Dispel": ["grit", 1230, 1710, 380, 0.055],
    "Counterspell": ["triangle", 880, 440, 110, 0.075],
    "Arcane Insight": ["glass", 523, 659, 784, 0.075],
    "Spell Recall": ["triangle", 740, 494, 740, 0.13],
    "Remove Enchantment": ["grit", 698, 440, 147, 0.065],
    "Spell Theft": ["wind", 392, 740, 247, 0.09],
    "Silence": ["sine", 880, 294, 73, 0.07],
    "Echo": ["sine", 523, 523, 523, 0.19],
    "Black Hole": ["bass", 174, 66, 37, 0.19],
    "Chaos Storm": ["grit", 185, 554, 262, 0.077],
    "Army of the Fallen": ["bass", 65, 98, 196, 0.175],
    "Apocalypse": ["grit", 165, 82, 41, 0.21],
    "Temporal Reversal": ["glass", 988, 659, 330, 0.115]
  };
  const active=new Set();
  const clips={'Meteor':'Meteor-Strike.wav','The Mist':'the-mist.wav'};
  let clip;
  function stop(){clip?.pause();for(const bus of active)bus.disconnect();active.clear()}
  function play(ctx,name){
    if(clips[name]&&typeof Audio!=='undefined'&&ctx){
      clip?.pause();clip=new Audio('assets/audio/'+clips[name]);clip.volume=.7;clip.play().catch(()=>{});return
    }
    if(!ctx || !scores[name] || ctx.state==='closed')return;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    while(active.size>=3){const oldest=active.values().next().value;oldest.disconnect();active.delete(oldest)}
    const [voice,a,b,c,step]=scores[name], start=ctx.currentTime;
    const bus=ctx.createGain();bus.gain.value=.62;bus.connect(ctx.destination);active.add(bus);
    const rough=['grit','wind'].includes(voice), tail=voice==='glass'?.68:voice==='bass'?.56:.33;
    const notes=[a,b,c];
    notes.forEach((hz,i)=>{
      const t=start+i*step, end=t+tail;
      const osc=ctx.createOscillator(), env=ctx.createGain();
      osc.type=({glass:'sine',wind:'sine',grit:'sawtooth',bass:'triangle'})[voice]||voice;
      osc.frequency.setValueAtTime(hz,t);
      osc.frequency.exponentialRampToValueAtTime(voice==='glass'?hz*1.006:notes[i+1]||hz*(voice==='bass'?.58:1.01),t+tail*.72);
      env.gain.setValueAtTime(.0001,t);
      env.gain.exponentialRampToValueAtTime((rough||voice==='square'?.032:.075)*(name==='Echo'?1/(i+1):1),t+.012);
      env.gain.exponentialRampToValueAtTime(.0001,end);
      osc.connect(env).connect(bus);osc.start(t);osc.stop(end);
      if(i===2)osc.onended=()=>{bus.disconnect();active.delete(bus)};
      if(rough){
        const hiss=ctx.createBufferSource(), filter=ctx.createBiquadFilter();
        const buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*tail),ctx.sampleRate),samples=buf.getChannelData(0);
        let seed=hz; // keep cosmetic noise independent of game randomness
        for(let j=0;j<samples.length;j++){seed=seed*16807%2147483647;samples[j]=seed/1073741824-1}
        hiss.buffer=buf;filter.type='bandpass';filter.frequency.setValueAtTime(hz*3,t);
        filter.frequency.exponentialRampToValueAtTime(hz,end);hiss.connect(filter).connect(env);hiss.start(t);
      }
    });
  }
  return {scores,play,stop};
})();
