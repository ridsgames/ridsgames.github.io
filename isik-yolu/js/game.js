'use strict';
(function () {
  const $ = (id) => document.getElementById(id);
  const LEVELS = window.IY_LEVELS;
  const INK = '#1e2547';
  const EN = !!(window.RidsDil && RidsDil.en), TX = (tr, en) => (EN ? en : tr);
  const PIECE_NAME = EN ? { m: 'Mirror', s: 'Splitter' } : { m: 'Ayna', s: 'Bölücü' };
  const GROUPS = EN ? [['Workshop', 0, 10], ['Crystal cave', 10, 20], ['Laboratory', 20, 30]] : [['Atölye', 0, 10], ['Kristal mağarası', 10, 20], ['Laboratuvar', 20, 30]];
  const TIP_EN = { 'Aynayı sürükle, ışığı kristale çevir': 'Drag the mirror to turn the light to the crystal', 'Aynaya dokununca yönü değişir': 'Tap a mirror to change its direction', 'Turuncu aynaya dokun, döner': 'Tap the orange mirror to turn it', 'Bölücü ışığı ikiye ayırır': 'The splitter divides the light in two', 'Işık bombaya değmemeli': 'The light must not touch the bomb' };

  const SAVE_KEY = 'isikyolu_v1';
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
    pick: () => tone(420, 640, 0.07, 0.08, 'triangle'),
    place: () => tone(300, 180, 0.08, 0.14, 'triangle'),
    rot: () => { tone(900, 700, 0.04, 0.06, 'square'); tone(1400, 1200, 0.03, 0.03, 'triangle', 0.02); },
    lit: (n) => { const f = 660 * Math.pow(1.1225, n); tone(f, f * 1.01, 0.5, 0.09, 'sine'); tone(f * 2, f * 2, 0.3, 0.03, 'sine', 0.03); },
    bomb: () => { tone(160, 70, 0.35, 0.16, 'sawtooth'); },
    win: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.26, 0.09, 'triangle', 0.05 + i * 0.09)); },
    no: () => tone(240, 170, 0.12, 0.08, 'triangle'),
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

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const BEAM = { glow: 'rgba(255,70,120,.32)', mid: '#ff5c8a', core: '#fff3f6' };
  function drawTile(c, k, x, y) {
    const p = k * 0.06;
    rr(c, x * k + p, y * k + p, k - 2 * p, k - 2 * p, k * 0.16); c.fillStyle = '#243766'; c.fill();
    rr(c, x * k + p, y * k + p, k - 2 * p, k * 0.3, k * 0.14); c.fillStyle = 'rgba(255,255,255,.035)'; c.fill();
  }
  function drawWall(c, k, x, y) {
    const p = k * 0.04;
    rr(c, x * k + p, y * k + p + k * 0.06, k - 2 * p, k - 2 * p - k * 0.04, k * 0.16); c.fillStyle = '#141c3a'; c.fill();
    rr(c, x * k + p, y * k + p, k - 2 * p, k - 2 * p - k * 0.06, k * 0.16);
    const g = c.createLinearGradient(0, y * k, 0, y * k + k); g.addColorStop(0, '#8d8fc0'); g.addColorStop(1, '#5c5f93'); c.fillStyle = g; c.fill();
    c.lineWidth = Math.max(1.5, k * 0.045); c.strokeStyle = INK; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; rr(c, x * k + k * 0.18, y * k + k * 0.14, k * 0.4, k * 0.12, k * 0.06); c.fill();
  }
  function drawSource(c, k, x, y, d, t) {
    const cx = (x + 0.5) * k, cy = (y + 0.5) * k;
    c.save(); c.translate(cx, cy); c.rotate(d * Math.PI / 2);
    rr(c, -k * 0.4, -k * 0.34, k * 0.64, k * 0.68, k * 0.14);
    const g = c.createLinearGradient(0, -k * 0.34, 0, k * 0.34); g.addColorStop(0, '#ffe066'); g.addColorStop(1, '#f59f00'); c.fillStyle = g; c.fill();
    c.lineWidth = Math.max(1.5, k * 0.05); c.strokeStyle = INK; c.stroke();
    rr(c, k * 0.16, -k * 0.2, k * 0.24, k * 0.4, k * 0.08); c.fillStyle = '#495057'; c.fill(); c.stroke();
    c.beginPath(); c.arc(k * 0.36, 0, k * 0.13, 0, 7); c.fillStyle = '#fff'; c.shadowColor = BEAM.mid; c.shadowBlur = k * 0.4 * (0.8 + 0.2 * Math.sin(t * 6)); c.fill(); c.shadowBlur = 0;
    c.fillStyle = 'rgba(30,37,71,.25)'; for (const yy of [-0.18, 0, 0.18]) { rr(c, -k * 0.3, yy * k - k * 0.035, k * 0.32, k * 0.07, k * 0.03); c.fill(); }
    c.restore();
  }
  function drawCrystal(c, k, x, y, on, t, pulse) {
    const cx = (x + 0.5) * k, cy = (y + 0.5) * k, s = k * (0.3 + (pulse || 0) * 0.08);
    c.save(); c.translate(cx, cy);
    if (on) { c.shadowColor = '#8ff8ff'; c.shadowBlur = k * 0.6; }
    c.beginPath(); c.moveTo(0, -s * 1.15); c.lineTo(s * 0.85, -s * 0.2); c.lineTo(0, s * 1.15); c.lineTo(-s * 0.85, -s * 0.2); c.closePath();
    const g = c.createLinearGradient(-s, -s, s, s);
    if (on) { g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#99f6ff'); g.addColorStop(1, '#3bc9db'); } else { g.addColorStop(0, '#5e7fb0'); g.addColorStop(1, '#2f4a80'); }
    c.fillStyle = g; c.fill(); c.shadowBlur = 0; c.lineWidth = Math.max(1.5, k * 0.045); c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-s * 0.85, -s * 0.2); c.lineTo(s * 0.85, -s * 0.2); c.moveTo(0, -s * 1.15); c.lineTo(-s * 0.3, -s * 0.2); c.lineTo(0, s * 1.15); c.lineTo(s * 0.3, -s * 0.2); c.closePath();
    c.lineWidth = Math.max(1, k * 0.025); c.strokeStyle = on ? 'rgba(30,37,71,.35)' : 'rgba(30,37,71,.5)'; c.stroke();
    if (on) { const a = t * 2; c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const q = a + i * 2.1, r = s * 1.45; const sx = Math.cos(q) * r, sy = Math.sin(q) * r, z = k * 0.05 * (0.6 + 0.4 * Math.sin(t * 5 + i)); c.beginPath(); c.moveTo(sx, sy - z * 2); c.lineTo(sx + z, sy); c.lineTo(sx, sy + z * 2); c.lineTo(sx - z, sy); c.fill(); } }
    c.restore();
  }
  function drawBomb(c, k, x, y, lit, t) {
    const cx = (x + 0.5) * k + (lit ? Math.sin(t * 60) * k * 0.03 : 0), cy = (y + 0.5) * k;
    c.save(); c.translate(cx, cy);
    c.beginPath(); c.arc(0, k * 0.04, k * 0.3, 0, 7); const g = c.createRadialGradient(-k * 0.1, -k * 0.08, k * 0.02, 0, 0, k * 0.34); g.addColorStop(0, '#5c6077'); g.addColorStop(1, '#1b1e2e'); c.fillStyle = g; c.fill();
    c.lineWidth = Math.max(1.5, k * 0.045); c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#343a52'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.save(); c.rotate(a); c.beginPath(); c.moveTo(-k * 0.05, -k * 0.3); c.lineTo(0, -k * 0.42); c.lineTo(k * 0.05, -k * 0.3); c.fill(); c.restore(); }
    const blink = lit ? (Math.sin(t * 20) > 0 ? 1 : 0.4) : 0.55 + 0.25 * Math.sin(t * 2.5);
    c.beginPath(); c.arc(0, k * 0.04, k * 0.11, 0, 7); c.fillStyle = `rgba(255,${lit ? 40 : 70},${lit ? 40 : 60},${blink})`; c.shadowColor = '#ff3b3b'; c.shadowBlur = k * (lit ? 0.7 : 0.25); c.fill(); c.shadowBlur = 0;
    c.restore();
  }
  function drawMirror(c, k, cx, cy, t, o, kind, alpha) {
    c.save(); c.translate(cx, cy); c.globalAlpha = alpha == null ? 1 : alpha;
    const base = kind === 'mine' ? (t === 's' ? ['#d0bfff', '#7048e8'] : ['#66d9e8', '#1098ad']) : kind === 'rot' ? ['#ffc078', '#f76707'] : kind === 'ghost' ? ['#ffffff', '#ced4da'] : ['#a5b0d6', '#5c6a9e'];
    c.beginPath(); c.arc(0, 0, k * 0.36, 0, 7); const g = c.createLinearGradient(0, -k * 0.36, 0, k * 0.36); g.addColorStop(0, base[0]); g.addColorStop(1, base[1]); c.fillStyle = g; c.fill();
    c.lineWidth = Math.max(1.5, k * 0.045); c.strokeStyle = INK; c.stroke();
    if (kind === 'fix') { c.fillStyle = INK; for (const a of [0.785, 2.356, 3.927, 5.498]) { c.beginPath(); c.arc(Math.cos(a) * k * 0.26, Math.sin(a) * k * 0.26, k * 0.035, 0, 7); c.fill(); } }
    if (kind === 'rot') { c.strokeStyle = 'rgba(30,37,71,.55)'; c.lineWidth = Math.max(1.5, k * 0.04); c.beginPath(); c.arc(0, 0, k * 0.27, -0.6, 0.9); c.stroke(); c.beginPath(); c.arc(0, 0, k * 0.27, 2.55, 4.05); c.stroke(); }
    c.rotate(o === 0 ? -Math.PI / 4 : Math.PI / 4);
    const L = k * 0.5, T = k * (t === 's' ? 0.11 : 0.15);
    rr(c, -L, -T / 2, 2 * L, T, T / 2);
    if (t === 's') { const sg = c.createLinearGradient(0, -T / 2, 0, T / 2); sg.addColorStop(0, 'rgba(235,250,255,.95)'); sg.addColorStop(1, 'rgba(116,192,252,.85)'); c.fillStyle = sg; c.fill(); c.lineWidth = Math.max(1.5, k * 0.045); c.strokeStyle = INK; c.stroke(); c.setLineDash([k * 0.07, k * 0.06]); c.beginPath(); c.moveTo(-L + T, 0); c.lineTo(L - T, 0); c.strokeStyle = '#4263eb'; c.lineWidth = Math.max(1.2, k * 0.035); c.stroke(); c.setLineDash([]); }
    else { const mg = c.createLinearGradient(0, -T / 2, 0, T / 2); mg.addColorStop(0, '#ffffff'); mg.addColorStop(0.45, '#dee2e6'); mg.addColorStop(1, '#868e96'); c.fillStyle = mg; c.fill(); c.lineWidth = Math.max(1.5, k * 0.045); c.strokeStyle = INK; c.stroke(); }
    c.restore();
  }
  function drawBeams(c, k, segs, t, err) {
    if (!segs.length) return;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    const path = () => { c.beginPath(); for (const [x0, y0, x1, y1] of segs) { c.moveTo((x0 + 0.5) * k, (y0 + 0.5) * k); c.lineTo((x1 + 0.5) * k, (y1 + 0.5) * k); } };
    c.globalCompositeOperation = 'lighter';
    path(); c.strokeStyle = BEAM.glow; c.lineWidth = k * (0.3 + 0.03 * Math.sin(t * 9)); c.stroke();
    path(); c.strokeStyle = BEAM.mid; c.lineWidth = k * 0.12; c.stroke();
    path(); c.strokeStyle = BEAM.core; c.lineWidth = k * 0.045; c.stroke();
    path(); c.setLineDash([k * 0.06, k * 0.34]); c.lineDashOffset = -t * k * 3; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = k * 0.09; c.stroke(); c.setLineDash([]);
    c.restore();
  }

  function drawBoard(c, k, P, pieces, rot, res, opt) {
    const { w, h, g } = P, t = opt.t;
    rr(c, 0, 0, w * k, h * k, k * 0.32); c.fillStyle = '#16224a'; c.fill();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (g[y * w + x].k !== 'w') drawTile(c, k, x, y); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y * w + x].k === 'w') drawWall(c, k, x, y);
    drawBeams(c, k, res.segs, t);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, cell = g[i];
      if (cell.k === 'src') drawSource(c, k, x, y, cell.d, t);
      else if (cell.k === 't') drawCrystal(c, k, x, y, res.lit.has(i), t, opt.pulse && opt.pulse[i]);
      else if (cell.k === 'b') drawBomb(c, k, x, y, res.bomb && res.bomb[0] === x && res.bomb[1] === y, t);
      else if (cell.k === 'm' || cell.k === 's') {
        const o = cell.rot != null ? rot[cell.rot] : cell.o, rt = opt.rotAnim && opt.rotAnim['f' + i];
        drawMirror(c, k, (x + 0.5) * k, (y + 0.5) * k, cell.k, o, cell.rot != null ? 'rot' : 'fix');
        if (opt.hintRot && opt.hintRot.includes(cell.rot)) { c.save(); c.setLineDash([k * 0.1, k * 0.08]); c.lineDashOffset = -t * 20; c.strokeStyle = '#ffe066'; c.lineWidth = Math.max(2, k * 0.06); c.beginPath(); c.arc((x + 0.5) * k, (y + 0.5) * k, k * 0.46, 0, 7); c.stroke(); c.restore(); }
        void rt;
      }
    }
    if (opt.ghost) for (const p of opt.ghost) drawMirror(c, k, (p.x + 0.5) * k, (p.y + 0.5) * k, p.t, p.o, 'ghost', 0.45 + 0.2 * Math.sin(t * 5));
    for (const p of pieces) { if (opt.drag && opt.drag.p === p) continue; drawMirror(c, k, (p.x + 0.5) * k, (p.y + 0.5) * k, p.t, p.o, 'mine'); }
  }

  let L = null, li = 0, P = null, pieces = [], rot = [], res = null, moves = 0, hintUsed = false, ghost = null, solved = false, pulse = {}, lastLit = 0;
  let k = 40, cv = $('board'), cx = cv.getContext('2d'), animT = 0, lastT = 0, dpr = 1;
  const invLeft = (t) => (L.inv[t] || 0) - pieces.filter((p) => p.t === t).length;
  const done = (i) => !!(save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s);
  const solvedCount = () => LEVELS.filter((lv, i) => done(i)).length;
  const unlocked = (i) => i === 0 || done(i - 1) || i < solvedCount() + 3 && LEVELS.slice(0, i).filter((x, j) => !done(j)).length < 3;
  const parOf = (lv, PP) => lv.sol.reduce((a, p) => a + 1 + (p.o === 1 ? 1 : 0), 0) + (lv.rot || []).filter((o, i) => o !== PP.rots[i][2]).length + 2;

  function openLevel(i) {
    li = i; L = LEVELS[i]; P = IY.parse(L); pieces = []; rot = P.rots.map((r) => r[2]); moves = 0; hintUsed = false; ghost = null; solved = false; pulse = {};
    L.par = parOf(L, P);
    $('lvName').textContent = TX('Bölüm ', 'Level ') + (i + 1);
    buildSlots(); recalc(true);
    show('game');
    showTip(L.tip ? TX(L.tip, TIP_EN[L.tip] || L.tip) : '');
    say('basladi', 'bölüm başladı'); say('mod/b' + L.id, 'mod: bölüm ' + L.id);
    if (!save.help) openHelp();
  }
  function showTip(s) { const t = $('tip'), had = !t.hidden; t.textContent = s; t.hidden = !s; $('stage').classList.toggle('hasTip', !!s); if (had !== !!s) fit(); }
  function recalc(silent) {
    res = IY.trace(P, pieces, rot);
    const n = res.lit.size;
    if (!silent) {
      if (n > lastLit) { Sfx.lit(n); for (const i of res.lit) if (!pulse[i]) pulse[i] = 1; }
      if (res.bomb) Sfx.bomb();
    }
    for (const i of Object.keys(pulse)) if (!res.lit.has(+i)) delete pulse[i];
    lastLit = n;
    $('crys').innerHTML = `<svg viewBox="0 0 20 20"><path d="M10 1l7 7-7 11-7-11z" fill="#99f6ff" stroke="#1e2547" stroke-width="2" stroke-linejoin="round"/></svg>${n}/${P.tg.length}`;
    $('moves').textContent = TX(`Hamle ${moves} · hedef ${L.par}`, `Moves ${moves} · target ${L.par}`);
    $('info').classList.toggle('done', res.win);
    $('lvGoal').textContent = res.bomb ? TX('Bomba yanıyor! Işığı başka yöne çevir', 'The bomb is lit! Turn the light away') : TX('Bütün kristalleri yak', 'Light all the crystals');
    if (res.win && !solved && !silent) { solved = true; setTimeout(win, 700); }
    updateBar();
  }
  function buildSlots() {
    const box = $('slots'); box.innerHTML = '';
    for (const t of ['m', 's']) {
      if (!L.inv[t]) continue;
      const s = document.createElement('div'); s.className = 'slot'; s.dataset.t = t; s.setAttribute('role', 'button'); s.setAttribute('aria-label', PIECE_NAME[t]);
      const ic = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1); ic.width = 52 * d; ic.height = 52 * d;
      const c = ic.getContext('2d'); c.scale(d, d); drawMirror(c, 50, 26, 26, t, 0, 'mine');
      const n = document.createElement('span'); n.className = 'n';
      s.append(ic, n); box.appendChild(s);
      s.addEventListener('pointerdown', (e) => slotDown(e, t));
    }
  }
  function updateBar() {
    if (!L) return;
    for (const s of document.querySelectorAll('#slots .slot')) { const n = invLeft(s.dataset.t); s.querySelector('.n').textContent = n; s.classList.toggle('empty', n <= 0); }
  }

  let drag = null;
  const cellAt = (e, lift) => {
    const r = cv.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / k), y = Math.floor((e.clientY - r.top) / k - (lift || 0));
    return { x, y, inside: x >= 0 && y >= 0 && x < P.w && y < P.h };
  };
  const freeCell = (x, y, me) => x >= 0 && y >= 0 && x < P.w && y < P.h && P.g[y * P.w + x].k === 'e' && !pieces.some((p) => p !== me && p.x === x && p.y === y);
  function slotDown(e, t) {
    if (solved) return;
    e.preventDefault();
    if (invLeft(t) <= 0) { Sfx.no(); toast(TX(PIECE_NAME[t] + ' kalmadı. Tahtadaki bir parçayı dışarı sürükleyip geri alabilirsin.', 'No ' + PIECE_NAME[t].toLowerCase() + 's left. Drag a piece off the board to get it back.')); return; }
    actx(); Sfx.pick();
    const p = { t, x: -9, y: -9, o: 0 };
    drag = { p, isNew: true, id: e.pointerId, moved: true, sx: e.clientX, sy: e.clientY, lift: e.pointerType === 'mouse' ? 0 : 0.8, px: e.clientX, py: e.clientY };
    if (ghost) { ghost = null; }
  }
  cv.addEventListener('pointerdown', (e) => {
    if (solved || !P) return;
    const c = cellAt(e); if (!c.inside) return;
    const p = pieces.find((q) => q.x === c.x && q.y === c.y);
    actx();
    if (p) { drag = { p, isNew: false, id: e.pointerId, moved: false, sx: e.clientX, sy: e.clientY, lift: e.pointerType === 'mouse' ? 0 : 0.8, px: e.clientX, py: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} return; }
    const cell = P.g[c.y * P.w + c.x];
    if (cell.k === 'm' && cell.rot != null) { rot[cell.rot] ^= 1; moves++; Sfx.rot(); showTip(''); recalc(); return; }
    if (cell.k === 'm' || cell.k === 's') { Sfx.no(); toast(TX('Vidalı aynalar sabit. Turuncu tabanlılar döner.', 'Screwed mirrors are fixed. Orange ones turn.')); }
  });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8) return;
    drag.moved = true; drag.px = e.clientX; drag.py = e.clientY;
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.isNew && !d.moved) { d.p.o ^= 1; moves++; Sfx.rot(); showTip(''); recalc(); return; }
    const c = cellAt(e, d.lift);
    if (freeCell(c.x, c.y, d.p)) {
      if (d.isNew) pieces.push(d.p);
      d.p.x = c.x; d.p.y = c.y; moves++; Sfx.place(); showTip('');
    } else {
      if (!d.isNew) { pieces.splice(pieces.indexOf(d.p), 1); Sfx.pick(); }
      else if (c.inside) { Sfx.no(); toast(TX('Parça yalnız boş karelere konur.', 'Pieces go only on empty squares.')); }
    }
    recalc();
  }
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', (e) => { if (drag && e.pointerId === drag.id) { drag = null; recalc(true); } });

  $('resetBtn').addEventListener('click', () => {
    if (solved) return; Sfx.pick();
    pieces = []; rot = P.rots.map((r) => r[2]); ghost = null; recalc(true);
  });
  $('hintBtn').addEventListener('click', () => {
    if (solved) return; Sfx.tap();
    const ok = (s) => pieces.some((p) => p.x === s.x && p.y === s.y && p.t === s.t && p.o === s.o);
    const next = L.sol.find((s) => !ok(s));
    const wrongRot = (L.rot || []).map((o, i) => (o !== rot[i] ? i : -1)).filter((i) => i >= 0);
    if (!next && !wrongRot.length) { toast(TX('Parçalar doğru yerde. Fazla parçaları kaldır.', 'The pieces are in place. Remove the extra ones.')); return; }
    if (!hintUsed) say('ipucu', 'ipucu');
    hintUsed = true;
    ghost = next ? [next] : null; hintRot = wrongRot;
    showTip(next ? TX('Soluk parça bir sonraki adımı gösteriyor', 'The faded piece shows the next step') : TX('Sarı halkalı aynayı çevir', 'Turn the mirror with the yellow ring'));
  });
  let hintRot = null;

  function win() {
    const s = hintUsed ? 1 : moves <= L.par ? 3 : 2;
    const rec = save.lv[L.id] || {}, first = !rec.s;
    save.lv[L.id] = { s: Math.max(rec.s || 0, s), m: Math.min(rec.m || 999, moves) };
    store();
    say('bitti', 'bölüm bitti'); say('sonuc/' + s + 'y', 'sonuç: ' + s + ' yıldız');
    if (first && ['1', '5', '10', '15', '20', '25', '30'].includes(L.id)) say('ilk/' + L.id, 'ilk kez bitirdi: ' + L.id);
    Sfx.win();
    [...$('winStars').children].forEach((im, i) => { im.classList.remove('on'); void im.offsetWidth; im.classList.toggle('on', i < s); });
    $('goals').innerHTML = [[true, TX('Bütün kristalleri yaktın', 'You lit all the crystals')], [!hintUsed, TX('İpucu kullanmadan', 'No hints used')], [moves <= L.par, TX(`En fazla ${L.par} hamle (${moves})`, `At most ${L.par} moves (${moves})`)]]
      .map(([ok, txt]) => `<div class="${ok ? 'ok' : ''}"><i>${ok ? '✓' : ''}</i>${txt}</div>`).join('');
    $('winNext').hidden = li >= LEVELS.length - 1;
    $('winOv').hidden = false;
  }
  $('winNext').addEventListener('click', () => { $('winOv').hidden = true; say('tekrar', 'sonraki bölüm'); openLevel(li + 1); });
  $('winRetry').addEventListener('click', () => { $('winOv').hidden = true; openLevel(li); });
  $('winLevels').addEventListener('click', () => { $('winOv').hidden = true; show('levels'); });
  for (const b of document.querySelectorAll('.back')) b.addEventListener('click', () => { Sfx.tap(); if (screen === 'game') show('levels'); else show('home'); });

  function openHelp() {
    const box = $('legend'); box.innerHTML = '';
    const rows = [
      [(c, kk) => { drawTile(c, kk, 0, 0); drawSource(c, kk, 0, 0, 0, 0); }, TX('Lazer ışığı bu yönde çıkar.', 'The laser beam comes out this way.')],
      [(c, kk) => { drawTile(c, kk, 0, 0); drawMirror(c, kk, kk / 2, kk / 2, 'm', 0, 'mine'); }, TX('Aynayı boş kareye sürükle. Dokununca döner, dışarı sürükleyince geri gelir.', 'Drag a mirror to an empty square. Tap it to turn it, drag it off the board to take it back.')],
      [(c, kk) => { drawTile(c, kk, 0, 0); drawMirror(c, kk, kk / 2, kk / 2, 'm', 1, 'rot'); }, TX('Turuncu aynalar yerinde döner. Vidalılar sabittir.', 'Orange mirrors turn in place. Screwed ones are fixed.')],
      [(c, kk) => { drawTile(c, kk, 0, 0); drawMirror(c, kk, kk / 2, kk / 2, 's', 0, 'mine'); }, TX('Bölücü ışığı ikiye ayırır: biri geçer, biri döner.', 'A splitter divides the light in two: one beam passes, one turns.')],
      [(c, kk) => { drawTile(c, kk, 0, 0); drawCrystal(c, kk, 0, 0, true, 1); }, TX('Bütün kristalleri aynı anda yak.', 'Light all the crystals at the same time.')],
      [(c, kk) => { drawTile(c, kk, 0, 0); drawBomb(c, kk, 0, 0, false, 1); }, TX('Bombaya ışık değmemeli.', 'Light must not touch a bomb.')],
    ];
    for (const [fn, txt] of rows) {
      const ic = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1); ic.width = 44 * d; ic.height = 44 * d;
      const c = ic.getContext('2d'); c.scale(d, d); c.fillStyle = '#16224a'; c.fillRect(0, 0, 44, 44); fn(c, 44);
      const p = document.createElement('div'); p.textContent = txt; box.append(ic, p);
    }
    $('helpOv').hidden = false;
  }
  $('helpOk').addEventListener('click', () => { $('helpOv').hidden = true; save.help = true; store(); actx(); });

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
        const el = document.createElement('button'); el.type = 'button'; el.className = 'lv' + (i === next && open ? ' next' : ''); el.disabled = !open;
        el.innerHTML = open ? `<b>${i + 1}</b><span class="mini">${[0, 1, 2].map((j) => `<img src="../pocket-tilt/img/ic-star.webp" alt="" class="${j < s ? 'on' : ''}">`).join('')}</span>`
          : `<b>${i + 1}</b><span class="lk"><img src="../pocket-tilt/img/b-lock.webp" alt=""></span>`;
        el.setAttribute('aria-label', TX(`Bölüm ${i + 1}${open ? ', ' + s + ' yıldız' : ', kilitli'}`, `Level ${i + 1}${open ? ', ' + s + ' stars' : ', locked'}`));
        if (open) el.addEventListener('click', () => { Sfx.tap(); openLevel(i); });
        g.appendChild(el);
      }
    }
  }

  const DEMO = ['13', '9', '22', '17'];
  let demo = null, dk = 20, dcv = $('demo'), dcx = dcv.getContext('2d'), demoN = 0;
  function startDemo() {
    const id = DEMO[demoN++ % DEMO.length], lv = LEVELS.find((x) => x.id === id) || LEVELS[0], PP = IY.parse(lv);
    demo = { lv, P: PP, pcs: [], rot: PP.rots.map((r) => r[2]), step: 0, wait: 1.0, end: 0 };
    demo.res = IY.trace(PP, [], demo.rot);
    updatePlay(); fitDemo();
  }
  function fitDemo() {
    if (!demo) return;
    const r = $('demoBox').getBoundingClientRect();
    dk = Math.max(8, Math.min((r.width - 20) / demo.P.w, (r.height - 24) / demo.P.h));
    dcv.style.width = demo.P.w * dk + 'px'; dcv.style.height = demo.P.h * dk + 'px'; dcv.width = Math.round(demo.P.w * dk * dpr); dcv.height = Math.round(demo.P.h * dk * dpr);
    dcv.style.borderRadius = (dk * 0.32) + 'px'; dcv.style.boxShadow = '0 5px 0 #1e2547, 0 14px 22px rgba(0,0,0,.35)';
  }
  function demoFrame(dt) {
    if (!demo) return;
    demo.wait -= dt;
    if (demo.wait <= 0) {
      const lv = demo.lv, rots = (lv.rot || []).map((o, i) => (o !== demo.rot[i] ? i : -1)).filter((i) => i >= 0);
      if (rots.length) { demo.rot[rots[0]] = lv.rot[rots[0]]; demo.wait = 0.8; }
      else if (demo.step < lv.sol.length) { demo.pcs.push(Object.assign({}, lv.sol[demo.step++])); demo.wait = 0.8; }
      else { demo.end += dt; demo.wait = 0; if (demo.end > 2.4) { startDemo(); return; } }
      if (demo.wait > 0) demo.res = IY.trace(demo.P, demo.pcs, demo.rot);
    }
    dcx.setTransform(dpr, 0, 0, dpr, 0, 0); dcx.clearRect(0, 0, demo.P.w * dk, demo.P.h * dk);
    drawBoard(dcx, dk, demo.P, demo.pcs, demo.rot, demo.res, { t: animT });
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

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - (lastT || now)) / 1000); lastT = now; animT += dt;
    if (screen === 'home') { demoFrame(dt); return; }
    if (screen !== 'game' || !L) return;
    for (const i of Object.keys(pulse)) pulse[i] = Math.max(0, pulse[i] - dt * 2.5);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, P.w * k, P.h * k);
    drawBoard(cx, k, P, pieces, rot, res, { t: animT, ghost, hintRot: ghost || hintRot ? hintRot : null, drag, pulse });
    if (drag && drag.moved) {
      const r = cv.getBoundingClientRect(), c = cellAt({ clientX: drag.px, clientY: drag.py }, drag.lift);
      if (freeCell(c.x, c.y, drag.p)) { cx.save(); rr(cx, c.x * k + 3, c.y * k + 3, k - 6, k - 6, k * 0.16); cx.strokeStyle = '#8ef06a'; cx.lineWidth = 3; cx.setLineDash([6, 5]); cx.stroke(); cx.restore(); }
      drawMirror(cx, k * 1.1, drag.px - r.left, drag.py - r.top - drag.lift * k, drag.p.t, drag.p.o, 'mine', 0.92);
    }
    cx.lineWidth = 4; cx.strokeStyle = INK; rr(cx, 2, 2, P.w * k - 4, P.h * k - 4, k * 0.3); cx.stroke();
  }
  requestAnimationFrame(frame);

  function fit() {
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    if (screen === 'game' && P) {
      const r = $('stage').getBoundingClientRect();
      k = Math.max(16, Math.floor(Math.min((r.width - 4) / P.w, (r.height - 8 - ($('stage').classList.contains('hasTip') ? 46 : 0)) / P.h)));
      cv.style.width = P.w * k + 'px'; cv.style.height = P.h * k + 'px'; cv.width = Math.round(P.w * k * dpr); cv.height = Math.round(P.h * k * dpr);
    }
    if (screen === 'home') fitDemo();
  }
  addEventListener('resize', fit);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('winOv').hidden) { $('winOv').hidden = true; show('levels'); } else if (screen === 'game') show('levels'); else if (screen === 'levels') show('home'); } });

  window.__iy = { open: (i) => openLevel(i), get pieces() { return pieces; }, set pieces(v) { pieces = v; recalc(); }, get rot() { return rot; }, set rot(v) { rot = v; recalc(); }, get res() { return res; } };
  show('home'); fit();
})();
