import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { programs } from '../programs.js'
import { departments } from '../departments.js'
import { events } from '../events.js'
import { conflicts } from '../rules.js'
import { portal } from '../api/portal.js'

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
export const allowed = (actor, section) => permissions[actor.role]?.includes(section)
export async function database() {
  const db = await PGlite.create()
  await db.exec(
    await readFile(new URL('../supabase/schema_v2_2026-12-30_local.sql', import.meta.url), 'utf8'),
  )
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
  const as = (actor, fn) =>
    db.transaction(async (tx) => {
      await tx.exec('set local role loka_server')
      await tx.query("select set_config('loka.actor',$1,true),set_config('loka.unit',$2,true)", [
        actor.role,
        actor.unit || '',
      ])
      return fn(tx)
    })
  async function schedule(tx) {
    const { rows } = await tx.query('select id, state, revision from loka.schedule order by begins,id')
    return rows.map((r) => ({ ...events.find((e) => e.id === r.id), status: r.state, revision: r.revision }))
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
          nick,
          msg,
        ])
        return { id }
      }),
    overview: (actor) =>
      as(actor, async (tx) => {
        const data = { role: actor.role, unit: actor.unit, permissions: permissions[actor.role] }
        if (allowed(actor, 'inbox'))
          data.inbox = (
            await tx.query(
              'select id,kind,unit,nickname,message,created,state,revision from loka.inbox order by created desc',
            )
          ).rows
        if (allowed(actor, 'news'))
          data.news = (
            await tx.query('select id,title,body,state,revision from loka.news order by id desc')
          ).rows
        if (allowed(actor, 'schedule')) {
          const rows = await schedule(tx)
          data.schedule = rows.map((e) => ({
            id: e.id,
            name: e.name,
            start: e.start,
            end: e.end,
            state: e.status,
            revision: e.revision,
            option: e.option,
            notes: conflicts(e, rows).map((c) => c.tags[0] + ' · ' + c.o.name),
          }))
        }
        if (allowed(actor, 'history'))
          data.history = (
            await tx.query(
              'select occurred,actor,resource,action from loka.history order by id desc limit 100',
            )
          ).rows
        return data
      }),
    draft: (actor, { title, body }) =>
      as(actor, async (tx) => {
        check(allowed(actor, 'news'), 403, 'Peran ini tidak dapat membuat kabar.')
        return (
          await tx.query('insert into loka.news(title,body) values ($1,$2) returning id,state', [title, body])
        ).rows[0]
      }),
    change: (actor, section, { id, state, revision }) =>
      as(actor, async (tx) => {
        check(
          ['schedule', 'inbox', 'news'].includes(section) &&
            allowed(actor, section === 'news' ? 'moderate' : section),
          403,
          'Akses tidak diizinkan.',
        )
        const row = (await tx.query('select state,revision from loka.' + section + ' where id=$1', [id]))
          .rows[0]
        check(row, 404, 'Data tidak ditemukan.')
        check(row.revision === revision, 409, 'Data sudah berubah. Muat ulang sebelum melanjutkan.')
        const transitions = {
          inbox: { baru: ['diproses'], diproses: ['selesai'] },
          news: { draf: ['tayang'], tayang: ['arsip'] },
          schedule: { Rencana: ['Ditunda', 'Batal'], Ditunda: ['Rencana', 'Batal'], Batal: ['Rencana'] },
        }
        check(transitions[section][row.state]?.includes(state), 422, 'Peralihan status tidak diizinkan.')
        const result = await tx.query(
          'update loka.' +
            section +
            ' set state=$1,revision=revision+1 where id=$2 and revision=$3 returning id,state,revision',
          [state, id, revision],
        )
        check(result.rows.length === 1, 409, 'Perubahan tidak tersimpan. Muat ulang.')
        return result.rows[0]
      }),
  }
}
