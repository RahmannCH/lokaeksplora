"""Run student journeys and responsive checks against dist only."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
out=root/'test-results'/'visual'
out.mkdir(exist_ok=True,parents=True)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root/'dist')))
Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
try:
 with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,headless=True,args=['--disable-dev-shm-usage'])
    errors=[]
    page=browser.new_page(reduced_motion='reduce',accept_downloads=True)
    page.clock.set_fixed_time('2026-12-30T06:00:00Z')
    page.set_default_timeout(3500)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.goto(url,wait_until='networkidle')
    L=page.locator
    def goto(route):
        page.goto(url+'#'+route)
        page.wait_for_function("r=>location.hash==='#'+r",arg=route)
        page.wait_for_timeout(60)
    def click(key):L(f'[data-act="{key}"]').first.click()
    def esc():page.keyboard.press('Escape')
    def shot(name):page.screenshot(path=str(out/(name+'.png')))
    for mode in ['light','dark']:
        if mode=='dark':click('theme')
        for w,h in [(320,640),(390,844),(768,1024),(1024,768),(1440,900)]:
            page.set_viewport_size({'width':w,'height':h})
            for route in ['beranda','agenda','program','organisasi','kabar','galeri','transparansi','arsip','bantuan']:
                goto(route)
                assert L('main h1').count()==1,route
                if page.evaluate('document.documentElement.scrollWidth>innerWidth+1'):
                    errors.append(f'{mode}/{w}/{route}: overflow')
                assert page.evaluate('Array.from(document.images).every(i=>i.naturalWidth>0 && getComputedStyle(i).backgroundColor==="rgb(2, 20, 70)" || i.className==="panorama" && i.naturalWidth>0)')
                if w in (390,1440) and route in ('program','agenda') and (mode=='light' or w==390):
                    shot(f'{route}-{mode}-{w}')
                if w==1440 and route=='beranda' and mode=='light':
                    L('.pathways').scroll_into_view_if_needed()
                    shot('departemen-1440')
            if w==390:
                click('menu')
                assert L('#nav').is_visible()
                esc()
                assert not L('#nav').is_visible()
        print(mode,'45 tampilan dan menu ponsel diperiksa',flush=True)
        goto('beranda')
        click('unitlink:PADI')
        L('#unit').wait_for()
        assert L('#unit').input_value()=='PADI'
        click('clear')
        assert L('.program-open').count()==49
        L('#find').fill('htc')
        assert L('.program-open').count()==1
        L('#find').fill('zzzzzz')
        assert L('.program-open').count()==0
        click('clear')
        L('#status').select_option('Sudah terjadwal')
        assert L('.program-open').count()==3
        click('pin:1')
        click('saved')
        assert L('.program-open').count()==1
        page.reload(wait_until='networkidle')
        assert L('.pin[aria-pressed=true]').count()==1
        click('saved')
        click('prog:1')
        L('dialog [data-act="save:1"]').click()
        esc()
        assert L('.program-open').count()==0
        click('clear')
        goto('agenda')
        L('.alternatives').scroll_into_view_if_needed()
        if mode=='light':shot('muker-1440')
        L('#bulan').select_option('2')
        L('#certainty').select_option('pilihan')
        click('day:2027-02-27')
        assert L('#certainty').input_value()=='pilihan'
        assert L('.event-list .event').count()==1
        click('resetday')
        click('legend:6')
        assert not L('dialog [data-act^="ics:"]').count()
        esc()
        assert L('.options button').count()==3
        L('.options button').nth(1).click()
        assert '27–28 Maret' in L('dialog').inner_text()
        esc()
        click('allmonth')
        assert L('dialog .event').count()==13
        esc()
        click('month:1')
        assert L('#bulan').input_value()=='3'
        click('month:-1')
        goto('agenda/1')
        with page.expect_download() as pending:click('ics:1')
        assert 'DTEND;VALUE=DATE:20270116' in pending.value.path().read_text()
        esc()
        goto('agenda/987')
        assert 'Agenda tidak tersedia' in L('#modalTitle').inner_text()
        esc()
        goto('organisasi')
        L('summary').first.click()
        assert L('details li').count()==4
        for i,k in enumerate(['HR','PSDM','ORSE','SOSMA','KOMINFO','HARMONI','PADI']):
            L('#orgfilter').select_option(k)
            click('dep:'+str(i))
            assert k in L('#modalTitle').inner_text()
            assert L('dialog [data-act^="prog:"]').count()==[10,7,5,3,6,2,4][i]
            if k=='PADI':
                L('dialog [data-act="prog:46"]').click()
                assert L('#modalTitle').inner_text()=='HIMAKOM Tech Club'
                click('back')
                assert page.evaluate("document.activeElement.dataset.act==='prog:46'")
            esc()
        goto('bantuan')
        L('summary').first.click()
        assert L('details[open]').count()==1
        for kind in ('oprec','aspirasi'):
            goto(kind)
            if kind=='oprec':click('try:oprec')
            assert not L('#simulate').evaluate('(f)=>f.checkValidity()')
            L('input[name=nick]').fill('Contoh')
            L('select[name=unit]').select_option('HR')
            L('textarea').fill('Pesan untuk simulasi.')
            L('#simulate button').click()
            L('#revise').click()
            L('#simulate button').click()
            click('done')
            assert 'tidak ada data' in L('dialog').inner_text().lower()
            esc()
        click('search')
        L('#quick').fill('oprec')
        L('#hits [data-act="prog:1"]').click()
        L('dialog [data-act="event:2"]').click()
        assert 'Gelombang 2' in L('#modalTitle').inner_text()
        click('back')
        assert page.evaluate("document.activeElement.dataset.act==='event:2'")
        click('back')
        assert L('#quick').input_value()=='oprec'
        assert page.evaluate("document.activeElement.dataset.act==='prog:1'")
        assert not L('[data-act=back]').count()
        L('#quick').fill('Tech Club')
        L('#hits button').first.click()
        assert 'Tech Club' in L('#modalTitle').inner_text()
        esc()
        assert page.evaluate("document.activeElement.dataset.act==='search'")
        goto('galeri')
        click('gallery:0')
        page.keyboard.press('ArrowRight')
        assert 'Logo bersih' in L('dialog').inner_text()
        esc()
        print(mode,'program, favorit, tanggal, ICS, organisasi, formulir, pencarian dan galeri lulus',flush=True)
    page.set_viewport_size({'width':390,'height':844})
    goto('organisasi')
    L('#orgfilter').select_option('PSDM')
    click('dep:1')
    assert L('#dialog .listitem').count()==7
    shot('psdm-dark-390')
    esc()
    click('search')
    L('#quick').fill('7 Januari')
    assert L('#hits button').count()==2
    shot('pencarian-dark-390')
    esc()
    assert not errors,errors
    offline=browser.new_page(java_script_enabled=False)
    offline.goto(url)
    assert offline.locator('main ul li').count()==13
    assert offline.locator('main ol li').count()==49
    offline.locator('[href="#simple-directory"]').click()
    assert offline.locator('#simple-directory').is_visible()
    for mode in ['light','dark']:
        offline.emulate_media(color_scheme=mode)
        for w,h in [(320,568),(568,320),(390,844),(1440,900)]:
            offline.set_viewport_size({'width':w,'height':h})
            offline.goto(url)
            assert offline.evaluate('document.documentElement.scrollWidth<=innerWidth')
            offline.goto(url+'404.html')
            assert offline.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert offline.locator('img').evaluate('el=>el.naturalWidth>0 && getComputedStyle(el).backgroundColor==="rgb(2, 20, 70)"')
            if w==390 and mode=='dark':
                offline.screenshot(path=str(out/'404-dark-390.png'))
            offline.locator('[href="/#agenda"]').click()
            assert offline.locator('main ul li').count()==13
    failed=browser.new_page(viewport={'width':390,'height':844},color_scheme='light')
    failed.route('**/events.js',lambda route:route.abort())
    failed.goto(url+'#program/46')
    failed.get_by_text('Tampilan interaktif gagal dimuat.',exact=False).wait_for(timeout=3000)
    failed.evaluate('document.fonts.ready')
    failed.screenshot(path=str(out/'pemulihan-light-390.png'))
    failed.unroute('**/events.js')
    failed.get_by_role('button',name='Muat ulang').click()
    failed.locator('#modalTitle').wait_for()
    assert failed.locator('#modalTitle').inner_text()=='HIMAKOM Tech Club'
    print('Fallback tanpa JavaScript serta gangguan pemuatan data lulus.')
    browser.close()
finally:srv.shutdown()
