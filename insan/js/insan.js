(function (kok) {
  'use strict';
  var T = kok.THREE;
  var INSAN = kok.INSAN = kok.INSAN || {};
  var D = Math.PI / 180;

  function kel(a, lo, hi) { return a < lo ? lo : (a > hi ? hi : a); }
  function yumusak(u) { u = kel(u, 0, 1); return u * u * (3 - 2 * u); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function tablo(t, x) {
    if (x <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) {
      if (x <= t[i][0]) { var a = t[i - 1], b = t[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); }
    }
    return t[t.length - 1][1];
  }
  function aciNorm(a) { while (a > 180) a -= 360; while (a <= -180) a += 360; return a; }

  var V = function (x, y, z) { return new T.Vector3(x, y, z); };
  var EX = V(1, 0, 0), EY = V(0, 1, 0), EZ = V(0, 0, 1);
  var _v1 = V(), _v2 = V(), _q1 = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion(), _qb = new T.Quaternion(), _ka = V(), _kb = V();

  function qEksen(ax, derece, out) { return (out || new T.Quaternion()).setFromAxisAngle(ax, derece * D); }
  function qUs(x, y, z, out) {
    var a = Math.sqrt(x * x + y * y + z * z);
    out = out || new T.Quaternion();
    if (a < 1e-12) return out.set(0, 0, 0, 1);
    var s = Math.sin(a / 2) / a;
    return out.set(x * s, y * s, z * s, Math.cos(a / 2));
  }
  function qLog(q, out) {
    var x = q.x, y = q.y, z = q.z, w = q.w;
    if (w < 0) { x = -x; y = -y; z = -z; w = -w; }
    var s = Math.sqrt(x * x + y * y + z * z);
    out = out || V();
    if (s < 1e-12) return out.set(0, 0, 0);
    var a = 2 * Math.atan2(s, w);
    return out.set(x * a / s, y * a / s, z * a / s);
  }
  function burguAci(q, e) {
    var p = q.x * e.x + q.y * e.y + q.z * e.z, w = q.w;
    if (w < 0) { p = -p; w = -w; }
    return 2 * Math.atan2(p, w) / D;
  }
  function burguAyir(q, e, salinim) {
    var a = burguAci(q, e);
    qEksen(e, -a, _q3);
    if (salinim) salinim.copy(q).multiply(_q3);
    return a;
  }
  function qFark(a, b) {
    var d = Math.abs(a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w);
    return 2 * Math.acos(Math.min(1, d)) / D;
  }

  function salinimSinir(sekil, a, b) {
    var th = Math.sqrt(a * a + b * b);
    if (th < 1e-9) return [a, b];
    if (sekil.tablo) {
      var ph = Math.atan2(a, b) / D, m = tablo(sekil.tablo, ph);
      if (th <= m) return [a, b];
      return [a * m / th, b * m / th];
    }
    var A = a >= 0 ? sekil.aArti : sekil.aEksi, B = b >= 0 ? sekil.bArti : sekil.bEksi;
    var k = (A > 0 ? (a / A) * (a / A) : (Math.abs(a) > 1e-9 ? 1e9 : 0)) + (B > 0 ? (b / B) * (b / B) : (Math.abs(b) > 1e-9 ? 1e9 : 0));
    if (k <= 1) return [a, b];
    if (A <= 0 && B <= 0) return [0, 0];
    if (A <= 0) return [0, kel(b, -sekil.bEksi, sekil.bArti)];
    if (B <= 0) return [kel(a, -sekil.aEksi, sekil.aArti), 0];
    var f = 1 / Math.sqrt(k);
    return [a * f, b * f];
  }
  function salinimIcinde(sekil, a, b) {
    var r = salinimSinir(sekil, a, b);
    return Math.abs(r[0] - a) < 1e-7 && Math.abs(r[1] - b) < 1e-7;
  }

  function dof(ad, etiket, min, max, eksi, arti, varsayilan) {
    return { ad: ad, etiket: etiket, min: min, max: max, eksi: eksi, arti: arti, v: varsayilan || 0 };
  }

  function tanimlar(veri) {
    var E = {}, sira = [];
    function ekle(e) { E[e.ad] = e; sira.push(e.ad); return e; }

    function omurga(ad, etiket, f, ex, lat, rot, grup) {
      var sekil = { aArti: f, aEksi: ex, bArti: lat, bEksi: lat };
      return ekle({
        ad: ad, kemik: ad, etiket: etiket, grup: grup, tip: 'omurga',
        dof: [dof('one', 'Öne-arkaya eğilme', -ex, f, 'Arkaya', 'Öne'), dof('yana', 'Yana eğilme', -lat, lat, 'Sağa', 'Sola'), dof('don', 'Dönme', -rot, rot, 'Sağa', 'Sola')],
        sekil: sekil, burgu: [-rot, rot],
        yap: function (d, out) {
          qUs(d.one * D, 0, -d.yana * D, out);
          return out.multiply(qEksen(EY, d.don, _q1));
        },
        coz: function (q, d) {
          d.don = burguAyir(q, EY, _q2);
          qLog(_q2, _v1);
          d.one = _v1.x / D; d.yana = -_v1.z / D;
          return d;
        },
        gecerli: function (d) { return omurgaK(d) <= 1 + 1e-6; },
        projeksiyon: function (d) {
          d.one = kel(d.one, -ex, f); d.yana = kel(d.yana, -lat, lat); d.don = kel(d.don, -rot, rot);
          var k = omurgaK(d);
          if (k > 1) { var c = Math.pow(k, -1 / 3); d.one *= c; d.yana *= c; d.don *= c; }
        }
      });
      function omurgaK(d) {
        var A = d.one >= 0 ? f : ex, sw = Math.sqrt((d.one / A) * (d.one / A) + (d.yana / lat) * (d.yana / lat)), t = Math.abs(d.don / rot);
        return Math.pow(sw, 3) + Math.pow(t, 3);
      }
    }

    omurga('bel', 'Bel (lomber)', 50, 20, 20, 5, 'Gövde');
    omurga('sirt', 'Sırt (alt torakal)', 20, 10, 12, 15, 'Gövde');
    omurga('gogus', 'Göğüs (üst torakal)', 10, 5, 5, 15, 'Gövde');
    omurga('boyun', 'Boyun (C2-C7)', 35, 45, 35, 40, 'Baş');
    omurga('bas', 'Baş (C0-C1-C2)', 15, 20, 8, 40, 'Baş');

    ekle({
      ad: 'cene', kemik: 'cene', etiket: 'Çene (TME)', grup: 'Baş', tip: 'cene',
      dof: [dof('ac', 'Ağız açma', 0, 26, 'Kapalı', 'Açık'), dof('yana', 'Yana kaydırma', -6, 6, 'Sağa', 'Sola')],
      yap: function (d, out) { qEksen(EX, d.ac, out); return out.multiply(qEksen(EY, d.yana, _q1)); },
      coz: function (q, d) { var e = new T.Euler().setFromQuaternion(q, 'XYZ'); d.ac = e.x / D; d.yana = e.y / D; return d; },
      gecerli: function (d) { return d.ac >= -1e-7 && d.ac <= 26 + 1e-7 && Math.abs(d.yana) <= 6 + 1e-7; },
      projeksiyon: function (d) { d.ac = kel(d.ac, 0, 26); d.yana = kel(d.yana, -6, 6); }
    });

    ['Sol', 'Sag'].forEach(function (y) {
      var sekil = { aArti: 25, aEksi: 30, bArti: 35, bEksi: 35 };
      ekle({
        ad: 'goz' + y, kemik: 'goz' + y, etiket: (y === 'Sol' ? 'Sol' : 'Sağ') + ' göz', grup: 'Baş', tip: 'goz',
        dof: [dof('dikey', 'Yukarı-aşağı bakış', -30, 25, 'Aşağı', 'Yukarı'), dof('yatay', 'Sağa-sola bakış', -35, 35, 'Sağa', 'Sola')],
        yap: function (d, out) { return qUs(-d.dikey * D, d.yatay * D, 0, out); },
        coz: function (q, d) { qLog(q, _v1); d.dikey = -_v1.x / D; d.yatay = _v1.y / D; return d; },
        gecerli: function (d) { return salinimIcinde(sekil, d.dikey, d.yatay); },
        projeksiyon: function (d) { var r = salinimSinir(sekil, d.dikey, d.yatay); d.dikey = r[0]; d.yatay = r[1]; }
      });
    });

    var OMUZ_TABLO = [[-180, 15], [-150, 30], [-120, 50], [-90, 60], [-60, 85], [-45, 110], [-30, 140], [-15, 170], [0, 180], [90, 180], [120, 165], [135, 130], [150, 100], [165, 60], [180, 15]];
    var OMUZ_BURGU = [[0, -65, 75], [60, -80, 72], [90, -90, 70], [110, -90, 65]];
    var BURGU_ALT = OMUZ_BURGU.map(function (r) { return [r[0], r[1]]; }), BURGU_UST = OMUZ_BURGU.map(function (r) { return [r[0], r[2]]; });
    var KALCA_TABLO = [[-180, 10], [-150, 25], [-120, 28], [-90, 30], [-60, 32], [-30, 40], [0, 45], [30, 65], [60, 95], [90, 120], [120, 100], [135, 70], [150, 30], [165, 15], [180, 10]];

    ['Sol', 'Sag'].forEach(function (y) {
      var s = y === 'Sol' ? 1 : -1, Y = y === 'Sol' ? 'Sol' : 'Sağ';
      var kSekil = { aArti: 40, aEksi: 10, bArti: 25, bEksi: 25 };
      ekle({
        ad: 'koprucuk' + y, kemik: 'koprucuk' + y, etiket: Y + ' omuz kuşağı (köprücük-kürek)', grup: Y + ' kol', tip: 'kusak',
        dof: [dof('kaldir', 'Omuz kaldırma-indirme', -10, 40, 'İndir', 'Kaldır'), dof('one', 'Omuz öne-arkaya', -25, 25, 'Arkaya', 'Öne')],
        sekil: kSekil,
        yap: function (d, out) { return qUs(0, -s * d.one * D, s * d.kaldir * D, out); },
        coz: function (q, d, onceki, I) {
          qLog(q, _v1); d.one = -s * _v1.y / D; d.kaldir = s * _v1.z / D;
          if (I && I.ritimAcik) {
            var g = I.kusakToplam(y);
            if (onceki && Math.abs(g.one - d.one) < 1e-4 && Math.abs(g.kaldir - d.kaldir) < 1e-4) { d.one = onceki.one; d.kaldir = onceki.kaldir; return d; }
            var r = I.ritimHesap(y); d.one -= r.one; d.kaldir -= r.kaldir;
          }
          return d;
        },
        gecerli: function (d) { return salinimIcinde(kSekil, d.kaldir, d.one); },
        projeksiyon: function (d) { var r = salinimSinir(kSekil, d.kaldir, d.one); d.kaldir = r[0]; d.one = r[1]; }
      });

      var oSekil = { tablo: OMUZ_TABLO };
      function omuzBurgu(th) {
        var lo = tablo(BURGU_ALT, Math.min(th, 110));
        var hi = tablo(BURGU_UST, Math.min(th, 110));
        if (th > 110) {
          var u = yumusak((th - 110) / 70);
          lo = lerp(lo, 0, u); hi = lerp(hi, 60, u);
        }
        return [lo, hi];
      }
      function omuzKayma(one, yana) {
        var th = Math.sqrt(one * one + yana * yana);
        if (th <= 110) return 0;
        return yumusak((th - 110) / 70) * (2 * Math.atan2(one, yana) / D - 180);
      }
      function salinimGecerli(one, yana) { return salinimIcinde(oSekil, one, yana); }
      ekle({
        ad: 'kol' + y, kemik: 'kol' + y, etiket: Y + ' omuz (glenohumeral, gövdeye göre)', grup: Y + ' kol', tip: 'omuz',
        dof: [dof('one', 'Öne-arkaya kaldırma (fleksiyon/ekstansiyon)', -60, 180, 'Arkaya', 'Öne'), dof('yana', 'Yana açma-kapama (abdüksiyon/addüksiyon)', -30, 180, 'İçe', 'Yana'), dof('don', 'Kolu kendi ekseninde döndürme', -90, 75, 'Dışa', 'İçe')],
        sekil: oSekil, burguSinir: omuzBurgu, salinimGecerli: salinimGecerli, kayma: omuzKayma,
        yap: function (d, out) {
          qUs(-d.one * D, 0, s * d.yana * D, out);
          return out.multiply(qEksen(EY, -s * (d.don + omuzKayma(d.one, d.yana)), _q1));
        },
        coz: function (q, d, onceki) {
          var e = this, onc = onceki && isFinite(onceki.one) && isFinite(onceki.yana) && isFinite(onceki.don) ? onceki : null;
          function burguBul(x) {
            qUs(-x.one * D, 0, s * x.yana * D, _q3).invert().multiply(q);
            var tw = -s * burguAci(_q3, EY) - omuzKayma(x.one, x.yana);
            var th = Math.sqrt(x.one * x.one + x.yana * x.yana), ph = Math.atan2(x.one, x.yana) / D;
            var w = omuzBurgu(th, ph), c = onc ? onc.don : (w[0] + w[1]) / 2;
            while (tw < c - 180) tw += 360;
            while (tw > c + 180) tw -= 360;
            x.don = tw;
            return x;
          }
          burguAyir(q, EY, _q2);
          qLog(_q2, _v1);
          var A = { one: -_v1.x / D, yana: s * _v1.z / D }, aday = [burguBul(A)];
          var thA = Math.sqrt(A.one * A.one + A.yana * A.yana);
          if (thA > 120) { var k = -(360 - thA) / thA; aday.push(burguBul({ one: A.one * k, yana: A.yana * k })); }
          if (onc) aday.push(sayisalCoz(e, q, { one: onc.one, yana: onc.yana, don: onc.don }));
          var en = null, enP = Infinity, qq = new T.Quaternion();
          aday.forEach(function (x) {
            var y2 = { one: x.one, yana: x.yana, don: x.don };
            e.projeksiyon(y2);
            e.yap(y2, qq);
            var p = qFark(qq, q) * 1000;
            if (onc) p += (Math.abs(y2.one - onc.one) + Math.abs(y2.yana - onc.yana) + Math.abs(y2.don - onc.don)) / 360;
            if (p < enP) { enP = p; en = x; }
          });
          d.one = en.one; d.yana = en.yana; d.don = en.don;
          return d;
        },
        gecerli: function (d) {
          if (!salinimGecerli(d.one, d.yana)) return false;
          var th = Math.sqrt(d.one * d.one + d.yana * d.yana), ph = Math.atan2(d.one, d.yana) / D, w = omuzBurgu(th, ph);
          return d.don >= w[0] - 1e-6 && d.don <= w[1] + 1e-6;
        },
        projeksiyon: function (d) {
          var r = salinimSinir(oSekil, d.one, d.yana); d.one = r[0]; d.yana = r[1];
          var th = Math.sqrt(d.one * d.one + d.yana * d.yana), ph = Math.atan2(d.one, d.yana) / D, w = omuzBurgu(th, ph);
          d.don = kel(d.don, w[0], w[1]);
        }
      });

      var TASIMA = 8, dEksen = V(Math.cos(TASIMA / 2 * D), s * Math.sin(TASIMA / 2 * D), 0).normalize();
      ekle({
        ad: 'on' + y, kemik: 'on' + y, etiket: Y + ' dirsek (humeroulnar)', grup: Y + ' kol', tip: 'dirsek',
        dof: [dof('buk', 'Bükme (fleksiyon)', 0, 145, 'Düz', 'Bük')],
        yap: function (d, out) { qEksen(dEksen, -d.buk, out); return out.multiply(qEksen(EZ, s * TASIMA, _q1)); },
        coz: function (q, d) { _q2.copy(q).multiply(qEksen(EZ, -s * TASIMA, _q1)); d.buk = -burguAci(_q2, dEksen); return d; },
        gecerli: function (d) { return d.buk >= -1e-7 && d.buk <= 145 + 1e-7; },
        projeksiyon: function (d) { d.buk = kel(d.buk, 0, 145); }
      });

      ekle({
        ad: 'onBurgu' + y, kemik: 'onBurgu' + y, etiket: Y + ' ön kol (radioulnar)', grup: Y + ' kol', tip: 'onkol',
        dof: [dof('pron', 'Avuç çevirme (pronasyon/supinasyon)', -85, 80, 'Avuç öne (supinasyon)', 'Avuç arkaya (pronasyon)')],
        yap: function (d, out) { return qEksen(EY, -s * d.pron / 2, out); },
        coz: function (q, d) { d.pron = -s * 2 * burguAci(q, EY); return d; },
        gecerli: function (d) { return d.pron >= -85 - 1e-7 && d.pron <= 80 + 1e-7; },
        projeksiyon: function (d) { d.pron = kel(d.pron, -85, 80); }
      });

      var bSekil = { aArti: 80, aEksi: 70, bArti: 20, bEksi: 30 };
      ekle({
        ad: 'el' + y, kemik: 'el' + y, etiket: Y + ' bilek (radiokarpal)', grup: Y + ' el', tip: 'bilek',
        dof: [dof('buk', 'Bükme (fleksiyon/ekstansiyon)', -70, 80, 'Geriye', 'Avuca'), dof('sap', 'Yana (radyal/ulnar sapma)', -30, 20, 'Serçe yönü', 'Başparmak yönü')],
        sekil: bSekil,
        yap: function (d, out, I) {
          var pr = I ? I.d['onBurgu' + y].pron : 0;
          qEksen(EY, -s * pr / 2, out);
          return out.multiply(qUs(-d.sap * D, 0, -s * d.buk * D, _q1));
        },
        coz: function (q, d, onceki, I) {
          var pr = I ? I.d['onBurgu' + y].pron : 0;
          _q2.copy(qEksen(EY, s * pr / 2, _q1)).multiply(q);
          qLog(_q2, _v1); d.sap = -_v1.x / D; d.buk = -s * _v1.z / D;
          return d;
        },
        gecerli: function (d) { return salinimIcinde(bSekil, d.buk, d.sap); },
        projeksiyon: function (d) { var r = salinimSinir(bSekil, d.buk, d.sap); d.buk = r[0]; d.sap = r[1]; }
      });

      var PARM = [['isaret', 'işaret parmağı', -1, 20, 5, 90, 3], ['orta', 'orta parmak', -1, 12, 12, 90, 0], ['yuzuk', 'yüzük parmağı', 1, 15, 5, 95, -4], ['serce', 'serçe parmak', 1, 25, 5, 95, -8]];
      function komsuAralik(I, i, buk) {
        var lo = -1e9, hi = 1e9;
        if (i > 0) {
          var r = PARM[i - 1], dr = I.d[r[0] + '1' + y];
          hi = -r[2] * dr.yana + Math.min(20, 2 + 0.4 * Math.abs(dr.buk - buk));
        }
        if (i < PARM.length - 1) {
          var u = PARM[i + 1], du = I.d[u[0] + '1' + y];
          lo = -u[2] * du.yana - Math.min(20, 2 + 0.4 * Math.abs(du.buk - buk));
        }
        return [lo, hi];
      }
      PARM.forEach(function (p, sira) {
        var ad = p[0], et = p[1], sa = p[2], abd = p[3], add = p[4], fmax = p[5], egim = p[6];
        var fEksen = V(Math.sin(-s * egim * D), 0, Math.cos(-s * egim * D)).normalize();
        function abdSinir(buk) { var k = 1 - 0.8 * kel(buk / 90, 0, 1); return [-add * k, abd * k]; }
        ekle({
          ad: ad + '1' + y, kemik: ad + '1' + y, etiket: Y + ' ' + et + ' kök eklemi (MKF)', grup: Y + ' el', tip: 'mkf',
          dof: [dof('buk', 'Bükme', -20, fmax, 'Geriye', 'Avuca'), dof('yana', ad === 'orta' ? 'Yana (başparmak/serçe yönü)' : 'Açma-kapama', -add, abd, ad === 'orta' ? 'Serçe yönü' : 'Kapat', ad === 'orta' ? 'Başparmak yönü' : 'Aç')],
          yap: function (d, out) {
            qEksen(EX, sa * d.yana, out);
            return out.multiply(qEksen(fEksen, -s * d.buk, _q1));
          },
          coz: function (q, d) {
            var e = new T.Euler().setFromQuaternion(q, 'XZY');
            d.yana = sa * e.x / D; d.buk = -s * e.z / D;
            return sayisalCoz(this, q, d);
          },
          gecerli: function (d, I) {
            var w = abdSinir(Math.max(0, d.buk));
            if (!(d.buk >= -20 - 1e-7 && d.buk <= fmax + 1e-7 && d.yana >= w[0] - 1e-7 && d.yana <= w[1] + 1e-7)) return false;
            if (!I) return true;
            var k = komsuAralik(I, sira, d.buk);
            var t = -sa * d.yana;
            return t >= k[0] - 1e-6 && t <= k[1] + 1e-6;
          },
          projeksiyon: function (d, I) {
            d.buk = kel(d.buk, -20, fmax);
            var w = abdSinir(Math.max(0, d.buk));
            d.yana = kel(d.yana, w[0], w[1]);
            if (!I) return;
            var k = komsuAralik(I, sira, d.buk), lo = Math.min(-sa * w[0], -sa * w[1]), hi = Math.max(-sa * w[0], -sa * w[1]);
            var a = Math.max(lo, k[0]), b = Math.min(hi, k[1]);
            if (a <= b) d.yana = -sa * kel(-sa * d.yana, a, b);
          }
        });
        var lim = [[110, 'orta (PİF)'], [80, 'uç (DİF)']];
        [2, 3].forEach(function (n, i) {
          var m = ad === 'serce' && n === 2 ? 115 : lim[i][0];
          ekle({
            ad: ad + n + y, kemik: ad + n + y, etiket: Y + ' ' + et + ' ' + lim[i][1] + ' eklemi', grup: Y + ' el', tip: 'menteseParmak',
            dof: [dof('buk', 'Bükme', 0, m, 'Düz', 'Bük')],
            yap: function (d, out) { return qEksen(EZ, -s * d.buk, out); },
            coz: function (q, d) { d.buk = -s * burguAci(q, EZ); return d; },
            gecerli: function (d) { return d.buk >= -1e-7 && d.buk <= m + 1e-7; },
            projeksiyon: function (d) { d.buk = kel(d.buk, 0, m); }
          });
        });
      });

      var bp = basparmakEksen(veri, y, s);
      function cmcSinir(d) {
        var pa = kel(d.pal, 0, 60);
        var raMin = -15 - 20 * kel(pa / 40, 0, 1), raMax = 55 * Math.sqrt(Math.max(0, 1 - (pa / 62) * (pa / 62)));
        return { pa: pa, raMin: raMin, raMax: raMax };
      }
      function pron(d) { return kel(0.5 * d.pal + 0.6 * Math.max(0, -d.rad), 0, 45); }
      ekle({
        ad: 'basparmak1' + y, kemik: 'basparmak1' + y, etiket: Y + ' başparmak kök eklemi (KMK, eyer)', grup: Y + ' el', tip: 'cmc',
        dof: [dof('pal', 'Avuçtan uzaklaştırma (palmar abdüksiyon)', 0, 60, 'Kapat', 'Aç'), dof('rad', 'Yana açma / avuca geçirme', -35, 55, 'Avuca', 'Yana')],
        yap: function (d, out) {
          qEksen(bp.rad, d.rad, out);
          out.multiply(qEksen(bp.pal, d.pal, _q1));
          return out.multiply(qEksen(bp.d1, bp.pronIsaret * pron(d), _q1));
        },
        coz: function (q, d) { return sayisalCoz(this, q, d); },
        gecerli: function (d) { var c = cmcSinir(d); return d.pal >= -1e-7 && d.pal <= 60 + 1e-7 && d.rad >= c.raMin - 1e-7 && d.rad <= c.raMax + 1e-7; },
        projeksiyon: function (d) { var c = cmcSinir(d); d.pal = c.pa; c = cmcSinir(d); d.rad = kel(d.rad, c.raMin, c.raMax); }
      });
      [[2, 'kök-orta (MKF)', -10, 55, bp.f2], [3, 'uç (İF)', -10, 80, bp.f3]].forEach(function (r) {
        var n = r[0], mn = r[2], mx = r[3], ax = r[4];
        ekle({
          ad: 'basparmak' + n + y, kemik: 'basparmak' + n + y, etiket: Y + ' başparmak ' + r[1] + ' eklemi', grup: Y + ' el', tip: 'menteseParmak',
          dof: [dof('buk', 'Bükme', mn, mx, 'Geriye', 'Bük')],
          yap: function (d, out) { return qEksen(ax, d.buk, out); },
          coz: function (q, d) { d.buk = burguAci(q, ax); return d; },
          gecerli: function (d) { return d.buk >= mn - 1e-7 && d.buk <= mx + 1e-7; },
          projeksiyon: function (d) { d.buk = kel(d.buk, mn, mx); }
        });
      });

      var kSekil2 = { tablo: KALCA_TABLO };
      function kalcaBurgu() { return [-45, 40]; }
      function hamstring(diz) { return 80 + 45 * kel(diz / 50, 0, 1); }
      function rektus(diz) { return 30 - 20 * kel((diz - 60) / 80, 0, 1); }
      function kalcaSalinim(d, diz) {
        if (!salinimIcinde(kSekil2, d.one, d.yana)) return false;
        if (d.one > hamstring(diz) + 1e-6) return false;
        if (d.one < -rektus(diz) - 1e-6) return false;
        return true;
      }
      ekle({
        ad: 'uy' + y, kemik: 'uy' + y, etiket: Y + ' kalça eklemi', grup: Y + ' bacak', tip: 'kalca',
        dof: [dof('one', 'Öne-arkaya kaldırma (fleksiyon/ekstansiyon)', -30, 125, 'Arkaya', 'Öne'), dof('yana', 'Yana açma-kapama (abdüksiyon/addüksiyon)', -30, 45, 'İçe', 'Yana'), dof('don', 'Bacağı kendi ekseninde döndürme', -45, 40, 'Dışa', 'İçe')],
        sekil: kSekil2, burguSinir: kalcaBurgu,
        salinimGecerli: function (one, yana, I) { return kalcaSalinim({ one: one, yana: yana }, I ? I.d['ba' + y].buk : 0); },
        yap: function (d, out) {
          qUs(-d.one * D, 0, s * d.yana * D, out);
          return out.multiply(qEksen(EY, -s * d.don, _q1));
        },
        coz: function (q, d) {
          d.don = -s * burguAyir(q, EY, _q2);
          qLog(_q2, _v1);
          d.one = -_v1.x / D; d.yana = s * _v1.z / D;
          return d;
        },
        gecerli: function (d, I) {
          var diz = I ? I.d['ba' + y].buk : 0;
          return kalcaSalinim(d, diz) && d.don >= -45 - 1e-7 && d.don <= 40 + 1e-7;
        },
        projeksiyon: function (d, I) {
          var diz = I ? I.d['ba' + y].buk : 0;
          var r = salinimSinir(kSekil2, d.one, d.yana); d.one = r[0]; d.yana = r[1];
          d.one = kel(d.one, -rektus(diz), hamstring(diz));
          r = salinimSinir(kSekil2, d.one, d.yana); d.one = r[0]; d.yana = r[1];
          d.don = kel(d.don, -45, 40);
        }
      });

      function dizMin(I) { var h = I ? I.d['uy' + y].one : 0; return h > 80 ? Math.min(50, (h - 80) * 50 / 45) : 0; }
      function dizMax(I) { var h = I ? I.d['uy' + y].one : 0; var m = 140; if (h < -10) m = Math.min(m, 60 + 80 * kel((30 + h) / 20, 0, 1)); return m; }
      function dizDon(buk) { var f = kel((buk - 10) / 50, 0, 1); return [-30 * f, 15 * f]; }
      ekle({
        ad: 'ba' + y, kemik: 'ba' + y, etiket: Y + ' diz', grup: Y + ' bacak', tip: 'diz',
        dof: [dof('buk', 'Bükme (fleksiyon)', 0, 140, 'Düz', 'Bük'), dof('don', 'Bükülüyken döndürme', -30, 15, 'Dışa', 'İçe')],
        yap: function (d, out) { qEksen(EX, d.buk, out); return out.multiply(qEksen(EY, -s * d.don, _q1)); },
        coz: function (q, d) { d.don = -s * burguAyir(q, EY, _q2); d.buk = burguAci(_q2, EX); return d; },
        gecerli: function (d, I) { var w = dizDon(d.buk); return d.buk >= dizMin(I) - 1e-6 && d.buk <= dizMax(I) + 1e-6 && d.don >= w[0] - 1e-7 && d.don <= w[1] + 1e-7; },
        projeksiyon: function (d, I) { d.buk = kel(d.buk, dizMin(I), Math.max(dizMin(I), dizMax(I))); var w = dizDon(d.buk); d.don = kel(d.don, w[0], w[1]); }
      });

      var TC = V(s, -0.14, -0.18).normalize(), ST = V(-s * 0.205, 0.669, 0.714).normalize();
      var tcIsaret = isaretBul(TC, V(0, 0, 1), V(0, 1, 0)), stIsaret = isaretBul(ST, V(0, -1, 0), V(-s, 0, 0));
      ekle({
        ad: 'ay' + y, kemik: 'ay' + y, etiket: Y + ' ayak bileği (talokrural + subtalar)', grup: Y + ' bacak', tip: 'ayak',
        dof: [dof('buk', 'Yukarı-aşağı (dorsifleksiyon/plantarfleksiyon)', -50, 20, 'Aşağı', 'Yukarı'), dof('ic', 'İçe-dışa çevirme (inversiyon/eversiyon)', -15, 35, 'Dışa', 'İçe')],
        yap: function (d, out) { qEksen(TC, tcIsaret * d.buk, out); return out.multiply(qEksen(ST, stIsaret * d.ic, _q1)); },
        coz: function (q, d) { return sayisalCoz(this, q, d); },
        gecerli: function (d) { return d.buk >= -50 - 1e-7 && d.buk <= 20 + 1e-7 && d.ic >= -15 - 1e-7 && d.ic <= 35 + 1e-7; },
        projeksiyon: function (d) { d.buk = kel(d.buk, -50, 20); d.ic = kel(d.ic, -15, 35); }
      });
      ekle({
        ad: 'ayParmak' + y, kemik: 'ayParmak' + y, etiket: Y + ' ayak parmakları (MTF)', grup: Y + ' bacak', tip: 'menteseParmak',
        dof: [dof('buk', 'Bükme', -70, 40, 'Yukarı', 'Aşağı')],
        yap: function (d, out) { return qEksen(EX, d.buk, out); },
        coz: function (q, d) { d.buk = burguAci(q, EX); return d; },
        gecerli: function (d) { return d.buk >= -70 - 1e-7 && d.buk <= 40 + 1e-7; },
        projeksiyon: function (d) { d.buk = kel(d.buk, -70, 40); }
      });
    });
    return { E: E, sira: sira };
  }

  function isaretBul(eksen, v, hedef) {
    var a = v.clone().applyAxisAngle(eksen, 5 * D);
    return a.dot(hedef) > v.dot(hedef) ? 1 : -1;
  }

  function basparmakEksen(veri, y, s) {
    var of = veri.ofset;
    var d1 = V().fromArray(of['basparmak2' + y]).normalize();
    var d2 = V().fromArray(of['basparmak3' + y]).normalize();
    var d3 = V().fromArray(veri.uc['basparmak3' + y]).normalize();
    var pal = V().crossVectors(d1, V(-s, 0, 0)).normalize();
    var rad = V().crossVectors(d1, V(0, 0, 1)).normalize();
    function fEksen(d) {
      var m = V(-s * 0.55, 0, -0.85).normalize();
      m.sub(d.clone().multiplyScalar(m.dot(d))).normalize();
      return V().crossVectors(d, m).normalize();
    }
    var test = V(-s * 0.3, 0, -1);
    var p = d1.clone().applyAxisAngle(d1, 0);
    var nOn = V().crossVectors(d1, pal).normalize();
    var pr = nOn.clone().applyAxisAngle(d1, 10 * D).dot(test) > nOn.dot(test) ? 1 : -1;
    return { d1: d1, d2: d2, d3: d3, pal: pal, rad: rad, f2: fEksen(d2), f3: fEksen(d3), pronIsaret: pr, p: p };
  }

  function sayisalCoz(e, q, d) {
    var ad = e.dof.map(function (x) { return x.ad; });
    var qq = new T.Quaternion(), dd = {}, h = 0.01;
    ad.forEach(function (a) { dd[a] = isFinite(d[a]) ? d[a] : 0; });
    function hata(x) { e.yap(x, qq); return qFark(qq, q); }
    var en = hata(dd);
    for (var it = 0; it < 200 && en > 1e-4; it++) {
      var g = {}, gn = 0;
      ad.forEach(function (a) { var o = dd[a]; dd[a] = o + h; var f1 = hata(dd); dd[a] = o - h; var f0 = hata(dd); dd[a] = o; g[a] = (f1 - f0) / (2 * h); gn += g[a] * g[a]; });
      if (gn < 1e-12) break;
      var adim = Math.max(en, 0.05), iyi = false;
      for (var k = 0; k < 30; k++) {
        var yeni = {};
        ad.forEach(function (a) { yeni[a] = dd[a] - adim * g[a] / Math.sqrt(gn); });
        var f = hata(yeni);
        if (f < en) { dd = yeni; en = f; iyi = true; break; }
        adim *= 0.5;
      }
      if (!iyi) break;
    }
    ad.forEach(function (a) { d[a] = dd[a]; });
    return d;
  }


  var KAPSUL = [
    ['leğen', 'kalca', [-0.085, 0.95, -0.01], [0.085, 0.95, -0.01], 0.085],
    ['karın', 'bel', [-0.05, 1.1, -0.005], [0.05, 1.1, -0.005], 0.092],
    ['göğüsAlt', 'sirt', [-0.05, 1.22, -0.005], [0.05, 1.22, -0.005], 0.092],
    ['göğüsÜst', 'gogus', [-0.045, 1.34, 0], [0.045, 1.34, 0], 0.098],
    ['boyun', 'boyun', [0, 1.47, -0.012], [0, 1.57, -0.005], 0.045],
    ['kafa', 'bas', [0, 1.66, 0.005], [0, 1.72, 0.005], 0.085],
    ['yüz', 'bas', [0, 1.61, 0.05], [0, 1.68, 0.06], 0.05]
  ];
  ['Sol', 'Sag'].forEach(function (y) {
    KAPSUL.push(
      ['pazu' + y, 'kol' + y, [0, -0.065, 0], [0, -0.265, 0], 0.036, 1],
      ['önKol' + y, 'on' + y, [0, -0.045, 0], [0, -0.24, 0], 0.031, 1],
      ['el' + y, 'el' + y, [0, -0.035, 0.012], [0, -0.085, 0.012], 0.02, 1],
      ['elB' + y, 'el' + y, [0, -0.035, -0.016], [0, -0.085, -0.016], 0.02, 1],
      ['uyluk' + y, 'uy' + y, [0, -0.13, 0], [0, -0.25, 0], 0.068, 1],
      ['dizÜstü' + y, 'uy' + y, [0, -0.25, 0], [0, -0.38, 0.005], 0.054, 1],
      ['baldır' + y, 'ba' + y, [0, -0.06, -0.01], [0, -0.34, -0.008], 0.044, 1],
      ['ayak' + y, 'ay' + y, [0, -0.04, -0.025], [0, -0.055, 0.12], 0.033, 1]
    );
  });
  ['Sol', 'Sag'].forEach(function (y) {
    [['isaret', 0.008, 0.0072, 0.0063], ['orta', 0.0082, 0.0074, 0.0065], ['yuzuk', 0.0078, 0.007, 0.0062], ['serce', 0.0069, 0.0062, 0.0055], ['basparmak', 0.0105, 0.0095, 0.0086]].forEach(function (p) {
      for (var i = 1; i <= 3; i++) KAPSUL.push(['parmak' + i + p[0] + y, p[0] + i + y, null, i, p[i], 2]);
    });
  });
  var KOMSU = {};
  [['leğen', 'karın'], ['karın', 'göğüsAlt'], ['göğüsAlt', 'göğüsÜst'], ['göğüsÜst', 'boyun'], ['boyun', 'kafa'], ['boyun', 'yüz'], ['kafa', 'yüz'], ['göğüsÜst', 'kafa']].forEach(function (k) { KOMSU[k[0] + '|' + k[1]] = 1; });
  ['Sol', 'Sag'].forEach(function (y) {
    [['pazu', 'önKol'], ['önKol', 'el'], ['önKol', 'elB'], ['leğen', 'uyluk'], ['karın', 'uyluk'], ['uyluk', 'dizÜstü'], ['dizÜstü', 'baldır'], ['uyluk', 'baldır'], ['baldır', 'ayak'], ['pazu', 'göğüsÜst']].forEach(function (k) {
      var a = k[0] === 'leğen' || k[0] === 'karın' || k[0] === 'göğüsÜst' ? k[0] : k[0] + y;
      KOMSU[a + '|' + k[1] + y] = 1;
    });
  });
  function kolKapsul(a) {
    var m = /^(pazu|önKol|el|elB|parmak\d\D+)(Sol|Sag)$/.exec(a);
    return m ? m[2] : null;
  }
  function komsu(a, b) {
    if (KOMSU[a + '|' + b] || KOMSU[b + '|' + a]) return true;
    var pa = /^parmak\d\D+(Sol|Sag)$/.exec(a), pb = /^parmak\d\D+(Sol|Sag)$/.exec(b);
    if (!pa && !pb) return false;
    if (pa && pb) return pa[1] === pb[1];
    var p = pa || pb, o = pa ? b : a;
    return o === 'el' + p[1] || o === 'elB' + p[1] || o === 'önKol' + p[1];
  }

  function parcaUzaklik(p1, q1, p2, q2) {
    var d1x = q1.x - p1.x, d1y = q1.y - p1.y, d1z = q1.z - p1.z;
    var d2x = q2.x - p2.x, d2y = q2.y - p2.y, d2z = q2.z - p2.z;
    var rx = p1.x - p2.x, ry = p1.y - p2.y, rz = p1.z - p2.z;
    var a = d1x * d1x + d1y * d1y + d1z * d1z, e = d2x * d2x + d2y * d2y + d2z * d2z, f = d2x * rx + d2y * ry + d2z * rz;
    var sp, tp;
    if (a < 1e-12 && e < 1e-12) { sp = 0; tp = 0; }
    else if (a < 1e-12) { sp = 0; tp = kel(f / e, 0, 1); }
    else {
      var c = d1x * rx + d1y * ry + d1z * rz;
      if (e < 1e-12) { tp = 0; sp = kel(-c / a, 0, 1); }
      else {
        var b = d1x * d2x + d1y * d2y + d1z * d2z, den = a * e - b * b;
        sp = den > 1e-12 ? kel((b * f - c * e) / den, 0, 1) : 0;
        tp = (b * sp + f) / e;
        if (tp < 0) { tp = 0; sp = kel(-c / a, 0, 1); }
        else if (tp > 1) { tp = 1; sp = kel((b - c) / a, 0, 1); }
      }
    }
    var x = p1.x + d1x * sp - p2.x - d2x * tp, yy = p1.y + d1y * sp - p2.y - d2y * tp, z = p1.z + d1z * sp - p2.z - d2z * tp;
    return Math.sqrt(x * x + yy * yy + z * z);
  }

  INSAN.Iskelet = function (veri) {
    var I = this;
    var t = tanimlar(veri);
    I.E = t.E; I.sira = t.sira; I.veri = veri;
    I.kemik = {}; I.liste = [];
    I.kok = new T.Group();
    veri.kemik.forEach(function (k) {
      var b = new T.Bone(); b.name = k[0]; b.position.fromArray(k[2]);
      I.kemik[k[0]] = b; I.liste.push(b);
    });
    veri.kemik.forEach(function (k, i) { (k[1] < 0 ? I.kok : I.liste[k[1]]).add(I.liste[i]); });
    I.d = {};
    I.sira.forEach(function (ad) {
      var o = {};
      I.E[ad].dof.forEach(function (x) { o[x.ad] = 0; });
      I.d[ad] = o;
    });
    I.ritimAcik = true;
    I.ritim = {};
    I.carpisma = true;
    I.itme = true;
    I.kaps = [];
    I.kok.updateMatrixWorld(true);
    (veri.kapsul || KAPSUL).forEach(function (k) {
      var b = I.kemik[k[1]], ters = new T.Matrix4().copy(b.matrixWorld).invert(), pa, pb;
      if (k[5] === 2) {
        var cocuk = k[1].replace(/\d/, String(k[3] + 1));
        pa = new T.Vector3();
        if (k[3] < 3) pb = new T.Vector3().fromArray(veri.ofset[cocuk]);
        else { pb = new T.Vector3().fromArray(veri.uc[k[1]]); pb.multiplyScalar(Math.max(0, 1 - k[4] / pb.length())); }
      } else {
        pa = new T.Vector3().fromArray(k[2]); pb = new T.Vector3().fromArray(k[3]);
      }
      if (!k[5]) { pa.applyMatrix4(ters); pb.applyMatrix4(ters); }
      I.kaps.push({ ad: k[0], kemik: b, a: pa, b: pb, r: k[4], wa: new T.Vector3(), wb: new T.Vector3() });
    });
    I.ciftler = [];
    for (var i = 0; i < I.kaps.length; i++) for (var j = i + 1; j < I.kaps.length; j++) {
      if (I.kaps[i].kemik === I.kaps[j].kemik || komsu(I.kaps[i].ad, I.kaps[j].ad)) continue;
      I.ciftler.push([I.kaps[i], I.kaps[j]]);
    }
    I.sira.forEach(function (ad) { if (I.E[ad].hazirla) I.E[ad].hazirla(I); });
    I.guncelle();
  };

  var P = INSAN.Iskelet.prototype;

  P.ghGogus = function (y) {
    var a = this.veri.ofset['koprucuk' + y], b = this.veri.ofset['kol' + y];
    return V(a[0] + b[0], a[1] + b[1], a[2] + b[2]);
  };

  P.ritimHesap = function (y) {
    var s = y === 'Sol' ? 1 : -1, o = this.d['kol' + y];
    var th = Math.sqrt(o.one * o.one + o.yana * o.yana), ph = Math.atan2(o.one, o.yana);
    var kaldir = 15 * yumusak((th - 50) / 120);
    var one = 12 * yumusak((th - 30) / 90) * Math.max(0, Math.sin(ph)) + 10 * yumusak(th / 90) * Math.max(0, Math.cos(ph - 135 * D)) - 10 * yumusak(th / 60) * Math.max(0, -Math.sin(ph));
    return { kaldir: kaldir, one: one };
  };

  P.kusakToplam = function (y) {
    var e = this.E['koprucuk' + y], o = this.d['koprucuk' + y];
    var r = this.ritimAcik ? this.ritimHesap(y) : { kaldir: 0, one: 0 };
    var k = { kaldir: o.kaldir + r.kaldir, one: o.one + r.one };
    e.projeksiyon(k);
    return k;
  };


  P.carpismaHesap = function (liste) {
    var I = this, top = 0;
    I.kaps.forEach(function (k) { k.wa.copy(k.a).applyMatrix4(k.kemik.matrixWorld); k.wb.copy(k.b).applyMatrix4(k.kemik.matrixWorld); });
    I.ciftler.forEach(function (c) {
      var g = c[0].r + c[1].r - parcaUzaklik(c[0].wa, c[0].wb, c[1].wa, c[1].wb);
      if (g > 0) { top += g; if (liste) liste.push({ a: c[0].ad, b: c[1].ad, derinlik: g }); }
    });
    return top;
  };

  P.durumAl = function () {
    var I = this, o = {};
    I.sira.forEach(function (ad) { o[ad] = Object.assign({}, I.d[ad]); });
    return o;
  };
  P.durumYaz = function (o) {
    var I = this;
    if (!o) return;
    I.sira.forEach(function (ad) {
      var x = o[ad], d = I.d[ad];
      if (!x) return;
      Object.keys(d).forEach(function (k) { if (k in x) { var v = Number(x[k]); if (isFinite(v)) d[k] = v; } });
    });
  };

  P.gecerli = function (ad, d) { return this.E[ad].gecerli(d || this.d[ad], this); };

  P.ayarla = function (ad, dofAd, deger) {
    var I = this, e = I.E[ad], d = I.d[ad];
    if (!e) throw new Error('eklem yok: ' + ad);
    var dm = null;
    e.dof.forEach(function (x) { if (x.ad === dofAd) dm = x; });
    if (!dm) throw new Error('hareket yok: ' + ad + '.' + dofAd);
    deger = Number(deger);
    if (!isFinite(deger)) return d[dofAd];
    I.sira.forEach(function (a) { var x = I.d[a]; Object.keys(x).forEach(function (k) { x[k] = Number(x[k]); if (!isFinite(x[k])) x[k] = 0; }); });
    deger = kel(deger, dm.min, dm.max);
    var salinimDof = (e.tip === 'omuz' || e.tip === 'kalca') && dofAd !== 'don';
    function eklemOk(v) {
      var x = Object.assign({}, d); x[dofAd] = v;
      if (salinimDof) return e.salinimGecerli(x.one, x.yana, I);
      if (e.tip === 'mkf' && dofAd === 'buk') { var y2 = Object.assign({}, x); e.projeksiyon(y2, I); return Math.abs(y2.buk - v) < 1e-7; }
      if (e.tip === 'cmc' && dofAd === 'pal') return v >= 0 && v <= 60;
      return e.gecerli(x, I);
    }
    if (!e.gecerli(d, I)) e.projeksiyon(d, I);
    var bagli = I.bagliEklemler(ad);
    bagli.forEach(function (b) { if (!I.E[b].gecerli(I.d[b], I)) I.E[b].projeksiyon(I.d[b], I); });
    var S0 = I.durumAl(), eski = d[dofAd], P0 = 0;
    function uygula(v) { I.durumYaz(S0); d[dofAd] = v; e.projeksiyon(d, I); }
    if (I.carpisma) { I.guncelle(); P0 = I.carpismaHesap(); }
    var tm = /(Sol|Sag)$/.exec(ad), hareketKol = tm && /^(koprucuk|kol|on|el|isaret|orta|yuzuk|serce|basparmak)/.test(ad) ? tm[1] : null;
    function itme() {
      if (!I.itme) return false;
      for (var n = 0; n < 24; n++) {
        var L = [], tp = I.carpismaHesap(L), it = {};
        if (tp <= P0 + 1e-9) return true;
        L.forEach(function (c) {
          var ka = kolKapsul(c.a), kb = kolKapsul(c.b);
          if (ka && ka !== kb && ka !== hareketKol) it[ka] = 1;
          if (kb && kb !== ka && kb !== hareketKol) it[kb] = 1;
        });
        var yanlar = Object.keys(it);
        if (!yanlar.length) return false;
        for (var j = 0; j < yanlar.length; j++) {
          var kd = I.d['kol' + yanlar[j]], ke = I.E['kol' + yanlar[j]], yeni = kd.yana + 2.5;
          if (yeni > 100 || !ke.salinimGecerli(kd.one, yeni, I)) return false;
          kd.yana = yeni;
          ke.projeksiyon(kd, I);
        }
        I.guncelle();
      }
      return I.carpismaHesap() <= P0 + 1e-9;
    }
    function dene(v) {
      if (!eklemOk(v)) return false;
      if (bagli.length) {
        uygula(v);
        for (var j = 0; j < bagli.length; j++) if (!I.E[bagli[j]].gecerli(I.d[bagli[j]], I)) return false;
      }
      if (!I.carpisma) return true;
      uygula(v); I.guncelle();
      return I.carpismaHesap() <= P0 + 1e-9 || itme();
    }
    var n = Math.max(1, Math.ceil(Math.abs(deger - eski) / 3)), iyi = eski, kotu = null;
    for (var i = 1; i <= n; i++) {
      var v = eski + (deger - eski) * i / n;
      if (dene(v)) iyi = v; else { kotu = v; break; }
    }
    if (kotu !== null) {
      var lo = iyi, hi = kotu;
      for (var k = 0; k < 40; k++) { var m = (lo + hi) / 2; if (dene(m)) lo = m; else hi = m; }
      iyi = lo;
    }
    uygula(iyi);
    I.guncelle();
    if (I.carpisma && I.carpismaHesap() > P0 + 1e-9) itme();
    return d[dofAd];
  };

  P.bagliEklemler = function (ad) {
    var m = /^(isaret|orta|yuzuk|serce)1(Sol|Sag)$/.exec(ad);
    if (m) {
      var p = ['isaret', 'orta', 'yuzuk', 'serce'], i = p.indexOf(m[1]), r = [];
      if (i > 0) r.push(p[i - 1] + '1' + m[2]);
      if (i < 3) r.push(p[i + 1] + '1' + m[2]);
      return r;
    }
    m = /^(uy|ba)(Sol|Sag)$/.exec(ad);
    if (m) return [(m[1] === 'uy' ? 'ba' : 'uy') + m[2]];
    return [];
  };

  P.bagliDuzelt = function (ad) {
    var I = this;
    ['Sol', 'Sag'].forEach(function (y) {
      if (ad === 'uy' + y) I.E['ba' + y].projeksiyon(I.d['ba' + y], I);
      if (ad === 'ba' + y) I.E['uy' + y].projeksiyon(I.d['uy' + y], I);
      if (ad === 'onBurgu' + y) I.E['el' + y].projeksiyon(I.d['el' + y], I);
    });
  };

  P.poz = function (p, sifirla) {
    var I = this, S0 = I.durumAl(), P0 = 0;
    if (I.carpisma) { I.guncelle(); P0 = I.carpismaHesap(); }
    if (sifirla) I.sifirla(true);
    Object.keys(p || {}).forEach(function (ad) {
      if (!I.d[ad]) return;
      var src = p[ad];
      if (!src || typeof src !== 'object') return;
      Object.keys(src).forEach(function (k) { var v = Number(src[k]); if (k in I.d[ad] && src[k] !== null && src[k] !== '' && isFinite(v)) I.d[ad][k] = v; });
    });
    I.sinirla();
    I.guncelle();
    if (!I.carpisma || I.carpismaHesap() <= P0 + 1e-9) return true;
    var S1 = I.durumAl();
    function karisim(t) {
      I.sira.forEach(function (ad) {
        Object.keys(I.d[ad]).forEach(function (k) { I.d[ad][k] = lerp(S0[ad][k], S1[ad][k], t); });
      });
      I.sinirla(); I.guncelle();
      return I.carpismaHesap();
    }
    var lo = 0, hi = 1;
    for (var i = 0; i < 30; i++) { var m = (lo + hi) / 2; if (karisim(m) <= P0 + 1e-9) lo = m; else hi = m; }
    karisim(lo);
    return false;
  };

  P.sifirla = function (sessiz) {
    var I = this;
    I.sira.forEach(function (ad) { Object.keys(I.d[ad]).forEach(function (k) { I.d[ad][k] = 0; }); });
    if (!sessiz) I.guncelle();
  };

  P.sinirla = function () {
    var I = this;
    I.sira.forEach(function (ad) {
      var e = I.E[ad], d = I.d[ad];
      e.dof.forEach(function (x) { d[x.ad] = Number(d[x.ad]); if (!isFinite(d[x.ad])) d[x.ad] = 0; d[x.ad] = kel(d[x.ad], x.min, x.max); });
    });
    for (var n = 0; n < 6; n++) {
      var temiz = true;
      I.sira.forEach(function (ad) { if (!I.E[ad].gecerli(I.d[ad], I)) { temiz = false; I.E[ad].projeksiyon(I.d[ad], I); } });
      if (temiz) return;
    }
    I.sira.forEach(function (ad) {
      if (I.E[ad].tip === 'mkf' && !I.E[ad].gecerli(I.d[ad], I)) { I.d[ad].yana = 0; }
    });
    I.sira.forEach(function (ad) { if (!I.E[ad].gecerli(I.d[ad], I)) I.E[ad].projeksiyon(I.d[ad], I); });
  };

  var OMUZ_ORAN = 0.75;

  P.yerelQuat = function (ad, out) {
    var e = this.E[ad];
    return e.yap(this.d[ad], out || new T.Quaternion(), this);
  };

  P.guncelle = function () {
    var I = this, k = I.kemik;
    I.sira.forEach(function (ad) {
      var e = I.E[ad];
      if (e.tip === 'omuz') return;
      e.yap(I.d[ad], k[e.kemik].quaternion, I);
    });
    ['Sol', 'Sag'].forEach(function (y) {
      var s = y === 'Sol' ? 1 : -1;
      var g = I.kusakToplam(y);
      I.ritim[y] = g;
      I.E['koprucuk' + y].yap(g, k['koprucuk' + y].quaternion, I);
      I.E['kol' + y].yap(I.d['kol' + y], _q2, I);
      k['kol' + y].quaternion.copy(k['koprucuk' + y].quaternion).invert().multiply(_q2);
      var tw = burguAci(k['kol' + y].quaternion, EY), dk = I.d['kol' + y], ref = -s * (dk.don + I.E['kol' + y].kayma(dk.one, dk.yana));
      while (tw < ref - 180) tw += 360;
      while (tw > ref + 180) tw -= 360;
      qEksen(EY, -tw / 2, k['kolUst' + y].quaternion);
      var ob = k['omuzBasi' + y], bq = I.veri.bag['kol' + y];
      if (ob && bq) {
        _qb.fromArray(bq);
        _ka.set(0, 1, 0).applyQuaternion(_qb);
        _kb.set(0, 1, 0).applyQuaternion(k['kol' + y].quaternion);
        _q1.setFromUnitVectors(_ka, _kb);
        _q3.identity().slerp(_q1, OMUZ_ORAN);
        ob.quaternion.copy(_q3).multiply(_qb);
      }
      var th = burguAci(k['uy' + y].quaternion, EY);
      qEksen(EY, -th / 2, k['uyUst' + y].quaternion);
    });
    I.kok.updateMatrixWorld(true);
  };

  P.quatAyarla = function (ad, q) {
    var e = this.E[ad];
    if (!e || !q || !isFinite(q.x) || !isFinite(q.y) || !isFinite(q.z) || !isFinite(q.w)) return false;
    var l = Math.sqrt(q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w);
    if (l < 1e-9) return false;
    q = new T.Quaternion(q.x / l, q.y / l, q.z / l, q.w / l);
    var d = Object.assign({}, this.d[ad]), p = {};
    e.coz(q, d, Object.assign({}, this.d[ad]), this);
    p[ad] = d;
    return this.poz(p);
  };

  P.kemikQuatAyarla = function (kemikAd, q) {
    var I = this;
    if (!q || !isFinite(q.x) || !isFinite(q.y) || !isFinite(q.z) || !isFinite(q.w)) return false;
    if (/^kol(Sol|Sag)$/.test(kemikAd)) {
      var y = kemikAd.slice(3);
      _q1.copy(I.kemik['koprucuk' + y].quaternion).multiply(q);
      return I.quatAyarla(kemikAd, _q1);
    }
    if (I.E[kemikAd]) return I.quatAyarla(kemikAd, q);
    return false;
  };

  P.durumKopya = function () { return JSON.parse(JSON.stringify(this.d)); };

  P.bagPozu = function () {
    var I = this, B = I.veri.bag;
    I.liste.forEach(function (b) {
      var q = B[b.name];
      if (q) b.quaternion.fromArray(q); else b.quaternion.set(0, 0, 0, 1);
    });
    I.kok.updateMatrixWorld(true);
  };

  INSAN.yardim = { kel: kel, yumusak: yumusak, tablo: tablo, qUs: qUs, qLog: qLog, burguAci: burguAci, qFark: qFark, qEksen: qEksen, D: D, aciNorm: aciNorm };
})(typeof window !== 'undefined' ? window : globalThis);
