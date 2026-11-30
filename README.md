# RestoDecide 72 - Sistem Simulasi Keputusan Dapur Restoran
### Proyek Akhir Pemrograman Web 1 (Soal Undian 07)

---

## 1. Identitas Mahasiswa & Tugas
- **Nama Mahasiswa:** Hadi Sulaiman
- **NIM:** `241011402572`
- **Kelas:** 05TPLM003
- **Jenis Perkuliahan:** Reguler B
- **Program Studi:** Teknik Informatika (S-1)
- **Perguruan Tinggi:** Universitas Pamulang (UNPAM)
- **Mata Kuliah:** Pemrograman Web 1
- **Kode Soal:** Soal Undian 07 (Simulasi Keputusan Bidang Restoran)
- **Nama Sistem:** **RestoDecide 72**

---

## 2. Bedah Variasi NIM (`241011402572`)
Menggunakan **5 digit terakhir NIM dari kanan (A, B, C, D, E)** yaitu `02572` serta **seed 2 digit terakhir NIM** (`72`):

| Simbol | Digit | Rumus Modulo | Hasil | Ketentuan Khusus pada Soal | Implementasi pada Sistem RestoDecide 72 |
| :---: | :---: | :---: | :---: | :--- | :--- |
| **A** | `2` (terakhir) | `2 mod 3` | **2** | Perubahan mendadak | Satu pesanan menu utama (contoh: Rawon Sapi `MN-076` atau Ayam Bakar `MN-073`) dibatalkan mendadak atau dijadwalkan ulang ke gelombang kedua; stok bahan direalokasi otomatis ke menu cepat saji. |
| **B** | `7` | `7 mod 3` | **1** | Optimalkan waktu | Mesin keputusan memprioritaskan menu dengan waktu masak per batch tercepat (9 s.d. 12 menit) dan menyajikan narasi penjelasan alasan urutan keputusan. |
| **C** | `5` | `5 mod 3` | **2** | Tenggat lebih pendek | Batas waktu layanan dapur dipotong 25% dari waktu normal (Tenggat Efektif = `0.75 x Waktu Normal`) sebagai aturan tambahan nyata dalam logika peramban. |
| **D** | `2` | `2 mod 2` | **0** | Urutkan menurut Skor Keputusan | Tabel evaluasi menu dan kartu rekomendasi diurutkan secara menurun (descending) berdasarkan nilai Skor Keputusan (0 s.d. 100). |
| **E** | `0` | `0 mod 2` | **0** | Sidebar kiri | Tata letak layout DIV (Modul 13) menempatkan bilah navigasi utama di sisi kiri layar. |
| **Seed** | `72` | `72 x 100` | **+Rp 7.200** | Seed dataset harga &amp; ID awal | Seluruh 12 entri menu restoran memiliki `Harga Dasar = Harga Referensi + Rp 7.200` dan ID menu dimulai dari `MN-072` s.d. `MN-083`. |

---

## 3. Empat Urutan Prioritas Aturan Eksplisit
Ketika terjadi konflik antara stok bahan, waktu penyiapan dapur, kapasitas kuota, dan anggaran:
1. **Prioritas 1 (Waktu &amp; Tenggat Pendek):** Estimasi durasi dapur tidak boleh melampaui **Tenggat Efektif (75% waktu normal)**; menu cepat saji diberi bobot skor tertinggi (40%).
2. **Prioritas 2 (Ketersediaan Stok 7 Bahan Baku):** Konsumsi bahan (sapi, ayam, seafood, beras, sayur, bumbu, minyak) tidak boleh defisit di gudang, disertai mitigasi pembatalan/reschedule pesanan (variasi `A mod 3 = 2`).
3. **Prioritas 3 (Batas Anggaran Operasional):** Total biaya belanja porsi tidak boleh melebihi anggaran yang dimasukkan pengguna.
4. **Prioritas 4 (Pemenuhan Kuota Pengunjung):** Memaksimalkan pemenuhan target porsi agar 100% pengunjung terlayani.

---

## 4. Dua Alternatif Solusi Pemulihan
Ketika Solusi Utama (rencana awal pengguna) mengalami kegagalan/konflik, sistem membangkitkan dua alternatif solusi:
- **Alternatif Solusi 1 (Fast-Track Waktu &amp; Substitusi Bahan - Prioritas 1 &amp; 2):**
  Menghentikan menu lambat (&gt;20 menit) dan pesanan yang terkena pembatalan mendadak, lalu mengalihkan porsi ke menu cepat saji (`MN-077`, `MN-079`, `MN-075`, `MN-081`) yang stok bahannya melimpah sehingga 100% patuh terhadap tenggat waktu pendek.
- **Alternatif Solusi 2 (Keseimbangan Anggaran &amp; Kuota Pengunjung - Prioritas 3 &amp; 4):**
  Memprioritaskan kombinasi menu berharga dasar terendah (Rp 22.200 s.d. Rp 28.200) dengan pembagian batch bertahap sehingga seluruh target pengunjung terlayani tanpa melampaui pagu anggaran.

---

## 5. Tiga Skenario Pengujian Wajib
1. **Skenario 1 - Keadaan Normal (Optimal):**
   - 80 Pengunjung, Anggaran Rp 2.800.000, Waktu normal 95 menit (tenggat efektif 71.3 menit), stok melimpah.
   - Hasil: 100% porsi terpenuhi (80/80), waktu selesai 34.6 menit, anggaran surplus Rp 674.000, seluruh 4 aturan prioritas terpenuhi, dan urutan Skor Keputusan terbukti.
2. **Skenario 2 - Keadaan Konflik / Keterbatasan (Stok Sapi Kritis &amp; Waktu Terbatas):**
   - 135 Pengunjung, Anggaran Rp 3.450.000, Waktu normal 60 menit (tenggat efektif hanya 45 menit), stok Daging Sapi hanya 2.800g, pesanan Rawon Sapi (`MN-076`) dibatalkan mendadak (`A mod 3 = 2`).
   - Hasil: Solusi utama konflik (defisit daging sapi -4.850g, durasi 90 menit melanggar tenggat 45 menit, total biaya Rp 3.463.000, terpenuhi 115/135 porsi). Sistem menampilkan item terkendala dan menyajikan perbandingan Solusi Utama vs **Alternatif 1** (`39.2 menit <= 45 menit`, 135/135 porsi, 0 defisit) vs **Alternatif 2** (`Rp 3.357.000 <= Rp 3.450.000` dengan surplus Rp 93.000, 135/135 porsi, 0 defisit).
3. **Skenario 3 - Keadaan Input Tidak Valid (Validasi Batas):**
   - Pengunjung bernilai negatif (-20), anggaran Rp 12.000 (di bawah harga 1 porsi menu termurah Rp 22.200), stok sapi bernilai negatif (-500g).
   - Hasil: Sistem menolak kalkulasi, menampilkan rincian pesan penyebab per field, serta memberikan rekomendasi perbaikan langkah demi langkah.

---

## 6. Pemetaan Kompetensi Wajib Modul 1 s.d. 17
- **M1-3:** Struktur semantik HTML5, format teks (`strong`, `code`, `mark`, `blockquote`), karakter khusus (`&copy;`, `&bull;`, `&rarr;`, `&times;`).
- **M4:** 7 foto hidangan lokal JPG (`assets/images/hero-dapur.jpg` dan `menu-*.jpg`), 1 audio lokal WAV (`assets/audio/briefing-dapur-72.wav`), 1 video lokal WebM (`assets/video/simulasi-dapur-72.webm`) dengan atribut poster.
- **M5:** Tautan internal antar 7 halaman, tautan eksternal (`target="_blank"`), anchor link (`#perhitungan-nim`, `#aturan-eksplisit`), dan `mailto:241011402572@mahasiswa.unpam.ac.id`.
- **M6:** `ol` (urutan prioritas aturan), `ul` (daftar spesifikasi), `dl/dt/dd` (data profil mahasiswa).
- **M7:** Tabel &ge; 10 baris (katalog 12 menu restoran), `th/td`, `colspan` dan `rowspan` (tabel 7 bahan baku).
- **M8:** Formulir lengkap `text`, `number`, `radio`, `checkbox`, `select`, `textarea`, `submit`, `reset`, termasuk ubah takaran/waktu resep inline dan tambah resep menu kustom (`MN-084+`).
- **M9:** Halaman demonstrasi `frameset` terpisah legacy (`frameset-demo.html`).
- **M10:** Sematan `<iframe>` pada halaman multimedia.
- **M11-12:** CSS eksternal (`css/style.css`), pseudo-class `:hover`, `:focus-visible`, `:nth-child`, `:checked`, `:user-invalid`, variabel CSS, mode gelap/terang (`color-scheme`).
- **M13:** Tata letak DIV: header, sidebar kiri (`E mod 2 = 0`), konten utama (sheet), dan footer.
- **M14-15:** JavaScript eksternal (`dataset.js`, `engine.js`, `app.js`), tipe data, operator aritmatika, perbandingan, logika, modulo.
- **M16:** Struktur kontrol `if/else`, `switch-case`, `for`, `for...of`, `while`.
- **M17:** Lebih dari 7 fungsi modular dan pemrosesan array objek dataset.

---

## 7. Panduan Pengujian &amp; Presentasi Dosen
1. Buka berkas `index.html` pada peramban web modern (Google Chrome, Microsoft Edge, atau Firefox).
2. Navigasikan ke halaman **Form Simulasi** (`simulasi.html`) dan klik tombol uji cepat:
   - Klik **Skenario 1 (Normal)** untuk melihat kondisi optimal.
   - Klik **Skenario 2 (Konflik)** untuk mengamati penanganan stok kritis, tenggat pendek, dan pembangkitan 2 alternatif solusi.
   - Klik **Skenario 3 (Input Tidak Valid)** untuk menguji batas validasi kesalahan.
3. Buka halaman **Hasil &amp; Evaluasi** (`evaluasi.html`) untuk memeriksa diagnosis lengkap.
4. **Uji Dosen saat Presentasi:** Pada panel *Pengujian Dinamis Dosen* di halaman `evaluasi.html`, dosen dapat mengubah satu angka (contoh: mengubah jumlah pengunjung atau batas anggaran) lalu menekan tombol **Terapkan Perubahan Input Dosen**. Sistem akan menghitung ulang seluruh aturan dan memperbarui keputusan secara real-time.
