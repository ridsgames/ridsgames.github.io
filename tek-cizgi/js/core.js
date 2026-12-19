'use strict';
(function (root) {
  const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const DC = 'urdl';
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
  function rev(p, a, b) { while (a < b) { const t = p[a]; p[a] = p[b]; p[b] = t; a++; b--; } }
  function hamPath(W, H, R, steps) {
    const N = W * H, p = [], pos = new Int32Array(N);
    for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) p.push(y * W + (y % 2 ? W - 1 - i : i));
    for (let i = 0; i < N; i++) pos[p[i]] = i;
    for (let s = 0; s < steps; s++) {
      const atEnd = R() < 0.5, e = atEnd ? p[N - 1] : p[0], d = D4[Math.floor(R() * 4)];
      const nx = (e % W) + d[0], ny = Math.floor(e / W) + d[1];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const i = pos[ny * W + nx];
      if (atEnd) { if (i === N - 2) continue; rev(p, i + 1, N - 1); for (let k = i + 1; k < N; k++) pos[p[k]] = k; }
      else { if (i === 1) continue; rev(p, 0, i - 1); for (let k = 0; k < i; k++) pos[p[k]] = k; }
    }
    return p;
  }
  function saw(W, H, n, R, steps) {
    const N = W * H, occ = new Uint8Array(N);
    let p = [];
    for (let y = 0; y < H && p.length < n; y++) for (let i = 0; i < W && p.length < n; i++) p.push(y * W + (y % 2 ? W - 1 - i : i));
    for (const c of p) occ[c] = 1;
    for (let s = 0; s < steps; s++) {
      const atEnd = R() < 0.5, L = p.length, e = atEnd ? p[L - 1] : p[0], d = D4[Math.floor(R() * 4)];
      const nx = (e % W) + d[0], ny = Math.floor(e / W) + d[1];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const c = ny * W + nx;
      if (!occ[c]) {
        if (atEnd) { occ[p.shift()] = 0; p.push(c); } else { occ[p.pop()] = 0; p.unshift(c); }
        occ[c] = 1; continue;
      }
      const i = p.indexOf(c);
      if (atEnd) { if (i === L - 2) continue; rev(p, i + 1, L - 1); }
      else { if (i === 1) continue; rev(p, 0, i - 1); }
    }
    return p;
  }
  function build(W, H, path) {
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (const c of path) { const x = c % W, y = Math.floor(c / W); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, sol = path.map((c) => (Math.floor(c / W) - y0) * w + (c % W) - x0);
    const cells = new Uint8Array(w * h); for (const c of sol) cells[c] = 1;
    return { W: w, H: h, cells, start: sol[0], sol, n: sol.length };
  }
  function gen(o, seed) {
    const R = rng(seed), N = o.W * o.H, n = Math.min(N, o.n);
    const sub = n >= N ? hamPath(o.W, o.H, R, N * N * 3 + 500) : saw(o.W, o.H, n, R, N * n * 2 + 500);
    if (R() < 0.5) sub.reverse();
    return build(o.W, o.H, sub);
  }
  function nbrs(L, c) {
    const out = [], x = c % L.W, y = Math.floor(c / L.W);
    for (const d of D4) { const nx = x + d[0], ny = y + d[1]; if (nx >= 0 && ny >= 0 && nx < L.W && ny < L.H && L.cells[ny * L.W + nx]) out.push(ny * L.W + nx); }
    return out;
  }
  function adj(L) { const A = []; for (let c = 0; c < L.W * L.H; c++) A.push(L.cells[c] ? nbrs(L, c) : []); return A; }
  function search(L, opt) {
    const A = adj(L), vis = new Uint8Array(L.W * L.H), R = opt.R, path = [L.start];
    let nodes = 0, sols = 0, stop = false, first = null;
    vis[L.start] = 1;
    const deg = (u) => { let k = 0; for (const v of A[u]) if (!vis[v]) k++; return k; };
    function ok(cur, left) {
      if (!opt.prune) return true;
      let ones = 0;
      for (const u of opt.list) {
        if (vis[u]) continue;
        let k = deg(u); if (A[u].indexOf(cur) >= 0) k++;
        if (k === 0) return false;
        if (k === 1 && A[u].indexOf(cur) < 0) { ones++; if (ones > 1) return false; }
      }
      return left >= 0;
    }
    function rec(cur, left) {
      if (stop) return;
      nodes++;
      if (nodes > opt.max) { stop = true; return; }
      if (left === 0) { sols++; if (!first) first = path.slice(); if (sols >= opt.cap) stop = true; return; }
      const nx = A[cur].filter((v) => !vis[v]);
      if (R) for (let i = nx.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = nx[i]; nx[i] = nx[j]; nx[j] = t; }
      for (const v of nx) {
        vis[v] = 1; path.push(v);
        if (ok(v, left - 1)) rec(v, left - 1);
        vis[v] = 0; path.pop();
        if (stop) return;
      }
    }
    opt.list = []; for (let c = 0; c < L.W * L.H; c++) if (L.cells[c]) opt.list.push(c);
    rec(L.start, L.n - 1);
    return { nodes, sols, first, capped: stop };
  }
  function solveFrom(L, prefix) {
    const A = adj(L), vis = new Uint8Array(L.W * L.H), path = prefix.slice();
    for (const c of path) vis[c] = 1;
    let nodes = 0;
    const list = []; for (let c = 0; c < L.W * L.H; c++) if (L.cells[c]) list.push(c);
    function ok(cur) {
      let ones = 0;
      for (const u of list) {
        if (vis[u]) continue;
        let k = 0; for (const v of A[u]) if (!vis[v]) k++;
        const nc = A[u].indexOf(cur) >= 0; if (nc) k++;
        if (k === 0) return false;
        if (k === 1 && !nc) { ones++; if (ones > 1) return false; }
      }
      return true;
    }
    function rec(cur) {
      if (path.length === L.n) return true;
      if (++nodes > 60000) return false;
      const nx = A[cur].filter((v) => !vis[v]).sort((a, b) => A[a].filter((v) => !vis[v]).length - A[b].filter((v) => !vis[v]).length);
      for (const v of nx) {
        vis[v] = 1; path.push(v);
        if (ok(v) && rec(v)) return true;
        vis[v] = 0; path.pop();
      }
      return false;
    }
    return ok(path[path.length - 1]) && rec(path[path.length - 1]) ? path : null;
  }
  function enc(L) {
    let s = '';
    for (let i = 1; i < L.sol.length; i++) {
      const a = L.sol[i - 1], b = L.sol[i], dx = (b % L.W) - (a % L.W), dy = Math.floor(b / L.W) - Math.floor(a / L.W);
      s += dx === 1 ? 'r' : dx === -1 ? 'l' : dy === 1 ? 'd' : 'u';
    }
    return L.W + 'x' + L.H + ':' + (L.start % L.W) + ',' + Math.floor(L.start / L.W) + ':' + s;
  }
  function dec(str) {
    const p = str.split(':'), wh = p[0].split('x'), st = p[1].split(','), W = +wh[0], H = +wh[1];
    let x = +st[0], y = +st[1];
    const sol = [y * W + x];
    for (const ch of p[2]) { const d = D4[DC.indexOf(ch)]; x += d[0]; y += d[1]; sol.push(y * W + x); }
    const cells = new Uint8Array(W * H); for (const c of sol) cells[c] = 1;
    return { W, H, cells, start: sol[0], sol, n: sol.length };
  }
  const TC = { rng, hamPath, saw, gen, build, nbrs, search, solveFrom, enc, dec, D4 };
  if (typeof module !== 'undefined' && module.exports) module.exports = TC; else root.TC = TC;
})(typeof window !== 'undefined' ? window : this);
