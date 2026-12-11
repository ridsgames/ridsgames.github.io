const { chromium } = require('playwright');
const SITE = process.env.SITE || '/home/user/ridsgames.github.io'; let _s = +(process.env.SEED || 7) >>> 0; Math.random = function () { _s = (_s + 0x6D2B79F5) >>> 0; let t = _s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ZI = +(process.env.ZI || 1), N = +(process.env.N || 60), RT = JSON.parse(process.env.RT || '[0.3]'), MOD = process.env.MOD || 'top';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript('try{localStorage.clear();}catch(e){} (function(){var s=' + (+(process.env.SEED || 7) + 1) + '>>>0;Math.random=function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};})();');
  const page = await ctx.newPage();
  await page.route('**/*', (r) => { const u = r.request().url(); if (/firebase|gstatic|googleapis|goatcounter|gc\.zgo|googlesyndication|doubleclick/.test(u)) return r.abort(); return r.continue(); });
  const errs = [];
  page.on('pageerror', (e) => errs.push('PAGEERROR: ' + e.message));
  await page.goto('file://' + SITE + '/penalti/index.html?lang=tr');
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
  while (kicks < N && guard++ < 20000) {
    let d = await page.evaluate(() => PNOyun.durum());
    if (d.faz === 'bitti') { await page.evaluate(() => document.querySelector('#sonRovans').click()); await page.waitForFunction(() => PNOyun.durum().faz !== 'bitti', null, { timeout: 20000 }); await page.waitForTimeout(400); await page.evaluate(() => PNOyun.dondur(true)); continue; }
    if (d.faz === 'gecis' || d.faz === 'yok') { await page.waitForTimeout(320); continue; }
    if (d.faz !== 'hazir' || d.fazT < 0.6) { await page.evaluate(() => PNOyun.ileri(6)); continue; }
    if (d.insanS) {
      let x, y, hz, tur;
      const r0 = Math.random(), sg = Math.random() < 0.5 ? -1 : 1;
      if (r0 < (process.env.YER ? +process.env.YER : 0.25)) { tur = 'yer'; x = sg * (1.2 + Math.random() * 2.2); y = 0.1; hz = 17 + Math.random() * 9; }
      else if (r0 < 0.7) { tur = 'kose'; x = sg * (2.3 + Math.random() * 1.0); y = 0.4 + Math.random() * 1.8; hz = 20 + Math.random() * 8; }
      else if (r0 < 0.9) { tur = 'yan'; x = sg * (1.0 + Math.random() * 1.3); y = 0.4 + Math.random() * 1.8; hz = 18 + Math.random() * 8; }
      else { tur = 'orta'; x = (Math.random() * 2 - 1) * 0.9; y = 0.4 + Math.random() * 1.8; hz = 18 + Math.random() * 8; }
      const sp = Math.random() < 0.25 ? (Math.random() < 0.5 ? -1 : 1) * 55 * Math.random() : 0;
      const ok = await page.evaluate((a) => PNOyun.sut(a[0], a[1], a[2], a[3]), [x, y, hz, sp]);
      if (!ok) { await page.evaluate(() => PNOyun.ileri(3)); continue; }
      const r = await page.evaluate(() => { let maxY = 0; for (let i = 0; i < 1200; i++) { PNOyun.ileri(1); const d = PNOyun.durum(); if (d.faz === 'ucus' && d.top[2] > 0.5) maxY = Math.max(maxY, d.top[1]); if (d.faz === 'sonuc') return { s: d.sonuc, kx: d.kx, kk: d.kk, maxY: maxY }; } return { s: 'zaman' }; });
      const dogru = (Math.abs(x) < 0.8) ? (Math.abs(r.kx) < 0.6) : (r.kx * x > 0 && Math.abs(r.kx) > 0.4);
      ekle(st.sut, 'hepsi', r.s); ekle(st.sut, tur, r.s); ekle(st.sut, 'yonDogru', dogru ? 'evet' : 'hayir');
      if (tur === 'yer') ekle(st.sut, 'yerMaxY', r.maxY < 0.3 ? 'alcak' : 'yuksek');
      if (process.env.LOG) console.log('sut', tur, x.toFixed(2), y.toFixed(2), hz.toFixed(1), r.s, 'kx', r.kx.toFixed(2), r.kk, 'maxY', (r.maxY || 0).toFixed(2));
      kicks++;
    } else if (d.insanK) {
      const rt = RT[Math.floor(Math.random() * RT.length)];
      const strat = MOD;
      if (strat === 'tahmin') {
        const yan = Math.random() < 0.45 ? -1 : (Math.random() < 0.82 ? 1 : 0);
        await page.evaluate((a) => PNOyun.kaleci(a[0], a[1]), [yan * (1.5 + Math.random() * 1.5), 0.4 + Math.random() * 1.4]);
      }
      const g = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
      const r = await page.evaluate((a) => {
        const rt = a[0], strat = a[1], ex = a[2], ey = a[3];
        let tepkiT = -1, tapped = strat === 'tahmin', bilgi = '';
        for (let i = 0; i < 2400; i++) {
          PNOyun.ileri(1);
          const d = PNOyun.durum();
          if (!tapped && d.faz === 'ucus') {
            if (tepkiT < 0) tepkiT = 0; else tepkiT += 1 / 60;
            if (tepkiT >= rt) {
              let s;
              if (strat === 'top') s = PNOyun.ekranda(d.top[0], d.top[1], d.top[2]);
              else s = PNOyun.tahmin();
              if (s) { PNOyun.dokun(s.x + ex, s.y + ey); bilgi = 'tap ' + Math.round(s.x) + ',' + Math.round(s.y) + ' top ' + d.top.map((v) => v.toFixed(1)).join(','); }
              tapped = true;
            }
          }
          if (d.faz === 'sonuc') return d.sonuc + ' kk=' + d.kk + ' kx=' + d.kx.toFixed(2) + ' ' + bilgi;
        }
        return 'zaman';
      }, [rt, strat, g() * 22, g() * 22]);
      if (process.env.LOG) console.log('kal', strat, rt, r);
      const rs = r.split(' ')[0]; ekle(st.kal, strat + rt, rs); ekle(st.kal, 'hepsi', rs);
      kicks++;
    } else await page.evaluate(() => PNOyun.ileri(6));
  }
  const oran = (o) => { const n = Object.values(o).reduce((a, c) => a + c, 0); return n + ' : gol %' + Math.round(100 * (o.gol || 0) / n) + ' ' + JSON.stringify(o); };
  console.log('ZORLUK', ZI, 'MOD', MOD);
  for (const k in st.sut) console.log(' insan şut', k, oran(st.sut[k]));
  for (const k in st.kal) console.log(' insan kaleci', k, oran(st.kal[k]));
  console.log('ERR', errs.length ? errs.join('\n') : 'none');
  await b.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
