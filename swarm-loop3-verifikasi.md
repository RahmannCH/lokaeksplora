# Swarm Loop 3: Verifikasi dan Polish Loka Eksplora v4

Basis kerja hanya `push-v4-swarm/` (awalnya identik byte per byte dengan `push-v3-swarm/`, terbukti `diff -rq` kosong). Laporan `swarm-loop2-implementasi.md` dibaca. Tidak ada push, tidak ada deploy, tidak ada kontak, nama pengurus, atau visi misi resmi yang dikarang.

## Gate

- **PASS siap push sebagai pratinjau**: semua klaim loop 2 yang bisa diuji lokal terverifikasi independen, sisa perbaikan feasible tanpa keputusan Man sudah diterapkan, screenshot desktop, mobile, mode gelap, viewport 980, dan program berkelompok sudah diambil dan dibaca, server lokal dan audit Node lulus.
- **FAIL belum publik resmi dan belum terbukti live**: belum push dan belum deploy, jadi CSP, header keamanan, cache, dan pratinjau Open Graph belum terbukti di Vercel. Status tetap pratinjau `noindex`. Keputusan publik resmi, domain, kontak, kanal OPREC dan aspirasi resmi, nama dan foto pengurus, kepanjangan HARMONI dan PADI, opsi MUKER terpilih, jadwal transparansi, dan lisensi konten tetap keputusan Man dan forum.

## Verifikasi independen klaim loop 2

- Data: 49 program id unik 1 sampai 49, status 3 sudah terjadwal, 1 opsi, 1 berjalan sepanjang 2027, 44 belum dijadwalkan. Per unit Pengurus Inti 2, Wakil Ketua 2, Sekretaris Umum 4, Bendahara Umum 4, HR 10, PSDM 7, ORSE 5, SOSMA 3, KOMINFO 6, HARMONI 2, PADI 4 (total 49, departemen 37, pengurus inti 12). Agenda 13 semua publik, 10 pasti, 3 opsi, semua `pid` valid (1, 2, 25, 23), 7 departemen.
- Pencarian kata utuh (replikasi `matches()` plus uji DOM nyata): tari hanya id 33 Latrut Tari dan Olahraga Elektronik, teknologi 35, 41, 46, 48, lomba 39, 47, donasi 37, `tech  club` spasi ganda id 46, PMB, IMWE, HTC, TO kosong. Di DOM halaman Program, mencari tari menghasilkan tepat 1 kartu dalam kelompok ORSE, pencarian global tari menghasilkan program itu plus unit ORSE. Catatan jujur: mencari padi menghasilkan 39, 46, 47, 48, 49 karena deskripsi program 39 menyebut PADI, bukan karena kepanjangan nama ditampilkan.
- Conflicts: data nyata 0 bentrok untuk 13 agenda. Kasus sintetis lulus semua: utama lawan utama berlabel Tanggal sama, cek jam plus Tempat sama, rutin lawan utama Boleh bersamaan, rutin lawan rutin Rutin bersamaan, cek jam, event tersembunyi dan batal tidak bentrok, `pid` sama dikecualikan (termasuk tiga opsi MUKER), placeholder tempat Belum ditentukan tidak jadi tag tempat, opsi lawan utama Tinjau alternatif. Agenda terdekat pada 6 Februari 2027 menghasilkan MUKER Opsi 1, 2, 3 lalu Training Organization. Di DOM, detail MUKER Opsi 1 menampilkan blok Pemeriksaan bentrok tanggal dan tidak punya tombol simpan kalender, detail OPREC Gelombang 1 punya tombol simpan kalender.
- Aset: semua referensi `assets/` dan `docs/` di HTML, JS, CSS, README ada berkasnya. OG `assets/og-1200x630.png` benar 1200x630, favicon 32x32, apple-touch-icon 180x180, hero WebP 1600x533 dan 800x267, logo WebP 96x90.
- CSP hash: satu skrip inline di `index.html`, hash hitung ulang `sha256-1AkGZXeswQcMDnOZguq0OKTiOpNO1TxZ05NKs7SjjXU=` cocok persis dengan `script-src` di `vercel.json`. Header lain (HSTS, COOP, Referrer-Policy, Permissions-Policy, X-Robots-Tag noindex, cache aset) ada di berkas, belum terbukti live.
- Screenshot loop 2: render ulang desktop 1440x1000 dari salinan v4 sebelum edit menghasilkan berkas berukuran persis sama dengan `desktop-v3.png` (729.693 byte) dan sesudah polish CSS desktop tetap identik piksel per piksel dengan baseline itu, jadi klaim screenshot dan konsolidasi CSS tidak mengubah tampilan desktop.
- DOM: navigasi hanya Beranda, Agenda, Program, Organisasi, Bantuan di semua rute yang diuji, termasuk kabar, galeri, arsip, transparansi, dan rute tidak dikenal. Overflow mendatar 0 di viewport 360 dan 980 mode gelap untuk 10 rute.

## Perbaikan loop 3

- Program berkelompok per unit: direktori tidak lagi dinding 49 kartu. Sebelas kelompok berurutan Pengurus Inti, Wakil Ketua, Sekretaris Umum, Bendahara Umum, HR, PSDM, ORSE, SOSMA, KOMINFO, HARMONI, PADI, masing masing dengan judul kelompok (nama lengkap departemen kecuali HARMONI dan PADI yang kepanjangannya menunggu pengesahan) dan jumlah program. Hasil pencarian, filter unit, filter status, dan tersimpan tetap berkelompok, kelompok kosong tidak tampil, keadaan kosong tetap satu pesan. Judul kartu di direktori turun ke `h4` di bawah judul kelompok `h3`, label unit berulang di dalam kartu dihapus khusus direktori. Uji DOM: 11 kelompok dengan hitungan 2, 2, 4, 4, 10, 7, 5, 3, 6, 2, 4 sama dengan data, total 49 kartu, filter PADI menghasilkan 4 kartu dalam 1 kelompok, atur ulang mengembalikan 49.
- Galeri memakai WebP yang sudah ada: kartu dan modal galeri pindah dari `latar.svg` (22.747 byte) dan `logo.svg` (136.306 byte) ke `latar-640.webp` (10.382 byte) dan `logo-640.webp` (16.484 byte) yang di loop 2 dibuat tetapi belum dipakai, lengkap dengan `width`, `height`, dan alt yang membedakan versi dengan dan tanpa latar. Uji DOM: kedua gambar termuat `naturalWidth` 640.
- Aset mati dihapus dari `push-v4-swarm/`: `assets/eksplora.svg`, `assets/logo.svg`, `assets/latar.svg`, `docs/readme/desktop.svg`, `docs/readme/mobile.svg`, dan screenshot lama `docs/readme/desktop-v3.png`, `docs/readme/mobile-v3.png`, `docs/readme/mobile-360-v3.png`. Ketiga SVG aset ternyata hanya bungkus raster base64, bukan vektor sumber, jadi penghapusannya tidak menghilangkan sumber yang bisa diedit. Grep sesudah penghapusan bersih, tidak ada referensi tersisa.
- CSS mati dihapus dan override ganda dikonsolidasikan: modul internal lama (`work`, `sidebar`, `sider`, `workbody`, `metric`, `track`, `qr`, `log`, `evidence`, `preserve`, `orgbar`, `smallnav`, `check`, `narrow`, `inline`, `ink`, `red`, `symbol`, `withstar`, `grid.two`, `#problem`, `#due`, `#conflicts`), aturan `.navtools .btn` dan `footer .ib` yang elemennya tidak ada, serta tumpukan override letter-spacing dan gradien hero di akhir berkas yang nilai akhirnya dipindah ke aturan dasar. `main.css` turun dari 31.922 menjadi 26.753 byte (kurang 5.169 byte, sekitar 16 persen). Pindai ulang kelas CSS: tidak ada kelas mati tersisa selain false positive `woff2` dari URL font. Desktop terbukti identik piksel sesudahnya.
- Cacat visual yang ditemukan dan diperbaiki: keadaan kosong galeri yang sebelumnya melebar penuh di bawah satu kartu kini jadi sel grid kedua sejajar kartu identitas, dan lapisan gelap hero mobile diperkuat supaya teks status pratinjau tidak bertabrakan dengan figur dan rumput ilustrasi di viewport 390. Mode gelap dan viewport 980 dibaca dari screenshot: keduanya terbaca, navigasi desktop muat di 980, kalender dan agenda berdampingan tanpa gulir mendatar, tidak ditemukan cacat yang perlu diubah di dua mode itu.
- README dan DESIGN diperbarui: visualisasi v4 (desktop, mobile, mode gelap, viewport 980, program berkelompok) dengan keterangan viewport dan tanggal, fitur program menyebut berkelompok per unit, struktur aset tidak lagi menyebut SVG di `assets/`, aturan DESIGN menyebut screenshot empat mode dan pengelompokan program.

## Bukti uji

- `node --check` lulus untuk kedelapan berkas JS, `vercel.json` valid JSON, audit Node data, pencarian, dan conflicts seperti di atas.
- Server lokal `python3 -m http.server` port 8794: `/`, `index.html`, `404.html`, `main.css`, ketujuh modul JS, OG, hero WebP dua ukuran, logo WebP tiga ukuran, favicon, apple-touch-icon, dan dua font woff2 semua HTTP 200 dengan ukuran sesuai berkas.
- Screenshot final di `docs/readme/` diambil dari server lokal dengan Chrome headless dan dibaca satu per satu: `desktop-v4.png` 1440x1000, `mobile-v4.png` 390x844 sentuh, `dark-v4.png` 1440x1000 preferensi gelap, `viewport-980-v4.png` 980x700 sentuh, `program-v4.png` 1440x1000. Kelimanya dikompres PNG lossless sesudah diambil, terbukti identik piksel.
- Uji interaksi DOM: pengelompokan dan hitungan program, pencarian tari dan teknologi, keadaan kosong, atur ulang, filter unit PADI, modal bentrok MUKER dan OPREC, pencarian global tari, galeri dua versi logo, 10 rute tanpa overflow di 360 dan 980 gelap, tombol tema berganti dan tersimpan di localStorage.

## Berubah, baru, dan dihapus lawan push-v3-swarm

Berubah: `DESIGN.md`, `README.md`, `app.js` (41.131 menjadi 42.187 byte), `main.css` (31.922 menjadi 26.753 byte).

Baru: `docs/readme/dark-v4.png`, `docs/readme/desktop-v4.png`, `docs/readme/mobile-v4.png`, `docs/readme/program-v4.png`, `docs/readme/viewport-980-v4.png`.

Dihapus lokal, perlu dihapus juga di remote saat push: `assets/eksplora.svg`, `assets/logo.svg`, `assets/latar.svg`, `docs/readme/desktop-v3.png`, `docs/readme/desktop.svg`, `docs/readme/mobile-360-v3.png`, `docs/readme/mobile-v3.png`, `docs/readme/mobile.svg`.

Tidak diubah: `index.html`, `404.html`, `base.js`, `rules.js`, `events.js`, `programs.js`, `departments.js`, `icons.js`, `work.js`, `vercel.json`, `.vercelignore`, `LICENSE`, semua aset WebP, PNG, woff2, dan lisensi font yang tersisa, `docs/readme/readme-banner.svg`.

## Daftar file final siap push (path relatif dari push-v4-swarm/)

```text
.vercelignore
404.html
DESIGN.md
LICENSE
README.md
app.js
assets/apple-touch-icon.png
assets/dm-sans-LICENSE.txt
assets/dm-sans.woff2
assets/eksplora-1600.webp
assets/eksplora-800.webp
assets/favicon-32.png
assets/icons-LICENSE.txt
assets/latar-640.webp
assets/logo-640.webp
assets/logo-96.webp
assets/og-1200x630.png
assets/plus-jakarta-sans-LICENSE.txt
assets/plus-jakarta-sans.woff2
base.js
departments.js
docs/readme/dark-v4.png
docs/readme/desktop-v4.png
docs/readme/mobile-v4.png
docs/readme/program-v4.png
docs/readme/readme-banner.svg
docs/readme/viewport-980-v4.png
events.js
icons.js
index.html
main.css
programs.js
rules.js
vercel.json
work.js
```

Total 35 berkas, sekitar 2,5 MB di disk, didominasi lima screenshot README.

## Catatan binary untuk push parent

- Binary baru hanya lima screenshot: `docs/readme/desktop-v4.png` 695.733 byte, `docs/readme/dark-v4.png` 696.416 byte, `docs/readme/viewport-980-v4.png` 474.828 byte, `docs/readme/mobile-v4.png` 146.009 byte, `docs/readme/program-v4.png` 106.206 byte. Total 2.119.192 byte. Kelimanya harus naik sebagai binary utuh (blob atau base64 lewat API), jangan lewat jalur teks yang bisa merusak byte.
- Binary lama tidak berubah sama sekali di loop ini: WebP, PNG OG dan favicon, dan woff2 identik dengan v3, jadi bila remote sudah berisi v3, binary lama tidak perlu diupload ulang.
- `docs/` ditahan dari deploy oleh `.vercelignore`, jadi screenshot hanya membebani repo dan README, bukan muatan situs. Ukuran repo naik lawan v3 karena screenshot bertambah dari tiga menjadi lima, walau aset SVG mati dan screenshot v3 sudah dihapus.
- Delapan penghapusan di daftar atas perlu aksi delete tersendiri di remote. Bila parent melewatkannya, situs dan README tidak rusak karena tidak ada referensi ke berkas itu lagi, berkasnya hanya jadi yatim di repo. Urutan aman: upload berkas berubah dan baru dulu, hapus delapan berkas lama sesudahnya, supaya README tidak pernah menunjuk screenshot yang belum ada.
- Sesudah push dan deploy, verifikasi yang belum bisa dilakukan di sini: header CSP dan keamanan benar benar terkirim dan tidak memblokir skrip tema, gambar OG terbaca perayap, dan tampilan live sama dengan screenshot v4.

## Sisa FAIL dan gate keputusan

- Belum push, belum deploy, CSP dan header belum terbukti live, demo di README menunjuk https://lokaeksplora.vercel.app tetapi isi live tidak diverifikasi di loop ini.
- Keputusan Man dan forum tetap: publik resmi dan melepas noindex, domain, kontak dan kanal resmi, nama dan foto pengurus, kepanjangan HARMONI dan PADI, opsi MUKER terpilih, visi misi, jadwal transparansi, lisensi konten, foto kegiatan asli berizin pengganti ilustrasi hero generik.
- Belum terbukti: perangkat HP nyata termasuk mode desktop di browser HP pada lebar nyata, screen reader, Lighthouse. Viewport 980 dan mode gelap sekarang terbukti lewat emulasi Chrome headless, bukan perangkat fisik.
- Jam, lokasi, dan penanggung jawab agenda belum ditentukan, pemeriksaan bentrok masih berdasarkan tanggal, cabang rutin baru terbukti lewat kasus sintetis karena belum ada event rutin.
- Kalender mini masih di beranda dan detail masih modal. Itu pilihan desain yang dipertahankan, bukan cacat yang ditemukan di loop ini.
