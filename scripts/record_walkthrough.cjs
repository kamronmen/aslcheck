const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

async function main() {
  const assetsDir = path.resolve('video_assets');
  const timingsPath = path.join(assetsDir, 'timings.json');
  if (!fs.existsSync(timingsPath)) {
    console.error('timings.json not found! Run generate_audio.cjs first.');
    process.exit(1);
  }

  const timings = JSON.parse(fs.readFileSync(timingsPath, 'utf8'));
  const totalSec = timings.reduce((acc, t) => acc + t.duration, 0);
  console.log('Loaded scene timings:', timings.map((t) => `${t.id}:${t.title}=${t.duration}s`).join(' | '));
  console.log('Target total video length:', totalSec.toFixed(2), 's');

  const rawVideoDir = path.join(assetsDir, 'raw_video');
  if (fs.existsSync(rawVideoDir)) {
    fs.rmSync(rawVideoDir, { recursive: true, force: true });
  }
  fs.mkdirSync(rawVideoDir, { recursive: true });

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--window-size=1920,1080', '--no-sandbox', '--disable-setuid-sandbox']
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: {
      dir: rawVideoDir,
      size: { width: 1920, height: 1080 }
    }
  });

  // Inject persistent Keynote Motion-Graphic HUD & Animated Cursor overlay
  await context.addInitScript(() => {
    window.__aslHudState = {
      cursorX: 960,
      cursorY: 420
    };

    function ensureHudMounted() {
      if (document.getElementById('asl-keynote-hud')) return;
      if (!document.body) return;

      const style = document.createElement('style');
      style.id = 'asl-keynote-style';
      style.textContent = `
        @keyframes aslRipple {
          0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0.95; }
          100% { transform: translate(-50%, -50%) scale(2.8); opacity: 0; }
        }
        @keyframes aslGlowPulse {
          0%, 100% { box-shadow: 0 0 0 2px rgba(255,255,255,0.45), 0 0 36px rgba(16,185,129,0.28); }
          50% { box-shadow: 0 0 0 3px rgba(255,255,255,0.8), 0 0 54px rgba(16,185,129,0.5); }
        }
        #asl-keynote-hud {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 999999;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        #asl-hud-cursor {
          position: fixed;
          width: 22px;
          height: 22px;
          border-radius: 9999px;
          border: 2px solid rgba(255, 255, 255, 0.92);
          background: rgba(255, 255, 255, 0.16);
          box-shadow: 0 0 22px rgba(255, 255, 255, 0.45);
          transform: translate(-50%, -50%);
          transition: left 0.12s cubic-bezier(0.22, 1, 0.36, 1), top 0.12s cubic-bezier(0.22, 1, 0.36, 1), transform 0.14s ease;
        }
        .asl-click-ripple {
          position: fixed;
          width: 30px;
          height: 30px;
          border-radius: 9999px;
          border: 2px solid #10B981;
          background: rgba(16, 185, 129, 0.22);
          animation: aslRipple 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          pointer-events: none;
        }
        #asl-qa-card {
          position: fixed;
          left: 36px;
          bottom: 34px;
          max-width: 640px;
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(5, 5, 7, 0.9);
          backdrop-filter: blur(18px);
          padding: 16px 20px;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.88), inset 0 1px 0 rgba(255, 255, 255, 0.08);
          transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.38s ease;
          opacity: 0;
          transform: translateY(18px);
        }
        #asl-qa-card.visible {
          opacity: 1;
          transform: translateY(0);
        }
        #asl-chapter-pill {
          position: fixed;
          right: 36px;
          bottom: 34px;
          border-radius: 9999px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(5, 5, 7, 0.9);
          backdrop-filter: blur(16px);
          padding: 10px 18px;
          display: flex;
          align-items: center;
          gap: 12px;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.85);
          transition: opacity 0.35s ease;
        }
        #asl-value-card {
          position: fixed;
          left: 50%;
          top: 52%;
          transform: translate(-50%, -50%) scale(0.95);
          width: min(940px, 88vw);
          border-radius: 22px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          background: rgba(5, 5, 7, 0.94);
          backdrop-filter: blur(22px);
          padding: 32px;
          box-shadow: 0 36px 90px rgba(0, 0, 0, 0.96), inset 0 1px 0 rgba(255, 255, 255, 0.09);
          opacity: 0;
          transition: opacity 0.45s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }
        #asl-value-card.visible {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
        .asl-spotlight-active {
          animation: aslGlowPulse 1.6s ease-in-out infinite !important;
          border-radius: 14px;
        }
      `;
      document.head.appendChild(style);

      const hud = document.createElement('div');
      hud.id = 'asl-keynote-hud';
      hud.innerHTML = `
        <div id="asl-hud-cursor" style="left:960px;top:420px;"></div>
        <div id="asl-qa-card">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
            <span id="asl-qa-badge" style="font-size:10px;font-family:ui-monospace,monospace;text-transform:uppercase;letter-spacing:0.08em;padding:3px 8px;border-radius:6px;background:rgba(255,255,255,0.1);color:#FAFAFA;border:1px solid rgba(255,255,255,0.16);">01</span>
            <span id="asl-qa-question" style="font-size:13px;font-weight:600;color:#F59E0B;letter-spacing:-0.01em;"></span>
          </div>
          <div id="asl-qa-answer" style="font-size:15px;font-weight:500;color:#FAFAFA;line-height:1.45;"></div>
        </div>
        <div id="asl-chapter-pill">
          <span style="display:inline-block;width:8px;height:8px;border-radius:9999px;background:#10B981;box-shadow:0 0 10px #10B981;"></span>
          <span id="asl-chapter-text" style="font-size:12px;font-family:ui-monospace,monospace;color:#E4E4E7;">01 / 06 • AslCheck PRO</span>
          <span style="font-size:11px;font-family:ui-monospace,monospace;color:#71717A;">aslcheck-uz.vercel.app</span>
        </div>
        <div id="asl-value-card">
          <div style="font-size:11px;font-family:ui-monospace,monospace;text-transform:uppercase;letter-spacing:0.12em;color:#10B981;margin-bottom:8px;">NEGA AYNAN ASLCHECK PRO? • BARCHA TOMON UCHUN ANIQ FOYDA</div>
          <div style="font-size:28px;font-weight:700;color:#FFFFFF;letter-spacing:-0.02em;margin-bottom:22px;">Tekshirdingizmi — demak, bu 100% Asl!</div>
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;">
            <div style="border:1px solid #1F1F23;border-radius:14px;background:#0A0A0C;padding:18px;">
              <div style="font-size:12px;font-family:ui-monospace,monospace;color:#10B981;margin-bottom:6px;">XARIDORGA (B2C)</div>
              <div style="font-size:17px;font-weight:600;color:#FFFFFF;margin-bottom:6px;">100% Bepul + 5% Keshbek</div>
              <div style="font-size:13px;color:#A1A1AA;line-height:1.45;">1 soniyada sifat kafolati, AI ovozli tahlil va 2FA PINdan so‘ng brend byudjetidan 1 martalik bonus.</div>
            </div>
            <div style="border:1px solid #1F1F23;border-radius:14px;background:#0A0A0C;padding:18px;">
              <div style="font-size:12px;font-family:ui-monospace,monospace;color:#F59E0B;margin-bottom:6px;">TADBIRKORGA (B2B)</div>
              <div style="font-size:17px;font-weight:600;color:#FFFFFF;margin-bottom:6px;">25 so‘mdan • 58mm Printer</div>
              <div style="font-size:13px;color:#A1A1AA;line-height:1.45;">Partiya QR + noyob ichki PIN, 58mm cho‘ntak stikerlari, skaner xaritasi va avto-blok.</div>
            </div>
            <div style="border:1px solid #1F1F23;border-radius:14px;background:#0A0A0C;padding:18px;">
              <div style="font-size:12px;font-family:ui-monospace,monospace;color:#FAFAFA;margin-bottom:6px;">BOZORGA (B2G)</div>
              <div style="font-size:17px;font-weight:600;color:#FFFFFF;margin-bottom:6px;">Kontrafaktga Chek</div>
              <div style="font-size:13px;color:#A1A1AA;line-height:1.45;">O‘zbekiston bo‘ylab viloyatlararo Impossible Travel anomaliyasi va soxta o‘choqlar xaritasi.</div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(hud);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', ensureHudMounted);
    } else {
      ensureHudMounted();
    }

    window.__updateAslHud = ({ badge, question, answer, chapterText, showQa = true, showSummary = false }) => {
      ensureHudMounted();
      const qaCard = document.getElementById('asl-qa-card');
      const badgeEl = document.getElementById('asl-qa-badge');
      const qEl = document.getElementById('asl-qa-question');
      const aEl = document.getElementById('asl-qa-answer');
      const chEl = document.getElementById('asl-chapter-text');
      const valCard = document.getElementById('asl-value-card');
      if (badgeEl && badge) badgeEl.textContent = badge;
      if (qEl && question !== undefined) qEl.textContent = question;
      if (aEl && answer !== undefined) aEl.textContent = answer;
      if (chEl && chapterText) chEl.textContent = chapterText;
      if (qaCard) qaCard.classList.toggle('visible', showQa);
      if (valCard) valCard.classList.toggle('visible', showSummary);
    };

    window.__moveHudCursor = (x, y, ripple = false) => {
      ensureHudMounted();
      const cursor = document.getElementById('asl-hud-cursor');
      if (cursor) {
        cursor.style.left = x + 'px';
        cursor.style.top = y + 'px';
      }
      if (ripple) {
        const r = document.createElement('div');
        r.className = 'asl-click-ripple';
        r.style.left = x + 'px';
        r.style.top = y + 'px';
        const hud = document.getElementById('asl-keynote-hud');
        if (hud) {
          hud.appendChild(r);
          setTimeout(() => r.remove(), 700);
        }
      }
    };

    window.__highlightSelector = (selector) => {
      document.querySelectorAll('.asl-spotlight-active').forEach((el) => el.classList.remove('asl-spotlight-active'));
      if (!selector) return;
      const el = document.querySelector(selector);
      if (el) el.classList.add('asl-spotlight-active');
    };
  });

  const page = await context.newPage();

  async function moveAndClick(locator, pauseAfterMs = 400) {
    const box = await locator.boundingBox();
    if (box) {
      const cx = Math.round(box.x + box.width / 2);
      const cy = Math.round(box.y + box.height / 2);
      await page.mouse.move(cx, cy, { steps: 18 });
      await page.evaluate(({ x, y }) => window.__moveHudCursor?.(x, y, false), { x: cx, y: cy });
      await page.waitForTimeout(240);
      await page.evaluate(({ x, y }) => window.__moveHudCursor?.(x, y, true), { x: cx, y: cy });
    }
    await locator.click();
    if (pauseAfterMs > 0) await page.waitForTimeout(pauseAfterMs);
  }

  async function waitUntilElapsed(targetMs, t0) {
    const remaining = targetMs - (Date.now() - t0);
    if (remaining > 0) {
      await page.waitForTimeout(remaining);
    }
  }

  console.log('Opening https://aslcheck-uz.vercel.app/ cleanly before timing start...');
  await page.goto('https://aslcheck-uz.vercel.app/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.evaluate(() => sessionStorage.removeItem('aslcheck_demo_showcase_overrides_v1'));
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.locator('button:has-text("ASL-2026-001")').first().waitFor({ state: 'visible', timeout: 20000 });
  await page.waitForTimeout(500);

  // T0 starts right when visual sync begins!
  const t0 = Date.now();
  const s1 = timings.find((t) => t.id === 1);
  const s2 = timings.find((t) => t.id === 2);
  const s3 = timings.find((t) => t.id === 3);
  const s4 = timings.find((t) => t.id === 4);
  const s5 = timings.find((t) => t.id === 5);

  // =========================================================================
  // SCENE 1: Nega aynan AslCheck PRO? Sayt o'zi nima qiladi?
  // =========================================================================
  console.log('[Scene 1] Nega aynan AslCheck PRO?');
  await page.evaluate(() => {
    window.__updateAslHud?.({
      badge: '01 / SAVOL-JAVOB',
      question: 'SAVOL: Bu sayt o‘zi nima qiladi va oddiy QR-koddan farqi nima?',
      answer: 'Oddiy QR bir soniyada ko‘chiriladi. AslCheck PRO esa har bir tovarga soxtalashtirib bo‘lmas raqamli pasport + himoya beradi.',
      chapterText: '01 / 06 • Nega AslCheck PRO?',
      showQa: true
    });
    window.__moveHudCursor?.(960, 360, false);
  });
  await page.waitForTimeout(4500);
  await page.evaluate(() => window.scrollBy({ top: 440, behavior: 'smooth' }));
  await page.mouse.move(760, 560, { steps: 20 });
  await page.evaluate(() => window.__moveHudCursor?.(760, 560, false));
  await page.waitForTimeout(4500);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await waitUntilElapsed((s1.start + s1.duration) * 1000, t0);

  // =========================================================================
  // SCENE 2: 2FA PINsiz Keshbek Yo'q -> Avval 2FA PIN (7492) -> 1x Sotib oldim
  // =========================================================================
  console.log('[Scene 2] 2FA PINsiz Keshbek Yoq...');
  await page.evaluate(() => {
    window.__updateAslHud?.({
      badge: '02 / 2FA PIN & KESHBEK QULFI',
      question: 'SAVOL: Qallob tashqi QR-kodni ko‘chirsa yoki qayta skaner qilib keshbek olsa-chi?',
      answer: '1) Avval quti ichidagi 2FA PIN (7492) tasdiqlanadi — PINsiz keshbek berilmaydi! 2) «Sotib oldim» faqat 1 marta ishlaydi.',
      chapterText: '02 / 06 • 2FA PINsiz Keshbek Yo‘q',
      showQa: true
    });
  });

  const asl001Btn = page.locator('button:has-text("ASL-2026-001")').first();
  await moveAndClick(asl001Btn, 600);

  // Wait for product card & locked claim hint
  const pinLockHint = page.locator('text=Avval 2FA PIN tasdiqlang').first();
  await pinLockHint.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  if (await pinLockHint.isVisible().catch(() => false)) {
    await pinLockHint.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
  }

  // Click Demo: 7492 and Tasdiqlash
  const demoPinBtn = page.locator('button[title="Demo PIN-kodni avtomatik kiritish"]').first();
  await demoPinBtn.waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
  if (await demoPinBtn.isVisible().catch(() => false)) {
    await demoPinBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await moveAndClick(demoPinBtn, 600);
    const verifyPinBtn = page.locator('button:has-text("Tasdiqlash")').first();
    await moveAndClick(verifyPinBtn, 1400);
  }

  // Now Claim button is unlocked -> click Sotib oldim once -> 5% bonus ASL-BONUS-5
  const claimBtn = page.locator('button:has-text("Sotib oldim")').first();
  await claimBtn.waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
  if (await claimBtn.isVisible().catch(() => false)) {
    await claimBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await moveAndClick(claimBtn, 1600);
  }

  await page.evaluate(() => window.scrollBy({ top: 150, behavior: 'smooth' }));
  await waitUntilElapsed((s2.start + s2.duration) * 1000, t0);

  // =========================================================================
  // SCENE 3: Jonli Geo-Radar, Avto-Blok (ASL-2026-999) & FAKE-000
  // =========================================================================
  console.log('[Scene 3] Geo-Radar, Avto-Blok & FAKE-000...');
  await page.evaluate(() => {
    window.__updateAslHud?.({
      badge: '03 / GEO-RADAR & AVTO-BLOK',
      question: 'SAVOL: Nusxalangan kod bir vaqtda turli shaharlarda skanerlansa-chi?',
      answer: 'Geo-Radar anomaliyani aniqlab 2FA PINni AVTOMATIK BLOKLAYDI va keshbekni muzlatadi. Ro‘yxatda yo‘q kodlar darhol rad etiladi.',
      chapterText: '03 / 06 • Geo-Radar & Avto-Blok',
      showQa: true
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  await page.waitForTimeout(700);

  const asl999Btn = page.locator('button:has-text("ASL-2026-999")').first();
  await moveAndClick(asl999Btn, 600);

  // Wait for Live Geo-Radar Map and click city buttons
  const radarHeader = page.locator('text=Jonli Geo-Radar').first();
  await radarHeader.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  if (await radarHeader.isVisible().catch(() => false)) {
    await radarHeader.scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    const samBtn = page.locator('button:has-text("Samarqand")').first();
    if (await samBtn.isVisible().catch(() => false)) await moveAndClick(samBtn, 850);
    const andBtn = page.locator('button:has-text("Andijon")').first();
    if (await andBtn.isVisible().catch(() => false)) await moveAndClick(andBtn, 850);
  }

  // Show Auto-Blocked 2FA & Frozen Bonus message
  const blocked2fa = page.locator('text=2FA Tasdiqlash Avtomatik Bloklandi').first();
  if (await blocked2fa.isVisible().catch(() => false)) {
    await blocked2fa.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
  }

  // Scroll back up and demonstrate FAKE-000
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await page.waitForTimeout(500);
  const fakeBtn = page.locator('button:has-text("FAKE-000")').first();
  if (await fakeBtn.isVisible().catch(() => false)) {
    await moveAndClick(fakeBtn, 600);
    await page.locator('text=MAHSULOT TOPILMADI').first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(1600);
  }
  await waitUntilElapsed((s3.start + s3.duration) * 1000, t0);

  // =========================================================================
  // SCENE 4: Xaridorga Nima Beradi? (AslCheck Yordamchi - Gemini AI + Ovoz)
  // =========================================================================
  console.log('[Scene 4] AslCheck Yordamchi (AI)...');
  await page.evaluate(() => {
    window.__updateAslHud?.({
      badge: '04 / XARIDORGA FOYDASI',
      question: 'SAVOL: Oddiy xaridorga bu sayt nima beradi?',
      answer: '100% bepul himoya + Gemini AI tarkib va E-raqamlarni tahlil qilib, o‘zbek tilida ovoz chiqarib tushuntirib beradi.',
      chapterText: '04 / 06 • AslCheck Yordamchi (Gemini AI)',
      showQa: true
    });
  });

  const aiTab = page.locator('header button:has-text("AslCheck Yordamchi")').first();
  await moveAndClick(aiTab, 1200);

  const aiInput = page.locator('input[placeholder*="Savol yozing"]').first();
  if (await aiInput.isVisible().catch(() => false)) {
    await moveAndClick(aiInput, 300);
    await aiInput.type("E211 konservanti va tabiiy asal farqini qanday tekshiraman?", { delay: 35 });
    await page.waitForTimeout(400);
    const submitAiBtn = page.locator('button[type="submit"]:has-text("Yuborish")').first();
    await moveAndClick(submitAiBtn, 3200);
  }
  await page.evaluate(() => window.scrollBy({ top: 180, behavior: 'smooth' }));
  await waitUntilElapsed((s4.start + s4.duration) * 1000, t0);

  // =========================================================================
  // SCENE 5: Kabinet (12/47/2), KITOB Skaner Xaritasi & 58mm Mini Printer
  // =========================================================================
  console.log('[Scene 5] B2B Kabinet, KITOB Xarita & 58mm Mini Printer...');
  await page.evaluate(() => {
    window.__updateAslHud?.({
      badge: '05 / KABINET, XARITA & 58MM PRINTER',
      question: 'SAVOL: Zavod qimmat uskuna olishi kerakmi? Qayerda skanerlanganini ko‘radimi?',
      answer: '12 mahsulot, 47 tekshiruv, 2 shikoyat (DEMO). «KITOB» qatorini bosib skaner xaritasini ko‘ring yoki 58mm mini-printerda stiker chiqaring!',
      chapterText: '05 / 06 • Kabinet, Xarita & 58mm Printer',
      showQa: true
    });
  });

  const prodTab = page.locator('header button:has-text("Ishlab chiqaruvchi")').first();
  await moveAndClick(prodTab, 600);

  const demoCorpBtn = page.locator('button:has-text("Demo korxona sifatida kirish")').first();
  await demoCorpBtn.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  if (await demoCorpBtn.isVisible().catch(() => false)) {
    await moveAndClick(demoCorpBtn, 1200);
  }

  // Click KITOB row to show ProductScanHistoryModal (Uzbekistan scan map)
  const kitobRow = page.locator('tr:has-text("KITOB")').first();
  await kitobRow.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  if (await kitobRow.isVisible().catch(() => false)) {
    await kitobRow.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await moveAndClick(kitobRow, 2200);
    const closeHistoryBtn = page.locator('div[role="dialog"] button:has-text("Yopish")').first();
    if (await closeHistoryBtn.isVisible().catch(() => false)) {
      await moveAndClick(closeHistoryBtn, 400);
    }
  }

  // Open QR Modal & switch to 58mm Mini Printer tab (shows product name + scan instruction)
  const firstQrBtn = page.locator('button:has-text("QR-kod")').first();
  await firstQrBtn.waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
  if (await firstQrBtn.isVisible().catch(() => false)) {
    await firstQrBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await moveAndClick(firstQrBtn, 700);
    const tab58 = page.locator('button:has-text("58mm Mini Printer")').first();
    await tab58.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    if (await tab58.isVisible().catch(() => false)) {
      await moveAndClick(tab58, 2500);
    }
    const closeQrBtn = page.locator('div[role="dialog"] button:has-text("Yopish")').first();
    if (await closeQrBtn.isVisible().catch(() => false)) {
      await moveAndClick(closeQrBtn, 400);
    }
  }
  await waitUntilElapsed((s5.start + s5.duration) * 1000, t0);

  // =========================================================================
  // SCENE 6: Keshbek Byudjeti & Yakuniy Foyda (3 Tomonlama Foyda)
  // =========================================================================
  console.log('[Scene 6] Closing Value Summary...');
  const verifyTab = page.locator('header button:has-text("Tekshirish")').first();
  await moveAndClick(verifyTab, 600);
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.__updateAslHud?.({
      badge: '06 / KESHBEK & XULOSA',
      question: 'SAVOL: 5% keshbek puli qayerdan to‘lanadi? Tizim zarar qilmaydimi?',
      answer: 'Keshbek tizim hisobidan emas, brendning o‘z marketing byudjetidan faqat 1 marta beriladi. AslCheck PRO — milliy himoya!',
      chapterText: '06 / 06 • Tekshirdingizmi — 100% Asl!',
      showQa: true,
      showSummary: true
    });
  });

  await waitUntilElapsed((totalSec + 0.8) * 1000, t0);

  console.log('Closing browser context to save recorded video...');
  await context.close();
  await browser.close();

  const videoFiles = fs.readdirSync(rawVideoDir).filter((f) => f.endsWith('.webm'));
  if (videoFiles.length === 0) {
    throw new Error('No recorded webm video file found!');
  }
  const rawVideoPath = path.join(rawVideoDir, videoFiles[0]);
  console.log('Recorded raw screen video:', rawVideoPath, 'size:', (fs.statSync(rawVideoPath).size / (1024 * 1024)).toFixed(2), 'MB');
}

main().catch((err) => {
  console.error('Walkthrough error:', err);
  process.exit(1);
});
