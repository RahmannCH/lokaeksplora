# Audit 03 | 30 Desember 2026 | Portal publik Loka Eksplora

## Dasar pemeriksaan

Salinan main 661f67b menjadi acuan v1. Perubahan melanjutkan kandidat 02 di workspace terisolasi. Lihat [arah desain](../DESIGN.md), [rincian perbaikan](revisi_v3_2026-12-30_alur-mahasiswa.md), [log pengujian](../test-results/test.log) dan [render Chromium](../test-results/visual/).

| Sumber | Revisi yang diperiksa | Penerapan |
|---|---|---|
| [Anti Slop](https://github.com/miqdadbadjuber/anti-slop/tree/52d3fb00f8a7b66d34e0fdafd381920914e59c41) | 52d3fb0 | Core dan UI, tujuan elemen, bukti perilaku, batas klaim |
| [Design Taste](https://github.com/madebymustafa/design-taste/tree/c4a6bff0871eb4b15371b0e7d2751628b0ed4608) | c4a6bff | Hierarki direktori, tipografi, jarak dan komposisi asimetris |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/c5bf3c9af7498dd38ffc0cf74b3c244208d42ea6) | c5bf3c9 | Pencarian sistem desain kampus dan acara, fokus dialog, target sentuh, label formulir dan alur kembali |

Instalasi workspace mencakup 7 + 24 + 7 modul. Nama core yang tersedia adalah design-taste. Gunakan modul sesuai fungsi. Rekomendasi awal pola portofolio kurang cocok untuk pencarian jadwal. Pencarian kedua mengenai kalender komunitas menghasilkan arah hero visual yang memberi ruang bagi konten berikutnya. Portal mempertahankan palet kabinet dan font lokal. Tidak memuat pustaka animasi atau menambahkan ilustrasi baru.

## Temuan dan hasil pemeriksaan

| Aturan | Hasil dan bukti |
|---|---|
| R02, R15, R16 | PASS pada label alur utama. Nama aksi spesifik, data kosong pada jadwal digantikan keterangan yang bisa dipahami. |
| R03, R34 | PASS pada 90 kombinasi 9 halaman × 5 lebar × 2 tema untuk lebar dokumen dan pemuatan gambar. Lebar 320, 390, 768, 1024, 1440 piksel. Bukti di journeys.py. |
| R17, R18, R23, R36, R38 | PASS pada sampel konten. Jumlah program dihitung dari data. Logo dan hero berasal dari aset proyek. Tidak menambahkan pengurus, testimoni atau hasil kegiatan fiktif. |
| R24, R26, R28 | PASS pada alur yang diuji di bawah. FAQ membahas rekrutmen, aspirasi dan singkatan. Kontak eksternal diperiksa dari href saja. |
| R25 | Warna teks utama dan sekunder memakai token terang/gelap. Latar navy bagi logo diuji dengan computed style. Kontras setiap piksel hero dan seluruh state belum disertifikasi. |
| R27 | PASS untuk hasil kosong, tanpa JS dan kegagalan impor data yang disengaja. Status loading tersedia di HTML. |
| R32, R39 | PASS untuk Escape pada menu dan dialog, tombol panah galeri, serta fokus kembali ke pencarian. Label visual dan kontrol native. Belum diuji dengan pembaca layar atau seluruh urutan Tab. |
| R33, R35 | Perubahan ditulis langsung di sumber. Build dan skenario interaktif dijalankan. Belum ada pemeriksaan manual setiap kombinasi kontrol. |
| R37, R40 | Arah visual ada di DESIGN.md. Hero WebP memiliki ukuran dan prioritas tinggi, font lokal. Core Web Vitals pengguna nyata belum diukur. |
| R01, R04, R06, R07, R08, R09 | Gradasi menjaga judul di atas ilustrasi. Bintang empat arah menyambung identitas. Tanpa tekstur grid dekoratif. Label agenda menjelaskan waktu dan status. |
| R10, R12, R13, R14, R19, R22 | Fokus pada pemisah baris, kalender dan dialog. Tanpa animasi berulang. Ilustrasi perjalanan berasal dari portal. |
| R05, R11, R20, R21, R29, R30, R31 | Kalendarnya memakai grid tanggal, program berupa daftar dan organisasi mengikuti jabatan. Warna jadwal terpisah dari aksen merek. Tema berfungsi di kedua mode. |
| C1 sampai C5 | Alasan visual dicatat, alur diuji dengan data asli dan fixture terisolasi, klaim dibatasi bukti. |

## Catatan interaksi yang dijalankan di Chromium

- Menu ponsel terbuka, Escape menutup dan tema berganti.
- Pilih PADI dari beranda, lalu reset menampilkan 49 entri. Pencarian HTC memberi satu hasil. Kata uji yang tidak ditemukan memberi nol hasil.
- Filter sudah terjadwal, simpan OPREC, muat ulang dan buka Tersimpan. Hapus dari dialog, daftar menjadi kosong.
- Pilih Februari dan Opsi, tekan 27 Februari. Filter tetap Opsi. Hapus filter tanggal, buka legenda dan pastikan opsi tidak menyediakan ekspor.
- Bandingkan tiga tanggal MUKER, buka opsi Maret, buka agenda setahun dan pindah bulan bolak-balik.
- Buka agenda dari tautan langsung. Unduh ICS dan cek tanggal akhir eksklusif. ID tak tersedia menghasilkan penjelasan.
- Buka visi dan empat misi. Filter lalu buka detail masing-masing dari tujuh departemen.
- Buka bantuan dan FAQ, tes validasi kosong, tinjau, ubah dan selesaikan dua simulasi dengan data contoh.
- Buka pencarian, temukan Tech Club, tutup dan cek fokus. Buka galeri, pindah dengan tombol panah, periksa dua variasi logo.
- Uji terpisah untuk Batal, Ditunda, warna, empat aturan bentrok dan batas hari WITA. Agenda uji tidak ditulis ke artefak publik.

**Batas bukti.** Pemeriksaan ini berbasis Chromium headless di Linux. Belum mencakup PowerShell 5.1, perangkat fisik, Safari, Firefox, backend Windows, database atau deployment. Tidak ada klaim lulus audit aksesibilitas penuh. Pemindai pola teks tidak menggantikan pemeriksaan manual data sebelum commit. File uji, dokumen, dan sumber skill tidak dimasukkan ke dist.
