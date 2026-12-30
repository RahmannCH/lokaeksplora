# Audit 05 | 31 Desember 2026 | Portal mahasiswa dan panel lokal

**Kesimpulan.** Mahasiswa bisa mencari kegiatan, membandingkan tiga opsi musyawarah, menyimpan program dan mengunduh agenda yang relevan. Status publik masih pratinjau. Empat program memiliki 13 entri tanggal. Sepuluh entri berupa rencana dan tiga entri lain adalah opsi untuk satu MUKER. Angka tersebut tidak mengukur realisasi.

Titik awal perbandingan adalah [cabang v4](https://github.com/RahmannCH/lokaeksplora/tree/v4) pada commit `888d348`. Dokumen versi sebelumnya dan skema SQL v2 dipertahankan. Versi 05 ini menyatukan catatan kerja 30 Desember dan pemeriksaan lanjutan 31 Desember WITA.

## Bukti dan prioritas perbaikan

| Prioritas | Temuan | Perubahan yang bisa diperiksa |
|---|---|---|
| Tinggi | Salinan tanggal dalam program, agenda dan HTML sederhana bisa berbeda. | Hapus tanggal duplikat dari 49 entri. Build dan server membentuk HTML dari data yang lolos penyaringan. Uji tanpa JavaScript memeriksa 13 agenda dan 49 entri. |
| Tinggi | Pengurus dapat membuat dua draf identik secara bersamaan atau mengirim ulang saat respons hilang. | Indeks unik untuk kabar aktif, revisi bersyarat, penanganan 409, identitas permintaan tetap saat mengulang. Uji dua sesi membedakan respons 201 dan 409 serta menghitung jumlah catatan. |
| Tinggi | Kalender bisa kehilangan konteks bulan atau membawa filter opsi dari tautan sebelumnya. Di layar kecil status penundaan bisa hilang. | Bulan, tanggal dan status dapat dibagikan. Penundaan tampil sebagai teks di samping hari awal. Rencana, opsi dan penundaan dihitung terpisah. |
| Sedang | Membuka agenda dari hasil cari memutus jalur kembali ke daftar. | Tombol kembali dalam dialog mempertahankan teks pencarian, posisi gulir dan fokus. Formulir tidak dimasukkan dalam riwayat. Escape kembali ke halaman. |
| Sedang | Detail departemen berisi daftar panjang yang tidak bisa langsung ditelusuri. | Satu baris per unit, jumlah program dari direktori, bidang dan tombol langsung ke tiap program. Urutan Tab mengikuti urutan visual jabatan. |
| Sedang | Favorit di dua tab berbeda dan pilihan penyimpanan yang ditolak tidak jelas. | Sinkronisasi antarhalaman, penyaringan ID yang masih dikenal, pemberitahuan saat penyimpanan diblokir dan ekspor sesuai pilihan. |
| Sedang | Navigasi melebar saat teks dibesarkan. Di ponsel menu informasi membentuk baris 3+1 dan judul mepet ke gambar. | Header berubah menurut lebar yang tersedia. Empat menu membentuk dua kolom pada layar kecil. Judul galeri diberi jarak 14 px dan daftar rangkaian 10 px dari judul. |

## Keputusan visual

Pada beranda, ilustrasi lembah mempertahankan arah perjalanan kabinet. Di ponsel, bagian utama ilustrasi diletakkan di bawah teks sehingga orang dapat membaca nama kabinet dan melihat dua sosok di sisi kanan. Tombol utama langsung membawa pengunjung ke agenda. Pilihan mengenal kabinet tersedia di sebelahnya.

Urutan visual kalender berangkat dari tanggal, nama, keterangan pelaksanaan, lalu status. Titik dan rentang warna menghubungkan baris dengan tanggal di kalender. Warna tidak menggantikan teks. Di desktop kalender berada di sisi daftar. Di ponsel tersedia pintasan ke kalender dan fokus berpindah kembali ke hasil setelah pemilihan. Kalender bisa ditelusuri dengan tombol arah tanpa perlu menekan Tab pada setiap hari.

Monogram L-E putih-perak dipasang di atas bidang #021446. Galeri menggunakan WebP yang sudah tertanam dalam aset kabinet untuk tampilan logo berlatar. Berkas tersebut sekitar 17 KiB, sedangkan PNG sumber sekitar 983 KiB. Versi logo bersih tetap memakai PNG. Aset awal memakai fon lokal dan gambar utama diprioritaskan di beranda. Nilai ukuran berkas ini tidak mengukur kecepatan jaringan pengguna.

## Pemeriksaan arahan desain

| Panduan yang diminta | Penerapan dan batas |
|---|---|
| antislop dan antislop-ui | C-1 sampai C-5 menghubungkan tujuan, alur, komposisi, ketahanan dan bukti. R-02, 03, 17, 18, 23 sampai 28 dan 32 sampai 40 diperiksa melalui isi kalender, kontak, status, keyboard, kedua tema, validasi data serta uji kegagalan. Tidak ada testimoni atau capaian rekaan. |
| design-taste-frontend-v1, design-taste, gpt-taste, UI UX Pro Max | R-01, 04 sampai 16, 19 sampai 22 dan 29 sampai 31 dipakai untuk menilai warna, ikon, teks, susunan, gerak, identitas dan alasan pemilihan pola. Daftar untuk penyisiran 49 entri, diagram untuk relasi jabatan, tindakan singkat untuk navigasi. |
| mobile-native dan apple-design | Sasaran kontrol minimal 44 piksel CSS pada arah tinggi dalam audit tampilan. Uji ukuran teks, lebar kecil, layar pendek dan ruang tepi aman. Implementasi tetap web. |
| imagegen-frontend-web dan motion-graphics | Eksplorasi visual hanya menjadi studi tata letak. Tanggal dan logo tetap berasal dari sumber. Gerak terbatas pada perubahan keadaan kontrol, mengikuti preferensi pengurangan gerak. |
| learn-taste dan teamwork | Keputusan yang dipertahankan berasal dari arahan Man. Penelaah paralel memisahkan logika kalender, data, panel dan pemeriksaan visual. Perintah teamwork persis dari perangkat asal belum dapat diverifikasi. |

Panduan tersebut digunakan sesuai kebutuhan situs. Tidak ada pergantian framework, pembuatan foto dokumentasi semu, animasi otomatis, atau penambahan penyedia data baru. Pemeriksaan dilakukan di ruang kerja ini. Instalasi pada komputer Windows Man belum diverifikasi.

## Sumber organisasi dan batas verifikasi

- **Catatan Loka Eksplora.** Visi dan empat misi dicocokkan dengan naskah. Landasan gerak tetap Koheren (Bersatu), Kolaboratif (Bersama) dan Progresif (Maju). Struktur publik hanya memuat jabatan. DPO ditulis Dewan Pertimbangan Organisasi. ICRC dan Kalender HIMAKOM berada di bawah Wakil Ketua.
- **Kalender HIMAKOM 2027, Input Agenda A5–P17.** Tiga belas rentang diperiksa. Lima agenda OPREC menggunakan Daring. Pengelompokan Rekrutmen mengikuti keputusan kabinet meskipun kolom sumber menggunakan Lainnya. Jam, tautan dan lokasi yang belum dikonfirmasi tetap menunggu pengumuman.
- **Pendataan dan organigram.** Rekap yang terbaca memuat 23, sementara direktori proyek berisi 49 program dan tanggung jawab sesuai arahan. Organigram yang terbaca bertajuk 2026. Kedua perbedaan ini memerlukan rekonsiliasi sebelum angka atau struktur dinyatakan resmi. Tidak ada pengesahan forum yang diasumsikan.
- **LPJ.** Audit situs tidak memberi status terlaksana atau capaian terdahulu pada program. Pemetaan 49 entri terhadap sepuluh laporan unit beserta halaman bukti belum diverifikasi dalam putaran ini. Angka kas dan tautan kerja internal tidak dimuat.

## Rujukan teknis yang dipakai

| Rujukan | Keputusan yang diperiksa |
|---|---|
| [Kalender University of Michigan](https://events.umich.edu/) | Pencarian silang kata kunci, penanggung jawab, jenis dan lokasi yang tersedia. |
| [WAI, navigasi kalender](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) dan [dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Satu tanggal masuk urutan Tab, tombol pindah hari, pemulihan fokus dialog. Portal memakai kumpulan tombol, tanpa menyalin pola pemilih tanggal secara utuh. |
| [GOV.UK, kembali ke langkah sebelumnya](https://design-system.service.gov.uk/components/back-link/) | Konteks pencarian tetap ada saat kembali dari detail. |
| [W3C, reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [fokus terlihat](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) dan [sasaran kontrol](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | Pemeriksaan layar kecil, ukuran teks, tinggi kontrol dan fokus dengan header melekat. Sasaran tinggi 44 px adalah pilihan proyek. |
| [Apple, gerak](https://developer.apple.com/design/human-interface-guidelines/motion), [web.dev, pergeseran tata letak](https://web.dev/articles/optimize-cls) dan [MDN, storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event) | Preferensi gerak, dimensi gambar, sinkronisasi antartab dan penanganan penyimpanan yang ditolak. |

## Hasil pengujian gabungan

Linux, Node 24, Chromium 138 headless dan axe-core 4.14.1. Pengujian halaman menggunakan tanggal praperiode untuk mengulang kondisi awal. Uji khusus mengubah waktu ke tahun 2027.

| Pemeriksaan | Hasil yang diamati |
|---|---|
| `npm run validate` | 49 entri, 7 departemen, 13 agenda. Retensi tanggal untuk OPREC, MUKER, Training Organization dan LKMM diperiksa. |
| `npm run test:unit` | 61 lulus dari 61. Mencakup logika kalender, portal, API, SQL dan validasi. |
| `npm run build` | Berhasil. Panel, skrip kerja, skema dan catatan audit tidak disalin ke dist. |
| `npm run test` | Lulus pada salinan gabungan. Dua tema, 90 tampilan portal, rute, formulir, lintas tab, JS mati, data gagal dimuat, unduhan, lima jenis peran, 48 tampilan panel dan 20 pemeriksaan axe pada panel. |
| `npm run test:visual`, seed 31 | 12 halaman atau dialog × 16 konfigurasi × 2 tema. Tidak ada temuan pada 384 pemeriksaan tata letak dan 48 pemeriksaan axe di lebar 390 dan 1.440 piksel. Dalam salinan uji negatif, tombol cari yang diperkecil menjadi 4 piksel terdeteksi dan skrip mengembalikan kegagalan. |
| Privasi | Pemindai membaca 69 berkas teks sumber dan 16 berkas teks hasil build. OCR terpisah memeriksa 21 tangkapan layar dan 4 gambar raster. Satu hasil OCR pada footer organisasi diperiksa langsung dan sesuai dengan email organisasi. |

Pada putaran awal, contoh judul agenda tidak valid membuat uji pelolosan HTML tidak lagi memeriksa tujuan semula. Uji dipisah agar konten tidak sah ditolak dan karakter teks yang diizinkan tetap aman. Pada putaran lain, konflik 409 yang diharapkan di panel membuat pemeriksa konsol gagal. Pengecualian dibatasi pada permintaan yang sedang diuji. Respons dan hasil akhir tetap diperiksa. Pengujian gabungan di atas dijalankan sesudah perbaikan.

Pemeriksaan otomatis hanya mencakup aturan dan lingkungan yang dijalankan. OCR bisa salah membaca dan belum memeriksa riwayat Git. Pembaca layar, perangkat fisik, Firefox, Safari, PowerShell 5.1, impor kalender di perangkat, kinerja jaringan nyata, instance Supabase dan Vercel belum diuji. Skema v1 yang diminta tidak ada pada riwayat yang tersedia. Perbandingan skema dimulai dari v2.

## Lampiran

- [Alur dan data](revisi_v5_2026-12-31_alur-dan-data.md), [kalender dan unduhan](kalender_v5_2026-12-30.md), [backend dan SQL](backend_v5_2026-12-30.md), [panel dan akses](panel_v5_2026-12-30.md).
- [Beranda desktop](../test-results/visual/beranda-1440.png), [beranda ponsel](../test-results/visual/beranda-390.png), [organisasi](../test-results/visual/organisasi-1440.png), [agenda terang](../test-results/visual/agenda-light-1440.png), [agenda gelap](../test-results/visual/agenda-dark-390.png), [program](../test-results/visual/program-light-390.png).
- [Galeri](../test-results/visual/logo-390.png), [logo bersih tema terang](../test-results/visual/logo-bersih-390.png), [logo bersih tema gelap](../test-results/visual/logo-bersih-dark-390.png), [panel uji](../test-results/visual/panel-kalender-dark-390.png). Status Ditunda pada panel berasal dari simulasi lokal.
