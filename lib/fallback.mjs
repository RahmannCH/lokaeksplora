import { programSchedule, publicSchedule, range } from '../rules.js'

const item = (text) =>
  '<li>' + text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;') + '</li>'

export function renderFallback(template, { events, programs }) {
  const agenda = /<h2>Agenda 2027<\/h2>\s*<ul>[\s\S]*?<\/ul>/g
  const directory = /<h2>Direktori program<\/h2>\s*<ol>[\s\S]*?<\/ol>/g
  if (template.match(agenda)?.length !== 1 || template.match(directory)?.length !== 1)
    throw new Error('Periksa blok agenda dan direktori di index.html.')

  const published = publicSchedule(events)
  const dates = published
    .map((e) => {
      const state = e.status === 'Ditunda' ? 'Ditunda · Tanggal awal' : e.option ? 'Opsi' : e.status
      return item(range(e) + ' · ' + e.name + ' · ' + state)
    })
    .join('')
  const entries = programs
    .map((p) => item(p.name + ' · ' + p.unit + ' · ' + programSchedule(p, published)))
    .join('')
  return template
    .replace(
      agenda,
      () => '<h2>Agenda 2027</h2><ul>' + (dates || item('Belum ada agenda yang bisa ditampilkan.')) + '</ul>',
    )
    .replace(
      directory,
      () => '<h2>Direktori program</h2><ol>' + (entries || item('Belum ada program.')) + '</ol>',
    )
}
