export const months =
  'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ')
export const pad = (n) => String(n).padStart(2, '0')
export const wita = (now = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Makassar' }).format(now)
export const iso = (s) => {
  const [d, m, y] = s.split(' ')
  return y + '-' + pad(1 + months.indexOf(m)) + '-' + pad(d)
}
export const validDate = (s) =>
  /^2027-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s
export const dateStr = (s) =>
  s ? Number(s.slice(8)) + ' ' + months[Number(s.slice(5, 7)) - 1] + ' ' + s.slice(0, 4) : 'Belum ditentukan'
export const range = (e) =>
  e.start === e.end
    ? dateStr(e.start)
    : (e.start.slice(0, 7) === e.end.slice(0, 7) ? Number(e.start.slice(8)) : dateStr(e.start)) +
      '–' +
      dateStr(e.end)
export const plusOne = (s) => new Date(Date.parse(s) + 86400000).toISOString().slice(0, 10)
export const isPublic = (e) =>
  e.show === true &&
  ['Rencana', 'Ditunda', 'Terkonfirmasi', 'Berlangsung', 'Selesai'].includes(e.status) &&
  typeof e.name === 'string' &&
  e.name.trim().length > 0 &&
  !e.name.startsWith('[CONTOH]') &&
  validDate(e.start) &&
  validDate(e.end) &&
  e.start <= e.end
export const phase = (e, d = wita()) =>
  ['Batal', 'Ditunda'].includes(e.status)
    ? e.status
    : e.option
      ? 'Opsi tanggal'
      : e.end < d
        ? 'Lewat'
        : e.start > d
          ? 'Mendatang'
          : 'Berlangsung'
export const upcoming = (events, day = wita()) =>
  events
    .filter((e) => isPublic(e) && !e.option && e.status !== 'Ditunda' && e.end >= day)
    .sort((a, b) => a.start.localeCompare(b.start))
export const dateFilter = (e, mode) =>
  mode === 'all' ||
  (mode === 'pilihan' && e.option) ||
  (mode === 'pasti' && !e.option && e.status !== 'Ditunda') ||
  (mode === 'ditunda' && e.status === 'Ditunda')
export function publicSchedule(records) {
  return records
    .filter(isPublic)
    .map((e) => ({
      id: e.id,
      pid: e.pid,
      name: e.name,
      desc: e.desc,
      unit: e.unit,
      start: e.start,
      end: e.end,
      cat: e.cat,
      status: e.status,
      show: true,
      routine: e.routine === true,
      option: e.option === true,
      color: eventColor(e),
      room: e.room,
      lead: e.unit,
    }))
    .sort((a, b) => a.start.localeCompare(b.start) || a.id - b.id)
}
export function programSchedule(p, events) {
  const rows = events.filter((e) => e.pid === p.id && isPublic(e))
  const current = rows.filter((e) => e.status !== 'Ditunda')
  if (current.length) return current.every((e) => e.option) ? 'Opsi tanggal, belum pasti' : 'Sudah terjadwal'
  if (rows.length) return 'Ditunda'
  return p.status === 'Berjalan sepanjang 2027' ? p.status : 'Belum dijadwalkan'
}
// Custom color outranks category; only six-digit hex is accepted before CSS interpolation.
export const categoryColors = {
  Rekrutmen: '#134192',
  'Rapat dan Sidang': '#ef8129',
  Kaderisasi: '#1f9963',
  'Program Kerja': '#1586d8',
}
export function eventColor(e) {
  return [e.colorCustom, e.color, categoryColors[e.cat], '#697486'].find(
    (v) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v),
  )
}
export function conflicts(e, events) {
  if (!validDate(e.start) || !validDate(e.end) || e.start > e.end || ['Batal', 'Ditunda'].includes(e.status))
    return []
  return events
    .filter(
      (o) =>
        o.id !== e.id &&
        validDate(o.start) &&
        validDate(o.end) &&
        o.start <= o.end &&
        e.start <= o.end &&
        e.end >= o.start &&
        !['Batal', 'Ditunda'].includes(o.status) &&
        !(e.option && o.option && e.pid && o.pid === e.pid) &&
        !(e.routine && o.routine),
    )
    .map((o) => ({ o, tags: [e.routine || o.routine ? 'Boleh bersamaan' : 'Bentrok utama'] }))
}
export function ics(e) {
  if (!isPublic(e) || e.option || e.status === 'Ditunda') throw Error('Jadwal belum pasti')
  const clean = (s) =>
    s
      .replace(/\\/g, '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/[,;]/g, (c) => '\\' + c)
  const rows = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HIMAKOM//Loka Eksplora//ID',
    'BEGIN:VEVENT',
    'UID:loka-2027-' + e.id + '@himakom.invalid',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
    'DTSTART;VALUE=DATE:' + e.start.replaceAll('-', ''),
    'DTEND;VALUE=DATE:' + plusOne(e.end).replaceAll('-', ''),
    'SUMMARY:' + clean(e.name),
    'LOCATION:' + clean(e.room || 'Belum dikonfirmasi'),
    'DESCRIPTION:Pratinjau HIMAKOM 2027. Periksa kembali jam dan tempat.',
    'STATUS:TENTATIVE',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
  return rows
    .map((row) => {
      let line = '',
        size = 0
      for (const ch of row) {
        let n = new TextEncoder().encode(ch).length
        if (size + n > 74) {
          line += '\r\n '
          size = 1
        }
        size += n
        line += ch
      }
      return line
    })
    .join('\r\n')
}
