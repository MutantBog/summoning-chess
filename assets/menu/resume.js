(() => {
 const link=document.getElementById('resumeGame');
 function refresh(){
  const record=SCGameSave.read();
  link.hidden=!record;
  if(!record)return;
  const label=record.mode==='arcane'?'Arcane':'Chaos',meta=record.meta||{};
  link.href=SCGameSave.url(record);
  link.querySelector('.resume-detail').textContent=label+' · '+(meta.opponent==='ai'?'AI level '+meta.level:'Two players')+' · Turn '+(meta.turn||1);
 }
 refresh();addEventListener('pageshow',refresh);addEventListener('storage',refresh);
})();
