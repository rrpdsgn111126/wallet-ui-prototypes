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
      '#v-terms .terms-accordion>summary .rt{flex:1;min-width:0;font-weight:600}'+
      '#v-terms .terms-accordion>summary .method-chevron{margin-left:auto;transform:rotate(90deg);transition:transform .15s ease}'+
      '#v-terms .terms-accordion[open]>summary .method-chevron{transform:rotate(-90deg)}'+
      '#v-terms .terms-accordion>summary:focus-visible{outline:2px solid var(--brand-600,var(--n850));outline-offset:-3px}'+
      '#v-terms .terms-body{padding:0;min-width:0;box-shadow:var(--ds-row-divider)}'+
      '#v-terms .terms-body>.gt{margin:0;padding:var(--ds-row-pad-block) var(--ds-row-pad-inline);box-shadow:var(--ds-row-divider)}'+
      '#v-terms .terms-body>.tbl,#v-terms .terms-body>.box{margin:0;border-radius:0;box-shadow:none}'+
      '#v-terms .tbl>.rl>b,#v-terms .tbl>.rl>b span,#v-terms .box>.row>.rv,#v-terms .box>.row>.rv span{color:var(--ds-sem-text-secondary)}'+
      '#v-terms .terms-body>.tbl:first-of-type>.rl:first-child{box-shadow:var(--ds-row-divider)}'+
      '#v-terms .terms-body>.note{margin:0;padding:var(--ds-row-pad-block) var(--ds-row-pad-inline)}'+
      '#v-terms .terms-body>.seg{margin:12px var(--ds-row-pad-inline)}'+
      '#v-terms .terms-body>.tf-sub{padding-inline:var(--ds-row-pad-inline)}'+
      '#v-terms .terms-accordion>summary>.ri{flex:0 0 var(--ds-icon-frame-size);width:var(--ds-icon-frame-size);height:var(--ds-icon-frame-size);min-width:var(--ds-icon-frame-size)}'+
      '#v-terms .seg.tseg>[data-tseg]{flex:1 1 auto;min-width:0;padding-inline:3px}'+
      '#v-terms :is(.tp-card,.tp-qr).terms-body{box-shadow:none}'+
      '#v-terms .tp-card>#tf-seg{margin:0 0 12px}'+
      '#v-terms .tp-card>#tf-seg .ptab{min-width:0;border:0;background:transparent;cursor:pointer;padding:0 4px;white-space:normal;text-align:center}'+
      '#v-terms .tp-card>#tf-sub{margin:0 0 12px;padding:0}'+
      '#v-terms :is(.tp-card,.tp-qr)>.tbl,#v-terms :is(.tp-card,.tp-qr)>.box{border-radius:20px;margin-bottom:12px}'+
      '#v-terms :is(.tp-card,.tp-qr)>.gt{box-shadow:none}'+
      '#v-terms :is(.tp-card,.tp-qr)>.tbl:first-of-type>.rl:first-child{box-shadow:none}'+
      '#v-terms .ptab svg{width:20px;height:20px;flex:none}'+
      '#v-terms .terms-usage-link{display:flex;justify-content:center;margin:0 auto 16px;padding:8px 4px;border:0;background:none;cursor:pointer;font:var(--ds-text-body-m)}'+
      '#v-terms .terms-limit-link{padding:0;margin-top:4px;border:0;background:none;cursor:pointer;font:var(--ds-text-body-m);text-align:left;white-space:normal}'+
      '#v-terms #lm-row,#v-terms #lm-op-i{display:none!important}'+
      '#v-terms .terms-limit-link{display:flex;align-items:center;gap:4px;width:max-content;max-width:100%}'+
      '#v-terms .terms-limit-link svg{width:16px;height:16px;flex:none}'+
      '#v-terms .tp-card>#tf-seg .ptab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;flex:1 1 0;box-sizing:border-box;height:64px;min-height:64px}'+
      '#v-terms .tp-card>#tf-seg .ptab span{min-width:0;max-width:100%;overflow-wrap:anywhere;font:var(--ds-text-link-s)}'+
      '#v-terms .terms-usage-content>.gt{margin:0 0 8px;padding-inline:var(--ds-row-pad-inline)}'+
      '#v-terms .terms-restricted-icon{position:relative}'+
      '#v-terms .terms-restricted-cross{position:absolute;right:-2px;bottom:-2px;width:13px;height:13px;border-radius:50%;display:grid;place-items:center;background:var(--n100);color:var(--ds-sem-text-primary);font-size:12px;line-height:1}'+
      '#v-terms .terms-coin-cap{display:none!important}'+
      '#v-terms .terms-body>.terms-usage-link{margin:0 auto;padding:12px 4px}'+
      '#v-terms .terms-accordion .terms-body>.terms-usage-link{padding-block:12px 28px}'+
      ':is(#v-topup,#v-withdraw) .sheet .lnk[data-act="tariffs"]{display:flex;width:max-content;max-width:100%;justify-content:center;margin:0 auto;padding:12px 4px}'+
      ':is(#v-topup,#v-withdraw) .sheet .lnk[data-act="tariffs"],#v-terms .lnk.terms-usage-link,#v-terms .lnk.terms-limit-link,#v-terms .lnk.terms-limit-link>span{font:var(--ds-text-body-m-strong);color:var(--brand-600)}'+
      '#v-terms .terms-guide-sheet{max-height:85%;overflow-y:auto}'+
      '#v-terms .terms-guide-heading{display:flex;align-items:center;gap:12px;margin-bottom:14px}'+
      '#v-terms .terms-guide-heading .sh2{margin:0}'+
      '#v-terms .terms-guide-back{border:0;padding:0;cursor:pointer}'+
      '#v-terms .terms-country-mode .terms-guide-heading,#v-terms .terms-country-mode .grab{flex-shrink:0}'+
      '#v-terms .terms-guide-sheet.terms-country-mode{height:auto;display:flex;flex-direction:column;box-sizing:border-box;overflow:hidden}'+
      '#v-terms .terms-country-mode .terms-guide-content{flex:0 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain}'+
      '#v-terms .terms-country-paragraph{font:var(--ds-text-body-m);color:var(--ds-sem-text-primary);margin:0;overflow-wrap:normal}'+
      '#v-terms .terms-country-item{display:inline-block;max-width:100%}'+
      '#v-terms .terms-country-flag{display:inline-block;width:16px;height:16px;border-radius:50%;object-fit:cover;vertical-align:-2px;margin-right:4px;box-shadow:0 0 0 1px var(--n100)}'+
      '#v-terms .terms-guide-sheet .box{margin:0 0 16px}'+

      '#v-terms .terms-skeleton-loading :is(summary .ri,summary .rt,.tbl>.rl>span,.tbl>.rl>b,.gt){position:relative;color:transparent!important}'+
      '#v-terms .terms-skeleton-loading :is(summary .ri,summary .rt,.tbl>.rl>span,.tbl>.rl>b,.gt)>*{visibility:hidden!important}'+
      '#v-terms .terms-skeleton-loading :where(summary .ri,summary .rt,.tbl>.rl>span,.tbl>.rl>b,.gt)::after{content:"";position:absolute;left:0;top:50%;transform:translateY(-50%);height:14px;width:min(112px,85%);border-radius:999px;background:linear-gradient(100deg,var(--n100,#e9ecf0) 12%,var(--n50,#f6f7f8) 36%,var(--n100,#e9ecf0) 65%);background-size:240% 100%;animation:method-skeleton-wave 1.5s ease-in-out infinite}'+
      '#v-terms .terms-skeleton-loading summary .ri::after{inset:0;width:100%;height:100%;transform:none;border-radius:50%}'+
      '#v-terms .terms-skeleton-loading .tbl>.rl>b::after{left:auto;right:0;width:min(100px,100%)}'+
      '#v-terms .terms-skeleton-loading .gt::after{left:var(--ds-row-pad-inline);height:11px;width:75px}'+
      '#v-terms .terms-skeleton-loading :is(.method-chevron,.terms-usage-link,.terms-limit-link){visibility:hidden!important}'+
      '@media(prefers-reduced-motion:reduce){#v-terms .terms-skeleton-loading :where(summary .ri,summary .rt,.tbl>.rl>span,.tbl>.rl>b,.gt)::after{animation:none;background-position:50% 50%}}'+
      '#v-terms [hidden]{display:none!important}';
    document.head.append(style);
    // Only remove the summary note in the method selection sheets.
    for(const id of ['v-topup','v-withdraw']){
      document.querySelector('#'+id+' .sheet .note')?.remove();
    }
    const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n;};
    const methodRow=document.querySelector('#v-topup .method-option');
    const chev=()=>methodRow.querySelector('.method-chevron').cloneNode(true);
    function methodIcon(key,fallback){
      const selector=key==='sbp'?'[data-go="dep-sbp"]':(key==='transfer'||key==='dep-transfer')?'[data-go="my-qr"]':key.endsWith('USDT')?'[data-go="dep-usdt-tron"]':key.endsWith('USDC')?'[data-go="dep-usdc-polygon"]':null;
      if(selector){
        const original=document.querySelector('#v-topup .method-option'+selector+' .ri');
        if(original){
          const icon=original.cloneNode(true);
          icon.classList.add('ds-icon-frame');
          const art=icon.querySelector('.cn');
          if(art){
            art.classList.add('ds-icon-frame');
            // Preserve the same SBP artwork as the live deposit selector.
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
    const guideHeading=el('div','terms-guide-heading');
    const guideBack=el('button','back terms-guide-back');guideBack.type='button';guideBack.hidden=true;guideBack.setAttribute('aria-label','Назад');
    const backArt=root.querySelector('.head .back svg')?.cloneNode(true);
    if(backArt){backArt.setAttribute('aria-hidden','true');guideBack.append(backArt);}else guideBack.textContent='←';
    guideHeading.append(guideBack,guideTitle);
    guideSheet.append(el('div','grab'),guideHeading,guideBody,close);
    root.append(guideDim,guideSheet);
    let previous=null,countryState=null;
    function resetCountryState(){
      countryState=null;guideBack.hidden=true;close.hidden=false;
      guideSheet.classList.remove('terms-country-mode');guideSheet.style.height='';
    }
    function backFromCountries(){
      if(!countryState)return;
      const state=countryState;resetCountryState();
      guideTitle.textContent=state.title;guideBody.replaceChildren(...state.children);
      guideSheet.scrollTop=state.scroll;
      guideBody.querySelector('[data-terms-countries]')?.focus({preventScroll:true});
    }
    guideBack.addEventListener('click',backFromCountries);
    function closeGuide(){
      resetCountryState();
      guideSheet.hidden=guideDim.hidden=true;
      if(previous&&previous.isConnected)previous.focus({preventScroll:true});
      previous=null;
    }
    guideDim.addEventListener('click',()=>countryState?backFromCountries():closeGuide());close.addEventListener('click',closeGuide);
    const sheetObserver=new MutationObserver(()=>{if(guideSheet.hidden&&previous)closeGuide();});
    sheetObserver.observe(guideSheet,{attributes:true,attributeFilter:['hidden']});
    document.addEventListener('keydown',ev=>{
      if(guideSheet.hidden)return;
      if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();if(countryState)backFromCountries();else closeGuide();}
      if(ev.key==='Tab'){
        const focusable=[...guideSheet.querySelectorAll('button:not([disabled]),[tabindex="0"]')].filter(n=>n.getClientRects().length);
        if(focusable.length){const i=focusable.indexOf(document.activeElement);ev.preventDefault();focusable[(i+(ev.shiftKey?-1:1)+focusable.length)%focusable.length].focus();}
      }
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
    const linkArrow=document.querySelector('#v-topup .sheet .lnk[data-act="tariffs"] svg');
    function guide(parent,key,title,source,note){
      if(!source)return;
      const button=el('button','lnk terms-usage-link terms-guide-trigger',title);button.type='button';button.dataset.termsGuide=key;
      button.setAttribute('aria-haspopup','dialog');
      if(linkArrow)button.append(linkArrow.cloneNode(true));
      parent.append(button);
      button.addEventListener('click',()=>{
        resetCountryState();previous=button;guideTitle.textContent=title;
        const copy=source.cloneNode(true);copy.removeAttribute('hidden');copy.removeAttribute('data-way');
        guideBody.replaceChildren(copy);
        if(note){const n=note.cloneNode(true);n.removeAttribute('id');n.removeAttribute('hidden');n.removeAttribute('data-way');guideBody.append(n);}
        if(typeof sheetOpen==='function')sheetOpen(guideDim,guideSheet);else guideDim.hidden=guideSheet.hidden=false;
        close.focus({preventScroll:true});
      });
      return button;
    }
    // Keep the same live SBP table and its dynamic IDs.
    const sbpCap=dep.querySelector('.st-cap[data-way="dep-sbpboth"]');
    const sbpTable=dep.querySelector('.tbl[data-way="dep-sbp"]');
    const sbpLimit=sbpTable?.querySelector('#tf-sbp-once');
    function formatSbpLimit(){
      const rate=sbpTable?.querySelector('#tf-sbp-rate b');
      if(rate&&/\bRUB\b/.test(rate.textContent))rate.textContent=rate.textContent.replace(/\bRUB\b/g,'₽');
      const caption=sbpTable?.querySelector('#tf-sbp-rate i');
      if(caption){
        const stamp=waysKnown()?.sbp?.rate_at||new Date().toISOString();
        caption.textContent='фиксируется на 15 минут ('+hhmm(stamp)+')';
      }
      if(!sbpLimit)return;
      const label=sbpLimit.closest('.rl')?.querySelector(':scope > span');
      if(label)label.textContent='Лимит на операцию';
      const value=sbpLimit.textContent.replace(/\s*[–—]\s*/g,'—').replace(/\s*RUB$/,' ₽');
      if(value!==sbpLimit.textContent)sbpLimit.textContent=value;
    }
    formatSbpLimit();
    // The canonical preview /networks response has SBP limits but no rate.
    // Reuse its existing local /sbp/quote fixture; never call a real provider
    // or hard-code a second rate. The native painter retains the DS .tbl/.rl
    // compatibility markup and updates the same dynamic row/IDs.
    let pendingRate=null;
    if(sbpTable&&typeof termsSbp==='function'&&window.altPreview){
      const paintSbp=termsSbp;
      termsSbp=function(){
        paintSbp();
        formatSbpLimit();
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
          formatSbpLimit();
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
    // Approved compact deposit instructions: reuse native row and icon slots.
    function compactGuide(box,items){
      if(!box)return;
      box.replaceChildren(...items.map(([original,label])=>{
        const row=original.cloneNode(true);
        row.querySelector('.rt').textContent=label;
        return row;
      }));
    }
    const sbpSteps=[...sbpGuide.querySelectorAll(':scope > .row')];
    const cryptoSteps=[...depGuide.querySelectorAll(':scope > .row')];
    const wdSteps=[...wdGuide.querySelectorAll(':scope > .row')];
    const walletStep=wdSteps[2];
    compactGuide(sbpGuide,[
      [sbpSteps[0],"Выберите банк, где у вас счёт в рублях"],
      [sbpSteps[1],"Оплатите в приложении банка"],
      [sbpSteps[2],"Получите доллары на счёт"]
    ]);
    compactGuide(depGuide,[
      [cryptoSteps[1],"Выберите монету и сеть в alt.vu"],
      [sbpSteps[1],"Отправьте перевод по полученным реквизитам"],
      [walletStep,"Комиссию сети платит отправитель"],
      [sbpSteps[2],"Получите доллары на счёт"]
    ]);
    // The wallet icon is reused from the withdrawal instruction; its
    // visibility flag belongs to that source, not to the deposit step.
    depGuide.querySelectorAll(':scope > .row').forEach(row=>{
      row.removeAttribute('data-way');row.removeAttribute('hidden');
    });
    compactGuide(wdGuide,[
      [cryptoSteps[1],"Выберите монету и сеть"],
      [walletStep,"Укажите адрес кошелька и сумму вывода"],
      [walletStep,"Комиссия сети списывается сверх суммы перевода"],
      [wdSteps[0],"Подтвердите вывод ПИН-кодом"]
    ]);
    wdGuide.querySelectorAll(':scope > .row').forEach(row=>{
      row.removeAttribute('data-way');row.removeAttribute('hidden');
    });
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
      if(kind==='wd'){
        copy.querySelector('[data-way="out-transfer"]')?.remove();
        const rows=[...copy.querySelectorAll(':scope > .rl')];
        const fee=rows.find(row=>row.querySelector('span')?.textContent.startsWith('Комиссия сети'));
        const rate=rows.find(row=>row.querySelector('span')?.textContent.startsWith('Курс'));
        if(fee){
          fee.querySelector('span').textContent='Комиссия сети';
          fee.querySelector('b').textContent='Загрузка…';
          fee.dataset.termsWithdrawalFee='1';
        }
        if(rate){
          rate.querySelector('span').textContent='Курс (1 : 1)';
          rate.querySelector('b').textContent='1 $ = 1 '+coin;
        }
        const min=el('div','rl');
        min.append(el('span','','Минимальная сумма вывода'),el('b','','Загрузка…'));
        min.dataset.termsWithdrawalMin='1';copy.append(min);
      }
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
      const a=accordion(dep,'sbp','СБП',sbpCap?.querySelector('.cn'),'dep-sbp');
      sbpTable.append(tariffRow('Время пополнения','Моментально'));
      a.body.append(sbpTable);guide(a.body,'sbp','Как пополнить',sbpGuide,null);
    }
    for(const [pane,coins,common,kind,source,note] of [[dep,depCoins,depCommon,'dep',depGuide,depNote],[wd,wdCoins,wdCommon,'wd',wdGuide,wdNote]]){
      for(const table of coins){
        const coin=table.dataset.coin,cap=table.previousElementSibling;
        const a=accordion(pane,kind+'-'+coin,coin,cap?.querySelector('.cn'),(kind==='dep'?'dep':'out')+'-'+coin);
        const shared=copyShared(common,coin,kind);
        if(shared)a.body.append(shared);
        if(shared){
          const networkRow=el('div','rl'),value=el('b','','Загрузка…');
          networkRow.append(el('span','','Доступные сети'),value);
          shared.append(networkRow);
          if(kind==='dep')shared.append(tariffRow('Время пополнения','1–3 минуты после подтверждения сети'));
          else shared.append(tariffRow('Время вывода','Отправка в сеть за 5 минут. Зачисление зависит от сети'));
          // Retain the native network renderer and its preceding cap.
          table.style.display='none';
          table.setAttribute('aria-hidden','true');
          const syncNetworks=()=>{
            const rows=networkRows(table);
            value.textContent=rows.length?rows.map(n=>n.name).join(', '):networkStatus(table);
            if(kind==='wd'){
              const sourceRows=[...table.querySelectorAll('.rl:not(.sk)')].filter(r=>r.querySelector('span i'));
              const fees=[...new Set(sourceRows.map(r=>r.querySelector('b')?.textContent.trim()).filter(Boolean))];
              const mins=[...new Set(sourceRows.map(r=>r.querySelector('span i')?.textContent.replace(/^мин\. вывод\s*/, '').trim()).filter(Boolean))];
              const unified=(values,format)=>values.length===1?format(values[0]):values.length>1?'Зависит от сети':networkStatus(table);
              const fee=shared.querySelector('[data-terms-withdrawal-fee] b');
              const min=shared.querySelector('[data-terms-withdrawal-min] b');
              if(fee)fee.textContent=unified(fees,x=>x.replace(/([,.]00)(?=\s|$)/,''));
              if(min)min.textContent=unified(mins,x=>x.replace(/[,.]00$/,'')+' '+coin);
            }
          };
          new MutationObserver(syncNetworks).observe(table,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','data-done']});
          syncNetworks();
        }
        if(cap){cap.classList.add('terms-coin-cap');a.body.append(cap);}
        a.body.append(table);
        guide(a.body,kind+'-'+coin,kind==='dep'?'Как пополнить':'Как вывести',source,null);
      }
    }
    // ALT.VU transfers also need their own timing information after removing the menu notes.
    if(depCommon){
      const a=accordion(dep,'dep-transfer','ALT.VU',null,'dep-transfer');
      const box=el('div','tbl');
      const fee=el('div','rl'),value=el('b','','0 %');
      fee.append(el('span','','Комиссия'),value);
      const timing=el('div','rl');timing.append(el('span','','Время пополнения'),el('b','','Моментально'));
      box.append(fee,timing);a.body.append(box);
      const source=depCommon.querySelector('#tf-fee-dep');
      if(source)mirrors.push({source,target:value,kind:'dep'});
    }
    if(wdCommon){
      const transfer=wdCommon.querySelector('[data-way="out-transfer"]');
      if(transfer){
        const a=accordion(wd,'transfer','ALT.VU',null,'out-transfer');
        transfer.querySelector('span').textContent='Комиссия';
        const box=el('div','tbl'),timing=el('div','rl');
        timing.append(el('span','','Время вывода'),el('b','','Моментально'));
        box.append(transfer,timing);a.body.append(box);
      }
    }
    // Keep fee sources in DOM so original asynchronous painters still update them.
    // They are not displayed alongside the new accordion composition.
    [depCommon,wdCommon].forEach(n=>{if(n){n.style.display='none';n.setAttribute('aria-hidden','true');}});
    [sbpCap,sbpGuide,sbpNote,depGuide,depNote,wdGuide,wdNote].forEach(n=>{if(n)n.remove();});
    for(const pane of [dep,wd]){
      [...pane.children].filter(n=>n.matches('.gt,.st-cap,.lead')).forEach(n=>n.remove());
    }
    // Third tab reuses the original live card tariff nodes (one set of IDs).
    // Restore them before leaving the tab so the original card route stays intact.
    const cardLink=[...wrap.children].find(n=>n.querySelector('[data-go="card-tariffs"]'));
    if(cardLink)cardLink.remove();
    const cardTab=el('div','','Карта');cardTab.dataset.tseg='2';
    const qrTab=el('div','','QR');qrTab.dataset.tseg='3';
    root.querySelector('.seg.tseg').append(cardTab,qrTab);
    const cardPane=el('div','tpane tp-card terms-body');cardPane.hidden=true;
    const qrPane=el('div','tpane tp-qr terms-body');qrPane.hidden=true;
    wrap.append(cardPane,qrPane);
    const cardNodes=[...cardWrap.children];
    const backLink=cardNodes.find(n=>n.querySelector('[data-act="tariffs"]'));
    const backHeading=backLink?.previousElementSibling;
    const restrictionsHeading=cardNodes.find(n=>n.matches('.gt')&&n.textContent.trim()==='Где карта не работает');
    const restrictions=restrictionsHeading?.nextElementSibling;
    const cardRestrictions=restrictions?.cloneNode(true);
    const countryRow=[...(cardRestrictions?.children||[])].find(n=>n.textContent.includes('Россия, Украина'));
    const cryptoRestriction=[...(cardRestrictions?.children||[])].find(n=>n.textContent.includes('Покупка криптовалюты'));
    function conditionRow(source,text){
      const row=source.cloneNode(true);
      row.removeAttribute('data-way');row.removeAttribute('hidden');
      row.querySelector('.rt').textContent=text;
      return row;
    }
    const balanceCondition=conditionRow(walletStep,'Карты используют общий баланс USD');
    const feeCondition=conditionRow(sbpSteps[1],'Комиссия и курс конвертации доступны в деталях операции');
    const usageSource=el('div','terms-usage-content');
    const usageTable=el('div','box');
    usageTable.append(balanceCondition,feeCondition);
    usageSource.append(usageTable,el('div','gt','Ограничения'),cardRestrictions);
    if(cryptoRestriction)cryptoRestriction.querySelector('.rt').textContent='Запрещена покупка криптовалюты';
    const onlineRestriction=el('div','row');
    // Reuse the icon of the native card's Apple Pay / Google Wallet row.
    const walletIcon=[...document.querySelectorAll('#v-card .row')].find(n=>n.querySelector('.rt')?.textContent.includes('Apple Pay / Google Wallet'))?.querySelector('.ri');
    if(walletIcon)onlineRestriction.append(walletIcon.cloneNode(true));
    if(!walletIcon)onlineRestriction.append(walletStep.querySelector('.ri').cloneNode(true));
    const walletText=el('div','rt','Apple Pay и Google Wallet недоступны');
    onlineRestriction.append(walletText);onlineRestriction.hidden=true;
    const cashRestriction=conditionRow(walletStep,'Снятие наличных в банкоматах недоступно');
    cardRestrictions.append(cashRestriction,onlineRestriction);
    function restrictedIcon(row,paths){
      const frame=row.querySelector('.ri')||el('div','ri');
      if(!frame.parentNode)row.prepend(frame);
      frame.classList.add('terms-restricted-icon');
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','20');svg.setAttribute('height','20');
      svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
      svg.innerHTML=paths;frame.replaceChildren(svg,el('span','terms-restricted-cross','×'));
    }
    restrictedIcon(countryRow,'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>');
    restrictedIcon(cryptoRestriction,'<circle cx="12" cy="12" r="9"/><path d="M9 7h4a2.5 2.5 0 0 1 0 5H9h5a2.5 2.5 0 0 1 0 5H9V7m2-2v2m3-2v2m-3 10v2m3-2v2"/>');
    restrictedIcon(cashRestriction,'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M9 16h6"/>');
    restrictedIcon(onlineRestriction,'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 18h4"/>');
    if(countryRow){
      countryRow.querySelector('.pl-chev')?.remove();
      const arrow=chev();countryRow.append(arrow);
      countryRow.querySelector('.rt').textContent='Недоступно в России, Украине и 13 других странах';
      countryRow.dataset.termsCountries='1';
      delete countryRow.dataset.act;
      countryRow.setAttribute('role','button');countryRow.tabIndex=0;
    }
    /* Square flag artwork from https://github.com/lipis/flag-icons, clipped to circles.
The MIT License (MIT)

Copyright (c) 2013 Panayiotis Lipiridis

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
    */
    const countryFlagSvg={"AF":"<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" id=\"flag-icons-af\" viewBox=\"0 0 512 512\">\n  <g fill-rule=\"evenodd\" stroke-width=\"1pt\">\n    <path fill=\"#000001\" d=\"M0 0h512v512H0z\"/>\n    <path fill=\"#090\" d=\"M341.3 0H512v512H341.3z\"/>\n    <path fill=\"#bf0000\" d=\"M170.7 0h170.6v512H170.7z\"/>\n  </g>\n  <g fill=\"#fff\" fill-rule=\"evenodd\" stroke=\"#bd6b00\" stroke-width=\".5\" transform=\"translate(2.2 86.8)scale(.84611)\">\n    <path d=\"M319.5 225.8h8.3c0 3.2 2 6.6 4.5 8.5h-16c2.5-2.2 3.2-5 3.2-8.5z\"/>\n    <path stroke=\"none\" d=\"m266.7 178.5 4.6 5 57 .2 4.6-5-14.6-.3-7-5h-23l-6.6 5.1z\"/>\n    <path d=\"M290 172.7h19.7c2.6-1.4 3.5-5.9 3.5-8.4 0-7.4-5.3-11-10.5-11.2q-1.4-.1-1.9-1.3c-.5-1.6-.4-2.7-1-2.6-.4 0-.3 1-.7 2.4q-.6 1.3-2 1.6c-6.4.3-10.6 5-10.5 11.1.1 4 .6 6.4 3.4 8.4z\"/>\n    <path stroke=\"none\" d=\"M257.7 242.8H342l-7.5-6.1h-69.4z\"/>\n    <path d=\"m296.4 219.7 1.5 4.6h3.5l-2.8-4.6zm-2 4.6 1 4.6h4l-1.5-4.6zm7 0 2.8 4.6h5.9l-4.6-4.6zm-34.5 10.4c3.1-2.9 5.1-5.3 5.1-8.8h7.6q0 3 1.8 3h7.7v-4.5h-5.6v-24.7c-.2-8.8 10.6-13.8 15-13.8h-26.3v-.8h55.3v.8H301c7.9 0 15.5 7.5 15.6 13.8v7h-1l-.1-6.9c0-6.9-8.7-13.3-15.7-13.1-6 .1-15.4 5.9-15.3 13v2.2l14.3.1-.1 2.5 2.2 1.4 4.5 1.4v3.8l3.2.9v3.7l3.8 1.7v3.8l2.5 1.5-.1 3.9 3.3 2.3h-7.8l4.9 5.5h-7.3l-3.6-5.5h-4.7l2.1 5.4h-5l-1.3-5.4h-6.2v5.8H267zm22.2-15v4.6h5.3l-1-4.6H289z\"/>\n    <path fill=\"none\" d=\"M289.4 211.7h3.3v7.6h-3.3z\"/>\n    <path fill=\"none\" d=\"M284.7 219.8h3.2v-5.6c0-2.4 2.2-4.9 3.2-5 1.2 0 2.9 2.3 3 4.8v5.8h3.4v-14.4h-12.8zm25.6 3.3h4v3.2h-4zm-2.4-5.3h4v3.1h-4zm-3.9-5.4h4v3.1h-4zm-3.3-4.5h4v3.1h-4z\"/>\n    <path fill=\"none\" d=\"m298 219.8 4.2.2 7.3 6.4v-3.8l-2.5-1.8v-3l-3.6-2v-3.3l-3.5-1.2V207l-1.7-1.5z\"/>\n    <path d=\"M315.4 210.3h1v7.1h-1z\"/>\n    <g id=\"af-a\">\n      <path d=\"M257.3 186.5c-1.2-2-2.7 2.8-7.8 6.3-2.3 1.6-4 5.9-4 8.7v5.8c-.1 1.1-1.4 3.8-.5 4.5 2.2 1.6 5.1 5.4 6.4 6.7 1.2 1 2.2-5.3 3-8 1-3 .6-6.7 3.2-9.4 1.8-2 6.4-3.8 6-4.6z\"/>\n      <path fill=\"#bf0000\" d=\"M257 201.9a10 10 0 0 0-1.6-2.6 6 6 0 0 0-2.4-1.8 5 5 0 0 1-2.4-1.5l-.8-1.5v-2l-.3.3c-2.3 1.6-4 5.9-4 8.7v2.3q.2.8.6 1.3l1.1.8 2.7.7a7 7 0 0 1 2.6 2 11 11 0 0 1 1.8 2.6l.2-.8c.8-2.7.7-5.9 2.6-8.5z\"/>\n      <path fill=\"none\" d=\"M249.8 192.4c-.5 3.3 1.4 4.5 3.2 5.1 1.8.7 3.3 2.6 4 4.4m-11.7 1.5c.8 3 2.8 2.6 4.6 3.2s3.7 3 4.5 4.8\"/>\n      <path d=\"m255.6 184.5 1-.6 17.7 29.9-1 .6z\"/>\n      <path d=\"M257.5 183.3a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm15.2-24h7.2v1.6h-7.2zm0 3.1h7.2v13.8h-7.2zm-.4-5h8c.2-2.7-2.5-5.6-4-5.6-1.6.1-4.1 3-4 5.6z\"/>\n      <path fill=\"#bd6b00\" stroke=\"none\" d=\"M292.6 155.8c-1.5.6-2.7 2.3-3.4 4.3s-1 4.3-.6 6.1q.1 1 .5 1.5.3.5.6.5.5 0 .7-.3l.2-.8q-.2-3 .3-5.4a8 8 0 0 1 3-4.4q.4-.3.5-.7l-.3-.7q-.7-.5-1.5-.1m.2.4q.6-.2 1 .1l.1.2-.3.4a8 8 0 0 0-3.1 4.6 17 17 0 0 0-.3 5.6l-.2.6s0 .1-.2 0l-.4-.3-.4-1.2q-.4-2.9.7-6 1.1-2.9 3-4z\"/>\n      <path fill=\"#bd6b00\" stroke=\"none\" d=\"M295.2 157.7q-2.3 1.2-3 4.2a14 14 0 0 0-.3 5.9q.5 2 1.6 2 .5.2.8-.3t.2-1q-.6-2.5-.3-5.1.4-2.6 2.2-4.1.5-.4.5-.8l-.2-.6q-.7-.5-1.5-.2m.2.5q.6-.2 1 0l.1.3-.3.4a7 7 0 0 0-2.4 4.4q-.4 2.8.2 5.2v.8l-.5.1c-.3 0-1-.5-1.2-1.7-.3-1.7-.2-3.9.3-5.7q.8-2.9 2.8-3.8\"/>\n      <path d=\"M272.3 187.4h8v11h-8zm.5 17.4h7.7v2.4h-7.7zm-.2 4.1h8v8.7h-8zm-.6 10.5h8.7v4.9H272zm1.1-16.6h7l1.4-2.4h-9.6zm9.4-8.6.1-6h4.8a17 17 0 0 0-4.9 6z\"/>\n      <path fill=\"none\" d=\"M273.6 196.7c0 1.3 1.5.8 1.5.1v-5.6c0-1 2.4-.8 2.4-.1v6c0 1 1.7.9 1.6 0v-7c0-2.2-5.5-2.1-5.5-.1zm0 13.3h5.7v7h-5.7z\"/>\n      <path d=\"M277.2 213h2v1h-2zm-3.5 0h2v1h-2zm2-3h1.5v3h-1.5zm0 4h1.5v3.1h-1.5zM244 139c.4 5.5-1.4 8.6-4.3 8.1-.8-3 1-5.1 4.3-8.1zm-6.5 12.3c-2.6-1.3-.7-11.5.3-15.8.7 5.5 2 13.3-.3 15.8z\"/>\n      <path d=\"M238.4 151.8c4.4 1.5 8-3.2 9.1-8.7-3.6 5-9.5 5-9 8.7zm-3.3 5.1c-3.4-.9-1.4-11.7-.7-16 .7 4.5 3.1 14.5.7 16zm1.2-.3c.2-3.7 3.9-2.7 6.5-4.7-.5 2-2 5.2-6.5 4.7zm-4.2 5c-3.4-1-1.4-12.6-1.6-17.4 1 4.2 4.2 16.3 1.6 17.4zm1.6-.5c2.8.9 6.5-1 6.8-4.3-2.5 1.7-6.3.4-6.8 4.3z\"/>\n      <path d=\"M229.5 166.7c-3.2.3-1.8-9.6-1.8-18.8 1.2 8.6 4.5 16.5 1.8 18.8z\"/>\n      <path d=\"M230.7 166.3c2.2 1 6.1-.7 7.2-4.4-4 1.7-6.6 0-7.2 4.4zm25.6-22.2c-.6 4.9-2.6 7.7-5.5 7.2-.8-3 1.6-5 5.5-7.2zm-7.8 12.4c4.9.7 6.6-3 10-7.9-4.7 3.4-10.2 4-10 8z\"/>\n      <path d=\"M247 156c-2.6-3.2 0-7.3 2-10.7-.4 5.1 1.3 8-2 10.7zm-1 5.3c-.4-3.2 5-3.9 7.4-5.6-.9 1.8-2 6.7-7.5 5.6z\"/>\n      <path d=\"M244.8 161.3c-3.7-.4-2.2-6.7.5-10.1-1.1 4.8 2 8.1-.5 10.1z\"/>\n      <path d=\"M242 166.6c-4.2-2-1.5-7.2 0-10.3-.6 4.1 2.8 7.2 0 10.2z\"/>\n      <path d=\"M242.8 166c2.2 3 6.5-.8 7.4-5.2-3.7 3.1-6.5 2.6-7.4 5.3zm-9.6 20.3c-.4-4.3 2.8-12 .5-16.2-.3-.6.7-2.1 1.4-1.2 1 1.5 2 5.7 2.5 4.1s.5-4.6 2-5.2c1-.3 2.3-.6 1.9 1-.4 1.4-1.2 3.4-.3 3.5.5 0 2-2 3.3-3 1-.8 2.6.6 1 1.8-4.8 4-9.5 5.9-12.3 15.2zm-8.7 64.5c-.6 0-1.3-.3-.6.6 5.7 7 7.3 9 15.6 8 8.3-1.1 10.3-3.4 16.2-6.7a15 15 0 0 1 11.2-1c1.6.5 2.6.5 1.4-.7s-2.5-2.7-4-3.8a18 18 0 0 0-12.7-2.7c-6 1-11.1 4.9-17.2 6.4a25 25 0 0 1-9.9 0zm47.8 12.5c1 .2 1.7 2.2 2.3.9.8-2.3.2-4-.8-3.9-1.2.3-3.1 3-1.5 3z\"/>\n      <path stroke=\"none\" d=\"M220.6 183q-1.8-2 1-1.9c1.4 0 4.2 1 5.3.1 1-.7.5-3.7 1-5 .2-.9.7-2 2-.2 3.6 5.8 8 12.8 10 19.6 1 3.8 0 9.8-3.4 13.8 0-3.4-1.2-5.7-2.7-8.6-2-3.7-9.1-14-13.2-17.9z\"/>\n      <path d=\"M235.5 213.4c4 0 4.7-5.3 4.7-6.8-2 .4-5.4 3.7-4.7 6.8zm34.5 51.9c2.8.6 2.7-6.2-.2-9.1 1.3 4.4-2 8.4.1 9zm-1.2-.1c.2 3.2-8-.4-10-3 4.8 2.1 9.8.4 10 3zm-3.5-4.6c.3 3.1-7 .3-9.3-2.1 4.9 1.6 9-.5 9.3 2zm1.3.4c2.9.7 2.4-6.4-.4-8.8 1.4 4.7-1.8 8.1.4 8.8zm-3-4.3c2.9.7 1.2-5.4-.9-7.8.4 4.4-1 7.5 1 7.8zm-1.5 0c.3 3.2-5.4.8-7.6-2.3 4.8 1.5 7.3-.3 7.6 2.3zm-1.5-2.5c1.8-1.3-.1-4.8-3.7-4.6.4 2.1 1.6 5.9 3.7 4.6zm14 14.7c.1 3.2-8 1.6-10.6-1.8 5.2 1 10.3-.8 10.5 1.8zm-32.4-5.8c.3 3.2-8.6-.4-10.8-3.4 4.7 1.6 10.5.8 10.8 3.4zm5.4 1.3c1.9-1.3-1.9-4.7-5-5.5.4 2.1 3 6.8 5 5.6zm.6 2.3c.2 2.9-9.5 1.3-12-1.4 8.3 1.5 11.7-1.1 12 1.4z\"/>\n      <path d=\"M252.8 268.6c1 2.7-8.3 2-11.6.5 5.3 0 10.8-2.4 11.6-.5z\"/>\n      <path d=\"M257.1 270.6c1 2.4-7.6 2.4-11.8 1 5.6 0 10.8-3.4 11.8-1zm6.3 1.3c1.6 2.9-7.6 3.1-10.5 1.7 5.2-.7 9.2-4 10.5-1.7zm-10.7-4.9c-2.9 1.8-2.7-3.6-5-7.3 3.6 3.3 7 5.6 5 7.3z\"/>\n      <path d=\"M257.9 269c-2.4 2.1-4.4-5.3-6.6-9.5 3.6 4 8.8 7.7 6.6 9.4zm6.8 2c-2 2.4-8-7-10.2-12 3.3 3.9 11.8 10 10.2 12zm-5.8 7.2c-1 3.6-16.2-3.4-18-7.1 8.8 4.6 18.2 3.6 18 7zm-48.7-73.8c-.4-.5-1.4 0-1.2 1.1.3 1.5 2.5 9.2 6.3 11.8 2.7 2 17 5.1 23.4 6.5q5.3 1 8.9 5.3a94 94 0 0 0-3-9.8c-1.2-3-4.4-6.2-7.8-6.3-6.1-.3-14.1-.8-20-3.3a16 16 0 0 1-6.7-5.3z\"/>\n      <path d=\"M245.5 234.9c2 1.4 4.1-3.7 1.7-8.6-.1 4.7-3.8 6.3-1.7 8.6z\"/>\n      <path d=\"M247.4 239.6c2.7.8 3.5-4 1.8-7.8.3 4.1-4.3 6.6-1.8 7.8z\"/>\n      <path d=\"M249.5 243.4c2.6 1.3 3.5-3.6 1.7-7.1.2 4.5-3.7 5.9-1.7 7z\"/>\n      <path d=\"M248.4 243.7c-1 3-7-2.7-8-5.8 3.7 3.7 8.7 3.2 8 5.7z\"/>\n      <path d=\"M245.7 239c-1.2 3-8.7-5-10.4-8.7 3.7 3.7 11.2 6.5 10.4 8.6z\"/>\n      <path d=\"M244.2 234.3c-1.2 3.5-9.3-5.8-11.7-9.1 4 3.6 12.6 6.6 11.7 9.1zm-.3-3.4c3-.6-.1-3-3.7-6.9-.1 4.1.5 7 3.7 6.9z\"/>\n      <path d=\"M239 228.5c1.3-1.3-1.1-1.9-4.1-5.3-.5 2.3 2.8 6.5 4.2 5.3zm14 15.2c1.6 1 2.6-2.3.7-5.2-.5 3.2-2.1 4-.7 5.2zm-34.2-20.3c-3.3 2-8.6-6-10-9.3 2.9 3.8 10.6 7.2 10 9.3z\"/>\n      <path d=\"M221.7 228c-1.9 2-7.7-3.5-9.7-6.3 3 2.7 10.5 3 9.7 6.3z\"/>\n      <path d=\"M224.8 232.2c-.6 2.8-9-3.5-11-6.5 3.6 3.5 11.6 3.2 11 6.5z\"/>\n      <path d=\"M223.5 235.3c-1.3 2.5-8.2-3.8-9.9-7 4.3 3.6 11 4.5 10 7zM220 223c2.1-2.3 1.2-3.4-.4-7-.8 3.7-2.1 5.2.4 7zm2.9 4.3c4 .2 0-4.6-1-8.7.4 4.6-1 8.3 1 8.7z\"/>\n      <path d=\"M225.4 231.1c2.7-.6 2-4.5-.2-9.2.5 5.1-2.3 8 .2 9.2zm-1 7.7c-1 3-8.8-4-10-6.8 4 3.4 10.7 4.5 10 6.8z\"/>\n      <path d=\"M229.1 243.6c-1.1 3-9.3-3.2-11.8-6.6 4.9 4 12.4 3.6 11.8 6.6z\"/>\n      <path d=\"M233.9 248.5c-1.3 4.3-9.9-2.6-12.4-6 5.4 4.2 13 3 12.4 6zm-8-11c2.3 1.1 3.2-5.4 1.9-10.1 0 5-4.7 8.8-2 10z\"/>\n      <path d=\"M229.8 242.7c2.8.8 2-6.3-.5-11-.3 4.7-2.3 9 .5 11zm5 4.9c3 .1 1-6.1-1.6-9.6.4 4.5-1 9 1.6 9.6zm-5.5 2.6c-1 1.6-3.2-1.3-7-3.5 3.4 1 7.4 2 7 3.5zm-1.8-52.7c3-2.2.7-6.2 0-10-1 3.6-3.4 8.4 0 10zm0 5.3c-4.5-.5-3.8-6.1-4-9.7 1.4 4.9 5 5.7 4 9.8zm.6-.7c3.7-.2 3.5-4.4 3.7-8.6-1.9 3.9-4 4.5-3.7 8.6z\"/>\n      <path d=\"M228 207.3c-3 .3-4.4-2.6-5-7 2.7 4.1 5.1 2.8 5 7zm1-.3c3.7.5 3-3.8 3-7-1.2 3-4.2 4-3 7z\"/>\n      <path d=\"M223.2 205.2c.3 2.8 2.1 7.6 5 6.5 1.1-3.4-2.6-4.1-5-6.5z\"/>\n      <path d=\"M229 212c-1.2-2.4 3-3.7 3.8-6.9.5 4.6.1 7.6-3.8 7zm-11.9-29.2c2.3-2.4.3-6.4-.4-10.2-1 3.6-2.5 8.4.4 10.2zm0 4.6c-4 .5-5-7.7-5.5-11.3 1.4 4.9 6 7 5.5 11.4zm.8 0c2.8-1.5 2.2-4.7 3-7-1.8 2.9-3.6 3.3-3 7z\"/>\n      <path d=\"M217 192.8c-4.1.3-6.6-8.8-6.8-12.4 1.3 4.9 7.4 7.5 6.9 12.4zm.9-.2c4-.9 3.5-3.5 2.9-7.6-1.3 4.2-3.5 3.3-2.9 7.6z\"/>\n      <path d=\"M217 198c-4.6.8-4.3-6.6-8-11.9 3.2 4 9 9 8 11.9zm1-.3c3.6.2 4-5.1 3.8-7.3-.9 2.2-5 4.2-3.7 7.4z\"/>\n      <path d=\"M209.8 192.3c1.7 5.7 4.2 11.4 7.2 11 1.5-3.3-2.9-3.7-7.2-11z\"/>\n      <path d=\"M218.1 202.4c-1.2-2.5 3-3.7 3.8-6.9.5 4.6.1 7.6-3.8 6.9zm-7.1-3.6c2.5 5.1 3.6 11 7 10.1 1.3-4-3.8-4.8-7-10.1z\"/>\n      <path d=\"M218.7 208c-1.5-2.8 2.7-3.7 3.8-7.4.5 4.8 0 8.3-3.8 7.3zm7.2-34.5c2.4.6 5-2.1 4.1-6.2-2.8.6-4 3.2-4.1 6.2zm-7.9-2.1c.2 1.2 1.7 1.3 1.2-.4a5 5 0 0 1 0-3.4 8 8 0 0 0 0-4.6c-.4-1-1.8-.4-1.2.4s.7 2.8.2 3.7q-.7 2.2-.2 4.3zm22.9 16c-1 1.3-2.9.4-1.4-1.5 1.2-1.5 3-2.8 3-4.4.2-2 1.3-5 2.4-6.1s2.4.4 1.2 1.2c-1.3.8-2.2 4.4-2.1 5.8-.1 2-2 3.5-3.1 5zm-3-2.3c-1 1.4-2.4.5-1.6-1.7.7-1.5.8-3.5 1.6-4.6 1.2-1.7 3-3.1 4.1-4.2 1.2-1 2 0 1 1a27 27 0 0 0-3.3 4c-1.4 2.2-.8 4-1.8 5.5zm-15.7-7.2c-.1 2 1.5 2.4 1.4-.4 0-3-2.2-5.8-1-10.3.8-2.2.8-6.3.4-8.4s-2-.8-1.3.9c.6 2-.1 5.6-.6 7.5-1.5 5.4 1.2 8 1 10.7zm4.3-11c-.2 1.9-1.8 2-1.3-.5q.6-2.9 0-5.3c-.6-2.1-.4-5.7 0-7.2.5-1.6 2-.7 1.4.5a10 10 0 0 0-.3 5.9c.6 2 .5 4.8.2 6.7zM210.9 204c.8.9 2 .3 1-1-1-1-.7-1.2-1.3-2.4-.6-1.4-.5-2.1-1.2-3-.7-1-1.6 0-1 .7.8 1 .6 1.6 1 2.5 1 1.5.7 2.3 1.5 3.2zm20.4 24.6a9 9 0 0 1 4.4 6.7 16 16 0 0 0 2 7.1c-2-.5-3-3.7-3.3-6.8-.3-3.2-2-4.5-3-7zm5.1 5.9c1.7 3.1 4 4.3 4.2 6.6.2 2.7.4 2.8 1.1 5.4-2-.5-2.5-.7-3-4.7-.3-2.8-2.6-4.7-2.3-7.3z\"/>\n      <path stroke=\"none\" d=\"M289 263.3c1 1.8 2 4.5 4 4 0-1.3-2.1-2.3-4-4m3 .6c3.7 1.6 7 1.2 7.5 3.6-3.6.4-5-1-7.6-3.6zm-16.1-12.7a14 14 0 0 1 5 7.7 29 29 0 0 0 3.6 7.8 13 13 0 0 1-5.3-7.4c-.7-3-1.6-5.3-3.3-8zm3.1 0c2.8 2.2 5.4 4.8 6.2 7.9.8 2.9 1.3 5.1 3.2 8-3-1.9-4.1-4.7-5-7.8-.7-3-2.5-5.2-4.4-8zm9.2 7.3a1 1 0 0 1 .7-1.2l2.6-.8c1-.3 1.6.4 1.6.9v2q0 .9-.7.9-1.2 0-2.4.7-1 .5-1.5-.5zm10.6 0q0-1-.6-1.2a5 5 0 0 0-2.4-.4q-1.3 0-1.1.6v2.1c0 .8 0 .8.4 1q1.3-.1 2.5.6.9.4 1.1-.6z\"/>\n    </g>\n    <use xlink:href=\"#af-a\" width=\"100%\" height=\"100%\" x=\"-600\" transform=\"scale(-1 1)\"/>\n    <g stroke=\"none\">\n      <path d=\"M328.5 286.6q-.1 1.8 1 3.1a19 19 0 0 0-13.8 1.1c-1.8.8-4-1-1.9-2.7 3-2.3 9.7-1 14.7-1.5m-57.5 0a7 7 0 0 1-.4 3c4.4-1.7 9.1-.2 13.6 1.6 3 1.3 3.3-1 2.8-1.7a7 7 0 0 0-5-2.9zm3.8-21.7q-2-.7-4 1.4c-4.3 4.2-9.4 8.3-13.5 11.6-1.5 1.3-3 3.7 3.4 6 .3.2 5 2 8 2 1.3 0 1.3 1.8 1 2.3-.5 1-.1 1.4-1.1 2.3-1.1 1 0 2.1 1 1.3 3.6-3.2 9.6-1.1 15.3.7 1.4.4 3.8.3 3.8-1.6s1.5-3.4 2.4-3.5c2.4.4 14 .5 17.5.1 2-.3 2.2 2.9 3.3 4 .8.9 3.7 1.1 5.8.2 4-1.8 10-1.8 12.5 0 1 .7 1.9 0 1.3-.7-.8-1-.7-1.6-1.1-2.4-1-2-.2-2.4.8-2.5 11-1.5 14.6-5.2 11.2-8.3-4.4-3.8-9.2-7.7-13.4-12.2-1.2-1.2-2-1.7-4.3-.7a67 67 0 0 1-25.3 5.9 76 76 0 0 1-24.6-5.8z\"/>\n      <path fill=\"#bd6b00\" d=\"m326.6 265.5-1.6.4c-9 3.2-17.2 5.4-25.7 5.4-8.3 0-17-2.4-24.9-5.6a2 2 0 0 0-1.5 0q-.8.2-1.3.7a116 116 0 0 1-11.8 10.3c-.7.5-.6 1.8.5 2.2 8.3 3 16.4 8.5 39.6 8.3 23.5-.2 31.8-5.6 39.2-8.1q.8-.3 1.3-1l.1-.8-.6-.8c-4.3-3.5-8.8-6.3-11.8-10.4q-.5-.7-1.5-.5zm0 .5q.9 0 1.1.3c3 4.3 7.7 7 11.9 10.5l.4.7v.4q-.3.5-1 .7c-7.6 2.6-15.7 8-39 8.2-23.2.2-31.2-5.3-39.5-8.3-.8-.4-.7-1.2-.4-1.4q6.4-4.9 11.8-10.4l1.1-.6h1.2a68 68 0 0 0 25 5.6c8.7 0 17-2.2 26-5.3l1.5-.4z\"/>\n      <path d=\"M269.7 114.6c0-1.4 2-1.5 1.8.4-.3 2.3 4.5 8.3 4.9 12 .3 2.5-1.5 4.6-3.2 6a7 7 0 0 1-6.8.5c-.9-.8-1.7-3.3-1-4.3.2-.3 1.3 3.7 3.7 3.7 3.3 0 6-2.5 6-4.7.2-3.8-5.3-9.8-5.4-13.6m9.5 9.4c.6-.4 1.4 1.3.8 1.7s-1.5-1.3-.8-1.8zm1.5-3.5c-.3.2-.8 0-.7-.2a12 12 0 0 1 3.6-3.3c.4-.2 1 .4.8.7a11 11 0 0 1-3.7 2.8m12.6-10c.3-.6 2.1-1.3 2.6-1.7.4-.5.6.4.4.7-.3.7-1.9 1.7-2.6 1.8q-.6-.1-.4-.7zm4.3.3a8 8 0 0 1 2.5-3.4c.5-.3 1.3 0 1.1.4a9 9 0 0 1-2.9 3.3c-.3.3-.8 0-.7-.3m-3.7 2.7q-.3.5.1.8 1 .3 2 0c.6-.4.3-2.9-.5-1.6-.6.8-1 .6-1.6.8m-7.3 5.6c-1.3-1 .4-2.4 1.7-1.4 2.7 2-4 9.8-7.6 13.4-.7.7-1.3-1-.4-1.9a34 34 0 0 0 6.7-7.6c.4-.5.7-1.6-.4-2.5m15.3-6.6c.1-1-1.6 0-1.6-1.3 0-.7 1.9-1.2 2.7-.4 1.3 1.4.3 3.7-2 3.9-1.8 0-5 2.7-4.5 3.2.5.7 5.4 1.1 8.3.7 1.8-.3 1.4 1.3-.4 1.5s-3.2 0-4.8.6c-2 .5-2.8 3-3.9 4-.2.2-.8-.8-.6-1.2.8-1.2 2-3 3.4-3.6.8-.3-2.4-.4-3.4-.7-.8-.2-.6-1.3-.3-1.9.4-.8 3.4-3.9 4.7-3.8 1.1 0 2.3-.3 2.4-1m5 .2 1.5-1.8c.3-.3.9 0 .8.8-.1.7-1 1.2-1.5 1.7-.5.3-1-.4-.7-.7zm6.5-2.3c.9 0 1 1.6.2 1.8-.6.2-1-1.7-.2-1.8m-2.1 5c0 1.5.7 1.4 2 1.3s2.4 0 2.4-1.2c0-1.3-.7-2.5-1-1.6-.1.8-.3 2.2-.8 1.6-.4-.5-.2-.6-1 .2-.5.5-.5-.2-.8-.6-.2-.3-.8.2-.8.4zm-9.2 7.2c-.3 1.9 0 4.5.9 4.5 1.2 0 3.6-4 4.8-6.2.7-1.2 1.8-1.4 1.3-.1-.7 1.9-.6 6 0 7.2.4.6 3-.6 3.4-1.5.8-1.7.1-4.8.4-6.7.1-1.2 1.3-1.5 1.2-.3l-.1 7.5c0 1 2.9 2.4 3.3-.6.2-1.8 1.2-3.7 0-5.7-.8-1.3 1.1-1.2 2.1.6.7 1.2-.6 3.2-.5 4.7 0 2.4-1.8 3.8-3.1 3.8-1.2 0-2-1.5-3-1.5s-2.2 1.7-3 1.6c-3.6-.2-1.7-5.3-2.8-5.4-1.2 0-2.5 5-4 4.9-1.4-.2-3-4.2-2.3-5.8.5-1.6 1.5-2 1.4-1m16.9-8c-1.7-1 0-3.7.9-2.8 1.6 2 3.2 6.5 4.4 6.9.7.2.6-3.4 1.1-5 .4-1.3 1.8-.9 1.6.7-.1.5-2 6.4-1.8 6.6a47 47 0 0 1 3.3 7.8c.3 1.2-1.1.4-1.3.2-.9-1.4-2.4-6.5-2.4-6.2l-1.7 7.7c-.2 1-1.7.8-1.3-1 .3-1.4 2.3-8.3 2.2-8.6a17 17 0 0 0-5-6.3\"/>\n      <path d=\"M322 131.2c-.4 0-1.2 1 1.2 1.5 3.1.6 6.6-.5 7.6-3.6 1.3-3.7 2-7.2 2.7-8.5.8-1.5 1.8-1.4 1-3.6-.5-1.7-1.5-1.2-1.7-.3-.5 2.3-2.6 10-3.3 11.3q-1.8 3.8-7.5 3.2\"/>\n      <path d=\"M328.4 119c-.4-.7-1.2 0-1 .7a1 1 0 0 0 1.2 1c.7 0 2.2.1 2.2-1 0-.8-.7-1.5-1.1-.6q-.8 1.1-1.3 0zm.7-3c-.2.2 0 1.1.3 1a7 7 0 0 0 3.3-.8c.2-.2.1-.7-.2-.7-1 0-2.6 0-3.4.5m8.8 2.3c.8-1.2 2.8-1.3 2 .4l-6.3 12.3c-.8 1.4-1.4.7-.8-.4.7-1.4 4.9-12 5.1-12.3\"/>\n      <path d=\"M330.2 133c-.2-.8-1.5-2-1.3.2.2 3.8 5.5 2.6 7 1.3s.3 4.3 2.2 4.9c1 .3 3-1.1 4-2.4 2.7-3.5 4.5-8.6 7-12 1-1.4-.5-2.4-1-1.3-2.4 3.8-5.2 11.6-8.3 13.6-2.5 1.6-1.7-2-1.8-3.2-.1-.8-1.1-2-2.4-.9a6 6 0 0 1-3.7 1.2c-.7 0-1.4 0-1.7-1.4\"/>\n      <path d=\"M339.6 126c0-.3-1.1-.4-1 .7 0 .8 1 1 1.1 1 1.5-1.2-.3-.6-.1-1.8zm-2.3 4.4c-.3 0-.6 1 .2 1.1l3.9-.2c.4 0 .6-.9-.4-.8-1.2 0-2.7-.3-3.7 0zm-62-16.6c.5 0 1.6 1.4 1.5 1.9 0 .2-1.2 0-1.5-.3s-.2-1.6 0-1.6m-5.3 10.4c-1 .6.2 1.7 1 1.2 2.8-1.9 7-3.8 8-7.5.3-1.2 1.4-3.1 2.5-3.5 1-.5 2.6 1.9 3.6 0 .6-1 2.7.7 3.2-.4.6-1.3.3-2 .3-3.4 0-.8-.7-1-1.2.3l-.1 1.6q-.4.4-1 .2c-.2-.2 0-.7-.6-1q-.4-.1-.8.2c-.7 1.3-1 2.5-2.1 1-.9-1-1.4-3.1-2-.3-.2 1-1.7 2.4-2.6 2.4-1.1 0-.8-3-3.2-2.5-1.3.3-1.2 2.7-1 3.5.3 1.3 4 .4 3.7 1.2-.6 2.7-4.4 5.4-7.7 7m-22.7 13.2c-.1.5.5 1.7 1.1 1.8.6 0 1-1.3.8-1.8-.2-.3-1.8-.3-1.9 0m3.3 4.9c-.4-.4-1.6.7-.6 1.5.5.5 2.5 1.1 3 .2.8-1.2-.7-5.5 0-6 .5-.5 2.8 2.8 4 3 2.7.4 2-4.6 5-4.2 1.9.2 2.1-2.2 1.8-3.8-.2-1.5-2.6-3.6-3.7-4.6-1.4-1.2-2.1 1-1.2 1.6 1.2 1 3.3 2.9 3.6 4.1.1.6-1.4 1.8-2 1.5-1.4-.8-2.6-4-3.8-4.7-.4-.2-1.4.3-1 1.3.6 1.1 3 2.7 3.1 3.9.1 1-1 3.2-1.8 3.2s-3-2.7-3.7-4c-.4-.5-1.5-.5-1.7.4a22 22 0 0 0 .5 5.5c.2 1.6-.9 1.7-1.5 1.1m-4-8.6c-.4.4.8 1.2 1 1 .4-.4 2.1-2.3 1.8-3-.3-.6-2.6-2-3-1.3-.7 1.1 2.2 1.7 1.7 2zm4.1-8.4s.8 2.5 1.4 1.4c.4-.7-1.4-1.4-1.4-1.4m1.2 4c-.2 0-1 .7-.5 1 .8.4 2.9.8 2.4-.7-.3-.9 3.2 0 2.3-2.4a4 4 0 0 0-1.7-1.7c-.4 0-1.5.5-.8.9.5.2 2 1.1 1.5 1.7-.7.6-1.1-.3-1.9-.1-.4 0-.1 1.2-.4 1.5 0 .2-.7-.4-.9-.3zm5.5-9.5a4 4 0 0 0-1.2 2q.1.5.5.5a3 3 0 0 0 1.2-1.9c0-.3-.2-.8-.5-.6m2.8-.3c-.8-1 1-2.6 1.7-.5.5 1.3 5.5 7.9 6.5 10.1.8 1.5 0 2.1-.9 1-2.5-3.2-4.6-7.2-7.3-10.6m5.2.1c.9-1 2.7-3 2.2-4s-1.5-1-1.7-.7c-1 1.3.8 1 .5 1.4q-.8 1.3-1.3 2.6c-.1.3.1.9.3.7m77.8 3.2c-.7-.5.6-3 1.5-2 2.3 2.7 3.4 11.6 4.1 18.3 0 0-1 .9-1 .7 0-3.5-1.5-14.4-4.6-17m-53.1-8.6c-.8-1.8 1.1-2.4 1.4-1.2 1.3 5.8 4.5 10.2 7 14.1.7 1.2 0 2-1.7.8-1.2-.8-2.5-3.9-3-4-1.2-.2-3.8 5-9.1 3.5-1.4-.4-1.3-4.5-1.4-6.3 0-.9 1-1 1 0 0 1.7 0 5.2 2.1 5.4 1.8 0 5.6-2.4 6.4-4.4s-1.9-5.9-2.7-8z\"/>\n      <path d=\"M344.6 138.4c.4-1.2 6.1-10.8 6.9-12.9.4-1 2 1.8.4 3.3-1.4 1.2-5.5 8-6.3 10.4-.4 1-1.4.5-1-.8\"/>\n      <path d=\"M354.3 129.3c1-4 3.6.6 1.3 2.8-3.4 3.4-4.5 9.9-10 10.9-1.4.3-4-.7-4.8-1.3-.3-.2.2-1.6 1.1-.9 1.3 1 4.1 1.3 5.6.1a25 25 0 0 0 6.8-11.6m-57 12.7c-.3.3-1 .3-1.1.7-.3 1.4 0 2.2-.3 3.6s-1.3 1.4-1.2.3c0-1.4 1.3-3.5.4-3.6-.6-.1-1-.9-.4-1.3q1.5-.9 2.4-.4.5.3.2.7\"/>\n      <path d=\"M296.5 140c-1.4 1.4-2.8 1.9-4.1 3.5-.6.6-.5 1.5-.9 2.4-.3.9-1.4 1-1.7.9-.5-.4-.4-2-1-1.2s-.9 2-1.7 2-2-1.5-1.3-1.5c2.3-.3 2.2-2 3-2.2 1-.1 1 1.5 1.7 1.2.4-.2.7-2.1 1.2-2.6 1.5-1.6 2.7-2.4 4.3-3.6.7-.6 1.3.5.5 1.2zm5.3 5c-1.2.2-1 1.7-.6 1.8.5.3 1.4.4 1.7-1.3.2-.7.3 3.5 1.8 1.9 1-1 3.1.2 4-1 .7-.9 1-1.5.4-2.7-.2-.3-1-.2-1 .7s-.5 1.7-1.3 1.6c-.4-.1.2-1.9-.2-2.4h-.7c-.3.4.3 2.2-.6 2.4-1.2.2-.6-1.2-1-1.4-1.7-.8-1.8.2-2.5.3zm9-3c.9-.2.6-.2 2-1.3.5-.4.6.8.5 1.3 0 .7-1 .2-1.3.9-.4.9-.2 3-.4 3.8 0 .4-.8.4-.8 0-.2-1 .1-2 0-3.3 0-.4-.5-1.1 0-1.3zm-5-2.5-.2 2.3c0 .5 1 .2 1 .1 0-.8.2-2 0-2.3q-.5-.3-.8-.1\"/>\n      <path d=\"m299.5 130.2-1.4 5.6-2-3.8v3.9l-4.4-5.2 1.5 5.6-4-3.4 2.2 3.8-7-4.5 4.4 5.2-5.6-2.8 4 3.4-9-3.4 8.7 4.3a29 29 0 0 1 12.6-2.6q7.5.1 12.5 2.6l8.8-4.3-9 3.4 4-3.4-5.5 2.8 4.3-5.2-7 4.5 2.2-3.8-4 3.3 1.5-5.5-4.3 5.2V132l-2 3.8z\"/>\n    </g>\n  </g>\n  <path fill=\"#fff\" d=\"m249 299.7-.1 2.2h-.4v-1.5l-.4-1.3-.5-1-.8-1.1.7-1.8a5 5 0 0 1 1.1 2 8 8 0 0 1 .5 2.5m5.5-3.4q0 .9-.3 1.2-.3.4-1 .6l.2 1.1v2.7h-.4v-1l-.2-.8-.3-.8-.6-1.2-.8-1.3.5-1.6.8.9.7.2q1 0 1-1h.3v1m5.1 3.9-.4 1.7-.6-.6-.3-1v-1.4l-.9.1q-.6 0-1-.3a1 1 0 0 1-.4-.8q0-1 .6-1.8.4-.9 1.2-.9.5 0 .7.3l.3.8v1.6q0 1 .2 1.4 0 .4.6.9m-1.5-2.9q0-.6-.7-.6l-.4.1-.2.3q0 .3.8.3zm6.9 2.3-.2 2.1q-.6-.5-1.1-1.5l-1.1-3.3-.8 3-.6 1.3-.6.6v-2l.8-1.2.6-1.4.3-2h.4l.7 2a7 7 0 0 0 1.6 2.4\"/>\n  <path fill=\"#bf0000\" d=\"M280.5 319.2q.5.4.6 1l.2 1.2h-.6l-.7-1.1-1-1-1.3-1.2-1.6-1.3-.5-.4-.2-.6-.1-1.3 2.1 1.7 2 1.8zm-7.6-4.6-.1 1.6-2.5-.1.2-1.6h2.4m6.7 7.1-6 1.9-1.2-1.6 5.2-1.5-.5-.7-.7-.5-.4.8-.8.5h-1.4q-.7 0-1-.6a3 3 0 0 1-.5-1.7q0-1.2.6-1.5.9-.3 2.5.5a7 7 0 0 1 2.4 2zm-4.7-3.2-.6-.2h-.5l-.4.3v.4l.4.2h.5l.3-.3zm-6.4-1.2-.4 1.6-2.5-.3.4-1.5zm6 6-1.4.4h-1.4l-1.2-.3q-.3.6-1.1 1l-1.3.4-1 .3-.8-1.6 1-.2 1-.3.6-.4-.7-.4-.6-.1h-.2v.3h-.5q-.6-1-.3-1.6.4-.6 1.6-.9t2.1 0q.9 0 1.2.6.2.3.1.6l-.3 1h1l1.3-.3zm-6.4 1.5-1.3.2q-1 .1-1.8-.4a4 4 0 0 1-1.3-2l-.6-1.7-.6-1-.8-.3.5-1.7 1.1.9.8 1.3.4 1.2 1 1.7q.3.4.7.3l1.3-.2zm-5.5-6-.9 1.5-2.3-.6.8-1.5zm1.4 6.7-6 .5-.3-1.6 5-.5-.6-.7-.8-.5.5-1.5q.8.4 1.2 1t.6 1.7zm-4.8.8-1.8-.2-1.3-.4-1 .3h-3q-.7 0-1-.2l-.6-.8-1.3.7-1.3.2h-1.4l.2-1.8 1.3.1q1 0 1.7-.3 1-.5 1-1.4h.6l-.1 1q0 .4.3.6l.7.2h2.9q.6-.3.7-1l.1-.3.4-.2.4-.1v.6l-.3.8 1.7.4-.2-.5-.2-.5.1-.2.3-.2.8-.7.3.7v.8l-.1 2.4m-9-7-1.5 1-1.1-.6-1.1.8-1.5-.9 1.4-1 1.2.7 1.1-.9zm-2.4 6.4-5.8-1 .7-1.6 4.8.8v-.8l-.5-.6 1.3-1.3q.5.6.5 1.2.1.6-.4 1.7zm-4.9-.8-1.2-.3q-1-.1-1.2-.9-.2-.7.7-2.2l1-1.7.2-.9-.3-.6 1.8-1.2.2 1.1q0 .6-.6 1.4l-.6 1.2a4 4 0 0 0-.7 1.7q0 .5.4.5l1.2.3zm-3-6.3-2 .9-1.4-1.4 2-.8zm-.9 5.3-1.2 1.1q-.6.4-1.4.5h-1.9l-2.2-.6a6 6 0 0 1-2.7-1.6q-.8-.9 0-1.8l1.5-1.3 3-1.2.4.4q-1.6.6-2.2 1l-1 .7q-.5.6.1 1.3a8 8 0 0 0 5 1.8q1.5 0 1.9-.6l.4-.7.1-1.4 2-1.2-.1 1.2q-.2.6-.8 1.3z\"/>\n</svg>","BY":"<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" xml:space=\"preserve\" id=\"flag-icons-by\" viewBox=\"0 0 512 512\">\n  <defs>\n    <clipPath id=\"by-a\">\n      <path d=\"M0 0h200v608h8v284l-8 8H0Z\"/>\n    </clipPath>\n  </defs>\n  <path fill=\"#ce1720\" d=\"M0 0h512v512H0Z\"/>\n  <g fill=\"#fff\" clip-path=\"url(#by-a)\" transform=\"matrix(.5625 0 0 .56889 5 0)\">\n    <g id=\"by-c\">\n      <path id=\"by-b\" d=\"M36 0v14h-9v14H16v16H8v13H-8V24H8V6H-8V0Zm26 77v15h-8v12h-8V92h-8V77h-8V57h8V42h8V30h8v12h8v15h8v20Zm-17-1h10V58H45ZM19 183h8v-18h-8zm54 0h8v-18h-8ZM-8 305H6v13h6v16h9v15h12v-15h9v-16h8v-13H38v-15h21v10h13v17h11v19h-8v14h-7v13h-6v14h-9v12h-7v11h-9v14H24v-15h-9v-14H8v-9H-8v-23H8v-20H-8Z\"/>\n      <use xlink:href=\"#by-b\" transform=\"matrix(-1 0 0 1 200 0)\"/>\n      <path d=\"M96 0v32h8V0h32v14h-8v14h-12v16h-8v13H92V44h-8V28H72V14h-8V0Zm-2 274v-11h-6v-13h-7v-14h-8v-14h-8v-10h-9v-14H44v14h-9v10h-7v14h-8v14h-6v13H8v17H-8v-44H8v-20H-8v-33H8v14h10v14h10v-14h10v-14h8v-18h-8v-14H28v-14H18v14H8v14H-8v-41H8v-19H-8V77H8v13h8v16h11v13h9v15h7v12h14v-12h7v-15h9v-13h11V90h8V77h16v13h8v16h11v13h9v15h7v12h14v-12h7v-15h9v-13h11V90h8V77h16v28h-16v19h16v41h-16v-14h-10v-14h-10v14h-10v14h-8v18h8v14h10v14h10v-14h10v-14h16v33h-16v20h16v44h-16v-17h-6v-13h-6v-14h-8v-14h-7v-10h-9v-14h-12v14h-9v10h-8v14h-8v14h-7v13h-6v11zm2-167v27h8v-27zm-4 58v-14H82v-14H72v14H62v14h-8v18h8v14h10v14h10v-14h10v-14h16v14h10v14h10v-14h10v-14h8v-18h-8v-14h-10v-14h-10v14h-10v14zm4 46v27h8v-27z\"/>\n    </g>\n    <use xlink:href=\"#by-c\" transform=\"matrix(1 0 0 -1 0 900)\"/>\n    <path d=\"M-8 408H8v14h7v8h8v14h7v12h-7v14h-8v8H8v14H-8Zm216 0v84h-16v-14h-7v-8h-8v-14h-7v-12h7v-14h8v-8h7v-14ZM62 459h8v-18h-8zm76 0v-18h-8v18zm-42-59h8v-18h-8zm0 100v18h8v-18Zm-50-75h14v-11h10v-10h5v-10h6v-14h8v-14h4v-13h14v13h4v14h8v14h6v10h5v10h10v11h14v50h-14v11h-10v10h-5v10h-6v14h-8v14h-4v13H93v-13h-4v-14h-8v-14h-6v-10h-5v-10H60v-11H46Zm50 9v-15h-8v-10h-8v25h8v9h5v14h-5v9h-8v25h8v-10h8v-15h8v15h8v10h8v-25h-8v-9h-5v-14h5v-9h8v-25h-8v10h-8v15z\"/>\n  </g>\n  <path fill=\"#007c30\" d=\"M117.3 341.3h395V512h-395z\"/>\n</svg>","CU":"<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"flag-icons-cu\" viewBox=\"0 0 512 512\">\n  <defs>\n    <clipPath id=\"cu-a\">\n      <path fill-opacity=\".7\" d=\"M0 0h512v512H0z\"/>\n    </clipPath>\n  </defs>\n  <g fill-rule=\"evenodd\" clip-path=\"url(#cu-a)\">\n    <path fill=\"#002a8f\" d=\"M-32 0h768v512H-32z\"/>\n    <path fill=\"#fff\" d=\"M-32 102.4h768v102.4H-32zm0 204.8h768v102.4H-32z\"/>\n    <path fill=\"#cb1515\" d=\"m-32 0 440.7 255.7L-32 511z\"/>\n    <path fill=\"#fff\" d=\"M161.8 325.5 114.3 290l-47.2 35.8 17.6-58.1-47.2-36 58.3-.4 18.1-58 18.5 57.8 58.3.1-46.9 36.3z\"/>\n  </g>\n</svg>","CD":"<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"flag-icons-cd\" viewBox=\"0 0 512 512\">\n  <defs>\n    <clipPath id=\"cd-a\">\n      <path fill=\"#fff\" d=\"M0-88h600v600H0z\"/>\n    </clipPath>\n  </defs>\n  <g clip-path=\"url(#cd-a)\" transform=\"translate(0 75.1)scale(.853)\">\n    <path fill=\"#007fff\" d=\"M0-88h800v600H0z\"/>\n    <path fill=\"#f7d618\" d=\"M36 32h84l26-84 26 84h84l-68 52 26 84-68-52-68 52 26-84zM750-88 0 362v150h50L800 62V-88z\"/>\n    <path fill=\"#ce1021\" d=\"M800-88 0 392v120L800 32z\"/>\n  </g>\n</svg>","IR":"<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"flag-icons-ir\" viewBox=\"0 0 512 512\">\n  <defs>\n    <clipPath id=\"ir-a\">\n      <path fill-opacity=\".7\" d=\"M186 0h496v496H186z\"/>\n    </clipPath>\n  </defs>\n  <g fill-rule=\"evenodd\" clip-path=\"url(#ir-a)\" transform=\"translate(-192)scale(1.0321)\">\n    <path fill=\"#fff\" d=\"M0 0h868.1v496H0z\"/>\n    <path fill=\"#da0000\" d=\"M0 333.1h868.1v163H0z\"/>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M165 340h47.6v3.3H165zm7.1 16.4h3.3v3.2H172zm40.6-.1v3.3h-9.5v-3.3zm5.1-16.3h3.3v19.6h-3.3z\"/>\n      <path d=\"M236.7 356.3v3.3h-18v-3.3zm-33.5-7.6h3.3v10.9h-3.3z\"/>\n      <path d=\"M234 340h3.3v19.6h-3.2zm-8.1 0h3.2v19.6H226zm-43.4 7.8v3.3H165v-3.3zm38 0v3.3h-17.3v-3.3z\"/>\n      <path d=\"M203.2 348.6h3.3v11h-3.3z\"/>\n      <path d=\"M203.2 348.6h3.3v11h-3.3z\"/>\n      <path d=\"M203.2 348.6h3.3v11h-3.3zm-38 0h3.2v11H165zm27.8 0h3.3v11H193zm-13.8 0h3.3v11h-3.3z\"/>\n      <path d=\"M195.3 356.3v3.3h-14.7v-3.3zm1-8.5v3.3H187v-3.3z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M87 340h47.5v3.3H86.9zm7 16.4h3.3v3.2H94zm40.6-.1v3.3h-9.5v-3.3zm5.1-16.3h3.3v19.6h-3.3z\"/>\n      <path d=\"M158.6 356.3v3.3h-18v-3.3zm-33.5-7.6h3.3v10.9H125z\"/>\n      <path d=\"M156 340h3.2v19.6H156zm-8.2 0h3.3v19.6h-3.3zm-43.4 7.8v3.3H87v-3.3zm38 0v3.3h-17.3v-3.3z\"/>\n      <path d=\"M125.1 348.6h3.3v11H125z\"/>\n      <path d=\"M125.1 348.6h3.3v11H125z\"/>\n      <path d=\"M125.1 348.6h3.3v11H125zm-38 0h3.2v11H87zm27.8 0h3.3v11H115zm-13.8 0h3.3v11H101z\"/>\n      <path d=\"M117.2 356.3v3.3h-14.6v-3.3zm1-8.5v3.3H109v-3.3z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M242.5 340H290v3.3h-47.5zm7 16.4h3.3v3.2h-3.2zm40.6-.1v3.3h-9.5v-3.3zm5.1-16.3h3.3v19.6h-3.3z\"/>\n      <path d=\"M314.2 356.3v3.3h-18v-3.3zm-33.6-7.6h3.3v10.9h-3.3z\"/>\n      <path d=\"M311.5 340h3.3v19.6h-3.3zm-8.2 0h3.3v19.6h-3.3zm-43.4 7.8v3.3h-17.3v-3.3zm38 0v3.3h-17.3v-3.3z\"/>\n      <path d=\"M280.6 348.6h3.3v11h-3.3z\"/>\n      <path d=\"M280.6 348.6h3.3v11h-3.3z\"/>\n      <path d=\"M280.6 348.6h3.3v11h-3.3zm-38 0h3.2v11h-3.2zm27.9 0h3.2v11h-3.2zm-13.9 0h3.3v11h-3.3z\"/>\n      <path d=\"M272.8 356.3v3.3H258v-3.3zm1-8.5v3.3h-9.4v-3.3z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M789.3 340h47.5v3.3h-47.5zm7 16.4h3.3v3.2h-3.2zm40.6-.1v3.3h-9.5v-3.3zm5.2-16.3h3.2v19.6h-3.2z\"/>\n      <path d=\"M861 356.3v3.3h-18v-3.3zm-33.6-7.6h3.3v10.9h-3.3z\"/>\n      <path d=\"M858.3 340h3.3v19.6h-3.3zm-8.2 0h3.3v19.6H850zm-43.4 7.8v3.3h-17.3v-3.3zm38 0v3.3h-17.3v-3.3z\"/>\n      <path d=\"M827.4 348.6h3.3v11h-3.3z\"/>\n      <path d=\"M827.4 348.6h3.3v11h-3.3z\"/>\n      <path d=\"M827.4 348.6h3.3v11h-3.3zm-38 0h3.2v11h-3.2zm27.9 0h3.3v11h-3.3zm-13.8 0h3.2v11h-3.3z\"/>\n      <path d=\"M819.6 356.3v3.3h-14.7v-3.3zm1-8.5v3.3h-9.4v-3.3z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M320.4 340h47.5v3.3h-47.5zm7.1 16.4h3.3v3.2h-3.3zm40.6-.1v3.3h-9.5v-3.3zm5-16.3h3.3v19.6h-3.2z\"/>\n      <path d=\"M392.1 356.3v3.3h-18v-3.3zm-33.5-7.6h3.2v10.9h-3.2z\"/>\n      <path d=\"M389.4 340h3.3v19.6h-3.3zm-8.1 0h3.2v19.6h-3.3zm-43.5 7.8v3.3h-17.3v-3.3zm38.1 0v3.3h-17.3v-3.3z\"/>\n      <path d=\"M358.6 348.6h3.2v11h-3.2z\"/>\n      <path d=\"M358.6 348.6h3.2v11h-3.2z\"/>\n      <path d=\"M358.6 348.6h3.2v11h-3.2zm-38.1 0h3.3v11h-3.3zm27.9 0h3.3v11h-3.3zm-13.8 0h3.3v11h-3.3z\"/>\n      <path d=\"M350.7 356.3v3.3H336v-3.3zm1-8.5v3.3h-9.3v-3.3z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M398.6 340h47.6v3.3h-47.6zm7.1 16.4h3.3v3.2h-3.3zm40.6-.1v3.3h-9.5v-3.3zm5.1-16.3h3.3v19.6h-3.3z\"/>\n      <path d=\"M470.3 356.3v3.3h-18v-3.3zm-33.5-7.6h3.3v10.9h-3.3z\"/>\n      <path d=\"M467.6 340h3.3v19.6h-3.3zm-8.1 0h3.2v19.6h-3.2zm-43.4 7.8v3.3h-17.4v-3.3zm38 0v3.3h-17.3v-3.3z\"/>\n      <path d=\"M436.8 348.6h3.3v11h-3.3z\"/>\n      <path d=\"M436.8 348.6h3.3v11h-3.3z\"/>\n      <path d=\"M436.8 348.6h3.3v11h-3.3zm-38 0h3.2v11h-3.3zm27.8 0h3.3v11h-3.3zm-13.8 0h3.3v11h-3.3z\"/>\n      <path d=\"M429 356.3v3.3h-14.7v-3.3zm.9-8.5v3.3h-9.3v-3.3z\"/>\n    </g>\n    <path fill=\"#239f40\" d=\"M0 0h868.1v163H0z\"/>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M477.3 340h47.5v3.3h-47.5zm7.1 16.4h3.3v3.2h-3.3zm40.6-.1v3.3h-9.5v-3.3zm5-16.3h3.4v19.6H530z\"/>\n      <path d=\"M549 356.3v3.3h-18v-3.3zm-33.5-7.6h3.2v10.9h-3.2z\"/>\n      <path d=\"M546.3 340h3.3v19.6h-3.3zm-8.1 0h3.2v19.6h-3.2zm-43.4 7.8v3.3h-17.4v-3.3zm38 0v3.3h-17.3v-3.3z\"/>\n      <path d=\"M515.5 348.6h3.2v11h-3.2z\"/>\n      <path d=\"M515.5 348.6h3.2v11h-3.2z\"/>\n      <path d=\"M515.5 348.6h3.2v11h-3.2zm-38.1 0h3.3v11h-3.3zm27.9 0h3.3v11h-3.3zm-13.8 0h3.3v11h-3.3z\"/>\n      <path d=\"M507.6 356.3v3.3h-14.7v-3.3zm1-8.5v3.3h-9.3v-3.3z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M555.5 340h47.6v3.3h-47.6zm7.1 16.4h3.3v3.2h-3.3zm40.6-.1v3.3h-9.5v-3.3zm5.1-16.3h3.3v19.6h-3.3z\"/>\n      <path d=\"M627.2 356.3v3.3h-18v-3.3zm-33.5-7.6h3.3v10.9h-3.3z\"/>\n      <path d=\"M624.6 340h3.2v19.6h-3.2zm-8.2 0h3.3v19.6h-3.3zm-43.4 7.8v3.3h-17.4v-3.3zm38 0v3.3h-17.3v-3.3z\"/>\n      <path d=\"M593.7 348.6h3.3v11h-3.3z\"/>\n      <path d=\"M593.7 348.6h3.3v11h-3.3z\"/>\n      <path d=\"M593.7 348.6h3.3v11h-3.3zm-38 0h3.2v11h-3.3zm27.8 0h3.3v11h-3.3zm-13.8 0h3.3v11h-3.3z\"/>\n      <path d=\"M585.8 356.3v3.3h-14.6v-3.3zm1-8.5v3.3h-9.3v-3.3z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M633.8 340h47.5v3.3h-47.5zm7 16.4h3.3v3.2h-3.3zm40.6-.1v3.3H672v-3.3zm5.1-16.3h3.3v19.6h-3.3z\"/>\n      <path d=\"M705.5 356.3v3.3h-18v-3.3zm-33.6-7.6h3.3v10.9h-3.3z\"/>\n      <path d=\"M702.8 340h3.3v19.6h-3.3zm-8.2 0h3.3v19.6h-3.3zm-43.4 7.8v3.3h-17.4v-3.3zm38 0v3.3H672v-3.3z\"/>\n      <path d=\"M672 348.6h3.2v11h-3.3z\"/>\n      <path d=\"M672 348.6h3.2v11h-3.3z\"/>\n      <path d=\"M672 348.6h3.2v11h-3.3zm-38.2 0h3.3v11h-3.3zm28 0h3.2v11h-3.3zm-13.9 0h3.3v11h-3.3z\"/>\n      <path d=\"M664 356.3v3.3h-14.6v-3.3zm1-8.5v3.3h-9.3v-3.3z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M712.4 340H760v3.3h-47.6zm7.1 16.4h3.3v3.2h-3.3zm40.6-.1v3.3h-9.5v-3.3zm5.1-16.3h3.3v19.6h-3.3z\"/>\n      <path d=\"M784.1 356.3v3.3h-18v-3.3zm-33.5-7.6h3.3v10.9h-3.3z\"/>\n      <path d=\"M781.5 340h3.2v19.6h-3.2zm-8.2 0h3.3v19.6h-3.3zm-43.4 7.8v3.3h-17.4v-3.3zm38 0v3.3h-17.3v-3.3z\"/>\n      <path d=\"M750.6 348.6h3.3v11h-3.3z\"/>\n      <path d=\"M750.6 348.6h3.3v11h-3.3z\"/>\n      <path d=\"M750.6 348.6h3.3v11h-3.3zm-38 0h3.2v11h-3.3zm27.8 0h3.3v11h-3.3zm-13.8 0h3.3v11h-3.3z\"/>\n      <path d=\"M742.7 356.3v3.3h-14.6v-3.3zm1-8.5v3.3h-9.3v-3.3z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M8 340h47.5v3.3H7.9zm7 16.4h3.3v3.2H15zm40.6-.1v3.3H46v-3.3zm5.1-16.3H64v19.6h-3.3z\"/>\n      <path d=\"M79.6 356.3v3.3h-18v-3.3zm-33.5-7.6h3.3v10.9H46z\"/>\n      <path d=\"M77 340h3.2v19.6H77zm-8.2 0H72v19.6h-3.2zm-43.4 7.8v3.3H8v-3.3zm38 0v3.3H46.1v-3.3z\"/>\n      <path d=\"M46 348.6h3.4v11H46z\"/>\n      <path d=\"M46 348.6h3.4v11H46z\"/>\n      <path d=\"M46 348.6h3.4v11H46zm-38 0h3.3v11H8zm28 0h3.2v11h-3.3zm-14 0h3.4v11H22z\"/>\n      <path d=\"M38.2 356.3v3.3H23.5v-3.3zm1-8.5v3.3h-9.3v-3.3z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M165 139h47.6v3.2H165zm7.1 16.3h3.3v3.2H172zm40.6 0v3.2h-9.5v-3.3zm5.1-16.3h3.3v19.5h-3.3z\"/>\n      <path d=\"M236.7 155.2v3.3h-18v-3.3zm-33.5-7.6h3.3v11h-3.3z\"/>\n      <path d=\"M234 139h3.3v19.5h-3.2zm-8.1 0h3.2v19.5H226zm-43.4 7.7v3.3H165v-3.2zm38 0v3.3h-17.3v-3.2z\"/>\n      <path d=\"M203.2 147.6h3.3v11h-3.3z\"/>\n      <path d=\"M203.2 147.6h3.3v11h-3.3z\"/>\n      <path d=\"M203.2 147.6h3.3v11h-3.3zm-38 0h3.2v11H165zm27.8 0h3.3v11H193zm-13.8 0h3.3v11h-3.3z\"/>\n      <path d=\"M195.3 155.2v3.3h-14.7v-3.3zm1-8.4v3.2H187v-3.2z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M87 139h47.5v3.2H86.9zm7 16.3h3.3v3.2H94zm40.6 0v3.2h-9.5v-3.3zm5.1-16.3h3.3v19.5h-3.3z\"/>\n      <path d=\"M158.6 155.2v3.3h-18v-3.3zm-33.5-7.6h3.3v11H125z\"/>\n      <path d=\"M156 139h3.2v19.5H156zm-8.2 0h3.3v19.5h-3.3zm-43.4 7.7v3.3H87v-3.2zm38 0v3.3h-17.3v-3.2z\"/>\n      <path d=\"M125.1 147.6h3.3v11H125z\"/>\n      <path d=\"M125.1 147.6h3.3v11H125z\"/>\n      <path d=\"M125.1 147.6h3.3v11H125zm-38 0h3.2v11H87zm27.8 0h3.3v11H115zm-13.8 0h3.3v11H101z\"/>\n      <path d=\"M117.2 155.2v3.3h-14.6v-3.3zm1-8.4v3.2H109v-3.2z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M242.5 139H290v3.2h-47.5zm7 16.3h3.3v3.2h-3.2zm40.6 0v3.2h-9.5v-3.3zm5.1-16.3h3.3v19.5h-3.3z\"/>\n      <path d=\"M314.2 155.2v3.3h-18v-3.3zm-33.6-7.6h3.3v11h-3.3z\"/>\n      <path d=\"M311.5 139h3.3v19.5h-3.3zm-8.2 0h3.3v19.5h-3.3zm-43.4 7.7v3.3h-17.3v-3.2zm38 0v3.3h-17.3v-3.2z\"/>\n      <path d=\"M280.6 147.6h3.3v11h-3.3z\"/>\n      <path d=\"M280.6 147.6h3.3v11h-3.3z\"/>\n      <path d=\"M280.6 147.6h3.3v11h-3.3zm-38 0h3.2v11h-3.2zm27.9 0h3.2v11h-3.2zm-13.9 0h3.3v11h-3.3z\"/>\n      <path d=\"M272.8 155.2v3.3H258v-3.3zm1-8.4v3.2h-9.4v-3.2z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M789.3 139h47.5v3.2h-47.5zm7 16.3h3.3v3.2h-3.2zm40.6 0v3.2h-9.5v-3.3zm5.2-16.3h3.2v19.5h-3.2z\"/>\n      <path d=\"M861 155.2v3.3h-18v-3.3zm-33.6-7.6h3.3v11h-3.3z\"/>\n      <path d=\"M858.3 139h3.3v19.5h-3.3zm-8.2 0h3.3v19.5H850zm-43.4 7.7v3.3h-17.3v-3.2zm38 0v3.3h-17.3v-3.2z\"/>\n      <path d=\"M827.4 147.6h3.3v11h-3.3z\"/>\n      <path d=\"M827.4 147.6h3.3v11h-3.3z\"/>\n      <path d=\"M827.4 147.6h3.3v11h-3.3zm-38 0h3.2v11h-3.2zm27.9 0h3.3v11h-3.3zm-13.8 0h3.2v11h-3.3z\"/>\n      <path d=\"M819.6 155.2v3.3h-14.7v-3.3zm1-8.4v3.2h-9.4v-3.2z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M320.4 139h47.5v3.2h-47.5zm7.1 16.3h3.3v3.2h-3.3zm40.6 0v3.2h-9.5v-3.3zm5-16.3h3.3v19.5h-3.2z\"/>\n      <path d=\"M392.1 155.2v3.3h-18v-3.3zm-33.5-7.6h3.2v11h-3.2z\"/>\n      <path d=\"M389.4 139h3.3v19.5h-3.3zm-8.1 0h3.2v19.5h-3.3zm-43.5 7.7v3.3h-17.3v-3.2zm38.1 0v3.3h-17.3v-3.2z\"/>\n      <path d=\"M358.6 147.6h3.2v11h-3.2z\"/>\n      <path d=\"M358.6 147.6h3.2v11h-3.2z\"/>\n      <path d=\"M358.6 147.6h3.2v11h-3.2zm-38.1 0h3.3v11h-3.3zm27.9 0h3.3v11h-3.3zm-13.8 0h3.3v11h-3.3z\"/>\n      <path d=\"M350.7 155.2v3.3H336v-3.3zm1-8.4v3.2h-9.3v-3.2z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M398.6 139h47.6v3.2h-47.6zm7.1 16.3h3.3v3.2h-3.3zm40.6 0v3.2h-9.5v-3.3zm5.1-16.3h3.3v19.5h-3.3z\"/>\n      <path d=\"M470.3 155.2v3.3h-18v-3.3zm-33.5-7.6h3.3v11h-3.3z\"/>\n      <path d=\"M467.6 139h3.3v19.5h-3.3zm-8.1 0h3.2v19.5h-3.2zm-43.4 7.7v3.3h-17.4v-3.2zm38 0v3.3h-17.3v-3.2z\"/>\n      <path d=\"M436.8 147.6h3.3v11h-3.3z\"/>\n      <path d=\"M436.8 147.6h3.3v11h-3.3z\"/>\n      <path d=\"M436.8 147.6h3.3v11h-3.3zm-38 0h3.2v11h-3.3zm27.8 0h3.3v11h-3.3zm-13.8 0h3.3v11h-3.3z\"/>\n      <path d=\"M429 155.2v3.3h-14.7v-3.3zm.9-8.4v3.2h-9.3v-3.2z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M477.3 139h47.5v3.2h-47.5zm7.1 16.3h3.3v3.2h-3.3zm40.6 0v3.2h-9.5v-3.3zm5-16.3h3.4v19.5H530z\"/>\n      <path d=\"M549 155.2v3.3h-18v-3.3zm-33.5-7.6h3.2v11h-3.2z\"/>\n      <path d=\"M546.3 139h3.3v19.5h-3.3zm-8.1 0h3.2v19.5h-3.2zm-43.4 7.7v3.3h-17.4v-3.2zm38 0v3.3h-17.3v-3.2z\"/>\n      <path d=\"M515.5 147.6h3.2v11h-3.2z\"/>\n      <path d=\"M515.5 147.6h3.2v11h-3.2z\"/>\n      <path d=\"M515.5 147.6h3.2v11h-3.2zm-38.1 0h3.3v11h-3.3zm27.9 0h3.3v11h-3.3zm-13.8 0h3.3v11h-3.3z\"/>\n      <path d=\"M507.6 155.2v3.3h-14.7v-3.3zm1-8.4v3.2h-9.3v-3.2z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M555.5 139h47.6v3.2h-47.6zm7.1 16.3h3.3v3.2h-3.3zm40.6 0v3.2h-9.5v-3.3zm5.1-16.3h3.3v19.5h-3.3z\"/>\n      <path d=\"M627.2 155.2v3.3h-18v-3.3zm-33.5-7.6h3.3v11h-3.3z\"/>\n      <path d=\"M624.6 139h3.2v19.5h-3.2zm-8.2 0h3.3v19.5h-3.3zm-43.4 7.7v3.3h-17.4v-3.2zm38 0v3.3h-17.3v-3.2z\"/>\n      <path d=\"M593.7 147.6h3.3v11h-3.3z\"/>\n      <path d=\"M593.7 147.6h3.3v11h-3.3z\"/>\n      <path d=\"M593.7 147.6h3.3v11h-3.3zm-38 0h3.2v11h-3.3zm27.8 0h3.3v11h-3.3zm-13.8 0h3.3v11h-3.3z\"/>\n      <path d=\"M585.8 155.2v3.3h-14.6v-3.3zm1-8.4v3.2h-9.3v-3.2z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M633.8 139h47.5v3.2h-47.5zm7 16.3h3.3v3.2h-3.3zm40.6 0v3.2H672v-3.3zm5.1-16.3h3.3v19.5h-3.3z\"/>\n      <path d=\"M705.5 155.2v3.3h-18v-3.3zm-33.6-7.6h3.3v11h-3.3z\"/>\n      <path d=\"M702.8 139h3.3v19.5h-3.3zm-8.2 0h3.3v19.5h-3.3zm-43.4 7.7v3.3h-17.4v-3.2zm38 0v3.3H672v-3.2z\"/>\n      <path d=\"M672 147.6h3.2v11h-3.3z\"/>\n      <path d=\"M672 147.6h3.2v11h-3.3z\"/>\n      <path d=\"M672 147.6h3.2v11h-3.3zm-38.2 0h3.3v11h-3.3zm28 0h3.2v11h-3.3zm-13.9 0h3.3v11h-3.3z\"/>\n      <path d=\"M664 155.2v3.3h-14.6v-3.3zm1-8.4v3.2h-9.3v-3.2z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M712.4 139H760v3.2h-47.6zm7.1 16.3h3.3v3.2h-3.3zm40.6 0v3.2h-9.5v-3.3zm5.1-16.3h3.3v19.5h-3.3z\"/>\n      <path d=\"M784.1 155.2v3.3h-18v-3.3zm-33.5-7.6h3.3v11h-3.3z\"/>\n      <path d=\"M781.5 139h3.2v19.5h-3.2zm-8.2 0h3.3v19.5h-3.3zm-43.4 7.7v3.3h-17.4v-3.2zm38 0v3.3h-17.3v-3.2z\"/>\n      <path d=\"M750.6 147.6h3.3v11h-3.3z\"/>\n      <path d=\"M750.6 147.6h3.3v11h-3.3z\"/>\n      <path d=\"M750.6 147.6h3.3v11h-3.3zm-38 0h3.2v11h-3.3zm27.8 0h3.3v11h-3.3zm-13.8 0h3.3v11h-3.3z\"/>\n      <path d=\"M742.7 155.2v3.3h-14.6v-3.3zm1-8.4v3.2h-9.3v-3.2z\"/>\n    </g>\n    <g fill=\"#fff\" stroke-width=\"1pt\">\n      <path d=\"M8 139h47.5v3.2H7.9zm7 16.3h3.3v3.2H15zm40.6 0v3.2H46v-3.3zm5.1-16.3H64v19.5h-3.3z\"/>\n      <path d=\"M79.6 155.2v3.3h-18v-3.3zm-33.5-7.6h3.3v11H46z\"/>\n      <path d=\"M77 139h3.2v19.5H77zm-8.2 0H72v19.5h-3.2zm-43.4 7.7v3.3H8v-3.2zm38 0v3.3H46.1v-3.2z\"/>\n      <path d=\"M46 147.6h3.4v11H46z\"/>\n      <path d=\"M46 147.6h3.4v11H46z\"/>\n      <path d=\"M46 147.6h3.4v11H46zm-38 0h3.3v11H8zm28 0h3.2v11h-3.3zm-14 0h3.4v11H22z\"/>\n      <path d=\"M38.2 155.2v3.3H23.5v-3.3zm1-8.4v3.2h-9.3v-3.2z\"/>\n    </g>\n    <path fill=\"#d90000\" d=\"M119.3 329h5.9v10h-5.9zm155.5 0h5.9v10h-5.9zM0 329h5.8v10H0zm78.9 0h5.9v10h-5.9zm78.4 0h5.8v10h-5.8zm38.8 0h5.8v10h-5.8zm39.5 0h6v10h-6zm78 0h5.9v10h-5.9zm196.8 0h5.8v10h-5.8zm-157.2 0h5.9v10h-5.9zm38.8 0h5.9v10H392zm39.2 0h5.8v10h-5.8zm39.2 0h5.8v10h-5.8zm313 0h6v10h-6zm-235 0h5.8v10h-5.9zm39.5 0h5.9v10h-5.9zm40 0h5.9v10h-5.9zm37.6 0h5.9v10h-5.9zm40 0h5.9v10h-6zm39.2 0h5.8v10h-5.8zm116 0h5.8v10h-5.9zm-37.6 0h5.8v10h-5.8zm-783.8 0h5.9v10h-5.9z\"/>\n    <path fill=\"#239e3f\" d=\"M119.3 157.6h5.9v10.1h-5.9zm155.5 0h5.9v10.1h-5.9zM0 157.6h5.8v10.1H0zm78.9 0h5.9v10.1h-5.9zm78.4 0h5.8v10.1h-5.8zm38.8 0h5.8v10.1h-5.8zm39.5 0h6v10.1h-6zm78 0h5.9v10.1h-5.9zm196.8 0h5.8v10.1h-5.8zm-157.2 0h5.9v10.1h-5.9zm38.8 0h5.9v10.1H392zm39.2 0h5.8v10.1h-5.8zm39.2 0h5.8v10.1h-5.8zm313 0h6v10.1h-6zm-235 0h5.8v10.1h-5.9zm39.5 0h5.9v10.1h-5.9zm40 0h5.9v10.1h-5.9zm37.6 0h5.9v10.1h-5.9zm40 0h5.9v10.1h-6zm39.2 0h5.8v10.1h-5.8zm116 0h5.8v10.1h-5.9zm-37.6 0h5.8v10.1h-5.8zm-783.8 0h5.9v10.1h-5.9z\"/>\n    <g fill=\"#da0000\">\n      <path d=\"M457 191.4c8.3 10 33.5 65.5-15.2 101.9-22.9 17.2-8.7 18-8 21 36.8-19.6 48.8-46 48.5-69.8s-12.8-44.6-25.2-53.1z\"/>\n      <path d=\"M462 188.8a71 71 0 0 1 15 108.8c26.4-5.8 60-83.7-15.2-108.8zm-55.9 0a71 71 0 0 0-15 108.8c-26.5-5.8-60.1-83.7 15-108.8\"/>\n      <path d=\"M411 191.4c-8.2 10-33.5 65.5 15.2 101.9 22.9 17.2 8.7 18 8 21-36.7-19.6-48.8-46-48.5-69.8s12.9-44.6 25.3-53.1\"/>\n      <path d=\"M480.7 309.2a102 102 0 0 1-46-9c2.2 4.3 4 7 6.3 11.4 12.8 1.1 30.5 2.6 39.7-2.4m-92 0c14.4.2 32.6-2 46-9-2.2 4.3-4 7-6.3 11.4-12.8 1.1-30.5 2.6-39.7-2.4m26.4-134.4c3 7.7 10.6 8.9 18.8 4.3 6 3.6 15.2 3.8 18.4-4 2.4 19.2-17.8 14.7-18.5 11-7.5 7.2-21.5 3-18.7-11.3\"/>\n      <path d=\"m434.4 321.3 7.6-8.7 1-116.4-9-8-9 7.6 1.8 117.2z\"/>\n    </g>\n  </g>\n</svg>","IQ":"<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"flag-icons-iq\" viewBox=\"0 0 512 512\">\n  <path fill=\"#fff\" d=\"M0 170.7h512v170.6H0z\"/>\n  <path fill=\"#ce1126\" d=\"M0 0h512v170.7H0z\"/>\n  <path fill=\"#000001\" d=\"M0 341.3h512V512H0z\"/>\n  <g fill=\"#007a3d\" transform=\"translate(-276.6 -99)scale(1.8686)\">\n    <path d=\"m325.5 173.2-1.4-1q-.6-.7 1.2-.2 3.3 1 5.3-.8l1.3-1.1 1.5.7q1.5.8 2 .7c.7-.2 2.1-2 2-2.6 0-.7.6-.5 1 .3.6 1.6-.3 3.5-2 3.9q-1 .3-2.6-.3c-1.4-.5-1.7-.5-2.4 0a5 5 0 0 1-5.9.4m5.8-5.3a8 8 0 0 1-1-4q.1-.9.8-.6c1 .3 1.2 1 1 3q0 2.7-.8 1.6m-67.6-1.9c-.1 1.3 2.4 4.6 3.5 5.2-.8.3-1.7.2-2.4.5-4 4-18.4 18-21 21.4 7.8.2 16.4-.1 23.7-.4 0-5.3 5-5.6 8.4-7.5 1.7 2.7 6 2.5 6.6 6.6v17.6H216a9.7 9.7 0 0 1-12.3 7.5c2-2 5.4-2.8 6.6-5.7 1-6.4-2-10.3-4-14a24 24 0 0 0 7-3.6c-2.3 7 6.2 6.3 12.4 6.1.2-2.4.1-5.2-1.7-5.6 2.3-.9 2.7-1.2 6.6-4.4v9.6l46.1-.1c0-3 .8-7.9-1.6-7.9-2.2 0 0 6.2-1.8 6.2h-35.7v-6c1.5-1.6 1.3-1.5 11.6-11.8 1-1 8.3-7.6 14.6-13.7zm89.1-.3c2.5 1.4 4.5 3.2 7.5 4-.3 1.3-1.5 1.8-1.8 3.1v27c3.4.7 4.2-1.3 5.8-2.3.4 4.3 3.2 8.5 3 12h-14.5zm-19.4 14.5s5.3-4.5 5.3-4.7V199h3.8l-.1-26.3c1.5-1.6 4.6-3.8 5.3-5.4v42h-33.4c-.5-8.7-.6-17.7 9.6-15.8V190c-.3-.6-.9.1-1-.7 1.6-1.6 2.1-2 6.5-5.8l.1 15.5h3.9zm-12.6 18.6c.7 1 3.2 1 3-.8-.3-1.5-3.5-1-3 .8\"/>\n    <circle cx=\"224\" cy=\"214.4\" r=\"2\"/>\n    <path d=\"M287 165.8c2.5 1.3 4.5 3.2 7.6 4-.4 1.2-1.5 1.7-1.8 3v27c3.4.7 4.1-1.2 5.7-2.3.5 4.3 3.2 8.6 3.1 12H287z\"/>\n  </g>\n</svg>","MM":"<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" id=\"flag-icons-mm\" viewBox=\"0 0 512 512\">\n  <path fill=\"#fecb00\" d=\"M0 0h512v512H0z\"/>\n  <path fill=\"#34b233\" d=\"M0 170.7h512V512H0z\"/>\n  <path fill=\"#ea2839\" d=\"M0 341.3h512V512H0z\"/>\n  <path id=\"mm-a\" fill=\"#fff\" stroke-width=\"188.7\" d=\"M312.6 274H199.4L256 85.3Z\"/>\n  <use xlink:href=\"#mm-a\" width=\"100%\" height=\"100%\" transform=\"rotate(-144 256 274)\"/>\n  <use xlink:href=\"#mm-a\" width=\"100%\" height=\"100%\" transform=\"rotate(-72 256 274)\"/>\n  <use xlink:href=\"#mm-a\" width=\"100%\" height=\"100%\" transform=\"rotate(72 256 274)\"/>\n  <use xlink:href=\"#mm-a\" width=\"100%\" height=\"100%\" transform=\"rotate(144 256 274)\"/>\n</svg>","KP":"<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"flag-icons-kp\" viewBox=\"0 0 512 512\">\n  <defs>\n    <clipPath id=\"kp-a\">\n      <path fill-opacity=\".7\" d=\"M92.2 7.8h593.6v485.5H92.2z\"/>\n    </clipPath>\n  </defs>\n  <g fill-rule=\"evenodd\" clip-path=\"url(#kp-a)\" transform=\"matrix(.86254 0 0 1.0546 -79.5 -8.3)\">\n    <path fill=\"#fff\" stroke=\"#000\" stroke-width=\"1.1\" d=\"M991.8 492.9H4.2V8.4h987.6z\"/>\n    <path fill=\"#3e5698\" d=\"M991.8 405.2H4.2V493h987.6z\"/>\n    <path fill=\"#c60000\" d=\"M991.8 384.9H4.2V116.4h987.6z\"/>\n    <path fill=\"#3e5698\" d=\"M991.8 8.4H4.2V96h987.6z\"/>\n    <path fill=\"#fff\" d=\"M473 250.7c0 60.1-61.5 108.9-137.4 108.9S198 310.8 198 250.6c0-60.1 61.6-108.9 137.6-108.9S473 190.5 473 250.7\"/>\n    <path fill=\"#c40000\" d=\"m402.9 326.8-66.1-38.6-67.1 39 26.3-62.8-66.1-38.5 82.4-.3 26.2-63 24.5 62.8 82.4-.4-67.2 39z\"/>\n  </g>\n</svg>","RU":"<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"flag-icons-ru\" viewBox=\"0 0 512 512\">\n  <path fill=\"#fff\" d=\"M0 0h512v170.7H0z\"/>\n  <path fill=\"#0039a6\" d=\"M0 170.7h512v170.6H0z\"/>\n  <path fill=\"#d52b1e\" d=\"M0 341.3h512V512H0z\"/>\n</svg>","SO":"<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"flag-icons-so\" viewBox=\"0 0 512 512\">\n  <defs>\n    <clipPath id=\"so-a\">\n      <path fill-opacity=\".7\" d=\"M177.2 0h708.6v708.7H177.2z\"/>\n    </clipPath>\n  </defs>\n  <g fill-rule=\"evenodd\" clip-path=\"url(#so-a)\" transform=\"translate(-128)scale(.72249)\">\n    <path fill=\"#40a6ff\" d=\"M0 0h1063v708.7H0z\"/>\n    <path fill=\"#fff\" d=\"m643 527.6-114.3-74-113.6 74.8 42.3-121.5-113.5-75 140.4-1 43.5-121.1 44.5 120.8 140.3.1-112.9 75.7z\"/>\n  </g>\n</svg>","SS":"<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"flag-icons-ss\" viewBox=\"0 0 512 512\">\n  <path fill=\"#078930\" d=\"M0 358.4h512V512H0z\"/>\n  <path fill=\"#fff\" d=\"M0 153.6h512v204.8H0z\"/>\n  <path fill=\"#000001\" d=\"M0 0h512v153.6H0z\"/>\n  <path fill=\"#da121a\" d=\"M0 179.2h512v153.6H0z\"/>\n  <path fill=\"#0f47af\" d=\"m0 0 433 256L0 512z\"/>\n  <path fill=\"#fcdd09\" d=\"M209 207.8 64.4 256l144.8 48.1-89.5-126v155.8z\"/>\n</svg>","SD":"<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"flag-icons-sd\" viewBox=\"0 0 512 512\">\n  <defs>\n    <clipPath id=\"sd-a\">\n      <path fill-opacity=\".7\" d=\"M0 0h496v496H0z\"/>\n    </clipPath>\n  </defs>\n  <g fill-rule=\"evenodd\" stroke-width=\"1pt\" clip-path=\"url(#sd-a)\" transform=\"scale(1.0321)\">\n    <path fill=\"#000001\" d=\"M0 330.7h992.1v165.4H0z\"/>\n    <path fill=\"#fff\" d=\"M0 165.3h992.1v165.4H0z\"/>\n    <path fill=\"red\" d=\"M0 0h992.9v165.4H0z\"/>\n    <path fill=\"#009a00\" d=\"M0 0v496l330.7-248z\"/>\n  </g>\n</svg>","SY":"<svg xmlns=\"http://www.w3.org/2000/svg\" xml:space=\"preserve\" id=\"flag-icons-sy\" viewBox=\"0 0 512 512\">\n  <path d=\"M0 0h512v512H0Z\"/>\n  <path fill=\"#fff\" d=\"M0 0h512v341.3H0Z\"/>\n  <path fill=\"#007a3d\" d=\"M0 0h512v170.7H0Z\"/>\n  <path fill=\"#ce1126\" d=\"M26.3 317.9 67.2 192 108 317.9 1 240h132.4m270.5 77.8L445 192l40.8 125.9-107-77.8H511m-295.9 77.8L256 192l40.9 125.9-107-77.8h132.3\"/>\n</svg>","UA":"<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"flag-icons-ua\" viewBox=\"0 0 512 512\">\n  <g fill-rule=\"evenodd\" stroke-width=\"1pt\">\n    <path fill=\"gold\" d=\"M0 0h512v512H0z\"/>\n    <path fill=\"#0057b8\" d=\"M0 0h512v256H0z\"/>\n  </g>\n</svg>","VU":"<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" id=\"flag-icons-vu\" viewBox=\"0 0 512 512\">\n  <path d=\"M0 0h512v512H0z\"/>\n  <path fill=\"#d21034\" d=\"M0 0h512v213.3H256z\"/>\n  <path fill=\"#009543\" d=\"M0 512h512V298.7H256z\"/>\n  <path fill=\"#fdce12\" d=\"m0 32.5 251 209.3h261v28.4H251L0 479.5v-32.6L229.1 256 0 65z\"/>\n  <g fill=\"#fdce12\" transform=\"translate(-35.6 26.7)scale(.96552)\">\n    <path d=\"M106.9 283v27c23.5 0 69.7-18 69.7-76.1s-49.3-68.9-64-68.9-60.3 10.6-60.3 58c0 47.6 44.7 52 53.5 52s41.8-8 38-43.6a35.5 35.5 0 0 1-35.4 31.5c-24 0-39-17.8-39-35.4s14.6-41.2 39.9-41.2 43.8 22.5 43.8 45.1-17.8 51.5-46.2 51.5z\"/>\n    <g id=\"vu-a\">\n      <path stroke=\"#fdce12\" stroke-width=\".8\" d=\"m86.2 247.7 1.4 1s11.2-25.5 41.1-43.6c-3.8 2-23.8 12-42.5 42.6z\"/>\n      <path d=\"M89.1 243.3s-3.4-7-.4-10.2 1.7 8.3 1.7 8.3l1.3-1.9s-2-8.6.2-10.4 1.2 8.3 1.2 8.3l1.4-1.8s-1.5-8.4.7-10 .9 8 .9 8l1.6-2s-1.2-8 1.5-9.9.3 7.6.3 7.6l1.8-2s-.8-7.3 1.5-9c2.3-1.6.4 7 .4 7l1.6-1.8s-.5-6.8 1.7-8.4.2 6.5.2 6.5l1.7-1.6s-.4-6.9 2.4-8.2-.5 6.4-.5 6.4l2-1.6s.5-8 2.9-8.7c2.4-.8-1 7-1 7l1.7-1.4s.9-6.8 3.5-7.6c2.7-.9-1.6 6.2-1.6 6.2l1.7-1.3s1.9-6.8 4.4-7.6c2.4-.7-2.6 6.5-2.6 6.5l1.7-1.2s2.7-6.2 5-6.6c2.1-.4-2.6 5.1-2.6 5.1l2.1-1.2s3.5-6.4 4.8-4.5-5 4.9-5 4.9l-2 1.2s7.5-3.6 8.4-1.8-10.3 3-10.3 3l-1.8 1.2s7.5-2 6.6-.1-8.4 1.5-8.4 1.5l-1.7 1.2s7.5-1.8 6.5 0c-1 1.6-8.3 1.5-8.3 1.5l-1.8 1.5s7.3-2 6.2.3-9.4 2.1-9.4 2.1l-2 2s7.7-2.7 7-.6c-.6 2-9.4 3-9.4 3l-2 2s8.3-2.7 5.8-.2c-2.4 2.6-8.5 3.2-8.5 3.2l-2.3 3s8.2-5 7-2.2-9.2 4.7-9.2 4.7l-1.6 2s7.4-4.3 6.6-2c-.7 2.5-8.6 5-8.6 5l-1.3 1.8s8.7-5.2 8-2.5c-.8 2.6-9.1 4.5-9.1 4.5l-1 1.7s8-4.7 8-2.4c.2 2.2-9.4 4.4-9.4 4.4z\"/>\n    </g>\n    <use xlink:href=\"#vu-a\" width=\"100%\" height=\"100%\" transform=\"matrix(-1 0 0 1 220 0)\"/>\n  </g>\n</svg>"};
    function openCardCountries(){
      if(typeof PILOT_BANNED==='undefined'||typeof ccName!=='function')return;
      if(countryState)return;
      countryState={title:guideTitle.textContent,children:[...guideBody.childNodes],scroll:guideSheet.scrollTop};
      guideSheet.classList.add('terms-country-mode');
      guideTitle.textContent='Недоступные страны';guideBack.hidden=false;close.hidden=true;
      const countries=PILOT_BANNED.map(code=>({code,name:ccName(code)})).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
      const paragraph=el('p','terms-country-paragraph');
      countries.forEach(({code,name},i)=>{
        const item=el('span','terms-country-item');
        const flag=el('img','terms-country-flag');flag.alt='';flag.width=16;flag.height=16;flag.setAttribute('aria-hidden','true');flag.dataset.countryCode=code;
        flag.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(countryFlagSvg[code]);
        const label=el('span','terms-country-name',name);
        item.append(flag,label,document.createTextNode(i===countries.length-1?'.':','));
        if(i)paragraph.append(document.createTextNode(' '));
        paragraph.append(item);
      });
      guideBody.replaceChildren(paragraph);
      guideBody.scrollTop=0;guideSheet.scrollTop=0;guideBack.focus({preventScroll:true});
    }
    guideBody.addEventListener('click',ev=>{
      if(ev.target.closest('[data-terms-countries]')){ev.preventDefault();ev.stopPropagation();openCardCountries();}
    });
    guideBody.addEventListener('keydown',ev=>{
      if(ev.target.closest('[data-terms-countries]')&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();openCardCountries();}
    });
    const restrictionTrigger=guide(cardPane,'card-restrictions','Условия и ограничения',usageSource,null);
    restrictionTrigger.remove();
    const moving=cardNodes.filter(n=>n!==backLink&&n!==backHeading&&n!==restrictionsHeading&&n!==restrictions);
    const anchors=moving.map(n=>{const a=document.createComment('terms-card');n.before(a);return a;});
    const cardSegNode=cardWrap.querySelector('#tf-seg'),cardSubNode=cardWrap.querySelector('#tf-sub');
    const cardNote=moving.find(n=>n.matches('.note'));
    const qrTable=el('div','tbl');qrTable.dataset.termsQrTariff='1';
    function tariffRow(label,value,caption){
      const row=el('div','rl'),left=el('span','',label);
      if(caption)left.append(el('i','',caption));
      row.append(left,el('b','',value));return row;
    }
    // Reference snapshot from the user's open alt.vu card-tariff page.
    // The QR exchange rate is illustrative, not a live quote.
    qrTable.append(tariffRow('Где работает','Любой QR СБП'),tariffRow('Лимит на операцию','100—100 000 ₽'),tariffRow('Курс','1 $ = 85.43 ₽'));
    qrPane.append(qrTable);
    const cardTypes=[['plastic','Пластик'],['travel','Путешествия'],['online','Онлайн']];
    function cardIcon(key){
      const art=document.querySelector('#c-new [data-ntype="'+key+'"] .ri svg');
      const copy=art?.cloneNode(true);
      if(copy){copy.setAttribute('aria-hidden','true');copy.setAttribute('stroke','currentColor');}
      return copy;
    }
    // Prices and stated use cases: original app's "Новая карта" screen.
    const cardPrices={plastic:'100 $',travel:'25 $',online:'5 $'};
    const tariffHeading=moving.find(n=>n.matches('.gt')&&n.textContent.trim()==='Тарифы');
    const tariffTable=tariffHeading?.nextElementSibling?.matches('.tbl')?tariffHeading.nextElementSibling:null;
    // Original tables are adjacent in cardNodes, but moving nodes have comment anchors.
    const costTable=tariffTable||cardNodes[cardNodes.indexOf(tariffHeading)+1];
    const limitHeading=cardNodes.find(n=>n.matches('.gt')&&n.textContent.trim()==='Лимиты эмитента');
    const limitTable=cardNodes[cardNodes.indexOf(limitHeading)+1];
    const limitLabel=limitTable?.querySelector('.rl > span')?.firstChild;
    const originalLimitLabel=limitLabel?.textContent;
    const limitLink=el('button','lnk terms-limit-link','Поднять до 80 000 $');
    const limitLinkText=el('span','','Поднять до 80 000 $');
    limitLink.replaceChildren(limitLinkText);
    const raiseArrow=document.createElementNS('http://www.w3.org/2000/svg','svg');
    raiseArrow.setAttribute('viewBox','0 0 24 24');raiseArrow.setAttribute('fill','none');raiseArrow.setAttribute('stroke','currentColor');raiseArrow.setAttribute('stroke-width','1.8');raiseArrow.setAttribute('stroke-linecap','round');raiseArrow.setAttribute('stroke-linejoin','round');raiseArrow.setAttribute('aria-hidden','true');
    raiseArrow.innerHTML='<path d="M6 18 18 6M7 6h11v11"/>';limitLink.append(raiseArrow);
    limitLink.type='button';limitLink.hidden=true;
    limitLink.setAttribute('aria-haspopup','dialog');
    const nativeLimitRow=limitTable.querySelector('#lm-row');
    const nativeLimitHint=limitTable.querySelector('#lm-op-i');
    limitLink.addEventListener('click',()=>lmSheet(!nativeLimitRow.hidden&&lmRaised()?'lm-on':'lm-up'));
    const commissionHeading=el('div','gt','Комиссии');
    const commissionTable=el('div','tbl');commissionTable.dataset.termsCardCommissions='1';
    const commissionRows=[...(costTable?.children||[])].slice(2);
    const cashCommission=commissionRows.find(n=>n.classList.contains('pl-cash'));
    const cashCommissionCaption=cashCommission?.querySelector('i');
    const cashCommissionValue=cashCommission?.querySelector('b');
    const cashOriginalValue=cashCommissionValue?.textContent;
    const commissionAnchors=commissionRows.map(n=>{const a=document.createComment('terms-card-commission');n.before(a);return a;});

    const validCardType=k=>cardTypes.some(([key])=>key===k);
    let cardType='plastic',savedSeg='',savedIssue='',savedTabClass='',mounted=false;
    const nativeTfPaint=tfPaint;
    tfPaint=function(){
      if(!mounted)return nativeTfPaint();
      if(validCardType(tfSeg))cardType=tfSeg;else tfSeg=cardType;
      cardSegNode.hidden=false;cardSubNode.hidden=true;
      if(!cardSegNode.dataset.termsCardTabs){
        cardSegNode.replaceChildren(...cardTypes.map(([key,label])=>{
          const b=el('button','ptab');const icon=cardIcon(key);if(icon)b.append(icon);b.append(el('span','',label));b.type='button';b.setAttribute('role','tab');b.dataset.tf=key;return b;
        }));
        cardSegNode.dataset.termsCardTabs='1';
      }
      cardSegNode.querySelectorAll('[data-tf]').forEach(b=>{
        const on=b.dataset.tf===cardType;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on));
      });
      cardSubNode.textContent='Все карты используют общий баланс USD';
    };
    const nativeLmPaint=lmPaint;
    lmPaint=function(){if(mounted&&!tfSeg)tfSeg=cardType;const result=nativeLmPaint();syncCard();return result;};
    function restoreCard(){
      if(!mounted)return;
      mounted=false;
      if(cashCommissionCaption)cashCommissionCaption.hidden=false;
      if(cashCommissionValue)cashCommissionValue.textContent=cashOriginalValue;
      commissionRows.forEach((n,i)=>commissionAnchors[i].after(n));
      if(cardNote)cardNote.hidden=false;
      if(tariffHeading)tariffHeading.hidden=false;
      if(costTable)costTable.hidden=false;
      if(limitHeading)limitHeading.textContent='Лимиты эмитента';
      if(limitLabel)limitLabel.textContent=originalLimitLabel;
      limitLink.remove();
      moving.forEach((n,i)=>anchors[i].after(n));
      delete cardSegNode.dataset.termsCardTabs;
      cardSegNode.className=savedTabClass;
      if(restrictionTrigger)restrictionTrigger.hidden=true;
      tfSeg=savedSeg;
      const issue=document.getElementById('tf-issue');if(issue)issue.textContent=savedIssue;
      nativeTfPaint();
    }
    let cardPending=null;
    function mountCard(){
      if(!root.classList.contains('on')||cardPane.hidden)return;
      if(!mounted){
        savedSeg=tfSeg;savedIssue=document.getElementById('tf-issue')?.textContent||'';
        savedTabClass=cardSegNode.className;
        mounted=true;tfSeg=cardType;
        moving.forEach(n=>cardPane.append(n));
        cardSegNode.className='ptabs tf-seg';
        // Keep native price nodes for the existing renderer but do not duplicate
        // the price/capability comparison in the visible tariff pane.
        if(tariffHeading)tariffHeading.hidden=true;
        if(costTable)costTable.hidden=true;
        if(limitHeading)limitHeading.textContent='Лимиты';
        if(limitLabel){limitLabel.textContent='На операцию';limitLabel.parentElement.append(limitLink);}
        limitTable.after(commissionHeading,commissionTable);
        commissionRows.forEach(n=>commissionTable.append(n));
        if(cardNote)cardNote.hidden=true;
        if(restrictionTrigger)cardPane.append(restrictionTrigger);
      }
      cardPending=Promise.allSettled([typeof tariffFee==='function'?tariffFee():null,typeof lmLoad==='function'?lmLoad(null).then(syncCard):null]);
      syncCard();
    }
    function syncCard(){
      if(!mounted)return;
      if(restrictionTrigger)restrictionTrigger.hidden=false;
      limitLink.hidden=cardType==='online'||(nativeLimitRow.hidden&&nativeLimitHint.hidden);
      limitLinkText.textContent=!nativeLimitRow.hidden&&lmRaised()?'Повышенный лимит':'Поднять до 80 000 $';
      if(cashCommission){
        cashCommission.hidden=false;
        if(cashCommissionCaption)cashCommissionCaption.hidden=true;
        if(cashCommissionValue)cashCommissionValue.textContent=cardType==='plastic'?cashOriginalValue:'Недоступно';
      }
      onlineRestriction.hidden=cardType!=='online';
      cashRestriction.hidden=cardType==='plastic';
      // All three card products share the existing country catalogue in this prototype.
      if(countryRow)countryRow.dataset.termsCountries='1';
      const issue=document.getElementById('tf-issue');
      if(issue)issue.textContent=cardPrices[cardType];
    }
    // Cold pane loading mirrors the existing method sheet lifecycle. Preserve
    // actual DOM and data painters; never create a second tariff component.
    const skeletonDemo=new URLSearchParams(location.search).get('skeleton')==='demo';
    const panes=[dep,wd,cardPane,qrPane],ready=new Set();
    let skeletonToken=0,activeSkeleton=null,termsPending=null;
    const nativeLoadTerms=loadTerms;
    loadTerms=function(){
      if(!termsPending)termsPending=Promise.resolve().then(()=>nativeLoadTerms()).then(()=>pendingRate).finally(()=>{termsPending=null;});
      return termsPending;
    };
    function clearTermsSkeleton(success){
      skeletonToken++;
      if(!activeSkeleton)return;
      const {pane,index}=activeSkeleton;
      pane.classList.remove('terms-skeleton-loading');
      pane.inert=false;pane.removeAttribute('aria-busy');
      if(success)ready.add(index);
      activeSkeleton=null;
    }
    function startTermsSkeleton(index){
      const pane=panes[index];
      if(!pane||pane.hidden||!root.classList.contains('on'))return;
      if(activeSkeleton?.index===index)return;
      clearTermsSkeleton(false);
      if(ready.has(index)&&!skeletonDemo)return;
      const token=++skeletonToken;
      activeSkeleton={pane,index};
      pane.classList.add('terms-skeleton-loading');pane.inert=true;
      pane.setAttribute('aria-busy','true');
      const source=Promise.resolve().then(()=>index<2?loadTerms():index===2?cardPending:null).catch(()=>null);
      const pause=new Promise(resolve=>setTimeout(resolve,skeletonDemo?1500:850));
      Promise.all([source,pause]).then(()=>{
        if(token!==skeletonToken)return;
        clearTermsSkeleton(root.classList.contains('on')&&!pane.hidden);
      });
    }
    const originalTermsSeg=termsSeg;
    termsSeg=function(i){
      closeGuide();
      originalTermsSeg(i);
      cardPane.hidden=i!==2;qrPane.hidden=i!==3;
      if(i===2)mountCard();else restoreCard();
      startTermsSkeleton(i);
    };
    cardPane.addEventListener('click',()=>queueMicrotask(syncCard));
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
        clearTermsSkeleton(false);closeGuide();restoreCard();cardPane.hidden=qrPane.hidden=true;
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
