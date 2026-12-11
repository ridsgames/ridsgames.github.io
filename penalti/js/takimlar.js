'use strict';
(function () {
  const PN = window.PN = window.PN || {};

  function yildiz(g, x, y, r, ic, renk, cizgi) {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = (i & 1) ? r * (ic || 0.42) : r;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    if (cizgi) { g.lineWidth = cizgi; g.strokeStyle = renk; g.stroke(); } else { g.fillStyle = renk; g.fill(); }
  }
  function dikey(g, w, h, r) { r.forEach(function (c, i) { g.fillStyle = c; g.fillRect(Math.floor(i * w / r.length), 0, Math.ceil(w / r.length) + 1, h); }); }
  function yatay(g, w, h, r) { r.forEach(function (c, i) { g.fillStyle = c; g.fillRect(0, Math.floor(i * h / r.length), w, Math.ceil(h / r.length) + 1); }); }

  const CIZ = {
    tr: function (g, w, h) {
      g.fillStyle = '#e30a17'; g.fillRect(0, 0, w, h);
      const s = h / 168;
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(96 * s, 84 * s, 42 * s, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e30a17'; g.beginPath(); g.arc(107 * s, 84 * s, 33.6 * s, 0, Math.PI * 2); g.fill();
      g.save(); g.translate(152 * s, 84 * s); g.rotate(-Math.PI / 2); yildiz(g, 0, 0, 21 * s, 0.46, '#ffffff'); g.restore();
    },
    ar: function (g, w, h) {
      yatay(g, w, h, ['#74acdf', '#ffffff', '#74acdf']);
      g.fillStyle = '#f6b40e'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.11, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#f6b40e'; g.lineWidth = h * 0.025;
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * h * 0.12, h / 2 + Math.sin(a) * h * 0.12); g.lineTo(w / 2 + Math.cos(a) * h * 0.155, h / 2 + Math.sin(a) * h * 0.155); g.stroke(); }
    },
    br: function (g, w, h) {
      g.fillStyle = '#009c3b'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffdf00'; g.beginPath(); g.moveTo(w * 0.09, h / 2); g.lineTo(w / 2, h * 0.1); g.lineTo(w * 0.91, h / 2); g.lineTo(w / 2, h * 0.9); g.closePath(); g.fill();
      g.fillStyle = '#002776'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.24, 0, Math.PI * 2); g.fill();
      g.save(); g.beginPath(); g.arc(w / 2, h / 2, h * 0.24, 0, Math.PI * 2); g.clip();
      g.strokeStyle = '#ffffff'; g.lineWidth = h * 0.045; g.beginPath(); g.arc(w / 2 - h * 0.05, h * 0.95, h * 0.5, -Math.PI * 0.72, -Math.PI * 0.2); g.stroke(); g.restore();
    },
    fr: function (g, w, h) { dikey(g, w, h, ['#0055a4', '#ffffff', '#ef4135']); },
    de: function (g, w, h) { yatay(g, w, h, ['#1b1b1b', '#dd0000', '#ffce00']); },
    es: function (g, w, h) { g.fillStyle = '#aa151b'; g.fillRect(0, 0, w, h); g.fillStyle = '#f1bf00'; g.fillRect(0, h * 0.25, w, h * 0.5); g.fillStyle = '#aa151b'; g.fillRect(w * 0.22, h * 0.4, w * 0.1, h * 0.2); },
    it: function (g, w, h) { dikey(g, w, h, ['#009246', '#ffffff', '#ce2b37']); },
    en: function (g, w, h) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ce1124'; g.fillRect(w / 2 - h * 0.1, 0, h * 0.2, h); g.fillRect(0, h * 0.4, w, h * 0.2); },
    pt: function (g, w, h) {
      g.fillStyle = '#006600'; g.fillRect(0, 0, w * 0.4, h); g.fillStyle = '#ff0000'; g.fillRect(w * 0.4, 0, w * 0.6, h);
      g.fillStyle = '#ffe000'; g.beginPath(); g.arc(w * 0.4, h / 2, h * 0.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff'; g.fillRect(w * 0.4 - h * 0.1, h * 0.38, h * 0.2, h * 0.24);
      g.fillStyle = '#ff0000'; g.fillRect(w * 0.4 - h * 0.075, h * 0.4, h * 0.15, h * 0.2);
    },
    nl: function (g, w, h) { yatay(g, w, h, ['#ae1c28', '#ffffff', '#21468b']); },
    hr: function (g, w, h) {
      yatay(g, w, h, ['#ff0000', '#ffffff', '#171796']);
      const s = h * 0.08, x0 = w / 2 - s * 2.5, y0 = h * 0.28;
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { g.fillStyle = (i + j) & 1 ? '#ffffff' : '#ff0000'; g.fillRect(x0 + i * s, y0 + j * s, s + 0.5, s + 0.5); }
      g.strokeStyle = '#171796'; g.lineWidth = h * 0.015; g.strokeRect(x0, y0, s * 5, s * 5);
    },
    be: function (g, w, h) { dikey(g, w, h, ['#1b1b1b', '#fdda24', '#ef3340']); },
    jp: function (g, w, h) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#bc002d'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.3, 0, Math.PI * 2); g.fill(); },
    ma: function (g, w, h) {
      g.fillStyle = '#c1272d'; g.fillRect(0, 0, w, h);
      g.save(); g.translate(w / 2, h / 2);
      g.strokeStyle = '#006233'; g.lineWidth = h * 0.035; g.lineJoin = 'miter';
      g.beginPath();
      for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; const px = Math.cos(a) * h * 0.24, py = Math.sin(a) * h * 0.24; if (i === 0) g.moveTo(px, py); else g.lineTo(px, py); }
      g.stroke(); g.restore();
    },
    sn: function (g, w, h) { dikey(g, w, h, ['#00853f', '#fdef42', '#e31b23']); yildiz(g, w / 2, h / 2 + h * 0.01, h * 0.16, 0.42, '#00853f'); },
    mx: function (g, w, h) {
      dikey(g, w, h, ['#006847', '#ffffff', '#ce1126']);
      g.fillStyle = '#8c5a2b'; g.beginPath(); g.ellipse(w / 2, h / 2, h * 0.12, h * 0.14, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#3a7d44'; g.lineWidth = h * 0.025; g.beginPath(); g.arc(w / 2, h / 2 + h * 0.02, h * 0.16, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    }
  };
  PN.bayrakCiz = function (g, kod, w, h) { (CIZ[kod] || CIZ.tr)(g, w, h); };
  PN.bayrakURL = (function () {
    const c = {};
    return function (kod, w, h) {
      const k = kod + w + 'x' + h;
      if (c[k]) return c[k];
      const t = document.createElement('canvas'); t.width = w; t.height = h;
      PN.bayrakCiz(t.getContext('2d'), kod, w, h);
      c[k] = t.toDataURL();
      return c[k];
    };
  })();

  const TEN_A = ['#f3cba8', '#eec19a', '#e5b28d', '#d9a07a'];
  const TEN_K = ['#c68a62', '#b37650', '#9a6040', '#7f4e2e', '#6b3f24', '#59331d'];
  const SAC_K = ['#17110d', '#2a1c13', '#3a2717'];
  const SAC_A = ['#47301d', '#6b4a2b', '#8a6a3f', '#c49a5a', '#2a1c13'];

  function kit(o) {
    return Object.assign({ ikinci: '#ffffff', desen: 'duz', yaka: '#ffffff', sort: '#ffffff', corap: '#ffffff', numara: '#ffffff', numaraKenar: null }, o);
  }
  PN.TAKIMLAR = [
    { kod: 'tr', ad: 'Türkiye', en: 'Türkiye', kisa: 'TÜR', enKisa: 'TUR', guc: 0.78, no: [10, 9, 8, 17, 7, 11, 5, 4, 6, 3, 14], ev: kit({ forma: '#d81e2c', yaka: '#ffffff', sort: '#ffffff', sortBant: '#d81e2c', corap: '#d81e2c', corapBant: '#ffffff', numara: '#ffffff' }), dep: kit({ forma: '#f4f4f4', yaka: '#d81e2c', sort: '#d81e2c', corap: '#f4f4f4', corapBant: '#d81e2c', numara: '#d81e2c' }), kal: ['#f2c230', '#1b1b1b'], ten: [TEN_A[2], TEN_A[3], TEN_K[0], TEN_A[1]], sac: SAC_K, stil: ['kisa', 'yukari', 'kazima', 'kisa', 'kivircik'], seyirci: ['#d81e2c', '#ffffff'] },
    { kod: 'ar', ad: 'Arjantin', en: 'Argentina', kisa: 'ARJ', enKisa: 'ARG', guc: 0.92, no: [10, 9, 11, 22, 19, 7, 8, 5, 4, 6, 3], kno: 23, ev: kit({ forma: '#75aadb', ikinci: '#ffffff', desen: 'serit', yaka: '#1b1b1b', sort: '#1b1b1b', corap: '#ffffff', numara: '#1b1b1b', numaraKenar: '#ffffff' }), dep: kit({ forma: '#2a2f6b', yaka: '#75aadb', sort: '#2a2f6b', corap: '#2a2f6b', numara: '#75aadb' }), kal: ['#8e44ad', '#4a1f63'], ten: [TEN_A[1], TEN_A[2], TEN_A[0], TEN_A[3]], sac: SAC_A, stil: ['kivircik', 'kisa', 'yukari', 'kisa', 'kazima'], sakal: [1, 0, 1, 0, 0], seyirci: ['#75aadb', '#ffffff'] },
    { kod: 'br', ad: 'Brezilya', en: 'Brazil', kisa: 'BRE', enKisa: 'BRA', guc: 0.9, no: [10, 9, 11, 6, 8, 7, 5, 4, 3, 2, 19], ev: kit({ forma: '#ffd21f', yaka: '#0c8a3c', sort: '#1f4fb5', corap: '#ffffff', numara: '#0c8a3c' }), dep: kit({ forma: '#1f4fb5', yaka: '#ffd21f', sort: '#ffffff', corap: '#1f4fb5', numara: '#ffffff' }), kal: ['#1aa0d8', '#0b4f6c'], ten: [TEN_K[1], TEN_K[3], TEN_A[3], TEN_K[0], TEN_K[4]], sac: SAC_K, stil: ['kazima', 'kivircik', 'yukari', 'kel', 'kisa'], seyirci: ['#ffd21f', '#0c8a3c'] },
    { kod: 'fr', ad: 'Fransa', en: 'France', kisa: 'FRA', enKisa: 'FRA', guc: 0.91, no: [10, 12, 7, 9, 6, 11, 8, 5, 4, 3, 14], ev: kit({ forma: '#1c2457', yaka: '#ffffff', sort: '#ffffff', corap: '#c8102e', numara: '#ffffff' }), dep: kit({ forma: '#f4f4f4', yaka: '#1c2457', sort: '#1c2457', corap: '#f4f4f4', numara: '#1c2457' }), kal: ['#27ae60', '#0f5c33'], ten: [TEN_K[3], TEN_A[1], TEN_K[5], TEN_K[1], TEN_A[2]], sac: SAC_K, stil: ['kazima', 'kisa', 'kel', 'kivircik', 'yukari'], seyirci: ['#1c2457', '#ffffff'] },
    { kod: 'de', ad: 'Almanya', en: 'Germany', kisa: 'ALM', enKisa: 'GER', guc: 0.86, no: [13, 11, 10, 7, 18, 9, 8, 6, 5, 4, 3], ev: kit({ forma: '#f4f4f4', yaka: '#1b1b1b', sort: '#1b1b1b', corap: '#f4f4f4', corapBant: '#1b1b1b', numara: '#1b1b1b' }), dep: kit({ forma: '#2a2a2e', yaka: '#dd0000', sort: '#2a2a2e', corap: '#2a2a2e', numara: '#ffffff' }), kal: ['#ff6f00', '#7a3500'], ten: [TEN_A[0], TEN_A[1], TEN_K[2], TEN_A[0]], sac: SAC_A, stil: ['kisa', 'yukari', 'kisa', 'kazima', 'kivircik'], seyirci: ['#f4f4f4', '#1b1b1b'] },
    { kod: 'es', ad: 'İspanya', en: 'Spain', kisa: 'İSP', enKisa: 'ESP', guc: 0.89, no: [7, 6, 8, 9, 10, 11, 5, 4, 3, 2, 14], ev: kit({ forma: '#c8102e', yaka: '#ffc400', sort: '#1c2457', corap: '#1c2457', corapBant: '#ffc400', numara: '#ffc400' }), dep: kit({ forma: '#f4f4f4', yaka: '#c8102e', sort: '#f4f4f4', corap: '#f4f4f4', numara: '#c8102e' }), kal: ['#2ecc71', '#145a32'], ten: [TEN_A[2], TEN_A[1], TEN_A[3], TEN_K[0]], sac: SAC_K.concat(['#47301d']), stil: ['yukari', 'kisa', 'kivircik', 'kisa', 'kazima'], sakal: [0, 1, 0, 0, 1], seyirci: ['#c8102e', '#ffc400'] },
    { kod: 'it', ad: 'İtalya', en: 'Italy', kisa: 'İTA', enKisa: 'ITA', guc: 0.87, no: [10, 9, 21, 20, 3, 7, 8, 6, 5, 4, 11], ev: kit({ forma: '#2f7fe0', yaka: '#ffffff', sort: '#ffffff', corap: '#2f7fe0', numara: '#ffffff' }), dep: kit({ forma: '#f4f4f4', yaka: '#2f7fe0', sort: '#2f7fe0', corap: '#f4f4f4', numara: '#2f7fe0' }), kal: ['#34495e', '#17202a'], ten: [TEN_A[1], TEN_A[2], TEN_A[0], TEN_A[3]], sac: SAC_K.concat(['#47301d']), stil: ['yukari', 'kisa', 'kisa', 'kivircik', 'kazima'], sakal: [1, 0, 1, 0, 0], seyirci: ['#2f7fe0', '#ffffff'] },
    { kod: 'en', ad: 'İngiltere', en: 'England', kisa: 'İNG', enKisa: 'ENG', guc: 0.88, no: [9, 10, 7, 8, 4, 11, 6, 5, 3, 2, 14], ev: kit({ forma: '#f4f4f4', yaka: '#1c2457', sort: '#1c2457', corap: '#f4f4f4', numara: '#1c2457' }), dep: kit({ forma: '#c8102e', yaka: '#ffffff', sort: '#c8102e', corap: '#c8102e', numara: '#ffffff' }), kal: ['#e8e339', '#5a5813'], ten: [TEN_A[0], TEN_K[3], TEN_A[1], TEN_K[1], TEN_A[2]], sac: SAC_A, stil: ['kisa', 'kazima', 'yukari', 'kivircik', 'kisa'], seyirci: ['#f4f4f4', '#c8102e'] },
    { kod: 'pt', ad: 'Portekiz', en: 'Portugal', kisa: 'POR', enKisa: 'POR', guc: 0.88, no: [7, 10, 17, 8, 11, 9, 6, 5, 4, 3, 14], ev: kit({ forma: '#a3141e', yaka: '#0b6e3a', sort: '#0b6e3a', corap: '#a3141e', numara: '#f2c230' }), dep: kit({ forma: '#f4f4f4', yaka: '#0b6e3a', sort: '#f4f4f4', corap: '#f4f4f4', numara: '#a3141e' }), kal: ['#6c5ce7', '#2d2470'], ten: [TEN_A[2], TEN_K[0], TEN_A[3], TEN_K[2]], sac: SAC_K, stil: ['yukari', 'kisa', 'kivircik', 'kazima', 'kisa'], seyirci: ['#a3141e', '#0b6e3a'] },
    { kod: 'nl', ad: 'Hollanda', en: 'Netherlands', kisa: 'HOL', enKisa: 'NED', guc: 0.86, no: [14, 10, 12, 11, 4, 9, 8, 7, 6, 5, 3], ev: kit({ forma: '#ff7a00', yaka: '#1b1b1b', sort: '#ff7a00', sortBant: '#1b1b1b', corap: '#ff7a00', numara: '#1b1b1b' }), dep: kit({ forma: '#1c2457', yaka: '#ff7a00', sort: '#1c2457', corap: '#1c2457', numara: '#ff7a00' }), kal: ['#2c3e50', '#11181f'], ten: [TEN_A[0], TEN_K[3], TEN_A[1], TEN_K[2]], sac: SAC_A, stil: ['kisa', 'kazima', 'yukari', 'kivircik', 'kel'], seyirci: ['#ff7a00', '#ffffff'] },
    { kod: 'hr', ad: 'Hırvatistan', en: 'Croatia', kisa: 'HIR', enKisa: 'CRO', guc: 0.84, no: [10, 9, 7, 4, 17, 11, 8, 6, 5, 3, 14], ev: kit({ forma: '#d8202f', ikinci: '#ffffff', desen: 'kare', yaka: '#1f4fb5', sort: '#ffffff', corap: '#1f4fb5', numara: '#1c2c5b', numaraKenar: '#ffffff' }), dep: kit({ forma: '#1c2457', yaka: '#d8202f', sort: '#1c2457', corap: '#1c2457', numara: '#ffffff' }), kal: ['#2d3436', '#636e72'], ten: [TEN_A[0], TEN_A[1], TEN_A[2], TEN_A[1]], sac: SAC_A, stil: ['yukari', 'kisa', 'kivircik', 'kisa', 'kazima'], sakal: [0, 1, 0, 1, 0], seyirci: ['#d8202f', '#ffffff'] },
    { kod: 'be', ad: 'Belçika', en: 'Belgium', kisa: 'BEL', enKisa: 'BEL', guc: 0.85, no: [10, 7, 9, 8, 11, 6, 5, 4, 3, 2, 14], ev: kit({ forma: '#a5131f', yaka: '#fdda24', sort: '#1b1b1b', corap: '#a5131f', numara: '#fdda24' }), dep: kit({ forma: '#f4f4f4', yaka: '#1b1b1b', sort: '#f4f4f4', corap: '#f4f4f4', numara: '#a5131f' }), kal: ['#16a085', '#0b5345'], ten: [TEN_A[1], TEN_K[4], TEN_A[0], TEN_K[2]], sac: SAC_A, stil: ['kivircik', 'kisa', 'kazima', 'yukari', 'kisa'], sakal: [1, 0, 0, 0, 1], seyirci: ['#a5131f', '#fdda24'] },
    { kod: 'jp', ad: 'Japonya', en: 'Japan', kisa: 'JAP', enKisa: 'JPN', guc: 0.8, no: [10, 7, 4, 8, 9, 11, 6, 5, 3, 2, 14], ev: kit({ forma: '#1c3a8c', yaka: '#e8e8e8', sort: '#ffffff', corap: '#1c3a8c', numara: '#ffffff' }), dep: kit({ forma: '#f4f4f4', yaka: '#1c3a8c', sort: '#1c3a8c', corap: '#f4f4f4', numara: '#1c3a8c' }), kal: ['#e84393', '#6d1f45'], ten: ['#f1cfae', '#eac39f', '#f3d2b3'], sac: ['#0f0d0c', '#17110d'], stil: ['kisa', 'yukari', 'kisa', 'kazima', 'yukari'], seyirci: ['#1c3a8c', '#ffffff'] },
    { kod: 'ma', ad: 'Fas', en: 'Morocco', kisa: 'FAS', enKisa: 'MAR', guc: 0.81, no: [7, 2, 19, 10, 8, 9, 11, 6, 5, 4, 3], ev: kit({ forma: '#c1272d', yaka: '#006233', sort: '#006233', corap: '#c1272d', numara: '#ffffff' }), dep: kit({ forma: '#f4f4f4', yaka: '#c1272d', sort: '#f4f4f4', corap: '#f4f4f4', numara: '#006233' }), kal: ['#2f3542', '#111418'], ten: [TEN_K[0], TEN_K[1], TEN_A[3], TEN_K[2]], sac: SAC_K, stil: ['kivircik', 'kisa', 'kazima', 'yukari', 'kisa'], sakal: [1, 0, 1, 0, 0], seyirci: ['#c1272d', '#006233'] },
    { kod: 'sn', ad: 'Senegal', en: 'Senegal', kisa: 'SEN', enKisa: 'SEN', guc: 0.8, no: [10, 11, 19, 9, 18, 7, 8, 6, 5, 4, 3], kno: 16, ev: kit({ forma: '#f4f4f4', yaka: '#00853f', sort: '#f4f4f4', corap: '#f4f4f4', corapBant: '#00853f', numara: '#00853f' }), dep: kit({ forma: '#00853f', yaka: '#fdef42', sort: '#00853f', corap: '#00853f', numara: '#fdef42' }), kal: ['#f39c12', '#7e5109'], ten: [TEN_K[4], TEN_K[5], TEN_K[3], TEN_K[5]], sac: SAC_K, stil: ['kazima', 'kel', 'kivircik', 'kazima', 'kisa'], seyirci: ['#00853f', '#fdef42'] },
    { kod: 'mx', ad: 'Meksika', en: 'Mexico', kisa: 'MEK', enKisa: 'MEX', guc: 0.79, no: [9, 10, 14, 4, 22, 11, 7, 8, 6, 5, 3], kno: 13, ev: kit({ forma: '#0b6e3a', yaka: '#ffffff', sort: '#ffffff', corap: '#c8102e', numara: '#ffffff' }), dep: kit({ forma: '#f4f4f4', yaka: '#0b6e3a', sort: '#0b6e3a', corap: '#f4f4f4', numara: '#0b6e3a' }), kal: ['#d35400', '#6e2c00'], ten: [TEN_A[3], TEN_K[0], TEN_K[1], TEN_A[2]], sac: SAC_K, stil: ['kisa', 'yukari', 'kivircik', 'kisa', 'kazima'], sakal: [0, 1, 0, 0, 1], seyirci: ['#0b6e3a', '#ffffff'] }
  ];
  PN.takim = function (kod) { for (let i = 0; i < PN.TAKIMLAR.length; i++) if (PN.TAKIMLAR[i].kod === kod) return PN.TAKIMLAR[i]; return PN.TAKIMLAR[0]; };

  function renkFark(a, b) {
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    const dr = (x >> 16) - (y >> 16), dg = ((x >> 8) & 255) - ((y >> 8) & 255), db = (x & 255) - (y & 255);
    return Math.sqrt(dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11);
  }
  PN.formaSec = function (ev, dep) {
    return renkFark(ev.ev.forma, dep.ev.forma) < 70 ? dep.dep : dep.ev;
  };
  const NUMARALAR = [10, 9, 7, 8, 11, 4, 6, 5, 3, 2, 14, 17];
  PN.oyuncuKit = function (t, forma, sira, tohum) {
    const i = sira % 12, s = tohum || 0, kay = s % 5, L = t.no || NUMARALAR;
    const R = PN.rastgele((t.kod.charCodeAt(0) * 131 + t.kod.charCodeAt(1)) * 97 + i * 13 + s * 7919);
    const k = Object.assign({}, forma);
    k.no = L[sira % L.length];
    k.ten = t.ten[(i + kay) % t.ten.length];
    k.sac = t.sac[Math.floor(R() * t.sac.length)];
    k.sacStil = t.stil[(i + kay * 2) % t.stil.length];
    k.sakal = !!(t.sakal && t.sakal[(i + kay * 3) % t.sakal.length]);
    return k;
  };
  PN.kaleciKit = function (t) {
    const R = PN.rastgele(t.kod.charCodeAt(0) * 7 + 5);
    return { forma: t.kal[0], ikinci: t.kal[1], yaka: t.kal[1], desen: 'kaleci', sort: t.kal[1], corap: t.kal[0], numara: '#ffffff', numaraKenar: t.kal[1], ten: t.ten[Math.floor(R() * t.ten.length)], sac: t.sac[0], sacStil: R() < 0.5 ? 'kisa' : 'kazima', sakal: R() < 0.3, kaleci: true, eldiven: '#f6f6f6', eldivenBant: t.kal[0], eldivenIc: '#d8dcdf', no: t.kno || 1 };
  };
})();
