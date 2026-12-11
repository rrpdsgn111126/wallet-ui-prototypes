/* Reusable, non-interactive seasonal layer. No wallet state or event overrides. */
(function(){
  'use strict';
  const roots=['v-home','v-home-nocard','v-home-nocard-funded','v-lock','v-welcome','v-details']
    .map(id=>document.getElementById(id)).filter(Boolean);
  const NS='http://www.w3.org/2000/svg';
  // The approved seasonal theme uses only six-arm snowflakes on every snow layer.
  function flakeShape(){
    const svg=document.createElementNS(NS,'svg');
    svg.setAttribute('viewBox','0 0 20 20');
    svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');
    svg.setAttribute('stroke-width','1.1');svg.setAttribute('stroke-linecap','round');
    for(let i=0;i<6;i++){
      const path=document.createElementNS(NS,'path');
      path.setAttribute('d','M10 10V1 M7 4L10 7L13 4');
      path.setAttribute('transform','rotate('+i*60+' 10 10)');svg.append(path);
    }
    return svg;
  }
  const snowHeight=(height,y)=>Math.max(80,Math.min(height,Math.round(y)));
  // Measure the existing PIN sheet even when the lock screen has not been visited.
  // The temporary class affects layout only, never navigation or wallet state.
  function pinTravelDistance(){
    const pin=document.getElementById('v-lock');
    const sheet=pin?.querySelector(':scope > .sheet');
    if(!pin||!sheet)return 330+28;
    const hidden=!pin.classList.contains('on');
    if(hidden)pin.classList.add('christmas-measure-pin');
    try {
      return snowHeight(pin.clientHeight,sheet.offsetTop)+28;
    } finally {
      if(hidden)pin.classList.remove('christmas-measure-pin');
    }
  }
  function snow(root){
    const isWelcome=root.id==='v-welcome';
    const isPin=root.id==='v-lock'||isWelcome;
    const isDetails=root.id==='v-details';
    const layer=document.createElement('div');
    layer.className='christmas-snow';layer.setAttribute('aria-hidden','true');layer.inert=true;
    const count=isPin?26:isDetails?14:24;
    for(let i=0;i<count;i++){
      const p=document.createElement('i'), originalShaped=i%5===0;
      const shaped=true;
      p.className='christmas-flake';
      const set=(k,v)=>p.style.setProperty('--'+k,String(v));
      const duration=12+(i*7%13);
      set('x',((i*37+13)%97)+'%');
      const originalSize=(originalShaped?7+i%6:2+i%4)*(isPin?4:isDetails?3:1);
      // Former dots become small legible snowflakes; retain existing large flakes.
      set('size',((shaped&&!originalShaped)?Math.max(originalSize,isPin?18:isDetails?14:9):originalSize)+'px');
      set('duration',duration+'s');set('delay',-(duration*(i*17%count)/count)+'s');
      set('sway',(3+i%8)+'px');set('sway-time',(3+i%5)+'s');
      set('rest',((i*29+9)%94)+'%');set('alpha',((isPin||isDetails)?(originalShaped?1:.85+(i%4)*.05):.38+(i%5)*.13).toFixed(2));
      p.append(flakeShape());layer.append(p);
    }
    root.querySelector(':scope > .tint')?.after(layer);
    function measure(){
      if(!root.classList.contains('on') || !root.clientHeight)return;
      const target=isWelcome?root.querySelector(':scope > .wrap > .fld'):isPin?root.querySelector(':scope > .sheet'):isDetails?[...root.querySelectorAll(':scope > .wrap > :is(.box,.warn)')].find(e=>!e.hidden&&e.getClientRects().length&&e.clientHeight>0):root.querySelector(':scope > .wrap .hh');
      const viewBox=root.getBoundingClientRect();
      const y=target?target.getBoundingClientRect().top-viewBox.top:root.clientHeight*.5;
      const height=snowHeight(root.clientHeight,y);
      layer.style.setProperty('--snow-height',height+'px');
      // Fall travels from -16px to height+12px. Match PIN pixels/second
      // while preserving each particle's relative speed and initial phase.
      if(isDetails||isWelcome)layer.style.setProperty('--snow-duration-scale',String((height+28)/pinTravelDistance()));
    }
    let raf=0;
    function schedule(){cancelAnimationFrame(raf);raf=requestAnimationFrame(measure)}
    const resize=new ResizeObserver(schedule);
    resize.observe(root);
    const wrap=root.querySelector(':scope > .wrap');
    if(wrap)resize.observe(wrap);
    const sheet=root.querySelector(':scope > .sheet');
    if(sheet){resize.observe(sheet);sheet.addEventListener('animationend',schedule);}
    new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['class']});
    if(wrap){
      wrap.addEventListener('scroll',schedule,{passive:true});
      new MutationObserver(schedule).observe(wrap,{childList:true,subtree:true});
    }
    schedule();
  }
  for(const anchor of document.querySelectorAll('#v-lock > .wrap > div:first-child, #v-welcome > .wrap > .hero > div:first-child'))anchor.classList.add('christmas-logo-anchor');
  roots.forEach(snow);
})();
