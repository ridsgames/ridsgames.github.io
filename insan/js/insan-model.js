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

  var MUSH_IT = 12, MUSH_R0 = 0.1, MUSH_R1 = 0.19;
  function mushYama(sh) {
    sh.vertexShader = sh.vertexShader
      .replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n#ifdef USE_SKINNING\nattribute vec3 duzelt;\nattribute vec3 duzN;\nattribute float dzM;\n#endif')
      .replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\n#ifdef USE_SKINNING\nobjectNormal = normalize(mix(objectNormal, duzN, dzM));\n#endif')
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n#ifdef USE_SKINNING\ntransformed += duzelt;\n#endif');
  }
  function mushDerinlik(sh) {
    sh.vertexShader = sh.vertexShader
      .replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n#ifdef USE_SKINNING\nattribute vec3 duzelt;\n#endif')
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n#ifdef USE_SKINNING\ntransformed += duzelt;\n#endif');
  }
  function mushKopya(o) {
    var g = new T.BufferGeometry(), n = o.attributes.position.count;
    g.setIndex(o.index);
    ['position', 'normal', 'uv', 'color', 'bant', 'skinIndex', 'skinWeight'].forEach(function (a) { if (o.attributes[a]) g.setAttribute(a, o.attributes[a]); });
    g.setAttribute('duzelt', new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('duzN', new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('dzM', new T.BufferAttribute(new Float32Array(n), 1));
    return g;
  }
  function mushVeri(g, merkez, anahtar, r0, r1, tur) {
    if (ORTAK['mush' + anahtar]) return ORTAK['mush' + anahtar];
    var p = g.attributes.position.array, ix = g.index.array, n = p.length / 3, i, j, k;
    var anah = {}, grup = new Int32Array(n), tem = [], ng = 0;
    for (i = 0; i < n; i++) {
      var ak = p[i * 3] + ',' + p[i * 3 + 1] + ',' + p[i * 3 + 2];
      if (anah[ak] === undefined) { anah[ak] = ng++; tem.push(i); }
      grup[i] = anah[ak];
    }
    var m = new Float32Array(ng);
    for (j = 0; j < ng; j++) {
      var t = tem[j], en = 1e9;
      merkez.forEach(function (c) {
        var dx = p[t * 3] - c.x, dy = p[t * 3 + 1] - c.y, dz = p[t * 3 + 2] - c.z;
        en = Math.min(en, Math.sqrt(dx * dx + dy * dy + dz * dz));
      });
      m[j] = 1 - yumusak((en - r0) / (r1 - r0));
    }
    var komsu = {}, ucg = [], aktif = {}, liste = [];
    function ekleK(a, b) { if (m[a] > 0) { (komsu[a] = komsu[a] || {})[b] = 1; } }
    for (i = 0; i < ix.length; i += 3) {
      var a = grup[ix[i]], b = grup[ix[i + 1]], c = grup[ix[i + 2]];
      if (m[a] <= 0 && m[b] <= 0 && m[c] <= 0) continue;
      ekleK(a, b); ekleK(a, c); ekleK(b, a); ekleK(b, c); ekleK(c, a); ekleK(c, b);
      ucg.push(a, b, c);
      [a, b, c].forEach(function (x) { if (aktif[x] === undefined) { aktif[x] = liste.length; liste.push(x); } });
    }
    var na = liste.length, bolge = [], kb = [0], kl = [];
    for (k = 0; k < na; k++) {
      if (m[liste[k]] <= 0) continue;
      bolge.push(k);
      Object.keys(komsu[liste[k]]).forEach(function (x) { kl.push(aktif[x]); });
      kb.push(kl.length);
    }
    var U = new Int32Array(ucg.length);
    for (i = 0; i < ucg.length; i++) U[i] = aktif[ucg[i]];
    var rep = new Int32Array(na), mA = new Float32Array(na);
    for (k = 0; k < na; k++) { rep[k] = tem[liste[k]]; mA[k] = m[liste[k]]; }
    var D = {
      it: tur, grup: grup, aktif: aktif, na: na, bolge: new Int32Array(bolge), kb: new Int32Array(kb), kl: new Int32Array(kl), U: U, rep: rep, m: mA,
      A: new Float32Array(na * 3), B: new Float32Array(na * 3), N: new Float32Array(na * 3), delta: new Float32Array(bolge.length * 3)
    };
    var P0 = new Float32Array(na * 3);
    for (k = 0; k < na; k++) for (j = 0; j < 3; j++) P0[k * 3 + j] = p[rep[k] * 3 + j];
    var S = mushDuzle(D, P0);
    mushNormal(D, S);
    mushCerceve(D, S, function (q, r, t, nn, bb) {
      var dx = P0[r * 3] - S[r * 3], dy = P0[r * 3 + 1] - S[r * 3 + 1], dz = P0[r * 3 + 2] - S[r * 3 + 2];
      D.delta[q * 3] = dx * t[0] + dy * t[1] + dz * t[2];
      D.delta[q * 3 + 1] = dx * nn[0] + dy * nn[1] + dz * nn[2];
      D.delta[q * 3 + 2] = dx * bb[0] + dy * bb[1] + dz * bb[2];
    });
    var ag = [];
    for (i = 0; i < n; i++) { var a2 = aktif[grup[i]]; if (a2 !== undefined && mA[a2] > 0) ag.push(i, a2); }
    D.ag = new Int32Array(ag);
    ORTAK['mush' + anahtar] = D;
    return D;
  }
  function mushDuzle(D, X) {
    var A = D.A, B = D.B, bl = D.bolge, kb = D.kb, kl = D.kl, it, q, j;
    A.set(X); B.set(X);
    for (it = 0; it < D.it; it++) {
      for (q = 0; q < bl.length; q++) {
        var r = bl[q], sx = 0, sy = 0, sz = 0, c = kb[q + 1] - kb[q];
        for (j = kb[q]; j < kb[q + 1]; j++) { var u = kl[j] * 3; sx += A[u]; sy += A[u + 1]; sz += A[u + 2]; }
        B[r * 3] = sx / c; B[r * 3 + 1] = sy / c; B[r * 3 + 2] = sz / c;
      }
      var t = A; A = B; B = t;
      B.set(A);
    }
    return A;
  }
  function mushNormal(D, S) {
    var N = D.N, U = D.U, i;
    N.fill(0);
    for (i = 0; i < U.length; i += 3) {
      var a = U[i] * 3, b = U[i + 1] * 3, c = U[i + 2] * 3;
      var ux = S[b] - S[a], uy = S[b + 1] - S[a + 1], uz = S[b + 2] - S[a + 2];
      var vx = S[c] - S[a], vy = S[c + 1] - S[a + 1], vz = S[c + 2] - S[a + 2];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      N[a] += nx; N[a + 1] += ny; N[a + 2] += nz; N[b] += nx; N[b + 1] += ny; N[b + 2] += nz; N[c] += nx; N[c + 1] += ny; N[c + 2] += nz;
    }
    for (i = 0; i < N.length; i += 3) {
      var l = Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1;
      N[i] /= l; N[i + 1] /= l; N[i + 2] /= l;
    }
  }
  function mushCerceve(D, S, f) {
    var N = D.N, bl = D.bolge, kb = D.kb, kl = D.kl, t = [0, 0, 0], nn = [0, 0, 0], bb = [0, 0, 0];
    for (var q = 0; q < bl.length; q++) {
      var r = bl[q], o = kl[kb[q]];
      nn[0] = N[r * 3]; nn[1] = N[r * 3 + 1]; nn[2] = N[r * 3 + 2];
      var ex = S[o * 3] - S[r * 3], ey = S[o * 3 + 1] - S[r * 3 + 1], ez = S[o * 3 + 2] - S[r * 3 + 2];
      var dn = ex * nn[0] + ey * nn[1] + ez * nn[2];
      ex -= dn * nn[0]; ey -= dn * nn[1]; ez -= dn * nn[2];
      var l = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1;
      t[0] = ex / l; t[1] = ey / l; t[2] = ez / l;
      bb[0] = nn[1] * t[2] - nn[2] * t[1]; bb[1] = nn[2] * t[0] - nn[0] * t[2]; bb[2] = nn[0] * t[1] - nn[1] * t[0];
      f(q, r, t, nn, bb);
    }
  }
  function dqBone(C, k, Q) {
    var e = k * 16, m00 = C[e], m10 = C[e + 1], m20 = C[e + 2], m01 = C[e + 4], m11 = C[e + 5], m21 = C[e + 6], m02 = C[e + 8], m12 = C[e + 9], m22 = C[e + 10];
    var tr = m00 + m11 + m22, x, y, z, w, s;
    if (tr > 0) { s = 0.5 / Math.sqrt(tr + 1); w = 0.25 / s; x = (m21 - m12) * s; y = (m02 - m20) * s; z = (m10 - m01) * s; }
    else if (m00 > m11 && m00 > m22) { s = 2 * Math.sqrt(1 + m00 - m11 - m22); w = (m21 - m12) / s; x = 0.25 * s; y = (m01 + m10) / s; z = (m02 + m20) / s; }
    else if (m11 > m22) { s = 2 * Math.sqrt(1 + m11 - m00 - m22); w = (m02 - m20) / s; x = (m01 + m10) / s; y = 0.25 * s; z = (m12 + m21) / s; }
    else { s = 2 * Math.sqrt(1 + m22 - m00 - m11); w = (m10 - m01) / s; x = (m02 + m20) / s; y = (m12 + m21) / s; z = 0.25 * s; }
    var tx = C[e + 12], ty = C[e + 13], tz = C[e + 14], o = k * 8;
    Q[o] = x; Q[o + 1] = y; Q[o + 2] = z; Q[o + 3] = w;
    Q[o + 4] = 0.5 * (tx * w + ty * z - tz * y);
    Q[o + 5] = 0.5 * (-tx * z + ty * w + tz * x);
    Q[o + 6] = 0.5 * (tx * y - ty * x + tz * w);
    Q[o + 7] = -0.5 * (tx * x + ty * y + tz * z);
  }
  function dqNokta(Q, si, sw, v, x, y, z, L, Ld, o, m) {
    var j, b0 = -1, wm = -1, a = [0, 0, 0, 0, 0, 0, 0, 0];
    for (j = 0; j < 4; j++) if (sw[v * 4 + j] > wm) { wm = sw[v * 4 + j]; b0 = si[v * 4 + j] * 8; }
    for (j = 0; j < 4; j++) {
      var w = sw[v * 4 + j];
      if (w <= 0) continue;
      var e = si[v * 4 + j] * 8;
      if (Q[e] * Q[b0] + Q[e + 1] * Q[b0 + 1] + Q[e + 2] * Q[b0 + 2] + Q[e + 3] * Q[b0 + 3] < 0) w = -w;
      for (var c = 0; c < 8; c++) a[c] += w * Q[e + c];
    }
    var l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2] + a[3] * a[3]) || 1;
    var rx = a[0] / l, ry = a[1] / l, rz = a[2] / l, rw = a[3] / l, dx = a[4] / l, dy = a[5] / l, dz = a[6] / l, dw = a[7] / l;
    var cx = ry * z - rz * y + rw * x, cy = rz * x - rx * z + rw * y, cz = rx * y - ry * x + rw * z;
    var px = x + 2 * (ry * cz - rz * cy), py = y + 2 * (rz * cx - rx * cz), pz = z + 2 * (rx * cy - ry * cx);
    px += 2 * (rw * dx - dw * rx + ry * dz - rz * dy);
    py += 2 * (rw * dy - dw * ry + rz * dx - rx * dz);
    pz += 2 * (rw * dz - dw * rz + rx * dy - ry * dx);
    Ld[o] = L[o] + m * (px - L[o]); Ld[o + 1] = L[o + 1] + m * (py - L[o + 1]); Ld[o + 2] = L[o + 2] + m * (pz - L[o + 2]);
  }
  function mushKur(M, govde, kaynak, anahtar) {
    var K = M.iskelet.kemik;
    M.kok.updateMatrixWorld(true);
    var ters = new T.Matrix4().copy(govde.matrixWorld).invert(), merkez = [];
    ['kolSol', 'kolSag'].forEach(function (b) { var v = new T.Vector3(); K[b].getWorldPosition(v); merkez.push(v.applyMatrix4(ters)); });
    var D = mushVeri(kaynak, merkez, anahtar, MUSH_R0, MUSH_R1, MUSH_IT), nb = govde.skeleton.bones.length;
    govde.userData.mush = { D: D, nb: nb, son: new Float32Array(govde.skeleton.boneMatrices.length), C: new Float32Array(nb * 16), L: new Float32Array(D.na * 3), Ld: new Float32Array(D.na * 3), dq: new Float32Array(nb * 8), F: new Float32Array(D.na * 3), m4: new T.Matrix4(), m5: new T.Matrix4() };
    mushAc(govde, true);
  }
  function kemikMatris(govde) {
    var Z = govde.userData.mush, bm = govde.skeleton.boneMatrices, C = Z.C, k;
    if (Z.son.length !== bm.length) Z.son = new Float32Array(bm.length);
    if (!begisti(bm, Z.son)) return false;
    Z.son.set(bm);
    for (k = 0; k < Z.nb; k++) {
      Z.m4.fromArray(bm, k * 16);
      Z.m5.copy(govde.bindMatrixInverse).multiply(Z.m4).multiply(govde.bindMatrix);
      Z.m5.toArray(C, k * 16);
      dqBone(C, k, Z.dq);
    }
    return true;
  }
  function mushHesap(D, C, Q, p, si, sw, Z) {
    var L = Z.L, F = Z.F, Ld = Z.Ld, rep = D.rep, j, k;
    for (k = 0; k < D.na; k++) {
      var v = rep[k], x = p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2], ox = 0, oy = 0, oz = 0;
      for (j = 0; j < 4; j++) {
        var w = sw[v * 4 + j];
        if (w <= 0) continue;
        var e = si[v * 4 + j] * 16;
        ox += w * (C[e] * x + C[e + 4] * y + C[e + 8] * z + C[e + 12]);
        oy += w * (C[e + 1] * x + C[e + 5] * y + C[e + 9] * z + C[e + 13]);
        oz += w * (C[e + 2] * x + C[e + 6] * y + C[e + 10] * z + C[e + 14]);
      }
      L[k * 3] = ox; L[k * 3 + 1] = oy; L[k * 3 + 2] = oz;
      if (D.m[k] > 0) dqNokta(Q, si, sw, v, x, y, z, L, Ld, k * 3, D.m[k]);
      else { Ld[k * 3] = ox; Ld[k * 3 + 1] = oy; Ld[k * 3 + 2] = oz; }
    }
    var S = mushDuzle(D, Ld);
    mushNormal(D, S);
    F.set(Ld);
    mushCerceve(D, S, function (q, r, t, nn, bb) {
      var d0 = D.delta[q * 3], d1 = D.delta[q * 3 + 1], d2 = D.delta[q * 3 + 2], mm = D.m[r];
      for (var a = 0; a < 3; a++) {
        var hedef = S[r * 3 + a] + t[a] * d0 + nn[a] * d1 + bb[a] * d2;
        F[r * 3 + a] = Ld[r * 3 + a] + mm * (hedef - Ld[r * 3 + a]);
      }
    });
    return F;
  }
  function mushGuncelle(govde) {
    var Z = govde.userData.mush, D = Z.D, i;
    var g = govde.geometry, F = mushHesap(D, Z.C, Z.dq, g.attributes.position.array, g.attributes.skinIndex.array, g.attributes.skinWeight.array, Z), L = Z.L;
    mushNormal(D, F);
    var dz = g.attributes.duzelt.array, dn = g.attributes.duzN.array, ag = D.ag, N = D.N;
    for (i = 0; i < ag.length; i += 2) {
      var vi = ag[i] * 3, a3 = ag[i + 1] * 3;
      dz[vi] = F[a3] - L[a3]; dz[vi + 1] = F[a3 + 1] - L[a3 + 1]; dz[vi + 2] = F[a3 + 2] - L[a3 + 2];
      dn[vi] = N[a3]; dn[vi + 1] = N[a3 + 1]; dn[vi + 2] = N[a3 + 2];
    }
    g.attributes.duzelt.needsUpdate = true;
    g.attributes.duzN.needsUpdate = true;
  }
  function mushAc(govde, ac) {
    var g = govde.geometry, mm = g.attributes.dzM.array, D = govde.userData.mush.D, ag = D.ag;
    for (var i = 0; i < ag.length; i += 2) mm[ag[i]] = ac ? D.m[ag[i + 1]] : 0;
    g.attributes.dzM.needsUpdate = true;
    if (!ac) { g.attributes.duzelt.array.fill(0); g.attributes.duzelt.needsUpdate = true; }
  }
  function begisti(a, b) {
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return true;
    return false;
  }
  function veriDoku(W, H, yap) {
    var t = new T.DataTexture(new Uint8Array(W * H * 4).fill(128), W, H, T.RGBAFormat);
    t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    setTimeout(function () { yap(t.image.data); t.needsUpdate = true; }, 0);
    return t;
  }
  function kivrimPaket(px, h, W, H, mx, my) {
    var b = new Float32Array(W * H), YW = W / 2, r = Math.round(0.008 / my), bol = 1 / (2 * r + 1), i, j, t, o, q;
    for (j = 0; j < H; j++) {
      o = j * W; t = h[o] * (r + 1);
      for (i = 1; i <= r; i++) t += h[o + i];
      for (i = 0; i < W; i++) { b[o + i] = t * bol; t += h[o + Math.min(W - 1, i + r + 1)] - h[o + Math.max(0, i - r)]; }
    }
    for (i = 0; i < W; i++) {
      t = b[i] * (r + 1);
      for (j = 1; j <= r; j++) t += b[j * W + i];
      q = i % YW;
      for (j = 0; j < H; j++) {
        o = j * W + i;
        px[o * 4] = Math.max(0, Math.min(255, 128.5 + (h[q < YW - 1 ? o + 1 : o] - h[q ? o - 1 : o]) / (2 * mx) * 160));
        px[o * 4 + 1] = Math.max(0, Math.min(255, 128.5 + (h[j < H - 1 ? o + W : o] - h[j ? o - W : o]) / (2 * my) * 160));
        px[o * 4 + 2] = Math.max(0, Math.min(255, 128.5 + (t * bol - h[o]) * 1e5));
        px[o * 4 + 3] = 255;
        t += b[Math.min(H - 1, j + r + 1) * W + i] - b[Math.max(0, j - r) * W + i];
      }
    }
  }
  function kivrimHesap(px, alt) {
    var W = alt ? 384 : 768, H = alt ? 192 : 384, YW = W / 2, mx = 1.8 / W, my = 0.8 / H, ty = alt ? 0.4 : 0.8, tohum = alt ? 911 : 4073, h = new Float32Array(W * H), i, k, a, s;
    function R() { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; }
    function S(o) { return (R() - 0.5) * 2 * o; }
    function kat(arka, x0, y0, x1, y1, w0, w1, yuk, egri) {
      if (arka) { x0 = -x0; x1 = -x1; egri = -egri; }
      var ex = x1 - x0, ey = y1 - y0, L = Math.sqrt(ex * ex + ey * ey), pay = 2.6 * Math.max(w0, w1) + Math.abs(egri), of = arka ? YW : 0;
      ex /= L; ey /= L;
      var i0 = Math.max(0, Math.floor((Math.min(x0, x1) - pay + 0.45) / mx)), i1 = Math.min(YW - 1, Math.ceil((Math.max(x0, x1) + pay + 0.45) / mx));
      var j0 = Math.max(0, Math.floor((Math.min(y0, y1) - pay - ty) / my)), j1 = Math.min(H - 1, Math.ceil((Math.max(y0, y1) + pay - ty) / my));
      for (var jj = j0; jj <= j1; jj++) for (var ii = i0; ii <= i1; ii++) {
        var dx = (ii + 0.5) * mx - 0.45 - x0, dy = (jj + 0.5) * my + ty - y0, u = (dx * ex + dy * ey) / L;
        if (u <= 0 || u >= 1) continue;
        var eg = 4 * egri * (1 - 2 * u) / L, e = (dy * ex - dx * ey - 4 * egri * u * (1 - u)) / Math.sqrt(1 + eg * eg), q = e / (w0 + (w1 - w0) * u);
        if (q > 2.6 || q < -2.6) continue;
        var bas = Math.min(1, u / 0.22), son = Math.min(1, (1 - u) / 0.5), g = q > 0 ? Math.exp(-1.7 * q * q) : Math.exp(-0.75 * q * q);
        h[jj * W + of + ii] += yuk * g * bas * bas * (3 - 2 * bas) * son * son * (3 - 2 * son);
      }
    }
    function gurultu(boyX, boyY, yuk) {
      var gw = Math.ceil(0.9 / boyX) + 2, gh = Math.ceil(0.8 / boyY) + 2;
      for (var t = 0; t < 2; t++) {
        var g = new Float32Array(gw * gh), q;
        for (q = 0; q < g.length; q++) g[q] = S(yuk);
        for (var jj = 0; jj < H; jj++) {
          var fy = jj * my / boyY, cy = Math.floor(fy), v = fy - cy; v = v * v * (3 - 2 * v);
          for (var ii = 0; ii < YW; ii++) {
            var fx = ii * mx / boyX, cx = Math.floor(fx), w = fx - cx, o = cy * gw + cx; w = w * w * (3 - 2 * w);
            h[jj * W + t * YW + ii] += (g[o] + (g[o + 1] - g[o]) * w) * (1 - v) + (g[o + gw] + (g[o + gw + 1] - g[o + gw]) * w) * v;
          }
        }
      }
    }
    for (a = 0; a < 2; a++) {
      for (s = -1; s < 2; s += 2) {
        if (alt) {
          [[0.02, 0.79, 0.15, 0.86, 7, 15, 3.4, 0.012], [0.02, 0.77, 0.17, 0.78, 7, 17, 3.8, 0.012], [0.03, 0.74, 0.16, 0.69, 7, 16, 3.2, 0.01], [0.05, 0.94, 0.12, 0.8, 9, 16, 2.6, 0.01]].forEach(function (p) { kat(a, s * (p[0] + S(0.006)), p[1] + S(0.01), s * (p[2] + S(0.012)), p[3] + S(0.014), p[4] / 1e3, p[5] / 1e3, p[6] / 1e3 * (0.4 + R() * 0.9), s * p[7] * (1 + S(0.7))); });
          for (k = 0; k < 5; k++) { i = s * (0.03 + k * 0.036 + S(0.008)); kat(a, i, 0.5, i + S(0.016), 0.62 + S(0.03), 0.013, 0.008, 0.0036 * (1 + S(0.3)), S(0.006)); }
          for (k = 0; k < 7; k++) { i = s * (0.014 + k * 0.026 + S(0.005)); kat(a, i, 1.0, i + S(0.01), 0.92 + S(0.02), 0.005, 0.008, 0.002, S(0.004)); }
          continue;
        }
        (a ? [[0.195, 1.275, 0.05, 1.19, 6, 17, 3, 0.012], [0.195, 1.27, 0.05, 1.1, 6, 19, 4, 0.02], [0.195, 1.262, 0.08, 1.01, 7, 20, 4.4, 0.022], [0.19, 1.25, 0.125, 0.93, 7, 18, 3.8, 0.016], [0.13, 1.45, 0.06, 1.25, 11, 24, 2, 0.01], [0.165, 1.435, 0.12, 1.24, 9, 18, 2.4, 0.012]]
          : [[0.19, 1.285, 0.06, 1.255, 6, 16, 3, 0.012], [0.192, 1.275, 0.05, 1.165, 6, 18, 3.8, 0.018], [0.192, 1.265, 0.075, 1.06, 7, 20, 4.2, 0.022], [0.19, 1.25, 0.12, 0.96, 7, 18, 3.8, 0.016], [0.1, 1.46, 0.05, 1.32, 9, 18, 2, 0.008]]).concat([
          [0.176, 1.11, 0.015, 1.05, 7, 14, 3.2, 0.014], [0.176, 1.05, 0.03, 0.985, 7, 15, 3.6, 0.016], [0.176, 0.985, 0.055, 0.935, 7, 14, 3, 0.012],
          [0.2, 1.285, 0.302, 1.375, 5, 13, 2.8, -0.008], [0.205, 1.275, 0.335, 1.32, 5, 14, 3.4, -0.01], [0.212, 1.262, 0.35, 1.255, 6, 14, 3.2, -0.008], [0.19, 1.45, 0.275, 1.37, 9, 14, 2, 0.006]
        ]).forEach(function (p) { kat(a, s * (p[0] + S(0.006)), p[1] + S(0.02), s * (p[2] + S(0.024)), p[3] + S(0.03), p[4] / 1e3, p[5] / 1e3, p[6] / 1e3 * (0.35 + R() * 0.95), s * p[7] * (1 + S(0.8))); });
        for (k = 0; k < 4; k++) { i = s * (0.022 + k * 0.045 + S(0.012)); kat(a, i, 0.8, i + S(0.026), 0.93 + S(0.035), 0.014, 0.009, 0.0036 * (1 + S(0.35)), S(0.008)); }
      }
    }
    gurultu(0.047, 0.066, alt ? 0.0009 : 0.0011); gurultu(0.021, 0.028, 0.0004);
    kivrimPaket(px, h, W, H, mx, my);
  }
  function kivrimDoku(alt) {
    var ak = 'kivrim' + (alt ? 'A' : 'U');
    if (!ORTAK[ak]) ORTAK[ak] = veriDoku(alt ? 384 : 768, alt ? 192 : 384, function (px) { kivrimHesap(px, alt); });
    return ORTAK[ak];
  }
  function ustYama(sh, alt) {
    mushYama(sh);
    sh.uniforms.kivrimT = { value: kivrimDoku(alt) };
    sh.vertexShader = sh.vertexShader
      .replace('attribute vec3 duzelt;', 'attribute vec3 duzelt;\nattribute vec2 bant;\nvarying vec2 vBant;')
      .replace('transformed += duzelt;', 'transformed += duzelt;\nvBant = bant;');
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', [
        'varying vec2 vBant;',
        'uniform sampler2D kivrimT;',
        'vec3 kivrimN(vec3 p, vec3 n, vec2 g, float yon) {',
        '  vec3 px = dFdx(p), py = dFdy(p), r1 = cross(py, n), r2 = cross(n, px);',
        '  vec2 e = vec2(1.8, 0.8) * g;',
        '  float d = dot(px, r1) * yon;',
        '  return normalize(abs(d) * n - sign(d) * (dot(dFdx(vUv), e) * r1 + dot(dFdy(vUv), e) * r2));',
        '}',
        'void main() {'].join('\n'))
      .replace('#include <normal_fragment_maps>', 'normal = kivrimN(-vViewPosition, normal, kvr.xy * 1.59375, faceDirection);')
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat bnt = 1.0 - smoothstep(0.0125, 0.0145, vBant.x);\nif (bnt > 0.001) diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(map, vec2(0.992, 0.992)).rgb, bnt);\nvec3 kvr = (texture2D(kivrimT, vUv).xyz - 0.50196) * vBant.y;\ndiffuseColor.rgb *= 1.0 - 0.24 * clamp(kvr.z * 2.55, 0.0, 1.0);');
  }
  function onePay(sh, pay) {
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 cekP = projectionMatrix * vec4(mvPosition.xyz + vec3(0.0, 0.0, ' + pay + '), 1.0);\ngl_Position.z = cekP.z / cekP.w * gl_Position.w;');
  }
  function formaYama(sh) { ustYama(sh, 0); onePay(sh, '0.006 + 0.04 * (1.0 - smoothstep(0.99, 1.1, position.y))'); }
  function sortYama(sh) { ustYama(sh, 1); onePay(sh, '0.022'); }
  function sacDoku(kiv) {
    var ak = 'sacDoku' + (kiv ? 'K' : 'T');
    if (!ORTAK[ak]) {
      ORTAK[ak] = veriDoku(256, 256, function (px) { sacHesap(px, kiv); });
      ORTAK[ak].wrapS = ORTAK[ak].wrapT = T.RepeatWrapping;
    }
    return ORTAK[ak];
  }
  function sacHesap(px, kiv) {
    var N = 256, h = new Float32Array(N * N), tohum = 7717, i, j;
    function R() { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647 - 0.5; }
    function kat(o, fx, fy, yuk, kay) {
      var L = new Float32Array(fx * fy), a, b;
      for (a = 0; a < L.length; a++) L[a] = R() * yuk;
      for (b = 0; b < N; b++) {
        var y = b / N * fy, y0 = Math.floor(y), v = yumusak(y - y0), s0 = y0 * fx, s1 = ((y0 + 1) % fy) * fx, dal = kay * (Math.sin(b / N * 12.566) + 0.6 * Math.sin(b / N * 31.416 + 1.3));
        for (a = 0; a < N; a++) {
          var x = (a / N + dal + 1) * fx, x0 = Math.floor(x), w = yumusak(x - x0), c0 = x0 % fx, c1 = (x0 + 1) % fx;
          o[b * N + a] += (L[s0 + c0] * (1 - w) + L[s0 + c1] * w) * (1 - v) + (L[s1 + c0] * (1 - w) + L[s1 + c1] * w) * v;
        }
      }
    }
    if (kiv) {
      var M = 46, X = new Float32Array(M * M * 2), hc = N / M;
      for (i = 0; i < X.length; i++) X[i] = 0.5 + R() * 0.9;
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
        var cx = Math.floor(i / hc), cy = Math.floor(j / hc), en = 9;
        for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) {
          var q = (((cy + b + M) % M) * M + (cx + a + M) % M) * 2, ux = cx + a + X[q] - i / hc, uy = cy + b + X[q + 1] - j / hc, m = ux * ux + uy * uy;
          if (m < en) en = m;
        }
        h[j * N + i] = 0.45 - Math.min(1, en) * 1.15;
      }
      kat(h, 18, 18, 0.5, 0);
    } else { kat(h, 14, 3, 0.7, 0.012); kat(h, 44, 4, 0.8, 0.012); kat(h, 104, 6, 0.9, 0.012); }
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      var o = j * N + i;
      px[o * 4] = Math.max(0, Math.min(255, 128 + h[o] * 150));
      px[o * 4 + 1] = Math.max(0, Math.min(255, 128.5 + (h[j * N + (i + 1) % N] - h[j * N + (i + N - 1) % N]) * 200));
      px[o * 4 + 2] = Math.max(0, Math.min(255, 128.5 + (h[((j + 1) % N) * N + i] - h[((j + N - 1) % N) * N + i]) * 200));
      px[o * 4 + 3] = 255;
    }
  }
  function sacYama(sh, U) {
    sh.uniforms.sacT = U;
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'attribute float kalin;\nvarying float vKalin;\nvarying vec3 vSacP;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKalin = kalin;\nvSacP = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform sampler2D sacT;\nvarying float vKalin;\nvarying vec3 vSacP;\nvoid main() {')
      .replace('#include <map_fragment>', [
        '#include <map_fragment>',
        'vec3 sq = normalize(vSacP - vec3(0.0, 0.062, -0.012));',
        'float sk = dot(sq, vec3(0.1803, 0.8013, -0.5709)), ss = sqrt(max(0.0, 1.0 - sk * sk));',
        'float sa = atan(dot(sq, vec3(0.9836, -0.1469, 0.1044)), dot(sq, vec3(-0.0002, 0.5804, 0.8144))) * 0.1591549, sb = fract(sa);',
        'vec2 suv = vec2((fwidth(sa) < fwidth(sb) + 0.0001 ? sa : sb) * 2.0, acos(clamp(sk, -1.0, 1.0)) * 0.31831);',
        'vec3 sd = texture2D(sacT, suv).xyz;',
        'float sv = sd.x, so = smoothstep(0.08, 0.4, ss);',
        'if (vKalin < 0.25 + 2.1 * sv) discard;',
        'diffuseColor.rgb *= mix(1.0, 0.5 + sv, so);'].join('\n'))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughness + 0.24 * (0.5 - sv), 0.3, 1.0);')
      .replace('#include <normal_fragment_maps>', [
        'vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), s1 = cross(sy, normal), s2 = cross(normal, sx);',
        'float st = dot(sx, s1) * faceDirection;',
        'vec2 sh = (vec2(dFdx(suv.x), dFdy(suv.x)) * (sd.y - 0.50196) * ss + vec2(dFdx(suv.y), dFdy(suv.y)) * (sd.z - 0.50196)) * 0.62;',
        'normal = normalize(abs(st) * normal - so * sign(st) * (sh.x * s1 + sh.y * s2));'].join('\n'));
  }
  function bolgeYama(sh, U) {
    sh.uniforms.bolgeA = U.bolgeA; sh.uniforms.bilekP = U.bilekP; sh.uniforms.bilekY = U.bilekY;
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'varying vec3 vBag;\nvarying float vBolge;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBag = position;\nvBolge = 0.0;\n#ifdef USE_SKINNING\nvBolge = 1.0;\n#endif');
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform vec4 bolgeA;\nuniform vec3 bilekP;\nuniform vec3 bilekY;\nvarying vec3 vBag;\nvarying float vBolge;\nvec2 hucreB(float c) { return vec2((mod(c, 16.0) + 0.5) / 16.0, (floor(c / 16.0) + 0.5) / 16.0); }\nvoid main() {')
      .replace('#include <map_fragment>', [
        'vec2 uvB = vUv;',
        'float bolgeR = roughness;',
        'if (vBolge > 0.5) {',
        '  if (vUv.x > 0.8125 && vUv.y < 0.0625) bolgeR = vUv.x > 0.875 && vUv.x < 0.9375 ? 0.7 : 0.42;',
        '  else if (bolgeA.x > 0.5 && vBag.y < bolgeA.y && abs(vBag.x) < 0.3) { uvB = hucreB(vBag.y > bolgeA.y - 0.028 ? 10.0 : 9.0); bolgeR = 0.95; }',
        '  if (bolgeA.z > 0.5) { vec3 q = vec3(abs(vBag.x), vBag.y, vBag.z) - bilekP; float t = dot(q, bilekY); if (t > -0.052 && dot(q, q) < 0.06) { uvB = hucreB(t < 0.0 ? 12.0 : 11.0); bolgeR = 0.82; } }',
        '}',
        'diffuseColor *= texture2D(map, uvB);'].join('\n'))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = bolgeR;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(1.46, 1.08, 0.86), vBolge * smoothstep(0.0, 0.16, diffuseColor.r - diffuseColor.b));');
  }
  var KOL_AD = /^(kol|on|el|basparmak|isaret|orta|yuzuk|serce|omuzBasi)/;
  var KUMAS_G = 9.8;
  function bacakOlcu(l, f, x) { return l * l * (l > 0 ? 123 : 64) + f * f * (f > 0 ? 52.5 : 67) + x * x * 82; }
  function kumasVeri(st, I) {
    var ak = 'kumas' + st;
    if (ORTAK[ak]) return ORTAK[ak];
    var g = ustGeo(st), alt = !!INSAN.GIYSI[st].alt, n = g.userData.nb, es = g.userData.es, cl = g.userData.cl, p = g.attributes.position.array, nr = g.attributes.normal.array, ix = g.index.array;
    var si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, i, j, f, q;
    var U = new Uint16Array(ix.length - (g.userData.kapak || 0));
    for (i = 0; i < U.length; i++) U[i] = ix[i] < n ? ix[i] : es[ix[i] - n];
    var kh = {}, ken = [], kom = [];
    for (i = 0; i < n; i++) kom.push([]);
    for (f = 0; f < U.length; f += 3) for (j = 0; j < 3; j++) {
      var a = U[f + j], b = U[f + (j + 1) % 3], k = a < b ? a * 65536 + b : b * 65536 + a;
      if (kh[k]) continue;
      kh[k] = 1; ken.push(a, b); kom[a].push(b); kom[b].push(a);
    }
    var KB = new Int32Array(n + 1), KL = new Int32Array(ken.length), t = 0;
    for (i = 0; i < n; i++) { KB[i] = t; for (j = 0; j < kom[i].length; j++) KL[t++] = kom[i][j]; }
    KB[n] = t;
    var N0 = new Float32Array(n * 3), N1 = new Float32Array(n * 3), it;
    for (i = 0; i < n * 3; i++) N0[i] = nr[i];
    for (it = 0; it < 6; it++) {
      for (i = 0; i < n; i++) for (q = 0; q < 3; q++) { var s = N0[i * 3 + q]; for (j = KB[i]; j < KB[i + 1]; j++) s += N0[KL[j] * 3 + q]; N1[i * 3 + q] = s; }
      for (i = 0; i < n; i++) { var l = Math.sqrt(N1[i * 3] * N1[i * 3] + N1[i * 3 + 1] * N1[i * 3 + 1] + N1[i * 3 + 2] * N1[i * 3 + 2]) || 1; N0[i * 3] = N1[i * 3] / l; N0[i * 3 + 1] = N1[i * 3 + 1] / l; N0[i * 3 + 2] = N1[i * 3 + 2] / l; }
    }
    function yer(ad) { var v = new T.Vector3(); I.kemik[ad].getWorldPosition(v); return v; }
    var omuz = yer('kolSol'), dirsek = yer('onSol'), kolU = dirsek.clone().sub(omuz).normalize();
    var bacak = ['Sol', 'Sag'].map(function (y) { 
      var A = yer('uy' + y), Kn = yer('ba' + y), L = Kn.distanceTo(A), u = Kn.sub(A).normalize(), e = new T.Vector3(y === 'Sol' ? 1 : -1, 0, 0), f = new T.Vector3(0, 0, 1);
      e.addScaledVector(u, -e.dot(u)).normalize();
      f.addScaledVector(u, -f.dot(u)).addScaledVector(e, -f.dot(e)).normalize();
      return { A: A, L: L, u: u, e: e, f: f, k: I.liste.indexOf(I.kemik['uy' + y]) };
    });
    if (!alt) ['Sol', 'Sag'].forEach(function (y) { var A = yer('kol' + y), Kn = yer('on' + y); bacak.push({ A: A, L: Kn.distanceTo(A), u: Kn.sub(A).normalize(), k: I.liste.indexOf(I.kemik['kol' + y]) }); });
    var DM = new Float32Array(n), KR = new Float32Array(n), C = new Float32Array(n), AW = new Float32Array(n), serb = [], sabit = [];
    I.liste.forEach(function (b, k) { if (KOL_AD.test(b.name)) for (var v = 0; v < n * 4; v++) if (si[v] === k) AW[v >> 2] += sw[v]; });
    for (i = 0; i < n; i++) {
      var x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], dm, kr;
      C[i] = cl[i];
      if (alt) {
        dm = 0.042 * yumusak((0.9 - y) / 0.24); kr = 70 - 45 * yumusak((0.94 - y) / 0.25);
      } else {
        dm = 0.04 * yumusak((1.27 - y) / 0.18) + 0.2 * yumusak((1.12 - y) / 0.27);
        kr = 70 - 40 * yumusak((1.27 - y) / 0.18) - 25 * yumusak((1.15 - y) / 0.25);
        var kt = (Math.abs(x) - omuz.x) * kolU.x + (y - omuz.y) * kolU.y + (z - omuz.z) * kolU.z, kw = yumusak((AW[i] - 0.35) / 0.4);
        dm += (0.022 * yumusak((kt - 0.07) / 0.09) - dm) * kw;
        kr += (40 - kr) * kw;
      }
      DM[i] = dm < 0.002 ? 0 : dm; KR[i] = kr;
      if (DM[i] > 0) serb.push(i); else sabit.push(i * 3);
    }
    var kk = [], KU = [], k1 = [], K1 = [];
    for (i = 0; i < ken.length; i += 2) {
      var va = ken[i], vb = ken[i + 1];
      if (!DM[va] && !DM[vb]) continue;
      var bo = 1e-12 + Math.pow(p[va * 3] - p[vb * 3], 2) + Math.pow(p[va * 3 + 1] - p[vb * 3 + 1], 2) + Math.pow(p[va * 3 + 2] - p[vb * 3 + 2], 2);
      if (DM[va] && DM[vb]) { kk.push(va * 3, vb * 3); KU.push(bo); } else { k1.push((DM[va] ? va : vb) * 3, (DM[va] ? vb : va) * 3); K1.push(bo); }
    }
    var CV = [], CR = [];
    bacak.forEach(function (B, bi) {
      var vv = [], rr = [];
      serb.forEach(function (i) {
        var x = p[i * 3] - B.A.x, y = p[i * 3 + 1] - B.A.y, z = p[i * 3 + 2] - B.A.z;
        if (bi > 1 ? (AW[i] < 0.4 || p[i * 3] * (bi === 3 ? -1 : 1) < 0) : alt ? p[i * 3] * (bi ? -1 : 1) < -0.012 : (p[i * 3 + 1] > 1.12 || AW[i] > 0.3)) return;
        var s = Math.max(0, Math.min(B.L, x * B.u.x + y * B.u.y + z * B.u.z)), dx = x - s * B.u.x, dy = y - s * B.u.y, dz = z - s * B.u.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (bi > 1 && (s < 0.05 || s > B.L - 0.008)) return;
        vv.push(i * 3); rr.push(alt || bi > 1 ? Math.max(0.03, d - C[i] + 0.002) : Math.min(1, Math.sqrt(bacakOlcu(x * B.e.x + y * B.e.y + z * B.e.z, x * B.f.x + y * B.f.y + z * B.f.z, x * B.u.x + y * B.u.y + z * B.u.z - s)) - 0.015));
      });
      CV.push(new Int32Array(vv)); CR.push(new Float32Array(rr));
    });
    var bp = new T.Vector3(omuz.x, omuz.y, omuz.z), bn = new T.Vector3(-omuz.x, omuz.y, omuz.z);
    ORTAK[ak] = {
      n: n, es: es, U: U, KB: KB, KL: KL, N0: N0, DM: DM, KR: KR, C: C, serb: new Int32Array(serb), sabit: new Int32Array(sabit), ka: new Int32Array(kk), KU: new Float32Array(KU), k1: new Int32Array(k1), K1: new Float32Array(K1), CV: CV, CR: CR, bacak: bacak,
      mush: alt ? null : mushVeri(g, [bp, bn], st, 0.11, 0.22, 4), kok: I.liste.indexOf(I.kemik[alt ? 'kalca' : 'sirt'])
    };
    return ORTAK[ak];
  }
  function kumasKur(ts, st, I) {
    var W = kumasVeri(st, I), n = W.n, g = ts.geometry, i, mm = g.attributes.dzM.array;
    for (i = 0; i < mm.length; i++) mm[i] = 1;
    g.attributes.dzM.needsUpdate = true;
    ts.userData.kumas = {
      W: W, ilk: true, L: new Float32Array(n * 3), M: new Float32Array(n * 3), M2: new Float32Array(n * 3), X: new Float32Array(n * 3), V: new Float32Array(n * 3), P: new Float32Array(n * 3),
      T: new Float32Array(n * 3), To: new Float32Array(n * 3), N: new Float32Array(n * 3), S: new Float32Array(n * 3), ekR: new T.Matrix4(), kR: new T.Matrix4(), m4: new T.Matrix4(), m5: new T.Matrix4(),
      bac: W.bacak.map(function () { return new Float32Array(12); }), bacO: W.bacak.map(function () { return new Float32Array(12); }),
      mz: W.mush ? { L: new Float32Array(W.mush.na * 3), Ld: new Float32Array(W.mush.na * 3), F: new Float32Array(W.mush.na * 3) } : null
    };
  }
  function kumasGuncelle(ts, C, DQ, dt, kaba, zemin) {
    var Q = ts.userData.kumas, W = Q.W, n = W.n, g = ts.geometry, p = g.attributes.position.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array;
    var L = Q.L, M = Q.M, N = Q.N, N0 = W.N0, i, j, k, i3, s;
    for (i = 0; i < n; i++) {
      i3 = i * 3;
      var x = p[i3], y = p[i3 + 1], z = p[i3 + 2], a = N0[i3], b = N0[i3 + 1], c = N0[i3 + 2], ox = 0, oy = 0, oz = 0, nx = 0, ny = 0, nz = 0;
      for (j = i * 4; j < i * 4 + 4; j++) {
        var w = sw[j];
        if (w <= 0) break;
        var e = si[j] * 16;
        ox += w * (C[e] * x + C[e + 4] * y + C[e + 8] * z + C[e + 12]);
        oy += w * (C[e + 1] * x + C[e + 5] * y + C[e + 9] * z + C[e + 13]);
        oz += w * (C[e + 2] * x + C[e + 6] * y + C[e + 10] * z + C[e + 14]);
        nx += w * (C[e] * a + C[e + 4] * b + C[e + 8] * c);
        ny += w * (C[e + 1] * a + C[e + 5] * b + C[e + 9] * c);
        nz += w * (C[e + 2] * a + C[e + 6] * b + C[e + 10] * c);
      }
      L[i3] = ox; L[i3 + 1] = oy; L[i3 + 2] = oz; N[i3] = nx; N[i3 + 1] = ny; N[i3 + 2] = nz;
    }
    M.set(L);
    if (W.mush && kaba !== 2) {
      var D = W.mush, F = mushHesap(D, C, DQ, p, si, sw, Q.mz), ag = D.ag;
      for (i = 0; i < ag.length; i += 2) if (ag[i] < n) { var vi = ag[i] * 3, a3 = ag[i + 1] * 3; M[vi] = F[a3]; M[vi + 1] = F[a3 + 1]; M[vi + 2] = F[a3 + 2]; }
    }
    var me = ts.matrixWorld.elements, ol = Math.sqrt(me[0] * me[0] + me[1] * me[1] + me[2] * me[2]) || 1, o1 = 1 / ol;
    var r0 = me[0] * o1, r1 = me[1] * o1, r2 = me[2] * o1, r3 = me[4] * o1, r4 = me[5] * o1, r5 = me[6] * o1, r6 = me[8] * o1, r7 = me[9] * o1, r8 = me[10] * o1, tx = me[12] * o1, ty = me[13] * o1, tz = me[14] * o1, gy = zemin === undefined || zemin === null ? -1e9 : zemin * o1 + 0.003;
    var Tn = Q.T, To = Q.To;
    To.set(Tn);
    for (i = 0; i < n * 3; i += 3) {
      var mx = M[i], my = M[i + 1], mz = M[i + 2];
      Tn[i] = r0 * mx + r3 * my + r6 * mz + tx; Tn[i + 1] = r1 * mx + r4 * my + r7 * mz + ty; Tn[i + 2] = r2 * mx + r5 * my + r8 * mz + tz;
      mx = N[i]; my = N[i + 1]; mz = N[i + 2];
      var ax = r0 * mx + r3 * my + r6 * mz, ay = r1 * mx + r4 * my + r7 * mz, az = r2 * mx + r5 * my + r8 * mz, al = 1 / (Math.sqrt(ax * ax + ay * ay + az * az) || 1);
      N[i] = ax * al; N[i + 1] = ay * al; N[i + 2] = az * al;
    }
    for (k = 0; k < W.bacak.length; k++) {
      var B = W.bacak[k], bo = Q.bac[k], be = B.k * 16;
      Q.bacO[k].set(bo);
      ax = C[be] * B.A.x + C[be + 4] * B.A.y + C[be + 8] * B.A.z + C[be + 12]; ay = C[be + 1] * B.A.x + C[be + 5] * B.A.y + C[be + 9] * B.A.z + C[be + 13]; az = C[be + 2] * B.A.x + C[be + 6] * B.A.y + C[be + 10] * B.A.z + C[be + 14];
      bo[0] = r0 * ax + r3 * ay + r6 * az + tx; bo[1] = r1 * ax + r4 * ay + r7 * az + ty; bo[2] = r2 * ax + r5 * ay + r8 * az + tz;
      ax = C[be] * B.u.x + C[be + 4] * B.u.y + C[be + 8] * B.u.z; ay = C[be + 1] * B.u.x + C[be + 5] * B.u.y + C[be + 9] * B.u.z; az = C[be + 2] * B.u.x + C[be + 6] * B.u.y + C[be + 10] * B.u.z;
      bo[3] = r0 * ax + r3 * ay + r6 * az; bo[4] = r1 * ax + r4 * ay + r7 * az; bo[5] = r2 * ax + r5 * ay + r8 * az;
      if (W.mush && B.e) for (j = 6; j < 12; j += 3) {
        var bv = j === 6 ? B.e : B.f;
        ax = C[be] * bv.x + C[be + 4] * bv.y + C[be + 8] * bv.z; ay = C[be + 1] * bv.x + C[be + 5] * bv.y + C[be + 9] * bv.z; az = C[be + 2] * bv.x + C[be + 6] * bv.y + C[be + 10] * bv.z;
        bo[j] = r0 * ax + r3 * ay + r6 * az; bo[j + 1] = r1 * ax + r4 * ay + r7 * az; bo[j + 2] = r2 * ax + r5 * ay + r8 * az;
      }
    }
    Q.kR.copy(Q.ekR);
    Q.m4.fromArray(C, W.kok * 16); Q.m5.set(r0, r3, r6, tx, r1, r4, r7, ty, r2, r5, r8, tz, 0, 0, 0, 1); Q.ekR.multiplyMatrices(Q.m5, Q.m4);
    var X = Q.X, V = Q.V, sicra = 0;
    for (i = 12; i < 15; i++) sicra += Math.abs(Q.ekR.elements[i] - Q.kR.elements[i]);
    if (Q.ilk || sicra > 0.7) { X.set(Tn); To.set(Tn); V.fill(0); for (k = 0; k < W.bacak.length; k++) Q.bacO[k].set(Q.bac[k]); Q.ilk = false; kumasAdim(Q, 0.05, 3, gy); }
    else {
      Q.m4.copy(Q.kR).invert().premultiply(Q.ekR);
      var t = Q.m4.elements, sb = W.serb, tasi = 0.7;
      for (j = 0; j < sb.length; j++) {
        i = sb[j] * 3; x = X[i]; y = X[i + 1]; z = X[i + 2];
        X[i] += tasi * (t[0] * x + t[4] * y + t[8] * z + t[12] - x); X[i + 1] += tasi * (t[1] * x + t[5] * y + t[9] * z + t[13] - y); X[i + 2] += tasi * (t[2] * x + t[6] * y + t[10] * z + t[14] - z);
      }
      if (dt > 0) kumasAdim(Q, dt, kaba ? 1 : Math.max(1, Math.min(3, Math.ceil(dt * 55 - 0.02))), gy);
    }
    var S = Q.S, KB = W.KB, KL = W.KL, DM = W.DM;
    for (i = 0; i < n; i++) {
      i3 = i * 3;
      if (!DM[i]) { S[i3] = 0; S[i3 + 1] = 0; S[i3 + 2] = 0; continue; }
      S[i3] = X[i3] - Tn[i3]; S[i3 + 1] = X[i3 + 1] - Tn[i3 + 1]; S[i3 + 2] = X[i3 + 2] - Tn[i3 + 2];
    }
    var M2 = Q.M2;
    for (i = 0; i < n; i++) {
      i3 = i * 3;
      if (!DM[i]) { M2[i3] = M[i3]; M2[i3 + 1] = M[i3 + 1]; M2[i3 + 2] = M[i3 + 2]; continue; }
      ax = 0; ay = 0; az = 0;
      for (j = KB[i]; j < KB[i + 1]; j++) { k = KL[j] * 3; ax += S[k]; ay += S[k + 1]; az += S[k + 2]; }
      s = 0.5 / (KB[i + 1] - KB[i]);
      ax = 0.5 * S[i3] + s * ax; ay = 0.5 * S[i3 + 1] + s * ay; az = 0.5 * S[i3 + 2] + s * az;
      M2[i3] = M[i3] + r0 * ax + r1 * ay + r2 * az; M2[i3 + 1] = M[i3 + 1] + r3 * ax + r4 * ay + r5 * az; M2[i3 + 2] = M[i3 + 2] + r6 * ax + r7 * ay + r8 * az;
    }
    if (gy > -1e8) for (i = 0; i < n * 3; i += 3) {
      s = gy - (r1 * M2[i] + r4 * M2[i + 1] + r7 * M2[i + 2] + ty);
      if (s > 0) { M2[i] += r1 * s; M2[i + 1] += r4 * s; M2[i + 2] += r7 * s; }
    }
    var dz = g.attributes.duzelt.array, dn = g.attributes.duzN.array, U = W.U, es = W.es;
    for (i = 0; i < n * 3; i++) { dz[i] = M2[i] - L[i]; dn[i] = 0; }
    for (i = 0; i < U.length; i += 3) {
      var v0 = U[i] * 3, v1 = U[i + 1] * 3, v2 = U[i + 2] * 3;
      var ux = M2[v1] - M2[v0], uy = M2[v1 + 1] - M2[v0 + 1], uz = M2[v1 + 2] - M2[v0 + 2], wx = M2[v2] - M2[v0], wy = M2[v2 + 1] - M2[v0 + 1], wz = M2[v2 + 2] - M2[v0 + 2];
      nx = uy * wz - uz * wy; ny = uz * wx - ux * wz; nz = ux * wy - uy * wx;
      dn[v0] += nx; dn[v0 + 1] += ny; dn[v0 + 2] += nz; dn[v1] += nx; dn[v1 + 1] += ny; dn[v1 + 2] += nz; dn[v2] += nx; dn[v2 + 1] += ny; dn[v2 + 2] += nz;
    }
    for (i = 0; i < n * 3; i += 3) { s = 1 / (Math.sqrt(dn[i] * dn[i] + dn[i + 1] * dn[i + 1] + dn[i + 2] * dn[i + 2]) || 1); dn[i] *= s; dn[i + 1] *= s; dn[i + 2] *= s; }
    for (i = 0; i < es.length; i++) { j = (n + i) * 3; k = es[i] * 3; dz[j] = dz[k]; dz[j + 1] = dz[k + 1]; dz[j + 2] = dz[k + 2]; dn[j] = dn[k]; dn[j + 1] = dn[k + 1]; dn[j + 2] = dn[k + 2]; }
    g.attributes.duzelt.needsUpdate = true;
    g.attributes.duzN.needsUpdate = true;
  }
  function kumasKapsul(Q, X, uo, u) {
    var W = Q.W;
    for (var bi = 0; bi < W.bacak.length; bi++) {
      var CV = W.CV[bi], CR = W.CR[bi], bn = Q.bac[bi], bo = Q.bacO[bi], Lb = W.bacak[bi].L;
      var hx = bo[0] * uo + bn[0] * u, hy = bo[1] * uo + bn[1] * u, hz = bo[2] * uo + bn[2] * u, ux = bo[3] * uo + bn[3] * u, uy = bo[4] * uo + bn[4] * u, uz = bo[5] * uo + bn[5] * u, ul = 1 / (Math.sqrt(ux * ux + uy * uy + uz * uz) || 1);
      ux *= ul; uy *= ul; uz *= ul;
      var j, q, wx, wy, wz, ss, w2, r;
      if (W.mush && bi < 2) {
        var ex = bo[6] * uo + bn[6] * u, ey = bo[7] * uo + bn[7] * u, ez = bo[8] * uo + bn[8] * u, fx = bo[9] * uo + bn[9] * u, fy = bo[10] * uo + bn[10] * u, fz = bo[11] * uo + bn[11] * u;
        for (j = 0; j < CV.length; j++) {
          q = CV[j]; wx = X[q] - hx; wy = X[q + 1] - hy; wz = X[q + 2] - hz; ss = wx * ux + wy * uy + wz * uz;
          w2 = ss < 0 ? 0 : ss > Lb ? Lb : ss; r = CR[j];
          w2 = bacakOlcu(wx * ex + wy * ey + wz * ez, wx * fx + wy * fy + wz * fz, ss - w2);
          if (w2 >= r * r) continue;
          if (ss < 0) ss = 0;
          r = r / (Math.sqrt(w2) || 1e-6) - 1;
          if (r > 1) r = 1;
          X[q] += (wx - ss * ux) * r; X[q + 1] += (wy - ss * uy) * r; X[q + 2] += (wz - ss * uz) * r;
        }
        continue;
      }
      for (j = 0; j < CV.length; j++) {
        q = CV[j]; wx = X[q] - hx; wy = X[q + 1] - hy; wz = X[q + 2] - hz; ss = wx * ux + wy * uy + wz * uz;
        ss = ss < 0 ? 0 : ss > Lb ? Lb : ss;
        wx -= ss * ux; wy -= ss * uy; wz -= ss * uz;
        w2 = wx * wx + wy * wy + wz * wz; r = CR[j];
        if (w2 >= r * r) continue;
        w2 = Math.sqrt(w2) || 1e-6; r = (r - w2) / w2;
        X[q] += wx * r; X[q + 1] += wy * r; X[q + 2] += wz * r;
      }
    }
  }
  function kumasKenar(X, ka, KU, k1, K1) {
    var k, a, b, dx, dy, dz, d, f, n = KU.length;
    for (k = 0; k < n; k++) {
      a = ka[k + k]; b = ka[k + k + 1]; dx = X[b] - X[a]; dy = X[b + 1] - X[a + 1]; dz = X[b + 2] - X[a + 2];
      d = KU[k]; f = 0.5 - d / (dx * dx + dy * dy + dz * dz + d); f = 0.675 * f + 0.325 * Math.abs(f);
      dx *= f; dy *= f; dz *= f;
      X[a] += dx; X[a + 1] += dy; X[a + 2] += dz; X[b] -= dx; X[b + 1] -= dy; X[b + 2] -= dz;
    }
    n = K1.length;
    for (k = 0; k < n; k++) {
      a = k1[k + k]; b = k1[k + k + 1]; dx = X[b] - X[a]; dy = X[b + 1] - X[a + 1]; dz = X[b + 2] - X[a + 2];
      d = K1[k]; f = 1 - 2 * d / (dx * dx + dy * dy + dz * dz + d); f = 0.675 * f + 0.325 * Math.abs(f);
      X[a] += dx * f; X[a + 1] += dy * f; X[a + 2] += dz * f;
    }
  }
  function kumasAdim(Q, dt, m, gy) {
    var W = Q.W, X = Q.X, V = Q.V, P = Q.P, Tn = Q.T, To = Q.To, N = Q.N, DM = W.DM, KR = W.KR, C = W.C, sb = W.serb, ns = sb.length, sa = W.sabit, h = dt / m, s, i, j, q, it;
    var sur = Math.exp(-3.2 * h) * h, gh = KUMAS_G * h * h, ih = 1 / h;
    for (s = 1; s <= m; s++) {
      var u = s / m, uo = 1 - u;
      for (j = 0; j < sa.length; j++) { q = sa[j]; X[q] = To[q] * uo + Tn[q] * u; X[q + 1] = To[q + 1] * uo + Tn[q + 1] * u; X[q + 2] = To[q + 2] * uo + Tn[q + 2] * u; }
      for (j = 0; j < ns; j++) {
        i = sb[j]; q = i * 3;
        var x = X[q], y = X[q + 1], z = X[q + 2], f = KR[i] * h;
        P[q] = x; P[q + 1] = y; P[q + 2] = z;
        x += V[q] * sur; y += V[q + 1] * sur - gh; z += V[q + 2] * sur;
        if (f > 0.9) f = 0.9;
        X[q] = x + f * (To[q] * uo + Tn[q] * u - x); X[q + 1] = y + f * (To[q + 1] * uo + Tn[q + 1] * u - y); X[q + 2] = z + f * (To[q + 2] * uo + Tn[q + 2] * u - z);
      }
      for (it = 0; it < 3; it++) {
        kumasKenar(X, W.ka, W.KU, W.k1, W.K1);
        if (it === 2) {
          for (j = 0; j < ns; j++) {
            i = sb[j]; q = i * 3;
            var tx = To[q] * uo + Tn[q] * u, ty = To[q + 1] * uo + Tn[q + 1] * u, tz = To[q + 2] * uo + Tn[q + 2] * u, ex = X[q] - tx, ey = X[q + 1] - ty, ez = X[q + 2] - tz;
            var l = ex * ex + ey * ey + ez * ez, dm = DM[i];
            if (l > dm * dm) { l = dm / Math.sqrt(l); ex *= l; ey *= l; ez *= l; }
            var dn = ex * N[q] + ey * N[q + 1] + ez * N[q + 2] + C[i];
            if (dn < 0) { ex -= dn * N[q]; ey -= dn * N[q + 1]; ez -= dn * N[q + 2]; }
            X[q] = tx + ex; X[q + 1] = ty + ey; X[q + 2] = tz + ez;
          }
        }
        kumasKapsul(Q, X, uo, u);
      }
      for (j = 0; j < ns; j++) {
        q = sb[j] * 3;
        if (X[q + 1] < gy) { X[q + 1] = gy; X[q] += 0.5 * (P[q] - X[q]); X[q + 2] += 0.5 * (P[q + 2] - X[q + 2]); }
        V[q] = (X[q] - P[q]) * ih; V[q + 1] = (X[q + 1] - P[q + 1]) * ih; V[q + 2] = (X[q + 2] - P[q + 2]) * ih;
      }
    }
  }

  function coz(s, Tur) {
    var ik = s.indexOf(':'), tip = ik > 0 ? s.charAt(0) : '', k = ik > 0 ? +s.slice(1, ik) : 1;
    var b = atob(ik > 0 ? s.slice(ik + 1) : s), n = b.length, u = new Uint8Array(n), i, j = 0, c;
    for (i = 0; i < n; i++) u[i] = b.charCodeAt(i);
    if (!tip) return new Tur(u.buffer);
    var m = tip === 'p' ? n : n >> 1, o = new Tur(m), t = m / k, h = 0;
    for (c = 0; c < k; c++) {
      var son = 0;
      for (i = 0; i < t; i++, j++) {
        if (tip === 'p') { o[i * k + c] = u[j]; continue; }
        var z = u[j] | (u[j + m] << 8);
        if (tip === 'i') { o[j] = h - z; if (!z) h++; continue; }
        son += z & 1 ? -((z + 1) >> 1) : z >> 1;
        o[i * k + c] = son;
      }
    }
    return o;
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
  function belKapak(ix, E, n, v) {
    var say = {}, son = {}, f, j, a, b, bas = -1, L = [], o = [];
    function kok(i) { return i < n ? i : E[i - n]; }
    for (f = 0; f < ix.length; f += 3) for (j = 0; j < 3; j++) { a = kok(ix[f + j]); b = kok(ix[f + (j + 1) % 3]); say[a + '_' + b] = 1; }
    Object.keys(say).forEach(function (k) {
      var p = k.split('_');
      if (say[p[1] + '_' + p[0]] || v[p[0] * 3 + 1] < 9000 || v[p[1] * 3 + 1] < 9000) return;
      son[p[1]] = +p[0]; bas = +p[1];
    });
    if (bas < 0) return o;
    for (a = bas; L.length < 400; ) { L.push(a); a = son[a]; if (a === undefined || a === bas) break; }
    for (a = 0, b = L.length - 1; b - a > 1; ) {
      o.push(L[a], L[a + 1], L[b]); a++;
      if (b - a > 1) { o.push(L[a], L[b - 1], L[b]); b--; }
    }
    return o;
  }
  function ustGeo(st) {
    var ak = 'ust' + st;
    if (ORTAK[ak]) return ORTAK[ak];
    var d = INSAN.GIYSI[st], v = coz(d.v, Int16Array), a = coz(d.a, Uint8Array), sj = coz(d.j, Uint8Array), tt = coz(d.t, Uint16Array), bb = coz(d.b, Uint8Array), cc = coz(d.c, Uint8Array), ix = coz(d.i, Uint16Array);
    var n = v.length / 3, ek = [], es = {}, i, f, q;
    for (f = 0; f < ix.length; f += 3) {
      var u0 = tt[ix[f] * 2], u1 = tt[ix[f + 1] * 2], u2 = tt[ix[f + 2] * 2];
      if (u0 < 16384 === u1 < 16384 && u1 < 16384 === u2 < 16384) continue;
      var on = v[ix[f] * 3 + 2] + v[ix[f + 1] * 3 + 2] + v[ix[f + 2] * 3 + 2] > 0;
      for (q = 0; q < 3; q++) {
        var o = ix[f + q], yo = 0.5 * (0.5 + v[o * 3] / 9000), ya = 0.5 + 0.5 * (0.5 - v[o * 3] / 9000), uo = tt[o * 2] / 32767;
        if (Math.abs(uo - (on ? yo : ya)) < 0.001) continue;
        var k2 = o + (on ? 'o' : 'a');
        if (es[k2] === undefined) { es[k2] = n + ek.length; ek.push([o, on ? yo : ya]); }
        ix[f + q] = es[k2];
      }
    }
    var m = n + ek.length, v2 = new Int16Array(m * 3), w = new Float32Array(m * 4), j2 = new Uint16Array(m * 4), uv = new Float32Array(m * 2), bt = new Float32Array(m), c = new Float32Array(m * 3), E = new Uint16Array(ek.length), cl = new Float32Array(n);
    for (i = 0; i < m; i++) {
      var s = i < n ? i : ek[i - n][0];
      for (q = 0; q < 3; q++) { v2[i * 3 + q] = v[s * 3 + q]; c[i * 3 + q] = 1; }
      for (q = 0; q < 4; q++) { w[i * 4 + q] = a[s * 4 + q] / 255; j2[i * 4 + q] = sj[s * 4 + q]; }
      uv[i * 2] = i < n ? tt[i * 2] / 32767 : ek[i - n][1]; uv[i * 2 + 1] = tt[s * 2 + 1] / 32767;
      bt[i] = bb[s] / 4000;
      if (i < n) cl[i] = cc[i] / 4000; else E[i - n] = s;
    }
    var kapak = d.alt ? belKapak(ix, E, n, v) : [];
    if (kapak.length) { var ix2 = new Uint16Array(ix.length + kapak.length); ix2.set(ix); ix2.set(kapak, ix.length); ix = ix2; }
    var g = geoYap(v2, ix, uv);
    if (d.alt && G.az) {
      var gp = g.attributes.position.array, gn = g.attributes.normal.array;
      for (i = 0; i < m * 3; i += 3) { var ic = 0.009 * yumusak((gp[i + 1] - 0.865) / 0.035); if (ic > 0) for (q = 0; q < 3; q++) gp[i + q] -= gn[i + q] * ic; }
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    var by = new Float32Array(m * 2), nz = g.attributes.normal.array;
    for (i = 0; i < m; i++) { by[i * 2] = bt[i]; by[i * 2 + 1] = yumusak((Math.abs(nz[(i < n ? i : E[i - n]) * 3 + 2]) - 0.2) / 0.4); }
    g.setAttribute('bant', new T.BufferAttribute(by, 2));
    g.setAttribute('skinIndex', new T.BufferAttribute(j2, 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(w, 4));
    g.userData = { nb: n, es: E, cl: cl, kapak: kapak.length };
    ORTAK[ak] = g;
    return g;
  }
  function gizliIndeks(st, alt, ayk) {
    var ak = 'gizli' + st + '_' + alt + (ayk ? 'A' : '');
    if (ORTAK[ak]) return ORTAK[ak];
    var ix = govdeGeo().index.array, b = st ? coz(INSAN.GIYSI[st].g, Uint8Array) : null, b2 = alt ? coz(INSAN.GIYSI[alt].g, Uint8Array) : null, ag = ayk ? ayakkabiVeri().gizli : null, o = [], f;
    for (f = 0; f < ix.length / 3; f++) {
      if (b && (b[f >> 3] & (1 << (f & 7)))) continue;
      if (b2 && (b2[f >> 3] & (1 << (f & 7)))) continue;
      if (ag && ag[f]) continue;
      o.push(ix[f * 3], ix[f * 3 + 1], ix[f * 3 + 2]);
    }
    ORTAK[ak] = new T.BufferAttribute(new Uint16Array(o), 1);
    return ORTAK[ak];
  }
  function altIndeks(alt, ust, g) {
    var ak = 'altIx' + alt + '_' + ust;
    if (ORTAK[ak]) return ORTAK[ak];
    var tam = ustGeo(alt).index;
    if (!ust || G.az) { ORTAK[ak] = tam; return tam; }
    var sp = ustGeo(ust).attributes.position.array, etek = 9, i, f;
    for (i = 1; i < sp.length; i += 3) if (sp[i] < etek) etek = sp[i];
    etek += 0.05;
    var p = ustGeo(alt).attributes.position.array, ix = tam.array, o = [];
    for (f = 0; f < ix.length; f += 3) {
      if (p[ix[f] * 3 + 1] > etek && p[ix[f + 1] * 3 + 1] > etek && p[ix[f + 2] * 3 + 1] > etek) continue;
      o.push(ix[f], ix[f + 1], ix[f + 2]);
    }
    ORTAK[ak] = new T.BufferAttribute(new Uint16Array(o), 1);
    return ORTAK[ak];
  }
  var AYAK_UST = 0.095;
  function zarf2(P) {
    P.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = [], i;
    for (i = 0; i < P.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], P[i]) <= 0) lo.pop(); lo.push(P[i]); }
    for (i = P.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], P[i]) <= 0) up.pop(); up.push(P[i]); }
    lo.pop(); up.pop();
    return lo.concat(up);
  }
  function isinZarf(H, cx, cy, dx, dy) {
    var en = 0;
    for (var e = 0; e < H.length; e++) {
      var a = H[e], b = H[(e + 1) % H.length], ex = b[0] - a[0], ey = b[1] - a[1], ax = a[0] - cx, ay = a[1] - cy;
      var de = ex * dy - dx * ey;
      if (Math.abs(de) < 1e-12) continue;
      var t = (ex * ay - ax * ey) / de, u = (dx * ay - dy * ax) / de;
      if (t > en && u >= -1e-6 && u <= 1 + 1e-6) en = t;
    }
    return en;
  }
  function ayakkabiVeri() {
    if (ORTAK.ayakkabi) return ORTAK.ayakkabi;
    var g = govdeGeo(), p = g.attributes.position.array, ix = g.index.array, n = p.length / 3, nf = ix.length / 3, i, f, k, j;
    var ic = new Uint8Array(n), gizli = new Uint8Array(nf);
    for (i = 0; i < n; i++) ic[i] = p[i * 3 + 1] < AYAK_UST ? 1 : 0;
    for (f = 0; f < nf; f++) if (ic[ix[f * 3]] && ic[ix[f * 3 + 1]] && ic[ix[f * 3 + 2]]) gizli[f] = 1;
    var NA = 96, DZ = 0.005, PAY = 0.006, pos = [], q = [], ust = [], alt = [], kaynakV = [];
    [1, -1].forEach(function (yon) {
      var V = [], z0 = 1e9, z1 = -1e9;
      for (i = 0; i < n; i++) if (ic[i] && p[i * 3] * yon > 0) { V.push(i); z0 = Math.min(z0, p[i * 3 + 2]); z1 = Math.max(z1, p[i * 3 + 2]); }
      var dil = [];
      for (var za = z0 + DZ * 0.5; za < z1; za += DZ) {
        var P = [];
        V.forEach(function (v) { var z = p[v * 3 + 2]; if (z > za - DZ && z < za + DZ) P.push([p[v * 3], p[v * 3 + 1]]); });
        if (P.length < 6) continue;
        var H = zarf2(P);
        if (H.length < 3) continue;
        var x0 = 1e9, x1 = -1e9, y1 = -1e9;
        H.forEach(function (h) { x0 = Math.min(x0, h[0]); x1 = Math.max(x1, h[0]); y1 = Math.max(y1, h[1]); });
        dil.push({ z: za, x0: x0, x1: x1, y1: y1 });
      }
      for (var it = 0; it < 14; it++) {
        dil = dil.map(function (d, k) {
          var a = dil[Math.max(0, k - 1)], b = dil[Math.min(dil.length - 1, k + 1)];
          return { z: d.z, x0: (a.x0 + 2 * d.x0 + b.x0) / 4, x1: (a.x1 + 2 * d.x1 + b.x1) / 4, y1: Math.max(d.y1, (a.y1 + 2 * d.y1 + b.y1) / 4) };
        });
      }
      dil = dil.map(function (d) {
        var cx = (d.x0 + d.x1) / 2, hw = (d.x1 - d.x0) / 2 + PAY, hh = (d.y1 + PAY) / 2;
        return { z: d.z, cx: cx, cy: hh, hw: hw, hh: hh };
      });
      var son = dil.length - 1, uc = [[0.006, 0.72], [0.0095, 0.4]];
      var halka = [];
      uc.slice().reverse().forEach(function (u) { halka.push(Object.assign({}, dil[0], { z: dil[0].z - u[0], s: u[1] })); });
      dil.forEach(function (d) { halka.push(Object.assign({}, d, { s: 1 })); });
      uc.forEach(function (u) { halka.push(Object.assign({}, dil[son], { z: dil[son].z + u[0], s: u[1] })); });
      var b0 = pos.length / 3;
      function us(c, e) { return (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), 2 / e); }
      halka.forEach(function (h) {
        for (j = 0; j < NA; j++) {
          var a = j / NA * Math.PI * 2, sn = Math.sin(a), e = sn < 0 ? 5 : 2.6;
          var hw = h.hw * (sn > 0 ? 1 - 0.18 * sn : 1) * h.s, x = h.cx + us(Math.cos(a), e) * hw;
          var y = h.cy + us(sn, e) * h.hh * (h.s < 1 ? 0.5 + 0.5 * h.s : 1);
          pos.push(x, Math.max(0, Math.min(AYAK_UST + 0.004, y)), h.z);
        }
      });
      var nh = halka.length;
      for (k = 0; k < nh - 1; k++) for (j = 0; j < NA; j++) {
        var a1 = b0 + k * NA + j, b1 = b0 + k * NA + (j + 1) % NA, c1 = b0 + (k + 1) * NA + (j + 1) % NA, d1 = b0 + (k + 1) * NA + j;
        var tr = [[a1, b1, c1], [a1, c1, d1]];
        tr.forEach(function (t) {
          var ta = pos[t[0] * 3 + 1] < 0.013 && pos[t[1] * 3 + 1] < 0.013 && pos[t[2] * 3 + 1] < 0.013;
          (ta ? alt : ust).push(t[0], t[1], t[2]);
        });
      }
      [[b0], [b0 + (nh - 1) * NA]].forEach(function (c, ci) {
        var h = halka[ci ? nh - 1 : 0], m = pos.length / 3;
        pos.push(h.cx, Math.max(0, h.cy), h.z + (ci ? 0.0025 : -0.0025));
        for (j = 0; j < NA; j++) {
          var a2 = c[0] + j, b2 = c[0] + (j + 1) % NA, t2 = ci ? [m, a2, b2] : [m, b2, a2];
          ust.push(t2[0], t2[1], t2[2]);
        }
      });
      kaynakV.push(V);
    });
    var m = pos.length / 3, si = new Uint16Array(m * 4), sw = new Float32Array(m * 4), gsi = g.attributes.skinIndex.array, gsw = g.attributes.skinWeight.array;
    var hepsi = kaynakV[0].concat(kaynakV[1]);
    for (i = 0; i < m; i++) {
      var top = {}, ts = 0;
      for (k = 0; k < hepsi.length; k++) {
        var v = hepsi[k], dx = p[v * 3] - pos[i * 3], dy = p[v * 3 + 1] - pos[i * 3 + 1], dz = p[v * 3 + 2] - pos[i * 3 + 2], d = dx * dx + dy * dy + dz * dz;
        if (d > 0.0009) continue;
        var ag = Math.exp(-d / 0.00015);
        for (j = 0; j < 4; j++) { var bi = gsi[v * 4 + j]; top[bi] = (top[bi] || 0) + ag * gsw[v * 4 + j]; }
        ts += ag;
      }
      if (!ts) {
        var en = -1, ed = 1e9;
        for (k = 0; k < hepsi.length; k++) { var v2 = hepsi[k], ex = p[v2 * 3] - pos[i * 3], ey = p[v2 * 3 + 1] - pos[i * 3 + 1], ez = p[v2 * 3 + 2] - pos[i * 3 + 2], e2 = ex * ex + ey * ey + ez * ez; if (e2 < ed) { ed = e2; en = v2; } }
        for (j = 0; j < 4; j++) top[gsi[en * 4 + j]] = (top[gsi[en * 4 + j]] || 0) + gsw[en * 4 + j];
      }
      var sira = Object.keys(top).sort(function (a, b) { return top[b] - top[a]; }).slice(0, 4), tt = 0;
      sira.forEach(function (b) { tt += top[b]; });
      for (j = 0; j < 4; j++) { si[i * 4 + j] = j < sira.length ? +sira[j] : 0; sw[i * 4 + j] = j < sira.length ? top[sira[j]] / tt : 0; }
      q.push(Math.round(pos[i * 3] * 1e4), Math.round(pos[i * 3 + 1] * 1e4), Math.round(pos[i * 3 + 2] * 1e4));
    }
    var geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
    geo.setIndex(new T.BufferAttribute(new Uint16Array(ust.concat(alt)), 1));
    geo.addGroup(0, ust.length, 0); geo.addGroup(ust.length, alt.length, 1);
    normalHesapla(geo, q);
    geo.setAttribute('skinIndex', new T.BufferAttribute(si, 4));
    geo.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
    geo.computeBoundingSphere();
    ORTAK.ayakkabi = { gizli: gizli, geo: geo };
    return ORTAK.ayakkabi;
  }
  function ustCiz(c, st, k) {
    var g = c.getContext('2d'), W = c.width, H = c.height, ana = k.ustRenk || '#b9db2f', r = new T.Color(ana), ik = k.ikinci || '#ffffff', i, j, a;
    function xU(x, arka) { return (arka ? 0.5 + 0.5 * (0.5 - x / 0.9) : 0.5 * (0.5 + x / 0.9)) * W; }
    function yV(y) { return (1 - (y - 0.8) / 0.8) * H; }
    function kutu(x0, x1, y0, y1) {
      for (var a = 0; a < 2; a++) { var u0 = xU(x0, a), u1 = xU(x1, a); g.fillRect(Math.min(u0, u1), yV(y1), Math.abs(u1 - u0) + 0.5, yV(y0) - yV(y1) + 0.5); }
    }
    g.fillStyle = css(r); g.fillRect(0, 0, W, H);
    if (k.desen === 'serit') {
      g.fillStyle = ik;
      for (i = -7; i <= 7; i++) if (i & 1) kutu(i * 0.07 - 0.035, i * 0.07 + 0.035, 0.8, 1.6);
    } else if (k.desen === 'kare') {
      g.fillStyle = ik;
      for (j = -6; j < 12; j++) for (i = -7; i < 7; i++) if ((i + j) & 1) kutu(i * 0.072, (i + 1) * 0.072, 1.31 + j * 0.072, 1.31 + (j + 1) * 0.072);
    } else if (k.desen === 'kaleci') {
      g.save(); g.globalAlpha = 0.16; g.fillStyle = ik;
      for (i = -5; i < 9; i++) for (a = 0; a < 2; a++) {
        var y0 = 0.8 + i * 0.096, y1 = y0 + 0.048, eg = 0.45 * 0.87;
        g.beginPath(); g.moveTo(xU(-0.45, a), yV(y0 + eg)); g.lineTo(xU(0, a), yV(y0)); g.lineTo(xU(0.45, a), yV(y0 + eg)); g.lineTo(xU(0.45, a), yV(y1 + eg)); g.lineTo(xU(0, a), yV(y1)); g.lineTo(xU(-0.45, a), yV(y1 + eg)); g.closePath(); g.fill();
      }
      g.restore();
    }
    g.fillStyle = k.yaka || ana; g.fillRect(W - 12, 0, 12, 12);
    if (st !== 'kaleci' && !k.numara) return;
    var hsl = {}; r.getHSL(hsl);
    var renkN = k.numara || (hsl.l > 0.45 ? '#16181c' : '#f4f4f2'), no = String(k.no || 1);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    [[0, 1, 1.24, 0.22], [0.09, 0, 1.33, 0.07]].forEach(function (p) {
      var h = p[3] / 0.8 * H;
      g.save(); g.translate(xU(p[0], p[1]), yV(p[2])); g.scale(0.444, 1);
      g.font = '800 ' + Math.round(h) + 'px "Baloo 2", "Arial Black", Arial, sans-serif';
      if (k.numaraKenar) { g.lineWidth = h * 0.13; g.strokeStyle = k.numaraKenar; g.strokeText(no, 0, h * 0.07); }
      g.fillStyle = renkN; g.fillText(no, 0, h * 0.07); g.restore();
    });
  }
  function altCiz(c, k) {
    var g = c.getContext('2d'), W = c.width, H = c.height, ana = k.sort || '#5b616b';
    g.fillStyle = ana; g.fillRect(0, 0, W, H);
    g.fillStyle = k.sortBant || ana; g.fillRect(W - 8, 0, 8, 8);
    if (!k.numara) return;
    var h = 0.07 / 0.8 * H, no = String(k.no || 1);
    g.save(); g.translate(0.5 * (0.5 + 0.12 / 0.9) * W, (1 - ((0.7 - 0.8) / 0.8 + 0.5)) * H); g.scale(0.444, 1);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.font = '800 ' + Math.round(h) + 'px "Baloo 2", "Arial Black", Arial, sans-serif';
    if (k.numaraKenar) { g.lineWidth = h * 0.13; g.strokeStyle = k.numaraKenar; g.strokeText(no, 0, h * 0.07); }
    g.fillStyle = k.sortNumara || k.numara; g.fillText(no, 0, h * 0.07); g.restore();
  }
  function sacGeo(st) {
    if (!ORTAK.sac[st]) {
      var d = G.sac[st], v = coz(d.v, Int16Array), n = v.length / 3, t = coz(d.g, Uint8Array), uv = new Float32Array(n * 2);
      for (var i = 0; i < n; i++) { uv[i * 2] = (SR0 + t[i] / 255 * (SR1 - SR0)) / TW; uv[i * 2 + 1] = 1.5 / 16; }
      var kl = new Float32Array(n), kb = d.k ? coz(d.k, Uint8Array) : null, sg = geoYap(v, coz(d.i, Uint16Array), uv);
      for (i = 0; i < n; i++) kl[i] = kb ? kb[i] / 10 : 9;
      sg.setAttribute('kalin', new T.BufferAttribute(kl, 1));
      ORTAK.sac[st] = sg;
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
    P[HUC.tirnak] = C.ten.clone().lerp(renk('#e9b8ac'), 0.28);
    P[HUC.sac] = C.sac; P[HUC.gozBeyaz] = renk('#e2ddd4'); P[HUC.gozIris] = renk(k.goz); P[HUC.kirpik] = C.sac.clone().lerp(renk('#140c08'), 0.6);
    if (k.corap) { P[9] = renk(k.corap); P[10] = renk(k.corapBant || k.corap); }
    if (k.ayakkabi) { P[13] = renk(k.ayakkabi); P[14] = renk(k.taban || '#e8e8e8'); P[15] = renk(k.vurgu || k.taban || '#e8e8e8'); }
    if (k.eldiven) { P[11] = renk(k.eldiven); P[12] = renk(k.eldivenBant || k.eldiven); }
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

  INSAN.VARSAYILAN = { ten: '#d9a57f', sac: '#3a2618', sacStil: 'kisa', sort: '#5b616b', sortBant: '#3f444c', goz: '#4a2e1c', tohum: 1, ust: 'kaleci', alt: 'sort', ustRenk: '#b9db2f', no: 1 };

  INSAN.Model = function (ayar) {
    var M = this;
    ayar = ayar || {};
    M.elle = !!ayar.elle;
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
    var bp = new T.Vector3(), bq = new T.Vector3();
    I.kemik.elSol.getWorldPosition(bp); I.kemik.onBurguSol.getWorldPosition(bq);
    var BU = M.bolgeU = { bolgeA: { value: new T.Vector4(0, 0.45, 0, 0) }, bilekP: { value: bp.clone() }, bilekY: { value: bp.clone().sub(bq).normalize() } };
    mat.onBeforeCompile = function (sh) { mushYama(sh); bolgeYama(sh, BU); };
    sacDoku(1);
    M.sacT = { value: sacDoku(0) };
    M.sacMat = new T.MeshStandardMaterial({ map: doku, roughness: 0.72, metalness: 0 });
    M.sacMat.onBeforeCompile = function (sh) { sacYama(sh, M.sacT); };
    var govde = M.govde = new T.SkinnedMesh(mushKopya(govdeGeo()), mat);
    var dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    dm.onBeforeCompile = mushDerinlik;
    govde.customDepthMaterial = dm;
    govde.castShadow = true; govde.receiveShadow = true; govde.frustumCulled = false;
    I.kok.add(govde);
    I.kok.updateMatrixWorld(true);
    govde.bind(new T.Skeleton(I.liste), govde.matrixWorld);
    mushKur(M, govde, govdeGeo(), 'govde');
    M.zaman = 0; M.kareNo = -1;
    govde.onBeforeRender = function (r) {
      if (M.elle || M.kareNo === r.info.render.frame) return;
      M.kareNo = r.info.render.frame;
      var t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, dt = M.zaman ? Math.min(0.05, t - M.zaman) : 0;
      M.zaman = t;
      M.kumasIlerlet(dt);
    };
    M.tamIx = govde.geometry.index;
    M.ust = {}; M.alt = {};
    if (INSAN.GIYSI) {
      var kumasMat = function (en, boy, yama) {
        var ut = document.createElement('canvas');
        ut.width = en; ut.height = boy;
        var ud = new T.CanvasTexture(ut);
        if (T.sRGBEncoding !== undefined) ud.encoding = T.sRGBEncoding;
        ud.anisotropy = ayar.anizotropi || 1;
        var m = new T.MeshStandardMaterial({ map: ud, vertexColors: true, roughness: 0.9, metalness: 0, side: T.DoubleSide });
        m.onBeforeCompile = yama;
        return [ut, ud, m];
      };
      var km = kumasMat(512, 512, formaYama), ka = kumasMat(256, 256, sortYama);
      M.ustTuval = km[0]; M.ustDoku = km[1]; M.ustMat = km[2];
      M.altTuval = ka[0]; M.altDoku = ka[1]; M.altMat = ka[2];
      Object.keys(INSAN.GIYSI).forEach(function (st) {
        var alt = !!INSAN.GIYSI[st].alt;
        var ts = new T.SkinnedMesh(mushKopya(ustGeo(st)), alt ? M.altMat : M.ustMat);
        var tdm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
        tdm.onBeforeCompile = mushDerinlik;
        ts.customDepthMaterial = tdm;
        ts.castShadow = true; ts.receiveShadow = true; ts.frustumCulled = false; ts.visible = false;
        I.kok.add(ts);
        ts.bind(govde.skeleton, govde.bindMatrix);
        kumasKur(ts, st, I);
        (alt ? M.alt : M.ust)[st] = ts;
      });
    }
    if (!G.az) {
      var AV = ayakkabiVeri();
      M.ayakkabiMat = [new T.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.72, metalness: 0 }), new T.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.7, metalness: 0 })];
      var ay = M.ayakkabi = new T.SkinnedMesh(AV.geo, M.ayakkabiMat);
      ay.castShadow = true; ay.receiveShadow = true; ay.frustumCulled = false; ay.visible = false;
      I.kok.add(ay);
      ay.bind(govde.skeleton, govde.bindMatrix);
    }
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
    var ust = M.ust[kit.ust] ? kit.ust : '';
    Object.keys(M.ust).forEach(function (st) { M.ust[st].visible = st === ust; if (st === ust) M.ust[st].userData.kumas.ilk = true; });
    if (ust) { ustCiz(M.ustTuval, ust, kit); M.ustDoku.needsUpdate = true; }
    var alt = M.alt[kit.alt] ? kit.alt : '';
    Object.keys(M.alt).forEach(function (st) { M.alt[st].visible = st === alt; if (st === alt) M.alt[st].userData.kumas.ilk = true; });
    if (alt) { altCiz(M.altTuval, kit); M.altDoku.needsUpdate = true; M.alt[alt].geometry.setIndex(altIndeks(alt, ust, M.alt[alt].geometry)); }
    var ayk = !!kit.ayakkabi && !G.az;
    if (M.ayakkabi) M.ayakkabi.visible = ayk;
    if (ayk) { M.ayakkabiMat[0].color.set(kit.ayakkabi); M.ayakkabiMat[1].color.set(kit.taban || '#e8e8e8'); }
    M.bolgeU.bolgeA.value.set(kit.corap ? 1 : 0, kit.corapUst || 0.45, kit.eldiven ? 1 : 0, 0);
    M.govde.geometry.setIndex(ust || alt || ayk ? gizliIndeks(ust, alt, ayk) : M.tamIx);
    mushAc(M.govde, !ust);
    M.govde.userData.mush.son.fill(9);
    if (G.sac[kit.sacStil]) { var kvc = kit.sacStil === 'kivircik' ? 1 : 0; M.sacT.value = sacDoku(kvc); M.sacMat.roughness = kvc ? 0.92 : 0.72; M.sacM = new T.Mesh(sacGeo(kit.sacStil), M.sacMat); M.sacM.castShadow = true; M.iskelet.kemik.bas.add(M.sacM); }
  };
  MP.kumasTaze = function () {
    var u = this.ust[this.kit.ust], a = this.alt[this.kit.alt];
    if (u) u.userData.kumas.ilk = true;
    if (a) a.userData.kumas.ilk = true;
  };
  MP.kumasIlerlet = function (dt, kaba) {
    var M = this, G2 = M.govde, sk = G2.skeleton, Z = G2.userData.mush, u = M.ust[M.kit.ust], a = M.alt[M.kit.alt];
    M.kok.updateWorldMatrix(true, true);
    G2.bindMatrixInverse.copy(G2.matrixWorld).invert();
    sk.update();
    var d = kemikMatris(G2);
    if (!u && d) mushGuncelle(G2);
    if (u) kumasGuncelle(u, Z.C, Z.dq, dt, kaba, M.zemin);
    if (a) kumasGuncelle(a, Z.C, Z.dq, dt, kaba, M.zemin);
  };
  MP.kirp = function (v) {
    var i = Math.max(0, Math.min(4, Math.round(v * 4)));
    this.kapak.geometry = this.kapakGeo[i];
    this.kapak.visible = !G.gozR || i > 0;
  };
})(typeof window !== 'undefined' ? window : globalThis);
