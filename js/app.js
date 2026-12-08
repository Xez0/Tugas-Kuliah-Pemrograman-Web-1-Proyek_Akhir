const STORAGE_KEY_SIMULASI = "restodecide_72_simulasi_aktif";

function formatRupiah(angka) {
  const n = Number(angka || 0);
  return (n < 0 ? "-" : "") + "Rp " + Math.abs(Math.round(n)).toLocaleString("id-ID");
}

function formatUntungRugi(angka) {
  const n = Number(angka || 0);
  return (n >= 0 ? "+" : "-") + "Rp " + Math.abs(Math.round(n)).toLocaleString("id-ID");
}

function badgeBestSeller(menu) {
  return menu?.bestSeller
    ? ` <span class="cat-pill" style="background: var(--warn-soft); color: var(--warn-ink);">Best Seller</span>`
    : "";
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

// Helper CRUD Bersama: Tambah, Ubah, Hapus & Isi Panel Editor Menu (tanpa duplikasi)
function buatIdMenuBaru(katalog) {
  const maksAngka = katalog.reduce((maks, m) => Math.max(maks, Number(String(m.id).replace(/\D/g, "")) || 0), 81);
  return "MN-" + String(Math.max(82, maksAngka + 1)).padStart(3, "0");
}

function simpanMenuKeState(state, targetId, formNilai) {
  const nama = String(formNilai.nama || "").trim();
  if (!nama) return { ok: false, pesan: "Isi nama menu terlebih dahulu." };
  const hargaReferensi = Math.max(1000, Number(formNilai.hargaReferensi || 18000));
  const hargaDasarBaru = hargaReferensi + IDENTITAS_PROYEK.tambahanHargaSeed;
  const hargaJual = Math.max(1000, Number(formNilai.hargaJual || (hargaDasarBaru + 8000)));
  const waktuMenit = Math.max(1, Number(formNilai.waktuMenit || 10));
  const resep = { ...formNilai.resep };

  state.menuTambahan = state.menuTambahan || [];
  state.resepKustom = state.resepKustom || {};
  state.menuDihapus = state.menuDihapus || [];

  if (targetId === "__baru__") {
    const idBaru = buatIdMenuBaru(getKatalogAktif(state));
    state.menuTambahan.push({ id: idBaru, nama, hargaReferensi, hargaJual, waktuMenit, porsiDefault: 10, resep });
    return { ok: true, id: idBaru, pesan: `${idBaru} (${nama}) ditambahkan.` };
  }

  const idx = state.menuTambahan.findIndex((t) => t.id === targetId);
  if (idx >= 0) {
    Object.assign(state.menuTambahan[idx], { nama, hargaReferensi, hargaJual, waktuMenit, resep });
  } else {
    state.resepKustom[targetId] = { nama, hargaReferensi, hargaJual, waktuMenit, resep };
  }
  return { ok: true, id: targetId, pesan: `Menu ${targetId} (${nama}) diperbarui.` };
}

function hapusMenuDariState(state, targetId) {
  const aktif = getKatalogAktif(state);
  if (aktif.length <= 1) return { ok: false, pesan: "Minimal 1 menu harus tersisa di katalog." };
  const adaTambahan = (state.menuTambahan || []).some((t) => t.id === targetId);
  if (adaTambahan) {
    state.menuTambahan = state.menuTambahan.filter((t) => t.id !== targetId);
  } else {
    state.menuDihapus = Array.from(new Set([...(state.menuDihapus || []), targetId]));
  }
  if (state.resepKustom) delete state.resepKustom[targetId];
  if (state.menuDipilih) delete state.menuDipilih[targetId];
  return { ok: true, pesan: `Menu ${targetId} dihapus dari katalog.` };
}

function bindEditorCrudMenu(cfg) {
  const sel = document.getElementById(cfg.selectId);
  const elNama = document.getElementById(cfg.namaId);
  const elWaktu = document.getElementById(cfg.waktuId);
  const elHarga = document.getElementById(cfg.hargaId);
  const elJual = document.getElementById(cfg.jualId);
  const btnSimpan = document.getElementById(cfg.btnSimpanId);
  const btnHapus = document.getElementById(cfg.btnHapusId);
  const elInfo = document.getElementById(cfg.infoId);
  if (!sel) return null;

  function isi(targetId) {
    const katalog = getKatalogAktif(cfg.getState());
    const m = katalog.find((x) => x.id === targetId);
    if (elNama) elNama.value = m ? m.nama : "";
    if (elWaktu) elWaktu.value = m ? m.waktuMenit : 10;
    if (elHarga) elHarga.value = m ? m.hargaReferensi : 18000;
    if (elJual) elJual.value = m ? m.hargaJual : 33000;
    if (btnHapus) btnHapus.hidden = !m;
    for (const b of BAHAN_BAKU) {
      const elB = document.getElementById(cfg.bahanPrefix + b.id);
      if (elB) elB.value = m ? (m.resep[b.id] || 0) : (b.id === "B02" || b.id === "B04" ? 1 : 0);
    }
  }

  function muatOpsi(selected = "__baru__") {
    const katalog = getKatalogAktif(cfg.getState());
    sel.innerHTML = `<option value="__baru__">+ Tambah Menu Baru</option>` +
      katalog.map((m) => `<option value="${m.id}">${m.id} - ${m.nama}</option>`).join("");
    sel.value = katalog.some((m) => m.id === selected) ? selected : "__baru__";
    isi(sel.value);
  }

  sel.addEventListener("change", () => isi(sel.value));

  btnSimpan?.addEventListener("click", () => {
    const resep = {};
    for (const b of BAHAN_BAKU) resep[b.id] = Number(document.getElementById(cfg.bahanPrefix + b.id)?.value || 0);
    const res = cfg.onSave(sel.value, {
      nama: elNama?.value,
      waktuMenit: elWaktu?.value,
      hargaReferensi: elHarga?.value,
      hargaJual: elJual?.value,
      resep
    });
    if (elInfo) elInfo.textContent = res.pesan;
    if (res.ok) muatOpsi(res.id);
  });

  btnHapus?.addEventListener("click", () => {
    const res = cfg.onDelete(sel.value);
    if (elInfo) elInfo.textContent = res.pesan;
    if (res.ok) muatOpsi("__baru__");
  });

  return { muatOpsi, pilih: (id) => { muatOpsi(id); elNama?.focus(); } };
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

// 1. Beranda: 5 menu skor tertinggi dari katalog aktif
function initBeranda() {
  const tbody = document.getElementById("beranda-ringkasan-menu");
  if (!tbody) return;
  const saved = ambilInputTersimpan();
  const baseNormal = {
    ...PRESET_SKENARIO.normal,
    menuTambahan: saved.menuTambahan || [],
    resepKustom: saved.resepKustom || {},
    menuDihapus: saved.menuDihapus || []
  };
  const hasil = jalankanSimulasiRestoran(baseNormal);
  const lima = hasil.solusiUtama?.rincianMenu.slice(0, 5) || [];
  tbody.innerHTML = lima.map((m, i) => `
    <tr>
      <td class="num" data-label="No">${i + 1}</td>
      <td data-label="Menu"><code>${m.id}</code> <strong>${m.nama}</strong>${badgeBestSeller(m)}</td>
      <td class="num" data-label="Waktu">${m.waktuMenit} mnt</td>
      <td class="num" data-label="Modal (+7.200)">${formatRupiah(m.hargaDasar)}</td>
      <td class="num" data-label="Skor"><strong>${m.skorKeputusan}</strong></td>
      <td data-label="Status"><span class="status-pill ${m.terpenuhi ? "pill-pos" : "pill-neg"}">${m.terpenuhi ? "Layak" : "Kendala"}</span></td>
    </tr>`).join("");
}

// 2. Katalog: Filter, Urut, Best Seller & CRUD Menu Penuh
function initKatalog() {
  const tbody = document.getElementById("tbody-katalog-menu");
  const tfoot = document.getElementById("tfoot-katalog-menu");
  const info = document.getElementById("info-jumlah-katalog");
  const inpCari = document.getElementById("filter-cari-menu");
  const selKat = document.getElementById("filter-kategori-menu");
  const selUrut = document.getElementById("filter-urut-menu");
  const panelCrud = document.getElementById("panel-crud-katalog");
  if (!tbody) return;

  let state = ambilInputTersimpan();

  const editor = bindEditorCrudMenu({
    selectId: "kat-edit-id",
    namaId: "kat-edit-nama",
    waktuId: "kat-edit-waktu",
    hargaId: "kat-edit-harga",
    jualId: "kat-edit-jual",
    bahanPrefix: "kat-edit-",
    btnSimpanId: "btn-kat-simpan",
    btnHapusId: "btn-kat-hapus",
    infoId: "info-crud-katalog",
    getState: () => state,
    onSave: (targetId, payload) => {
      const res = simpanMenuKeState(state, targetId, payload);
      if (res.ok) { simpanInputSimulasi(state); render(); }
      return res;
    },
    onDelete: (targetId) => {
      const res = hapusMenuDariState(state, targetId);
      if (res.ok) { simpanInputSimulasi(state); render(); }
      return res;
    }
  });

  function render() {
    const katalog = getKatalogAktif(state);
    const data = katalog.map((m) => ({ ...m, ...hitungSkorKeputusanMenu(m, true) }));
    const q = (inpCari?.value || "").trim().toLowerCase();
    const kat = selKat?.value || "semua";
    const urut = selUrut?.value || "skor";

    const list = data
      .filter((m) => (!q || m.nama.toLowerCase().includes(q) || m.id.toLowerCase().includes(q)) && (kat === "semua" || m.kategori === kat))
      .sort((a, b) => {
        if (urut === "bestseller") return (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0) || b.skorKeputusan - a.skorKeputusan;
        if (urut === "waktu") return a.waktuMenit - b.waktuMenit;
        if (urut === "harga") return a.hargaDasar - b.hargaDasar;
        if (urut === "id") return a.id.localeCompare(b.id);
        return b.skorKeputusan - a.skorKeputusan;
      });

    if (info) info.textContent = `${list.length} dari ${katalog.length} menu`;
    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;">Tidak ada menu yang cocok.</td></tr>`;
      if (tfoot) tfoot.innerHTML = "";
      return;
    }

    tbody.innerHTML = list.map((m) => `
      <tr>
        <td data-label="ID"><code>${m.id}</code></td>
        <td data-label="Menu & Resep"><strong>${m.nama}</strong>${badgeBestSeller(m)}<div class="field-hint">${ringkasResep(m.resep)}</div></td>
        <td data-label="Kategori"><span class="cat-pill">${m.kategori}</span></td>
        <td class="num" data-label="Modal (+7.200)"><strong>${formatRupiah(m.hargaDasar)}</strong><div class="field-hint">Ref ${formatRupiah(m.hargaReferensi)}</div></td>
        <td class="num" data-label="Jual & Margin"><strong>${formatRupiah(m.hargaJual)}</strong><div class="field-hint text-pos">+${formatRupiah(m.marginPorsi)}</div></td>
        <td class="num" data-label="Waktu">${m.waktuMenit} mnt</td>
        <td class="num" data-label="Skor"><strong>${m.skorKeputusan}</strong></td>
        <td data-label="Aksi">
          <div class="btn-row" style="gap: 4px; flex-wrap: nowrap;">
            <button type="button" class="btn btn-sm" data-kat-ubah="${m.id}">Ubah</button>
            <button type="button" class="btn btn-sm btn-danger" data-kat-hapus="${m.id}">Hapus</button>
          </div>
        </td>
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
          <th data-label="Aksi">&mdash;</th>
        </tr>`;
    }
  }

  tbody.addEventListener("click", (e) => {
    const btnUbah = e.target.closest("[data-kat-ubah]");
    const btnHapus = e.target.closest("[data-kat-hapus]");
    if (btnUbah) {
      if (panelCrud) panelCrud.open = true;
      editor?.pilih(btnUbah.getAttribute("data-kat-ubah"));
      panelCrud?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else if (btnHapus) {
      const res = hapusMenuDariState(state, btnHapus.getAttribute("data-kat-hapus"));
      const elInfo = document.getElementById("info-crud-katalog");
      if (elInfo) elInfo.textContent = res.pesan;
      if (res.ok) { simpanInputSimulasi(state); editor?.muatOpsi("__baru__"); render(); }
    }
  });

  document.getElementById("btn-kat-reset")?.addEventListener("click", () => {
    state.menuTambahan = [];
    state.resepKustom = {};
    state.menuDihapus = [];
    simpanInputSimulasi(state);
    editor?.muatOpsi("__baru__");
    const elInfo = document.getElementById("info-crud-katalog");
    if (elInfo) elInfo.textContent = "Katalog dikembalikan ke 10 menu bawaan.";
    render();
  });

  inpCari?.addEventListener("input", render);
  selKat?.addEventListener("change", render);
  selUrut?.addEventListener("change", render);
  editor?.muatOpsi("__baru__");
  render();
}

// 3. Form Simulasi (M8 + Preset + Input Manual Bebas + CRUD Menu/Resep)
function initSimulasi() {
  const form = document.getElementById("form-simulasi-restoran");
  if (!form) return;

  const wadahStok = document.getElementById("wadah-input-stok");
  const wadahMenu = document.getElementById("wadah-pilihan-menu");
  const selGangguan = document.getElementById("input-menu-terdampak");
  const ringkasan = document.getElementById("ringkasan-hasil-simulasi");

  let awalState = ambilInputTersimpan();
  let kodeAktif = awalState.kode || "normal";
  let menuTambahanAktif = JSON.parse(JSON.stringify(awalState.menuTambahan || []));
  let resepKustomAktif = JSON.parse(JSON.stringify(awalState.resepKustom || {}));
  let menuDihapusAktif = JSON.parse(JSON.stringify(awalState.menuDihapus || []));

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

  function katalogState() {
    return { menuTambahan: menuTambahanAktif, resepKustom: resepKustomAktif, menuDihapus: menuDihapusAktif };
  }

  function renderTabelMenuDanSelect(porsiMap = {}) {
    const katalog = getKatalogAktif(katalogState());
    if (wadahMenu) {
      wadahMenu.innerHTML = katalog.map((m) => {
        const porsi = porsiMap[m.id] ?? m.porsiDefault;
        const checked = (porsiMap[m.id] || 0) > 0;
        return `
          <tr>
            <td class="sim-chk"><input type="checkbox" id="chk-${m.id}" ${checked ? "checked" : ""} aria-label="Pilih ${m.nama}" /></td>
            <td class="sim-name"><label for="chk-${m.id}" style="cursor:pointer;"><code>${m.id}</code> <strong>${m.nama}</strong>${badgeBestSeller(m)}</label><div class="field-hint">${m.waktuMenit} menit</div></td>
            <td class="sim-meta"><strong>Modal ${formatRupiah(m.hargaDasar)}</strong> &bull; Jual ${formatRupiah(m.hargaJual)}<div class="field-hint">${ringkasResep(m.resep)}</div></td>
            <td class="num sim-qty"><input type="number" id="porsi-${m.id}" value="${porsi > 0 ? porsi : m.porsiDefault}" min="0" max="300" style="width:74px;" aria-label="Porsi ${m.nama}" /></td>
          </tr>`;
      }).join("");
    }
    const opts = katalog.map((m) => `<option value="${m.id}">${m.id} - ${m.nama}</option>`).join("");
    if (selGangguan) { const v = selGangguan.value; selGangguan.innerHTML = opts; if (katalog.some((m) => m.id === v)) selGangguan.value = v; }
  }

  function isiForm(preset, pertahankanKatalog = true) {
    kodeAktif = preset.kode || "kustom";
    if (!pertahankanKatalog) {
      menuTambahanAktif = JSON.parse(JSON.stringify(preset.menuTambahan || []));
      resepKustomAktif = JSON.parse(JSON.stringify(preset.resepKustom || {}));
      menuDihapusAktif = JSON.parse(JSON.stringify(preset.menuDihapus || []));
    }
    renderTabelMenuDanSelect(preset.menuDipilih || {});

    document.getElementById("input-nama-skenario").value = preset.namaSkenario || "Simulasi Kustom";
    document.getElementById("input-kapasitas").value = preset.kapasitasKursi ?? IDENTITAS_PROYEK.kapasitasDefault;
    document.getElementById("input-pengunjung").value = preset.jumlahPengunjung;
    document.getElementById("input-promo").value = preset.promoPersen ?? 0;
    const mode = preset.izinTakeaway ? "takeaway" : (preset.modePenuh || "dine-in");
    const elMode = document.getElementById("input-mode-penuh");
    if (elMode) elMode.value = mode;
    const elTake = document.getElementById("input-takeaway");
    if (elTake) elTake.checked = mode === "takeaway";
    document.getElementById("input-anggaran").value = preset.batasAnggaran;
    document.getElementById("input-waktu-normal").value = preset.waktuNormalMenit;
    document.getElementById("input-catatan").value = preset.catatanOperasional || "";
    if (selGangguan && preset.menuTerdampakId) selGangguan.value = preset.menuTerdampakId;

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
    for (const m of getKatalogAktif(katalogState())) {
      const chk = document.getElementById("chk-" + m.id)?.checked;
      const p = Number(document.getElementById("porsi-" + m.id)?.value || 0);
      if (chk && p > 0) menuDipilih[m.id] = p;
    }
    const rk = document.getElementById("input-kapasitas")?.value;
    const rp = document.getElementById("input-pengunjung")?.value;
    const rpr = document.getElementById("input-promo")?.value;
    const ra = document.getElementById("input-anggaran")?.value;
    const rw = document.getElementById("input-waktu-normal")?.value;
    return {
      kode: kodeAktif,
      namaSkenario: document.getElementById("input-nama-skenario")?.value || "Simulasi Kustom",
      kapasitasKursi: rk === "" ? 0 : Number(rk),
      jumlahPengunjung: rp === "" ? 0 : Number(rp),
      promoPersen: rpr === "" ? 0 : Number(rpr),
      izinTakeaway: !!document.getElementById("input-takeaway")?.checked,
      modePenuh: document.getElementById("input-mode-penuh")?.value || (document.getElementById("input-takeaway")?.checked ? "takeaway" : "dine-in"),
      batasAnggaran: ra === "" ? 0 : Number(ra),
      waktuNormalMenit: rw === "" ? 0 : Number(rw),
      modePerubahanMendadak: form.querySelector('input[name="modePerubahanMendadak"]:checked')?.value || "cancel",
      menuTerdampakId: selGangguan?.value || "",
      catatanOperasional: document.getElementById("input-catatan")?.value || "",
      stokBahan,
      menuDipilih,
      menuTambahan: menuTambahanAktif,
      resepKustom: resepKustomAktif,
      menuDihapus: menuDihapusAktif
    };
  }

  function jalankan() {
    const data = bacaForm();
    simpanInputSimulasi(data);
    const hasil = jalankanSimulasiRestoran(data);
    const ringkasanBawah = document.getElementById("ringkasan-hasil-bawah");
    if (!ringkasan) return;

    let html = "";
    if (!hasil.validasi.valid) {
      html = `
        <div class="state-banner state-error" role="alert">
          <strong>Keadaan 3: Input Tidak Valid (${hasil.input.namaSkenario})</strong>
          <ul class="styled-list">${hasil.validasi.penyebab.map((p) => `<li><strong>Penyebab:</strong> ${p}</li>`).join("")}</ul>
          <strong>Rekomendasi Perbaikan:</strong>
          <ol class="styled-list">${hasil.validasi.rekomendasi.map((r) => `<li>${r}</li>`).join("")}</ol>
        </div>`;
    } else {
      const u = hasil.solusiUtama;
      const labelPenuh = {
        takeaway: `dialihkan Takeaway`,
        "waiting-list": u.antreanPenuh ? `Waiting List (${u.antreanPenuh.kodeAwal} s.d. ${u.antreanPenuh.kodeAkhir})` : `Waiting List`,
        "kloter-2": u.antreanPenuh ? `Kloter 2 (${u.antreanPenuh.kodeAwal} s.d. ${u.antreanPenuh.kodeAkhir})` : `Kloter 2`,
        "dine-in": `melebihi ${u.kapasitasKursi} kursi, belum tertampung`
      };
      const infoPenuh = u.kelebihanPengunjung > 0
        ? `Penuh (+${u.kelebihanPengunjung} tamu ${labelPenuh[u.modePenuh] || labelPenuh["dine-in"]}, kursi ${u.kapasitasKursi})`
        : `Kursi ${hasil.input.jumlahPengunjung}/${u.kapasitasKursi}`;
      const infoBest = u.bestSellerSesi ? ` &bull; Best Seller <strong>${u.bestSellerSesi.id} (${u.bestSellerSesi.porsiAktif}p)</strong>` : "";
      const infoRugi = u.rugiGagalJual > 0 ? ` &bull; Rugi Gagal Jual <strong>${formatRupiah(u.rugiGagalJual)}</strong>` : "";
      html = `
        <div class="state-banner ${u.semuaTerpenuhi ? "state-success" : "state-warn"}">
          <strong>Keadaan ${u.semuaTerpenuhi ? "1: Optimal" : "2: Konflik / Restoran Penuh"} &mdash; ${hasil.input.namaSkenario}</strong>
          <span>${infoPenuh} &bull; Promo <strong>${u.promoPersen}%</strong> &bull; Pendapatan <strong>${formatRupiah(u.totalOmzetLayak)}</strong> &bull; Profit Bersih <strong>${formatUntungRugi(u.profitBersihLayak)}</strong>${infoRugi}${infoBest}. <a href="evaluasi.html">Lihat detail &amp; 2 alternatif &rarr;</a></span>
        </div>`;
    }
    ringkasan.innerHTML = html;
    if (ringkasanBawah) ringkasanBawah.innerHTML = html;
  }

  const editorSim = bindEditorCrudMenu({
    selectId: "resep-pilih-menu",
    namaId: "resep-nama",
    waktuId: "resep-waktu",
    hargaId: "resep-harga",
    jualId: "resep-jual",
    bahanPrefix: "resep-",
    btnSimpanId: "btn-simpan-resep",
    btnHapusId: "btn-hapus-resep",
    infoId: "info-simpan-resep",
    getState: bacaForm,
    onSave: (targetId, payload) => {
      const dataSaatIni = bacaForm();
      const res = simpanMenuKeState(dataSaatIni, targetId, payload);
      if (!res.ok) return res;
      menuTambahanAktif = dataSaatIni.menuTambahan;
      resepKustomAktif = dataSaatIni.resepKustom;
      menuDihapusAktif = dataSaatIni.menuDihapus;
      if (targetId === "__baru__") {
        const p = Number(document.getElementById("resep-porsi-baru")?.value || 10);
        dataSaatIni.menuDipilih[res.id] = p;
      }
      renderTabelMenuDanSelect(dataSaatIni.menuDipilih);
      jalankan();
      return res;
    },
    onDelete: (targetId) => {
      const dataSaatIni = bacaForm();
      const res = hapusMenuDariState(dataSaatIni, targetId);
      if (!res.ok) return res;
      menuTambahanAktif = dataSaatIni.menuTambahan;
      resepKustomAktif = dataSaatIni.resepKustom;
      menuDihapusAktif = dataSaatIni.menuDihapus;
      renderTabelMenuDanSelect(dataSaatIni.menuDipilih);
      jalankan();
      return res;
    }
  });

  document.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => {
    const p = PRESET_SKENARIO[b.getAttribute("data-preset")];
    if (p) { isiForm(JSON.parse(JSON.stringify(p)), true); editorSim?.muatOpsi("__baru__"); jalankan(); }
  }));

  document.getElementById("btn-input-manual")?.addEventListener("click", () => {
    const blanko = {
      kode: "manual",
      namaSkenario: "Simulasi Manual Versi Saya",
      kapasitasKursi: 90,
      jumlahPengunjung: 50,
      promoPersen: 0,
      batasAnggaran: 1500000,
      waktuNormalMenit: 45,
      modePerubahanMendadak: "reschedule",
      menuTerdampakId: getKatalogAktif(katalogState())[0]?.id || "",
      catatanOperasional: "",
      stokBahan: { B01: 40, B02: 50, B03: 40, B04: 120 },
      menuDipilih: {}
    };
    isiForm(blanko, true);
    jalankan();
    document.getElementById("input-nama-skenario")?.focus();
  });

  document.getElementById("input-takeaway")?.addEventListener("change", (e) => {
    const elMode = document.getElementById("input-mode-penuh");
    if (elMode) elMode.value = e.target.checked ? "takeaway" : "dine-in";
  });
  document.getElementById("input-mode-penuh")?.addEventListener("change", (e) => {
    const elTake = document.getElementById("input-takeaway");
    if (elTake) elTake.checked = e.target.value === "takeaway";
  });

  form.addEventListener("submit", (e) => { e.preventDefault(); jalankan(); ringkasan?.scrollIntoView({ behavior: "smooth" }); });
  let tDebounce;
  form.addEventListener("input", () => { kodeAktif = "kustom"; clearTimeout(tDebounce); tDebounce = setTimeout(jalankan, 150); });
  form.addEventListener("change", () => { kodeAktif = "kustom"; jalankan(); });
  form.addEventListener("reset", () => setTimeout(() => {
    isiForm(JSON.parse(JSON.stringify(PRESET_SKENARIO.normal)), false);
    editorSim?.muatOpsi("__baru__");
    jalankan();
  }, 10));

  const qp = new URLSearchParams(window.location.search).get("preset");
  isiForm(qp && PRESET_SKENARIO[qp] ? JSON.parse(JSON.stringify(PRESET_SKENARIO[qp])) : awalState, !qp);
  editorSim?.muatOpsi("__baru__");
  jalankan();
}

// 4. Evaluasi Ringkas & Penyesuaian Parameter Cepat
function initEvaluasi() {
  const wadah = document.getElementById("evaluasi-konten-dinamis");
  if (!wadah) return;

  function render(inputData) {
    simpanInputSimulasi(inputData);
    const aktif = document.activeElement;
    const isi = (id, v) => { const el = document.getElementById(id); if (el && aktif !== el) el.value = v; };
    isi("param-pengunjung", inputData.jumlahPengunjung);
    isi("param-kapasitas", inputData.kapasitasKursi ?? IDENTITAS_PROYEK.kapasitasDefault);
    isi("param-promo", inputData.promoPersen ?? 0);
    isi("param-anggaran", inputData.batasAnggaran);
    isi("param-waktu", inputData.waktuNormalMenit);
    isi("param-sapi", inputData.stokBahan?.B01 ?? 40);
    isi("param-mode-penuh", inputData.izinTakeaway ? "takeaway" : (inputData.modePenuh || "dine-in"));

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
    const ringkasKeuangan = `<li><strong>Keuangan &amp; Terlaris:</strong> Pendapatan bersih <strong>${formatRupiah(u.totalOmzetLayak)}</strong> (promo ${u.promoPersen}%${u.totalDiskonPromo > 0 ? ", diskon " + formatRupiah(u.totalDiskonPromo) : ""}) &minus; Modal terjual <strong>${formatRupiah(u.totalModalLayak)}</strong> = <strong>${u.profitBersihLayak >= 0 ? "Profit " : "Rugi Jual "}${formatUntungRugi(u.profitBersihLayak)}</strong>${u.rugiGagalJual > 0 ? " &bull; Potensi rugi gagal jual " + formatRupiah(u.rugiGagalJual) : ""}${u.bestSellerSesi ? " &bull; Best Seller: <strong>" + u.bestSellerSesi.id + " (" + u.bestSellerSesi.nama + ", " + u.bestSellerSesi.porsiAktif + " porsi)</strong>" : ""}.</li>`;
    const masalahHtml = [
      ringkasKeuangan,
      u.infoPerubahanMendadak ? `<li><strong>Gangguan (A mod 3 = 2):</strong> ${u.infoPerubahanMendadak}</li>` : "",
      ...u.daftarKonflik.map((k) => `<li><strong>${k.aturan}:</strong> ${k.detail}</li>`),
      ...u.itemTakTerpenuhi.map((it) => `<li><strong>Item Gagal <code>${it.id}</code> (${it.nama}):</strong> ${it.alasan}</li>`)
    ].filter(Boolean).join("");

    const labelPenuhEval = {
      takeaway: `Penuh (+${u.kelebihanPengunjung} dialihkan Takeaway)`,
      "waiting-list": u.antreanPenuh ? `Penuh (+${u.kelebihanPengunjung} Waiting List: ${u.antreanPenuh.kodeAwal}..${u.antreanPenuh.kodeAkhir})` : `Penuh (Waiting List)`,
      "kloter-2": u.antreanPenuh ? `Penuh (+${u.kelebihanPengunjung} Kloter 2: ${u.antreanPenuh.kodeAwal}..${u.antreanPenuh.kodeAkhir})` : `Penuh (Kloter 2)`,
      "dine-in": `Penuh (+${u.kelebihanPengunjung} belum tertampung)`
    };
    const labelKursi = u.kelebihanPengunjung > 0
      ? (labelPenuhEval[u.modePenuh] || labelPenuhEval["dine-in"])
      : `Tersedia (sisa ${u.sisaKursi} kursi)`;
    try {
      if (u.antreanPenuh) localStorage.setItem("restodecide72_antrean_penuh", JSON.stringify(u.antreanPenuh));
      else localStorage.removeItem("restodecide72_antrean_penuh");
    } catch (_) {}
    const bannerAntrean = u.antreanPenuh ? `
      <div class="state-banner state-success" id="banner-antrean-penuh">
        <strong>Tiket ${u.antreanPenuh.label} Dibuat Otomatis (${u.antreanPenuh.jumlah} Tamu)</strong>
        <span>Kode Antrean: <code>${u.antreanPenuh.kodeAwal}</code> s.d. <code>${u.antreanPenuh.kodeAkhir}</code> &bull; Estimasi: ${u.antreanPenuh.estimasi}${u.antreanPenuh.sisaKuotaKloter2 !== null ? ` &bull; Sisa kursi Kloter 2: <strong>${u.antreanPenuh.sisaKuotaKloter2}/${u.kapasitasKursi} kursi</strong>` : ""}.</span>
      </div>` : "";
    const labelProfit = u.profitBersihLayak >= 0 ? "Profit Bersih (Layak)" : "Rugi Jual (Promo)";
    const best = u.bestSellerSesi;

    wadah.innerHTML = `
      <section class="stat-row">
        <div class="stat-item"><span class="stat-label">Status &amp; Kapasitas</span><span class="stat-val ${u.semuaTerpenuhi ? "text-pos" : "text-neg"}">${u.semuaTerpenuhi ? "Optimal" : "Konflik"} (${hasil.input.jumlahPengunjung}/${u.kapasitasKursi})</span><span class="stat-sub ${u.statusAturan.patuhKapasitas ? "text-pos" : "text-neg"}">${labelKursi}</span></div>
        <div class="stat-item"><span class="stat-label">Request &amp; Best Seller</span><span class="stat-val">${u.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</span><span class="stat-sub">${best ? "Terlaris: " + best.id + " (" + best.porsiAktif + "p)" : u.jumlahMenuDipesan + " menu diminta"}</span></div>
        <div class="stat-item"><span class="stat-label">Waktu vs Tenggat (-25%)</span><span class="stat-val">${u.totalWaktuDapur} / ${u.tenggatEfektifMenit} mnt</span><span class="stat-sub ${u.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">${u.statusAturan.patuhWaktu ? "Sesuai tenggat C" : "Lewat (normal " + u.tenggatNormalMenit + " mnt)"}</span></div>
        <div class="stat-item"><span class="stat-label">Anggaran &amp; Modal HPP</span><span class="stat-val">${formatRupiah(u.totalBiaya)}</span><span class="stat-sub ${u.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">Pagu ${formatRupiah(hasil.input.batasAnggaran)} (${formatUntungRugi(u.selisihAnggaran)})</span></div>
        <div class="stat-item"><span class="stat-label">Pendapatan &amp; ${labelProfit}</span><span class="stat-val ${u.profitBersihLayak >= 0 ? "text-pos" : "text-neg"}">${formatUntungRugi(u.profitBersihLayak)}</span><span class="stat-sub">Omzet ${formatRupiah(u.totalOmzetLayak)}${u.rugiGagalJual > 0 ? " &bull; Rugi gagal " + formatRupiah(u.rugiGagalJual) : u.totalDiskonPromo > 0 ? " &bull; Diskon " + formatRupiah(u.totalDiskonPromo) : ""}</span></div>
      </section>

      <div class="state-banner ${u.semuaTerpenuhi ? "state-success" : "state-error"}">
        <strong>${u.semuaTerpenuhi ? "Semua aturan prioritas terpenuhi (Optimal)." : "Respon Sistem — Diagnosis Masalah Nyata & Item Gagal:"}</strong>
        <ul class="styled-list">${masalahHtml}</ul>
      </div>
      ${bannerAntrean}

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
        <div class="section-head"><h2>Diagnosis &amp; Urutan Skor Menu (D mod 2 = 0)</h2><span class="meta-note">B mod 3 = 1: Optimalkan Waktu + Alasan &bull; Promo ${u.promoPersen}%</span></div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel diagnosis dan skor menu">
          <table class="table-stackable">
            <thead><tr><th class="num">No</th><th>Menu (Durasi &amp; Keuangan)</th><th class="num">Porsi</th><th class="num">Skor</th><th>Status &amp; Alasan Keputusan</th></tr></thead>
            <tbody>
              ${u.rincianMenu.map((m, i) => `
                <tr>
                  <td class="num" data-label="No">${i + 1}</td>
                  <td data-label="Menu"><code>${m.id}</code> <strong>${m.nama}</strong>${badgeBestSeller(m)}<div class="field-hint">${m.durasiMenuMenit} mnt &bull; Modal ${formatRupiah(m.biayaMenu)} &bull; Pendapatan ${formatRupiah(m.pendapatanEfektifMenu)} &bull; ${m.statusGangguan}</div></td>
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
              <tr><td data-label="Indikator"><strong>Pendapatan, Modal &amp; Profit</strong></td><td class="${u.profitBersihLayak >= 0 && u.rugiGagalJual === 0 ? "text-pos" : "text-neg"}" data-label="Solusi Utama">Omzet ${formatRupiah(u.totalOmzetLayak)} &bull; Modal ${formatRupiah(u.totalModalLayak)}<div class="field-hint">Profit: <strong>${formatUntungRugi(u.profitBersihLayak)}</strong>${u.rugiGagalJual > 0 ? " (Rugi gagal " + formatRupiah(u.rugiGagalJual) + ")" : ""}</div></td><td class="text-pos" data-label="Alternatif 1">Omzet ${formatRupiah(alt1.evaluasi.totalOmzetLayak)} &bull; Modal ${formatRupiah(alt1.evaluasi.totalModalLayak)}<div class="field-hint">Profit (Promo ${alt1.evaluasi.promoPersen}%): <strong>${formatUntungRugi(alt1.evaluasi.profitBersihLayak)}</strong></div></td><td class="text-pos" data-label="Alternatif 2">Omzet ${formatRupiah(alt2.evaluasi.totalOmzetLayak)} &bull; Modal ${formatRupiah(alt2.evaluasi.totalModalLayak)}<div class="field-hint">Profit (Promo ${alt2.evaluasi.promoPersen}%): <strong>${formatUntungRugi(alt2.evaluasi.profitBersihLayak)}</strong></div></td></tr>
              <tr><td data-label="Indikator"><strong>Request (Target ${hasil.input.jumlahPengunjung})</strong></td><td data-label="Solusi Utama"><strong>${u.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td><td data-label="Alternatif 1"><strong>${alt1.evaluasi.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong>${alt1.saranKekurangan ? `<div class="field-hint text-neg">${alt1.saranKekurangan}</div>` : ""}</td><td data-label="Alternatif 2"><strong>${alt2.evaluasi.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong>${alt2.saranKekurangan ? `<div class="field-hint text-neg">${alt2.saranKekurangan}</div>` : ""}</td></tr>
            </tbody>
          </table>
        </div>
      </section>`;
  }

  document.querySelectorAll("[data-eval-preset]").forEach((b) => b.addEventListener("click", () => {
    const p = PRESET_SKENARIO[b.getAttribute("data-eval-preset")];
    if (!p) return;
    const prev = ambilInputTersimpan();
    render({ ...JSON.parse(JSON.stringify(p)), menuTambahan: prev.menuTambahan || [], resepKustom: prev.resepKustom || {}, menuDihapus: prev.menuDihapus || [] });
  }));

  const terapkanParameter = () => {
    const cur = ambilInputTersimpan();
    const num = (id, fb) => { const el = document.getElementById(id); return !el ? fb : el.value === "" ? 0 : Number.isFinite(Number(el.value)) ? Number(el.value) : fb; };
    cur.namaSkenario = "Penyesuaian Parameter Cepat";
    cur.jumlahPengunjung = num("param-pengunjung", cur.jumlahPengunjung);
    cur.kapasitasKursi = num("param-kapasitas", cur.kapasitasKursi ?? IDENTITAS_PROYEK.kapasitasDefault);
    cur.promoPersen = num("param-promo", cur.promoPersen ?? 0);
    cur.batasAnggaran = num("param-anggaran", cur.batasAnggaran);
    cur.waktuNormalMenit = num("param-waktu", cur.waktuNormalMenit);
    cur.stokBahan = { ...(cur.stokBahan || {}), B01: num("param-sapi", 40) };
    const modePenuh = document.getElementById("param-mode-penuh")?.value || "dine-in";
    cur.modePenuh = modePenuh;
    cur.izinTakeaway = modePenuh === "takeaway";
    render(cur);
  };

  document.getElementById("btn-terapkan-parameter")?.addEventListener("click", terapkanParameter);
  document.getElementById("param-mode-penuh")?.addEventListener("change", terapkanParameter);
  let td;
  ["param-pengunjung", "param-kapasitas", "param-promo", "param-anggaran", "param-waktu", "param-sapi"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => { clearTimeout(td); td = setTimeout(terapkanParameter, 180); });
  });
  document.getElementById("btn-reset-evaluasi")?.addEventListener("click", () => {
    const prev = ambilInputTersimpan();
    render({ ...JSON.parse(JSON.stringify(PRESET_SKENARIO.konflik)), menuTambahan: prev.menuTambahan || [], resepKustom: prev.resepKustom || {}, menuDihapus: prev.menuDihapus || [] });
  });

  render(ambilInputTersimpan());
}

document.addEventListener("DOMContentLoaded", () => {
  initResponsiveNav();
  initBeranda();
  initKatalog();
  initSimulasi();
  initEvaluasi();
});
