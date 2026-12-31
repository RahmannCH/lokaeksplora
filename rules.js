export const months =
  'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ')
export const pad = (n) => String(n).padStart(2, '0')
export const timeZone = 'Asia/Makassar'
const witaFormat = new Intl.DateTimeFormat('id-ID', {
  timeZone,
  calendar: 'gregory',
  numberingSystem: 'latn',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
export function wita(now = new Date()) {
  const parts = Object.fromEntries(witaFormat.formatToParts(now).map(({ type, value }) => [type, value]))
  return parts.year + '-' + parts.month + '-' + parts.day
}
export const iso = (s) => {
  if (typeof s !== 'string') return ''
  const [d, m, y, extra] = s.trim().split(/\s+/)
  const day = y + '-' + pad(1 + months.indexOf(m)) + '-' + pad(d)
  return !extra && validDate(day) ? day : ''
}
export const validDate = (s) =>
  typeof s === 'string' && /^2027-\d\d-\d\d$/.test(s) && new Date(s).getUTCDate() === Number(s.slice(8))

// Kalender publik dan panel menerima tanggal di tengah rentang, termasuk bentuk singkat.
export function searchDay(value) {
  const query = value.trim().toLowerCase()
  if (validDate(query)) return query
  const match = query.match(/^(\d{1,2})\s+([a-z]+)\.?(?:\s+(\d{4}))?$/)
  if (!match) return ''
  const [, day, word, year = '2027'] = match
  const month = months.find((m) => [m, m.slice(0, 3)].some((s) => s.toLowerCase() === word))
  return month ? iso([day, month, year].join(' ')) : ''
}
export const dateStr = (s) =>
  s ? Number(s.slice(8)) + ' ' + months[Number(s.slice(5, 7)) - 1] + ' ' + s.slice(0, 4) : 'Belum ditentukan'
export const range = (e) =>
  e.start === e.end
    ? dateStr(e.start)
    : (e.start.slice(0, 7) === e.end.slice(0, 7) ? Number(e.start.slice(8)) : dateStr(e.start)) +
      '–' +
      dateStr(e.end)
export const plusOne = (s) => new Date(Date.parse(s) + 86400000).toISOString().slice(0, 10)
const statuses = new Set(['Rencana', 'Ditunda', 'Terkonfirmasi', 'Berlangsung', 'Selesai', 'Batal'])
const validID = (id) => Number.isSafeInteger(id) && id > 0
const optionalFlag = (value) => value === undefined || typeof value === 'boolean'
export function publicText(value) {
  if (typeof value !== 'string' || /[\p{Cs}\p{Cf}]/u.test(value)) return false
  const text = value.normalize('NFKC')
  if (/[<>@\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/.test(text)) return false
  if (/(?:https?|ftp|mailto|tel):|www\.|[\p{L}\d-]\.[\p{L}]{2,}(?![\p{L}\d])/iu.test(text)) return false
  const withoutDates = text.replace(/\b2027-\d\d-\d\d\b/g, (day) => (validDate(day) ? ' ' : day))
  return !/(?:\p{Nd}[\s().+/\p{Pd}]*){8}/u.test(withoutDates)
}
const optionalText = (value) => value == null || publicText(value)
export function validEvent(e) {
  return (
    typeof e?.show === 'boolean' &&
    statuses.has(e.status) &&
    validID(e.id) &&
    validID(e.pid) &&
    optionalFlag(e.option) &&
    optionalFlag(e.routine) &&
    publicText(e.name) &&
    !!e.name.trim() &&
    !/^\s*\[contoh\]/i.test(e.name) &&
    optionalText(e.desc) &&
    optionalText(e.unit) &&
    optionalText(e.cat) &&
    optionalText(e.room) &&
    validDate(e.start) &&
    validDate(e.end) &&
    e.start <= e.end
  )
}
export const isPublic = (e) => e?.show === true && e.status !== 'Batal' && validEvent(e)
export function phase(e, d = wita()) {
  if (['Batal', 'Ditunda', 'Selesai'].includes(e.status)) return e.status
  if (e.option) return 'Opsi tanggal'
  if (e.end < d) return 'Lewat'
  if (e.start > d) return 'Mendatang'
  return e.status === 'Rencana' ? 'Tanggal rencana' : 'Berlangsung'
}
const byDate = (a, b) => a.start.localeCompare(b.start) || a.id - b.id
const active = (e) => e.status !== 'Ditunda' && e.status !== 'Selesai'
const hasDate = (e) => !e.option && e.status !== 'Ditunda'
export const canExport = (e) => isPublic(e) && hasDate(e)
export const upcoming = (events, day = wita()) =>
  uniquePublicRows(events)
    .filter((e) => !e.option && active(e) && e.end >= day)
    .sort(byDate)
export function dateFilter(e, mode) {
  if (!isPublic(e)) return false
  if (mode === 'all') return true
  if (e.status === 'Ditunda') return mode === 'ditunda'
  return mode === (e.option ? 'pilihan' : 'pasti')
}
function uniquePublicRows(records) {
  const rows = records.filter(isPublic)
  const seen = new Set()
  const duplicates = new Set()
  for (const { id } of rows) {
    if (seen.has(id)) duplicates.add(id)
    seen.add(id)
  }
  return rows.filter((e) => !duplicates.has(e.id))
}
export function publicSchedule(records) {
  return uniquePublicRows(records)
    .map((e) => ({
      id: e.id,
      pid: e.pid,
      name: e.name.trim(),
      desc: e.desc?.trim() ?? '',
      unit: e.unit?.trim() ?? '',
      start: e.start,
      end: e.end,
      cat: e.cat?.trim() ?? '',
      status: e.status,
      show: true,
      routine: e.routine === true,
      option: e.option === true,
      color: eventColor(e),
      room: e.room?.trim() ?? '',
      lead: e.unit?.trim() ?? '',
    }))
    .sort(byDate)
}
export function programSchedule(p, events) {
  const rows = uniquePublicRows(events).filter((e) => e.pid === p.id)
  const current = rows.filter(active)
  if (current.length) return current.every((e) => e.option) ? 'Opsi tanggal, belum pasti' : 'Sudah terjadwal'
  if (rows.some((e) => e.status === 'Ditunda')) return 'Ditunda'
  if (rows.length) return 'Selesai'
  return p.status === 'Berjalan sepanjang 2027' ? p.status : 'Belum dijadwalkan'
}
export const categoryColors = {
  Rekrutmen: '#134192',
  'Rapat dan Sidang': '#ef8129',
  Kaderisasi: '#1f9963',
  'Program Kerja': '#1586d8',
}
export function eventColor(e) {
  // Nilai null menghapus warna khusus. Salinan publik hanya membawa warna hasil akhir.
  const custom = Object.hasOwn(e, 'colorCustom') ? e.colorCustom : e.color
  return [custom, categoryColors[e.cat], '#697486'].find(
    (v) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v),
  )
}
export function conflicts(e, events) {
  if (!isPublic(e) || !active(e)) return []
  return uniquePublicRows(events)
    .filter(
      (o) =>
        active(o) &&
        o.id !== e.id &&
        e.start <= o.end &&
        e.end >= o.start &&
        !(e.option && o.option && o.pid === e.pid) &&
        !(e.routine && o.routine),
    )
    .map((o) => ({ o, tags: [e.routine || o.routine ? 'Boleh bersamaan' : 'Bentrok utama'] }))
}
const calendarText = (s) => s.replace(/[\\,;]/g, '\\$&').replace(/\r\n?|\n/g, '\\n')
const encoder = new TextEncoder()
function foldLine(row) {
  let line = ''
  let size = 0
  for (const ch of row) {
    const n = encoder.encode(ch).length
    if (size + n > 75) {
      line += '\r\n '
      size = 1
    }
    size += n
    line += ch
  }
  return line
}
function eventLines(e, stamp) {
  const location = /^(?:belum ditentukan|belum dikonfirmasi|lokasi menyusul|menyusul)?\.?$/i.test(e.room)
    ? []
    : ['LOCATION:' + calendarText(e.room)]
  const note = e.status === 'Rencana' ? 'Tanggal masih berupa rencana.' : 'Status kegiatan: ' + e.status + '.'
  const description = [e.desc, note, 'Periksa kembali jam (WITA) dan lokasi di Agenda HIMAKOM 2027.']
    .filter(Boolean)
    .join('\n')
  return [
    'BEGIN:VEVENT',
    'UID:loka-2027-' + e.id + '@himakom.invalid',
    'DTSTAMP:' + stamp,
    'DTSTART;VALUE=DATE:' + e.start.replaceAll('-', ''),
    'DTEND;VALUE=DATE:' + plusOne(e.end).replaceAll('-', ''),
    'SUMMARY:' + calendarText(e.name),
    ...location,
    'DESCRIPTION:' + calendarText(description),
    e.status === 'Rencana' ? 'STATUS:TENTATIVE' : 'STATUS:CONFIRMED',
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
  ]
}
export function icsCalendar(records) {
  const rows = publicSchedule(records).filter(hasDate)
  if (!rows.length) throw Error('Jadwal belum pasti')
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HIMAKOM//Loka Eksplora//ID',
    ...rows.flatMap((e) => eventLines(e, stamp)),
    'END:VCALENDAR',
    '',
  ]
    .map(foldLine)
    .join('\r\n')
}
export const ics = (e) => icsCalendar([e])
