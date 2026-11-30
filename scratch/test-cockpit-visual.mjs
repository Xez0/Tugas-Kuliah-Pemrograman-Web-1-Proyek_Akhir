import { Browser, sleep } from 'file:///C:/Users/DELL/.gemini/config/skills/design-taste-frontend/scripts/lib/cdp.mjs';
import { join } from 'node:path';

const projectRoot = 'C:/Users/DELL/Downloads/tugas-kuliah/proyek-akhir-web1-241011402572';
const toFileUrl = (rel) => `file:///${join(projectRoot, rel).replace(/\\/g, '/')}`;

async function main() {
  const browser = await Browser.launch({ width: 1440, height: 950 });
  const page = await browser.newPage({ width: 1440, height: 950 });

  // 1. Screenshot Beranda dengan Bento Cockpit
  console.log('Navigating to index.html...');
  await page.goto(toFileUrl('index.html'), { timeoutMs: 15000, settleMs: 600 });
  await page.screenshot({ path: join(projectRoot, 'bukti-uji/screenshot-cockpit-beranda.png'), format: 'png', fullPage: false });

  // 2. Interaksi: Klik Skenario Konflik
  console.log('Clicking Skenario Konflik...');
  await page.eval(() => {
    const btn = document.querySelector('[data-cockpit-preset="konflik"]');
    if (btn) btn.click();
  });
  await sleep(400);
  await page.screenshot({ path: join(projectRoot, 'bukti-uji/screenshot-cockpit-konflik.png'), format: 'png', fullPage: false });

  // 3. Interaksi: Buka Modal Resep
  console.log('Opening Modal Resep...');
  await page.eval(() => {
    const btn = document.querySelector('[data-modal-menu="MN-076"]');
    if (btn) btn.click();
  });
  await sleep(400);
  await page.screenshot({ path: join(projectRoot, 'bukti-uji/screenshot-modal-resep.png'), format: 'png', fullPage: false });

  console.log('Screenshots captured successfully!');
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
