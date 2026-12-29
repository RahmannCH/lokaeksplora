# Audit 02 | 30 Desember 2026 | Kandidat revisi portal publik

## Ruang lingkup dan status
Basis: snapshot GitHub publik RahmannCH/lokaeksplora pada commit 661f67b6a13223d6a16433fcf79ef2906cdf771c. Ini bukan checkout Windows LokaEksplora2027. Repo arsip Kabinet Rahman 25 tidak diubah. Repo kedua dengan tanda hubung masih kosong pada saat pemeriksaan. Tidak ada push atau deployment. Versi dokumen lama tidak ditimpa.

Konteks yang dipakai: Catatan Loka Eksplora (visi dan empat misi, landasan gerak), pendataan 49 program, organigram tujuh departemen, kalender perencanaan 2027, keputusan publikasi dan privasi yang disampaikan Man. Rujukan internal dan isi sensitif tidak disertakan. Tahun 2027 masih rencana; tidak mengklaim capaian 2027 atau GBHO yang belum disahkan.

Skill antislop, antislop-ui, design-taste-frontend-v1 pada Windows tidak ditemukan di lingkungan yang tersedia. Tidak diklaim sudah dibaca. Pemeriksaan alternatif memakai prinsip aksesibilitas, ketepatan konten, hierarki visual, alur tugas dan tes perilaku.

## Audit terapan

| Bagian | Temuan pada snapshot awal | Perbaikan kandidat dan alasan |
|---|---|---|
| Identitas | Aset SVG lama dan rujukan galeri PNG yang tidak tersedia | Logo PNG asli, versi berlatar dan bersih, galeri dan header/footer navy. Tidak menggunakan foto personal. |
| Hero | Aset besar dan font tertanam di CSS | Hero WebP lokal dan font WOFF2 lokal agar aset terpisah dan cache mudah. Ilustrasi tetap dibedakan dari dokumentasi. |
| Hierarki | Halaman organisasi belum memuat landasan dan isi visi-misi lengkap | Landasan gerak tiga kolom yang turun menjadi satu kolom di mobile, isi visi empat misi, DPO dan tanggung jawab Wakil. |
| Spacing | Badge agenda disembunyikan untuk menekan kepadatan layar kecil | Ditunda ditampilkan langsung pada nama kegiatan, tidak bergantung badge atau warna. Kontak target sentuh minimal 44px. |
| Navigasi | OPREC terlalu mudah dimaknai sebagai pengiriman resmi | Info OPREC menuju program dan jadwal; simulasi merupakan aksi eksplisit. Formulir contoh tidak mengirim data. |
| Direktori | 49 program sudah ada | Pertahankan ID dan relasi; istilah PDH/KTA dan dua nama proker terkunci diperjelas. Kepanjangan HARMONI/PADI yang belum terverifikasi diganti deskripsi bidang, bukan diklaim sebagai nama resmi. |
| Agenda | Lima OPREC sebelumnya berkategori Lainnya, tautan langsung mengandalkan indeks | Rekrutmen; detail mencari ID aktual; opsi MUKER lengkap; kalender mengikuti WITA; lokasi/jam tidak dikarang. |
| Aturan bentrok | Aturan tidak sepenuhnya sesuai dan tidak ditampilkan di detail | Perbandingan rentang tanggal inklusif; utama-utama keras, utama-rutin catatan, rutin-rutin tidak bentrok, sesama opsi program sama tidak bentrok. Batal dan Ditunda bukan jadwal aktif. Catatan publik hanya muncul bila ada bentrok antara agenda yang terlihat. |
| Warna | Warna langsung dari data tanpa batas nilai | Validasi enam digit hex; custom > warna lama > kategori > fallback. Ditunda punya label tekstual dan garis putus. |
| Privasi | Snapshot statis tidak mempunyai pemisahan build teruji | Build daftar izin eksplisit; agenda Batal/hidden dihapus dari artefak event, bukan sekadar disembunyikan UI; pemeriksaan tautan internal dan identitas. |
| Kabar/arsip | Belum berisi publikasi pengurus | Tampilan kosong jujur; tidak membuat artikel atau dokumentasi fiktif. |
| Deployment | Build belum memiliki output eksplisit | Vercel build dan output dist; noindex sengaja dipertahankan untuk kandidat. |

## Integrasi kalender
13 agenda bertanggal pada snapshot: lima OPREC, tiga alternatif MUKER, Training Organization, empat sesi LKMM Pra Dasar. Opsi MUKER 27-28 Feb, 27-28 Mar, 3-4 Apr, bukan tiga pelaksanaan yang sudah diputuskan. Kalender waktu lokal Asia/Makassar. Belum ada jadwal rutin HIMAKOM Day yang bertanggal pada snapshot; gunakan aturan rutin pada data yang kelak disahkan, tidak membuat jadwal fiktif. Kegiatan yang belum memiliki tanggal tetap muncul di direktori program; waktu dan tempat sebagai placeholder. ICS tidak dibuat untuk opsi, Batal, Ditunda.

## Backend: yang tidak dapat diaudit
Folder /api, /admin, lib, dan file supabase/schema_v1_2026-12-30.sql hasil pencarian tidak ada pada snapshot publik. Tidak membuat seolah-olah ada API, SQL, RBAC atau instance Supabase yang telah diverifikasi. Tidak menulis migrasi palsu, tidak menghubungkan produksi, tidak membuka data pribadi.

Checklist untuk tahap berikutnya (usulan, bukan temuan kode): 
1. Inventaris endpoint, kontrak respons/error, validasi input dan batas ukuran; akses mutasi admin harus diverifikasi server-side, bukan hanya tampilan.
2. RBAC deny-by-default untuk tindakan dan objek; verifikasi kepemilikan/otorisasi tiap resource, pengujian 401/403 dan pembatasan atribut.
3. RLS aktif pada tabel yang terekspos; izin SELECT/INSERT/UPDATE/DELETE terpisah, pengujian guest, admin unit dan admin pusat. Service role hanya server.
4. Gunakan transaksi dan batas unik untuk insert ganda, integritas referensial program-agenda, validasi tanggal/opsi dan konsistensi status. Jangan expose event Batal melalui API publik.
5. Rate limit, CSRF bila memakai cookie, manajemen sesi, log audit yang tidak menyalin data pribadi, penghapusan data sesuai keputusan organisasi.
6. Uji SQL dan endpoint pada instance lokal terisolasi sebelum integrasi Vercel.

## Referensi tambahan
- WCAG Reflow: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
- WCAG Contrast: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- WCAG Target Size: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- OWASP API Security 2023: https://owasp.org/API-Security/editions/2023/en/0x11-t10/
- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Vercel build configuration: https://vercel.com/docs/project-configuration

Referensi ini mengarahkan perbaikan, bukan pengganti audit skill wajib atau pengujian WCAG penuh.

## Bukti dan keterbatasan
Lingkungan pengujian Linux, bukan Windows PowerShell 5.1. Chromium headless dengan viewport 1440×900, 390×844 dan 320×640; bukan perangkat fisik. Bukti screenshot PNG asli tersedia di test-results/visual/. Fixture status/jenis agenda hanya diintersep oleh test browser, tidak ditambahkan ke data. Tidak ada pengujian backend, staging, Safari, perangkat nyata, aksesibilitas penuh, kinerja jaringan nyata, atau deployment. Data kalender harus diverifikasi lagi saat sumber berubah.

Pemeriksaan pola otomatis pada teks kandidat dan build tidak menemukan pola NIM 2025, nomor ponsel umum, email nonorganisasi atau tautan Drive/WA. Referensi nama arsip di dokumen audit dan atribusi lisensi sah dikecualikan. Ini bukan bukti matematis bahwa semua kemungkinan format data sensitif sudah ditangkap; artefak gambar/logo diperiksa secara visual, tidak di-OCR seluruhnya. Tidak ada redaksi GBHO Tahap 6 di data portal yang diperiksa.
