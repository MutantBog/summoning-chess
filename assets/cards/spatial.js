Object.assign(Grimoire.scenes, {
  "Blink": {color:"#a9adff", shade:"#342797", land:"sea", layers:[
    ["gate",24,35,0.73,-12,"collapse"],
    ["pawn",22,35,0.52,0,"fade","glass"],
    ["gate",73,45,0.91,12,"grow"],
    ["pawn",73,47,0.65,0,"rise"],
    ["star",47,41,0.34,0,"flash","light"]
  ]},
  "Transposition": {color:"#68edff", shade:"#293992", land:"vault", layers:[
    ["arrow",49,17,0.72,0,"dash","gold"],
    ["arrow",51,63,0.72,180,"dash"],
    ["knight",26,39,0.6,0,"float"],
    ["pawn",74,40,0.64,0,"rise"]
  ]},
  "Recall": {color:"#ffdcab", shade:"#4a3689", land:"peaks", layers:[
    ["castle",28,43,0.73],
    ["pawn",73,50,0.61,0,"fade"],
    ["arrow",54,29,0.82,161,"dash","gold"]
  ]},
  "Portal": {color:"#66f7ec", shade:"#243889", land:"shrine", layers:[
    ["spiral",49,38,1,0,"spin","glass"],
    ["gate",25,39,0.91,12,"tilt"],
    ["gate",75,39,0.91,-12,"lock"],
    ["star",50,40,0.44,0,"flash","light"]
  ]},
  "Gravity Well": {color:"#ce9bff", shade:"#512590", land:"sea", layers:[
    ["spiral",50,47,0.96,0,"spin"],
    ["knight",33,25,0.61,-34,"fall"],
    ["vortex",56,50,0.55,0,"breathe","void"],
    ["shard",79,28,0.37,30,"fall"]
  ]},
  "Banishment": {color:"#d479fc", shade:"#561567", land:"vault", layers:[
    ["ring",50,39,0.95,0,"collapse","void"],
    ["pawn",50,39,0.73,0,"fade"],
    ["shard",33,29,0.37,-33,"rise"],
    ["shard",68,42,0.41,26,"rise"]
  ]},
  "Dimensional Rift": {color:"#f685ed", shade:"#461970", land:"peaks", layers:[
    ["ruin",50,50,1,0,"breathe","void"],
    ["crack",50,40,1.13,0,"flash","light"],
    ["gate",49,39,0.92,18,"lock","glass"]
  ]}
});
