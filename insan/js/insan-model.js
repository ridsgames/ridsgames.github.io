(function (kok) {
  'use strict';
  var T = kok.THREE;
  var INSAN = kok.INSAN = kok.INSAN || {};
  var G = INSAN.VERI;
  var TW = 512, MR = 3 / 512, SR0 = 164, SR1 = 508;
  var HV0 = G.hv[0], HV1 = G.hv[1], BV0 = G.bv[0], BV1 = G.bv[1];
  var HUC = Object.assign({ kirpik: 19, bebek: 20, kapakAlt: 21, dudak: 22 }, G.hucre);
  var ORTAK = { sac: {} };
  var GR = G.gozR || 0.0125, GK = GR / 0.0125;

  function coz(s, Tur) {
    var b = atob(s), n = b.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = b.charCodeAt(i);
    return new Tur(u.buffer);
  }
  function hucreUV(c) { return [(c % 16 + 0.5) / 16, (Math.floor(c / 16) + 0.5) / 16]; }
  function yumusak(u) { u = u < 0 ? 0 : (u > 1 ? 1 : u); return u * u * (3 - 2 * u); }

  function normalHesapla(geo, q) {
    var p = geo.attributes.position.array, ix = geo.index.array, n = p.length / 3;
    var anah = {}, grup = new Int32Array(n), ng = 0, i, f, s;
    for (i = 0; i < n; i++) {
      var k = q[i * 3] + ',' + q[i * 3 + 1] + ',' + q[i * 3 + 2];
      var g = anah[k];
      if (g === undefined) { g = ng++; anah[k] = g; }
      grup[i] = g;
    }
    var top = new Float32Array(ng * 3);
    for (f = 0; f < ix.length; f += 3) {
      var a = ix[f] * 3, b = ix[f + 1] * 3, c = ix[f + 2] * 3;
      var ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
      var vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (s = 0; s < 3; s++) { var gg = grup[ix[f + s]] * 3; top[gg] += nx; top[gg + 1] += ny; top[gg + 2] += nz; }
    }
    var nr = new Float32Array(n * 3);
    for (i = 0; i < n; i++) {
      var o = grup[i] * 3, x = top[o], y = top[o + 1], z = top[o + 2], l = Math.sqrt(x * x + y * y + z * z) || 1;
      nr[i * 3] = x / l; nr[i * 3 + 1] = y / l; nr[i * 3 + 2] = z / l;
    }
    geo.setAttribute('normal', new T.BufferAttribute(nr, 3));
  }
  function geoYap(v, ix, uv) {
    var n = v.length / 3, pos = new Float32Array(n * 3);
    for (var i = 0; i < n * 3; i++) pos[i] = v[i] / 1e4;
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setIndex(new T.BufferAttribute(ix, 1));
    normalHesapla(g, v);
    g.computeBoundingSphere();
    return g;
  }
  function sabitUV(n, c) {
    var a = new Float32Array(n * 2), h = hucreUV(c);
    for (var i = 0; i < n; i++) { a[i * 2] = h[0]; a[i * 2 + 1] = h[1]; }
    return a;
  }
  function govdeGeo() {
    if (ORTAK.govde) return ORTAK.govde;
    var d = G.govde, v = coz(d.v, Int16Array), t = coz(d.t, Uint16Array), a = coz(d.a, Uint8Array);
    var n = v.length / 3, uv = new Float32Array(n * 2), w = new Float32Array(n * 4), i;
    for (i = 0; i < n * 2; i++) uv[i] = t[i] / 32768;
    for (i = 0; i < n * 4; i++) w[i] = a[i] / 255;
    var g = geoYap(v, coz(d.i, Uint16Array), uv);
    g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(coz(d.j, Uint8Array)), 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(w, 4));
    ORTAK.govde = g;
    return g;
  }
  function sacGeo(st) {
    if (!ORTAK.sac[st]) {
      var d = G.sac[st], v = coz(d.v, Int16Array), n = v.length / 3, t = coz(d.g, Uint8Array), uv = new Float32Array(n * 2);
      for (var i = 0; i < n; i++) { uv[i * 2] = (SR0 + t[i] / 255 * (SR1 - SR0)) / TW; uv[i * 2 + 1] = 1.5 / 16; }
      ORTAK.sac[st] = geoYap(v, coz(d.i, Uint16Array), uv);
    }
    return ORTAK.sac[st];
  }
  function kulakGeo() {
    if (!ORTAK.kulak) { var v = coz(G.kulak.v, Int16Array); ORTAK.kulak = geoYap(v, coz(G.kulak.i, Uint16Array), sabitUV(v.length / 3, HUC.ten)); }
    return ORTAK.kulak;
  }

  function parca() { return { P: [], N: [], U: [], I: [] }; }
  function parcaGeo(p) {
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p.P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(p.N, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(p.U, 2));
    g.setIndex(p.I);
    g.computeBoundingSphere();
    return g;
  }
  function kure(p, x, y, z, r, sz, c) {
    var g = new T.SphereGeometry(r, 16, 10), o = p.P.length / 3, h = hucreUV(c);
    var ps = g.attributes.position, n = g.attributes.normal, i;
    for (i = 0; i < ps.count; i++) {
      p.P.push(x + ps.getX(i), y + ps.getY(i), z + ps.getZ(i) * sz);
      p.N.push(n.getX(i), n.getY(i), n.getZ(i));
      p.U.push(h[0], h[1]);
    }
    var ix = g.index.array;
    for (i = 0; i < ix.length; i++) p.I.push(ix[i] + o);
    g.dispose();
  }
  function kapak(p, x, y, z, ro, ri, t0, t1, c, ck, ust, eg) {
    var ws = 24, hs = 7, g = new T.SphereGeometry(ro, ws, hs, 0, Math.PI * 2, t0, t1 - t0), o = p.P.length / 3;
    var ps = g.attributes.position, n = g.attributes.normal, h = hucreUV(c), hk = hucreUV(ck), ce = Math.cos(eg), se = Math.sin(eg), i, k;
    function koy(px, py, pz, nx, ny, nz, uv) {
      p.P.push(x + px, y + py * ce - pz * se, z + py * se + pz * ce);
      p.N.push(nx, ny * ce - nz * se, ny * se + nz * ce);
      p.U.push(uv[0], uv[1]);
    }
    for (i = 0; i < ps.count; i++) koy(ps.getX(i), ps.getY(i), ps.getZ(i), n.getX(i), n.getY(i), n.getZ(i), h);
    var ix = g.index.array;
    for (i = 0; i < ix.length; i++) p.I.push(ix[i] + o);
    g.dispose();
    var te = ust ? t1 : t0, sk = ust ? 1 : -1, st = Math.sin(te), ct = Math.cos(te), o2 = p.P.length / 3;
    for (k = 0; k <= ws; k++) {
      var f = k / ws * Math.PI * 2, cf = Math.cos(f), sf = Math.sin(f);
      var nx = -cf * ct * sk, ny = -st * sk, nz = sf * ct * sk;
      koy(-ro * cf * st, ro * ct, ro * sf * st, nx, ny, nz, hk);
      koy(-ri * cf * st, ri * ct, ri * sf * st, nx, ny, nz, hk);
    }
    for (k = 0; k < ws; k++) {
      var a = o2 + k * 2, b = a + 2;
      if (ust) p.I.push(a, a + 1, b, b, a + 1, b + 1); else p.I.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  function gozKureGeo() {
    if (ORTAK.gozKure) return ORTAK.gozKure;
    var p = parca(), y = -0.0005 * GK, z = -0.001 * GK;
    kure(p, 0, y, z, GR, 1, HUC.gozBeyaz);
    kure(p, 0, y, z + 0.0106 * GK, 0.0062 * GK, 0.45, HUC.gozIris);
    kure(p, 0, y, z + 0.0128 * GK, 0.0024 * GK, 0.35, HUC.bebek);
    ORTAK.gozKure = parcaGeo(p);
    return ORTAK.gozKure;
  }
  function kapakGeo(acik) {
    var p = parca(), b = 1.6 + 0.45 * (1 - acik), a = 1.6 - 0.23 * (1 - acik);
    [1, -1].forEach(function (s) {
      var o = G.goz[s > 0 ? 'Sol' : 'Sag'], x = o[0], y = o[1] - 0.0005 * GK, z = o[2] - 0.001 * GK;
      kapak(p, x, y, z, 0.0147 * GK, 0.0127 * GK, 0, b, HUC.ten, HUC.kirpik, true, -0.3);
      kapak(p, x, y, z, 0.0142 * GK, 0.0127 * GK, a, Math.PI, HUC.ten, HUC.kapakAlt, false, 0.38);
    });
    return parcaGeo(p);
  }
  function agizIcGeo() {
    if (ORTAK.agiz) return ORTAK.agiz;
    var p = parca(), F = G.ofs;
    kure(p, 0, 0.056 + F[1], 0.078 + F[2], 0.017, 0.7, HUC.bebek);
    ORTAK.agiz = parcaGeo(p);
    return ORTAK.agiz;
  }

  function renk(r) { return new T.Color(r); }
  function css(c) { return '#' + c.getHexString(); }
  function bayt(c) { var h = c.getHex(); return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; }
  function bY(y) { return (1 - (HV0 + MR + (HV1 - HV0 - 2 * MR) * (y - BV0) / (BV1 - BV0))) * TW; }
  function bX(x, z) { return (Math.atan2(x, z) / (Math.PI * 2) + 0.5) * TW; }
  function rastgele(t) { var s = t >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function kafaCiz(g, k, C) {
    var y0 = Math.floor(TW * (1 - HV1)), y1 = Math.ceil(TW * (1 - HV0)), i, j;
    g.fillStyle = css(C.ten); g.fillRect(0, y0, TW, y1 - y0);
    [1, -1].forEach(function (s) {
      var x = bX(s * 0.05, 0.075), y = bY(0.083), gr = g.createRadialGradient(x, y, 0, x, y, 9);
      gr.addColorStop(0, 'rgba(190,70,60,0.10)'); gr.addColorStop(1, 'rgba(190,70,60,0)');
      g.fillStyle = gr; g.fillRect(x - 10, y - 10, 20, 20);
    });
    var st = k.sacStil, SC = G.sacCizgi;
    if (st !== 'kel') {
      if (!ORTAK.cizgi) ORTAK.cizgi = coz(SC.s, Uint8Array);
      var q = ORTAK.cizgi, NU = SC.n[0], NV = SC.n[1], kab = !G.sac[st];
      var rk = bayt(kab ? C.kazima : C.sac.clone().lerp(C.ten, 0.12)), kr = rk[0], kgg = rk[1], kb = rk[2];
      var im = g.getImageData(0, y0, TW, y1 - y0), d = im.data, R2 = rastgele(k.tohum * 17 + 9);
      for (j = 0; j < y1 - y0; j++) {
        var yb = BV0 + (1 - (y0 + j + 0.5) / TW - HV0 - MR) / (HV1 - HV0 - 2 * MR) * (BV1 - BV0);
        if (yb < 0.02) continue;
        var fi = (yb - BV0) / (BV1 - BV0) * NV - 0.5;
        fi = fi < 0 ? 0 : (fi > NV - 1 ? NV - 1 : fi);
        var i0 = Math.min(NV - 2, Math.floor(fi)), fr = fi - i0;
        for (i = 0; i < TW; i++) {
          var fu = (i + 0.5) / TW * NU - 0.5, c0 = Math.floor(fu), fc = fu - c0, a0 = (c0 + NU) % NU, a1 = (c0 + 1) % NU;
          var ust = q[(i0 + 1) * NU + a0] * (1 - fc) + q[(i0 + 1) * NU + a1] * fc, alt = q[i0 * NU + a0] * (1 - fc) + q[i0 * NU + a1] * fc;
          var s = ((alt + (ust - alt) * fr) / 255 - 0.5) * 0.04, a;
          if (kab) a = yumusak((s + 0.0012) / 0.0035);
          else {
            a = (s + 0.0015) / 0.0085;
            if (a <= 0) continue;
            a = a > 1 ? 1 : a;
            a = Math.max(0, Math.min(0.92, a * 0.92 + (R2() - 0.5) * 0.5 * a * (1 - a)));
          }
          if (a <= 0) continue;
          var o = (j * TW + i) * 4;
          d[o] += (kr - d[o]) * a; d[o + 1] += (kgg - d[o + 1]) * a; d[o + 2] += (kb - d[o + 2]) * a;
        }
      }
      g.putImageData(im, 0, y0);
    }
    g.lineCap = 'round'; g.lineJoin = 'round';
    [1, -1].forEach(function (s) {
      var A = [bX(s * 0.012, 0.1), bY(0.1325)], B = [bX(s * 0.032, 0.095), bY(0.1445)], D = [bX(s * 0.056, 0.08), bY(0.1335)], U = [], L = [], t;
      for (t = 0; t <= 14; t++) {
        var u = t / 14, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
        var x = a * A[0] + b * B[0] + c * D[0], y = a * A[1] + b * B[1] + c * D[1];
        var tx = (1 - u) * (B[0] - A[0]) + u * (D[0] - B[0]), ty = (1 - u) * (B[1] - A[1]) + u * (D[1] - B[1]);
        var l = Math.sqrt(tx * tx + ty * ty) || 1, w = 0.5 * (3.3 - 2.1 * u) * (u > 0.85 ? 1 - (u - 0.85) * 4 : 1);
        U.push([x + ty / l * w, y - tx / l * w]); L.push([x - ty / l * w, y + tx / l * w]);
      }
      g.save(); g.fillStyle = css(C.kas); g.shadowColor = css(C.kas); g.shadowBlur = 1.2; g.globalAlpha = 0.93;
      g.beginPath(); g.moveTo(U[0][0], U[0][1]);
      for (t = 1; t < U.length; t++) g.lineTo(U[t][0], U[t][1]);
      for (t = L.length - 1; t >= 0; t--) g.lineTo(L[t][0], L[t][1]);
      g.closePath(); g.fill(); g.restore();
      g.strokeStyle = 'rgba(40,22,16,0.5)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(bX(s * 0.02, 0.09), bY(0.1215)); g.quadraticCurveTo(bX(s * 0.032, 0.093), bY(0.1255), bX(s * 0.046, 0.084), bY(0.1215)); g.stroke();
    });
    var dx = bX(0.02, 0.095) - TW / 2, mx = TW / 2, my = bY(0.0565);
    g.fillStyle = css(C.dudak);
    g.beginPath(); g.moveTo(mx - dx, my); g.quadraticCurveTo(mx - dx * 0.5, my - 3.8, mx, my - 2.7); g.quadraticCurveTo(mx + dx * 0.5, my - 3.8, mx + dx, my);
    g.quadraticCurveTo(mx + dx * 0.4, my + 4.4, mx, my + 4.4); g.quadraticCurveTo(mx - dx * 0.4, my + 4.4, mx - dx, my); g.fill();
    g.strokeStyle = G.gozR ? 'rgba(70,24,20,0.6)' : 'rgba(52,16,14,0.92)'; g.lineWidth = G.gozR ? 0.6 : 1.5;
    g.beginPath(); g.moveTo(mx - dx * 0.95, my); g.quadraticCurveTo(mx, my + 0.8, mx + dx * 0.95, my); g.stroke();
  }

  function atlasCiz(c, k) {
    var g = c.getContext('2d');
    var C = { ten: renk(k.ten), sac: renk(k.sac), sort: renk(k.sort), sortBant: renk(k.sortBant), dudak: renk(k.ten).lerp(renk('#7a3328'), 0.42) };
    C.kazima = C.sac.clone().lerp(C.ten, 0.3);
    C.kas = C.sac.clone().lerp(renk('#2a1c14'), 0.35).lerp(C.ten, 0.15);
    g.fillStyle = css(C.ten); g.fillRect(0, 0, TW, TW);
    kafaCiz(g, k, C);
    var st = k.sacStil, P = {};
    P[HUC.ten] = C.ten;
    P[HUC.kafa] = st === 'kel' ? C.ten.clone().multiplyScalar(0.97) : (st === 'kazima' ? C.kazima : C.sac);
    P[HUC.sort] = C.sort; P[HUC.sortBant] = C.sortBant;
    P[HUC.tirnak] = C.ten.clone().lerp(renk('#f2d6d0'), 0.55);
    P[HUC.sac] = C.sac; P[HUC.gozBeyaz] = renk('#e2ddd4'); P[HUC.gozIris] = renk(k.goz); P[HUC.kirpik] = C.sac.clone().lerp(renk('#140c08'), 0.6);
    P[HUC.bebek] = renk('#090706'); P[HUC.kapakAlt] = C.ten.clone().lerp(renk('#b4685a'), 0.3); P[HUC.dudak] = C.dudak;
    Object.keys(P).forEach(function (cc) {
      var i = +cc;
      g.fillStyle = css(P[cc]); g.fillRect((i % 16) * 32, TW - (Math.floor(i / 16) + 1) * 32, 32, 32);
    });
    var koyu = C.sac.clone().multiplyScalar(0.55), acik = C.sac.clone().lerp(renk('#e6cfae'), 0.3), r = new T.Color();
    for (var x = 128; x < TW; x++) {
      var t = (x + 0.5 - SR0) / (SR1 - SR0);
      t = t < 0 ? 0 : (t > 1 ? 1 : t);
      if (t < 0.5) r.copy(koyu).lerp(C.sac, t * 2); else r.copy(C.sac).lerp(acik, t * 2 - 1);
      g.fillStyle = css(r); g.fillRect(x, TW - 64, 1, 32);
    }
  }

  INSAN.VARSAYILAN = { ten: '#d9a57f', sac: '#3a2618', sacStil: 'kisa', sort: '#5b616b', sortBant: '#3f444c', goz: '#4a2e1c', tohum: 1 };

  INSAN.Model = function (ayar) {
    var M = this;
    ayar = ayar || {};
    var I = M.iskelet = new INSAN.Iskelet(G.iskelet);
    M.kok = I.kok;
    var tuval = document.createElement('canvas');
    tuval.width = TW; tuval.height = TW;
    var doku = new T.CanvasTexture(tuval);
    doku.wrapS = T.RepeatWrapping;
    if (T.sRGBEncoding !== undefined) doku.encoding = T.sRGBEncoding;
    doku.anisotropy = ayar.anizotropi || 1;
    M.doku = doku; M.tuval = tuval;
    var mat = M.mat = new T.MeshStandardMaterial({ map: doku, roughness: 0.74, metalness: 0 });
    I.bagPozu();
    var govde = M.govde = new T.SkinnedMesh(govdeGeo(), mat);
    govde.castShadow = true; govde.receiveShadow = true; govde.frustumCulled = false;
    I.kok.add(govde);
    I.kok.updateMatrixWorld(true);
    govde.bind(new T.Skeleton(I.liste), govde.matrixWorld);
    var K = I.kemik;
    if (G.ofs[1]) { var agiz = new T.Mesh(agizIcGeo(), mat); K.bas.add(agiz); }
    M.gozler = [];
    ['Sol', 'Sag'].forEach(function (y) { var m = new T.Mesh(gozKureGeo(), mat); K['goz' + y].add(m); M.gozler.push(m); });
    M.kapakGeo = [];
    for (var i = 0; i <= 4; i++) M.kapakGeo.push(kapakGeo(1 - i / 4));
    M.kapak = new T.Mesh(M.kapakGeo[0], mat); K.bas.add(M.kapak);
    M.kapak.visible = !G.gozR;
    if (G.kulak) { var ku = new T.Mesh(kulakGeo(), mat); ku.castShadow = true; K.bas.add(ku); }
    M.sacM = null;
    I.guncelle();
    M.giydir(Object.assign({}, INSAN.VARSAYILAN, ayar.kit || {}));
  };
  var MP = INSAN.Model.prototype;
  MP.giydir = function (kit) {
    var M = this;
    M.kit = kit;
    atlasCiz(M.tuval, kit);
    M.doku.needsUpdate = true;
    if (M.sacM) { M.sacM.parent.remove(M.sacM); M.sacM = null; }
    if (G.sac[kit.sacStil]) { M.sacM = new T.Mesh(sacGeo(kit.sacStil), M.mat); M.sacM.castShadow = true; M.iskelet.kemik.bas.add(M.sacM); }
  };
  MP.kirp = function (v) {
    var i = Math.max(0, Math.min(4, Math.round(v * 4)));
    this.kapak.geometry = this.kapakGeo[i];
    this.kapak.visible = !G.gozR || i > 0;
  };
})(typeof window !== 'undefined' ? window : globalThis);
