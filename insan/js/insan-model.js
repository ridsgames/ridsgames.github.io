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
    var D = mushVeri(kaynak, merkez, anahtar);
    var g = govde.geometry, mm = g.attributes.dzM.array, ag = D.ag;
    for (var i = 0; i < ag.length; i += 2) mm[ag[i]] = D.m[ag[i + 1]];
    g.attributes.dzM.needsUpdate = true;
    var nb = govde.skeleton.bones.length;
    govde.userData.mush = { D: D, nb: nb, son: new Float32Array(govde.skeleton.boneMatrices.length), C: new Float32Array(nb * 16), L: new Float32Array(D.na * 3), Ld: new Float32Array(D.na * 3), dq: new Float32Array(nb * 8), dqs: true, F: new Float32Array(D.na * 3), m4: new T.Matrix4(), m5: new T.Matrix4() };
    govde.onBeforeRender = function (r) { if (!atla(M, r)) mushGuncelle(govde); };
  }
  function atla(M, r) {
    var n = M.kareAtla;
    return n > 1 && r && r.info && (r.info.render.frame + (M.kareFaz || 0)) % n !== 0;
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
    var L = Z.L, F = Z.F, Ld = Z.Ld, rep = D.rep, Q = Z.dq;
    if (Z.dqs) for (k = 0; k < nb; k++) dqBone(C, k, Q);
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
      if (Z.dqs && D.m[k] > 0) dqNokta(Q, si, sw, v, x, y, z, L, Ld, k * 3, D.m[k]);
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
  function ucgenYakin(px, py, pz, P, a, b, c, out) {
    var ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2];
    var abx = P[b * 3] - ax, aby = P[b * 3 + 1] - ay, abz = P[b * 3 + 2] - az;
    var acx = P[c * 3] - ax, acy = P[c * 3 + 1] - ay, acz = P[c * 3 + 2] - az;
    var apx = px - ax, apy = py - ay, apz = pz - az;
    var d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz, u, v, w;
    if (d1 <= 0 && d2 <= 0) { u = 1; v = 0; w = 0; }
    else {
      var bpx = px - P[b * 3], bpy = py - P[b * 3 + 1], bpz = pz - P[b * 3 + 2];
      var d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
      var cpx = px - P[c * 3], cpy = py - P[c * 3 + 1], cpz = pz - P[c * 3 + 2];
      var d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
      var vc = d1 * d4 - d3 * d2, vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
      if (d3 >= 0 && d4 <= d3) { u = 0; v = 1; w = 0; }
      else if (d6 >= 0 && d5 <= d6) { u = 0; v = 0; w = 1; }
      else if (vc <= 0 && d1 >= 0 && d3 <= 0) { v = d1 / (d1 - d3); u = 1 - v; w = 0; }
      else if (vb <= 0 && d2 >= 0 && d6 <= 0) { w = d2 / (d2 - d6); u = 1 - w; v = 0; }
      else if (va <= 0 && (d4 - d3) >= 0 && (d5 - d6) >= 0) { w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); v = 1 - w; u = 0; }
      else { var dn = 1 / (va + vb + vc); v = vb * dn; w = vc * dn; u = 1 - v - w; }
    }
    var qx = ax + abx * v + acx * w - px, qy = ay + aby * v + acy * w - py, qz = az + abz * v + acz * w - pz;
    out[0] = u; out[1] = v; out[2] = w;
    return qx * qx + qy * qy + qz * qz;
  }
  function sarVeri(st, kemikler) {
    var ak = 'sar' + st;
    if (ORTAK[ak]) return ORTAK[ak];
    var bg = govdeGeo(), BP = bg.attributes.position.array, BN = bg.attributes.normal.array, bix = bg.index.array, bsi = bg.attributes.skinIndex.array, bsw = bg.attributes.skinWeight.array;
    var sg = ustGeo(st), SP = sg.attributes.position.array, SN = sg.attributes.normal.array, ssi = sg.attributes.skinIndex.array, ssw = sg.attributes.skinWeight.array;
    var kol = {}, i, j, nb = BP.length / 3, ns = SP.length / 3, nt = bix.length / 3;
    kemikler.forEach(function (b, k) { if (/^(kol|on|el|basparmak|isaret|orta|yuzuk|serce)/.test(b.name)) kol[k] = 1; });
    function aw(si, sw, v) { var s = 0; for (var q = 0; q < 4; q++) if (kol[si[v * 4 + q]]) s += sw[v * 4 + q]; return s; }
    var BA = new Float32Array(nb);
    for (i = 0; i < nb; i++) BA[i] = aw(bsi, bsw, i);
    var HC = 0.03, iz = {};
    for (j = 0; j < nt; j++) {
      var a = bix[j * 3], b = bix[j * 3 + 1], c = bix[j * 3 + 2];
      var hx = Math.floor((BP[a * 3] + BP[b * 3] + BP[c * 3]) / 3 / HC), hy = Math.floor((BP[a * 3 + 1] + BP[b * 3 + 1] + BP[c * 3 + 1]) / 3 / HC), hz = Math.floor((BP[a * 3 + 2] + BP[b * 3 + 2] + BP[c * 3 + 2]) / 3 / HC);
      var k = hx + ',' + hy + ',' + hz;
      (iz[k] = iz[k] || []).push(j);
    }
    var TR = new Int32Array(ns * 3), BR = new Float32Array(ns * 3), H = new Float32Array(ns), RS = new Float32Array(ns * 3), NS = new Float32Array(ns * 3), br = [0, 0, 0], en = [0, 0, 0];
    for (i = 0; i < ns; i++) {
      var px = SP[i * 3], py = SP[i * 3 + 1], pz = SP[i * 3 + 2], sa = aw(ssi, ssw, i), cx = Math.floor(px / HC), cy = Math.floor(py / HC), cz = Math.floor(pz / HC);
      var eniyi = -1, ed = 1e9, eniyi2 = -1, ed2 = 1e9;
      for (var r = 1; r <= 3 && eniyi < 0; r++) {
        for (var ox = -r; ox <= r; ox++) for (var oy = -r; oy <= r; oy++) for (var oz = -r; oz <= r; oz++) {
          var l = iz[(cx + ox) + ',' + (cy + oy) + ',' + (cz + oz)];
          if (!l) continue;
          for (var q = 0; q < l.length; q++) {
            var t = l[q], ta = bix[t * 3], tb = bix[t * 3 + 1], tc = bix[t * 3 + 2];
            var d = ucgenYakin(px, py, pz, BP, ta, tb, tc, br);
            var uyum = Math.abs((BA[ta] + BA[tb] + BA[tc]) / 3 - sa) < 0.45 && (Math.abs(px) < 0.03 || (BP[ta * 3] + BP[tb * 3] + BP[tc * 3]) * px > 0);
            if (uyum && d < ed) { ed = d; eniyi = t; en[0] = br[0]; en[1] = br[1]; en[2] = br[2]; }
            if (d < ed2) { ed2 = d; eniyi2 = t; }
          }
        }
      }
      if (eniyi < 0) { eniyi = eniyi2 < 0 ? 0 : eniyi2; ucgenYakin(px, py, pz, BP, bix[eniyi * 3], bix[eniyi * 3 + 1], bix[eniyi * 3 + 2], en); }
      var bx = 0, by = 0, bz = 0, nx = 0, ny = 0, nz = 0;
      for (j = 0; j < 3; j++) {
        var v = bix[eniyi * 3 + j];
        TR[i * 3 + j] = v; BR[i * 3 + j] = en[j];
        bx += en[j] * BP[v * 3]; by += en[j] * BP[v * 3 + 1]; bz += en[j] * BP[v * 3 + 2];
        nx += en[j] * BN[v * 3]; ny += en[j] * BN[v * 3 + 1]; nz += en[j] * BN[v * 3 + 2];
      }
      var nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      var h = (px - bx) * nx + (py - by) * ny + (pz - bz) * nz;
      H[i] = h;
      RS[i * 3] = px - bx - h * nx; RS[i * 3 + 1] = py - by - h * ny; RS[i * 3 + 2] = pz - bz - h * nz;
      NS[i * 3] = SN[i * 3] - nx; NS[i * 3 + 1] = SN[i * 3 + 1] - ny; NS[i * 3 + 2] = SN[i * 3 + 2] - nz;
    }
    var gerek = {}, U = [];
    for (i = 0; i < ns * 3; i++) if (gerek[TR[i]] === undefined) { gerek[TR[i]] = U.length; U.push(TR[i]); }
    var TU = new Int32Array(ns * 3);
    for (i = 0; i < ns * 3; i++) TU[i] = gerek[TR[i]];
    ORTAK[ak] = { TU: TU, BR: BR, H: H, RS: RS, NS: NS, U: new Int32Array(U) };
    return ORTAK[ak];
  }
  var SAR_IT = 16;
  function sarGuncelle(ts, govde, st, sarIt) {
    var bdegisti = mushGuncelle(govde);
    var Z = ts.userData.mush, GZ = govde.userData.mush;
    if (!Z.sar) {
      Z.sar = sarVeri(st, ts.skeleton.bones);
      Z.BPd = new Float32Array(Z.sar.U.length * 3); Z.BNd = new Float32Array(Z.sar.U.length * 3);
      Z.dzA = new Float32Array(ts.geometry.attributes.position.count * 3); Z.dzB = new Float32Array(Z.dzA.length);
      var mm = ts.geometry.attributes.dzM;
      mm.array.fill(1); mm.needsUpdate = true;
      bdegisti = true;
    }
    var sk = ts.skeleton, bm = sk.boneMatrices, i, j, k;
    if (Z.son.length !== bm.length) Z.son = new Float32Array(bm.length);
    var ayni = !begisti(bm, Z.son);
    if (ayni && !bdegisti) return false;
    Z.son.set(bm);
    Z.C.set(GZ.C);
    var C = Z.C, W = Z.sar, U = W.U, BPd = Z.BPd, BNd = Z.BNd;
    var bg = govde.geometry, bp = bg.attributes.position.array, bn = bg.attributes.normal.array, bsi = bg.attributes.skinIndex.array, bsw = bg.attributes.skinWeight.array;
    var bdz = bg.attributes.duzelt.array, bdn = bg.attributes.duzN.array, bdm = bg.attributes.dzM.array;
    for (k = 0; k < U.length; k++) {
      var v = U[k], x = bp[v * 3], y = bp[v * 3 + 1], z = bp[v * 3 + 2], a = bn[v * 3], b = bn[v * 3 + 1], c = bn[v * 3 + 2];
      var ox = 0, oy = 0, oz = 0, nx = 0, ny = 0, nz = 0;
      for (j = 0; j < 4; j++) {
        var w = bsw[v * 4 + j];
        if (w <= 0) continue;
        var e = bsi[v * 4 + j] * 16;
        ox += w * (C[e] * x + C[e + 4] * y + C[e + 8] * z + C[e + 12]);
        oy += w * (C[e + 1] * x + C[e + 5] * y + C[e + 9] * z + C[e + 13]);
        oz += w * (C[e + 2] * x + C[e + 6] * y + C[e + 10] * z + C[e + 14]);
        nx += w * (C[e] * a + C[e + 4] * b + C[e + 8] * c);
        ny += w * (C[e + 1] * a + C[e + 5] * b + C[e + 9] * c);
        nz += w * (C[e + 2] * a + C[e + 6] * b + C[e + 10] * c);
      }
      var nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, m = bdm[v];
      nx = nx / nl + m * (bdn[v * 3] - nx / nl); ny = ny / nl + m * (bdn[v * 3 + 1] - ny / nl); nz = nz / nl + m * (bdn[v * 3 + 2] - nz / nl);
      nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      BPd[k * 3] = ox + bdz[v * 3]; BPd[k * 3 + 1] = oy + bdz[v * 3 + 1]; BPd[k * 3 + 2] = oz + bdz[v * 3 + 2];
      BNd[k * 3] = nx / nl; BNd[k * 3 + 1] = ny / nl; BNd[k * 3 + 2] = nz / nl;
    }
    var g = ts.geometry, sp = g.attributes.position.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array;
    var dz = g.attributes.duzelt.array, dn = g.attributes.duzN.array, TU = W.TU, BR = W.BR, H = W.H, RS = W.RS, NS = W.NS, n = sp.length / 3;
    var R = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (i = 0; i < n; i++) {
      var sx = sp[i * 3], sy = sp[i * 3 + 1], sz = sp[i * 3 + 2], lx = 0, ly = 0, lz = 0;
      for (j = 0; j < 9; j++) R[j] = 0;
      for (j = 0; j < 4; j++) {
        var w2 = sw[i * 4 + j];
        if (w2 <= 0) continue;
        var e2 = si[i * 4 + j] * 16;
        lx += w2 * (C[e2] * sx + C[e2 + 4] * sy + C[e2 + 8] * sz + C[e2 + 12]);
        ly += w2 * (C[e2 + 1] * sx + C[e2 + 5] * sy + C[e2 + 9] * sz + C[e2 + 13]);
        lz += w2 * (C[e2 + 2] * sx + C[e2 + 6] * sy + C[e2 + 10] * sz + C[e2 + 14]);
        R[0] += w2 * C[e2]; R[1] += w2 * C[e2 + 1]; R[2] += w2 * C[e2 + 2];
        R[3] += w2 * C[e2 + 4]; R[4] += w2 * C[e2 + 5]; R[5] += w2 * C[e2 + 6];
        R[6] += w2 * C[e2 + 8]; R[7] += w2 * C[e2 + 9]; R[8] += w2 * C[e2 + 10];
      }
      var px = 0, py = 0, pz = 0, qx = 0, qy = 0, qz = 0;
      for (j = 0; j < 3; j++) {
        var u = TU[i * 3 + j] * 3, f = BR[i * 3 + j];
        px += f * BPd[u]; py += f * BPd[u + 1]; pz += f * BPd[u + 2];
        qx += f * BNd[u]; qy += f * BNd[u + 1]; qz += f * BNd[u + 2];
      }
      var ql = Math.sqrt(qx * qx + qy * qy + qz * qz) || 1;
      qx /= ql; qy /= ql; qz /= ql;
      var h = H[i], rx = RS[i * 3], ry = RS[i * 3 + 1], rz = RS[i * 3 + 2];
      var tx = px + h * qx + R[0] * rx + R[3] * ry + R[6] * rz;
      var ty = py + h * qy + R[1] * rx + R[4] * ry + R[7] * rz;
      var tz = pz + h * qz + R[2] * rx + R[5] * ry + R[8] * rz;
      Z.dzA[i * 3] = tx - lx; Z.dzA[i * 3 + 1] = ty - ly; Z.dzA[i * 3 + 2] = tz - lz;
      var mx = NS[i * 3], my = NS[i * 3 + 1], mz = NS[i * 3 + 2];
      var nx2 = qx + R[0] * mx + R[3] * my + R[6] * mz, ny2 = qy + R[1] * mx + R[4] * my + R[7] * mz, nz2 = qz + R[2] * mx + R[5] * my + R[8] * mz;
      var l2 = Math.sqrt(nx2 * nx2 + ny2 * ny2 + nz2 * nz2) || 1;
      dn[i * 3] = nx2 / l2; dn[i * 3 + 1] = ny2 / l2; dn[i * 3 + 2] = nz2 / l2;
    }
    var Q = ts.userData.kumas, A1 = Z.dzA, A2 = Z.dzB;
    if (Q) {
      var KB = Q.KB, KL = Q.KL;
      for (var it = 0, itN = sarIt === undefined ? SAR_IT : sarIt; it < itN; it++) {
        for (i = 0; i < n; i++) {
          var b0 = KB[i], b1 = KB[i + 1], ax = 0, ay = 0, az = 0, i3 = i * 3;
          if (b1 === b0) { A2[i3] = A1[i3]; A2[i3 + 1] = A1[i3 + 1]; A2[i3 + 2] = A1[i3 + 2]; continue; }
          for (var q2 = b0; q2 < b1; q2++) { var o3 = KL[q2] * 3; ax += A1[o3]; ay += A1[o3 + 1]; az += A1[o3 + 2]; }
          var m2 = 0.5 / (b1 - b0);
          A2[i3] = 0.5 * A1[i3] + ax * m2; A2[i3 + 1] = 0.5 * A1[i3 + 1] + ay * m2; A2[i3 + 2] = 0.5 * A1[i3 + 2] + az * m2;
        }
        var tt = A1; A1 = A2; A2 = tt;
      }
    }
    if (Q) { ikizOrtala(A1, Q); ikizOrtala(dn, Q); }
    dz.set(A1);
    g.attributes.duzelt.needsUpdate = true;
    g.attributes.duzN.needsUpdate = true;
    return true;
  }
  function begisti(a, b) {
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return true;
    return false;
  }
  function ustYama(sh) {
    mushYama(sh);
    sh.vertexShader = sh.vertexShader
      .replace('attribute vec3 duzelt;', 'attribute vec3 duzelt;\nattribute vec3 sallan;\nattribute float bant;\nvarying float vBant;\nvarying vec3 vBagU;')
      .replace('transformed += duzelt;', 'transformed += duzelt + sallan;\nvBant = bant;\nvBagU = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'varying float vBant;\nvarying vec3 vBagU;\nvoid main() {')
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat bnt = 1.0 - smoothstep(0.009, 0.0115, vBant);\nif (bnt > 0.001) diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(map, vec2(0.992, 0.992)).rgb, bnt);');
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
        'if (vBolge > 0.5) {',
        '  if (bolgeA.x > 0.5 && vBag.y < bolgeA.y && abs(vBag.x) < 0.3) uvB = hucreB(vBag.y > bolgeA.y - 0.028 ? 10.0 : 9.0);',
        '  if (bolgeA.z > 0.5) { vec3 q = vec3(abs(vBag.x), vBag.y, vBag.z) - bilekP; float t = dot(q, bilekY); if (t > -0.028 && dot(q, q) < 0.06) uvB = hucreB(t < 0.0 ? 12.0 : 11.0); }',
        '}',
        'diffuseColor *= texture2D(map, uvB);'].join('\n'));
  }
  function ustDerinlik(sh) {
    mushDerinlik(sh);
    sh.vertexShader = sh.vertexShader
      .replace('attribute vec3 duzelt;', 'attribute vec3 duzelt;\nattribute vec3 sallan;')
      .replace('transformed += duzelt;', 'transformed += duzelt + sallan;');
  }
  var KUMAS_H = 1 / 120;
  function kumasKur(ts, alt) {
    var g = ts.geometry, n = g.attributes.position.count, p = g.attributes.position.array, nr = g.attributes.normal.array;
    var si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, kol = {}, i, j;
    ts.skeleton.bones.forEach(function (b, k) { if (/^(kol|on|el|basparmak|isaret|orta|yuzuk|serce)/.test(b.name)) kol[k] = 1; });
    var S = new Float32Array(n), K = new Float32Array(n), Cd = new Float32Array(n);
    for (i = 0; i < n; i++) {
      var aw = 0;
      for (j = 0; j < 4; j++) if (kol[si[i * 4 + j]]) aw += sw[i * 4 + j];
      var st = alt ? 0.8 * yumusak((0.93 - p[i * 3 + 1]) / 0.22) : yumusak((1.31 - p[i * 3 + 1]) / 0.36);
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
    var esk = {}, IG = [];
    for (i = 0; i < n; i++) { var ak = Math.round(p[i * 3] * 1e5) + ',' + Math.round(p[i * 3 + 1] * 1e5) + ',' + Math.round(p[i * 3 + 2] * 1e5); (esk[ak] = esk[ak] || []).push(i); }
    Object.keys(esk).forEach(function (x) { if (esk[x].length > 1) IG.push(esk[x]); });
    var IB = new Int32Array(IG.length + 1), IL = [];
    IG.forEach(function (gr, q) {
      IB[q] = IL.length;
      var bir = {};
      gr.forEach(function (v) { IL.push(v); Object.keys(kume[v]).forEach(function (x) { bir[x] = 1; }); });
      gr.forEach(function (v) { kume[v] = Object.assign({}, bir); delete kume[v][v]; });
    });
    IB[IG.length] = IL.length;
    var KB = new Int32Array(n + 1), KL = [];
    for (i = 0; i < n; i++) { KB[i] = KL.length; Object.keys(kume[i]).forEach(function (x) { KL.push(+x); }); }
    KB[n] = KL.length;
    g.setAttribute('sallan', new T.BufferAttribute(new Float32Array(n * 3), 3));
    ts.userData.kumas = { n: n, S: S, K: K, Cd: Cd, Tl: new Float32Array(n * 3), Nl: new Float32Array(n * 3), X: new Float32Array(n * 3), Vh: new Float32Array(n * 3),
      ilk: true, kare: -1, zaman: 0, uyku: false, Mw: new T.Matrix4(), Mi: new T.Matrix4(), son: new Float32Array(16), p0: p, n0: ns, KB: KB, KL: new Int32Array(KL), IB: IB, IL: new Int32Array(IL), D: new Float32Array(n * 3), D2: new Float32Array(n * 3) };
  }
  function ikizOrtala(A, Q) {
    var IB = Q.IB, IL = Q.IL, ng = IB.length - 1;
    for (var q = 0; q < ng; q++) {
      var b0 = IB[q], b1 = IB[q + 1], x = 0, y = 0, z = 0, k, o;
      for (k = b0; k < b1; k++) { o = IL[k] * 3; x += A[o]; y += A[o + 1]; z += A[o + 2]; }
      var m = 1 / (b1 - b0);
      x *= m; y *= m; z *= m;
      for (k = b0; k < b1; k++) { o = IL[k] * 3; A[o] = x; A[o + 1] = y; A[o + 2] = z; }
    }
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
    ikizOrtala(A1, Q);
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
  var UST_KENAR = { tisort: 0.86, kaleci: 0.42, sort: 1 };
  function ustGeo(st) {
    var ak = 'ust' + st;
    if (ORTAK[ak]) return ORTAK[ak];
    var d = INSAN.GIYSI[st], v = coz(d.v, Int16Array), a = coz(d.a, Uint8Array), kn = coz(d.k, Uint8Array), tt = coz(d.t, Uint16Array);
    var n = v.length / 3, w = new Float32Array(n * 4), c = new Float32Array(n * 3), uv = new Float32Array(n * 2), i, kf = UST_KENAR[st] || 0.86;
    for (i = 0; i < n * 4; i++) w[i] = a[i] / 255;
    for (i = 0; i < n * 2; i++) uv[i] = tt[i] / 32767;
    for (i = 0; i < n; i++) { var t = kn[i] ? kf : 1; c[i * 3] = t; c[i * 3 + 1] = t; c[i * 3 + 2] = t; }
    var ix = coz(d.i, Uint16Array), sj = coz(d.j, Uint8Array), ek = [], es = {}, f, q;
    for (f = 0; f < ix.length; f += 3) {
      var u0 = uv[ix[f] * 2], u1 = uv[ix[f + 1] * 2], u2 = uv[ix[f + 2] * 2];
      if (Math.max(u0, u1, u2) - Math.min(u0, u1, u2) < 0.25) continue;
      var on = v[ix[f] * 3 + 2] + v[ix[f + 1] * 3 + 2] + v[ix[f + 2] * 3 + 2] > 0;
      for (q = 0; q < 3; q++) {
        var o = ix[f + q], uo = uv[o * 2];
        if (on ? uo <= 0.5 : uo >= 0.5) continue;
        var ak2 = o + (on ? 'o' : 'a');
        if (es[ak2] === undefined) { es[ak2] = n + ek.length; ek.push([o, on]); }
        ix[f + q] = es[ak2];
      }
    }
    if (ek.length) {
      var n2 = n + ek.length, v2 = new Int16Array(n2 * 3), w2 = new Float32Array(n2 * 4), c2 = new Float32Array(n2 * 3), uv2 = new Float32Array(n2 * 2), kn2 = new Uint8Array(n2), sj2 = new Uint8Array(n2 * 4);
      v2.set(v); w2.set(w); c2.set(c); uv2.set(uv); kn2.set(kn); sj2.set(sj);
      ek.forEach(function (e, k) {
        var o = e[0], y = n + k, x = v[o * 3] / 1e4, j;
        for (j = 0; j < 3; j++) { v2[y * 3 + j] = v[o * 3 + j]; c2[y * 3 + j] = c[o * 3 + j]; }
        for (j = 0; j < 4; j++) { w2[y * 4 + j] = w[o * 4 + j]; sj2[y * 4 + j] = sj[o * 4 + j]; }
        uv2[y * 2] = e[1] ? 0.5 * (0.5 + x / 0.9) : 0.5 + 0.5 * (0.5 - x / 0.9);
        uv2[y * 2 + 1] = uv[o * 2 + 1];
        kn2[y] = kn[o];
      });
      v = v2; w = w2; c = c2; uv = uv2; kn = kn2; sj = sj2; n = n2;
    }
    var g = geoYap(v, ix, uv);
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    var bt = new Float32Array(n);
    var kv = [];
    for (i = 0; i < n; i++) if (kn[i] && (d.alt || v[i * 3 + 1] > 13400)) kv.push(i);
    for (i = 0; i < n; i++) {
      var en = 1e9;
      for (q = 0; q < kv.length; q++) {
        var e3 = kv[q] * 3, dx = v[i * 3] - v[e3], dy = v[i * 3 + 1] - v[e3 + 1], dz = v[i * 3 + 2] - v[e3 + 2], dd = dx * dx + dy * dy + dz * dz;
        if (dd < en) en = dd;
      }
      bt[i] = Math.sqrt(en) / 1e4;
    }
    var top2 = new Float32Array(n), say = new Float32Array(n);
    for (var it2 = 0; it2 < 6; it2++) {
      top2.fill(0); say.fill(0);
      for (f = 0; f < ix.length; f += 3) for (q = 0; q < 3; q++) { var va = ix[f + q], vb = ix[f + (q + 1) % 3]; top2[va] += bt[vb]; say[va]++; top2[vb] += bt[va]; say[vb]++; }
      for (i = 0; i < n; i++) if (say[i] && bt[i] < 0.03) bt[i] = 0.5 * bt[i] + 0.5 * top2[i] / say[i];
    }
    g.setAttribute('bant', new T.BufferAttribute(bt, 1));
    g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(sj), 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(w, 4));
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
    if (!ust) { ORTAK[ak] = tam; return tam; }
    var sp = ustGeo(ust).attributes.position.array, etek = 9, i, f;
    for (i = 1; i < sp.length; i += 3) if (sp[i] < etek) etek = sp[i];
    etek += 0.012;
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
      for (i = -12; i < 24; i++) { g.beginPath(); g.moveTo(i * 44, H); g.lineTo(i * 44 + 22, H); g.lineTo(i * 44 + 22 + H * 0.6, 0); g.lineTo(i * 44 + H * 0.6, 0); g.closePath(); g.fill(); }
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
    if (k.corap) { P[9] = renk(k.corap); P[10] = renk(k.corapBant || k.corap); }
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
    M.sarIt = ayar.sarIt;
    M.kareAtla = ayar.kareAtla || 1;
    M.kareFaz = ayar.kareFaz || 0;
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
    M.ust = {}; M.alt = {};
    if (INSAN.GIYSI) {
      var kumasMat = function (en, boy) {
        var ut = document.createElement('canvas');
        ut.width = en; ut.height = boy;
        var ud = new T.CanvasTexture(ut);
        if (T.sRGBEncoding !== undefined) ud.encoding = T.sRGBEncoding;
        ud.anisotropy = ayar.anizotropi || 1;
        var m = new T.MeshStandardMaterial({ map: ud, vertexColors: true, roughness: 0.9, metalness: 0, side: T.DoubleSide });
        m.onBeforeCompile = ustYama;
        return [ut, ud, m];
      };
      var km = kumasMat(512, 512), ka = kumasMat(256, 256);
      M.ustTuval = km[0]; M.ustDoku = km[1]; M.ustMat = km[2];
      M.altTuval = ka[0]; M.altDoku = ka[1]; M.altMat = ka[2];
      Object.keys(INSAN.GIYSI).forEach(function (st) {
        var alt = !!INSAN.GIYSI[st].alt;
        var ts = new T.SkinnedMesh(mushKopya(ustGeo(st)), alt ? M.altMat : M.ustMat);
        var tdm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
        tdm.onBeforeCompile = ustDerinlik;
        ts.customDepthMaterial = tdm;
        ts.castShadow = true; ts.receiveShadow = true; ts.frustumCulled = false; ts.visible = false;
        I.kok.add(ts);
        ts.bind(govde.skeleton, govde.bindMatrix);
        mushKur(M, ts, ustGeo(st), st);
        kumasKur(ts, alt);
        ts.onBeforeRender = function (r) { if (atla(M, r)) return; var d = sarGuncelle(ts, govde, st, M.sarIt); kumasAdim(ts, d, r.info.render.frame); };
        (alt ? M.alt : M.ust)[st] = ts;
      });
    }
    var AV = ayakkabiVeri();
    M.ayakkabiMat = [new T.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.72, metalness: 0 }), new T.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.7, metalness: 0 })];
    var ay = M.ayakkabi = new T.SkinnedMesh(AV.geo, M.ayakkabiMat);
    ay.castShadow = true; ay.receiveShadow = true; ay.frustumCulled = false; ay.visible = false;
    I.kok.add(ay);
    ay.bind(govde.skeleton, govde.bindMatrix);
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
    var ayk = !!kit.ayakkabi;
    M.ayakkabi.visible = ayk;
    if (ayk) { M.ayakkabiMat[0].color.set(kit.ayakkabi); M.ayakkabiMat[1].color.set(kit.taban || '#e8e8e8'); }
    M.bolgeU.bolgeA.value.set(kit.corap ? 1 : 0, kit.corapUst || 0.45, kit.eldiven ? 1 : 0, 0);
    M.govde.geometry.setIndex(ust || alt || ayk ? gizliIndeks(ust, alt, ayk) : M.tamIx);
    if (G.sac[kit.sacStil]) { M.sacM = new T.Mesh(sacGeo(kit.sacStil), M.mat); M.sacM.castShadow = true; M.iskelet.kemik.bas.add(M.sacM); }
  };
  MP.kirp = function (v) {
    var i = Math.max(0, Math.min(4, Math.round(v * 4)));
    this.kapak.geometry = this.kapakGeo[i];
    this.kapak.visible = !G.gozR || i > 0;
  };
})(typeof window !== 'undefined' ? window : globalThis);
