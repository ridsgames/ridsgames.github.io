'use strict';
(function () {
  const $ = (id) => document.getElementById(id);
  const LEVELS = window.OK_LEVELS;
  const EN = !!(window.RidsDil && RidsDil.en), TX = (tr, en) => (EN ? en : tr);
  const COL = {
    u: ['#3d8bfd', '#a2ccff', '#1d56b8'],
    r: ['#22b865', '#93e8b3', '#0f7a3e'],
    d: ['#ff8a26', '#ffcb94', '#c45606'],
    l: ['#b35af2', '#e0b3ff', '#7a2cbc'],
  };
  const ANG = { r: 0, d: Math.PI / 2, l: Math.PI, u: -Math.PI / 2 };
  const INK = '#1e2547';
  const THEMES = [
    { tr: 'Çayır', en: 'Meadow', g: ['#0d4f40', '#17876a', '#6fd19a'], bok: ['#d3f9d8', '#fff3bf', '#c3fae8'], meta: '#0f5c4a' },
    { tr: 'Deniz', en: 'Sea', g: ['#0a2559', '#1460b8', '#45b8ec'], bok: ['#d0ebff', '#c5f6fa', '#e5dbff'], meta: '#0b2a5e' },
    { tr: 'Gün Batımı', en: 'Sunset', g: ['#3a1a5c', '#a8366d', '#ff9a5c'], bok: ['#ffe8cc', '#ffd8e8', '#fff3bf'], meta: '#3b1d5e' },
    { tr: 'Gece', en: 'Night', g: ['#0a0f30', '#231d66', '#5a3eae'], bok: ['#9ef0ff', '#c4a8ff', '#7dffb2'], meta: '#0b1033' },
  ];
  const GROUP = 25;
  const themeOf = (i) => THEMES[Math.min(THEMES.length - 1, Math.floor(i / GROUP))];
  const HINT_COST = 25, HAM_COST = 40, LIFE_COST = 40;

  const SAVE_KEY = 'okkacisi_v1';
  let save = { lv: {}, coins: 60, sfx: true, vib: true, help: false, hints: 3, tips: {}, daily: { d: '', done: false, streak: 0, last: '' } };
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && typeof s === 'object') {
      save = Object.assign(save, s);
      save.daily = Object.assign({ d: '', done: false, streak: 0, last: '' }, s.daily || {});
      if (!save.lv || typeof save.lv !== 'object') save.lv = {};
      if (!save.tips || typeof save.tips !== 'object') save.tips = {};
    }
  } catch (e) {}
  const store = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };
  const say = (olay, ad) => { if (window.rgSay) window.rgSay(olay, ad); };
  const vib = (ms) => { if (!save.vib) return; try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };

  let ac = null, noiseBuf = null, master = null;
  function actx() {
    if (!save.sfx) return null;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
    return ac;
  }
  function tone(f0, f1, dur, vol, type, delay) {
    const a = actx(); if (!a) return;
    const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(dur, vol, f0, f1, delay, q) {
    const a = actx(); if (!a || !noiseBuf) return;
    const t = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = q || 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1 || f0), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }
  const Sfx = {
    tap: () => tone(660, 520, 0.06, 0.07, 'triangle'),
    fly: (k) => { const f = 520 * Math.pow(2, Math.min(k, 14) / 12); noise(0.26, 0.07, 700, 2600, 0, 0.9); tone(f, f * 1.5, 0.12, 0.07, 'triangle'); tone(f * 2, f * 2.4, 0.06, 0.02, 'sine', 0.02); },
    bump: () => { tone(160, 70, 0.2, 0.18, 'sine'); noise(0.09, 0.12, 500, 300, 0, 1); tone(392, 330, 0.11, 0.05, 'square', 0.1); tone(330, 247, 0.2, 0.05, 'square', 0.2); },
    ice: () => { tone(1900, 1500, 0.05, 0.05, 'triangle'); noise(0.06, 0.05, 5200, 4000, 0, 3); },
    thaw: () => { noise(0.18, 0.07, 3800, 2400, 0, 2); [1568, 2093, 2637].forEach((f, i) => tone(f, f, 0.12, 0.035, 'sine', 0.03 + i * 0.05)); },
    smash: () => { noise(0.25, 0.16, 900, 200, 0, 0.8); tone(220, 60, 0.22, 0.15, 'sine'); },
    win: () => { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, f, 0.3, 0.08, 'triangle', 0.05 + i * 0.09)); },
    hint: () => { [784, 988, 1175].forEach((f, i) => tone(f, f, 0.15, 0.05, 'sine', i * 0.07)); },
    buy: () => { [660, 880, 1320].forEach((f, i) => tone(f, f, 0.12, 0.07, 'triangle', i * 0.06)); },
    lose: () => { [392, 349, 311, 262].forEach((f, i) => tone(f, f * 0.98, 0.22, 0.06, 'triangle', i * 0.16)); },
  };

  let screen = 'home';
  function show(id) {
    for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id);
    screen = id;
    if (id === 'home') { startDemo(); updateHome(); }
    if (id === 'levels') drawLevels();
    if (id === 'records') renderRecords();
    coinsUI();
    requestAnimationFrame(fit);
  }
  let toastT = 0;
  function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 2200); }
  function coinsUI() { for (const e of document.querySelectorAll('.coinN')) e.textContent = save.coins; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeOutBack = (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function arrowPath(c, len, sw, hw, hl) {
    const a = -len / 2, b = len / 2, h = Math.min(hl, len * 0.6);
    c.beginPath(); c.moveTo(a, -sw / 2); c.lineTo(b - h, -sw / 2); c.lineTo(b - h, -hw / 2); c.lineTo(b, 0); c.lineTo(b - h, hw / 2); c.lineTo(b - h, sw / 2); c.lineTo(a, sw / 2); c.closePath();
  }
  function lanes(b) {
    const out = [], vert = b.d === 'u' || b.d === 'd', n = vert ? b.w : b.h, depth = vert ? b.h : b.w;
    for (let k = 0; k < n; k++) out.push(vert ? [b.x + k + 0.5, b.y + b.h / 2] : [b.x + b.w / 2, b.y + k + 0.5]);
    return { pts: out, depth };
  }
  function paintBlock(c, b, x, y, cs) {
    const m = cs * 0.055, w = b.w * cs - 2 * m, h = b.h * cs - 2 * m, r = cs * 0.22, bev = cs * 0.1, col = COL[b.d], lw = Math.max(1.4, cs * 0.045);
    const x0 = x + m, y0 = y + m;
    c.fillStyle = 'rgba(8,12,36,.32)'; rr(c, x0 + cs * 0.02, y0 + cs * 0.08, w, h, r); c.fill();
    c.fillStyle = col[2]; rr(c, x0, y0, w, h, r); c.fill();
    const gr = c.createLinearGradient(0, y0, 0, y0 + h - bev);
    gr.addColorStop(0, col[1]); gr.addColorStop(0.45, col[0]); gr.addColorStop(1, col[0]);
    c.fillStyle = gr; rr(c, x0, y0, w, h - bev, r); c.fill();
    c.fillStyle = 'rgba(255,255,255,.28)'; rr(c, x0 + cs * 0.1, y0 + cs * 0.06, w - cs * 0.2, Math.min(cs * 0.16, h * 0.2), cs * 0.08); c.fill();
    c.lineWidth = lw; c.strokeStyle = INK; rr(c, x0, y0, w, h, r); c.stroke();
    const L = lanes(b), len = L.depth * cs - cs * 0.42, ang = ANG[b.d];
    for (const p of L.pts) {
      const px = x + (p[0] - b.x) * cs, py = y + (p[1] - b.y) * cs - bev * 0.45;
      c.save(); c.translate(px, py); c.rotate(ang);
      arrowPath(c, len, cs * 0.16, cs * 0.46, cs * 0.3);
      c.lineJoin = 'round'; c.lineWidth = Math.max(1.3, cs * 0.04);
      c.save(); c.translate(0, 0); c.restore();
      c.fillStyle = 'rgba(8,12,36,.35)'; c.save(); c.rotate(-ang); c.translate(0, cs * 0.035); c.rotate(ang); arrowPath(c, len, cs * 0.16, cs * 0.46, cs * 0.3); c.fill(); c.restore();
      arrowPath(c, len, cs * 0.16, cs * 0.46, cs * 0.3);
      c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.stroke();
      c.restore();
    }
  }
  const spriteCache = new Map();
  function sprite(b, cs, dpr) {
    const key = b.w + 'x' + b.h + b.d + '|' + cs.toFixed(2) + '|' + dpr;
    let s = spriteCache.get(key);
    if (s) return s;
    if (spriteCache.size > 80) spriteCache.clear();
    const P = Math.ceil(cs * 0.16), cv = document.createElement('canvas');
    cv.width = Math.ceil((b.w * cs + P * 2) * dpr); cv.height = Math.ceil((b.h * cs + P * 2) * dpr);
    const c = cv.getContext('2d'); c.scale(dpr, dpr);
    paintBlock(c, { x: 0, y: 0, w: b.w, h: b.h, d: b.d }, P, P, cs);
    s = { cv, P }; spriteCache.set(key, s);
    return s;
  }
  function paintIce(c, b, x, y, cs, n, t) {
    const m = cs * 0.055, w = b.w * cs - 2 * m, h = b.h * cs - 2 * m, r = cs * 0.22, x0 = x + m, y0 = y + m;
    const gr = c.createLinearGradient(x0, y0, x0 + w, y0 + h);
    gr.addColorStop(0, 'rgba(236,250,255,.78)'); gr.addColorStop(0.5, 'rgba(190,232,255,.5)'); gr.addColorStop(1, 'rgba(150,208,245,.68)');
    c.fillStyle = gr; rr(c, x0, y0, w, h, r); c.fill();
    c.save(); rr(c, x0, y0, w, h, r); c.clip();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = Math.max(1, cs * 0.035); c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0 + w * 0.1, y0 + h * 0.34); c.lineTo(x0 + w * 0.3, y0 + h * 0.14); c.moveTo(x0 + w * 0.16, y0 + h * 0.5); c.lineTo(x0 + w * 0.26, y0 + h * 0.4);
    c.moveTo(x0 + w * 0.68, y0 + h * 0.9); c.lineTo(x0 + w * 0.9, y0 + h * 0.68); c.stroke();
    const sx = x0 - w + ((t * 0.35) % 1.6) * w * 1.6;
    const sh = c.createLinearGradient(sx, y0, sx + w * 0.6, y0 + h); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,.5)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = sh; c.fillRect(x0, y0, w, h);
    c.restore();
    c.lineWidth = Math.max(1.6, cs * 0.05); c.strokeStyle = '#3d8fd1'; rr(c, x0, y0, w, h, r); c.stroke();
    c.lineWidth = Math.max(1, cs * 0.025); c.strokeStyle = 'rgba(255,255,255,.8)'; rr(c, x0 + cs * 0.06, y0 + cs * 0.06, w - cs * 0.12, h - cs * 0.12, r * 0.7); c.stroke();
    const cx = x + b.w * cs / 2, cy = y + b.h * cs / 2, rad = cs * 0.25;
    c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(cx, cy, rad, 0, 7); c.fill();
    c.lineWidth = Math.max(1.4, cs * 0.045); c.strokeStyle = '#3d8fd1'; c.stroke();
    const fs = Math.round(cs * 0.36);
    c.font = `800 ${fs}px 'Baloo 2', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#17507f'; c.fillText(String(n), cx, cy + fs * 0.08);
  }

  function Board(cv, opts) {
    const B = { cv, cx: cv.getContext('2d'), w: 0, h: 0, dpr: 1, demo: !!opts.demo, parts: [], blocks: [], cs: 30, ox: 0, oy: 0, hint: -1, fx: [] };
    B.load = function (L) {
      B.W = L.W; B.H = L.H;
      B.blocks = L.blocks.map((b) => Object.assign({}, b, { gone: false, v: { fly: null, bump: null, sh: 0, shx: 0, shy: 0, flash: 0, thaw: 0, pop: 0, smash: null } }));
      B.g = OK.grid(B.W, B.H, B.blocks);
      B.mask = new Uint8Array(B.W * B.H); for (let i = 0; i < B.g.length; i++) if (B.g[i] >= 0) B.mask[i] = 1;
      B.parts = []; B.hint = -1; B.fx = []; B.left = B.blocks.length;
      B.relayout();
    };
    B.resize = function () {
      const r = cv.getBoundingClientRect(); B.dpr = Math.min(2.5, window.devicePixelRatio || 1);
      B.w = r.width; B.h = r.height; const cw = Math.round(B.w * B.dpr), ch = Math.round(B.h * B.dpr);
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      B.relayout();
    };
    B.relayout = function () {
      if (!B.W || !B.w) return;
      const pad = B.demo ? 6 : 10, top = B.padTop || 0;
      B.cs = Math.max(8, Math.min((B.w - pad * 2) / (B.W + 0.5), (B.h - pad * 2 - top) / (B.H + 0.5), B.demo ? 46 : 68));
      B.ox = (B.w - B.cs * B.W) / 2; B.oy = top + (B.h - top - B.cs * B.H) / 2;
    };
    B.at = function (x, y) {
      const X = Math.floor((x - B.ox) / B.cs), Y = Math.floor((y - B.oy) / B.cs);
      if (X < 0 || Y < 0 || X >= B.W || Y >= B.H) return -1;
      return B.g[Y * B.W + X];
    };
    B.free = function () { return OK.free(B, B.blocks, B.g); };
    B.check = function (i) { return OK.sweep(B.W, B.H, B.g, B.blocks[i], i); };
    function take(i) {
      const b = B.blocks[i]; b.gone = true; B.left--;
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) B.g[y * B.W + x] = -1;
      for (const o of B.blocks) if (!o.gone && o.ice > 0) { o.ice--; if (!o.ice) { o.v.thaw = 1; burstAt(o, ['#ffffff', '#d0f4ff', '#a5d8ff'], 14, 0.07); if (!B.demo) Sfx.thaw(); } }
      if (B.hint === i) B.hint = -1;
    }
    B.tap = function (i) {
      const b = B.blocks[i];
      if (!b || b.gone || b.v.bump) return 'busy';
      if (b.ice > 0) { b.v.sh = 0.35; b.v.shx = 1; b.v.shy = 0; return 'ice'; }
      const s = B.check(i);
      if (s.hit < 0) {
        take(i);
        b.v.fly = { t: 0 };
        const cx = B.ox + (b.x + b.w / 2) * B.cs, cy = B.oy + (b.y + b.h / 2) * B.cs, v = OK.V[b.d];
        for (let k = 0; k < 8; k++) B.parts.push({ x: cx - v[0] * B.cs * 0.3 + (Math.random() - 0.5) * B.cs * 0.5, y: cy - v[1] * B.cs * 0.3 + (Math.random() - 0.5) * B.cs * 0.5, vx: -v[0] * B.cs * (1 + Math.random() * 2) + (Math.random() - 0.5) * B.cs, vy: -v[1] * B.cs * (1 + Math.random() * 2) + (Math.random() - 0.5) * B.cs, g: 0, life: 0.35 + Math.random() * 0.2, max: 0.5, s: B.cs * (0.05 + Math.random() * 0.06), col: 'rgba(255,255,255,.8)', k: 'd', rot: 0, vr: 0 });
        return 'fly';
      }
      b.v.bump = { t: 0, dist: s.dist, hit: s.hit, hitDone: false };
      return 'bump';
    };
    B.smash = function (i) {
      const b = B.blocks[i]; if (!b || b.gone) return false;
      take(i); b.v.smash = { t: 0 };
      burstAt(b, [COL[b.d][0], COL[b.d][1], '#ffffff', INK], 22, 0.09);
      return true;
    };
    function burstAt(b, cols, n, s) {
      const cx = B.ox + (b.x + b.w / 2) * B.cs, cy = B.oy + (b.y + b.h / 2) * B.cs;
      for (let k = 0; k < n; k++) {
        const a = Math.random() * Math.PI * 2, sp = (0.6 + Math.random()) * B.cs * 4;
        B.parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - B.cs * 2, g: B.cs * 14, life: 0.5 + Math.random() * 0.4, max: 0.9, s: B.cs * s * (0.6 + Math.random() * 0.8), col: cols[k % cols.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, k: k % 3 ? 'c' : 's' });
      }
    }
    B.burstAt = burstAt;
    B.step = function (dt) {
      const cs = B.cs;
      for (let i = 0; i < B.blocks.length; i++) {
        const b = B.blocks[i], v = b.v;
        v.sh = Math.max(0, v.sh - dt * 2.4); v.flash = Math.max(0, v.flash - dt * 3); v.thaw = Math.max(0, v.thaw - dt * 2.5); v.pop = Math.max(0, v.pop - dt * 4);
        if (v.fly) { v.fly.t += dt; if (v.fly.t > 2.5) v.fly = null; }
        if (v.smash) { v.smash.t += dt; if (v.smash.t > 0.3) v.smash = null; }
        if (v.bump) {
          const bp = v.bump; bp.t += dt;
          const D = bp.dist * cs + cs * 0.12, tf = Math.max(0.07, D / (cs * 24));
          if (!bp.hitDone && bp.t >= tf) {
            bp.hitDone = true; v.flash = 1;
            const o = B.blocks[bp.hit], u = OK.V[b.d];
            if (o) { o.v.sh = 0.5; o.v.shx = u[0]; o.v.shy = u[1]; o.v.flash = 0.6; }
            const e = OK.edge(b)[0], cx = B.ox + (e[0] + 0.5 + u[0] * (0.5 + bp.dist)) * cs, cy = B.oy + (e[1] + 0.5 + u[1] * (0.5 + bp.dist)) * cs;
            for (let k = 0; k < 9; k++) { const a = Math.random() * Math.PI * 2, sp = (0.5 + Math.random()) * cs * 3; B.parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0, life: 0.35 + Math.random() * 0.2, max: 0.5, s: cs * (0.06 + Math.random() * 0.05), col: k % 2 ? '#ffe066' : '#ffffff', k: 's', rot: Math.random() * 6, vr: 8 }); }
            if (B.onHit) B.onHit(i);
          }
          if (bp.t >= tf + 0.34) v.bump = null;
        }
      }
      for (let i = B.parts.length - 1; i >= 0; i--) {
        const p = B.parts[i]; p.life -= dt; if (p.life <= 0) { B.parts.splice(i, 1); continue; }
        p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.vx *= Math.pow(0.2, dt); if (!p.g) p.vy *= Math.pow(0.2, dt);
      }
    };
    B.busy = function () { for (const b of B.blocks) if (b.v.fly || b.v.bump || b.v.smash) return true; return false; };
    B.flying = function () { for (const b of B.blocks) if (b.v.fly || b.v.smash) return true; return false; };
    B.draw = function (t) {
      const c = B.cx, cs = B.cs; c.setTransform(B.dpr, 0, 0, B.dpr, 0, 0); c.clearRect(0, 0, B.w, B.h);
      if (!B.W) return;
      const px = B.ox - cs * 0.22, py = B.oy - cs * 0.22, pw = B.W * cs + cs * 0.44, ph = B.H * cs + cs * 0.44;
      c.fillStyle = 'rgba(6,14,40,.26)'; rr(c, px, py + cs * 0.1, pw, ph, cs * 0.4); c.fill();
      c.fillStyle = 'rgba(255,255,255,.1)'; rr(c, px, py, pw, ph, cs * 0.4); c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.18)'; c.stroke();
      for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) {
        if (!B.mask[y * B.W + x]) continue;
        c.fillStyle = 'rgba(4,10,34,.2)'; rr(c, B.ox + x * cs + cs * 0.1, B.oy + y * cs + cs * 0.1, cs * 0.8, cs * 0.8, cs * 0.2); c.fill();
      }
      const late = [];
      for (let i = 0; i < B.blocks.length; i++) {
        const b = B.blocks[i], v = b.v;
        if (b.gone && !v.fly && !v.smash) continue;
        if (v.fly || v.bump || v.smash) { late.push(i); continue; }
        drawOne(c, b, t, 0, 0, 1, 1, 1);
      }
      if (B.hint >= 0 && B.blocks[B.hint] && !B.blocks[B.hint].gone) {
        const b = B.blocks[B.hint], x = B.ox + b.x * cs, y = B.oy + b.y * cs, k = (Math.sin(t * 6) + 1) / 2;
        c.save(); c.shadowColor = 'rgba(105,255,156,.9)'; c.shadowBlur = cs * 0.4;
        c.lineWidth = cs * 0.09; c.strokeStyle = `rgba(105,255,156,${0.65 + k * 0.35})`;
        rr(c, x - cs * 0.02 - k * cs * 0.06, y - cs * 0.02 - k * cs * 0.06, b.w * cs + cs * 0.04 + k * cs * 0.12, b.h * cs + cs * 0.04 + k * cs * 0.12, cs * 0.28); c.stroke(); c.restore();
        const ph2 = (t * 1.2) % 1, cx = x + b.w * cs / 2, cy = y + b.h * cs / 2;
        c.beginPath(); c.arc(cx, cy, cs * (0.25 + ph2 * 0.5), 0, 7); c.lineWidth = cs * 0.06; c.strokeStyle = `rgba(255,255,255,${(1 - ph2) * 0.8})`; c.stroke();
      }
      for (const i of late) {
        const b = B.blocks[i], v = b.v, u = OK.V[b.d];
        if (v.fly) {
          const T = v.fly.t, t0 = 0.05;
          let s;
          if (T < t0) s = -Math.sin((T / t0) * Math.PI) * cs * 0.1;
          else { const q = T - t0; s = cs * (5 * q + 0.5 * 150 * q * q); }
          const sp = T < t0 ? 0 : cs * (5 + 150 * (T - t0)), st = clamp(sp / (cs * 60), 0, 0.22);
          const sx = 1 + (u[0] ? st : -st * 0.5), sy = 1 + (u[1] ? st : -st * 0.5);
          if (T >= t0) for (let k = 3; k >= 1; k--) drawOne(c, b, t, u[0] * (s - k * cs * 0.32 * (0.4 + st * 4)), u[1] * (s - k * cs * 0.32 * (0.4 + st * 4)), sx, sy, 0.16 / k);
          drawOne(c, b, t, u[0] * s, u[1] * s, sx, sy, 1);
          const bx = B.ox + b.x * cs + u[0] * s, by = B.oy + b.y * cs + u[1] * s;
          if (bx > B.w + cs || by > B.h + cs || bx + b.w * cs < -cs || by + b.h * cs < -cs) v.fly = null;
        } else if (v.smash) {
          const k = v.smash.t / 0.3;
          drawOne(c, b, t, 0, 0, 1 - k * 0.8, 1 - k * 0.8, 1 - k);
        } else if (v.bump) {
          const bp = v.bump, D = bp.dist * cs + cs * 0.12, tf = Math.max(0.07, D / (cs * 24));
          let s;
          if (bp.t < tf) s = D * (bp.t / tf); else s = D * (1 - easeOutBack(clamp((bp.t - tf) / 0.34, 0, 1)));
          const sq = bp.t >= tf ? Math.max(0, 1 - (bp.t - tf) / 0.12) * 0.12 : 0;
          drawOne(c, b, t, u[0] * s, u[1] * s, 1 - (u[0] ? sq : -sq * 0.5), 1 - (u[1] ? sq : -sq * 0.5), 1);
        }
      }
      for (const p of B.parts) {
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = clamp(p.life / p.max * 1.6, 0, 1); c.fillStyle = p.col;
        if (p.k === 'c') c.fillRect(-p.s, -p.s * 0.5, p.s * 2, p.s);
        else if (p.k === 's') { c.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, r = k % 2 ? p.s * 0.45 : p.s * 1.2; k ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
        else { c.beginPath(); c.arc(0, 0, p.s, 0, 7); c.fill(); }
        c.restore();
      }
    };
    function drawOne(c, b, t, dx, dy, sx, sy, alpha) {
      const cs = B.cs, v = b.v, sp = sprite(b, cs, B.dpr);
      let x = B.ox + b.x * cs + dx, y = B.oy + b.y * cs + dy;
      if (v.sh > 0) { const a = Math.sin(v.sh * 46) * v.sh * cs * 0.16; x += v.shx * a; y += v.shy * a; }
      const w = b.w * cs, h = b.h * cs, pop = v.pop > 0 ? 1 + Math.sin(v.pop * Math.PI) * 0.08 : 1;
      c.save(); c.globalAlpha = alpha;
      c.translate(x + w / 2, y + h / 2); c.scale(sx * pop, sy * pop); c.translate(-w / 2, -h / 2);
      c.drawImage(sp.cv, -sp.P, -sp.P, sp.cv.width / B.dpr, sp.cv.height / B.dpr);
      if (v.flash > 0) { c.globalAlpha = alpha * v.flash * 0.55; c.fillStyle = '#ff2d3d'; rr(c, cs * 0.055, cs * 0.055, w - cs * 0.11, h - cs * 0.11, cs * 0.22); c.fill(); }
      if (b.ice > 0 && !b.gone) { c.globalAlpha = alpha; paintIce(c, b, 0, 0, cs, b.ice, t); }
      if (v.thaw > 0) { c.globalAlpha = alpha * v.thaw; c.fillStyle = '#ffffff'; rr(c, cs * 0.055, cs * 0.055, w - cs * 0.11, h - cs * 0.11, cs * 0.22); c.fill(); }
      c.restore();
    }
    return B;
  }
  function confetti(B) {
    const cols = ['#ff4d6d', '#ffd43b', '#4dabf7', '#51cf66', '#ff922b', '#b35af2', '#fff'];
    for (let i = 0; i < 120; i++) B.parts.push({ x: Math.random() * B.w, y: -20 - Math.random() * B.h * 0.4, vx: (Math.random() - 0.5) * 80, vy: 80 + Math.random() * 160, g: 60, life: 2.6 + Math.random(), max: 3, s: 4 + Math.random() * 4, col: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, k: i % 4 === 0 ? 's' : 'c' });
  }

  const bgc = $('bg'), bgx = bgc.getContext('2d');
  let bgTheme = THEMES[0], bgFrom = null, bgMix = 1;
  const bok = [];
  for (let i = 0; i < 20; i++) bok.push({ x: Math.random(), y: Math.random(), r: 0.03 + Math.random() * 0.11, v: 0.004 + Math.random() * 0.01, ph: Math.random() * 6, c: i % 3 });
  const darts = [];
  for (let i = 0; i < 7; i++) darts.push({ y: Math.random(), x: Math.random(), v: 0.02 + Math.random() * 0.03, s: 0.6 + Math.random() * 0.8, d: i % 4 });
  function setTheme(th) {
    if (th === bgTheme) return; bgFrom = bgTheme; bgTheme = th; bgMix = 0;
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', th.meta);
  }
  const hexCache = {};
  function hexA(hex, a) {
    let c = hexCache[hex]; if (!c) { const n = parseInt(hex.slice(1), 16); c = hexCache[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')';
  }
  function drawBg(t, dt) {
    const d = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight;
    if (bgc.width !== Math.round(w * d) || bgc.height !== Math.round(h * d)) { bgc.width = Math.round(w * d); bgc.height = Math.round(h * d); }
    bgx.setTransform(d, 0, 0, d, 0, 0);
    bgMix = Math.min(1, bgMix + dt * 1.5);
    const paint = (th, a) => {
      bgx.globalAlpha = a;
      const gr = bgx.createLinearGradient(0, 0, w * 0.3, h);
      gr.addColorStop(0, th.g[0]); gr.addColorStop(0.55, th.g[1]); gr.addColorStop(1, th.g[2]);
      bgx.fillStyle = gr; bgx.fillRect(0, 0, w, h);
      const rg = bgx.createRadialGradient(w * 0.5, h * 0.18, 10, w * 0.5, h * 0.18, Math.max(w, h) * 0.7);
      rg.addColorStop(0, 'rgba(255,255,255,.14)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      bgx.fillStyle = rg; bgx.fillRect(0, 0, w, h);
      for (const b of bok) {
        const x = (b.x + Math.sin(t * 0.1 + b.ph) * 0.03) * w, y = ((b.y - t * b.v) % 1 + 1) % 1 * (h + 200) - 100, r = b.r * Math.max(w, h) * 0.6;
        const g2 = bgx.createRadialGradient(x, y, 0, x, y, r), al = 0.09 + 0.07 * Math.sin(t * 0.7 + b.ph);
        g2.addColorStop(0, hexA(th.bok[b.c], al)); g2.addColorStop(0.6, hexA(th.bok[b.c], al * 0.4)); g2.addColorStop(1, hexA(th.bok[b.c], 0));
        bgx.fillStyle = g2; bgx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      bgx.globalAlpha = a * 0.09; bgx.fillStyle = '#fff';
      for (const q of darts) {
        const S = 22 * q.s, dir = q.d, prog = ((q.x + t * q.v) % 1.2) - 0.1;
        let x, y, ang;
        if (dir % 2 === 0) { x = prog * w; y = q.y * h; ang = dir === 0 ? 0 : Math.PI; if (dir === 2) x = w - x; }
        else { y = prog * h; x = q.y * w; ang = dir === 1 ? Math.PI / 2 : -Math.PI / 2; if (dir === 3) y = h - y; }
        bgx.save(); bgx.translate(x, y); bgx.rotate(ang); arrowPath(bgx, S * 2, S * 0.4, S * 1.1, S * 0.75); bgx.fill(); bgx.restore();
      }
      bgx.globalAlpha = 1;
    };
    if (bgFrom && bgMix < 1) { paint(bgFrom, 1); paint(bgTheme, bgMix); } else paint(bgTheme, 1);
    const vg = bgx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,20,0)'); vg.addColorStop(1, 'rgba(0,0,20,.42)');
    bgx.fillStyle = vg; bgx.fillRect(0, 0, w, h);
  }

  const board = Board($('board'), {});
  const demo = Board($('demo'), { demo: true });
  let G = null;
  const done = (i) => !!(save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s);
  const unlocked = (i) => i === 0 || done(i - 1);
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const daySeed = (s) => s.split('-').reduce((a, x) => a * 100 + +x, 0);
  const ovOpen = () => !!document.querySelector('.ov:not([hidden])');
  const tenths = () => clamp(Math.round(G.tm * 10), 5, 99999);
  const clock = (d) => { const sn = Math.floor(d / 10); return Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0') + '.' + (d % 10); };
  const missTx = (p, en) => (p <= 1 ? (en ? 'No mistakes' : 'Hatasız') : (p - 1) + (en ? (p === 2 ? ' mistake' : ' mistakes') : ' hata'));
  const LB = window.RidsSiralama ? RidsSiralama({
    panolar: [{ id: 'ok-gunluk-' + today().replace(/-/g, ''), tr: 'Günün Bulmacası', en: 'Daily Puzzle' }].concat(LEVELS.map((L) => ({ id: 'ok-' + L.id, tr: 'Bölüm ' + L.id, en: 'Level ' + L.id }))),
    dil: () => (EN ? 'en' : 'tr'),
    renk: '#34d17f',
    bicim: (k, dl) => missTx(k.p, dl === 'en') + ' · ' + RidsSiralama.sure(k.d),
    olay: (ad) => say('siralama/' + ad, 'sıralama: ' + ad),
  }) : null;
  const lbBoard = (d) => (d.kind === 'lv' ? 'ok-' + d.id : 'ok-gunluk-' + d.d.replace(/-/g, ''));
  const decoded = {};
  const levelData = (i) => { if (!decoded[i]) decoded[i] = OK.dec(LEVELS[i].s); return decoded[i]; };
  const kindsOf = (L) => { const k = {}; for (const b of L.blocks) { if (b.ice) k.ice = 1; if (b.w * b.h === 4) k.big = 1; else if (b.w * b.h > 1) { if ((b.w > 1) === (b.d === 'l' || b.d === 'r')) k.long = 1; else k.wide = 1; } } return k; };
  const firstOf = {};
  for (let i = 0; i < LEVELS.length; i++) { const k = kindsOf(levelData(i)); for (const n in k) if (firstOf[n] == null) firstOf[n] = i; }

  function start(def) {
    G = { def, hearts: 3, miss: 0, tm: 0, won: false, over: false, ham: false, combo: 0, lastFly: -9, total: def.L.blocks.length, lives: 0 };
    setTheme(def.theme);
    board.load(def.L);
    $('lvName').textContent = def.title;
    show('game');
    heartsUI(); hud(); setHam(false);
    showTip(def.tip || ''); tipT = def.tip ? 5 : 0;
    if (!save.help) openHelp();
  }
  function openLevel(i) {
    i = clamp(i, 0, LEVELS.length - 1);
    let tip = '';
    if (i === 0) tip = TX('Okun gösterdiği yol açık olan bloğa dokun', 'Tap a block whose arrow has a clear path');
    else if (firstOf.long === i) tip = TX('Uzun bloklar da okun yönünde kayar, önleri boş olmalı', 'Long blocks slide the way the arrow points too, their path must be clear');
    else if (firstOf.wide === i) tip = TX('Geniş bloğun önündeki bütün yol boş olmalı', 'A wide block needs its whole path to be clear');
    else if (firstOf.ice === i) tip = TX('Buzlu blok, üstündeki sayı kadar blok gidince çözülür', 'A frozen block thaws after as many blocks as its number have left');
    else if (firstOf.big === i) tip = TX('Büyük bloklar da aynı kurala uyar', 'Big blocks follow the same rule');
    start({ kind: 'lv', i, id: LEVELS[i].id, L: levelData(i), title: TX('Bölüm ', 'Level ') + LEVELS[i].id, theme: themeOf(i), tip });
    say('basladi', 'bölüm başladı'); say('mod/b' + LEVELS[i].id, 'mod: bölüm ' + LEVELS[i].id);
  }
  function dailyLevel(d) {
    const seed = daySeed(d), wd = new Date().getDay(), R = OK.rng(seed);
    const sh = ['rect', 'round', 'oval', 'heart', 'cat', 'hex', 'house', 'ghost', 'mush', 'blob', 'diamond', 'tree'];
    const kind = sh[Math.floor(R() * sh.length)], W = wd === 0 || wd === 6 ? 9 : 8, H = wd === 0 || wd === 6 ? 12 : 11;
    let best = null, bs = Infinity;
    for (let k = 0; k < 6; k++) {
      const L = OK.crop(OK.gen({ W, H, shape: kind, long: 0.22, wide: 0.12, big: wd === 0 || wd === 6 ? 0.05 : 0.03, ice: wd === 3 || wd === 0 ? 3 : 1, iceMax: 9 }, seed * 7 + k));
      const s = OK.solve(L); if (!s) continue;
      const sc = Math.abs(s.first - 4) + Math.abs(L.blocks.length - 62) * 0.05;
      if (sc < bs) { bs = sc; best = L; }
    }
    return best;
  }
  function openDaily() {
    const d = today(), L = dailyLevel(d);
    if (!L) { toast(TX('Günün bulmacası hazırlanamadı', 'Could not prepare the daily puzzle')); return; }
    start({ kind: 'daily', d, L, title: TX('Günün Bulmacası', 'Daily Puzzle'), theme: THEMES[daySeed(d) % 4], tip: '' });
    say('basladi', 'bölüm başladı'); say('mod/gunluk', 'mod: günün bulmacası');
  }
  function hud() {
    const n = board.left;
    $('lvGoal').textContent = TX(n + ' blok kaldı', n + (n === 1 ? ' block left' : ' blocks left'));
    const hc = $('hintCost');
    if (save.hints > 0) { hc.className = 'cost free'; hc.textContent = save.hints; } else { hc.className = 'cost'; hc.innerHTML = '<img src="../pocket-tilt/img/b-coin.webp" alt="">' + HINT_COST; }
    const mc = $('hamCost'); mc.className = 'cost'; mc.innerHTML = '<img src="../pocket-tilt/img/b-coin.webp" alt="">' + HAM_COST;
  }
  function heartsUI(ev) {
    const hs = $('hearts').children;
    for (let k = 0; k < hs.length; k++) {
      const on = k < G.hearts;
      hs[k].classList.toggle('off', !on);
      if (ev === 'lost' && k === G.hearts) { hs[k].classList.remove('lost'); void hs[k].offsetWidth; hs[k].classList.add('lost'); }
      if (ev === 'gain' && k === G.hearts - 1) { hs[k].classList.remove('gain'); void hs[k].offsetWidth; hs[k].classList.add('gain'); }
    }
    if (ev === 'lost') { const h = $('hearts'); h.classList.remove('shake'); void h.offsetWidth; h.classList.add('shake'); }
  }
  let tipT = 0;
  function showTip(s) { const t = $('tip'); t.textContent = s; t.hidden = !s; }
  function setHam(on) {
    if (G) G.ham = on;
    $('hamBtn').classList.toggle('on', !!on);
    if (on) showTip(TX('Kaldırmak istediğin bloğa dokun', 'Tap the block you want to remove'));
    else showTip(tipT > 0 && G ? G.def.tip : '');
  }

  board.onHit = () => {};
  const stage = $('stage');
  const evXY = (e, cv) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  stage.addEventListener('pointerdown', (e) => {
    if (screen !== 'game' || !G || G.won || G.over) return;
    e.preventDefault(); actx();
    const xy = evXY(e, board.cv), i = board.at(xy[0], xy[1]);
    if (i < 0) { if (G.ham) setHam(false); return; }
    G.started = true;
    if (tipT > 0 && G.def.kind === 'lv' && G.def.i === 0) tipT = 0.01;
    if (G.ham) {
      if (save.coins < HAM_COST) { setHam(false); toast(TX('Yeterli altın yok', 'Not enough coins')); return; }
      if (board.smash(i)) { save.coins -= HAM_COST; store(); coinsUI(); Sfx.smash(); vib(30); say('cekic', 'blok kaldırdı'); setHam(false); hud(); afterRemove(); }
      return;
    }
    const r = board.tap(i);
    if (r === 'fly') {
      const now = performance.now() / 1000;
      G.combo = now - G.lastFly < 1.1 ? G.combo + 1 : 0; G.lastFly = now;
      Sfx.fly(G.combo); vib(8); hud(); afterRemove();
    } else if (r === 'bump') {
      G.hearts = Math.max(0, G.hearts - 1); G.miss++; G.combo = 0;
      Sfx.bump(); vib([30, 40, 30]); heartsUI('lost');
      if (G.hearts <= 0) { G.over = true; setTimeout(() => { if (G && G.over && screen === 'game') { Sfx.lose(); $('loseOv').hidden = false; say('kaybetti', 'canı bitti'); } }, 750); }
    } else if (r === 'ice') {
      Sfx.ice(); vib(10);
      if (!save.tips.ice) { save.tips.ice = 1; store(); toast(TX('Buz, üstündeki sayı kadar blok gidince çözülür', 'The ice thaws after as many blocks as its number have left'), 2800); }
    }
  });
  function afterRemove() {
    if (board.left === 0 && G && !G.won) { G.won = true; G.winAt = performance.now() + 150; }
  }

  function hint() {
    if (!G || G.won || G.over) return;
    if (board.hint >= 0) return;
    if (save.hints <= 0 && save.coins < HINT_COST) { toast(TX('Yeterli altın yok. Bölüm bitirerek altın kazan.', 'Not enough coins. Finish levels to earn coins.')); Sfx.tap(); return; }
    const fr = board.free(); if (!fr.length) return;
    let best = fr[0], bd = -1;
    for (const i of fr) { const b = board.blocks[i], dd = Math.abs(b.x + b.w / 2 - board.W / 2) + Math.abs(b.y + b.h / 2 - board.H / 2) + Math.random() * 2; if (dd > bd) { bd = dd; best = i; } }
    if (save.hints > 0) save.hints--; else { save.coins -= HINT_COST; coinsUI(); }
    store(); board.hint = best; setHam(false);
    Sfx.hint(); say('ipucu', 'ipucu aldı'); hud();
  }
  $('hintBtn').addEventListener('click', () => { actx(); hint(); });
  $('hamBtn').addEventListener('click', () => {
    actx(); if (!G || G.won || G.over) return;
    if (G.ham) { setHam(false); Sfx.tap(); return; }
    if (save.coins < HAM_COST) { toast(TX('Yeterli altın yok. Bölüm bitirerek altın kazan.', 'Not enough coins. Finish levels to earn coins.')); Sfx.tap(); return; }
    Sfx.tap(); setHam(true);
  });
  $('restartBtn').addEventListener('click', () => { if (!G) return; Sfx.tap(); say('tekrar', 'baştan başladı'); restart(); });
  function restart() { $('loseOv').hidden = true; $('winOv').hidden = true; if (G.def.kind === 'lv') openLevel(G.def.i); else openDaily(); }
  $('loseLife').addEventListener('click', () => {
    if (!G) return;
    if (save.coins < LIFE_COST) { toast(TX('Yeterli altın yok', 'Not enough coins')); Sfx.tap(); return; }
    save.coins -= LIFE_COST; store(); coinsUI();
    G.hearts = 1; G.over = false; G.lives++; $('loseOv').hidden = true;
    heartsUI('gain'); Sfx.buy(); say('can', 'can aldı');
  });
  $('loseRestart').addEventListener('click', () => { Sfx.tap(); say('tekrar', 'baştan başladı'); restart(); });
  $('loseLevels').addEventListener('click', () => { $('loseOv').hidden = true; Sfx.tap(); show(G && G.def.kind === 'lv' ? 'levels' : 'home'); });

  function winSeq() {
    G.winAt = null;
    confetti(board); Sfx.win(); vib([20, 40, 20]);
    setTimeout(finish, 1200);
  }
  function stars() { return G.miss === 0 ? 3 : G.miss === 1 ? 2 : 1; }
  function finish() {
    if (!G || screen !== 'game') return;
    const s = stars(), d = G.def;
    let coin = 0;
    if (d.kind === 'lv') {
      const rec = save.lv[d.id] || {}, first = !rec.s;
      coin = 10 + s * 5 + Math.floor(d.i / 10) * 2; if (!first && (rec.s || 0) >= s) coin = Math.round(coin * 0.3);
      save.lv[d.id] = { s: Math.max(rec.s || 0, s) };
      say('bitti', 'bölüm bitti'); say('sonuc/' + s + 'y', 'sonuç: ' + s + ' yıldız');
      if (first && [1, 10, 25, 50, 75, 100].indexOf(d.id) >= 0) say('ilk/' + d.id, 'ilk kez bitirdi: ' + d.id);
      $('winTitle').textContent = s === 3 ? TX('Mükemmel!', 'Perfect!') : TX('Harika!', 'Great!');
      $('winNext').hidden = d.i >= LEVELS.length - 1;
      $('winNext').firstChild.textContent = TX('Sonraki bölüm', 'Next level');
    } else {
      const D = save.daily, first = !(D.d === d.d && D.done);
      if (first) {
        const y = new Date(); y.setDate(y.getDate() - 1);
        const yd = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
        D.streak = D.last === yd ? D.streak + 1 : 1; D.last = d.d; D.d = d.d; D.done = true;
        coin = 40 + Math.min(10, D.streak) * 5;
      }
      say('bitti', 'bölüm bitti'); say('gunluk/bitti', 'günün bulmacası bitti');
      $('winTitle').textContent = TX('Günün bulmacası tamam!', 'Daily puzzle done!');
      $('winNext').hidden = false; $('winNext').firstChild.textContent = TX('Bölümlere devam', 'Back to levels');
    }
    save.coins += coin; store(); coinsUI();
    Array.prototype.forEach.call($('winStars').children, (im, j) => { im.classList.remove('on'); void im.offsetWidth; im.classList.toggle('on', j < s); });
    const dz = tenths(), p = Math.min(99, G.miss + 1);
    $('winBlocks').textContent = G.total; $('winMiss').textContent = G.miss; $('winTime').textContent = clock(dz);
    $('winTip').hidden = s === 3;
    $('winCoin').textContent = '+' + coin;
    if (LB) LB.bitti($('lbSlot'), lbBoard(d), { s: p * 100000 + dz, d: dz, p: p });
    $('winOv').hidden = false;
  }
  $('winNext').addEventListener('click', () => {
    $('winOv').hidden = true; Sfx.tap();
    if (G.def.kind === 'lv') openLevel(G.def.i + 1);
    else { let n = -1; for (let i = 0; i < LEVELS.length; i++) if (!done(i)) { n = i; break; } openLevel(n < 0 ? LEVELS.length - 1 : n); }
  });
  $('winRetry').addEventListener('click', () => { $('winOv').hidden = true; Sfx.tap(); say('tekrar', 'tekrar oynadı'); restart(); });
  $('winLevels').addEventListener('click', () => { $('winOv').hidden = true; Sfx.tap(); show('levels'); });
  function openHelp() { $('helpOv').hidden = false; drawHelpPic(); }
  $('helpOk').addEventListener('click', () => { $('helpOv').hidden = true; save.help = true; store(); actx(); });
  for (const b of document.querySelectorAll('.back')) b.addEventListener('click', () => { Sfx.tap(); setHam(false); show(screen === 'game' && G && G.def.kind === 'lv' ? 'levels' : 'home'); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (G && G.ham) { setHam(false); return; }
      for (const id of ['winOv', 'setOv', 'helpOv']) $(id).hidden = true;
      if (screen !== 'home' && $('loseOv').hidden) show(screen === 'game' && G && G.def.kind === 'lv' ? 'levels' : 'home');
    }
  });

  function setUI() { $('setSfx').lastChild.classList.toggle('on', save.sfx); $('setVib').lastChild.classList.toggle('on', save.vib); }
  for (const b of document.querySelectorAll('.setBtn')) b.addEventListener('click', () => { actx(); Sfx.tap(); setUI(); $('setOv').hidden = false; });
  $('setSfx').addEventListener('click', () => { save.sfx = !save.sfx; store(); setUI(); if (save.sfx) { actx(); Sfx.tap(); } });
  $('setVib').addEventListener('click', () => { save.vib = !save.vib; store(); setUI(); vib(20); Sfx.tap(); });
  $('setHelp').addEventListener('click', () => { $('setOv').hidden = true; openHelp(); });
  $('setOk').addEventListener('click', () => { $('setOv').hidden = true; Sfx.tap(); });

  function drawHelpPic() {
    const cv = $('helpPic'), d = Math.min(2.5, window.devicePixelRatio || 1), W = 300, H = 120;
    cv.width = W * d; cv.height = H * d;
    const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    const cs = 40;
    c.globalAlpha = 0.2; paintBlock(c, { x: 0, y: 0, w: 1, h: 1, d: 'r' }, 52, 40, cs); c.globalAlpha = 0.45; paintBlock(c, { x: 0, y: 0, w: 1, h: 1, d: 'r' }, 72, 40, cs); c.globalAlpha = 1;
    paintBlock(c, { x: 0, y: 0, w: 1, h: 1, d: 'r' }, 98, 40, cs);
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.lineCap = 'round';
    for (const yy of [48, 60, 72]) { c.beginPath(); c.moveTo(18, yy); c.lineTo(44, yy); c.stroke(); }
    c.fillStyle = '#69ff9c'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(156, 60, 13, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(149, 60); c.lineTo(154, 66); c.lineTo(164, 54); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    paintBlock(c, { x: 0, y: 0, w: 1, h: 1, d: 'u' }, 222, 70, cs);
    paintBlock(c, { x: 0, y: 0, w: 1, h: 1, d: 'l' }, 222, 12, cs);
    c.fillStyle = '#ff4d5e'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(274, 60, 13, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(268, 54); c.lineTo(280, 66); c.moveTo(280, 54); c.lineTo(268, 66); c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.stroke();
    c.fillStyle = '#ffe066'; for (const p of [[234, 66], [250, 64], [242, 72]]) { c.beginPath(); c.arc(p[0], p[1], 2.6, 0, 7); c.fill(); }
  }

  function drawLevels() {
    const box = $('lvList'); box.innerHTML = '';
    let sum = 0; for (const lv of LEVELS) sum += (save.lv[lv.id] && save.lv[lv.id].s) || 0;
    $('starSum').textContent = sum + '/' + LEVELS.length * 3;
    let next = -1; for (let i = 0; i < LEVELS.length; i++) if (!done(i)) { next = i; break; }
    setTheme(themeOf(Math.max(0, next)));
    for (let gI = 0; gI * GROUP < LEVELS.length; gI++) {
      const h = document.createElement('h3'); h.className = 'wTitle'; h.textContent = TX(THEMES[gI].tr, THEMES[gI].en); box.appendChild(h);
      const g = document.createElement('div'); g.className = 'lvGrid'; box.appendChild(g);
      for (let i = gI * GROUP; i < Math.min((gI + 1) * GROUP, LEVELS.length); i++) {
        const s = (save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s) || 0, open = unlocked(i);
        const el = document.createElement('button'); el.type = 'button';
        el.className = 'lv' + (i === next && open ? ' next' : ''); el.disabled = !open;
        let tag = '';
        for (const k in firstOf) if (firstOf[k] === i && i > 0) tag = '<i class="tag">' + TX('YENİ', 'NEW') + '</i>';
        el.innerHTML = open ? tag + '<b>' + (i + 1) + '</b><span class="mini">' + [0, 1, 2].map((j) => '<img src="../pocket-tilt/img/ic-star.webp" alt="" class="' + (j < s ? 'on' : '') + '">').join('') + '</span>'
          : tag + '<b>' + (i + 1) + '</b><span class="lk"><img src="../pocket-tilt/img/b-lock.webp" alt=""></span>';
        el.setAttribute('aria-label', TX('Bölüm ' + (i + 1) + (open ? ', ' + s + ' yıldız' : ', kilitli'), 'Level ' + (i + 1) + (open ? ', ' + s + ' stars' : ', locked')));
        if (open) el.addEventListener('click', () => { Sfx.tap(); openLevel(i); });
        g.appendChild(el);
      }
    }
    if (next >= 0) setTimeout(() => { const el = box.querySelector('.lv.next'); if (el) el.scrollIntoView({ block: 'center' }); }, 30);
  }

  function updateHome() {
    let next = -1; for (let i = 0; i < LEVELS.length; i++) if (!done(i)) { next = i; break; }
    $('playSub').textContent = next < 0 ? TX('Bütün bölümler bitti', 'All levels done') : TX('Bölüm ', 'Level ') + (next + 1);
    const D = save.daily, ok = D.d === today() && D.done;
    $('dailyBtn').classList.toggle('done', ok);
    $('dailySub').textContent = ok ? TX('Bitti · seri ' + D.streak, 'Done · streak ' + D.streak) : D.streak && D.last ? TX('Seri: ' + D.streak + ' gün', 'Streak: ' + D.streak + (D.streak === 1 ? ' day' : ' days')) : TX('Her gün yeni bulmaca', 'A new puzzle every day');
    setTheme(THEMES[clamp(Math.floor(Math.max(0, next) / GROUP), 0, 3)]);
  }
  $('playBtn').addEventListener('click', () => { actx(); Sfx.tap(); let n = -1; for (let i = 0; i < LEVELS.length; i++) if (!done(i)) { n = i; break; } openLevel(n < 0 ? LEVELS.length - 1 : n); });
  $('levelsBtn').addEventListener('click', () => { actx(); Sfx.tap(); show('levels'); });
  $('dailyBtn').addEventListener('click', () => { actx(); Sfx.tap(); openDaily(); });
  if (LB) $('lbBtn').addEventListener('click', () => { actx(); Sfx.tap(); show('records'); }); else $('lbBtn').hidden = true;
  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let recTab = -1, recNo = 0;
  function renderRecords() {
    if (recTab < 0) { let n = LEVELS.length - 1; for (let i = 0; i < LEVELS.length; i++) if (!done(i)) { n = i; break; } recTab = clamp(Math.floor(n / GROUP), 0, THEMES.length - 1); }
    setTheme(THEMES[recTab]);
    const tabs = $('recTabs'); tabs.innerHTML = '';
    THEMES.forEach((th, ti) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(ti === recTab));
      b.innerHTML = '<span>' + TX(th.tr, th.en) + '</span><small>' + (ti * GROUP + 1) + '-' + Math.min(LEVELS.length, (ti + 1) * GROUP) + '</small>';
      b.addEventListener('click', () => { if (ti === recTab) return; Sfx.tap(); recTab = ti; renderRecords(); });
      tabs.appendChild(b);
    });
    fillRecords();
  }
  async function fillRecords() {
    const list = $('recList'), ti = recTab, no = ++recNo;
    list.scrollTop = 0;
    list.innerHTML = '<p class="recNone">' + TX('Yükleniyor…', 'Loading…') + '</p>';
    const ids = LEVELS.slice(ti * GROUP, (ti + 1) * GROUP).map((L) => L.id), dk = 'ok-gunluk-' + today().replace(/-/g, '');
    let res;
    try { res = await Promise.all([dk].concat(ids.map((id) => 'ok-' + id)).map((b) => LB.tumListe(b))); }
    catch (e) {
      if (no !== recNo) return;
      list.innerHTML = '<p class="recNone">' + TX('Sıralama yüklenemedi.', 'Could not load the leaderboard.') + '<br><button type="button" class="btn recRetry"><span>' + TX('Tekrar dene', 'Try again') + '</span></button></p>';
      list.querySelector('.recRetry').addEventListener('click', () => { Sfx.tap(); fillRecords(); });
      return;
    }
    if (no !== recNo || screen !== 'records') return;
    const uid = LB.benimUid(), th = THEMES[ti];
    let n = 0;
    const box = document.createElement('div'); box.className = 'recBox';
    const add = (v, bid, label, wide) => {
      if (!v || !v.length) return; n++;
      const top = v[0];
      let mine = null; if (uid) for (const x of v) if (x.uid === uid) { mine = x; break; }
      const r = mine ? 1 + v.filter((x) => x.s < mine.s).length : 0;
      const row = document.createElement('button'); row.type = 'button'; row.className = 'recRow' + (r === 1 ? ' me' : '');
      row.setAttribute('aria-label', label + ': ' + top.n + ', ' + missTx(top.p, EN) + ', ' + RidsSiralama.sure(top.d));
      row.innerHTML = '<b class="recNo' + (wide ? ' wide' : '') + '" style="--c1:' + th.g[1] + ';--c2:' + th.g[2] + '">' + label + '</b>' +
        '<span class="recWho"><span class="recName"><i>🥇</i>' + esc(top.n) + '</span>' + (mine ? '<small>' + TX('Sen', 'You') + ': ' + r + '. · ' + missTx(mine.p, EN) + ' · ' + RidsSiralama.sure(mine.d) + '</small>' : '') + '</span>' +
        '<span class="recT">' + RidsSiralama.sure(top.d) + '<small>' + missTx(top.p, EN) + '</small></span>';
      row.addEventListener('click', () => { Sfx.tap(); LB.ac(bid, 'tum'); });
      box.appendChild(row);
    };
    add(res[0], dk, TX('Günün', 'Daily'), true);
    ids.forEach((id, k) => add(res[k + 1], 'ok-' + id, String(id)));
    list.innerHTML = '';
    if (n) list.appendChild(box); else list.innerHTML = '<p class="recNone">' + TX('Bu bölümleri henüz kimse sıralamaya girerek bitirmedi.', 'Nobody has finished these levels on the leaderboard yet.') + '</p>';
  }

  function chainOf(L) {
    const g = OK.grid(L.W, L.H, L.blocks), n = { u: 0, r: 0, d: 0, l: 0 }; let c = 0;
    for (const b of L.blocks) {
      n[b.d]++;
      const e = OK.edge(b)[0], v = OK.V[b.d], x = e[0] + v[0], y = e[1] + v[1];
      if (x >= 0 && y >= 0 && x < L.W && y < L.H) { const o = g[y * L.W + x]; if (o >= 0 && L.blocks[o].d === b.d) c++; }
    }
    return c / L.blocks.length + Math.max(0, Math.max(n.u, n.r, n.d, n.l) / L.blocks.length - 0.32) * 2;
  }
  let dm = null, demoN = 0;
  function startDemo() {
    const shapes = ['rect', 'round', 'hex', 'oval'];
    let L = null, bs = Infinity;
    for (let k = 0; k < 8; k++) {
      const c = OK.crop(OK.gen({ W: 6, H: 7, shape: shapes[demoN % shapes.length], long: 0.2, wide: 0.06 }, 77 + demoN * 13 + k * 1001)), sc = chainOf(c);
      if (sc < bs) { bs = sc; L = c; }
    }
    demoN++;
    demo.resize(); demo.load(L);
    dm = { wait: 0.9, end: 0, cf: false };
  }
  function demoFrame(t, dt) {
    if (!dm) return;
    demo.step(dt);
    if (demo.left > 0) {
      dm.wait -= dt;
      if (dm.wait <= 0) {
        const fr = demo.free();
        if (fr.length) { const i = fr[Math.floor(Math.random() * fr.length)]; demo.blocks[i].v.pop = 1; demo.tap(i); }
        dm.wait = 0.32 + Math.random() * 0.25;
      }
    } else if (!demo.flying()) {
      dm.end += dt;
      if (dm.end > 0.2 && !dm.cf) { dm.cf = true; confetti(demo); }
      if (dm.end > 2.4) startDemo();
    }
    demo.draw(t);
  }

  function fit() {
    if (screen === 'game') { const tp = $('tip'); board.padTop = G && G.def.tip && !tp.hidden ? tp.offsetHeight + 14 : 0; board.resize(); }
    if (screen === 'home') demo.resize();
  }
  addEventListener('resize', fit);

  let lastT = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now; const t = now / 1000;
    drawBg(t, dt);
    if (screen === 'home') { demoFrame(t, dt); return; }
    if (screen !== 'game' || !G) return;
    if (G.started && !G.won && !G.over && !ovOpen()) G.tm += dt;
    board.step(dt);
    if (G.won && G.winAt && now >= G.winAt && !board.flying()) winSeq();
    if (tipT > 0) { tipT -= dt; if (tipT <= 0 && !G.ham) showTip(''); }
    board.draw(t);
  }

  window.__ok = {
    open: (i) => openLevel(i), daily: () => openDaily(), get B() { return board; }, get G() { return G; },
    tapBlock: (i) => { const b = board.blocks[i], r = board.cv.getBoundingClientRect(); stage.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + board.ox + (b.x + b.w / 2) * board.cs, clientY: r.top + board.oy + (b.y + b.h / 2) * board.cs, bubbles: true })); },
  };
  show('home');
  requestAnimationFrame(frame);
})();
