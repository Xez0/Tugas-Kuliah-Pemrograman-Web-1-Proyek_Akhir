const STORAGE_KEY_SIMULASI = "restodecide_72_simulasi_aktif";

function formatRupiah(angka) {
  const n = Number(angka || 0);
  return (n < 0 ? "-" : "") + "Rp " + Math.abs(Math.round(n)).toLocaleString("id-ID");
}

function formatUntungRugi(angka) {
  const n = Number(angka || 0);
  return (n >= 0 ? "+" : "-") + "Rp " + Math.abs(Math.round(n)).toLocaleString("id-ID");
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

// 0. Navigasi Popover Responsif (<= 960px topbar, > 960px sidebar kiri)
function initResponsiveNav() {
  const btn = document.getElementById("btn-nav-toggle");
  const nav = document.getElementById("nav-menu");
  if (!btn || !nav) return;

  const hasPopover = Object.hasOwn(HTMLElement.prototype, "popover");
  const mq = window.matchMedia("(max-width: 960px)");

  const sync = () => {
    if (mq.matches) {
      if (hasPopover) nav.setAttribute("popover", "auto");
    } else {
      nav.removeAttribute("popover");
      btn.setAttribute("aria-expanded", "false");
    }
  };

  nav.addEventListener("toggle", (e) => btn.setAttribute("aria-expanded", e.newState === "open" ? "true" : "false"));
  mq.addEventListener("change", sync);
  sync();
}

// 1. Beranda: 5 menu skor tertinggi
function initBeranda() {
  const tbody = document.getElementById("beranda-ringkasan-menu");
  if (!tbody) return;
  const hasil = jalankanSimulasiRestoran(PRESET_SKENARIO.normal);
  const lima = hasil.solusiUtama?.rincianMenu.slice(0, 5) || [];
  tbody.innerHTML = lima.map((m, i) => `
    <tr>
      <td class="num" data-label="No">${i + 1}</td>
      <td data-label="Menu"><code>${m.id}</code> <strong>${m.nama}</strong></td>
      <td class="num" data-label="Waktu">${m.waktuMenit} mnt</td>
      <td class="num" data-label="Modal (+7.200)">${formatRupiah(m.hargaDasar)}</td>
      <td class="num" data-label="Skor"><strong>${m.skorKeputusan}</strong></td>
      <td data-label="Status"><span class="status-pill ${m.terpenuhi ? "pill-pos" : "pill-neg"}">${m.terpenuhi ? "Layak" : "Kendala"}</span></td>
    </tr>`).join("");
}

// 2. Katalog: Filter, Urut, Modal/Jual/Margin & Tfoot rata-rata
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
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">Tidak ada menu yang cocok.</td></tr>`;
      if (tfoot) tfoot.innerHTML = "";
      return;
    }

    tbody.innerHTML = list.map((m) => `
      <tr>
        <td data-label="ID"><code>${m.id}</code></td>
        <td data-label="Menu & Resep"><strong>${m.nama}</strong><div class="field-hint">${ringkasResep(m.resep)}</div></td>
        <td data-label="Kategori"><span class="cat-pill">${m.kategori}</span></td>
        <td class="num" data-label="Modal (+7.200)"><strong>${formatRupiah(m.hargaDasar)}</strong><div class="field-hint">Ref ${formatRupiah(m.hargaReferensi)}</div></td>
        <td class="num" data-label="Jual & Margin"><strong>${formatRupiah(m.hargaJual)}</strong><div class="field-hint text-pos">+${formatRupiah(m.marginPorsi)}</div></td>
        <td class="num" data-label="Waktu">${m.waktuMenit} mnt</td>
        <td class="num" data-label="Skor"><strong>${m.skorKeputusan}</strong></td>
      </tr>`).join("");

    if (tfoot) {
      const avgRef = list.reduce((s, m) => s + m.hargaReferensi, 0) / list.length;
      const avgDasar = list.reduce((s, m) => s + m.hargaDasar, 0) / list.length;
      const avgJual = list.reduce((s, m) => s + m.hargaJual, 0) / list.length;
      const avgMargin = list.reduce((s, m) => s + m.marginPorsi, 0) / list.length;
      const avgWaktu = (list.reduce((s, m) => s + m.waktuMenit, 0) / list.length).toFixed(1);
      const avgSkor = (list.reduce((s, m) => s + m.skorKeputusan, 0) / list.length).toFixed(1);
      tfoot.innerHTML = `
        <tr>
          <th class="tfoot-summary" colspan="3">Rata-rata (${list.length} Menu)</th>
          <th class="num" data-label="Rata Modal"><strong>${formatRupiah(avgDasar)}</strong><div class="field-hint">Ref ${formatRupiah(avgRef)}</div></th>
          <th class="num" data-label="Rata Jual"><strong>${formatRupiah(avgJual)}</strong><div class="field-hint text-pos">+${formatRupiah(avgMargin)}</div></th>
          <th class="num" data-label="Rata Waktu">${avgWaktu} mnt</th>
          <th class="num" data-label="Rata Skor">${avgSkor}</th>
        </tr>`;
    }
  }

  inpCari?.addEventListener("input", render);
  selKat?.addEventListener("change", render);
  selUrut?.addEventListener("change", render);
  render();
}

// 3. Form Simulasi Ringkas (M8 + Kapasitas + Kelola Resep)
function initSimulasi() {
  const form = document.getElementById("form-simulasi-restoran");
  if (!form) return;

  const wadahStok = document.getElementById("wadah-input-stok");
  const wadahMenu = document.getElementById("wadah-pilihan-menu");
  const selGangguan = document.getElementById("input-menu-terdampak");
  const selResep = document.getElementById("resep-pilih-menu");
  const ringkasan = document.getElementById("ringkasan-hasil-simulasi");

  let awalState = ambilInputTersimpan();
  let kodeAktif = awalState.kode || "normal";
  let menuTambahanAktif = JSON.parse(JSON.stringify(awalState.menuTambahan || []));
  let resepKustomAktif = JSON.parse(JSON.stringify(awalState.resepKustom || {}));

  const syncAria = (el) => { if (el?.matches?.("input, select, textarea")) el.setAttribute("aria-invalid", el.matches(":user-invalid") ? "true" : "false"); };
  form.querySelectorAll("input, select, textarea").forEach(syncAria);
  form.addEventListener("blur", (e) => syncAria(e.target), true);
  form.addEventListener("input", (e) => syncAria(e.target));
  form.addEventListener("invalid", (e) => e.target.setAttribute("aria-invalid", "true"), true);

  if (wadahStok) {
    wadahStok.innerHTML = BAHAN_BAKU.map((b) => `
      <div class="field-group">
        <label for="stok-${b.id}">Stok ${b.nama} (${b.id}):</label>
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
            <td class="sim-chk"><input type="checkbox" id="chk-${m.id}" ${checked ? "checked" : ""} aria-label="Pilih ${m.nama}" /></td>
            <td class="sim-name"><label for="chk-${m.id}" style="cursor:pointer;"><code>${m.id}</code> <strong>${m.nama}</strong></label><div class="field-hint">${m.waktuMenit} menit</div></td>
            <td class="sim-meta"><strong>Modal ${formatRupiah(m.hargaDasar)}</strong> &bull; Jual ${formatRupiah(m.hargaJual)}<div class="field-hint">${ringkasResep(m.resep)}</div></td>
            <td class="num sim-qty"><input type="number" id="porsi-${m.id}" value="${porsi > 0 ? porsi : m.porsiDefault}" min="0" max="300" style="width:74px;" aria-label="Porsi ${m.nama}" /></td>
          </tr>`;
      }).join("");
    }
    const opts = katalog.map((m) => `<option value="${m.id}">${m.id} - ${m.nama}</option>`).join("");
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
    kodeAktif = preset.kode || "kustom";
    menuTambahanAktif = JSON.parse(JSON.stringify(preset.menuTambahan || []));
    resepKustomAktif = JSON.parse(JSON.stringify(preset.resepKustom || {}));
    renderTabelMenuDanSelect(preset.menuDipilih || {});

    document.getElementById("input-nama-skenario").value = preset.namaSkenario || "Simulasi Kustom";
    document.getElementById("input-kapasitas").value = preset.kapasitasKursi ?? IDENTITAS_PROYEK.kapasitasDefault;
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
    const rk = document.getElementById("input-kapasitas")?.value;
    const rp = document.getElementById("input-pengunjung")?.value;
    const ra = document.getElementById("input-anggaran")?.value;
    const rw = document.getElementById("input-waktu-normal")?.value;
    return {
      kode: kodeAktif,
      namaSkenario: document.getElementById("input-nama-skenario")?.value || "Simulasi Kustom",
      kapasitasKursi: rk === "" ? 0 : Number(rk),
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
        </div>`;
      return;
    }
    const u = hasil.solusiUtama;
    const infoPenuh = u.kelebihanPengunjung > 0
      ? `Penuh (+${u.kelebihanPengunjung} tamu melebihi ${u.kapasitasKursi} kursi)`
      : `Kursi ${hasil.input.jumlahPengunjung}/${u.kapasitasKursi}`;
    ringkasan.innerHTML = `
      <div class="state-banner ${u.semuaTerpenuhi ? "state-success" : "state-warn"}">
        <strong>Keadaan ${u.semuaTerpenuhi ? "1: Optimal" : "2: Konflik / Restoran Penuh"} &mdash; ${hasil.input.namaSkenario}</strong>
        <span>${infoPenuh} &bull; Waktu <strong>${u.totalWaktuDapur}/${u.tenggatEfektifMenit} mnt</strong> &bull; Modal <strong>${formatRupiah(u.totalBiaya)}/${formatRupiah(hasil.input.batasAnggaran)}</strong> &bull; Estimasi ${u.untungRugiBersih >= 0 ? "Untung" : "Rugi"} <strong>${formatUntungRugi(u.untungRugiBersih)}</strong>.</span>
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
      menuTambahanAktif.push({ id: idBaru, nama, hargaReferensi, hargaJual: hargaReferensi + 15200, waktuMenit, porsiDefault: porsi, resep: resepBaru });
      dataSaatIni.menuDipilih[idBaru] = porsi;
      document.getElementById("info-simpan-resep").textContent = `${idBaru} (${nama}) ditambahkan.`;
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
  form.addEventListener("submit", (e) => { e.preventDefault(); jalankan(); ringkasan?.scrollIntoView({ behavior: "smooth" }); });
  let tDebounce;
  form.addEventListener("input", () => { kodeAktif = "kustom"; clearTimeout(tDebounce); tDebounce = setTimeout(jalankan, 150); });
  form.addEventListener("change", () => { kodeAktif = "kustom"; jalankan(); });
  form.addEventListener("reset", () => setTimeout(() => { isiForm(JSON.parse(JSON.stringify(PRESET_SKENARIO.normal))); jalankan(); }, 10));

  const qp = new URLSearchParams(window.location.search).get("preset");
  isiForm(qp && PRESET_SKENARIO[qp] ? JSON.parse(JSON.stringify(PRESET_SKENARIO[qp])) : awalState);
  muatResepKePanel("__baru__");
  jalankan();
}

// 4. Evaluasi Ringkas & Panel Uji Dosen
function initEvaluasi() {
  const wadah = document.getElementById("evaluasi-konten-dinamis");
  if (!wadah) return;

  function render(inputData) {
    simpanInputSimulasi(inputData);
    const aktif = document.activeElement;
    const isi = (id, v) => { const el = document.getElementById(id); if (el && aktif !== el) el.value = v; };
    isi("uji-dosen-pengunjung", inputData.jumlahPengunjung);
    isi("uji-dosen-kapasitas", inputData.kapasitasKursi ?? IDENTITAS_PROYEK.kapasitasDefault);
    isi("uji-dosen-anggaran", inputData.batasAnggaran);
    isi("uji-dosen-waktu", inputData.waktuNormalMenit);
    isi("uji-dosen-sapi", inputData.stokBahan?.B01 ?? 40);

    const hasil = jalankanSimulasiRestoran(inputData);
    if (!hasil.validasi.valid) {
      wadah.innerHTML = `
        <div class="state-banner state-error" role="alert">
          <strong>Keadaan 3: Input Tidak Valid (${hasil.input.namaSkenario})</strong>
          <ul class="styled-list">${hasil.validasi.penyebab.map((p) => `<li><strong>Penyebab:</strong> ${p}</li>`).join("")}</ul>
          <strong>Rekomendasi Perbaikan:</strong>
          <ol class="styled-list">${hasil.validasi.rekomendasi.map((r) => `<li>${r}</li>`).join("")}</ol>
        </div>`;
      return;
    }

    const u = hasil.solusiUtama;
    const [alt1, alt2] = hasil.alternatif;
    const masalahHtml = [
      u.infoPerubahanMendadak ? `<li><strong>Gangguan (A mod 3 = 2):</strong> ${u.infoPerubahanMendadak}</li>` : "",
      ...u.daftarKonflik.map((k) => `<li><strong>${k.aturan}:</strong> ${k.detail}</li>`),
      ...u.itemTakTerpenuhi.map((it) => `<li><strong>Item Gagal <code>${it.id}</code> (${it.nama}):</strong> ${it.alasan}</li>`)
    ].filter(Boolean).join("");

    const labelKursi = u.kelebihanPengunjung > 0
      ? `Penuh (+${u.kelebihanPengunjung} dialihkan Takeaway)`
      : `Tersedia (sisa ${u.sisaKursi} kursi)`;
    const labelLaba = u.untungRugiBersih >= 0 ? "Untung Bersih" : "Rugi / Defisit Jual";

    wadah.innerHTML = `
      <section class="stat-row">
        <div class="stat-item"><span class="stat-label">Status &amp; Kapasitas</span><span class="stat-val ${u.semuaTerpenuhi ? "text-pos" : "text-neg"}">${u.semuaTerpenuhi ? "Optimal" : "Konflik"} (${hasil.input.jumlahPengunjung}/${u.kapasitasKursi})</span><span class="stat-sub ${u.statusAturan.patuhKapasitas ? "text-pos" : "text-neg"}">${labelKursi}</span></div>
        <div class="stat-item"><span class="stat-label">Request Pesanan</span><span class="stat-val">${u.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</span><span class="stat-sub">${u.jumlahMenuDipesan} menu diminta &bull; ${u.itemTakTerpenuhi.length} terkendala</span></div>
        <div class="stat-item"><span class="stat-label">Waktu vs Tenggat (-25%)</span><span class="stat-val">${u.totalWaktuDapur} / ${u.tenggatEfektifMenit} mnt</span><span class="stat-sub ${u.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">${u.statusAturan.patuhWaktu ? "Sesuai tenggat C" : "Lewat (normal " + u.tenggatNormalMenit + " mnt)"}</span></div>
        <div class="stat-item"><span class="stat-label">Anggaran &amp; Modal HPP</span><span class="stat-val">${formatRupiah(u.totalBiaya)}</span><span class="stat-sub ${u.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">Pagu ${formatRupiah(hasil.input.batasAnggaran)} (${formatUntungRugi(u.selisihAnggaran)})</span></div>
        <div class="stat-item"><span class="stat-label">Omzet &amp; ${labelLaba}</span><span class="stat-val ${u.untungRugiBersih >= 0 ? "text-pos" : "text-neg"}">${formatUntungRugi(u.untungRugiBersih)}</span><span class="stat-sub">Omzet layak ${formatRupiah(u.totalOmzetLayak)}${u.omzetHilang > 0 ? " &bull; Hilang " + formatRupiah(u.omzetHilang) : ""}</span></div>
      </section>

      <div class="state-banner ${u.semuaTerpenuhi ? "state-success" : "state-error"}">
        <strong>${u.semuaTerpenuhi ? "Semua 5 aturan prioritas terpenuhi (Optimal)." : "Respon Sistem — Diagnosis Masalah Nyata & Item Gagal:"}</strong>
        ${masalahHtml ? `<ul class="styled-list">${masalahHtml}</ul>` : ""}
      </div>

      <section class="section-block">
        <div class="section-head"><h2>Stok 4 Bahan Baku: Tersedia, Terpakai &amp; Sisa</h2><span class="meta-note">Total Gudang: ${u.totalStokTersedia} porsi</span></div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel pemakaian 4 bahan baku">
          <table>
            <thead><tr><th>Bahan Baku</th><th class="num">Tersedia</th><th class="num">Terpakai</th><th class="num">Sisa / Defisit</th></tr></thead>
            <tbody>
              ${u.evaluasiBahan.map((b) => `
                <tr>
                  <td><code>${b.id}</code> <strong>${b.nama}</strong></td>
                  <td class="num">${b.tersedia} ${b.satuan}</td>
                  <td class="num">${b.dibutuhkan} ${b.satuan} (${b.persenPakai}%)</td>
                  <td class="num">${b.cukup ? `<span class="text-pos">Sisa ${b.selisih} ${b.satuan}</span>` : `<span class="text-neg">Defisit -${Math.abs(b.selisih)} ${b.satuan}</span>`}</td>
                </tr>`).join("")}
            </tbody>
            <tfoot>
              <tr>
                <th>Total 4 Bahan Baku</th>
                <th class="num">${u.totalStokTersedia} porsi</th>
                <th class="num">${u.totalStokTerpakai} porsi</th>
                <th class="num ${u.totalStokSelisih >= 0 ? "text-pos" : "text-neg"}">${u.totalStokSelisih >= 0 ? "Sisa " + u.totalStokSelisih : "Selisih " + u.totalStokSelisih} porsi</th>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section class="section-block">
        <div class="section-head"><h2>Diagnosis &amp; Urutan Skor Menu (D mod 2 = 0)</h2><span class="meta-note">B mod 3 = 1: Optimalkan Waktu + Alasan</span></div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel diagnosis dan skor menu">
          <table class="table-stackable">
            <thead><tr><th class="num">No</th><th>Menu (Durasi &amp; Keuangan)</th><th class="num">Porsi</th><th class="num">Skor</th><th>Status &amp; Alasan Keputusan</th></tr></thead>
            <tbody>
              ${u.rincianMenu.map((m, i) => `
                <tr>
                  <td class="num" data-label="No">${i + 1}</td>
                  <td data-label="Menu"><code>${m.id}</code> <strong>${m.nama}</strong><div class="field-hint">${m.durasiMenuMenit} mnt &bull; Modal ${formatRupiah(m.biayaMenu)} &bull; Jual ${formatRupiah(m.omzetMenu)} &bull; ${m.statusGangguan}</div></td>
                  <td class="num" data-label="Porsi">${m.porsiAktif}</td>
                  <td class="num" data-label="Skor"><strong>${m.skorKeputusan}</strong></td>
                  <td data-label="Status & Alasan"><span class="status-pill ${m.terpenuhi ? "pill-pos" : "pill-neg"}">${m.terpenuhi ? "Layak" : "Kendala"}</span> ${m.alasanUrutan}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="section-block" id="evaluasi-alternatif">
        <div class="section-head"><h2>Perbandingan 2 Alternatif Solusi</h2><span class="meta-note">Solusi Utama vs Alternatif 1 &amp; 2</span></div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel 2 alternatif solusi">
          <table class="table-stackable">
            <thead><tr><th>Indikator</th><th>Solusi Utama</th><th>${alt1.judul}</th><th>${alt2.judul}</th></tr></thead>
            <tbody>
              <tr><td data-label="Indikator"><strong>Kombinasi Menu &amp; Kursi</strong></td><td data-label="Solusi Utama">${u.rincianMenu.map((m) => `${m.id} (${m.porsiAktif}p)`).join(", ")}<div class="field-hint">Dine-in ${u.porsiDineIn}/${u.kapasitasKursi}${u.kelebihanPengunjung > 0 ? " (Penuh +" + u.kelebihanPengunjung + ")" : ""}</div></td><td data-label="Alternatif 1">${alt1.evaluasi.rincianMenu.map((m) => `${m.id} (${m.porsiAktif}p)`).join(", ")}<div class="field-hint">Dine-in ${alt1.evaluasi.porsiDineIn}${alt1.evaluasi.porsiTakeaway > 0 ? " + Takeaway " + alt1.evaluasi.porsiTakeaway + "p" : ""}</div></td><td data-label="Alternatif 2">${alt2.evaluasi.rincianMenu.map((m) => `${m.id} (${m.porsiAktif}p)`).join(", ")}<div class="field-hint">Dine-in ${alt2.evaluasi.porsiDineIn}${alt2.evaluasi.porsiTakeaway > 0 ? " + Takeaway " + alt2.evaluasi.porsiTakeaway + "p" : ""}</div></td></tr>
              <tr><td data-label="Indikator"><strong>Waktu vs ${u.tenggatEfektifMenit} mnt</strong></td><td class="${u.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}" data-label="Solusi Utama">${u.totalWaktuDapur} mnt</td><td class="${alt1.evaluasi.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}" data-label="Alternatif 1">${alt1.evaluasi.totalWaktuDapur} mnt</td><td class="${alt2.evaluasi.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}" data-label="Alternatif 2">${alt2.evaluasi.totalWaktuDapur} mnt</td></tr>
              <tr><td data-label="Indikator"><strong>Modal, Stok &amp; Untung/Rugi</strong></td><td class="${u.untungRugiBersih >= 0 && u.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}" data-label="Solusi Utama">Modal ${formatRupiah(u.totalBiaya)} (${u.bahanDefisit.length === 0 ? "Stok Cukup" : "Defisit " + u.bahanDefisit.length})<div class="field-hint">Laba/Rugi: <strong>${formatUntungRugi(u.untungRugiBersih)}</strong></div></td><td class="text-pos" data-label="Alternatif 1">Modal ${formatRupiah(alt1.evaluasi.totalBiaya)} (100% Cukup)<div class="field-hint">Untung: <strong>${formatUntungRugi(alt1.evaluasi.untungRugiBersih)}</strong></div></td><td class="text-pos" data-label="Alternatif 2">Modal ${formatRupiah(alt2.evaluasi.totalBiaya)} (100% Cukup)<div class="field-hint">Untung: <strong>${formatUntungRugi(alt2.evaluasi.untungRugiBersih)}</strong></div></td></tr>
              <tr><td data-label="Indikator"><strong>Request (Target ${hasil.input.jumlahPengunjung})</strong></td><td data-label="Solusi Utama"><strong>${u.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td><td data-label="Alternatif 1"><strong>${alt1.evaluasi.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td><td data-label="Alternatif 2"><strong>${alt2.evaluasi.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td></tr>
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
    cur.kapasitasKursi = num("uji-dosen-kapasitas", cur.kapasitasKursi ?? IDENTITAS_PROYEK.kapasitasDefault);
    cur.batasAnggaran = num("uji-dosen-anggaran", cur.batasAnggaran);
    cur.waktuNormalMenit = num("uji-dosen-waktu", cur.waktuNormalMenit);
    cur.stokBahan = { ...(cur.stokBahan || {}), B01: num("uji-dosen-sapi", 40) };
    render(cur);
  };

  document.getElementById("btn-terapkan-uji-dosen")?.addEventListener("click", terapkanDosen);
  let td;
  ["uji-dosen-pengunjung", "uji-dosen-kapasitas", "uji-dosen-anggaran", "uji-dosen-waktu", "uji-dosen-sapi"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => { clearTimeout(td); td = setTimeout(terapkanDosen, 180); });
  });
  document.getElementById("btn-reset-evaluasi")?.addEventListener("click", () => render(JSON.parse(JSON.stringify(PRESET_SKENARIO.konflik))));

  render(ambilInputTersimpan());
}

document.addEventListener("DOMContentLoaded", () => {
  initResponsiveNav();
  initBeranda();
  initKatalog();
  initSimulasi();
  initEvaluasi();
});
