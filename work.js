export const local =
  location.hostname === '127.0.0.1' && document.querySelector('meta[name="loka-local"]')?.content === '1'
export async function readPortal() {
  return fetch('/api/portal', { cache: 'no-store', signal: AbortSignal.timeout(10000) }).then((r) => {
    if (!r.ok) throw Error('Layanan lokal belum siap.')
    return r.json()
  })
}
export async function sendExample(data) {
  if (!local) throw Error('Layanan lokal tidak tersedia.')
  const r = await fetch('/api/inbox', {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json', 'X-Loka-Local': '1' },
    body: JSON.stringify(data),
  })
  const result = await r.json()
  if (!r.ok) throw Object.assign(new Error(result.error || 'Gagal mengirim contoh.'), { status: r.status })
  return result
}
export const workspace = () =>
  local
    ? '<h1>Panel pengurus lokal</h1><a class="btn" href="/admin">Masuk ke panel</a>'
    : '<h1>Portal mahasiswa</h1><p>Modul internal tidak tersedia dalam paket ini.</p><a class="btn" href="#beranda">Beranda</a>'
