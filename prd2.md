# PRODUCT REQUIREMENTS DOCUMENT (PRD v2.0)
## RestoDecide 72 — Restaurant Decision & Kitchen Inventory Simulator
### Optimized for Google Stitch UI Generation & Design Prototyping
**Institusi:** Universitas Pamulang (UNPAM) — Fakultas Ilmu Komputer — S-1 Teknik Informatika  
**Mata Kuliah:** Pemrograman Web 1 (Tugas Akhir Semester)  
**Kode Soal:** Soal Undian 07 (*Website Simulasi Keputusan untuk Bidang Restoran*)  
**Mahasiswa:** Hadi Sulaiman | **NIM:** `241011402572` | **Kelas:** 05TPLM003  
**Seed Dataset:** 72 (Harga Dasar $+Rp\ 7.200$, ID Awal `MN-072`)  

---

## 1. Executive Summary & Tujuan Dokumen

Dokumen ini adalah **PRD (Product Requirements Document) Generasi ke-2** yang dirancang secara khusus agar dapat langsung diumpankan (*prompt ingestion*) ke platform AI UI prototyping seperti **Google Stitch**, **v0.dev**, **Galileo AI**, atau **Figma AI**. 

Dokumen ini memuat:
1. **Aturan Bisnis & Formulasi Matematis Akademik**: Penjabaran 5 aturan modulo NIM `241011402572` ($A, B, C, D, E$) dan formula kalkulasi keputusan operasional restoran.
2. **Spesifikasi Token Desain & UI Architecture**: Palet warna semantik berstandar WCAG AA, tipografi modern (*IBM Plex Sans*, *Plus Jakarta Sans*, *IBM Plex Mono*), rasio kontras, elevasi, dan radius sheet.
3. **Arsitektur Komponen Taktil 21st.dev / Awwwards**: Komponen *Bento Simulator Cockpit*, *Segmented Preset Tabs*, *Dual-Range Sliders*, *Dish Stepper Cards*, *KDS Live Telemetry HUD*, *7-Commodity Stock Matrix*, *1-Click Smart Healing*, *Glassmorphic Recipe Dialog*, dan *Toast Notifications*.
4. **Hierarki Komponen 7 Halaman Web Nyata**: Detail tata letak per layar beserta state visual (Optimal, Konflik, Defisit, Input Tidak Valid).
5. **Google Stitch Ready-to-Use Prompt Pack**: Blok instruksi komprehensif yang siap di-copy-paste langsung ke Google Stitch.

---

## 2. Parameter Mahasiswa & Penjabaran Aturan NIM (`241011402572`)

Berdasarkan lembar instruksi **Soal Undian 07**, digunakan **5 digit terakhir NIM** (`02572`) yang dihitung dari kanan ke kiri sebagai parameter $A, B, C, D, E$, serta **2 digit terakhir NIM** (`72`) sebagai seed penyesuaian dataset:

| Simbol | Posisi Digit | Digit | Rumus Modulo | Nilai | Definisi Aturan Akademik | Implementasi pada UI & Logika Sistem |
| :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **A** | Ke-1 (paling kanan) | **2** | $2 \bmod 3$ | **2** | **Perubahan Mendadak** (1 pesanan dibatalkan / dijadwal ulang) | Menu slow-cook `MN-076 Rawon Sirloin` terdampak gangguan mendadak: radio toggle `Cancel` membebaskan bahan & slot waktu; radio `Reschedule` menunda batch ke gelombang berikutnya. |
| **B** | Ke-2 dari kanan | **7** | $7 \bmod 3$ | **1** | **Optimalkan Waktu** (Penjelasan alasan urutan keputusan) | Algoritma memberikan bobot tertinggi (0.40) pada kecepatan layanan; kolom tabel menampilkan narasi alasan efisiensi waktu dapur paralel. |
| **C** | Ke-3 dari kanan | **5** | $5 \bmod 3$ | **2** | **Tenggat Lebih Pendek** (Waktu normal dipotong 25%) | $\text{Tenggat Efektif} = \text{Waktu Normal} \times 0.75$. Jika waktu paralel dapur $> \text{Tenggat Efektif}$, sistem memicu status benturan waktu (*Overdue*). |
| **D** | Ke-4 dari kanan | **2** | $2 \bmod 2$ | **0** | **Urutkan Skor Keputusan** | Seluruh tabel menu dan kartu evaluasi diurutkan secara **Descending** berdasarkan Skor Keputusan (0 s.d. 100). |
| **E** | Ke-5 dari kanan | **0** | $0 \bmod 2$ | **0** | **Sidebar Kiri** | Struktur tata letak menggunakan navigasi vertikal di **Sisi Kiri** (`#sidebar-left`) dan lembar konten di sisi kanan (`#main-content`). |
| **Seed** | 2 Digit Terakhir | **72** | $72 \times 100$ | **+Rp 7.200** | Penambahan Harga Dasar & ID Awal `MN-072` | 12 menu restoran dimulai dari kode `MN-072` s.d. `MN-083`, dan tiap menu memiliki $\text{Harga Dasar} = \text{Harga Referensi} + \text{Rp } 7.200$. |

---

## 3. Design System & Token Visual (Optimized for Google Stitch)

### 3.1. Color Tokens (Light & Dark Theme)

```json
{
  "theme": {
    "light": {
      "ground": "#F7F5F0",
      "surface": "#FFFFFF",
      "raised": "#F1EDE5",
      "active": "#E7E1D6",
      "border": "#E6E1D6",
      "rule": "#EFEBE2",
      "text": "#17181C",
      "muted": "#57534D",
      "faint": "#757068",
      "accent": "#C25E2E",
      "accent_hover": "#AA4E22",
      "accent_soft": "#FAEEE7",
      "positive": "#1B734E",
      "positive_soft": "#EAF5EE",
      "positive_ink": "#114C33",
      "negative": "#C22934",
      "negative_soft": "#FDEBEE",
      "negative_ink": "#7A151C",
      "warning": "#9A5600",
      "warning_soft": "#FEF4E2",
      "warning_ink": "#6D3D00"
    },
    "dark": {
      "ground": "#101114",
      "surface": "#181A1F",
      "raised": "#21242B",
      "active": "#2B2F38",
      "border": "#292D36",
      "rule": "#21252D",
      "text": "#F4F3EF",
      "muted": "#A4A199",
      "faint": "#7A7770",
      "accent": "#E07A3C",
      "accent_hover": "#F08B4E",
      "accent_soft": "#2C1A12",
      "positive": "#34A872",
      "positive_soft": "#122B1F",
      "positive_ink": "#34A872",
      "negative": "#E6515C",
      "negative_soft": "#341418",
      "negative_ink": "#F2828B",
      "warning": "#E09B2D",
      "warning_soft": "#30200A",
      "warning_ink": "#F0B454"
    }
  }
}
```

### 3.2. Typography System
- **Display Font (Headings, Metrics, Hero):** `"Plus Jakarta Sans", sans-serif`
  - Weights: `600 (SemiBold)`, `700 (Bold)`, `800 (ExtraBold)`
  - Letter-spacing: `-0.02em`
- **Body Font (General Content, Form Labels, Table Text):** `"IBM Plex Sans", sans-serif`
  - Weights: `400 (Regular)`, `500 (Medium)`, `600 (SemiBold)`
  - Line-height: `1.55`
- **Monospace Font (Menu ID, Currency, Telemetry Readouts, Timers):** `"IBM Plex Mono", monospace`
  - Weights: `500 (Medium)`, `600 (SemiBold)`, `700 (Bold)`
  - Tabular Numbers: `font-variant-numeric: tabular-nums`

### 3.3. Elevation & Radius Scale
- `radius-sheet`: `16px` (Main content canvas, large bento cards)
- `radius-card`: `10px` (Control groups, dish cards, modal dialogs)
- `radius-control`: `7px` (Inputs, buttons, dropdown selects)
- `radius-pill`: `999px` (Segmented tabs, badges, gauge tracks)
- `shadow-sm`: `0 2px 8px rgba(0, 0, 0, 0.05)`
- `shadow-md`: `0 8px 24px rgba(0, 0, 0, 0.12)`
- `shadow-modal`: `0 20px 40px rgba(0, 0, 0, 0.32)`

---

## 4. Dataset Komoditas Dapur & 12 Entri Menu Restoran

### 4.1. 7 Komoditas Stok Bahan Baku Utama (`BAHAN_BAKU`)
1. `B01` — **Daging Sapi Sirloin** (Satuan: gram | Normal: 9.000g | Konflik: 2.000g)
2. `B02` — **Dada Ayam Fillet** (Satuan: gram | Normal: 12.000g | Konflik: 4.000g)
3. `B03` — **Ikan Dori & Udang Seafood** (Satuan: gram | Normal: 9.500g | Konflik: 2.500g)
4. `B04` — **Beras Premium & Mi/Pasta** (Satuan: gram | Normal: 28.000g | Konflik: 10.000g)
5. `B05` — **Sayuran Segar Organik** (Satuan: gram | Normal: 14.000g | Konflik: 5.000g)
6. `B06` — **Bumbu Rempah & Saus Inti** (Satuan: gram | Normal: 6.000g | Konflik: 3.000g)
7. `B07` — **Minyak Masak & Krim** (Satuan: ml | Normal: 7.000ml | Konflik: 3.500ml)

### 4.2. Katalog 12 Menu Restoran (Seed ID `MN-072` s.d. `MN-083`, Seed $+Rp\ 7.200$)
Setiap menu memiliki foto asli pada folder `assets/images/`:
- `MN-072`: Nasi Goreng Sapi Rempah | Utama Cepat | Rp 29.200 | 12 mnt | 10 porsi
- `MN-073`: Ayam Bakar Madu Pedas | Utama Reguler | Rp 32.200 | 14 mnt | 12 porsi (`menu-ayam-bakar.jpg`)
- `MN-074`: Beef Blackpepper Rice Bowl | Utama Cepat | Rp 35.200 | 12 mnt | 12 porsi (`menu-beef-bowl.jpg`)
- `MN-075`: Dori Crispy Sambal Matah | Utama Cepat | Rp 28.200 | 11 mnt | 15 porsi (`menu-dori-matah.jpg`)
- `MN-076`: Rawon Sapi Sirloin Surabaya | Utama Lambat | Rp 45.200 | 35 mnt | 15 porsi (`menu-rawon-sapi.jpg`) *(Terdampak Gangguan A mod 3 = 2)*
- `MN-077`: Mie Goreng Seafood Spesial | Utama Cepat | Rp 26.200 | 9 mnt | 15 porsi (`menu-mie-seafood.jpg`)
- `MN-078`: Soto Betawi Daging Krim | Utama Reguler | Rp 31.200 | 25 mnt | 12 porsi
- `MN-079`: Chicken Katsu Curry Express | Utama Cepat | Rp 25.200 | 10 mnt | 15 porsi (`menu-chicken-katsu.jpg`)
- `MN-080`: Iga Bakar Konro Premium | Utama Lambat | Rp 43.200 | 45 mnt | 8 porsi
- `MN-081`: Capcay Seafood Kuah Kental | Pendamping Sehat | Rp 22.200 | 8 mnt | 20 porsi
- `MN-082`: Pasta Creamy Chicken | Utama Cepat | Rp 30.200 | 12 mnt | 12 porsi
- `MN-083`: Nasi Liwet Ayam Suwir | Utama Ekonomis | Rp 23.200 | 28 mnt | 20 porsi

---

## 5. Arsitektur Komponen Interaktif (Awwwards / 21st.dev Standard)

### 5.1. Bento Simulator Cockpit (`#cockpit-simulasi-langsung`)
Struktur grid responsif 2 kolom (`1.15fr 0.95fr` di desktop, `1fr` di mobile):

#### A. Control Deck (Kolom Kiri)
1. **Segmented Preset Controller (Pill Tabs)**:
   - `[✨ Skenario 1 (Optimal)]` | `[⚠️ Skenario 2 (Konflik)]` | `[⚡ Gangguan (A mod 3 = 2)]` | `[🛠️ Eksplorasi Bebas]`
   - Animasi slide aktif berlatar surface dengan subtle shadow.
2. **Dual-Range Interactive Sliders**:
   - Slider 1: *Target Pengunjung* (`min: 20`, `max: 250`, `step: 5`). Value badge: `[80 Orang]`.
   - Slider 2: *Batas Anggaran* (`min: 1.5M`, `max: 6.0M`, `step: 50k`). Value badge: `[Rp 2.800.000]`.
   - Slider 3: *Waktu Masak Normal* (`min: 30`, `max: 120`, `step: 5`). Value badge: `[95 mnt (Tenggat: 71.3 mnt)]`.
3. **Radio Controller Gangguan Mendadak ($A \bmod 3 = 2$)**:
   - Radio 1: `Pembatalan Pesanan (Cancel MN-076 Rawon)`
   - Radio 2: `Jadwal Ulang (Reschedule ke Batch Berikutnya)`
4. **Dish Stepper Matrix**:
   - 4 Kartu Hidangan Utama (`MN-073`, `MN-076`, `MN-074`, `MN-075`) lengkap dengan thumbnail 60x60px cover.
   - Stepper: tombol `[-]`, badge porsi numerik, tombol `[+]`, serta tautan teks `Resep`.

#### B. Live Telemetry HUD / KDS (Kolom Kanan)
1. **Pulsing Status Banner**:
   - State Optimal: Border hijau, latar `--positive-soft`, dot berdenyut hijau `STATUS: KEPUTUSAN OPTIMAL (Semua Aturan Aman)`.
   - State Konflik: Border merah, latar `--negative-soft`, dot berdenyut merah `STATUS: TERDETEKSI 3 KONFLIK OPERASIONAL`.
2. **Dual Progress Gauges**:
   - *Meter Waktu Paralel Dapur vs Tenggat*: Nilai e.g. `66 mnt / 45 mnt (100%) ⚠️ Overdue`. Bar menyala merah saat melebihi tenggat efektif.
   - *Meter Realisasi Anggaran*: Nilai e.g. `Rp 3.086.000 / Rp 3.450.000 (89%)`.
3. **Matriks Kapasitas 7 Komoditas Gudang**:
   - 7 bar horizontal mini dengan nama bahan, persentase terpakai, dan teks defisit (`DEFISIT -2400 g` berwarna merah menyala).
4. **Smart 1-Click Mitigation Card**:
   - Muncul otomatis hanya saat state konflik.
   - Tombol: `[⚡ Terapkan Alternatif 1: Substitusi Ayam & Dori (Optimal)]`.
   - Aksi: Mengalihkan porsi daging sapi ke ayam/ikan, menurunkan durasi dapur ke stasiun cepat, memicu toast notifikasi, dan membalikkan HUD seketika ke status hijau optimal.

### 5.2. Glassmorphic Recipe Modal Dialog (`#modal-resep-dialog`)
- Tampil dengan animasi `scale(0.95) -> scale(1)` dan backdrop blur 4px.
- Menampilkan foto hidangan asli, badge kategori, nama hidangan, deskripsi kuliner profesional, harga dengan Seed NIM, stasiun dapur (*Wok/Grill/Stew*), waktu & kapasitas batch, serta tabel takaran 7 komoditas per porsi (gram/ml).
- Dismiss via tombol `[✕]`, klik area luar, atau tombol keyboard `Esc`.

### 5.3. Toast Notification Engine (`#toast-container`)
- Wadah fixed di kanan atas layar (`z-index: 1100`).
- Animasi slide-in dari kanan, durasi tampil 3.2 detik, dan auto-fade out.
- Tipe notifikasi: `toast-success`, `toast-warning`, `toast-info`.

---

## 6. Struktur Halaman & Sitemap (7 Halaman Wajib)

1. **Beranda (`index.html`)**:
   - Hero banner dapur restoran komersial dengan CTA ganda.
   - Bento Simulator Cockpit interaktif dengan live telemetry.
   - 3 Langkah alur evaluasi keputusan operasional.
   - Galeri showcase visual menu dengan modal resep.
   - Live telemetry pemakaian 7 bahan baku via SVG bar chart.
2. **Profil & Aturan NIM (`profil.html`)**:
   - Kartu identitas mahasiswa Hadi Sulaiman (`241011402572`, 05TPLM003, UNPAM).
   - Tabel rumus dan dekomposisi 5 digit variasi NIM ($A, B, C, D, E$) dan Seed NIM `72`.
3. **Data / Katalog Menu (`katalog.html`)**:
   - Filter bar pencarian instan (debounced), filter kategori pill, dan pengurutan (skor, waktu, harga, ID).
   - 6 Kartu visual hidangan dengan tombol `[Lihat Resep & Komposisi]`.
   - Tabel katalog 12 entri menu (memenuhi syarat M7 tabel $\ge 10$ baris).
4. **Multimedia Lokal (`multimedia.html`)**:
   - Pemutar HTML5 Video lokal dengan custom poster dapur restoran.
   - Pemutar HTML5 Audio lokal dengan playlist instrumen kuliner.
   - Galeri 6 foto masakan asli resolusi tinggi.
5. **Form Simulasi Operasional (`simulasi.html`)**:
   - Formulir lengkap modul M8 (Text, Number, Radio, Checkbox, Select, Textarea, Submit, Reset).
   - Reaktivitas instan: Ringkasan hasil mengkalkulasi ulang secara live saat angka diubah tanpa harus submit form.
6. **Hasil & Evaluasi Keputusan (`evaluasi.html`)**:
   - KPI strip ringkasan eksekutif (Status, Waktu vs Tenggat, Biaya vs Anggaran, Porsi Terpenuhi).
   - Tabel analisis komparatif 3 kolom: **Solusi Utama vs Alternatif 1 vs Alternatif 2**.
   - Tabel rincian urutan keputusan menu (D mod 2 = 0) dan tabel item menu bermasalah.
   - Panel Uji Konsistensi Dosen (mengubah input langsung saat presentasi secara reaktif).
7. **Demo Frame Legacy (`frameset-demo.html`)**:
   - Halaman demo HTML tradisional berbasis tag `<frameset>` dan `<frame>` untuk memenuhi kompetensi modul legacy.

---

## 7. Tiga Skenario Pengujian Wajib (Academic Test Cases)

1. **Skenario 1 — Keadaan Normal (Optimal & Layak)**:
   - Target: 80 Pengunjung, Anggaran Rp 2.800.000, Waktu Normal 95 menit (Tenggat Efektif: 71.3 menit).
   - Hasil: Durasi dapur 44 menit $\le$ 71.3 menit, biaya Rp 1.913.000 $\le$ Rp 2.800.000, stok 7 bahan 100% mencukupi.
   - Status: **OPTIMAL (Seluruh 4 Aturan Terpenuhi)**.
2. **Skenario 2 — Keadaan Konflik (Defisit Bahan, Overdue, & 2 Alternatif)**:
   - Target: 135 Pengunjung, Anggaran Rp 3.450.000, Waktu Normal 60 menit (Tenggat Efektif: 45 menit).
   - Benturan: Stok daging sapi defisit -2.400g, durasi paralel 66 menit melampaui tenggat 45 menit (*Overdue*), pesanan Rawon terkena pembatalan mendadak ($A \bmod 3 = 2$).
   - Solusi: Sistem membangkitkan **Alternatif 1** (alihkan ke ayam & dori, waktu turun ke 38 menit) dan **Alternatif 2** (optimasi kuota anggaran).
   - Status: **TERDETEKSI 3 KONFLIK OPERASIONAL**.
3. **Skenario 3 — Uji Input Tidak Valid (Validation Safeguard)**:
   - Target: Pengunjung 0 atau negatif, batas anggaran Rp 10.000 (di bawah harga 1 porsi menu).
   - Hasil: Sistem menolak kalkulasi, menampilkan status banner merah, daftar penyebab pelanggaran, dan rekomendasi langkah perbaikan.
   - Status: **INPUT TIDAK VALID**.

---

## 8. Google Stitch Prompt Pack (Direct Ingestion Block)

Bagian di bawah ini diformat agar pengguna dapat langsung menyalin (*copy-paste*) ke dalam **Google Stitch** atau AI UI generator:

```markdown
### GOOGLE STITCH UI GENERATION PROMPT: RESTODECIDE-72

Generate a high-fidelity, production-grade interactive Web Application UI called "RestoDecide 72" for an Executive Restaurant Kitchen Decision & Inventory Simulator.

1. BRAND & IDENTITY:
- Title: "RestoDecide 72"
- Subtitle: "Simulator Keputusan Dapur & Ledger Inventaris • UNPAM"
- Academic Attribution: Student "Hadi Sulaiman", NIM "241011402572", Class "05TPLM003", Seed "+Rp 7.200".
- Style: Awwwards-winning culinary dashboard combined with 21st.dev tactile component design. OLED dark-slate and warm artisan copper/saffron color scheme.

2. COLOR PALETTE TOKENS:
- Ground: #101114 (Dark OLED Slate) / #F7F5F0 (Warm Cream Light)
- Surface: #181A1F (Elevated Card)
- Raised: #21242B (Input Track & Pill Background)
- Border: #292D36
- Accent: #E07A3C (Artisan Flame Copper)
- Positive (Optimal): #34A872 (Emerald Forest)
- Negative (Conflict/Deficit): #E6515C (Burgundy Crimson)
- Warning (Reschedule): #E09B2D (Spiced Turmeric)

3. LAYOUT & ARCHITECTURE:
- Left Sidebar Navigation (256px width, E mod 2 = 0):
  * Monogram Logo "RD 72" with glowing accent badge.
  * Nav links with SVG icons: Beranda, Profil & Aturan NIM, Data / Katalog Menu, Multimedia Lokal, Form Simulasi, Hasil & Evaluasi, Demo Frame.
  * Student Accreditation Dossier badge pinned at the bottom.
- Top Header: Scope badge "Simulator Operasional Dapur Restoran • Modul M1 s.d. M17", Dark/Light Mode toggle, CTA "Buka Form Simulasi".
- Main Content Sheet (Max-width 1340px, rounded-16px, padding-26px).

4. HERO SECTION:
- High-contrast banner with dark food plating photography overlay.
- Heading: "Optimasi Alokasi Menu, Stok Bahan, dan Tenggat Dapur".
- Description and 3 tactile CTA buttons with frosted backdrop blur.

5. THE BENTO SIMULATOR COCKPIT (CORE HERO COMPONENT):
Split grid layout (1.15fr on left, 0.95fr on right):
- Left Deck (Interactive Controls):
  * Segmented Pill Tab Bar: [✨ Skenario 1 (Optimal)] [⚠️ Skenario 2 (Konflik)] [⚡ Gangguan (A mod 3 = 2)] [🛠️ Eksplorasi Bebas].
  * 3 Custom Range Sliders with active fill track, circular thumb with glow halo, and monospace value bubble:
    - Target Pengunjung (20 - 250 orang)
    - Batas Anggaran (Rp 1.500.000 - Rp 6.000.000)
    - Waktu Masak Normal (30 - 120 menit) with auto-calculated Effective Deadline (-25% as per C mod 3 = 2).
  * Radio switch: Sudden Order Change (A mod 3 = 2) between [Cancel] and [Reschedule].
  * 4 Featured Dish Cards with real food photography thumbnails, dish metadata, [-] stepper [+] portion buttons, and "Resep" trigger link.
- Right Deck (Live KDS Telemetry HUD):
  * Pulsing Operational Status Pill: Emerald Green (Optimal) vs Crimson Red (Conflict Detected).
  * Cooking Duration vs Effective Deadline Progress Bar (fills emerald, turns bright crimson with "⚠️ Overdue" tag when duration > deadline).
  * Budget Realization vs Limit Progress Bar.
  * 7-Commodity Warehouse Stock Matrix: 7 horizontal mini gauge bars (Beef, Chicken, Seafood, Rice, Veggies, Spices, Oil) showing live % capacity and crimson "DEFISIT -Xg" warning tags.
  * Smart 1-Click Mitigation Card: "[⚡ Terapkan Alternatif 1: Substitusi Ayam & Dori]" that auto-heals conflict state into green optimal.

6. OVERLAYS:
- Glassmorphic Recipe Modal Dialog: 580px width, backdrop blur 4px, high-res food photo, ISO macro specs, 7-ingredient grammage table, and close button.
- Toast Notification Banner: Fixed top-right, slides in on preset switch and mitigation events.

7. COMPREHENSIVE SUB-PAGES:
- Menu Catalog: Filter bar, visual food cards, 12-row dataset table with +Rp 7.200 seed pricing.
- Multimedia: Custom HTML5 video player, audio playlist, and 6-dish photo gallery.
- Evaluation Page: KPI strip, 3-column comparative table (Solusi Utama vs Alternatif 1 vs Alternatif 2), decision reasoning column, and Professor Consistency Test panel.
```

---

## 9. Checklist Verifikasi & Quality Gate

- [x] Semua 5 aturan modulo NIM `241011402572` terpetakan secara presisi dan matematis.
- [x] Seed `72` terintegrasi pada ID menu (`MN-072`) dan penambahan harga ($+Rp\ 7.200$).
- [x] Arsitektur interaktif Bento Cockpit memiliki kontrol dua arah (*two-way synchronization*).
- [x] Semua 7 komoditas gudang (`B01` s.d. `B07`) termonitor pada matriks telemetri.
- [x] Sistem menyajikan evaluasi komparatif 3 skema (Solusi Utama, Alternatif 1, Alternatif 2).
- [x] Palet warna memenuhi standar kontras aksesibilitas WCAG AA (rasio $\ge 4.5:1$).
- [x] Beban sentuh (*touch target*) minimal 44x44px untuk kenyamanan perangkat mobile.
- [x] Prompt Pack Google Stitch siap digunakan untuk injeksi langsung ke platform AI UI prototyping.
