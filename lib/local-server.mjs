import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { database, depts, units, check, Failure } from './database.mjs'
import { range } from '../rules.js'

const opaque = () => randomBytes(24).toString('hex')
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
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
function text(v, min, max) {
  check(typeof v === 'string' && v.trim().length >= min && v.trim().length <= max)
  check(
    !/[<>@]|(?:https?:|www\.|wa\.me|chat\.whatsapp)|(?:\d[\s().+-]*){8}|[\x00-\x08\x0b\x0c\x0e-\x1f]/i.test(
      v,
    ),
    422,
    'Gunakan teks contoh tanpa kontak, identitas, tautan, atau HTML.',
  )
  return v.trim()
}
async function body(req) {
  check(req.headers['content-type']?.split(';')[0] === 'application/json', 415, 'Gunakan JSON.')
  const chunks = []
  let size = 0
  for await (const part of req) {
    size += part.length
    check(size <= 12288, 413, 'Permintaan terlalu panjang.')
    chunks.push(part)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString())
  } catch {
    throw new Failure(400, 'JSON tidak terbaca.')
  }
}
export async function start(port = 0) {
  const db = await database()
  const people = ['pusat', 'kalender', 'rekrutmen', 'redaksi']
    .map((role) => ({ role }))
    .concat(depts.map((unit) => ({ role: 'unit', unit })))
  const keys = new Map(people.map((actor) => [opaque(), actor]))
  const sessions = new Map()
  const limits = new Map()
  const cookie = (token, seconds) =>
    'loka_local=' + token + '; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=' + seconds
  function limit(scope, n) {
    let counter = limits.get(scope)
    if (!counter || counter.until < Date.now())
      limits.set(scope, (counter = { count: 0, until: Date.now() + 60000 }))
    check(++counter.count <= n, 429, 'Terlalu banyak permintaan. Tunggu satu menit.')
  }
  const server = createServer(async (req, res) => {
    const respond = (status, payload) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(payload))
    }
    try {
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('X-Frame-Options', 'DENY')
      res.setHeader('Referrer-Policy', 'no-referrer')
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
      const host = '127.0.0.1:' + server.address().port
      check(req.headers.host === host, 403, 'Host tidak sesuai.')
      const path = req.url.split('?')[0]
      const method = req.method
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
        let fileData = await readFile(new URL('..' + (admin ? '' : '/dist') + file, import.meta.url))
        if (['/events.js', '/programs.js', '/index.html'].includes(file)) {
          const data = await db.snapshot()
          if (file === '/index.html') {
            const safe = (v) => v.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
            const list = data.events
              .map(
                (e) =>
                  '<li>' +
                  safe(
                    range(e) +
                      ' · ' +
                      e.name +
                      ' · ' +
                      (e.status === 'Ditunda' ? e.status : e.option ? 'Opsi' : e.status),
                  ) +
                  '</li>',
              )
              .join('')
            fileData = fileData
              .toString()
              .replace('<head>', '<head><meta name="loka-local" content="1">')
              .replace(
                /<h2>Agenda 2027<\/h2><ul>[\s\S]*?<\/ul>/,
                () => '<h2>Agenda 2027</h2><ul>' + list + '</ul>',
              )
          } else {
            const key = file.slice(1, -3)
            fileData = 'export const ' + key + ' = ' + JSON.stringify(data[key])
          }
        }
        res.writeHead(200, { 'Content-Type': types[extname(file)] })
        return res.end(fileData)
      }
      if (path === '/api/portal' && method === 'GET') return respond(200, await db.snapshot())
      if (path === '/api/inbox' && method === 'POST') {
        limit('inbox', 20)
        const d = await body(req)
        fields(d, ['id', 'kind', 'nick', 'msg', 'unit'])
        check(typeof d.id === 'string' && uuid.test(d.id) && ['oprec', 'aspirasi'].includes(d.kind))
        check((d.kind === 'oprec' ? depts : units).includes(d.unit))
        d.nick = text(d.nick, d.kind === 'oprec' ? 1 : 0, 40)
        d.msg = text(d.msg, 10, 500)
        return respond(201, await db.inbox(d))
      }
      check(path.startsWith('/api/admin/'), 404, 'Rute tidak ditemukan.')
      for (const [k, v] of sessions) if (v.until <= Date.now()) sessions.delete(k)
      const sid = req.headers.cookie?.match(/(?:^|;\s*)loka_local=([a-f0-9]{48})(?:;|$)/)?.[1]
      if (path === '/api/admin/login' && method === 'POST') {
        limit('login', 15)
        const d = await body(req)
        fields(d, ['key'])
        const actor = keys.get(d.key)
        check(actor, 401, 'Kunci sesi tidak cocok.')
        sessions.delete(sid)
        const token = opaque()
        sessions.set(token, { actor, until: Date.now() + 1800000 })
        res.setHeader('Set-Cookie', cookie(token, 1800))
        return respond(200, { role: actor.role, unit: actor.unit })
      }
      const actor = sessions.get(sid)?.actor
      check(actor, 401, 'Masuk kembali untuk membuka panel.')
      if (path === '/api/admin/logout' && method === 'POST') {
        sessions.delete(sid)
        res.setHeader('Set-Cookie', cookie('', 0))
        return respond(200, { ok: true })
      }
      if (path === '/api/admin/overview' && method === 'GET')
        return respond(200, { ...(await db.overview(actor)), expires: sessions.get(sid).until })
      if (path === '/api/admin/news' && method === 'POST') {
        const d = await body(req)
        fields(d, ['title', 'body'])
        return respond(
          201,
          await db.draft(actor, { title: text(d.title, 5, 100), body: text(d.body, 20, 2000) }),
        )
      }
      const resource = path.match(/^\/api\/admin\/(schedule|inbox|news)$/)?.[1]
      if (resource && method === 'PATCH') {
        const d = await body(req)
        fields(d, ['id', 'state', 'revision'])
        check(typeof d.state === 'string' && Number.isSafeInteger(d.revision) && d.revision > 0)
        check(
          resource === 'inbox'
            ? typeof d.id === 'string' && uuid.test(d.id)
            : Number.isSafeInteger(d.id) && d.id > 0 && d.id <= 2147483647,
        )
        return respond(200, await db.change(actor, resource, d))
      }
      throw new Failure(405, 'Rute atau metode tidak tersedia.')
    } catch (error) {
      if (error instanceof Failure) return respond(error.status, { error: error.message })
      if (error.code === '23505')
        return respond(409, { error: 'Kiriman sudah tercatat. Periksa kotak masuk lokal.' })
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
