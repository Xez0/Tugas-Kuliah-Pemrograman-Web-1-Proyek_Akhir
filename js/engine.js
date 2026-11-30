// Fungsi 1: Menghitung parameter variasi 5 digit terakhir NIM (241011402572 -> 02572)
function hitungVariasiNIM(nimStr) {
  const bersih = String(nimStr || "241011402572").replace(/\D/g, "");
  const limaTerakhir = bersih.slice(-5).padStart(5, "0");
  const duaTerakhir = Number(bersih.slice(-2));

  // Urutan dari kanan: A (terakhir), B, C, D, E
  const A = Number(limaTerakhir[4]);
  const B = Number(limaTerakhir[3]);
  const C = Number(limaTerakhir[2]);
  const D = Number(limaTerakhir[1]);
  const E = Number(limaTerakhir[0]);

  const aMod3 = A % 3;
  const bMod3 = B % 3;
  const cMod3 = C % 3;
  const dMod2 = D % 2;
  const eMod2 = E % 2;

  return {
    nim: bersih,
    limaTerakhir,
    duaTerakhir,
    seedHarga: duaTerakhir * 100,
    idAwal: "MN-" + String(duaTerakhir).padStart(3, "0"),
    digits: { A, B, C, D, E },
    modulo: { aMod3, bMod3, cMod3, dMod2, eMod2 },
    labelAturan: {
      aturanA: aMod3 === 2 ? "Perubahan mendadak (1 pesanan dibatalkan/dijadwal ulang)" : aMod3 === 1 ? "Keterbatasan sumber daya (-30%)" : "Lonjakan permintaan (+50%)",
      aturanB: bMod3 === 1 ? "Optimalkan waktu (prioritas kecepatan masak)" : bMod3 === 0 ? "Optimalkan biaya" : "Optimalkan pemerataan",
      aturanC: cMod3 === 2 ? "Tenggat lebih pendek (batas waktu dipotong 25%)" : cMod3 === 1 ? "Batas anggaran ketat" : "Pelanggan prioritas",
      aturanD: dMod2 === 0 ? "Urutkan hasil menurut Skor Keputusan (tertinggi ke terendah)" : "Urutkan menurut tingkat risiko",
      aturanE: eMod2 === 0 ? "Sidebar Kiri" : "Sidebar Kanan"
    }
  };
}

// Mengambil katalog aktif dengan menggabungkan resep kustom / menu tambahan pengguna (Soal 07: pengguna memasukkan resep menu)
function getKatalogAktif(input) {
  const kustomMap = input?.resepKustom || {};
  const daftarDasar = KATALOG_MENU.map((m) => {
    const ov = kustomMap[m.id];
    if (!ov) return m;
    const hargaRef = ov.hargaReferensi !== undefined ? Number(ov.hargaReferensi) : m.hargaReferensi;
    return {
      ...m,
      waktuBatchMenit: ov.waktuBatchMenit !== undefined ? Number(ov.waktuBatchMenit) : m.waktuBatchMenit,
      kapasitasBatch: ov.kapasitasBatch !== undefined ? Number(ov.kapasitasBatch) : m.kapasitasBatch,
      hargaReferensi: hargaRef,
      hargaDasar: hargaRef + IDENTITAS_PROYEK.tambahanHargaSeed,
      resep: ov.resep ? { ...m.resep, ...ov.resep } : m.resep
    };
  });

  const tambahan = Array.isArray(input?.menuTambahan) ? input.menuTambahan : [];
  const daftarTambahan = tambahan.map((t, idx) => {
    const hargaRef = Math.max(0, Number(t.hargaReferensi || 18000));
    return {
      id: t.id || ("MN-0" + (84 + idx)),
      nama: String(t.nama || "Menu Kustom Dapur").trim(),
      kategori: t.kategori || "Menu Kustom",
      foto: t.foto || "assets/images/hero-dapur.jpg",
      deskripsi: t.deskripsi || "Resep kustom yang dimasukkan langsung oleh manajer dapur.",
      hargaReferensi: hargaRef,
      seedTambahan: IDENTITAS_PROYEK.tambahanHargaSeed,
      hargaDasar: hargaRef + IDENTITAS_PROYEK.tambahanHargaSeed,
      waktuBatchMenit: Number(t.waktuBatchMenit || 12),
      kapasitasBatch: Number(t.kapasitasBatch || 10),
      tingkatRisiko: 20,
      porsiDefault: Number(t.porsiDefault || 10),
      resep: { B01: 0, B02: 0, B03: 0, B04: 0, B05: 0, B06: 0, B07: 0, ...(t.resep || {}) }
    };
  });

  return [...daftarDasar, ...daftarTambahan];
}

// Fungsi 2: Validasi input simulasi (M16: if/else & loop)
function validasiInputSimulasi(input) {
  const penyebab = [];
  const rekomendasi = [];
  const katalog = getKatalogAktif(input);
  const hargaMinimumPorsi = Math.min(...katalog.map((m) => m.hargaDasar));

  if (typeof input.jumlahPengunjung !== "number" || Number.isNaN(input.jumlahPengunjung) || input.jumlahPengunjung <= 0) {
    penyebab.push("Jumlah pengunjung bernilai " + input.jumlahPengunjung + " (harus bilangan bulat positif lebih dari 0).");
    rekomendasi.push("Masukkan jumlah pengunjung minimal 1 orang (disarankan 20 s.d. 200 pengunjung untuk simulasi restoran).");
  }

  if (typeof input.batasAnggaran !== "number" || Number.isNaN(input.batasAnggaran) || input.batasAnggaran < hargaMinimumPorsi) {
    penyebab.push("Batas anggaran Rp " + Number(input.batasAnggaran || 0).toLocaleString("id-ID") + " berada di bawah harga dasar minimum 1 porsi menu (Rp " + hargaMinimumPorsi.toLocaleString("id-ID") + ").");
    rekomendasi.push("Naikkan batas anggaran minimal Rp " + (hargaMinimumPorsi * Math.max(1, input.jumlahPengunjung || 20)).toLocaleString("id-ID") + " agar mencukupi biaya dasar porsi.");
  }

  if (typeof input.waktuNormalMenit !== "number" || Number.isNaN(input.waktuNormalMenit) || input.waktuNormalMenit < 20) {
    penyebab.push("Batas waktu layanan normal (" + input.waktuNormalMenit + " menit) terlalu singkat untuk proses persiapan dapur (minimal 20 menit).");
    rekomendasi.push("Tetapkan waktu layanan normal minimal 40 s.d. 120 menit karena aturan C mod 3 = 2 akan memotong tenggat sebesar 25%.");
  }

  for (const bahan of BAHAN_BAKU) {
    const nilaiStok = Number(input.stokBahan?.[bahan.id] ?? 0);
    if (Number.isNaN(nilaiStok) || nilaiStok < 0) {
      penyebab.push("Stok bahan " + bahan.nama + " (" + bahan.id + ") bernilai negatif (" + nilaiStok + " " + bahan.satuan + ").");
      rekomendasi.push("Ubah stok " + bahan.nama + " menjadi nilai non-negatif (>= 0 " + bahan.satuan + "), contoh: " + bahan.stokNormal + " " + bahan.satuan + ".");
    }
  }

  for (const menu of katalog) {
    const porsiAktif = Number(input.menuDipilih?.[menu.id] || 0);
    if (porsiAktif <= 0) continue;
    if (Number.isNaN(menu.waktuBatchMenit) || menu.waktuBatchMenit <= 0 || Number.isNaN(menu.kapasitasBatch) || menu.kapasitasBatch <= 0) {
      penyebab.push("Resep menu " + menu.id + " (" + menu.nama + ") memiliki waktu masak atau kapasitas batch <= 0.");
      rekomendasi.push("Pastikan waktu masak dan kapasitas porsi per batch pada resep " + menu.id + " bernilai lebih dari 0.");
    }
    const adaTakaranNegatif = BAHAN_BAKU.some((b) => Number(menu.resep?.[b.id] || 0) < 0);
    if (adaTakaranNegatif) {
      penyebab.push("Resep menu " + menu.id + " mengandung takaran bahan negatif.");
      rekomendasi.push("Isi seluruh takaran komoditas bahan pada resep " + menu.id + " dengan nilai >= 0.");
    }
  }

  const daftarPorsiAktif = Object.entries(input.menuDipilih || {}).filter(([, porsi]) => Number(porsi) > 0);
  if (daftarPorsiAktif.length === 0) {
    penyebab.push("Tidak ada menu restoran yang dipilih atau seluruh porsi bernilai 0.");
    rekomendasi.push("Centang minimal 2 menu pada daftar resep dan isi target porsi lebih dari 0.");
  }

  return {
    valid: penyebab.length === 0,
    penyebab,
    rekomendasi
  };
}

// Fungsi 3: Menghitung skor keputusan untuk setiap menu (B mod 3 = 1: optimalkan waktu, D mod 2 = 0: skor keputusan)
function hitungSkorKeputusanMenu(menu, rasioKecukupanBahan) {
  // Skor kecepatan waktu (0-100): makin cepat waktuBatchMenit, makin tinggi skor
  const skorWaktu = Math.max(15, Math.min(100, Math.round(112 - menu.waktuBatchMenit * 2.1)));
  // Skor efisiensi biaya (0-100): dibandingkan rentang harga dasar Rp 22.200 - Rp 43.200
  const skorBiaya = Math.max(20, Math.min(100, Math.round(100 - ((menu.hargaDasar - 22200) / 21000) * 65)));
  // Skor kapasitas batch (0-100)
  const skorKapasitas = Math.min(100, Math.round((menu.kapasitasBatch / 20) * 100));
  const skorBahan = Math.round(Math.max(0, Math.min(1, rasioKecukupanBahan)) * 100);

  // Bobot: Waktu 40% (prioritas B mod 3 = 1), Bahan 25%, Biaya 20%, Kapasitas 15%
  const skorAkhir = Number(
    (0.40 * skorWaktu + 0.25 * skorBahan + 0.20 * skorBiaya + 0.15 * skorKapasitas).toFixed(1)
  );

  let alasanUrutan = "";
  if (menu.waktuBatchMenit <= 12) {
    alasanUrutan = "Diprioritaskan tinggi (Optimasi Waktu B mod 3 = 1): waktu masak sangat cepat (" + menu.waktuBatchMenit + " mnt/batch) dengan kapasitas " + menu.kapasitasBatch + " porsi.";
  } else if (menu.waktuBatchMenit <= 25) {
    alasanUrutan = "Prioritas menengah: durasi masak moderat (" + menu.waktuBatchMenit + " mnt/batch), cocok sebagai penyeimbang variasi menu.";
  } else {
    alasanUrutan = "Prioritas rendah pada tenggat pendek (C mod 3 = 2): waktu masak lama (" + menu.waktuBatchMenit + " mnt/batch) berisiko melampaui tenggat efektif.";
  }

  return {
    skorWaktu,
    skorBahan,
    skorBiaya,
    skorKapasitas,
    skorKeputusan: skorAkhir,
    alasanUrutan
  };
}

// Fungsi 4: Mengurutkan array menu menurut aturan D mod 2 = 0 (Skor Keputusan tertinggi ke terendah)
function urutkanMenuKeputusan(daftarEvaluasiMenu, dMod2 = 0) {
  const salinan = [...daftarEvaluasiMenu];
  salinan.sort((a, b) => {
    if (dMod2 === 0) {
      if (b.skorKeputusan !== a.skorKeputusan) return b.skorKeputusan - a.skorKeputusan;
      return a.waktuBatchMenit - b.waktuBatchMenit;
    }
    return a.tingkatRisiko - b.tingkatRisiko;
  });
  return salinan;
}

// Fungsi 5: Evaluasi pemakaian bahan, biaya, waktu efektif, dan perubahan mendadak pada suatu kombinasi menu
function evaluasiKombinasiMenu(petaPorsiMenu, input, terapkanGangguan = true) {
  const katalog = getKatalogAktif(input);
  const tenggatEfektifMenit = Number((input.waktuNormalMenit * 0.75).toFixed(1));
  const pemakaianBahan = {};
  for (const b of BAHAN_BAKU) {
    pemakaianBahan[b.id] = 0;
  }

  let totalBiaya = 0;
  let totalPorsiDiminta = 0;
  let totalPorsiTerpenuhi = 0;
  let totalWaktuParalel = 0;
  let infoPerubahanMendadak = null;

  const rincianMenu = [];
  for (const menu of katalog) {
    const porsiAwal = Math.max(0, Math.floor(Number(petaPorsiMenu?.[menu.id] || 0)));
    if (porsiAwal === 0) continue;

    let porsiAktif = porsiAwal;
    let statusGangguan = "Normal";
    let catatanGangguan = "Berjalan sesuai jadwal dapur.";

    // Implementasi A mod 3 = 2: 1 pesanan dibatalkan atau dijadwalkan ulang
    if (terapkanGangguan && input.menuTerdampakId === menu.id) {
      switch (input.modePerubahanMendadak) {
        case "cancel":
          porsiAktif = 0;
          statusGangguan = "Dibatalkan Mendadak (A mod 3 = 2)";
          catatanGangguan = "Pesanan " + porsiAwal + " porsi " + menu.nama + " dibatalkan mendadak; stok bahan dibebaskan untuk menu cepat saji.";
          infoPerubahanMendadak = catatanGangguan;
          break;
        case "reschedule":
          statusGangguan = "Dijadwal Ulang Gelombang 2 (A mod 3 = 2)";
          catatanGangguan = "Pengerjaan " + porsiAwal + " porsi " + menu.nama + " digeser ke gelombang layanan ke-2 (+6 menit transisi tungku).";
          infoPerubahanMendadak = catatanGangguan;
          break;
        default:
          statusGangguan = "Normal";
      }
    }

    const jumlahBatch = porsiAktif > 0 ? Math.ceil(porsiAktif / menu.kapasitasBatch) : 0;
    const tambahanReschedule = statusGangguan.includes("Dijadwal Ulang") ? 6 : 0;
    const durasiMenuMenit = jumlahBatch * menu.waktuBatchMenit + tambahanReschedule;
    const biayaMenu = porsiAktif * menu.hargaDasar;

    // Hitung rasio kecukupan bahan untuk menu ini terhadap stok total
    let rasioMinBahan = 1;
    for (const b of BAHAN_BAKU) {
      const butuh = porsiAktif * (menu.resep[b.id] || 0);
      pemakaianBahan[b.id] += butuh;
      const stokTersedia = Number(input.stokBahan[b.id] || 0);
      if (butuh > 0) {
        const rasio = stokTersedia / butuh;
        if (rasio < rasioMinBahan) rasioMinBahan = rasio;
      }
    }

    const detailSkor = hitungSkorKeputusanMenu(menu, rasioMinBahan);
    totalBiaya += biayaMenu;
    totalPorsiDiminta += porsiAwal;
    totalPorsiTerpenuhi += porsiAktif;

    rincianMenu.push({
      ...menu,
      porsiAwal,
      porsiAktif,
      jumlahBatch,
      durasiMenuMenit,
      biayaMenu,
      statusGangguan,
      catatanGangguan,
      ...detailSkor
    });
  }

  // Dapur memiliki 3 lini kompor paralel: estimasi waktu selesai adalah beban maksimum lini atau rata-rata tertimbang
  const totalMenitSekuensial = rincianMenu.reduce((acc, m) => acc + m.durasiMenuMenit, 0);
  const durasiTerlamaMenu = rincianMenu.reduce((max, m) => Math.max(max, m.durasiMenuMenit), 0);
  totalWaktuParalel = Number(Math.max(durasiTerlamaMenu, totalMenitSekuensial / 2.6).toFixed(1));

  // Evaluasi 7 bahan baku untuk mendeteksi defisit
  const evaluasiBahan = BAHAN_BAKU.map((b) => {
    const tersedia = Number(input.stokBahan[b.id] || 0);
    const dibutuhkan = pemakaianBahan[b.id] || 0;
    const selisih = tersedia - dibutuhkan;
    return {
      ...b,
      tersedia,
      dibutuhkan,
      selisih,
      cukup: selisih >= 0,
      persenPakai: tersedia > 0 ? Math.round((dibutuhkan / tersedia) * 100) : dibutuhkan > 0 ? 999 : 0
    };
  });

  const bahanDefisit = evaluasiBahan.filter((b) => !b.cukup);

  // Tentukan item menu yang tak dapat dipenuhi karena bahan defisit, pembatalan, atau melanggar tenggat
  const itemTakTerpenuhi = [];
  for (const item of rincianMenu) {
    const alasanGagal = [];
    if (item.porsiAwal > 0 && item.porsiAktif === 0) {
      alasanGagal.push("Dibatalkan mendadak (A mod 3 = 2): kehilangan " + item.porsiAwal + " porsi");
    }
    for (const def of bahanDefisit) {
      if ((item.resep[def.id] || 0) > 0 && item.porsiAktif > 0) {
        alasanGagal.push("Defisit " + def.nama + " sebesar " + Math.abs(def.selisih).toLocaleString("id-ID") + " " + def.satuan);
      }
    }
    if (item.durasiMenuMenit > tenggatEfektifMenit) {
      alasanGagal.push("Durasi menu (" + item.durasiMenuMenit + " mnt) melewati Tenggat Efektif (" + tenggatEfektifMenit + " mnt)");
    }
    item.terpenuhi = alasanGagal.length === 0;
    item.alasanTakTerpenuhi = alasanGagal;
    if (alasanGagal.length > 0) {
      itemTakTerpenuhi.push({
        id: item.id,
        nama: item.nama,
        porsiAwal: item.porsiAwal,
        porsiAktif: item.porsiAktif,
        alasan: alasanGagal.join("; ")
      });
    }
  }

  // Evaluasi 4 aturan prioritas eksplisit
  const patuhWaktu = totalWaktuParalel <= tenggatEfektifMenit && rincianMenu.every((m) => m.durasiMenuMenit <= tenggatEfektifMenit);
  const patuhBahan = bahanDefisit.length === 0;
  const patuhAnggaran = totalBiaya <= input.batasAnggaran;
  const patuhKuotaPengunjung = totalPorsiTerpenuhi >= input.jumlahPengunjung;

  const daftarKonflik = [];
  if (!patuhWaktu) {
    daftarKonflik.push({
      prioritas: 1,
      aturan: "Prioritas 1: Tenggat Lebih Pendek & Optimasi Waktu (B mod 3 = 1, C mod 3 = 2)",
      detail: "Estimasi waktu dapur (" + totalWaktuParalel + " menit) melampaui Tenggat Efektif 75% (" + tenggatEfektifMenit + " menit dari waktu normal " + input.waktuNormalMenit + " menit)."
    });
  }
  if (!patuhBahan) {
    daftarKonflik.push({
      prioritas: 2,
      aturan: "Prioritas 2: Ketersediaan Stok Bahan Baku & Perubahan Mendadak (A mod 3 = 2)",
      detail: "Terjadi defisit pada " + bahanDefisit.map((d) => d.nama + " (-" + Math.abs(d.selisih).toLocaleString("id-ID") + " " + d.satuan + ")").join(", ") + "."
    });
  }
  if (!patuhAnggaran) {
    daftarKonflik.push({
      prioritas: 3,
      aturan: "Prioritas 3: Batas Anggaran Operasional (Seed NIM +Rp 7.200)",
      detail: "Total biaya produksi Rp " + totalBiaya.toLocaleString("id-ID") + " melebihi batas anggaran Rp " + input.batasAnggaran.toLocaleString("id-ID") + " (defisit Rp " + (totalBiaya - input.batasAnggaran).toLocaleString("id-ID") + ")."
    });
  }
  if (!patuhKuotaPengunjung) {
    daftarKonflik.push({
      prioritas: 4,
      aturan: "Prioritas 4: Pemenuhan Kuota Porsi Pengunjung",
      detail: "Total porsi aktif (" + totalPorsiTerpenuhi + " porsi) kurang dari target " + input.jumlahPengunjung + " pengunjung (kurang " + (input.jumlahPengunjung - totalPorsiTerpenuhi) + " porsi)."
    });
  }

  const terurut = urutkanMenuKeputusan(rincianMenu, 0);
  const rataSkor = terurut.length > 0
    ? Number((terurut.reduce((s, m) => s + m.skorKeputusan, 0) / terurut.length).toFixed(1))
    : 0;

  return {
    tenggatEfektifMenit,
    totalBiaya,
    selisihAnggaran: input.batasAnggaran - totalBiaya,
    totalPorsiDiminta,
    totalPorsiTerpenuhi,
    totalWaktuParalel,
    infoPerubahanMendadak,
    rincianMenu: terurut,
    evaluasiBahan,
    bahanDefisit,
    itemTakTerpenuhi,
    statusAturan: { patuhWaktu, patuhBahan, patuhAnggaran, patuhKuotaPengunjung },
    daftarKonflik,
    semuaTerpenuhi: patuhWaktu && patuhBahan && patuhAnggaran && patuhKuotaPengunjung && itemTakTerpenuhi.length === 0,
    skorRataSolusi: rataSkor
  };
}

// Helper bersama: mengalokasikan porsi secara seimbang (round-robin 1 batch per putaran) agar stok tidak habis oleh satu menu saja
function alokasikanMenuSeimbang(kandidat, targetPorsi, stokAwal, maksAnggaran, tenggatMenit) {
  const peta = {};
  const sisaStok = { ...stokAwal };
  let sisaPorsi = targetPorsi;
  let sisaAnggaran = maksAnggaran;
  const batasSayurPorsi = targetPorsi > 0 ? Math.max(85, Math.floor((stokAwal.B05 || 0) / targetPorsi) + 10) : Infinity;

  // Batas 12 putaran untuk mencegah infinite loop jika stok/anggaran habis
  for (let putaran = 0; putaran < 12 && sisaPorsi > 0; putaran++) {
    let adaTambahan = false;
    for (const menu of kandidat) {
      if (sisaPorsi <= 0) break;
      const porsiSudah = peta[menu.id] || 0;
      if (putaran >= 1 && (menu.resep.B05 || 0) > batasSayurPorsi) continue;
      let maksBatchPorsi = Math.min(sisaPorsi, menu.kapasitasBatch);

      if (Number.isFinite(tenggatMenit) && menu.waktuBatchMenit > 0) {
        const maksBatchTenggat = Math.floor(tenggatMenit / menu.waktuBatchMenit) * menu.kapasitasBatch;
        maksBatchPorsi = Math.min(maksBatchPorsi, Math.max(0, maksBatchTenggat - porsiSudah));
      }
      if (Number.isFinite(sisaAnggaran)) {
        maksBatchPorsi = Math.min(maksBatchPorsi, Math.floor(sisaAnggaran / menu.hargaDasar));
      }
      for (const b of BAHAN_BAKU) {
        const r = menu.resep[b.id] || 0;
        if (r > 0) maksBatchPorsi = Math.min(maksBatchPorsi, Math.floor((sisaStok[b.id] || 0) / r));
      }

      if (maksBatchPorsi > 0) {
        peta[menu.id] = porsiSudah + maksBatchPorsi;
        sisaPorsi -= maksBatchPorsi;
        if (Number.isFinite(sisaAnggaran)) sisaAnggaran -= maksBatchPorsi * menu.hargaDasar;
        for (const b of BAHAN_BAKU) {
          sisaStok[b.id] = Math.max(0, (sisaStok[b.id] || 0) - maksBatchPorsi * (menu.resep[b.id] || 0));
        }
        adaTambahan = true;
      }
    }
    if (!adaTambahan) break;
  }
  return peta;
}

// Fungsi 6: Membangun 2 alternatif solusi otomatis ketika solusi utama mengalami konflik/keterbatasan
function bangunAlternatifSolusi(input) {
  const katalog = getKatalogAktif(input);
  const targetPorsi = Math.max(1, Math.floor(Number(input.jumlahPengunjung || 80)));
  const tenggatEfektif = Number((Number(input.waktuNormalMenit || 60) * 0.75).toFixed(1));
  const stokTotal = input.stokBahan || {};

  // Alternatif 1: Fast-Track Time & Substitusi Bahan (Fokus Prioritas 1 & 2: patuh tenggat pendek & bebas defisit stok)
  // Urutkan menu cepat berdasarkan kecocokan stok terketat (rasio pemakaian sayuran/daging seimbang + waktu tercepat)
  const kandidatCepat = katalog
    .filter((m) => m.waktuBatchMenit <= Math.min(18, tenggatEfektif) && m.id !== input.menuTerdampakId)
    .sort((a, b) => {
      const penaltiA = (a.resep.B05 > 100 ? 8 : 0) + (a.resep.B01 > 0 && (stokTotal.B01 || 0) < 4000 ? 4 : 0);
      const penaltiB = (b.resep.B05 > 100 ? 8 : 0) + (b.resep.B01 > 0 && (stokTotal.B01 || 0) < 4000 ? 4 : 0);
      if (penaltiA !== penaltiB) return penaltiA - penaltiB;
      return a.waktuBatchMenit - b.waktuBatchMenit || a.hargaDasar - b.hargaDasar;
    });

  const petaAlt1 = alokasikanMenuSeimbang(kandidatCepat, targetPorsi, stokTotal, Infinity, tenggatEfektif);
  const evaluasiAlt1 = evaluasiKombinasiMenu(petaAlt1, input, false);

  // Alternatif 2: Budget-Balanced & Full Visitor Coverage (Fokus Prioritas 3 & 4: hemat anggaran + cukup stok + 100% pengunjung)
  const kandidatHemat = katalog
    .filter((m) => m.id !== input.menuTerdampakId && m.waktuBatchMenit <= Math.min(28, tenggatEfektif))
    .sort((a, b) => a.hargaDasar - b.hargaDasar);

  const kelompokHematUtama = kandidatHemat.slice(0, Math.min(6, kandidatHemat.length));
  let petaAlt2 = alokasikanMenuSeimbang(kelompokHematUtama, targetPorsi, stokTotal, Number(input.batasAnggaran || 0), Infinity);
  const totalTerpenuhiHemat = Object.values(petaAlt2).reduce((s, n) => s + n, 0);
  if (totalTerpenuhiHemat < targetPorsi && kandidatHemat.length > kelompokHematUtama.length) {
    petaAlt2 = alokasikanMenuSeimbang(kandidatHemat, targetPorsi, stokTotal, Number(input.batasAnggaran || 0), Infinity);
  }
  const evaluasiAlt2 = evaluasiKombinasiMenu(petaAlt2, input, false);

  return [
    {
      kode: "ALT-1",
      judul: "Alternatif 1: Fast-Track Waktu & Substitusi Bahan (Prioritas 1 & 2)",
      strategi: "Menghentikan menu lambat (>18 mnt) dan pesanan yang terdampak perubahan mendadak, lalu membagi porsi secara seimbang ke menu cepat saji (8-12 mnt/batch) tanpa defisit bahan.",
      evaluasi: evaluasiAlt1
    },
    {
      kode: "ALT-2",
      judul: "Alternatif 2: Keseimbangan Anggaran & Kuota Pengunjung (Prioritas 3 & 4)",
      strategi: "Memprioritaskan kombinasi menu dengan Harga Dasar terendah (Rp 22.200 - Rp 28.200) secara seimbang agar 100% pengunjung terlayani tanpa melampaui pagu anggaran maupun stok gudang.",
      evaluasi: evaluasiAlt2
    }
  ];
}

// Fungsi 7: Menjalankan siklus lengkap simulasi keputusan restoran
function jalankanSimulasiRestoran(inputMentah) {
  const variasiNIM = hitungVariasiNIM(IDENTITAS_PROYEK.nim);
  const hasilValidasi = validasiInputSimulasi(inputMentah);

  if (!hasilValidasi.valid) {
    return {
      timestamp: new Date().toLocaleString("id-ID"),
      variasiNIM,
      input: inputMentah,
      validasi: hasilValidasi,
      keadaan: "Input Tidak Valid",
      solusiUtama: null,
      alternatif: []
    };
  }

  const solusiUtama = evaluasiKombinasiMenu(inputMentah.menuDipilih, inputMentah, true);
  const alternatif = bangunAlternatifSolusi(inputMentah);
  const keadaan = solusiUtama.semuaTerpenuhi ? "Normal (Optimal)" : "Konflik / Keterbatasan";

  return {
    timestamp: new Date().toLocaleString("id-ID"),
    variasiNIM,
    input: inputMentah,
    validasi: hasilValidasi,
    keadaan,
    solusiUtama,
    alternatif
  };
}
