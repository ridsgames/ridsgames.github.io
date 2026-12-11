const { chromium } = require('playwright');
const OUT = process.argv[2], W = +(process.argv[3] || 390), H = +(process.argv[4] || 844);
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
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
  page.on('console', (m) => { if (m.type() === 'error') console.log('KONSOL', m.text()); });
  await page.goto('file:///home/user/ridsgames.github.io/penalti/index.html?lang=tr');
  await page.waitForFunction(() => document.body.classList.contains('hazir'), null, { timeout: 60000 });
  await page.waitForTimeout(800);
  await page.click('#hizliBtn'); await page.waitForTimeout(400);
  await page.click('#secimOk'); await page.waitForTimeout(300);
  await page.click('#secimOk');
  await page.waitForFunction(() => PNOyun.durum().mod === 'hizli', null, { timeout: 20000 });
  await page.evaluate(() => PNOyun.dondur(true));
  for (let g = 0; g < 400; g++) { const d = await page.evaluate(() => PNOyun.durum()); if (d.faz === 'hazir' && d.fazT > 0.7) break; await page.evaluate(() => PNOyun.ileri(5)); }
  console.log(JSON.stringify(await page.evaluate(() => PNOyun.durum())));
  await page.evaluate(() => PNOyun.ileri(1));
  await page.waitForTimeout(300);
  await page.screenshot({ path: OUT + '_1.png' });
  const ok = await page.evaluate(() => PNOyun.sut(2.7, 0.35, 24, 0));
  console.log('sut', ok);
  const kare = [[30, '_2'], [22, '_3'], [10, '_4']];
  for (const [n, ad] of kare) { await page.evaluate((n) => PNOyun.ileri(n), n); await page.waitForTimeout(250); await page.screenshot({ path: OUT + ad + '.png' }); console.log(ad, JSON.stringify(await page.evaluate(() => PNOyun.durum()))); }
  await b.close();
})();
