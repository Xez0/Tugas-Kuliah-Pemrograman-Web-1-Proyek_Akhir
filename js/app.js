const STORAGE_KEY_SIMULASI = "restodecide_72_simulasi_aktif";

function formatRupiah(angka) {
  const n = Number(angka || 0);
  return (n < 0 ? "-" : "") + "Rp " + Math.abs(Math.round(n)).toLocaleString("id-ID");
}

function ambilInputTersimpan() {
  try {
    const mentah = localStorage.getItem(STORAGE_KEY_SIMULASI);
    if (mentah) return JSON.parse(mentah);
  } catch {}
  return JSON.parse(JSON.stringify(PRESET_SKENARIO.normal));
}

function simpanInputSimulasi(inputObj) {
  try {
    localStorage.setItem(STORAGE_KEY_SIMULASI, JSON.stringify(inputObj));
  } catch {}
}

function ringkasResep(resep) {
  return BAHAN_BAKU
    .filter((b) => (resep?.[b.id] || 0) > 0)
    .map((b) => `${b.labelPendek}: ${resep[b.id]}${b.satuan}`)
    .join(", ");
}

function renderTabelBahanHtml(evaluasiBahan, labelAria) {
  return `
    <div class="table-wrap" tabindex="0" role="region" aria-label="${labelAria}">
      <table>
        <thead>
          <tr>
            <th>Kode &amp; Bahan Baku</th>
            <th class="num">Dibutuhkan</th>
            <th class="num">Tersedia</th>
            <th style="min-width: 140px;">Kapasitas Terpakai</th>
            <th class="num">Status Stok</th>
          </tr>
        </thead>
        <tbody>
          ${evaluasiBahan.map((b) => {
            const pct = Math.min(100, Math.max(0, b.persenPakai));
            const status = b.cukup
              ? `<span class="text-pos">Cukup (${b.persenPakai}%)</span>`
              : `<span class="text-neg">Defisit -${Math.abs(b.selisih).toLocaleString("id-ID")} ${b.satuan}</span>`;
            return `
              <tr>
                <td><code>${b.id}</code> <strong>${b.nama}</strong></td>
                <td class="num">${b.dibutuhkan.toLocaleString("id-ID")} ${b.satuan}</td>
                <td class="num">${b.tersedia.toLocaleString("id-ID")} ${b.satuan}</td>
                <td><progress class="${b.cukup ? "" : "defisit"}" value="${pct}" max="100" aria-label="Pemakaian ${b.nama}: ${b.persenPakai}%"></progress></td>
                <td class="num">${status}</td>
              </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>`;
}

// Halaman 1: Beranda ringkas 5 menu teratas
function initBeranda() {
  const tbody = document.getElementById("beranda-ringkasan-menu");
  if (!tbody) return;
  const hasil = jalankanSimulasiRestoran(PRESET_SKENARIO.normal);
  const lima = hasil.solusiUtama?.rincianMenu.slice(0, 5) || [];
  tbody.innerHTML = lima.map((m, i) => `
    <tr>
      <td class="num">${i + 1}</td>
      <td><code>${m.id}</code> <strong>${m.nama}</strong></td>
      <td class="num">${m.waktuBatchMenit} mnt</td>
      <td class="num">${formatRupiah(m.hargaDasar)}</td>
      <td class="num"><strong>${m.skorKeputusan.toFixed(1)}</strong></td>
      <td><span class="status-pill ${m.terpenuhi ? "pill-pos" : "pill-neg"}">${m.terpenuhi ? "Terpenuhi" : "Terkendala"}</span></td>
    </tr>`).join("");
}

// Halaman 3: Data & Katalog 12 Menu (Filter + Urut + Tfoot Dinamis)
function initKatalog() {
  const tbody = document.getElementById("tbody-katalog-menu");
  const tfoot = document.getElementById("tfoot-katalog-menu");
  const info = document.getElementById("info-jumlah-katalog");
  const inpCari = document.getElementById("filter-cari-menu");
  const selKat = document.getElementById("filter-kategori-menu");
  const selUrut = document.getElementById("filter-urut-menu");
  if (!tbody) return;

  const olah = KATALOG_MENU.map((m) => ({ ...m, ...hitungSkorKeputusanMenu(m, 1) }));

  function render() {
    const q = (inpCari?.value || "").trim().toLowerCase();
    const kat = selKat?.value || "semua";
    const urut = selUrut?.value || "skor";

    let list = olah.filter((m) => {
      const cocokQ = !q || m.nama.toLowerCase().includes(q) || m.id.toLowerCase().includes(q);
      const cocokK = kat === "semua" || m.kategori === kat;
      return cocokQ && cocokK;
    });

    list.sort((a, b) => {
      if (urut === "waktu") return a.waktuBatchMenit - b.waktuBatchMenit;
      if (urut === "harga") return a.hargaDasar - b.hargaDasar;
      if (urut === "id") return a.id.localeCompare(b.id);
      return b.skorKeputusan - a.skorKeputusan;
    });

    if (info) info.textContent = `Menampilkan ${list.length} dari ${KATALOG_MENU.length} menu`;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="10" style="text-align:center;">Tidak ada menu yang cocok dengan pencarian.</td></tr>`;
      if (tfoot) tfoot.innerHTML = "";
      return;
    }

    tbody.innerHTML = list.map((m) => `
      <tr>
        <td><code>${m.id}</code></td>
        <td><strong>${m.nama}</strong></td>
        <td><span class="cat-pill">${m.kategori}</span></td>
        <td class="num">${formatRupiah(m.hargaReferensi)}</td>
        <td class="num">+Rp 7.200</td>
        <td class="num"><strong>${formatRupiah(m.hargaDasar)}</strong></td>
        <td class="num">${m.waktuBatchMenit} mnt</td>
        <td class="num">${m.kapasitasBatch} porsi</td>
        <td>${ringkasResep(m.resep)}</td>
        <td class="num"><strong>${m.skorKeputusan.toFixed(1)}</strong></td>
      </tr>`).join("");

    if (tfoot) {
      const avgRef = list.reduce((s, m) => s + m.hargaReferensi, 0) / list.length;
      const avgDasar = list.reduce((s, m) => s + m.hargaDasar, 0) / list.length;
      const avgWaktu = (list.reduce((s, m) => s + m.waktuBatchMenit, 0) / list.length).toFixed(1);
      const avgKap = (list.reduce((s, m) => s + m.kapasitasBatch, 0) / list.length).toFixed(1);
      const avgSkor = (list.reduce((s, m) => s + m.skorKeputusan, 0) / list.length).toFixed(1);
      tfoot.innerHTML = `
        <tr>
          <th colspan="3">Rata-rata (${list.length} Menu Ditampilkan)</th>
          <th class="num">${formatRupiah(avgRef)}</th>
          <th class="num">+Rp 7.200</th>
          <th class="num">${formatRupiah(avgDasar)}</th>
          <th class="num">${avgWaktu} mnt</th>
          <th class="num">${avgKap} porsi</th>
          <th>7 Komoditas Dapur</th>
          <th class="num">${avgSkor}</th>
        </tr>`;
    }
  }

  inpCari?.addEventListener("input", render);
  selKat?.addEventListener("change", render);
  selUrut?.addEventListener("change", render);
  render();
}

// Halaman 5: Form Simulasi Lengkap (M8 + Kelola 1 Panel Resep)
function initSimulasi() {
  const form = document.getElementById("form-simulasi-restoran");
  if (!form) return;

  const wadahStok = document.getElementById("wadah-input-stok");
  const wadahMenu = document.getElementById("wadah-pilihan-menu");
  const selGangguan = document.getElementById("input-menu-terdampak");
  const selResep = document.getElementById("resep-pilih-menu");
  const ringkasan = document.getElementById("ringkasan-hasil-simulasi");

  let stateSimulasi = ambilInputTersimpan();
  let menuTambahanAktif = JSON.parse(JSON.stringify(stateSimulasi.menuTambahan || []));
  let resepKustomAktif = JSON.parse(JSON.stringify(stateSimulasi.resepKustom || {}));

  // Sinkronisasi aria-invalid pasca-interaksi (:user-invalid)
  const syncAria = (el) => {
    if (!el?.matches?.("input, select, textarea")) return;
    el.setAttribute("aria-invalid", el.matches(":user-invalid") ? "true" : "false");
  };
  form.querySelectorAll("input, select, textarea").forEach(syncAria);
  form.addEventListener("blur", (e) => syncAria(e.target), true);
  form.addEventListener("input", (e) => syncAria(e.target));
  form.addEventListener("invalid", (e) => e.target.setAttribute("aria-invalid", "true"), true);

  if (wadahStok) {
    wadahStok.innerHTML = BAHAN_BAKU.map((b) => `
      <div class="field-group col-3">
        <label for="stok-${b.id}">${b.id} ${b.labelPendek} (${b.satuan}):</label>
        <input type="number" id="stok-${b.id}" value="${b.stokNormal}" step="100" required />
      </div>`).join("");
  }

  function renderPilihanMenuDanSelect(targetPorsi = {}) {
    const katalog = getKatalogAktif({ menuTambahan: menuTambahanAktif, resepKustom: resepKustomAktif });
    if (wadahMenu) {
      wadahMenu.innerHTML = katalog.map((m) => {
        const p = targetPorsi[m.id] ?? m.porsiDefault;
        const checked = targetPorsi[m.id] > 0;
        return `
          <div class="choice-item">
            <div class="choice-main">
              <input type="checkbox" id="chk-${m.id}" ${checked ? "checked" : ""} />
              <div>
                <label for="chk-${m.id}"><code>${m.id}</code> ${m.nama}</label>
                <div class="field-hint">${formatRupiah(m.hargaDasar)} &bull; ${m.waktuBatchMenit} mnt &bull; ${ringkasResep(m.resep)}</div>
              </div>
            </div>
            <input type="number" id="porsi-${m.id}" value="${p > 0 ? p : m.porsiDefault}" min="0" max="300" style="width: 78px;" aria-label="Porsi ${m.nama}" />
          </div>`;
      }).join("");
    }
    const opsiMenu = katalog.map((m) => `<option value="${m.id}">${m.id} - ${m.nama} (${m.waktuBatchMenit} mnt)</option>`).join("");
    if (selGangguan) {
      const lama = selGangguan.value;
      selGangguan.innerHTML = opsiMenu;
      if (lama) selGangguan.value = lama;
    }
    if (selResep) {
      const lama = selResep.value;
      selResep.innerHTML = `<option value="__baru__">+ Tambah Resep Menu Baru</option>` + opsiMenu;
      if (lama) selResep.value = lama;
    }
  }

  function muatResepKePanel(menuId) {
    const katalog = getKatalogAktif({ menuTambahan: menuTambahanAktif, resepKustom: resepKustomAktif });
    const menu = katalog.find((m) => m.id === menuId);
    const namaEl = document.getElementById("resep-nama");
    document.getElementById("resep-harga").value = menu ? menu.hargaReferensi : 18000;
    document.getElementById("resep-waktu").value = menu ? menu.waktuBatchMenit : 10;
    document.getElementById("resep-kapasitas").value = menu ? menu.kapasitasBatch : 12;
    document.getElementById("resep-porsi-baru").value = menu ? (Number(document.getElementById("porsi-" + menu.id)?.value) || menu.porsiDefault) : 10;
    if (namaEl) {
      namaEl.value = menu ? menu.nama : "";
      namaEl.disabled = !!menu;
    }
    for (const b of BAHAN_BAKU) {
      document.getElementById("resep-" + b.id).value = menu ? (menu.resep[b.id] || 0) : (b.id === "B02" ? 100 : b.id === "B04" ? 180 : 0);
    }
  }

  function isiForm(preset) {
    menuTambahanAktif = JSON.parse(JSON.stringify(preset.menuTambahan || []));
    resepKustomAktif = JSON.parse(JSON.stringify(preset.resepKustom || {}));
    renderPilihanMenuDanSelect(preset.menuDipilih || {});

    document.getElementById("select-preset-skenario").value = preset.kode || "kustom";
    document.getElementById("input-nama-skenario").value = preset.namaSkenario || "Simulasi Kustom";
    document.getElementById("input-pengunjung").value = preset.jumlahPengunjung;
    document.getElementById("input-anggaran").value = preset.batasAnggaran;
    document.getElementById("input-waktu-normal").value = preset.waktuNormalMenit;
    document.getElementById("input-catatan").value = preset.catatanOperasional || "";
    if (selGangguan) selGangguan.value = preset.menuTerdampakId || "MN-076";

    form.querySelectorAll('input[name="modePerubahanMendadak"]').forEach((r) => {
      r.checked = r.value === (preset.modePerubahanMendadak || "cancel");
    });
    for (const b of BAHAN_BAKU) {
      const el = document.getElementById("stok-" + b.id);
      if (el) el.value = preset.stokBahan?.[b.id] ?? b.stokNormal;
    }
  }

  function bacaForm() {
    const stokBahan = {};
    for (const b of BAHAN_BAKU) {
      const raw = document.getElementById("stok-" + b.id)?.value;
      stokBahan[b.id] = raw === "" || raw === undefined ? 0 : Number(raw);
    }
    const menuDipilih = {};
    const katalog = getKatalogAktif({ menuTambahan: menuTambahanAktif, resepKustom: resepKustomAktif });
    for (const m of katalog) {
      const chk = document.getElementById("chk-" + m.id)?.checked;
      const porsi = Number(document.getElementById("porsi-" + m.id)?.value || 0);
      if (chk && porsi > 0) menuDipilih[m.id] = porsi;
    }
    const rawP = document.getElementById("input-pengunjung")?.value;
    const rawA = document.getElementById("input-anggaran")?.value;
    const rawW = document.getElementById("input-waktu-normal")?.value;
    return {
      kode: document.getElementById("select-preset-skenario")?.value || "kustom",
      namaSkenario: document.getElementById("input-nama-skenario")?.value || "Simulasi Kustom",
      jumlahPengunjung: rawP === "" ? 0 : Number(rawP),
      batasAnggaran: rawA === "" ? 0 : Number(rawA),
      waktuNormalMenit: rawW === "" ? 0 : Number(rawW),
      modePerubahanMendadak: form.querySelector('input[name="modePerubahanMendadak"]:checked')?.value || "cancel",
      menuTerdampakId: selGangguan?.value || "MN-076",
      catatanOperasional: document.getElementById("input-catatan")?.value || "",
      stokBahan,
      menuDipilih,
      resepKustom: resepKustomAktif,
      menuTambahan: menuTambahanAktif
    };
  }

  function jalankan() {
    const data = bacaForm();
    simpanInputSimulasi(data);
    const hasil = jalankanSimulasiRestoran(data);
    if (!ringkasan) return;

    if (!hasil.validasi.valid) {
      ringkasan.innerHTML = `
        <div class="state-banner state-error" role="alert">
          <strong>Keadaan 3: Input Tidak Valid (${hasil.input.namaSkenario})</strong>
          <ul class="styled-list">${hasil.validasi.penyebab.map((p) => `<li><strong>Penyebab:</strong> ${p}</li>`).join("")}</ul>
          <strong>Rekomendasi Perbaikan:</strong>
          <ol class="styled-list">${hasil.validasi.rekomendasi.map((r) => `<li>${r}</li>`).join("")}</ol>
          <div><a href="evaluasi.html" class="btn btn-primary">Lihat Detail di Evaluasi</a></div>
        </div>`;
      return;
    }

    const u = hasil.solusiUtama;
    ringkasan.innerHTML = `
      <div class="state-banner ${u.semuaTerpenuhi ? "state-success" : "state-warn"}">
        <strong>Keadaan ${u.semuaTerpenuhi ? "1: Optimal (Semua Aturan Terpenuhi)" : "2: Konflik / Keterbatasan"} &mdash; ${hasil.input.namaSkenario}</strong>
        <p>Waktu paralel <strong>${u.totalWaktuParalel} / ${u.tenggatEfektifMenit} mnt</strong> &bull; Biaya <strong>${formatRupiah(u.totalBiaya)} / ${formatRupiah(hasil.input.batasAnggaran)}</strong> &bull; Porsi <strong>${u.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung}</strong>.</p>
        <div><a href="evaluasi.html" class="btn btn-accent">Lihat Evaluasi &amp; 2 Alternatif Solusi</a></div>
      </div>`;
  }

  selResep?.addEventListener("change", (e) => muatResepKePanel(e.target.value));

  document.getElementById("btn-simpan-resep")?.addEventListener("click", () => {
    const targetId = selResep?.value || "__baru__";
    const resepBaru = {};
    for (const b of BAHAN_BAKU) {
      resepBaru[b.id] = Number(document.getElementById("resep-" + b.id)?.value || 0);
    }
    const hargaRef = Number(document.getElementById("resep-harga")?.value || 18000);
    const waktu = Number(document.getElementById("resep-waktu")?.value || 10);
    const kap = Number(document.getElementById("resep-kapasitas")?.value || 12);
    const porsi = Number(document.getElementById("resep-porsi-baru")?.value || 10);
    const dataSaatIni = bacaForm();

    if (targetId === "__baru__") {
      const nama = (document.getElementById("resep-nama")?.value || "").trim();
      if (!nama) {
        document.getElementById("info-simpan-resep").textContent = "Masukkan nama menu baru terlebih dahulu.";
        return;
      }
      const idBaru = "MN-0" + (84 + menuTambahanAktif.length);
      menuTambahanAktif.push({ id: idBaru, nama, hargaReferensi: hargaRef, waktuBatchMenit: waktu, kapasitasBatch: kap, porsiDefault: porsi, resep: resepBaru });
      dataSaatIni.menuDipilih[idBaru] = porsi;
      document.getElementById("info-simpan-resep").textContent = `Menu ${idBaru} (${nama}) ditambahkan (+Rp 7.200 Seed NIM).`;
    } else {
      const idxTambahan = menuTambahanAktif.findIndex((t) => t.id === targetId);
      if (idxTambahan >= 0) {
        Object.assign(menuTambahanAktif[idxTambahan], { hargaReferensi: hargaRef, waktuBatchMenit: waktu, kapasitasBatch: kap, resep: resepBaru });
      } else {
        resepKustomAktif[targetId] = { hargaReferensi: hargaRef, waktuBatchMenit: waktu, kapasitasBatch: kap, resep: resepBaru };
      }
      dataSaatIni.menuDipilih[targetId] = porsi;
      document.getElementById("info-simpan-resep").textContent = `Resep ${targetId} berhasil diperbarui.`;
    }

    renderPilihanMenuDanSelect(dataSaatIni.menuDipilih);
    jalankan();
  });

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PRESET_SKENARIO[btn.getAttribute("data-preset")];
      if (p) { isiForm(JSON.parse(JSON.stringify(p))); jalankan(); }
    });
  });

  document.getElementById("select-preset-skenario")?.addEventListener("change", (e) => {
    const p = PRESET_SKENARIO[e.target.value];
    if (p) { isiForm(JSON.parse(JSON.stringify(p))); jalankan(); }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    jalankan();
    ringkasan?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  let timer;
  form.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(jalankan, 150); });
  form.addEventListener("change", jalankan);
  form.addEventListener("reset", () => {
    setTimeout(() => {
      isiForm(JSON.parse(JSON.stringify(PRESET_SKENARIO.normal)));
      jalankan();
    }, 10);
  });

  const qPreset = new URLSearchParams(window.location.search).get("preset");
  const awal = (qPreset && PRESET_SKENARIO[qPreset]) ? JSON.parse(JSON.stringify(PRESET_SKENARIO[qPreset])) : stateSimulasi;
  isiForm(awal);
  muatResepKePanel("__baru__");
  jalankan();
}

// Halaman 6: Hasil Evaluasi, 2 Alternatif & Panel Uji Dosen
function initEvaluasi() {
  const wadah = document.getElementById("evaluasi-konten-dinamis");
  if (!wadah) return;

  function renderDariInput(inputData) {
    simpanInputSimulasi(inputData);
    const aktifEl = document.activeElement;
    const syncField = (id, val) => {
      const el = document.getElementById(id);
      if (el && aktifEl !== el) el.value = val;
    };
    syncField("uji-dosen-pengunjung", inputData.jumlahPengunjung);
    syncField("uji-dosen-anggaran", inputData.batasAnggaran);
    syncField("uji-dosen-waktu", inputData.waktuNormalMenit);
    syncField("uji-dosen-sapi", inputData.stokBahan?.B01 ?? 2800);

    const hasil = jalankanSimulasiRestoran(inputData);
    if (!hasil.validasi.valid) {
      wadah.innerHTML = `
        <section class="panel">
          <div class="state-banner state-error" role="alert">
            <strong>Keadaan 3: Input Tidak Valid (${hasil.input.namaSkenario})</strong>
            <ul class="styled-list">${hasil.validasi.penyebab.map((p) => `<li><strong>Penyebab:</strong> ${p}</li>`).join("")}</ul>
            <strong>Rekomendasi Perbaikan:</strong>
            <ol class="styled-list">${hasil.validasi.rekomendasi.map((r) => `<li>${r}</li>`).join("")}</ol>
          </div>
        </section>`;
      return;
    }

    const u = hasil.solusiUtama;
    const [alt1, alt2] = hasil.alternatif;
    const konflikHtml = u.daftarKonflik.length === 0
      ? `<div class="state-banner state-success"><strong>Semua 4 Aturan Prioritas Terpenuhi (Optimal).</strong></div>`
      : u.daftarKonflik.map((k) => `<div class="state-banner state-error"><strong>${k.aturan}</strong><span>${k.detail}</span></div>`).join("");

    wadah.innerHTML = `
      <section class="kpi-strip">
        <div class="kpi-cell">
          <span class="kpi-label">Status (${hasil.input.namaSkenario})</span>
          <span class="kpi-value">${u.semuaTerpenuhi ? "Optimal" : "Konflik"}</span>
          <span class="kpi-delta ${u.semuaTerpenuhi ? "text-pos" : "text-neg"}">${u.daftarKonflik.length} aturan dilanggar, ${u.itemTakTerpenuhi.length} menu terkendala</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">Waktu vs Tenggat (C mod 3 = 2)</span>
          <span class="kpi-value">${u.totalWaktuParalel} / ${u.tenggatEfektifMenit} mnt</span>
          <span class="kpi-delta ${u.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">Normal ${hasil.input.waktuNormalMenit} mnt dipotong 25%</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">Biaya vs Anggaran (+7.200)</span>
          <span class="kpi-value">${formatRupiah(u.totalBiaya)}</span>
          <span class="kpi-delta ${u.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">Selisih ${formatRupiah(u.selisihAnggaran)} dari ${formatRupiah(hasil.input.batasAnggaran)}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">Porsi Pengunjung</span>
          <span class="kpi-value">${u.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</span>
          <span class="kpi-delta ${u.statusAturan.patuhKuotaPengunjung ? "text-pos" : "text-neg"}">Skor rata-rata: ${u.skorRataSolusi}</span>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h2>Evaluasi Aturan &amp; Perubahan Mendadak</h2><span class="meta-note">Prioritas P1-P4 &amp; A mod 3 = 2</span></div>
        ${u.infoPerubahanMendadak ? `<div class="state-banner state-warn"><strong>Perubahan Mendadak (A mod 3 = 2):</strong><span>${u.infoPerubahanMendadak}</span></div>` : ""}
        ${konflikHtml}
      </section>

      <section class="panel">
        <div class="panel-head"><h2>Pemakaian 7 Bahan Baku Gudang</h2><span class="meta-note">Progress Native</span></div>
        ${renderTabelBahanHtml(u.evaluasiBahan, "Tabel pemakaian 7 bahan baku")}
      </section>

      <section class="panel">
        <div class="panel-head"><h2>Item Menu Tak Terpenuhi</h2><span class="status-pill ${u.itemTakTerpenuhi.length === 0 ? "pill-pos" : "pill-neg"}">${u.itemTakTerpenuhi.length} Item Terkendala</span></div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel item menu tak terpenuhi">
          <table>
            <thead><tr><th>ID</th><th>Menu</th><th class="num">Diminta</th><th class="num">Aktif</th><th>Penyebab</th></tr></thead>
            <tbody>
              ${u.itemTakTerpenuhi.length === 0
                ? `<tr><td colspan="5">Seluruh menu dapat dipenuhi tanpa kendala.</td></tr>`
                : u.itemTakTerpenuhi.map((it) => `<tr><td><code>${it.id}</code></td><td><strong>${it.nama}</strong></td><td class="num">${it.porsiAwal}</td><td class="num">${it.porsiAktif}</td><td class="text-neg">${it.alasan}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h2>Urutan Skor Keputusan Menu</h2><span class="meta-note">D mod 2 = 0 &amp; B mod 3 = 1</span></div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel urutan skor keputusan">
          <table>
            <thead><tr><th class="num">No</th><th>ID &amp; Menu</th><th class="num">Porsi</th><th class="num">Biaya</th><th class="num">Durasi</th><th class="num">Skor</th><th>Alasan Urutan</th></tr></thead>
            <tbody>
              ${u.rincianMenu.map((m, i) => `
                <tr>
                  <td class="num">${i + 1}</td>
                  <td><code>${m.id}</code> <strong>${m.nama}</strong><br><span class="meta-note">${m.statusGangguan}</span></td>
                  <td class="num">${m.porsiAktif} (${m.jumlahBatch}b)</td>
                  <td class="num">${formatRupiah(m.biayaMenu)}</td>
                  <td class="num">${m.durasiMenuMenit} mnt</td>
                  <td class="num"><strong>${m.skorKeputusan.toFixed(1)}</strong></td>
                  <td><span class="status-pill ${m.terpenuhi ? "pill-pos" : "pill-neg"}">${m.terpenuhi ? "Layak" : "Terkendala"}</span> ${m.alasanUrutan}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="panel" id="evaluasi-alternatif">
        <div class="panel-head"><h2>Perbandingan 2 Alternatif Solusi</h2><span class="meta-note">Alternatif Pemulihan</span></div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel perbandingan 2 alternatif solusi">
          <table>
            <thead><tr><th>Indikator</th><th>Solusi Utama</th><th>${alt1.judul}</th><th>${alt2.judul}</th></tr></thead>
            <tbody>
              <tr><td><strong>Strategi</strong></td><td>Sesuai input &amp; efek gangguan <code>${hasil.input.menuTerdampakId}</code>.</td><td>${alt1.strategi}</td><td>${alt2.strategi}</td></tr>
              <tr><td><strong>Kombinasi Menu</strong></td><td>${u.rincianMenu.map((m) => `${m.id} (${m.porsiAktif}p)`).join(", ")}</td><td>${alt1.evaluasi.rincianMenu.map((m) => `${m.id} (${m.porsiAktif}p)`).join(", ")}</td><td>${alt2.evaluasi.rincianMenu.map((m) => `${m.id} (${m.porsiAktif}p)`).join(", ")}</td></tr>
              <tr><td><strong>Waktu vs ${u.tenggatEfektifMenit} mnt</strong></td><td class="${u.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">${u.totalWaktuParalel} mnt</td><td class="${alt1.evaluasi.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">${alt1.evaluasi.totalWaktuParalel} mnt</td><td class="${alt2.evaluasi.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">${alt2.evaluasi.totalWaktuParalel} mnt</td></tr>
              <tr><td><strong>Stok 7 Bahan</strong></td><td>${u.bahanDefisit.length === 0 ? "Cukup" : "Defisit " + u.bahanDefisit.length}</td><td>${alt1.evaluasi.bahanDefisit.length === 0 ? "100% Cukup" : "Defisit " + alt1.evaluasi.bahanDefisit.length}</td><td>${alt2.evaluasi.bahanDefisit.length === 0 ? "100% Cukup" : "Defisit " + alt2.evaluasi.bahanDefisit.length}</td></tr>
              <tr><td><strong>Total Biaya</strong></td><td class="${u.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">${formatRupiah(u.totalBiaya)}</td><td class="${alt1.evaluasi.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">${formatRupiah(alt1.evaluasi.totalBiaya)}</td><td class="${alt2.evaluasi.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">${formatRupiah(alt2.evaluasi.totalBiaya)}</td></tr>
              <tr><td><strong>Porsi (Target ${hasil.input.jumlahPengunjung})</strong></td><td><strong>${u.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td><td><strong>${alt1.evaluasi.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td><td><strong>${alt2.evaluasi.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td></tr>
            </tbody>
          </table>
        </div>
      </section>`;
  }

  document.querySelectorAll("[data-eval-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PRESET_SKENARIO[btn.getAttribute("data-eval-preset")];
      if (p) renderDariInput(JSON.parse(JSON.stringify(p)));
    });
  });

  const terapkanUjiDosen = () => {
    const saatIni = ambilInputTersimpan();
    const baca = (id, fb) => {
      const el = document.getElementById(id);
      if (!el) return fb;
      if (el.value === "") return 0;
      const n = Number(el.value);
      return Number.isFinite(n) ? n : fb;
    };
    saatIni.namaSkenario = "Uji Konsistensi Dosen (Input Diubah Langsung)";
    saatIni.jumlahPengunjung = baca("uji-dosen-pengunjung", saatIni.jumlahPengunjung);
    saatIni.batasAnggaran = baca("uji-dosen-anggaran", saatIni.batasAnggaran);
    saatIni.waktuNormalMenit = baca("uji-dosen-waktu", saatIni.waktuNormalMenit);
    saatIni.stokBahan = { ...(saatIni.stokBahan || {}), B01: baca("uji-dosen-sapi", 2800) };
    renderDariInput(saatIni);
  };

  document.getElementById("btn-terapkan-uji-dosen")?.addEventListener("click", terapkanUjiDosen);
  let timerDosen;
  ["uji-dosen-pengunjung", "uji-dosen-anggaran", "uji-dosen-waktu", "uji-dosen-sapi"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => {
      clearTimeout(timerDosen);
      timerDosen = setTimeout(terapkanUjiDosen, 180);
    });
  });
  document.getElementById("btn-reset-evaluasi")?.addEventListener("click", () => {
    renderDariInput(JSON.parse(JSON.stringify(PRESET_SKENARIO.konflik)));
  });

  renderDariInput(ambilInputTersimpan());
}

document.addEventListener("DOMContentLoaded", () => {
  initBeranda();
  initKatalog();
  initSimulasi();
  initEvaluasi();
});
