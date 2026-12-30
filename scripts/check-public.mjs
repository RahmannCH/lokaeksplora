import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const localOnly = new Set(['.git', 'node_modules', '__pycache__', '.vercel'])
const forbiddenInBuild = new Set([
  ...localOnly,
  'lib',
  'admin',
  'api',
  'supabase',
  'tests',
  'test-results',
  'docs',
  'scripts',
])
const history = 'docs/audit_v2_2026-12-30_public-candidate.md'
const contacts = /\b(?:chat\.whatsapp\.com|wa\.me|api\.whatsapp\.com|(?:drive|docs)\.google\.com)\b/i
const studentID =
  /(?<![\p{L}\p{Nd}])\p{Nd}{13}(?![\p{L}\p{Nd}])|\bNIM[ \t:=#.-]*\p{Nd}(?:[ \t.-]?\p{Nd}){7,}/iu
const mobile = /(?<![\p{L}\p{Nd}])(?:\+?62|0)[ ().\p{Pd}]*8(?:[ ().\p{Pd}]*\p{Nd}){8,12}(?!\p{Nd})/u
const email = /[\p{L}\p{Nd}.+_-]{1,64}@(?:[\p{L}\p{Nd}-]+\.)+[\p{L}]{2,}/gu
const priorBrand = /kabinet[-_ ]?rahman[-_ ]?25/i
const unconfirmed = /\bGBHO\s*(?:2027\s*)?tahap\s*(?:6|VI)\b/i

function normalized(value) {
  return value
    .normalize('NFKC')
    .replace(/\p{Cf}/gu, '')
    .replace(/\\\//g, '/')
    .replace(/&commat;/gi, '@')
    .replace(/&#(\d{1,3});/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/(?:%|&#x|\\x|\\u00)([2-7][a-f0-9]);?/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
}

export function checkText(value, path, historical = false) {
  const text = normalized(value)
  if (contacts.test(text) || studentID.test(text) || mobile.test(text))
    throw Error('Pola kontak, identitas atau tautan internal pada ' + path)
  if (!historical && (priorBrand.test(text) || unconfirmed.test(text)))
    throw Error('Identitas lama atau redaksi belum disahkan pada ' + path)
  if (
    text.includes('@') &&
    (text.match(email) || []).some((v) => v.toLowerCase() !== 'lokaeksplora@gmail.com')
  )
    throw Error('Pola email nonorganisasi pada ' + path)
}

function decode(bytes) {
  if (bytes[0] === 255 && bytes[1] === 254) return new TextDecoder('utf-16le', { fatal: true }).decode(bytes)
  if (bytes[0] === 254 && bytes[1] === 255) return new TextDecoder('utf-16be', { fatal: true }).decode(bytes)
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

function media(bytes, name) {
  const prefix = bytes.toString('latin1', 0, 12)
  switch (extname(name).toLowerCase()) {
    case '.png':
      return prefix.startsWith('\x89PNG\r\n\x1a\n')
    case '.woff2':
      return prefix.startsWith('wOF2')
    case '.webp':
      return prefix.startsWith('RIFF') && prefix.endsWith('WEBP')
    case '.jpg':
    case '.jpeg':
      return prefix.startsWith('\xff\xd8\xff')
    default:
      return false
  }
}

export function checkPublic(root = process.cwd()) {
  const stats = { source: 0, build: 0, media: 0 }
  function scan(dir, inBuild, base = '') {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const name = entry.name
      if (!inBuild && (localOnly.has(name) || (!base && name === 'dist'))) continue
      const relative = base + name
      const label = inBuild ? 'dist/' + relative : relative
      if (inBuild && forbiddenInBuild.has(name.toLowerCase()))
        throw Error('Berkas nonpublik di build: ' + label)
      if (/^(?:\.env(?:\..*)?|.*\.(?:pem|key|p12|pfx))$/i.test(name))
        throw Error('Berkas konfigurasi privat di ' + (base || 'root'))
      checkText(name, 'nama berkas dalam ' + (base || 'root'))
      const path = join(dir, name)
      if (entry.isDirectory()) {
        scan(path, inBuild, relative + '/')
        continue
      }
      if (!entry.isFile()) throw Error('Periksa tautan atau berkas khusus pada ' + label)
      const bytes = readFileSync(path)
      if (media(bytes, name)) {
        stats.media++
        continue
      }
      let value
      try {
        value = decode(bytes)
        if (value.includes('\x00')) throw Error('Teks mengandung byte nol')
      } catch {
        throw Error('Format berkas belum dapat diperiksa pada ' + label)
      }
      checkText(value, label, !inBuild && relative === history)
      stats[inBuild ? 'build' : 'source']++
    }
  }
  const dist = join(root, 'dist')
  if (!lstatSync(dist).isDirectory()) throw Error('Direktori dist tidak valid.')
  scan(root, false)
  scan(dist, true)
  return stats
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { source, build, media } = checkPublic()
  console.log(
    'Pemeriksaan pola teks lulus. Sumber ' +
      source +
      ', build ' +
      build +
      ', media biner di luar pemeriksaan teks ' +
      media +
      '.',
  )
}
