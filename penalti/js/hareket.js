'use strict';
(function () {
  const T = window.THREE, PN = window.PN;
  const POZ = PN.POZ, yumusak = PN.yumusak, KY = PN.KALCA_Y, YER = PN.POZ_YER;
  const L1 = 0.44, L2 = 0.405, LM = 0.842;
  const _a = new T.Vector3(), _b = new T.Vector3();

  function sinir(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function aciFark(a, b) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
  function aciKaristir(a, b, t) { return a + aciFark(a, b) * t; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function yum5(u) { u = sinir(u, 0, 1); return u * u * u * (10 - 15 * u + 6 * u * u); }
  function hermit(y0, m0, y1, m1, d, u) {
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * d * m0 + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * d * m1;
  }
  PN.sinir = sinir; PN.aciKaristir = aciKaristir;

  const DIZ_KURTAR = PN.pz({ govde: [0.7, 0, 0], boyun: [-0.2, 0, 0], bas: [-0.3, 0, 0], kolSol: [-1.05, 0, 0.22], kolSag: [-1.05, 0, -0.22], onSol: [-0.2, 0, 0], onSag: [-0.2, 0, 0], uySol: [-0.25, 0, 0.12], uySag: [-0.25, 0, -0.12], baSol: [1.75, 0, 0], baSag: [1.75, 0, 0], aySol: [0.6, 0, -0.12], aySag: [0.6, 0, 0.12] });
  const KALK0 = PN.pz({ kalca: [0.2, 0, -0.9], govde: [0.3, 0, -0.35], bas: [-0.2, 0, 0.4], kolSol: [-0.3, 0, 0.25], kolSag: [-0.9, 0, 0.5], onSol: [-0.15, 0, 0], onSag: [-0.3, 0, 0], uySol: [-1.0, 0, 0.1], uySag: [-0.9, 0, -0.1], baSol: [2.0, 0, 0], baSag: [1.9, 0, 0], aySol: [0.5, 0, 0], aySag: [0.5, 0, 0] });
  const KALK1 = PN.pz({ kalca: [0.35, 0, -0.2], govde: [0.85, 0, -0.1], bas: [-0.6, 0, 0.1], kolSol: [-0.9, 0, 0.15], kolSag: [-0.9, 0, -0.15], onSol: [-0.1, 0, 0], onSag: [-0.1, 0, 0], uySol: [-0.35, 0, 0.12], uySag: [-0.35, 0, -0.12], baSol: [1.85, 0, 0], baSag: [1.85, 0, 0], aySol: [0.55, 0, 0], aySag: [0.55, 0, 0] });
  const KALK2 = PN.pz({ govde: [0.12, 0, 0], bas: [-0.05, 0, 0], kolSol: [0, 0, 0.18], kolSag: [0, 0, -0.18], onSol: [-0.35, 0, 0], onSag: [-0.35, 0, 0], uySol: [0.05, 0, 0.12], uySag: [0.05, 0, -0.12], baSol: [1.65, 0, 0], baSag: [1.65, 0, 0], aySol: [0.5, 0, 0], aySag: [0.5, 0, 0] });
  const KALK3 = PN.pz({ govde: [0.2, 0, 0], bas: [-0.1, 0, 0], kolSol: [-0.1, 0, 0.15], kolSag: [-0.1, 0, -0.15], onSol: [-0.4, 0, 0], onSag: [-0.4, 0, 0], uySol: [0.15, 0, 0.1], uySag: [-1.5, 0, -0.08], baSol: [1.75, 0, 0], baSag: [1.55, 0, 0], aySol: [-0.6, 0, 0], aySag: [0, 0, 0] });
  const KALK4 = PN.pz({ govde: [0.15, 0, 0], bas: [-0.08, 0, 0], kolSol: [-0.05, 0, 0.16], kolSag: [-0.05, 0, -0.16], onSol: [-0.4, 0, 0], onSag: [-0.4, 0, 0], uySol: [0.1, 0, 0.11], uySag: [-0.85, 0, -0.1], baSol: [1.7, 0, 0], baSag: [2.45, 0, 0], aySol: [0, 0, 0], aySag: [0.45, 0, 0] });
  const KALK5 = PN.pz({ govde: [0.25, 0, 0], bas: [-0.1, 0, 0], kolSol: [-0.1, 0, 0.15], kolSag: [0.05, 0, -0.15], onSol: [-0.4, 0, 0], onSag: [-0.4, 0, 0], uySol: [0.3, 0, 0.08], uySag: [-1.1, 0, -0.06], baSol: [0.8, 0, 0], baSag: [1.2, 0, 0], aySol: [-0.3, 0, 0], aySag: [-0.1, 0, 0] });
  const KALKL = [KALK0, KALK1, KALK2, KALK4, KALK3, KALK5];

  const CIFT = [['kolSol', 'kolSag'], ['onSol', 'onSag'], ['uySol', 'uySag'], ['baSol', 'baSag'], ['aySol', 'aySag'], ['omuzSol', 'omuzSag'], ['elSol', 'elSag'], ['parmakSol', 'parmakSag']];
  const TEK = ['kalca', 'govde', 'boyun', 'bas', 'gogus'];
  function aynala(a, out) {
    out.set(a);
    TEK.forEach(function (n) { const j = YER[n]; out[j + 1] = -a[j + 1]; out[j + 2] = -a[j + 2]; });
    CIFT.forEach(function (c) {
      const i = YER[c[0]], j = YER[c[1]];
      out[i] = a[j]; out[i + 1] = -a[j + 1]; out[i + 2] = -a[j + 2];
      out[j] = a[i]; out[j + 1] = -a[i + 1]; out[j + 2] = -a[i + 2];
    });
    out[42] = -a[42];
    return out;
  }

  function Yol(an) {
    const n = an.length, ms = [];
    for (let i = 0; i < n; i++) {
      const v = an[i].v, m = [];
      for (let j = 0; j < v.length; j++) {
        if (i === 0 || i === n - 1 || an[i].d) m.push(0);
        else m.push((an[i + 1].v[j] - an[i - 1].v[j]) / (an[i + 1].t - an[i - 1].t));
      }
      ms.push(m);
    }
    const f = function (t, out) {
      const k = an[0].v.length;
      if (t <= an[0].t) { for (let j = 0; j < k; j++) out[j] = an[0].v[j]; return out; }
      if (t >= an[n - 1].t) { for (let j = 0; j < k; j++) out[j] = an[n - 1].v[j]; return out; }
      let i = 1;
      while (an[i].t < t) i++;
      const A = an[i - 1], B = an[i], d = B.t - A.t, u = (t - A.t) / d;
      for (let j = 0; j < k; j++) out[j] = hermit(A.v[j], ms[i - 1][j], B.v[j], ms[i][j], d, u);
      return out;
    };
    f.son = an[n - 1].t;
    return f;
  }

  function ayak(x, z, psi) { return { x: x, y: 0, z: z, psi: psi, th: 0, tb: 0, w: 1, yuk: 1 }; }
  function st(f, th, y) { return { x: f.x, y: y === undefined ? f.y : y, z: f.z, psi: f.psi, th: th, tb: th > 0 ? -th : 0, w: 1, yuk: 0 }; }
  function kopyala(a, b) { b.x = a.x; b.y = a.y; b.z = a.z; b.psi = a.psi; b.th = a.th; b.tb = a.tb; b.w = a.w; b.yuk = a.yuk; return b; }
  function yer(t0, t1, f, inis, kalk) { return { tur: 0, t0: t0, t1: t1, f: f, inis: inis || null, kalk: kalk || null }; }
  function hava(t0, t1, a, b, h, w) { return { tur: 1, t0: t0, t1: t1, a: a, b: b, h: h, w: w || null }; }
  function fk(t0, t1) { return { tur: 2, t0: t0, t1: t1 }; }

  function ayakOku(pl, t, out) {
    let s = pl[pl.length - 1];
    for (let i = 0; i < pl.length; i++) if (t < pl[i].t1) { s = pl[i]; break; }
    if (s.tur === 0) {
      const f = s.f;
      let th = f.th || 0;
      if (s.inis && t < s.t0 + s.inis[0]) th = lerp(s.inis[1], th, yumusak((t - s.t0) / s.inis[0]));
      if (s.kalk && t > s.kalk[0]) th = lerp(th, s.kalk[2], yumusak((t - s.kalk[0]) / (s.kalk[1] - s.kalk[0])));
      out.x = f.x; out.y = f.y || 0; out.z = f.z; out.psi = f.psi; out.th = th; out.tb = th > 0 ? -th : 0; out.w = 1; out.yuk = 1;
    } else if (s.tur === 1) {
      const u = sinir((t - s.t0) / (s.t1 - s.t0), 0, 1), e = yum5(u), a = s.a, b = s.b;
      out.x = lerp(a.x, b.x, e); out.z = lerp(a.z, b.z, e);
      out.y = lerp(a.y, b.y, e) + s.h * Math.sin(Math.PI * Math.pow(u, 0.75));
      out.psi = aciKaristir(a.psi, b.psi, e);
      out.th = lerp(a.th, b.th, yumusak(u));
      out.tb = a.tb * (1 - yumusak(u / 0.35)) + b.tb * yumusak((u - 0.65) / 0.35);
      out.w = s.w ? lerp(s.w[0], s.w[1], yumusak((u - s.w[2]) / (s.w[3] - s.w[2]))) : 1;
      out.yuk = 0;
    } else { out.w = 0; out.yuk = 0; }
    return out;
  }

  function Bacak(O) {
    const k = O.k, kok = O.kok;
    const ADL = [['uySol', 'baSol', 'aySol', 'parmakSol', 24, 30, 36, 60], ['uySag', 'baSag', 'aySag', 'parmakSag', 27, 33, 39, 63]];
    const A = new T.Vector3(), H = new T.Vector3(), V = new T.Vector3(), W = new T.Vector3(), P = new T.Vector3();
    const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), S = new T.Vector3(), XE = new T.Vector3(1, 0, 0);
    const Qk = new T.Quaternion(), Qi = new T.Quaternion(), Qu = new T.Quaternion(), Qb = new T.Quaternion(), Qf = new T.Quaternion(), Qa = new T.Quaternion();
    const M = new T.Matrix4(), E = new T.Euler(), EF = new T.Euler(0, 0, 0, 'YXZ');
    const B = {};
    function bilek(f, out) {
      const c = Math.cos(f.th), s = Math.sin(f.th);
      let ly, zz;
      if (f.th >= 0) { ly = 0.075 * c + 0.13 * s; zz = 0.13 + 0.075 * s - 0.13 * c; }
      else { ly = 0.075 * c - 0.08 * s; zz = -0.08 + 0.075 * s + 0.08 * c; }
      return out.set(f.x + zz * Math.sin(f.psi), f.y + ly, f.z + zz * Math.cos(f.psi));
    }
    B.bilek = bilek;
    B.dusur = function (fs, p) {
      let dm = 0;
      for (let j = 0; j < 2; j++) {
        const f = fs[j];
        if (!f || !f.yuk || f.w <= 0) continue;
        bilek(f, A);
        H.setFromMatrixPosition(k[ADL[j][0]].matrixWorld);
        V.subVectors(A, H);
        const h2 = V.x * V.x + V.z * V.z, r2 = LM * LM;
        const dl = h2 < r2 ? V.y + Math.sqrt(r2 - h2) : -0.4;
        if (dl * f.w < dm) dm = dl * f.w;
      }
      if (dm < 0) { p[43] += Math.max(dm, -0.4); O.poz(p); kok.updateMatrixWorld(true); }
      return dm;
    };
    B.coz = function (fs, p) {
      k.kalca.matrixWorld.decompose(S, Qk, X);
      Qi.copy(Qk).invert();
      for (let j = 0; j < 2; j++) {
        const f = fs[j];
        if (!f || f.w <= 0) continue;
        const d = ADL[j], w = Math.min(1, f.w);
        bilek(f, A);
        H.setFromMatrixPosition(k[d[0]].matrixWorld);
        V.subVectors(A, H).applyQuaternion(Qi);
        let L = V.length();
        if (L < 1e-5) continue;
        W.copy(V).divideScalar(L);
        L = sinir(L, 0.25, L1 + L2 - 0.0005);
        P.set(Math.sin(f.psi), 0, Math.cos(f.psi)).applyQuaternion(Qi);
        P.addScaledVector(W, -P.dot(W));
        if (P.lengthSq() < 1e-6) { P.set(0, 0, 1).addScaledVector(W, -W.z); }
        P.normalize();
        const ca = sinir((L1 * L1 + L * L - L2 * L2) / (2 * L1 * L), -1, 1), sa = Math.sqrt(1 - ca * ca);
        Y.copy(W).multiplyScalar(-ca).addScaledVector(P, -sa);
        Z.copy(P).multiplyScalar(ca).addScaledVector(W, -sa);
        X.crossVectors(Y, Z);
        M.makeBasis(X, Y, Z);
        Qu.setFromRotationMatrix(M);
        const kd = Math.PI - Math.acos(sinir((L1 * L1 + L2 * L2 - L * L) / (2 * L1 * L2), -1, 1));
        Qb.setFromAxisAngle(XE, kd);
        EF.set(f.th, f.psi, 0, 'YXZ'); Qf.setFromEuler(EF);
        Qa.copy(Qk).multiply(Qu).multiply(Qb).invert().multiply(Qf);
        E.setFromQuaternion(Qu, 'XYZ');
        let o = d[4];
        p[o] += (E.x - p[o]) * w; p[o + 1] += (E.y - p[o + 1]) * w; p[o + 2] += (E.z - p[o + 2]) * w;
        o = d[5];
        p[o] += (kd - p[o]) * w; p[o + 1] -= p[o + 1] * w; p[o + 2] -= p[o + 2] * w;
        E.setFromQuaternion(Qa, 'XYZ');
        o = d[6];
        p[o] += (E.x - p[o]) * w; p[o + 1] += (E.y - p[o + 1]) * w; p[o + 2] += (E.z - p[o + 2]) * w;
        o = d[7];
        p[o] += (f.tb - p[o]) * w;
      }
      O.poz(p); kok.updateMatrixWorld(true);
    };
    B.olc = function (j, out) {
      const ay = k[ADL[j][2]];
      ay.matrixWorld.decompose(A, Qa, S);
      W.set(0, 0, 1).applyQuaternion(Qa);
      out.psi = Math.atan2(W.x, W.z); out.th = -Math.asin(sinir(W.y, -1, 1));
      out.x = 0; out.y = 0; out.z = 0;
      bilek(out, V);
      out.x = A.x - V.x; out.y = A.y - V.y; out.z = A.z - V.z;
      out.tb = k[ADL[j][3]].rotation.x;
      out.w = 1; out.yuk = 0;
      return out;
    };
    const NK = [[0, -0.075, -0.08], [0.04, -0.075, 0.06], [-0.04, -0.075, 0.06]], fo = { x: 0, y: 0, z: 0, psi: 0, th: 0, tb: 0, w: 1, yuk: 0 }, fk2 = [null, null];
    B.alt = function (j) {
      const d = ADL[j];
      let m = 9;
      for (let i = 0; i < 3; i++) { O.nokta(d[2], NK[i][0], NK[i][1], NK[i][2], A); if (A.y < m) m = A.y; }
      O.nokta(d[3], 0, -0.015, 0.055, A);
      return A.y < m ? A.y : m;
    };
    B.kaldir = function (j, c, p) {
      const m = B.alt(j);
      if (m >= c) return 0;
      B.olc(j, fo);
      fo.y += c - m; fo.w = 1;
      fk2[0] = null; fk2[1] = null; fk2[j] = fo;
      B.coz(fk2, p);
      return c - m;
    };
    B.zemin = function (ayaksiz) {
      const c = O.kapsuller();
      let m = 9;
      for (let i = 0; i < c.length; i++) {
        if (c[i].tur === 'ayak') continue;
        const y = Math.min(c[i].a.y, c[i].b.y) - c[i].r;
        if (y < m) m = y;
      }
      if (ayaksiz) return m;
      const a = O.ayakAlt();
      return a < m ? a : m;
    };
    return B;
  }

  function Yay(O, kanal) {
    const n = kanal.length, x = new Float32Array(n), v = new Float32Array(n);
    let ilk = true;
    const Y = {};
    Y.sifirla = function () { ilk = true; };
    Y.uygula = function (p, dt) {
      if (ilk || !(dt > 0) || dt > 0.1) {
        for (let i = 0; i < n; i++) { x[i] = p[kanal[i][0]]; v[i] = 0; }
        ilk = false;
        return;
      }
      const ns = Math.max(1, Math.ceil(dt * 240)), h = dt / ns;
      for (let i = 0; i < n; i++) {
        const c = kanal[i][0], om = kanal[i][1], ze = kanal[i][2];
        const hd = x[i] + aciFark(x[i], p[c]);
        let xi = x[i], vi = v[i];
        for (let s = 0; s < ns; s++) { vi += (om * om * (hd - xi) - 2 * ze * om * vi) * h; xi += vi * h; }
        x[i] = xi; v[i] = vi; p[c] = xi;
      }
      O.poz(p); O.kok.updateMatrixWorld(true);
    };
    return Y;
  }
  function kanallar(liste) {
    const o = [];
    liste.forEach(function (d) { for (let i = 0; i < 3; i++) o.push([d[0] + i, d[1], d[2]]); });
    return o;
  }
  const YAY_SUT = kanallar([[3, 20, 0.72], [45, 18, 0.7], [6, 16, 0.75], [9, 14, 0.7], [48, 18, 0.75], [51, 18, 0.75], [12, 24, 0.78], [15, 24, 0.78], [18, 19, 0.62], [21, 19, 0.62], [54, 15, 0.6], [57, 15, 0.6]]);
  const YAY_KAL = kanallar([[3, 26, 0.75], [45, 24, 0.72], [6, 18, 0.75], [9, 16, 0.72], [18, 30, 0.7], [21, 30, 0.7], [54, 18, 0.65], [57, 18, 0.65]]);

  const ZINCIR = (function () {
    const g = new Float32Array(66 * 2);
    function ata(a, b, d, l) { for (let j = a; j < b; j++) { g[j * 2] = d; g[j * 2 + 1] = l; } }
    ata(0, 66, 0.1, 0.55);
    ata(24, 42, 0, 0.42); ata(60, 66, 0, 0.42);
    ata(0, 3, 0.03, 0.55); ata(42, 45, 0.03, 0.55);
    ata(3, 6, 0.07, 0.55); ata(45, 48, 0.08, 0.55);
    ata(6, 12, 0.1, 0.5);
    ata(48, 54, 0.12, 0.5);
    ata(12, 24, 0.14, 0.55); ata(54, 60, 0.16, 0.5);
    return g;
  })();
  function zincirKaristir(a, b, s, out) {
    for (let j = 0; j < 66; j++) {
      const w = yumusak((s - ZINCIR[j * 2]) / ZINCIR[j * 2 + 1]);
      out[j] = a[j] + (b[j] - a[j]) * w;
    }
    return out;
  }

  function yonPoz(src, d, kal, gov, bas, uyz, out) {
    out.set(src);
    out[1] += kal * d; out[4] += gov * d; out[10] += bas * d; out[29] += uyz * d;
    return out;
  }

  PN.Sutcu = function (O) {
    const S = { durum: 'bos', t: 0, Tr: 0.62, temasY: 0.1 };
    const kok = O.kok, BK = Bacak(O), tp = S.Tr, TK = 0.11;
    const p = PN.yeniPoz(), q = PN.yeniPoz(), son = PN.yeniPoz();
    const K1 = PN.yeniPoz(), K2 = PN.yeniPoz(), K3 = PN.yeniPoz(), K4 = PN.yeniPoz(), KB = PN.yeniPoz();
    const top = new T.Vector3(), S0 = new T.Vector3(), R1 = new T.Vector3(), R2 = new T.Vector3(), R3 = new T.Vector3(), Rf = new T.Vector3(), Rt = new T.Vector3();
    const fs = [ayak(0, 0, 0), ayak(0, 0, 0)], dur = [ayak(0, 0, 0), ayak(0, 0, 0)], fT = ayak(0, 0, 0);
    const v2 = [0, 0], v1 = [0], vh = [0];
    let PL = ayak(0, 0, 0), F1 = ayak(0, 0, 0), F3 = ayak(0, 0, 0), QL = ayak(0, 0, 0), QR = ayak(0, 0, 0);
    let yr = Math.PI, ky = Math.PI, yf = Math.PI, hB = 0.95, h1 = 0.9, h2 = 0.9, h3 = 0.9, vurdu = false, tepki = '';
    let plan = [null, null], yolP = null, yolH = null, yolY = null, kTr = null, tY0 = 0, tYd = 0, zp = null;
    const FAZ = [[0, -0.12], [0.21, 0.25], [0.43, 0.75], [0.62, 1.25]];
    const yay = Yay(O, YAY_SUT);
    S.yon = 0;

    function faz(t) {
      if (t <= FAZ[0][0]) return FAZ[0][1];
      for (let i = 1; i < FAZ.length; i++) if (t <= FAZ[i][0]) return lerp(FAZ[i - 1][1], FAZ[i][1], (t - FAZ[i - 1][0]) / (FAZ[i][0] - FAZ[i - 1][0]));
      return FAZ[FAZ.length - 1][1];
    }
    function yukseklik(poz, yaw) { kok.position.set(0, 0, 0); kok.rotation.y = yaw; O.yereBas(poz); return O.k.kalca.position.y; }
    function solAyak(c, yaw, r, out) { out.x = c[0] + Math.cos(yaw) * r; out.z = c[1] - Math.sin(yaw) * r; return out; }

    function uygula(x, z, yaw, h, dusur) {
      kok.position.set(x, 0, z); kok.rotation.y = yaw;
      p[43] = h - KY;
      O.poz(p); kok.updateMatrixWorld(true);
      if (dusur !== false) BK.dusur(fs, p);
      BK.coz(fs, p);
      for (let j = 0; j < 2; j++) if (fs[j].w < 1) BK.kaldir(j, 0.02, p);
    }
    function geriAl() { O.poz(p); kok.updateMatrixWorld(true); }

    function geo(hy) {
      const d = sinir(hy / 0.3, -1, 1);
      S.yon = d;
      ky = Math.PI - hy * (d >= 0 ? 0.9 : 0.75);
      yonPoz(POZ.sutK1, d, -0.12, -0.1, 0, 0, K1);
      yonPoz(POZ.sutK2, d, -0.25, -0.2, -0.1, -0.05, K2);
      yonPoz(POZ.sutK3, d, -0.35, -0.3, -0.4, -0.35, K3);
      yonPoz(POZ.sutK4, d, -0.2, -0.15, -0.35, -0.1, K4);
      yonPoz(POZ.bekle, d, -0.05, -0.1, -0.35, 0, KB);
      h2 = yukseklik(K2, ky);
      O.nokta('aySag', 0, 0.012, 0.075, _a);
      S.temasY = _a.y;
      R2.set(top.x - Math.sin(hy) * 0.115 - _a.x, 0, top.z + Math.cos(hy) * 0.115 - _a.z);
      BK.olc(0, PL);
      PL.x += R2.x; PL.z += R2.z; PL.y = 0; PL.th = 0; PL.tb = 0; PL.w = 1; PL.yuk = 1; PL.psi = Math.PI - hy + 0.06;
      h1 = yukseklik(K1, ky);
      BK.olc(0, fT); R1.set(PL.x - fT.x, 0, PL.z - fT.z);
      BK.olc(1, F1); F1.x += R1.x; F1.z += R1.z;
      h3 = yukseklik(K3, ky);
      BK.olc(0, fT); R3.set(PL.x - fT.x, 0, PL.z - fT.z);
      BK.olc(1, F3); F3.x += R3.x; F3.z += R3.z;
      yf = ky - 0.12 * d;
      const fx = Math.sin(ky), fz = Math.cos(ky), lx = Math.cos(ky), lz = -Math.sin(ky), yan = 0.1 + 0.2 * d;
      QR = ayak(R2.x + fx * 0.46 - lx * yan, R2.z + fz * 0.46 - lz * yan, yf - 0.1);
      QL = ayak(QR.x - fx * 0.05 + lx * 0.26, QR.z - fz * 0.05 + lz * 0.26, yf + 0.1);
      Rf.set((QR.x + QL.x) * 0.5 + Math.sin(yf) * 0.03, 0, (QR.z + QL.z) * 0.5 + Math.cos(yf) * 0.03);
    }

    S.hazirla = function (topPos, aci, mesafe) {
      top.copy(topPos);
      const al = aci === undefined ? 0.4 : aci;
      const D = 0.5 * (mesafe || 1.6) + 0.42;
      yr = Math.PI - al;
      hB = yukseklik(POZ.bekle, yr);
      geo(0);
      S0.set(R1.x - Math.sin(al) * D, 0, R1.z + Math.cos(al) * D);
      const c = [S0.x, S0.z];
      dur[0] = ayak(0, 0, yr + 0.12); solAyak(c, yr, 0.11, dur[0]);
      dur[1] = ayak(0, 0, yr - 0.12); solAyak(c, yr, -0.11, dur[1]);
      S.durum = 'bekle'; S.t = 0; vurdu = false; tepki = ''; yay.sifirla();
      p.set(POZ.bekle);
      kopyala(dur[0], fs[0]); kopyala(dur[1], fs[1]);
      uygula(S0.x, S0.z, yr, hB);
    };
    S.vurusAni = function () { return S.Tr + TK; };

    S.basla = function (v) {
      if (S.durum !== 'bekle') return;
      const kx = kok.position.x, kz = kok.position.z, kr = kok.rotation.y;
      const hy = v ? Math.atan2(v.x, -v.z) : 0;
      geo(hy);
      const an = [];
      [0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(function (t) { const g = Math.pow(t / tp, 1.5); an.push({ t: t, v: [S0.x + (R1.x - S0.x) * g, S0.z + (R1.z - S0.z) * g] }); });
      an.push({ t: tp, v: [R1.x, R1.z] }, { t: tp + TK, v: [R2.x, R2.z] }, { t: tp + 0.3, v: [R3.x, R3.z] },
        { t: tp + 0.55, v: [lerp(R3.x, Rf.x, 0.75), lerp(R3.z, Rf.z, 0.75)] }, { t: tp + 0.95, v: [Rf.x, Rf.z] });
      yolP = Yol(an);
      const kyU = yr + aciFark(yr, ky), yfU = kyU + aciFark(ky, yf);
      yolY = Yol([{ t: 0, v: [yr] }, { t: 0.25, v: [yr], d: 1 }, { t: tp, v: [kyU], d: 1 }, { t: tp + 0.3, v: [kyU], d: 1 }, { t: tp + 0.9, v: [yfU] }]);
      yolH = Yol([{ t: 0, v: [hB] }, { t: 0.12, v: [hB - 0.02] }, { t: 0.275, v: [hB - 0.055] }, { t: 0.385, v: [hB - 0.03] }, { t: 0.49, v: [hB - 0.06] },
        { t: 0.585, v: [hB - 0.04] }, { t: tp, v: [h1] }, { t: tp + TK, v: [h2] }, { t: tp + 0.3, v: [h3] }, { t: tp + 0.5, v: [hB - 0.07] },
        { t: tp + 0.75, v: [hB - 0.025] }, { t: tp + 1.0, v: [hB] }]);
      yolP(0.275, v2); yolY(0.275, v1);
      const P1 = solAyak(v2, v1[0], 0.08, ayak(0, 0, v1[0] + 0.08));
      yolP(0.49, v2); yolY(0.49, v1);
      const P2 = solAyak(v2, v1[0], -0.08, ayak(0, 0, v1[0] - 0.08));
      const L0 = dur[0], R0 = dur[1];
      plan[0] = [
        yer(0, 0.06, L0, null, [0, 0.06, 0.3]),
        hava(0.06, 0.21, st(L0, 0.3), st(P1, -0.15), 0.07),
        yer(0.21, 0.34, P1, [0.05, -0.15], [0.27, 0.34, 0.6]),
        hava(0.34, tp, st(P1, 0.6), st(PL, -0.22), 0.15),
        yer(tp, tp + 0.47, PL, [0.06, -0.22], [tp + 0.16, tp + 0.47, 0.8]),
        hava(tp + 0.47, tp + 0.75, st(PL, 0.8), st(QL, -0.1), 0.07),
        yer(tp + 0.75, 99, QL, [0.06, -0.1])
      ];
      plan[1] = [
        yer(0, 0.22, R0, null, [0.1, 0.22, 0.5]),
        hava(0.22, 0.43, st(R0, 0.5), st(P2, -0.15), 0.13),
        yer(0.43, 0.555, P2, [0.05, -0.15], [0.49, 0.555, 0.6]),
        hava(0.555, tp, st(P2, 0.6), F1, 0.05, [1, 0, 0.1, 1]),
        fk(tp, tp + 0.3),
        hava(tp + 0.3, tp + 0.5, F3, st(QR, -0.12), 0, [0, 1, 0, 0.55]),
        yer(tp + 0.5, 99, QR, [0.06, -0.12])
      ];
      kTr = PN.Iz([[0, K1], [TK, K2], [0.3, K3], [0.56, K4], [0.95, KB]]);
      kok.position.set(kx, 0, kz); kok.rotation.y = kr; geriAl();
      S.durum = 'kos'; S.t = 0; vurdu = false;
    };

    S.tepki = function (tur) {
      tepki = tur; S.durum = 'tepki'; S.t = 0; son.set(p);
      tY0 = kok.rotation.y; Rt.copy(kok.position);
      const c = [Rt.x, Rt.z], f0 = [st(fs[0], 0, 0), st(fs[1], 0, 0)];
      f0[0].yuk = 1; f0[1].yuk = 1;
      if (tur === 'sevinc') {
        tYd = aciFark(tY0, 0.35);
        const j1 = tYd < 0 ? 1 : 0, j2 = 1 - j1;
        const yerAl = function (j, yaw) { const f = ayak(0, 0, yaw + (j ? -0.1 : 0.1)); return solAyak(c, yaw, j ? -0.11 : 0.11, f); };
        const a1 = yerAl(j1, tY0 + tYd * 0.35), a2 = yerAl(j2, tY0 + tYd * 0.65), a3 = yerAl(j1, tY0 + tYd), a4 = yerAl(j2, tY0 + tYd);
        plan[j1] = [yer(0, 0.05, f0[j1]), hava(0.05, 0.25, st(f0[j1], 0.3), st(a1, 0), 0.07), yer(0.25, 0.45, a1), hava(0.45, 0.65, st(a1, 0.3), st(a3, 0), 0.07), yer(0.65, 99, a3)];
        plan[j2] = [yer(0, 0.25, f0[j2]), hava(0.25, 0.45, st(f0[j2], 0.3), st(a2, 0), 0.07), yer(0.45, 0.65, a2), hava(0.65, 0.85, st(a2, 0.3), st(a4, 0), 0.07), yer(0.85, 99, a4)];
        zp = [j1 === 0 ? a3 : a4, j1 === 0 ? a4 : a3];
      } else {
        tYd = 0;
        plan[0] = [yer(0, 99, f0[0])];
        plan[1] = [yer(0, 99, f0[1])];
      }
    };

    function sicra(u) {
      const J = 1.0, P = 0.53, vo = 1.57;
      if (u < J - 0.12) return [hB, 0];
      if (u < J) return [hB - 0.08 * yumusak((u - (J - 0.12)) / 0.12), 0];
      const f = (u - J) % P;
      if (f < 0.08) return [hermit(hB - 0.08, 0, hB + 0.02, vo, 0.08, f / 0.08), 0];
      if (f < 0.4) { const g = f - 0.08, y = hB + 0.02 + vo * g - 4.9 * g * g; return [y, y - hB - 0.02]; }
      return [hermit(hB + 0.02, -vo, hB - 0.08, 0, 0.13, (f - 0.4) / 0.13), 0];
    }

    S.guncelle = function (dt) {
      S.t += dt;
      const u = S.t;
      if (S.durum === 'bekle') {
        p.set(POZ.bekle);
        const nef = Math.sin(u * 1.9), sal = Math.sin(u * 0.85);
        p[3] += 0.018 * Math.sin(u * 2.2);
        p[45] -= 0.03 * nef; p[48] += 0.025 * nef; p[51] += 0.025 * nef;
        p[9] += 0.03 * Math.sin(u * 2.2 + 1);
        p[12] += 0.03 * Math.sin(u * 1.7); p[15] += 0.03 * Math.sin(u * 1.7 + 0.5);
        p[2] += 0.035 * sal; p[5] -= 0.03 * sal; p[11] -= 0.02 * sal; p[18] -= 0.15; p[21] -= 0.15;
        kopyala(dur[0], fs[0]); kopyala(dur[1], fs[1]);
        fs[0].th = 0.04 * Math.max(0, -sal); fs[0].tb = -fs[0].th;
        fs[1].th = 0.04 * Math.max(0, sal); fs[1].tb = -fs[1].th;
        uygula(S0.x + Math.cos(yr) * 0.018 * sal, S0.z - Math.sin(yr) * 0.018 * sal, yr, hB - 0.004 * (1 + nef));
      } else if (S.durum === 'kos') {
        if (u < tp) {
          PN.kosuPozu(faz(u), 0.35 + 0.65 * yumusak(u / 0.3), p);
          p[9] = 0.16;
          const eg = Math.sin(Math.PI * sinir(u / 0.42, 0, 1));
          p[0] += 0.07 * eg; p[3] += 0.12 * eg; p[9] -= 0.08 * eg;
          const ks = 0.35 * yumusak(u / 0.25) * (1 - yumusak((u - 0.45) / 0.15)), ff = faz(u) * Math.PI * 2;
          p[12] += 0.25 * Math.sin(ff) * ks; p[15] -= 0.25 * Math.sin(ff) * ks;
          p[18] -= 0.2 * ks; p[21] -= 0.2 * ks;
          if (u < 0.15) PN.karistir(POZ.bekle, p, yumusak(u / 0.15), p);
          const w1 = yumusak((u - (tp - 0.13)) / 0.13);
          if (w1 > 0) PN.karistir(p, K1, w1, p);
        } else kTr(u - tp, p);
        yolP(u, v2); yolY(u, v1); yolH(u, vh);
        ayakOku(plan[0], u, fs[0]); ayakOku(plan[1], u, fs[1]);
        uygula(v2[0], v2[1], v1[0], vh[0]);
        if (!vurdu && u >= tp + TK) { vurdu = true; if (S.vurus) S.vurus(); }
        if (u >= tp + 1.0) { S.durum = 'izle'; S.t = 0; kopyala(QL, dur[0]); kopyala(QR, dur[1]); }
      } else if (S.durum === 'izle') {
        p.set(KB);
        p[3] += 0.015 * Math.sin(u * 2.2);
        kopyala(dur[0], fs[0]); kopyala(dur[1], fs[1]);
        uygula(Rf.x, Rf.z, yf, hB + 0.004 * Math.sin(u * 2.2));
      } else if (S.durum === 'tepki') {
        const w = yumusak(u / 0.45);
        let h = hB, yaw = tY0;
        if (tepki === 'sevinc') {
          const z = u * 5.5;
          q.set(u < 0.9 ? POZ.yumruk : POZ.kollarYukari);
          if (u >= 0.9) { q[14] += 0.25 * Math.sin(z); q[17] -= 0.25 * Math.sin(z); }
          PN.karistir(son, q, u < 0.9 ? w : 1, p);
          if (u >= 0.9 && u < 1.3) PN.karistir(POZ.yumruk, q, yumusak((u - 0.9) / 0.4), p);
          yaw = tY0 + tYd * yumusak(u / 0.85);
          ayakOku(plan[0], u, fs[0]); ayakOku(plan[1], u, fs[1]);
          const sc = sicra(u);
          h = sc[0];
          if (sc[1] > 0) {
            const e = Math.min(1, sc[1] / 0.05);
            for (let j = 0; j < 2; j++) { kopyala(zp[j], fs[j]); fs[j].y = sc[1] * 1.25; fs[j].th = 0.55; fs[j].tb = -0.55 + 0.35 * e; fs[j].yuk = 0; }
          } else if (u > 1.0) {
            const f = (u - 1.0) % 0.53;
            let th = 0;
            if (f > 0.4) th = 0.55 * (1 - yumusak((f - 0.4) / 0.07));
            else if (f < 0.08) th = 0.55 * yumusak(f / 0.08);
            for (let j = 0; j < 2; j++) { fs[j].th = th; fs[j].tb = -th; }
          }
        } else {
          q.set(POZ.basEller);
          q[9] += 0.05 * Math.sin(u * 1.6);
          PN.karistir(son, q, w, p);
          ayakOku(plan[0], u, fs[0]); ayakOku(plan[1], u, fs[1]);
        }
        uygula(Rt.x, Rt.z, yaw, h, h < hB + 0.03);
      }
      yay.uygula(p, dt);
      return p;
    };
    S.konum = function () { return kok.position; };
    return S;
  };

  PN.Kaleci = function (O) {
    const K = { durum: 'bekle', t: 0, tutuyor: false, hiz: 1, hizli: 0.7, erisim: 1.7 };
    const kok = O.kok, BK = Bacak(O);
    const p = PN.yeniPoz(), q = PN.yeniPoz(), r = PN.yeniPoz(), bas0 = PN.yeniPoz(), K0m = PN.yeniPoz(), K1m = PN.yeniPoz(), K2m = PN.yeniPoz(), K3m = PN.yeniPoz(), Km = [K0m, K1m, K2m, PN.yeniPoz(), K3m, PN.yeniPoz()];
    const H0 = new T.Vector3(), He = new T.Vector3(), Hd = new T.Vector3(), Hs = new T.Vector3(), hed = new T.Vector3(), Ks = new T.Vector3();
    const fs = [ayak(0, 0, 0), ayak(0, 0, 0)], dur = [ayak(0, 0, 0), ayak(0, 0, 0)], f0 = [ayak(0, 0, 0), ayak(0, 0, 0)];
    let x0 = 0, z0 = 0.25, sd = 1, the = 1.2, Te = 0.4, tur = 'dalis', yuk = 0.5, ziplaH = 0.3, hz = 0, hzT = -1, tepki = '';
    let alc = 0, sp = 0.3, tc = 0.09, vyE = 0, kay = 0, tDus = 0.4, hBas = 0.8, hR = 0.9, tk = 0.22, tIn = 9, vIn = 0, yIn = 0, dusY = 0, dY0 = 0, kcS = 0;
    let plan = [null, null], kTr = null, yakala = false, kHiz = 1;
    const yay = Yay(O, YAY_KAL);
    let uz = null, uzT = 0, uzK = 0, uzW = 0, uzL = -1, uzDur = false, ux = 0, uh = 0, uzLD = '', tkT = -1, tkS = 0;
    const UP = new T.Vector3(), US = new T.Vector3(), UD = new T.Vector3(), UQ = new T.Quaternion(), UH = new T.Vector3(), TD = new T.Vector3();
    const A1 = new T.Vector3(), A2 = new T.Vector3(), N1 = new T.Vector3(), D1 = new T.Vector3(), C1 = new T.Vector3(), AV = new T.Vector3();
    const KOLU = [['kolSol', 12, 18], ['kolSag', 15, 21]], UYGUN = { bekle: 1, orta: 1, ayakta: 1, zipla: 1, dalis: 1 }, AYAKTA = { bekle: 1, orta: 1, ayakta: 1 };
    K.x = function () { return x0; };
    K.topGel = function (x, y, t) { uz = { x: x, y: y }; uzT = 0; uzK = t; uzL = -1; uzDur = false; tkT = -1; tkS = 0; UP.set(x, y, z0 + 0.12); };
    K.uzanDur = function () {
      if (!uzDur && uz && uzL >= 0 && uzL < 2 && uzW > 0.05 && !K.tutuyor) { tkT = 0; tokatYonu(TD); TD.set(TD.x * 1.6, TD.y * 1.6 - 0.2, 0.15).normalize(); }
      uzDur = true;
    };
    function yanYon() { return uz.x >= kok.position.x ? 1 : -1; }
    function tokatYonu(out) { return out.set(yanYon() * 0.5, uz.y > 1.2 ? 0.45 : 0.12, 1).normalize(); }
    K.uzanK = 1; K.uzanG = 0.1;

    function uzanSec() {
      kok.updateMatrixWorld(true);
      const kx = kok.position.x, dx = Math.abs(uz.x - kx);
      if (AYAKTA[K.durum] && uz.y < 0.5 && dx > 0.22 && dx < 1.45 * K.uzanK) return uz.x > kx ? 2 : 3;
      let en = -1, ed = (AYAKTA[K.durum] ? 1.25 : 1.0) * K.uzanK;
      if (K.durum === 'dalis') {
        const ok = PN.onKol(sd, yuk);
        O.nokta(KOLU[ok][0], 0, 0, 0, US);
        if (US.distanceTo(UP) < ed + 0.2) return ok;
      }
      for (let i = 0; i < 2; i++) {
        O.nokta(KOLU[i][0], 0, 0, 0, US);
        const d = US.distanceTo(UP);
        if (d < ed) { ed = d; en = i; }
      }
      return en;
    }
    function uzanGuncelle(dt) {
      if (!uz) { uzW = 0; return; }
      uzT += dt;
      const ok = !uzDur && !K.tutuyor && UYGUN[K.durum] && uzT > K.uzanG && uzT < uzK + 0.1;
      if (!UYGUN[K.durum] && K.durum !== 'dus') { uzW = 0; uz = null; tkT = -1; return; }
      if (ok && uzL >= 0 && uzLD !== K.durum && K.durum === 'dalis' && uzW < 0.3) uzL = -1;
      if (ok && uzL < 0) { uzL = uzanSec(); uzLD = K.durum; }
      if (ok && uzL >= 2 && !AYAKTA[K.durum]) uzL = -1;
      if (tkT >= 0) { tkT += dt; tkS = yumusak(tkT / 0.2); if (tkT >= 0.2 || K.tutuyor) tkT = -1; }
      const hd = (ok || tkT >= 0) && uzL >= 0 ? 1 : 0;
      uzW = hd > uzW ? Math.min(1, uzW + dt / 0.14) : Math.max(0, uzW - dt / 0.4);
      if (!ok && uzW <= 0 && uzT > uzK) { uz = null; uzL = -1; }
    }
    function uzanOn(x, h) {
      ux = x; uh = h;
      if (!uz || uzW <= 0 || uzL < 0) return;
      const w = yumusak(uzW), sg = uz.x > x ? 1 : -1, dx = Math.abs(uz.x - x);
      if (uzL >= 2) {
        const j = uzL - 2, f = fs[j];
        ux = x + sg * sinir(dx - 0.35, 0, 0.55) * w;
        uh = h - 0.24 * w;
        const g = fs[1 - j];
        g.x += sg * 0.2 * w; g.y = Math.max(g.y, 0.06 * Math.sin(Math.PI * w)); g.psi = lerp(g.psi, sg * 0.25, w); if (w > 0.05 && w < 0.95) g.yuk = 0;
        f.x = lerp(f.x, uz.x - sg * 0.06, w); f.z = lerp(f.z, UP.z + 0.03, w); f.y = lerp(f.y, Math.max(0.02, uz.y - 0.12), w);
        f.th = lerp(f.th, 0, w); f.tb = lerp(f.tb, 0, w); f.psi = lerp(f.psi, sg * 0.5, w);
        if (w > 0.15) f.yuk = 0;
      } else {
        ux = x + sg * sinir(dx - 0.6, 0, 0.32) * w;
        uh = h - (uz.y < 0.9 ? 0.12 : 0.03) * w;
      }
    }
    function kolUzan(i, w) {
      const jk = KOLU[i][1], jo = KOLU[i][2];
      O.nokta('kalca', 0, 0, 0, US);
      O.k.kalca.getWorldQuaternion(UQ); UQ.invert();
      UD.copy(UP).sub(US).applyQuaternion(UQ);
      const yan = sinir(UD.x * 1.5, -1, 1);
      p[47] -= yan * 0.32 * w; p[45] += sinir((0.9 - UD.y) * 0.25, -0.15, 0.3) * w * Math.abs(yan);
      p[50 + i * 3] += (i === 0 ? 0.3 : -0.3) * w;
      O.poz(p); kok.updateMatrixWorld(true);
      O.nokta(KOLU[i][0], 0, 0, 0, US);
      O.k.gogus.getWorldQuaternion(UQ); UQ.invert();
      UD.copy(UH).sub(US).normalize().applyQuaternion(UQ);
      const zt = Math.asin(sinir(UD.x, -1, 1)), xt = Math.atan2(-UD.z, -UD.y);
      p[jk] = aciKaristir(p[jk], xt, w); p[jk + 1] *= 1 - w; p[jk + 2] = aciKaristir(p[jk + 2], zt, w);
      p[jo] = lerp(p[jo], -0.08, w); p[jo + 2] *= 1 - w;
      O.poz(p); kok.updateMatrixWorld(true);
      avucHizala(i, tokatYonu(AV), w);
    }
    function avucHizala(i, d, w) {
      if (w <= 0) return;
      const jo = KOLU[i][2], el = i === 0 ? 'elSol' : 'elSag', on = i === 0 ? 'onSol' : 'onSag', sx = i === 0 ? -0.1 : 0.1;
      O.nokta(on, 0, 0, 0, A1); O.nokta(on, 0, -0.1, 0, A2); A2.sub(A1).normalize();
      O.nokta(el, 0, 0, 0, A1); O.nokta(el, sx, 0, 0, N1); N1.sub(A1);
      N1.addScaledVector(A2, -N1.dot(A2)); D1.copy(d).addScaledVector(A2, -d.dot(A2));
      if (N1.lengthSq() < 1e-6 || D1.lengthSq() < 1e-4) return;
      N1.normalize(); D1.normalize();
      C1.crossVectors(N1, D1);
      const fi = Math.atan2(-C1.dot(A2), N1.dot(D1)), on0 = p[jo + 1] + fi * w;
      p[jo + 1] = i === 0 ? sinir(on0, -2.1, 1.7) : sinir(on0, -1.7, 2.1);
      const kalan = on0 - p[jo + 1], jk = KOLU[i][1];
      if (Math.abs(kalan) > 1e-3) p[jk + 1] = sinir(p[jk + 1] + kalan, -0.9, 0.9);
      O.poz(p); kok.updateMatrixWorld(true);
    }
    function uzanSon() {
      if (!uz || uzW <= 0 || uzL < 0) return;
      const w = yumusak(uzW) * (K.durum === 'dus' ? 1 - yumusak(K.t / (tDus * 1.05)) : 1);
      if (w <= 0) return;
      UH.copy(UP);
      if (tkS > 0) UH.addScaledVector(TD, 0.3 * tkS);
      kok.updateMatrixWorld(true);
      if (uzL >= 2) { kolUzan(uzL - 2, w * 0.55); return; }
      const o = 1 - uzL, ko = KOLU[o][1], oo = KOLU[o][2];
      if (K.durum === 'zipla') { p[ko] += 0.55 * w; p[oo] -= 0.45 * w; }
      else if (AYAKTA[K.durum] || K.durum === 'orta') { p[ko + 2] += (o === 0 ? 0.22 : -0.22) * w; p[oo] -= 0.25 * w; }
      kolUzan(uzL, w);
    }

    function yukseklik(poz) { kok.position.set(0, 0, 0); kok.rotation.y = 0; O.yereBas(poz); return O.k.kalca.position.y; }
    const hDik = yukseklik(POZ.dik), hDiz = yukseklik(DIZ_KURTAR) - 0.04, hEgil = yukseklik(POZ.egil), hHaz = 0.8, hCok = 0.7;

    function uygula(x, z, h, dusur) {
      kok.position.set(x, 0, z); kok.rotation.y = 0;
      p[43] = h - KY;
      O.poz(p); kok.updateMatrixWorld(true);
      if (dusur !== false) BK.dusur(fs, p);
      BK.coz(fs, p);
    }
    function elOfset(s, th, yk, out) {
      kok.position.set(0, 0, 0); kok.rotation.y = 0;
      PN.ucusPozu(s, th, yk, q);
      O.poz(q); kok.updateMatrixWorld(true);
      O.nokta(PN.onKol(s, yk) === 0 ? 'elSol' : 'elSag', 0, -0.08, 0.03, out);
      O.nokta('kalca', 0, 0, 0, _b);
      return out.sub(_b);
    }
    function kalcaKoy(H, poz) {
      kok.position.set(H.x - poz[42], H.y - KY - poz[43], H.z - poz[44]); kok.rotation.y = 0;
      O.poz(poz); kok.updateMatrixWorld(true);
    }
    function yereKoy(x, z, ayaksiz) {
      kok.position.set(x, 0, z); kok.rotation.y = 0;
      O.poz(p); kok.updateMatrixWorld(true);
      kok.position.y = -BK.zemin(ayaksiz); kok.updateMatrixWorld(true);
    }
    function ayaktaGec(x, z) {
      K.durum = 'ayakta'; K.t = 0; bas0.set(p);
      for (let j = 0; j < 2; j++) { kopyala(fs[j], dur[j]); dur[j].y = 0; dur[j].th = 0; dur[j].tb = 0; dur[j].w = 1; dur[j].yuk = 1; }
      Hs.set(x, 0, z);
      O.nokta('kalca', 0, 0, 0, _b); hR = _b.y;
    }

    K.yerles = function (x, z) {
      x0 = x; z0 = z === undefined ? 0.25 : z;
      if (O.tutusBitir) O.tutusBitir();
      K.durum = 'bekle'; K.t = 0; K.tutuyor = false; hz = 0; hzT = -1; tepki = '';
      uz = null; uzW = 0; uzL = -1; yay.sifirla();
      dur[0] = ayak(x0 + 0.24, z0 - 0.03, 0.2);
      dur[1] = ayak(x0 - 0.24, z0 - 0.03, -0.2);
      p.set(POZ.kaleciHazir);
      kopyala(dur[0], fs[0]); kopyala(dur[1], fs[1]);
      uygula(x0, z0, hHaz);
    };
    K.hazirlan = function () { if (!hz) { hz = 0.001; hzT = 0; } };

    K.atla = function (tx, ty, varis) {
      if (K.durum !== 'bekle') return;
      kok.updateMatrixWorld(true);
      O.nokta('kalca', 0, 0, 0, H0);
      bas0.set(p);
      hBas = H0.y;
      kopyala(fs[0], f0[0]); kopyala(fs[1], f0[1]);
      hed.set(tx, ty, z0 + 0.12);
      const kx = kok.position.x, kz = kok.position.z;
      const dx = tx - kx, adx = Math.abs(dx);
      sd = dx >= 0 ? 1 : -1;
      if (adx < 0.55 && ty < 1.3) {
        tur = 'orta';
        Te = 0.22;
      } else if (adx < 0.85 && ty >= 1.3) {
        tur = 'zipla';
        ziplaH = sinir(ty - 2.05, 0, 0.42) + 0.1;
        Te = 0.3 + ziplaH * 0.3;
      } else {
        tur = 'dalis';
        yuk = sinir((ty - 0.4) / 1.6, 0, 1);
        the = sinir(Math.atan2(adx, ty - 0.62 + 1.8 * yuk), 0.6, 1.5);
        alc = sinir(1 - yuk / 0.35, 0, 1);
        const of = elOfset(sd, the, yuk, _a);
        He.set(tx - of.x, ty - of.y, hed.z - of.z);
        He.x = H0.x + sinir(He.x - H0.x, -K.erisim, K.erisim);
        He.y = sinir(He.y, 0.24, 1.38);
        Te = 0.3 + 0.1 * Math.abs(He.x - H0.x) + 0.08 * Math.max(0, He.y - 0.9);
      }
      Te /= K.hiz;
      if (varis !== undefined && varis > Te) Te = Math.min(varis, Te * 1.5);
      else if (varis !== undefined && varis < Te) Te = Math.max(Te * K.hizli, varis);
      const jn = sd > 0 ? 0 : 1, jf = 1 - jn;
      if (tur === 'orta') {
        const dxT = (hed.x - x0) * 0.75, a = f0[jn], b = f0[jf];
        const sik = hed.y < 0.55 ? 0.12 : 0;
        const la = ayak(a.x + dxT + sd * (0.06 - sik), a.z + 0.06, a.psi), lb = ayak(b.x + dxT * 0.85 + sd * sik, b.z + 0.04, b.psi);
        plan[jn] = [hava(0, 0.55 * Te, st(a, a.th), st(la, -0.1), 0.06), yer(0.55 * Te, 99, la, [0.05, -0.1])];
        plan[jf] = [yer(0, 0.3 * Te, b), hava(0.3 * Te, 0.9 * Te, st(b, 0.3), st(lb, 0), 0.04), yer(0.9 * Te, 99, lb)];
      } else if (tur === 'zipla') {
        const acil = varis !== undefined && varis < Te ? sinir((Te - varis) / (0.5 * Te), 0, 1) : 0;
        tc = lerp(0.09, 0.03, acil);
        tk = lerp(Math.min(0.22, Te * 0.6), Math.min(0.11, Te * 0.4), acil);
        tIn = 9;
      } else {
        sp = sinir(0.08 / Te, 0.14, 0.25);
        const tpo = sp * Te;
        vyE = He.y >= H0.y ? -0.16 / (0.28 * Te) : 1.6 * (He.y - H0.y) / Te;
        tDus = Math.max(0.22, (vyE + Math.sqrt(vyE * vyE + 19.6 * Math.max(0, He.y - 0.2))) / 9.8);
        kay = sd * sinir(0.72 * Math.abs(He.x - H0.x) / Te * tDus * 0.575, 0.08, 0.6);
        kay = sinir(He.x + kay, -3.4, 3.4) - He.x;
        const a = f0[jn], b = f0[jf];
        const bu = st(b, 0.7, 0.25); bu.x += sd * 0.1; bu.z += 0.04;
        const tA = Math.min(0.08, tpo * 0.8), tB = Math.max(0.66 * Te, tA + 0.05), an = st(a, 0, 0); an.x += sd * 0.55; an.z += 0.03; an.yuk = 1; const ak = st(an, 1.1, 0.2); ak.x += sd * 0.25;
        plan[jn] = [hava(0, tA, st(a, 0.1), an, 0.05), yer(tA, tB, an, null, [0.4 * Te, tB, 0.9]), hava(tB, tB + 0.2, st(an, 0.9), ak, 0.06, [1, 0, 0.1, 1]), fk(tB + 0.2, 99)];
        const tF0 = 0.42 * Te, tF1 = 0.64 * Te;
        plan[jf] = [yer(0, tF0, b, null, [0, tF0, 0.5]), hava(tF0, tF1, st(b, 0.5), bu, 0.06, [1, 0, 0.6, 1]), fk(tF1, 99)];
      }
      kok.position.set(kx, 0, kz); kok.rotation.y = 0;
      O.poz(p); kok.updateMatrixWorld(true);
      K.durum = tur; K.t = 0;
      return tur;
    };

    K.tut = function (tp, mesh) {
      if (!K.tutuyor && tp && O.tutusBasla) O.tutusBasla(tp, mesh);
      K.tutuyor = true;
    };
    K.tepki = function (tt) {
      tepki = tt;
      if (K.durum !== 'ayakta') ayaktaGec(kok.position.x, kok.position.z);
      r.set(p);
      K.durum = 'tepki'; K.t = 0;
    };

    K.guncelle = function (dt) {
      K.t += dt;
      const u = K.t;
      if (K.tutuyor && O.tutus) O.tutus.t += dt;
      uzanGuncelle(dt);
      if (K.durum === 'bekle') {
        if (hz) { hz = Math.min(1, hz + dt * 3); hzT += dt; }
        const w = yumusak(hz);
        p.set(POZ.kaleciHazir);
        if (w > 0) PN.karistir(POZ.kaleciHazir, POZ.kaleciCok, w, p);
        const sal = Math.sin(u * 2.6), nef = Math.sin(u * 1.9), ser = 1 - w * 0.7;
        p[14] += 0.06 * Math.sin(u * 2.3) * ser; p[17] -= 0.06 * Math.sin(u * 2.3 + 0.4) * ser;
        p[2] -= 0.035 * sal * ser; p[5] += 0.03 * sal * ser; p[11] += 0.025 * sal * ser;
        p[45] -= 0.025 * nef; p[48] += 0.02 * nef; p[51] += 0.02 * nef;
        let h = lerp(hHaz, hCok, w) - 0.008 * (1 + nef) * ser, hop = 0;
        if (hzT >= 0.5 && hzT < 0.72) { hop = Math.sin(Math.PI * (hzT - 0.5) / 0.22); h += 0.06 * hop; }
        for (let j = 0; j < 2; j++) {
          kopyala(dur[j], fs[j]);
          const yk = j === 0 ? sal : -sal;
          const th = 0.07 + 0.08 * w + 0.025 * Math.max(0, -yk) * ser + 0.3 * hop;
          fs[j].th = th; fs[j].tb = -th; fs[j].y = 0.035 * hop; fs[j].yuk = hop > 0 ? 0 : 1;
        }
        uzanOn(x0 + 0.025 * sal * ser, h);
        uygula(ux, z0, uh);
      } else if (K.durum === 'orta') {
        const s = sinir(u / Te, 0, 1), w = yumusak(s);
        const alcak = hed.y < 0.55;
        q.set(alcak ? DIZ_KURTAR : POZ.kaleciCok);
        if (!alcak) {
          const kol = -1.25 - sinir((hed.y - 0.9) * 0.9, -0.4, 0.6);
          q[12] = kol; q[15] = kol; q[14] = -0.1; q[17] = 0.1; q[18] = -0.5; q[21] = -0.5; q[3] = 0.15; q[19] = 0.5; q[22] = -0.5;
        } else {
          q[3] = 0.85; q[12] = -1.2; q[15] = -1.2; q[14] = -0.14; q[17] = 0.14; q[18] = -0.15; q[21] = -0.15; q[19] = 0.5; q[22] = -0.5;
        }
        if (K.tutuyor) { const hg = PN.sarilmaPozu(sd, 0, r); hg[42] = 0; hg[43] = 0; PN.karistir(q, hg, yumusak((u - Te) / 0.3), q); }
        PN.karistir(bas0, q, w, p);
        const dx = (hed.x - x0) * 0.75 * w;
        ayakOku(plan[0], u, fs[0]); ayakOku(plan[1], u, fs[1]);
        let h = lerp(hBas, alcak ? hDiz : hCok - 0.02, w);
        if (K.tutuyor) h = lerp(h, hCok + 0.04, yumusak((u - Te) / 0.3));
        uzanOn(x0 + dx, h);
        uygula(ux, z0 + 0.1 * w, uh);
        if (u > Te + (K.tutuyor ? 0.8 : 1.2)) ayaktaGec(kok.position.x, kok.position.z);
      } else if (K.durum === 'zipla') {
        const s = u / Te;
        q.set(POZ.kollarYukari);
        const egim = sinir((hed.x - x0) * 0.35, -0.3, 0.3);
        q[2] = -egim; q[12] = -2.85; q[15] = -2.85; q[14] = -0.08 + egim * 0.3; q[17] = 0.08 + egim * 0.3; q[18] = -0.2; q[21] = -0.2; q[19] = 1.45; q[22] = -1.45;
        PN.karistir(bas0, q, yumusak(s / 0.7), p);
        const tepe = hDik + ziplaH, v0 = 9.8 * (Te - tk), y0 = tepe - 4.9 * (Te - tk) * (Te - tk);
        let y, yerde = true;
        if (u < tc) y = hermit(hBas, 0, hBas - 0.05, 0, tc, u / tc);
        else if (u < tk) y = hermit(hBas - 0.05, 0, y0, v0, tk - tc, (u - tc) / (tk - tc));
        else if (u < tIn) {
          const g = u - Te;
          y = tepe - 4.9 * g * g;
          yerde = false;
          if (u > Te && y < hDik + 0.04) { tIn = u; vIn = 9.8 * g; yIn = y; }
        } else {
          const g = u - tIn;
          if (g < 0.16) y = hermit(yIn, -vIn, hDik - 0.12, 0, 0.16, g / 0.16);
          else y = hermit(hDik - 0.12, 0, hDik, 0, 0.3, Math.min(1, (g - 0.16) / 0.3));
        }
        const dr = (hed.x - x0) * 0.5 * yumusak((u - tk) / Math.max(0.05, Te - tk));
        const fy = yerde && u >= tIn ? 0 : Math.max(0, y - hDik - 0.05);
        let th = 0.6;
        if (u < tk) th = 0.6 * yumusak((u - tc) / (tk - tc));
        else if (u >= tIn) th = 0.6 * (1 - yumusak((u - tIn) / 0.08));
        for (let j = 0; j < 2; j++) {
          kopyala(f0[j], fs[j]);
          fs[j].x += dr;
          fs[j].th = th; fs[j].tb = -th * 0.7; fs[j].y = fy; fs[j].yuk = 0;
        }
        uygula(x0 + dr, z0 + 0.08 * yumusak(s), y, false);
        if (u > tIn + 0.5) ayaktaGec(kok.position.x, kok.position.z);
      } else if (K.durum === 'dalis') {
        const s = sinir(u / Te, 0, 1);
        const th = the * Math.min(1, s * (0.75 + 0.25 * s));
        PN.ucusPozu(sd, th, yuk, q);
        const yk = Math.sin(Math.PI * sinir(s / 0.35, 0, 1)), dz = Math.sin(Math.PI * sinir((s - 0.05) / 0.8, 0, 1));
        const jn = sd > 0 ? 0 : 3, jf = sd > 0 ? 3 : 0;
        q[0] += 0.18 * yk; q[3] += 0.38 * yk; q[9] -= 0.15 * yk; q[5] -= sd * 0.12 * yk;
        q[24 + jf] -= 0.55 * dz; q[30 + jf] += 0.6 * dz; q[36 + jf] += 0.2 * dz;
        q[24 + jn] += 0.1 * dz; q[30 + jn] -= 0.15 * dz;
        const bk = Math.sin(Math.PI * sinir((s - 0.2) / 0.6, 0, 1)); q[30 + jn] += 0.5 * bk; q[24 + jn] += 0.15 * bk;
        const acik = 1 - yumusak((s - 0.12) / 0.55);
        q[26 + jf] -= sd * 0.6 * acik; q[26 + jn] += sd * 0.25 * acik;
        const kl = yumusak((s - 0.18) / 0.3) * (1 - yumusak((s - 0.75) / 0.25)); q[26 + jn] -= sd * 0.45 * kl; q[24 + jn] -= 0.25 * kl;
        if (alc > 0) { q[26 + jf] += sd * 0.42 * acik * alc; q[26 + jn] += sd * 0.32 * kl * alc; }
        { const sr = sd * 0.4 * sinir(1 - yuk / 0.6, 0, 1) * yumusak((s - 0.2) / 0.45); q[26] += sr; q[29] += sr; }
        const yuklenme = 1 - yumusak(s / 0.2);
        q[24 + jn] += 0.2 * yuklenme; q[30 + jn] += 0.16 * yuklenme; q[24 + jf] -= 0.07 * yuklenme;
        q[3] += 0.07 * yuklenme; q[0] += 0.035 * yuklenme;
        q[12] += sd * 0.06 * yuklenme; q[15] += sd * 0.06 * yuklenme;
        const yan = sd * 0.75 * Math.sin(Math.PI * sinir(s / 0.75, 0, 1)) * (1 - yumusak((s - 0.35) / 0.4));
        q[14] += yan; q[17] += yan * 0.8;
        const al = (1 - yuk) * (1 - 0.7 * alc) * (1 - yumusak((s - 0.28) / 0.5)), an = sd > 0 ? 12 : 15, au = 27 - an;
        q[an] = lerp(q[an], -0.45, al); q[an + 1] = lerp(q[an + 1], 0, al); q[an + 2] = lerp(q[an + 2], sd * 1.2, al); q[an + 6] = lerp(q[an + 6], -0.15, al);
        q[au] = lerp(q[au], -1.35, al); q[au + 1] = lerp(q[au + 1], 0, al); q[au + 2] = lerp(q[au + 2], sd * 0.5, al); q[au + 6] = lerp(q[au + 6], -0.55, al);
        if (K.tutuyor) { PN.sarilmaPozu(sd, th, r); PN.karistir(q, r, yumusak((u - Te * 0.9) / 0.25), q); }
        zincirKaristir(bas0, q, s * 1.35, p);
        {
          const li = PN.onKol(sd, yuk), wl = yumusak((s * 1.35 - 0.06) / 0.45);
          for (let c = 0; c < 3; c++) { const a = 12 + li * 3 + c, b = 18 + li * 3 + c; p[a] = bas0[a] + (q[a] - bas0[a]) * wl; p[b] = bas0[b] + (q[b] - bas0[b]) * wl; }
        }
        const v = sinir((s - 0.2) / 0.8, 0, 1), Hp = He.y + 0.08;
        let y = He.y >= H0.y ? (v < 0.65 ? H0.y + (Hp - H0.y) * (1 - (1 - v / 0.65) * (1 - v / 0.65)) : Hp - 0.08 * Math.pow((v - 0.65) / 0.35, 2)) : H0.y + (He.y - H0.y) * Math.pow(v, 1.3);
        y -= 0.13 * Math.sin(Math.PI * Math.min(1, s / 0.85));
        const sk = Math.min(1, s / 0.85), dI = sk - 0.45, itisG = (dI < 0 ? 1.603 * sk * sk / 0.9 : 0.3607 + 1.603 * (dI - dI * dI / 2)) + 0.4 * Math.max(0, s - 0.85);
        Hd.set(H0.x + (He.x - H0.x) * itisG, y, H0.z + (He.z - H0.z) * itisG);
        kalcaKoy(Hd, p);
        ayakOku(plan[0], u, fs[0]); ayakOku(plan[1], u, fs[1]);
        BK.coz(fs, p);
        for (let j = 0; j < 2; j++) if (fs[j].w < 1 || fs[j].y > 0.001) BK.kaldir(j, 0.005, p);
        if (s > 0.3) { const m = BK.zemin(); if (m < 0) { kok.position.y -= m; kok.updateMatrixWorld(true); } }
        {
          const ah = yumusak((s - 0.1) / 0.4), li = PN.onKol(sd, yuk);
          avucHizala(li, AV.set(sd * 0.35, yuk > 0.5 ? 0.35 : 0.1, 1).normalize(), ah);
          avucHizala(1 - li, AV.set(0, 0.25, 1).normalize(), ah * 0.8);
        }
        if (u >= Te) { K.durum = 'dus'; K.t = 0; bas0.set(p); Hs.copy(Hd); dusY = 0; dY0 = 0; kcS = 0; }
      } else if (K.durum === 'dus') {
        PN.yatisPozu(sd, q);
        if (K.tutuyor) { PN.sarilmaPozu(sd, 1.5, r); PN.karistir(q, r, 0.85, q); }
        const eo = 1 - yumusak((u - tDus * 0.5) / (tDus * 0.6)), eb = 1 - yumusak((u - tDus * 0.7) / (tDus * 0.45));
        q[2] -= sd * 0.05 * eo; q[5] += sd * 0.15 * eo; q[12 + (sd > 0 ? 0 : 3)] += 0.5 * eo;
        q[30] += 0.35 * eb; q[33] += 0.35 * eb;
        PN.karistir(bas0, q, yumusak(u / (tDus * 0.95)), p);
        const ust = sinir((Hs.y - 0.3) / 0.6, 0, 1), on1 = Math.sin(Math.PI * sinir(u / (tDus * 1.1), 0, 1)), ds = Math.sin(Math.PI * sinir((u - tDus * 0.35) / (tDus * 0.9), 0, 1));
        p[2] += sd * 0.1 * ust * on1;
        p[18] -= 0.45 * ds; p[21] -= 0.45 * ds; p[12] += 0.25 * ds; p[15] += 0.25 * ds;
        const s = sinir(u / (tDus * 1.15), 0, 1);
        Hd.set(Hs.x + kay * (1 - (1 - s) * (1 - s)), Hs.y + vyE * u - 4.9 * u * u, Hs.z + 0.08 * s);
        kalcaKoy(Hd, p);
        const m = BK.zemin();
        if (m < 0) { kok.position.y -= m; kok.updateMatrixWorld(true); if (!dusY) dY0 = u; dusY = 1; }
        if (dusY || u > tDus * 0.7) {
          const jt = sd > 0 ? 3 : 0, jb = 3 - jt;
          kcS = yumusak((u - Math.min(dusY ? dY0 : u, tDus * 0.7)) / 0.25) * (K.tutuyor ? 0.7 : 1);
          p[24 + jt] -= 1.25 * kcS; p[30 + jt] += 1.55 * kcS; p[24 + jb] -= 0.9 * kcS; p[30 + jb] += 1.3 * kcS;
          O.poz(p); kok.updateMatrixWorld(true);
          const m2 = BK.zemin();
          if (m2 < 0) { kok.position.y -= m2; kok.updateMatrixWorld(true); }
        }
        if (u >= tDus * 1.15 && (dusY || u > tDus * 2)) { K.durum = 'yat'; K.t = 0; bas0.set(p); Ks.copy(kok.position); }
      } else if (K.durum === 'yat') {
        p.set(bas0);
        if (!K.tutuyor) {
          const w = yumusak(u / 0.5), jt = sd > 0 ? 3 : 0, jb = 3 - jt;
          p[12 + jt] += 0.9 * w; p[14 + jt] += 0.3 * sd * w; p[18 + jt] -= 0.6 * w;
          p[12 + jb] += 0.15 * w; p[14 + jb] += 0.15 * sd * w; p[18 + jb] -= 0.2 * w;
          p[24 + jt] -= 0.5 * w; p[26 + jt] += 0.13 * sd * w; p[30 + jt] += 0.55 * w;
          p[3] += 0.18 * w; p[9] -= 0.25 * w;
        }
        {
          const cm = K.tutuyor ? 0.7 : 1, c = kcS + (cm - kcS) * yumusak(u / 0.3), e = c - kcS, jt = sd > 0 ? 3 : 0, jb = 3 - jt;
          p[24 + jt] -= 1.25 * e; p[30 + jt] += 1.55 * e; p[24 + jb] -= 0.9 * e; p[30 + jb] += 1.3 * e;
          p[3] += 0.3 * c; p[9] += 0.15 * c; p[0] += 0.15 * c;
          PN.sarilmaPozu(sd, 1.5, r);
          for (let jj = 0; jj < 6; jj += 3) { const kw = (jj === jt ? 0.75 : 0.15) * c; for (let i = 0; i < 3; i++) { p[12 + jj + i] = lerp(p[12 + jj + i], r[12 + jj + i], kw); p[18 + jj + i] = lerp(p[18 + jj + i], r[18 + jj + i], kw); } }
        }
        if (K.tutuyor) p[3] += 0.04 * Math.sin(u * 3);
        p[4] += 0.01 * Math.sin(u * 2.4);
        yereKoy(Ks.x, Ks.z);
        if (u > (K.tutuyor ? 0.42 : 0.55)) {
          K.durum = 'kalk'; K.t = 0; yakala = false; kHiz = K.tutuyor ? 1.42 : 1.22;
          for (let i = 0; i < 6; i++) { if (sd > 0) Km[i].set(KALKL[i]); else aynala(KALKL[i], Km[i]); }
          r.set(p);
          kTr = PN.Iz([[0, r], [0.4, Km[0]], [0.75, Km[1]], [1.05, Km[2]], [1.22, Km[3]], [1.4, Km[4]], [1.75, Km[5]], [2.1, POZ.dik]]);
        }
      } else if (K.durum === 'kalk') {
        K.t += dt * (kHiz - 1);
        const u = K.t;
        kTr(u, p);
        let hx = Ks.x, hzz = Ks.z;
        if (yakala) { const w = yumusak((u - 1.7) / 0.4); hx = lerp(Ks.x, Hs.x, w); hzz = lerp(Ks.z, Hs.z, w); }
        yereKoy(hx, hzz, u > 1.05 && u < 1.4);
        if (u >= 1.4 && !yakala) {
          yakala = true;
          const jo = sd > 0 ? 1 : 0, ja = 1 - jo;
          const on = BK.olc(jo, ayak(0, 0, 0)), ar = BK.olc(ja, ayak(0, 0, 0));
          const th0 = Math.max(0, on.th); on.y = 0; on.th = 0; on.tb = 0; on.yuk = 1; on.psi = jo ? -0.1 : 0.1;
          const ds = ayak(on.x + sd * 0.27, on.z, ja ? -0.1 : 0.1);
          const arT = st(ar, sinir(ar.th, 0, 1.2), 0); arT.yuk = 1;
          plan[jo] = [yer(u, 99, on, [0.3, th0])];
          plan[ja] = [yer(u, 1.75, arT, null, [1.45, 1.75, 0.9]), hava(1.75, 2.05, st(arT, 0.9, 0), st(ds, 0), 0.05), yer(2.05, 99, ds)];
          Hs.set((on.x + ds.x) * 0.5, 0, (on.z + ds.z) * 0.5 + 0.03);
        }
        if (yakala) {
          ayakOku(plan[0], u, fs[0]); ayakOku(plan[1], u, fs[1]);
          const w = yumusak((u - 1.4) / 0.15);
          fs[0].w *= w; fs[1].w *= w;
          BK.dusur(fs, p);
          BK.coz(fs, p);
        }
        if (u >= 2.12) {
          ayakOku(plan[0], 3, fs[0]); ayakOku(plan[1], 3, fs[1]);
          ayaktaGec(hx, hzz);
        }
      } else if (K.durum === 'ayakta') {
        p.set(POZ.dik);
        p[3] += 0.015 * Math.sin(u * 2);
        if (u < 0.4) PN.karistir(bas0, p, yumusak(u / 0.4), p);
        kopyala(dur[0], fs[0]); kopyala(dur[1], fs[1]);
        uzanOn(Hs.x, lerp(hR, hDik, yumusak(u / 0.4)));
        uygula(ux, Hs.z, uh);
      } else if (K.durum === 'tepki') {
        const w = yumusak(u / 0.4);
        let h = hDik;
        if (tepki === 'sevinc') {
          q.set(POZ.yumruk);
          q[17] -= 0.15 * Math.sin(u * 9);
          PN.karistir(r, q, w, p);
        } else {
          q.set(POZ.egil);
          PN.karistir(r, q, w, p);
          h = hEgil;
        }
        kopyala(dur[0], fs[0]); kopyala(dur[1], fs[1]);
        uygula(Hs.x, Hs.z, lerp(hR, h, w));
      }
      yay.uygula(p, dt);
      if (UYGUN[K.durum] || K.durum === 'dus') uzanSon();
      return p;
    };
    K.elOrta = function (out) { kok.updateMatrixWorld(true); return O.elOrta(out); };
    K.topTut = function (out) {
      if (O.tutus && O.tutus.a) return out.copy(O.tutus.p);
      kok.updateMatrixWorld(true);
      O.elOrta(out);
      O.nokta('govde', 0, 0.28, 0.24, _a);
      return out.lerp(_a, 0.35);
    };
    return K;
  };
})();
