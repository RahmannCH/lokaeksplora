import test from 'node:test'
import a from 'node:assert/strict'
import { events } from '../events.js'
import { publicSchedule, programSchedule, dateFilter } from '../rules.js'
import { wita, phase, isPublic, upcoming, ics, conflicts, eventColor, validDate } from '../rules.js'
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
  a.equal(wita(new Date('2027-01-04T15:59:59Z')), '2027-01-04')
  a.equal(wita(new Date('2027-01-04T16:00:00Z')), '2027-01-05')
})
test('Semua MUKER dan OPREC tetap terhubung', () => {
  a.equal(events.filter((e) => e.option && e.pid === 2 && isPublic(e)).length, 3)
  a.equal(events.filter((e) => e.pid === 1 && e.cat === 'Rekrutmen').length, 5)
})
test('Status dan publikasi', () => {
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
test('Filter tanggal memisahkan opsi dan jadwal yang ditunda', () => {
  a.ok(dateFilter({ ...base, option: true }, 'pilihan'))
  a.ok(!dateFilter({ ...base, status: 'Ditunda' }, 'pasti'))
  a.ok(dateFilter({ ...base, status: 'Ditunda' }, 'ditunda'))
})
test('Rentang berbagi hari terakhir terdeteksi, esok tidak', () => {
  a.deepEqual(check({ end: '2027-07-10' }, { start: '2027-07-10', end: '2027-07-12' }), ['Bentrok utama'])
  a.deepEqual(check({ end: '2027-07-10' }, { start: '2027-07-11', end: '2027-07-12' }), [])
})
