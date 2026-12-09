'use strict';
(function () {
  const LEVELS = window.BB_LEVELS, P = BB.PIECES, N = 8;
  const EN = !!(window.RidsDil && RidsDil.en), TX = (tr, en) => (EN ? en : tr);
  const PAD = 6, OUT = 'cubic-bezier(0.2, 0.8, 0.2, 1)', SLOW = 1.8;
  let RM = false;
  try { RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  const MO = !RM;
  const sleep = (a) => new Promise((r) => setTimeout(r, RM ? Math.min(a, 60) : a * SLOW));
  const later = (a, fn) => setTimeout(fn, RM ? 0 : a * SLOW);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ty = (y, s) => 'translateY(' + y + 'px) scale(' + s + ')';
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : '.');
  const rowOf = (i) => i >> 3, colOf = (i) => i & 7;
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null && text !== '') e.textContent = String(text);
    return e;
  }
  function btn(text, cls, fn) {
    const b = el('button', ('btn ' + (cls || '')).trim(), text);
    b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function ibtn(svg, text, cls, fn) {
    const b = btn('', cls, fn);
    b.innerHTML = svg;
    b.append(el('span', '', text));
    return b;
  }
  function anim(e, frames, opts, scale) {
    if (!MO || !e || typeof e.animate !== 'function') return null;
    let o = opts;
    if (scale !== false && opts.iterations !== Infinity) o = Object.assign({}, opts, { duration: (Number(opts.duration) || 0) * SLOW, delay: (opts.delay || 0) * SLOW });
    try { return e.animate(frames, o); } catch (er) { return null; }
  }
  const GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M9.2 3.87Q9.63 3.73 9.77 2.84L9.92 1.86Q10.06 0.97 10.64 0.88A11.2 11.2 0 0 1 13.36 0.88Q13.94 0.97 14.08 1.86L14.23 2.84Q14.37 3.73 14.8 3.87A8.6 8.6 0 0 1 15.77 4.27Q16.17 4.48 16.9 3.95L17.7 3.36Q18.42 2.83 18.9 3.17A11.2 11.2 0 0 1 20.83 5.1Q21.17 5.58 20.64 6.3L20.05 7.1Q19.52 7.83 19.73 8.23A8.6 8.6 0 0 1 20.13 9.2Q20.27 9.63 21.16 9.77L22.14 9.92Q23.03 10.06 23.12 10.64A11.2 11.2 0 0 1 23.12 13.36Q23.03 13.94 22.14 14.08L21.16 14.23Q20.27 14.37 20.13 14.8A8.6 8.6 0 0 1 19.73 15.77Q19.52 16.17 20.05 16.9L20.64 17.7Q21.17 18.42 20.83 18.9A11.2 11.2 0 0 1 18.9 20.83Q18.42 21.17 17.7 20.64L16.9 20.05Q16.17 19.52 15.77 19.73A8.6 8.6 0 0 1 14.8 20.13Q14.37 20.27 14.23 21.16L14.08 22.14Q13.94 23.03 13.36 23.12A11.2 11.2 0 0 1 10.64 23.12Q10.06 23.03 9.92 22.14L9.77 21.16Q9.63 20.27 9.2 20.13A8.6 8.6 0 0 1 8.23 19.73Q7.83 19.52 7.1 20.05L6.3 20.64Q5.58 21.17 5.1 20.83A11.2 11.2 0 0 1 3.17 18.9Q2.83 18.42 3.36 17.7L3.95 16.9Q4.48 16.17 4.27 15.77A8.6 8.6 0 0 1 3.87 14.8Q3.73 14.37 2.84 14.23L1.86 14.08Q0.97 13.94 0.88 13.36A11.2 11.2 0 0 1 0.88 10.64Q0.97 10.06 1.86 9.92L2.84 9.77Q3.73 9.63 3.87 9.2A8.6 8.6 0 0 1 4.27 8.23Q4.48 7.83 3.95 7.1L3.36 6.3Q2.83 5.58 3.17 5.1A11.2 11.2 0 0 1 5.1 3.17Q5.58 2.83 6.3 3.36L7.1 3.95Q7.83 4.48 8.23 4.27A8.6 8.6 0 0 1 9.2 3.87Z M12 8.4a3.6 3.6 0 1 0 0.01 0Z"/></svg>';

  const IC = {
    lines: '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="0" y="0" width="12" height="3.2" rx="1"/><rect x="0" y="4.4" width="12" height="3.2" rx="1"/><rect x="0" y="8.8" width="12" height="3.2" rx="1"/></svg>',
    flame: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .4C7 3 9.9 4.3 9.9 7.7a3.9 3.9 0 0 1-7.8 0c0-1.9 1-3 1.9-3.6 0 1.5.6 2.3 1.3 2.5C5 4.4 5.4 2.2 6 .4Z"/></svg>',
    board: '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="0" y="0" width="5.2" height="5.2" rx="1.3"/><rect x="6.8" y="0" width="5.2" height="5.2" rx="1.3"/><rect x="0" y="6.8" width="5.2" height="5.2" rx="1.3"/><rect x="6.8" y="6.8" width="5.2" height="5.2" rx="1.3"/></svg>',
    crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-2 11H5z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    restart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M18.5 3.5v4.2h-4.2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
    vib: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7.5" y="3.5" width="9" height="17" rx="2.2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M3.5 9v6M20.5 9v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5s1.1-6.1 3.5-8.5z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.4" fill="none"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8M9.5 18h5"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6" fill="currentColor"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" fill="currentColor"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" fill="currentColor"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" fill="currentColor" opacity=".45"/></svg>',
    coin: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#f2c95f" stroke="#a87a2a" stroke-width="1.6"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#a87a2a" stroke-width="1.4"/><path d="M9.2 9.3a4 4 0 0 1 4.6-.9" fill="none" stroke="#fff6d8" stroke-width="1.4" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    gem: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l4.5 5L12 21.5 1.5 9z" fill="#7ff6ff" stroke="#123047" stroke-width="1.8" stroke-linejoin="round"/><path d="M1.5 9h21M9.5 4 8 9l4 12.5L16 9l-1.5-5" fill="none" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" opacity=".85"/></svg>',
    stoneT: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 9 10 5.5l5.5.8 2.6 4.4-1.7 5.6-4.9 2.4-4.6-2.2z" fill="#ffffff17" stroke="#ffffff38" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 5.5 11.5 11l6.6-.3M11.5 11l-1.4 7.2" fill="none" stroke="#ffffff24" stroke-width="1.1" stroke-linejoin="round"/></svg>',
    crackT: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 1.5 10.4 8l4.2 3.3-3.8 4.6 1.6 6.6" fill="none" stroke="#262b35" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.6 11.3l5.2-1.6M10.4 8 4.6 6.8M10.8 15.9l-5 2.1" fill="none" stroke="#262b35" stroke-width="1.6" stroke-linecap="round"/></svg>',
    stone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6.5 10 3h6.5l4.5 5-1 8.5-5.5 4.5H8.5L3 16l.5-6z" fill="#a1abb9" stroke="#5b6472" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 9l4 3-1 4M12 12l5-2" fill="none" stroke="#4a525f" stroke-width="1.5" stroke-linecap="round"/></svg>',
    goalL: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="9" width="20" height="6" rx="2" fill="#ffcf4a"/><path d="M12 2.5V6M4.5 4l2 2.5M19.5 4l-2 2.5M12 21.5V18M4.5 20l2-2.5M19.5 20l-2-2.5" stroke="#ffe8a3" stroke-width="1.8" stroke-linecap="round"/></svg>',
    pcs: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8.5" height="8.5" rx="2.2" fill="#ffb43a"/><rect x="3" y="12.5" width="8.5" height="8.5" rx="2.2" fill="#ff6f61"/><rect x="12.5" y="12.5" width="8.5" height="8.5" rx="2.2" fill="#3d9cff"/></svg>',
    hammer: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-45 12 12)"><rect x="5.5" y="3" width="13" height="6.4" rx="1.8" fill="currentColor"/><rect x="10.6" y="8.6" width="2.8" height="12.6" rx="1.4" fill="currentColor"/></g></svg>',
    undo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5 4.5 11 9 15.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 11h8.5a4.75 4.75 0 0 1 0 9.5H11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 10a7.5 7.5 0 0 1 13.4-3.6M19.5 14a7.5 7.5 0 0 1-13.4 3.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M18.6 2.6v4.3h-4.3M5.4 21.4v-4.3h4.3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>',
    help: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.9" r="1.2" fill="currentColor"/></svg>',
  };
  const PALS = [null,
    ['#22c7d6', '#4f8dff', '#7a6cff', '#39d98a', '#ff7b8a', '#ff9f5a'],
    ['#ff8a3d', '#ff4f6d', '#c74bff', '#ff9ec4', '#8a5cff', '#2ec4b6'],
    ['#8bd346', '#3bb273', '#e07a5f', '#5fb4c9', '#b388eb', '#f28fb0'],
    ['#00d9f5', '#ff3fd2', '#a8f03a', '#ff7a45', '#8a5cff', '#4d7cff']];
  const BGS = [
    { bg: '#120d1e', glow: '#251b3e', board: '#251c40', card: ['#231b3b', '#19132d', '#161127'], au: ['rgba(140,104,230,.12)', 'rgba(232,190,120,.05)', 'rgba(80,120,220,.06)'] },
    { bg: '#06141f', glow: '#0f3a56', board: '#123049', card: ['#12293b', '#0c1f2e', '#0a1824'], au: ['rgba(40,190,230,.2)', 'rgba(60,120,255,.14)', 'rgba(120,240,220,.1)'] },
    { bg: '#1a0a10', glow: '#521c2c', board: '#3d1a2a', card: ['#301722', '#23101a', '#1b0c14'], au: ['rgba(255,110,70,.2)', 'rgba(255,190,90,.14)', 'rgba(230,70,150,.14)'] },
    { bg: '#06130c', glow: '#174028', board: '#163022', card: ['#142b1d', '#0f2016', '#0b1910'], au: ['rgba(70,210,120,.18)', 'rgba(200,235,110,.08)', 'rgba(40,170,160,.12)'] },
    { bg: '#04030b', glow: '#1e1048', board: '#0e1a3c', card: ['#18132f', '#100d22', '#0c0a1a'], au: ['rgba(255,63,210,.16)', 'rgba(80,140,255,.16)', 'rgba(127,246,255,.08)'] },
    { bg: '#130e05', glow: '#3e2c0e', board: '#30250f', card: ['#2b2212', '#1f180c', '#18130a'], au: ['rgba(242,201,95,.18)', 'rgba(255,140,50,.1)', 'rgba(255,230,160,.07)'] },
  ];
  const SHIFT = [[0, 0], [14, 0.02], [-12, -0.01], [22, 0.03], [-20, 0.01]];
  const WORLDS = [
    { tr: 'Şafak', en: 'Dawn', bg: 2, pal: 0 },
    { tr: 'Orman', en: 'Forest', bg: 3, pal: 3 },
    { tr: 'Okyanus', en: 'Ocean', bg: 1, pal: 1 },
    { tr: 'Uzay', en: 'Space', bg: 4, pal: 4 },
  ];
  const GROUP = 25;
  const SPARK = [[],
    ['#ffd54a', '#fff1b0', '#ffb43a', '#ffffff'],
    ['#ff3b00', '#ff6a00', '#ffc400', '#ffe08a'],
    ['#ff6f61', '#ffb43a', '#2fc98a', '#3d9cff', '#9d6bff', '#ff5c9d'],
    ['#9d6bff', '#3d9cff', '#ff5c9d', '#7ff6ff', '#ffffff'],
    ['#ffffff', '#ffe27a', '#7ff6ff', '#ff9df0', '#fff6d8'],
    ['#ffffff', '#ff3fd2', '#7ff6ff', '#ffb43a', '#9d6bff', '#2fc98a']];
  const PRAISE = EN ? ['Nice!', 'Great!', 'Amazing!', 'Incredible!', 'Legendary!'] : ['Güzel!', 'Süper!', 'Muhteşem!', 'Olağanüstü!', 'Efsane!'];
  const tierCls = (n) => 'b' + Math.min(6, Math.max(1, n));
  const HAM_COST = 40, SWAP_COST = 30, MORE_COST = 50;
  const GEM_PTS = BB.GEM_PTS, HIT_PTS = BB.HIT_PTS, LEFT_PTS = BB.LEFT_PTS, UNIT = BB.UNIT;

  const hx = (a, k) => parseInt(a.slice(1 + 2 * k, 3 + 2 * k), 16);
  function mix(a, b, t) {
    let s = '#';
    for (let k = 0; k < 3; k++) { const v = Math.round(hx(a, k) + (hx(b, k) - hx(a, k)) * t); s += (v < 16 ? '0' : '') + v.toString(16); }
    return s;
  }
  const lum = (a) => (0.299 * hx(a, 0) + 0.587 * hx(a, 1) + 0.114 * hx(a, 2)) / 255;
  function toHsl(a) {
    const r = hx(a, 0) / 255, g = hx(a, 1) / 255, b = hx(a, 2) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (!d) return [0, 0, l];
    const s = d / (1 - Math.abs(2 * l - 1));
    return [(mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60, s, l];
  }
  const cl = (v) => Math.min(1, Math.max(0, v));
  const hsl = (h, s, l) => 'hsl(' + Math.round(((h % 360) + 360) % 360) + ', ' + Math.round(cl(s) * 100) + '%, ' + Math.round(cl(l) * 1000) / 10 + '%)';
  function palCss(p) {
    if (!p) return '';
    return PALS[p].map((s, n) => '.k' + n + '{--base:' + s + ';--hi:' + mix(s, '#ffffff', 0.35) + ';--lo:' + mix(s, '#000000', 0.22) + ';--txt:' + (lum(s) > 0.62 ? mix(s, '#000000', 0.72) : '#fff') + '}').join('');
  }
  function boardCss(bg, sh) {
    const c = toHsl(BGS[bg].board), d = SHIFT[sh % SHIFT.length], h = c[0] + d[0], l = c[2] + d[1];
    return ':root{--board:' + hsl(h, c[1], l) + ';--well:' + hsl(h, c[1] + 0.06, l + 0.07) + ';--well-edge:' + hsl(h, c[1], l - 0.015) + '}';
  }
  function bgCss(bg) {
    const t = BGS[bg];
    return bg ? ':root{--bg:' + t.bg + ';--bg-glow:' + t.glow + ';--card-a:' + t.card[0] + ';--card-b:' + t.card[1] + ';--card-end:' + t.card[2] + ';--au1:' + t.au[0] + ';--au2:' + t.au[1] + ';--au3:' + t.au[2] + '}' : '';
  }
  const INK = '#1e2547';
  const BCOL = [
    ['#ff4d5e', '#ffa3ab', '#b3122a'], ['#ff922b', '#ffc98f', '#c2410c'], ['#ffd43b', '#fff3a3', '#c98a00'],
    ['#51cf66', '#c3f7cb', '#2b8a3e'], ['#22d3c5', '#b1f5ee', '#0e8f86'], ['#4dabf7', '#bfe1ff', '#1864ab'],
    ['#5c7cfa', '#c5d0ff', '#364fc7'], ['#b06cf0', '#e8cfff', '#7a2fb8'], ['#ff6fb5', '#ffcbe4', '#c2186b'],
  ];
  const BSTONE = ['#9aa5b4', '#dde3ea', '#5b6472'];
  const svgUrl = (m) => 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>" + m + '</svg>') + '")';
  function blockSvg(C, kind) {
    let m = "<defs><linearGradient id='g' gradientUnits='userSpaceOnUse' x1='0' y1='5' x2='0' y2='85'><stop offset='0' stop-color='" + C[1] + "'/><stop offset='.42' stop-color='" + C[0] + "'/><stop offset='1' stop-color='" + C[0] + "'/></linearGradient></defs>";
    m += "<rect x='1' y='1' width='98' height='98' rx='20' fill='" + INK + "'/><rect x='5' y='5' width='90' height='90' rx='17' fill='" + C[2] + "'/><rect x='8.5' y='7.5' width='83' height='77' rx='14' fill='url(#g)'/>";
    if (kind) m += "<g fill='#3c4454' fill-opacity='.35'><circle cx='30' cy='55' r='7'/><circle cx='62' cy='38' r='5'/><circle cx='70' cy='66' r='8'/><circle cx='42' cy='75' r='4'/></g>";
    m += "<rect x='24' y='15' width='52' height='12' rx='6' fill='#fff' fill-opacity='.5'/><circle cx='19' cy='21' r='4.5' fill='#fff' fill-opacity='.85'/>";
    if (kind === 'k') m += "<path d='M18 34L40 46L34 60L55 72L60 86M40 46L62 40L80 50' fill='none' stroke='" + INK + "' stroke-width='5' stroke-linejoin='round' stroke-linecap='round'/>";
    return svgUrl(m);
  }
  function blockCss() {
    const gem = "<defs><linearGradient id='g' gradientUnits='userSpaceOnUse' x1='0' y1='27' x2='0' y2='75.3'><stop offset='0' stop-color='#f2feff'/><stop offset='.45' stop-color='#67e8f9'/><stop offset='1' stop-color='#0b7fc2'/></linearGradient></defs><path d='M25 40.8L36 27H64L75 40.8L50 75.3Z' fill='url(#g)' stroke='" + INK + "' stroke-width='4.5' stroke-linejoin='round'/><path d='M25 40.8H75M44 27L40 40.8L50 73M56 27L60 40.8' fill='none' stroke='#fff' stroke-opacity='.75' stroke-width='2.5'/>";
    const spk = "<path d='M50 0Q50 50 100 50Q50 50 50 100Q50 50 0 50Q50 50 50 0Z' fill='#fff'/>";
    return ':root{--gem:' + svgUrl(gem) + ';--spk:' + svgUrl(spk) + '}' + BCOL.map((C, n) => '.bk.q' + n + '{--spr:' + blockSvg(C, '') + '}').join('') + '.bk.stone{--spr:' + blockSvg(BSTONE, 's') + '}.bk.stone.cracked{--spr:' + blockSvg(BSTONE, 'k') + '}';
  }

  function Sound() { this.on = true; this.ctx = null; this.master = null; this.noise = null; this.lastPop = 0; }
  Sound.prototype.unlock = function () {
    if (!this.on) return;
    try {
      if (!this.ctx) {
        const A = window.AudioContext || window.webkitAudioContext;
        if (!A) return;
        this.ctx = new A();
        this.master = this.ctx.createGain(); this.master.gain.value = 0.7;
        const cmp = this.ctx.createDynamicsCompressor();
        cmp.threshold.value = -14; cmp.ratio.value = 6;
        this.master.connect(cmp); cmp.connect(this.ctx.destination);
        const n = Math.floor(this.ctx.sampleRate * 0.4);
        this.noise = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
        const d = this.noise.getChannelData(0);
        for (let k = 0; k < n; k++) d[k] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) { this.ctx = null; }
  };
  Sound.prototype.suspend = function () { try { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); } catch (e) {} };
  Sound.prototype.resume = function () { try { if (this.on && this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); } catch (e) {} };
  Sound.prototype.ready = function () { return !this.on || !this.ctx || !this.master || this.ctx.state !== 'running' ? null : this.ctx; };
  Sound.prototype.tone = function (f, dur, o) {
    const a = this.ready(); if (!a) return;
    o = o || {};
    const t = a.currentTime + (o.at || 0), osc = a.createOscillator(), g = a.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    const v = o.vol === undefined ? 0.15 : o.vol, at = o.attack === undefined ? 0.004 : o.attack;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(this.master); osc.start(t); osc.stop(t + dur + 0.02);
  };
  Sound.prototype.hiss = function (dur, o) {
    const a = this.ready(); if (!a || !this.noise) return;
    o = o || {};
    const t = a.currentTime + (o.at || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.noise; f.type = 'bandpass'; f.Q.value = o.q || 1.2; f.frequency.setValueAtTime(o.from || 900, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol || 0.1, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + 0.02);
  };
  const MT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31], LT = (n) => 523.25 * Math.pow(2, n / 12);
  Sound.prototype.play = function (name, e) {
    if (!this.ready()) return;
    e = e || {};
    const s = e.at || 0;
    switch (name) {
      case 'tap': this.tone(1300, 0.03, { vol: 0.05, at: s }); break;
      case 'pick': this.tone(480, 0.07, { to: 760, vol: 0.09, at: s }); break;
      case 'drop': this.tone(190, 0.11, { type: 'triangle', to: 85, vol: 0.32, at: s }); this.hiss(0.05, { vol: 0.09, from: 1600, at: s }); break;
      case 'back': this.tone(420, 0.1, { to: 250, vol: 0.07, at: s }); break;
      case 'deal': this.hiss(0.18, { vol: 0.05, from: 500, to: 2200, q: 0.8, at: s }); break;
      case 'pop': {
        const t = this.ctx.currentTime + s;
        if (Math.abs(t - this.lastPop) < 0.018) return;
        this.lastPop = t;
        const f = LT(MT[Math.min(MT.length - 1, (e.step || 0) + Math.min(e.combo || 0, 6))]);
        this.tone(f, 0.16, { type: 'triangle', vol: 0.11, at: s });
        this.tone(f * 2, 0.08, { vol: 0.04, at: s });
        this.hiss(0.04, { vol: 0.05, from: 3000, at: s });
        break;
      }
      case 'word': {
        const n = Math.min(Math.min(e.combo || 0, 6) + (e.step || 0), MT.length - 1);
        [0, 4, 7].forEach((o, i) => this.tone(LT(MT[n] + o) / 2, 0.32, { type: 'triangle', vol: 0.07, at: s + i * 0.03 }));
        if ((e.step || 0) >= 3) [12, 16, 19].forEach((o, i) => this.tone(LT(MT[n] + o) / 2, 0.22, { vol: 0.03, at: s + 0.09 + i * 0.04 }));
        break;
      }
      case 'best':
        [7, 12, 16, 19, 24].forEach((n, o) => { this.tone(LT(n), 0.3, { type: 'triangle', vol: 0.09, at: s + o * 0.06 }); this.tone(LT(n + 12), 0.12, { vol: 0.03, at: s + o * 0.06 }); });
        break;
      case 'over': [7, 4, 0, -5].forEach((n, o) => this.tone(LT(n) / 2, 0.36, { type: 'triangle', vol: 0.1, at: s + o * 0.13 })); break;
      case 'gem': [1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.16, { vol: 0.05, at: s + 0.03 + i * 0.05 })); break;
      case 'crack': this.hiss(0.14, { vol: 0.12, from: 1800, q: 1.5, at: s }); this.tone(180, 0.12, { type: 'triangle', to: 90, vol: 0.12, at: s }); break;
      case 'smash': this.hiss(0.2, { vol: 0.15, from: 900, q: 0.8, at: s }); this.tone(140, 0.18, { type: 'triangle', to: 60, vol: 0.14, at: s }); break;
      case 'bad': this.tone(180, 0.12, { type: 'square', to: 150, vol: 0.05, at: s }); break;
      case 'buy': [660, 880, 1320].forEach((f, i) => this.tone(f, 0.12, { type: 'triangle', vol: 0.07, at: s + i * 0.06 })); break;
      case 'win': [0, 4, 7, 12, 16, 19].forEach((n, i) => this.tone(LT(n), 0.3, { type: 'triangle', vol: 0.08, at: s + 0.05 + i * 0.09 })); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.26, { type: 'triangle', to: f * 0.98, vol: 0.07, at: s + i * 0.14 })); break;
    }
  };

  function Fx(host) {
    this.cv = document.createElement('canvas'); this.ctx = this.cv.getContext('2d'); this.ps = []; this.raf = 0; this.last = 0; this.dpr = 1;
    this.cv.className = 'particles'; this.cv.setAttribute('aria-hidden', 'true'); host.append(this.cv); this.resize();
    addEventListener('resize', () => this.resize());
  }
  Fx.prototype.resize = function () { this.dpr = Math.min(1.5, window.devicePixelRatio || 1); this.cv.width = Math.round(innerWidth * this.dpr); this.cv.height = Math.round(innerHeight * this.dpr); };
  Fx.prototype.add = function (p) {
    if (!MO) return;
    if (this.ps.length >= 320) this.ps.shift();
    this.ps.push(p);
    if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.frame(t)); }
  };
  Fx.prototype.ring = function (x, y, size, color) { this.add({ kind: 'ring', x, y, vx: 0, vy: 0, age: 0, life: 0.5, size, color: color || '#ffcf4a', rot: 0, vr: 0, g: 0 }); };
  Fx.prototype.sparkle = function (x, y, n, sp, pal) {
    n = n || 16; sp = sp || 160;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), v = rnd(sp * 0.3, sp);
      this.add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: rnd(0.4, 0.9), size: rnd(1.5, 3.5), color: pal ? pal[i % pal.length] : i % 3 ? '#ffcf4a' : '#fff6d8', rot: 0, vr: 0, g: 60 });
    }
  };
  Fx.prototype.shatter = function (x, y, s, color) {
    for (let i = 0; i < 9; i++) {
      const a = rnd(0, Math.PI * 2), v = rnd(140, 380) * (s / 44);
      this.add({ kind: 'shard', x: x + rnd(-s / 4, s / 4), y: y + rnd(-s / 4, s / 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v - rnd(120, 260) * (s / 44), age: 0, life: rnd(0.45, 0.8), size: rnd(s * 0.12, s * 0.24), color, rot: rnd(0, Math.PI), vr: rnd(-10, 10), g: 1500 * (s / 44) });
    }
  };
  Fx.prototype.confetti = function (x, y, n, pal) {
    n = n || 80; pal = pal || ['#ff6f61', '#ffb43a', '#2fc98a', '#3d9cff', '#9d6bff', '#ff5c9d', '#ffcf4a'];
    for (let i = 0; i < n; i++) {
      const a = rnd(-Math.PI * 0.85, -Math.PI * 0.15), v = rnd(380, 820);
      this.add({ kind: 'confetti', x: x + rnd(-20, 20), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: rnd(1.6, 2.6), size: rnd(6, 11), color: pal[i % pal.length], rot: rnd(0, Math.PI * 2), vr: rnd(-12, 12), g: 900 });
    }
  };
  Fx.prototype.frame = function (now) {
    const dt = Math.min(1 / 30, (now - this.last) / 1000);
    this.last = now;
    const c = this.ctx, d = this.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); c.setTransform(d, 0, 0, d, 0, 0);
    const keep = [];
    for (const p of this.ps) {
      p.age += dt;
      if (p.age >= p.life) continue;
      keep.push(p);
      const r = p.age / p.life;
      if (p.kind === 'ring') {
        const rad = p.size * (0.35 + 0.9 * (1 - Math.pow(1 - r, 3)));
        c.globalAlpha = (1 - r) * 0.85; c.strokeStyle = p.color; c.lineWidth = 3 * (1 - r) + 1; c.beginPath(); c.arc(p.x, p.y, rad, 0, Math.PI * 2); c.stroke();
        continue;
      }
      const drag = p.kind === 'confetti' ? 1.8 : p.kind === 'spark' ? 3 : 0.6;
      p.vx -= p.vx * drag * dt; p.vy -= p.vy * drag * dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'spark') {
        c.globalAlpha = 1 - r; c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.size * (1 - r * 0.5), 0, Math.PI * 2); c.fill();
        continue;
      }
      c.globalAlpha = r > 0.7 ? (1 - r) / 0.3 : 1; c.fillStyle = p.color; c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
      if (p.kind === 'confetti') { c.scale(1, Math.abs(Math.cos(p.rot * 0.7)) * 0.8 + 0.2); c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); }
      else { const z = p.size * (1 - r * 0.4); c.fillRect(-z / 2, -z / 2, z, z); }
      c.restore();
    }
    c.globalAlpha = 1; this.ps = keep;
    if (keep.length) this.raf = requestAnimationFrame((t) => this.frame(t));
    else { this.raf = 0; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); }
  };

  const SAVE_KEY = 'blokbulmaca_v1';
  let save = { lv: {}, coins: 60, sfx: true, vib: true, help: false, best: 0, run: null, free: { h: 2, w: 2 }, tips: {}, daily: { d: '', done: false, streak: 0, last: '' } };
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && typeof s === 'object') {
      save = Object.assign(save, s);
      save.lv = Object.assign({}, s.lv || {});
      save.daily = Object.assign({ d: '', done: false, streak: 0, last: '' }, s.daily || {});
      save.free = Object.assign({ h: 2, w: 2 }, s.free || {});
      save.tips = Object.assign({}, s.tips || {});
    }
  } catch (e) {}
  const store = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };
  const say = (olay, ad) => { if (window.rgSay) window.rgSay(olay, ad); };
  const vib = (p) => { if (!save.vib) return; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
  const done = (i) => !!(save.lv[LEVELS[i].id] && save.lv[LEVELS[i].id].s);
  const unlocked = (i) => i === 0 || done(i - 1);
  const nextLv = () => { for (let i = 0; i < LEVELS.length; i++) if (!done(i)) return i; return -1; };
  const pad2 = (n) => (n < 10 ? '0' : '') + n;
  const ymd = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  const today = () => ymd(new Date());
  const daySeed = (s) => s.split('-').reduce((a, x) => a * 100 + +x, 0);
  const worldOf = (i) => WORLDS[Math.min(WORLDS.length - 1, Math.floor(i / GROUP))];
  const starsOf = (i) => { const r = save.lv[LEVELS[i].id]; return r && r.s ? r.s : 0; };
  const totalStars = () => { let n = 0; for (let i = 0; i < LEVELS.length; i++) n += starsOf(i); return n; };

  const LB = window.RidsSiralama ? RidsSiralama({
    panolar: [{ id: 'bb-sonsuz', tr: 'Sonsuz', en: 'Endless' }, { id: 'bb-gunluk-' + today().replace(/-/g, ''), tr: 'Günün Bulmacası', en: 'Daily Puzzle' }].concat(LEVELS.map((L) => ({ id: 'bb-' + L.id, tr: 'Bölüm ' + L.id, en: 'Level ' + L.id }))),
    dil: () => (EN ? 'en' : 'tr'),
    renk: '#f2c95f',
    bicim: (k, dl) => (k.d === 0 ? fmt(k.p) + (dl === 'en' ? ' pts' : ' puan') : k.p + (dl === 'en' ? ' pieces · ' : ' parça · ') + RidsSiralama.sure(k.d)),
    olay: (ad) => say('siralama/' + ad, 'sıralama: ' + ad),
  }) : null;
  const sound = new Sound();
  sound.on = save.sfx !== false;
  const sfx = (n, o) => sound.play(n, o && o.at ? Object.assign({}, o, { at: o.at * SLOW }) : o);
  const haptic = (p) => vib(p);
  const fmtMult = (v) => { const s = Number.isInteger(v) ? String(v) : v.toFixed(1); return EN ? s : s.replace('.', ','); };

  let G = null, cs = 32, dragging = false, busy = false, target = null, aimKey = '', glowing = [];
  let shownScore = 0, scoreTarget = 0, scoreAnim = 0, bestBase = 0, bestCelebrated = false, comboKey = '', boardKey = '', themeKey = '', comboHold = null;
  let massEl = null, massKey = '', layerToken = 0, menuFromHome = false;

  const root = document.getElementById('app');
  const themeEl = el('style'), bgEl = el('style'), sprEl = el('style');
  sprEl.textContent = blockCss();
  document.head.append(themeEl, bgEl, sprEl);
  const bgfx = el('div', 'bgfx'), fxTop = el('div', 'fxtop');
  const hud = el('header', 'hud'), scoreEl = el('span', 'num'), bestEl = el('span', 'num'), scoreLbl = el('span', 'lbl'), bestLbl = el('span', 'sr'), boardChip = el('span', 'bchip');
  const coinsEl = el('div', 'coins'), goalEl = el('div', 'goal'), comboEl = el('div', 'combo off');
  const stage = el('div', 'stage'), boardEl = el('div', 'board'), ghosts = el('div', 'ghosts'), fxEl = el('div', 'fx'), toastEl = el('div', 'toast');
  const cells = [], slots = [], trayEl = el('div', 'tray');
  const above = el('div', 'above'), homeBtn = el('button', 'btn icon-btn home-btn'), menuBtn = el('button', 'btn icon-btn');
  const below = el('div', 'below'), layer = el('div', 'layer');
  const tools = { u: el('button', 'btn hint-btn'), h: el('button', 'btn hint-btn'), w: el('button', 'btn hint-btn') };
  {
    const st = el('div', 'stat'), lr = el('div', 'lblrow');
    lr.append(scoreLbl, boardChip); st.append(lr, scoreEl); boardChip.hidden = true;
    const bs = el('div', 'best');
    bs.innerHTML = IC.crown; bs.append(bestLbl, bestEl);
    const row = el('div', 'hud-row');
    row.append(coinsEl, st, bs); hud.append(row);
    for (let k = 0; k < 64; k++) { const c = el('div', 'cell'); cells.push(c); boardEl.append(c); }
    stage.append(boardEl, ghosts, fxEl, toastEl);
    for (let s = 0; s < 3; s++) { const sl = el('div', 'slot'); sl.addEventListener('pointerdown', (e) => startDrag(e, s)); slots.push(sl); trayEl.append(sl); }
    homeBtn.type = 'button'; menuBtn.type = 'button';
    menuBtn.innerHTML = GEAR; menuBtn.setAttribute('aria-label', TX('Ayarlar', 'Settings'));
    menuBtn.addEventListener('click', () => openMenu());
    homeBtn.addEventListener('click', () => { if (dragging || busy) return; leaveGame(); });
    above.append(homeBtn, comboEl, menuBtn);
    tools.u.innerHTML = IC.undo; tools.h.innerHTML = IC.hammer; tools.w.innerHTML = IC.swap;
    tools.u.setAttribute('aria-label', TX('Geri al', 'Undo')); tools.h.setAttribute('aria-label', TX('Çekiç', 'Hammer')); tools.w.setAttribute('aria-label', TX('Parçaları değiştir', 'New pieces'));
    Object.keys(tools).forEach((k) => { tools[k].type = 'button'; tools[k].addEventListener('click', () => onTool(k)); });
    below.append(tools.u, tools.h, tools.w);
    boardEl.addEventListener('click', onBoardTap);
    layer.hidden = true;
    root.append(hud, goalEl, above, stage, trayEl, below, layer);
    document.body.prepend(bgfx); document.body.append(fxTop);
  }
  const pt = new Fx(document.body);
  addEventListener('pointerdown', () => sound.unlock(), { capture: true });
  addEventListener('click', (e) => { const t = e.target; if (t && t.closest && t.closest('.btn, .sw, .lv, .rrow, .mode-card')) sfx('tap'); }, { capture: true });
  addEventListener('resize', () => fit());

  function fit() {
    const t = getComputedStyle(root);
    const e = root.clientWidth - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight);
    const s = parseFloat(t.rowGap) || 8;
    const n = hud.offsetHeight + (goalEl.hidden ? 0 : goalEl.offsetHeight + s) + above.offsetHeight + below.offsetHeight + 4 * s + parseFloat(t.paddingTop) + parseFloat(t.paddingBottom);
    const o = root.clientHeight - n - 2 * PAD - 12, i = (e - 2 * PAD) / N, r = 5, l = o / (N + r * 0.55);
    cs = Math.max(26, Math.floor(Math.min(i, l, 66)));
    const c = (o - N * cs) / r, h = (e / 3 - 8) / r, f = Math.min(h, Math.max(cs * 0.55, Math.min(c, cs * 0.85))), d = root.style;
    d.setProperty('--cell', cs + 'px'); d.setProperty('--tt', Math.floor(f) + 'px'); d.setProperty('--pad', PAD + 'px'); d.setProperty('--n', String(N)); d.setProperty('--trows', String(r)); d.setProperty('--bw', (cs * N + 2 * PAD) + 'px');
    fxTop.style.setProperty('--cell', cs + 'px');
    if (G) { massKey = ''; renderMass(); }
  }
  const BG_SHAPES = [['##', '#.'], ['###', '.#.'], ['##', '##'], ['####'], ['#.', '#.', '##'], ['.##', '##.'], ['###'], ['#', '#', '#'], ['##.', '.##'], ['###', '#..']];
  function shapeSvg(rows) {
    const h = rows.length, w = rows[0].length, m = Math.max(h, w) * 10;
    let s = '<svg viewBox="0 0 ' + m + ' ' + m + '" aria-hidden="true">';
    const ox = (m - w * 10) / 2, oy = (m - h * 10) / 2;
    rows.forEach((row, r) => { for (let c = 0; c < w; c++) if (row[c] === '#') s += '<rect x="' + (ox + c * 10 + 0.6) + '" y="' + (oy + r * 10 + 0.6) + '" width="8.8" height="8.8" rx="2.2"/>'; });
    return s + '</svg>';
  }
  function backdrop() {
    bgfx.replaceChildren();
    if (!MO) return;
    for (let s = 0; s < 11; s++) {
      const n = el('span', '');
      n.innerHTML = shapeSvg(BG_SHAPES[Math.floor(Math.random() * BG_SHAPES.length)]);
      const o = rnd(28, 52), i = rnd(-25, 25);
      n.style.cssText = 'left:' + ((s + rnd(0.1, 0.9)) / 11 * 100) + '%;--fs:' + Math.round(rnd(46, 120)) + 'px;--o:' + rnd(0.03, 0.06).toFixed(3) + ';--d:' + o.toFixed(1) + 's;--dl:' + (-rnd(0, o)).toFixed(1) + 's;--r0:' + i.toFixed(0) + 'deg;--r1:' + (i + rnd(-50, 50)).toFixed(0) + 'deg';
      bgfx.append(n);
    }
  }
  function setTheme(bg, pal, sh) {
    const key = bg + '|' + pal + '|' + sh;
    if (key === themeKey) return;
    themeKey = key;
    bgEl.textContent = bgCss(bg);
    themeEl.textContent = palCss(pal) + boardCss(bg, sh);
  }
  function themeOfGame() {
    if (!G) return [0, 0, 0];
    if (G.mode === 'end') { const s = G.stage || 0; return [s % BGS.length, s % 5, Math.floor(s / BGS.length)]; }
    if (G.mode === 'day') { const w = WORLDS[daySeed(G.def.d) % WORLDS.length]; return [w.bg, w.pal, 1]; }
    const w = worldOf(G.def.i);
    return [w.bg, w.pal, G.def.i % GROUP % SHIFT.length];
  }
  function applyTheme() { const t = themeOfGame(); setTheme(t[0], t[1], t[2]); }

  function kindAt(st, k) {
    const r = k >> 3, b = 1 << (k & 7);
    if (!(st.R[r] & b)) return '';
    if (st.S[r] & b) return 'S';
    if (st.K[r] & b) return 'K';
    if (st.G[r] & b) return 'G';
    return 'B';
  }
  const kcls = (o) => 'k' + (((o % 6) + 6) % 6);
  const OCOL = [0, 1, 3, 5, 7, 8];
  function mkTile(ci, kind) {
    if (kind === 'S' || kind === 'K') return el('div', 'tile bk stone' + (kind === 'K' ? ' cracked' : ''));
    const c = ci >= 0 && ci < BCOL.length ? ci : 0, t = el('div', 'tile bk q' + c + (kind === 'G' ? ' gem' : ''));
    t.dataset.c = String(c);
    if (kind === 'G') { const g = el('i', 'gm'); g.style.setProperty('--gd', (-Math.random() * 2.6).toFixed(2) + 's'); t.append(g); }
    return t;
  }
  function pieceEl(pid, extra) {
    const p = P[pid], e = el('div', 'piece' + (extra ? ' ' + extra : '') + ' l');
    p.cells.forEach((q) => {
      const t = mkTile(p.col, 'B');
      t.style.gridRow = String(q[0] + 1); t.style.gridColumn = String(q[1] + 1);
      e.append(t);
    });
    return e;
  }

  function massCells() {
    const m = G && G.mass;
    if (!m || !m.cells) return [];
    return m.cells.filter((x) => { const kd = kindAt(G.st, x[0]); return (kd === 'B' || kd === 'G') && G.own[x[0]] === x[1]; }).map((x) => x[0]);
  }
  function renderBoard() {
    if (!G) return;
    const st = G.st, ms = {}, mc = G.mass ? G.mass.cls : '';
    massCells().forEach((k) => { ms[k] = 1; });
    for (let k = 0; k < 64; k++) {
      const cell = cells[k], cur = cell.firstElementChild, kd = kindAt(st, k);
      if (!kd) { if (cur) cur.remove(); continue; }
      const o = G.own[k], u = ms[k] ? mc : '', ci = G.col[k];
      const key = kd + '|' + o + '|' + ci + '|' + u;
      if (cur && cur.dataset.k === key && !cur.classList.contains('dead')) continue;
      if (cur) cur.remove();
      const t = mkTile(ci, kd);
      if (u) t.classList.add('ms', u);
      t.dataset.k = key;
      cell.append(t);
    }
    renderMass();
  }
  function renderMass(pop) {
    const e = massCells(), s = G && G.mass ? G.mass.cls : '', key = e.length ? s + '|' + cs + '|' + e.join(',') : '';
    if (key === massKey && !pop) return;
    massKey = key;
    if (massEl) massEl.remove();
    massEl = null;
    if (!e.length) return;
    const o = massShape(e, s, 'mass');
    boardEl.prepend(o); massEl = o;
    if (pop) anim(o, [{ opacity: 0.4, transform: 'scale(0.97)' }, { opacity: 1, transform: 'scale(1.025)', offset: 0.55 }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'ease-out' });
  }
  function massAll(cls) {
    const s = [];
    for (let k = 0; k < 64; k++) { const kd = kindAt(G.st, k); if (kd === 'B' || kd === 'G') s.push([k, G.own[k]]); }
    G.mass = s.length ? { cls, cells: s } : null;
    renderMass(true); renderBoard(); persist();
  }

  const cellRect = (k) => { const e = Math.max(1, cs * 0.03); return [16 + (k & 7) * cs + e, 16 + (k >> 3) * cs + e, cs - 2 * e, cs - 2 * e, true]; };
  function lineShape(rows, cols, cls, extra) {
    const seen = {};
    rows.forEach((x) => { for (let q = 0; q < N; q++) seen[x * N + q] = 1; });
    cols.forEach((x) => { for (let q = 0; q < N; q++) seen[q * N + x] = 1; });
    const c = rows.length && cols.length ? 'x' : cols.length ? 'v' : 'h';
    return maskShape(Object.keys(seen).map((k) => cellRect(+k)), c, cls, extra);
  }
  function massShape(list, cls, extra) {
    return maskShape(list.map(cellRect), 'h', cls, extra);
  }
  function maskShape(t, dir, cls, extra) {
    const o = cs, i = 16, r = o * 0.18, l = 3, c = N * o + 2 * i;
    const h = (v) => {
      const E = t.map((q) => "<rect x='" + (q[0] + v) + "' y='" + (q[1] + v) + "' width='" + (q[2] - 2 * v) + "' height='" + (q[3] - 2 * v) + "' rx='" + (q[4] ? Math.max(0, r - v) : 0) + "'/>").join('');
      const M = "<svg xmlns='http://www.w3.org/2000/svg' width='" + c + "' height='" + c + "' viewBox='0 0 " + c + ' ' + c + "'>" + E + '</svg>';
      return 'url("data:image/svg+xml,' + encodeURIComponent(M) + '")';
    };
    const f = el('div', 'lfx ' + dir + ' ' + cls + (extra ? ' ' + extra : ''));
    const d = (v, E) => { const M = el('div', v); M.style.setProperty('-webkit-mask-image', E); M.style.setProperty('mask-image', E); return M; };
    const m = (v) => { const E = el('div', v); E.append(d('hs', h(-4))); return E; };
    const u = d('rim', h(0));
    u.append(el('div', 'rs'));
    const p = d('fill', h(l));
    p.append(el('div', 'fl'));
    f.append(m('halo'), m('halo h2'), u, p);
    const g = cellPos(0);
    f.style.left = (g[0] - i) + 'px'; f.style.top = (g[1] - i) + 'px'; f.style.width = (N * o + 2 * i) + 'px'; f.style.height = (N * o + 2 * i) + 'px';
    const x = [], k = [];
    t.forEach((q) => { x.push(q[0], q[0] + q[2]); k.push(q[1], q[1] + q[3]); });
    const L = (Math.min.apply(null, x) + Math.max.apply(null, x)) / 2, H = (Math.min.apply(null, k) + Math.max.apply(null, k)) / 2;
    let rr = 0;
    x.forEach((a) => k.forEach((b) => { rr = Math.max(rr, Math.hypot(a - L, b - H)); }));
    f.style.transformOrigin = L + 'px ' + H + 'px';
    f.style.setProperty('--cx', L + 'px'); f.style.setProperty('--cy', H + 'px'); f.style.setProperty('--rr', (Math.ceil(rr) + 2) + 'px');
    return f;
  }

  const cellPos = (k) => [PAD + (k & 7) * cs, PAD + (k >> 3) * cs];
  const cellCenter = (k, rc) => { const e = rc || boardEl.getBoundingClientRect(); return [e.left + PAD + ((k & 7) + 0.5) * cs, e.top + PAD + ((k >> 3) + 0.5) * cs]; };
  function ghost(s, r, c, cls) {
    const p = P[G.tray[s]], out = {};
    let host = ghosts;
    if (cls === 'shadow') { host = el('div', 'gpiece'); ghosts.append(host); }
    p.cells.forEach((q) => {
      const k = (r + q[0]) * 8 + c + q[1], t = mkTile(p.col, 'B');
      t.classList.add(cls);
      const ps = cellPos(k);
      t.style.left = ps[0] + 'px'; t.style.top = ps[1] + 'px';
      host.append(t); out[k] = t;
    });
    return out;
  }
  function linePreview(rows, cols) {
    const n = rows.length + cols.length;
    if (!n) return;
    const o = tierCls(n);
    ghosts.append(lineShape(rows, cols, o, 'preview'));
    const hide = {};
    rows.forEach((l) => { for (let h = 0; h < N; h++) hide[l * N + h] = 1; });
    cols.forEach((l) => { for (let h = 0; h < N; h++) hide[h * N + l] = 1; });
    Object.keys(hide).forEach((k) => { const c = cells[+k].firstElementChild; if (c) { c.classList.add('hid'); glowing.push(c); } });
    const mk = (l, v) => {
      const ps = cellPos(v ? l : l * N), d = el('div', 'linelet preview ' + (v ? 'v' : 'h') + ' ' + o);
      for (let m = 0; m < N; m++) d.append(el('span', 'l'));
      d.style.left = ps[0] + 'px'; d.style.top = ps[1] + 'px';
      ghosts.append(d);
    };
    rows.forEach((l) => mk(l, 0));
    cols.forEach((l) => mk(l, 1));
  }
  function clearGhosts() {
    ghosts.replaceChildren();
    glowing.forEach((t) => t.classList.remove('glow', 'zap', 'hid'));
    glowing = [];
  }

  function renderTray(animate) {
    if (!G) return;
    G.tray.forEach((pid, s) => {
      const n = slots[s], o = n.firstElementChild;
      if (pid < 0) { if (o) o.remove(); return; }
      const ok = BB.anyFit(G.st, P[pid]), key = pid + ':' + G.tid[s];
      if (o && !animate && o.dataset.id === key) { o.classList.toggle('nofit', !ok); return; }
      if (o) o.remove();
      const r = pieceEl(pid, '');
      r.dataset.id = key; r.classList.toggle('nofit', !ok); n.append(r);
      if (animate) anim(r, [{ opacity: 0, transform: ty(40, 0.4) }, { opacity: 1, transform: ty(-5, 1.08), offset: 0.65 }, { opacity: 1, transform: ty(0, 1) }], { duration: 420, delay: 60 + s * 85, easing: OUT, fill: 'backwards' });
    });
  }
  function startDrag(ev, s) {
    const pid = G ? G.tray[s] : -1, n = slots[s], o = n.firstElementChild;
    if (!G || pid < 0 || !o || G.over || G.won || dragging || busy || !layer.hidden) return;
    if (G.tool) { G.tool = null; renderTools(); }
    ev.preventDefault(); dragging = true; sfx('pick');
    const i = o.getBoundingClientRect(), rc = boardEl.getBoundingClientRect(), p = P[pid];
    const W = p.w * cs, H = p.h * cs, d = i.width / W;
    const mm = (a, F) => Math.max(cs * 0.3, Math.min(F - cs * 0.3, a));
    const touch = ev.pointerType !== 'mouse';
    const px = touch ? W / 2 : mm((ev.clientX - i.left) / d, W), py = touch ? H + cs * 1.2 : mm((ev.clientY - i.top) / d, H);
    const y0 = ev.clientY, ex = touch ? 0.35 : 0, k = pieceEl(pid, 'drag');
    root.append(k); o.classList.add('lifted'); target = null; aimKey = '';
    let L = ev.clientX - px, Hy = ev.clientY - py, v = { x: i.left, y: i.top, s: d }, lifting = MO, raf = 0;
    const t0 = performance.now();
    const T = () => { k.style.transform = 'translate3d(' + v.x + 'px, ' + v.y + 'px, 0) scale(' + v.s + ')'; };
    const I = (now) => {
      const F = Math.min(1, (now - t0) / 130), e = 1 - Math.pow(1 - F, 3);
      v = { x: i.left + (L - i.left) * e, y: i.top + (Hy - i.top) * e, s: d + (1 - d) * e };
      T();
      if (F < 1) raf = requestAnimationFrame(I); else lifting = false;
    };
    if (lifting) raf = requestAnimationFrame(I); else v = { x: L, y: Hy, s: 1 };
    T();
    const B = (x, y) => {
      L = x - px; Hy = y - py - ex * Math.max(0, y0 - y);
      if (!lifting) { v = { x: L, y: Hy, s: 1 }; T(); }
      aim(s, pid, L, Hy, rc);
    };
    B(ev.clientX, ev.clientY);
    try { n.setPointerCapture(ev.pointerId); } catch (e) {}
    const onMove = (e) => B(e.clientX, e.clientY);
    const end = (e, cancel) => {
      n.removeEventListener('pointermove', onMove); n.removeEventListener('pointerup', onUp); n.removeEventListener('pointercancel', onCancel);
      cancelAnimationFrame(raf);
      if (!cancel) B(e.clientX, e.clientY);
      const tg = cancel ? null : target;
      clearGhosts(); dragging = false;
      const J = 'translate3d(' + v.x + 'px, ' + v.y + 'px, 0) scale(' + v.s + ')';
      if (tg) {
        const gx = rc.left + PAD + tg.c * cs, gy = rc.top + PAD + tg.r * cs;
        const a = anim(k, [{ transform: J }, { transform: 'translate3d(' + gx + 'px, ' + gy + 'px, 0) scale(1)' }], { duration: 70, easing: 'ease-out', fill: 'forwards' }, false);
        if (a) a.onfinish = () => k.remove(); else k.remove();
        placeAt(s, tg.r, tg.c);
      } else {
        sfx('back');
        const q = o.getBoundingClientRect(), V = () => { k.remove(); o.classList.remove('lifted'); };
        const a = anim(k, [{ transform: J }, { transform: 'translate3d(' + q.left + 'px, ' + q.top + 'px, 0) scale(' + q.width / W + ')' }], { duration: 220, easing: OUT, fill: 'forwards' }, false);
        if (a) a.onfinish = V; else V();
      }
    };
    const onUp = (e) => end(e, false), onCancel = (e) => end(e, true);
    n.addEventListener('pointermove', onMove); n.addEventListener('pointerup', onUp); n.addEventListener('pointercancel', onCancel);
  }
  function aim(s, pid, x, y, rc) {
    const c = Math.floor((x + cs / 2 - rc.left - PAD) / cs), r = Math.floor((y + cs / 2 - rc.top - PAD) / cs), key = r + ',' + c;
    if (key === aimKey) return;
    aimKey = key; clearGhosts();
    if (!BB.fits(G.st, P[pid], r, c)) { target = null; renderCombo(); return; }
    target = { r, c };
    const sm = simulate(s, r, c);
    ghost(s, r, c, 'shadow');
    linePreview(sm.res.rows, sm.res.cols);
    renderBlokPreview(sm);
  }

  function multBadge(svg, v, cls) { const n = el('em', 'mb ' + cls); n.innerHTML = svg; n.append('×' + fmtMult(v)); return n; }
  function renderBlokPreview(sm) {
    const e = sm.res.lines;
    if (!e) { renderCombo(); return; }
    const key = 'b|' + e + '|' + sm.gain + '|' + sm.combo + '|' + sm.board;
    if (key === comboKey) return;
    comboKey = key; comboEl.className = 'combo preview';
    const r = el('div', 'chip-prev blk ' + tierCls(e));
    r.append(multBadge(IC.lines, sm.mult, tierCls(e)));
    if (sm.combo > 1) r.append(multBadge(IC.flame, sm.combo, 'cmb'));
    if (sm.board > 1) r.append(multBadge(IC.board, sm.board, 'brd'));
    r.append(el('b', '', '+' + fmt(sm.gain)));
    comboEl.replaceChildren(r);
    if (r.scrollWidth > comboEl.clientWidth) r.classList.add('tight');
    if (r.scrollWidth > comboEl.clientWidth) r.classList.add('tighter');
    anim(r, [{ transform: 'scale(0.85)', opacity: 0.4 }, { transform: 'scale(1)', opacity: 1 }], { duration: 140, easing: OUT });
  }
  function renderCombo() {
    const i = G ? (comboHold && comboHold.g === G && comboHold.mv === G.moves ? comboHold.v : G.combo) : 0, r = 'c|' + i;
    if (r === comboKey) return;
    const l = comboKey;
    comboKey = r;
    if (i === 0) {
      const d = comboEl.querySelector('.pill');
      const a = d && /^c\|[1-9]/.test(l) ? anim(d, [{ transform: 'scale(1)', opacity: 1, filter: 'grayscale(0)' }, { transform: 'scale(0.5) rotate(-8deg)', opacity: 0, filter: 'grayscale(1)' }], { duration: 320, easing: 'ease-in', fill: 'forwards' }) : null;
      const u = () => { if (comboKey === r) { comboEl.replaceChildren(); comboEl.className = 'combo off'; } };
      if (a) a.onfinish = u; else u();
      return;
    }
    const c = i >= 9 ? 4 : i >= 6 ? 3 : i >= 4 ? 2 : i >= 2 ? 1 : 0;
    comboEl.className = 'combo heat' + c;
    const h = el('div', 'pill');
    h.append(el('span', '', TX('kombo', 'combo')), el('b', '', '×' + fmtMult(1 + i)));
    comboEl.replaceChildren(h);
    if (l.indexOf('c|') === 0) anim(h, [{ transform: 'scale(0.5)' }, { transform: 'scale(1.18)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 340, easing: 'ease-out' });
  }
  function bestNow() {
    if (!G) return 0;
    if (G.mode === 'end') return save.best || 0;
    if (G.mode === 'lv') { const r = save.lv[G.def.id]; return r && r.p ? r.p : 0; }
    const D = save.daily;
    return D.pd === G.def.d ? D.p || 0 : 0;
  }
  function animateScore(t) {
    cancelAnimationFrame(scoreAnim);
    const e = shownScore;
    const s = (r) => {
      const l = fmt(r);
      scoreEl.textContent = l;
      scoreEl.classList.toggle('long', l.length > 13 && l.length <= 16); scoreEl.classList.toggle('xlong', l.length > 16);
      bestEl.textContent = fmt(Math.max(bestBase, r));
    };
    if (e === t || !MO) { shownScore = t; s(t); return; }
    const n = performance.now(), o = Math.min(700, 300 + Math.abs(t - e) / 4) * SLOW;
    const i = (r) => {
      const l = Math.min(1, (r - n) / o), c = Math.round(e + (t - e) * (1 - Math.pow(1 - l, 3)));
      shownScore = c; s(c);
      if (l < 1) scoreAnim = requestAnimationFrame(i);
    };
    scoreAnim = requestAnimationFrame(i);
  }
  function resetShown() {
    cancelAnimationFrame(scoreAnim);
    bestBase = bestNow();
    shownScore = scoreTarget = G ? G.score : 0;
    bestCelebrated = !!G && G.score > 0 && G.score >= bestBase;
    comboKey = ''; boardKey = '';
    animateScore(shownScore);
  }
  const boardMult = () => (G && G.mode === 'end' ? 1 + (G.stage || 0) : 1);
  function renderBoardChip() {
    const bm = boardMult(), key = String(bm);
    if (key === boardKey) return;
    const pulse = boardKey !== '';
    boardKey = key;
    boardChip.hidden = !G || G.mode !== 'end' || !G.stage;
    boardChip.innerHTML = IC.board + '<b>×' + fmtMult(bm) + '</b>';
    boardChip.title = TX('Tahta ×', 'Board ×') + fmtMult(bm);
    if (pulse) anim(boardChip, [{ transform: 'scale(0.4)' }, { transform: 'scale(1.35)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' });
  }
  function updateProgress() { if (!G) return; scoreTarget = Math.max(scoreTarget, G.score); animateScore(scoreTarget); renderBoardChip(); }
  function updateHud(skip) { if (!G) return; if (!skip) updateProgress(); renderCombo(); renderGoal(); renderTools(); renderCoins(); }
  function renderCoins() {
    coinsEl.hidden = !G || G.mode === 'end';
    coinsEl.innerHTML = IC.coin;
    coinsEl.append(el('b', '', fmt(save.coins)));
    coinsEl.setAttribute('aria-label', TX('Altın: ', 'Coins: ') + save.coins);
  }
  function renderGoal() {
    if (!G || G.mode === 'end') { goalEl.hidden = true; goalEl.replaceChildren(); return; }
    goalEl.hidden = false;
    const d = G.def, L = BB.goalLeft(d.goal, G.st, G.lines), left = Math.max(0, d.lim + G.bonus - G.used), out = [];
    const chip = (id, svg, txt, ok, low, aria) => {
      const c = el('div', 'gchip' + (ok ? ' ok' : '') + (low ? ' low' : ''));
      c.id = 'gc-' + id; c.innerHTML = svg; c.append(el('b', '', txt)); c.setAttribute('aria-label', aria);
      out.push(c);
    };
    if (d.goal.t === 'l') chip('l', IC.goalL, Math.min(G.lines, d.goal.n) + '/' + d.goal.n, L.l === 0, false, TX('Çizgi', 'Lines'));
    if (d.goal.t.indexOf('g') >= 0) chip('g', IC.gem, (G.gem0 - L.g) + '/' + G.gem0, L.g === 0, false, TX('Mücevher', 'Gems'));
    if (d.goal.t.indexOf('s') >= 0) chip('s', IC.stone, String(L.s), L.s === 0, false, TX('Kalan taş vuruşu', 'Stone hits left'));
    chip('p', IC.pcs, String(left), false, left <= 3 && !G.won, TX('Kalan parça', 'Pieces left'));
    goalEl.replaceChildren.apply(goalEl, out);
  }
  function costBadge(kind, cost) {
    const c = el('span', 'count');
    if (save.free[kind] > 0) c.textContent = String(save.free[kind]);
    else { c.className = 'count cost'; c.innerHTML = IC.coin; c.append(String(cost)); }
    return c;
  }
  function renderTools() {
    const lv = !!G && G.mode !== 'end';
    below.className = 'below' + (lv ? ' tools' : '');
    Object.keys(tools).forEach((k) => { tools[k].hidden = !lv; });
    if (!lv) return;
    const off = G.won || G.over && !G.loseWhy;
    const u = tools.u, h = tools.h, w = tools.w;
    u.innerHTML = IC.undo; u.disabled = off || !G.hist.length; u.classList.toggle('off', u.disabled);
    h.innerHTML = IC.hammer; h.append(costBadge('h', HAM_COST)); h.disabled = off; h.classList.toggle('off', off); h.classList.toggle('on', G.tool === 'ham');
    w.innerHTML = IC.swap; w.append(costBadge('w', SWAP_COST)); w.disabled = off; w.classList.toggle('off', off);
  }

  function shake(a, dur, delay) {
    later(delay || 0, () => anim(stage, [{ transform: 'translate(0, 0)' }, { transform: 'translate(' + (-a) + 'px, ' + a * 0.6 + 'px)' }, { transform: 'translate(' + a + 'px, ' + (-a * 0.6) + 'px)' }, { transform: 'translate(' + (-a * 0.6) + 'px, ' + a * 0.4 + 'px)' }, { transform: 'translate(' + a * 0.4 + 'px, ' + (-a * 0.2) + 'px)' }, { transform: 'translate(0, 0)' }], { duration: dur, easing: 'ease-out' }));
  }
  function bump(e) { if (e) anim(e, [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' }); }
  function showCallout(t, x, y) {
    t.style.left = x + 'px'; t.style.top = y + 'px'; fxTop.append(t);
    const n = anim(t, [{ opacity: 0, transform: 'translate(-50%, -50%) scale(0.3) rotate(-8deg)' }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1.14) rotate(2deg)', offset: 0.16 }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', offset: 0.28 }, { opacity: 1, transform: 'translate(-50%, -58%) scale(1)', offset: 0.8 }, { opacity: 0, transform: 'translate(-50%, -75%) scale(0.95)' }], { duration: 1300, easing: 'ease-out', fill: 'both' });
    if (n) n.onfinish = () => t.remove(); else setTimeout(() => t.remove(), 1000);
  }
  function callout(mult, x, y, o) {
    o = o || {};
    const i = el('div', 'callout t0' + (o.cls ? ' ' + o.cls : ''));
    if (o.text) i.append(el('b', 'shout ' + (o.cls || 'c0'), o.text));
    if (mult > 1) i.append(el('span', 'mult', '×' + fmtMult(mult)));
    showCallout(i, x, y);
    const s = o.fit ? i.querySelector('.shout') : null;
    if (s && s.offsetWidth > o.fit) s.style.fontSize = (parseFloat(getComputedStyle(s).fontSize) * o.fit / s.offsetWidth) + 'px';
    return i;
  }
  function flyPoints(text, x, y, n) {
    const o = el('div', 'flypts', text);
    o.style.left = x + 'px'; o.style.top = y + 'px'; fxTop.append(o);
    const i = scoreEl.getBoundingClientRect(), r = i.left + Math.min(i.width, 60) / 2 - x, l = i.top + i.height / 2 - y;
    const c = anim(o, [{ opacity: 0, transform: 'translate(-50%, -50%) scale(0.4)', easing: 'ease-out' }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1.2)', offset: 0.14 }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1)', offset: 0.42, easing: 'cubic-bezier(0.55, 0, 0.85, 0.35)' }, { opacity: 0.85, transform: 'translate(calc(-50% + ' + r + 'px), calc(-50% + ' + l + 'px)) scale(0.5)' }], { duration: 900, fill: 'both' });
    const h = () => {
      o.remove();
      scoreTarget = Math.max(scoreTarget, n); animateScore(scoreTarget);
      anim(scoreEl, [{ transform: 'scale(1)' }, { transform: 'scale(1.22)', color: '#ffcf4a' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
      sfx('tap');
    };
    if (c) c.onfinish = h; else h();
  }
  function toast(t, sub) {
    toastEl.replaceChildren(el('b', '', t));
    if (sub) toastEl.append(el('span', '', sub));
    toastEl.classList.remove('show'); void toastEl.offsetWidth; toastEl.classList.add('show');
  }
  function flash() {
    const s = el('div', 'flash');
    fxEl.append(s);
    const n = anim(s, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
    if (n) n.onfinish = () => s.remove(); else s.remove();
  }
  function boardClear(gain) {
    const s = boardEl.getBoundingClientRect(), x = s.left + s.width / 2, y = s.top + s.height / 2;
    if (G && G.mode === 'end') applyTheme();
    anim(boardEl, [{ filter: 'brightness(1.9)', transform: 'scale(1.03)' }, { filter: 'brightness(1)', transform: 'scale(1)' }], { duration: 700, easing: 'ease-out' });
    pt.ring(x, y, s.width * 0.55);
    pt.confetti(x, s.top + s.height * 0.3, 90, PALS[themeOfGame()[1]] || null);
    sfx('best'); haptic([20, 60, 20, 60, 30]);
    fxTop.querySelectorAll('.callout').forEach((e) => { e.classList.add('gone'); const a = anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); if (a) a.onfinish = () => e.remove(); else e.remove(); });
    const i = el('div', 'callout t3 clean');
    i.append(el('b', 'praise', TX('Tahta temiz!', 'Board clear!')));
    if (G && G.mode === 'end') i.append(el('span', 'mult', TX('Tahta ×', 'Board ×') + fmtMult(boardMult())));
    else if (gain) i.append(el('span', 'mult', '+' + fmt(gain)));
    showCallout(i, x, y);
    renderBoardChip();
  }
  function celebrateBest() {
    toast(TX('Yeni rekor', 'New best')); sfx('best'); haptic([20, 60, 20, 60, 30]);
    const t = bestEl.getBoundingClientRect();
    pt.confetti(t.left + t.width / 2, t.bottom, 70);
    anim(bestEl, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' });
  }
  function deathWave(quiet) {
    if (!quiet) { sfx('over'); haptic([30, 60, 30]); }
    let t = 0;
    cells.forEach((e, s) => {
      const n = e.firstElementChild;
      if (!n) return;
      const o = (rowOf(s) + colOf(s)) * 30;
      t = Math.max(t, o); n.style.transitionDelay = o + 'ms'; n.classList.add('dead');
    });
    slots.forEach((e) => {
      const s = e.firstElementChild;
      if (s) anim(s, [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 360, delay: 200 });
    });
    return sleep(t + 500).then(() => { cells.forEach((e) => { const n = e.firstElementChild; if (n) n.style.removeProperty('transition-delay'); }); });
  }
  function sweepBoard() {
    let t = -1;
    cells.forEach((e, s) => {
      const n = e.firstElementChild;
      if (!n) return;
      const o = (rowOf(s) + colOf(s)) * 22;
      t = Math.max(t, o);
      anim(n, [{ transform: 'scale(1) rotate(0deg)', opacity: 1 }, { transform: 'scale(0.1) rotate(30deg)', opacity: 0 }], { duration: 260, delay: o, easing: 'ease-in', fill: 'forwards' });
    });
    if (massEl) anim(massEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
    slots.forEach((e, s) => {
      const n = e.firstElementChild;
      if (n) anim(n, [{ opacity: 1, transform: ty(0, 1) }, { opacity: 0, transform: ty(30, 0.5) }], { duration: 220, delay: s * 40, easing: 'ease-in', fill: 'forwards' });
    });
    if (t >= 0) sfx('deal');
    return sleep(t >= 0 ? t + 280 : 240);
  }
  function dropIn(list, delay) {
    list.forEach((s, n) => {
      const o = cells[s].firstElementChild;
      if (o) anim(o, [{ opacity: 0, transform: 'translateY(-70%) scale(0.5)' }, { opacity: 1, transform: 'translateY(5%) scale(1.06)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { duration: 380, delay: delay + n * 40, easing: OUT, fill: 'backwards' });
    });
    if (list.length) sfx('deal', { at: delay / 1000 });
  }
  function filledCells() { const a = []; for (let k = 0; k < 64; k++) if (kindAt(G.st, k)) a.push(k); return a; }
  function cloneTile(k, ci, kind) {
    const h = mkTile(ci, kind);
    h.classList.add('clone');
    const p = cellPos(k);
    h.style.left = p[0] + 'px'; h.style.top = p[1] + 'px';
    fxEl.append(h);
    return h;
  }
  function clearFx(list, before) {
    if (!list.length) return;
    const s = boardEl.getBoundingClientRect();
    const n = Math.min.apply(null, list.map(rowOf)), o = Math.min.apply(null, list.map(colOf));
    list.forEach((i, r) => {
      const kd = kindAt(before, i);
      if (!kd) return;
      const c = cells[i].firstElementChild, ci = c && c.dataset.c ? +c.dataset.c : 0;
      if (c) c.remove();
      const h = cloneTile(i, ci, kd);
      h.classList.add('dead');
      const m = (rowOf(i) - n + colOf(i) - o) * 45;
      const u = anim(h, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.2)', opacity: 1, offset: 0.4 }, { transform: 'scale(0.2)', opacity: 0 }], { duration: 300, delay: m, fill: 'both' });
      if (u) u.onfinish = () => h.remove(); else h.remove();
      later(m + 150, () => { const p = cellCenter(i, s); pt.shatter(p[0], p[1], cs, kd === 'S' || kd === 'K' ? '#9aa5b4' : BCOL[ci][0]); });
      sfx('pop', { step: r % 10, at: (m + 135) / 1000 });
    });
  }
  function gemFly(k, before, own, delay) {
    const chip = document.getElementById('gc-g');
    if (!chip || !MO) return;
    later(delay, () => {
      const rc = boardEl.getBoundingClientRect(), a = cellCenter(k, rc), b = chip.getBoundingClientRect(), bx = b.left + 22, by = b.top + b.height / 2;
      const g = el('div', 'flygem og');
      fxTop.append(g);
      const x0 = a[0] - cs / 2, y0 = a[1] - cs / 2, dx = bx - a[0], dy = by - a[1];
      const f = anim(g, [{ transform: 'translate(' + x0 + 'px, ' + y0 + 'px) scale(1)', opacity: 1 }, { transform: 'translate(' + (x0 + dx * 0.35) + 'px, ' + (y0 + dy * 0.35 - cs * 1.2) + 'px) scale(1.25)', opacity: 1, offset: 0.4 }, { transform: 'translate(' + (x0 + dx) + 'px, ' + (y0 + dy) + 'px) scale(0.55)', opacity: 0.9 }], { duration: 560, easing: 'cubic-bezier(0.45, 0, 0.6, 1)', fill: 'both' });
      const end = () => { g.remove(); const c = document.getElementById('gc-g'); bump(c); sfx('gem'); if (c) { const q = c.getBoundingClientRect(); pt.sparkle(q.left + 22, q.top + q.height / 2, 12, 140, ['#7ff6ff', '#ffffff', '#bff9ff']); } };
      if (f) f.onfinish = end; else end();
    });
  }
  function lineFx(res, before, own, placed, gain, newScore, streak, combo) {
    const g0 = G, tk = fxTok, o = boardEl.getBoundingClientRect(), i = res.lines, r = Math.max(0, streak - 1), l = tierCls(i), c = SPARK[Math.min(6, i)];
    const h = 280, f = 420, d = 420, m = h + f + d, u = h + f, p = 90;
    const lineCells = [], seen = {};
    res.rows.forEach((x) => { for (let q = 0; q < N; q++) { const k = x * N + q; if (!seen[k]) { seen[k] = 1; lineCells.push(k); } } });
    res.cols.forEach((x) => { for (let q = 0; q < N; q++) { const k = q * N + x; if (!seen[k]) { seen[k] = 1; lineCells.push(k); } } });
    const R = (line, isCol, Q) => {
      const ps = cellPos(isCol ? line : line * N), gt = Q * p, yt = el('div', 'linelet ' + (isCol ? 'v' : 'h') + ' ' + l);
      yt.style.left = ps[0] + 'px'; yt.style.top = ps[1] + 'px'; fxEl.append(yt);
      const Gt = Math.round(isCol ? placed.reduce((a, b) => a + rowOf(b), 0) / placed.length : placed.reduce((a, b) => a + colOf(b), 0) / placed.length);
      for (let et = 0; et < N; et++) {
        const bt = el('span', 'l');
        yt.append(bt);
        anim(bt, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'scale(1.25)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { duration: 240, delay: gt + Math.abs(et - Gt) * 26, easing: 'ease-out', fill: 'backwards' });
      }
      anim(yt, [{ opacity: 0 }, { opacity: 0 }], { duration: 1, delay: gt + u, fill: 'forwards' });
      later(gt + m + 40, () => yt.remove());
      later(gt + u + d * 0.2, () => {
        for (let et = 0; et < N; et += 2) {
          const q = cellCenter(isCol ? et * N + line : line * N + et, o);
          pt.sparkle(q[0] + (isCol ? 0 : cs / 2), q[1] + (isCol ? cs / 2 : 0), 6, 120 + i * 20, c);
        }
      });
      sfx('pop', { step: Q, combo: r, at: (gt + u + d * 0.2) / 1000 });
    };
    {
      const $ = lineShape(res.rows, res.cols, l);
      $.style.setProperty('--sd', (h * 0.8 * SLOW) + 'ms'); fxEl.append($);
      const O = (i - 1) * p, Q = m + O, X = (v) => Math.min(1, v / Q);
      const nt = anim($, [{ opacity: 0, transform: 'scale(0.97)' }, { opacity: 1, transform: 'scale(1.015)', offset: X(h * 0.65) }, { opacity: 1, transform: 'none', offset: X(h) }, { opacity: 1, transform: 'scale(1.008)', offset: X(h + f * 0.5 + O / 2) }, { opacity: 1, transform: 'none', offset: X(u + O) }, { opacity: 1, transform: 'scale(1.035)', offset: X(u + O + d * 0.22) }, { opacity: 0, transform: 'scale(1.07)' }], { duration: Q, easing: 'ease-in-out', fill: 'both' });
      if (nt) nt.onfinish = () => $.remove(); else $.remove();
    }
    let A = 0;
    res.rows.forEach((x) => R(x, 0, A++));
    res.cols.forEach((x) => R(x, 1, A++));
    const P2 = (A - 1) * p + u + d * 0.6;
    sfx('word', { combo: r, step: Math.min(i, 4) - 1, at: 0.04 });
    later(u, () => haptic(i >= 2 ? [18, 40, 26] : 14));
    later(u + (i - 1) * p + 120, () => { if (G === g0 && tk === fxTok) massAll(l); });
    if (i >= 2) shake(i >= 5 ? 9 : i >= 3 ? 6 : 4, 320, u);
    if (i >= 4) later(u + 60, () => pt.ring(o.left + o.width / 2, o.top + o.height / 2, o.width * 0.6, c[0]));
    const F = o.left + o.width / 2, pts = lineCells.map((k) => cellCenter(k, o));
    const J = pts.reduce((a, b) => a + b[1], 0) / pts.length;
    const Gy = o.top + o.height / 2, fitW = Math.min(o.width * 0.94, innerWidth - 16);
    const V = i >= 2 ? PRAISE[Math.min(i, 6) - 2] : '';
    let pr = null;
    later(h, () => { pr = callout(BB.TIER_M[BB.tierOf(i)], F, Gy, { text: V, cls: l, fit: fitW }); });
    if (combo > 1) {
      later(h + 260, () => {
        const O = el('div', 'callout cmb');
        O.append(el('b', 'shout cmb', TX('Kombo', 'Combo') + ' ×' + fmtMult(combo)));
        showCallout(O, F, Gy);
        const ph = pr && pr.isConnected ? pr.offsetHeight : 0;
        O.style.top = (J > Gy + 1 ? Gy - ph / 2 - 6 - O.offsetHeight / 2 : Gy + ph / 2 + 6 + O.offsetHeight / 2) + 'px';
      });
    }
    if (i >= 3) later(h + 160, () => pt.sparkle(F, Gy, 22 + Math.min(i, 5) * 8, 240));
    if (i >= 5 && MO) for (let q = 0; q < (i >= 6 ? 3 : 2); q++) later(u + 80 + q * 140, () => pt.sparkle(o.left + rnd(0.2, 0.8) * o.width, o.top + rnd(0.2, 0.8) * o.height, 24, 240, c));
    let gk = 0;
    lineCells.forEach((k) => {
      const kd = kindAt(before, k);
      if (kd === 'G') { gemFly(k, before, own, u + gk * 90); gk++; }
      else if (kd === 'S' || kd === 'K') {
        later(u + d * 0.4, () => {
          const t = cells[k].firstElementChild;
          if (kd === 'K') { const q = cellCenter(k, o); pt.shatter(q[0], q[1], cs, '#9aa5b4'); }
          else if (t) { t.classList.remove('wob'); void t.offsetWidth; t.classList.add('wob'); }
        });
      }
    });
    if (res.hits) later(u + d * 0.4, () => { sfx('crack'); bump(document.getElementById('gc-s')); });
    if (G.mode !== 'end' && G.def.goal.t === 'l') later(u, () => bump(document.getElementById('gc-l')));
    const tt = '+' + fmt(gain), Y = Math.min(30, Math.max(18, cs * 0.62));
    const rt = pts.reduce((a, b) => a + b[0], 0) / pts.length;
    const mt = Math.min(innerWidth - tt.length * Y * 0.6 / 2 - 6, Math.max(tt.length * Y * 0.6 / 2 + 6, rt));
    const j = P2 + 40;
    later(j, () => {
      if (G !== g0 || tk !== fxTok) return;
      let fx = mt, fy = Math.min(o.bottom - Y, J + cs * 0.9), top = Infinity, bot = -Infinity;
      fxTop.querySelectorAll('.callout:not(.gone)').forEach((e) => { const cy = parseFloat(e.style.top), hh = e.offsetHeight / 2; top = Math.min(top, cy - hh); bot = Math.max(bot, cy + hh); });
      if (bot > top && fy + Y / 2 > top - 4 && fy - Y / 2 < bot + 4) { fx = F; fy = bot + Y / 2 + 8 + Y / 2 <= innerHeight ? bot + Y / 2 + 8 : top - Y / 2 - 8; }
      flyPoints(tt, fx, fy, newScore);
    });
    return MO ? [P2, j + 900] : [0, 0];
  }

  let fxTok = 0;
  const anyFits = () => G.tray.some((id) => id >= 0 && BB.anyFit(G.st, P[id]));
  const ownersOf = (col) => col.map((c, k) => (c < 0 ? -1 : 6000000 + k * 6 + (c % 6)));
  function baseG(mode, def, st, col, own) {
    return { mode, def, st, col, own: own || ownersOf(col), tray: [-1, -1, -1], tid: [0, 0, 0], ni: 1, rng: null, used: 0, moves: 0, lines: 0, bonus: 0, score: 0, combo: 0, maxCombo: 0, bestMove: 0, hist: [], over: false, won: false, tool: null, loseWhy: '', stage: 0, dl: 0, dry: 0, mass: null, gem0: BB.count(st.G), paidC: 0, cont: false, said: false };
  }
  function syncCells() {
    for (let k = 0; k < 64; k++) {
      const kd = kindAt(G.st, k);
      if (!kd) { G.own[k] = -1; G.col[k] = -1; } else if (kd === 'S' || kd === 'K') { G.col[k] = -2; G.own[k] = -1; }
    }
  }
  function setTray(t) {
    for (let s = 0; s < 3; s++) {
      const id = t[s] === undefined ? -1 : t[s];
      G.tray[s] = id; G.tid[s] = id >= 0 ? G.ni++ : 0;
    }
  }
  function deal() {
    if (G.mode === 'end') {
      const r = BB.dealH(G.st, G.rng, { deals: G.dl, stage: G.stage, dry: G.dry });
      G.dl++; G.dry = r.dry; setTray(r.t);
      return;
    }
    const left = G.def.lim + G.bonus - G.used;
    if (left <= 0) { setTray([-1, -1, -1]); return; }
    const t = BB.tray(G.st, G.rng, G.def.tier);
    if (left < 3) {
      const ks = [];
      BB.plan(G.st, t, G.def.goal, 0, null).forEach((m) => { if (ks.length < left && ks.indexOf(m[0]) < 0) ks.push(m[0]); });
      for (let k = 0; ks.length < left && k < 3; k++) if (ks.indexOf(k) < 0) ks.push(k);
      setTray(t.map((x, k) => (ks.indexOf(k) >= 0 ? x : -1)));
    } else setTray(t);
  }
  function simulate(s, r, c) {
    const Pc = P[G.tray[s]], res = BB.place(G.st, Pc, r, c);
    let gain = 0;
    if (res.lines) {
      gain = BB.score(res, G.combo, boardMult());
      if (G.mode !== 'end') gain += res.gems * GEM_PTS + (res.hits + res.broke) * HIT_PTS;
    }
    const board = res.lines ? boardMult() + (BB.count(res.st.R) === 0 ? 1 : 0) : 1;
    return { res, mult: res.lines ? BB.TIER_M[BB.tierOf(res.lines)] : 1, combo: res.lines ? 1 + G.combo : 1, board, gain, pts: Pc.n * UNIT };
  }
  function snapshot() {
    return { st: BB.copy(G.st), col: G.col.slice(), own: G.own.slice(), tray: G.tray.slice(), tid: G.tid.slice(), ni: G.ni, rs: G.rng ? G.rng.s : 0, used: G.used, moves: G.moves, lines: G.lines, bonus: G.bonus, sc: G.score, cb: G.combo, mc: G.maxCombo, bm: G.bestMove, mass: G.mass ? { cls: G.mass.cls, cells: G.mass.cells.slice() } : null };
  }
  function undo() {
    if (!G || G.mode === 'end' || !G.hist.length || G.won || busy || dragging) return;
    const s = G.hist.pop();
    G.st = s.st; G.col = s.col; G.own = s.own; G.tray = s.tray; G.tid = s.tid; G.ni = s.ni; if (G.rng) G.rng.s = s.rs;
    G.used = s.used; G.moves = s.moves; G.lines = s.lines; G.bonus = s.bonus; G.score = s.sc; G.combo = s.cb; G.maxCombo = s.mc; G.bestMove = s.bm; G.mass = s.mass;
    G.over = false; G.loseWhy = ''; G.tool = null;
    fxTok++; closeLayer(); clearGhosts(); fxEl.replaceChildren(); massKey = '';
    sfx('back'); haptic(8);
    resetShown(); renderBoard(); renderTray(true); updateHud(); persist();
  }
  function placeAt(s, r, c) {
    if (!G || G.over || G.won) return false;
    const pid = G.tray[s];
    if (pid < 0 || !BB.fits(G.st, P[pid], r, c)) return false;
    if (G.mode !== 'end') { G.hist.push(snapshot()); if (G.hist.length > 80) G.hist.shift(); }
    const Pc = P[pid], owner = G.tid[s], sm = simulate(s, r, c), res = sm.res, before = G.st, ownB = G.own.slice();
    const placed = Pc.cells.map((q) => (r + q[0]) * 8 + c + q[1]);
    placed.forEach((k) => { G.own[k] = owner; G.col[k] = Pc.col; });
    G.st = res.st; G.tray[s] = -1; G.tid[s] = 0; G.used++; G.moves++; G.lines += res.lines;
    syncCells();
    const clean = res.lines > 0 && BB.count(G.st.R) === 0;
    if (res.lines) { G.combo += res.lines; G.maxCombo = Math.max(G.maxCombo, G.combo); } else G.combo = 0;
    if (clean && G.mode === 'end') G.stage++;
    const pts = sm.pts + sm.gain;
    G.score = Math.min(Number.MAX_SAFE_INTEGER, G.score + pts);
    G.bestMove = Math.max(G.bestMove, pts);
    let newSet = false;
    if (G.tray.every((x) => x < 0)) { deal(); newSet = G.tray.some((x) => x >= 0); }
    renderBoard();
    placed.forEach((k, m) => {
      const u = cells[k].firstElementChild;
      if (u) anim(u, [{ transform: 'scale(1.12)' }, { transform: 'scale(0.93)', offset: 0.5 }, { transform: 'scale(1)' }], { duration: 260, delay: 50 + m * 22, easing: 'ease-out', fill: 'backwards' });
    });
    sfx('drop'); haptic(8);
    let f = 0, h = 0;
    if (res.lines) { const q = lineFx(res, before, ownB, placed, sm.gain, G.score, G.combo, sm.combo); f = q[0]; h = q[1]; }
    if (clean) later(f, () => boardClear());
    renderTray(newSet);
    if (newSet) sfx('deal', { at: 0.08 });
    if (res.lines && sm.combo > 1) {
      const H = { g: G, mv: G.moves, v: sm.combo - 1 };
      comboHold = H;
      later(940, () => { if (comboHold !== H) return; comboHold = null; if (comboKey.indexOf('b|') !== 0) renderCombo(); });
    }
    updateHud(res.lines > 0); persist();
    if (h) later(h, () => updateProgress());
    if (!bestCelebrated && bestBase > 0 && G.score > bestBase) { bestCelebrated = true; later(h + 150, () => celebrateBest()); }
    afterMove(h);
    return true;
  }
  function afterMove(h) {
    const g0 = G;
    if (G.mode === 'end') {
      if (anyFits()) return;
      G.over = true; persist(); busy = true;
      sleep(h + 350).then(() => deathWave()).then(() => { busy = false; if (G === g0) showOver(); });
      return;
    }
    const d = G.def;
    if (BB.goalDone(d.goal, G.st, G.lines)) {
      G.won = true; G.tool = null; renderTools(); renderGoal(); busy = true;
      sleep(h + 350).then(() => { busy = false; if (G === g0) winSeq(); });
      return;
    }
    if (G.used >= d.lim + G.bonus) { lose('pieces', h); return; }
    if (!anyFits()) lose('space', h);
  }
  function lose(why, h) {
    const g0 = G;
    G.over = true; G.loseWhy = why; G.tool = null; busy = true;
    renderTools();
    sleep((h || 0) + 350).then(() => (why === 'space' ? deathWave() : null)).then(() => {
      busy = false;
      if (G !== g0 || !G.over || G.won) return;
      if (why !== 'space') { sfx('lose'); haptic([30, 60, 30]); }
      say('kaybetti/' + why, 'kaybetti: ' + why);
      showLose();
    });
  }
  function costEl(cost) { const c = el('span', 'count cost'); c.innerHTML = IC.coin; c.append(String(cost)); return c; }
  function noCoins(msg) {
    sfx('bad');
    const t = TX('Yeterli altın yok', 'Not enough coins'), sub = TX('Bölüm bitirerek altın kazan.', 'Finish levels to earn coins.');
    if (msg) { msg.textContent = t + '. ' + sub; anim(msg, [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 }); }
    else toast(t, sub);
  }
  function spend(kind, cost, msg) {
    if (save.free[kind] > 0) { save.free[kind]--; store(); return true; }
    if (save.coins < cost) { noCoins(msg); return false; }
    save.coins -= cost; store(); renderCoins(); return true;
  }
  function showLose() {
    const why = G.loseWhy, c = card(why === 'pieces' ? TX('Parçalar bitti', 'Out of pieces') : TX('Yer kalmadı', 'No room left'));
    c.classList.add('lose');
    const msg = el('p', 'muted', why === 'pieces' ? TX('Hedefe az kaldı. 5 parça daha alabilir, geri alabilir ya da baştan başlayabilirsin.', 'You are close. Get 5 more pieces, undo or start over.') : TX('Hiçbir parça sığmıyor. Yeni parça iste, geri al ya da baştan başla.', 'No piece fits. Get new pieces, undo or start over.'));
    c.append(msg);
    const a = el('div', 'actions col');
    if (why === 'pieces') {
      const b = ibtn(IC.plus, TX('5 parça daha', '5 more pieces'), 'primary', () => loseMore(msg));
      b.append(costEl(MORE_COST)); a.append(b);
    } else {
      const b = ibtn(IC.swap, TX('Yeni parçalar', 'New pieces'), 'primary', () => { if (swapTray(msg)) closeLayer(); });
      b.append(costBadge('w', SWAP_COST)); a.append(b);
    }
    if (G.hist.length) a.append(ibtn(IC.undo, TX('Geri al', 'Undo'), '', () => undo()));
    a.append(ibtn(IC.restart, TX('Baştan başla', 'Start over'), '', () => { say('tekrar', 'baştan başladı'); restart(); }));
    a.append(btn(G.mode === 'lv' ? TX('Bölümler', 'Levels') : TX('Ana sayfa', 'Home'), 'link-btn', () => leaveGame()));
    c.append(a); openLayer(c);
  }
  function loseMore(msg) {
    if (!G) return;
    if (save.coins < MORE_COST) { noCoins(msg); return; }
    save.coins -= MORE_COST; store();
    G.bonus += 5; G.over = false; G.loseWhy = '';
    closeLayer(); sfx('buy'); say('ekparca', '5 parça aldı');
    const empty = G.tray.every((x) => x < 0);
    if (empty) deal();
    renderBoard(); renderTray(empty); if (empty) sfx('deal', { at: 0.08 });
    updateHud(); persist();
    if (!anyFits()) lose('space', 0);
  }
  function swapTray(msg) {
    if (!G || G.mode === 'end' || G.won || dragging || busy) return false;
    const idx = [0, 1, 2].filter((k) => G.tray[k] >= 0);
    if (!idx.length) return false;
    if (!spend('w', SWAP_COST, msg)) return false;
    G.hist.push(snapshot());
    let ids = null;
    for (let a = 0; a < 14; a++) { const t = idx.map(() => BB.draw(G.rng, G.def.tier)); ids = t; if (BB.canAll(G.st, t)) break; }
    idx.forEach((k, n) => { G.tray[k] = ids[n]; G.tid[k] = G.ni++; });
    G.over = false; G.loseWhy = ''; G.tool = null;
    sfx('buy'); say('degistir', 'yeni parça aldı');
    renderBoard(); renderTray(true); updateHud(); persist();
    if (!anyFits()) lose('space', 0);
    return true;
  }
  function onTool(k) {
    if (!G || G.mode === 'end' || G.won || dragging || busy) return;
    if (k === 'u') { undo(); return; }
    if (k === 'w') { swapTray(null); return; }
    if (G.tool === 'ham') { G.tool = null; renderTools(); return; }
    if (save.free.h <= 0 && save.coins < HAM_COST) { noCoins(null); return; }
    G.tool = 'ham'; renderTools();
    toast(TX('Çekiç', 'Hammer'), TX('Kırmak istediğin bloğa dokun', 'Tap the block you want to break'));
  }
  function onBoardTap(e) {
    if (!G || G.tool !== 'ham' || busy || dragging || !layer.hidden) return;
    const rc = boardEl.getBoundingClientRect(), c = Math.floor((e.clientX - rc.left - PAD) / cs), r = Math.floor((e.clientY - rc.top - PAD) / cs);
    if (r < 0 || r >= N || c < 0 || c >= N || !kindAt(G.st, r * 8 + c)) { G.tool = null; renderTools(); return; }
    smashAt(r * 8 + c);
  }
  function smashAt(k) {
    const r = k >> 3, j = k & 7, before = G.st, res = BB.smash(G.st, r, j);
    if (!res) { sfx('bad'); return; }
    if (!spend('h', HAM_COST, null)) { G.tool = null; renderTools(); return; }
    G.hist.push(snapshot());
    const kd = kindAt(before, k), ownB = G.own.slice(), wasOver = G.over;
    G.st = res.st; G.tool = null;
    syncCells();
    const add = res.gems * GEM_PTS + (res.hits + res.broke) * HIT_PTS;
    if (add) { G.score += add; G.bestMove = Math.max(G.bestMove, add); }
    if (kd === 'S') {
      renderBoard();
      const t = cells[k].firstElementChild;
      if (t) { t.classList.remove('wob'); void t.offsetWidth; t.classList.add('wob'); }
      const q = cellCenter(k); pt.sparkle(q[0], q[1], 10, 140, ['#9aa5b4', '#ffffff', '#c9d1dc']);
    } else {
      clearFx([k], before);
      if (kd === 'G') gemFly(k, before, ownB, 120);
      renderBoard();
    }
    shake(5, 300, 0); sfx('smash'); haptic(30); say('cekic', 'çekiç kullandı');
    if (add) { const q = cellCenter(k); later(300, () => flyPoints('+' + fmt(add), q[0], q[1], G.score)); }
    renderTray(); updateHud(true); persist();
    if (!add) updateProgress();
    if (BB.goalDone(G.def.goal, G.st, G.lines)) { G.over = false; G.loseWhy = ''; afterMove(add ? 1300 : 300); return; }
    if (wasOver) { G.over = false; G.loseWhy = ''; if (G.used >= G.def.lim + G.bonus) lose('pieces', 300); else if (!anyFits()) lose('space', 300); }
    renderTools();
  }
  function stars(total) {
    const d = G.def, u = G.used;
    if (d.s3) return total >= d.s3 ? 3 : total >= d.s2 ? 2 : 1;
    return u <= d.par ? 3 : u <= d.par + Math.ceil((d.lim - d.par) / 2) ? 2 : 1;
  }
  const lbBoard = (d) => (d.kind === 'lv' ? 'bb-' + d.id : 'bb-gunluk-' + d.d.replace(/-/g, ''));
  function winSeq() {
    if (!G || !G.won) return;
    const b = boardEl.getBoundingClientRect();
    sfx('win'); haptic([20, 40, 20]);
    pt.confetti(b.left + b.width / 2, b.top + b.height * 0.35, 110, PALS[themeOfGame()[1]] || null);
    anim(boardEl, [{ filter: 'brightness(1.5)', transform: 'scale(1.02)' }, { filter: 'brightness(1)', transform: 'scale(1)' }], { duration: 600, easing: 'ease-out' });
    const g0 = G;
    busy = true;
    sleep(700).then(() => { busy = false; if (G === g0) finish(); });
  }
  function finish() {
    const d = G.def, left = Math.max(0, d.lim - G.used), lb = left * LEFT_PTS, total = G.score + lb, s = stars(total);
    let coin = 0, best = 0, title = '';
    if (d.kind === 'lv') {
      const rec = save.lv[d.id] || {}, first = !rec.s;
      coin = 10 + s * 5 + Math.floor(d.i / 10) * 2;
      if (!first && (rec.s || 0) >= s) coin = Math.round(coin * 0.3);
      best = rec.p || 0;
      save.lv[d.id] = Object.assign({}, rec, { s: Math.max(rec.s || 0, s), p: Math.max(best, total) });
      say('bitti', 'bölüm bitti'); say('sonuc/' + s + 'y', 'sonuç: ' + s + ' yıldız');
      if (first && [1, 10, 25, 50, 75, 100].indexOf(d.id) >= 0) say('ilk/' + d.id, 'ilk kez bitirdi: ' + d.id);
      title = s === 3 ? TX('Mükemmel!', 'Perfect!') : TX('Harika!', 'Great!');
    } else {
      const D = save.daily, first = !(D.d === d.d && D.done);
      best = D.pd === d.d ? D.p || 0 : 0; D.pd = d.d; D.p = Math.max(best, total);
      if (first) {
        const y = new Date(); y.setDate(y.getDate() - 1);
        D.streak = D.last === ymd(y) ? D.streak + 1 : 1; D.last = d.d; D.d = d.d; D.done = true;
        coin = 40 + Math.min(10, D.streak) * 5;
      }
      say('bitti', 'bölüm bitti'); say('gunluk/bitti', 'günün bulmacası bitti');
      title = TX('Günün bulmacası tamam!', 'Daily puzzle done!');
    }
    save.coins += coin; store(); renderCoins();
    const isRec = best > 0 && total > best;
    const c = card(title);
    c.classList.add('win');
    const ws = el('div', 'wstars');
    ws.innerHTML = IC.star + IC.star + IC.star;
    c.append(ws);
    const big = el('div', 'big', fmt(MO ? G.score : total));
    c.append(big);
    const bp = el('p', 'bonus');
    if (left) bp.append(TX('Kalan ', ''), el('b', '', String(left)), TX(' parça × ', ' pieces left × ') + fmt(LEFT_PTS) + ' = ', el('b', '', '+' + fmt(lb)));
    else bp.textContent = TX('Kalan parça yok', 'No pieces left');
    c.append(bp);
    const badge = el('div', 'badge-best', TX('Yeni rekor', 'New best'));
    badge.hidden = true; c.append(badge);
    const dl = el('dl', 'stats'), stat = (k, v) => dl.append(el('dt', '', k), el('dd', '', v));
    stat(TX('Parça', 'Pieces'), String(G.used));
    if (d.s3) stat(TX('3 yıldız', '3 stars'), '≥ ' + fmt(d.s3));
    stat(TX('En iyi', 'Best'), fmt(Math.max(best, total)));
    c.append(dl);
    if (coin) { const e = el('div', 'earn'); e.innerHTML = IC.coin; e.append('+' + coin); c.append(e); }
    const slot = el('div', 'rg-lb');
    c.append(slot);
    if (LB) LB.bitti(slot, lbBoard(d), { s: -total, d: 0, p: total });
    const a = el('div', 'actions col');
    if (d.kind === 'lv') {
      if (d.i < LEVELS.length - 1) a.append(ibtn(IC.play, TX('Sonraki bölüm', 'Next level'), 'primary', () => openLevel(d.i + 1)));
    } else a.append(ibtn(IC.play, TX('Bölümlere devam', 'Back to levels'), 'primary', () => { const n = nextLv(); openLevel(n < 0 ? LEVELS.length - 1 : n); }));
    a.append(ibtn(IC.restart, TX('Tekrar oyna', 'Play again'), a.children.length ? '' : 'primary', () => { say('tekrar', 'tekrar oynadı'); restart(); }));
    a.append(btn(d.kind === 'lv' ? TX('Bölümler', 'Levels') : TX('Ana sayfa', 'Home'), 'link-btn', () => leaveGame()));
    c.append(a);
    openLayer(c);
    const svgs = ws.children;
    for (let j = 0; j < svgs.length; j++) {
      if (j >= s) continue;
      const on = () => { if (!svgs[j]) return; svgs[j].classList.add('on'); anim(svgs[j], [{ transform: 'scale(0.3)', opacity: 0.4 }, { transform: 'scale(1.3)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' }); sfx('pop', { step: j * 2 }); };
      if (MO) later(260 + j * 200, on); else on();
    }
    if (!MO) { badge.hidden = !isRec; return; }
    const t0 = performance.now() + 900 * SLOW, from = G.score, dur = (left ? 700 : 1) * SLOW;
    const tick = (now) => {
      if (!big.isConnected) return;
      const k = Math.min(1, Math.max(0, (now - t0) / dur));
      big.textContent = fmt(Math.round(from + (total - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) { requestAnimationFrame(tick); return; }
      if (left) { bump(big); sfx('buy'); }
      if (isRec) { badge.hidden = false; sfx('best'); const g = big.getBoundingClientRect(); pt.confetti(g.left + g.width / 2, g.top, 70); }
    };
    requestAnimationFrame(tick);
  }
  function overCoins() {
    const want = Math.min(60, Math.floor(G.score / 15000)), add = Math.max(0, want - (G.paidC || 0));
    G.paidC = Math.max(G.paidC || 0, want);
    if (add) { save.coins += add; }
    return add;
  }
  function showOver() {
    if (!G || G.mode !== 'end') return;
    if (!G.said) { G.said = true; say('bitti', 'oyun bitti'); say('sonsuz/bitti', 'sonsuz bitti'); say('puan/blok-' + String(Math.max(0, Math.floor(G.score))).length, 'puan basamağı'); }
    const s = bestBase, coin = overCoins();
    if (G.score > (save.best || 0)) save.best = G.score;
    saveRun();
    const n = card(TX('Yer kalmadı', 'No room left'));
    n.classList.add('over');
    n.append(el('p', 'muted', TX('Eldeki parçaların hiçbiri tahtaya sığmıyor.', 'None of your pieces fit on the board.')));
    const o = el('div', 'big', fmt(MO ? 0 : G.score));
    n.append(o);
    const rec = G.score > 0 && G.score > s, r = el('div', 'badge-best', TX('Yeni rekor', 'New best'));
    r.hidden = true; n.append(r);
    const l = el('dl', 'stats'), stat = (k, v) => l.append(el('dt', '', k), el('dd', '', v));
    stat(TX('Çizgi', 'Lines'), String(G.lines));
    stat(TX('En iyi kombo', 'Best combo'), '×' + fmtMult(1 + G.maxCombo));
    stat(TX('En iyi hamle', 'Best move'), fmt(G.bestMove));
    n.append(l);
    if (coin) { const e = el('div', 'earn'); e.innerHTML = IC.coin; e.append('+' + coin); n.append(e); }
    const slot = el('div', 'rg-lb');
    n.append(slot);
    if (LB && G.score > 0) LB.bitti(slot, 'bb-sonsuz', { s: -Math.min(G.score, 99999999999), d: 0, p: G.score });
    const h = el('div', 'actions col');
    if (!G.cont) h.append(ibtn(IC.play, TX('Devam et', 'Continue'), 'primary', () => continueRun()));
    h.append(ibtn(IC.restart, TX('Yeni oyun', 'New game'), G.cont ? 'primary' : '', () => { say('tekrar', 'tekrar oynadı'); finishAndNew(); }));
    h.append(btn(TX('Ana sayfa', 'Home'), 'link-btn', () => { if (G && G.cont) { save.run = null; store(); } showHome(); }));
    n.append(h);
    openLayer(n);
    if (!MO) { r.hidden = !rec; return; }
    const f = performance.now(), d = Math.min(1400, 500 + G.score / 20), sc = G.score;
    const m = (u) => {
      if (!o.isConnected) return;
      const p = Math.min(1, (u - f - 200) / d);
      o.textContent = fmt(Math.round(sc * (p <= 0 ? 0 : 1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(m);
      else if (rec) { r.hidden = false; sfx('best'); const g = o.getBoundingClientRect(); pt.confetti(g.left + g.width / 2, g.top, 90); }
    };
    requestAnimationFrame(m);
  }
  function continueRun() {
    if (!G || G.mode !== 'end' || G.cont || busy) return;
    say('devam', 'devam etti');
    busy = true;
    closeLayer();
    const before = G.st, ownB = G.own.slice(), at = BB.densest(G.st, 4), list = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) list.push((at[0] + i) * 8 + at[1] + j);
    const nx = BB.copy(G.st);
    list.forEach((k) => { const r = k >> 3, b = ~(1 << (k & 7)); nx.R[r] &= b; nx.G[r] &= b; nx.S[r] &= b; nx.K[r] &= b; });
    G.st = nx; G.cont = true; syncCells();
    G.over = !anyFits();
    if (G.over) { deal(); G.over = !anyFits(); }
    clearFx(list.filter((k) => kindAt(before, k)), before);
    const g0 = G;
    sleep(300 + list.length * 20).then(() => {
      busy = false;
      if (G !== g0) return;
      renderBoard();
      cells.forEach((c, w) => {
        const x = c.firstElementChild;
        if (x) anim(x, [{ filter: 'grayscale(1) brightness(0.6)' }, { filter: 'grayscale(0) brightness(1.4)', offset: 0.6 }, { filter: 'none' }], { duration: 420, delay: (rowOf(w) + colOf(w)) * 15 });
      });
      renderTray(true); sfx('deal'); updateHud(); persist();
      if (G.over) showOver();
    });
  }
  function saveRun() {
    if (!G || G.mode !== 'end') return;
    if (G.score > (save.best || 0)) save.best = G.score;
    save.run = { b: BB.toStr(G.st, G.col), t: G.tray.slice(), sc: G.score, cb: G.combo, ms: 0, ln: G.lines, mc: G.maxCombo, sg: G.stage || 0, dr: G.dry || 0, own: G.own.slice(), tid: G.tid.slice(), ni: G.ni, dl: G.dl, rs: G.rng ? G.rng.s : 0, bm: G.bestMove, mv: G.moves, mass: G.mass, paidC: G.paidC || 0, cont: G.cont ? 1 : 0, ov: G.over ? 1 : 0, sd: G.said ? 1 : 0 };
    store();
  }
  function persist() { if (G && G.mode === 'end') saveRun(); }
  function restart() {
    if (!G) return;
    if (G.mode === 'lv') openLevel(G.def.i);
    else if (G.mode === 'day') openDaily();
    else { save.run = null; store(); openEndless(true); }
  }
  function finishAndNew() {
    if (busy) return;
    busy = true;
    if (G && G.mode === 'end') { save.run = null; store(); }
    closeLayer();
    sweepBoard().then(() => {
      busy = false;
      if (!G || G.mode === 'end') openEndless(true, true);
      else restart();
    });
  }
  function renderAll(animate) {
    scoreLbl.textContent = (G.mode === 'lv' ? TX('Bölüm ', 'Level ') + G.def.id : G.mode === 'day' ? TX('Günlük', 'Daily') : TX('Sonsuz', 'Endless')) + ' · ' + TX('Puan', 'Score');
    bestLbl.textContent = TX('En iyi', 'Best');
    homeBtn.innerHTML = G.mode === 'lv' ? IC.grid : IC.home;
    homeBtn.setAttribute('aria-label', G.mode === 'lv' ? TX('Bölümler', 'Levels') : TX('Ana sayfa', 'Home'));
    applyTheme();
    comboKey = ''; boardKey = '';
    updateHud(true); renderBoardChip();
    fit();
    renderBoard(); renderTray(animate);
    animateScore(G.score);
  }
  function startGame(drop) {
    fxTok++; dragging = false; busy = false; target = null;
    closeLayer(); clearGhosts(); fxEl.replaceChildren(); fxTop.querySelectorAll('.callout, .flypts, .flygem').forEach((e) => e.remove());
    massKey = ''; if (massEl) { massEl.remove(); massEl = null; }
    resetShown(); renderAll(true);
    if (drop) dropIn(filledCells(), 120);
  }
  function newGame(def, mode) {
    const fb = BB.fromStr(def.b);
    G = baseG(mode, def, fb.st, fb.col);
    G.rng = new BB.Rng(def.seed);
    deal();
    startGame(true);
    if (!save.help) later(500, () => { if (G && layer.hidden) showHelp(); });
  }
  function openLevel(i) {
    const L = LEVELS[i];
    newGame({ kind: 'lv', i, id: L.id, b: L.b, seed: L.seed, tier: L.tier, goal: L.goal, lim: L.lim, par: L.par, s2: L.s2, s3: L.s3 }, 'lv');
    const tip = i === 0 ? [TX('Parçayı sürükle', 'Drag a piece'), TX('Tahtaya bırak, satır ya da sütunu doldur', 'Drop it and fill a row or column')]
      : L.goal.t.indexOf('g') >= 0 && !LEVELS.slice(0, i).some((x) => x.goal.t.indexOf('g') >= 0) ? [TX('Mücevherler', 'Gems'), TX('Mücevherli satırı ya da sütunu patlat', 'Blast a gem\'s row or column')]
      : L.goal.t.indexOf('s') >= 0 && !LEVELS.slice(0, i).some((x) => x.goal.t.indexOf('s') >= 0) ? [TX('Taşlar', 'Stones'), TX('Taşlar iki patlamada kırılır', 'Stones break after two blasts')] : null;
    const g0 = G;
    if (tip && save.help) later(700, () => { if (G === g0 && layer.hidden) toast(tip[0], tip[1]); });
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
    if (!best) { const F = LEVELS[40]; best = { b: F.b, seed: F.seed, tier: F.tier, goal: F.goal, lim: F.lim, par: F.par, s2: F.s2, s3: F.s3 }; }
    dailyCache = Object.assign({ d }, best);
    return dailyCache;
  }
  function openDaily() {
    const D = dailyDef();
    newGame({ kind: 'daily', d: D.d, b: D.b, seed: D.seed, tier: D.tier, goal: D.goal, lim: D.lim, par: D.par, s2: D.s2, s3: D.s3 }, 'day');
    say('basladi', 'bölüm başladı'); say('mod/gunluk', 'mod: günün bulmacası');
  }
  function openEndless(fresh, noSay) {
    const R = !fresh && save.run && save.run.b ? save.run : null;
    let st, col, own = null;
    if (R) { const fb = BB.fromStr(R.b); st = fb.st; col = fb.col; } else { st = BB.empty(); col = new Array(64).fill(-1); }
    if (R && R.own && R.own.length === 64) own = R.own.map((o, k) => (col[k] < 0 ? -1 : +o || 0));
    G = baseG('end', { kind: 'end' }, st, col, own);
    G.rng = new BB.Rng(R && R.rs ? R.rs : (Math.random() * 4294967296) >>> 0);
    if (R) {
      G.score = R.sc || 0; G.combo = R.cb || 0; G.lines = R.ln || 0; G.maxCombo = R.mc || 0; G.stage = R.sg || 0; G.dry = R.dr || 0;
      G.dl = typeof R.dl === 'number' ? R.dl : 5; G.bestMove = R.bm || 0; G.moves = R.mv || 0; G.paidC = R.paidC || 0; G.cont = !!R.cont; G.said = !!R.sd;
      G.ni = Math.max(1, R.ni || 1);
      if (R.mass && R.mass.cls && R.mass.cells && R.mass.cells.length) G.mass = { cls: String(R.mass.cls), cells: R.mass.cells.filter((x) => x && x.length === 2) };
      if (R.t && R.t.length === 3 && R.t.some((x) => x >= 0 && P[x])) {
        for (let s = 0; s < 3; s++) { const id = R.t[s] >= 0 && P[R.t[s]] ? R.t[s] : -1; G.tray[s] = id; G.tid[s] = id >= 0 ? (R.tid && R.tid[s] ? R.tid[s] : G.ni++) : 0; }
      } else deal();
    } else deal();
    startGame(!R);
    const first = !save.tips.end;
    if (first && save.help) { later(700, () => { if (G && G.mode === 'end' && layer.hidden) toast(TX('Kombo yap', 'Make combos'), TX('Art arda patlat, puan katlansın', 'Blast lines back to back to multiply points')); }); save.tips.end = 1; store(); }
    if (!noSay) { say('basladi', 'oyun başladı'); say('mod/sonsuz', 'mod: sonsuz'); }
    if (!save.help) later(500, () => { if (G && layer.hidden) showHelp(); });
    if (R && R.ov) { G.over = true; later(300, () => { if (G && G.mode === 'end' && G.over) { deathWave(true).then(() => showOver()); } }); }
    else if (!anyFits()) { G.over = true; persist(); busy = true; sleep(400).then(() => deathWave()).then(() => { busy = false; showOver(); }); }
  }
  function openLayer(t) {
    layerToken++; layer.classList.remove('closing');
    const full = t.classList.contains('home') || t.classList.contains('page');
    layer.classList.toggle('full', full);
    layer.classList.toggle('home-bg', full || (menuFromHome && t.classList.contains('menu')));
    layer.replaceChildren(t); layer.hidden = false;
  }
  function closeLayer() {
    menuFromHome = false;
    if (layer.hidden) return;
    const t = ++layerToken;
    const e = () => { if (t === layerToken) { layer.hidden = true; layer.classList.remove('closing', 'full', 'home-bg'); layer.replaceChildren(); } };
    if (!MO) { e(); return; }
    layer.classList.add('closing'); setTimeout(e, 170);
  }
  function card(t) { const e = el('div', 'card'); e.setAttribute('role', 'dialog'); e.append(el('h2', '', t)); return e; }
  function segmented(name, opts, cur, fn) {
    const o = el('div', 'seg');
    o.setAttribute('role', 'radiogroup'); o.setAttribute('aria-label', name);
    opts.forEach((x) => {
      const b = btn(x[1], x[0] === cur ? 'on' : '', () => fn(x[0], b));
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(x[0] === cur));
      o.append(b);
    });
    return o;
  }
  function logo() {
    const t = el('div', 'logo');
    t.setAttribute('aria-label', TX('Blok Bulmaca', 'Block Puzzle'));
    let e = 0;
    (EN ? ['BLOCK', 'PUZZLE'] : ['BLOK', 'BULMACA']).forEach((w) => {
      const n = el('div', 'logo-row');
      for (let k = 0; k < w.length; k++) {
        const i = el('div', 'tile ' + kcls(e));
        i.append(el('span', 'l', w[k]));
        i.style.setProperty('--i', String(e++));
        n.append(i);
      }
      t.append(n);
    });
    return t;
  }
  function modeArt(list, owner) {
    const g = el('div', 'mode-art');
    list.forEach((q) => {
      const t = mkTile(OCOL[((owner % 6) + 6) % 6], q[2]);
      t.style.gridRow = String(q[0] + 1); t.style.gridColumn = String(q[1] + 1);
      g.append(t);
    });
    return g;
  }
  function backBtn(fn) {
    const b = btn('', 'icon-btn', fn);
    b.innerHTML = IC.back; b.setAttribute('aria-label', TX('Geri', 'Back'));
    return b;
  }
  function pageCard(cls, title, pills) {
    const s = el('div', 'card page ' + cls);
    s.setAttribute('role', 'dialog');
    const top = el('div', 'page-top');
    top.append(backBtn(() => showHome()), el('h2', '', title), pills || el('div', 'pills'));
    s.append(top);
    return s;
  }
  function liveRun() {
    const R = save.run;
    return !!(R && R.b && ((R.mv || 0) > 0 || (R.sc || 0) > 0) && !(R.ov && R.cont));
  }
  function showHome() {
    if (busy) return;
    persist();
    if (G && G.tool) { G.tool = null; renderTools(); }
    applyTheme();
    const s = el('div', 'card home');
    s.setAttribute('role', 'dialog');
    const a = el('a');
    a.id = 'siteHome'; a.href = '../?lang=' + (EN ? 'en' : 'tr');
    a.setAttribute('aria-label', TX('RIDS Games ana sayfa', 'RIDS Games home'));
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5"/></svg>';
    const top = el('div', 'home-top');
    if (LB) {
      const b = btn('', 'icon-btn', () => showRecords());
      b.id = 'home-lb'; b.innerHTML = IC.trophy; b.setAttribute('aria-label', TX('Sıralama', 'Leaderboard'));
      top.append(b);
    }
    const g = btn('', 'icon-btn', () => { menuFromHome = true; openMenu(); });
    g.id = 'home-gear'; g.innerHTML = GEAR; g.setAttribute('aria-label', TX('Ayarlar', 'Settings'));
    top.append(g);
    const mid = el('div', 'home-mid');
    s.append(a, top, mid);
    mid.append(logo(), el('p', 'muted pick', TX('Bir mod seç', 'Choose a mode')));
    const nx = nextLv(), stars = totalStars(), D = save.daily, dDone = D.d === today() && D.done, last = save.last || 'lv';
    const modes = el('div', 'modes');
    [
      ['lv', TX('Bölümler', 'Levels'), TX(LEVELS.length + ' bölüm. Hedefi tamamla, yıldız topla.', LEVELS.length + ' levels. Reach the goal, collect stars.'),
        [[0, 0, 'B'], [1, 0, 'G'], [1, 1, 'B'], [1, 2, 'B']], 0,
        [nx < 0 ? TX('Hepsi bitti', 'All done') : TX('Bölüm ', 'Level ') + (nx + 1), stars ? stars + '/' + LEVELS.length * 3 + ' ' + TX('yıldız', 'stars') : ''], ''],
      ['end', TX('Sonsuz', 'Endless'), TX('Yer kaldıkça devam et, kombo yap, rekor kır.', 'Keep going while there is room. Combo and set a record.'),
        [[0, 0, 'B'], [0, 1, 'B'], [1, 0, 'B'], [1, 1, 'B']], 3,
        [save.best > 0 ? TX('En iyi ', 'Best ') + fmt(save.best) : ''], liveRun() ? TX('Yarım oyun', 'In progress') : ''],
      ['day', TX('Günün Bulmacası', 'Daily Puzzle'), TX('Her gün yeni bir bulmaca.', 'A new puzzle every day.'),
        [[0, 1, 'S'], [1, 0, 'B'], [1, 1, 'B'], [1, 2, 'B']], 4,
        [dDone ? TX('Bugün bitti', 'Done today') : '', D.streak && D.last ? TX('Seri ' + D.streak + ' gün', 'Streak ' + D.streak + (D.streak === 1 ? ' day' : ' days')) : ''], ''],
    ].forEach((m) => {
      const p = el('button', 'mode-card' + (m[0] === last ? ' last' : ''));
      p.type = 'button'; p.id = 'mod-' + m[0];
      const w = el('div', 'mode-text');
      w.append(el('b', 'mode-name', m[1]), el('span', 'mode-desc', m[2]));
      const f = el('div', 'mode-foot');
      m[5].forEach((x) => { if (x) f.append(el('span', 'mode-best', x)); });
      if (m[6]) f.append(el('span', 'mode-live', m[6]));
      if (f.childElementCount) w.append(f);
      p.append(modeArt(m[3], m[4]), w);
      p.addEventListener('click', () => chooseMode(m[0]));
      modes.append(p);
    });
    mid.append(modes);
    openLayer(s);
  }
  function chooseMode(k) {
    if (busy) return;
    sound.unlock();
    save.last = k; store();
    if (k === 'lv') { showLevels(); return; }
    if (k === 'end') {
      if (G && G.mode === 'end' && !(G.over && G.cont)) { closeLayer(); applyTheme(); if (G.over) showOver(); return; }
      openEndless(false);
      return;
    }
    if (G && G.mode === 'day' && G.def.d === today() && !G.won && !G.over && G.moves > 0) { closeLayer(); applyTheme(); return; }
    openDaily();
  }
  function leaveGame() {
    if (dragging || busy) return;
    persist(); clearGhosts();
    if (G && G.tool) { G.tool = null; renderTools(); }
    if (G && G.mode === 'lv') showLevels(); else showHome();
  }
  function showLevels() {
    if (busy) return;
    persist();
    const nx = nextLv(), wn = worldOf(Math.max(0, nx));
    setTheme(wn.bg, wn.pal, 0);
    const pills = el('div', 'pills'), sp = el('span', 'cpill'), cp = el('span', 'cpill');
    sp.innerHTML = IC.star; sp.append(totalStars() + '/' + LEVELS.length * 3);
    cp.innerHTML = IC.coin; cp.append(String(save.coins));
    pills.append(sp, cp);
    const s = pageCard('levels', TX('Bölümler', 'Levels'), pills), body = el('div', 'page-body');
    for (let w = 0; w * GROUP < LEVELS.length; w++) {
      const W = WORLDS[Math.min(w, WORLDS.length - 1)], a = w * GROUP, b = Math.min(LEVELS.length, a + GROUP), sec = el('section', 'world'), h = el('h3', '', TX(W.tr, W.en));
      let ws = 0;
      for (let i = a; i < b; i++) ws += starsOf(i);
      h.append(el('small', '', (a + 1) + '-' + b + ' · ' + ws + '/' + (b - a) * 3));
      const grid = el('div', 'lv-grid');
      for (let i = a; i < b; i++) {
        const L = LEVELS[i], open = unlocked(i), st = starsOf(i);
        const e = el('button', 'lv' + (open ? '' : ' lock') + (open && i === nx ? ' next' : '') + (st === 3 ? ' full3' : ''));
        e.type = 'button';
        e.append(el('b', '', String(i + 1)));
        if (open) {
          const ss = el('span', 'st');
          ss.innerHTML = [0, 1, 2].map((k) => (k < st ? IC.star.replace('<svg', '<svg class="on"') : IC.star)).join('');
          e.append(ss);
          const gi = L.goal.t === 'l' ? IC.goalL : L.goal.t === 's' ? IC.stone : IC.gem;
          e.insertAdjacentHTML('beforeend', gi.replace('<svg', '<svg class="gi"'));
          e.setAttribute('aria-label', TX('Bölüm ' + (i + 1) + ', ' + st + ' yıldız', 'Level ' + (i + 1) + ', ' + st + ' stars'));
          e.addEventListener('click', () => {
            if (G && G.mode === 'lv' && G.def.i === i && !G.won && !G.over && G.moves > 0) { closeLayer(); applyTheme(); return; }
            openLevel(i);
          });
        } else {
          e.insertAdjacentHTML('beforeend', IC.lock);
          e.disabled = true;
          e.setAttribute('aria-label', TX('Bölüm ' + (i + 1) + ', kilitli', 'Level ' + (i + 1) + ', locked'));
        }
        grid.append(e);
      }
      sec.append(h, grid);
      body.append(sec);
    }
    s.append(body);
    openLayer(s);
    setTimeout(() => { const e = body.querySelector('.lv.next'); if (e && body.isConnected) body.scrollTop = Math.max(0, e.offsetTop - body.clientHeight / 2 + e.offsetHeight / 2); }, 30);
  }
  let recTab = 0, recNo = 0;
  function showRecords() {
    if (!LB || busy) return;
    const s = pageCard('records', TX('Sıralama', 'Leaderboard')), body = el('div', 'page-body');
    const names = [TX('Sonsuz', 'Endless')].concat(WORLDS.map((w) => TX(w.tr, w.en)));
    const tabs = segmented(TX('Sıralama', 'Leaderboard'), names.map((n, i) => [i, n]), recTab, (i) => {
      if (i === recTab) return;
      recTab = i;
      tabs.querySelectorAll('.btn').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-checked', String(k === i)); });
      fillRecords(body);
    });
    tabs.classList.add('tabs');
    s.append(tabs, body);
    openLayer(s);
    fillRecords(body);
  }
  function fillRecords(body) {
    const ti = recTab, no = ++recNo;
    body.scrollTop = 0;
    body.replaceChildren(el('p', 'rec-note', TX('Yükleniyor…', 'Loading…')));
    const ids = ti ? LEVELS.slice((ti - 1) * GROUP, ti * GROUP).map((L) => L.id) : [];
    const dk = 'bb-gunluk-' + today().replace(/-/g, '');
    const boards = ti ? [dk].concat(ids.map((id) => 'bb-' + id)) : ['bb-sonsuz'];
    const pv = (x) => (x.d === 0 ? fmt(x.p) + ' ' + TX('puan', 'pts') : x.p + ' ' + TX('parça', 'pieces') + ' · ' + RidsSiralama.sure(x.d));
    let all;
    try { all = Promise.all(boards.map((b) => LB.tumListe(b))); } catch (e) { all = Promise.reject(e); }
    all.then((res) => {
      if (no !== recNo || !body.isConnected) return;
      const uid = LB.benimUid(), box = el('div', 'rrows');
      let n = 0;
      if (!ti) {
        const v = res[0] || [];
        v.slice(0, 30).forEach((x) => {
          n++;
          const r = 1 + v.filter((y) => y.s < x.s).length;
          const row = btn('', 'rrow' + (uid && x.uid === uid ? ' me' : ''), () => LB.ac('bb-sonsuz', 'tum'));
          row.append(el('b', 'no', String(r)), el('span', 'nm', x.n), el('span', 'pt', fmt(x.p)));
          box.append(row);
        });
      } else {
        const add = (v, board, label) => {
          if (!v || !v.length) return;
          n++;
          const top = v[0], mine = uid ? v.find((x) => x.uid === uid) : null, r = mine ? 1 + v.filter((x) => x.s < mine.s).length : 0;
          const row = btn('', 'rrow' + (r === 1 ? ' me' : ''), () => LB.ac(board, 'tum'));
          const nm = el('span', 'nm', top.n);
          if (mine) nm.append(el('small', '', TX('Sen', 'You') + ': ' + r + '. · ' + pv(mine)));
          row.append(el('b', 'no', label), nm, el('span', 'pt', pv(top)));
          box.append(row);
        };
        add(res[0], dk, TX('Gün', 'Day'));
        ids.forEach((id, k) => add(res[k + 1], 'bb-' + id, String(id)));
      }
      body.replaceChildren(n ? box : el('p', 'rec-note', ti ? TX('Bu bölümleri henüz kimse sıralamaya girerek bitirmedi.', 'Nobody has finished these levels on the leaderboard yet.') : TX('Sonsuz modda henüz kimse sıralamaya girmedi.', 'Nobody is on the endless leaderboard yet.')));
    }, () => {
      if (no !== recNo || !body.isConnected) return;
      const p = el('p', 'rec-note', TX('Sıralama yüklenemedi.', 'Could not load the leaderboard.'));
      p.append(el('br'), btn(TX('Tekrar dene', 'Try again'), '', () => fillRecords(body)));
      body.replaceChildren(p);
    });
  }
  function openMenu() {
    if (dragging || busy) return;
    const still = !layer.hidden && !!layer.querySelector('.card.menu');
    const s = card(TX('Menü', 'Menu'));
    s.classList.add('menu');
    if (still) s.classList.add('still');
    const n = el('div', 'panel');
    const row = (svg, name, ctl) => { const p = el('div', 'set'), g = el('span', 'set-name'); g.innerHTML = svg; g.append(name); p.append(g, ctl); n.append(p); };
    const sw = (label, on, fn) => {
      const g = el('button', 'sw' + (on ? ' on' : ''));
      g.type = 'button'; g.setAttribute('role', 'switch'); g.setAttribute('aria-checked', String(on)); g.setAttribute('aria-label', label);
      g.append(el('i'));
      g.addEventListener('click', () => { fn(!on); store(); openMenu(); });
      return g;
    };
    row(IC.sound, TX('Ses', 'Sound'), sw(TX('Ses', 'Sound'), save.sfx !== false, (v) => { save.sfx = v; sound.on = v; if (v) { sound.unlock(); sfx('tap'); } }));
    if (typeof navigator.vibrate === 'function') row(IC.vib, TX('Titreşim', 'Haptics'), sw(TX('Titreşim', 'Haptics'), save.vib !== false, (v) => { save.vib = v; if (v) vib(15); }));
    row(IC.globe, TX('Dil', 'Language'), segmented(TX('Dil', 'Language'), [['tr', 'Türkçe'], ['en', 'English']], EN ? 'en' : 'tr', (v) => {
      if ((v === 'en') === EN) return;
      persist();
      try { localStorage.setItem('lang', v); } catch (e) {}
      location.replace(location.pathname + '?lang=' + v);
    }));
    s.append(n);
    const h = el('div', 'actions col');
    if (menuFromHome || !G) h.append(btn(TX('Geri', 'Back'), 'primary', () => showHome()));
    else h.append(ibtn(IC.restart, G.mode === 'end' ? TX('Yeni oyun', 'New game') : TX('Baştan başla', 'Restart'), '', () => confirmNew()), ibtn(IC.play, TX('Devam et', 'Resume'), 'primary', () => closeLayer()));
    s.append(h);
    if (!menuFromHome && G) s.append(btn(TX('Nasıl oynanır', 'How to play'), 'link-btn', () => showHelp()));
    openLayer(s);
  }
  function confirmNew() {
    if (!G || G.moves === 0 || G.over) { finishAndNew(); return; }
    const e = card(G.mode === 'end' ? TX('Bu oyun bitsin mi?', 'End this game?') : TX('Bölüm baştan başlasın mı?', 'Restart this level?'));
    e.classList.add('confirm');
    const s = el('div', 'actions');
    s.append(btn(TX('Vazgeç', 'Cancel'), '', () => openMenu()), btn(TX('Evet', 'Yes'), 'primary', () => finishAndNew()));
    e.append(s);
    openLayer(e);
  }
  function helpSeen() { save.help = true; store(); closeLayer(); }
  function showHelp() {
    const e = card(TX('Nasıl oynanır', 'How to play'));
    e.classList.add('help');
    const s = el('ol', 'rules');
    [
      TX('Parçaları tahtaya sürükle. Bir satır ya da sütun tamamen dolunca patlar ve puan kazandırır.', 'Drag pieces onto the board. A full row or column bursts and scores points.'),
      TX('Parçalar dönmez. Üç parçanın hepsini yerleştirince yenileri gelir.', 'Pieces do not rotate. Place all three to get new ones.'),
      TX('Sonsuz modda hiçbir parça sığmazsa oyun biter.', 'In endless mode the game ends when no piece fits.'),
      TX('Bölümlerde hedefi parçalar bitmeden tamamla. Mücevherli satırı ya da sütunu patlatınca mücevheri alırsın. Taşlar iki patlamada kırılır.', 'In levels, reach the goal before the pieces run out. Burst a gem\'s row or column to collect it. Stones break after two bursts.'),
      TX('Bölümlerde geri alma ücretsiz. Çekiç ve parça değiştirme altınla çalışır.', 'In levels, undo is free. The hammer and new pieces cost coins.'),
    ].forEach((t) => s.append(el('li', '', t)));
    e.append(s, el('h3', '', TX('Puan', 'Score')));
    const d = el('dl', 'boosts');
    [
      [TX('Kare', 'Cell'), TX('Tahtaya koyduğun her kare ' + fmt(UNIT) + ' puan.', 'Every cell you place scores ' + fmt(UNIT) + '.')],
      [TX('Hat çarpanı', 'Line multiplier'), TX('Patlayan her kare ' + fmt(UNIT) + ' puan. Aynı anda patlayan hat sayısına göre katlanır: 1 hat ×2, 2 hat ×3, 3 hat ×4, 4 hat ×6, 5 hat ×8, 6 hat ×12.', 'Every burst cell scores ' + fmt(UNIT) + ', multiplied by the lines burst at once: 1 line ×2, 2 lines ×3, 3 lines ×4, 4 lines ×6, 5 lines ×8, 6 lines ×12.')],
      [TX('Kombo', 'Combo'), TX('Üst üste patlattıkça kombo çarpanı büyür: patlayan her hat sonraki patlamanın çarpanını 1 artırır (×2, ×3, ×4...). Hat patlatmayan hamlede sıfırlanır.', 'Burst lines back to back to grow the combo multiplier: every line you burst adds 1 to the next burst\'s multiplier (×2, ×3, ×4...). A move without a burst resets it.')],
      [TX('Temiz tahta', 'Clear board'), TX('Tahtayı tamamen boşaltan patlamanın çarpanı 1 artar. Sonsuz modda bu artış kalıcıdır ve tahtanın rengi değişir.', 'A burst that empties the board gets +1 multiplier. In endless mode it stays for the rest of the game and the board changes colour.')],
      [TX('Bölüm puanı', 'Level score'), TX('Mücevher ' + fmt(GEM_PTS) + ', taş vuruşu ' + fmt(HIT_PTS) + ', bölüm bitince kalan her parça ' + fmt(LEFT_PTS) + ' puan. Yıldızları puan belirler.', 'Gem ' + fmt(GEM_PTS) + ', stone hit ' + fmt(HIT_PTS) + ', every piece left at the end ' + fmt(LEFT_PTS) + ' points. Your score decides the stars.')],
    ].forEach((x) => d.append(el('dt', '', x[0]), el('dd', '', x[1])));
    e.append(d);
    const a = el('div', 'actions sticky');
    a.append(btn(save.help ? TX('Tamam', 'OK') : TX('Başla', 'Start'), 'primary', () => helpSeen()));
    e.append(a);
    openLayer(e);
  }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (dragging) return;
      if (layer.hidden) { if (G && !busy) leaveGame(); return; }
      const c = layer.querySelector('.card');
      if (!c || c.classList.contains('home') || c.matches('.over, .win, .lose')) return;
      if (c.classList.contains('confirm')) openMenu();
      else if (c.classList.contains('menu') && menuFromHome) showHome();
      else if (c.classList.contains('page')) showHome();
      else if (c.classList.contains('help')) helpSeen();
      else closeLayer();
      return;
    }
    if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey) && layer.hidden && G) { e.preventDefault(); onTool('u'); }
  });
  addEventListener('pagehide', () => persist());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { persist(); sound.suspend(); } else sound.resume();
  });

  window.__bb = {
    open: (i) => openLevel(i), daily: () => openDaily(), endless: (f) => openEndless(f), place: (s, r, c) => placeAt(s, r, c),
    home: () => showHome(), levels: () => showLevels(), menu: () => openMenu(), help: () => showHelp(), records: () => showRecords(),
    get G() { return G; },
    plan: () => {
      const idx = [0, 1, 2].filter((k) => G.tray[k] >= 0);
      const m = BB.plan(G.st, idx.map((k) => G.tray[k]), G.def.goal || { t: 'l', n: 99 }, 0, new BB.Rng(1));
      return m ? m.map((x) => [idx[x[0]], x[1], x[2]]) : null;
    },
  };
  backdrop(); fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fit());
  showHome();
})();
