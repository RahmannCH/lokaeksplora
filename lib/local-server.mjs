import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { allowed, database, depts, units, check, Failure } from './database.mjs'
import { renderFallback } from './fallback.mjs'

const opaque = () => randomBytes(24).toString('hex')
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
const methods = new Map([
  ['/api/portal', ['GET']],
  ['/api/inbox', ['POST']],
  ['/api/admin/login', ['POST']],
  ['/api/admin/logout', ['POST']],
  ['/api/admin/overview', ['GET']],
  ['/api/admin/news', ['POST', 'PATCH']],
  ['/api/admin/inbox', ['PATCH']],
  ['/api/admin/schedule', ['PATCH']],
])
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
}
function fields(data, names) {
  check(
    data &&
      typeof data === 'object' &&
      !Array.isArray(data) &&
      Object.keys(data).length === names.length &&
      names.every((n) => Object.hasOwn(data, n)),
    422,
    'Kolom tidak sesuai.',
  )
}
async function body(req) {
  const mime = req.headers['content-type']?.split(';')[0].trim().toLowerCase()
  check(mime === 'application/json', 415, 'Gunakan JSON.')
  const max = 12288
  check(!(Number(req.headers['content-length']) > max), 413, 'Permintaan terlalu panjang.')
  const chunks = []
  let size = 0
  for await (const part of req.iterator({ destroyOnReturn: false })) {
    size += part.length
    check(size <= max, 413, 'Permintaan terlalu panjang.')
    chunks.push(part)
  }
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)))
  } catch {
    throw new Failure(400, 'JSON tidak terbaca.')
  }
}
export async function start(port = 0, now = Date.now, publicRoot = new URL('../dist/', import.meta.url)) {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
  const siteHeaders = config.headers.find((rule) => rule.source === '/(.*)').headers
  const db = await database()
  const people = ['pusat', 'kalender', 'rekrutmen', 'redaksi']
    .map((role) => ({ role }))
    .concat(depts.map((unit) => ({ role: 'unit', unit })))
  const keys = new Map(people.map((actor) => [opaque(), actor]))
  const sessions = new Map()
  const limits = new Map()
  let lastExpiry = 0
  const cookie = (token, seconds) =>
    'loka_local=' + token + '; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=' + seconds
  function limit(res, scope, n) {
    let counter = limits.get(scope)
    const time = now()
    if (!counter || counter.until <= time) limits.set(scope, (counter = { count: 0, until: time + 60000 }))
    if (++counter.count > n) {
      res.setHeader('Retry-After', Math.ceil((counter.until - time) / 1000))
      throw new Failure(429, 'Terlalu banyak permintaan. Coba lagi dalam satu menit.')
    }
  }
  const server = createServer(async (req, res) => {
    const respond = (status, payload) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(payload))
    }
    try {
      for (const { key, value } of siteHeaders) res.setHeader(key, value)
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Referrer-Policy', 'no-referrer')
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
      const host = '127.0.0.1:' + server.address().port
      check(req.headers.host === host, 403, 'Host tidak sesuai.')
      const path = req.url.split('?')[0]
      const method = req.method
      if (path.startsWith('/api/')) {
        const supported = methods.get(path)
        check(supported, 404, 'Rute tidak ditemukan.')
        res.setHeader('Allow', supported.join(', '))
        check(supported.includes(method), 405, 'Metode tidak tersedia.')
      }
      if (method !== 'GET') {
        check(
          req.headers.origin === 'http://' + host && req.headers['x-loka-local'] === '1',
          403,
          'Permintaan harus berasal dari portal lokal.',
        )
      }
      if (!path.startsWith('/api/')) {
        check(method === 'GET', 405, 'Gunakan GET.')
        const file =
          path === '/' ? '/index.html' : path === '/admin' || path === '/admin/' ? '/admin/index.html' : path
        const admin = ['/admin/index.html', '/admin/panel.js', '/admin/panel.css'].includes(file)
        check(
          admin || /^\/(?:[a-z0-9-]+\.(?:html|css|js)|assets\/[\w-]+\.(?:woff2|png|webp))$/.test(file),
          404,
          'Tidak ditemukan.',
        )
        if (admin)
          res.setHeader(
            'Content-Security-Policy',
            "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'",
          )
        let fileData
        if (file === '/events.js' || file === '/programs.js') {
          const data = await db.snapshot()
          const key = file.slice(1, -3)
          fileData = 'export const ' + key + ' = ' + JSON.stringify(data[key])
        } else {
          const root = admin ? new URL('../', import.meta.url) : publicRoot
          fileData = await readFile(new URL(file.slice(1), root))
          if (file === '/index.html') {
            const html = renderFallback(fileData.toString(), await db.snapshot())
            check(html.includes('<head>'), 500, 'Bangun ulang portal lokal.')
            fileData = html.replace('<head>', '<head><meta name="loka-local" content="1">')
          }
        }
        res.writeHead(200, { 'Content-Type': types[extname(file)] })
        return res.end(fileData)
      }
      if (path === '/api/portal' && method === 'GET') return respond(200, await db.snapshot())
      if (path === '/api/inbox' && method === 'POST') {
        limit(res, 'inbox', 20)
        const d = await body(req)
        fields(d, ['id', 'kind', 'nick', 'msg', 'unit'])
        check(typeof d.id === 'string' && uuid.test(d.id) && ['oprec', 'aspirasi'].includes(d.kind))
        check(
          (d.kind === 'oprec' ? depts : units).includes(d.unit),
          422,
          d.kind === 'oprec' ? 'Pilih salah satu departemen.' : 'Pilih unit tujuan aspirasi.',
        )
        return respond(201, await db.inbox(d))
      }
      check(path.startsWith('/api/admin/'), 404, 'Rute tidak ditemukan.')
      for (const [k, v] of sessions) if (v.until <= now()) sessions.delete(k)
      const sid = req.headers.cookie?.match(/(?:^|;\s*)loka_local=([a-f0-9]{48})(?:;|$)/)?.[1]
      if (path === '/api/admin/login' && method === 'POST') {
        limit(res, 'login', 15)
        const d = await body(req)
        fields(d, ['key'])
        const actor = keys.get(d.key)
        check(actor, 401, 'Kunci sesi tidak cocok.')
        sessions.delete(sid)
        const token = opaque()
        // Pembeda antartab. Hanya cookie yang membuktikan identitas sesi.
        const expires = Math.max(lastExpiry + 1, now() + 1800000)
        lastExpiry = expires
        sessions.set(token, { actor, until: expires })
        res.setHeader('Set-Cookie', cookie(token, 1800))
        return respond(200, { role: actor.role, unit: actor.unit, expires })
      }
      const session = sessions.get(sid)
      const expected = req.headers['x-loka-expires']
      const verifySession = () => {
        check(
          session && sessions.get(sid) === session && session.until > now(),
          401,
          'Masuk kembali untuk membuka panel.',
        )
        check(
          expected === undefined || expected === String(session.until),
          401,
          'Sesi berubah. Masuk kembali.',
        )
      }
      verifySession()
      const { actor } = session
      if (path === '/api/admin/logout' && method === 'POST') {
        sessions.delete(sid)
        res.setHeader('Set-Cookie', cookie('', 0))
        return respond(200, { ok: true })
      }
      if (path === '/api/admin/overview' && method === 'GET') {
        const data = await db.overview(actor, verifySession)
        verifySession()
        return respond(200, { ...data, expires: session.until })
      }
      if (path === '/api/admin/news' && method === 'POST') {
        check(allowed(actor, 'news'), 403, 'Peran ini tidak dapat membuat kabar.')
        const d = await body(req)
        fields(d, ['title', 'body'])
        return respond(201, await db.draft(actor, d, verifySession))
      }
      const resource = path.match(/^\/api\/admin\/(schedule|inbox|news)$/)?.[1]
      if (resource && method === 'PATCH') {
        check(allowed(actor, resource === 'news' ? 'moderate' : resource), 403, 'Akses tidak diizinkan.')
        const d = await body(req)
        fields(d, ['id', 'state', 'revision'])
        check(typeof d.state === 'string' && /^[a-zA-Z]+$/.test(d.state))
        check(Number.isSafeInteger(d.revision) && d.revision > 0 && d.revision <= 2147483647)
        check(
          resource === 'inbox'
            ? typeof d.id === 'string' && uuid.test(d.id)
            : Number.isSafeInteger(d.id) && d.id > 0 && d.id <= 2147483647,
        )
        return respond(200, await db.change(actor, resource, d, verifySession))
      }
      throw new Failure(405, 'Rute atau metode tidak tersedia.')
    } catch (error) {
      if (!req.complete) req.resume()
      if (res.destroyed) return
      const missing = error.code === 'ENOENT' || (error instanceof Failure && error.status === 404)
      if (
        missing &&
        req.method === 'GET' &&
        !req.url.startsWith('/api/') &&
        req.headers.accept?.includes('text/html')
      ) {
        const html = await readFile(new URL('404.html', publicRoot)).catch(() => null)
        if (html) {
          res.writeHead(404, { 'Content-Type': types['.html'] })
          return res.end(html)
        }
      }
      if (error instanceof Failure) return respond(error.status, { error: error.message })
      if (error.code === '23505') {
        if (error.constraint === 'news_active_content')
          return respond(409, {
            error: 'Kabar dengan judul dan isi yang sama sudah ada. Periksa draf atau kabar tayang.',
          })
        if (error.constraint === 'inbox_pkey')
          return respond(409, { error: 'Nomor uji ini sudah tercatat. Kiriman baru tidak dibuat.' })
        return respond(409, { error: 'Data sudah ada. Periksa kembali sebelum mengirim.' })
      }
      if (['23503', '23514', '22P02'].includes(error.code))
        return respond(422, { error: 'Periksa isian dan status.' })
      if (error.code === 'ENOENT') return respond(404, { error: 'Tidak ditemukan.' })
      respond(500, { error: 'Layanan lokal bermasalah. Coba lagi.' })
    }
  })
  try {
    await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve))
  } catch (error) {
    await db.close()
    throw error
  }
  return {
    url: 'http://127.0.0.1:' + server.address().port,
    keys,
    db,
    close: async () => {
      await new Promise((resolve) => {
        server.close(resolve)
        server.closeAllConnections()
      })
      await db.close()
    },
  }
}
