'use strict';
(function () {
  const $ = (id) => document.getElementById(id);
  const LEVELS = window.VU_LEVELS.map((o, i) => ({ id: i + 1, o }));
  const EN = !!(window.RidsDil && RidsDil.en), TX = (tr, en) => (EN ? en : tr);
  const BW = VU.BW, BH = VU.BH, RS = VU.RS, BOX = VU.BOX;
  const SC = [
    ['#ef3b4f', '#ff9aa6', '#9e1426'], ['#2f7cf6', '#9cc4ff', '#1446a8'], ['#ffcf2e', '#fff1a6', '#c99300'], ['#27b553', '#9ff0b5', '#0f7a33'],
    ['#9b4dff', '#d6b5ff', '#5d1fb8'], ['#ff8a1f', '#ffc78f', '#b85400'], ['#ff5fb0', '#ffc0e0', '#b81c6e'], ['#19c9d9', '#a6f3fa', '#0a8591'],
    ['#9fdc2a', '#e0fca0', '#5f8f0a'], ['#a5643a', '#e0a77e', '#5e3214'], ['#dfe4ec', '#ffffff', '#8a95a8'], ['#33459e', '#97a6f0', '#18215c'],
  ];
  const TINT = [['#ffc061', '#fff0c8', '#c27a1c'], ['#6fd0ff', '#dff6ff', '#2a8fc4'], ['#ff94c8', '#ffe2f0', '#c24f87'], ['#a8ec6a', '#ecffd6', '#5f9e2a'], ['#b89cff', '#efe6ff', '#6f4fc4'], ['#ffdc5c', '#fff7cf', '#c29a12']];
  const THEMES = [
    { name: 'Atölye', g: ['#2a1a12', '#5a3420', '#a0603a'], bok: ['#ffcf8a', '#ffe7b8', '#ff9f6a'], panel: ['#c9a27a', '#e3c49e', '#8a6440'], frame: '#5b3a22', dot: 'rgba(60,35,15,.35)' },
    { name: 'Çelik Hangar', g: ['#0d1b2e', '#1f3a5c', '#4d7aa6'], bok: ['#a9d6ff', '#e0f0ff', '#7fc4ff'], panel: ['#8fa3b8', '#c4d2e0', '#5d7186'], frame: '#2b3a4c', dot: 'rgba(20,35,55,.4)' },
    { name: 'Neon Gece', g: ['#120a2a', '#2c1460', '#6a2c9e'], bok: ['#ff8af0', '#9ef0ff', '#c7a0ff'], panel: ['#3a2f6a', '#55488f', '#241a4a'], frame: '#150d33', dot: 'rgba(0,0,0,.45)' },
    { name: 'Bahçe Kulübesi', g: ['#0f2416', '#24502e', '#5c9a48'], bok: ['#d6ff9e', '#fff0a0', '#9ef0c4'], panel: ['#b8c48a', '#dbe6ad', '#7d8a52'], frame: '#3d4a22', dot: 'rgba(40,50,15,.35)' },
  ];
  const GROUP = 25;
  const themeOf = (i) => THEMES[Math.min(THEMES.length - 1, Math.floor(i / GROUP))];
  const SLOT_COST = 60, HINT_COST = 25, UNDO_FREE = 3;

  const SAVE_KEY = 'vidaustasi_v1';
  let save = { lv: {}, pg: [], kb: 0, hk: {}, coins: 80, sfx: true, vib: true, cb: false, help: false, hints: 3, daily: { d: '', done: false, streak: 0, last: '' } };
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && typeof s === 'object') { save = Object.assign(save, s); save.daily = Object.assign({ d: '', done: false, streak: 0, last: '' }, s.daily || {}); } } catch (e) {}
  if (!Array.isArray(save.pg)) save.pg = [];
  if (!save.hk || typeof save.hk !== 'object') save.hk = {};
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(dur, vol, freq, delay, q) {
    const a = actx(); if (!a || !noiseBuf) return;
    const t = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = q || 1.2; f.frequency.setValueAtTime(freq || 1200, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }
  const Sfx = {
    tap: () => tone(660, 520, 0.06, 0.07, 'triangle'),
    unscrew: () => { for (let i = 0; i < 5; i++) noise(0.025, 0.09, 3200 + i * 300, i * 0.032, 6); tone(500, 900, 0.16, 0.035, 'triangle', 0.02); },
    clink: (k) => { const f = 1500 + (k || 0) * 180; tone(f, f * 0.98, 0.16, 0.06, 'sine'); tone(f * 1.52, f * 1.5, 0.1, 0.03, 'sine', 0.004); noise(0.03, 0.05, 5000, 0, 3); },
    tray: () => { tone(420, 300, 0.09, 0.07, 'triangle'); noise(0.04, 0.05, 1800, 0, 2); },
    box: () => { tone(220, 120, 0.12, 0.1, 'triangle'); noise(0.08, 0.08, 700, 0, 1.4); [988, 1318, 1760].forEach((f, i) => tone(f, f, 0.2, 0.045, 'sine', 0.09 + i * 0.06)); },
    fall: () => { noise(0.22, 0.08, 500, 0.05, 0.9); tone(180, 70, 0.25, 0.08, 'sine', 0.05); },
    swing: () => tone(300, 260, 0.2, 0.025, 'sine'),
    bad: () => { tone(170, 140, 0.13, 0.08, 'square'); },
    warn: () => { tone(880, 880, 0.08, 0.05, 'square'); tone(660, 660, 0.1, 0.05, 'square', 0.1); },
    win: () => { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, f, 0.3, 0.08, 'triangle', 0.05 + i * 0.09)); },
    lose: () => { [392, 330, 262].forEach((f, i) => tone(f, f * 0.97, 0.25, 0.07, 'triangle', i * 0.14)); },
    hint: () => { [784, 988, 1175].forEach((f, i) => tone(f, f, 0.15, 0.05, 'sine', i * 0.07)); },
    buy: () => { [660, 880, 1320].forEach((f, i) => tone(f, f, 0.12, 0.07, 'triangle', i * 0.06)); },
  };

  const KEDI = new Set(Array.from({ length: 100 }, (_, i) => i + 1)), KV = { 25: 2, 60: 2 };
  const PAGE = 10, PAGE_BONUS = 150, WP = 10, TOTAL = 107;
  const DAYS = EN ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] : ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'], DSH = EN ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Pzt', 'Salı', 'Çrş', 'Prş', 'Cuma', 'Cmt', 'Pzr'];
  const BREED = ['British Shorthair', 'Persian', 'Maine Coon', 'Ragdoll', 'Scottish Fold', 'Siberian', 'Ankara Kedisi'];
  const isW = (n) => n > 100 && n <= 107;
  const catSrc = (n, thumb) => isW(n) ? 'kedi/g/' + (thumb ? 'k/' : '') + (n - 100) + '.webp' : KEDI.has(n) ? 'kedi/' + (thumb ? 'k/' : '') + n + '.webp' + (KV[n] ? '?v=' + KV[n] : '') : '';
  const recOf = (n) => isW(n) ? (save.hk[n - 100] ? { s: save.hk[n - 100] } : null) : save.lv[n];
  const owned = (n) => !!(recOf(n) && recOf(n).s);
  const pageOf = (n) => isW(n) ? WP : Math.floor((n - 1) / PAGE);
  const pageIds = (p) => Array.from({ length: p === WP ? 7 : PAGE }, (_, i) => p === WP ? 101 + i : p * PAGE + 1 + i);
  const pageDone = (p) => pageIds(p).every(owned);
  const catName = (n) => isW(n) ? BREED[n - 101] : n === 99 ? 'Ankara Kedisi' : n === 100 ? 'Van Kedisi' : 'Kedi ' + n;
  const BREED_EN = ['British Shorthair', 'Persian', 'Maine Coon', 'Ragdoll', 'Scottish Fold', 'Siberian', 'Turkish Angora'];
  const catLbl = (n) => !EN ? catName(n) : isW(n) ? BREED_EN[n - 101] : n === 99 ? 'Turkish Angora' : n === 100 ? 'Turkish Van' : 'Cat ' + n;
  const catCount = () => { let c = 0; for (let n = 1; n <= TOTAL; n++) if (owned(n)) c++; return c; };
  function claimPages() {
    const got = [];
    for (let p = 0; p <= WP; p++) if (pageDone(p) && !save.pg.includes(p)) { save.pg.push(p); save.coins += PAGE_BONUS; got.push(p); }
    if (got.length) store();
    return got;
  }
  function catBgUI() {
    const lvCat = screen === 'game' && G ? catSrc(G.def.kind === 'lv' ? G.def.id : G.def.cat) : '';
    const n = save.kb, src = screen === 'home' && n && owned(n) && save.pg.includes(pageOf(n)) ? catSrc(n) : '';
    const el = $('catBg'), on = !!src;
    if (screen === 'game') board.setCat(lvCat);
    if (src) el.style.backgroundImage = `url(${src})`;
    el.hidden = !on; document.body.classList.toggle('hasCat', on);
  }

  let screen = 'home';
  function show(id) {
    for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id);
    screen = id;
    if (id === 'home') { startDemo(); updateHome(); }
    if (id === 'levels') drawLevels();
    if (id === 'cats') drawCats();
    if (id === 'records') renderRecords();
    catBgUI();
    coinsUI();
    requestAnimationFrame(fit);
  }
  let toastT = 0;
  function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 2200); }
  function coinsUI() { for (const e of document.querySelectorAll('.coinN')) e.textContent = save.coins; }
  const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const backOut = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hexCache = {};
  function hexA(hex, a) {
    let c = hexCache[hex]; if (!c) { const n = parseInt(hex.slice(1), 16); c = hexCache[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    return `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
  }

  function shapePath(c, idx, s) {
    c.beginPath();
    const st = (n, ro, ri, rot) => { for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, rr = i % 2 ? ri : ro; i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); };
    const pg = (n, ro, rot) => { for (let i = 0; i < n; i++) { const a = rot + (i * 2 * Math.PI) / n; i ? c.lineTo(Math.cos(a) * ro, Math.sin(a) * ro) : c.moveTo(Math.cos(a) * ro, Math.sin(a) * ro); } c.closePath(); };
    switch (idx) {
      case 0: c.arc(0, 0, s, 0, 7); break;
      case 1: c.rect(-s * 0.85, -s * 0.85, s * 1.7, s * 1.7); break;
      case 2: pg(3, s * 1.15, -Math.PI / 2); break;
      case 3: pg(4, s * 1.15, 0); break;
      case 4: st(5, s * 1.2, s * 0.5, -Math.PI / 2); break;
      case 5: c.rect(-s, -s * 0.33, s * 2, s * 0.66); c.rect(-s * 0.33, -s, s * 0.66, s * 2); break;
      case 6: pg(6, s * 1.05, 0); break;
      case 7: c.arc(0, 0, s, -Math.PI / 2, Math.PI / 2); c.closePath(); break;
      case 8: c.moveTo(0, -s * 1.15); c.quadraticCurveTo(s * 1.1, s * 0.2, 0, s); c.quadraticCurveTo(-s * 1.1, s * 0.2, 0, -s * 1.15); break;
      case 9: st(4, s * 1.2, s * 0.42, 0); break;
      case 10: c.rect(-s, -s * 0.9, s * 2, s * 0.5); c.rect(-s, s * 0.4, s * 2, s * 0.5); break;
      default: c.arc(0, 0, s, 0, 7); c.moveTo(s * 0.45, 0); c.arc(0, 0, s * 0.45, 0, 7, true); break;
    }
  }

  function outline(core, rr) {
    const out = [];
    if (core.length === 1) { for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; out.push([core[0][0] + Math.cos(a) * rr, core[0][1] + Math.sin(a) * rr]); } return out; }
    let C = core.slice();
    if (C.length > 2) {
      let cx = 0, cy = 0; for (const p of C) { cx += p[0]; cy += p[1]; } cx /= C.length; cy /= C.length;
      const dx = C[1][0] - C[0][0], dy = C[1][1] - C[0][1], mx = (C[0][0] + C[1][0]) / 2 - cx, my = (C[0][1] + C[1][1]) / 2 - cy;
      if (dy * mx - dx * my < 0) C = C.reverse();
    }
    const L = C.length;
    for (let i = 0; i < L; i++) {
      const pv = C[(i - 1 + L) % L], cu = C[i], nx = C[(i + 1) % L];
      const a0 = Math.atan2(-(cu[0] - pv[0]), cu[1] - pv[1]), a1 = Math.atan2(-(nx[0] - cu[0]), nx[1] - cu[1]);
      let d = a1 - a0; while (d < 0) d += Math.PI * 2; while (d >= Math.PI * 2 - 1e-9) d -= Math.PI * 2;
      if (L === 2) d = Math.PI;
      const n = Math.max(2, Math.ceil(d / 0.18));
      for (let k = 0; k <= n; k++) { const a = a0 + (d * k) / n; out.push([cu[0] + Math.cos(a) * rr, cu[1] + Math.sin(a) * rr]); }
    }
    return out;
  }
  function polyPath(c, P, s) { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s))); c.closePath(); }

  function plateSprite(pl, u, dpr) {
    const P = outline(pl.core, pl.rr);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    const m = 0.5, W = (x1 - x0 + m * 2) * u, H = (y1 - y0 + m * 2) * u;
    const mk = () => { const cv = document.createElement('canvas'); cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr); const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, (-x0 + m) * u * dpr, (-y0 + m) * u * dpr); return [cv, c]; };
    const [cv, c] = mk(), tn = TINT[pl.tint % TINT.length];
    c.save(); c.translate(0, u * 0.13); polyPath(c, P, u); c.fillStyle = hexA(tn[2], 0.85); c.fill(); c.restore();
    polyPath(c, P, u);
    const g = c.createLinearGradient(x0 * u, y0 * u, x1 * u, y1 * u);
    g.addColorStop(0, hexA(tn[1], 0.88)); g.addColorStop(0.45, hexA(tn[0], 0.74)); g.addColorStop(1, hexA(tn[0], 0.9));
    c.fillStyle = g; c.fill();
    c.save(); polyPath(c, P, u); c.clip();
    c.globalAlpha = 0.22; c.fillStyle = '#fff';
    c.beginPath(); c.moveTo(x0 * u - u, y0 * u + (y1 - y0) * u * 0.15); c.lineTo(x1 * u + u, y0 * u - u * 0.6); c.lineTo(x1 * u + u, y0 * u + u * 0.1); c.lineTo(x0 * u - u, y0 * u + (y1 - y0) * u * 0.15 + u * 0.7); c.closePath(); c.fill();
    c.globalAlpha = 1;
    polyPath(c, P, u); c.lineWidth = u * 0.16; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
    c.restore();
    polyPath(c, P, u); c.lineWidth = Math.max(1.2, u * 0.05); c.strokeStyle = 'rgba(40,25,10,.45)'; c.stroke();
    for (const h of pl.holes) {
      const hx = h.x * u, hy = h.y * u, r = RS * u * 1.12;
      const hg = c.createRadialGradient(hx, hy - r * 0.2, r * 0.1, hx, hy, r);
      hg.addColorStop(0, 'rgba(10,8,20,.75)'); hg.addColorStop(0.8, 'rgba(10,8,20,.55)'); hg.addColorStop(1, 'rgba(10,8,20,.2)');
      c.fillStyle = hg; c.beginPath(); c.arc(hx, hy, r, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = Math.max(1, u * 0.04); c.beginPath(); c.arc(hx, hy, r, 0.2, Math.PI - 0.2); c.stroke();
    }
    const [sv, s] = mk();
    s.save(); s.translate(-W * 3, 0); s.shadowColor = 'rgba(0,0,0,1)'; s.shadowBlur = u * 0.35 * dpr; s.shadowOffsetX = W * 3 * dpr; polyPath(s, P, u); s.fillStyle = '#000'; s.fill(); s.restore();
    return { cv, sv, ox: (x0 - m) * u, oy: (y0 - m) * u, W, H, P };
  }

  function headSprite(col, r, dpr) {
    const S = Math.ceil(r * 2.6), cv = document.createElement('canvas'); cv.width = Math.ceil(S * dpr); cv.height = Math.ceil(S * dpr);
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, (S / 2) * dpr, (S / 2) * dpr);
    const C = SC[col];
    c.fillStyle = C[2]; c.beginPath(); c.arc(0, r * 0.06, r, 0, 7); c.fill();
    const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05);
    g.addColorStop(0, C[1]); g.addColorStop(0.45, C[0]); g.addColorStop(1, C[2]);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 0.94, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = r * 0.1; c.beginPath(); c.arc(0, 0, r * 0.8, Math.PI * 1.05, Math.PI * 1.65); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = Math.max(1, r * 0.08); c.beginPath(); c.arc(0, 0, r * 0.94, 0, 7); c.stroke();
    return { cv, S };
  }

  function Board(cv, opts) {
    const B = { cv, c: cv.getContext('2d'), demo: !!opts.demo, w: 0, h: 0, dpr: 1, parts: [], theme: THEMES[0], S: null, ready: false };
    B.load = function (def) {
      B.def = def; B.S = VU.create(def);
      B.sv = B.S.screws.map((s, i) => ({ st: 'plate', rot: ((i * 137) % 360) * Math.PI / 180, shake: 0, hint: 0 }));
      B.pv = B.S.plates.map((p) => ({ a: p.ang, w: 0, pivot: null, hole: null, x: p.x, y: p.y, fall: null, flash: 0, jit: 0 }));
      B.cols = B.S.boxes.map((b) => ({ cur: b ? { bid: b.id, c: b.c, arr: 0, done: false, st: 'in', t: 0 } : null, next: [] }));
      B.flights = []; B.waiting = []; B.parts = []; B.hintSid = -1; B.warn = 0; B.loseT = 0; B.trayAdd = 0;
      B.resize(true);
    };
    B.resize = function (force) {
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      if (!force && w === B.w && h === B.h && d === B.dpr) return;
      B.w = w; B.h = h; B.dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      layout(); B.ready = true;
    };
    function region() {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const pl of B.S.plates) for (const q of outline(pl.core, pl.rr)) { const p = VU.toW({ x: pl.x, y: pl.y, a: pl.ang }, q); x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
      const m = 0.75; x0 -= m; y0 -= m; x1 += m; y1 += m;
      const grow = (a, b, min) => { const d = min - (b - a); return d > 0 ? [a - d / 2, b + d / 2] : [a, b]; };
      [x0, x1] = grow(x0, x1, 6.5); [y0, y1] = grow(y0, y1, 7);
      return { x0, y0, w: x1 - x0, h: y1 - y0 };
    }
    function layout() {
      const w = B.w, h = B.h, L = {}, R = region();
      L.R = R;
      if (B.demo) {
        L.boxH = 0; L.trayH = 0;
        L.u = Math.min((w - 6) / R.w, (h - 6) / R.h);
        L.ox = w / 2 - (R.x0 + R.w / 2) * L.u; L.oy = h / 2 - (R.y0 + R.h / 2) * L.u;
      } else {
        L.boxH = clamp(h * 0.15, 58, 96); L.trayH = clamp(h * 0.12, 50, 76);
        const avH = h - L.boxH - L.trayH - 22;
        L.u = Math.min((w - 16) / R.w, avH / R.h, 64);
        L.ox = w / 2 - (R.x0 + R.w / 2) * L.u; L.oy = L.boxH + 11 + avH / 2 - (R.y0 + R.h / 2) * L.u;
        L.bw = Math.min(158, (w - 70) / 2.15, L.boxH * 2.1); L.bh = Math.min(L.boxH * 0.78, L.bw * 0.46);
        L.by = L.boxH * 0.52; L.bgap = Math.min(18, w * 0.03);
        L.bx = [w / 2 - L.bgap / 2 - L.bw / 2, w / 2 + L.bgap / 2 + L.bw / 2];
        L.ty = h - L.trayH * 0.5;
      }
      B.L = L;
      const u = L.u, dpr = B.dpr;
      B.spr = B.S.plates.map((p) => plateSprite(p, u, dpr));
      B.rh = RS * u * 1.08;
      B.heads = SC.map((_, i) => headSprite(i, B.rh, dpr));
      B.panel = panelSprite();
    }
    function panelSprite() {
      const L = B.L, u = L.u, th = B.theme, R = L.R, W = R.w * u, H = R.h * u, d = B.dpr;
      const pc = document.createElement('canvas'); pc.width = Math.ceil((W + 40) * d); pc.height = Math.ceil((H + 40) * d);
      const c = pc.getContext('2d'); c.setTransform(d, 0, 0, d, 20 * d, 20 * d);
      c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 8;
      c.fillStyle = th.frame; c.beginPath(); c.roundRect(-6, -6, W + 12, H + 12, u * 0.9); c.fill(); c.restore();
      const g = c.createLinearGradient(0, 0, W * 0.4, H);
      g.addColorStop(0, th.panel[1]); g.addColorStop(0.5, th.panel[0]); g.addColorStop(1, th.panel[2]);
      c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, W, H, u * 0.7); c.fill();
      c.save(); c.beginPath(); c.roundRect(0, 0, W, H, u * 0.7); c.clip();
      c.globalAlpha = 0.06; c.strokeStyle = '#fff'; c.lineWidth = 1;
      for (let y = 0; y < H; y += 3) { c.beginPath(); c.moveTo(0, y + Math.sin(y * 0.3) * 0.6); c.lineTo(W, y); c.stroke(); }
      c.globalAlpha = 1;
      for (let gx = Math.ceil(R.x0 + 0.3); gx <= R.x0 + R.w - 0.3; gx++) for (let gy = Math.ceil(R.y0 + 0.3); gy <= R.y0 + R.h - 0.3; gy++) {
        const x = (gx - R.x0) * u, y = (gy - R.y0) * u;
        c.fillStyle = th.dot; c.beginPath(); c.arc(x, y, u * 0.09, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(x, y + u * 0.05, u * 0.09, 0.2, Math.PI - 0.2); c.fill();
      }
      const lg = c.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, 'rgba(255,255,255,.18)'); lg.addColorStop(0.3, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.18)');
      c.fillStyle = lg; c.fillRect(0, 0, W, H);
      c.restore();
      c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.roundRect(1, 1, W - 2, H - 2, u * 0.7); c.stroke();
      for (const [x, y] of [[u * 0.45, u * 0.45], [W - u * 0.45, u * 0.45], [u * 0.45, H - u * 0.45], [W - u * 0.45, H - u * 0.45]]) {
        const bg = c.createRadialGradient(x - 2, y - 2, 1, x, y, u * 0.24); bg.addColorStop(0, '#f4f6fa'); bg.addColorStop(1, '#7d8794');
        c.fillStyle = bg; c.beginPath(); c.arc(x, y, u * 0.22, 0, 7); c.fill();
        c.strokeStyle = 'rgba(40,40,50,.6)'; c.lineWidth = u * 0.05; c.beginPath(); c.moveTo(x - u * 0.13, y - u * 0.05); c.lineTo(x + u * 0.13, y + u * 0.05); c.stroke();
      }
      return { pc, x: R.x0 * u - 20, y: R.y0 * u - 20, W: W + 40, H: H + 40 };
    }
    B.setTheme = function (th) { B.theme = th; if (B.ready) B.panel = panelSprite(); };

    const toPx = (p) => [B.L.ox + p[0] * B.L.u, B.L.oy + p[1] * B.L.u];
    function platePose(i) {
      const v = B.pv[i], pl = B.S.plates[i];
      if (v.fall) return { x: v.fall.x, y: v.fall.y, a: v.fall.a };
      if (v.pivot) { const r = VU.rot([v.hole.x, v.hole.y], v.a); return { x: v.pivot[0] - r[0], y: v.pivot[1] - r[1], a: v.a }; }
      return { x: v.x, y: v.y, a: v.a };
    }
    function screwPx(sid) { const sc = B.S.screws[sid], ps = platePose(sc.p); return toPx(VU.toW(ps, [sc.x, sc.y])); }
    function boxSlot(ci, k) {
      const L = B.L, col = B.cols[ci], cur = col.cur; let dy = 0, sc = 1;
      if (cur) { if (cur.st === 'in') dy = -(1 - backOut(clamp(cur.t / 0.38, 0, 1))) * (L.boxH + 30); if (cur.st === 'out') { const q = ease(clamp((cur.t - 0.3) / 0.35, 0, 1)); dy = -q * (L.boxH + 40); sc = 1 + q * 0.1; } }
      const x = L.bx[ci] + (k - 1) * L.bw * 0.28, y = L.by + dy + L.bh * 0.04;
      return [x, y, sc];
    }
    function trayN() { return B.S.tray.length; }
    function traySlot(k) {
      const L = B.L, N = trayN(), sp = Math.min(L.trayH * 1.05, (B.w - 24) / N);
      return [B.w / 2 + (k - (N - 1) / 2) * sp, L.ty];
    }
    const boxHoleR = () => Math.min(B.L.bh * 0.3, B.L.bw * 0.12);
    const trayHoleR = () => { const N = trayN(), sp = Math.min(B.L.trayH * 1.05, (B.w - 24) / N); return Math.min(sp * 0.34, B.L.trayH * 0.3); };

    B.busy = function () { return B.flights.length > 0 || B.waiting.length > 0 || B.cols.some((c) => c.cur && c.cur.st !== 'idle') || B.cols.some((c) => c.next.length); };
    B.settled = function () { return !B.busy() && B.pv.every((v) => !v.fall); };
    B.hit = function (x, y) {
      const L = B.L, bx = (x - L.ox) / L.u, by = (y - L.oy) / L.u;
      let best = -1, bd = 1e9, blk = -1, bkd = 1e9;
      for (const sc of B.S.screws) {
        if (!sc.on || B.sv[sc.id].st !== 'plate') continue;
        const p = VU.toW(platePose(sc.p), [sc.x, sc.y]), d = Math.hypot(p[0] - bx, p[1] - by);
        if (d > 0.8) continue;
        if (!VU.blocked(B.S, sc.id)) { if (d < bd) { bd = d; best = sc.id; } } else if (d < bkd) { bkd = d; blk = sc.id; }
      }
      if (best >= 0 && (blk < 0 || bd < bkd + 0.25)) return { sid: best };
      if (blk >= 0) return { blocked: blk };
      return null;
    };
    B.blockers = function (sid) {
      const sc = B.S.screws[sid], P = VU.screwW(B.S, sid), lay = B.S.plates[sc.p].layer, out = [];
      for (const q of B.S.plates) { if (!q.on || q.layer <= lay) continue; const ps = B.S.pose[q.id], l = VU.rot([P[0] - ps.x, P[1] - ps.y], -ps.a); if (VU.coreDist(l, q.core) < q.rr + RS * 1.1) out.push(q.id); }
      return out;
    };
    B.pick = function (sid) {
      const from = screwPx(sid);
      if (!VU.pick(B.S, sid)) return false;
      const ev = B.S.ev.splice(0);
      const f = { sid, x: from[0], y: from[1], t: 0, st: 'lift', dest: null, c: B.S.screws[sid].c };
      B.sv[sid].st = 'fly'; B.flights.push(f); B.hintSid = -1;
      for (const e of ev) handle(e, f);
      return ev;
    };
    function handle(e, f) {
      if (e.k === 'fall') { const v = B.pv[e.p], ps = platePose(e.p); v.fall = { x: ps.x, y: ps.y, a: ps.a, vx: (Math.random() - 0.5) * 3, vy: -3.5, va: (Math.random() - 0.5) * 4, t: 0 }; v.pivot = null; B.fallSfx = 0.12; }
      else if (e.k === 'swing') {
        const v = B.pv[e.p], ps = platePose(e.p), np = B.S.pose[e.p];
        v.pivot = np.pivot; v.hole = np.hole;
        let a = ps.a; while (a - np.a > Math.PI) a -= Math.PI * 2; while (np.a - a > Math.PI) a += Math.PI * 2; v.a = a; v.target = np.a; v.w = 0;
        Sfx.swing();
      }
      else if (e.k === 'toBox') { f.dest = { box: e.box, bid: e.bid, slot: e.slot }; }
      else if (e.k === 'toTray') { f.dest = { tray: e.slot }; }
      else if (e.k === 'boxDone') { const col = B.cols[e.box]; if (col.cur && col.cur.bid === e.bid) col.cur.done = true; else { const n = col.next.find((x) => x.bid === e.bid); if (n) n.done = true; } }
      else if (e.k === 'boxNew') { B.cols[e.box].next.push({ bid: e.bid, c: e.c, arr: 0, done: false, st: 'in', t: 0 }); }
      else if (e.k === 'trayToBox') { B.waiting.push({ sid: e.sid, from: e.from, box: e.box, bid: e.bid, slot: e.slot }); }
      else if (e.k === 'win') { B.won = true; }
      else if (e.k === 'lose') { B.lost = true; }
    }
    B.addSlot = function () { VU.addSlot(B.S); B.trayAdd = 1; B.lost = false; };
    B.restore = function (snapJ) {
      VU.restore(B.S, snapJ);
      B.flights = []; B.waiting = []; B.won = false; B.lost = false; B.hintSid = -1;
      B.S.plates.forEach((p, i) => { const v = B.pv[i], ps = B.S.pose[i]; v.fall = null; v.w = 0; v.flash = 0; if (ps.pivot) { v.pivot = ps.pivot; v.hole = ps.hole; v.a = ps.a; v.target = ps.a; } else { v.pivot = null; v.x = ps.x; v.y = ps.y; v.a = ps.a; } v.gone = !p.on; });
      const inBox = new Map(); B.S.boxes.forEach((b, i) => { if (b) b.n.forEach((sid, k) => inBox.set(sid, { box: i, bid: b.id, slot: k })); });
      B.S.screws.forEach((s) => { const v = B.sv[s.id]; v.shake = 0; v.hint = 0; if (s.on) v.st = 'plate'; else if (B.S.tray.includes(s.id)) { v.st = 'tray'; v.slot = B.S.tray.indexOf(s.id); } else if (inBox.has(s.id)) { const q = inBox.get(s.id); v.st = 'box'; v.bid = q.bid; v.slot = q.slot; } else v.st = 'gone'; });
      B.cols = B.S.boxes.map((b) => ({ cur: b ? { bid: b.id, c: b.c, arr: b.n.length, done: false, st: 'idle', t: 1 } : null, next: [] }));
    };

    B.step = function (dt, t) {
      const L = B.L;
      if (B.fallSfx > 0) { B.fallSfx -= dt; if (B.fallSfx <= 0) Sfx.fall(); }
      for (const v of B.pv) {
        if (v.pivot && v.target != null) { const acc = -55 * (v.a - v.target) - 3.2 * v.w; v.w += acc * dt; v.a += v.w * dt; if (Math.abs(v.a - v.target) < 0.002 && Math.abs(v.w) < 0.01) { v.a = v.target; v.w = 0; } }
        if (v.fall) { const f = v.fall; f.t += dt; f.vy += 26 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt; if (f.t > 1.6) { v.fall = null; v.gone = true; } }
        if (v.flash > 0) v.flash = Math.max(0, v.flash - dt);
        if (v.jit > 0) v.jit = Math.max(0, v.jit - dt);
      }
      for (const v of B.sv) { if (v.shake > 0) v.shake = Math.max(0, v.shake - dt); }
      for (const col of B.cols) {
        const cur = col.cur;
        if (!cur) { if (col.next.length) { col.cur = col.next.shift(); col.cur.st = 'in'; col.cur.t = 0; } continue; }
        cur.t += dt;
        if (cur.st === 'in' && cur.t >= 0.38) { cur.st = 'idle'; cur.t = 0; }
        if (cur.st === 'idle' && cur.done && cur.arr >= BOX) { cur.st = 'out'; cur.t = 0; Sfx.box(); vib([10, 30, 15]); }
        if (cur.st === 'out') {
          if (cur.t > 0.28 && !cur.pop) { cur.pop = true; const ci = B.cols.indexOf(col), p = boxSlot(ci, 1); burst(B, p[0], p[1], [SC[cur.c][0], SC[cur.c][1], '#fff', '#ffd43b'], 22, 4); }
          if (cur.t >= 0.65) { for (const v of B.sv) if (v.st === 'box' && v.bid === cur.bid) v.st = 'gone'; col.cur = col.next.length ? col.next.shift() : null; if (col.cur) { col.cur.st = 'in'; col.cur.t = 0; } }
        }
      }
      for (let i = B.waiting.length - 1; i >= 0; i--) {
        const w = B.waiting[i], col = B.cols[w.box];
        if (col.cur && col.cur.bid === w.bid && col.cur.st === 'idle' && B.sv[w.sid].st === 'tray') {
          const p = traySlot(w.from); B.sv[w.sid].st = 'fly';
          B.flights.push({ sid: w.sid, x: p[0], y: p[1], t: 0.12, st: 'lift', dest: { box: w.box, bid: w.bid, slot: w.slot }, c: B.S.screws[w.sid].c, fromTray: true, s0: trayHoleR() / B.rh });
          B.waiting.splice(i, 1);
        }
      }
      for (let i = B.flights.length - 1; i >= 0; i--) {
        const f = B.flights[i]; f.t += dt;
        if (f.st === 'lift' && f.t >= 0.2) {
          if (f.dest && f.dest.box != null) { const col = B.cols[f.dest.box]; if (!(col.cur && col.cur.bid === f.dest.bid && col.cur.st === 'idle')) { f.t = 0.2; continue; } }
          f.st = 'fly'; f.t = 0; f.tx = null;
        }
        if (f.st === 'fly') {
          const D = f.dest.box != null ? boxSlot(f.dest.box, f.dest.slot) : traySlot(f.dest.tray);
          f.tx = D[0]; f.ty = D[1];
          const dur = 0.36;
          if (f.t >= dur) {
            f.st = 'in'; f.t = 0;
            const v = B.sv[f.sid];
            if (f.dest.box != null) { v.st = 'box'; v.bid = f.dest.bid; v.slot = f.dest.slot; const col = B.cols[f.dest.box]; if (col.cur && col.cur.bid === f.dest.bid) col.cur.arr++; Sfx.clink(f.dest.slot); burst(B, D[0], D[1], [SC[f.c][1], '#fff'], 8, 2.5); }
            else { v.st = 'tray'; v.slot = f.dest.tray; Sfx.tray(); if (VU.trayCount(B.S) >= B.S.tray.length - 1) { B.warn = 1; Sfx.warn(); vib(30); } }
            v.land = 0.25; B.flights.splice(i, 1);
          }
        }
      }
      for (const v of B.sv) if (v.land > 0) v.land = Math.max(0, v.land - dt);
      if (B.warn > 0) B.warn = Math.max(0, B.warn - dt * 0.8);
      if (B.trayAdd > 0) B.trayAdd = Math.max(0, B.trayAdd - dt * 2);
      for (let i = B.parts.length - 1; i >= 0; i--) { const p = B.parts[i]; p.life -= dt; if (p.life <= 0) { B.parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
    };

    function drawScrew(c, col, x, y, s, rot, lift, alpha) {
      const r = B.rh * s, hs = B.heads[col];
      c.save(); c.globalAlpha = alpha == null ? 1 : alpha;
      if (lift > 0) {
        const sh = r * 0.35 + lift * r * 1.2;
        c.fillStyle = `rgba(0,0,0,${0.3 - lift * 0.12})`; c.beginPath(); c.ellipse(x + sh * 0.5, y + sh, r * (1 + lift * 0.2), r * 0.85 * (1 + lift * 0.2), 0, 0, 7); c.fill();
        const shaft = lift * r * 1.5;
        if (shaft > 1) {
          const g = c.createLinearGradient(x - r * 0.35, 0, x + r * 0.35, 0); g.addColorStop(0, '#6b7380'); g.addColorStop(0.45, '#e8ecf2'); g.addColorStop(1, '#5a616c');
          c.fillStyle = g; c.beginPath(); c.moveTo(x - r * 0.36, y); c.lineTo(x - r * 0.36, y + shaft); c.lineTo(x, y + shaft + r * 0.35); c.lineTo(x + r * 0.36, y + shaft); c.lineTo(x + r * 0.36, y); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(40,45,55,.55)'; c.lineWidth = Math.max(1, r * 0.08);
          for (let k = r * 0.25; k < shaft; k += r * 0.3) { c.beginPath(); c.moveTo(x - r * 0.36, y + k); c.lineTo(x + r * 0.36, y + k - r * 0.12); c.stroke(); }
        }
      } else {
        c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(x + r * 0.12, y + r * 0.2, r, 0, 7); c.fill();
      }
      const sz = hs.S * s;
      c.drawImage(hs.cv, x - sz / 2, y - sz / 2, sz, sz);
      c.translate(x, y);
      if (save.cb && !B.demo) {
        c.rotate(0); shapePath(c, col, r * 0.42); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill(); c.lineWidth = Math.max(1, r * 0.1); c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke();
      } else {
        c.rotate(rot);
        const a = r * 0.5, b = r * 0.13;
        c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.roundRect(-a, -b, a * 2, b * 2, b); c.roundRect(-b, -a, b * 2, a * 2, b); c.fill();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.roundRect(-a, b * 0.4, a * 2, b * 0.6, b * 0.3); c.fill();
      }
      c.restore();
    }

    function drawBoxes(c, t) {
      const L = B.L, bw = L.bw, bh = L.bh, hr = boxHoleR();
      B.cols.forEach((col, ci) => {
        const x = L.bx[ci], cur = col.cur;
        c.save();
        c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.roundRect(x - bw / 2 - 4, L.by - bh / 2 - 4, bw + 8, bh + 12, bh * 0.3); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.2)'; c.setLineDash([6, 5]); c.lineWidth = 2; c.beginPath(); c.roundRect(x - bw / 2 - 4, L.by - bh / 2 - 4, bw + 8, bh + 12, bh * 0.3); c.stroke(); c.setLineDash([]);
        c.restore();
        if (!cur) return;
        const p = boxSlot(ci, 1), y = p[1] - bh * 0.04, sc = p[2], C = SC[cur.c];
        let alpha = 1; if (cur.st === 'out') alpha = 1 - clamp((cur.t - 0.42) / 0.23, 0, 1);
        c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(sc, sc);
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-bw / 2 + 3, -bh / 2 + 8, bw, bh, bh * 0.28); c.fill();
        c.fillStyle = C[2]; c.beginPath(); c.roundRect(-bw / 2, -bh / 2 + 5, bw, bh, bh * 0.28); c.fill();
        const g = c.createLinearGradient(0, -bh / 2, 0, bh / 2);
        g.addColorStop(0, C[1]); g.addColorStop(0.35, C[0]); g.addColorStop(1, C[2]);
        c.fillStyle = g; c.beginPath(); c.roundRect(-bw / 2, -bh / 2, bw, bh - 2, bh * 0.28); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.beginPath(); c.roundRect(-bw / 2 + 3, -bh / 2 + 3, bw - 6, bh - 8, bh * 0.24); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.roundRect(-bw / 2 + 6, -bh / 2 + 4, bw - 12, bh * 0.22, bh * 0.1); c.fill();
        for (let k = 0; k < BOX; k++) {
          const hx = (k - 1) * bw * 0.28, hy = bh * 0.04;
          const hg = c.createRadialGradient(hx, hy - hr * 0.3, hr * 0.1, hx, hy, hr);
          hg.addColorStop(0, 'rgba(0,0,0,.6)'); hg.addColorStop(1, 'rgba(0,0,0,.25)');
          c.fillStyle = hg; c.beginPath(); c.arc(hx, hy, hr, 0, 7); c.fill();
          c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(hx, hy, hr, 0.3, Math.PI - 0.3); c.stroke();
        }
        c.restore();
        for (const s of B.S.screws) {
          const v = B.sv[s.id]; if (v.st !== 'box' || v.bid !== cur.bid) continue;
          const q = boxSlot(ci, v.slot), k = v.land > 0 ? 1 + Math.sin((v.land / 0.25) * Math.PI) * 0.18 : 1;
          drawScrew(c, s.c, q[0], q[1], (hr / B.rh) * 0.95 * k * q[2], v.rot + (v.land || 0) * 14, 0, alpha);
        }
        if (cur.st === 'out') {
          const q = clamp(cur.t / 0.26, 0, 1), lh = bh * easeOut(q);
          c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(sc, sc);
          c.beginPath(); c.roundRect(-bw / 2, -bh / 2, bw, Math.max(1, lh), bh * 0.28); c.clip();
          const lg = c.createLinearGradient(0, -bh / 2, 0, bh / 2); lg.addColorStop(0, C[0]); lg.addColorStop(1, C[2]);
          c.fillStyle = lg; c.fillRect(-bw / 2, -bh / 2, bw, bh);
          c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.roundRect(-bw / 2 + 3, -bh / 2 + 3, bw - 6, bh - 8, bh * 0.24); c.stroke();
          if (q >= 1) { c.strokeStyle = '#fff'; c.lineWidth = bh * 0.12; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-bh * 0.25, 0); c.lineTo(-bh * 0.05, bh * 0.2); c.lineTo(bh * 0.3, -bh * 0.2); c.stroke(); }
          c.restore();
        }
        if (save.cb) { c.save(); c.translate(x - bw / 2 + 10, y - bh / 2 + 10); shapePath(c, cur.c, 5); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1.2; c.stroke(); c.restore(); }
      });
      const qs = Math.min(13, L.boxH * 0.15), q = B.S.queue.slice(0, 3), sx = Math.min(B.w - 14, L.bx[1] + L.bw / 2 + qs * 2 + 16);
      if (q.length && B.w > 300) {
        c.save(); c.font = `800 ${Math.round(qs * 0.95)}px 'Baloo 2', system-ui, sans-serif`; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.75)';
        c.fillText(TX('sıra', 'next'), sx - qs, L.by - bh / 2 - 2);
        q.forEach((cc, k) => { const yy = L.by - bh / 2 + 6 + k * (qs * 1.5); c.fillStyle = SC[cc][2]; c.beginPath(); c.roundRect(sx - qs * 2, yy + 2, qs * 2, qs, 4); c.fill(); c.fillStyle = SC[cc][0]; c.beginPath(); c.roundRect(sx - qs * 2, yy, qs * 2, qs, 4); c.fill(); });
        c.restore();
      }
    }
    function drawTray(c, t) {
      const L = B.L, N = trayN(), hr = trayHoleR(), p0 = traySlot(0), p1 = traySlot(N - 1), w = p1[0] - p0[0] + hr * 3, h = hr * 2.7;
      const full = VU.trayCount(B.S), danger = full >= N - 1;
      c.save();
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(B.w / 2 - w / 2 + 2, L.ty - h / 2 + 6, w, h, h * 0.45); c.fill();
      const g = c.createLinearGradient(0, L.ty - h / 2, 0, L.ty + h / 2);
      g.addColorStop(0, '#d5dbe4'); g.addColorStop(0.5, '#9aa4b2'); g.addColorStop(1, '#6b7584');
      c.fillStyle = g; c.beginPath(); c.roundRect(B.w / 2 - w / 2, L.ty - h / 2, w, h, h * 0.45); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.roundRect(B.w / 2 - w / 2 + 2, L.ty - h / 2 + 2, w - 4, h - 4, h * 0.42); c.stroke();
      if (danger || B.warn > 0) {
        const pa = danger ? 0.35 + 0.25 * Math.sin(t * 8) : B.warn * 0.6;
        c.strokeStyle = `rgba(255,70,70,${pa.toFixed(3)})`; c.lineWidth = 4; c.beginPath(); c.roundRect(B.w / 2 - w / 2 - 3, L.ty - h / 2 - 3, w + 6, h + 6, h * 0.5); c.stroke();
      }
      for (let k = 0; k < N; k++) {
        const [x, y] = traySlot(k);
        const isNew = k === N - 1 && B.trayAdd > 0;
        const hg = c.createRadialGradient(x, y - hr * 0.3, hr * 0.1, x, y, hr);
        hg.addColorStop(0, 'rgba(20,24,32,.85)'); hg.addColorStop(1, 'rgba(20,24,32,.45)');
        c.fillStyle = hg; c.beginPath(); c.arc(x, y, hr * (isNew ? 1 + B.trayAdd * 0.4 : 1), 0, 7); c.fill();
        c.strokeStyle = isNew ? `rgba(105,219,124,${B.trayAdd})` : 'rgba(255,255,255,.55)'; c.lineWidth = isNew ? 3 : 1.5; c.beginPath(); c.arc(x, y, hr, 0.3, Math.PI - 0.3); c.stroke();
      }
      c.restore();
      for (const s of B.S.screws) {
        const v = B.sv[s.id]; if (v.st !== 'tray') continue;
        const [x, y] = traySlot(v.slot), k = v.land > 0 ? 1 + Math.sin((v.land / 0.25) * Math.PI) * 0.18 : 1;
        drawScrew(c, s.c, x, y, (hr / B.rh) * 0.95 * k, v.rot + (v.land || 0) * 14, 0);
      }
    }

    B.reveal = false; B.pa = 1; let paT = 0, catImg = null;
    B.setCat = function (src) {
      B.reveal = !!src; B.pa = 0.55;
      if (!src) { catImg = null; return; }
      if (catImg && catImg.dataset.s === src) return;
      catImg = new Image(); catImg.dataset.s = src; catImg.src = src;
    };
    B.draw = function (t) {
      const c = B.c, L = B.L, d = B.dpr;
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, B.w, B.h);
      if (!L) return;
      if (B.reveal) {
        const n = B.S.screws.length, left = B.S.screws.filter((s) => s.on).length, goal = left && n ? 0.22 + 0.33 * left / n : 0;
        const dt = Math.min(0.05, paT ? t - paT : 0); B.pa += (goal - B.pa) * Math.min(1, dt * 3);
      } else B.pa = 1;
      paT = t;
      c.drawImage(B.panel.pc, L.ox + B.panel.x, L.oy + B.panel.y, B.panel.W, B.panel.H);
      if (B.reveal && catImg && catImg.complete && catImg.naturalWidth) {
        const R = L.R, x = L.ox + R.x0 * L.u, y = L.oy + R.y0 * L.u, w = R.w * L.u, h = R.h * L.u;
        const iw = catImg.naturalWidth, ih = catImg.naturalHeight, k = Math.max(w / iw, h / ih), sw = w / k, sh = h / k;
        c.save(); c.globalAlpha = 1 - B.pa; c.beginPath(); c.roundRect(x, y, w, h, L.u * 0.7); c.clip();
        c.drawImage(catImg, (iw - sw) / 2, (ih - sh) * 0.4, sw, sh, x, y, w, h); c.restore();
      }
      const order = B.S.plates.map((p, i) => i).sort((a, b) => B.S.plates[a].layer - B.S.plates[b].layer);
      for (const i of order) {
        const v = B.pv[i], pl = B.S.plates[i];
        if (v.gone && !v.fall) continue;
        if (!pl.on && !v.fall) continue;
        const ps = platePose(i), sp = B.spr[i], [px, py] = toPx([ps.x, ps.y]);
        let sc = 1, al = 1;
        if (v.fall) { sc = 1 - Math.min(0.25, v.fall.t * 0.2); al = 1 - clamp((v.fall.t - 0.7) / 0.8, 0, 1); }
        const jx = v.jit > 0 ? Math.sin(t * 90) * v.jit * 6 : 0;
        c.save(); c.globalAlpha = al * 0.5; c.translate(px + L.u * 0.12 + jx, py + L.u * (v.fall ? 0.4 + v.fall.t * 0.8 : 0.2)); c.rotate(ps.a); c.scale(sc, sc);
        c.drawImage(sp.sv, sp.ox, sp.oy, sp.W, sp.H); c.restore();
        c.save(); c.globalAlpha = al; c.translate(px + jx, py); c.rotate(ps.a); c.scale(sc, sc);
        c.drawImage(sp.cv, sp.ox, sp.oy, sp.W, sp.H);
        if (v.flash > 0) { polyPath(c, sp.P, L.u); c.lineWidth = 4; c.strokeStyle = `rgba(255,60,60,${(v.flash / 0.5).toFixed(3)})`; c.stroke(); }
        c.restore();
        if (pl.on) {
          for (const h of pl.holes) {
            const s = B.S.screws[h.s], sv = B.sv[h.s]; if (!s.on || sv.st !== 'plate') continue;
            const p = toPx(VU.toW(ps, [h.x, h.y]));
            const sh = sv.shake > 0 ? Math.sin(t * 70) * sv.shake * 10 : 0;
            drawScrew(c, s.c, p[0] + sh + jx, p[1], 1, sv.rot, 0);
            if (B.hintSid === h.s) {
              const pr = 0.5 + 0.5 * Math.sin(t * 6);
              c.save(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.globalAlpha = 0.6 + pr * 0.4; c.beginPath(); c.arc(p[0], p[1], B.rh * (1.45 + pr * 0.35), 0, 7); c.stroke();
              c.fillStyle = '#ffe36b'; c.strokeStyle = '#1e2547'; c.lineWidth = 2.5; const ay = p[1] - B.rh * 2.4 - pr * 6;
              c.beginPath(); c.moveTo(p[0], ay + 14); c.lineTo(p[0] - 11, ay); c.lineTo(p[0] - 4, ay); c.lineTo(p[0] - 4, ay - 12); c.lineTo(p[0] + 4, ay - 12); c.lineTo(p[0] + 4, ay); c.lineTo(p[0] + 11, ay); c.closePath(); c.fill(); c.stroke();
              c.restore();
            }
          }
        }
      }
      if (!B.demo) { drawBoxes(c, t); drawTray(c, t); }
      for (const f of B.flights) {
        if (f.st === 'lift') {
          const q = easeOut(clamp(f.t / 0.2, 0, 1)), s = f.fromTray ? f.s0 + (1.15 - f.s0) * q : 1 + q * 0.3;
          drawScrew(c, f.c, f.x, f.y - q * B.rh * 0.8, s, B.sv[f.sid].rot - q * 9 - (f.t > 0.2 ? (f.t - 0.2) * 20 : 0), q);
        } else if (f.st === 'fly' && f.tx != null) {
          const q = ease(clamp(f.t / 0.36, 0, 1)), x0 = f.x, y0 = f.y - B.rh * 0.8, x1 = f.tx, y1 = f.ty;
          const cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - Math.max(40, Math.abs(x1 - x0) * 0.3);
          const x = (1 - q) * (1 - q) * x0 + 2 * (1 - q) * q * cx + q * q * x1, y = (1 - q) * (1 - q) * y0 + 2 * (1 - q) * q * cy + q * q * y1;
          const tgtS = f.dest.box != null ? (boxHoleR() / B.rh) * 0.95 : (trayHoleR() / B.rh) * 0.95, s0 = f.fromTray ? 1.15 : 1.3;
          drawScrew(c, f.c, x, y, s0 + (tgtS - s0) * q, B.sv[f.sid].rot - 9 - q * 12, 1 - q);
        }
      }
      for (const p of B.parts) {
        c.save(); c.globalAlpha = clamp(p.life / p.max * 1.5, 0, 1); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col;
        if (p.k === 's') { c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5, rr = i % 2 ? p.s * 0.45 : p.s; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); }
        else c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        c.restore();
      }
    };
    return B;
  }

  function burst(B, x, y, cols, n, s) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 160;
      B.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, g: 320, life: 0.6 + Math.random() * 0.4, max: 1, s: s * (1 + Math.random() * 1.2), col: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, k: i % 3 === 0 ? 's' : 'c' });
    }
  }
  function confetti(B) {
    const cols = ['#ef3b4f', '#ffcf2e', '#2f7cf6', '#27b553', '#ff5fb0', '#9b4dff', '#fff'];
    for (let i = 0; i < 130; i++) B.parts.push({ x: Math.random() * B.w, y: -20 - Math.random() * B.h * 0.4, vx: (Math.random() - 0.5) * 80, vy: 80 + Math.random() * 160, g: 60, life: 2.6 + Math.random(), max: 3, s: 5 + Math.random() * 4, col: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, k: i % 4 === 0 ? 's' : 'c' });
  }

  const bgc = $('bg'), bgx = bgc.getContext('2d');
  let bgTheme = THEMES[0], bgFrom = null, bgMix = 1, bok = [];
  for (let i = 0; i < 20; i++) bok.push({ x: Math.random(), y: Math.random(), r: 0.03 + Math.random() * 0.12, v: 0.004 + Math.random() * 0.012, ph: Math.random() * 6, c: i % 3 });
  function setTheme(th) { if (th === bgTheme) return; bgFrom = bgTheme; bgTheme = th; bgMix = 0; }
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
      const rg = bgx.createRadialGradient(w * 0.5, h * 0.15, 10, w * 0.5, h * 0.15, Math.max(w, h) * 0.7);
      rg.addColorStop(0, 'rgba(255,240,210,.18)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      bgx.fillStyle = rg; bgx.fillRect(0, 0, w, h);
      for (const b of bok) {
        const x = (b.x + Math.sin(t * 0.1 + b.ph) * 0.03) * w, y = ((b.y - t * b.v) % 1 + 1) % 1 * (h + 200) - 100, r = b.r * Math.max(w, h) * 0.6;
        const bg2 = bgx.createRadialGradient(x, y, 0, x, y, r), al = 0.09 + 0.07 * Math.sin(t * 0.7 + b.ph);
        bg2.addColorStop(0, hexA(th.bok[b.c], al)); bg2.addColorStop(0.6, hexA(th.bok[b.c], al * 0.4)); bg2.addColorStop(1, hexA(th.bok[b.c], 0));
        bgx.fillStyle = bg2; bgx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      bgx.save(); bgx.globalAlpha = a * 0.06; bgx.fillStyle = '#fff';
      for (let i = 0; i < 3; i++) { const x = w * (0.2 + i * 0.3) + Math.sin(t * 0.2 + i) * 30; bgx.beginPath(); bgx.moveTo(x - 20, -10); bgx.lineTo(x + 30, -10); bgx.lineTo(x + 160, h); bgx.lineTo(x + 40, h); bgx.closePath(); bgx.fill(); }
      bgx.restore(); bgx.globalAlpha = 1;
    };
    if (bgFrom && bgMix < 1) { paint(bgFrom, 1); paint(bgTheme, bgMix); } else paint(bgTheme, 1);
    const vg = bgx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)');
    bgx.fillStyle = vg; bgx.fillRect(0, 0, w, h);
  }

  const board = Board($('board'), {});
  const demo = Board($('demo'), { demo: true });
  let G = null;
  const done = (i) => !!(save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s);
  const unlocked = (i) => i === 0 || done(i - 1);
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => ymd(new Date());
  const daySeed = (s) => s.split('-').reduce((a, x) => a * 100 + +x, 0);
  const ovOpen = () => !!document.querySelector('.ov:not([hidden])');
  const tenths = () => Math.min(99999, Math.max(10, Math.round(G.tm * 10)));
  const clock = (d) => { const sn = Math.floor(d / 10); return Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0') + '.' + (d % 10); };
  const pid = (id) => 'vu-' + (id > 10 && id <= 60 ? id + 100 : id);
  const LB = window.RidsSiralama ? RidsSiralama({
    panolar: [{ id: 'vu-gunluk-' + today().replace(/-/g, ''), tr: 'Günün Bulmacası', en: 'Daily Puzzle' }, ...LEVELS.map((L) => ({ id: pid(L.id), tr: 'Bölüm ' + L.id, en: 'Level ' + L.id }))],
    dil: () => (EN ? 'en' : 'tr'),
    renk: '#e8590c',
    bicim: (k, dl) => RidsSiralama.sure(k.d) + (k.p > 1 ? ' · ' + (k.p - 1) + (dl === 'en' ? ' help' : ' yardım') : ''),
    olay: (ad) => say('siralama/' + ad, 'sıralama: ' + ad),
  }) : null;
  const lbBoard = (d) => d.kind === 'lv' ? pid(d.id) : 'vu-gunluk-' + d.d.replace(/-/g, '');

  function start(def) {
    board.setCat('');
    G = { def, hist: [], undos: 0, usedUndo: false, usedHint: false, usedSlot: false, won: false, lostShown: false, picks: 0, hintN: 0, tm: 0 };
    board.setTheme(def.theme); setTheme(def.theme);
    show('game');
    board.load(def.lv);
    $('lvName').textContent = def.title;
    hud();
    showTip(def.tip || ''); tipT = def.tip ? 5 : 0;
    if (!save.help) $('helpOv').hidden = false;
  }
  const TIPS = EN ? { 0: 'Tap a screw to send it to the box of the same color', 1: 'A screw under another plate cannot be removed', 3: 'If no box matches, the screw goes to the tray below. If the tray fills up, the level ends', 6: 'A plate held by one screw swings and moves' } : { 0: 'Vidaya dokun, aynı renkli kutuya gitsin', 1: 'Üstünde plaka olan vida sökülmez', 3: 'Uyan kutu yoksa vida alttaki tepsiye gider. Tepsi dolarsa bölüm biter', 6: 'Tek vidası kalan plaka sallanır, yeri değişir' };
  function openLevel(i) {
    const L = LEVELS[i];
    if (KEDI.has(L.id)) new Image().src = catSrc(L.id);
    start({ kind: 'lv', i, id: L.id, lv: VU.unpack(L.o), title: TX('Bölüm ', 'Level ') + L.id, theme: themeOf(i), tip: TIPS[i] || '' });
    say('basladi', 'bölüm başladı'); say('mod/b' + L.id, 'mod: bölüm ' + L.id);
  }
  function dailyDef() {
    const d = today(), seed = daySeed(d), wd = new Date().getDay();
    const k = wd === 0 ? 82 : wd === 6 ? 74 : 62;
    for (let j = 0; j < 30; j++) {
      const g = VU.gen(k, seed + j * 7);
      if (!g) continue;
      const u = VU.unpack(VU.pack(g));
      if (VU.solve(VU.create(u), 20000)) return { d, seed, lv: u };
    }
    return null;
  }
  function openDaily() {
    const r = dailyDef();
    if (!r) { toast(TX('Günün bulmacası hazırlanamadı', 'Could not prepare the daily puzzle')); return; }
    const cat = 100 + (new Date(r.d + 'T12:00:00').getDay() + 6) % 7 + 1;
    new Image().src = catSrc(cat);
    start({ kind: 'daily', d: r.d, lv: r.lv, title: TX('Günün Bulmacası', 'Daily Puzzle'), theme: THEMES[r.seed % 4], tip: '', cat });
    say('basladi', 'bölüm başladı'); say('mod/gunluk', 'mod: günün bulmacası');
  }
  function hud() {
    const left = board.S.screws.filter((s) => s.on).length;
    $('lvGoal').textContent = TX(`${left} vida kaldı`, `${left} ${left === 1 ? 'screw' : 'screws'} left`);
    const ul = UNDO_FREE - G.undos;
    $('undoBtn').disabled = !G.hist.length || ul <= 0;
    $('undoCost').className = 'cost free'; $('undoCost').textContent = Math.max(0, ul);
    const hc = $('hintCost'); if (save.hints > 0) { hc.className = 'cost free'; hc.textContent = save.hints; } else { hc.className = 'cost'; hc.innerHTML = `<img src="../pocket-tilt/img/b-coin.webp" alt="">${HINT_COST}`; }
    const tc = $('slotCost'); tc.className = 'cost'; tc.innerHTML = `<img src="../pocket-tilt/img/b-coin.webp" alt="">${SLOT_COST}`;
    $('slotBtn').disabled = G.usedSlot;
  }
  let tipT = 0;
  function showTip(s) { const t = $('tip'); t.textContent = s; t.hidden = !s; }

  function stars() { return Math.max(1, 3 - ((G.usedUndo || G.usedHint) ? 1 : 0) - (G.usedSlot ? 1 : 0)); }
  function winSeq() {
    G.winAt = null;
    confetti(board); Sfx.win(); vib([20, 40, 20]);
    setTimeout(finish, 1200);
  }
  function finish() {
    const s = stars(), d = G.def;
    let coin = 0;
    const cn = d.kind === 'lv' ? d.id : d.cat, had = owned(cn);
    $('winCat').hidden = true; $('winPage').hidden = true;
    if (d.kind === 'lv') {
      const rec = save.lv[d.id] || {}, first = !rec.s;
      coin = 10 + s * 5 + Math.floor(d.i / 10) * 2; if (!first && (rec.s || 0) >= s) coin = Math.round(coin * 0.3);
      save.lv[d.id] = { s: Math.max(rec.s || 0, s) };
      say('bitti', 'bölüm bitti'); say('sonuc/' + s + 'y', 'sonuç: ' + s + ' yıldız');
      if (first && [1, 10, 25, 50, 75, 100].includes(d.id)) say('ilk/' + d.id, 'ilk kez bitirdi: ' + d.id);
      $('winTitle').textContent = s === 3 ? TX('Usta işi!', 'Masterful!') : TX('Harika!', 'Great!');
      $('winNext').hidden = d.i >= LEVELS.length - 1;
      $('winNext').firstChild.textContent = TX('Sonraki bölüm', 'Next level');
    } else {
      const D = save.daily, first = !(D.d === d.d && D.done);
      if (first) {
        const y = new Date(); y.setDate(y.getDate() - 1);
        D.streak = D.last === ymd(y) ? D.streak + 1 : 1; D.last = d.d; D.d = d.d; D.done = true;
        coin = 40 + Math.min(10, D.streak) * 5;
      }
      say('bitti', 'bölüm bitti'); say('gunluk/bitti', 'günün bulmacası bitti');
      const wd = cn - 100; save.hk[wd] = Math.max(save.hk[wd] || 0, s);
      $('winTitle').textContent = TX('Tebrikler!', 'Well done!');
      $('winNext').hidden = false; $('winNext').firstChild.textContent = TX('Bölümlere devam', 'Back to levels');
    }
    const pages = claimPages(); save.coins -= pages.length * PAGE_BONUS; coin += pages.length * PAGE_BONUS;
    if (catSrc(cn)) {
      $('winCatImg').src = catSrc(cn); $('winCat').hidden = false;
      $('winCat').classList.toggle('gold', recOf(cn).s === 3);
      $('winCatNew').hidden = had; $('winCatNew').textContent = had ? '' : TX('YENİ KEDİ!', 'NEW CAT!');
      if (!had) say('kedi/' + cn, 'kedi kazandı: ' + catName(cn));
    }
    if (pages.length) {
      const p = pages[pages.length - 1];
      $('winPage').textContent = TX(`${p === WP ? 'Haftanın Kedileri' : 'Albüm sayfa ' + (p + 1)} tamam! +${PAGE_BONUS} altın. Bu sayfanın kedileri artık ana ekran arka planı olabilir.`, `${p === WP ? 'Cats of the Week' : 'Album page ' + (p + 1)} done! +${PAGE_BONUS} coins. The cats on this page can now be your home background.`);
      $('winPage').hidden = false; say('sayfa/' + (p === WP ? 'hafta' : p + 1), 'albüm sayfası tamam: ' + (p === WP ? 'hafta' : p + 1));
    }
    save.coins += coin; store(); coinsUI();
    [...$('winStars').children].forEach((im, j) => { im.classList.remove('on'); void im.offsetWidth; im.classList.toggle('on', j < s); });
    $('winScrews').textContent = board.S.screws.length; $('winPeak').textContent = board.S.peak + '/' + board.S.tray.length;
    $('winCoin').textContent = '+' + coin;
    const dz = tenths(), p = 1 + G.undos + G.hintN + (G.usedSlot ? 1 : 0); $('winTime').textContent = clock(dz);
    if (LB) LB.bitti($('lbSlot'), lbBoard(d), { s: p * 100000 + dz, d: dz, p });
    $('winOv').hidden = false;
  }

  const stage = $('stage');
  const evXY = (e, cv) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function locked() { return board.cols.some((c) => c.cur && c.cur.st !== 'idle') || board.cols.some((c) => c.next.length) || board.waiting.length > 0; }
  stage.addEventListener('pointerdown', (e) => {
    if (screen !== 'game' || !G || G.won || board.S.over) return;
    e.preventDefault(); actx();
    const [x, y] = evXY(e, board.cv), h = board.hit(x, y);
    if (!h) return;
    if (h.blocked != null) {
      board.sv[h.blocked].shake = 0.3; for (const p of board.blockers(h.blocked)) { board.pv[p].flash = 0.5; board.pv[p].jit = 0.15; }
      Sfx.bad(); vib(25); return;
    }
    if (locked()) return;
    if (tipT > 0 && G.def.kind === 'lv' && G.def.i === 0) tipT = 0.01;
    G.hist.push(VU.snap(board.S)); if (G.hist.length > 40) G.hist.shift();
    const ev = board.pick(h.sid);
    if (!ev) { G.hist.pop(); board.sv[h.sid].shake = 0.3; board.warn = 1; Sfx.bad(); vib(25); toast(TX('Tepside yer yok', 'No room on the tray'), 1200); return; }
    G.picks++; Sfx.unscrew(); vib(8);
    const pl = board.S.plates[board.S.screws[h.sid].p];
    if (pl.on) board.pv[pl.id].jit = Math.max(board.pv[pl.id].jit, 0.08);
    hud();
  });
  function checkEnd() {
    if (!G || G.won) return;
    if (board.S.won && board.settled()) { G.won = true; G.winAt = performance.now() + 250; return; }
    if (board.S.over && !board.S.won && !G.lostShown && board.settled()) {
      G.lostShown = true; Sfx.lose(); vib([30, 60, 30]);
      $('loseUndo').disabled = !(G.hist.length && G.undos < UNDO_FREE);
      $('loseSlot').disabled = G.usedSlot;
      setTimeout(() => { if (G && board.S.over && !board.S.won) $('loseOv').hidden = false; }, 350);
    }
  }

  function undo() {
    if (!G || !G.hist.length || G.undos >= UNDO_FREE || !board.settled()) return false;
    board.restore(G.hist.pop()); G.undos++; G.usedUndo = true; G.lostShown = false; G.won = false;
    Sfx.tap(); say('geri', 'geri aldı'); hud(); return true;
  }
  function addSlot() {
    if (!G || G.usedSlot) return false;
    if (save.coins < SLOT_COST) { toast(TX('Yeterli altın yok. Bölüm bitirerek altın kazan.', 'Not enough coins. Finish levels to earn coins.')); Sfx.bad(); return false; }
    save.coins -= SLOT_COST; store(); coinsUI();
    board.addSlot(); G.usedSlot = true; G.lostShown = false;
    G.hist = G.hist.map((h) => { const o = JSON.parse(h); o.tray.push(-1); return JSON.stringify(o); });
    Sfx.buy(); say('yuva', 'yuva ekledi'); hud();
    return true;
  }
  function hint() {
    if (!G || G.won || board.S.over || !board.settled()) return;
    if (save.hints <= 0 && save.coins < HINT_COST) { toast(TX('Yeterli altın yok. Bölüm bitirerek altın kazan.', 'Not enough coins. Finish levels to earn coins.')); Sfx.bad(); return; }
    const r = VU.solve(board.S, 12000);
    if (!r || !r.moves.length) { toast(TX('Bu durumdan çıkış yok. Geri al ya da yuva ekle.', 'No way out from here. Undo or add a slot.'), 3000); Sfx.bad(); return; }
    if (save.hints > 0) save.hints--; else { save.coins -= HINT_COST; coinsUI(); }
    store(); board.hintSid = r.moves[0]; G.usedHint = true; G.hintN++;
    Sfx.hint(); say('ipucu', 'ipucu aldı'); hud();
  }
  $('undoBtn').addEventListener('click', () => { actx(); undo(); });
  $('slotBtn').addEventListener('click', () => { actx(); addSlot(); });
  $('hintBtn').addEventListener('click', () => { actx(); hint(); });
  $('restartBtn').addEventListener('click', () => { if (!G) return; Sfx.tap(); say('tekrar', 'baştan başladı'); restart(); });
  function restart() { if (G.def.kind === 'lv') openLevel(G.def.i); else openDaily(); }
  $('loseUndo').addEventListener('click', () => { if (undo()) $('loseOv').hidden = true; });
  $('loseSlot').addEventListener('click', () => { if (addSlot()) $('loseOv').hidden = true; });
  $('loseRestart').addEventListener('click', () => { $('loseOv').hidden = true; restart(); });
  $('winNext').addEventListener('click', () => {
    $('winOv').hidden = true; Sfx.tap();
    if (G.def.kind === 'lv') openLevel(G.def.i + 1);
    else { const n = LEVELS.findIndex((lv, i) => !done(i)); openLevel(n < 0 ? LEVELS.length - 1 : n); }
  });
  $('winRetry').addEventListener('click', () => { $('winOv').hidden = true; Sfx.tap(); say('tekrar', 'tekrar oynadı'); restart(); });
  $('winLevels').addEventListener('click', () => { $('winOv').hidden = true; Sfx.tap(); show('levels'); });
  $('winCat').addEventListener('click', () => { if (G) { Sfx.tap(); openCat(G.def.kind === 'lv' ? G.def.id : G.def.cat); } });
  $('helpOk').addEventListener('click', () => { $('helpOv').hidden = true; save.help = true; store(); actx(); });
  for (const b of document.querySelectorAll('.back')) b.addEventListener('click', () => { Sfx.tap(); $('loseOv').hidden = true; show(screen === 'game' && G && G.def.kind === 'lv' ? 'levels' : 'home'); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!$('catOv').hidden) { $('catOv').hidden = true; return; } for (const id of ['winOv', 'loseOv', 'setOv', 'helpOv']) $(id).hidden = true; if (screen !== 'home') show(screen === 'game' && G && G.def.kind === 'lv' ? 'levels' : 'home'); }
    if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey) && screen === 'game') undo();
  });

  function setUI() { $('setSfx').lastChild.classList.toggle('on', save.sfx); $('setVib').lastChild.classList.toggle('on', save.vib); $('setCb').lastChild.classList.toggle('on', save.cb); }
  for (const b of document.querySelectorAll('.setBtn')) b.addEventListener('click', () => { actx(); Sfx.tap(); setUI(); $('setOv').hidden = false; });
  $('setSfx').addEventListener('click', () => { save.sfx = !save.sfx; store(); setUI(); if (save.sfx) { actx(); Sfx.tap(); } });
  $('setVib').addEventListener('click', () => { save.vib = !save.vib; store(); setUI(); vib(20); Sfx.tap(); });
  $('setCb').addEventListener('click', () => { save.cb = !save.cb; store(); setUI(); Sfx.tap(); });
  $('setHelp').addEventListener('click', () => { $('setOv').hidden = true; $('helpOv').hidden = false; });
  $('setOk').addEventListener('click', () => { $('setOv').hidden = true; Sfx.tap(); });

  function drawLevels() {
    const box = $('lvList'); box.innerHTML = '';
    let sum = 0; for (const lv of LEVELS) sum += (save.lv[lv.id] && save.lv[lv.id].s) || 0;
    $('starSum').textContent = sum + '/' + LEVELS.length * 3;
    const next = LEVELS.findIndex((lv, i) => !done(i));
    for (let gI = 0; gI * GROUP < LEVELS.length; gI++) {
      const h = document.createElement('h3'); h.className = 'wTitle'; h.textContent = TX(THEMES[gI].name, ['Workshop', 'Steel Hangar', 'Neon Night', 'Garden Shed'][gI]); box.appendChild(h);
      const g = document.createElement('div'); g.className = 'lvGrid'; box.appendChild(g);
      for (let i = gI * GROUP; i < Math.min((gI + 1) * GROUP, LEVELS.length); i++) {
        const s = (save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s) || 0, open = unlocked(i);
        const el = document.createElement('button'); el.type = 'button';
        el.className = 'lv' + (i === next && open ? ' next' : ''); el.disabled = !open;
        el.innerHTML = open ? `<b>${i + 1}</b><span class="mini">${[0, 1, 2].map((j) => `<img src="../pocket-tilt/img/ic-star.webp" alt="" class="${j < s ? 'on' : ''}">`).join('')}</span>`
          : `<b>${i + 1}</b><span class="lk"><img src="../pocket-tilt/img/b-lock.webp" alt=""></span>`;
        el.setAttribute('aria-label', TX(`Bölüm ${i + 1}${open ? ', ' + s + ' yıldız' : ', kilitli'}`, `Level ${i + 1}${open ? ', ' + s + ' stars' : ', locked'}`));
        if (open) el.addEventListener('click', () => { Sfx.tap(); openLevel(i); });
        g.appendChild(el);
      }
    }
    if (next >= 0) setTimeout(() => { const el = box.querySelector('.lv.next'); if (el) el.scrollIntoView({ block: 'center' }); }, 30);
  }

  function drawCats() {
    const got = claimPages();
    if (got.length) { coinsUI(); toast(TX(`Albüm sayfası tamam! +${got.length * PAGE_BONUS} altın`, `Album page done! +${got.length * PAGE_BONUS} coins`), 2600); Sfx.buy(); }
    const box = $('catList'); box.innerHTML = '';
    $('catSum').textContent = catCount() + '/' + TOTAL;
    for (const p of [WP, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      const ids = pageIds(p), have = ids.filter(owned).length, full = save.pg.includes(p);
      const h = document.createElement('div'); h.className = 'pgHead';
      h.innerHTML = `<b>${p === WP ? TX('Haftanın Kedileri', 'Cats of the Week') : TX('Sayfa ', 'Page ') + (p + 1)}</b><span>${have}/${ids.length}</span><em class="${full ? 'ok' : ''}">${full ? TX('Arka plan açık', 'Background unlocked') : '+' + PAGE_BONUS + TX(' altın', ' coins')}</em>`;
      box.appendChild(h);
      const g = document.createElement('div'); g.className = 'catGrid'; box.appendChild(g);
      for (const n of ids) {
        const rec = recOf(n), own = owned(n), src = catSrc(n, true);
        const el = document.createElement('button'); el.type = 'button';
        el.className = 'cc' + (!src ? ' soon' : own ? '' : ' lock') + (own && rec.s === 3 ? ' gold' : '') + (save.kb === n && full ? ' bgOn' : '');
        el.innerHTML = (src ? `<img src="${src}" alt="" loading="lazy" decoding="async">` : '') + `<span class="no">${isW(n) ? DSH[n - 101] : n}</span>`;
        el.setAttribute('aria-label', `${catLbl(n)}${own ? '' : TX(', kilitli', ', locked')}`);
        el.addEventListener('click', () => {
          Sfx.tap();
          if (own && src) openCat(n);
          else if (own) toast(TX('Bu kedi yakında gelecek', 'This cat is coming soon'), 2000);
          else toast(isW(n) ? TX(`${DAYS[n - 101]} günü Günün Bulmacası'nı bitir, bu kedi senin olsun`, `Finish the Daily Puzzle on a ${DAYS[n - 101]} to get this cat`) : TX(`Bölüm ${n}'i bitir, bu kedi senin olsun`, `Finish level ${n} to get this cat`), 2400);
        });
        g.appendChild(el);
      }
    }
  }
  let catN = 0;
  function openCat(n) {
    catN = n;
    const rec = recOf(n) || {}, full = save.pg.includes(pageOf(n));
    $('catTitle').textContent = catLbl(n);
    $('catBigImg').src = catSrc(n);
    $('catBig').classList.toggle('gold', rec.s === 3);
    const b = $('catBgBtn');
    b.hidden = !full;
    b.firstChild.textContent = save.kb === n ? TX('Arka plandan kaldır', 'Remove background') : TX('Ana ekran arka planı yap', 'Set as home background');
    $('catOv').hidden = false;
  }
  $('catBgBtn').addEventListener('click', () => {
    save.kb = save.kb === catN ? 0 : catN; store(); Sfx.buy();
    say(save.kb ? 'arkaplan/sec' : 'arkaplan/kaldir', save.kb ? 'kedi arka plan seçti' : 'kedi arka planı kaldırdı');
    toast(save.kb ? TX('Ana ekranda bu kedi görünecek', 'This cat will show on the home screen') : TX('Arka plan kaldırıldı', 'Background removed'), 1600);
    $('catOv').hidden = true; if (screen === 'cats') drawCats();
  });
  $('catOk').addEventListener('click', () => { $('catOv').hidden = true; Sfx.tap(); });
  $('catsBtn').addEventListener('click', () => { actx(); Sfx.tap(); show('cats'); });

  function updateHome() {
    const cc = catCount(); $('catsSub').textContent = cc + '/' + TOTAL;
    let last = 0; for (let n = 100; n >= 1; n--) if (KEDI.has(n) && owned(n)) { last = n; break; }
    if (!last) for (let n = 101; n <= TOTAL; n++) if (owned(n)) { last = n; break; }
    if (last) $('catsIc').src = catSrc(last, true); else $('catsIc').removeAttribute('src');
    const next = LEVELS.findIndex((lv, i) => !done(i));
    $('playSub').textContent = next < 0 ? TX('Bütün bölümler bitti', 'All levels done') : TX('Bölüm ', 'Level ') + (next + 1);
    const D = save.daily, ok = D.d === today() && D.done;
    $('dailyBtn').classList.toggle('done', ok);
    $('dailySub').textContent = ok ? TX(`Bitti · seri ${D.streak}`, `Done · streak ${D.streak}`) : D.streak && D.last ? TX(`Seri: ${D.streak} gün`, `Streak: ${D.streak} ${D.streak === 1 ? 'day' : 'days'}`) : TX('Her gün yeni bulmaca', 'A new puzzle every day');
    setTheme(THEMES[Math.max(0, Math.min(3, Math.floor(Math.max(0, next) / GROUP)))]);
  }
  $('playBtn').addEventListener('click', () => { actx(); Sfx.tap(); const n = LEVELS.findIndex((lv, i) => !done(i)); openLevel(n < 0 ? LEVELS.length - 1 : n); });
  $('levelsBtn').addEventListener('click', () => { actx(); Sfx.tap(); show('levels'); });
  if (LB) $('lbBtn').addEventListener('click', () => { actx(); Sfx.tap(); show('records'); }); else $('lbBtn').hidden = true;
  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let recTab = -1, recNo = 0;
  function renderRecords() {
    if (recTab < 0) { const n = LEVELS.findIndex((lv, i) => !done(i)); recTab = Math.min(3, Math.floor(Math.max(0, n) / GROUP)); }
    const tabs = $('recTabs'); tabs.innerHTML = '';
    THEMES.forEach((th, ti) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(ti === recTab));
      b.innerHTML = `<span>${(EN ? ['Workshop', 'Hangar', 'Neon', 'Garden'] : ['Atölye', 'Hangar', 'Neon', 'Bahçe'])[ti]}</span><small>${ti * GROUP + 1}-${(ti + 1) * GROUP}</small>`;
      b.addEventListener('click', () => { if (ti === recTab) return; Sfx.tap(); recTab = ti; renderRecords(); });
      tabs.appendChild(b);
    });
    fillRecords();
  }
  async function fillRecords() {
    const list = $('recList'), ti = recTab, no = ++recNo;
    list.scrollTop = 0;
    list.innerHTML = '<p class="recNone">' + TX('Yükleniyor…', 'Loading…') + '</p>';
    const ids = LEVELS.slice(ti * GROUP, (ti + 1) * GROUP).map((L) => L.id), dk = 'vu-gunluk-' + today().replace(/-/g, '');
    let res;
    try { res = await Promise.all([dk, ...ids.map(pid)].map((b) => LB.tumListe(b))); }
    catch (e) {
      if (no !== recNo) return;
      list.innerHTML = '<p class="recNone">' + TX('Sıralama yüklenemedi.', 'Could not load the leaderboard.') + '<br><button type="button" class="btn recRetry"><span>' + TX('Tekrar dene', 'Try again') + '</span></button></p>';
      list.querySelector('.recRetry').addEventListener('click', () => { Sfx.tap(); fillRecords(); });
      return;
    }
    if (no !== recNo || screen !== 'records') return;
    const uid = LB.benimUid(), help = (k) => k.p > 1 ? `<small>${k.p - 1} ${TX('yardım', 'help')}</small>` : '';
    let n = 0;
    const box = document.createElement('div'); box.className = 'recBox';
    const add = (v, board, label, thumb) => {
      if (!v || !v.length) return; n++;
      const top = v[0], mine = uid && v.find((x) => x.uid === uid), r = mine ? 1 + v.filter((x) => x.s < mine.s).length : 0;
      const row = document.createElement('button'); row.type = 'button'; row.className = 'recRow' + (r === 1 ? ' me' : '');
      row.setAttribute('aria-label', `${label}: ${top.n} ${RidsSiralama.sure(top.d)}`);
      row.innerHTML = `<span class="recIc">${thumb ? `<img src="${thumb}" alt="" loading="lazy">` : ''}<b>${label}</b></span><span class="recWho"><span class="recName"><i>🥇</i>${esc(top.n)}</span>${mine ? `<small>${TX('Sen', 'You')}: ${r}. · ${RidsSiralama.sure(mine.d)}</small>` : ''}</span><span class="recT">${RidsSiralama.sure(top.d)}${help(top)}</span>`;
      row.addEventListener('click', () => { Sfx.tap(); LB.ac(board, 'tum'); });
      box.appendChild(row);
    };
    const wd = 100 + (new Date().getDay() + 6) % 7 + 1;
    add(res[0], dk, TX('Günün', 'Daily'), catSrc(wd, true));
    ids.forEach((id, k) => add(res[k + 1], pid(id), String(id), catSrc(id, true)));
    list.innerHTML = '';
    if (n) list.appendChild(box); else list.innerHTML = '<p class="recNone">' + TX('Bu bölümleri henüz kimse sıralamaya girerek bitirmedi.', 'Nobody has finished these levels on the leaderboard yet.') + '</p>';
  }
  $('dailyBtn').addEventListener('click', () => { actx(); Sfx.tap(); openDaily(); });

  const DEMO_LV = [14, 22, 30];
  let dm = null, demoN = 0;
  function startDemo() {
    const L = LEVELS[DEMO_LV[demoN++ % DEMO_LV.length]];
    demo.setTheme(THEMES[0]);
    demo.load(VU.unpack(L.o));
    const r = VU.solve(demo.S, 20000);
    dm = { moves: r ? r.moves : [], k: 0, wait: 0.9, end: 0 };
  }
  function demoFrame(t, dt) {
    if (!dm) return;
    demo.resize();
    demo.step(dt, t);
    for (const f of demo.flights) { if (f.st === 'lift' && f.t > 0.2) { f.st = 'gone'; demo.sv[f.sid].st = 'gone'; } }
    demo.flights = demo.flights.filter((f) => f.st !== 'gone');
    demo.waiting = []; demo.cols.forEach((c) => { c.cur = null; c.next = []; });
    if (dm.k < dm.moves.length) {
      dm.wait -= dt;
      if (dm.wait <= 0) { demo.pick(dm.moves[dm.k]); dm.k++; dm.wait = 0.42; }
    } else {
      dm.end += dt;
      if (dm.end > 0.6 && !dm.cf) { dm.cf = true; confetti(demo); }
      if (dm.end > 3) startDemo();
    }
    demo.draw(t, dt);
  }

  function fit() {
    if (screen === 'game' && G) board.resize();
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
    if (G.picks && !G.won && !board.S.over && !ovOpen()) G.tm += dt;
    board.step(dt, t);
    checkEnd();
    if (G.won && G.winAt && now >= G.winAt) winSeq();
    if (tipT > 0) { tipT -= dt; if (tipT <= 0) showTip(''); }
    board.draw(t, dt);
  }

  window.__vu = {
    open: (i) => openLevel(i), cats: () => show('cats'), cat: (n) => openCat(n), daily: () => openDaily(), get B() { return board; }, get G() { return G; },
    tapScrew: (sid) => { const sc = board.S.screws[sid], p = VU.screwW(board.S, sid), L = board.L, r = board.cv.getBoundingClientRect(); stage.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + L.ox + p[0] * L.u, clientY: r.top + L.oy + p[1] * L.u, bubbles: true })); return sc.on; },
    solve: () => VU.solve(board.S, 20000),
  };
  show('home');
  requestAnimationFrame(frame);
})();
