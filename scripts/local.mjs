import { start } from '../lib/local-server.mjs'
const server = await start(Number(process.env.LOKA_PORT || 4173))
console.log('Portal lokal', server.url, '\nPanel', server.url + '/admin')
console.log('Kunci uji untuk proses ini saja. Jangan salin ke repo, laporan, atau tangkapan layar.')
for (const [key, actor] of server.keys) console.log(actor.unit || actor.role, key)
let closing = false
async function stop() {
  if (!closing) {
    closing = true
    await server.close()
  }
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
