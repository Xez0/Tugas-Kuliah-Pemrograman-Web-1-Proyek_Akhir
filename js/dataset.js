// Seed NIM 241011402572: 2 digit terakhir = 72, tambahan harga dasar = 72 * 100 = Rp 7.200
const IDENTITAS_PROYEK = {
  nama: "Hadi Sulaiman",
  nim: "241011402572",
  kelas: "05TPLM003",
  prodi: "Teknik Informatika (S-1)",
  universitas: "Universitas Pamulang",
  kodeSoal: "Soal Undian 07",
  judulSistem: "RestoDecide 72",
  email: "241011402572@mahasiswa.unpam.ac.id",
  seedDuaDigit: 72,
  tambahanHargaSeed: 72 * 100
};

// 7 komoditas bahan baku utama dapur restoran
const BAHAN_BAKU = [
  { id: "B01", nama: "Daging Sapi Sirloin", labelPendek: "Daging Sapi", satuan: "g", stokNormal: 9000, stokKonflik: 2800, hargaPerUnit: 140 },
  { id: "B02", nama: "Dada Ayam Fillet", labelPendek: "Ayam Fillet", satuan: "g", stokNormal: 12000, stokKonflik: 9500, hargaPerUnit: 65 },
  { id: "B03", nama: "Ikan Dori & Udang", labelPendek: "Ikan & Udang", satuan: "g", stokNormal: 9500, stokKonflik: 8000, hargaPerUnit: 95 },
  { id: "B04", nama: "Beras Premium & Mi", labelPendek: "Beras & Mi", satuan: "g", stokNormal: 28000, stokKonflik: 26000, hargaPerUnit: 18 },
  { id: "B05", nama: "Sayuran Segar Organik", labelPendek: "Sayuran", satuan: "g", stokNormal: 14000, stokKonflik: 11000, hargaPerUnit: 25 },
  { id: "B06", nama: "Bumbu Rempah Inti", labelPendek: "Bumbu Inti", satuan: "g", stokNormal: 6000, stokKonflik: 5000, hargaPerUnit: 45 },
  { id: "B07", nama: "Minyak Masak & Krim", labelPendek: "Minyak & Krim", satuan: "ml", stokNormal: 7000, stokKonflik: 5500, hargaPerUnit: 30 }
];

// 12 entri menu restoran: ID dimulai dari MN-072 s.d. MN-083, hargaDasar = hargaReferensi + 7200
const KATALOG_MENU_RAW = [
  {
    id: "MN-072",
    nama: "Nasi Goreng Sapi Rempah",
    kategori: "Utama Cepat",
    foto: "assets/images/menu-beef-bowl.jpg",
    deskripsi: "Nasi goreng aromatik dengan suwiran sirloin empuk, kecap rempah pilihan, dan acar segar.",
    hargaReferensi: 22000,
    waktuBatchMenit: 12,
    kapasitasBatch: 10,
    tingkatRisiko: 18,
    porsiDefault: 15,
    resep: { B01: 80, B02: 0, B03: 0, B04: 200, B05: 40, B06: 25, B07: 20 }
  },
  {
    id: "MN-073",
    nama: "Ayam Bakar Madu Nusantara",
    kategori: "Utama Reguler",
    foto: "assets/images/menu-ayam-bakar.jpg",
    deskripsi: "Paha ayam bakar karamelisasi madu murni dengan olesan bumbu rempah dan lalapan segar.",
    hargaReferensi: 20000,
    waktuBatchMenit: 22,
    kapasitasBatch: 12,
    tingkatRisiko: 28,
    porsiDefault: 15,
    resep: { B01: 0, B02: 150, B03: 0, B04: 180, B05: 50, B06: 30, B07: 15 }
  },
  {
    id: "MN-074",
    nama: "Beef Blackpepper Rice Bowl",
    kategori: "Utama Cepat",
    foto: "assets/images/menu-beef-bowl.jpg",
    deskripsi: "Irisan sirloin lada hitam tumis cepat dengan paprika renyah dan bawang bombay di atas nasi.",
    hargaReferensi: 25000,
    waktuBatchMenit: 10,
    kapasitasBatch: 12,
    tingkatRisiko: 16,
    porsiDefault: 15,
    resep: { B01: 110, B02: 0, B03: 0, B04: 180, B05: 60, B06: 25, B07: 20 }
  },
  {
    id: "MN-075",
    nama: "Dori Crispy Sambal Matah",
    kategori: "Utama Cepat",
    foto: "assets/images/menu-dori-matah.jpg",
    deskripsi: "Fillet ikan dori goreng krispi keemasan bertabur sambal matah khas Bali segar dan daun jeruk.",
    hargaReferensi: 21000,
    waktuBatchMenit: 11,
    kapasitasBatch: 15,
    tingkatRisiko: 15,
    porsiDefault: 15,
    resep: { B01: 0, B02: 0, B03: 130, B04: 170, B05: 40, B06: 20, B07: 35 }
  },
  {
    id: "MN-076",
    nama: "Rawon Sapi Khas Surabaya",
    kategori: "Utama Lambat",
    foto: "assets/images/menu-rawon-sapi.jpg",
    deskripsi: "Sirloin lembut dalam kuah kluwek hitam rempah Jawa Timur dengan telur asin dan tauge pendek.",
    hargaReferensi: 28000,
    waktuBatchMenit: 38,
    kapasitasBatch: 15,
    tingkatRisiko: 52,
    porsiDefault: 15,
    resep: { B01: 140, B02: 0, B03: 0, B04: 180, B05: 50, B06: 45, B07: 20 }
  },
  {
    id: "MN-077",
    nama: "Mie Goreng Seafood Spesial",
    kategori: "Utama Cepat",
    foto: "assets/images/menu-mie-seafood.jpg",
    deskripsi: "Mie telur kenyal ditumis api besar khas wok dengan udang windu segar dan sawi hijau.",
    hargaReferensi: 19000,
    waktuBatchMenit: 9,
    kapasitasBatch: 15,
    tingkatRisiko: 12,
    porsiDefault: 15,
    resep: { B01: 0, B02: 0, B03: 90, B04: 180, B05: 70, B06: 20, B07: 25 }
  },
  {
    id: "MN-078",
    nama: "Soto Betawi Ayam & Daging",
    kategori: "Utama Reguler",
    foto: "assets/images/hero-dapur.jpg",
    deskripsi: "Kuah santan susu kaya rempah berisi potongan sirloin dan dada ayam fillet rebus.",
    hargaReferensi: 24000,
    waktuBatchMenit: 25,
    kapasitasBatch: 12,
    tingkatRisiko: 34,
    porsiDefault: 10,
    resep: { B01: 70, B02: 70, B03: 0, B04: 170, B05: 40, B06: 35, B07: 60 }
  },
  {
    id: "MN-079",
    nama: "Chicken Katsu Curry Express",
    kategori: "Utama Cepat",
    foto: "assets/images/menu-chicken-katsu.jpg",
    deskripsi: "Fillet dada ayam panko renyah dengan saus kari Jepang kental, wortel, dan kentang lembut.",
    hargaReferensi: 18000,
    waktuBatchMenit: 10,
    kapasitasBatch: 15,
    tingkatRisiko: 14,
    porsiDefault: 15,
    resep: { B01: 0, B02: 130, B03: 0, B04: 180, B05: 45, B06: 25, B07: 30 }
  },
  {
    id: "MN-080",
    nama: "Iga Bakar Konro Premium",
    kategori: "Utama Lambat",
    foto: "assets/images/menu-rawon-sapi.jpg",
    deskripsi: "Daging sapi slow-braised lalu dibakar bumbu kluwek kacang khas Makassar dengan nasi pulen.",
    hargaReferensi: 36000,
    waktuBatchMenit: 45,
    kapasitasBatch: 8,
    tingkatRisiko: 65,
    porsiDefault: 10,
    resep: { B01: 220, B02: 0, B03: 0, B04: 180, B05: 40, B06: 50, B07: 25 }
  },
  {
    id: "MN-081",
    nama: "Capcay Kuah Seafood Segar",
    kategori: "Pendamping Sehat",
    foto: "assets/images/menu-mie-seafood.jpg",
    deskripsi: "Tumisan 7 sayuran segar organik dengan udang dan potongan dada ayam berkuah kaldu ringan.",
    hargaReferensi: 15000,
    waktuBatchMenit: 8,
    kapasitasBatch: 20,
    tingkatRisiko: 10,
    porsiDefault: 15,
    resep: { B01: 0, B02: 40, B03: 60, B04: 80, B05: 160, B06: 20, B07: 15 }
  },
  {
    id: "MN-082",
    nama: "Pasta Creamy Chicken",
    kategori: "Utama Cepat",
    foto: "assets/images/menu-chicken-katsu.jpg",
    deskripsi: "Pasta al dente dengan dada ayam panggang herb dalam saus krim gurih ringan.",
    hargaReferensi: 23000,
    waktuBatchMenit: 12,
    kapasitasBatch: 12,
    tingkatRisiko: 20,
    porsiDefault: 10,
    resep: { B01: 0, B02: 110, B03: 0, B04: 170, B05: 50, B06: 20, B07: 70 }
  },
  {
    id: "MN-083",
    nama: "Nasi Liwet Ayam Suwir",
    kategori: "Utama Ekonomis",
    foto: "assets/images/menu-ayam-bakar.jpg",
    deskripsi: "Nasi liwet gurih santan daun salam disajikan bersama ayam suwir bumbu kuning ekonomis.",
    hargaReferensi: 16000,
    waktuBatchMenit: 28,
    kapasitasBatch: 20,
    tingkatRisiko: 30,
    porsiDefault: 15,
    resep: { B01: 0, B02: 100, B03: 0, B04: 200, B05: 60, B06: 35, B07: 40 }
  }
];

const KATALOG_MENU = KATALOG_MENU_RAW.map((item) => ({
  ...item,
  seedTambahan: IDENTITAS_PROYEK.tambahanHargaSeed,
  hargaDasar: item.hargaReferensi + IDENTITAS_PROYEK.tambahanHargaSeed
}));

// 3 skenario pengujian wajib: normal, konflik/keterbatasan, dan input tidak valid
const PRESET_SKENARIO = {
  normal: {
    kode: "normal",
    namaSkenario: "Skenario 1: Operasional Normal & Terkendali",
    jumlahPengunjung: 80,
    batasAnggaran: 2800000,
    waktuNormalMenit: 95,
    modePerubahanMendadak: "reschedule",
    menuTerdampakId: "MN-073",
    catatanOperasional: "Layanan makan siang reguler 80 pengunjung. Pesanan Ayam Bakar Madu dijadwalkan ulang ke gelombang kedua tanpa defisit stok bahan baku.",
    stokBahan: { B01: 9000, B02: 12000, B03: 9500, B04: 28000, B05: 14000, B06: 6000, B07: 7000 },
    menuDipilih: {
      "MN-072": 15,
      "MN-073": 10,
      "MN-075": 15,
      "MN-077": 15,
      "MN-079": 15,
      "MN-081": 10
    }
  },
  konflik: {
    kode: "konflik",
    namaSkenario: "Skenario 2: Konflik Stok Sapi, Anggaran Ketat & Tenggat Pendek",
    jumlahPengunjung: 135,
    batasAnggaran: 3450000,
    waktuNormalMenit: 60,
    modePerubahanMendadak: "cancel",
    menuTerdampakId: "MN-076",
    catatanOperasional: "Rombongan 135 pengunjung datang dengan batas waktu singkat (60 menit normal -> 45 menit efektif). Stok Daging Sapi tinggal 2.800g dan pesanan Rawon Sapi dibatalkan mendadak.",
    stokBahan: { B01: 2800, B02: 9500, B03: 8000, B04: 26000, B05: 11000, B06: 5000, B07: 5500 },
    menuDipilih: {
      "MN-072": 20,
      "MN-074": 25,
      "MN-075": 15,
      "MN-076": 20,
      "MN-077": 15,
      "MN-079": 15,
      "MN-080": 15,
      "MN-083": 10
    }
  },
  invalid: {
    kode: "invalid",
    namaSkenario: "Skenario 3: Uji Validasi Input Tidak Valid",
    jumlahPengunjung: -20,
    batasAnggaran: 12000,
    waktuNormalMenit: 10,
    modePerubahanMendadak: "cancel",
    menuTerdampakId: "MN-076",
    catatanOperasional: "Pengujian batas validasi ketika jumlah pengunjung negatif, anggaran di bawah harga dasar minimum 1 porsi (Rp 22.200), dan stok Daging Sapi bernilai negatif.",
    stokBahan: { B01: -500, B02: 4000, B03: 3000, B04: 10000, B05: 5000, B06: 2000, B07: 2000 },
    menuDipilih: {
      "MN-072": 10,
      "MN-077": 10
    }
  }
};
