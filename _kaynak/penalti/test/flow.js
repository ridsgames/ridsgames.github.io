const { chromium } = require('playwright');
const W = +(process.env.W || 390), H = +(process.env.H || 844), OUT = process.env.OUT || 'v5/f';
const URL0 = 'file:///home/user/ridsgames.github.io/penalti/index.html' + (process.env.Q || '?lang=en');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H } });
  await ctx.addInitScript('try{localStorage.clear();}catch(e){}');
  const page = await ctx.newPage();
  await page.route('**/*', (r) => { const u = r.request().url(); if (/firebase|gstatic|googleapis|goatcounter|gc\.zgo|googlesyndication|doubleclick/.test(u)) return r.abort(); return r.continue(); });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push('PAGEERROR: ' + e.message));
  await page.goto(URL0);
  await page.waitForFunction(() => document.body.classList.contains('hazir'), null, { timeout: 60000 });
  let n = 0;
  const shot = async (ad) => { await page.screenshot({ path: OUT + '_' + String(n++).padStart(2, '0') + '_' + ad + '.png' }); };
  const durum = () => page.evaluate(() => PNOyun.durum());
  const bekle = (ms) => page.waitForTimeout(ms);
  async function macOyna(etiket, sutSay) {
    let kick = 0, guard = 0;
    while (guard++ < 4000) {
      const d = await durum();
      if (d.faz === 'bitti') return d;
      if (sutSay && kick >= sutSay) return d;
      if (d.faz !== 'hazir' || d.fazT < 0.6) { await page.evaluate(() => PNOyun.ileri(8)); if (guard % 20 === 0) await bekle(30); continue; }
      if (d.insanS) {
        const yan = Math.random() < 0.5 ? -1 : 1;
        const ok = await page.evaluate((a) => PNOyun.sut(a[0], a[1], a[2], 0), [yan * 3.0, 0.55, 24]);
        if (!ok) { await page.evaluate(() => PNOyun.ileri(3)); continue; }
      } else if (d.insanK) {
        await page.evaluate(() => { for (let i = 0; i < 600; i++) { PNOyun.ileri(1); const d = PNOyun.durum(); if (d.faz === 'ucus' && d.fazT > 0.12) { const t = PNOyun.tahmin(true); if (t) PNOyun.kaleci(t.x, t.y); return; } } });
      } else { await page.evaluate(() => PNOyun.ileri(8)); continue; }
      const r = await page.evaluate(() => { for (let i = 0; i < 1500; i++) { PNOyun.ileri(1); const d = PNOyun.durum(); if (d.faz === 'sonuc') return d; } return null; });
      kick++;
      console.log(etiket, 'kick', kick, r ? r.sonuc : 'zaman', r ? r.skor.join('-') : '');
      if (sutSay && kick === 1) { await bekle(200); await shot(etiket + '_k1'); }
    }
    return durum();
  }
  await bekle(1200); await shot('menu');
  await page.click('#anaYardim'); await bekle(500); await shot('help'); await page.click('#helpOk'); await bekle(300);
  await page.click('.setBtn'); await bekle(500); await shot('ayar'); await page.click('#setOk'); await bekle(300);
  await page.click('#turBtn'); await bekle(700); await shot('tsec');
  await page.click('#secimOk'); await bekle(900); await shot('tur1');
  await page.click('#turOyna');
  await page.waitForFunction(() => PNOyun.durum().mod === 'turnuva', null, { timeout: 20000 }); await bekle(900); await shot('tmac');
  let d = await macOyna('tur');
  console.log('tur bitti', JSON.stringify(d.skor));
  await bekle(1500); await shot('tson');
  const devam = await page.evaluate(() => { const b = document.querySelector('#sonDevam'); return b && !b.hidden && b.offsetParent !== null; });
  console.log('sonDevam gorunur', devam);
  if (devam) { await page.click('#sonDevam'); await bekle(1200); await shot('tur2'); await page.click('#turGeri'); await bekle(900); }
  else { await page.click('#sonAna'); await bekle(1200); }
  await shot('menu2');
  await page.click('#ikiBtn'); await bekle(700); await shot('iki1');
  await page.click('#secimOk'); await bekle(600); await shot('iki2');
  await page.click('#secimOk');
  await page.waitForFunction(() => PNOyun.durum().mod === 'iki', null, { timeout: 20000 }); await bekle(900); await shot('ikimac');
  d = await macOyna('iki', 3);
  await bekle(400); await shot('iki_son');
  console.log('state', JSON.stringify(await durum()));
  console.log('ERRORS', errs.length ? '\n' + errs.join('\n') : 'none');
  await b.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
