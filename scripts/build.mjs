import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { events } from '../events.js'
import { programs } from '../programs.js'
import { publicSchedule, programSchedule } from '../rules.js'
import { renderFallback } from '../lib/fallback.mjs'
import { validateData } from './validate-data.mjs'
import { checkPublic } from './check-public.mjs'
validateData()
rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')
for (const f of [
  '404.html',
  'app.js',
  'start.js',
  'portal-state.js',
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
// Gunakan langsung WebP yang tertanam dalam aset kabinet untuk ikon tab.
const compactLogo = readFileSync('assets/latar.svg', 'utf8').match(/href="data:image\/webp;base64,([^"]+)"/)
if (!compactLogo) throw Error('Ikon kabinet tidak tersedia.')
writeFileSync('dist/assets/latar.webp', Buffer.from(compactLogo[1], 'base64'))
writeFileSync(
  'dist/index.html',
  renderFallback(readFileSync('index.html', 'utf8'), { events: published, programs: directory }),
)
const checks = checkPublic()
console.log(
  'Pemeriksaan pola teks lulus untuk',
  checks.source,
  'berkas sumber dan',
  checks.build,
  'berkas hasil build.',
)
