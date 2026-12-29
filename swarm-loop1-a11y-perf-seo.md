# Audit Aksesibilitas + Performa + SEO + Keamanan, Loka Eksplora

Basis: `push-v2-skills/` (tidak diubah). Audit statis `index.html`, `main.css`, `app.js`, `base.js`, `vercel.json`, plus file pendukung yang benar benar dimuat (`icons.js`, `rules.js`, `events.js`, `departments.js`, `programs.js`, `work.js`, `assets/`, `404.html`). Acuan: skill `ui_ux_pro_max` (aksesibilitas, target sentuh 44px, performa, kontras, fokus terlihat, reduced motion) dan `interface_build_density_viewport_gate` (kepadatan layar pertama, bukti viewport nyata termasuk mode desktop sekitar 980px, jangan klaim responsif tanpa render).

Belum terverifikasi: render nyata 360/390/980/desktop, screen reader, Lighthouse, dan header live Vercel. Semua temuan di bawah dari kode dan pengukuran file, bukan dari tampilan terdeploy.

## Ukuran terukur

| File | Byte mentah | Gzip | Catatan |
|---|---:|---:|---|
| index.html | 4.041 | 1.681 | termasuk fallback agenda + 49 program |
| main.css | 113.337 | 72.379 | 85.274 karakter di antaranya base64 dua font |
| app.js | 33.304 | 10.732 | |
| base.js | 3.951 | 1.608 | |
| icons.js | 27.330 | 7.324 | 132 ikon, yang terpakai sekitar 29 |
| programs.js | 12.283 | 2.761 | |
| events.js | 5.372 | 870 | |
| rules.js | 3.844 | 1.682 | |
| departments.js | 2.383 | 1.162 | |
| work.js | 238 | 182 | stub |
| assets/eksplora.svg | 258.889 | 195.990 | bungkus WebP base64, bukan vektor |
| assets/logo.svg | 136.306 | 101.626 | bungkus PNG base64 823x774 |
| assets/latar.svg | 22.747 | 16.175 | bungkus WebP base64 1211x1242 |
| vercel.json | 607 | - | |
| 404.html | 474 | - | tetap memuat main.css penuh |

Total JS yang dimuat: 88.705 byte mentah. Perkiraan muatan awal beranda (HTML + CSS + semua JS + logo header/footer + hero + favicon): **624.025 byte mentah, sekitar 414 KB gzip**. Itu berat untuk HP dan koneksi lambat, dan tiga penyumbang terbesarnya adalah hero, logo, dan CSS berisi font.

## Yang sudah benar, pertahankan

- `lang="id"`, skip link ke `#main`, landmark header/main/footer, nav berlabel "Menu utama", viewport benar tanpa `maximum-scale` atau `user-scalable=no`.
- Dialog native `showModal`: fokus masuk ke judul, Esc dan klik backdrop menutup, fokus kembali ke pembuka (`base.js` modal dan listener close).
- Tombol ikon semua punya `aria-label` lewat `ib()`, tombol hari kalender punya `aria-label` tanggal plus nama agenda dan `aria-pressed`, `aria-current="page"` di nav utama, `aria-expanded` dan `aria-controls` di tombol menu.
- Kontras teks utama lulus semua pasangan yang dihitung: terang ink/bg 15,86:1, muted/bg 5,94:1, muted/soft 5,53:1, accent/bg 7,35:1, badge accent/pale 6,49:1, green/mint 5,97:1, warm/sand 6,12:1, tombol putih di atas `#174db2` 7,66:1. Gelap ink/bg 16,74:1, muted/bg 9,92:1, accent/bg 9,26:1, accent/pale 5,98:1. Nav `#d6e1f5` di atas `#05183c` 13,26:1, footer 12,46:1. Placeholder memakai muted yang sama, lulus.
- Mayoritas target sentuh 44px atau lebih: `.btn/.txt/.ib/.chip` min-height 44, input/select 46, nav mobile 51, summary sekitar 60, kartu dan baris agenda besar, label checkbox `.check` min-height 44.
- Input font 1rem sehingga iOS tidak zoom otomatis, kecuali satu pengecualian di cacat 04.
- Reduced motion sudah ada, walau dobel (cacat 12). Tidak ada animasi dekoratif, tidak ada scroll halus.
- Input pengguna tidak pernah masuk HTML tanpa escape: tinjauan formulir memakai `esc()` dan `line()`, kata pencarian tidak disisipkan ke DOM, hash tidak disisipkan ke HTML, judul dokumen memakai `textContent`, nilai favorit di localStorage divalidasi terhadap daftar program.
- Formulir simulasi jujur dan memang lokal: tidak ada `fetch`, tidak ada action, `preventDefault`, nama dan pesan tidak disimpan ke localStorage, cookie, atau jaringan. Yang disimpan hanya tema (`kabinet-theme`) dan program tersimpan (`lokaFav`). Tidak ada analitik, tidak ada permintaan pihak ketiga, tidak ada `target="_blank"`.
- Header dasar sudah ada di `vercel.json`: `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy` kamera/mikrofon/geolokasi. Noindex konsisten di tiga tempat untuk status pratinjau (cacat 22 soal keputusan resminya).

## Cacat aksesibilitas

### 01. Tinggi. Fokus awal dipaksa ke main, header terlewat keyboard
`app.js` fungsi `draw()` selalu menjalankan `$('#main').focus({preventScroll:true})`, termasuk muatan pertama. Pengguna keyboard mulai dari dalam main, Tab berikutnya langsung ke footer, nav header hanya bisa dicapai dengan Shift+Tab mundur. Skip link jadi tidak berguna karena fokus sudah di main.
Perbaikan persis: bedakan muatan pertama dari perpindahan rute. Tambah `let firstDraw = true`, di akhir `draw()` ganti jadi `if (!dialog.open && !firstDraw) $('#main').focus({preventScroll:true})` lalu `firstDraw = false`. Perpindahan hash oleh pengguna tetap memindah fokus, muatan pertama mulai dari skip link seperti biasa.

### 02. Tinggi. Heading dan paragraf di dalam button pada kartu
`progCard()`, kartu departemen, kartu kabar, dan kartu galeri memakai `<button class="card">` berisi `<h3>` dan `<p>`. Model konten button hanya frasa, jadi ini HTML tidak valid. Akibat praktisnya nama aksesibel tombol menjadi seluruh isi kartu (unit, judul, deskripsi, status) dan navigasi heading screen reader bisa kacau.
Perbaikan persis: ubah pola kartu jadi artikel dengan satu tombol judul yang direntangkan.
```html
<article class="card">
  <span class="eyeline row">ikon unit</span>
  <h3><button type="button" class="cardlink" data-act="prog:ID">Nama program</button></h3>
  <p>Deskripsi</p>
  <span class="bottom">badge status</span>
</article>
```
```css
.card{position:relative}
.cardlink::after{content:'';position:absolute;inset:0}
```
Klik seluruh kartu tetap jalan, nama tombol pendek, heading sah. Terapkan pola sama ke departemen, kabar, galeri. Baris agenda `<button class="event">` isinya span semua, itu sah, biarkan.

### 03. Tinggi. Outline fokus kuning gagal kontras di latar terang
Baris terakhir `main.css` (blok "Skills pass") menimpa `:focus-visible` menjadi outline `#f2b705`. Di atas putih rasionya 1,82:1, jauh di bawah syarat non-teks 3:1. Warna sebelumnya `#f99a36` juga gagal, 2,16:1. Di latar gelap dan nav kuning itu lulus (9,88:1 dan 9,61:1), jadi masalahnya khusus permukaan terang yang justru mayoritas.
Perbaikan persis: hapus blok tempelan di akhir file, ganti aturan fokus tunggal menjadi dua lapis yang lulus di terang dan gelap.
```css
:focus-visible{
  outline:3px solid var(--accent);
  outline-offset:2px;
  box-shadow:0 0 0 5px #f2b705;
}
```
Accent terang di atas putih 7,35:1, accent gelap di atas bg gelap 9,26:1, cincin kuning menjaga identitas dan terlihat di nav gelap. Periksa juga `.search:focus-within` dan `.day.picked` yang memakai outline accent saja, itu sudah lulus.

### 04. Sedang. Beberapa target sentuh di bawah 44px dan satu input memicu zoom iOS
- Sel hari kalender `.calgrid > *` min-height 36px, lebar kolom di layar 360px sekitar 41px (wrap 324 dikurangi padding kalender 36, dibagi 7). Tinggi dan lebar dua duanya di bawah 44, jarak vertikal antar baris 0.
- Tombol bulan `.calendar .ib` 38x40px.
- Tautan sidebar `.sidebar a` min-height 43px.
- Brand di header/footer pada layar kecil: gambar 35x37px dan tidak ada min-height, tinggi tautan sekitar 37px.
- Select `#bulan` dan `#certainty` pada maks 380px font 0,9rem, di bawah 16px sehingga Safari iOS zoom saat fokus.
Perbaikan persis: `.calgrid > *{min-height:44px}` dan kurangi padding kalender mobile ke 12px agar kolom mendekati 44; `.calendar .ib{width:44px;min-height:44px}`; `.sidebar a{min-height:44px}`; `.brand{min-height:44px}`; hapus `font-size:0.9rem` pada blok 380px atau naikkan ke 1rem.
Catatan: `.navtools .ib` sempat 41px pada blok 580px tetapi blok 760px yang lebih akhir menimpanya jadi 44px, jadi yang berlaku 44. Rapikan supaya tidak membingungkan pembaca berikutnya.

### 05. Sedang. Status toggle dan tab tidak disampaikan ke teknologi bantu
- Chip "Tersimpan" di direktori adalah toggle tetapi hanya kelas `.active` berwarna, tidak ada `aria-pressed`.
- Tab Kabar/Galeri/Arsip/Transparansi hanya kelas `.active`, tidak ada `aria-current`.
- Tombol menu labelnya tetap "Menu" saat terbuka, ikon berubah jadi x tetapi nama aksesibel tidak. `aria-expanded` membantu, label "Tutup menu" lebih jelas.
- Chip aktif juga hanya beda warna latar dan border, tanpa penanda bentuk.
Perbaikan persis: pada tombol saved tambahkan atribut lewat parameter baru di `btn()` atau set sesudah render, `aria-pressed="true/false"` mengikuti `onlySaved`. Tab aktif beri `aria-current="page"`. Di handler menu set `b.setAttribute('aria-label', terbuka ? 'Tutup menu' : 'Menu')`. Chip aktif tambahkan `font-weight:800` atau garis bawah agar tidak warna saja.

### 06. Sedang. Urutan heading melompat dan landmark tanpa label
Direktori dan Kabar: h1 langsung kartu h3. Bantuan: h1 lalu aside h3. Organisasi: h1, lalu h3 "Visi" di dalam fold, baru h2 "Pengurus inti". Aside kalender dan aside aspirasi tidak berlabel, tautan footer tidak dibungkus nav.
Perbaikan persis: tambahkan h2 yang memang ada secara visual atau `class="sr-only"` sebelum grid kartu ("Daftar program", "Daftar kabar"), ubah h3 di fold visi jadi h2 atau pindahkan fold sesudah h2 pertama, beri `aria-label="Kalender bulan"` pada aside kalender dan `aria-label="Ruang aspirasi"` pada aside bantuan, bungkus tautan footer dengan `<nav aria-label="Tautan bawah">`. Perlu kelas `.sr-only` yang saat ini belum ada di CSS.

### 07. Sedang. Live region diganti utuh dan fokus hilang pada beberapa aksi
- Wadah `aria-live="polite"` daftar agenda berada di dalam `#schedule` yang di-`innerHTML` ulang oleh `refreshCal()`. Live region yang ikut diganti sering tidak diumumkan.
- `role="status"` hitungan hasil program berada di dalam `#results` yang juga diganti tiap ketikan dan tiap ganti filter.
- Tombol "Hapus filter tanggal", "Atur ulang", dan chip "Tersimpan" memanggil `draw()` atau render ulang yang menghapus tombol itu sendiri, fokus jatuh ke body atau dipaksa ke main.
- Klik hari di mobile menjalankan `$('#schedule').scrollIntoView()`, fokus tetap di tombol hari yang kini di bawah lipatan karena kalender berada sesudah daftar pada satu kolom. Fokus tidak terlihat.
Perbaikan persis: sediakan satu live region persisten di luar wadah yang diganti, misalnya `<div id="live" class="sr-only" aria-live="polite"></div>` di index.html, lalu isi `textContent`-nya sesudah render ("13 dari 49 entri", "Agenda 12 Januari 2027, 2 kegiatan"). Untuk aksi yang menghapus pemicunya, pindahkan fokus secara sengaja ke judul bagian atau kontrol pengganti, contoh sesudah resetday fokus ke tombol "Semua bulan" atau h2 agenda dengan `tabindex="-1"`. Untuk hari di mobile, gulir ke daftar hasil tetapi pindahkan fokus ke judul hasil, atau jangan gulir sama sekali dan biarkan pengguna yang bergerak.

### 08. Sedang. Formulir simulasi: wajib tidak ditandai, hitungan dan galat tidak terhubung
Label membungkus kontrol, itu bagus. Tetapi nama samaran wajib pada OPREC tidak ditandai apa pun, sedangkan aspirasi ditandai "(opsional)", jadi pengguna harus menebak. Petunjuk "Minimal 10 karakter" hanya placeholder yang hilang saat mengetik. Penghitung `0 / 500` tidak terhubung lewat `aria-describedby` dan tidak diumumkan. Galat kustom di handler submit praktis tidak pernah jalan karena validasi native `required` dan `minlength` memblokir submit lebih dulu, dan pesan toast tidak terhubung ke field mana pun, tidak ada `aria-invalid`.
Perbaikan persis: tulis "Nama samaran (wajib)" untuk OPREC. Beri textarea `aria-describedby="msgHint counter"`, tambahkan `<small id="msgHint">Minimal 10 karakter, maksimal 500.</small>`, placeholder boleh dihapus. Tambahkan `novalidate` pada form agar handler kustom yang jalan, lalu pada galat set `aria-invalid="true"` pada field bermasalah, tampilkan pesan galat inline dengan id yang dirujuk `aria-describedby`, dan pindahkan fokus ke field pertama yang salah. Toast tetap boleh sebagai pengumuman tambahan, bukan satu satunya.

### 09. Sedang. Kontras teks di atas hero dan header transparan tidak terjamin
Header beranda saat belum digulir memakai gradasi transparan di atas gambar hero, tombol "Simulasi OPREC" dan tombol alt hero memakai latar putih 4 sampai 9 persen, teks hero duduk di atas ilustrasi dengan overlay gradasi yang menipis ke kanan. Rasio terhadap warna dasar `#02143c` memang tinggi, tetapi piksel terang ilustrasi di belakang teks bisa menurunkannya, dan ini belum dibuktikan render. Titik warna kalender sebagian juga di bawah 3:1 terhadap putih (`#d4a80c` 2,23:1, `#ef8129` 2,68:1) dan terhadap bg gelap (`#17488c` 2,0:1), tetapi titik itu selalu disertai teks legenda dan nama agenda di aria-label, jadi dampaknya rendah.
Perbaikan persis: beri header beranda latar solid atau gradasi yang tidak pernah di bawah sekitar 85 persen gelap di area teks, naikkan latar tombol alt hero menjadi `rgba(3,22,60,.55)` seperti yang sudah dipakai di mobile kecil, dan buktikan dengan screenshot 360px dan desktop sebelum mengklaim lulus. Titik kalender boleh digelapkan khusus mode terang bila ingin rapi.

### 10. Rendah. Perangkap Tab menu dan pintasan Ctrl+K
Saat menu mobile terbuka, Tab diperangkap hanya di antara tautan nav dan tombol menu. Brand, pencarian, dan tema yang terlihat di header tidak bisa dicapai keyboard selama menu terbuka, dan bila fokus sedang di salah satu tombol itu, perhitungan indeks menghasilkan lompatan aneh. Ctrl+K membuka pencarian tanpa petunjuk dan tanpa `aria-keyshortcuts`.
Perbaikan persis: masukkan semua kontrol header yang terlihat ke daftar perangkap, atau jangan perangkap sama sekali dan cukup tutup menu saat fokus keluar header. Tambahkan `aria-keyshortcuts="Control+K"` pada tombol pencarian dan sebut pintasan itu di label atau title, misalnya "Pencarian (Ctrl+K)".

### 11. Rendah. Mode warna paksa, preferensi sistem, dan teks sangat kecil
Tidak ada `@media (forced-colors: active)`, jadi status aktif chip, latar hari beragenda, dan tombol alt hero bisa hilang di Windows High Contrast. Tema awal selalu terang bila belum ada simpanan, `prefers-color-scheme` diabaikan, `theme-color` statis `#021238` untuk dua mode. Teks terkecil: brand small 0,67rem (sekitar 10,7px) di mobile, eyebrow 0,76rem, badge dan legenda 0,8rem. Kontrasnya lulus, keterbacaannya yang tipis.
Perbaikan persis: tambahkan blok forced-colors yang memberi border `CanvasText` pada chip aktif, hari terpilih, dan kartu, serta `forced-color-adjust:none` hanya bila perlu. Inisialisasi tema: simpanan pengguna menang, bila kosong ikuti `matchMedia('(prefers-color-scheme: dark)')`. Sediakan dua meta theme-color dengan atribut media. Naikkan brand small mobile ke minimal 0,72rem.

### 12. Rendah. Reduced motion dobel dan ditempel di akhir file
Ada dua blok `prefers-reduced-motion`, satu di tengah file (`transition:none`) dan satu tempelan di baris terakhir (`animation-duration:.01ms`). Fungsinya tercakup, tetapi duplikasi dan blok tempelan "Skills pass" di akhir file juga yang menimpa outline fokus pada cacat 03, pola yang rawan regresi diam diam.
Perbaikan persis: satukan jadi satu blok di tempat semestinya.
```css
@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{
    animation:none!important;
    transition:none!important;
    scroll-behavior:auto!important;
  }
}
```
Hapus dua baris tempelan di akhir `main.css` setelah outline fokus diperbaiki di aturan utamanya.

### 13. Sedang. Kepadatan hero mobile dan celah mode desktop 980px
Hero mobile min-height 523 sampai 580px pada layar 360x640 berarti hampir seluruh viewport pertama habis sebelum agenda, melanggar anggaran kepadatan skill viewport gate. Breakpoint hanya berbasis lebar, jadi HP yang meminta situs desktop sekitar 980px mendapat nav desktop, grid tiga kolom, dan split kalender sempit dengan teks kecil, persis kasus canggung yang disebut skill itu.
Perbaikan persis: turunkan hero mobile menjadi `min-height:min(520px, 78dvh)` atau lebih kecil dan biarkan agenda mengintip di bawah lipatan. Tambahkan aturan pointer kasar, misalnya `@media (pointer:coarse) and (max-width:1100px)` untuk menaikkan target sentuh dan menyederhanakan grid, lalu buktikan dengan render 360, 390, 980 mode desktop, dan desktop sebelum menyebut responsif. Sampai bukti itu ada statusnya "terbangun dan diperiksa statis", bukan terbukti di perangkat.

## Cacat performa

### 14. Tinggi. Muatan awal sekitar 624 KB mentah, 414 KB gzip
Rinciannya di tabel ukuran. Tiga file mendominasi: hero 258.889, logo 136.306, CSS 113.337. JS total 88.705 mentah untuk halaman yang isinya daftar dan kalender.
Perbaikan persis: kerjakan cacat 15, 17, 18, 19 sebagai satu paket. Target realistis muatan awal di bawah 250 KB gzip tanpa mengubah tampilan: hero varian mobile dan desktop yang benar benar WebP, logo kecil, font terpisah tersubset, ikon terpangkas.

### 15. Tinggi. File .svg adalah bungkus raster base64, membengkak 33 persen
`eksplora.svg` berisi satu `<image>` WebP 2172x724 ter-encode base64, `logo.svg` PNG 823x774, `latar.svg` WebP 1211x1242. Tidak ada path vektor sama sekali. Base64 menambah sekitar sepertiga ukuran: WebP hero aslinya sekitar 194 KB menjadi 259 KB, PNG logo sekitar 102 KB menjadi 136 KB, dan logo itu ditampilkan 44px di header, 35px di mobile, serta di galeri. Favicon memakai latar 22,7 KB.
Perbaikan persis: ekstrak raster aslinya dan sajikan sebagai file gambar biasa dengan varian ukuran.
- Hero: `eksplora-1600.webp` dan `eksplora-800.webp`, dipakai lewat `image-set()` di `.hero:before` atau elemen img dengan `srcset`. Mobile saat ini mengunduh gambar 2172px untuk ditampilkan `auto 61%`.
- Logo: `logo-96.webp` untuk header/footer dan `logo-640.webp` untuk galeri, tambahkan `width` dan `height` pada img brand agar ruangnya terkunci selain oleh CSS.
- Latar: varian galeri secukupnya, favicon pindah ke cacat 25.
Nama file baru sekaligus menyelesaikan masalah cache pada cacat 20.

### 16. Tinggi. Galeri selalu 404
Fungsi `gallery()` memuat `assets/logo.png` dan `assets/latar.png`, padahal folder assets hanya berisi .svg. Setiap galeri dibuka menghasilkan 404, lalu handler error mengganti gambar dengan kotak "Gambar tidak tersedia". Jadi galeri saat ini tidak pernah menampilkan logo.
Perbaikan persis: arahkan ke file yang ada, sekalian varian hasil cacat 15, misalnya `assets/logo-640.webp` dan `assets/latar-640.webp`, tambahkan `loading="lazy"` dan `decoding="async"` serta dimensi. Handler error boleh tetap sebagai jaring pengaman, bukan jalur utama.

### 17. Sedang. CSS render-blocking berisi dua font base64 dan sisa modul tak terpakai
85.274 dari 113.337 karakter CSS adalah base64 font DM dan Plus Jakarta Sans. Browser harus mengunduh dan mem-parse seluruh CSS sebelum cat pertama, font tidak bisa di-cache terpisah dari CSS, dan gzip hampir tidak menolong karena woff2 sudah terkompresi. Di luar font, CSS murni sekitar 28 KB dan sebagian untuk modul kerja yang di paket ini hanya stub: blok `.work`, `.sidebar`, `.metric`, `.track`, `.qr`, `.log`, `.evidence`, `.red`, `.check` dan turunannya.
Perbaikan persis: keluarkan font menjadi file woff2 tersubset latin dengan `unicode-range`, `@font-face` menunjuk file, preload hanya font yang dipakai teks pertama, pertahankan `font-display:swap` yang sudah ada. Pangkas CSS modul stub dari paket publik atau pisahkan berkasnya. Hasilnya CSS turun ke kisaran 20 KB mentah dan font ter-cache sendiri.

### 18. Sedang. Preload hero di semua rute dan air terjun modul tanpa modulepreload
`index.html` mem-preload `eksplora.svg` 259 KB tanpa `fetchpriority` dan tanpa `type`, padahal hero hanya ada di beranda. Pengunjung yang membuka tautan langsung `#program` atau `#agenda` tetap mengunduhnya dan berebut bandwidth dengan CSS dan JS. Sebaliknya di beranda, hero adalah background CSS di dalam template JS, jadi elemen LCP baru muncul setelah JS jalan, dan preload adalah tambalannya. Rantai modul juga berurutan: app.js ditemukan dulu, impornya menyusul, lalu base.js mengimpor icons.js, tanpa satu pun `modulepreload`.
Perbaikan persis: setelah hero jadi file WebP bervarian, preload hanya varian yang sesuai dengan atribut `media`, beri `fetchpriority="high"` dan `type="image/webp"`, atau lebih baik render hero sebagai img sungguhan di HTML awal beranda. Tambahkan `<link rel="modulepreload">` untuk base.js, icons.js, dan file data, atau bundel JS menjadi satu file saat rilis. Header dan footer yang kosong sampai JS jalan juga menyebabkan lompatan tampilan, render statis keduanya di index.html akan menolong LCP dan CLS sekaligus.

### 19. Sedang. icons.js memuat 132 ikon, terpakai sekitar 29
Objek ikon utuh diimpor base.js, jadi tree-shaking tidak bekerja. Sekitar 103 ikon tidak pernah disebut di app.js, base.js, dan work.js, termasuk kelompok qr, wallet, printer, settings.
Perbaikan persis: pangkas icons.js ke ikon yang terpakai plus fallback compass, atau ubah jadi ekspor bernama per ikon agar bundler bisa membuang sisanya. Perkiraan hemat sekitar 20 KB mentah, 5 KB gzip, dan parse lebih ringan di HP murah.

### 20. Rendah. Tidak ada header cache, nama file tanpa sidik jari, dan file repo ikut terdeploy
`vercel.json` tidak mengatur Cache-Control. Nama aset tetap seperti `main.css` dan `assets/logo.svg` membuat cache panjang berisiko basi, cache pendek membuang bandwidth. Halaman 404 memuat main.css penuh termasuk font untuk satu kalimat dan satu tombol. Folder `docs/readme` berisi screenshot 171 KB dan file README serta DESIGN ikut tersaji publik karena akar deploy adalah akar repo.
Perbaikan persis: beri nama berversi pada aset hasil cacat 15 dan 17 lalu tambahkan header `Cache-Control: public, max-age=31536000, immutable` untuk `/assets/(.*)`, HTML tetap revalidasi. Untuk 404, sematkan gaya minimal inline atau terima biaya cache-nya secara sadar. Tambahkan `.vercelignore` berisi `docs/`, `README.md`, `DESIGN.md` bila memang tidak untuk publik.

### 21. Rendah. Render ulang per ketikan dan blur backdrop
Pencarian cepat dan direktori me-render ulang seluruh hasil pada tiap ketikan tanpa debounce, daftar hasil pencarian tidak dibatasi. Datanya kecil, jadi ini bukan masalah sekarang, tetapi murah untuk dirapikan. `backdrop-filter:blur(4px)` pada backdrop dialog dan gambar hero besar adalah biaya cat utama di GPU lemah. Listener scroll sudah pasif, interval 30 detik ringan, dua hal itu aman.
Perbaikan persis: debounce masukan pencarian sekitar 120ms, batasi hasil pencarian cepat misalnya 12 baris pertama dengan catatan jumlah. Pertahankan blur hanya bila render di HP kelas bawah membuktikan mulus.

## Cacat SEO dan metadata

### 22. Tinggi sebagai keputusan, bukan bug. Noindex rangkap tiga melawan status resmi
Saat ini `noindex,nofollow` ada di meta robots index.html, header `X-Robots-Tag` untuk semua path di vercel.json, dan meta 404. Untuk pratinjau berisi rencana 2027 yang belum disahkan, itu pilihan yang benar dan konsisten. Tetapi selama ketiganya ada, situs resmi tidak akan pernah terindeks, termasuk gambar. Ini gerbang keputusan kabinet, bukan sesuatu yang boleh diubah diam diam.
Perbaikan persis saat resmi diluncurkan, satu paket: hapus meta robots di index.html, hapus header X-Robots-Tag di vercel.json, tambahkan canonical absolut, buat `robots.txt` yang mengizinkan dan menunjuk sitemap, buat `sitemap.xml`. Meta noindex di 404 tetap dipertahankan. Jangan setengah: menghapus meta saja tidak cukup karena header tetap memblokir.

### 23. Tinggi. og:image relatif dan berformat SVG, metadata sosial tidak lengkap
`og:image` berisi `assets/latar.svg`, URL relatif. Spesifikasi Open Graph meminta URL absolut, dan banyak perayap, terutama Facebook, tidak menerima SVG sebagai gambar pratinjau. Tidak ada og:description, og:url, og:type, og:locale, og:site_name, dimensi dan alt gambar, maupun twitter card. Akibatnya tautan yang dibagikan ke WhatsApp dan media sosial berisiko tampil tanpa gambar atau tanpa deskripsi, padahal berbagi tautan adalah jalur utama portal mahasiswa.
Perbaikan persis, memakai domain demo yang tertulis di README dan wajib dikonfirmasi sebagai domain resmi sebelum dipasang:
```html
<meta property="og:type" content="website">
<meta property="og:site_name" content="Loka Eksplora">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="Loka Eksplora 2027 | HIMAKOM FMIPA ULM">
<meta property="og:description" content="Kalender, program dan organisasi HIMAKOM FMIPA Universitas Lambung Mangkurat.">
<meta property="og:url" content="https://lokaeksplora.vercel.app/">
<meta property="og:image" content="https://lokaeksplora.vercel.app/assets/og-1200x630.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Identitas Loka Eksplora, Kabinet HIMAKOM 2027">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://lokaeksplora.vercel.app/">
```
Buat `og-1200x630.png` atau jpg sungguhan dari identitas kabinet. Selama status masih pratinjau, og yang benar tetap berguna untuk pratinjau tautan internal.

### 24. Sedang. Rute hash satu URL, judul berubah tetapi metadata tidak
Semua halaman adalah fragmen `#agenda`, `#program`, dan seterusnya pada satu URL. Mesin pencari hanya melihat satu halaman, judul dokumen diganti JS per rute tetapi description dan og tidak ikut, dan tautan dalam seperti `#program/46` tidak bisa diindeks terpisah. Fallback HTML tanpa JS sudah bagus isinya, agenda dan 49 program terbaca perayap, tetapi header dan footer kosong tanpa JS. Aset dirujuk relatif (`main.css`, `assets/...`), jadi bila kelak ada rewrite rute bersih seperti `/agenda`, aset akan pecah kecuali diubah jadi absolut dari akar seperti yang sudah dilakukan 404.html.
Perbaikan persis, pilih satu secara sadar: terima satu halaman terindeks dan optimalkan judul serta description beranda, atau prerender rute bersih `/agenda`, `/program`, `/organisasi`, `/kabar`, `/bantuan` dengan judul, description, dan canonical masing masing plus rujukan aset absolut. Jangan menambahkan rewrite tanpa mengubah rujukan aset.

### 25. Rendah. Favicon berat dan tidak lengkap
Favicon adalah latar.svg 22,7 KB berisi raster, tanpa atribut type dan sizes, tanpa apple-touch-icon dan manifest. Safari tidak mendukung favicon SVG sebaik Chrome dan Firefox.
Perbaikan persis: sediakan `favicon.ico` atau png 32x32, `apple-touch-icon.png` 180x180, dan rujuk keduanya. SVG boleh tetap sebagai tambahan untuk peramban yang mendukung, memakai varian kecil hasil cacat 15.

### 26. Rendah. Data terstruktur ditahan sampai resmi
Belum ada JSON-LD, dan itu tepat untuk sekarang: tanggal MUKER masih opsi, nama pengurus dan kontak belum disahkan, menandai Event atau Organization sekarang berarti menerbitkan klaim yang belum tentu benar ke mesin pencari.
Perbaikan persis nanti saat resmi: tambahkan Organization untuk HIMAKOM dengan logo dan sameAs media sosial resmi, WebSite untuk portal, dan Event hanya untuk agenda bertanggal pasti yang sudah disahkan forum.

## Cacat keamanan

### 27. Tinggi. Tidak ada Content-Security-Policy
Ini celah header terbesar. Situs sebenarnya mudah dikunci karena tidak ada permintaan pihak ketiga, tidak ada fetch, dan satu satunya skrip inline adalah inisialisasi tema di index.html. Penghalangnya dua: skrip inline itu dan atribut `style="--event:..."` pada baris agenda, sel hari, dan legenda.
Perbaikan persis: tambahkan header berikut ke vercel.json. Hash di bawah adalah SHA-256 persis dari isi skrip inline saat ini, wajib dihitung ulang bila skrip itu berubah satu karakter pun.
```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-XN0r5OLSyP5IybqdLV0mBeDGLGze8zrVgUciX8KQ14s='; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'; worker-src 'none'; manifest-src 'self'
```
Catatan penerapannya: `font-src data:` dan `img-src data:` hanya perlu selama font dan raster masih tertanam base64, hapus sesudah cacat 15 dan 17 selesai. `style-src-attr 'unsafe-inline'` hanya untuk custom property warna agenda, bisa dihapus bila warna dipindah ke kelas CSS. `form-action 'none'` sekaligus menjadi pengaman cacat 30. `connect-src 'none'` cocok karena tidak ada fetch, tetapi ingat mengubahnya bila kelak ada backend. Uji dulu dengan `Content-Security-Policy-Report-Only` satu rilis sebelum menegakkan.

### 28. Sedang. Header keamanan lain belum lengkap
Yang sudah ada bagus. Yang belum: HSTS, frame-ancestors modern, dan Permissions-Policy yang lebih luas. Referrer-Policy saat ini `strict-origin-when-cross-origin`, padahal tidak ada tautan keluar sama sekali.
Perbaikan persis: tambahkan `Strict-Transport-Security: max-age=31536000` setelah domain resmi pasti, jangan pakai preload untuk subdomain vercel.app. Perluas Permissions-Policy menjadi `camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=(), browsing-topics=()`. Pertimbangkan `Referrer-Policy: same-origin` dan `Cross-Origin-Opener-Policy: same-origin`. `Cross-Origin-Resource-Policy: same-origin` bersifat opsional karena bisa memblokir penyematan logo oleh situs HIMAKOM lain.

### 29. Sedang. API HTML mentah dan interpolasi data tanpa escape, belum XSS tetapi rapuh
Belum ditemukan XSS yang bisa dieksploitasi: data berasal dari file statis tepercaya dan masukan pengguna selalu di-escape. Tetapi permukaannya rapuh. `note()`, badan `fold()`, dan konten `modal()` menerima HTML mentah tanpa penanda nama. Beberapa interpolasi data tidak di-escape: `e.id` dan `e.color` pada baris agenda dan sel hari, `d.key` pada judul kartu departemen, nama dan teks leaders, kelas pada `badge()`, id dan hint pada `search()`, tipe pada `data-type` formulir simulasi. Begitu data agenda atau program kelak datang dari spreadsheet, CMS, atau masukan pengurus, satu nilai berwarna aneh atau nama berisi tanda kutip bisa memecah atribut atau menyuntik HTML.
Perbaikan persis: escape semua interpolasi data tanpa kecuali, termasuk id dan key, dan validasi warna agenda dengan pola `^#[0-9a-f]{6}$` sebelum masuk style. Ganti nama API mentah menjadi `noteHtml`, `foldHtml`, dan dokumentasikan bahwa isinya wajib HTML tepercaya, sementara versi teks biasa meng-escape di dalam. `esc()` sendiri sudah benar mencakup `&<>"'`.

### 30. Sedang. Privasi simulasi sudah benar, tambahkan pengaman kegagalan
Klaim di antarmuka terbukti dari kode: tidak ada pengiriman, tidak ada penyimpanan nama dan pesan, isian hilang saat dialog ditutup karena isi dialog dikosongkan. Sisa risikonya kecil tetapi nyata. Form tidak punya action dan method, jadi bila suatu hari handler submit gagal terpasang, submit native akan melakukan GET ke URL yang sama dan nama serta pesan masuk query string, riwayat peramban, dan log server. Selama tinjauan, form lama disembunyikan tetapi nilainya masih ada di DOM sampai dialog ditutup. Autocomplete hanya dimatikan pada kolom nama.
Perbaikan persis: CSP `form-action 'none'` pada cacat 27 menutup jalur GET itu sepenuhnya. Tambahkan `autocomplete="off"` pada elemen form dan textarea. Sesudah simulasi selesai, dialog memang diganti isinya sehingga form musnah, pertahankan perilaku itu dan jangan pernah menambahkan penyimpanan draf untuk formulir ini. Teks peringatan "Gunakan data contoh" sudah tepat, pertahankan di atas field pertama.

### 31. Rendah. Nilai tema localStorage tidak divalidasi
Inisialisasi tema menerima nilai apa pun dari `kabinet-theme` ke `dataset.mode`. Nilainya tidak masuk HTML jadi tidak berbahaya, tetapi nilai rusak membuat mode tidak terang tidak gelap dan tombol tema berperilaku membingungkan. Favorit sudah divalidasi dengan baik, jadikan pola yang sama.
Perbaikan persis: `dataset.mode = tersimpan === 'dark' ? 'dark' : 'light'`, digabung dengan penghormatan preferensi sistem pada cacat 11.

### 32. Rendah. Berkas repo ikut tersaji publik
Karena akar deploy adalah akar repo, `README.md`, `DESIGN.md`, `LICENSE`, lisensi font dan ikon, serta screenshot `docs/readme` bisa diakses publik lewat path-nya. Tidak ditemukan rahasia, kredensial, atau data pribadi di paket ini, jadi ini soal kerapian dan permukaan serangan, bukan kebocoran.
Perbaikan persis: `.vercelignore` untuk `docs/`, `README.md`, dan `DESIGN.md` bila tidak ditujukan ke publik, sejalan dengan cacat 20. Lisensi font dan ikon sebaiknya tetap bisa diakses atau dirujuk dari halaman bantuan.

## Urutan perbaikan yang disarankan

1. Paket cepat tanpa keputusan: cacat 16 galeri 404, 01 fokus awal, 03 outline fokus, 04 target sentuh, 05 aria toggle dan tab, 12 rapikan reduced motion.
2. Paket aset: cacat 15 ekstrak dan varian gambar, 17 font terpisah, 19 pangkas ikon, 18 preload dan modulepreload, 20 cache dan vercelignore, 25 favicon. Ukur ulang muatan awal sesudahnya.
3. Paket keamanan: cacat 27 CSP mode report-only lalu tegakkan, 28 header tambahan, 29 escape menyeluruh, 30 dan 31 pengaman formulir dan tema.
4. Paket aksesibilitas lanjutan: cacat 02 pola kartu, 06 heading dan landmark, 07 live region dan fokus, 08 formulir, 09 kontras hero dengan bukti screenshot, 10, 11, 13 dengan render viewport nyata.
5. Gerbang keputusan kabinet sebelum resmi: cacat 22 noindex, 23 domain dan og, 24 rute bersih atau satu halaman, 26 data terstruktur. Jangan dijalankan sebelum konten dan domain disahkan.

## Ringkasan hitungan

32 cacat bernomor: 7 tinggi yang bisa langsung dikerjakan (01, 02, 03, 14, 15, 16, 27) ditambah 2 tinggi yang menunggu keputusan resmi (22, 23), 14 sedang, 9 rendah. Tidak ada XSS terbukti, tidak ada kebocoran data formulir, kontras teks utama lulus, dan noindex saat ini konsisten dengan status pratinjau. Masalah terbesar yang bisa langsung dikerjakan adalah galeri yang selalu 404, muatan awal 414 KB gzip, outline fokus yang gagal di latar terang, fokus awal yang melewatkan header, dan belum adanya CSP.
