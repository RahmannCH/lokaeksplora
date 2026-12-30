import test from 'node:test'
import a from 'node:assert/strict'
import { calendarMonth, datesInMonth, nextDay, calendarSummary } from '../portal-state.js'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { checkPublic, checkText } from '../scripts/check-public.mjs'
import { events } from '../events.js'
import { programs } from '../programs.js'
import { validateData } from '../scripts/validate-data.mjs'
import {
  publicSchedule,
  programSchedule,
  dateFilter,
  wita,
  phase,
  isPublic,
  upcoming,
  ics,
  icsCalendar,
  canExport,
  conflicts,
  eventColor,
  validDate,
  validEvent,
  range,
  dateStr,
  iso,
  plusOne,
  timeZone,
} from '../rules.js'
const base = {
  id: 100,
  pid: 90,
  name: 'Agenda uji',
  show: true,
  start: '2027-07-07',
  end: '2027-07-07',
  routine: false,
  status: 'Rencana',
  room: '',
}
const check = (x = {}, y = {}) =>
  conflicts({ ...base, ...x }, [{ ...base, id: 101, ...y }]).map((r) => r.tags[0])
test('WITA mengubah tanggal pada 16:00 UTC', () => {
  a.equal(timeZone, 'Asia/Makassar')
  a.equal(wita(new Date('2027-01-04T15:59:59Z')), '2027-01-04')
  a.equal(wita(new Date('2027-01-04T16:00:00Z')), '2027-01-05')
  a.equal(wita(new Date('2026-12-31T16:00:00Z')), '2027-01-01')
  a.equal(wita(new Date('2027-12-31T16:00:00Z')), '2028-01-01')
})
test('Semua MUKER dan OPREC tetap terhubung', () => {
  const rows = publicSchedule(events)
  a.deepEqual(
    rows.filter((e) => e.option && e.pid === 2).map((e) => [e.start, e.end]),
    [
      ['2027-02-27', '2027-02-28'],
      ['2027-03-27', '2027-03-28'],
      ['2027-04-03', '2027-04-04'],
    ],
  )
  a.equal(rows.filter((e) => e.pid === 1 && e.cat === 'Rekrutmen').length, 5)
  a.deepEqual(publicSchedule(rows), rows)
  a.equal(
    programSchedule(
      programs.find((p) => p.id === 4),
      rows,
    ),
    'Berjalan sepanjang 2027',
  )
})
test('Status dan publikasi', () => {
  a.ok(validEvent({ ...base, status: 'Batal' }))
  a.ok(validEvent({ ...base, show: false }))
  a.ok(!validEvent({ ...base, status: 'Asing' }))
  a.ok(!isPublic({ ...base, status: 'Batal' }))
  a.ok(isPublic({ ...base, status: 'Ditunda' }))
  a.equal(phase({ ...base, status: 'Ditunda' }), 'Ditunda')
  a.equal(upcoming([{ ...base, status: 'Ditunda' }], '2027-07-01').length, 0)
  a.ok(!validDate('2027-02-29'))
})
test('Warna custom valid mengalahkan kategori', () => {
  a.equal(eventColor({ ...base, cat: 'Rekrutmen', colorCustom: '#ef8129' }), '#ef8129')
  a.equal(eventColor({ ...base, cat: 'Rekrutmen', colorCustom: 'url(javascript:1)' }), '#134192')
})
test('Ikut Kategori mengabaikan warna lama tetapi mempertahankan warna hasil API', () => {
  const training = events.find((e) => e.id === 9)
  a.equal(training.colorCustom, null)
  a.equal(eventColor(training), '#1f9963')
  a.equal(eventColor({ ...training, cat: 'Rekrutmen' }), '#134192')
  const agenda = { ...base, cat: 'Kaderisasi', color: '#abcdef' }
  for (const colorCustom of [null, '', '#abc', 'tidak valid']) {
    const reset = { ...agenda, colorCustom }
    a.equal(eventColor(reset), '#1f9963')
    const rows = publicSchedule([reset])
    a.equal(rows[0].color, '#1f9963')
    a.deepEqual(publicSchedule(rows), rows)
  }
  a.equal(eventColor(agenda), '#abcdef')
  a.equal(eventColor({ ...agenda, colorCustom: null, cat: 'Rekrutmen' }), '#134192')
  a.equal(eventColor({ ...agenda, colorCustom: null, cat: 'Lainnya' }), '#697486')
})
test('Validator menolak pergeseran setiap tanggal mulai dan akhir yang dikunci', () => {
  a.equal(validateData(events.toReversed()), events.length)
  for (const e of events.filter((e) => [1, 2, 25, 23].includes(e.pid))) {
    const before = new Date(Date.parse(e.start) - 86400000).toISOString().slice(0, 10)
    for (const shift of [{ start: before }, { end: plusOne(e.end) }]) {
      const changed = events.map((row) => (row.id === e.id ? { ...row, ...shift } : row))
      a.throws(() => validateData(changed), /berbeda dari Kalender HIMAKOM 2027/)
    }
  }
})
test('Empat aturan bentrok dan batas inklusif', () => {
  a.deepEqual(check(), ['Bentrok utama'])
  a.deepEqual(check({ routine: true }), ['Boleh bersamaan'])
  a.deepEqual(check({ routine: true }, { routine: true }), [])
  a.deepEqual(check({ option: true }, { option: true }), [])
  a.deepEqual(check({ option: true }, { option: true, pid: 91 }), ['Bentrok utama'])
  a.deepEqual(check({ status: 'Batal' }), [])
  a.deepEqual(check({}, { status: 'Ditunda' }), [])
})
test('Ekspor iCalendar tetap eksklusif pada akhir dan menolak opsi/batal', () => {
  a.match(ics(base), /DTEND;VALUE=DATE:20270708/)
  a.throws(() => ics({ ...base, option: true }))
  a.throws(() => ics({ ...base, status: 'Batal' }))
  a.throws(() => ics({ ...base, status: 'Ditunda' }))
})
test('Kontrak publik menolak status asing, flag teks, data internal dan penanggung jawab personal', () => {
  const rows = publicSchedule([
    { ...base, show: 'false' },
    { ...base, status: 'Draf' },
    { ...base, status: 'Batal' },
    { ...base, lead: 'Fixture', unit: 'PSDM', internalNote: 'Contoh' },
  ])
  a.equal(rows.length, 1)
  a.equal(rows[0].lead, 'PSDM')
  a.ok(!('internalNote' in rows[0]))
})
test('Status program mengikuti agenda yang benar-benar terlihat', () => {
  const p = { id: base.pid, status: 'Sudah terjadwal' }
  a.equal(programSchedule(p, [{ ...base, status: 'Batal' }]), 'Belum dijadwalkan')
  a.equal(programSchedule(p, [{ ...base, status: 'Ditunda' }]), 'Ditunda')
  a.equal(programSchedule(p, [{ ...base, option: true }]), 'Opsi tanggal, belum pasti')
  a.equal(programSchedule(p, [base]), 'Sudah terjadwal')
})
test('Perubahan status tidak membutuhkan penyalinan tanggal ke direktori program', () => {
  const training = programs.find((p) => p.id === 25)
  for (const [changes, count, status] of [
    [{ status: 'Ditunda' }, 13, 'Ditunda'],
    [{ status: 'Batal' }, 12, 'Belum dijadwalkan'],
    [{ show: false }, 12, 'Belum dijadwalkan'],
    [{ status: 'Selesai' }, 13, 'Selesai'],
  ]) {
    const rows = events.map((e) => (e.id === 9 ? { ...e, ...changes } : e))
    a.equal(validateData(rows), count)
    a.equal(programSchedule(training, publicSchedule(rows)), status)
  }
  for (const id of [1, 6]) {
    const filtered = events.map((e) => (e.id === id ? { ...e, show: false } : e))
    a.equal(validateData(filtered), 12)
    a.ok(!publicSchedule(filtered).some((e) => e.id === id))
  }
})
test('Filter tanggal memisahkan opsi dan jadwal yang ditunda', () => {
  a.ok(dateFilter({ ...base, option: true }, 'pilihan'))
  a.ok(!dateFilter({ ...base, status: 'Ditunda' }, 'pasti'))
  a.ok(dateFilter({ ...base, status: 'Ditunda' }, 'ditunda'))
})
test('Rentang berbagi hari terakhir terdeteksi, esok tidak', () => {
  a.deepEqual(check({ end: '2027-07-10' }, { start: '2027-07-10', end: '2027-07-12' }), ['Bentrok utama'])
  a.deepEqual(check({ end: '2027-07-10' }, { start: '2027-07-11', end: '2027-07-12' }), [])
})
test('Semua tanggal tahun 2027 tetap utuh di kalender WITA dan format Indonesia', () => {
  let day = '2027-01-01'
  for (let i = 0; i < 365; i++) {
    a.equal(validDate(day), true)
    a.equal(iso(dateStr(day)), day)
    a.equal(wita(new Date(day + 'T15:59:59.999Z')), day)
    a.equal(wita(new Date(day + 'T16:00:00Z')), plusOne(day))
    day = plusOne(day)
  }
  a.equal(day, '2028-01-01')
  for (const bad of [null, {}, ['2027-01-01'], '2027-00-01', '2027-02-29', '2027-04-31', day])
    a.equal(validDate(bad), false)
  a.equal(iso('31 April 2027'), '')
  a.equal(iso('1 Juli 2027 dan seterusnya'), '')
  a.equal(range({ start: '2027-01-31', end: '2027-02-01' }), '31 Januari 2027–1 Februari 2027')
})
test('Status ditunda didahulukan saat agenda juga merupakan opsi', () => {
  const paused = { ...base, status: 'Ditunda', option: true }
  const cancelled = { ...base, status: 'Batal' }
  const modes = ['all', 'pilihan', 'pasti', 'ditunda']
  a.deepEqual(
    modes.filter((mode) => dateFilter(paused, mode)),
    ['all', 'ditunda'],
  )
  a.deepEqual(
    modes.filter((mode) => dateFilter(cancelled, mode)),
    [],
  )
  a.equal(phase(paused), 'Ditunda')
  a.equal(programSchedule({ id: base.pid }, [paused]), 'Ditunda')
  a.equal(canExport(paused), false)
})
test('Status selesai tidak kembali masuk daftar mendatang atau menimbulkan bentrok', () => {
  const finished = { ...base, status: 'Selesai' }
  const day = '2027-07-01'
  a.equal(phase(finished, day), 'Selesai')
  a.deepEqual(upcoming([finished], day), [])
  a.deepEqual(check({ status: 'Selesai' }), [])
  a.equal(programSchedule({ id: base.pid }, [finished]), 'Selesai')
  a.equal(programSchedule({ id: base.pid }, [finished, { ...base, id: 101, status: 'Ditunda' }]), 'Ditunda')
})
test('Rangkaian tetap muncul hingga hari terakhir dan diurutkan tanpa mengubah sumber', () => {
  const first = { ...base, start: '2027-07-04' }
  const second = { ...base, id: 101 }
  const rows = [second, first, { ...base, id: 102, option: true }]
  a.deepEqual(upcoming(rows, '2027-07-07'), [first, second])
  a.deepEqual(upcoming(rows, '2027-07-08'), [])
  a.equal(rows[0], second)
  a.equal(phase(first, '2027-07-04'), 'Tanggal rencana')
  a.equal(phase({ ...first, status: 'Terkonfirmasi' }, '2027-07-07'), 'Berlangsung')
  a.equal(phase(first, '2027-07-08'), 'Lewat')
})
test('Agenda dengan identitas ambigu, kolom internal, kontak, dan flag teks tidak lolos', () => {
  const invalid = [
    { id: '1' },
    { id: 0 },
    { id: -1 },
    { id: Number.MAX_SAFE_INTEGER + 1 },
    { pid: 0 },
    { option: 'false' },
    { routine: 'true' },
    { show: 1 },
    { name: '  [contoh] latihan' },
    { desc: { internal: 'rahasia' } },
    { room: ['gedung'] },
    { unit: {} },
    { cat: {} },
    { name: ' ' },
    { desc: 'Hubungi akun@contoh' },
    { room: '0'.repeat(12) },
    { unit: 'https://example.invalid' },
    { start: '2027-07-08' },
    { desc: '\x00' },
  ].map((v) => ({ ...base, ...v }))
  for (const item of [null, undefined, ...invalid]) {
    a.equal(isPublic(item), false)
    a.throws(() => ics(item), /Jadwal belum pasti/)
  }
  a.deepEqual(publicSchedule([base, { ...base, name: 'ID sama' }]), [])
  a.deepEqual(publicSchedule([base, ...invalid]), publicSchedule([base]))
})
test('Perbandingan konflik simetris dan mengabaikan baris tersembunyi, usang, atau milik sendiri', () => {
  for (const other of [{ show: false }, { status: 'Draf' }, { status: 'Selesai' }, { id: 100 }, { pid: -1 }])
    a.deepEqual(check({}, other), [])
  const kinds = [{}, { routine: true }, { option: true }, { option: true, pid: 2 }]
  for (const left of kinds) for (const right of kinds) a.deepEqual(check(left, right), check(right, left))
  a.deepEqual(check({ start: '2027-07-08' }), [])
  a.deepEqual(check({}, { end: '2027-07-06' }), [])
  a.deepEqual(check({}, { start: '2027-07-01', end: '2027-07-15' }), ['Bentrok utama'])
})
test('Aturan bentrok konsisten dengan irisan hari kalender sepanjang 2027', () => {
  const days = Array.from({ length: 365 }, (_, i) =>
    new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10),
  )
  const kinds = [{}, { routine: true }, { option: true }, { option: true, pid: 91 }]
  const item = (id, dates, kind) => ({ ...base, id, ...kind, start: dates[0], end: dates.at(-1) })
  let pairs = 0
  for (let i = 0; i < days.length; i++) {
    const left = days.slice(i, i + 7)
    for (const offset of [-7, -5, -2, -1, 0, 1, 2, 6, 7]) {
      const j = i + offset
      if (j < 0 || j >= days.length) continue
      const right = days.slice(j, j + 6)
      const shareDay = right.some((d) => left.includes(d))
      for (const x of kinds) {
        for (const y of kinds) {
          const skip = !shareDay || (x === y && (x.routine || x.option))
          const expected = skip ? undefined : x.routine || y.routine ? 'Boleh bersamaan' : 'Bentrok utama'
          const result = conflicts(item(1, left, x), [item(2, right, y)])
          a.equal(result[0]?.tags[0], expected)
          pairs++
        }
      }
    }
  }
  a.equal(pairs, 52064)
})
test('iCalendar mempertahankan tanggal terakhir tahun, zona, dan lokasi yang belum pasti', () => {
  const plan = ics({ ...base, end: '2027-12-31', room: 'Belum ditentukan' })
  a.match(plan, /DTSTAMP:\d{8}T\d{6}Z\r\n/)
  a.match(plan, /DTEND;VALUE=DATE:20280101/)
  a.match(plan, /STATUS:TENTATIVE/)
  a.match(plan, /TRANSP:TRANSPARENT/)
  a.doesNotMatch(plan, /LOCATION:|TZID=/)
  const confirmed = ics({ ...base, status: 'Terkonfirmasi', room: 'Gedung A, Lt. 2' })
  a.match(confirmed, /STATUS:CONFIRMED/)
  a.ok(confirmed.includes('LOCATION:Gedung A\\, Lt. 2'))
  a.equal(confirmed.match(/UID:[^\r]+/)[0], plan.match(/UID:[^\r]+/)[0])
})
test('Setiap baris iCalendar sesuai batas 75 byte termasuk teks multibahasa dan baris lanjutan', () => {
  const name = 'Lokakarya ' + 'é中𐍈'.repeat(26)
  const body = ics({ ...base, name, desc: 'Baris\rKedua\r\nKetiga\nKoma, titik koma; dan \\' })
  for (const line of body.split('\r\n')) {
    a.ok(Buffer.byteLength(line, 'utf8') <= 75)
    a.doesNotMatch(line, /[\r\n]/)
  }
  const unfolded = body.replaceAll('\r\n ', '')
  a.ok(unfolded.includes('SUMMARY:' + name + '\r\n'))
  a.ok(unfolded.includes('DESCRIPTION:Baris\\nKedua\\nKetiga\\nKoma\\, titik koma\\; dan \\\\'))
  a.ok(body.endsWith('END:VCALENDAR\r\n'))
})
test('Ekspor rangkaian OPREC dan LKMM berurutan, mengecualikan opsi dan penundaan', () => {
  for (const [pid, count] of [
    [1, 5],
    [23, 4],
  ]) {
    const rows = events.filter((e) => e.pid === pid)
    const calendar = icsCalendar(rows.toReversed())
    a.equal(calendar.match(/BEGIN:VEVENT/g).length, count)
    a.equal(calendar.match(/END:VEVENT/g).length, count)
    if (pid === 1) a.equal(calendar.match(/LOCATION:Daring\r\n/g)?.length, 5)
    if (pid === 23) a.doesNotMatch(calendar, /LOCATION:/)
    a.deepEqual(
      calendar.match(/UID:[^\r]+/g),
      rows.map((e) => ics(e).match(/UID:[^\r]+/)[0]),
    )
  }
  const pauses = ['Ditunda', 'Batal'].map((status, i) => ({ ...base, id: i + 101, status }))
  const calendar = icsCalendar([...events, ...pauses])
  a.equal(calendar.match(/BEGIN:VEVENT/g).length, 10)
  a.doesNotMatch(calendar, /MUKER|Agenda uji/)
  a.throws(() => icsCalendar(events.filter((e) => e.pid === 2)), /Jadwal belum pasti/)
})

test('Perubahan jenis atau warna agenda tidak lolos validasi saat build', () => {
  for (const [id, changes] of [
    [1, { cat: 'Lainnya' }],
    [3, { routine: true }],
    [6, { option: false }],
    [10, { option: true }],
    [9, { colorCustom: false }],
    [9, { color: '' }],
    [12, { color: 0 }],
    [13, { unit: 'HR' }],
  ]) {
    const changed = events.map((e) => (e.id === id ? { ...e, ...changes } : e))
    a.throws(() => validateData(changed))
  }
})

test('ID ganda lintas program tidak menghasilkan jadwal, bentrok, atau ekspor ambigu', () => {
  const records = [base, { ...base, pid: base.pid + 1 }]
  a.deepEqual(upcoming(records, '2027-01-01'), [])
  a.deepEqual(conflicts({ ...base, id: 101 }, records), [])
  a.equal(programSchedule({ id: base.pid }, records), 'Belum dijadwalkan')
  a.throws(() => icsCalendar(records), /Jadwal belum pasti/)
})

test('Kontak dan tautan tidak lolos ke agenda atau unduhan, tanggal sah tetap tampil', () => {
  for (const desc of [
    'Akademik＠contoh',
    '０'.repeat(10),
    'contoh.invalid/izin',
    '０８ ' + '０-'.repeat(9),
    'teks\u200btersembunyi',
    '\ud800',
    '2027-02-29',
    '＜tag＞',
  ]) {
    a.deepEqual(publicSchedule([{ ...base, desc }]), [])
    a.throws(() => ics({ ...base, desc }), /Jadwal belum pasti/)
  }
  const desc = 'Simulasi tanggal 2027-02-28 dan 2027-03-01'
  a.equal(publicSchedule([{ ...base, desc }])[0].desc, desc)
})

test('Pemindai mendeteksi kontak atau tautan tersamar tanpa mencetak isinya', () => {
  const mail = ['akun', 'contoh.invalid'].join('@')
  const contact = ['chat', 'whatsapp', 'com'].join('.')
  for (const privateText of [
    mail,
    mail.replace('@', '%40'),
    mail.replace('@', '&#64;'),
    mail.replace('@', '&#x40;'),
    mail.replace('@', '\\u0040'),
    '+62 (8' + '0'.repeat(11) + ')',
    '０８' + '０'.repeat(9),
    'NIM ' + '0'.repeat(8),
    '0'.repeat(13),
    contact,
    contact.replaceAll('.', '%2E'),
    contact.replace('.', '.\u200b'),
    ['docs', 'google', 'com'].join('.'),
    ['drive', 'google', 'com'].join('.'),
  ]) {
    a.throws(
      () => checkText(privateText, 'fixture'),
      (err) => err.message.includes('fixture') && !err.message.includes(privateText),
    )
  }
  checkText('2027-08-28 08.00 WITA. @lokaeksplora dan lokaeksplora@gmail.com.', 'kontak')
})

test('Pemindai meliputi log, lisensi, ekstensi baru, metadata, UTF-16 serta direktori build bertingkat', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'loka-cek-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const dir of ['test-results', 'docs', 'dist/assets']) mkdirSync(join(root, dir), { recursive: true })
  const brand = ['Kabinet', 'Rahman', '25'].join(' ')
  const policy = ['GBHO', 'Tahap', '6'].join(' ')
  const historical = join(root, 'docs/audit_v2_2026-12-30_public-candidate.md')
  const mail = ['contoh', 'akun.invalid'].join('@')
  writeFileSync(historical, brand + ' ' + policy)
  writeFileSync(join(root, 'dist/index.html'), 'Loka Eksplora')
  a.deepEqual(checkPublic(root), { source: 1, build: 1, media: 0 })
  for (const [file, content] of [
    ['test-results/test.log', mail],
    ['test-results/hasil.txt', brand],
    ['assets-LICENSE.txt', mail],
    ['data.csv', mail],
    ['docs/audit_v2_baru.md', policy],
    ['CONTRIBUTORS', mail],
    ['dist/assets/media.webp', mail],
    ['dist/assets/log.out', 'wOF2' + mail],
    ['dist/assets/page.map', policy],
    ['dist/assets/teks', Buffer.from('\ufeff' + mail, 'utf16le')],
    ['dist/assets/.env.local', ''],
    ['dist/assets/api', ''],
    ['dist/assets/index.html', brand],
    [mail, ''],
  ]) {
    const path = join(root, file)
    writeFileSync(path, content)
    a.throws(() => checkPublic(root))
    rmSync(path)
  }
  writeFileSync(historical, mail)
  a.throws(() => checkPublic(root), /Pola email/)
})

test('Bulan awal mengikuti hari kegiatan berjalan dan tidak meloncat ke opsi terdekat', () => {
  const rows = publicSchedule(events)
  a.equal(calendarMonth(rows, '2026-12-31'), 1)
  a.equal(calendarMonth(rows, '2027-02-05'), 2)
  a.equal(calendarMonth(rows, '2027-02-06'), 4)
  a.equal(calendarMonth(rows, '2027-04-26'), 8)
  a.equal(calendarMonth(rows, '2027-10-01'), 10)
  a.equal(calendarMonth(rows, '2028-01-01'), 12)
  const spans = [{ ...base, start: '2027-06-30' }]
  a.equal(calendarMonth(spans, '2027-06-30'), 6)
  a.equal(calendarMonth(spans, '2027-07-01'), 7)
  a.equal(calendarMonth([], '2027-07-01'), 7)
})

test('Ringkasan WITA menghitung tanggal pilihan, penundaan dan jadwal terpisah', () => {
  const paused = { ...base, option: true, status: 'Ditunda' }
  const hidden = { ...base, id: 101, show: false }
  const cancelled = { ...base, id: 102, status: 'Batal' }
  a.equal(
    calendarSummary([...events, paused, hidden, cancelled]),
    '10 jadwal · 3 opsi tanggal · 1 ditunda · WITA',
  )
  a.equal(calendarSummary([hidden, cancelled]), 'Jadwal belum tersedia · WITA')
  a.equal(calendarSummary([paused]), '1 ditunda · WITA')
})

test('Filter bulan dan hari inklusif bekerja di kedua sisi pergantian bulan', () => {
  const span = { ...base, start: '2027-01-30', end: '2027-02-02' }
  const paused = { ...span, id: 101, status: 'Ditunda', option: true }
  const rows = [span, paused, { ...span, id: 102, status: 'Batal' }]
  for (const month of [1, 2]) {
    a.deepEqual(datesInMonth(rows, month), [span, paused])
    a.deepEqual(datesInMonth(rows, month, 'pasti'), [span])
    a.deepEqual(datesInMonth(rows, month, 'ditunda'), [paused])
    a.deepEqual(datesInMonth(rows, month, 'pilihan'), [])
  }
  a.deepEqual(datesInMonth(rows, 3), [])
  for (const day of ['2027-01-30', '2027-01-31', '2027-02-01', '2027-02-02']) {
    const month = Number(day.slice(5, 7))
    a.deepEqual(datesInMonth(rows, month, 'pasti', day), [span])
    a.deepEqual(datesInMonth(rows, month + 1, 'pasti', day), [])
  }
  for (const day of ['2027-02-03', '2027-02-29', '2027-02-00'])
    a.deepEqual(datesInMonth(rows, 2, 'all', day), [])
})

test('Navigasi papan ketik tetap di tahun berjalan dan mengikuti pekan Senin sampai Minggu', () => {
  const year = Array.from({ length: 365 }, (_, i) =>
    new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10),
  )
  const months = Array.from({ length: 12 }, (_, i) => year.filter((day) => Number(day.slice(5, 7)) === i + 1))
  for (const [index, day] of year.entries()) {
    const weekday = (index + 4) % 7 // 1 Januari 2027 hari Jumat.
    for (const [key, delta] of Object.entries({
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -weekday,
      End: 6 - weekday,
    }))
      a.equal(nextDay(day, key), year[Math.max(0, Math.min(364, index + delta))])
    const monthIndex = Number(day.slice(5, 7)) - 1
    const dayIndex = Number(day.slice(8)) - 1
    for (const [key, delta] of [
      ['PageUp', -1],
      ['PageDown', 1],
    ]) {
      const target = months[monthIndex + delta]
      a.equal(nextDay(day, key), target?.[dayIndex] ?? target?.at(-1) ?? day)
    }
  }
  a.equal(nextDay('2027-02-29', 'Home'), '')
  a.equal(nextDay('2027-02-28', 'Escape'), '')
})
