# Audit 04 | 30 Desember 2026 | Backend dan panel lokal

Branch v2 menyimpan kondisi sebelum integrasi, commit 3fa836c. Repo pada titik tersebut memuat portal statis. Folder api, admin, lib dan skema SQL awal yang disebut dalam brief Windows belum tersedia. Semua hasil di halaman ini merujuk ke implementasi baru di workspace. Audit terhadap berkas asli Windows masih terbuka.

## Keputusan dan bukti

| Temuan | Perubahan | Bukti yang dapat diperiksa |
|---|---|---|
| Formulir contoh berhenti setelah tinjauan | Mode lokal mengirim contoh dengan ID unik dan memberi tanda terima. Mode statis tetap tanpa kiriman. | tests/admin.py dan tests/journeys.py |
| Belum ada pemisahan peran | Pemeriksaan operasi di server dan pembatasan baris PostgreSQL dalam transaksi. Identitas dan unit diturunkan dari sesi. | tests/backend.test.mjs menguji guest, HR, PSDM, rekrutmen, kalender, pusat dan redaksi |
| Status dapat bertabrakan jika dua tab bekerja bersamaan | Perubahan membawa nomor revisi dan hanya mengikuti transisi yang tersedia. | Uji dua perubahan pada revisi yang sama menghasilkan satu sukses dan satu konflik |
| Kalender lama tertahan saat navigasi lokal | Portal membaca ulang snapshot saat rute berubah. Dialog yang ditutup menghormati rute tempat ia dibuka. | Tes lintas konteks browser menunda kegiatan, memeriksa label dan ketiadaan ekspor |
| Kabar belum memiliki proses tinjauan | Redaksi membuat draf. Pusat menayangkan dan mengarsipkan. Hanya kabar tayang masuk snapshot. | Tes akses redaksi, pemeriksaan sebelum dan sesudah publikasi |
| Data pribadi berisiko ikut terekam | Kolom terbatas, filter contoh kontak dan HTML, log perubahan hanya berisi metadata. | Tes penolakan input, pembatasan akses data dan pemeriksaan log |
| Batas navigasi dan tampilan | Panel mengikuti identitas navy, label status teks, penanda fokus dan daftar per tugas. | Render desktop dan ponsel di test-results/visual serta tes empat bagian panel |
| Berkas lokal berisiko ikut terbit | Daftar izin build, pemeriksaan direktori, dan satu endpoint publik hanya baca. | scripts/build.mjs, scripts/check-public.mjs, tes handler GET dan penolakan POST |

## Batas dan keputusan sebelum produksi

- PGlite menjalankan SQL pada PostgreSQL tertanam di memori. Belum ada uji di Supabase, database bersama atau hosting. Skema v2 berdiri sendiri dan hanya untuk database uji kosong. Jangan jalankan sebagai migrasi di atas v1 yang belum diperiksa.
- Peran, alur tinjauan dan masa sesi 30 menit merupakan usulan teknis untuk uji. Kunci peran sementara muncul di terminal. Siapa pun yang dapat membaca terminal dapat memakai peran tersebut. Gunakan komputer tepercaya, server loopback dan data rekaan saja.
- Identitas lokal mengikuti peran, belum mengidentifikasi orang. Sebelum produksi perlu autentikasi individu, pemetaan peran ke daftar pengurus yang disahkan, audit perubahan per pengguna, pembatasan permintaan lintas instance, dan kebijakan retensi.
- Untuk produksi, siapkan izin per kolom, peran database terpisah dengan hak minimum, pengelolaan rahasia, sesi HTTPS dan pengujian RLS terhadap model identitas aktual. Variabel transaksi lokal tidak boleh diatur langsung oleh klien.
- Pemeriksaan pola teks tidak mencakup semua bentuk identitas. Jangan gunakan data nyata. OPREC masih latihan minat departemen dan alasan bergabung. Belum ada penerimaan resmi, penilaian, atau pengiriman notifikasi. Status selesai di kotak masuk menandakan proses penanganan.
- Kalender hanya menguji status agenda bertanggal yang tersedia. Tidak mengubah tanggal terkunci, menetapkan hasil forum MUKER, atau menambahkan jadwal yang belum diketahui. Muat ulang halaman yang sedang terbuka untuk melihat perubahan saat tidak bernavigasi.
- Pengujian memakai Linux, Node 24 dan Chromium headless. PowerShell 5.1, perangkat nyata dan integrasi produksi belum diuji.

## Rujukan
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [OWASP Cross-Site Request Forgery Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [PGlite API](https://pglite.dev/docs/api)
