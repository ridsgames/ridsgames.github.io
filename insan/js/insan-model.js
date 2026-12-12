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
    ['position', 'normal', 'uv', 'color', 'skinIndex', 'skinWeight'].forEach(function (a) { if (o.attributes[a]) g.setAttribute(a, o.attributes[a]); });
    g.setAttribute('duzelt', new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('duzN', new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('dzM', new T.BufferAttribute(new Float32Array(n), 1));
    return g;
  }
  function mushVeri(g, merkez, anahtar) {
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
      m[j] = 1 - yumusak((en - MUSH_R0) / (MUSH_R1 - MUSH_R0));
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
      grup: grup, aktif: aktif, na: na, bolge: new Int32Array(bolge), kb: new Int32Array(kb), kl: new Int32Array(kl), U: U, rep: rep, m: mA,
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
    for (it = 0; it < MUSH_IT; it++) {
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
  function mushKur(M, govde, kaynak, anahtar) {
    var K = M.iskelet.kemik;
    M.kok.updateMatrixWorld(true);
    var ters = new T.Matrix4().copy(govde.matrixWorld).invert(), merkez = [];
    ['kolSol', 'kolSag'].forEach(function (b) { var v = new T.Vector3(); K[b].getWorldPosition(v); merkez.push(v.applyMatrix4(ters)); });
    var D = mushVeri(kaynak, merkez, anahtar);
    var g = govde.geometry, mm = g.attributes.dzM.array, ag = D.ag;
    for (var i = 0; i < ag.length; i += 2) mm[ag[i]] = D.m[ag[i + 1]];
    g.attributes.dzM.needsUpdate = true;
    var nb = govde.skeleton.bones.length;
    govde.userData.mush = { D: D, nb: nb, son: new Float32Array(govde.skeleton.boneMatrices.length), C: new Float32Array(nb * 16), L: new Float32Array(D.na * 3), F: new Float32Array(D.na * 3), m4: new T.Matrix4(), m5: new T.Matrix4() };
    govde.onBeforeRender = function () { mushGuncelle(govde); };
  }
  function mushGuncelle(govde) {
    var sk = govde.skeleton, bm = sk.boneMatrices, Z = govde.userData.mush, D = Z.D, i, j, k;
    if (Z.son.length !== bm.length) Z.son = new Float32Array(bm.length);
    var ayni = true;
    for (i = 0; i < bm.length; i++) if (bm[i] !== Z.son[i]) { ayni = false; break; }
    if (ayni) return false;
    Z.son.set(bm);
    var C = Z.C, nb = Z.nb;
    for (k = 0; k < nb; k++) {
      Z.m4.fromArray(bm, k * 16);
      Z.m5.copy(govde.bindMatrixInverse).multiply(Z.m4).multiply(govde.bindMatrix);
      Z.m5.toArray(C, k * 16);
    }
    var g = govde.geometry, p = g.attributes.position.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array;
    var L = Z.L, F = Z.F, rep = D.rep;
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
    }
    var S = mushDuzle(D, L);
    mushNormal(D, S);
    F.set(L);
    mushCerceve(D, S, function (q, r, t, nn, bb) {
      var d0 = D.delta[q * 3], d1 = D.delta[q * 3 + 1], d2 = D.delta[q * 3 + 2], mm = D.m[r];
      for (var a = 0; a < 3; a++) {
        var hedef = S[r * 3 + a] + t[a] * d0 + nn[a] * d1 + bb[a] * d2;
        F[r * 3 + a] = L[r * 3 + a] + mm * (hedef - L[r * 3 + a]);
      }
    });
    mushNormal(D, F);
    var dz = g.attributes.duzelt.array, dn = g.attributes.duzN.array, ag = D.ag, N = D.N;
    for (i = 0; i < ag.length; i += 2) {
      var vi = ag[i] * 3, a3 = ag[i + 1] * 3;
      dz[vi] = F[a3] - L[a3]; dz[vi + 1] = F[a3 + 1] - L[a3 + 1]; dz[vi + 2] = F[a3 + 2] - L[a3 + 2];
      dn[vi] = N[a3]; dn[vi + 1] = N[a3 + 1]; dn[vi + 2] = N[a3 + 2];
    }
    g.attributes.duzelt.needsUpdate = true;
    g.attributes.duzN.needsUpdate = true;
    return true;
  }
  function ustYama(sh) {
    mushYama(sh);
    sh.vertexShader = sh.vertexShader
      .replace('attribute vec3 duzelt;', 'attribute vec3 duzelt;\nattribute vec3 sallan;')
      .replace('transformed += duzelt;', 'transformed += duzelt + sallan;');
  }
  function ustDerinlik(sh) {
    mushDerinlik(sh);
    sh.vertexShader = sh.vertexShader
      .replace('attribute vec3 duzelt;', 'attribute vec3 duzelt;\nattribute vec3 sallan;')
      .replace('transformed += duzelt;', 'transformed += duzelt + sallan;');
  }
  var KUMAS_H = 1 / 120;
  function kumasKur(ts) {
    var g = ts.geometry, n = g.attributes.position.count, p = g.attributes.position.array, nr = g.attributes.normal.array;
    var si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, kol = {}, i, j;
    ts.skeleton.bones.forEach(function (b, k) { if (/^(kol|on|el|basparmak|isaret|orta|yuzuk|serce)/.test(b.name)) kol[k] = 1; });
    var S = new Float32Array(n), K = new Float32Array(n), Cd = new Float32Array(n);
    for (i = 0; i < n; i++) {
      var aw = 0;
      for (j = 0; j < 4; j++) if (kol[si[i * 4 + j]]) aw += sw[i * 4 + j];
      var st = yumusak((1.31 - p[i * 3 + 1]) / 0.36);
      var sv = st + (0.32 - st) * yumusak((aw - 0.3) / 0.4);
      S[i] = sv;
      K[i] = 230;
      Cd[i] = 2 * 0.24 * Math.sqrt(230);
    }
    var AW = new Float32Array(n);
    for (i = 0; i < n; i++) for (j = 0; j < 4; j++) if (kol[si[i * 4 + j]]) AW[i] += sw[i * 4 + j];
    var HC = 0.04, izgara = {}, ns = new Float32Array(n * 3), ix = g.index.array, f;
    function hk(a, b, c) { return a + ',' + b + ',' + c; }
    for (i = 0; i < n; i++) {
      var hx = Math.floor(p[i * 3] / HC), hy = Math.floor(p[i * 3 + 1] / HC), hz = Math.floor(p[i * 3 + 2] / HC), kk = hk(hx, hy, hz);
      (izgara[kk] = izgara[kk] || []).push(i);
    }
    for (i = 0; i < n; i++) {
      var cx = Math.floor(p[i * 3] / HC), cy = Math.floor(p[i * 3 + 1] / HC), cz = Math.floor(p[i * 3 + 2] / HC), sx = 0, sy = 0, sz = 0;
      for (var ox = -1; ox <= 1; ox++) for (var oy = -1; oy <= 1; oy++) for (var oz = -1; oz <= 1; oz++) {
        var hl = izgara[hk(cx + ox, cy + oy, cz + oz)];
        if (!hl) continue;
        for (var h = 0; h < hl.length; h++) {
          var o = hl[h];
          if (Math.abs(AW[o] - AW[i]) > 0.4) continue;
          var ex = p[o * 3] - p[i * 3], ey = p[o * 3 + 1] - p[i * 3 + 1], ez = p[o * 3 + 2] - p[i * 3 + 2], r2 = ex * ex + ey * ey + ez * ez;
          if (r2 > HC * HC) continue;
          var w = Math.exp(-r2 / (0.02 * 0.02 * 2));
          sx += w * nr[o * 3]; sy += w * nr[o * 3 + 1]; sz += w * nr[o * 3 + 2];
        }
      }
      var l = Math.sqrt(sx * sx + sy * sy + sz * sz);
      if (l < 1e-6) { sx = nr[i * 3]; sy = nr[i * 3 + 1]; sz = nr[i * 3 + 2]; l = 1; }
      ns[i * 3] = sx / l; ns[i * 3 + 1] = sy / l; ns[i * 3 + 2] = sz / l;
    }
    var kume = [];
    for (i = 0; i < n; i++) kume.push({});
    for (f = 0; f < ix.length; f += 3) for (j = 0; j < 3; j++) { var va = ix[f + j], vb = ix[f + (j + 1) % 3]; kume[va][vb] = 1; kume[vb][va] = 1; }
    var KB = new Int32Array(n + 1), KL = [];
    for (i = 0; i < n; i++) { KB[i] = KL.length; Object.keys(kume[i]).forEach(function (x) { KL.push(+x); }); }
    KB[n] = KL.length;
    g.setAttribute('sallan', new T.BufferAttribute(new Float32Array(n * 3), 3));
    ts.userData.kumas = { n: n, S: S, K: K, Cd: Cd, Tl: new Float32Array(n * 3), Nl: new Float32Array(n * 3), X: new Float32Array(n * 3), Vh: new Float32Array(n * 3),
      ilk: true, kare: -1, zaman: 0, uyku: false, Mw: new T.Matrix4(), Mi: new T.Matrix4(), son: new Float32Array(16), p0: p, n0: ns, KB: KB, KL: new Int32Array(KL), D: new Float32Array(n * 3), D2: new Float32Array(n * 3) };
  }
  function kumasHedef(ts) {
    var Q = ts.userData.kumas, C = ts.userData.mush.C, g = ts.geometry, p = Q.p0, nr = Q.n0, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array;
    var Tl = Q.Tl, Nl = Q.Nl, i, j;
    for (i = 0; i < Q.n; i++) {
      var x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], a = nr[i * 3], b = nr[i * 3 + 1], c = nr[i * 3 + 2], ox = 0, oy = 0, oz = 0, nx = 0, ny = 0, nz = 0;
      for (j = 0; j < 4; j++) {
        var w = sw[i * 4 + j];
        if (w <= 0) continue;
        var e = si[i * 4 + j] * 16;
        ox += w * (C[e] * x + C[e + 4] * y + C[e + 8] * z + C[e + 12]);
        oy += w * (C[e + 1] * x + C[e + 5] * y + C[e + 9] * z + C[e + 13]);
        oz += w * (C[e + 2] * x + C[e + 6] * y + C[e + 10] * z + C[e + 14]);
        nx += w * (C[e] * a + C[e + 4] * b + C[e + 8] * c);
        ny += w * (C[e + 1] * a + C[e + 5] * b + C[e + 9] * c);
        nz += w * (C[e + 2] * a + C[e + 6] * b + C[e + 10] * c);
      }
      var l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      Tl[i * 3] = ox; Tl[i * 3 + 1] = oy; Tl[i * 3 + 2] = oz;
      Nl[i * 3] = nx / l; Nl[i * 3 + 1] = ny / l; Nl[i * 3 + 2] = nz / l;
    }
  }
  function kumasAdim(ts, kemikDegisti, kare) {
    var Q = ts.userData.kumas;
    if (Q.kare === kare) return;
    Q.kare = kare;
    var simdi = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    var dt = Q.zaman ? Math.min(0.05, Math.max(0, simdi - Q.zaman)) : 0;
    Q.zaman = simdi;
    if (kemikDegisti || Q.ilk) kumasHedef(ts);
    var Mw = ts.matrixWorld, me = Mw.elements, dM = 0, i;
    for (i = 0; i < 16; i++) dM = Math.max(dM, Math.abs(me[i] - Q.son[i]));
    var sicra = Math.abs(me[12] - Q.son[12]) + Math.abs(me[13] - Q.son[13]) + Math.abs(me[14] - Q.son[14]);
    Q.son.set(me);
    if (Q.uyku && !kemikDegisti && dM < 1e-7) return;
    var Dd = Q.D, dz = ts.geometry.attributes.duzelt.array, sl = ts.geometry.attributes.sallan.array, Tl = Q.Tl, Nl = Q.Nl, X = Q.X, Vh = Q.Vh, S = Q.S, K = Q.K, Cd = Q.Cd;
    var sifirla = Q.ilk || sicra > 0.6;
    Q.ilk = false;
    var adim = Math.min(6, Math.ceil(dt / KUMAS_H)), h = adim ? dt / adim : 0, enV = 0, enD = 0;
    Q.Mi.copy(Mw).invert();
    var mi = Q.Mi.elements;
    for (i = 0; i < Q.n; i++) {
      var i3 = i * 3, lx = Tl[i3] + dz[i3], ly = Tl[i3 + 1] + dz[i3 + 1], lz = Tl[i3 + 2] + dz[i3 + 2];
      var tx = me[0] * lx + me[4] * ly + me[8] * lz + me[12], ty = me[1] * lx + me[5] * ly + me[9] * lz + me[13], tz = me[2] * lx + me[6] * ly + me[10] * lz + me[14];
      var s = S[i];
      if (sifirla || s < 0.02) { X[i3] = tx; X[i3 + 1] = ty; X[i3 + 2] = tz; Vh[i3] = 0; Vh[i3 + 1] = 0; Vh[i3 + 2] = 0; Dd[i3] = 0; Dd[i3 + 1] = 0; Dd[i3 + 2] = 0; continue; }
      var x = X[i3], y = X[i3 + 1], z = X[i3 + 2], vx = Vh[i3], vy = Vh[i3 + 1], vz = Vh[i3 + 2], k = K[i], c = Cd[i];
      for (var a = 0; a < adim; a++) {
        vx += (k * (tx - x) - c * vx) * h; vy += (k * (ty - y) - c * vy) * h; vz += (k * (tz - z) - c * vz) * h;
        x += vx * h; y += vy * h; z += vz * h;
      }
      var dx = x - tx, dy = y - ty, dzz = z - tz;
      var nlx = Nl[i3], nly = Nl[i3 + 1], nlz = Nl[i3 + 2];
      var nx = me[0] * nlx + me[4] * nly + me[8] * nlz, ny = me[1] * nlx + me[5] * nly + me[9] * nlz, nz = me[2] * nlx + me[6] * nly + me[10] * nlz;
      var dn = dx * nx + dy * ny + dzz * nz, ic = -0.009 / s;
      if (dn < ic) { var f = dn - ic; dx -= f * nx; dy -= f * ny; dzz -= f * nz; var vn = vx * nx + vy * ny + vz * nz; if (vn < 0) { vx -= vn * nx; vy -= vn * ny; vz -= vn * nz; } }
      var dl = Math.sqrt(dx * dx + dy * dy + dzz * dzz), lim = 0.07;
      if (dl > lim) { var o = lim / dl; dx *= o; dy *= o; dzz *= o; vx *= 0.6; vy *= 0.6; vz *= 0.6; }
      X[i3] = tx + dx; X[i3 + 1] = ty + dy; X[i3 + 2] = tz + dzz;
      Vh[i3] = vx; Vh[i3 + 1] = vy; Vh[i3 + 2] = vz;
      dx *= s; dy *= s; dzz *= s;
      Dd[i3] = dx; Dd[i3 + 1] = dy; Dd[i3 + 2] = dzz;
      enV = Math.max(enV, Math.abs(vx) + Math.abs(vy) + Math.abs(vz));
      enD = Math.max(enD, dl * s);
    }
    var KB = Q.KB, KL = Q.KL, A1 = Q.D, A2 = Q.D2;
    for (var it = 0; it < 4; it++) {
      for (i = 0; i < Q.n; i++) {
        var b0 = KB[i], b1 = KB[i + 1], ax = 0, ay = 0, az = 0, i3b = i * 3;
        for (var q = b0; q < b1; q++) { var o3 = KL[q] * 3; ax += A1[o3]; ay += A1[o3 + 1]; az += A1[o3 + 2]; }
        var m = b1 > b0 ? 0.5 / (b1 - b0) : 0;
        A2[i3b] = A1[i3b] * (m ? 0.5 : 1) + ax * m; A2[i3b + 1] = A1[i3b + 1] * (m ? 0.5 : 1) + ay * m; A2[i3b + 2] = A1[i3b + 2] * (m ? 0.5 : 1) + az * m;
      }
      var tt = A1; A1 = A2; A2 = tt;
    }
    for (i = 0; i < Q.n; i++) {
      var j3 = i * 3, ex = A1[j3], ey = A1[j3 + 1], ez = A1[j3 + 2];
      sl[j3] = mi[0] * ex + mi[4] * ey + mi[8] * ez;
      sl[j3 + 1] = mi[1] * ex + mi[5] * ey + mi[9] * ez;
      sl[j3 + 2] = mi[2] * ex + mi[6] * ey + mi[10] * ez;
    }
    ts.geometry.attributes.sallan.needsUpdate = true;
    Q.uyku = enV < 2e-4 && enD < 2e-4;
  }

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
  var UST_KENAR = { tisort: 0.86, kaleci: 0.42 };
  function ustGeo(st) {
    var ak = 'ust' + st;
    if (ORTAK[ak]) return ORTAK[ak];
    var d = INSAN.GIYSI[st], v = coz(d.v, Int16Array), a = coz(d.a, Uint8Array), kn = coz(d.k, Uint8Array), tt = coz(d.t, Uint16Array);
    var n = v.length / 3, w = new Float32Array(n * 4), c = new Float32Array(n * 3), uv = new Float32Array(n * 2), i, kf = UST_KENAR[st] || 0.86;
    for (i = 0; i < n * 4; i++) w[i] = a[i] / 255;
    for (i = 0; i < n * 2; i++) uv[i] = tt[i] / 32767;
    for (i = 0; i < n; i++) { var t = kn[i] ? kf : 1; c[i * 3] = t; c[i * 3 + 1] = t; c[i * 3 + 2] = t; }
    var g = geoYap(v, coz(d.i, Uint16Array), uv);
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(coz(d.j, Uint8Array)), 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(w, 4));
    ORTAK[ak] = g;
    return g;
  }
  function gizliIndeks(st) {
    var ak = 'gizli' + st;
    if (ORTAK[ak]) return ORTAK[ak];
    var ix = govdeGeo().index.array, b = coz(INSAN.GIYSI[st].g, Uint8Array), o = [], f;
    for (f = 0; f < ix.length / 3; f++) if (!(b[f >> 3] & (1 << (f & 7)))) o.push(ix[f * 3], ix[f * 3 + 1], ix[f * 3 + 2]);
    ORTAK[ak] = new T.BufferAttribute(new Uint16Array(o), 1);
    return ORTAK[ak];
  }
  function ustCiz(c, st, renkH, no) {
    var g = c.getContext('2d'), W = c.width, H = c.height, r = new T.Color(renkH);
    g.fillStyle = css(r); g.fillRect(0, 0, W, H);
    if (st !== 'kaleci') return;
    var hsl = {}; r.getHSL(hsl);
    g.fillStyle = hsl.l > 0.45 ? '#16181c' : '#f4f4f2'; g.textAlign = 'center'; g.textBaseline = 'middle';
    [[0.75, 0.55, 0.3], [0.33, 0.64, 0.1]].forEach(function (p) {
      g.save(); g.translate(W * p[0], H * (1 - p[1])); g.scale(0.444, 1);
      g.font = 'bold ' + Math.round(H * p[2]) + 'px Arial, sans-serif';
      g.fillText(String(no), 0, 0); g.restore();
    });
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

  INSAN.VARSAYILAN = { ten: '#d9a57f', sac: '#3a2618', sacStil: 'kisa', sort: '#5b616b', sortBant: '#3f444c', goz: '#4a2e1c', tohum: 1, ust: 'kaleci', ustRenk: '#b9db2f', no: 1 };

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
    mat.onBeforeCompile = mushYama;
    var govde = M.govde = new T.SkinnedMesh(mushKopya(govdeGeo()), mat);
    var dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    dm.onBeforeCompile = mushDerinlik;
    govde.customDepthMaterial = dm;
    govde.castShadow = true; govde.receiveShadow = true; govde.frustumCulled = false;
    I.kok.add(govde);
    I.kok.updateMatrixWorld(true);
    govde.bind(new T.Skeleton(I.liste), govde.matrixWorld);
    mushKur(M, govde, govdeGeo(), 'govde');
    M.tamIx = govde.geometry.index;
    M.ust = {};
    if (INSAN.GIYSI) {
      var ut = M.ustTuval = document.createElement('canvas');
      ut.width = 512; ut.height = 512;
      var ud = M.ustDoku = new T.CanvasTexture(ut);
      if (T.sRGBEncoding !== undefined) ud.encoding = T.sRGBEncoding;
      ud.anisotropy = ayar.anizotropi || 1;
      var tm = M.ustMat = new T.MeshStandardMaterial({ map: ud, vertexColors: true, roughness: 0.9, metalness: 0, side: T.DoubleSide });
      tm.onBeforeCompile = ustYama;
      Object.keys(INSAN.GIYSI).forEach(function (st) {
        var ts = new T.SkinnedMesh(mushKopya(ustGeo(st)), tm);
        var tdm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
        tdm.onBeforeCompile = ustDerinlik;
        ts.customDepthMaterial = tdm;
        ts.castShadow = true; ts.receiveShadow = true; ts.frustumCulled = false; ts.visible = false;
        I.kok.add(ts);
        ts.bind(govde.skeleton, govde.bindMatrix);
        mushKur(M, ts, ustGeo(st), st);
        kumasKur(ts);
        ts.onBeforeRender = function (r) { var d = mushGuncelle(ts); kumasAdim(ts, d, r.info.render.frame); };
        M.ust[st] = ts;
      });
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
    if (ust) { ustCiz(M.ustTuval, ust, kit.ustRenk || '#b9db2f', kit.no || 1); M.ustDoku.needsUpdate = true; }
    M.govde.geometry.setIndex(ust ? gizliIndeks(ust) : M.tamIx);
    if (G.sac[kit.sacStil]) { M.sacM = new T.Mesh(sacGeo(kit.sacStil), M.mat); M.sacM.castShadow = true; M.iskelet.kemik.bas.add(M.sacM); }
  };
  MP.kirp = function (v) {
    var i = Math.max(0, Math.min(4, Math.round(v * 4)));
    this.kapak.geometry = this.kapakGeo[i];
    this.kapak.visible = !G.gozR || i > 0;
  };
})(typeof window !== 'undefined' ? window : globalThis);
