'use strict';
(function () {
  const T = window.THREE, PN = window.PN, INSAN = window.INSAN;
  if (!T || !PN || !PN.Oyuncu || !INSAN || !INSAN.Model) return;
  const OLCEK = 0.98, D = Math.PI / 180, EY = new T.Vector3(0, 1, 0);
  const G = PN.GOVDE, PK = G.kemik.map(function (d) { return d[0]; }), PP = G.kemik.map(function (d) { return d[1]; });
  const PI = {};
  PK.forEach(function (a, i) { PI[a] = i; });
  const ZINCIR = [
    ['bel', 'kalca', 'govde'], ['sirt', 'bel', null], ['gogus', 'sirt', 'gogus'], ['boyun', 'gogus', 'boyun'], ['bas', 'boyun', 'bas']
  ];
  ['Sol', 'Sag'].forEach(function (y) {
    ZINCIR.push(['kol' + y, 'gogus', 'kol' + y, 'kol'], ['on' + y, 'kol' + y, 'on' + y, 'dirsek'], ['el' + y, 'on' + y, 'el' + y, 'bilek']);
    ZINCIR.push(['uy' + y, 'kalca', 'uy' + y], ['ba' + y, 'uy' + y, 'ba' + y, 'diz'], ['ay' + y, 'ba' + y, 'ay' + y], ['ayParmak' + y, 'ay' + y, 'parmak' + y]);
  });
  const PARMAK = { isaret: [12, 14, 8], orta: [16, 18, 10], yuzuk: [20, 20, 10], serce: [24, 22, 10] };
  const ELDIVEN = { isaret: [6, 6, 4], orta: [8, 8, 4], yuzuk: [10, 8, 4], serce: [12, 8, 4] };
  const yardim = INSAN.yardim;
  const listeler = PN.insanlar = [];

  function sec(a, b) { return a === undefined || a === null || a === '' ? b : a; }
  function karsit(r) {
    const c = new T.Color(r);
    return c.r * 0.299 + c.g * 0.587 + c.b * 0.114 > 0.55 ? '#111111' : '#ffffff';
  }
  function tohum(kit) {
    const s = String(kit.no || 0) + (kit.ten || '') + (kit.sac || '') + (kit.sacStil || '');
    let h = 7;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003;
    return h % 97 + 1;
  }
  const KRAMPON = [['#17191f', '#f1f1f1', '#f2c230'], ['#f3f4f6', '#1b1d22', '#e5402c'], ['#e3f23a', '#16181c', '#16181c'], ['#ff5a2a', '#f6f6f6', '#1a1c21'], ['#1d5fe0', '#f6f6f6', '#ffffff'], ['#1a1c21', '#1a1c21', '#ff4a36'], ['#f3f4f6', '#f3f4f6', '#1fb6c9']];
  PN.insanKit = function (kit) {
    const t = tohum(kit);
    const k = {
      ten: kit.ten, sac: kit.sac, sacStil: kit.sacStil || 'kisa', tohum: t,
      ust: kit.kaleci ? 'kaleci' : 'tisort', alt: 'sort',
      ustRenk: kit.forma, ikinci: kit.ikinci, desen: kit.desen, yaka: sec(kit.yaka, kit.ikinci),
      sort: sec(kit.sort, '#ffffff'), sortBant: sec(kit.sortBant, sec(kit.sort, '#ffffff')),
      corap: sec(kit.corap, kit.forma), corapBant: sec(kit.corapBant, sec(kit.corap, kit.forma)),
      numara: kit.numara, numaraKenar: kit.numaraKenar, no: kit.no,
      ayakkabi: KRAMPON[t % KRAMPON.length][0], taban: KRAMPON[t % KRAMPON.length][1], vurgu: KRAMPON[t % KRAMPON.length][2]
    };
    k.sortNumara = karsit(k.sort);
    if (kit.kaleci) { k.eldiven = sec(kit.eldiven, '#f6f6f6'); k.eldivenBant = sec(kit.eldivenBant, kit.forma); }
    return k;
  };

  const eskiOyuncu = PN.Oyuncu;
  PN.Oyuncu = function (sahne) {
    const O = eskiOyuncu(sahne);
    const M = new INSAN.Model({ anizotropi: PN.maxAni || 1, elle: true });
    const I = M.iskelet, K = I.kemik;
    I.carpisma = false; I.itme = false;
    M.zemin = 0;
    const kap = new T.Group();
    kap.add(M.kok);
    M.kok.scale.setScalar(OLCEK);
    sahne.add(kap);
    I.sifirla(true); I.guncelle();
    const W0 = {}, W0i = {}, _q = new T.Quaternion();
    ['kalca'].concat(ZINCIR.map(function (z) { return z[0]; })).concat(['onBurguSol', 'onBurguSag']).forEach(function (a) {
      K[a].getWorldQuaternion(_q);
      W0[a] = _q.clone(); W0i[a] = _q.clone().invert();
    });
    const kalca0 = K.kalca.position.clone();
    const kalcaOrta = K.uySol.position.clone().add(K.uySag.position).multiplyScalar(0.5);
    const pnKalcaOrta = new T.Vector3().fromArray(G.kemik[PI.uySol][2]).add(new T.Vector3().fromArray(G.kemik[PI.uySag][2])).multiplyScalar(0.5);
    const kemikP = PK.map(function (a) { return O.k[a]; });
    const PW = PK.map(function () { return new T.Quaternion(); }), PD = PK.map(function () { return new T.Quaternion(); });
    const PW0i = PK.map(function () { return new T.Quaternion(); });
    function pnDunya() {
      for (let i = 0; i < PK.length; i++) {
        if (PP[i] < 0) PW[i].copy(kemikP[i].quaternion);
        else PW[i].copy(PW[PP[i]]).multiply(kemikP[i].quaternion);
      }
    }
    const pzSon = new Float32Array(O.son.length);
    pzSon.set(O.son);
    O.poz(new Float32Array(O.son.length));
    pnDunya();
    for (let i = 0; i < PK.length; i++) PW0i[i].copy(PW[i]).invert();
    O.poz(pzSon);
    function parmakKur(el) {
      const P = el ? ELDIVEN : PARMAK;
      ['Sol', 'Sag'].forEach(function (y) {
        Object.keys(P).forEach(function (p) {
          for (let j = 1; j <= 3; j++) { const d = I.d[p + j + y]; if (d && 'buk' in d) d.buk = P[p][j - 1]; }
        });
        const b = I.d['basparmak1' + y];
        if (b) Object.keys(b).forEach(function (x) { b[x] = 0; });
      });
    }
    parmakKur(false);

    const Wa = {}, Wh = {};
    ZINCIR.forEach(function (z) { Wa[z[0]] = new T.Quaternion(); Wh[z[0]] = new T.Quaternion(); });
    Wa.kalca = new T.Quaternion(); Wa.onBurguSol = new T.Quaternion(); Wa.onBurguSag = new T.Quaternion();
    const _a = new T.Quaternion(), _b = new T.Quaternion(), _c = new T.Quaternion(), _v = new T.Vector3(), _w = new T.Vector3(), _u = new T.Vector3();
    const onceki = {};
    ZINCIR.forEach(function (z) { onceki[z[0]] = Object.assign({}, I.d[z[0]]); });
    function kalcaSinir(ad, e, d) {
      const one = d.one, yan = d.yana, th = Math.hypot(one, yan);
      e.projeksiyon(d, I);
      const m = Math.hypot(d.one, d.yana);
      if (yan >= 0 || th <= m + 1e-6) return;
      const dg = I.d[ad === 'uySol' ? 'uySag' : 'uySol'], u = Math.max(0, Math.min(1, (Math.abs(dg.one - one) - 12) / 30));
      const L = m + u * u * (3 - 2 * u) * Math.max(0, Math.min(th, 30) - m);
      d.one = Math.max(-30, one * L / th); d.yana = yan * L / th;
    }
    function dofAyarla(ad, hedef, ebeveynQ, onc) {
      const e = I.E[ad], d = I.d[ad], o = onc || onceki;
      _a.copy(ebeveynQ).invert().multiply(hedef);
      e.coz(_a, d, o[ad], I);
      if (e.tip === 'kalca') kalcaSinir(ad, e, d);
      else e.projeksiyon(d, I);
      Object.assign(o[ad], d);
      e.yap(d, _b, I);
      return _b;
    }
    const KM = {}, KS0 = {}, KS1 = {}, KS2 = {};
    let adim = 1;
    function kolDurum() { return { x: [0, 0, 0, 0], h: new T.Quaternion(), hb: new T.Quaternion(), e: new T.Vector3(0, 0, -1), p: 0, b: 0, s: 0, k: false, ilk: true }; }
    function kolKopya(a, b) {
      for (let i = 0; i < 4; i++) b.x[i] = a.x[i];
      b.h.copy(a.h); b.hb.copy(a.hb); b.e.copy(a.e); b.p = a.p; b.b = a.b; b.s = a.s; b.ilk = a.ilk;
      return b;
    }
    ['Sol', 'Sag'].forEach(function (y) {
      const k0 = K['on' + y].position.clone(), f0 = K['onBurgu' + y].position.clone().add(K['el' + y].position);
      KM[y] = { E: I.E['kol' + y], on: I.E['on' + y], k0: k0, f0: f0, L0: k0.length(), L1: f0.length() };
      KS0[y] = kolDurum(); KS1[y] = kolDurum(); KS2[y] = kolDurum();
    });
    const kd = { one: 0, yana: 0, don: 0 }, kc = { one: 0, yana: 0, don: 0 }, ko = { one: 0, yana: 0, don: 0 }, kb = { buk: 0 };
    const kq = new T.Quaternion(), kr = new T.Quaternion(), kp = new T.Quaternion(), ke = new T.Vector3(), kh = new T.Vector3(), kE = new T.Vector3(), kH = new T.Vector3();
    const kX = [0, 0, 0, 0], kY = [0, 0, 0, 0], kR0 = new Float64Array(12), kR1 = new Float64Array(12), kJ = new Float64Array(48), kA = new Float64Array(20);
    function kis(v, a, b) { return v < a ? a : (v > b ? b : v); }
    function sarAci(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
    function qAci(a, b) { return 2 * Math.acos(Math.min(1, Math.abs(a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w))) / D; }
    function kolIleri(m, x) {
      kd.one = x[0]; kd.yana = x[1]; kd.don = x[2]; kb.buk = x[3];
      m.E.yap(kd, kq);
      ke.copy(m.k0).applyQuaternion(kq);
      m.on.yap(kb, kr, I);
      kh.copy(m.f0).applyQuaternion(kr).applyQuaternion(kq).add(ke);
    }
    function kolSinir(m, x) {
      kc.one = x[0]; kc.yana = x[1]; kc.don = x[2];
      m.E.projeksiyon(kc);
      x[0] = kc.one; x[1] = kc.yana; x[2] = kc.don; x[3] = kis(x[3], 0, 145);
    }
    function kolHata(m, x, o, r) {
      kolIleri(m, x);
      r[0] = (kh.x - kH.x) * 20; r[1] = (kh.y - kH.y) * 20; r[2] = (kh.z - kH.z) * 20;
      r[3] = (ke.x - kE.x) * 6; r[4] = (ke.y - kE.y) * 6; r[5] = (ke.z - kE.z) * 6;
      kc.one = x[0]; kc.yana = x[1]; kc.don = x[2];
      m.E.projeksiyon(kc);
      r[6] = (x[0] - kc.one) * 0.5; r[7] = (x[1] - kc.yana) * 0.5; r[8] = (x[2] - kc.don) * 0.4;
      r[9] = (x[3] - kis(x[3], 0, 145)) * 0.5;
      r[10] = (x[2] - o[2]) * 0.01; r[11] = (x[3] - o[3]) * 0.006;
    }
    function kolYurut(m, x, o, n) {
      for (let it = 0; it < n; it++) {
        kolHata(m, x, o, kR0);
        for (let j = 0; j < 4; j++) {
          const s = x[j];
          x[j] = s + 0.4;
          kolHata(m, x, o, kR1);
          x[j] = s;
          for (let i = 0; i < 12; i++) kJ[i * 4 + j] = (kR1[i] - kR0[i]) * 2.5;
        }
        for (let a = 0; a < 4; a++) {
          for (let b = 0; b < 4; b++) { let q = a === b ? 4e-4 : 0; for (let i = 0; i < 12; i++) q += kJ[i * 4 + a] * kJ[i * 4 + b]; kA[a * 5 + b] = q; }
          let g = 0;
          for (let i = 0; i < 12; i++) g -= kJ[i * 4 + a] * kR0[i];
          kA[a * 5 + 4] = g;
        }
        for (let a = 0; a < 4; a++) {
          const v = kA[a * 5 + a];
          for (let b = a; b < 5; b++) kA[a * 5 + b] /= v;
          for (let c = 0; c < 4; c++) if (c !== a) { const g = kA[c * 5 + a]; for (let b = a; b < 5; b++) kA[c * 5 + b] -= g * kA[a * 5 + b]; }
        }
        let en = 0;
        for (let a = 0; a < 4; a++) en = Math.max(en, Math.abs(kA[a * 5 + 4]));
        const g = en > 24 ? 24 / en : 1;
        for (let a = 0; a < 4; a++) x[a] += kA[a * 5 + 4] * g;
        if (en < 0.15) break;
      }
      kolSinir(m, x);
      kolIleri(m, x);
      return kh.distanceTo(kH);
    }
    function kolKoy(y, eb, qT, buk, st, lim) {
      const m = KM[y], o = st.x;
      ko.one = o[0]; ko.yana = o[1]; ko.don = o[2];
      m.E.coz(qT, kc, st.ilk ? undefined : ko, I);
      const a0 = kc.one, a1 = kc.yana, a2 = kc.don;
      m.E.projeksiyon(kc);
      kX[0] = kc.one; kX[1] = kc.yana; kX[2] = kc.don; kX[3] = kis(buk, 0, 145);
      if (Math.abs(a0 - kc.one) + Math.abs(a1 - kc.yana) + Math.abs(a2 - kc.don) > 0.3) {
        for (let i = 0; i < 4; i++) { kY[i] = kX[i]; if (!st.ilk) kX[i] = o[i]; }
        const e1 = kolYurut(m, kX, st.ilk ? kY : o, 5);
        if (e1 > 0.08 && !st.ilk) {
          const e2 = kolYurut(m, kY, o, 5);
          if (e2 < e1 * 0.6) for (let i = 0; i < 4; i++) kX[i] = kY[i];
        }
      }
      if (lim && !st.ilk) {
        kolIleri(m, o); kp.copy(kq);
        kolIleri(m, kX);
        const b = Math.max(qAci(kp, kq), Math.abs(kX[3] - o[3]), Math.abs(kX[1] - o[1]), Math.abs(kX[0] - o[0]) * Math.max(Math.abs(Math.cos(kX[1] * D)), Math.abs(Math.cos(o[1] * D)))), L = lim * (7 * adim + Math.min(20 * adim, 1.35 * qAci(st.h, qT)));
        if (b > L) { for (let i = 0; i < 4; i++) kX[i] = o[i] + (kX[i] - o[i]) * L / b; kolSinir(m, kX); }
      }
      kolIleri(m, kX);
      for (let i = 0; i < 4; i++) o[i] = kX[i];
      st.h.copy(qT);
      const d = I.d['kol' + y];
      d.one = kX[0]; d.yana = kX[1]; d.don = kX[2];
      I.d['on' + y].buk = kX[3];
      Wa['kol' + y].copy(eb).multiply(kq);
      Wa['on' + y].copy(Wa['kol' + y]).multiply(kr);
    }
    const ESN = { Sol: { v: false, p: 0, b: 0, s: 0 }, Sag: { v: false, p: 0, b: 0, s: 0 } };
    let bSon = false;
    function bilekSon() {
      let v = false;
      for (let i = 0; i < 2; i++) {
        const y = KOL2[i].y, f = ESN[y], ob = I.d['onBurgu' + y], d = I.d['el' + y], L = 20 * adim;
        if (!f.v || !adim) continue;
        const p = kis(ob.pron, f.p - L, f.p + L), b = kis(d.buk, f.b - L, f.b + L), s = kis(d.sap, f.s - L, f.s + L);
        if (p === ob.pron && b === d.buk && s === d.sap) continue;
        ob.pron = p; d.buk = b; d.sap = s; v = true;
        I.E['onBurgu' + y].yap(ob, _b, I); Wa['onBurgu' + y].copy(Wa['on' + y]).multiply(_b);
        I.E['el' + y].yap(d, _b, I); Wa['el' + y].copy(Wa['onBurgu' + y]).multiply(_b);
      }
      return v;
    }
    function bilekYaz() {
      for (let i = 0; i < 2; i++) { const y = KOL2[i].y, f = ESN[y]; f.v = true; f.p = I.d['onBurgu' + y].pron; f.b = I.d['el' + y].buk; f.s = I.d['el' + y].sap; }
    }
    function bilekKoy(y, hedef, eb, st, lim) {
      const s = y === 'Sol' ? 1 : -1, ob = I.d['onBurgu' + y], d = I.d['el' + y], e = I.E['el' + y];
      _a.copy(eb).invert().multiply(hedef);
      const f = bSon && adim && ESN[y].v ? ESN[y] : null;
      if (f) { st.p = f.p; st.b = f.b; st.s = f.s; }
      const L = f ? 20 * adim : (lim && !st.ilk ? lim * (8 * adim + Math.min(13 * adim, 1.5 * qAci(st.hb, _a))) : 1e9);
      st.hb.copy(_a);
      let pr = -s * yardim.burguAci(_a, EY);
      while (pr - st.p > 180) pr -= 360;
      while (pr - st.p < -180) pr += 360;
      if (pr > 215) pr -= 360; else if (pr < -215) pr += 360;
      ob.pron = pr;
      I.E['onBurgu' + y].projeksiyon(ob, I);
      ob.pron = kis(ob.pron, st.p - L, st.p + L);
      st.p = ob.pron;
      I.E['onBurgu' + y].yap(ob, _b, I);
      Wa['onBurgu' + y].copy(eb).multiply(_b);
      _a.copy(Wa['onBurgu' + y]).invert().multiply(hedef);
      e.coz(_a, d, undefined, I);
      e.projeksiyon(d, I);
      d.buk = kis(d.buk, st.b - L, st.b + L); d.sap = kis(d.sap, st.s - L, st.s + L);
      st.b = d.buk; st.s = d.sap; st.ilk = false;
      e.yap(d, _b, I);
      Wa['el' + y].copy(Wa['onBurgu' + y]).multiply(_b);
    }
    const COCUK = {};
    G.kemik.forEach(function (x, i) { if (x[1] >= 0 && COCUK[x[1]] === undefined) COCUK[x[1]] = i; });
    function pnYon(ad, out) {
      const i = PI[ad], c = COCUK[i];
      return out.fromArray(G.kemik[c][2]).normalize().applyQuaternion(PW[i]);
    }

    const YON26 = [];
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) if (a || b || c) { const l = 1 / Math.sqrt(a * a + b * b + c * c); YON26.push([a * l, b * l, c * l]); }
    const YON98 = YON26.slice();
    for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) for (let c = -2; c < 3; c++) if ((a % 2 || b % 2 || c % 2) && Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) === 2) { const l = 1 / Math.sqrt(a * a + b * b + c * c); YON98.push([a * l, b * l, c * l]); }
    function ucNokta(b, Y, x, y, z) {
      for (let k = 0; k < Y.length; k++) { const d = Y[k], v = x * d[0] + y * d[1] + z * d[2], r = b[k]; if (v > r[0]) { r[0] = v; r[1] = x; r[2] = y; r[3] = z; } }
    }
    let DEST = null;
    function destekSinif(ad) {
      if (/^(ay|ayParmak)(Sol|Sag)$/.test(ad)) return ad.slice(-3) === 'Sol' ? 1 : 2;
      if (/^(on|onBurgu|el|isaret|orta|yuzuk|serce|basparmak)/.test(ad)) return ad.slice(-3) === 'Sol' ? 3 : 4;
      return 0;
    }
    function destekKur() {
      const kume = {}, hv = new T.Vector3(), hm = new T.Matrix4(), sk = M.govde.skeleton;
      const L = [M.govde];
      if (M.ust[M.kit.ust]) L.push(M.ust[M.kit.ust]);
      if (M.alt[M.kit.alt]) L.push(M.alt[M.kit.alt]);
      L.forEach(function (m) {
        const g = m.geometry, P = g.attributes.position.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, ix = g.index.array, var0 = new Uint8Array(P.length / 3);
        for (let q = 0; q < ix.length; q++) {
          const i = ix[q];
          if (var0[i]) continue;
          var0[i] = 1;
          let wm = -1, bi = 0;
          for (let j = i * 4; j < i * 4 + 4; j++) if (sw[j] > wm) { wm = sw[j]; bi = si[j]; }
          hm.multiplyMatrices(sk.boneInverses[bi], m.bindMatrix);
          hv.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(hm);
          const Y = destekSinif(sk.bones[bi].name) ? YON26 : YON98, b = kume[bi] || (kume[bi] = Y.map(function () { return [-1e9, 0, 0, 0]; }));
          ucNokta(b, Y, hv.x, hv.y, hv.z);
        }
      });
      DEST = [];
      Object.keys(kume).forEach(function (bi) {
        const gor = {}, n = [];
        kume[bi].forEach(function (r) { const a = r[1].toFixed(3) + r[2].toFixed(3) + r[3].toFixed(3); if (r[0] > -1e8 && !gor[a]) { gor[a] = 1; n.push(r[1], r[2], r[3]); } });
        const k = sk.bones[bi];
        DEST.push({ k: k, s: destekSinif(k.name), n: n, diz: /^ba(Sol|Sag)$/.test(k.name), kol: /^kol(Sol|Sag)$/.test(k.name), el: destekSinif(k.name) > 2 && !/^(kol|on)/.test(k.name) });
        if (/^ay/.test(k.name)) AYN[k.name] = n;
      });
      if (M.sacM) {
        const p = M.sacM.geometry.attributes.position, b = YON98.map(function () { return [-1e9, 0, 0, 0]; }), n = [];
        for (let i = 0; i < p.count; i++) ucNokta(b, YON98, p.getX(i), p.getY(i), p.getZ(i));
        b.forEach(function (r) { n.push(r[1], r[2], r[3]); });
        DEST.push({ k: K.bas, s: 0, n: n, diz: false });
      }
    }
    const altY = [9, 9, 9, 9, 9, 9, 9], AYN = { aySol: [], aySag: [], ayParmakSol: [], ayParmakSag: [] };
    function altOlc() {
      for (let i = 0; i < 7; i++) altY[i] = 9;
      for (let i = 0; i < DEST.length; i++) {
        const d = DEST[i], e = d.k.matrixWorld.elements, n = d.n;
        let m = 9;
        for (let j = 0; j < n.length; j += 3) {
          if (d.diz && n[j + 1] < -0.24) continue;
          const y = e[1] * n[j] + e[5] * n[j + 1] + e[9] * n[j + 2] + e[13];
          if (y < m) m = y;
        }
        const s = d.diz ? 5 : (d.kol ? 6 : d.s);
        if (m < altY[s]) altY[s] = m;
      }
      return altY;
    }
    const BL1 = K.baSol.position.length(), BL2 = K.aySol.position.length(), AYH = 0.073, CIM = -0.002;
    const bA = new T.Vector3(), bE = new T.Vector3(), bH = new T.Vector3(), bS = new T.Vector3(), bY = new T.Vector3(), bP = new T.Vector3(), bU = new T.Vector3(), bF = new T.Vector3(), bX = new T.Vector3(), b1 = new T.Vector3(), b2 = new T.Vector3(), b3 = new T.Vector3(), bN = new T.Vector3(), nM = new T.Matrix4(), nN = new T.Matrix4(), qDz = new T.Quaternion(), qUy = new T.Quaternion();
    function satirAlt(q, n) {
      const e1 = 2 * (q.x * q.y + q.w * q.z), e5 = 1 - 2 * (q.x * q.x + q.z * q.z), e9 = 2 * (q.y * q.z - q.w * q.x);
      let m = 9;
      for (let i = 0; i < n.length; i += 3) { const y = e1 * n[i] + e5 * n[i + 1] + e9 * n[i + 2]; if (y < m) m = y; }
      return m;
    }
    function ayakAltY(ay, pa, taban) {
      b1.copy(K[pa].position).applyQuaternion(Wa[ay]);
      return taban + Math.min(satirAlt(Wa[ay], AYN[ay]), b1.y + satirAlt(Wa[pa], AYN[pa]));
    }
    function bacakOturt(y) {
      const uy = 'uy' + y, ba = 'ba' + y, ay = 'ay' + y, pa = 'ayParmak' + y, iu = PI[uy], ib = PI[ba], ia = PI[ay];
      bH.fromArray(G.kemik[iu][2]).applyQuaternion(PW[PI.kalca]).add(O.k.kalca.position);
      bA.fromArray(G.kemik[ib][2]).applyQuaternion(PW[iu]).add(bH).add(_v.fromArray(G.kemik[ia][2]).applyQuaternion(PW[ib]));
      _v.set(0, 1, 0).applyQuaternion(PW[ia]);
      bA.addScaledVector(_v, -0.075).multiplyScalar(1 / OLCEK).addScaledVector(_v, AYH);
      bP.set(0, 0, 1).applyQuaternion(PW[iu]);
      bS.copy(K[uy].position).applyQuaternion(Wa.kalca).add(K.kalca.position);
      const yr = yerY(CIM);
      let yO = 0, gO = 0, kal = 0, yAlt = NaN, yUst = NaN, eIyi = 1e9;
      for (let it = 0; it < 10; it++) {
        if (it === 9) { if ((kal > 0 ? kal : -0.4 * kal) <= eIyi) break; bA.copy(bE); }
        bY.copy(bA).sub(bS);
        const d = Math.max(0.3, Math.min(BL1 + BL2 - 0.0012, bY.length()));
        bY.normalize();
        bA.copy(bS).addScaledVector(bY, d);
        const ca = Math.max(-1, Math.min(1, (BL1 * BL1 + d * d - BL2 * BL2) / (2 * BL1 * d))), sa = Math.sqrt(1 - ca * ca);
        b2.copy(bP).addScaledVector(bY, -bP.dot(bY));
        if (b2.lengthSq() < 1e-5) b2.set(0, 0, 1).addScaledVector(bY, -bY.z);
        b2.normalize();
        bU.copy(bY).multiplyScalar(ca).addScaledVector(b2, sa);
        bF.copy(bY).multiplyScalar(d / BL2).addScaledVector(bU, -BL1 / BL2).normalize();
        const o = I.d[ba];
        o.buk = Math.acos(Math.max(-1, Math.min(1, bU.dot(bF)))) / D; o.don = 0;
        qDz.setFromAxisAngle(b3.set(1, 0, 0), o.buk * D);
        b1.set(0, -1, 0); bX.set(0, -1, 0).applyQuaternion(qDz);
        b3.crossVectors(b1, bX).normalize(); b2.crossVectors(b3, b1);
        nN.makeBasis(b1, b2, b3).transpose();
        b3.crossVectors(bU, bF).normalize(); b2.crossVectors(b3, bU);
        nM.makeBasis(bU, b2, b3).multiply(nN);
        qUy.setFromRotationMatrix(nM);
        Wa[uy].copy(Wa.kalca).multiply(dofAyarla(uy, qUy, Wa.kalca));
        I.E[ba].projeksiyon(o, I); I.E[ba].yap(o, _b, I);
        Wa[ba].copy(Wa[uy]).multiply(_b);
        Wa[ay].copy(Wa[ba]).multiply(dofAyarla(ay, Wh[ay], Wa[ba]));
        Wa[pa].copy(Wa[ay]).multiply(dofAyarla(pa, Wh[pa], Wa[ay]));
        bN.copy(K[ba].position).applyQuaternion(Wa[uy]).add(bS).add(b1.copy(K[ay].position).applyQuaternion(Wa[ba]));
        const ek = yr - ayakAltY(ay, pa, bN.y);
        kal = ek;
        if (it === 0 ? ek < 0.0008 : Math.abs(ek) < 0.0008) { kal = 0; break; }
        if (it === 9) break;
        const mal = ek > 0 ? ek : -0.4 * ek;
        if (mal < eIyi) { eIyi = mal; bE.copy(bA); } else if (it > 1 && yUst !== yUst && ek > eIyi + 0.01) { it = 8; continue; }
        let a = ek;
        if (it > 0 && Math.abs(gO - ek) > 1e-5) a = ek * (bA.y - yO) / (gO - ek);
        if (a * ek <= 0) a = ek;
        yO = bA.y; gO = ek;
        if (ek > 0) yAlt = bA.y; else yUst = bA.y;
        bA.y += Math.max(-0.06, Math.min(0.06, a));
        if (yAlt === yAlt && yUst === yUst && (bA.y - yAlt) * (bA.y - yUst) >= 0) bA.y = (yAlt + yUst) * 0.5;
      }
      for (let it = 0; it < 3 && kal > 0.002 && I.d[ba].buk > 130; it++) {
        const o = I.d[ay];
        o.buk = Math.min(20, o.buk + kal / 0.0026);
        I.E[ay].yap(o, _b, I); Wa[ay].copy(Wa[ba]).multiply(_b);
        I.E[pa].yap(I.d[pa], _b, I); Wa[pa].copy(Wa[ay]).multiply(_b);
        kal = yr - ayakAltY(ay, pa, bN.y);
      }
    }
    const kS = new T.Vector3(), kW = new T.Vector3(), kP = new T.Vector3(), kQ = new T.Quaternion();
    const EY0 = new Float64Array(900), EH0 = new Float64Array(900);
    let elN = 0;
    function elAlt(a) {
      const c = Math.cos(a), s = Math.sin(a);
      let m = 9;
      for (let i = 0; i < elN; i++) { const y = EY0[i] * c + EH0[i] * s; if (y < m) m = y; }
      return m;
    }
    function elYatir(i) {
      const y = KOL2[i].y, hw = K['el' + y].matrixWorld.elements[13];
      if (hw > 0.27) return false;
      tMi.copy(I.kok.matrixWorld).invert();
      modelKonum(K['el' + y], kW);
      kQ.copy(Wa['el' + y]);
      _u.set(0, -1, 0).applyQuaternion(kQ);
      if (_u.y > 0.1) return false;
      _w.set(y === 'Sol' ? 1 : -1, 0, 0).applyQuaternion(kQ).multiplyScalar(1.5 * _u.y * _u.y);
      let hx = _u.x + _w.x, hz = _u.z + _w.z;
      const b = Math.sqrt(hx * hx + hz * hz);
      if (b < 1e-3) return false;
      hx /= b; hz /= b;
      const c = Math.max(0, hw) / 0.2, fm = c < 0.6 ? Math.asin(c) : Math.PI / 2 - Math.max(0, 1.24 * (1.35 - c)), f0 = Math.atan2(-_u.y, _u.x * hx + _u.z * hz);
      let a1 = Math.max(0, f0 - fm);
      const al = yerY(CIM) - kW.y;
      elN = 0;
      for (let q = 0; q < DEST.length; q++) {
        const d = DEST[q];
        if (!d.el || d.s !== 3 + i) continue;
        const e = tM.multiplyMatrices(tMi, d.k.matrixWorld).elements, n = d.n;
        for (let g = 0; g < n.length; g += 3) {
          EY0[elN] = e[1] * n[g] + e[5] * n[g + 1] + e[9] * n[g + 2] + e[13] - kW.y;
          EH0[elN] = (e[0] * n[g] + e[4] * n[g + 1] + e[8] * n[g + 2] + e[12] - kW.x) * hx + (e[2] * n[g] + e[6] * n[g + 1] + e[10] * n[g + 2] + e[14] - kW.z) * hz;
          elN++;
        }
      }
      if (elAlt(a1) < al) {
        let a = a1, z = Math.max(a1, f0 + 0.1);
        if (elAlt(z) < al) a1 = z;
        else { for (let g = 0; g < 8; g++) { const o = (a + z) * 0.5; if (elAlt(o) < al) a = o; else z = o; } a1 = z; }
      }
      if (a1 < 0.004) return false;
      _w.set(-hz, 0, hx);
      kQ.premultiply(_q.setFromAxisAngle(_w, a1));
      bilekKoy(y, kQ, Wa['on' + y], kolKopya(KS0[y], KS2[y]), 0);
      return true;
    }
    function kolKaldir(i, ek, st) {
      const k = KOL2[i], y = k.y;
      tMi.copy(I.kok.matrixWorld).invert();
      modelKonum(K['kol' + y], kS); modelKonum(K['el' + y], kW); modelKonum(K['on' + y], kP);
      kP.sub(tG.copy(kS).add(kW).multiplyScalar(0.5));
      kQ.copy(Wa['el' + y]);
      kW.y += ek / OLCEK;
      kolCoz(k, kS, kW, kQ, kP, kolKopya(st[y], KS2[y]), 0, 0.05);
    }
    function govdeAltY() { return Math.min(altY[0], altY[5], TUT.a ? 9 : altY[6]); }
    function oturt() {
      if (!DEST) destekKur();
      bacakOturt('Sol'); bacakOturt('Sag');
      I.guncelle();
      kap.updateMatrixWorld(true);
      altOlc();
      let gv = govdeAltY();
      if (gv < CIM) {
        K.kalca.position.y += (CIM - gv) / OLCEK;
        bacakOturt('Sol'); bacakOturt('Sag');
        I.guncelle();
        kap.updateMatrixWorld(true);
        altOlc();
        gv = govdeAltY();
        for (let t = 0; t < 3 && gv < CIM - 0.003; t++) {
          K.kalca.position.y += (CIM - gv) / OLCEK;
          bacakOturt('Sol'); bacakOturt('Sag');
          I.guncelle();
          kap.updateMatrixWorld(true);
          altOlc();
          gv = govdeAltY();
        }
      }
      if (TUT.a) return;
      tMi.copy(I.kok.matrixWorld).invert();
      for (let i = 0; i < 2; i++) { const k = KOL2[i]; k.F.copy(Wa['el' + k.y]); modelKonum(K['el' + k.y], k.V); }
      bSon = true;
      const y0 = elYatir(0), y1 = elYatir(1), y2 = bilekSon();
      if (y0 || y1 || y2) { I.guncelle(); kap.updateMatrixWorld(true); altOlc(); }
      for (let t = 0; t < 3; t++) {
        let oldu = false;
        for (let i = 0; i < 2; i++) if (altY[3 + i] < CIM) { kolKaldir(i, CIM - altY[3 + i] + 0.0005, KS0); oldu = true; }
        if (!oldu) break;
        I.guncelle();
        kap.updateMatrixWorld(true);
        altOlc();
      }
      bSon = false;
      bilekYaz();
    }
    O.enAlt = function (maske, hazir) {
      if (!hazir) {
        O.esitle(true);
        if (!DEST) destekKur();
        kap.updateMatrixWorld(true);
        altOlc();
      }
      let y = 9;
      for (let i = 0; i < 5; i++) if ((maske === undefined || (maske >> i) & 1) && altY[i] < y) y = altY[i];
      if (maske === undefined || maske & 1) y = Math.min(y, altY[5], altY[6]);
      if (maske & 32) y = Math.min(y, altY[0], altY[6]);
      return y;
    };

    let gorunurSon = null;
    O.esitle = function (ham, dt) {
      adim = dt ? Math.min(4, dt * 60) : 0;
      const gor = O.kok.visible;
      if (gor !== gorunurSon) { kap.visible = gor; gorunurSon = gor; }
      if (!gor) return;
      kap.position.copy(O.kok.position);
      kap.quaternion.copy(O.kok.quaternion);
      kap.scale.copy(O.kok.scale);
      pnDunya();
      for (let i = 0; i < PK.length; i++) PD[i].copy(PW[i]).multiply(PW0i[i]);
      Wa.kalca.copy(PD[PI.kalca]).multiply(W0.kalca);
      K.kalca.quaternion.copy(Wa.kalca);
      _v.copy(pnKalcaOrta).applyQuaternion(PW[PI.kalca]).add(O.k.kalca.position).multiplyScalar(1 / OLCEK);
      _w.copy(kalcaOrta).applyQuaternion(Wa.kalca);
      K.kalca.position.copy(_v).sub(_w);
      for (let n = 0; n < ZINCIR.length; n++) {
        const z = ZINCIR[n], ad = z[0], eb = Wa[z[1]];
        if (z[2]) Wh[ad].copy(PD[PI[z[2]]]).multiply(W0[ad]);
        else Wh[ad].copy(PD[PI.govde]).slerp(_c.copy(PD[PI.gogus]), 0.5).multiply(W0[ad]);
        if (ham === true && (z[3] === 'kol' || z[3] === 'dirsek' || z[3] === 'bilek')) continue;
        if (z[3] === 'kol') {
          const y = ad.slice(3), m = KM[y];
          pnYon(ad, _v); pnYon('on' + y, _w);
          const buk = Math.acos(kis(_v.dot(_w), -1, 1)) / D;
          _a.copy(eb).invert();
          kE.copy(_v).applyQuaternion(_a).multiplyScalar(m.L0);
          kH.copy(_w).applyQuaternion(_a).multiplyScalar(m.L1).add(kE);
          _c.copy(_a).multiply(Wh[ad]);
          kolKoy(y, eb, _c, buk, KS0[y], 1);
          continue;
        }
        if (z[3] === 'dirsek') continue;
        if (z[3] === 'diz') {
          const ust = 'uy' + ad.slice(2);
          pnYon(ust, _v); pnYon(ad, _w);
          const aci = Math.acos(Math.max(-1, Math.min(1, _v.dot(_w)))) / D;
          const d = I.d[ad];
          d.buk = aci;
          if ('don' in d) d.don = 0;
          I.E[ad].projeksiyon(d, I);
          I.E[ad].yap(d, _b, I);
          Wa[ad].copy(eb).multiply(_b);
          continue;
        }
        if (z[3] === 'bilek') { bilekKoy(ad.slice(2), Wh[ad], eb, KS0[ad.slice(2)], 1); continue; }
        Wa[ad].copy(eb).multiply(dofAyarla(ad, Wh[ad], eb));
      }
      if (ham === true) { I.guncelle(); return; }
      oturt();
      if (TUT.a) tutusCoz();
    };

    const TR = (PN.TOP_R || 0.11) / OLCEK, TUTUS = new T.Vector3(0, -0.03, 0.3);
    const TUT = O.tutus = { a: false, ilk: false, t: 0, b0: new T.Vector3(), q0: new T.Quaternion(), p: new T.Vector3(), mesh: null };
    const KB1 = K.onSol.position.length(), KB2 = K.onBurguSol.position.length() + K.elSol.position.length();
    const AVK = 0.024, AVB = 0.078;
    const KOL2 = ['Sol', 'Sag'].map(function (y, i) {
      return { y: y, s: i ? -1 : 1, W: new T.Vector3(), Q: new T.Quaternion(), P: new T.Vector3(), F: new T.Quaternion(), V: new T.Vector3(), T: 0 };
    });
    const KAVRA = { isaret: [30, 20, 12, 6], orta: [32, 22, 12, 0], yuzuk: [32, 22, 12, 5], serce: [32, 22, 12, 12] };
    const tMi = new T.Matrix4(), tM = new T.Matrix4(), tB = new T.Vector3(), tG = new T.Vector3(), tC = new T.Vector3(), tS = new T.Vector3(), tn = new T.Vector3(), tt = new T.Vector3(), tf = new T.Vector3(), tp = new T.Vector3(), tW = new T.Vector3(), tQ = new T.Quaternion(), tq = new T.Quaternion(), tH = new T.Vector3();
    const dY = new T.Vector3(), dU = new T.Vector3(), dF = new T.Vector3(), dP = new T.Vector3(), dX = new T.Vector3(), a1 = new T.Vector3(), a2 = new T.Vector3(), a3 = new T.Vector3(), mA = new T.Matrix4(), mB = new T.Matrix4(), qOn = new T.Quaternion(), qK = new T.Quaternion();
    function yum(u) { u = u < 0 ? 0 : (u > 1 ? 1 : u); return u * u * (3 - 2 * u); }
    function yerY(h) { return (h - kap.position.y) / OLCEK; }
    function modelKonum(k, out) { return out.setFromMatrixPosition(tM.multiplyMatrices(tMi, k.matrixWorld)); }
    function parmakKavra(w) {
      const P = ELDIVEN;
      KOL2.forEach(function (k) {
        Object.keys(KAVRA).forEach(function (p) {
          for (let j = 1; j <= 3; j++) { const d = I.d[p + j + k.y]; d.buk = P[p][j - 1] + (KAVRA[p][j - 1] - P[p][j - 1]) * w; }
          if (p !== 'orta') I.d[p + '1' + k.y].yana = KAVRA[p][3] * w;
        });
        const b = I.d['basparmak1' + k.y]; b.pal = 26 * w; b.rad = 26 * w;
        I.d['basparmak2' + k.y].buk = 12 * w; I.d['basparmak3' + k.y].buk = 14 * w;
      });
    }
    let dirHiz = 1;
    function kolCoz(k, S, W, Q, P, st, lim, dy) {
      const y = k.y;
      dY.copy(W).sub(S);
      let d = dY.length();
      dY.multiplyScalar(1 / Math.max(1e-5, d));
      d = Math.max(0.166, Math.min(KB1 + KB2 - 0.006, d));
      const ca = Math.max(-1, Math.min(1, (KB1 * KB1 + d * d - KB2 * KB2) / (2 * KB1 * d))), sa = Math.sqrt(1 - ca * ca);
      dP.copy(P).addScaledVector(dY, -P.dot(dY));
      if (dP.lengthSq() < 1e-5) dP.set(0, -1, 0).addScaledVector(dY, dY.y);
      dP.normalize();
      const c0 = S.y + dY.y * ca * KB1, c1 = dP.y * sa * KB1;
      a3.crossVectors(dY, dP);
      const c2 = a3.y * sa * KB1, ge = yerY(dy || 0.075) - c0, bo = Math.sqrt(c1 * c1 + c2 * c2), yk = c1 < ge && bo > 1e-4;
      let f0 = 0, ac = Math.PI, fi = 0;
      if (yk) { f0 = Math.atan2(c2, c1); ac = ge >= bo ? 0 : Math.acos(Math.max(-1, ge / bo)); fi = f0 - (f0 > 0 ? ac : -ac); }
      if (st.k) {
        a1.copy(st.e).applyQuaternion(Wa.gogus); a1.addScaledVector(dY, -a1.dot(dY));
        if (a1.lengthSq() > 0.01) {
          const fe = Math.atan2(a1.dot(a3), a1.dot(dP)), Lf = lim * (0.32 + 0.5 * (1 - sa)) * adim * dirHiz;
          if (yk) {
            const r = kis(sarAci(fe - f0), -ac, ac), ters = fi > f0 ? -ac : ac;
            let h = fi - f0;
            if (Math.abs(ters - r) + 0.9 < Math.abs(h - r) && Math.abs(f0 + ters) < Math.abs(fi) + 0.7) h = ters;
            fi = f0 + r + kis(h - r, -Lf, Lf);
          } else fi = fe - kis(fe, -Lf, Lf);
        }
      }
      if (fi !== 0) dP.multiplyScalar(Math.cos(fi)).addScaledVector(a3, Math.sin(fi)).normalize();
      if (st.k) st.e.copy(dP).applyQuaternion(_a.copy(Wa.gogus).invert());
      dU.copy(dY).multiplyScalar(ca).addScaledVector(dP, sa);
      dF.copy(dY).multiplyScalar(d / KB2).addScaledVector(dU, -KB1 / KB2).normalize();
      kb.buk = kis(Math.acos(Math.max(-1, Math.min(1, dU.dot(dF)))) / D, 0, 145);
      const buk = kb.buk;
      I.E['on' + y].yap(kb, qOn, I);
      a1.set(0, -1, 0); dX.set(0, -1, 0).applyQuaternion(qOn);
      a3.crossVectors(a1, dX).normalize(); a2.crossVectors(a3, a1);
      mA.makeBasis(a1, a2, a3);
      a3.crossVectors(dP, dY).normalize(); a2.crossVectors(a3, dU);
      mB.makeBasis(dU, a2, a3).multiply(mA.transpose());
      qK.setFromRotationMatrix(mB);
      _a.copy(Wa.gogus).invert();
      kE.copy(dU).multiplyScalar(KB1).applyQuaternion(_a);
      kH.copy(dY).multiplyScalar(d).applyQuaternion(_a);
      _c.copy(_a).multiply(qK);
      kolKoy(y, Wa.gogus, _c, buk, st, lim);
      bilekKoy(y, Q, Wa['on' + y], st, lim);
    }
    function tutusCoz() {
      kap.updateMatrixWorld(true);
      tMi.copy(I.kok.matrixWorld).invert();
      const fark = 1 - yum(TUT.t / 0.15), w = yum(TUT.t / 0.13), s = yum((TUT.t - 0.06) / (0.3 + 0.4 * TUT.b0.distanceTo(TUTUS))), gq = Wa.gogus;
      modelKonum(K.gogus, tG);
      tB.copy(TUT.b0).lerp(TUTUS, s);
      modelKonum(K.bas, tH).sub(tG).applyQuaternion(tq.copy(gq).invert());
      tH.y += 0.09; tH.z += 0.02;
      tp.copy(tB).sub(tH);
      const bu = tp.length(), en = TR + 0.125;
      if (bu < en) { tp.z += (en - bu) * 1.5 + 0.02; tB.copy(tH).addScaledVector(tp.normalize(), en); }
      const uzak = yum((tB.distanceTo(TUTUS) - 0.05) / 0.5);
      tC.copy(tB).applyQuaternion(gq).add(tG);
      tC.y = Math.max(tC.y, yerY(0.128));
      KOL2.forEach(function (k) {
        modelKonum(K['kol' + k.y], tS);
        const dy = tC.y - tS.y, h2 = (TR + 0.1) * (TR + 0.1) - dy * dy, dx = tC.x - tS.x, dz = tC.z - tS.z, d = Math.sqrt(dx * dx + dz * dz);
        if (h2 <= d * d || d < 1e-3) return;
        const it = (Math.sqrt(h2) / d - 1) * w;
        tC.x += dx * it; tC.z += dz * it;
      });
      TUT.p.copy(tC).applyMatrix4(I.kok.matrixWorld);
      KOL2.forEach(function (k) {
        modelKonum(K['el' + k.y], k.W); k.Q.copy(Wa['el' + k.y]);
        if (fark > 0) { k.Q.multiply(_a.set(0, 0, 0, 1).slerp(k.F, fark)); k.W.addScaledVector(k.V, fark); }
        modelKonum(K['on' + k.y], k.P); modelKonum(K['kol' + k.y], tS);
        k.P.sub(tS.add(k.W).multiplyScalar(0.5)).normalize();
        if (TUT.ilk) { KS1[k.y].k = true; KS1[k.y].e.copy(k.P).applyQuaternion(tq.copy(gq).invert()); k.T = 0; }
      });
      TUT.ilk = false;
      parmakKavra(w);
      dirHiz = 0.25 + 0.45 * yum(TUT.t / 0.15);
      for (let gec = 0; gec < 2; gec++) {
        KOL2.forEach(function (k) {
          const z = k.s;
          modelKonum(K['kol' + k.y], tS);
          tn.set(z * (0.8 + 0.02 * uzak), z * 0.16 * (1 - uzak) - 0.14, 0.56 - 1.08 * uzak).normalize().applyQuaternion(gq);
          const ny = Math.min(0.9, (yerY(0.03) - tC.y) / (TR + AVK));
          if (tn.y < ny) { const yt = Math.sqrt((1 - ny * ny) / Math.max(1e-6, tn.x * tn.x + tn.z * tn.z)); tn.set(tn.x * yt, ny, tn.z * yt); }
          tp.set(z * (0.36 + 0.14 * uzak), -0.86 + 0.26 * uzak, -0.3 + 0.8 * uzak).applyQuaternion(gq);
          tf.copy(tC).addScaledVector(tn, TR).sub(tS).normalize();
          for (let it = 0; it < 3; it++) {
            tt.set(-z * 0.35 * (1 - uzak), 0.7, 0.35 * (1 - uzak)).applyQuaternion(gq).multiplyScalar(0.55).add(tf);
            tt.addScaledVector(tn, -tt.dot(tn)).normalize();
            tW.copy(tC).addScaledVector(tn, TR + AVK).addScaledVector(tt, -AVB);
            dY.copy(tW).sub(tS);
            const d = Math.max(0.166, Math.min(KB1 + KB2 - 0.006, dY.length())); dY.normalize();
            const ca = (KB1 * KB1 + d * d - KB2 * KB2) / (2 * KB1 * d);
            dP.copy(tp).addScaledVector(dY, -tp.dot(dY)).normalize();
            tf.copy(dY).multiplyScalar(d).addScaledVector(dY, -KB1 * ca).addScaledVector(dP, -KB1 * Math.sqrt(Math.max(0, 1 - ca * ca))).normalize();
          }
          a1.copy(tn).multiplyScalar(z); a2.copy(tt).negate(); a3.crossVectors(a1, a2);
          tQ.setFromRotationMatrix(mA.makeBasis(a1, a2, a3));
          tW.y = Math.max(tW.y, yerY(0.045));
          if (!k.T) k.T = kis(0.08 + 0.35 * tW.distanceTo(k.W), 0.1, 0.26);
          const wk = yum(TUT.t / k.T);
          tW.lerp(k.W, 1 - wk); tq.copy(k.Q).slerp(tQ, wk);
          kolCoz(k, tS, tW, tq, tp, KS1[k.y], 0.5);
        });
        I.guncelle();
        kap.updateMatrixWorld(true);
      }
      dirHiz = 1;
      altOlc();
      for (let q = 0; q < 3 && (altY[3] < CIM - 0.001 || altY[4] < CIM - 0.001); q++) {
        for (let i = 0; i < 2; i++) if (altY[3 + i] < CIM) kolKaldir(i, CIM - altY[3 + i] + 0.001, KS1);
        I.guncelle();
        kap.updateMatrixWorld(true);
        altOlc();
      }
      bilekYaz();
      if (TUT.mesh) {
        TUT.mesh.position.copy(TUT.p);
        K.gogus.getWorldQuaternion(tq);
        TUT.mesh.quaternion.copy(tq).multiply(TUT.q0);
      }
    }
    O.tutusBasla = function (p, mesh) {
      TUT.a = false;
      O.esitle();
      kap.updateMatrixWorld(true);
      TUT.b0.copy(p).applyMatrix4(tM.copy(K.gogus.matrixWorld).invert());
      K.gogus.getWorldQuaternion(tq);
      TUT.q0.copy(tq).invert().multiply(mesh.quaternion);
      TUT.p.copy(p); TUT.mesh = mesh; TUT.t = 0;
      TUT.a = TUT.ilk = true;
      ['Sol', 'Sag'].forEach(function (y) {
        const st = kolKopya(KS0[y], KS1[y]), dk = I.d['kol' + y], de = I.d['el' + y];
        st.x[0] = dk.one; st.x[1] = dk.yana; st.x[2] = dk.don; st.x[3] = I.d['on' + y].buk;
        st.p = I.d['onBurgu' + y].pron; st.b = de.buk; st.s = de.sap; st.hb.copy(Wa['on' + y]).invert().multiply(Wa['el' + y]);
      });
      tMi.copy(I.kok.matrixWorld).invert();
      KOL2.forEach(function (k) {
        k.F.copy(_a.copy(k.F).invert().multiply(Wa['el' + k.y]));
        modelKonum(K['el' + k.y], tS); k.V.copy(tS.sub(k.V));
      });
    };
    O.tutusBitir = function () {
      if (!TUT.a) return;
      TUT.a = false; TUT.mesh = null;
      parmakKavra(0);
    };
    const eskiGiydir = O.giydir;
    O.giydir = function (kit) {
      eskiGiydir(kit);
      M.giydir(PN.insanKit(kit));
      parmakKur(!!kit.kaleci);
      DEST = null;
    };
    O.insan = M;
    listeler.push(O);
    return O;
  };

  PN.kumasDt = 0;
  const bekler = [], kalcaY = new T.Vector3(), gorusM = new T.Matrix4(), gorus = new T.Frustum(), govdeK = new T.Sphere(new T.Vector3(), 1.35);
  let kareNo = 0, sureT = 0, sureN = 0, yavas = false;
  PN.insanEsitle = function () {
    const t0 = performance.now(), dt = Math.min(0.066, PN.kumasDt), kam = PN.stadyum && PN.stadyum.camera;
    PN.kumasDt = 0;
    kareNo++;
    if (kam) { kam.updateMatrixWorld(); gorus.setFromProjectionMatrix(gorusM.multiplyMatrices(kam.projectionMatrix, gorusM.copy(kam.matrixWorld).invert())); }
    for (let i = 0; i < listeler.length; i++) {
      const O = listeler[i];
      O.esitle(false, dt);
      if (!O.kok.visible) continue;
      const b = bekler[i] || (bekler[i] = { dt: 0, gizli: false });
      b.dt = Math.min(0.066, b.dt + dt);
      let kaba = 0;
      O.insan.iskelet.kemik.kalca.getWorldPosition(kalcaY);
      if (kam) {
        govdeK.center.copy(kalcaY);
        if (!gorus.intersectsSphere(govdeK)) { b.gizli = true; continue; }
        if (kalcaY.distanceTo(kam.position) * Math.tan(kam.fov * Math.PI / 360) > 3.2) kaba = 2;
      }
      if (yavas && !kaba) kaba = 1;
      if (b.gizli) { b.gizli = false; O.insan.kumasTaze(); } else if (kaba && dt > 0 && kalcaY.y > 0.55 && (kareNo + i) % 2) continue;
      O.insan.kumasIlerlet(b.dt, kaba);
      b.dt = 0;
    }
    sureT += performance.now() - t0;
    if (++sureN >= 60) { yavas = sureT / sureN > (yavas ? 2.6 : 6.5); sureT = sureN = 0; }
    PN.kumasYavas = yavas;
  };
  const eskiStadyum = PN.Stadyum;
  PN.Stadyum = function (kanvas) {
    const S = eskiStadyum(kanvas);
    PN.stadyum = S;
    if (S && S.render) {
      const r = S.render;
      S.render = function () { PN.insanEsitle(); r.apply(S, arguments); };
    }
    return S;
  };
})();
