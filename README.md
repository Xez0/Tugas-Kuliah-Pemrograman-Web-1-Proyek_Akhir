# RestoDecide 72 - Dapur Nusantara 72 (Simulasi Keputusan Restoran)
### Proyek Akhir Pemrograman Web 1 (Soal Undian 07)

---

## 1. Identitas Mahasiswa & Objek Restoran
- **Nama Mahasiswa:** Hadi Sulaiman
- **NIM:** `241011402572`
- **Kelas:** 05TPLM003 (Reguler B)
- **Program Studi:** Teknik Informatika (S-1) - Universitas Pamulang (UNPAM)
- **Objek Usaha:** **Dapur Nusantara 72** (Restoran Keluarga & Katering Harian, Kapasitas `90 kursi/sesi`)

---

## 2. Variasi 5 Digit Terakhir NIM (`02572`) & Seed `72`
| Simbol | Digit | Modulo | Hasil | Aturan pada Soal | Implementasi pada Sistem |
| :---: | :---: | :---: | :---: | :--- | :--- |
| **A** | `2` | `2 mod 3` | **2** | Perubahan mendadak | 1 pesanan dibatalkan (`cancel`) atau dijadwalkan ulang (`reschedule` +5 mnt) beserta hitung omzet hilang. |
| **B** | `7` | `7 mod 3` | **1** | Optimalkan waktu | Skor memprioritaskan menu cepat masak + alasan urutan jujur per baris. |
| **C** | `5` | `5 mod 3` | **2** | Tenggat lebih pendek | Tenggat efektif otomatis = `0.75 x Waktu Normal` (potong 25%). |
| **D** | `2` | `2 mod 2` | **0** | Urut menurut Skor Keputusan | Tabel evaluasi diurutkan descending berdasarkan Skor Keputusan. |
| **E** | `0` | `0 mod 2` | **0** | Sidebar kiri | Navigasi utama berada di sisi kiri layar laptop/PC (dan topbar popover di `<= 960px`). |
| **Seed** | `72` | `72 x 100` | **+Rp 7.200** | Seed dataset harga & ID | 10 menu awal (`MN-072` s.d. `MN-081`) dengan `Modal HPP = Harga Ref + Rp 7.200`, dibandingkan **Harga Jual** & **Margin**. |

---

## 3. Urutan 5 Prioritas Aturan & Solusi Kasus Nyata
1. **Prioritas 1 (Tenggat Pendek `C mod 3 = 2`):** Durasi dapur tidak boleh melebihi `0.75 x Waktu Normal`.
2. **Prioritas 2 (Kapasitas Kursi Restoran):** Pengunjung makan di tempat harus `<= Kapasitas Kursi` (standar 90 kursi); kelebihan tamu dialihkan ke **Takeaway / Bungkus** atau **Kloter ke-2**.
3. **Prioritas 3 (Stok 4 Bahan & Gangguan `A mod 3 = 2`):** Total `Daging Sapi (B01)`, `Daging Ayam (B02)`, `Seafood (B03)`, dan `Nasi & Sayur (B04)` tersedia/terpakai tidak boleh defisit.
4. **Prioritas 4 (Batas Anggaran Modal & Untung/Rugi):** Modal belanja `<= Pagu Anggaran`, dan menghitung `Untung/Rugi Bersih = Omzet Layak - Modal`.
5. **Prioritas 5 (Pemenuhan Request Pesanan):** Total porsi terpenuhi memenuhi seluruh porsi request pelanggan.

Saat konflik / restoran penuh, sistem membangkitkan 2 alternatif:
- **Alternatif 1 (Cepat, Aman Stok & Takeaway):** Menu tercepat (`B mod 3 = 1`) bebas bahan kritis + pengalihan porsi berlebih ke *Takeaway* saat kapasitas penuh.
- **Alternatif 2 (Hemat Modal, Penuh & Tetap Untung):** Menu bermodal terendah agar seluruh request terlayani di bawah anggaran dan tetap menghasilkan untung bersih positif.

---

## 4. Tiga Keadaan Pengujian Wajib
1. **Skenario 1 - Normal:** `80` pengunjung (`<= 90 kursi`, sisa 10), promo `0%`, pagu modal `Rp 2.500.000`, waktu `60 mnt` (tenggat `45 mnt`), total stok `250` (terpakai `175`, sisa `75`) -> `80/80` porsi, **Best Seller `MN-077` (20p)**, modal `Rp 2.041.000`, pendapatan `Rp 2.695.000`, **Profit Bersih `+Rp 654.000`**.
2. **Skenario 2 - Penuh & Konflik:** `105` pengunjung (`> 90 kursi` = penuh `+15`), promo `10%`, pagu `Rp 2.550.000`, waktu `40 mnt` (tenggat `30 mnt`), stok sapi kritis `10`, Rawon (`MN-076`) dibatalkan mendadak -> `5` aturan prioritas dilanggar, defisit sapi `-40`, pendapatan bersih layak `Rp 1.606.500` (modal layak `Rp 1.356.000`, **Profit Layak `+Rp 250.500`**, namun **Rugi Gagal Jual `Rp 2.083.500`** karena `3` item gagal); **Alt 1** (`18 mnt`, pendapatan `Rp 3.006.900`, profit `+Rp 484.900`, `90 Dine-In + 15 Takeaway`) dan **Alt 2** (`20 mnt`, pendapatan `Rp 2.972.700`, profit `+Rp 488.700`, `105/105` porsi).
3. **Skenario 3 - Input Tidak Valid:** Kapasitas `0`, pengunjung `-20`, promo `80%` (`> 50%`), anggaran `Rp 10.000` (`< Rp 22.200`), waktu `10 mnt`, stok sapi `-5` -> ditolak disertai `6` penyebab dan `6` rekomendasi perbaikan.

---

## 5. Kompetensi Wajib M1 s.d. M17 & Pengujian
- **M1–M17, CRUD & Input Manual:** HTML semantik, 6 foto lokal + poster WebM + audio WAV + iframe (`frame-content.html`), legacy frameset (`frameset-demo.html`), form lengkap, **Input Manual** bebas, **CRUD Menu & Resep penuh (Tambah, Tampil, Ubah, Hapus + Reset Bawaan)** tersinkron `localStorage` antar halaman, CSS responsif laptop/tablet/mobile (`@container`, `popover="auto"`, `clamp()`), layout DIV 5 bagian, serta JS modular (`dataset.js`, `engine.js`, `app.js`).
- **Uji Otomatis & Penyesuaian Parameter:** Jalankan `node tests/e2e-suite.mjs`, atau buka `evaluasi.html` lalu ubah input di **Penyesuaian Parameter Cepat** (Pengunjung, Kapasitas, Promo %, Anggaran, Waktu, Stok Sapi) untuk melihat respon real-time.
