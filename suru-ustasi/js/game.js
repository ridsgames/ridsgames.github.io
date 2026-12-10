'use strict';
(function () {
  const $ = (id) => document.getElementById(id);
  const EN = !!(window.RidsDil && RidsDil.en), TX = (tr, en) => (EN ? en : tr);
  const GY = SG.GY, CY = SG.CY, TAU = Math.PI * 2, clamp = SG.clamp, NL = SG.SPECS.length, GROUP = 10;
  const INK = '#1e2547';
  const BI = [
    { tr: 'Ova', en: 'Plains', sky: ['#5f98d2', '#f4c47a', '#ff9550'], sun: '#fff4cf', glow: '255,206,130', far: '#9a88b0', mid: '#715f86', near: '#4c3d5c', sil: '#33263c', rim: '#ffc978', gnd: ['#d9a24c', '#a86f32', '#6b4524'], water: 0, bird: '#150f1e', meta: '#5a4a80', roost: TX('Çınar', 'Plane tree') },
    { tr: 'Göl', en: 'Lake', sky: ['#566fb6', '#e58aa2', '#ffb36b'], sun: '#fff0d8', glow: '255,190,160', far: '#8676aa', mid: '#564e82', near: '#38325c', sil: '#262043', rim: '#ffb3a3', gnd: ['#eba2a6', '#9a6f9e', '#3e3a70'], water: 1, bird: '#120e24', meta: '#4a4f90', roost: TX('Sazlık', 'Reed bed') },
    { tr: 'Kapadokya', en: 'Cappadocia', sky: ['#574d9c', '#b0619c', '#ff9d6a'], sun: '#ffe6c8', glow: '255,170,130', far: '#9b6890', mid: '#764a74', near: '#55304f', sil: '#40243f', rim: '#ffb08a', gnd: ['#d69678', '#9a5e62', '#5c3448'], water: 0, bird: '#170c1e', meta: '#4a3a80', roost: TX('Güvercinlik', 'Dovecote rock') },
    { tr: 'Boğaz', en: 'Bosphorus', sky: ['#43569c', '#6a6fb0', '#f4915e'], sun: '#ffd9b8', glow: '255,160,120', far: '#3e4585', mid: '#2a3068', near: '#1c2150', sil: '#161a3a', rim: '#ffa07e', gnd: ['#6a72b0', '#2a3270', '#121638'], water: 1, bird: '#0b0c1c', meta: '#2f3a78', roost: TX('Kıyı ağacı', 'Shore tree') },
  ];
  const KITE = ['#ff4d6d', '#ffd43b', '#4dabf7', '#51cf66', '#b35af2'];
  const BAL = [['#ff6b6b', '#ffd43b'], ['#4dabf7', '#f8f9fa'], ['#b35af2', '#ff922b'], ['#51cf66', '#ffe066'], ['#ff922b', '#5c7cfa'], ['#f06595', '#f8f9fa']];
  const STAR3 = 0.85, STAR2 = 0.65;

  const SAVE_KEY = 'sigircik_v1';
  let save = { lv: {}, sfx: true, vib: true, help: false, tips: {}, daily: { d: '', done: false, streak: 0, last: '' } };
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

  let ac = null, noiseBuf = null, master = null, wing = null, kus = null, kusYuk = false;
  const KUS = [[0.12, 0.44], [0.71, 0.4], [1.26, 0.39], [1.8, 0.43], [2.38, 0.48]], KUS_SEC = [0, 0, 1, 2, 2, 3, 3, 4];
  function kusYukle(a) {
    if (kusYuk) return; kusYuk = true;
    try {
      const x = new XMLHttpRequest();
      x.open('GET', 'ses/sigircik.mp3?v=1', true); x.responseType = 'arraybuffer';
      x.onload = () => {
        if ((x.status && x.status !== 200) || !x.response) return;
        try { const p = a.decodeAudioData(x.response, (b) => { kus = b; }, () => {}); if (p && p.catch) p.catch(() => {}); } catch (e) {}
      };
      x.send();
    } catch (e) {}
  }
  function kusSes(vol) {
    const a = actx(); if (!a || !kus) return false;
    try {
      const k = KUS[KUS_SEC[Math.floor(Math.random() * KUS_SEC.length)]], s = a.createBufferSource(), g = a.createGain();
      s.buffer = kus; s.playbackRate.value = 0.82 + Math.random() * 0.3; g.gain.value = vol;
      s.connect(g); g.connect(master); s.start(a.currentTime, k[0], k[1]);
      return true;
    } catch (e) { return false; }
  }
  function actx() {
    if (!save.sfx) return null;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.2, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        kusYukle(ac);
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
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  function screech(vol) {
    const a = actx(); if (!a) return;
    const t = a.currentTime, o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), f = a.createBiquadFilter(), g = a.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(2500, t); o.frequency.exponentialRampToValueAtTime(1500, t + 0.55);
    l.type = 'sine'; l.frequency.value = 31; lg.gain.value = 140; l.connect(lg); lg.connect(o.frequency);
    f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = 1.6;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.04); g.gain.setValueAtTime(vol, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.6);
    o.connect(f); f.connect(g); g.connect(master); o.start(t); l.start(t); o.stop(t + 0.65); l.stop(t + 0.65);
  }
  function wingOn() {
    const a = actx(); if (!a || wing) return;
    try {
      const s = a.createBufferSource(), f = a.createBiquadFilter(), f2 = a.createBiquadFilter(), g = a.createGain();
      s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 560; f.Q.value = 0.7; f2.type = 'lowpass'; f2.frequency.value = 900; f2.Q.value = 0.7; g.gain.value = 0.0001;
      s.connect(f); f.connect(f2); f2.connect(g); g.connect(master); s.start();
      wing = { s, f, f2, g };
    } catch (e) { wing = null; }
  }
  function wingOff() { if (!wing) return; try { wing.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05); wing.s.stop(ac.currentTime + 0.3); } catch (e) {} wing = null; }
  function wingSet(v, fq) { if (!wing || !ac) return; const t = ac.currentTime; wing.g.gain.setTargetAtTime(Math.max(0.0001, v), t, 0.12); wing.f.frequency.setTargetAtTime(fq, t, 0.15); wing.f2.frequency.setTargetAtTime(fq * 1.6, t, 0.15); }
  let lastHit = 0;
  const Sfx = {
    tap: () => tone(660, 520, 0.06, 0.07, 'triangle'),
    chirp: () => { if (kusSes(0.013 + Math.random() * 0.013)) return; const f = 2600 + Math.random() * 2200, k = Math.random(); tone(f, f * (k < 0.5 ? 1.35 : 0.8), 0.045 + Math.random() * 0.05, 0.009 + Math.random() * 0.008, 'sine'); if (k < 0.3) tone(f * 1.1, f * 1.5, 0.04, 0.008, 'sine', 0.07); },
    join: (n) => { [2349, 2794, 3136, 3729].slice(0, 2 + Math.min(2, Math.floor(n / 4))).forEach((f, i) => tone(f, f * 1.18, 0.07, 0.035, 'sine', i * 0.055)); noise(0.18, 0.04, 1800, 3200, 0, 1.4); },
    hit: () => { const n = performance.now(); if (n - lastHit < 90) return; lastHit = n; tone(240, 90, 0.12, 0.09, 'sine'); noise(0.07, 0.05, 1300, 500, 0, 1); tone(1500, 900, 0.06, 0.02, 'square', 0.01); },
    back: () => tone(1700, 2600, 0.09, 0.03, 'triangle'),
    warn: () => screech(0.05),
    lock: () => { tone(980, 980, 0.07, 0.035, 'square'); tone(980, 980, 0.07, 0.035, 'square', 0.12); },
    dive: () => noise(0.7, 0.13, 350, 2600, 0, 0.8),
    caught: () => { tone(1300, 650, 0.13, 0.04, 'square'); noise(0.12, 0.06, 2500, 900, 0, 1.5); },
    done: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.32, 0.07, 'triangle', 0.05 + i * 0.1)); for (let i = 0; i < 6; i++) setTimeout(Sfx.chirp, 200 + i * 110); },
    win: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.28, 0.07, 'triangle', i * 0.08)); },
    lose: () => { [392, 349, 311, 262].forEach((f, i) => tone(f, f * 0.98, 0.22, 0.06, 'triangle', i * 0.16)); },
  };

  let toastT = 0;
  function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 2200); }
  const hexCache = {};
  function rgb(hex) { let c = hexCache[hex]; if (!c) { const n = parseInt(hex.slice(1), 16); c = hexCache[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; } return c; }
  function hexA(hex, a) { const c = rgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')'; }
  function mix(a, b, k) { const x = rgb(a), y = rgb(b); return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * k) + ',' + Math.round(x[1] + (y[1] - x[1]) * k) + ',' + Math.round(x[2] + (y[2] - x[2]) * k) + ')'; }
  function hash(n) { let x = Math.imul(n | 0, 0x9E3779B1) ^ 0x85EBCA77; x = Math.imul(x ^ (x >>> 15), 0x2C1B3C6D); x ^= x >>> 13; return ((x >>> 0) % 100000) / 100000; }
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const cv = $('world'), c = cv.getContext('2d');
  const V = { W: 0, H: 0, d: 1, u: 8, vw: 46, vh: 100, top: 0, hb: 12 };
  function resize() {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight), d = Math.min(2, window.devicePixelRatio || 1);
    V.W = w; V.H = h; V.d = d;
    const cw = Math.round(w * d), ch = Math.round(h * d);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    let u = h / 100;
    if (w / h > 1.5) u = Math.max(h / 100, Math.min(w / 150, h / 82));
    V.u = u; V.vw = w / u; V.vh = h / u; V.top = 49 - V.vh / 2;
    const pr = document.getElementById('prog').getBoundingClientRect();
    V.hb = pr.bottom > 0 ? pr.bottom / u + V.top : V.top + 112 / u;
    if (S) S.viewW = V.vw;
  }
  let P = BI[0], S = null;
  const fx0 = (camX, f) => -camX * f * V.d * V.u;
  function tr(camX, f) { c.setTransform(V.d * V.u, 0, 0, V.d * V.u, fx0(camX, f), -V.top * V.d * V.u); }
  const n1 = (x, s) => Math.sin(x * 0.021 + s) * 0.5 + Math.sin(x * 0.047 + s * 2.3) * 0.3 + Math.sin(x * 0.11 + s * 4.1) * 0.2;
  const cache = {};
  function glowSprite(rgbS, key) {
    if (cache[key]) return cache[key];
    const s = document.createElement('canvas'); s.width = s.height = 128;
    const g = s.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(' + rgbS + ',1)'); gr.addColorStop(0.25, 'rgba(' + rgbS + ',.45)'); gr.addColorStop(1, 'rgba(' + rgbS + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    cache[key] = s; return s;
  }
  function glow(x, y, r, rgbS, a) { c.globalAlpha = a; c.drawImage(glowSprite(rgbS, rgbS), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }

  function drawSky(prog, t) {
    c.setTransform(V.d, 0, 0, V.d, 0, 0);
    const hy = (GY - V.top) * V.u, gr = c.createLinearGradient(0, 0, 0, hy);
    gr.addColorStop(0, P.sky[0]); gr.addColorStop(0.58, P.sky[1]); gr.addColorStop(1, P.sky[2]);
    c.fillStyle = gr; c.fillRect(0, 0, V.W, V.H);
    const sx = V.W * 0.76, sy = (GY - 50 + prog * 42 - V.top) * V.u, sr = 5.2 * V.u;
    glow(sx, sy, sr * 9, P.glow, 0.5);
    glow(sx, sy, sr * 3, P.glow, 0.8);
    c.fillStyle = P.sun; c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill();
    c.globalAlpha = 0.16; c.fillStyle = '#fff';
    for (let k = 0; k < 5; k++) {
      const w = (26 + hash(k * 3 + P.sky.length) * 30) * V.u, x = ((hash(k + 11) * 1.4 * V.W - t * (4 + k * 1.3) * V.u * 0.3) % (V.W + w * 2) + V.W + w * 2) % (V.W + w * 2) - w;
      const y = (CY + 6 + hash(k + 5) * 34 - V.top) * V.u, h = (1.2 + hash(k + 9) * 1.6) * V.u;
      c.beginPath(); c.ellipse(x, y, w / 2, h, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(x + w * 0.18, y - h * 0.6, w * 0.26, h * 0.8, 0, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }
  function hillPath(x0, x1, step, fy) {
    c.beginPath(); c.moveTo(x0, 130);
    for (let x = x0; x <= x1 + step; x += step) c.lineTo(x, fy(x));
    c.lineTo(x1 + step, 130); c.closePath();
  }
  function drawFar(camX, t) {
    const f = 0.1, x0 = Math.floor(camX * f / 2) * 2 - 4, x1 = camX * f + V.vw + 4, b = S ? S.L.b : 0;
    tr(camX, f);
    if (b === 3) { skyline(x0, x1); return; }
    c.fillStyle = P.far;
    if (b === 0) hillPath(x0, x1, 2, (x) => GY - 13 - 7 * n1(x, 1.3) - 3 * n1(x * 2.7, 4.2));
    else if (b === 1) hillPath(x0, x1, 1.5, (x) => { const v = Math.abs(n1(x * 1.6, 2.2)); return GY - 12 - 26 * (0.75 - v) * (0.7 + 0.3 * n1(x * 0.5, 7)); });
    else hillPath(x0, x1, 1.5, (x) => { const v = n1(x * 0.55, 1.7); return GY - 6 - (v > 0.18 ? 19 + 2 * v : v > -0.15 ? 6 + (v + 0.15) / 0.33 * 13 : 6); });
    c.fill();
    if (b === 1) {
      c.fillStyle = 'rgba(255,255,255,.35)';
      hillPath(x0, x1, 1.5, (x) => { const v = Math.abs(n1(x * 1.6, 2.2)), y = GY - 12 - 26 * (0.75 - v) * (0.7 + 0.3 * n1(x * 0.5, 7)); return y < GY - 27 ? y + 0.01 : 130; });
      c.fill();
    }
  }
  function skyline(x0, x1) {
    c.fillStyle = P.far; c.beginPath();
    const lit = [];
    for (let i = Math.floor(x0 / 4) - 1; i <= Math.ceil(x1 / 4) + 1; i++) {
      const bx = i * 4 + hash(i) * 1.2, bw = 2.4 + hash(i + 7) * 2.8, cl = 0.5 + 0.5 * Math.sin(i * 0.21), bh = 3 + hash(i + 13) * 7 * (0.4 + cl);
      c.rect(bx, GY - 2 - bh, bw, bh + 3);
      if (hash(i + 3) < 0.55) lit.push(bx + 0.5 + hash(i + 17) * (bw - 1.2), GY - 2 - bh * (0.25 + hash(i + 19) * 0.6));
      if (i % 37 === 0) {
        const mx = bx + 6;
        c.moveTo(mx - 6, GY - 8); c.arc(mx, GY - 8, 6, Math.PI, 0); c.rect(mx - 7, GY - 8, 14, 7);
        for (const k of [-9, 9]) { c.rect(mx + k - 0.45, GY - 21, 0.9, 20); c.moveTo(mx + k - 0.6, GY - 21); c.lineTo(mx + k, GY - 24.5); c.lineTo(mx + k + 0.6, GY - 21); }
      }
    }
    c.fill();
    c.fillStyle = 'rgba(255,214,140,.85)';
    for (let k = 0; k < lit.length; k += 2) c.fillRect(lit[k], lit[k + 1], 0.45, 0.45);
  }
  function drawMid(camX, t) {
    const f = 0.3, x0 = Math.floor(camX * f / 2) * 2 - 6, x1 = camX * f + V.vw + 6, b = S ? S.L.b : 0;
    tr(camX, f);
    c.fillStyle = P.mid;
    if (b === 0) {
      hillPath(x0, x1, 2, (x) => GY - 4 - 4 * n1(x * 1.3, 3.1));
      for (let i = Math.floor(x0 / 7); i <= Math.ceil(x1 / 7); i++) {
        if (hash(i + 31) < 0.45) continue;
        const x = i * 7 + hash(i) * 4, y = GY - 4 - 4 * n1(x * 1.3, 3.1), r = 1.3 + hash(i + 2) * 1.3;
        c.moveTo(x + r, y - r * 1.4); c.arc(x, y - r * 1.4, r, 0, TAU); c.rect(x - 0.2, y - r * 1.4, 0.4, r * 1.4 + 0.5);
      }
      c.fill();
    } else if (b === 1) {
      c.beginPath(); c.moveTo(x0, 130); c.lineTo(x0, GY - 2);
      for (let x = Math.floor(x0 / 1.6) * 1.6; x <= x1; x += 1.6) { const h = 3 + hash(Math.round(x * 10)) * 5 + 2 * n1(x, 5); c.lineTo(x + 0.8, GY - 2 - h); c.lineTo(x + 1.6, GY - 2); }
      c.lineTo(x1, 130); c.closePath(); c.fill();
    } else if (b === 2) {
      hillPath(x0, x1, 2, (x) => GY - 3 - 2 * n1(x * 2, 6));
      for (let i = Math.floor(x0 / 6); i <= Math.ceil(x1 / 6); i++) {
        if (hash(i + 41) < 0.4) continue;
        const x = i * 6 + hash(i) * 3, w = 3 + hash(i + 3) * 3, h = 6 + hash(i + 5) * 10;
        c.moveTo(x - w / 2, GY - 2); c.lineTo(x - w * 0.12, GY - 2 - h); c.lineTo(x + w * 0.12, GY - 2 - h); c.lineTo(x + w / 2, GY - 2);
        c.moveTo(x + w * 0.3, GY - 2 - h); c.ellipse(x, GY - 2 - h, w * 0.3, w * 0.2, 0, 0, TAU);
      }
      c.fill();
    } else {
      hillPath(x0, x1, 2, (x) => GY - 3 - 3 * n1(x * 1.7, 8));
      c.fill();
      const per = 420;
      for (let k = Math.floor((x0 - 230) / per); k <= Math.ceil(x1 / per); k++) {
        const a = k * per + 20, b2 = a + 140, dy = GY - 11, th = 30;
        c.fillStyle = P.mid;
        c.fillRect(a - 30, dy, 200, 1.3);
        for (const tx of [a, b2]) { c.fillRect(tx - 1.6, dy - th, 1, th + 11); c.fillRect(tx + 0.6, dy - th, 1, th + 11); c.fillRect(tx - 1.6, dy - th * 0.6, 3.2, 0.7); c.fillRect(tx - 1.6, dy - th + 0.5, 3.2, 0.7); }
        c.strokeStyle = P.mid; c.lineWidth = 0.35; c.beginPath();
        c.moveTo(a - 30, dy); c.quadraticCurveTo(a - 12, dy - th * 0.5, a, dy - th);
        c.quadraticCurveTo((a + b2) / 2, dy + th * 0.9, b2, dy - th);
        c.quadraticCurveTo(b2 + 12, dy - th * 0.5, b2 + 30, dy);
        for (let x = a + 4; x < b2 - 2; x += 4) { const s = (x - a) / (b2 - a), y = dy - th + (th * 0.95) * 4 * s * (1 - s) * 0.93; c.moveTo(x, y); c.lineTo(x, dy); }
        c.stroke();
        c.fillStyle = 'rgba(255,220,150,.9)';
        for (let x = a - 28; x < b2 + 28; x += 5) c.fillRect(x, dy - 0.35, 0.35, 0.35);
      }
    }
  }
  function drawGround(camX, t, prog) {
    tr(camX, 1);
    const x0 = camX - 2, x1 = camX + V.vw + 2, yb = V.top + V.vh + 2;
    const gr = c.createLinearGradient(0, GY, 0, GY + 14);
    gr.addColorStop(0, P.gnd[0]); gr.addColorStop(0.4, P.gnd[1]); gr.addColorStop(1, P.gnd[2]);
    c.fillStyle = gr; c.fillRect(x0, GY, x1 - x0, yb - GY);
    const b = S ? S.L.b : 0;
    if (P.water) {
      const sx = camX + V.vw * 0.76;
      c.fillStyle = 'rgba(255,240,210,.55)';
      for (let k = 0; k < 26; k++) {
        const y = GY + 0.5 + k * 0.45 + k * k * 0.012, w = (5 - k * 0.12) * (0.6 + 0.4 * Math.sin(t * 2.2 + k * 1.7)), x = sx + Math.sin(t * 0.9 + k * 2.3) * (1 + k * 0.3) - w / 2;
        if (w > 0.2) c.fillRect(x, y, w, 0.18 + k * 0.012);
      }
      c.fillStyle = 'rgba(255,255,255,.12)';
      for (let i = Math.floor(x0 / 6); i <= Math.ceil(x1 / 6); i++) { const x = i * 6 + hash(i) * 4, y = GY + 1.2 + hash(i + 5) * 9, w = 1.2 + hash(i + 7) * 2.5; c.fillRect(x + Math.sin(t + i) * 0.5, y, w, 0.15); }
      if (b === 3) { c.fillStyle = 'rgba(255,200,120,.35)'; for (let i = Math.floor(x0 / 5); i <= Math.ceil(x1 / 5); i++) { if (hash(i + 9) < 0.5) continue; const x = i * 5 + hash(i) * 3; for (let k = 0; k < 4; k++) c.fillRect(x + Math.sin(t * 1.7 + k + i) * 0.3, GY + 1 + k * 1.4, 0.3, 0.7); } }
    } else {
      c.strokeStyle = b === 0 ? 'rgba(120,70,25,.35)' : 'rgba(80,35,45,.3)'; c.lineWidth = 0.22; c.beginPath();
      for (let k = 1; k < 8; k++) { const y = GY + k * k * 0.32; c.moveTo(x0, y); c.lineTo(x1, y); }
      c.stroke();
      if (b === 0) {
        c.strokeStyle = 'rgba(255,214,120,.55)'; c.lineWidth = 0.16; c.beginPath();
        for (let x = Math.floor(x0 / 0.7) * 0.7; x < x1; x += 0.7) { const h = 0.8 + hash(Math.round(x * 10)) * 1.1, s = Math.sin(t * 1.4 + x * 0.3) * 0.25; c.moveTo(x, GY + 0.3); c.lineTo(x + s, GY - h); }
        c.stroke();
      } else {
        c.fillStyle = 'rgba(70,30,40,.35)';
        for (let i = Math.floor(x0 / 3); i <= Math.ceil(x1 / 3); i++) { const x = i * 3 + hash(i) * 2, y = GY + 0.6 + hash(i + 3) * 8; c.beginPath(); c.ellipse(x, y, 0.4 + hash(i + 4) * 0.5, 0.25, 0, 0, TAU); c.fill(); }
      }
    }
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x0, GY - 0.05, x1 - x0, 0.25);
  }

  let silG = null, CX = 0;
  function setBiome(b) {
    P = BI[b];
    silG = c.createLinearGradient(0, CY - GY, 0, 0);
    silG.addColorStop(0, mix(P.sil, P.far, 0.4)); silG.addColorStop(1, P.sil);
  }
  function at(x, y) { const k = V.d * V.u; c.setTransform(k, 0, 0, k, (x - CX) * k, (y - V.top) * k); }
  function cam() { const k = V.d * V.u; c.setTransform(k, 0, 0, k, 0, -V.top * k); }
  function circ(x, y, r) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
  function arcS(x, y, r, a0, a1) { c.moveTo(x + r * Math.cos(a0), y + r * Math.sin(a0)); c.arc(x, y, r, a0, a1); }
  function tri(a, b, d, e, f, g) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.lineTo(f, g); c.closePath(); c.fill(); }
  function quad(a, b, d, e, f, g, h, i) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.lineTo(f, g); c.lineTo(h, i); c.closePath(); c.fill(); }
  function rim(build, fill) {
    c.fillStyle = P.rim; c.beginPath(); build(); c.fill();
    c.translate(-0.42, 0.24); c.fillStyle = fill || silG; c.beginPath(); build(); c.fill(); c.translate(0.42, -0.24);
  }
  const LIT = 'rgba(255,204,120,.95)';

  const DR = {
    poplar(o, t) {
      const h = o.h, r = o.r, rr = r * 0.9, y1 = -h + r * 1.05, y2 = -h * 0.24, sw = Math.sin(t * 1.1 + o.x) * 0.3;
      rim(() => {
        c.moveTo(-rr, y1); c.quadraticCurveTo(-rr + sw * 0.5, -h - 0.3, sw, -h - 0.7); c.quadraticCurveTo(rr + sw * 0.5, -h - 0.3, rr, y1);
        c.lineTo(rr, y2); c.arc(0, y2, rr, 0, Math.PI); c.closePath();
        c.rect(-0.45, -h * 0.26, 0.9, h * 0.26 + 0.4);
        const n = Math.max(4, Math.round((y2 - y1) / (rr * 0.85)));
        for (let k = 0; k <= n; k++) {
          const f = k / n, y = y1 + (y2 - y1) * f, w = rr * (0.6 + 0.06 * Math.sin(k * 2.3 + o.x)), ox = sw * (1 - f) * 0.5, lr = rr * (0.46 + 0.08 * f);
          circ(-w + ox, y + (k % 2) * rr * 0.35, lr); circ(w + ox, y + ((k + 1) % 2) * rr * 0.35, lr);
        }
      });
    },
    tree(o) {
      const h = o.h, r = o.r, y = -h + r;
      rim(() => {
        circ(0, y, r * 0.92); circ(-r * 0.62, -h + r * 1.45, r * 0.66); circ(r * 0.6, -h + r * 1.4, r * 0.7);
        circ(-r * 0.5, y - r * 0.36, r * 0.42); circ(r * 0.42, y - r * 0.4, r * 0.4); circ(-r * 0.05, -h + r * 1.72, r * 0.5);
        c.rect(-0.7, -h + r * 1.7, 1.4, h - r * 1.7 + 0.4);
        c.moveTo(-0.5, -h + r * 1.9); c.lineTo(-r * 0.75, -h + r * 1.5); c.lineTo(-r * 0.68, -h + r * 1.38); c.lineTo(0.2, -h + r * 1.75); c.closePath();
      });
    },
    pole(o) {
      const h = o.h;
      rim(() => { c.rect(-0.4, -h, 0.8, h + 0.3); c.rect(-2.3, -h + 1.1, 4.6, 0.6); c.rect(-2.15, -h + 0.5, 0.4, 0.65); c.rect(1.75, -h + 0.5, 0.4, 0.65); c.rect(-0.2, -h + 0.5, 0.4, 0.65); });
    },
    house(o, t) {
      const w = o.w, hb = o.hb, hr = o.hr, cx = w * 0.68 + 0.8, cy = -hb - hr * 0.95;
      c.fillStyle = 'rgba(235,225,240,.14)';
      for (let k = 0; k < 4; k++) { const p = (t * 0.35 + k / 4) % 1; c.beginPath(); c.arc(cx - p * 4.5, cy - 0.6 - p * 7, 0.6 + p * 1.7, 0, TAU); c.fill(); }
      rim(() => {
        c.rect(0, -hb, w, hb + 0.3);
        c.moveTo(-1, -hb); c.lineTo(w / 2, -hb - hr); c.lineTo(w + 1, -hb); c.closePath();
        c.rect(w * 0.68, -hb - hr * 0.95, 1.6, hr * 0.7);
      });
      glow(w * 0.16 + 0.9, -hb * 0.62 + 1, 3.2, '255,190,110', 0.35); glow(w * 0.62 + 0.9, -hb * 0.62 + 1, 3.2, '255,190,110', 0.35);
      c.fillStyle = LIT; c.fillRect(w * 0.16, -hb * 0.62, 1.8, 2.1); c.fillRect(w * 0.62, -hb * 0.62, 1.8, 2.1);
      c.fillStyle = P.sil; c.fillRect(w * 0.16 + 0.82, -hb * 0.62, 0.16, 2.1); c.fillRect(w * 0.62 + 0.82, -hb * 0.62, 0.16, 2.1);
      c.fillRect(w * 0.4, -hb * 0.48, 1.9, hb * 0.48);
    },
    turbine(o) {
      const h = o.h, B = o.bl, col = mix('#f6f2fa', P.sil, 0.2), sh = mix('#f6f2fa', P.sil, 0.5);
      c.fillStyle = col; quad(-0.65, 0.3, -0.38, -h, 0.38, -h, 0.65, 0.3);
      c.fillStyle = sh; quad(-0.65, 0.3, -0.38, -h, -0.08, -h, -0.15, 0.3);
      c.beginPath(); c.moveTo(-0.6, -h - 0.9); c.lineTo(1.9, -h - 0.9); c.quadraticCurveTo(2.4, -h, 1.9, -h + 0.9); c.lineTo(-0.6, -h + 0.9); c.closePath(); c.fillStyle = col; c.fill();
      c.beginPath();
      for (let k = 0; k < B.n; k++) {
        const a = o.ang + k * TAU / B.n, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca, R = B.R;
        c.moveTo(B.x + px * 0.42, B.y + py * 0.42);
        c.lineTo(B.x + ca * R * 0.28 + px * 0.66, B.y + sa * R * 0.28 + py * 0.66);
        c.lineTo(B.x + ca * R + px * 0.14, B.y + sa * R + py * 0.14);
        c.lineTo(B.x + ca * R * 0.99 - px * 0.12, B.y + sa * R * 0.99 - py * 0.12);
        c.lineTo(B.x - px * 0.3, B.y - py * 0.3);
        c.closePath();
      }
      c.fillStyle = col; c.fill(); c.strokeStyle = hexA(P.sil, 0.75); c.lineWidth = 0.12; c.stroke();
      c.fillStyle = sh; c.beginPath(); circ(B.x, B.y, 0.75); c.fill();
    },
    hay(o) {
      const r = o.r, cy = -r * 0.6, R2 = r * 0.95;
      rim(() => circ(0, cy, R2), mix(P.gnd[1], P.sil, 0.45));
      c.strokeStyle = hexA(P.rim, 0.3); c.lineWidth = 0.16; c.beginPath();
      arcS(-0.15, cy + 0.1, R2 * 0.3, 0.6, 5.6); arcS(-0.15, cy + 0.1, R2 * 0.58, 0.3, 5.9); arcS(-0.15, cy + 0.1, R2 * 0.82, 0.9, 5.4);
      c.stroke();
    },
    kite(o, t) {
      const col = mix(KITE[o.col], P.sil, 0.12), dk = mix(KITE[o.col], P.sil, 0.4), ph = o.m.ph;
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 0.1; c.beginPath(); c.moveTo(0, 3.4); c.quadraticCurveTo(-8, 3.4 + (GY - o.cy) * 0.45, -22, GY - o.cy); c.stroke();
      const pts = [];
      for (let k = 0; k <= 7; k++) pts.push(-k * 0.7 + Math.sin(t * 5 + k * 0.9 + ph) * 0.45 * (k / 7), 3.4 + k * 1.15);
      c.strokeStyle = col; c.lineWidth = 0.14; c.beginPath(); c.moveTo(pts[0], pts[1]);
      for (let k = 1; k <= 7; k++) c.lineTo(pts[k * 2], pts[k * 2 + 1]);
      c.stroke();
      c.fillStyle = col;
      for (let k = 2; k <= 7; k += 2) { const x = pts[k * 2], y = pts[k * 2 + 1]; quad(x - 0.7, y - 0.4, x + 0.7, y + 0.4, x + 0.7, y - 0.4, x - 0.7, y + 0.4); }
      c.fillStyle = col; quad(0, -2.6, 2, 0, 0, 3.4, -2, 0);
      c.fillStyle = dk; tri(0, -2.6, -2, 0, 0, 3.4);
      c.strokeStyle = 'rgba(30,20,40,.45)'; c.lineWidth = 0.13; c.beginPath(); c.moveTo(0, -2.6); c.lineTo(0, 3.4); c.moveTo(-2, 0); c.lineTo(2, 0); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 0.18; c.beginPath(); c.moveTo(0, -2.6); c.lineTo(2, 0); c.lineTo(0, 3.4); c.lineTo(-2, 0); c.closePath(); c.stroke();
    },
    reeds(o, t) {
      const w = o.w, h = o.h, s = o.s % 9973, n = Math.max(4, Math.round(w * 2.2));
      c.fillStyle = silG; c.beginPath();
      c.moveTo(-0.5, 0.5); c.quadraticCurveTo(w / 2, -h * 0.5, w + 0.5, 0.5); c.closePath();
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) / n * w + (hash(s + i) - 0.5) * 0.5, hh = h * (0.72 + 0.28 * hash(s + i * 3 + 1)), ln = Math.sin(t * 1.3 + i * 0.7 + s) * 0.45 + (hash(s + i * 5 + 2) - 0.5) * 1.4;
        c.moveTo(x - 0.22, 0.3); c.lineTo(x + ln, -hh); c.lineTo(x + 0.22, 0.3);
      }
      c.fill();
      c.fillStyle = mix(P.sil, '#000000', 0.35); c.beginPath();
      for (let i = 0; i < n; i++) {
        if (hash(s + i * 7 + 3) > 0.42) continue;
        const x = (i + 0.5) / n * w + (hash(s + i) - 0.5) * 0.5, hh = h * (0.72 + 0.28 * hash(s + i * 3 + 1)), ln = Math.sin(t * 1.3 + i * 0.7 + s) * 0.45 + (hash(s + i * 5 + 2) - 0.5) * 1.4;
        const ex = x + ln * 0.84, ey = -hh * 0.84, ro = Math.atan2(ln, hh);
        c.moveTo(ex + 0.34 * Math.cos(ro), ey + 0.34 * Math.sin(ro)); c.ellipse(ex, ey, 0.34, 1.05, ro, 0, TAU);
      }
      c.fill();
    },
    light(o, t) {
      const h = o.h, hw = (y) => 2.7 - 0.9 * (-y - 0.5) / (h - 0.5), Wc = mix('#f1e8ee', P.sil, 0.18), Rd = mix('#c8505e', P.sil, 0.28);
      const a = t * 1.1 + o.x, s = Math.sin(a), Lb = 48 * Math.abs(s), dir = s > 0 ? 1 : -1, ly = -h - 2.5;
      if (Lb > 3) {
        const gr = c.createLinearGradient(0, 0, dir * Lb, 0);
        gr.addColorStop(0, 'rgba(255,240,190,.34)'); gr.addColorStop(1, 'rgba(255,240,190,0)');
        c.fillStyle = gr; tri(0, ly, dir * Lb, ly - 3.4, dir * Lb, ly + 3.4);
      }
      rim(() => { arcS(0, 2.6, 6.5, Math.PI + 0.38, TAU - 0.38); c.closePath(); circ(-3.5, -2.1, 1.7); circ(3.3, -2.4, 1.5); circ(0.6, -3.4, 1.4); });
      c.fillStyle = Wc; quad(-2.7, -0.5, 2.7, -0.5, 1.8, -h, -1.8, -h);
      c.fillStyle = Rd;
      for (const ab of [[0.26, 0.4], [0.58, 0.72]]) { const y1 = -0.5 - (h - 0.5) * ab[0], y2 = -0.5 - (h - 0.5) * ab[1]; quad(-hw(y1), y1, hw(y1), y1, hw(y2), y2, -hw(y2), y2); }
      c.fillStyle = 'rgba(30,15,50,.3)'; quad(-2.7, -0.5, -0.8, -0.5, -0.55, -h, -1.8, -h);
      c.strokeStyle = hexA(P.rim, 0.8); c.lineWidth = 0.25; c.beginPath(); c.moveTo(2.6, -0.6); c.lineTo(1.72, -h); c.stroke();
      c.fillStyle = P.sil; c.fillRect(-3, -h - 0.8, 6, 0.9); c.fillRect(-3, -h - 1.9, 0.3, 1.2); c.fillRect(2.7, -h - 1.9, 0.3, 1.2); c.fillRect(-3, -h - 1.9, 6, 0.25);
      glow(0, ly, 10, '255,236,170', 0.5 + 0.12 * Math.sin(t * 3));
      c.fillStyle = '#fff3b8'; c.fillRect(-2, -h - 4.4, 4, 3.8);
      c.fillStyle = P.sil; c.fillRect(-0.15, -h - 4.4, 0.3, 3.8); c.fillRect(-2, -h - 4.4, 0.25, 3.8); c.fillRect(1.75, -h - 4.4, 0.25, 3.8);
      c.fillStyle = Rd; tri(-2.8, -h - 4.4, 2.8, -h - 4.4, 0, -h - 7.4);
    },
    boat(o, t) {
      const hm = o.hm, s1 = mix('#f6ecdf', P.sil, 0.12), s2 = mix('#f6ecdf', P.sil, 0.32), fl = Math.sin(t * 6 + o.x) * 0.25;
      c.fillStyle = mix('#ff6b6b', P.sil, 0.25); tri(0, -hm, -2.3, -hm + 0.55 + fl, 0, -hm + 1.1);
      rim(() => {
        c.moveTo(-6.9, -2.4); c.lineTo(6.9, -2.4); c.quadraticCurveTo(6.3, 0.3, 4.6, 0.3); c.lineTo(-4.8, 0.3); c.quadraticCurveTo(-6.4, 0.1, -6.9, -2.4); c.closePath();
        c.rect(-0.3, -hm, 0.6, hm - 2.3);
      });
      c.fillStyle = s1; c.beginPath(); c.moveTo(0.55, -hm + 1); c.quadraticCurveTo(hm * 0.2 + 2.3, (-hm - 2.3) / 2, hm * 0.2 + 3, -3.3); c.lineTo(0.55, -3.3); c.closePath(); c.fill();
      c.fillStyle = s2; c.beginPath(); c.moveTo(-0.55, -hm + 3); c.quadraticCurveTo(-hm * 0.16 - 1.6, (-hm - 0.3) / 2, -hm * 0.16 - 2, -3.3); c.lineTo(-0.55, -3.3); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-6, 0.5, 12, 0.18);
    },
    heron(o, t) {
      const f = Math.sin(t * 3.4 + o.m.ph * 3), col = mix(P.sil, '#9aa0c4', 0.3), dk = mix(P.sil, '#000000', 0.15);
      c.fillStyle = dk; quad(-0.6, -0.3, -0.2, -0.3 - 1.8 * f, 1.1, -0.4 - 2.9 * f, 1.4, -0.3);
      c.fillStyle = col; c.beginPath(); c.ellipse(0.3, 0, 1.8, 0.85, 0.05, 0, TAU); c.fill();
      c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = 0.55; c.beginPath(); c.moveTo(-1.2, -0.2); c.quadraticCurveTo(-2.2, -0.15, -2.3, -0.7); c.stroke();
      c.lineWidth = 0.22; c.beginPath(); c.moveTo(1.7, 0.2); c.lineTo(3.9, 0.5); c.stroke(); c.lineCap = 'butt';
      c.beginPath(); circ(-2.5, -0.75, 0.45); c.fill();
      c.fillStyle = mix('#e0b050', P.sil, 0.35); tri(-2.8, -0.92, -2.8, -0.56, -4.1, -0.64);
      c.fillStyle = col; quad(-0.9, -0.35, -0.5, -0.35 - 2 * f, 0.8, -0.45 - 3.1 * f, 1.2, -0.35);
    },
    pines(o) {
      rim(() => {
        c.rect(0, -2.2, o.w, 3);
        for (const p of o.pts) {
          const px = p[0], ph = p[1], pw = p[2], yb = -1.5, n = Math.max(3, Math.round(ph / 5));
          c.moveTo(px, -ph);
          for (let k = 1; k <= n; k++) { const y = -ph + (ph + yb) * k / n, ox = pw / 2 * k / n; c.lineTo(px + ox, y); if (k < n) c.lineTo(px + ox * 0.58, y); }
          for (let k = n; k >= 1; k--) { const y = -ph + (ph + yb) * k / n, ox = pw / 2 * k / n; if (k < n) c.lineTo(px - ox * 0.58, y); c.lineTo(px - ox, y); }
          c.closePath();
        }
      });
    },
    dock(o) {
      const w = o.w;
      c.fillStyle = mix(P.sil, '#000000', 0.2);
      for (let px = 1.5; px < w; px += 4.5) c.fillRect(px - 0.35, -3.3, 0.7, 4);
      rim(() => {
        c.rect(0, -4.4, w, 1.2);
        let last = 2;
        for (let px = 2; px < w - 9; px += 5) { c.rect(px - 0.3, -6.4, 0.6, 2.2); last = px; }
        c.rect(1.7, -6.4, last - 1.4, 0.35);
        c.rect(w - 8, -9.2, 7, 4.9);
        c.moveTo(w - 8.8, -9.2); c.lineTo(w - 4.5, -12); c.lineTo(w + 0.2, -9.2); c.closePath();
      });
      glow(w - 5, -7.3, 3, '255,190,110', 0.4);
      c.fillStyle = LIT; c.fillRect(w - 6, -8.2, 2, 1.8);
    },
    chim(o, t) {
      const h = o.h, w = o.w, tw = w * 0.3, cr = Math.max(1.5, w * 0.24), sd = Math.floor(o.x * 13);
      rim(() => { c.moveTo(-w / 2, 0.5); c.lineTo(-tw / 2, -h + 2.2); c.lineTo(tw / 2, -h + 2.2); c.lineTo(w / 2, 0.5); c.closePath(); });
      rim(() => { c.moveTo(-cr * 1.05, -h + 1.9); c.quadraticCurveTo(-cr * 1.2, -h + 1.4 - cr * 1.25, 0, -h + 1.4 - cr); c.quadraticCurveTo(cr * 1.2, -h + 1.4 - cr * 1.25, cr * 1.05, -h + 1.9); c.quadraticCurveTo(0, -h + 1.4 + cr * 1.05, -cr * 1.05, -h + 1.9); c.closePath(); }, mix(P.sil, '#000000', 0.3));
      for (let k = 0; k < 4; k++) {
        if (hash(sd + k) < 0.35) continue;
        const y = -2 - (h - 6) * hash(sd + k * 7 + 1), hw2 = w / 2 - (w / 2 - tw / 2) * (-y + 0.5) / (h - 1.7), x = (hash(sd + k * 3 + 2) - 0.5) * hw2 * 1.1;
        c.fillStyle = hash(sd + k * 5 + 4) < 0.3 ? LIT : 'rgba(18,8,22,.6)';
        c.beginPath(); c.moveTo(x - 0.4, y + 0.6); c.lineTo(x - 0.4, y); c.arc(x, y, 0.4, Math.PI, 0); c.lineTo(x + 0.4, y + 0.6); c.closePath(); c.fill();
      }
    },
    mesa(o) {
      const w = o.w, h = o.h;
      rim(() => { c.moveTo(0, 0.5); c.lineTo(w * 0.12, -h); c.lineTo(w * 0.88, -h); c.lineTo(w, 0.5); c.closePath(); });
      c.strokeStyle = hexA(P.rim, 0.15); c.lineWidth = 0.22; c.beginPath();
      for (let y = -h + 2; y < -1; y += 2.4) { const s = (y + h) / (h + 0.5), x0 = w * 0.12 * (1 - s) + 0.7; c.moveTo(x0, y); c.lineTo(w - x0, y); }
      c.stroke();
    },
    balloon(o, t) {
      const r = o.r, C = BAL[o.col], R0 = r * 0.96, c0 = mix(C[0], P.sil, 0.14), c1 = mix(C[1], P.sil, 0.14);
      const env = () => { c.beginPath(); c.moveTo(-0.81 * r, 0.51 * r); c.arc(0, 0, R0, Math.PI * 0.82, Math.PI * 2.18); c.quadraticCurveTo(0.6 * r, 1.0 * r, 0.32 * r, 1.42 * r); c.lineTo(-0.32 * r, 1.42 * r); c.quadraticCurveTo(-0.6 * r, 1.0 * r, -0.81 * r, 0.51 * r); c.closePath(); };
      c.strokeStyle = P.sil; c.lineWidth = 0.12; c.beginPath(); c.moveTo(-0.3 * r, 1.42 * r); c.lineTo(-1.3, 1.72 * r); c.moveTo(0.3 * r, 1.42 * r); c.lineTo(1.3, 1.72 * r); c.stroke();
      c.fillStyle = mix('#7a4a2a', P.sil, 0.3); c.fillRect(-1.5, 1.72 * r, 3, 2.3);
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-1.5, 1.72 * r + 0.7, 3, 0.2); c.fillRect(-1.5, 1.72 * r + 1.5, 3, 0.2);
      const fl = (t * 0.7 + o.m.ph) % 3;
      if (fl < 0.6) { glow(0, 1.5 * r, 3.5, '255,170,60', 0.8); c.fillStyle = '#ffd36b'; c.beginPath(); c.ellipse(0, 1.52 * r, 0.35, 0.8, 0, 0, TAU); c.fill(); }
      c.save(); env(); c.clip();
      c.fillStyle = c0; c.fillRect(-r * 1.1, -r * 1.1, r * 2.2, r * 2.7);
      c.fillStyle = c1; c.beginPath();
      for (const k of [-0.62, 0, 0.62]) { c.moveTo(k * r + 0.17 * r, 0.2 * r); c.ellipse(k * r, 0.2 * r, 0.17 * r * (1 - Math.abs(k) * 0.3), 1.3 * r, 0, 0, TAU); }
      c.fill();
      const gr = c.createLinearGradient(-r, 0, r, 0);
      gr.addColorStop(0, 'rgba(30,10,50,.5)'); gr.addColorStop(0.55, 'rgba(30,10,50,0)'); gr.addColorStop(0.82, 'rgba(255,225,190,.1)'); gr.addColorStop(1, 'rgba(255,225,190,.35)');
      c.fillStyle = gr; c.fillRect(-r * 1.1, -r * 1.1, r * 2.2, r * 2.7);
      c.restore();
      env(); c.strokeStyle = hexA(P.sil, 0.7); c.lineWidth = 0.2; c.stroke();
    },
    lowbridge(o, t) {
      const len = o.len, hb = o.hb;
      rim(() => {
        c.rect(0, -hb, len, 2.4);
        for (let px = 8; px < len - 4; px += 18) c.rect(px - 1.4, -hb + 2.4, 2.8, hb - 2.4 + 0.4);
        for (const lx of o.lamps) { c.rect(lx - 0.25, -hb - 7.4, 0.5, 7.4); circ(lx, -hb - 7.6, 0.8); }
        c.rect(0, -hb - 1.3, len, 0.3);
        for (let px = 0.8; px < len; px += 1.6) c.rect(px - 0.08, -hb - 1.3, 0.16, 1.3);
      });
      c.fillStyle = '#ffe9b0';
      for (const lx of o.lamps) { glow(lx, -hb - 7.6, 4.5, '255,214,140', 0.65); c.beginPath(); circ(lx, -hb - 7.6, 0.5); c.fill(); }
      c.fillStyle = 'rgba(255,210,140,.22)';
      for (const lx of o.lamps) c.fillRect(lx - 0.6, 0.6, 1.2, 0.2);
    },
    ferry(o, t) {
      const Wt = mix('#f2ecf2', P.sil, 0.2), Dk = mix('#2a2440', P.sil, 0.35);
      c.fillStyle = 'rgba(240,235,250,.14)';
      for (let k = 0; k < 4; k++) { const p = (t * 0.4 + k / 4) % 1; c.beginPath(); c.arc(2.4 - p * 5, -10 - p * 6, 0.7 + p * 1.6, 0, TAU); c.fill(); }
      rim(() => { c.moveTo(-9.6, -3.2); c.lineTo(10.2, -3.2); c.quadraticCurveTo(9.6, 0.2, 8, 0.2); c.lineTo(-8.6, 0.2); c.quadraticCurveTo(-9.6, -0.6, -9.6, -3.2); c.closePath(); }, Dk);
      c.fillStyle = Wt; c.fillRect(-9.5, -3.2, 19.4, 1.1); c.fillRect(-6, -6.6, 11, 3.5); c.fillRect(-6.3, -6.95, 11.6, 0.35);
      c.fillStyle = LIT; for (let x = -5.3; x < 4.3; x += 1.5) c.fillRect(x, -5.6, 0.8, 1.1);
      c.fillStyle = Dk; c.fillRect(1.4, -9.6, 2, 3.2); c.fillStyle = Wt; c.fillRect(1.4, -8.7, 2, 0.6);
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-11 - o.dir * 0, 0.4, 3, 0.16); c.fillRect(-14, 0.8, 4, 0.14);
    },
    gull(o, t) {
      const f = Math.sin(t * 7 + o.m.ph * 5), W = mix('#f6f3f8', P.sil, 0.12), S2 = hexA(P.sil, 0.85);
      c.fillStyle = W; c.strokeStyle = S2; c.lineWidth = 0.14;
      c.beginPath(); c.moveTo(-2.5, -0.6 - f * 1.2); c.quadraticCurveTo(-1.3, -1.3 + f * 0.3, -0.3, -0.3); c.lineTo(0.3, -0.3); c.quadraticCurveTo(1.3, -1.3 + f * 0.3, 2.5, -0.6 - f * 1.2); c.quadraticCurveTo(1.2, -0.7 + f * 0.2, 0, 0.1); c.quadraticCurveTo(-1.2, -0.7 + f * 0.2, -2.5, -0.6 - f * 1.2); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(0, 0, 1.15, 0.5, 0, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); circ(-1.1, -0.22, 0.42); c.fill();
      c.fillStyle = mix('#e8a840', P.sil, 0.2); tri(-1.45, -0.32, -1.45, -0.08, -2.05, -0.18);
    },
    tower(o) {
      const h = o.h, w = o.w, sd = Math.floor(o.x * 7);
      rim(() => {
        c.rect(-w / 2 - 2.5, -2, w + 5, 2.3); c.rect(-w / 2, -h, w, h); c.rect(-w / 2 - 0.5, -h + 3.2, w + 1, 0.6);
        c.moveTo(-w / 2 - 0.8, -h); c.lineTo(0, -h - w * 1.1); c.lineTo(w / 2 + 0.8, -h); c.closePath(); c.rect(-0.1, -h - w * 1.1 - 1.2, 0.2, 1.3);
      });
      c.fillStyle = LIT;
      for (let k = 0; k < 3; k++) c.fillRect(-w / 2 + w * (k + 0.5) / 3 - 0.35, -h + 1, 0.7, 1.5);
      for (let y = -h + 6.5, k = 0; y < -4; y += 4.5, k++) if (hash(sd + k) < 0.45) c.fillRect(-0.35 + (hash(sd + k + 9) - 0.5) * (w - 2), y, 0.7, 1.3);
    },
    ship(o, t) {
      const hc = o.hc, CC = ['#b5524a', '#3f6aa8', '#c98a30', '#3d8565', '#7f58a8'], sd = Math.floor(o.x);
      rim(() => { c.moveTo(-17.2, -4.6); c.lineTo(17.6, -4.6); c.lineTo(15.6, 0.2); c.lineTo(-16, 0.2); c.closePath(); }, mix('#5a2630', P.sil, 0.45));
      for (let k = 0; k < 4; k++) {
        const n = Math.round(o.cs[k] / 2.2), x = -14 + k * 5.5;
        for (let j = 0; j < n; j++) { c.fillStyle = mix(CC[(k * 3 + j * 2 + sd) % 5], P.sil, 0.4); c.fillRect(x, -4.6 - (j + 1) * 2.2, 5.2, 2.12); }
        c.fillStyle = 'rgba(0,0,0,.16)'; for (let q = 1; q < 5; q++) c.fillRect(x + q * 1.04, -4.6 - n * 2.2, 0.1, n * 2.2);
      }
      c.fillStyle = mix('#efe8ee', P.sil, 0.22); c.fillRect(9, -10, 6, 5.6);
      c.fillStyle = LIT; c.fillRect(9.5, -9.2, 5, 0.9); c.fillRect(9.5, -7.4, 1, 0.8); c.fillRect(12, -7.4, 1, 0.8);
      const cr = mix('#d9a040', P.sil, 0.4);
      c.fillStyle = cr; c.fillRect(-16, -4.6 - hc, 1.2, hc);
      c.strokeStyle = cr; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-15.4, -3.6 - hc); c.lineTo(-4, -0.6 - hc); c.stroke();
      c.strokeStyle = hexA(P.sil, 0.8); c.lineWidth = 0.1; c.beginPath(); c.moveTo(-4.3, -0.4 - hc); c.lineTo(-4.3, -4.6 - o.cs[2] - 0.5); c.moveTo(-15.4, -3.6 - hc); c.lineTo(-4.3, -0.4 - hc + 0.3); c.stroke();
      if ((t * 1.3) % 1 < 0.5) glow(-15.4, -4.6 - hc, 2.4, '255,80,80', 0.9);
    },
  };

  const PLANE = [[0, -17, 7], [-8, -14, 5.6], [8.4, -14.5, 5.8], [-13.5, -10.5, 3.8], [14, -11, 4], [-4.2, -21, 5], [5, -21.5, 5], [0, -12, 5.2], [-10.5, -18, 3.6], [11, -18.5, 3.4]];
  function roostSpots(b, n) {
    const out = [];
    for (let k = 0; k < n; k++) {
      const h1 = hash(k * 7 + 3), h2 = hash(k * 11 + 5), h3 = hash(k * 13 + 1);
      if (b === 1) out.push(-21 + 42 * h1, -8.5 - 6 * h2, h3 < 0.5 ? 1 : -1);
      else if (b === 2) { const y = -3 - 23 * h1, hw2 = 9 - 6 * (-y) / 26; out.push((h2 * 2 - 1) * hw2 * 0.85, y, h3 < 0.5 ? 1 : -1); }
      else { const q = PLANE[k % PLANE.length], a = Math.PI * (1.05 + 0.9 * h1), rr2 = q[2] * (0.75 + 0.3 * h2); out.push(q[0] + Math.cos(a) * rr2, q[1] + Math.sin(a) * rr2 * 0.85, h3 < 0.5 ? 1 : -1); }
    }
    return out;
  }
  function drawRoost(L, t, perched) {
    const RX = L.len + 30;
    if (RX - 30 > CX + V.vw || RX + 30 < CX) return;
    at(RX, GY);
    const b = L.b;
    if (b === 1) { at(RX - 24, GY); DR.reeds({ w: 48, h: 15, s: 4242 }, t); at(RX, GY); }
    else if (b === 2) {
      DR.chim({ h: 30, w: 19, x: 31.7 }, t);
      c.fillStyle = 'rgba(18,8,22,.6)';
      for (let k = 0; k < 9; k++) { const y = -4 - 21 * hash(k + 90), hw2 = 9.5 - 6.6 * (-y) / 27, x = (hash(k + 70) - 0.5) * hw2 * 1.3; c.beginPath(); c.moveTo(x - 0.45, y + 0.7); c.lineTo(x - 0.45, y); c.arc(x, y, 0.45, Math.PI, 0); c.lineTo(x + 0.45, y + 0.7); c.closePath(); c.fill(); }
    } else {
      rim(() => {
        c.moveTo(-2.6, 0.4); c.quadraticCurveTo(-1.3, -5, -1.6, -10); c.lineTo(1.6, -10); c.quadraticCurveTo(1.3, -5, 2.8, 0.4); c.closePath();
        c.moveTo(-1.2, -8); c.lineTo(-9, -12.5); c.lineTo(-8.6, -13.4); c.lineTo(-0.6, -9.6); c.closePath();
        c.moveTo(1.2, -8.4); c.lineTo(9.6, -13); c.lineTo(9.9, -12.1); c.lineTo(0.8, -7.2); c.closePath();
        for (const q of PLANE) circ(q[0], q[1], q[2]);
      });
      if (b === 3) { glow(4.5, -7.5, 3.5, '255,200,120', 0.7); c.fillStyle = '#ffe2a0'; c.fillRect(4.1, -8.3, 0.8, 1.2); c.fillStyle = P.sil; c.fillRect(4.4, -9.6, 0.2, 1.3); }
    }
    if (perched > 0) {
      const sp = roostSpots(b, perched);
      c.fillStyle = P.bird; c.beginPath();
      for (let k = 0; k < sp.length; k += 3) {
        const x = sp[k], y = sp[k + 1], f = sp[k + 2], bob = Math.sin(t * 3 + k) * 0.06;
        c.moveTo(x + 0.55, y - 0.36); c.ellipse(x, y - 0.36, 0.55, 0.36, -0.25 * f, 0, TAU);
        circ(x + f * 0.46, y - 0.78 + bob, 0.27);
        c.moveTo(x - f * 0.4, y - 0.3); c.lineTo(x - f * 1.05, y + 0.12); c.lineTo(x - f * 0.35, y - 0.05);
      }
      c.fill();
    }
  }
  function drawWires(L) {
    c.strokeStyle = hexA(P.sil, 0.95); c.lineWidth = 0.17; c.beginPath();
    for (const w of L.wires) {
      if (w.x2 < CX - 2 || w.x1 > CX + V.vw + 2) continue;
      c.moveTo(w.x1, w.y1); c.quadraticCurveTo((w.x1 + w.x2) / 2, (w.y1 + w.y2) / 2 + 2 * w.sag, w.x2, w.y2);
    }
    c.stroke();
  }
  function drawGusts(L, t) {
    for (const g of L.gusts) {
      if (g.x1 < CX - 2 || g.x0 > CX + V.vw + 2) continue;
      const up = g.fy < 0, n = Math.round((g.x1 - g.x0) / 2.4), span = GY - CY;
      const gr = c.createLinearGradient(g.x0, 0, g.x1, 0);
      const tint = up ? '255,255,255' : '90,70,170';
      gr.addColorStop(0, 'rgba(' + tint + ',0)'); gr.addColorStop(0.2, 'rgba(' + tint + ',.1)'); gr.addColorStop(0.8, 'rgba(' + tint + ',.1)'); gr.addColorStop(1, 'rgba(' + tint + ',0)');
      c.fillStyle = gr; c.fillRect(g.x0, CY - 6, g.x1 - g.x0, span + 6);
      c.strokeStyle = 'rgba(255,255,255,.42)'; c.lineWidth = 0.2; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i < n; i++) {
        const e = Math.min(1, (i + 0.5) / 3, (n - i - 0.5) / 3);
        if (e < 0.34) continue;
        const x = g.x0 + (i + 0.5) * (g.x1 - g.x0) / n + Math.sin(t * 2 + i) * 0.4, sp = 16 + hash(i * 7 + 1) * 10, ln = 2.6 + hash(i * 3) * 2.4;
        const y0 = (hash(i) * span + t * sp) % span, y = up ? GY - y0 : CY + y0, d = up ? -1 : 1;
        c.moveTo(x, y - d * ln); c.lineTo(x, y);
        c.moveTo(x - 0.7, y - d * 0.7); c.lineTo(x, y); c.lineTo(x + 0.7, y - d * 0.7);
      }
      c.stroke(); c.lineCap = 'butt';
    }
  }

  const BP = [0.62, 0, 0.12, 0.13, -0.18, 0.95, -0.28, 0.1, -0.72, 0.2, -0.6, 0, -0.72, -0.2, -0.28, -0.1, -0.18, -0.95, 0.12, -0.13];
  function bird(g, x, y, hx, hy, sc, sp) {
    for (let k = 0; k < 20; k += 2) {
      let lx = BP[k], ly = BP[k + 1];
      if (k === 4 || k === 16) { ly *= sp; lx -= 0.14 * (1 - sp); }
      lx *= sc; ly *= sc;
      const X = x + lx * hx - ly * hy, Y = y + lx * hy + ly * hx;
      if (k === 0) g.moveTo(X, Y); else g.lineTo(X, Y);
    }
    g.closePath();
  }
  function sitBird(g, x, y, f, bob) {
    g.moveTo(x + 0.6, y - 0.38); g.ellipse(x, y - 0.38, 0.6, 0.38, -0.25 * f, 0, TAU);
    g.moveTo(x + f * 0.48 + 0.28, y - 0.8 + bob); g.arc(x + f * 0.48, y - 0.8 + bob, 0.28, 0, TAU);
    g.moveTo(x + f * 0.7, y - 0.88 + bob); g.lineTo(x + f * 1.05, y - 0.78 + bob); g.lineTo(x + f * 0.7, y - 0.7 + bob);
    g.moveTo(x - f * 0.4, y - 0.3); g.lineTo(x - f * 1.08, y + 0.14); g.lineTo(x - f * 0.36, y - 0.05);
  }
  function drawFlock(S, t, fade) {
    cam();
    const B = S.birds, v = S.v, cols = [mix(P.bird, P.sky[1], 0.36), mix(P.bird, P.sky[1], 0.16), P.bird], scs = [0.8, 0.92, 1.05];
    c.globalAlpha = fade;
    for (let z = 0; z < 3; z++) {
      const z0 = z / 3, z1 = z === 2 ? 2 : (z + 1) / 3;
      c.fillStyle = cols[z]; c.beginPath();
      for (let i = 0; i < B.length; i++) {
        const b = B[i];
        if (b.st !== 0 || b.z < z0 || b.z >= z1) continue;
        let hx = b.vx + v, hy = b.vy; const l = Math.sqrt(hx * hx + hy * hy) || 1; hx /= l; hy /= l;
        bird(c, b.x, b.y, hx, hy, scs[z], 0.22 + 0.78 * (0.5 + 0.5 * Math.sin(b.ph)));
      }
      c.fill();
    }
    let any = false;
    c.fillStyle = '#ffd84a'; c.beginPath();
    for (let i = 0; i < B.length; i++) {
      const b = B[i];
      if (b.st !== 0 || b.hl <= 0) continue;
      let hx = b.vx + v, hy = b.vy; const l = Math.sqrt(hx * hx + hy * hy) || 1; hx /= l; hy /= l;
      bird(c, b.x, b.y, hx, hy, 1, 0.22 + 0.78 * (0.5 + 0.5 * Math.sin(b.ph))); any = true;
    }
    if (any) c.fill();
    c.globalAlpha = 1;
  }
  function drawDown(S, t) {
    const B = S.birds;
    let n1 = 0, n2 = 0;
    tr(CX, 1);
    c.fillStyle = mix(P.bird, '#ffffff', 0.16); c.beginPath();
    for (let i = 0; i < B.length; i++) {
      const b = B[i];
      if (b.st === 1) { bird(c, b.wx, b.wy, Math.cos(b.rot), Math.sin(b.rot), 0.95, 0.35); n1++; }
      else if (b.st === 2) { const w = Math.sin(t * 9 + i); bird(c, b.wx, b.wy - 0.25, 0.97, 0.22 * Math.sin(t * 3 + i), 0.9, 0.45 + 0.4 * w); n2++; }
    }
    if (n1 + n2) c.fill();
    if (!n2) return;
    for (let pass = 0; pass < 2; pass++) {
      c.strokeStyle = pass ? 'rgba(255,216,74,.95)' : 'rgba(255,255,255,.45)'; c.lineWidth = pass ? 0.26 : 0.18; c.beginPath();
      for (let i = 0; i < B.length; i++) {
        const b = B[i];
        if (b.st !== 2 || (b.sv > 0.9 ? 1 : 0) !== pass) continue;
        circ(b.wx, b.wy - 0.5, 1.7 + 0.5 * Math.sin(t * 7 + i));
      }
      c.stroke();
    }
  }
  function drawStrays(S, t) {
    tr(CX, 1);
    c.font = '800 2.6px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    for (let gI = 0; gI < S.strays.length; gI++) {
      const g = S.strays[gI];
      if (g.st) continue;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < g.n; k++) { const x = g.X[k], y = g.Y[k]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < CX - 5 || x0 > CX + V.vw + 5 || (x0 === 0 && x1 === 0)) continue;
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.max(x1 - x0, y1 - y0) / 2 + 3.2;
      glow(cx, cy, R * 1.9, '255,214,90', 0.62 + 0.2 * Math.sin(t * 4 + gI));
      for (let ps = 0; ps < 2; ps++) {
        c.fillStyle = ps ? P.bird : '#ffd34d'; c.beginPath();
        if (g.ty === 0) for (let k = 0; k < g.n; k++) {
          if (ps) sitBird(c, g.X[k], g.Y[k], g.F[k], Math.abs(Math.sin(t * 2.6 + k * 1.7)) * 0.12);
          else circ(g.X[k] + g.F[k] * 0.2, g.Y[k] - 0.55, 1.1);
        }
        else for (let k = 0; k < g.n; k++) {
          const a = g.a0 + t * g.w + k * TAU / g.n;
          let hx = -Math.sin(a) * g.w, hy = Math.cos(a) * 0.55 * g.w; const l = Math.sqrt(hx * hx + hy * hy) || 1;
          bird(c, g.X[k], g.Y[k], hx / l, hy / l, ps ? 0.95 : 1.45, 0.22 + 0.78 * (0.5 + 0.5 * Math.sin(t * 40 + k * 2.1)));
        }
        c.fill();
      }
      c.strokeStyle = 'rgba(255,224,102,' + (0.55 + 0.3 * Math.sin(t * 5 + gI)) + ')'; c.lineWidth = 0.32; c.setLineDash([1.1, 0.9]); c.lineDashOffset = -t * 3;
      c.beginPath(); circ(cx, cy, R + 0.4 * Math.sin(t * 4 + gI)); c.stroke(); c.setLineDash([]);
      const ly = y0 - (g.ty === 0 ? 2.2 : 2.6), s = '+' + g.n;
      c.lineWidth = 0.5; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText(s, cx, ly); c.fillStyle = '#ffe066'; c.fillText(s, cx, ly);
    }
  }
  const FP = [1.7, 0, 0.9, 0.35, 0.2, 0.45, -1.3, 1.9, -0.5, 0.5, -1.6, 0.42, -2.3, 0, -1.6, -0.42, -0.5, -0.5, -1.3, -1.9, 0.2, -0.45, 0.9, -0.35];
  function drawFalcon(S, t) {
    const f = S.fal;
    cam();
    if (f.ph === 1) {
      const mx = clamp(f.x, 3.5, V.vw - 3.5), my = clamp(f.y, V.hb + 3.2, V.top + V.vh - 5);
      c.lineWidth = f.lk ? 0.5 : 0.3; c.strokeStyle = f.lk ? 'rgba(255,45,60,.95)' : 'rgba(255,120,120,.75)';
      if (!f.lk) { c.setLineDash([1.4, 1.1]); c.lineDashOffset = -t * 6; }
      c.beginPath(); c.moveTo(mx, my); c.lineTo(f.ax, f.ay); c.stroke();
      c.setLineDash([]);
      const r = f.lk ? 3 : 3.6 + 0.4 * Math.sin(t * 9);
      c.beginPath(); circ(f.ax, f.ay, r);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; c.moveTo(f.ax + Math.cos(a) * (r - 1), f.ay + Math.sin(a) * (r - 1)); c.lineTo(f.ax + Math.cos(a) * (r + 1.2), f.ay + Math.sin(a) * (r + 1.2)); }
      c.stroke();
      if (f.lk && (t * 7) % 1 < 0.5) { c.fillStyle = 'rgba(255,45,60,.18)'; c.beginPath(); circ(f.ax, f.ay, r); c.fill(); }
      const pu = 1 + 0.12 * Math.sin(t * 14);
      glow(mx, my, 6, '255,60,70', 0.5);
      c.fillStyle = '#ff3b4a'; c.beginPath(); circ(mx, my, 2.2 * pu); c.fill(); c.strokeStyle = INK; c.lineWidth = 0.32; c.stroke();
      c.fillStyle = '#fff'; c.font = '800 3.2px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', mx, my + 0.2);
      c.textBaseline = 'alphabetic';
      return;
    }
    const sp = Math.sqrt(f.vx * f.vx + f.vy * f.vy) || 1, hx = f.vx / sp, hy = f.vy / sp, sc = 1.8;
    c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 1.3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(f.x - hx * 11, f.y - hy * 11); c.lineTo(f.x - hx * 2, f.y - hy * 2); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = '#3a2418'; c.beginPath();
    for (let k = 0; k < FP.length; k += 2) { const lx = FP[k] * sc, ly = FP[k + 1] * sc, X = f.x + lx * hx - ly * hy, Y = f.y + lx * hy + ly * hx; if (k) c.lineTo(X, Y); else c.moveTo(X, Y); }
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,214,170,.4)'; c.lineWidth = 0.3; c.beginPath(); c.moveTo(f.x + hx * 2.6, f.y + hy * 2.6); c.lineTo(f.x - hx * 3, f.y - hy * 3); c.stroke();
    c.fillStyle = '#ffd84a'; c.beginPath(); circ(f.x + hx * 2.3 - hy * 0.3, f.y + hy * 2.3 + hx * 0.3, 0.22); c.fill();
    if (f.got.length) {
      c.fillStyle = P.bird; c.beginPath();
      for (let k = 0; k < f.got.length; k++) { const o = (k - 1) * 0.9; bird(c, f.x - hx * 1.4 - hy * o, f.y - hy * 1.4 + hx * o, hx, hy, 0.85, 0.3); }
      c.fill();
    }
  }

  const PT = [];
  function feathers(wx, wy, n) { for (let k = 0; k < n; k++) PT.push({ k: 0, x: wx, y: wy, vx: (Math.random() - 0.5) * 7, vy: -1 - Math.random() * 4, r: Math.random() * TAU, vr: (Math.random() - 0.5) * 9, t: 0, life: 1.1 + Math.random() * 0.7 }); }
  function popText(x, y, s) { PT.push({ k: 1, x, y, vy: -7, t: 0, life: 1.15, s }); }
  function sparks(x, y, n) { for (let k = 0; k < n; k++) { const a = Math.random() * TAU, v = 5 + Math.random() * 9; PT.push({ k: 2, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.5 + Math.random() * 0.35 }); } }
  function drawPT(dt) {
    if (!PT.length) return;
    let j = 0;
    for (let i = 0; i < PT.length; i++) { const p = PT[i]; p.t += dt; if (p.t < p.life) PT[j++] = p; }
    PT.length = j;
    tr(CX, 1);
    c.fillStyle = mix(P.bird, '#ffffff', 0.4);
    for (const p of PT) {
      if (p.k !== 0) continue;
      p.vy = Math.min(3.2, p.vy + 6 * dt); p.vx *= 1 - Math.min(1, dt * 1.6); p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      c.globalAlpha = 1 - p.t / p.life; c.beginPath(); c.ellipse(p.x + Math.sin(p.t * 6 + p.r) * 0.3, p.y, 0.55, 0.18, p.r, 0, TAU); c.fill();
    }
    cam();
    c.fillStyle = '#ffe066';
    for (const p of PT) {
      if (p.k !== 2) continue;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - Math.min(1, dt * 4); p.vy *= 1 - Math.min(1, dt * 4);
      c.globalAlpha = 1 - p.t / p.life; c.fillRect(p.x - 0.22, p.y - 0.22, 0.44, 0.44);
    }
    c.font = '800 3.4px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.lineWidth = 0.55; c.lineJoin = 'round';
    for (const p of PT) {
      if (p.k !== 1) continue;
      p.y += p.vy * dt; p.vy *= 1 - Math.min(1, dt * 2.5);
      const k = p.t / p.life, s = k < 0.15 ? 0.6 + k / 0.15 * 0.5 : 1.1 - Math.min(0.1, (k - 0.15));
      c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      c.save(); c.translate(p.x, p.y); c.scale(s, s); c.strokeStyle = INK; c.strokeText(p.s, 0, 0); c.fillStyle = '#ffe066'; c.fillText(p.s, 0, 0); c.restore();
    }
    c.globalAlpha = 1;
  }

  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const daySeed = (s) => s.split('-').reduce((a, x) => a * 100 + +x, 0);
  const clock = (d) => { const sn = Math.floor(d / 10); return Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0') + '.' + (d % 10); };
  const birdsTx = (p, en) => p + (en ? (p === 1 ? ' bird' : ' birds') : ' kuş');
  const FINE = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
  const done = (i) => !!(save.lv[SG.SPECS[i].id] && save.lv[SG.SPECS[i].id].s);
  const unlocked = (i) => i === 0 || done(i - 1);
  const nextLv = () => { for (let i = 0; i < NL; i++) if (!done(i)) return i; return -1; };
  const TAGS = { 5: 1, 12: 1 };
  const LB = window.RidsSiralama ? RidsSiralama({
    panolar: [{ id: 'sg-gunluk-' + today().replace(/-/g, ''), tr: 'Günün Uçuşu', en: 'Daily Flight' }].concat(SG.SPECS.map((sp) => ({ id: 'sg-' + sp.id, tr: 'Bölüm ' + sp.id, en: 'Level ' + sp.id }))),
    dil: () => (EN ? 'en' : 'tr'),
    renk: '#ff9a3d',
    bicim: (k, dl) => birdsTx(k.p, dl === 'en') + ' · ' + RidsSiralama.sure(k.d),
    olay: (ad) => say('siralama/' + ad, 'sıralama: ' + ad),
  }) : null;
  const lbBoard = (d) => (d.kind === 'lv' ? 'sg-' + d.id : 'sg-gunluk-' + d.d.replace(/-/g, ''));

  let screen = 'home', G = null, DM = null, ptr = null, chirpT = 0;
  const keys = { u: 0, d: 0, l: 0, r: 0, h: 0 };
  const OVS = ['helpOv', 'pauseOv', 'setOv', 'loseOv'].map($);
  const blocked = () => { for (const e of OVS) if (!e.hidden) return true; return !!document.hidden; };
  const ovOpen = () => !!document.querySelector('.ov:not([hidden])');

  function show(id) {
    for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id);
    screen = id;
    document.body.classList.toggle('menu', id === 'home');
    document.body.classList.toggle('list', id === 'levels' || id === 'records');
    if (id !== 'game') { wingOff(); ptr = null; if (!DM) startDemo(); }
    if (id === 'home') updateHome();
    if (id === 'levels') drawLevels();
    if (id === 'records') renderRecords();
  }
  function startDemo() {
    const n = nextLv(), b = n < 0 ? 3 : clamp(Math.floor(n / GROUP), 0, 3);
    setBiome(b);
    DM = { S: SG.sim(SG.demo(b), { viewW: V.vw }), t: 0 };
    DM.S.camX = 60;
  }
  function stepDemo(dt) {
    const S2 = DM.S; DM.t += dt;
    const t = DM.t;
    S2.setTarget(V.vw * (0.5 + 0.28 * Math.sin(t * 0.29)), 50 + 13 * Math.sin(t * 0.43 + 1.2));
    S2.hold = Math.sin(t * 0.21) > 0.55;
    const n = Math.max(1, Math.ceil(dt * 60 - 0.01)), h = dt / n;
    for (let k = 0; k < n; k++) S2.step(h);
    S2.ev.length = 0;
  }

  function start(def) {
    for (const id of ['winOv', 'loseOv', 'pauseOv']) $(id).hidden = true;
    setBiome(def.L.b);
    G = { def, S: SG.sim(def.L, { viewW: V.vw }), over: false, fin: false, tipT: 0, tipQ: [], hurtT: 0, bumpT: 0, seen: {}, n: -1, st: -1, pg: -1 };
    PT.length = 0; DM = null; ptr = null;
    for (const k in keys) keys[k] = 0;
    show('game'); resize();
    hud(); showTip('');
    if (def.tip) G.tipQ.push(def.tip);
    wingOn(); chirpT = 0.4;
    if (!save.help) openHelp();
  }
  function openLevel(i) {
    i = clamp(i, 0, NL - 1);
    const sp = SG.SPECS[i];
    let tip = '';
    if (i === 0) tip = FINE ? TX('Fareyi oynat, sürü peşinden uçar', 'Move the mouse, the flock follows') : TX('Parmağını kaydır, sürü peşinden uçar', 'Slide your finger, the flock follows');
    else if (i === 1 && FINE) tip = TX('Tuşu basılı tutunca sürü sıkışır', 'Hold the button to tighten the flock');
    start({ kind: 'lv', i, id: sp.id, L: SG.level(i), title: TX('Bölüm ', 'Level ') + sp.id, tip });
    say('basladi', 'bölüm başladı'); say('mod/b' + sp.id, 'mod: bölüm ' + sp.id);
  }
  function openDaily() {
    const d = today();
    start({ kind: 'daily', d, L: SG.daily(daySeed(d)), title: TX('Günün Uçuşu', 'Daily Flight'), tip: '' });
    say('basladi', 'bölüm başladı'); say('mod/gunluk', 'mod: günün uçuşu');
  }
  function restart() { for (const id of ['winOv', 'loseOv', 'pauseOv']) $(id).hidden = true; if (G.def.kind === 'lv') openLevel(G.def.i); else openDaily(); }
  function leave() { for (const id of ['winOv', 'loseOv', 'pauseOv']) $(id).hidden = true; show(G && G.def.kind === 'lv' ? 'levels' : 'home'); }

  function showTip(s) { const e = $('tip'); e.textContent = s; e.hidden = !s; }
  function tipOnce(key, s) { if (save.tips[key] || G.seen['t' + key]) return; G.seen['t' + key] = 1; save.tips[key] = 1; store(); G.tipQ.push(s); }
  function hud() {
    const S2 = G.S, n = S2.alive;
    if (n !== G.n) { G.n = n; $('birdN').textContent = n; }
    const r = n / S2.max, st = r >= STAR3 ? 3 : r >= STAR2 ? 2 : 1;
    if (st !== G.st) { G.st = st; Array.prototype.forEach.call($('liveStars').children, (im, j) => im.classList.toggle('on', j < st)); }
    const pg = Math.round(clamp((S2.camX + S2.fx) / S2.L.len, 0, 1) * 400);
    if (pg !== G.pg) { G.pg = pg; $('progBar').style.width = (pg / 4) + '%'; }
  }
  function pill(cls) {
    const now = performance.now(), e = $('birdPill'), k = cls === 'hurt' ? 'hurtT' : 'bumpT';
    if (now - G[k] < 280) return;
    G[k] = now;
    e.classList.remove('hurt', 'bump'); void e.offsetWidth; e.classList.add(cls);
  }
  function events(S2) {
    for (const e of S2.ev) {
      switch (e.k) {
        case 'hit': Sfx.hit(); feathers(S2.camX + e.x, e.y, 3); pill('hurt'); tipOnce('gr', TX('Düşen kuşun yanından alçaktan geç, sürüye döner', 'Fly low past a fallen bird and it rejoins')); break;
        case 'back': Sfx.back(); popText(e.x, e.y - 1.6, '+1'); pill('bump'); break;
        case 'join': Sfx.join(e.n); popText(e.x, e.y - 2.6, '+' + e.n); sparks(e.x, e.y, 12); pill('bump'); vib(15); break;
        case 'warn': Sfx.warn(); vib([30, 60, 30]); tipOnce('fal', TX('Doğan! Kırmızı çizgi sabitlenince sürüyü kenara çek', 'Falcon! When the red line locks, pull the flock aside')); break;
        case 'lock': Sfx.lock(); break;
        case 'dive': Sfx.dive(); break;
        case 'catch': Sfx.caught(); feathers(S2.camX + e.x, e.y, 6); pill('hurt'); vib(25); break;
        case 'done': Sfx.done(); vib([20, 40, 20]); G.tipQ.length = 0; G.tipT = 0; showTip(''); break;
        case 'fail':
          G.over = true; Sfx.lose(); wingOff(); vib(120); say('kaybetti', 'kaybetti');
          setTimeout(() => { if (G && G.over && screen === 'game') $('loseOv').hidden = false; }, 1300);
          break;
      }
    }
    S2.ev.length = 0;
  }
  function stepGame(dt) {
    const S2 = G.S;
    const kx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), ky = (keys.d ? 1 : 0) - (keys.u ? 1 : 0);
    if (kx || ky) S2.setTarget(S2.tx + kx * 42 * dt, S2.ty + ky * 42 * dt);
    S2.hold = !!ptr || !!keys.h;
    const n = Math.max(1, Math.ceil(dt * 60 - 0.01)), h = dt / n;
    for (let k = 0; k < n; k++) { S2.step(h); if (S2.ev.length) events(S2); }
    hud();
    if (!G.seen.st) for (const g of S2.strays) if (!g.st && g.X[0] > S2.camX && g.X[0] < S2.camX + V.vw * 0.92) { G.seen.st = 1; tipOnce('st', TX('Işıldayan kuşların yanından geç, sürüye katılsınlar', 'Fly past the glowing birds so they join the flock')); break; }
    if (!G.seen.gu && S2.L.gusts.length) for (const g of S2.L.gusts) if (g.x0 < S2.camX + V.vw * 0.85 && g.x1 > S2.camX) { G.seen.gu = 1; tipOnce('gu', TX('Rüzgâr şeridi sürüyü yukarı ya da aşağı iter', 'Wind strips push the flock up or down')); break; }
    if (G.tipT > 0) { G.tipT -= dt; if (G.tipT <= 0) showTip(''); }
    else if (G.tipQ.length && !S2.done) { showTip(G.tipQ.shift()); G.tipT = 4.2; }
    if (!G.over) {
      wingSet(S2.done ? 0.0001 : 0.008 + 0.037 * Math.min(1, S2.alive / 150), 380 + S2.v * 15 + (S2.hold ? 90 : 0));
      chirpT -= dt;
      if (chirpT <= 0) { Sfx.chirp(); chirpT = (S2.done ? 0.1 : 0.24) + Math.random() * (S2.done ? 30 : 54) / Math.max(15, S2.alive); }
    }
    if (S2.done && !G.fin && S2.t - S2.doneT > 2.7) { G.fin = true; finish(); }
  }

  function finish() {
    if (!G || screen !== 'game') return;
    const S2 = G.S, d = G.def, saved = S2.saved, max = S2.max, r = saved / max, s = r >= STAR3 ? 3 : r >= STAR2 ? 2 : 1, dz = Math.max(100, Math.round(S2.doneT * 10));
    wingOff(); Sfx.win();
    if (d.kind === 'lv') {
      const rec = save.lv[d.id] || {}, first = !rec.s;
      save.lv[d.id] = { s: Math.max(rec.s || 0, s), b: Math.max(rec.b || 0, saved) };
      say('bitti', 'bölüm bitti'); say('sonuc/' + s + 'y', 'sonuç: ' + s + ' yıldız');
      if (first && [1, 10, 20, 30, 40].indexOf(d.id) >= 0) say('ilk/' + d.id, 'ilk kez bitirdi: ' + d.id);
      $('winTitle').textContent = s === 3 ? TX('Mükemmel!', 'Perfect!') : TX('Harika!', 'Great!');
      $('winNext').hidden = d.i >= NL - 1;
      $('winNext').firstChild.textContent = TX('Sonraki bölüm', 'Next level');
    } else {
      const D = save.daily, first = !(D.d === d.d && D.done);
      if (first) {
        const y = new Date(); y.setDate(y.getDate() - 1);
        const yd = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
        D.streak = D.last === yd ? D.streak + 1 : 1; D.last = d.d; D.d = d.d; D.done = true;
      }
      say('bitti', 'bölüm bitti'); say('gunluk/bitti', 'günün uçuşu bitti');
      $('winTitle').textContent = TX('Günün uçuşu tamam!', 'Daily flight done!');
      $('winNext').hidden = false; $('winNext').firstChild.textContent = TX('Bölümlere devam', 'Back to levels');
    }
    store();
    Array.prototype.forEach.call($('winStars').children, (im, j) => { im.classList.remove('on'); void im.offsetWidth; im.classList.toggle('on', j < s); });
    $('winSaved').textContent = saved;
    $('winLost').textContent = Math.max(0, S2.L.start + S2.joined - saved);
    $('winTime').textContent = clock(dz);
    const need = Math.ceil(max * STAR3 - 1e-9);
    $('winTip').hidden = s === 3;
    $('winTip').textContent = TX('3 yıldız için ' + need + ' kuşu tüneğe getir. Yoldaki kuşları toplamayı unutma.', 'Bring ' + need + ' birds to the roost for 3 stars. Pick up the birds along the way.');
    if (LB) LB.bitti($('lbSlot'), lbBoard(d), { s: dz - saved * 100000, d: dz, p: saved });
    $('winOv').hidden = false;
  }
  $('winNext').addEventListener('click', () => {
    $('winOv').hidden = true; Sfx.tap();
    if (G.def.kind === 'lv') openLevel(G.def.i + 1);
    else { const n = nextLv(); openLevel(n < 0 ? NL - 1 : n); }
  });
  $('winRetry').addEventListener('click', () => { Sfx.tap(); say('tekrar', 'tekrar oynadı'); restart(); });
  $('winLevels').addEventListener('click', () => { Sfx.tap(); leave(); });
  $('loseRestart').addEventListener('click', () => { Sfx.tap(); say('tekrar', 'baştan başladı'); restart(); });
  $('loseLevels').addEventListener('click', () => { Sfx.tap(); leave(); });
  $('restartBtn').addEventListener('click', () => { if (!G) return; Sfx.tap(); say('tekrar', 'baştan başladı'); restart(); });

  function pause(on) {
    if (!G || screen !== 'game') return;
    if (on) {
      if (G.over || G.fin) return;
      $('pauseTx').textContent = G.def.title + ' · ' + birdsTx(G.S.alive, EN);
      setUI(); $('pauseOv').hidden = false; wingSet(0.0001, 500); ptr = null;
    } else { $('pauseOv').hidden = true; actx(); wingOn(); }
  }
  $('pauseBtn').addEventListener('click', () => { Sfx.tap(); pause(true); });
  $('pauseGo').addEventListener('click', () => { Sfx.tap(); pause(false); });
  $('pauseRestart').addEventListener('click', () => { Sfx.tap(); say('tekrar', 'baştan başladı'); restart(); });
  $('pauseLevels').addEventListener('click', () => { Sfx.tap(); leave(); });
  $('pauseSfx').addEventListener('click', () => { save.sfx = !save.sfx; store(); setUI(); if (save.sfx) { actx(); Sfx.tap(); } else wingOff(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { wingOff(); if (screen === 'game' && G && !G.over && !G.fin && !ovOpen()) pause(true); }
  });

  const gv = $('game');
  function toWorld(cx, cy) { return { x: cx / V.u, y: cy / V.u + V.top }; }
  gv.addEventListener('pointerdown', (e) => {
    if (!G || G.over || e.target.closest('button')) return;
    actx(); wingOn();
    const S2 = G.S, p = toWorld(e.clientX, e.clientY);
    if (e.pointerType === 'mouse') { ptr = { id: e.pointerId, m: 1 }; S2.setTarget(p.x, p.y); }
    else ptr = { id: e.pointerId, m: 0, sx: p.x, sy: p.y };
    try { gv.setPointerCapture(e.pointerId); } catch (er) {}
  });
  gv.addEventListener('pointermove', (e) => {
    if (!G || G.over) return;
    const S2 = G.S, p = toWorld(e.clientX, e.clientY);
    if (e.pointerType === 'mouse') { if (!ptr || ptr.m) S2.setTarget(p.x, p.y); return; }
    if (!ptr || ptr.id !== e.pointerId) return;
    S2.setTarget(S2.tx + (p.x - ptr.sx) * 1.15, S2.ty + (p.y - ptr.sy) * 1.15);
    ptr.sx = p.x; ptr.sy = p.y;
  });
  const up = (e) => { if (ptr && ptr.id === e.pointerId) ptr = null; };
  gv.addEventListener('pointerup', up); gv.addEventListener('pointercancel', up);
  const KM = { ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd', ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ' ': 'h' };
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('helpOv').hidden) { $('helpOv').hidden = true; save.help = true; store(); return; }
      if (!$('setOv').hidden) { $('setOv').hidden = true; return; }
      if (screen === 'game') { if (!$('pauseOv').hidden) pause(false); else if (G && !G.over && !G.fin) pause(true); return; }
      if (screen !== 'home') show('home');
      return;
    }
    if (screen !== 'game' || !G) return;
    const k = KM[e.key];
    if (k) { keys[k] = 1; e.preventDefault(); actx(); wingOn(); }
    if (e.key === 'p' || e.key === 'P') pause($('pauseOv').hidden);
  });
  addEventListener('keyup', (e) => { const k = KM[e.key]; if (k) keys[k] = 0; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = 0; ptr = null; });

  function openHelp() { $('helpOv').hidden = false; drawHelpPic(); }
  $('helpOk').addEventListener('click', () => { $('helpOv').hidden = true; save.help = true; store(); actx(); if (screen === 'game') wingOn(); });
  for (const b of document.querySelectorAll('.back')) b.addEventListener('click', () => { Sfx.tap(); show('home'); });
  function setUI() { for (const id of ['setSfx', 'pauseSfx']) $(id).lastChild.classList.toggle('on', save.sfx); $('setVib').lastChild.classList.toggle('on', save.vib); }
  for (const b of document.querySelectorAll('.setBtn')) b.addEventListener('click', () => { actx(); Sfx.tap(); setUI(); $('setOv').hidden = false; });
  $('setSfx').addEventListener('click', () => { save.sfx = !save.sfx; store(); setUI(); if (save.sfx) { actx(); Sfx.tap(); } else wingOff(); });
  $('setVib').addEventListener('click', () => { save.vib = !save.vib; store(); setUI(); vib(20); Sfx.tap(); });
  $('setHelp').addEventListener('click', () => { $('setOv').hidden = true; openHelp(); });
  $('setOk').addEventListener('click', () => { $('setOv').hidden = true; Sfx.tap(); });
  if (!FINE) for (const e of document.querySelectorAll('.keys')) e.hidden = true;

  function drawHelpPic() {
    const hc = $('helpPic'), d = Math.min(2.5, window.devicePixelRatio || 1), W = 300, H = 130, Q = BI[0];
    hc.width = W * d; hc.height = H * d;
    const g = hc.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    const gr = g.createLinearGradient(0, 0, 0, 108);
    gr.addColorStop(0, Q.sky[0]); gr.addColorStop(0.6, Q.sky[1]); gr.addColorStop(1, Q.sky[2]);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = Q.sun; g.beginPath(); g.arc(250, 78, 13, 0, TAU); g.fill();
    g.fillStyle = Q.far; g.beginPath(); g.moveTo(0, 110); for (let x = 0; x <= W; x += 10) g.lineTo(x, 96 - 8 * Math.sin(x * 0.03) - 4 * Math.sin(x * 0.08)); g.lineTo(W, 110); g.fill();
    g.fillStyle = Q.gnd[1]; g.fillRect(0, 108, W, 22);
    g.fillStyle = Q.sil;
    g.beginPath(); for (const q of [[214, 50, 14], [201, 63, 10], [227, 62, 11], [214, 66, 10]]) { g.moveTo(q[0] + q[2], q[1]); g.arc(q[0], q[1], q[2], 0, TAU); } g.rect(211, 66, 6, 43); g.fill();
    g.beginPath(); g.moveTo(268, 109); g.lineTo(262, 40); g.quadraticCurveTo(268, 22, 274, 40); g.lineTo(272, 109); g.fill();
    g.beginPath(); g.ellipse(268, 66, 6, 26, 0, 0, TAU); g.fill();
    const rg = g.createRadialGradient(176, 26, 0, 176, 26, 22);
    rg.addColorStop(0, 'rgba(255,214,90,.8)'); rg.addColorStop(1, 'rgba(255,214,90,0)');
    g.fillStyle = rg; g.fillRect(150, 0, 54, 52);
    g.fillStyle = Q.bird; g.beginPath();
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5; g.save(); g.translate(177 + Math.cos(a) * 9, 26 + Math.sin(a) * 5); g.scale(4.6, 4.6); bird(g, 0, 0, -Math.sin(a), Math.cos(a) * 0.5, 1, 0.7); g.restore(); }
    g.fill();
    g.beginPath();
    for (let k = 0; k < 34; k++) {
      const a = hash(k) * TAU, rr = Math.sqrt(hash(k + 50)) * 24, x = 114 + Math.cos(a) * rr * 1.35, y = 56 + Math.sin(a) * rr * 0.72;
      g.save(); g.translate(x, y); g.scale(4.8, 4.8); bird(g, 0, 0, 0.97, 0.22 * Math.sin(k), 1, 0.25 + 0.75 * hash(k + 9)); g.restore();
    }
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(40, 104); g.quadraticCurveTo(52, 70, 82, 62); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(40, 104, 11, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(40, 104, 17, 0, TAU); g.fill();
  }

  function drawLevels() {
    const box = $('lvList'); box.innerHTML = '';
    let sum = 0; for (const sp of SG.SPECS) sum += (save.lv[sp.id] && save.lv[sp.id].s) || 0;
    $('starSum').textContent = sum + '/' + NL * 3;
    const next = nextLv(), ic = '<svg viewBox="0 0 28 20"><path d="M2 9c4-1 7 0 9 3 2-5 7-9 15-10-4 3-6 7-7 11l4 2-6 1c-2 2-5 3-8 2l-2 1 1-3C6 14 4 12 2 9z"/></svg>';
    for (let gI = 0; gI * GROUP < NL; gI++) {
      const h = document.createElement('h3'); h.className = 'wTitle'; h.textContent = TX(BI[gI].tr, BI[gI].en); box.appendChild(h);
      const gd = document.createElement('div'); gd.className = 'lvGrid'; box.appendChild(gd);
      for (let i = gI * GROUP; i < Math.min((gI + 1) * GROUP, NL); i++) {
        const rec = save.lv[SG.SPECS[i].id], s = (rec && rec.s) || 0, open = unlocked(i);
        const el = document.createElement('button'); el.type = 'button';
        el.className = 'lv' + (i === next && open ? ' next' : ''); el.disabled = !open;
        const tag = TAGS[i] ? '<i class="tag">' + TX('YENİ', 'NEW') + '</i>' : '';
        el.innerHTML = open ? tag + '<b>' + (i + 1) + '</b><span class="mini">' + [0, 1, 2].map((j) => '<img src="../pocket-tilt/img/ic-star.webp" alt="" class="' + (j < s ? 'on' : '') + '">').join('') + '</span>' + (rec && rec.b ? '<small class="best">' + ic + rec.b + '</small>' : '')
          : tag + '<b>' + (i + 1) + '</b><span class="lk"><img src="../pocket-tilt/img/b-lock.webp" alt=""></span>';
        el.setAttribute('aria-label', TX('Bölüm ' + (i + 1) + (open ? ', ' + s + ' yıldız' : ', kilitli'), 'Level ' + (i + 1) + (open ? ', ' + s + ' stars' : ', locked')));
        if (open) el.addEventListener('click', () => { actx(); Sfx.tap(); openLevel(i); });
        gd.appendChild(el);
      }
    }
    if (next >= 0) setTimeout(() => { const el = box.querySelector('.lv.next'); if (el) el.scrollIntoView({ block: 'center' }); }, 30);
  }
  function updateHome() {
    const next = nextLv();
    $('playSub').textContent = next < 0 ? TX('Bütün bölümler bitti', 'All levels done') : TX('Bölüm ', 'Level ') + (next + 1);
    const D = save.daily, ok = D.d === today() && D.done;
    $('dailyBtn').classList.toggle('done', ok);
    $('dailySub').textContent = ok ? TX('Bitti · seri ' + D.streak, 'Done · streak ' + D.streak) : D.streak && D.last ? TX('Seri: ' + D.streak + ' gün', 'Streak: ' + D.streak + (D.streak === 1 ? ' day' : ' days')) : TX('Her gün yeni uçuş', 'A new flight every day');
  }
  $('playBtn').addEventListener('click', () => { actx(); Sfx.tap(); const n = nextLv(); openLevel(n < 0 ? NL - 1 : n); });
  $('levelsBtn').addEventListener('click', () => { actx(); Sfx.tap(); show('levels'); });
  $('dailyBtn').addEventListener('click', () => { actx(); Sfx.tap(); openDaily(); });
  if (LB) $('lbBtn').addEventListener('click', () => { actx(); Sfx.tap(); show('records'); }); else $('lbBtn').hidden = true;

  const esc = (x) => String(x).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  let recTab = -1, recNo = 0;
  function renderRecords() {
    if (recTab < 0) { const n = nextLv(); recTab = clamp(Math.floor((n < 0 ? NL - 1 : n) / GROUP), 0, BI.length - 1); }
    const tabs = $('recTabs'); tabs.innerHTML = '';
    BI.forEach((th, ti) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(ti === recTab));
      b.innerHTML = '<span>' + TX(th.tr, th.en) + '</span><small>' + (ti * GROUP + 1) + '-' + Math.min(NL, (ti + 1) * GROUP) + '</small>';
      b.addEventListener('click', () => { if (ti === recTab) return; Sfx.tap(); recTab = ti; renderRecords(); });
      tabs.appendChild(b);
    });
    fillRecords();
  }
  async function fillRecords() {
    const list = $('recList'), ti = recTab, no = ++recNo;
    list.scrollTop = 0;
    list.innerHTML = '<p class="recNone">' + TX('Yükleniyor…', 'Loading…') + '</p>';
    const ids = SG.SPECS.slice(ti * GROUP, (ti + 1) * GROUP).map((sp) => sp.id), dk = 'sg-gunluk-' + today().replace(/-/g, '');
    let res;
    try { res = await Promise.all([dk].concat(ids.map((id) => 'sg-' + id)).map((b) => LB.tumListe(b))); }
    catch (e) {
      if (no !== recNo) return;
      list.innerHTML = '<p class="recNone">' + TX('Sıralama yüklenemedi.', 'Could not load the leaderboard.') + '<br><button type="button" class="btn recRetry"><span>' + TX('Tekrar dene', 'Try again') + '</span></button></p>';
      list.querySelector('.recRetry').addEventListener('click', () => { Sfx.tap(); fillRecords(); });
      return;
    }
    if (no !== recNo || screen !== 'records') return;
    const uid = LB.benimUid(), th = BI[ti];
    let n = 0;
    const box = document.createElement('div'); box.className = 'recBox';
    const add = (v, bid, label, wide) => {
      if (!v || !v.length) return;
      n++;
      const top = v[0];
      let mine = null; if (uid) for (const x of v) if (x.uid === uid) { mine = x; break; }
      const rk = mine ? 1 + v.filter((x) => x.s < mine.s).length : 0;
      const row = document.createElement('button'); row.type = 'button'; row.className = 'recRow' + (rk === 1 ? ' me' : '');
      row.setAttribute('aria-label', label + ': ' + top.n + ', ' + birdsTx(top.p, EN) + ', ' + RidsSiralama.sure(top.d));
      row.innerHTML = '<b class="recNo' + (wide ? ' wide' : '') + '" style="--c1:' + th.meta + ';--c2:' + th.sky[2] + '">' + label + '</b>' +
        '<span class="recWho"><span class="recName"><i>🥇</i>' + esc(top.n) + '</span>' + (mine ? '<small>' + TX('Sen', 'You') + ': ' + rk + '. · ' + birdsTx(mine.p, EN) + ' · ' + RidsSiralama.sure(mine.d) + '</small>' : '') + '</span>' +
        '<span class="recT">' + birdsTx(top.p, EN) + '<small>' + RidsSiralama.sure(top.d) + '</small></span>';
      row.addEventListener('click', () => { Sfx.tap(); LB.ac(bid, 'tum'); });
      box.appendChild(row);
    };
    add(res[0], dk, TX('Günün', 'Daily'), true);
    ids.forEach((id, k) => add(res[k + 1], 'sg-' + id, String(id)));
    list.innerHTML = '';
    if (n) list.appendChild(box); else list.innerHTML = '<p class="recNone">' + TX('Bu bölümleri henüz kimse sıralamaya girerek bitirmedi.', 'Nobody has finished these levels on the leaderboard yet.') + '</p>';
  }

  function render(S2, t, dt) {
    CX = S2.camX;
    const L = S2.L, fin = L.len < 1e8, tt = S2.t, prog = fin ? clamp((S2.camX + S2.fx) / L.len, 0, 1) : 0.32;
    drawSky(prog, tt); drawFar(CX, tt); drawMid(CX, tt); drawGround(CX, tt, prog);
    tr(CX, 1);
    if (L.gusts.length) drawGusts(L, tt);
    let perched = 0, fade = 1;
    if (fin && S2.done) { const k = clamp((S2.t - S2.doneT - 0.7) / 1.6, 0, 1); perched = Math.round(k * Math.min(S2.saved, 80)); fade = 1 - 0.92 * k; }
    if (fin) drawRoost(L, tt, perched);
    const x0 = CX - 14, x1 = CX + V.vw + 14;
    for (let i = 0; i < L.obs.length; i++) { const o = L.obs[i]; if (o.cx + o.bb[2] < x0 || o.cx + o.bb[0] > x1) continue; at(o.cx, o.cy); DR[o.k](o, tt); }
    tr(CX, 1);
    if (L.wires.length) drawWires(L);
    if (S2.strays.length) drawStrays(S2, tt);
    drawDown(S2, tt);
    drawFlock(S2, tt, fade);
    if (S2.fal) drawFalcon(S2, tt);
    drawPT(dt);
  }
  let lastT = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now;
    let run = 0;
    if (screen === 'game' && G) { S = G.S; if (!blocked()) { stepGame(dt); run = 1; } else wingSet(0.0001, 500); }
    else if (DM) { S = DM.S; stepDemo(dt); run = 1; }
    else S = null;
    if (S) render(S, now / 1000, run ? dt : 0);
  }
  addEventListener('resize', () => { resize(); if (G) G.S.viewW = V.vw; if (DM) DM.S.viewW = V.vw; });
  resize();

  window.__sg = {
    open: (i) => openLevel(i), daily: () => openDaily(), get G() { return G; }, get S() { return S; }, get V() { return V; },
    run: (sec, fn) => { const S2 = G.S; for (let k = 0; k < sec * 60; k++) { if (fn) fn(S2); S2.step(1 / 60); if (S2.ev.length) events(S2); } hud(); },
  };
  show('home');
  requestAnimationFrame(frame);
})();
