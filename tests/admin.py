"""Local-only browser tests. Keys are transferred through a private child pipe."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os,subprocess
root=Path(__file__).resolve().parents[1]
out=root/'test-results'/'visual'
out.mkdir(exist_ok=True,parents=True)
boot="""
import {start} from './lib/local-server.mjs'
const s=await start()
console.log(JSON.stringify({url:s.url,keys:Object.fromEntries([...s.keys].map(([key,user])=>[user.unit||user.role,key]))}))
process.stdin.once('data',async()=>{await s.close();process.exit(0)})
"""
child=subprocess.Popen(['node','--input-type=module','-e',boot],cwd=root,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
try:
    config=json.loads(child.stdout.readline())
    url=config['url']
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,headless=True)
        admin=browser.new_page(viewport={'width':1440,'height':900})
        guest=browser.new_page(viewport={'width':390,'height':844})
        errors=[]
        for page in (admin,guest):
            page.set_default_timeout(6000)
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        a=admin.locator
        g=guest.locator
        def login(role):
            admin.goto(url+'/admin')
            a('#credentials input').fill(config['keys'][role])
            a('#credentials button').click()
            a('#board').wait_for()
        def tab(name):
            a('[data-tab="'+name+'"]').click()
        def submit(kind):
            guest.goto(url+'/#'+kind,wait_until='networkidle')
            if kind=='oprec':g('dialog [data-act="try:oprec"]').click()
            g('[name=nick]').fill('Contoh')
            g('#simulate select').select_option('HR')
            g('#simulate textarea').fill('Contoh untuk pengujian lokal.')
            g('#simulate button').click()
            g('[data-act=done]').click()
            guest.get_by_text('Contoh tersimpan di panel lokal').wait_for()
            guest.keyboard.press('Escape')
        submit('aspirasi')
        submit('oprec')
        login('HR')
        assert a('.entry').count()==1
        assert 'ASPIRASI' in a('.entry').inner_text()
        a('[data-state=diproses]').click()
        a('[data-state=selesai]').wait_for()
        a('#logout').click()
        a('#login').wait_for()
        login('pusat')
        assert a('.entry').count()==2
        tab('schedule')
        assert a('.entry').count()==13
        admin.screenshot(path=str(out/'panel-kalender-1440.png'))
        a('[data-id="1"][data-state=Ditunda]').click()
        a('[data-id="1"][data-state=Rencana]').wait_for()
        guest.goto(url+'/#agenda/1',wait_until='networkidle')
        guest.get_by_text('Ditunda · Tanggal awal').wait_for()
        assert not g('dialog [data-act^="ics:"]').count()
        tab('news')
        a('summary').click()
        a('[name=title]').fill('Contoh pengumuman')
        a('[name=body]').fill('Hanya untuk pengujian lokal portal mahasiswa.')
        a('#compose button').click()
        a('[data-state=tayang]').wait_for()
        guest.goto(url+'/#kabar',wait_until='networkidle')
        guest.get_by_text('Belum ada kabar yang disahkan').wait_for()
        assert 'Contoh pengumuman' not in g('main').inner_text()
        admin.on('dialog',lambda d:d.accept())
        a('[data-state=tayang]').click()
        a('[data-state=arsip]').wait_for()
        guest.reload(wait_until='networkidle')
        guest.get_by_text('Contoh pengumuman').click()
        g('dialog').get_by_text('Hanya untuk pengujian lokal portal mahasiswa.',exact=True).wait_for()
        a('[data-state=arsip]').click()
        admin.get_by_text('Status diubah menjadi arsip.').wait_for()
        tab('history')
        assert a('.entry').count()>=7
        tab('schedule')
        for width in (320,390,768):
            admin.set_viewport_size({'width':width,'height':844})
            for section in ('news','inbox','history','schedule'):
                tab(section)
                assert admin.evaluate('document.documentElement.scrollWidth<=innerWidth'),(section,width)
            if width==390:admin.screenshot(path=str(out/'panel-kalender-390.png'))
        a('#logout').click()
        a('#login').wait_for()
        assert not a('#content').inner_text()
        assert not errors,errors
        browser.close()
        print('E2E lokal lulus. OPREC, aspirasi, dua peran, moderasi kabar, kalender, riwayat, logout dan panel responsif.')
finally:
    if child.poll() is None:
        child.stdin.write('stop\n')
        child.stdin.flush()
        child.wait(timeout=15)
