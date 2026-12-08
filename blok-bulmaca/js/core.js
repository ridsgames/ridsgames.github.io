'use strict';
(function (root) {
  const N = 8, FULL = 255;
  const UNIT = 100, GEM_PTS = 5000, HIT_PTS = 2500, LEFT_PTS = 10000;
  const FAM = [
    { c: 8, s: [['#']] },
    { c: 2, s: [['##'], ['#', '#']] },
    { c: 4, s: [['###'], ['#', '#', '#']] },
    { c: 3, s: [['##', '#.'], ['##', '.#'], ['#.', '##'], ['.#', '##']] },
    { c: 5, s: [['####'], ['#', '#', '#', '#']] },
    { c: 1, s: [['##', '##']] },
    { c: 6, s: [['###', '#..'], ['###', '..#'], ['#..', '###'], ['..#', '###'], ['##', '#.', '#.'], ['##', '.#', '.#'], ['#.', '#.', '##'], ['.#', '.#', '##']] },
    { c: 7, s: [['###', '.#.'], ['.#.', '###'], ['#.', '##', '#.'], ['.#', '##', '.#']] },
    { c: 0, s: [['##.', '.##'], ['.##', '##.'], ['#.', '##', '.#'], ['.#', '##', '#.']] },
    { c: 4, s: [['#####'], ['#', '#', '#', '#', '#']] },
    { c: 1, s: [['###', '###'], ['##', '##', '##']] },
    { c: 7, s: [['###', '###', '###']] },
    { c: 3, s: [['###', '#..', '#..'], ['###', '..#', '..#'], ['#..', '#..', '###'], ['..#', '..#', '###']] },
  ];
  const TIERS = [
    [3, 5, 5, 6, 3, 5, 3, 2, 1, 1, 1, 1, 1],
    [2, 4, 4, 5, 4, 4, 5, 4, 3, 2, 2, 2, 2],
    [1, 3, 3, 4, 4, 4, 5, 5, 5, 3, 3, 3, 3],
  ];
  const PIECES = [];
  FAM.forEach((f, fi) => {
    f.s.forEach((rows) => {
      const h = rows.length, w = rows[0].length, m = [], cells = [];
      for (let r = 0; r < h; r++) {
        let x = 0;
        for (let c = 0; c < w; c++) if (rows[r][c] === '#') { x |= 1 << c; cells.push([r, c]); }
        m.push(x);
      }
      PIECES.push({ id: PIECES.length, f: fi, col: f.c, h, w, m, cells, n: cells.length });
    });
  });

  function Rng(s) { this.s = s >>> 0; }
  Rng.prototype.u = function () {
    let t = (this.s = (this.s + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };
  Rng.prototype.i = function (n) { return this.u() % n; };
  Rng.prototype.f = function () { return this.u() / 4294967296; };

  const pop8 = (x) => { x = x - ((x >> 1) & 0x55); x = (x & 0x33) + ((x >> 2) & 0x33); return (x + (x >> 4)) & 0x0f; };
  const empty = () => ({ R: [0, 0, 0, 0, 0, 0, 0, 0], G: [0, 0, 0, 0, 0, 0, 0, 0], S: [0, 0, 0, 0, 0, 0, 0, 0], K: [0, 0, 0, 0, 0, 0, 0, 0] });
  const copy = (s) => ({ R: s.R.slice(), G: s.G.slice(), S: s.S.slice(), K: s.K.slice() });
  const count = (A) => { let n = 0; for (let i = 0; i < N; i++) n += pop8(A[i]); return n; };

  function fits(st, P, r, c) {
    if (r < 0 || c < 0 || r + P.h > N || c + P.w > N) return false;
    const R = st.R;
    for (let i = 0; i < P.h; i++) if (R[r + i] & (P.m[i] << c)) return false;
    return true;
  }
  function anyFit(st, P) {
    for (let r = 0; r + P.h <= N; r++) for (let c = 0; c + P.w <= N; c++) if (fits(st, P, r, c)) return true;
    return false;
  }
  function place(st, P, r, c) {
    const o = copy(st), R = o.R;
    for (let i = 0; i < P.h; i++) R[r + i] |= P.m[i] << c;
    let colM = FULL, rows = [], cols = [];
    for (let i = 0; i < N; i++) { colM &= R[i]; if (R[i] === FULL) rows.push(i); }
    for (let j = 0; j < N; j++) if (colM & (1 << j)) cols.push(j);
    const res = { st: o, rows, cols, lines: rows.length + cols.length, cells: 0, gems: 0, hits: 0, broke: 0, hit: null };
    if (!res.lines) return res;
    const hit = [];
    for (let i = 0; i < N; i++) {
      const h = (R[i] === FULL ? FULL : 0) | colM;
      hit.push(h);
      if (!h) continue;
      res.cells += pop8(h);
      const sh = o.S[i] & h, kh = o.K[i] & h;
      res.gems += pop8(o.G[i] & h);
      res.hits += pop8(sh) + pop8(kh);
      res.broke += pop8(kh);
      o.G[i] &= ~h;
      o.K[i] = (o.K[i] & ~h) | sh;
      o.S[i] &= ~h;
      R[i] = (R[i] & ~h) | sh;
    }
    res.hit = hit;
    return res;
  }
  function smash(st, r, c) {
    const o = copy(st), b = 1 << c;
    if (!(o.R[r] & b)) return null;
    const res = { st: o, gems: 0, hits: 0, broke: 0 };
    if (o.S[r] & b) { o.S[r] &= ~b; o.K[r] |= b; res.hits = 1; return res; }
    if (o.K[r] & b) { o.K[r] &= ~b; o.R[r] &= ~b; res.hits = 1; res.broke = 1; return res; }
    if (o.G[r] & b) { o.G[r] &= ~b; res.gems = 1; }
    o.R[r] &= ~b;
    return res;
  }
  function canAll(st, ids) {
    if (!ids.length) return true;
    const seen = {};
    for (let k = 0; k < ids.length; k++) {
      const id = ids[k];
      if (seen[id]) continue;
      seen[id] = 1;
      const P = PIECES[id], rest = ids.slice(0, k).concat(ids.slice(k + 1));
      for (let r = 0; r + P.h <= N; r++) for (let c = 0; c + P.w <= N; c++) {
        if (!fits(st, P, r, c)) continue;
        if (!rest.length) return true;
        const nx = place(st, P, r, c).st;
        if (rest.length === 1 ? anyFit(nx, PIECES[rest[0]]) : canAll(nx, rest)) return true;
      }
    }
    return false;
  }

  const POOLS = TIERS.map((w) => {
    const a = [];
    FAM.forEach((f, fi) => {
      const per = w[fi] / f.s.length;
      PIECES.forEach((P) => { if (P.f === fi) a.push([P.id, per]); });
    });
    let t = 0; for (const x of a) t += x[1];
    return { a, t };
  });
  function draw(rng, tier) {
    const p = POOLS[tier], x = rng.f() * p.t;
    let acc = 0;
    for (const e of p.a) { acc += e[1]; if (x < acc) return e[0]; }
    return p.a[p.a.length - 1][0];
  }
  function tray(st, rng, tier, tries) {
    let last = null;
    for (let k = 0; k < (tries || 8); k++) {
      const t = [draw(rng, tier), draw(rng, tier), draw(rng, tier)];
      if (canAll(st, t)) return t;
      last = t;
    }
    return last;
  }

  function fromStr(s) {
    const st = empty(), col = new Array(64).fill(-1);
    for (let k = 0; k < 64; k++) {
      const ch = s.charAt(k), r = k >> 3, b = 1 << (k & 7);
      if (ch === '.' || !ch) continue;
      st.R[r] |= b;
      if (ch >= '0' && ch <= '8') col[k] = +ch;
      else if (ch >= 'a' && ch <= 'i') { col[k] = ch.charCodeAt(0) - 97; st.G[r] |= b; }
      else if (ch === 's') { st.S[r] |= b; col[k] = -2; }
      else if (ch === 'k') { st.K[r] |= b; col[k] = -2; }
    }
    return { st, col };
  }
  function toStr(st, col) {
    let s = '';
    for (let k = 0; k < 64; k++) {
      const r = k >> 3, b = 1 << (k & 7);
      if (!(st.R[r] & b)) s += '.';
      else if (st.S[r] & b) s += 's';
      else if (st.K[r] & b) s += 'k';
      else if (st.G[r] & b) s += String.fromCharCode(97 + Math.max(0, col[k]));
      else s += String(Math.max(0, col[k]));
    }
    return s;
  }

  function goalLeft(goal, st, lines) {
    const g = count(st.G), s = count(st.S) * 2 + count(st.K);
    return { g, s, l: goal.t === 'l' ? Math.max(0, goal.n - lines) : 0 };
  }
  function goalDone(goal, st, lines) {
    if (goal.t === 'l') return lines >= goal.n;
    if (goal.t === 'g') return count(st.G) === 0;
    if (goal.t === 's') return count(st.S) + count(st.K) === 0;
    return count(st.G) === 0 && count(st.S) + count(st.K) === 0;
  }

  function feat(st, goal) {
    const R = st.R;
    let e = 0, tr = 0, holes = 0;
    for (let i = 0; i < N; i++) {
      const x = R[i];
      tr += pop8((x ^ (x >> 1)) & 0x7f) + ((x & 1) ? 0 : 1) + ((x & 128) ? 0 : 1);
      const up = i ? R[i - 1] : FULL, dn = i < 7 ? R[i + 1] : FULL;
      const lf = ((x << 1) | 1) & FULL, rt = (x >> 1) | 128;
      holes += pop8(~x & up & dn & lf & rt & FULL);
    }
    for (let j = 0; j < N; j++) {
      const b = 1 << j;
      let prev = 1;
      for (let i = 0; i < N; i++) { const v = (R[i] & b) ? 1 : 0; if (v !== prev) tr++; prev = v; }
      if (!prev) tr++;
    }
    e -= tr * 6 + holes * 45;
    let big = 0, five = 0;
    for (let r = 0; r <= 5 && !big; r++) for (let c = 0; c <= 5; c++) if (!((R[r] | R[r + 1] | R[r + 2]) & (7 << c))) { big = 1; break; }
    for (let i = 0; i < N && !five; i++) for (let c = 0; c <= 3; c++) if (!(R[i] & (31 << c))) { five = 1; break; }
    e += big * 90 + five * 30;
    let tm = 0;
    for (let i = 0; i < N; i++) tm |= st.G[i] | st.S[i] | st.K[i];
    for (let i = 0; i < N; i++) {
      const t = st.G[i] | st.S[i] | st.K[i];
      if (t || goal.t === 'l') { const f = pop8(R[i]); e += f * f * (goal.t === 'l' ? 1 : 3); }
    }
    if (tm || goal.t === 'l') {
      for (let j = 0; j < N; j++) {
        const b = 1 << j;
        if (!(tm & b) && goal.t !== 'l') continue;
        let f = 0; for (let i = 0; i < N; i++) if (R[i] & b) f++;
        e += f * f * (goal.t === 'l' ? 1 : 3);
      }
    }
    return e;
  }
  function gainVal(res, goal) {
    return res.gems * 500 + res.hits * 300 + res.lines * (goal.t === 'l' ? 400 : 70);
  }
  function plan(st, ids, goal, noise, rng) {
    const n = ids.length;
    let best = null;
    const perms = n === 3 ? [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] : n === 2 ? [[0, 1], [1, 0]] : [[0]];
    const done = {};
    const W = [6, 3, 1];
    for (const pm of perms) {
      const key = pm.map((k) => ids[k]).join(',');
      if (done[key]) continue;
      done[key] = 1;
      let beam = [{ st, g: 0, mv: [] }];
      for (let d = 0; d < pm.length; d++) {
        const P = PIECES[ids[pm[d]]], nb = [];
        for (const b of beam) {
          for (let r = 0; r + P.h <= N; r++) for (let c = 0; c + P.w <= N; c++) {
            if (!fits(b.st, P, r, c)) continue;
            const res = place(b.st, P, r, c);
            const g = b.g + gainVal(res, goal);
            const sc = g + feat(res.st, goal) + (noise ? rng.i(noise) : 0);
            nb.push({ st: res.st, g, sc, mv: b.mv.concat([[pm[d], r, c]]), done: goalDone(goal, res.st, 0) && goal.t !== 'l' });
          }
        }
        if (!nb.length) { beam = null; break; }
        nb.sort((a, b) => b.sc - a.sc);
        beam = nb.slice(0, W[d] || 1);
        if (beam[0].done) break;
      }
      if (!beam) continue;
      const top = beam[0];
      const v = top.sc + (top.done ? 100000 - top.mv.length * 1000 : 0);
      if (!best || v > best.v || (v === best.v && top.mv.length > best.mv.length)) best = { v, mv: top.mv };
    }
    if (best) return best.mv;
    let s = st;
    const mv = [];
    for (let k = 0; k < n; k++) {
      const P = PIECES[ids[k]];
      let bb = null;
      for (let r = 0; r + P.h <= N; r++) for (let c = 0; c + P.w <= N; c++) {
        if (!fits(s, P, r, c)) continue;
        const res = place(s, P, r, c), sc = gainVal(res, goal) + feat(res.st, goal);
        if (!bb || sc > bb.sc) bb = { sc, r, c, st: res.st };
      }
      if (bb) { mv.push([k, bb.r, bb.c]); s = bb.st; }
    }
    return mv;
  }

  function sim(lv, opts) {
    const o = opts || {};
    let st = fromStr(lv.b).st, lines = 0, used = 0, sc = 0, streak = 0;
    const rng = new Rng(lv.seed), brng = new Rng(o.bseed || 1), cap = o.cap || 80;
    const out = (v) => { if (o.out) o.out.sc = sc; return v; };
    while (used < cap) {
      const t = tray(st, rng, lv.tier);
      const mv = plan(st, t, lv.goal, o.noise || 0, brng);
      if (!mv.length) return out(-1);
      const usedK = {};
      for (const m of mv) {
        const Pc = PIECES[t[m[0]]], res = place(st, Pc, m[1], m[2]);
        st = res.st; lines += res.lines; used++; usedK[m[0]] = 1;
        sc += Pc.n * UNIT;
        if (res.lines) {
          sc += score(res, streak, 1) + res.gems * GEM_PTS + (res.hits + res.broke) * HIT_PTS;
          streak += res.lines;
        } else streak = 0;
        if (goalDone(lv.goal, st, lines)) return out(used);
        if (used >= cap) return out(-1);
      }
      if (Object.keys(usedK).length < t.length) return out(-1);
    }
    return out(-1);
  }
  function starCut(runs, lim, par) {
    const v = runs.filter((x) => x[0] > 0 && x[0] <= lim).map((x) => x[1] + (lim - x[0]) * LEFT_PTS).sort((a, b) => a - b);
    if (!v.length) return null;
    const q = (p) => v[Math.min(v.length - 1, Math.floor(p * v.length))];
    const f = (x) => Math.floor(x / (UNIT * 10)) * UNIT * 10, u2 = par + Math.ceil((lim - par) / 2);
    const s3 = Math.max(UNIT * 20, f(Math.min(q(0.7), (lim - par) * LEFT_PTS + par * UNIT)));
    const s2 = Math.max(UNIT * 10, f(Math.min(q(0.3), s3 - UNIT * 50 * Math.max(2, lim - par), (lim - u2) * LEFT_PTS + u2 * UNIT)));
    return { s2, s3 };
  }

  function gen(seed, p) {
    const rng = new Rng(seed);
    const col = new Array(64).fill(-1), kind = new Array(64).fill('');
    const sym = rng.i(3);
    const target = Math.round(64 * p.fill);
    const setC = (r, c, v) => {
      const k = r * 8 + c; col[k] = v;
      if (sym === 1) col[r * 8 + (7 - c)] = v;
      if (sym === 2) col[(7 - r) * 8 + c] = v;
    };
    let filled = () => col.filter((x) => x >= 0).length;
    let guard = 0;
    while (filled() < target && guard++ < 200) {
      let r = rng.i(8), c = rng.i(8);
      const v = rng.i(9), len = 2 + rng.i(4);
      for (let s = 0; s < len; s++) {
        setC(r, c, v);
        const d = rng.i(4);
        r = Math.max(0, Math.min(7, r + (d === 0 ? 1 : d === 1 ? -1 : 0)));
        c = Math.max(0, Math.min(7, c + (d === 2 ? 1 : d === 3 ? -1 : 0)));
      }
    }
    const occ = [];
    for (let k = 0; k < 64; k++) if (col[k] >= 0) occ.push(k);
    const pickCells = (n, pool) => {
      const a = pool.slice(), out = [];
      while (out.length < n && a.length) out.push(a.splice(rng.i(a.length), 1)[0]);
      return out;
    };
    if (p.stones) {
      const free = [];
      for (let k = 0; k < 64; k++) free.push(k);
      for (const k of pickCells(p.stones, p.stoneIn ? occ : free)) { kind[k] = 's'; if (col[k] < 0) col[k] = 0; }
    }
    if (p.gems) {
      const cand = occ.filter((k) => kind[k] !== 's');
      const extra = [];
      for (let k = 0; k < 64; k++) if (col[k] < 0 && kind[k] !== 's') extra.push(k);
      const ks = pickCells(p.gems, cand.length >= p.gems ? cand : cand.concat(extra));
      for (const k of ks) { kind[k] = 'g'; if (col[k] < 0) col[k] = rng.i(9); }
    }
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < 8; i++) {
        let full = true; for (let j = 0; j < 8; j++) if (col[i * 8 + j] < 0) full = false;
        if (full) { const opts = []; for (let j = 0; j < 8; j++) if (!kind[i * 8 + j]) opts.push(i * 8 + j); const k = opts.length ? opts[rng.i(opts.length)] : i * 8 + rng.i(8); col[k] = -1; kind[k] = ''; }
      }
      for (let j = 0; j < 8; j++) {
        let full = true; for (let i = 0; i < 8; i++) if (col[i * 8 + j] < 0) full = false;
        if (full) { const opts = []; for (let i = 0; i < 8; i++) if (!kind[i * 8 + j]) opts.push(i * 8 + j); const k = opts.length ? opts[rng.i(opts.length)] : rng.i(8) * 8 + j; col[k] = -1; kind[k] = ''; }
      }
    }
    let s = '';
    for (let k = 0; k < 64; k++) {
      if (col[k] < 0) s += '.';
      else if (kind[k] === 's') s += 's';
      else if (kind[k] === 'g') s += String.fromCharCode(97 + col[k]);
      else s += String(col[k]);
    }
    return s;
  }

  const TIER_M = [2, 3, 4, 6, 8, 12];
  const tierOf = (lines) => Math.max(0, Math.min(5, lines - 1));
  function score(res, streak, bm) {
    if (!res.lines) return 0;
    const clean = count(res.st.R) === 0 ? 1 : 0;
    return Math.round(res.cells * UNIT * TIER_M[tierOf(res.lines)] * ((bm || 1) + clean) * (1 + (streak || 0)));
  }

  function clearPlan(st, rng, maxL, maxE, bal) {
    const R = st.R;
    if (!count(R)) return null;
    if (bal && cover(R) > maxL) return null;
    let colsUsed = 0;
    for (let i = 0; i < N; i++) colsUsed |= R[i];
    const cand = [];
    for (let i = 0; i < N; i++) if (R[i]) cand.push(i);
    for (let j = 0; j < N; j++) if (colsUsed & (1 << j)) cand.push(N + j);
    const sets = [];
    const walk = (from, cur) => {
      if (cur.length) sets.push(cur);
      if (cur.length >= maxL) return;
      for (let x = from; x < cand.length; x++) walk(x + 1, cur.concat([cand[x]]));
    };
    walk(0, []);
    for (let i = sets.length - 1; i > 0; i--) { const j = rng.i(i + 1), t = sets[i]; sets[i] = sets[j]; sets[j] = t; }
    for (const ln of sets) {
      const U = [0, 0, 0, 0, 0, 0, 0, 0];
      for (const x of ln) {
        if (x < N) U[x] = FULL;
        else for (let i = 0; i < N; i++) U[i] |= 1 << (x - N);
      }
      let ok = true, holes = 0;
      const E = [0, 0, 0, 0, 0, 0, 0, 0];
      for (let i = 0; i < N; i++) {
        if (R[i] & ~U[i]) { ok = false; break; }
        E[i] = U[i] & ~R[i]; holes += pop8(E[i]);
      }
      if (!ok || !holes || holes > maxE) continue;
      let seen = 0, got = null;
      tile(E, 3, [], (mv) => {
        if (++seen > 40) return true;
        const ids = mv.map((m) => m[0]);
        if (bal && ids.length === 3 ? !balanced(ids) : ids.filter((id) => PIECES[id].n === 1).length > 1) return false;
        if (!clearsAll(st, mv)) return false;
        got = mv; return true;
      });
      if (got) return got.map((m) => m[0]);
    }
    return null;
  }
  function tile(E, left, acc, on) {
    let r0 = -1;
    for (let i = 0; i < N; i++) if (E[i]) { r0 = i; break; }
    if (r0 < 0) return on(acc);
    if (!left) return false;
    const c0 = 31 - Math.clz32(E[r0] & -E[r0]);
    for (const P of PIECES) {
      const fc = P.cells[0], r = r0 - fc[0], c = c0 - fc[1];
      if (r < 0 || c < 0 || r + P.h > N || c + P.w > N) continue;
      let fit = true;
      for (let i = 0; i < P.h; i++) { const m = P.m[i] << c; if ((E[r + i] & m) !== m) { fit = false; break; } }
      if (!fit) continue;
      const E2 = E.slice();
      for (let i = 0; i < P.h; i++) E2[r + i] &= ~(P.m[i] << c);
      if (tile(E2, left - 1, acc.concat([[P.id, r, c]]), on)) return true;
    }
    return false;
  }
  function clearsAll(st, mv) {
    const perm = (a) => (a.length <= 1 ? [a] : a.reduce((o, x, i) => o.concat(perm(a.slice(0, i).concat(a.slice(i + 1))).map((p) => [x].concat(p))), []));
    for (const ord of perm(mv)) {
      let s = st, ok = true;
      for (const m of ord) {
        const P = PIECES[m[0]];
        if (!fits(s, P, m[1], m[2])) { ok = false; break; }
        s = place(s, P, m[1], m[2]).st;
      }
      if (ok && !count(s.R)) return true;
    }
    return false;
  }

  const HW = [1.5, 5, 6, 6, 5, 6, 7, 5, 4, 3, 3, 2, 3];
  const HPOOL = (function () {
    const a = [];
    FAM.forEach((f, fi) => {
      const per = HW[fi] / f.s.length;
      PIECES.forEach((P) => { if (P.f === fi) a.push([P.id, per]); });
    });
    let t = 0; for (const x of a) t += x[1];
    return { a, t };
  })();
  function drawH(rng) {
    const x = rng.f() * HPOOL.t;
    let acc = 0;
    for (const e of HPOOL.a) { acc += e[1]; if (x < acc) return e[0]; }
    return HPOOL.a[HPOOL.a.length - 1][0];
  }
  const dirOf = (id) => Math.sign(PIECES[id].w - PIECES[id].h);
  function balanced(ids) {
    let one = 0, h = 0, v = 0;
    for (const id of ids) {
      if (PIECES[id].n === 1) one++;
      const d = dirOf(id);
      if (d > 0) h++; else if (d < 0) v++;
    }
    return one <= 1 && h < ids.length && v < ids.length;
  }
  function pickShapes(st, rng, pre) {
    pre = pre || [];
    let keep = null, t = [];
    for (let k = 0; k < 40; k++) {
      t = pre.slice();
      while (t.length < 3) t.push(drawH(rng));
      if (balanced(t)) {
        if (pre.length || canAll(st, t)) return t;
        keep = t;
      }
    }
    return keep || t;
  }
  const NN = [[{ h: 3, w: 3, m: [7, 7, 7] }, 14], [{ h: 1, w: 5, m: [31] }, 7], [{ h: 5, w: 1, m: [1, 1, 1, 1, 1] }, 7], [{ h: 2, w: 3, m: [7, 7] }, 4], [{ h: 3, w: 2, m: [3, 3, 3] }, 4]];
  function space(R) {
    let t = 0;
    for (let i = 0; i < N; i++) {
      const x = R[i], up = i ? R[i - 1] : FULL, dn = i < N - 1 ? R[i + 1] : FULL;
      for (let j = 0; j < N; j++) {
        const b = 1 << j;
        if (x & b) continue;
        t += 1;
        let o = 0;
        if (!(up & b)) o++;
        if (!(dn & b)) o++;
        if (j > 0 && !(x & (b >> 1))) o++;
        if (j < N - 1 && !(x & (b << 1))) o++;
        if (o === 0) t -= 6; else if (o === 1) t -= 2;
      }
      t -= 0.6 * pop8((x ^ (x >> 1)) & 0x7f);
      if (i < N - 1) t -= 0.6 * pop8(x ^ R[i + 1]);
    }
    const st = { R };
    for (const e of NN) if (anyFit(st, e[0])) t += e[1];
    return t;
  }
  function cover(R) {
    const mt = [-1, -1, -1, -1, -1, -1, -1, -1];
    const aug = (r, seen) => {
      for (let j = 0; j < N; j++) {
        if (!(R[r] & (1 << j)) || seen[j]) continue;
        seen[j] = 1;
        if (mt[j] < 0 || aug(mt[j], seen)) { mt[j] = r; return true; }
      }
      return false;
    };
    let s = 0;
    for (let r = 0; r < N; r++) if (aug(r, [0, 0, 0, 0, 0, 0, 0, 0])) s++;
    return s;
  }
  function setValue(st, ids) {
    let s = st, n = 0;
    const left = ids.slice();
    for (let step = 0; step < 3; step++) {
      let best = null;
      for (let k = 0; k < left.length; k++) {
        if (left[k] < 0) continue;
        const P = PIECES[left[k]];
        for (let r = 0; r + P.h <= N; r++) for (let c = 0; c + P.w <= N; c++) {
          if (!fits(s, P, r, c)) continue;
          const res = place(s, P, r, c), q = res.lines * 100 + space(res.st.R) * 0.5;
          if (!best || q > best.q) best = { q, k, st: res.st, g: res.lines * 100 };
        }
      }
      if (!best) { n -= 1000; break; }
      n += best.g; s = best.st; left[best.k] = -1;
    }
    return n + space(s.R) - cover(s.R) * 40 - count(s.R) * 2;
  }
  function dealH(st, rng, o) {
    const help = (o.deals || 0) < 5 && !o.stage, wet = (o.dry || 0) >= 2, f = count(st.R);
    const pl = f && f <= (wet ? 34 : 24) ? clearPlan(st, rng, wet ? 5 : 4, wet ? 27 : 20, true) : null;
    if (pl) {
      const t = pickShapes(st, rng, pl);
      for (let i = t.length - 1; i > 0; i--) { const j = rng.i(i + 1), x = t[i]; t[i] = t[j]; t[j] = x; }
      return { t, dry: 0 };
    }
    let best = null, bv = -Infinity;
    for (let k = 0; k < (help ? 6 : 1); k++) {
      const t = pickShapes(st, rng);
      if (!help) { best = t; break; }
      const v = setValue(st, t);
      if (v > bv) { bv = v; best = t; }
    }
    return { t: best, dry: (o.dry || 0) + 1 };
  }
  function densest(st, n) {
    n = n || 4;
    let best = -1, at = [0, 0];
    for (let r = 0; r + n <= N; r++) for (let c = 0; c + n <= N; c++) {
      let k = 0;
      for (let i = 0; i < n; i++) k += pop8((st.R[r + i] >> c) & ((1 << n) - 1));
      if (k > best) { best = k; at = [r, c]; }
    }
    return at;
  }

  const api = { N, FULL, PIECES, FAM, Rng, pop8, empty, copy, count, fits, anyFit, place, smash, canAll, draw, tray, fromStr, toStr, goalLeft, goalDone, feat, plan, sim, starCut, gen, score, TIER_M, tierOf, clearPlan, UNIT, GEM_PTS, HIT_PTS, LEFT_PTS, drawH, balanced, pickShapes, space, cover, setValue, dealH, densest };
  root.BB = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
