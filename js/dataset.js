// Identitas Restoran Nyata, Mahasiswa & Seed NIM 241011402572 (Seed 72 -> +Rp 7.200)
const NIM_PROYEK = "241011402572";
const SEED_PROYEK = Number(NIM_PROYEK.slice(-2)); // dua digit terakhir NIM -> 72
const IDENTITAS_PROYEK = {
  nama: "Hadi Sulaiman",
  nim: NIM_PROYEK,
  kelas: "05TPLM003",
  seed: SEED_PROYEK,
  tambahanHargaSeed: SEED_PROYEK * 100, // soal: harga dasar = harga referensi + (2 digit terakhir x 100)
  namaRestoran: "Dapur Nusantara 72",
  jenisRestoran: "Restoran Keluarga & Katering Makan Siang Harian",
  kapasitasDefault: 90
};

// 4 Bahan utama dapur (satuan porsi bahan agar mudah dicek ketersediaan, terpakai, dan sisa)
const BAHAN_BAKU = [
  { id: "B01", nama: "Daging Sapi", satuan: "porsi", stokNormal: 40, stokKonflik: 10 },
  { id: "B02", nama: "Daging Ayam", satuan: "porsi", stokNormal: 50, stokKonflik: 55 },
  { id: "B03", nama: "Seafood", satuan: "porsi", stokNormal: 40, stokKonflik: 55 },
  { id: "B04", nama: "Nasi & Sayur", satuan: "porsi", stokNormal: 120, stokKonflik: 140 }
];

// Dataset minimal 10 entri menu restoran (MN-072 s.d. MN-081)
// Harga Modal (Harga Dasar) = Harga Referensi + Rp 7.200 (Seed NIM 72)
// Harga Jual ke pelanggan + penanda Best Seller dipakai menghitung Pendapatan, Profit & Margin
const KATALOG_MENU_RAW = [
  { id: "MN-072", nama: "Nasi Goreng Sapi", kategori: "Cepat", bestSeller: false, hargaReferensi: 20000, hargaJual: 35000, waktuMenit: 12, porsiDefault: 15, resep: { B01: 1, B02: 0, B03: 0, B04: 1 } },
  { id: "MN-073", nama: "Ayam Bakar Madu", kategori: "Sedang", bestSeller: false, hargaReferensi: 18000, hargaJual: 33000, waktuMenit: 20, porsiDefault: 15, resep: { B01: 0, B02: 1, B03: 0, B04: 1 } },
  { id: "MN-074", nama: "Beef Blackpepper Bowl", kategori: "Cepat", bestSeller: false, hargaReferensi: 23000, hargaJual: 40000, waktuMenit: 10, porsiDefault: 15, resep: { B01: 1, B02: 0, B03: 0, B04: 1 } },
  { id: "MN-075", nama: "Dori Sambal Matah", kategori: "Cepat", bestSeller: false, hargaReferensi: 21000, hargaJual: 36000, waktuMenit: 11, porsiDefault: 15, resep: { B01: 0, B02: 0, B03: 1, B04: 1 } },
  { id: "MN-076", nama: "Rawon Sapi Spesial", kategori: "Lama", bestSeller: false, hargaReferensi: 28000, hargaJual: 46000, waktuMenit: 35, porsiDefault: 15, resep: { B01: 2, B02: 0, B03: 0, B04: 1 } },
  { id: "MN-077", nama: "Mie Goreng Seafood", kategori: "Cepat", bestSeller: true, hargaReferensi: 17000, hargaJual: 32000, waktuMenit: 9, porsiDefault: 20, resep: { B01: 0, B02: 0, B03: 1, B04: 1 } },
  { id: "MN-078", nama: "Chicken Katsu Curry", kategori: "Cepat", bestSeller: true, hargaReferensi: 19000, hargaJual: 34000, waktuMenit: 10, porsiDefault: 20, resep: { B01: 0, B02: 1, B03: 0, B04: 1 } },
  { id: "MN-079", nama: "Capcay Kuah Seafood", kategori: "Cepat", bestSeller: true, hargaReferensi: 15000, hargaJual: 30000, waktuMenit: 8, porsiDefault: 20, resep: { B01: 0, B02: 0, B03: 1, B04: 2 } },
  { id: "MN-080", nama: "Iga Bakar Konro", kategori: "Lama", bestSeller: false, hargaReferensi: 35000, hargaJual: 55000, waktuMenit: 45, porsiDefault: 15, resep: { B01: 2, B02: 0, B03: 0, B04: 1 } },
  { id: "MN-081", nama: "Nasi Liwet Ayam Suwir", kategori: "Sedang", bestSeller: false, hargaReferensi: 16000, hargaJual: 31000, waktuMenit: 18, porsiDefault: 15, resep: { B01: 0, B02: 1, B03: 0, B04: 1 } }
];

const KATALOG_MENU = KATALOG_MENU_RAW.map((m) => {
  const hargaDasar = m.hargaReferensi + IDENTITAS_PROYEK.tambahanHargaSeed;
  return {
    ...m,
    seedTambahan: IDENTITAS_PROYEK.tambahanHargaSeed,
    hargaDasar,
    marginPorsi: m.hargaJual - hargaDasar
  };
});

// 3 Keadaan Pengujian Wajib: Normal, Konflik/Restoran Penuh, Input Tidak Valid
const PRESET_SKENARIO = {
  normal: {
    kode: "normal",
    namaSkenario: "Skenario 1: Normal & Profit Optimal",
    kapasitasKursi: 90,
    jumlahPengunjung: 80,
    promoPersen: 0,
    batasAnggaran: 2500000,
    waktuNormalMenit: 60,
    modePerubahanMendadak: "reschedule",
    menuTerdampakId: "MN-073",
    catatanOperasional: "Layanan siang 80 pengunjung (kapasitas 90 kursi), tanpa promo, Ayam Bakar dijadwalkan ulang +5 mnt. Profit bersih positif.",
    stokBahan: { B01: 40, B02: 50, B03: 40, B04: 120 },
    menuDipilih: { "MN-073": 15, "MN-074": 15, "MN-077": 20, "MN-078": 15, "MN-079": 15 }
  },
  konflik: {
    kode: "konflik",
    namaSkenario: "Skenario 2: Restoran Penuh, Promo 10%, Stok Defisit & Tenggat Pendek",
    kapasitasKursi: 90,
    jumlahPengunjung: 105,
    promoPersen: 10,
    batasAnggaran: 2550000,
    waktuNormalMenit: 40,
    modePerubahanMendadak: "cancel",
    menuTerdampakId: "MN-076",
    catatanOperasional: "105 pengunjung datang (melebihi 90 kursi = penuh 15 orang), promo 10%, tenggat pendek 30 mnt, Daging Sapi tinggal 10 porsi, Rawon batal mendadak.",
    stokBahan: { B01: 10, B02: 55, B03: 55, B04: 140 },
    menuDipilih: { "MN-074": 20, "MN-076": 15, "MN-077": 20, "MN-078": 20, "MN-080": 15, "MN-081": 15 }
  },
  invalid: {
    kode: "invalid",
    namaSkenario: "Skenario 3: Input Tidak Valid",
    kapasitasKursi: 0,
    jumlahPengunjung: -20,
    promoPersen: 80,
    batasAnggaran: 10000,
    waktuNormalMenit: 10,
    modePerubahanMendadak: "cancel",
    menuTerdampakId: "MN-076",
    catatanOperasional: "Uji validasi: kapasitas 0, pengunjung negatif, promo 80% di atas batas, anggaran di bawah modal termurah (Rp 22.200), waktu terlalu singkat, stok sapi negatif.",
    stokBahan: { B01: -5, B02: 30, B03: 30, B04: 80 },
    menuDipilih: { "MN-072": 10, "MN-077": 10 }
  }
};
