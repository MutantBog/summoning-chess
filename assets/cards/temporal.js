Object.assign(Grimoire.scenes, {
  "Haste": {color:"#e6b84c", shade:"#72431d", land:"shrine", layers:[
    ["bolt"]
  ]},
  "Slow": {color:"#f5a663", shade:"#633333", land:"sea", layers:[
    ["moon",28,26,0.7,0,"float","gold"],
    ["hour",54,41,0.93,12,"tilt"],
    ["shard",53,50,0.17,0,"fall","gold"]
  ]},
  "Stasis": {color:"#97e6ff", shade:"#134189", land:"peaks", layers:[
    ["shard",29,48,0.78,-24,"grow"],
    ["shard",72,48,0.78,24,"grow"],
    ["pawn",50,43,0.84],
    ["shard",50,40,1,0,"grow","glass"],
    ["snow",50,49,0.45,0,"spin","light"]
  ]},
  "Awakening": {color:"#ffba63", shade:"#974224", land:"shrine", layers:[
    ["star",50,29,0.94,0,"spin","gold"],
    ["pawn",23,52,0.56],
    ["pawn",77,52,0.56],
    ["pawn",50,44,0.87,0,"rise"],
    ["bolt",49,30,0.54,12,"flash","light"]
  ]},
  "Time Warp": {color:"#ff8cbd", shade:"#612e65", land:"vault", layers:[
    ["spiral",50,40,1,0,"spin","glass"],
    ["pawn",29,49,0.52],
    ["pawn",66,47,0.72],
    ["hour",49,32,0.66,-37,"turn"]
  ]},
  "Eternal Prison": {color:"#7ccfff", shade:"#32286b", land:"peaks", layers:[
    ["pawn",50,43,0.85],
    ["gate",50,39,1.1,0,"lock","glass"],
    ["chain",50,39,1,-25,"lock"],
    ["chain",50,43,0.95,25,"tilt"]
  ]},
  "Overclock": {color:"#ff8843", shade:"#892123", land:"storm", layers:[
    ["knight",38,42,0.9,0,"dash","glass"],
    ["knight",54,42,0.89,0,"dash"],
    ["bolt",68,36,0.77,9,"flash","gold"]
  ]},
  "Time Collapse": {color:"#fce8a2", shade:"#682c52", land:"storm", layers:[
    ["ring",50,40,1,0,"collapse"],
    ["hour",43,37,0.79,-24,"tilt"],
    ["crack",49,39,1,16,"flash","light"],
    ["shard",77,35,0.38,34,"fall"]
  ]}
});
