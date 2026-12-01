'use strict';
(function (root) {
  const L = [
    { id: '1', name: 'İlk Akın', fort: { hp: 160 }, gates: [{ x: 4.5, y: 9, w: 2.6, op: 'x', n: 2 }], enemy: { every: 3, n: 2, start: 4, mul: 0.6 }, tip: 'Basılı tut ve kaydır: kalabalığı kapıdan geçir' },
    { id: '2', name: 'İki Yol', fort: { hp: 350 }, gates: [{ x: 2.3, y: 9, w: 2.4, op: 'x', n: 3 }, { x: 6.7, y: 9, w: 2.4, op: '+', n: 3 }], enemy: { every: 2.6, n: 3, start: 3, mul: 1.2 }, tip: 'Büyük çarpanı seç' },
    { id: '3', name: 'Kayan Kapı', fort: { hp: 440 }, gates: [{ x: 4.5, y: 8, w: 2.2, op: 'x', n: 3, mx: 2.4, ms: 1.1 }], enemy: { every: 2.4, n: 4, start: 3, mul: 1.8 } },
    { id: '4', name: 'Tuzak', fort: { hp: 470 }, gates: [{ x: 2.5, y: 10, w: 2.6, op: 'x', n: 2 }, { x: 6.5, y: 10, w: 2.6, op: '/', n: 2 }, { x: 4.5, y: 6.5, w: 2.4, op: 'x', n: 2, mx: 2, ms: 0.9 }], enemy: { every: 2.3, n: 5, start: 3, mul: 1.69 }, tip: 'Kırmızı kapı kalabalığı böler' },
    { id: '5', name: 'Duvar', fort: { hp: 450 }, gates: [{ x: 4.5, y: 7, w: 2.4, op: 'x', n: 4 }, { x: 1.5, y: 11, w: 2.2, op: 'x', n: 2 }], walls: [{ x: 4.5, y: 10, w: 3.4, h: 0.5 }], enemy: { every: 2.2, n: 5, start: 3, mul: 0.43 } },
    { id: '6', name: 'Dev Geliyor', fort: { hp: 1230 }, gates: [{ x: 4.5, y: 9.5, w: 2.4, op: 'x', n: 3, mx: 2.2, ms: 1.2 }, { x: 4.5, y: 6, w: 3, op: '+', n: 8 }], enemy: { every: 2.3, n: 5, brute: 3, start: 3, mul: 4.2 }, tip: 'İri düşmanı çok askerle durdur' },
    { id: '7', name: 'Çift Kat', fort: { hp: 630 }, gates: [{ x: 2.5, y: 11, w: 2.4, op: 'x', n: 2, mx: 1.5, ms: 1.3 }, { x: 6.5, y: 7.5, w: 2.4, op: 'x', n: 3, mx: 1.5, ms: 1 }], enemy: { every: 2.1, n: 6, brute: 3, start: 3, mul: 0.99 } },
    { id: '8', name: 'Kale Kapısı', fort: { hp: 620, w: 3.2 }, gates: [{ x: 4.5, y: 11, w: 2, op: 'x', n: 3, mx: 2.6, ms: 1.4 }, { x: 2.5, y: 7, w: 2.2, op: 'x', n: 2 }, { x: 6.5, y: 7, w: 2.2, op: '/', n: 3 }], enemy: { every: 2, n: 6, brute: 3, start: 3, mul: 1.26 }, boss: { every: 4.2, r: 1.0, warn: 1.3, first: 6 }, tip: 'Patron kale bomba atar: kırmızı halkadan kaç' },

    { id: '9', name: 'Dar Geçit', fort: { hp: 810 }, gates: [{ x: 4.5, y: 8, w: 1.6, op: 'x', n: 4 }], walls: [{ x: 1.6, y: 10.5, w: 3.2, h: 0.5 }, { x: 7.4, y: 10.5, w: 3.2, h: 0.5 }], enemy: { every: 2, n: 7, brute: 3, start: 3, mul: 1.53 } },
    { id: '10', name: 'Sarkaç Duvar', fort: { hp: 550 }, gates: [{ x: 4.5, y: 7, w: 3, op: 'x', n: 3 }], walls: [{ x: 4.5, y: 10.5, w: 2.6, h: 0.5, mx: 2.4, ms: 0.8 }], enemy: { every: 1.9, n: 7, brute: 3, start: 3, mul: 0.94 } },
    { id: '11', name: 'Üç Kapı', fort: { hp: 1280 }, gates: [{ x: 1.6, y: 10, w: 2.4, op: 'x', n: 2 }, { x: 4.5, y: 10, w: 2.4, op: '/', n: 2 }, { x: 7.4, y: 10, w: 2.4, op: 'x', n: 2 }, { x: 4.5, y: 6.5, w: 2, op: 'x', n: 4, mx: 2.8, ms: 1.2 }], enemy: { every: 1.9, n: 8, brute: 3, start: 3, mul: 0.57 } },
    { id: '12', name: 'Yığın', fort: { hp: 2070 }, gates: [{ x: 4.5, y: 11.2, w: 3.6, op: '+', n: 6 }, { x: 4.5, y: 8.4, w: 2.2, op: 'x', n: 2, mx: 2.5, ms: 1.5 }, { x: 4.5, y: 5.6, w: 2.2, op: 'x', n: 2, mx: 2.5, ms: 1.1, ph: 2 }], enemy: { every: 1.8, n: 8, brute: 3, start: 3, mul: 4.56 } },
    { id: '13', name: 'Kaçamak', fort: { hp: 860 }, gates: [{ x: 2, y: 8, w: 2.2, op: 'x', n: 3, mx: 1, ms: 2 }, { x: 7, y: 8, w: 2.2, op: '/', n: 2, mx: 1, ms: 2 }], walls: [{ x: 4.5, y: 11, w: 2, h: 0.5 }, { x: 4.5, y: 5.5, w: 3, h: 0.5 }], enemy: { every: 1.8, n: 8, brute: 3, start: 3, mul: 0.21 } },
    { id: '14', name: 'Hızlı Çarpan', fort: { hp: 1300 }, gates: [{ x: 4.5, y: 9, w: 1.8, op: 'x', n: 5, mx: 3, ms: 1.9 }], enemy: { every: 1.7, n: 9, brute: 3, start: 3, mul: 0.96 } },
    { id: '15', name: 'Labirent', fort: { hp: 1380 }, gates: [{ x: 1.5, y: 7.5, w: 2.4, op: 'x', n: 3 }, { x: 7.5, y: 9.5, w: 2, op: 'x', n: 2 }], walls: [{ x: 3, y: 11, w: 6, h: 0.5 }, { x: 6, y: 7.5, w: 6, h: 0.5 }], enemy: { every: 1.8, n: 9, brute: 3, start: 3, mul: 1.94 } },
    { id: '16', name: 'Dev Ordusu', fort: { hp: 910, w: 3.2 }, gates: [{ x: 4.5, y: 10.5, w: 2.4, op: 'x', n: 3, mx: 2.2, ms: 1.3 }, { x: 4.5, y: 7, w: 2.4, op: 'x', n: 2, mx: 2.2, ms: 1.3, ph: 3 }], enemy: { every: 2, n: 8, brute: 2, bhp: 16, start: 3, mul: 0.98 }, boss: { every: 3.4, r: 1.1, warn: 1.2, first: 5 } },

    { id: '17', name: 'Sur', fort: { hp: 1390 }, gates: [{ x: 4.5, y: 11, w: 2, op: 'x', n: 2 }, { x: 4.5, y: 6.5, w: 3, op: 'x', n: 3 }], walls: [{ x: 2, y: 9, w: 2.6, h: 0.5, mx: 1.2, ms: 1 }, { x: 7, y: 9, w: 2.6, h: 0.5, mx: 1.2, ms: 1 }], enemy: { every: 1.7, n: 10, brute: 3, bhp: 14, start: 3, mul: 1.69 } },
    { id: '18', name: 'Bölücüler', fort: { hp: 820 }, gates: [{ x: 4.5, y: 11.5, w: 2.4, op: 'x', n: 3, mx: 2.6, ms: 1.1 }, { x: 2, y: 8.5, w: 2.6, op: '/', n: 2, mx: 1.4, ms: 1.6 }, { x: 7, y: 8.5, w: 2.6, op: '/', n: 2, mx: 1.4, ms: 1.6 }, { x: 4.5, y: 5.5, w: 2.4, op: 'x', n: 2 }], enemy: { every: 1.7, n: 10, brute: 3, bhp: 14, start: 3, mul: 0.59 } },
    { id: '19', name: 'Kıskaç', fort: { hp: 1280 }, gates: [{ x: 4.5, y: 9, w: 2, op: 'x', n: 4, mx: 2.8, ms: 1.6 }], walls: [{ x: 4.5, y: 12, w: 2.2, h: 0.5 }], enemy: { every: 1.5, n: 10, brute: 3, bhp: 14, start: 2.5, mul: 0.18 } },
    { id: '20', name: 'Zikzak', fort: { hp: 1510 }, gates: [{ x: 7, y: 10, w: 2.2, op: 'x', n: 2 }, { x: 2, y: 7, w: 2.2, op: 'x', n: 3 }], walls: [{ x: 3.3, y: 11.3, w: 6.6, h: 0.5 }, { x: 5.7, y: 8.6, w: 6.6, h: 0.5 }], enemy: { every: 1.6, n: 10, brute: 3, bhp: 14, start: 3, mul: 0.71 } },
    { id: '21', name: 'Fırtına', fort: { hp: 1170 }, gates: [{ x: 4.5, y: 11, w: 2, op: 'x', n: 2, mx: 2.8, ms: 2.1 }, { x: 4.5, y: 8, w: 2, op: 'x', n: 3, mx: 2.8, ms: 1.7, ph: 1 }, { x: 4.5, y: 5, w: 2, op: '/', n: 2, mx: 2.8, ms: 1.3, ph: 2 }], enemy: { every: 1.5, n: 11, brute: 3, bhp: 15, start: 3, mul: 0.49 } },
    { id: '22', name: 'Kuşatma', fort: { hp: 1790, w: 3.4 }, gates: [{ x: 2, y: 10, w: 2.6, op: 'x', n: 3 }, { x: 7, y: 10, w: 2.6, op: 'x', n: 3 }, { x: 4.5, y: 6.5, w: 2.6, op: 'x', n: 2, mx: 2.5, ms: 1 }], walls: [{ x: 4.5, y: 11.8, w: 1.8, h: 0.5 }], enemy: { every: 1.4, n: 11, brute: 2, bhp: 16, start: 3, mul: 0.09 } },
    { id: '23', name: 'Son Hat', fort: { hp: 2130 }, gates: [{ x: 4.5, y: 12, w: 3, op: '+', n: 4 }, { x: 4.5, y: 9.4, w: 1.8, op: 'x', n: 3, mx: 2.9, ms: 1.5 }, { x: 4.5, y: 6.4, w: 1.8, op: 'x', n: 2, mx: 2.9, ms: 1.2, ph: 1.5 }], walls: [{ x: 4.5, y: 7.9, w: 1.6, h: 0.5, mx: 3, ms: 0.9 }], enemy: { every: 1.4, n: 12, brute: 3, bhp: 16, start: 3, mul: 1.71 } },
    { id: '24', name: 'Büyük Kale', fort: { hp: 960, w: 3.6 }, gates: [{ x: 2, y: 11, w: 2.4, op: 'x', n: 2, mx: 1.2, ms: 1.4 }, { x: 7, y: 11, w: 2.4, op: '/', n: 2, mx: 1.2, ms: 1.4 }, { x: 4.5, y: 8, w: 2, op: 'x', n: 4, mx: 2.8, ms: 1.3 }], walls: [{ x: 1.6, y: 6, w: 3.2, h: 0.5 }, { x: 7.4, y: 6, w: 3.2, h: 0.5 }], enemy: { every: 1.3, n: 12, brute: 2, bhp: 18, start: 3, mul: 0.56 }, boss: { every: 2.6, r: 1.2, warn: 1.1, first: 4 } },
  ];
  function gen(stage, seed) {
    let s = (seed * 9301 + stage * 49297) % 233280 || 1;
    const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const pick = (a) => a[Math.floor(r() * a.length)];
    const mul = () => pick([2, 2, 3, 3, 4]);
    const mv = (g) => { if (r() < 0.25 + stage * 0.04) { g.mx = Math.min(4.5 - g.w / 2 - 0.2, 1 + r() * 2.2); g.ms = 0.8 + r() * (0.6 + stage * 0.05); g.ph = r() * 6; g.x = 4.5; } return g; };
    const gates = [], walls = [];
    const kind = pick(['tek', 'cift', 'kat', 'duvar', 'uclu']);
    if (kind === 'tek') gates.push(mv({ x: 2 + r() * 5, y: 8 + r() * 2, w: 2.2, op: 'x', n: mul() + 1 }));
    if (kind === 'cift') { const sw = r() < 0.5; gates.push({ x: sw ? 2.3 : 6.7, y: 9.5, w: 2.4, op: 'x', n: mul() }, { x: sw ? 6.7 : 2.3, y: 9.5, w: 2.4, op: '/', n: 2 }); gates.push(mv({ x: 4.5, y: 6.5, w: 2.2, op: 'x', n: mul() })); }
    if (kind === 'kat') { gates.push(mv({ x: 2 + r() * 5, y: 11, w: 2.2, op: 'x', n: 2 })); gates.push(mv({ x: 2 + r() * 5, y: 7.5, w: 2.2, op: 'x', n: mul() })); }
    if (kind === 'duvar') { const wx = 2 + r() * 5; walls.push({ x: wx, y: 10.5, w: 2.6, h: 0.5 }); gates.push({ x: wx, y: 7.5, w: 2.4, op: 'x', n: mul() + 1 }, { x: wx < 4.5 ? 7.3 : 1.7, y: 11, w: 2, op: '+', n: 4 + Math.floor(r() * 5) }); }
    if (kind === 'uclu') { const bad = Math.floor(r() * 3); for (let i = 0; i < 3; i++) gates.push({ x: 1.6 + i * 2.9, y: 10, w: 2.3, op: i === bad ? '/' : 'x', n: i === bad ? 2 : mul() }); gates.push(mv({ x: 4.5, y: 6.5, w: 2, op: '+', n: 5 + Math.floor(r() * 6) })); }
    if (stage > 4 && r() < 0.35) walls.push({ x: 4.5, y: 5.2, w: 1.6, h: 0.5, mx: 2.8, ms: 0.7 + r() * 0.5, ph: r() * 6 });
    const boss = stage % 5 === 0;
    return {
      id: 's' + stage, name: boss ? 'Patron kale' : 'Kale ' + stage, endless: true,
      fort: { hp: Math.round((120 + stage * 85) * (boss ? 1.3 : 1)), w: boss ? 3.4 : 2.8 }, gates, walls,
      enemy: { every: Math.max(1.3, 2.7 - stage * 0.08), n: 2, mul: 0.5 + stage * 0.11, brute: stage >= 3 ? 3 : 0, bhp: 10 + stage, start: 2.5 },
      boss: boss ? { every: Math.max(2.4, 4.4 - stage * 0.1), r: 1.05, warn: 1.2, first: 5 } : null,
    };
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = L; module.exports.gen = gen; } else { root.AK_LEVELS = L; root.AK_GEN = gen; }
})(typeof window !== 'undefined' ? window : globalThis);
