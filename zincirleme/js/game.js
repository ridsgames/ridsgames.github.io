'use strict';
(function () {
  const $ = (id) => document.getElementById(id);
  const { W, H, DT, PIECES, BALL, DOM } = ZN;
  const LEVELS = window.ZN_LEVELS;
  const RAD = Math.PI / 180;
  const INK = '#1e2547', WOOD = '#c98a52', WOOD_D = '#8f5427', MINE = '#22b8cf', MINE_D = '#0c8599';
  const EN = !!(window.RidsDil && RidsDil.en), TX = (tr, en) => (EN ? en : tr);
  const PIECE_NAME = EN ? { ramp: 'Ramp', short: 'Short ramp', spring: 'Spring', block: 'Block' } : { ramp: 'Rampa', short: 'Kısa rampa', spring: 'Yay', block: 'Takoz' };
  const GOAL_TEXT = EN ? { bell: 'Goal: ring the bell', cup: 'Goal: get the ball in the basket' } : { bell: 'Hedef: zili çaldır', cup: 'Hedef: topu sepete at' };
  const NAME_EN = { 'Köprü': 'Bridge', 'Yay': 'Spring', 'Domino': 'Domino', 'Zil Çalsın': 'Ring the Bell', 'Tahterevalli': 'Seesaw', 'Kısa Yollar': 'Short Cuts', 'Sarkaç': 'Pendulum', 'Zıp Zıp': 'Bouncy Ball', 'Yukarı': 'Up', 'Büyük Zincir': 'Big Chain', 'Sarkaç Vuruşu': 'Pendulum Hit', 'Gizli Geçit': 'Secret Passage', 'Sarkaç Dominosu': 'Pendulum Dominoes', 'Ters Köşe': 'Curveball', 'Duvar': 'Wall', 'Sekme': 'Ricochet', 'Uzun Yol': 'Long Way', 'Yay Merdiveni': 'Spring Stairs' };
  const TIP_EN = { 'Blok, havadaki topu durdurur': 'A block stops a ball in the air', 'Demir topu tahterevallinin yüksek ucuna düşür: tenis topu fırlar': 'Drop the iron ball on the high end of the seesaw: the tennis ball flies', 'Dominolar engelin üstünden devrilir': 'The dominoes fall over the obstacle', 'Mavi rampayı sürükleyip soluk yere bırak, sonra Başlat': 'Drag the blue ramp onto the faded spot, then press Start', 'Sarkaç Başlat ile bırakılır': 'Start releases the pendulum', 'Sarkaç, top, dominolar, yay: hepsi sırayla': 'Pendulum, ball, dominoes, spring: all in order', 'Tek parçayla da olur': 'One piece is enough', 'Tenis topu çok zıplar': 'The tennis ball bounces a lot', 'Topu ilk dominoya ulaştır': 'Get the ball to the first domino', 'Topu yayla rafa çıkar': 'Use a spring to get the ball onto the shelf', 'Yay, değen topu baktığı yöne fırlatır': 'A spring launches the ball the way it faces', 'İki kısa rampa topu iki kez çevirir': 'Two short ramps turn the ball twice' };
  const IMG = {};
  for (const k of ['ic-star', 'b-sound', 'b-mute', 'b-lock']) { IMG[k] = new Image(); IMG[k].src = '../pocket-tilt/img/' + k + '.webp'; }

  const SAVE_KEY = 'zincirleme_v1';
  let save = { lv: {}, sfx: true, help: false };
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && typeof s === 'object') save = Object.assign(save, s); } catch (e) {}
  const store = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };
  const say = (olay, ad) => { if (window.rgSay) window.rgSay(olay, ad); };

  let ac = null;
  function actx() {
    if (!save.sfx) return null;
    try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; }
    return ac;
  }
  function tone(f0, f1, dur, vol, type, delay) {
    const a = actx(); if (!a) return;
    const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.03);
  }
  const Sfx = {
    tap: () => tone(660, 520, 0.06, 0.08, 'triangle'),
    place: () => { tone(300, 180, 0.08, 0.14, 'triangle'); },
    pick: () => tone(420, 640, 0.07, 0.08, 'triangle'),
    rot: () => tone(520, 600, 0.04, 0.06, 'square'),
    knock: (v) => tone(240 + Math.random() * 80, 120, 0.05, Math.min(0.2, 0.04 + v * 0.03), 'triangle'),
    boing: () => { tone(180, 720, 0.18, 0.16, 'sine'); tone(360, 900, 0.12, 0.05, 'triangle', 0.02); },
    ding: () => { for (const [f, d, v] of [[1318, 1.4, 0.18], [2637, 0.9, 0.06], [1975, 1.1, 0.05]]) tone(f, f * 0.998, d, v, 'sine'); },
    star: () => { tone(880, 1320, 0.12, 0.1, 'triangle'); tone(1320, 1760, 0.14, 0.08, 'triangle', 0.08); },
    win: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.22, 0.1, 'triangle', 0.1 + i * 0.1)); },
    fail: () => { tone(300, 200, 0.25, 0.08, 'triangle'); },
  };

  let screen = 'home';
  function show(id) {
    for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id);
    screen = id;
    if (id === 'home') startDemo();
    if (id === 'levels') drawLevels();
    requestAnimationFrame(fit);
  }
  let toastT = 0;
  function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 2200); }

  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function stroke(c, k) { c.lineWidth = Math.max(1.6, k * 0.055); c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
  function plankShape(c, k, w, h, col, colD, grain) {
    rr(c, -w / 2 * k, -h / 2 * k, w * k, h * k, Math.min(h * k / 2, k * 0.14));
    c.fillStyle = col; c.fill(); stroke(c, k);
    c.fillStyle = 'rgba(255,255,255,.32)'; rr(c, (-w / 2 + 0.12) * k, (-h / 2 + 0.06) * k, (w - 0.24) * k, Math.max(1.5, k * 0.05), 1); c.fill();
    if (grain && w > 0.6) { c.fillStyle = colD; for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * (w / 2 - 0.16) * k, 0, Math.max(1.2, k * 0.04), 0, 7); c.fill(); } }
  }
  function drawBall(c, k, r, col, ang, ten) {
    c.beginPath(); c.arc(0, 0, r * k, 0, 7); c.fillStyle = col; c.fill(); stroke(c, k);
    c.save(); c.rotate(-ang);
    if (ten) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1.4, k * 0.045); c.beginPath(); c.arc(-r * k * 0.9, 0, r * k * 0.7, -1, 1); c.stroke(); c.beginPath(); c.arc(r * k * 0.9, 0, r * k * 0.7, 2.14, 4.14); c.stroke(); }
    else { c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.arc(r * k * 0.45, r * k * 0.2, r * k * 0.16, 0, 7); c.fill(); }
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-r * k * 0.35, -r * k * 0.38, r * k * 0.3, 0, 7); c.fill();
  }
  const BALL_COL = { red: '#e8463a', blue: '#4dabf7', iron: '#6c757d', ten: '#c0eb75' };
  function drawSpring(c, k, comp) {
    const P = PIECES.spring, w = P.w * k, h = P.h * k, cc = Math.max(0.55, 1 - (comp || 0));
    rr(c, -w / 2, h * 0.1, w, h * 0.4, 3); c.fillStyle = MINE; c.fill(); stroke(c, k);
    const top = -h / 2 - (h * 0.9) * (cc - 0.55);
    c.strokeStyle = MINE_D; c.lineWidth = Math.max(2, k * 0.09); c.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const y0 = h * 0.1 + (top + h * 0.15 - h * 0.1) * (i + 0.5) / 4; c.beginPath(); c.moveTo(-w * 0.34, y0); c.lineTo(w * 0.34, y0 - h * 0.16); c.stroke(); }
    rr(c, -w / 2 - k * 0.04, top - h * 0.12, w + k * 0.08, h * 0.3, h * 0.15); c.fillStyle = MINE; c.fill(); stroke(c, k);
    c.fillStyle = 'rgba(255,255,255,.4)'; rr(c, -w / 2 + k * 0.1, top - h * 0.06, w - k * 0.2, Math.max(1.5, k * 0.04), 1); c.fill();
  }
  function drawPiece(c, k, it, ghost, bad, comp) {
    if (it.t === 'spring') drawSpring(c, k, comp);
    else if (it.t === 'block') { const s = PIECES.block.w; rr(c, -s / 2 * k, -s / 2 * k, s * k, s * k, k * 0.12); c.fillStyle = MINE; c.fill(); stroke(c, k); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(1.5, k * 0.05); c.strokeRect(-s / 2 * k + k * 0.14, -s / 2 * k + k * 0.14, (s - 0.28) * k, (s - 0.28) * k); }
    else plankShape(c, k, PIECES[it.t].w, PIECES[it.t].h, MINE, MINE_D, true);
    if (bad) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(232,70,58,.55)'; c.fillRect(-2 * k, -2 * k, 4 * k, 4 * k); c.globalCompositeOperation = 'source-over'; }
  }
  function drawBell(c, k, ring, t) {
    const sw = ring ? Math.sin(t * 28) * 0.45 * ring : 0;
    c.save(); c.rotate(sw);
    const r = 0.5 * k;
    c.beginPath(); c.moveTo(-r * 0.95, r * 0.55); c.quadraticCurveTo(-r * 0.95, -r * 0.75, 0, -r * 0.75); c.quadraticCurveTo(r * 0.95, -r * 0.75, r * 0.95, r * 0.55);
    c.lineTo(r * 1.15, r * 0.82); c.lineTo(-r * 1.15, r * 0.82); c.closePath(); c.fillStyle = '#ffd43b'; c.fill(); stroke(c, k);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(2, k * 0.08); c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * 0.5, r * 0.25); c.quadraticCurveTo(-r * 0.5, -r * 0.35, -r * 0.1, -r * 0.45); c.stroke();
    c.beginPath(); c.arc(sw * 6, r * 0.95, r * 0.22, 0, 7); c.fillStyle = WOOD_D; c.fill(); stroke(c, k);
    c.restore();
    if (ring > 0.05) { c.strokeStyle = '#f08c00'; c.lineWidth = Math.max(2, k * 0.08); c.lineCap = 'round'; c.globalAlpha = Math.min(1, ring * 1.5);
      for (const [a, b, cc, d] of [[-1.4, -0.1, -1.8, -0.3], [-1.35, 0.5, -1.75, 0.65], [1.4, -0.1, 1.8, -0.3], [1.35, 0.5, 1.75, 0.65]]) { c.beginPath(); c.moveTo(a * r, b * r); c.lineTo(cc * r, d * r); c.stroke(); }
      c.globalAlpha = 1; }
  }
  function drawStar(c, k, t, got) {
    const s = 0.78 * k * (1 + Math.sin(t * 4) * 0.05);
    if (IMG['ic-star'].complete && IMG['ic-star'].naturalWidth) { c.save(); c.rotate(Math.sin(t * 2) * 0.12); c.globalAlpha = got ? 0 : 1; c.drawImage(IMG['ic-star'], -s / 2, -s / 2, s, s); c.restore(); }
    else { c.beginPath(); for (let i = 0; i < 10; i++) { const r = (i % 2 ? 0.16 : 0.36) * k, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#ffd43b'; c.fill(); stroke(c, k); }
  }

  function drawScene(c, k, lv, pieces, sim, opt) {
    opt = opt || {};
    const t = opt.t || 0, Wp = W * k, Hp = H * k;
    c.fillStyle = '#f4f8fd'; c.fillRect(0, 0, Wp, Hp);
    c.strokeStyle = '#d6e2f1'; c.lineWidth = 1; c.beginPath();
    for (let x = 0.5; x < W; x += 0.5) { c.moveTo(Math.round(x * k) + 0.5, 0); c.lineTo(Math.round(x * k) + 0.5, Hp); }
    for (let y = 0.5; y < H; y += 0.5) { c.moveTo(0, Math.round(Hp - y * k) + 0.5); c.lineTo(Wp, Math.round(Hp - y * k) + 0.5); }
    c.stroke();
    const byIt = new Map(); if (sim) for (const p of sim.parts) byIt.set(p.it, p);
    const pose = (it) => { const p = byIt.get(it); if (p && p.body) { const q = p.body.getPosition(); return [q.x, q.y, p.body.getAngle()]; } return null; };
    const at = (x, y, a) => { c.save(); c.translate(x * k, Hp - y * k); c.rotate(-(a || 0)); };
    const items = lv.items;
    for (const it of items) {
      if (it.t === 'bell') { c.strokeStyle = INK; c.lineWidth = Math.max(1.5, k * 0.05); c.beginPath(); c.moveTo(it.x * k, Hp - (it.y + 0.35) * k); c.lineTo(it.x * k, Hp - (it.y + (it.hang || 1.03)) * k); c.stroke(); }
      if (it.t === 'pend') {
        const ps = pose(it), a = (it.a || 0) * RAD, bx = ps ? ps[0] : it.x + Math.sin(a) * it.len, by = ps ? ps[1] : it.y - Math.cos(a) * it.len;
        c.strokeStyle = '#6b5a44'; c.lineWidth = Math.max(1.5, k * 0.05); c.beginPath(); c.moveTo(it.x * k, Hp - it.y * k); c.lineTo(bx * k, Hp - by * k); c.stroke();
      }
    }
    for (const it of items) {
      const ps = pose(it);
      const x = ps ? ps[0] : it.x, y = ps ? ps[1] : it.y, a = ps ? ps[2] : (it.a || 0) * RAD;
      switch (it.t) {
        case 'plank': at(x, y, a); plankShape(c, k, it.w, 0.26, WOOD, WOOD_D, true); c.restore(); break;
        case 'wall': at(x, y, a); plankShape(c, k, it.w, it.h, '#b9783f', WOOD_D, false);
          c.strokeStyle = 'rgba(80,40,10,.25)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 1; i < 3; i++) { const yy = (-it.h / 2 + it.h * i / 3) * k; c.moveTo((-it.w / 2 + 0.06) * k, yy); c.lineTo((it.w / 2 - 0.06) * k, yy); } if (it.w > it.h) { c.beginPath(); for (let i = 1; i < 3; i++) { const xx = (-it.w / 2 + it.w * i / 3) * k; c.moveTo(xx, (-it.h / 2 + 0.06) * k); c.lineTo(xx, (it.h / 2 - 0.06) * k); } } c.stroke(); c.restore(); break;
        case 'peg': at(x, y); c.beginPath(); c.arc(0, 0, 0.14 * k, 0, 7); c.fillStyle = '#868e96'; c.fill(); stroke(c, k); c.restore(); break;
        case 'ball': at(x, y, 0); drawBall(c, k, BALL[it.c || 'red'].r, BALL_COL[it.c || 'red'], a, it.c === 'ten'); c.restore(); break;
        case 'pend': { const bx = ps ? x : it.x + Math.sin((it.a || 0) * RAD) * it.len, by = ps ? y : it.y - Math.cos((it.a || 0) * RAD) * it.len;
          at(it.x, it.y); c.beginPath(); c.arc(0, 0, 0.12 * k, 0, 7); c.fillStyle = WOOD_D; c.fill(); stroke(c, k); c.restore();
          at(bx, by, 0); drawBall(c, k, BALL.iron.r, BALL_COL.iron, ps ? a : 0); c.restore(); break; }
        case 'domino': {
          const cx = ps ? x : it.x, cy = ps ? y : it.y + DOM.h / 2;
          at(cx, cy, a); rr(c, -DOM.w / 2 * k, -DOM.h / 2 * k, DOM.w * k, DOM.h * k, k * 0.05); c.fillStyle = '#fffdf6'; c.fill(); stroke(c, k);
          c.strokeStyle = INK; c.lineWidth = Math.max(1, k * 0.035); c.beginPath(); c.moveTo(-DOM.w / 2 * k + 2, 0); c.lineTo(DOM.w / 2 * k - 2, 0); c.stroke();
          c.fillStyle = INK; for (const yy of [-0.3, 0.3]) { c.beginPath(); c.arc(0, yy * k, Math.max(1.2, k * 0.035), 0, 7); c.fill(); }
          c.restore(); break; }
        case 'box': { const s = it.s || 0.8, cx = ps ? x : it.x, cy = ps ? y : it.y + s / 2;
          at(cx, cy, a); rr(c, -s / 2 * k, -s / 2 * k, s * k, s * k, k * 0.06); c.fillStyle = '#e8b06a'; c.fill(); stroke(c, k);
          c.strokeStyle = '#a8692f'; c.lineWidth = Math.max(1.5, k * 0.06); c.beginPath(); c.moveTo(-s / 2 * k + 4, -s / 2 * k + 4); c.lineTo(s / 2 * k - 4, s / 2 * k - 4); c.moveTo(-s / 2 * k + 4, s / 2 * k - 4); c.lineTo(s / 2 * k - 4, -s / 2 * k + 4); c.stroke();
          rr(c, -s / 2 * k, -s / 2 * k, s * k, s * k, k * 0.06); stroke(c, k); c.restore(); break; }
        case 'seesaw': {
          c.beginPath(); c.moveTo(it.x * k, Hp - it.y * k); c.lineTo((it.x - 0.4) * k, Hp - (it.y - 0.75) * k); c.lineTo((it.x + 0.4) * k, Hp - (it.y - 0.75) * k); c.closePath();
          c.fillStyle = '#8f5427'; c.fill(); stroke(c, k);
          const cx = ps ? x : it.x, cy = ps ? y : it.y + 0.13;
          at(cx, cy, a); plankShape(c, k, it.w, 0.22, '#f08c00', '#a85f00', true); c.restore();
          at(it.x, it.y + 0.13); c.beginPath(); c.arc(0, 0, Math.max(2, k * 0.06), 0, 7); c.fillStyle = INK; c.fill(); c.restore();
          break; }
        case 'bell': at(it.x, it.y); drawBell(c, k, sim ? sim.ring : 0, t); c.restore();
          if (!sim || !sim.won) { at(it.x, it.y + 0.05); c.setLineDash([k * 0.16, k * 0.13]); c.strokeStyle = 'rgba(232,70,58,.8)'; c.lineWidth = Math.max(1.5, k * 0.05); c.beginPath(); c.arc(0, 0, 0.82 * k, 0, 7); c.stroke(); c.setLineDash([]); c.restore(); }
          break;
        case 'cup': {
          at(it.x, it.y);
          c.beginPath(); c.moveTo(-0.75 * k, -1.0 * k); c.lineTo(-0.75 * k, 0); c.lineTo(0.75 * k, 0); c.lineTo(0.75 * k, -1.0 * k); c.lineTo(0.61 * k, -1.0 * k); c.lineTo(0.61 * k, -0.14 * k); c.lineTo(-0.61 * k, -0.14 * k); c.lineTo(-0.61 * k, -1.0 * k); c.closePath();
          c.fillStyle = '#e8463a'; c.fill(); stroke(c, k);
          c.fillStyle = 'rgba(232,70,58,.12)'; c.fillRect(-0.61 * k, -1.0 * k, 1.22 * k, 0.86 * k);
          c.restore();
          break; }
        case 'star': if (!(sim && sim.star && sim.t - sim.starT > 0.4)) { const got = sim && sim.star; at(it.x, it.y + (got ? (sim.t - sim.starT) * 2 : 0)); c.globalAlpha = got ? Math.max(0, 1 - (sim.t - sim.starT) * 2.5) : 1; drawStar(c, k, t, false); c.globalAlpha = 1; c.restore(); } break;
        default: at(x, y, a); plankShape(c, k, it.w || 1, 0.26, WOOD, WOOD_D, true); c.restore();
      }
    }
    if (opt.ghost) for (const g of opt.ghost) { at(g.x, g.y, (g.a || 0) * RAD); c.globalAlpha = 0.35 + 0.15 * Math.sin(t * 5); drawPiece(c, k, g); c.globalAlpha = 1; c.restore();
      at(g.x, g.y, (g.a || 0) * RAD); c.setLineDash([5, 5]); c.strokeStyle = MINE_D; c.lineWidth = 2; const P = PIECES[g.t]; c.strokeRect(-P.w / 2 * k - 3, -P.h / 2 * k - 3, P.w * k + 6, P.h * k + 6); c.setLineDash([]); c.restore(); }
    pieces.forEach((p, i) => {
      const sp = byIt.get(p);
      let comp = 0;
      if (sim && p.t === 'spring') { for (const b of sim.bounce) if (b.p === sp && sim.t - b.t < 0.25) comp = Math.max(comp, 0.45 * (1 - (sim.t - b.t) / 0.25)); }
      at(p.x, p.y, (p.a || 0) * RAD);
      drawPiece(c, k, p, false, !sim && opt.bad && opt.bad[i], comp);
      if (!sim && opt.sel === p) { const P = PIECES[p.t]; c.setLineDash([6, 5]); c.strokeStyle = '#ff922b'; c.lineWidth = 3; rr(c, -P.w / 2 * k - 6, -P.h / 2 * k - 6, P.w * k + 12, P.h * k + 12, 8); c.stroke(); c.setLineDash([]); }
      c.restore();
    });
  }

  let L = null, li = 0, pieces = [], mode = 'edit', sim = null, acc = 0, lastT = 0, sel = null, bad = [], ghost = false, winShown = false, endShown = false;
  let tries = 0, k = 40, cv = $('board'), cx = cv.getContext('2d'), animT = 0, hitT = 0;
  const invLeft = (t) => (L.inv[t] || 0) - pieces.filter((p) => p.t === t).length;
  const done = (i) => !!(save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s);
  const solvedCount = () => LEVELS.filter((lv, i) => done(i)).length;
  const unlocked = (i) => i === 0 || done(i - 1) || i < solvedCount() + 3 && LEVELS.slice(0, i).filter((x, j) => !done(j)).length < 3;

  function openLevel(i) {
    li = i; L = LEVELS[i]; pieces = []; sel = null; ghost = false; tries = 0;
    toEdit();
    $('lvName').textContent = `${i + 1}. ${EN ? NAME_EN[L.name] || L.name : L.name}`;
    $('lvGoal').textContent = GOAL_TEXT[L.items.some((it) => it.t === 'cup') ? 'cup' : 'bell'];
    buildSlots();
    show('game');
    showTip(L.tip ? TX(L.tip, TIP_EN[L.tip] || L.tip) : '');
    if (L.tipGhost) ghost = true;
    say('basladi', 'bölüm başladı'); say('mod/b' + L.id, 'mod: bölüm ' + L.id);
    if (!save.help) { $('helpOv').hidden = false; }
  }
  function showTip(s) { const t = $('tip'); t.textContent = s; t.hidden = !s; }
  function toEdit() {
    mode = 'edit'; sim = null; winShown = false; endShown = false;
    checkBad(); updateBar(); placeCtl();
  }
  function checkBad() { bad = pieces.map((p, i) => !ZN.pieceOk(L, pieces, i)); }
  function buildSlots() {
    const box = $('slots'); box.innerHTML = '';
    for (const t of Object.keys(L.inv)) {
      const s = document.createElement('div'); s.className = 'slot'; s.dataset.t = t; s.setAttribute('role', 'button'); s.setAttribute('aria-label', PIECE_NAME[t]);
      const ic = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1); ic.width = 52 * d; ic.height = 52 * d;
      const c = ic.getContext('2d'); c.scale(d, d); c.translate(26, 28);
      const kk = t === 'ramp' ? 17 : t === 'short' ? 26 : t === 'spring' ? 34 : 40;
      c.rotate(t === 'ramp' || t === 'short' ? 0.6 : 0); drawPiece(c, kk, { t });
      const n = document.createElement('span'); n.className = 'n';
      s.append(ic, n); box.appendChild(s);
      s.addEventListener('pointerdown', (e) => slotDown(e, t));
    }
    updateBar();
  }
  function updateBar() {
    if (!L) return;
    for (const s of document.querySelectorAll('#slots .slot')) { const n = invLeft(s.dataset.t); s.querySelector('.n').textContent = n; s.classList.toggle('empty', n <= 0); }
    const g = $('goBtn');
    $('bar').classList.toggle('run', mode !== 'edit');
    if (mode === 'edit') { g.className = 'btn primary go'; g.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg><span>' + TX('Başlat', 'Start') + '</span>'; }
    else if (mode === 'run') { g.className = 'btn red go'; g.innerHTML = '<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2"/></svg><span>' + TX('Durdur', 'Stop') + '</span>'; }
    else { g.className = 'btn gold go'; g.innerHTML = '<span>' + TX('Yeniden kur', 'Reset') + '</span>'; }
  }

  function start() {
    if (bad.some(Boolean)) { const i = bad.indexOf(true); sel = pieces[i]; placeCtl(); toast(TX('Kırmızı parça bir şeye değiyor ya da tahtanın dışında.', 'The red piece is touching something or is off the board.')); Sfx.fail(); return; }
    sel = null; placeCtl(); showTip('');
    sim = ZN.build(L, pieces.map((p) => Object.assign({}, p)));
    sim.parts.filter((p) => p.mine).forEach((p, i) => { p.it = pieces[i]; });
    mode = 'run'; acc = 0; tries++; updateBar();
    say('dene', 'zinciri başlattı');
  }
  function stop() { toEdit(); }

  let drag = null;
  const evPt = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / k, y: H - (e.clientY - r.top) / k, inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom }; };
  const snap = (v) => Math.round(v * 4) / 4;
  function slotDown(e, t) {
    if (mode !== 'edit') { if (mode === 'end') stop(); else return; }
    e.preventDefault();
    if (invLeft(t) <= 0) { toast(TX(PIECE_NAME[t] + ' kalmadı. Tahtadaki bir parçaya dokunup geri koyabilirsin.', 'No ' + PIECE_NAME[t].toLowerCase() + 's left. Tap a piece on the board to put it back.')); return; }
    actx(); Sfx.pick();
    const p = { t, x: 0, y: 0, a: t === 'spring' || t === 'block' ? 0 : 0 };
    drag = { p, isNew: true, dy: e.pointerType === 'mouse' ? 0 : 1.1, dx: 0, id: e.pointerId, moved: true, sx: e.clientX, sy: e.clientY };
    pieces.push(p); sel = p; movePiece(e); placeCtl(true); updateBar();
  }
  function hitPiece(pt) {
    let best = null, bd = 0.55;
    for (const p of pieces) {
      const P = PIECES[p.t], a = (p.a || 0) * RAD, dx = pt.x - p.x, dy = pt.y - p.y;
      const lx = Math.abs(dx * Math.cos(a) + dy * Math.sin(a)) - P.w / 2, ly = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) - P.h / 2;
      const d = Math.hypot(Math.max(0, lx), Math.max(0, ly));
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  cv.addEventListener('pointerdown', (e) => {
    if (mode !== 'edit') return;
    const pt = evPt(e), p = hitPiece(pt);
    if (!p) { if (sel) { sel = null; placeCtl(); } return; }
    actx(); Sfx.tap();
    sel = p; drag = { p, isNew: false, dx: p.x - pt.x, dy: p.y - pt.y, id: e.pointerId, moved: false, sx: e.clientX, sy: e.clientY };
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    placeCtl(true);
  });
  function movePiece(e) {
    const pt = evPt(e);
    drag.p.x = snap(Math.max(0.3, Math.min(W - 0.3, pt.x + drag.dx)));
    drag.p.y = snap(Math.max(0.3, Math.min(H - 0.3, pt.y + drag.dy)));
    drag.over = pt.inside || !drag.isNew;
    checkBad();
  }
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
    drag.moved = true; movePiece(e);
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (d.isNew) {
      const pt = evPt(e);
      if (!pt.inside) { pieces.splice(pieces.indexOf(d.p), 1); sel = null; checkBad(); updateBar(); placeCtl(); return; }
      if (L.tipGhost) { ghost = false; showTip(''); }
    }
    if (d.moved) Sfx.place();
    checkBad(); updateBar(); placeCtl();
  }
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);

  function placeCtl(hide) {
    const el = $('pcCtl');
    if (!sel || mode !== 'edit' || hide || drag) { el.hidden = true; return; }
    const r = cv.getBoundingClientRect(), sr = $('stage').getBoundingClientRect();
    const P = PIECES[sel.t], ext = Math.max(P.w, P.h) / 2 * Math.abs(Math.sin((sel.a || 0) * RAD)) + P.h / 2 + 0.2;
    let px = r.left - sr.left + sel.x * k, py = r.top - sr.top + (H - sel.y - ext) * k - 34;
    if (py < 30) py = r.top - sr.top + (H - sel.y + ext) * k + 34;
    px = Math.max(r.left - sr.left + 80, Math.min(r.right - sr.left - 80, px));
    el.style.left = px + 'px'; el.style.top = py + 'px'; el.hidden = false;
  }
  function rotate(d) {
    if (!sel) return; Sfx.rot();
    sel.a = ((sel.a || 0) + d + 540) % 360 - 180;
    if (sel.t !== 'spring' && sel.t !== 'block') { if (sel.a > 90) sel.a -= 180; if (sel.a <= -90) sel.a += 180; }
    checkBad(); placeCtl();
  }
  $('rotL').addEventListener('click', () => rotate(15));
  $('rotR').addEventListener('click', () => rotate(-15));
  $('delPc').addEventListener('click', () => { if (!sel) return; Sfx.pick(); pieces.splice(pieces.indexOf(sel), 1); sel = null; checkBad(); updateBar(); placeCtl(); });
  $('goBtn').addEventListener('click', () => { actx(); if (mode === 'edit') start(); else stop(); });
  $('resetBtn').addEventListener('click', () => { if (mode !== 'edit') stop(); if (!pieces.length) return; Sfx.pick(); pieces = []; sel = null; checkBad(); updateBar(); placeCtl(); });
  $('hintBtn').addEventListener('click', () => {
    if (mode !== 'edit') stop();
    ghost = !ghost; Sfx.tap();
    if (ghost) { showTip(TX('Soluk parçalar bir çözüm gösteriyor', 'The faded pieces show a solution')); say('ipucu', 'ipucu'); } else showTip('');
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - (lastT || now)) / 1000); lastT = now; animT += dt;
    if (screen === 'home') { demoFrame(dt); return; }
    if (screen !== 'game' || !L) return;
    if (sim && mode !== 'edit') {
      acc += dt; let n = 0;
      while (acc >= DT && n < 5) { sim.step(); acc -= DT; n++; }
      if (n === 5) acc = 0;
      sounds();
      if (sim.won && !winShown && sim.t - sim.wonT > 0.9) { winShown = true; win(); }
      if (sim.stopped && !sim.won && !endShown) { endShown = true; mode = 'end'; updateBar(); Sfx.fail(); toast(TX('Zincir durdu. Parçaların yerini ya da açısını değiştir.', 'The chain stopped. Move or turn the pieces.'), 2600); }
    }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScene(cx, k, L, pieces, mode === 'edit' ? null : sim, { t: animT, bad: mode === 'edit' ? bad : null, sel: mode === 'edit' ? sel : null, ghost: ghost && mode === 'edit' ? L.sol : null });
    cx.lineWidth = 5; cx.strokeStyle = INK; rr(cx, 2.5, 2.5, W * k - 5, H * k - 5, 20); cx.stroke();
  }
  let rang = false, starPlayed = false, bounceN = 0;
  function sounds() {
    if (!sim) return;
    if (sim.won && !rang) { rang = true; Sfx.ding(); }
    if (!sim.won) rang = false;
    if (sim.star && !starPlayed) { starPlayed = true; Sfx.star(); }
    if (!sim.star) starPlayed = false;
    if (sim.bounce.length > bounceN) { Sfx.boing(); }
    bounceN = sim.bounce.length;
    while (sim.hits.length) { const v = sim.hits.shift(); if (animT - hitT > 0.045) { hitT = animT; Sfx.knock(v); } }
  }

  function win() {
    const used = pieces.length, star = sim.star, par = L.par;
    const s = 1 + (star ? 1 : 0) + (used <= par ? 1 : 0);
    const rec = save.lv[L.id] || {}, first = !rec.s;
    save.lv[L.id] = { s: Math.max(rec.s || 0, s), p: Math.min(rec.p || 99, used) };
    store();
    say('bitti', 'bölüm bitti'); say('sonuc/' + s + 'y', 'sonuç: ' + s + ' yıldız');
    if (first && ['1', '5', '10', '15', '20'].includes(L.id)) say('ilk/' + L.id, 'ilk kez bitirdi: ' + L.id);
    Sfx.win();
    const isCup = L.items.some((it) => it.t === 'cup');
    $('winTitle').textContent = isCup ? TX('Sepette!', 'In the basket!') : TX('Zil çaldı!', 'The bell rang!');
    [...$('winStars').children].forEach((im, i) => { im.classList.remove('on'); void im.offsetWidth; im.classList.toggle('on', i < s); });
    $('goals').innerHTML = [[true, isCup ? TX('Topu sepete attın', 'You got the ball in the basket') : TX('Zili çaldın', 'You rang the bell')], [star, TX('Yıldızı topladın', 'You got the star')], [used <= par, TX(`En fazla ${par} parça kullan (${used})`, `Use at most ${par} pieces (${used})`)]]
      .map(([ok, txt]) => `<div class="${ok ? 'ok' : ''}"><i>${ok ? '✓' : ''}</i>${txt}</div>`).join('');
    $('winNext').hidden = li >= LEVELS.length - 1;
    $('winOv').hidden = false;
  }
  $('winNext').addEventListener('click', () => { $('winOv').hidden = true; say('tekrar', 'sonraki bölüm'); openLevel(li + 1); });
  $('winRetry').addEventListener('click', () => { $('winOv').hidden = true; stop(); });
  $('winLevels').addEventListener('click', () => { $('winOv').hidden = true; show('levels'); });
  $('helpOk').addEventListener('click', () => { $('helpOv').hidden = true; save.help = true; store(); actx(); });
  for (const b of document.querySelectorAll('.back')) b.addEventListener('click', () => { Sfx.tap(); if (screen === 'game') { if (mode !== 'edit') stop(); show('levels'); } else show('home'); });

  let dpr = 1;
  function fit() {
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    if (screen === 'game') {
      const r = $('stage').getBoundingClientRect();
      k = Math.max(10, Math.min((r.width - 4) / W, (r.height - 10) / H));
      cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; cv.width = Math.round(W * k * dpr); cv.height = Math.round(H * k * dpr);
      placeCtl();
    }
    if (screen === 'home') fitDemo();
  }
  addEventListener('resize', fit);

  function drawLevels() {
    const box = $('lvList'); box.innerHTML = '';
    let sum = 0; for (const lv of LEVELS) sum += (save.lv[lv.id] && save.lv[lv.id].s) || 0;
    $('starSum').textContent = sum + '/' + LEVELS.length * 3;
    const next = LEVELS.findIndex((lv, i) => !done(i));
    const groups = EN ? [['Workshop', 0, 6], ['Toy room', 6, 12], ['Factory', 12, 18]] : [['Atölye', 0, 6], ['Oyuncak odası', 6, 12], ['Fabrika', 12, 18]];
    for (const [name, a, b] of groups) {
      if (a >= LEVELS.length) continue;
      const h = document.createElement('h3'); h.className = 'wTitle'; h.textContent = name; box.appendChild(h);
      const g = document.createElement('div'); g.className = 'lvGrid'; box.appendChild(g);
      for (let i = a; i < Math.min(b, LEVELS.length); i++) {
        const s = (save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s) || 0, open = unlocked(i);
        const el = document.createElement('button'); el.type = 'button'; el.className = 'lv' + (i === next && open ? ' next' : ''); el.disabled = !open;
        el.innerHTML = open ? `<b>${i + 1}</b><span class="mini">${[0, 1, 2].map((j) => `<img src="../pocket-tilt/img/ic-star.webp" alt="" class="${j < s ? 'on' : ''}">`).join('')}</span>`
          : `<b>${i + 1}</b><span class="lk"><img src="../pocket-tilt/img/b-lock.webp" alt=""></span>`;
        el.setAttribute('aria-label', TX(`Bölüm ${i + 1}${open ? ', ' + s + ' yıldız' : ', kilitli'}`, `Level ${i + 1}${open ? ', ' + s + ' stars' : ', locked'}`));
        if (open) el.addEventListener('click', () => { Sfx.tap(); openLevel(i); });
        g.appendChild(el);
      }
    }
  }

  const DEMO = ['12', '5', '3', '7'];
  let demo = null, dk = 20, dcv = $('demo'), dcx = dcv.getContext('2d'), demoN = 0;
  function startDemo() {
    const id = DEMO[demoN++ % DEMO.length], lv = LEVELS.find((x) => x.id === id) || LEVELS[0];
    demo = { lv, sim: null, wait: 1.2, end: 0 };
    updatePlay();
  }
  function fitDemo() {
    const r = $('demoBox').getBoundingClientRect();
    dk = Math.max(8, Math.min((r.width - 20) / W, (r.height - 24) / H));
    dcv.style.width = W * dk + 'px'; dcv.style.height = H * dk + 'px'; dcv.width = Math.round(W * dk * dpr); dcv.height = Math.round(H * dk * dpr);
    dcv.style.borderRadius = '18px'; dcv.style.boxShadow = '0 5px 0 #1e2547, 0 14px 22px rgba(0,0,0,.35)';
  }
  function demoFrame(dt) {
    if (!demo) return;
    if (demo.wait > 0) { demo.wait -= dt; if (demo.wait <= 0) { demo.sim = ZN.build(demo.lv, demo.lv.sol); demo.acc = 0; } }
    else if (demo.sim) {
      demo.acc += dt; let n = 0; while (demo.acc >= DT && n < 5) { demo.sim.step(); demo.acc -= DT; n++; }
      if (demo.sim.won || demo.sim.stopped) { demo.end += dt; if (demo.end > 2.2) { startDemo(); return; } }
    }
    dcx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScene(dcx, dk, demo.lv, demo.lv.sol, demo.sim, { t: animT });
    dcx.lineWidth = 4; dcx.strokeStyle = INK; rr(dcx, 2, 2, W * dk - 4, H * dk - 4, 16); dcx.stroke();
  }
  function updatePlay() {
    const next = LEVELS.findIndex((lv, i) => !done(i));
    $('playSub').textContent = next < 0 ? TX('Bütün bölümler bitti', 'All levels done') : TX('Bölüm ', 'Level ') + (next + 1);
  }
  $('playBtn').addEventListener('click', () => { actx(); Sfx.tap(); const n = LEVELS.findIndex((lv, i) => !done(i)); openLevel(n < 0 ? 0 : n); });
  $('levelsBtn').addEventListener('click', () => { actx(); Sfx.tap(); show('levels'); });
  function sndIcon() { for (const b of document.querySelectorAll('.sndBtn img')) b.src = '../pocket-tilt/img/' + (save.sfx ? 'b-sound' : 'b-mute') + '.webp'; }
  for (const b of document.querySelectorAll('.sndBtn')) b.addEventListener('click', () => { save.sfx = !save.sfx; store(); sndIcon(); if (save.sfx) { actx(); Sfx.tap(); } });
  sndIcon();

  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('winOv').hidden) { $('winOv').hidden = true; show('levels'); } else if (screen === 'game') { stop(); show('levels'); } else if (screen === 'levels') show('home'); } });

  window.__zn = { open: (i) => openLevel(i), get pieces() { return pieces; }, set pieces(v) { pieces = v; checkBad(); updateBar(); }, start: () => start(), get sim() { return sim; }, get mode() { return mode; } };
  show('home'); fit();
  requestAnimationFrame(frame);
})();
