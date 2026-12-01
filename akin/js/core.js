'use strict';
(function (root) {
  const W = 9, H = 16, DT = 1 / 60;
  const CAN_Y = 14.6, BASE_Y = 15.3;
  const SP = { blue: 3.5, red: 1.5, brute: 0.8, giant: 2.4 };
  const RAD = { blue: 0.17, red: 0.18, brute: 0.42, giant: 0.48 };
  const CAP = 520;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function gateX(g, t) { return g.mx ? g.x + Math.sin(t * (g.ms || 1) + (g.ph || 0)) * g.mx : g.x; }
  function wallX(w, t) { return w.mx ? w.x + Math.sin(t * (w.ms || 1) + (w.ph || 0)) * w.mx : w.x; }

  function create(L, seed, up) {
    const f = L.fort;
    up = up || {};
    const hpMax = 10 + 2 * (up.wall || 0);
    return {
      L, t: 0, rnd: rng(seed || 7), cx: W / 2, tx: W / 2, fire: false, shotT: 0,
      rate: (L.rate || 0.12) * (1 - 0.07 * (up.rate || 0)),
      charge: 0, chargeMax: (L.charge || 30) - 3 * (up.giant || 0), giantHp: (L.giant || 14) + 4 * (up.giant || 0),
      hp: hpMax, hpMax, bombs: [], bombT: L.boss ? (L.boss.first || 5) : 0,
      fort: { x: f.x == null ? W / 2 : f.x, y: 1.3, w: f.w || 2.8, hp: f.hp, max: f.hp, hitT: -9 },
      blue: [], red: [], gates: L.gates.map((g) => Object.assign({ cx: g.x, cnt: 0, flash: -9 }, g)),
      walls: (L.walls || []).map((w) => Object.assign({ cx: w.x }, w)),
      spawnT: L.enemy.start == null ? 2.5 : L.enemy.start, waves: 0, pace: 1,
      won: false, lost: false, over: false, shots: 0, ev: [], baseHitT: -9,
    };
  }

  function unit(S, kind, x, y, vx, vy, mask) {
    const hp = kind === 'giant' ? S.giantHp : kind === 'brute' ? (S.L.enemy.bhp || 12) : 1;
    return { k: kind, x, y, vx, vy, r: RAD[kind], sp: SP[kind], hp, max: hp, m: mask || 0, dead: false, born: S.t };
  }

  function shoot(S) {
    S.shots++;
    const j = (S.rnd() - 0.5) * 0.16;
    if (S.charge >= S.chargeMax) {
      S.charge = 0;
      S.blue.push(unit(S, 'giant', S.cx, CAN_Y - 0.6, 0, -SP.giant));
      S.ev.push({ k: 'giant', x: S.cx, y: CAN_Y - 0.6 });
    } else {
      S.charge++;
      if (S.blue.length < CAP) S.blue.push(unit(S, 'blue', S.cx + j, CAN_Y - 0.55, (S.rnd() - 0.5) * 0.3, -SP.blue));
      S.ev.push({ k: 'shot' });
    }
  }

  function spawnWave(S) {
    const E = S.L.enemy, f = S.fort;
    S.waves++;
    S.carry = (S.carry || 0) + (E.n || 1) * (E.mul || 1);
    const n = Math.floor(S.carry); S.carry -= n;
    for (let i = 0; i < n; i++) {
      const x = f.x + (S.rnd() - 0.5) * (f.w - 0.5);
      S.red.push(unit(S, 'red', x, f.y + 1.1 + S.rnd() * 0.3, (S.rnd() - 0.5) * 0.4, SP.red));
    }
    if (E.brute) S.bcarry = (S.bcarry || 0) + (E.mul || 1) / E.brute;
    if (S.bcarry >= 1) S.bcarry -= 1, S.red.push(unit(S, 'brute', f.x + (S.rnd() - 0.5) * 1.2, f.y + 1.3, 0, SP.brute));
  }

  function hitWalls(S, u) {
    for (const w of S.walls) {
      const hx = w.w / 2, hy = w.h / 2, wx = w.cx;
      const px = clamp(u.x, wx - hx, wx + hx), py = clamp(u.y, w.y - hy, w.y + hy);
      let dx = u.x - px, dy = u.y - py, d2 = dx * dx + dy * dy;
      if (d2 >= u.r * u.r) continue;
      if (d2 < 1e-9) {
        const ox = hx - Math.abs(u.x - wx), oy = hy - Math.abs(u.y - w.y);
        if (ox < oy) { dx = u.x < wx ? -1 : 1; dy = 0; u.x = wx + dx * (hx + u.r); }
        else { dx = 0; dy = u.y < w.y ? -1 : 1; u.y = w.y + dy * (hy + u.r); }
      } else {
        const d = Math.sqrt(d2), push = u.r - d;
        u.x += dx / d * push; u.y += dy / d * push;
      }
      if (Math.abs(dy) >= Math.abs(dx)) {
        const lo = wx - hx - u.r * 2 > 0.02, ro = wx + hx + u.r * 2 < W - 0.02;
        const side = lo && ro ? (u.x < wx ? -1 : 1) : lo ? -1 : 1;
        u.vx = side * u.sp * 0.95; u.vy *= 0.1; u.slide = side;
      } else u.vx *= 0.2;
    }
  }

  function applyGate(S, g, u, i) {
    u.m |= 1 << i;
    g.flash = S.t;
    const room = () => S.blue.length < CAP;
    const clone = (mask) => {
      if (!room()) return;
      const c = unit(S, 'blue', u.x + (S.rnd() - 0.5) * 0.6, u.y - S.rnd() * 0.3, (S.rnd() - 0.5) * 2.4, u.vy, mask);
      S.blue.push(c);
    };
    if (g.op === 'x' || g.op === '+') {
      const k = g.op === 'x' ? (u.k === 'giant' ? g.n : g.n - 1) : g.n;
      for (let j = 0; j < k; j++) clone(u.m);
      S.ev.push({ k: 'gate', n: k });
    } else if (g.op === '/') {
      if (u.k === 'giant') { u.hp = Math.max(1, Math.ceil(u.hp / g.n)); return; }
      g.cnt++;
      if (g.cnt % g.n !== 0) { u.dead = true; S.ev.push({ k: 'poof', x: u.x, y: u.y }); }
    }
  }

  function separate(list) {
    if (list.length < 2) return;
    const G = new Map(), cs = 0.5;
    for (const u of list) {
      if (u.dead) continue;
      const key = ((u.x / cs) | 0) * 1000 + (((u.y + 4) / cs) | 0);
      let a = G.get(key); if (!a) G.set(key, a = []); a.push(u);
    }
    for (const u of list) {
      if (u.dead) continue;
      const gx = (u.x / cs) | 0, gy = ((u.y + 4) / cs) | 0;
      for (let ix = gx - 1; ix <= gx + 1; ix++) for (let iy = gy - 1; iy <= gy + 1; iy++) {
        const a = G.get(ix * 1000 + iy); if (!a) continue;
        for (const v of a) {
          if (v === u || v.dead) continue;
          let dx = v.x - u.x, dy = v.y - u.y; const rr = (u.r + v.r) * 0.92, d2 = dx * dx + dy * dy;
          if (d2 >= rr * rr) continue;
          let d = Math.sqrt(d2);
          if (d < 1e-4) { dx = 0.01; dy = 0; d = 0.01; }
          const push = (rr - d) * 0.25, mu = v.r * v.r / (u.r * u.r + v.r * v.r);
          u.x -= dx / d * push * mu * 2; u.y -= dy / d * push * mu * 2;
        }
      }
      u.x = clamp(u.x, u.r, W - u.r);
    }
  }

  function step(S, inp) {
    if (S.over) return;
    const dt = DT, f = S.fort;
    S.t += dt;
    if (inp) { S.tx = clamp(inp.x, 0.6, W - 0.6); S.fire = !!inp.fire; }
    const mv = 18 * dt, ddx = S.tx - S.cx;
    S.cx += clamp(ddx, -mv, mv);
    for (const g of S.gates) g.cx = gateX(g, S.t);
    for (const w of S.walls) w.cx = wallX(w, S.t);

    S.shotT -= dt;
    if (S.fire && S.shotT <= 0) { S.shotT += S.rate; if (S.shotT < 0) S.shotT = 0; shoot(S); }
    if (!S.fire && S.shotT < 0) S.shotT = 0;

    S.spawnT -= dt;
    if (S.spawnT <= 0) {
      spawnWave(S);
      const E = S.L.enemy;
      S.pace = Math.max(E.min || 0.55, S.pace * (E.ramp || 0.985));
      S.spawnT = E.every * S.pace * (f.hp < f.max / 2 ? 0.8 : 1);
    }

    const near = f.y + 5;
    for (const u of S.blue) {
      let dx, dy;
      if (u.y < near) {
        const ax = clamp(u.x, f.x - f.w / 2 + 0.35, f.x + f.w / 2 - 0.35);
        const ex = ax - u.x, ey = f.y - u.y, d = Math.hypot(ex, ey) || 1;
        dx = ex / d * u.sp; dy = ey / d * u.sp;
      } else { dx = 0; dy = -u.sp; }
      const a = Math.min(1, 2.6 * dt);
      if (u.slide) { u.slide = 0; } else { u.vx += (dx - u.vx) * a; u.vy += (dy - u.vy) * a; }
      u.x += u.vx * dt; u.y += u.vy * dt;
      if (S.walls.length) hitWalls(S, u);
      u.x = clamp(u.x, u.r, W - u.r);
      for (let i = 0; i < S.gates.length; i++) {
        if (u.m & (1 << i)) continue;
        const g = S.gates[i];
        if (Math.abs(u.x - g.cx) < g.w / 2 && Math.abs(u.y - g.y) < 0.22) { applyGate(S, g, u, i); if (u.dead) break; }
      }
      if (!u.dead && u.y - u.r < f.y + 0.85 && Math.abs(u.x - f.x) < f.w / 2 + u.r) {
        u.dead = true; f.hp -= u.hp; f.hitT = S.t;
        S.ev.push({ k: 'fort', x: u.x, y: f.y + 0.85, n: u.hp });
      }
      if (u.y < -1) u.dead = true;
    }

    for (const u of S.red) {
      const dx = u.vx * 0.99, dy = u.sp;
      const a = Math.min(1, 2 * dt);
      if (u.slide) { u.slide = 0; } else { u.vx += (dx - u.vx) * a; u.vy += (dy - u.vy) * a; }
      u.x += u.vx * dt; u.y += u.vy * dt;
      if (S.walls.length) hitWalls(S, u);
      u.x = clamp(u.x, u.r, W - u.r);
      if (u.y >= BASE_Y) {
        u.dead = true; S.hp -= u.k === 'brute' ? 3 : 1; S.baseHitT = S.t;
        S.ev.push({ k: 'base', x: u.x, y: BASE_Y });
      }
    }

    separate(S.blue); separate(S.red);
    if (S.red.length && S.blue.length) {
      const G = new Map(), cs = 1;
      for (const r of S.red) {
        if (r.dead) continue;
        const key = ((r.x / cs) | 0) * 100 + ((r.y + 2) / cs | 0);
        let a = G.get(key); if (!a) G.set(key, a = []); a.push(r);
      }
      for (const b of S.blue) {
        if (b.dead) continue;
        const gx = (b.x / cs) | 0, gy = ((b.y + 2) / cs) | 0;
        for (let ix = gx - 1; ix <= gx + 1 && !b.dead; ix++) for (let iy = gy - 1; iy <= gy + 1 && !b.dead; iy++) {
          const a = G.get(ix * 100 + iy); if (!a) continue;
          for (const r of a) {
            if (r.dead) continue;
            const ex = r.x - b.x, ey = r.y - b.y, rr = r.r + b.r;
            if (ex * ex + ey * ey > rr * rr) continue;
            const d = Math.min(r.hp, b.hp);
            r.hp -= d; b.hp -= d;
            if (r.hp <= 0) r.dead = true;
            if (b.hp <= 0) b.dead = true;
            S.ev.push({ k: 'pop', x: (r.x + b.x) / 2, y: (r.y + b.y) / 2, big: r.k === 'brute' || b.k === 'giant', dead: r.dead });
            if (b.dead) break;
          }
        }
      }
    }

    if (S.L.boss) boss(S);
    S.blue = S.blue.filter((u) => !u.dead);
    S.red = S.red.filter((u) => !u.dead);
    if (f.hp <= 0) { f.hp = 0; S.won = true; S.over = true; S.ev.push({ k: 'win' }); }
    else if (S.hp <= 0) { S.hp = 0; S.lost = true; S.over = true; S.ev.push({ k: 'lose' }); }
  }

  function stars(S) { const q = S.hp / S.hpMax; return !S.won ? 0 : q >= 0.8 ? 3 : q >= 0.4 ? 2 : 1; }

  function boss(S) {
    const B = S.L.boss;
    if (!B) return;
    S.bombT -= DT;
    if (S.bombT <= 0) {
      S.bombT = B.every;
      let best = null, bn = -1;
      const pool = S.blue.filter((u) => u.y > 4 && u.y < 12.5);
      for (let i = 0; i < 6 && pool.length; i++) {
        const c = pool[(S.rnd() * pool.length) | 0];
        let n = 0; for (const u of pool) if ((u.x - c.x) ** 2 + (u.y - c.y) ** 2 < B.r * B.r) n++;
        if (n > bn) { bn = n; best = c; }
      }
      if (best) {
        const ty = best.y - best.sp * (B.warn || 1.1) * 0.5;
        S.bombs.push({ x: best.x, y: Math.max(3.5, ty), t0: S.t, land: S.t + (B.warn || 1.1), r: B.r });
        S.ev.push({ k: 'launch', x: S.fort.x, y: S.fort.y });
      }
    }
    for (const b of S.bombs) {
      if (b.done || S.t < b.land) continue;
      b.done = true;
      for (const u of S.blue) {
        if ((u.x - b.x) ** 2 + (u.y - b.y) ** 2 > (b.r + u.r) ** 2) continue;
        if (u.k === 'giant') { u.hp -= 6; if (u.hp <= 0) u.dead = true; } else u.dead = true;
      }
      S.ev.push({ k: 'boom', x: b.x, y: b.y, r: b.r });
    }
    S.bombs = S.bombs.filter((b) => !b.done);
  }

  function bot(S, o) {
    o = o || {};
    if (o.still != null) return { x: o.still, fire: true };
    const travelTo = (y) => (CAN_Y - 0.55 - y) / SP.blue;
    let best = null, bv = -1;
    for (let i = 0; i < S.gates.length; i++) {
      const g = S.gates[i];
      if (g.op === '/') continue;
      const v = g.op === 'x' ? g.n : 1 + g.n / 8;
      const tt = travelTo(g.y), px = gateX(g, S.t + tt);
      let blocked = false;
      for (const w of S.walls) if (w.y > g.y && w.y < CAN_Y && Math.abs(wallX(w, S.t + travelTo(w.y)) - px) < w.w / 2 + 0.1) blocked = true;
      if (blocked) continue;
      let bad = false;
      for (const h of S.gates) if (h.op === '/' && h.y > g.y && Math.abs(gateX(h, S.t + travelTo(h.y)) - px) < h.w / 2 + 0.15) bad = true;
      const score = v * (bad ? 0.3 : 1) + (g.y > 8 ? 0.01 : 0);
      if (score > bv) { bv = score; best = px; }
    }
    let x = best == null ? S.fort.x : best;
    let threat = null;
    for (const r of S.red) if (r.y > 10.5 && (!threat || r.y > threat.y)) threat = r;
    if (threat && (threat.k === 'brute' || threat.y > 12.5)) x = threat.x;
    if (o.noise) x += Math.sin(S.t * 1.7) * o.noise;
    return { x, fire: true };
  }

  const api = { W, H, DT, CAN_Y, BASE_Y, RAD, SP, create, step, stars, bot, gateX, wallX };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AK = api;
})(typeof window !== 'undefined' ? window : globalThis);
