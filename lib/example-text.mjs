import { publicText } from '../rules.js'

const limits = {
  nick: { label: 'Nama samaran', min: 0, max: 40 },
  oprecNick: { label: 'Nama samaran', min: 1, max: 40 },
  msg: { label: 'Pesan', min: 10, max: 500 },
  title: { label: 'Judul', min: 5, max: 100 },
  body: { label: 'Isi kabar', min: 20, max: 2000 },
}

export const plainText = (value) => value.replace(/\r\n?/g, '\n').trim()

// PostgreSQL menghitung titik kode, sedangkan maxlength HTML menghitung unit UTF-16.
export function exampleError(field, value) {
  const { min, max, label } = limits[field]
  if (typeof value !== 'string') return label + ' harus berupa teks.'
  const plain = plainText(value)
  if (Array.from(plain).length < min) return label + ' minimal ' + min + ' karakter.'
  if (plain.length > max) return label + ' maksimal ' + max + ' karakter.'
  if (!publicText(value))
    return label + ' harus berupa teks contoh tanpa kontak, identitas, tautan, atau HTML.'
  return ''
}
