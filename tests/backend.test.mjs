import { test, before, beforeEach, after } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { copyFile, mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { renderFallback } from '../lib/fallback.mjs'
import { start } from '../lib/local-server.mjs'
import { guest, depts, Failure } from '../lib/database.mjs'
import publicHandler, { portal } from '../api/portal.js'
let server, fixture
let time = Date.now()
before(async () => {
  fixture = await mkdtemp(join(tmpdir(), 'loka-unit-'))
  await copyFile(new URL('../index.html', import.meta.url), join(fixture, 'index.html'))
  await copyFile(new URL('../404.html', import.meta.url), join(fixture, '404.html'))
  server = await start(0, () => time, pathToFileURL(fixture + sep))
})
beforeEach(() => {
  time += 61_000
})
after(async () => {
  await server?.close()
  if (fixture) await rm(fixture, { recursive: true, force: true })
})
test('Navigasi yang keliru menampilkan halaman 404, sedangkan API tetap JSON', async () => {
  const get = (path) => fetch(server.url + path, { headers: { accept: 'text/html' } })
  for (const path of ['/halaman/tidak-ada', '/kosong.html']) {
    const response = await get(path)
    assert.equal(response.status, 404)
    assert.match(response.headers.get('content-type'), /^text\/html/)
    const html = await response.text()
    assert.ok(html.includes('Loka Eksplora 2027'))
    assert.ok(html.includes('href="/#agenda"'))
    assert.ok(html.includes('href="/#program"'))
  }
  const response = await get('/api/tidak-ada')
  assert.equal(response.status, 404)
  assert.match(response.headers.get('content-type'), /^application\/json/)
})
const call = async (path, method = 'GET', data, cookie = '', origin = server.url, extra = {}) => {
  const r = await fetch(server.url + '/api/' + path, {
    method,
    headers: { origin, cookie, 'Content-Type': 'application/json', 'X-Loka-Local': '1', ...extra },
    body: JSON.stringify(data),
  })
  return {
    status: r.status,
    json: await r.json(),
    cookie: r.headers.get('set-cookie')?.split(';')[0],
    headers: r.headers,
  }
}
async function login(role) {
  const [key] = [...server.keys].find(([, a]) => (a.unit || a.role) === role)
  const r = await call('admin/login', 'POST', { key })
  assert.equal(r.status, 200)
  return r.cookie
}
const overview = async (cookie) => (await call('admin/overview', 'GET', undefined, cookie)).json
async function page(path, contentType) {
  const response = await fetch(server.url + path)
  assert.equal(response.status, 200)
  assert.ok(response.headers.get('content-type').startsWith(contentType))
  return response.text()
}
const submission = (kind = 'aspirasi', unit = 'HR') => ({
  id: randomUUID(),
  kind,
  unit,
  nick: 'Contoh',
  msg: 'Contoh pesan untuk pengujian.',
})
test('Snapshot lokal dan API baca menyajikan data publik yang sama', async () => {
  const r = await call('portal')
  const fake = {
    setHeader() {},
    status(s) {
      this.code = s
      return this
    },
    json(j) {
      this.data = j
    },
  }
  publicHandler({ method: 'GET' }, fake)
  assert.deepEqual(r.json, fake.data)
  assert.equal(r.json.programs.length, 49)
  assert.equal(r.json.events.length, 13)
  assert.equal(r.json.timezone, 'Asia/Makassar')
  assert.equal(r.headers.get('cache-control'), 'no-store')
  assert.equal(r.headers.get('allow'), 'GET')
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff')
  assert.ok(r.json.events.every((e) => !('transitions' in e) && !('revision' in e)))
  publicHandler({ method: 'POST' }, fake)
  assert.equal(fake.code, 405)
  assert.equal((await fetch(server.url + '/lib/database.mjs')).status, 404)
  const html = await page('/', 'text/html')
  assert.ok(html.includes('<meta name="loka-local" content="1">'))
  assert.ok(html.includes('OPREC Gelombang 1'))
  for (const field of ['events', 'programs']) {
    const js = await page('/' + field + '.js', 'text/javascript')
    assert.equal(js, 'export const ' + field + ' = ' + JSON.stringify(r.json[field]))
  }
})
test('API menolak agenda tanpa program yang cocok dan membatasi informasi koordinator', () => {
  const [event] = portal().events
  const result = portal([
    { ...event, lead: 'Hanya lokal' },
    { ...event, id: 120, pid: 120 },
    { ...event, id: 121, unit: 'Lainnya' },
  ])
  assert.deepEqual(result.events, [event])
  assert.equal(event.lead, event.unit)
})

test('HTML sederhana menyaring pembatalan, menandai tanggal awal dan menghitung ulang status program', () => {
  const template = '<h2>Agenda 2027</h2><ul></ul><h2>Direktori program</h2><ol></ol>'
  const { events, programs } = portal()
  const initial = { ...events[0], name: 'A & B', status: 'Ditunda' }
  const cancelled = { ...events[1], status: 'Batal' }
  const data = { events: [initial, cancelled], programs: [{ ...programs[0], name: 'C < D > E' }] }
  const fallback = renderFallback(template, data)
  assert.match(fallback, /A &amp; B · Ditunda · Tanggal awal/)
  assert.match(fallback, /C &lt; D &gt; E/)
  assert.ok(!fallback.includes(cancelled.name))
  assert.ok(fallback.includes(programs[0].unit + ' · Ditunda</li>'))
  const empty = renderFallback(fallback, { ...data, events: [cancelled] })
  assert.match(empty, /Belum ada agenda/)
  assert.match(empty, /Belum dijadwalkan/)
  assert.doesNotMatch(empty, /Ditunda/)
  assert.throws(() => renderFallback('', data), /Periksa blok/)
  assert.throws(() => renderFallback(template + template, data), /Periksa blok/)
})

test('CSP portal lokal mengikuti Vercel. Panel hanya memuat sumber lokal', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
  const headers = config.headers.find((row) => row.source === '/(.*)').headers
  const policy = headers.find((row) => row.key === 'Content-Security-Policy').value
  const home = await fetch(server.url)
  assert.equal(home.headers.get('content-security-policy'), policy)
  assert.match(policy, /script-src 'self'(?:;|$)/)
  const panel = await fetch(server.url + '/admin')
  assert.equal(panel.status, 200)
  assert.match(panel.headers.get('content-security-policy'), /default-src 'self'/)
  assert.doesNotMatch(panel.headers.get('content-security-policy'), /unsafe-inline/)
  assert.equal(panel.headers.get('cache-control'), 'no-store')
})
test('Rute membedakan metode yang keliru, JSON rusak, tipe media dan ukuran', async () => {
  for (const [route, allow] of [
    ['portal', 'GET'],
    ['inbox', 'POST'],
    ['admin/news', 'POST, PATCH'],
  ]) {
    const r = await call(route, 'PUT')
    assert.equal(r.status, 405)
    assert.equal(r.headers.get('allow'), allow)
  }
  assert.equal((await call('admin/tidak-ada')).status, 404)
  const raw = (body, mime = 'application/json') =>
    fetch(server.url + '/api/inbox', {
      method: 'POST',
      headers: { origin: server.url, 'Content-Type': mime, 'X-Loka-Local': '1' },
      body,
      duplex: 'half',
    })
  assert.equal((await raw('[]', 'text/plain')).status, 415)
  assert.equal((await raw('[]', 'Application/JSON; charset=UTF-8')).status, 422)
  assert.equal((await raw('{"')).status, 400)
  assert.equal((await raw(Uint8Array.from([34, 255, 34]))).status, 400)
  assert.equal((await raw('x'.repeat(12289))).status, 413)
  async function* chunks() {
    yield 'x'.repeat(12288)
    yield 'x'
  }
  assert.equal((await raw(chunks())).status, 413)
  assert.equal((await call('inbox', 'POST', {}, '', server.url, { 'X-Loka-Local': '0' })).status, 403)
})
test('Sesi, pemeriksaan origin dan logout berlaku pada server', async () => {
  assert.equal((await call('admin/overview')).status, 401)
  const session = await login('pusat')
  assert.equal((await call('admin/logout', 'POST', {}, session, 'https://example.invalid')).status, 403)
  assert.equal((await overview(session)).role, 'pusat')
  assert.equal((await call('admin/logout', 'POST', {}, session)).status, 200)
  assert.equal((await call('admin/overview', 'GET', undefined, session)).status, 401)
})
test('Tab lama tidak mengubah atau menutup sesi baru, masa berlaku diperiksa di server', async () => {
  const old = await login('pusat')
  const first = await overview(old)
  const [key] = [...server.keys].find(([, actor]) => actor.role === 'kalender')
  const next = await call('admin/login', 'POST', { key }, old)
  assert.equal(next.status, 200)
  assert.notEqual(first.expires, next.json.expires)
  assert.match(next.headers.get('set-cookie'), /HttpOnly; SameSite=Strict; Path=\/api\/admin; Max-Age=1800/)
  assert.equal((await call('admin/overview', 'GET', undefined, old)).status, 401)
  const stale = { 'X-Loka-Expires': String(first.expires) }
  const patch = { id: 1, state: 'Ditunda', revision: 1 }
  assert.equal((await call('admin/schedule', 'PATCH', patch, next.cookie, server.url, stale)).status, 401)
  assert.equal((await call('admin/logout', 'POST', {}, next.cookie, server.url, stale)).status, 401)
  const fresh = { 'X-Loka-Expires': String(next.json.expires) }
  const board = await call('admin/overview', 'GET', undefined, next.cookie, server.url, fresh)
  assert.equal(board.status, 200)
  assert.equal(board.json.schedule[0].state, 'Rencana')
  time = next.json.expires
  assert.equal((await call('admin/overview', 'GET', undefined, next.cookie)).status, 401)
})
test('Pencabutan izin sebelum commit membatalkan data dan log dalam transaksi yang sama', async () => {
  const actor = { role: 'pusat' }
  const before = await server.db.overview(actor)
  let checks = 0
  const verify = () => {
    if (++checks === 2) throw new Failure(401, 'Sesi berakhir.')
  }
  await assert.rejects(
    server.db.change(actor, 'schedule', { id: 1, state: 'Ditunda', revision: 1 }, verify),
    { status: 401 },
  )
  const after = await server.db.overview(actor)
  assert.deepEqual(after.history, before.history)
  assert.deepEqual(after.schedule, before.schedule)
})
test('Kolom, unit tujuan dan contoh berisi kontak ditolak', async () => {
  for (const x of [
    { state: 'selesai' },
    { unit: 'DPO' },
    { msg: 'testing <b>teks</b>' },
    { nick: 'akun@contoh' },
    { msg: 'a'.repeat(501) },
    { kind: 'oprec', unit: 'Wakil Ketua' },
    { kind: 'oprec', nick: '' },
    { msg: 'Lihat contoh.invalid/data' },
    { msg: 'Kontak contoh＠lokal' },
    { msg: 'Sisip karakter \u200b di tengah teks.' },
    { msg: 'Contoh pesan \ud800' },
    { msg: 'Pesan ' + '１'.repeat(9) },
    { msg: '🙂'.repeat(5) },
  ]) {
    assert.equal((await call('inbox', 'POST', { ...submission(), ...x })).status, 422)
  }
})
test('Kesalahan formulir menunjuk kolom terkait dan menyembunyikan isi kiriman', async () => {
  for (const [fields, expected] of [
    [{ nick: {} }, 'Nama samaran harus berupa teks.'],
    [{ msg: '  singkat  ' }, 'Pesan minimal 10 karakter.'],
    [{ msg: 'a'.repeat(501) }, 'Pesan maksimal 500 karakter.'],
    [
      { msg: 'Contoh alamat akun@lokal' },
      'Pesan harus berupa teks contoh tanpa kontak, identitas, tautan, atau HTML.',
    ],
    [{ kind: 'oprec', unit: 'Wakil Ketua' }, 'Pilih salah satu departemen.'],
  ]) {
    const result = await call('inbox', 'POST', { ...submission(), ...fields })
    assert.equal(result.status, 422)
    assert.deepEqual(result.json, { error: expected })
  }
})

test('Kabar tayang hanya berisi data publik. Tanggal boleh, kontak dan objek ditolak', async () => {
  const valid = {
    id: 1,
    title: 'Agenda contoh',
    body: 'Tanggal contoh 2027-02-27 untuk uji lokal.',
    state: 'tayang',
    revision: 2,
    internal: 'jangan disalin',
  }
  const list = portal(
    [],
    [
      valid,
      null,
      { ...valid, state: 'draf' },
      { ...valid, state: 'arsip' },
      { ...valid, id: [] },
      { ...valid, body: 'Contoh untuk akun@lokal' },
      { ...valid, title: { value: 'Judul' } },
    ],
  )
  assert.deepEqual(list.news, [{ id: 1, name: valid.title, desc: valid.body }])
  const session = await login('redaksi')
  assert.deepEqual((await call('admin/news', 'POST', { title: 'Jud', body: valid.body }, session)).json, {
    error: 'Judul minimal 5 karakter.',
  })
  assert.deepEqual((await call('admin/news', 'POST', { title: valid.title, body: [] }, session)).json, {
    error: 'Isi kabar harus berupa teks.',
  })
  assert.equal(
    (await call('admin/news', 'POST', { title: valid.title, body: 'Contoh untuk akun@lokal' }, session))
      .status,
    422,
  )
  assert.equal((await call('admin/news', 'POST', {}, await login('kalender'))).status, 403)
})
test('RLS unit, isolasi OPREC, kiriman ganda, alur status dan log minimal', async () => {
  const a = submission(),
    b = submission('oprec')
  for (const d of [a, b]) assert.equal((await call('inbox', 'POST', d)).status, 201)
  assert.equal((await call('inbox', 'POST', a)).status, 409)
  const hr = await login('HR'),
    other = await login('PSDM'),
    recruit = await login('rekrutmen')
  assert.deepEqual(
    (await overview(hr)).inbox.map((r) => r.id),
    [a.id],
  )
  assert.deepEqual((await overview(other)).inbox, [])
  assert.deepEqual(
    (await overview(recruit)).inbox.map((r) => r.id),
    [b.id],
  )
  const change = { id: a.id, state: 'diproses', revision: 1 }
  assert.deepEqual((await overview(hr)).inbox[0].transitions, ['diproses'])
  assert.equal((await call('admin/inbox', 'PATCH', change, other)).status, 404)
  assert.equal((await call('admin/inbox', 'PATCH', { ...change, state: 'selesai' }, hr)).status, 422)
  const writes = await Promise.all([1, 2].map(() => call('admin/inbox', 'PATCH', change, hr)))
  assert.deepEqual(writes.map((w) => w.status).sort(), [200, 409])
  assert.deepEqual((await overview(hr)).inbox[0].transitions, ['selesai'])
  assert.equal(
    (await call('admin/inbox', 'PATCH', { ...change, state: 'selesai', revision: 2 }, hr)).status,
    200,
  )
  const admin = await login('pusat')
  assert.deepEqual((await overview(hr)).inbox[0].transitions, [])
  const log = (await overview(admin)).history
  assert.equal(log.filter((l) => l.action === 'selesai').length, 1)
  assert.ok(!JSON.stringify(log).includes(a.msg))
  const handled = log.find((l) => l.action === 'selesai')
  assert.equal(handled.record_id, a.id.slice(0, 8))
  assert.equal(handled.unit, 'HR')
  assert.equal(handled.actor, 'unit')
  assert.ok(!JSON.stringify(log).includes(a.id))
  const result = await server.db.as(guest, (tx) => tx.query('select * from loka.inbox'))
  assert.equal(result.rows.length, 0)
  await assert.rejects(
    server.db.as({ role: 'unit', unit: 'PSDM' }, (tx) =>
      tx.query(
        "insert into loka.inbox(id,kind,unit,nickname,message) values ($1,'aspirasi','PSDM','', 'Data uji lokal')",
        [randomUUID()],
      ),
    ),
    { code: '42501' },
  )
})
test('RLS semua departemen memisahkan aspirasi, pesan inti, OPREC, dan riwayat', async () => {
  const records = []
  for (const unit of [...depts, 'Pengurus Inti']) {
    const d = submission('aspirasi', unit)
    records.push(d)
    assert.equal((await call('inbox', 'POST', d)).status, 201)
  }
  const oprec = submission('oprec')
  assert.equal((await call('inbox', 'POST', oprec)).status, 201)
  for (const unit of depts) {
    const board = await overview(await login(unit))
    assert.deepEqual(board.permissions, ['inbox'])
    assert.ok(!board.history && !board.schedule && !board.news)
    assert.ok(board.inbox.every((row) => row.unit === unit && row.kind === 'aspirasi'))
    assert.ok(board.inbox.some((row) => row.id === records.find((r) => r.unit === unit).id))
  }
  const recruit = await overview(await login('rekrutmen'))
  assert.ok(recruit.inbox.some((row) => row.id === oprec.id))
  assert.ok(recruit.inbox.every((row) => row.kind === 'oprec'))
  const center = await overview(await login('pusat'))
  assert.ok(center.inbox.some((row) => row.id === records.at(-1).id))
  await assert.rejects(server.db.overview(guest), { status: 403 })
  await assert.rejects(server.db.overview({ role: 'unit', unit: 'Pengurus Inti' }), { status: 403 })
  await assert.rejects(server.db.overview({ role: 'constructor' }), { status: 403 })
  const history = await server.db.as({ role: 'rekrutmen' }, (tx) => tx.query('select * from loka.history'))
  assert.equal(history.rows.length, 0)
})
test('RLS mencegah penulisan tamu, lintas unit dan lintas wewenang tanpa bergantung pada panel', async () => {
  const example = submission('aspirasi', 'PSDM')
  assert.equal((await call('inbox', 'POST', example)).status, 201)
  const before = await server.db.overview({ role: 'pusat' })
  for (const actor of [guest, { role: 'unit', unit: 'HR' }, { role: 'rekrutmen' }, { role: 'redaksi' }]) {
    await server.db.as(actor, async (tx) => {
      const inbox = await tx.query(
        "update loka.inbox set state='diproses',revision=revision+1 where id=$1 returning id",
        [example.id],
      )
      const schedule = await tx.query(
        "update loka.schedule set state='Ditunda',revision=revision+1 where id=1 returning id",
      )
      assert.deepEqual(inbox.rows, [])
      assert.deepEqual(schedule.rows, [])
    })
  }
  assert.deepEqual(await server.db.overview({ role: 'pusat' }), before)
})

test('Aturan SQL menjaga transisi, revisi dan kolom tanggal di luar jalur HTTP', async () => {
  const calendar = { role: 'kalender' }
  const query = (sql) => server.db.as(calendar, (tx) => tx.query(sql))
  const before = await server.db.overview({ role: 'pusat' })
  assert.deepEqual(before.schedule[0].transitions, ['Ditunda', 'Batal'])
  await assert.rejects(query("update loka.schedule set state='Selesai',revision=revision+1 where id=1"), {
    code: '23514',
  })
  await assert.rejects(query("update loka.schedule set state='Ditunda',revision=revision+2 where id=1"), {
    code: '23514',
  })
  await assert.rejects(query("update loka.schedule set begins=date '2027-02-01' where id=1"), {
    code: '42501',
  })
  await assert.rejects(query("insert into loka.transitions values('schedule','Rencana','Selesai')"), {
    code: '42501',
  })
  const after = await server.db.overview({ role: 'pusat' })
  assert.deepEqual(after.schedule, before.schedule)
  assert.deepEqual(after.history, before.history)
})
test('Redaksi membuat draf, pusat menayangkan dan mengarsipkan', async () => {
  const editor = await login('redaksi'),
    admin = await login('pusat')
  const r = await call(
    'admin/news',
    'POST',
    { title: 'Kabar contoh', body: 'Informasi ini khusus pengujian lokal.' },
    editor,
  )
  assert.equal(r.status, 201)
  const change = { id: r.json.id, state: 'tayang', revision: 1 }
  const visible = async () =>
    (await server.db.as(guest, (tx) => tx.query('select id from loka.news where id=$1', [change.id]))).rows
  assert.deepEqual(await visible(), [])
  const direct = await server.db.as({ role: 'redaksi' }, (tx) =>
    tx.query("update loka.news set state='tayang', revision=revision+1 where id=$1 returning id", [
      change.id,
    ]),
  )
  assert.deepEqual(direct.rows, [])
  assert.deepEqual((await overview(editor)).news[0].transitions, [])
  assert.deepEqual((await overview(admin)).news[0].transitions, ['tayang'])
  assert.equal((await call('portal')).json.news.length, 0)
  assert.equal((await call('admin/news', 'PATCH', change, editor)).status, 403)
  assert.equal((await call('admin/news', 'PATCH', change, admin)).status, 200)
  assert.equal((await call('portal')).json.news.length, 1)
  assert.deepEqual(await visible(), [{ id: change.id }])
  assert.deepEqual((await overview(admin)).news[0].transitions, ['arsip'])
  assert.equal(
    (await call('admin/news', 'PATCH', { ...change, state: 'arsip', revision: 2 }, admin)).status,
    200,
  )
  assert.equal((await call('portal')).json.news.length, 0)
  assert.deepEqual(await visible(), [])
})
test('Kalender, status publik dan HTML sederhana mengikuti transaksi', async () => {
  const calendar = await login('kalender'),
    other = await login('HR')
  const change = { id: 1, state: 'Ditunda', revision: 1 }
  assert.equal((await call('admin/schedule', 'PATCH', change, other)).status, 403)
  assert.equal((await call('admin/schedule', 'PATCH', { ...change, state: 'Selesai' }, calendar)).status, 422)
  assert.equal(
    (await call('admin/schedule', 'PATCH', { ...change, state: 'Ditunda\u0000' }, calendar)).status,
    422,
  )
  assert.equal(
    (await call('admin/schedule', 'PATCH', { ...change, revision: 2 ** 31 }, calendar)).status,
    422,
  )
  assert.equal((await call('admin/schedule', 'PATCH', change, calendar)).status, 200)
  assert.equal((await call('portal')).json.events[0].status, 'Ditunda')
  assert.deepEqual((await overview(calendar)).schedule[0].transitions, ['Rencana', 'Batal'])
  assert.equal(
    (await call('admin/schedule', 'PATCH', { ...change, state: 'Batal', revision: 2 }, calendar)).status,
    200,
  )
  assert.equal(
    (await call('portal')).json.events.some((e) => e.id === 1),
    false,
  )
  const html = await page('/', 'text/html')
  assert.ok(!html.includes('OPREC Gelombang 1'))
  assert.ok(html.includes('OPREC Gelombang 2'))
  assert.deepEqual((await overview(calendar)).schedule[0].transitions, ['Rencana'])
  const source = await page('/events.js', 'text/javascript')
  assert.ok(source.includes('OPREC Gelombang 2'))
  assert.ok(!source.includes('OPREC Gelombang 1'))
  assert.ok(!source.includes('revision') && !source.includes('transitions'))
  assert.equal(
    (await call('admin/schedule', 'PATCH', { ...change, state: 'Rencana', revision: 3 }, calendar)).status,
    200,
  )
  assert.equal((await call('portal')).json.events.length, 13)
  assert.ok((await page('/', 'text/html')).includes('OPREC Gelombang 1'))
})
test('Pembatasan pengiriman lokal', async () => {
  let r
  for (let i = 0; i < 20; i++) assert.equal((await call('inbox', 'POST', {})).status, 422)
  r = await call('inbox', 'POST', {})
  assert.equal(r.status, 429)
  assert.equal(r.headers.get('retry-after'), '60')
  time += 60_000
  assert.equal((await call('inbox', 'POST', submission())).status, 201)
  for (let i = 0; i < 15; i++) assert.equal((await call('admin/login', 'POST', {})).status, 422)
  assert.equal((await call('admin/login', 'POST', {})).status, 429)
  assert.equal((await call('portal')).status, 200)
  time += 60_000
  assert.ok(await login('HR'))
})
test('Dua sesi mengirim kabar identik. Hanya satu draf aktif dan satu catatan dibuat', async () => {
  const editor = await login('redaksi')
  const admin = await login('pusat')
  const draft = { title: 'Pengumuman lokal', body: 'Hari pertama simulasi.\nHari kedua simulasi.' }
  const copy = { title: '  ' + draft.title + '\t', body: '\u00a0' + draft.body.replace('\n', '\r\n') + '\n' }
  const post = (data, cookie) => call('admin/news', 'POST', data, cookie)
  const before = await overview(admin)
  const results = await Promise.all([post(draft, editor), post(copy, admin)])
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409])
  const conflict = {
    error: 'Kabar dengan judul dan isi yang sama sudah ada. Periksa draf atau kabar tayang.',
  }
  assert.deepEqual(results.find((r) => r.status === 409).json, conflict)
  const { id } = results.find((r) => r.status === 201).json
  const active = await overview(admin)
  assert.equal(active.news.length, before.news.length + 1)
  assert.equal(active.history.length, before.history.length + 1)
  assert.equal(active.news[0].body, draft.body)
  assert.equal(active.news[0].title, draft.title)
  assert.equal(active.history[0].record_id, String(id))
  assert.equal(active.history[0].action, 'draf')
  assert.ok(!('body_key' in active.news[0]))
  await assert.rejects(
    server.db.as({ role: 'redaksi' }, (tx) =>
      tx.query('insert into loka.news(title,body) values ($1,$2)', [copy.title, copy.body]),
    ),
    { code: '23505', constraint: 'news_active_content' },
  )
  const advance = (state, revision) => call('admin/news', 'PATCH', { id, state, revision }, admin)
  assert.equal((await advance('tayang', 1)).status, 200)
  const retry = await post(copy, editor)
  assert.equal(retry.status, 409)
  assert.deepEqual(retry.json, conflict)
  assert.deepEqual(
    (await call('portal')).json.news.find((n) => n.id === id),
    { id, name: draft.title, desc: draft.body },
  )
  assert.equal((await advance('arsip', 2)).status, 200)
  const restored = await post(draft, editor)
  assert.equal(restored.status, 201)
  assert.notEqual(restored.json.id, id)
  assert.equal((await post({ ...draft, title: draft.title + ' baru' }, admin)).status, 201)
  assert.equal((await post({ ...draft, body: draft.body + ' baru' }, editor)).status, 201)
})
test('Kabar multibita sampai batas 2.000 karakter bisa disimpan dan dicegah jika ganda', async () => {
  const editor = await login('redaksi')
  const draft = {
    title: 'Kabar contoh lengkap',
    body: Array.from({ length: 2000 }, (_, i) => String.fromCharCode(0x4e00 + i)).join(''),
  }
  const submit = () => call('admin/news', 'POST', draft, editor)
  assert.equal((await submit()).status, 201)
  assert.equal((await submit()).status, 409)
  assert.equal((await overview(editor)).news[0].body, draft.body)
})
test('Nomor uji aspirasi dan OPREC hanya menerima satu kiriman saat permintaan berulang', async () => {
  const admin = await login('pusat')
  for (const kind of ['aspirasi', 'oprec']) {
    const request = submission(kind, 'PSDM')
    const submit = (patch = {}) => call('inbox', 'POST', { ...request, ...patch })
    const before = await overview(admin)
    const raced = await Promise.all([submit(), submit()])
    assert.deepEqual(raced.map((r) => r.status).sort(), [201, 409])
    assert.deepEqual(raced.find((r) => r.status === 201).json, { id: request.id })
    const conflict = { error: 'Nomor uji ini sudah tercatat. Kiriman baru tidak dibuat.' }
    assert.deepEqual(raced.find((r) => r.status === 409).json, conflict)
    for (const patch of [
      {},
      { unit: 'HR' },
      { msg: 'Contoh isi yang berubah.' },
      { kind: kind === 'oprec' ? 'aspirasi' : 'oprec' },
    ]) {
      const retry = await submit(patch)
      assert.equal(retry.status, 409)
      assert.deepEqual(retry.json, conflict)
    }
    const after = await overview(admin)
    assert.equal(after.inbox.length, before.inbox.length + 1)
    assert.equal(after.history.length, before.history.length + 1)
    const row = after.inbox.find((r) => r.id === request.id)
    assert.equal(row.message, request.msg)
    assert.equal(row.unit, request.unit)
    assert.equal(row.kind, request.kind)
    assert.equal(row.revision, 1)
  }
})
