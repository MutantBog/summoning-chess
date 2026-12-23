/* Native links retain mouse, keyboard, touch and existing gamepad activation. */
(function () {
  'use strict';
  const rotation=window.SCEnvironmentRotation;
  if(!rotation) return;
  for(const [id,file] of [['arcaneMode','arcane.html'],['chaosMode','chaos.html']]){
    const link=document.getElementById(id);
    if(!link) continue;
    link.addEventListener('click',event=>{
      if(event.defaultPrevented || document.getElementById('modeChoices').inert) return;
      link.setAttribute('href',file+'?environment='+encodeURIComponent(rotation.next(location.search))+'&new=1');
    });
  }
})();
