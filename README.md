# RestoDecide 72 - Sistem Simulasi Keputusan Restoran (Versi Ringkas)
### Proyek Akhir Pemrograman Web 1 (Soal Undian 07)

---

## 1. Identitas Mahasiswa & Tugas
- **Nama Mahasiswa:** Hadi Sulaiman
- **NIM:** `241011402572`
- **Kelas:** 05TPLM003 (Reguler B)
- **Program Studi:** Teknik Informatika (S-1) - Universitas Pamulang (UNPAM)
- **Kode Soal:** Soal Undian 07 (Simulasi Keputusan Bidang Restoran)

---

## 2. Variasi 5 Digit Terakhir NIM (`02572`) & Seed `72`
| Simbol | Digit | Modulo | Hasil | Aturan pada Soal | Implementasi pada Sistem |
| :---: | :---: | :---: | :---: | :--- | :--- |
| **A** | `2` | `2 mod 3` | **2** | Perubahan mendadak | 1 pesanan dibatalkan (`cancel`) atau dijadwalkan ulang (`reschedule` +5 mnt). |
| **B** | `7` | `7 mod 3` | **1** | Optimalkan waktu | Skor keputusan memprioritaskan menu cepat masak + narasi alasannya. |
| **C** | `5` | `5 mod 3` | **2** | Tenggat lebih pendek | Tenggat efektif otomatis = `0.75 x Waktu Normal` (potong 25%). |
| **D** | `2` | `2 mod 2` | **0** | Urut menurut Skor Keputusan | Tabel evaluasi diurutkan descending berdasarkan Skor Keputusan. |
| **E** | `0` | `0 mod 2` | **0** | Sidebar kiri | Tata letak DIV menempatkan navigasi utama di sisi kiri layar. |
| **Seed** | `72` | `72 x 100` | **+Rp 7.200** | Seed dataset harga & ID | 10 menu awal (`MN-072` s.d. `MN-081`) dengan `Harga Dasar = Harga Ref + Rp 7.200`. |

---

## 3. Urutan Prioritas Aturan & 2 Alternatif Solusi
1. **Prioritas 1 (Waktu & Tenggat Pendek):** Durasi dapur tidak boleh melebihi `0.75 x Waktu Normal`.
2. **Prioritas 2 (Stok 4 Bahan Baku & Gangguan):** Pemakaian `Daging Sapi (B01)`, `Daging Ayam (B02)`, `Seafood (B03)`, dan `Nasi & Sayur (B04)` (satuan porsi) tidak boleh defisit.
3. **Prioritas 3 (Batas Anggaran):** Total biaya belanja tidak melebihi batas anggaran pengguna.
4. **Prioritas 4 (Kuota Pengunjung):** Total porsi aktif memenuhi target jumlah pengunjung.

Saat Solusi Utama konflik, sistem membangkitkan:
- **Alternatif 1 (Cepat & Aman Stok):** Menu paling cepat tanpa memakai bahan stok kritis agar tepat waktu dan bebas defisit.
- **Alternatif 2 (Hemat Anggaran & Kuota):** Menu berharga dasar terendah agar seluruh pengunjung terlayani di bawah pagu anggaran.

---

## 4. Tiga Keadaan Pengujian Wajib
1. **Skenario 1 - Normal (Optimal):** 80 porsi, Rp 2.500.000, waktu 60 mnt (tenggat 45 mnt), stok `40/50/40/120` -> `80/80` porsi terpenuhi, waktu `25 <= 45 mnt`, surplus `Rp 459.000`.
2. **Skenario 2 - Konflik / Keterbatasan:** 100 porsi, Rp 2.450.000, waktu 40 mnt (tenggat 30 mnt), stok sapi kritis `10 porsi`, Rawon Sapi (`MN-076`) dibatalkan mendadak -> 4 aturan dilanggar (`45 mnt > 30 mnt`, defisit Daging Sapi `-40`, biaya `Rp 2.477.000 > Rp 2.450.000`, `85/100` porsi), 3 item gagal, serta **Alt 1** (`18 mnt`, `Rp 2.420.000`, `100/100` porsi) dan **Alt 2** (`20 mnt`, `Rp 2.370.000` surplus `Rp 80.000`, `100/100` porsi).
3. **Skenario 3 - Input Tidak Valid:** Pengunjung `-20`, anggaran `Rp 10.000` (`< Rp 22.200`), waktu `10 mnt`, stok sapi `-5` -> ditolak di validasi beserta daftar penyebab dan rekomendasi perbaikan.

---

## 5. Kompetensi Wajib M1 s.d. M17
- **M1-3:** Semantik HTML5, format teks, karakter khusus.
- **M4:** 6 foto lokal JPG + `hero-dapur.jpg`, audio WAV lokal, video WebM lokal berposter.
- **M5:** Tautan internal 7 halaman, eksternal (`target="_blank"`), anchor link (`#perhitungan-nim`, `#aturan-eksplisit`), dan `mailto:`.
- **M6:** `ol`, `ul`, `dl/dt/dd`.
- **M7:** Tabel 10 entri menu + `tfoot` rata-rata dan tabel `colspan`/`rowspan` 4 bahan baku.
- **M8:** Formulir lengkap `text`, `number`, `select`, `radio`, `checkbox`, tabel resep 10 menu, panel ringkas edit/tambah resep kustom (`MN-082+`), `textarea`, `submit`, dan `reset`.
- **M9:** Halaman frameset legacy terpisah (`frameset-demo.html`).
- **M10:** Sematan `<iframe>` (`frame-content.html`) pada halaman multimedia.
- **M11-12:** CSS eksternal (`css/style.css`), variabel, pseudo-class (`:hover`, `:focus-visible`, `:nth-child`, `:user-invalid`).
- **M13:** Tata letak DIV header, sidebar kiri (`E mod 2 = 0`), konten, footer.
- **M14-17:** JS modular (`dataset.js`, `engine.js`, `app.js`), operator/modulo, `if/else`, `switch`, loop, 7+ function, dan array.

---

## 6. Pengujian & Uji Dosen
1. Buka `index.html` atau jalankan `node tests/e2e-suite.mjs`.
2. Uji 3 skenario melalui `simulasi.html` atau `evaluasi.html`.
3. Pada **Panel Uji Konsistensi Dosen** di `evaluasi.html`, ubah angka Pengunjung, Anggaran, Waktu, atau Stok Sapi untuk melihat evaluasi ulang secara real-time.
