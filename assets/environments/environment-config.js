/* Original artwork supplied by the owner. Coordinates: normalized image space.
   These are artist-placed approximate effect regions, not depth/segmentation maps. */
(function (global) {
  'use strict';
  const warp = (r,kind,amp=0.008,rate=1,opacity=.83) => ({r,kind,amp,rate,opacity});
  const glow = (x,y,rx,ry,color,intensity=.16,rate=1) => ({x,y,rx,ry,color,intensity,rate});
  const particles = (r,kind,count,color,speed=1) => ({r,kind,count,color,speed});
  const mist = (r,color,opacity=.11,speed=1) => ({r,color,opacity,speed});
  const zones = (warps,glows,particles,mists=[],lightning=null) => ({warps,glows,particles,mists,lightning});
  const entries = [
    {
      id:'01-arcane-temple', name:'Arcane Temple', description:'Violet magic gathers in the ancient stone sanctuary.',
      landscape:zones(
        [warp([.00,.67,.40,.32],'magic',.009,1.05),warp([.58,.67,.41,.32],'magic',.009,1.05)],
        [glow(.23,.83,.27,.13,'#a625ff',.16,1.1),glow(.78,.83,.27,.14,'#a625ff',.16,.9),glow(.50,.25,.18,.28,'#b393ff',.05,.55)],
        [particles([.02,.45,.35,.53],'mote',36,'#c17bff',.8),particles([.64,.45,.34,.53],'mote',36,'#d486ff',.8)],
        [mist([.02,.69,.96,.30],'#9365cd',.07,.5)]),
      portrait:zones(
        [warp([.36,.07,.55,.38],'magic',.007,.75)],
        [glow(.64,.28,.27,.27,'#c35eff',.15,.8),glow(.83,.43,.11,.23,'#9c39f7',.12,1.05),glow(.32,.55,.14,.24,'#8764d3',.06,.5)],
        [particles([.21,.12,.69,.74],'mote',53,'#c69aff',.65)],
        [mist([.29,.08,.65,.44],'#b780ea',.09,.5)])
    },
    {
      id:'02-volcanic-fortress',name:'Volcanic Fortress',description:'Molten rock flows through the scorched volcanic basin.',
      landscape:zones(
        [warp([.32,.06,.34,.39],'lava',.009,1.1),warp([.31,.68,.44,.31],'water',.010,.85),warp([.30,.00,.47,.24],'heat',.005,1,.4)],
        [glow(.47,.19,.24,.29,'#ff4e14',.18,1.45),glow(.47,.85,.22,.12,'#ff5017',.12,1.2)],
        [particles([.21,.02,.58,.55],'ember',95,'#ff7931',1.25),particles([.18,.55,.68,.43],'ember',28,'#ff5e23',.7)],
        [mist([.24,.02,.55,.28],'#8b716a',.06,.4)]),
      portrait:zones(
        [warp([.26,.08,.57,.41],'lava',.012,1.3),warp([.13,.55,.72,.43],'lava',.009,1.1),warp([.16,.01,.73,.23],'heat',.006,1,.45)],
        [glow(.55,.26,.31,.28,'#ff5b0d',.20,1.5),glow(.53,.76,.38,.22,'#ff370a',.14,1.25)],
        [particles([.09,.03,.85,.58],'ember',105,'#ff803a',1.25),particles([.12,.46,.75,.52],'ember',40,'#ff6030',.8)],
        [mist([.05,.03,.90,.23],'#8b716a',.07,.4)])
    },
    {
      id:'03-enchanted-forest',name:'Enchanted Forest',description:'Fireflies drift through luminous fog and moonlit woodland.',
      landscape:zones(
        [warp([.43,.66,.54,.33],'water',.008,.65),warp([.52,.19,.45,.49],'cloud',.008,.40,.55)],
        [glow(.70,.43,.32,.30,'#78d6cf',.09,.45)],
        [particles([.02,.20,.96,.78],'firefly',62,'#b1f69b',.66),particles([.17,.47,.73,.42],'mote',20,'#80d5b8',.5)],
        [mist([.42,.34,.56,.38],'#7bd8c9',.11,.48),mist([.08,.59,.88,.32],'#649894',.08,.35)]),
      portrait:zones(
        [warp([.25,.70,.67,.30],'water',.008,.65),warp([.27,.14,.52,.34],'cloud',.005,.4,.5)],
        [glow(.50,.24,.34,.26,'#d4f4af',.08,.4)],
        [particles([.06,.18,.88,.78],'firefly',70,'#d1f891',.60)],
        [mist([.20,.27,.66,.48],'#d4e4be',.08,.47),mist([.05,.62,.90,.30],'#8bc5b0',.07,.38)])
    },
    {
      id:'04-astral-realm',name:'Astral Realm',description:'Celestial radiation shimmers across a dreamlike sea.',
      landscape:zones(
        [warp([.01,.49,.98,.50],'water',.008,.7),warp([.27,.00,.48,.33],'cloud',.005,.4,.55)],
        [glow(.77,.24,.18,.22,'#fff0aa',.09,.5),glow(.23,.22,.18,.21,'#e6ca8c',.06,.7)],
        [particles([.04,.01,.91,.43],'star',59,'#f6dcac',.40),particles([.08,.45,.86,.52],'sparkle',27,'#c5eaff',.50)],
        [mist([.01,.45,.98,.18],'#b3d4e4',.06,.55)]),
      portrait:zones(
        [warp([.02,.56,.96,.43],'water',.010,.82),warp([.34,.42,.39,.24],'magic',.014,1.2)],
        [glow(.53,.61,.24,.13,'#20bfff',.22,1),glow(.55,.50,.24,.18,'#65d7ff',.10,1.2)],
        [particles([.02,.01,.96,.44],'star',65,'#cde6ff',.40),particles([.26,.40,.55,.37],'mote',58,'#50d8ff',.8)],
        [mist([.18,.53,.75,.18],'#4fc8e4',.08,.5)])
    },
    {
      id:'05-storm-citadel',name:'Storm Citadel',description:'Rain sweeps across gothic stone beneath a restless thunderstorm.',
      landscape:zones(
        [warp([.00,.00,.69,.39],'cloud',.009,.57),warp([.00,.56,.42,.40],'cloud',.004,.4,.4)],
        [glow(.14,.15,.24,.20,'#a9a3ef',.06,.6)],
        [particles([0,0,1,1],'rain',175,'#c7d9f9',1.3)],
        [mist([.07,.33,.83,.39],'#8c8eac',.065,.62)],
        {start:[.23,.01],end:[.025,.40],color:'#d9e3ff',period:12}),
      portrait:zones(
        [warp([.19,.00,.65,.34],'cloud',.008,.55),warp([.15,.75,.72,.24],'water',.007,.9)],
        [glow(.62,.27,.30,.27,'#dae0fb',.06,.7)],
        [particles([0,0,1,1],'rain',155,'#c7d9f9',1.35)],
        [mist([.13,.26,.75,.43],'#b6c1d2',.055,.6)],
        {start:[.56,.01],end:[.68,.40],color:'#e2e9ff',period:12})
    },
    {
      id:'06-frozen-sanctum',name:'Frozen Sanctum',description:'Frost crystals catch the soft glimmer of winter magic.',
      landscape:zones(
        [warp([.37,.06,.30,.56],'magic',.004,.8,.5)],
        [glow(.52,.48,.17,.27,'#e3b0ff',.12,.65),glow(.58,.28,.27,.32,'#b8e7ff',.06,.5)],
        [particles([0,0,1,1],'snow',136,'#e8f7ff',.74),particles([.02,.20,.96,.75],'sparkle',31,'#b7ddff',.64)],
        [mist([.01,.67,.98,.31],'#c1dbef',.08,.4)]),
      portrait:zones(
        [warp([.38,.22,.31,.49],'magic',.004,.65,.55)],
        [glow(.53,.56,.20,.27,'#9ddfff',.15,.65),glow(.33,.35,.15,.30,'#c5e9ff',.06,.55)],
        [particles([0,0,1,1],'snow',120,'#e8f7ff',.73),particles([.12,.19,.76,.73],'sparkle',34,'#c5e6ff',.65)],
        [mist([.05,.65,.90,.32],'#c1dbef',.08,.4)])
    },
    {
      id:'07-eternal-forge',name:'Eternal Forge',description:'Ancient furnaces burn and cast restless orange reflections.',
      landscape:zones(
        [warp([.11,.10,.29,.51],'flame',.012,1.8),warp([.55,.27,.22,.31],'flame',.010,1.75)],
        [glow(.240,.31,.20,.21,'#ff9b26',.22,1.7),glow(.67,.44,.14,.17,'#ff721a',.19,1.8)],
        [particles([.10,.05,.37,.58],'ember',79,'#ffb24c',1.6),particles([.48,.13,.36,.50],'ember',46,'#ff8c3f',1.3)],
        [mist([.08,.00,.42,.31],'#817269',.07,.4),mist([.47,.05,.39,.29],'#77675f',.07,.45)]),
      portrait:zones(
        [warp([.60,.42,.36,.29],'flame',.012,1.9),warp([.53,.28,.42,.22],'heat',.007,1.2,.55)],
        [glow(.79,.56,.22,.19,'#ff9c29',.24,1.8),glow(.50,.68,.40,.24,'#fa7b1a',.07,1.25)],
        [particles([.47,.18,.50,.58],'ember',110,'#ffad43',1.45)],
        [mist([.49,.16,.48,.37],'#877569',.09,.5)])
    },
    {
      id:'08-abyssal-kingdom',name:'Abyssal Kingdom',description:'Submerged corridors shimmer beneath underwater rays.',
      landscape:zones(
        [warp([.27,.00,.68,.30],'water',.012,.9),warp([.31,.35,.50,.55],'caustic',.004,.9,.5)],
        [glow(.57,.11,.34,.22,'#5de6db',.12,.95),glow(.53,.65,.19,.22,'#21e8ff',.07,1.05)],
        [particles([.04,.01,.92,.98],'bubble',69,'#9bf4e8',.65),particles([.04,.05,.92,.90],'suspended',59,'#8de3ce',.5)],
        [mist([.08,.23,.84,.44],'#32a798',.06,.4)]),
      portrait:zones(
        [warp([.05,.79,.90,.21],'water',.010,.85),warp([.26,.20,.51,.53],'caustic',.006,.65,.6)],
        [glow(.55,.31,.27,.30,'#b3fff4',.09,.7),glow(.55,.79,.34,.13,'#49d8d2',.09,1)],
        [particles([.04,.10,.92,.89],'bubble',65,'#bbf1e6',.60),particles([.09,.07,.82,.85],'suspended',48,'#9ee3da',.53)],
        [mist([.15,.31,.75,.41],'#76cbc9',.08,.44)])
    },
    {
      id:'09-forgotten-necropolis',name:'Forgotten Necropolis',description:'Spectral green haze drifts among silent monuments.',
      landscape:zones(
        [warp([.10,.12,.84,.43],'cloud',.006,.43,.60)],
        [glow(.63,.33,.45,.32,'#8deb96',.06,.48)],
        [particles([.04,.17,.92,.81],'mote',50,'#a7ffc0',.50)],
        [mist([.04,.39,.92,.49],'#acd3a3',.13,.43),mist([.17,.17,.79,.33],'#8cbd8d',.09,.36)]),
      portrait:zones(
        [warp([.35,.03,.62,.43],'cloud',.005,.46,.6)],
        [glow(.60,.24,.32,.25,'#b5ffd4',.08,.42)],
        [particles([.04,.15,.92,.81],'mote',55,'#9ee0ad',.53)],
        [mist([.16,.24,.78,.46],'#a8cfaf',.10,.38),mist([.04,.56,.90,.34],'#709871',.09,.35)])
    },
    {
      id:'10-celestial-sanctuary',name:'Celestial Sanctuary',description:'Sunlit clouds breathe around the gilded sanctuary.',
      landscape:zones(
        [warp([.00,.24,.42,.49],'cloud',.018,.31,.88),warp([.77,.29,.23,.47],'cloud',.016,.30,.88),warp([.00,.72,.30,.27],'cloud',.006,.28,.53)],
        [glow(.63,.24,.25,.28,'#ffe5a5',.09,.45),glow(.64,.38,.13,.20,'#ffdda1',.07,.6)],
        [particles([.05,.06,.91,.69],'mote',45,'#ffe2a4',.50)],
        [mist([.00,.32,.42,.33],'#fff5dd',.10,.44),mist([.78,.31,.22,.35],'#fff3df',.10,.4)]),
      portrait:zones(
        [warp([.00,.25,.26,.52],'cloud',.016,.32,.85),warp([.81,.27,.19,.50],'cloud',.015,.30,.85),warp([.01,.77,.98,.22],'cloud',.006,.33,.54)],
        [glow(.54,.42,.28,.37,'#ffe5a6',.11,.55)],
        [particles([.05,.10,.90,.70],'mote',45,'#ffedbf',.50)],
        [mist([.00,.51,.24,.33],'#f9f6e6',.09,.43),mist([.79,.48,.20,.33],'#f9f2e1',.09,.37)])
    }
  ];
  global.SummoningChessEnvironmentConfig={version:'0.1.0',entries};
})(typeof window!=='undefined'?window:globalThis);
