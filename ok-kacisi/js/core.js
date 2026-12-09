'use strict';
(function (root) {
  const V = { u: [0, -1], r: [1, 0], d: [0, 1], l: [-1, 0] };
  const DIRS = ['u', 'r', 'd', 'l'];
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
  function grid(W, H, B) {
    const g = new Int16Array(W * H).fill(-1);
    for (let i = 0; i < B.length; i++) {
      const b = B[i]; if (b.gone) continue;
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) g[y * W + x] = i;
    }
    return g;
  }
  function edge(b) {
    const out = [];
    if (b.d === 'r') for (let y = b.y; y < b.y + b.h; y++) out.push([b.x + b.w - 1, y]);
    else if (b.d === 'l') for (let y = b.y; y < b.y + b.h; y++) out.push([b.x, y]);
    else if (b.d === 'd') for (let x = b.x; x < b.x + b.w; x++) out.push([x, b.y + b.h - 1]);
    else for (let x = b.x; x < b.x + b.w; x++) out.push([x, b.y]);
    return out;
  }
  function sweep(W, H, g, b, self) {
    const v = V[b.d]; let hit = -1, dist = 1e9;
    for (const c of edge(b)) {
      let x = c[0] + v[0], y = c[1] + v[1], k = 0;
      while (x >= 0 && y >= 0 && x < W && y < H) {
        const o = g[y * W + x];
        if (o >= 0 && o !== self) { if (k < dist) { dist = k; hit = o; } break; }
        x += v[0]; y += v[1]; k++;
      }
    }
    return hit < 0 ? { hit: -1, dist: -1 } : { hit, dist };
  }
  function rayLen(W, H, b) {
    const v = V[b.d], c = edge(b)[0];
    let x = c[0] + v[0], y = c[1] + v[1], k = 0;
    while (x >= 0 && y >= 0 && x < W && y < H) { x += v[0]; y += v[1]; k++; }
    return k;
  }
  function free(L, B, g) {
    const out = [];
    for (let i = 0; i < B.length; i++) { const b = B[i]; if (b.gone || b.ice > 0) continue; if (sweep(L.W, L.H, g, b, i).hit < 0) out.push(i); }
    return out;
  }
  function solve(L) {
    const B = L.blocks.map((b) => Object.assign({}, b));
    const g = grid(L.W, L.H, B);
    let left = B.length, rounds = 0;
    const order = [], first = free(L, B, g).length;
    while (left) {
      const fr = free(L, B, g);
      if (!fr.length) return null;
      rounds++;
      for (const i of fr) {
        const b = B[i]; b.gone = true; left--; order.push(i);
        for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) g[y * L.W + x] = -1;
        for (const o of B) if (!o.gone && o.ice > 0) o.ice--;
      }
    }
    return { order, rounds, first };
  }
  function shape(kind, W, H, r) {
    const M = new Uint8Array(W * H), cx = (W - 1) / 2, cy = (H - 1) / 2;
    const set = (f) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) M[y * W + x] = f(x, y) ? 1 : 0; };
    const nx = (x) => (x - cx) / (W / 2), ny = (y) => (y - cy) / (H / 2);
    if (kind === 'rect') set(() => true);
    else if (kind === 'round') set((x, y) => { const a = Math.abs(nx(x)), b = Math.abs(ny(y)); return Math.pow(Math.max(0, a - 0.45), 2) / 0.3 + Math.pow(Math.max(0, b - 0.45), 2) / 0.3 <= 1; });
    else if (kind === 'diamond') set((x, y) => Math.abs(nx(x)) + Math.abs(ny(y)) <= 1.08);
    else if (kind === 'oval') set((x, y) => nx(x) * nx(x) + ny(y) * ny(y) <= 1.05);
    else if (kind === 'ring') set((x, y) => { const d = nx(x) * nx(x) + ny(y) * ny(y); return d <= 1.05 && d >= 0.2; });
    else if (kind === 'plus') set((x, y) => Math.abs(nx(x)) <= 0.38 || Math.abs(ny(y)) <= 0.3);
    else if (kind === 'heart') set((x, y) => { const a = nx(x) * 1.15, b = -ny(y) * 1.2 + 0.25; const q = a * a + b * b - 1; return q * q * q - a * a * b * b * b <= 0; });
    else if (kind === 'hour') set((x, y) => Math.abs(nx(x)) <= Math.abs(ny(y)) * 0.85 + 0.3);
    else if (kind === 'frame') set((x, y) => Math.abs(nx(x)) > 0.45 || Math.abs(ny(y)) > 0.4);
    else if (kind === 'arch') set((x, y) => !(Math.abs(nx(x)) < 0.36 && ny(y) > -0.1));
    else if (kind === 'tri') set((x, y) => Math.abs(nx(x)) <= (ny(y) + 1) * 0.55 + 0.12);
    else if (kind === 'hex') set((x, y) => Math.abs(nx(x)) <= 1 - Math.max(0, Math.abs(ny(y)) - 0.35) * 0.9);
    else if (kind === 'house') set((x, y) => ny(y) > -0.25 ? Math.abs(nx(x)) <= 0.86 : Math.abs(nx(x)) <= (ny(y) + 1.08) * 1.15);
    else if (kind === 'cat') set((x, y) => { const a = nx(x), b = ny(y) - 0.12; if (a * a / 0.95 + b * b / 0.72 <= 1) return true; const e = Math.abs(a); return b < -0.45 && e > 0.32 && e < 0.98 && (b + 1.05) >= Math.abs(e - 0.68) * 2.1; });
    else if (kind === 'tree') set((x, y) => { const b = ny(y); if (b > 0.55) return Math.abs(nx(x)) <= 0.22; return Math.abs(nx(x)) <= ((b + 1) / 1.55) * 0.98 + 0.05; });
    else if (kind === 'mush') set((x, y) => { const a = nx(x), b = ny(y); if (b <= 0.05) return a * a + Math.pow((b - 0.05) / 1.05, 2) <= 1.02; return Math.abs(a) <= 0.34; });
    else if (kind === 'ghost') set((x, y) => { const a = nx(x), b = ny(y); if (b < -0.1) return a * a + Math.pow((b + 0.1) / 0.9, 2) <= 1.02; if (b < 0.78) return Math.abs(a) <= 1; return Math.abs(a) <= 1 && Math.floor((x * 3) / W * 2) % 2 === 0; });
    else if (kind === 'x') set((x, y) => Math.abs(Math.abs(nx(x)) - Math.abs(ny(y))) <= 0.42 || (Math.abs(nx(x)) < 0.3 && Math.abs(ny(y)) < 0.3));
    else if (kind === 'blob') {
      const R = r || Math.random;
      const half = Math.ceil(W / 2);
      let A = new Uint8Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < half; x++) { const v = nx(x) * nx(x) + ny(y) * ny(y) < 0.55 || R() < 0.62 ? 1 : 0; A[y * W + x] = v; A[y * W + (W - 1 - x)] = v; }
      for (let it = 0; it < 3; it++) {
        const N = new Uint8Array(W * H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && A[Y * W + X]) n++; }
          N[y * W + x] = n >= 5 || (A[y * W + x] && n >= 3) ? 1 : 0;
        }
        A = N;
      }
      for (let i = 0; i < M.length; i++) M[i] = A[i];
    }
    else set(() => true);
    return M;
  }
  const SHAPES = ['rect', 'round', 'diamond', 'oval', 'ring', 'plus', 'heart', 'hour', 'frame', 'arch', 'tri', 'hex', 'house', 'cat', 'tree', 'mush', 'ghost', 'x', 'blob'];
  function gen(o, seed) {
    const R = rng(seed), W = o.W, H = o.H, M = o.mask || shape(o.shape || 'rect', W, H, R);
    const g = new Int16Array(W * H).fill(-1), B = [], K = new Float64Array(W * H), cells = [];
    const pl = o.long || 0, pw = o.wide || 0, pb = o.big || 0, deadP = o.deadP == null ? 6 : o.deadP, lenW = o.lenW == null ? 0.15 : o.lenW, nz = o.noise == null ? 2 : o.noise;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!M[y * W + x]) continue;
      let e = 1e9;
      for (const d of DIRS) { const v = V[d]; let n = 0, X = x + v[0], Y = y + v[1]; while (X >= 0 && Y >= 0 && X < W && Y < H) { if (M[Y * W + X]) n++; X += v[0]; Y += v[1]; } e = Math.min(e, n); }
      K[y * W + x] = e + R() * 0.999; cells.push(y * W + x);
    }
    cells.sort((a, b) => K[b] - K[a]);
    const fits = (x, y, w, h) => { if (x < 0 || y < 0 || x + w > W || y + h > H) return false; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (!M[j * W + i] || g[j * W + i] >= 0) return false; return true; };
    function ray(t, d) {
      const v = V[d]; let use = false, len = 0;
      for (const c of edge({ x: t.x, y: t.y, w: t.w, h: t.h, d })) {
        let x = c[0] + v[0], y = c[1] + v[1], n = 0;
        while (x >= 0 && y >= 0 && x < W && y < H) { const i = y * W + x; if (g[i] >= 0) return null; if (M[i]) use = true; x += v[0]; y += v[1]; n++; }
        len = Math.max(len, n);
      }
      return { use, len };
    }
    function safe(i) {
      const x = i % W, y = (i - x) / W;
      for (const d of DIRS) {
        const v = V[d]; let X = x + v[0], Y = y + v[1], ok = true;
        while (X >= 0 && Y >= 0 && X < W && Y < H) { const j = Y * W + X; if (g[j] >= 0 || (M[j] && K[j] > K[i])) { ok = false; break; } X += v[0]; Y += v[1]; }
        if (ok) return true;
      }
      return false;
    }
    const put = (b, v) => { for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) g[j * W + i] = v; };
    function multiOk(b) {
      put(b, 9999);
      let ok = true;
      const chk = (i) => { if (ok && M[i] && g[i] < 0 && !safe(i)) ok = false; };
      for (let j = b.y; j < b.y + b.h; j++) for (let i = 0; i < W; i++) chk(j * W + i);
      for (let i = b.x; i < b.x + b.w; i++) for (let j = 0; j < H; j++) chk(j * W + i);
      put(b, -1);
      return ok;
    }
    const kinds = (x, y, w, h, kind) => {
      const tmp = [];
      if (!fits(x, y, w, h)) return tmp;
      for (const d of DIRS) {
        if (kind === 'long' && (w > 1 ? d === 'u' || d === 'd' : d === 'l' || d === 'r')) continue;
        if (kind === 'wide' && (w > 1 ? d === 'l' || d === 'r' : d === 'u' || d === 'd')) continue;
        const r = ray({ x, y, w, h }, d); if (r) tmp.push({ x, y, w, h, d, use: r.use, len: r.len });
      }
      return tmp;
    };
    const shapesAt = (cx, cy, inner) => {
      const roll = R(); let opts = [];
      const add = (x, y, w, h, kind) => { const t = kinds(x, y, w, h, kind); if (t.length && (w * h === 1 || !inner || multiOk({ x, y, w, h }))) for (const q of t) opts.push(q); };
      if (roll < pb) { for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 0; dx++) add(cx + dx, cy + dy, 2, 2, 'big'); }
      else if (roll < pb + pl + pw) {
        const kind = roll < pb + pl ? 'long' : 'wide', L = R() < 0.6 ? 2 : 3;
        for (let k = 0; k < L; k++) { add(cx - k, cy, L, 1, kind); add(cx, cy - k, 1, L, kind); }
      }
      if (!opts.length) add(cx, cy, 1, 1, 'one');
      return opts;
    };
    const place = (p) => { const b = { x: p.x, y: p.y, w: p.w, h: p.h, d: p.d, ice: 0 }; put(b, B.length); B.push(b); };
    const Z = [];
    for (const ci of cells) {
      if (g[ci] >= 0) continue;
      if (K[ci] < 1) { Z.push(ci); continue; }
      const cx = ci % W, cy = (ci - cx) / W, opts = shapesAt(cx, cy, true);
      if (!opts.length) continue;
      let bs = Infinity, sel = null;
      for (const p of opts) { const sc = (p.use ? 0 : deadP) - p.len * lenW + R() * nz; if (sc < bs) { bs = sc; sel = p; } }
      place(sel);
    }
    const useOf = (i) => { const x = i % W, y = (i - x) / W; let u = 0; for (const d of DIRS) { const r = ray({ x, y, w: 1, h: 1 }, d); if (r && r.use) u++; } return u; };
    const fr = o.free || 0;
    for (let guard = 0; guard < 4000; guard++) {
      const left = Z.filter((i) => g[i] < 0);
      if (!left.length) break;
      const U = {}; for (const i of left) U[i] = useOf(i);
      const live = left.filter((i) => U[i] > 0);
      let sel = null;
      if (!live.length || R() < fr) {
        const i = live.length && R() < 0.5 ? live[Math.floor(R() * live.length)] : left[Math.floor(R() * left.length)];
        const opts = shapesAt(i % W, Math.floor(i / W), false);
        if (!opts.length) { g[i] = -2; continue; }
        const dead = opts.filter((p) => !p.use);
        sel = (dead.length ? dead : opts)[Math.floor(R() * (dead.length ? dead : opts).length)];
      } else {
        let bs = Infinity;
        for (const i of live) {
          const opts = shapesAt(i % W, Math.floor(i / W), false).filter((p) => p.use);
          for (const p of opts) {
            put(p, 9999);
            let dmg = 0;
            for (const j of left) { if (g[j] >= 0 || !U[j]) continue; const u = useOf(j); if (u === 0) dmg += 3; else if (u < U[j]) dmg += U[j] === 2 ? 0.6 : 0.25; }
            put(p, -1);
            const sc = dmg - p.len * lenW + R() * nz;
            if (sc < bs) { bs = sc; sel = p; }
          }
        }
        if (!sel) { const i = live[0]; g[i] = -2; continue; }
      }
      place(sel);
    }
    for (let i = 0; i < g.length; i++) if (g[i] === -2) g[i] = -1;
    B.reverse();
    const L = { W, H, blocks: B };
    if (o.ice) addIce(L, o.ice, o.iceMax || 8, R);
    return L;
  }
  function addIce(L, n, mx, R) {
    const s = solve(L); if (!s) return;
    const pos = new Array(L.blocks.length); s.order.forEach((i, k) => { pos[i] = k; });
    const idx = L.blocks.map((b, i) => i).filter((i) => pos[i] < L.blocks.length * 0.6);
    for (let k = 0; k < n && idx.length; k++) {
      const j = idx.splice(Math.floor(R() * idx.length), 1)[0];
      const v = 2 + Math.floor(R() * Math.max(1, mx - 1));
      L.blocks[j].ice = v;
      if (!solve(L)) L.blocks[j].ice = 0;
    }
  }
  function crop(L) {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (const b of L.blocks) { x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w - 1); y1 = Math.max(y1, b.y + b.h - 1); }
    if (x1 < 0) return L;
    return { W: x1 - x0 + 1, H: y1 - y0 + 1, blocks: L.blocks.map((b) => Object.assign({}, b, { x: b.x - x0, y: b.y - y0 })) };
  }
  function enc(L) {
    const c = (n) => n.toString(36);
    return L.W + 'x' + L.H + ':' + L.blocks.map((b) => c(b.x) + c(b.y) + b.w + b.h + b.d + (b.ice ? b.ice : '')).join(',');
  }
  function dec(s) {
    const p = s.split(':'), wh = p[0].split('x'), W = +wh[0], H = +wh[1];
    const blocks = p[1].split(',').map((t) => { const m = /^(\w)(\w)(\d)(\d)([urdl])(\d*)$/.exec(t); return { x: parseInt(m[1], 36), y: parseInt(m[2], 36), w: +m[3], h: +m[4], d: m[5], ice: m[6] ? +m[6] : 0 }; });
    return { W, H, blocks };
  }
  const api = { V, DIRS, rng, grid, edge, sweep, free, solve, shape, SHAPES, gen, crop, enc, dec };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.OK = api;
})(typeof window !== 'undefined' ? window : globalThis);
