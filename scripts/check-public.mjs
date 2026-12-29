import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
const deny = [
  /chat\.whatsapp\.com|wa\.me\/|drive\.google\.com\/|docs\.google\.com\//i,
  /\b25\d{11}\b/,
  /(?<!\d)(?:\+62|62|0)8[\d\s-]{8,14}\d(?!\d)/,
]
const identity = /kabinet[-_ ]?rahman\s?25/i
const allowedEmails = new Set(['lokaeksplora@gmail.com'])
let files = 0
function scan(dir, build = false) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (
      ['.git', 'node_modules', 'test-results', '__pycache__'].includes(entry.name) ||
      (!build && entry.name === 'dist')
    )
      continue
    const path = join(dir, entry.name)
    if (entry.isDirectory()) scan(path, build)
    else if (/\.(html|js|mjs|py|css|json|md|svg|txt|sql)$/i.test(path) && !entry.name.includes('LICENSE')) {
      const content = readFileSync(path, 'utf8')
      files++
      if (deny.some((re) => re.test(content))) throw Error('Pola sensitif pada ' + path)
      if ((build || !/docs[\\/].*audit_v2/.test(path)) && identity.test(content))
        throw Error('Identitas aktif lama pada ' + path)
      if ((content.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g) || []).some((v) => !allowedEmails.has(v)))
        throw Error('Pola email nonorganisasi pada ' + path)
    }
  }
}
scan('.')
scan('dist', true)
for (const name of ['lib', 'admin', 'api', 'supabase', 'node_modules', 'tests', 'test-results', '.env']) {
  if (existsSync(join('dist', name))) throw Error('Berkas nonpublik di build: ' + name)
}
console.log(
  'Pemeriksaan pola publik: ' +
    files +
    ' file teks; arsip lisensi dan riwayat Git bukan bagian dari pemeriksaan.',
)
