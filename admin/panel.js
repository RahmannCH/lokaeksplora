import { iso, range, timeZone, validDate } from '/rules.js'
import { icons } from '/icons.js'

const get = (id) => document.getElementById(id)
const labels = { inbox: 'Kotak masuk', schedule: 'Kalender', news: 'Kabar', history: 'Riwayat' }
const roles = {
  pusat: 'Pengurus pusat',
  redaksi: 'Redaksi',
  unit: 'Departemen',
  kalender: 'Pengelola kalender',
  rekrutmen: 'Tim rekrutmen',
  tamu: 'Pengunjung',
}
const instructions = {
  inbox: 'Status selesai berarti kiriman sudah ditangani. Hasil seleksi OPREC diputuskan terpisah.',
  schedule: 'Di portal, agenda yang ditunda tetap menampilkan tanggal awal. Agenda yang dibatalkan disembunyikan.',
  news: 'Redaksi dan pengurus pusat dapat menulis draf. Hanya pengurus pusat yang dapat menayangkan atau mengarsipkan kabar.',
  history: 'Maksimal 100 perubahan terbaru, diurutkan menurut waktu WITA. Gunakan nomor entri untuk menelusuri perubahan.',
}
const searchLabels = {
  inbox: 'Cari pesan, unit, atau nomor kiriman',
  schedule: 'Cari agenda atau tanggal',
  news: 'Cari judul atau isi kabar',
  history: 'Cari bagian, peran, atau nomor entri',
}
const states = {
  inbox: ['baru', 'diproses', 'selesai'],
  schedule: ['Rencana', 'Ditunda', 'Batal'],
  news: ['draf', 'tayang', 'arsip'],
  history: [],
}
const actions = {
  diproses: 'Mulai proses',
  selesai: 'Tandai selesai',
  Ditunda: 'Tunda',
  Rencana: 'Pulihkan',
  Batal: 'Batalkan',
  tayang: 'Tayangkan',
  arsip: 'Arsipkan',
}
const stamp = new Intl.DateTimeFormat('id-ID', {
  timeZone,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
const wita = (date) => stamp.format(new Date(date)) + ' WITA'
const sessionTime = new Intl.DateTimeFormat('id-ID', {
  timeZone,
  hour: '2-digit',
  minute: '2-digit',
})
const role = (key, unit) => [roles[key], unit].filter(Boolean).join(' · ')
let channel
try {
  channel = new BroadcastChannel('loka-admin')
} catch {
  // Jika kanal antartab diblokir, server tetap memeriksa sesi pada tiap permintaan.
}
let current, data, session, pending, warningTimer, expiryTimer
let needsRefresh = false

function theme(mode) {
  document.documentElement.dataset.mode = mode === 'dark' ? 'dark' : 'light'
  const button = get('theme')
  button.title = mode === 'dark' ? 'Tema terang' : 'Tema gelap'
  button.setAttribute('aria-label', button.title)
  button.innerHTML = '<svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true">' +
    icons[mode === 'dark' ? 'sun' : 'moon'] + '</svg>'
  get('theme').hidden = false
}
const systemMode = () => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
let savedMode
try {
  savedMode = localStorage.getItem('loka-theme')
} catch {}
theme(['light', 'dark'].includes(savedMode) ? savedMode : systemMode())
get('theme').onclick = () => {
  const mode = document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark'
  theme(mode)
  try {
    localStorage.setItem('loka-theme', mode)
  } catch {
    // Pilihan tetap berlaku di halaman ini jika penyimpanan browser diblokir.
  }
}
window.addEventListener('storage', (event) => {
  if (event.key === 'loka-theme') theme(event.newValue || systemMode())
})

function message(text = '', isError = false) {
  get('notice').textContent = isError ? '' : text
  get('problem').textContent = isError ? text : ''
}
function busy(active) {
  get('content').setAttribute('aria-busy', String(active))
  get('notice').toggleAttribute('data-loading', active)
  for (const el of document.querySelectorAll('main :is(button, input, select, textarea)')) {
    el.disabled = active || (needsRefresh && el.matches('button[data-state], #compose button'))
  }
}
function lock(reason = '', isError = false, focus = true) {
  pending?.abort()
  clearTimeout(expiryTimer)
  clearTimeout(warningTimer)
  pending = data = current = session = null
  needsRefresh = false
  get('title').textContent = 'Masuk ke panel uji'
  get('board').hidden = get('content').hidden = get('tools').hidden = true
  for (const id of ['role', 'expiry', 'warning', 'tabs', 'results', 'sectionTitle', 'guide', 'count', 'state']) {
    get(id).replaceChildren()
  }
  get('credentials').reset()
  get('compose').reset()
  for (const el of document.querySelectorAll('main input, main textarea')) el.setCustomValidity('')
  get('composer').open = false
  get('query').value = ''
  get('login').hidden = false
  message(reason, isError)
  busy(false)
  if (focus) get('credentials').elements.key.focus()
}
const expired = () => lock('Sesi berakhir. Masuk kembali untuk melanjutkan.', true)
const changed = () => lock('Sesi berubah di tab lain. Masuk kembali untuk melanjutkan.', true)
if (channel) channel.onmessage = () => {
  if (session) changed()
}
window.addEventListener('pagehide', () => lock('', false, false))
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && session && session.expires <= Date.now()) expired()
})

function openPanel(actor) {
  session = actor
  const remaining = actor.expires - Date.now()
  if (!Number.isSafeInteger(actor.expires) || remaining <= 0) return expired()
  expiryTimer = setTimeout(expired, remaining)
  warningTimer = setTimeout(() => {
    get('warning').textContent = 'Sesi segera berakhir. Simpan draf sebelum waktu habis.'
  }, Math.max(0, remaining - 120000))
  get('login').hidden = true
  get('board').hidden = get('tools').hidden = false
  get('title').textContent = 'Panel uji pengurus'
  get('role').textContent = role(actor.role, actor.unit)
  get('expiry').textContent = 'Sesi hingga ' + sessionTime.format(actor.expires) + ' WITA'
}

class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
async function api(route, method = 'GET', payload) {
  const signal = pending.signal
  const headers = { 'Content-Type': 'application/json', 'X-Loka-Local': '1' }
  if (session) headers['X-Loka-Expires'] = String(session.expires)
  const r = await fetch('/api/admin/' + route, {
    method,
    cache: 'no-store',
    signal,
    headers,
    body: JSON.stringify(payload),
  })
  // Respons tanpa JSON tetap harus mengunci panel saat sesi ditolak.
  const result = await r.json().catch((error) => {
    if (r.status === 401) throw new ApiError(401, 'Sesi tidak tersedia. Masuk kembali.')
    throw error
  })
  signal.throwIfAborted()
  if (!r.ok) throw new ApiError(r.status, result?.error || 'Permintaan gagal. Coba lagi.')
  return result
}

async function run(label, task) {
  if (pending) return
  const previous = document.activeElement
  const operation = new AbortController()
  pending = operation
  const timer = setTimeout(() => operation.abort(), 15000)
  busy(true)
  message(label)
  let focus
  try {
    focus = await task()
  } catch (error) {
    if (pending !== operation) return
    if (error.status === 401) return lock(error.message, true)
    message(error instanceof ApiError ? error.message : 'Tidak bisa membaca jawaban server lokal. Coba lagi.', true)
    focus = get('problem')
  } finally {
    clearTimeout(timer)
    if (pending === operation) {
      pending = null
      busy(false)
      const next = focus || previous
      if (next?.isConnected && !next.disabled) next.focus()
    }
  }
}

async function refresh(notice, isError = false) {
  const result = await api('overview')
  if (result.expires !== session.expires || result.role !== session.role || result.unit !== session.unit) {
    changed()
    return
  }
  if (result.expires <= Date.now()) return expired()
  const sections = Object.keys(labels).filter((key) => result.permissions.includes(key))
  if (!sections.length || !sections.every((key) => Array.isArray(result[key]))) {
    lock('Hak akses panel tidak terbaca. Masuk kembali.', true)
    return
  }
  data = result
  needsRefresh = false
  if (!sections.includes('news')) {
    get('compose').reset()
    get('composer').open = false
  }
  if (!sections.includes(current)) {
    current = sections[0]
    get('query').value = ''
    get('state').value = ''
  }
  get('tabs').hidden = sections.length < 2
  get('tabs').replaceChildren(...(sections.length > 1 ? sections : []).map((key) => {
    const button = document.createElement('button')
    button.dataset.tab = key
    button.textContent = labels[key]
    button.setAttribute('aria-controls', 'content')
    return button
  }))
  get('content').hidden = false
  render()
  message(notice, isError)
}

function detail(row) {
  if (current === 'inbox') {
    return [
      [row.kind.toUpperCase(), row.unit, row.state, '#' + row.id.slice(0, 8), wita(row.created)],
      row.nickname || 'Anonim',
      row.message,
    ]
  }
  if (current === 'schedule') {
    const notes = [...row.notes]
    if (row.option) notes.unshift('Opsi tanggal, belum diputuskan.')
    if (row.state === 'Ditunda') notes.unshift('Tanggal awal. Jadwal baru menyusul.')
    return [[range(row), row.state, '#' + row.id], row.name, notes.join('\n')]
  }
  if (current === 'news') return [[row.state, '#' + row.id], row.title, row.body]
  return [[wita(row.occurred), '#' + row.record_id], labels[row.resource] + ' · ' + row.action, role(row.actor, row.unit)]
}

function textNode(tag, text) {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}
function entry(row, [meta, title, description]) {
  const article = document.createElement('article')
  article.className = 'entry'
  article.tabIndex = -1
  const copy = document.createElement('div')
  copy.append(textNode('small', meta.join(' · ')), textNode('h3', title))
  if (description) copy.append(textNode('p', description))
  article.append(copy)
  const controls = document.createElement('div')
  controls.className = 'actions'
  for (const state of row.transitions || []) {
    if (!Object.hasOwn(actions, state)) continue
    const action = textNode('button', actions[state])
    action.className = 'btn alt'
    action.disabled = needsRefresh
    action.setAttribute('aria-label', actions[state] + ' ' + title + ' #' + String(row.id).slice(0, 8))
    Object.assign(action.dataset, { id: row.id, state, revision: row.revision })
    controls.append(action)
  }
  if (controls.childElementCount) article.append(controls)
  if (row.id) article.dataset.record = row.id
  return article
}

// Tanggal di tengah rentang tidak selalu tertulis pada label agenda.
function searchDay(query) {
  if (validDate(query)) return query
  const match = query.match(/^(\d{1,2})\s+([a-z]+)(?:\s+(\d{4}))?$/)
  if (!match) return ''
  const [, day, month, year = '2027'] = match
  return iso([day, month[0].toUpperCase() + month.slice(1), year].join(' '))
}

function renderRows() {
  const query = get('query').value.trim().toLowerCase()
  const day = current === 'schedule' && searchDay(query)
  const state = get('state').value
  const rows = data[current]
  const matches = []
  for (const row of rows) {
    if (state && row.state !== state) continue
    const parts = detail(row)
    const match = day
      ? row.start <= day && day <= row.end
      : /^#[a-f0-9]+$/.test(query)
        ? parts[0].includes(query)
        : parts.flat().join(' ').toLowerCase().includes(query)
    if (match) matches.push(entry(row, parts))
  }
  get('clear').hidden = !(state || get('query').value)
  get('count').textContent = (state || query ? matches.length + ' dari ' : '') + rows.length + ' entri'
  if (!matches.length) {
    const empty = {
      inbox: 'Belum ada kiriman untuk peran ini. Kirim contoh lewat formulir di portal.',
      news: 'Belum ada kabar. Buat draf untuk ditinjau.',
      schedule: 'Belum ada agenda bertanggal di server lokal.',
      history: 'Belum ada perubahan. Riwayat akan muncul setelah kiriman atau perubahan pertama.',
    }
    matches.push(textNode('p', state || query ? 'Tidak ada hasil. Hapus filter atau ubah pencarian.' : empty[current]))
  }
  get('results').replaceChildren(...matches)
}

function render() {
  for (const button of get('tabs').children) {
    if (button.dataset.tab === current) button.setAttribute('aria-current', 'page')
    else button.removeAttribute('aria-current')
  }
  get('sectionTitle').textContent = labels[current]
  get('guide').textContent = instructions[current]
  get('searchLabel').textContent = searchLabels[current]
  get('query').placeholder = current === 'schedule' ? 'Misalnya 7 Januari' : ''
  get('composer').hidden = current !== 'news'
  get('byState').hidden = !states[current].length
  const filter = get('state').value
  const choices = new Set(states[current])
  for (const row of data[current]) if (row.state) choices.add(row.state)
  get('state').replaceChildren(new Option('Semua status', ''), ...Array.from(choices, (s) => new Option(s, s)))
  if (choices.has(filter)) get('state').value = filter
  renderRows()
}

function resetFilters() {
  get('state').value = ''
  get('query').value = ''
}
function draftExists() {
  return [...new FormData(get('compose')).values()].some((value) => value.trim())
}

get('credentials').onsubmit = (event) => {
  event.preventDefault()
  const input = event.target.elements.key
  const key = input.value.trim()
  if (!/^[a-f0-9]{48}$/.test(key)) {
    input.setCustomValidity('Salin 48 karakter kunci peran dari terminal lokal.')
    input.reportValidity()
    return
  }
  run('Memeriksa kunci peran…', async () => {
    get('credentials').reset()
    const actor = await api('login', 'POST', { key })
    channel?.postMessage('login')
    openPanel(actor)
    if (session) await refresh('')
    return get('tabs').firstElementChild || get('sectionTitle')
  })
}

get('reload').onclick = () => run('Memuat daftar…', () => refresh('Data diperbarui.'))
get('logout').onclick = () => {
  if (draftExists() && !confirm('Draf yang belum disimpan akan hilang. Keluar dari panel?')) return
  run('Menutup sesi…', async () => {
    try {
      await api('logout', 'POST', {})
      channel?.postMessage('logout')
      lock('Sesi sudah ditutup.')
    } catch {
      if (!session) return
      lock('Panel ditutup di tab ini. Server belum mengonfirmasi akhir sesi. Masuk lagi lalu pilih Keluar saat terhubung.', true)
    }
  })
}
get('tabs').onclick = (event) => {
  const next = event.target.dataset.tab
  if (pending || !next || next === current) return
  current = next
  resetFilters()
  render()
  if (!needsRefresh) message()
}
get('query').oninput = get('state').onchange = renderRows
get('clear').onclick = () => {
  resetFilters()
  renderRows()
  get('query').focus()
}

const duplicateMessage = 'Kabar dengan judul dan isi yang sama sudah ada. Salinan tidak dibuat.'
function matchingNews(draft) {
  const normalize = (text) => text.trim().replace(/\r\n?/g, '\n')
  const title = normalize(draft.title)
  const body = normalize(draft.body)
  const matches = data.news.filter((row) => normalize(row.title) === title && normalize(row.body) === body)
  return matches.find((row) => row.state !== 'arsip') || matches[0]
}

function showMatch(row) {
  resetFilters()
  get('query').value = '#' + row.id
  renderRows()
  const reason = row.state === 'arsip' ? 'Salinan tidak dibuat.' : duplicateMessage
  message(reason + ' Periksa kabar #' + row.id + ' (' + row.state + ').', row.state !== 'arsip')
  return get('results').firstElementChild
}

async function save(route, method, payload, success) {
  let saved = false
  let conflict = ''
  const creatingNews = route === 'news' && method === 'POST'
  try {
    try {
      await api(route, method, payload)
      saved = true
      if (creatingNews) {
        get('compose').reset()
        get('composer').open = false
        resetFilters()
      }
    } catch (error) {
      if (error.status !== 409) throw error
      conflict = creatingNews ? duplicateMessage : 'Data sudah berubah. Periksa status terbaru sebelum mencoba lagi.'
    }
    await refresh(conflict || success, Boolean(conflict))
    if (creatingNews && conflict && current === 'news') {
      const existing = matchingNews(payload)
      if (existing && existing.state !== 'arsip') return showMatch(existing)
    }
    if (conflict) return get('problem')
    const article = Array.from(get('results').children).find((item) => item.dataset.record === String(payload.id))
    return article || (route === 'news' ? document.querySelector('#composer summary') : get('state'))
  } catch (error) {
    if (!session || error.status === 401 || (!saved && !conflict && error.status < 500)) throw error
    needsRefresh = true
    const reason = saved ? 'Perubahan tersimpan.' : conflict || 'Status perubahan belum dapat dipastikan.'
    message(reason + ' Pilih Muat ulang untuk memeriksa data sebelum melanjutkan.', true)
    return get('problem')
  }
}

document.querySelector('main').oninput = (event) => event.target.setCustomValidity?.('')
get('compose').onsubmit = (event) => {
  event.preventDefault()
  if (pending || needsRefresh || current !== 'news') return
  const fields = event.target.elements
  for (const name of ['title', 'body']) {
    const input = fields.namedItem(name)
    if (Array.from(input.value.trim()).length < input.minLength) {
      input.setCustomValidity('Isi minimal ' + input.minLength + ' karakter setelah spasi di awal dan akhir dihapus.')
      input.reportValidity()
      return
    }
  }
  const draft = Object.fromEntries(new FormData(event.target))
  const existing = matchingNews(draft)
  if (existing && (existing.state !== 'arsip' ||
    !confirm('Kabar yang sama sudah diarsipkan di #' + existing.id + '. Simpan lagi sebagai draf baru?'))) {
    showMatch(existing).focus()
    return
  }
  run('Menyimpan draf…', () => save('news', 'POST', draft, 'Draf tersimpan. Menunggu tinjauan pengurus pusat.'))
}
get('results').onclick = (event) => {
  const button = event.target.closest('button[data-state]')
  if (!button || pending || needsRefresh) return
  const { id, state, revision } = button.dataset
  if (['Batal', 'tayang', 'arsip'].includes(state)) {
    const title = button.closest('article').querySelector('h3').textContent
    if (!confirm(actions[state] + ' “' + title + '” di portal lokal?')) return
  }
  const patch = { id: current === 'inbox' ? id : Number(id), state, revision: Number(revision) }
  run('Mengubah status…', () => save(current, 'PATCH', patch, 'Status diubah menjadi ' + state + '.'))
}
get('startup').remove()
lock('', false, false)
