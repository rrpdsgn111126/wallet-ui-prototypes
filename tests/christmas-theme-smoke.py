"""Seasonal preview: compare unchanged layout against the same runtime without the decorative layer."""
import os, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"artifacts/christmas-theme"
OUT.mkdir(parents=True,exist_ok=True)
PORT=8766
server=subprocess.Popen([sys.executable,"-m","http.server",str(PORT),"--bind","127.0.0.1"],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
BASE=f"http://127.0.0.1:{PORT}/transfi-remittance/"
def geometry(page,selectors):
    return page.evaluate("""ss=>ss.map(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})""",selectors)
def original_geometry(page,selectors):
    before=geometry(page,selectors)
    page.evaluate("""()=>{document.querySelectorAll('.christmas-snow').forEach(e=>e.style.display='none');document.querySelector('#christmas-theme-css').disabled=true}""")
    after=geometry(page,selectors)
    page.evaluate("""()=>{document.querySelector('#christmas-theme-css').disabled=false;document.querySelectorAll('.christmas-snow').forEach(e=>e.style.removeProperty('display'))}""")
    assert before==after,(selectors,before,after)
def verify_asset(page,selector,pseudo,filename,dims):
    result=page.locator(selector).evaluate("""async(e,args)=>{const s=getComputedStyle(e,args[0]);const url=s.backgroundImage.slice(5,-2);const img=new Image();img.src=url;await img.decode();return [url.includes(args[1]),img.naturalWidth,img.naturalHeight,s.pointerEvents]}""",[pseudo,filename])
    if dims is None:
        assert result[0] and result[1]>0 and result[2]>0 and result[3]=="none",result
    else:
        assert result==[True,*dims,"none"],result
def hat_clipping(page,selector):
    return page.locator(selector).evaluate("""async e=>{
      const phone=e.closest('.phone'),p=phone.getBoundingClientRect(),r=e.getBoundingClientRect();
      const sx=p.width/phone.offsetWidth,sy=p.height/phone.offsetHeight;
      const s=getComputedStyle(e,'::after'),frame=getComputedStyle(phone);
      const radius=parseFloat(frame.borderTopLeftRadius);
      const x0=(r.left-p.left)/sx+parseFloat(s.left),y0=(r.top-p.top)/sy+parseFloat(s.top);
      const width=parseFloat(s.width),height=parseFloat(s.height);
      const matrix=new DOMMatrixReadOnly(s.transform),[ox,oy]=s.transformOrigin.split(' ').map(parseFloat);
      const img=new Image();img.src=s.backgroundImage.slice(5,-2);await img.decode();
      const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
      const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
      const rgba=ctx.getImageData(0,0,c.width,c.height).data;
      let visible=0,clipped=0;
      for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
        if(rgba[(y*c.width+x)*4+3]<=10)continue;
        const tx=(x+.5)*width/c.width-ox,ty=(y+.5)*height/c.height-oy;
        const px=x0+ox+matrix.a*tx+matrix.c*ty+matrix.e,py=y0+oy+matrix.b*tx+matrix.d*ty+matrix.f;
        const dx=Math.max(0,radius-px),dy=Math.max(0,radius-py);
        visible++;if(px<0||py<0||px>phone.offsetWidth||py>phone.offsetHeight||dx*dx+dy*dy>radius*radius)clipped++;
      }
      return {radius,clip:frame.clipPath,left:s.left,top:s.top,width:s.width,visible,clipped}
    }""")
def snow_speeds(page,selector):
    # Measure actual rendered movement at two points in the linear CSS animation.
    # Seek to active times rather than relying on frame scheduling or loop boundaries.
    return page.locator(selector+" .christmas-flake").evaluate_all("""async es=>{
      const entries=es.map(e=>{
        const a=e.getAnimations().find(a=>a.animationName==='christmas-fall');
        const t=a.effect.getTiming(),old=a.currentTime,running=a.playState==='running';
        a.pause();return {e,a,t,old,running}
      });
      await Promise.all(entries.map(x=>x.a.ready));
      return entries.map(({e,a,t,old,running})=>{
        const y=f=>{a.currentTime=t.delay+t.duration*(2+f);return new DOMMatrixReadOnly(getComputedStyle(e).transform).m42};
        const speed=(y(.65)-y(.25))/(t.duration*.4/1000);
        a.currentTime=old;if(running)a.play();
        return speed
      })
    }""")
try:
    time.sleep(.5)
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="chrome")
        for width in (390,430):
            page=browser.new_page(viewport={"width":width,"height":932},device_scale_factor=1,reduced_motion="reduce")
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.goto(BASE,wait_until="load")
            expect(page.locator("#v-home.on")).to_be_visible(timeout=30000)
            page.wait_for_function("!!window.altWithdrawRouteExperiment && !!document.querySelector('#v-home .feed') && !!document.querySelector('link[data-exp-route-css]')?.sheet")
            expect(page.locator("#v-home .card:not(.ghost)").first).to_be_visible()
            verify_asset(page,"#v-home > .hdr","::before","navbar-branch.png",[1459,637])
            banner=page.locator("#v-home .sbn.christmas-first-purchase")
            expect(banner).to_be_visible()
            expect(banner).to_contain_text("Сделайте первую покупку")
            verify_asset(page,"#v-home .sbn.christmas-first-purchase","::after","banner-snow-live.webp",None)
            assert banner.evaluate("""async e=>{const s=getComputedStyle(e,'::after'),img=new Image();img.src=s.backgroundImage.slice(5,-2);await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);const a=ctx.getImageData(0,0,c.width,c.height).data;let transparent=false,visible=false;for(let i=3;i<a.length;i+=4){if(a[i]<10)transparent=true;if(a[i]>240)visible=true;if(transparent&&visible)return true}return false}"""),"Original banner snow must have transparency"
            assert banner.evaluate("""e=>{const card=document.querySelector('#v-home .cardrow').getBoundingClientRect(),r=e.getBoundingClientRect(),p=getComputedStyle(e,'::after'),h=parseFloat(p.height);return parseFloat(p.top)===7&&r.top-card.bottom>=h*.5-7-1&&Number(getComputedStyle(e.querySelector('.pt')).zIndex)>Number(p.zIndex)}"""),"Banner snow offset, card clearance or text stacking"

            assert page.locator("#v-home .who").evaluate("(e)=>getComputedStyle(e,'::after').backgroundImage==='none'"),"Home hat must be absent"
            original_geometry(page,["#v-home > .hdr","#v-home .uav","#v-home .uname","#v-home .hacts","#v-home .card","#v-home .hh"])
            snow=page.locator("#v-home .christmas-snow")
            assert snow.evaluate("""e=>{const root=document.documentElement,old=root.classList.contains('dark');root.classList.remove('dark');const light=Number(getComputedStyle(e).opacity);root.classList.add('dark');const dark=Number(getComputedStyle(e).opacity);root.classList.toggle('dark',old);return light===1&&dark===.25}"""),"Snow opacity must follow theme"
            assert snow.evaluate("(e)=>getComputedStyle(e).pointerEvents==='none'&&e.inert")
            assert page.evaluate("""()=>{const root=document.documentElement,old=root.classList.contains('dark');const layers=[...document.querySelectorAll('.christmas-snow')];root.classList.remove('dark');const light=layers.every(l=>Number(getComputedStyle(l).opacity)===1&&[...l.querySelectorAll('.christmas-flake')].every(f=>getComputedStyle(f).color==='rgb(255, 255, 255)'&&Number(getComputedStyle(f).opacity)===1));root.classList.add('dark');const dark=layers.every(l=>Number(getComputedStyle(l).opacity)===.25&&[...l.querySelectorAll('.christmas-flake')].every(f=>Number(getComputedStyle(f).opacity)<=1));root.classList.toggle('dark',old);return light&&dark}"""),"All snowfall layers must follow light/dark contrast"
            assert snow.locator(".christmas-flake").first.evaluate("(e)=>getComputedStyle(e).animationName==='none'")
            page.emulate_media(reduced_motion="no-preference")
            page.wait_for_timeout(250)
            particle=snow.locator(".christmas-flake").nth(3)
            x=particle.evaluate("(e)=>getComputedStyle(e).transform")
            page.wait_for_timeout(450)
            assert x!=particle.evaluate("(e)=>getComputedStyle(e).transform"),"Snow is not moving"
            page.screenshot(path=str(OUT/f"home-{width}.png"))
            page.locator(".bnv [data-mb='card']").click()
            expect(page.locator("#v-card.on")).to_be_visible()
            expect(page.locator("#v-card .bnv-mark")).to_be_visible()
            verify_asset(page,"#v-card > .head","::before","navbar-branch.png",[1459,637])
            assert page.locator("#v-card > .head .bnv-mark").evaluate("(e)=>getComputedStyle(e,'::after').backgroundImage==='none'"),"Card hat must be absent"
            original_geometry(page,["#v-card > .head","#v-card .bnv-mark","#v-card .h1","#v-card .mc-vp"])
            page.screenshot(path=str(OUT/f"card-{width}.png"))
            page.locator(".bnv [data-mb='home']").click()
            expect(page.locator("#v-home.on")).to_be_visible()
            feed=page.locator("#v-home .feed")
            feed.hover()
            page.mouse.wheel(0,320)
            page.wait_for_timeout(350)
            assert feed.evaluate("(e)=>e.scrollTop>0"),"History did not scroll"
            page.locator("#v-home .who").click()
            expect(page.locator("#v-profile.on")).to_be_visible()
            page.goto(BASE+"?screen=welcome",wait_until="load")
            expect(page.locator("#v-welcome.on")).to_be_visible(timeout=30000)
            expect(page.locator("#v-welcome .hero .h2")).to_have_text("Вход в кошелёк")
            verify_asset(page,"#v-welcome .christmas-logo-anchor","::before","pin-evergreen.png",[1448,1086])
            expect(page.locator("#v-welcome .christmas-flake > svg")).to_have_count(26)
            expect(page.locator("#v-welcome .christmas-flake > span")).to_have_count(0)
            original_geometry(page,["#v-welcome .hero .cn","#v-welcome .hero .h2","#v-welcome .fld","#v-welcome .foot"])
            page.wait_for_timeout(250)
            f=page.locator("#v-welcome .christmas-flake").nth(5)
            page.emulate_media(reduced_motion="no-preference")
            page.wait_for_timeout(100)
            before=f.evaluate("(e)=>getComputedStyle(e).transform")
            page.wait_for_timeout(450)
            assert before!=f.evaluate("(e)=>getComputedStyle(e).transform")
            page.screenshot(path=str(OUT/f"welcome-{width}.png"))
            page.goto(BASE+"?screen=lock",wait_until="load")
            expect(page.locator("#v-lock.on")).to_be_visible(timeout=30000)
            page.wait_for_function("!!document.querySelector('#v-lock .christmas-logo-anchor')")
            verify_asset(page,"#v-lock .christmas-logo-anchor","::before","pin-evergreen.png",[1448,1086])
            page.wait_for_timeout(800)
            original_geometry(page,["#v-lock .cn","#v-lock .lock-sub","#v-lock .sheet","#v-lock .kb"])
            assert page.locator("#v-lock .christmas-snow").evaluate("(e)=>e.getBoundingClientRect().bottom<=document.querySelector('#v-lock .sheet').getBoundingClientRect().top+2")
            page.emulate_media(reduced_motion="reduce")
            flakes=page.locator("#v-lock .christmas-flake")
            assert flakes.count()==26
            assert flakes.evaluate_all("""es=>es.every((e,i)=>{const c=getComputedStyle(e),shaped=i%5===0;return parseFloat(c.width)===(shaped?4*(7+i%6):Math.max(4*(2+i%4),18))&&c.color==='rgb(255, 255, 255)'&&Number(c.opacity)>=.85&&c.animationName==='none'})"""),"PIN snow size, whiteness or reduced motion"
            assert page.locator("#v-home .christmas-flake").evaluate_all("""es=>es.every((e,i)=>parseFloat(e.style.getPropertyValue('--size'))===(i%5===0?7+i%6:9)&&Number(e.style.getPropertyValue('--alpha'))<1)"""),"Home snow changed"
            page.emulate_media(reduced_motion="no-preference")
            flake=flakes.nth(5)
            before=flake.evaluate("(e)=>getComputedStyle(e).transform")
            page.wait_for_timeout(450)
            assert before!=flake.evaluate("(e)=>getComputedStyle(e).transform"),"PIN snow not moving"
            pin_speeds=snow_speeds(page,"#v-lock")
            assert all(s>0 for s in pin_speeds),pin_speeds
            page.screenshot(path=str(OUT/f"pin-{width}.png"))
            page.locator("#v-lock [data-k='1']").click()
            expect(page.locator("#pins-lock .pin.f")).to_have_count(1)
            page.locator("#v-lock [data-k='del']").click()
            expect(page.locator("#pins-lock .pin.f")).to_have_count(0)
            for n in "1234":page.locator(f"#v-lock [data-k='{n}']").click()
            expect(page.locator("#v-home.on")).to_be_visible(timeout=30000)
            page.wait_for_function("!!window.altWithdrawRouteExperiment && !!document.querySelector('#v-home .feed .op')")
            samples=page.evaluate("""()=>{const ops=PV.data['/operations'].operations,find=f=>ops.find(f)?.id;return {crypto:find(o=>o.kind==='withdrawal'&&o.coin==='USDT'&&!o.bank_rail),bank:find(o=>o.bank_rail&&o.status==='confirmed'),card:find(o=>o.kind==='card'&&o.settled_at),sbp:find(o=>o.network==='sbp')}}""")
            assert all(samples.values()),samples
            for kind,opid in samples.items():
                page.locator("#v-home .feed .op[data-id='"+opid+"']").click()
                expect(page.locator("#v-details.on")).to_be_visible()
                page.locator("#v-details > .wrap").evaluate("(e)=>e.scrollTop=0")
                expect(page.locator("#d-cat")).to_be_visible()
                assert page.locator("#d-cat").evaluate("(e)=>e.getBoundingClientRect().top>=e.parentElement.getBoundingClientRect().top-1"),"Icon clipped by retained scroll"
                verify_asset(page,"#d-cat","::before","pin-evergreen.png",[1448,1086])
                assert page.locator("#d-cat").evaluate("(e)=>getComputedStyle(e,'::before').width==='140px'&&getComputedStyle(e).overflow==='visible'")
                original_geometry(page,["#v-details .head","#d-cat","#d-amt","#d-sub","#d-badge","#d-money","#d-box"])
                details_snow=page.locator("#v-details .christmas-snow")
                assert details_snow.evaluate("(e)=>e.inert&&getComputedStyle(e).pointerEvents==='none'")
                page.emulate_media(reduced_motion="reduce")
                assert details_snow.locator(".christmas-flake").count()==14
                assert details_snow.locator(".christmas-flake").evaluate_all("""es=>es.every((e,i)=>{const c=getComputedStyle(e);return c.animationName==='none'&&c.color==='rgb(255, 255, 255)'&&parseFloat(c.width)===(i%5===0?3*(7+i%6):Math.max(3*(2+i%4),14))})""")
                page.wait_for_timeout(150)
                assert details_snow.evaluate("""e=>{const t=[...document.querySelectorAll('#v-details > .wrap > :is(.box,.warn)')].find(x=>!x.hidden&&x.getClientRects().length&&x.clientHeight>0);return !t||e.getBoundingClientRect().bottom<=t.getBoundingClientRect().top+2}"""),"Snow overlaps data"
                page.emulate_media(reduced_motion="no-preference")
                pflake=details_snow.locator(".christmas-flake").nth(5)
                pos=pflake.evaluate("(e)=>getComputedStyle(e).transform")
                page.wait_for_timeout(450)
                assert pos!=pflake.evaluate("(e)=>getComputedStyle(e).transform")
                detail_speeds=snow_speeds(page,"#v-details")
                assert all(abs(d-p)/p<.025 for d,p in zip(detail_speeds,pin_speeds)),(width,kind,detail_speeds,pin_speeds)
                print(f"{width}px {kind}: PIN {pin_speeds[0]:.2f} px/s, details {detail_speeds[0]:.2f} px/s")
                page.screenshot(path=str(OUT/f"details-{kind}-{width}.png"))
                if kind=="bank":
                    page.locator("#d-receipt").click()
                    expect(page.locator("#v-receipt.on")).to_be_visible()
                    page.locator("#v-receipt .back").click()
                    expect(page.locator("#v-details.on")).to_be_visible()
                page.locator("#v-details .back").click()
                expect(page.locator("#v-home.on")).to_be_visible()
            assert not errors,errors
            # The default and legacy query URL must both render only SVG snowflakes.
            page.emulate_media(reduced_motion="reduce")
            for selector,count in (("#v-home",24),("#v-details",14),("#v-lock",26),("#v-welcome",26)):
                expect(page.locator(selector+" .christmas-flake > svg")).to_have_count(count)
                expect(page.locator(selector+" .christmas-flake > span")).to_have_count(0)
            page.goto(BASE+"?snow=flakes",wait_until="load")
            expect(page.locator("#v-home.on")).to_be_visible(timeout=30000)
            page.wait_for_function("!!window.altWithdrawRouteExperiment && !!document.querySelector('#v-home .feed .op')")
            for selector,count in (("#v-home",24),("#v-details",14),("#v-lock",26),("#v-welcome",26)):
                expect(page.locator(selector+" .christmas-flake > svg")).to_have_count(count)
                expect(page.locator(selector+" .christmas-flake > span")).to_have_count(0)
            original_geometry(page,["#v-home > .hdr","#v-home .card","#v-home .hh"])
            page.screenshot(path=str(OUT/f"home-flakes-{width}.png"))
            page.goto(BASE+"?screen=lock&snow=flakes",wait_until="load")
            expect(page.locator("#v-lock.on")).to_be_visible(timeout=30000)
            expect(page.locator("#v-lock .christmas-flake > svg")).to_have_count(26)
            expect(page.locator("#v-lock .christmas-flake > span")).to_have_count(0)
            original_geometry(page,["#v-lock .cn","#v-lock .sheet","#v-lock .kb"])
            page.screenshot(path=str(OUT/f"pin-flakes-{width}.png"))
            for n in "1234":page.locator(f"#v-lock [data-k='{n}']").click()
            expect(page.locator("#v-home.on")).to_be_visible(timeout=30000)
            expect(page.locator("#v-home .christmas-flake > span")).to_have_count(0)
            page.wait_for_function("!!window.altWithdrawRouteExperiment && !!document.querySelector('#v-home .feed .op')")
            opid=page.evaluate("()=>PV.data['/operations'].operations.find(o=>o.kind==='withdrawal'&&o.coin==='USDT'&&!o.bank_rail)?.id")
            assert opid
            page.locator("#v-home .feed .op[data-id='"+opid+"']").click()
            expect(page.locator("#v-details.on")).to_be_visible()
            original_geometry(page,["#v-details .head","#d-cat","#d-amt","#d-sub","#d-badge","#d-money","#d-box"])
            page.screenshot(path=str(OUT/f"details-flakes-{width}.png"))
            page.locator("#v-details .back").click()
            expect(page.locator("#v-home.on")).to_be_visible()
            assert not errors,errors
            page.close()
        # Desktop uses a scaled, clipped phone frame. Check opaque PNG pixels,
        # not just its bounding box (transparent corners may cross the clip).
        page=browser.new_page(viewport={"width":1440,"height":1000},device_scale_factor=1,reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(BASE,wait_until="load")
        expect(page.locator("#v-home.on")).to_be_visible(timeout=30000)
        page.wait_for_function("!!window.altWithdrawRouteExperiment && !!document.querySelector('link[data-exp-route-css]')?.sheet")
        assert page.locator("#v-home .who").evaluate("(e)=>getComputedStyle(e,'::after').backgroundImage==='none'"),"Home hat must be absent"
        original_geometry(page,["#v-home > .hdr","#v-home .uav","#v-home .uname","#v-home .hacts","#v-home .card"])
        page.screenshot(path=str(OUT/"home-desktop-1440.png"))
        page.locator(".bnv [data-mb='card']").click()
        expect(page.locator("#v-card.on")).to_be_visible()
        verify_asset(page,"#v-card > .head","::before","navbar-branch.png",[1459,637])
        assert page.locator("#v-card > .head .bnv-mark").evaluate("(e)=>getComputedStyle(e,'::after').backgroundImage==='none'"),"Card hat must be absent"
        page.screenshot(path=str(OUT/"card-desktop-1440.png"))
        page.locator(".bnv [data-mb='home']").click()
        expect(page.locator("#v-home.on")).to_be_visible()
        page.locator("#v-home .who").click()
        expect(page.locator("#v-profile.on")).to_be_visible()
        assert not errors,errors
        page.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=5)
