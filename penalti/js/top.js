'use strict';
(function () {
  const T = window.THREE, PN = window.PN;
  const R = 0.11, G = 9.81, KD = 0.0133, KM = 0.0066;
  PN.TOP_R = R;

  function topDokusu() {
    const W = 512, H = 256, c = PN.tuval(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
    const f = (1 + Math.sqrt(5)) / 2, mer = [], nor = [];
    const ekle = function (dizi, x, y, z) { const l = Math.sqrt(x * x + y * y + z * z); dizi.push([x / l, y / l, z / l]); };
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { ekle(mer, 0, a, b * f); ekle(mer, a, b * f, 0); ekle(mer, b * f, 0, a); }); });
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { [-1, 1].forEach(function (cc) { ekle(nor, a, b, cc); }); ekle(nor, 0, a / f, b * f); ekle(nor, a / f, b * f, 0); ekle(nor, b * f, 0, a / f); }); });
    const hp = 1 / 2.32744, hh = 1 / 2.26728;
    for (let j = 0; j < H; j++) {
      const th = (j + 0.5) / H * Math.PI, st = Math.sin(th), ct = Math.cos(th);
      for (let i = 0; i < W; i++) {
        const ph = (i + 0.5) / W * Math.PI * 2;
        const x = -Math.cos(ph) * st, y = ct, z = Math.sin(ph) * st;
        let b1 = -9, b2 = -9, pent = false;
        for (let k = 0; k < 12; k++) { const m = mer[k], v = (m[0] * x + m[1] * y + m[2] * z) * hp; if (v > b1) { b2 = b1; b1 = v; pent = true; } else if (v > b2) b2 = v; }
        for (let k = 0; k < 20; k++) { const m = nor[k], v = (m[0] * x + m[1] * y + m[2] * z) * hh; if (v > b1) { b2 = b1; b1 = v; pent = false; } else if (v > b2) b2 = v; }
        const fark = b1 - b2;
        let r, gg, bb;
        if (pent) { r = 26; gg = 30; bb = 40; } else { r = 246; gg = 246; bb = 240; }
        if (fark < 0.0035) { const k = fark / 0.0035; r = r * k + 120 * (1 - k); gg = gg * k + 124 * (1 - k); bb = bb * k + 130 * (1 - k); }
        const o = (j * W + i) * 4;
        d[o] = r; d[o + 1] = gg; d[o + 2] = bb; d[o + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    const t = PN.doku(c);
    t.anisotropy = PN.maxAni || 1;
    return t;
  }

  PN.Top = function (sahne) {
    const B = {};
    const mesh = new T.Mesh(new T.SphereGeometry(R, 36, 24), new T.MeshStandardMaterial({ map: topDokusu(), roughness: 0.38, metalness: 0 }));
    mesh.castShadow = true;
    sahne.add(mesh);
    B.mesh = mesh;
    B.p = new T.Vector3(0, R, 11); B.v = new T.Vector3(); B.w = new T.Vector3();
    B.ucuyor = false; B.tutuldu = false;
    const KALE = PN.KALE, X = KALE.w, H = KALE.h, PR = KALE.r;
    const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _d = new T.Vector3(), _q = new T.Quaternion();
    const taraf = [0, 0, 0, 0];
    let file = null, kaleci = null, olay = null;
    let kapOnce = [], kapSimdi = [];
    B.baglan = function (f, olayFn) { file = f; olay = olayFn; };
    B.kaleciAyarla = function (k) { kaleci = k; kapOnce = []; kapSimdi = []; };

    B.koy = function (x, y, z) {
      B.p.set(x, y, z); B.v.set(0, 0, 0); B.w.set(0, 0, 0);
      B.ucuyor = false; B.tutuldu = false;
      for (let i = 0; i < 4; i++) taraf[i] = 0;
      mesh.position.copy(B.p);
    };
    B.at = function (v, w) {
      B.v.copy(v); B.w.copy(w || _a.set(0, 0, 0));
      B.ucuyor = true; B.tutuldu = false;
      B.temasKaleci = false; B.temasDirek = false; B.temasFile = false;
      for (let i = 0; i < 4; i++) taraf[i] = 0;
    };

    function ivme(p, v, w, out) {
      const s = v.length();
      out.set(0, -G, 0).addScaledVector(v, -KD * s);
      out.x += KM * (w.y * v.z - w.z * v.y);
      out.y += KM * (w.z * v.x - w.x * v.z);
      out.z += KM * (w.x * v.y - w.y * v.x);
      return out;
    }
    const _p = new T.Vector3(), _v = new T.Vector3(), _w = new T.Vector3(), _i = new T.Vector3();
    function zemin(p, v, w, h) {
      w.multiplyScalar(Math.exp(-0.4 * h));
      if (p.y >= R) return;
      p.y = R;
      if (v.y < -0.6) { v.y = -v.y * 0.52; v.x *= 0.86; v.z *= 0.86; w.multiplyScalar(0.6); return; }
      v.y = 0;
      const yv = Math.sqrt(v.x * v.x + v.z * v.z);
      if (yv > 1e-4) { const k = Math.max(0, yv - 1.6 * h) / yv; v.x *= k; v.z *= k; }
      w.set(v.z / R, w.y * Math.exp(-4.85 * h), -v.x / R);
    }
    function gecis(bas, v0, w, z, out) {
      const dt = 1 / 120;
      _p.copy(bas); _v.copy(v0); _w.copy(w);
      for (let k = 0; k < 400; k++) {
        const pz = _p.z;
        ivme(_p, _v, _w, _i);
        _v.addScaledVector(_i, dt); _p.addScaledVector(_v, dt);
        zemin(_p, _v, _w, dt);
        if (_p.z <= z && pz > z) { const f = (pz - z) / (pz - _p.z); return out.set(_p.x - _v.x * dt * (1 - f), _p.y - _v.y * dt * (1 - f), z); }
      }
      return null;
    }
    B.coz = function (bas, hedef, hiz, w) {
      const nis = new T.Vector3(hedef.x, hedef.y, hedef.z), dir = new T.Vector3(), gec = new T.Vector3();
      for (let it = 0; it < 14; it++) {
        dir.subVectors(nis, bas).normalize();
        if (!gecis(bas, _c.copy(dir).multiplyScalar(hiz), w, hedef.z, gec)) { nis.y += 0.6; continue; }
        nis.x += hedef.x - gec.x; nis.y += hedef.y - gec.y;
        if (Math.abs(hedef.x - gec.x) + Math.abs(hedef.y - gec.y) < 0.004) break;
      }
      return dir.multiplyScalar(hiz);
    };
    B.cozYer = function (bas, hx, hiz, w, vy) {
      const v = new T.Vector3(), gec = new T.Vector3(), yh = Math.sqrt(Math.max(1, hiz * hiz - vy * vy));
      let nx = hx;
      for (let it = 0; it < 14; it++) {
        const dx = nx - bas.x, dz = -bas.z, L = Math.sqrt(dx * dx + dz * dz);
        v.set(dx / L * yh, vy, dz / L * yh);
        if (!gecis(bas, v, w, 0, gec)) break;
        nx += hx - gec.x;
        if (Math.abs(hx - gec.x) < 0.004) break;
      }
      return v;
    };
    B.tahmin = function (z, maxT) {
      _p.copy(B.p); _v.copy(B.v); _w.copy(B.w);
      const dt = 1 / 120;
      let t = 0;
      for (let k = 0; k < (maxT || 2) * 120; k++) {
        const pz = _p.z;
        ivme(_p, _v, _w, _i);
        _v.addScaledVector(_i, dt); _p.addScaledVector(_v, dt); t += dt;
        zemin(_p, _v, _w, dt);
        if (_p.z <= z && pz > z) return { x: _p.x, y: _p.y, t: t };
      }
      return null;
    };

    function silindir(ax, ay, az, bx, by, bz, r, tur) {
      _a.set(ax, ay, az); _b.set(bx, by, bz);
      _c.subVectors(_b, _a);
      const L2 = _c.lengthSq();
      let t = _d.subVectors(B.p, _a).dot(_c) / L2; t = t < 0 ? 0 : (t > 1 ? 1 : t);
      _d.copy(_a).addScaledVector(_c, t);
      const dx = B.p.x - _d.x, dy = B.p.y - _d.y, dz = B.p.z - _d.z, dd = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dd >= R + r || dd < 1e-6) return false;
      const nx = dx / dd, ny = dy / dd, nz = dz / dd;
      const vn = B.v.x * nx + B.v.y * ny + B.v.z * nz;
      B.p.x = _d.x + nx * (R + r); B.p.y = _d.y + ny * (R + r); B.p.z = _d.z + nz * (R + r);
      if (vn < 0) {
        const e = 0.62;
        B.v.x -= (1 + e) * vn * nx; B.v.y -= (1 + e) * vn * ny; B.v.z -= (1 + e) * vn * nz;
        B.v.multiplyScalar(0.92);
        B.w.multiplyScalar(0.5);
        B.temasDirek = true;
        if (olay) olay(tur, -vn);
      }
      return true;
    }

    function fileTemas(dt) {
      if (!file) return;
      const p = B.p;
      for (let i = 0; i < 4; i++) {
        const y = file.yuzeyler[i], n = y.n;
        const s = (p.x - y.a.x) * n.x + (p.y - y.a.y) * n.y + (p.z - y.a.z) * n.z;
        let icinde = false, su = 0, sv = 0;
        if (i === 0) { icinde = Math.abs(p.x) < X + R && p.z < KALE.cizgi + R && p.z > KALE.ustArkaZ - R; su = p.x + X; sv = (KALE.cizgi - p.z) / (KALE.cizgi - KALE.ustArkaZ) * y.vL; }
        else if (i === 1) { icinde = Math.abs(p.x) < X + R && p.y > -R && p.y < KALE.ustArkaY + R; su = p.x + X; sv = (KALE.ustArkaY - p.y) / KALE.ustArkaY * y.vL; }
        else { icinde = p.z < KALE.cizgi + R && p.y > -R && p.y < PN.kaleCati(p.z) + R && p.z > PN.kaleArka(p.y) - R; const zb = PN.kaleArka(p.y); su = (KALE.cizgi - p.z) / Math.max(0.2, KALE.cizgi - zb) * y.uL; sv = (H - p.y) / H * y.vL; }
        if (Math.abs(s) > R * 3) { taraf[i] = s < 0 ? -1 : 1; if (y.temas) file.birak(i); continue; }
        if (!icinde) { if (y.temas) file.birak(i); continue; }
        if (taraf[i] === 0) taraf[i] = s < 0 ? -1 : 1;
        const tf = taraf[i], del = R - tf * s;
        if (del > 0) {
          const vn = B.v.x * n.x + B.v.y * n.y + B.v.z * n.z;
          const k = 4000 * del - 70 * (vn * tf);
          B.v.x += tf * n.x * k * dt; B.v.y += tf * n.y * k * dt; B.v.z += tf * n.z * k * dt;
          const vt = Math.exp(-7 * dt);
          const vn2 = B.v.x * n.x + B.v.y * n.y + B.v.z * n.z;
          B.v.x = (B.v.x - vn2 * n.x) * vt + vn2 * n.x; B.v.y = (B.v.y - vn2 * n.y) * vt + vn2 * n.y; B.v.z = (B.v.z - vn2 * n.z) * vt + vn2 * n.z;
          B.w.multiplyScalar(Math.exp(-5 * dt));
          file.temas(i, su, sv, Math.max(0, del - 0.02) * (tf < 0 ? 1 : -1), 0);
          if (!B.temasFile && olay && tf < 0) olay('file', Math.abs(vn));
          if (tf < 0) B.temasFile = true;
        } else if (y.temas) file.birak(i);
      }
    }

    function kaleciTemas(f) {
      if (!kaleci || !kapSimdi.length || B.tutuldu) return;
      for (let i = 0; i < kapSimdi.length; i++) {
        const k1 = kapSimdi[i], k0 = kapOnce[i] || k1;
        _a.lerpVectors(k0.a, k1.a, f); _b.lerpVectors(k0.b, k1.b, f);
        _c.subVectors(_b, _a);
        const L2 = Math.max(1e-8, _c.lengthSq());
        let t = _d.subVectors(B.p, _a).dot(_c) / L2; t = t < 0 ? 0 : (t > 1 ? 1 : t);
        _d.copy(_a).addScaledVector(_c, t);
        const dx = B.p.x - _d.x, dy = B.p.y - _d.y, dz = B.p.z - _d.z, dd = Math.sqrt(dx * dx + dy * dy + dz * dz), rr = R + k1.r;
        if (dd >= rr) continue;
        let nx = dd > 1e-6 ? dx / dd : 0, ny = dd > 1e-6 ? dy / dd : 0, nz = dd > 1e-6 ? dz / dd : 1;
        _i.set((k1.a.x - k0.a.x + k1.b.x - k0.b.x) * 0.5, (k1.a.y - k0.a.y + k1.b.y - k0.b.y) * 0.5, (k1.a.z - k0.a.z + k1.b.z - k0.b.z) * 0.5).multiplyScalar(1 / Math.max(1e-3, kaleci.dt || 1 / 60));
        const rx = B.v.x - _i.x, ry = B.v.y - _i.y, rz = B.v.z - _i.z;
        let vn = rx * nx + ry * ny + rz * nz;
        B.p.set(_d.x + nx * rr, _d.y + ny * rr, _d.z + nz * rr);
        if (vn >= 0) continue;
        if (k1.tur === 'el' && nz > -0.2) { const ln = 1 / Math.hypot(nx * 0.5, ny * 0.5, nz * 0.5 + 0.5); nx *= 0.5 * ln; ny *= 0.5 * ln; nz = (nz * 0.5 + 0.5) * ln; vn = rx * nx + ry * ny + rz * nz; if (vn >= 0) continue; }
        const hiz = Math.sqrt(rx * rx + ry * ry + rz * rz);
        if (kaleci.tutabilir && kaleci.tutabilir(k1.tur, hiz)) {
          B.tutuldu = true; B.temasKaleci = true; B.ucuyor = false;
          B.v.set(0, 0, 0); B.w.set(0, 0, 0);
          if (olay) olay('tut', hiz);
          return;
        }
        const e = k1.tur === 'el' ? 0.32 : 0.45;
        let vx = rx - (1 + e) * vn * nx, vy = ry - (1 + e) * vn * ny, vz = rz - (1 + e) * vn * nz;
        const tn = vx * nx + vy * ny + vz * nz;
        vx = (vx - tn * nx) * 0.75 + tn * nx; vy = (vy - tn * ny) * 0.75 + tn * ny; vz = (vz - tn * nz) * 0.75 + tn * nz;
        B.v.set(vx + _i.x * 0.6, vy + _i.y * 0.6, vz + _i.z * 0.6);
        B.w.multiplyScalar(0.3);
        B.w.x += (Math.random() - 0.5) * 30; B.w.z += (Math.random() - 0.5) * 30;
        if (!B.temasKaleci && olay) olay('kaleci', hiz);
        B.temasKaleci = true;
      }
    }

    B.kaleciGuncelle = function () {
      if (!kaleci) return;
      const k = kaleci.kapsuller();
      if (kapSimdi.length !== k.length) {
        kapOnce = k.map(function (c) { return { a: c.a.clone(), b: c.b.clone(), r: c.r, tur: c.tur }; });
        kapSimdi = k.map(function (c) { return { a: c.a.clone(), b: c.b.clone(), r: c.r, tur: c.tur }; });
        return;
      }
      for (let i = 0; i < k.length; i++) {
        kapOnce[i].a.copy(kapSimdi[i].a); kapOnce[i].b.copy(kapSimdi[i].b);
        kapSimdi[i].a.copy(k[i].a); kapSimdi[i].b.copy(k[i].b);
      }
    };

    B.adim = function (dt) {
      if (!B.ucuyor) return;
      const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
      for (let s = 0; s < n; s++) {
        ivme(B.p, B.v, B.w, _i);
        B.v.addScaledVector(_i, h);
        B.p.addScaledVector(B.v, h);
        if (olay && B.p.y < R && B.v.y < -2) olay('yer', -B.v.y);
        zemin(B.p, B.v, B.w, h);
        const z = B.p.z;
        if (z < 0.4 && z > -0.5) {
          silindir(-(X + PR), 0, 0, -(X + PR), H + PR, 0, PR, 'direk');
          silindir(X + PR, 0, 0, X + PR, H + PR, 0, PR, 'direk');
          silindir(-(X + PR * 2), H + PR, 0, X + PR * 2, H + PR, 0, PR, 'ust');
        }
        if (z < 0.1) fileTemas(h);
        if (z < 1.5 && !B.tutuldu) kaleciTemas((s + 1) / n);
        if (B.tutuldu) break;
        if (B.p.z < -4.8 + R + 0.07 && B.p.z > -5.2 && B.p.y < 1.0 && B.v.z < 0) { B.v.z = -B.v.z * 0.35; B.v.x *= 0.7; if (olay) olay('pano', Math.abs(B.v.z)); }
        if (B.p.z < -7.72 && B.v.z < 0) {
          if (B.p.y < 1.5 + R && B.p.z > -8.05) { B.p.z = -7.72; B.v.z = -B.v.z * 0.35; B.v.x *= 0.7; if (olay) olay('pano', Math.abs(B.v.z)); }
          else { const ys = 1.5 + Math.max(0, -8 - B.p.z) * 0.5; if (B.p.y < ys + R) { B.p.y = ys + R; B.v.set(0, 0, 0); B.w.set(0, 0, 0); B.ucuyor = false; break; } }
        }
      }
      if (B.v.lengthSq() < 0.0004 && B.p.y <= R + 1e-3) { B.v.set(0, 0, 0); B.ucuyor = false; }
    };

    B.ciz = function (dt) {
      mesh.position.copy(B.p);
      const wl = B.w.length();
      if (wl > 1e-4) { _q.setFromAxisAngle(_a.copy(B.w).multiplyScalar(1 / wl), wl * dt); mesh.quaternion.premultiply(_q); }
    };
    return B;
  };
})();
