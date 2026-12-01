// Identitas Mahasiswa & Seed NIM 241011402572 (2 digit terakhir = 72 -> +Rp 7.200)
const IDENTITAS_PROYEK = {
  nama: "Hadi Sulaiman",
  nim: "241011402572",
  kelas: "05TPLM003",
  seed: 72,
  tambahanHargaSeed: 72 * 100
};

// 4 Bahan utama dapur (satuan paket/porsi bahan agar mudah dihitung langsung)
const BAHAN_BAKU = [
  { id: "B01", nama: "Daging Sapi", satuan: "porsi", stokNormal: 40, stokKonflik: 10 },
  { id: "B02", nama: "Daging Ayam", satuan: "porsi", stokNormal: 50, stokKonflik: 55 },
  { id: "B03", nama: "Seafood", satuan: "porsi", stokNormal: 40, stokKonflik: 55 },
  { id: "B04", nama: "Nasi & Sayur", satuan: "porsi", stokNormal: 120, stokKonflik: 140 }
];

// Dataset minimal 10 entri menu restoran (MN-072 s.d. MN-081)
// Harga Dasar otomatis = Harga Referensi + Rp 7.200 (Seed NIM 72)
const KATALOG_MENU_RAW = [
  { id: "MN-072", nama: "Nasi Goreng Sapi", kategori: "Cepat", hargaReferensi: 20000, waktuMenit: 12, porsiDefault: 15, resep: { B01: 1, B02: 0, B03: 0, B04: 1 } },
  { id: "MN-073", nama: "Ayam Bakar Madu", kategori: "Sedang", hargaReferensi: 18000, waktuMenit: 20, porsiDefault: 15, resep: { B01: 0, B02: 1, B03: 0, B04: 1 } },
  { id: "MN-074", nama: "Beef Blackpepper Bowl", kategori: "Cepat", hargaReferensi: 23000, waktuMenit: 10, porsiDefault: 15, resep: { B01: 1, B02: 0, B03: 0, B04: 1 } },
  { id: "MN-075", nama: "Dori Sambal Matah", kategori: "Cepat", hargaReferensi: 21000, waktuMenit: 11, porsiDefault: 15, resep: { B01: 0, B02: 0, B03: 1, B04: 1 } },
  { id: "MN-076", nama: "Rawon Sapi Spesial", kategori: "Lama", hargaReferensi: 28000, waktuMenit: 35, porsiDefault: 15, resep: { B01: 2, B02: 0, B03: 0, B04: 1 } },
  { id: "MN-077", nama: "Mie Goreng Seafood", kategori: "Cepat", hargaReferensi: 17000, waktuMenit: 9, porsiDefault: 20, resep: { B01: 0, B02: 0, B03: 1, B04: 1 } },
  { id: "MN-078", nama: "Chicken Katsu Curry", kategori: "Cepat", hargaReferensi: 19000, waktuMenit: 10, porsiDefault: 20, resep: { B01: 0, B02: 1, B03: 0, B04: 1 } },
  { id: "MN-079", nama: "Capcay Kuah Seafood", kategori: "Cepat", hargaReferensi: 15000, waktuMenit: 8, porsiDefault: 20, resep: { B01: 0, B02: 0, B03: 1, B04: 2 } },
  { id: "MN-080", nama: "Iga Bakar Konro", kategori: "Lama", hargaReferensi: 35000, waktuMenit: 45, porsiDefault: 15, resep: { B01: 2, B02: 0, B03: 0, B04: 1 } },
  { id: "MN-081", nama: "Nasi Liwet Ayam Suwir", kategori: "Sedang", hargaReferensi: 16000, waktuMenit: 18, porsiDefault: 15, resep: { B01: 0, B02: 1, B03: 0, B04: 1 } }
];

const KATALOG_MENU = KATALOG_MENU_RAW.map((m) => ({
  ...m,
  seedTambahan: IDENTITAS_PROYEK.tambahanHargaSeed,
  hargaDasar: m.hargaReferensi + IDENTITAS_PROYEK.tambahanHargaSeed
}));

// 3 Keadaan Pengujian Wajib: Normal, Konflik/Keterbatasan, Input Tidak Valid
const PRESET_SKENARIO = {
  normal: {
    kode: "normal",
    namaSkenario: "Skenario 1: Normal & Optimal",
    jumlahPengunjung: 80,
    batasAnggaran: 2500000,
    waktuNormalMenit: 60,
    modePerubahanMendadak: "reschedule",
    menuTerdampakId: "MN-073",
    catatanOperasional: "Layanan makan siang normal 80 pengunjung. Ayam Bakar dijadwalkan ulang (+5 menit), semua aturan terpenuhi.",
    stokBahan: { B01: 40, B02: 50, B03: 40, B04: 120 },
    menuDipilih: { "MN-073": 15, "MN-074": 15, "MN-077": 20, "MN-078": 15, "MN-079": 15 }
  },
  konflik: {
    kode: "konflik",
    namaSkenario: "Skenario 2: Konflik Stok, Waktu & Anggaran",
    jumlahPengunjung: 100,
    batasAnggaran: 2450000,
    waktuNormalMenit: 40,
    modePerubahanMendadak: "cancel",
    menuTerdampakId: "MN-076",
    catatanOperasional: "Tenggat pendek 40 menit (efektif 30 mnt), stok Daging Sapi tinggal 10 porsi, Rawon Sapi dibatalkan mendadak.",
    stokBahan: { B01: 10, B02: 55, B03: 55, B04: 140 },
    menuDipilih: { "MN-074": 20, "MN-076": 15, "MN-077": 20, "MN-078": 20, "MN-080": 15, "MN-081": 10 }
  },
  invalid: {
    kode: "invalid",
    namaSkenario: "Skenario 3: Input Tidak Valid",
    jumlahPengunjung: -20,
    batasAnggaran: 10000,
    waktuNormalMenit: 10,
    modePerubahanMendadak: "cancel",
    menuTerdampakId: "MN-076",
    catatanOperasional: "Uji validasi batas: jumlah pengunjung negatif, anggaran di bawah harga 1 porsi (Rp 22.200), dan stok sapi negatif.",
    stokBahan: { B01: -5, B02: 30, B03: 30, B04: 80 },
    menuDipilih: { "MN-072": 10, "MN-077": 10 }
  }
};
