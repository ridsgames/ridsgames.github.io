'use strict';
(function () {
  const $ = (id) => document.getElementById(id);
  const LEVELS = window.TC_LEVELS;
  const EN = !!(window.RidsDil && RidsDil.en), TX = (tr, en) => (EN ? en : tr);
  const THEMES = [
    { tr: 'Kara Tahta', en: 'Chalkboard', g: ['#08231c', '#125443', '#2a9c76'], bok: ['#c3fae8', '#fff3bf', '#d3f9d8'], meta: '#0b2a22', ln: [100, 180] },
    { tr: 'Okyanus', en: 'Ocean', g: ['#071c45', '#11489a', '#2f9ad8'], bok: ['#d0ebff', '#c5f6fa', '#e5dbff'], meta: '#0a2252', ln: [175, 260] },
    { tr: 'Lavanta', en: 'Lavender', g: ['#2a1250', '#6b2f9c', '#d46aa8'], bok: ['#ffd8e8', '#e5dbff', '#fff3bf'], meta: '#2e1557', ln: [290, 400] },
    { tr: 'Gece', en: 'Night', g: ['#060a22', '#1a1752', '#463a9e'], bok: ['#9ef0ff', '#c4a8ff', '#7dffb2'], meta: '#080c2b', ln: [40, 130] },
  ];
  const GROUP = 25;
  const themeOf = (i) => THEMES[Math.min(THEMES.length - 1, Math.floor(i / GROUP))];
  const HINT_COST = 25;

  const SAVE_KEY = 'tekcizgi_v1';
  let save = { lv: {}, coins: 60, sfx: true, vib: true, help: false, hints: 3, daily: { d: '', done: false, streak: 0, last: '' } };
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && typeof s === 'object') {
      save = Object.assign(save, s);
      save.daily = Object.assign({ d: '', done: false, streak: 0, last: '' }, s.daily || {});
      if (!save.lv || typeof save.lv !== 'object') save.lv = {};
    }
  } catch (e) {}
  const store = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };
  const say = (olay, ad) => { if (window.rgSay) window.rgSay(olay, ad); };
  const vib = (ms) => { if (!save.vib) return; try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };

  let ac = null, master = null;
  function actx() {
    if (!save.sfx) return null;
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination); }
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
  const SC = [0, 2, 4, 7, 9];
  const note = (k) => 392 * Math.pow(2, (Math.floor(k / 5) * 12 + SC[k % 5]) / 12);
  const Sfx = {
    tap: () => tone(660, 520, 0.06, 0.07, 'triangle'),
    step: (k) => { const f = note(k % 15); tone(f, f, 0.11, 0.06, 'triangle'); tone(f * 2, f * 2, 0.05, 0.015, 'sine', 0.01); },
    back: () => tone(440, 330, 0.07, 0.05, 'triangle'),
    stuck: () => { tone(196, 150, 0.16, 0.09, 'square'); tone(165, 130, 0.2, 0.06, 'square', 0.1); },
    win: () => { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, f, 0.3, 0.08, 'triangle', 0.05 + i * 0.09)); },
    hint: () => { [784, 988, 1175].forEach((f, i) => tone(f, f, 0.15, 0.05, 'sine', i * 0.07)); },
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
  let lnHue = THEMES[0].ln;
  const segCol = (k, n, a) => 'hsla(' + Math.round(lnHue[0] + (lnHue[1] - lnHue[0]) * (n > 1 ? k / (n - 1) : 0)) + ',95%,62%,' + (a == null ? 1 : a) + ')';

  function Board(cv, opts) {
    const B = { cv, cx: cv.getContext('2d'), w: 0, h: 0, dpr: 1, demo: !!opts.demo, parts: [], cs: 30, ox: 0, oy: 0, path: [], hint: null, win: -1, bad: 0 };
    B.load = function (L) {
      B.L = L; B.W = L.W; B.H = L.H; B.n = L.n;
      B.vis = new Uint8Array(L.W * L.H); B.pop = new Float32Array(L.W * L.H);
      B.path = [];
      B.parts = []; B.hint = null; B.win = -1; B.bad = 0;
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
      const pad = B.demo ? 8 : 14, top = B.padTop || 0;
      B.cs = Math.max(10, Math.min((B.w - pad * 2) / (B.W + 0.6), (B.h - pad * 2 - top) / (B.H + 0.6), B.demo ? 58 : 84));
      B.ox = (B.w - B.cs * B.W) / 2; B.oy = top + (B.h - top - B.cs * B.H) / 2;
    };
    B.cellAt = function (x, y, tol) {
      const fx = (x - B.ox) / B.cs, fy = (y - B.oy) / B.cs, X = Math.floor(fx), Y = Math.floor(fy);
      if (X < 0 || Y < 0 || X >= B.W || Y >= B.H) return -1;
      const c = Y * B.W + X;
      if (!B.L.cells[c]) return -1;
      if (tol && Math.hypot(fx - X - 0.5, fy - Y - 0.5) > tol) return -1;
      return c;
    };
    B.head = () => B.path[B.path.length - 1];
    B.adj = (a, b) => Math.abs((a % B.W) - (b % B.W)) + Math.abs(Math.floor(a / B.W) - Math.floor(b / B.W)) === 1;
    B.canGo = (c) => c >= 0 && B.L.cells[c] && !B.vis[c] && (!B.path.length || B.adj(B.head(), c));
    B.push = function (c) {
      B.path.push(c); B.vis[c] = 1; B.pop[c] = 1;
      if (B.hint) { if (B.hint.cells[0] === c) { B.hint.cells.shift(); if (!B.hint.cells.length) B.hint = null; } else B.hint = null; }
    };
    B.cut = function (len) {
      len = Math.max(0, len);
      while (B.path.length > len) B.vis[B.path.pop()] = 0;
      B.hint = null;
    };
    B.stuck = function () {
      if (!B.path.length || B.path.length >= B.n) return false;
      const h = B.head(), x = h % B.W, y = Math.floor(h / B.W);
      for (const d of TC.D4) { const nx = x + d[0], ny = y + d[1]; if (nx >= 0 && ny >= 0 && nx < B.W && ny < B.H && B.L.cells[ny * B.W + nx] && !B.vis[ny * B.W + nx]) return false; }
      return true;
    };
    B.step = function (dt) {
      for (let i = 0; i < B.pop.length; i++) if (B.pop[i] > 0) B.pop[i] = Math.max(0, B.pop[i] - dt * 4);
      if (B.win >= 0) B.win += dt;
      if (B.bad > 0) B.bad = Math.max(0, B.bad - dt * 2.2);
      if (B.hint) B.hint.t += dt;
      for (const p of B.parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.life -= dt; }
      B.parts = B.parts.filter((p) => p.life > 0);
    };
    const cx = (c) => B.ox + ((c % B.W) + 0.5) * B.cs, cy = (c) => B.oy + (Math.floor(c / B.W) + 0.5) * B.cs;
    B.px = cx; B.py = cy;
    B.draw = function (t) {
      const c = B.cx, d = B.dpr, cs = B.cs, P = B.path, n = B.n;
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, B.w, B.h);
      if (!B.L) return;
      const pad = cs * 0.3;
      c.fillStyle = 'rgba(6,10,30,.38)'; rrect(c, B.ox - pad, B.oy - pad, cs * B.W + pad * 2, cs * B.H + pad * 2, cs * 0.45); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = Math.max(1.5, cs * 0.05); c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i < B.W * B.H; i++) {
        if (!B.L.cells[i]) continue;
        const x = i % B.W;
        if (x + 1 < B.W && B.L.cells[i + 1]) { c.moveTo(cx(i), cy(i)); c.lineTo(cx(i + 1), cy(i + 1)); }
        if (i + B.W < B.W * B.H && B.L.cells[i + B.W]) { c.moveTo(cx(i), cy(i)); c.lineTo(cx(i + B.W), cy(i + B.W)); }
      }
      c.stroke();
      const wv = B.win >= 0 ? B.win * Math.max(14, n / 1.1) : -99;
      if (P.length > 1) {
        c.lineJoin = 'round'; c.lineCap = 'round';
        c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = cs * 0.46;
        c.beginPath(); c.moveTo(cx(P[0]), cy(P[0])); for (let k = 1; k < P.length; k++) c.lineTo(cx(P[k]), cy(P[k])); c.stroke();
        c.lineWidth = cs * 0.27;
        for (let k = 1; k < P.length; k++) {
          c.strokeStyle = segCol(k, n); c.beginPath(); c.moveTo(cx(P[k - 1]), cy(P[k - 1])); c.lineTo(cx(P[k]), cy(P[k])); c.stroke();
        }
      }
      if (B.hint && B.hint.cells.length) {
        const a = 0.75 + 0.25 * Math.sin(B.hint.t * 7);
        c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); const h0 = P.length ? B.head() : B.hint.cells[0]; c.moveTo(cx(h0), cy(h0)); for (const h of B.hint.cells) c.lineTo(cx(h), cy(h));
        c.strokeStyle = 'rgba(40,20,0,.45)'; c.lineWidth = cs * 0.2; c.stroke();
        c.setLineDash([cs * 0.14, cs * 0.14]); c.lineDashOffset = -B.hint.t * cs * 0.9;
        c.strokeStyle = 'rgba(255,214,58,' + a.toFixed(3) + ')'; c.lineWidth = cs * 0.13; c.stroke(); c.restore();
        c.strokeStyle = 'rgba(255,214,58,' + a.toFixed(3) + ')'; c.lineWidth = Math.max(2, cs * 0.06);
        for (const h of B.hint.cells) { c.beginPath(); c.arc(cx(h), cy(h), cs * 0.29, 0, 7); c.stroke(); }
      }
      const idx = new Int16Array(B.W * B.H).fill(-1); P.forEach((p, k) => { idx[p] = k; });
      for (let i = 0; i < B.W * B.H; i++) {
        if (!B.L.cells[i]) continue;
        const x = cx(i), y = cy(i), k = idx[i], pp = B.pop[i];
        let r = cs * 0.19 * (1 + Math.sin(pp * Math.PI) * 0.35);
        if (k >= 0) {
          const g = Math.exp(-Math.pow(wv - k, 2) / 6);
          r *= 1 + g * 0.45;
          c.fillStyle = segCol(Math.max(1, k), n); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
          c.fillStyle = 'rgba(255,255,255,' + (0.85 + g * 0.15).toFixed(3) + ')'; c.beginPath(); c.arc(x, y, r * (0.42 + g * 0.4), 0, 7); c.fill();
        } else {
          c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x, y + cs * 0.03, r, 0, 7); c.fill();
          c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
        }
      }
      if (P.length) {
        const s = P[0];
        c.strokeStyle = '#ffd43b'; c.lineWidth = Math.max(2.5, cs * 0.075);
        c.beginPath(); c.arc(cx(s), cy(s), cs * (0.33 + (P.length === 1 && B.win < 0 ? 0.04 * Math.sin(t * 5) : 0)), 0, 7); c.stroke();
      }
      if (P.length && P.length < n && B.win < 0) {
        const h = B.head(), hx = cx(h), hy = cy(h), bad = B.bad;
        const sh = bad > 0 ? Math.sin(bad * 40) * bad * cs * 0.08 : 0;
        c.strokeStyle = bad > 0 ? 'rgba(255,90,90,' + (0.5 + bad * 0.5).toFixed(3) + ')' : 'rgba(255,255,255,' + (0.45 + 0.3 * Math.sin(t * 6)).toFixed(3) + ')';
        c.lineWidth = Math.max(2, cs * 0.06);
        if (P.length > 1) { c.beginPath(); c.arc(hx + sh, hy, cs * (0.3 + 0.03 * Math.sin(t * 6)), 0, 7); c.stroke(); }
      }
      for (const p of B.parts) {
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = clamp(p.life / p.max * 1.6, 0, 1); c.fillStyle = p.col;
        if (p.k === 'c') c.fillRect(-p.s, -p.s * 0.5, p.s * 2, p.s);
        else { c.beginPath(); c.arc(0, 0, p.s, 0, 7); c.fill(); }
        c.restore();
      }
    };
    return B;
  }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function confetti(B) {
    const cols = ['#ff4d6d', '#ffd43b', '#4dabf7', '#51cf66', '#ff922b', '#b35af2', '#fff'];
    for (let i = 0; i < 120; i++) B.parts.push({ x: Math.random() * B.w, y: -20 - Math.random() * B.h * 0.4, vx: (Math.random() - 0.5) * 80, vy: 80 + Math.random() * 160, g: 60, life: 2.6 + Math.random(), max: 3, s: 4 + Math.random() * 4, col: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, k: i % 4 === 0 ? 'o' : 'c' });
  }

  const bgc = $('bg'), bgx = bgc.getContext('2d');
  let bgTheme = THEMES[0], bgFrom = null, bgMix = 1;
  const bok = [];
  for (let i = 0; i < 20; i++) bok.push({ x: Math.random(), y: Math.random(), r: 0.03 + Math.random() * 0.11, v: 0.004 + Math.random() * 0.01, ph: Math.random() * 6, c: i % 3 });
  const stars = [];
  for (let i = 0; i < 16; i++) stars.push({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.012, vy: (Math.random() - 0.5) * 0.012 });
  function setTheme(th) {
    lnHue = th.ln;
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
    for (const s of stars) { s.x = (s.x + s.vx * dt + 1) % 1; s.y = (s.y + s.vy * dt + 1) % 1; }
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
      bgx.globalAlpha = 1;
    };
    if (bgFrom && bgMix < 1) { paint(bgFrom, 1); paint(bgTheme, bgMix); } else paint(bgTheme, 1);
    const lim = Math.min(w, h) * 0.32;
    bgx.lineWidth = 2; bgx.lineCap = 'round';
    for (let i = 0; i < stars.length; i++) {
      const a = stars[i], ax = a.x * w, ay = a.y * h;
      for (let j = i + 1; j < stars.length; j++) {
        const b = stars[j], bx = b.x * w, by = b.y * h, dd = Math.hypot(ax - bx, ay - by);
        if (dd < lim) { bgx.strokeStyle = 'rgba(255,255,255,' + (0.1 * (1 - dd / lim)).toFixed(3) + ')'; bgx.beginPath(); bgx.moveTo(ax, ay); bgx.lineTo(bx, by); bgx.stroke(); }
      }
      bgx.fillStyle = 'rgba(255,255,255,.16)'; bgx.beginPath(); bgx.arc(ax, ay, 4, 0, 7); bgx.fill();
    }
    const vg = bgx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,20,0)'); vg.addColorStop(1, 'rgba(0,0,20,.42)');
    bgx.fillStyle = vg; bgx.fillRect(0, 0, w, h);
  }

  const board = Board($('board'), {});
  const demo = Board($('demo'), { demo: true });
  let G = null, tipT = 0;
  const done = (i) => !!(save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s);
  const unlocked = (i) => i === 0 || done(i - 1);
  const pad2 = (v) => (v < 10 ? '0' : '') + v;
  const dstr = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  const today = () => dstr(new Date());
  const daySeed = (s) => s.split('-').reduce((a, x) => a * 100 + +x, 0);
  const ovOpen = () => !!document.querySelector('.ov:not([hidden])');
  const tenths = () => clamp(Math.round(G.tm * 10), 5, 99999);
  const clock = (d) => { const sn = Math.floor(d / 10); return Math.floor(sn / 60) + ':' + pad2(sn % 60) + '.' + (d % 10); };
  const hintTx = (p, en) => (p <= 1 ? (en ? 'No hints' : 'İpuçsuz') : (p - 1) + (en ? (p === 2 ? ' hint' : ' hints') : ' ipucu'));
  const LB = window.RidsSiralama ? RidsSiralama({
    panolar: [{ id: 'tc-gunluk-' + today().replace(/-/g, ''), tr: 'Günün Bulmacası', en: 'Daily Puzzle' }].concat(LEVELS.map((L) => ({ id: 'tc-' + L.id, tr: 'Bölüm ' + L.id, en: 'Level ' + L.id }))),
    dil: () => (EN ? 'en' : 'tr'),
    renk: '#ffd43b',
    bicim: (k, dl) => hintTx(k.p, dl === 'en') + ' · ' + RidsSiralama.sure(k.d),
    olay: (ad) => say('siralama/' + ad, 'sıralama: ' + ad),
  }) : null;
  const lbBoard = (d) => (d.kind === 'lv' ? 'tc-' + d.id : 'tc-gunluk-' + d.d.replace(/-/g, ''));
  const decoded = {};
  const levelData = (i) => { if (!decoded[i]) decoded[i] = TC.dec(LEVELS[i].s); return decoded[i]; };

  function start(def) {
    G = { def, hints: 0, tm: 0, won: false, started: false, drag: false };
    setTheme(def.theme);
    board.load(def.L);
    $('lvName').textContent = def.title;
    show('game');
    hud();
    showTip(def.tip || ''); tipT = def.tip ? 6 : 0;
    if (!save.help) openHelp();
  }
  function openLevel(i) {
    i = clamp(i, 0, LEVELS.length - 1);
    let tip = '';
    if (i === 0) tip = TX('Bir noktadan başla, parmağını kaldırmadan bütün noktalardan geç. Nereden başlayacağını sen bul', 'Pick a dot to start and pass through every dot without lifting your finger. Finding where to start is up to you');
    else if (i === 1) tip = TX('Çapraz gidemezsin, aynı noktadan iki kez geçemezsin', 'No diagonal moves, and no dot twice');
    else if (i === 3) tip = TX('Takılırsan çizgideki bir noktaya dokun, oraya kadar geri döner', 'Stuck? Tap a dot on your line to go back to it');
    start({ kind: 'lv', i, id: LEVELS[i].id, L: levelData(i), title: TX('Bölüm ', 'Level ') + LEVELS[i].id, theme: themeOf(i), tip });
    say('basladi', 'bölüm başladı'); say('mod/b' + LEVELS[i].id, 'mod: bölüm ' + LEVELS[i].id);
  }
  function dailyLevel(d) {
    const seed = daySeed(d), wd = new Date().getDay(), big = wd === 0 || wd === 6;
    const W = big ? 7 : 6, H = big ? 8 : 7, n = big ? 38 : 30;
    let best = null, bs = -1;
    for (let k = 0; k < 8; k++) {
      const L = TC.gen({ W, H, n }, seed * 7 + k);
      const a = TC.search(L, { prune: true, cap: 40, max: 80000 });
      if (!a.sols) continue;
      const sc = (a.capped ? 0 : 1) * 100 - a.sols + (L.W === W && L.H === H ? 30 : 0);
      if (sc > bs) { bs = sc; best = L; }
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
    const n = board.n - board.path.length;
    $('lvGoal').textContent = n > 0 ? TX(n + ' nokta kaldı', n + (n === 1 ? ' dot left' : ' dots left')) : TX('Tamam!', 'Done!');
    const hc = $('hintCost');
    if (save.hints > 0) { hc.className = 'cost free'; hc.textContent = save.hints; } else { hc.className = 'cost'; hc.innerHTML = '<img src="../pocket-tilt/img/b-coin.webp" alt="">' + HINT_COST; }
    $('undoBtn').disabled = board.path.length < 1 || (G && G.won);
  }
  function showTip(s) { const t = $('tip'); t.textContent = s; t.hidden = !s; requestAnimationFrame(fit); }

  const stage = $('stage');
  const evXY = (e) => { const r = board.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  let stepN = 0;
  function moved(kind) {
    if (kind === 'push') { Sfx.step(stepN++); vib(6); } else if (kind === 'back') { Sfx.back(); stepN = Math.max(0, stepN - 1); }
    if (!G.started) { G.started = true; }
    if (tipT > 0 && G.def.kind === 'lv' && G.def.i < 2 && board.path.length > 2) tipT = Math.min(tipT, 2);
    if (board.path.length === board.n && !G.won) { G.won = true; G.drag = false; board.win = 0; G.winAt = performance.now() + 700; vib([20, 40, 20]); Sfx.win(); }
    else if (kind === 'push' && board.stuck()) { board.bad = 1; Sfx.stuck(); vib([25, 30, 25]); if (!save.stuckTip) { save.stuckTip = 1; store(); toast(TX('Çıkmaz! Çizgideki bir noktaya dokunup geri dön', 'Dead end! Tap a dot on your line to go back'), 2800); } }
    hud();
  }
  function goToward(c) {
    if (!board.path.length) { if (board.canGo(c)) { board.push(c); moved('push'); } return; }
    for (let guard = 0; guard < 16; guard++) {
      const h = board.head(), P = board.path;
      if (c === h) return;
      const ix = P.indexOf(c);
      if (ix >= 0) { board.cut(ix + 1); moved('back'); return; }
      if (board.canGo(c)) { board.push(c); moved('push'); return; }
      const hx = h % board.W, hy = Math.floor(h / board.W), tx = c % board.W, ty = Math.floor(c / board.W);
      let nx = hx, ny = hy;
      if (Math.abs(tx - hx) >= Math.abs(ty - hy)) nx += Math.sign(tx - hx); else ny += Math.sign(ty - hy);
      const m = ny * board.W + nx;
      if (P.length > 1 && m === P[P.length - 2]) { board.cut(P.length - 1); moved('back'); continue; }
      if (board.canGo(m)) { board.push(m); moved('push'); continue; }
      return;
    }
  }
  stage.addEventListener('pointerdown', (e) => {
    if (screen !== 'game' || !G || G.won) return;
    e.preventDefault(); actx();
    const xy = evXY(e), c = board.cellAt(xy[0], xy[1], 0.62);
    if (c < 0) return;
    const ix = board.path.indexOf(c);
    if (ix >= 0) {
      if (ix < board.path.length - 1) { board.cut(ix + 1); moved('back'); }
      G.drag = true;
    } else if (board.canGo(c)) { board.push(c); moved('push'); G.drag = true; }
    else if (board.path.length === 1) { board.cut(0); stepN = 0; board.push(c); moved('push'); G.drag = true; }
    else { board.bad = 0.7; Sfx.tap(); G.drag = true; }
    try { stage.setPointerCapture(e.pointerId); } catch (er) {}
  });
  stage.addEventListener('pointermove', (e) => {
    if (!G || !G.drag || G.won || screen !== 'game') return;
    const xy = evXY(e), c = board.cellAt(xy[0], xy[1], 0.4);
    if (c >= 0) goToward(c);
  });
  const up = () => { if (G) G.drag = false; };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

  function undo() {
    if (!G || G.won || board.path.length < 1) return;
    board.cut(board.path.length - 1); moved('back');
  }
  $('undoBtn').addEventListener('click', () => { actx(); undo(); });
  function hint() {
    if (!G || G.won) return;
    if (board.hint) return;
    if (save.hints <= 0 && save.coins < HINT_COST) { toast(TX('Yeterli altın yok. Bölüm bitirerek altın kazan.', 'Not enough coins. Finish levels to earn coins.')); Sfx.tap(); return; }
    const L = board.L;
    const P = board.path;
    let sol = null;
    for (let k = P.length, t = 0; k >= 1 && t < 6 && !sol; k--, t++) {
      const r = TC.solveFrom(L, P.slice(0, k));
      if (r) { sol = r; if (k < P.length) { board.cut(k); stepN = k; } }
    }
    if (!sol) {
      const a = L.sol, b = L.sol.slice().reverse();
      const lcp = (q) => { let k = 0; while (k < P.length && P[k] === q[k]) k++; return k; };
      const ka = lcp(a), kb = lcp(b), k = Math.max(ka, kb);
      sol = ka >= kb ? a : b;
      board.cut(k); stepN = k;
    }
    const next = sol.slice(board.path.length, board.path.length + 3);
    if (!next.length) return;
    if (save.hints > 0) save.hints--; else { save.coins -= HINT_COST; coinsUI(); }
    G.hints++; store();
    board.hint = { cells: next, t: 0 };
    Sfx.hint(); say('ipucu', 'ipucu aldı'); hud();
  }
  $('hintBtn').addEventListener('click', () => { actx(); hint(); });
  function restart() { $('winOv').hidden = true; if (G.def.kind === 'lv') openLevel(G.def.i); else openDaily(); }
  $('restartBtn').addEventListener('click', () => {
    actx(); Sfx.tap();
    if (!G || G.won) return;
    board.cut(0); stepN = 0; hud();
  });

  function winSeq() {
    G.winAt = null;
    confetti(board);
    setTimeout(finish, 1100);
  }
  function starsN() { return G.hints === 0 ? 3 : G.hints === 1 ? 2 : 1; }
  function finish() {
    if (!G || screen !== 'game') return;
    const s = starsN(), d = G.def;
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
        const yd = dstr(y);
        D.streak = D.last === yd ? D.streak + 1 : 1; D.last = d.d; D.d = d.d; D.done = true;
        coin = 40 + Math.min(10, D.streak) * 5;
      }
      say('bitti', 'bölüm bitti'); say('gunluk/bitti', 'günün bulmacası bitti');
      $('winTitle').textContent = TX('Günün bulmacası tamam!', 'Daily puzzle done!');
      $('winNext').hidden = false; $('winNext').firstChild.textContent = TX('Bölümlere devam', 'Back to levels');
    }
    save.coins += coin; store(); coinsUI();
    Array.prototype.forEach.call($('winStars').children, (im, j) => { im.classList.remove('on'); void im.offsetWidth; im.classList.toggle('on', j < s); });
    const dz = tenths(), p = Math.min(99, G.hints + 1);
    $('winBlocks').textContent = board.n; $('winMiss').textContent = G.hints; $('winTime').textContent = clock(dz);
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
  for (const b of document.querySelectorAll('.back')) b.addEventListener('click', () => { Sfx.tap(); show(screen === 'game' && G && G.def.kind === 'lv' ? 'levels' : 'home'); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      for (const id of ['winOv', 'setOv', 'helpOv']) $(id).hidden = true;
      if (screen !== 'home') show(screen === 'game' && G && G.def.kind === 'lv' ? 'levels' : 'home');
    }
    if ((e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') && screen === 'game' && !ovOpen()) undo();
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
    const cs = 44, ox = 62, oy = 16, pts = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [2, 1], [1, 1], [0, 1]], drawn = 5;
    c.fillStyle = '#1e2547'; rrect(c, ox - 14, oy - 8, cs * 4 + 28, cs * 2 + 16, 18); c.fill();
    const P = (k) => [ox + (pts[k][0] + 0.5) * cs, oy + (pts[k][1] + 0.5) * cs];
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 12;
    for (let k = 1; k < drawn; k++) { c.strokeStyle = 'hsl(' + (100 + k * 16) + ',95%,58%)'; c.beginPath(); c.moveTo(P(k - 1)[0], P(k - 1)[1]); c.lineTo(P(k)[0], P(k)[1]); c.stroke(); }
    c.save(); c.setLineDash([5, 7]); c.strokeStyle = 'rgba(255,224,102,.9)'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(P(drawn - 1)[0], P(drawn - 1)[1]); for (let k = drawn; k < pts.length; k++) c.lineTo(P(k)[0], P(k)[1]); c.stroke(); c.restore();
    for (let k = 0; k < pts.length; k++) {
      const p = P(k);
      c.fillStyle = k < drawn ? 'hsl(' + (100 + Math.max(1, k) * 16) + ',95%,58%)' : '#fff'; c.beginPath(); c.arc(p[0], p[1], 8.5, 0, 7); c.fill();
      if (k < drawn) { c.fillStyle = '#fff'; c.beginPath(); c.arc(p[0], p[1], 3.6, 0, 7); c.fill(); }
    }
    c.strokeStyle = '#ffd43b'; c.lineWidth = 3.5; c.beginPath(); c.arc(P(0)[0], P(0)[1], 15, 0, 7); c.stroke();
    const f = P(drawn - 1);
    c.save(); c.translate(f[0] + 8, f[1] + 10); c.fillStyle = '#ffe3c2'; c.strokeStyle = '#1e2547'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-4, 12, 4, 30); c.lineTo(26, 30); c.quadraticCurveTo(30, 16, 20, 10); c.lineTo(8, 8); c.lineTo(6, -2); c.quadraticCurveTo(3, -6, 0, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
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
        el.innerHTML = open ? '<b>' + (i + 1) + '</b><span class="mini">' + [0, 1, 2].map((j) => '<img src="../pocket-tilt/img/ic-star.webp" alt="" class="' + (j < s ? 'on' : '') + '">').join('') + '</span>'
          : '<b>' + (i + 1) + '</b><span class="lk"><img src="../pocket-tilt/img/b-lock.webp" alt=""></span>';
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
    const ids = LEVELS.slice(ti * GROUP, (ti + 1) * GROUP).map((L) => L.id), dk = 'tc-gunluk-' + today().replace(/-/g, '');
    let res;
    try { res = await Promise.all([dk].concat(ids.map((id) => 'tc-' + id)).map((b) => LB.tumListe(b))); }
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
      row.setAttribute('aria-label', label + ': ' + top.n + ', ' + hintTx(top.p, EN) + ', ' + RidsSiralama.sure(top.d));
      row.innerHTML = '<b class="recNo' + (wide ? ' wide' : '') + '" style="--c1:' + th.g[1] + ';--c2:' + th.g[2] + '">' + label + '</b>' +
        '<span class="recWho"><span class="recName"><i>🥇</i>' + esc(top.n) + '</span>' + (mine ? '<small>' + TX('Sen', 'You') + ': ' + r + '. · ' + hintTx(mine.p, EN) + ' · ' + RidsSiralama.sure(mine.d) + '</small>' : '') + '</span>' +
        '<span class="recT">' + RidsSiralama.sure(top.d) + '<small>' + hintTx(top.p, EN) + '</small></span>';
      row.addEventListener('click', () => { Sfx.tap(); LB.ac(bid, 'tum'); });
      box.appendChild(row);
    };
    add(res[0], dk, TX('Günün', 'Daily'), true);
    ids.forEach((id, k) => add(res[k + 1], 'tc-' + id, String(id)));
    list.innerHTML = '';
    if (n) list.appendChild(box); else list.innerHTML = '<p class="recNone">' + TX('Bu bölümleri henüz kimse sıralamaya girerek bitirmedi.', 'Nobody has finished these levels on the leaderboard yet.') + '</p>';
  }

  let dm = null, demoN = 0;
  function startDemo() {
    const sz = [[5, 6, 19], [6, 6, 22], [5, 5, 16], [6, 7, 25]][demoN % 4];
    const L = TC.gen({ W: sz[0], H: sz[1], n: sz[2] }, 4242 + demoN * 131);
    demoN++;
    demo.resize(); demo.load(L);
    dm = { wait: 0.9, end: 0, cf: false };
  }
  function demoFrame(t, dt) {
    if (!dm) return;
    demo.step(dt);
    if (demo.path.length < demo.n) {
      dm.wait -= dt;
      if (dm.wait <= 0) { demo.push(demo.L.sol[demo.path.length]); dm.wait = 0.16 + Math.random() * 0.08; if (demo.path.length === demo.n) demo.win = 0; }
    } else {
      dm.end += dt;
      if (dm.end > 0.5 && !dm.cf) { dm.cf = true; confetti(demo); }
      if (dm.end > 2.8) startDemo();
    }
    demo.draw(t);
  }

  function fit() {
    if (screen === 'game') { const tp = $('tip'); board.padTop = G && !tp.hidden ? tp.offsetHeight + 14 : 0; board.resize(); }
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
    if (G.started && !G.won && !ovOpen()) G.tm += dt;
    board.step(dt);
    if (G.won && G.winAt && now >= G.winAt) winSeq();
    if (tipT > 0) { tipT -= dt; if (tipT <= 0) showTip(''); }
    board.draw(t);
  }

  window.__tc = {
    open: (i) => openLevel(i), daily: () => openDaily(), get B() { return board; }, get G() { return G; },
    xy: (c) => { const r = board.cv.getBoundingClientRect(); return [r.left + board.px(c), r.top + board.py(c)]; },
  };
  show('home');
  requestAnimationFrame(frame);
})();
