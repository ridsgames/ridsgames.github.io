// Işık Yolu çekirdeği: ışın izleme ve çözücü. Tarayıcıda ve üretim betiğinde (node) aynı kod.
// Izgara y aşağı. Yönler: 0 sağ, 1 aşağı, 2 sol, 3 yukarı.
// Hücre harfleri: . boş, # duvar, > v < ^ kaynak, / \ sabit ayna, 1 2 döndürülebilir ayna (/ ya da \ başlar),
// o kristal (yanmalı), x bomba (yanmamalı), S Z sabit bölücü (/ \).
(function (root) {
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
  const SLASH = [3, 2, 1, 0], BACK = [1, 0, 3, 2];
  const SRC = { '>': 0, 'v': 1, '<': 2, '^': 3 };
  const refl = (o, d) => (o === 0 ? SLASH : BACK)[d];

  function parse(L) {
    const rows = L.rows, h = rows.length, w = rows[0].length, g = [], rots = [], srcs = [], tg = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ch = rows[y][x]; let c;
      if (ch === '.') c = { k: 'e' };
      else if (ch === '#') c = { k: 'w' };
      else if (ch in SRC) { c = { k: 'src', d: SRC[ch] }; srcs.push([x, y, SRC[ch]]); }
      else if (ch === '/' || ch === '\\') c = { k: 'm', o: ch === '/' ? 0 : 1, fixed: true };
      else if (ch === '1' || ch === '2') { c = { k: 'm', o: ch === '1' ? 0 : 1, rot: rots.length }; rots.push([x, y, c.o]); }
      else if (ch === 'S' || ch === 'Z') c = { k: 's', o: ch === 'S' ? 0 : 1, fixed: true };
      else if (ch === 'o') { c = { k: 't' }; tg.push([x, y]); }
      else if (ch === 'x') c = { k: 'b' };
      else c = { k: 'w' };
      g.push(c);
    }
    return { w, h, g, rots, srcs, tg };
  }

  // P: parse sonucu; pieces: [{x,y,t:'m'|'s',o}]; rot: döndürülebilir aynaların o değerleri
  function trace(P, pieces, rot) {
    const { w, h, g } = P, at = new Map();
    for (const p of pieces || []) at.set(p.y * w + p.x, p);
    const seen = new Uint8Array(w * h * 4), segs = [], lit = new Set(), cells = new Set();
    let bomb = null;
    const st = P.srcs.map(([x, y, d]) => [x, y, d]);
    while (st.length) {
      let [x, y, d] = st.pop();
      for (;;) {
        const nx = x + DX[d], ny = y + DY[d];
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) { segs.push([x, y, x + DX[d] * 0.5, y + DY[d] * 0.5]); break; }
        const i = ny * w + nx;
        if (seen[i * 4 + d]) { segs.push([x, y, nx, ny]); break; }
        seen[i * 4 + d] = 1;
        const c = g[i], p = at.get(i);
        if (c.k === 'w' || c.k === 'src') { segs.push([x, y, x + DX[d] * 0.5, y + DY[d] * 0.5]); break; }
        segs.push([x, y, nx, ny]); x = nx; y = ny;
        if (c.k === 'b') { bomb = [x, y]; break; }
        if (c.k === 't') { lit.add(i); continue; }
        const k = p ? p.t : c.k, o = p ? p.o : c.rot != null ? rot[c.rot] : c.o;
        if (k === 'e') { cells.add(i); continue; }
        if (k === 'm') { d = refl(o, d); continue; }
        if (k === 's') { st.push([x, y, refl(o, d)]); continue; }
      }
    }
    const win = !bomb && lit.size === P.tg.length;
    return { segs, lit, bomb, win, cells };
  }

  // Çözücü: inv {m, s} ile kazanan bütün yerleşimleri say (en fazla lim)
  function solve(P, inv, lim, rot0) {
    lim = lim || 1e9;
    const R = P.rots.length, sols = [], keys = new Set(), memo = new Set();
    let min = 99, n = 0, steps = 0, over = false;
    const maxSteps = 4e5;
    for (let mask = 0; mask < (1 << R); mask++) {
      const rot = P.rots.map((r, i) => (mask >> i) & 1);
      const flips = rot0 ? rot.filter((o, i) => o !== P.rots[i][2]).length : 0;
      // parçalar ışın sırasıyla konur: yeni parça yalnız son parçanın yeni aydınlattığı hücrelere (üretimde hız için)
      const dfs = (pcs, m, s, prev) => {
        if (n >= lim) return;
        const key = mask + '|' + pcs.map((p) => p.y * P.w + p.x + p.t + p.o).sort().join(',');
        if (memo.has(key)) return; memo.add(key);
        const r = trace(P, pcs, rot);
        if (r.win) { if (!keys.has(key)) { keys.add(key); n++; sols.push({ pcs: pcs.slice(), rot, flips }); min = Math.min(min, pcs.length); } return; }
        if (!m && !s) return;
        if (++steps > maxSteps) { over = true; return; }
        for (const i of r.cells) {
          if (prev && prev.has(i)) continue;
          const x = i % P.w, y = (i - x) / P.w;
          for (const o of [0, 1]) {
            if (m) dfs(pcs.concat([{ x, y, t: 'm', o }]), m - 1, s, r.cells);
            if (s) dfs(pcs.concat([{ x, y, t: 's', o }]), m, s - 1, r.cells);
          }
        }
      };
      dfs([], inv.m || 0, inv.s || 0, null);
    }
    return { n, min, sols, over };
  }

  const api = { DX, DY, parse, trace, solve, refl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.IY = api;
})(typeof window !== 'undefined' ? window : globalThis);
