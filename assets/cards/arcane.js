Object.assign(Grimoire.scenes, {
  "Dispel": {color:"#dc8aff", shade:"#642780", land:"vault", layers:[
    ["shield",50,40,0.98,0,"quake"],
    ["crack",50,40,1,0,"flash","light"],
    ["shard",20,32,0.42,-42,"break"],
    ["shard",79,51,0.48,42,"break"]
  ]},
  "Counterspell": {color:"#cf9aff", shade:"#41217d", land:"storm", layers:[
    ["comet",19,35,0.83,212,"dash","gold"],
    ["comet",80,45,0.83,32,"dash"],
    ["star",50,40,0.95,0,"turn","light"],
    ["ring",50,40,0.68,0,"collapse","glass"]
  ]},
  "Arcane Insight": {color:"#b6bdff", shade:"#3c3291", land:"vault", layers:[
    ["book",50,49,0.94],
    ["eye",50,23,0.67,0,"rise","gold"],
    ["star",49,23,0.29,0,"spin","light"]
  ]},
  "Spell Recall": {color:"#ab9aff", shade:"#492968", land:"graves", layers:[
    ["card",50,41,0.79,-12,"rise"],
    ["spiral",50,39,0.97,0,"turn","glass"],
    ["arrow",68,18,0.45,22,"dash","gold"]
  ]},
  "Remove Enchantment": {color:"#ffc5ff", shade:"#7e3378", land:"shrine", layers:[
    ["chain",50,40,1,-23,"quake"],
    ["crack",50,40,0.97,-24,"flash","gold"],
    ["star",49,41,0.48,0,"spin","light"]
  ]},
  "Spell Theft": {color:"#cc85ff", shade:"#421950", land:"storm", layers:[
    ["card",24,40,0.78,-17,"fade","glass"],
    ["card",75,42,0.81,17,"dash"],
    ["arrow",49,38,0.72,0,"dash","gold"]
  ]},
  "Silence": {color:"#e5bfff", shade:"#4c476e", land:"vault", layers:[
    ["bell",50,37,0.89,0,"tilt"],
    ["chain",51,39,0.82,-23,"lock","gold"],
    ["ring",50,40,1,0,"collapse","line"]
  ]},
  "Echo": {color:"#ceacff", shade:"#4d3278", land:"sea", layers:[
    ["gate",25,40,0.52,0,"grow","line"],
    ["gate",44,40,0.75,0,"grow","glass"],
    ["gate",67,40,1,0,"grow"],
    ["star",24,40,0.35,0,"flash","light"]
  ]}
});
