Object.assign(Grimoire.scenes, {
  "Frostbite": {color:"#76faff", shade:"#174980", land:"sea", layers:[
    ["pawn",50,40,0.96],
    ["shard",33,58,0.48,-34,"grow"],
    ["shard",64,54,0.58,23,"grow"],
    ["snow",51,51,0.61,0,"turn","light"]
  ]},
  "Lightning Strike": {color:"#ffe66d", shade:"#403085", land:"storm", layers:[
    ["shield",53,51,0.65],
    ["crack",53,55,0.56,0,"flash","line"],
    ["bolt",49,32,0.96,0,"flash","gold"]
  ]},
  "Gust": {color:"#a5ffc9", shade:"#146779", land:"peaks", layers:[
    ["pawn",65,35,0.78,24,"dash"],
    ["gust",45,44,0.99,-8,"dash"],
    ["gust",43,54,0.7,0,"float","line"]
  ]},
  "Firewall": {color:"#ff7030", shade:"#8e1825", land:"shrine", layers:[
    ["flame",22,47,0.8,0,"burn"],
    ["flame",77,47,0.8,0,"grow"],
    ["flame",50,37,1,0,"burn","gold"],
    ["flame",50,54,0.55,0,"rise","light"]
  ]},
  "Chain Lightning": {color:"#c990ff", shade:"#373486", land:"storm", layers:[
    ["star",17,45,0.41,0,"turn"],
    ["bolt",32,37,0.58,52,"flash","light"],
    ["star",51,26,0.46,0,"spin"],
    ["bolt",68,38,0.6,-29,"flash","light"],
    ["star",79,57,0.44,0,"turn"]
  ]},
  "Earthquake": {color:"#eeb16b", shade:"#734029", land:"peaks", layers:[
    ["castle",51,38,0.87,10,"quake"],
    ["ruin",48,59,0.92,0,"quake"],
    ["crack",49,40,1,9,"flash","gold"]
  ]},
  "Blizzard": {color:"#c4faff", shade:"#2861a4", land:"storm", layers:[
    ["gust",50,37,1,0,"dash","glass"],
    ["snow",28,27,0.55,0,"spin","light"],
    ["snow",68,50,0.73,0,"turn","light"],
    ["snow",30,61,0.36,0,"fall","light"]
  ]},
  "Meteor": {color:"#ff9570", shade:"#832533", land:"peaks", layers:[
    ["star",29,56,0.68,0,"flash","gold"],
    ["comet",52,34,1,0,"impact"],
    ["flame",34,53,0.42,25,"burn","gold"]
  ]}
});
