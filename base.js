import { icons } from './icons.js'
export const $ = (s) => document.querySelector(s)
export const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
export const icon = (n, size = 20) =>
  '<svg width="' +
  size +
  '" height="' +
  size +
  '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">' +
  (icons[n] || icons.compass) +
  '</svg>'
export const star =
  '<svg width="26" height="26" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><path d="M20 0Q21 18 40 20Q22 21 20 40Q18 21 0 20Q19 18 20 0Z"/></svg>'
export const btn = (a, t, i = '', cl = 'btn') =>
  '<button type="button" class="' +
  cl +
  '" data-act="' +
  esc(a) +
  '">' +
  (i ? icon(i, 18) : '') +
  esc(t) +
  '</button>'
export const ib = (a, t, i) =>
  '<button type="button" class="ib" aria-label="' +
  esc(t) +
  '" title="' +
  esc(t) +
  '" data-act="' +
  esc(a) +
  '">' +
  icon(i) +
  '</button>'
export const link = (url, t, i = '', cl = 'txt') =>
  '<a class="' + cl + '" href="#' + esc(url) + '">' + (i ? icon(i, 18) : '') + esc(t) + '</a>'
export const opt = (items, val) =>
  items
    .map((x) => {
      let [k, n] = Array.isArray(x) ? x : [x, x]
      return (
        '<option value="' +
        esc(k) +
        '" ' +
        (String(k) === String(val) ? 'selected' : '') +
        '>' +
        esc(n) +
        '</option>'
      )
    })
    .join('')
export const empty = (t, p = '') =>
  '<div class="empty">' +
  icon('inbox', 26) +
  '<strong>' +
  esc(t) +
  '</strong><span>' +
  esc(p) +
  '</span></div>'
export const note = (s) => '<div class="note">' + icon('info', 19) + '<span>' + s + '</span></div>'
export const title = (k, t, d = '') =>
  '<div class="heading"><div class="eyebrow">' +
  star +
  esc(k) +
  '</div><h1>' +
  esc(t) +
  '</h1>' +
  (d ? '<p>' + esc(d) + '</p>' : '') +
  '</div>'
export const dialog = $('dialog')
let opener, clock
const previousViews = []
export function backInDialog() {
  const previous = previousViews.pop()
  if (!previous) return
  dialog.replaceChildren(...previous.nodes)
  if (!previousViews.length) dialog.querySelector('[data-act="back"]')?.remove()
  dialog.scrollTop = previous.offset
  const target = previous.focus?.isConnected ? previous.focus : $('#modalTitle')
  target.focus({ preventScroll: true })
}
export function toast(s) {
  const el = dialog.open ? $('#feedback') : $('#toast')
  el.textContent = s
  clearTimeout(clock)
  clock = setTimeout(() => (el.textContent = ''), 3700)
}
export function modal(t, content, { replace = false } = {}) {
  dialog.dataset.openedAt = location.hash
  if (!dialog.open) {
    opener = document.activeElement
    previousViews.length = 0
  } else if (!replace && !$('#simulate')) {
    // Pertahankan posisi daftar dan fokus. Isian simulasi tak pernah masuk riwayat.
    previousViews.push({
      nodes: Array.from(dialog.children),
      offset: dialog.scrollTop,
      focus: document.activeElement,
    })
    if (previousViews.length > 8) previousViews.shift()
  }
  dialog.innerHTML =
    '<div class="bar modalbar">' +
    (previousViews.length ? ib('back', 'Kembali', 'chevron-left') : '') +
    '<h2 id="modalTitle" tabindex="-1">' +
    esc(t) +
    '</h2>' +
    ib('close', 'Tutup', 'x') +
    '</div><div class="modalbody">' +
    content +
    '</div><div id="feedback" role="status"></div>'
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  ;($('#dialog [autofocus]') || $('#modalTitle')).focus({ preventScroll: true })
}
dialog.addEventListener('close', () => {
  if (!dialog.open) {
    previousViews.length = 0
    dialog.innerHTML = ''
    const next = opener?.isConnected
      ? opener
      : Array.from(document.querySelectorAll('[data-act]')).find(
          (el) => el.dataset.act === opener?.dataset?.act,
        )
    if (next && next !== document.body) next.focus({ preventScroll: true })
    else $('#main').focus({ preventScroll: true })
  }
})
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) {
    let b = dialog.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close()
  }
})
export function download(name, content, type = 'text/plain') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
export const fold = (heading, body, open = false) =>
  '<details ' +
  (open ? 'open' : '') +
  '><summary>' +
  esc(heading) +
  icon('chevron-down', 18) +
  '</summary><div class="inside">' +
  body +
  '</div></details>'
export const line = (k, v) =>
  '<div class="line"><span>' +
  esc(k) +
  '</span><strong>' +
  esc(v || 'Menunggu konfirmasi') +
  '</strong></div>'
export const search = (id, hint) =>
  '<label class="control"><span>' +
  esc(hint) +
  '</span><span class="search">' +
  icon('search') +
  '<input type="search" id="' +
  id +
  '" aria-label="' +
  hint +
  '" placeholder="' +
  (id === 'find' ? 'HTC, lomba, donasi' : '7 Januari, OPREC, PSDM') +
  '"></span></label>'
