// Fungsi 1: Hitung 5 digit terakhir NIM (241011402572 -> 02572) & Seed 72
function hitungVariasiNIM(nim) {
  const teks = String(nim || "241011402572").replace(/\D/g, "");
  const lima = teks.slice(-5).padStart(5, "0");
  const A = Number(lima[4]); // 2 -> 2 mod 3 = 2 (Perubahan mendadak)
  const B = Number(lima[3]); // 7 -> 7 mod 3 = 1 (Optimalkan waktu + alasan)
  const C = Number(lima[2]); // 5 -> 5 mod 3 = 2 (Tenggat lebih pendek -25%)
  const D = Number(lima[1]); // 2 -> 2 mod 2 = 0 (Urut menurut skor keputusan)
  const E = Number(lima[0]); // 0 -> 0 mod 2 = 0 (Sidebar kiri)
  return {
    nim: teks,
    limaTerakhir: lima,
    seed: Number(teks.slice(-2)),
    digits: { A, B, C, D, E },
    modulo: { aMod3: A % 3, bMod3: B % 3, cMod3: C % 3, dMod2: D % 2, eMod2: E % 2 }
  };
}

// Fungsi 2: Gabungkan katalog bawaan dengan resep yang diubah/ditambahkan pengguna
function getKatalogAktif(input) {
  const kustom = input?.resepKustom || {};
  const daftarDasar = KATALOG_MENU.map((m) => {
    const ubah = kustom[m.id];
    if (!ubah) return m;
    const hargaRef = Number(ubah.hargaReferensi ?? m.hargaReferensi);
    return {
      ...m,
      waktuMenit: Number(ubah.waktuMenit ?? m.waktuMenit),
      hargaReferensi: hargaRef,
      hargaDasar: hargaRef + IDENTITAS_PROYEK.tambahanHargaSeed,
      resep: { ...m.resep, ...(ubah.resep || {}) }
    };
  });

  const tambahan = (input?.menuTambahan || []).map((t, idx) => {
    const hargaRef = Number(t.hargaReferensi || 18000);
    return {
      id: t.id || ("MN-0" + (82 + idx)),
      nama: String(t.nama || "Menu Kustom").trim(),
      kategori: "Kustom",
      hargaReferensi: hargaRef,
      seedTambahan: IDENTITAS_PROYEK.tambahanHargaSeed,
      hargaDasar: hargaRef + IDENTITAS_PROYEK.tambahanHargaSeed,
      waktuMenit: Number(t.waktuMenit || 10),
      porsiDefault: Number(t.porsiDefault || 10),
      resep: { B01: 0, B02: 0, B03: 0, B04: 0, ...(t.resep || {}) }
    };
  });

  return [...daftarDasar, ...tambahan];
}

// Fungsi 3: Validasi seluruh input batas (Keadaan 3: Input Tidak Valid)
function validasiInputSimulasi(input) {
  const penyebab = [];
  const rekomendasi = [];
  const katalog = getKatalogAktif(input);
  const hargaMin = Math.min(...katalog.map((m) => m.hargaDasar));

  if (!Number.isFinite(input.jumlahPengunjung) || input.jumlahPengunjung <= 0) {
    penyebab.push(`Jumlah pengunjung bernilai ${input.jumlahPengunjung} (harus > 0).`);
    rekomendasi.push("Isi jumlah pengunjung minimal 1 orang (contoh: 80).");
  }
  if (!Number.isFinite(input.batasAnggaran) || input.batasAnggaran < hargaMin) {
    penyebab.push(`Anggaran Rp ${Number(input.batasAnggaran || 0).toLocaleString("id-ID")} di bawah harga 1 porsi termurah (Rp ${hargaMin.toLocaleString("id-ID")}).`);
    rekomendasi.push(`Naikkan anggaran minimal Rp ${(hargaMin * Math.max(1, input.jumlahPengunjung || 20)).toLocaleString("id-ID")}.`);
  }
  if (!Number.isFinite(input.waktuNormalMenit) || input.waktuNormalMenit < 20) {
    penyebab.push(`Waktu layanan normal (${input.waktuNormalMenit} menit) terlalu singkat (minimal 20 menit).`);
    rekomendasi.push("Tetapkan waktu normal minimal 40 menit agar tenggat efektif 75% mencukupi proses masak.");
  }

  for (const b of BAHAN_BAKU) {
    const stok = Number(input.stokBahan?.[b.id] ?? 0);
    if (!Number.isFinite(stok) || stok < 0) {
      penyebab.push(`Stok ${b.nama} (${b.id}) bernilai negatif (${stok}).`);
      rekomendasi.push(`Ubah stok ${b.nama} menjadi nilai >= 0 (contoh: ${b.stokNormal}).`);
    }
  }

  let menuAktif = 0;
  for (const m of katalog) {
    const p = Number(input.menuDipilih?.[m.id] || 0);
    if (p > 0) {
      menuAktif++;
      if (!Number.isFinite(m.waktuMenit) || m.waktuMenit <= 0) {
        penyebab.push(`Waktu masak resep ${m.id} harus lebih dari 0 menit.`);
        rekomendasi.push(`Atur waktu masak ${m.id} minimal 1 menit.`);
      }
      if (BAHAN_BAKU.some((b) => Number(m.resep?.[b.id] || 0) < 0)) {
        penyebab.push(`Takaran bahan resep ${m.id} tidak boleh negatif.`);
        rekomendasi.push(`Periksa takaran resep ${m.id} agar bernilai >= 0.`);
      }
    }
  }
  if (menuAktif === 0) {
    penyebab.push("Belum ada menu yang dipilih (atau semua target porsi bernilai 0).");
    rekomendasi.push("Centang minimal 1 menu dengan target porsi > 0.");
  }

  return { valid: penyebab.length === 0, penyebab, rekomendasi };
}

// Fungsi 4: Hitung skor keputusan sederhana (B mod 3 = 1: optimalkan waktu, D mod 2 = 0: skor tertinggi)
function hitungSkorKeputusanMenu(menu, bahanCukup = true) {
  let skor = 100 - menu.waktuMenit - Math.round((menu.hargaDasar - 22200) / 1000);
  if (!bahanCukup) skor -= 20;
  skor = Math.max(10, Math.min(100, skor));

  const alasanUrutan = menu.waktuMenit <= 15
    ? `Cepat (${menu.waktuMenit} mnt, B mod 3 = 1) & efisien.`
    : menu.waktuMenit <= 25
    ? `Durasi sedang (${menu.waktuMenit} mnt), cocok penyeimbang.`
    : `Lambat (${menu.waktuMenit} mnt), berisiko lewati tenggat pendek.`;

  return { skorKeputusan: skor, alasanUrutan };
}

// Fungsi 5: Evaluasi lengkap 1 kombinasi menu, stok 4 bahan, perubahan mendadak & 4 aturan
function evaluasiKombinasiMenu(petaPorsi, input, terapkanGangguan = true) {
  const katalog = getKatalogAktif(input);
  const tenggatEfektifMenit = Number((input.waktuNormalMenit * 0.75).toFixed(1));
  const pemakaian = { B01: 0, B02: 0, B03: 0, B04: 0 };

  let totalBiaya = 0;
  let totalPorsiDiminta = 0;
  let totalPorsiTerpenuhi = 0;
  let infoPerubahanMendadak = null;
  const rincian = [];

  for (const menu of katalog) {
    const porsiAwal = Math.max(0, Math.floor(Number(petaPorsi?.[menu.id] || 0)));
    if (porsiAwal === 0) continue;

    let porsiAktif = porsiAwal;
    let statusGangguan = "Normal";

    // Aturan A mod 3 = 2: 1 pesanan mengalami pembatalan atau penjadwalan ulang
    if (terapkanGangguan && input.menuTerdampakId === menu.id) {
      switch (input.modePerubahanMendadak) {
        case "cancel":
          porsiAktif = 0;
          statusGangguan = "Dibatalkan (A mod 3 = 2)";
          infoPerubahanMendadak = `${porsiAwal} porsi ${menu.nama} (${menu.id}) dibatalkan mendadak.`;
          break;
        case "reschedule":
          statusGangguan = "Jadwal Ulang (+5 mnt)";
          infoPerubahanMendadak = `${porsiAwal} porsi ${menu.nama} (${menu.id}) dijadwalkan ulang (+5 menit).`;
          break;
      }
    }

    const tambahan = statusGangguan.includes("Jadwal Ulang") ? 5 : 0;
    const durasiMenuMenit = porsiAktif > 0 ? menu.waktuMenit + tambahan : 0;
    const biayaMenu = porsiAktif * menu.hargaDasar;

    for (const b of BAHAN_BAKU) {
      pemakaian[b.id] += porsiAktif * (menu.resep[b.id] || 0);
    }

    totalBiaya += biayaMenu;
    totalPorsiDiminta += porsiAwal;
    totalPorsiTerpenuhi += porsiAktif;

    rincian.push({ ...menu, porsiAwal, porsiAktif, durasiMenuMenit, biayaMenu, statusGangguan });
  }

  // Evaluasi kecukupan 4 bahan baku
  const evaluasiBahan = BAHAN_BAKU.map((b) => {
    const tersedia = Number(input.stokBahan?.[b.id] || 0);
    const dibutuhkan = pemakaian[b.id];
    const selisih = tersedia - dibutuhkan;
    return {
      ...b,
      tersedia,
      dibutuhkan,
      selisih,
      cukup: selisih >= 0,
      persenPakai: tersedia > 0 ? Math.round((dibutuhkan / tersedia) * 100) : dibutuhkan > 0 ? 100 : 0
    };
  });
  const bahanDefisit = evaluasiBahan.filter((b) => !b.cukup);

  // Hitung skor akhir, deteksi item gagal & urutkan menurut Skor Keputusan (D mod 2 = 0)
  const itemTakTerpenuhi = [];
  for (const item of rincian) {
    const alasan = [];
    if (item.porsiAwal > 0 && item.porsiAktif === 0) alasan.push(`Dibatalkan mendadak (${item.porsiAwal} porsi hilang)`);
    for (const d of bahanDefisit) {
      if ((item.resep[d.id] || 0) > 0 && item.porsiAktif > 0) alasan.push(`Defisit ${d.nama} (-${Math.abs(d.selisih)} ${d.satuan})`);
    }
    if (item.durasiMenuMenit > tenggatEfektifMenit) alasan.push(`Durasi ${item.durasiMenuMenit} mnt > tenggat ${tenggatEfektifMenit} mnt`);

    const cukupBahanItem = !bahanDefisit.some((d) => (item.resep[d.id] || 0) > 0);
    Object.assign(item, hitungSkorKeputusanMenu(item, cukupBahanItem));
    item.terpenuhi = alasan.length === 0;
    if (alasan.length > 0) {
      itemTakTerpenuhi.push({ id: item.id, nama: item.nama, porsiAwal: item.porsiAwal, porsiAktif: item.porsiAktif, alasan: alasan.join("; ") });
    }
  }

  rincian.sort((a, b) => b.skorKeputusan - a.skorKeputusan || a.waktuMenit - b.waktuMenit);

  const totalWaktuDapur = rincian.reduce((maks, m) => Math.max(maks, m.durasiMenuMenit), 0);
  const patuhWaktu = totalWaktuDapur <= tenggatEfektifMenit;
  const patuhBahan = bahanDefisit.length === 0;
  const patuhAnggaran = totalBiaya <= input.batasAnggaran;
  const patuhKuota = totalPorsiTerpenuhi >= input.jumlahPengunjung;

  const daftarKonflik = [];
  if (!patuhWaktu) daftarKonflik.push({ aturan: "Prioritas 1 — Tenggat Waktu (C mod 3 = 2)", detail: `Durasi dapur ${totalWaktuDapur} mnt melampaui tenggat ${tenggatEfektifMenit} mnt.` });
  if (!patuhBahan) daftarKonflik.push({ aturan: "Prioritas 2 — Stok 4 Bahan (A mod 3 = 2)", detail: bahanDefisit.map((d) => `${d.nama} kurang ${Math.abs(d.selisih)} porsi`).join(", ") + "." });
  if (!patuhAnggaran) daftarKonflik.push({ aturan: "Prioritas 3 — Batas Anggaran", detail: `Biaya Rp ${totalBiaya.toLocaleString("id-ID")} melampaui batas Rp ${input.batasAnggaran.toLocaleString("id-ID")}.` });
  if (!patuhKuota) daftarKonflik.push({ aturan: "Prioritas 4 — Kuota Pengunjung", detail: `Hanya ${totalPorsiTerpenuhi} dari ${input.jumlahPengunjung} porsi terpenuhi.` });

  return {
    tenggatEfektifMenit,
    totalWaktuDapur,
    totalBiaya,
    selisihAnggaran: input.batasAnggaran - totalBiaya,
    totalPorsiDiminta,
    totalPorsiTerpenuhi,
    infoPerubahanMendadak,
    rincianMenu: rincian,
    evaluasiBahan,
    bahanDefisit,
    itemTakTerpenuhi,
    statusAturan: { patuhWaktu, patuhBahan, patuhAnggaran, patuhKuotaPengunjung: patuhKuota },
    daftarKonflik,
    semuaTerpenuhi: patuhWaktu && patuhBahan && patuhAnggaran && patuhKuota && itemTakTerpenuhi.length === 0
  };
}

// Helper: alokasikan porsi ke daftar kandidat (dibatasi maks 25% target per menu dulu agar variasi terjaga)
function alokasiMenuSederhana(kandidat, targetPorsi, stokAwal, maksAnggaran) {
  const peta = {};
  const sisa = { ...stokAwal };
  let butuh = targetPorsi;
  let dana = maksAnggaran;

  for (const batasMenu of [Math.max(10, Math.ceil(targetPorsi / 4)), targetPorsi]) {
    for (const m of kandidat) {
      if (butuh <= 0) break;
      const sudah = peta[m.id] || 0;
      const ruangMenu = batasMenu - sudah;
      if (ruangMenu <= 0) continue;

      let maksStok = butuh;
      for (const b of BAHAN_BAKU) {
        if ((m.resep[b.id] || 0) > 0) maksStok = Math.min(maksStok, Math.floor((sisa[b.id] || 0) / m.resep[b.id]));
      }
      const tambah = Math.min(butuh, ruangMenu, maksStok, Number.isFinite(dana) ? Math.floor(dana / m.hargaDasar) : butuh);
      if (tambah > 0) {
        peta[m.id] = sudah + tambah;
        butuh -= tambah;
        if (Number.isFinite(dana)) dana -= tambah * m.hargaDasar;
        for (const b of BAHAN_BAKU) sisa[b.id] -= tambah * (m.resep[b.id] || 0);
      }
    }
  }
  return peta;
}

// Fungsi 6: Bangkitkan 2 Alternatif Solusi secara langsung
function bangunAlternatifSolusi(input) {
  const katalog = getKatalogAktif(input);
  const target = Math.max(1, Math.floor(Number(input.jumlahPengunjung || 80)));
  const tenggat = input.waktuNormalMenit * 0.75;
  const stok = input.stokBahan || {};

  // Alternatif 1 (Prioritas 1 & 2): menu tercepat bebas bahan kritis
  const bahanKritis = new Set(BAHAN_BAKU.filter((b) => (stok[b.id] || 0) < 20).map((b) => b.id));
  const kandidatCepat = katalog
    .filter((m) => m.waktuMenit <= tenggat && m.id !== input.menuTerdampakId && !BAHAN_BAKU.some((b) => bahanKritis.has(b.id) && m.resep[b.id] > 0))
    .sort((a, b) => a.waktuMenit - b.waktuMenit);

  // Alternatif 2 (Prioritas 3 & 4): menu termurah agar muat anggaran & target pengunjung
  const kandidatHemat = katalog
    .filter((m) => m.id !== input.menuTerdampakId)
    .sort((a, b) => a.hargaDasar - b.hargaDasar);

  const petaAlt1 = alokasiMenuSederhana(kandidatCepat.length ? kandidatCepat : kandidatHemat, target, stok, Infinity);
  const petaAlt2 = alokasiMenuSederhana(kandidatHemat, target, stok, Number(input.batasAnggaran || Infinity));

  return [
    {
      kode: "ALT-1",
      judul: "Alternatif 1: Cepat & Aman Stok (Prioritas 1 & 2)",
      strategi: "Mengalihkan ke menu masak cepat tanpa memakai bahan stok kritis agar tepat waktu dan bebas defisit.",
      evaluasi: evaluasiKombinasiMenu(petaAlt1, input, false)
    },
    {
      kode: "ALT-2",
      judul: "Alternatif 2: Hemat Anggaran & Kuota (Prioritas 3 & 4)",
      strategi: "Memprioritaskan menu dengan Harga Dasar terendah agar seluruh pengunjung terlayani tanpa melebihi anggaran.",
      evaluasi: evaluasiKombinasiMenu(petaAlt2, input, false)
    }
  ];
}

// Fungsi 7: Titik masuk simulasi penuh
function jalankanSimulasiRestoran(input) {
  const validasi = validasiInputSimulasi(input);
  if (!validasi.valid) {
    return { variasiNIM: hitungVariasiNIM(IDENTITAS_PROYEK.nim), input, validasi, solusiUtama: null, alternatif: [] };
  }
  return {
    variasiNIM: hitungVariasiNIM(IDENTITAS_PROYEK.nim),
    input,
    validasi,
    solusiUtama: evaluasiKombinasiMenu(input.menuDipilih, input, true),
    alternatif: bangunAlternatifSolusi(input)
  };
}
