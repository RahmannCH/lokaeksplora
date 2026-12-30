"""Audit lokal setelah npm run build. Contoh: python tests/visual.py --seed 31.

LOKA_AXE_PATH bisa mengganti lokasi axe.min.js. CHROMIUM_PATH opsional.
--screenshots menerima direktori baru di luar repositori. Tanpa opsi ini
tidak ada gambar yang ditulis. Zoom teks mengubah ukuran huruf dasar CSS.
"""

import argparse
import os
import random
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
ROUTES = {
    'beranda': 'Loka Eksplora',
    'agenda': 'Agenda HIMAKOM',
    'program': 'Program kerja',
    'organisasi': 'Organisasi Loka Eksplora',
    'kabar': 'Kabar',
    'transparansi': 'Transparansi',
    'arsip': 'Arsip',
    'galeri': 'Galeri',
    'bantuan': 'Bantuan dan aspirasi',
    'program/1': 'OPREC Kabinet Loka Eksplora',
    'agenda/6': 'MUKER · Opsi 1',
    'aspirasi': 'Simulasi aspirasi',
}
MODALS = {'program/1', 'agenda/6', 'aspirasi'}
BASE_CASES = [
    (320, 640, 1), (390, 844, 1), (768, 1024, 1), (1024, 768, 1), (1440, 900, 1),
    (320, 640, 1.5), (390, 844, 2), (667, 375, 1.25), (961, 650, 1.25), (1280, 720, 2),
]
AXE_CASES = {(390, 844, 1), (1440, 900, 1)}

# Tunggu halaman yang diminta, gambar, fon dan bingkai berikutnya.
# Pemeriksaan fokus dilakukan sebelum axe membaca dokumen.
CHECK_LAYOUT = """async ({mode, modal, title}) => {
    await Promise.all([...document.images].map(image => image.decode()))
    await document.fonts.ready
    await new Promise(resolve => requestAnimationFrame(resolve))
    const problems = []
    const root = document.documentElement
    const dialog = document.querySelector('dialog[open]')
    const frame = dialog || root
    const heading = document.querySelectorAll(modal ? 'dialog[open] #modalTitle' : 'main h1')
    if (heading.length !== 1 || heading[0].textContent.trim() !== title)
        problems.push('Judul salah atau ganda')
    if (root.dataset.mode !== mode || Boolean(dialog) !== modal) problems.push('Tema atau dialog salah')
    if (modal ? !dialog?.contains(document.activeElement) : document.activeElement.id !== 'main')
        problems.push('Fokus tidak berpindah ke isi yang dibuka')
    for (const el of new Set([frame, root])) {
        if (el.scrollWidth > el.clientWidth + 1)
            problems.push(el.tagName + ' meluap ' + (el.scrollWidth - el.clientWidth) + ' px')
    }
    const bounds = frame.getBoundingClientRect()
    const targets = 'a,button,summary,input,select,textarea'
    for (const el of frame.querySelectorAll(targets + ',h1,h2,h3,.control,.event,.brand,header,.bar,.filters')) {
        const rect = el.getBoundingClientRect()
        if (!rect.width || el.classList.contains('skip')) continue
        const key = el.tagName + '.' + el.className + ' ' + (el.dataset.act || el.id)
        if (rect.left < bounds.left - 1 || rect.right > bounds.right + 1 ||
            (el.scrollWidth > el.clientWidth + 3 && el.tagName !== 'INPUT'))
            problems.push(key + ' terpotong')
        if (el.matches(targets) && rect.height < 43.9)
            problems.push(key + ' tinggi ' + rect.height.toFixed(1) + ' px')
    }
    return [...new Set(problems)]
}"""

CHECK_AXE = """async () => {
    const result = await axe.run(document, {
        runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}
    })
    return result.violations.map(rule => [rule.id, rule.nodes.length, rule.nodes[0].target,
        rule.nodes[0].failureSummary?.slice(0, 180)])
}"""


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def audit(browser, url, axe, seed, output):
    rng = random.Random(seed)
    cases = BASE_CASES + [
        (rng.randrange(320, 1800), rng.randrange(320, 1100), rng.choice([1, 1.1, 1.25, 1.5, 2]))
        for _ in range(6)
    ]
    errors = []
    checks = scans = 0
    for mode in ('light', 'dark'):
        page = browser.new_page(
            color_scheme=mode, reduced_motion='reduce', has_touch=seed % 2 == 0,
            timezone_id='Asia/Makassar', locale='id-ID', device_scale_factor=1,
        )
        page.set_default_timeout(10000)
        page.clock.set_fixed_time('2026-12-30T12:00:00+08:00')
        context = mode
        page.on('pageerror', lambda err: errors.append((context, str(err))))
        page.on('console', lambda msg: errors.append((context, msg.text)) if msg.type == 'error' else None)
        page.goto(url)
        page.locator('#header .brand').wait_for()
        page.add_script_tag(path=str(axe))
        print(mode, 'axe-core', page.evaluate('axe.version'), 'seed', seed, flush=True)
        for index, (width, height, factor) in enumerate(cases):
            page.set_viewport_size({'width': width, 'height': height})
            page.evaluate('value => document.documentElement.style.fontSize = value', f'{factor * 100}%')
            for route, title in ROUTES.items():
                context = f'{mode}/{width}x{height}/{factor}/#{route}'
                page.goto(url + '#' + route)
                modal = route in MODALS
                selector = 'dialog[open] #modalTitle' if modal else 'main h1'
                page.locator(selector).filter(has_text=title).wait_for()
                problems = page.evaluate(CHECK_LAYOUT, {'mode': mode, 'modal': modal, 'title': title})
                checks += 1
                if problems:
                    errors.append((context, problems))
                if index < len(BASE_CASES) and (width, height, factor) in AXE_CASES:
                    violations = page.evaluate(CHECK_AXE)
                    scans += 1
                    if violations:
                        errors.append((context, violations))
                    if output:
                        name = f"{mode}-{route.replace('/', '-')}-{width}.png"
                        page.screenshot(path=output / name, animations='disabled')
            print(mode, width, height, factor, 'temuan', len(errors), flush=True)
        page.close()
    print(f'{checks} tampilan, {scans} pemindaian axe, {len(errors)} kelompok temuan.')
    for context, details in errors:
        print(context, details)
    if errors or (checks, scans) != (384, 48):
        raise SystemExit(1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--seed', type=int, default=31)
    parser.add_argument('--screenshots', type=Path)
    args = parser.parse_args()
    axe = Path(os.getenv('LOKA_AXE_PATH') or ROOT / 'node_modules' / 'axe-core' / 'axe.min.js').expanduser().resolve()
    if not axe.is_file():
        parser.error('Atur LOKA_AXE_PATH ke berkas axe.min.js lokal.')
    if not (ROOT / 'dist' / 'index.html').is_file():
        parser.error('Jalankan npm run build terlebih dahulu.')
    output = args.screenshots
    if output:
        output = output.expanduser().resolve()
        if ROOT in output.parents or output.exists():
            parser.error('Pilih direktori baru di luar repositori untuk --screenshots.')
        output.mkdir(parents=True)

    handler = partial(Quiet, directory=str(ROOT / 'dist'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(
                    executable_path=os.getenv('CHROMIUM_PATH') or None, args=['--disable-dev-shm-usage'],
                )
                try:
                    audit(browser, f'http://127.0.0.1:{server.server_port}/', axe, args.seed, output)
                finally:
                    browser.close()
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
