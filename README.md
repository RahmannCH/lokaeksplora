# Loka Eksplora 2027

Portal publik HIMAKOM FMIPA Universitas Lambung Mangkurat. Website statis berbasis modul JavaScript. Kalender dan direktori memakai salinan data perencanaan. Formulir aspirasi dan OPREC hanya simulasi. Tidak ada koneksi basis data atau sinkronisasi otomatis.

![Beranda](test-results/visual/beranda-1440.png)

## Jalankan dan uji

Gunakan Node.js 20 atau lebih baru. Tes browser memerlukan Python 3 dan Playwright. Perintah terpisah untuk PowerShell 5.1 di bawah belum dijalankan di Windows.

```powershell
python -m pip install playwright
python -m playwright install chromium
npm run validate
npm run test:unit
npm run build
npm run test
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Buka http://127.0.0.1:8080. Gunakan CHROMIUM_PATH hanya bila perlu menentukan lokasi executable sendiri. Vercel membaca vercel.json dan membangun dist. Pratinjau masih noindex. Tidak ada deployment yang dijalankan dalam audit.

## Isi dan pemeliharaan

- programs.js dan departments.js memuat 49 entri dan tujuh departemen. events.js memuat 13 agenda termasuk tiga opsi MUKER. Kalender memakai Asia/Makassar.
- rules.js memusatkan aturan kalender, status program, publikasi serta ekspor ICS.
- Data di repositori publik harus bersih sebelum commit. Jangan memasukkan kredensial atau data internal ke modul, aset, dokumentasi, maupun tangkapan layar.
- [Audit 03](docs/audit_v3_2026-12-30_portal-publik.md) dan [revisi 03](docs/revisi_v3_2026-12-30_alur-mahasiswa.md). Catatan 02 adalah arsip tahap sebelumnya.
- [Arah desain](DESIGN.md) dan [hasil render](test-results/visual/). Lisensi di LICENSE dan assets.
