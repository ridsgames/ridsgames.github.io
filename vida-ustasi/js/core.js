'use strict';
(function (root) {
  const BW = 10, BH = 12, RS = 0.36, BOX = 3;
  const rot = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  function rng(seed) { let s = (seed % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  function segDist(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
    let t = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0; t = Math.max(0, Math.min(1, t));
    return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t);
  }
  function inPoly(p, P) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if ((P[i][1] > p[1]) !== (P[j][1] > p[1]) && p[0] < ((P[j][0] - P[i][0]) * (p[1] - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
    }
    return c;
  }
  function coreDist(p, C) {
    if (C.length === 1) return Math.hypot(p[0] - C[0][0], p[1] - C[0][1]);
    if (C.length > 2 && inPoly(p, C)) return 0;
    let d = Infinity; for (let i = 0; i < C.length; i++) { if (C.length === 2 && i === 1) break; d = Math.min(d, segDist(p, C[i], C[(i + 1) % C.length])); }
    return d;
  }
  function pose(pl, ang) {
    const a = ang == null ? pl.ang : ang;
    return { x: pl.px != null ? pl.px : pl.x, y: pl.py != null ? pl.py : pl.y, a };
  }
  function toW(ps, l) { const r = rot(l, ps.a); return [ps.x + r[0], ps.y + r[1]]; }
  function centroid(pl) {
    const C = pl.core; let x = 0, y = 0; for (const p of C) { x += p[0]; y += p[1]; } return [x / C.length, y / C.length];
  }
  function restPose(S, pl) {
    const alive = pl.holes.filter((h) => S.screws[h.s].on);
    if (alive.length !== 1) return { x: pl.x, y: pl.y, a: pl.ang };
    const h = alive[0], piv = toW({ x: pl.x, y: pl.y, a: pl.ang }, [h.x, h.y]);
    const c = centroid(pl), v = [c[0] - h.x, c[1] - h.y];
    if (Math.hypot(v[0], v[1]) < 0.05) return { x: pl.x, y: pl.y, a: pl.ang };
    const a = Math.PI / 2 - Math.atan2(v[1], v[0]);
    const pr = rot([h.x, h.y], a);
    return { x: piv[0] - pr[0], y: piv[1] - pr[1], a, pivot: piv, hole: h };
  }
  function blocked(S, sid) {
    const sc = S.screws[sid], pl = S.plates[sc.p];
    const P = toW(S.pose[sc.p], [sc.x, sc.y]);
    for (const q of S.plates) {
      if (!q.on || q.layer <= pl.layer) continue;
      const ps = S.pose[q.id], l = rot([P[0] - ps.x, P[1] - ps.y], -ps.a);
      if (coreDist(l, q.core) < q.rr + RS * 0.8) return true;
    }
    return false;
  }
  function screwW(S, sid) { const sc = S.screws[sid]; return toW(S.pose[sc.p], [sc.x, sc.y]); }

  function create(def) {
    const S = {
      def, plates: def.plates.map((p) => Object.assign({}, p, { on: true })), screws: def.screws.map((s) => Object.assign({}, s, { on: true })),
      queue: def.boxes.slice(), boxes: [], tray: new Array(def.tray).fill(-1), peak: 0, over: false, won: false, ev: [],
    };
    S.pose = S.plates.map((p) => ({ x: p.x, y: p.y, a: p.ang }));
    for (let i = 0; i < 2; i++) S.boxes.push(S.queue.length ? { c: S.queue.shift(), n: [], id: i } : null);
    S.nextBox = 2;
    return S;
  }
  function trayCount(S) { return S.tray.filter((x) => x >= 0).length; }
  function dest(S, color) {
    for (let i = 0; i < S.boxes.length; i++) { const b = S.boxes[i]; if (b && b.c === color && b.n.length < BOX) return { box: i }; }
    const t = S.tray.indexOf(-1); if (t >= 0) return { tray: t };
    return null;
  }
  function fillFromTray(S, bi) {
    const b = S.boxes[bi]; if (!b) return;
    for (let t = 0; t < S.tray.length && b.n.length < BOX; t++) {
      const sid = S.tray[t]; if (sid < 0 || S.screws[sid].c !== b.c) continue;
      S.tray[t] = -1; b.n.push(sid); S.ev.push({ k: 'trayToBox', sid, from: t, box: bi, bid: b.id, slot: b.n.length - 1 });
    }
    if (b.n.length >= BOX) closeBox(S, bi);
  }
  function closeBox(S, bi) {
    const b = S.boxes[bi]; S.ev.push({ k: 'boxDone', box: bi, bid: b.id, c: b.c });
    S.boxes[bi] = S.queue.length ? { c: S.queue.shift(), n: [], id: S.nextBox++ } : null;
    if (S.boxes[bi]) { S.ev.push({ k: 'boxNew', box: bi, bid: S.boxes[bi].id, c: S.boxes[bi].c }); fillFromTray(S, bi); }
  }
  function canPick(S, sid) { const sc = S.screws[sid]; return sc && sc.on && !S.over && !blocked(S, sid) && !!dest(S, sc.c); }
  function pick(S, sid) {
    const sc = S.screws[sid]; if (!sc.on || S.over || blocked(S, sid)) return false;
    const d = dest(S, sc.c); if (!d) return false;
    const from = screwW(S, sid);
    sc.on = false;
    const pl = S.plates[sc.p], left = pl.holes.filter((h) => S.screws[h.s].on).length;
    S.ev.push({ k: 'pick', sid, from, to: d });
    if (left === 0) { pl.on = false; S.ev.push({ k: 'fall', p: pl.id }); }
    else { const np = restPose(S, pl); if (np.a !== S.pose[pl.id].a || np.x !== S.pose[pl.id].x) { S.pose[pl.id] = np; S.ev.push({ k: 'swing', p: pl.id, pivot: np.pivot }); } }
    if (d.box != null) { S.boxes[d.box].n.push(sid); S.ev.push({ k: 'toBox', sid, box: d.box, bid: S.boxes[d.box].id, slot: S.boxes[d.box].n.length - 1 }); if (S.boxes[d.box].n.length >= BOX) closeBox(S, d.box); }
    else { S.tray[d.tray] = sid; S.ev.push({ k: 'toTray', sid, slot: d.tray }); }
    S.peak = Math.max(S.peak, trayCount(S));
    if (S.screws.every((s) => !s.on)) { S.won = S.over = true; S.ev.push({ k: 'win' }); }
    else if (stuck(S)) { S.over = true; S.ev.push({ k: 'lose' }); }
    return true;
  }
  function stuck(S) {
    if (S.tray.indexOf(-1) >= 0) return false;
    for (const sc of S.screws) if (sc.on && !blocked(S, sc.id) && dest(S, sc.c)) return false;
    return true;
  }
  function addSlot(S) { S.tray.push(-1); if (S.over && !S.won) { S.over = false; } }
  function snap(S) {
    return JSON.stringify({ pl: S.plates.map((p) => p.on), sc: S.screws.map((s) => s.on), pose: S.pose, queue: S.queue, boxes: S.boxes, tray: S.tray, nextBox: S.nextBox, peak: S.peak, over: S.over, won: S.won });
  }
  function restore(S, j) {
    const o = JSON.parse(j);
    o.pl.forEach((v, i) => { S.plates[i].on = v; }); o.sc.forEach((v, i) => { S.screws[i].on = v; });
    S.pose = o.pose; S.queue = o.queue; S.boxes = o.boxes; S.tray = o.tray; S.nextBox = o.nextBox; S.peak = o.peak; S.over = o.over; S.won = o.won; S.ev = [];
  }
  function accessible(S) { return S.screws.filter((s) => s.on && !blocked(S, s.id)).map((s) => s.id); }
  function hint(S) {
    const acc = accessible(S);
    for (const sid of acc) { const c = S.screws[sid].c; if (S.boxes.some((b) => b && b.c === c && b.n.length < BOX)) return sid; }
    return acc.length ? acc[0] : -1;
  }

  const KINDS = {
    bar(r) { const L = 3 + r() * 3.2; const core = [[-L / 2, 0], [L / 2, 0]]; const holes = [[-L / 2, 0], [L / 2, 0]]; if (L > 5.2 && r() < 0.5) holes.push([0, 0]); return { core, rr: 0.56, holes }; },
    rect(r) { const w = 2.6 + r() * 1.4, h = 1.6 + r() * 0.8, rr = 0.48, a = w / 2 - rr, b = h / 2 - rr; const core = [[-a, -b], [a, -b], [a, b], [-a, b]]; return { core, rr, holes: r() < 0.5 ? [[-a, -b], [a, b]] : [[-a, -b], [a, -b], [a, b], [-a, b]] }; },
    square(r) { const s = 2.6 + r() * 0.7, rr = 0.5, a = s / 2 - rr; const core = [[-a, -a], [a, -a], [a, a], [-a, a]]; return { core, rr, holes: r() < 0.4 ? [[-a, -a], [a, a]] : [[-a, -a], [a, -a], [a, a], [-a, a]] }; },
    circle(r) { const R = 1.25 + r() * 0.45; return { core: [[0, 0]], rr: R, holes: r() < 0.5 ? [[0, 0]] : [[-(R - 0.55), 0], [R - 0.55, 0]] }; },
    tri(r) { const s = 3.1 + r() * 0.6, rr = 0.45, h = (s * Math.sqrt(3)) / 2, k = 0.62; const core = [[0, -h * 0.62 * k], [s / 2 * k, h * 0.38 * k], [-s / 2 * k, h * 0.38 * k]]; return { core, rr, holes: core.map((p) => p.slice()) }; },
  };
  const TINTS = 6;
  function params(i) {
    return {
      plates: i < 2 ? 2 + i : Math.min(20, 3 + Math.floor(i * 0.36)), colors: Math.min(12, 2 + Math.floor(i / 6)), swaps: i < 6 ? i : i * 4, peak: i < 4 ? 2 : i < 12 ? 3 : 4, solve: i < 6 ? 0 : 5000,
      kinds: ['bar'].concat(i >= 2 ? ['rect'] : [], i >= 5 ? ['circle'] : [], i >= 9 ? ['square'] : [], i >= 14 ? ['tri'] : []), tray: 5,
    };
  }
  function geometry(r, P) {
    const plates = [], screws = [];
    for (let tries = 0; plates.length < P.plates && tries < 600; tries++) {
      const kind = P.kinds[Math.floor(r() * P.kinds.length)], k = KINDS[kind](r);
      const cx = BW / 2 + (r() - 0.5) * (BW - 3), cy = BH / 2 + (r() - 0.5) * (BH - 3.4);
      const ang = Math.round(r() * 12) * (Math.PI / 12);
      const ps = { x: cx, y: cy, a: ang };
      let ok = true;
      const ext = k.core.map((p) => toW(ps, p));
      for (const p of ext) if (p[0] < k.rr + 0.15 || p[0] > BW - k.rr - 0.15 || p[1] < k.rr + 0.15 || p[1] > BH - k.rr - 0.15) ok = false;
      const hw = k.holes.map((h) => toW(ps, h));
      for (const h of hw) for (const s of screws) if (Math.hypot(h[0] - s.wx, h[1] - s.wy) < 1.05) ok = false;
      if (!ok) continue;
      const id = plates.length;
      const pl = { id, kind, layer: id, x: cx, y: cy, ang, core: k.core, rr: k.rr, tint: Math.floor(r() * TINTS), holes: [] };
      k.holes.forEach((h, j) => { const sid = screws.length; screws.push({ id: sid, p: id, x: h[0], y: h[1], c: 0, wx: hw[j][0], wy: hw[j][1] }); pl.holes.push({ x: h[0], y: h[1], s: sid }); });
      plates.push(pl);
    }
    return { plates, screws };
  }
  function order(def, r) {
    const S = create(Object.assign({}, def, { boxes: [], tray: 99 }));
    const out = [];
    while (S.screws.some((s) => s.on)) {
      const acc = S.screws.filter((s) => s.on && !blocked(S, s.id));
      if (!acc.length) return null;
      const s = acc[Math.floor(r() * acc.length)];
      out.push(s.id); s.on = false;
      const pl = S.plates[s.p];
      if (!pl.holes.some((h) => S.screws[h.s].on)) pl.on = false; else S.pose[pl.id] = restPose(S, pl);
    }
    return out;
  }
  function clone(S) { const T = create(S.def); restore(T, snap(S)); T.tray = S.tray.slice(); return T; }
  function matchMove(S) {
    for (const sc of S.screws) { if (!sc.on || blocked(S, sc.id)) continue; if (S.boxes.some((b) => b && b.c === sc.c && b.n.length < BOX)) return sc.id; }
    return -1;
  }
  function solve(S0, limit) {
    let nodes = 0; const seen = new Set();
    function key(S) { return S.screws.map((s) => (s.on ? 1 : 0)).join('') + '|' + S.tray.filter((x) => x >= 0).map((x) => S.screws[x].c).sort().join(',') + '|' + S.boxes.map((b) => (b ? b.c + ':' + b.n.length : '-')).join(','); }
    function dfs(S, path) {
      if (++nodes > limit) return null;
      for (;;) { if (S.over) break; const m = matchMove(S); if (m < 0) break; pick(S, m); S.ev.length = 0; path.push(m); }
      if (S.won) return path;
      if (S.over) return null;
      const k = key(S); if (seen.has(k)) return null; seen.add(k);
      const inT = {}; for (const x of S.tray) if (x >= 0) inT[S.screws[x].c] = (inT[S.screws[x].c] || 0) + 1;
      const qi = {}; S.queue.forEach((c, j) => { if (qi[c] == null) qi[c] = j; });
      const acc = accessible(S).sort((a, b) => { const ca = S.screws[a].c, cb = S.screws[b].c; return ((inT[cb] || 0) * 4 - (qi[cb] != null ? qi[cb] : 99)) - ((inT[ca] || 0) * 4 - (qi[ca] != null ? qi[ca] : 99)); });
      for (const sid of acc) {
        if (!dest(S, S.screws[sid].c)) continue;
        const T = clone(S); pick(T, sid); T.ev.length = 0;
        const r = dfs(T, path.concat([sid])); if (r) return r;
        if (nodes > limit) return null;
      }
      return null;
    }
    const r = dfs(clone(S0), []);
    return r ? { moves: r, nodes } : null;
  }
  function simulate(def, O) {
    const S = create(def);
    for (const sid of O) { if (!canPick(S, sid)) return null; pick(S, sid); S.ev.length = 0; if (S.over && !S.won) return null; }
    return S.won ? S.peak : null;
  }
  function gen(i, seed, over) {
    const P = Object.assign(params(i), over || {});
    const r = rng(seed * 7919 + i * 104729 + 17);
    for (let tries = 0; tries < 200; tries++) {
      const geo = geometry(r, P);
      if (geo.plates.length < Math.max(2, P.plates - 1) || geo.screws.length % BOX !== 0 || geo.screws.length < 6) continue;
      const def = { plates: geo.plates, screws: geo.screws, boxes: [], tray: P.tray, seed, i };
      if (def.plates.some((p) => p.holes.length === 1 && Math.hypot(p.holes[0].x, p.holes[0].y) > 0.05)) continue;
      const O = order(def, r); if (!O) continue;
      const NB = O.length / BOX, pal = [];
      for (let c = 0; c < P.colors; c++) pal.push(c);
      for (let a = pal.length - 1; a > 0; a--) { const b = Math.floor(r() * (a + 1)); [pal[a], pal[b]] = [pal[b], pal[a]]; }
      const boxes = []; for (let b = 0; b < NB; b++) boxes.push(b < pal.length ? pal[b] : pal[Math.floor(r() * pal.length)]);
      for (let sw = P.swaps; sw >= 0; sw = sw > 6 ? Math.floor(sw * 0.7) : sw - 1) {
        let best = null;
        for (let att = 0; att < 12; att++) {
          const slot = O.map((_, k) => Math.floor(k / BOX));
          for (let m = 0; m < sw; m++) { const a = Math.floor(r() * slot.length), b = Math.min(slot.length - 1, a + 1 + Math.floor(r() * 5)); [slot[a], slot[b]] = [slot[b], slot[a]]; }
          const d2 = Object.assign({}, def, { boxes });
          d2.screws = def.screws.map((s) => Object.assign({}, s));
          O.forEach((sid, k) => { d2.screws[sid].c = boxes[slot[k]]; });
          let pk = simulate(d2, O);
          if (pk == null && P.solve) { const rs = solve(create(d2), P.solve); if (rs) pk = P.peak; }
          if (pk != null && pk <= P.peak && (!best || pk > best.pk)) best = { pk, d2 };
          if (best && best.pk === P.peak) break;
        }
        if (best) { best.d2.peak = best.pk; best.d2.n = O.length; return best.d2; }
      }
    }
    return null;
  }

  const R2 = (v) => Math.round(v * 100) / 100;
  function pack(d) {
    return { b: d.boxes, t: d.tray, p: d.plates.map((pl) => [pl.kind, R2(pl.x), R2(pl.y), R2(pl.ang), pl.tint, R2(pl.rr), pl.core.map((q) => [R2(q[0]), R2(q[1])]), pl.holes.map((h) => [R2(h.x), R2(h.y), d.screws[h.s].c])]) };
  }
  function unpack(o) {
    const plates = [], screws = [];
    o.p.forEach((a, id) => {
      const pl = { id, kind: a[0], layer: id, x: a[1], y: a[2], ang: a[3], tint: a[4], rr: a[5], core: a[6], holes: [] };
      a[7].forEach((h) => { const sid = screws.length; screws.push({ id: sid, p: id, x: h[0], y: h[1], c: h[2] }); pl.holes.push({ x: h[0], y: h[1], s: sid }); });
      plates.push(pl);
    });
    return { plates, screws, boxes: o.b.slice(), tray: o.t, n: screws.length };
  }
  const api = { BW, BH, RS, BOX, KINDS, pack, unpack, snap, restore, solve, clone, rot, toW, create, pick, canPick, blocked, screwW, restPose, accessible, hint, addSlot, trayCount, stuck, gen, params, coreDist };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VU = api;
})(typeof window !== 'undefined' ? window : globalThis);
