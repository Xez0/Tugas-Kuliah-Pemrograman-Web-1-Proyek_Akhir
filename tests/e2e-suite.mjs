import { Browser, sleep } from 'file:///C:/Users/DELL/.gemini/config/skills/design-taste-frontend/scripts/lib/cdp.mjs';
import { createServer } from 'node:http';
import { join, extname, normalize, sep } from 'node:path';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';

const projectRoot = 'C:/Users/DELL/Downloads/tugas-kuliah/proyek-akhir-web1-241011402572';
const buktiDir = join(projectRoot, 'bukti-uji');
const inspectTmpDir = 'C:/Windows/Temp/restodecide-inspect';
mkdirSync(buktiDir, { recursive: true });
mkdirSync(inspectTmpDir, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
  '.wav': 'audio/wav'
};

function startServer(rootDir) {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fullPath = normalize(join(rootDir, rel));
      if (!fullPath.startsWith(normalize(rootDir + sep)) || !existsSync(fullPath) || statSync(fullPath).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      const data = readFileSync(fullPath);
      const mime = MIME[extname(fullPath).toLowerCase()] || 'application/octet-stream';
      const range = req.headers.range;
      if (range) {
        const m = /bytes=(\d+)-(\d*)/.exec(range);
        if (m) {
          const s = Number(m[1]);
          const e = m[2] ? Math.min(Number(m[2]), data.length - 1) : data.length - 1;
          res.writeHead(206, { 'Content-Range': `bytes ${s}-${e}/${data.length}`, 'Accept-Ranges': 'bytes', 'Content-Length': e - s + 1, 'Content-Type': mime });
          res.end(data.subarray(s, e + 1)); return;
        }
      }
      res.writeHead(200, { 'Content-Type': mime, 'Content-Length': data.length, 'Accept-Ranges': 'bytes' });
      res.end(data);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` }));
  });
}

async function runE2ESuite() {
  console.log('==========================================================');
  console.log('E2E SUITE: RESTODECIDE 72 (SISTEM SEDERHANA & IMPECCABLE)');
  console.log('NIM: 241011402572 - Hadi Sulaiman');
  console.log('==========================================================\n');

  const { server, baseUrl } = await startServer(projectRoot);
  const browser = await Browser.launch({ width: 1440, height: 900 });
  const page = await browser.newPage({ width: 1440, height: 900 });
  await page.send('Network.enable');

  const httpFailures = [];
  const consoleErrorLogs = [];
  browser.on(page.sessionId, 'Network.responseReceived', (p) => {
    if (p.response && p.response.status >= 400) httpFailures.push(`${p.response.status} ${p.response.url}`);
  });
  browser.on(page.sessionId, 'Runtime.consoleAPICalled', (p) => {
    if (p.type === 'error') consoleErrorLogs.push((p.args || []).map((a) => a.value ?? '').join(' '));
  });

  let total = 0, passed = 0, failed = 0;
  function assert(desc, ok, detail = '') {
    total++;
    if (ok) { passed++; console.log(`  [PASS] ${desc}`); }
    else { failed++; console.error(`  [FAIL] ${desc} -> ${detail}`); }
  }

  async function typeInput(selector, text) {
    await page.eval((s) => { const el = document.querySelector(s); if (el) { el.focus(); el.select?.(); } }, selector);
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'a', modifiers: 2 });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', modifiers: 2 });
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Backspace', windowsVirtualKeyCode: 8 });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Backspace', windowsVirtualKeyCode: 8 });
    if (text) await page.send('Input.insertText', { text });
    await page.eval((s) => document.querySelector(s)?.dispatchEvent(new Event('input', { bubbles: true })), selector);
  }

  try {
    console.log('1. Memeriksa 7 Halaman via HTTP...');
    const pages = [
      { file: 'index.html', title: 'Beranda' },
      { file: 'profil.html', title: 'Tentang Proyek' },
      { file: 'katalog.html', title: 'Katalog' },
      { file: 'multimedia.html', title: 'Multimedia' },
      { file: 'simulasi.html', title: 'Simulasi' },
      { file: 'evaluasi.html', title: 'Hasil & Evaluasi' },
      { file: 'frameset-demo.html', title: 'Frameset' }
    ];
    for (const p of pages) {
      page.consoleErrors = []; httpFailures.length = 0; consoleErrorLogs.length = 0;
      await page.goto(`${baseUrl}/${p.file}`, { settleMs: 600 });
      const info = await page.eval(async (isFs) => {
        const imgs = Array.from(document.querySelectorAll('img'));
        await Promise.all(imgs.map((img) => img.complete ? Promise.resolve() : new Promise((r) => {
          img.addEventListener('load', r, { once: true });
          img.addEventListener('error', r, { once: true });
          setTimeout(r, 4000);
        })));
        return {
          title: document.title,
          broken: imgs.filter((i) => !i.complete || i.naturalWidth === 0).length,
          overflow: !isFs && document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
        };
      }, p.file === 'frameset-demo.html');
      assert(`Halaman ${p.file} dimuat valid`, info.title.includes(p.title), info.title);
      assert(`Halaman ${p.file} bebas error JS/HTTP`, page.consoleErrors.length === 0 && consoleErrorLogs.length === 0 && httpFailures.length === 0, httpFailures.join(','));
      assert(`Halaman ${p.file} tanpa gambar rusak`, info.broken === 0);
      if (p.file !== 'frameset-demo.html') assert(`Desktop 1440px ${p.file} tanpa overflow horizontal`, !info.overflow);
    }

    console.log('\n2. Memeriksa Beranda & Katalog 10 Menu...');
    await page.goto(`${baseUrl}/index.html`, { settleMs: 400 });
    await page.screenshot({ path: join(inspectTmpDir, 'desktop-index-calm.png'), format: 'png', fullPage: true });
    const berandaInfo = await page.eval(() => ({
      rows: document.querySelectorAll('#beranda-ringkasan-menu tr').length,
      hasHero: !!document.querySelector('.hero-banner'),
      hasSidebar: !!document.querySelector('aside#sidebar-left'),
      navBtnHidden: getComputedStyle(document.getElementById('btn-nav-toggle')).display === 'none',
      mainW: Math.round(document.getElementById('main-content')?.getBoundingClientRect().width || 0),
      brand: document.body.textContent.includes('Dapur Nusantara 72')
    }));
    assert('Beranda penuh lapang di desktop (>=1000px), Dapur Nusantara 72, tombol Menu tersembunyi, 5 menu teratas',
      berandaInfo.rows === 5 && !berandaInfo.hasHero && berandaInfo.hasSidebar && berandaInfo.navBtnHidden && berandaInfo.mainW >= 1000 && berandaInfo.brand, JSON.stringify(berandaInfo));

    await page.goto(`${baseUrl}/katalog.html`, { settleMs: 400 });
    const kat = await page.eval(() => ({
      rows: document.querySelectorAll('#tbody-katalog-menu tr').length,
      tfoot: document.getElementById('tfoot-katalog-menu')?.textContent || ''
    }));
    assert('Katalog merender 10 entri + tfoot rata-rata', kat.rows === 10 && kat.tfoot.includes('10 Menu'), JSON.stringify(kat));
    await typeInput('#filter-cari-menu', 'Rawon');
    await sleep(150);
    const katSearch = await page.eval(() => document.querySelectorAll('#tbody-katalog-menu tr').length);
    assert('Pencarian "Rawon" menyaring tabel katalog', katSearch === 1, `Rows=${katSearch}`);

    await page.goto(`${baseUrl}/profil.html`, { settleMs: 300 });
    const anchors = await page.eval(() => ({
      nim: !!document.querySelector('a[href="#perhitungan-nim"]') && !!document.getElementById('perhitungan-nim'),
      aturan: !!document.querySelector('a[href="#aturan-eksplisit"]') && !!document.getElementById('aturan-eksplisit'),
      mailto: !!document.querySelector('a[href^="mailto:"]'),
      eksternal: !!document.querySelector('a[target="_blank"][href^="https://"]')
    }));
    assert('M5 profil.html: anchor #perhitungan-nim & #aturan-eksplisit tertaut + mailto + tautan eksternal',
      anchors.nim && anchors.aturan && anchors.mailto && anchors.eksternal, JSON.stringify(anchors));

    console.log('\n3. Menguji Video WebM, Audio WAV, Iframe & Frameset...');
    await page.goto(`${baseUrl}/multimedia.html`, { settleMs: 800 });
    const media = await page.eval(async () => {
      const v = document.querySelector('video');
      const a = document.querySelector('audio');
      let playOk = false;
      if (v) {
        try { v.muted = true; await v.play(); await new Promise((r) => setTimeout(r, 300)); playOk = v.readyState >= 2 && v.videoWidth > 0 && !v.paused; v.pause(); } catch {}
      }
      return { imgs: document.querySelectorAll('#galeri-gambar img').length, playOk, audioDur: a?.duration || 0, iframeSrc: document.querySelector('iframe')?.getAttribute('src') || '' };
    });
    assert('Multimedia 6 foto lokal & video WebM playable', media.imgs === 6 && media.playOk, JSON.stringify(media));
    assert('Audio WAV valid & Iframe menunjuk ke frame-content.html', media.audioDur > 0 && media.iframeSrc.includes('frame-content.html'));

    await page.goto(`${baseUrl}/frameset-demo.html`, { settleMs: 600 });
    const frameCount = await page.eval(() => Array.from(document.querySelectorAll('frame')).filter((f) => f.contentDocument?.body?.innerText.trim()).length);
    assert('Frameset M9 memuat 3 frame dokumen', frameCount === 3);

    console.log('\n4. Menguji Simulasi 3 Skenario & Kelola Resep...');
    await page.goto(`${baseUrl}/simulasi.html`, { settleMs: 500 });
    await page.screenshot({ path: join(inspectTmpDir, 'desktop-simulasi-calm.png'), format: 'png', fullPage: true });
    const simUi = await page.eval(() => ({
      hasGangguanPanel: document.getElementById('panel-gangguan')?.tagName === 'SECTION',
      hasResepDetails: document.getElementById('panel-kelola-resep')?.tagName === 'DETAILS',
      hasKapasitasInput: !!document.getElementById('input-kapasitas'),
      hasPromoInput: !!document.getElementById('input-promo'),
      menuCols: document.getElementById('wadah-pilihan-menu')?.closest('table')?.querySelectorAll('thead th').length || 0,
      hasPresetSelect: !!document.getElementById('select-preset-skenario')
    }));
    assert('Simulasi lengkap (panel A mod 3 terbuka, kapasitas, promo %, <details> resep, 4 kolom menu, tanpa dropdown preset ganda)',
      simUi.hasGangguanPanel && simUi.hasResepDetails && simUi.hasKapasitasInput && simUi.hasPromoInput && simUi.menuCols === 4 && !simUi.hasPresetSelect, JSON.stringify(simUi));
    await page.eval(() => document.querySelector('button[data-preset="normal"]')?.click());
    await sleep(300);
    const s1Txt = await page.eval(() => document.getElementById('ringkasan-hasil-simulasi')?.textContent || '');
    assert('Skenario 1 Normal berstatus Optimal + Pendapatan Rp 2.695.000 + Profit +Rp 654.000',
      s1Txt.includes('Optimal') && s1Txt.includes('2.695.000') && s1Txt.includes('654.000'), s1Txt);

    await page.goto(`${baseUrl}/evaluasi.html`, { settleMs: 500 });
    await page.screenshot({ path: join(buktiDir, 'bukti-1-skenario-normal.png'), format: 'png', fullPage: true });
    const eval1 = await page.eval(() => document.getElementById('evaluasi-konten-dinamis')?.textContent || '');
    assert('Evaluasi Skenario 1 menampilkan Optimal, 80/90 kursi, Best Seller MN-077, Profit +Rp 654.000 & total stok 250/175/Sisa 75',
      eval1.includes('Optimal') && eval1.includes('80/90') && eval1.includes('MN-077') && eval1.includes('654.000') && eval1.includes('250 porsi') && eval1.includes('175 porsi') && eval1.includes('Sisa 75 porsi'));

    await page.goto(`${baseUrl}/simulasi.html`, { settleMs: 500 });
    await page.eval(() => {
      document.getElementById('panel-kelola-resep').open = true;
      document.getElementById('resep-pilih-menu').value = '__baru__';
      document.getElementById('resep-nama').value = 'Sate Taichan';
      document.getElementById('btn-simpan-resep')?.click();
    });
    await sleep(300);
    const afterAdd = await page.eval(() => !!document.getElementById('chk-MN-082'));
    assert('CRUD Create: Tambah menu kustom MN-082 di Simulasi', afterAdd);

    await page.goto(`${baseUrl}/katalog.html`, { settleMs: 400 });
    const katCrud1 = await page.eval(() => ({
      rows: document.querySelectorAll('#tbody-katalog-menu tr').length,
      has82: document.getElementById('tbody-katalog-menu')?.textContent.includes('Sate Taichan') || false
    }));
    assert('CRUD Read: Menu baru MN-082 tersinkron ke Katalog (11 menu)', katCrud1.rows === 11 && katCrud1.has82, JSON.stringify(katCrud1));

    await page.eval(() => {
      document.querySelector('[data-kat-ubah="MN-082"]')?.click();
      document.getElementById('kat-edit-jual').value = '36000';
      document.getElementById('btn-kat-simpan')?.click();
    });
    await sleep(200);
    const katCrudUpd = await page.eval(() => document.getElementById('tbody-katalog-menu')?.textContent.includes('36.000') || false);
    assert('CRUD Update: Ubah harga jual MN-082 menjadi Rp 36.000 di Katalog', katCrudUpd);

    await page.eval(() => document.querySelector('[data-kat-hapus="MN-082"]')?.click());
    await sleep(200);
    const katCrudDel = await page.eval(() => document.querySelectorAll('#tbody-katalog-menu tr').length === 10 && !document.getElementById('tbody-katalog-menu')?.textContent.includes('Sate Taichan'));
    assert('CRUD Delete: Hapus MN-082 langsung memulihkan daftar ke 10 menu', katCrudDel);

    await page.goto(`${baseUrl}/simulasi.html`, { settleMs: 500 });
    await page.eval(() => document.getElementById('btn-input-manual')?.click());
    await sleep(250);
    const manualBlank = await page.eval(() => ({
      nama: document.getElementById('input-nama-skenario')?.value || '',
      checked: document.querySelectorAll('#wadah-pilihan-menu input[type="checkbox"]:checked').length,
      info: document.getElementById('ringkasan-hasil-simulasi')?.textContent || ''
    }));
    assert('Mode Input Manual mengosongkan centang untuk isi bebas versi sendiri',
      manualBlank.nama.includes('Manual') && manualBlank.checked === 0 && manualBlank.info.includes('Belum ada menu'), JSON.stringify(manualBlank));

    await page.eval(() => document.querySelector('#form-simulasi-restoran button[type="reset"]')?.click());
    await sleep(300);
    const afterReset = await page.eval(() => !document.getElementById('chk-MN-082') && document.getElementById('input-pengunjung')?.value === '80');
    assert('Reset Bawaan mengembalikan Normal & daftar 10 menu awal', afterReset);

    await page.eval(() => document.querySelector('button[data-preset="konflik"]')?.click());
    await sleep(300);
    const takeBefore = await page.eval(() => ({
      hasSelect: document.getElementById('input-mode-penuh')?.tagName === 'SELECT',
      txt: document.getElementById('ringkasan-hasil-simulasi')?.textContent || ''
    }));
    await page.eval(() => {
      const sel = document.getElementById('input-mode-penuh');
      if (sel) { sel.value = 'takeaway'; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    });
    await sleep(300);
    const takeAfter = await page.eval(() => document.getElementById('ringkasan-hasil-simulasi')?.textContent || '');
    assert('Dropdown Penanganan Penuh: kursi penuh (+15) berubah dari "belum tertampung" menjadi "dialihkan Takeaway"',
      takeBefore.hasSelect && takeBefore.txt.includes('belum tertampung') && takeAfter.includes('dialihkan Takeaway'), JSON.stringify({ takeBefore, takeAfter }));

    await page.eval(() => document.querySelector('button[data-preset="normal"]')?.click());
    await sleep(250);
    await page.eval(() => {
      const rCancel = document.querySelector('input[name="modePerubahanMendadak"][value="cancel"]');
      if (rCancel) rCancel.checked = true;
      const pTerdampak = document.getElementById('input-porsi-terdampak');
      if (pTerdampak) pTerdampak.value = '1';
      document.getElementById('form-simulasi-restoran')?.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await sleep(250);
    const partialCancel = await page.eval(() => document.getElementById('ringkasan-hasil-bawah')?.textContent || '');
    assert('Porsi Terdampak = 1 hanya membatalkan 1 dari 15 porsi MN-073 (14 porsi tetap diproses, 79/80 porsi)',
      partialCancel.includes('79 / 80 porsi') && partialCancel.includes('1 dari 15 porsi Ayam Bakar Madu (MN-073) dibatalkan mendadak (14 porsi tetap diproses'), partialCancel);

    await page.eval(() => document.querySelector('button[data-preset="konflik"]')?.click());
    await sleep(300);
    await page.goto(`${baseUrl}/evaluasi.html`, { settleMs: 500 });
    const s2 = await page.eval(() => ({
      txt: document.getElementById('evaluasi-konten-dinamis')?.textContent || '',
      alt: document.getElementById('evaluasi-alternatif')?.textContent || '',
      stokRows: document.querySelectorAll('#evaluasi-konten-dinamis table')[0]?.querySelectorAll('tbody tr').length || 0,
      hasProgress: document.querySelectorAll('#evaluasi-konten-dinamis progress').length > 0
    }));
    assert('Skenario 2 menampilkan Penuh (+15), Promo 10%, Mod A/C, Defisit -40, Pendapatan 1.606.500, Profit +250.500, Rugi Gagal 2.083.500 & Item Gagal MN-074/076/080',
      s2.txt.includes('A mod 3 = 2') && s2.txt.includes('C mod 3 = 2') && s2.txt.includes('Penuh (+15') && s2.txt.includes('promo 10%') && s2.txt.includes('-40') && s2.txt.includes('1.606.500') && s2.txt.includes('250.500') && s2.txt.includes('2.083.500') && s2.txt.includes('MN-074') && s2.txt.includes('MN-076') && s2.txt.includes('MN-080') && s2.stokRows === 4 && !s2.hasProgress,
      JSON.stringify({ stokRows: s2.stokRows, hasProgress: s2.hasProgress }));
    assert('Skenario 2 menampilkan Alt 1 (18 mnt, Takeaway 15p, +484.900) & Alt 2 (Omzet 2.972.700, +488.700) menuntaskan 105 / 105 porsi',
      s2.alt.includes('Alternatif 1') && s2.alt.includes('18 mnt') && s2.alt.includes('Takeaway 15p') && s2.alt.includes('484.900') && s2.alt.includes('2.972.700') && s2.alt.includes('488.700') && s2.alt.includes('105 / 105 porsi'));
    await page.screenshot({ path: join(buktiDir, 'bukti-2-skenario-konflik.png'), format: 'png', fullPage: true });

    await page.goto(`${baseUrl}/simulasi.html`, { settleMs: 500 });
    await page.eval(() => document.querySelector('button[data-preset="invalid"]')?.click());
    await sleep(300);
    const s3 = await page.eval(() => document.getElementById('ringkasan-hasil-simulasi')?.textContent || '');
    assert('Skenario 3 menolak input & memberi daftar penyebab + rekomendasi', s3.includes('Input Tidak Valid') && s3.includes('Penyebab:') && s3.includes('Rekomendasi Perbaikan'));
    await page.screenshot({ path: join(buktiDir, 'bukti-3-skenario-input-tidak-valid.png'), format: 'png', fullPage: false });

    console.log('\n5. Menguji Panel Penyesuaian Parameter & Responsivitas Tablet/Mobile (800px, 390px, 360px)...');
    await page.goto(`${baseUrl}/evaluasi.html`, { settleMs: 500 });
    await page.eval(() => document.querySelector('button[data-eval-preset="normal"]')?.click());
    await sleep(250);
    await typeInput('#param-pengunjung', '0');
    await sleep(300);
    const uji0 = await page.eval(() => document.getElementById('param-pengunjung')?.value === '0' && (document.getElementById('evaluasi-konten-dinamis')?.textContent || '').includes('Input Tidak Valid'));
    assert('Panel Parameter ketik "0" tidak tertimpa & memicu validasi', uji0);

    await typeInput('#param-pengunjung', '75');
    await page.eval(() => document.getElementById('btn-terapkan-parameter')?.click());
    await sleep(250);
    const uji75 = await page.eval(() => (document.getElementById('evaluasi-konten-dinamis')?.textContent || '').includes('80 / 75 porsi'));
    assert('Panel Parameter ubah ke 75 pengunjung menghitung ulang real-time', uji75);

    await typeInput('#param-kapasitas', '60');
    await page.eval(() => document.getElementById('btn-terapkan-parameter')?.click());
    await sleep(250);
    const ujiPenuh = await page.eval(() => (document.getElementById('evaluasi-konten-dinamis')?.textContent || '').includes('Penuh (+15'));
    assert('Panel Parameter turunkan kapasitas ke 60 langsung mendeteksi Restoran Penuh (+15)', ujiPenuh);

    await page.eval(() => {
      const sel = document.getElementById('param-mode-penuh');
      if (sel) { sel.value = 'waiting-list'; sel.dispatchEvent(new Event('change')); }
    });
    await sleep(250);
    const ujiWL = await page.eval(() => {
      const t = document.getElementById('banner-antrean-penuh')?.textContent || '';
      const ls = localStorage.getItem('restodecide72_antrean_penuh') || '';
      return t.includes('WL-01') && t.includes('WL-15') && ls.includes('WL-15');
    });
    assert('Mode Waiting List otomatis menerbitkan antrean WL-01 s.d. WL-15 ke localStorage', ujiWL);

    await page.eval(() => {
      const sel = document.getElementById('param-mode-penuh');
      if (sel) { sel.value = 'kloter-2'; sel.dispatchEvent(new Event('change')); }
    });
    await sleep(250);
    const ujiKL2 = await page.eval(() => {
      const t = document.getElementById('banner-antrean-penuh')?.textContent || '';
      return t.includes('KL2-01') && t.includes('KL2-15') && t.includes('45/60 kursi');
    });
    assert('Mode Kloter 2 otomatis menerbitkan tiket KL2-01 s.d. KL2-15 & sisa kursi kloter 2', ujiKL2);

    await page.eval(() => {
      const sel = document.getElementById('param-mode-penuh');
      if (sel) { sel.value = 'dine-in'; sel.dispatchEvent(new Event('change')); }
    });

    await typeInput('#param-kapasitas', '90');
    await typeInput('#param-promo', '40');
    await page.eval(() => document.getElementById('btn-terapkan-parameter')?.click());
    await sleep(250);
    const ujiPromo = await page.eval(() => {
      const t = document.getElementById('evaluasi-konten-dinamis')?.textContent || '';
      return t.includes('Promo Menggerus Modal') && t.includes('Rugi Jual');
    });
    assert('Panel Parameter atur promo 40% langsung memicu deteksi Rugi Jual promo menggerus modal', ujiPromo);

    await typeInput('#param-promo', '0');
    await typeInput('#param-pengunjung', '130');
    await page.eval(() => document.getElementById('btn-terapkan-parameter')?.click());
    await sleep(250);
    const ujiHabis = await page.eval(() => {
      const t = document.getElementById('evaluasi-alternatif')?.textContent || '';
      return t.includes('Sisa 43 porsi') && t.includes('daftar tunggu') && t.includes('Nasi & Sayur');
    });
    assert('Request 130 > stok Nasi & Sayur: alternatif jujur hanya 87/130 + saran sisa 43 porsi (tambah stok/kloter/daftar tunggu)', ujiHabis);

    for (const lp of [
      { name: 'laptop1366', w: 1366, h: 768 },
      { name: 'laptop1024', w: 1024, h: 768 }
    ]) {
      await page.setViewport({ width: lp.w, height: lp.h, dsf: 1, mobile: false });
      for (const pg of ['index.html', 'katalog.html', 'simulasi.html', 'evaluasi.html']) {
        await page.goto(`${baseUrl}/${pg}`, { settleMs: 350 });
        if (pg === 'evaluasi.html') {
          await page.eval(() => document.querySelector('button[data-eval-preset="konflik"]')?.click());
          await sleep(200);
        }
        const okLap = await page.eval(() => {
          const pageOk = document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1;
          const wrapClip = Array.from(document.querySelectorAll('.table-wrap')).some((w) => w.scrollWidth > w.clientWidth + 2);
          return { pageOk, wrapClip };
        });
        assert(`Laptop ${lp.w}x${lp.h} ${pg} bebas overflow & tabel muat`, okLap.pageOk && !okLap.wrapClip, JSON.stringify(okLap));
        if (pg === 'evaluasi.html' || pg === 'katalog.html') {
          await page.screenshot({ path: join(inspectTmpDir, `${lp.name}-${pg.replace('.html', '')}.png`), format: 'png', fullPage: true });
        }
      }
    }

    await page.setViewport({ width: 800, height: 900, dsf: 1, mobile: false });
    for (const tp of ['index.html', 'katalog.html', 'simulasi.html', 'evaluasi.html']) {
      await page.goto(`${baseUrl}/${tp}`, { settleMs: 350 });
      if (tp === 'evaluasi.html') {
        await page.eval(() => document.querySelector('button[data-eval-preset="konflik"]')?.click());
        await sleep(200);
      }
      const tab = await page.eval(() => {
        const navH = document.getElementById('sidebar-left')?.getBoundingClientRect().height || 0;
        const pageOk = document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1;
        const wrapClip = Array.from(document.querySelectorAll('.table-wrap')).some((w) => w.scrollWidth > w.clientWidth + 2);
        return { navH: Math.round(navH), pageOk, wrapClip };
      });
      assert(`Tablet 800px ${tp} topbar kompak, bebas overflow & tabel muat`, tab.navH <= 90 && tab.pageOk && !tab.wrapClip, JSON.stringify(tab));
      await page.screenshot({ path: join(inspectTmpDir, `tab800-${tp.replace('.html', '')}.png`), format: 'png', fullPage: true });
    }

    await page.setViewport({ width: 390, height: 844, dsf: 2, mobile: true });
    await page.goto(`${baseUrl}/index.html`, { settleMs: 350 });
    await page.eval(() => document.getElementById('btn-nav-toggle')?.click());
    await sleep(150);
    const navPop = await page.eval(() => {
      const btn = document.getElementById('btn-nav-toggle');
      const menu = document.getElementById('nav-menu');
      return { expanded: btn?.getAttribute('aria-expanded'), open: !!menu?.matches(':popover-open') };
    });
    assert('Mobile 390px tombol Menu membuka navigasi popover', navPop.expanded === 'true' && navPop.open, JSON.stringify(navPop));

    for (const mp of ['index.html', 'profil.html', 'katalog.html', 'multimedia.html', 'simulasi.html', 'evaluasi.html']) {
      await page.goto(`${baseUrl}/${mp}`, { settleMs: 350 });
      if (mp === 'evaluasi.html') {
        await page.eval(() => document.querySelector('button[data-eval-preset="konflik"]')?.click());
        await sleep(200);
      }
      const mob = await page.eval(() => {
        const navH = document.getElementById('sidebar-left')?.getBoundingClientRect().height || 0;
        const pageOk = document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1;
        const stackOk = Array.from(document.querySelectorAll('table.table-stackable, table.table-menu-sim')).every((t) => {
          const w = t.closest('.table-wrap');
          return !w || w.scrollWidth <= w.clientWidth + 2;
        });
        const preOk = Array.from(document.querySelectorAll('pre')).every((p) => p.scrollWidth <= p.clientWidth + 2);
        return { navH: Math.round(navH), pageOk, stackOk, preOk };
      });
      assert(`Mobile 390px ${mp} bebas overflow & stackable tabel/kode rapi`, mob.navH <= 90 && mob.pageOk && mob.stackOk && mob.preOk, JSON.stringify(mob));
      await page.screenshot({ path: join(inspectTmpDir, `mob390-${mp.replace('.html', '')}.png`), format: 'png', fullPage: true });
    }

    await page.setViewport({ width: 360, height: 800, dsf: 2, mobile: true });
    await page.goto(`${baseUrl}/katalog.html`, { settleMs: 350 });
    const mob360 = await page.eval(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
    assert('Small Mobile 360px katalog.html bebas overflow horizontal', mob360);
  } finally {
    await browser.close();
    server.close();
  }

  console.log(`\nHASIL E2E: Total=${total} | PASS=${passed} | FAIL=${failed}`);
  process.exit(failed > 0 ? 1 : 0);
}

runE2ESuite();
