const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const v of ['eski', 'yeni']) {
    const page = await b.newPage();
    page.on('pageerror', (e) => console.log('PAGEERROR', v, e.message));
    await page.goto('file://' + __dirname + '/kapsa_' + v + '.html');
    await page.waitForFunction(() => window.hazir, null, { timeout: 30000 });
    out[v] = await page.evaluate(() => {
      const BX = [1.0, 1.5, 2.0, 2.5, 3.0, 3.4], BY = [0.15, 0.45, 0.9, 1.4, 1.9, 2.25], VR = [0.08, 0.14, 0.2, 0.28, 0.4, 0.55], ER = [-0.35, 0, 0.35];
      const r = {};
      for (const vr of VR) {
        let n = 0, k = 0; const satir = [];
        for (const by of BY) {
          let sk = 0, sn = 0;
          for (const bx0 of BX) for (const sg of [-1, 1]) for (const e of ER) {
            const bx = sg * bx0;
            const h = dene(bx + sg * e, Math.max(0.15, by + e * 0.5), vr, bx, by, 22);
            n++; sn++; if (h) { k++; sk++; }
          }
          satir.push(Math.round(100 * sk / sn));
        }
        r[vr] = { kurtar: Math.round(100 * k / n), yukseklige_gore: satir };
      }
      return r;
    });
    await page.close();
  }
  for (const vr in out.eski) console.log('varis', vr, 'eski', out.eski[vr].kurtar + '%', JSON.stringify(out.eski[vr].yukseklige_gore), ' yeni', out.yeni[vr].kurtar + '%', JSON.stringify(out.yeni[vr].yukseklige_gore));
  await b.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
