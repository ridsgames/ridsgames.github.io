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
    function dofAyarla(ad, hedef, ebeveynQ) {
      const e = I.E[ad], d = I.d[ad];
      _a.copy(ebeveynQ).invert().multiply(hedef);
      e.coz(_a, d, onceki[ad], I);
      e.projeksiyon(d, I);
      Object.assign(onceki[ad], d);
      e.yap(d, _b, I);
      return _b;
    }
    const COCUK = {};
    G.kemik.forEach(function (x, i) { if (x[1] >= 0 && COCUK[x[1]] === undefined) COCUK[x[1]] = i; });
    function pnYon(ad, out) {
      const i = PI[ad], c = COCUK[i];
      return out.fromArray(G.kemik[c][2]).normalize().applyQuaternion(PW[i]);
    }

    let gorunurSon = null;
    O.esitle = function () {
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
        if (z[3] === 'dirsek' || z[3] === 'diz') {
          const ust = ad.slice(0, 2) === 'on' ? 'kol' + ad.slice(2) : 'uy' + ad.slice(2);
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
        if (z[3] === 'bilek') {
          const y = ad.slice(2), s = y === 'Sol' ? 1 : -1;
          _a.copy(eb).invert().multiply(Wh[ad]);
          const ob = I.d['onBurgu' + y];
          let pr = -s * yardim.burguAci(_a, EY);
          while (pr > 180) pr -= 360;
          while (pr < -180) pr += 360;
          ob.pron = pr;
          I.E['onBurgu' + y].projeksiyon(ob, I);
          I.E['onBurgu' + y].yap(ob, _b, I);
          Wa['onBurgu' + y].copy(eb).multiply(_b);
          Wa[ad].copy(Wa['onBurgu' + y]).multiply(dofAyarla(ad, Wh[ad], Wa['onBurgu' + y]));
          continue;
        }
        Wa[ad].copy(eb).multiply(dofAyarla(ad, Wh[ad], eb));
      }
      I.guncelle();
    };
    const eskiGiydir = O.giydir;
    O.giydir = function (kit) {
      eskiGiydir(kit);
      M.giydir(PN.insanKit(kit));
      parmakKur(!!kit.kaleci);
    };
    O.insan = M;
    listeler.push(O);
    return O;
  };

  PN.kumasDt = 0;
  PN.insanEsitle = function () {
    const dt = Math.min(0.066, PN.kumasDt);
    PN.kumasDt = 0;
    for (let i = 0; i < listeler.length; i++) {
      const O = listeler[i];
      O.esitle();
      if (O.kok.visible) O.insan.kumasIlerlet(dt);
    }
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
