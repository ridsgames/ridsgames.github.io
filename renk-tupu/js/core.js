'use strict';
(function (root) {
  const CAP = 4;
  const top = (t) => t[t.length - 1];
  function run(t, hid) {
    if (!t.length) return 0;
    const c = top(t); let n = 0;
    for (let i = t.length - 1; i >= 0 && t[i] === c && !(hid && hid[i]); i--) n++;
    return n;
  }
  function canPour(T, a, b, cap, hid) {
    cap = cap || CAP;
    if (a === b || !T[a].length || T[b].length >= cap) return false;
    if (run(T[a], hid) > cap - T[b].length) return false;
    return !T[b].length || top(T[b]) === top(T[a]);
  }
  function full(t, cap) { if (t.length !== (cap || CAP)) return false; for (const c of t) if (c !== t[0]) return false; return true; }
  function solved(T, cap) { for (const t of T) if (t.length && !full(t, cap)) return false; return true; }
  function key(T) { return T.map((t) => t.join('')).sort().join('|'); }
  function h(T) { let s = 0; for (const t of T) { for (let i = 1; i < t.length; i++) if (t[i] !== t[i - 1]) s++; } return s; }
  function moves(T, cap) {
    const out = [];
    for (let a = 0; a < T.length; a++) {
      const A = T[a]; if (!A.length || full(A, cap)) continue;
      const uni = run(A) === A.length; let emptyDone = false;
      for (let b = 0; b < T.length; b++) {
        if (!canPour(T, a, b, cap)) continue;
        if (!T[b].length) { if (uni || emptyDone) continue; emptyDone = true; }
        out.push([a, b]);
      }
    }
    return out;
  }
  function apply(T, a, b, cap) {
    const n = Math.min(run(T[a]), (cap || CAP) - T[b].length);
    const R = T.map((t) => t.slice());
    for (let i = 0; i < n; i++) R[b].push(R[a].pop());
    return R;
  }
  function solve(T0, cap, limit) {
    cap = cap || CAP; limit = limit || 300000;
    const seen = new Map(); const heap = [];
    const push = (n) => { heap.push(n); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].f <= heap[i].f) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < heap.length && heap[a].f < heap[m].f) m = a; if (b < heap.length && heap[b].f < heap[m].f) m = b; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return r; };
    push({ T: T0, g: 0, f: 2 * h(T0), path: null });
    seen.set(key(T0), 0);
    let n = 0;
    while (heap.length) {
      const cur = pop();
      if (solved(cur.T, cap)) { const p = []; for (let x = cur.path; x; x = x.prev) p.push(x.m); return { moves: p.reverse(), nodes: n }; }
      if (++n > limit) return null;
      for (const m of moves(cur.T, cap)) {
        const R = apply(cur.T, m[0], m[1], cap), k = key(R), g = cur.g + 1;
        if (seen.has(k) && seen.get(k) <= g) continue;
        seen.set(k, g);
        push({ T: R, g, f: g + 2 * h(R), path: { m, prev: cur.path } });
      }
    }
    return null;
  }
  function gen(n, e, seed) {
    let s = (seed % 2147483646) + 1;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let tries = 0; tries < 400; tries++) {
      const b = []; for (let c = 0; c < n; c++) for (let k = 0; k < CAP; k++) b.push(c);
      for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
      const T = []; for (let i = 0; i < n; i++) T.push(b.slice(i * CAP, i * CAP + CAP));
      if (T.some((t) => run(t) >= 3 || (t[0] === t[1] && t[1] === t[2]))) continue;
      for (let i = 0; i < e; i++) T.push([]);
      const r = solve(T, CAP, 120000); if (r) return { tubes: T, par: r.moves.length };
    }
    return null;
  }
  const api = { CAP, top, run, canPour, full, solved, apply, solve, moves, gen };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RT = api;
})(typeof window !== 'undefined' ? window : globalThis);
