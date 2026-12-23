// Shared chess-piece rendering. SVG paint-server IDs must be unique in the entire document.
const PieceArt=(()=>{
  let sequence=0;
  const nextId=()=> 'sc-piece-paint-'+(++sequence);
  const fallback=p=>p===p.toUpperCase()?'#ded0aa':'#485260';
  function render(p){const id=nextId();const k=p.toLowerCase(),white=p===p.toUpperCase(),a=white?'#fff9df':'#727d8c',b=white?'#b9a77e':'#141a25',edge=white?'#62533b':'#080c14';const shapes={p:'<circle cx="32" cy="16" r="9"/><path d="M26 25 Q26 39 17 45 H47 Q38 39 38 25Z"/>',r:'<path d="M16 9H23V17H28V9H36V17H41V9H48V25L42 30V42L48 47H16L22 42V30L16 25Z"/><path d="M22 30H42" fill="none"/>',n:'<path d="M15 46 Q17 33 30 25 L22 30 L12 25 L24 11 L30 5 L33 12 Q51 13 49 34 L46 46Z"/><path d="M32 14 Q44 22 39 40 M22 19L25 18" fill="none" stroke-linecap="round"/>',b:'<path d="M32 6 Q48 20 40 29 Q37 32 36 35 L46 46H18L28 35Q15 27 24 17Z"/><path d="M36 13L28 25" fill="none" stroke-width="3"/><circle cx="32" cy="6" r="3"/>',q:'<path d="M13 17L22 36L18 46H46L42 36L51 17L38 27L32 10L26 27Z"/><circle cx="13" cy="15" r="4"/><circle cx="32" cy="8" r="4"/><circle cx="51" cy="15" r="4"/><path d="M22 36H42" fill="none"/>',k:'<path d="M32 21Q19 10 15 23Q12 34 25 36L19 46H45L39 36Q52 34 49 23Q45 10 32 21Z"/><path d="M32 5V22M24 12H40" fill="none" stroke-width="5"/><path d="M25 36H39" fill="none"/>'};return `<svg viewBox="0 0 64 64" aria-hidden="true" data-sc-piece="${p}"><defs><linearGradient data-sc-piece-gradient="" id="${id}" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><g data-sc-piece-fill="" fill="url(#${id}) ${fallback(p)}" stroke="${edge}" stroke-width="1.7" stroke-linejoin="round">${shapes[k]}<path d="M17 46H47L50 51H14Z M13 52H51L55 58H9Z"/><path d="M15 55H49" stroke="${a}" opacity=".65"/></g></svg>`}
  // Capture fragments and moving spell ghosts must own their gradient too.
  function clone(node){
    const copy=node.cloneNode(true);
    const svgs=[];
    if(copy.matches?.('svg[data-sc-piece]'))svgs.push(copy);
    svgs.push(...copy.querySelectorAll('svg[data-sc-piece]'));
    for(const svg of svgs){
      const gradient=svg.querySelector('[data-sc-piece-gradient]');
      const fill=svg.querySelector('[data-sc-piece-fill]');
      if(!gradient||!fill)continue;
      const id=nextId();
      gradient.setAttribute('id',id);
      fill.setAttribute('fill','url(#'+id+') '+fallback(svg.getAttribute('data-sc-piece')));
    }
    return copy;
  }
  return {render,clone};
})();
