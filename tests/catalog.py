"""Uji semua tanggal dan semua tautan di browser. Jalankan setelah build."""
from datetime import date, timedelta
from functools import partial
from http.server import ThreadingHTTPServer
import json
import os
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from portal import NOW, ROOT, StaticHandler, action

MONTHS = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split()
CASES = [
    (390, 844, 'America/Los_Angeles', 'light', True),
    (1440, 900, 'Asia/Makassar', 'dark', False),
    (320, 568, 'Pacific/Kiritimati', 'dark', True),
    (768, 1024, 'UTC', 'light', True),
]


def dataset(name):
    module = (ROOT / 'dist' / f'{name}.js').read_text(encoding='utf-8')
    return json.loads(module.split('=', 1)[1])


def check_days(page, events, rotation):
    action(page, 'search').click()
    for n in range(365):
        day = date(2027, 1, 1) + timedelta(days=n)
        iso = day.isoformat()
        month = MONTHS[day.month - 1]
        inputs = (iso, f'{day.day} {month}', f'{day.day:02d} {month[:3]}.', f'{day.day} {month} 2027')
        query = inputs[(rotation + n) % len(inputs)]
        page.locator('#quick').fill(query)
        matches = page.locator('#hits [data-act^="event:"]').evaluate_all(
            'results => results.map(el => Number(el.dataset.act.slice(6)))'
        )
        expected = [e['id'] for e in events if e['start'] <= iso <= e['end']]
        assert matches == expected, (query, matches, expected)
        expect(page.locator('#hits [data-act^="visit:"]')).to_have_attribute(
            'data-act', 'visit:agenda?tanggal=' + iso
        )
    action(page, 'close').click()


def check_details(page, url, events, programs):
    for program in programs:
        opener = action(page, f'prog:{program["id"]}')
        opener.click()
        expect(page.locator('#modalTitle')).to_have_text(program['name'])
        count = sum(e['pid'] == program['id'] for e in events)
        expect(page.locator('dialog .event')).to_have_count(count)
        assert page.locator('dialog').evaluate('d => d.clientWidth >= d.scrollWidth - 1')
        action(page, 'close').click()
        expect(opener).to_be_focused()

    for event in events:
        page.goto(url + '#agenda/' + str(event['id']))
        page.locator(f'[data-detail="{event["id"]}"]').wait_for()
        expect(page.locator('#modalTitle')).to_have_text(event['name'])
        eligible = not event['option'] and event['status'] != 'Ditunda'
        expect(page.locator('dialog [data-act^="ics:"]')).to_have_count(int(eligible))
        assert page.locator('dialog').evaluate('d => d.clientWidth >= d.scrollWidth - 1')
        action(page, 'close').click()
        expect(page).to_have_url(url + '#agenda')


def run(url):
    events, programs = dataset('events'), dataset('programs')
    assert len(programs) == 49
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,
                                     args=['--disable-dev-shm-usage'])
        for i, (width, height, zone, theme, touch) in enumerate(CASES):
            page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=touch,
                                    is_mobile=touch, color_scheme=theme, timezone_id=zone,
                                    reduced_motion='reduce')
            page.clock.set_fixed_time(NOW)
            page.set_default_timeout(8000)
            page.on('pageerror', lambda exc: errors.append(str(exc)))
            page.on('request', lambda req: errors.append('Permintaan eksternal')
                    if not req.url.startswith((url, 'data:', 'blob:')) else None)
            page.goto(url + '#program', wait_until='networkidle')
            check_days(page, events, i)
            print(f'{width} px, {zone}. Hasil pencarian cocok untuk 365 tanggal.', flush=True)
            check_details(page, url, events, programs)
            assert not errors, errors
            print(f'{len(programs)} program dan {len(events)} tautan agenda lulus.', flush=True)
            page.close()
        browser.close()


if __name__ == '__main__':
    handler = partial(StaticHandler, directory=str(ROOT / 'dist'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            run(f'http://127.0.0.1:{server.server_port}/')
        finally:
            server.shutdown()
