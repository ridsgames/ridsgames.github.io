(function () {
  const me = document.currentScript, page = me && me.dataset.page, name = (me && me.dataset.name) || page;
  if (!page) return;
  if (!/(^|\.)ridsgames\.com$/.test(location.hostname)) {
    const bos = function () {}; bos.rk = true;
    const g = window.goatcounter && typeof window.goatcounter === 'object' ? window.goatcounter : {};
    g.no_onload = true; g.no_events = true;
    try { Object.defineProperty(g, 'count', { get: function () { return bos; }, set: function () {}, configurable: false }); } catch (e) { g.count = bos; }
    window.goatcounter = g;
    return;
  }
  const DILIM = [1, 2, 3, 5, 7, 10, 15, 20, 30, 45, 60, 90], BOS = 60000, EN_AZ = 3;
  const queue = [];
  let camp = '';
  try {
    const q = new URLSearchParams(location.search), c = (q.get('utm_campaign') || q.get('campaign') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
    if (c) sessionStorage.setItem('rids_kampanya', c);
    camp = sessionStorage.getItem('rids_kampanya') || '';
  } catch (e) {}
  const KAMP = /^(?:site\/(giris)|[a-z0-9-]+\/(basladi|bitti|sure\/\d+|ek\/\d+))$/;
  function wrap() {
    const gc = window.goatcounter;
    if (!camp || !gc || typeof gc.count !== 'function' || gc.count.rk) return !!(gc && gc.count && gc.count.rk);
    const orig = gc.count;
    const w = function (v) {
      const r = orig.apply(this, arguments);
      try {
        const m = v && v.event ? String(v.path || '').replace(/^\/+/, '').match(KAMP) : null;
        if (m) { const k = m[1] || m[2]; orig.call(this, { path: `kampanya/${camp}/${k}`, title: `Kampanya ${camp}: ${k}`, event: true }); }
      } catch (e) {}
      return r;
    };
    w.rk = true; gc.count = w; return true;
  }
  if (camp && !wrap()) { let n = 0; const t = setInterval(() => { if (wrap() || ++n > 60) clearInterval(t); }, 250); }
  function send(path, title) {
    queue.push({ path, title, event: true });
    drain();
  }
  let tries = 0, waiting = false;
  function drain() {
    const gc = window.goatcounter;
    if (gc && typeof gc.count === 'function') {
      wrap();
      while (queue.length) { try { gc.count(queue.shift()); } catch (e) {} }
      return;
    }
    if (waiting || tries > 40) return;
    waiting = true; tries++;
    setTimeout(() => { waiting = false; drain(); }, 500);
  }

  try {
    if (!sessionStorage.getItem('rids_giris')) {
      sessionStorage.setItem('rids_giris', '1'); send('site/giris', 'Site: yeni ziyaret');
      const dl = String(navigator.language || '').toLowerCase().replace(/[^a-z-]/g, '').slice(0, 12);
      if (dl) send('site/dil/' + dl, 'Dil: ' + dl);
      const now = Date.now();
      let z = null; try { z = JSON.parse(localStorage.getItem('rids_ziyaret')); } catch (e) {}
      if (!z || typeof z !== 'object') z = {};
      if (!(z.ilk > 0)) z.ilk = now;
      if (!(z.son > 0) || now - z.son > 1800000) z.n = (z.n || 0) + 1;
      z.son = now;
      localStorage.setItem('rids_ziyaret', JSON.stringify(z));
      if (z.n > 1) send('site/donus/' + Math.min(z.n, 999), 'Dönüş: ' + z.n + '. geliş, ilk ' + Math.floor((now - z.ilk) / 86400000) + ' gün önce');
    }
  } catch (e) {}
  try {
    const cq = new URLSearchParams(location.search).get('cihaz');
    if (cq != null) { const ad = cq.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24); if (ad && ad !== 'sil') localStorage.setItem('rids_cihaz', ad); else localStorage.removeItem('rids_cihaz'); }
    const ad = localStorage.getItem('rids_cihaz');
    if (ad && sessionStorage.getItem('rids_cihaz_g') !== ad) { sessionStorage.setItem('rids_cihaz_g', ad); send('site/cihaz/' + ad, 'Cihaz: ' + ad); }
  } catch (e) {}

  let active = 0, last = performance.now(), input = last, sentOnce = false;
  const mark = () => { input = performance.now(); };
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, mark, { capture: true, passive: true });
  setInterval(() => {
    const now = performance.now(), dt = Math.min(2000, now - last); last = now;
    if (document.visibilityState === 'visible' && now - input < BOS) active += dt;
  }, 1000);
  const dilim = (sn) => { const dk = sn / 60; for (const d of DILIM) if (dk <= d) return d; return 120; };
  function flush() {
    const sn = active / 1000;
    if (sn < EN_AZ) return;
    active = 0;
    const d = dilim(sn), kisa = d === 120 ? '90 dk üstü' : d + ' dk’ya kadar';
    send(`${page}/${sentOnce ? 'ek' : 'sure'}/${d}`, `${name}: ${sentOnce ? 'ek süre' : 'kalma süresi'} ${kisa}`);
    sentOnce = true;
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); else { last = performance.now(); mark(); } });
  addEventListener('pagehide', flush);

  document.addEventListener('click', (e) => {
    const a = e.target && e.target.closest && e.target.closest('a[href*="play.google.com"]');
    if (a) send(`${page}/play`, `${name}: Google Play'e gitti`);
  }, true);

  let sonAg = null;
  const kisaAdres = (u) => { try { const x = new URL(u, location.href); return (x.origin === location.origin ? '' : x.host) + x.pathname; } catch (e) { return ''; } };
  if (typeof window.fetch === 'function') {
    const asil = window.fetch;
    window.fetch = function (u) {
      return asil.apply(window, arguments).catch((e) => { sonAg = { u: kisaAdres(u && u.url ? u.url : u), t: Date.now() }; throw e; });
    };
  }
  addEventListener('error', (e) => { const el = e.target; if (el && el !== window && el.tagName) { const u = el.currentSrc || el.src || el.href; if (u) sonAg = { u: kisaAdres(u), t: Date.now() }; } }, true);
  const AG = /load failed|failed to fetch|networkerror|network ?error|abort|timed? ?out/i;
  let errs = 0;
  const yer = (st) => { const x = String(st || '').match(/(https?:\/\/[^\s()@]+?):(\d+):\d+/); return x ? kisaAdres(x[1]) + ':' + x[2] : ''; };
  function onErr(msg, w) {
    let m = String(msg || '').replace(/\s+/g, ' ').trim();
    if (m && sonAg && sonAg.u && Date.now() - sonAg.t < 30000 && AG.test(m)) m = m.slice(0, 60) + ' @ ' + sonAg.u;
    else if (m && w) m = m.slice(0, 70) + ' [' + w + ']';
    m = m.slice(0, 120);
    if (!m || /^Script error\.?$/i.test(m) || errs >= 3) return;
    errs++; send(`${page}/hata`, `${name}: ${m}`);
  }
  addEventListener('error', (e) => { if (e instanceof ErrorEvent) onErr(e.message, e.filename ? kisaAdres(e.filename) + ':' + e.lineno : yer(e.error && e.error.stack)); });
  addEventListener('unhandledrejection', (e) => {
    const r = e.reason, msg = r && (r.message || r);
    let tip = r && typeof r === 'object' ? (r.name || (r.constructor && r.constructor.name) || '') : typeof r;
    if (r && r.constructor && r.constructor.name && r.constructor.name !== tip) tip = r.constructor.name + '/' + tip;
    const w = (r && yer(r.stack)) || ((r && r.stack ? 'yığın' : 'yığın yok') + ' ' + Math.round(performance.now() / 1000) + 'sn');
    onErr((tip && !String(msg).startsWith(tip) ? tip + ': ' : '') + msg, w);
  });
})();
