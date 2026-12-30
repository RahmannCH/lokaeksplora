"""Panel lokal. Kunci lewat pipa proses, tidak dicetak atau disimpan di tangkapan layar."""
import json
import os
from pathlib import Path
import subprocess

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
out = Path(os.environ.get('LOKA_PANEL_OUTPUT', root / 'test-results' / 'visual'))
out.mkdir(exist_ok=True, parents=True)
boot = """
import { start } from './lib/local-server.mjs'
const s = await start()
console.log(JSON.stringify({
  url: s.url,
  keys: Object.fromEntries([...s.keys].map(([key, user]) => [user.unit || user.role, key]))
}))
process.stdin.once('data', async () => { await s.close(); process.exit(0) })
"""
child = subprocess.Popen(
    ['node', '--input-type=module', '-e', boot], cwd=root,
    stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True,
)
errors = []


def observe(page, *, expected_conflict=None):
    page.set_default_timeout(6000)
    page.on('pageerror', lambda e: errors.append(str(e)))

    def console(message):
        if message.type != 'error':
            return
        if (expected_conflict and message.location.get('url') == expected_conflict
                and message.text.startswith('Failed to load resource: the server responded with a status of 409')):
            return
        errors.append(message.text)

    page.on('console', console)
    return page


def login(page, role):
    page.goto(url + '/admin')
    page.locator('#credentials input').fill(config['keys'][role])
    page.keyboard.press('Enter')
    expect(page.locator('#content')).to_be_visible()
    if role == 'pusat':
        expect(page.locator('#tabs button').first).to_be_focused()
    else:
        expect(page.locator('#tabs')).to_be_hidden()
        expect(page.locator('#sectionTitle')).to_be_focused()
    expect(page.locator('#credentials input')).to_have_value('')
    expect(page.locator('#expiry')).to_contain_text('WITA')


def submit(page, kind):
    page.goto(url + '/#' + kind, wait_until='networkidle')
    if kind == 'oprec':
        page.locator('dialog [data-act="try:oprec"]').click()
    page.locator('[name=nick]').fill('Contoh')
    page.locator('#simulate select').select_option('HR')
    page.locator('#simulate textarea').fill('Contoh untuk pengujian lokal.')
    page.locator('#simulate button').click()
    page.locator('[data-act=done]').click()
    page.get_by_text('Contoh tersimpan di panel lokal').wait_for()
    page.keyboard.press('Escape')


def tab(page, name):
    button = page.locator('[data-tab="' + name + '"]')
    button.click()
    expect(button).to_have_attribute('aria-current', 'page')


def layout(page):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert page.evaluate("""() => [...document.querySelectorAll('a,button,input,select,textarea,summary')]
        .filter(el => el.getClientRects().length)
        .every(el => el.offsetHeight >= 44 && el.offsetWidth >= 44)""")
    expect(page.get_by_role('heading', level=1)).to_have_count(1)
    assert page.locator('.brand img').evaluate(
        "img => img.naturalWidth > 0 && getComputedStyle(img).backgroundColor === 'rgb(2, 20, 70)'"
    )


def constrained_browser(browser):
    size = {'width': 667, 'height': 375}
    page = observe(browser.new_page(java_script_enabled=False, viewport=size))
    page.goto(url + '/admin')
    expect(page.locator('#startup')).to_be_visible()
    expect(page.locator('[name=key]')).to_be_disabled()
    expect(page.locator('#credentials button')).to_be_disabled()
    page.close()

    page = observe(browser.new_page(viewport=size, color_scheme='dark', has_touch=True))
    page.add_init_script("""
        Object.defineProperty(window, 'localStorage', {get() {throw new Error('Diblokir')}})
        Object.defineProperty(window, 'BroadcastChannel', {value: undefined})
    """)
    login(page, 'kalender')
    expect(page.locator('html')).to_have_attribute('data-mode', 'dark')
    page.locator('#theme').tap()
    expect(page.locator('html')).to_have_attribute('data-mode', 'light')
    layout(page)
    page.locator('#logout').tap()
    expect(page.locator('#login')).to_be_visible()
    expect(page.locator('#results')).to_be_empty()
    page.close()


def axe_checks(browser, path):
    for mode in ('light', 'dark'):
        page = observe(browser.new_page(color_scheme=mode))
        page.add_init_script(path=path)
        page.goto(url + '/admin')
        for section in ('login', 'inbox', 'schedule', 'history', 'news'):
            if section == 'inbox':
                login(page, 'pusat')
            elif section != 'login':
                tab(page, section)
                if section == 'news':
                    page.locator('summary').click()
            for width in (390, 1440):
                page.set_viewport_size({'width': width, 'height': 844})
                page.evaluate('document.fonts.ready')
                layout(page)
                issues = page.evaluate("""async () => (await axe.run(document, {runOnly: {type: 'tag',
                    values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']}
                })).violations.map(v => [v.id, v.nodes.length, v.nodes[0].target])""")
                assert not issues, (mode, width, section, issues)
        version = page.evaluate('axe.version')
        page.close()
    print('Panel lokal, axe-core ' + version + '. Tidak ada pelanggaran terdeteksi dalam 20 tampilan.')


def keyboard(page):
    page.goto(url + '/admin')
    page.evaluate('document.fonts.ready')
    page.screenshot(path=str(out / 'panel-masuk-390.png'))
    page.keyboard.press('Tab')
    expect(page.locator('.skip')).to_be_focused()
    page.keyboard.press('Enter')
    page.keyboard.press('Tab')
    expect(page.locator('[name=key]')).to_be_focused()
    page.locator('[name=key]').fill('uji')
    page.keyboard.press('Enter')
    assert page.locator('[name=key]').evaluate('el => el.validity.customError')
    assert page.locator('[name=key]').evaluate("el => getComputedStyle(el).outlineStyle !== 'none'")
    expect(page.locator('#board')).to_be_hidden()
    page.locator('[name=key]').fill('')


def session_errors(page):
    a = page.locator
    page.goto(url + '/admin')
    page.route('**/api/admin/login', lambda r: r.fulfill(status=503, body=''), times=1)
    a('[name=key]').fill(config['keys']['pusat'])
    page.keyboard.press('Enter')
    expect(a('#problem')).to_be_focused()
    expect(a('[name=key]')).to_have_value('')
    expect(a('#content')).to_be_hidden()
    login(page, 'pusat')
    a('#query').fill('contoh')
    page.route('**/api/admin/overview', lambda r: r.fulfill(status=401, body=''), times=1)
    a('#reload').click()
    expect(a('#problem')).to_contain_text('Masuk kembali')
    expect(a('[name=key]')).to_be_focused()
    expect(a('#results')).to_be_empty()
    expect(a('#query')).to_have_value('')
    expect(a('#role')).to_be_empty()


def lost_write(page):
    # Koneksi putus setelah transaksi berhasil tetapi sebelum jawaban diterima.
    a = page.locator
    a('summary').click()
    a('[name=title]').fill('Uji jaringan')
    a('[name=body]').fill('Uji pengiriman ulang setelah koneksi putus.')
    writes = []

    def disconnect(route):
        writes.append(route.fetch().status)
        route.abort()

    page.route('**/api/admin/news', disconnect, times=1)
    a('#compose button').click()
    expect(a('#problem')).to_contain_text('belum dapat dipastikan')
    expect(a('#compose button')).to_be_disabled()
    expect(a('[name=title]')).to_have_value('Uji jaringan')
    assert writes == [201]
    a('#reload').click()
    expect(a('.entry')).to_have_count(3)
    a('#compose button').click()
    expect(a('#problem')).to_contain_text('Salinan tidak dibuat')
    expect(a('.entry')).to_have_count(1)
    expect(a('.entry')).to_be_focused()
    expect(a('.entry')).to_contain_text('Uji jaringan')
    a('#clear').click()
    a('#reload').click()
    expect(a('.entry')).to_have_count(3)


def concurrent_news(browser, editor):
    owner = observe(browser.new_page())
    login(owner, 'pusat')
    tab(owner, 'news')
    previous_count = owner.locator('.entry').count()
    owner.locator('summary').click()
    title = 'Pengumuman uji dua sesi'
    body = 'Pengujian redaksi.\nIsi pengumuman untuk dua sesi.'
    for page in (owner, editor):
        page.locator('[name=title]').fill(title)
        page.locator('[name=body]').fill(body)
    a = editor.locator
    a('[name=title]').fill(' ' + title + ' ')
    a('#state').select_option('arsip')
    posts = []
    editor.on('request', lambda r: posts.append(1)
              if r.url.endswith('/api/admin/news') and r.method == 'POST' else None)
    owner.locator('#compose button').click()
    expect(owner.locator('.entry')).to_have_count(previous_count + 1)
    with editor.expect_response(lambda r: r.url.endswith('/api/admin/news')) as response:
        a('#compose button').click()
    assert response.value.status == 409
    expect(a('#problem')).to_contain_text('Kabar dengan judul dan isi yang sama')
    expect(a('#problem')).not_to_contain_text('Data sudah berubah')
    expect(a('[name=body]')).to_have_value(body)
    expect(a('.entry')).to_have_count(1)
    expect(a('.entry')).to_be_focused()
    expect(a('.entry')).to_contain_text(title)
    expect(a('.entry')).to_contain_text('draf')
    owner.once('dialog', lambda d: d.accept())
    owner.locator('.entry').filter(has_text=title).locator('[data-state=tayang]').click()
    expect(owner.locator('[data-state=arsip]')).to_have_count(1)
    a('#reload').click()
    expect(a('.entry')).to_contain_text('tayang')
    a('#compose button').click()
    expect(a('#problem')).to_contain_text('Salinan tidak dibuat')
    assert posts == [1]
    owner.once('dialog', lambda d: d.accept())
    owner.locator('[data-state=arsip]').click()
    expect(owner.locator('#notice')).to_contain_text('diubah menjadi arsip')
    a('#reload').click()
    expect(a('.entry')).to_contain_text('arsip')
    editor.once('dialog', lambda d: d.dismiss())
    a('#compose button').click()
    expect(a('#notice')).to_contain_text('Salinan tidak dibuat')
    assert posts == [1]
    editor.once('dialog', lambda d: d.accept())
    a('#compose button').click()
    expect(a('.entry')).to_have_count(previous_count + 2)
    expect(a('.entry').filter(has_text=title)).to_have_count(2)
    expect(a('[name=body]')).to_have_value('')
    assert posts == [1, 1]
    owner.close()


def draft(page):
    a = page.locator
    tab(page, 'news')
    a('summary').focus()
    page.keyboard.press('Enter')
    page.keyboard.press('Tab')
    expect(a('[name=title]')).to_be_focused()
    a('[name=title]').fill('      ')
    a('[name=body]').fill('Hanya untuk pengujian lokal portal mahasiswa.')
    a('#compose button').click()
    assert a('[name=title]').evaluate('el => el.validity.customError')
    a('[name=title]').fill('Contoh pengumuman')
    a('#state').select_option('arsip')
    a('#query').fill('contoh')
    expect(a('#results')).to_contain_text('Tidak ada hasil')
    a('#clear').click()
    expect(a('#query')).to_be_focused()
    tab(page, 'history')
    tab(page, 'news')
    a('#reload').click()
    expect(a('#notice')).to_have_text('Data diperbarui.')
    expect(a('[name=title]')).to_have_value('Contoh pengumuman')
    expect(a('[name=body]')).to_have_value('Hanya untuk pengujian lokal portal mahasiswa.')
    page.once('dialog', lambda dialog: dialog.dismiss())
    a('#logout').click()
    expect(a('#composer')).to_have_attribute('open', '')
    posted = []
    page.on('request', lambda r: posted.append(1)
            if r.url.endswith('/api/admin/news') and r.method == 'POST' else None)
    a('#compose button').evaluate("""button => {
        button.click()
        if (!button.disabled) throw Error('Tombol tidak terkunci')
        button.click()
    }""")
    expect(a('[data-state=tayang]')).to_have_count(1)
    expect(a('summary')).to_be_focused()
    expect(a('[name=title]')).to_have_value('')
    assert posted == [1]


def responsive(page):
    for mode in ('light', 'dark'):
        if mode == 'dark':
            page.locator('#theme').click()
        expect(page.locator('html')).to_have_attribute('data-mode', mode)
        for width in (320, 390, 600, 768, 1024, 1440):
            page.set_viewport_size({'width': width, 'height': 900 if width == 1440 else 844})
            for section in ('news', 'inbox', 'history', 'schedule'):
                tab(page, section)
                layout(page)
            if (width == 1440 and mode == 'light') or width == 390:
                page.evaluate('window.scrollTo(0, 0)')
                suffix = str(width) if mode == 'light' else f'{mode}-{width}'
                page.screenshot(path=str(out / f'panel-kalender-{suffix}.png'))
        page.set_viewport_size({'width': 320, 'height': 640})
        page.evaluate("document.documentElement.style.fontSize = '200%'")
        for section in ('inbox', 'history', 'schedule', 'news'):
            tab(page, section)
            layout(page)
        page.evaluate("document.documentElement.style.removeProperty('font-size')")
    page.locator('#theme').click()


def stale_update(browser, owner):
    other = browser.new_page()
    other.set_default_timeout(5000)
    other.on('pageerror', lambda e: errors.append(str(e)))
    login(other, 'kalender')
    expect(other.locator('#sectionTitle')).to_have_text('Kalender')
    tab(owner, 'schedule')
    owner.locator('[data-id="1"][data-state=Ditunda]').click()
    expect(owner.locator('[data-id="1"][data-state=Rencana]')).to_be_visible()
    with other.expect_response(lambda r: r.url.endswith('/api/admin/schedule')) as response:
        other.locator('[data-id="1"][data-state=Ditunda]').click()
    assert response.value.status == 409
    expect(other.locator('#problem')).to_contain_text('Data sudah berubah')
    expect(other.locator('#problem')).to_be_focused()
    expect(other.locator('[data-id="1"][data-state=Rencana]')).to_be_visible()
    other.close()


def lost_refresh(page):
    login(page, 'redaksi')
    a = page.locator
    expect(a('#sectionTitle')).to_have_text('Kabar')
    a('summary').click()
    a('[name=title]').fill('Contoh pengujian kedua')
    a('[name=body]').fill('Periksa hasil ketika pemuatan daftar terputus.')
    page.route('**/api/admin/overview', lambda route: route.fulfill(status=503, json={'error': 'Uji'}), times=1)
    a('#compose button').click()
    expect(a('#problem')).to_contain_text('Perubahan tersimpan.')
    expect(a('#compose button')).to_be_disabled()
    expect(a('[name=title]')).to_have_value('')
    a('#reload').click()
    expect(a('#notice')).to_have_text('Data diperbarui.')
    expect(a('#compose button')).to_be_enabled()
    expect(a('.entry')).to_have_count(2)
    expect(a('[data-state]')).to_have_count(0)


def check_session(page):
    second = observe(page.context.new_page())
    login(second, 'rekrutmen')
    expect(second.locator('#sectionTitle')).to_have_text('Kotak masuk')
    expect(second.locator('.entry')).to_have_count(1)
    expect(second.locator('.entry')).to_contain_text('OPREC')
    expect(page.locator('#login')).to_be_visible()
    expect(page.locator('#problem')).to_contain_text('Sesi berubah')
    expect(page.locator('#results')).to_be_empty()
    second.locator('#logout').click()
    expect(second.locator('#login')).to_be_visible()
    second.close()
    page.clock.install()
    login(page, 'redaksi')
    page.locator('summary').click()
    page.locator('[name=title]').fill('Draf uji sementara')
    page.clock.fast_forward('28:30')
    expect(page.locator('#warning')).to_contain_text('Sesi segera berakhir')
    page.clock.fast_forward('02:00')
    expect(page.locator('#login')).to_be_visible()
    expect(page.locator('#problem')).to_contain_text('Sesi berakhir')
    expect(page.locator('#results')).to_be_empty()
    expect(page.locator('[name=title]')).to_have_value('')
    expect(page.locator('[name=key]')).to_be_focused()


def lost_inbox_response(browser):
    # Dua jenis formulir, transaksi sungguhan dalam basis data uji.
    # Putuskan jawaban sesudah server menyimpan kiriman pertama.
    guest = browser.new_page(viewport={'width': 390, 'height': 844})
    guest.set_default_timeout(6000)
    guest.on('pageerror', lambda e: errors.append(str(e)))
    admin = observe(browser.new_page(), expected_conflict=url + '/api/admin/inbox')
    login(admin, 'pusat')
    count = admin.locator('.entry').count()
    g = guest.locator
    for kind in ('aspirasi', 'oprec'):
        guest.goto(url + '/#' + kind, wait_until='networkidle')
        if kind == 'oprec':
            g('dialog [data-act="try:oprec"]').click()
        message = 'Cek pengiriman ulang untuk ' + kind
        g('[name=nick]').fill('Percobaan')
        g('#simulate select').select_option('PADI')
        g('#simulate textarea').fill(message)
        g('#simulate button').click()
        accepted = []

        def disconnect(route):
            response = route.fetch()
            accepted.append((response.status, route.request.post_data_json))
            route.abort()

        guest.route('**/api/inbox', disconnect, times=1)
        g('[data-act=done]').click()
        expect(g('[data-act=done]')).to_have_text('Coba kirim kembali')
        assert len(accepted) == 1 and accepted[0][0] == 201
        original = accepted[0][1]
        assert original['msg'] == message and original['kind'] == kind
        # Meninjau ulang tanpa menyunting isi harus tetap memakai nomor awal.
        g('#revise').click()
        expect(g('#simulate textarea')).to_have_value(message)
        g('#simulate button').click()
        with guest.expect_response(lambda r: r.url.endswith('/api/inbox')) as retry:
            g('[data-act=done]').click()
        assert retry.value.request.post_data_json == original
        assert retry.value.status == 409
        assert message not in retry.value.text()
        expect(g('#modalTitle')).to_have_text('Kiriman sudah tercatat')
        expect(g('#modalTitle')).to_be_focused()
        expect(g('dialog')).to_contain_text(original['id'][:8])
        expect(g('dialog')).not_to_contain_text(message)
        expect(g('[data-act=done]')).to_have_count(0)
        guest.keyboard.press('Escape')
        expect(g('dialog')).to_be_hidden()
        count += 1
        admin.locator('#reload').click()
        expect(admin.locator('.entry')).to_have_count(count)
        row = admin.locator('.entry').filter(has_text=message)
        expect(row).to_have_count(1)
        expect(row).to_contain_text(original['id'][:8])
        expect(row).to_contain_text('PADI')
    guest.close()
    stale_inbox(browser, admin)
    admin.close()


def stale_inbox(browser, admin):
    unit = observe(browser.new_page())
    login(unit, 'PADI')
    # Kiriman OPREC untuk departemen ini tetap menjadi urusan rekrutmen.
    expect(unit.locator('.entry')).to_have_count(1)
    expect(unit.locator('.entry')).to_contain_text('ASPIRASI')
    row = admin.locator('.entry').filter(has_text='Cek pengiriman ulang untuk aspirasi')
    previous = row.locator('[data-state=diproses]').get_attribute('data-revision')
    unit.locator('[data-state=diproses]').click()
    expect(unit.locator('[data-state=selesai]')).to_be_visible()
    with admin.expect_response(lambda r: r.url.endswith('/api/admin/inbox')) as conflict:
        row.locator('[data-state=diproses]').click()
    assert conflict.value.status == 409
    expect(admin.locator('#problem')).to_contain_text('Data sudah berubah')
    expect(admin.locator('#problem')).to_be_focused()
    expect(row.locator('[data-state=selesai]')).to_have_attribute('data-revision', str(int(previous) + 1))
    row.locator('[data-state=selesai]').click()
    expect(admin.locator('#notice')).to_contain_text('Status diubah menjadi selesai.')
    unit.locator('#reload').click()
    expect(unit.locator('.entry')).to_contain_text('selesai')
    unit.close()


try:
    config = json.loads(child.stdout.readline())
    url = config['url']
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None, headless=True)
        admin = observe(browser.new_page(viewport={'width': 390, 'height': 844}, color_scheme='light',
                                         reduced_motion='reduce', timezone_id='America/Los_Angeles'))
        guest = observe(browser.new_page(viewport={'width': 390, 'height': 844}))
        a = admin.locator
        g = guest.locator
        keyboard(admin)
        submit(guest, 'aspirasi')
        submit(guest, 'oprec')
        login(admin, 'HR')
        expect(a('.entry')).to_have_count(1)
        expect(a('.entry')).to_contain_text('ASPIRASI')
        a('[data-state=diproses]').click()
        expect(a('[data-state=selesai]')).to_be_visible()
        expect(a('.entry')).to_be_focused()
        a('[data-state=selesai]').click()
        expect(a('#notice')).to_have_text('Status diubah menjadi selesai.')
        a('#logout').click()
        expect(a('#login')).to_be_visible()
        login(admin, 'pusat')
        expect(a('.entry')).to_have_count(2)
        a('#state').select_option('selesai')
        expect(a('.entry')).to_have_count(1)
        a('#query').fill('OPREC')
        expect(a('.entry')).to_have_count(0)
        a('#clear').click()
        expect(a('.entry')).to_have_count(2)
        a('[data-tab=schedule]').focus()
        admin.keyboard.press('Space')
        expect(a('.entry')).to_have_count(13)
        a('#query').fill('muker')
        expect(a('.entry')).to_have_count(3)
        a('#query').fill('#1')
        expect(a('.entry')).to_have_count(1)
        for day in ('7 Januari', '07 jANUARI 2027', '2027-01-07', '5 Januari', '15 Januari'):
            a('#query').fill(day)
            expect(a('.entry')).to_have_count(1)
            expect(a('.entry')).to_contain_text('OPREC Gelombang 1')
        for day in ('4 Januari', '2027-02-29', '7 Januari 2028'):
            a('#query').fill(day)
            expect(a('.entry')).to_have_count(0)
        a('#query').fill('16 Januari')
        expect(a('.entry')).to_contain_text('OPREC Gelombang 2')
        a('#clear').click()
        stale_update(browser, admin)
        guest.goto(url + '/#agenda/1', wait_until='networkidle')
        guest.get_by_text('Ditunda · Tanggal awal').wait_for()
        assert not g('dialog [data-act^="ics:"]').count()
        admin.once('dialog', lambda d: d.dismiss())
        a('[data-id="2"][data-state=Batal]').click()
        expect(a('[data-id="2"][data-state=Ditunda]')).to_be_visible()
        admin.once('dialog', lambda d: d.accept())
        a('[data-id="2"][data-state=Batal]').click()
        expect(a('[data-id="2"][data-state=Rencana]')).to_be_visible()
        assert not any(row['id'] == 2 for row in guest.request.get(url + '/api/portal').json()['events'])
        a('[data-id="2"][data-state=Rencana]').click()
        expect(a('[data-id="2"][data-state=Ditunda]')).to_be_visible()
        draft(admin)
        guest.goto(url + '/#kabar', wait_until='networkidle')
        guest.get_by_text('Belum ada kabar yang disahkan').wait_for()
        assert 'Contoh pengumuman' not in g('main').inner_text()
        admin.once('dialog', lambda d: d.accept())
        a('[data-state=tayang]').click()
        expect(a('[data-state=arsip]')).to_be_visible()
        guest.reload(wait_until='networkidle')
        guest.get_by_text('Contoh pengumuman').click()
        g('dialog').get_by_text('Hanya untuk pengujian lokal portal mahasiswa.', exact=True).wait_for()
        admin.once('dialog', lambda d: d.accept())
        a('[data-state=arsip]').click()
        expect(a('#notice')).to_have_text('Status diubah menjadi arsip.')
        tab(admin, 'history')
        assert a('.entry').count() >= 10
        a('#query').fill('Departemen')
        expect(a('.entry')).to_have_count(2)
        expect(a('.entry').first).to_contain_text('HR')
        assert 'Contoh untuk pengujian' not in a('#results').inner_text()
        responsive(admin)
        a('#logout').click()
        expect(a('#login')).to_be_visible()
        expect(a('#results')).to_be_empty()
        expect(a('#role')).to_be_empty()
        expect(a('#query')).to_have_value('')
        failure = browser.new_context().new_page()
        failure.on('pageerror', lambda e: errors.append(str(e)))
        session_errors(failure)
        lost_refresh(failure)
        lost_write(failure)
        concurrent_news(browser, failure)
        check_session(failure)
        constrained_browser(browser)
        lost_inbox_response(browser)
        axe_checks(browser, os.getenv('LOKA_AXE_PATH') or str(root / 'node_modules' / 'axe-core' / 'axe.min.js'))
        assert not errors, errors
        browser.close()
        print('Panel lokal lulus. Lima jenis peran, WITA, 48 tampilan, filter, fokus, draf, konflik, sesi dan respons terputus.')
finally:
    if child.poll() is None:
        child.stdin.write('stop\n')
        child.stdin.flush()
        child.wait(timeout=15)
