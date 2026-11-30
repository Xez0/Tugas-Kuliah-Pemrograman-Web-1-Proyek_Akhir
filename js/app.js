const STORAGE_KEY_SIMULASI = "restodecide_72_simulasi_aktif";
const STORAGE_KEY_THEME = "restodecide_72_theme";

function formatRupiah(angka) {
  const n = Number(angka || 0);
  const tanda = n < 0 ? "-" : "";
  return tanda + "Rp " + Math.abs(Math.round(n)).toLocaleString("id-ID");
}

function inisialisasiTema() {
  const tersimpan = localStorage.getItem(STORAGE_KEY_THEME) || "light";
  document.documentElement.setAttribute("data-theme", tersimpan);
  const tombolTema = document.getElementById("btn-toggle-theme");
  if (tombolTema) {
    tombolTema.textContent = tersimpan === "dark" ? "Mode Terang" : "Mode Gelap";
    tombolTema.addEventListener("click", () => {
      const saatIni = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const baru = saatIni === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", baru);
      localStorage.setItem(STORAGE_KEY_THEME, baru);
      tombolTema.textContent = baru === "dark" ? "Mode Terang" : "Mode Gelap";
      window.dispatchEvent(new CustomEvent("theme-changed", { detail: { theme: baru } }));
    });
  }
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

// Render grafik batang SVG penggunaan 7 bahan baku dan skor keputusan (Culinary Inventory Telemetry)
function buatSvgGrafikBahan(evaluasiBahan) {
  const lebar = 720;
  const tinggiBaris = 34;
  const tinggi = evaluasiBahan.length * tinggiBaris + 54;
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  
  const textCol = isDark ? "#f4f3ef" : "#17181c";
  const mutedCol = isDark ? "#a4a199" : "#57534d";
  const trackBg = isDark ? "#21242b" : "#edf0f5";
  const lineCol = isDark ? "#292d36" : "#d7dee8";
  const threshCol = isDark ? "#f0b454" : "#8f4f00";
  
  let barHtml = "";

  evaluasiBahan.forEach((b, idx) => {
    const y = 34 + idx * tinggiBaris;
    const rasio = Math.min(1.2, Math.max(0, b.tersedia > 0 ? b.dibutuhkan / b.tersedia : 1));
    const trackWidth = 320;
    const lebarPakai = Math.min(trackWidth, Math.round(trackWidth * Math.min(1, rasio)));
    const warnaBar = b.cukup ? (isDark ? "#34a872" : "#1b734e") : (isDark ? "#e6515c" : "#c22934");
    
    const statusText = b.cukup 
      ? `${b.persenPakai}% (${b.dibutuhkan.toLocaleString("id-ID")}/${b.tersedia.toLocaleString("id-ID")} ${b.satuan})`
      : `${b.persenPakai}% · DEFISIT -${Math.abs(b.selisih).toLocaleString("id-ID")} ${b.satuan}`;
    const statusCol = b.cukup ? (isDark ? "#34a872" : "#1b734e") : (isDark ? "#e6515c" : "#c22934");

    barHtml += `
      <g class="chart-row">
        <text x="6" y="${y + 13}" fill="${textCol}" font-size="12" font-weight="500" font-family="'IBM Plex Sans', sans-serif">
          <tspan font-family="'IBM Plex Mono', monospace" font-size="11" fill="${mutedCol}">${b.id}</tspan> ${b.nama}
        </text>
        <rect x="210" y="${y}" width="${trackWidth}" height="16" rx="4" fill="${trackBg}" />
        <rect x="210" y="${y}" width="${lebarPakai}" height="16" rx="4" fill="${warnaBar}" />
        <text x="710" y="${y + 13}" text-anchor="end" fill="${statusCol}" font-size="11.5" font-weight="600" font-family="'IBM Plex Sans', sans-serif">
          ${statusText}
        </text>
      </g>
    `;
  });

  return `
    <svg viewBox="0 0 ${lebar} ${tinggi}" width="100%" height="${tinggi}" role="img" aria-label="Grafik tingkat pemakaian 7 bahan baku dapur" style="display:block;">
      <line x1="210" y1="22" x2="530" y2="22" stroke="${lineCol}" stroke-width="1" />
      <line x1="530" y1="18" x2="530" y2="${tinggi - 10}" stroke="${threshCol}" stroke-width="1.5" stroke-dasharray="3 3" />
      <text x="210" y="16" fill="${mutedCol}" font-size="11" font-family="'IBM Plex Sans', sans-serif">0% Kapasitas</text>
      <text x="530" y="16" text-anchor="middle" fill="${threshCol}" font-size="11" font-weight="600" font-family="'IBM Plex Sans', sans-serif">100% Batas Gudang</text>
      ${barHtml}
    </svg>
  `;
}

// Toast Notification Engine
function tampilkanToast(pesan, tipe = "info") {
  const wadah = document.getElementById("toast-container");
  if (!wadah) return;
  const toast = document.createElement("div");
  toast.className = `toast-item toast-${tipe}`;
  const labelIcon = tipe === "success" ? "[OK]" : tipe === "warning" ? "[Peringatan]" : "[Info]";
  const elIcon = document.createElement("strong");
  elIcon.textContent = labelIcon;
  const elTeks = document.createElement("span");
  elTeks.textContent = pesan;
  toast.append(elIcon, elTeks);
  wadah.appendChild(toast);
  setTimeout(() => {
    toast.style.transition = "opacity 0.25s ease, transform 0.25s ease";
    toast.style.opacity = "0";
    toast.style.transform = "translateX(24px)";
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

// Render kartu foto hidangan unggulan dari single-source-of-truth KATALOG_MENU
function renderKartuHidanganUnggulan(containerId) {
  const wadah = document.getElementById(containerId);
  if (!wadah) return;
  const idUnggulan = ["MN-076", "MN-073", "MN-074", "MN-077", "MN-079", "MN-075"];
  const daftar = idUnggulan
    .map((id) => KATALOG_MENU.find((m) => m.id === id))
    .filter(Boolean);

  wadah.innerHTML = daftar
    .map(
      (m) => `
      <div class="food-card">
        <div class="food-card-img-wrap">
          <img src="${m.foto || "assets/images/hero-dapur.jpg"}" alt="${m.nama}" class="food-card-img" loading="lazy" />
          <span class="food-card-badge">${m.id} &bull; ${m.kategori}</span>
        </div>
        <div class="food-card-body">
          <h3 class="food-card-title">${m.nama}</h3>
          <p class="food-card-desc">${m.deskripsi || ""}</p>
          <div class="food-card-meta">
            <span class="food-card-price">${formatRupiah(m.hargaDasar)}</span>
            <span class="food-card-time">${m.waktuBatchMenit} mnt / batch</span>
          </div>
          <button type="button" class="btn" data-modal-menu="${m.id}" style="margin-top: 8px; width: 100%; font-size: 12.5px; padding: 7px 12px;">Lihat Resep &amp; Komposisi</button>
        </div>
      </div>
    `
    )
    .join("");
}

// Native Top-Layer Recipe Dialog (showModal + closedby="any" + fallback)
function bukaModalResep(menuId) {
  const katalog = getKatalogAktif(ambilInputTersimpan());
  const m = katalog.find((item) => item.id === menuId);
  if (!m) return;
  const dialog = document.getElementById("modal-resep-dialog");
  const wadah = document.getElementById("modal-resep-content");
  if (!dialog || !wadah) return;

  const foto = m.foto || "assets/images/hero-dapur.jpg";
  const deskripsi = m.deskripsi || "Hidangan olahan segar dengan takaran bahan baku terstandar operasional dapur restoran.";
  const catClass = {
    "Utama Cepat": "cat-cepat",
    "Utama Reguler": "cat-reguler",
    "Utama Lambat": "cat-lambat",
    "Pendamping Sehat": "cat-sehat",
    "Utama Ekonomis": "cat-ekonomis"
  }[m.kategori] || "cat-cepat";

  wadah.innerHTML = `
    <div style="display:flex; gap:16px; align-items:flex-start; margin-bottom:14px; flex-wrap:wrap; padding-right:36px;">
      <img src="${foto}" alt="${m.nama}" style="width:110px; height:110px; border-radius:10px; object-fit:cover; border:1px solid var(--border);" />
      <div style="flex:1; min-width:200px;">
        <span class="cat-pill ${catClass}" style="margin-bottom:6px;">${m.kategori} &bull; <code>${m.id}</code></span>
        <h2 id="modal-resep-title" style="font-size:18px; margin:4px 0 6px;">${m.nama}</h2>
        <div style="font-size:13px; color:var(--muted); line-height:1.45;">${deskripsi}</div>
        <div style="margin-top:8px; font-weight:700; color:var(--accent); font-size:15px;">
          ${formatRupiah(m.hargaDasar)} <span style="font-size:12px; font-weight:400; color:var(--muted);">(Termasuk Seed NIM +Rp 7.200)</span>
        </div>
      </div>
    </div>

    <div style="background:var(--raised); border:1px solid var(--border); border-radius:8px; padding:12px; margin-bottom:14px; display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; text-align:center;">
      <div>
        <div style="font-size:12px; color:var(--muted);">Stasiun Dapur</div>
        <strong style="font-size:13px;">${m.kategori === 'Utama Cepat' ? 'Wok / Fryer' : m.kategori === 'Utama Lambat' ? 'Stew / Braise' : 'Grill Station'}</strong>
      </div>
      <div>
        <div style="font-size:12px; color:var(--muted);">Waktu Batch</div>
        <strong style="font-size:13px; color:${m.waktuBatchMenit <= 12 ? 'var(--positive)' : 'var(--text)'};">${m.waktuBatchMenit} menit</strong>
      </div>
      <div>
        <div style="font-size:12px; color:var(--muted);">Kapasitas Batch</div>
        <strong style="font-size:13px;">${m.kapasitasBatch} porsi</strong>
      </div>
    </div>

    <h3 style="font-size:14px; margin:0 0 8px; font-weight:700;">Spesifikasi 7 Komoditas Bahan per Porsi:</h3>
    <div class="table-wrap" tabindex="0" role="region" aria-label="Takaran bahan resep menu">
      <table style="font-size:12.5px;">
        <thead>
          <tr>
            <th>Kode</th>
            <th>Komoditas Bahan</th>
            <th class="num">Takaran</th>
          </tr>
        </thead>
        <tbody>
          ${BAHAN_BAKU.map((b) => `
            <tr>
              <td><code>${b.id}</code></td>
              <td>${b.nama}</td>
              <td class="num"><strong>${m.resep?.[b.id] || 0} ${b.satuan}</strong></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>

    <div style="margin-top:16px; display:flex; justify-content:flex-end; gap:8px; flex-wrap:wrap;">
      <form method="dialog" style="margin:0;">
        <button type="submit" class="btn" autofocus>Tutup Dialog</button>
      </form>
      <a href="simulasi.html" class="btn btn-accent">Ubah Resep di Simulasi</a>
    </div>
  `;

  if (typeof dialog.showModal === "function") {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function inisialisasiModalResep() {
  const dialog = document.getElementById("modal-resep-dialog");
  if (!dialog) return;

  document.getElementById("btn-close-modal")?.addEventListener("click", () => {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  });

  // Progressive fallback for browsers lacking <dialog closedby="any">
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = isOutside(e);
    });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    });
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-modal-menu]");
    if (trigger) {
      bukaModalResep(trigger.getAttribute("data-modal-menu"));
    }
  });
}

// Interactive Bento Simulator Cockpit (Beranda) - Single Source via PRESET_SKENARIO & engine.js
function inisialisasiCockpitBeranda() {
  const cockpit = document.getElementById("cockpit-simulasi-langsung");
  if (!cockpit) return;

  const sliderPengunjung = document.getElementById("cockpit-slider-pengunjung");
  const sliderAnggaran = document.getElementById("cockpit-slider-anggaran");
  const sliderWaktu = document.getElementById("cockpit-slider-waktu");
  const valPengunjung = document.getElementById("cockpit-val-pengunjung");
  const valAnggaran = document.getElementById("cockpit-val-anggaran");
  const valWaktu = document.getElementById("cockpit-val-waktu");
  const affectedLabel = document.getElementById("cockpit-affected-label");
  const dishGrid = document.getElementById("cockpit-dish-grid");

  const hudStatus = document.getElementById("cockpit-hud-status");
  const hudStatusText = document.getElementById("cockpit-hud-status-text");
  const meterValWaktu = document.getElementById("cockpit-meter-val-waktu");
  const meterFillWaktu = document.getElementById("cockpit-meter-fill-waktu");
  const meterValAnggaran = document.getElementById("cockpit-meter-val-anggaran");
  const meterFillAnggaran = document.getElementById("cockpit-meter-fill-anggaran");
  const meterValPorsi = document.getElementById("cockpit-meter-val-porsi");
  const meterFillPorsi = document.getElementById("cockpit-meter-fill-porsi");
  const stockMatrix = document.getElementById("cockpit-hud-stock-matrix");
  const healBox = document.getElementById("cockpit-hud-heal-box");
  const btnApplyAlt1 = document.getElementById("btn-cockpit-apply-alt1");
  const btnResetCockpit = document.getElementById("btn-cockpit-reset");

  const COCKPIT_DISH_IDS = ["MN-073", "MN-076", "MN-074", "MN-075", "MN-077", "MN-079"];

  // Mulai sinkron dari state tersimpan jika valid, default ke Skenario 1 Normal (Optimal)
  const saved = (() => {
    try {
      const m = localStorage.getItem(STORAGE_KEY_SIMULASI);
      return m ? JSON.parse(m) : null;
    } catch { return null; }
  })();
  let cockpitState = (saved && saved.kode && saved.kode !== "invalid" && saved.jumlahPengunjung > 0)
    ? saved
    : JSON.parse(JSON.stringify(PRESET_SKENARIO.normal));

  function renderDishSteppers() {
    if (!dishGrid) return;
    const katalog = getKatalogAktif(cockpitState);
    dishGrid.innerHTML = COCKPIT_DISH_IDS.map((id) => {
      const m = katalog.find((x) => x.id === id);
      if (!m) return "";
      const porsi = Number(cockpitState.menuDipilih?.[id] || 0);
      return `
        <div class="dish-stepper-card">
          <img src="${m.foto || "assets/images/hero-dapur.jpg"}" alt="${m.nama}" class="dish-stepper-thumb" />
          <div class="dish-stepper-info">
            <div class="dish-stepper-name" title="${m.nama}">${m.nama}</div>
            <div class="dish-stepper-meta">${formatRupiah(m.hargaDasar)} &bull; ${m.waktuBatchMenit} mnt/batch</div>
            <div class="stepper-row">
              <button type="button" class="stepper-btn" data-stepper-action="dec" data-menu-id="${m.id}" aria-label="Kurangi porsi ${m.nama}">-</button>
              <span class="stepper-val" id="cockpit-porsi-${m.id}">${porsi}</span>
              <button type="button" class="stepper-btn" data-stepper-action="inc" data-menu-id="${m.id}" aria-label="Tambah porsi ${m.nama}">+</button>
              <button type="button" class="btn-detail-resep" data-modal-menu="${m.id}">Resep</button>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  function sinkronkanUISliders() {
    if (sliderPengunjung) sliderPengunjung.value = cockpitState.jumlahPengunjung;
    if (valPengunjung) valPengunjung.textContent = `${cockpitState.jumlahPengunjung} Orang`;
    if (sliderAnggaran) sliderAnggaran.value = cockpitState.batasAnggaran;
    if (valAnggaran) valAnggaran.textContent = formatRupiah(cockpitState.batasAnggaran);
    if (sliderWaktu) sliderWaktu.value = cockpitState.waktuNormalMenit;
    if (valWaktu) {
      const tenggat = (cockpitState.waktuNormalMenit * 0.75).toFixed(1);
      valWaktu.textContent = `${cockpitState.waktuNormalMenit} mnt (Tenggat: ${tenggat} mnt)`;
    }
    if (affectedLabel) {
      const menuTerdampak = KATALOG_MENU.find((m) => m.id === cockpitState.menuTerdampakId);
      affectedLabel.textContent = menuTerdampak ? `${menuTerdampak.id} ${menuTerdampak.nama}` : cockpitState.menuTerdampakId;
    }
    cockpit.querySelectorAll('input[name="cockpit-mode-gangguan"]').forEach((r) => {
      r.checked = r.value === (cockpitState.modePerubahanMendadak || "reschedule");
    });
    cockpit.querySelectorAll("[data-cockpit-preset]").forEach((tab) => {
      const active = tab.getAttribute("data-cockpit-preset") === (cockpitState.kode || "kustom");
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    for (const id of COCKPIT_DISH_IDS) {
      const el = document.getElementById(`cockpit-porsi-${id}`);
      if (el) el.textContent = Number(cockpitState.menuDipilih?.[id] || 0);
    }
  }

  function hitungDanPerbaruiHUD() {
    const hasil = jalankanSimulasiRestoran(cockpitState);
    const u = hasil.solusiUtama;
    if (!u) return;

    // 1. Status Banner
    if (u.semuaTerpenuhi) {
      hudStatus.className = "hud-status-banner optimal";
      hudStatusText.textContent = "STATUS: KEPUTUSAN OPTIMAL (Semua Aturan Aman)";
      if (healBox) healBox.style.display = "none";
    } else {
      hudStatus.className = "hud-status-banner konflik";
      hudStatusText.textContent = `STATUS: TERDETEKSI ${u.daftarKonflik.length} KONFLIK OPERASIONAL`;
      if (healBox) healBox.style.display = "flex";
    }

    // 2. Meter Waktu
    const pctWaktu = Math.min(100, Math.round((u.totalWaktuParalel / Math.max(1, u.tenggatEfektifMenit)) * 100));
    meterValWaktu.textContent = `${u.totalWaktuParalel} mnt / ${u.tenggatEfektifMenit} mnt (${pctWaktu}%)${u.statusAturan.patuhWaktu ? "" : " - Overdue"}`;
    meterFillWaktu.style.width = `${pctWaktu}%`;
    meterFillWaktu.className = "hud-meter-fill " + (u.statusAturan.patuhWaktu ? "fill-green" : "fill-red");

    // 3. Meter Anggaran
    const pctAnggaran = Math.min(100, Math.round((u.totalBiaya / Math.max(1, cockpitState.batasAnggaran)) * 100));
    meterValAnggaran.textContent = `${formatRupiah(u.totalBiaya)} / ${formatRupiah(cockpitState.batasAnggaran)} (${pctAnggaran}%)${u.statusAturan.patuhAnggaran ? "" : " - Defisit"}`;
    meterFillAnggaran.style.width = `${pctAnggaran}%`;
    meterFillAnggaran.className = "hud-meter-fill " + (u.statusAturan.patuhAnggaran ? "fill-green" : "fill-red");

    // 4. Meter Kuota Porsi
    if (meterValPorsi && meterFillPorsi) {
      const pctPorsi = Math.min(100, Math.round((u.totalPorsiTerpenuhi / Math.max(1, cockpitState.jumlahPengunjung)) * 100));
      meterValPorsi.textContent = `${u.totalPorsiTerpenuhi} / ${cockpitState.jumlahPengunjung} porsi (${pctPorsi}%)${u.statusAturan.patuhKuotaPengunjung ? "" : " - Kurang"}`;
      meterFillPorsi.style.width = `${pctPorsi}%`;
      meterFillPorsi.className = "hud-meter-fill " + (u.statusAturan.patuhKuotaPengunjung ? "fill-green" : "fill-red");
    }

    // 5. 7-Commodity Stock Gauge Matrix
    if (stockMatrix) {
      stockMatrix.innerHTML = u.evaluasiBahan.map((b) => {
        const barPct = Math.min(100, b.persenPakai);
        const barClass = b.cukup ? "normal" : "defisit";
        const statusTxt = b.cukup ? `${b.persenPakai}%` : `DEFISIT -${Math.abs(b.selisih)} ${b.satuan}`;
        const statusCol = b.cukup ? "var(--muted)" : "var(--negative)";
        return `
          <div class="hud-stock-row">
            <span class="hud-stock-name" title="${b.nama}"><code>${b.id}</code> ${b.labelPendek || b.nama}</span>
            <div class="hud-stock-bar-track">
              <div class="hud-stock-bar-fill ${barClass}" style="width: ${barPct}%;"></div>
            </div>
            <span class="hud-stock-status" style="color: ${statusCol};">${statusTxt}</span>
          </div>
        `;
      }).join("");
    }

    simpanInputSimulasi(cockpitState);

    const wadahGrafik = document.getElementById("beranda-chart-bahan");
    if (wadahGrafik) wadahGrafik.innerHTML = buatSvgGrafikBahan(u.evaluasiBahan);
    const wadahRingkasan = document.getElementById("beranda-ringkasan-menu");
    if (wadahRingkasan) renderRingkasanBeranda(u);
  }

  // Event Sliders
  sliderPengunjung?.addEventListener("input", (e) => {
    cockpitState.jumlahPengunjung = Number(e.target.value);
    cockpitState.kode = "kustom";
    sinkronkanUISliders();
    hitungDanPerbaruiHUD();
  });

  sliderAnggaran?.addEventListener("input", (e) => {
    cockpitState.batasAnggaran = Number(e.target.value);
    cockpitState.kode = "kustom";
    sinkronkanUISliders();
    hitungDanPerbaruiHUD();
  });

  sliderWaktu?.addEventListener("input", (e) => {
    cockpitState.waktuNormalMenit = Number(e.target.value);
    cockpitState.kode = "kustom";
    sinkronkanUISliders();
    hitungDanPerbaruiHUD();
  });

  // Event Radio Mode Gangguan (A mod 3 = 2)
  cockpit.querySelectorAll('input[name="cockpit-mode-gangguan"]').forEach((r) => {
    r.addEventListener("change", (e) => {
      cockpitState.modePerubahanMendadak = e.target.value;
      tampilkanToast(`Mode gangguan diubah ke: ${e.target.value === "cancel" ? "Pembatalan (Cancel)" : "Jadwal Ulang (Reschedule)"}`, "info");
      hitungDanPerbaruiHUD();
    });
  });

  // Event Stepper Buttons (event delegation agar aman pasca render)
  dishGrid?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-stepper-action]");
    if (!btn) return;
    const act = btn.getAttribute("data-stepper-action");
    const menuId = btn.getAttribute("data-menu-id");
    let saatIni = Number(cockpitState.menuDipilih?.[menuId] || 0);
    saatIni = act === "inc" ? Math.min(150, saatIni + 5) : Math.max(0, saatIni - 5);
    cockpitState.menuDipilih[menuId] = saatIni;
    cockpitState.kode = "kustom";
    sinkronkanUISliders();
    hitungDanPerbaruiHUD();
  });

  // Event Segmented Preset Tabs
  cockpit.querySelectorAll("[data-cockpit-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const presetKode = btn.getAttribute("data-cockpit-preset");
      if (presetKode === "normal") {
        cockpitState = JSON.parse(JSON.stringify(PRESET_SKENARIO.normal));
        tampilkanToast("Skenario 1 Normal (Optimal) diterapkan: 80 pengunjung, seluruh aturan aman.", "success");
      } else if (presetKode === "konflik") {
        cockpitState = JSON.parse(JSON.stringify(PRESET_SKENARIO.konflik));
        tampilkanToast("Skenario 2 Konflik diterapkan: defisit daging sapi dan tenggat terlampaui.", "warning");
      } else if (presetKode === "gangguan") {
        cockpitState = JSON.parse(JSON.stringify(PRESET_SKENARIO.normal));
        cockpitState.kode = "gangguan";
        cockpitState.modePerubahanMendadak = "cancel";
        cockpitState.menuTerdampakId = "MN-073";
        tampilkanToast("Simulasi gangguan (A mod 3 = 2): pesanan Ayam Bakar dibatalkan mendadak.", "info");
      } else {
        cockpitState.kode = "kustom";
        tampilkanToast("Mode Eksplorasi Bebas aktif: sesuaikan seluruh slider & porsi.", "info");
      }
      sinkronkanUISliders();
      hitungDanPerbaruiHUD();
    });
  });

  // Reset Cockpit
  btnResetCockpit?.addEventListener("click", () => {
    cockpitState = JSON.parse(JSON.stringify(PRESET_SKENARIO.normal));
    sinkronkanUISliders();
    hitungDanPerbaruiHUD();
    tampilkanToast("Cockpit dikembalikan ke Skenario 1 (Normal Optimal).", "info");
  });

  // Smart Healing: langsung terapkan hasil nyata bangunAlternatifSolusi()[0]
  btnApplyAlt1?.addEventListener("click", () => {
    const alt1 = bangunAlternatifSolusi(cockpitState)[0];
    if (!alt1) return;
    const petaBaru = {};
    for (const m of alt1.evaluasi.rincianMenu) {
      petaBaru[m.id] = m.porsiAktif;
    }
    cockpitState.menuDipilih = petaBaru;
    cockpitState.modePerubahanMendadak = "reschedule";
    cockpitState.kode = "kustom";
    sinkronkanUISliders();
    hitungDanPerbaruiHUD();
    tampilkanToast(`Alternatif 1 diterapkan: ${alt1.evaluasi.totalPorsiTerpenuhi} porsi cepat saji (${alt1.evaluasi.totalWaktuParalel} mnt).`, "success");
  });

  renderDishSteppers();
  sinkronkanUISliders();
  hitungDanPerbaruiHUD();
}

function renderRingkasanBeranda(dataEvaluasi) {
  const wadahRingkasan = document.getElementById("beranda-ringkasan-menu");
  if (!wadahRingkasan || !dataEvaluasi) return;
  const limaTeratas = dataEvaluasi.rincianMenu.slice(0, 5);
  wadahRingkasan.innerHTML = limaTeratas
    .map(
      (m, idx) => `
      <tr>
        <td class="num" style="color:var(--faint); font-weight:600;">${idx + 1}</td>
        <td><code>${m.id}</code> <strong>${m.nama}</strong></td>
        <td class="num"><span style="font-weight:600; color:${m.waktuBatchMenit <= 12 ? 'var(--positive)' : 'var(--text)'};">${m.waktuBatchMenit} mnt</span></td>
        <td class="num">${formatRupiah(m.hargaDasar)}</td>
        <td class="num"><strong style="color:var(--accent);">${m.skorKeputusan.toFixed(1)}</strong></td>
        <td><span class="status-pill ${m.terpenuhi ? "pill-pos" : "pill-neg"}">${m.terpenuhi ? "Terpenuhi" : "Konflik"}</span></td>
      </tr>
    `
    )
    .join("");
}

// Halaman Beranda (index.html): ringkasan cepat dan grafik alokasi
function inisialisasiBeranda() {
  renderKartuHidanganUnggulan("beranda-showcase-grid");
  const wadahGrafik = document.getElementById("beranda-chart-bahan");
  const wadahRingkasan = document.getElementById("beranda-ringkasan-menu");
  if (!wadahGrafik && !wadahRingkasan) return;

  function renderBeranda() {
    const inputAktif = ambilInputTersimpan();
    const hasil = jalankanSimulasiRestoran(inputAktif);
    const dataEvaluasi = hasil.solusiUtama || jalankanSimulasiRestoran(PRESET_SKENARIO.normal).solusiUtama;

    if (wadahGrafik && dataEvaluasi) {
      wadahGrafik.innerHTML = buatSvgGrafikBahan(dataEvaluasi.evaluasiBahan);
    }
    if (wadahRingkasan && dataEvaluasi) {
      renderRingkasanBeranda(dataEvaluasi);
    }
  }

  renderBeranda();
  window.addEventListener("theme-changed", renderBeranda);
}

// Halaman Katalog (katalog.html): tabel >= 10 baris (12 menu), filter kategori, pencarian, dan urut skor/waktu/harga
function inisialisasiKatalog() {
  renderKartuHidanganUnggulan("katalog-showcase-grid");
  const tbodyMenu = document.getElementById("tbody-katalog-menu");
  if (!tbodyMenu) return;

  const tfootMenu = document.getElementById("tfoot-katalog-menu");
  const inputCari = document.getElementById("filter-cari-menu");
  const selectKategori = document.getElementById("filter-kategori-menu");
  const selectUrut = document.getElementById("filter-urut-menu");
  const infoJumlah = document.getElementById("info-jumlah-katalog");

  function renderKatalog() {
    const kataKunci = (inputCari?.value || "").trim().toLowerCase();
    const kategori = selectKategori?.value || "semua";
    const modeUrut = selectUrut?.value || "skor";

    const semuaKatalog = getKatalogAktif(ambilInputTersimpan());
    let daftar = semuaKatalog.map((m) => {
      const skorObj = hitungSkorKeputusanMenu(m, 1);
      return { ...m, ...skorObj };
    });

    if (kategori !== "semua") {
      daftar = daftar.filter((m) => m.kategori === kategori);
    }
    if (kataKunci) {
      daftar = daftar.filter(
        (m) => m.nama.toLowerCase().includes(kataKunci) || m.id.toLowerCase().includes(kataKunci) || m.kategori.toLowerCase().includes(kataKunci)
      );
    }

    daftar.sort((a, b) => {
      if (modeUrut === "waktu") return a.waktuBatchMenit - b.waktuBatchMenit;
      if (modeUrut === "harga") return a.hargaDasar - b.hargaDasar;
      if (modeUrut === "id") return a.id.localeCompare(b.id);
      return b.skorKeputusan - a.skorKeputusan;
    });

    if (infoJumlah) {
      infoJumlah.textContent = "Menampilkan " + daftar.length + " dari " + semuaKatalog.length + " menu restoran";
    }

    if (daftar.length === 0) {
      tbodyMenu.innerHTML = `
        <tr>
          <td colspan="10">
            <div class="state-banner state-warn">
              <strong>Tidak ada menu yang cocok dengan filter pencarian.</strong>
              <span>Kosongkan kolom kata kunci atau pilih kategori "Semua Kategori" untuk melihat ${semuaKatalog.length} menu restoran.</span>
            </div>
          </td>
        </tr>
      `;
      if (tfootMenu) {
        tfootMenu.innerHTML = `<tr><th colspan="10">Tidak ada baris menu aktif untuk dihitung rata-ratanya.</th></tr>`;
      }
      return;
    }

    tbodyMenu.innerHTML = daftar
      .map(
        (m) => {
          const catClass = {
            "Utama Cepat": "cat-cepat",
            "Utama Reguler": "cat-reguler",
            "Utama Lambat": "cat-lambat",
            "Pendamping Sehat": "cat-sehat",
            "Utama Ekonomis": "cat-ekonomis"
          }[m.kategori] || "cat-cepat";

          return `
          <tr>
            <td><code>${m.id}</code></td>
            <td><strong>${m.nama}</strong></td>
            <td><span class="cat-pill ${catClass}">${m.kategori}</span></td>
            <td class="num">${formatRupiah(m.hargaReferensi)}</td>
            <td class="num" style="color:var(--accent); font-weight:600;">+${formatRupiah(m.seedTambahan)}</td>
            <td class="num"><strong>${formatRupiah(m.hargaDasar)}</strong></td>
            <td class="num"><span style="font-weight:600; color:${m.waktuBatchMenit <= 12 ? 'var(--positive)' : m.waktuBatchMenit >= 30 ? 'var(--negative)' : 'var(--warning)'};">${m.waktuBatchMenit} mnt</span></td>
            <td class="num">${m.kapasitasBatch} porsi</td>
            <td style="font-size:12.5px; color:var(--muted);">Sapi ${m.resep.B01}g, Ayam ${m.resep.B02}g, Seafood ${m.resep.B03}g, Beras/Mi ${m.resep.B04}g, Sayur ${m.resep.B05}g</td>
            <td class="num"><strong style="color:var(--accent); font-size:14px;">${m.skorKeputusan.toFixed(1)}</strong></td>
          </tr>
        `;
        }
      )
      .join("");

    if (tfootMenu) {
      const n = daftar.length;
      const rataRef = daftar.reduce((s, m) => s + m.hargaReferensi, 0) / n;
      const rataDasar = daftar.reduce((s, m) => s + m.hargaDasar, 0) / n;
      const rataWaktu = (daftar.reduce((s, m) => s + m.waktuBatchMenit, 0) / n).toFixed(1);
      const rataKap = (daftar.reduce((s, m) => s + m.kapasitasBatch, 0) / n).toFixed(1);
      const rataSkor = (daftar.reduce((s, m) => s + m.skorKeputusan, 0) / n).toFixed(1);
      tfootMenu.innerHTML = `
        <tr>
          <th colspan="3">Rata-rata (${n} Menu Ditampilkan)</th>
          <th class="num">${formatRupiah(rataRef)}</th>
          <th class="num">+Rp 7.200</th>
          <th class="num">${formatRupiah(rataDasar)}</th>
          <th class="num">${rataWaktu} mnt</th>
          <th class="num">${rataKap} porsi</th>
          <th>7 Komoditas Dapur (Sapi, Ayam, Seafood, Beras/Mi, Sayur, Bumbu, Minyak)</th>
          <th class="num">${rataSkor}</th>
        </tr>
      `;
    }
  }

  inputCari?.addEventListener("input", renderKatalog);
  selectKategori?.addEventListener("change", renderKatalog);
  selectUrut?.addEventListener("change", renderKatalog);
  renderKatalog();
}

// Halaman Form Simulasi (simulasi.html): M8 input text, number, radio, checkbox, select, textarea, submit, reset + kustomisasi resep
function inisialisasiFormSimulasi() {
  const form = document.getElementById("form-simulasi-restoran");
  if (!form) return;

  const wadahStok = document.getElementById("wadah-input-stok");
  const wadahMenu = document.getElementById("wadah-pilihan-menu");
  const selectMenuGangguan = document.getElementById("input-menu-terdampak");
  let menuTambahanAktif = ambilInputTersimpan().menuTambahan || [];

  // Render 7 input stok bahan baku
  if (wadahStok) {
    wadahStok.innerHTML = BAHAN_BAKU.map(
      (b) => `
      <div class="field-group col-3">
        <label for="stok-${b.id}">${b.nama} (<code>${b.id}</code>, ${b.satuan})</label>
        <input type="number" id="stok-${b.id}" name="stok_${b.id}" value="${b.stokNormal}" step="50" required />
        <span class="field-hint">Normal: ${b.stokNormal.toLocaleString("id-ID")} ${b.satuan}</span>
      </div>
    `
    ).join("");
  }

  function renderDaftarPilihanMenu(resepKustomMap = {}) {
    const semuaMenu = getKatalogAktif({ resepKustom: resepKustomMap, menuTambahan: menuTambahanAktif });
    if (wadahMenu) {
      wadahMenu.innerHTML = semuaMenu.map(
        (m) => `
        <div class="choice-item">
          <input type="checkbox" id="chk-${m.id}" name="chk_${m.id}" value="${m.id}" checked />
          <div style="flex:1; min-width:0;">
            <label for="chk-${m.id}" style="display:block; font-weight:600; cursor:pointer;">
              <code>${m.id}</code> ${m.nama}
            </label>
            <div class="meta-note">${formatRupiah(m.hargaDasar)}/porsi &bull; ${m.waktuBatchMenit} mnt/batch (${m.kapasitasBatch} porsi)</div>
            <div style="margin-top:6px; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <label for="porsi-${m.id}" class="meta-note">Target Porsi:</label>
              <input type="number" id="porsi-${m.id}" name="porsi_${m.id}" value="${m.porsiDefault}" min="0" max="300" style="width:84px; min-height:32px; padding:3px 6px;" />
            </div>
            <details class="resep-details">
              <summary>Ubah Takaran &amp; Waktu Resep</summary>
              <div class="resep-grid-mini">
                <label>Waktu (mnt)<input type="number" id="resep-waktu-${m.id}" value="${m.waktuBatchMenit}" min="1" /></label>
                <label>Kapasitas<input type="number" id="resep-kap-${m.id}" value="${m.kapasitasBatch}" min="1" /></label>
                <label>Sapi B01 (g)<input type="number" id="resep-B01-${m.id}" value="${m.resep.B01 || 0}" min="0" /></label>
                <label>Ayam B02 (g)<input type="number" id="resep-B02-${m.id}" value="${m.resep.B02 || 0}" min="0" /></label>
                <label>Seafood B03 (g)<input type="number" id="resep-B03-${m.id}" value="${m.resep.B03 || 0}" min="0" /></label>
                <label>Beras/Mi B04 (g)<input type="number" id="resep-B04-${m.id}" value="${m.resep.B04 || 0}" min="0" /></label>
                <label>Sayur B05 (g)<input type="number" id="resep-B05-${m.id}" value="${m.resep.B05 || 0}" min="0" /></label>
                <label>Bumbu B06 (g)<input type="number" id="resep-B06-${m.id}" value="${m.resep.B06 || 0}" min="0" /></label>
                <label>Minyak B07 (ml)<input type="number" id="resep-B07-${m.id}" value="${m.resep.B07 || 0}" min="0" /></label>
              </div>
            </details>
          </div>
        </div>
      `
      ).join("");
    }
    if (selectMenuGangguan) {
      const valLama = selectMenuGangguan.value;
      selectMenuGangguan.innerHTML = semuaMenu.map(
        (m) => `<option value="${m.id}">${m.id} - ${m.nama} (${m.waktuBatchMenit} mnt/batch)</option>`
      ).join("");
      if (valLama) selectMenuGangguan.value = valLama;
    }
  }

  renderDaftarPilihanMenu(ambilInputTersimpan().resepKustom || {});

  function isiFormDariPreset(presetObj) {
    menuTambahanAktif = JSON.parse(JSON.stringify(presetObj.menuTambahan || []));
    renderDaftarPilihanMenu(presetObj.resepKustom || {});

    const selPresetEl = document.getElementById("select-preset-skenario");
    if (selPresetEl) selPresetEl.value = presetObj.kode || "kustom";
    document.getElementById("input-nama-skenario").value = presetObj.namaSkenario || "Simulasi Kustom";
    document.getElementById("input-pengunjung").value = presetObj.jumlahPengunjung;
    document.getElementById("input-anggaran").value = presetObj.batasAnggaran;
    document.getElementById("input-waktu-normal").value = presetObj.waktuNormalMenit;
    document.getElementById("input-catatan").value = presetObj.catatanOperasional || "";
    if (selectMenuGangguan) selectMenuGangguan.value = presetObj.menuTerdampakId || "MN-076";

    const radioList = document.querySelectorAll('input[name="modePerubahanMendadak"]');
    radioList.forEach((r) => {
      r.checked = r.value === (presetObj.modePerubahanMendadak || "cancel");
    });

    for (const b of BAHAN_BAKU) {
      const el = document.getElementById("stok-" + b.id);
      if (el) el.value = presetObj.stokBahan?.[b.id] ?? b.stokNormal;
    }

    for (const m of getKatalogAktif({ menuTambahan: menuTambahanAktif })) {
      const porsi = Number(presetObj.menuDipilih?.[m.id] || 0);
      const chk = document.getElementById("chk-" + m.id);
      const inp = document.getElementById("porsi-" + m.id);
      if (chk) chk.checked = porsi > 0;
      if (inp) inp.value = porsi > 0 ? porsi : m.porsiDefault;
    }
  }

  function bacaInputDariForm() {
    const stokBahan = {};
    for (const b of BAHAN_BAKU) {
      const raw = document.getElementById("stok-" + b.id)?.value;
      stokBahan[b.id] = raw === "" || raw === undefined ? 0 : Number(raw);
    }

    const menuDipilih = {};
    const resepKustom = {};
    const katalog = getKatalogAktif({ menuTambahan: menuTambahanAktif });
    for (const m of katalog) {
      const aktif = document.getElementById("chk-" + m.id)?.checked;
      const porsi = Number(document.getElementById("porsi-" + m.id)?.value || 0);
      if (aktif && porsi > 0) {
        menuDipilih[m.id] = porsi;
      }

      const w = Number(document.getElementById("resep-waktu-" + m.id)?.value ?? m.waktuBatchMenit);
      const cap = Number(document.getElementById("resep-kap-" + m.id)?.value ?? m.kapasitasBatch);
      const rBaru = {};
      let berubah = w !== m.waktuBatchMenit || cap !== m.kapasitasBatch;
      for (const b of BAHAN_BAKU) {
        const val = Number(document.getElementById(`resep-${b.id}-${m.id}`)?.value ?? (m.resep[b.id] || 0));
        rBaru[b.id] = val;
        if (val !== (m.resep[b.id] || 0)) berubah = true;
      }
      if (berubah) {
        resepKustom[m.id] = { waktuBatchMenit: w, kapasitasBatch: cap, resep: rBaru };
      }
    }

    const modeRadio = document.querySelector('input[name="modePerubahanMendadak"]:checked');
    const rawPengunjung = document.getElementById("input-pengunjung")?.value;
    const rawAnggaran = document.getElementById("input-anggaran")?.value;
    const rawWaktu = document.getElementById("input-waktu-normal")?.value;

    return {
      kode: document.getElementById("select-preset-skenario")?.value || "kustom",
      namaSkenario: document.getElementById("input-nama-skenario")?.value || "Simulasi Kustom",
      jumlahPengunjung: rawPengunjung === "" || rawPengunjung === undefined ? 0 : Number(rawPengunjung),
      batasAnggaran: rawAnggaran === "" || rawAnggaran === undefined ? 0 : Number(rawAnggaran),
      waktuNormalMenit: rawWaktu === "" || rawWaktu === undefined ? 0 : Number(rawWaktu),
      modePerubahanMendadak: modeRadio ? modeRadio.value : "cancel",
      menuTerdampakId: selectMenuGangguan?.value || "MN-076",
      catatanOperasional: document.getElementById("input-catatan")?.value || "",
      stokBahan,
      menuDipilih,
      resepKustom,
      menuTambahan: menuTambahanAktif
    };
  }

  function jalankanDanTampilkanRingkasan() {
    const inputData = bacaInputDariForm();
    simpanInputSimulasi(inputData);
    const hasil = jalankanSimulasiRestoran(inputData);
    renderRingkasanLangsungSimulasi(hasil);
  }

  // Tambah Resep Menu Baru (Soal 07: pengguna memasukkan resep menu)
  document.getElementById("btn-tambah-menu-kustom")?.addEventListener("click", () => {
    const nama = (document.getElementById("kustom-nama")?.value || "").trim();
    if (!nama) {
      tampilkanToast("Masukkan nama menu baru terlebih dahulu.", "warning");
      document.getElementById("kustom-nama")?.focus();
      return;
    }
    const idBaru = "MN-0" + (84 + menuTambahanAktif.length);
    const porsiBaru = Math.max(1, Number(document.getElementById("kustom-porsi")?.value || 10));
    const resepBaru = {};
    for (const b of BAHAN_BAKU) {
      resepBaru[b.id] = Math.max(0, Number(document.getElementById("kustom-" + b.id)?.value || 0));
    }
    const menuBaru = {
      id: idBaru,
      nama,
      kategori: "Menu Kustom",
      hargaReferensi: Math.max(1000, Number(document.getElementById("kustom-harga")?.value || 18000)),
      waktuBatchMenit: Math.max(1, Number(document.getElementById("kustom-waktu")?.value || 10)),
      kapasitasBatch: Math.max(1, Number(document.getElementById("kustom-kapasitas")?.value || 12)),
      porsiDefault: porsiBaru,
      resep: resepBaru
    };

    const currentState = bacaInputDariForm();
    menuTambahanAktif.push(menuBaru);
    currentState.menuTambahan = menuTambahanAktif;
    currentState.menuDipilih[idBaru] = porsiBaru;
    isiFormDariPreset(currentState);
    jalankanDanTampilkanRingkasan();
    document.getElementById("kustom-nama").value = "";
    tampilkanToast(`Resep "${nama}" (${idBaru}) ditambahkan dengan Seed NIM +Rp 7.200.`, "success");
  });

  // Tombol preset cepat
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kode = btn.getAttribute("data-preset");
      const preset = PRESET_SKENARIO[kode];
      if (preset) {
        const selPreset = document.getElementById("select-preset-skenario");
        if (selPreset) selPreset.value = kode;
        isiFormDariPreset(JSON.parse(JSON.stringify(preset)));
        jalankanDanTampilkanRingkasan();
      }
    });
  });

  document.getElementById("select-preset-skenario")?.addEventListener("change", (e) => {
    const kode = e.target.value;
    if (PRESET_SKENARIO[kode]) {
      isiFormDariPreset(JSON.parse(JSON.stringify(PRESET_SKENARIO[kode])));
      jalankanDanTampilkanRingkasan();
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    jalankanDanTampilkanRingkasan();
    const boxHasil = document.getElementById("ringkasan-hasil-simulasi");
    boxHasil?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Reaktivitas Langsung (21st.dev style): perbarui hasil seketika saat input diubah
  let timerDebounce;
  form.addEventListener("input", () => {
    clearTimeout(timerDebounce);
    timerDebounce = setTimeout(() => {
      jalankanDanTampilkanRingkasan();
    }, 150);
  });
  form.addEventListener("change", () => {
    jalankanDanTampilkanRingkasan();
  });

  form.addEventListener("reset", () => {
    setTimeout(() => {
      menuTambahanAktif = [];
      isiFormDariPreset(JSON.parse(JSON.stringify(PRESET_SKENARIO.normal)));
      const selPreset = document.getElementById("select-preset-skenario");
      if (selPreset) selPreset.value = "normal";
      jalankanDanTampilkanRingkasan();
    }, 10);
  });

  // Muat state awal dari parameter URL, localStorage, atau preset default
  const urlParams = new URLSearchParams(window.location.search);
  const qPreset = urlParams.get("preset");
  const awal = (qPreset && PRESET_SKENARIO[qPreset]) ? JSON.parse(JSON.stringify(PRESET_SKENARIO[qPreset])) : ambilInputTersimpan();
  const selPreset = document.getElementById("select-preset-skenario");
  if (selPreset && qPreset && PRESET_SKENARIO[qPreset]) selPreset.value = qPreset;
  isiFormDariPreset(awal);
  jalankanDanTampilkanRingkasan();
}

function renderRingkasanLangsungSimulasi(hasil) {
  const wadah = document.getElementById("ringkasan-hasil-simulasi");
  if (!wadah) return;

  if (!hasil.validasi.valid) {
    wadah.innerHTML = `
      <div class="state-banner state-error">
        <strong>Keadaan 3 Terdeteksi: Input Tidak Valid (${hasil.input.namaSkenario})</strong>
        <p>Sistem menolak kalkulasi kombinatorial karena ditemukan pelanggaran batas validasi input:</p>
        <ul class="styled-list">
          ${hasil.validasi.penyebab.map((p) => `<li><strong>Penyebab:</strong> ${p}</li>`).join("")}
        </ul>
        <p style="margin-top:6px;"><strong>Rekomendasi Perbaikan Langkah demi Langkah:</strong></p>
        <ol class="styled-list">
          ${hasil.validasi.rekomendasi.map((r) => `<li>${r}</li>`).join("")}
        </ol>
        <div style="margin-top:8px;">
          <a href="evaluasi.html" class="btn btn-primary">Buka Detail Laporan di Halaman Evaluasi</a>
        </div>
      </div>
    `;
    return;
  }

  const u = hasil.solusiUtama;
  const kelasBanner = u.semuaTerpenuhi ? "state-ok" : "state-warn";
  const judulBanner = u.semuaTerpenuhi
    ? "Keadaan 1 (Normal / Optimal): Seluruh Aturan Prioritas & Kuota Porsi Terpenuhi"
    : "Keadaan 2 (Konflik / Keterbatasan): Ditemukan " + u.daftarKonflik.length + " Benturan Aturan & " + u.itemTakTerpenuhi.length + " Item Bermasalah";

  wadah.innerHTML = `
    <div class="state-banner ${kelasBanner}">
      <strong>${judulBanner}</strong>
      <span>Tenggat Efektif (C mod 3 = 2): <strong>${u.tenggatEfektifMenit} menit</strong> vs Estimasi Dapur: <strong>${u.totalWaktuParalel} menit</strong> &bull; Total Biaya: <strong>${formatRupiah(u.totalBiaya)}</strong> dari Anggaran <strong>${formatRupiah(hasil.input.batasAnggaran)}</strong> &bull; Porsi Aktif: <strong>${u.totalPorsiTerpenuhi}/${hasil.input.jumlahPengunjung}</strong> pengunjung.</span>
      ${u.infoPerubahanMendadak ? `<span><strong>Efek Perubahan Mendadak (A mod 3 = 2):</strong> ${u.infoPerubahanMendadak}</span>` : ""}
      <div style="margin-top:6px; display:flex; gap:8px; flex-wrap:wrap;">
        <a href="evaluasi.html" class="btn btn-primary">Lihat Analisis 2 Alternatif Solusi & Alasan Keputusan Lengkap</a>
      </div>
    </div>
  `;
}

// Halaman Hasil & Evaluasi (evaluasi.html)
function inisialisasiHalamanEvaluasi() {
  const wadahUtama = document.getElementById("evaluasi-konten-dinamis");
  if (!wadahUtama) return;

  function renderEvaluasiDariInput(inputData) {
    simpanInputSimulasi(inputData);
    const hasil = jalankanSimulasiRestoran(inputData);

    // Sinkronkan kontrol penguji cepat dosen tanpa memutus ketikan aktif
    const aktifEl = document.activeElement;
    const inpPengunjung = document.getElementById("uji-dosen-pengunjung");
    const inpAnggaran = document.getElementById("uji-dosen-anggaran");
    const inpWaktu = document.getElementById("uji-dosen-waktu");
    const inpStokSapi = document.getElementById("uji-dosen-sapi");
    if (inpPengunjung && aktifEl !== inpPengunjung) inpPengunjung.value = inputData.jumlahPengunjung;
    if (inpAnggaran && aktifEl !== inpAnggaran) inpAnggaran.value = inputData.batasAnggaran;
    if (inpWaktu && aktifEl !== inpWaktu) inpWaktu.value = inputData.waktuNormalMenit;
    if (inpStokSapi && aktifEl !== inpStokSapi) inpStokSapi.value = inputData.stokBahan?.B01 ?? 2800;

    if (!hasil.validasi.valid) {
      wadahUtama.innerHTML = `
        <div class="panel">
          <div class="panel-head">
            <h2>Diagnosis Input Tidak Valid (${hasil.input.namaSkenario})</h2>
            <span class="status-pill pill-neg">Kalkulasi Dihentikan</span>
          </div>
          <div class="state-banner state-error">
            <strong>Pesan Penyebab Kegagalan Validasi Input:</strong>
            <ul class="styled-list">
              ${hasil.validasi.penyebab.map((p) => `<li>${p}</li>`).join("")}
            </ul>
          </div>
          <div class="state-banner state-ok">
            <strong>Rekomendasi Perbaikan untuk Penguji / Pengguna:</strong>
            <ol class="styled-list">
              ${hasil.validasi.rekomendasi.map((r) => `<li>${r}</li>`).join("")}
            </ol>
          </div>
        </div>
      `;
      return;
    }

    const u = hasil.solusiUtama;
    const alt1 = hasil.alternatif[0];
    const alt2 = hasil.alternatif[1];

    const htmlKonflik = u.daftarKonflik.length === 0
      ? `<div class="state-banner state-ok"><strong>Seluruh 4 Aturan Prioritas Terpenuhi Tanpa Konflik.</strong><span>Kombinasi menu dapat langsung dieksekusi oleh dapur sesuai urutan Skor Keputusan.</span></div>`
      : u.daftarKonflik.map((k) => `
          <div class="state-banner state-error">
            <strong>Pelanggaran ${k.aturan}</strong>
            <span>${k.detail}</span>
          </div>
        `).join("");

    const htmlItemGagal = u.itemTakTerpenuhi.length === 0
      ? `<tr><td colspan="5">Seluruh menu yang dipilih dapat dipenuhi 100% tanpa defisit bahan maupun pelanggaran tenggat waktu.</td></tr>`
      : u.itemTakTerpenuhi.map((it) => `
          <tr>
            <td><code>${it.id}</code></td>
            <td><strong>${it.nama}</strong></td>
            <td class="num">${it.porsiAwal} porsi</td>
            <td class="num">${it.porsiAktif} porsi</td>
            <td><span class="text-neg">${it.alasan}</span></td>
          </tr>
        `).join("");

    wadahUtama.innerHTML = `
      <div class="kpi-strip">
        <div class="kpi-cell">
          <span class="kpi-label">Status Keputusan (${hasil.input.namaSkenario})</span>
          <span class="kpi-value">${u.semuaTerpenuhi ? "Optimal" : "Konflik"}</span>
          <span class="kpi-delta ${u.semuaTerpenuhi ? "text-pos" : "text-neg"}">${u.daftarKonflik.length} aturan dilanggar, ${u.itemTakTerpenuhi.length} menu terkendala</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">Waktu Dapur vs Tenggat Efektif (C mod 3 = 2)</span>
          <span class="kpi-value">${u.totalWaktuParalel} / ${u.tenggatEfektifMenit} mnt</span>
          <span class="kpi-delta ${u.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">Waktu normal ${hasil.input.waktuNormalMenit} mnt dipotong 25%</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">Total Biaya vs Batas Anggaran (Seed +Rp 7.200)</span>
          <span class="kpi-value">${formatRupiah(u.totalBiaya)}</span>
          <span class="kpi-delta ${u.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">Selisih: ${formatRupiah(u.selisihAnggaran)} dari ${formatRupiah(hasil.input.batasAnggaran)}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">Pemenuhan Porsi Pengunjung</span>
          <span class="kpi-value">${u.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</span>
          <span class="kpi-delta ${u.statusAturan.patuhKuotaPengunjung ? "text-pos" : "text-neg"}">Skor rata-rata solusi: ${u.skorRataSolusi}</span>
        </div>
      </div>

      <div class="grid-12">
        <div class="panel col-6">
          <div class="panel-head">
            <h2>Evaluasi Konflik Aturan</h2>
            <span class="meta-note">Prioritas P1 s.d. P4 &amp; A mod 3 = 2</span>
          </div>
          ${u.infoPerubahanMendadak ? `<div class="state-banner state-warn"><strong>Perubahan Mendadak (A mod 3 = 2):</strong><span>${u.infoPerubahanMendadak}</span></div>` : ""}
          ${htmlKonflik}
        </div>

        <div class="panel col-6">
          <div class="panel-head">
            <h2>Pemakaian 7 Bahan Gudang</h2>
            <span class="meta-note">Merah menandakan defisit stok</span>
          </div>
          ${buatSvgGrafikBahan(u.evaluasiBahan)}
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <h2>Item Menu Tak Terpenuhi</h2>
          <span class="status-pill ${u.itemTakTerpenuhi.length === 0 ? "pill-pos" : "pill-neg"}">${u.itemTakTerpenuhi.length} Item Terkendala</span>
        </div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel item menu tak terpenuhi">
          <table>
            <thead>
              <tr>
                <th>ID Menu</th>
                <th>Nama Hidangan</th>
                <th class="num">Porsi Diminta</th>
                <th class="num">Porsi Aktif</th>
                <th>Penyebab Tak Dapat Dipenuhi (Bahan / Waktu / Gangguan Mendadak)</th>
              </tr>
            </thead>
            <tbody>
              ${htmlItemGagal}
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <h2>Urutan Skor Keputusan Menu</h2>
          <span class="meta-note">D mod 2 = 0 (Skor) &amp; B mod 3 = 1 (Optimasi Waktu)</span>
        </div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel urutan skor keputusan menu">
          <table>
            <thead>
              <tr>
                <th class="num">Urutan</th>
                <th>ID &amp; Nama Menu</th>
                <th class="num">Porsi Aktif</th>
                <th class="num">Harga Dasar (+7.200)</th>
                <th class="num">Subtotal Biaya</th>
                <th class="num">Durasi Dapur</th>
                <th class="num">Skor Keputusan</th>
                <th>Alasan Urutan Keputusan &amp; Status</th>
              </tr>
            </thead>
            <tbody>
              ${u.rincianMenu.map((m, idx) => `
                <tr>
                  <td class="num">${idx + 1}</td>
                  <td><code>${m.id}</code> <strong>${m.nama}</strong><br/><span class="meta-note">${m.statusGangguan}</span></td>
                  <td class="num">${m.porsiAktif} porsi (${m.jumlahBatch} batch)</td>
                  <td class="num">${formatRupiah(m.hargaDasar)}</td>
                  <td class="num">${formatRupiah(m.biayaMenu)}</td>
                  <td class="num">${m.durasiMenuMenit} mnt</td>
                  <td class="num"><strong>${m.skorKeputusan.toFixed(1)}</strong></td>
                  <td>
                    <span class="status-pill ${m.terpenuhi ? "pill-pos" : "pill-neg"}">${m.terpenuhi ? "Layak" : "Terkendala"}</span>
                    <div class="meta-note" style="margin-top:4px;">${m.alasanUrutan}</div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel" id="evaluasi-alternatif">
        <div class="panel-head">
          <h2>Perbandingan 2 Alternatif Solusi</h2>
          <span class="meta-note">Rekomendasi pemulihan saat solusi utama konflik</span>
        </div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Tabel perbandingan alternatif solusi">
          <table>
            <thead>
              <tr>
                <th>Indikator Evaluasi</th>
                <th>Solusi Utama (Rencana Awal)</th>
                <th>${alt1.judul}</th>
                <th>${alt2.judul}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Strategi Alokasi</strong></td>
                <td>Kombinasi input pengguna dengan efek perubahan mendadak pada <code>${hasil.input.menuTerdampakId}</code>.</td>
                <td>${alt1.strategi}</td>
                <td>${alt2.strategi}</td>
              </tr>
              <tr>
                <td><strong>Kombinasi Menu Direkomendasikan</strong></td>
                <td>${u.rincianMenu.map((m) => `<code>${m.id}</code> (${m.porsiAktif}p)`).join(", ")}</td>
                <td>${alt1.evaluasi.rincianMenu.map((m) => `<code>${m.id}</code> ${m.nama} (${m.porsiAktif}p)`).join(", ")}</td>
                <td>${alt2.evaluasi.rincianMenu.map((m) => `<code>${m.id}</code> ${m.nama} (${m.porsiAktif}p)`).join(", ")}</td>
              </tr>
              <tr>
                <td><strong>Estimasi Waktu vs Tenggat (${u.tenggatEfektifMenit} mnt)</strong></td>
                <td><span class="${u.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">${u.totalWaktuParalel} menit (${u.statusAturan.patuhWaktu ? "Patuh" : "Melanggar"})</span></td>
                <td><span class="${alt1.evaluasi.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">${alt1.evaluasi.totalWaktuParalel} menit (${alt1.evaluasi.statusAturan.patuhWaktu ? "Patuh" : "Melanggar"})</span></td>
                <td><span class="${alt2.evaluasi.statusAturan.patuhWaktu ? "text-pos" : "text-neg"}">${alt2.evaluasi.totalWaktuParalel} menit (${alt2.evaluasi.statusAturan.patuhWaktu ? "Patuh" : "Melanggar"})</span></td>
              </tr>
              <tr>
                <td><strong>Status Stok 7 Bahan Baku</strong></td>
                <td><span class="${u.statusAturan.patuhBahan ? "text-pos" : "text-neg"}">${u.bahanDefisit.length === 0 ? "100% Cukup" : "Defisit " + u.bahanDefisit.length + " Bahan"}</span></td>
                <td><span class="${alt1.evaluasi.statusAturan.patuhBahan ? "text-pos" : "text-neg"}">${alt1.evaluasi.bahanDefisit.length === 0 ? "100% Cukup (Tanpa Defisit)" : "Defisit " + alt1.evaluasi.bahanDefisit.length + " Bahan"}</span></td>
                <td><span class="${alt2.evaluasi.statusAturan.patuhBahan ? "text-pos" : "text-neg"}">${alt2.evaluasi.bahanDefisit.length === 0 ? "100% Cukup (Tanpa Defisit)" : "Defisit " + alt2.evaluasi.bahanDefisit.length + " Bahan"}</span></td>
              </tr>
              <tr>
                <td><strong>Total Biaya vs Anggaran (${formatRupiah(hasil.input.batasAnggaran)})</strong></td>
                <td><span class="${u.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">${formatRupiah(u.totalBiaya)} (Sisa: ${formatRupiah(u.selisihAnggaran)})</span></td>
                <td><span class="${alt1.evaluasi.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">${formatRupiah(alt1.evaluasi.totalBiaya)} (Sisa: ${formatRupiah(alt1.evaluasi.selisihAnggaran)})</span></td>
                <td><span class="${alt2.evaluasi.statusAturan.patuhAnggaran ? "text-pos" : "text-neg"}">${formatRupiah(alt2.evaluasi.totalBiaya)} (Sisa: ${formatRupiah(alt2.evaluasi.selisihAnggaran)})</span></td>
              </tr>
              <tr>
                <td><strong>Total Porsi Terpenuhi (Target ${hasil.input.jumlahPengunjung})</strong></td>
                <td><strong>${u.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td>
                <td><strong>${alt1.evaluasi.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td>
                <td><strong>${alt2.evaluasi.totalPorsiTerpenuhi} / ${hasil.input.jumlahPengunjung} porsi</strong></td>
              </tr>
              <tr>
                <td><strong>Rata-rata Skor Keputusan</strong></td>
                <td><strong>${u.skorRataSolusi}</strong></td>
                <td><strong>${alt1.evaluasi.skorRataSolusi}</strong></td>
                <td><strong>${alt2.evaluasi.skorRataSolusi}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Tombol pemilih 3 skenario pengujian pada halaman evaluasi
  document.querySelectorAll("[data-eval-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kode = btn.getAttribute("data-eval-preset");
      if (PRESET_SKENARIO[kode]) {
        renderEvaluasiDariInput(JSON.parse(JSON.stringify(PRESET_SKENARIO[kode])));
      }
    });
  });

  // Panel uji konsistensi dosen (mengubah 1 input secara langsung saat presentasi)
  const terapkanUjiDosen = () => {
    const saatIni = ambilInputTersimpan();
    saatIni.namaSkenario = "Uji Konsistensi Dosen (Input Diubah Langsung)";
    const bacaAngka = (id, fallback) => {
      const el = document.getElementById(id);
      if (!el) return fallback;
      if (el.value === "") return 0;
      const num = Number(el.value);
      return Number.isFinite(num) ? num : fallback;
    };
    saatIni.jumlahPengunjung = bacaAngka("uji-dosen-pengunjung", saatIni.jumlahPengunjung);
    saatIni.batasAnggaran = bacaAngka("uji-dosen-anggaran", saatIni.batasAnggaran);
    saatIni.waktuNormalMenit = bacaAngka("uji-dosen-waktu", saatIni.waktuNormalMenit);
    if (!saatIni.stokBahan) saatIni.stokBahan = {};
    saatIni.stokBahan.B01 = bacaAngka("uji-dosen-sapi", 2800);
    renderEvaluasiDariInput(saatIni);
  };
  document.getElementById("btn-terapkan-uji-dosen")?.addEventListener("click", terapkanUjiDosen);

  // Reaktivitas uji dosen seketika dengan debounce singkat agar input 0/negatif terbaca utuh
  let timerUjiDosen;
  [
    "uji-dosen-pengunjung",
    "uji-dosen-anggaran",
    "uji-dosen-waktu",
    "uji-dosen-sapi"
  ].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => {
      clearTimeout(timerUjiDosen);
      timerUjiDosen = setTimeout(terapkanUjiDosen, 180);
    });
  });

  const btnResetEval = document.getElementById("btn-reset-evaluasi");
  btnResetEval?.addEventListener("click", () => {
    renderEvaluasiDariInput(JSON.parse(JSON.stringify(PRESET_SKENARIO.konflik)));
  });

  renderEvaluasiDariInput(ambilInputTersimpan());
}

document.addEventListener("DOMContentLoaded", () => {
  inisialisasiTema();
  inisialisasiModalResep();
  inisialisasiCockpitBeranda();
  inisialisasiBeranda();
  inisialisasiKatalog();
  inisialisasiFormSimulasi();
  inisialisasiHalamanEvaluasi();
});
