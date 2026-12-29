# Swarm Loop 2: Implementasi Loka Eksplora v3

Basis kerja hanya `push-v3-swarm/` (salinan baru). Empat laporan `swarm-loop1-*.md` dibaca. Tidak ada push, tidak ada deploy. Tidak ada kontak, nama pengurus, atau visi misi resmi yang dikarang.

## Perubahan per kelompok

### Galeri, fokus, target sentuh, hero, navigasi

- Galeri modal `assets/logo.png` dan `assets/latar.png` diganti `.svg` yang benar benar ada, ditambah `loading="lazy"` dan `decoding="async"`. Kartu galeri berlabel aset kabinet, bukan dokumentasi kegiatan.
- Fokus keyboard dua lapis: outline accent kontras di latar terang plus halo kuning, dibalik di header, hero, dan footer gelap. Blok tempelan fokus kuning di akhir CSS dihapus, reduced motion disatukan, blok forced-colors ditambah.
- Target sentuh kalender 44px: sel hari `min-height:44px`, tombol bulan 44x44, padding kalender dan lebar wrap mobile disesuaikan supaya kolom hari di 360px sekitar 45px, kolom kalender desktop diperlebar. Sidebar, brand, dan ikon nav mobile juga minimal 44px. Select kecil di bawah 380px kembali 1rem agar iOS tidak zoom.
- Hero mobile diringkas: 430px di bawah 760px, 400px di bawah 580px, 392px di bawah 370px. Copy manfaat masuk: kalender kegiatan, 49 program kerja, tujuh departemen, plus strip status pratinjau dan simulasi. Tombol menjadi Lihat agenda 2027 dan Lihat 49 program. Di screenshot 360x640 agenda terdekat dan agenda pertama sudah terlihat.
- Kabar kosong turun dari navigasi utama dan footer. Rute `#kabar`, `#galeri`, `#arsip`, `#transparansi` tetap bisa dibuka dan isinya jujur kosong. Tombol Simulasi OPREC di header dan footer dihapus, simulasi hanya di detail OPREC, program OPREC, dan Bantuan.
- Judul organisasi menjadi Struktur Loka Eksplora dengan paragraf fakta struktur. Slogan generik dibuang.
- Visi dan misi rancangan disembunyikan dari publik, diganti catatan bahwa visi, misi, dan arah gerak ditampilkan setelah disahkan forum. Kepanjangan HARMONI dan PADI tidak lagi tampil sebagai nama resmi, diganti penanda menunggu pengesahan di kartu, modal, dan pencarian.
- Copy internal bocor diganti: browser pembuatnya, modul internal, salinan belum disinkronkan, konten contoh ditarik, simulasi lokal, ruang aspirasi, dan istilah kosong yang tidak konsisten. Istilah kosong agenda sekarang satu: Belum ditentukan.
- Aksesibilitas lain: fokus awal tidak lagi dipaksa ke main, kartu program, departemen, kabar, dan galeri menjadi artikel dengan tombol judul, `aria-pressed` pada chip Tersimpan, `aria-current` pada tab Kabar, label menu berubah saat terbuka, heading sr-only daftar program dan kabar, label terlihat pada filter, live region persisten, formulir simulasi menandai wajib, petunjuk dan penghitung terhubung, galat inline dengan `aria-invalid`, tema mengikuti preferensi sistem dan nilai simpanan divalidasi.

### Data dan logic agenda

- `conflicts()` sekarang dipakai UI di detail agenda sebagai blok Pemeriksaan bentrok tanggal, lengkap dengan logic publiknya: rutin sampingan boleh bersamaan dengan kegiatan utama, dua kegiatan utama pada tanggal sama ditandai Tanggal sama, cek jam. Hasil kosong dinyatakan berdasarkan tanggal karena jam belum ditentukan.
- Filter `isPublic` konsisten: satu sumber `pub` dipakai kalender mini, daftar agenda, agenda setahun, detail, rangkaian program, pencarian, dan agenda terdekat. Event tersembunyi, batal, contoh, atau bertanggal rusak tidak tampil dan tidak ikut pemeriksaan bentrok.
- `conflicts()` diperbaiki: rangkaian pid yang sama dikecualikan termasuk tiga opsi MUKER, placeholder tempat seperti Belum ditentukan tidak jadi tag tempat sama, rutin lawan rutin berlabel Rutin bersamaan, cek jam.
- Agenda terdekat menyertakan opsi berlabel. Badge opsi berwarna warm dan berbeda dari tanggal pasti hijau, di daftar maupun detail. `phase()` opsi yang sudah lewat berlabel Opsi lewat. Tombol simpan kalender hanya untuk tanggal pasti yang belum lewat.
- Filter kepastian eksplisit: Pasti tidak mencakup Ditunda, klik tanggal tidak lagi menghapus filter kepastian diam diam. Kalender mini menggambar titik per agenda pada hari yang sama dan legenda dikunci per rangkaian, bukan warna.
- Jenis kegiatan tidak lagi mengklaim Kegiatan Utama untuk semua, tampil Belum ditentukan selama belum ada jadwal rutin terkonfirmasi. Penanggung jawab dan lokasi OPREC yang berupa placeholder dikosongkan di data, tampil Belum ditentukan.
- Detail program dan agenda mencari berdasarkan id, bukan indeks. Bidang Umum disembunyikan di detail. Modal departemen menampilkan daftar program dari data berkelompok bidang, bukan salinan teks roles yang bergeser.

### Pencarian

- Pencarian kata utuh dengan normalisasi spasi dan tanda baca. Mencari tari hanya menghasilkan Latrut Tari dan Olahraga Elektronik, tidak lagi sekretariat dan inventaris. Spasi ganda tetap ketemu.
- Alias karangan PMB, IMWE, HTC, TO, dan lkmm pd dihapus. Indeks ditambah status dan waktu program, unit, kategori, dan tanggal agenda, serta roles departemen. Hasil pencarian global berkelompok Program, Agenda, Unit dan dibatasi per kelompok.

### Metadata, keamanan, performa

- Metadata Open Graph dan Twitter lengkap dengan URL absolut `https://lokaeksplora.vercel.app/`, gambar `assets/og-1200x630.png` 1200x630 yang dibuat dari logo yang ada, canonical, locale, dimensi, dan alt. Status pratinjau dipertahankan: `noindex,nofollow` di meta dan `X-Robots-Tag` di header.
- `vercel.json` menambah Content-Security-Policy dengan hash SHA-256 skrip tema inline yang terverifikasi cocok, HSTS, Cross-Origin-Opener-Policy, Referrer-Policy same-origin, Permissions-Policy diperluas, dan Cache-Control aset satu hari plus stale-while-revalidate. Nama aset belum bersidik jari, jadi cache tidak dibuat immutable. `.vercelignore` menahan docs, README, dan DESIGN dari deploy.
- Performa: hero menjadi WebP 1600 dan 800, logo header WebP 96, font keluar dari CSS menjadi woff2 lokal, ikon dipangkas dari 132 menjadi 29, preload hero per lebar layar, modulepreload modul, favicon PNG 32 dan apple-touch-icon 180. Perkiraan muatan awal beranda turun dari sekitar 624 KB mentah menjadi sekitar 244 KB desktop dan 203 KB mobile mentah, sekitar 162 KB dan 121 KB gzip per berkas. Angka ini hitungan berkas lokal, bukan pengukuran jaringan.
- Fallback tanpa JavaScript di `index.html` dihasilkan dari data yang sama dan sekarang memuat status tiap agenda dan program.
- README ditulis ulang dengan klaim persis: status pratinjau, Kabar kosong dan turun dari navigasi, logic bentrok, pencarian kata utuh, sumber dan pemeliharaan data, privasi lokal, batas lisensi kode lawan konten organisasi, dan screenshot v3 berketerangan viewport dan tanggal.
- DESIGN.md ditulis ulang sebagai aturan penolakan eksplisit plus token fokus, badge, dan target sentuh.

## File berubah dan baru

Berubah: `404.html`, `DESIGN.md`, `README.md`, `app.js`, `base.js`, `events.js`, `icons.js`, `index.html`, `main.css`, `rules.js`, `vercel.json`, `work.js`.

Baru: `.vercelignore`, `assets/apple-touch-icon.png`, `assets/dm-sans.woff2`, `assets/eksplora-1600.webp`, `assets/eksplora-800.webp`, `assets/favicon-32.png`, `assets/latar-640.webp`, `assets/logo-640.webp`, `assets/logo-96.webp`, `assets/og-1200x630.png`, `assets/plus-jakarta-sans.woff2`, `docs/readme/desktop-v3.png`, `docs/readme/mobile-v3.png`, `docs/readme/mobile-360-v3.png`.

Tidak diubah: `programs.js`, `departments.js`, `LICENSE`, aset SVG lama, banner dan screenshot SVG lama di docs/readme. Screenshot SVG lama tidak lagi dirujuk README.

## Bukti uji

- Audit data Node: 49 program id unik, 13 agenda semua publik, 7 departemen, status program 3 sudah terjadwal, 1 opsi, 1 berjalan sepanjang 2027, 44 belum dijadwalkan, 10 agenda pasti dan 3 opsi, semua pid valid, `conflicts()` data nyata 0 untuk 13 agenda.
- Kasus sintetis conflicts lulus: bentrok utama berlabel Tanggal sama, cek jam, rutin lawan utama Boleh bersamaan, event tersembunyi dan batal tidak bentrok, rangkaian pid sama dikecualikan, placeholder tempat tidak jadi tag.
- Agenda terdekat pada 6 Februari 2027 menghasilkan MUKER Opsi 1, 2, 3, lalu Training Organization, jadi opsi tidak lagi dilewati diam diam.
- Pencarian hasil audit: tari hanya id 33, teknologi 35, 41, 46, 48, lomba 39, 47, donasi 37, tech club dengan spasi ganda id 46, PMB, IMWE, HTC, dan TO kosong. Catatan: audit pencarian mereplikasi logic `matches()` dari app.js karena app.js membutuhkan DOM, bukan mengimpornya langsung.
- Sintaks `app.js`, `rules.js`, `base.js` lulus `node --check`. `vercel.json` valid JSON. Hash CSP cocok dengan skrip tema inline hasil hitung ulang. Semua referensi aset di HTML, JS, dan CSS ada berkasnya. Grep copy internal bocor dan path galeri PNG kosong.
- Server lokal `python3 -m http.server` di port 8793: `/`, `index.html`, `main.css`, `app.js`, OG, hero WebP, logo WebP, favicon, dan `404.html` semua HTTP 200.
- Screenshot Chrome headless dibaca satu per satu: desktop 1440x1000, mobile 390x844, mobile 360x640 di `docs/readme/*-v3.png`. Temuan dari pembacaan pertama diperbaiki lalu diambil ulang: tombol sekunder hero yang gelap, teks hero yang washed out, tombol mobile terpotong dan membungkus dua baris, letter-spacing judul terlalu rapat, dan kotak fokus pada judul modal. Screenshot rute Agenda, Organisasi, Program, Galeri, dan detail MUKER Opsi 1 juga diperiksa di berkas sementara.
- DOM hasil render: nav hanya Beranda, Agenda, Program, Organisasi, Bantuan, copy hero dan status pratinjau ada, Simulasi OPREC tidak ada di header dan footer, judul Struktur Loka Eksplora dan penanda kepanjangan HARMONI PADI tampil, nama kepanjangan lama tidak tampil.

## Sisa FAIL dan gate

- Belum push dan belum deploy, jadi CSP, header keamanan, cache, dan pratinjau tautan Open Graph belum terbukti live di Vercel. CSP perlu diuji sesudah deploy karena server lokal tidak menerapkan header vercel.json.
- Status situs masih pratinjau noindex. Keputusan publik resmi, domain resmi, kontak resmi, kanal aspirasi dan OPREC resmi, nama dan foto pengurus, kepanjangan HARMONI dan PADI, opsi MUKER terpilih, jadwal laporan transparansi, dan lisensi konten organisasi tetap keputusan Man dan forum.
- Visi dan misi belum disahkan, jadi sengaja tidak ditampilkan. Isi LPJ periode sebelumnya belum dibaca dan tidak diringkas di sini, section arsip hanya penampung jujur.
- Ilustrasi hero masih ilustrasi generik yang sama, hanya lebih kecil dominasinya di mobile dan berlabel status pratinjau. Foto kegiatan asli berizin belum ada.
- Program masih dinding kartu 49, belum berkelompok per unit. Kalender mini masih ada di beranda. Detail masih modal. Itu perbaikan P1 desain yang belum dikerjakan di loop ini.
- CSS modul internal lama yang mati masih ikut terkirim di main.css, dan aset SVG lama termasuk eksplora.svg masih ada di repo walau tidak dimuat di beranda. Ukuran repo membengkak oleh screenshot PNG v3, tetapi docs ditahan dari deploy oleh .vercelignore.
- Belum terbukti: render mode gelap, viewport sentuh sekitar 980px mode desktop, screen reader, Lighthouse, dan perangkat HP nyata. Aturan pointer kasar sudah ditambah, tetapi belum ada screenshot 980px.
- Jam, lokasi, dan penanggung jawab agenda belum ditentukan, jadi pemeriksaan bentrok baru berdasarkan tanggal. Jadwal rutin belum ada event-nya, jadi cabang rutin baru terbukti lewat kasus sintetis.
- Demo di README menunjuk https://lokaeksplora.vercel.app sesuai arahan tugas, tetapi isi live-nya tidak diverifikasi dalam loop ini karena tidak ada push atau deploy.
