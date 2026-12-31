"""Regresi fokus kalender dan menu pada layar sempit atau pendek."""
from functools import partial
from http.server import ThreadingHTTPServer
import os
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from portal import NOW, ROOT, StaticHandler, action


def visible_focus(control):
    expect(control).to_be_focused()
    expect(control).to_be_in_viewport(ratio=0.95)
    # Elemen di dalam viewport masih bisa tertutup header atau lapisan lain.
    assert control.evaluate("""el => {
        const r = el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
    }"""), 'Titik tengah kontrol yang sedang fokus tertutup'


def run(url):
    sizes = [(568, 320), (667, 375), (320, 568)]
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,
                                     args=['--disable-dev-shm-usage'])
        page = browser.new_page(reduced_motion='reduce', timezone_id='Asia/Makassar')
        page.set_default_timeout(5000)
        page.clock.set_fixed_time(NOW)
        errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.goto(url + '#agenda?tanggal=2027-01-31')
        expect(page.locator('#bulan')).to_have_value('1')
        page.evaluate('document.fonts.ready')
        for width, height in sizes:
            page.set_viewport_size({'width': width, 'height': height})
            for size in (100, 200):
                page.evaluate('s => document.documentElement.style.fontSize = s + "%"', size)
                action(page, 'calendar').press('Enter')
                visible_focus(action(page, 'day:2027-01-31'))
                page.keyboard.press('ArrowLeft')
                visible_focus(action(page, 'day:2027-01-30'))
                page.keyboard.press('ArrowRight')
                visible_focus(action(page, 'day:2027-01-31'))

                menu = action(page, 'menu')
                menu.press('Enter')
                first = page.locator('#nav a:visible').first
                visible_focus(first)
                page.keyboard.press('Shift+Tab')
                visible_focus(menu)
                page.keyboard.press('Tab')
                visible_focus(first)
                page.keyboard.press('Control+k')
                expect(page.locator('#quick')).to_be_focused()
                page.keyboard.press('Escape')
                expect(page.locator('dialog')).not_to_be_visible()
                expect(menu).to_have_attribute('aria-expanded', 'false')
                visible_focus(menu)
        browser.close()
        assert not errors, errors
        print('Fokus kalender dan menu lulus pada tiga ukuran layar, teks 100% dan 200%.')


if __name__ == '__main__':
    handler = partial(StaticHandler, directory=str(ROOT / 'dist'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            run(f'http://127.0.0.1:{server.server_port}/')
        finally:
            server.shutdown()
