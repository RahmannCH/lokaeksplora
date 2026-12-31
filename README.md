# Loka Eksplora 2027

Portal publik HIMAKOM FMIPA Universitas Lambung Mangkurat. Kalender dan direktori memakai salinan data perencanaan. Pada build publik, aspirasi dan OPREC tetap simulasi. Mode lokal menyediakan PostgreSQL sementara dan panel pengurus untuk uji coba.

![Beranda](test-results/visual/beranda-1440.png)

## Jalankan dan uji

Gunakan Node.js 22 atau 24. Tes browser memerlukan Python 3 dan Playwright. Perintah terpisah untuk PowerShell 5.1 di bawah belum dijalankan di Windows.

```powershell
npm ci
python -m pip install playwright
python -m playwright install chromium
npm run validate
npm run test:unit
npm run build
npm run test
npm run test:visual
npm run test:catalog
npm run dev
```

Buka http://127.0.0.1:4173 dan http://127.0.0.1:4173/admin. Pilih kunci peran sementara dari terminal. Pakai data contoh saja. Hentikan server ini dengan Ctrl+C pada terminalnya. Seluruh data uji hilang saat proses berhenti. Gunakan CHROMIUM_PATH bila perlu menentukan lokasi executable sendiri.

Untuk meninjau build publik saja, jalankan `python -m http.server 8080 --bind 127.0.0.1 --directory dist` setelah build. Vercel menggunakan dist dan endpoint baca api/portal.js. Server uji, panel lokal dan SQL tidak masuk dist. Pratinjau masih noindex.

[Audit 06](docs/audit_v6_2026-12-31_peralihan-hari.md) dan [revisi 06](docs/revisi_v6_2026-12-31_pencarian-dan-pemulihan.md) mencatat hasil perbaikan sesudah [audit 05](docs/audit_v5_2026-12-31_portal-dan-panel.md). Baca juga [alur dan sumber data](docs/revisi_v5_2026-12-31_alur-dan-data.md). Server lokal memuat skema v2 lalu v3 pada basis data kosong. Jangan menerapkannya langsung ke instance aktif.

Tes visual menggunakan axe-core lokal. Untuk mengulang dengan ukuran acak yang sama, gunakan `npm run test:visual -- --seed 31`. Tambahkan `--screenshots ../render-loka-31` setelah angka untuk menyimpan 48 gambar di direktori baru di luar repo. Tes biasa menyimpan bukti pilihan di `test-results/visual/`.

`npm run test:catalog` memeriksa pencarian setiap tanggal, relasi semua program dan tautan detail agenda. Uji ini memerlukan hasil build terbaru dan berjalan lebih lama karena mengulangi rangkaian dari empat zona waktu. Tanggal di pengujian memakai simulasi agar hasilnya bisa diulang.

## Isi dan pemeliharaan

- programs.js dan departments.js memuat 49 entri dan tujuh departemen. events.js memuat 13 agenda termasuk tiga opsi MUKER. Kalender memakai Asia/Makassar.
- rules.js memusatkan aturan kalender, status program, publikasi serta ekspor ICS.
- portal-state.js mengatur pencarian, navigasi tanggal, tautan dan normalisasi pilihan. index.html di akar adalah templat. Gunakan hasil build untuk menguji versi tanpa JavaScript.
- [Audit 04](docs/audit_v4_2026-12-30_backend-lokal.md) dan [kontrak API lokal 04](docs/revisi_v4_2026-12-30_kontrak-api.md) tetap tersedia sebagai pembanding.
- Data di repositori publik harus bersih sebelum commit. Jangan memasukkan kredensial atau data internal ke modul, aset, dokumentasi, maupun tangkapan layar.
- [Audit 03](docs/audit_v3_2026-12-30_portal-publik.md) dan [revisi 03](docs/revisi_v3_2026-12-30_alur-mahasiswa.md). Catatan 02 adalah arsip tahap sebelumnya.
- [Arah desain](DESIGN.md) dan [hasil render](test-results/visual/). Lisensi di LICENSE dan assets.
