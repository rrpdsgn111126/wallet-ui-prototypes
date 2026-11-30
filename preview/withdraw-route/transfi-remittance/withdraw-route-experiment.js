/* alt.vu experiment: shared from/to route for USDT, USDC, ALT.VU.
   The established native review, PIN and local preview callbacks remain in use. */
(function(){
  'use strict';
  if(!window.altPreview || !window.PV || !document.querySelector('.phone'))return;
  // Active card preview fixture: reuse the original 13 Nov card screens
  // and handlers. All mutations are local, never sent to a provider.
  const cardApi = pvApi;
  const cardData = PV.data;
  const cardCopy = x => JSON.parse(JSON.stringify(x));
  const cardSeed = cardData['/balance'].card || {};
  let cardSerial = 1;
  const cardTypes = [
    {type:'online', fee_minor:2500},
    {type:'travel', fee_minor:2500},
    {type:'plastic', fee_minor:10000}
  ];
  const demoCards = [Object.assign({}, cardSeed, {
    id:'preview-card-1', primary:true, name:'', type:'travel',
    status:'active', frozen:false, last4:cardSeed.last4 || '9716',
    brand:'Visa', exp:cardSeed.exp || '09/29', channels:['app','email'],
    spend_day_minor:null, spend_month_minor:null
  })];
  const cardBilling = {country:'Singapore',line1:'29 Keppel Bay View',unit:'24-02',postcode:'098417'};
  function syncCardBalance(){
    cardData['/balance'].card = cardCopy(demoCards.find(c=>c.primary)||demoCards[0]||null);
  }
  function cardPayload(c){
    return {card:c||null,cards:demoCards,cards_max:5,cards_limits:{plastic:1},
      card_types:cardTypes.filter(t=>t.type!=='plastic'||!demoCards.some(x=>x.type==='plastic')),
      card_faces:!!cardData['/balance'].card_faces,billing:cardBilling,
      issue_fee_minor:2500,reissue_fee_minor:{online:2500,travel:2500,plastic:10000}};
  }
  function demoLimits(c){
    return {card_id:c.id,day_minor:c.spend_day_minor,month_minor:c.spend_month_minor,
      spent_day_minor:1961,spent_month_minor:12161,day_cap_minor:20000000};
  }
  syncCardBalance();
  pvApi = function(path,body){
    const [p,query] = String(path||'').split('?');
    if(p!=='/card'&&!p.startsWith('/card/'))return cardApi(path,body);
    const q=new URLSearchParams(query||'');
    const id=(body&&body.id)||q.get('id');
    const c=demoCards.find(x=>x.id===id)||demoCards.find(x=>x.primary)||demoCards[0];
    const ok=x=>Promise.resolve(cardCopy(x));
    const fail=slug=>Promise.reject({slug});
    if(p==='/card'&&!body)return ok(cardPayload(c));
    if(!c)return fail('card_not_found');
    if(p==='/card/secrets'&&body){
      if(!/^\d{4}$/.test(String(body.pin||''))&&!body.reauth)return fail('pin_invalid');
      // Intentionally invalid PAN, dummy CVC, never real card data.
      return ok({pan:'000000000000'+c.last4,exp:c.exp,cvc:'000',holder:'DEMO CARD',ttl:60});
    }
    if(p==='/card/freeze'&&body){
      c.frozen=!!body.on;c.status=c.frozen?'frozen':'active';
      syncCardBalance();return ok({card:c});
    }
    if(p==='/card/channels'&&body){
      c.channels=(body.channels||[]).filter(x=>['app','email','telegram'].includes(x));
      return ok({channels:c.channels});
    }
    if(p==='/card/rename'&&body){
      c.name=String(body.name||'').trim().slice(0,40);
      syncCardBalance();return ok({card:c});
    }
    if(p==='/card/spend-limits'){
      if(body){
        c.spend_day_minor=body.day_minor==null?null:Number(body.day_minor);
        c.spend_month_minor=body.month_minor==null?null:Number(body.month_minor);
        syncCardBalance();
      }
      return ok(demoLimits(c));
    }
    if(p==='/card/close'&&body){
      if(demoCards.length<2)return fail('card_not_found');
      demoCards.splice(demoCards.indexOf(c),1);
      if(c.primary)demoCards[0].primary=true;
      syncCardBalance();return ok({});
    }
    if(p==='/card/reissue'&&body&&c.type!=='plastic'){
      c.last4=String(9700+(++cardSerial));c.status='active';c.frozen=false;
      syncCardBalance();return ok({card:c});
    }
    if(p==='/card/order'&&body&&body.type!=='plastic'){
      if(demoCards.length>=5)return fail('preview');
      const n=Object.assign({},demoCards[0],{id:'preview-card-'+(++cardSerial),
        primary:false,name:String(body.name||''),type:body.type==='online'?'online':'travel',
        last4:String(9700+cardSerial),status:'active',frozen:false,
        spend_day_minor:null,spend_month_minor:null,channels:['app','email']});
      demoCards.push(n);syncCardBalance();return ok({card:n});
    }
    return cardApi(path,body);
  };
  // Populate the native card view on navigation; direct entry is optional.
  if(typeof drawCard==='function')drawCard(cardData['/balance'].card,true);
  if(typeof view!=='undefined'&&view==='card')loadCard().catch(()=>{});
  const cardQuery=new URLSearchParams(location.search);
  if(cardQuery.get('screen')==='card'&&!cardQuery.has('experiment')&&!cardQuery.has('component')){
    setTimeout(async()=>{stack.length=0;show('card',false);await afterShow('card');},0);
  }

  // Experiment-only QR link revision; no change to shared DS preview runtime.
  const sharedQrPreviewApi = pvApi;
  let receiveLinkRevision = 1;
  pvApi = function(path, body) {
    const p = String(path || '').split('?')[0];
    if(p === '/profile/qr' || p === '/profile/qr/rotate') {
      if(p.endsWith('/rotate')) receiveLinkRevision++;
      return Promise.resolve(sharedQrPreviewApi(path, body)).then(payload =>
        Object.assign({}, payload, {url: 'https://example.invalid/altvu-receive-' + receiveLinkRevision})
      );
    }
    return sharedQrPreviewApi(path, body);
  };

  // History examples for all supported methods. Data only: original groupOps,
  // opRow, openOp and openReceipt remain the sole history/detail renderers.
  window.altPreviewRestoreBankFixtures?.();
  const historyOps=PV.data['/operations'].operations;
  const historyNow=Date.now();
  let historySeq=0;
  const historyAt=min=>new Date(historyNow-min*60000).toISOString();
  function historyExample(fields,age){
    const id='pv-h'+String(++historySeq).padStart(3,'0');
    if(!historyOps.some(o=>o.id===id))historyOps.push({
      id,fee_minor:0,created_at:historyAt(age),...fields
    });
  }
  // Use the canonical network catalog, not a separately maintained list.
  for(const n of (PV.data['/networks']?.networks||[])){
    for(const incoming of [true,false]){
      if(!n[incoming?'can_deposit':'can_withdraw'])continue;
      const kind=incoming?'deposit':'withdrawal';
      if(historyOps.some(o=>o.kind===kind&&o.coin===n.coin&&o.network===n.network))continue;
      const cents=12000+historySeq*1700;
      historyExample({kind,coin:n.coin,network:n.network,
        title:(incoming?'Пополнение ':'Вывод ')+n.coin,
        status:incoming?'credited':'confirmed',amount_minor:incoming?cents:-cents-100,
        amount_crypto:(cents/100).toFixed(2),fee_minor:incoming?0:100,
        address:'DEMO_ONLY_'+n.coin+'_'+n.network+'_NOT_A_WALLET',
        tx_hash:'demo-only-'+kind+'-'+n.coin+'-'+n.network},300+historySeq*55);
    }
  }
  // Keep the source's SBP amount and sender/recipient name semantics.
  for(const o of historyOps){
    if(o.network==='sbp'&&o.amount_crypto&&!o.coin)o.coin='RUB';
    if(o.id==='pv-transfer-005')o.title=o.recipient_name||'Тестовый получатель';
  }
  historyExample({kind:'transfer',status:'confirmed',amount_minor:12500,
    title:'Тестовый отправитель',recipient_name:'Тестовый отправитель'},105);
  historyExample({kind:'deposit',network:'sbp',coin:'RUB',title:'Пополнение СБП',
    status:'confirming',amount_minor:0,hold_minor:15000,amount_crypto:'13332.00',
    rate:'88.88',address:'Т-Банк',tx_hash:'demo-sbp-pending'},150);
  historyExample({kind:'deposit',network:'sbp',coin:'RUB',title:'Пополнение СБП',
    status:'rejected',amount_minor:0,hold_minor:5000,amount_crypto:'4444.00',
    rate:'88.88',address:'ВТБ',reason:'name_mismatch',tx_hash:'demo-sbp-return'},1600);
  for(const [coin,network] of [['USDT','tron'],['USDC','polygon']]){
    historyExample({kind:'deposit',coin,network,title:'Пополнение '+coin,status:'confirming',
      state:'review',amount_minor:7500,amount_crypto:'75.00',
      address:'DEMO_ONLY_REVIEW_NOT_A_WALLET',tx_hash:'demo-review-'+coin},190+historySeq*4);
    historyExample({kind:'withdrawal',coin,network,title:'Вывод '+coin,status:'queued',
      amount_minor:-8100,amount_crypto:'80.00',fee_minor:100,
      address:'DEMO_ONLY_PENDING_NOT_A_WALLET'},240+historySeq*4);
    historyExample({kind:'withdrawal',coin,network,title:'Вывод '+coin,status:'failed',
      amount_minor:-4000,amount_crypto:'40.00',
      address:'DEMO_ONLY_FAILED_NOT_A_WALLET'},1750+historySeq*8);
  }
  historyExample({kind:'deposit',coin:'USDT',network:'tron',title:'Пополнение USDT',
    status:'rejected',state:'returned',amount_minor:0,got_minor:6000,
    amount_crypto:'60.00',ret_amount:'59.00',ret_fee:'1.00',from:'DEMO_ONLY_RETURN_NOT_A_WALLET',
    tx_hash:'demo-deposit-return',ret_tx:'demo-return'},1900);
  historyExample({kind:'card',status:'confirming',amount_minor:-8490,orig_minor:31179,
    orig_currency:'AED',merchant:'DEMO MARKET',title:'DEMO MARKET',mcc:'5411',last4:'9716'},55);
  historyExample({kind:'card',status:'credited',amount_minor:-10200,orig_minor:10000,
    orig_currency:'USD',merchant:'DEMO ATM',title:'Снятие наличных',mcc:'6011',
    last4:'9716',fee_minor:100,settled_at:historyAt(450)},460);
  historyOps.sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
  const sharedLoadOps=loadOps;
  loadOps=async function(){
    const oldFeed=document.querySelector('#v-home > .wrap .feed');
    const scroll=oldFeed?.scrollTop||0;
    await sharedLoadOps.apply(this,arguments);
    const feed=document.querySelector('#v-home > .wrap .feed');
    if(feed){
      const ops=PV.data['/operations'].operations||[];
      allOps=ops;
      feed.innerHTML=groupOps(ops);
      feed.scrollTop=scroll;
    }
  };
  loadOps();

  // The UI Kit embeds only the live from/to component, without a full screen.
  // It is still the same DOM and handlers as the working experiment.
  if(new URLSearchParams(location.search).get('component')==='route-card'){
    document.documentElement.classList.add('exp-route-specimen');
  }
  const E=id=>document.getElementById(id);
  const methods={
    usdt:{coin:'USDT',title:'Вывод USDT',logo:'../assets/img-df9900c4.png',network:'tron'},
    usdc:{coin:'USDC',title:'Вывод USDC',logo:'../assets/img-a82008b8.png',network:'polygon'},
    altvu:{coin:'ALT.VU',title:'Перевод в ALT.VU',logo:'../assets/img-27f3d8cf.png',network:''}
  };
  const names={tron:'TRC20',bnb:'BEP-20',polygon:'Polygon',ton:'TON'};
  const state={method:'usdt',network:'tron',address:'',scannedCode:'',amount:'',balanceMinor:0,busy:false,networkCatalog:null,sheetBusy:false};
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const moneyText=cents=>groupAmount((cents/100).toFixed(2));
  // Display 7 whole digits + 2 decimals like 9 999 999.01; calculations use ungrouped decimals.
  const MAX_AMOUNT_MINOR=999999999;
  function cleanAmount(raw){
    const str=String(raw||'').replace(/[\s\u00a0\u202f]/g,'').replace(/,/g,'.').replace(/[^\d.]/g,'');
    const dot=str.indexOf('.');
    let whole=(dot<0?str:str.slice(0,dot)).replace(/^0+(?=\d)/,'').slice(0,7);
    const decimals=dot<0?'':str.slice(dot+1).replace(/\D/g,'').slice(0,2);
    if(dot>=0&&!whole)whole='0';
    return whole+(dot>=0?'.'+decimals:'');
  }
  function groupAmount(value){
    const raw=String(value||'');
    const dot=raw.indexOf('.');
    const whole=(dot<0?raw:raw.slice(0,dot)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
    return whole+(dot<0?'':raw.slice(dot));
  }
  if(!window.AltvuRouteCard)throw new Error('Shared route-card module is missing');
  const routeCss=document.createElement('link');routeCss.rel='stylesheet';
  routeCss.href='../../design-system/transfi-remittance/route-card.css';
  document.head.appendChild(routeCss);
  if(!document.querySelector('link[data-exp-route-css]')){const link=document.createElement('link');link.rel='stylesheet';link.href='./withdraw-route-experiment.css';link.dataset.expRouteCss='1';document.head.appendChild(link);}

  const head=document.querySelector('#v-out-usdt-tron > .head');
  if(!head)return;
  const screen=document.createElement('section');
  screen.className='view';screen.id='v-exp-route';
  screen.style.cssText='--t-op:.42;--t-blur:26px;--t-h:300px;--t-mask:linear-gradient(180deg,#000 0%,#000 46%,transparent 100%)';
  screen.innerHTML='<div class="tint"></div>'+head.outerHTML+
    '<div class="wrap tight">'+
    window.AltvuRouteCard.render({
      variant:'crypto',
      source:{
        iconHtml:'<img src="../assets/img-27f3d8cf.png" width="20" height="20" alt="alt.vu" style="border-radius:999px">',
        label:'Откуда → ALT.VU',
        contentHtml:'<b id="exp-balance" aria-live="polite">—</b>'
      },
      destination:{
        iconHtml:'<img id="exp-dest-logo" src="../assets/img-df9900c4.png" width="20" height="20" alt="" style="border-radius:999px">',
        label:'Куда → USDT',
        labelId:'exp-dest-label',
        contentHtml:'<input id="exp-recipient" class="exp-recipient" aria-label="Адрес получателя" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Адрес кошелька">',
      },
      actionsHtml:'<div id="exp-actions-slot"></div>'
    })+
    '<div id="exp-network-slot"></div>'+
    '<div class="fld w exp-amount-field">'+
      '<div class="fl"><i>Сумма перевода</i><b><input id="exp-amount" class="wd-amt" inputmode="decimal" placeholder="0.00" aria-label="Сумма перевода в долларах"></b></div>'+
      '<div class="addon"><span class="cur">$</span></div>'+
      '<div class="exp-limit"><button id="exp-use-all" class="exp-use-all" type="button">Использовать всё: <span id="exp-max-value" aria-live="polite">0.00 $</span></button></div>'+
    '</div>'+
    '<p class="exp-note" id="exp-note"></p>'+
    '</div>'+
    '<div class="foot"><div class="exp-error" id="exp-error" role="alert"></div><button class="btn" type="button" id="exp-next">Продолжить</button></div>'+
    '';
  document.querySelector('.phone').appendChild(screen);
  // Reuse the native address-book sheet and its long-list page presentation.
  const originalWithdraw=E('v-out-usdt-tron');
  for(const selector of ['.wd-dim','.wd-sheet']){
    screen.appendChild(originalWithdraw.querySelector(selector).cloneNode(true));
  }

  // Clone the exact selector from USDT DEPOSIT, removing only the native
  // data-act handler that otherwise navigates to a deposit screen.
  const depositField=document.querySelector('#v-dep-usdt-tron .fld.w.net-pick');
  const nativeDim=document.querySelector('.phone > .ns-dim');
  const nativeSheet=document.querySelector('.phone > .ns-sheet');
  if(!depositField||!nativeDim||!nativeSheet)return;
  const netField=depositField.cloneNode(true);
  netField.removeAttribute('data-act');
  netField.id='exp-net-toggle';
  netField.setAttribute('role','button');
  netField.setAttribute('tabindex','0');
  netField.setAttribute('aria-haspopup','dialog');
  netField.setAttribute('aria-expanded','false');
  netField.querySelector('.fi .nlg').id='exp-net-icon';
  netField.querySelector('.fl b').id='exp-net-value';
  E('exp-network-slot').replaceChildren(netField);

  // Copy native actions from the matching withdrawal method (including its address book).
  // Remove the old data-act hooks: they target invisible source screens.
  function paintRecipientActions(){
    const selector=state.method==='altvu'?'#v-transfer #tr-who .uzones':
                                           '#v-out-'+state.method+'-'+state.network+' .unit .uzones';
    const original=document.querySelector(selector);
    if(!original)return;
    const actions=document.createElement('div');
    actions.className='uzones exp-actions';
    [...original.querySelectorAll('.uzone')].slice(0,state.method==='altvu'?2:3).forEach((originalButton,index)=>{
      const button=originalButton.cloneNode(true);
      button.removeAttribute('data-act');
      button.removeAttribute('hidden');
      button.removeAttribute('id');
      button.id=['exp-paste','exp-scan','exp-book'][index];
      actions.appendChild(button);
    });
    E('exp-actions-slot').replaceChildren(actions);
  }

  const to=E('exp-recipient'),amt=E('exp-amount');
  function say(text){E('exp-error').textContent=text||'';}
  // Deposits use netAll() with "key"; preview fixtures use "network".
  // Limit the same native catalogue to enabled withdrawal routes.
  function nativeNetworkRows(){
    const coin=methods[state.method].coin;
    const fallback=PV.data['/networks']&&PV.data['/networks'].networks||[];
    const all=state.networkCatalog||fallback;
    return all.map(n=>({...n,key:n.key||n.network}))
      .filter(n=>n.coin===coin&&n.enabled!==false&&n.can_withdraw!==false&&
        !!E('v-out-'+coin.toLowerCase()+'-'+n.key))
      .sort((a,b)=>netOrder(a.key)-netOrder(b.key));
  }
  function networks(){return nativeNetworkRows().map(n=>n.key);}
  function activeRule(){return nativeNetworkRows().find(n=>n.key===state.network)||{};}
  function networkFee(){
    if(state.method==='altvu')return 0;
    const n=Number(activeRule().withdrawal_fee);
    return Math.round((Number.isFinite(n)&&n>=0?n:1)*100);
  }
  function serviceFee(cents){
    try{return mvFee(state.method==='altvu'?'transfer':'withdraw',cents)||0;}
    catch(e){return 0;}
  }
  function maximum(){
    const available=Math.max(0,state.balanceMinor-networkFee());
    let lo=0,hi=Math.min(MAX_AMOUNT_MINOR,available);
    while(lo<hi){
      const mid=Math.ceil((lo+hi)/2);
      if(mid+serviceFee(mid)<=available)lo=mid;
      else hi=mid-1;
    }
    return lo;
  }
  function balancePaint(){
    E('exp-balance').textContent=moneyText(state.balanceMinor)+' $';
    const max=maximum();
    E('exp-max-value').textContent=groupAmount((max/100).toFixed(2))+' $';
    E('exp-use-all').disabled=max===0;
  }
  async function refreshBalance(){
    try{
      const response=await api('/balance',null,true);
      if(response&&Number.isFinite(Number(response.available_minor)))
        state.balanceMinor=Number(response.available_minor);
    }catch(e){
      const fallback=PV.data['/balance']||{};
      state.balanceMinor=Number(fallback.available_minor)||0;
    }
    balancePaint();
  }
  function paint(){
    const m=methods[state.method];
    screen.querySelector('.h1').textContent=m.title;
    const icon=E('exp-dest-logo');icon.src=m.logo;icon.alt=m.coin;
    E('exp-dest-label').textContent='Куда → '+m.coin;
    to.setAttribute('aria-label',state.method==='altvu'?'Получатель ALT.VU':'Адрес получателя');
    to.placeholder=state.method==='altvu'?'Почта или телефон':'Адрес кошелька';
    to.inputMode=state.method==='altvu'?'email':'text';
    to.value=state.address;amt.value=groupAmount(state.amount);
    window.AltvuFieldClear?.enhance(screen);
    E('exp-net-toggle').hidden=state.method==='altvu';
    E('exp-net-value').textContent=netName(state.network);
    E('exp-net-icon').className='nlg '+state.network;
    E('exp-net-toggle').setAttribute('aria-label','Сеть: '+netName(state.network));
    paintRecipientActions();
    E('exp-note').hidden=state.method!=='altvu';
    E('exp-note').textContent=state.method==='altvu'?
      'Получатель должен иметь счёт ALT.VU. Имя проверим перед подтверждением.':'';
    balancePaint();say('');
  }

  function open(method){
    if(!methods[method])return;
    state.method=method;state.network=methods[method].network;
    state.address='';state.scannedCode='';state.amount='';
    if(method!=='altvu'&&!networks().includes(state.network))
      state.network=networks()[0]||state.network;
    paint();show('exp-route');refreshBalance();
  }
  // The same global .ns-sheet used by native USDT/USDC deposits.
  function closeSheet(restoreFocus=true){
    netSheet(false);
    netField.setAttribute('aria-expanded','false');
    if(restoreFocus&&screen.classList.contains('on'))netField.focus({preventScroll:true});
  }
  async function pickNetwork(){
    if(state.method==='altvu'||state.sheetBusy)return;
    state.sheetBusy=true;
    try{
      state.networkCatalog=await netAll();
      const list=nativeNetworkRows();
      const box=nativeSheet.querySelector('.ns-box');
      const note=nativeSheet.querySelector('.ns-note');
      if(!list.length){
        box.innerHTML='<div class="row"><div class="rt">Сети недоступны<i>Попробуйте позже</i></div></div>';
      }else{
        // Native netPickOpen() row anatomy, selected radio and second line.
        box.innerHTML=list.map(n=>{
          const selected=n.key===state.network;
          const sub='комиссия сети '+coinAmt(n.withdrawal_fee)+' '+methods[state.method].coin;
          return '<div class="row" data-ns="'+esc(n.key)+'" role="radio" tabindex="'+
            (selected?'0':'-1')+'" aria-checked="'+String(selected)+'">'+
            '<div class="ri">'+netLogo(n.key)+'</div>'+
            '<div class="rt">'+esc(netName(n.key))+'<i>'+esc(sub)+'</i></div>'+
            '<div class="rd'+(selected?' on':'')+'"></div></div>';
        }).join('');
      }
      if(note)note.textContent='Адрес получателя должен быть в выбранной сети. Перевод в чужую сеть не вернуть.';
      netSheet(true);
      netField.setAttribute('aria-expanded','true');
      const focused=box.querySelector('[aria-checked="true"]')||box.querySelector('[data-ns]');
      if(focused)focused.focus({preventScroll:true});
      say('');
    }catch(e){
      say('Не удалось загрузить доступные сети. Попробуйте ещё раз.');
    }finally{
      state.sheetBusy=false;
    }
  }
  function selectNetwork(key){
    if(!networks().includes(key))return;
    if(key===state.network){closeSheet();return;}
    closeSheet(false);
    applyNetwork(key);
  }
  function applyNetwork(key){
    const changed=key!==state.network;
    state.network=key;
    if(changed){state.address='';state.scannedCode='';to.value='';window.AltvuFieldClear?.sync(to);}
    E('exp-net-value').textContent=netName(key);
    E('exp-net-icon').className='nlg '+key;
    netField.setAttribute('aria-label','Сеть: '+netName(key));
    balancePaint();
    closeSheet();
    say('');
  }
  function fillMax(){
    state.amount=(maximum()/100).toFixed(2);
    amt.value=groupAmount(state.amount);
    say('');
    amt.focus({preventScroll:true});
    amt.setSelectionRange(amt.value.length,amt.value.length);
  }
  function updateAmount(raw,caret){
    const clean=cleanAmount(raw);
    const shown=groupAmount(clean);
    const offset=Math.min(shown.length,groupAmount(cleanAmount(raw.slice(0,caret))).length);
    amt.value=shown;
    amt.setSelectionRange(offset,offset);
    state.amount=clean;
    say('');
  }
  function setRecipient(value,code){
    to.value=value;
    state.address=value;
    state.scannedCode=code ? value : '';
    window.AltvuFieldClear?.sync(to);
    say('');
  }
  async function pasteRecipient(){
    let raw='';
    try{
      if(!navigator.clipboard || !navigator.clipboard.readText)throw Error('clipboard');
      raw=String(await navigator.clipboard.readText()||'').trim();
    }catch(e){
      say('Не удалось прочитать буфер обмена. Вставьте адрес вручную.');
      to.focus();return;
    }
    if(!raw){say('Буфер обмена пуст');to.focus();return;}
    const parsed=qrAddress(raw);
    if(state.method==='altvu'){
      setRecipient(parsed.kind==='code'?parsed.value:raw,parsed.kind==='code');
    }else{
      if(parsed.kind==='code'){
        say('Это код ALT.VU, а не адрес криптокошелька');return;
      }
      setRecipient(parsed.value,false);
    }
  }
  async function scanRecipient(){
    const inside=state.method==='altvu';
    await scanQR({
      hint:inside?'Наведите камеру на код alt.vu':'Наведите камеру на QR-код кошелька',
      sub:inside?'Код есть у каждого: «Пополнить» → ALT.VU':
                 'Нужен адрес сети '+netName(state.network),
      say,
      take:r=>{
        if(inside && r.kind!=='code'){
          say('Это не код ALT.VU. Для перевода по почте или телефону используйте поле ввода.');
          return false;
        }
        if(!inside && r.kind==='code'){
          say('Это код ALT.VU, а не адрес криптокошелька');
          return false;
        }
        if(!r.value)return false;
        setRecipient(r.value,inside);
        return true;
      }
    });
  }
  let bookBusy=false;
  function bookIsOpen(){
    const page=screen.querySelector('.bk-pg');
    return !screen.querySelector('.wd-sheet').hidden || !!(page&&!page.hidden);
  }
  function closeBook(focus=true){
    wdSheet(screen,false);
    if(focus) E('exp-book')?.focus({preventScroll:true});
  }
  async function openBook(){
    if(state.method==='altvu'||bookBusy)return;
    const method=state.method,net=state.network;
    bookBusy=true;
    try{
      const loaded=await bookLoad();
      if(method!==state.method||net!==state.network||!screen.classList.contains('on'))return;
      if(!loaded){say('Не удалось загрузить записную книжку. Попробуйте ещё раз.');return;}
      wdSheet(screen,true,{coin:methods[method].coin,net});
      const active=screen.querySelector('.bk-pg:not([hidden])')||screen.querySelector('.wd-sheet');
      active.querySelector('[data-wd-pick]')?.focus({preventScroll:true});
    }catch(e){say('Не удалось открыть записную книжку. Попробуйте ещё раз.');}
    finally{bookBusy=false;}
  }
  // Native sheet rows and dismissal, adapted only for the experiment's address input.
  screen.addEventListener('click',e=>{
    if(!bookIsOpen())return;
    const pick=e.target.closest('[data-wd-pick]');
    if(pick){
      e.preventDefault();e.stopPropagation();
      const match=wdBookFor(methods[state.method].coin,state.network)
        .find(a=>a.address===pick.dataset.wdPick);
      if(!match)return;
      setRecipient(match.address,false);closeBook(false);to.focus({preventScroll:true});
      return;
    }
    if(e.target.closest('[data-act="wd-manual"], .wd-dim, .back')){
      e.preventDefault();e.stopPropagation();closeBook();
    }
  },true);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&screen.classList.contains('on')&&bookIsOpen()){
      e.preventDefault();e.stopImmediatePropagation();closeBook();
    }
  },true);
  E('exp-actions-slot').addEventListener('click',e=>{
    const action=e.target.closest('#exp-paste, #exp-scan, #exp-book');
    if(!action)return;
    e.preventDefault();e.stopPropagation();
    if(action.id==='exp-paste')pasteRecipient();
    else if(action.id==='exp-scan')scanRecipient();
    else openBook();
  });
  to.addEventListener('input',()=>{
    state.address=to.value;state.scannedCode='';say('');
  });
  amt.addEventListener('input',()=>{
    updateAmount(amt.value,amt.selectionStart==null?amt.value.length:amt.selectionStart);
  });
  // Backspace/Delete across a grouping space removes the next digit.
  amt.addEventListener('beforeinput',e=>{
    if(amt.selectionStart!==amt.selectionEnd)return;
    const pos=amt.selectionStart,raw=amt.value;
    if(e.inputType==='deleteContentBackward'&&pos>1&&raw[pos-1]===' '){
      e.preventDefault();
      updateAmount(raw.slice(0,pos-2)+raw.slice(pos),pos-2);
    }else if(e.inputType==='deleteContentForward'&&raw[pos]===' '&&pos+1<raw.length){
      e.preventDefault();
      updateAmount(raw.slice(0,pos)+raw.slice(pos+2),pos);
    }
  });
  // Native button prevents the original delegated .wd-max handler from firing.
  E('exp-use-all').addEventListener('click',fillMax);
  netField.addEventListener('click',pickNetwork);
  netField.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();pickNetwork();}
  });
  // The native wallet also has a delegated click handler on the network dim.
  // Intercept backdrop clicks at window capture, before native handlers can
  // navigate or mutate the active view. Restrict this to the active experiment.
  window.addEventListener('click',e=>{
    if(!screen.classList.contains('on')||nativeDim.hidden)return;
    if(!e.target.closest('.ns-dim'))return;
    e.preventDefault();e.stopImmediatePropagation();
    closeSheet();
  },true);
  // The global native dispatcher also owns [data-ns]. Intercept only while
  // the experiment is visible; all deposit flows remain unchanged.
  document.addEventListener('click',e=>{
    if(!screen.classList.contains('on')||nativeSheet.hidden)return;
    const row=e.target.closest('.ns-sheet .ns-box [data-ns]');
    if(row){
      e.preventDefault();e.stopImmediatePropagation();selectNetwork(row.dataset.ns);
      return;
    }
    if(e.target.closest('.ns-dim')){
      e.preventDefault();e.stopImmediatePropagation();closeSheet();
    }
  },true);
  document.addEventListener('keydown',e=>{
    if(!screen.classList.contains('on')||nativeSheet.hidden)return;
    if(e.key==='Escape'){
      e.preventDefault();e.stopImmediatePropagation();closeSheet();return;
    }
    if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
    const rows=[...nativeSheet.querySelectorAll('.ns-box [data-ns]')];
    if(!rows.length)return;
    const current=rows.indexOf(document.activeElement);
    if(current<0)return;
    e.preventDefault();e.stopImmediatePropagation();
    const next=e.key==='Home'?0:e.key==='End'?rows.length-1:
      (current+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length;
    rows.forEach((row,i)=>row.tabIndex=i===next?0:-1);
    rows[next].focus({preventScroll:true});
  },true);
  document.addEventListener('click',e=>{
    if(!screen.classList.contains('on')||nativeSheet.hidden)return;
    if(e.target.closest('#v-exp-route .back')){
      e.preventDefault();e.stopImmediatePropagation();closeSheet();
    }
  },true);

  async function next(){
    if(state.busy)return;
    const address=to.value.trim(),value=cleanAmount(amt.value);
    const cents=Math.round(Number(value)*100);
    if(!/^\d{1,7}(?:\.\d{1,2})?$/.test(value)||!Number.isFinite(cents)||cents<=0||cents>MAX_AMOUNT_MINOR){
      say('Введите сумму больше нуля');return;
    }
    if(!address){say(state.method==='altvu'?'Введите почту или телефон':'Введите адрес кошелька');return;}
    if(state.method!=='altvu'&&address.length<20){
      say('Проверьте адрес: он слишком короткий');return;
    }
    if(state.method!=='altvu'&&!networks().includes(state.network)){
      say('Выберите доступную сеть');return;
    }
    const verify=PV.data['/verification'];
    if(verify&&verify.kyc&&verify.kyc.status!=='approved'){
      say('Для перевода пройдите проверку личности');return;
    }
    if(cents+networkFee()+serviceFee(cents)>state.balanceMinor){
      say('Недостаточно средств с учётом комиссии');return;
    }
    state.busy=true;E('exp-next').disabled=true;say('');
    try{
      if(state.method==='altvu'){
        await trOpen(); // Existing lookup/account validation + confirmation.
        E('tr-to').value=address;E('tr-amt').value=(cents/100).toFixed(2);
        if(state.scannedCode && state.scannedCode===address){
          await trFind('code',address);
        }else{
          await trLookup();
        }
        if(!trTo){say('Получатель не найден или указан некорректно');return;}
        trCheck();
      }else{
        const viewId='out-'+state.method+'-'+state.network;
        const native=E('v-'+viewId);
        if(!native)throw Error('Выбранная сеть недоступна');
        await loadWithdraw(viewId);
        const fee=Number(native.dataset.fee)||0;
        const min=Number(native.dataset.min)||0;
        if(cents/100<min){
          say('Минимальная сумма для сети — '+min.toFixed(2)+' $');return;
        }
        const service=serviceFee(cents)/100;
        if(cents/100+fee+service>Number(native.dataset.avail||0)){
          say('Недостаточно средств с учётом комиссии сети');return;
        }
        native.querySelector('.wd-addr').value=address;
        native.querySelector('.wd-amt').value=(cents/100).toFixed(2);
        wdCheck(native,address,cents/100,fee,service);
      }
    }catch(e){say((e&&e.message)||'Не удалось подготовить перевод');}
    finally{state.busy=false;E('exp-next').disabled=false;}
  }
  E('exp-next').addEventListener('click',next);
  // Native confirmation and PIN remain the authoritative transfer flow.
  function mountPinReview(button,screen,submit,reason,scope){
    return window.AltvuSwipeConfirm.mount(button,()=>{
      if(!screen.classList.contains('on'))return;
      const pin=E('ps');
      const result=psOpen(submit,reason,scope);
      if(result&&typeof result.then==='function')return result;
      if(!pin||!pin.hidden)return;
      return new Promise(resolve=>{
        let timeout;
        const done=()=>{observer.disconnect();clearTimeout(timeout);resolve();};
        const observer=new MutationObserver(()=>{
          if(!pin.hidden||!screen.classList.contains('on')||psFn!==submit)done();
        });
        observer.observe(pin,{attributes:true,attributeFilter:['hidden','class']});
        observer.observe(screen,{attributes:true,attributeFilter:['class']});
        timeout=setTimeout(done,10000);
      });
    });
  }
  // Split the native ALT.VU rows, preserving address-book and lookup variants.
  const transferReview=E('v-transfer-check');
  if(transferReview&&E('trc-go')){
    const details=E('trc-box');
    details.classList.add('tf-review-box','tf-quote');
    const fees=document.createElement('div');
    fees.id='trc-fees';
    fees.className='box tf-quote tf-review-quote';
    details.after(fees);
    const warning=transferReview.querySelector('.warn');
    if(warning)E('trc-go').before(warning);
    let transferSwipe;
    function decorateTransferReview(){
      fees.replaceChildren();
      for(const row of Array.from(details.children)){
        if(row.classList.contains('tot')||row.querySelector('.rt')?.textContent.trim()==='Комиссия')fees.appendChild(row);
      }
      // trCheck resets the native button text on each visit. A fresh node
      // retains its native ID, dataset and disabled state, without stale listeners.
      const button=E('trc-go');
      transferSwipe?.reset();
      const fresh=button.cloneNode(false);
      fresh.classList.remove('exp-confirm-slide','nav-loading','nav-loading-button','dragging');
      fresh.removeAttribute('aria-busy');
      fresh.removeAttribute('aria-label');
      fresh.style.removeProperty('--slide-x');
      fresh.textContent='Подтвердить';
      button.replaceWith(fresh);
      transferSwipe=mountPinReview(fresh,transferReview,trSubmit,'Перевод уйдёт сразу и вернуть его будет нельзя','transfer');
    }
    decorateTransferReview();
    const nativeTransferCheck=trCheck;
    trCheck=function(){
      const result=nativeTransferCheck.apply(this,arguments);
      if(transferReview.classList.contains('on'))decorateTransferReview();
      return result;
    };
    new MutationObserver(()=>{
      if(!transferReview.classList.contains('on'))transferSwipe?.reset();
    }).observe(transferReview,{attributes:true,attributeFilter:['class']});
  }
  const review=E('v-withdraw-check');
  const reviewButton=E('wdc-go');
  if(review&&reviewButton){
    const details=E('wdc-box');
    details.classList.add('tf-review-box','tf-quote');
    details.classList.remove('tf-review-quote');
    const fees=document.createElement('div');
    fees.id='wdc-fees';
    fees.className='box tf-quote tf-review-quote';
    details.after(fees);
    // Reuse the existing warning DOM, not another rendering of its contents.
    const warning=review.querySelector('.warn');
    if(warning){
      const message=warning.querySelector('p');
      if(message)message.textContent='Проверьте сеть и адрес кошелька. Перевод в сети отменить нельзя.';
      reviewButton.before(warning);
    }
    const reviewSwipe=mountPinReview(reviewButton,review,wdSubmit,'Перевод в сеть необратим: отменить его не сможем ни мы, ни сеть','withdraw');
    new MutationObserver(()=>{
      if(!review.classList.contains('on'))reviewSwipe.reset();
    }).observe(review,{attributes:true,attributeFilter:['class']});
    const nativeCheck=wdCheck;
    wdCheck=function(){
      reviewSwipe.reset();
      const result=nativeCheck.apply(this,arguments);
      fees.replaceChildren();
      // Preserve native review rows, then extend the same title/value component
      // with network and coin artwork for USDT/USDC only.
      const withdrawal=arguments[0];
      const route=/^v-out-(usdt|usdc)-(tron|bnb|polygon|ton)$/.exec(withdrawal?.id||'');
      if(route){
        const [,method,network]=route;
        const networkRow=Array.from(details.children).find(row=>
          row.querySelector(':scope > .rt')?.textContent.trim()==='Сеть');
        if(networkRow){
          const coinRow=networkRow.cloneNode(true);
          coinRow.classList.add('wdc-coin-row');
          coinRow.querySelector(':scope > .rt').textContent='Монета';
          networkRow.after(coinRow);
          function setReviewAsset(row,label,iconHtml){
            const value=row.querySelector(':scope > .rv');
            if(!value)return;
            value.replaceChildren();
            const name=document.createElement('span');
            name.className='wdc-asset-name';
            name.textContent=label;
            const icon=document.createElement('span');
            icon.className='ds-icon-frame wdc-asset-icon';
            icon.setAttribute('aria-hidden','true');
            icon.innerHTML=iconHtml;
            value.append(name,icon);
            row.classList.add('wdc-asset-row');
          }
          setReviewAsset(networkRow,netName(network),netLogo(network));
          setReviewAsset(coinRow,methods[method].coin,
            '<img src="'+esc(methods[method].logo)+'" width="20" height="20" alt="" style="border-radius:999px">');
        }
      }
      // Native wdCheck owns all amounts, address and optional fees.
      // Only reorganize its freshly rendered rows into the two shared cards.
      let isFee=false;
      for(const row of Array.from(details.children)){
        const title=row.querySelector('.rt');
        if(!title)continue;
        const address=title.querySelector('i');
        if(address && /^Кошелёк(?:\s|$)/.test(title.textContent)){
          const value=document.createElement('div');
          value.className='rv';
          value.textContent=address.textContent;
          title.textContent='Адрес';
          row.classList.add('wdc-address-row');
          row.appendChild(value);
        }
        if(row.classList.contains('tot')||/^Комиссия(?:\s|$)/.test(title.textContent))isFee=true;
        if(isFee)fees.appendChild(row);
      }
      return result;
    };
  }


  // Only intercept withdrawal method rows. All other existing flows untouched.
  document.addEventListener('click',function(e){
    const row=e.target.closest('#v-withdraw .sheet .m[data-go]');
    if(!row)return;
    const path=row.dataset.go||'';
    const method=path.startsWith('out-usdt-')?'usdt':
      path.startsWith('out-usdc-')?'usdc':path==='transfer'?'altvu':null;
    if(!method)return;
    e.preventDefault();e.stopImmediatePropagation();open(method);
  },true);

  // Deep links make each variant independently inspectable from the UI Kit.
  const qs=new URLSearchParams(location.search);

  // Component library capture: display the LIVE SBP FX card, not a duplicate.
  // All amount parsing, quote timing, bank state and clear actions stay native.
  if(qs.get('component')==='sbp-conversion'){
    document.documentElement.classList.add('sbp-conversion-specimen');
    setTimeout(async()=>{
      if(typeof show!=='function'||typeof sbpOpen!=='function')return;
      show('dep-sbp',false);
      await sbpOpen();
      if(qs.get('filled')==='1'){
        const input=document.getElementById('sbp-rub');
        if(input){input.value='5000';sbpInput('rub');}
      }
      document.documentElement.dataset.sbpSpecimenReady='1';
    },650);
  }
  if(qs.get('experiment')==='withdraw'){
    const method=(qs.get('mode')||'usdt').toLowerCase();
    setTimeout(()=>{
      if(typeof show!=='function')return;
      show('withdraw',false);
      open(methods[method]?method:'usdt');
      if(qs.get('component')==='route-card'&&qs.get('filled')==='1'){
        setRecipient(state.method==='altvu'?'demo.receiver@example.invalid':state.network==='tron'?'T'+'1'.repeat(33):'0x'+'1'.repeat(40),false);
      }
    },650);
  }

  // Experimental skeleton for the TWO existing method sheets only.
  // Keep real method DOM in place: it owns navigation and preserves row height.
  // First opening simulates a cold catalog fetch in the local preview;
  // subsequent openings use the loaded catalog. ?skeleton=demo replays it.
  const methodSkeletonModes=new URLSearchParams(location.search);
  const methodSkeletonDemo=methodSkeletonModes.get('skeleton')==='demo';
  const methodSkeletonReady={topup:false,withdraw:false};
  const methodSkeletonTokens={topup:0,withdraw:0};
  const methodSkeletonKinds=['topup','withdraw'];
  // Mobile bottom-nav sheets are .view.ovl rather than .view.on. Observe
  // both real visibility states without intercepting global navigation.
  function methodSkeletonVisible(screen){
    return !!screen&&(screen.classList.contains('on')||screen.classList.contains('ovl'));
  }
  function methodSkeletonClear(kind,successful){
    const screen=E('v-'+kind);
    if(!screen)return;
    screen.classList.remove('method-skeleton-loading');
    const sheet=screen.querySelector('.sheet');
    if(sheet)sheet.removeAttribute('aria-busy');
    screen.querySelectorAll('.sheet .method-list, .sheet .lnk').forEach(el=>{el.inert=false;});
    if(successful)methodSkeletonReady[kind]=true;
  }
  function methodSkeletonCancel(kind){
    methodSkeletonTokens[kind]++;
    methodSkeletonClear(kind,false);
  }
  function methodSkeletonStart(kind){
    const screen=E('v-'+kind);
    if(!methodSkeletonVisible(screen)||
       (methodSkeletonReady[kind]&&!methodSkeletonDemo)||
       screen.classList.contains('method-skeleton-loading'))return;
    const token=++methodSkeletonTokens[kind];
    screen.classList.add('method-skeleton-loading');
    const sheet=screen.querySelector('.sheet');
    if(sheet)sheet.setAttribute('aria-busy','true');
    screen.querySelectorAll('.sheet .method-list, .sheet .lnk').forEach(el=>{el.inert=true;});
    // Local mock only. Real pending catalog data is awaited; a rejection
    // or navigation away never traps a user in the loading state.
    const source=typeof netAll==='function'
      ? Promise.resolve().then(()=>netAll()).catch(()=>null)
      : Promise.resolve();
    const pause=new Promise(resolve=>setTimeout(resolve,methodSkeletonDemo?1500:850));
    Promise.all([source,pause]).then(()=>{
      if(methodSkeletonTokens[kind]!==token)return;
      methodSkeletonClear(kind,methodSkeletonVisible(screen));
    });
  }
  const methodSkeletonWasVisible={topup:false,withdraw:false};
  function methodSkeletonSync(){
    methodSkeletonKinds.forEach(kind=>{
      const screen=E('v-'+kind);
      if(!screen)return;
      const visible=methodSkeletonVisible(screen);
      if(visible&&!methodSkeletonWasVisible[kind])methodSkeletonStart(kind);
      else if(!visible&&screen.classList.contains('method-skeleton-loading'))
        methodSkeletonCancel(kind);
      // Loading class changes alone must never restart the demo animation.
      methodSkeletonWasVisible[kind]=visible;
    });
  }
  const methodSkeletonObserver=new MutationObserver(methodSkeletonSync);
  methodSkeletonKinds.forEach(kind=>{
    const screen=E('v-'+kind);
    if(screen)methodSkeletonObserver.observe(screen,{
      attributes:true,attributeFilter:['class']
    });
  });
  methodSkeletonSync();
  window.altMethodSkeleton=Object.freeze({
    isLoading:kind=>!!E('v-'+kind)?.classList.contains('method-skeleton-loading')
  });

  window.altWithdrawRouteExperiment={open,closeSheet,state};
})();
// Load the experiment navigation state after native and experimental handlers.
// Its window-capture listener runs before document listeners without forking them.
(function(){
  if(document.querySelector('script[data-alt-nav-loader]'))return;
  const script=document.createElement('script');
  script.dataset.altNavLoader='1';
  script.src=new URL('./navigation-loader.js',document.currentScript.src).href;
  document.head.appendChild(script);
})();