# Revisi 06 | 31 Desember 2026 | Pencarian, pergantian hari dan pemulihan

Rujukan awal adalah [versi 05](https://github.com/RahmannCH/lokaeksplora/tree/v5). Revisi ini mempertahankan semua keputusan isi, tanggal, unit, logo, warna dan arti status. Tidak ada perubahan skema atau sumber data. Kehadiran tanggal di kalender tetap menunjukkan rencana.

## 1. Cari hari yang ada di tengah kegiatan

OPREC Gelombang 1 berlangsung pada 5–15 Januari dalam kalender rencana. Pencarian 7 Januari perlu menemukannya walau angka 7 tidak tertulis dalam rentang di layar. Portal dan panel memakai fungsi yang sama untuk membaca tanggal.

| Masukan | Hasil |
|---|---|
| `7 Januari`, `07 Jan.`, `2027-01-07` | OPREC Gelombang 1 dan pintasan ke 7 Januari. |
| `16 Januari 2027` | Gelombang 2. Hari terakhir Gelombang 1 adalah tanggal 15. |
| `27 Februari` | Salah satu opsi MUKER, tetap bertanda opsi. |
| `26 September` | Hari kedua sesi LKMM yang mulai tanggal 25. |
| `27 September` | Pintasan menuju hari yang kosong. Tidak ada agenda rekaan. |
| `29 Februari`, `7 Januari 2028` | Tidak dibuatkan tautan tanggal 2027. |

Masukan berupa satu tanggal utuh diperlakukan sebagai pencarian hari. Bila hari dijadikan bagian kalimat yang lebih panjang, pencarian memakai kata kunci. Pilihan bulan dan status ada pada halaman Agenda. Kalender panel tetap dapat memuat kegiatan yang dibatalkan bagi peran berwenang, sedangkan daftar publik menyembunyikannya.

## 2. Pertahankan posisi saat hari berganti

Portal memeriksa tanggal WITA setiap 30 detik ketika halaman berjalan, serta saat halaman ditampilkan kembali. Pembaruan menjaga pilihan pengguna dan hanya mengubah bagian tanggal pada dialog. Isi formulir yang sedang diketik tidak diganti. Jika tombol atau hari yang difokuskan menghilang, fokus mengarah ke kontrol yang masih tersedia.

Contoh uji memakai tanggal 15 Januari. Sesudah pergantian hari, daftar utama, hasil pencarian dan dialog rangkaian menunjukkan bahwa tanggal gelombang pertama sudah lewat. Pengguna bisa menekan Kembali dalam dialog tanpa melihat status lama. Label tanggal lewat tidak membuktikan acara terlaksana.

Unduhan agenda pilihan menghitung ulang tanggal saat tombol ditekan. Jika tidak ada lagi jadwal mendatang, daftar diperbarui, fokus kembali ke Tersimpan dan pemberitahuan menjelaskan alasannya. Tidak ada berkas kosong.

## 3. Arahkan pengunjung saat ada gangguan

| Keadaan | Perilaku |
|---|---|
| JavaScript dinonaktifkan | Templat hasil build menyajikan agenda dan direktori dengan pintasan. |
| Modul data gagal dimuat | Jadwal dasar tetap terbaca. Muat ulang mempertahankan URL semula, termasuk ID program. |
| Pengunjung membuka alamat halaman lokal yang tidak ada | Server mengembalikan status HTTP 404 dan halaman dengan tiga pilihan tujuan. |
| Klien API memanggil rute yang tidak ada | Status tetap 404 dengan respons JSON. Jangan arahkan aplikasi klien ke halaman HTML. |
| Pengguna menekan Ctrl+K saat menu ponsel terbuka | Setelah menutup pencarian, fokus kembali ke tombol Menu yang terlihat. |
| Pengguna membuka kalender di layar pendek | Tanggal aktif digulirkan ke area terlihat. Header dialog tidak melekat pada layar pendek atau kombinasi layar sangat sempit dan pendek. |

## 4. Cara mengulang

Di direktori proyek, setelah memasang dependensi sesuai [README](../README.md), jalankan satu per satu.

```powershell
npm run validate
npm run test:unit
npm run build
npm run test
npm run test:visual -- --seed 31
npm run test:catalog
```

- `tests/focus.py` memeriksa posisi kontrol dan titik tengah yang bisa disentuh pada tiga ukuran layar serta dua ukuran teks.
- `tests/midnight.py` menjalankan enam skenario jam simulasi. Pengujian tidak mengubah jam sistem.
- `tests/catalog.py` membuka 365 tanggal dalam empat konfigurasi. Masukan tanggal dirotasi agar setiap tanggal diuji dalam empat bentuk. Pembanding dihitung dari rentang di hasil build. Pemeriksaan terhadap data sumber dilakukan terpisah lewat validasi.
- `tests/visual.py` mencatat masalah tata letak dan hasil axe. Opsi `--screenshots` membutuhkan direktori baru di luar repo agar bukti lama tidak tertimpa.

Sintaks di atas dapat dipakai sebagai daftar uji Windows. Hasil yang sudah diamati berasal dari Linux. Uji Vercel terpisah masih diperlukan untuk memastikan respons 404 pada domain tujuan.
