/* Terms composition: reuse the wallet's actual tariff nodes, not new tariff fixtures. */
(function(){
  'use strict';
  function install(){
    const root=document.getElementById('v-terms');
    const card=document.getElementById('v-card-tariffs');
    if(!root||!card||root.dataset.termsAccordion)return;
    const wrap=root.querySelector('.wrap'), dep=root.querySelector('.tp-dep'), wd=root.querySelector('.tp-wd');
    const cardWrap=card.querySelector('.wrap');
    if(!wrap||!dep||!wd||!cardWrap)return;
    root.dataset.termsAccordion='1';
    const style=document.createElement('style');
    style.textContent=
      '#v-terms .terms-accordion{margin:0 0 12px;overflow:hidden}'+
      '#v-terms .terms-accordion>summary{list-style:none;cursor:pointer}'+
      '#v-terms .terms-accordion>summary::-webkit-details-marker{display:none}'+
      '#v-terms .terms-accordion>summary .rt{flex:1;min-width:0}'+
      '#v-terms .terms-accordion>summary .method-chevron{margin-left:auto;transform:rotate(90deg);transition:transform .15s ease}'+
      '#v-terms .terms-accordion[open]>summary .method-chevron{transform:rotate(-90deg)}'+
      '#v-terms .terms-accordion>summary:focus-visible{outline:2px solid var(--brand-600,var(--n850));outline-offset:-3px}'+
      '#v-terms .terms-body{padding:0;min-width:0;box-shadow:var(--ds-row-divider)}'+
      '#v-terms .terms-body>.gt{margin:0;padding:var(--ds-row-pad-block) var(--ds-row-pad-inline);box-shadow:var(--ds-row-divider)}'+
      '#v-terms .terms-body>.tbl,#v-terms .terms-body>.box{margin:0;border-radius:0;box-shadow:none}'+
      '#v-terms .terms-body>.tbl:first-of-type>.rl:first-child,#v-terms .terms-body>.box.terms-guide-box>.row:first-child{box-shadow:var(--ds-row-divider)}'+
      '#v-terms .terms-body>.note{margin:0;padding:var(--ds-row-pad-block) var(--ds-row-pad-inline)}'+
      '#v-terms .terms-body>.seg{margin:12px var(--ds-row-pad-inline)}'+
      '#v-terms .terms-body>.tf-sub{padding-inline:var(--ds-row-pad-inline)}'+
      '#v-terms .terms-accordion>summary>.ri{flex:0 0 var(--ds-icon-frame-size);width:var(--ds-icon-frame-size);height:var(--ds-icon-frame-size);min-width:var(--ds-icon-frame-size)}'+
      '#v-terms .terms-rub-icon{font:var(--ds-type-row);font-size:var(--ds-icon-art-size);color:var(--n850)}'+
      '#v-terms .terms-coin-cap{display:none!important}'+
      '#v-terms .terms-guide-trigger{width:100%;background:transparent;border:0;color:inherit;font:inherit;text-align:left;cursor:pointer}'+
      '#v-terms .terms-guide-sheet{max-height:85%;overflow-y:auto}'+
      '#v-terms .terms-guide-sheet .box{margin:0 0 16px}'+
      '#v-terms [hidden]{display:none!important}';
    document.head.append(style);
    const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n;};
    const methodRow=document.querySelector('#v-topup .method-option');
    const chev=()=>methodRow.querySelector('.method-chevron').cloneNode(true);
    function methodIcon(key,fallback){
      const selector=key==='sbp'?'[data-go="dep-sbp"]':key==='transfer'?'[data-go="my-qr"]':key.endsWith('USDT')?'[data-go="dep-usdt-tron"]':key.endsWith('USDC')?'[data-go="dep-usdc-polygon"]':null;
      if(selector){
        const original=document.querySelector('#v-topup .method-option'+selector+' .ri');
        if(original){
          const icon=original.cloneNode(true);
          icon.classList.add('ds-icon-frame');
          const art=icon.querySelector('.cn');
          if(art){
            art.classList.add('ds-icon-frame');
            if(key==='sbp')art.replaceChildren(el('span','terms-rub-icon','₽'));
          }
          return icon;
        }
      }
      return fallback?.cloneNode(true);
    }
    function accordion(parent,key,title,icon,way){
      const d=el('details','box terms-accordion');d.dataset.termsMethod=key;
      if(way)d.dataset.way=way;
      const summary=el('summary','row');const art=methodIcon(key,icon);if(art)summary.append(art);
      summary.append(el('div','rt',title),chev());
      const body=el('div','terms-body');d.append(summary,body);parent.append(d);
      return {d,body};
    }
    const guideDim=el('div','dim terms-guide-dim');
    const guideSheet=el('div','sheet c-sheet terms-guide-sheet');
    guideDim.hidden=guideSheet.hidden=true;
    guideSheet.setAttribute('role','dialog');guideSheet.setAttribute('aria-modal','true');
    const guideTitle=el('div','sh2');guideTitle.id='terms-guide-title';
    guideSheet.setAttribute('aria-labelledby',guideTitle.id);
    const guideBody=el('div','terms-guide-content');
    const close=el('button','btn','Понятно');close.type='button';
    guideSheet.append(el('div','grab'),guideTitle,guideBody,close);
    root.append(guideDim,guideSheet);
    let previous=null;
    function closeGuide(){
      guideSheet.hidden=guideDim.hidden=true;
      if(previous&&previous.isConnected)previous.focus({preventScroll:true});
      previous=null;
    }
    guideDim.addEventListener('click',closeGuide);close.addEventListener('click',closeGuide);
    const sheetObserver=new MutationObserver(()=>{if(guideSheet.hidden&&previous)closeGuide();});
    sheetObserver.observe(guideSheet,{attributes:true,attributeFilter:['hidden']});
    document.addEventListener('keydown',ev=>{
      if(guideSheet.hidden)return;
      if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();closeGuide();}
      if(ev.key==='Tab'){ev.preventDefault();close.focus();}
    },true);
    function networkRows(table){
      if(table.hidden)return [];
      return [...table.querySelectorAll('.rl:not(.sk) > span')].map(label=>({
        name:(label.firstChild?.textContent||'').trim(),
        confirmations:label.querySelector('i')?.textContent||''
      })).filter(n=>n.name&&n.confirmations);
    }
    function networkStatus(table){
      if(table.hidden)return '—';
      if(table.querySelector('.rl.sk'))return 'Загрузка…';
      if(table.textContent.includes('Не удалось загрузить'))return 'Недоступны';
      return table.dataset.done?'—':'Загрузка…';
    }
    function depositConfirmations(table,container){
      const rows=networkRows(table);
      container.replaceChildren();
      if(!rows.length){
        const row=el('div','rl');
        row.append(el('span','','Подтверждения сети'),el('b','',networkStatus(table)));
        container.append(row);return;
      }
      rows.forEach(n=>{
        const row=el('div','rl');
        row.append(el('span','',n.name),el('b','',n.confirmations));
        container.append(row);
      });
    }
    function guide(parent,key,title,source,note,networkTable){
      if(!source)return;
      const box=el('div','box terms-guide-box');
      const button=el('button','row terms-guide-trigger');button.type='button';button.dataset.termsGuide=key;
      button.setAttribute('aria-haspopup','dialog');
      const arrow=chev();
      button.append(el('div','rt',title),arrow);box.append(button);parent.append(box);
      button.addEventListener('click',()=>{
        previous=button;guideTitle.textContent=title;
        const copy=source.cloneNode(true);copy.removeAttribute('hidden');copy.removeAttribute('data-way');
        guideBody.replaceChildren(copy);
        if(networkTable){
          guideBody.append(el('div','gt','Подтверждения сети'));
          const confirmations=el('div','tbl');
          confirmations.dataset.termsConfirmations=networkTable.dataset.coin;
          depositConfirmations(networkTable,confirmations);
          guideBody.append(confirmations);
        }
        if(note){const n=note.cloneNode(true);n.removeAttribute('id');n.removeAttribute('hidden');n.removeAttribute('data-way');guideBody.append(n);}
        if(typeof sheetOpen==='function')sheetOpen(guideDim,guideSheet);else guideDim.hidden=guideSheet.hidden=false;
        close.focus({preventScroll:true});
      });
      return box;
    }
    // Keep the same live SBP table and its dynamic IDs.
    const sbpCap=dep.querySelector('.st-cap[data-way="dep-sbpboth"]');
    const sbpTable=dep.querySelector('.tbl[data-way="dep-sbp"]');
    // The canonical preview /networks response has SBP limits but no rate.
    // Reuse its existing local /sbp/quote fixture; never call a real provider
    // or hard-code a second rate. The native painter retains the DS .tbl/.rl
    // compatibility markup and updates the same dynamic row/IDs.
    if(sbpTable&&typeof termsSbp==='function'&&window.altPreview){
      const paintSbp=termsSbp;
      let pendingRate=null;
      termsSbp=function(){
        paintSbp();
        const cfg=typeof waysKnown==='function'&&waysKnown()?.sbp;
        if(!cfg?.enabled||cfg.rate||pendingRate)return;
        const requestedAt=new Date().toISOString();
        pendingRate=api('/sbp/quote',{},true).then(q=>{
          if(!q||!Number.isFinite(Number(q.rate))||Number(q.rate)<=0)throw Error('No SBP rate');
          const current=waysKnown()?.sbp;
          if(!current?.enabled||current.rate)return;
          current.rate=q.rate;
          current.rate_service=q.rate_service??false;
          current.rate_at=q.rate_at||requestedAt;
          paintSbp();
        }).catch(()=>{
          const row=document.getElementById('tf-sbp-rate');
          if(!row)return;
          row.classList.remove('sk');
          row.replaceChildren(el('span','','Курс'),el('b','','Недоступен'));
        }).finally(()=>{pendingRate=null;});
      };
    }
    const sbpGuide=dep.querySelector('.box[data-way="dep-sbp"]');
    const sbpNote=dep.querySelector('.note[data-way="dep-sbp"]');
    const depGuide=dep.querySelector('.box[data-way="dep-crypto"]');
    const depNote=dep.querySelector('.note[data-way="dep-crypto"]');
    const wdGuide=wd.querySelector('.box[data-way="out-any"]');
    const wdNote=wd.querySelector('.note[data-way="out-crypto"]');
    const depCommon=dep.querySelector('.tbl[data-way="dep-nosbponly"]');
    const wdCommon=wd.querySelector('.tbl[data-way="out-any"]');
    const depCoins=[...dep.querySelectorAll('.tnet')],wdCoins=[...wd.querySelectorAll('.tnet')];
    // The existing renderer relies on each network table's preceding .tcap.
    // Move those pairs together and retain their exact network attributes.
    const mirrors=[];
    function copyShared(table,coin,kind){
      if(!table)return null;
      const copy=table.cloneNode(true);
      copy.removeAttribute('data-way');copy.removeAttribute('hidden');
      copy.querySelectorAll('[id]').forEach(n=>{
        const source=document.getElementById(n.id);n.removeAttribute('id');
        if(kind==='dep'&&source?.id==='tf-rate-dep'){
          const rate=n.closest('.rl');
          n.parentElement.textContent='Курс зачисления (1 : 1)';
          rate.querySelector('b').textContent='1 '+coin+' = 1 $';
        }else if(source)mirrors.push({source,target:n,coin,kind});
      });
      if(kind==='wd')copy.querySelector('[data-way="out-transfer"]')?.remove();
      if(kind==='dep'){
        const rate=[...copy.children].find(row=>row.querySelector('span')?.textContent==='Курс зачисления (1 : 1)');
        const networkFee=[...copy.children].find(row=>row.querySelector('i')?.textContent==='её берёт сеть, а не мы');
        if(networkFee)networkFee.querySelector('i').remove();
        if(rate&&networkFee)copy.insertBefore(networkFee,rate);
        const min=el('div','rl');
        min.append(el('span','','Минимальная сумма'),el('b','','1 '+coin));
        copy.append(min);
      }
      return copy;
    }
    function syncMirrors(){
      mirrors.forEach(({source,target,coin,kind})=>{
        const value=source.textContent;
        if(target.textContent!==value)target.textContent=value;
      });
    }
    if(sbpTable){
      const a=accordion(dep,'sbp','СБП · рубли из банка',sbpCap?.querySelector('.cn'),'dep-sbp');
      a.body.append(sbpTable);guide(a.body,'sbp','Как проходит пополнение',sbpGuide,sbpNote);
    }
    for(const [pane,coins,common,kind,source,note] of [[dep,depCoins,depCommon,'dep',depGuide,depNote],[wd,wdCoins,wdCommon,'wd',wdGuide,wdNote]]){
      for(const table of coins){
        const coin=table.dataset.coin,cap=table.previousElementSibling;
        const a=accordion(pane,kind+'-'+coin,coin,cap?.querySelector('.cn'),(kind==='dep'?'dep':'out')+'-'+coin);
        const shared=copyShared(common,coin,kind);
        if(shared)a.body.append(shared);
        if(kind==='dep'&&shared){
          const networkRow=el('div','rl'),value=el('b','','Загрузка…');
          networkRow.append(el('span','','Доступные сети'),value);
          shared.append(networkRow);
          // Retain the native network renderer and its preceding cap.
          table.style.display='none';
          table.setAttribute('aria-hidden','true');
          const syncNetworks=()=>{
            const rows=networkRows(table);
            value.textContent=rows.length?rows.map(n=>n.name).join(', '):networkStatus(table);
            const confirmations=guideBody.querySelector('[data-terms-confirmations="'+coin+'"]');
            if(confirmations&&!guideSheet.hidden)depositConfirmations(table,confirmations);
          };
          new MutationObserver(syncNetworks).observe(table,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','data-done']});
          syncNetworks();
        }else{
          a.body.append(el('div','gt','Сети: комиссия и минимум'));
        }
        if(cap){cap.classList.add('terms-coin-cap');a.body.append(cap);}
        a.body.append(table);
        guide(a.body,kind+'-'+coin,kind==='dep'?'Как проходит пополнение':'Как проходит вывод',source,note,kind==='dep'?table:null);
      }
    }
    if(wdCommon){
      const transfer=wdCommon.querySelector('[data-way="out-transfer"]');
      if(transfer){
        const a=accordion(wd,'transfer','ALT.VU',null,'out-transfer');
        const box=el('div','tbl');box.append(transfer);a.body.append(box);
        guide(a.body,'transfer','Как проходит вывод',wdGuide,null);
      }
    }
    // Keep fee sources in DOM so original asynchronous painters still update them.
    // They are not displayed alongside the new accordion composition.
    [depCommon,wdCommon].forEach(n=>{if(n){n.style.display='none';n.setAttribute('aria-hidden','true');}});
    [sbpCap,sbpGuide,sbpNote,depGuide,depNote,wdGuide,wdNote].forEach(n=>{if(n)n.remove();});
    for(const pane of [dep,wd]){
      [...pane.children].filter(n=>n.matches('.gt,.st-cap')).forEach(n=>n.remove());
    }
    // Card accordion uses the existing live card-tariff markup (one set of IDs).
    // Keep the separate card route intact by restoring its nodes when leaving terms.
    const cardLink=[...wrap.children].find(n=>n.querySelector('[data-go="card-tariffs"]'));
    const cardAcc=accordion(wrap,'card','Карта',cardLink?.querySelector('.ri'));
    if(cardLink)cardLink.remove();
    const cardNodes=[...cardWrap.children];
    const backLink=cardNodes.find(n=>n.querySelector('[data-act="tariffs"]'));
    const backHeading=backLink?.previousElementSibling;
    const restrictionsHeading=cardNodes.find(n=>n.matches('.gt')&&n.textContent.trim()==='Где карта не работает');
    const restrictions=restrictionsHeading?.nextElementSibling;
    const restrictionTrigger=guide(cardAcc.body,'card-restrictions','Где карта не работает',restrictions,null);
    const moving=cardNodes.filter(n=>n!==backLink&&n!==backHeading&&n!==restrictionsHeading&&n!==restrictions);
    const anchors=moving.map(n=>{const a=document.createComment('terms-card');n.before(a);return a;});
    function restoreCard(){moving.forEach((n,i)=>anchors[i].after(n));}
    function mountCard(){
      if(!root.classList.contains('on')||!cardAcc.d.open)return;
      moving.forEach(n=>cardAcc.body.append(n));
      if(restrictionTrigger){
        const note=moving.find(n=>n.matches('.note'));
        cardAcc.body.insertBefore(restrictionTrigger,note||null);
      }
      if(typeof tariffFee==='function')tariffFee();
      if(typeof lmLoad==='function')lmLoad(null).then(syncCard).catch(()=>{});
      syncCard();
    }
    function syncCard(){
      if(!cardAcc.body.contains(moving[0]))return;
      if(typeof tfSeg!=='undefined')cardAcc.body.querySelectorAll('.pl-cash').forEach(n=>n.hidden=tfSeg!=='plastic');
    }
    cardAcc.d.addEventListener('toggle',()=>{if(cardAcc.d.open)mountCard();else restoreCard();});
    cardAcc.body.addEventListener('click',()=>queueMicrotask(syncCard));
    // Reuse the existing limit sheet in the current view rather than navigating.
    if(typeof lmSheet==='function'){
      const original=lmSheet;
      lmSheet=function(id){
        const r=original(id);
        if(id&&root.classList.contains('on')){
          const dim=document.getElementById('lm-dim'),sh=document.getElementById(id);
          if(dim&&sh)root.append(dim,sh);
        }
        return r;
      };
    }
    new MutationObserver(()=>{
      if(!root.classList.contains('on')){
        closeGuide();restoreCard();cardAcc.d.open=false;
        if(typeof lmSheet==='function')lmSheet(null);
      }
    }).observe(root,{attributes:true,attributeFilter:['class']});
    const feeObserver=new MutationObserver(syncMirrors);
    [depCommon,wdCommon].forEach(n=>{if(n)feeObserver.observe(n,{subtree:true,childList:true,characterData:true});});
    syncMirrors();
    if(typeof wayMarks==='function')wayMarks();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});
  else install();
})();
