const { chromium } = require('playwright');
(async () => {
  const [, , url, out, w, h] = process.argv;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: +(w || 1600), height: +(h || 900) } });
  p.on('pageerror', e => console.log('HATA', e.message));
  p.on('console', m => { if (m.type() === 'error') console.log('KONSOL', m.text()); });
  await p.goto(url);
  await p.waitForFunction(() => document.title === 'hazir', null, { timeout: 120000 });
  await p.screenshot({ path: out });
  await b.close();
})();
