![Loka Eksplora](docs/readme/readme-banner.svg)

# Loka Eksplora

Portal mahasiswa Kabinet HIMAKOM FMIPA Universitas Lambung Mangkurat periode 2027. Kalender kegiatan, direktori 49 program kerja, dan struktur organisasi dalam satu tempat.

**Demo:** https://lokaeksplora.vercel.app

> Status pratinjau. Konten 2027 masih berupa rencana, formulir OPREC dan aspirasi masih simulasi lokal dan tidak mengirim atau menyimpan data. Ilustrasi hero adalah ilustrasi, bukan dokumentasi kegiatan.

## Visualisasi

![Beranda desktop](docs/readme/desktop.svg)

![Beranda mobile](docs/readme/mobile.svg)

## Fitur

1. **Beranda** agenda terdekat dan kalender bulan berjalan.
2. **Agenda** 13 kegiatan Kalender HIMAKOM 2027 dengan status tanggal pasti atau opsi, jenis kegiatan utama atau rutin, filter, dan simpan ke kalender.
3. **Program** direktori 49 program kerja per unit dengan pencarian dan detail.
4. **Organisasi** pengurus inti, Wakil Ketua ICRC, dan tujuh departemen HR, PSDM, ORSE, SOSMA, KOMINFO, HARMONI, PADI.
5. **Kabar dan Bantuan** informasi kabinet dan pertanyaan umum.
6. **Simulasi OPREC dan aspirasi** latihan pengisian di browser, tanpa pengiriman data.

## Cara memakai

1. Buka demo, lihat agenda terdekat di beranda.
2. Masuk Agenda untuk menyaring tanggal pasti atau opsi.
3. Masuk Program untuk mencari program kerja per departemen.
4. Masuk Organisasi untuk melihat struktur dan bidang tiap departemen.

## Data dan logic

- `programs.js` 49 program kerja, id 1 sampai 49.
- `events.js` 13 agenda, tiap agenda terhubung ke program lewat `pid`.
- `departments.js` tujuh departemen dan bidangnya.
- Agenda opsi MUKER ditandai belum ditetapkan. Lokasi yang belum dikunci tampil Belum ditentukan, tidak dikarang.
- Nama terkunci Imagine Week of HIMAKOM dan HIMAKOM Tech Club.

## Menjalankan lokal

```bash
python3 -m http.server 8080
```

Buka http://localhost:8080. Server HTTP diperlukan karena kode memakai modul ES. Untuk Vercel gunakan preset Other, direktori akar berisi `index.html`, tanpa langkah build.

## Struktur

```text
index.html 404.html main.css
app.js base.js icons.js rules.js work.js
programs.js events.js departments.js
assets/ logo, ilustrasi, font
docs/readme/ banner dan screenshot
```

## Batasan

Belum ada backend, login pengurus, atau sinkronisasi Drive. Nama dan foto pengurus, kontak resmi, dan lokasi kegiatan menyusul keputusan kabinet.

## Lisensi

MIT, lihat [LICENSE](LICENSE).
