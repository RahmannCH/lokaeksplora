// Tentukan tema sebelum halaman dicat. Konten dasar tetap ada jika modul atau JS gagal.
const root = document.documentElement
const preferred = matchMedia('(prefers-color-scheme: dark)')
let mode
try {
  mode = localStorage.getItem('loka-theme')
} catch {}
root.dataset.mode = ['light', 'dark'].includes(mode) ? mode : preferred.matches ? 'dark' : 'light'
root.classList.add('starting')
if (['', '#beranda'].includes(location.hash)) {
  const hero = document.createElement('link')
  hero.rel = 'preload'
  hero.as = 'image'
  hero.fetchPriority = 'high'
  hero.href = 'assets/eksplora.webp'
  document.head.append(hero)
}
document.addEventListener(
  'DOMContentLoaded',
  async () => {
    const message = document.getElementById('load-status')
    message.hidden = false
    const timer = setTimeout(() => root.classList.remove('starting'), 4000)
    try {
      await import('./app.js')
      message.remove()
    } catch {
      message.innerHTML =
        'Tampilan interaktif gagal dimuat. Jadwal dan program tersedia di bawah. <button type="button" class="txt">Muat ulang</button>'
      message.querySelector('button').addEventListener('click', () => location.reload())
    } finally {
      clearTimeout(timer)
      root.classList.remove('starting')
    }
  },
  { once: true },
)
