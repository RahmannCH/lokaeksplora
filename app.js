import {
  $,
  btn,
  ib,
  link,
  icon,
  star,
  note,
  empty,
  line,
  modal,
  backInDialog,
  dialog,
  toast,
  opt,
  download,
  fold,
  title,
  esc,
  search,
} from './base.js'
import {
  months,
  searchDay,
  dateStr,
  range,
  wita,
  phase,
  upcoming,
  pad,
  ics,
  icsCalendar,
  canExport,
  validDate,
  publicText,
  publicSchedule,
  programSchedule,
  dateFilter,
  conflicts,
} from './rules.js'
import {
  readSaved,
  calendarMonth,
  calendarSummary,
  datesInMonth,
  nextDay,
  programMatch,
  containsWords,
  eventTerms,
  routeParts,
} from './portal-state.js'
import { events as rawEvents } from './events.js'
import { departments as deps } from './departments.js'
import { programs } from './programs.js'
import { workspace, local, sendExample, readPortal } from './work.js'
let catalog = local ? await readPortal() : null
const posts = () => catalog?.news || []
let events = publicSchedule(catalog?.events ?? rawEvents)
const programIndex = () => programs.map((p) => ({ ...p, status: programSchedule(p, events) }))
let progs = programIndex()
const icons = ['handshake', 'users', 'trophy', 'hand-heart', 'megaphone', 'party-popper', 'code-xml']
const units = [...new Set(progs.map((p) => p.unit))]
const faq = [
  [
    'Bagaimana cara bergabung dengan Loka Eksplora?',
    'Buka Info OPREC untuk melihat tahapan rekrutmen yang tersedia. Formulir di sini hanya untuk simulasi. Ikuti pengumuman di @lokaeksplora untuk pendaftaran resmi.',
  ],
  [
    'Apa bedanya tanggal rencana dan opsi?',
    'Tanggal rencana sudah memiliki tanggal dalam kalender perencanaan, tetapi bukan jaminan agenda resmi. Opsi adalah alternatif untuk satu kegiatan. Tunggu pengumuman resmi sebelum membuat komitmen.',
  ],
  [
    'Bagaimana mencari kegiatan sesuai minat?',
    'Buka Program dan cari kata seperti teknologi, lomba, tari, atau donasi. Gunakan filter departemen dan status jadwal untuk mempersempit hasil.',
  ],
  [
    'Dapatkah saya mengirim aspirasi secara anonim?',
    local
      ? 'Nama samaran boleh kosong. Contoh yang dikirim tersimpan sementara di server lokal.'
      : 'Kolom nama bisa dikosongkan saat simulasi. Pesan tidak dikirim atau disimpan. Kebijakan penerimaan aspirasi resmi masih menunggu keputusan.',
  ],
  [
    'Di mana kontak dan alamat sekretariat?',
    'Hubungi Instagram @lokaeksplora atau email lokaeksplora@gmail.com. Alamat dan jam layanan sekretariat akan diumumkan setelah dikonfirmasi.',
  ],
  [
    'Dari mana informasi di portal ini?',
    'Kalender dan direktori memakai salinan rencana 2027 per 30 Desember 2026. Daftar ini mencakup kegiatan dan tanggung jawab pengurus. Perubahan di dokumen sumber tidak langsung muncul di portal.',
  ],
]
const brand =
  '<a class="brand" href="#beranda"><img width="44" height="44" src="assets/logo.png" alt=""><span>HIMAKOM<small>FMIPA ULM</small></span></a>'
const contacts =
  '<div class="contacts"><a href="https://www.instagram.com/lokaeksplora/" target="_blank" rel="noopener noreferrer">' +
  icon('external-link', 18) +
  '<span>@lokaeksplora</span></a><a href="mailto:lokaeksplora@gmail.com">' +
  icon('mail', 18) +
  '<span>lokaeksplora@gmail.com</span></a></div>'
const navs = [
  ['beranda', 'Beranda'],
  ['agenda', 'Agenda'],
  ['program', 'Program'],
  ['organisasi', 'Organisasi'],
  ['kabar', 'Kabar'],
  ['bantuan', 'Bantuan'],
]
const aliases = {
  oprec: 'agenda',
  transparansi: 'kabar',
  tentang: 'organisasi',
  struktur: 'organisasi',
  divisi: 'organisasi',
  'proker-dept': 'program',
  statistik: 'program',
  faq: 'bantuan',
  aspirasi: 'bantuan',
  arsip: 'kabar',
  galeri: 'kabar',
  'proker-pmb': 'program',
}
let orgfilter = ''
let page = '',
  sub = '',
  month = 1,
  day = '',
  filter = 'all',
  saved = [],
  category = '',
  term = '',
  status = '',
  onlySaved = false,
  homePicked = false
try {
  saved = readSaved(localStorage.getItem('lokaFav'), progs)
} catch {}
let cursor = ''
function header() {
  const dark = document.documentElement.dataset.mode === 'dark'
  $('#header').innerHTML =
    '<div class="wrap nav bar">' +
    brand +
    '<nav class="navlinks" id="nav" aria-label="Menu utama">' +
    navs
      .map(([k, n]) => '<a href="#' + k + '" ' + (page === k ? 'aria-current="page"' : '') + '>' + n + '</a>')
      .join('') +
    '<a href="#oprec" class="smallnav">Info OPREC</a></nav><div class="navtools">' +
    ib('search', 'Pencarian', 'search') +
    ib('theme', dark ? 'Tema terang' : 'Tema gelap', dark ? 'sun' : 'moon') +
    link('oprec', 'Info OPREC', 'calendar-days', 'btn') +
    ib('menu', 'Menu', 'menu') +
    '</div></div>'
  $('[data-act=menu]').setAttribute('aria-controls', 'nav')
  $('[data-act=menu]').setAttribute('aria-expanded', 'false')
  $('[data-act=search]').setAttribute('aria-keyshortcuts', 'Control+k Meta+k')
}
$('#footer').innerHTML =
  '<div class="wrap"><div class="bar">' +
  brand +
  '<div class="actions">' +
  link('organisasi', 'Tentang kabinet') +
  link('galeri', 'Galeri') +
  link('arsip', 'Arsip') +
  link('aspirasi', 'Aspirasi') +
  link('oprec', 'Info OPREC') +
  '</div></div>' +
  contacts +
  '<p>Pratinjau Loka Eksplora 2027 · HIMAKOM FMIPA Universitas Lambung Mangkurat. Data perencanaan dapat berubah.</p></div>'
function closeMenu() {
  document.body.classList.remove('menu')
  const b = $('[data-act=menu]')
  if (b) {
    b.innerHTML = icon('menu')
    b.setAttribute('aria-expanded', 'false')
  }
}
const badge = (s, c = '') => '<span class="badge ' + c + '">' + esc(s) + '</span>'
const displayState = (e) => {
  if (e.status === 'Ditunda') return 'Ditunda'
  if (e.option) return 'Opsi tanggal'
  const period = phase(e)
  return e.status === 'Rencana' && period !== 'Lewat' ? 'Rencana' : period
}
const eventRow = (e) =>
  '<button class="event" data-act="event:' +
  e.id +
  '" style="--event:' +
  e.color +
  '"><span class="datebox"><strong>' +
  e.start.slice(-2) +
  '</strong><span>' +
  months[+e.start.slice(5, 7) - 1].slice(0, 3) +
  '</span></span><span class="body"><b>' +
  esc(e.name) +
  '</b><span class="meta"><span>' +
  icon('calendar-days', 16) +
  range(e) +
  '</span><span>' +
  icon(e.room === 'Daring' ? 'globe' : 'map-pin', 16) +
  esc(e.room && e.room !== 'Belum ditentukan' ? e.room : 'Lokasi menyusul') +
  '</span></span></span><span class="badge' +
  (e.status === 'Ditunda' ? ' event-state' : '') +
  '"><i class="dot"></i>' +
  displayState(e) +
  '</span>' +
  icon('chevron-right', 19) +
  '</button>'
const eventList = (arr) =>
  arr.length ? arr.map(eventRow).join('') : empty('Belum ada agenda', 'Coba tanggal atau bulan lain.')
function mini() {
  const start = (new Date(Date.UTC(2027, month - 1, 1)).getUTCDay() + 6) % 7,
    max = new Date(Date.UTC(2027, month, 0)).getUTCDate()
  const now = wita()
  const prefix = '2027-' + pad(month) + '-'
  const tabDate = [cursor, day, now, prefix + '01'].find((d) => d.startsWith(prefix) && validDate(d))
  let days = '<span aria-hidden="true"></span>'.repeat(start),
    legend = new Map()
  for (let i = 1; i <= max; i++) {
    const date = '2027-' + pad(month) + '-' + pad(i),
      hits = events.filter((e) => dateFilter(e, filter) && e.start <= date && e.end >= date),
      e = hits.find((item) => item.status !== 'Ditunda') || hits[0]
    const style = e ? ' style="--event:' + e.color + '"' : ''
    for (const hit of hits) legend.set(hit.id, hit)
    days +=
      '<button type="button" class="day ' +
      (e
        ? 'has ' +
          (e.status === 'Ditunda' ? 'postponed ' : '') +
          (e.start === date ? 'begin ' : '') +
          (e.end === date ? 'finish ' : '')
        : '') +
      (date === day ? ' picked' : '') +
      '" tabindex="' +
      (tabDate === date ? '0' : '-1') +
      '"' +
      (date === now ? ' aria-current="date"' : '') +
      ' data-act="day:' +
      date +
      '" aria-pressed="' +
      (date === day) +
      '" aria-label="' +
      esc(
        i +
          ' ' +
          months[month - 1] +
          ' 2027 ' +
          hits
            .map((t) => t.name + (t.status === 'Ditunda' ? ' (Ditunda)' : t.option ? ' (Opsi)' : ''))
            .join(', '),
      ) +
      '"' +
      style +
      '>' +
      i +
      (hits.length > 1 ? '<sup aria-hidden="true">+' + (hits.length - 1) + '</sup>' : '') +
      '</button>'
  }
  return (
    '<div class="calendar" id="calendar"><div class="bar"><h3 id="monthTitle" aria-live="polite">' +
    months[month - 1] +
    ' 2027</h3><div class="row">' +
    monthButton(-1) +
    monthButton(1) +
    '</div></div><p id="calendarHelp" class="sr-only">Gunakan tombol panah untuk berpindah hari, Page Up atau Page Down untuk berpindah bulan dan Enter untuk memilih tanggal.</p>' +
    '<div class="calgrid" role="group" aria-labelledby="monthTitle" aria-describedby="calendarHelp">' +
    ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
      .map((v) => '<span class="weekday">' + v + '</span>')
      .join('') +
    days +
    '</div><div class="legend">' +
    ([...legend.values()]
      .map(
        (e) =>
          '<button class="legend-item" data-act="legend:' +
          e.id +
          '"><i class="dot" style="--event:' +
          e.color +
          '"></i>' +
          esc(e.name) +
          (e.status === 'Ditunda' ? ' (Ditunda)' : '') +
          '</button>',
      )
      .join('') ||
      (filter === 'all' ? 'Belum ada agenda pada bulan ini.' : 'Tidak ada agenda sesuai filter.')) +
    '</div></div>'
  )
}
function monthButton(step) {
  const back = step < 0
  return (
    '<button type="button" class="ib" data-act="month:' +
    step +
    '" aria-label="' +
    (back ? 'Bulan sebelumnya' : 'Bulan berikutnya') +
    '"' +
    (month + step < 1 || month + step > 12 ? ' disabled' : '') +
    '>' +
    icon(back ? 'chevron-left' : 'chevron-right') +
    '</button>'
  )
}
function alternatives() {
  const dates = events.filter((e) => e.pid === 2 && e.option)
  if (!dates.length) return ''
  return (
    '<section class="alternatives"><div><h2>Opsi MUKER</h2><p>Satu musyawarah kerja. Forum akan memilih tanggal pelaksanaan.</p></div><div class="options">' +
    dates
      .map(
        (e) =>
          '<button data-act="event:' +
          e.id +
          '"><span>' +
          esc(e.name.replace('MUKER · ', '')) +
          (e.status === 'Ditunda' ? ' · Ditunda' : '') +
          '</span><strong>' +
          range(e) +
          '</strong></button>',
      )
      .join('') +
    '</div></section>'
  )
}
function agenda(home = false) {
  const arr = home && !homePicked ? upcoming(events).slice(0, 3) : datesInMonth(events, month, filter, day)
  const label =
    home && !homePicked
      ? 'Agenda terdekat'
      : day
        ? Number(day.slice(8)) + ' ' + months[month - 1]
        : months[month - 1] + ' 2027'
  return (
    '<div class="split"><div><div class="bar sectiontop"><h2 id="scheduleLabel" tabindex="-1">' +
    star +
    label +
    '</h2>' +
    (home ? link('agenda', 'Lihat semua', '', 'txt') : btn('allmonth', 'Semua bulan', 'list', 'txt')) +
    '</div>' +
    (!home
      ? '<div class="filters"><label class="control">Bulan<select id="bulan" aria-label="Pilih bulan">' +
        opt(
          months.map((m, i) => [i + 1, m]),
          month,
        ) +
        '</select></label><label class="control">Status tanggal<select id="certainty" aria-label="Status tanggal">' +
        opt(
          [
            ['all', 'Semua'],
            ['pasti', 'Terjadwal'],
            ['pilihan', 'Opsi'],
            ['ditunda', 'Ditunda'],
          ],
          filter,
        ) +
        '</select></label></div>'
      : '') +
    '<div class="agenda-tools">' +
    btn('calendar', 'Pilih tanggal', 'calendar-days', 'txt mobile-calendar') +
    (day || (homePicked && home)
      ? btn('resetday', day ? 'Hapus filter tanggal' : 'Kembali ke agenda terdekat', 'x', 'txt')
      : '') +
    '</div>' +
    '<div class="event-list" aria-live="polite">' +
    (arr.length
      ? eventList(arr)
      : empty(
          home && !homePicked ? 'Belum ada agenda berikutnya' : 'Tidak ada agenda yang cocok',
          home && !homePicked
            ? 'Lihat semua kegiatan 2027 di Agenda.'
            : 'Pilih bulan lain atau ubah filter tanggal.',
        ) +
        (home
          ? link('agenda', 'Buka agenda 2027')
          : btn('allmonth', 'Lihat kalender setahun', 'list', 'txt'))) +
    '</div>' +
    (home
      ? '<p class="mini space">Pratinjau kalender 2027 · Waktu Indonesia Tengah (WITA)</p>'
      : '<div class="space">' +
        note('Jam, tautan kegiatan daring, dan lokasi yang belum tercantum akan diumumkan oleh pengurus.') +
        '</div>') +
    '</div><aside class="sticky" aria-label="Kalender bulanan">' +
    mini() +
    '</aside></div>'
  )
}
function home() {
  return (
    '<section class="hero">' +
    $('#panorama').innerHTML +
    '<div class="wrap"><div><div class="eyebrow">' +
    star +
    'Kabinet HIMAKOM 2027</div><h1>Loka <span>Eksplora</span></h1><p>Himpunan Mahasiswa Ilmu Komputer<br>FMIPA Universitas Lambung Mangkurat</p><div class="actions">' +
    link('agenda', 'Lihat agenda', 'calendar-days', 'btn primary') +
    link('organisasi', 'Kenali kabinet', 'compass', 'btn alt') +
    '</div></div></div></section><section class="wrap section" id="schedule">' +
    agenda(true) +
    '</section><section class="sub"><div class="wrap section pathways"><div><h2>Program per departemen</h2><p>Pilih bidang yang kamu minati untuk melihat program dan jadwalnya.</p>' +
    link('program', 'Lihat ' + progs.length + ' program dan tanggung jawab', 'list', 'txt') +
    '</div><div>' +
    deps
      .map(
        (d) =>
          '<button class="path-link" data-act="unitlink:' +
          d.key +
          '"><strong>' +
          d.key +
          '</strong><span>' +
          esc(d.name) +
          '</span><small>' +
          progs.filter((p) => p.unit === d.key).length +
          ' program</small>' +
          icon('chevron-right', 18) +
          '</button>',
      )
      .join('') +
    '</div></div></section><section class="wrap section bar homefoot"><div><h2>Punya masukan?</h2><p>Sampaikan lewat kontak resmi HIMAKOM. Formulir di portal masih dalam tahap uji coba.</p></div>' +
    link('bantuan', 'Kontak dan bantuan', 'messages-square', 'btn alt') +
    '</section>'
  )
}
function progCard(p) {
  const starred = saved.includes(p.id)
  const rows = events.filter((e) => e.pid === p.id && e.status !== 'Ditunda')
  const next = upcoming(rows)[0]
  const label = next ? range(next) : p.status === 'Sudah terjadwal' ? 'Tanggal telah lewat' : p.status
  return (
    '<div class="program-row"><button class="program-open" data-act="prog:' +
    p.id +
    '"><span class="owner">' +
    esc(p.unit) +
    '</span><span><strong>' +
    esc(p.name) +
    '</strong><small>' +
    esc(p.desc) +
    '</small></span><span class="timing">' +
    esc(label) +
    '</span></button><button class="ib pin" aria-label="' +
    (starred ? 'Hapus dari tersimpan, ' : 'Simpan, ') +
    esc(p.name) +
    '" aria-pressed="' +
    starred +
    '" data-act="pin:' +
    p.id +
    '">' +
    icon('bookmark') +
    '</button></div>'
  )
}
const matches = (p, q) => programMatch(p, q, deps, events)
function selectedPrograms() {
  return progs.filter(
    (p) =>
      matches(p, term) &&
      (!category || p.unit === category) &&
      (!status || p.status === status) &&
      (!onlySaved || saved.includes(p.id)),
  )
}
function selectedDates(rows) {
  return upcoming(events.filter((e) => rows.some((p) => p.id === e.pid)))
}
function progResults() {
  const a = selectedPrograms()
  const planned = onlySaved ? selectedDates(a) : []
  return (
    (onlySaved && planned.length
      ? fold(
          'Agenda berikutnya dari pilihanmu (' + planned.length + ')',
          eventList(planned) +
            btn(
              'exportSaved',
              'Unduh ' + planned.length + ' agenda pilihan (.ics)',
              'calendar-plus',
              'btn alt space',
            ) +
            '<p class="small space">Hanya agenda yang cocok dengan filter dan belum lewat. Opsi dan agenda yang ditunda tidak disertakan.</p>',
          true,
        )
      : '') +
    '<div class="bar sectiontop"><p class="small" role="status">' +
    a.length +
    ' dari ' +
    progs.length +
    ' entri</p>' +
    btn('clear', 'Atur ulang', 'rotate-ccw', 'txt') +
    '</div><div class="program-list">' +
    (a.map(progCard).join('') ||
      (onlySaved && !saved.length
        ? empty(
            'Belum ada program tersimpan',
            'Atur ulang filter, lalu pilih ikon penanda di samping program.',
          )
        : empty('Tidak ada program yang cocok', 'Gunakan kata lain atau atur ulang filter.'))) +
    '</div>'
  )
}
function directory() {
  return (
    title(
      'Direktori 2027',
      'Program kerja',
      'Pilih ikon penanda untuk menyimpan program dan melihat jadwalnya di browser ini.',
    ) +
    '<div class="filters">' +
    search('find', 'Cari program atau minat') +
    '<label class="control">Unit<select id="unit" aria-label="Unit">' +
    opt([['', 'Semua unit'], ...units], category) +
    '</select></label><label class="control">Status<select id="status" aria-label="Status">' +
    opt([['', 'Semua status'], ...new Set(progs.map((p) => p.status))], status) +
    '</select></label>' +
    btn('saved', 'Tersimpan (' + saved.length + ')', 'bookmark', 'chip ' + (onlySaved ? 'active' : '')) +
    '</div><div id="results">' +
    progResults() +
    '</div>'
  )
}
const leaders = [
  ['Ketua Umum', 'Memimpin, mengoordinasikan dan menjaga keselarasan arah kabinet.'],
  [
    'Sekretaris Umum',
    'Mengelola surat, arsip, sekretariat dan basis data anggota serta mendampingi sekretaris kegiatan.',
  ],
  ['Wakil Ketua', 'Membawahi Internal Connections and Resource Control (ICRC) dan Kalender HIMAKOM.'],
  [
    'Bendahara Umum',
    'Mengelola iuran, mencatat dan melaporkan keuangan serta mendampingi bendahara kegiatan.',
  ],
]
function organisation() {
  return (
    title('Kabinet 2027', 'Organisasi Loka Eksplora', 'Tiga landasan gerak HIMAKOM untuk periode 2027.') +
    '<section class="principles" aria-label="Landasan Gerak">' +
    [
      ['Koheren', 'Bersatu', 'Selaras dan kompak dalam mencapai tujuan organisasi.'],
      ['Kolaboratif', 'Bersama', 'Membuka ruang kerja sama internal dan eksternal.'],
      ['Progresif', 'Maju', 'Mengembangkan perbaikan dan pembaruan secara berkelanjutan.'],
    ]
      .map(([a, b, c]) => '<article><h2>' + a + '</h2><strong>' + b + '</strong><p>' + c + '</p></article>')
      .join('') +
    '</section>' +
    '<div class="stack">' +
    fold(
      'Visi dan misi kabinet',
      '<h3>Visi</h3><p>Mewujudkan organisasi yang inklusif, profesional, dan berasaskan kekeluargaan. Bergerak secara koheren, berkolaborasi secara internal hingga eksternal, serta menyediakan tempat progresif untuk anggotanya.</p><h3 class="space">Empat misi</h3><ol><li>Memfasilitasi ruang eksplorasi minat, bakat, dan potensi anggota secara optimal, guna memberikan dampak positif bagi lingkungan.</li><li>Meningkatkan efisiensi serta kualitas tata kelola organisasi yang transparan, akuntabel, dan profesional untuk mendukung kinerja yang optimal.</li><li>Membangun ekosistem organisasi yang solid dan selaras dengan menguatkan sinergi, dan kedekatan emosional guna menciptakan lingkungan kerja yang berasaskan kekeluargaan.</li><li>Mengoptimalkan ruang kolaborasi antar elemen internal sekaligus memperkuat jalinan kerja sama dengan instansi dan mitra eksternal guna mendukung keberlangsungan organisasi.</li></ol>',
    ) +
    '</div><section class="block"><h2>Dewan Pertimbangan Organisasi</h2><p>DPO mendampingi organisasi sesuai AD/ART HIMAKOM.</p></section><section class="block"><h2>Pengurus inti</h2><div class="orgchart">' +
    leaders
      .map(
        ([n, t], i) =>
          '<article class="card"><h3>' +
          n +
          '</h3><p>' +
          t +
          '</p>' +
          btn(
            'unitlink:' + (i ? n : 'Pengurus Inti'),
            i === 0 ? 'Program pengurus inti' : 'Tanggung jawab ' + n,
            'list',
            'txt',
          ) +
          '</article>',
      )
      .join('') +
    '</div></section><section class="block"><div class="bar orgbar"><h2>Tujuh departemen</h2><label class="control">Filter departemen<select id="orgfilter" aria-label="Filter departemen">' +
    opt([['', 'Semua departemen'], ...deps.map((d) => d.key)], orgfilter) +
    '</select></label></div><div class="department-list">' +
    deps
      .map(
        (d, i) =>
          '<button class="department" ' +
          (orgfilter && d.key !== orgfilter ? 'hidden' : '') +
          ' data-act="dep:' +
          i +
          '">' +
          icon(icons[i], 26) +
          '<strong>' +
          d.key +
          '</strong><span>' +
          esc(d.name) +
          '</span><small>' +
          progs.filter((p) => p.unit === d.key).length +
          ' program</small>' +
          icon('chevron-right') +
          '</button>',
      )
      .join('') +
    '</div></section>'
  )
}
function department(d) {
  const rows = progs.filter((p) => p.unit === d.key)
  const fields = [...new Set(rows.map((p) => p.field))]
  const links = fields
    .map(
      (field) =>
        '<section><h3>' +
        esc(field === 'Umum' ? 'Program' : 'Staf ' + field) +
        '</h3>' +
        rows
          .filter((p) => p.field === field)
          .map(
            (p) =>
              '<button class="listitem" data-act="prog:' +
              p.id +
              '"><span>' +
              esc(p.name) +
              '<small>' +
              esc(p.status) +
              '</small></span>' +
              icon('chevron-right') +
              '</button>',
          )
          .join('') +
        '</section>',
    )
    .join('')
  modal(
    d.key + ' · ' + d.name,
    '<div class="stack"><div>' +
      line('Jabatan', 'Kepala departemen') +
      line('Jabatan pendamping', 'Wakil / Sekretaris') +
      '</div>' +
      links +
      fold('Lingkup kegiatan', esc(d.roles)) +
      btn('unitlink:' + d.key, 'Buka direktori ' + d.key, 'list') +
      '</div>',
  )
}
function news() {
  let tabs = [
    ['kabar', 'Kabar'],
    ['galeri', 'Galeri'],
    ['arsip', 'Arsip'],
    ['transparansi', 'Transparansi'],
  ]
  let t = tabs.find(([k]) => k === sub)?.[1] || 'Kabar'
  return (
    title('Informasi HIMAKOM', t) +
    '<nav class="tabs" aria-label="Informasi HIMAKOM">' +
    tabs
      .map(
        ([k, s]) =>
          '<a href="#' +
          k +
          '"' +
          (s === t ? ' aria-current="page" class="chip active"' : ' class="chip"') +
          '>' +
          s +
          '</a>',
      )
      .join('') +
    '</nav>' +
    (t === 'Kabar'
      ? '<div class="grid">' +
        (posts()
          .map(
            (p, i) =>
              '<button class="card" data-act="news:' +
              i +
              '">' +
              badge('Simulasi lokal') +
              '<h2>' +
              esc(p.name) +
              '</h2><p>' +
              esc(p.desc.slice(0, 125)) +
              '</p></button>',
          )
          .join('') ||
          empty(
            'Belum ada kabar yang disahkan',
            'Berita kegiatan akan muncul setelah ditinjau oleh pengurus.',
          )) +
        '</div><div class="space">' +
        link('agenda', 'Buka rencana kegiatan', 'calendar-days', 'btn alt') +
        '</div>'
      : t === 'Galeri'
        ? '<div class="grid"><button class="card" data-act="gallery:0"><img class="gal" width="1211" height="1242" src="assets/latar.webp" alt="Monogram L-E dengan bintang empat arah"><h2>Identitas Loka Eksplora</h2><span class="small">Dua versi logo</span></button>' +
          empty(
            'Dokumentasi kegiatan belum tersedia',
            'Foto dan keterangan akan diperiksa sebelum ditampilkan.',
          ) +
          '</div>'
        : t === 'Transparansi'
          ? note('Laporan keuangan 2027 akan ditampilkan setelah diverifikasi oleh Bendahara Umum.') +
            ['Januari – Maret', 'April – Juni', 'Juli – September', 'Oktober – Desember']
              .map((m) => line(m, 'Belum terbit'))
              .join('')
          : [2027, 2026, 2025]
              .map((y) =>
                fold(
                  'Periode ' + y,
                  y === 2027
                    ? 'Loka Eksplora · Pratinjau kepengurusan 2027.'
                    : 'Nama kabinet dan salinan dokumen publik periode ini belum dikonfirmasi.',
                ),
              )
              .join(''))
  )
}
function help() {
  return (
    title('Layanan mahasiswa', 'Bantuan dan aspirasi') +
    '<div class="split"><div>' +
    faq.map(([q, a]) => fold(q, esc(a))).join('') +
    fold('Apa kepanjangan PDH dan KTA?', 'PDH: Pakaian Dinas Harian. KTA: Kartu Tanda Anggota.') +
    '</div><aside class="card"><h2>Ruang aspirasi</h2><p>' +
    (local
      ? 'Kirim contoh ke panel uji lokal. Semua data hilang saat server berhenti.'
      : 'Coba formulir dengan data contoh. Pesan tidak dikirim atau disimpan.') +
    '</p>' +
    link('aspirasi', 'Coba formulir', 'messages-square', 'btn') +
    '<h2 class="space">Kontak resmi</h2>' +
    contacts +
    '<p class="small">Alamat sekretariat menyusul.</p></aside></div>'
  )
}
function draw() {
  if (dialog.open) dialog.close()
  closeMenu()
  let { key, id, params } = routeParts(location.hash)
  if (key === 'main') key = 'beranda'
  if (key === 'simple-agenda') key = 'agenda'
  if (key === 'simple-directory') key = 'program'
  if (key === 'beranda' && page !== 'beranda') {
    homePicked = false
    day = ''
    filter = 'all'
    month = calendarMonth(events)
    cursor = ''
  }
  if (key === 'program' && !id) {
    const unit = params.get('unit')
    if (unit && units.includes(unit)) {
      category = unit
      term = status = ''
      onlySaved = false
    }
    if (!progs.some((p) => p.status === status)) status = ''
  }
  if (key === 'agenda' && !id) {
    const selected = params.get('tanggal')
    if (validDate(selected)) {
      month = Number(selected.slice(5, 7))
      day = cursor = selected
      filter = 'all'
    } else if (page !== 'agenda') {
      if (!homePicked || page !== 'beranda') month = calendarMonth(events)
      day = cursor = ''
      filter = 'all'
    }
    const m = Number(params.get('bulan'))
    if (!validDate(selected) && Number.isInteger(m) && m >= 1 && m <= 12) {
      month = m
      day = cursor = ''
      filter = 'all'
    }
    const state = params.get('status')
    if (['all', 'pasti', 'pilihan', 'ditunda'].includes(state)) filter = state
  }
  const linkedEvent = events.find((e) => e.id === +id)
  if (key === 'agenda' && id && linkedEvent) {
    month = +linkedEvent.start.slice(5, 7)
    day = cursor = ''
    filter = 'all'
  }
  page = Object.hasOwn(aliases, key) ? aliases[key] : key
  sub = id || key
  if (key === 'transparansi') page = 'kabar'
  document.body.classList.toggle('home', page === 'beranda')
  header()
  let content =
    page === 'beranda'
      ? home()
      : page === 'agenda'
        ? title('Kalender 2027', 'Agenda HIMAKOM', calendarSummary(events)) +
          '<section id="schedule">' +
          agenda() +
          '</section>' +
          alternatives()
        : page === 'program'
          ? directory()
          : page === 'organisasi'
            ? organisation()
            : page === 'kabar'
              ? news()
              : page === 'bantuan'
                ? help()
                : page === 'pengurus'
                  ? workspace(id)
                  : title(
                      'Loka Eksplora 2027',
                      'Halaman tidak tersedia',
                      'Periksa alamat halaman atau cari kegiatan dari beranda.',
                    ) + link('beranda', 'Ke beranda', 'house', 'btn')
  $('#main').innerHTML = page === 'beranda' ? content : '<div class="wrap section">' + content + '</div>'
  document.title =
    (page === 'beranda' ? 'Loka Eksplora 2027' : $('#main h1')?.textContent || 'Loka Eksplora') +
    ' | HIMAKOM FMIPA ULM'
  if ($('#find')) $('#find').value = term
  $('[data-act=saved]')?.setAttribute('aria-pressed', String(onlySaved))
  if (key === 'aspirasi') simulate('aspirasi')
  if (key === 'proker-pmb') program(30)
  if (page === 'program' && id) program(+id)
  if (page === 'agenda' && id) {
    if (linkedEvent) detail(linkedEvent.id)
    else
      modal(
        'Agenda tidak tersedia',
        note('Jadwal ini tidak tersedia untuk publik. Tutup untuk melihat kalender 2027.'),
      )
  }
  if (key === 'oprec') program(1)
  if (key === 'kabar' && id) {
    const n = posts().findIndex((r) => r.id === Number(id))
    if (n >= 0) article(n)
    else modal('Kabar tidak tersedia', note('Belum ada kabar resmi yang dapat ditampilkan.'))
  }
  window.scrollTo(0, 0)
  if (!dialog.open) $('#main').focus({ preventScroll: true })
}
function refreshCal(focusKey = document.activeElement?.dataset.act) {
  const section = $('#schedule')
  if (!section) return
  const old = section.contains(document.activeElement) ? document.activeElement : null
  section.innerHTML = agenda(page === 'beranda')
  if (old || focusKey?.startsWith('day:')) {
    let target = focusKey
      ? [...section.querySelectorAll('[data-act]')].find((b) => b.dataset.act === focusKey)
      : old?.id
        ? document.getElementById(old.id)
        : section.querySelector('a')
    if (target?.disabled) target = section.querySelector('.calendar .ib:enabled')
    if (!target && focusKey?.startsWith('day:')) target = section.querySelector('.day[tabindex="0"]')
    if (!target) target = $('#scheduleLabel')
    target.focus({ preventScroll: true })
    if (!dialog.open) target.scrollIntoView({ block: 'nearest' })
  }
}
function eventNotice(e) {
  if (e.status === 'Ditunda') return 'Ditunda · Tanggal awal'
  if (e.option) return 'Opsi · Belum ditetapkan'
  if (phase(e) === 'Lewat') return 'Tanggal telah lewat'
  return e.status === 'Rencana' ? 'Tanggal rencana' : e.status
}
function refreshDialogDates() {
  if (!dialog.open) return
  for (const button of dialog.querySelectorAll('[data-act^="event:"]')) {
    const row = events.find((e) => e.id === Number(button.dataset.act.slice(6)))
    if (!row) continue
    const badge = button.querySelector('.badge')
    if (badge) badge.lastChild.textContent = displayState(row)
    const subtitle = button.querySelector('small')
    if (subtitle) subtitle.textContent = range(row) + ' · ' + displayState(row)
  }
  const entry = $('#dialog [data-detail]')
  const item = events.find((e) => e.id === Number(entry?.dataset.detail))
  if (item) entry.querySelector('.badge').textContent = eventNotice(item)
}
function detail(id) {
  const e = events.find((t) => t.id === id)
  if (!e) return
  const overlap = conflicts(e, events)
  modal(
    e.name,
    '<div class="stack"><div class="actions" data-detail="' +
      e.id +
      '">' +
      badge(eventNotice(e), e.status === 'Terkonfirmasi' ? 'green' : 'warm') +
      '</div><p>' +
      esc(e.desc) +
      '</p><div>' +
      line('Tanggal', range(e)) +
      line('Jam (WITA)', 'Menyusul') +
      line(
        e.room === 'Daring' ? 'Pelaksanaan' : 'Lokasi',
        e.room === 'Daring' ? 'Daring · Tautan menyusul' : e.room || 'Menyusul',
      ) +
      line('Penanggung jawab', e.lead) +
      line('Kategori', e.cat) +
      line('Jenis', e.routine ? 'Rutin / Sampingan' : 'Kegiatan Utama') +
      '</div>' +
      (overlap.length
        ? '<section><h3>Catatan jadwal bersamaan</h3><ul>' +
          overlap.map(({ o, tags }) => '<li>' + esc(tags[0]) + ': ' + esc(o.name) + '</li>').join('') +
          '</ul><p>Perbandingan berdasarkan tanggal, bukan jam atau tempat yang belum dikonfirmasi.</p></section>'
        : '') +
      (e.option
        ? note(
            e.pid === 2
              ? 'Forum akan memilih satu tanggal untuk Musyawarah Kerja.'
              : 'Tanggal ini masih berupa pilihan.',
          )
        : '') +
      '<div class="actions">' +
      (canExport(e) ? btn('ics:' + id, 'Unduh jadwal (.ics)', 'calendar-plus') : '') +
      btn('copy:agenda/' + id, 'Salin tautan', 'copy', 'btn alt') +
      '</div>' +
      btn('prog:' + e.pid, 'Lihat rangkaian program', 'list', 'txt') +
      (e.pid === 1 ? btn('try:oprec', 'Simulasi pendaftaran', 'clipboard-list', 'btn alt') : '') +
      '</div>',
  )
}
function program(id) {
  const p = progs.find((row) => row.id === id),
    es = events.filter((e) => e.pid === id)
  if (!p) return modal('Program tidak tersedia', note('Tutup untuk mencari program lain di direktori.'))
  modal(
    p.name,
    '<div class="stack"><div class="actions">' +
      badge(p.unit) +
      badge(p.status) +
      '</div><p>' +
      esc(p.desc) +
      '</p>' +
      line('Bidang', p.field) +
      (es.length ? '<div><h3>Rangkaian kegiatan</h3>' + eventList(es) + '</div>' : line('Jadwal', p.status)) +
      (id === 1 ? btn('try:oprec', 'Simulasi pendaftaran', 'clipboard-list') : '') +
      (es.filter(canExport).length > 1
        ? btn(
            'series:' + id,
            'Unduh ' + es.filter(canExport).length + ' jadwal (.ics)',
            'calendar-plus',
            'btn alt',
          )
        : '') +
      '<div class="actions">' +
      btn(
        'save:' + id,
        saved.includes(id) ? 'Hapus dari tersimpan' : 'Simpan program',
        'bookmark',
        'btn alt',
      ) +
      btn('copy:program/' + id, 'Salin tautan', 'copy', 'btn alt') +
      '</div></div>',
  )
}
function simulate(type) {
  const op = type === 'oprec'
  modal(
    op ? 'Simulasi OPREC' : 'Simulasi aspirasi',
    '<form id="simulate" data-type="' +
      type +
      '">' +
      note(
        local
          ? 'Hanya untuk pengujian lokal. Gunakan nama samaran dan teks contoh tanpa kontak pribadi. Kiriman dapat dibaca lewat panel uji sampai server berhenti.'
          : 'Belum terhubung ke pengurus. Gunakan data contoh. Isian akan hilang saat dialog ditutup.',
      ) +
      '<label>Nama samaran ' +
      (op ? '' : '(opsional)') +
      '<input name="nick" maxlength="40" aria-describedby="nickError" ' +
      (op ? 'required' : '') +
      ' autocomplete="off"><small class="form-error" id="nickError"></small></label><label>' +
      (op ? 'Minat departemen' : 'Tujuan') +
      '<select name="unit" required>' +
      opt([['', 'Pilih tujuan'], ...(op ? deps.map((d) => d.key) : units)]) +
      '</select></label><label>' +
      (op ? 'Alasan bergabung' : 'Pesan') +
      '<textarea name="msg" minlength="10" maxlength="500" required aria-describedby="counter msgError" placeholder="Minimal 10 karakter"></textarea><small id="counter">0 / 500</small><small id="msgError" class="form-error"></small></label><button class="btn">Tinjau isian</button></form>',
  )
}
function lookup(s) {
  const q = s.trim().toLowerCase()
  const date = searchDay(q)
  const agendaHits = events
    .filter((e) => (date ? e.start <= date && date <= e.end : containsWords(q, eventTerms(e))))
    .map((e) => ['event:' + e.id, e.name, range(e) + ' · ' + displayState(e)])
  $('#hits').innerHTML =
    (q
      ? date
        ? [...agendaHits, ['visit:agenda?tanggal=' + date, 'Buka ' + dateStr(date), 'Kalender HIMAKOM']]
        : [
            ...progs.filter((p) => matches(p, q)).map((p) => ['prog:' + p.id, p.name, p.unit]),
            ...agendaHits,
            ...deps.map((d, i) => ['dep:' + i, d.key, d.name]).filter((r) => containsWords(q, ...r.slice(1))),
            ...posts()
              .map((p, i) => ['news:' + i, p.name, 'Kabar lokal'])
              .filter((r) => containsWords(q, r[1])),
            ...[
              ...navs,
              ['galeri', 'Galeri logo'],
              ['transparansi', 'Transparansi keuangan'],
              ['arsip', 'Arsip kabinet'],
              ['bantuan', 'Kontak resmi dan pertanyaan umum'],
              ['aspirasi', 'Simulasi aspirasi'],
            ]
              .filter(([key, label]) => containsWords(q, label, key))
              .map(([key, label]) => ['visit:' + key, label, 'Halaman']),
          ]
      : [
          ['prog:1', 'OPREC Kabinet Loka Eksplora', 'Jadwal dan simulasi'],
          ['prog:2', 'Musyawarah Kerja', progs.find((p) => p.id === 2).status],
          ['prog:23', 'LKMM Pra Dasar', progs.find((p) => p.id === 23).status],
          ['try:aspirasi', 'Aspirasi', 'Simulasi'],
        ]
    )
      .map(
        ([a, t, d]) =>
          '<button class="listitem" data-act="' +
          a +
          '"><span><b>' +
          esc(t) +
          '</b><small>' +
          esc(d) +
          '</small></span>' +
          icon('chevron-right') +
          '</button>',
      )
      .join('') || empty('Tidak ada hasil', 'Coba kata kunci lain.')
  $('#hitCount').textContent =
    $('#hits').childElementCount && $('#hits button')
      ? q
        ? $('#hits').childElementCount + ' hasil'
        : 'Pintasan'
      : 'Tidak ada hasil'
}
function article(n) {
  const list = posts(),
    p = list[n]
  modal(
    p.name,
    '<div class="inside">' +
      esc(p.desc) +
      '</div>' +
      note('Kabar uji di server lokal. Tautan berlaku sampai server berhenti.') +
      '<div class="actions">' +
      (n ? btn('news:' + (n - 1), 'Sebelumnya', '', 'btn alt') : '') +
      (n + 1 < list.length ? btn('news:' + (n + 1), 'Berikutnya', '', 'btn alt') : '') +
      btn('copy:kabar/' + p.id, 'Salin tautan lokal', 'copy', 'txt') +
      '</div>',
  )
}
function gallery(i) {
  modal(
    'Identitas Loka Eksplora',
    '<img class="gal" width="420" height="300" src="assets/' +
      (i ? 'logo.png' : 'latar.webp') +
      '" alt="Logo Loka Eksplora"><div class="bar space"><b>' +
      (i ? 'Logo bersih' : 'Logo dengan latar') +
      '</b>' +
      btn('gallery:' + (1 - i), i ? 'Sebelumnya' : 'Berikutnya', '', 'btn alt') +
      '</div>',
    { replace: true },
  )
}
document.addEventListener('keydown', (e) => {
  const action = e.target.dataset?.act
  if (action?.startsWith('day:') && !e.altKey && !e.ctrlKey && !e.metaKey) {
    const target = nextDay(action.slice(4), e.key)
    if (target) {
      e.preventDefault()
      cursor = target
      const targetMonth = Number(cursor.slice(5, 7))
      if (month !== targetMonth) {
        month = targetMonth
        homePicked = true
        day = ''
        syncCalendarRoute()
        refreshCal('day:' + cursor)
      } else {
        e.target.tabIndex = -1
        const next = $('[data-act="day:' + cursor + '"]')
        next.tabIndex = 0
        next.focus()
      }
      document.activeElement.scrollIntoView({ block: 'nearest' })
      return
    }
  }
  if (dialog.open && $('#quick') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    const items = [$('#quick'), ...dialog.querySelectorAll('#hits button')]
    const current = items.indexOf(document.activeElement)
    if (current >= 0) {
      e.preventDefault()
      items[(current + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus()
    }
  }
  if (e.key === 'Enter' && e.target.id === 'quick') {
    e.preventDefault()
    $('#hits button')?.click()
  }
  if (dialog.open && $('dialog [data-act^="gallery:"]') && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    $('dialog [data-act^="gallery:"]').click()
  }
  if (e.key === 'Tab' && document.body.classList.contains('menu')) {
    const items = [...document.querySelectorAll('#nav a'), $('[data-act=menu]')].filter(
      (el) => el.getClientRects().length,
    )
    const i = items.indexOf(document.activeElement)
    e.preventDefault()
    items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus()
  }
})
document.addEventListener(
  'error',
  (e) => {
    if (e.target.matches?.('img.gal')) e.target.outerHTML = empty('Gambar tidak tersedia', 'Coba lagi nanti.')
  },
  true,
)
document.querySelector('.skip').addEventListener('click', (e) => {
  e.preventDefault()
  $('#main').focus()
  $('#main').scrollIntoView()
})
function go(hash) {
  if (dialog.open) dialog.close()
  if (location.hash === '#' + hash) draw()
  else location.hash = hash
}
function syncCalendarRoute() {
  if (page !== 'agenda') return
  const params = new URLSearchParams(day ? { tanggal: day } : { bulan: String(month) })
  if (filter !== 'all') params.set('status', filter)
  history.replaceState(null, '', '#agenda?' + params)
}
function updateResults(focusId) {
  const results = $('#results')
  if (!results) return
  const focused = results.contains(document.activeElement) ? document.activeElement : null
  const open = results.querySelector('details')?.open
  results.innerHTML = progResults()
  if (open === false && results.querySelector('details')) results.querySelector('details').open = false
  const button = $('[data-act=saved]')
  button.lastChild.textContent = 'Tersimpan (' + saved.length + ')'
  button.classList.toggle('active', onlySaved)
  button.setAttribute('aria-pressed', String(onlySaved))
  if (focusId) ($('[data-act="pin:' + focusId + '"]') || button).focus()
  else if (focused) {
    const next = focused.matches('summary')
      ? results.querySelector('summary')
      : [...results.querySelectorAll('[data-act]')].find((b) => b.dataset.act === focused.dataset.act)
    ;(next || button).focus()
  }
}
function setSavedLabel(button, id) {
  button.lastChild.textContent = saved.includes(id) ? 'Hapus dari tersimpan' : 'Simpan program'
}
window.addEventListener('storage', (event) => {
  if (event.key === 'lokaFav' || event.key === null) {
    saved = readSaved(event.newValue, progs)
    const current = document.activeElement?.dataset?.act
    updateResults(current?.startsWith('pin:') ? Number(current.slice(4)) : null)
    const action = $('#dialog [data-act^="save:"]')
    if (action) setSavedLabel(action, Number(action.dataset.act.split(':')[1]))
  }
  if (event.key === 'loka-theme' || event.key === null) {
    const dark = ['light', 'dark'].includes(event.newValue)
      ? event.newValue === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches
    document.documentElement.dataset.mode = dark ? 'dark' : 'light'
    const button = $('[data-act=theme]')
    if (!button) return
    button.innerHTML = icon(dark ? 'sun' : 'moon')
    button.title = dark ? 'Tema terang' : 'Tema gelap'
    button.setAttribute('aria-label', button.title)
  }
})
function showSearch(value = '') {
  modal(
    'Cari di HIMAKOM',
    search('quick', 'Cari agenda, tanggal, program, atau unit') +
      '<p role="status" class="small space" id="hitCount"></p><div id="hits"></div>',
  )
  $('#quick').value = value
  lookup(value)
  $('#quick').focus()
}
function showResults() {
  $('#scheduleLabel')?.focus({ preventScroll: true })
  $('#schedule')?.scrollIntoView({ block: 'start' })
}
document.addEventListener('click', async (e) => {
  const a = e.target.closest('a[href^="#"]')
  if (a) {
    closeMenu()
    if (
      a.hash === location.hash &&
      a.hash !== '#main' &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey &&
      !e.altKey
    ) {
      e.preventDefault()
      draw()
    }
    return
  }
  const b = e.target.closest('[data-act]')
  if (!b) {
    if (!e.target.closest('header')) closeMenu()
    return
  }
  const [k, v] = b.dataset.act.split(':'),
    n = +v
  if (k !== 'menu') closeMenu()
  switch (k) {
    case 'menu':
      if (document.body.classList.toggle('menu')) {
        b.setAttribute('aria-expanded', 'true')
        b.innerHTML = icon('x')
        $('#nav a').focus()
      } else closeMenu()
      break
    case 'theme': {
      const mode = document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark'
      document.documentElement.dataset.mode = mode
      try {
        localStorage.setItem('loka-theme', mode)
      } catch {}
      header()
      $('[data-act=theme]').focus()
      break
    }
    case 'search':
      showSearch()
      break
    case 'visit':
      go(v)
      break
    case 'calendar':
      $('#calendar').scrollIntoView({ block: 'start' })
      $('.day[tabindex="0"]').focus({ preventScroll: true })
      document.activeElement.scrollIntoView({ block: 'nearest' })
      break
    case 'close':
      dialog.close()
      break
    case 'back': {
      backInDialog()
      refreshDialogDates()
      const action = $('#dialog [data-act^="save:"]')
      if (action) setSavedLabel(action, Number(action.dataset.act.split(':')[1]))
      break
    }
    case 'prog':
      program(n)
      break
    case 'legend':
    case 'event':
      detail(n)
      break
    case 'allmonth':
      modal('Agenda setahun', '<p>Rencana 2027 · WITA</p>' + eventList(events))
      break
    case 'month':
      month = Math.max(1, Math.min(12, month + n))
      day = cursor = ''
      homePicked = true
      syncCalendarRoute()
      refreshCal()
      break
    case 'day':
      day = day === v ? '' : v
      cursor = v
      homePicked = true
      syncCalendarRoute()
      refreshCal()
      if (matchMedia('(max-width:760px)').matches) showResults()
      break
    case 'resetday':
      day = cursor = ''
      homePicked = false
      if (page === 'beranda') month = calendarMonth(events)
      syncCalendarRoute()
      refreshCal()
      $('#scheduleLabel').focus()
      break
    case 'clear':
      term = category = status = ''
      onlySaved = false
      history.replaceState(null, '', '#program')
      $('#unit').value = $('#status').value = $('#find').value = ''
      updateResults()
      $('#find').focus()
      break
    case 'saved':
      onlySaved = !onlySaved
      updateResults()
      break
    case 'pin':
    case 'save':
      saved = saved.includes(n) ? saved.filter((i) => i !== n) : [...saved, n]
      let warning = ''
      try {
        localStorage.setItem('lokaFav', JSON.stringify(saved))
      } catch {
        warning = 'Penyimpanan browser diblokir. Pilihan hanya berlaku selama halaman ini terbuka.'
      }
      if (k === 'save') setSavedLabel(b, n)
      updateResults(k === 'pin' ? n : null)
      toast(warning || (saved.includes(n) ? 'Program disimpan' : 'Program dihapus dari daftar tersimpan'))
      break
    case 'dep':
      department(deps[n])
      break
    case 'unitlink':
      category = v
      status = term = ''
      onlySaved = false
      go('program?unit=' + encodeURIComponent(v))
      break
    case 'series':
      download(
        'HIMAKOM-2027-program-' + n + '.ics',
        icsCalendar(events.filter((e) => e.pid === n)),
        'text/calendar',
      )
      break
    case 'exportSaved': {
      const selected = selectedDates(selectedPrograms())
      if (!selected.length) {
        updateResults()
        $('[data-act=saved]').focus()
        toast('Tidak ada lagi agenda mendatang pada pilihan ini.')
      } else download('HIMAKOM-2027-pilihan.ics', icsCalendar(selected), 'text/calendar')
      break
    }
    case 'ics':
      download('HIMAKOM-2027-' + n + '.ics', ics(events.find((e) => e.id === n)), 'text/calendar')
      break
    case 'copy': {
      const url = location.origin + location.pathname + '#' + v
      try {
        await navigator.clipboard.writeText(url)
        toast('Tautan tersalin')
      } catch {
        if (!b.isConnected) return
        let field = $('#manualLink')
        if (!field) {
          b.parentElement.insertAdjacentHTML(
            'afterend',
            '<label class="control space">Salin tautan ini<input id="manualLink" readonly></label>',
          )
          field = $('#manualLink')
        }
        field.value = url
        field.focus()
        field.select()
      }
      break
    }
    case 'try':
      simulate(v)
      break
    case 'done':
      if (local) {
        const form = $('#simulate')
        if (!form || b.disabled) return
        const id = (form.dataset.requestId ||= crypto.randomUUID())
        const revise = $('#revise')
        b.disabled = revise.disabled = true
        b.textContent = 'Mengirim contoh…'
        try {
          const result = await sendExample({
            ...Object.fromEntries(new FormData(form)),
            id,
            kind: form.dataset.type,
          })
          if (form.isConnected)
            modal(
              'Contoh tersimpan di panel lokal',
              note(
                'Nomor uji ' + esc(result.id.slice(0, 8)) + '. Kiriman akan hilang saat server berhenti.',
              ) + btn('close', 'Tutup'),
            )
        } catch (err) {
          if (form.isConnected) {
            if (err.status === 409) {
              modal(
                'Kiriman sudah tercatat',
                note(
                  'Nomor uji ' +
                    esc(id.slice(0, 8)) +
                    ' sudah tercatat. Pengiriman ulang tidak menambah kiriman. Isi yang tersimpan tidak bisa dilihat dari portal.',
                ) + btn('close', 'Tutup'),
              )
              break
            }
            b.disabled = revise.disabled = false
            b.textContent = 'Coba kirim kembali'
            toast(err.status ? err.message : 'Respons belum diterima. Coba lagi dengan nomor uji yang sama.')
          }
        }
        break
      }
      modal(
        'Simulasi selesai',
        '<div class="stack">' +
          note(
            'Tidak ada data yang disimpan atau dikirim ke pengurus. Pendaftaran dan layanan resmi menunggu konfirmasi.',
          ) +
          btn('close', 'Tutup') +
          '</div>',
      )
      break
    case 'gallery':
      gallery(n)
      break
    case 'news':
      go('kabar/' + posts()[n].id)
      break
  }
})
function checkEntry(field) {
  const value = field.value.trim()
  const error = !publicText(field.value)
    ? 'Gunakan teks contoh tanpa kontak pribadi, nomor identitas, tautan, atau HTML.'
    : field.name === 'nick' && field.required && !value
      ? 'Isi nama samaran untuk simulasi.'
      : field.name === 'msg' && Array.from(value).length < 10
        ? 'Tulis sedikitnya 10 karakter selain spasi di awal dan akhir.'
        : ''
  field.setAttribute('aria-invalid', String(!!error))
  $('#' + field.name + 'Error').textContent = error
  return !error
}
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'simulate') return
  e.preventDefault()
  const f = e.target,
    d = Object.fromEntries(new FormData(f))
  const invalid = [f.elements.nick, f.elements.msg].filter((field) => !checkEntry(field))
  if (invalid.length) {
    invalid[0].focus()
    return
  }
  f.hidden = true
  f.insertAdjacentHTML(
    'afterend',
    '<div id="review" class="stack"><h3>Tinjau sebelum menyelesaikan simulasi</h3>' +
      line('Nama', d.nick.trim() || 'Anonim') +
      line('Unit', d.unit) +
      '<p class="preserve">' +
      esc(d.msg.trim()) +
      '</p><div class="actions"><button id="revise" class="btn alt">Ubah isian</button>' +
      btn('done', local ? 'Kirim contoh ke panel lokal' : 'Selesaikan simulasi') +
      '</div></div>',
  )
  $('#revise').onclick = () => {
    $('#review').remove()
    f.hidden = false
    f.elements.msg.focus()
  }
  $('#revise').focus()
})
document.addEventListener('input', (e) => {
  let t = e.target
  if (t.form?.id === 'simulate') {
    delete t.form.dataset.requestId
    if (t.getAttribute('aria-invalid') === 'true') checkEntry(t)
  }
  if (t.id === 'quick') lookup(t.value)
  if (t.id === 'find') {
    term = t.value
    $('#results').innerHTML = progResults()
  }
  if (t.name === 'msg' && $('#counter')) $('#counter').textContent = t.value.length + ' / 500'
})
document.addEventListener('change', (e) => {
  let t = e.target
  if (t.id === 'orgfilter') {
    orgfilter = t.value
    document
      .querySelectorAll('#main [data-act^="dep:"]')
      .forEach((b, i) => (b.hidden = !!orgfilter && deps[i].key !== orgfilter))
    return
  }
  if (['unit', 'status'].includes(t.id)) {
    if (t.id === 'unit') {
      category = t.value
      history.replaceState(null, '', category ? '#program?unit=' + encodeURIComponent(category) : '#program')
    } else status = t.value
    $('#results').innerHTML = progResults()
  } else if (['bulan', 'certainty'].includes(t.id)) {
    if (t.id === 'bulan') month = +t.value
    else filter = t.value
    day = cursor = ''
    syncCalendarRoute()
    refreshCal()
    $('#' + t.id).focus({ preventScroll: true })
  }
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('menu')) {
    closeMenu()
    $('[data-act=menu]').focus()
  }
  if (!dialog.open && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (document.body.classList.contains('menu')) $('[data-act=menu]').focus()
    $('[data-act=search]').click()
  }
})
dialog.addEventListener('close', () => {
  if (dialog.open || location.hash !== dialog.dataset.openedAt) return
  const match = location.hash.match(/^#(program|agenda|kabar)\/.*$/)
  if (match) history.replaceState(null, '', '#' + match[1])
  else if (['#oprec', '#aspirasi', '#proker-pmb'].includes(location.hash))
    history.replaceState(null, '', '#' + page)
})
let navigation = 0
window.addEventListener('hashchange', async () => {
  if (!local) return draw()
  const request = ++navigation
  try {
    const fresh = await readPortal()
    if (request !== navigation) return
    catalog = fresh
    events = publicSchedule(fresh.events)
    progs = programIndex()
    draw()
  } catch {
    if (request !== navigation) return
    if (dialog.open) dialog.close()
    $('#main').innerHTML =
      '<section class="wrap section"><h1>Server lokal tidak terhubung</h1><p>Periksa server, lalu muat ulang halaman.</p><a class="btn" href="/">Buka ulang portal</a></section>'
  }
})
window.addEventListener('scroll', () => $('#header').classList.toggle('scrolled', scrollY > 8), {
  passive: true,
})
// Pada pembesaran teks, lebar menu dapat berubah tanpa melewati 960 px.
new ResizeObserver(() => {
  if (document.body.classList.contains('menu') && !$('[data-act=menu]').getClientRects().length) {
    closeMenu()
    $('#nav [aria-current]')?.focus({ preventScroll: true })
  }
}).observe($('#header'))
month = calendarMonth(events)
let today = wita()
function refreshDate() {
  const now = wita()
  if (today !== now) {
    today = now
    if (page === 'beranda' && !homePicked) {
      month = calendarMonth(events)
      cursor = ''
    }
    if ($('#schedule')) refreshCal()
    if ($('#results')) updateResults()
    refreshDialogDates()
  }
}
setInterval(refreshDate, 30000)
window.addEventListener('pageshow', refreshDate)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshDate()
})
draw()
