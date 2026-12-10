'use strict';
(function () {
  const T = window.THREE, PN = window.PN;
  const KEMIK = ['kalca', 'govde', 'boyun', 'bas', 'kolSol', 'kolSag', 'onSol', 'onSag', 'uySol', 'uySag', 'baSol', 'baSag', 'aySol', 'aySag'];
  const PL = 45, KALCA_Y = 0.95;
  PN.KEMIK = KEMIK; PN.POZ_UZ = PL;

  function yeniPoz() { return new Float32Array(PL); }
  function pz(o) {
    const p = yeniPoz();
    if (o) {
      KEMIK.forEach(function (ad, i) { const r = o[ad]; if (r) { p[i * 3] = r[0] || 0; p[i * 3 + 1] = r[1] || 0; p[i * 3 + 2] = r[2] || 0; } });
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

  function renk(r) { return new T.Color(r); }
  function lathe(pr, seg) {
    const pts = [];
    for (let i = 0; i < pr.length; i++) pts.push(new T.Vector2(Math.max(0.0006, pr[i][0]), pr[i][1]));
    return new T.LatheGeometry(pts, seg || 16);
  }
  function kure(r, a, b) { return new T.SphereGeometry(r, a || 14, b || 10); }
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
  function yer(g, x, y, z, sx, sy, sz, rx, ry, rz) {
    _p.set(x || 0, y || 0, z || 0);
    _s.set(sx || 1, sy || 1, sz || 1);
    _e.set(rx || 0, ry || 0, rz || 0);
    _q.setFromEuler(_e);
    _m.compose(_p, _q, _s);
    g.applyMatrix4(_m);
    return g;
  }
  function boya(g, fn) {
    const p = g.attributes.position, n = p.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const c = typeof fn === 'function' ? fn(p.getX(i), p.getY(i), p.getZ(i)) : fn;
      a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    return g;
  }
  function uvSabit(g, u, v) {
    const n = g.attributes.position.count, a = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { a[i * 2] = u; a[i * 2 + 1] = v; }
    g.setAttribute('uv', new T.BufferAttribute(a, 2));
    return g;
  }
  function birlestir(list) {
    let nv = 0, ni = 0;
    const renkli = list.every(function (g) { return !!g.attributes.color; }), uvli = list.every(function (g) { return !!g.attributes.uv; });
    list.forEach(function (g) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3);
    const col = renkli ? new Float32Array(nv * 3) : null, uv = uvli ? new Float32Array(nv * 2) : null;
    const idx = nv > 65000 ? new Uint32Array(ni) : new Uint16Array(ni);
    let ov = 0, oi = 0;
    list.forEach(function (g) {
      const n = g.attributes.position.count;
      pos.set(g.attributes.position.array, ov * 3);
      nor.set(g.attributes.normal.array, ov * 3);
      if (renkli) col.set(g.attributes.color.array, ov * 3);
      if (uvli) uv.set(g.attributes.uv.array, ov * 2);
      if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[oi + i] = a[i] + ov; oi += a.length; }
      else { for (let i = 0; i < n; i++) idx[oi + i] = ov + i; oi += n; }
      ov += n;
      g.dispose();
    });
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    if (renkli) out.setAttribute('color', new T.BufferAttribute(col, 3));
    if (uvli) out.setAttribute('uv', new T.BufferAttribute(uv, 2));
    out.setIndex(new T.BufferAttribute(idx, 1));
    out.computeBoundingSphere();
    return out;
  }
  function kapsul(rUst, rAlt, L, ara) {
    const pr = [], N = 5;
    for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + i / N * Math.PI / 2; pr.push([rAlt * Math.cos(a), -L + rAlt * Math.sin(a)]); }
    (ara || []).forEach(function (p) { pr.push(p); });
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI / 2; pr.push([rUst * Math.cos(a), rUst * Math.sin(a)]); }
    return pr;
  }

  const GOVDE_PR = [[0.001, -0.07], [0.149, -0.07], [0.152, -0.05], [0.149, -0.02], [0.142, 0.03], [0.137, 0.1], [0.143, 0.2], [0.153, 0.29], [0.158, 0.35], [0.159, 0.4], [0.152, 0.435], [0.13, 0.465], [0.09, 0.488], [0.045, 0.5], [0.001, 0.503]];
  const G_Y0 = -0.07, G_H = 0.573, G_DER = 0.72;

  function formaDokusu(k, no) {
    const W = 512, H = 512, c = PN.tuval(W, H), g = c.getContext('2d');
    const px = 544, py = H / G_H;
    const vY = function (y) { return (1 - (y - G_Y0) / G_H) * H; };
    g.fillStyle = k.forma; g.fillRect(0, 0, W, H);
    if (k.desen === 'serit') {
      const n = 14; g.fillStyle = k.ikinci;
      for (let i = 0; i < n; i += 2) g.fillRect((i + 0.5) * W / n, 0, W / n, H);
    } else if (k.desen === 'kare') {
      const sx = 0.072 * px, sy = 0.072 * py;
      g.fillStyle = k.ikinci;
      for (let j = 0; j * sy < H + sy; j++) for (let i = 0; i * sx < W + sx; i++) if ((i + j) & 1) g.fillRect(W / 2 + (i - 8) * sx, vY(0.27) + (j - 6) * sy, sx + 0.5, sy + 0.5);
    } else if (k.desen === 'kaleci') {
      g.save(); g.globalAlpha = 0.16; g.fillStyle = k.ikinci;
      for (let i = -12; i < 24; i++) { g.beginPath(); g.moveTo(i * 44, H); g.lineTo(i * 44 + 22, H); g.lineTo(i * 44 + 22 + H * 0.6, 0); g.lineTo(i * 44 + H * 0.6, 0); g.closePath(); g.fill(); }
      g.restore();
    }
    if (k.desen !== 'serit' && k.desen !== 'kare') {
      g.fillStyle = k.yaka;
      [0.25, 0.75].forEach(function (u) { g.fillRect(u * W - 0.018 * px, vY(0.42), 0.036 * px, vY(-0.06) - vY(0.42)); });
    }
    const im = g.getImageData(0, 0, W, H), d = im.data, R = PN.rastgele(no * 7 + 3);
    for (let i = 0; i < d.length; i += 4) {
      const y = (i / 4 / W) | 0, n = (R() - 0.5) * 7 - (y / H) * 10;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    g.putImageData(im, 0, 0);
    g.fillStyle = k.yaka; g.fillRect(0, 0, W, 9);
    const yaz = function (x, y, h, sx) {
      g.save(); g.translate(x, y); g.scale(sx, 1);
      g.font = '800 ' + Math.round(h) + 'px "Baloo 2", "Arial Black", system-ui, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      if (k.numaraKenar) { g.lineWidth = h * 0.13; g.strokeStyle = k.numaraKenar; g.strokeText(String(no), 0, h * 0.07); }
      g.fillStyle = k.numara; g.fillText(String(no), 0, h * 0.07);
      g.restore();
    };
    yaz(W / 2, vY(0.25), 0.23 * py, px / py);
    yaz(0.085 * W, vY(0.31), 0.085 * py, px / py);
    g.save(); g.translate(0.915 * W, vY(0.31)); g.scale(px / py, 1);
    const r = 0.04 * py;
    g.beginPath(); g.moveTo(-r * 0.8, -r); g.lineTo(r * 0.8, -r); g.lineTo(r * 0.8, r * 0.1); g.quadraticCurveTo(r * 0.8, r * 0.8, 0, r * 1.15); g.quadraticCurveTo(-r * 0.8, r * 0.8, -r * 0.8, r * 0.1); g.closePath();
    g.fillStyle = k.numara; g.fill();
    g.lineWidth = r * 0.16; g.strokeStyle = k.forma; g.stroke();
    g.fillStyle = k.forma; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = (i & 1) ? r * 0.2 : r * 0.48; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr + r * 0.05); }
    g.closePath(); g.fill();
    g.restore();
    const t = PN.doku(c);
    t.anisotropy = PN.maxAni || 1;
    return t;
  }

  const BAS_C = [0, 0.115, -0.005], BAS_R = 0.11, BAS_SX = 0.92;
  function basBuk(x, y, z, out) {
    const yr = y - BAS_C[1], zr = z - BAS_C[2];
    let t = (0.02 - yr) / 0.13; t = t < 0 ? 0 : (t > 1 ? 1 : t); t = t * t * (3 - 2 * t);
    let f = (zr + 0.02) / 0.08; f = f < 0 ? 0 : (f > 1 ? 1 : f);
    out[0] = x * (1 - 0.28 * t); out[1] = y - 0.012 * t * f; out[2] = z + 0.028 * t * f + 0.01 * t * (1 - f);
    return out;
  }
  function yuzNokta(x, y) {
    let xu = x, yu = y;
    const o = [0, 0, 0];
    for (let i = 0; i < 4; i++) {
      const ux = xu / BAS_SX, uy = yu - BAS_C[1];
      const zr = Math.sqrt(Math.max(0, BAS_R * BAS_R - ux * ux - uy * uy));
      basBuk(xu, yu, BAS_C[2] + zr, o);
      xu += x - o[0]; yu += y - o[1];
    }
    return o;
  }
  function basGeo(C, sakal) {
    const W = 32, H = 24;
    const g = yer(new T.SphereGeometry(BAS_R, W, H), BAS_C[0], BAS_C[1], BAS_C[2], BAS_SX, 1, 1);
    const p = g.attributes.position, n = p.count, col = new Float32Array(n * 3), o = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const yr = y - BAS_C[1], zr = z - BAS_C[2];
      basBuk(x, y, z, o);
      p.setXYZ(i, o[0], o[1], o[2]);
      const c = (sakal && (yr < -0.045 || (yr < -0.02 && zr < 0.02 && zr > -0.06))) ? C.sakal : C.ten;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    g.computeVertexNormals();
    const nr = g.attributes.normal, w = W + 1;
    for (let iy = 0; iy <= H; iy++) {
      const a = iy * w, b = iy * w + W;
      const x = nr.getX(a) + nr.getX(b), y = nr.getY(a) + nr.getY(b), z = nr.getZ(a) + nr.getZ(b), l = Math.sqrt(x * x + y * y + z * z) || 1;
      nr.setXYZ(a, x / l, y / l, z / l); nr.setXYZ(b, x / l, y / l, z / l);
    }
    for (let ix = 0; ix <= W; ix++) { nr.setXYZ(ix, 0, 1, 0); nr.setXYZ(H * w + ix, 0, -1, 0); }
    return g;
  }

  function sacGeo(stil) {
    const NU = 36, NV = 12, np = NV + 1;
    let kal = 0.0075, puruz = 0.25, frek = 9, on = 0;
    if (stil === 'kazima') { kal = 0.0022; puruz = 0; }
    else if (stil === 'kivircik') { kal = 0.018; puruz = 0.42; frek = 24; }
    else if (stil === 'yukari') { kal = 0.008; on = 0.024; puruz = 0.3; frek = 7; }
    const pos = new Float32Array((NU + 1) * np * 3), idx = [];
    const rx = 0.1012, ry = 0.11, rz = 0.11, cy = 0.115, cz = -0.005;
    for (let i = 0; i <= NU; i++) {
      const fi = i / NU * Math.PI * 2 + Math.PI;
      let af = fi % (Math.PI * 2); if (af > Math.PI) af = Math.PI * 2 - af;
      const te = 1.6 - 0.66 * Math.cos(fi) + 0.2 * Math.exp(-Math.pow((af - 1.2) / 0.12, 2));
      for (let j = 0; j <= NV; j++) {
        const th = te * j / NV, st = Math.sin(th), ct = Math.cos(th);
        const dx = st * Math.sin(fi), dy = ct, dz = st * Math.cos(fi);
        let k2 = kal;
        if (puruz) k2 += kal * puruz * 2 * Math.sin(dx * frek * 3 + dy * 5) * Math.sin(dz * frek * 2.7 + dy * 3.3 + 1.1);
        if (on) k2 += on * Math.max(0, dz) * Math.max(0, dy) * 2.2;
        k2 *= Math.min(1, (te - th) / 0.14 + 0.25);
        const o = (i * np + j) * 3;
        pos[o] = dx * (rx + k2); pos[o + 1] = cy + dy * (ry + k2); pos[o + 2] = cz + dz * (rz + k2);
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      const a = i * np + j, b = (i + 1) * np + j;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const n = g.attributes.normal;
    for (let j = 0; j < np; j++) {
      const a = j, b = NU * np + j;
      const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.sqrt(x * x + y * y + z * z) || 1;
      n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l);
    }
    for (let i = 0; i <= NU; i++) n.setXYZ(i * np, 0, 1, 0);
    return g;
  }

  function parcalar(k) {
    const C = {
      ten: renk(k.ten), sac: renk(k.sac), forma: renk(k.forma), kol: renk(k.kolRenk || k.forma), yaka: renk(k.yaka),
      sort: renk(k.sort), sortBant: renk(k.sortBant || k.sort), corap: renk(k.corap), corapBant: renk(k.corapBant || k.corap),
      krampon: renk(k.krampon || '#16181e'), taban: renk(k.taban || '#e8e8e8'), kSerit: renk(k.kramponSerit || '#f4f4f4'),
      eldiven: renk(k.eldiven || '#f1f1f1'), eldivenB: renk(k.eldivenBant || '#1d1f26'), eldivenIc: renk(k.eldivenIc || '#d8dcdf'),
      goz: renk('#1b1411'), dudak: renk(k.ten).lerp(renk('#7a3328'), 0.45)
    };
    C.sakal = C.ten.clone().lerp(C.sac, 0.6);
    C.kazima = C.sac.clone().lerp(C.ten, 0.35);
    const P = {};
    const uzunKol = !!k.kaleci;

    const gv = yer(lathe(GOVDE_PR, 26), 0, 0, 0, 1, 1, G_DER);
    const uv = gv.attributes.uv, pp = gv.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setY(i, Math.min(0.999, (pp.getY(i) - G_Y0) / G_H));
    const yakaG = uvSabit(yer(new T.TorusGeometry(0.066, 0.013, 8, 22), 0, 0.488, 0.004, 1, 0.82, 1, Math.PI / 2, 0, 0), 0.5, 0.995);
    P.govde = birlestir([gv, yakaG]);
    P.doku = formaDokusu(k, k.no);

    P.kalca = boya(yer(lathe([[0.001, -0.112], [0.07, -0.11], [0.13, -0.098], [0.163, -0.065], [0.172, -0.02], [0.168, 0.03], [0.157, 0.07], [0.148, 0.09]], 20), 0, 0, 0, 1, 1, 0.76), C.sort);

    P.boyun = boya(yer(new T.CylinderGeometry(0.05, 0.058, 0.13, 14, 1, true), 0, 0.035, 0.0), C.ten);

    const bas = [];
    bas.push(basGeo(C, !!k.sakal));
    [1, -1].forEach(function (sd) {
      bas.push(boya(yer(kure(0.028, 10, 8), sd * 0.095, 0.105, -0.008, 0.42, 1, 0.75), C.ten));
      const g = yuzNokta(sd * 0.035, 0.114);
      bas.push(boya(yer(kure(0.0125, 10, 8), g[0], g[1], g[2] - 0.004, 1, 1, 0.6), C.goz));
      const k2 = yuzNokta(sd * 0.036, 0.139);
      bas.push(boya(yer(kure(1, 8, 6), k2[0], k2[1], k2[2] + 0.001, 0.023, 0.0065, 0.011, 0, 0, sd * 0.12), C.sac));
    });
    const bu = yuzNokta(0, 0.084);
    bas.push(boya(yer(kure(0.019, 10, 8), 0, bu[1], bu[2] - 0.006, 0.75, 1, 1.1), C.ten));
    const ag = yuzNokta(0, 0.047);
    bas.push(boya(yer(kure(1, 10, 6), 0, ag[1], ag[2] - 0.005, 0.021, 0.0048, 0.009), C.dudak));
    const st = k.sacStil || 'kisa';
    if (st !== 'kel') bas.push(boya(sacGeo(st), st === 'kazima' ? C.kazima : C.sac));
    P.bas = birlestir(bas);

    P.kol = [1, -1].map(function (sd) {
      const pr = kapsul(0.062, 0.042, 0.28, [[0.046, -0.24], [0.052, -0.18], [0.0555, -0.1465], [0.07, -0.146], [0.0702, -0.132], [0.0703, -0.1305], [0.069, -0.09], [0.066, -0.04]]);
      const g = boya(lathe(pr, 14), function (x, y) { return uzunKol ? C.kol : (y < -0.1462 ? C.ten : (y < -0.131 ? C.yaka : C.kol)); });
      const omuz = boya(yer(kure(0.062, 14, 10), -sd * 0.006, 0.0, 0, 1, 1, 0.95), C.kol);
      return birlestir([g, omuz]);
    });

    P.on = [1, -1].map(function (sd) {
      const pr = kapsul(0.044, 0.03, 0.25, [[0.0335, -0.21], [0.0336, -0.205], [0.043, -0.12], [0.046, -0.06]]);
      const g = boya(lathe(pr, 12), function (x, y) { return uzunKol ? (y < -0.206 ? C.yaka : C.kol) : C.ten; });
      const el = [g];
      if (k.kaleci) {
        el.push(boya(yer(new T.CylinderGeometry(0.041, 0.04, 0.055, 12), 0, -0.255, 0), C.eldivenB));
        el.push(yer(boya(kure(1, 14, 10), function (x) { return x * sd < -0.35 ? C.eldivenIc : C.eldiven; }), 0, -0.345, 0.006, 0.031, 0.094, 0.06));
        el.push(boya(yer(kure(1, 10, 8), -sd * 0.012, -0.315, 0.052, 0.019, 0.048, 0.02, -0.45, 0, 0), C.eldiven));
      } else {
        el.push(boya(yer(kure(1, 12, 8), 0, -0.318, 0.004, 0.018, 0.068, 0.041), C.ten));
        el.push(boya(yer(kure(1, 8, 6), -sd * 0.01, -0.3, 0.036, 0.012, 0.034, 0.013, -0.4, 0, 0), C.ten));
      }
      return birlestir(el);
    });

    P.uy = [1, -1].map(function (sd) {
      const deri = boya(yer(lathe(kapsul(0.082, 0.056, 0.43, [[0.066, -0.33], [0.08, -0.2], [0.086, -0.1]]), 14), 0, 0, 0, 1, 1, 0.96), C.ten);
      const paca = boya(lathe([[0.108, -0.225], [0.1085, -0.207], [0.1086, -0.205], [0.107, -0.15], [0.104, -0.07], [0.1, 0.03]], 18), function (x, y) { return y < -0.206 ? C.sortBant : C.sort; });
      return birlestir([deri, paca]);
    });

    P.ba = [1, -1].map(function () {
      const pr = kapsul(0.053, 0.034, 0.4, [[0.04, -0.33], [0.05, -0.25], [0.06, -0.15], [0.062, -0.1], [0.0612, -0.0725], [0.0608, -0.071], [0.057, -0.046], [0.0558, -0.044], [0.054, -0.02]]);
      return boya(yer(lathe(pr, 14), 0, 0, 0, 1, 1, 0.95), function (x, y) { return y > -0.045 ? C.ten : (y > -0.0715 ? C.corapBant : C.corap); });
    });

    P.ay = [1, -1].map(function (sd) {
      const g = kure(1, 18, 12);
      yer(g, 0, -0.032, 0.046, 0.05, 0.047, 0.135);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.074) p.setY(i, -0.074);
      boya(g, function (x, y, z) {
        if (y < -0.066) return C.taban;
        if (x * sd > 0.022 && y > -0.05 && y < -0.034 && z > -0.03 && z < 0.12) return C.kSerit;
        return C.krampon;
      });
      const bilek = boya(yer(new T.CylinderGeometry(0.041, 0.047, 0.05, 12, 1, true), 0, -0.004, 0.002), C.krampon);
      return birlestir([g, bilek]);
    });
    return P;
  }

  const ORTAK = {};
  function vMat() {
    if (!ORTAK.v) ORTAK.v = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.64, metalness: 0 });
    return ORTAK.v;
  }

  PN.Oyuncu = function (sahne) {
    const O = {}, k = {};
    const kok = new T.Group(); sahne.add(kok);
    function kemik(ad, ust, x, y, z) { const g = new T.Group(); g.position.set(x, y, z); ust.add(g); k[ad] = g; return g; }
    kemik('kalca', kok, 0, KALCA_Y, 0);
    kemik('govde', k.kalca, 0, 0.03, 0);
    kemik('boyun', k.govde, 0, 0.49, 0);
    kemik('bas', k.boyun, 0, 0.085, 0);
    kemik('kolSol', k.govde, 0.18, 0.42, 0);
    kemik('kolSag', k.govde, -0.18, 0.42, 0);
    kemik('onSol', k.kolSol, 0, -0.28, 0);
    kemik('onSag', k.kolSag, 0, -0.28, 0);
    kemik('uySol', k.kalca, 0.092, -0.035, 0);
    kemik('uySag', k.kalca, -0.092, -0.035, 0);
    kemik('baSol', k.uySol, 0, -0.43, 0);
    kemik('baSag', k.uySag, 0, -0.43, 0);
    kemik('aySol', k.baSol, 0, -0.4, 0);
    kemik('aySag', k.baSag, 0, -0.4, 0);
    O.kok = kok; O.k = k;
    const liste = KEMIK.map(function (ad) { return k[ad]; });
    let meshler = [], formaM = null;
    function tak(ad, geo, mat) { const m = new T.Mesh(geo, mat); m.castShadow = true; k[ad].add(m); meshler.push(m); }
    O.giydir = function (kit) {
      meshler.forEach(function (m) { m.parent.remove(m); m.geometry.dispose(); });
      meshler = [];
      if (formaM) { formaM.map.dispose(); formaM.dispose(); }
      const P = parcalar(kit);
      formaM = new T.MeshStandardMaterial({ map: P.doku, roughness: 0.8, metalness: 0 });
      const v = vMat();
      tak('govde', P.govde, formaM);
      tak('kalca', P.kalca, v);
      tak('boyun', P.boyun, v);
      tak('bas', P.bas, v);
      tak('kolSol', P.kol[0], v); tak('kolSag', P.kol[1], v);
      tak('onSol', P.on[0], v); tak('onSag', P.on[1], v);
      tak('uySol', P.uy[0], v); tak('uySag', P.uy[1], v);
      tak('baSol', P.ba[0], v); tak('baSag', P.ba[1], v);
      tak('aySol', P.ay[0], v); tak('aySag', P.ay[1], v);
      O.kit = kit;
    };
    O.poz = function (p) {
      for (let i = 0; i < 14; i++) liste[i].rotation.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      k.kalca.position.set(p[42], KALCA_Y + p[43], p[44]);
    };
    const _v = new T.Vector3();
    O.nokta = function (ad, x, y, z, out) { return (out || new T.Vector3()).set(x, y, z).applyMatrix4(k[ad].matrixWorld); };
    const AYAK_N = [[0, -0.074, -0.075], [0, -0.074, 0.175], [0.035, -0.074, 0.05], [-0.035, -0.074, 0.05]];
    O.ayakAlt = function () {
      kok.updateMatrixWorld(true);
      let m = 9;
      ['aySol', 'aySag'].forEach(function (ad) {
        AYAK_N.forEach(function (n) { O.nokta(ad, n[0], n[1], n[2], _v); if (_v.y < m) m = _v.y; });
      });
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
      ['onSol', [0, -0.27, 0], [0, -0.42, 0.01], 0.075, 'el'], ['onSag', [0, -0.27, 0], [0, -0.42, 0.01], 0.075, 'el'],
      ['onSol', [0, 0, 0], [0, -0.25, 0], 0.05, 'kol'], ['onSag', [0, 0, 0], [0, -0.25, 0], 0.05, 'kol'],
      ['kolSol', [0, 0, 0], [0, -0.28, 0], 0.06, 'kol'], ['kolSag', [0, 0, 0], [0, -0.28, 0], 0.06, 'kol'],
      ['govde', [0, 0.02, 0], [0, 0.4, 0], 0.15, 'govde'], ['bas', [0, 0.1, 0], [0, 0.12, 0], 0.12, 'bas'],
      ['uySol', [0, 0, 0], [0, -0.43, 0], 0.085, 'bacak'], ['uySag', [0, 0, 0], [0, -0.43, 0], 0.085, 'bacak'],
      ['baSol', [0, 0, 0], [0, -0.4, 0], 0.06, 'bacak'], ['baSag', [0, 0, 0], [0, -0.4, 0], 0.06, 'bacak'],
      ['aySol', [0, -0.035, -0.04], [0, -0.035, 0.15], 0.05, 'ayak'], ['aySag', [0, -0.035, -0.04], [0, -0.035, 0.15], 0.05, 'ayak']
    ];
    const kapsuller = KAP.map(function (d) { return { a: new T.Vector3(), b: new T.Vector3(), r: d[3], tur: d[4] }; });
    O.kapsuller = function () {
      for (let i = 0; i < KAP.length; i++) {
        const d = KAP[i], c = kapsuller[i];
        O.nokta(d[0], d[1][0], d[1][1], d[1][2], c.a);
        O.nokta(d[0], d[2][0], d[2][1], d[2][2], c.b);
      }
      return kapsuller;
    };
    O.elOrta = function (out) {
      out = out || new T.Vector3();
      O.nokta('onSol', 0, -0.34, 0.03, out);
      O.nokta('onSag', 0, -0.34, 0.03, _v);
      return out.add(_v).multiplyScalar(0.5);
    };
    O.gorunur = function (v) { kok.visible = v; };
    return O;
  };

  const POZ = PN.POZ = {};
  POZ.dik = pz({ kolSol: [0.04, 0, 0.12], kolSag: [0.04, 0, -0.12], onSol: [-0.22, 0, 0], onSag: [-0.22, 0, 0], uySol: [0, 0, 0.035], uySag: [0, 0, -0.035], aySol: [0, 0, -0.035], aySag: [0, 0, 0.035] });
  POZ.bekle = pz({ govde: [0.06, 0, 0], bas: [0.12, 0, 0], kolSol: [0.1, 0, 0.16], kolSag: [0.1, 0, -0.16], onSol: [-0.35, 0, 0], onSag: [-0.35, 0, 0], uySol: [-0.08, 0, 0.06], uySag: [0.04, 0, -0.06], baSol: [0.16, 0, 0], baSag: [0.06, 0, 0], aySol: [-0.08, 0, -0.06], aySag: [-0.1, 0, 0.06] });
  POZ.kaleciHazir = pz({ k: [0, -0.115, 0], govde: [0.42, 0, 0], boyun: [-0.12, 0, 0], bas: [-0.22, 0, 0], kolSol: [-0.62, 0, 0.62], kolSag: [-0.62, 0, -0.62], onSol: [-0.62, 0, 0], onSag: [-0.62, 0, 0], uySol: [-0.55, 0.12, 0.2], uySag: [-0.55, -0.12, -0.2], baSol: [1.0, 0, 0], baSag: [1.0, 0, 0], aySol: [-0.45, 0, -0.2], aySag: [-0.45, 0, 0.2] });
  POZ.kaleciCok = pz({ k: [0, -0.16, 0], govde: [0.5, 0, 0], boyun: [-0.12, 0, 0], bas: [-0.3, 0, 0], kolSol: [-0.75, 0, 0.55], kolSag: [-0.75, 0, -0.55], onSol: [-0.5, 0, 0], onSag: [-0.5, 0, 0], uySol: [-0.7, 0.12, 0.24], uySag: [-0.7, -0.12, -0.24], baSol: [1.28, 0, 0], baSag: [1.28, 0, 0], aySol: [-0.58, 0, -0.24], aySag: [-0.58, 0, 0.24] });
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
  POZ.sutK1 = pz({ k: [0, -0.09, 0], kalca: [0, -0.3, 0.06], govde: [0.08, 0.28, -0.14], bas: [0.32, -0.05, 0], kolSol: [-0.25, 0, 1.2], kolSag: [0.35, 0, -0.45], onSol: [-0.35, 0, 0], onSag: [-0.85, 0, 0], uySol: [-0.3, 0.12, 0.08], uySag: [0.62, 0, -0.08], baSol: [0.42, 0, 0], baSag: [1.75, 0, 0], aySol: [-0.12, 0, -0.08], aySag: [0.65, 0, 0] });
  POZ.sutK2 = pz({ k: [0, -0.07, 0], kalca: [0, 0.22, 0.08], govde: [0.14, -0.05, -0.16], bas: [0.38, 0, 0], kolSol: [-0.35, 0, 1.35], kolSag: [-0.45, 0, -0.42], onSol: [-0.3, 0, 0], onSag: [-0.95, 0, 0], uySol: [-0.12, 0.1, 0.1], uySag: [-0.42, 0.05, 0.02], baSol: [0.36, 0, 0], baSag: [0.32, 0, 0], aySol: [-0.18, 0, -0.1], aySag: [0.78, 0, 0] });
  POZ.sutK3 = pz({ k: [0, -0.01, 0], kalca: [-0.1, 0.32, 0.05], govde: [-0.1, 0.0, -0.12], bas: [0.12, 0, 0], kolSol: [-0.65, 0, 1.0], kolSag: [-0.35, 0, -0.7], onSol: [-0.45, 0, 0], onSag: [-0.7, 0, 0], uySol: [0.1, 0.05, 0.08], uySag: [-1.2, 0.05, 0.06], baSol: [0.18, 0, 0], baSag: [0.18, 0, 0], aySol: [0.35, 0, -0.08], aySag: [0.6, 0, 0] });
  POZ.sutK4 = pz({ k: [0, -0.04, 0], kalca: [0, 0.12, 0], govde: [0.12, 0, 0], bas: [0.05, 0, 0], kolSol: [-0.2, 0, 0.45], kolSag: [0.1, 0, -0.35], onSol: [-0.5, 0, 0], onSag: [-0.5, 0, 0], uySol: [0.25, 0, 0.06], uySag: [-0.45, 0, -0.04], baSol: [0.45, 0, 0], baSag: [0.35, 0, 0], aySol: [-0.2, 0, -0.06], aySag: [0.1, 0, 0.04] });

  PN.ucusPozu = function (sd, th, yuk, out) {
    out = out || yeniPoz();
    out.set(pz({
      kalca: [-0.12, 0, -sd * th],
      govde: [0.05, sd * 0.1, -sd * 0.12],
      boyun: [0, 0, -sd * 0.1],
      bas: [-0.1, sd * 0.25, -sd * 0.2],
      kolSol: [-0.32 - yuk * 0.2, 0, sd > 0 ? 3.22 : 3.16],
      kolSag: [-0.32 - yuk * 0.2, 0, sd > 0 ? -3.16 : -3.22],
      onSol: [-0.12, 0, 0], onSag: [-0.12, 0, 0],
      uySol: [-0.25 + (sd > 0 ? 0.15 : -0.2), 0, 0.12 + sd * 0.05],
      uySag: [-0.25 + (sd < 0 ? 0.15 : -0.2), 0, -0.12 + sd * 0.05],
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
      kolSol: [-0.45, 0, sd > 0 ? 2.6 : 2.2], kolSag: [-0.45, 0, sd > 0 ? -2.2 : -2.6],
      onSol: [-0.4, 0, 0], onSag: [-0.4, 0, 0],
      uySol: [-0.35, 0, 0.1], uySag: [-0.3, 0, -0.1],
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
