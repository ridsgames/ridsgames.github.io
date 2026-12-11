const { chromium } = require('playwright');
const OUT = process.argv[2], W = +(process.argv[3] || 390), H = +(process.argv[4] || 844), SX = +(process.argv[5] || 2.7), SY = +(process.argv[6] || 0.35), DS = +(process.argv[7] || 1);
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DS });
  await ctx.addInitScript('try{localStorage.clear();}catch(e){}');
  const page = await ctx.newPage();
  const fs = require('fs');
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (/firebase|gstatic|googleapis|goatcounter|gc\.zgo|googlesyndication|doubleclick/.test(u)) return r.abort();
    if (/\/js\/oyun\.js/.test(u)) {
      const a = 'ileri: function (n, dt) { for (let i = 0; i < n; i++) adim(dt || 1 / 60); }';
      let src = fs.readFileSync('/home/user/ridsgames.github.io/penalti/js/oyun.js', 'utf8');
      if (!src.includes(a)) { console.log('PATCH MISS'); process.exit(2); }
      src = src.split(a).join('ileri: function (n, dt) { for (let i = 0; i < n; i++) adim(dt || 1 / 60); cizGerek = true; }');
      return r.fulfill({ status: 200, contentType: 'application/javascript', body: src });
    }
    return r.continue();
  });
  page.on('pageerror', (e) => console.log('PAGEERROR: ' + e.message));
  await page.goto('file:///home/user/ridsgames.github.io/penalti/index.html?lang=tr');
  await page.waitForFunction(() => document.body.classList.contains('hazir'), null, { timeout: 60000 });
  await page.waitForTimeout(800);
  await page.click('#hizliBtn'); await page.waitForTimeout(400);
  await page.click('#secimOk'); await page.waitForTimeout(300);
  await page.click('#secimOk');
  await page.waitForFunction(() => PNOyun.durum().mod === 'hizli', null, { timeout: 20000 });
  await page.evaluate(() => PNOyun.dondur(true));
  let d;
  for (let g = 0; g < 400; g++) { d = await page.evaluate(() => PNOyun.durum()); if (d.faz === 'hazir' && d.fazT > 0.7) break; await page.evaluate(() => PNOyun.ileri(5)); }
  let rol = d.insanS ? 'S' : 'K';
  console.log('rol', rol);
  if (rol === 'S') console.log('sut', await page.evaluate((a) => PNOyun.sut(a[0], a[1], 24, 0), [SX, SY]));
  else { for (let g = 0; g < 600; g++) { d = await page.evaluate(() => PNOyun.durum()); if (d.faz === 'kos') break; await page.evaluate(() => PNOyun.ileri(1)); } }
  const kare = [[0, 'a'], [18, 'b'], [16, 'c'], [8, 'd'], [4, 'e'], [8, 'f'], [14, 'g'], [24, 'h'], [40, 'i'], [50, 'j'], [50, 'k']];
  let top = 0;
  for (const [n, ad] of kare) {
    await page.evaluate((n) => PNOyun.ileri(n), n); top += n;
    if (rol === 'K' && top >= 40 && top < 60) await page.evaluate((a) => PNOyun.kaleci(a[0], a[1]), [-SX, SY + 0.4]);
    await page.waitForTimeout(150);
    await page.screenshot({ path: OUT + '_' + ad + '.png' });
    d = await page.evaluate(() => PNOyun.durum());
    console.log(ad, top, d.faz, d.kk, d.sonuc, d.top.map((v) => v.toFixed(2)).join(','));
  }
  await b.close();
})();
