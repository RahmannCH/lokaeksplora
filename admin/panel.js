import { range } from '/rules.js'
const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

const get = (id) => document.getElementById(id)
const labels = { inbox: 'Kotak masuk', schedule: 'Kalender', news: 'Kabar', history: 'Riwayat' }
const roles = {
  pusat: 'Pengurus pusat',
  redaksi: 'Redaksi',
  unit: 'Departemen',
  kalender: 'Pengelola kalender',
  rekrutmen: 'Tim rekrutmen',
}
const stamp = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Makassar',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})
let current,
  data,
  filter = '',
  busy = false,
  expiry
function message(s) {
  get('notice').textContent = s
}
function login() {
  clearTimeout(expiry)
  data = null
  current = null
  filter = ''
  get('board').hidden = get('content').hidden = true
  get('content').replaceChildren()
  get('tabs').replaceChildren()
  get('credentials').reset()
  get('login').hidden = false
  get('credentials').elements.key.focus()
}
async function api(route, method = 'GET', payload) {
  const r = await fetch('/api/admin/' + route, {
    method,
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', 'X-Loka-Local': '1' },
    body: JSON.stringify(payload),
  })
  const result = await r.json()
  if (r.status === 401) login()
  if (!r.ok) throw Error(result.error || 'Perubahan gagal. Muat ulang.')
  return result
}
async function run(fn) {
  if (busy) return
  busy = true
  get('content').setAttribute('aria-busy', 'true')
  message('Memproses…')
  try {
    await fn()
  } catch (e) {
    message(e instanceof TypeError ? 'Server lokal tidak terhubung. Coba lagi.' : e.message)
  } finally {
    busy = false
    get('content').removeAttribute('aria-busy')
  }
}
async function refresh(notice = '') {
  data = await api('overview')
  clearTimeout(expiry)
  expiry = setTimeout(
    () => {
      login()
      message('Sesi berakhir. Masuk kembali.')
    },
    Math.max(0, data.expires - Date.now()),
  )
  get('board').hidden = get('content').hidden = false
  get('login').hidden = true
  get('role').textContent = roles[data.role] + (data.unit ? ' · ' + data.unit : '')
  current = current || data.permissions[0]
  render()
  message(notice)
}
function control(r, state, label) {
  return (
    '<button class="btn alt" data-state="' +
    esc(state) +
    '" data-id="' +
    esc(r.id) +
    '" data-revision="' +
    r.revision +
    '">' +
    esc(label) +
    '</button>'
  )
}
function entry(meta, title, body, actions = '') {
  return (
    '<article class="entry"><div><small>' +
    esc(meta) +
    '</small><h3>' +
    esc(title) +
    '</h3><p>' +
    esc(body) +
    '</p></div><div class="actions">' +
    actions +
    '</div></article>'
  )
}
function item(r) {
  if (current === 'inbox') {
    const advance =
      r.state === 'baru'
        ? control(r, 'diproses', 'Mulai proses')
        : r.state === 'diproses'
          ? control(r, 'selesai', 'Tandai selesai')
          : ''
    return entry(
      r.kind.toUpperCase() + ' · ' + r.unit + ' · ' + r.state + ' · ' + r.id.slice(0, 8),
      r.nickname || 'Anonim',
      r.message,
      advance,
    )
  }
  if (current === 'schedule') {
    const opts = r.state === 'Rencana' ? control(r, 'Ditunda', 'Tunda') : control(r, 'Rencana', 'Pulihkan')
    const cancel = r.state !== 'Batal' ? control(r, 'Batal', 'Batalkan') : ''
    return entry(
      range(r) + ' · ' + r.state,
      r.name,
      r.notes.join('\n') || (r.option ? 'Opsi tanggal, belum diputuskan.' : 'Jam dan lokasi menyusul.'),
      opts + cancel,
    )
  }
  if (current === 'news') {
    const approve =
      r.state === 'draf'
        ? control(r, 'tayang', 'Tayangkan')
        : r.state === 'tayang'
          ? control(r, 'arsip', 'Arsipkan')
          : ''
    return entry(r.state, r.title, r.body, data.permissions.includes('moderate') ? approve : '')
  }
  return entry(
    stamp.format(new Date(r.occurred)) + ' WITA',
    labels[r.resource] + ' · ' + r.action,
    roles[r.actor] || 'Pengunjung',
  )
}
function render() {
  get('tabs').innerHTML = Object.entries(labels)
    .filter(([key]) => data.permissions.includes(key))
    .map(
      ([key, label]) =>
        '<button data-tab="' +
        key +
        '" ' +
        (key === current ? 'aria-current="page"' : '') +
        '>' +
        label +
        '</button>',
    )
    .join('')
  const compose =
    current === 'news'
      ? '<details><summary>Buat draf kabar</summary><form id="compose"><label>Judul<input name="title" minlength="5" maxlength="100" required></label><label>Isi kabar uji<textarea name="body" minlength="20" maxlength="2000" required></textarea></label><p>Gunakan teks contoh tanpa kontak atau data pribadi.</p><button class="btn">Simpan draf</button></form></details>'
      : ''
  const choices =
    current === 'inbox'
      ? ['baru', 'diproses', 'selesai']
      : current === 'schedule'
        ? ['Rencana', 'Ditunda', 'Batal']
        : current === 'news'
          ? ['draf', 'tayang', 'arsip']
          : []
  const select = choices.length
    ? '<label class="filter">Status<select id="state"><option value="">Semua status</option>' +
      choices
        .map((s) => '<option ' + (s === filter ? 'selected' : '') + '>' + esc(s) + '</option>')
        .join('') +
      '</select></label>'
    : ''
  const rows = data[current].filter((r) => !filter || r.state === filter)
  get('content').innerHTML =
    '<h2>' +
    labels[current] +
    ' (' +
    rows.length +
    ')</h2>' +
    compose +
    select +
    (rows.map(item).join('') ||
      '<p>' +
        (filter
          ? 'Tidak ada hasil. Pilih semua status.'
          : current === 'inbox'
            ? 'Belum ada kiriman untuk peran ini. Gunakan formulir contoh di portal.'
            : current === 'news'
              ? 'Belum ada kabar. Buat draf untuk ditinjau.'
              : 'Perubahan status akan tercatat di sini.') +
        '</p>')
}
get('credentials').onsubmit = (e) => {
  e.preventDefault()
  run(async () => {
    await api('login', 'POST', { key: e.target.elements.key.value.trim() })
    e.target.reset()
    await refresh()
    get('tabs').firstElementChild.focus()
  })
}
get('reload').onclick = () => run(() => refresh('Data diperbarui.'))
get('logout').onclick = () =>
  run(async () => {
    try {
      await api('logout', 'POST', {})
    } finally {
      login()
      message('Panel ditutup.')
    }
  })
get('tabs').onclick = (e) => {
  if (busy || !e.target.dataset.tab) return
  current = e.target.dataset.tab
  filter = ''
  render()
  message('')
  document.querySelector('[aria-current]').focus()
}
get('content').onchange = (e) => {
  if (e.target.id === 'state' && !busy) {
    filter = e.target.value
    render()
    get('state').focus()
  }
}
get('content').onsubmit = (e) => {
  e.preventDefault()
  run(async () => {
    await api('news', 'POST', Object.fromEntries(new FormData(e.target)))
    filter = ''
    await refresh('Draf tersimpan. Menunggu pengurus pusat.')
  })
}
get('content').onclick = (e) => {
  const b = e.target.closest('button[data-state]')
  if (!b || busy) return
  const { id, state, revision } = b.dataset
  if (
    ['Batal', 'tayang', 'arsip'].includes(state) &&
    !confirm('Ubah status menjadi ' + state + ' di server lokal?')
  )
    return
  run(async () => {
    await api(current, 'PATCH', {
      id: current === 'inbox' ? id : Number(id),
      state,
      revision: Number(revision),
    })
    await refresh('Status diubah menjadi ' + state + '.')
    const next = Array.from(document.querySelectorAll('[data-id]')).find((el) => el.dataset.id === id)
    ;(next || get('state') || get('reload')).focus()
  })
}
window.addEventListener('pagehide', login)
login()
