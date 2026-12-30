# Revisi 05 | 31 Desember 2026 | Alur mahasiswa dan sumber data

Berkas ini melanjutkan [kontrak v4](revisi_v4_2026-12-30_kontrak-api.md). Perubahan aplikasi tidak mengubah nomor versi respons publik. Yang berubah adalah cara data diperiksa sebelum ditampilkan serta perilaku portal saat status, koneksi, atau ukuran layar berubah.

## Kontrak halaman

| Kebutuhan | Jalur contoh | Perilaku yang bisa diuji |
|---|---|---|
| Cari jadwal yang bisa diikuti | `#beranda` | Tampilkan maksimal tiga agenda terdekat menurut WITA. Jika tidak ada lagi, arahkan ke kalender setahun. Bila kegiatan sudah berjalan lintas bulan, buka bulan hari ini. |
| Bagikan satu hari | `#agenda?tanggal=2027-02-27&status=pilihan` | Hari terpilih dan jenis jadwal bertahan saat dimuat ulang. Tanggal valid mendahului parameter bulan. Tautan bulan tanpa status mengembalikan semua status. |
| Baca detail jadwal | `#agenda/6` | Tanggal awal, kategori, unit, tempat, jenis kegiatan dan catatan bentrok berasal dari agenda yang dipublikasikan. Tautan kedaluwarsa menawarkan jalan kembali. |
| Pilih program dari unit | `#program?unit=PADI` | Empat entri PADI. Atur ulang untuk melihat 49 entri. Kata yang diketik dan favorit tidak ikut dibagikan di URL. |
| Buka rangkaian | `#oprec` atau `#program/1` | Lima tahap daring. Unduhan rangkaian berisi lima tanggal. Simulasi terpisah dari pendaftaran yang belum dibuka di portal. |
| Pahami organisasi | `#organisasi` | Buka visi dan misi. Pilih unit lalu buka program langsung dari bidangnya. Tombol kembali dalam dialog mengembalikan fokus dan posisi daftar. Escape menutup seluruh dialog. |
| Tinjau kabar dan arsip | `#kabar`, `#galeri`, `#arsip`, `#transparansi` | Empat tautan tetap dapat dibuka langsung. Konten yang belum diterbitkan mempunyai penjelasan, tanpa angka atau foto pengganti. |
| Coba formulir | `#aspirasi` | Tinjau dan ubah isian sebelum menyelesaikan simulasi. Build publik tidak mengirim pesan. Data contoh lokal hanya ada selama proses server uji berlangsung. |

Pengguna papan ketik bisa memulai pencarian dengan Ctrl+K atau Command+K. Panah atas dan bawah menjelajahi hasil. Enter dari kolom membuka hasil pertama. Pada kalender, satu tanggal masuk urutan Tab. Panah berpindah hari atau pekan, Home dan End ke tepi pekan, Page Up dan Page Down berpindah bulan. Januari dan Desember membatasi tahun. Pengguna ponsel bisa mengetuk Pilih tanggal lalu langsung kembali ke hasil setelah memilih hari.

## Siklus data

1. Periksa isi `programs.js`, `departments.js` dan `events.js`. Data yang dipilih untuk publik tetap harus ditinjau manusia. Jangan menyimpan sumber mentah atau data pribadi dalam proyek.
2. Jalankan `npm run validate`. Kesalahan ID, pasangan unit, tanggal terkunci, kategori dan istilah menghentikan proses. Saat forum mengesahkan tanggal baru, revisi data dan acuan uji bersamaan setelah keputusan dicatat.
3. `npm run build` memvalidasi sumber, membentuk daftar publik, menurunkan status direktori, mengisi dua daftar HTML dan menyalin aset berdasarkan daftar izin. Periksa hasil dari `dist`. HTML di akar adalah templat.
4. Mode publik membaca salinan statis. `GET /api/portal` mengekspos salinan dengan bentuk yang sama untuk konsumen API. Mengubah URL API saja belum menjadikan paket statis tersinkron dengan backend.
5. Mode lokal membaca status dari server pada navigasi. Daftar HTML dasar berasal dari data publik yang sama ketika halaman diminta. Perubahan dari panel pada tab lain memerlukan navigasi atau muat ulang. Panggilan baca memiliki batas tunggu 10 detik, kiriman contoh 15 detik.
6. Jika respons kiriman hilang, pengulangan dengan isian yang sama membawa ID yang sama. Kode 409 memberi tahu bahwa nomor sudah tercatat tanpa mengungkap isi. Mengubah isian setelah meninjau memberi nomor baru. Menutup dialog mengakhiri alur.

## Penyimpanan browser

| Kunci | Isi | Batas |
|---|---|---|
| `lokaFav` | Daftar ID program yang unik dan dikenal | Milik profil browser. Jika izin penyimpanan ditolak, pilihan hanya berlaku di halaman saat ini. |
| `loka-theme` | `light` atau `dark` | Tab lain di asal yang sama menyesuaikan. Saat preferensi dihapus, tab penerima mengikuti tema perangkat. |

Daftar hasil tersimpan mengikuti filter aktif. Unduhan agenda pilihan berisi jadwal yang belum lewat dan bisa diekspor. Uji gabungan memakai OPREC, LKMM dan MUKER pada tanggal pra-periode. Hasilnya sembilan agenda, dan empat setelah disaring ke PSDM. Impor kalender menghasilkan salinan. Jika tanggal berubah, pengguna perlu memeriksa pengumuman dan memperbarui salinannya.

## Keputusan yang masih perlu Man dan forum

| Urutan | Pilihan | Dampak |
|---|---|---|
| 1 | Cocokkan 49 entri peran dan program dengan rekap sumber yang berjumlah 23 atau pertahankan status pratinjau. | Memisahkan tanggung jawab rutin dari proker yang dinilai agar angka capaian tidak salah. |
| 2 | Tetapkan satu opsi MUKER setelah forum atau biarkan ketiganya sebagai pembanding. | Selama belum dipilih, ketiganya tetap terlihat dan tidak masuk unduhan. |
| 3 | Konfirmasi rincian struktur periode 2027 dan penamaan per bidang. | Situs menampilkan jabatan menurut arahan kabinet. Berkas organigram yang terbaca masih bertajuk 2026. |
| 4 | Sahkan jam, lokasi, tautan resmi dan pembukaan pendaftaran atau lanjutkan simulasi. | Formulir publik tetap tanpa pengiriman sampai izin, tujuan, akses penerima dan retensi ditetapkan. |
| 5 | Siapkan lingkungan uji terpisah atau lanjutkan pengujian sementara. | Backend persisten perlu autentikasi individu, kebijakan akses dan uji migrasi. Salinan SQL lokal bukan bukti kesiapan produksi. |

Periksa [kalender](kalender_v5_2026-12-30.md), [kontrak backend](backend_v5_2026-12-30.md) dan [panel](panel_v5_2026-12-30.md) untuk rincian. Dokumen ini tidak memuat tautan sumber internal, daftar pengurus atau angka kas.
