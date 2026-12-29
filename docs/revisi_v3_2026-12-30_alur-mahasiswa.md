# Revisi 03 | 30 Desember 2026 | Alur mahasiswa

Basis Git v1 adalah 661f67b6a13223d6a16433fcf79ef2906cdf771c dari RahmannCH/lokaeksplora. Dokumen revisi 02 tetap menjadi catatan historis. Tujuan Git sudah diputuskan, tanpa tanda hubung.

## Perubahan bagi mahasiswa

1. Dari beranda, pilih salah satu dari tujuh departemen. Direktori membuka hasil terfilter. Angka berasal dari kumpulan program unit yang sama.
2. Cari nama atau singkatan, padukan dengan unit dan status. Tekan penanda untuk menyimpan pilihan di browser. Buka Tersimpan untuk melihat agenda berikutnya yang cocok. Daftar kosong menyediakan cara kembali.
3. Di Agenda, filter bulan dan status tetap berlaku saat memilih hari. Legenda membuka detail untuk setiap kegiatan, termasuk yang memiliki warna sama. Opsi MUKER bisa dibandingkan lintas bulan.
4. Salin tautan detail atau unduh ICS untuk agenda yang memenuhi syarat. Tanggal akhir ICS eksklusif. OPREC dan aspirasi masih simulasi dengan data contoh.
5. Saat JavaScript mati daftar sederhana tetap ada. Ketika modul gagal, pesan dan tautan muat ulang tampil di atas daftar.

## Kontrak data untuk integrasi berikutnya

- Lapisan publik hanya menerima show boolean true dan status yang dikenal. ID agenda harus unik, pid mengacu ke program, dan rentang harus valid untuk 2027.
- publicSchedule memilih atribut yang tampil, mengganti nama penanggung jawab dengan unit dan menolak kolom tambahan. programSchedule menghitung ulang status publik. Data sumber tetap harus disaring sebelum masuk ke repositori publik.
- Usulan untuk API kelak mencakup pembatasan hak per operasi dan unit di server, pengujian tanpa sesi, pembatasan atribut, RLS dan validasi transaksi. Jangan menaruh kunci server pada bundle klien.
- Source Windows, /api, /admin, lib dan skema SQL lama belum tersedia. Tidak ada migrasi SQL baru, integrasi Supabase atau perubahan database dalam revisi ini.
