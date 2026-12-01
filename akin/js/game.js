'use strict';
(function () {
  const $ = (id) => document.getElementById(id);
  const { W, H, DT, CAN_Y, BASE_Y } = AK;
  const LEVELS = window.AK_LEVELS;
  const INK = '#1e2547';
  const GROUPS = [['Çayır', 0, 8], ['Kanyon', 8, 16], ['Buzul', 16, 24]];
  const THEMES = [
    { g1: '#8fd16b', g2: '#76c257', stripe: 'rgba(255,255,255,.07)', dot: 'rgba(40,90,20,.10)', wall: '#a7a29a', wallD: '#7f7a72' },
    { g1: '#f0c987', g2: '#e3b36c', stripe: 'rgba(255,255,255,.08)', dot: 'rgba(120,70,20,.12)', wall: '#c08a5a', wallD: '#8f5f37' },
    { g1: '#e7f2fb', g2: '#cfe3f3', stripe: 'rgba(255,255,255,.35)', dot: 'rgba(60,100,150,.10)', wall: '#9fb3c8', wallD: '#6f8297' },
  ];
  const UPS = [
    { id: 'rate', name: 'Hızlı top', desc: 'Top daha sık asker atar', icon: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>' },
    { id: 'giant', name: 'Güçlü dev', desc: 'Dev daha çabuk dolar ve daha dayanıklı olur', icon: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>' },
    { id: 'wall', name: 'Kalın sur', desc: 'Surun 2 can daha fazla dayanır', icon: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>' },
  ];
  const COST = [40, 90, 160, 260, 400];

  const SAVE_KEY = 'akin_v1';
  let save = { lv: {}, coins: 0, up: { rate: 0, giant: 0, wall: 0 }, sfx: true, help: false, best: 0 };
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && typeof s === 'object') { save = Object.assign(save, s); save.up = Object.assign({ rate: 0, giant: 0, wall: 0 }, s.up || {}); } } catch (e) {}
  const store = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };
  const say = (olay, ad) => { if (window.rgSay) window.rgSay(olay, ad); };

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
  function noise(dur, vol, freq, delay) {
    const a = actx(); if (!a || !noiseBuf) return;
    const t = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(freq || 1200, t); f.frequency.exponentialRampToValueAtTime(80, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }
  const lastS = {};
  const gap = (k, ms) => { const n = performance.now(); if (lastS[k] && n - lastS[k] < ms) return false; lastS[k] = n; return true; };
  const Sfx = {
    tap: () => tone(660, 520, 0.06, 0.08, 'triangle'),
    shot: () => { if (gap('shot', 70)) tone(520 + Math.random() * 60, 260, 0.05, 0.035, 'triangle'); },
    gate: (n) => { if (gap('gate', 55)) tone(500 + Math.min(n, 6) * 90, 900 + Math.min(n, 6) * 120, 0.07, 0.05, 'sine'); },
    pop: (big) => { if (gap('pop', 45)) { tone(big ? 160 : 300 + Math.random() * 120, 90, big ? 0.14 : 0.06, big ? 0.12 : 0.05, 'triangle'); } },
    fort: () => { if (gap('fort', 70)) { noise(0.12, 0.12, 700); tone(140, 70, 0.12, 0.08, 'sine'); } },
    base: () => { noise(0.3, 0.25, 500); tone(110, 50, 0.3, 0.2, 'sine'); },
    giant: () => { tone(120, 240, 0.35, 0.16, 'sawtooth'); tone(240, 480, 0.3, 0.06, 'triangle', 0.05); },
    launch: () => { tone(300, 900, 0.5, 0.05, 'sine'); },
    boom: () => { noise(0.5, 0.35, 1800); tone(90, 40, 0.4, 0.25, 'sine'); },
    poof: () => { if (gap('poof', 60)) tone(400, 200, 0.06, 0.04, 'square'); },
    buy: () => { [660, 880, 1320].forEach((f, i) => tone(f, f, 0.12, 0.08, 'triangle', i * 0.06)); },
    win: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.24, 0.1, 'triangle', 0.1 + i * 0.1)); },
    lose: () => { [392, 330, 262].forEach((f, i) => tone(f, f * 0.97, 0.3, 0.1, 'triangle', i * 0.16)); },
    crumble: () => { for (let i = 0; i < 5; i++) noise(0.35, 0.22, 900 - i * 120, i * 0.12); },
  };

  let screen = 'home';
  function show(id) {
    for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id);
    screen = id;
    if (id === 'home') { startDemo(); updatePlay(); }
    if (id === 'levels') drawLevels();
    if (id === 'shop') drawShop();
    coinsUI();
    requestAnimationFrame(fit);
  }
  let toastT = 0;
  function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 2200); }
  function coinsUI() { for (const e of document.querySelectorAll('.coinN')) e.textContent = save.coins; }

  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function outline(c, k, m) { c.lineWidth = Math.max(1.2, k * (m || 0.05)); c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
  const themeOf = (i) => THEMES[Math.min(THEMES.length - 1, Math.floor(i / 8))];

  function drawGround(c, k, th, t) {
    const Wp = W * k, Hp = H * k;
    const g = c.createLinearGradient(0, 0, 0, Hp); g.addColorStop(0, th.g2); g.addColorStop(0.5, th.g1); g.addColorStop(1, th.g2);
    c.fillStyle = g; c.fillRect(0, 0, Wp, Hp);
    c.fillStyle = th.stripe;
    for (let i = 0; i < 9; i += 2) c.fillRect(i * k, 0, k, Hp);
    c.fillStyle = th.dot;
    for (let y = 0.6; y < H; y += 1.1) for (let x = (Math.floor(y * 3) % 2) * 0.55 + 0.3; x < W; x += 1.1) { c.beginPath(); c.arc(x * k, y * k, k * 0.04, 0, 7); c.fill(); }
  }

  function drawFort(c, k, S, th, t) {
    const f = S.fort, q = f.hp / f.max;
    const sh = S.t - f.hitT < 0.12 ? Math.sin(S.t * 90) * k * 0.05 : 0;
    const x0 = (f.x - f.w / 2) * k + sh, w = f.w * k, top = 0.55 * k, bot = 2.15 * k;
    c.save();
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(f.x * k, bot + k * 0.08, w * 0.62, k * 0.22, 0, 0, 7); c.fill();
    rr(c, x0, top, w, bot - top, k * 0.1); c.fillStyle = '#d9cdb8'; c.fill(); outline(c, k);
    c.strokeStyle = 'rgba(80,60,40,.22)'; c.lineWidth = Math.max(1, k * 0.025); c.beginPath();
    for (let yy = top + k * 0.35; yy < bot - k * 0.1; yy += k * 0.35) { c.moveTo(x0 + 3, yy); c.lineTo(x0 + w - 3, yy); }
    c.stroke();
    const n = Math.max(3, Math.round(f.w / 0.45)), cw = w / (n * 2 - 1);
    for (let i = 0; i < n; i++) { rr(c, x0 + i * cw * 2, top - k * 0.26, cw, k * 0.3, 2); c.fillStyle = '#d9cdb8'; c.fill(); outline(c, k, 0.04); }
    for (const sx of [-1, 1]) {
      const tx = f.x * k + sh + sx * (w / 2), tw = k * 0.8;
      rr(c, tx - tw / 2, top - k * 0.15, tw, bot - top + k * 0.15, k * 0.08); c.fillStyle = '#cbbda5'; c.fill(); outline(c, k);
      c.beginPath(); c.moveTo(tx - tw / 2 - k * 0.1, top - k * 0.12); c.lineTo(tx, top - k * 0.75); c.lineTo(tx + tw / 2 + k * 0.1, top - k * 0.12); c.closePath(); c.fillStyle = '#e8463a'; c.fill(); outline(c, k);
      rr(c, tx - k * 0.1, top + k * 0.25, k * 0.2, k * 0.32, k * 0.1); c.fillStyle = '#3b3f5c'; c.fill();
    }
    const dw = Math.min(w * 0.36, k * 1.0);
    c.beginPath(); c.moveTo(f.x * k + sh - dw / 2, bot); c.lineTo(f.x * k + sh - dw / 2, bot - k * 0.55); c.arc(f.x * k + sh, bot - k * 0.55, dw / 2, Math.PI, 0); c.lineTo(f.x * k + sh + dw / 2, bot); c.closePath();
    c.fillStyle = '#5c3b22'; c.fill(); outline(c, k, 0.04);
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = Math.max(1, k * 0.03); c.beginPath();
    for (let i = 1; i < 4; i++) { const xx = f.x * k + sh - dw / 2 + dw * i / 4; c.moveTo(xx, bot - k * 0.05); c.lineTo(xx, bot - k * 0.8); } c.stroke();
    if (q < 0.66) { c.strokeStyle = 'rgba(40,30,20,.6)'; c.lineWidth = Math.max(1.2, k * 0.035); c.beginPath(); c.moveTo(x0 + w * 0.22, top + k * 0.1); c.lineTo(x0 + w * 0.3, top + k * 0.5); c.lineTo(x0 + w * 0.24, top + k * 0.8); c.stroke(); }
    if (q < 0.33) { c.beginPath(); c.moveTo(x0 + w * 0.75, top + k * 0.05); c.lineTo(x0 + w * 0.68, top + k * 0.45); c.lineTo(x0 + w * 0.78, top + k * 0.9); c.lineTo(x0 + w * 0.72, top + k * 1.2); c.stroke(); }
    const fl = Math.sin(t * 6) * k * 0.05;
    c.strokeStyle = INK; c.lineWidth = Math.max(1.2, k * 0.035); c.beginPath(); c.moveTo(f.x * k + sh, top - k * 0.2); c.lineTo(f.x * k + sh, top - k * 0.95); c.stroke();
    c.beginPath(); c.moveTo(f.x * k + sh, top - k * 0.95); c.quadraticCurveTo(f.x * k + sh + k * 0.3, top - k * 0.85 + fl, f.x * k + sh + k * 0.55, top - k * 0.8); c.lineTo(f.x * k + sh, top - k * 0.62); c.closePath(); c.fillStyle = '#e8463a'; c.fill(); outline(c, k, 0.03);
    const bw = Math.min(w + k * 0.6, k * 3.4), bx = f.x * k - bw / 2, by = bot + k * 0.18;
    rr(c, bx, by, bw, k * 0.26, k * 0.13); c.fillStyle = 'rgba(30,37,71,.55)'; c.fill();
    rr(c, bx + 2, by + 2, Math.max(0, (bw - 4) * q), k * 0.26 - 4, k * 0.11); c.fillStyle = '#ff6b6b'; c.fill();
    rr(c, bx, by, bw, k * 0.26, k * 0.13); outline(c, k, 0.035);
    c.font = `800 ${Math.round(k * 0.36)}px 'Baloo 2', system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = Math.max(2, k * 0.08); c.strokeStyle = INK; c.strokeText(Math.ceil(f.hp), f.x * k, by + k * 0.15); c.fillStyle = '#fff'; c.fillText(Math.ceil(f.hp), f.x * k, by + k * 0.15);
    c.restore();
  }

  function drawBase(c, k, S, t, pressing) {
    const y0 = BASE_Y * k, Wp = W * k;
    const hit = S.t - S.baseHitT < 0.3 ? 1 - (S.t - S.baseHitT) / 0.3 : 0;
    c.fillStyle = '#4c6ef5'; c.fillRect(0, y0, Wp, H * k - y0);
    c.fillStyle = '#3b5bdb'; for (let x = 0; x < W; x += 0.9) rr(c, x * k + 2, y0 + k * 0.25, k * 0.86, k * 0.3, 3), c.fill();
    const n = 12, cw = Wp / (n * 2 - 1);
    for (let i = 0; i < n; i++) { rr(c, i * cw * 2, y0 - k * 0.2, cw, k * 0.26, 2); c.fillStyle = '#5c7cfa'; c.fill(); outline(c, k, 0.035); }
    c.beginPath(); c.moveTo(0, y0); c.lineTo(Wp, y0); outline(c, k, 0.04);
    if (hit) { c.fillStyle = `rgba(255,60,60,${hit * 0.45})`; c.fillRect(0, y0 - k * 0.25, Wp, H * k - y0 + k * 0.25); }
    const q = S.charge / S.chargeMax, bx = 0.8 * k, bw = (W - 1.6) * k, by = (H - 0.33) * k;
    rr(c, bx, by, bw, k * 0.2, k * 0.1); c.fillStyle = 'rgba(20,30,80,.55)'; c.fill();
    rr(c, bx + 2, by + 2, Math.max(0, (bw - 4) * q), k * 0.2 - 4, k * 0.08); c.fillStyle = q > 0.97 ? '#ffe066' : '#ffd43b'; c.fill();
    rr(c, bx, by, bw, k * 0.2, k * 0.1); outline(c, k, 0.03);
    c.font = `800 ${Math.round(k * 0.26)}px 'Baloo 2', system-ui, sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.lineWidth = Math.max(2, k * 0.06); c.strokeStyle = INK; c.strokeText('DEV', bx + k * 0.1, by - k * 0.16); c.fillStyle = '#ffe066'; c.fillText('DEV', bx + k * 0.1, by - k * 0.16);
  }

  function drawCannon(c, k, S, t, recoil) {
    const x = S.cx * k, y = CAN_Y * k, r = recoil * k * 0.12;
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, k * 0.5, k * 0.6, k * 0.16, 0, 0, 7); c.fill();
    rr(c, -k * 0.2, -k * 0.85 + r, k * 0.4, k * 0.95, k * 0.12); c.fillStyle = '#4dabf7'; c.fill(); outline(c, k);
    rr(c, -k * 0.27, -k * 0.95 + r, k * 0.54, k * 0.24, k * 0.1); c.fillStyle = '#339af0'; c.fill(); outline(c, k);
    c.fillStyle = 'rgba(255,255,255,.45)'; rr(c, -k * 0.12, -k * 0.7 + r, k * 0.07, k * 0.55, 3); c.fill();
    rr(c, -k * 0.55, -k * 0.05, k * 1.1, k * 0.42, k * 0.16); c.fillStyle = '#1c7ed6'; c.fill(); outline(c, k);
    for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * k * 0.42, k * 0.35, k * 0.19, 0, 7); c.fillStyle = '#8f5427'; c.fill(); outline(c, k, 0.04); c.beginPath(); c.arc(sx * k * 0.42, k * 0.35, k * 0.06, 0, 7); c.fillStyle = INK; c.fill(); }
    if (S.charge >= S.chargeMax - 1) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 12); c.beginPath(); c.arc(0, -k * 0.4, k * 0.75, 0, 7); c.strokeStyle = '#ffd43b'; c.lineWidth = k * 0.08; c.stroke(); c.globalAlpha = 1; }
    c.restore();
  }

  function gateLabel(g) { return g.op === 'x' ? '×' + g.n : g.op === '+' ? '+' + g.n : '÷' + g.n; }
  function drawGates(c, k, S, t) {
    for (const g of S.gates) {
      const good = g.op !== '/';
      if (g.mx) { c.setLineDash([k * 0.15, k * 0.12]); c.strokeStyle = 'rgba(30,37,71,.25)'; c.lineWidth = Math.max(1, k * 0.04); c.beginPath(); c.moveTo((g.x - g.mx - g.w / 2) * k, g.y * k); c.lineTo((g.x + g.mx + g.w / 2) * k, g.y * k); c.stroke(); c.setLineDash([]); }
      const x = g.cx * k, y = g.y * k, w = g.w * k, h = k * 0.52, fl = Math.max(0, 1 - (S.t - g.flash) / 0.15);
      const col = good ? [64, 192, 87] : [250, 82, 82];
      rr(c, x - w / 2, y - h / 2, w, h, k * 0.08);
      c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${0.42 + fl * 0.35})`; c.fill();
      c.lineWidth = Math.max(1.5, k * 0.04); c.strokeStyle = good ? '#2b8a3e' : '#c92a2a'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, x - w / 2 + k * 0.1, y - h / 2 + k * 0.06, w - k * 0.2, k * 0.06, 2); c.fill();
      for (const sx of [-1, 1]) { rr(c, x + sx * w / 2 - k * 0.1, y - k * 0.42, k * 0.2, k * 0.84, k * 0.08); c.fillStyle = good ? '#40c057' : '#fa5252'; c.fill(); outline(c, k, 0.04); }
    }
  }
  function drawGateLabels(c, k, S) {
    for (const g of S.gates) {
      const x = g.cx * k, y = g.y * k, fl = Math.max(0, 1 - (S.t - g.flash) / 0.15);
      const fs = Math.round(k * (0.5 + fl * 0.12));
      c.font = `800 ${fs}px 'Baloo 2', system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = Math.max(2.5, k * 0.1); c.strokeStyle = INK; c.strokeText(gateLabel(g), x, y + k * 0.03); c.fillStyle = '#fff'; c.fillText(gateLabel(g), x, y + k * 0.03);
    }
  }
  function drawWalls(c, k, S, th) {
    for (const w of S.walls) {
      if (w.mx) { c.setLineDash([k * 0.15, k * 0.12]); c.strokeStyle = 'rgba(30,37,71,.25)'; c.lineWidth = Math.max(1, k * 0.04); c.beginPath(); c.moveTo((w.x - w.mx - w.w / 2) * k, w.y * k); c.lineTo((w.x + w.mx + w.w / 2) * k, w.y * k); c.stroke(); c.setLineDash([]); }
      const x = (w.cx - w.w / 2) * k, y = (w.y - w.h / 2) * k, ww = w.w * k, hh = w.h * k;
      c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, x + k * 0.05, y + k * 0.12, ww, hh, k * 0.08); c.fill();
      rr(c, x, y, ww, hh, k * 0.08); c.fillStyle = th.wall; c.fill(); outline(c, k, 0.045);
      c.strokeStyle = th.wallD; c.lineWidth = Math.max(1, k * 0.03); c.beginPath(); c.moveTo(x + 3, y + hh / 2); c.lineTo(x + ww - 3, y + hh / 2);
      for (let xx = x + k * 0.5; xx < x + ww - 4; xx += k * 0.6) { c.moveTo(xx, y + 3); c.lineTo(xx, y + hh / 2); c.moveTo(xx + k * 0.3, y + hh / 2); c.lineTo(xx + k * 0.3, y + hh - 3); }
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.3)'; rr(c, x + k * 0.08, y + k * 0.05, ww - k * 0.16, k * 0.06, 2); c.fill();
    }
  }

  function drawUnits(c, k, S, t) {
    const lw = Math.max(1, k * 0.035);
    c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath();
    for (const u of S.blue) { c.moveTo(u.x * k + u.r * k, u.y * k + u.r * k * 0.55); c.ellipse(u.x * k, u.y * k + u.r * k * 0.55, u.r * k, u.r * k * 0.45, 0, 0, 7); }
    for (const u of S.red) { c.moveTo(u.x * k + u.r * k, u.y * k + u.r * k * 0.55); c.ellipse(u.x * k, u.y * k + u.r * k * 0.55, u.r * k, u.r * k * 0.45, 0, 0, 7); }
    c.fill();
    const body = (list, col, dir) => {
      c.beginPath();
      for (const u of list) { if (u.k === 'giant' || u.k === 'brute') continue; const bob = Math.sin(t * 14 + u.born * 7) * k * 0.02; c.moveTo(u.x * k + u.r * k, u.y * k + bob); c.arc(u.x * k, u.y * k + bob, u.r * k, 0, 7); }
      c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
      c.beginPath();
      for (const u of list) { if (u.k === 'giant' || u.k === 'brute') continue; const bob = Math.sin(t * 14 + u.born * 7) * k * 0.02; const ey = u.y * k + bob + dir * u.r * k * 0.25; for (const sx of [-1, 1]) { const ex = u.x * k + sx * u.r * k * 0.38; c.moveTo(ex + u.r * k * 0.24, ey); c.arc(ex, ey, u.r * k * 0.24, 0, 7); } }
      c.fillStyle = '#fff'; c.fill();
      c.beginPath();
      for (const u of list) { if (u.k === 'giant' || u.k === 'brute') continue; const bob = Math.sin(t * 14 + u.born * 7) * k * 0.02; const ey = u.y * k + bob + dir * u.r * k * 0.34; for (const sx of [-1, 1]) { const ex = u.x * k + sx * u.r * k * 0.38; c.moveTo(ex + u.r * k * 0.12, ey); c.arc(ex, ey, u.r * k * 0.12, 0, 7); } }
      c.fillStyle = INK; c.fill();
    };
    body(S.blue, '#339af0', -1);
    body(S.red, '#fa5252', 1);
    for (const u of S.red) if (u.k === 'brute') bigUnit(c, k, u, '#e03131', '#ff8787', 1, t);
    for (const u of S.blue) if (u.k === 'giant') bigUnit(c, k, u, '#1c7ed6', '#74c0fc', -1, t);
  }
  function bigUnit(c, k, u, col, light, dir, t) {
    const x = u.x * k, y = u.y * k + Math.sin(t * 8 + u.born) * k * 0.03, r = u.r * k;
    if (dir > 0) for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(x + sx * r * 0.45, y - r * 0.75); c.lineTo(x + sx * r * 0.95, y - r * 1.25); c.lineTo(x + sx * r * 0.85, y - r * 0.55); c.closePath(); c.fillStyle = '#fff4e6'; c.fill(); outline(c, k, 0.035); }
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); outline(c, k, 0.05);
    c.beginPath(); c.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, 7); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
    if (dir < 0) { c.beginPath(); c.moveTo(x - r * 0.6, y - r * 0.6); c.lineTo(x - r * 0.35, y - r * 1.15); c.lineTo(x, y - r * 0.75); c.lineTo(x + r * 0.35, y - r * 1.15); c.lineTo(x + r * 0.6, y - r * 0.6); c.closePath(); c.fillStyle = '#ffd43b'; c.fill(); outline(c, k, 0.035); }
    const ey = y + dir * r * 0.2;
    for (const sx of [-1, 1]) { c.beginPath(); c.arc(x + sx * r * 0.36, ey, r * 0.2, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(x + sx * r * 0.36, ey + dir * r * 0.07, r * 0.1, 0, 7); c.fillStyle = INK; c.fill(); }
    c.strokeStyle = INK; c.lineWidth = Math.max(1.2, k * 0.035); c.beginPath(); c.moveTo(x - r * 0.6, ey - dir * r * 0.28); c.lineTo(x - r * 0.15, ey - dir * r * 0.12); c.moveTo(x + r * 0.6, ey - dir * r * 0.28); c.lineTo(x + r * 0.15, ey - dir * r * 0.12); c.stroke();
    if (u.hp < u.max) { const bw = r * 1.8; rr(c, x - bw / 2, y - r - k * 0.28, bw, k * 0.12, 3); c.fillStyle = 'rgba(30,37,71,.6)'; c.fill(); rr(c, x - bw / 2 + 1, y - r - k * 0.28 + 1, (bw - 2) * u.hp / u.max, k * 0.12 - 2, 2); c.fillStyle = light; c.fill(); }
  }

  function drawBombs(c, k, S, t) {
    for (const b of S.bombs) {
      const p = Math.min(1, (S.t - b.t0) / (b.land - b.t0));
      c.save(); c.translate(b.x * k, b.y * k);
      c.beginPath(); c.arc(0, 0, b.r * k, 0, 7); c.fillStyle = `rgba(250,82,82,${0.12 + p * 0.25})`; c.fill();
      c.setLineDash([k * 0.16, k * 0.1]); c.lineDashOffset = -t * k * 0.8; c.strokeStyle = '#e03131'; c.lineWidth = Math.max(1.5, k * 0.05); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.arc(0, 0, b.r * k * p, 0, 7); c.strokeStyle = 'rgba(224,49,49,.6)'; c.lineWidth = Math.max(1, k * 0.03); c.stroke();
      c.restore();
      const fx = S.fort.x, fy = 1.0, x = fx + (b.x - fx) * p, y = fy + (b.y - fy) * p - Math.sin(Math.PI * p) * 2.2, s = 0.22 + Math.sin(Math.PI * p) * 0.1;
      c.beginPath(); c.arc(x * k, y * k, s * k, 0, 7); c.fillStyle = '#343a40'; c.fill(); outline(c, k, 0.04);
      c.beginPath(); c.arc(x * k - s * k * 0.3, y * k - s * k * 0.3, s * k * 0.3, 0, 7); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
      c.fillStyle = Math.sin(t * 30) > 0 ? '#ffd43b' : '#ff922b'; c.beginPath(); c.arc(x * k + s * k * 0.5, y * k - s * k * 0.8, k * 0.07, 0, 7); c.fill();
    }
  }

  let parts = [], texts = [], shake = 0;
  function burst(x, y, col, n, sp, life, size) {
    for (let i = 0; i < n && parts.length < 420; i++) {
      const a = Math.random() * 6.283, v = sp * (0.4 + Math.random() * 0.8);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.3, life, max: life, col, r: size * (0.6 + Math.random() * 0.6) });
    }
  }
  function floatText(x, y, txt, col, size) { if (texts.length < 30) texts.push({ x, y, txt, col, life: 0.9, size: size || 0.42 }); }
  function drawFx(c, k, dt) {
    for (const p of parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 9 * dt; p.vx *= 0.97; }
    parts = parts.filter((p) => p.life > 0);
    for (const p of parts) { c.globalAlpha = Math.min(1, p.life / p.max * 1.6); c.fillStyle = p.col; c.beginPath(); c.arc(p.x * k, p.y * k, p.r * k, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    texts = texts.filter((x) => (x.life -= dt) > 0);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const x of texts) {
      const a = Math.min(1, x.life * 2.5), yy = (x.y - (0.9 - x.life) * 1.2) * k, sc = 1 + Math.max(0, x.life - 0.7) * 2;
      c.globalAlpha = a; c.font = `800 ${Math.round(k * x.size * sc)}px 'Baloo 2', system-ui, sans-serif`;
      c.lineWidth = Math.max(2.5, k * 0.09); c.strokeStyle = INK; c.strokeText(x.txt, x.x * k, yy); c.fillStyle = x.col; c.fillText(x.txt, x.x * k, yy);
    }
    c.globalAlpha = 1;
  }

  function drawHand(c, k, t) {
    const p = (Math.sin(t * 2.2) + 1) / 2, x = (2.2 + p * 4.6) * k, y = 12.2 * k;
    c.save(); c.globalAlpha = 0.9;
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = k * 0.08; c.lineCap = 'round'; c.setLineDash([k * 0.12, k * 0.14]);
    c.beginPath(); c.moveTo(2 * k, y + k * 0.6); c.lineTo(7 * k, y + k * 0.6); c.stroke(); c.setLineDash([]);
    c.translate(x, y);
    c.beginPath(); c.arc(0, 0, k * 0.45, 0, 7); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill();
    rr(c, -k * 0.16, -k * 0.55, k * 0.32, k * 0.9, k * 0.16); c.fillStyle = '#ffe8cc'; c.fill(); outline(c, k, 0.04);
    rr(c, -k * 0.34, k * 0.05, k * 0.68, k * 0.62, k * 0.22); c.fillStyle = '#ffe8cc'; c.fill(); outline(c, k, 0.04);
    c.restore();
    c.font = `800 ${Math.round(k * 0.44)}px 'Baloo 2', system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = Math.max(3, k * 0.11); c.strokeStyle = INK; c.strokeText('Basılı tut ve kaydır', W / 2 * k, 13.65 * k); c.fillStyle = '#fff'; c.fillText('Basılı tut ve kaydır', W / 2 * k, 13.65 * k);
  }

  function drawScene(c, k, S, opt) {
    const th = opt.theme, t = opt.t;
    drawGround(c, k, th, t);
    drawWalls(c, k, S, th);
    drawGates(c, k, S, t);
    drawFort(c, k, S, th, t);
    drawUnits(c, k, S, t);
    drawGateLabels(c, k, S);
    drawBombs(c, k, S, t);
    drawBase(c, k, S, t);
    drawCannon(c, k, S, t, opt.recoil || 0);
  }

  function handleEvents(S, live) {
    for (const e of S.ev) {
      switch (e.k) {
        case 'shot': if (live) { Sfx.shot(); recoil = 1; } break;
        case 'gate': if (live) Sfx.gate(e.n); break;
        case 'pop': burst(e.x, e.y, e.dead ? '#fa5252' : '#339af0', e.big ? 6 : 2, e.big ? 3 : 2, 0.35, e.big ? 0.09 : 0.06); if (live) Sfx.pop(e.big); break;
        case 'poof': burst(e.x, e.y, '#adb5bd', 2, 1.5, 0.3, 0.06); if (live) Sfx.poof(); break;
        case 'fort': dmgAcc += e.n; burst(e.x, e.y, '#d9cdb8', 2, 2.5, 0.4, 0.07); if (live) Sfx.fort(); break;
        case 'base': burst(e.x, e.y, '#fa5252', 10, 3.5, 0.5, 0.09); floatText(e.x, e.y - 0.5, '-' + (S.hpMax ? 1 : 1), '#ff6b6b', 0.5); if (live) { shake = 0.3; Sfx.base(); heartHit(); try { if (navigator.vibrate) navigator.vibrate(25); } catch (er) {} } break;
        case 'giant': floatText(e.x, e.y - 0.7, 'DEV!', '#ffd43b', 0.6); if (live) Sfx.giant(); break;
        case 'launch': if (live) Sfx.launch(); break;
        case 'boom': burst(e.x, e.y, '#ff922b', 16, 5, 0.5, 0.11); burst(e.x, e.y, '#495057', 10, 3, 0.7, 0.13); if (live) { shake = Math.max(shake, 0.25); Sfx.boom(); } break;
        case 'win': if (live) Sfx.crumble(); burst(S.fort.x, 1.3, '#d9cdb8', 40, 6, 1.1, 0.16); burst(S.fort.x, 1.3, '#e8463a', 20, 5, 1, 0.12); shake = 0.5; break;
        case 'lose': break;
      }
    }
    S.ev.length = 0;
  }
  let dmgAcc = 0, dmgT = 0, recoil = 0;
  function heartHit() { const h = $('heart'); h.classList.remove('hit'); void h.offsetWidth; h.classList.add('hit'); }

  let L = null, li = 0, run = null, S = null, state = 'ready', acc = 0, lastT = 0, animT = 0, overT = 0, tipT = 0;
  let k = 30, dpr = 1, cv = $('board'), cx = cv.getContext('2d');
  let press = false, ptrX = W / 2;
  const done = (i) => !!(save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s);
  const unlocked = (i) => i === 0 || done(i - 1);

  function begin(lv, title, goal, tip) {
    L = lv;
    const seed = (Math.random() * 1e9) | 0;
    S = AK.create(L, seed, save.up);
    state = 'ready'; acc = 0; overT = 0; parts = []; texts = []; shake = 0; press = false; dmgAcc = 0;
    $('lvName').textContent = title;
    $('lvGoal').textContent = L.boss ? 'Patron: bombalardan kaç' : goal;
    $('hpN').textContent = S.hp;
    show('game');
    showTip(tip || ''); tipT = tip ? 4 : 0;
    if (!save.help) $('helpOv').hidden = false;
  }
  function openLevel(i) {
    run = null; li = i;
    begin(LEVELS[i], `${i + 1}. ${LEVELS[i].name}`, 'Kaleyi yık, surunu koru', LEVELS[i].tip);
    say('basladi', 'bölüm başladı'); say('mod/b' + L.id, 'mod: bölüm ' + L.id);
  }
  function openEndless(stage, hp, coins) {
    run = { stage, coins: coins || 0 }; li = ((stage - 1) % 3) * 8;
    begin(window.AK_GEN(stage, (Math.random() * 1e9) | 0), 'Sonsuz · ' + stage + '. kale', 'Sur dayandıkça devam et',
      stage === 1 ? 'Her kale bir öncekinden güçlü. Sur her aşamada 1 onarılır.' : '');
    if (hp != null) { S.hp = Math.min(S.hpMax, hp + 1); $('hpN').textContent = S.hp; }
    if (stage > 1) state = 'run';
    if (stage === 1) { say('basladi', 'bölüm başladı'); say('mod/sonsuz', 'mod: sonsuz akın'); }
  }
  function stageClear() {
    const coin = 6 + run.stage * 3;
    run.coins += coin; save.coins += coin; save.best = Math.max(save.best || 0, run.stage); store(); coinsUI();
    Sfx.win(); showTip(run.stage + '. kale düştü! +' + coin); tipT = 1.8;
    if (run.stage % 5 === 0) say('sonsuz/a' + run.stage, 'sonsuz aşama ' + run.stage);
  }
  function showTip(s) { const t = $('tip'); t.textContent = s; t.hidden = !s; }

  const evX = (e) => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / k; };
  $('stage').addEventListener('pointerdown', (e) => {
    if (screen !== 'game' || !S || S.over) return;
    e.preventDefault(); actx();
    press = true; ptrX = evX(e);
    try { $('stage').setPointerCapture(e.pointerId); } catch (er) {}
    if (state === 'ready') { state = 'run'; }
  });
  addEventListener('pointermove', (e) => { if (press) ptrX = evX(e); });
  const up = () => { press = false; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!$('winOv').hidden || !$('loseOv').hidden) { $('winOv').hidden = true; $('loseOv').hidden = true; show('levels'); } else if (screen === 'game') show(run ? 'home' : 'levels'); else if (screen !== 'home') show('home'); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) press = false; });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - (lastT || now)) / 1000); lastT = now; animT += dt;
    if (screen === 'home') { demoFrame(dt); return; }
    if (screen !== 'game' || !S) return;
    if (state === 'run' && !document.hidden) {
      acc += dt; let n = 0;
      while (acc >= DT && n < 6) { AK.step(S, { x: ptrX, fire: press }); handleEvents(S, true); acc -= DT; n++; }
      if (n === 6) acc = 0;
      $('hpN').textContent = S.hp;
      if (S.over) { state = 'over'; overT = 0; if (run && S.won) stageClear(); }
    }
    if (state === 'over') {
      overT += dt;
      if (run && S.won) { if (overT > 2) { press = false; openEndless(run.stage + 1, S.hp, run.coins); } }
      else if (overT > 1.3 && $('winOv').hidden && $('loseOv').hidden) finish();
    }
    if (tipT > 0) { tipT -= dt; if (tipT <= 0) showTip(''); }
    dmgT += dt;
    if (dmgAcc && dmgT > 0.25) { floatText(S.fort.x + (Math.random() - 0.5) * 1.2, 2.6, '-' + dmgAcc, '#ffe066', 0.38 + Math.min(0.3, dmgAcc / 100)); dmgAcc = 0; dmgT = 0; }
    recoil = Math.max(0, recoil - dt * 10);
    shake = Math.max(0, shake - dt);
    const th = themeOf(li);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (shake) cx.translate((Math.random() - 0.5) * shake * k * 0.5, (Math.random() - 0.5) * shake * k * 0.5);
    drawScene(cx, k, S, { theme: th, t: animT, recoil });
    drawFx(cx, k, dt);
    if (state === 'ready') drawHand(cx, k, animT);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.lineWidth = 5; cx.strokeStyle = INK; rr(cx, 2.5, 2.5, W * k - 5, H * k - 5, 20); cx.stroke();
  }

  function reward(i, s) { const base = 20 + 4 * i; return Math.round(base * (1 + 0.5 * (s - 1))); }
  function finish() {
    if (run) {
      const best = save.best || 0, q = 1 - S.fort.hp / S.fort.max;
      say('sonsuz/bitti', 'sonsuz akın bitti');
      Sfx.lose();
      $('loseTitle').textContent = 'Akın bitti';
      $('loseMsg').textContent = run.stage === 1 ? 'İlk kale dayandı. Kapıları kaçırma.' : `${run.stage - 1} kale yıktın. En iyi: ${best}`;
      $('loseBar').style.width = Math.round(q * 100) + '%';
      $('loseTxt').textContent = run.stage + '. kale %' + Math.round(q * 100) + ' yıkıldı';
      $('loseCoin').textContent = '+' + run.coins;
      $('loseLevels').firstChild.textContent = 'Ana sayfa';
      $('loseOv').hidden = false;
      coinsUI();
      return;
    }
    $('loseTitle').textContent = 'Sur yıkıldı';
    $('loseLevels').firstChild.textContent = 'Bölümler';
    if (S.won) {
      const s = AK.stars(S), rec = save.lv[L.id] || {}, first = !rec.s;
      let coin = reward(li, s); if (!first && (rec.s || 0) >= s) coin = Math.round(coin * 0.5);
      save.lv[L.id] = { s: Math.max(rec.s || 0, s) }; save.coins += coin; store();
      say('bitti', 'bölüm bitti'); say('sonuc/' + s + 'y', 'sonuç: ' + s + ' yıldız');
      if (first && ['1', '8', '16', '24'].includes(L.id)) say('ilk/' + L.id, 'ilk kez bitirdi: ' + L.id);
      Sfx.win();
      $('winTitle').textContent = L.boss ? 'Patron yenildi!' : 'Kale düştü!';
      [...$('winStars').children].forEach((im, j) => { im.classList.remove('on'); void im.offsetWidth; im.classList.toggle('on', j < s); });
      const q = S.hp / S.hpMax;
      $('goals').innerHTML = [[true, 'Kaleyi yıktın'], [q >= 0.4, 'Surun yarıdan fazlası ayakta'], [q >= 0.8, 'Sur neredeyse hiç hasar almadı']]
        .map(([ok, txt]) => `<div class="${ok ? 'ok' : ''}"><i>${ok ? '✓' : ''}</i>${txt}</div>`).join('');
      $('winCoin').textContent = '+' + coin;
      $('winNext').hidden = li >= LEVELS.length - 1;
      $('winOv').hidden = false;
    } else {
      const q = 1 - S.fort.hp / S.fort.max, coin = Math.round(reward(li, 1) * 0.4 * q);
      save.coins += coin; store();
      say('kaybetti', 'bölümü kaybetti');
      Sfx.lose();
      $('loseMsg').textContent = q > 0.75 ? 'Çok az kaldı! Kapıları kaçırma.' : q > 0.4 ? 'Kalabalığı büyüt, kırmızıların önünü kes.' : 'Güçlendir ekranından topunu geliştirebilirsin.';
      $('loseBar').style.width = Math.round(q * 100) + '%';
      $('loseTxt').textContent = 'Kale %' + Math.round(q * 100) + ' yıkıldı';
      $('loseCoin').textContent = '+' + coin;
      $('loseOv').hidden = false;
    }
    coinsUI();
  }
  $('winNext').addEventListener('click', () => { $('winOv').hidden = true; Sfx.tap(); openLevel(li + 1); });
  $('winRetry').addEventListener('click', () => { $('winOv').hidden = true; Sfx.tap(); say('tekrar', 'tekrar oynadı'); openLevel(li); });
  $('winLevels').addEventListener('click', () => { $('winOv').hidden = true; Sfx.tap(); show('levels'); });
  $('loseRetry').addEventListener('click', () => { $('loseOv').hidden = true; Sfx.tap(); say('tekrar', 'tekrar denedi'); if (run) openEndless(1); else openLevel(li); });
  $('loseShop').addEventListener('click', () => { $('loseOv').hidden = true; Sfx.tap(); shopBack = 'game'; show('shop'); });
  $('loseLevels').addEventListener('click', () => { $('loseOv').hidden = true; Sfx.tap(); show(run ? 'home' : 'levels'); });
  $('helpOk').addEventListener('click', () => { $('helpOv').hidden = true; save.help = true; store(); actx(); });
  let shopBack = 'home';
  for (const b of document.querySelectorAll('.back')) b.addEventListener('click', () => {
    Sfx.tap();
    if (screen === 'game') show(run ? 'home' : 'levels');
    else if (screen === 'shop' && shopBack === 'game') { shopBack = 'home'; if (run) openEndless(1); else openLevel(li); }
    else show('home');
  });

  function fit() {
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    if (screen === 'game') {
      const r = $('stage').getBoundingClientRect();
      k = Math.max(10, Math.min((r.width - 4) / W, (r.height - 8) / H));
      const cw = Math.round(W * k * dpr), ch = Math.round(H * k * dpr); cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    }
    if (screen === 'home') fitDemo();
  }
  addEventListener('resize', fit);

  function drawLevels() {
    const box = $('lvList'); box.innerHTML = '';
    let sum = 0; for (const lv of LEVELS) sum += (save.lv[lv.id] && save.lv[lv.id].s) || 0;
    $('starSum').textContent = sum + '/' + LEVELS.length * 3;
    const next = LEVELS.findIndex((lv, i) => !done(i));
    for (const [name, a, b] of GROUPS) {
      if (a >= LEVELS.length) continue;
      const h = document.createElement('h3'); h.className = 'wTitle'; h.textContent = name; box.appendChild(h);
      const g = document.createElement('div'); g.className = 'lvGrid'; box.appendChild(g);
      for (let i = a; i < Math.min(b, LEVELS.length); i++) {
        const s = (save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s) || 0, open = unlocked(i);
        const el = document.createElement('button'); el.type = 'button';
        el.className = 'lv' + (LEVELS[i].boss ? ' boss' : '') + (i === next && open ? ' next' : ''); el.disabled = !open;
        el.innerHTML = open ? `<b>${i + 1}</b><span class="mini">${[0, 1, 2].map((j) => `<img src="../pocket-tilt/img/ic-star.webp" alt="" class="${j < s ? 'on' : ''}">`).join('')}</span>`
          : `<b>${i + 1}</b><span class="lk"><img src="../pocket-tilt/img/b-lock.webp" alt=""></span>`;
        el.setAttribute('aria-label', `Bölüm ${i + 1}${LEVELS[i].boss ? ', patron' : ''}${open ? ', ' + s + ' yıldız' : ', kilitli'}`);
        if (open) el.addEventListener('click', () => { Sfx.tap(); openLevel(i); });
        g.appendChild(el);
      }
    }
  }

  function drawShop() {
    const box = $('shopList'); box.innerHTML = '';
    for (const u of UPS) {
      const lv = save.up[u.id] || 0, max = lv >= COST.length, cost = COST[lv];
      const el = document.createElement('div'); el.className = 'up';
      el.innerHTML = `<div class="ic"><svg viewBox="0 0 24 24">${u.icon}</svg></div><div class="tx"><b>${u.name}</b><small>${u.desc}</small><div class="pips">${COST.map((c, j) => `<i class="${j < lv ? 'on' : ''}"></i>`).join('')}</div></div>`;
      const b = document.createElement('button'); b.type = 'button';
      b.className = 'btn ' + (max ? '' : save.coins >= cost ? 'primary' : '');
      b.innerHTML = max ? '<span>Tam</span>' : `<img src="../pocket-tilt/img/b-coin.webp" alt=""><span>${cost}</span>`;
      b.disabled = max;
      b.addEventListener('click', () => {
        if (max) return;
        if (save.coins < cost) { Sfx.tap(); toast('Yeterli altın yok. Bölüm oynayarak altın kazan.'); return; }
        save.coins -= cost; save.up[u.id] = lv + 1; store(); Sfx.buy(); say('yukselt/' + u.id, 'güçlendirme: ' + u.name); drawShop(); coinsUI();
      });
      el.appendChild(b); box.appendChild(el);
    }
  }

  const DEMO = ['3', '7', '12', '6'];
  let demo = null, dk = 20, dcv = $('demo'), dcx = dcv.getContext('2d'), demoN = 0;
  function startDemo() {
    const id = DEMO[demoN++ % DEMO.length], i = Math.max(0, LEVELS.findIndex((x) => x.id === id));
    demo = { i, S: AK.create(LEVELS[i], 11 + demoN), acc: 0, end: 0, inp: { x: 4.5, fire: true }, n: 0 };
    parts = []; texts = [];
  }
  function fitDemo() {
    const r = $('demoBox').getBoundingClientRect();
    dk = Math.max(8, Math.min((r.width - 20) / W, (r.height - 24) / H));
    dcv.style.width = W * dk + 'px'; dcv.style.height = H * dk + 'px'; dcv.width = Math.round(W * dk * dpr); dcv.height = Math.round(H * dk * dpr);
    dcv.style.borderRadius = '18px'; dcv.style.boxShadow = '0 5px 0 #1e2547, 0 14px 22px rgba(0,0,0,.35)';
  }
  function demoFrame(dt) {
    if (!demo) return;
    const D = demo.S;
    if (!D.over) {
      demo.acc += dt; let n = 0;
      while (demo.acc >= DT && n < 5) { if (demo.n++ % 6 === 0) demo.inp = AK.bot(D, { noise: 0.25 }); AK.step(D, demo.inp); handleEvents(D, false); demo.acc -= DT; n++; }
    } else { demo.end += dt; if (demo.end > 2) { startDemo(); return; } }
    dcx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScene(dcx, dk, D, { theme: themeOf(demo.i), t: animT });
    drawFx(dcx, dk, dt);
    dcx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dcx.lineWidth = 4; dcx.strokeStyle = INK; rr(dcx, 2, 2, W * dk - 4, H * dk - 4, 16); dcx.stroke();
  }
  function updatePlay() {
    const next = LEVELS.findIndex((lv, i) => !done(i));
    $('playSub').textContent = next < 0 ? 'Bütün bölümler bitti' : `Bölüm ${next + 1}`;
    const open = done(4);
    $('endlessBtn').classList.toggle('teal', open); $('endlessBtn').classList.toggle('locked', !open);
    $('endSub').textContent = !open ? '5. bölümden sonra açılır' : save.best ? `En iyi: ${save.best} kale` : 'Kaç kale yıkabilirsin?';
  }
  $('endlessBtn').addEventListener('click', () => { actx(); Sfx.tap(); if (!done(4)) { toast('Sonsuz Akın 5. bölümü bitirince açılır.'); return; } openEndless(1); });
  $('playBtn').addEventListener('click', () => { actx(); Sfx.tap(); const n = LEVELS.findIndex((lv, i) => !done(i)); openLevel(n < 0 ? LEVELS.length - 1 : n); });
  $('levelsBtn').addEventListener('click', () => { actx(); Sfx.tap(); show('levels'); });
  $('shopBtn').addEventListener('click', () => { actx(); Sfx.tap(); shopBack = 'home'; show('shop'); });
  function sndIcon() { for (const b of document.querySelectorAll('.sndBtn img')) b.src = '../pocket-tilt/img/' + (save.sfx ? 'b-sound' : 'b-mute') + '.webp'; }
  for (const b of document.querySelectorAll('.sndBtn')) b.addEventListener('click', () => { save.sfx = !save.sfx; store(); sndIcon(); if (save.sfx) { actx(); Sfx.tap(); } });
  sndIcon();

  window.__ak = { open: (i) => openLevel(i), endless: (n, hp) => openEndless(n || 1, hp), get run() { return run; }, get S() { return S; }, get state() { return state; }, set press(v) { press = v; if (v && state === 'ready') state = 'run'; }, set x(v) { ptrX = v; } };
  show('home'); fit();
  requestAnimationFrame(frame);
})();
