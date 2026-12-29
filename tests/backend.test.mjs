import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { start } from '../lib/local-server.mjs'
import { guest } from '../lib/database.mjs'
import publicHandler from '../api/portal.js'
let server
before(async () => {
  server = await start()
})
after(async () => {
  await server?.close()
})
const call = async (path, method = 'GET', data, cookie = '', origin = server.url) => {
  const r = await fetch(server.url + '/api/' + path, {
    method,
    headers: { origin, cookie, 'Content-Type': 'application/json', 'X-Loka-Local': '1' },
    body: JSON.stringify(data),
  })
  return { status: r.status, json: await r.json(), cookie: r.headers.get('set-cookie')?.split(';')[0] }
}
async function login(role) {
  const [key] = [...server.keys].find(([, a]) => (a.unit || a.role) === role)
  const r = await call('admin/login', 'POST', { key })
  assert.equal(r.status, 200)
  return r.cookie
}
const overview = async (cookie) => (await call('admin/overview', 'GET', undefined, cookie)).json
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
  publicHandler({ method: 'POST' }, fake)
  assert.equal(fake.code, 405)
  assert.equal((await fetch(server.url + '/lib/database.mjs')).status, 404)
})
test('Sesi, pemeriksaan origin dan logout berlaku pada server', async () => {
  assert.equal((await call('admin/overview')).status, 401)
  const session = await login('pusat')
  assert.equal((await call('admin/logout', 'POST', {}, session, 'https://example.invalid')).status, 403)
  assert.equal((await overview(session)).role, 'pusat')
  assert.equal((await call('admin/logout', 'POST', {}, session)).status, 200)
  assert.equal((await call('admin/overview', 'GET', undefined, session)).status, 401)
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
  ]) {
    assert.equal((await call('inbox', 'POST', { ...submission(), ...x })).status, 422)
  }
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
  assert.equal((await call('admin/inbox', 'PATCH', change, other)).status, 404)
  assert.equal((await call('admin/inbox', 'PATCH', { ...change, state: 'selesai' }, hr)).status, 422)
  const writes = await Promise.all([1, 2].map(() => call('admin/inbox', 'PATCH', change, hr)))
  assert.deepEqual(writes.map((w) => w.status).sort(), [200, 409])
  assert.equal(
    (await call('admin/inbox', 'PATCH', { ...change, state: 'selesai', revision: 2 }, hr)).status,
    200,
  )
  const admin = await login('pusat')
  const log = (await overview(admin)).history
  assert.equal(log.filter((l) => l.action === 'selesai').length, 1)
  assert.ok(!JSON.stringify(log).includes(a.msg))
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
  assert.equal((await call('portal')).json.news.length, 0)
  assert.equal((await call('admin/news', 'PATCH', change, editor)).status, 403)
  assert.equal((await call('admin/news', 'PATCH', change, admin)).status, 200)
  assert.equal((await call('portal')).json.news.length, 1)
  assert.equal(
    (await call('admin/news', 'PATCH', { ...change, state: 'arsip', revision: 2 }, admin)).status,
    200,
  )
  assert.equal((await call('portal')).json.news.length, 0)
})
test('Kalender, status publik dan HTML sederhana mengikuti transaksi', async () => {
  const calendar = await login('kalender'),
    other = await login('HR')
  const change = { id: 1, state: 'Ditunda', revision: 1 }
  assert.equal((await call('admin/schedule', 'PATCH', change, other)).status, 403)
  assert.equal((await call('admin/schedule', 'PATCH', change, calendar)).status, 200)
  assert.equal((await call('portal')).json.events[0].status, 'Ditunda')
  assert.equal(
    (await call('admin/schedule', 'PATCH', { ...change, state: 'Batal', revision: 2 }, calendar)).status,
    200,
  )
  assert.equal(
    (await call('portal')).json.events.some((e) => e.id === 1),
    false,
  )
  assert.ok(!(await (await fetch(server.url)).text()).includes('OPREC Gelombang 1'))
  assert.equal(
    (await call('admin/schedule', 'PATCH', { ...change, state: 'Rencana', revision: 3 }, calendar)).status,
    200,
  )
  assert.equal((await call('portal')).json.events.length, 13)
})
test('Pembatasan pengiriman lokal', async () => {
  let r
  for (let i = 0; i < 21; i++) r = await call('inbox', 'POST', {})
  assert.equal(r.status, 429)
})
