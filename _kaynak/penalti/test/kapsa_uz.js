const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const v of [false, true]) {
    const page = await b.newPage();
    page.on('pageerror', (e) => console.log('PAGEERROR', v, e.message));
    await page.addInitScript('window.UZ = ' + v + ';');
    await page.goto('file://' + __dirname + '/kapsa_yeni.html');
    await page.waitForFunction(() => window.hazir, null, { timeout: 30000 });
    out[v] = await page.evaluate(() => {
      const BX = [1.0, 1.5, 2.0, 2.5, 3.0, 3.4], BY = [0.15, 0.45, 0.9, 1.4, 1.9, 2.25], VR = [0.14, 0.28, 0.4], ER = [-0.6, -0.35, 0, 0.35, 0.6];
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
        r[vr] = { kurtar: Math.round(100 * k / n), y: satir };
      }
      const yakin = [];
      for (const bx of [0.5, 0.8, 1.1, 1.4]) for (const by of [0.15, 0.6, 1.1, 1.6]) {
        const h = dene(0, 0.5, 0.35, bx, by, 22);
        yakin.push(bx + '/' + by + ':' + (h || '-'));
      }
      r.orta = yakin.join(' ');
      return r;
    });
    await page.close();
  }
  for (const vr in out[false]) if (vr !== 'orta') console.log('varis', vr, 'uzanmasiz', out[false][vr].kurtar + '%', JSON.stringify(out[false][vr].y), ' uzanmali', out[true][vr].kurtar + '%', JSON.stringify(out[true][vr].y));
  console.log('orta uzanmasiz', out[false].orta);
  console.log('orta uzanmali ', out[true].orta);
  await b.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
