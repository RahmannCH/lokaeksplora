import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { programs } from '../programs.js'
import { departments } from '../departments.js'
import { events } from '../events.js'
import { conflicts } from '../rules.js'
import { portal } from '../api/portal.js'
import { exampleError, plainText } from './example-text.mjs'

export const units = [...new Set(programs.map((p) => p.unit))]
export const depts = departments.map((d) => d.key)
export const guest = { role: 'tamu' }
export const permissions = {
  pusat: ['inbox', 'schedule', 'news', 'history', 'moderate'],
  kalender: ['schedule'],
  rekrutmen: ['inbox'],
  redaksi: ['news'],
  unit: ['inbox'],
}
export class Failure extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
export const check = (condition, status = 422, msg = 'Periksa isian formulir.') => {
  if (!condition) throw new Failure(status, msg)
}
export const allowed = (actor, section) =>
  Object.hasOwn(permissions, actor.role) && permissions[actor.role].includes(section)

function text(field, value) {
  const error = exampleError(field, value)
  check(!error, 422, error)
  return plainText(value)
}

async function initialize(db) {
  for (const file of ['schema_v2_2026-12-30_local.sql', 'schema_v3_2026-12-30_integritas.sql'])
    await db.exec(await readFile(new URL('../supabase/' + file, import.meta.url), 'utf8'))
  await db.transaction(async (tx) => {
    for (const u of units) await tx.query('insert into loka.units values ($1,$2)', [u, depts.includes(u)])
    for (const p of programs)
      await tx.query('insert into loka.programs values ($1,$2,$3)', [p.id, p.unit, p.name])
    for (const e of events)
      await tx.query('insert into loka.schedule (id,pid,unit,begins,ends,state) values ($1,$2,$3,$4,$5,$6)', [
        e.id,
        e.pid,
        e.unit,
        e.start,
        e.end,
        e.status,
      ])
  })
}

export async function database() {
  const db = await PGlite.create()
  try {
    await initialize(db)
  } catch (error) {
    await db.close()
    throw error
  }
  const as = (actor, fn, verifySession) =>
    db.transaction(async (tx) => {
      check(actor.role === 'tamu' || Object.hasOwn(permissions, actor.role), 403, 'Peran tidak tersedia.')
      check(actor.role === 'unit' ? depts.includes(actor.unit) : !actor.unit, 403, 'Unit tidak sesuai.')
      await tx.exec('set local role loka_server')
      await tx.query("select set_config('loka.actor',$1,true),set_config('loka.unit',$2,true)", [
        actor.role,
        actor.unit || '',
      ])
      verifySession?.()
      const result = await fn(tx)
      // Sesi bisa berakhir ketika transaksi sedang menunggu atau menulis.
      verifySession?.()
      return result
    })
  const details = new Map(events.map((e) => [e.id, e]))
  async function schedule(tx, admin = false) {
    const { rows } = await tx.query(`
      select id, pid, unit, to_char(begins,'YYYY-MM-DD') as start,
        to_char(ends,'YYYY-MM-DD') as "end", state as status
        ${admin ? ", revision, loka.next_states('schedule',state) as transitions" : ''}
      from loka.schedule order by begins,id`)
    return rows.map((r) => ({ ...details.get(r.id), ...r }))
  }
  return {
    close: () => db.close(),
    as,
    snapshot: () =>
      as(guest, async (tx) =>
        portal(
          await schedule(tx),
          (await tx.query("select id,title,body,state from loka.news where state='tayang' order by id desc"))
            .rows,
        ),
      ),
    inbox: ({ id, kind, unit, nick, msg }) =>
      as(guest, async (tx) => {
        await tx.query('insert into loka.inbox(id,kind,unit,nickname,message) values ($1,$2,$3,$4,$5)', [
          id,
          kind,
          unit,
          text(kind === 'oprec' ? 'oprecNick' : 'nick', nick),
          text('msg', msg),
        ])
        return { id }
      }),
    overview: (actor, verifySession) =>
      as(
        actor,
        async (tx) => {
          check(Object.hasOwn(permissions, actor.role), 403, 'Akses tidak diizinkan.')
          const data = { role: actor.role, unit: actor.unit, permissions: permissions[actor.role] }
          if (allowed(actor, 'inbox'))
            data.inbox = (
              await tx.query(
                `select id,kind,unit,nickname,message,created,state,revision,
                  loka.next_states('inbox',state) as transitions
                  from loka.inbox order by created desc,id`,
              )
            ).rows
          if (allowed(actor, 'news'))
            data.news = (
              await tx.query(
                `select id,title,body,state,revision,
                  case when $1 then loka.next_states('news',state) else array[]::text[] end as transitions
                  from loka.news order by id desc`,
                [allowed(actor, 'moderate')],
              )
            ).rows
          if (allowed(actor, 'schedule')) {
            const rows = await schedule(tx, true)
            data.schedule = rows.map((e) => ({
              id: e.id,
              name: e.name,
              start: e.start,
              end: e.end,
              state: e.status,
              revision: e.revision,
              option: e.option,
              transitions: e.transitions,
              notes: conflicts(e, rows).map((c) => c.tags[0] + ' · ' + c.o.name),
            }))
          }
          if (allowed(actor, 'history'))
            data.history = (
              await tx.query(
                `select occurred,actor,unit,resource,action,
                case when resource='inbox' then left(record_id,8) else record_id end as record_id
                from loka.history order by id desc limit 100`,
              )
            ).rows
          return data
        },
        verifySession,
      ),
    draft: (actor, { title, body }, verifySession) =>
      as(
        actor,
        async (tx) => {
          check(allowed(actor, 'news'), 403, 'Peran ini tidak dapat membuat kabar.')
          return (
            await tx.query('insert into loka.news(title,body) values ($1,$2) returning id,state', [
              text('title', title),
              text('body', body),
            ])
          ).rows[0]
        },
        verifySession,
      ),
    change: (actor, section, { id, state, revision }, verifySession) =>
      as(
        actor,
        async (tx) => {
          check(
            ['schedule', 'inbox', 'news'].includes(section) &&
              allowed(actor, section === 'news' ? 'moderate' : section),
            403,
            'Akses tidak diizinkan.',
          )
          const row = (
            await tx.query(
              'select revision, loka.next_states($2,state) as transitions from loka.' +
                section +
                ' where id=$1',
              [id, section],
            )
          ).rows[0]
          check(row, 404, 'Data tidak ditemukan.')
          check(row.revision === revision, 409, 'Data sudah berubah. Muat ulang sebelum melanjutkan.')
          check(row.transitions.includes(state), 422, 'Peralihan status tidak diizinkan.')
          const result = await tx.query(
            'update loka.' +
              section +
              ' set state=$1,revision=revision+1 where id=$2 and revision=$3 returning id,state,revision',
            [state, id, revision],
          )
          check(result.rows.length === 1, 409, 'Perubahan tidak tersimpan. Muat ulang.')
          return result.rows[0]
        },
        verifySession,
      ),
  }
}
