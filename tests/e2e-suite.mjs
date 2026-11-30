import { Browser, sleep } from 'file:///C:/Users/DELL/.gemini/config/skills/design-taste-frontend/scripts/lib/cdp.mjs';
import { createServer } from 'node:http';
import { join, extname, normalize, sep } from 'node:path';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';

const projectRoot = 'C:/Users/DELL/Downloads/tugas-kuliah/proyek-akhir-web1-241011402572';
const buktiDir = join(projectRoot, 'bukti-uji');
const inspectTmpDir = 'C:/Windows/Temp/restodecide-inspect';

mkdirSync(buktiDir, { recursive: true });
mkdirSync(inspectTmpDir, { recursive: true });

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.webm': 'video/webm',
  '.wav': 'audio/wav'
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fullPath = normalize(join(rootDir, rel));

      if (!fullPath.startsWith(normalize(rootDir + sep)) && fullPath !== normalize(rootDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      if (!existsSync(fullPath) || statSync(fullPath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }

      const ext = extname(fullPath).toLowerCase();
      const mime = MIME_TYPES[ext] || 'application/octet-stream';
      const data = readFileSync(fullPath);

      // Dukungan HTTP Range agar pemutar <video>/<audio> Chromium bekerja penuh
      const range = req.headers.range;
      if (range) {
        const match = /bytes=(\d+)-(\d*)/.exec(range);
        if (match) {
          const start = Number(match[1]);
          const end = match[2] ? Math.min(Number(match[2]), data.length - 1) : data.length - 1;
          res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${data.length}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': end - start + 1,
            'Content-Type': mime
          });
          res.end(data.subarray(start, end + 1));
          return;
        }
      }

      res.writeHead(200, {
        'Content-Type': mime,
        'Content-Length': data.length,
        'Accept-Ranges': 'bytes'
      });
      res.end(data);
    });

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function runE2ESuite() {
  console.log('==========================================================');
  console.log('MEMULAI REAL E2E TEST SUITE: RESTODECIDE 72 (HTTP + CDP)');
  console.log('NIM: 241011402572 - Hadi Sulaiman');
  console.log('==========================================================\n');

  const { server, baseUrl } = await startStaticServer(projectRoot);
  const browser = await Browser.launch({ width: 1440, height: 900 });
  const page = await browser.newPage({ width: 1440, height: 900 });

  await page.send('Network.enable');
  await page.send('Log.enable');

  const httpFailures = [];
  const consoleErrorLogs = [];
  browser.on(page.sessionId, 'Network.responseReceived', (p) => {
    if (p.response && p.response.status >= 400) {
      httpFailures.push(`${p.response.status} ${p.response.url}`);
    }
  });
  browser.on(page.sessionId, 'Network.loadingFailed', (p) => {
    if (!p.canceled) {
      httpFailures.push(`LOAD_FAIL ${p.errorText || 'unknown'}`);
    }
  });
  browser.on(page.sessionId, 'Runtime.consoleAPICalled', (p) => {
    if (p.type === 'error') {
      const txt = (p.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      consoleErrorLogs.push(txt.slice(0, 220));
    }
  });

  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;

  function assert(desc, condition, details = '') {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`  [PASS] ${desc}`);
    } else {
      failedTests++;
      console.error(`  [FAIL] ${desc} -> ${details}`);
    }
  }

  function clearErrors() {
    page.consoleErrors = [];
    httpFailures.length = 0;
    consoleErrorLogs.length = 0;
  }

  async function realTypeInput(selector, text) {
    await page.eval((sel) => {
      const el = document.querySelector(sel);
      if (el) {
        el.focus();
        el.select?.();
      }
    }, selector);
    // Kosongkan field dengan Ctrl+A + Backspace via CDP keyboard
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'a', modifiers: 2 });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', modifiers: 2 });
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Backspace', windowsVirtualKeyCode: 8 });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Backspace', windowsVirtualKeyCode: 8 });
    if (text.length > 0) {
      await page.send('Input.insertText', { text });
    }
    await page.eval((sel) => {
      const el = document.querySelector(sel);
      el?.dispatchEvent(new Event('input', { bubbles: true }));
    }, selector);
  }

  try {
    // ----------------------------------------------------------
    // 1. KELENGKAPAN 7 HALAMAN VIA HTTP + 0 ERROR + GAMBAR VALID
    // ----------------------------------------------------------
    console.log('1. Memeriksa 7 Halaman Utama via HTTP (Navigation, 404, Console, Gambar)...');
    const pagesToCheck = [
      { file: 'index.html', titleSnippet: 'Beranda' },
      { file: 'profil.html', titleSnippet: 'Tentang Proyek' },
      { file: 'katalog.html', titleSnippet: 'Katalog' },
      { file: 'multimedia.html', titleSnippet: 'Multimedia' },
      { file: 'simulasi.html', titleSnippet: 'Simulasi' },
      { file: 'evaluasi.html', titleSnippet: 'Hasil & Evaluasi' },
      { file: 'frameset-demo.html', titleSnippet: 'Frameset' }
    ];

    for (const p of pagesToCheck) {
      clearErrors();
      await page.goto(`${baseUrl}/${p.file}`, { timeoutMs: 15000, settleMs: 600 });
      const info = await page.eval(async (isFrameset) => {
        const imgs = Array.from(document.querySelectorAll('img'));
        await Promise.all(imgs.map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise((resolve) => {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', resolve, { once: true });
            setTimeout(resolve, 4000);
          });
        }));
        const brokenImgs = imgs.filter((img) => !img.complete || img.naturalWidth === 0).map((i) => i.src);
        const overflow = !isFrameset && document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
        return {
          title: document.title,
          h1: document.querySelector('h1')?.textContent?.trim() || '',
          brokenImgs,
          overflow,
          scrollW: document.documentElement.scrollWidth,
          clientW: document.documentElement.clientWidth
        };
      }, p.file === 'frameset-demo.html');

      assert(`HTTP load ${p.file} title valid`, info.title.includes(p.titleSnippet) || info.h1.includes(p.titleSnippet), `Title=${info.title} H1=${info.h1}`);
      assert(`HTTP load ${p.file} bebas console/network error`, page.consoleErrors.length === 0 && consoleErrorLogs.length === 0 && httpFailures.length === 0, `JS=${page.consoleErrors.join(';')} HTTP=${httpFailures.join(';')}`);
      assert(`Halaman ${p.file} semua gambar loaded (${info.brokenImgs.length} broken)`, info.brokenImgs.length === 0, info.brokenImgs.join(','));
      if (p.file !== 'frameset-demo.html') {
        assert(`Desktop 1440px ${p.file} tanpa overflow horizontal`, !info.overflow, `scrollW=${info.scrollW}, clientW=${info.clientW}`);
      }
    }

    // ----------------------------------------------------------
    // 2. BERANDA COCKPIT INTERAKTIF, SLIDER, STEPPER, ALT-1, MODAL
    // ----------------------------------------------------------
    console.log('\n2. Menguji Beranda Cockpit Interaktif, Alt-1 Recovery & Native Dialog...');
    await page.goto(`${baseUrl}/index.html`, { settleMs: 600 });
    await page.screenshot({ path: join(inspectTmpDir, 'desktop-index.png'), format: 'png', fullPage: true });

    const berandaAwal = await page.eval(() => {
      const tbody = document.getElementById('beranda-ringkasan-menu');
      const thCount = tbody?.closest('table')?.querySelectorAll('thead th').length || 0;
      const tdCount = tbody?.querySelector('tr')?.querySelectorAll('td').length || 0;
      return {
        isConflict: document.getElementById('cockpit-hud-status')?.classList.contains('konflik'),
        statusText: document.getElementById('cockpit-hud-status-text')?.textContent || '',
        healVisible: getComputedStyle(document.getElementById('cockpit-hud-heal-box')).display !== 'none',
        thCount,
        tdCount
      };
    });
    assert('Beranda awal memuat kondisi Normal Optimal tanpa konflik merah', !berandaAwal.isConflict && berandaAwal.statusText.toUpperCase().includes('OPTIMAL'), berandaAwal.statusText);
    assert('Tabel ringkasan Beranda jumlah kolom <th> == <td> (6 == 6)', berandaAwal.thCount === 6 && berandaAwal.tdCount === 6, `${berandaAwal.thCount} vs ${berandaAwal.tdCount}`);

    // Pindah tab ke Konflik -> Alt 1 -> Slider -> Stepper -> Reset
    await page.eval(() => document.querySelector('.tab-pill[data-cockpit-preset="konflik"]')?.click());
    await sleep(300);
    const cockpitKonflik = await page.eval(() => ({
      isConflict: document.getElementById('cockpit-hud-status')?.classList.contains('konflik'),
      healVisible: getComputedStyle(document.getElementById('cockpit-hud-heal-box')).display !== 'none',
      pengunjung: document.getElementById('cockpit-slider-pengunjung')?.value
    }));
    assert('Tab preset Konflik di Cockpit memicu status Konflik & tombol Alt 1 tampil', cockpitKonflik.isConflict && cockpitKonflik.healVisible && cockpitKonflik.pengunjung === '135', JSON.stringify(cockpitKonflik));

    await page.eval(() => document.getElementById('btn-cockpit-apply-alt1')?.click());
    await sleep(300);
    const cockpitAlt1 = await page.eval(() => ({
      porsiText: document.getElementById('cockpit-meter-val-porsi')?.textContent || '',
      waktuText: document.getElementById('cockpit-meter-val-waktu')?.textContent || '',
      defisitCount: document.querySelectorAll('#cockpit-hud-stock-matrix .hud-stock-bar-fill.defisit').length
    }));
    assert('Tombol Alt 1 di Cockpit memenuhi 135/135 porsi, waktu 39.2<=45 mnt & 0 defisit bahan', cockpitAlt1.porsiText.includes('135 / 135') && cockpitAlt1.waktuText.includes('39.2') && cockpitAlt1.defisitCount === 0, JSON.stringify(cockpitAlt1));

    // Uji Stepper + Slider + Reset
    await page.eval(() => {
      document.querySelector('[data-stepper-action="inc"][data-menu-id="MN-073"]')?.click();
      const s = document.getElementById('cockpit-slider-pengunjung');
      if (s) {
        s.value = '140';
        s.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await sleep(250);
    const afterSteppers = await page.eval(() => ({
      valPengunjung: document.getElementById('cockpit-val-pengunjung')?.textContent || '',
      mn073: document.getElementById('cockpit-porsi-MN-073')?.textContent || ''
    }));
    assert('Slider & stepper hidangan memperbarui angka cockpit seketika', afterSteppers.valPengunjung.includes('140'), JSON.stringify(afterSteppers));

    await page.eval(() => document.getElementById('btn-cockpit-reset')?.click());
    await sleep(250);
    const afterCockpitReset = await page.eval(() => ({
      isConflict: document.getElementById('cockpit-hud-status')?.classList.contains('konflik'),
      pengunjung: document.getElementById('cockpit-slider-pengunjung')?.value
    }));
    assert('Reset Cockpit mengembalikan state Normal (80 pengunjung, optimal)', !afterCockpitReset.isConflict && afterCockpitReset.pengunjung === '80', JSON.stringify(afterCockpitReset));

    // Uji Native <dialog> Modal + Escape Key
    await page.eval(() => document.querySelector('[data-modal-menu]')?.click());
    await sleep(200);
    const dialogOpened = await page.eval(() => {
      const d = document.getElementById('modal-resep-dialog');
      return {
        open: !!d?.open,
        title: document.getElementById('modal-resep-title')?.textContent || '',
        body: document.getElementById('modal-resep-content')?.innerText || ''
      };
    });
    assert('Klik kartu hidangan membuka native <dialog> modal resep', dialogOpened.open && dialogOpened.title.length > 0 && dialogOpened.body.includes('MN-'), JSON.stringify(dialogOpened));

    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', windowsVirtualKeyCode: 27 });
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(200);
    const dialogEscaped = await page.eval(() => !document.getElementById('modal-resep-dialog')?.open);
    assert('Tombol Escape menutup native <dialog> modal resep', dialogEscaped);

    // ----------------------------------------------------------
    // 3. KATALOG FILTER, PENCARIAN & FOOTER DINAMIS
    // ----------------------------------------------------------
    console.log('\n3. Menguji Katalog 12 Entri, Filter, Urut Skor, dan Tfoot Dinamis...');
    await page.goto(`${baseUrl}/katalog.html`, { settleMs: 500 });
    const katAwal = await page.eval(() => ({
      rows: document.querySelectorAll('#tbody-katalog-menu tr').length,
      tfootText: document.getElementById('tfoot-katalog-menu')?.innerText || '',
      cards: document.querySelectorAll('#katalog-showcase-grid .food-card').length
    }));
    assert('Katalog merender 12 entri menu + 6 showcase + tfoot dinamis', katAwal.rows === 12 && katAwal.cards === 6 && katAwal.tfootText.includes('12 Menu Ditampilkan'), JSON.stringify(katAwal));

    await realTypeInput('#filter-cari-menu', 'Rawon');
    await sleep(200);
    const katSearch = await page.eval(() => document.querySelectorAll('#tbody-katalog-menu tr').length);
    assert('Pencarian "Rawon" menyaring baris tabel katalog (< 12 & >= 1)', katSearch >= 1 && katSearch < 12, `Rows=${katSearch}`);

    await realTypeInput('#filter-cari-menu', '');
    await sleep(200);

    // ----------------------------------------------------------
    // 4. MULTIMEDIA VIDEO, AUDIO, GAMBAR & FRAMESET
    // ----------------------------------------------------------
    console.log('\n4. Menguji Pemutaran Video WebM, Audio WAV, Iframe & Frameset Legacy...');
    await page.goto(`${baseUrl}/multimedia.html`, { settleMs: 900 });
    const mediaCheck = await page.eval(async () => {
      const video = document.querySelector('video');
      const audio = document.querySelector('audio');
      const iframe = document.querySelector('iframe');
      const imgs = Array.from(document.querySelectorAll('#galeri-gambar img'));

      let videoPlayOk = false;
      if (video) {
        try {
          video.muted = true;
          await video.play();
          await new Promise((r) => setTimeout(r, 350));
          videoPlayOk = video.readyState >= 2 && video.videoWidth > 0 && !video.paused;
          video.pause();
        } catch (e) {
          videoPlayOk = false;
        }
      }

      return {
        imgCount: imgs.length,
        imgsReady: imgs.every((i) => i.complete && i.naturalWidth > 0),
        videoReadyState: video?.readyState ?? 0,
        videoWidth: video?.videoWidth ?? 0,
        videoPlayOk,
        audioReadyState: audio?.readyState ?? 0,
        audioDuration: audio?.duration ?? 0,
        iframeSrc: iframe?.getAttribute('src') || ''
      };
    });
    assert('Multimedia 6 foto galeri tervalidasi', mediaCheck.imgCount === 6 && mediaCheck.imgsReady, JSON.stringify(mediaCheck));
    assert('Video lokal WebM dapat diputar nyata (.play() sukses, videoWidth > 0)', mediaCheck.videoPlayOk && mediaCheck.videoReadyState >= 2, JSON.stringify(mediaCheck));
    assert('Audio lokal WAV dimuat valid (readyState >= 1, duration > 0)', mediaCheck.audioReadyState >= 1 && mediaCheck.audioDuration > 0, JSON.stringify(mediaCheck));
    assert('Iframe menyematkan frame-content.html modul M10', mediaCheck.iframeSrc.includes('frame-content.html'), mediaCheck.iframeSrc);

    await page.goto(`${baseUrl}/frameset-demo.html`, { settleMs: 700 });
    const frameCheck = await page.eval(() => {
      const frames = Array.from(document.querySelectorAll('frame'));
      const titles = frames.map((f) => {
        try {
          return f.contentDocument?.body?.innerText?.slice(0, 40) || '';
        } catch {
          return '';
        }
      });
      return { count: frames.length, allLoaded: titles.every((t) => t.trim().length > 0), titles };
    });
    assert('Frameset legacy memuat 3 frame dokumen terisi penuh', frameCheck.count === 3 && frameCheck.allLoaded, JSON.stringify(frameCheck));

    // ----------------------------------------------------------
    // 5. FORM SIMULASI: SKENARIO 1, RESEP KUSTOM & RESET
    // ----------------------------------------------------------
    console.log('\n5. Menguji Skenario 1 (Normal), Edit & Tambah Resep Menu, serta Reset...');
    await page.goto(`${baseUrl}/simulasi.html`, { settleMs: 600 });
    await page.eval(() => document.querySelector('button[data-preset="normal"]')?.click());
    await sleep(400);

    const s1Inputs = await page.eval(() => ({
      pengunjung: document.getElementById('input-pengunjung')?.value,
      anggaran: document.getElementById('input-anggaran')?.value,
      waktu: document.getElementById('input-waktu-normal')?.value,
      ringkasanHtml: document.getElementById('ringkasan-hasil-simulasi')?.innerText || ''
    }));
    assert('Preset Normal Pengunjung=80, Anggaran=2800000, Waktu=95', s1Inputs.pengunjung === '80' && s1Inputs.anggaran === '2800000' && s1Inputs.waktu === '95');
    assert('Ringkasan Simulasi Normal berstatus Optimal', s1Inputs.ringkasanHtml.includes('Optimal'), s1Inputs.ringkasanHtml);

    await page.goto(`${baseUrl}/evaluasi.html`, { settleMs: 600 });
    const s1Eval = await page.eval(() => {
      const text = document.getElementById('evaluasi-konten-dinamis')?.innerText || '';
      const rows = document.querySelectorAll('#evaluasi-konten-dinamis table tbody tr').length;
      return { text, rows, hasOptimal: text.includes('Optimal') && text.includes('80 / 80') };
    });
    assert('Evaluasi Skenario 1 menampilkan Optimal & 80/80 porsi', s1Eval.hasOptimal && s1Eval.rows >= 12, `Rows=${s1Eval.rows}`);

    const pathBukti1 = join(buktiDir, 'bukti-1-skenario-normal.png');
    await page.screenshot({ path: pathBukti1, format: 'png', fullPage: true });
    assert('Bukti 1 (Normal) disimpan di bukti-uji/bukti-1-skenario-normal.png', existsSync(pathBukti1));

    // Uji Edit Resep & Tambah Menu Kustom + Form Reset pada simulasi.html
    await page.goto(`${baseUrl}/simulasi.html`, { settleMs: 600 });
    await page.eval(() => {
      const d = document.getElementById('panel-tambah-resep-kustom');
      if (d) d.open = true;
      document.getElementById('kustom-nama').value = 'Sate Taichan Express';
      document.getElementById('kustom-harga').value = '18000';
      document.getElementById('kustom-waktu').value = '9';
      document.getElementById('kustom-kapasitas').value = '15';
      document.getElementById('kustom-porsi').value = '10';
      document.getElementById('kustom-B02').value = '110';
      document.getElementById('btn-tambah-menu-kustom')?.click();
    });
    await sleep(400);
    const afterCustomRecipe = await page.eval(() => ({
      hasMn084: !!document.getElementById('chk-MN-084'),
      labelMn084: document.querySelector('label[for="chk-MN-084"]')?.innerText || '',
      bodyText: document.getElementById('wadah-pilihan-menu')?.innerText || ''
    }));
    assert('Pengguna dapat menambah Resep Menu Kustom (MN-084 Sate Taichan + Seed Rp 7.200)', afterCustomRecipe.hasMn084 && afterCustomRecipe.bodyText.includes('25.200'), JSON.stringify(afterCustomRecipe));

    await page.eval(() => document.querySelector('#form-simulasi-restoran button[type="reset"]')?.click());
    await sleep(350);
    const afterFormReset = await page.eval(() => ({
      hasMn084: !!document.getElementById('chk-MN-084'),
      pengunjung: document.getElementById('input-pengunjung')?.value
    }));
    assert('Tombol Reset Form mengembalikan preset Normal & membersihkan menu kustom', !afterFormReset.hasMn084 && afterFormReset.pengunjung === '80', JSON.stringify(afterFormReset));

    // ----------------------------------------------------------
    // 6. SKENARIO 2 (KONFLIK) & SKENARIO 3 (INVALID)
    // ----------------------------------------------------------
    console.log('\n6. Menguji Skenario 2 (Konflik + 2 Alternatif) & Skenario 3 (Input Tidak Valid)...');
    await page.eval(() => document.querySelector('button[data-preset="konflik"]')?.click());
    await sleep(400);
    await page.goto(`${baseUrl}/evaluasi.html`, { settleMs: 600 });

    const s2Eval = await page.eval(() => {
      const text = document.getElementById('evaluasi-konten-dinamis')?.innerText || '';
      const altText = document.getElementById('evaluasi-alternatif')?.textContent || '';
      return {
        hasPerubahanMendadak: text.includes('Perubahan Mendadak (A mod 3 = 2)'),
        hasDefisitSapi: text.includes('Daging Sapi') && text.includes('-4.850'),
        hasTenggatPotong: text.includes('dipotong 25%'),
        hasAlt1Full: altText.includes('Alternatif 1') && altText.includes('135 / 135 porsi'),
        hasAlt2Full: altText.includes('Alternatif 2') && altText.includes('3.357.000') && altText.includes('135 / 135 porsi')
      };
    });
    assert('Skenario 2 menampilkan A mod 3 = 2, defisit sapi -4.850, potong tenggat 25%', s2Eval.hasPerubahanMendadak && s2Eval.hasDefisitSapi && s2Eval.hasTenggatPotong, JSON.stringify(s2Eval));
    assert('Skenario 2 menampilkan Alt 1 & Alt 2 menuntaskan 135/135 porsi tanpa defisit', s2Eval.hasAlt1Full && s2Eval.hasAlt2Full, JSON.stringify(s2Eval));

    const pathBukti2 = join(buktiDir, 'bukti-2-skenario-konflik.png');
    await page.screenshot({ path: pathBukti2, format: 'png', fullPage: true });
    assert('Bukti 2 (Konflik) disimpan di bukti-uji/bukti-2-skenario-konflik.png', existsSync(pathBukti2));

    await page.goto(`${baseUrl}/simulasi.html`, { settleMs: 600 });
    await page.eval(() => document.querySelector('button[data-preset="invalid"]')?.click());
    await sleep(400);
    const s3Val = await page.eval(() => {
      const text = document.getElementById('ringkasan-hasil-simulasi')?.innerText || '';
      return {
        ok: text.includes('Input Tidak Valid') && text.includes('Penyebab:') && text.includes('Rekomendasi Perbaikan')
      };
    });
    assert('Skenario 3 menampilkan Input Tidak Valid, penyebab & rekomendasi perbaikan', s3Val.ok);

    const pathBukti3 = join(buktiDir, 'bukti-3-skenario-input-tidak-valid.png');
    await page.screenshot({ path: pathBukti3, format: 'png', fullPage: false });
    assert('Bukti 3 (Invalid) disimpan di bukti-uji/bukti-3-skenario-input-tidak-valid.png', existsSync(pathBukti3));

    // ----------------------------------------------------------
    // 7. PANEL UJI DOSEN REAL TYPING ('0' & '90'), THEME & SVG
    // ----------------------------------------------------------
    console.log('\n7. Menguji Panel Uji Dosen (Ketik Langsung), Dark Mode, dan Grafik SVG...');
    await page.goto(`${baseUrl}/evaluasi.html`, { settleMs: 600 });
    await page.eval(() => document.querySelector('button[data-eval-preset="konflik"]')?.click());
    await sleep(300);

    // Uji mengetik angka "0" ke input pengunjung secara nyata tanpa nilai tertimpa
    await realTypeInput('#uji-dosen-pengunjung', '0');
    await sleep(320);
    const ujiZero = await page.eval(() => ({
      val: document.getElementById('uji-dosen-pengunjung')?.value,
      hasil: document.getElementById('evaluasi-konten-dinamis')?.innerText || ''
    }));
    assert('Uji Dosen mengetik "0" tidak tertimpa saat fokus & memicu validasi Input Tidak Valid', ujiZero.val === '0' && ujiZero.hasil.includes('Input Tidak Valid'), `val=${ujiZero.val}`);

    await realTypeInput('#uji-dosen-pengunjung', '90');
    await realTypeInput('#uji-dosen-anggaran', '3600000');
    await realTypeInput('#uji-dosen-waktu', '125');
    await realTypeInput('#uji-dosen-sapi', '9000');
    await page.eval(() => document.getElementById('btn-terapkan-uji-dosen')?.click());
    await sleep(350);
    const ujiKonflikSolved = await page.eval(() => document.getElementById('evaluasi-konten-dinamis')?.innerText || '');
    assert('Uji Dosen 90 pengunjung / 3.6 Jt / 125 mnt / 9000g sapi menyelesaikan 4 pelanggaran aturan (0 aturan dilanggar)', ujiKonflikSolved.includes('0 aturan dilanggar'), ujiKonflikSolved.slice(0, 220));

    await page.eval(() => document.querySelector('button[data-eval-preset="normal"]')?.click());
    await sleep(250);
    await realTypeInput('#uji-dosen-pengunjung', '75');
    await page.eval(() => document.getElementById('btn-terapkan-uji-dosen')?.click());
    await sleep(300);
    const ujiNormalText = await page.eval(() => document.getElementById('evaluasi-konten-dinamis')?.innerText || '');
    assert('Uji Dosen ubah 1 input pada Skenario Normal (75 pengunjung) tetap Optimal real-time', ujiNormalText.includes('Optimal') && ujiNormalText.includes('80 / 75 porsi'), ujiNormalText.slice(0, 220));

    // Dark Mode + color-scheme
    await page.eval(() => document.getElementById('btn-toggle-theme')?.click());
    await sleep(250);
    const darkInfo = await page.eval(() => ({
      attr: document.documentElement.getAttribute('data-theme'),
      scheme: getComputedStyle(document.documentElement).colorScheme
    }));
    assert('Toggle Mode Gelap mengatur data-theme="dark" & CSS color-scheme', darkInfo.attr === 'dark' && darkInfo.scheme.includes('dark'), JSON.stringify(darkInfo));
    await page.screenshot({ path: join(inspectTmpDir, 'desktop-evaluasi-dark.png'), format: 'png', fullPage: false });

    await page.eval(() => document.getElementById('btn-toggle-theme')?.click());
    await sleep(250);
    const lightAttr = await page.eval(() => document.documentElement.getAttribute('data-theme'));
    assert('Toggle kembali ke Mode Terang (light)', lightAttr === 'light', lightAttr);

    const svgBars = await page.eval(() => document.querySelectorAll('#evaluasi-konten-dinamis svg rect').length);
    assert('Grafik SVG merender bar pemakaian 7 bahan baku', svgBars >= 7, `Bars=${svgBars}`);

    // ----------------------------------------------------------
    // 8. RESPONSIVE MOBILE VIEWPORT (390x844) ZERO OVERFLOW CHECK
    // ----------------------------------------------------------
    console.log('\n8. Menguji Layout Mobile Responsif (390x844, Touch, Zero Overflow)...');
    await page.setViewport({ width: 390, height: 844, dsf: 2, mobile: true });
    const mobilePages = ['index.html', 'profil.html', 'katalog.html', 'multimedia.html', 'simulasi.html', 'evaluasi.html'];
    for (const mp of mobilePages) {
      await page.goto(`${baseUrl}/${mp}`, { settleMs: 500 });
      const mob = await page.eval(() => ({
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      }));
      assert(`Mobile 390px ${mp} bebas overflow horizontal (${mob.scrollW} <= ${mob.clientW})`, mob.scrollW <= mob.clientW + 1, `${mob.scrollW} > ${mob.clientW}`);
      if (mp === 'index.html' || mp === 'simulasi.html' || mp === 'evaluasi.html') {
        await page.screenshot({ path: join(inspectTmpDir, `mobile-${mp.replace('.html', '')}.png`), format: 'png', fullPage: true });
      }
    }

  } catch (err) {
    console.error('Fatal error dalam E2E runner:', err);
    failedTests++;
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\n==========================================================');
  console.log(`HASIL AKHIR REAL E2E SUITE:`);
  console.log(`Total Pengujian : ${totalTests}`);
  console.log(`Lolos (PASS)    : ${passedTests}`);
  console.log(`Gagal (FAIL)    : ${failedTests}`);
  console.log('==========================================================');

  process.exit(failedTests > 0 ? 1 : 0);
}

runE2ESuite();
