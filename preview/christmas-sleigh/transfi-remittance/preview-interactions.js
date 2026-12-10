/* Only the bootstrap lives here; shared runtime remains canonical. */
(function(){
  'use strict';
  const current=document.currentScript.src;
  const version=new URL(current).searchParams.get('v');
  function load(path,next){
    const url=new URL(path,current);
    if(version)url.searchParams.set('v',version);
    const script=document.createElement('script');
    script.src=url.href;script.async=false;
    if(next)script.onload=next;
    script.onerror=()=>console.error('Failed to load '+path);
    document.head.appendChild(script);
  }
  load('./terms-accordions.js');
  load('../../design-system/transfi-remittance/preview-interactions.js',()=>
    load('../../design-system/transfi-remittance/route-card.js',()=>
      load('./swipe-confirm.js',()=>load('./withdraw-route-experiment.js'))));
})();
