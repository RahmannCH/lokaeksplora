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
npm run dev
```

Buka http://127.0.0.1:4173 dan http://127.0.0.1:4173/admin. Pilih kunci peran sementara dari terminal. Pakai data contoh saja. Hentikan server ini dengan Ctrl+C pada terminalnya. Seluruh data uji hilang saat proses berhenti. Gunakan CHROMIUM_PATH bila perlu menentukan lokasi executable sendiri.

Untuk meninjau build publik saja, jalankan `python -m http.server 8080 --bind 127.0.0.1 --directory dist` setelah build. Vercel menggunakan dist dan endpoint baca api/portal.js. Server uji, panel lokal dan SQL tidak masuk dist. Pratinjau masih noindex.

[Audit 04](docs/audit_v4_2026-12-30_backend-lokal.md) dan [kontrak API lokal](docs/revisi_v4_2026-12-30_kontrak-api.md). Skema SQL baru ditujukan untuk database uji kosong. Jangan menerapkannya langsung ke instance aktif.

## Isi dan pemeliharaan

- programs.js dan departments.js memuat 49 entri dan tujuh departemen. events.js memuat 13 agenda termasuk tiga opsi MUKER. Kalender memakai Asia/Makassar.
- rules.js memusatkan aturan kalender, status program, publikasi serta ekspor ICS.
- Data di repositori publik harus bersih sebelum commit. Jangan memasukkan kredensial atau data internal ke modul, aset, dokumentasi, maupun tangkapan layar.
- [Audit 03](docs/audit_v3_2026-12-30_portal-publik.md) dan [revisi 03](docs/revisi_v3_2026-12-30_alur-mahasiswa.md). Catatan 02 adalah arsip tahap sebelumnya.
- [Arah desain](DESIGN.md) dan [hasil render](test-results/visual/). Lisensi di LICENSE dan assets.
