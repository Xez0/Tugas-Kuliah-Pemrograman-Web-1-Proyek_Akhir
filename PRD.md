# Product Requirements Document (PRD) & Rencana Implementasi
## Proyek Akhir Pemrograman Web 1 — Soal Undian 07 (Simulasi Keputusan Bidang Restoran)

---

## 1. Identitas Proyek & Mahasiswa
- **Institusi:** Universitas Pamulang (UNPAM) — Program Studi Teknik Informatika (S-1)
- **Mata Kuliah:** Pemrograman Web 1
- **Kode Soal:** Soal Undian 07 — *Website Simulasi Keputusan untuk Bidang Restoran*
- **Nama Mahasiswa:** Hadi Sulaiman
- **NIM:** `241011402572`
- **Kelas:** 05TPLM003
- **Nama Proyek / Sistem:** **RestoDecide 72** — *Sistem Simulasi Keputusan Operasional, Alokasi Bahan Baku & Optimasi Menu Restoran*
- **Lokasi Folder Proyek:** `C:\Users\DELL\Downloads\tugas-kuliah\proyek-akhir-web1-241011402572`
- **Target File Pengumpulan:** `241011402572_Hadi_Sulaiman_Soal07.zip`

---

## 2. Bedah Instruksi & Perhitungan Variasi NIM (`241011402572`)

Berdasarkan aturan **Variasi NIM**, digunakan **5-digit terakhir NIM** (`02572`) yang diurutkan dari kanan ke kiri sebagai **A, B, C, D, E** serta **2-digit terakhir NIM** (`72`) sebagai *seed dataset*:

| Kode Digit | Posisi Digit (dari Kanan) | Nilai Digit | Rumus Modulo | Hasil Hitung | Ketentuan Wajib pada Soal | Implementasi Nyata pada Sistem |
| :---: | :--- | :---: | :---: | :---: | :--- | :--- |
| **A** | Digit ke-1 (terakhir) | **2** | `2 mod 3` | **2** | **Perubahan mendadak** (1 pemesanan/pekerjaan dibatalkan atau dijadwalkan ulang) | Simulasi memiliki mekanisme gangguan operasional di mana 1 pesanan menu utama mengalami pembatalan mendadak (*cancelled*) atau penjadwalan ulang (*rescheduled* ke gelombang layanan berikutnya), sehingga stok bahan & slot waktu dapur direalokasi secara otomatis. |
| **B** | Digit ke-2 dari kanan | **7** | `7 mod 3` | **1** | **Optimalkan waktu** (Sistem wajib menjelaskan alasan urutan keputusan) | Mesin keputusan memberi bobot tertinggi pada efisiensi waktu masak/persiapan (*prep & cooking time* per batch). Setiap baris rekomendasi wajib mencantumkan narasi alasan mengapa menu tersebut diprioritaskan dari sisi kecepatan layanan. |
| **C** | Digit ke-3 dari kanan | **5** | `5 mod 3` | **2** | **Tenggat lebih pendek** (Terapkan sebagai aturan tambahan yang nyata dalam logika) | Batas waktu kesiapan dapur (*service deadline*) dipangkas secara otomatis sebesar **25%** dari waktu normal (misal: input waktu normal 120 menit $\rightarrow$ tenggat efektif menjadi **90 menit**). Kombinasi menu yang melampaui tenggat efektif ini akan ditandai melanggar aturan waktu. |
| **D** | Digit ke-4 dari kanan | **2** | `2 mod 2` | **0** | **Urutkan hasil menurut skor keputusan** | Seluruh tabel evaluasi menu dan kartu rekomendasi diurutkan dari **Skor Keputusan tertinggi ke terendah (*Descending*)**. |
| **E** | Digit ke-5 dari kanan | **0** | `0 mod 2` | **0** | **Sidebar kiri** | Layout halaman (`<div>` M13) menempatkan komponen **Sidebar di sisi Kiri** dan area **Konten Utama di sisi Kanan**. |
| **Seed** | 2 digit terakhir NIM | **72** | `72 × 100` | **+Rp 7.200** & ID **`MN-072`** | Harga dasar = Harga referensi + `(72 × 100)` dan ID awal = `72` | 12 entri dataset menu dimulai dari ID `MN-072` s.d. `MN-083`, dan setiap menu memiliki `Harga Dasar = Harga Referensi + Rp 7.200`. |

---

## 3. Desain Dataset Awal Restoran (Minimal 10 Entri $\rightarrow$ Dibuat 12 Entri)

Dataset disimpan dan diproses menggunakan struktur `Array of Objects` di JavaScript (`js/dataset.js`). Setiap menu memiliki resep kebutuhan bahan baku per porsi (gram/ml/unit), waktu masak per batch (menit), kapasitas porsi per batch, tingkat risiko kegagalan dapur, dan harga dasar berbasis Seed NIM `72`.

### 3.1. Daftar Stok Bahan Baku Utama (7 Komoditas Dapur)
1. **Daging Sapi Sirloin (`B01`)** — Satuan: `gram`
2. **Dada Ayam Fillet (`B02`)** — Satuan: `gram`
3. **Ikan Dori & Udang / Seafood (`B03`)** — Satuan: `gram`
4. **Beras Premium & Mi/Pasta (`B04`)** — Satuan: `gram`
5. **Sayuran Segar Organik (`B05`)** — Satuan: `gram`
6. **Bumbu Rempah & Saus Inti (`B06`)** — Satuan: `gram`
7. **Minyak Masak & Krim/Susu (`B07`)** — Satuan: `ml`

### 3.2. Katalog 12 Menu Restoran (Seed ID `MN-072` s.d. `MN-083`, Seed Harga `+Rp 7.200`)

| ID Menu | Nama Menu | Kategori | Harga Referensi | Seed NIM (`72×100`) | Harga Dasar Aktual | Waktu Masak / Batch | Kapasitas / Batch | Kebutuhan Bahan Utama / Porsi |
| :---: | :--- | :--- | ---: | ---: | ---: | :---: | :---: | :--- |
| `MN-072` | **Nasi Goreng Kambing/Sapi Rempah** | Utama Cepat | Rp 22.000 | +Rp 7.200 | **Rp 29.200** | 12 mnt | 10 porsi | Sapi 80g, Beras 200g, Sayur 40g, Bumbu 25g, Minyak 20ml |
| `MN-073` | **Ayam Bakar Madu Nusantara** | Utama Reguler | Rp 20.000 | +Rp 7.200 | **Rp 27.200** | 22 mnt | 12 porsi | Ayam 150g, Beras 180g, Sayur 50g, Bumbu 30g, Minyak 15ml |
| `MN-074` | **Beef Blackpepper Rice Bowl** | Utama Cepat | Rp 25.000 | +Rp 7.200 | **Rp 32.200** | 10 mnt | 12 porsi | Sapi 110g, Beras 180g, Sayur 60g, Bumbu 25g, Minyak 20ml |
| `MN-075` | **Dori Crispy Sambal Matah** | Utama Cepat | Rp 21.000 | +Rp 7.200 | **Rp 28.200** | 11 mnt | 15 porsi | Seafood 130g, Beras 170g, Sayur 40g, Bumbu 20g, Minyak 35ml |
| `MN-076` | **Rawon Sapi Khas Surabaya** | Utama Lambat | Rp 28.000 | +Rp 7.200 | **Rp 35.200** | 38 mnt | 15 porsi | Sapi 140g, Beras 180g, Sayur 50g, Bumbu 45g, Minyak 20ml |
| `MN-077` | **Mie Goreng Seafood Spesial** | Utama Cepat | Rp 19.000 | +Rp 7.200 | **Rp 26.200** | 9 mnt | 15 porsi | Seafood 90g, Beras/Mi 180g, Sayur 70g, Bumbu 20g, Minyak 25ml |
| `MN-078` | **Soto Betawi Ayam & Daging Krim** | Utama Reguler | Rp 24.000 | +Rp 7.200 | **Rp 31.200** | 25 mnt | 12 porsi | Sapi 70g, Ayam 70g, Beras 170g, Sayur 40g, Bumbu 35g, Krim 60ml |
| `MN-079` | **Chicken Katsu Curry Express** | Utama Cepat | Rp 18.000 | +Rp 7.200 | **Rp 25.200** | 10 mnt | 15 porsi | Ayam 130g, Beras 180g, Sayur 45g, Bumbu 25g, Minyak 30ml |
| `MN-080` | **Iga Bakar Konro Premium** | Utama Lambat | Rp 36.000 | +Rp 7.200 | **Rp 43.200** | 45 mnt | 8 porsi | Sapi 220g, Beras 180g, Sayur 40g, Bumbu 50g, Minyak 25ml |
| `MN-081` | **Capcay Kuah Seafood Segar** | Pendamping Sehat | Rp 15.000 | +Rp 7.200 | **Rp 22.200** | 8 mnt | 20 porsi | Seafood 60g, Ayam 40g, Sayur 160g, Bumbu 20g, Minyak 15ml |
| `MN-082` | **Pasta Creamy Chicken Mushroom** | Utama Cepat | Rp 23.000 | +Rp 7.200 | **Rp 30.200** | 12 mnt | 12 porsi | Ayam 110g, Beras/Pasta 170g, Sayur 50g, Bumbu 20g, Krim 70ml |
| `MN-083` | **Nasi Liwet Ayam Suwir Komplit** | Utama Ekonomis | Rp 16.000 | +Rp 7.200 | **Rp 23.200** | 28 mnt | 20 porsi | Ayam 100g, Beras 200g, Sayur 60g, Bumbu 35g, Krim/Santan 40ml |

---

## 4. Arsitektur Logika & Resolusi Konflik Aturan

### 4.1. Empat Aturan Keputusan yang Dapat Saling Bertentangan & Urutan Prioritas Eksplisit
Sistem menerapkan **Urutan Prioritas Eksplisit (1 = Tertinggi s.d. 4 = Terendah)** ketika terjadi benturan antara target waktu, stok bahan baku, perubahan mendadak, dan anggaran:

1. **PRIORITAS 1 — Aturan Tenggat Waktu Ketat & Optimasi Kecepatan Layanan (`B mod 3 = 1` & `C mod 3 = 2`):**
   - Tenggat waktu efektif dihitung otomatis: $\text{Tenggat Efektif} = \text{Batas Waktu Normal} \times 0.75$ (dipotong 25% karena aturan *Tenggat Lebih Pendek*).
   - Menu dengan waktu penyelesaian per porsi paling singkat diberi skor kecepatan tertinggi. Menu *slow-cooked* (seperti `MN-076` Rawon 38 mnt atau `MN-080` Iga Bakar 45 mnt) akan ditolak atau dipangkas porsinya jika menyebabkan total durasi layanan dapur melewati Tenggat Efektif.
2. **PRIORITAS 2 — Aturan Ketersediaan Stok Bahan Baku & Penanganan Perubahan Mendadak (`A mod 3 = 2`):**
   - Akumulasi pemakaian 7 bahan baku tidak boleh melebihi stok gudang yang diinput pengguna.
   - Sesuai variasi `A mod 3 = 2`, terdapat **1 pemesanan/pekerjaan menu yang mengalami perubahan mendadak** (dibatalkan mendadak atau dijadwalkan ulang ke gelombang ke-2). Sistem otomatis membebaskan bahan baku dari pesanan yang dibatalkan/dijadwal ulang dan mengalokasikannya ke menu pengganti yang siap saji.
3. **PRIORITAS 3 — Aturan Batas Anggaran Operasional (Konflik Kecepatan vs Biaya):**
   - Total biaya seluruh porsi ($\sum \text{Porsi}_i \times \text{Harga Dasar}_i$) tidak boleh melebihi **Batas Anggaran** pengguna.
   - *Titik Konflik Nyata:* Menu yang sangat cepat disajikan (`MN-074` Beef Bowl 10 mnt @ Rp 32.200) membutuhkan biaya lebih mahal dibanding menu ekonomis namun lambat (`MN-083` Nasi Liwet 28 mnt @ Rp 23.200).
4. **PRIORITAS 4 — Aturan Kuota Porsi Pengunjung & Variasi Menu:**
   - Total porsi yang berhasil diproduksi harus memenuhi $\ge 100\%$ jumlah pengunjung dengan pembagian porsi yang proporsional di antara menu aktif.

### 4.2. Formula Skor Keputusan (`D mod 2 = 0`)
Setiap menu yang dievaluasi memperoleh **Skor Keputusan (0–100)** dengan komposisi bobot yang mencerminkan prioritas NIM:
$$\text{Skor Keputusan} = (0.40 \times \text{Skor Kecepatan Waktu}) + (0.25 \times \text{Skor Ketersediaan Bahan}) + (0.20 \times \text{Skor Efisiensi Biaya}) + (0.15 \times \text{Skor Kapasitas Batch})$$
Seluruh daftar menu pada tabel hasil akan diurutkan secara *descending* berdasarkan **Skor Keputusan** ini.

### 4.3. Evaluasi Solusi Utama & Minimal 2 Alternatif Solusi
Ketika **Solusi Utama (Rencana Awal Pengguna)** mengalami kegagalan (defisit bahan baku, melampaui tenggat pendek, terkena pembatalan mendadak, atau melampaui anggaran), sistem secara algoritmik menghasilkan dan membandingkan **3 skema solusi**:
- **Solusi Utama (Rencana Input Pengguna):** Menampilkan rincian porsi yang diminta, daftar item/bahan yang **tidak dapat dipenuhi** (beserta jumlah defisit gram/ml/rupiah/menit), dan alasan mengapa solusi utama gagal.
- **Alternatif Solusi 1 — *Fast-Track Time & Sudden-Change Recovery* (Prioritas Kecepatan Waktu & Substitusi Bahan):**
  - Menghentikan/menjadwalkan ulang menu yang terkena *Perubahan Mendadak* (`A mod 3 = 2`) dan menu yang memakan waktu $> 20$ menit.
  - Mengalihkan porsi secara otomatis ke 3–4 menu tercepat (`MN-077`, `MN-079`, `MN-075`, `MN-081`) yang bahan bakunya masih tersedia di gudang sehingga **Tenggat Lebih Pendek (`C mod 3 = 2`) 100% terpenuhi**.
- **Alternatif Solusi 2 — *Budget-Balanced & Full Visitor Coverage* (Optimasi Kecukupan Porsi dalam Batas Anggaran):**
  - Mengombinasikan menu cepat-ekonomis (`MN-079` Chicken Katsu, `MN-077` Mie Seafood, `MN-081` Capcay) dengan penjadwalan paruh-batch (*staggered cooking*) agar **100% jumlah pengunjung terlayani tanpa melewati batas anggaran**, disertai estimasi penyesuaian waktu layanan.

---

## 5. Tiga Skenario Pengujian Wajib (Tersedia Tombol Uji Cepat & Bukti Uji)

1. **Skenario 1 — Keadaan Normal (Optimal & Terkendali):**
   - **Input:** 80 Pengunjung, Anggaran Rp 2.800.000, Waktu Normal 90 menit (Tenggat Efektif 67,5 menit), Stok bahan baku melimpah, 1 pekerjaan menu dijadwalkan ulang ke gelombang ke-2 tanpa defisit bahan.
   - **Hasil:** Seluruh target porsi terpenuhi dalam tenggat efektif, anggaran surplus, dan alasan urutan keputusan dijelaskan.
2. **Skenario 2 — Keadaan Konflik / Keterbatasan (Stok Defisit + Konflik Waktu vs Anggaran + Pembatalan Mendadak):**
   - **Input:** 140 Pengunjung, Anggaran Ketat Rp 3.600.000, Waktu Normal 60 menit (Tenggat Efektif hanya 45 menit), Stok Daging Sapi terbatas (hanya 3.000g), serta terjadi **pembatalan mendadak** pada pesanan `MN-076` (Rawon Sapi).
   - **Hasil:** Solusi utama gagal memenuhi porsi Sapi & melanggar tenggat 45 menit. Sistem menampilkan daftar item & bahan yang tak dapat dipenuhi, menjelaskan konflik antara Prioritas 1 (Waktu), Prioritas 2 (Bahan/Perubahan Mendadak), dan Prioritas 3 (Anggaran), lalu menyajikan perbandingan lengkap **Alternatif 1** dan **Alternatif 2**.
3. **Skenario 3 — Keadaan Input Tidak Valid (Validasi Batas & Rekomendasi Perbaikan):**
   - **Input:** Jumlah pengunjung bernilai `-25` (atau `0`), batas anggaran `Rp 10.000` (di bawah harga dasar minimum 1 porsi Rp 22.200), dan stok bahan bernilai negatif (`-500 gram`).
   - **Hasil:** Sistem menghentikan kalkulasi, menampilkan kotak peringatan **Penyebab Spesifik Input Tidak Valid** per field, serta memberikan **Rekomendasi Perbaikan Langkah demi Langkah** untuk menormalkan input.

---

## 6. Pemetaan Kompetensi Wajib (Modul 1 s.d. Modul 17)

| Modul | Kompetensi Wajib | Implementasi Spesifik pada Proyek |
| :---: | :--- | :--- |
| **M1–M3** | Struktur HTML, heading/paragraf, format teks & karakter khusus | Dokumen HTML5 valid pada seluruh halaman; `<h1>`–`<h4>`, `<p>`, `<strong>`, `<em>`, `<mark>`, `<code>`, `<sub>`, `<sup>`, `<blockquote>`; karakter khusus `&copy;`, `&bull;`, `&rarr;`, `&ge;`, `&le;`, `&times;`, `&plusmn;`. |
| **M4** | $\ge 5$ gambar, audio, dan video | 6 ilustrasi visual SVG/PNG lokal di `assets/images/`, 1 file audio WAV lokal (`assets/audio/kitchen-briefing.wav`), 1 file video MP4/WebM lokal (`assets/video/simulasi-dapur.mp4`) pada `multimedia.html`. |
| **M5** | Tautan internal, eksternal, anchor, `mailto` | Navigasi sidebar antar 7 halaman (internal), link referensi Bapanas/Kemenkes/UNPAM (eksternal), navigasi cepat `#variasi-nim`, `#prioritas-aturan`, `#matriks-alternatif` (anchor), dan `mailto:241011402572@mahasiswa.unpam.ac.id`. |
| **M6** | `ol` / `ul` / `dl` | `<ol>` untuk urutan prioritas aturan 1–4, `<ul>` untuk rincian bahan & fitur, `<dl><dt><dd>` untuk kamus istilah manajemen dapur & simulasi di halaman Profil/Katalog. |
| **M7** | Tabel $\ge 10$ baris, `th`/`td`, `colspan`/`rowspan` | Tabel Katalog 12 baris menu restoran + baris header/footer rekapitulasi menggunakan `<thead>`, `<tbody>`, `<tfoot>`, `<th>`, `<td>`, `colspan`, dan `rowspan`. |
| **M8** | Form: `text`, `radio`, `checkbox`, `select`, `textarea`, `submit`/`reset` | Halaman `simulasi.html` memuat input `text` (nama skenario, jumlah pengunjung, anggaran, stok), `radio` (mode penanganan perubahan mendadak), `checkbox` (daftar menu dipilih), `select` (preset skenario & gelombang layanan), `textarea` (catatan manajer dapur), tombol `submit` dan `reset`. |
| **M9** | Halaman demonstrasi `frameset`/`frame` terpisah (legacy) | File `frameset-demo.html` menggunakan `<frameset rows="95,*" cols="*">` dan `<frameset cols="260,*">` yang memuat `frame-header.html`, `frame-sidebar.html` (kiri), dan `frame-content.html`. |
| **M10** | `iframe` | Sematan `<iframe>` pada `multimedia.html` dan `profil.html` yang menampilkan widget ringkasan parameter NIM & pratinjau katalog (`frame-content.html`). |
| **M11–M12** | CSS eksternal, `class`/`id`, pseudo-class, font, margin, border/background | File `css/style.css` dengan selector `.class` dan `#id`, pseudo-class `:hover`, `:focus`, `:nth-child(even)`, `:checked`, `:not()`, tipografi sistem terstruktur, margin/padding, border, dan background. |
| **M13** | Layout `DIV` header / sidebar / konten / footer | Seluruh halaman utama menerapkan `<div id="app-wrapper">`, `<div id="header">`, `<div id="sidebar-left">` (**Sidebar Kiri** sesuai `E mod 2 = 0`), `<div id="main-content">`, dan `<div id="footer">`. |
| **M14–M15** | JavaScript eksternal, variabel, tipe data, operator | File `js/dataset.js`, `js/engine.js`, dan `js/app.js` menggunakan `const`/`let`, tipe data `Number`, `String`, `Boolean`, `Object`, `Array`, serta operator aritmatika, perbandingan, logika (`&&`, `||`, `!`), dan modulo (`%`). |
| **M16** | `if/else`, `switch`, `loop` | Validasi input & evaluasi aturan dengan `if/else if/else`, penentuan skema perubahan mendadak & preset dengan `switch-case`, serta iterasi kalkulasi bahan & menu dengan `for`, `for...of`, dan `while`. |
| **M17** | $\ge 3$ `function` dan `array` | Lebih dari 8 fungsi modular (`hitungVariasiNIM()`, `validasiInputSimulasi()`, `hitungKebutuhanBahan()`, `evaluasiAturanDanKonflik()`, `bangunAlternatifSolusi()`, `urutkanSkorKeputusan()`, `renderTabelKatalog()`, `terapkanPresetUji()`) yang memproses array dataset 12 menu & 7 bahan baku. |

---

## 7. Struktur Direktori & Rencana Halaman

```text
proyek-akhir-web1-241011402572/
├── PRD.md                      # Dokumen PRD & Rencana Implementasi ini
├── README.md                   # Dokumentasi proyek, rumus NIM, panduan uji & presentasi
├── soal-undian-07.jpg          # Salinan lembar soal asli (Undian 07)
├── index.html                  # [Halaman 1] Beranda (Dashboard Ringkasan & Quick Simulator)
├── profil.html                 # [Halaman 2] Profil & Tentang Proyek (Hitungan 5 Digit NIM & Aturan)
├── katalog.html                # [Halaman 3] Data / Katalog Menu & Bahan Baku (Tabel >=10 baris + Filter Array)
├── multimedia.html             # [Halaman 4] Multimedia (>=5 Gambar, Audio, Video Lokal, & Iframe M10)
├── simulasi.html               # [Halaman 5] Form Simulasi Keputusan (Form Lengkap M8 + 3 Preset Uji + Reset)
├── evaluasi.html               # [Halaman 6] Hasil & Evaluasi (Item Gagal, Alasan, 2 Alternatif, 3 Bukti Uji)
├── frameset-demo.html          # [Halaman 7 - Legacy M9] Demonstrasi Frameset Utama
├── frame-header.html           # Sub-frame atas untuk M9
├── frame-sidebar.html          # Sub-frame navigasi kiri untuk M9
├── frame-content.html          # Sub-frame isi ringkasan untuk M9 & Iframe M10
├── css/
│   └── style.css               # Stylesheet eksternal (M11-12, Layout DIV Sidebar Kiri M13)
├── js/
│   ├── dataset.js              # Dataset 12 menu restoran (ID MN-072..MN-083, Harga +7200) & 7 bahan baku
│   ├── engine.js               # Mesin logika simulasi, evaluasi konflik, skor keputusan & 2 alternatif
│   └── app.js                  # Pengendali DOM antar-halaman, form handler, filter katalog, & preset uji
├── assets/
│   ├── images/                 # >= 6 gambar lokal (ilustrasi hidangan, diagram alur dapur, infografis)
│   ├── audio/                  # File audio briefing operasional dapur (.wav)
│   └── video/                  # File video simulasi dapur restoran (.mp4)
└── bukti-uji/                  # 3 Bukti Skenario Pengujian (tangkapan layar .png & laporan uji)
    ├── bukti-1-skenario-normal.png
    ├── bukti-2-skenario-konflik.png
    └── bukti-3-skenario-input-tidak-valid.png
```

---

## 8. Tahapan Eksekusi (Roadmap Pengerjaan)

1. **Tahap 1 — Persiapan Folder & PRD (Selesai):**
   - Membuat direktori proyek `proyek-akhir-web1-241011402572`, menyalin gambar soal, dan menyusun PRD lengkap.
2. **Tahap 2 — Pembuatan Aset Lokal & Dataset Berbasis Seed NIM `72`:**
   - Membangun `js/dataset.js` (12 menu `MN-072` s.d. `MN-083` dengan harga dasar `+ Rp 7.200` dan matriks resep 7 bahan baku).
   - Membuat aset lokal gambar ($\ge 6$ file), audio lokal (`.wav`), dan video lokal (`.mp4`) di dalam folder `assets/`.
3. **Tahap 3 — Implementasi Mesin Simulasi & Resolusi Konflik (`js/engine.js`):**
   - Mengimplementasikan fungsi perhitungan modulo NIM, validasi input, simulasi perubahan mendadak (`A mod 3 = 2`), optimasi waktu (`B mod 3 = 1`), potongan tenggat waktu 25% (`C mod 3 = 2`), pengurutan skor keputusan (`D mod 2 = 0`), deteksi item yang tidak terpenuhi, serta pembangkitan **Alternatif Solusi 1** dan **Alternatif Solusi 2**.
4. **Tahap 4 — Pembuatan Stylesheet (`css/style.css`) & 7 Halaman HTML:**
   - Membangun layout `<div>` dengan **Sidebar Kiri (`E mod 2 = 0`)**.
   - Menyelesaikan `index.html`, `profil.html`, `katalog.html`, `multimedia.html`, `simulasi.html`, `evaluasi.html`, serta rangkaian `frameset-demo.html`.
5. **Tahap 5 — Pengujian 3 Skenario, Pengambilan Bukti Uji, & Pemaketan ZIP:**
   - Menguji ketahanan logika saat salah satu input diubah secara dinamis (simulasi uji dosen saat presentasi).
   - Mengambil 3 bukti pengujian resmi di `bukti-uji/`, menulis `README.md`, dan mengemas arsip `241011402572_Hadi_Sulaiman_Soal07.zip`.
