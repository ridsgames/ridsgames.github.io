'use strict';
(function () {
  const $ = (id) => document.getElementById(id);
  const LEVELS = window.BB_LEVELS, P = BB.PIECES;
  const EN = !!(window.RidsDil && RidsDil.en), TX = (tr, en) => (EN ? en : tr);
  const INK = '#1e2547';
  const COLORS = [
    ['#ff4d5e', '#ffa3ab', '#b3122a'], ['#ff922b', '#ffc98f', '#c2410c'], ['#ffd43b', '#fff3a3', '#c98a00'],
    ['#51cf66', '#c3f7cb', '#2b8a3e'], ['#22d3c5', '#b1f5ee', '#0e8f86'], ['#4dabf7', '#bfe1ff', '#1864ab'],
    ['#5c7cfa', '#c5d0ff', '#364fc7'], ['#b06cf0', '#e8cfff', '#7a2fb8'], ['#ff6fb5', '#ffcbe4', '#c2186b'],
  ];
  const STONE = ['#9aa5b4', '#dde3ea', '#5b6472'];
  const THEMES = [
    { name: 'Şafak', en: 'Dawn', g: ['#3a1d6e', '#a23b7a', '#ff8a5c'], bok: ['#ffd6a5', '#ffb3c7', '#fff3a3'], pan: ['#2a1650', '#1c0f3a'] },
    { name: 'Orman', en: 'Forest', g: ['#0d2b26', '#16624a', '#5aa84a'], bok: ['#b8f28c', '#ffe066', '#8cf2d2'], pan: ['#0f2a22', '#08190f'] },
    { name: 'Okyanus', en: 'Ocean', g: ['#081d48', '#155e9c', '#26b3c9'], bok: ['#7ee8fa', '#d0f4ff', '#80ffdb'], pan: ['#0b1e46', '#06112b'] },
    { name: 'Uzay', en: 'Space', g: ['#0b0a2a', '#2b1f6b', '#6a3fb0'], bok: ['#9ef0ff', '#c4a8ff', '#ff9ef0'], pan: ['#141038', '#0a0820'] },
  ];
  const ENDTH = { g: ['#1a1240', '#3b2483', '#7a3fb8'], bok: ['#ffd43b', '#ff6fb5', '#4dabf7'], pan: ['#1a1240', '#0e0928'] };
  const END_THEMES = [
    ENDTH,
    { g: ['#04213a', '#0b5394', '#1fb5c9'], bok: ['#7ee8fa', '#ffd43b', '#80ffdb'], pan: ['#062a4a', '#03182c'] },
    { g: ['#3a0a2c', '#9c1f5e', '#ff7a8a'], bok: ['#ffd6e7', '#ffd43b', '#ffa94d'], pan: ['#4a0f36', '#2a061e'] },
    { g: ['#062a1c', '#11704a', '#7bd389'], bok: ['#c3fae8', '#ffe066', '#b2f2bb'], pan: ['#0a3324', '#051d14'] },
    { g: ['#05060f', '#141a3a', '#2c2f6b'], bok: ['#e5dbff', '#74c0fc', '#ffd43b'], pan: ['#0d0f26', '#05060f'] },
  ];
  const endTheme = (sg) => END_THEMES[sg % END_THEMES.length];
  const TIERS = [
    { tr: 'Altın', en: 'Gold', c: ['#fff3a3', '#ffd43b', '#f59f00'], hi: '#ffe066' },
    { tr: 'Lav', en: 'Lava', c: ['#ffe8a3', '#ff6b35', '#d9230f'], hi: '#ff8c42' },
    { tr: 'Gökkuşağı', en: 'Rainbow', c: ['#ff4d5e', '#ffd43b', '#51cf66', '#4dabf7', '#b06cf0'], hi: '#ffffff', rb: 1 },
    { tr: 'Kozmik', en: 'Cosmic', c: ['#f3d9fa', '#b197fc', '#7048e8'], hi: '#b197fc' },
    { tr: 'Nova', en: 'Nova', c: ['#ffffff', '#99e9f2', '#22b8cf'], hi: '#66d9e8' },
    { tr: 'Efsane', en: 'Legend', c: ['#ffd43b', '#ff6fb5', '#845ef7', '#4dabf7', '#ffd43b'], hi: '#ffd43b', rb: 1 },
  ];
  const COMBO_T = { c: ['#fff3a3', '#ffb347', '#ff6b35'], hi: '#ffb347' };
  const LINE_PRAISE = EN ? ['Nice!', 'Great!', 'Amazing!', 'Incredible!', 'Legendary!'] : ['Güzel!', 'Süper!', 'Muhteşem!', 'Olağanüstü!', 'Efsane!'];
  const GROUP = 25;
  const themeOf = (i) => THEMES[Math.min(THEMES.length - 1, Math.floor(i / GROUP))];
  const HAM_COST = 40, SWAP_COST = 30, MORE_COST = 50;
  const GEM_PTS = BB.GEM_PTS, HIT_PTS = BB.HIT_PTS, LEFT_PTS = BB.LEFT_PTS;

  const SAVE_KEY = 'blokbulmaca_v1';
  let save = { lv: {}, coins: 60, sfx: true, vib: true, help: false, best: 0, run: null, free: { h: 2, w: 2 }, tips: {}, daily: { d: '', done: false, streak: 0, last: '' } };
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && typeof s === 'object') {
      save = Object.assign(save, s);
      save.daily = Object.assign({ d: '', done: false, streak: 0, last: '' }, s.daily || {});
      save.free = Object.assign({ h: 2, w: 2 }, s.free || {});
      save.tips = Object.assign({}, s.tips || {});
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
  function noise(dur, vol, freq, delay, q) {
    const a = actx(); if (!a || !noiseBuf) return;
    const t = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = q || 1.2; f.frequency.setValueAtTime(freq || 1200, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }
  const Sfx = {
    tap: () => tone(660, 520, 0.06, 0.07, 'triangle'),
    pick: () => { tone(520, 780, 0.08, 0.07, 'sine'); tone(1040, 1300, 0.05, 0.02, 'sine', 0.02); },
    drop: () => tone(500, 360, 0.08, 0.05, 'sine'),
    place: () => { tone(260, 150, 0.1, 0.13, 'triangle'); noise(0.07, 0.07, 500, 0, 1); },
    clear: (n, cb) => {
      const base = 520 * Math.pow(2, Math.min(8, cb) / 12);
      noise(0.28, 0.07, 2600, 0, 0.7);
      for (let i = 0; i < n + 2; i++) { const f = base * Math.pow(2, (i * 4) / 12); tone(f, f * 1.01, 0.18, 0.07, 'triangle', i * 0.06); }
    },
    gem: () => { [1568, 2093, 2637].forEach((f, i) => tone(f, f, 0.16, 0.05, 'sine', 0.05 + i * 0.05)); },
    crack: () => { noise(0.14, 0.14, 1800, 0, 1.5); tone(180, 90, 0.12, 0.09, 'square'); },
    bad: () => { tone(180, 150, 0.12, 0.08, 'square'); },
    win: () => { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, f, 0.3, 0.08, 'triangle', 0.05 + i * 0.09)); },
    lose: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.98, 0.26, 0.07, 'triangle', i * 0.14)); },
    buy: () => { [660, 880, 1320].forEach((f, i) => tone(f, f, 0.12, 0.07, 'triangle', i * 0.06)); },
    smash: () => { noise(0.2, 0.16, 900, 0, 0.8); tone(140, 60, 0.18, 0.12, 'triangle'); },
    tier: (ti) => {
      if (ti >= 1) tone(110, 45, 0.35 + ti * 0.05, 0.1 + ti * 0.015, 'sine');
      if (ti >= 2) [1318, 1568, 2093, 2637].slice(0, ti).forEach((f, i) => tone(f, f * 1.02, 0.22, 0.035, 'sine', 0.12 + i * 0.05));
      if (ti >= 3) noise(0.5, 0.06, 5200, 0.05, 0.5);
      if (ti >= 4) [262, 330, 392, 523].forEach((f) => tone(f, f, 0.6, 0.035, 'sawtooth', 0.08));
    },
    stage: () => { [523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) => tone(f, f, 0.26, 0.07, 'triangle', i * 0.07)); noise(0.6, 0.05, 4000, 0.1, 0.6); },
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
  const ovOpen = () => !!document.querySelector('.ov:not([hidden])');
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeBack = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  function rr(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  const sprites = new Map();
  function paintBlock(c, s, C, kind) {
    const b = Math.max(1, s * 0.05), r = s * 0.2;
    c.fillStyle = INK; rr(c, b * 0.2, b * 0.2, s - b * 0.4, s - b * 0.4, r); c.fill();
    c.fillStyle = C[2]; rr(c, b, b, s - 2 * b, s - 2 * b, r * 0.85); c.fill();
    const g = c.createLinearGradient(0, b, 0, s - b * 3);
    g.addColorStop(0, C[1]); g.addColorStop(0.42, C[0]); g.addColorStop(1, C[0]);
    c.fillStyle = g; rr(c, b * 1.7, b * 1.5, s - b * 3.4, s - b * 4.6, r * 0.7); c.fill();
    if (kind === 's' || kind === 'k') {
      c.fillStyle = 'rgba(60,68,84,.35)';
      [[0.3, 0.55, 0.07], [0.62, 0.38, 0.05], [0.7, 0.66, 0.08], [0.42, 0.75, 0.04]].forEach((p) => { c.beginPath(); c.arc(s * p[0], s * p[1], s * p[2], 0, 7); c.fill(); });
    }
    c.fillStyle = 'rgba(255,255,255,.5)'; rr(c, s * 0.24, s * 0.15, s * 0.52, s * 0.12, s * 0.06); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(s * 0.19, s * 0.21, s * 0.045, 0, 7); c.fill();
    if (kind === 'k') {
      c.strokeStyle = INK; c.lineWidth = Math.max(1.2, s * 0.05); c.lineJoin = 'round'; c.lineCap = 'round';
      c.beginPath(); c.moveTo(s * 0.18, s * 0.34); c.lineTo(s * 0.4, s * 0.46); c.lineTo(s * 0.34, s * 0.6); c.lineTo(s * 0.55, s * 0.72); c.lineTo(s * 0.6, s * 0.86); c.stroke();
      c.beginPath(); c.moveTo(s * 0.4, s * 0.46); c.lineTo(s * 0.62, s * 0.4); c.lineTo(s * 0.8, s * 0.5); c.stroke();
    }
  }
  function sprite(key, C, kind, s) {
    s = Math.max(4, Math.round(s));
    const k = key + '_' + s;
    let o = sprites.get(k);
    if (o) return o;
    if (sprites.size > 160) sprites.clear();
    o = document.createElement('canvas'); o.width = o.height = s;
    paintBlock(o.getContext('2d'), s, C, kind);
    sprites.set(k, o);
    return o;
  }
  const blockSpr = (ci, s) => sprite('c' + ci, COLORS[ci], '', s);
  const stoneSpr = (cracked, s) => sprite(cracked ? 'k' : 's', STONE, cracked ? 'k' : 's', s);
  function drawGem(c, x, y, s, t, ph) {
    const w = s * 0.5, h = s * 0.46;
    c.save(); c.translate(x, y + Math.sin(t * 3 + ph) * s * 0.02);
    c.beginPath(); c.moveTo(-w * 0.5, -h * 0.2); c.lineTo(-w * 0.28, -h * 0.5); c.lineTo(w * 0.28, -h * 0.5); c.lineTo(w * 0.5, -h * 0.2); c.lineTo(0, h * 0.55); c.closePath();
    const g = c.createLinearGradient(0, -h * 0.5, 0, h * 0.55); g.addColorStop(0, '#f2feff'); g.addColorStop(0.45, '#67e8f9'); g.addColorStop(1, '#0b7fc2');
    c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1.2, s * 0.045); c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(0.8, s * 0.025);
    c.beginPath(); c.moveTo(-w * 0.5, -h * 0.2); c.lineTo(w * 0.5, -h * 0.2); c.moveTo(-w * 0.12, -h * 0.5); c.lineTo(-w * 0.2, -h * 0.2); c.lineTo(0, h * 0.5); c.moveTo(w * 0.12, -h * 0.5); c.lineTo(w * 0.2, -h * 0.2); c.stroke();
    const sp = (Math.sin(t * 2.4 + ph) + 1) / 2;
    if (sp > 0.55) {
      const a = (sp - 0.55) / 0.45, r = s * 0.13 * a;
      c.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')';
      c.beginPath(); c.moveTo(w * 0.42, -h * 0.62 - r); c.quadraticCurveTo(w * 0.42, -h * 0.62, w * 0.42 + r, -h * 0.62); c.quadraticCurveTo(w * 0.42, -h * 0.62, w * 0.42, -h * 0.62 + r); c.quadraticCurveTo(w * 0.42, -h * 0.62, w * 0.42 - r, -h * 0.62); c.quadraticCurveTo(w * 0.42, -h * 0.62, w * 0.42, -h * 0.62 - r); c.fill();
    }
    c.restore();
  }
  function textOut(c, txt, x, y, size, fill) {
    c.font = '800 ' + Math.round(size) + 'px "Baloo 2", system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = Math.max(3, size * 0.2); c.strokeStyle = INK; c.strokeText(txt, x, y + size * 0.06);
    c.fillStyle = fill; c.fillText(txt, x, y);
  }
  function bigText(c, txt, x, y, size, T, t) {
    c.font = '800 ' + Math.round(size) + 'px "Baloo 2", system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const w = c.measureText(txt).width;
    c.save(); c.shadowColor = T.hi; c.shadowBlur = size * 0.45;
    c.lineWidth = Math.max(4, size * 0.24); c.strokeStyle = INK; c.strokeText(txt, x, y + size * 0.06); c.restore();
    c.fillStyle = tierFill(c, T, x - w / 2, y - size / 2, x + w / 2, y + size / 2, t); c.fillText(txt, x, y);
    c.save(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.rect(x - w / 2, y - size * 0.5, w, size * 0.32); c.clip(); c.fillText(txt, x, y); c.restore();
  }
  function tierFill(c, T, x0, y0, x1, y1, t) {
    if (T.rb) {
      const w = x1 - x0, off = ((t * 0.6) % 1) * w, g = c.createLinearGradient(x0 - off, 0, x0 - off + w * 2, 0), n = T.c.length;
      for (let i = 0; i <= n * 2; i++) g.addColorStop(i / (n * 2), T.c[i % n]);
      return g;
    }
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, T.c[0]); g.addColorStop(0.5, T.c[1]); g.addColorStop(1, T.c[2]);
    return g;
  }

  function View(cv, demo) {
    const V = { cv, c: cv.getContext('2d'), demo, w: 0, h: 0, d: 1, cs: 20, bx: 0, by: 0, pad: 4, ts: 10, ty: 0, slotX: [0, 0, 0], slotW: 0, fx: [], parts: [], texts: [], rings: [], bands: [], calls: [], flash: null, pop: new Float32Array(64), crack: new Float32Array(64), shake: 0, trayT: [1, 1, 1], praise: null, theme: THEMES[0], grey: -1 };
    V.resize = function () {
      const r = cv.getBoundingClientRect(), d = Math.min(2.5, window.devicePixelRatio || 1);
      V.w = r.width; V.h = r.height; V.d = d;
      if (cv.width !== Math.round(r.width * d) || cv.height !== Math.round(r.height * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); }
      const cs = Math.max(8, Math.floor(Math.min((V.w - 14) / 8.5, (V.h - 8) / (demo ? 11.2 : 11.6))));
      V.cs = cs; V.pad = Math.round(cs * 0.22);
      const B = cs * 8, trayH = cs * 3.1, tot = B + V.pad * 2 + cs * 0.35 + trayH;
      V.bx = Math.round((V.w - B) / 2);
      V.by = Math.round(Math.max(V.pad + 2, (V.h - tot) * 0.42 + V.pad));
      V.ts = cs * 0.56;
      V.ty = V.by + B + V.pad + cs * 0.35 + trayH / 2;
      V.slotW = Math.min(V.w / 3, (B + V.pad * 2) / 3);
      const x0 = V.w / 2 - V.slotW;
      V.slotX = [x0, V.w / 2, V.w / 2 + V.slotW];
    };
    V.cellAt = function (x, y) {
      const c = Math.floor((x - V.bx) / V.cs), r = Math.floor((y - V.by) / V.cs);
      return r >= 0 && r < 8 && c >= 0 && c < 8 ? r * 8 + c : -1;
    };
    V.slotAt = function (x, y) {
      if (Math.abs(y - V.ty) > V.cs * 1.9) return -1;
      for (let k = 0; k < 3; k++) if (Math.abs(x - V.slotX[k]) <= V.slotW / 2) return k;
      return -1;
    };
    V.cellXY = (k) => [V.bx + (k & 7) * V.cs, V.by + (k >> 3) * V.cs];
    V.burst = function (x, y, col, n, sp) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = (0.4 + Math.random()) * V.cs * (sp || 5);
        V.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - V.cs * 3, g: V.cs * 22, life: 0.5 + Math.random() * 0.4, max: 0.9, s: V.cs * (0.1 + Math.random() * 0.14), col, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 16 });
      }
    };
    V.confetti = function () {
      const cols = ['#ff4d5e', '#ffd43b', '#4dabf7', '#51cf66', '#ff6fb5', '#b06cf0', '#fff'];
      for (let i = 0; i < 110; i++) V.parts.push({ x: Math.random() * V.w, y: -20 - Math.random() * V.h * 0.4, vx: (Math.random() - 0.5) * 80, vy: 80 + Math.random() * 160, g: 60, life: 2.4 + Math.random(), max: 3, s: 4 + Math.random() * 4, col: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10 });
    };
    V.say = function (txt, x, y, size, col) { V.texts.push({ txt, x, y, size: size || V.cs * 0.7, col: col || '#fff', t: 0, dur: 1.0 }); };
    V.praiseSet = function (txt, col) { V.praise = { txt, col: col || '#ffe066', t: 0 }; };
    V.call = function (txt, sub, T, y, delay, big) { V.calls.push({ txt, sub: sub || '', T, y, t: -(delay || 0), big: big || 1 }); V.praise = null; };
    V.ring = function (x, y, col, r1, dur) { V.rings.push({ x, y, col, r1: r1 || V.cs * 4, t: 0, dur: dur || 0.5 }); };
    V.band = function (rows, cols, ti) { V.bands.push({ rows: rows.slice(), cols: cols.slice(), ti, t: 0, dur: 0.75 }); };
    V.clearFx = function () { V.fx.length = 0; V.parts.length = 0; V.texts.length = 0; V.rings.length = 0; V.bands.length = 0; V.praise = null; V.calls.length = 0; V.flash = null; V.grey = -1; };
    V.step = function (dt) {
      for (let k = 0; k < 64; k++) { if (V.pop[k] > 0) V.pop[k] = Math.max(0, V.pop[k] - dt); if (V.crack[k] > 0) V.crack[k] = Math.max(0, V.crack[k] - dt); }
      for (let i = V.fx.length - 1; i >= 0; i--) { const f = V.fx[i]; f.t += dt; if (f.t > f.dur) V.fx.splice(i, 1); }
      for (let i = V.parts.length - 1; i >= 0; i--) { const p = V.parts[i]; p.life -= dt; if (p.life <= 0) { V.parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
      for (let i = V.texts.length - 1; i >= 0; i--) { const t = V.texts[i]; t.t += dt; if (t.t > t.dur) V.texts.splice(i, 1); }
      if (V.praise) { V.praise.t += dt; if (V.praise.t > 1.3) V.praise = null; }
      for (let i = V.calls.length - 1; i >= 0; i--) { const g = V.calls[i]; g.t += dt; if (g.t > 1.5) V.calls.splice(i, 1); }
      if (V.flash) { V.flash.t += dt; if (V.flash.t > V.flash.dur) V.flash = null; }
      for (let i = V.rings.length - 1; i >= 0; i--) { const g = V.rings[i]; g.t += dt; if (g.t > g.dur) V.rings.splice(i, 1); }
      for (let i = V.bands.length - 1; i >= 0; i--) { const g = V.bands[i]; g.t += dt; if (g.t > g.dur) V.bands.splice(i, 1); }
      for (let k = 0; k < 3; k++) if (V.trayT[k] < 1) V.trayT[k] = Math.min(1, V.trayT[k] + dt * 3.2);
      V.shake = Math.max(0, V.shake - dt * 2.2);
    };
    V.draw = function (S, t) {
      const c = V.c, cs = V.cs, B = cs * 8, pad = V.pad;
      c.setTransform(V.d, 0, 0, V.d, 0, 0);
      c.clearRect(0, 0, V.w, V.h);
      const sh = V.shake > 0 ? V.shake * V.shake * cs * 0.25 : 0;
      c.save();
      if (sh) c.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
      const th = V.theme;
      c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, V.bx - pad, V.by - pad + cs * 0.14, B + pad * 2, B + pad * 2, pad * 1.8); c.fill();
      const pg = c.createLinearGradient(0, V.by - pad, 0, V.by + B + pad);
      pg.addColorStop(0, th.pan[0]); pg.addColorStop(1, th.pan[1]);
      c.fillStyle = pg; rr(c, V.bx - pad, V.by - pad, B + pad * 2, B + pad * 2, pad * 1.8); c.fill();
      c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; rr(c, V.bx - pad + 3, V.by - pad + 3, B + pad * 2 - 6, B + pad * 2 - 6, pad * 1.5); c.stroke();
      const ds = cs * V.d, st = S.st, col = S.col, pv = S.pv;
      let hiRow = 0, hiCol = 0, pvCol = -1;
      if (pv && pv.res) { for (const r of pv.res.rows) hiRow |= 1 << r; for (const j of pv.res.cols) hiCol |= 1 << j; pvCol = pv.P.col; }
      for (let k = 0; k < 64; k++) {
        const r = k >> 3, j = k & 7, x = V.bx + j * cs, y = V.by + r * cs;
        c.fillStyle = 'rgba(255,255,255,.06)'; rr(c, x + cs * 0.06, y + cs * 0.06, cs * 0.88, cs * 0.88, cs * 0.16); c.fill();
        c.fillStyle = 'rgba(0,0,0,.22)'; rr(c, x + cs * 0.06, y + cs * 0.06, cs * 0.88, cs * 0.12, cs * 0.06); c.fill();
      }
      if (hiRow || hiCol) {
        c.fillStyle = 'rgba(255,255,255,.14)';
        for (let r = 0; r < 8; r++) if (hiRow & (1 << r)) { rr(c, V.bx, V.by + r * cs, B, cs, cs * 0.2); c.fill(); }
        for (let j = 0; j < 8; j++) if (hiCol & (1 << j)) { rr(c, V.bx + j * cs, V.by, cs, B, cs * 0.2); c.fill(); }
      }
      for (let k = 0; k < 64; k++) {
        const r = k >> 3, j = k & 7, b = 1 << j;
        if (!st || !(st.R[r] & b)) continue;
        let x = V.bx + j * cs, y = V.by + r * cs, s = cs;
        const hi = (hiRow & (1 << r)) || (hiCol & b);
        if (V.pop[k] > 0) { const q = V.pop[k] / 0.18; s = cs * (1 + 0.14 * q); x -= (s - cs) / 2; y -= (s - cs) / 2; }
        let img;
        const isS = st.S[r] & b, isK = st.K[r] & b;
        if (V.grey >= 0 && k < V.grey) img = stoneSpr(false, ds);
        else if (isS || isK) img = hi && !(isS) ? blockSpr(pvCol, ds) : stoneSpr(!!isK, ds);
        else img = blockSpr(hi ? pvCol : Math.max(0, col[k]), ds);
        if (V.crack[k] > 0) { const q = V.crack[k] / 0.35; x += Math.sin(q * 40) * cs * 0.06 * q; }
        c.drawImage(img, x, y, s, s);
        if (hi && (isS || isK)) { c.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.15 * Math.sin(t * 10)).toFixed(2) + ')'; rr(c, x + cs * 0.1, y + cs * 0.1, cs * 0.8, cs * 0.8, cs * 0.18); c.fill(); }
        if (st.G[r] & b) drawGem(c, x + s / 2, y + s / 2, s, t, k);
      }
      if (pv && pv.ok) {
        c.globalAlpha = 0.42 + 0.1 * Math.sin(t * 8);
        const img = blockSpr(pv.P.col, ds);
        for (const q of pv.P.cells) c.drawImage(img, V.bx + (pv.c + q[1]) * cs, V.by + (pv.r + q[0]) * cs, cs, cs);
        c.globalAlpha = 1;
      }
      for (const f of V.fx) {
        if (f.t < 0) {
          const [x, y] = V.cellXY(f.k);
          c.drawImage(f.img, x, y, cs, cs);
          if (f.gem) drawGem(c, x + cs / 2, y + cs / 2, cs, t, f.k);
          continue;
        }
        const q = Math.min(1, f.t / f.dur), [x0, y0] = V.cellXY(f.k);
        if (f.gem) {
          const tx = f.tx, ty = f.ty, e = easeOut(q);
          const gx = x0 + cs / 2 + (tx - x0 - cs / 2) * e, gy = y0 + cs / 2 + (ty - y0 - cs / 2) * e - Math.sin(q * Math.PI) * cs * 1.6;
          if (q < 0.35) { const s = cs * (1 - q / 0.35); c.globalAlpha = 1 - q / 0.35; c.drawImage(f.img, x0 + (cs - s) / 2, y0 + (cs - s) / 2, s, s); c.globalAlpha = 1; }
          drawGem(c, gx, gy, cs * (1.25 - q * 0.5), t, f.k);
          continue;
        }
        const s = cs * (1 - easeOut(q) * 0.9), rot = q * 0.6 * (f.k % 2 ? 1 : -1);
        c.save(); c.translate(x0 + cs / 2, y0 + cs / 2 - q * cs * 0.3); c.rotate(rot);
        c.globalAlpha = 1 - q * 0.6;
        c.drawImage(f.img, -s / 2, -s / 2, s, s);
        if (q < 0.4) { c.globalAlpha = 0.8 * (1 - q / 0.4); c.fillStyle = f.fl || '#fff'; rr(c, -s / 2, -s / 2, s, s, s * 0.2); c.fill(); }
        c.restore(); c.globalAlpha = 1;
      }
      for (const g of V.bands) {
        const q = g.t / g.dur, T = TIERS[g.ti], a = q < 0.15 ? q / 0.15 : 1 - (q - 0.15) / 0.85, ex = cs * 0.18 * (1 + q);
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, a) * 0.75;
        c.shadowColor = T.hi; c.shadowBlur = cs * 0.8;
        for (const r of g.rows) { const y = V.by + r * cs; c.fillStyle = tierFill(c, T, V.bx, y - ex, V.bx + B, y + cs + ex, t); rr(c, V.bx - ex, y - ex, B + ex * 2, cs + ex * 2, cs * 0.3); c.fill(); }
        for (const j of g.cols) { const x = V.bx + j * cs; c.fillStyle = tierFill(c, T, x - ex, V.by, x + cs + ex, V.by + B, t); rr(c, x - ex, V.by - ex, cs + ex * 2, B + ex * 2, cs * 0.3); c.fill(); }
        c.restore();
      }
      if (V.flash) {
        const q = V.flash.t / V.flash.dur;
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.45 * (1 - q);
        c.fillStyle = V.flash.col; rr(c, V.bx - pad, V.by - pad, B + pad * 2, B + pad * 2, pad * 1.8); c.fill(); c.restore();
      }
      if (S.tray) {
        for (let k = 0; k < 3; k++) {
          const id = S.tray[k];
          if (id < 0 || (S.drag && S.drag.k === k) || (S.ret && S.ret.k === k) || (S.fly && S.fly.k === k)) continue;
          const Pc = P[id], tq = easeBack(Math.max(0, Math.min(1, V.trayT[k] * 1.25 - k * 0.12)));
          const ts = Math.min(V.ts, (V.slotW * 0.86) / Math.max(Pc.w, Pc.h, 3) * 1.0);
          const cx = V.slotX[k] + (1 - tq) * V.w * 0.6, cy = V.ty;
          const dim = S.fit && !S.fit[k];
          c.globalAlpha = dim ? 0.35 : 1;
          drawPiece(c, Pc, cx - Pc.w * ts / 2, cy - Pc.h * ts / 2, ts);
          c.globalAlpha = 1;
        }
      }
      const fl = S.ret || S.fly;
      if (fl) {
        const Pc = P[fl.id], q = easeOut(Math.min(1, fl.t / fl.dur));
        const s = fl.s0 + (fl.s1 - fl.s0) * q, x = fl.x0 + (fl.x1 - fl.x0) * q, y = fl.y0 + (fl.y1 - fl.y0) * q - Math.sin(q * Math.PI) * (fl.arc || 0);
        drawPiece(c, Pc, x - Pc.w * s / 2, y - Pc.h * s / 2, s);
      }
      if (S.drag) {
        const D = S.drag, Pc = D.P, s = V.ts + (cs * 1.02 - V.ts) * easeOut(D.lift);
        const cx = D.x, cy = D.y - D.off * easeOut(D.lift);
        c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 8;
        drawPiece(c, Pc, cx - Pc.w * s / 2, cy - Pc.h * s / 2, s);
        c.restore();
      }
      for (const g of V.rings) {
        const q = g.t / g.dur, e = easeOut(q);
        c.save(); c.globalAlpha = 1 - q; c.strokeStyle = g.col; c.lineWidth = cs * 0.28 * (1 - q) + 1;
        c.shadowColor = g.col; c.shadowBlur = cs * 0.5;
        c.beginPath(); c.arc(g.x, g.y, cs * 0.4 + (g.r1 - cs * 0.4) * e, 0, 7); c.stroke(); c.restore();
      }
      for (const p of V.parts) {
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = Math.min(1, p.life / p.max * 1.6);
        c.fillStyle = p.col; c.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); c.restore();
      }
      c.globalAlpha = 1;
      for (const tx of V.texts) {
        const q = tx.t / tx.dur, sc = q < 0.15 ? easeBack(q / 0.15) : 1;
        c.globalAlpha = q > 0.7 ? 1 - (q - 0.7) / 0.3 : 1;
        textOut(c, tx.txt, tx.x, tx.y - q * cs * 1.2, tx.size * sc, tx.col);
        c.globalAlpha = 1;
      }
      if (V.praise) {
        const q = V.praise.t / 1.3, sc = q < 0.2 ? easeBack(q / 0.2) : 1;
        c.globalAlpha = q > 0.75 ? 1 - (q - 0.75) / 0.25 : 1;
        textOut(c, V.praise.txt, V.bx + B / 2, V.by + B * 0.42 - q * cs * 0.5, cs * 1.05 * sc, V.praise.col);
        c.globalAlpha = 1;
      }
      for (const H of V.calls) {
        if (H.t < 0) continue;
        const q = H.t / 1.5, sc = q < 0.16 ? easeBack(q / 0.16) : 1 + (q - 0.16) * 0.06;
        const size = Math.min(cs * H.big, B / Math.max(4, H.txt.length * 0.62)) * sc, cx = V.bx + B / 2, cy = H.y - q * cs * 0.45;
        c.globalAlpha = q > 0.78 ? 1 - (q - 0.78) / 0.22 : 1;
        bigText(c, H.txt, cx, cy, size, H.T, t);
        if (H.sub) bigText(c, H.sub, cx, cy + size * 0.85, size * 0.6, H.T, t);
        c.globalAlpha = 1;
      }
      c.restore();
    };
    function drawPiece(c, Pc, x, y, s) {
      const img = blockSpr(Pc.col, s * V.d);
      for (const q of Pc.cells) c.drawImage(img, x + q[1] * s, y + q[0] * s, s, s);
    }
    return V;
  }

  const bgc = $('bg'), bgx = bgc.getContext('2d');
  let bgTheme = THEMES[0], bgFrom = null, bgMix = 1;
  const bok = [];
  for (let i = 0; i < 18; i++) bok.push({ x: Math.random(), y: Math.random(), r: 0.03 + Math.random() * 0.1, v: 0.004 + Math.random() * 0.01, ph: Math.random() * 6, c: i % 3, sq: i % 2 });
  function setTheme(th) { if (th === bgTheme) return; bgFrom = bgTheme; bgTheme = th; bgMix = 0; }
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
      for (const b of bok) {
        const x = (b.x + Math.sin(t * 0.1 + b.ph) * 0.03) * w, y = ((b.y - t * b.v) % 1 + 1) % 1 * (h + 200) - 100, r = b.r * Math.max(w, h) * 0.5;
        const al = 0.08 + 0.05 * Math.sin(t * 0.7 + b.ph);
        if (b.sq) {
          bgx.save(); bgx.translate(x, y); bgx.rotate(t * 0.05 + b.ph); bgx.fillStyle = hexA(th.bok[b.c], al * 0.9); rr(bgx, -r * 0.35, -r * 0.35, r * 0.7, r * 0.7, r * 0.14); bgx.fill(); bgx.restore();
        } else {
          const bg2 = bgx.createRadialGradient(x, y, 0, x, y, r);
          bg2.addColorStop(0, hexA(th.bok[b.c], al)); bg2.addColorStop(1, hexA(th.bok[b.c], 0));
          bgx.fillStyle = bg2; bgx.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
      bgx.globalAlpha = 1;
    };
    if (bgFrom && bgMix < 1) { paint(bgFrom, 1); paint(bgTheme, bgMix); } else paint(bgTheme, 1);
    const vg = bgx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,20,0)'); vg.addColorStop(1, 'rgba(0,0,20,.45)');
    bgx.fillStyle = vg; bgx.fillRect(0, 0, w, h);
  }

  const view = View($('board'), false);
  const dview = View($('demo'), true);
  let G = null, drag = null, ret = null;

  const done = (i) => !!(save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s);
  const unlocked = (i) => i === 0 || done(i - 1);
  const nextLv = () => { const n = LEVELS.findIndex((lv, i) => !done(i)); return n; };
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => ymd(new Date());
  const daySeed = (s) => s.split('-').reduce((a, x) => a * 100 + +x, 0);
  const tenths = () => Math.min(99999, Math.max(10, Math.round(G.tm * 10)));
  const LB = window.RidsSiralama ? RidsSiralama({
    panolar: [{ id: 'bb-sonsuz', tr: 'Sonsuz', en: 'Endless' }, { id: 'bb-gunluk-' + today().replace(/-/g, ''), tr: 'Günün Bulmacası', en: 'Daily Puzzle' }].concat(LEVELS.map((L) => ({ id: 'bb-' + L.id, tr: 'Bölüm ' + L.id, en: 'Level ' + L.id }))),
    dil: () => (EN ? 'en' : 'tr'),
    renk: '#ff922b',
    bicim: (k, dl) => (k.d === 0 ? k.p + (dl === 'en' ? ' pts' : ' puan') : k.p + (dl === 'en' ? ' pieces · ' : ' parça · ') + RidsSiralama.sure(k.d)),
    olay: (ad) => say('siralama/' + ad, 'sıralama: ' + ad),
  }) : null;
  const lbBoard = (d) => (d.kind === 'lv' ? 'bb-' + d.id : 'bb-gunluk-' + d.d.replace(/-/g, ''));

  const ICON = {
    g: '<svg viewBox="0 0 24 24"><path d="M6 4h12l4.5 5L12 21.5 1.5 9z" fill="#67e8f9" stroke="#1e2547" stroke-width="2.2" stroke-linejoin="round"/><path d="M1.5 9h21M9.5 4L8 9l4 12.5L16 9l-1.5-5" fill="none" stroke="#fff" stroke-width="1.3" stroke-linejoin="round" opacity=".8"/></svg>',
    s: '<svg viewBox="0 0 24 24"><path d="M6 6.5L10 3h6.5l4.5 5-1 8.5-5.5 4.5H8.5L3 16l.5-6z" fill="#aab4c2" stroke="#1e2547" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 9l4 3-1 4M12 12l5-2" fill="none" stroke="#1e2547" stroke-width="1.6" stroke-linecap="round"/></svg>',
    l: '<svg viewBox="0 0 24 24"><rect x="1.5" y="8" width="21" height="8" rx="2.5" fill="#ffd43b" stroke="#1e2547" stroke-width="2.2"/><path d="M7 8v8M12 8v8M17 8v8" stroke="#1e2547" stroke-width="1.6"/><path d="M12 1.5v3.5M4 3l2 2.5M20 3l-2 2.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    p: '<svg viewBox="0 0 24 24"><path d="M3 4h6v6h6v6H9v-0H3z" fill="#ff922b" stroke="#1e2547" stroke-width="2.2" stroke-linejoin="round"/><path d="M3 10h6v6M9 10v0" fill="none" stroke="#1e2547" stroke-width="1.6"/><rect x="15" y="16" width="6" height="5" rx="1" fill="#4dabf7" stroke="#1e2547" stroke-width="2"/></svg>',
  };
  const goalText = (g) => g.t === 'l' ? TX(g.n + ' çizgi patlat', 'Blast ' + g.n + ' lines') : g.t === 'g' ? TX('Mücevherleri topla', 'Collect the gems') : g.t === 's' ? TX('Taşları kır', 'Break the stones') : TX('Mücevherler ve taşlar', 'Gems and stones');

  function newGame(def) {
    sprites.clear();
    const fb = BB.fromStr(def.b);
    G = { def, mode: def.kind, st: fb.st, col: fb.col, tray: [-1, -1, -1], rng: new BB.Rng(def.seed), used: 0, lines: 0, bonus: 0, hist: [], tm: 0, over: false, won: false, tool: null, score: 0, combo: 0, miss: 0, maxCombo: 0, fit: [true, true, true] };
    G.gem0 = BB.count(fb.st.G); G.st0 = BB.count(fb.st.S) * 2 + BB.count(fb.st.K);
    drag = null; ret = null;
    view.clearFx(); view.pop.fill(0); view.crack.fill(0);
    view.theme = def.theme; setTheme(def.theme);
    newTray(true);
    $('lvName').textContent = def.title;
    $('tools').hidden = false; $('restartBtn').hidden = false;
    show('game');
    hud();
    if (!save.help) $('helpOv').hidden = false;
  }
  function openLevel(i) {
    const L = LEVELS[i];
    newGame({ kind: 'lv', i, id: L.id, b: L.b, seed: L.seed, tier: L.tier, goal: L.goal, lim: L.lim, par: L.par, s2: L.s2, s3: L.s3, title: TX('Bölüm ', 'Level ') + L.id, theme: themeOf(i) });
    const tip = i === 0 ? TX('Parçayı sürükleyip tahtaya bırak', 'Drag a piece onto the board') : L.goal.t.indexOf('g') >= 0 && !LEVELS.slice(0, i).some((x) => x.goal.t.indexOf('g') >= 0) ? TX('Mücevherli satırı ya da sütunu patlat', 'Blast a gem\'s row or column') : L.goal.t.indexOf('s') >= 0 && !LEVELS.slice(0, i).some((x) => x.goal.t.indexOf('s') >= 0) ? TX('Taşlar iki patlamada kırılır', 'Stones break after two blasts') : '';
    showTip(tip); tipT = tip ? 4.5 : 0;
    say('basladi', 'bölüm başladı'); say('mod/b' + L.id, 'mod: bölüm ' + L.id);
  }
  let dailyCache = null;
  function dailyDef() {
    const d = today();
    if (dailyCache && dailyCache.d === d) return dailyCache;
    const seed = daySeed(d), wd = new Date().getDay();
    const t = ['gs', 'g', 's', 'gs', 'g', 's', 'gs'][wd];
    let best = null;
    for (let a = 0; a < 8; a++) {
      const b = BB.gen(seed * 7 + a * 131, { fill: 0.3, gems: t.indexOf('g') >= 0 ? (t === 'gs' ? 3 : 5) : 0, stones: t.indexOf('s') >= 0 ? (t === 'gs' ? 2 : 4) : 0, stoneIn: a % 2 === 0 });
      const lv = { b, seed: seed + a, tier: 1, goal: { t } };
      if (BB.goalDone(lv.goal, BB.fromStr(b).st, 0)) continue;
      const res = [], runs = [];
      for (let k = 0; k < 12; k++) { const o = { noise: 150, bseed: k * 7 + 1, out: {} }; const u = BB.sim(lv, o); res.push(u); runs.push([u, o.out.sc]); }
      const wins = res.filter((x) => x > 0).sort((x, y) => x - y), all = res.map((x) => (x > 0 ? x : 999)).sort((x, y) => x - y);
      if (wins.length < 10) continue;
      const lim = all[Math.floor(0.7 * all.length)] + 2, par = wins[Math.floor(0.25 * wins.length)];
      if (lim > 40) continue;
      best = Object.assign(lv, { lim, par }, BB.starCut(runs, lim, par) || {});
      break;
    }
    if (!best) best = { b: LEVELS[40].b, seed: LEVELS[40].seed, tier: LEVELS[40].tier, goal: LEVELS[40].goal, lim: LEVELS[40].lim, par: LEVELS[40].par, s2: LEVELS[40].s2, s3: LEVELS[40].s3 };
    dailyCache = Object.assign({ d }, best);
    return dailyCache;
  }
  function openDaily() {
    const D = dailyDef(), seed = daySeed(D.d);
    newGame({ kind: 'daily', d: D.d, b: D.b, seed: D.seed, tier: D.tier, goal: D.goal, lim: D.lim, par: D.par, s2: D.s2, s3: D.s3, title: TX('Günün Bulmacası', 'Daily Puzzle'), theme: THEMES[seed % 4] });
    showTip(''); tipT = 0;
    say('basladi', 'bölüm başladı'); say('mod/gunluk', 'mod: günün bulmacası');
  }
  function openEndless(fresh) {
    sprites.clear();
    const R = !fresh && save.run;
    let st, col;
    if (R && R.b) { const fb = BB.fromStr(R.b); st = fb.st; col = fb.col; } else { st = BB.empty(); col = new Array(64).fill(-1); }
    G = { def: { kind: 'end', theme: ENDTH }, mode: 'end', st, col, tray: [-1, -1, -1], rng: null, used: 0, lines: R ? R.ln || 0 : 0, bonus: 0, hist: [], tm: 0, over: false, won: false, tool: null, score: R ? R.sc || 0 : 0, combo: R ? R.cb || 0 : 0, miss: R ? R.ms || 0 : 0, maxCombo: R ? R.mc || 0 : 0, stage: R ? R.sg || 0 : 0, dry: R ? R.dr || 0 : 0, fit: [true, true, true] };
    drag = null; ret = null;
    view.clearFx(); view.pop.fill(0); view.crack.fill(0);
    const eth = endTheme(G.stage);
    view.theme = eth; setTheme(eth);
    if (R && R.t && R.t.length === 3 && R.t.some((x) => x >= 0)) { G.tray = R.t.slice(); view.trayT = [0, 0, 0]; } else newTray(true);
    $('lvName').textContent = TX('Sonsuz', 'Endless');
    $('tools').hidden = true; $('restartBtn').hidden = false;
    show('game');
    hud(); checkFit();
    const first = !save.tips.end;
    showTip(first ? TX('Art arda patlat, kombo yap', 'Blast lines back to back for combos') : ''); tipT = first ? 4.5 : 0;
    if (first) { save.tips.end = 1; store(); }
    if (!save.help) $('helpOv').hidden = false;
    say('basladi', 'oyun başladı'); say('mod/sonsuz', 'mod: sonsuz');
    if (!G.tray.some((id) => id >= 0 && BB.anyFit(G.st, P[id]))) setTimeout(() => endOver(), 300);
  }
  function endTray() {
    const ln = G.lines, fill = BB.count(G.st.R);
    const tier = (fill > 34 && ln < 250) || ln < 30 ? 0 : ln < 120 ? 1 : 2;
    const pReq = ln < 60 ? 1 : Math.max(0.35, 1 - (ln - 60) / 800);
    const rng = new BB.Rng((Math.random() * 4294967296) >>> 0);
    const wet = (G.dry || 0) >= 2;
    const pl = fill > 0 && fill <= (wet ? 34 : 24) ? BB.clearPlan(G.st, rng, wet ? 5 : 4, wet ? 27 : 20) : null;
    if (pl) {
      G.dry = 0;
      const t = pl.slice();
      for (let a = 0; t.length < 3 && a < 30; a++) { const x = BB.draw(rng, tier); if (BB.canAll(G.st, t.concat([x]))) t.push(x); }
      while (t.length < 3) t.push(BB.draw(rng, 0));
      for (let i = t.length - 1; i > 0; i--) { const j = rng.i(i + 1), x = t[i]; t[i] = t[j]; t[j] = x; }
      return t;
    }
    G.dry = (G.dry || 0) + 1;
    if (Math.random() < pReq) return BB.tray(G.st, rng, tier, 14);
    return [BB.draw(rng, tier), BB.draw(rng, tier), BB.draw(rng, tier)];
  }
  function newTray(instant) {
    if (G.mode === 'end') G.tray = endTray();
    else {
      const t = BB.tray(G.st, G.rng, G.def.tier), r = G.def.lim + G.bonus - G.used;
      if (r < 3) {
        const ks = [];
        if (r > 0) {
          BB.plan(G.st, t, G.def.goal, 0, null).forEach((m) => { if (ks.length < r && ks.indexOf(m[0]) < 0) ks.push(m[0]); });
          for (let k = 0; ks.length < r && k < 3; k++) if (ks.indexOf(k) < 0) ks.push(k);
        }
        G.tray = t.map((x, k) => (ks.indexOf(k) >= 0 ? x : -1));
      } else G.tray = t;
    }
    view.trayT = instant ? [0, 0, 0] : [0, 0, 0];
  }
  function checkFit() { for (let k = 0; k < 3; k++) G.fit[k] = G.tray[k] < 0 || BB.anyFit(G.st, P[G.tray[k]]); }
  function saveRun() {
    if (!G || G.mode !== 'end') return;
    save.run = G.over ? null : { b: BB.toStr(G.st, G.col), t: G.tray.slice(), sc: G.score, cb: G.combo, ms: G.miss, ln: G.lines, mc: G.maxCombo, sg: G.stage || 0, dr: G.dry || 0 };
    store();
  }

  const lenCls = (n) => { const L = String(n).length; return L >= 8 ? ' l8' : L >= 7 ? ' l7' : L >= 6 ? ' l6' : ''; };
  function hud() {
    const gb = $('goalBar');
    if (G.mode === 'end') {
      $('lvGoal').textContent = TX('En iyi: ', 'Best: ') + Math.max(save.best, G.score);
      gb.className = 'goalBar end';
      gb.innerHTML = (G.stage ? '<span class="stageChip" id="stageChip">' + TX('Tahta ×', 'Board ×') + (1 + G.stage) + '</span>' : '') + '<b class="scoreN' + lenCls(G.score) + '" id="scoreN">' + G.score + '</b>' + (G.combo > 0 ? '<span class="comboChip">' + TX('Kombo ', 'Combo ') + G.combo + ' ×' + (1 + G.combo) + '</span>' : '');
      return;
    }
    const d = G.def, left = d.lim + G.bonus - G.used, L = BB.goalLeft(d.goal, G.st, G.lines);
    $('lvGoal').textContent = goalText(d.goal);
    gb.className = 'goalBar gl';
    let h = '<div class="chips">';
    if (d.goal.t === 'l') h += '<div class="chip' + (L.l === 0 ? ' ok' : '') + '" id="chipL">' + ICON.l + '<b>' + Math.min(G.lines, d.goal.n) + '/' + d.goal.n + '</b></div>';
    if (d.goal.t.indexOf('g') >= 0) h += '<div class="chip' + (L.g === 0 ? ' ok' : '') + '" id="chipG">' + ICON.g + '<b>' + (G.gem0 - L.g) + '/' + G.gem0 + '</b></div>';
    if (d.goal.t.indexOf('s') >= 0) h += '<div class="chip' + (L.s === 0 ? ' ok' : '') + '" id="chipS">' + ICON.s + '<b>' + L.s + '</b></div>';
    h += '</div><b class="scoreN sm' + lenCls(G.score) + '" id="scoreN">' + G.score + '</b><div class="chip pc' + (left <= 3 && !G.won ? ' low' : '') + '" id="chipP">' + ICON.p + '<b>' + left + '</b></div>';
    gb.innerHTML = h;
    $('undoBtn').disabled = !G.hist.length;
    const hc = $('hamCost'), wc = $('swapCost');
    if (save.free.h > 0) { hc.className = 'cost free'; hc.textContent = save.free.h; } else { hc.className = 'cost'; hc.innerHTML = '<img src="../pocket-tilt/img/b-coin.webp" alt="">' + HAM_COST; }
    if (save.free.w > 0) { wc.className = 'cost free'; wc.textContent = save.free.w; } else { wc.className = 'cost'; wc.innerHTML = '<img src="../pocket-tilt/img/b-coin.webp" alt="">' + SWAP_COST; }
    $('hamBtn').classList.toggle('on', G.tool === 'ham');
  }
  function bump(id) { const e = $(id); if (!e) return; e.classList.add('bump'); setTimeout(() => { const x = $(id); if (x) x.classList.remove('bump'); }, 160); }
  let tipT = 0;
  function showTip(s) { const t = $('tip'); t.textContent = s; t.hidden = !s; }

  function snapshot() { return { st: BB.copy(G.st), col: G.col.slice(), tray: G.tray.slice(), rs: G.rng ? G.rng.s : 0, used: G.used, lines: G.lines, bonus: G.bonus, sc: G.score, cb: G.combo, ms: G.miss, mc: G.maxCombo }; }
  function undo() {
    if (!G || G.mode === 'end' || !G.hist.length || G.won) return;
    const s = G.hist.pop();
    G.st = s.st; G.col = s.col; G.tray = s.tray; if (G.rng) G.rng.s = s.rs; G.used = s.used; G.lines = s.lines; G.bonus = s.bonus;
    G.score = s.sc || 0; G.combo = s.cb || 0; G.miss = s.ms || 0; G.maxCombo = s.mc || 0;
    G.over = false; G.tool = null;
    view.fx.length = 0; view.pop.fill(0); view.trayT = [1, 1, 1];
    checkFit(); Sfx.tap(); hud(); showTip('');
  }

  function goalTarget(kind) {
    const e = $(kind === 'g' ? 'chipG' : 'chipS'), cr = view.cv.getBoundingClientRect();
    if (!e) return [view.w / 2, -20];
    const r = e.getBoundingClientRect();
    return [r.left + r.width * 0.25 - cr.left, r.top + r.height / 2 - cr.top];
  }
  function applyClear(before, res, pk, ti) {
    const hit = res.hit, cs = view.cs, T = TIERS[ti || 0], tc = () => T.c[(Math.random() * T.c.length) | 0];
    if (!hit) return;
    const [tgx, tgy] = goalTarget('g');
    let cx = 0, cy = 0;
    if (pk) { cx = pk[1]; cy = pk[0]; }
    for (let k = 0; k < 64; k++) {
      const r = k >> 3, j = k & 7, b = 1 << j;
      if (!(hit[r] & b)) continue;
      const dist = Math.abs(r - cy) + Math.abs(j - cx), delay = -dist * 0.025;
      const wasS = before.S[r] & b, wasK = before.K[r] & b, wasG = before.G[r] & b;
      if (wasS) { view.crack[k] = 0.35; const [x, y] = view.cellXY(k); view.burst(x + cs / 2, y + cs / 2, '#9aa5b4', 6, 3); continue; }
      const img = wasK ? stoneSpr(true, cs * view.d) : blockSpr(Math.max(0, G.col[k]), cs * view.d);
      view.fx.push({ k, img, t: delay, dur: wasG ? 0.75 : 0.38, gem: !!wasG, tx: tgx, ty: tgy, fl: T.hi });
      const [x, y] = view.cellXY(k), bc = wasK ? '#9aa5b4' : COLORS[Math.max(0, G ? G.col[k] : 0)][0];
      setTimeout(() => { view.burst(x + cs / 2, y + cs / 2, bc, 3, 4); view.burst(x + cs / 2, y + cs / 2, tc(), 2 + ti, 4 + ti * 0.6); }, Math.max(0, -delay * 1000));
      G.col[k] = -1;
    }
    for (let k = 0; k < 64; k++) { const r = k >> 3, b = 1 << (k & 7); if (!(res.st.R[r] & b)) G.col[k] = -1; else if (res.st.K[r] & b) G.col[k] = -2; }
  }
  function place(k, r, c) {
    const id = G.tray[k], Pc = P[id];
    if (id < 0 || !BB.fits(G.st, Pc, r, c)) return false;
    if (G.mode !== 'end') { G.hist.push(snapshot()); if (G.hist.length > 80) G.hist.shift(); }
    const before = G.st, res = BB.place(G.st, Pc, r, c);
    for (const q of Pc.cells) { const kk = (r + q[0]) * 8 + c + q[1]; G.col[kk] = Pc.col; view.pop[kk] = 0.18; }
    G.tray[k] = -1; G.used++; G.lines += res.lines;
    Sfx.place(); vib(10);
    const cs = view.cs, mx = view.bx + (c + Pc.w / 2) * cs, my = view.by + (r + Pc.h / 2) * cs;
    const ti = res.lines ? BB.tierOf(res.lines) : 0, T = TIERS[ti];
    if (res.lines) {
      applyClear(before, res, [r + Pc.h / 2 - 0.5, c + Pc.w / 2 - 0.5], ti);
      view.band(res.rows, res.cols, ti);
      view.ring(mx, my, T.hi, cs * (3 + ti * 0.8), 0.5 + ti * 0.05);
      if (ti >= 2) { view.ring(mx, my, T.c[1], cs * (5 + ti), 0.75); view.flash = { col: T.hi, t: 0, dur: 0.3 + ti * 0.05 }; }
      view.shake = Math.min(1, 0.35 + ti * 0.14);
      vib(ti >= 2 ? [30, 40, 30, 40, 60] : ti === 1 ? [20, 30, 30] : 25);
    }
    G.st = res.st;
    let pts = Pc.n * BB.UNIT;
    if (res.lines) {
      const bm = G.mode === 'end' ? 1 + (G.stage || 0) : 1, mul = 1 + G.combo;
      let add = BB.score(res, G.combo, bm);
      G.combo += res.lines; G.miss = 0; G.maxCombo = Math.max(G.maxCombo, mul);
      if (G.mode !== 'end') add += res.gems * GEM_PTS + (res.hits + res.broke) * HIT_PTS;
      pts += add;
      Sfx.clear(res.lines, mul); Sfx.tier(ti);
      view.say('+' + add, Math.max(view.bx + cs * 1.6, Math.min(view.bx + cs * 6.4, mx)), my, cs * (0.75 + Math.min(0.5, res.lines * 0.1)), T.hi);
      const clean = BB.count(G.st.R) === 0, B8 = cs * 8;
      let ry = 0, rn = 0;
      for (let k = 0; k < 64; k++) if (res.hit[k >> 3] & (1 << (k & 7))) { ry += k >> 3; rn++; }
      const low = !clean && rn && ry / rn < 3.5, y1 = view.by + B8 * (low ? 0.74 : 0.28), y2 = y1 + (low ? -1 : 1) * cs * 1.9;
      const mx2 = '×' + BB.TIER_M[ti];
      if (res.lines >= 2) view.call(LINE_PRAISE[Math.min(res.lines, 6) - 2], mx2, T, y1, 0, 1.05 + ti * 0.1);
      else view.call(mx2, '', T, y1, 0, 1.1);
      if (G.combo >= 2) view.call(TX('Kombo ', 'Combo ') + G.combo, mul > 1 ? '×' + mul : '', COMBO_T, y2, 0.26, 0.9);
      if (clean) {
        const yc = view.by + B8 * 0.74;
        if (G.mode === 'end') {
          G.stage = (G.stage || 0) + 1;
          const th = endTheme(G.stage), g0 = G;
          view.call(TX('Tahta temiz!', 'Board clear!'), TX('Tahta ×', 'Board ×') + (1 + G.stage), TIERS[5], yc, 0.45, 1.2);
          setTimeout(() => { if (G !== g0) return; Sfx.stage(); view.theme = th; setTheme(th); view.confetti(); bump('stageChip'); }, 450);
        } else view.call(TX('Tahta temiz!', 'Board clear!'), '+' + add, TIERS[5], yc, 0.45, 1.2);
      }
      if (G.mode !== 'end') {
        if (res.gems) setTimeout(() => { Sfx.gem(); bump('chipG'); }, 700);
        if (res.hits) setTimeout(() => { Sfx.crack(); bump('chipS'); }, 120);
        if (G.def.goal.t === 'l') G.bumpL = 1;
      }
    } else {
      G.combo = 0; G.miss = 0;
    }
    G.score += pts;
    G.bumpS = 1;
    if (G.tray.every((x) => x < 0)) newTray(false);
    checkFit();
    hud();
    if (G.bumpS) { G.bumpS = 0; bump('scoreN'); }
    if (G.bumpL) { G.bumpL = 0; bump('chipL'); }
    afterMove();
    return true;
  }
  const praiseWord = (n) => (n >= 4 ? TX('Muhteşem!', 'Amazing!') : n === 3 ? TX('Süper!', 'Super!') : TX('Harika!', 'Great!'));
  function afterMove() {
    if (G.mode === 'end') {
      saveRun();
      if (!G.fit.some((f, k) => G.tray[k] >= 0 && f)) endOver();
      return;
    }
    const d = G.def;
    if (BB.goalDone(d.goal, G.st, G.lines)) { G.won = true; G.winAt = performance.now() + 750; hud(); return; }
    if (G.used >= d.lim + G.bonus) { lose('pieces'); return; }
    if (!G.fit.some((f, k) => G.tray[k] >= 0 && f)) lose('space');
  }
  function lose(why) {
    G.over = true;
    setTimeout(() => {
      if (!G || !G.over || G.won) return;
      Sfx.lose(); say('kaybetti/' + why, 'kaybetti: ' + why);
      $('loseTitle').textContent = why === 'pieces' ? TX('Parçalar bitti', 'Out of pieces') : TX('Yer kalmadı', 'No room left');
      $('loseText').textContent = why === 'pieces' ? TX('Hedefe az kaldı. 5 parça daha alabilir, geri alabilir ya da baştan başlayabilirsin.', 'You are close. Get 5 more pieces, undo or start over.') : TX('Hiçbir parça sığmıyor. Geri al, yeni parça iste ya da baştan başla.', 'No piece fits. Undo, ask for new pieces or start over.');
      $('loseMore').hidden = why !== 'pieces';
      $('loseSwap').hidden = why !== 'space';
      const lc = $('loseSwapCost');
      if (save.free.w > 0) { lc.className = 'cost free'; lc.textContent = save.free.w; } else { lc.className = 'cost'; lc.innerHTML = '<img src="../pocket-tilt/img/b-coin.webp" alt="">' + SWAP_COST; }
      $('loseUndo').disabled = !G.hist.length;
      $('loseOv').hidden = false;
      G.loseWhy = why;
    }, 650);
  }
  function endOver() {
    if (G.over) return;
    G.over = true;
    saveRun();
    const sc = G.score, rec = sc > save.best;
    let coin = Math.min(60, Math.floor(sc / 15000));
    if (rec) save.best = sc;
    save.coins += coin; save.run = null; store();
    say('bitti', 'oyun bitti'); say('sonsuz/bitti', 'sonsuz bitti');
    view.grey = 0;
    const greyT = setInterval(() => { if (!G || view.grey < 0) { clearInterval(greyT); return; } view.grey += 2; if (view.grey >= 64) clearInterval(greyT); }, 16);
    setTimeout(() => {
      if (!G || G.mode !== 'end') return;
      Sfx.lose();
      $('overTitle').textContent = rec && sc > 0 ? TX('Yeni rekor!', 'New record!') : TX('Oyun bitti', 'Game over');
      $('overScore').textContent = sc;
      $('overNew').hidden = !(rec && sc > 0);
      $('overBest').textContent = save.best; $('overLines').textContent = G.lines; $('overCombo').textContent = G.maxCombo > 1 ? '×' + G.maxCombo : '0';
      $('overCoin').textContent = '+' + coin;
      coinsUI();
      if (LB && sc > 0) LB.bitti($('lbSlot2'), 'bb-sonsuz', { s: -sc, d: 0, p: sc }); else if (LB) LB.bosalt($('lbSlot2'));
      $('overOv').hidden = false;
    }, 1300);
  }

  function winSeq() {
    G.winAt = null;
    view.confetti(); Sfx.win(); vib([20, 40, 20]);
    setTimeout(finish, 1200);
  }
  function stars(total) {
    const d = G.def, u = G.used;
    if (d.s3) return total >= d.s3 ? 3 : total >= d.s2 ? 2 : 1;
    return u <= d.par ? 3 : u <= d.par + Math.ceil((d.lim - d.par) / 2) ? 2 : 1;
  }
  function finish() {
    const d = G.def;
    const left = Math.max(0, d.lim - G.used), lb = left * LEFT_PTS, total = G.score + lb, s = stars(total);
    let coin = 0, best = 0;
    if (d.kind === 'lv') {
      const rec = save.lv[d.id] || {}, first = !rec.s;
      coin = 10 + s * 5 + Math.floor(d.i / 10) * 2; if (!first && (rec.s || 0) >= s) coin = Math.round(coin * 0.3);
      best = rec.p || 0;
      save.lv[d.id] = Object.assign({}, rec, { s: Math.max(rec.s || 0, s), p: Math.max(best, total) });
      say('bitti', 'bölüm bitti'); say('sonuc/' + s + 'y', 'sonuç: ' + s + ' yıldız');
      if (first && [1, 10, 25, 50, 75, 100].indexOf(d.id) >= 0) say('ilk/' + d.id, 'ilk kez bitirdi: ' + d.id);
      $('winTitle').textContent = s === 3 ? TX('Mükemmel!', 'Perfect!') : TX('Harika!', 'Great!');
      $('winNext').hidden = d.i >= LEVELS.length - 1;
      $('winNext').firstChild.textContent = TX('Sonraki bölüm', 'Next level');
    } else {
      const D = save.daily, first = !(D.d === d.d && D.done);
      best = D.pd === d.d ? D.p || 0 : 0; D.pd = d.d; D.p = Math.max(best, total);
      if (first) {
        const y = new Date(); y.setDate(y.getDate() - 1);
        D.streak = D.last === ymd(y) ? D.streak + 1 : 1; D.last = d.d; D.d = d.d; D.done = true;
        coin = 40 + Math.min(10, D.streak) * 5;
      }
      say('bitti', 'bölüm bitti'); say('gunluk/bitti', 'günün bulmacası bitti');
      $('winTitle').textContent = TX('Günün bulmacası tamam!', 'Daily puzzle done!');
      $('winNext').hidden = false; $('winNext').firstChild.textContent = TX('Bölümlere devam', 'Back to levels');
    }
    save.coins += coin; store(); coinsUI();
    Array.prototype.forEach.call($('winStars').children, (im, j) => { im.classList.remove('on'); void im.offsetWidth; im.classList.toggle('on', j < s); });
    $('winMoves').textContent = G.used; $('winPar').textContent = d.s3 ? '≥ ' + d.s3 : '≤ ' + d.par;
    $('winCoin').textContent = '+' + coin;
    const sn = Math.floor(tenths() / 10); $('winTime').textContent = Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0');
    const isRec = best > 0 && total > best;
    $('winScore').textContent = G.score; $('winNew').hidden = true;
    $('winBest').textContent = Math.max(best, total);
    $('winBonus').innerHTML = left ? TX('Kalan ', '') + '<b>' + left + '</b>' + TX(' parça', ' pieces left') + ' × ' + LEFT_PTS + ' = <b>+' + lb + '</b>' : TX('Kalan parça yok', 'No pieces left');
    if (LB) LB.bitti($('lbSlot'), lbBoard(d), { s: -total, d: 0, p: total });
    $('winOv').hidden = false;
    const t0 = performance.now() + 500, from = G.score, dur = left ? 700 : 0;
    const tick = () => {
      if ($('winOv').hidden) return;
      const k = dur ? Math.min(1, Math.max(0, (performance.now() - t0) / dur)) : 1;
      $('winScore').textContent = Math.round(from + (total - from) * k);
      if (k < 1) { requestAnimationFrame(tick); return; }
      if (left) { bump('winScore'); Sfx.buy(); }
      if (isRec) $('winNew').hidden = false;
    };
    requestAnimationFrame(tick);
  }

  function spend(kind, cost) {
    if (save.free[kind] > 0) { save.free[kind]--; store(); return true; }
    if (save.coins < cost) { toast(TX('Yeterli altın yok. Bölüm bitirerek altın kazan.', 'Not enough coins. Finish levels to earn coins.')); Sfx.bad(); return false; }
    save.coins -= cost; store(); coinsUI(); return true;
  }
  function smashAt(k) {
    const r = k >> 3, j = k & 7, before = G.st, res = BB.smash(G.st, r, j);
    if (!res) { Sfx.bad(); return; }
    if (!spend('h', HAM_COST)) { G.tool = null; hud(); return; }
    G.hist.push(snapshot());
    const cs = view.cs, [x, y] = view.cellXY(k), b = 1 << j;
    if (before.S[r] & b) { view.crack[k] = 0.35; G.col[k] = -2; }
    else {
      const wasG = before.G[r] & b, [tgx, tgy] = goalTarget('g');
      view.fx.push({ k, img: (before.K[r] & b) ? stoneSpr(true, cs * view.d) : blockSpr(Math.max(0, G.col[k]), cs * view.d), t: 0, dur: wasG ? 0.75 : 0.38, gem: !!wasG, tx: tgx, ty: tgy });
      G.col[k] = -1;
      if (wasG) setTimeout(() => { Sfx.gem(); bump('chipG'); }, 700);
    }
    view.burst(x + cs / 2, y + cs / 2, '#9aa5b4', 10, 4); view.shake = 0.5;
    G.st = res.st; G.tool = null; G.over = false;
    Sfx.smash(); vib(30); say('cekic', 'çekiç kullandı');
    showTip('');
    checkFit(); hud();
    const d = G.def;
    if (BB.goalDone(d.goal, G.st, G.lines)) { G.won = true; G.winAt = performance.now() + 800; }
  }
  function swapTray() {
    if (!G || G.mode === 'end' || G.won || drag) return false;
    if (!spend('w', SWAP_COST)) return false;
    G.hist.push(snapshot());
    const idx = [0, 1, 2].filter((k) => G.tray[k] >= 0);
    let ids = null;
    for (let a = 0; a < 14; a++) {
      const t = idx.map(() => BB.draw(G.rng, G.def.tier));
      ids = t;
      if (BB.canAll(G.st, t)) break;
    }
    idx.forEach((k, n) => { G.tray[k] = ids[n]; view.trayT[k] = 0; });
    G.over = false;
    Sfx.buy(); say('degistir', 'yeni parça aldı');
    checkFit(); hud();
    if (!G.fit.some((f, k) => G.tray[k] >= 0 && f)) lose('space');
    return true;
  }

  const cv = $('board');
  const evXY = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function updDrag() {
    const D = drag, cs = view.cs, Pc = D.P;
    const cx = D.x, cy = D.y - D.off;
    const c = Math.round((cx - Pc.w * cs / 2 - view.bx) / cs), r = Math.round((cy - Pc.h * cs / 2 - view.by) / cs);
    if (r === D.r && c === D.c) return;
    D.r = r; D.c = c; D.ok = BB.fits(G.st, Pc, r, c);
    D.res = D.ok ? BB.place(G.st, Pc, r, c) : null;
  }
  cv.addEventListener('pointerdown', (e) => {
    if (screen !== 'game' || !G || G.won || ovOpen()) return;
    e.preventDefault(); actx();
    const [x, y] = evXY(e);
    if (G.tool === 'ham') {
      const k = view.cellAt(x, y);
      if (k >= 0 && (G.st.R[k >> 3] & (1 << (k & 7)))) smashAt(k);
      else { G.tool = null; showTip(''); hud(); }
      return;
    }
    if (G.over || drag) return;
    const k = view.slotAt(x, y);
    if (k < 0 || G.tray[k] < 0) return;
    if (ret && ret.k === k) ret = null;
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    const Pc = P[G.tray[k]], touch = e.pointerType !== 'mouse';
    drag = { k, P: Pc, x, y, off: touch ? Pc.h * view.cs / 2 + view.cs * 1.1 : Pc.h * view.cs * 0.15, r: -99, c: -99, ok: false, res: null, lift: 0, id: e.pointerId };
    if (tipT > 0 && G.def.i === 0) tipT = 0.01;
    Sfx.pick(); vib(8); updDrag();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const [x, y] = evXY(e); drag.x = x; drag.y = y; updDrag();
  });
  function endDrag(e, cancel) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const D = drag; drag = null;
    if (!cancel && D.ok && G && !G.over && !G.won && place(D.k, D.r, D.c)) return;
    const cs = view.cs, s = view.ts + (cs * 1.02 - view.ts) * easeOut(D.lift);
    const Pc = D.P, ts = Math.min(view.ts, (view.slotW * 0.86) / Math.max(Pc.w, Pc.h, 3));
    ret = { k: D.k, id: G.tray[D.k], t: 0, dur: 0.22, x0: D.x, y0: D.y - D.off * easeOut(D.lift), x1: view.slotX[D.k], y1: view.ty, s0: s, s1: ts };
    if (D.r > -50 && !cancel) Sfx.drop();
  }
  cv.addEventListener('pointerup', (e) => endDrag(e, false));
  cv.addEventListener('pointercancel', (e) => endDrag(e, true));

  $('undoBtn').addEventListener('click', () => { actx(); undo(); });
  $('hamBtn').addEventListener('click', () => {
    actx(); if (!G || G.mode === 'end' || G.won) return;
    if (G.tool === 'ham') { G.tool = null; showTip(''); hud(); return; }
    if (save.free.h <= 0 && save.coins < HAM_COST) { toast(TX('Yeterli altın yok. Bölüm bitirerek altın kazan.', 'Not enough coins. Finish levels to earn coins.')); Sfx.bad(); return; }
    G.tool = 'ham'; Sfx.tap(); showTip(TX('Kırmak istediğin bloğa dokun', 'Tap the block you want to break')); tipT = 0; hud();
  });
  $('swapBtn').addEventListener('click', () => { actx(); swapTray(); });
  $('restartBtn').addEventListener('click', () => {
    if (!G) return; Sfx.tap();
    if (G.mode === 'end') { if (G.over || !G.score) { openEndless(true); } else $('askOv').hidden = false; return; }
    say('tekrar', 'baştan başladı'); restart();
  });
  $('askYes').addEventListener('click', () => { $('askOv').hidden = true; save.run = null; store(); say('tekrar', 'baştan başladı'); openEndless(true); });
  $('askNo').addEventListener('click', () => { $('askOv').hidden = true; Sfx.tap(); });
  function restart() { if (G.def.kind === 'lv') openLevel(G.def.i); else if (G.def.kind === 'daily') openDaily(); else openEndless(true); }
  $('loseMore').addEventListener('click', () => {
    if (!G) return;
    if (save.coins < MORE_COST) { toast(TX('Yeterli altın yok. Bölüm bitirerek altın kazan.', 'Not enough coins. Finish levels to earn coins.')); Sfx.bad(); return; }
    save.coins -= MORE_COST; store(); coinsUI();
    G.bonus += 5; G.over = false; $('loseOv').hidden = true; Sfx.buy(); say('ekparca', '5 parça aldı');
    if (G.tray.every((x) => x < 0)) { newTray(false); checkFit(); }
    hud();
    if (!G.fit.some((f, k) => G.tray[k] >= 0 && f)) lose('space');
  });
  $('loseSwap').addEventListener('click', () => { if (!G) return; $('loseOv').hidden = true; G.over = false; if (!swapTray()) { G.over = true; $('loseOv').hidden = false; } });
  $('loseUndo').addEventListener('click', () => { $('loseOv').hidden = true; undo(); });
  $('loseRestart').addEventListener('click', () => { $('loseOv').hidden = true; Sfx.tap(); restart(); });
  $('winNext').addEventListener('click', () => {
    $('winOv').hidden = true; Sfx.tap();
    if (G.def.kind === 'lv') openLevel(G.def.i + 1);
    else { const n = nextLv(); openLevel(n < 0 ? LEVELS.length - 1 : n); }
  });
  $('winRetry').addEventListener('click', () => { $('winOv').hidden = true; Sfx.tap(); say('tekrar', 'tekrar oynadı'); restart(); });
  $('winLevels').addEventListener('click', () => { $('winOv').hidden = true; Sfx.tap(); show('levels'); });
  $('overAgain').addEventListener('click', () => { $('overOv').hidden = true; Sfx.tap(); say('tekrar', 'tekrar oynadı'); openEndless(true); });
  $('overHome').addEventListener('click', () => { $('overOv').hidden = true; Sfx.tap(); show('home'); });
  $('helpOk').addEventListener('click', () => { $('helpOv').hidden = true; save.help = true; store(); actx(); });
  const backTo = () => (screen === 'game' && G && G.def.kind === 'lv' ? 'levels' : 'home');
  for (const b of document.querySelectorAll('.back')) b.addEventListener('click', () => { Sfx.tap(); if (screen === 'game') { saveRun(); drag = null; if (G) G.tool = null; } show(backTo()); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      for (const id of ['winOv', 'loseOv', 'overOv', 'askOv', 'setOv', 'helpOv']) $(id).hidden = true;
      if (screen !== 'home') { if (screen === 'game') saveRun(); show(backTo()); }
    }
    if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey) && screen === 'game') undo();
  });
  addEventListener('pagehide', saveRun);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveRun(); });

  function setUI() { $('setSfx').lastChild.classList.toggle('on', save.sfx); $('setVib').lastChild.classList.toggle('on', save.vib); }
  for (const b of document.querySelectorAll('.setBtn')) b.addEventListener('click', () => { actx(); Sfx.tap(); setUI(); $('setOv').hidden = false; });
  $('setSfx').addEventListener('click', () => { save.sfx = !save.sfx; store(); setUI(); if (save.sfx) { actx(); Sfx.tap(); } });
  $('setVib').addEventListener('click', () => { save.vib = !save.vib; store(); setUI(); vib(20); Sfx.tap(); });
  $('setHelp').addEventListener('click', () => { $('setOv').hidden = true; $('helpOv').hidden = false; });
  $('setOk').addEventListener('click', () => { $('setOv').hidden = true; Sfx.tap(); });

  function drawLevels() {
    const box = $('lvList'); box.innerHTML = '';
    let sum = 0; for (const lv of LEVELS) sum += (save.lv[lv.id] && save.lv[lv.id].s) || 0;
    $('starSum').textContent = sum + '/' + LEVELS.length * 3;
    const next = nextLv();
    for (let gI = 0; gI * GROUP < LEVELS.length; gI++) {
      const h = document.createElement('h3'); h.className = 'wTitle'; h.textContent = TX(THEMES[gI].name, THEMES[gI].en); box.appendChild(h);
      const g = document.createElement('div'); g.className = 'lvGrid'; box.appendChild(g);
      for (let i = gI * GROUP; i < Math.min((gI + 1) * GROUP, LEVELS.length); i++) {
        const L = LEVELS[i], s = (save.lv[L.id] && save.lv[L.id].s) || 0, open = unlocked(i);
        const el = document.createElement('button'); el.type = 'button';
        el.className = 'lv' + (i === next && open ? ' next' : ''); el.disabled = !open;
        const gt = L.goal.t === 'gs' ? 'g' : L.goal.t;
        el.innerHTML = (open ? '<b>' + (i + 1) + '</b><span class="mini">' + [0, 1, 2].map((j) => '<img src="../pocket-tilt/img/ic-star.webp" alt="" class="' + (j < s ? 'on' : '') + '">').join('') + '</span>'
          : '<b>' + (i + 1) + '</b><span class="lk"><img src="../pocket-tilt/img/b-lock.webp" alt=""></span>') + ICON[gt].replace('<svg', '<svg class="gt"');
        el.setAttribute('aria-label', TX('Bölüm ' + (i + 1) + (open ? ', ' + s + ' yıldız' : ', kilitli'), 'Level ' + (i + 1) + (open ? ', ' + s + ' stars' : ', locked')));
        if (open) el.addEventListener('click', () => { Sfx.tap(); openLevel(i); });
        g.appendChild(el);
      }
    }
    if (next >= 0) setTimeout(() => { const el = box.querySelector('.lv.next'); if (el) el.scrollIntoView({ block: 'center' }); }, 30);
  }

  function updateHome() {
    const next = nextLv();
    $('playSub').textContent = next < 0 ? TX('Hepsi bitti', 'All done') : TX('Bölüm ', 'Level ') + (next + 1);
    $('endSub').textContent = save.run && save.run.sc ? TX('Devam et · ', 'Continue · ') + save.run.sc : save.best ? TX('En iyi: ', 'Best: ') + save.best : TX('Rekor kır', 'Set a record');
    const D = save.daily, ok = D.d === today() && D.done;
    $('dailyBtn').classList.toggle('done', ok);
    $('dailySub').textContent = ok ? TX('Bitti · seri ' + D.streak, 'Done · streak ' + D.streak) : D.streak && D.last ? TX('Seri: ' + D.streak + ' gün', 'Streak: ' + D.streak + (D.streak === 1 ? ' day' : ' days')) : TX('Her gün yeni', 'New every day');
    setTheme(THEMES[Math.max(0, Math.min(3, Math.floor(Math.max(0, next) / GROUP)))]);
    dview.theme = ENDTH;
  }
  $('playBtn').addEventListener('click', () => { actx(); Sfx.tap(); const n = nextLv(); openLevel(n < 0 ? LEVELS.length - 1 : n); });
  $('endBtn').addEventListener('click', () => { actx(); Sfx.tap(); openEndless(false); });
  $('levelsBtn').addEventListener('click', () => { actx(); Sfx.tap(); show('levels'); });
  $('dailyBtn').addEventListener('click', () => { actx(); Sfx.tap(); openDaily(); });
  if (LB) $('lbBtn').addEventListener('click', () => { actx(); Sfx.tap(); show('records'); }); else $('lbBtn').hidden = true;

  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let recTab = 0, recNo = 0;
  function renderRecords() {
    const tabs = $('recTabs'); tabs.innerHTML = '';
    const names = [TX('Sonsuz', 'Endless')].concat(THEMES.map((t) => (EN ? t.en : t.name).split(' ')[0]));
    names.forEach((nm, ti) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(ti === recTab));
      b.innerHTML = '<span>' + esc(nm) + '</span><small>' + (ti ? ((ti - 1) * GROUP + 1) + '-' + ti * GROUP : TX('puan', 'score')) + '</small>';
      b.addEventListener('click', () => { if (ti === recTab) return; Sfx.tap(); recTab = ti; renderRecords(); });
      tabs.appendChild(b);
    });
    fillRecords();
  }
  async function fillRecords() {
    const list = $('recList'), ti = recTab, no = ++recNo;
    list.scrollTop = 0;
    list.innerHTML = '<p class="recNone">' + TX('Yükleniyor…', 'Loading…') + '</p>';
    const ids = ti ? LEVELS.slice((ti - 1) * GROUP, ti * GROUP).map((L) => L.id) : [], dk = 'bb-gunluk-' + today().replace(/-/g, '');
    const boards = ti ? [dk].concat(ids.map((id) => 'bb-' + id)) : ['bb-sonsuz'];
    let res;
    try { res = await Promise.all(boards.map((b) => LB.tumListe(b))); }
    catch (e) {
      if (no !== recNo) return;
      list.innerHTML = '<p class="recNone">' + TX('Sıralama yüklenemedi.', 'Could not load the leaderboard.') + '<br><button type="button" class="btn recRetry"><span>' + TX('Tekrar dene', 'Try again') + '</span></button></p>';
      list.querySelector('.recRetry').addEventListener('click', () => { Sfx.tap(); fillRecords(); });
      return;
    }
    if (no !== recNo || screen !== 'records') return;
    const uid = LB.benimUid(), th = ti ? THEMES[ti - 1] : ENDTH;
    const box = document.createElement('div'); box.className = 'recBox';
    let n = 0;
    if (!ti) {
      const v = res[0] || [];
      v.slice(0, 30).forEach((x, i) => {
        n++;
        const r = 1 + v.filter((y) => y.s < x.s).length;
        const row = document.createElement('button'); row.type = 'button'; row.className = 'recRow end' + (uid && x.uid === uid ? ' me' : '');
        row.innerHTML = '<b class="recNo" style="--c1:' + th.g[1] + ';--c2:' + th.g[2] + '">' + r + '</b><span class="recWho"><span class="recName">' + (r <= 3 ? '<i>' + ['🥇', '🥈', '🥉'][r - 1] + '</i>' : '') + esc(x.n) + '</span></span><span class="recT">' + x.p + '<small>' + TX('puan', 'pts') + '</small></span>';
        row.addEventListener('click', () => { Sfx.tap(); LB.ac('bb-sonsuz', 'tum'); });
        box.appendChild(row);
      });
    } else {
      const add = (v, board, label, wide) => {
        if (!v || !v.length) return; n++;
        const top = v[0], mine = uid && v.find((x) => x.uid === uid), r = mine ? 1 + v.filter((x) => x.s < mine.s).length : 0;
        const pv = (x) => (x.d === 0 ? x.p + ' ' + TX('puan', 'pts') : x.p + ' ' + TX('parça', 'pieces') + ' · ' + RidsSiralama.sure(x.d));
        const pt = (x) => (x.d === 0 ? x.p + '<small>' + TX('puan', 'pts') + '</small>' : x.p + ' ' + TX('parça', 'pieces') + '<small>' + RidsSiralama.sure(x.d) + '</small>');
        const row = document.createElement('button'); row.type = 'button'; row.className = 'recRow' + (r === 1 ? ' me' : '');
        row.innerHTML = '<b class="recNo' + (wide ? ' wide' : '') + '" style="--c1:' + th.g[1] + ';--c2:' + th.g[2] + '">' + label + '</b><span class="recWho"><span class="recName"><i>🥇</i>' + esc(top.n) + '</span>' + (mine ? '<small>' + TX('Sen', 'You') + ': ' + r + '. · ' + pv(mine) + '</small>' : '') + '</span><span class="recT">' + pt(top) + '</span>';
        row.addEventListener('click', () => { Sfx.tap(); LB.ac(board, 'tum'); });
        box.appendChild(row);
      };
      add(res[0], dk, TX('Günün', 'Daily'), true);
      ids.forEach((id, k) => add(res[k + 1], 'bb-' + id, String(id)));
    }
    list.innerHTML = '';
    if (n) list.appendChild(box);
    else list.innerHTML = '<p class="recNone">' + (ti ? TX('Bu bölümleri henüz kimse sıralamaya girerek bitirmedi.', 'Nobody has finished these levels on the leaderboard yet.') : TX('Sonsuz modda henüz kimse sıralamaya girmedi.', 'Nobody is on the endless leaderboard yet.')) + '</p>';
  }

  let dm = null;
  function startDemo() {
    dview.resize();
    const fb = BB.fromStr('........' + '........' + '........' + '........' + '..1...2.' + '.1112.2.' + '33.4444.' + '.5555.6.');
    dm = { st: fb.st, col: fb.col, tray: [-1, -1, -1], fly: null, wait: 0.9, plan: [], rng: new BB.Rng((Math.random() * 1e9) >>> 0) };
    dview.clearFx();
    demoTray();
  }
  function demoTray() {
    dm.tray = BB.tray(dm.st, dm.rng, 0, 10); dview.trayT = [0, 0, 0];
    dm.plan = BB.plan(dm.st, dm.tray, { t: 'l', n: 99 }, 0, dm.rng);
    dm.wait = 0.7;
    if (!dm.plan.length || dm.plan.length < 3) { const fb = BB.fromStr('.'.repeat(64)); dm.st = fb.st; dm.col = fb.col; dm.tray = BB.tray(dm.st, dm.rng, 0, 10); dm.plan = BB.plan(dm.st, dm.tray, { t: 'l', n: 99 }, 0, dm.rng); }
  }
  function demoFrame(t, dt) {
    if (!dm) return;
    dview.step(dt);
    if (dm.fly) {
      dm.fly.t += dt;
      if (dm.fly.t >= dm.fly.dur) {
        const f = dm.fly, Pc = P[f.id], res = BB.place(dm.st, Pc, f.r, f.c);
        for (const q of Pc.cells) { const kk = (f.r + q[0]) * 8 + f.c + q[1]; dm.col[kk] = Pc.col; dview.pop[kk] = 0.18; }
        dm.tray[f.k] = -1; dm.fly = null;
        if (res.hit) {
          for (let k = 0; k < 64; k++) {
            const r = k >> 3, b = 1 << (k & 7);
            if (!(res.hit[r] & b)) continue;
            dview.fx.push({ k, img: blockSpr(Math.max(0, dm.col[k]), dview.cs * dview.d), t: -((Math.abs(r - f.r) + Math.abs((k & 7) - f.c)) * 0.025), dur: 0.38 });
            const [x, y] = dview.cellXY(k); dview.burst(x + dview.cs / 2, y + dview.cs / 2, COLORS[Math.max(0, dm.col[k])][0], 3, 4);
            dm.col[k] = -1;
          }
          dview.shake = 0.5;
          if (res.lines >= 2) dview.praiseSet(praiseWord(res.lines), '#8ce99a');
        }
        dm.st = res.st;
        dm.wait = 0.45;
        if (dm.tray.every((x) => x < 0)) demoTray();
      }
    } else if (dm.plan.length) {
      dm.wait -= dt;
      if (dm.wait <= 0) {
        const [k, r, c] = dm.plan.shift(), id = dm.tray[k], Pc = P[id], cs = dview.cs;
        if (id < 0 || !BB.fits(dm.st, Pc, r, c)) { demoTray(); return; }
        const ts = Math.min(dview.ts, (dview.slotW * 0.86) / Math.max(Pc.w, Pc.h, 3));
        dm.fly = { k, id, r, c, t: 0, dur: 0.5, x0: dview.slotX[k], y0: dview.ty, x1: dview.bx + (c + Pc.w / 2) * cs, y1: dview.by + (r + Pc.h / 2) * cs, s0: ts, s1: cs, arc: cs * 1.2 };
      }
    } else { dm.wait -= dt; if (dm.wait <= -1) startDemo(); }
    dview.draw({ st: dm.st, col: dm.col, tray: dm.tray, fly: dm.fly }, t);
  }

  function fit() {
    if (screen === 'game') { view.resize(); $('tip').style.top = Math.max(2, view.by - view.pad - 36) + 'px'; }
    if (screen === 'home') dview.resize();
  }
  addEventListener('resize', fit);

  let lastT = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now; const t = now / 1000;
    drawBg(t, dt);
    if (screen === 'home') { demoFrame(t, dt); return; }
    if (screen !== 'game' || !G) return;
    if (G.mode !== 'end' && G.used && !G.won && !G.over && !ovOpen()) G.tm += dt;
    view.step(dt);
    if (drag) drag.lift = Math.min(1, drag.lift + dt * 7);
    if (ret) { ret.t += dt; if (ret.t >= ret.dur) ret = null; }
    if (G.won && G.winAt && now >= G.winAt) winSeq();
    if (tipT > 0) { tipT -= dt; if (tipT <= 0) showTip(''); }
    view.draw({ st: G.st, col: G.col, tray: G.tray, drag, ret, fit: G.fit, pv: drag && drag.lift > 0.3 ? { P: drag.P, r: drag.r, c: drag.c, ok: drag.ok, res: drag.res } : null }, t);
  }
  requestAnimationFrame(frame);

  window.__bb = {
    open: (i) => openLevel(i), daily: () => openDaily(), endless: (f) => openEndless(f), place: (k, r, c) => place(k, r, c),
    get G() { return G; }, get V() { return view; }, plan: () => BB.plan(G.st, G.tray.filter((x) => x >= 0), G.def.goal || { t: 'l', n: 99 }, 0, new BB.Rng(1)),
  };
  show('home');
})();
