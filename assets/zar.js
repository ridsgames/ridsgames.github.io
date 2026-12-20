(function () {
  var c = window.crypto || window.msCrypto, ok = !!(c && c.getRandomValues), buf = new Uint8Array(512), pos = buf.length;
  function bayt() { if (pos >= buf.length) { c.getRandomValues(buf); pos = 0; } return buf[pos++]; }
  function at() {
    if (ok) { try { for (;;) { var b = bayt(); if (b < 252) return 1 + (b % 6); } } catch (e) { ok = false; } }
    return 1 + Math.floor(Math.random() * 6);
  }
  function lnG(x) {
    var g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, t = x + 5.5, s = 1.000000000190015; t -= (x + 0.5) * Math.log(t);
    for (var j = 0; j < 6; j++) s += g[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function q(a, x) {
    if (x <= 0) return 1;
    var gl = lnG(a), n, s, d, h, an, b, cc, del;
    if (x < a + 1) { s = 1 / a; d = s; for (n = 1; n < 500; n++) { d *= x / (a + n); s += d; if (Math.abs(d) < Math.abs(s) * 1e-12) break; } return 1 - s * Math.exp(-x + a * Math.log(x) - gl); }
    b = x + 1 - a; cc = 1e300; d = 1 / b; h = d;
    for (n = 1; n < 500; n++) { an = -n * (n - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; cc = b + an / cc; if (Math.abs(cc) < 1e-300) cc = 1e-300; d = 1 / d; del = d * cc; h *= del; if (Math.abs(del - 1) < 1e-12) break; }
    return Math.exp(-x + a * Math.log(x) - gl) * h;
  }
  function ozet(say, n, ciftSay, ciftN) {
    var e = n / 6, chi = 0;
    for (var i = 0; i < 6; i++) chi += (say[i] - e) * (say[i] - e) / e;
    return { n: n, say: say, chi: chi, p: q(2.5, chi / 2), cift: ciftN ? ciftSay / ciftN : 0 };
  }
  function test(n, bitti, ilerle) {
    var say = [0, 0, 0, 0, 0, 0], yap = 0, cs = 0, cn = 0;
    function parca() {
      var son = Math.min(n, yap + 50000);
      for (; yap < son; yap += 2) { var a = at(), b = at(); say[a - 1]++; say[b - 1]++; cn++; if (a === b) cs++; }
      if (ilerle) ilerle(yap / n);
      if (yap < n) setTimeout(parca, 0); else bitti(ozet(say, yap, cs, cn));
    }
    parca();
  }
  var fmt = function (x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var yuz = function (x, k) { return (x * 100).toFixed(k).replace('.', ','); };
  function kur(el) {
    if (!document.getElementById('rgZarCss')) {
      var st = document.createElement('style'); st.id = 'rgZarCss';
      st.textContent = '.rgZar{margin:8px 0 14px;padding:14px;border:1px solid #2B4A88;border-radius:12px;background:#0E2148}.rgZar button{font:800 15px/1 "Nunito",system-ui,sans-serif;color:#1d1300;background:#EBBE5E;border:0;border-radius:10px;padding:11px 16px;cursor:pointer}.rgZar button:disabled{opacity:.6;cursor:default}.rgZar table{width:100%;border-collapse:collapse;margin:12px 0 8px;font-size:15px}.rgZar th,.rgZar td{padding:5px 6px;border-bottom:1px solid #22396a;text-align:right}.rgZar th:first-child,.rgZar td:first-child{text-align:left}.rgZar .rgZarB{height:8px;border-radius:4px;background:#EBBE5E;display:inline-block;vertical-align:middle}.rgZar .rgZarS{margin:6px 0 0;font-weight:700}';
      document.head.appendChild(st);
    }
    var N = +(el.getAttribute('data-n') || 600000), cift = el.hasAttribute('data-cift');
    el.innerHTML = '<button type="button">Kendi cihazında test et (' + fmt(N) + ' zar)</button><div class="rgZarO" aria-live="polite"></div>';
    var btn = el.querySelector('button'), out = el.querySelector('.rgZarO');
    btn.addEventListener('click', function () {
      btn.disabled = true; out.innerHTML = '<p class="rgZarS">Zarlar atılıyor… %0</p>';
      test(N, function (r) {
        var h = '<table><thead><tr><th>Yüz</th><th>Adet</th><th>Oran</th><th></th></tr></thead><tbody>';
        for (var i = 0; i < 6; i++) { var o = r.say[i] / r.n; h += '<tr><td>' + (i + 1) + '</td><td>' + fmt(r.say[i]) + '</td><td>%' + yuz(o, 3) + '</td><td style="width:34%"><span class="rgZarB" style="width:' + Math.round(o * 6 * 90) + '%"></span></td></tr>'; }
        h += '</tbody></table><p>Beklenen oran her yüz için %16,667. Ki-kare = ' + r.chi.toFixed(2).replace('.', ',') + ', p = ' + r.p.toFixed(3).replace('.', ',') + '.';
        if (cift) h += ' Çift gelme oranı %' + yuz(r.cift, 2) + ' (beklenen %16,67).';
        h += '</p><p class="rgZarS">' + (r.p >= 0.01 ? 'Sonuç adil bir zarla uyumlu.' : 'Bu turda beklenenden büyük bir sapma çıktı. Adil zarda da yüzde 1 ihtimalle olur; testi tekrar çalıştır.') + '</p>';
        if (!ok) h += '<p>Bu tarayıcı güçlü üreteci desteklemiyor, yedek üreteç kullanıldı.</p>';
        out.innerHTML = h; btn.disabled = false;
      }, function (f) { var s = out.querySelector('.rgZarS'); if (s) s.textContent = 'Zarlar atılıyor… %' + Math.round(f * 100); });
    });
  }
  function bul() { var el = document.getElementById('rgZarTest'); if (el && !el.getAttribute('data-kur')) { el.setAttribute('data-kur', '1'); kur(el); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bul); else bul();
  window.RidsZar = { at: at, guclu: function () { return ok; }, test: test };
})();
