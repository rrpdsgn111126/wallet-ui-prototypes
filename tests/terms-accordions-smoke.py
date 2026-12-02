#!/usr/bin/env python3
"""Verify terms accordions, original tariff data and accessible bottom sheets."""
from pathlib import Path
import re
import subprocess
import sys
import time
import urllib.request
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
PORT=8783
BASE=f"http://127.0.0.1:{PORT}/transfi-remittance/"
OUT=ROOT/"artifacts"/"withdraw-route"
OUT.mkdir(parents=True,exist_ok=True)

def check_terms_skeleton(page, pane, selector, circle=False):
    expect(pane).to_have_class(re.compile("terms-skeleton-loading"))
    expect(pane).to_have_attribute("aria-busy","true")
    assert pane.evaluate("el => el.inert")
    piece=pane.locator(selector).first
    assert piece.evaluate("el => getComputedStyle(el,'::after').animationName")=="method-skeleton-wave"
    if circle:
        assert piece.evaluate("el => getComputedStyle(el,'::after').borderRadius")=="50%"
    before=piece.evaluate("el => el.getBoundingClientRect().height")
    page.screenshot(path=str(OUT/f"terms-skeleton-{pane.get_attribute('class').split()[1]}-{page.viewport_size['width']}.png"))
    expect(pane).not_to_have_class(re.compile("terms-skeleton-loading"))
    assert not pane.evaluate("el => el.inert")
    assert not pane.get_attribute("aria-busy")
    assert abs(piece.evaluate("el => el.getBoundingClientRect().height")-before)<=1

def assert_secondary_values(scope):
    values=scope.evaluate("""el => {
      const selector='.tbl > .rl > b, .tbl > .rl > b span, .box > .row > .rv, .box > .row > .rv span';
      const probe=document.createElement('span');
      probe.style.color='var(--ds-sem-text-secondary)';
      el.append(probe);
      const expected=getComputedStyle(probe).color;
      const token=getComputedStyle(probe).getPropertyValue('--ds-sem-text-secondary').trim();
      probe.remove();
      return {token, expected, values:[...el.querySelectorAll(selector)]
        .filter(n=>n.getClientRects().length && n.textContent.trim())
        .map(n=>({text:n.textContent.trim(),color:getComputedStyle(n).color}))};
    }""")
    assert values["token"] and values["values"], values
    assert all(v["color"]==values["expected"] for v in values["values"]), values

def assert_table_rows(scope):
    """Every tariff data row must use the actual shared DS table slots/tokens."""
    tables=scope.locator(".terms-body .tbl:visible, .terms-body .box:visible")
    assert tables.count()>0
    geometry=scope.evaluate("""el => {
      const body=el.querySelector('.terms-body'), outer=el.getBoundingClientRect(), inner=body.getBoundingClientRect();
      return {left:Math.abs(outer.left-inner.left),right:Math.abs(outer.right-inner.right),
              padding:getComputedStyle(body).paddingInlineStart};
    }""")
    assert geometry["left"]<=1 and geometry["right"]<=1 and geometry["padding"]=="0px", geometry
    metrics=scope.evaluate("""el => {
      const rows=[...el.querySelectorAll('.terms-body .tbl > .rl, .terms-body .box > .row')].filter(r=>r.getClientRects().length && !r.hidden);
      return rows.map(r=>{
        const css=getComputedStyle(r),p=r.parentElement,
              label=r.querySelector(':scope > span, :scope > .rt'),
              value=r.querySelector(':scope > b, :scope > .rv'),
              caption=label?.querySelector('i:not([hidden])');
        return {text:r.innerText,display:css.display,min:parseFloat(css.minHeight),
                token:parseFloat(css.getPropertyValue('--ds-row-min-height')),
                top:parseFloat(css.paddingTop),pad:parseFloat(css.getPropertyValue('--ds-row-pad-block')),
                left:parseFloat(css.paddingLeft),inline:parseFloat(css.getPropertyValue('--ds-row-pad-inline')),
                gap:parseFloat(css.gap),gapToken:parseFloat(css.getPropertyValue('--ds-row-gap')),
                label:!!label,value:!!value,
                caption:caption?getComputedStyle(caption).lineHeight:null};
      });
    }""")
    assert metrics, "No shared table rows rendered"
    assert_secondary_values(scope)
    header=scope.locator("summary")
    assert header.evaluate("el => parseFloat(getComputedStyle(el).minHeight)")==60
    assert header.locator(".rt").evaluate("el => Number(getComputedStyle(el).fontWeight)")>=600
    guide=scope.locator(".terms-guide-trigger")
    if guide.count():
        expect(guide).to_have_class(re.compile(r"\blnk\b"))
        assert guide.evaluate("el => getComputedStyle(el).fontSize === '16px' && getComputedStyle(el).fontWeight === '600'")
        assert guide.evaluate("el => getComputedStyle(el).justifyContent === 'center'")
        assert guide.evaluate("""el => {const s=getComputedStyle(el);return s.paddingTop==='12px'&&s.paddingBottom==='28px'}""")
        assert guide.evaluate("""el => {const row=[...el.parentElement.querySelectorAll('.tbl > .rl')].filter(n=>n.getClientRects().length).at(-1);const body=el.parentElement.getBoundingClientRect();const link=el.getBoundingClientRect();const text=[...el.childNodes].find(n=>n.nodeType===3);const range=document.createRange();range.selectNode(text);const r=range.getBoundingClientRect();const last=Math.max(...[...row.children].map(n=>n.getBoundingClientRect().bottom));return Math.abs((r.top-last)-(body.bottom-r.bottom))<=10;}"""), "Guide link optical spacing differs"
    for row in metrics:
        assert row["display"]=="flex" and row["min"]==row["token"]==60, row
        assert row["top"]==row["pad"]==10 and row["left"]==row["inline"]==16, row
        assert row["gap"]==row["gapToken"]==12 and row["label"], row


server=subprocess.Popen([sys.executable,"-m","http.server",str(PORT),"--bind","127.0.0.1"],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    for _ in range(80):
        try:
            urllib.request.urlopen(BASE,timeout=1).close()
            break
        except Exception:
            time.sleep(.2)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel="chrome",headless=True,args=["--no-sandbox"])
        for width in (390,430,1440):
            for dark in (False,True):
                page=browser.new_page(viewport={"width":width,"height":900})
                errors=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(BASE,wait_until="domcontentloaded")
                page.wait_for_function("() => !!window.altWithdrawRouteExperiment && !!document.querySelector('#v-terms[data-terms-accordion]')", timeout=30000)
                if dark:
                    page.evaluate("document.documentElement.classList.add('dark')")
                expect(page.locator("#v-topup .sheet .note, #v-withdraw .sheet .note")).to_have_count(0)
                menu_links=page.locator("#v-topup .sheet .lnk[data-act='tariffs'], #v-withdraw .sheet .lnk[data-act='tariffs']")
                expect(menu_links).to_have_count(2)
                assert menu_links.evaluate_all("els => els.every(el => {const s=getComputedStyle(el);return s.fontSize==='16px'&&s.fontWeight==='600'&&s.justifyContent==='center'})")
                page.evaluate("termsOpen(0)")
                root=page.locator("#v-terms")
                expect(root).to_be_visible()
                check_terms_skeleton(page,root.locator(".tp-dep"),"summary .ri",True)
                expect(root.locator(".tp-dep > .lead, .tp-wd > .lead")).to_have_count(0)
                expect(root.locator('[data-terms-method="sbp"] summary .rt')).to_have_text("СБП")
                for key in ("sbp","dep-USDT","dep-USDC"):
                    acc=root.locator(f'details[data-terms-method="{key}"]')
                    expect(acc).to_have_count(1)
                    expect(acc).not_to_have_attribute("open","")
                    expect(acc).to_be_visible()
                    acc.locator("summary").click()
                    expect(acc).to_have_attribute("open","")
                    expect(acc.locator(".tbl").first).to_be_visible()
                    assert_table_rows(acc)
                    icon=acc.locator("summary .ri").evaluate("""el => ({
                      width:parseFloat(getComputedStyle(el).width),
                      height:parseFloat(getComputedStyle(el).height),
                      ref:parseFloat(getComputedStyle(document.querySelector('#v-topup .method-option .ri')).width)
                    })""")
                    assert icon["width"]==icon["height"]==icon["ref"]==32, icon
                    if key=="sbp":
                        actual=acc.locator("summary .ri img").get_attribute("src")
                        expected=page.locator('#v-topup [data-go="dep-sbp"] .ri img').get_attribute("src")
                        assert actual==expected
                        limit=acc.locator("#tf-sbp-once")
                        expect(limit.locator("../..").locator(":scope > span")).to_have_text("Лимит на операцию")
                        expect(limit).to_have_text("1 000—250 000 ₽")
                        rate=acc.locator("#tf-sbp-rate")
                        expect(rate).to_be_visible()
                        expect(rate.locator("span")).to_contain_text("Курс")
                        expect(rate.locator("i")).to_have_text(re.compile(r"фиксируется на 15 минут \(\d{2}:\d{2}\)"))
                        stamp=page.evaluate("hhmm(waysKnown().sbp.rate_at)")
                        expect(rate.locator("i")).to_have_text(f"фиксируется на 15 минут ({stamp})")
                        expect(rate.locator("b")).to_have_text(re.compile(r"1\s*\$\s*=\s*88[.,]88\s*₽"))
                        assert rate.evaluate("r => !r.classList.contains('sk')")
                        quote=page.evaluate("api('/sbp/quote',{},true)")
                        assert float(quote["rate"])==88.88
                        assert acc.locator(".tbl > .rl").count()==4
                        expect(acc.locator(".tbl > .rl").last.locator("span")).to_have_text("Время пополнения")
                        expect(acc.locator(".tbl > .rl").last.locator("b")).to_have_text("Моментально")
                        page.screenshot(path=str(OUT/f"terms-sbp-{width}-{'dark' if dark else 'light'}.png"))
                    if key!="sbp":
                        coin=key.split("-")[1]
                        table=acc.locator(".terms-body > .tbl:visible")
                        expect(table).to_have_count(1)
                        rows=table.locator(".rl")
                        expect(rows).to_have_count(6)
                        for i,label in enumerate(("Комиссия сервиса","Комиссия сети","Курс зачисления","Минимальная сумма","Доступные сети","Время пополнения")):
                            expect(rows.nth(i).locator("span").first).to_contain_text(label)
                        expect(rows.nth(2).locator("span")).to_have_text("Курс зачисления (1 : 1)")
                        expect(rows.nth(2).locator("i")).to_have_count(0)
                        expect(rows.nth(1).locator("i")).to_have_count(0)
                        expect(rows.nth(2).locator("b")).to_have_text(f"1 {coin} = 1 $")
                        expect(rows.nth(3).locator("b")).to_have_text(f"1 {coin}")
                        networks=page.evaluate("""async coin => (await netAll()).filter(n=>n.coin===coin&&n.can_deposit!==false)
                          .sort((a,b)=>netOrder(a.key)-netOrder(b.key)).map(n=>({name:netName(n.key),confirmations:confirmsWord(n.confirmations)}))""",coin)
                        assert networks
                        expect(rows.nth(4).locator("b")).to_have_text(", ".join(n["name"] for n in networks))
                        expect(rows.nth(5).locator("b")).to_have_text("1–3 минуты после подтверждения сети")
                        expect(acc.get_by_text("Сети и минимумы",exact=True)).to_have_count(0)
                        page.screenshot(path=str(OUT/f"terms-{coin}-{width}-{'dark' if dark else 'light'}.png"))
                    trigger=acc.locator(".terms-guide-trigger")
                    expect(trigger).to_have_text("Как пополнить")
                    trigger.click()
                    sheet=root.locator(".terms-guide-sheet")
                    expect(sheet).to_be_visible()
                    expect(sheet.locator(".sh2")).to_have_text("Как пополнить")
                    expected_steps=["Выберите банк, где у вас счёт в рублях","Оплатите в приложении банка","Получите доллары на счёт"] if key=="sbp" else ["Выберите монету и сеть в alt.vu","Отправьте перевод по полученным реквизитам","Комиссию сети платит отправитель","Получите доллары на счёт"]
                    steps=sheet.locator(".terms-guide-content > .box > .row")
                    expect(steps).to_have_count(len(expected_steps))
                    for i,label in enumerate(expected_steps):
                        expect(steps.nth(i).locator(".rt")).to_have_text(label)
                        expect(steps.nth(i).locator(".rt i")).to_have_count(0)
                        expect(steps.nth(i).locator(".ri")).to_be_visible()
                        assert steps.nth(i).evaluate("el => parseFloat(getComputedStyle(el).minHeight)")==60
                    expect(sheet.locator(".terms-guide-content > .note, [data-terms-confirmations]")).to_have_count(0)
                    expect(sheet.get_by_text("Подтверждения сети",exact=True)).to_have_count(0)
                    page.screenshot(path=str(OUT/f"terms-guide-{key}-{width}-{'dark' if dark else 'light'}.png"))
                    page.keyboard.press("Escape")
                    expect(sheet).to_be_hidden()
                    expect(trigger).to_be_focused()
                    acc.locator("summary").click()
                altdep=root.locator('details[data-terms-method="dep-transfer"]')
                expect(altdep).to_be_visible()
                expect(altdep.locator("summary .ri img")).to_be_visible()
                altdep.locator("summary").click()
                expect(altdep.locator(".tbl > .rl > b")).to_have_text(["0 %","Моментально"])
                expect(altdep.locator(".tbl > .rl > span")).to_have_text(["Комиссия","Время пополнения"])
                altdep.locator("summary").click()
                root.locator('[data-tseg="1"]').click()
                check_terms_skeleton(page,root.locator(".tp-wd"),"summary .ri",True)
                expect(root.locator(".tp-wd")).to_be_visible()
                expect(root.locator(".tp-dep")).to_be_hidden()
                for key in ("wd-USDT","wd-USDC","transfer"):
                    acc=root.locator(f'details[data-terms-method="{key}"]')
                    expect(acc).to_be_visible()
                    acc.locator("summary").click()
                    assert_table_rows(acc)
                    table=acc.locator(".terms-body > .tbl:visible")
                    expect(table).to_have_count(1)
                    rows=table.locator(".rl")
                    if key=="transfer":
                        expect(rows).to_have_count(2)
                        expect(rows.locator("span")).to_have_text(["Комиссия","Время вывода"])
                        expect(rows.locator("b")).to_have_text(["0 %","Моментально"])
                        expect(acc.locator(".terms-guide-trigger")).to_have_count(0)
                    else:
                        coin=key.split("-")[1]
                        expect(rows).to_have_count(6)
                        for i,label in enumerate(("Комиссия сервиса","Комиссия сети","Курс (1 : 1)","Минимальная сумма вывода","Доступные сети","Время вывода")):
                            expect(rows.nth(i).locator("span")).to_have_text(label)
                        expect(rows.nth(1).locator("b")).to_have_text(f"1 {coin}")
                        expect(rows.nth(2).locator("b")).to_have_text(f"1 $ = 1 {coin}")
                        expect(rows.nth(3).locator("b")).to_have_text(f"5 {coin}")
                        names=page.evaluate("""async coin => (await netAll()).filter(n=>n.coin===coin&&n.can_withdraw!==false)
                          .sort((a,b)=>netOrder(a.key)-netOrder(b.key)).map(n=>netName(n.key))""",coin)
                        expect(rows.nth(4).locator("b")).to_have_text(", ".join(names))
                        expect(rows.nth(5).locator("b")).to_have_text("Отправка в сеть за 5 минут. Зачисление зависит от сети")
                        page.screenshot(path=str(OUT/f"terms-wd-{coin}-{width}-{'dark' if dark else 'light'}.png"))
                        trigger=acc.locator(".terms-guide-trigger")
                        expect(trigger).to_have_text("Как вывести")
                        trigger.click()
                        sheet=root.locator(".terms-guide-sheet")
                        expect(sheet).to_be_visible()
                        expect(sheet.locator(".sh2")).to_have_text("Как вывести")
                        expected_steps=["Выберите монету и сеть","Укажите адрес кошелька и сумму вывода","Комиссия сети списывается сверх суммы перевода","Подтвердите вывод ПИН-кодом"]
                        steps=sheet.locator(".terms-guide-content > .box > .row")
                        expect(steps).to_have_count(len(expected_steps))
                        for i,label in enumerate(expected_steps):
                            expect(steps.nth(i).locator(".rt")).to_have_text(label)
                            expect(steps.nth(i).locator(".rt i")).to_have_count(0)
                            expect(steps.nth(i).locator(".ri")).to_be_visible()
                            assert steps.nth(i).evaluate("el => parseFloat(getComputedStyle(el).minHeight)")==60
                        expect(sheet.locator(".terms-guide-content > .note")).to_have_count(0)
                        page.screenshot(path=str(OUT/f"terms-guide-wd-{coin}-{width}-{'dark' if dark else 'light'}.png"))
                        page.keyboard.press("Escape")
                        expect(sheet).to_be_hidden()
                        expect(trigger).to_be_focused()
                    acc.locator("summary").click()
                expect(root.locator('details[data-terms-method="card"]')).to_have_count(0)
                card=root.locator(".tp-card")
                expect(card).to_be_hidden()
                root.locator('[data-tseg="2"]').click()
                check_terms_skeleton(page,card,".tbl:visible > .rl:visible > span")
                expect(card).to_be_visible()
                expect(root.locator(".tp-dep")).to_be_hidden()
                expect(root.locator(".tp-wd")).to_be_hidden()
                expect(card.locator("#tf-issue")).to_be_hidden()
                expect(card.locator(".gt:visible")).to_have_text(["Лимиты","Комиссии"])
                expect(card.locator("#lm-op").locator("..").locator("span").first).to_contain_text("На операцию")
                raise_link=card.locator(".terms-limit-link")
                expect(raise_link).to_be_visible()
                expect(raise_link).to_have_text("Поднять до 80 000 $")
                assert raise_link.evaluate("el => el.closest('.rl') === document.getElementById('lm-op').closest('.rl')")
                expect(card.locator("#lm-row")).to_be_hidden()
                raise_link.click()
                expect(root.locator("#lm-up")).to_be_visible()
                page.evaluate("lmSheet(null)")
                expect(root.locator("#lm-up")).to_be_hidden()
                expect(card.locator("[data-terms-card-capabilities]")).to_have_count(0)
                tabs=card.locator("#tf-seg [data-tf]")
                expect(root.locator(".seg.tseg > [data-tseg]")).to_have_text(["Пополнение","Вывод","Карта","QR"])
                expect(tabs).to_have_text(["Пластик","Путешествия","Онлайн"])
                assert tabs.evaluate_all("els => els.every(el => el.scrollWidth <= el.clientWidth + 1)")
                assert card.locator("#tf-seg").evaluate("el => el.classList.contains('ptabs')")
                expect(tabs.nth(0)).to_have_attribute("aria-selected","true")
                expect(card.locator("#tf-issue")).to_have_text("100 $")
                expect(card.locator(".pl-cash")).to_be_visible()
                expect(card.locator(".pl-cash > span")).to_have_text("Снятие наличных",use_inner_text=True)
                expect(card.locator(".pl-cash > b")).to_have_text("+1 % к сумме")
                expect(card.locator(".pl-cash i")).to_be_hidden()
                assert_secondary_values(card)
                for card_type in ("travel","online"):
                    card.locator(f'[data-tf="{card_type}"]').click()
                    expect(card.locator(f'[data-tf="{card_type}"]')).to_have_attribute("aria-selected","true")
                    expect(card.locator(".pl-cash")).to_be_visible()
                    expect(card.locator(".pl-cash > span")).to_have_text("Снятие наличных",use_inner_text=True)
                    expect(card.locator(".pl-cash > b")).to_have_text("Недоступно")
                    expect(card.locator(".pl-cash i")).to_be_hidden()
                    if card_type=="online":
                        expect(raise_link).to_be_hidden()
                    else:
                        expect(raise_link).to_be_visible()
                    expect(card.locator("#tf-issue")).to_be_hidden()
                    expect(card.locator("#tf-issue")).to_have_text("25 $" if card_type=="travel" else "5 $")
                    expect(card.locator(".gt:visible")).to_have_text(["Лимиты","Комиссии"])
                    expect(card.locator("[data-terms-card-commissions] > .rl")).to_have_count(3)
                    expect(root.locator(".tp-qr")).to_be_hidden()
                    assert_secondary_values(card)
                restrictions=card.locator('[data-terms-guide="card-restrictions"]')
                expect(restrictions).to_have_class(re.compile(r"\blnk\b"))
                assert restrictions.evaluate("el => getComputedStyle(el).fontSize === '16px' && getComputedStyle(el).fontWeight === '600'")
                assert raise_link.evaluate("el => {const a=getComputedStyle(el),b=getComputedStyle(document.querySelector('[data-terms-guide=card-restrictions]'));return a.color===b.color&&getComputedStyle(el.querySelector('span')).color===b.color&&a.fontWeight==='600'&&a.fontSize==='16px'}")
                expect(raise_link.locator("svg path")).to_have_count(1)
                common_conditions=["Карты используют общий баланс USD","Комиссия и курс конвертации доступны в деталях операции","Недоступно в России, Украине и 13 других странах","Запрещена покупка криптовалюты"]
                expect(card.locator("#tf-sub")).to_be_hidden()
                expect(card.locator(".note")).to_be_hidden()
                for kind in ("plastic","travel","online"):
                    card.locator(f'[data-tf="{kind}"]').click()
                    restrictions.click()
                    sheet=root.locator(".terms-guide-sheet")
                    expect(sheet.locator(".sh2")).to_have_text("Условия и ограничения")
                    labels=common_conditions+(["Снятие наличных в банкоматах недоступно"] if kind!="plastic" else [])+(["Apple Pay и Google Wallet недоступны"] if kind=="online" else [])
                    expect(sheet.locator(".terms-guide-content .row:visible .rt")).to_have_text(labels)
                    expect(sheet.locator(".terms-guide-content .rt i")).to_have_count(0)
                    country=sheet.locator("[data-terms-countries]")
                    expect(country).to_be_visible()
                    country.click()
                    expect(sheet.locator(".sh2")).to_have_text("Недоступные страны")
                    expect(sheet).to_be_visible()
                    expect(root.locator(".terms-guide-dim")).to_be_visible()
                    assert sheet.evaluate("el => el.style.height === '' && el.offsetHeight <= el.parentElement.clientHeight * .85 + 2")
                    countries=page.evaluate("PILOT_BANNED.map(ccName).sort((a,b)=>a.localeCompare(b,'ru'))")
                    paragraph=sheet.locator("p.terms-country-paragraph")
                    expect(paragraph).to_be_visible()
                    expect(paragraph.locator(".terms-country-name")).to_have_text(countries)
                    expect(paragraph.locator("img.terms-country-flag")).to_have_count(len(countries))
                    assert paragraph.locator("img.terms-country-flag").evaluate_all("els => Promise.all(els.map(async el => {await el.decode();const s=getComputedStyle(el);return el.naturalWidth>0&&el.naturalHeight>0&&s.width==='16px'&&s.height==='16px'&&s.borderRadius==='50%'})).then(results=>results.every(Boolean))")
                    assert paragraph.evaluate("el => [...el.querySelectorAll('.terms-country-item')].every((item,i,all)=>item.lastChild.textContent===(i===all.length-1?'.':',')&&item.firstElementChild.classList.contains('terms-country-flag'))")
                    assert paragraph.evaluate("el => el.scrollWidth <= el.clientWidth + 1")
                    expect(sheet.get_by_role("button",name="Понятно")).to_be_hidden()
                    expect(sheet.locator(".terms-guide-back")).to_have_class(re.compile(r"\bback\b"))
                    assert sheet.locator(".terms-guide-back svg").evaluate("el => el.outerHTML.replace(' aria-hidden=\"true\"','') === document.querySelector('#v-terms .head .back svg').outerHTML")
                    expect(sheet.locator(".terms-guide-back")).to_be_focused()
                    sheet.locator(".terms-guide-back").click()
                    expect(sheet.locator(".sh2")).to_have_text("Условия и ограничения")
                    expect(sheet.locator(".terms-guide-content .row:visible .rt")).to_have_text(labels)
                    expect(country).to_be_focused()
                    expect(sheet.get_by_role("button",name="Понятно")).to_be_visible()
                    page.keyboard.press("Escape")
                    expect(restrictions).to_be_focused()
                expect(card.locator('[data-terms-guide="card-compare"]')).to_have_count(0)
                expect(card.get_by_text("Сравнить карты",exact=True)).to_have_count(0)
                expect(card.locator("#tf-seg svg")).to_have_count(3)
                root.locator('[data-tseg="3"]').click()
                qr_pane=root.locator(".tp-qr")
                check_terms_skeleton(page,qr_pane,".tbl > .rl > span")
                expect(qr_pane).to_be_visible()
                expect(card).to_be_hidden()
                expect(qr_pane.locator(".tf-sub, .gt")).to_have_count(0)
                expect(card.locator("#tf-issue")).to_have_count(0)
                qr_table=qr_pane.locator("[data-terms-qr-tariff]")
                expect(qr_table).to_be_visible()
                expect(qr_table.locator(".rl > span")).to_have_text(["Где работает","Лимит на операцию","Курс"])
                expect(qr_table.locator(".rl > b")).to_have_text(["Любой QR СБП","100—100 000 ₽","1 $ = 85.43 ₽"])
                assert_secondary_values(qr_pane)
                assert "RUB" not in qr_pane.inner_text()
                page.screenshot(path=str(OUT/f"terms-card-qr-{width}-{'dark' if dark else 'light'}.png"))
                root.locator('[data-tseg="2"]').click()
                card.locator('[data-tf="plastic"]').click()
                expect(card.locator("#tf-issue")).to_be_hidden()
                expect(page.locator("#tf-issue")).to_have_count(1)
                restrictions=card.locator('[data-terms-guide="card-restrictions"]')
                expect(restrictions).to_be_visible()
                expect(card.get_by_text("Россия, Украина и ещё 13 стран",exact=True)).to_have_count(0)
                restrictions.click()
                sheet=root.locator(".terms-guide-sheet")
                expect(sheet).to_be_visible()
                expect(sheet.locator(".sh2")).to_have_text("Условия и ограничения")
                expect(sheet.get_by_text("Недоступно в России, Украине и 13 других странах",exact=True)).to_be_visible()
                page.keyboard.press("Escape")
                expect(sheet).to_be_hidden()
                expect(restrictions).to_be_focused()
                page.screenshot(path=str(OUT/f"terms-card-{width}-{'dark' if dark else 'light'}.png"))
                root.locator('[data-tseg="0"]').click()
                assert not root.locator(".tp-dep").evaluate("el => el.inert"), "Cached tab must open immediately"
                expect(card).to_be_hidden()
                expect(page.locator("#v-card-tariffs #tf-issue")).to_have_count(1)
                root.locator('[data-tseg="2"]').click()
                expect(card.locator("#tf-issue")).to_be_hidden()
                page.evaluate("show('card-tariffs')")
                expect(page.locator("#v-card-tariffs #tf-issue")).to_be_visible()
                assert not errors,errors
                page.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
