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

  function ayak(x, z, psi) { return { x: x, y: 0, z: z, psi: psi, th: 0, tb: 0, w: 1, yuk: 1, a: 0, ba: 0, bk: 0 }; }
  function st(f, th, y) { return { x: f.x, y: y === undefined ? f.y : y, z: f.z, psi: f.psi, th: th, tb: th > 0 ? -th : 0, w: 1, yuk: 0, a: 0, ba: 0, bk: 0 }; }
  function kopyala(a, b) { b.x = a.x; b.y = a.y; b.z = a.z; b.psi = a.psi; b.th = a.th; b.tb = a.tb; b.w = a.w; b.yuk = a.yuk; b.a = a.a || 0; b.ba = a.ba || 0; b.bk = a.bk || 0; return b; }
  function yer(t0, t1, f, inis, kalk) { return { tur: 0, t0: t0, t1: t1, f: f, inis: inis || null, kalk: kalk || null }; }
  function hava(t0, t1, a, b, h, w) { return { tur: 1, t0: t0, t1: t1, a: a, b: b, h: h, w: w || null }; }
  function fk(t0, t1) { return { tur: 2, t0: t0, t1: t1 }; }

  const EV = [0, 0, 0, 0, 0, 0, 0, 0];
  function ayakOku(pl, t, out) {
    let s = pl[pl.length - 1];
    for (let i = 0; i < pl.length; i++) if (t < pl[i].t1) { s = pl[i]; break; }
    out.a = 0; out.ba = 0; out.bk = 0;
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
    } else if (s.tur === 3) {
      s.yol(t, EV);
      out.x = EV[0]; out.y = EV[1]; out.z = EV[2]; out.psi = EV[3]; out.th = EV[4]; out.tb = EV[5]; out.ba = EV[6]; out.bk = sinir(EV[7], 0, 1);
      out.a = 1; out.w = 1; out.yuk = 0;
    } else { out.w = 0; out.yuk = 0; }
    return out;
  }

  function ayakUcu(f, th) {
    const c = Math.cos(th), s = Math.sin(th);
    let ly, zz;
    if (th >= 0) { ly = 0.075 * c + 0.13 * s; zz = 0.13 + 0.075 * s - 0.13 * c; }
    else { ly = 0.075 * c - 0.08 * s; zz = -0.08 + 0.075 * s + 0.08 * c; }
    return [f.x + zz * Math.sin(f.psi), (f.y || 0) + ly, f.z + zz * Math.cos(f.psi)];
  }
  function egri(t0, t1, yol) { return { tur: 3, t0: t0, t1: t1, yol: yol }; }
  function savur(t0, t1, A, thA, B, thB, h1, h2, b1) {
    const a = ayakUcu(A, thA), b = ayakUcu(B, thB), d = t1 - t0, dp = aciFark(A.psi, B.psi), bz = b1 === undefined ? 0.5 : b1;
    function n(u, w, y, ba, bk, th) { return { t: t0 + d * u, v: [lerp(a[0], b[0], w), y, lerp(a[2], b[2], w), A.psi + dp * u, th, 0, ba, bk] }; }
    const s = n(0, 0, a[1], bz * 0.6, 0, thA), e = n(1, 1, b[1], 0, 0, thB);
    s.v[5] = -thA; e.v[5] = 0;
    return egri(t0, t1, Yol([s, n(0.26, 0.1, Math.max(a[1], h1), bz, 1, thA), n(0.6, 0.6, h2, bz * 0.35, 1, 0), n(0.86, 0.95, b[1] + 0.06, -0.05, 0.6, thB), e]));
  }

  function Bacak(O) {
    const k = O.k, kok = O.kok;
    const ADL = [['uySol', 'baSol', 'aySol', 'parmakSol', 24, 30, 36, 60], ['uySag', 'baSag', 'aySag', 'parmakSag', 27, 33, 39, 63]];
    const A = new T.Vector3(), H = new T.Vector3(), V = new T.Vector3(), W = new T.Vector3(), P = new T.Vector3();
    const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), S = new T.Vector3(), XE = new T.Vector3(1, 0, 0);
    const Qk = new T.Quaternion(), Qi = new T.Quaternion(), Qu = new T.Quaternion(), Qb = new T.Quaternion(), Qf = new T.Quaternion(), Qa = new T.Quaternion();
    const M = new T.Matrix4(), E = new T.Euler(), EF = new T.Euler(0, 0, 0, 'YXZ');
    const B = {}, DZ = new T.Vector3(), QW = new T.Quaternion();
    function bilek(f, out) {
      const c = Math.cos(f.th), s = Math.sin(f.th);
      let ly, zz;
      if (f.th >= 0) { ly = 0.075 * c + 0.13 * s; zz = 0.13 + 0.075 * s - 0.13 * c; }
      else { ly = 0.075 * c - 0.08 * s; zz = -0.08 + 0.075 * s + 0.08 * c; }
      return out.set(f.x + zz * Math.sin(f.psi), f.y + ly, f.z + zz * Math.cos(f.psi));
    }
    B.bilek = bilek;
    B.dusur = function (fs, p, y) {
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
      if (y) {
        const is = sinir(Math.max(dm, -0.4), y.d - y.h, Math.min(0, y.d + y.h)) - y.d;
        y.s = sinir(is, y.s - y.h * y.iv, y.s + y.h * y.iv);
        y.d = Math.min(0, y.d + y.s); dm = y.d;
      }
      if (dm < 0) { p[43] += Math.max(dm, -0.4); O.poz(p); kok.updateMatrixWorld(true); }
      return dm;
    };
    B.katla = function (fs, p, m, y0) {
      let y = 0;
      for (let j = 0; j < 2; j++) {
        const f = fs[j];
        if (!f || f.w <= 0) continue;
        bilek(f, A); H.setFromMatrixPosition(k[ADL[j][0]].matrixWorld);
        const h2 = (A.x - H.x) * (A.x - H.x) + (A.z - H.z) * (A.z - H.z);
        if (h2 < m * m) y = Math.max(y, (A.y + Math.sqrt(m * m - h2) - H.y) * f.w);
      }
      const is = sinir(y, Math.max(0, y0.u - y0.h), y0.u + y0.h) - y0.u;
      y0.v = sinir(is, y0.v - y0.h * y0.iv, y0.v + y0.h * y0.iv);
      y0.u = Math.max(0, y0.u + y0.v);
      if (y0.u > 0) { p[43] += y0.u; O.poz(p); kok.updateMatrixWorld(true); }
      return y0.u;
    };
    B.coz = function (fs, p) {
      k.kalca.matrixWorld.decompose(S, Qk, X);
      Qi.copy(Qk).invert();
      for (let j = 0; j < 2; j++) {
        const f = fs[j];
        if (!f || f.w <= 0) continue;
        const d = ADL[j], w = Math.min(1, f.w);
        if (f.a) A.set(f.x, f.y, f.z); else bilek(f, A);
        H.setFromMatrixPosition(k[d[0]].matrixWorld);
        V.subVectors(A, H).applyQuaternion(Qi);
        let L = V.length();
        if (L < 1e-5) continue;
        W.copy(V).divideScalar(L);
        L = sinir(L, 0.25, L1 + L2 - 0.0005);
        if (f.dz) P.copy(f.dz).applyQuaternion(Qi); else P.set(Math.sin(f.psi), 0, Math.cos(f.psi)).applyQuaternion(Qi);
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
        let o = d[4];
        if (w < 1) Qu.copy(QW.setFromEuler(E.set(p[o], p[o + 1], p[o + 2], 'XYZ')).slerp(Qu, w));
        E.setFromQuaternion(Qu, 'XYZ');
        p[o] = E.x; p[o + 1] = E.y; p[o + 2] = E.z;
        o = d[5];
        p[o] += (kd - p[o]) * w; p[o + 1] -= p[o + 1] * w; p[o + 2] -= p[o + 2] * w;
        if (f.sab) continue;
        E.setFromQuaternion(Qa, 'XYZ');
        if (f.bk > 0) { E.x = lerp(E.x, f.ba, f.bk); E.y *= 1 - f.bk; E.z *= 1 - f.bk; }
        o = d[6];
        p[o] += (E.x - p[o]) * w; p[o + 1] += (E.y - p[o + 1]) * w; p[o + 2] += (E.z - p[o + 2]) * w;
        o = d[7];
        p[o] += (f.tb * (1 - (f.bk || 0)) - p[o]) * w;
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
      fo.y += c - m; fo.w = 1; fo.sab = 1;
      X.setFromMatrixPosition(k[ADL[j][0]].matrixWorld); fo.dz = DZ.setFromMatrixPosition(k[ADL[j][1]].matrixWorld).sub(X);
      fk2[0] = null; fk2[1] = null; fk2[j] = fo;
      B.coz(fk2, p);
      return c - m;
    };
    B.govdeAlt = function () {
      const c = O.kapsuller();
      let m = 9;
      for (let i = 0; i < c.length; i++) {
        if (c[i].tur === 'el' || c[i].tur === 'kol' || c[i].tur === 'ayak') continue;
        const y = Math.min(c[i].a.y, c[i].b.y) - c[i].r;
        if (y < m) m = y;
      }
      return m;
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
  const YAY_SUT = kanallar([[3, 38, 0.8], [45, 34, 0.75], [6, 26, 0.8], [9, 24, 0.75], [48, 30, 0.8], [51, 30, 0.8], [12, 40, 0.82], [15, 40, 0.82], [18, 28, 0.66], [21, 28, 0.66], [54, 18, 0.6], [57, 18, 0.6]]);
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

  const VURUS_T = 1.06, PIS = Math.PI;
  const KOS_YOL = [[-1.06, -1.74, 3.0, 0.95], [-0.93, -1.72, 2.92, 0.935], [-0.76, -1.66, 2.55, 0.885], [-0.54, -1.42, 1.86, 0.9], [-0.31, -1.06, 1.09, 0.89], [-0.22, -0.93, 0.64, 0.865], [-0.145, -0.82, 0.24, 0.805], [-0.075, -0.695, -0.05, 0.735], [0, -0.6, -0.21, 0.695], [0.075, -0.545, -0.33, 0.745], [0.15, -0.5, -0.46, 0.81], [0.26, -0.475, -0.71, 0.865], [0.4, -0.5, -1.1, 0.875], [0.52, -0.54, -1.42, 0.88], [0.76, -0.59, -1.88, 0.905], [1.02, -0.6, -2.08, 0.94], [1.2, -0.6, -2.1, 0.95]];
  const KOS_YON = [[-1.06, 0.54], [-0.76, 0.56], [-0.5, 0.62], [-0.3, 0.68], [-0.145, 0.66], [-0.075, 0.55], [0, 0.4], [0.08, 0.22], [0.16, 0.1], [0.28, 0.04], [0.6, 0.02], [1.2, 0]];
  const KOS_DON = [[-1.06, 0], [-0.6, 0.06], [-0.3, 0.3], [-0.1, 0.6], [0, 0.62], [1.2, 0.7]];
  const AYAK_YER = { R1: [-1.6, 2.5, 0.52], L1: [-1.47, 1.84, 0.56], R2: [-1.0, 1.12, 0.66], PL: [-0.31, -0.29, 0.34], R3: [-0.47, -1.0, 0.12], L3: [-0.67, -1.7, 0.0], R4: [-0.49, -2.12, 0.1], L4: [-0.72, -2.1, -0.1] };
  const VUR_YOL = [[-0.145, -1.02, 0.45, 0.66, 0.72, 0.7], [-0.1, -0.95, 0.47, 0.41, 0.78, 0.75], [-0.06, -0.72, 0.335, 0.33, 0.85, 0.7], [-0.03, -0.42, 0.18, 0.26, 0.92, 0.58], [0, -0.075, 0.125, 0.15, 0.95, 0.5], [0.035, 0.16, 0.25, -0.21, 0.8, 0.55], [0.08, 0.19, 0.5, -0.7, 0.55, 0.62], [0.13, 0.02, 0.61, -0.95, 0.35, 0.55], [0.18, -0.19, 0.45, -1.04, 0.22, 0.35], [0.225, -0.37, 0.235, -1.03, 0.14, 0.1]];
  const KG = [
    [-0.9, { kalca: [0.1, 0.05, 0.02], govde: [0.2, -0.08, 0], bas: [0.14, 0, 0], kolSol: [-0.28, 0, 0.16], kolSag: [0.28, 0, -0.18], onSol: [-0.55, 0, 0], onSag: [-0.45, 0, 0] }],
    [-0.75, { kalca: [0.15, 0.1, 0], govde: [0.24, -0.22, 0], bas: [0.12, 0.06, 0], kolSol: [-0.5, 0, 0.16], kolSag: [0.52, 0, -0.2], onSol: [-0.85, 0, 0], onSag: [-0.7, 0, 0] }],
    [-0.54, { kalca: [0.16, -0.1, 0], govde: [0.26, 0.24, 0], bas: [0.14, -0.06, 0], kolSol: [0.52, 0, 0.24], kolSag: [-0.5, 0, -0.16], onSol: [-0.75, 0, 0], onSag: [-0.85, 0, 0] }],
    [-0.34, { kalca: [0.12, 0.06, 0], govde: [0.25, -0.04, 0.02], bas: [0.24, 0, 0], kolSol: [-0.05, 0, 0.5], kolSag: [0.3, 0, -0.3], onSol: [-0.5, 0, 0], onSag: [-0.6, 0, 0] }],
    [-0.22, { kalca: [0.04, -0.06, -0.1], govde: [0.2, 0.22, 0.08], bas: [0.32, -0.05, 0], kolSol: [0.15, 0, 1.05], kolSag: [-0.05, 0, -0.38], onSol: [-0.32, 0, 0], onSag: [-0.55, 0, 0] }],
    [-0.145, { kalca: [-0.04, -0.15, -0.24], govde: [0.2, 0.38, 0.2], bas: [0.38, -0.1, 0.02], kolSol: [0.25, 0, 1.42], kolSag: [-0.22, 0, -0.42], onSol: [-0.2, 0, 0], onSag: [-0.62, 0, 0] }],
    [-0.07, { kalca: [-0.1, -0.05, -0.29], govde: [0.26, 0.24, 0.39], bas: [0.44, -0.08, 0.04], kolSol: [0.18, 0, 1.55], kolSag: [-0.2, 0, -0.48], onSol: [-0.22, 0, 0], onSag: [-0.6, 0, 0] }],
    [0, { kalca: [-0.16, 0.12, -0.26], govde: [0.36, -0.04, 0.44], bas: [0.46, 0, 0.04], kolSol: [-0.12, 0, 1.42], kolSag: [0.06, 0, -0.46], onSol: [-0.32, 0, 0], onSag: [-0.5, 0, 0] }],
    [0.075, { kalca: [-0.22, 0.25, -0.24], govde: [0.44, -0.3, 0.38], bas: [0.4, 0.06, 0.02], kolSol: [-0.65, 0, 1.0], kolSag: [0.4, 0, -0.56], onSol: [-0.5, 0, 0], onSag: [-0.42, 0, 0] }],
    [0.15, { kalca: [-0.2, 0.24, -0.18], govde: [0.4, -0.35, 0.24], bas: [0.2, 0.08, 0], kolSol: [-0.8, 0, 0.45], kolSag: [0.55, 0, -0.62], onSol: [-0.72, 0, 0], onSag: [-0.42, 0, 0] }],
    [0.26, { kalca: [-0.04, 0.1, -0.06], govde: [0.28, -0.14, 0.08], bas: [0.02, 0.04, 0], kolSol: [-0.42, 0, 0.4], kolSag: [0.32, 0, -0.55], onSol: [-0.6, 0, 0], onSag: [-0.5, 0, 0] }],
    [0.52, { kalca: [0.06, -0.06, 0], govde: [0.17, 0.1, 0], bas: [-0.02, 0, 0], kolSol: [0.25, 0, 0.28], kolSag: [-0.3, 0, -0.24], onSol: [-0.6, 0, 0], onSag: [-0.7, 0, 0] }],
    [0.78, { kalca: [0.02, 0.03, 0], govde: [0.11, -0.03, 0], bas: [-0.02, 0, 0], kolSol: [-0.12, 0, 0.22], kolSag: [0.14, 0, -0.24], onSol: [-0.5, 0, 0], onSag: [-0.42, 0, 0] }]
  ].map(function (k) { return [k[0], PN.pz(k[1])]; });

  const TEPKI = {
    yumruk: {
      v: [[0.25, 3.0], [0.55, 2.5], [0.8, 1.2], [0.98, 0.35], [1.2, 0.12], [1.36, 0.3], [1.6, 0.75], [1.9, 0.7], [2.2, 1.0], [4, 1.1]],
      yon: [[0.3, -0.5], [0.6, -0.8], [0.95, -1.25], [1.3, -1.35], [1.62, -1.55], [1.98, -2.35], [2.3, -2.8], [4, -2.95]],
      don: [[0.3, -0.35], [0.6, -0.8], [0.88, -1.5], [1.15, -1.3], [1.42, -1.32], [1.66, -1.55], [1.96, -2.35], [2.26, -2.8], [4, -2.95]],
      h: [[0.3, -0.06], [0.7, -0.09], [0.92, -0.14], [1.17, -0.4], [1.32, -0.37], [1.62, -0.11], [1.86, -0.045], [2.1, -0.03], [4, -0.03]],
      inis: [0.12, 0.4, 0.66, 0.92, 1.62, 1.97, 2.34, 2.74], kos: [1, 1, 0.9, 0.7, 0.2, 0, 0, 0], ov: [-0.02, -0.02, 0, 0.4, 0.06, 0.07, 0.08, 0.08],
      yer: { 2: [1.2, -0.52, 0.13], 3: [1.2, 0.4, 0.13] }, kalk: { 2: [0.96, 1.16, 1.12] }, sal: [[0, 0.8], [0.7, 0.4], [0.9, 0], [1.7, 0], [2, 0.12], [4, 0.12]],
      poz: [
        [0.24, { kalca: [0.06, 0, 0], govde: [0.1, 0, 0], bas: [-0.1, -0.1, 0], kolSol: [-0.05, 0, 0.8], kolSag: [-0.05, 0, -0.8], onSol: [-0.45, 0, 0], onSag: [-0.45, 0, 0] }],
        [0.62, { kalca: [0.05, 0, 0], govde: [0.12, -0.1, 0], bas: [-0.1, -0.2, 0], kolSol: [-0.1, 0, 0.85], kolSag: [0.2, 0, -1.0], onSol: [-0.6, 0, 0], onSag: [-0.8, 0, 0] }],
        [0.95, { kalca: [-0.04, -0.1, 0], govde: [-0.06, -0.36, -0.06], bas: [-0.05, 0.2, 0], kolSol: [-0.75, 0, 0.55], kolSag: [0.25, 0, -2.0], onSol: [-0.9, 0, 0], onSag: [-1.55, 0, 0] }],
        [1.17, { kalca: [0.16, 0.1, 0], govde: [0.62, 0.34, 0.06], bas: [-0.22, -0.1, 0], kolSol: [0.6, 0, 0.45], kolSag: [-0.85, 0, -0.12], onSol: [-1.3, 0, 0], onSag: [-0.35, 0, 0] }],
        [1.36, { kalca: [0.14, 0.06, 0], govde: [0.55, 0.22, 0.04], bas: [-0.25, 0, 0], kolSol: [0.4, 0, 0.4], kolSag: [-0.6, 0, -0.16], onSol: [-1.35, 0, 0], onSag: [-0.95, 0, 0] }],
        [1.68, { kalca: [0.04, 0, 0], govde: [0.16, 0, 0], bas: [-0.18, 0, 0], kolSol: [0.12, 0, 0.42], kolSag: [0.05, 0, -0.42], onSol: [-1.55, 0, 0], onSag: [-1.6, 0, 0] }],
        [2.05, { govde: [0.05, 0, 0], bas: [-0.2, 0, 0], kolSol: [0.12, 0, 0.36], kolSag: [0.02, 0, -0.36], onSol: [-1.5, 0, 0], onSag: [-1.7, 0, 0] }],
        [2.35, { govde: [0.12, 0.05, 0], bas: [-0.12, 0, 0], kolSol: [0.2, 0, 0.4], kolSag: [0.2, 0, -0.4], onSol: [-1.35, 0, 0], onSag: [-1.3, 0, 0] }]
      ]
    },
    kanat: {
      v: [[0.3, 2.9], [0.8, 2.6], [1.5, 2.25], [2.0, 1.8], [2.5, 1.3], [4, 1.2]],
      yon: [[0.25, -0.4], [0.8, -1.35], [1.4, -2.4], [1.85, -2.95], [4, -3.05]],
      h: [[0.3, -0.055], [1.6, -0.055], [2.4, -0.03], [4, -0.03]],
      inis: [0.12, 0.41, 0.7, 0.99, 1.28, 1.57, 1.88, 2.22, 2.62, 3.05], kos: [1, 1, 1, 1, 1, 0.9, 0.6, 0.3, 0, 0], ov: [-0.02, -0.02, -0.02, -0.02, -0.02, 0, 0.04, 0.08, 0.08, 0.08],
      sal: [[0, 0.8], [0.35, 0.12], [4, 0.1]],
      poz: [
        [0.32, { kalca: [0.08, 0, 0], govde: [0.08, 0, 0], bas: [-0.12, -0.2, 0], kolSol: [-0.1, 0, 1.3], kolSag: [-0.1, 0, -1.3], onSol: [-0.22, 0, 0], onSag: [-0.22, 0, 0] }],
        [0.9, { kalca: [0.06, 0, 0], govde: [0.02, 0, 0], bas: [-0.2, -0.25, 0], kolSol: [0.02, 0, 1.5], kolSag: [0.02, 0, -1.5], onSol: [-0.15, 0, 0], onSag: [-0.15, 0, 0] }],
        [1.6, { kalca: [0.05, 0, 0], govde: [-0.03, 0, 0], bas: [-0.24, -0.1, 0], kolSol: [0.0, 0, 1.6], kolSag: [0.0, 0, -1.6], onSol: [-0.2, 0, 0], onSag: [-0.2, 0, 0] }],
        [2.3, { govde: [-0.02, 0, 0], bas: [-0.2, 0, 0], kolSol: [-0.15, 0, 1.45], kolSag: [-0.15, 0, -1.45], onSol: [-0.3, 0, 0], onSag: [-0.3, 0, 0] }]
      ]
    },
    parmak: {
      v: [[0.25, 1.8], [0.5, 0.9], [0.95, 0.75], [1.4, 1.0], [4, 1.05]],
      yon: [[0.3, 0.05], [0.8, 0.8], [1.2, 2.2], [1.55, 3.05], [4, 3.2]],
      h: [[0.3, -0.03], [4, -0.025]],
      inis: [0.12, 0.46, 0.8, 1.14, 1.48, 1.88, 2.3, 2.72, 3.14], kos: [0.6, 0.2, 0, 0, 0, 0, 0, 0, 0], ov: [0, 0.06, 0.08, 0.08, 0.08, 0.09, 0.09, 0.09, 0.09],
      sal: [[0, 0.7], [0.5, 0.35], [4, 0.3]], salSag: 0.12, isaret: [0.75, 1.05],
      poz: [
        [0.3, { govde: [0.04, 0, 0], bas: [-0.02, 0, 0], kolSol: [0.02, 0, 0.3], kolSag: [0.02, 0, -0.3], onSol: [-0.45, 0, 0], onSag: [-0.5, 0, 0] }],
        [0.75, { govde: [0.03, 0.1, 0], bas: [0, 0.3, 0], kolSol: [0.02, 0, 0.2], kolSag: [-0.2, 0, -0.26], onSol: [-0.4, 0, 0], onSag: [-1.2, 0, 0] }],
        [1.1, { govde: [0.0, 0.06, 0], bas: [-0.05, 0.12, 0], kolSol: [0.04, 0, 0.18], kolSag: [-0.42, 0, -0.34], onSol: [-0.35, 0, 0], onSag: [-1.75, 0.2, 0] }],
        [1.6, { govde: [-0.03, 0, 0], bas: [-0.1, 0.05, 0], kolSol: [0.04, 0, 0.18], kolSag: [-0.5, 0, -0.38], onSol: [-0.35, 0, 0], onSag: [-1.85, 0.2, 0] }],
        [2.4, { govde: [-0.03, 0, 0], bas: [-0.12, -0.12, 0], kolSol: [0.04, 0, 0.18], kolSag: [-0.62, 0, -0.42], onSol: [-0.35, 0, 0], onSag: [-1.9, 0.2, 0] }]
      ]
    },
    yuz: {
      v: [[0.25, 1.4], [0.5, 0.45], [0.9, 0.4], [1.25, 0.1], [1.5, 0], [4, 0]],
      yon: [[0.4, 0], [0.9, 0.5], [1.25, 1.2], [4, 1.3]],
      don: [[0.45, 0], [0.9, 0.7], [1.28, 1.35], [4, 1.42]],
      h: [[0.3, -0.03], [1.3, -0.015], [4, -0.015]],
      inis: [0.12, 0.48, 0.84, 1.18], kos: [0.7, 0.2, 0, 0], ov: [0, 0.06, 0.08, 0.08], tekme: 1.42,
      sal: [[0, 0.7], [0.25, 0], [4, 0]],
      poz: [
        [0.2, { govde: [0.02, 0, 0], bas: [-0.06, 0, 0], kolSol: [-0.12, 0, 1.2], kolSag: [-0.12, 0, -1.2], onSol: [-0.22, 0, 0], onSag: [-0.22, 0, 0] }],
        [0.45, { govde: [-0.02, 0, 0], bas: [-0.05, 0, 0], kolSol: [-0.15, 0, 1.32], kolSag: [-0.15, 0, -1.32], onSol: [-0.25, 0, 0], onSag: [-0.25, 0, 0] }],
        [0.78, { govde: [0.08, 0, 0], bas: [0.1, 0, 0], kolSol: [-0.35, 0, 0.6], kolSag: [-0.35, 0, -0.6], onSol: [-0.9, 0, 0], onSag: [-0.9, 0, 0] }],
        [1.12, { govde: [0.16, 0, 0], boyun: [0.1, 0, 0], bas: [0.3, 0, 0], kolSol: [-1.12, 0, 0.3], kolSag: [-1.12, 0, -0.3], onSol: [-2.2, 0.25, 0], onSag: [-2.2, -0.25, 0] }],
        [1.7, { govde: [0.06, 0, 0], boyun: [0.12, 0, 0], bas: [0.32, 0, 0], kolSol: [-1.16, 0, 0.28], kolSag: [-1.16, 0, -0.28], onSol: [-2.24, 0.25, 0], onSag: [-2.24, -0.25, 0] }],
        [2.6, { govde: [0.2, 0, 0], boyun: [0.14, 0, 0], bas: [0.36, 0, 0], kolSol: [-1.12, 0, 0.28], kolSag: [-1.12, 0, -0.28], onSol: [-2.24, 0.25, 0], onSag: [-2.24, -0.25, 0] }]
      ]
    },
    gok: {
      v: [[0.3, 1.6], [0.7, 0.9], [1.3, 0.7], [1.9, 0.35], [2.3, 0], [4, 0]],
      yon: [[0.6, 0], [1.4, 0.3], [2.2, 0.6], [4, 0.6]],
      h: [[0.3, -0.03], [2.3, -0.012], [4, -0.012]],
      inis: [0.12, 0.5, 0.94, 1.42, 1.94, 2.36], kos: [0.7, 0.1, 0, 0, 0, 0], ov: [0, 0.08, 0.1, 0.1, 0.1, 0.1],
      sal: [[0, 0.7], [0.5, 0.3], [1.2, 0.2], [1.6, 0], [4, 0]],
      poz: [
        [0.3, { govde: [0.02, 0, 0], boyun: [-0.12, 0, 0], bas: [-0.35, 0, 0], kolSol: [0.02, 0, 0.26], kolSag: [0.02, 0, -0.26], onSol: [-0.35, 0, 0], onSag: [-0.35, 0, 0] }],
        [0.7, { govde: [-0.1, 0, 0], boyun: [-0.25, 0, 0], bas: [-0.55, 0.08, 0], kolSol: [0.05, 0, 0.2], kolSag: [0.05, 0, -0.2], onSol: [-0.25, 0, 0], onSag: [-0.25, 0, 0] }],
        [1.35, { govde: [-0.08, 0, 0], boyun: [-0.22, 0, 0], bas: [-0.5, -0.08, 0], kolSol: [0.08, 0, 0.24], kolSag: [0.08, 0, -0.24], onSol: [-0.4, 0, 0], onSag: [-0.4, 0, 0] }],
        [1.85, { govde: [0.12, 0, 0], boyun: [0.08, 0, 0], bas: [0.22, 0, 0], kolSol: [0.42, -0.9, 0.62], kolSag: [0.42, 0.9, -0.62], onSol: [-1.5, 0, 0], onSag: [-1.5, 0, 0] }],
        [2.6, { govde: [0.16, 0, 0], boyun: [0.12, 0, 0], bas: [0.3, 0.1, 0], kolSol: [0.42, -0.9, 0.62], kolSag: [0.42, 0.9, -0.62], onSol: [-1.5, 0, 0], onSag: [-1.5, 0, 0] }]
      ]
    },
    forma: {
      v: [[0.22, 1.1], [0.45, 0.2], [0.8, 0.1], [1.15, 0.65], [1.8, 0.6], [2.4, 0.15], [2.7, 0], [4, 0]],
      yon: [[0.7, 0], [1.2, -0.7], [1.7, -1.1], [4, -1.2]],
      h: [[0.25, -0.1], [0.42, -0.16], [0.72, -0.14], [1.1, -0.03], [4, -0.02]],
      inis: [0.12, 0.38, 1.05, 1.45, 1.9, 2.4], kos: [0.7, 0.4, 0, 0, 0, 0], ov: [0, 0.4, 0.08, 0.1, 0.1, 0.1],
      yer: { 0: [0.5, -0.12, 0.3], 1: [0.5, 0.2, 0.3] },
      sal: [[0, 0.7], [0.25, 0], [4, 0]],
      poz: [
        [0.25, { kalca: [0.12, 0, 0], govde: [0.25, 0, 0], bas: [-0.2, 0, 0], kolSol: [-0.1, 0, 0.9], kolSag: [-0.1, 0, -0.9], onSol: [-0.55, 0, 0], onSag: [-0.55, 0, 0] }],
        [0.5, { kalca: [0.16, 0, 0], govde: [0.32, 0, 0], bas: [-0.3, 0, 0], kolSol: [-0.05, 0, 0.8], kolSag: [-0.05, 0, -0.8], onSol: [-0.75, 0, 0], onSag: [-0.75, 0, 0] }],
        [0.85, { kalca: [0.08, 0, 0], govde: [0.18, 0, 0], bas: [-0.05, 0, 0], kolSol: [0.05, 0, 0.35], kolSag: [0.05, 0, -0.35], onSol: [-0.7, 0, 0], onSag: [-0.7, 0, 0] }],
        [1.25, { govde: [0.14, 0, 0], bas: [0.2, 0, 0], kolSol: [-0.55, 0, 0.42], kolSag: [-0.55, 0, -0.42], onSol: [-1.95, 0.35, 0], onSag: [-1.95, -0.35, 0] }],
        [1.6, { govde: [0.18, 0, 0], boyun: [0.12, 0, 0], bas: [0.38, 0, 0], kolSol: [-0.85, 0, 0.42], kolSag: [-0.85, 0, -0.42], onSol: [-2.2, 0.35, 0], onSag: [-2.2, -0.35, 0] }],
        [2.7, { govde: [0.22, 0, 0], boyun: [0.14, 0, 0], bas: [0.4, 0, 0], kolSol: [-0.85, 0, 0.4], kolSag: [-0.85, 0, -0.4], onSol: [-2.2, 0.35, 0], onSag: [-2.2, -0.35, 0] }]
      ]
    }
  };
  Object.keys(TEPKI).forEach(function (a) {
    const t = TEPKI[a], b = t.v[t.v.length - 1];
    t.poz = t.poz.map(function (k) { return [k[0], PN.pz(k[1])]; });
    if (b[1] > 0.3) {
      b[0] = 3.6; t.v.push([4.25, 0]);
      while (t.inis[t.inis.length - 1] < 4.25) { t.inis.push(t.inis[t.inis.length - 1] + 0.42); t.kos.push(0); t.ov.push(0.08); }
    }
  });
  const TEPKI_AD = { sevinc: ['yumruk', 'kanat', 'parmak'], uzgun: ['yuz', 'gok', 'forma'] };

  function egriD(liste, t0) { return Yol((t0 === undefined ? [] : [{ t: 0, v: [t0] }]).concat(liste.map(function (k) { return { t: k[0], v: [k[1]] }; }))); }
  function rotaKur(x, z, v0, yn0, don0, R) {
    const N = 226, D = 0.02, X = new Float32Array(N), Z = new Float32Array(N), Y = new Float32Array(N), V = new Float32Array(N), a = [0];
    const kv = egriD(R.v, v0), ky = egriD(R.yon, yn0), kd = egriD(R.don || R.yon, don0);
    for (let i = 0; i < N; i++) {
      const t = i * D;
      kv(t, a); const v = a[0]; ky(t, a); const yn = PIS + a[0]; kd(t, a);
      X[i] = x; Z[i] = z; Y[i] = PIS + a[0]; V[i] = v;
      x += Math.sin(yn) * v * D; z += Math.cos(yn) * v * D;
    }
    return function (t, out) {
      const u = sinir(t / D, 0, N - 1.001), i = Math.floor(u), f = u - i;
      out[0] = lerp(X[i], X[i + 1], f); out[1] = lerp(Z[i], Z[i + 1], f); out[2] = lerp(Y[i], Y[i + 1], f); out[3] = lerp(V[i], V[i + 1], f); out[4] = (Y[i + 1] - Y[i]) / D;
      return out;
    };
  }

  PN.Sutcu = function (O) {
    const S = { durum: 'bos', t: 0, temasY: 0.11, solak: false, yon: 0 };
    const kok = O.kok, BK = Bacak(O), TV = VURUS_T;
    const p = PN.yeniPoz(), q = PN.yeniPoz(), son = PN.yeniPoz(), pm = PN.yeniPoz();
    const top = new T.Vector3(), C = { x: 0, y: 0, z: 0, yaw: PIS };
    const fs = [ayak(0, 0, 0), ayak(0, 0, 0)], dur = [ayak(0, 0, 0), ayak(0, 0, 0)];
    const v3 = [0, 0, 0], v1 = [0], vd = [0];
    let dT = null, dT0 = 0;
    const gA = new T.Vector3(), gV = new T.Vector3(), gQ = new T.Quaternion(), gE = new T.Euler(), PAY = 10;
    function gerek(x, z, yaw, h) {
      gE.set(p[0], p[1], p[2], 'XYZ'); gQ.setFromEuler(gE);
      const c = Math.cos(yaw), s = Math.sin(yaw);
      let m = 0;
      for (let j = 0; j < 2; j++) {
        const f = fs[j];
        if (!f.yuk || f.w <= 0) continue;
        BK.bilek(f, gA);
        gV.copy(O.k[j ? 'uySag' : 'uySol'].position).applyQuaternion(gQ);
        const ox = p[42] + gV.x, oz = p[44] + gV.z, dx = gA.x - x - ox * c - oz * s, dz = gA.z - z + ox * s - oz * c, h2 = dx * dx + dz * dz;
        const dl = h2 < LM * LM ? gA.y - h - gV.y + Math.sqrt(LM * LM - h2) : -0.4;
        if (dl * f.w < m) m = dl * f.w;
      }
      return Math.max(m, -0.4);
    }
    function dusmeKur(sure, f) {
      const N = Math.ceil(sure * 60), g = new Float32Array(N + 1), e = new Float32Array(N + 1), o = new Float32Array(N + 1);
      for (let i = 0; i <= N; i++) { const c = f(i / 60); g[i] = gerek(c[0], c[1], c[2], c[3]); }
      for (let i = 0; i <= N; i++) {
        let m = 0;
        for (let k = -PAY; k <= PAY; k++) {
          const q = i + k;
          if (q < 0 || q > N || g[q] === 0) continue;
          const c = Math.cos(Math.PI * 0.5 * k / (PAY + 1)), v = g[q] * c * c;
          if (v < m) m = v;
        }
        e[i] = m;
      }
      for (let i = 0; i <= N; i++) {
        let a = 0, w = 0;
        for (let k = -3; k <= 3; k++) { const q = sinir(i + k, 0, N), c = 4 - Math.abs(k); a += e[q] * c; w += c; }
        o[i] = a / w;
      }
      return function (u) {
        const x = sinir(u * 60, 0, N), i = Math.min(N - 1, Math.floor(x));
        return lerp(o[i], o[i + 1], x - i);
      };
    }
    let sg = 1, hB = 0.95, hyc = 0, vurdu = false, plan = [null, null], yolP = null, yolY = null, gTr = null, S0 = [0, 0, PIS], tp = null;
    const yolD = Yol(KOS_DON.map(function (k) { return { t: k[0], v: [k[1]] }; }));
    const yay = Yay(O, YAY_SUT);

    function yukseklik(poz, yaw) { kok.position.set(0, 0, 0); kok.rotation.y = yaw; O.yereBas(poz); return O.k.kalca.position.y; }
    function solAyak(x, z, yaw, r, psi) { return ayak(x + Math.cos(yaw) * r, z - Math.sin(yaw) * r, psi); }
    function don(x, z, a) { const c = Math.cos(a), s = Math.sin(a); return [x * c - z * s, x * s + z * c]; }

    function kur(x, y, z, yaw) { kok.position.set(x, y, z); kok.rotation.y = yaw; O.poz(p); kok.updateMatrixWorld(true); }
    function uygula(x, z, yaw, h, dusur) {
      p[43] = h - KY;
      kur(x, 0, z, yaw);
      if (dusur !== false) BK.dusur(fs, p);
      BK.coz(fs, p);
    }
    function sergile() {
      C.x = kok.position.x; C.y = kok.position.y; C.z = kok.position.z; C.yaw = kok.rotation.y;
      if (sg < 0) aynala(p, pm); else pm.set(p);
      kok.position.set(top.x + sg * C.x, C.y, top.z + C.z); kok.rotation.y = sg * C.yaw;
      O.poz(pm); kok.updateMatrixWorld(true);
    }

    S.hazirla = function (topPos, solak) {
      top.copy(topPos);
      S.solak = !!solak; sg = solak ? -1 : 1; dT = null;
      const k0 = KOS_YOL[0], w = PIS - KOS_YON[0][1];
      S0 = [k0[1], k0[2], w];
      hB = yukseklik(POZ.bekle, w);
      dur[0] = solAyak(S0[0], S0[1], w, 0.115, w + 0.14);
      dur[1] = solAyak(S0[0], S0[1], w, -0.115, w - 0.14);
      S.durum = 'bekle'; S.t = 0; vurdu = false; tp = null; yay.sifirla();
      p.set(POZ.bekle);
      kopyala(dur[0], fs[0]); kopyala(dur[1], fs[1]);
      uygula(S0[0], S0[1], w, hB);
      sergile();
    };
    S.vurusAni = function () { return TV; };

    S.basla = function (v) {
      if (S.durum !== 'bekle') return;
      hyc = v ? sg * Math.atan2(v.x, -v.z) : 0;
      S.yon = sinir(hyc / 0.3, -1, 1);
      const dk = function (t) { yolD(t, vd); return hyc * vd[0]; };
      yolP = Yol(KOS_YOL.map(function (k) { const r = don(k[1], k[2], dk(k[0])); return { t: k[0] + TV, v: [r[0], r[1], k[3] + (hB - 0.95)] }; }));
      yolY = Yol(KOS_YON.map(function (k) { return { t: k[0] + TV, v: [PIS - k[1] - dk(k[0])] }; }));
      const Y = {}, YT = { R1: -0.76, L1: -0.54, R2: -0.31, PL: -0.02, R3: 0.3, L3: 0.6, R4: 1, L4: 1 };
      Object.keys(AYAK_YER).forEach(function (a) { const f = AYAK_YER[a], g = dk(YT[a]), r = don(f[0], f[1], g); Y[a] = ayak(r[0], r[1], PIS - f[2] - g); });
      Y.PL.psi -= hyc * 0.25;
      const L0 = dur[0], R0 = dur[1];
      const n = function (t) { return t + TV; };
      plan[0] = [
        yer(0, n(-0.8), L0, null, [n(-0.93), n(-0.8), 0.75]),
        savur(n(-0.8), n(-0.6), L0, 0.75, Y.L1, -0.16, 0.27, 0.24),
        yer(n(-0.6), n(-0.45), Y.L1, [0.05, -0.16], [n(-0.54), n(-0.45), 0.95]),
        savur(n(-0.45), n(-0.105), Y.L1, 0.95, Y.PL, -0.24, 0.46, 0.33),
        yer(n(-0.105), n(0.2), Y.PL, [0.05, -0.24], [n(0.05), n(0.2), 0.95]),
        savur(n(0.2), n(0.55), Y.PL, 0.95, Y.L3, -0.12, 0.32, 0.25),
        yer(n(0.55), n(0.82), Y.L3, [0.06, -0.12], [n(0.68), n(0.82), 0.6]),
        savur(n(0.82), n(1.02), Y.L3, 0.6, Y.L4, -0.04, 0.17, 0.13),
        yer(n(1.02), 99, Y.L4, [0.06, -0.04])
      ];
      const an = [], a0 = ayakUcu(Y.R2, 1.0), a1 = ayakUcu(Y.R3, -0.12);
      an.push({ t: n(-0.205), v: [a0[0], a0[1], a0[2], Y.R2.psi, 1.0, -0.9, 0.3, 0] });
      VUR_YOL.forEach(function (k) {
        const g = dk(k[0]), r = don(k[1], k[3], g);
        let x = r[0], z = r[1];
        const m = Math.exp(-Math.pow(k[0] / 0.03, 2)), e = hyc - g;
        x -= Math.sin(e) * 0.115 * m;
        an.push({ t: n(k[0]), v: [x, k[2], z, PIS - k[4] - g - e * 0.6 * m, 0, 0, k[5], 1] });
      });
      an.push({ t: n(0.27), v: [a1[0], a1[1], a1[2], Y.R3.psi, -0.12, 0, 0, 0] });
      plan[1] = [
        yer(0, n(-0.99), R0, null, [n(-1.05), n(-0.99), 0.5]),
        savur(n(-0.99), n(-0.83), R0, 0.5, Y.R1, -0.14, 0.2, 0.18),
        yer(n(-0.83), n(-0.66), Y.R1, [0.05, -0.14], [n(-0.77), n(-0.66), 0.9]),
        savur(n(-0.66), n(-0.39), Y.R1, 0.9, Y.R2, -0.18, 0.4, 0.3),
        yer(n(-0.39), n(-0.205), Y.R2, [0.05, -0.18], [n(-0.31), n(-0.205), 1.0]),
        egri(n(-0.205), n(0.27), Yol(an)),
        yer(n(0.27), n(0.58), Y.R3, [0.06, -0.12], [n(0.42), n(0.58), 0.75]),
        savur(n(0.58), n(0.78), Y.R3, 0.75, Y.R4, -0.08, 0.24, 0.19),
        yer(n(0.78), 99, Y.R4, [0.06, -0.08])
      ];
      dur[0] = Y.L4; dur[1] = Y.R4;
      const L = [[0, POZ.bekle]];
      KG.forEach(function (k) { L.push([k[0] + TV, k[1]]); });
      L.push([TV + 1.08, POZ.bekle]);
      gTr = PN.Iz(L);
      dT = dusmeKur(TV + 1.2, kosPoz);
      S.durum = 'kos'; S.t = 0; vurdu = false;
    };

    function adimlariKur(R) {
      const n = R.inis.length, F = [], P = [[], []], o5 = [0, 0, 0, 0, 0], bas = [kopyala(fs[0], ayak(0, 0, 0)), kopyala(fs[1], ayak(0, 0, 0))];
      const ileri = function (f) { return Math.sin(C.yaw) * (f.x - C.x) + Math.cos(C.yaw) * (f.z - C.z); };
      let j0;
      if (!fs[0].yuk !== !fs[1].yuk) j0 = fs[0].yuk ? 1 : 0;
      else j0 = (ileri(fs[0]) < ileri(fs[1])) === !!fs[0].yuk ? 0 : 1;
      const HY = O.k.uySol.position.y;
      const acik = function (j, f, th, t) {
        rota(t, o5); tepH(t, v1);
        const s = j ? -0.095 : 0.095, a = ayakUcu(f, th), dx = a[0] - o5[0] - Math.cos(o5[2]) * s, dz = a[2] - o5[1] + Math.sin(o5[2]) * s, h2 = dx * dx + dz * dz;
        return h2 < LM * LM ? v1[0] + HY - a[1] - Math.sqrt(LM * LM - h2) : 0.4;
      };
      const kalkis = function (k) { return k < n - 2 ? R.inis[k + 1] + R.ov[k + 1] : 99; };
      for (let k = 0; k < n; k++) {
        const j = (j0 + k) % 2, y = R.yer && R.yer[k], son = kalkis(k), m = y ? y[0] : (son > 90 ? 4.4 : R.inis[k] + (son - R.inis[k]) * lerp(0.46, 0.36, R.kos[k]));
        rota(m, o5);
        const g = (y ? y[2] : lerp(0.095, 0.055, R.kos[k])) * (j ? -1 : 1), i = y ? y[1] : 0, w = o5[2];
        F.push(ayak(o5[0] + Math.sin(w) * i + Math.cos(w) * g, o5[1] + Math.cos(w) * i - Math.sin(w) * g, w + (j ? -0.12 : 0.12) * (y ? 1.6 : 1)));
      }
      for (let s = 0; s < 2; s++) {
        const j = (j0 + s) % 2, f = bas[j], kl = s === 0 ? 0.05 : R.inis[0] + R.ov[0] - 0.04 * R.kos[1], k0 = R.kos[s];
        if (f.yuk) {
          const hT = Math.max(f.th, 0.55 + 0.35 * k0);
          let t0 = Math.max(0.02, kl);
          for (; t0 > 0.03; t0 -= 1 / 60) {
            const a = Math.max(0, t0 - 0.16);
            let m = 0;
            for (let t = 0; t < t0 + 1e-6; t += 1 / 60) m = Math.max(m, acik(j, f, lerp(f.th, hT, yumusak((t - a) / (t0 - a))), t));
            if (m < 0.008) break;
          }
          P[j].push(yer(0, t0, f, null, [Math.max(0, t0 - 0.16), t0, hT]));
          P[j].push(savur(t0, R.inis[s], f, hT, F[s], -0.12, lerp(0.17, 0.34, k0), lerp(0.14, 0.26, k0)));
        } else {
          const b = ayakUcu(F[s], -0.12), T1 = R.inis[s];
          P[j].push(egri(0, T1, Yol([{ t: 0, v: [f.x, f.y, f.z, f.psi, f.th, f.tb, f.ba, f.bk] }, { t: T1 * 0.6, v: [lerp(f.x, b[0], 0.72), Math.max(0.12, lerp(f.y, b[1], 0.6)), lerp(f.z, b[2], 0.72), lerp(f.psi, F[s].psi, 0.7), 0, 0, 0.05, 0.8] }, { t: T1, v: [b[0], b[1], b[2], F[s].psi, -0.12, 0, 0, 0] }])));
        }
        for (let k = s; k < n; k += 2) {
          const son = kalkis(k), kk = R.kos[k], th = 0.6 + 0.35 * kk, ozel = R.kalk && R.kalk[k];
          P[j].push(yer(R.inis[k], son, F[k], [0.06, -0.12], ozel || (son > 90 ? null : [son - 0.16, son, th])));
          if (son < 90) P[j].push(savur(son, R.inis[k + 2], F[k], ozel ? ozel[2] : th, F[k + 2], -0.12 - 0.05 * R.kos[k + 2], lerp(0.17, 0.4, R.kos[k + 2]), lerp(0.13, 0.3, R.kos[k + 2])));
        }
      }
      if (R.tekme) {
        const j = 1, l = P[j][P[j].length - 1], f = l.f, t0 = Math.max(R.tekme, l.t0 + 0.25), yk = (rota(t0 + 0.45, o5), o5[2] - 0.06), sn = Math.sin(yk), cs = Math.cos(yk), a0 = ayakUcu(f, 0.5), a1 = ayakUcu(f, 0);
        l.t1 = t0; l.kalk = [t0 - 0.18, t0, 0.5];
        const nk = function (t, i, y, th, ba, bk) { return { t: t0 + t, v: [f.x + sn * i, y, f.z + cs * i, yk, th, 0, ba, bk] }; };
        P[j].push(egri(t0, t0 + 1.25, Yol([{ t: t0, v: [a0[0], a0[1], a0[2], f.psi, 0.5, -0.5, 0.2, 0] }, nk(0.16, 0.1, 0.17, 0, 0.35, 1), nk(0.42, 0.52, 0.34, 0, 0.3, 1), nk(0.6, 0.6, 0.38, 0, 0.25, 1), nk(0.9, 0.36, 0.2, 0, 0.15, 1), { t: t0 + 1.25, v: [a1[0], a1[1], a1[2], f.psi, 0, 0, 0, 0] }])));
        P[j].push(yer(t0 + 1.25, 99, f));
      }
      plan[0] = P[0]; plan[1] = P[1];
    }
    let rota = null, tepH = null, tepS = null, tepR = null, hSon = 0;
    const HZ = { x: 0, z: 0 }, v5 = [0, 0, 0, 0, 0];
    S.tepki = function (tur, ad) {
      const L = TEPKI_AD[tur] || TEPKI_AD.uzgun, an0 = ad || L[Math.floor(Math.random() * L.length)], R = TEPKI[an0];
      const hv = Math.hypot(HZ.x, HZ.z), dn = aciFark(PIS, C.yaw), yn = hv > 0.25 ? dn + sinir(aciFark(C.yaw, Math.atan2(HZ.x, HZ.z)), -1.2, 1.2) : dn;
      son.set(p); hSon = p[43] + KY;
      rota = rotaKur(C.x, C.z, hv, yn, dn, R);
      tepH = egriD(R.h.map(function (k) { return [k[0], hB + k[1]]; }), hSon);
      tepS = egriD(R.sal);
      const anh = [[0, son]];
      R.poz.forEach(function (k) { anh.push(k); });
      gTr = PN.Iz(anh);
      adimlariKur(R);
      tepR = R; dT = dusmeKur(4.4, tepkiPoz); dT0 = dT(0);
      S.tepkiAd = an0; S.durum = 'tepki'; S.t = 0;
    };
    const kP = [0, 0, 0, 0];
    function kosPoz(u) {
      gTr(u, p); yolP(u, v3); yolY(u, v1);
      ayakOku(plan[0], u, fs[0]); ayakOku(plan[1], u, fs[1]);
      kP[0] = v3[0]; kP[1] = v3[1]; kP[2] = v1[0]; kP[3] = v3[2];
      return kP;
    }
    function tepkiPoz(u) {
      gTr(u, p); rota(u, v5); tepH(u, v1); tepS(u, vd);
      ayakOku(plan[0], u, fs[0]); ayakOku(plan[1], u, fs[1]);
      const w = v5[2], fr = (Math.sin(w) * (fs[1].x - fs[0].x) + Math.cos(w) * (fs[1].z - fs[0].z)) / 0.75, a = vd[0];
      p[12] -= 0.62 * fr * a; p[15] += 0.62 * fr * (tepR.salSag === undefined ? a : tepR.salSag);
      p[1] += 0.12 * fr * a; p[4] -= 0.24 * fr * a;
      const yat = sinir(v5[3] * v5[4] / 9.8, -0.4, 0.4) * yumusak(u / 0.25);
      p[2] -= yat; p[5] += yat * 0.35; p[11] += yat * 0.3;
      kP[0] = v5[0]; kP[1] = v5[1]; kP[2] = w; kP[3] = v1[0];
      return kP;
    }
    S.tepkiHazir = function () { return S.durum === 'izle' || (S.durum === 'kos' && S.t > TV + 0.4); };

    S.guncelle = function (dt) {
      S.t += dt;
      const u = S.t, ox = C.x, oz = C.z;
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
        uygula(S0[0] + Math.cos(S0[2]) * 0.018 * sal, S0[1] - Math.sin(S0[2]) * 0.018 * sal, S0[2], hB - 0.004 * (1 + nef));
      } else if (S.durum === 'kos') {
        const c = kosPoz(u);
        uygula(c[0], c[1], c[2], c[3] + dT(u), false);
        if (!vurdu && u >= TV) { vurdu = true; if (S.vurus) { yay.uygula(p, dt); sergile(); S.vurus(); return p; } }
        if (u >= TV + 1.15) { S.durum = 'izle'; S.t = 0; }
      } else if (S.durum === 'izle') {
        p.set(POZ.bekle);
        p[3] += 0.015 * Math.sin(u * 2.2);
        kopyala(dur[0], fs[0]); kopyala(dur[1], fs[1]);
        yolP(99, v3); yolY(99, v1);
        uygula(v3[0], v3[1], v1[0], hB + 0.004 * Math.sin(u * 2.2));
      } else if (S.durum === 'tepki') {
        const c = tepkiPoz(u);
        uygula(c[0], c[1], c[2], c[3] + dT(u) - dT0 * (1 - yumusak(u / 0.14)), false);
      }
      yay.uygula(p, dt);
      if (dt > 0) { HZ.x = (kok.position.x - ox) / dt; HZ.z = (kok.position.z - oz) / dt; }
      sergile();
      return p;
    };
    S.vurusT = TV;
    S.konum = function () { return kok.position; };
    return S;
  };

  const KAL_GEN = PN.pz({ kalca: [0.1, 0, 0], govde: [0.68, 0, 0], boyun: [-0.18, 0, 0], bas: [-0.42, 0, 0], kolSol: [-0.5, -0.35, 0.52], kolSag: [-0.5, 0.35, -0.52], onSol: [-0.62, 1.5, 0], onSag: [-0.62, -1.5, 0], elSol: [-0.15, 0, 0.35], elSag: [-0.15, 0, -0.35] });
  const KAL_YUK = PN.pz({ kalca: [0.36, 0.14, -0.28], govde: [0.68, 0, 0.12], boyun: [-0.2, 0, 0], bas: [-0.6, -0.12, 0], kolSol: [0.12, 0, 0.92], kolSag: [0.2, 0, -0.5], onSol: [-1.2, 0.6, 0], onSag: [-0.5, -0.8, 0], elSol: [-0.1, 0, 0.2], elSag: [-0.1, 0, -0.2] });
  const KAL_YAT = PN.pz({ kalca: [0.42, 0, -1.44], govde: [0.24, 0.1, 0], boyun: [-0.05, 0, 0.1], bas: [-0.3, -0.15, 0.3], kolSol: [-2.5, 0, -0.2], kolSag: [-1.75, 0, 0.22], onSol: [-0.3, -1.2, 0], onSag: [-0.6, 1.2, 0], uySol: [0.02, 0, 0.02], uySag: [-0.1, 0, -0.1], baSol: [0.2, 0, 0], baSag: [0.32, 0, 0], aySol: [0.7, 0, 0], aySag: [0.7, 0, 0] });
  const KAL_YUZ = PN.pz({ kalca: [1.12, 0, -1.4], govde: [0.4, 0, 0], boyun: [-0.1, 0, 0], bas: [-0.35, 0, 0], kolSol: [-2.1, 0, 0.18], kolSag: [-2.0, 0, -0.2], onSol: [-0.95, -0.6, 0], onSag: [-0.95, 0.6, 0], uySol: [-0.75, 0, 0.1], uySag: [-0.9, 0, -0.12], baSol: [1.3, 0, 0], baSag: [1.5, 0, 0], aySol: [0.65, 0, 0], aySag: [0.65, 0, 0] });
  const KAL_KAP = PN.pz({ kalca: [1.32, 0, -1.3], govde: [0.75, 0, 0], gogus: [0.2, 0, 0], boyun: [0.2, 0, 0], bas: [0.3, 0, 0], kolSol: [-1.75, 0, 0.16], kolSag: [-1.75, 0, -0.16], onSol: [-1.4, -0.4, 0], onSag: [-1.4, 0.4, 0], uySol: [-1.8, 0, 0.16], uySag: [-1.8, 0, -0.16], baSol: [2.0, 0, 0], baSag: [2.0, 0, 0], aySol: [0.6, 0, 0], aySag: [0.6, 0, 0] });
  const KAL_KUKRE = PN.pz({ kalca: [0.08, 0, 0], govde: [0.34, 0, 0], boyun: [-0.1, 0, 0], bas: [-0.4, 0, 0], kolSol: [-0.12, 0, 0.62], kolSag: [-0.12, 0, -0.62], onSol: [-1.7, 0.5, 0], onSag: [-1.7, -0.5, 0] });
  const KAL_GEC = PN.pz({ kalca: [0, 0, -0.2], govde: [0.16, 0, 0.14], bas: [-0.08, 0, 0.04], kolSol: [-0.05, 0, 0.2], kolSag: [-0.05, 0, -0.16], onSol: [-0.4, 0, 0], onSag: [-0.4, 0, 0], uySol: [0.1, 0, 0.3], uySag: [-0.95, -0.1, -0.2], baSol: [1.7, 0, 0], baSag: [2.35, 0, 0], aySol: [0.1, 0, 0], aySag: [0.35, 0, 0] });
  const GENIS = 0.46, ALTTA = 0.13;

  PN.Kaleci = function (O) {
    const K = { durum: 'bekle', t: 0, tutuyor: false, hiz: 1, hizli: 0.7, erisim: 1.7 };
    const kok = O.kok, BK = Bacak(O);
    const p = PN.yeniPoz(), q = PN.yeniPoz(), r = PN.yeniPoz(), bas0 = PN.yeniPoz(), K0m = PN.yeniPoz(), K1m = PN.yeniPoz(), K2m = PN.yeniPoz(), K3m = PN.yeniPoz(), Km = [K0m, K1m, K2m, PN.yeniPoz(), K3m, PN.yeniPoz()];
    const H0 = new T.Vector3(), He = new T.Vector3(), Hd = new T.Vector3(), Hs = new T.Vector3(), hed = new T.Vector3(), Ks = new T.Vector3();
    const fs = [ayak(0, 0, 0), ayak(0, 0, 0)], dur = [ayak(0, 0, 0), ayak(0, 0, 0)], f0 = [ayak(0, 0, 0), ayak(0, 0, 0)];
    let x0 = 0, z0 = 0.25, sd = 1, the = 1.2, Te = 0.4, tur = 'dalis', yuk = 0.5, ziplaH = 0.3, hz = 0, hzT = -1, tepki = '';
    let alc = 0, tc = 0.09, vyE = 0, tDus = 0.4, hBas = 0.8, hR = 0.9, tk = 0.22, tIn = 9, vIn = 0, yIn = 0, yT = 0.58, vT = 0, vxE = 0, kMes = 0, kSur = 0.3, sonuc = '', yk = null, xBas = 0, hizli = true, kBek = 0, kH0 = 0;
    let plan = [null, null], kTr = null, yakala = false, kHiz = 1;
    const yay = Yay(O, YAY_KAL);
    let uz = null, uzT = 0, uzK = 0, uzW = 0, uzL = -1, uzDur = false, ux = 0, uh = 0, uzLD = '', tkT = -1, tkS = 0, uzC = 0;
    const UP = new T.Vector3(), US = new T.Vector3(), UD = new T.Vector3(), UQ = new T.Quaternion(), UH = new T.Vector3(), TD = new T.Vector3();
    const A1 = new T.Vector3(), A2 = new T.Vector3(), N1 = new T.Vector3(), D1 = new T.Vector3(), C1 = new T.Vector3(), AV = new T.Vector3();
    const KOLU = [['kolSol', 12, 18], ['kolSag', 15, 21]], UYGUN = { bekle: 1, orta: 1, ayakta: 1, zipla: 1, dalis: 1 }, AYAKTA = { bekle: 1, orta: 1, ayakta: 1 };
    const DK = { d: 0, h: 9, s: 0, iv: 1, u: 0, v: 0 }, YERDE = { dalis: 1, dus: 1, kay: 1, kalk: 1 }, UF = new T.Vector3();
    let uzS = false, tutT = 0, varT = 0, tB0 = [0, 0], tB1 = [0, 0], uD = 0, uX = 0, kis = 0, cokA = 0;
    K.x = function () { return x0; };
    K.topGel = function (x, y, t, ex, ey) { uz = { x: x, y: y, ex: ex || 0, ey: ey || 0 }; uzT = 0; uzK = t; uzL = -1; uzDur = false; uzS = false; tkT = -1; tkS = 0; UP.set(x, y, z0 + 0.12); };
    K.uzanDur = function () {
      if (!uzDur && uz && uzL >= 0 && uzL < 2 && uzW > 0.05 && !K.tutuyor) { tkT = 0; tokatYonu(TD); TD.set(TD.x * 1.6, TD.y * 1.6 - 0.2, 0.15).normalize(); }
      uzDur = true;
    };
    function yanYon() { return uz.x >= kok.position.x ? 1 : -1; }
    function tokatYonu(out) { return out.set(yanYon() * 0.5, uz.y > 1.2 ? 0.45 : 0.12, 1).normalize(); }
    K.uzanK = 1; K.uzanG = 0.1;
    const YP = PN.yeniPoz(), A0 = PN.yeniPoz(), A1p = PN.yeniPoz(), A2p = PN.yeniPoz();
    const A3k = PN.yeniPoz();
    function yonlu(src, out) { if (sd > 0) out.set(src); else aynala(src, out); return out; }

    function uzanSec() {
      kok.updateMatrixWorld(true);
      const kx = kok.position.x, dx = Math.abs(uz.x - kx);
      if (AYAKTA[K.durum] && uz.y < 0.5 && dx > (K.durum === 'orta' ? 0.6 : 0.22) && dx < 1.45 * K.uzanK) return uz.x > kx ? 2 : 3;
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
      if (!UYGUN[K.durum] && K.durum !== 'dus' && !(K.durum === 'kay' && K.t < 0.14)) { uzW = 0; uz = null; tkT = -1; return; }
      if (ok && uzL >= 0 && uzLD !== K.durum && K.durum === 'dalis' && uzW < 0.3) uzL = -1;
      if (ok && uzL < 0) { uzL = uzanSec(); uzLD = K.durum; }
      if (ok && uzL >= 2 && !AYAKTA[K.durum]) uzL = -1;
      if (tkT >= 0) { tkT += dt; tkS = yumusak(tkT / 0.2); if (tkT >= 0.2 || K.tutuyor) tkT = -1; }
      const hd = (ok || tkT >= 0) && uzL >= 0 ? 1 : 0;
      uzW = hd > uzW ? Math.min(1, uzW + dt / 0.14) : Math.max(0, uzW - dt / 0.4);
      if (!ok && uzW <= 0 && uzT > uzK) { uz = null; uzL = -1; }
    }
    function uzanOn(x, h) {
      ux = x; uh = h; uD = uX = 0;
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
      if (K.durum === 'orta') uh = Math.max(uh, Math.min(h, lerp(0.52, 0.43, cokA)));
      uD = h - uh; uX = ux - x;
    }
    const iS = new T.Vector3(), iE = new T.Vector3(), iW = new T.Vector3(), iU = new T.Vector3(), iP = new T.Vector3(), iN = new T.Vector3(), iD = new T.Vector3(), iX = new T.Vector3(), iZ = new T.Vector3(), iM = new T.Matrix4(), iQ = new T.Quaternion(), iR = new T.Quaternion(), iB = new T.Quaternion(), iA = new T.Euler(), pHam = PN.yeniPoz();
    let hamVar = false;
    function dirsekYeri(a, ca, sa, k) {
      iN.copy(iP).addScaledVector(iX, k).normalize();
      iD.copy(iU).multiplyScalar(ca).addScaledVector(iN, sa);
      return iS.y + iD.y * a;
    }
    function elIK(i, W, w, dogal) {
      if (w <= 0) return;
      const jk = KOLU[i][1], jo = KOLU[i][2], on = i === 0 ? 'onSol' : 'onSag', el = i === 0 ? 'elSol' : 'elSag', b0 = p[jo], b2 = p[jo + 2];
      O.nokta(KOLU[i][0], 0, 0, 0, iS); O.nokta(on, 0, 0, 0, iE); O.nokta(el, 0, 0, 0, iN);
      const a = iS.distanceTo(iE), b = iE.distanceTo(iN);
      O.k[KOLU[i][0]].getWorldQuaternion(iQ);
      iZ.set(0, 0, -0.05).applyQuaternion(iQ).add(iE).sub(iS);
      iA.set(p[jk], p[jk + 1], p[jk + 2], 'XYZ'); iB.setFromEuler(iA);
      for (let t = 0; t < 2; t++) {
        iU.copy(W).sub(iS);
        let d = iU.length();
        if (d < 1e-3) return;
        iU.multiplyScalar(1 / d); d = sinir(d, 0.2, a + b - 0.003);
        if (dogal) iZ.set((i === 0 ? 1 : -1) * (0.05 + 0.25 * (1 + iU.y)), -iU.z, iU.y);
        iP.copy(iZ).addScaledVector(iU, -iZ.dot(iU));
        if (iP.lengthSq() < 1e-6) return;
        iP.normalize();
        iX.set(0, 1, 0).addScaledVector(iU, -iU.y);
        const ca = sinir((a * a + d * d - b * b) / (2 * a * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
        if (dirsekYeri(a, ca, sa, 0) < 0.05 && iX.lengthSq() > 0.02) {
          let k0 = 0, k1 = 6;
          if (dirsekYeri(a, ca, sa, k1) > 0.05) for (let n = 0; n < 12; n++) { const m = (k0 + k1) * 0.5; if (dirsekYeri(a, ca, sa, m) < 0.05) k0 = m; else k1 = m; }
          dirsekYeri(a, ca, sa, k1);
        }
        const bk = Math.acos(sinir((a * a + b * b - d * d) / (2 * a * b), -1, 1));
        iE.copy(iN).multiplyScalar(-1).addScaledVector(iD, iN.dot(iD)).normalize();
        iN.copy(iD).multiplyScalar(-1);
        iX.crossVectors(iN, iE);
        iR.setFromRotationMatrix(iM.makeBasis(iX, iN, iE));
        O.k.gogus.getWorldQuaternion(iQ); iR.premultiply(iQ.invert());
        iQ.copy(iB).slerp(iR, w); iA.setFromQuaternion(iQ, 'XYZ');
        p[jk] = iA.x; p[jk + 1] = iA.y; p[jk + 2] = iA.z;
        p[jo] = lerp(b0, bk - PIS, w); p[jo + 2] = b2 * (1 - w);
        O.poz(p); kok.updateMatrixWorld(true);
        O.nokta(KOLU[i][0], 0, 0, 0, iS);
      }
    }
    const AM = new T.Vector3();
    function ikiEl(w) {
      if (w <= 0) return;
      const d = uz && !uzDur ? yumusak(uzW) * Math.min(1, K.uzanK + 0.15) : 0, ex = uz ? uz.ex : 0, ey = uz ? uz.ey : 0;
      if (!uzDur) { AM.copy(hed); if (d > 0) AM.lerp(UP, d); }
      for (let i = 0; i < 2; i++) {
        kok.updateMatrixWorld(true);
        O.nokta(KOLU[i][0], 0, 0, 0, US);
        iW.set(AM.x + (i === 0 ? 0.075 : -0.075), AM.y, AM.z);
        for (let n = 0; n < 2; n++) {
          const dx = iW.x - US.x, dy = iW.y - US.y, dz = 0.25 - dx * dx - dy * dy;
          iW.z = Math.max(AM.z, US.z + Math.sqrt(Math.max(0.01, dz)));
          iW.x = AM.x + (i === 0 ? 0.075 : -0.075) + ex * (iW.z - AM.z); iW.y = Math.max(0.09, AM.y - 0.05 + ey * (iW.z - AM.z));
        }
        iW.x = i === 0 ? Math.max(iW.x, US.x - 0.32) : Math.min(iW.x, US.x + 0.32);
        elIK(i, iW, w, true);
        avucHizala(i, AV.set(i === 0 ? -0.15 : 0.15, 0.1, 1).normalize(), w, true);
      }
    }
    function elYer() {
      kok.updateMatrixWorld(true);
      for (let i = 0; i < 2; i++) {
        O.nokta(i === 0 ? 'elSol' : 'elSag', 0, 0, 0, iW);
        if (iW.y >= 0.105) continue;
        iW.y = iW.y <= 0.005 ? 0.055 : 0.055 + (iW.y - 0.005) * (iW.y - 0.005) / 0.2;
        elIK(i, iW, 1);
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
      iA.set(p[jk], p[jk + 1], p[jk + 2], 'XYZ'); iB.setFromEuler(iA);
      iR.setFromUnitVectors(iD.set(0, -1, 0).applyQuaternion(iB), UD);
      iQ.identity().slerp(iR, w).multiply(iB); iA.setFromQuaternion(iQ, 'XYZ');
      p[jk] = iA.x; p[jk + 1] = iA.y; p[jk + 2] = iA.z;
      p[jo] = lerp(p[jo], -0.08, w); p[jo + 2] *= 1 - w;
      O.poz(p); kok.updateMatrixWorld(true);
      avucHizala(i, tokatYonu(AV), w);
    }
    function avucHizala(i, d, w, sade) {
      if (w <= 0) return;
      const jo = KOLU[i][2], el = i === 0 ? 'elSol' : 'elSag', on = i === 0 ? 'onSol' : 'onSag', sx = i === 0 ? -0.1 : 0.1;
      O.nokta(on, 0, 0, 0, A1); O.nokta(on, 0, -0.1, 0, A2); A2.sub(A1).normalize();
      O.nokta(el, 0, 0, 0, A1); O.nokta(el, sx, 0, 0, N1); N1.sub(A1);
      N1.addScaledVector(A2, -N1.dot(A2)); D1.copy(d).addScaledVector(A2, -d.dot(A2));
      if (N1.lengthSq() < 1e-6 || D1.lengthSq() < 1e-4) return;
      N1.normalize(); D1.normalize();
      C1.crossVectors(N1, D1);
      const fi = Math.atan2(-C1.dot(A2), N1.dot(D1)), alt = i === 0 ? -2.1 : -1.7, ust = i === 0 ? 1.7 : 2.1;
      let on0 = p[jo + 1] + fi * w;
      if (sade && kY[i].v) {
        let en = 1e9, sec = on0;
        for (let n = -1; n < 2; n++) { const o = p[jo + 1] + (fi + n * 2 * Math.PI) * w, c = sinir(o, alt, ust), m = Math.abs(o - c) + 0.6 * Math.abs(c - kY[i].t); if (m < en) { en = m; sec = o; } }
        on0 = sec;
      }
      p[jo + 1] = sinir(on0, alt, ust);
      const kalan = on0 - p[jo + 1], jk = KOLU[i][1];
      if (!sade && Math.abs(kalan) > 1e-3) p[jk + 1] = sinir(p[jk + 1] + kalan, -0.9, 0.9);
      O.poz(p); kok.updateMatrixWorld(true);
    }
    function uzanSon() {
      if (!uz || uzW <= 0 || uzL < 0) return;
      if (K.durum === 'dus') uzC = 1 - yumusak(K.t / (tDus * 1.05));
      const w = yumusak(uzW) * (K.durum === 'dus' ? uzC : (K.durum === 'kay' ? uzC * (1 - yumusak(K.t / 0.12)) : 1));
      if (w <= 0) return;
      UH.copy(UP);
      kok.updateMatrixWorld(true);
      O.nokta('kalca', 0, 0, 0, _b);
      if (uzDur || uzT > uzK) {
        if (!uzS) { uzS = true; UF.copy(_b); }
        UH.add(_b).sub(UF); UH.y = Math.max(UH.y, 0.1);
      }
      if (tkS > 0) UH.addScaledVector(TD, 0.3 * tkS);
      if (uzL < 2) {
        O.nokta(KOLU[uzL][0], 0, 0, 0, US);
        const hx = UH.x, hy = UH.y, hz0 = UH.z, yol = uzDur || uzT > uzK ? 0 : 1;
        for (let n = 0; n < 2; n++) {
          const ex = UH.x - US.x, ey = UH.y - US.y, ez = 0.31 - ex * ex - ey * ey;
          if (ez > 0) UH.z = Math.max(hz0, US.z + Math.sqrt(ez));
          UH.x = hx + uz.ex * (UH.z - hz0) * yol; UH.y = hy + uz.ey * (UH.z - hz0) * yol;
        }
      }
      if (uzL >= 2) { kolUzan(uzL - 2, w * 0.55); return; }
      if (K.durum === 'orta' || K.durum === 'zipla') return;
      const o = 1 - uzL, ko = KOLU[o][1], oo = KOLU[o][2];
      if (AYAKTA[K.durum]) { p[ko + 2] += (o === 0 ? 0.22 : -0.22) * w; p[oo] -= 0.25 * w; }
      kolUzan(uzL, w);
    }

    const kY = [{ q: new T.Quaternion(), d: 0, t: 0, v: false }, { q: new T.Quaternion(), d: 0, t: 0, v: false }];
    function kolYum(dt) {
      const L = 16 * dt;
      let ds = false;
      for (let i = 0; i < 2; i++) {
        const jk = KOLU[i][1], jo = KOLU[i][2], s = kY[i];
        iA.set(p[jk], p[jk + 1], p[jk + 2], 'XYZ'); iQ.setFromEuler(iA);
        if (s.v) {
          const a = s.q.angleTo(iQ);
          if (a > L) { iR.copy(s.q).slerp(iQ, L / a); iQ.copy(iR); iA.setFromQuaternion(iQ, 'XYZ'); p[jk] = iA.x; p[jk + 1] = iA.y; p[jk + 2] = iA.z; ds = true; }
          const d = sinir(p[jo], s.d - L, s.d + L), b = sinir(p[jo + 1], s.t - L, s.t + L);
          if (d !== p[jo] || b !== p[jo + 1]) { p[jo] = d; p[jo + 1] = b; ds = true; }
        }
        s.q.copy(iQ); s.d = p[jo]; s.t = p[jo + 1]; s.v = true;
      }
      if (ds) { O.poz(p); kok.updateMatrixWorld(true); }
    }

    function yukseklik(poz) { kok.position.set(0, 0, 0); kok.rotation.y = 0; O.yereBas(poz); return O.k.kalca.position.y; }
    const hDik = yukseklik(POZ.dik), hDiz = yukseklik(DIZ_KURTAR) - 0.04, hEgil = yukseklik(POZ.egil), hHaz = 0.8, hCok = 0.7, hGen = 0.68;

    function uygula(x, z, h, dusur) {
      kok.position.set(x, 0, z); kok.rotation.y = 0;
      p[43] = h - KY;
      O.poz(p); kok.updateMatrixWorld(true);
      if (dusur !== false) BK.dusur(fs, p, DK);
      BK.katla(fs, p, 0.325, DK);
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
    let otur = 0, otY = 0, otV = 0, otM = 0, otG = 0;
    function yereKoy(x, z, m, m2, g) {
      kok.position.set(x, otY, z); kok.rotation.y = 0;
      otur = m || 7; otM = m2 || 0; otG = g || 0;
    }
    function yereOturt(dt) {
      kok.position.y = 0;
      let y = -(O.enAlt ? O.enAlt(otur) : BK.zemin());
      if (otG && O.enAlt) y = lerp(y, -O.enAlt(otM, true), otG);
      const f = otY - y;
      if (f > 0) {
        otV = Math.max(otV - 9.8 * dt, -Math.sqrt(90 * f));
        otY = Math.max(y, otY + otV * dt);
      } else { otY = Math.min(y, otY + 2.6 * dt); otV = 0; }
      kok.position.y = otY; kok.updateMatrixWorld(true);
    }
    function ayaktaGec(x, z) {
      K.durum = 'ayakta'; K.t = 0; bas0.set(p);
      for (let j = 0; j < 2; j++) { tB0[j] = fs[j].th || 0; tB1[j] = fs[j].tb || 0; kopyala(fs[j], dur[j]); dur[j].y = 0; dur[j].th = 0; dur[j].tb = 0; dur[j].w = 1; dur[j].yuk = 1; }
      Hs.set(x, 0, z);
      O.nokta('kalca', 0, 0, 0, _b); hR = _b.y; DK.d = 0; DK.s = 0;
    }

    const kE = new T.Euler(), kA = new T.Quaternion(), kB = new T.Quaternion(), kP = PN.yeniPoz();
    function kolGec(A, B, w, out) {
      if (out === A) { kP.set(A); A = kP; }
      if (out === B) { kP.set(B); B = kP; }
      PN.karistir(A, B, w, out);
      for (let o = 12; o < 18; o += 3) {
        kA.setFromEuler(kE.set(A[o], A[o + 1], A[o + 2], 'XYZ')); kB.setFromEuler(kE.set(B[o], B[o + 1], B[o + 2], 'XYZ'));
        kE.setFromQuaternion(kA.slerp(kB, w), 'XYZ'); out[o] = kE.x; out[o + 1] = kE.y; out[o + 2] = kE.z;
      }
      return out;
    }
    function uzuvGec(A, B, w, out) {
      if (out === A) { kP.set(A); A = kP; }
      kolGec(A, B, w, out);
      for (let o = 24; o < 30; o += 3) {
        kA.setFromEuler(kE.set(A[o], A[o + 1], A[o + 2], 'XYZ')); kB.setFromEuler(kE.set(B[o], B[o + 1], B[o + 2], 'XYZ'));
        kE.setFromQuaternion(kA.slerp(kB, w), 'XYZ'); out[o] = kE.x; out[o + 1] = kE.y; out[o + 2] = kE.z;
      }
      return out;
    }
    function bacakHiz(dt, f) {
      const m = 14 * dt, n = 21 * dt;
      let v = false;
      for (let j = 0; j < 2; j++) {
        if (f && f[j].w >= 1) continue;
        const o = 24 + j * 3;
        kA.setFromEuler(kE.set(pHam[o], pHam[o + 1], pHam[o + 2], 'XYZ')); kB.setFromEuler(kE.set(p[o], p[o + 1], p[o + 2], 'XYZ'));
        const a = kA.angleTo(kB);
        if (a > m) { kE.setFromQuaternion(kA.slerp(kB, m / a), 'XYZ'); p[o] = kE.x; p[o + 1] = kE.y; p[o + 2] = kE.z; v = true; }
        const b = sinir(p[o + 6], pHam[o + 6] - n, pHam[o + 6] + n);
        if (b !== p[o + 6]) { p[o + 6] = b; v = true; }
      }
      return v;
    }
    function yakin(P, R) {
      for (let i = 0; i < 4; i++) {
        const o = i < 2 ? 12 + i * 3 : 18 + i * 3;
        let en = 1e9;
        const v = [P[o], P[o + 1], P[o + 2]];
        for (let g = 0; g < 2; g++) {
          const a = [g ? v[0] + PIS : v[0], g ? PIS - v[1] : v[1], g ? v[2] + PIS : v[2]];
          let h = 0;
          for (let c = 0; c < 3; c++) { a[c] -= 2 * PIS * Math.round((a[c] - R[o + c]) / (2 * PIS)); h += Math.abs(a[c] - R[o + c]); }
          if (h < en) { en = h; P[o] = a[0]; P[o + 1] = a[1]; P[o + 2] = a[2]; }
        }
      }
    }
    function ayakIn(u) {
      const k = 1 - yumusak(u / 0.35);
      for (let j = 0; j < 2; j++) { kopyala(dur[j], fs[j]); if (k > 0) { fs[j].th = tB0[j] * k; fs[j].tb = tB1[j] * k; } }
    }
    K.yerles = function (x, z) {
      x0 = x; z0 = z === undefined ? 0.25 : z;
      if (O.tutusBitir) O.tutusBitir();
      DK.d = 0; DK.s = 0; DK.u = 0; DK.v = 0; DK.h = 9; DK.iv = 1;
      K.durum = 'bekle'; K.t = 0; K.tutuyor = false; hz = 0; hzT = -1; tepki = ''; sonuc = ''; yk = null;
      uz = null; uzW = 0; uzL = -1; uD = uX = 0; hamVar = false; yay.sifirla();
      dur[0] = ayak(x0 + 0.24, z0 - 0.03, 0.2);
      dur[1] = ayak(x0 - 0.24, z0 - 0.03, -0.2);
      p.set(POZ.kaleciHazir);
      kopyala(dur[0], fs[0]); kopyala(dur[1], fs[1]);
      uygula(x0, z0, hHaz);
    };
    K.hazirlan = function () { if (!hz) { hz = 0.001; hzT = 0; } };
    K.yuklen = function (yon, sure) {
      if (K.durum !== 'bekle' || yk) return;
      sd = yon >= 0 ? 1 : -1;
      yk = { t: 0, T: Math.max(0.1, sure || 0.26), poz: yonlu(KAL_YUK, YP) };
    };
    K.sonucBildir = function (t) { sonuc = t; };

    K.atla = function (tx, ty, varis) {
      if (K.durum !== 'bekle') return;
      kok.updateMatrixWorld(true);
      O.nokta('kalca', 0, 0, 0, H0);
      bas0.set(hamVar ? pHam : p);
      hBas = H0.y + uD; xBas = H0.x - uX;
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
        He.x = x0 + sinir(He.x - x0, -K.erisim, K.erisim);
        if (sd * (He.x - H0.x) < 0.3) He.x = H0.x + sd * 0.3;
        kis = (1 - sinir((sd * (He.x - H0.x) - 0.3) / 0.5, 0, 1)) * (1 - sinir((yuk - 0.3) / 0.3, 0, 1));
        He.y = sinir(He.y, 0.24, 1.38);
        Te = 0.3 + 0.1 * Math.abs(He.x - x0) + 0.08 * Math.max(0, He.y - 0.9);
      }
      Te /= K.hiz;
      if (varis !== undefined && varis > Te) Te = Math.min(varis, Te * 1.5);
      else if (varis !== undefined && varis < Te) Te = Math.max(Te * K.hizli, varis);
      varT = varis === undefined ? Te + 0.6 : Math.max(varis, Te);
      const jn = sd > 0 ? 0 : 1, jf = 1 - jn;
      if (tur === 'orta') {
        const dxT = (hed.x - x0) * 0.75, a = f0[jn], b = f0[jf];
        const cok = cokA = sinir((0.54 - hed.y) / 0.14, 0, 1), sik = hed.y < 0.55 ? 0.12 + 0.05 * cok : 0, tpk = hed.y < 0.55 ? 0.45 * (1 - cok) : 0;
        const la = ayak(x0 + sd * 0.27 + dxT + sd * (0.06 - sik), a.z + 0.06 + 0.12 * cok, a.psi), lb = ayak(x0 - sd * 0.27 + dxT * 0.85 + sd * sik, b.z + 0.04 - 0.36 * cok, b.psi * (1 - cok));
        plan[jn] = [hava(0, 0.55 * Te, st(a, a.th), st(la, -0.1), 0.06), yer(0.55 * Te, 99, la, [0.05, -0.1], tpk > 0.02 ? [0.7 * Te, 1.4 * Te, tpk] : null)];
        const e0 = lerp(0.3, 0.08, cok) * Te, e1 = lerp(0.9, 0.6, cok) * Te;
        plan[jf] = [yer(0, e0, b), hava(e0, e1, st(b, 0.3), st(lb, 0.9 * cok), 0.04), yer(e1, 99, lb, null, cok > 0 ? [0.4 * Te, 1.1 * Te, 1.02 * cok] : null)];
      } else if (tur === 'zipla') {
        const acil = varis !== undefined && varis < Te ? sinir((Te - varis) / (0.5 * Te), 0, 1) : 0;
        tc = lerp(0.05, 0.02, acil);
        tk = lerp(Math.min(0.26, Te * 0.74), Math.min(0.2, Te * 0.6), acil);
        tIn = 9;
      } else {
        const T2 = 0.38 * Te, D = Math.abs(He.x - H0.x);
        yT = Math.max(He.y * 0.55 + 0.24, lerp(0.54, 0.84, yuk));
        vT = (He.y - yT) / T2 + 4.9 * T2; vyE = vT - 9.8 * T2;
        tDus = Math.max(0.12, (vyE + Math.sqrt(vyE * vyE + 19.6 * Math.max(0, He.y - 0.2))) / 9.8);
        vxE = 1.449 * D / Te;
        const vs = 0.68 * vxE, hv = 0.84 * vxE * tDus;
        kMes = vs * vs / 20; kSur = Math.max(0.12, 2 * kMes / Math.max(0.5, vs));
        const enc = Math.max(0.1, 3.05 - sd * He.x), ist = hv + kMes + 0.2;
        if (ist > enc) { const o = enc / ist; kMes *= o; vxE *= o; }
        const a = f0[jn], b = f0[jf], ax = x0 + sd * ALTTA, uzakta = Math.abs(a.x - ax) > 0.06;
        const an = ayak(uzakta ? ax : a.x, a.z + 0.02, sd * 0.35), tA = uzakta ? Math.min(0.1, 0.22 * Te) : 0, tB = lerp(0.68, 0.5, kis) * Te, ak = st(an, 1.25, 0.16);
        ak.x += sd * 0.3;
        plan[jn] = [];
        if (uzakta) plan[jn].push(hava(0, tA, st(a, a.th), st(an, 0.1), 0.05));
        plan[jn].push(yer(tA, tB, an, null, [0.26 * Te, tB, 1.05]), hava(tB, tB + 0.14, st(an, 1.05), ak, 0.03, [1, 0, 0, 1]), fk(tB + 0.14, 99));
        const tF0 = (uzakta ? 0.3 : 0.16) * Te, tF1 = tF0 + 0.28 * Te, bu = st(b, 1.2, 0.3);
        bu.x += sd * 0.12;
        plan[jf] = [yer(0, tF0, b, null, [0, tF0, 0.75]), hava(tF0, tF1, st(b, 0.75), bu, 0.03, [1, 0, 0.1, 1]), fk(tF1, 99)];
      }
      kok.position.set(kx, 0, kz); kok.rotation.y = 0;
      O.poz(p); kok.updateMatrixWorld(true);
      K.durum = tur; K.t = 0;
      return tur;
    };

    K.tut = function (tp, mesh) {
      if (!K.tutuyor && tp && O.tutusBasla) O.tutusBasla(tp, mesh);
      if (!K.tutuyor) tutT = 0;
      K.tutuyor = true;
    };
    function sarKol(p, w) {
      PN.sarilmaPozu(sd, 1.5, A3k);
      for (let i = 12; i < 24; i++) p[i] = lerp(p[i], A3k[i], w);
    }
    K.tepki = function (tt) {
      tepki = tt;
      ayaktaGec(kok.position.x, kok.position.z);
      r.set(p);
      K.durum = 'tepki'; K.t = 0;
    };

    K.guncelle = function (dt) {
      if (hamVar) { p.set(pHam); hamVar = false; }
      K.t += dt; DK.h = 2.2 * dt; DK.iv = Math.min(1, 18 * dt);
      const u = K.t;
      if (K.tutuyor) { tutT += dt; if (O.tutus) O.tutus.t += dt; }
      uzanGuncelle(dt);
      if (K.durum === 'bekle') {
        if (hz) { hz = Math.min(1, hz + dt * 3); hzT += dt; }
        const w = yumusak(hz), gn = yumusak((hzT - 0.5) / 0.2);
        p.set(POZ.kaleciHazir);
        if (w > 0) PN.karistir(POZ.kaleciHazir, POZ.kaleciCok, w, p);
        if (gn > 0) PN.karistir(p, KAL_GEN, gn, p);
        const sal = Math.sin(u * 2.6), nef = Math.sin(u * 1.9), ser = 1 - w * 0.7;
        p[14] += 0.06 * Math.sin(u * 2.3) * ser; p[17] -= 0.06 * Math.sin(u * 2.3 + 0.4) * ser;
        p[2] -= 0.035 * sal * ser; p[5] += 0.03 * sal * ser; p[11] += 0.025 * sal * ser;
        p[45] -= 0.025 * nef; p[48] += 0.02 * nef; p[51] += 0.02 * nef;
        let h = lerp(lerp(hHaz, hCok, w), hGen, gn) - 0.008 * (1 + nef) * ser, hop = 0, kx = x0 + 0.025 * sal * ser;
        if (hzT >= 0.48 && hzT < 0.7) { hop = Math.sin(Math.PI * (hzT - 0.48) / 0.22); h += 0.055 * hop; }
        for (let j = 0; j < 2; j++) {
          kopyala(dur[j], fs[j]);
          const yn = j === 0 ? 1 : -1, yk2 = j === 0 ? sal : -sal;
          fs[j].x = x0 + yn * lerp(0.24, GENIS, gn); fs[j].psi = yn * lerp(0.2, 0.34, gn);
          const th = 0.07 + 0.06 * w * (1 - gn) + 0.025 * Math.max(0, -yk2) * ser + 0.3 * hop;
          fs[j].th = th; fs[j].tb = -th; fs[j].y = 0.035 * hop; fs[j].yuk = hop > 0 ? 0 : 1;
        }
        if (yk) {
          yk.t += dt;
          const y = sinir(yk.t / yk.T, 0, 1), wl = yumusak(y), jn = sd > 0 ? 0 : 1, a = fs[jn], b = fs[1 - jn], ad = yumusak((y - 0.08) / 0.5);
          PN.karistir(p, yk.poz, wl, p);
          kx = lerp(kx, x0 + sd * 0.2, yumusak((y - 0.1) / 0.9)); h = lerp(h, 0.61, wl);
          a.x = lerp(a.x, x0 + sd * ALTTA, ad); a.psi = lerp(a.psi, sd * 0.35, ad); a.y = 0.045 * Math.sin(Math.PI * sinir((y - 0.08) / 0.5, 0, 1)); a.yuk = a.y > 0.002 ? 0 : 1;
          a.th = lerp(a.th, 0.22, wl); a.tb = -a.th;
          b.x -= sd * 0.1 * yumusak(y / 0.4); b.th = lerp(b.th, 0.02, wl); b.tb = -b.th;
        }
        uzanOn(kx, h);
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
        if (K.tutuyor) { const hg = PN.sarilmaPozu(sd, 0, r); hg[42] = 0; hg[43] = 0; PN.karistir(q, hg, yumusak(tutT / 0.3), q); }
        kolGec(bas0, q, w, p);
        ayakOku(plan[0], u, fs[0]); ayakOku(plan[1], u, fs[1]);
        let h = lerp(hBas, alcak ? lerp(hDiz, 0.43, cokA) : hCok - 0.02, w);
        if (K.tutuyor) h = lerp(h, hCok + 0.04, yumusak(tutT / 0.3));
        uzanOn(lerp(xBas, x0 + (hed.x - x0) * 0.75, w), h);
        uygula(ux, z0 + 0.1 * w, uh);
        if (!K.tutuyor) ikiEl(yumusak((s - 0.1) / 0.8));
        if (K.tutuyor ? tutT > 0.6 : u > varT + 0.42) ayaktaGec(kok.position.x, kok.position.z);
      } else if (K.durum === 'zipla') {
        const s = u / Te;
        q.set(POZ.kollarYukari);
        const egim = sinir((hed.x - x0) * 0.35, -0.3, 0.3);
        q[2] = -egim; q[12] = -2.85; q[15] = -2.85; q[14] = -0.08 + egim * 0.3; q[17] = 0.08 + egim * 0.3; q[18] = -0.2; q[21] = -0.2; q[19] = 1.45; q[22] = -1.45;
        kolGec(bas0, q, yumusak(s / 0.7), p);
        if (u > tIn) kolGec(p, POZ.dik, yumusak((u - tIn) / 0.42), p);
        const tepe = hDik + ziplaH, v0 = 9.8 * (Te - tk), y0 = tepe - 4.9 * (Te - tk) * (Te - tk);
        let y, yerde = true;
        if (u < tc) y = hermit(hBas, 0, hBas - 0.05, 0, tc, u / tc);
        else if (u < tk) y = hermit(hBas - 0.05, 0, y0, v0, tk - tc, (u - tc) / (tk - tc));
        else if (u < tIn) {
          const g = u - Te;
          y = tepe - 4.9 * g * g;
          yerde = false;
          if (u > Te && y < hDik + 0.04) { tIn = u; vIn = 9.8 * g; yIn = y; DK.d = 0; DK.s = 0; }
        } else {
          const g = u - tIn;
          if (g < 0.16) y = hermit(yIn, -vIn, hDik - 0.12, 0, 0.16, g / 0.16);
          else y = hermit(hDik - 0.12, 0, hDik, 0, 0.3, Math.min(1, (g - 0.16) / 0.3));
        }
        const dr = (lerp(x0, hed.x, 0.5) - xBas) * yumusak((u - tk) / Math.max(0.05, Te - tk));
        const gz = z0 + 0.08 * yumusak(s), tp = yumusak((u - tk) / Math.max(0.12, Te - tk + 0.04));
        let th = 0.6;
        if (u < tk) th = 0.6 * yumusak((u - tc) / (tk - tc));
        else if (u >= tIn) th = 0.6 * (1 - yumusak((u - tIn) / 0.08));
        kok.position.set(xBas + dr, 0, gz); kok.rotation.y = 0;
        p[43] = y - KY; O.poz(p); kok.updateMatrixWorld(true);
        for (let j = 0; j < 2; j++) {
          const f = kopyala(f0[j], fs[j]), yn = j === 0 ? 1 : -1;
          f.x = lerp(f0[j].x, xBas + yn * 0.17 + dr, tp); f.z = lerp(f0[j].z, gz - 0.03, tp); f.psi = lerp(f0[j].psi, yn * 0.2, tp);
          f.th = th; f.tb = -th * 0.7; f.y = 0; f.yuk = u >= tIn ? 1 : 0;
          if (f.yuk) continue;
          BK.bilek(f, _a); O.nokta(j === 0 ? 'uySol' : 'uySag', 0, 0, 0, _b);
          const h2 = (_a.x - _b.x) * (_a.x - _b.x) + (_a.z - _b.z) * (_a.z - _b.z);
          f.y = Math.max(0, _b.y - Math.sqrt(Math.max(0, LM * LM - h2)) - _a.y);
        }
        if (u >= tIn) BK.dusur(fs, p, DK);
        BK.coz(fs, p);
        if (!K.tutuyor) ikiEl(yumusak((s - 0.1) / 0.75) * (u > tIn ? 1 - yumusak((u - tIn) / 0.3) : 1));
        if (u > tIn + 0.42) ayaktaGec(kok.position.x, kok.position.z);
      } else if (K.durum === 'dalis') {
        const s = sinir(u / Te, 0, 1);
        const th = the * (1 - Math.pow(1 - s, 1.3));
        PN.ucusPozu(sd, th, yuk, q);
        const jn = sd > 0 ? 0 : 3, jf = 3 - jn, e1 = 1 - yumusak((s - 0.22) / 0.6);
        q[0] += 0.4 * e1; q[3] += 0.46 * e1; q[9] -= 0.28 * e1; q[5] -= sd * 0.1 * e1;
        const kl = Math.sin(Math.PI * sinir((s - 0.05) / 0.62, 0, 1));
        q[24 + jn] -= 0.35 * kl; q[30 + jn] += 0.55 * kl;
        if (kis > 0) { q[24 + jn] = lerp(q[24 + jn], -1.25, kis); q[30 + jn] = lerp(q[30 + jn], 1.9, kis); }
        q[26 + jf] -= sd * 0.12 * Math.sin(Math.PI * sinir((s - 0.25) / 0.7, 0, 1));
        const yan = sd * 0.75 * Math.sin(Math.PI * sinir(s / 0.75, 0, 1)) * (1 - yumusak((s - 0.35) / 0.4));
        q[14] += yan; q[17] += yan * 0.8;
        const al = (1 - yuk) * (1 - 0.7 * alc) * (1 - yumusak((s - 0.28) / 0.5)), an = sd > 0 ? 12 : 15, au = 27 - an;
        q[an] = lerp(q[an], -0.45, al); q[an + 1] = lerp(q[an + 1], 0, al); q[an + 2] = lerp(q[an + 2], sd * 1.2, al); q[an + 6] = lerp(q[an + 6], -0.15, al);
        q[au] = lerp(q[au], -1.35, al); q[au + 1] = lerp(q[au + 1], 0, al); q[au + 2] = lerp(q[au + 2], sd * 0.5, al); q[au + 6] = lerp(q[au + 6], -0.55, al);
        if (K.tutuyor) { PN.sarilmaPozu(sd, th, r); PN.karistir(q, r, yumusak(tutT / 0.22), q); }
        zincirKaristir(bas0, q, s * 1.35, p);
        {
          const li = PN.onKol(sd, yuk), wl = yumusak((s * 1.35 - 0.06) / 0.45);
          for (let c = 0; c < 3; c++) { const a = 12 + li * 3 + c, b = 18 + li * 3 + c; p[a] = bas0[a] + (q[a] - bas0[a]) * wl; p[b] = bas0[b] + (q[b] - bas0[b]) * wl; }
        }
        const yA = Math.min(H0.y, 0.6 + 0.12 * yuk) - 0.05, g = s < 0.62 ? 1.169 * s * s : 0.4494 + 1.4496 * (s - 0.62);
        let y;
        if (s < 0.24) y = hermit(H0.y, 0, yA, 0, 0.24, s / 0.24);
        else if (s < 0.62) y = hermit(yA, 0, yT, vT, 0.38 * Te, (s - 0.24) / 0.38);
        else { const t2 = u - 0.62 * Te; y = yT + vT * t2 - 4.9 * t2 * t2; }
        Hd.set(H0.x + (He.x - H0.x) * g, y, H0.z + (He.z - H0.z) * g);
        kalcaKoy(Hd, p);
        ayakOku(plan[0], u, fs[0]); ayakOku(plan[1], u, fs[1]);
        BK.coz(fs, p);
        if (bacakHiz(dt, fs)) { O.poz(p); kok.updateMatrixWorld(true); }
        for (let j = 0; j < 2; j++) if (fs[j].w < 1 || fs[j].y > 0.001) BK.kaldir(j, 0.005, p);
        { const m = O.enAlt ? O.enAlt(33) : BK.govdeAlt(); if (m < 0) { kok.position.y -= m; kok.updateMatrixWorld(true); } }
        {
          const ah = yumusak((s - 0.1) / 0.4), li = PN.onKol(sd, yuk);
          avucHizala(li, AV.set(sd * 0.35, yuk > 0.5 ? 0.35 : 0.1, 1).normalize(), ah);
          avucHizala(1 - li, AV.set(0, 0.25, 1).normalize(), ah * 0.8);
        }
        if (u >= Te) { K.durum = 'dus'; K.t = 0; bas0.set(p); Hs.copy(Hd); yonlu(KAL_YAT, A0); yonlu(KAL_YUZ, A1p); yonlu(KAL_KAP, A2p); A0[24 + jn] = lerp(A0[24 + jn], -1.15, kis); A0[30 + jn] = lerp(A0[30 + jn], 1.8, kis); }
      } else if (K.durum === 'dus') {
        uzuvGec(bas0, A0, yumusak(u / (tDus * 1.05 + 0.06)), p);
        if (K.tutuyor) sarKol(p, yumusak(tutT / 0.22));
        Hd.set(Hs.x + sd * 0.84 * vxE * u, Hs.y + vyE * u - 4.9 * u * u, Hs.z + 0.05 * sinir(u / tDus, 0, 1));
        bacakHiz(dt);
        kalcaKoy(Hd, p);
        const m = O.enAlt ? O.enAlt(32) : BK.govdeAlt(), vy = Math.min(0, vyE - 9.8 * u);
        if (m < 0.004 + vy * vy / 90) {
          if (m < 0) { kok.position.y -= m; kok.updateMatrixWorld(true); }
          otY = kok.position.y; otV = vy;
          K.durum = 'kay'; K.t = 0; bas0.set(p); yakin(bas0, A0); Ks.copy(kok.position);
          kTr = PN.Iz([[0, bas0.slice()], [0.15, A0], [0.36, A1p], [0.58, A2p]]);
        }
      } else if (K.durum === 'kay') {
        kTr(u, p);
        if (K.tutuyor) sarKol(p, yumusak(tutT / 0.22));
        bacakHiz(dt);
        const n = sinir(u / kSur, 0, 1);
        yereKoy(Ks.x + sd * (kMes * n * (2 - n) + 0.22 * yumusak((u - 0.24) / 0.32)), Ks.z, 1, 32, 1 - yumusak((u - 0.12) / 0.26));
        if (u > (sonuc && sonuc !== 'gol' ? 0.4 : 0.5)) {
          K.durum = 'kalk'; K.t = 0; yakala = false; hizli = sonuc !== 'gol'; Ks.copy(kok.position); r.set(p); yakin(r, A2p);
          for (let i = 0; i < 6; i++) yonlu(i === 3 ? KAL_GEC : KALKL[i], Km[i]);
          kBek = hizli ? 0 : 0.12 + 0.16 * Math.random(); kHiz = hizli ? 1.3 : 1.15;
          const an = [[0, r]];
          if (kBek) an.push([kBek, A2p, 1]);
          an.push([kBek + (K.tutuyor ? 0.32 : 0.24), Km[1]], [kBek + 0.46, Km[3]], [kBek + 0.6, Km[4]], [kBek + 0.84, Km[5]], [kBek + 1.06, hizli ? POZ.dik : POZ.egil]);
          kTr = PN.Iz(an);
        }
      } else if (K.durum === 'kalk') {
        kTr(u * kHiz, p);
        const s = u * kHiz - kBek;
        {
          const jo = sd > 0 ? 1 : 0, ja = 1 - jo;
          let hx = Ks.x, hzz = Ks.z;
          if (yakala) { const w = yumusak((s - 0.68) / 0.38); hx = lerp(Ks.x, Hs.x, w); hzz = lerp(Ks.z, Hs.z, w); }
          else yereKoy(hx, hzz, 1);
          if (s >= 0.6 && !yakala) {
            yakala = true; otur = 0; O.poz(p); kok.updateMatrixWorld(true);
            O.nokta('kalca', 0, 0, 0, _b); kH0 = _b.y;
            const on = BK.olc(jo, ayak(0, 0, 0)), ar = BK.olc(ja, ayak(0, 0, 0));
            const th0 = Math.max(0, on.th); on.y = 0; on.th = 0; on.tb = 0; on.yuk = 1; on.psi = jo ? -0.1 : 0.1;
            const ds = ayak(on.x + sd * 0.27, on.z, ja ? -0.1 : 0.1);
            const arT = st(ar, sinir(ar.th, 0, 1.2), 0); arT.yuk = 1;
            plan[jo] = [yer(s, 99, on, [0.2, th0])];
            plan[ja] = [yer(s, 0.82, arT, null, [0.62, 0.82, 0.9]), hava(0.82, 1.03, st(arT, 0.9, 0), st(ds, 0), 0.05), yer(1.03, 99, ds)];
            Hs.set((on.x + ds.x) * 0.5, 0, (on.z + ds.z) * 0.5 + 0.03);
          }
          if (yakala) {
            ayakOku(plan[0], s, fs[0]); ayakOku(plan[1], s, fs[1]);
            const w = yumusak((s - 0.6) / 0.12);
            fs[0].w *= w; fs[1].w *= w;
            kok.position.set(hx, 0, hzz); kok.rotation.y = 0;
            p[43] = lerp(kH0, hizli ? hDik : hEgil, yumusak((s - 0.62) / 0.44)) - KY;
            O.poz(p); kok.updateMatrixWorld(true);
            BK.dusur(fs, p, DK);
            BK.coz(fs, p);
          }
          if (s >= 1.08) {
            ayakOku(plan[0], 3, fs[0]); ayakOku(plan[1], 3, fs[1]);
            ayaktaGec(hx, hzz);
            if (!hizli) K.tepki('uzgun');
          }
        }
      } else if (K.durum === 'ayakta') {
        p.set(POZ.dik);
        p[3] += 0.015 * Math.sin(u * 2);
        if (u < 0.4) kolGec(bas0, p, yumusak(u / 0.4), p);
        ayakIn(u);
        uzanOn(Hs.x, lerp(hR, hDik, yumusak(u / 0.4)));
        uygula(ux, Hs.z, uh);
      } else if (K.durum === 'tepki') {
        const w = yumusak(u / 0.4);
        let h = hDik;
        if (tepki === 'sevinc') {
          const v = yumusak((u - 0.75) / 0.35), tt = Math.sin(u * 15) * Math.exp(-u * 1.4);
          PN.karistir(KAL_KUKRE, POZ.yumruk, v, q);
          q[3] += 0.1 * tt; q[12] += 0.16 * tt; q[15] += 0.16 * tt; q[18] -= 0.12 * tt; q[21] -= 0.12 * tt;
          q[17] -= 0.15 * Math.sin(u * 9) * v;
          kolGec(r, q, w, p);
          h = lerp(hDik - 0.07, hDik, v);
        } else {
          q.set(POZ.egil);
          kolGec(r, q, w, p);
          h = hEgil;
        }
        ayakIn(u);
        uygula(Hs.x, Hs.z, lerp(hR, h, w));
      }
      yay.uygula(p, dt);
      if (otur) { yereOturt(dt); otur = 0; }
      pHam.set(p); hamVar = true;
      if (UYGUN[K.durum] || K.durum === 'dus' || (K.durum === 'kay' && K.t < 0.14)) uzanSon();
      if (YERDE[K.durum] && !K.tutuyor) elYer();
      kolYum(dt);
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
