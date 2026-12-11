const { chromium } = require('playwright');
const ERR = process.env.ERR === undefined ? 1 : +process.env.ERR; const DY0 = +(process.env.DY0 || 150), DY1 = +(process.env.DY1 || 360); const ZI = +(process.env.ZI || 1), N = +(process.env.N || 60), RT = JSON.parse(process.env.RT || '[0.25]'), MOD = process.env.MOD || 'mix';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript('try{localStorage.clear();}catch(e){}');
  const page = await ctx.newPage();
  const PATCH = JSON.parse(process.env.PATCH || '[]');
  const fs = require('fs');
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (/firebase|gstatic|googleapis|goatcounter|gc\.zgo|googlesyndication|doubleclick/.test(u)) return r.abort();
    if (PATCH.length && /\/js\/oyun\.js/.test(u)) {
      let src = fs.readFileSync('/home/user/ridsgames.github.io/penalti/js/oyun.js', 'utf8');
      for (const [a, b] of PATCH) { if (!src.includes(a)) { console.log('PATCH MISS', a); process.exit(2); } src = src.split(a).join(b); }
      return r.fulfill({ status: 200, contentType: 'application/javascript', body: src });
    }
    return r.continue();
  });
  const errs = [];
  page.on('pageerror', (e) => errs.push('PAGEERROR: ' + e.message));
  await page.goto('file:///home/user/ridsgames.github.io/penalti/index.html?lang=tr');
  await page.waitForFunction(() => document.body.classList.contains('hazir'), null, { timeout: 60000 });
  await page.waitForTimeout(800);
  await page.click('#hizliBtn'); await page.waitForTimeout(400);
  await page.click('#secimOk'); await page.waitForTimeout(300);
  await page.click('#zorSeg button[data-z="' + ZI + '"]'); await page.waitForTimeout(100);
  await page.click('#secimOk');
  await page.waitForFunction(() => PNOyun.durum().mod === 'hizli', null, { timeout: 20000 });
  await page.waitForTimeout(300);
  await page.evaluate(() => PNOyun.dondur(true));
  const st = { sut: {}, kal: {} };
  const ekle = (o, k, v) => { o[k] = o[k] || {}; o[k][v] = (o[k][v] || 0) + 1; };
  let kicks = 0, guard = 0;
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  while (kicks < N && guard++ < 20000) {
    let d = await page.evaluate(() => PNOyun.durum());
    if (process.env.DBG && guard % 150 === 1) console.log(guard, JSON.stringify(d));
    if (d.faz === 'bitti') { await page.evaluate(() => document.querySelector('#sonRovans').click()); await page.waitForFunction(() => PNOyun.durum().faz !== 'bitti', null, { timeout: 20000 }); await page.waitForTimeout(400); await page.evaluate(() => PNOyun.dondur(true)); continue; }
    if (d.faz === 'gecis' || d.faz === 'yok') { await page.waitForTimeout(320); continue; }
    if (d.faz !== 'hazir' || d.fazT < 0.6) { await page.evaluate(() => PNOyun.ileri(6)); continue; }
    if (d.insanS) {
      const dx = (Math.random() * 2 - 1) * 120, dy = -(DY0 + Math.random() * (DY1 - DY0)), dur = 110 + Math.random() * 200;
      const top = await page.evaluate(() => PNOyun.ekranda(0, 0.11, 11));
      const iz = []; for (let i = 0; i <= 10; i++) iz.push({ x: top.x + dx * i / 10, y: top.y + dy * i / 10, t: 1000 + dur * i / 10 });
      const ok = await page.evaluate((a) => PNOyun.kaydir(a), iz);
      if (!ok) { await page.evaluate(() => PNOyun.ileri(3)); continue; }
      const r = await page.evaluate(() => { for (let i = 0; i < 1200; i++) { PNOyun.ileri(1); const d = PNOyun.durum(); if (d.faz === 'sonuc') return d.sonuc; } return 'zaman'; });
      const L = -dy / 844, b = L < 0.2 ? 'kisa' : (L < 0.28 ? 'orta' : (L < 0.36 ? 'uzun' : 'cokuzun'));
      ekle(st.sut, 'hepsi', r); ekle(st.sut, b, r);
      kicks++;
    } else if (d.insanK && !process.env.NOK) {
      const rt = RT[Math.floor(Math.random() * RT.length)];
      let strat = MOD === 'mix' ? (Math.random() < 0.3 ? 'tahmin' : 'tepki') : MOD;
      if (strat === 'tahmin') {
        const yan = Math.random() < 0.45 ? -1 : (Math.random() < 0.82 ? 1 : 0);
        await page.evaluate((a) => PNOyun.kaleci(a[0], a[1]), [yan * (1.5 + Math.random() * 1.5), 0.4 + Math.random() * 1.4]);
      }
      const r = await page.evaluate((a) => {
        const rt = a[0], strat = a[1], ex = a[2], ey = a[3];
        const process_log = 1; let tepkiT = -1, tapped = strat === 'tahmin', hx = 0, hy = 0;
        for (let i = 0; i < 2400; i++) {
          PNOyun.ileri(1);
          const d = PNOyun.durum();
          if (!tapped && d.faz === 'ucus') {
            if (tepkiT < 0) tepkiT = 0; else tepkiT += 1 / 60;
            if (tepkiT >= rt) { const t = PNOyun.tahmin(true); if (t) { PNOyun.kaleci(t.x + ex, t.y + ey); hx = t.x; hy = t.y; } tapped = true; }
          }
          if (d.faz === 'sonuc') return d.sonuc + (process_log ? ' @' + hx.toFixed(2) + ',' + hy.toFixed(2) + ' ' + d.kk : '');
        }
        return 'zaman';
      }, [rt, strat, ERR * gauss() * 0.35, ERR * gauss() * 0.25]);
      if (process.env.LOG) console.log(strat, rt, r);
      const rs = r.split(' ')[0]; ekle(st.kal, strat + (strat === 'tepki' ? rt : ''), rs); ekle(st.kal, 'hepsi', rs);
      kicks++;
    } else await page.evaluate(() => PNOyun.ileri(6));
  }
  const oran = (o) => { const n = Object.values(o).reduce((a, c) => a + c, 0); return n + ' atış: gol %' + Math.round(100 * (o.gol || 0) / n) + ' ' + JSON.stringify(o); };
  console.log('ZORLUK', ZI);
  for (const k in st.sut) console.log(' insan şut', k, oran(st.sut[k]));
  for (const k in st.kal) console.log(' insan kaleci', k, oran(st.kal[k]));
  console.log('ERR', errs.length ? errs.join('\n') : 'none');
  await b.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
