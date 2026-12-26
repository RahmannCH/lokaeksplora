<p align="center">
  <img src="docs/readme/readme-banner.svg" alt="Banner Lokaeksplora" width="100%" />
</p>

<h1 align="center">Lokaeksplora</h1>

<p align="center">
  <strong>Website statis satu file yang terdeploy di Vercel.</strong><br>
  <em>Eksperimen web ringan tanpa build step.</em>
</p>

<p align="center">
  <a href="https://lokaeksplora.vercel.app/"><strong>Buka Live Demo</strong></a> •
  <a href="#fitur-utama">Fitur</a> •
  <a href="#cara-memakai">Cara Memakai</a> •
  <a href="#menjalankan-lokal">Menjalankan Lokal</a> •
  <a href="#status-dan-batasan">Status dan Batasan</a>
</p>

## Tentang

Lokaeksplora adalah website statis yang seluruh halamannya berada dalam satu file `index.html`, dengan `vercel.json` sebagai konfigurasi deployment. Repo ini kecil dan jujur soal bentuknya, tidak ada framework, tidak ada build step, dan tidak ada folder source terpisah.

Demo publik berjalan di [lokaeksplora.vercel.app](https://lokaeksplora.vercel.app/).

## Visualisasi

![Tampilan Hero](docs/readme/01-hero.svg)

*Hero dari demo publik.*

![Tampilan Isi Halaman](docs/readme/02-isi-halaman.svg)

*Isi Halaman dari demo publik.*

![Tampilan Mobile](docs/readme/03-mobile.svg)

*Mobile dari demo publik.*

Screenshot asli dari demo publik, diurutkan dari layar utama ke layar pendukung.

## Fitur Utama

### 1. Satu File Halaman

- Seluruh tampilan dan isi halaman dimuat dari `index.html`.
- Konfigurasi deployment Vercel ada di `vercel.json`.

### 2. Tanpa Build Step

- Tidak ada package.json atau bundler di root repo.
- Halaman bisa dibuka langsung dari file atau server statis sederhana.

## Cara Memakai

1. Buka live demo untuk melihat halamannya.
2. Gulir dan ikuti tautan atau kontrol yang ada pada halaman.
3. Untuk versi lokal, buka `index.html` langsung di browser.

## Teknologi

| Bagian | Teknologi | Kegunaan |
|---|---|---|
| Halaman | HTML | Satu file index.html |
| Deployment | Vercel | Konfigurasi vercel.json |

## Arsitektur

Arsitekturnya sesederhana bentuknya. Browser memuat `index.html`, Vercel menyajikannya sebagai situs statis, dan tidak ada backend atau database di repo ini.

## Struktur Direktori

```text
lokaeksplora/
├── index.html    # Seluruh halaman
└── vercel.json   # Konfigurasi deployment
```

## Menjalankan Lokal

```bash
git clone https://github.com/RahmannCH/lokaeksplora.git
cd lokaeksplora
```

Buka `index.html` di browser. Tidak ada instalasi dan tidak ada environment variable.

## Status dan Batasan

- Status: eksperimen website statis satu file.
- Isi dan tujuan halaman mengikuti demo publiknya, README ini tidak menambah klaim fitur di luar bentuk repo.
- Belum ada klaim jumlah pengunjung, cakupan tempat, atau data lokasi pada README ini.

## Lisensi

MIT, lihat file [LICENSE](LICENSE).
