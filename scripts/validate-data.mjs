import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { events } from '../events.js'
import { programs } from '../programs.js'
import { departments } from '../departments.js'
import { validEvent, eventColor, publicSchedule } from '../rules.js'

const calendar2027 = [
  [1, 1, '2027-01-05', '2027-01-15'],
  [2, 1, '2027-01-16', '2027-01-29'],
  [3, 1, '2027-01-30', '2027-01-31'],
  [4, 1, '2027-02-01', '2027-02-01'],
  [5, 1, '2027-02-05', '2027-02-05'],
  [6, 2, '2027-02-27', '2027-02-28'],
  [7, 2, '2027-03-27', '2027-03-28'],
  [8, 2, '2027-04-03', '2027-04-04'],
  [9, 25, '2027-04-24', '2027-04-25'],
  [10, 23, '2027-08-21', '2027-08-21'],
  [11, 23, '2027-08-28', '2027-08-28'],
  [12, 23, '2027-09-11', '2027-09-11'],
  [13, 23, '2027-09-25', '2027-09-26'],
]

export function validateData(records = events) {
  const byID = new Map(programs.map((p) => [p.id, p]))
  const unitKeys = departments.map((d) => d.key)
  const published = publicSchedule(records)
  const text = (v) => typeof v === 'string' && v.trim().length > 0
  assert.equal(programs.length, 49)
  assert.equal(byID.size, programs.length, 'ID program ganda')
  assert.deepEqual(unitKeys, ['HR', 'PSDM', 'ORSE', 'SOSMA', 'KOMINFO', 'HARMONI', 'PADI'])
  assert.deepEqual(
    new Set(programs.map((p) => p.unit)),
    new Set(['Pengurus Inti', 'Wakil Ketua', 'Sekretaris Umum', 'Bendahara Umum', ...unitKeys]),
  )
  for (const d of departments) assert(text(d.name) && text(d.roles), 'Informasi departemen ' + d.key)
  for (const p of programs) {
    assert(Number.isSafeInteger(p.id) && p.id > 0, 'ID program tidak valid')
    assert([p.name, p.desc, p.field].every(text), 'Informasi program ' + p.id)
  }
  assert.equal(byID.get(4)?.status, 'Berjalan sepanjang 2027', 'Kalender HIMAKOM berjalan setahun')
  assert.deepEqual(
    programs
      .filter((p) => p.unit === 'Wakil Ketua')
      .map((p) => p.name)
      .sort(),
    ['Internal Connections and Resource Control (ICRC)', 'Kalender HIMAKOM'],
  )
  assert.equal(byID.get(44)?.name, 'Imagine Week of HIMAKOM')
  assert.equal(byID.get(46)?.name, 'HIMAKOM Tech Club')
  assert.match(byID.get(19)?.desc, /PDH \(Pakaian Dinas Harian\)/)
  assert.match(byID.get(19)?.desc, /KTA \(Kartu Tanda Anggota\)/)

  assert.equal(new Set(records.map((x) => x.id)).size, records.length, 'ID agenda ganda')
  for (const e of records) {
    const label = 'Agenda ' + e.id
    assert(validEvent(e), label + ' tidak sesuai kontrak jadwal')
    assert(byID.has(e.pid), label + ' tidak mempunyai program')
    assert.equal(e.unit, byID.get(e.pid).unit, label + ' berada di unit yang berbeda dari programnya')
    assert(text(e.cat) && text(e.desc), label + ' perlu kategori dan deskripsi')
    for (const color of [e.color, e.colorCustom]) {
      if (color != null) assert.match(color, /^#[0-9a-f]{6}$/i, label + ' mempunyai warna tidak valid')
    }
    if (e.colorCustom) assert.equal(eventColor(e), e.colorCustom, label + ' harus memakai warna khusus')
  }
  assert.equal(published.length, records.filter((e) => e.show && e.status !== 'Batal').length)
  const lockedPrograms = new Set(calendar2027.map((row) => row[1]))
  const locked = records.filter((e) => lockedPrograms.has(e.pid)).sort((a, b) => a.id - b.id)
  assert.deepEqual(
    locked.map(({ id, pid, start, end }) => [id, pid, start, end]),
    calendar2027,
    'Rentang tanggal atau ID berbeda dari Kalender HIMAKOM 2027',
  )
  assert(
    locked.filter((e) => e.pid === 1).every((e) => e.cat === 'Rekrutmen'),
    'Kategori OPREC harus Rekrutmen',
  )
  assert(
    locked.every((e) => !e.routine && e.option === (e.pid === 2)),
    'Pada 13 agenda awal hanya MUKER yang berupa opsi dan tidak ada kegiatan rutin',
  )
  return published.length
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(
    'Valid: 49 proker, 7 departemen, ' +
      validateData() +
      ' agenda publik. Rentang OPREC, MUKER, Training Organization dan LKMM sesuai Kalender HIMAKOM 2027.',
  )
}
