const { chromium } = require('playwright-core');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\KAMRON\\.gemini\\antigravity\\brain\\97eccda8-2d4a-44f8-9f52-3454f04a5845';
const LIVE_URL = 'https://aslcheck-uz.vercel.app';

async function verifyAll() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  // 1. Mobile (390x844) Home + Navbar + Authentic Demo + 2FA PIN
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const mPage = await mobileCtx.newPage();
  await mPage.goto(LIVE_URL, { waitUntil: 'networkidle' });
  await mPage.waitForTimeout(800);
  await mPage.screenshot({ path: path.join(ARTIFACT_DIR, 'v3_mobile_home.png'), fullPage: false });

  await mPage.click('button:has-text("ASL-2026-001")');
  await mPage.waitForSelector('text=100% HAQIQIY MAHSULOT', { timeout: 10000 });
  await mPage.waitForTimeout(400);
  await mPage.evaluate(() => window.scrollBy(0, 420));
  await mPage.waitForTimeout(300);
  await mPage.screenshot({ path: path.join(ARTIFACT_DIR, 'v3_mobile_asl001_2fa.png'), fullPage: false });

  // Test clickable Demo PIN autofill & submit (2FA PIN = 7492)
  await mPage.click('button:has-text("Demo: 7492")');
  await mPage.click('button:has-text("Tasdiqlash")');
  await mPage.waitForSelector('text=Ichki PIN tasdiqlandi — 100% Original', { timeout: 5000 });
  await mPage.waitForSelector('text=ASL-BONUS-5', { timeout: 5000 });
  await mPage.screenshot({ path: path.join(ARTIFACT_DIR, 'v5_mobile_2fa_and_bonus.png'), fullPage: false });

  // Switch to ASL-2026-999 & verify Geo-Radar timestamps
  await mPage.evaluate(() => window.scrollTo(0, 0));
  await mPage.waitForTimeout(200);
  await mPage.click('button:has-text("ASL-2026-999")');
  await mPage.waitForSelector('text=14:10 — Toshkent', { timeout: 10000 });
  await mPage.evaluate(() => window.scrollBy(0, 380));
  await mPage.waitForTimeout(300);
  await mPage.screenshot({ path: path.join(ARTIFACT_DIR, 'v5_mobile_asl999_radar.png'), fullPage: false });

  // Test Phishing Protection in QR Scanner Modal
  await mPage.evaluate(() => window.scrollTo(0, 0));
  await mPage.waitForTimeout(200);
  await mPage.click('button:has-text("QR-kodni skanerlash")');
  await mPage.waitForSelector('button:has-text("Phishing sinovi")', { timeout: 5000 });
  await mPage.click('button:has-text("Phishing sinovi")');
  await mPage.waitForSelector('text=Begona/soxta havola bloklandi', { timeout: 5000 });
  await mPage.screenshot({ path: path.join(ARTIFACT_DIR, 'v5_mobile_phishing_block.png'), fullPage: false });
  await mPage.click('button:has-text("Yopish")');
  await mobileCtx.close();

  // 2. Desktop (1440x900) Home + AI Yordamchi + Kabinet Auth + Demo Dashboard + QR Card
  const desktopCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const dPage = await desktopCtx.newPage();
  await dPage.goto(LIVE_URL, { waitUntil: 'networkidle' });
  await dPage.waitForTimeout(800);
  await dPage.screenshot({ path: path.join(ARTIFACT_DIR, 'v3_desktop_home.png'), fullPage: false });

  // Check AI Yordamchi tab
  await dPage.click('nav button:has-text("AslCheck Yordamchi")');
  await dPage.waitForSelector('input[placeholder="Savol yozing..."]', { timeout: 10000 });
  await dPage.waitForTimeout(400);
  await dPage.screenshot({ path: path.join(ARTIFACT_DIR, 'v3_desktop_ai_yordamchi.png'), fullPage: false });

  // Check Producer Auth & Kabinet Dashboard
  await dPage.click('nav button:has-text("Ishlab chiqaruvchi")');
  await dPage.waitForSelector('text=Demo korxona sifatida kirish', { timeout: 10000 });
  await dPage.waitForTimeout(400);
  await dPage.screenshot({ path: path.join(ARTIFACT_DIR, 'v3_desktop_producer_auth.png'), fullPage: false });

  await dPage.click('button:has-text("Demo korxona sifatida kirish")');
  await dPage.waitForSelector('table tbody tr button:has-text("QR-kod")', { timeout: 15000 });
  await dPage.waitForTimeout(300);

  // Open QR-kod modal for first product, switch to 58mm Mini Printer mode & capture modal + print preview
  await dPage.locator('table button:has-text("QR-kod")').first().click();
  await dPage.waitForSelector('button:has-text("58mm Mini Printer")', { timeout: 5000 });
  await dPage.click('button:has-text("58mm Mini Printer")');
  await dPage.waitForTimeout(400);
  await dPage.screenshot({ path: path.join(ARTIFACT_DIR, 'v4_qr_modal_58mm.png'), fullPage: false });

  await dPage.emulateMedia({ media: 'print' });
  await dPage.waitForTimeout(300);
  await dPage.screenshot({ path: path.join(ARTIFACT_DIR, 'v4_thermal_print_output.png'), fullPage: false });
  await dPage.emulateMedia({ media: 'screen' });
  await dPage.click('button[aria-label="Yopish"]');
  await dPage.waitForTimeout(200);

  // Switch to Reports Radar Tab & capture Live Uzbekistan Counterfeit Hotspot Map
  await dPage.click('button:has-text("Kelib tushgan shikoyatlar")');
  await dPage.waitForSelector('text=Jonli Hududiy Kontrafakt Xaritasi', { timeout: 8000 });
  await dPage.waitForTimeout(400);
  await dPage.screenshot({ path: path.join(ARTIFACT_DIR, 'v6_desktop_kabinet_radar_map.png'), fullPage: false });

  await browser.close();
  console.log('All v3 visual & functional verification checks passed!');
}

verifyAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
