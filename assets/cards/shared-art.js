// Local SVG stage. Coordinates are in a 100 × 80 miniature; layers pivot at (50,40).
const Grimoire = (() => {
  const scenes = {};
  let serial = 0;
  function haste(){
    const c='#e6b84c', art=`<g class="haste-bg"><rect width="100" height="80" rx="2" fill="#141018"/><circle cx="50" cy="38" r="30" fill="${c}" opacity=".18"/><circle cx="50" cy="38" r="20" fill="#ffe9b0" opacity=".12"/></g><g class="haste-runes" stroke="${c}" fill="none" stroke-width="1.6" stroke-linecap="round"><circle cx="50" cy="38" r="27" stroke-dasharray="3 6" opacity=".9"/><circle cx="50" cy="38" r="22" stroke-width=".8" opacity=".55"/><path d="M50 8v6M50 62v6M18 38h6M76 38h6" stroke-width="2.4"/><path d="M26 15l4 4M74 61l-4-4M26 61l4-4M74 15l-4 4" stroke-width="2.2"/></g><g class="haste-time" stroke="#fff2ad" fill="none" stroke-width="3" stroke-linecap="round"><circle cx="50" cy="38" r="14" stroke-width="2.4"/><path d="M50 38L50 27" stroke-width="3.4"/><path d="M50 38L60 33" stroke-width="2.8"/><circle cx="50" cy="38" r="2.6" fill="#fff2ad" stroke="none"/></g><g class="haste-bolt" fill="#fff2ad" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"><path d="M56 6L35 39h11l-7 31 27-38H49l9-26Z"/></g><g class="haste-particles" fill="#fff3c8"><circle cx="24" cy="22" r="1.5"/><circle cx="79" cy="20" r="1.8"/><circle cx="83" cy="55" r="1.4"/><circle cx="21" cy="58" r="1.7"/><circle cx="63" cy="66" r="1.3"/><circle cx="38" cy="70" r="1.2"/></g><g class="haste-speed" stroke="${c}" stroke-width="2" stroke-linecap="round" opacity=".85"><path d="M8 63L30 56"/><path d="M6 70L24 65"/><path d="M76 8L92 4"/><path d="M80 66L95 63"/></g>`;
    return `<svg class="art" viewBox="0 0 100 80" aria-hidden="true"><rect width="100" height="80" fill="#101827"/><circle cx="50" cy="40" r="35" fill="${c}" opacity=".12"/><g fill="none" stroke="${c}" stroke-width="1.5"><circle cx="50" cy="40" r="34" stroke-dasharray="2 5"/>${art}</g></svg>`;
  }
  const shapes = {
    pawn:'M29 69L32 61Q42 58 42 37L38 35V31H44A12 12 0 1 1 56 31H62V35L58 37Q58 58 68 61L71 69Z M34 61H66M43 37H57',
    knight:'M23 70L26 62H32Q33 49 50 37L30 44L21 36L36 18L35 7L45 14Q78 12 72 62L77 70Z M29 62H72M40 22L46 21L41 25ZM51 18Q68 28 60 55',
    shield:'M50 7Q65 18 78 17Q81 57 50 73Q19 57 22 17Q35 18 50 7Z M50 14L71 22Q72 49 50 65Q28 49 29 22Z M50 14V65',
    wings:'M50 59Q41 29 3 11L11 30L26 37L10 33L20 47L36 50L20 51Q28 62 50 59Q72 62 80 51L64 50L80 47L90 33L74 37L89 30L97 11Q59 29 50 59Z',
    shard:'M50 4L65 32L58 65L50 75L42 65L35 32Z M50 4L45 34L50 75L56 34Z M35 32L45 34L56 34L65 32',
    bolt:'M62 0L30 44L48 41L36 80L73 31L54 35Z',
    flame:'M49 74Q15 70 32 29Q31 46 41 44Q56 29 46 4Q68 20 60 43L71 29Q83 67 49 74ZM50 68Q37 62 52 41Q52 54 60 55Q62 64 50 68Z',
    star:'M50 1L54 33L71 21L58 37L95 40L58 43L71 59L54 47L50 79L46 47L29 59L42 43L5 40L42 37L29 21L46 33Z',
    gate:'M50 6A22 34 0 1 1 49.9 6ZM50 12A16 28 0 1 0 50.1 12Z',
    ring:'M50 7A33 33 0 1 0 50.1 7ZM50 11A29 29 0 1 1 49.9 11Z',
    hour:'M28 9H72V15H66Q65 30 54 40Q65 50 66 65H72V71H28V65H34Q35 50 46 40Q35 30 34 15H28Z M34 15H66M34 65H66M40 23L50 37L60 23Z M38 64L50 53L62 64Z',
    card:'M30 10H70V70H30Z M35 15H65V65H35Z M50 22L60 40L50 58L40 40Z',
    skull:'M37 66V56Q17 49 27 25Q49 0 73 25Q83 49 63 56V66L57 69L55 60L52 69H48L45 60L43 69Z M33 35Q30 56 46 42ZM67 35Q70 56 54 42ZM50 45L46 53H54Z',
    eye:'M7 40Q50 -2 93 40Q50 82 7 40ZM50 25A15 15 0 1 0 50.1 25ZM50 28L54 40L50 52L46 40Z',
    spiral:'M2 40C17 0 84 7 69 43C55 72 24 37 50 34C38 43 58 52 60 37C59 16 21 15 2 40ZM98 40C83 80 16 73 31 37Q39 23 50 34Q30 30 40 49Q60 74 98 40Z',
    crack:'M54 1L36 32L51 40L35 76L61 38L46 29ZM41 31L15 20L26 32ZM55 44L79 60L68 45Z',
    gust:'M1 42Q26 42 67 23C94 10 98 41 78 35Q89 25 73 28Q24 51 1 42M10 51Q46 49 69 43C97 35 94 70 71 62Q88 57 69 50Q37 57 10 51Z',
    tomb:'M21 70V63H30V26A20 19 0 0 1 70 26V63H79V70Z M30 63H70M50 21V52M38 32H62',
    crown:'M17 23L37 39L50 12L63 39L83 23L71 62H29Z M28 54H72M50 32L56 42L50 50L44 42Z',
    moon:'M75 61A32 32 0 1 1 51 8Q15 47 75 61Z',
    chain:'M9 42L31 20L43 32L21 54Z M27 37L48 58L60 46L39 25Z M48 44L70 22L82 34L60 56Z M68 37L81 24L99 42L86 55Z',
    castle:'M16 70V17H24V25H32V17H40V36H60V17H68V25H76V17H84V70H59V55A9 9 0 0 0 41 55V70Z M16 32H40M60 32H84M26 46V55M74 46V55',
    book:'M50 23Q33 10 9 18V63Q28 56 50 68Q72 56 91 63V18Q67 10 50 23V68M17 29L42 34M17 37L42 42M17 45L40 49M58 34L83 29M58 42L83 37M60 49L83 45',
    vortex:'M50 18A22 22 0 1 0 50.1 18Z',
    comet:'M22 56Q15 33 95 2L63 32L88 22Q52 79 22 56Z M28 47A11 11 0 1 0 50 47A11 11 0 1 0 28 47Z',
    snow:'M50 5V75M20 23L80 57M20 57L80 23M40 11L50 21L60 11M40 69L50 59L60 69M21 34L33 30L31 18M79 34L67 30L69 18M21 46L33 50L31 62M79 46L67 50L69 62',
    bird:'M50 75L36 46L43 50L47 23L58 13L69 20L57 22L55 49L65 42Z',
    bell:'M20 56Q32 49 32 31A18 18 0 0 1 68 31Q68 49 80 56Z M23 60H77M41 60Q50 79 59 60',
    arrow:'M13 40Q40 33 63 36L58 24L90 40L58 56L63 44Z',
    strings:'M15 12L85 26M24 26L77 10M20 14L32 58M50 20V62M80 25L68 58',
    ruin:'M0 72L0 45L8 50L21 14L29 55L39 32L49 69L69 23L71 56L94 30L100 74Z'
  };
  // [shape, centre x, centre y, scale, rotation, motion, material]
  function layer([key,x=50,y=40,size=1,angle=0,motion='breathe',ink='metal'],id){
    if(!shapes[key]) throw Error('Missing engraving: '+key);
    const fill={metal:`url(#${id}m)`,light:'#fff8dc',void:'#080517',line:'none',glass:'currentColor',gold:'#ffd17c'}[ink];
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size}) translate(-50 -40)"><g class="motion-${motion}"><path d="${shapes[key]}" fill="${fill}" fill-opacity="${ink==='glass'?.32:1}" fill-rule="evenodd" stroke="${ink==='line'?'currentColor':'#fff3db'}" stroke-width="1.1" stroke-linejoin="round"/></g></g>`;
  }
  function art(name){
    if(name==='Haste') return haste();
    const {color,shade,land,layers}=scenes[name], id='sc'+(++serial);
    const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
    const sky={
      peaks:'M0 29L12 46L21 31L39 60L59 57L78 26L85 42L100 19V80H0Z',
      shrine:'M0 80V0H35L17 13V59H83V13L65 0H100V80ZM18 76H82L70 61H30Z',
      graves:'M0 80V57L12 61L11 44L5 45V41H11V35H16V41H22V45H16L18 60L77 64V40L86 35L92 40V59L100 51V80Z',
      storm:'M0 0H100V32Q90 19 80 23Q67 6 55 16Q38 5 23 24Q9 21 0 40Z',
      sea:'M0 55Q13 47 30 58T65 57T100 47V80H0Z',
      vault:'M0 0H100V80H91V36Q50 -25 9 36V80H0Z M15 80V34L21 26V80H79V26L85 34V80Z'
    }[land];
    return `<svg class="art" viewBox="0 0 100 80" aria-hidden="true" style="color:${color}">
      <defs><radialGradient id="${id}a" cy="44%" r="66%"><stop stop-color="${color}"/><stop offset=".55" stop-color="${shade}"/><stop offset="1" stop-color="#080615"/></radialGradient>
      <linearGradient id="${id}m" x2=".62" y2="1"><stop stop-color="white"/><stop offset=".25" stop-color="${color}"/><stop offset=".48" stop-color="${shade}"/><stop offset=".76" stop-color="#100d24"/><stop offset="1" stop-color="${color}"/></linearGradient></defs>
      <rect width="100" height="80" fill="url(#${id}a)"/>
      <g opacity=".13" fill="${color}">${repeat(12,i=>`<path transform="rotate(${30*i+layers.length*7} 50 40)" d="M50 40L40 -34L52 -20Z"/>`)}</g>
      <path d="${sky}" fill="#09091c" opacity=".76" stroke="${color}" stroke-width=".4"/>
      <g stroke="${color}" fill="none" opacity=".52">${repeat(4,i=>`<ellipse cx="50" cy="66" rx="${26+i*7}" ry="${3+i*2}" stroke-width=".45"/>`)}</g>
      ${layers.map(l=>layer(l,id)).join('')}
      <g class="motion-dust" fill="#fff5ce">${repeat(24,i=>`<circle cx="${(i*37+name.length*3)%97}" cy="${(i*i*7+11*i+5)%79}" r="${i%4===0?.93:.44}"/>`)}</g>
      <path fill="none" stroke="#f8d69c" stroke-width=".65" d="M3 24V3H25M75 3H97V24M3 56V77H25M75 77H97V56M3 12L12 3M88 3L97 12M3 68L12 77M88 77L97 68"/>
    </svg>`;
  }
  return {art, scenes, shapes};
})();
