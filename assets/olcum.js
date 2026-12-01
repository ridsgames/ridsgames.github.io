// Ortak ölçüm (GoatCounter olayları): etkin süre, yeni site ziyareti ve hata kaydı. Çerez ya da kalıcı kimlik kullanmaz.
// Kullanım: <script src="../assets/olcum.js" data-page="kizma-birader" data-name="Kızma Birader"></script>
//  - Süre: sayfa ekrandayken ve son 60 sn içinde dokunma/tuş varken işler. Sayfa gizlenince tek olay gider:
//    ilk kez "<sayfa>/sure/<dk>", sayfaya dönülüp yeniden çıkılırsa eklenen süre "<sayfa>/ek/<dk>".
//    <dk> dilimin üst sınırıdır (DILIM); 90 dakikadan uzunsa 120. Panel, dilim ortalarıyla toplam süreyi hesaplar.
//  - Ziyaret: sekmede açılan ilk sayfa "site/giris" sayar (sekme kapanınca sıfırlanır).
//  - Hata: yakalanmayan hatalar "<sayfa>/hata" olarak, ileti başlıkta; sayfa başına en fazla 3. Ağ hatasına başarısız isteğin adresi eklenir.
//  - Kampanya: adres utm_campaign/campaign taşıyorsa etiket sekmede saklanır (rids_kampanya, sekme kapanınca silinir).
//    O sekmedeki giriş, oyun başlatma/bitirme ve süre olayları ayrıca "kampanya/<etiket>/<olay>" olarak da sayılır.
(function () {
  const me = document.currentScript, page = me && me.dataset.page, name = (me && me.dataset.name) || page;
  if (!page) return;
  const DILIM = [1, 2, 3, 5, 7, 10, 15, 20, 30, 45, 60, 90], BOS = 60000, EN_AZ = 3;
  const queue = [];
  // kampanya etiketi: yalnız küçük harf, rakam, - ve _ (en fazla 40)
  let camp = '';
  try {
    const q = new URLSearchParams(location.search), c = (q.get('utm_campaign') || q.get('campaign') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
    if (c) sessionStorage.setItem('rids_kampanya', c);
    camp = sessionStorage.getItem('rids_kampanya') || '';
  } catch (e) {}
  // oyunlar sayacı doğrudan çağırır: sayaç sarılarak kampanyalı sekmedeki olaylar bir kez daha kampanya adıyla gönderilir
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
  // sayaç betiği geç yüklenebilir: hazır olana kadar bekletilir (en fazla 20 sn)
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

  // yeni site ziyareti
  try {
    if (!sessionStorage.getItem('rids_giris')) { sessionStorage.setItem('rids_giris', '1'); send('site/giris', 'Site: yeni ziyaret'); }
  } catch (e) {}

  // etkin süre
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

  // Google Play bağlantısına basma (ör. ana sayfadaki Misket Klasik düğmesi): "<sayfa>/play"
  document.addEventListener('click', (e) => {
    const a = e.target && e.target.closest && e.target.closest('a[href*="play.google.com"]');
    if (a) send(`${page}/play`, `${name}: Google Play'e gitti`);
  }, true);

  // hatalar
  // ağ hatası iletisi ("Load failed", "Failed to fetch") kaynağı söylemez: son başarısız isteğin adresi eklenir
  // (aynı sitedeyse yalnız yol, başka sitedeyse alan adı + yol; sorgu dizesi hiç eklenmez)
  let sonAg = null;
  const kisaAdres = (u) => { try { const x = new URL(u, location.href); return (x.origin === location.origin ? '' : x.host) + x.pathname; } catch (e) { return ''; } };
  if (typeof window.fetch === 'function') {
    const asil = window.fetch;
    window.fetch = function (u) {
      return asil.apply(window, arguments).catch((e) => { sonAg = { u: kisaAdres(u && u.url ? u.url : u), t: Date.now() }; throw e; });
    };
  }
  // yüklenemeyen dosya (resim, betik, stil, ses): aynı şekilde son başarısız adres sayılır
  addEventListener('error', (e) => { const el = e.target; if (el && el !== window && el.tagName) { const u = el.currentSrc || el.src || el.href; if (u) sonAg = { u: kisaAdres(u), t: Date.now() }; } }, true);
  const AG = /load failed|failed to fetch|networkerror|network ?error|abort|timed? ?out/i;
  let errs = 0;
  // hatanın çıktığı dosya ve satır (yığının ilk adresi); sorgu dizesi eklenmez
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
  // yakalanmayan söz reddi: hata türü (TypeError, DOMException/NetworkError...) ve sayfa açıldıktan sonraki saniye de eklenir
  addEventListener('unhandledrejection', (e) => {
    const r = e.reason, msg = r && (r.message || r);
    let tip = r && typeof r === 'object' ? (r.name || (r.constructor && r.constructor.name) || '') : typeof r;
    if (r && r.constructor && r.constructor.name && r.constructor.name !== tip) tip = r.constructor.name + '/' + tip;
    const w = (r && yer(r.stack)) || ((r && r.stack ? 'yığın' : 'yığın yok') + ' ' + Math.round(performance.now() / 1000) + 'sn');
    onErr((tip && !String(msg).startsWith(tip) ? tip + ': ' : '') + msg, w);
  });
})();
