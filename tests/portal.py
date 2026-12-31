"""Alur lintas halaman dan tab terhadap hasil build publik. Tidak memanggil API lokal."""
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
# Bekukan tanggal pra-periode, tetapi biarkan timer UI berjalan.
NOW = datetime(2026, 12, 30, 9, tzinfo=timezone.utc)


class StaticHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def action(page, key):
    return page.locator(f'[data-act="{key}"]')


def check_calendar(page, url):
    page.goto(url + '#agenda')
    expect(page.locator('nav [aria-current=page]')).to_have_attribute('href', '#agenda')
    expect(page.locator('.calgrid')).to_have_attribute('aria-describedby', 'calendarHelp')
    expect(page.locator('#monthTitle')).to_have_attribute('aria-live', 'polite')
    expect(page.locator('.day[aria-current=date]')).to_have_count(0)
    expect(action(page, 'month:-1')).to_be_disabled()
    first = action(page, 'day:2027-01-01')
    first.focus()
    first.press('ArrowLeft')
    expect(first).to_be_focused()
    action(page, 'day:2027-01-31').focus()
    for key, date in [
        ('ArrowRight', '02-01'), ('ArrowLeft', '01-31'), ('PageDown', '02-28'),
        ('Home', '02-22'), ('ArrowUp', '02-15'), ('ArrowDown', '02-22'), ('End', '02-28'),
    ]:
        page.keyboard.press(key)
        focused = page.locator('.day[tabindex="0"]')
        expect(focused).to_have_count(1)
        expect(focused).to_have_attribute('data-act', 'day:2027-' + date)
        expect(focused).to_be_focused()

    page.locator('#certainty').select_option('pilihan')
    selected = action(page, 'day:2027-02-27')
    expect(selected).to_have_accessible_name('27 Februari 2027 MUKER · Opsi 1 (Opsi)')
    selected.press('Enter')
    expect(selected).to_have_attribute('aria-pressed', 'true')
    expect(page).to_have_url(url + '#agenda?tanggal=2027-02-27&status=pilihan')
    page.reload()
    expect(page.locator('#bulan')).to_have_value('2')
    expect(page.locator('#certainty')).to_have_value('pilihan')
    expect(selected).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('.event-list .event')).to_have_count(1)
    expect(page.locator('.event-list')).to_contain_text('MUKER')
    # Berpindah lewat tautan lain harus setara dengan membuka tautannya di tab baru.
    page.goto(url + '#agenda?bulan=1')
    expect(page.locator('#bulan')).to_have_value('1')
    expect(page.locator('#certainty')).to_have_value('all')
    expect(page.locator('.event-list .event')).to_have_count(3)
    expect(page.locator('.day[aria-pressed=true]')).to_have_count(0)
    page.locator('#certainty').select_option('ditunda')
    expect(page.locator('.day[aria-pressed=true]')).to_have_count(0)
    expect(page.locator('.event-list')).to_contain_text('Tidak ada agenda')
    expect(page.locator('.calgrid .has')).to_have_count(0)
    expect(page.locator('.options button')).to_have_count(3)
    page.locator('#bulan').select_option('12')
    expect(action(page, 'month:1')).to_be_disabled()
    expect(page).to_have_url(url + '#agenda?bulan=12&status=ditunda')
    page.set_viewport_size({'width': 390, 'height': 844})
    page.locator('#bulan').select_option('1')
    page.locator('#certainty').select_option('all')
    action(page, 'calendar').click()
    expect(first).to_be_focused()
    action(page, 'day:2027-01-05').click()
    expect(page.locator('#scheduleLabel')).to_be_focused()
    expect(page.locator('.event-list .event')).to_contain_text('OPREC Gelombang 1')
    expect(page.locator('.event-list .event')).to_be_in_viewport()
    page.set_viewport_size({'width': 1280, 'height': 800})


def check_search(page, url):
    page.goto(url + '#program?unit=PADI')
    expect(page.locator('#unit')).to_have_value('PADI')
    page.reload()
    expect(page.locator('#unit')).to_have_value('PADI')
    expect(page.locator('.program-open')).to_have_count(4)
    page.locator('#find').fill('OPREC')
    expect(page.locator('.program-open')).to_have_count(0)
    expect(page.locator('#results [role=status]')).to_contain_text('0 dari 49')
    action(page, 'clear').click()
    expect(page.locator('#find')).to_be_focused()
    expect(page.locator('.program-open')).to_have_count(49)
    expect(page).to_have_url(url + '#program')
    page.keyboard.press('Control+k')
    quick = page.locator('#quick')
    expect(quick).to_be_focused()
    quick.fill('htc padi')
    expect(page.locator('#hits button')).to_have_count(1)
    quick.press('ArrowDown')
    expect(page.locator('#hits button')).to_be_focused()
    page.keyboard.press('ArrowUp')
    expect(quick).to_be_focused()
    quick.press('Enter')
    expect(page.locator('#modalTitle')).to_have_text('HIMAKOM Tech Club')
    page.keyboard.press('Escape')
    expect(page.locator('#find')).to_be_focused()
    action(page, 'search').click()
    quick.fill('!?')
    expect(page.locator('#hits button')).to_have_count(0)
    quick.press('Enter')
    expect(quick).to_be_focused()
    expect(page.locator('#hitCount')).to_have_text('Tidak ada hasil')
    action(page, 'close').click()
    expect(page.locator('dialog')).not_to_be_visible()


def check_links(page, url):
    action(page, 'search').click()
    page.locator('#quick').fill('7 Jan')
    expect(page.locator('#hits button')).to_have_count(2)
    page.locator('#quick').press('Enter')
    expect(page.locator('#modalTitle')).to_have_text('OPREC Gelombang 1')
    action(page, 'back').click()
    page.locator('#quick').fill('27 September')
    expect(page.locator('#hits button')).to_have_count(1)
    page.locator('#quick').press('Enter')
    expect(page).to_have_url(url + '#agenda?tanggal=2027-09-27')
    expect(page.locator('#scheduleLabel')).to_have_text('27 September')
    expect(page.locator('.event-list')).to_contain_text('Tidak ada agenda')
    for path, title in [
        ('program/01', 'Program tidak tersedia'),
        ('agenda/1e0', 'Agenda tidak tersedia'),
        ('agenda/2/3', 'Agenda tidak tersedia'),
    ]:
        page.goto(url + '#' + path)
        expect(page.locator('#modalTitle')).to_have_text(title)
        expect(page.locator('dialog [data-act^="ics:"]')).to_have_count(0)
        page.keyboard.press('Escape')
        expect(page).to_have_url(url + '#' + path.split('/')[0])
    page.goto(url + '#halaman-tidak-ada')
    expect(page.locator('main h1')).to_have_text('Halaman tidak tersedia')
    page.goto(url + '#agenda?tanggal=2027-02-29&bulan=13&status=tidak-ada')
    expect(page.locator('#bulan')).to_have_value('1')
    expect(page.locator('#certainty')).to_have_value('all')
    expect(page.locator('.day[aria-pressed=true]')).to_have_count(0)


def download_agenda(page, key):
    with page.expect_download() as pending:
        action(page, key).click()
    result = pending.value
    assert result.suggested_filename.endswith('.ics')
    return result.path().read_text(encoding='utf-8').splitlines()


def check_tabs(page, other, url):
    page.goto(url + '#program')
    other.goto(url + '#program')
    expect(action(other, 'saved')).to_have_attribute('aria-pressed', 'false')
    action(other, 'saved').click()
    expect(action(other, 'saved')).to_have_attribute('aria-pressed', 'true')
    expect(other.locator('#results')).to_contain_text('Belum ada program tersimpan')
    action(page, 'pin:2').click()
    expect(other.locator('.program-open')).to_have_count(1)
    expect(action(other, 'exportSaved')).to_have_count(0)
    action(page, 'pin:1').click()
    action(page, 'pin:23').click()
    expect(other.locator('.program-open')).to_have_count(3)
    expect(other.locator('#results .event')).to_have_count(9)
    lines = download_agenda(other, 'exportSaved')
    assert lines.count('BEGIN:VEVENT') == lines.count('END:VEVENT') == 9
    names = [line for line in lines if line.startswith('SUMMARY:')]
    assert sum('OPREC' in line for line in names) == 5
    assert sum('LKMM' in line for line in names) == 4
    assert not any('MUKER' in line for line in lines)
    assert len({line for line in lines if line.startswith('UID:')}) == 9
    other.locator('#unit').select_option('PSDM')
    expect(other.locator('#results .event')).to_have_count(4)
    assert download_agenda(other, 'exportSaved').count('BEGIN:VEVENT') == 4
    action(page, 'prog:1').click()
    expect(page.locator('dialog .event')).to_have_count(5)
    assert download_agenda(page, 'series:1').count('BEGIN:VEVENT') == 5
    page.keyboard.press('Escape')
    action(page, 'theme').click()
    expect(other.locator('html')).to_have_attribute('data-mode', 'dark')
    expect(action(other, 'theme')).to_have_accessible_name('Tema terang')
    action(other, 'pin:23').click()
    expect(action(page, 'pin:23')).to_have_attribute('aria-pressed', 'false')
    expect(action(page, 'saved')).to_contain_text('(2)')
    page.evaluate("localStorage.removeItem('loka-theme')")
    expect(other.locator('html')).to_have_attribute('data-mode', 'light')
    page.evaluate("localStorage.setItem('loka-theme', 'dark')")
    expect(other.locator('html')).to_have_attribute('data-mode', 'dark')
    page.evaluate('localStorage.clear()')
    expect(action(other, 'saved')).to_contain_text('(0)')
    expect(other.locator('html')).to_have_attribute('data-mode', 'light')
    expect(action(other, 'theme')).to_have_accessible_name('Tema gelap')


def check_denied(page, url):
    page.add_init_script("""
      Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('Penyimpanan diblokir', 'SecurityError') }
      })
    """)
    page.goto(url + '#program')
    action(page, 'pin:1').click()
    expect(page.locator('#toast')).to_contain_text('Penyimpanan browser diblokir')
    action(page, 'saved').click()
    expect(page.locator('.program-open')).to_have_count(1)
    action(page, 'theme').click()
    expect(page.locator('html')).to_have_attribute('data-mode', 'dark')
    page.reload()
    expect(action(page, 'saved')).to_contain_text('(0)')
    expect(page.locator('html')).to_have_attribute('data-mode', 'light')


def check_wita(page, url):
    # Di Los Angeles masih 4 Januari, di Makassar sudah awal 5 Januari.
    page.clock.set_fixed_time(datetime(2027, 1, 4, 16, tzinfo=timezone.utc))
    page.goto(url + '#agenda')
    expect(page.locator('.day[aria-current=date]')).to_have_attribute('data-act', 'day:2027-01-05')
    expect(action(page, 'day:2027-01-05')).to_have_attribute('tabindex', '0')
    page.clock.set_fixed_time(datetime(2027, 9, 26, 16, tzinfo=timezone.utc))
    page.goto(url + '#beranda')
    expect(page.locator('.event-list')).to_contain_text('Belum ada agenda berikutnya')
    expect(page.locator('.event-list .event')).to_have_count(0)
    expect(page.locator('.day[aria-current=date]')).to_have_attribute('data-act', 'day:2027-09-27')


def run(url):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,
                                     args=['--disable-dev-shm-usage'])
        context = browser.new_context(reduced_motion='reduce', color_scheme='light',
                                      timezone_id='America/Los_Angeles', accept_downloads=True)
        context.set_default_timeout(5000)
        errors = []

        def new_page():
            page = context.new_page()
            page.on('pageerror', lambda exc: errors.append(str(exc)))
            page.clock.set_fixed_time(NOW)
            return page

        page = new_page()
        check_calendar(page, url)
        check_search(page, url)
        check_links(page, url)
        check_tabs(page, new_page(), url)
        check_denied(new_page(), url)
        check_wita(new_page(), url)
        context.close()
        browser.close()
        assert not errors, errors
        print('Portal publik lulus. Kalender, keyboard, tautan, pencarian, sinkronisasi tab, ICS dan penyimpanan diblokir.')


if __name__ == '__main__':
    handler = partial(StaticHandler, directory=str(ROOT / 'dist'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            run(f'http://127.0.0.1:{server.server_port}/')
        finally:
            server.shutdown()
