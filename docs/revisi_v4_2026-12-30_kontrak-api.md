# Revisi 04 | 30 Desember 2026 | Kontrak API dan pengujian

## Lingkungan

Jalankan npm ci dan npm run dev. Mode lokal melayani 127.0.0.1 pada port 4173 secara default. LOKA_PORT dapat mengubah port. Panel tersedia di /admin. Sesi 30 menit memakai cookie HttpOnly SameSite Strict dengan jalur /api/admin. Kunci acak dihasilkan ulang saat proses dimulai. Tidak perlu membuat akun, file .env atau instance eksternal.

Pada build statis, fitur kirim contoh ke panel nonaktif. Satu-satunya fungsi HTTP yang disiapkan di direktori api untuk hosting adalah portal.js. Endpoint ini menyajikan snapshot berkas publik. Semua rute lain di bawah hanya tersedia di server lokal. Memanggil rute tulis memerlukan Origin server yang tepat, X-Loka-Local bernilai 1 dan badan JSON untuk rute yang meminta data.

| Metode dan jalur | Input | Keluaran atau efek |
|---|---|---|
| GET /api/portal | Tanpa sesi | version, timezone, events, programs, news. Nama kontak internal dan data pengirim tidak disertakan |
| POST /api/inbox | id UUID v4, kind oprec atau aspirasi, unit, nick, msg | 201 dan id. Maksimal 20 percobaan per menit per proses lokal |
| POST /api/admin/login | key dari terminal | 200, role, unit bila ada dan cookie. Maksimal 15 percobaan per menit per proses lokal |
| GET /api/admin/overview | Cookie | Hanya bagian yang diizinkan, peran dan waktu kedaluwarsa |
| PATCH /api/admin/inbox | id, revision, state | baru ke diproses lalu selesai |
| POST /api/admin/news | title, body | 201, id dan status draf |
| PATCH /api/admin/news | id, revision, state | draf ke tayang lalu arsip |
| PATCH /api/admin/schedule | id, revision, state | Rencana dapat ditunda atau dibatalkan, Ditunda dapat dipulihkan atau dibatalkan, Batal dapat dipulihkan ke Rencana |
| POST /api/admin/logout | Cookie | Sesi dicabut |

Nama samaran maksimal 40 karakter, wajib untuk OPREC. Pesan 10 sampai 500 karakter. Judul kabar 5 sampai 100, isi 20 sampai 2000. Kiriman uji tidak menerima tautan, tag HTML atau pola kontak. ID kiriman ganda menghasilkan konflik. Pesan gagal memakai properti error. Kode yang diuji mencakup 401 tanpa sesi, 403 tanpa izin, 404 untuk objek di luar unit, 409 untuk revisi usang atau ID duplikat, 422 untuk isian dan transisi tidak sah, serta 429 untuk pembatasan laju.

## Peran lokal

| Peran | Hak |
|---|---|
| Pusat | Seluruh antrean, moderasi kabar, kalender, 100 catatan perubahan terakhir |
| Redaksi | Melihat kabar dan membuat draf |
| Kalender | Melihat dan mengubah status kalender |
| Rekrutmen | Menangani contoh OPREC seluruh departemen |
| Masing-masing departemen | Menangani aspirasi yang ditujukan kepada departemen itu |

Aspirasi untuk pengurus inti ditangani pusat. Keputusan peran ini perlu peninjauan sebelum layanan dipakai untuk data nyata. Bukti tersedia di [log tes](../test-results/backend-v4.log) dan [render panel](../test-results/visual/panel-kalender-390.png).
