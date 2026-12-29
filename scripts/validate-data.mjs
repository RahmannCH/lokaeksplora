import assert from 'node:assert/strict'
import { events } from '../events.js'
import { programs } from '../programs.js'
import { departments } from '../departments.js'
import { validDate, isPublic, eventColor } from '../rules.js'
assert.equal(programs.length, 49)
assert.deepEqual(
  departments.map((d) => d.key),
  ['HR', 'PSDM', 'ORSE', 'SOSMA', 'KOMINFO', 'HARMONI', 'PADI'],
)
assert.equal(new Set(programs.map((x) => x.id)).size, 49)
assert.equal(new Set(events.map((x) => x.id)).size, events.length)
assert.equal(events.filter((x) => x.pid === 1 && x.cat === 'Rekrutmen' && isPublic(x)).length, 5)
assert.deepEqual(
  events.filter((x) => x.pid === 2 && x.option && isPublic(x)).map((x) => [x.start, x.end]),
  [
    ['2027-02-27', '2027-02-28'],
    ['2027-03-27', '2027-03-28'],
    ['2027-04-03', '2027-04-04'],
  ],
)
assert(
  events.every(
    (x) =>
      validDate(x.start) &&
      validDate(x.end) &&
      x.start <= x.end &&
      programs.some((y) => y.id === x.pid) &&
      eventColor(x),
  ),
)
assert.equal(programs[43].name, 'Imagine Week of HIMAKOM')
assert.equal(programs[45].name, 'HIMAKOM Tech Club')
console.log('Valid: 49 proker, 7 departemen, 5 OPREC Rekrutmen, 3 alternatif MUKER.')
