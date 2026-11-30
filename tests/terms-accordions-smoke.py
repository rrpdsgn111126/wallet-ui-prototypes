#!/usr/bin/env python3
"""Verify terms accordions, original tariff data and accessible bottom sheets."""
from pathlib import Path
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
                page.wait_for_function("window.altWithdrawRouteExperiment && document.querySelector('#v-terms[data-terms-accordion]')")
                if dark:
                    page.evaluate("document.documentElement.classList.add('dark')")
                page.evaluate("termsOpen(0)")
                root=page.locator("#v-terms")
                expect(root).to_be_visible()
                for key in ("sbp","dep-USDT","dep-USDC"):
                    acc=root.locator(f'details[data-terms-method="{key}"]')
                    expect(acc).to_have_count(1)
                    expect(acc).not_to_have_attribute("open","")
                    if not acc.is_visible():
                        continue # Provider capability flags are preserved.
                    acc.locator("summary").click()
                    expect(acc).to_have_attribute("open","")
                    expect(acc.locator(".tbl").first).to_be_visible()
                    trigger=acc.locator(".terms-guide-trigger")
                    trigger.click()
                    sheet=root.locator(".terms-guide-sheet")
                    expect(sheet).to_be_visible()
                    expect(sheet.locator(".sh2")).to_have_text("Как проходит пополнение")
                    page.keyboard.press("Escape")
                    expect(sheet).to_be_hidden()
                    expect(trigger).to_be_focused()
                    acc.locator("summary").click()
                root.locator('[data-tseg="1"]').click()
                expect(root.locator(".tp-wd")).to_be_visible()
                expect(root.locator(".tp-dep")).to_be_hidden()
                for coin in ("USDT","USDC"):
                    expect(root.locator(f'details[data-terms-method="wd-{coin}"]')).to_have_count(1)
                card=root.locator('details[data-terms-method="card"]')
                card.locator("summary").click()
                expect(card.locator("#tf-issue")).to_be_visible()
                expect(page.locator("#tf-issue")).to_have_count(1)
                page.screenshot(path=str(OUT/f"terms-card-{width}-{'dark' if dark else 'light'}.png"))
                card.locator("summary").click()
                page.evaluate("show('card-tariffs')")
                expect(page.locator("#v-card-tariffs #tf-issue")).to_be_visible()
                assert not errors,errors
                page.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
