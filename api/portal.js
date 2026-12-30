import { events } from '../events.js'
import { programs } from '../programs.js'
import { publicSchedule, programSchedule, timeZone } from '../rules.js'
import { exampleError } from '../lib/example-text.mjs'

const unitsByProgram = new Map(programs.map((p) => [p.id, p.unit]))

export function portal(rows = events, news = []) {
  // Terapkan batas relasi pid dan unit yang sama dengan kunci asing SQL pada rilis statis.
  const published = publicSchedule(rows).filter((e) => unitsByProgram.get(e.pid) === e.unit)
  return {
    version: 1,
    timezone: timeZone,
    events: published,
    programs: programs.map(({ id, name, unit, field, desc, status }) => ({
      id,
      name,
      unit,
      field,
      desc,
      status: programSchedule({ id, status }, published),
    })),
    news: news
      .filter(
        (n) =>
          n?.state === 'tayang' &&
          Number.isSafeInteger(n.id) &&
          n.id > 0 &&
          !exampleError('title', n.title) &&
          !exampleError('body', n.body),
      )
      .map((n) => ({ id: n.id, name: n.title, desc: n.body })),
  }
}

// On a static release this endpoint only reads the reviewed snapshot.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Allow', 'GET')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Hanya GET.' })
  return res.status(200).json(portal())
}
