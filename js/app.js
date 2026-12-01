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

function simpanInputSimulasi(obj) {
  try { localStorage.setItem(STORAGE_KEY_SIMULASI, JSON.stringify(obj)); } catch {}
}

function ringkasResep(resep) {
  return BAHAN_BAKU
    .filter((b) => (resep?.[b.id] || 0) > 0)
    .map((b) => `${b.nama.replace("Daging ", "")}: ${resep[b.id]}`)
    .join(", ");
}

function renderTabelBahanHtml(evaluasiBahan) {
  return `
    <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel pemakaian 4 bahan baku">
      <table>
        <thead>
          <tr><th>Bahan Baku</th><th class="num">Dibutuhkan</th><th class="num">Tersedia</th><th style="min-width:130px;">Pemakaian</th><th class="num">Status</th></tr>
        </thead>
        <tbody>
          ${evaluasiBahan.map((b) => `
            <tr>
              <td><code>${b.id}</code> <strong>${b.nama}</strong></td>
              <td class="num">${b.dibutuhkan} ${b.satuan}</td>
              <td class="num">${b.tersedia} ${b.satuan}</td>
              <td><progress class="${b.cukup ? "" : "defisit"}" value="${Math.min(100, Math.max(0, b.persenPakai))}" max="100" aria-label="Pemakaian ${b.nama}"></progress></td>
              <td class="num">${b.cukup ? `<span class="text-pos">Cukup (${b.persenPakai}%)</span>` : `<span class="text-neg">Defisit -${Math.abs(b.selisih)} ${b.satuan}</span>`}</td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

// 1. Beranda: 5 menu skor tertinggi
function initBeranda() {
  const tbody = document.getElementById("beranda-ringkasan-menu");
  if (!tbody) return;
  const hasil = jalankanSimulasiRestoran(PRESET_SKENARIO.normal);
  const lima = hasil.solusiUtama?.rincianMenu.slice(0, 5) || [];
  tbody.innerHTML = lima.map((m, i) => `
    <tr>
      <td class="num">${i + 1}</td>
      <td><code>${m.id}</code> <strong>${m.nama}</strong></td>
      <td class="num">${m.waktuMenit} mnt</td>
      <td class="num">${formatRupiah(m.hargaDasar)}</td>
      <td class="num"><strong>${m.skorKeputusan}</strong></td>
      <td><span class="status-pill ${m.terpenuhi ? "pill-pos" : "pill-neg"}">${m.terpenuhi ? "Layak" : "Kendala"}</span></td>
    </tr>`).join("");
}

// 2. Katalog: Filter + Sort + Tfoot rata-rata 10 menu
function initKatalog() {
  const tbody = document.getElementById("tbody-katalog-menu");
  const tfoot = document.getElementById("tfoot-katalog-menu");
  const info = document.getElementById("info-jumlah-katalog");
  const inpCari = document.getElementById("filter-cari-menu");
  const selKat = document.getElementById("filter-kategori-menu");
  const selUrut = document.getElementById("filter-urut-menu");
  if (!tbody) return;

  const data = KATALOG_MENU.map((m) => ({ ...m, ...hitungSkorKeputusanMenu(m, true) }));

  function render() {
    const q = (inpCari?.value || "").trim().toLowerCase();
    const kat = selKat?.value || "semua";
    const urut = selUrut?.value || "skor";

    const list = data
      .filter((m) => (!q || m.nama.toLowerCase().includes(q) || m.id.toLowerCase().includes(q)) && (kat === "semua" || m.kategori === kat))
      .sort((a, b) => urut === "waktu" ? a.waktuMenit - b.waktuMenit : urut === "harga" ? a.hargaDasar - b.hargaDasar : urut === "id" ? a.id.localeCompare(b.id) : b.skorKeputusan - a.skorKeputusan);

    if (info) info.textContent = `${list.length} dari ${KATALOG_MENU.length} menu`;
    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;">Tidak ada menu yang cocok.</td></tr>`;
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
        <td class="num">${m.waktuMenit} mnt</td>
        <td>${ringkasResep(m.resep)}</td>
        <td class="num"><strong>${m.skorKeputusan}</strong></td>
      </tr>`).join("");

    if (tfoot) {
      const avgRef = list.reduce((s, m) => s + m.hargaReferensi, 0) / list.length;
      const avgDasar = list.reduce((s, m) => s + m.hargaDasar, 0) / list.length;
      const avgWaktu = (list.reduce((s, m) => s + m.waktuMenit, 0) / list.length).toFixed(1);
      const avgSkor = (list.reduce((s, m) => s + m.skorKeputusan, 0) / list.length).toFixed(1);
      tfoot.innerHTML = `
        <tr>
          <th colspan="3">Rata-rata (${list.length} Menu)</th>
          <th class="num">${formatRupiah(avgRef)}</th>
          <th class="num">+Rp 7.200</th>
          <th class="num">${formatRupiah(avgDasar)}</th>
          <th class="num">${avgWaktu} mnt</th>
          <th>4 Bahan Utama</th>
          <th class="num">${avgSkor}</th>
        </tr>`;
    }
  }

  inpCari?.addEventListener("input", render);
  selKat?.addEventListener("change", render);
  selUrut?.addEventListener("change", render);
  render();
}

// 3. Form Simulasi (M8 + Kelola 1 Panel Resep)
function initSimulasi() {
  const form = document.getElementById("form-simulasi-restoran");
  if (!form) return;

  const wadahStok = document.getElementById("wadah-input-stok");
  const wadahMenu = document.getElementById("wadah-pilihan-menu");
  const selGangguan = document.getElementById("input-menu-terdampak");
  const selResep = document.getElementById("resep-pilih-menu");
  const ringkasan = document.getElementById("ringkasan-hasil-simulasi");

  let awalState = ambilInputTersimpan();
  let menuTambahanAktif = JSON.parse(JSON.stringify(awalState.menuTambahan || []));
  let resepKustomAktif = JSON.parse(JSON.stringify(awalState.resepKustom || {}));

  const syncAria = (el) => { if (el?.matches?.("input, select, textarea")) el.setAttribute("aria-invalid", el.matches(":user-invalid") ? "true" : "false"); };
  form.querySelectorAll("input, select, textarea").forEach(syncAria);
  form.addEventListener("blur", (e) => syncAria(e.target), true);
  form.addEventListener("input", (e) => syncAria(e.target));
  form.addEventListener("invalid", (e) => e.target.setAttribute("aria-invalid", "true"), true);

  if (wadahStok) {
    wadahStok.innerHTML = BAHAN_BAKU.map((b) => `
      <div class="field-group col-3">
        <label for="stok-${b.id}">${b.id} ${b.nama} (${b.satuan}):</label>
        <input type="number" id="stok-${b.id}" value="${b.stokNormal}" required />
      </div>`).join("");
  }

  function renderTabelMenuDanSelect(porsiMap = {}) {
    const katalog = getKatalogAktif({ menuTambahan: menuTambahanAktif, resepKustom: resepKustomAktif });
    if (wadahMenu) {
      wadahMenu.innerHTML = katalog.map((m) => {
        const porsi = porsiMap[m.id] ?? m.porsiDefault;
        const checked = (porsiMap[m.id] || 0) > 0;
        return `
          <tr>
            <td><input type="checkbox" id="chk-${m.id}" ${checked ? "checked" : ""} aria-label="Pilih ${m.nama}" /></td>
            <td><label for="chk-${m.id}" style="cursor:pointer;"><code>${m.id}</code> <strong>${m.nama}</strong></label></td>
            <td class="num">${m.waktuMenit} mnt</td>
            <td class="num">${formatRupiah(m.hargaDasar)}</td>
            <td>${ringkasResep(m.resep)}</td>
            <td class="num"><input type="number" id="porsi-${m.id}" value="${porsi > 0 ? porsi : m.porsiDefault}" min="0" max="300" style="width:76px;" aria-label="Porsi ${m.nama}" /></td>
          </tr>`;
      }).join("");
    }
    const opts = katalog.map((m) => `<option value="${m.id}">${m.id} - ${m.nama} (${m.waktuMenit} mnt)</option>`).join("");
    if (selGangguan) { const v = selGangguan.value; selGangguan.innerHTML = opts; if (v) selGangguan.value = v; }
    if (selResep) { const v = selResep.value; selResep.innerHTML = `<option value="__baru__">+ Tambah Menu Baru</option>` + opts; if (v) selResep.value = v; }
  }

  function muatResepKePanel(id) {
    const katalog = getKatalogAktif({ menuTambahan: menuTambahanAktif, resepKustom: resepKustomAktif });
    const m = katalog.find((x) => x.id === id);
    const namaEl = document.getElementById("resep-nama");
    document.getElementById("resep-harga").value = m ? m.hargaReferensi : 18000;
    document.getElementById("resep-waktu").value = m ? m.waktuMenit : 10;
    document.getElementById("resep-porsi-baru").value = m ? (Number(document.getElementById("porsi-" + m.id)?.value) || m.porsiDefault) : 10;
    if (namaEl) { namaEl.value = m ? m.nama : ""; namaEl.disabled = !!m; }
    for (const b of BAHAN_BAKU) {
      document.getElementById("resep-" + b.id).value = m ? (m.resep[b.id] || 0) : (b.id === "B02" || b.id === "B04" ? 1 : 0);
    }
  }

  function isiForm(preset) {
    menuTambahanAktif = JSON.parse(JSON.stringify(preset.menuTambahan || []));
    resepKustomAktif = JSON.parse(JSON.stringify(preset.resepKustom || {}));
    renderTabelMenuDanSelect(preset.menuDipilih || {});

    document.getElementById("select-preset-skenario").value = preset.kode || "kustom";
    document.getElementById("input-nama-skenario").value = preset.namaSkenario || "Simulasi Kustom";
    document.getElementById("input-pengunjung").value = preset.jumlahPengunjung;
    document.getElementById("input-anggaran").value = preset.batasAnggaran;
    document.getElementById("input-waktu-normal").value = preset.waktuNormalMenit;
    document.getElementById("input-catatan").value = preset.catatanOperasional || "";
    if (selGangguan) selGangguan.value = preset.menuTerdampakId || "MN-076";

    form.querySelectorAll('input[name="modePerubahanMendadak"]').forEach((r) => { r.checked = r.value === (preset.modePerubahanMendadak || "cancel"); });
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
    for (const m of getKatalogAktif({ menuTambahan: menuTambahanAktif, resepKustom: resepKustomAktif })) {
      const chk = document.getElementById("chk-" + m.id)?.checked;
      const p = Number(document.getElementById("porsi-" + m.id)?.value || 0);
      if (chk && p > 0) menuDipilih[m.id] = p;
    }
    const rp = document.getElementById("input-pengunjung")?.value;
    const ra = document.getElementById("input-anggaran")?.value;
    const rw = document.getElementById("input-waktu-normal")?.value;
    return {
      kode: document.getElementById("select-preset-skenario")?.value || "kustom",
      namaSkenario: document.getElementById("input-nama-skenario")?.value || "Simulasi Kustom",
      jumlahPengunjung: rp === "" ? 0 : Number(rp),
      batasAnggaran: ra === "" ? 0 : Number(ra),
      waktuNormalMenit: rw === "" ? 0 : Number(rw),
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
          <div><a href="evaluasi.html" class="btn btn-primary">Buka Detail di Evaluasi</a></div>
        </div>`;
      return;
    }
    const u = hasil.solusiUtama;
    ringkasan.innerHTML = `
      <div class="state-banner ${u.semuaTerpenuhi ? "state-success" : "state-warn"}">
        <strong>Keadaan ${u.semuaTerpenuhi ? "1: Optimal" : "2: Konflik / Keterbatasan"} &mdash; ${hasil.input.namaSkenario}</strong>
        <p>Waktu maks <strong>${u.totalWaktuDapur} / ${u.tenggatEfektifMenit} mnt</strong> &bull; Biaya <strong>${formatRupiah(u.totalBiaya)} / ${formatRupiah(hasil.input.batasAnggaran)}</strong> &bull; Porsi <strong>${u.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung}</strong>.</p>
        <div><a href="evaluasi.html" class="btn btn-accent">Lihat Hasil &amp; 2 Alternatif Solusi</a></div>
      </div>`;
  }

  selResep?.addEventListener("change", (e) => muatResepKePanel(e.target.value));
  document.getElementById("btn-simpan-resep")?.addEventListener("click", () => {
    const target = selResep?.value || "__baru__";
    const resepBaru = {};
    for (const b of BAHAN_BAKU) resepBaru[b.id] = Number(document.getElementById("resep-" + b.id)?.value || 0);
    const hargaReferensi = Number(document.getElementById("resep-harga")?.value || 18000);
    const waktuMenit = Number(document.getElementById("resep-waktu")?.value || 10);
    const porsi = Number(document.getElementById("resep-porsi-baru")?.value || 10);
    const dataSaatIni = bacaForm();

    if (target === "__baru__") {
      const nama = (document.getElementById("resep-nama")?.value || "").trim();
      if (!nama) { document.getElementById("info-simpan-resep").textContent = "Isi nama menu terlebih dahulu."; return; }
      const idBaru = "MN-0" + (82 + menuTambahanAktif.length);
      menuTambahanAktif.push({ id: idBaru, nama, hargaReferensi, waktuMenit, porsiDefault: porsi, resep: resepBaru });
      dataSaatIni.menuDipilih[idBaru] = porsi;
      document.getElementById("info-simpan-resep").textContent = `${idBaru} (${nama}) ditambahkan (+Rp 7.200 Seed).`;
    } else {
      const idx = menuTambahanAktif.findIndex((t) => t.id === target);
      if (idx >= 0) Object.assign(menuTambahanAktif[idx], { hargaReferensi, waktuMenit, resep: resepBaru });
      else resepKustomAktif[target] = { hargaReferensi, waktuMenit, resep: resepBaru };
      dataSaatIni.menuDipilih[target] = porsi;
      document.getElementById("info-simpan-resep").textContent = `Resep ${target} diperbarui.`;
    }
    renderTabelMenuDanSelect(dataSaatIni.menuDipilih);
    jalankan();
  });

  document.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => {
    const p = PRESET_SKENARIO[b.getAttribute("data-preset")];
    if (p) { isiForm(JSON.parse(JSON.stringify(p))); jalankan(); }
  }));
  document.getElementById("select-preset-skenario")?.addEventListener("change", (e) => {
    const p = PRESET_SKENARIO[e.target.value];
    if (p) { isiForm(JSON.parse(JSON.stringify(p))); jalankan(); }
  });
  form.addEventListener("submit", (e) => { e.preventDefault(); jalankan(); ringkasan?.scrollIntoView({ behavior: "smooth" }); });
  let tDebounce;
  form.addEventListener("input", () => { clearTimeout(tDebounce); tDebounce = setTimeout(jalankan, 150); });
  form.addEventListener("change", jalankan);
  form.addEventListener("reset", () => setTimeout(() => { isiForm(JSON.parse(JSON.stringify(PRESET_SKENARIO.normal))); jalankan(); }, 10));

  const qp = new URLSearchParams(window.location.search).get("preset");
  isiForm(qp && PRESET_SKENARIO[qp] ? JSON.parse(JSON.stringify(PRESET_SKENARIO[qp])) : awalState);
  muatResepKePanel("__baru__");
  jalankan();
}

// 4. Evaluasi & Uji 1 Input Dosen
function initEvaluasi() {
  const wadah = document.getElementById("evaluasi-konten-dinamis");
  if (!wadah) return;

  function render(inputData) {
    simpanInputSimulasi(inputData);
    const aktif = document.activeElement;
    const isi = (id, v) => { const el = document.getElementById(id); if (el && aktif !== el) el.value = v; };
    isi("uji-dosen-pengunjung", inputData.jumlahPengunjung);
    isi("uji-dosen-anggaran", inputData.batasAnggaran);
    isi("uji-dosen-waktu", inputData.waktuNormalMenit);
    isi("uji-dosen-sapi", inputData.stokBahan?.B01 ?? 40);

    const hasil = jalankanSimulasiRestoran(inputData);
    if (!hasil.validasi.valid) {
      wadah.innerHTML = `
        <section class="section-block">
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
      ? `<div class="state-banner state-success"><strong>Optimal: Semua 4 aturan prioritas terpenuhi.</strong></div>`
      : u.daftarKonflik.map((k) => `<div class="state-banner state-error"><strong>${k.aturan}</strong><span>${k.detail}</span></div>`).join("");

    wadah.innerHTML = `
      <section class="kpi-strip">
        <div class="kpi-cell"><span class="kpi-label">Keputusan (${hasil.input.namaSkenario})</span><span class="kpi-value">${u.semuaTerpenuhi ? "Optimal" : "Konflik"}</span><span class="kpi-delta ${u.semuaTerpenuhi ? "text-pos" : "text-neg"}">${u.daftarKonflik.length} aturan dilanggar, ${u.itemTakTerpenuhi.length} item gagal</span></div>
        <div class="kpi-cell"><span class="kpi-label">Waktu vs Tenggat (C mod 3 = 2)</span><span class="kpi-value">${u.totalWaktuDapur} / ${u.tenggatEfektifMenit} mnt</span><span class="kpi-delta ${u.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">Normal ${hasil.input.waktuNormalMenit} mnt (-25%)</span></div>
        <div class="kpi-cell"><span class="kpi-label">Biaya vs Anggaran (+7.200)</span><span class="kpi-value">${formatRupiah(u.totalBiaya)}</span><span class="kpi-delta ${u.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">Selisih ${formatRupiah(u.selisihAnggaran)}</span></div>
        <div class="kpi-cell"><span class="kpi-label">Porsi Pengunjung</span><span class="kpi-value">${u.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</span><span class="kpi-delta ${u.statusAturan.patuhKuotaPengunjung ? "text-pos" : "text-neg"}">${u.statusAturan.patuhKuotaPengunjung ? "Kuota terpenuhi" : "Kuota kurang"}</span></div>
      </section>

      <section class="section-block">
        <div class="section-head"><h2>Status Aturan &amp; Gangguan</h2><span class="meta-note">Prioritas P1-P4 &amp; A mod 3 = 2</span></div>
        ${u.infoPerubahanMendadak ? `<div class="state-banner state-warn"><strong>Perubahan Mendadak (A mod 3 = 2):</strong><span>${u.infoPerubahanMendadak}</span></div>` : ""}
        ${konflikHtml}
      </section>

      <section class="section-block">
        <div class="section-head"><h2>Pemakaian 4 Bahan Baku</h2><span class="meta-note">Satuan Porsi</span></div>
        ${renderTabelBahanHtml(u.evaluasiBahan)}
      </section>

      <section class="section-block">
        <div class="section-head"><h2>Item Menu Tak Terpenuhi</h2><span class="status-pill ${u.itemTakTerpenuhi.length === 0 ? "pill-pos" : "pill-neg"}">${u.itemTakTerpenuhi.length} Item Terkendala</span></div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel item gagal">
          <table>
            <thead><tr><th>ID</th><th>Menu</th><th class="num">Diminta</th><th class="num">Aktif</th><th>Penyebab</th></tr></thead>
            <tbody>${u.itemTakTerpenuhi.length === 0 ? `<tr><td colspan="5">Semua menu terpenuhi.</td></tr>` : u.itemTakTerpenuhi.map((it) => `<tr><td><code>${it.id}</code></td><td><strong>${it.nama}</strong></td><td class="num">${it.porsiAwal}</td><td class="num">${it.porsiAktif}</td><td class="text-neg">${it.alasan}</td></tr>`).join("")}</tbody>
          </table>
        </div>
      </section>

      <section class="section-block">
        <div class="section-head"><h2>Urutan Skor Keputusan (D mod 2 = 0)</h2><span class="meta-note">B mod 3 = 1: Optimalkan Waktu</span></div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel urutan skor keputusan">
          <table>
            <thead><tr><th class="num">No</th><th>ID &amp; Menu</th><th class="num">Porsi</th><th class="num">Subtotal</th><th class="num">Durasi</th><th class="num">Skor</th><th>Alasan Urutan</th></tr></thead>
            <tbody>${u.rincianMenu.map((m, i) => `<tr><td class="num">${i + 1}</td><td><code>${m.id}</code> <strong>${m.nama}</strong><br><span class="meta-note">${m.statusGangguan}</span></td><td class="num">${m.porsiAktif}</td><td class="num">${formatRupiah(m.biayaMenu)}</td><td class="num">${m.durasiMenuMenit} mnt</td><td class="num"><strong>${m.skorKeputusan}</strong></td><td><span class="status-pill ${m.terpenuhi ? "pill-pos" : "pill-neg"}">${m.terpenuhi ? "Layak" : "Kendala"}</span> ${m.alasanUrutan}</td></tr>`).join("")}</tbody>
          </table>
        </div>
      </section>

      <section class="section-block" id="evaluasi-alternatif">
        <div class="section-head"><h2>Perbandingan 2 Alternatif Solusi</h2><span class="meta-note">Solusi Utama vs Alternatif 1 &amp; 2</span></div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel 2 alternatif solusi">
          <table>
            <thead><tr><th>Indikator</th><th>Solusi Utama</th><th>${alt1.judul}</th><th>${alt2.judul}</th></tr></thead>
            <tbody>
              <tr><td><strong>Strategi</strong></td><td>Input awal + gangguan <code>${hasil.input.menuTerdampakId}</code>.</td><td>${alt1.strategi}</td><td>${alt2.strategi}</td></tr>
              <tr><td><strong>Kombinasi Menu</strong></td><td>${u.rincianMenu.map((m) => `${m.id} (${m.porsiAktif}p)`).join(", ")}</td><td>${alt1.evaluasi.rincianMenu.map((m) => `${m.id} (${m.porsiAktif}p)`).join(", ")}</td><td>${alt2.evaluasi.rincianMenu.map((m) => `${m.id} (${m.porsiAktif}p)`).join(", ")}</td></tr>
              <tr><td><strong>Waktu vs ${u.tenggatEfektifMenit} mnt</strong></td><td class="${u.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">${u.totalWaktuDapur} mnt</td><td class="${alt1.evaluasi.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">${alt1.evaluasi.totalWaktuDapur} mnt</td><td class="${alt2.evaluasi.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">${alt2.evaluasi.totalWaktuDapur} mnt</td></tr>
              <tr><td><strong>Stok 4 Bahan</strong></td><td>${u.bahanDefisit.length === 0 ? "Cukup" : "Defisit " + u.bahanDefisit.length}</td><td>${alt1.evaluasi.bahanDefisit.length === 0 ? "100% Cukup" : "Defisit"}</td><td>${alt2.evaluasi.bahanDefisit.length === 0 ? "100% Cukup" : "Defisit"}</td></tr>
              <tr><td><strong>Total Biaya</strong></td><td class="${u.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">${formatRupiah(u.totalBiaya)}</td><td class="${alt1.evaluasi.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">${formatRupiah(alt1.evaluasi.totalBiaya)}</td><td class="${alt2.evaluasi.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">${formatRupiah(alt2.evaluasi.totalBiaya)}</td></tr>
              <tr><td><strong>Porsi (Target ${hasil.input.jumlahPengunjung})</strong></td><td><strong>${u.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td><td><strong>${alt1.evaluasi.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td><td><strong>${alt2.evaluasi.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td></tr>
            </tbody>
          </table>
        </div>
      </section>`;
  }

  document.querySelectorAll("[data-eval-preset]").forEach((b) => b.addEventListener("click", () => {
    const p = PRESET_SKENARIO[b.getAttribute("data-eval-preset")];
    if (p) render(JSON.parse(JSON.stringify(p)));
  }));

  const terapkanDosen = () => {
    const cur = ambilInputTersimpan();
    const num = (id, fb) => { const el = document.getElementById(id); return !el ? fb : el.value === "" ? 0 : Number.isFinite(Number(el.value)) ? Number(el.value) : fb; };
    cur.namaSkenario = "Uji Dosen (Input Diubah)";
    cur.jumlahPengunjung = num("uji-dosen-pengunjung", cur.jumlahPengunjung);
    cur.batasAnggaran = num("uji-dosen-anggaran", cur.batasAnggaran);
    cur.waktuNormalMenit = num("uji-dosen-waktu", cur.waktuNormalMenit);
    cur.stokBahan = { ...(cur.stokBahan || {}), B01: num("uji-dosen-sapi", 40) };
    render(cur);
  };

  document.getElementById("btn-terapkan-uji-dosen")?.addEventListener("click", terapkanDosen);
  let td;
  ["uji-dosen-pengunjung", "uji-dosen-anggaran", "uji-dosen-waktu", "uji-dosen-sapi"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => { clearTimeout(td); td = setTimeout(terapkanDosen, 180); });
  });
  document.getElementById("btn-reset-evaluasi")?.addEventListener("click", () => render(JSON.parse(JSON.stringify(PRESET_SKENARIO.konflik))));

  render(ambilInputTersimpan());
}

document.addEventListener("DOMContentLoaded", () => {
  initBeranda();
  initKatalog();
  initSimulasi();
  initEvaluasi();
});
