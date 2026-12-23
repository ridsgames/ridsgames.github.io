'use strict';
(function () {
  const T = window.THREE, PN = window.PN, G = PN.GOVDE;
  const KEMIK = ['kalca', 'govde', 'boyun', 'bas', 'kolSol', 'kolSag', 'onSol', 'onSag', 'uySol', 'uySag', 'baSol', 'baSag', 'aySol', 'aySag', 'gogus', 'omuzSol', 'omuzSag', 'elSol', 'elSag', 'parmakSol', 'parmakSag'];
  const PL = 66, KALCA_Y = G.kemik[0][2][1];
  const YER = {};
  KEMIK.forEach(function (ad, i) { YER[ad] = i < 14 ? i * 3 : 45 + (i - 14) * 3; });
  PN.KEMIK = KEMIK; PN.POZ_UZ = PL; PN.KALCA_Y = KALCA_Y; PN.POZ_YER = YER;

  function yeniPoz() { return new Float32Array(PL); }
  function pz(o) {
    const p = yeniPoz();
    if (o) {
      KEMIK.forEach(function (ad) { const r = o[ad]; if (r) { const j = YER[ad]; p[j] = r[0] || 0; p[j + 1] = r[1] || 0; p[j + 2] = r[2] || 0; } });
      if (o.k) { p[42] = o.k[0] || 0; p[43] = o.k[1] || 0; p[44] = o.k[2] || 0; }
    }
    return p;
  }
  function karistir(a, b, t, out) {
    out = out || yeniPoz();
    for (let j = 0; j < PL; j++) out[j] = a[j] + (b[j] - a[j]) * t;
    return out;
  }
  function ekle(a, b, k, out) {
    out = out || yeniPoz();
    for (let j = 0; j < PL; j++) out[j] = a[j] + b[j] * k;
    return out;
  }
  function yumusak(u) { u = u < 0 ? 0 : (u > 1 ? 1 : u); return u * u * (3 - 2 * u); }
  PN.yeniPoz = yeniPoz; PN.pz = pz; PN.karistir = karistir; PN.pozEkle = ekle; PN.yumusak = yumusak;

  PN.Iz = function (anahtar) {
    const n = anahtar.length, ts = [], ps = [], ms = [];
    for (let i = 0; i < n; i++) { ts.push(anahtar[i][0]); ps.push(anahtar[i][1]); }
    for (let i = 0; i < n; i++) {
      const m = yeniPoz();
      if (i > 0 && i < n - 1 && !anahtar[i][2]) {
        const d = ts[i + 1] - ts[i - 1];
        for (let j = 0; j < PL; j++) m[j] = (ps[i + 1][j] - ps[i - 1][j]) / d;
      }
      ms.push(m);
    }
    const f = function (t, out) {
      out = out || yeniPoz();
      if (t <= ts[0]) { out.set(ps[0]); return out; }
      if (t >= ts[n - 1]) { out.set(ps[n - 1]); return out; }
      let i = 1;
      while (ts[i] < t) i++;
      const d = ts[i] - ts[i - 1], u = (t - ts[i - 1]) / d, u2 = u * u, u3 = u2 * u;
      const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
      const a = ps[i - 1], b = ps[i], ma = ms[i - 1], mb = ms[i];
      for (let j = 0; j < PL; j++) out[j] = h00 * a[j] + h10 * d * ma[j] + h01 * b[j] + h11 * d * mb[j];
      return out;
    };
    f.son = ts[n - 1];
    return f;
  };

  PN.Oyuncu = function (sahne) {
    const O = {}, k = {};
    const kok = new T.Group(); sahne.add(kok);
    const kemikler = G.kemik.map(function (d) { const b = new T.Bone(); b.name = d[0]; b.position.set(d[2][0], d[2][1], d[2][2]); k[d[0]] = b; return b; });
    G.kemik.forEach(function (d, i) { (d[1] < 0 ? kok : kemikler[d[1]]).add(kemikler[i]); });
    Object.keys(G.apoz).forEach(function (ad) { const r = G.apoz[ad]; k[ad].rotation.set(r[0], r[1], r[2]); });
    kok.updateMatrixWorld(true);
    O.kok = kok; O.k = k;
    O.giydir = function (kit) { O.kit = kit; };
    const son = yeniPoz(), _e = new T.Euler(), _q = new T.Quaternion(), _d = new T.Vector3();
    O.son = son;
    function kol(ad, omuz, sd, p) {
      const j = YER[ad], jo = YER[omuz];
      _e.set(p[j], p[j + 1], p[j + 2]);
      _q.setFromEuler(_e);
      _d.set(0, -1, 0).applyQuaternion(_q);
      const u = yumusak((_d.y + 0.25) / 1.15);
      k[omuz].rotation.set(p[jo], p[jo + 1], p[jo + 2] + sd * 0.3 * u);
      k[ad].quaternion.copy(k[omuz].quaternion).invert().multiply(_q);
    }
    function dondur(ad, p) { const j = YER[ad]; k[ad].rotation.set(p[j], p[j + 1], p[j + 2]); }
    O.poz = function (p) {
      if (p !== son) for (let j = 0; j < PL; j++) son[j] = j < p.length ? p[j] : 0;
      p = son;
      dondur('kalca', p);
      k.govde.rotation.set(p[3] * 0.5, p[4] * 0.5, p[5] * 0.5);
      k.gogus.rotation.set(p[3] * 0.5 + p[45], p[4] * 0.5 + p[46], p[5] * 0.5 + p[47]);
      dondur('boyun', p); dondur('bas', p);
      kol('kolSol', 'omuzSol', 1, p); kol('kolSag', 'omuzSag', -1, p);
      dondur('onSol', p); dondur('onSag', p); dondur('elSol', p); dondur('elSag', p);
      dondur('uySol', p); dondur('uySag', p); dondur('baSol', p); dondur('baSag', p);
      dondur('aySol', p); dondur('aySag', p); dondur('parmakSol', p); dondur('parmakSag', p);
      k.kalca.position.set(p[42], KALCA_Y + p[43], p[44]);
    };
    const _v = new T.Vector3();
    O.nokta = function (ad, x, y, z, out) {
      if (ad === 'govde' && y > 0.2) { ad = 'gogus'; y -= 0.2; }
      else if ((ad === 'onSol' || ad === 'onSag') && y < -0.26) { ad = ad === 'onSol' ? 'elSol' : 'elSag'; y += 0.26; }
      return (out || new T.Vector3()).set(x, y, z).applyMatrix4(k[ad].matrixWorld);
    };
    const AYAK_N = [['aySol', 0, -0.075, -0.08], ['aySol', 0.04, -0.075, 0.06], ['aySol', -0.04, -0.075, 0.06], ['parmakSol', 0, -0.015, 0.055],
      ['aySag', 0, -0.075, -0.08], ['aySag', 0.04, -0.075, 0.06], ['aySag', -0.04, -0.075, 0.06], ['parmakSag', 0, -0.015, 0.055]];
    O.ayakAlt = function () {
      kok.updateMatrixWorld(true);
      let m = 9;
      for (let i = 0; i < AYAK_N.length; i++) { const n = AYAK_N[i]; O.nokta(n[0], n[1], n[2], n[3], _v); if (_v.y < m) m = _v.y; }
      return m;
    };
    O.yereBas = function (p, sinir) {
      O.poz(p);
      const m = O.ayakAlt() - kok.position.y;
      if (sinir === undefined || m > sinir) {
        k.kalca.position.y -= m;
        kok.updateMatrixWorld(true);
      }
      return m;
    };
    const KAP = [
      ['elSol', [0, -0.01, 0], [0, -0.16, 0.01], 0.075, 'el'], ['elSag', [0, -0.01, 0], [0, -0.16, 0.01], 0.075, 'el'],
      ['onSol', [0, 0, 0], [0, -0.25, 0], 0.05, 'kol'], ['onSag', [0, 0, 0], [0, -0.25, 0], 0.05, 'kol'],
      ['kolSol', [0, 0, 0], [0, -0.29, 0], 0.06, 'kol'], ['kolSag', [0, 0, 0], [0, -0.29, 0], 0.06, 'kol'],
      ['govde', [0, 0.0, 0], [0, 0.2, 0], 0.15, 'govde'], ['gogus', [0, 0, 0], [0, 0.22, 0], 0.15, 'govde'],
      ['bas', [0, 0.1, -0.01], [0, 0.14, -0.01], 0.115, 'bas'],
      ['uySol', [0, 0, 0], [0, -0.44, 0], 0.085, 'bacak'], ['uySag', [0, 0, 0], [0, -0.44, 0], 0.085, 'bacak'],
      ['baSol', [0, 0, 0], [0, -0.405, 0], 0.06, 'bacak'], ['baSag', [0, 0, 0], [0, -0.405, 0], 0.06, 'bacak'],
      ['aySol', [0, -0.035, -0.04], [0, -0.035, 0.15], 0.05, 'ayak'], ['aySag', [0, -0.035, -0.04], [0, -0.035, 0.15], 0.05, 'ayak']
    ];
    const kapsuller = KAP.map(function (d) { return { a: new T.Vector3(), b: new T.Vector3(), r: d[3], tur: d[4] }; });
    O.kapsuller = function () {
      for (let i = 0; i < KAP.length; i++) {
        const d = KAP[i], c = kapsuller[i];
        c.a.set(d[1][0], d[1][1], d[1][2]).applyMatrix4(k[d[0]].matrixWorld);
        c.b.set(d[2][0], d[2][1], d[2][2]).applyMatrix4(k[d[0]].matrixWorld);
      }
      return kapsuller;
    };
    O.elOrta = function (out) {
      out = out || new T.Vector3();
      out.set(0, -0.08, 0.03).applyMatrix4(k.elSol.matrixWorld);
      _v.set(0, -0.08, 0.03).applyMatrix4(k.elSag.matrixWorld);
      return out.add(_v).multiplyScalar(0.5);
    };
    O.gorunur = function (v) { kok.visible = v; };
    O.poz(pz({ kolSol: [0.04, 0, 0.12], kolSag: [0.04, 0, -0.12] }));
    return O;
  };

  const POZ = PN.POZ = {};
  POZ.dik = pz({ kolSol: [0.04, 0, 0.12], kolSag: [0.04, 0, -0.12], onSol: [-0.22, 0, 0], onSag: [-0.22, 0, 0], uySol: [0, 0, 0.035], uySag: [0, 0, -0.035], aySol: [0, 0, -0.035], aySag: [0, 0, 0.035] });
  POZ.bekle = pz({ govde: [0.06, 0, 0], bas: [0.12, 0, 0], kolSol: [0.1, 0, 0.16], kolSag: [0.1, 0, -0.16], onSol: [-0.35, 0, 0], onSag: [-0.35, 0, 0], uySol: [-0.08, 0, 0.06], uySag: [0.04, 0, -0.06], baSol: [0.16, 0, 0], baSag: [0.06, 0, 0], aySol: [-0.08, 0, -0.06], aySag: [-0.1, 0, 0.06] });
  POZ.kaleciHazir = pz({ k: [0, -0.115, 0], govde: [0.5, 0, 0], boyun: [-0.12, 0, 0], bas: [-0.22, 0, 0], kolSol: [-0.88, -0.45, 0.29], kolSag: [-0.88, 0.45, -0.29], onSol: [-0.85, 1.7, 0], onSag: [-0.85, -1.7, 0], elSol: [-0.15, 0, 0.85], elSag: [-0.15, 0, -0.85], uySol: [-0.55, 0.12, 0.2], uySag: [-0.55, -0.12, -0.2], baSol: [1.0, 0, 0], baSag: [1.0, 0, 0], aySol: [-0.45, 0, -0.2], aySag: [-0.45, 0, 0.2] });
  POZ.kaleciCok = pz({ k: [0, -0.2, 0], govde: [0.72, 0, 0], boyun: [-0.18, 0, 0], bas: [-0.4, 0, 0], kolSol: [-0.8, -0.4, 0.38], kolSag: [-0.8, 0.4, -0.38], onSol: [-0.75, 1.75, 0], onSag: [-0.75, -1.75, 0], elSol: [-0.3, 0, 0.7], elSag: [-0.3, 0, -0.7], uySol: [-0.85, 0.12, 0.26], uySag: [-0.85, -0.12, -0.26], baSol: [1.5, 0, 0], baSag: [1.5, 0, 0], aySol: [-0.65, 0, -0.26], aySag: [-0.65, 0, 0.26] });
  POZ.kollarYukari = pz({ govde: [-0.08, 0, 0], bas: [-0.25, 0, 0], kolSol: [-0.25, 0, 2.55], kolSag: [-0.25, 0, -2.55], onSol: [-0.45, 0, 0], onSag: [-0.45, 0, 0], uySol: [0, 0, 0.08], uySag: [0, 0, -0.08], aySol: [0, 0, -0.08], aySag: [0, 0, 0.08] });
  POZ.yumruk = pz({ govde: [0.05, 0, 0], bas: [-0.1, 0, 0], kolSol: [0.1, 0, 0.3], kolSag: [-0.5, 0.3, -0.6], onSol: [-0.5, 0, 0], onSag: [-2.0, 0, 0], uySol: [-0.05, 0, 0.1], uySag: [0.05, 0, -0.1], baSol: [0.1, 0, 0], aySol: [-0.05, 0, -0.1], aySag: [-0.05, 0, 0.1] });
  POZ.basEller = pz({ govde: [0.25, 0, 0], bas: [0.25, 0, 0], kolSol: [-1.3, 0, 1.1], kolSag: [-1.3, 0, -1.1], onSol: [-2.25, 0.3, 0], onSag: [-2.25, -0.3, 0], uySol: [-0.12, 0, 0.06], uySag: [0.0, 0, -0.06], baSol: [0.22, 0, 0], baSag: [0.1, 0, 0], aySol: [-0.1, 0, -0.06], aySag: [-0.1, 0, 0.06] });
  POZ.egil = pz({ k: [0, -0.06, 0], govde: [0.75, 0, 0], bas: [0.1, 0, 0], kolSol: [-0.55, 0, 0.18], kolSag: [-0.55, 0, -0.18], onSol: [-0.25, 0, 0], onSag: [-0.25, 0, 0], uySol: [-0.32, 0, 0.08], uySag: [-0.32, 0, -0.08], baSol: [0.55, 0, 0], baSag: [0.55, 0, 0], aySol: [-0.23, 0, -0.08], aySag: [-0.23, 0, 0.08] });
  POZ.diz = pz({ k: [0, -0.42, 0.05], govde: [-0.25, 0, 0], bas: [-0.35, 0, 0], kolSol: [-0.3, 0, 2.2], kolSag: [-0.3, 0, -2.2], onSol: [-0.9, 0, 0], onSag: [-0.9, 0, 0], uySol: [0.2, 0, 0.18], uySag: [0.2, 0, -0.18], baSol: [2.0, 0, 0], baSag: [2.0, 0, 0], aySol: [0.9, 0, 0], aySag: [0.9, 0, 0] });

  PN.kosuPozu = function (faz, s, out) {
    out = out || yeniPoz();
    out.fill(0);
    const f = faz * Math.PI * 2, TAM = Math.PI * 2;
    for (let j = 0; j < 2; j++) {
      const ph = f + (j ? Math.PI : 0);
      const uy = -0.3 - 0.62 * Math.sin(ph);
      let psi = (ph - Math.PI * 1.5) % TAM; if (psi < 0) psi += TAM;
      let diz, mut;
      if (psi < Math.PI) { diz = 0.3 + 1.45 * Math.sin(psi); mut = 0.6 - 0.75 * psi / Math.PI; }
      else {
        const u = (psi - Math.PI) / Math.PI;
        diz = 0.3 + 0.28 * Math.sin(u * Math.PI);
        mut = u < 0.25 ? -0.15 + 0.6 * u : (u < 0.68 ? 0 : (u - 0.68) / 0.32 * 0.6);
      }
      const b = j ? 1 : 0, sd = j ? -1 : 1;
      out[(8 + b) * 3] = uy * s;
      out[(8 + b) * 3 + 2] = sd * 0.03;
      out[(10 + b) * 3] = diz * s;
      out[(12 + b) * 3] = (mut - (uy + diz)) * s;
      out[(4 + b) * 3] = 0.62 * Math.sin(ph) * s;
      out[(4 + b) * 3 + 2] = sd * 0.14;
      out[(6 + b) * 3] = -1.35 + 0.22 * Math.sin(ph) * s;
    }
    out[1 * 3] = 0.16 * s;
    out[1 * 3 + 1] = 0.26 * Math.sin(f) * s;
    out[0 * 3 + 1] = -0.12 * Math.sin(f) * s;
    out[3 * 3] = -0.1 * s;
    out[43] = (-0.045 + 0.04 * Math.abs(Math.sin(f))) * s;
    return out;
  };

  POZ.sutP = null;
  POZ.sutK1 = pz({ k: [0, -0.09, 0], kalca: [0, -0.3, 0.06], govde: [0.08, 0.28, -0.14], bas: [0.32, -0.05, 0], kolSol: [-0.35, 0, 1.05], kolSag: [0.35, 0, -0.45], onSol: [-0.6, 0, 0], onSag: [-0.85, 0, 0], uySol: [-0.3, 0.12, 0.08], uySag: [0.62, 0, -0.08], baSol: [0.42, 0, 0], baSag: [1.75, 0, 0], aySol: [-0.12, 0, -0.08], aySag: [0.65, 0, 0] });
  POZ.sutK2 = pz({ k: [0, -0.07, 0], kalca: [0, 0.22, 0.08], govde: [0.14, -0.05, -0.16], bas: [0.38, 0, 0], kolSol: [-0.45, 0, 1.12], kolSag: [-0.45, 0, -0.42], onSol: [-0.55, 0, 0], onSag: [-0.95, 0, 0], uySol: [-0.12, 0.1, 0.1], uySag: [-0.42, 0.05, 0.02], baSol: [0.36, 0, 0], baSag: [0.32, 0, 0], aySol: [-0.18, 0, -0.1], aySag: [0.78, 0, 0] });
  POZ.sutK3 = pz({ k: [0, -0.01, 0], kalca: [-0.1, 0.32, 0.05], govde: [-0.1, 0.0, -0.12], bas: [0.12, 0, 0], kolSol: [-0.65, 0, 1.0], kolSag: [-0.35, 0, -0.7], onSol: [-0.45, 0, 0], onSag: [-0.7, 0, 0], uySol: [0.1, 0.05, 0.08], uySag: [-1.2, 0.05, 0.06], baSol: [0.18, 0, 0], baSag: [0.18, 0, 0], aySol: [0.35, 0, -0.08], aySag: [0.6, 0, 0] });
  POZ.sutK4 = pz({ k: [0, -0.04, 0], kalca: [0, 0.12, 0], govde: [0.12, 0, 0], bas: [0.05, 0, 0], kolSol: [-0.2, 0, 0.45], kolSag: [0.1, 0, -0.35], onSol: [-0.5, 0, 0], onSag: [-0.5, 0, 0], uySol: [0.25, 0, 0.06], uySag: [-0.45, 0, -0.04], baSol: [0.45, 0, 0], baSag: [0.35, 0, 0], aySol: [-0.2, 0, -0.06], aySag: [0.1, 0, 0.04] });

  PN.onKol = function (sd, yuk) { return (yuk > 0.5) === (sd > 0) ? 1 : 0; };
  PN.ucusPozu = function (sd, th, yuk, out) {
    out = out || yeniPoz();
    const al = 1 - yuk, onSol = PN.onKol(sd, yuk) === 0;
    out.set(pz({
      kalca: [-0.12, 0, -sd * th],
      govde: [0.05, sd * 0.1, sd * 0.08],
      gogus: [0, 0, sd * 0.06],
      boyun: [0, 0, -sd * 0.06],
      bas: [-0.1, sd * 0.25, -sd * 0.2],
      kolSol: [onSol ? -2.8 - yuk * 0.15 : -2.0 - yuk * 0.2, 0, (sd > 0 ? -0.1 : -0.24) + sd * 0.4 * al + (onSol ? 0 : sd * 0.12)],
      kolSag: [onSol ? -2.0 - yuk * 0.2 : -2.8 - yuk * 0.15, 0, (sd > 0 ? 0.24 : 0.1) + sd * 0.4 * al + (onSol ? sd * 0.12 : 0)],
      onSol: [onSol ? -0.06 : -1.0, -1.45, 0], onSag: [onSol ? -1.0 : -0.06, 1.45, 0],
      uySol: [-0.25 + (sd > 0 ? 0.15 : -0.2), 0, 0.05 - sd * 0.09],
      uySag: [-0.25 + (sd < 0 ? 0.15 : -0.2), 0, -0.05 - sd * 0.09],
      baSol: [sd > 0 ? 0.35 : 0.75, 0, 0], baSag: [sd < 0 ? 0.35 : 0.75, 0, 0],
      aySol: [0.45, 0, 0], aySag: [0.45, 0, 0]
    }));
    return out;
  };
  PN.yatisPozu = function (sd, out) {
    out = out || yeniPoz();
    out.set(pz({
      kalca: [-0.1, 0, -sd * 1.5],
      govde: [0.12, sd * 0.05, -sd * 0.05],
      bas: [0.05, sd * 0.3, -sd * 0.3],
      kolSol: [sd > 0 ? -2.75 : -2.5, 0, sd > 0 ? -0.35 : 0.3], kolSag: [sd > 0 ? -2.5 : -2.75, 0, sd > 0 ? -0.3 : 0.35],
      onSol: [-0.4, -1.35, 0], onSag: [-0.4, 1.35, 0],
      uySol: [-0.35, 0, sd > 0 ? 0.06 : -0.02], uySag: [-0.3, 0, sd > 0 ? 0.02 : -0.06],
      baSol: [0.6, 0, 0], baSag: [0.75, 0, 0],
      aySol: [0.4, 0, 0], aySag: [0.4, 0, 0]
    }));
    return out;
  };
  PN.sarilmaPozu = function (sd, th, out) {
    out = out || yeniPoz();
    out.set(pz({
      kalca: [-0.1, 0, -sd * th],
      govde: [0.3, 0, 0],
      bas: [0.2, 0, 0],
      kolSol: [-1.15, 0.2, 0.35], kolSag: [-1.15, -0.2, -0.35],
      onSol: [-1.5, 0, 0], onSag: [-1.5, 0, 0],
      uySol: [-0.6, 0, 0.1], uySag: [-0.5, 0, -0.1],
      baSol: [1.1, 0, 0], baSag: [1.2, 0, 0],
      aySol: [0.3, 0, 0], aySag: [0.3, 0, 0]
    }));
    return out;
  };
})();
