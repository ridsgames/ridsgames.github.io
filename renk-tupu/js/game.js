'use strict';
(function () {
  const $ = (id) => document.getElementById(id);
  const LEVELS = window.RT_LEVELS, CAP = RT.CAP;
  const EN = !!(window.RidsDil && RidsDil.en), TX = (tr, en) => (EN ? en : tr);
  const COLORS = [
    ['#ff4d5e', '#ff97a1', '#b3122a'], ['#ff922b', '#ffc078', '#c2410c'], ['#ffd43b', '#fff3a3', '#d39e00'], ['#94d82d', '#d8f5a2', '#5c940d'],
    ['#22b573', '#8ce99a', '#0b7a47'], ['#22d3c5', '#a5f3eb', '#0e8f86'], ['#4dabf7', '#a5d8ff', '#1864ab'], ['#4c5bf0', '#9fa8ff', '#2730a6'],
    ['#a34ee8', '#d9a8ff', '#6a1fb0'], ['#ff6fb5', '#ffc2e0', '#c2186b'], ['#a8683a', '#d9a47a', '#6b3a16'], ['#e9edf2', '#ffffff', '#9aa5b4'],
  ];
  const THEMES = [
    { name: 'Laboratuvar', g: ['#0f3d73', '#1a73b8', '#36c2d6'], bok: ['#7ee8fa', '#d0f4ff', '#80ffdb'], wood: ['#c98a4b', '#9a5f2b', '#6e3f17'] },
    { name: 'Mercan', g: ['#3b1d5e', '#7a2e7e', '#d0597a'], bok: ['#ffb3c7', '#ffd6a5', '#f7a8ff'], wood: ['#d9a26a', '#a8703c', '#7a4a1f'] },
    { name: 'Gece Bahçesi', g: ['#0e2a2a', '#145a4a', '#2e8b57'], bok: ['#b8f28c', '#ffe066', '#8cf2d2'], wood: ['#b07a46', '#80532a', '#563516'] },
    { name: 'Kuzey Işığı', g: ['#0b1033', '#25206b', '#5b3fb0'], bok: ['#9ef0ff', '#c4a8ff', '#7dffb2'], wood: ['#a9805c', '#7c5a3b', '#523a24'] },
  ];
  const GROUP = 25;
  const themeOf = (i) => THEMES[Math.min(THEMES.length - 1, Math.floor(i / GROUP))];
  const TUBE_COST = 60, HINT_COST = 25;

  const SAVE_KEY = 'renktupu_v1';
  let save = { lv: {}, coins: 60, sfx: true, vib: true, cb: false, help: false, hints: 3, daily: { d: '', done: false, streak: 0, last: '' } };
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && typeof s === 'object') { save = Object.assign(save, s); save.daily = Object.assign({ d: '', done: false, streak: 0, last: '' }, s.daily || {}); } } catch (e) {}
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
    drop: () => tone(600, 420, 0.07, 0.06, 'sine'),
    bad: () => { tone(180, 150, 0.12, 0.08, 'square'); },
    pour: (n, lvl) => {
      noise(0.16 * n + 0.15, 0.06, 900, 0.02, 0.8);
      for (let i = 0; i < n * 3; i++) { const f = 260 + (lvl + i / 3) * 70 + Math.random() * 40; tone(f, f * 1.6, 0.07, 0.05, 'sine', 0.05 + i * 0.055); }
    },
    cork: () => { tone(900, 240, 0.09, 0.12, 'triangle'); noise(0.06, 0.08, 2400, 0, 2); [1046, 1318, 1568].forEach((f, i) => tone(f, f, 0.18, 0.04, 'sine', 0.08 + i * 0.05)); },
    reveal: () => { tone(880, 1320, 0.15, 0.05, 'sine'); },
    win: () => { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, f, 0.3, 0.08, 'triangle', 0.05 + i * 0.09)); },
    hint: () => { [784, 988, 1175].forEach((f, i) => tone(f, f, 0.15, 0.05, 'sine', i * 0.07)); },
    buy: () => { [660, 880, 1320].forEach((f, i) => tone(f, f, 0.12, 0.07, 'triangle', i * 0.06)); },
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
  const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function geom(tw) {
    const wall = tw * 0.075, r = tw * 0.5 - wall, lh = tw * 0.78, D = CAP * lh + lh * 0.42;
    const P = [[-r, 0]];
    for (let i = 0; i <= 14; i++) { const a = Math.PI - (i / 14) * Math.PI; P.push([r * Math.cos(a), D - r + r * Math.sin(a)]); }
    P.push([r, 0]);
    const g = { tw, wall, r, lh, D, P, VK: [] };
    for (let k = 0; k <= CAP; k++) g.VK.push(areaBelow(P, D - k * lh));
    return g;
  }
  function polyArea(P) { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += (P[j][0] + P[i][0]) * (P[j][1] - P[i][1]); return Math.abs(a / 2); }
  function clipBelow(P, c) {
    const out = [];
    for (let i = 0; i < P.length; i++) {
      const A = P[i], B = P[(i + 1) % P.length], ia = A[1] >= c, ib = B[1] >= c;
      if (ia) out.push(A);
      if (ia !== ib) { const t = (c - A[1]) / (B[1] - A[1]); out.push([A[0] + (B[0] - A[0]) * t, c]); }
    }
    return out;
  }
  function areaBelow(P, c) { const q = clipBelow(P, c); return q.length < 3 ? 0 : polyArea(q); }
  function volAt(g, amt) { const k = Math.floor(amt), f = amt - k; if (k >= CAP) return g.VK[CAP]; return g.VK[k] + (g.VK[k + 1] - g.VK[k]) * f; }
  function toWorld(xf, p) { const c = Math.cos(xf.ang), s = Math.sin(xf.ang), x = p[0] - xf.lx, y = p[1]; return [xf.px + x * c - y * s, xf.py + x * s + y * c]; }
  function toLocal(xf, p) { const c = Math.cos(xf.ang), s = Math.sin(xf.ang), x = p[0] - xf.px, y = p[1] - xf.py; return [x * c + y * s + xf.lx, -x * s + y * c]; }
  function levelLine(Pw, V, lo, hi) {
    for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (areaBelow(Pw, m) > V) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  function tiltFor(g, V, dir) {
    let lo = 0, hi = 2.05;
    const lx = dir * (g.r + g.wall * 0.6);
    for (let i = 0; i < 24; i++) {
      const m = (lo + hi) / 2, xf = { px: 0, py: 0, ang: m * dir, lx };
      const Pw = g.P.map((p) => toWorld(xf, p));
      if (areaBelow(Pw, 0) > V) lo = m; else hi = m;
    }
    return (lo + hi) / 2 * dir;
  }

  const gradCache = new Map();
  function liquidGrad(c, r, col) {
    const g = c.createLinearGradient(-r, 0, r, 0);
    g.addColorStop(0, col[2]); g.addColorStop(0.2, col[0]); g.addColorStop(0.34, col[0]); g.addColorStop(0.41, col[1]); g.addColorStop(0.48, col[0]); g.addColorStop(0.85, col[0]); g.addColorStop(1, col[2]);
    return g;
  }
  const HIDCOL = ['#4a5268', '#79819a', '#2b3040'];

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

  function drawTube(c, g, xf, cols, amt, hid, o) {
    const { r, wall, lh, D } = g;
    c.save();
    c.translate(xf.px, xf.py); c.rotate(xf.ang); c.translate(-xf.lx, 0);
    if (o.glow) {
      c.save(); c.shadowColor = o.glowCol || 'rgba(255,240,160,.95)'; c.shadowBlur = g.tw * 0.5 * o.glow;
      c.beginPath(); tubePath(c, g, wall * 0.5); c.strokeStyle = `rgba(255,245,190,${0.85 * o.glow})`; c.lineWidth = wall * 1.4; c.stroke(); c.restore();
    }
    c.beginPath(); tubePath(c, g, 0);
    const bg = c.createLinearGradient(-r, 0, r, 0);
    bg.addColorStop(0, 'rgba(255,255,255,.16)'); bg.addColorStop(0.5, 'rgba(255,255,255,.05)'); bg.addColorStop(1, 'rgba(255,255,255,.14)');
    c.fillStyle = bg; c.fill();
    c.save(); c.clip();
    if (amt > 0.001) {
      const Pw = g.P.map((p) => toWorld(xf, p));
      let minY = Infinity, maxY = -Infinity, minX = Infinity, maxX = -Infinity;
      for (const p of Pw) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); }
      const n = Math.ceil(amt - 1e-6), lines = [];
      const up = Math.abs(xf.ang) < 1e-4;
      for (let k = 1; k <= n; k++) {
        const v = volAt(g, Math.min(k, amt));
        lines.push(up ? xf.py + D - heightFor(g, v) : levelLine(Pw, v, minY - 1, maxY + 1));
      }
      const x0 = minX - g.tw, x1 = maxX + g.tw, yb = maxY + g.tw;
      for (let k = n - 1; k >= 0; k--) {
        const col = hid && hid[k] ? HIDCOL : COLORS[cols[k]];
        const yc = lines[k], pts = [];
        if (k === n - 1) {
          const wv = (o.wave || 0) * g.tw * 0.06 + g.tw * 0.012, t = o.t || 0;
          for (let i = 0; i <= 12; i++) { const x = x0 + ((x1 - x0) * i) / 12; pts.push([x, yc + Math.sin(x / g.tw * 5 + t * 6) * wv]); }
        } else { pts.push([x0, yc], [x1, yc]); }
        pts.push([x1, yb], [x0, yb]);
        c.beginPath();
        pts.forEach((p, i) => { const q = toLocal(xf, p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); });
        c.closePath();
        c.fillStyle = liquidGrad(c, r, col); c.fill();
        if (k < n - 1) {
          const a = toLocal(xf, [x0, yc]), b = toLocal(xf, [x1, yc]);
          c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = Math.max(1, g.tw * 0.02); c.stroke();
        }
      }
      const top = lines[n - 1], a = toLocal(xf, [x0, top]), b = toLocal(xf, [x1, top]);
      const tc = hid && hid[n - 1] ? HIDCOL : COLORS[cols[n - 1]];
      if (up) {
        const ty = top - xf.py, wv = (o.wave || 0) * g.tw * 0.06;
        c.beginPath(); c.ellipse(0, ty + Math.sin(t6(o) ) * wv * 0.3, r, r * 0.26, 0, 0, 7);
        const eg = c.createLinearGradient(-r, 0, r, 0); eg.addColorStop(0, tc[0]); eg.addColorStop(0.4, tc[1]); eg.addColorStop(1, tc[0]);
        c.fillStyle = eg; c.globalAlpha = 0.9; c.fill(); c.globalAlpha = 1;
        c.beginPath(); c.ellipse(-r * 0.25, ty - r * 0.05, r * 0.35, r * 0.07, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
      } else {
        c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]);
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1.2, g.tw * 0.04); c.stroke();
      }
      if (up && o.bubbles) {
        for (const bb of o.bubbles) {
          const by = D - bb.y * Math.min(amt, CAP) * lh;
          if (by < D - amt * lh + g.tw * 0.08) continue;
          c.beginPath(); c.arc(bb.x * r * 0.7, by, g.tw * bb.s, 0, 7); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
        }
      }
      if (up) {
        for (let k = 0; k < n; k++) {
          const cy = D - (k + 0.5) * lh;
          if (hid && hid[k]) {
            c.fillStyle = 'rgba(255,255,255,.85)'; c.font = `800 ${Math.round(lh * 0.62)}px 'Baloo 2', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText('?', 0, cy + lh * 0.06);
          } else if (o.cb && k < Math.floor(amt + 1e-6)) {
            c.save(); c.translate(0, cy); shapePath(c, cols[k], lh * 0.2);
            c.fillStyle = 'rgba(255,255,255,.88)'; c.fill(); c.lineWidth = Math.max(1, g.tw * 0.03); c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke(); c.restore();
          }
        }
      }
    }
    c.restore();
    const hl = c.createLinearGradient(-r, 0, r, 0);
    hl.addColorStop(0.08, 'rgba(255,255,255,0)'); hl.addColorStop(0.16, 'rgba(255,255,255,.4)'); hl.addColorStop(0.24, 'rgba(255,255,255,0)');
    hl.addColorStop(0.78, 'rgba(255,255,255,0)'); hl.addColorStop(0.86, 'rgba(255,255,255,.14)'); hl.addColorStop(0.92, 'rgba(255,255,255,0)');
    c.fillStyle = hl; c.beginPath(); c.moveTo(-r, lh * 0.25); c.lineTo(r, lh * 0.25); c.lineTo(r, D - r * 1.1); c.lineTo(-r, D - r * 1.1); c.fill();
    c.beginPath(); c.ellipse(r * 0.18, D - r * 0.45, r * 0.32, r * 0.16, -0.5, 0, 7); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
    c.beginPath(); tubePath(c, g, wall * 0.5);
    c.lineWidth = wall; c.strokeStyle = 'rgba(225,240,255,.55)'; c.stroke();
    c.beginPath(); tubePath(c, g, wall * 1.05);
    c.lineWidth = Math.max(1, g.tw * 0.025); c.strokeStyle = 'rgba(10,20,50,.35)'; c.stroke();
    const lw = r + wall * 1.7;
    c.beginPath(); c.roundRect ? c.roundRect(-lw, -wall * 1.2, lw * 2, wall * 1.9, wall) : c.rect(-lw, -wall * 1.2, lw * 2, wall * 1.9);
    const lg = c.createLinearGradient(0, -wall * 1.2, 0, wall * 0.7); lg.addColorStop(0, 'rgba(255,255,255,.95)'); lg.addColorStop(1, 'rgba(190,215,240,.75)');
    c.fillStyle = lg; c.fill(); c.lineWidth = Math.max(1, g.tw * 0.025); c.strokeStyle = 'rgba(10,20,50,.4)'; c.stroke();
    if (o.cork != null) drawCork(c, g, o.cork);
    c.restore();
  }
  const t6 = (o) => (o.t || 0) * 6;
  function heightFor(g, v) {
    let k = 0; while (k < CAP && g.VK[k + 1] < v) k++;
    const f = (v - g.VK[k]) / Math.max(1e-6, g.VK[k + 1] - g.VK[k]);
    return (k + clamp(f, 0, 1)) * g.lh;
  }
  function tubePath(c, g, ex) {
    const r = g.r + ex, D = g.D + ex;
    c.moveTo(-r, -ex * 0.2); c.lineTo(-r, D - r); c.arc(0, D - r, r, Math.PI, 0, true); c.lineTo(r, -ex * 0.2);
  }
  function drawCork(c, g, k) {
    const { r, wall, lh } = g, w = r + wall * 0.9, h = lh * 0.62;
    const t = clamp(k, 0, 1), y = -h * 0.55 - (1 - ease(t)) * lh * 1.3;
    c.save(); c.translate(0, y); c.globalAlpha = clamp(k * 4, 0, 1);
    c.beginPath(); c.moveTo(-w * 0.86, h); c.lineTo(-w, 0); c.quadraticCurveTo(0, -h * 0.22, w, 0); c.lineTo(w * 0.86, h); c.quadraticCurveTo(0, h * 1.15, -w * 0.86, h); c.closePath();
    const cg = c.createLinearGradient(-w, 0, w, 0); cg.addColorStop(0, '#8a5523'); cg.addColorStop(0.35, '#e0a86a'); cg.addColorStop(0.6, '#c4864a'); cg.addColorStop(1, '#7a461a');
    c.fillStyle = cg; c.fill(); c.lineWidth = Math.max(1, g.tw * 0.03); c.strokeStyle = '#3d2410'; c.stroke();
    c.beginPath(); c.ellipse(0, 0, w, h * 0.16, 0, 0, 7); c.fillStyle = '#efc08a'; c.fill(); c.stroke();
    c.fillStyle = 'rgba(80,40,10,.35)';
    for (const [dx, dy] of [[-0.45, 0.45], [0.2, 0.62], [0.5, 0.3], [-0.1, 0.8], [-0.6, 0.75]]) { c.beginPath(); c.arc(dx * w, dy * h, g.tw * 0.025, 0, 7); c.fill(); }
    c.restore();
  }

  function drawShelf(c, x0, x1, y, tw, th) {
    const h1 = tw * 0.16, h2 = tw * 0.3;
    c.save();
    const sh = c.createLinearGradient(0, y + h1 + h2, 0, y + h1 + h2 + tw * 0.5);
    sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = sh; c.fillRect(x0 + tw * 0.2, y + h1 + h2, x1 - x0 - tw * 0.4, tw * 0.5);
    c.beginPath(); c.moveTo(x0 + tw * 0.25, y); c.lineTo(x1 - tw * 0.25, y); c.lineTo(x1, y + h1); c.lineTo(x0, y + h1); c.closePath();
    const tg = c.createLinearGradient(0, y, 0, y + h1); tg.addColorStop(0, th.wood[0]); tg.addColorStop(1, th.wood[1]);
    c.fillStyle = tg; c.fill();
    c.beginPath(); c.rect(x0, y + h1, x1 - x0, h2);
    const fg = c.createLinearGradient(0, y + h1, 0, y + h1 + h2); fg.addColorStop(0, th.wood[1]); fg.addColorStop(1, th.wood[2]);
    c.fillStyle = fg; c.fill();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1;
    for (let i = 0; i < 3; i++) { c.beginPath(); const yy = y + h1 + h2 * (0.28 + i * 0.25); c.moveTo(x0 + 4, yy); for (let x = x0; x <= x1; x += tw * 0.5) c.lineTo(x, yy + Math.sin(x * 0.07 + i * 2) * 1.2); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x0, y + h1, x1 - x0, 1.5);
    c.restore();
  }

  function layout(N, w, h) {
    const wide = w > h * 1.05;
    const rows = wide ? (N > 8 ? 2 : 1) : (N > 5 ? 2 : 1);
    const per = Math.ceil(N / rows);
    const ratio = (CAP * 0.78 + 0.42) + 0.5;
    const rowH = (t) => t * ratio + t * 0.46 + t * 0.55;
    let tw = Math.min(w / (per * 1.45 + 0.4), (h - 20) / rows / (ratio + 1.01), 120);
    const g = geom(tw), pos = [];
    const totalH = rows * rowH(tw) + (rows - 1) * tw * 0.2;
    let y0 = (h - totalH) / 2 + tw * 0.5;
    const shelves = [];
    for (let rI = 0; rI < rows; rI++) {
      const cnt = rI < rows - 1 ? per : N - per * (rows - 1);
      const cell = Math.min(tw * 1.55, w / per), x0 = (w - cell * cnt) / 2 + cell / 2;
      const my = y0 + rI * (rowH(tw) + tw * 0.2) + tw * 0.15;
      for (let i = 0; i < cnt; i++) pos.push({ x: x0 + i * cell, y: my });
      shelves.push({ x0: x0 - cell * 0.5 + tw * 0.05, x1: x0 + cell * (cnt - 0.5) - tw * 0.05, y: my + g.D + g.wall * 1.1 });
    }
    return { g, pos, shelves, tw };
  }

  function makeBubbles() { const a = []; for (let i = 0; i < 3; i++) a.push({ x: Math.random() * 2 - 1, y: Math.random(), s: 0.02 + Math.random() * 0.025, v: 0.05 + Math.random() * 0.08 }); return a; }

  function Board(cv, opts) {
    const B = { cv, cx: cv.getContext('2d'), w: 0, h: 0, dpr: 1, demo: !!opts.demo, theme: THEMES[0] };
    B.load = function (tubes, hidFlag) {
      B.T = tubes.map((t) => t.slice());
      B.H = B.T.map((t) => t.map((x, i) => !!hidFlag && i < t.length - 1));
      B.vis = B.T.map(() => ({ lift: 0, sel: 0, shake: 0, cork: null, reveal: 0, bubbles: makeBubbles(), hop: 0, wave: 0 }));
      for (let i = 0; i < B.T.length; i++) if (RT.full(B.T[i])) B.vis[i].cork = 1;
      B.anims = []; B.busy = new Set(); B.sel = -1; B.parts = []; B.hint = null; B.lay = null;
      B.relayout();
    };
    B.resize = function () {
      const r = cv.getBoundingClientRect(); B.dpr = Math.min(2.5, window.devicePixelRatio || 1);
      B.w = r.width; B.h = r.height; const cw = Math.round(B.w * B.dpr), ch = Math.round(B.h * B.dpr);
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      B.relayout();
    };
    B.relayout = function () {
      if (!B.T || !B.w) return;
      const old = B.lay; B.lay = layout(B.T.length, B.w, B.h);
      if (old && old.pos.length) for (let i = 0; i < B.vis.length; i++) { const p = old.pos[i]; if (p) { B.vis[i].fromX = p.x - B.lay.pos[i].x; B.vis[i].fromY = p.y - B.lay.pos[i].y; B.vis[i].moveT = 0; } }
    };
    B.restXf = function (i) {
      const p = B.lay.pos[i], v = B.vis[i], g = B.lay.g;
      let dx = 0, dy = 0;
      if (v.moveT != null && v.moveT < 1) { const e = 1 - ease(v.moveT); dx = (v.fromX || 0) * e; dy = (v.fromY || 0) * e; }
      dx += Math.sin(v.shake * 40) * v.shake * g.tw * 0.5;
      return { px: p.x + dx, py: p.y + dy - v.lift * g.tw * 0.5 - v.hop * g.tw * 0.6, ang: 0, lx: 0 };
    };
    B.hit = function (x, y) {
      if (!B.lay) return -1;
      const g = B.lay.g; let best = -1, bd = Infinity;
      for (let i = 0; i < B.lay.pos.length; i++) {
        const p = B.lay.pos[i];
        if (x < p.x - g.tw * 0.78 || x > p.x + g.tw * 0.78 || y < p.y - g.lh * 1.2 || y > p.y + g.D + g.tw * 0.6) continue;
        const d = Math.abs(x - p.x); if (d < bd) { bd = d; best = i; }
      }
      return best;
    };
    B.canPick = (i) => B.T[i].length > 0 && !B.busy.has(i) && !(RT.full(B.T[i]));
    B.pour = function (a, b) {
      const g = B.lay.g, n = Math.min(RT.run(B.T[a], B.H[a]), CAP - B.T[b].length);
      const src = B.T[a].slice(), srcH = B.H[a].slice(), tgtBase = B.T[b].length, color = RT.top(B.T[a]);
      for (let i = 0; i < n; i++) { B.T[b].push(B.T[a].pop()); B.H[a].pop(); B.H[b].push(false); }
      let reveal = false;
      if (B.T[a].length && B.H[a][B.T[a].length - 1]) { B.H[a][B.T[a].length - 1] = false; reveal = true; }
      const dir = B.lay.pos[b].x >= B.lay.pos[a].x ? 1 : -1;
      const tp = B.lay.pos[b];
      const target = { px: tp.x - dir * g.tw * 0.18, py: tp.y - g.lh * 1.35 - g.tw * 0.25 };
      const A = { a, b, n, color, src, srcH, tgtBase, dir, t: 0, target, reveal, t1: 0.3, t2: 0.2 + n * 0.17, t3: 0.28 };
      A.v0 = volAt(g, src.length); A.v1 = volAt(g, src.length - n);
      B.anims.push(A); B.busy.add(a); B.busy.add(b);
      B.vis[a].sel = 0;
      if (!B.demo) Sfx.pour(n, tgtBase);
      return A;
    };
    B.step = function (dt, t) {
      for (const v of B.vis) {
        v.lift += ((v.sel ? 1 : 0) - v.lift) * Math.min(1, dt * 16);
        v.shake = Math.max(0, v.shake - dt * 2.2);
        if (v.moveT != null && v.moveT < 1) v.moveT = Math.min(1, v.moveT + dt * 3.5);
        if (v.cork != null && v.cork < 1) { v.cork = Math.min(1, v.cork + dt * 4.2); if (v.cork >= 1) v.corkDone = true; }
        v.reveal = Math.max(0, v.reveal - dt * 2);
        v.wave = Math.max(0, v.wave - dt * 1.6);
        if (v.hopT != null) { v.hopT += dt; const q = v.hopT; v.hop = q > 0 && q < 0.45 ? Math.sin((q / 0.45) * Math.PI) : 0; if (q > 0.5) { v.hopT = null; v.hop = 0; } }
        for (const b of v.bubbles) { b.y += b.v * dt; if (b.y > 1) { b.y = 0; b.x = Math.random() * 2 - 1; } }
      }
      for (let k = B.anims.length - 1; k >= 0; k--) {
        const A = B.anims[k]; A.t += dt;
        const tot = A.t1 + A.t2 + A.t3;
        if (A.t >= A.t1 && !A.splashed) { A.splashed = true; }
        if (A.t >= A.t1 + A.t2 && !A.landed) { A.landed = true; B.vis[A.b].wave = 1; if (A.reveal) { B.vis[A.a].reveal = 1; if (!B.demo) Sfx.reveal(); } if (B.onPoured) B.onPoured(A); }
        if (A.t >= tot) {
          B.anims.splice(k, 1); B.busy.delete(A.a); B.busy.delete(A.b);
          if (RT.full(B.T[A.b])) { B.vis[A.b].cork = 0; B.vis[A.b].corkFresh = true; }
          if (B.onDone) B.onDone(A);
        }
      }
      for (let i = 0; i < B.vis.length; i++) {
        const v = B.vis[i];
        if (v.corkDone) {
          v.corkDone = false;
          if (v.corkFresh) {
            v.corkFresh = false;
            const p = B.lay.pos[i], col = COLORS[B.T[i][0]];
            burst(B, p.x, p.y - B.lay.g.lh * 0.3, [col[0], col[1], '#fff', '#ffe066'], 26, B.lay.tw * 0.07);
            if (!B.demo) { Sfx.cork(); vib(18); }
            if (B.onCork) B.onCork(i);
          }
        }
      }
      for (let i = B.parts.length - 1; i >= 0; i--) {
        const p = B.parts[i]; p.life -= dt; if (p.life <= 0) { B.parts.splice(i, 1); continue; }
        p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      }
    };
    B.animXf = function (A) {
      const g = B.lay.g, p = B.lay.pos[A.a], lx = A.dir * (g.r + g.wall * 0.6);
      const rest = { px: p.x + lx, py: p.y - g.tw * 0.5, ang: 0, lx };
      const vNow = A.t < A.t1 ? A.v0 : A.t < A.t1 + A.t2 ? A.v0 + (A.v1 - A.v0) * ease((A.t - A.t1) / A.t2) : A.v1;
      const angStart = tiltFor(g, A.v0, A.dir) * 0.92;
      let xf;
      if (A.t < A.t1) {
        const e = ease(A.t / A.t1);
        xf = { px: rest.px + (A.target.px - rest.px) * e, py: rest.py + (A.target.py - rest.py) * e - Math.sin(e * Math.PI) * g.tw * 0.4, ang: angStart * e, lx };
      } else if (A.t < A.t1 + A.t2) {
        xf = { px: A.target.px, py: A.target.py, ang: tiltFor(g, vNow, A.dir), lx };
      } else {
        const e = ease(clamp((A.t - A.t1 - A.t2) / A.t3, 0, 1));
        const a0 = tiltFor(g, A.v1, A.dir);
        xf = { px: A.target.px + (rest.px - A.target.px) * e, py: A.target.py + (p.y - A.target.py) * e - Math.sin(e * Math.PI) * g.tw * 0.3, ang: a0 * (1 - e), lx };
      }
      return { xf, amt: g.VK.length ? amtFromVol(g, vNow) : 0 };
    };
    function amtFromVol(g, v) { return heightFor(g, v) / g.lh; }
    B.draw = function (t, dt) {
      const c = B.cx; c.setTransform(B.dpr, 0, 0, B.dpr, 0, 0); c.clearRect(0, 0, B.w, B.h);
      if (!B.lay) return;
      const g = B.lay.g;
      for (const s of B.lay.shelves) drawShelf(c, s.x0, s.x1, s.y, g.tw, B.theme);
      for (let i = 0; i < B.lay.pos.length; i++) {
        const p = B.lay.pos[i], v = B.vis[i];
        const lift = v.lift + v.hop * 1.2;
        const sg = c.createRadialGradient(p.x, p.y + g.D + g.wall, 1, p.x, p.y + g.D + g.wall, g.tw * 0.7);
        sg.addColorStop(0, `rgba(0,0,0,${0.32 - lift * 0.15})`); sg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = sg; c.beginPath(); c.ellipse(p.x, p.y + g.D + g.wall * 1.2, g.tw * 0.62, g.tw * 0.14, 0, 0, 7); c.fill();
      }
      const animA = new Map(), animB = new Map();
      for (const A of B.anims) { animA.set(A.a, A); animB.set(A.b, A); }
      const order = [];
      for (let i = 0; i < B.T.length; i++) if (!animA.has(i)) order.push(i);
      for (const i of order) {
        const v = B.vis[i], xf = B.restXf(i);
        let cols = B.T[i], amt = cols.length, hid = B.H[i];
        const Ab = animB.get(i);
        if (Ab) {
          const pr = Ab.t < Ab.t1 ? 0 : Ab.t < Ab.t1 + Ab.t2 ? ease((Ab.t - Ab.t1) / Ab.t2) : 1;
          amt = Ab.tgtBase + Ab.n * clamp((pr - 0.08) / 0.92, 0, 1);
        }
        const hintOn = B.hint && (B.hint[0] === i || B.hint[1] === i);
        const glow = Math.max(v.lift, hintOn ? 0.55 + Math.sin(t * 6) * 0.35 : 0, v.reveal);
        drawTube(c, g, xf, cols, amt, hid, { glow, glowCol: hintOn ? 'rgba(120,255,170,.95)' : null, t, wave: v.wave, cork: v.cork, cb: save.cb, bubbles: v.bubbles });
      }
      for (const A of B.anims) {
        const { xf, amt } = B.animXf(A);
        const pouring = A.t >= A.t1 && A.t < A.t1 + A.t2;
        if (pouring) drawStream(c, B, A, xf, t);
        drawTube(c, g, xf, A.src, amt, A.srcH, { t, wave: 0.6, cb: save.cb });
      }
      if (B.hint && B.lay.pos[B.hint[0]] && B.lay.pos[B.hint[1]]) drawHintArrow(c, B, t);
      for (const p of B.parts) {
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = clamp(p.life / p.max * 1.5, 0, 1); c.fillStyle = p.col;
        if (p.k === 'c') c.fillRect(-p.s, -p.s * 0.5, p.s * 2, p.s); else if (p.k === 's') { shapePath(c, 4, p.s); c.fill(); } else { c.beginPath(); c.arc(0, 0, p.s, 0, 7); c.fill(); }
        c.restore();
      }
    };
    return B;
  }
  function drawStream(c, B, A, xf, t) {
    const g = B.lay.g, col = COLORS[A.color];
    const lip = toWorld(xf, [xf.lx, 0]);
    const tp = B.lay.pos[A.b];
    const pr = (A.t - A.t1) / A.t2;
    const lvl = A.tgtBase + A.n * clamp(pr, 0, 1);
    const yEnd = tp.y + g.D - Math.min(CAP, lvl) * g.lh;
    const xEnd = tp.x + A.dir * g.r * 0.15;
    const fadeTop = pr > 0.88 ? (pr - 0.88) / 0.12 : 0;
    const y0 = lip[1] + (yEnd - lip[1]) * fadeTop;
    const w = g.r * 0.55 * (1 - fadeTop * 0.5);
    c.save();
    c.beginPath();
    const midX = (lip[0] + xEnd) / 2 + A.dir * g.tw * 0.05;
    c.moveTo(lip[0] - w * 0.5, y0);
    c.quadraticCurveTo(midX - w * 0.4, (y0 + yEnd) / 2, xEnd - w * 0.35 + Math.sin(t * 30) * w * 0.08, yEnd + 2);
    c.lineTo(xEnd + w * 0.35 + Math.sin(t * 30) * w * 0.08, yEnd + 2);
    c.quadraticCurveTo(midX + w * 0.4, (y0 + yEnd) / 2, lip[0] + w * 0.5, y0);
    c.closePath();
    const sg = c.createLinearGradient(lip[0] - w, 0, lip[0] + w, 0);
    sg.addColorStop(0, col[2]); sg.addColorStop(0.4, col[1]); sg.addColorStop(1, col[0]);
    c.fillStyle = sg; c.fill();
    c.restore();
    if (Math.random() < 0.5) {
      const s = B.parts; if (s.length < 140) s.push({ x: xEnd + (Math.random() - 0.5) * g.r, y: yEnd, vx: (Math.random() - 0.5) * g.tw * 2, vy: -Math.random() * g.tw * 3, g: g.tw * 18, life: 0.25, max: 0.25, s: g.tw * 0.035, col: col[1], rot: 0, vr: 0, k: 'd' });
    }
  }
  function drawHintArrow(c, B, t) {
    const g = B.lay.g, a = B.lay.pos[B.hint[0]], b = B.lay.pos[B.hint[1]];
    const y = Math.min(a.y, b.y) - g.lh * 1.4 - Math.sin(t * 5) * g.tw * 0.08;
    c.save(); c.lineWidth = g.tw * 0.12; c.lineCap = 'round'; c.strokeStyle = '#69ff9c'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 6;
    c.beginPath(); c.moveTo(a.x, a.y - g.lh * 0.6); c.quadraticCurveTo((a.x + b.x) / 2, y - g.tw * 0.6, b.x, b.y - g.lh * 0.7); c.stroke();
    const ang = Math.atan2(g.lh * 0.6, (b.x - a.x) * 0.25);
    c.translate(b.x, b.y - g.lh * 0.55); c.rotate(b.x >= a.x ? ang : Math.PI - ang);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-g.tw * 0.32, -g.tw * 0.18); c.lineTo(-g.tw * 0.32, g.tw * 0.18); c.closePath(); c.fillStyle = '#69ff9c'; c.fill();
    c.restore();
  }
  function burst(B, x, y, cols, n, s) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = (0.6 + Math.random()) * B.lay.tw * 3.2;
      B.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - B.lay.tw * 2.5, g: B.lay.tw * 9, life: 0.9 + Math.random() * 0.5, max: 1.2, s: s * (0.6 + Math.random() * 0.8), col: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, k: i % 3 === 0 ? 's' : 'c' });
    }
  }
  function confetti(B) {
    const cols = ['#ff4d5e', '#ffd43b', '#4dabf7', '#94d82d', '#ff6fb5', '#a34ee8', '#fff'];
    for (let i = 0; i < 120; i++) B.parts.push({ x: Math.random() * B.w, y: -20 - Math.random() * B.h * 0.4, vx: (Math.random() - 0.5) * 80, vy: 80 + Math.random() * 160, g: 60, life: 2.6 + Math.random(), max: 3, s: 4 + Math.random() * 4, col: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, k: i % 4 === 0 ? 's' : 'c' });
  }

  const bgc = $('bg'), bgx = bgc.getContext('2d');
  let bgTheme = THEMES[0], bgFrom = null, bgMix = 1, bok = [];
  for (let i = 0; i < 22; i++) bok.push({ x: Math.random(), y: Math.random(), r: 0.03 + Math.random() * 0.12, v: 0.004 + Math.random() * 0.012, ph: Math.random() * 6, c: i % 3 });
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
      const rg = bgx.createRadialGradient(w * 0.5, h * 0.18, 10, w * 0.5, h * 0.18, Math.max(w, h) * 0.7);
      rg.addColorStop(0, 'rgba(255,255,255,.16)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      bgx.fillStyle = rg; bgx.fillRect(0, 0, w, h);
      for (const b of bok) {
        const x = (b.x + Math.sin(t * 0.1 + b.ph) * 0.03) * w, y = ((b.y - t * b.v) % 1 + 1) % 1 * (h + 200) - 100, r = b.r * Math.max(w, h) * 0.6;
        const bg2 = bgx.createRadialGradient(x, y, 0, x, y, r);
        const al = 0.1 + 0.08 * Math.sin(t * 0.7 + b.ph);
        bg2.addColorStop(0, hexA(th.bok[b.c], al)); bg2.addColorStop(0.6, hexA(th.bok[b.c], al * 0.4)); bg2.addColorStop(1, hexA(th.bok[b.c], 0));
        bgx.fillStyle = bg2; bgx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      bgx.save(); bgx.globalAlpha = a * 0.07; bgx.fillStyle = '#fff';
      for (let i = 0; i < 4; i++) { const x = w * (0.15 + i * 0.25) + Math.sin(t * 0.2 + i) * 30; bgx.beginPath(); bgx.moveTo(x - 20, -10); bgx.lineTo(x + 30, -10); bgx.lineTo(x + 140, h); bgx.lineTo(x + 40, h); bgx.closePath(); bgx.fill(); }
      bgx.restore();
      bgx.globalAlpha = 1;
    };
    if (bgFrom && bgMix < 1) { paint(bgFrom, 1); paint(bgTheme, bgMix); } else paint(bgTheme, 1);
    const vg = bgx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,20,0)'); vg.addColorStop(1, 'rgba(0,0,20,.45)');
    bgx.fillStyle = vg; bgx.fillRect(0, 0, w, h);
  }
  const hexCache = {};
  function hexA(hex, a) {
    let c = hexCache[hex]; if (!c) { const n = parseInt(hex.slice(1), 16); c = hexCache[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    return `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
  }

  const board = Board($('board'), {});
  const demo = Board($('demo'), { demo: true });
  let G = null;
  const done = (i) => !!(save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s);
  const unlocked = (i) => i === 0 || done(i - 1);
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const daySeed = (s) => s.split('-').reduce((a, x) => a * 100 + +x, 0);
  const ovOpen = () => !!document.querySelector('.ov:not([hidden])');
  const tenths = () => Math.min(99999, Math.max(10, Math.round(G.tm * 10)));
  const clock = (d) => { const sn = Math.floor(d / 10); return Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0') + '.' + (d % 10); };
  const LB = window.RidsSiralama ? RidsSiralama({
    panolar: [{ id: 'rt-gunluk-' + today().replace(/-/g, ''), tr: 'Günün Bulmacası', en: 'Daily Puzzle' }, ...LEVELS.map((L) => ({ id: 'rt-' + L.id, tr: 'Bölüm ' + L.id, en: 'Level ' + L.id }))],
    dil: () => (EN ? 'en' : 'tr'),
    renk: '#f04a34',
    bicim: (k, dl) => k.p + (dl === 'en' ? ' moves · ' : ' hamle · ') + RidsSiralama.sure(k.d),
    olay: (ad) => say('siralama/' + ad, 'sıralama: ' + ad),
  }) : null;
  const lbBoard = (d) => d.kind === 'lv' ? 'rt-' + d.id : 'rt-gunluk-' + d.d.replace(/-/g, '');

  function start(def) {
    G = { def, moves: 0, hist: [], extra: 0, won: false, stuckShown: false, hints: 0, tm: 0 };
    board.theme = def.theme; setTheme(def.theme);
    board.load(def.tubes, def.hid);
    G.seen = new Set([skey(cells())]);
    $('lvName').textContent = def.title;
    show('game');
    hud();
    showTip(def.tip || ''); tipT = def.tip ? 4 : 0;
    if (!save.help) $('helpOv').hidden = false;
  }
  function openLevel(i) {
    const L = LEVELS[i];
    const tip = i === 0 ? TX('Bir tüpe dokun, sonra dökeceğin tüpe dokun', 'Tap a tube, then tap the tube to pour into') : L.hid && !LEVELS.slice(0, i).some((x) => x.hid) ? TX('Soru işaretli katmanlar üstleri boşalınca görünür', 'Question mark layers show up when the layers above are poured away') : '';
    start({ kind: 'lv', i, id: L.id, tubes: L.tubes, hid: L.hid, par: L.par, title: TX('Bölüm ', 'Level ') + L.id, theme: themeOf(i), tip });
    say('basladi', 'bölüm başladı'); say('mod/b' + L.id, 'mod: bölüm ' + L.id);
  }
  function openDaily() {
    const d = today(), seed = daySeed(d), wd = new Date().getDay();
    const lv = RT.gen(wd === 0 ? 12 : wd === 6 ? 11 : 10, 2, seed);
    if (!lv) { toast(TX('Günün bulmacası hazırlanamadı', 'Could not prepare the daily puzzle')); return; }
    start({ kind: 'daily', d, tubes: lv.tubes, hid: wd === 3 || wd === 0, par: lv.par + (wd === 3 || wd === 0 ? 3 : 0), title: TX('Günün Bulmacası', 'Daily Puzzle'), theme: THEMES[(seed % 4)], tip: '' });
    say('basladi', 'bölüm başladı'); say('mod/gunluk', 'mod: günün bulmacası');
  }
  function hud() {
    $('lvGoal').textContent = TX(`Hamle ${G.moves} · Hedef ${G.def.par}`, `Moves ${G.moves} · Target ${G.def.par}`);
    $('undoBtn').disabled = !G.hist.length;
    const hc = $('hintCost'); if (save.hints > 0) { hc.className = 'cost free'; hc.textContent = save.hints; } else { hc.className = 'cost'; hc.innerHTML = `<img src="../pocket-tilt/img/b-coin.webp" alt="">${HINT_COST}`; }
    const tc = $('tubeCost'); tc.className = 'cost'; tc.innerHTML = `<img src="../pocket-tilt/img/b-coin.webp" alt="">${TUBE_COST}`;
    $('tubeBtn').disabled = G.extra >= 1;
  }
  let tipT = 0;
  function showTip(s) { const t = $('tip'); t.textContent = s; t.hidden = !s; }

  function snapshot() { return { T: board.T.map((t) => t.slice()), H: board.H.map((h) => h.slice()), extra: G.extra }; }
  board.onDone = () => { checkEnd(); };
  board.onCork = () => {};
  function checkEnd() {
    if (!G || G.won) return;
    if (RT.solved(board.T) && !board.anims.length) {
      const pending = board.vis.some((v) => v.cork != null && v.cork < 1);
      G.won = true; G.winAt = performance.now() + (pending ? 500 : 200);
      return;
    }
    if (board.anims.length || RT.solved(board.T)) return;
    if (!G.seen) G.seen = new Set();
    G.seen.add(skey(cells()));
    if (onlyLoops() && dead()) { setTimeout(() => { if (G && !G.won && !board.anims.length && onlyLoops() && dead()) $('stuckOv').hidden = false; }, 450); }
  }
  function cells() { return board.T.map((t, i) => t.map((c, j) => (board.H[i] && board.H[i][j] ? '#' + i + '.' + j : String(c)))); }
  function skey(T) { return T.map((t) => t.join(',')).sort().join('|'); }
  function onlyLoops() {
    const S = cells();
    for (let a = 0; a < S.length; a++) for (let b = 0; b < S.length; b++) {
      if (S[a].length && S[a][S[a].length - 1].charAt(0) === '#') continue;
      if (RT.canPour(S, a, b) && !G.seen.has(skey(RT.apply(S, a, b)))) return false;
    }
    return true;
  }
  function dead() {
    const hid = (c) => c.charAt(0) === '#';
    const S = cells();
    const k = (T) => T.map((t) => t.join(',')).join('|');
    const seen = new Set([k(S)]), q = [S];
    while (q.length) {
      const T = q.shift();
      for (const m of RT.moves(T)) {
        const R = RT.apply(T, m[0], m[1]), A = R[m[0]];
        if (A.length && hid(A[A.length - 1])) return false;
        if (RT.solved(R)) return false;
        const kk = k(R);
        if (seen.has(kk)) continue;
        if (seen.size > 4000) return false;
        seen.add(kk); q.push(R);
      }
    }
    return true;
  }
  function winSeq() {
    G.winAt = null;
    confetti(board); Sfx.win(); vib([20, 40, 20]);
    board.vis.forEach((v, i) => { v.hopT = -i * 0.06; });
    setTimeout(finish, 1300);
  }
  function stars() { const p = G.def.par; return G.moves <= p ? 3 : G.moves <= Math.ceil(p * 1.35) ? 2 : 1; }
  function finish() {
    const s = stars(), d = G.def;
    let coin = 0;
    if (d.kind === 'lv') {
      const rec = save.lv[d.id] || {}, first = !rec.s;
      coin = 10 + s * 5 + Math.floor(d.i / 10) * 2; if (!first && (rec.s || 0) >= s) coin = Math.round(coin * 0.3);
      save.lv[d.id] = { s: Math.max(rec.s || 0, s) };
      say('bitti', 'bölüm bitti'); say('sonuc/' + s + 'y', 'sonuç: ' + s + ' yıldız');
      if (first && [1, 10, 25, 50, 75, 100].includes(d.id)) say('ilk/' + d.id, 'ilk kez bitirdi: ' + d.id);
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
    [...$('winStars').children].forEach((im, j) => { im.classList.remove('on'); void im.offsetWidth; im.classList.toggle('on', j < s); });
    $('winMoves').textContent = G.moves; $('winPar').textContent = '≤ ' + d.par;
    $('winCoin').textContent = '+' + coin;
    const dz = tenths(); $('winTime').textContent = clock(dz);
    if (LB) LB.bitti($('lbSlot'), lbBoard(d), { s: G.moves * 100000 + dz, d: dz, p: G.moves });
    $('winOv').hidden = false;
  }

  const stage = $('stage');
  const evXY = (e, cv) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  stage.addEventListener('pointerdown', (e) => {
    if (screen !== 'game' || !G || G.won) return;
    e.preventDefault(); actx();
    const [x, y] = evXY(e, board.cv), i = board.hit(x, y);
    if (i < 0) { if (board.sel >= 0) { board.vis[board.sel].sel = 0; board.sel = -1; Sfx.drop(); } return; }
    if (tipT > 0 && G.def.i === 0) { tipT = 0.01; }
    if (board.sel < 0) {
      if (!board.canPick(i)) { if (!board.busy.has(i)) { board.vis[i].shake = 0.35; Sfx.bad(); } return; }
      board.sel = i; board.vis[i].sel = 1; Sfx.pick(); vib(8); return;
    }
    const a = board.sel;
    if (a === i) { board.vis[a].sel = 0; board.sel = -1; Sfx.drop(); return; }
    if (board.busy.has(i)) return;
    if (RT.canPour(board.T, a, i, CAP, board.H[a])) {
      G.hist.push(snapshot()); if (G.hist.length > 60) G.hist.shift();
      board.hint = null;
      board.pour(a, i); board.sel = -1; G.moves++; hud();
    } else {
      board.vis[a].sel = 0; board.vis[i].shake = 0.35; board.sel = -1; Sfx.bad(); vib(25);
    }
  });

  function undo() {
    if (!G || !G.hist.length || board.anims.length) return;
    const s = G.hist.pop();
    const grew = s.T.length !== board.T.length;
    board.T = s.T; board.H = s.H; G.extra = s.extra;
    if (grew) { board.vis.length = board.T.length; board.relayout(); }
    board.vis.forEach((v, i) => { v.sel = 0; v.cork = RT.full(board.T[i]) ? 1 : null; v.wave = 0.6; });
    board.sel = -1; board.hint = null; G.moves = Math.max(0, G.moves - 1); G.won = false;
    Sfx.tap(); hud();
  }
  function addTube() {
    if (!G || G.extra >= 1 || board.anims.length) return false;
    if (save.coins < TUBE_COST) { toast(TX('Yeterli altın yok. Bölüm bitirerek altın kazan.', 'Not enough coins. Finish levels to earn coins.')); Sfx.bad(); return false; }
    save.coins -= TUBE_COST; store(); coinsUI();
    G.hist.push(snapshot());
    board.T.push([]); board.H.push([]); board.vis.push({ lift: 0, sel: 0, shake: 0, cork: null, reveal: 1, bubbles: makeBubbles(), hop: 0, wave: 0 });
    board.relayout(); const last = board.vis.length - 1; board.vis[last].fromY = -board.h; board.vis[last].fromX = 0; board.vis[last].moveT = 0;
    G.extra++; Sfx.buy(); say('tupekle', 'tüp ekledi'); hud();
    return true;
  }
  function hint() {
    if (!G || board.anims.length || G.won) return;
    if (save.hints <= 0 && save.coins < HINT_COST) { toast(TX('Yeterli altın yok. Bölüm bitirerek altın kazan.', 'Not enough coins. Finish levels to earn coins.')); Sfx.bad(); return; }
    const r = RT.solve(board.T, CAP, 80000);
    if (!r) { toast(TX('Bu durumdan çıkış yok. Geri al ya da boş tüp ekle.', 'No way out from here. Undo or add an empty tube.'), 3000); Sfx.bad(); return; }
    if (!r.moves.length) return;
    if (save.hints > 0) save.hints--; else { save.coins -= HINT_COST; coinsUI(); }
    store();
    board.hint = r.moves[0];
    if (board.sel >= 0) { board.vis[board.sel].sel = 0; board.sel = -1; }
    Sfx.hint(); say('ipucu', 'ipucu aldı'); hud();
  }
  $('undoBtn').addEventListener('click', undo);
  $('tubeBtn').addEventListener('click', () => { actx(); addTube(); });
  $('hintBtn').addEventListener('click', () => { actx(); hint(); });
  $('restartBtn').addEventListener('click', () => { if (!G) return; Sfx.tap(); say('tekrar', 'baştan başladı'); restart(); });
  function restart() { if (G.def.kind === 'lv') openLevel(G.def.i); else openDaily(); }
  $('stuckUndo').addEventListener('click', () => { $('stuckOv').hidden = true; undo(); });
  $('stuckTube').addEventListener('click', () => { if (addTube()) $('stuckOv').hidden = true; });
  $('stuckRestart').addEventListener('click', () => { $('stuckOv').hidden = true; restart(); });
  $('winNext').addEventListener('click', () => {
    $('winOv').hidden = true; Sfx.tap();
    if (G.def.kind === 'lv') openLevel(G.def.i + 1);
    else { const n = LEVELS.findIndex((lv, i) => !done(i)); openLevel(n < 0 ? LEVELS.length - 1 : n); }
  });
  $('winRetry').addEventListener('click', () => { $('winOv').hidden = true; Sfx.tap(); say('tekrar', 'tekrar oynadı'); restart(); });
  $('winLevels').addEventListener('click', () => { $('winOv').hidden = true; Sfx.tap(); show('levels'); });
  $('helpOk').addEventListener('click', () => { $('helpOv').hidden = true; save.help = true; store(); actx(); });
  for (const b of document.querySelectorAll('.back')) b.addEventListener('click', () => { Sfx.tap(); show(screen === 'game' && G && G.def.kind === 'lv' ? 'levels' : 'home'); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { for (const id of ['winOv', 'stuckOv', 'setOv', 'helpOv']) $(id).hidden = true; if (screen !== 'home') show(screen === 'game' && G && G.def.kind === 'lv' ? 'levels' : 'home'); }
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
      const h = document.createElement('h3'); h.className = 'wTitle'; h.textContent = TX(THEMES[gI].name, ['Laboratory', 'Coral', 'Night Garden', 'Northern Lights'][gI]); box.appendChild(h);
      const g = document.createElement('div'); g.className = 'lvGrid'; box.appendChild(g);
      for (let i = gI * GROUP; i < Math.min((gI + 1) * GROUP, LEVELS.length); i++) {
        const s = (save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s) || 0, open = unlocked(i);
        const el = document.createElement('button'); el.type = 'button';
        el.className = 'lv' + (LEVELS[i].hid ? ' hid' : '') + (i === next && open ? ' next' : ''); el.disabled = !open;
        el.innerHTML = open ? `<b>${i + 1}</b><span class="mini">${[0, 1, 2].map((j) => `<img src="../pocket-tilt/img/ic-star.webp" alt="" class="${j < s ? 'on' : ''}">`).join('')}</span>`
          : `<b>${i + 1}</b><span class="lk"><img src="../pocket-tilt/img/b-lock.webp" alt=""></span>`;
        el.setAttribute('aria-label', TX(`Bölüm ${i + 1}${open ? ', ' + s + ' yıldız' : ', kilitli'}`, `Level ${i + 1}${open ? ', ' + s + ' stars' : ', locked'}`));
        if (open) el.addEventListener('click', () => { Sfx.tap(); openLevel(i); });
        g.appendChild(el);
      }
    }
    if (next >= 0) setTimeout(() => { const el = box.querySelector('.lv.next'); if (el) el.scrollIntoView({ block: 'center' }); }, 30);
  }

  function updateHome() {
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
      b.innerHTML = `<span>${(EN ? ['Lab', 'Coral', 'Garden', 'North'] : ['Lab', 'Mercan', 'Bahçe', 'Kuzey'])[ti]}</span><small>${ti * GROUP + 1}-${(ti + 1) * GROUP}</small>`;
      b.addEventListener('click', () => { if (ti === recTab) return; Sfx.tap(); recTab = ti; renderRecords(); });
      tabs.appendChild(b);
    });
    fillRecords();
  }
  async function fillRecords() {
    const list = $('recList'), ti = recTab, no = ++recNo;
    list.scrollTop = 0;
    list.innerHTML = '<p class="recNone">' + TX('Yükleniyor…', 'Loading…') + '</p>';
    const ids = LEVELS.slice(ti * GROUP, (ti + 1) * GROUP).map((L) => L.id), dk = 'rt-gunluk-' + today().replace(/-/g, '');
    let res;
    try { res = await Promise.all([dk, ...ids.map((id) => 'rt-' + id)].map((b) => LB.tumListe(b))); }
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
    const add = (v, board, label, wide) => {
      if (!v || !v.length) return; n++;
      const top = v[0], mine = uid && v.find((x) => x.uid === uid), r = mine ? 1 + v.filter((x) => x.s < mine.s).length : 0;
      const row = document.createElement('button'); row.type = 'button'; row.className = 'recRow' + (r === 1 ? ' me' : '');
      row.setAttribute('aria-label', `${label}: ${top.n} ${top.p} ${TX('hamle', 'moves')} ${RidsSiralama.sure(top.d)}`);
      row.innerHTML = `<b class="recNo${wide ? ' wide' : ''}" style="--c1:${th.g[1]};--c2:${th.g[2]}">${label}</b><span class="recWho"><span class="recName"><i>🥇</i>${esc(top.n)}</span>${mine ? `<small>${TX('Sen', 'You')}: ${r}. · ${mine.p} ${TX('hamle', 'moves')} · ${RidsSiralama.sure(mine.d)}</small>` : ''}</span><span class="recT">${top.p} ${TX('hamle', 'moves')}<small>${RidsSiralama.sure(top.d)}</small></span>`;
      row.addEventListener('click', () => { Sfx.tap(); LB.ac(board, 'tum'); });
      box.appendChild(row);
    };
    add(res[0], dk, TX('Günün', 'Daily'), true);
    ids.forEach((id, k) => add(res[k + 1], 'rt-' + id, String(id)));
    list.innerHTML = '';
    if (n) list.appendChild(box); else list.innerHTML = '<p class="recNone">' + TX('Bu bölümleri henüz kimse sıralamaya girerek bitirmedi.', 'Nobody has finished these levels on the leaderboard yet.') + '</p>';
  }
  $('dailyBtn').addEventListener('click', () => { actx(); Sfx.tap(); openDaily(); });

  const DEMO_LV = [7, 12, 18];
  let dm = null, demoN = 0;
  function startDemo() {
    const L = LEVELS[DEMO_LV[demoN++ % DEMO_LV.length]];
    demo.theme = THEMES[0];
    demo.resize(); demo.load(L.tubes, false);
    const r = RT.solve(L.tubes, CAP, 50000);
    dm = { moves: r ? r.moves : [], k: 0, wait: 0.8, end: 0 };
  }
  function demoFrame(t, dt) {
    if (!dm) return;
    demo.step(dt, t);
    if (dm.k < dm.moves.length) {
      dm.wait -= dt;
      if (dm.wait <= 0 && !demo.anims.length) {
        const [a, b] = dm.moves[dm.k];
        if (!demo.vis[a].sel) { demo.vis[a].sel = 1; dm.wait = 0.25; }
        else { demo.vis[a].sel = 0; demo.pour(a, b); dm.k++; dm.wait = 0.15; }
      }
    } else if (!demo.anims.length) {
      dm.end += dt;
      if (dm.end > 0.3 && !dm.cf) { dm.cf = true; confetti(demo); demo.vis.forEach((v, i) => { v.hopT = -i * 0.06; }); }
      if (dm.end > 3) startDemo();
    }
    demo.draw(t, dt);
  }

  function fit() {
    if (screen === 'game') board.resize();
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
    if (G.moves && !G.won && !ovOpen()) G.tm += dt;
    board.step(dt, t);
    if (G.won && G.winAt && now >= G.winAt && !board.anims.length) winSeq();
    if (tipT > 0) { tipT -= dt; if (tipT <= 0) showTip(''); }
    board.draw(t, dt);
  }

  window.__rt = {
    open: (i) => openLevel(i), daily: () => openDaily(), check: () => checkEnd(), get B() { return board; }, get G() { return G; },
    tap: (i) => { const p = board.lay.pos[i], r = board.cv.getBoundingClientRect(); stage.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + p.x, clientY: r.top + p.y + board.lay.g.D * 0.5, bubbles: true })); },
  };
  show('home');
  requestAnimationFrame(frame);
})();
