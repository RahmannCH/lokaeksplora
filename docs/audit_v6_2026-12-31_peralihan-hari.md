# Audit 06 | 31 Desember 2026 | Pergantian hari, pencarian dan pemulihan

Seorang mahasiswa yang mencari **7 Januari** sekarang menemukan OPREC Gelombang 1 meski kalender menuliskan rentang 5–15 Januari. Jika halaman dibiarkan terbuka sampai tanggal 16 WITA, penanda gelombang pertama berubah menjadi **Lewat**. Itu hanya menjelaskan posisi tanggal. Realisasi program tetap memerlukan konfirmasi.

Pembanding utama adalah [versi 05, a2e8aa6](https://github.com/RahmannCH/lokaeksplora/tree/v5). [Audit 05](audit_v5_2026-12-31_portal-dan-panel.md) memuat sumber organisasi, pedoman desain, perubahan identitas dan hasil awal. [Catatan revisi 06](revisi_v6_2026-12-31_pencarian-dan-pemulihan.md) memuat contoh masukan dan cara mengulang uji. Dokumen dan skema sebelumnya dipertahankan.

## Temuan yang mengubah pengalaman pengguna

| Prioritas | Yang terjadi pada versi sebelumnya | Perbaikan dan bukti |
|---|---|---|
| Tinggi | Dalam jeda pembaruan tengah malam, klik unduh bisa memicu kesalahan saat pilihan terakhir sudah lewat. | Hitung ulang kelayakan saat klik. Jika kosong, hentikan unduhan, tampilkan keterangan dan arahkan fokus ke Tersimpan. |
| Tinggi | Kalender sudah berganti hari, tetapi isi dialog dan jumlah agenda tersimpan bisa tertinggal. Filter juga kehilangan fokus. | Perbarui tanggal dan jumlah saat hari WITA berubah, jaga fokus, teks pencarian dan pilihan daftar terlipat. Enam skenario yang gagal pada pembanding diuji lagi di [midnight.py](../tests/midnight.py) dan lulus. |
| Tinggi | Pada layar mendatar 568 × 320 dan 667 × 375, fokus akhir bulan bisa berada di luar layar. Header dialog juga menutup sebagian baris pada layar sempit dengan teks besar. | Gulirkan tanggal aktif seperlunya dan lepaskan header melekat pada ruang pendek. [Uji fokus](../tests/focus.py) memeriksa minimal 95% area kontrol dan titik tengahnya. Tampilan [PSDM](../test-results/visual/psdm-dark-390.png) memberi konteks daftar panjang. |
| Sedang | Buka pencarian dari menu ponsel lewat Ctrl+K, lalu tutup. Fokus bisa jatuh pada elemen tersembunyi. | Kembalikan fokus ke tombol Menu. Uji juga langkah Tab dan Shift+Tab. |
| Sedang | Hari di tengah rentang sulit dicari. | [Pencarian tanggal](../test-results/visual/pencarian-dark-390.png) memakai batas awal dan akhir inklusif. Hari yang kosong tetap punya pintasan ke kalender. Parser yang sama digunakan di panel. |
| Sedang | Halaman gagal dimuat atau alamat keliru membuat pengunjung kehilangan jalur kembali. | [Muat ulang](../test-results/visual/pemulihan-light-390.png) menjaga tujuan awal. Pengujian memutus modul jadwal, lalu memulihkannya sampai HIMAKOM Tech Club terbuka. [404](../test-results/visual/404-dark-390.png) tetap bisa dipakai tanpa JavaScript. API lokal tetap mengembalikan JSON. |

Sesuai [panduan W3C tentang fokus](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), pemeriksaan mencakup lapisan yang menutupi kontrol. Target 95% adalah keputusan pengujian proyek. Pengujian titik tengah melengkapi pemeriksaan posisi karena sebuah tombol bisa berada di dalam layar sekaligus tertutup header.

## Keputusan publik yang tetap berlaku

- Direktori menampilkan 49 entri di tujuh departemen dan pengurus inti. Empat program memiliki rentang di kalender. Lima tahap OPREC masuk Rekrutmen. Opsi MUKER 27–28 Februari, 27–28 Maret dan 3–4 April tetap ditampilkan sampai forum menentukan pilihan.
- Batal disembunyikan, Ditunda menunjukkan tanggal awal, dan warna khusus kegiatan didahulukan. Dua agenda utama yang tumpang tindih diberi peringatan keras. Utama dengan rutin mendapat catatan ringan. Dua rutin maupun dua opsi untuk kegiatan yang sama tidak menghasilkan peringatan.
- Penanda waktu, lokasi, keuangan dan dokumen yang belum dikonfirmasi tidak diisi dengan perkiraan. Struktur hanya memuat jabatan. Lihat [kalender](kalender_v5_2026-12-30.md), [panel](panel_v5_2026-12-30.md) dan [backend](backend_v5_2026-12-30.md).
- Monogram putih-perak memakai bidang #021446, termasuk di halaman 404. Periksa [tema terang](../test-results/visual/logo-bersih-390.png), [tema gelap](../test-results/visual/logo-bersih-dark-390.png) dan [panel](../test-results/visual/panel-kalender-390.png). Contoh penundaan di panel berasal dari data uji.

## Pengujian putaran akhir

Linux, Node 24, Chromium 138 headless, Playwright Python dan axe-core 4.14.1. Setiap hitungan di tabel berasal dari satu rangkaian uji. Pengulangan tidak dijumlahkan sebagai cakupan baru.

| Pemeriksaan | Hasil |
|---|---|
| Validasi, unit dan build | 49 entri, 7 departemen dan 13 agenda tervalidasi. 63 dari 63 tes lulus. Build berhasil. |
| Perjalanan pengguna | 90 tampilan portal dalam dua tema. Alur favorit, ekspor, tautan, formulir, tab kedua, penyimpanan ditolak, kegagalan modul dan JavaScript mati lulus. |
| Panel lokal | Lima jenis peran, 48 tampilan serta 20 pemeriksaan axe. Alur konflik, respons terputus dan sesi lulus. |
| Visual, seed 31 | 384 pemeriksaan tata letak dan 48 pemindaian axe di portal tanpa temuan dari aturan yang dijalankan. Pemeriksaan tambahan terpisah pada 23 keadaan termasuk pencarian, menu dan kegagalan muat juga tidak melaporkan pelanggaran. |
| [Katalog](../tests/catalog.py) | 365 hari dalam empat konfigurasi zona waktu dan ukuran layar. Total 1.460 pencarian, 196 pembukaan detail program dan 52 tautan agenda sesuai data build. Ini menguji konsistensi, sedangkan validasi sumber dilakukan terpisah. |
| Privasi | Pemindaian teks sumber dan hasil build dilengkapi OCR pada 25 tangkapan layar dan 4 aset raster. Satu tanda dari OCR pada [footer organisasi](../test-results/visual/organisasi-1440.png) diperiksa langsung dan cocok dengan email resmi. Pemindaian pola dan OCR punya keterbatasan. Riwayat Git tidak dicakup. |

Pada salah satu pengulangan, dialog pencarian masih terbuka saat tes hendak mengklik tombol di belakangnya. Kolom pencarian bawaan browser bisa menggunakan Escape untuk menghapus isian. Tes kini menekan tombol tutup dan memastikan dialog hilang sebelum lanjut. Jalur Escape tetap diuji tersendiri pada keyboard dan menu ponsel.

## Beban awal dibanding versi 04

Pengamatan lokal mencakup 48 pembukaan dengan konteks browser baru, dua versi, empat halaman, lebar 390 dan 1.440 piksel serta tiga pengulangan per kombinasi. Median jumlah bita isi respons navigasi dan sumber daya dari Performance API sama pada kedua lebar. Pengukuran menggunakan server HTTP statis lokal, tema terang dan preferensi pengurangan gerak.

| Halaman | Versi 04, bita | Versi 06, bita | Perubahan |
|---|---:|---:|---|
| Beranda | 497.144 | 527.522 | Naik 30.378 |
| Agenda | 497.144 | 333.458 | Turun 163.686 |
| Program | 497.144 | 333.458 | Turun 163.686 |
| Galeri | 1.502.904 | 350.412 | Turun 1.152.492 |

Galeri menggunakan pratinjau WebP. Agenda dan Program tidak perlu mengambil gambar utama beranda saat dibuka langsung. Beranda menjadi lebih berat dengan dua entri permintaan tambahan. Aset beranda tetap 360.116 bita pada kedua versi. Prioritas berikutnya adalah memeriksa bagian skrip yang bisa dimuat setelah diperlukan, sambil menjaga kalender dan jalur tanpa JavaScript. Angka ini tidak memprediksi waktu muat di jaringan seluler.

## Sebelum dibuka untuk umum

1. Cocokkan rekap 23 dengan 49 entri direktori dan konfirmasikan bagan bertajuk 2026 untuk periode 2027. Penelusuran sepuluh LPJ per halaman belum lengkap. Pertahankan status pratinjau.
2. Uji pembaca layar, perangkat fisik, browser lain, impor kalender dan PowerShell 5.1. Tangkapan layar di sini berasal dari Chromium simulasi.
3. Tinjau skema v1 jika tersedia. Uji lokal menggunakan v2 dan v3 pada PGlite kosong. Formulir publik masih simulasi. Supabase dan deployment Vercel tidak dihubungkan. Perilaku 404 di domain tujuan perlu diverifikasi setelah pemilik mengaktifkan pratinjau.
