# Swarm Loop 1: Referensi dan Desain Loka Eksplora

Tanggal audit: 30 Desember 2026 (WITA)
Basis kode: `push-v2-skills/` (tidak diubah)
Metode: baca skill anti-slop, design taste, UI UX Pro Max, dan interface density/viewport gate; audit `index.html`, `app.js`, `base.js`, `main.css`, `DESIGN.md`, data program/agenda/departemen, serta screenshot `docs/readme/desktop.svg` (1440x1000) dan `docs/readme/mobile.svg` (390x844); riset referensi publik lewat pencarian web. Tidak ada push atau deploy.

## 1. Vonis singkat

**Gate keseluruhan: FAIL untuk rilis publik, PASS sebagai pratinjau jujur yang fondasinya kuat.**

Yang sudah benar dan jangan dibuang: data nyata (49 program, 13 agenda, 7 departemen), status pratinjau dan simulasi dinyatakan terang, tidak ada statistik karangan, tidak ada testimoni palsu, lokasi kosong tidak dikarang, kontras teks utama lulus AA, fokus keyboard ada, reduced motion ada, empty state ada, dan identitas navy plus bintang empat arah punya sumber dari logo.

Yang membuat FAIL bukan warnanya. Masalahnya adalah hierarki tugas: layar pertama menjual nama kabinet lewat ilustrasi gunung generik, bukan menjawab kebutuhan mahasiswa. Di HP 360x640, hero saja memakan minimal 523px atau sekitar 82 persen tinggi layar sebelum agenda pertama terlihat. Sesudah itu, halaman Kabar hampir seluruhnya kosong, direktori 49 program tampil sebagai 49 kartu seragam dengan badge yang 90 persen berbunyi sama, dan bahasa internal proses masih bocor ke publik. Itu pola slop yang halus: rapi, biru, berkartu, tetapi belum tentu berguna.

Design read yang dikunci untuk perbaikan:

> Portal layanan mahasiswa HIMAKOM 2027 bergaya editorial navy dari monogram L dan bintang empat arah; tugas utamanya menemukan agenda terdekat, program sesuai minat, dan unit penanggung jawab dalam waktu singkat di HP; dilarang hero ilustrasi generik yang menelan layar, kartu statistik, tab kosong, badge dekoratif, dan copy proses internal.

## 2. Referensi publik dan logic yang diadopsi

Semua referensi di bawah hanya diambil logic struktur dan keputusannya. Tidak ada aset, teks, warna khas, atau layout yang disalin.

| No | Referensi | Logic yang terbukti di sana | Adopsi original untuk Loka Eksplora | Yang ditolak |
|---|---|---|---|---|
| R1 | Ravensbourne Students' Union redesign, studi kasus: https://www.by-julia.com/work/rsu | Navigasi lama dibangun mengikuti struktur internal organisasi dan mahasiswa kesulitan menemukan klub, acara, dan perwakilan. Perbaikan: label mengikuti kebutuhan mahasiswa, halaman indeks yang hanya berisi tautan dihapus, acara dibuat bisa dicari dan disaring, FAQ disusun dari pertanyaan nyata, halaman kosong tidak dibiarkan di navigasi. | Pertahankan label tugas `Agenda`, `Program`, `Organisasi`, `Bantuan`. Turunkan atau sembunyikan `Kabar` selama belum ada kabar sah. Jadikan pencarian dan filter sebagai jalan utama, bukan hiasan header. FAQ ditulis dari pertanyaan mahasiswa, bukan dari status data internal. | Gradient pink-teal, motif kartu, dan identitas visualnya. |
| R2 | Panduan situs society mahasiswa: https://clubhelix.com/guides/how-to-build-a-student-society-website | Beranda harus menjawab identitas, bukti nyata, tiga kegiatan berikutnya, dan satu aksi utama dengan cepat. Blog dan galeri yang tidak terawat serta label coming soon merusak kepercayaan. | Hero memuat satu kalimat manfaat berbasis data nyata, agenda terdekat langsung terlihat, satu CTA primer. Hapus galeri logo sebagai tab publik dan jangan tampilkan arsip/transparansi kosong sebagai fitur. | Model pembayaran membership dan struktur enam halaman mentah-mentah, karena Loka Eksplora adalah portal kabinet, bukan society berbayar. |
| R3 | Students' Union UCL, What's On: https://studentsunionucl.org/whats-on/list?page=1 dan direktori: https://studentsunionucl.org/clubs-societies | Direktori besar tetap bisa dipindai karena tiap entri punya nama jelas dan deskripsi satu baris yang spesifik. Acara dipisah sebagai daftar bertanggal, bukan dicampur ke kartu promosi. | Kartu program cukup nama, unit, dan satu kalimat manfaat. Status hanya tampil bila membedakan keputusan. Agenda tetap daftar baris bertanggal seperti sekarang, karena pola itu sudah tepat. | Skala ratusan klub, emoji pada judul acara, dan kepadatan daftarnya. |
| R4 | Leeds University Union: https://www.luu.ac.uk/about-us/ dan https://www.luu.ac.uk/luu-your-place-for-fun-friendships/ | Organisasi mahasiswa dibingkai sebagai layanan: kegiatan, komunitas, bantuan, dan dukungan. Pengunjung diarahkan menurut kebutuhan, bukan menurut bagan pengurus. | Ubah urutan pesan beranda menjadi agenda terdekat, cari program sesuai minat, kenali departemen, lalu aspirasi/bantuan. Visi-misi dan bagan tetap ada, tetapi bukan pintu masuk utama. | Klaim skala, fasilitas, dan layanan yang tidak dimiliki HIMAKOM. |
| R5 | BEM FTP UB 2025: https://bemftp.ub.ac.id/ | Kekuatan: identitas kabinet, pimpinan, visi-misi, struktur unit, layanan, berita, alamat, dan kontak resmi dalam satu alur. Kelemahan untuk ditiru: halaman panjang berisi banyak blok institusional sebelum layanan yang bisa dipakai. | Ambil kelengkapan kepercayaan: nama kabinet, periode, unit, layanan, dan kontak resmi begitu terverifikasi. Jangan meniru urutannya. Di Loka, layanan dan agenda harus mendahului filosofi logo dan visi-misi. | Logo partner, video company profile, dan blok institusional beruntun. |
| R6 | HIMAFORTIC UNESA: https://himafortic.mi.unesa.ac.id/ | Departemen dijelaskan dengan bidang kerja yang konkret dan ada jalan ke detail. Tetapi angka seperti 100 persen dedikasi adalah contoh statistik hias yang tidak bisa diverifikasi. | Departemen Loka harus membuka bidang, program, dan contoh kegiatan yang bisa diikuti, bukan hanya akronim dan jumlah program. Pertahankan larangan statistik karangan yang sudah ada di `DESIGN.md`. | Statistik dedikasi, slogan Inggris generik, dan deskripsi departemen yang terlalu panjang di kartu. |
| R7 | BEM FSTI ITK: https://bemfsti.org/en | Program terbaru dan dokumentasi diberi tempat jelas, lalu ditutup ajakan bergabung. Namun angka anggota/program dan label published terasa seperti keluaran CMS yang bocor ke publik. | Bila kabar dan dokumentasi sah sudah ada, tampilkan maksimal tiga terbaru di beranda dengan tanggal dan unit. Selama belum ada, jangan buat tab kosong. Bersihkan label proses seperti simulasi lokal dari permukaan utama, cukup satu penanda pratinjau yang konsisten. | Angka promosi tanpa sumber tampil, label status CMS, dan campuran bahasa. |
| R8 | HMSI Telkom University, halaman departemen: https://hmsitelkomuniversity.com/bph/entrepreneur | Halaman unit menyatukan deskripsi bidang, struktur pengurus, dan program kerja unit itu. Pengunjung tidak perlu melompat antara Organisasi dan Program untuk memahami satu departemen. | Detail departemen Loka harus memuat bidang, penanggung jawab bila sudah sah, daftar program unit, dan agenda terkait dalam satu panel atau halaman. Tombol `Telusuri program` saja belum cukup. | Foto dan nama pengurus sebelum ada persetujuan, serta daftar staf panjang tanpa fungsi pencarian. |
| R9 | Kabinet Arunika Cakrawala, program kerja: https://kabinet-arunika-cakrawala.vercel.app/proker.html | Program dikelompokkan menurut pilar dan rentang waktu, sehingga daftar panjang punya alasan urutan, bukan sekadar tumpukan kartu. | Kelompokkan 49 program menurut unit dengan judul kelompok dan jumlah, atau menurut status kesiapan yang benar-benar membedakan. Urutan abjad/unit harus bisa dijelaskan dalam satu kalimat. | Pilar dan istilah internalnya, serta output yang masih bertanda tanya. |

Kesimpulan referensi: situs organisasi mahasiswa yang baik bukan yang paling ramai. Polanya selalu sama, yaitu kebutuhan mahasiswa di depan, bukti kegiatan nyata, direktori yang bisa dicari, unit yang bisa dipahami, dan tidak ada halaman kosong yang dipajang.

## 3. Audit visual saat ini

### Beranda desktop

Screenshot 1440x1000 menunjukkan hero navy dengan ilustrasi pegunungan, sungai, bintang besar, dan dua pendaki. Judul `Loka Eksplora` sangat besar, subjudul hanya mengulang nama himpunan dan fakultas. Agenda terdekat mulai terlihat di bagian bawah layar, jadi desktop masih lolos secara kasar. Tetapi ruang kosong navy di kiri dan ilustrasi di kanan membuat halaman terasa seperti poster wisata malam. Tidak ada petunjuk visual Ilmu Komputer, kampus, Kalimantan, kegiatan HIMAKOM, atau layanan portal selain ikon tombol.

### Beranda mobile

Screenshot 390x844 menunjukkan header, eyebrow, judul dua kata, subjudul, dua tombol, lalu ilustrasi pendaki yang memakan sisa layar. Judul `Agenda terdekat` baru muncul sesudah hero. Kode mengunci `.hero .wrap` mobile kecil pada `min-height: clamp(523px, 125vw, 580px)`. Pada viewport uji wajib 360x640, itu 82 persen layar hanya untuk nama dan ilustrasi. Ini gagal density gate, walaupun tampilannya bersih.

### Halaman lain dari kode

- `Agenda`: pola daftar tanggal plus kalender mini adalah bagian terkuat. Kelemahannya duplikasi informasi dan target kalender kecil.
- `Program`: pencarian dan filter sudah benar arahnya, tetapi 49 kartu seragam membuat direktori terasa seperti katalog template.
- `Organisasi`: bagan pengurus inti memakai kartu dan garis semu, padahal nama pengurus belum ada. Departemen hanya akronim, ikon, nama panjang, dan jumlah program.
- `Kabar`: empat tab, tetapi isinya kosong, logo, arsip belum terkonfirmasi, dan transparansi belum terbit. Ini halaman coming soon yang menyamar sebagai fitur.
- `Bantuan`: FAQ dan aspirasi adalah layanan nyata, tetapi jawaban masih menjelaskan status internal data dan simulasi berulang kali.

## 4. Cacat anti-slop bernomor

Severity: S1 menghalangi rilis, S2 merusak tugas utama atau kepercayaan, S3 konsistensi dan poles.

### S1-01. Hero mobile menelan layar dan tidak menjawab manfaat

Bukti: `.hero .wrap` desktop `min-height: clamp(490px, 37vw, 630px)`, mobile 760px `min-height: 490px`, mobile 580px `clamp(523px, 125vw, 580px)`. Copy hero di `home()` hanya `Kabinet HIMAKOM 2027`, `Loka Eksplora`, dan nama himpunan/fakultas.

Dampak: mahasiswa yang membuka dari tautan Instagram atau QR harus menggulir melewati poster sebelum melihat agenda. Ini melanggar satu tugas utama per layar.

Perbaikan persis:

- Ubah copy hero menjadi:
  - Eyebrow: `KABINET HIMAKOM 2027`
  - H1: `Loka Eksplora`
  - Subjudul: `Kalender kegiatan, 49 program kerja, dan tujuh departemen HIMAKOM FMIPA ULM dalam satu tempat.`
  - CTA primer mengikuti fase: sebelum OPREC selesai `Lihat jadwal OPREC`, sesudahnya `Lihat agenda terdekat`.
  - CTA sekunder teks: `Cari program sesuai minat`.
- Token tinggi: desktop `.hero .wrap { min-height: 520px; padding-block: calc(var(--head) + 44px) 56px; }`, tablet maksimal 460px, mobile maksimal 430px, mobile kecil maksimal 400px. Pada 360x640, judul agenda berikutnya atau kartu agenda pertama harus mulai terlihat tanpa gulir.
- Ilustrasi digeser menjadi latar kanan yang lebih sempit atau strip bawah hero, bukan panggung penuh. Bila ilustrasi dipertahankan, tambahkan keterangan kecil yang jujur di footer atau halaman identitas: `Ilustrasi identitas Loka Eksplora, bukan dokumentasi kegiatan.`

### S1-02. Ilustrasi hero generik dan tidak membawa bukti HIMAKOM

Bukti: `assets/eksplora.svg` berisi pegunungan, sungai, bintang, dan dua pendaki. Tidak ada unsur komputasi, kampus, sekretariat, mahasiswa berkegiatan, atau penanda lokal yang spesifik selain bintang dari logo.

Dampak: purpose gate gagal. Ilustrasi hanya memberi rasa petualangan generik dan mudah dibaca sebagai gambar AI stok. Nama Eksplora memang mendukung metafora perjalanan, tetapi portal layanan butuh bukti organisasi.

Perbaikan persis, pilih satu:

1. Terbaik bila aset sah tersedia: foto kegiatan HIMAKOM asli dengan izin, diberi keterangan kegiatan dan tahun. Jangan memakai foto periode lain seolah kegiatan 2027.
2. Bila belum ada foto: pakai komposisi tipografi dan monogram L/bintang besar sebagai motif, ditambah panel agenda terdekat di sisi kanan hero desktop. Ini lebih jujur dan lebih berguna.
3. Bila ilustrasi tetap dipakai: kecilkan dominasinya, jadikan aksen kanan maksimal 45 persen lebar desktop dan strip 150-180px di mobile, lalu beri label ilustrasi.

Jangan mengganti ilustrasi generik dengan ilustrasi generik lain.

### S1-03. Tab Kabar adalah halaman kosong berlapis

Bukti: `news()` membuat tab `Kabar`, `Galeri`, `Arsip`, dan `Transparansi`. Isi saat ini: belum ada kabar, satu kartu logo, periode belum dikonfirmasi, dan empat baris transparansi `Belum terbit`.

Dampak: navigasi menjanjikan informasi, lalu memberi empat jalan buntu. Ini contoh coming soon slop dan menurunkan kepercayaan pada bagian yang sebenarnya sudah berisi data.

Perbaikan persis:

- Selama belum ada minimal satu kabar sah, hapus `Kabar` dari `navs` dan hapus tautan footer `Galeri` serta `Arsip`.
- Pindahkan identitas logo ke bagian bawah `Organisasi` sebagai satu blok kecil `Identitas kabinet`, bukan galeri.
- Transparansi tampil hanya bila ada dokumen atau angka terverifikasi. Bila belum ada, satu kalimat di `Bantuan` cukup: `Laporan keuangan 2027 akan diterbitkan setelah diverifikasi Bendahara Umum.`
- Bila kabar sudah ada, format kartu wajib: tanggal, unit, judul, ringkasan satu kalimat, dan tautan detail. Tanpa tanggal dan unit, jangan terbit.

### S1-04. Galeri memanggil berkas PNG yang tidak ada

Bukti: `gallery()` memakai `assets/latar.png` dan `assets/logo.png`, sedangkan folder aset berisi `latar.svg` dan `logo.svg`. Penangan error mengganti gambar dengan empty state.

Dampak: fitur yang memang lemah juga rusak. Hard gate gagal.

Perbaikan persis: bila galeri dipertahankan sementara, ubah ke `assets/latar.svg` dan `assets/logo.svg`, lalu uji klik Berikutnya/Sebelumnya. Rekomendasi desain tetap menghapus galeri publik sesuai S1-03.

### S1-05. Fokus kuning tidak cukup kontras di latar terang

Bukti: aturan akhir `main.css` menetapkan `:focus-visible { outline: 3px solid #f2b705; }`. Kontras `#f2b705` terhadap putih sekitar 1,82:1, di bawah kebutuhan indikator non-teks 3:1. Terhadap navy kontrasnya sekitar 9,61:1, jadi masalahnya khusus permukaan terang. Ada juga aturan fokus lama `#f99a36` yang tertimpa aturan akhir, tanda token belum bersih.

Perbaikan persis:

```css
:root {
  --focus: #174fb9;
  --focus-halo: #f2b705;
}
:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
  box-shadow: 0 0 0 5px var(--focus-halo);
}
header :focus-visible,
.hero :focus-visible,
footer :focus-visible {
  outline-color: #f2b705;
  box-shadow: 0 0 0 5px #ffffff;
}
```

Hapus salah satu definisi fokus lama. Bintang kuning tetap jadi aksen identitas, tetapi tidak sendirian menanggung aksesibilitas.

### S1-06. Target sentuh kalender di bawah 44px

Bukti: `.calendar .ib` berukuran 38x40px. `.calgrid > *` mempunyai `min-height: 36px`. Pada lebar 360px, kalender sekitar 41px per kolom dan 36px tinggi.

Dampak: UI UX Pro Max dan density gate mensyaratkan target 44px. Tanggal adalah kontrol utama agenda, bukan dekorasi.

Perbaikan persis:

```css
.calendar .ib { width: 44px; min-height: 44px; }
.calgrid > * { min-height: 44px; }
@media (max-width: 420px) {
  .calendar { padding: 14px 10px; }
  .calgrid { gap: 2px 0; }
}
```

Uji pada 360px: tujuh kolom harus tetap muat tanpa gulir horizontal dan tiap tombol tanggal minimal 44x44px. Bila tidak muat, kalender mini di beranda disembunyikan di mobile dan daftar agenda menjadi satu-satunya kontrol, sedangkan kalender penuh tetap di halaman Agenda dengan lebar penuh.

### S2-01. Tiga CTA bersaing di layar pertama

Bukti: header mempunyai `Simulasi OPREC`, hero mempunyai `Lihat agenda` dan `Kenali kabinet`. Desktop juga menampilkan pencarian dan tema sebagai ikon.

Dampak: tidak ada satu aksi utama. `Simulasi OPREC` bahkan bukan layanan resmi, tetapi mendapat tempat paling menonjol di header.

Perbaikan persis:

- Header desktop: brand, lima navigasi tugas, pencarian berlabel `Cari`, tema. Hapus tombol `Simulasi OPREC` dari header.
- Hero: satu CTA primer sesuai fase dan satu tautan sekunder.
- Simulasi OPREC hanya muncul di detail agenda OPREC, FAQ bergabung, dan halaman Bantuan, selalu dengan label `Simulasi` yang jelas.
- Di mobile, menu harus memuat label teks penuh, bukan hanya ikon.

### S2-02. Beranda mengulang agenda dalam daftar dan kalender

Bukti: `agenda(true)` menampilkan tiga agenda terdekat dan kalender bulan yang sama. Kalender juga bisa digeser antarbulan, sehingga beranda menjadi halaman Agenda kedua.

Dampak: densitas tinggi, dua kontrol untuk informasi sama, dan kalender mengambil ruang yang bisa dipakai departemen atau program unggulan.

Perbaikan persis:

- Beranda desktop: daftar tiga agenda terdekat di kiri, panel ringkas `OPREC 2027` atau `Cari program` di kanan. Kalender mini hanya tampil di halaman Agenda.
- Alternatif bila kalender dipertahankan: kunci pada bulan agenda terdekat, tanpa tombol bulan sebelum/sesudah di beranda, dan beri judul `Januari 2027` plus legenda maksimal tiga item.
- Mobile: daftar agenda dulu, kalender sesudahnya atau tidak sama sekali di beranda.

### S2-03. Direktori 49 program adalah dinding kartu seragam

Bukti: `.grid` tiga kolom berisi semua hasil `progCard()`. Status program: 44 dari 49 `Belum dijadwalkan`, 3 `Sudah terjadwal`, 1 opsi tanggal, 1 berjalan sepanjang tahun. Badge yang sama diulang pada hampir semua kartu.

Dampak: badge tidak membantu memilih. Pengguna harus membaca 49 kartu yang bentuknya identik. Filter status juga lemah karena satu nilai mendominasi.

Perbaikan persis:

- Kelompokkan hasil menurut unit dengan heading kelompok, misalnya `PADI · Pengembangan Akademik dan Inovasi · 4 program`, lalu daftar baris atau kartu ringkas di bawahnya.
- Kartu hanya memuat nama program, satu kalimat manfaat, dan penanda jadwal bila sudah ada tanggal atau status khusus. Hapus badge `Belum dijadwalkan` dari kartu; tampilkan status itu hanya di detail.
- Ganti filter status menjadi filter kesiapan yang berguna: `Semua`, `Sudah ada jadwal`, `Berjalan sepanjang 2027`, `Belum dijadwalkan`. Jumlah hasil harus terlihat pada label atau ringkasan.
- Ikon kanan kartu jangan berganti makna antara chevron dan bookmark. Pakai teks kecil `Detail` atau chevron selalu, dan status tersimpan ditandai label `Tersimpan`.
- Di mobile, kartu program menjadi baris daftar dengan padding 16px, bukan kartu tinggi dengan ruang kosong.

Contoh copy ringkasan hasil: `49 program dari 12 unit. Gunakan pencarian minat seperti lomba, tari, teknologi, atau donasi.`

### S2-04. Organisasi menjual bagan, bukan pemahaman unit

Bukti: `organisation()` menampilkan visi-misi terlipat, catatan internal, empat kartu pengurus inti tanpa nama, lalu tujuh kartu departemen. `.orgchart` memakai urutan visual khusus dan garis penghubung semu. Filter select untuk tujuh departemen menambah kontrol tanpa kebutuhan besar.

Dampak: pengunjung awam melihat akronim dan garis, tetapi belum paham departemen mana yang cocok untuk minatnya.

Perbaikan persis:

- Hapus select filter departemen. Tujuh unit cukup ditampilkan sebagai daftar indeks yang bisa dipindai.
- Urutan halaman: kalimat pengantar, tujuh departemen, pengurus inti, visi-misi.
- Kartu departemen format: `HR`, `Hubungan dan Relasi`, satu kalimat bidang, `10 program`, tautan `Lihat program HR`.
- Detail departemen memuat bidang, daftar program unit, agenda terkait, dan penanggung jawab hanya bila nama sudah disetujui.
- Pengurus inti tanpa nama cukup satu baris jujur: `Nama pengurus inti akan diumumkan setelah persetujuan kabinet.` Jangan membuat empat kartu kosong yang terlihat seperti profil.
- Hapus garis bagan semu sampai struktur dan nama benar-benar final.

### S2-05. Bahasa internal bocor ke publik

Contoh yang harus dibersihkan:

- `Rancangan dari Catatan Loka Eksplora`
- `Kepanjangan HARMONI dan PADI masih perlu diselaraskan`
- `Salinan data diperiksa pada 30 Desember 2026 dan belum disinkronkan otomatis`
- `Tulisan simulasi hanya tersedia di browser pembuatnya`
- `Konten contoh periode sebelumnya sudah ditarik`
- `Modul internal tidak tersedia dalam paket ini`
- `Simulasi lokal` sebagai badge kabar

Dampak: publik diajak melihat dapur proyek. Ini membuat portal terasa belum selesai, walaupun kejujuran statusnya benar.

Perbaikan copy persis:

- Visi-misi: hapus `Rancangan dari Catatan Loka Eksplora`. Bila belum sah, judulnya `Arah kabinet 2027` dan satu kalimat `Arah ini mengikuti dokumen perencanaan kabinet 2027.`
- Catatan organisasi: `Nama dan foto pengurus akan ditampilkan setelah mendapat persetujuan.`
- FAQ sumber data: `Informasi mengikuti kalender, organigram, dan pendataan program kerja HIMAKOM 2027. Jadwal dapat berubah mengikuti pengumuman resmi.`
- Halaman tidak tersedia: `Halaman ini tidak tersedia. Kembali ke beranda untuk melihat agenda dan program terbaru.`
- Simulasi: satu penanda konsisten `Pratinjau. Formulir ini tidak mengirim data ke pengurus.`

### S2-06. Aksen identitas tidak konsisten dengan DESIGN.md

Bukti: `DESIGN.md` menyebut aksen kuning bintang, tetapi token utama `--accent: #174fb9`, bintang section `#346ce0`, tautan aktif `#9ac9ff`, dan kuning hanya muncul sebagai fokus. Warna agenda memakai delapan warna termasuk ungu `#8554dc`, oranye, cokelat, dan merah.

Dampak: identitas terasa biru korporat generik. Kuning bintang yang seharusnya jadi ciri hanya muncul saat keyboard fokus.

Perbaikan token persis:

```css
:root {
  --navy-950: #001235;
  --navy-900: #05183c;
  --navy-700: #0a2148;
  --blue-700: #174fb9;
  --blue-100: #eaf1ff;
  --star-500: #f2b705;
  --ink: #0a2148;
  --muted: #54657d;
  --line: #dce3ed;
  --soft: #f4f7fc;
  --success: #11684f;
  --warning: #924616;
}
```

Aturan pakai 60-30-10: putih dan soft sebagai bidang, navy sebagai identitas, biru untuk tautan/aksi, kuning bintang maksimal untuk penanda aktif, bintang section, dan garis kecil. Warna agenda dibatasi tiga makna: biru untuk pasti, kuning tua untuk opsi, hijau untuk kaderisasi atau selesai. Jangan memberi warna unik hanya karena nama kegiatan berbeda.

### S2-07. Badge agenda memberi warna tanpa makna

Bukti: badge `Mendatang` pada tiga agenda memakai titik oranye, ungu, dan navy mengikuti warna kegiatan. Teksnya sama, warnanya berbeda.

Dampak: pengguna mengira warna adalah kategori penting, padahal legenda kalender menjelaskan nama kegiatan. Warna menjadi dekorasi dan beban kognitif.

Perbaikan persis: badge agenda cukup teks status `Mendatang`, `Opsi tanggal`, `Berlangsung`, atau `Lewat` dengan satu gaya netral. Titik warna hanya di kalender dan legenda. Di daftar agenda, tampilkan kepastian tanggal sebagai teks: `Tanggal pasti` atau `Opsi, belum ditetapkan`.

### S2-08. Modal dipakai untuk hampir semua detail

Bukti: detail agenda, program, departemen, pencarian, formulir, galeri, dan agenda setahun semuanya modal. Tautan hash memang bisa dibagikan, tetapi pengalaman membaca detail panjang tetap terkurung dialog.

Dampak: detail program dan departemen sulit dipindai, tombol kembali dan konteks halaman mudah hilang, dan halaman terasa seperti aplikasi demo, bukan portal publik.

Perbaikan persis:

- Pertahankan modal untuk pencarian cepat dan simulasi formulir.
- Detail agenda dan program boleh tetap modal selama isinya pendek, tetapi judul, tanggal/status, dan aksi utama harus terlihat tanpa gulir di mobile.
- Detail departemen menjadi bagian halaman Organisasi yang terbuka di bawah kartu atau halaman hash khusus, karena isinya daftar program.
- Agenda setahun jangan modal. Arahkan ke halaman Agenda dengan filter bulan `Semua bulan`.

### S2-09. Pencarian global dan tema mengambil perhatian header

Bukti: header berisi brand, enam navigasi, pencarian ikon, tema ikon, CTA OPREC, dan menu mobile. Pintasan Ctrl+K tidak terlihat oleh pengguna awam.

Dampak: header ramai, sedangkan pencarian yang benar-benar berguna ada di Program dan Agenda.

Perbaikan persis: pencarian header diberi label teks `Cari` di desktop dan tetap ikon berlabel aksesibel di mobile. Tema boleh tetap ikon. Hapus CTA OPREC dari header sesuai S2-01. Hasil pencarian global harus mengelompokkan `Agenda`, `Program`, dan `Departemen`, bukan daftar campur.

### S3-01. Skala radius, ukuran huruf, dan spasi belum terkunci

Bukti: radius memakai 4, 6, 8, 9, 10, 11, 15, dan 18px. Ukuran huruf kecil mempunyai banyak nilai berdekatan dari 0,78 sampai 0,97rem. `DESIGN.md` hanya lima baris dan belum memuat token komponen.

Perbaikan persis:

```css
:root {
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --text-caption: 0.8125rem;
  --text-small: 0.875rem;
  --text-body: 1rem;
  --text-lead: 1.125rem;
  --text-h3: 1.25rem;
  --text-h2: clamp(1.625rem, 2.6vw, 2.125rem);
  --text-h1: clamp(2.25rem, 4.6vw, 3.625rem);
  --text-hero: clamp(3rem, 6vw, 5.5rem);
}
```

Peta komponen: badge dan chip 8px, tombol dan input 12px, kartu dan kalender 16px, dialog 16px. Jangan memakai radius baru di luar tiga token itu.

### S3-02. Eyebrow bintang diulang sampai kehilangan makna

Bukti: `title()` selalu membuat eyebrow berbintang, hero memakai eyebrow berbintang, dan section agenda memakai bintang besar di samping H2.

Dampak: motif identitas berubah menjadi dekorasi template.

Perbaikan persis: bintang hanya pada hero, penanda navigasi aktif, dan satu section utama beranda. Judul halaman cukup eyebrow teks kecil tanpa ikon. Warna bintang section memakai `--star-500` di latar terang hanya sebagai bentuk besar, bukan teks.

### S3-03. CSS modul internal mati masih ikut terkirim

Bukti: `work.js` hanya stub, tetapi `main.css` masih memuat banyak selector `.work`, `.workbody`, `.sidebar`, `.metric`, `.track`, `.qr`, `.log`, `.sider`, dan `.evidence`. Font data URI juga membuat `main.css` sekitar 113KB sebelum kompresi.

Dampak: file sulit diaudit, risiko selector lama menimpa aturan baru, dan halaman publik membawa beban modul yang tidak tampil.

Perbaikan persis: pisahkan CSS internal dari paket publik atau hapus selector mati sesudah cek tidak ada markup yang memakainya. Pertahankan font lokal, tetapi catat ukuran dan uji muat di jaringan lambat. Jangan mengorbankan keterbacaan demi mengejar ukuran file.

### S3-04. Mode gelap belum terbukti dan tidak mengikuti sistem

Bukti: tema awal selalu light kecuali localStorage. Screenshot yang tersedia hanya mode terang desktop dan mobile. Header, hero, dan footer tetap navy pada kedua mode.

Dampak: klaim tema gelap belum punya bukti visual. Pengguna sistem gelap tetap menerima terang pada kunjungan pertama.

Perbaikan persis: hormati `prefers-color-scheme` pada kunjungan pertama, simpan pilihan manual sesudahnya, lalu screenshot beranda, agenda, program, organisasi, bantuan, modal, dan menu mobile dalam mode gelap. Periksa kalender, badge, input, dan fokus secara khusus.

### S3-05. Label kontrol banyak yang hanya placeholder atau aria-label

Bukti: pencarian program memakai placeholder dan aria-label, select unit/status/bulan memakai aria-label tanpa label terlihat.

Dampak: pengguna awam harus menebak fungsi select, terutama sesudah memilih nilai.

Perbaikan persis: beri label terlihat kecil di atas kontrol filter pada desktop dan mobile: `Cari program`, `Unit`, `Status jadwal`, `Bulan`, `Kepastian tanggal`. Placeholder hanya contoh, misalnya `Contoh: lomba, tari, teknologi`.

### S3-06. Kartu program memakai heading di dalam tombol besar

Bukti: `progCard()` membuat `<button class="card">` yang berisi eyebrow, `<h3>`, paragraf, badge, dan ikon.

Dampak: struktur heading dan nama aksesibel tombol menjadi panjang. Pengguna pembaca layar mendengar seluruh isi kartu sebagai satu tombol.

Perbaikan persis: kartu menjadi `<article>` dengan judul tautan atau tombol kecil `Lihat detail`. Seluruh kartu boleh klik lewat tautan judul yang diperluas secara CSS, tetapi nama aksesibel cukup nama program.

## 5. Densitas per halaman yang disarankan

| Halaman | Tugas utama | Isi layar pertama | Yang dipindah atau dihapus |
|---|---|---|---|
| Beranda | Tahu kegiatan terdekat dan jalan masuk utama | Brand, H1, satu kalimat manfaat, satu CTA primer, awal agenda terdekat | Kalender mini antarbulan, CTA OPREC header, ilustrasi penuh |
| Agenda | Menemukan tanggal dan kepastian jadwal | Judul, filter bulan/kepastian, daftar agenda, kalender sebagai pendukung | Modal agenda setahun, badge warna tanpa makna |
| Program | Menemukan program sesuai minat | Pencarian berlabel, filter unit, ringkasan hasil, kelompok unit pertama | Badge status sama pada semua kartu, dinding 49 kartu tanpa kelompok |
| Organisasi | Memahami unit dan tanggung jawab | Pengantar singkat, daftar tujuh departemen | Bagan kosong, filter tujuh item, catatan internal |
| Bantuan | Mendapat jawaban dan jalan aspirasi | FAQ teratas dan panel aspirasi dengan status pratinjau jelas | Penjelasan sumber data internal berulang |
| Kabar | Membaca kabar sah terbaru | Hanya tampil bila ada kabar bertanggal dan berunit | Tab kosong, galeri logo, arsip dan transparansi belum terbit |

## 6. Gate anti-slop dan viewport

| Gate | Hasil | Bukti | Syarat PASS |
|---|---|---|---|
| Hard Gate | FAIL | Galeri PNG tidak ada, fokus kuning 1,82:1 di putih, target kalender 36-41px | Perbaiki S1-04, S1-05, S1-06 dan uji keyboard serta sentuh |
| Purpose Gate | FAIL | Hero ilustrasi generik, tab Kabar kosong, badge status berulang, kalender duplikat di beranda | Setiap section menjawab tugas mahasiswa atau dihapus |
| Quality Locks | FAIL | Aksen kuning belum konsisten, delapan warna agenda, radius dan ukuran huruf menyebar | Token warna, radius, spasi, dan tipografi dikunci di `DESIGN.md` lalu diterapkan |
| Density Gate | FAIL | Hero mobile 523-580px, header sembilan aksi desktop, 49 kartu seragam | Agenda mulai terlihat di 360x640, satu CTA primer, program berkelompok |
| Viewport Gate | BELUM TERBUKTI | Screenshot hanya 1440x1000 dan 390x844 mode terang | Render 360x640, 390x844, 768x1024, 980px sentuh mode desktop, 1440x1000, mode gelap, teks diperbesar |
| Copy Gate | FAIL | Bahasa internal dan simulasi bocor di banyak permukaan | Copy publik hanya fakta, status, dan aksi yang dipahami mahasiswa |
| Kejujuran data | PASS | Pratinjau, simulasi, lokasi kosong, dan nama belum sah dinyatakan terang | Pertahankan, jangan menambah statistik atau foto kegiatan karangan |
| Kontras teks utama | PASS | Muted di putih 5,94:1, accent 7,35:1, tombol 7,66:1, nav dan hero tinggi | Pertahankan sambil memperbaiki fokus |

## 7. Urutan implementasi

### P0, sebelum dibagikan lebih luas

1. Kecilkan hero mobile dan ubah subjudul menjadi manfaat berbasis data.
2. Hapus CTA OPREC dari header, tetapkan satu CTA primer hero.
3. Sembunyikan Kabar, Galeri, Arsip, dan Transparansi kosong dari navigasi publik.
4. Perbaiki fokus, target kalender, dan berkas galeri bila galeri belum dihapus.
5. Bersihkan copy internal.
6. Screenshot ulang 360x640 dan 390x844.

### P1, membuat portal benar-benar berguna

1. Kelompokkan program menurut unit dan hapus badge status berulang.
2. Ubah Organisasi menjadi direktori departemen yang membuka program unit.
3. Batasi kalender mini hanya di Agenda atau kunci bulannya di beranda.
4. Beri label terlihat pada semua filter.
5. Kelompokkan hasil pencarian global menurut agenda, program, dan departemen.

### P2, poles dan ketahanan

1. Kunci token warna, radius, spasi, dan tipografi di `DESIGN.md`.
2. Hapus CSS modul internal mati dari paket publik.
3. Hormati preferensi tema sistem dan buktikan mode gelap dengan screenshot.
4. Uji teks panjang, nama program terpanjang, empty state, error gambar, dan navigasi keyboard penuh.

## 8. Kriteria penerimaan visual

Perbaikan dianggap lulus hanya bila semua bukti ini ada:

- Pada 360x640, pengguna melihat brand, judul, manfaat, CTA primer, dan awal agenda terdekat tanpa menggulir melewati ilustrasi.
- Pada 390x844 dan 1440x1000, tidak ada teks terpotong, tombol bertumpuk, atau gulir horizontal.
- Pada lebar sentuh sekitar 980px, navigasi dan kartu tetap terbaca dan target sentuh minimal 44px.
- Fokus keyboard terlihat di latar putih, navy, kartu, modal, dan menu mobile.
- Program bisa ditemukan lewat kata minat dalam maksimal dua langkah dari beranda.
- Tidak ada tab publik yang isinya hanya kosong, logo, atau belum terbit.
- Tidak ada copy internal seperti browser pembuatnya, modul internal, atau salinan data belum sinkron.
- Mode terang dan gelap sama-sama punya screenshot halaman utama dan modal.
- Ilustrasi diberi label ilustrasi atau diganti bukti visual sah.

## 9. Catatan batas audit

Audit ini memakai kode dan screenshot yang tersedia di basis `push-v2-skills`. Render langsung sesudah perubahan belum dilakukan karena tugas loop ini hanya referensi dan desain, tanpa mengubah basis kode, push, atau deploy. Karena itu gate viewport dinyatakan belum terbukti, bukan dianggap lulus dari membaca CSS.
