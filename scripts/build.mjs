import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { events } from '../events.js'
import { programs } from '../programs.js'
import { isPublic, range, publicSchedule, programSchedule } from '../rules.js'
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')
for (const f of [
  '404.html',
  'app.js',
  'base.js',
  'departments.js',
  'icons.js',
  'main.css',
  'rules.js',
  'work.js',
])
  cpSync(f, 'dist/' + f)
const published = publicSchedule(events)
writeFileSync('dist/events.js', 'export const events = ' + JSON.stringify(published, null, 2) + '\n')
const directory = programs.map(({ id, name, field, desc, unit, status }) => ({
  id,
  name,
  field,
  desc,
  unit,
  status: programSchedule({ id, status }, published),
}))
writeFileSync('dist/programs.js', 'export const programs = ' + JSON.stringify(directory, null, 2) + '\n')
mkdirSync('dist/assets')
for (const f of [
  'logo.png',
  'latar.png',
  'eksplora.webp',
  'dm-sans.woff2',
  'plus-jakarta-sans.woff2',
  'dm-sans-LICENSE.txt',
  'plus-jakarta-sans-LICENSE.txt',
  'icons-LICENSE.txt',
])
  cpSync('assets/' + f, 'dist/assets/' + f)
writeFileSync(
  'dist/index.html',
  readFileSync('index.html', 'utf8').replace(
    /<h2>Agenda 2027<\/h2><ul>[\s\S]*?<\/ul><h2>Direktori program<\/h2><ol>[\s\S]*?<\/ol>/,
    '<h2>Agenda 2027</h2><ul>' +
      events
        .filter(isPublic)
        .map(
          (e) =>
            '<li>' +
            escape(
              range(e) + ' · ' + e.name + (e.status === 'Ditunda' ? ' (Ditunda)' : e.option ? ' (opsi)' : ''),
            ) +
            '</li>',
        )
        .join('') +
      '</ul><h2>Direktori program</h2><ol>' +
      programs.map((p) => '<li>' + escape(p.name + ' · ' + p.unit) + '</li>').join('') +
      '</ol>',
  ),
)
// Only public source and selected assets are copied into dist.
const tests = ['app.js', 'events.js', 'programs.js', 'departments.js', 'index.html', '404.html', 'work.js']
  .map((f) => readFileSync('dist/' + f, 'utf8'))
  .join('\n')
if (
  /chat\.whatsapp\.com|wa\.me|docs\.google\.com\/|drive\.google\.com\/|kabinet[-_]?rahman25|\b25\d{11}\b/i.test(
    tests,
  )
)
  throw Error('Konten sensitif atau identitas lama terdeteksi.')
const emails = tests.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g) || []
if (emails.some((x) => x !== 'lokaeksplora@gmail.com')) throw Error('Email non-organisasi terdeteksi.')
console.log('Build publik: hanya daftar file yang diizinkan.')
