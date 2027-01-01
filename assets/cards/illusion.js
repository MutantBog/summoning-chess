Object.assign(Grimoire.scenes, {
  "Mirror Image": {color:"#eeb7ff", shade:"#67378a", land:"vault", layers:[
    ["gate",50,40,1.07,0,"breathe"],
    ["pawn",50,40,0.77,0,"fade","glass"],
    ["pawn",25,47,0.56,0,"float","glass"],
    ["pawn",75,47,0.56,0,"rise","glass"]
  ]},
  "Phantom": {color:"#bfbfff", shade:"#47328b", land:"shrine", layers:[
    ["knight",40,41,0.96,0,"fade","glass"],
    ["strings",50,48,1,90,"lock","line"],
    ["knight",59,40,0.84,0,"dash"]
  ]},
  "Mimic": {color:"#f692dc", shade:"#762c70", land:"sea", layers:[
    ["knight",28,37,0.66],
    ["pawn",72,42,0.69,0,"fade"],
    ["knight",72,42,0.66,0,"rise","glass"],
    ["shard",50,41,0.48,0,"turn","gold"]
  ]},
  "Polymorph": {color:"#fc9bcb", shade:"#743666", land:"storm", layers:[
    ["knight",36,36,0.77,0,"fade"],
    ["pawn",66,45,0.73,0,"grow"],
    ["spiral",49,42,0.87,0,"spin","line"]
  ]},
  "Ascension": {color:"#ffd17d", shade:"#7f3a75", land:"peaks", layers:[
    ["wings",51,23,0.85,0,"tilt"],
    ["knight",51,29,0.63,0,"rise"],
    ["pawn",50,58,0.52,0,"fade","gold"]
  ]},
  "Mind Control": {color:"#f987ff", shade:"#692584", land:"vault", layers:[
    ["strings",50,41,1,0,"tilt"],
    ["pawn",50,54,0.58,-13,"tilt"],
    ["eye",50,21,0.91,0,"breathe"]
  ]}
});

Grimoire.scenes['The Mist']={color:'#cee0ff',shade:'#474966',land:'sea',layers:[
 ['moon',50,35,.72,0,'float','gold'],['gust',45,40,.85,0,'dash','glass'],['gust',55,53,.91,0,'float','light']
]};
