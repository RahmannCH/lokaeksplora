"""Local Chromium test for the public candidate. Uses a loopback ephemeral server."""
from functools import partial
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import os,json
root=Path(__file__).resolve().parents[1]
out=root/'test-results'/'visual'
out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root/'dist')))
Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
try:
 with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    for width,height in [(1440,900),(390,844),(320,640)]:
     page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
     page.clock.set_fixed_time('2026-12-30T06:00:00Z')
     errors=[]
     page.on('pageerror',lambda err:errors.append(str(err)))
     page.goto(url,wait_until='networkidle')
     page.get_by_role('heading',name='Loka Eksplora',exact=True).wait_for()
     page.screenshot(path=str(out/f'beranda-{width}.png'),full_page=False)
     assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
     page.goto(url+'#organisasi');page.get_by_role('heading',name='Koheren').wait_for()
     assert page.get_by_role('heading',name='Dewan Pertimbangan Organisasi').count()==1
     page.screenshot(path=str(out/f'organisasi-{width}.png'),full_page=True)
     page.goto(url+'#agenda');page.get_by_role('heading',name='Agenda HIMAKOM').wait_for()
     page.locator('#bulan').select_option('2');page.get_by_role('button',name='MUKER',exact=False).first.wait_for()
     for m,label in [('2','Opsi 1'),('3','Opsi 2'),('4','Opsi 3')]:
      page.locator('#bulan').select_option(m)
      assert page.get_by_role('button',name=label,exact=False).count()>=1
     page.locator('#bulan').select_option('1')
     page.locator('[data-act="event:1"]').click()
     assert 'Rekrutmen' in page.locator('dialog').inner_text()
     page.keyboard.press('Escape')
     page.goto(url+'#galeri');page.locator('[data-act="gallery:0"]').click()
     page.locator('dialog img.gal').wait_for()
     page.locator('dialog img.gal').evaluate('(i)=>i.decode()')
     assert page.locator('dialog img.gal').evaluate('(i)=>getComputedStyle(i).backgroundColor')=='rgb(2, 20, 70)'
     if width==390:
      page.screenshot(path=str(out/'logo-390.png'))
      page.get_by_role('button',name='Berikutnya').click()
      page.locator('dialog img.gal').wait_for()
      page.wait_for_function("document.querySelector('dialog img.gal').complete && document.querySelector('dialog img.gal').naturalWidth>0")
      assert page.locator('dialog img.gal').evaluate('(i)=>getComputedStyle(i).backgroundColor')=='rgb(2, 20, 70)'
      page.screenshot(path=str(out/'logo-bersih-390.png'))
      page.keyboard.press('Escape')
      page.get_by_role('button',name='Tema gelap').click()
      page.locator('[data-act="gallery:0"]').click()
      page.get_by_role('button',name='Berikutnya').click()
      page.wait_for_function("document.querySelector('dialog img.gal').complete && document.querySelector('dialog img.gal').naturalWidth>0")
      assert page.locator('dialog img.gal').evaluate('(i)=>getComputedStyle(i).backgroundColor')=='rgb(2, 20, 70)'
      page.screenshot(path=str(out/'logo-bersih-dark-390.png'))
     page.keyboard.press('Escape')
     page.goto(url+'#bantuan')
     assert page.get_by_text('lokaeksplora@gmail.com',exact=True).count()>=1
     assert not errors,errors
     page.close()
    # Fixtures are intercepted in a separate page; never written to source or build.
    page=browser.new_page(viewport={'width':390,'height':844},timezone_id='America/Los_Angeles')
    data=json.loads((root/'dist/events.js').read_text().split('=',1)[1].strip())
    sample=dict(id=90,pid=2,name='TEST utama satu',start='2027-07-07',end='2027-07-07',desc='Fixture pengujian',unit='Pengurus Inti',cat='Rekrutmen',show=True,status='Rencana',room='',lead='',option=False,routine=False,colorCustom='#ef8129')
    extras=[sample,dict(sample,id=91,pid=3,name='TEST utama dua'),dict(sample,id=92,pid=4,name='TEST rutin satu',routine=True),dict(sample,id=93,pid=5,name='TEST rutin dua',routine=True),dict(sample,id=94,name='TEST batal',status='Batal'),dict(sample,id=95,name='TEST ditunda',status='Ditunda'),dict(sample,id=96,name='TEST opsi satu',option=True,pid=7),dict(sample,id=97,name='TEST opsi dua',option=True,pid=7)]
    page.route('**/events.js',lambda route:route.fulfill(status=200,content_type='text/javascript',body='export const events = '+json.dumps(data+extras)))
    page.goto(url+'#agenda')
    page.get_by_role('heading',name='Agenda HIMAKOM').wait_for()
    assert 'WITA' in page.locator('main').inner_text()
    page.locator('#bulan').select_option('7')
    assert page.get_by_role('button',name='TEST batal',exact=False).count()==0
    assert 'Ditunda' in page.locator('[data-act="event:95"]').inner_text()
    assert page.locator('[data-act="event:90"]').evaluate("(e)=>e.style.getPropertyValue('--event')")=='#ef8129'
    page.locator('[data-act="event:90"]').click()
    dialog=page.locator('dialog')
    assert 'Bentrok utama: TEST utama dua' in dialog.inner_text()
    assert 'Boleh bersamaan: TEST rutin satu' in dialog.inner_text()
    assert 'TEST batal' not in dialog.inner_text() and 'TEST ditunda' not in dialog.inner_text()
    page.keyboard.press('Escape')
    page.locator('[data-act="event:92"]').click()
    assert 'TEST rutin dua' not in dialog.inner_text()
    page.keyboard.press('Escape')
    page.locator('[data-act="event:96"]').click()
    assert 'TEST opsi dua' not in dialog.inner_text()
    page.close()
    browser.close()
 print('E2E Chromium: 1440, 390, 320; kalender, galeri, struktur, kontak, horizontal overflow.')
finally:srv.shutdown()
