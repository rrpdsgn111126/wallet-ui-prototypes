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
      '#v-terms .terms-body>.tbl:first-of-type>.rl:first-child,#v-terms .terms-body>.box.terms-guide-box>.row:first-child{box-shadow:var(--ds-row-divider)}'+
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
      '#v-terms .terms-compare-table{width:100%;border-collapse:collapse;table-layout:fixed;font:var(--ds-type-control-regular)}'+
      '#v-terms .terms-compare-table th,#v-terms .terms-compare-table td{width:33.333%;padding:var(--ds-row-pad-block) 4px;box-sizing:border-box;vertical-align:middle;text-align:center;overflow-wrap:anywhere}'+
      '#v-terms .terms-compare-table thead th{font:var(--ds-text-body-m-strong);color:var(--ds-sem-text-primary)}'+
      '#v-terms .terms-compare-table .terms-compare-label th{width:auto;padding-bottom:0;font:var(--ds-type-row);color:var(--ds-sem-text-primary)}'+
      '#v-terms .terms-compare-table td{font:var(--ds-type-control-regular);color:var(--ds-sem-text-secondary)}'+
      '#v-terms .terms-compare-table .terms-compare-label{box-shadow:var(--ds-row-divider)}'+
      '#v-terms .terms-usage-link{display:flex;justify-content:center;margin:0 auto 16px;padding:8px 4px;border:0;background:none;cursor:pointer;font:var(--ds-text-body-m)}'+
      '#v-terms .terms-limit-link{padding:0;margin-top:4px;border:0;background:none;cursor:pointer;font:var(--ds-text-body-m);text-align:left;white-space:normal}'+
      '#v-terms #lm-row,#v-terms #lm-op-i{display:none!important}'+
      '#v-terms .terms-limit-link{display:flex;align-items:center;gap:4px;width:max-content;max-width:100%}'+
      '#v-terms .terms-limit-link svg{width:16px;height:16px;flex:none}'+
      '#v-terms .tp-card>#tf-seg .ptab{display:flex;align-items:center;justify-content:center;gap:4px}'+
      '#v-terms .ptab svg,#v-terms .terms-compare-table thead svg{width:20px;height:20px;flex:none}'+
      '#v-terms .terms-compare-table thead svg{display:block;margin:0 auto 4px}'+
      '#v-terms .terms-usage-content>.gt{margin:0 0 8px;padding-inline:var(--ds-row-pad-inline)}'+
      '#v-terms .terms-restricted-icon{position:relative}'+
      '#v-terms .terms-restricted-cross{position:absolute;right:-2px;bottom:-2px;width:13px;height:13px;border-radius:50%;display:grid;place-items:center;background:var(--n100);color:var(--ds-sem-text-primary);font-size:12px;line-height:1}'+
      '#v-terms .terms-coin-cap{display:none!important}'+
      '#v-terms .terms-guide-trigger{width:100%;background:transparent;border:0;color:inherit;font:inherit;text-align:left;cursor:pointer}'+
      '#v-terms .terms-guide-sheet{max-height:85%;overflow-y:auto}'+
      '#v-terms .terms-guide-sheet .box{margin:0 0 16px}'+
      '#v-terms .terms-compare-button{width:100%;margin:0 0 12px}'+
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
    function guide(parent,key,title,source,note){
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
        if(note){const n=note.cloneNode(true);n.removeAttribute('id');n.removeAttribute('hidden');n.removeAttribute('data-way');guideBody.append(n);}
        if(typeof sheetOpen==='function')sheetOpen(guideDim,guideSheet);else guideDim.hidden=guideSheet.hidden=false;
        close.focus({preventScroll:true});
      });
      return box;
    }
    // Keep the same live SBP table and its dynamic IDs.
    const sbpCap=dep.querySelector('.st-cap[data-way="dep-sbpboth"]');
    const sbpTable=dep.querySelector('.tbl[data-way="dep-sbp"]');
    const sbpLimit=sbpTable?.querySelector('#tf-sbp-once');
    function formatSbpLimit(){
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
    if(sbpTable&&typeof termsSbp==='function'&&window.altPreview){
      const paintSbp=termsSbp;
      let pendingRate=null;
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
      [sbpSteps[2],"Получите доллары за секунды после оплаты по курсу, зафиксированному на 15 минут"]
    ]);
    compactGuide(depGuide,[
      [cryptoSteps[1],"Выберите монету и сеть в alt.vu"],
      [sbpSteps[1],"Отправьте перевод по полученным реквизитам"],
      [walletStep,"Комиссию сети платит отправитель"],
      [cryptoSteps[0],"Зачисление за 1–3 минуты после подтверждения сети"],
      [sbpSteps[2],"Получите доллары на счёт по курсу 1 : 1"]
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
      [wdSteps[0],"Подтвердите вывод ПИН-кодом"],
      [wdSteps[1],"Отправим в сеть за 5 минут. Зачисление зависит от сети"]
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
      a.body.append(sbpTable);guide(a.body,'sbp','Как проходит пополнение',sbpGuide,null);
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
        guide(a.body,kind+'-'+coin,kind==='dep'?'Как проходит пополнение':'Как проходит вывод',source,null);
      }
    }
    // ALT.VU transfers also need their own timing information after removing the menu notes.
    if(depCommon){
      const a=accordion(dep,'dep-transfer','ALT.VU',null,'dep-transfer');
      const box=el('div','tbl');
      const fee=el('div','rl'),value=el('b','','0 %');
      fee.append(el('span','','Комиссия'),value);
      const timing=el('div','rl');timing.append(el('span','','Срок зачисления'),el('b','','Мгновенно'));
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
        timing.append(el('span','','Срок перевода'),el('b','','Мгновенно'));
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
    const balanceCondition=conditionRow(walletStep,'Все карты используют общий баланс в USD');
    const feeCondition=conditionRow(sbpSteps[1],'Комиссию и курс конвертации можно посмотреть в деталях операции');
    const usageSource=el('div','terms-usage-content');
    const usageTable=el('div','box');
    usageTable.append(balanceCondition,feeCondition);
    usageSource.append(usageTable,el('div','gt','Ограничения'),cardRestrictions);
    if(cryptoRestriction)cryptoRestriction.querySelector('.rt').textContent='Покупка криптовалюты запрещена';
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
      countryRow.querySelector('.rt').textContent='Карта не работает в России, Украине и ещё 13 странах';
      countryRow.dataset.termsCountries='1';
      delete countryRow.dataset.act;
      countryRow.setAttribute('role','button');countryRow.tabIndex=0;
    }
    function openCardCountries(){
      if(typeof PILOT_BANNED==='undefined'||typeof ccName!=='function')return;
      const caption=el('div','p','В этих странах оплата картой не пройдёт');
      const list=el('div','box');
      PILOT_BANNED.map(ccName).sort((a,b)=>a.localeCompare(b,'ru')).forEach(name=>{
        const row=el('div','row');row.append(el('div','rt',name));list.append(row);
      });
      guideBody.replaceChildren(caption,list);
      close.focus({preventScroll:true});
    }
    guideBody.addEventListener('click',ev=>{
      if(ev.target.closest('[data-terms-countries]')){ev.preventDefault();ev.stopPropagation();openCardCountries();}
    });
    guideBody.addEventListener('keydown',ev=>{
      if(ev.target.closest('[data-terms-countries]')&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();openCardCountries();}
    });
    const restrictionBox=guide(cardPane,'card-restrictions','Условия использования',usageSource,null);
    const restrictionTrigger=restrictionBox.querySelector('button');
    const linkArrow=document.querySelector('#v-topup .sheet .lnk[data-act="tariffs"] svg');
    restrictionTrigger.className='lnk terms-usage-link';
    restrictionTrigger.textContent='Условия использования';
    if(linkArrow)restrictionTrigger.append(linkArrow.cloneNode(true));
    restrictionBox.remove();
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
    qrTable.append(tariffRow('Где работает','Любой QR СБП'),tariffRow('Лимит на операцию','100—100 000 ₽'),tariffRow('Курс','1 $ = 85.43 RUB'));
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
    const capabilities=[
      ['Покупки в интернете','Да','Да','Да'],
      ['Apple Pay / Google Wallet','?','Да','Нет'],
      ['Снятие наличных','Да','Нет','Нет']
    ];
    const compareSource=el('div','terms-compare');
    const compareBox=el('div','box');
    const compareTable=el('table','terms-compare-table');
    compareTable.setAttribute('aria-label','Сравнение возможностей и стоимости карт');
    const thead=el('thead'),headRow=el('tr');
    headRow.append(...cardTypes.map(([,label])=>{
      const th=el('th');th.scope='col';const icon=cardIcon(cardTypes.find(c=>c[1]===label)[0]);if(icon)th.append(icon);th.append(el('div','',label));return th;
    }));
    thead.append(headRow);compareTable.append(thead);
    const tbody=el('tbody');
    [['Выпуск карты',...cardTypes.map(([key])=>cardPrices[key])],['Обслуживание в месяц','0 $','0 $','0 $'],...capabilities].forEach(([label,...values],index)=>{
      const labelRow=el('tr','terms-compare-label'),th=el('th','',label);
      th.colSpan=3;th.id='terms-compare-label-'+index;labelRow.append(th);
      const row=el('tr','terms-compare-values');row.setAttribute('aria-labelledby',th.id);
      values.forEach(value=>{
        const cell=el('td','',value==='Да'?'✓':value==='Нет'?'×':value);
        if(['Да','Нет','?'].includes(value))cell.setAttribute('aria-label',value==='?'?'Не подтверждено':value);
        row.append(cell);
      });
      tbody.append(labelRow,row);
    });
    compareTable.append(tbody);compareBox.append(compareTable);
    compareSource.append(compareBox,el('div','note','✓ — доступно, × — недоступно, ? — требует уточнения. Стоимость обслуживания 0 $ для виртуальных карт предварительная.'));
    const compareTrigger=guide(cardPane,'card-compare','Сравнение карт',compareSource,null);
    const compareButton=compareTrigger.querySelector('button');
    compareButton.className='btno terms-compare-button';
    compareButton.textContent='Сравнить карты';
    compareTrigger.remove();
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
    if(linkArrow)limitLink.append(linkArrow.cloneNode(true));
    limitLink.type='button';limitLink.hidden=true;
    limitLink.setAttribute('aria-haspopup','dialog');
    const nativeLimitRow=limitTable.querySelector('#lm-row');
    const nativeLimitHint=limitTable.querySelector('#lm-op-i');
    limitLink.addEventListener('click',()=>lmSheet(!nativeLimitRow.hidden&&lmRaised()?'lm-on':'lm-up'));
    const commissionHeading=el('div','gt','Комиссии');
    const commissionTable=el('div','tbl');commissionTable.dataset.termsCardCommissions='1';
    const commissionRows=[...(costTable?.children||[])].slice(2);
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
        cardPane.append(compareButton);
      }
      if(typeof tariffFee==='function')tariffFee();
      if(typeof lmLoad==='function')lmLoad(null).then(syncCard).catch(()=>{});
      syncCard();
    }
    function syncCard(){
      if(!mounted)return;
      if(restrictionTrigger)restrictionTrigger.hidden=false;
      limitLink.hidden=cardType==='online'||(nativeLimitRow.hidden&&nativeLimitHint.hidden);
      limitLinkText.textContent=!nativeLimitRow.hidden&&lmRaised()?'Повышенный лимит':'Поднять до 80 000 $';
      cardPane.querySelectorAll('.pl-cash').forEach(n=>n.hidden=cardType!=='plastic');
      onlineRestriction.hidden=cardType!=='online';
      cashRestriction.hidden=cardType==='plastic';
      if(countryRow){
        const online=cardType==='online',arrow=countryRow.querySelector('.method-chevron');
        if(arrow)arrow.hidden=online;
        if(online){delete countryRow.dataset.termsCountries;countryRow.removeAttribute('role');countryRow.removeAttribute('tabindex');}
        else{countryRow.dataset.termsCountries='1';countryRow.setAttribute('role','button');countryRow.tabIndex=0;}
      }
      const issue=document.getElementById('tf-issue');
      if(issue)issue.textContent=cardPrices[cardType];
    }
    const originalTermsSeg=termsSeg;
    termsSeg=function(i){
      closeGuide();
      originalTermsSeg(i);
      cardPane.hidden=i!==2;qrPane.hidden=i!==3;
      if(i===2)mountCard();else restoreCard();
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
        closeGuide();restoreCard();cardPane.hidden=qrPane.hidden=true;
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
