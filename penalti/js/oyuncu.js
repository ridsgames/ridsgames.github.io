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

  function coz(s, Tur) {
    const b = atob(s), n = b.length, u = new Uint8Array(n);
    for (let i = 0; i < n; i++) u[i] = b.charCodeAt(i);
    return new Tur(u.buffer);
  }
  const HUC = Object.assign({ kirpik: 19, bebek: 20, kapakAlt: 21 }, G.hucre);
  function hucreUV(c) { return [(c % 16 + 0.5) / 16, (Math.floor(c / 16) + 0.5) / 16]; }
  function normalHesapla(geo, q) {
    const p = geo.attributes.position.array, ix = geo.index.array, n = p.length / 3;
    const anah = new Map(), grup = new Int32Array(n);
    let ng = 0;
    for (let i = 0; i < n; i++) {
      const k = q[i * 3] + ',' + q[i * 3 + 1] + ',' + q[i * 3 + 2];
      let g = anah.get(k);
      if (g === undefined) { g = ng++; anah.set(k, g); }
      grup[i] = g;
    }
    const top = new Float32Array(ng * 3);
    for (let f = 0; f < ix.length; f += 3) {
      const a = ix[f] * 3, b = ix[f + 1] * 3, c = ix[f + 2] * 3;
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
      const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (let s = 0; s < 3; s++) { const g = grup[ix[f + s]] * 3; top[g] += nx; top[g + 1] += ny; top[g + 2] += nz; }
    }
    const nr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const g = grup[i] * 3, x = top[g], y = top[g + 1], z = top[g + 2], l = Math.sqrt(x * x + y * y + z * z) || 1;
      nr[i * 3] = x / l; nr[i * 3 + 1] = y / l; nr[i * 3 + 2] = z / l;
    }
    geo.setAttribute('normal', new T.BufferAttribute(nr, 3));
  }
  function geoYap(v, ix, uv) {
    const n = v.length / 3, pos = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) pos[i] = v[i] / 1e4;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setIndex(new T.BufferAttribute(ix, 1));
    normalHesapla(g, v);
    g.computeBoundingSphere();
    return g;
  }
  function sabitUV(n, c) {
    const a = new Float32Array(n * 2), h = hucreUV(c);
    for (let i = 0; i < n; i++) { a[i * 2] = h[0]; a[i * 2 + 1] = h[1]; }
    return a;
  }

  const SR0 = 164, SR1 = 508;
  const ORTAK = { sac: {}, eld: {}, el: {} };
  function govdeGeo() {
    if (ORTAK.govde) return ORTAK.govde;
    const d = G.govde, v = coz(d.v, Int16Array), t = coz(d.t, Uint16Array), a = coz(d.a, Uint8Array);
    const n = v.length / 3, uv = new Float32Array(n * 2), w = new Float32Array(n * 4);
    for (let i = 0; i < n * 2; i++) uv[i] = t[i] / 32768;
    for (let i = 0; i < n * 4; i++) w[i] = a[i] / 255;
    const g = geoYap(v, coz(d.i, Uint16Array), uv);
    g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(coz(d.j, Uint8Array)), 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(w, 4));
    ORTAK.govde = g;
    return g;
  }
  function sacGeo(st) {
    if (!ORTAK.sac[st]) {
      const d = G.sac[st], v = coz(d.v, Int16Array), n = v.length / 3;
      let uv;
      if (d.g) {
        const t = coz(d.g, Uint8Array);
        uv = new Float32Array(n * 2);
        for (let i = 0; i < n; i++) { uv[i * 2] = (SR0 + t[i] / 255 * (SR1 - SR0)) / 512; uv[i * 2 + 1] = 1.5 / 16; }
      } else uv = sabitUV(n, HUC.sac);
      ORTAK.sac[st] = geoYap(v, coz(d.i, Uint16Array), uv);
    }
    return ORTAK.sac[st];
  }
  function tenGeo(d) {
    const v = coz(d.v, Int16Array);
    return geoYap(v, coz(d.i, Uint16Array), sabitUV(v.length / 3, HUC.ten));
  }
  function kulakGeo() {
    if (!ORTAK.kulak) ORTAK.kulak = tenGeo(G.kulak);
    return ORTAK.kulak;
  }
  function elGeo(ad) {
    if (!ORTAK.el[ad]) ORTAK.el[ad] = tenGeo(G.el[ad]);
    return ORTAK.el[ad];
  }
  function eldivenGeo(ad) {
    if (!ORTAK.eld[ad]) {
      const d = G.eldiven[ad], v = coz(d.v, Int16Array), c = coz(d.c, Uint8Array), uv = new Float32Array(c.length * 2);
      for (let i = 0; i < c.length; i++) { const h = hucreUV(c[i]); uv[i * 2] = h[0]; uv[i * 2 + 1] = h[1]; }
      ORTAK.eld[ad] = geoYap(v, coz(d.i, Uint16Array), uv);
    }
    return ORTAK.eld[ad];
  }
  function gozGeo() {
    if (ORTAK.goz) return ORTAK.goz;
    const P = [], N = [], U = [], I = [];
    function kure(x, y, z, r, sz, c) {
      const g = new T.SphereGeometry(r, 12, 8), o = P.length / 3, h = hucreUV(c);
      const p = g.attributes.position, n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        P.push(x + p.getX(i), y + p.getY(i), z + p.getZ(i) * sz);
        N.push(n.getX(i), n.getY(i), n.getZ(i));
        U.push(h[0], h[1]);
      }
      const ix = g.index.array;
      for (let i = 0; i < ix.length; i++) I.push(ix[i] + o);
      g.dispose();
    }
    function kapak(x, y, z, ro, ri, t0, t1, c, ck, ust, eg) {
      const ws = 24, hs = 7, g = new T.SphereGeometry(ro, ws, hs, 0, Math.PI * 2, t0, t1 - t0), o = P.length / 3;
      const p = g.attributes.position, n = g.attributes.normal, h = hucreUV(c), hk = hucreUV(ck), ce = Math.cos(eg), se = Math.sin(eg);
      function koy(px, py, pz, nx, ny, nz, uv) {
        P.push(x + px, y + py * ce - pz * se, z + py * se + pz * ce);
        N.push(nx, ny * ce - nz * se, ny * se + nz * ce);
        U.push(uv[0], uv[1]);
      }
      for (let i = 0; i < p.count; i++) koy(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), h);
      const ix = g.index.array;
      for (let i = 0; i < ix.length; i++) I.push(ix[i] + o);
      g.dispose();
      const te = ust ? t1 : t0, sk = ust ? 1 : -1, st = Math.sin(te), ct = Math.cos(te), o2 = P.length / 3;
      for (let k = 0; k <= ws; k++) {
        const f = k / ws * Math.PI * 2, cf = Math.cos(f), sf = Math.sin(f);
        const nx = -cf * ct * sk, ny = -st * sk, nz = sf * ct * sk;
        koy(-ro * cf * st, ro * ct, ro * sf * st, nx, ny, nz, hk);
        koy(-ri * cf * st, ri * ct, ri * sf * st, nx, ny, nz, hk);
      }
      for (let k = 0; k < ws; k++) {
        const a = o2 + k * 2, b = a + 2;
        if (ust) I.push(a, a + 1, b, b, a + 1, b + 1); else I.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    [1, -1].forEach(function (s) {
      const x = s * 0.032, y = 0.116, z = 0.078;
      kure(x, y, z, 0.0125, 1, HUC.gozBeyaz);
      kure(x, y, z + 0.0106, 0.0062, 0.45, HUC.gozIris);
      kure(x, y, z + 0.0128, 0.0024, 0.35, HUC.bebek);
      kapak(x, y, z, 0.0147, 0.0127, 0, 1.6, HUC.ten, HUC.kirpik, true, -0.3);
      kapak(x, y, z, 0.0142, 0.0127, 1.6, Math.PI, HUC.ten, HUC.kapakAlt, false, 0.38);
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    ORTAK.goz = g;
    return g;
  }

  const TW = 512, MR = 3 / 512;
  const JV0 = 0.38, JV1 = 0.995, FY0 = 0.98, FY1 = 1.54, HV0 = 0.125, HV1 = 0.375, BV0 = G.bv ? G.bv[0] : -0.075, BV1 = G.bv ? G.bv[1] : 0.19;
  const JPY = (JV1 - JV0 - 2 * MR) * TW / (FY1 - FY0);
  function jY(y) { return (1 - (JV0 + MR + (JV1 - JV0 - 2 * MR) * (y - FY0) / (FY1 - FY0))) * TW; }
  function bY(y) { return (1 - (HV0 + MR + (HV1 - HV0 - 2 * MR) * (y - BV0) / (BV1 - BV0))) * TW; }
  function bX(x, z) { return (Math.atan2(x, z) / (Math.PI * 2) + 0.5) * TW; }
  function renk(r) { return new T.Color(r); }
  function css(c) { return '#' + c.getHexString(); }
  function bayt(c) { const h = c.getHex(); return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; }

  function formaCiz(g, k, no) {
    const H = Math.ceil(TW * (1 - JV0)) + 1;
    g.fillStyle = k.forma; g.fillRect(0, 0, TW, H);
    if (k.desen === 'serit') {
      const n = 14; g.fillStyle = k.ikinci;
      for (let i = 0; i < n; i += 2) g.fillRect((i + 0.5) * TW / n, 0, TW / n, H);
    } else if (k.desen === 'kare') {
      const sx = 0.072 * JPY, sy = 0.072 * JPY, y0 = jY(1.31);
      g.fillStyle = k.ikinci;
      for (let j = -8; j < 10; j++) for (let i = -12; i < 12; i++) if ((i + j) & 1) g.fillRect(i * sx, y0 + j * sy, sx + 0.5, sy + 0.5);
    } else if (k.desen === 'kaleci') {
      g.save(); g.globalAlpha = 0.16; g.fillStyle = k.ikinci;
      for (let i = -12; i < 24; i++) { g.beginPath(); g.moveTo(i * 44, H); g.lineTo(i * 44 + 22, H); g.lineTo(i * 44 + 22 + H * 0.6, 0); g.lineTo(i * 44 + H * 0.6, 0); g.closePath(); g.fill(); }
      g.restore();
    }
    if (k.desen !== 'serit' && k.desen !== 'kare') {
      g.fillStyle = k.yaka;
      [0.25, 0.75].forEach(function (u) { g.fillRect(u * TW - 0.018 * JPY, jY(1.4), 0.036 * JPY, jY(0.96) - jY(1.4)); });
    }
    const im = g.getImageData(0, 0, TW, H), d = im.data, R = PN.rastgele(no * 7 + 3);
    for (let i = 0; i < d.length; i += 4) {
      const y = (i / 4 / TW) | 0, n = (R() - 0.5) * 7 - (y / H) * 10;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    g.putImageData(im, 0, 0);
    const yaz = function (x, y, h) {
      g.save(); g.translate(x, y);
      g.font = '800 ' + Math.round(h) + 'px "Baloo 2", "Arial Black", system-ui, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      if (k.numaraKenar) { g.lineWidth = h * 0.13; g.strokeStyle = k.numaraKenar; g.strokeText(String(no), 0, h * 0.07); }
      g.fillStyle = k.numara; g.fillText(String(no), 0, h * 0.07);
      g.restore();
    };
    yaz(TW / 2, jY(1.235), 0.2 * JPY);
    yaz(0.915 * TW, jY(1.335), 0.075 * JPY);
    g.save(); g.translate(0.085 * TW, jY(1.335));
    const r = 0.036 * JPY;
    g.beginPath(); g.moveTo(-r * 0.8, -r); g.lineTo(r * 0.8, -r); g.lineTo(r * 0.8, r * 0.1); g.quadraticCurveTo(r * 0.8, r * 0.8, 0, r * 1.15); g.quadraticCurveTo(-r * 0.8, r * 0.8, -r * 0.8, r * 0.1); g.closePath();
    g.fillStyle = k.numara; g.fill();
    g.lineWidth = r * 0.16; g.strokeStyle = k.forma; g.stroke();
    g.fillStyle = k.forma; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = (i & 1) ? r * 0.2 : r * 0.48; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr + r * 0.05); }
    g.closePath(); g.fill();
    g.restore();
  }

  function kafaCiz(g, k, C, no) {
    const y0 = Math.floor(TW * (1 - HV1)), y1 = Math.ceil(TW * (1 - HV0));
    g.fillStyle = css(C.ten); g.fillRect(0, y0, TW, y1 - y0);
    const R = PN.rastgele(no * 13 + 5);
    [1, -1].forEach(function (s) {
      const x = bX(s * 0.05, 0.075), y = bY(0.083), gr = g.createRadialGradient(x, y, 0, x, y, 9);
      gr.addColorStop(0, 'rgba(190,70,60,0.10)'); gr.addColorStop(1, 'rgba(190,70,60,0)');
      g.fillStyle = gr; g.fillRect(x - 10, y - 10, 20, 20);
    });
    const st = k.sacStil || 'kisa', SC = G.sacCizgi;
    if (SC && st !== 'kel') {
      if (!ORTAK.cizgi) ORTAK.cizgi = coz(SC.s, Uint8Array);
      const q = ORTAK.cizgi, NU = SC.n[0], NV = SC.n[1], kab = !G.sac[st];
      const rk = bayt(kab ? C.kazima : C.sac.clone().lerp(C.ten, 0.12)), kr = rk[0], kg = rk[1], kb = rk[2];
      const im = g.getImageData(0, y0, TW, y1 - y0), d = im.data, R2 = PN.rastgele(no * 17 + 9);
      for (let j = 0; j < y1 - y0; j++) {
        const yb = BV0 + (1 - (y0 + j + 0.5) / TW - HV0 - MR) / (HV1 - HV0 - 2 * MR) * (BV1 - BV0);
        if (yb < 0.02) continue;
        let fi = (yb - BV0) / (BV1 - BV0) * NV - 0.5;
        fi = fi < 0 ? 0 : (fi > NV - 1 ? NV - 1 : fi);
        const i0 = Math.min(NV - 2, Math.floor(fi)), fr = fi - i0;
        for (let i = 0; i < TW; i++) {
          const fu = (i + 0.5) / TW * NU - 0.5, c0 = Math.floor(fu), fc = fu - c0, a0 = (c0 + NU) % NU, a1 = (c0 + 1) % NU;
          const ust = q[(i0 + 1) * NU + a0] * (1 - fc) + q[(i0 + 1) * NU + a1] * fc, alt = q[i0 * NU + a0] * (1 - fc) + q[i0 * NU + a1] * fc;
          const s = ((alt + (ust - alt) * fr) / 255 - 0.5) * 0.04;
          let a;
          if (kab) a = yumusak((s + 0.0012) / 0.0035);
          else {
            a = (s + 0.0015) / 0.0085;
            if (a <= 0) continue;
            a = a > 1 ? 1 : a;
            a = Math.max(0, Math.min(0.92, a * 0.92 + (R2() - 0.5) * 0.5 * a * (1 - a)));
          }
          if (a <= 0) continue;
          const o = (j * TW + i) * 4;
          d[o] += (kr - d[o]) * a; d[o + 1] += (kg - d[o + 1]) * a; d[o + 2] += (kb - d[o + 2]) * a;
        }
      }
      g.putImageData(im, 0, y0);
    }
    if (k.sakal) {
      const im = g.getImageData(0, y0, TW, y1 - y0), d = im.data, sk = bayt(C.sakal);
      for (let j = 0; j < y1 - y0; j++) {
        const yb = BV0 + (1 - (y0 + j + 0.5) / TW - HV0 - MR) / (HV1 - HV0 - 2 * MR) * (BV1 - BV0);
        for (let i = 0; i < TW; i++) {
          const fi = Math.abs(((i + 0.5) / TW - 0.5) * Math.PI * 2);
          if (fi > 1.6) continue;
          const ust = fi < 0.42 ? 0.074 : 0.074 + (fi - 0.42) * 0.045;
          let a = Math.min(1, (ust - yb) / 0.01) * Math.min(1, (yb + 0.005 + 0.02 * Math.min(1, fi)) / 0.02) * Math.min(1, (1.55 - fi) / 0.12);
          const ex = fi / 0.27, ey = (yb - 0.0555) / 0.0115, er = Math.sqrt(ex * ex + ey * ey);
          if (er < 1.15) a *= 0.12 + 0.88 * yumusak((er - 0.7) / 0.45);
          if (a <= 0) continue;
          a = Math.min(1, a) * (0.7 + (R() - 0.5) * 0.3);
          const o = (j * TW + i) * 4;
          d[o] += (sk[0] - d[o]) * a; d[o + 1] += (sk[1] - d[o + 1]) * a; d[o + 2] += (sk[2] - d[o + 2]) * a;
        }
      }
      g.putImageData(im, 0, y0);
    }
    g.lineCap = 'round'; g.lineJoin = 'round';
    [1, -1].forEach(function (s) {
      const A = [bX(s * 0.012, 0.1), bY(0.1325)], B = [bX(s * 0.032, 0.095), bY(0.1445)], D = [bX(s * 0.056, 0.08), bY(0.1335)], U = [], L = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t;
        const x = a * A[0] + b * B[0] + c * D[0], y = a * A[1] + b * B[1] + c * D[1];
        const tx = (1 - t) * (B[0] - A[0]) + t * (D[0] - B[0]), ty = (1 - t) * (B[1] - A[1]) + t * (D[1] - B[1]);
        const l = Math.sqrt(tx * tx + ty * ty) || 1, w = 0.5 * (3.3 - 2.1 * t) * (t > 0.85 ? 1 - (t - 0.85) * 4 : 1);
        U.push([x + ty / l * w, y - tx / l * w]); L.push([x - ty / l * w, y + tx / l * w]);
      }
      g.save(); g.fillStyle = css(C.kas); g.shadowColor = css(C.kas); g.shadowBlur = 1.2; g.globalAlpha = 0.93;
      g.beginPath(); g.moveTo(U[0][0], U[0][1]);
      for (let i = 1; i < U.length; i++) g.lineTo(U[i][0], U[i][1]);
      for (let i = L.length - 1; i >= 0; i--) g.lineTo(L[i][0], L[i][1]);
      g.closePath(); g.fill(); g.restore();
      g.strokeStyle = 'rgba(40,22,16,0.5)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(bX(s * 0.02, 0.09), bY(0.1215)); g.quadraticCurveTo(bX(s * 0.032, 0.093), bY(0.1255), bX(s * 0.046, 0.084), bY(0.1215)); g.stroke();
    });
    const dx = bX(0.02, 0.095) - TW / 2, mx = TW / 2, my = bY(0.0565);
    g.fillStyle = css(C.dudak);
    g.beginPath(); g.moveTo(mx - dx, my); g.quadraticCurveTo(mx - dx * 0.5, my - 3.8, mx, my - 2.7); g.quadraticCurveTo(mx + dx * 0.5, my - 3.8, mx + dx, my);
    g.quadraticCurveTo(mx + dx * 0.4, my + 4.4, mx, my + 4.4); g.quadraticCurveTo(mx - dx * 0.4, my + 4.4, mx - dx, my); g.fill();
    g.strokeStyle = 'rgba(70,24,20,0.7)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(mx - dx * 0.95, my); g.quadraticCurveTo(mx, my + 0.8, mx + dx * 0.95, my); g.stroke();
  }

  function atlasCiz(c, k) {
    const g = c.getContext('2d'), no = k.no || 1;
    const C = {
      ten: renk(k.ten), sac: renk(k.sac), forma: renk(k.forma), kol: renk(k.kolRenk || k.forma), yaka: renk(k.yaka),
      sort: renk(k.sort), sortBant: renk(k.sortBant || k.sort), corap: renk(k.corap), corapBant: renk(k.corapBant || k.corap),
      krampon: renk(k.krampon || '#16181e'), taban: renk(k.taban || '#e8e8e8'), kSerit: renk(k.kramponSerit || '#f4f4f4'),
      eldiven: renk(k.eldiven || '#f1f1f1'), eldivenB: renk(k.eldivenBant || '#1d1f26'), eldivenIc: renk(k.eldivenIc || '#d8dcdf'),
      dudak: renk(k.ten).lerp(renk('#7a3328'), 0.42)
    };
    C.sakal = C.sac.clone().lerp(C.ten, 0.22).multiplyScalar(0.85);
    C.kazima = C.sac.clone().lerp(C.ten, 0.3);
    C.kas = C.sac.clone().lerp(renk('#2a1c14'), 0.35).lerp(C.ten, 0.15);
    const st = k.sacStil || 'kisa', uzun = !!k.kaleci;
    formaCiz(g, k, no);
    kafaCiz(g, k, C, no);
    const P = {};
    P[HUC.ten] = C.ten; P[HUC.kolAlt] = uzun ? C.kol : C.ten;
    P[HUC.kafa] = st === 'kel' ? C.ten.clone().multiplyScalar(0.97) : (st === 'kazima' ? C.kazima : C.sac);
    P[HUC.kol] = C.kol; P[HUC.manset] = uzun ? C.kol : C.yaka; P[HUC.yaka] = C.yaka;
    P[HUC.sort] = C.sort; P[HUC.sortBant] = C.sortBant; P[HUC.corap] = C.corap; P[HUC.corapBant] = C.corapBant;
    P[HUC.krampon] = C.krampon; P[HUC.taban] = C.taban; P[HUC.kSerit] = C.kSerit;
    P[HUC.eldiven] = C.eldiven; P[HUC.eldivenBant] = C.eldivenB; P[HUC.eldivenIc] = C.eldivenIc;
    P[HUC.sac] = C.sac; P[HUC.gozBeyaz] = renk('#dcd6cc'); P[HUC.gozIris] = renk('#4a2e1c'); P[HUC.kirpik] = C.sac.clone().lerp(renk('#140c08'), 0.6); P[HUC.bebek] = renk('#090706'); P[HUC.kapakAlt] = C.ten.clone().lerp(renk('#b4685a'), 0.3);
    g.fillStyle = css(C.ten); g.fillRect(0, TW - 64, TW, 64);
    Object.keys(P).forEach(function (c) {
      const i = +c;
      g.fillStyle = css(P[c]); g.fillRect((i % 16) * 32, TW - (Math.floor(i / 16) + 1) * 32, 32, 32);
    });
    const koyu = C.sac.clone().multiplyScalar(0.55), acik = C.sac.clone().lerp(renk('#e6cfae'), 0.3), r = new T.Color();
    for (let x = 128; x < TW; x++) {
      let t = (x + 0.5 - SR0) / (SR1 - SR0);
      t = t < 0 ? 0 : (t > 1 ? 1 : t);
      if (t < 0.5) r.copy(koyu).lerp(C.sac, t * 2); else r.copy(C.sac).lerp(acik, t * 2 - 1);
      g.fillStyle = css(r); g.fillRect(x, TW - 64, 1, 32);
    }
  }

  PN.Oyuncu = function (sahne) {
    const O = {}, k = {};
    const kok = new T.Group(); sahne.add(kok);
    const kemikler = G.kemik.map(function (d) { const b = new T.Bone(); b.name = d[0]; b.position.set(d[2][0], d[2][1], d[2][2]); k[d[0]] = b; return b; });
    G.kemik.forEach(function (d, i) { (d[1] < 0 ? kok : kemikler[d[1]]).add(kemikler[i]); });
    Object.keys(G.apoz).forEach(function (ad) { const r = G.apoz[ad]; k[ad].rotation.set(r[0], r[1], r[2]); });
    const tuval = PN.tuval(TW, TW), doku = PN.doku(tuval);
    doku.wrapS = T.RepeatWrapping;
    doku.anisotropy = PN.maxAni || 1;
    const mat = new T.MeshStandardMaterial({ map: doku, roughness: 0.78, metalness: 0 });
    const govde = new T.SkinnedMesh(govdeGeo(), mat);
    govde.castShadow = true; govde.frustumCulled = false;
    kok.add(govde);
    kok.updateMatrixWorld(true);
    govde.bind(new T.Skeleton(kemikler), govde.matrixWorld);
    const goz = new T.Mesh(gozGeo(), mat);
    k.bas.add(goz);
    if (G.kulak) { const ku = new T.Mesh(kulakGeo(), mat); ku.castShadow = true; k.bas.add(ku); }
    O.kok = kok; O.k = k; O.mat = mat; O.govde = govde;
    let sacM = null, eldM = [];
    O.giydir = function (kit) {
      atlasCiz(tuval, kit);
      doku.anisotropy = PN.maxAni || 1;
      doku.needsUpdate = true;
      if (sacM) { sacM.parent.remove(sacM); sacM = null; }
      const st = kit.sacStil || 'kisa';
      if (G.sac[st]) { sacM = new T.Mesh(sacGeo(st), mat); sacM.castShadow = true; k.bas.add(sacM); }
      eldM.forEach(function (m) { m.parent.remove(m); });
      eldM = [];
      ['elSol', 'elSag'].forEach(function (ad) {
        const geo = kit.kaleci ? eldivenGeo(ad) : (G.el ? elGeo(ad) : null);
        if (geo) { const m = new T.Mesh(geo, mat); m.castShadow = true; k[ad].add(m); eldM.push(m); }
      });
      O.kit = kit;
    };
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
