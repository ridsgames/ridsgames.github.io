const { chromium } = require('playwright');
(async () => {
  const [, , url, out] = process.argv;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 400, height: 300 } });
  p.on('pageerror', e => console.log('HATA', e.message));
  await p.goto(url);
  await p.waitForFunction(() => document.title === 'hazir', null, { timeout: 120000 });
  const d = await p.evaluate(() => { const c = PN.__son.mat.map.image; return { u: c.toDataURL('image/png'), k: JSON.stringify(window.KIT) }; });
  require('fs').writeFileSync(out, Buffer.from(d.u.split(',')[1], 'base64'));
  console.log(d.k);
  await b.close();
})();
