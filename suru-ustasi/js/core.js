'use strict';
(function (root) {
  const GY = 88, CY = 10, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sdBox(px, py, x, y, w, h) {
    const hw = w * 0.5, hh = h * 0.5, dx = Math.abs(px - x - hw) - hw, dy = Math.abs(py - y - hh) - hh;
    const ox = dx > 0 ? dx : 0, oy = dy > 0 ? dy : 0, m = dx > dy ? dx : dy;
    return Math.sqrt(ox * ox + oy * oy) + (m < 0 ? m : 0);
  }
  function sdSeg(px, py, x1, y1, x2, y2, r) {
    const ax = px - x1, ay = py - y1, bx = x2 - x1, by = y2 - y1, l = bx * bx + by * by;
    let h = l > 0 ? (ax * bx + ay * by) / l : 0;
    h = h < 0 ? 0 : h > 1 ? 1 : h;
    const dx = ax - bx * h, dy = ay - by * h;
    return Math.sqrt(dx * dx + dy * dy) - r;
  }
  function sdTri(px, py, ax, ay, bx, by, cx, cy) {
    const e0x = bx - ax, e0y = by - ay, e1x = cx - bx, e1y = cy - by, e2x = ax - cx, e2y = ay - cy;
    const v0x = px - ax, v0y = py - ay, v1x = px - bx, v1y = py - by, v2x = px - cx, v2y = py - cy;
    const h0 = clamp((v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y), 0, 1);
    const h1 = clamp((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y), 0, 1);
    const h2 = clamp((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y), 0, 1);
    const q0x = v0x - e0x * h0, q0y = v0y - e0y * h0, q1x = v1x - e1x * h1, q1y = v1y - e1y * h1, q2x = v2x - e2x * h2, q2y = v2y - e2y * h2;
    const s = e0x * e2y - e0y * e2x > 0 ? 1 : -1;
    const d = Math.min(q0x * q0x + q0y * q0y, q1x * q1x + q1y * q1y, q2x * q2x + q2y * q2y);
    const g = Math.min(s * (v0x * e0y - v0y * e0x), s * (v1x * e1y - v1y * e1x), s * (v2x * e2y - v2y * e2x));
    return g > 0 ? -Math.sqrt(d) : Math.sqrt(d);
  }
  function sdObs(o, px, py) {
    const lx = px - o.cx, ly = py - o.cy, sh = o.sh;
    let d = 1e9;
    for (let i = 0; i < sh.length; i++) {
      const s = sh[i];
      let e;
      if (s.t === 'r') e = sdBox(lx, ly, s.x, s.y, s.w, s.h);
      else if (s.t === 'c') { const dx = lx - s.x, dy = ly - s.y; e = Math.sqrt(dx * dx + dy * dy) - s.r; }
      else if (s.t === 's') e = sdSeg(lx, ly, s.a, s.b, s.c, s.d, s.r);
      else e = sdTri(lx, ly, s.a, s.b, s.c, s.d, s.e, s.f);
      if (e < d) d = e;
    }
    if (o.bl) {
      const B = o.bl;
      for (let k = 0; k < B.n; k++) {
        const a = o.ang + k * TAU / B.n, e = sdSeg(lx, ly, B.x, B.y, B.x + Math.cos(a) * B.R, B.y + Math.sin(a) * B.R, B.r);
        if (e < d) d = e;
      }
    }
    return d;
  }
  function place(o, t, vr) {
    const m = o.m;
    if (m) {
      o.cx = o.x + (m.vx ? m.vx * (t - (o.x - 18) / vr) : 0) + (m.ax ? m.ax * Math.sin(TAU * t / m.px + m.ph) : 0);
      o.cy = o.y + (m.ay ? m.ay * Math.sin(TAU * t / m.py + m.ph) : 0);
    }
    if (o.bl) o.ang = o.w * t + o.ph;
  }
  function bbOf(o) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const ext = (a, b, c, d) => { if (a < x0) x0 = a; if (b < y0) y0 = b; if (c > x1) x1 = c; if (d > y1) y1 = d; };
    for (const s of o.sh) {
      if (s.t === 'r') ext(s.x, s.y, s.x + s.w, s.y + s.h);
      else if (s.t === 'c') ext(s.x - s.r, s.y - s.r, s.x + s.r, s.y + s.r);
      else if (s.t === 's') ext(Math.min(s.a, s.c) - s.r, Math.min(s.b, s.d) - s.r, Math.max(s.a, s.c) + s.r, Math.max(s.b, s.d) + s.r);
      else ext(Math.min(s.a, s.c, s.e), Math.min(s.b, s.d, s.f), Math.max(s.a, s.c, s.e), Math.max(s.b, s.d, s.f));
    }
    if (o.bl) { const B = o.bl; ext(B.x - B.R - B.r, B.y - B.R - B.r, B.x + B.R + B.r, B.y + B.R + B.r); }
    if (o.m) { x0 -= o.m.ax || 0; x1 += o.m.ax || 0; y0 -= o.m.ay || 0; y1 += o.m.ay || 0; }
    return [x0, y0, x1, y1];
  }
  function mk(k, x, y, sh, ex) {
    const o = { k, x, y, sh, bl: null, m: null, g: 0, cx: x, cy: y, ang: 0, w: 0, ph: 0 };
    if (ex) Object.assign(o, ex);
    o.bb = bbOf(o);
    return o;
  }

  const OB = {
    poplar: (x, h, r) => mk('poplar', x, GY, [{ t: 's', a: 0, b: -h + r * 1.05, c: 0, d: -h * 0.24, r: r * 0.9 }, { t: 'r', x: -0.45, y: -h * 0.26, w: 0.9, h: h * 0.26 }], { g: 1, h, r }),
    tree: (x, h, r) => mk('tree', x, GY, [{ t: 'c', x: 0, y: -h + r, r: r * 0.92 }, { t: 'c', x: -r * 0.62, y: -h + r * 1.45, r: r * 0.66 }, { t: 'c', x: r * 0.6, y: -h + r * 1.4, r: r * 0.7 }, { t: 'r', x: -0.7, y: -h + r * 1.7, w: 1.4, h: Math.max(1, h - r * 1.7) }], { g: 1, h, r }),
    pole: (x, h) => mk('pole', x, GY, [{ t: 'r', x: -0.5, y: -h, w: 1, h }, { t: 'r', x: -2.3, y: -h + 1.1, w: 4.6, h: 0.7 }], { g: 1, h }),
    house: (x, w, hb, hr) => mk('house', x, GY, [{ t: 'r', x: 0, y: -hb, w, h: hb }, { t: 'v', a: -1, b: -hb, c: w + 1, d: -hb, e: w / 2, f: -hb - hr }, { t: 'r', x: w * 0.68, y: -hb - hr * 0.95, w: 1.6, h: hr * 0.7 }], { g: 1, w, hb, hr }),
    turbine: (x, h, R, w, ph) => mk('turbine', x, GY, [{ t: 'r', x: -0.65, y: -h, w: 1.3, h }, { t: 'r', x: -1.1, y: -h - 0.9, w: 3.4, h: 1.8 }], { g: 1, h, R, w, ph, bl: { x: -1.5, y: -h, R, r: 0.6, n: 3 } }),
    hay: (x, r) => mk('hay', x, GY, [{ t: 'c', x: 0, y: -r * 0.6, r: r * 0.95 }], { g: 1, r }),
    kite: (x, y, ph, col) => mk('kite', x, y, [{ t: 'v', a: -2, b: 0, c: 2, d: 0, e: 0, f: -2.6 }, { t: 'v', a: -2, b: 0, c: 2, d: 0, e: 0, f: 3.4 }], { col, m: { vx: 0, ax: 1.8, px: 4.4, ay: 2.4, py: 3.3, ph } }),
    reeds: (x, w, h, s) => mk('reeds', x, GY, [{ t: 'r', x: 0, y: -h * 0.72, w, h: h * 0.72 + 1 }], { g: 1, w, h, s }),
    light: (x, h) => mk('light', x, GY, [{ t: 'c', x: 0, y: 2.6, r: 6.5 }, { t: 'v', a: -2.7, b: -0.5, c: 2.7, d: -0.5, e: 1.8, f: -h }, { t: 'v', a: -2.7, b: -0.5, c: 1.8, d: -h, e: -1.8, f: -h }, { t: 'r', x: -3, y: -h - 0.8, w: 6, h: 0.9 }, { t: 'r', x: -2, y: -h - 4.4, w: 4, h: 3.8 }, { t: 'v', a: -2.8, b: -h - 4.4, c: 2.8, d: -h - 4.4, e: 0, f: -h - 7.4 }], { g: 1, h }),
    boat: (x, hm, vx, ph) => mk('boat', x, GY, [{ t: 'r', x: -6.5, y: -2.4, w: 13, h: 2.6 }, { t: 'r', x: -0.35, y: -hm, w: 0.7, h: hm }, { t: 'v', a: 0.5, b: -hm + 1, c: 0.5, d: -3.6, e: hm * 0.2 + 3, f: -3.6 }, { t: 'v', a: -0.5, b: -hm + 3, c: -0.5, d: -3.6, e: -hm * 0.16 - 2, f: -3.6 }], { g: 1, hm, m: { vx, ax: 0, px: 1, ay: 0.35, py: 2.4, ph } }),
    heron: (x, y, vx, ph) => mk('heron', x, y, [{ t: 'c', x: 0, y: 0, r: 1.5 }, { t: 's', a: -3.2, b: -0.4, c: 3.2, d: -0.4, r: 0.55 }], { m: { vx, ax: 0, px: 1, ay: 2.2, py: 3.2, ph } }),
    pines: (x, w, pts) => mk('pines', x, GY, [{ t: 'r', x: 0, y: -2.2, w, h: 3 }].concat(pts.map((p) => ({ t: 'v', a: p[0] - p[2] / 2, b: -1.5, c: p[0] + p[2] / 2, d: -1.5, e: p[0], f: -p[1] }))), { g: 1, w, pts }),
    dock: (x, w) => {
      const sh = [{ t: 'r', x: 0, y: -4.4, w, h: 1.2 }, { t: 'r', x: w - 8, y: -9.2, w: 7, h: 4.9 }, { t: 'v', a: w - 8.8, b: -9.2, c: w + 0.2, d: -9.2, e: w - 4.5, f: -12 }];
      for (let px = 2; px < w - 9; px += 5) sh.push({ t: 'r', x: px - 0.3, y: -6.4, w: 0.6, h: 2.2 });
      return mk('dock', x, GY, sh, { g: 1, w });
    },
    chim: (x, h, w) => { const tw = w * 0.3; return mk('chim', x, GY, [{ t: 'v', a: -w / 2, b: 0.5, c: w / 2, d: 0.5, e: tw / 2, f: -h + 2.2 }, { t: 'v', a: -w / 2, b: 0.5, c: tw / 2, d: -h + 2.2, e: -tw / 2, f: -h + 2.2 }, { t: 'c', x: 0, y: -h + 1.4, r: Math.max(1.5, w * 0.24) }], { g: 1, h, w }); },
    mesa: (x, w, h) => mk('mesa', x, GY, [{ t: 'v', a: 0, b: 0.5, c: w, d: 0.5, e: w * 0.88, f: -h }, { t: 'v', a: 0, b: 0.5, c: w * 0.88, d: -h, e: w * 0.12, f: -h }], { g: 1, w, h }),
    balloon: (x, y, r, ay, py, ph, col) => mk('balloon', x, y, [{ t: 'c', x: 0, y: 0, r: r * 0.96 }, { t: 'v', a: -r * 0.8, b: r * 0.45, c: r * 0.8, d: r * 0.45, e: 0, f: r * 1.4 }, { t: 'r', x: -1.5, y: r * 1.72, w: 3, h: 2.3 }], { r, col, m: { vx: 0, ax: 0, px: 1, ay, py, ph } }),
    lowbridge: (x, len, hb, R) => {
      const sh = [{ t: 'r', x: 0, y: -hb, w: len, h: 2.4 }], lamps = [];
      for (let px = 6; px < len - 3; px += 10 + R() * 3) { lamps.push(px); sh.push({ t: 'r', x: px - 0.3, y: -hb - 7.4, w: 0.6, h: 7.4 }); sh.push({ t: 'c', x: px, y: -hb - 7.6, r: 0.8 }); }
      for (let px = 8; px < len - 4; px += 18) sh.push({ t: 'r', x: px - 1.4, y: -hb + 2.4, w: 2.8, h: hb - 2.4 });
      return mk('lowbridge', x, GY, sh, { g: 1, len, hb, lamps });
    },
    ferry: (x, vx, ph) => mk('ferry', x, GY, [{ t: 'r', x: -9.5, y: -3.2, w: 19, h: 3.4 }, { t: 'r', x: -6, y: -6.6, w: 11, h: 3.5 }, { t: 'r', x: 1.4, y: -9.6, w: 2, h: 3.2 }], { g: 1, dir: vx < 0 ? -1 : 1, m: { vx, ax: 0, px: 1, ay: 0.3, py: 2.8, ph } }),
    gull: (x, y, vx, ph) => mk('gull', x, y, [{ t: 'c', x: 0, y: 0, r: 1 }, { t: 's', a: -2.4, b: -0.6, c: 2.4, d: -0.6, r: 0.4 }], { m: { vx, ax: 0, px: 1, ay: 2.8, py: 2.4, ph } }),
    tower: (x, h, w) => mk('tower', x, GY, [{ t: 'r', x: -w / 2 - 2.5, y: -2, w: w + 5, h: 3 }, { t: 'r', x: -w / 2, y: -h, w, h }, { t: 'v', a: -w / 2 - 0.8, b: -h, c: w / 2 + 0.8, d: -h, e: 0, f: -h - w * 1.1 }], { g: 1, h, w }),
    ship: (x, vx, hc, R) => {
      const sh = [{ t: 'r', x: -17, y: -4.6, w: 34, h: 4.8 }, { t: 'r', x: 9, y: -10, w: 6, h: 5.6 }], cs = [];
      for (let k = 0; k < 4; k++) { const ch = 2.2 * (1 + Math.floor(R() * 3)); cs.push(ch); sh.push({ t: 'r', x: -14 + k * 5.5, y: -4.6 - ch, w: 5.2, h: ch }); }
      sh.push({ t: 'r', x: -16, y: -4.6 - hc, w: 1.2, h: hc });
      sh.push({ t: 's', a: -15.4, b: -3.6 - hc, c: -4, d: -0.6 - hc, r: 0.45 });
      return mk('ship', x, GY, sh, { g: 1, cs, hc, m: { vx, ax: 0, px: 1, ay: 0.2, py: 3.4, ph: 0 } });
    },
  };

  function cand(L, att, x1, y1, x2, y2, sag, cap) {
    L.cand.push({ att, x1, y1, x2, y2, sag, cap, wx: (att ? att.x : 0) + (x1 + x2) / 2, used: false });
  }

  function pPoplars(L, x, P) {
    const R = P.R, n = 1 + Math.floor(R() * (2 + P.D * 2.5));
    let cx = x;
    for (let k = 0; k < n; k++) {
      const h = Math.min(P.maxH, 20 + R() * (P.maxH - 14)), r = 2.1 + R() * 1.1;
      L.obs.push(OB.poplar(cx, h, r));
      if (R() < 0.3) cand(L, null, cx - 0.5, GY - h - 0.1, cx + 0.5, GY - h - 0.1, 0, 2);
      cx += 6 + R() * 7;
    }
    return cx - x;
  }
  function pTrees(L, x, P) {
    const R = P.R, n = 1 + Math.floor(R() * 2.4);
    let cx = x;
    for (let k = 0; k < n; k++) {
      const r = 4.2 + R() * 2.6, h = Math.min(P.maxH, 13 + r + R() * 18);
      L.obs.push(OB.tree(cx + r, h, r));
      if (R() < 0.45) cand(L, null, cx + r * 0.5, GY - h + r * 0.3, cx + r * 1.5, GY - h + r * 0.3, -r * 0.42, 3);
      cx += r * 2 + 3 + R() * 6;
    }
    return cx - x;
  }
  function pPoles(L, x, P) {
    const R = P.R, n = 3 + Math.floor(R() * 2.5), h = Math.min(P.maxH, 26 + R() * 9), sp = 20 + R() * 6;
    let ph = 0;
    for (let k = 0; k < n; k++) {
      const px = x + k * sp, hh = h + (R() - 0.5) * 2;
      L.obs.push(OB.pole(px, hh));
      if (k > 0) {
        const qx = px - sp, a = { x1: qx + 2, y1: GY - ph + 1, x2: px + 2, y2: GY - hh + 1, sag: 3 + R() * 1.4 };
        L.wires.push(a);
        L.wires.push({ x1: qx - 2, y1: GY - ph + 1, x2: px - 2, y2: GY - hh + 1, sag: a.sag + 0.5 });
        cand(L, null, a.x1, a.y1, a.x2, a.y2, a.sag, 7);
      }
      ph = hh;
    }
    return (n - 1) * sp + 3;
  }
  function pHouse(L, x, P) {
    const R = P.R, w = 13 + R() * 5, hb = 7 + R() * 2.5, hr = 5 + R() * 2.5;
    L.obs.push(OB.house(x, w, hb, hr));
    cand(L, null, x + w * 0.16, GY - hb - hr * 0.32 - 0.9, x + w * 0.46, GY - hb - hr * 0.92 - 0.9, 0, 4);
    let cx = x + w + 3;
    if (R() < 0.55) { const r = 4 + R() * 2; L.obs.push(OB.tree(cx + r, Math.min(P.maxH, 14 + R() * 10), r)); cx += r * 2 + 2; }
    if (R() < 0.4) { const bw = 11 + R() * 4, br = 5 + R() * 2, bh = Math.min(10 + R() * 3, P.maxH - br); L.obs.push(OB.house(cx + 2, bw, bh, br)); cx += bw + 4; }
    return cx - x;
  }
  function pKites(L, x, P) {
    const R = P.R, n = 1 + (R() < 0.35 + P.D * 0.4 ? 1 : 0);
    let cx = x;
    for (let k = 0; k < n; k++) {
      const y = clamp(CY + 6 + R() * 18, CY + 5, GY - P.gap - 7);
      L.obs.push(OB.kite(cx, y, R() * TAU, Math.floor(R() * 5)));
      cx += 14 + R() * 10;
    }
    return cx - x;
  }
  function pTurbines(L, x, P) {
    const R = P.R, n = 1 + (R() < 0.3 + P.D * 0.5 ? 1 : 0);
    let cx = x;
    for (let k = 0; k < n; k++) {
      const Rb = 10.5 + R() * 4, h = clamp(26 + R() * 18, 18, GY - CY - P.gap * 0.72 - Rb), w = (0.55 + R() * 0.5) * (R() < 0.5 ? 1 : -1);
      L.obs.push(OB.turbine(cx + Rb, h, Rb, w, R() * TAU));
      cx += Rb * 2 + 6 + R() * 8;
    }
    return cx - x;
  }
  function pHay(L, x, P) {
    const R = P.R, n = 2 + Math.floor(R() * 2.5);
    let cx = x;
    for (let k = 0; k < n; k++) {
      const r = 2.4 + R() * 1.2;
      L.obs.push(OB.hay(cx + r, r));
      if (R() < 0.35) cand(L, null, cx + r - 0.6, GY - r * 1.55 - 0.1, cx + r + 0.6, GY - r * 1.55 - 0.1, 0, 2);
      cx += r * 2 + 3 + R() * 5;
    }
    return cx - x;
  }
  function pReeds(L, x, P) {
    const R = P.R, n = 1 + Math.floor(R() * 2.6);
    let cx = x;
    for (let k = 0; k < n; k++) {
      const w = 4.5 + R() * 4, h = 8 + R() * 8;
      L.obs.push(OB.reeds(cx, w, h, Math.floor(R() * 1e6)));
      if (R() < 0.5) cand(L, null, cx + w * 0.2, GY - h * 0.86, cx + w * 0.8, GY - h * 0.86, -0.6, 4);
      cx += w + 3 + R() * 7;
    }
    return cx - x;
  }
  function pLight(L, x, P) {
    const R = P.R, h = clamp(32 + R() * 18, 24, P.maxH - 7);
    L.obs.push(OB.light(x + 7, h));
    if (R() < 0.5) cand(L, null, x + 6.6, GY - h - 7.5, x + 7.4, GY - h - 7.5, 0, 2);
    return 15;
  }
  function pBoat(L, x, P) {
    const R = P.R, n = 1 + (R() < 0.3 + 0.3 * P.D ? 1 : 0);
    let cx = x;
    for (let k = 0; k < n; k++) {
      const hm = clamp(20 + R() * 14, 16, P.maxH), o = OB.boat(cx + 8, hm, (R() - 0.5) * 5, R() * TAU);
      L.obs.push(o);
      if (R() < 0.55) cand(L, o, -0.5, -hm - 0.1, 0.5, -hm - 0.1, 0, 2);
      cx += 22 + R() * 10;
    }
    return cx - x;
  }
  function pPines(L, x, P) {
    const R = P.R, n = 2 + Math.floor(R() * 2.5), pts = [];
    let cx = 4;
    for (let k = 0; k < n; k++) { const h = clamp(14 + R() * 22, 10, P.maxH), w = 4 + h * 0.18; pts.push([cx, h, w]); cx += w * 0.9 + R() * 3; }
    L.obs.push(OB.pines(x, cx + 4, pts));
    const tp = pts[Math.floor(R() * pts.length)];
    if (R() < 0.45) cand(L, null, x + tp[0] - 0.3, GY - tp[1] - 0.1, x + tp[0] + 0.3, GY - tp[1] - 0.1, 0, 2);
    return cx + 8;
  }
  function pGust(L, x, P) {
    const R = P.R, w = 30 + R() * 16, fy = (R() < 0.5 ? -1 : 1) * (26 + 18 * P.D);
    L.gusts.push({ x0: x, x1: x + w, fy });
    if (fy > 0 && R() < 0.6) L.obs.push(OB.reeds(x + w * 0.4, 6, 9 + R() * 4, Math.floor(R() * 1e6)));
    return w;
  }
  function pHerons(L, x, P) {
    const R = P.R, n = 2 + Math.floor(R() * 2.5), y0 = CY + 8 + R() * 22;
    let cx = x;
    for (let k = 0; k < n; k++) {
      L.obs.push(OB.heron(cx, clamp(y0 + (R() - 0.5) * 10, CY + 5, GY - P.gap - 2), -(2.5 + R() * 2.5), R() * TAU));
      cx += 9 + R() * 9;
    }
    return cx - x;
  }
  function pDock(L, x, P) {
    const R = P.R, w = 22 + R() * 12;
    L.obs.push(OB.dock(x, w));
    cand(L, null, x + w - 8.2, GY - 9.9, x + w - 5, GY - 11.9, 0, 3);
    return w + 3;
  }
  function pChims(L, x, P) {
    const R = P.R, n = 2 + Math.floor(R() * 2.6);
    let cx = x;
    for (let k = 0; k < n; k++) {
      const h = clamp(16 + R() * (P.maxH - 12), 14, P.maxH), w = 7 + R() * 5, rr = Math.max(1.5, w * 0.24);
      L.obs.push(OB.chim(cx + w / 2, h, w));
      if (R() < 0.35) cand(L, null, cx + w / 2 - 0.6, GY - h + 1.4 - rr - 0.1, cx + w / 2 + 0.6, GY - h + 1.4 - rr - 0.1, 0, 2);
      cx += w * (0.55 + R() * 0.45);
    }
    return cx - x + 4;
  }
  function pMesa(L, x, P) {
    const R = P.R, w = 20 + R() * 16, h = clamp(12 + R() * 16, 10, P.maxH - 8);
    L.obs.push(OB.mesa(x, w, h));
    if (R() < 0.6) cand(L, null, x + w * 0.2, GY - h - 0.1, x + w * 0.8, GY - h - 0.1, 0, 6);
    return w;
  }
  function balloonY(P, r, ay, low, R) {
    const lo = r * 1.72 + 2.3 + ay;
    if (low) { const a = CY + P.gap + r + ay, b = GY - lo - 3; return a + R() * Math.max(0, b - a); }
    const a = CY + r + ay + 1, b = GY - P.gap - lo;
    return a + R() * Math.max(0, b - a);
  }
  function pBalloons(L, x, P) {
    const R = P.R, n = 1 + Math.floor(R() * (1.6 + P.D * 1.4));
    let cx = x;
    for (let k = 0; k < n; k++) {
      const r = 5.2 + R() * 2.2, ay = 3 + R() * 5, o = OB.balloon(cx + r, balloonY(P, r, ay, R() < 0.45, R), r, ay, 6 + R() * 5, R() * TAU, Math.floor(R() * 6));
      L.obs.push(o);
      if (R() < 0.5) cand(L, o, -1.2, r * 1.72 - 0.1, 1.2, r * 1.72 - 0.1, 0, 3);
      cx += r * 2 + 8 + R() * 10;
    }
    return cx - x;
  }
  function pChimBalloon(L, x, P) {
    const R = P.R, h = clamp(18 + R() * 12, 14, P.maxH - 10), w = 8 + R() * 4;
    L.obs.push(OB.chim(x + w / 2, h, w));
    const r = 5 + R() * 2, ay = 2.5 + R() * 3, yb = GY - h - P.gap - ay - r * 1.72 - 2.3;
    if (yb - r - ay > CY - 4) L.obs.push(OB.balloon(x + w / 2 + (R() - 0.5) * 6, yb, r, ay, 7 + R() * 4, R() * TAU, Math.floor(R() * 6)));
    return w + 6;
  }
  function pLowBridge(L, x, P) {
    const R = P.R, len = 46 + R() * 50, hb = 11 + R() * 4, o = OB.lowbridge(x, len, hb, R);
    L.obs.push(o);
    for (const lx of o.lamps) if (R() < 0.3) cand(L, null, x + lx - 0.4, GY - hb - 8.5, x + lx + 0.4, GY - hb - 8.5, 0, 2);
    return len;
  }
  function pFerry(L, x, P) {
    const R = P.R, o = OB.ferry(x + 10, (R() - 0.5) * 6, R() * TAU);
    L.obs.push(o);
    if (R() < 0.6) cand(L, o, -5, -6.7, 4.5, -6.7, 0, 5);
    return 24;
  }
  function pGulls(L, x, P) {
    const R = P.R, n = 2 + Math.floor(R() * (2 + P.D * 2));
    let cx = x;
    for (let k = 0; k < n; k++) { L.obs.push(OB.gull(cx, CY + 6 + R() * (GY - CY - 20), -(4 + R() * 4), R() * TAU)); cx += 7 + R() * 9; }
    return cx - x;
  }
  function pTower(L, x, P) {
    const R = P.R, h = clamp(28 + R() * 18, 20, P.maxH - 6), w = 6.5 + R() * 2.5;
    L.obs.push(OB.tower(x + w / 2 + 3, h, w));
    if (R() < 0.4) cand(L, null, x + w / 2 + 2.7, GY - h - w * 1.1 - 0.1, x + w / 2 + 3.3, GY - h - w * 1.1 - 0.1, 0, 2);
    return w + 6;
  }
  function pShip(L, x, P) {
    const R = P.R, hc = clamp(20 + R() * 10, 16, P.maxH), o = OB.ship(x + 18, (R() - 0.5) * 3, hc, R);
    L.obs.push(o);
    const yb = (bx) => -3.6 - hc + (bx + 15.4) / 11.4 * 3 - 0.55;
    cand(L, o, -13, yb(-13), -6, yb(-6), 0, 4);
    return 38;
  }

  const PATS = [
    [[pPoplars, 0, 3], [pTrees, 0, 2], [pHay, 0, 1], [pPoles, 1, 3], [pHouse, 2, 2], [pKites, 2, 2], [pTurbines, 3, 3]],
    [[pReeds, 0, 3], [pLight, 0, 2], [pBoat, 0, 3], [pPines, 0, 2], [pDock, 1, 2], [pGust, 2, 2], [pHerons, 3, 2]],
    [[pChims, 0, 4], [pMesa, 0, 2], [pBalloons, 1, 4], [pChimBalloon, 3, 3]],
    [[pLowBridge, 0, 3], [pFerry, 0, 3], [pTower, 0, 2], [pGulls, 1, 3], [pShip, 3, 2]],
  ];

  function clearAt(L, x, y) {
    let d = 1e9;
    for (const o of L.obs) {
      if (x < o.x + o.bb[0] - 30 || x > o.x + o.bb[2] + 30) continue;
      place(o, (x - 18) / L.speed, L.speed);
      if (x < o.cx + o.bb[0] - 12 || x > o.cx + o.bb[2] + 12) continue;
      const e = sdObs(o, x, y) - (o.m ? o.m.ay || 0 : 0);
      if (e < d) d = e;
    }
    for (const w of L.wires) if (x > w.x1 - 2 && x < w.x2 + 2) { const s = clamp((x - w.x1) / (w.x2 - w.x1), 0, 1), e = Math.abs(y - (w.y1 + (w.y2 - w.y1) * s + w.sag * 4 * s * (1 - s))) - 1; if (e < d) d = e; }
    return d;
  }
  function perch(c, n, R) {
    const pts = [];
    for (let k = 0; k < n; k++) {
      const s = c.x2 - c.x1 < 1.5 ? 0.5 : 0.1 + 0.8 * (n === 1 ? 0.5 : (k + 0.3 + R() * 0.4) / n);
      const x = c.x1 + (c.x2 - c.x1) * s + (c.x2 - c.x1 < 1.5 ? (k - (n - 1) / 2) * 1.1 : 0);
      const y = c.y1 + (c.y2 - c.y1) * s + c.sag * 4 * s * (1 - s) - 0.55;
      pts.push([x, y, R() < 0.5 ? 1 : -1]);
    }
    return { ty: 0, att: c.att, pts, n };
  }
  function flyAt(L, x, R) {
    const ys = [];
    for (let y = CY + 6; y <= GY - 10; y += 2) if (clearAt(L, x, y) > 7) ys.push(y);
    return ys.length ? ys[Math.floor(R() * ys.length)] : 0;
  }
  function placeStrays(L, spec, R) {
    const ng = spec.st, total = Math.round(spec.start * (0.3 + 0.1 * spec.D)), avg = total / ng, sizes = [];
    let sum = 0;
    for (let k = 0; k < ng - 1; k++) { const s = clamp(Math.round(avg * (0.65 + R() * 0.7)), 2, 14); sizes.push(s); sum += s; }
    sizes.push(clamp(total - sum, 2, 16));
    const span = L.len - 210;
    for (let k = 0; k < ng; k++) {
      const tx = 110 + span * (k + 0.25 + R() * 0.5) / ng;
      let best = null, bd = 50;
      for (const c of L.cand) { if (c.used) continue; const d = Math.abs(c.wx - tx); if (d < bd) { bd = d; best = c; } }
      let n = sizes[k], fx = tx;
      if (best && R() < 0.72) {
        best.used = true;
        const m = Math.min(n, best.cap);
        L.strays.push(perch(best, m, R));
        n -= m; fx = best.wx + 22;
      }
      if (n >= 2) {
        const fy = flyAt(L, fx, R);
        if (fy) L.strays.push({ ty: 1, cx: fx, cy: fy, n, r: 1.6 + n * 0.22, w: (R() < 0.5 ? -1 : 1) * (1.4 + R()), a0: R() * TAU });
      }
    }
  }

  function mkSpec(id, b, j, D) {
    return {
      id, b, j, D,
      len: Math.round(430 + D * 520 + (j % 3) * 30),
      v: 11.5 + 2.5 * D,
      gap: Math.round(34 - 12 * D),
      sp: 32 - 12 * D,
      st: 3 + Math.round(D * 5 + (j / 9) * 2),
      fal: b === 0 ? (j >= 5 ? (j >= 8 ? 2 : 1) : 0) : (j >= 1 ? 1 : 0) + Math.round(D * 2.4),
      start: 100 + Math.round(D * 50),
    };
  }
  function gen(spec, seed) {
    const R = rng(seed);
    const L = { id: spec.id, b: spec.b, j: spec.j, len: spec.len, speed: spec.v, start: spec.start, seed, obs: [], strays: [], wires: [], gusts: [], fal: [], cand: [], max: 0 };
    const P = { gap: spec.gap, maxH: GY - CY - spec.gap, j: spec.j, D: spec.D, R };
    const pats = PATS[spec.b].filter((p) => spec.j >= p[1]);
    let wsum = 0;
    for (const p of pats) wsum += p[2];
    const fx = [];
    for (let k = 0; k < spec.fal; k++) fx.push(Math.round(spec.len * (0.22 + 0.62 * (k + 0.5) / spec.fal) + (R() - 0.5) * 40));
    let x = 80, fi = 0, last = -1;
    while (x < spec.len - 90) {
      if (fi < fx.length && x >= fx[fi] - 30) { L.fal.push({ x: x + 22, s: Math.floor(R() * 3) }); x += 94; fi++; continue; }
      let pi = 0;
      for (let tries = 0; tries < 6; tries++) {
        let r = R() * wsum;
        for (pi = 0; pi < pats.length - 1; pi++) { r -= pats[pi][2]; if (r < 0) break; }
        if (pi !== last || pats.length < 2) break;
      }
      last = pi;
      const w = pats[pi][0](L, x, P);
      x += w + spec.sp * (0.75 + R() * 0.5);
    }
    L.obs.sort((a, b) => a.x + a.bb[0] - (b.x + b.bb[0]));
    placeStrays(L, spec, R);
    for (const g of L.strays) L.max += g.n;
    L.max += L.start;
    for (const o of L.obs) { o.cx = o.x; o.cy = o.y; }
    delete L.cand;
    return L;
  }

  function sim(L, opt) {
    opt = opt || {};
    const R = rng(((L.seed || 1) * 31 + 7) >>> 0);
    const S = {
      L, t: 0, camX: 0, viewW: opt.viewW || 50, v: L.speed, mul: 1, birds: [], tx: 18, ty: 50, hold: false,
      fx: 18, fy: 50, fvx: 0, fvy: 0, fr: 10, rs: 1.5, alive: 0, max: L.max, caught: 0, lost: 0, hits: 0, joined: 0, saved: 0,
      ev: [], fal: null, falI: 0, done: false, fail: false, doneT: 0, strays: [], act: [],
    };
    const C = 3.5, GX0 = -14, GY0 = -12;
    let cols = 0, rows = Math.ceil(124 / C), head = null, nxt = new Int32Array(Math.max(64, L.max + 64));
    function grid() {
      const c = Math.ceil((S.viewW + 28) / C);
      if (c !== cols || !head) { cols = c; head = new Int32Array(cols * rows); }
      head.fill(-1);
      const B = S.birds;
      if (nxt.length < B.length) nxt = new Int32Array(B.length + 64);
      for (let i = 0; i < B.length; i++) {
        const b = B[i];
        if (b.st !== 0) continue;
        const gx = Math.floor((b.x - GX0) / C), gy = Math.floor((b.y - GY0) / C);
        if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) continue;
        const c2 = gy * cols + gx;
        nxt[i] = head[c2]; head[c2] = i;
      }
    }
    function near(x, y, r) {
      const gx = Math.floor((x - GX0) / C), gy = Math.floor((y - GY0) / C), r2 = r * r, B = S.birds;
      for (let yy = gy - 1; yy <= gy + 1; yy++) {
        if (yy < 0 || yy >= rows) continue;
        for (let xx = gx - 1; xx <= gx + 1; xx++) {
          if (xx < 0 || xx >= cols) continue;
          for (let j = head[yy * cols + xx]; j >= 0; j = nxt[j]) { const b = B[j], dx = b.x - x, dy = b.y - y; if (b.st === 0 && dx * dx + dy * dy < r2) return true; }
        }
      }
      return false;
    }
    function add(x, y, vx, vy) {
      const a = R() * TAU, r = Math.sqrt(R());
      const b = { x, y, vx, vy, z: R(), ph: R() * TAU, fq: (6 + R() * 3) * TAU, oa: a, or: r, os: 0.75 + R() * 0.5, k: 0.7 + R() * 0.6, wa: R() * TAU, st: 0, wx: 0, wy: 0, wvx: 0, wvy: 0, sv: 0, hl: 0, im: 0, rot: 0 };
      S.birds.push(b); S.alive++;
      return b;
    }
    function stun(b) {
      b.st = 1; b.sv = 0; b.wx = S.camX + b.x; b.wy = b.y; b.wvx = (b.vx + S.v) * 0.35; b.wvy = Math.min(b.vy, 0) * 0.3 - 4; b.rot = 0;
      S.alive--; S.hits++;
      S.ev.push({ k: 'hit', x: b.x, y: b.y });
    }
    for (let i = 0; i < L.start; i++) {
      const a = R() * TAU, r = Math.sqrt(R()) * 9;
      add(18 + Math.cos(a) * r, 50 + Math.sin(a) * r * 0.75, (R() - 0.5) * 4, (R() - 0.5) * 4);
    }
    for (const g of L.strays) {
      const s = { ty: g.ty, n: g.n, st: 0, att: g.att, pts: g.pts, cx: g.cx, cy: g.cy, r: g.r, w: g.w, a0: g.a0, X: new Float64Array(g.n), Y: new Float64Array(g.n), F: new Int8Array(g.n) };
      if (g.ty === 0) for (let k = 0; k < g.n; k++) s.F[k] = g.pts[k][2];
      S.strays.push(s);
    }
    S.setTarget = function (x, y) { S.tx = clamp(x, 5, S.viewW * 0.82); S.ty = clamp(y, CY + 5, GY - 7); };
    S.count = function () { return S.alive; };
    S.step = function (dt) {
      S.t += dt;
      const t = S.t, B = S.birds, act = S.act;
      if (!S.done) {
        const pw = Math.min(S.viewW, 64), f = clamp((S.fx - 10) / (pw * 0.75 - 10), 0, 1);
        S.mul += (0.75 + 0.85 * f - S.mul) * Math.min(1, dt * 3);
        S.v = L.speed * S.mul;
      } else {
        const want = clamp((L.len + 30 - S.viewW * 0.6 - S.camX) * 0.9, 0, L.speed);
        S.v += (want - S.v) * Math.min(1, dt * 2);
        S.tx = L.len + 30 - S.camX; S.ty = GY - 12;
      }
      S.camX += S.v * dt;
      const ax = (S.tx - S.fx) * 14 - S.fvx * 7.5, ay = (S.ty - S.fy) * 14 - S.fvy * 7.5;
      S.fvx += ax * dt; S.fvy += ay * dt;
      const fs = Math.sqrt(S.fvx * S.fvx + S.fvy * S.fvy);
      if (fs > 30) { S.fvx *= 30 / fs; S.fvy *= 30 / fs; }
      S.fx += S.fvx * dt; S.fy += S.fvy * dt;
      const want = 10.5 * Math.pow(Math.max(S.alive, 1) / 150, 0.42) * (S.hold ? 0.6 : 1) * (S.done ? 0.45 : 1);
      S.fr += (want - S.fr) * Math.min(1, dt * 2.2);
      S.rs += ((S.hold || S.done ? 1.1 : 1.5) - S.rs) * Math.min(1, dt * 3);
      act.length = 0;
      for (const o of L.obs) {
        place(o, t, L.speed);
        const x0 = o.cx + o.bb[0], x1 = o.cx + o.bb[2];
        if (x1 < S.camX - 8 || x0 > S.camX + S.viewW + 8) continue;
        o.w0 = x0; o.w1 = o.cy + o.bb[1]; o.w2 = x1; o.w3 = o.cy + o.bb[3];
        act.push(o);
      }
      grid();
      const th = 0.55 * Math.sin(t * 0.23) + 0.35 * Math.sin(t * 0.61 + 1), ca = Math.cos(th), sa = Math.sin(th);
      const ea = 1 + 0.3 * Math.sin(t * 0.41), eb = 1 / ea, rot = t * 0.55, fr = S.fr, RS = S.rs, RS2 = RS * RS, RA2 = 3.2 * 3.2;
      const fal = S.fal && S.fal.ph === 2 ? S.fal : null, AM = 4.5, la = 0.42, vw = S.viewW, gusts = L.gusts;
      for (let i = 0; i < B.length; i++) {
        const b = B[i];
        if (b.st !== 0) continue;
        const an = b.oa + rot * b.os, qx = Math.cos(an) * b.or * ea, qy = Math.sin(an) * b.or * eb;
        const rx = qx * ca - qy * sa, ry = qx * sa + qy * ca + 0.14 * Math.sin(qx * 2.4 + t * 1.8);
        const dx = S.fx + rx * fr - b.x, dy = S.fy + ry * fr * 0.78 - b.y;
        let Fx = dx * 5 * b.k - (b.vx - S.fvx) * 1.5, Fy = dy * 5 * b.k - (b.vy - S.fvy) * 1.5;
        const gx = Math.floor((b.x - GX0) / C), gy = Math.floor((b.y - GY0) / C);
        let avx = 0, avy = 0, n = 0, sx = 0, sy = 0;
        for (let yy = gy - 1; yy <= gy + 1; yy++) {
          if (yy < 0 || yy >= rows) continue;
          for (let xx = gx - 1; xx <= gx + 1; xx++) {
            if (xx < 0 || xx >= cols) continue;
            for (let j = head[yy * cols + xx]; j >= 0; j = nxt[j]) {
              if (j === i) continue;
              const o = B[j], ex = b.x - o.x, ey = b.y - o.y, d2 = ex * ex + ey * ey;
              if (d2 > RA2) continue;
              avx += o.vx; avy += o.vy; n++;
              if (d2 < RS2 && d2 > 1e-6) { const d = Math.sqrt(d2), k = (RS - d) / (RS * d); sx += ex * k; sy += ey * k; }
            }
          }
        }
        if (n) { Fx += (avx / n - b.vx) * 1.2; Fy += (avy / n - b.vy) * 1.2; }
        Fx += sx * 55; Fy += sy * 55;
        b.wa += (R() - 0.5) * 6 * dt;
        Fx += Math.cos(b.wa) * 4; Fy += Math.sin(b.wa) * 4;
        if (!S.done && act.length) {
          const pxw = S.camX + b.x + (b.vx + S.v) * la, pyw = b.y + b.vy * la;
          for (let k = 0; k < act.length; k++) {
            const o = act[k];
            if (pxw < o.w0 - AM || pxw > o.w2 + AM || pyw < o.w1 - AM || pyw > o.w3 + AM) continue;
            const d = sdObs(o, pxw, pyw);
            if (d >= AM) continue;
            const ggx = sdObs(o, pxw + 0.4, pyw) - sdObs(o, pxw - 0.4, pyw), ggy = sdObs(o, pxw, pyw + 0.4) - sdObs(o, pxw, pyw - 0.4);
            const gl = Math.sqrt(ggx * ggx + ggy * ggy) || 1;
            let nx = ggx / gl, ny = ggy / gl;
            if (o.g) ny = Math.min(ny, -0.55);
            else if (ny > -0.3 && ny < 0.3) ny = pyw < (o.w1 + o.w3) * 0.5 ? -0.6 : 0.6;
            const s = 1 - (d > 0 ? d : 0) / AM, kk = 85 * s * s;
            Fx += nx * kk * 0.3; Fy += ny * kk;
          }
        }
        if (fal) {
          const ex = b.x - fal.x, ey = b.y - fal.y, d2 = ex * ex + ey * ey;
          if (d2 < 100 && d2 > 1e-4) { const d = Math.sqrt(d2), k = 190 * (1 - d / 10) / d; Fx += ex * k; Fy += ey * k; }
        }
        if (b.y < CY) Fy += (CY - b.y) * 45;
        else if (b.y > GY - 4) Fy -= (b.y - GY + 4) * 55;
        if (b.x < 2) Fx += (2 - b.x) * 35;
        else if (b.x > vw - 2) Fx -= (b.x - vw + 2) * 35;
        if (gusts.length) {
          const wx = S.camX + b.x;
          for (let k = 0; k < gusts.length; k++) { const g = gusts[k]; if (wx > g.x0 && wx < g.x1) Fy += g.fy * Math.min(1, (wx - g.x0) / 6, (g.x1 - wx) / 6); }
        }
        let vx = b.vx + Fx * dt, vy = b.vy + Fy * dt;
        const sp2 = vx * vx + vy * vy;
        if (sp2 > 484) { const k = 22 / Math.sqrt(sp2); vx *= k; vy *= k; }
        b.vx = vx; b.vy = vy; b.x += vx * dt; b.y += vy * dt;
        if (b.y > GY - 0.8) { b.y = GY - 0.8; if (b.vy > 0) b.vy *= -0.3; }
        b.ph += b.fq * dt;
        if (b.hl > 0) b.hl -= dt;
        if (b.im > 0) { b.im -= dt; continue; }
        if (!S.done) {
          const wx = S.camX + b.x, wy = b.y;
          for (let k = 0; k < act.length; k++) {
            const o = act[k];
            if (wx < o.w0 - 0.5 || wx > o.w2 + 0.5 || wy < o.w1 - 0.5 || wy > o.w3 + 0.5) continue;
            if (sdObs(o, wx, wy) < 0.3) { stun(b); break; }
          }
        }
      }
      for (let i = 0; i < B.length; i++) {
        const b = B[i];
        if (b.st !== 1 && b.st !== 2) continue;
        b.sv += dt;
        if (b.st === 1) {
          b.wvy = Math.min(b.wvy + 36 * dt, 30); b.wvx *= 1 - Math.min(1, dt * 0.9);
          b.wx += b.wvx * dt; b.wy += b.wvy * dt; b.rot += dt * 10;
          if (b.wy >= GY - 0.5) { b.wy = GY - 0.5; b.st = 2; b.wvx = 0; b.wvy = 0; }
        }
        const cx = b.wx - S.camX;
        if (cx < -3) { b.st = 5; S.lost++; S.ev.push({ k: 'lost', x: 0, y: b.wy }); continue; }
        if (b.sv > 0.9 && !S.done && !S.fail && near(cx, b.wy, 2.6)) {
          b.st = 0; b.x = cx; b.y = b.wy; b.vx = -S.v * 0.3; b.vy = -7; b.hl = 1.4; b.im = 0.8; S.alive++;
          S.ev.push({ k: 'back', x: cx, y: b.wy });
        }
      }
      for (let gI = 0; gI < S.strays.length; gI++) {
        const g = S.strays[gI];
        if (g.st) continue;
        let mx = -1e9, hit = false;
        for (let k = 0; k < g.n; k++) {
          let wx, wy;
          if (g.ty === 0) { const p = g.pts[k]; wx = (g.att ? g.att.cx : 0) + p[0]; wy = (g.att ? g.att.cy : 0) + p[1]; }
          else { const a = g.a0 + t * g.w + k * TAU / g.n; wx = g.cx + Math.cos(a) * g.r; wy = g.cy + Math.sin(a) * g.r * 0.55 + Math.sin(t * 1.3 + gI) * 0.8; }
          g.X[k] = wx; g.Y[k] = wy;
          if (wx > mx) mx = wx;
          const cx = wx - S.camX;
          if (!hit && cx > -2 && cx < vw + 2 && near(cx, wy, 2.6)) hit = true;
        }
        if (hit && !S.done && !S.fail) {
          g.st = 1;
          let sx = 0, sy = 0;
          for (let k = 0; k < g.n; k++) { const b = add(g.X[k] - S.camX, g.Y[k], -S.v * 0.5 + (R() - 0.5) * 3, -6 - R() * 4); b.hl = 1.6; b.im = 0.8; sx += b.x; sy += b.y; }
          S.joined += g.n;
          S.ev.push({ k: 'join', n: g.n, x: sx / g.n, y: sy / g.n });
        } else if (mx < S.camX - 3) g.st = 2;
      }
      if (!S.fal && !S.done && !S.fail && S.falI < L.fal.length && S.camX + 30 >= L.fal[S.falI].x) {
        const F = L.fal[S.falI++];
        S.fal = { ph: 1, t: 0, s: F.s, x: 0, y: 0, vx: 0, vy: 0, ax: S.fx, ay: S.fy, lk: 0, got: [] };
        S.ev.push({ k: 'warn', s: F.s });
      }
      if (S.fal) {
        const f = S.fal;
        f.t += dt;
        if (f.ph === 1) {
          f.x = f.s === 0 ? vw + 5 : f.s === 1 ? -5 : vw * 0.55;
          f.y = f.s === 2 ? -8 : CY - 7;
          if (f.t < 1) { f.ax = S.fx; f.ay = S.fy; } else if (!f.lk) { f.lk = 1; S.ev.push({ k: 'lock' }); }
          if (f.t >= 1.6) {
            const dx = f.ax - f.x, dy = f.ay - f.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
            f.ph = 2; f.vx = dx / d * 72; f.vy = dy / d * 72;
            S.ev.push({ k: 'dive' });
          }
        } else {
          f.x += f.vx * dt; f.y += f.vy * dt;
          if (f.got.length < 3 && !S.done) {
            for (let i = 0; i < B.length; i++) {
              const b = B[i];
              if (b.st !== 0) continue;
              const dx = b.x - f.x, dy = b.y - f.y;
              if (dx * dx + dy * dy < 2.2) {
                b.st = 3; S.alive--; S.caught++; f.got.push(b);
                S.ev.push({ k: 'catch', x: b.x, y: b.y });
                if (f.got.length >= 3) break;
              }
            }
          }
          if (f.x < -16 || f.x > vw + 16 || f.y > 112 || f.y < -24) { for (const b of f.got) b.st = 6; S.fal = null; }
        }
      }
      if (!S.done && !S.fail) {
        if (S.camX + S.fx >= L.len) { S.done = true; S.doneT = S.t; S.saved = S.alive; S.ev.push({ k: 'done' }); }
        else if (S.alive < 5) { S.fail = true; S.ev.push({ k: 'fail' }); }
      }
    };
    return S;
  }

  const SPECS = [];
  for (let i = 0; i < 40; i++) SPECS.push(mkSpec(i + 1, Math.floor(i / 10), i % 10, i / 39));
  const SG = {
    GY, CY, TAU, rng, clamp, sdObs, place, SPECS, gen, sim, mkSpec,
    level: (i) => gen(SPECS[i], 1000 + SPECS[i].id * 7919),
    daily: (seed) => {
      const R = rng(seed), b = Math.floor(R() * 4), D = 0.5 + R() * 0.3, s = mkSpec('g', b, 7, D);
      s.len = 760 + Math.floor(R() * 120);
      return gen(s, seed);
    },
    demo: (b) => ({ id: 0, b, j: 0, len: 1e9, speed: 7, start: 140, seed: 5 + b, obs: [], strays: [], wires: [], gusts: [], fal: [], max: 140 }),
  };
  root.SG = SG;
  if (typeof module !== 'undefined' && module.exports) module.exports = SG;
})(typeof window !== 'undefined' ? window : globalThis);
