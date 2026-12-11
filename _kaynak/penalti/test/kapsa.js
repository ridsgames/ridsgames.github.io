(function () {
  const T = THREE;
  PN.maxAni = 1;
  const sc = new T.Scene();
  const takim = PN.takim('tr');
  const O = PN.Oyuncu(sc);
  O.giydir(PN.kaleciKit(takim));
  const K = PN.Kaleci(O);
  const KZ = 0.37, R = 0.11, dt = 1 / 60, NS = 8;
  const A = new T.Vector3(), Bv = new T.Vector3(), P = new T.Vector3(), D = new T.Vector3(), E = new T.Vector3();
  function uzak(p, a, b) {
    D.subVectors(b, a); E.subVectors(p, a);
    const l = D.lengthSq(); let t = l > 0 ? E.dot(D) / l : 0; t = Math.max(0, Math.min(1, t));
    return E.sub(D.multiplyScalar(t)).length();
  }
  function kopya(k) { return k.map(function (c) { return { a: c.a.clone(), b: c.b.clone(), r: c.r, tur: c.tur }; }); }
  function dene(tx, ty, varis, bx, by, hz) {
    K.yerles(0, 0.25);
    for (let i = 0; i < 20; i++) K.guncelle(dt);
    K.hazirlan();
    for (let i = 0; i < 40; i++) K.guncelle(dt);
    O.kok.updateMatrixWorld(true);
    const v = hz || 22, z0 = KZ + v * varis;
    let k0 = kopya(O.kapsuller());
    if (window.UZ !== false && K.topGel) K.topGel(bx, by, varis);
    K.atla(tx, ty, varis);
    const nf = Math.ceil((varis + 0.3) / dt);
    for (let f = 0; f < nf; f++) {
      K.guncelle(dt);
      O.kok.updateMatrixWorld(true);
      const k1 = O.kapsuller();
      for (let s = 1; s <= NS; s++) {
        const tt = (f + s / NS) * dt, bz = z0 - v * tt;
        if (bz < KZ - 0.6) return '';
        P.set(bx, by, bz);
        const w = s / NS;
        for (let i = 0; i < k1.length; i++) {
          A.lerpVectors(k0[i].a, k1[i].a, w); Bv.lerpVectors(k0[i].b, k1[i].b, w);
          if (uzak(P, A, Bv) < k1[i].r + R) return k1[i].tur;
        }
      }
      k0 = kopya(k1);
    }
    return '';
  }
  function iz(tx, ty, varis) {
    K.yerles(0, 0.25);
    for (let i = 0; i < 20; i++) K.guncelle(dt);
    K.hazirlan();
    for (let i = 0; i < 40; i++) K.guncelle(dt);
    K.atla(tx, ty, varis);
    const o = [];
    const nf = Math.round(varis / dt);
    const H = new T.Vector3(), L = new T.Vector3();
    for (let f = 1; f <= nf + 6; f++) {
      K.guncelle(dt);
      O.kok.updateMatrixWorld(true);
      if (f % 3 === 0 || f === nf) {
        O.elOrta(H); O.nokta('kalca', 0, 0, 0, L);
        o.push([+(f * dt).toFixed(3), K.durum, H.x.toFixed(2), H.y.toFixed(2), H.z.toFixed(2), 'kalca', L.x.toFixed(2), L.y.toFixed(2)].join(' '));
      }
    }
    return o;
  }
  window.iz = iz;
  window.kapDok = function () {
    O.kok.updateMatrixWorld(true);
    const H = new T.Vector3(); O.elOrta(H);
    return ['el ' + H.x.toFixed(2) + ',' + H.y.toFixed(2) + ',' + H.z.toFixed(2)].concat(O.kapsuller().map(function (c) { return c.tur + ' r' + c.r.toFixed(2) + ' a ' + c.a.x.toFixed(2) + ',' + c.a.y.toFixed(2) + ',' + c.a.z.toFixed(2) + ' b ' + c.b.x.toFixed(2) + ',' + c.b.y.toFixed(2) + ',' + c.b.z.toFixed(2); }));
  };
  window.dene = dene;
  window.hazir = true;
})();
