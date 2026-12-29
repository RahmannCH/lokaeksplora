# Swarm Loop 1: Konten, Referensi LPJ, dan README Loka Eksplora

Tanggal audit: 30 Desember 2026 (WITA)
Basis yang diaudit, tidak diubah: `push-v2-skills/` (README.md, DESIGN.md, index.html, app.js, programs.js, events.js, departments.js, work.js, base.js, 404.html, vercel.json, LICENSE, docs/readme/)
Pembanding: `~/workspace/kabinet-rahman25-pengembangan-20261229/` yaitu BLUEPRINT-UPDATE-KABINET.md, AUDIT-KESELURUHAN-JONO-20261229.md, HANDOFF-GPT-AUDIT-WEB-KABINET-LOKA-EKSPLORA.md, BRIEF-GPT-REFERENSI-LPJ-MUMAKOM-2026-v2.md, RENCANA-MIGRASI-LPJ-MUMAKOM-2026.md.

Catatan kejujuran sumber: isi 10 LPJ MUMAKOM 2026 dan Catatan Loka Eksplora **tidak dibaca** dalam audit ini. Yang dipakai hanya inventaris dan brief referensinya. Semua usulan section LPJ di bawah adalah kerangka dan copy penampung, bukan ringkasan isi LPJ. Tidak ada satu pun capaian, kendala, atau rekomendasi LPJ yang dikarang di dokumen ini.

## Vonis ringkas

Basis push-v2 sudah jauh lebih jujur daripada web live lama: nama fiktif, statistik 500+, kabar masa depan, dan foto stok sudah dibuang. Label pratinjau, simulasi, dan "menunggu konfirmasi" sudah konsisten di banyak tempat. Itu fondasi yang benar, jangan dirombak.

Sisa masalahnya bukan kebohongan besar, melainkan tiga hal:

1. **Copy generik masih menempel di tempat paling terlihat**: slogan organisasi, visi misi rancangan, dan hero yang hanya berisi nama tanpa alasan membuka situs ini.
2. **Struktur menjanjikan lebih dari isinya**: tab Kabar, Galeri, Arsip, Transparansi dan tombol Simulasi OPREC di header memberi kesan portal layanan yang sudah berjalan, padahal isinya kosong atau simulasi. Pengunjung awam akan membaca janji itu sebagai layanan resmi.
3. **README sudah mengikuti pola Zadify secara struktur, tetapi dua klaimnya tidak persis** (lokasi "Belum ditentukan" dan cakupan fitur Kabar) dan belum ada bagian sumber data, pemeliharaan, privasi lokal, serta batas lisensi konten organisasi.

Prioritas perbaikan konten sebelum publik resmi: turunkan janji struktur, ganti copy generik dengan fakta spesifik, dan jangan tampilkan visi misi rancangan sebagai identitas kabinet.

---

## 1. Audit copy: generik AI slop dan klaim belum disahkan

### 1.1 Temuan berprioritas

| # | Lokasi | Temuan | Kenapa bermasalah | Tindakan |
|---|---|---|---|---|
| K1 | app.js `organisation()` | Judul halaman "Bersatu, Maju, Bersama" plus paragraf "koheren dalam menentukan arah, kolaboratif saat bekerja, dan progresif dalam memperbaiki hasil" | Slogan tiga kata dan tiga kata sifat ini bisa ditempel ke organisasi mana pun. Persis pola yang ditolak audit 29 Desember (slogan generik, ruang kolaborasi inovatif inklusif). Tidak ada satu fakta HIMAKOM di dalamnya | Ganti judul jadi nama kabinet dan isi paragraf dengan fakta struktur, lihat copy 2.4 |
| K2 | app.js `organisation()` fold Visi dan misi | Visi misi dari Catatan Loka Eksplora tampil publik dengan label kecil "Rancangan dari Catatan Loka Eksplora". Isinya generik: inklusif, profesional, kekeluargaan, transparan, akuntabel, berdampak positif | Dua masalah sekaligus. Pertama, status pengesahannya belum terkonfirmasi, label kecil di dalam fold tidak cukup menahan kesan resmi. Kedua, isinya tidak membedakan Loka Eksplora dari kabinet mana pun. GBHO Tahap 6 juga belum terkonfirmasi disahkan forum, jadi tidak ada landasan resmi yang bisa dikutip | Pilihan utama: sembunyikan dari publik sampai disahkan. Pilihan cadangan: tampil dengan label besar "Rancangan, belum disahkan" di luar fold. Copy di 2.4 |
| K3 | app.js `home()` hero | Hero hanya "Loka Eksplora" plus nama himpunan, dua tombol "Lihat agenda" dan "Kenali kabinet" | Tidak menjawab pertanyaan pengunjung pertama: situs ini untuk apa, statusnya apa, data apa yang bisa dipercaya. Angka fakta 49 program, 13 agenda, 7 departemen yang ada di banner README justru tidak ada di hero | Tambah satu kalimat fungsi plus strip status pratinjau, copy di 2.1 |
| K4 | Header dan footer | Tombol utama header adalah "Simulasi OPREC", muncul juga di nav kecil dan footer | Aksi paling menonjol di seluruh situs adalah formulir palsu. Mahasiswa yang datang untuk mendaftar akan mengklik itu dulu, mengisi, lalu baru sadar tidak terkirim. Label simulasi memang ada, tetapi hierarkinya terbalik: layanan yang belum ada jadi CTA utama | Turunkan jadi tautan teks di halaman Agenda dan Program OPREC saja. CTA header diganti "Lihat agenda" atau dihapus |
| K5 | Beranda bagian bawah | "Punya masukan? Kenali cara menyampaikan aspirasi kepada pengurus HIMAKOM" dengan tombol "Simulasi aspirasi" | Kalimatnya menjanjikan kanal aspirasi, tombolnya membuka simulasi yang tidak mengirim apa pun. Ini corong yang menyesatkan walau berlabel simulasi, karena tidak ada kanal nyata di ujungnya dan tidak ada kontak pengganti | Ganti dengan pengakuan jujur bahwa kanal belum dibuka, copy di 2.6 |
| K6 | app.js `news()` | Empat tab Kabar, Galeri, Arsip, Transparansi. Isinya: Kabar kosong, Galeri satu kartu logo, Arsip tiga fold kosong, Transparansi empat baris "Belum terbit" | Empat tab untuk empat kekosongan. Tab Transparansi dengan daftar triwulan "Belum terbit" secara tidak langsung menjanjikan jadwal laporan triwulanan yang belum tentu diputuskan Bendahara dan forum | Gabung jadi satu halaman "Kabar dan arsip" dengan status jujur per bagian, atau sembunyikan tab yang kosong sampai ada isi. Copy di 2.5 |
| K7 | app.js `gallery()` | Modal galeri memuat `assets/latar.png` dan `assets/logo.png`, padahal aset yang ada hanya `latar.svg` dan `logo.svg` | Gambar pasti gagal dimuat dan jatuh ke empty state "Gambar tidak tersedia". Galeri yang satu satunya isinya logo pun rusak saat diklik | Perbaiki ekstensi ke .svg, atau hapus modal dan tampilkan logo statis. Ini bug konten, bukan sekadar copy |
| K8 | FAQ aspirasi anonim | Pertanyaan "Dapatkah saya mengirim aspirasi secara anonim?" dijawab soal kolom nama simulasi | Pertanyaannya soal kebijakan, jawabannya soal simulasi. Pengunjung menyimpulkan anonim diperbolehkan, padahal kebijakan resminya belum diputuskan | Ganti pertanyaan dan jawaban, copy di 2.7 |
| K9 | FAQ kontak | "Email, media sosial, alamat sekretariat dan jam layanan 2027 masih menunggu verifikasi pengurus" | Jujur, tetapi pengunjung yang butuh menghubungi pengurus tidak diberi jalan apa pun, dan tidak ada penanda kapan atau lewat siapa sementara ini | Pertahankan kejujuran, tambah kalimat arah sementara hanya bila Man mengunci kanal sementaranya. Jangan karang kontak. Copy di 2.7 |
| K10 | Beranda "Jelajahi program" | Tiga program pilihan tetap: HIMAKOM Tech Club, Pijar HIMAKOM, Pekan Minat Bakat, tanpa label alasan | Pilihan ini terbaca sebagai program unggulan resmi, padahal tidak ada keputusan unggulan yang tercatat. Bila memang pilihan kurasi, labeli alasannya. Bila bukan, ganti logikanya jadi program terjadwal terdekat | Labeli "Contoh program dari tiga departemen" atau tampilkan yang sudah terjadwal. Copy di 2.3 |
| K11 | departments.js HARMONI dan PADI | HARMONI ditulis "Harmoni Keluarga", PADI "Pengembangan Akademik dan Inovasi". Inventaris LPJ mencatat nama periode sebelumnya "Hari dan Momen Inspirasi" dan "Perkembangan Akademik dan Teknologi" | Kepanjangan berubah antarperiode dan app.js sendiri mencatat "masih perlu diselaraskan". Menampilkan kepanjangan yang belum dikunci sebagai nama resmi departemen adalah klaim belum disahkan | Tampilkan singkatan saja sampai dikunci, atau beri penanda "kepanjangan menunggu pengesahan" di kartu departemen, bukan hanya di catatan atas |
| K12 | programs.js deskripsi | 49 deskripsi umumnya spesifik dan bagus. Yang masih generik: "Memberi dukungan kepada warga HIMAKOM yang mengikuti kegiatan" (Suporteran), "Mempererat kebersamaan keluarga HIMAKOM" (Rakat), "Mengadakan pekan pengembangan minat dan bakat" (Pekan Minat Bakat) | Deskripsi mengulang nama program dengan kata kerja. Pembaca tidak tahu bentuk kegiatannya | Tulis ulang hanya bila bentuk kegiatannya diketahui dari pendataan. Bila belum, akui "bentuk kegiatan menunggu pendataan lanjutan" daripada parafrase nama. Contoh di 2.3 |
| K13 | events.js dan detail agenda | Lokasi tampil tiga versi: "Lokasi menyusul" di daftar, "Menunggu konfirmasi" di detail, "Belum ditentukan" di data sebagian agenda. Penanggung jawab sebagian kosong, sebagian "Pengurus Inti Loka Eksplora" | Istilah tidak konsisten membuat status terlihat seperti tiga hal berbeda. "Pengurus Inti Loka Eksplora" sebagai penanggung jawab OPREC juga klaim yang perlu dipastikan, karena pengurus inti belum dilantik | Satu istilah untuk kosong: "Belum ditentukan". Penanggung jawab kosong tampil sama. Verifikasi penanggung jawab OPREC sebelum publik |
| K14 | Arsip periode 2026 dan 2025 | Fold periode lama berisi "Nama kabinet dan salinan dokumen publik periode ini belum dikonfirmasi" | Jujur, tetapi menampilkan dua periode kosong memberi kesan arsip tidak terawat. Padahal LPJ MUMAKOM 2026 ada, hanya belum boleh ditautkan mentah | Isi dengan section referensi LPJ yang aman, lihat bagian 3. Periode 2025 sembunyikan sampai ada data |
| K15 | index.html meta dan og | Meta description sudah jujur "Pratinjau". og:image menunjuk `assets/latar.svg` path relatif, tidak ada og:url dan canonical | Pratinjau tautan di WhatsApp dan media sosial berisiko kosong atau salah gambar. Untuk situs yang akan disebar lewat tautan, ini bagian dari kesan pertama | og:image URL absolut PNG 1200x630 sesudah domain dikunci. Jangan pakai ilustrasi hero sebagai og:image tanpa label |
| K16 | DESIGN.md | Satu baris design read menyebut "ban gradient ungu, hero generik, kartu statistik karangan" tanpa konteks | Terbaca seperti daftar cacat yang masih ada, padahal maksudnya hal yang ditolak. Orang berikutnya yang membaca file ini bisa salah paham arah desainnya | Tulis ulang jadi aturan penolakan eksplisit, usulan di 4.4 |

### 1.2 Yang sudah benar dan jangan diubah

- Label pratinjau konsisten di meta, footer, README, dan noindex di index.html serta vercel.json. Satu status, tidak ada klaim "website resmi". Pertahankan sampai keputusan publik resmi dikunci.
- Kabar kosong dengan empty state jujur "Belum ada kabar yang disahkan", karena `posts()` di work.js memang mengembalikan array kosong. Tidak ada berita karangan. Ini benar.
- Simulasi OPREC dan aspirasi berlabel di judul modal, catatan atas formulir, layar tinjau, dan layar selesai. Empat lapis label. Yang perlu diubah hanya hierarki CTA-nya (K4, K5), bukan labelnya.
- Formulir simulasi memakai label "Nama samaran" dan "Gunakan data contoh". Itu perlindungan yang tepat.
- Agenda opsi MUKER ditandai belum ditetapkan, tombol simpan kalender disembunyikan untuk opsi, dan catatan "tiga opsi merujuk pada satu kegiatan" ada. Logic ini jujur dan spesifik.
- Statistik hanya dari data: 49 program, 13 agenda, 7 departemen. Tidak ada angka karangan.
- FAQ sumber data menyebut Kalender, Organigram, Pendataan, Catatan, tanggal periksa 30 Desember 2026, dan belum sinkron otomatis. Ini contoh copy spesifik yang harus jadi standar bagian lain.
- Nama pengurus tidak dikarang, jabatan saja dengan "Nama menunggu persetujuan".
- Transparansi mencatat angka 2026 tidak menjadi saldo awal otomatis. Kalimat spesifik dan penting, pertahankan.

---

## 2. Copy pengganti siap pakai

Semua copy di bawah hanya memakai fakta yang sudah ada di basis dan dokumen pembanding. Tidak ada kontak, nama, tanggal, atau pengesahan baru yang dikarang. Bagian yang menunggu keputusan ditandai `[KEPUTUSAN MAN]`.

### 2.1 Hero beranda

Eyebrow: `Kabinet HIMAKOM 2027 · Pratinjau`

Judul tetap: `Loka Eksplora`

Paragraf pengganti nama himpunan saja:

> Portal perencanaan Kabinet Loka Eksplora, Himpunan Mahasiswa Ilmu Komputer FMIPA Universitas Lambung Mangkurat. Kalender kegiatan, 49 program kerja, dan struktur tujuh departemen untuk periode 2027 dalam satu tempat.

Strip status di bawah tombol:

> Status pratinjau. Tanggal bertanda Pasti mengikuti kalender perencanaan, tanggal Opsi belum ditetapkan. Pendaftaran OPREC dan aspirasi di situs ini masih simulasi dan tidak mengirim data.

Tombol: `Lihat agenda 2027` (utama), `Lihat 49 program` (kedua). Tombol "Kenali kabinet" diganti karena halaman organisasi saat ini isinya struktur, bukan perkenalan pengurus.

### 2.2 Agenda

Judul dan subjudul sekarang sudah spesifik, pertahankan. Tambah satu kalimat logic bentrok versi publik di catatan bawah, karena logic itu terkunci tetapi belum tampil:

> Kegiatan rutin sampingan dapat berjalan bersamaan dengan kegiatan utama. Yang tidak boleh bersamaan adalah dua kegiatan utama. Jam dan lokasi yang belum ditentukan akan diumumkan menyusul.

Empty state bulan kosong, ganti "Belum ada agenda. Coba tanggal atau bulan lain." menjadi:

> Belum ada agenda terjadwal pada bulan ini. Program yang belum dijadwalkan ada di halaman Program.

Detail agenda, samakan istilah kosong: `Jam (WITA): Belum ditentukan`, `Lokasi: Belum ditentukan`, `Penanggung jawab: Belum ditentukan`.

### 2.3 Program

Subjudul direktori sekarang bagus. Tambah kalimat status jadwal agar 44 program belum dijadwalkan tidak terbaca sebagai program batal:

> Dari 49 program, 3 sudah terjadwal, 1 menunggu penetapan tanggal MUKER, 1 berjalan sepanjang 2027, dan 44 belum dijadwalkan. Belum dijadwalkan berarti tanggalnya belum dikunci, bukan dibatalkan.

Beranda, ganti judul "Jelajahi program" menjadi salah satu:

- Bila tetap tiga kartu pilihan: judul `Contoh program` dengan subjudul `Satu contoh dari PADI, SOSMA, dan ORSE. Lihat semua 49 program di direktori.` `[KEPUTUSAN MAN: apakah tiga ini memang kurasi resmi]`
- Bila diganti logic terjadwal: judul `Program yang sudah terjadwal` dan tampilkan OPREC, Training Organization, LKMM Pra Dasar.

Deskripsi program yang mengulang nama, pola pengganti jujur bila bentuk kegiatan belum tercatat di pendataan:

- Suporteran: `Dukungan kehadiran dan semangat untuk warga HIMAKOM yang bertanding atau tampil mewakili himpunan. Bentuk dukungan per kegiatan menunggu pendataan lanjutan.` (kalimat pertama hanya dipakai bila memang itu maksudnya di pendataan, verifikasi dulu)
- Pekan Minat Bakat: `Rangkaian kegiatan minat dan bakat warga HIMAKOM yang dikelola ORSE. Cabang dan jadwal menunggu pendataan lanjutan.`
- Rakat Keluarga HIMAKOM: `Pertemuan keluarga besar HIMAKOM, antara lain dengan potong tumpeng. Waktu pelaksanaan menunggu pendataan lanjutan.`

### 2.4 Organisasi

Judul halaman ganti dari slogan menjadi:

Eyebrow: `Kabinet 2027`
Judul: `Struktur Loka Eksplora`
Paragraf: `Empat pengurus inti dan tujuh departemen. Wakil Ketua mengelola ICRC, yaitu pemantauan koneksi dan kinerja pengurus, serta Kalender HIMAKOM. Nama dan foto pengurus ditampilkan setelah persetujuan dan pelantikan.`

Visi misi, pilihan utama selama belum disahkan: fold dihapus dari publik, diganti catatan:

> Visi, misi, dan arah gerak kabinet ditampilkan di sini setelah disahkan forum. Rancangan yang beredar sebelumnya belum menjadi keputusan resmi.

Pilihan cadangan bila Man ingin rancangan tetap terlihat untuk bahan diskusi: judul fold `Rancangan visi dan misi, belum disahkan` dan kalimat pertama di dalamnya `Teks berikut adalah rancangan dari Catatan Loka Eksplora. Belum disahkan forum dan belum menjadi arah resmi kabinet.` Label harus di judul fold, bukan paragraf kecil di dalam.

Kartu departemen HARMONI dan PADI selama kepanjangan belum dikunci: tampilkan singkatan dan programnya saja, kepanjangan diganti `Kepanjangan nama menunggu pengesahan`. `[KEPUTUSAN MAN: kunci kepanjangan HARMONI dan PADI]`

Deskripsi jabatan pengurus inti sekarang spesifik, pertahankan. Satu perbaikan: Ketua Umum "menjaga keselarasan arah kabinet" diganti `Memimpin kabinet, mengoordinasikan pengurus inti dan departemen, serta mewakili HIMAKOM ke pihak luar.` (bagian mewakili hanya bila sesuai AD/ART, verifikasi).

### 2.5 Kabar, Galeri, Arsip, Transparansi

Rekomendasi struktur: satu halaman `Kabar dan arsip` dengan empat bagian berurutan, tab dihapus sampai minimal dua bagian punya isi nyata. Copy tiap bagian:

**Kabar**

> Belum ada kabar yang disahkan. Kabar kegiatan diterbitkan setelah kegiatan berjalan dan laporannya ditinjau pengurus. Rencana kegiatan ada di halaman Agenda.

Tombol: `Lihat rencana kegiatan`

**Galeri**

> Dokumentasi kegiatan 2027 belum tersedia karena kegiatannya belum berjalan. Foto diterbitkan dengan keterangan kegiatan, tanggal, dan izin tampil dari yang ada di foto.

Kartu logo tetap boleh, labelnya jujur: `Identitas Loka Eksplora. Aset kabinet, bukan dokumentasi kegiatan.` Perbaiki path gambar ke .svg (K7).

**Arsip**

> Arsip publik memuat dokumen yang sudah disahkan dan boleh dibaca mahasiswa. Dokumen internal, data pribadi pengurus, dan berkas yang belum disahkan tidak ditampilkan di sini.

Isi arsip periode sebelumnya memakai section referensi LPJ di bagian 3, bukan tautan Drive mentah.

**Transparansi**

Hapus daftar triwulan "Belum terbit" sampai jadwal laporan diputuskan. Ganti dengan:

> Laporan keuangan 2027 diterbitkan setelah diverifikasi Bendahara Umum dan disahkan sesuai mekanisme kabinet. Angka periode 2026 tidak menjadi saldo awal 2027 secara otomatis. `[KEPUTUSAN MAN DAN BENDAHARA: berkala laporan, misalnya per triwulan atau per kegiatan, dan apa saja yang publik]`

### 2.6 Aspirasi dan OPREC

Beranda bagian bawah, ganti total:

Judul: `Kanal aspirasi belum dibuka`
Isi: `Pengiriman aspirasi resmi masih disiapkan, termasuk keputusan apakah nama wajib diisi dan siapa yang membaca serta menindaklanjuti. Formulir di situs ini hanya simulasi pengisian dan tidak mengirim pesan ke pengurus.`
Tombol: `Baca penjelasan di Bantuan` mengarah ke FAQ, bukan langsung ke formulir simulasi.

Halaman Bantuan, kartu samping ganti judul `Ruang aspirasi` menjadi `Simulasi aspirasi` dengan isi sekarang yang sudah jujur. Kata "ruang" menjanjikan tempat yang berfungsi, kata "simulasi" tidak.

OPREC: tombol header dihapus. Di detail agenda OPREC dan detail program OPREC, tombol simulasi dipertahankan dengan label sekarang `Simulasi pendaftaran`, ditambah kalimat di atasnya:

> Pendaftaran resmi belum dibuka di situs ini. Tahap seleksi mengikuti jadwal di atas, kanal pendaftarannya diumumkan menyusul.

Modal simulasi, catatan atas pertahankan, satu tambahan di layar selesai:

> Simulasi selesai. Tidak ada data yang disimpan atau dikirim. Ini bukan bukti pendaftaran dan tidak memberi nomor antrean atau prioritas seleksi.

Kalimat terakhir penting karena risiko terbesar simulasi OPREC adalah pendaftar mengira dirinya sudah terdaftar.

### 2.7 FAQ pengganti

Enam pertanyaan sekarang, dua diganti, empat dipertahankan dengan penajaman:

1. **Bagaimana cara bergabung dengan Loka Eksplora?**
   `Rekrutmen direncanakan dua gelombang pada Januari 2027, dilanjutkan wawancara dan pengumuman hasil pada 5 Februari 2027. Kanal pendaftaran resminya belum dibuka di situs ini. Formulir yang ada saat ini hanya simulasi dan tidak mendaftarkan siapa pun.`
2. **Apa arti tanggal Pasti dan Opsi?** Pertahankan jawaban sekarang, tambah: `Tiga tanggal Opsi MUKER adalah alternatif untuk satu kegiatan yang sama, bukan tiga kegiatan.`
3. **Bagaimana mencari kegiatan sesuai minat?** Pertahankan.
4. Ganti pertanyaan anonim menjadi: **Apakah aspirasi saya sudah terkirim kalau saya mengisi formulir di situs ini?**
   `Belum. Formulir aspirasi saat ini simulasi, pesannya tidak dikirim dan tidak disimpan. Kanal aspirasi resmi, termasuk aturan nama dan tindak lanjutnya, masih menunggu keputusan kabinet dan akan diumumkan di halaman ini.`
5. **Di mana kontak dan alamat sekretariat?**
   `Kontak resmi, media sosial, alamat sekretariat, dan jam layanan periode 2027 belum diumumkan. Situs ini tidak menampilkan kontak pribadi pengurus. Pengumuman kontak resmi akan dimuat di halaman ini dan kanal resmi HIMAKOM.` `[KEPUTUSAN MAN: kanal resmi apa saja yang boleh publik]`
6. **Dari mana informasi di portal ini?** Pertahankan, ini yang terbaik. Tambah satu kalimat: `Bila ada perbedaan, dokumen perencanaan yang disahkan forum yang berlaku, bukan halaman ini.`

### 2.8 Footer dan halaman tidak ditemukan

Footer sekarang jujur. Tambah baris sumber dan tanggal periksa agar pengunjung tahu kesegaran data tanpa membuka FAQ:

> Pratinjau Loka Eksplora 2027, HIMAKOM FMIPA Universitas Lambung Mangkurat. Data dari Kalender, Organigram, dan Pendataan Program Kerja 2027, diperiksa 30 Desember 2026, dapat berubah mengikuti keputusan forum.

Tautan footer Galeri dan Arsip dihapus selama isinya kosong, sisakan Tentang kabinet, Bantuan, Agenda, Program.

404 sekarang cukup. Tambah satu kalimat arah: `Mungkin alamatnya berubah atau halamannya belum diterbitkan. Mulai dari beranda untuk melihat agenda dan program 2027.`

---

## 3. Section referensi LPJ: usulan tanpa mengarang isi

### 3.1 Fakta yang boleh dipakai sekarang

Dari inventaris RENCANA-MIGRASI dan brief referensi v2, yang sudah terverifikasi:

- LPJ MUMAKOM 2026 ada 10 berkas, satu per unit: Wakil Ketua, Sekretaris Umum, Bendahara Umum, HR, PSDM, ORSE, SOSMA, KOMINFO, HARMONI, PADI. Tidak ada LPJ Ketua Umum.
- Total sekitar 332,4 MB, berkas terbesar KOMINFO 128,5 MB dan PSDM 93,9 MB.
- Folder sumber milik mumakom26, akses siapa saja yang punya link sebagai Pelihat.
- LPJ digabung per unit, bukan per kegiatan.
- Migrasi ke Doc Wakahima belum dieksekusi, dan izin Doc Wakahima saat ini bisa diubah siapa saja yang punya tautan serta berisi dokumen pribadi. Izin harus diturunkan dulu sebelum LPJ masuk.
- Isi LPJ belum dibaca dalam audit ini. Proker terlaksana, capaian, kendala, keuangan, dan rekomendasi per unit belum diketahui.

Konsekuensi langsung: **tautan Drive LPJ mentah tidak boleh tampil di situs publik.** Alasannya tiga: berkasnya dokumen pertanggungjawaban internal yang sangat mungkin memuat data pribadi, izin folder tujuan belum aman, dan belum ada yang memverifikasi bagian mana yang layak publik. Section referensi harus berbentuk ringkasan hasil baca yang sudah disaring, bukan pintu ke folder.

### 3.2 Dua lapis section: internal dulu, publik menyusul

**Lapis internal (untuk pengurus 2027, tidak di situs publik)**

Halaman atau dokumen "Indeks Referensi LPJ 2026" berisi tabel per unit hasil ekstraksi brief v2: proker terlaksana, batal atau berubah beserta alasan, capaian terukur, kendala berulang, pola keuangan, rekomendasi tertulis, dan inferensi yang ditandai sebagai inferensi. Setiap baris wajib punya rujukan unit dan halaman atau bagian LPJ. Tanpa rujukan, baris itu tidak masuk indeks.

**Lapis publik (di situs, sesudah lapis internal selesai dan disaring)**

Section "Belajar dari periode sebelumnya" di halaman Kabar dan arsip. Isinya bukan LPJ, melainkan pelajaran yang sudah diputuskan jadi penyesuaian 2027. Yang tampil hanya penyesuaian yang benar benar diambil kabinet, dengan alasan singkat. Ini yang membedakan section ini dari arsip kosong: pengunjung melihat keputusan, bukan dokumen mentah.

### 3.3 Copy publik siap pakai (penampung, diisi sesudah LPJ dibaca)

Judul bagian: `Belajar dari periode sebelumnya`

Paragraf pembuka, boleh tampil sekarang karena tidak mengklaim isi LPJ:

> Kepengurusan 2027 disusun dengan membaca laporan pertanggungjawaban periode 2026 dari sepuluh unit: Wakil Ketua, Sekretaris Umum, Bendahara Umum, dan tujuh departemen. Ringkasan pelajaran dan penyesuaian yang diambil kabinet diterbitkan di bagian ini setelah selesai ditinjau. Dokumen LPJ lengkap adalah arsip internal dan tidak ditautkan di sini karena memuat data yang tidak untuk publik.

Empty state selama ringkasan belum selesai:

> Ringkasan referensi LPJ 2026 sedang disusun. Bagian ini diisi setelah tiap unit selesai dibaca dan penyesuaiannya diputuskan, bukan sebelum.

Format tiap kartu pelajaran sesudah terisi, contoh kerangka dengan penampung:

> **[Nama penyesuaian 2027, keputusan kabinet]**
> Tahun sebelumnya: [fakta dari LPJ unit X, rujukan bagian, tanpa data pribadi].
> Penyesuaian 2027: [keputusan yang diambil, misalnya perubahan jadwal, pembagian beban, atau standar administrasi].
> Terlihat di: [tautan ke program atau agenda terkait di situs ini].

Tiga aturan pengisian kartu: satu kartu satu penyesuaian, kalimat "tahun sebelumnya" harus bisa ditunjuk sumbernya di indeks internal, dan kartu hanya terbit bila penyesuaiannya sudah diputuskan, bukan sekadar diusulkan.

### 3.4 Kerangka indeks internal per unit

Tabel ini yang diisi pembaca LPJ, mengikuti format hasil brief v2. Kolom terakhir menghubungkan ke situs.

| Unit | Proker terlaksana | Batal atau berubah dan alasan | Capaian terukur dan bukti | Kendala berulang | Pola keuangan | Rekomendasi tertulis | Penyesuaian 2027 yang diputuskan | Rujukan halaman LPJ |
|---|---|---|---|---|---|---|---|---|
| Wakil Ketua | [diisi dari LPJ] | | | | | | | |
| Sekretaris Umum | | | | | | | | |
| Bendahara Umum | | | | | | | | |
| HR | | | | | | | | |
| PSDM | | | | | | | | |
| ORSE | | | | | | | | |
| SOSMA | | | | | | | | |
| KOMINFO | | | | | | | | |
| HARMONI | | | | | | | | |
| PADI | | | | | | | | |

Peta preseden 49 program, tabel pendamping:

| Program 2027 | Unit | Preseden 2026: ada, berubah nama, atau baru | Risiko lama yang berulang | Penyesuaian | Rujukan |
|---|---|---|---|---|---|
| [49 baris mengikuti programs.js id 1 sampai 49] | | [diisi sesudah LPJ dibaca] | | | |

Catatan nama yang sudah terlihat dari inventaris dan perlu dicocokkan saat membaca: kepanjangan HARMONI dan PADI di LPJ 2026 berbeda dari departments.js 2027 (K11). Peta preseden harus mencatat perubahan nama departemen dan program, bukan menganggapnya program baru.

### 3.5 Urutan kerja dan gate

1. Turunkan izin Doc Wakahima jadi orang tertentu saja. Ini gate pertama, sebelum salinan LPJ masuk, karena folder itu berisi dokumen pribadi dan izinnya saat ini terbuka untuk siapa saja yang punya tautan.
2. Salin 10 berkas LPJ, verifikasi jumlah, nama, dan ukuran tampil. Sumber tetap utuh, nama asli dipertahankan di arsip asli.
3. Baca per unit, isi indeks internal dan peta preseden dengan rujukan halaman. Pisahkan fakta, inferensi, rekomendasi.
4. Cocokkan penyesuaian Catatan Loka Eksplora lawan bukti LPJ: didukung, bertentangan, atau belum ada bukti.
5. Kabinet memutuskan penyesuaian mana yang diambil. Hanya yang diputuskan yang naik ke section publik.
6. Saring data pribadi sebelum publikasi: nama lengkap boleh hanya untuk jabatan publik yang sudah disahkan, nomor WhatsApp, email pribadi, NIM, KTP, KTM, KRS tidak pernah tampil.
7. Terbitkan kartu pelajaran di situs dengan tautan ke program atau agenda terkait.

Keputusan yang menunggu Man: struktur folder tujuan, penurunan izin Doc Wakahima, kedalaman indeks (ringkasan per unit atau bedah per program), dan siapa pembaca tiap LPJ. Empat hal ini sudah tercatat di RENCANA-MIGRASI dan brief v2, belum ada jawaban tercatat.

---

## 4. Audit README pola Zadify

Pola Zadify yang jadi acuan dari audit overhaul README: banner identitas di atas, demo yang langsung bisa diklik, visualisasi screenshot asli fitur utama, penjelasan per menu, cara pakai step by step, data dan logic, struktur, instalasi lokal, batasan, lisensi. README push-v2 sudah punya hampir semua tulang itu. Yang kurang adalah ketepatan klaim dan bagian pemeliharaan.

### 4.1 Tabel audit

| Elemen pola Zadify | Keadaan README sekarang | Nilai | Perbaikan |
|---|---|---|---|
| Banner identitas | Ada, SVG 1600x480, navy, bintang, angka 49 program 13 agenda 7 departemen | Cukup | Banner memakai Arial dan gradasi biru generik, tidak memakai Plus Jakarta Sans dan navy logo persis. Samakan dengan identitas situs. Angka di banner harus ikut berubah bila data berubah, catat di checklist pemeliharaan |
| Demo bisa diklik | Ada tautan https://lokaeksplora.vercel.app | Perlu verifikasi | Tautan demo belum diverifikasi hidup dan isinya sama dengan basis ini dalam audit ini. Verifikasi sebelum README publik, dan tulis statusnya: demo pratinjau noindex, bukan situs resmi |
| Visualisasi screenshot asli | Desktop dan mobile SVG berisi gambar WebP tertanam | Cukup | Tambah keterangan di bawah tiap gambar: halaman apa, lebar viewport, tanggal ambil. Tambah satu screenshot fitur utama selain beranda, misalnya detail agenda opsi MUKER atau direktori program dengan filter, karena itu pembeda situs ini |
| Penjelasan per menu | Daftar fitur 6 butir | Cukup | Butir 5 "Kabar dan Bantuan, informasi kabinet dan pertanyaan umum" melebihkan isi Kabar yang kosong. Tulis apa adanya, lihat draf 4.2 |
| Cara pakai step by step | 4 langkah | Baik | Tambah langkah simulasi dengan peringatan tidak mengirim data, dan langkah simpan kalender hanya untuk tanggal pasti |
| Data dan logic | Ada, menyebut programs, events, departments, opsi MUKER, nama terkunci | Baik | Dua ketidaktepatan: lokasi disebut tampil "Belum ditentukan" padahal daftar agenda menampilkan "Lokasi menyusul" dan detail "Menunggu konfirmasi" (K13). Tambah sumber data dan tanggal periksa seperti FAQ, status jadwal 44 belum dijadwalkan, dan logic bentrok utama lawan rutin |
| Menjalankan lokal | Perintah server dan alasan modul ES | Baik | Tambah catatan tidak ada langkah build dan tidak ada dependensi yang perlu dipasang |
| Struktur direktori | Ada | Cukup | Baris assets menyebut font, padahal font tertanam sebagai data URI di main.css dan assets hanya berisi logo, ilustrasi, dan berkas lisensi font. Betulkan keterangannya |
| Batasan | Ada, backend, login, sinkronisasi, nama, kontak, lokasi | Baik | Tambah: kabar dan galeri dokumentasi belum ada, transparansi belum terbit, visi misi belum disahkan, kepanjangan HARMONI dan PADI belum dikunci |
| Lisensi | MIT, berkas LICENSE atas nama Rahman CH | Perlu keputusan | MIT untuk kode masuk akal, tetapi README tidak membedakan kode dengan konten organisasi: logo, nama kabinet, data program, dan dokumen HIMAKOM bukan milik pribadi dan tidak otomatis ikut MIT. Tambah kalimat batas lisensi. `[KEPUTUSAN MAN: apakah repo ini publik, dan lisensi konten organisasi]` |
| Sumber dan pemeliharaan data | Tidak ada | Kurang | Bagian terpenting yang hilang. Siapa mengubah data, dari spreadsheet mana, bagaimana cara memperbarui programs.js dan events.js, dan checklist sesudah mengubah: angka banner, screenshot, FAQ tanggal periksa, footer |
| Privasi lokal | Tidak ada | Kurang | Situs menyimpan tema dan program tersimpan di localStorage browser, formulir simulasi tidak menyimpan. Tulis satu paragraf, ini bukti klaim simulasi di README |
| Referensi LPJ dan arsip | Tidak ada | Kurang | Satu paragraf menunjuk section referensi LPJ dan menegaskan dokumen LPJ lengkap tidak ada di repo dan tidak ditautkan publik |

### 4.2 Draf README pengganti siap pakai

Draf ini mempertahankan struktur sekarang, membetulkan klaim, dan menambah bagian yang hilang. Tautan demo ditandai verifikasi.

```markdown
![Loka Eksplora](docs/readme/readme-banner.svg)

# Loka Eksplora

Portal perencanaan Kabinet HIMAKOM FMIPA Universitas Lambung Mangkurat periode 2027. Kalender kegiatan, direktori 49 program kerja, dan struktur organisasi dalam satu tempat.

**Demo pratinjau:** https://lokaeksplora.vercel.app [verifikasi hidup dan isi sama dengan repo ini sebelum publikasi]

> Status pratinjau, belum situs resmi dan belum terindeks mesin pencari. Konten 2027 adalah rencana: tanggal Opsi belum ditetapkan, nama dan foto pengurus belum ditampilkan, kontak resmi belum diumumkan. Formulir OPREC dan aspirasi adalah simulasi lokal yang tidak mengirim atau menyimpan data. Ilustrasi hero adalah ilustrasi, bukan dokumentasi kegiatan.

## Visualisasi

![Beranda desktop](docs/readme/desktop.svg)
Beranda pada viewport desktop, diambil [tanggal].

![Beranda mobile](docs/readme/mobile.svg)
Beranda pada viewport mobile, diambil [tanggal].

[Tambah satu screenshot detail agenda atau direktori program, fitur pembeda situs ini.]

## Fitur

1. **Beranda** agenda terdekat dan kalender bulan berjalan.
2. **Agenda** 13 kegiatan Kalender HIMAKOM 2027: 10 bertanggal pasti dan 3 opsi untuk satu Musyawarah Kerja. Filter status tanggal, kalender per bulan, dan simpan ke kalender untuk tanggal pasti.
3. **Program** direktori 49 program kerja, 37 program departemen dan 12 program atau tanggung jawab pengurus inti, dengan pencarian, filter unit dan status, detail, dan simpan program di browser.
4. **Organisasi** empat pengurus inti termasuk Wakil Ketua pengelola ICRC, dan tujuh departemen HR, PSDM, ORSE, SOSMA, KOMINFO, HARMONI, PADI. Nama pengurus menyusul persetujuan dan pelantikan.
5. **Kabar dan arsip** saat ini masih kosong secara jujur: belum ada kabar yang disahkan, dokumentasi kegiatan belum tersedia, laporan keuangan belum terbit.
6. **Bantuan** pertanyaan umum soal OPREC, status tanggal, aspirasi, kontak, dan sumber data.
7. **Simulasi OPREC dan aspirasi** latihan pengisian di browser. Tidak mengirim, tidak menyimpan, bukan bukti pendaftaran.

## Cara memakai

1. Buka demo, lihat agenda terdekat di beranda.
2. Masuk Agenda, saring tanggal Pasti atau Opsi, buka detail untuk jam, lokasi, dan penanggung jawab. Yang belum dikunci tampil Belum ditentukan.
3. Simpan ke kalender hanya tersedia untuk tanggal pasti. Tiga opsi MUKER adalah alternatif satu kegiatan, tunggu penetapan forum.
4. Masuk Program, cari kata minat atau saring per departemen dan status jadwal.
5. Masuk Organisasi untuk melihat tanggung jawab pengurus inti dan bidang tiap departemen.

## Data dan logic

- Sumber data: Kalender HIMAKOM 2027, Organigram, dan Pendataan Program Kerja 2027, tiga spreadsheet terpisah yang tidak digabung. Salinan di repo diperiksa 30 Desember 2026 dan belum tersinkron otomatis. Bila berbeda, dokumen yang disahkan forum yang berlaku.
- `programs.js` 49 program, id 1 sampai 49. Statusnya 3 sudah terjadwal, 1 opsi tanggal MUKER, 1 berjalan sepanjang 2027, 44 belum dijadwalkan. Belum dijadwalkan berarti tanggal belum dikunci, bukan dibatalkan.
- `events.js` 13 agenda, tiap agenda terhubung ke program lewat `pid`, dengan status kepastian tanggal dan jenis kegiatan utama atau rutin sampingan. Kegiatan rutin boleh bersamaan kegiatan utama, dua kegiatan utama tidak.
- `departments.js` tujuh departemen dan bidangnya. Kepanjangan HARMONI dan PADI menunggu pengesahan.
- Nama terkunci: Imagine Week of HIMAKOM dan HIMAKOM Tech Club.
- Jam, lokasi, dan penanggung jawab yang belum dikunci tampil Belum ditentukan, tidak dikarang.

## Referensi periode sebelumnya

Perencanaan 2027 membaca LPJ MUMAKOM 2026 dari sepuluh unit sebagai referensi. Dokumen LPJ lengkap adalah arsip internal, tidak ada di repo ini dan tidak ditautkan publik karena memuat data yang tidak untuk publik. Yang diterbitkan di situs hanya ringkasan pelajaran dan penyesuaian yang sudah diputuskan kabinet, sesudah selesai ditinjau.

## Privasi

Tidak ada backend dan tidak ada data yang dikirim ke server. Browser menyimpan dua hal secara lokal: pilihan tema dan daftar program yang disimpan pengguna. Isian formulir simulasi hilang saat dialog ditutup.

## Menjalankan lokal

Tidak ada dependensi dan tidak ada langkah build.

    python3 -m http.server 8080

Buka http://localhost:8080. Server HTTP diperlukan karena kode memakai modul ES, membuka index.html langsung dari berkas tidak akan jalan. Untuk Vercel gunakan preset Other, direktori akar berisi index.html, tanpa langkah build. Header keamanan dan noindex diatur di vercel.json selama status pratinjau.

## Memelihara data

Data diubah dari spreadsheet sumbernya dulu, lalu disalin ke programs.js, events.js, atau departments.js. Sesudah mengubah data, periksa: angka di banner README, screenshot visualisasi, tanggal periksa di FAQ dan footer, dan status jadwal di bagian Data dan logic. Jangan mengedit angka di README tanpa mengubah datanya, dan jangan mengubah data tanpa memperbarui README.

## Struktur

    index.html 404.html main.css
    app.js base.js icons.js rules.js work.js
    programs.js events.js departments.js
    assets/ logo dan ilustrasi SVG, berkas lisensi font
    docs/readme/ banner dan screenshot README

Font Plus Jakarta Sans dan DM Sans tertanam sebagai data URI di main.css, lisensinya di assets.

## Batasan

Belum ada backend, login pengurus, sinkronisasi Drive, kabar terbit, dokumentasi galeri, laporan transparansi, kontak resmi, serta nama dan foto pengurus. Visi misi kabinet dan kepanjangan HARMONI dan PADI menunggu pengesahan. Situs tetap noindex sampai keputusan publik resmi dikunci.

## Lisensi

Kode berlisensi MIT, lihat LICENSE. Nama dan logo Loka Eksplora dan HIMAKOM, data program kerja, serta dokumen organisasi adalah milik organisasi dan tidak ikut dilisensikan MIT.
```

### 4.3 Catatan penerapan draf README

- Keterangan screenshot dan tanggal ambil wajib diisi dari pengambilan sebenarnya, bukan dikarang.
- Screenshot ketiga dipilih dari fitur pembeda: detail agenda opsi MUKER yang menunjukkan label belum ditetapkan, atau direktori program dengan filter aktif. Itu bukti visual logic jujur situs ini, lebih kuat daripada screenshot beranda kedua.
- Kalimat lisensi konten organisasi hanya dipakai bila Man menyetujui repo publik dengan MIT untuk kode. Bila repo tetap privat, bagian lisensi cukup menyebut status internal.
- Angka 37 program departemen dan 12 pengurus inti di draf mengikuti subjudul direktori di app.js. Cocokkan sekali lagi lawan programs.js sebelum terbit.

### 4.4 Usulan DESIGN.md pengganti

```markdown
# DESIGN Loka Eksplora

Design read: portal perencanaan mahasiswa HIMAKOM, identitas Editorial Navy dari logo monogram L dan bintang empat arah.
Ditolak: gradasi ungu, hero slogan generik, kartu statistik karangan, foto stok, kabar contoh, nama pengurus contoh.
Warna: navy #001235 dominan, putih, aksen kuning bintang hanya untuk fokus dan penanda status.
Tipografi: Plus Jakarta Sans untuk judul, DM Sans untuk isi.
Copy: spesifik dan jujur status. Yang belum disahkan, belum dijadwalkan, atau masih simulasi ditulis apa adanya di tempat yang terlihat, bukan disembunyikan di catatan kecil.
Aturan: satu aksi utama per layar dan aksi itu harus layanan yang benar benar ada, target sentuh 44px, kontras AA, reduced motion, screenshot desktop dan mobile sebelum rilis.
```

---

## 5. Daftar keputusan Man yang mengunci konten

Diurutkan dari yang paling menghalangi publikasi:

1. Status situs: tetap pratinjau noindex atau publik resmi, dan kapan. Menentukan meta, og, README demo, dan label pratinjau di semua halaman.
2. Visi misi: disahkan forum atau tetap rancangan. Menentukan fold organisasi tampil atau hilang (K2).
3. Kontak resmi yang boleh publik: email, media sosial, alamat sekretariat, jam layanan. Menentukan FAQ kontak dan footer (K9).
4. Kanal aspirasi resmi dan aturannya: anonim atau bernama, siapa membaca, tindak lanjut. Menentukan copy aspirasi berhenti jadi simulasi (K5, K8).
5. Kanal pendaftaran OPREC resmi dan penanggung jawabnya. Menentukan CTA OPREC boleh jadi utama atau tetap simulasi (K4).
6. Kepanjangan HARMONI dan PADI. Menentukan kartu departemen (K11).
7. Nama dan foto pengurus tampil atau jabatan saja, dan sesudah pelantikan atau sebelumnya.
8. Opsi MUKER yang dipilih forum. Menentukan tiga opsi jadi satu tanggal pasti.
9. Jadwal dan cakupan laporan transparansi. Menentukan bagian transparansi tampil atau disembunyikan (K6).
10. Tiga program contoh di beranda: kurasi resmi atau ganti logic terjadwal (K10).
11. LPJ: penurunan izin Doc Wakahima, struktur folder, kedalaman indeks, pembaca tiap unit. Menentukan section referensi bisa diisi (bagian 3.5).
12. Repo dan lisensi: publik atau privat, MIT hanya kode atau termasuk konten. Menentukan bagian lisensi README.

## 6. Urutan penerapan yang disarankan

1. Perbaiki bug galeri .png menjadi .svg (K7) dan samakan istilah kosong agenda (K13). Kecil, langsung terasa.
2. Turunkan CTA simulasi dari header dan beranda (K4, K5), pasang copy hero dan strip status (2.1).
3. Ganti judul dan paragraf organisasi, sembunyikan atau labeli rancangan visi misi (K1, K2, copy 2.4).
4. Gabung Kabar, Galeri, Arsip, Transparansi jadi satu halaman berstatus jujur (K6, copy 2.5).
5. Ganti FAQ aspirasi dan kontak (K8, K9, copy 2.7), footer dan 404 (2.8).
6. Terapkan draf README sesudah demo diverifikasi dan screenshot berketerangan diambil (4.2).
7. Jalankan gate LPJ berurutan dari penurunan izin Doc Wakahima (3.5). Section publiknya terbit paling akhir, sesudah indeks internal dan keputusan penyesuaian ada.

Tidak ada push yang dilakukan dalam audit ini. Basis push-v2-skills tidak diubah.
