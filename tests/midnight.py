"""Amati pergantian tanggal di halaman yang tetap terbuka, tanpa memuat ulang."""
from datetime import datetime, timedelta, timezone
from functools import partial
from http.server import ThreadingHTTPServer
import os
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from portal import ROOT, StaticHandler, action


def check_filter(page):
    status = page.locator('#certainty')
    status.focus()
    first = page.locator('#schedule [data-act="event:1"] .badge')
    expect(first).to_have_text('Rencana')
    page.clock.fast_forward(35000)
    expect(first).to_have_text('Lewat')
    expect(status).to_be_focused()
    expect(page.locator('.day[aria-current=date]')).to_have_attribute('data-act', 'day:2027-01-16')


def check_program(page):
    first = page.locator('dialog [data-act="event:1"]')
    first.focus()
    expect(first.locator('.badge')).to_have_text('Rencana')
    page.clock.fast_forward(35000)
    expect(first.locator('.badge')).to_have_text('Lewat')
    expect(first).to_be_focused()
    expect(page.locator('dialog [data-act="event:2"] .badge')).to_have_text('Rencana')


def check_search(page):
    action(page, 'search').click()
    page.locator('#quick').fill('oprec')
    result = page.locator('#hits [data-act="event:1"] small')
    expect(result).to_contain_text('Rencana')
    page.locator('#hits [data-act="prog:1"]').click()
    first = page.locator('dialog [data-act="event:1"]')
    first.click()
    notice = page.locator('dialog .actions .badge').first
    expect(notice).to_have_text('Tanggal rencana')
    page.clock.fast_forward(35000)
    expect(notice).to_have_text('Tanggal telah lewat')
    action(page, 'back').click()
    expect(first).to_be_focused()
    expect(first.locator('.badge')).to_have_text('Lewat')
    action(page, 'back').click()
    expect(page.locator('#quick')).to_have_value('oprec')
    expect(page.locator('#hits [data-act="prog:1"]')).to_be_focused()
    expect(result).to_contain_text('Lewat')


def check_saved(page):
    pin = action(page, 'pin:1')
    pin.click()
    action(page, 'saved').click()
    summary = page.locator('#results summary')
    expect(summary).to_contain_text('(5)')
    summary.click()
    pin.focus()
    page.clock.fast_forward(35000)
    expect(summary).to_contain_text('(4)')
    expect(page.locator('#results details[open]')).to_have_count(0)
    expect(pin).to_be_focused()


def check_month(page):
    action(page, 'day:2027-01-31').focus()
    page.clock.fast_forward(35000)
    expect(page.locator('#monthTitle')).to_have_text('Februari 2027')
    expect(page.locator('.day[tabindex="0"]')).to_be_focused()
    expect(page.locator('.day[aria-current=date]')).to_have_attribute('data-act', 'day:2027-02-01')


def check_expiring_export(page):
    action(page, 'pin:1').click()
    action(page, 'saved').click()
    export = action(page, 'exportSaved')
    expect(export).to_contain_text('1 agenda')
    # Pada 00.00.02 WITA data pilihan sudah kedaluwarsa, sedangkan jeda
    # pembaruan beranda selama 30 detik mungkin belum terlewati.
    page.clock.fast_forward(14000)
    if export.count():
        export.click()
        expect(action(page, 'saved')).to_be_focused()
        expect(page.locator('#toast')).to_contain_text('Tidak ada lagi agenda')
    expect(export).to_have_count(0)
    expect(action(page, 'pin:1')).to_have_attribute('aria-pressed', 'true')


def run(url):
    cases = [
        ('01-15', 'agenda', check_filter),
        ('01-15', 'program/1', check_program),
        ('01-15', 'agenda', check_search),
        ('01-15', 'program', check_saved),
        ('01-31', 'beranda', check_month),
        ('02-05', 'program', check_expiring_export),
    ]
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,
                                     args=['--disable-dev-shm-usage'])
        for date, route, check in cases:
            page = browser.new_page(timezone_id='America/Los_Angeles', reduced_motion='reduce')
            page.set_default_timeout(7000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('download', lambda _: errors.append('Unduhan tidak diharapkan'))
            # Mulai pukul 23.59.48 WITA tanpa dipengaruhi kecepatan mesin uji.
            start = datetime.fromisoformat('2027-' + date + 'T15:59:48').replace(tzinfo=timezone.utc)
            page.clock.install(time=start - timedelta(minutes=1))
            page.clock.pause_at(start)
            page.goto(url + '#' + route)
            page.locator('#header .brand').wait_for()
            check(page)
            assert not errors, (check.__name__, errors)
            page.close()
        browser.close()
    print('Pergantian WITA lulus. Fokus, filter, detail, pencarian, favorit, batas bulan dan ekspor.')


if __name__ == '__main__':
    handler = partial(StaticHandler, directory=str(ROOT / 'dist'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            run(f'http://127.0.0.1:{server.server_port}/')
        finally:
            server.shutdown()
