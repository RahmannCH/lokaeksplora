import { dateFilter, validDate, pad, wita, upcoming, months, range, searchDay } from './rules.js'

export function readSaved(value, programs) {
  try {
    const data = JSON.parse(value || '[]')
    const ids = new Set(programs.map((p) => p.id))
    return Array.isArray(data) ? [...new Set(data.filter((id) => ids.has(id)))] : []
  } catch {
    return []
  }
}

export function calendarMonth(events, date = wita()) {
  const next = upcoming(events, date)[0]
  if (next) return Number((next.start < date ? date : next.start).slice(5, 7))
  return validDate(date) ? Number(date.slice(5, 7)) : date > '2027-12-31' ? 12 : 1
}

export function calendarSummary(events) {
  const count = (type) => events.filter((e) => dateFilter(e, type)).length
  const labels = []
  const active = count('pasti')
  const options = count('pilihan')
  const postponed = count('ditunda')
  if (active) labels.push(active + ' jadwal')
  if (options) labels.push(options + ' opsi tanggal')
  if (postponed) labels.push(postponed + ' ditunda')
  return (labels.join(' · ') || 'Jadwal belum tersedia') + ' · WITA'
}

export function datesInMonth(events, month, filter = 'all', day = '') {
  const prefix = '2027-' + pad(month)
  return events.filter((e) => {
    if (!dateFilter(e, filter)) return false
    if (day) return day.startsWith(prefix + '-') && validDate(day) && e.start <= day && e.end >= day
    return e.start.slice(0, 7) <= prefix && e.end.slice(0, 7) >= prefix
  })
}

// Hari berpindah per baris tujuh kolom. PageUp dan PageDown mempertahankan tanggal
// selama tanggal itu tersedia di bulan tujuan.
export function nextDay(value, key) {
  if (!validDate(value)) return ''
  const d = new Date(value + 'T00:00:00Z')
  const weekday = (d.getUTCDay() + 6) % 7
  const move = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday }
  if (Object.hasOwn(move, key)) {
    d.setUTCDate(d.getUTCDate() + move[key])
  } else if (key === 'PageUp' || key === 'PageDown') {
    const old = d.getUTCDate()
    const to = d.getUTCMonth() + (key === 'PageUp' ? -1 : 1)
    if (to < 0 || to > 11) return value
    d.setUTCMonth(to, Math.min(old, new Date(Date.UTC(2027, to + 1, 0)).getUTCDate()))
  } else return ''
  const date = d.toISOString().slice(0, 10)
  return date < '2027-01-01' ? '2027-01-01' : date > '2027-12-31' ? '2027-12-31' : date
}

const normalized = (value) =>
  String(value ?? '')
    .normalize('NFKD')
    .toLowerCase()
    .replace(/\p{Mark}/gu, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
    .trim()
const aliases = {
  1: 'pendaftaran rekrutmen open recruitment oprec',
  2: 'muker musyawarah kerja',
  3: 'icrc',
  19: 'pdh kta',
  23: 'lkmm pd latih kepemimpinan manajemen mahasiswa',
  25: 'to',
  30: 'pmb',
  44: 'imwe',
  46: 'htc',
}
export function containsWords(query, ...values) {
  const terms = normalized(query).split(' ').filter(Boolean)
  if (!terms.length) return !String(query).trim()
  const full = normalized(values.join(' '))
  const words = new Set(full.split(' '))
  return terms.every((word) => (word.length <= 2 ? words.has(word) : full.includes(word)))
}
export function programMatch(p, query, departments, events) {
  const day = searchDay(query)
  if (day) return events.some((e) => e.pid === p.id && e.start <= day && day <= e.end)
  return containsWords(
    query,
    p.name,
    p.desc,
    p.field,
    p.unit,
    aliases[p.id],
    departments.find((d) => d.key === p.unit)?.name,
    ...events.filter((e) => e.pid === p.id).map(eventTerms),
  )
}
export function eventTerms(e) {
  const start = Number(e.start.slice(5, 7))
  const end = Number(e.end.slice(5, 7))
  return [
    e.name,
    e.cat,
    e.unit,
    e.room,
    e.desc,
    range(e),
    aliases[e.pid],
    ...months.slice(start - 1, end),
  ].join(' ')
}

// ID pada tautan publik harus berupa bilangan bulat positif, tanpa notasi alternatif.
export function routeParts(hash) {
  const [path, params] = hash.replace(/^#/, '').split('?')
  const [key, id, ...rest] = path.split('/')
  const valid = /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) && !rest.length
  return {
    key: key || 'beranda',
    id: id === undefined ? '' : valid ? id : 'invalid',
    params: new URLSearchParams(params),
  }
}
