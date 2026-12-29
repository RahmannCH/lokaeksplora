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
  range,
  wita,
  phase,
  upcoming,
  pad,
  ics,
  publicSchedule,
  programSchedule,
  dateFilter,
  conflicts,
} from './rules.js'
import { events as rawEvents } from './events.js'
import { departments as deps } from './departments.js'
import { programs } from './programs.js'
import { workspace, workAction, workChange, local, sendExample, readPortal } from './work.js'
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
    'Dua gelombang rekrutmen direncanakan pada Januari 2027. Cek tahap seleksi di Agenda. Formulir saat ini hanya untuk simulasi.',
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
    'Data berasal dari Kalender HIMAKOM, Organigram, Pendataan Program Kerja 2027 dan Catatan Loka Eksplora. Salinan data diperiksa pada 30 Desember 2026 dan belum disinkronkan otomatis.',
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
  saved = JSON.parse(localStorage.getItem('lokaFav') || '[]')
} catch {}
saved = Array.isArray(saved) ? [...new Set(saved.filter((id) => progs.some((p) => p.id === id)))] : []
function header() {
  const dark = document.documentElement.dataset.mode === 'dark'
  $('#header').innerHTML =
    '<div class="wrap nav bar">' +
    brand +
    '<nav class="navlinks" id="nav" aria-label="Menu utama">' +
    navs
      .map(([k, n]) => '<a href="#' + k + '" ' + (page === k ? 'aria-current="page"' : '') + '>' + n + '</a>')
      .join('') +
    '<a href="#program/1" class="smallnav">Info OPREC</a></nav><div class="navtools">' +
    ib('search', 'Pencarian', 'search') +
    ib('theme', dark ? 'Tema terang' : 'Tema gelap', dark ? 'sun' : 'moon') +
    btn('prog:1', 'Info OPREC', 'calendar-days', 'btn') +
    ib('menu', 'Menu', 'menu') +
    '</div></div>'
  $('[data-act=menu]').setAttribute('aria-controls', 'nav')
  $('[data-act=menu]').setAttribute('aria-expanded', 'false')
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
  (e.status === 'Ditunda' ? ' <span class="event-state">Ditunda</span>' : '') +
  '</b><span class="meta"><span>' +
  icon('calendar-days', 16) +
  range(e) +
  '</span><span>' +
  icon('map-pin', 16) +
  esc(e.room && e.room !== 'Belum ditentukan' ? e.room : 'Lokasi menyusul') +
  '</span></span></span><span class="badge"><i class="dot"></i>' +
  phase(e) +
  '</span>' +
  icon('chevron-right', 19) +
  '</button>'
const eventList = (arr) =>
  arr.length ? arr.map(eventRow).join('') : empty('Belum ada agenda', 'Coba tanggal atau bulan lain.')
function mini() {
  const start = (new Date(Date.UTC(2027, month - 1, 1)).getUTCDay() + 6) % 7,
    max = new Date(Date.UTC(2027, month, 0)).getUTCDate()
  let days = '<span></span>'.repeat(start),
    legend = new Map()
  for (let i = 1; i <= max; i++) {
    const date = '2027-' + pad(month) + '-' + pad(i),
      hits = events.filter((e) => dateFilter(e, filter) && e.start <= date && e.end >= date),
      e = hits[0]
    const style = e ? ' style="--event:' + e.color + '"' : ''
    for (const hit of hits) legend.set(hit.id, hit)
    days +=
      '<button type="button" class="day ' +
      (e
        ? 'has ' +
          (hits.some((t) => t.status === 'Ditunda') ? 'postponed ' : '') +
          (e.start === date ? 'begin ' : '') +
          (e.end === date ? 'finish ' : '')
        : '') +
      (date === day ? ' picked' : '') +
      '" data-act="day:' +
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
    '<div class="calendar"><div class="bar"><h3>' +
    months[month - 1] +
    ' 2027</h3><div class="row">' +
    ib('month:-1', 'Bulan sebelumnya', 'chevron-left') +
    ib('month:1', 'Bulan berikutnya', 'chevron-right') +
    '</div></div><div class="calgrid">' +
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
      .join('') || 'Belum ada agenda pada bulan ini.') +
    '</div></div>'
  )
}
function monthEvents() {
  return events.filter(
    (e) =>
      dateFilter(e, filter) &&
      (!day
        ? e.start.slice(0, 7) <= '2027-' + pad(month) && e.end.slice(0, 7) >= '2027-' + pad(month)
        : e.start <= day && e.end >= day),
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
  const arr = home && !homePicked ? upcoming(events).slice(0, 3) : monthEvents()
  const label =
    home && !homePicked
      ? 'Agenda terdekat'
      : day
        ? Number(day.slice(8)) + ' ' + months[month - 1]
        : months[month - 1] + ' 2027'
  return (
    '<div class="split"><div><div class="bar sectiontop"><h2>' +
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
            ['pasti', 'Tanggal rencana'],
            ['pilihan', 'Opsi'],
            ['ditunda', 'Ditunda'],
          ],
          filter,
        ) +
        '</select></label></div>'
      : '') +
    (day || (homePicked && home)
      ? btn('resetday', day ? 'Hapus filter tanggal' : 'Kembali ke agenda terdekat', 'x', 'txt')
      : '') +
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
        note('Jam dan tempat menyusul. Periksa kembali informasi dari pengurus sebelum berangkat.') +
        '</div>') +
    '</div><aside class="sticky">' +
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
    '</div></div></section><section class="wrap section bar homefoot"><div><h2>Punya masukan?</h2><p>Untuk menghubungi pengurus, gunakan kontak resmi di bawah.</p></div>' +
    link('aspirasi', 'Simulasi aspirasi', 'messages-square', 'btn alt') +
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
const matches = (p, q) =>
  [
    p.name,
    p.desc,
    p.field,
    p.unit,
    deps.find((d) => d.key === p.unit)?.name,
    {
      1: 'pendaftaran rekrutmen oprec',
      3: 'ICRC',
      23: 'lkmm pd',
      25: 'TO',
      30: 'PMB',
      44: 'IMWE',
      46: 'HTC',
    }[p.id],
  ]
    .join(' ')
    .toLowerCase()
    .includes(q.toLowerCase().trim())
function progResults() {
  const a = progs.filter(
    (p) =>
      matches(p, term) &&
      (!category || p.unit === category) &&
      (!status || p.status === status) &&
      (!onlySaved || saved.includes(p.id)),
  )
  const planned = upcoming(events.filter((e) => a.some((p) => p.id === e.pid)))
  return (
    (onlySaved && planned.length
      ? fold('Agenda berikutnya dari pilihanmu (' + planned.length + ')', eventList(planned), true)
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
      'Simpan program yang kamu minati untuk melihat jadwalnya di perangkat ini.',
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
  ['Wakil Ketua', 'Membawahi Internal Connections and Resource Control (ICRC) dan Kalender HIMAKOM.'],
  [
    'Sekretaris Umum',
    'Mengelola surat, arsip, sekretariat dan basis data anggota serta mendampingi sekretaris kegiatan.',
  ],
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
          btn('unitlink:' + (i ? n : 'Pengurus Inti'), 'Lihat tanggung jawab', 'list', 'txt') +
          '</article>',
      )
      .join('') +
    '</div></section><section class="block"><div class="bar orgbar"><h2>Tujuh departemen</h2><label class="control">Filter departemen<select id="orgfilter" aria-label="Filter departemen">' +
    opt([['', 'Semua departemen'], ...deps.map((d) => d.key)], orgfilter) +
    '</select></label></div><div class="grid">' +
    deps
      .map(
        (d, i) =>
          '<button class="card" ' +
          (orgfilter && d.key !== orgfilter ? 'hidden' : '') +
          ' data-act="dep:' +
          i +
          '">' +
          icon(icons[i], 26) +
          '<h3>' +
          d.key +
          '</h3><p>' +
          esc(d.name) +
          '</p><span class="bottom">' +
          progs.filter((p) => p.unit === d.key).length +
          ' program' +
          icon('chevron-right') +
          '</span></button>',
      )
      .join('') +
    '</div></section>'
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
    '<div class="tabs">' +
    tabs.map(([k, s]) => link(k, s, '', 'chip ' + (s === t ? 'active' : ''))).join('') +
    '</div>' +
    (t === 'Kabar'
      ? '<div class="grid">' +
        (posts()
          .map(
            (p, i) =>
              '<button class="card" data-act="news:' +
              i +
              '">' +
              badge('Simulasi lokal') +
              '<h3>' +
              esc(p.name) +
              '</h3><p>' +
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
        ? '<div class="grid"><button class="card" data-act="gallery:0"><img class="gal" width="1211" height="1242" src="assets/latar.png" alt="Monogram L-E dengan bintang empat arah"><h2>Identitas Loka Eksplora</h2><span class="small">Dua versi logo</span></button>' +
          empty(
            'Dokumentasi kegiatan belum tersedia',
            'Foto dan keterangan akan diperiksa sebelum ditampilkan.',
          ) +
          '</div>'
        : t === 'Transparansi'
          ? note(
              'Laporan 2027 menunggu verifikasi Bendahara. Angka tahun 2026 tidak menjadi saldo awal otomatis.',
            ) +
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
  const raw = location.hash.slice(1) || 'beranda'
  let [key, id] = raw.split('/')
  if (key === 'main') {
    $('#main').focus()
    return
  }
  if (key === 'beranda' && page !== 'beranda') {
    homePicked = false
    day = ''
    filter = 'all'
    month = +(upcoming(events)[0]?.start.slice(5, 7) || 1)
  }
  const linkedEvent = events.find((e) => e.id === +id)
  if (key === 'agenda' && id && linkedEvent) {
    month = +linkedEvent.start.slice(5, 7)
    day = ''
    filter = 'all'
  }
  page = aliases[key] || key
  sub = id || key
  if (key === 'transparansi') page = 'kabar'
  document.body.classList.toggle('home', page === 'beranda')
  header()
  let content =
    page === 'beranda'
      ? home()
      : page === 'agenda'
        ? title(
            'Kalender 2027',
            'Agenda HIMAKOM',
            '' +
              events.filter((e) => !e.option).length +
              ' jadwal dalam rencana dan ' +
              events.filter((e) => e.option).length +
              ' opsi tanggal. Semua waktu menggunakan WITA.',
          ) +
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
                      'Tautan lama',
                      'Halaman tidak tersedia',
                      'Konten contoh periode sebelumnya sudah ditarik.',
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
  if (!dialog.open) $('#main').focus({ preventScroll: true })
  window.scrollTo(0, 0)
}
function refreshCal() {
  let key = document.activeElement?.dataset.act
  $('#schedule').innerHTML = agenda(page === 'beranda')
  if (key && key.match(/^(day|month):/))
    document.querySelector('[data-act="' + key + '"]')?.focus({ preventScroll: true })
}
function detail(id) {
  const e = events.find((t) => t.id === id)
  if (!e) return
  const overlap = conflicts(e, events)
  modal(
    e.name,
    '<div class="stack"><div class="actions">' +
      badge(
        e.status === 'Ditunda'
          ? 'Ditunda · Tanggal awal'
          : e.option
            ? 'Opsi · Belum ditetapkan'
            : 'Tanggal rencana',
        'green',
      ) +
      badge(e.status, 'warm') +
      '</div><p>' +
      esc(e.desc) +
      '</p><div>' +
      line('Tanggal', range(e)) +
      line('Jam (WITA)', '') +
      line('Lokasi', e.room) +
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
        ? note('Satu Musyawarah Kerja dengan tiga alternatif. Tanggal akhir menunggu keputusan forum.')
        : '') +
      '<div class="actions">' +
      (!e.option && e.status !== 'Ditunda' ? btn('ics:' + id, 'Simpan kalender', 'calendar-plus') : '') +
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
      '<input name="nick" maxlength="40" ' +
      (op ? 'required' : '') +
      ' autocomplete="off"></label><label>' +
      (op ? 'Minat departemen' : 'Tujuan') +
      '<select name="unit" required>' +
      opt([['', 'Pilih tujuan'], ...(op ? deps.map((d) => d.key) : units)]) +
      '</select></label><label>' +
      (op ? 'Alasan bergabung' : 'Pesan') +
      '<textarea name="msg" minlength="10" maxlength="500" required placeholder="Minimal 10 karakter"></textarea><small id="counter">0 / 500</small></label><button class="btn">Tinjau isian</button></form>',
  )
}
function lookup(s) {
  const q = s.trim().toLowerCase()
  $('#hits').innerHTML =
    (q
      ? [
          ...progs.filter((p) => matches(p, q)).map((p) => ['prog:' + p.id, p.name, p.unit]),
          ...events
            .filter((e) => (e.name + ' ' + e.desc).toLowerCase().includes(q))
            .map((e) => ['event:' + e.id, e.name, range(e)]),
          ...deps
            .map((d, i) => ['dep:' + i, d.key, d.name])
            .filter((r) => r.slice(1).join(' ').toLowerCase().includes(q)),
        ]
      : [
          ['prog:1', 'OPREC Kabinet Loka Eksplora', 'Jadwal dan simulasi'],
          ['prog:2', 'Musyawarah Kerja', 'Tiga opsi tanggal'],
          ['prog:23', 'LKMM Pra Dasar', 'Empat sesi'],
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
      (i ? 'logo' : 'latar') +
      '.png" alt="Logo Loka Eksplora"><div class="bar space"><b>' +
      (i ? 'Logo bersih' : 'Logo dengan latar') +
      '</b>' +
      btn('gallery:' + (1 - i), i ? 'Sebelumnya' : 'Berikutnya', '', 'btn alt') +
      '</div>',
  )
}
document.addEventListener('keydown', (e) => {
  if (dialog.open && $('dialog [data-act^="gallery:"]') && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    $('dialog [data-act^="gallery:"]').click()
  }
  if (e.key === 'Tab' && document.body.classList.contains('menu')) {
    const items = [...document.querySelectorAll('#nav a'), $('[data-act=menu]')]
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
document.addEventListener('click', async (e) => {
  const a = e.target.closest('a[href^="#"]')
  if (a) {
    closeMenu()
    if (a.hash === location.hash && a.hash !== '#main') {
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
      modal('Cari di HIMAKOM', search('quick', 'Cari agenda, program, atau unit') + '<div id="hits"></div>')
      lookup('')
      $('#quick').focus()
      break
    case 'close':
      dialog.close()
      break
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
      month = ((month - 1 + n + 12) % 12) + 1
      day = ''
      homePicked = true
      refreshCal()
      break
    case 'day':
      day = day === v ? '' : v
      homePicked = true
      refreshCal()
      if (matchMedia('(max-width:760px)').matches) $('#schedule').scrollIntoView()
      break
    case 'resetday':
      day = ''
      homePicked = false
      if (page === 'beranda') month = +(upcoming(events)[0]?.start.slice(5, 7) || 1)
      refreshCal()
      break
    case 'clear':
      term = category = status = ''
      onlySaved = false
      draw()
      break
    case 'saved':
      onlySaved = !onlySaved
      draw()
      $('[data-act=saved]').focus()
      break
    case 'pin':
    case 'save':
      saved = saved.includes(n) ? saved.filter((i) => i !== n) : [...saved, n]
      try {
        localStorage.setItem('lokaFav', JSON.stringify(saved))
      } catch {
        toast('Penyimpanan browser diblokir. Pilihan hanya berlaku selama halaman ini terbuka.')
      }
      if (k === 'save') program(n)
      if ($('#results')) {
        $('#results').innerHTML = progResults()
        $('[data-act=saved]').lastChild.textContent = 'Tersimpan (' + saved.length + ')'
        if (k === 'pin')
          ($('[data-act="pin:' + n + '"]') || $('[data-act=saved]')).focus({ preventScroll: true })
      }
      break
    case 'dep': {
      const d = deps[n]
      modal(
        d.key + ' · ' + d.name,
        '<div class="stack">' +
          line('Jabatan', 'Kepala departemen') +
          line('Jabatan pendamping', 'Wakil / Sekretaris') +
          '<div class="inside">' +
          esc(d.roles) +
          '</div>' +
          btn('unitlink:' + d.key, 'Telusuri program', 'list') +
          '</div>',
      )
      break
    }
    case 'unitlink':
      category = v
      status = term = ''
      onlySaved = false
      go('program')
      break
    case 'ics':
      download('HIMAKOM-2027-' + n + '.ics', ics(events.find((e) => e.id === n)), 'text/calendar')
      break
    case 'copy': {
      let url = location.href.split('#')[0] + '#' + v
      try {
        await navigator.clipboard.writeText(url)
        toast('Tautan tersalin')
      } catch {
        modal('Salin tautan', '<label>Tautan<input readonly value="' + esc(url) + '"></label>')
        $('dialog input').select()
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
            b.disabled = revise.disabled = false
            b.textContent = 'Kirim contoh ke panel lokal'
            toast(err.message || 'Contoh gagal dikirim. Coba lagi.')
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
    default:
      workAction(k, v)
  }
})
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'simulate') return
  e.preventDefault()
  const f = e.target,
    d = Object.fromEntries(new FormData(f))
  if (d.msg.trim().length < 10 || (f.dataset.type === 'oprec' && !d.nick.trim())) {
    toast('Periksa nama dan tulis minimal 10 karakter pesan.')
    return
  }
  f.hidden = true
  f.insertAdjacentHTML(
    'afterend',
    '<div id="review" class="stack"><h3>Tinjau sebelum menyelesaikan simulasi</h3>' +
      line('Nama', d.nick || 'Anonim') +
      line('Unit', d.unit) +
      '<p>' +
      esc(d.msg) +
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
    if (t.id === 'unit') category = t.value
    else status = t.value
    $('#results').innerHTML = progResults()
  } else if (['bulan', 'certainty'].includes(t.id)) {
    if (t.id === 'bulan') month = +t.value
    else filter = t.value
    day = ''
    refreshCal()
    $('#' + t.id).focus({ preventScroll: true })
  } else workChange(t)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('menu')) {
    closeMenu()
    $('[data-act=menu]').focus()
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    $('[data-act=search]').click()
  }
})
dialog.addEventListener('close', () => {
  if (dialog.open || location.hash !== dialog.dataset.openedAt) return
  const match = location.hash.match(/^#(program|agenda|kabar)\/\d+$/)
  if (match) history.replaceState(null, '', '#' + match[1])
  else if (['#oprec', '#aspirasi'].includes(location.hash)) history.replaceState(null, '', '#' + page)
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
matchMedia('(max-width:960px)').addEventListener('change', closeMenu)
month = +(upcoming(events)[0]?.start.slice(5, 7) || 1)
let today = wita()
setInterval(() => {
  if (today !== wita()) {
    today = wita()
    if ($('#schedule')) refreshCal()
  }
}, 30000)
draw()
