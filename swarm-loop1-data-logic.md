# Audit DATA + LOGIC - Loka Eksplora (loop 1)

Basis: `~/workspace/loka-eksplora-gpt-20261230/push-v2-skills` (tidak diubah).
File dibaca: `programs.js`, `events.js`, `departments.js`, `app.js`, `base.js`, `rules.js`, `work.js`, `index.html`.
Metode: script Node (ESM) yang mengimpor langsung `programs`, `events`, `departments`, dan fungsi `conflicts/phase/upcoming/isPublic/validDate/ics` dari `rules.js`, ditambah replikasi persis `matches()` dari `app.js:303` dan 16 kasus sintetis `conflicts()`. Angka di bawah adalah output script itu, bukan hitungan manual.

## 1. Yang terbukti benar (bukti angka)

| Cek | Hasil |
|---|---|
| Program | 49 entri, 49 id unik (1–49, urut, kontigu), 49 nama unik |
| Program per unit | Pengurus Inti 2, Wakil Ketua 2, Sekretaris Umum 4, Bendahara Umum 4 (=12 inti); HR 10, PSDM 7, ORSE 5, SOSMA 3, KOMINFO 6, HARMONI 2, PADI 4 (=37 departemen). Klaim copy `app.js:349` "37 + 12" benar |
| Status program | Sudah terjadwal 3 (id 1, 23, 25), Opsi tanggal belum pasti 1 (id 2), Berjalan sepanjang 2027 1 (id 4), Belum dijadwalkan 44 |
| `when` program | 44 berisi `—` (persis 44 yang Belum dijadwalkan), 5 berisi teks dan cocok dengan event-nya: id 1 `5 Jan – 5 Feb 2027`, id 2 tiga opsi MUKER, id 4 `Sepanjang 2027`, id 23 `21, 28 Agu dan 11, 25–26 Sep 2027`, id 25 `24–25 April 2027` |
| Agenda | 13 event, 13 id unik (1–13 urut), urut kronologis, semua `validDate` lolos, `start <= end`, semua `show:true`, semua `isPublic` |
| `pid` agenda | Hanya 4 pid terpakai: 1→5 event, 2→3, 23→4, 25→1. Semua pid valid dan `event.unit` sama dengan `program.unit` pemiliknya (13/13) |
| Pasti vs opsi | 10 event `option:false`, 3 event `option:true` (id 6, 7, 8 = MUKER opsi 1/2/3, satu pid 2). Klaim copy `app.js:537` "10 jadwal pasti dan 3 opsi MUKER" benar |
| Bentrok aktual | 0 pasangan event tumpang tindih tanggal; `conflicts(e, events)` = 0 untuk ke-13 event |
| Hari | MUKER 27–28 Feb, 27–28 Mar, 3–4 Apr 2027 semua Sabtu–Minggu; Training Organization 24–25 Apr Sabtu–Minggu; LKMM 21 Agu, 28 Agu, 11 Sep Sabtu, 25–26 Sep Sabtu–Minggu |
| Nama terkunci | `Imagine Week of HIMAKOM` persis di id 44 unit HARMONI; `HIMAKOM Tech Club` persis di id 46 unit PADI. Keduanya juga persis di `departments.js` roles dan fallback `index.html` |
| ICRC | Id 3 unit Wakil Ketua, field `ICRC`, nama `Internal Connections and Resource Control (ICRC)`. Tidak ada program bernama "Wakil Ketua" sebagai proker; Wakil Ketua adalah unit. Search `icrc` menghasilkan tepat [3] |
| Fallback `index.html` | 13 `<li>` agenda + 49 `<li>` program; semua nama event ada, semua pasangan `nama · unit` program ada (49/49) |
| Search contoh FAQ | `teknologi` → [35, 41, 46, 48], `lomba` → [39, 47], `donasi` → [37] (benar); `tari` bermasalah, lihat D07 |
| ICS | Event opsi ditolak (`ics` melempar `Jadwal belum pasti`); DTEND eksklusif benar (event 1: 20270105 → 20270116) |
| `work.js` | Stub jujur: `posts()` kosong sehingga Kabar menampilkan empty state, tidak ada berita karangan |

## 2. Cacat bernomor + perbaikan persis

### D01 - Logic bentrok tidak pernah dipakai UI (kritis)
`conflicts()` ada di `rules.js:43` tetapi `app.js` tidak mengimpornya sama sekali (0 kemunculan kata `conflicts` dan `isPublic` di `app.js`; `validDate` diimpor di `app.js:21` tapi tidak dipakai). Jadi tidak ada permukaan UI yang menampilkan bentrok, dan klaim "logic bentrok" belum terbukti ke pengguna. Dengan data sekarang hasilnya memang 0, tetapi itu karena tidak ada tanggal tumpang tindih, bukan karena UI memeriksa.
Perbaikan: impor `conflicts` di `app.js`, lalu di `detail(id)` tambahkan blok hasil:
```js
const bentrok = conflicts(e, events)
...
+ (bentrok.length
    ? '<div><h3>Perlu ditinjau</h3>' + bentrok.map(c =>
        line(c.o.name, c.tags.join(' · '))).join('') + '</div>'
    : '')
```
Atau, bila memang belum mau ditampilkan, hapus klaim bentrok dari copy dan tandai `conflicts` sebagai belum terhubung.

### D02 - Event tersembunyi/batal tetap tampil di agenda, kalender, dan detail (kritis, laten)
`isPublic()` (cek `show`, status `Batal`, awalan `[CONTOH]`, tanggal valid) hanya dipakai `upcoming()` dan `ics()`. `monthEvents()` (`app.js:208`), `mini()` (`app.js:155`), daftar "Agenda setahun" (`allmonth`), dan `detail()` memakai `events` mentah. Event `show:false`, `Batal`, `[CONTOH]`, atau tanggal rusak akan tetap muncul di kalender dan bisa dibuka lewat `#agenda/<id>`, hanya hilang dari "Agenda terdekat" beranda. Uji sintetis: event `show:false`, `[CONTOH]`, dan tanggal `2027-02-30` semuanya tetap dilaporkan `conflicts()` sebagai `Bentrok utama`.
Perbaikan: satu sumber publik di atas `app.js` sesudah impor:
```js
import { ..., isPublic } from './rules.js'
const pub = events.filter(isPublic)
```
Lalu ganti semua pemakaian `events` untuk tampilan (`mini`, `monthEvents`, `agenda`, `allmonth`, `detail`, `lookup`, `program` rangkaian) menjadi `pub`. Di `conflicts()` tambahkan `isPublic(o) && isPublic(e)` pada filter.

### D03 - Utama/rutin: 0 dari 13 event rutin, label "Kegiatan Utama" untuk semua
Semua event `routine:false`, sehingga detail semua agenda menulis Jenis `Kegiatan Utama` (`app.js` di `detail()`), cabang rutin di `conflicts()` (`Boleh bersamaan`, rutin-vs-rutin) tidak pernah terpicu data nyata, dan field `gear` tidak ada di satu pun event (0/13) sehingga tag `Peralatan sama` mati. Padahal program rutin ada di data program: id 31 Latrut Olahraga, 32 Fun Run ("satu sampai dua kali seminggu"), 33 Latrut Tari dan Olahraga Elektronik, tetapi ketiganya Belum dijadwalkan dan tidak punya event. Tidak ada field jam di event mana pun (0/13).
Perbaikan (jangan mengarang tanggal): selama belum ada jadwal rutin terkonfirmasi, hapus baris Jenis dari detail atau tulis `Jenis: Belum ditentukan`; tampilkan `Rutin / Sampingan` hanya untuk event yang benar-benar `routine:true`. Bila jadwal rutin sudah dikunci forum, tambahkan event-nya dengan `routine:true` dan pid 31/32/33, baru cabang logic itu hidup. Hapus cabang `gear` atau tambahkan field-nya ke skema event.

### D04 - Tiga bahasa status bertabrakan: program, event, badge, ICS
Program id 1/23/25 berstatus `Sudah terjadwal`, tetapi semua event-nya berstatus `Rencana` (13/13). Detail event menampilkan dua badge sekaligus: `Tanggal pasti` (hijau) + `Rencana` (kuning), dan badge opsi pun hijau karena kelasnya hardcoded: `badge(e.option ? 'Opsi · Belum ditetapkan' : 'Tanggal pasti', 'green')` (`app.js:591`). ICS untuk tanggal "pasti" menulis `STATUS:TENTATIVE`. FAQ menjelaskan pasti sebagai "sudah ditandai Pasti di kalender perencanaan" (melingkar).
Perbaikan persis:
```js
badge(e.option ? 'Opsi · Belum ditetapkan' : 'Tanggal pasti', e.option ? 'warm' : 'green')
```
Samakan istilah: kepastian tanggal (`Pasti`/`Opsi`) terpisah dari status pelaksanaan (`Rencana`/`Terlaksana`/`Batal`/`Ditunda`), dan jelaskan bedanya di FAQ satu kalimat. Putuskan ICS: `STATUS:CONFIRMED` untuk pasti atau ubah label UI menjadi `Tanggal direncanakan`. Status program `Sudah terjadwal` diganti `Terjadwal (rencana)` bila event-nya masih `Rencana`.

### D05 - Opsi yang sudah lewat selamanya "Opsi tanggal"; ICS event lewat tetap ditawarkan
`phase()` (`rules.js:29`) memeriksa `option` sebelum tanggal lewat. Uji: `phase(MUKER opsi 1, '2027-12-01')` = `Opsi tanggal`, bukan lewat. Sebaliknya event pasti yang sudah lewat berlabel `Lewat` di daftar tetapi detailnya tetap `Tanggal pasti` + tombol Simpan kalender (ICS tidak memeriksa tanggal lewat).
Perbaikan urutan `phase`:
```js
export const phase = (e, d = wita()) =>
  ['Batal','Ditunda'].includes(e.status) ? e.status
  : e.end < d ? (e.option ? 'Opsi lewat' : 'Lewat')
  : e.option ? 'Opsi tanggal'
  : e.start > d ? 'Mendatang' : 'Berlangsung'
```
Dan di `detail()`: tampilkan tombol ICS hanya bila `!e.option && e.status !== 'Ditunda' && e.end >= wita()`.

### D06 - "Agenda terdekat" beranda diam-diam melewati opsi MUKER
`upcoming()` membuang opsi. Uji pada 2027-02-06 (sesudah OPREC selesai, sebelum MUKER): tiga teratas adalah Training Organization 24 Apr dan LKMM Agustus, padahal MUKER opsi 27–28 Feb jauh lebih dekat. Label beranda `Agenda terdekat` jadi menyesatkan.
Perbaikan: ganti label menjadi `Agenda pasti terdekat` dan tambahkan satu baris catatan bila ada opsi mendatang, mis. `Ada 3 opsi MUKER yang belum ditetapkan` dengan tautan ke `#agenda`. Atau sertakan opsi terdekat sebagai baris ke-4 ber-badge `Opsi tanggal`.

### D07 - Search substring menghasilkan positif palsu dan lubang indeks
Replikasi `matches()` membuktikan:
- `tari` → [5, 6, 7, 8, 21, 33]: lima dari enam salah, karena "sekre**tari**at" dan "inven**tari**s". Padahal FAQ menyuruh pengguna mencari kata `tari`.
- `TO` → [19, 45, 46, 25] (alias Training Organization kalah oleh "mo**to**r"-style substring di deskripsi lain), `hr` → 15 hasil termasuk 5 program ORSE ("ola**hr**aga"), `psdm` → 8 hasil termasuk id 43 KOMINFO (deskripsi "bersama PSDM"), `padi` → [39, 46, 47, 48, 49] termasuk id 39 KOMINFO.
- Spasi ganda gagal total: `tech  club` → [], sedangkan `tech club` → [46].
- Status dan waktu tidak terindeks: `terjadwal` → [], `belum dijadwalkan` → [], `januari` → [] di program dan [] di quick search event; `2027` hanya [4] di program dan event OPREC saja di quick search; `psdm` di quick search event → [] karena event hanya dicari dari `name + desc`, tanpa unit/kategori/tanggal. Quick search departemen hanya `key + name`, sehingga `donasi`/`tari`/`teknologi` tidak menemukan departemen mana pun.
Perbaikan: normalisasi dan tokenisasi di `matches` dan `lookup`:
```js
const norm = (s) => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim()
const matches = (p, q) => {
  const hay = norm([p.name, p.desc, p.field, p.unit, p.status, p.when,
    deps.find(d => d.key === p.unit)?.name, ALIAS[p.id]].join(' '))
  return norm(q).split(' ').every(tok => tok.length <= 3
    ? new RegExp('(^|[^a-z])' + tok + '([^a-z]|$)').test(hay)
    : hay.includes(tok))
}
```
Untuk event di `lookup`, indeks menjadi `e.name + e.desc + e.unit + e.cat + range(e)`. Untuk departemen, tambahkan `d.roles`.

### D08 - Alias search karangan: PMB, IMWE, HTC, TO
`matches()` menyuntik alias yang tidak ada di data mana pun (`app.js:310-318`): id 30 `PMB`, id 44 `IMWE`, id 46 `HTC`, id 25 `TO`, id 23 `lkmm pd`. `PMB` umumnya berarti Penerimaan Mahasiswa Baru, bukan Pekan Minat Bakat; `IMWE` sebagai singkatan Imagine Week of HIMAKOM tidak terverifikasi di basis ini. Alias ini membuat nama terkunci bisa ditemukan lewat singkatan yang belum disahkan.
Perbaikan: hapus alias yang belum dikonfirmasi forum (minimal `PMB` dan `IMWE`), atau catat sumber pengesahannya di komentar data. Nama terkunci tetap ditemukan lewat nama persisnya.

### D09 - Detail program mengasumsikan id = indeks + 1
`program()` memakai `progs[id - 1]` (`app.js:616`), beranda memakai `[46, 35, 30].map(n => progs[n - 1])` (`app.js:279`), `draw()` memakai `events[+id - 1]` (`app.js:520`) dan `progs[+id - 1]` (`app.js:564`), sedangkan `detail()` sudah benar memakai `find`. Selama data urut kontigu hasilnya benar, tetapi menghapus/mengurutkan ulang satu entri membuat detail membuka program yang salah tanpa error.
Perbaikan: `const p = progs.find(x => x.id === id)` di `program()`, `[46,35,30].map(n => progs.find(p => p.id === n))` di beranda, dan di `draw()` pakai `events.find(e => e.id === +id)` / `progs.some(p => p.id === +id)`.

### D10 - Kalender mini: event kedua di hari yang sama tidak terlihat, legenda dikunci warna
`mini()` (`app.js:155`) hanya memakai `hits[0]` untuk warna sel dan legenda adalah `Map` berkunci warna. Warna dipakai berulang: `#ef8129` untuk 2 event OPREC, `#1f9963` untuk 5 event PSDM. Hari ini 0 tumpang tindih sehingga cacat laten, tetapi begitu ada dua event sehari (mis. kegiatan rutin bersamaan kegiatan utama, yang justru diizinkan logic bentrok), event kedua hilang dari sel dan label legenda bisa tertimpa label lain berwarna sama.
Perbaikan: gambar titik per hit di sel (maksimal 3 titik + `+n`), dan kunci legenda per identitas rangkaian, bukan warna:
```js
const key = e.pid === 23 ? 'lkmm' : e.option ? 'opsi-muker' : 'ev' + e.id
legend.set(key, { color: e.color, label: ... })
```

### D11 - Filter kepastian agenda: "Pasti" mencakup Ditunda/Batal, klik tanggal menghapus filter diam-diam
`monthEvents()` (`app.js:208`): `filter === 'pilihan' ? e.option : !e.option`, sehingga nilai filter apa pun selain `all`/`pilihan` diperlakukan Pasti, dan event Ditunda/Batal/tersembunyi tetap masuk Pasti (lihat D02). Klik tanggal di kalender menyetel `filter = 'all'` tanpa memberi tahu, sehingga pilihan Opsi pengguna hilang.
Perbaikan: enum eksplisit dan terapkan di atas `pub`:
```js
const certaintyOk = (e) => filter === 'all' ? true
  : filter === 'pilihan' ? e.option
  : !e.option && e.status !== 'Ditunda'
```
Klik tanggal tidak mengubah `filter`; bila kombinasi menghasilkan kosong, empty state menyebut kedua filter aktif.

### D12 - `conflicts()` sendiri: positif palsu placeholder dan tahapan rangkaian yang sama
Hasil 16 kasus sintetis: utama-vs-utama benar `Bentrok utama`; opsi satu pid benar dikecualikan; opsi-vs-utama `Tinjau alternatif`; rutin-vs-utama `Boleh bersamaan`; rutin-vs-rutin beda tempat tidak ditandai; Batal/Ditunda dikecualikan. Yang salah:
- Dua tahap rangkaian yang sama (pid sama, bukan opsi) yang tumpang tindih ditandai `Bentrok utama`, padahal itu satu rangkaian (mis. gelombang OPREC yang diperpanjang).
- `room: 'Belum ditentukan'` (dipakai 5 event OPREC) dianggap tempat nyata: dua event ber-room itu mendapat tag `Tempat sama, cek jam`. Daftar pengecualian hanya berisi `daring`, `online`, dan lead `pengurus inti loka eksplora`.
- Tanpa field jam, dua kegiatan utama sehari yang jamnya berbeda tetap divonis `Bentrok utama`, bukan potensi.
- Rutin-vs-rutin satu ruangan hanya mendapat `Tempat sama, cek jam` tanpa label boleh/bentrok, tidak konsisten dengan rutin-vs-utama.
Perbaikan di `rules.js`:
```js
const PLACEHOLDER = new Set(['', 'belum ditentukan', 'belum dikonfirmasi', 'lokasi menyusul', 'daring', 'online', 'pengurus inti loka eksplora'])
// di filter: tambahkan isPublic(o) dan !(e.pid && o.pid === e.pid)
// tag utama diganti 'Tanggal sama, cek jam' selama belum ada field jam
// rutin-vs-rutin satu sumber daya: tambahkan 'Boleh bersamaan' juga, atau 'Rutin bersamaan, cek jam'
```

### D13 - `departments.js` roles adalah salinan teks bebas yang sudah bergeser dari nama program
Jumlahnya cocok (37 program departemen), tetapi nama di roles tidak sama persis dengan `programs.js`: `Merchandise` vs `Merchandise HIMAKOM` (id 19), `Penyewaan Inventaris` vs `Penyewaan Barang Inventaris` (id 21), `Info Lomba dan Beasiswa` vs `Post Info Lomba dan Beasiswa` (id 39), `Appreciation Hima Prestasi dan Organisasi` terpotong baris. Modal departemen menampilkan teks ini apa adanya dan tidak menautkan ke program satu per satu, jadi dua sumber kebenaran akan terus bergeser.
Perbaikan: hasilkan daftar dari data, roles hanya menyimpan label staf per field:
```js
progs.filter(p => p.unit === d.key)
  .map(p => btn('prog:' + p.id, p.name, '', 'txt')).join('')
```
Kelompokkan per `p.field` sebagai subjudul staf. Hapus daftar nama dari `roles`.

### D14 - Kepanjangan HARMONI dan PADI ditampilkan sebagai fakta, padahal diakui belum selaras
`departments.js` menulis HARMONI = `Harmoni Keluarga` dan PADI = `Pengembangan Akademik dan Inovasi`, kartu dan modal menampilkannya tanpa penanda, sementara catatan di `app.js:392` mengakui "Kepanjangan HARMONI dan PADI masih perlu diselaraskan". Pengguna awam membaca kepanjangan itu sebagai resmi.
Perbaikan: sampai dikunci, tampilkan `HARMONI` dan `PADI` saja di kartu/modal (atau tambah `(kepanjangan menunggu penyelarasan)`), dan putuskan kepanjangan resminya di forum. Hal yang sama berlaku untuk kepanjangan HR/PSDM/ORSE/SOSMA/KOMINFO bila belum disahkan.

### D15 - Detail yang tidak bisa diverifikasi dari basis ini (potensi karangan)
Basis ini tidak memuat spreadsheet sumber, jadi klaim berikut tidak terverifikasi dan harus ditandai sumbernya sebelum dianggap resmi:
- Event OPREC id 1–5 terisi `room: 'Belum ditentukan'` dan `lead: 'Pengurus Inti Loka Eksplora'`, sedangkan 8 event lain kosong, sehingga detail OPREC terlihat lebih pasti daripada MUKER/LKMM padahal sama-sama belum ada tempat dan penanggung jawab per kegiatan. Kategori OPREC `Lainnya` juga tidak informatif. Samakan: kosongkan `room`/`lead` OPREC (UI sudah menulis `Lokasi menyusul`/`Menunggu konfirmasi`), atau isi penanggung jawab nyata per tahap.
- Beranda menampilkan program unggulan hardcoded `[46, 35, 30]` (HIMAKOM Tech Club, Pijar HIMAKOM, Pekan Minat Bakat) yang ketiganya Belum dijadwalkan, tanpa label bahwa ini pilihan redaksi pratinjau. Beri label `Pilihan pratinjau` atau pilih dari yang terjadwal.
- Slogan `Bersatu, Maju, Bersama`, visi, empat misi, dan deskripsi tugas empat pengurus inti hardcoded di `app.js` (organisasi). Visi/misi sudah diberi label `Rancangan dari Catatan Loka Eksplora`, slogan dan deskripsi pemimpin belum.
- Spesifik deskripsi program, mis. contoh merchandise termasuk PDH dan KTA (id 19, kepanjangannya sendiri belum dikunci), Pijar menginap (id 35), kunjungan tempat ibadah (id 36), Cosmyc dan Mirai (id 44), empat bidang Tech Club (id 46), PKM/P2MW/Satria Data (id 47). Sebagian sudah dihedging `bila memungkinkan`, pertahankan hedging itu dan cocokkan ke pendataan sebelum rilis.
- Warna per event (OPREC empat warna tahap, MUKER tiga warna opsi, PSDM satu warna) tidak punya legenda makna selain kalender mini; jangan sampai dibaca sebagai kode status.

### D16 - Kalender HIMAKOM "Berjalan sepanjang 2027" tanpa event; 45 dari 49 program tanpa agenda
Hanya 4 pid punya event; 45 pid tidak punya. Id 4 berstatus tunggal `Berjalan sepanjang 2027` (satu-satunya anggota status itu di filter) tetapi tidak punya event, sehingga detailnya hanya menulis Jadwal `Sepanjang 2027` tanpa rangkaian, dan ia tidak pernah muncul di Agenda. Ini konsisten dengan 44 Belum dijadwalkan, tetapi status "berjalan" untuk kalender yang isinya baru 13 agenda perlu keputusan: wakili sebagai event rentang setahun `routine:true` pid 4, atau turunkan statusnya menjadi `Belum dijadwalkan` dengan deskripsi tetap. Jangan biarkan status berjalan tanpa bukti agenda.
Catatan cakupan: agenda hanya mengisi Jan–Apr dan Agu–Sep 2027; Mei–Jul dan Okt–Des kosong. Itu jujur selama 44 program belum dijadwalkan, tetapi copy Agenda sebaiknya menyebutnya agar tidak dibaca sebagai tahun yang sudah penuh.

### D17 - Fallback `index.html` benar nama, tetapi status hilang
13 agenda dan 49 program cocok nama/unitnya, MUKER ditandai `(opsi)`, tetapi 10 agenda pasti tidak berlabel pasti dan 49 program tanpa status. Pembaca tanpa JS tidak bisa membedakan 44 Belum dijadwalkan dari 3 Sudah terjadwal.
Perbaikan: hasilkan fallback dari data yang sama saat build/push, tambahkan status di tiap `<li>`, mis. `OPREC Kabinet Loka Eksplora · Pengurus Inti · Sudah terjadwal · 5 Jan – 5 Feb 2027`.

### D18 - Quick search tanpa batas, tanpa peringkat, entitas yang sama muncul tiga kali
Query `a` menghasilkan 49 program + 13 event + 7 departemen = 69 baris; program, event tahapnya, dan departemennya tampil sebagai hasil terpisah tanpa pengelompokan. Query kosong menampilkan 4 kurasi yang benar (OPREC, MUKER tiga opsi, LKMM empat sesi, Aspirasi).
Perbaikan: batasi 12 hasil, kelompokkan per jenis (Program/Agenda/Unit) dengan judul kecil, dan urutkan nama persis di atas kecocokan deskripsi.

### D19 - Klik Beranda saat sudah di beranda tidak mereset kalender pilihan
`draw()` hanya mereset `homePicked/day/filter/month` bila `page !== 'beranda'` (`app.js:515`), dan klik tautan se-hash memanggil `draw()` lagi, sehingga pengguna yang sudah memilih tanggal/bulan di beranda lalu klik logo/Beranda tetap melihat bulan pilihan, bukan agenda terdekat.
Perbaikan: reset juga bila hash tujuan `beranda` dan pemicunya klik navigasi eksplisit, atau sediakan tombol `Kembali ke agenda terdekat` yang sudah ada (`resetday`) juga saat `homePicked` tanpa `day` di semua keadaan.

### D20 - `validDate` mengunci tahun 2027; kode mati
`validDate('2026-12-31')` dan `validDate('2028-01-01')` sama-sama `false` karena regex `^2027-`. Benar untuk pratinjau 2027, tetapi akan menolak agenda sah begitu periode bergeser. `iso()` di `rules.js:6` tidak dipakai di mana pun; `validDate` diimpor `app.js` tanpa dipakai.
Perbaikan: ganti nama menjadi `validDate2027` agar maksudnya eksplisit, atau parameterkan tahun. Hapus `iso()` dan impor mati, atau pakai `validDate` untuk memvalidasi data saat boot dan `console.warn` bila ada event rusak.

### D21 - Minor: field `Umum` dan format `when` tidak konsisten
19 dari 49 program ber-field `Umum`, sehingga baris Bidang di detail tidak memberi informasi untuk lebih dari sepertiga direktori (seluruh KOMINFO, HARMONI, PADI, dan Pekan Minat Bakat). Format `when` campur singkatan dan penuh: `5 Jan – 5 Feb 2027` vs `24–25 April 2027`, dan opsi MUKER `27–28 Feb/27–28 Mar/3–4 Apr 2027` tanpa spasi di sekitar garis miring.
Perbaikan: isi field nyata per program departemen (atau sembunyikan baris Bidang bila `Umum`), dan hasilkan teks `when` dari event pemiliknya dengan satu format `range()` agar tidak ditulis tangan dua kali.

## 3. Urutan implementasi yang disarankan

1. D02 + D01: satu sumber `pub`, hubungkan `conflicts` ke detail. Ini fondasi agar status/bentrok tidak bohong saat data bertambah.
2. D04 + D05 + D06: samakan bahasa pasti/opsi/rencana di badge, phase, ICS, dan label beranda.
3. D07 + D08: perbaiki search dan cabut alias belum sah, karena FAQ sendiri mengarahkan pengguna ke sana.
4. D12: bersihkan positif palsu `conflicts` sebelum ditampilkan (placeholder, pid sama, label potensi).
5. D03 + D16: keputusan forum soal rutin dan Kalender HIMAKOM; jangan mengarang tanggal.
6. D09–D11, D13, D17–D21: ketahanan data dan konsistensi tampilan.
7. D14 + D15: pengesahan redaksi (kepanjangan, slogan, visi/misi, spesifik deskripsi) sebelum disebut resmi.

Tidak ada push yang dilakukan; basis tidak diubah.
