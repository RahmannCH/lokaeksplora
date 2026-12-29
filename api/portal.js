import { events } from '../events.js'
import { programs } from '../programs.js'
import { publicSchedule, programSchedule } from '../rules.js'

export function portal(rows = events, news = []) {
  const published = publicSchedule(rows)
  return {
    version: 1,
    timezone: 'Asia/Makassar',
    events: published,
    programs: programs.map(({ id, name, unit, field, desc, status }) => ({
      id,
      name,
      unit,
      field,
      desc,
      status: programSchedule({ id, status }, published),
    })),
    news: news.filter((n) => n.state === 'tayang').map((n) => ({ id: n.id, name: n.title, desc: n.body })),
  }
}

// On a static release this endpoint only reads the reviewed snapshot.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Allow', 'GET')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Hanya GET.' })
  return res.status(200).json(portal())
}
