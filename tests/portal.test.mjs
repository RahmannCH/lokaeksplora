import test from 'node:test'
import assert from 'node:assert/strict'
import { programs } from '../programs.js'
import { departments } from '../departments.js'
import { events } from '../events.js'
import { publicSchedule, searchDay } from '../rules.js'
import {
  calendarMonth,
  calendarSummary,
  containsWords,
  datesInMonth,
  eventTerms,
  nextDay,
  programMatch,
  readSaved,
  routeParts,
} from '../portal-state.js'

const schedule = publicSchedule(events)
const ids = (rows) => rows.map((row) => row.id)

test('Tersimpan hanya memakai ID numerik yang dikenal, sesuai urutan penambahan', () => {
  for (const data of [null, '', '{', 'null', '1', '{}', '"1"', 'false']) {
    assert.deepEqual(readSaved(data, programs), [])
  }
  assert.deepEqual(readSaved('[23,1,23,0,-1,1.5,"2",{},null,999,2]', programs), [23, 1, 2])
})

test('Bulan awal mengikuti kegiatan terdekat, melewati pilihan dan jadwal tertunda', () => {
  assert.equal(calendarMonth(schedule, '2026-12-30'), 1)
  assert.equal(calendarMonth(schedule, '2027-02-06'), 4)
  assert.equal(calendarMonth(schedule, '2027-04-25'), 4)
  assert.equal(calendarMonth(schedule, '2027-04-26'), 8)
  assert.equal(calendarMonth(schedule, '2027-10-25'), 10)
  assert.equal(calendarMonth([], '2028-01-01'), 12)
  const items = schedule.map((e) => (e.pid === 1 ? { ...e, status: 'Ditunda' } : e))
  assert.equal(calendarMonth(items, '2027-01-05'), 4)
})

test('Agenda lintas bulan terlihat selama berlangsung dan hanya muncul sekali di ringkasan', () => {
  const item = { ...schedule[0], start: '2027-03-30', end: '2027-05-02' }
  for (const month of [3, 4, 5]) {
    assert.equal(calendarMonth([item], '2027-0' + month + '-01'), month)
    assert.deepEqual(datesInMonth([item], month), [item])
  }
  for (const date of ['2027-03-30', '2027-04-16', '2027-05-02']) {
    assert.deepEqual(datesInMonth([item], Number(date.slice(5, 7)), 'pasti', date), [item])
  }
  for (const date of ['2027-03-29', '2027-04-31', '2027-05-03']) {
    assert.deepEqual(datesInMonth([item], Number(date.slice(5, 7)), 'all', date), [])
  }
  assert.deepEqual(datesInMonth([item], 3, 'all', '2027-04-02'), [])
  assert.equal(calendarSummary([item]), '1 jadwal · WITA')
  assert(containsWords('maret april mei', eventTerms(item)))
})

test('Opsi yang ditunda tidak dihitung dua kali, batal dan tersembunyi dikeluarkan', () => {
  const rows = [
    { ...schedule[0], status: 'Batal' },
    { ...schedule[1], show: false },
    { ...schedule[5], status: 'Ditunda' },
    schedule[6],
  ]
  assert.equal(calendarSummary(schedule), '10 jadwal · 3 opsi tanggal · WITA')
  assert.equal(calendarSummary(rows), '1 opsi tanggal · 1 ditunda · WITA')
  assert.equal(calendarSummary(rows.slice(0, 2)), 'Jadwal belum tersedia · WITA')
  assert.deepEqual(datesInMonth(rows, 1), [])
  assert.deepEqual(datesInMonth(rows, 2, 'pilihan'), [])
  assert.deepEqual(ids(datesInMonth(rows, 2, 'ditunda')), [6])
  assert.deepEqual(ids(datesInMonth(rows, 3, 'pilihan', '2027-03-28')), [7])
})

test('Panah dan navigasi pekan mengikuti Senin sampai Minggu sepanjang tahun 2027', () => {
  const year = Array.from({ length: 365 }, (_, i) =>
    new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10),
  )
  year.forEach((date, i) => {
    const weekday = (4 + i) % 7 // 1 Januari 2027 jatuh pada Jumat.
    const delta = {
      ArrowUp: -7,
      ArrowDown: 7,
      ArrowLeft: -1,
      ArrowRight: 1,
      Home: -weekday,
      End: 6 - weekday,
    }
    for (const [key, offset] of Object.entries(delta)) {
      assert.equal(nextDay(date, key), year[Math.max(0, Math.min(364, i + offset))], date + ' ' + key)
    }
  })
})

test('PageUp dan PageDown menyesuaikan panjang bulan tanpa keluar dari periode', () => {
  assert.equal(nextDay('2027-01-31', 'PageDown'), '2027-02-28')
  assert.equal(nextDay('2027-03-29', 'PageUp'), '2027-02-28')
  assert.equal(nextDay('2027-05-31', 'PageUp'), '2027-04-30')
  assert.equal(nextDay('2027-10-07', 'PageDown'), '2027-11-07')
  assert.equal(nextDay('2027-12-18', 'PageDown'), '2027-12-18')
  assert.equal(nextDay('2027-01-07', 'PageUp'), '2027-01-07')
  assert.equal(nextDay('2027-02-29', 'ArrowUp'), '')
  assert.equal(nextDay('2027-01-01', 'Enter'), '')
  assert.equal(nextDay('2027-01-01', 'constructor'), '')
})

test('Pencarian menemukan hari di dalam rentang dan membedakan angka dari tanggal yang lengkap', () => {
  for (const day of ['7 Januari', ' 07 JANUARI 2027 ', '7 Jan.', '2027-01-07']) {
    assert.equal(searchDay(day), '2027-01-07')
    assert.deepEqual(ids(programs.filter((p) => programMatch(p, day, departments, schedule))), [1])
  }
  for (const query of ['7', '2 pilihan', '32 Jan', '29 Feb', '7 Jan 2028', '2027-04-31'])
    assert.equal(searchDay(query), '')
  assert.equal(searchDay('26 Sep 2027'), '2027-09-26')
  const found = (q) => ids(programs.filter((p) => programMatch(p, q, departments, schedule)))
  assert.deepEqual(found('26 September'), [23])
  assert.deepEqual(found('27 September'), [])
  assert.deepEqual(found('1 Jan'), [])
})

test('Pencarian menggabungkan alias, unit, deskripsi, jenis kegiatan, tempat dan bulan', () => {
  const search = (q) => ids(programs.filter((p) => programMatch(p, q, departments, schedule)))
  for (const [q, id] of [
    ['Rekrutmen Daring Januari', 1],
    ['Musyawarah kerja April', 2],
    ['PDH / KTA', 19],
    ['latih kepemimpinan September', 23],
    ['TO', 25],
    ['Imwe', 44],
    ['htc PADI', 46],
    ['PKM akademik', 47],
  ]) {
    assert.deepEqual(search(q), [id], q)
  }
  assert.deepEqual(search('hr'), ids(programs.filter((p) => p.unit === 'HR')))
  assert.deepEqual(search('TO Januari'), [])
  assert.deepEqual(search('   '), ids(programs))
  assert.deepEqual(search('!?'), [])
  assert(containsWords('Teknologi, RELASI', 'Rélasi dan teknologi'))
  assert(!containsWords('TO', 'kantor'))
})

test('Tautan program dan agenda hanya menerima ID bulat positif dalam bentuk baku', () => {
  assert.equal(routeParts('').key, 'beranda')
  assert.equal(routeParts('#program').id, '')
  assert.equal(routeParts('#program?unit=Wakil%20Ketua').params.get('unit'), 'Wakil Ketua')
  const route = routeParts('#agenda/6?tanggal=2027-02-27&status=pilihan')
  assert.equal(route.id, '6')
  assert.equal(route.params.get('status'), 'pilihan')
  assert.equal(route.params.get('tanggal'), '2027-02-27')
  for (const bad of ['', '01', '0', '-1', '+1', '1.0', '1e0', '1/extra', '2/', '%31', '9'.repeat(19)]) {
    assert.equal(routeParts('#agenda/' + bad).id, 'invalid', bad)
  }
})
