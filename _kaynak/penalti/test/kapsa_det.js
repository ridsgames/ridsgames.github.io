const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const vr = +(process.argv[2] || 0.55), e = +(process.argv[3] || 0);
  for (const v of ['eski', 'yeni']) {
    const page = await b.newPage();
    page.on('pageerror', (er) => console.log('PAGEERROR', v, er.message));
    await page.goto('file://' + __dirname + '/kapsa_' + v + '.html');
    await page.waitForFunction(() => window.hazir, null, { timeout: 30000 });
    const r = await page.evaluate((a) => {
      const BX = [1.0, 1.5, 2.0, 2.5, 3.0, 3.4], BY = [0.15, 0.45, 0.9, 1.4, 1.9, 2.25];
      const o = [];
      for (const by of BY) {
        const s = [];
        for (const sg of [-1, 1]) for (const bx0 of BX) { const bx = sg * bx0; const h = dene(bx + sg * a[1], Math.max(0.15, by + a[1] * 0.5), a[0], bx, by, 22); s.push((h || '-').slice(0, 2).padEnd(2)); }
        o.push('y ' + by.toFixed(2) + ' | ' + s.join(' '));
      }
      return o;
    }, [vr, e]);
    console.log('==', v, 'varis', vr, 'hata', e, ' x: -1.0 -1.5 -2.0 -2.5 -3.0 -3.4 | +1.0 ... +3.4'); console.log(r.join('\n'));
    await page.close();
  }
  await b.close();
})();
