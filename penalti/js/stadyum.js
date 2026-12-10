'use strict';
(function () {
  const T = window.THREE;
  T.ColorManagement.legacyMode = false;
  const PN = window.PN = window.PN || {};

  function tuval(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function doku(c, renkli) { const t = new T.CanvasTexture(c); if (renkli !== false) t.encoding = T.sRGBEncoding; return t; }
  function rastgele(tohum) { let s = (tohum >>> 0) || 1; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  PN.tuval = tuval; PN.doku = doku; PN.rastgele = rastgele;

  const SAHA = { x0: -34, x1: 34, z0: -10, z1: 32.5 };
  const KALE = { w: 3.66, h: 2.44, r: 0.06, cizgi: -0.06, ustArkaZ: -1.3, ustArkaY: 2.25, altArkaZ: -2.3 };
  PN.KALE = KALE;
  PN.kaleCati = function (z) { return KALE.h + (z - KALE.cizgi) * ((KALE.h - KALE.ustArkaY) / (KALE.cizgi - KALE.ustArkaZ)); };
  PN.kaleArka = function (y) { return KALE.altArkaZ + y * ((KALE.ustArkaZ - KALE.altArkaZ) / KALE.ustArkaY); };

  function cimDokusu() {
    const c = tuval(2048, 1024), g = c.getContext('2d');
    const W = SAHA.x1 - SAHA.x0, H = SAHA.z1 - SAHA.z0, sx = c.width / W, sz = c.height / H, R = rastgele(11);
    for (let i = -2; i < 7; i++) {
      g.fillStyle = (i & 1) ? '#2c7431' : '#368539';
      g.fillRect(0, Math.floor((i * 5.5 - SAHA.z0) * sz), c.width, Math.ceil(5.5 * sz) + 1);
    }
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
    for (let k = 0; k < d.length; k += 4) { const n = (R() - 0.5) * 18; d[k] += n * 0.6; d[k + 1] += n; d[k + 2] += n * 0.4; }
    g.putImageData(im, 0, 0);
    g.setTransform(sx, 0, 0, sz, -SAHA.x0 * sx, -SAHA.z0 * sz);
    const yama = function (x, z, rx, rz, a) {
      g.save(); g.translate(x, z); g.scale(rx, rz);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      gr.addColorStop(0, 'rgba(120,104,60,' + a + ')'); gr.addColorStop(1, 'rgba(120,104,60,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill(); g.restore();
    };
    yama(0, 11.2, 1.1, 1.5, 0.55);
    yama(0, 1.1, 3.2, 1.3, 0.32);
    yama(-0.6, 0.6, 1.4, 0.8, 0.25);
    yama(0.7, 0.7, 1.2, 0.8, 0.25);
    g.strokeStyle = 'rgba(246,248,240,0.94)'; g.fillStyle = 'rgba(246,248,240,0.94)';
    g.lineWidth = 0.12;
    g.beginPath();
    g.moveTo(-34, 0); g.lineTo(34, 0);
    g.rect(-9.16, 0, 18.32, 5.5);
    g.rect(-20.16, 0, 40.32, 16.5);
    g.stroke();
    g.beginPath(); g.arc(0, 11, 9.15, 0.6435, Math.PI - 0.6435); g.stroke();
    g.beginPath(); g.arc(0, 11, 0.13, 0, Math.PI * 2); g.fill();
    g.setTransform(1, 0, 0, 1, 0, 0);
    return doku(c);
  }

  function detayDokusu() {
    const N = 256, c = tuval(N, N), g = c.getContext('2d'), R = rastgele(5);
    g.fillStyle = '#7f7f7f'; g.fillRect(0, 0, N, N);
    g.lineWidth = 1.2; g.lineCap = 'round';
    for (let i = 0; i < 3400; i++) {
      const x = R() * N, y = R() * N, l = 3 + R() * 7, e = (R() - 0.5) * 2.4, v = Math.floor(70 + R() * 120);
      g.strokeStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      for (let ox = -N; ox <= N; ox += N) for (let oy = -N; oy <= N; oy += N) {
        if (x + ox < -10 || x + ox > N + 10 || y + oy < -10 || y + oy > N + 10) continue;
        g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + e, y + oy - l); g.stroke();
      }
    }
    const t = doku(c, false); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }

  function fileDokusu() {
    const c = tuval(64, 64), g = c.getContext('2d');
    g.strokeStyle = '#ffffff'; g.lineWidth = 3.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 32); g.lineTo(32, 0); g.lineTo(64, 32); g.lineTo(32, 64); g.closePath(); g.stroke();
    const t = doku(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }

  function parlamaDokusu(ic, dis) {
    const c = tuval(128, 128), g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, ic); gr.addColorStop(0.18, ic); gr.addColorStop(0.45, dis); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return doku(c);
  }
  PN.parlamaDokusu = parlamaDokusu;

  function yumusakDokusu() {
    const c = tuval(64, 64), g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return doku(c, false);
  }

  function ledDokusu(parcalar, w, h) {
    const c = tuval(w, h), g = c.getContext('2d'), pw = w / parcalar.length;
    parcalar.forEach(function (p, i) {
      const x = i * pw;
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, p.a); gr.addColorStop(1, p.b);
      g.fillStyle = gr; g.fillRect(x, 0, pw, h);
      g.fillStyle = p.c; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '800 ' + Math.round(h * (p.k || 0.62)) + 'px "Baloo 2", "Arial Black", system-ui, sans-serif';
      g.fillText(p.t, x + pw / 2, h * 0.54);
    });
    g.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1);
    const t = doku(c); t.wrapS = T.RepeatWrapping; return t;
  }

  function basamakli(x0, x1, z0, y0, n, d, h, renk) {
    const pos = [], nor = [], col = [], idx = [], c = new T.Color(), R = rastgele(Math.floor(z0 * 13 + y0 * 7) + 99);
    function dortgen(a, b, cc, dd, nx, ny, nz, k) {
      const i = pos.length / 3;
      [a, b, cc, dd].forEach(function (p) { pos.push(p[0], p[1], p[2]); nor.push(nx, ny, nz); col.push(c.r * k, c.g * k, c.b * k); });
      idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    const siralar = [];
    for (let i = 0; i < n; i++) {
      const y = y0 + i * h, zf = z0 - i * d, zb = zf - d;
      c.set(renk);
      const k = 0.85 + R() * 0.25;
      dortgen([x0, y, zf], [x1, y, zf], [x1, y, zb], [x0, y, zb], 0, 1, 0, k);
      dortgen([x0, y, zb], [x1, y, zb], [x1, y + h, zb], [x0, y + h, zb], 0, 0, 1, k * 0.7);
      siralar.push({ y: y, z: zf - d * 0.55 });
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    return { geo: g, siralar: siralar };
  }

  const TEN = ['#f3cba8', '#e5b28d', '#cf9469', '#ad7149', '#7f4e2e', '#5c3820'];
  const SAC = ['#17110d', '#2a1c13', '#47301d', '#6e4724', '#b58a52', '#d7c08a', '#8f3b1b'];
  PN.TEN = TEN; PN.SAC = SAC;
  const KOYU = ['#26324f', '#3a2f2a', '#2d3a2e', '#4a4f5a', '#5a2633', '#1e2a3a', '#3b3b44'];

  function insanCiz(g, x, y, o, kol) {
    g.save(); g.translate(x, y);
    const gr = g.createLinearGradient(0, 46, 0, 102);
    gr.addColorStop(0, o.govdeA); gr.addColorStop(1, o.govdeB);
    if (kol === 1) {
      g.strokeStyle = o.kolRenk; g.lineWidth = 8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(17, 58); g.lineTo(9, o.atki ? 18 : 12); g.stroke();
      g.beginPath(); g.moveTo(47, 58); g.lineTo(55, o.atki ? 18 : 12); g.stroke();
      g.fillStyle = o.ten;
      g.beginPath(); g.arc(9, o.atki ? 16 : 10, 4.6, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(55, o.atki ? 16 : 10, 4.6, 0, Math.PI * 2); g.fill();
      if (o.atki) {
        for (let i = 0; i < 8; i++) { g.fillStyle = (i & 1) ? o.atkiB : o.atkiA; g.fillRect(6 + i * 6.5, 11, 6.6, 9); }
      }
    }
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(11, 104); g.lineTo(11, 63); g.quadraticCurveTo(11, 49, 24, 47); g.lineTo(40, 47); g.quadraticCurveTo(53, 49, 53, 63); g.lineTo(53, 104); g.closePath(); g.fill();
    if (kol === 0) {
      g.fillStyle = o.kolRenk;
      g.beginPath(); g.moveTo(6, 102); g.lineTo(6, 64); g.quadraticCurveTo(6, 53, 14, 52); g.lineTo(15, 102); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(58, 102); g.lineTo(58, 64); g.quadraticCurveTo(58, 53, 50, 52); g.lineTo(49, 102); g.closePath(); g.fill();
    }
    if (o.boyun) { g.fillStyle = o.atkiA; g.fillRect(19, 45, 26, 6); g.fillStyle = o.atkiB; g.fillRect(19, 49, 26, 3); }
    g.fillStyle = o.ten; g.fillRect(28, 38, 8, 10);
    g.beginPath(); g.ellipse(32, 33, 10.5, 12.2, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.ellipse(35, 36, 7, 9, 0, 0, Math.PI * 2); g.fill();
    if (o.bere) {
      g.fillStyle = o.bere; g.beginPath(); g.ellipse(32, 27, 11.4, 9.5, 0, Math.PI, 0); g.fill(); g.fillRect(20.6, 26, 22.8, 4);
      g.fillStyle = o.atkiB; g.beginPath(); g.arc(32, 16.5, 3.4, 0, Math.PI * 2); g.fill();
    } else if (o.sac) {
      g.fillStyle = o.sac; g.beginPath(); g.ellipse(32, 28, 11.2, 9.6, 0, Math.PI * 1.02, Math.PI * 1.98); g.fill();
      g.fillRect(21, 26, 22, 3);
    }
    g.restore();
  }

  function seyirciAtlasi(renk, tohum) {
    const c = tuval(1024, 1024), g = c.getContext('2d'), R = rastgele(tohum || 1);
    const sec = function (a) { return a[Math.floor(R() * a.length)]; };
    for (let v = 0; v < 80; v++) {
      const p = R();
      let gv = p < 0.5 ? renk.ana : p < 0.68 ? renk.ikinci : p < 0.78 ? (R() < 0.5 ? '#ececec' : '#1d1d24') : sec(KOYU);
      const o = {
        govdeA: gv, govdeB: karart(gv, 0.62), kolRenk: karart(gv, 0.82), ten: sec(TEN),
        sac: R() < 0.85 ? sec(SAC) : null, bere: R() < 0.16 ? (R() < 0.6 ? renk.ana : renk.ikinci) : null,
        atkiA: renk.ana, atkiB: renk.ikinci, atki: R() < 0.45, boyun: R() < 0.3
      };
      for (let k = 0; k < 2; k++) {
        const cell = v + k * 80, cx = (cell % 16) * 64, cy = Math.floor(cell / 16) * 102;
        insanCiz(g, cx, cy, o, k);
      }
    }
    const t = doku(c);
    t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter;
    return t;
  }

  function karart(hex, k) {
    const c = new T.Color(hex);
    c.multiplyScalar(k);
    return '#' + c.getHexString();
  }
  PN.karart = karart;

  function bayrakDokusu(renk) {
    const c = tuval(256, 168), g = c.getContext('2d');
    if (renk.bayrak && PN.bayrakCiz) {
      PN.bayrakCiz(g, renk.bayrak, 256, 168);
    } else if (renk.bayrak === 'tr') {
      g.fillStyle = '#e30a17'; g.fillRect(0, 0, 256, 168);
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(96, 84, 42, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e30a17'; g.beginPath(); g.arc(107, 84, 33.6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5 + Math.PI / 2, rr = (i & 1) ? 9.6 : 21;
        const px = 152 + Math.cos(a) * rr, py = 84 + Math.sin(a) * rr;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath(); g.fill();
    } else {
      const s = renk.seritler || [renk.ana, renk.ikinci, renk.ana];
      s.forEach(function (r, i) { g.fillStyle = r; g.fillRect(0, i * 168 / s.length, 256, 168 / s.length + 1); });
    }
    return doku(c);
  }

  function pankartDokusu(yazi, renk) {
    const c = tuval(2048, 64), g = c.getContext('2d');
    const parca = 512;
    for (let i = 0; i < 4; i++) {
      const x = i * parca, ana = (i & 1) ? renk.ikinci : renk.ana, yz = (i & 1) ? renk.ana : renk.ikinci;
      g.fillStyle = ana; g.fillRect(x, 0, parca, 64);
      g.fillStyle = yz; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '800 40px "Baloo 2", "Arial Black", system-ui, sans-serif';
      g.fillText(i === 1 ? 'RIDS GAMES' : yazi, x + parca / 2, 35);
    }
    const t = doku(c); t.wrapS = T.RepeatWrapping; return t;
  }

  PN.Stadyum = function (kanvas) {
    const S = {};
    const renderer = new T.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' });
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    const sisRenk = new T.Color('#0c1430');
    scene.fog = new T.FogExp2(sisRenk.getHex(), 0.0075);
    scene.background = new T.Color('#060a18');
    const camera = new T.PerspectiveCamera(45, 1, 0.1, 900);
    S.renderer = renderer; S.scene = scene; S.camera = camera;
    const maxAni = renderer.capabilities.getMaxAnisotropy();
    S.maxAni = maxAni;

    const gok = new T.Mesh(new T.SphereGeometry(600, 32, 16), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { uA: { value: new T.Color('#1a2a55') }, uB: { value: new T.Color('#03050d') } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uA; uniform vec3 uB; varying vec3 vP; void main(){ float k = pow(clamp(vP.y,0.0,1.0),0.45); gl_FragColor = vec4(mix(uA,uB,k),1.0); \n#include <encodings_fragment>\n }'
    }));
    gok.renderOrder = -10;
    scene.add(gok);
    const yP = [], R0 = rastgele(41);
    for (let i = 0; i < 260; i++) {
      const a = R0() * Math.PI * 2, e = 0.25 + R0() * 1.2;
      yP.push(Math.cos(a) * Math.cos(e) * 550, Math.sin(e) * 550, Math.sin(a) * Math.cos(e) * 550);
    }
    const yG = new T.BufferGeometry(); yG.setAttribute('position', new T.Float32BufferAttribute(yP, 3));
    scene.add(new T.Points(yG, new T.PointsMaterial({ color: '#c9d6ff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7, depthWrite: false })));

    scene.add(new T.HemisphereLight('#9fb4e6', '#2b4d2b', 0.62));
    const ana = new T.DirectionalLight('#fff3e2', 1.25);
    ana.position.set(-14, 32, 26);
    ana.target.position.set(0, 0, 6);
    ana.castShadow = true;
    ana.shadow.mapSize.set(2048, 2048);
    const sc = ana.shadow.camera;
    sc.left = -9; sc.right = 9; sc.top = 12; sc.bottom = -12; sc.near = 5; sc.far = 80;
    ana.shadow.bias = -0.0004; ana.shadow.normalBias = 0.02; ana.shadow.radius = 3;
    scene.add(ana); scene.add(ana.target);
    const dolgu = new T.DirectionalLight('#c3d3ff', 0.5);
    dolgu.position.set(18, 20, -24);
    scene.add(dolgu);
    const arka = new T.DirectionalLight('#ffe7c4', 0.35);
    arka.position.set(10, 26, 30);
    scene.add(arka);
    S.isik = ana;

    const detay = detayDokusu();
    const cimT = cimDokusu(); cimT.anisotropy = maxAni;
    const cimM = new T.MeshStandardMaterial({ map: cimT, roughness: 0.94, metalness: 0 });
    cimM.onBeforeCompile = function (sh) {
      sh.uniforms.uDetay = { value: detay };
      sh.fragmentShader = 'uniform sampler2D uDetay;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float dn = texture2D(uDetay, vUv * vec2(58.0, 36.0)).r; float dn2 = texture2D(uDetay, vUv * vec2(9.0, 5.6)).r; diffuseColor.rgb *= (0.78 + 0.44 * dn) * (0.92 + 0.16 * dn2);');
    };
    const cim = new T.Mesh(new T.PlaneGeometry(SAHA.x1 - SAHA.x0, SAHA.z1 - SAHA.z0), cimM);
    cim.rotation.x = -Math.PI / 2;
    cim.position.set((SAHA.x0 + SAHA.x1) / 2, 0, (SAHA.z0 + SAHA.z1) / 2);
    cim.receiveShadow = true;
    scene.add(cim);
    const zemin = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshLambertMaterial({ color: '#173b1b' }));
    zemin.rotation.x = -Math.PI / 2; zemin.position.y = -0.02;
    scene.add(zemin);
    const pist = new T.Mesh(new T.PlaneGeometry(90, 3.4), new T.MeshLambertMaterial({ color: '#2a3c2c' }));
    pist.rotation.x = -Math.PI / 2; pist.position.set(0, 0.005, -6.4);
    scene.add(pist);

    const beyaz = new T.MeshStandardMaterial({ color: '#f7f7f2', roughness: 0.32, metalness: 0.05 });
    const gri = new T.MeshStandardMaterial({ color: '#c8ccd2', roughness: 0.5, metalness: 0.3 });
    const kale = new T.Group();
    const dH = KALE.h + KALE.r * 2;
    [-1, 1].forEach(function (s) {
      const d = new T.Mesh(new T.CylinderGeometry(KALE.r, KALE.r, dH, 24), beyaz);
      d.position.set(s * (KALE.w + KALE.r), dH / 2, 0); d.castShadow = true; kale.add(d);
      const b = new T.Mesh(new T.SphereGeometry(KALE.r, 16, 10), beyaz); b.position.set(s * (KALE.w + KALE.r), dH - KALE.r, 0); kale.add(b);
      const ust = new T.Vector3(s * (KALE.w + KALE.r), KALE.ustArkaY, KALE.ustArkaZ), on = new T.Vector3(s * (KALE.w + KALE.r), KALE.h + KALE.r, -0.02), alt = new T.Vector3(s * (KALE.w + KALE.r), 0.02, KALE.altArkaZ);
      kale.add(cubuk(on, ust, 0.022, gri)); kale.add(cubuk(ust, alt, 0.022, gri));
      kale.add(cubuk(new T.Vector3(s * (KALE.w + KALE.r), 0.02, -0.04), alt, 0.018, gri));
    });
    const ust = new T.Mesh(new T.CylinderGeometry(KALE.r, KALE.r, (KALE.w + KALE.r) * 2, 24), beyaz);
    ust.rotation.z = Math.PI / 2; ust.position.set(0, KALE.h + KALE.r, 0); ust.castShadow = true; kale.add(ust);
    kale.add(cubuk(new T.Vector3(-(KALE.w + KALE.r), KALE.ustArkaY, KALE.ustArkaZ), new T.Vector3(KALE.w + KALE.r, KALE.ustArkaY, KALE.ustArkaZ), 0.022, gri));
    kale.add(cubuk(new T.Vector3(-(KALE.w + KALE.r), 0.02, KALE.altArkaZ), new T.Vector3(KALE.w + KALE.r, 0.02, KALE.altArkaZ), 0.018, gri));
    scene.add(kale);

    function cubuk(a, b, r, m) {
      const d = new T.Vector3().subVectors(b, a), L = d.length();
      const c = new T.Mesh(new T.CylinderGeometry(r, r, L, 10), m);
      c.position.copy(a).addScaledVector(d, 0.5);
      c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
      c.castShadow = true;
      return c;
    }

    const fileT = fileDokusu(); fileT.anisotropy = maxAni;
    const fileM = new T.MeshBasicMaterial({ map: fileT, color: '#eef2fa', transparent: true, opacity: 0.92, side: T.DoubleSide, depthWrite: false });
    const yuzeyler = [];
    function yuzey(a, b, c, d, nu, nv, normal) {
      const g = new T.BufferGeometry(), pos = [], uv = [], idx = [];
      const uL = a.distanceTo(b), vL = a.distanceTo(d), dam = 0.17;
      const dinlen = [], yerel = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = i / nu, v = j / nv;
        const p = new T.Vector3()
          .addScaledVector(a, (1 - u) * (1 - v)).addScaledVector(b, u * (1 - v))
          .addScaledVector(c, u * v).addScaledVector(d, (1 - u) * v);
        pos.push(p.x, p.y, p.z); dinlen.push(p.x, p.y, p.z); yerel.push(u * uL, v * vL);
        uv.push(u * uL / dam, v * vL / dam);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const k = j * (nu + 1) + i;
        idx.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1);
      }
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      const m = new T.Mesh(g, fileM);
      m.renderOrder = 2;
      scene.add(m);
      const y = { mesh: m, dinlen: new Float32Array(dinlen), yerel: new Float32Array(yerel), n: normal.clone().normalize(), a: a.clone(), b: b.clone(), d: d.clone(), uL: uL, vL: vL, su: 0, sv: 0, amp: 0, hiz: 0, temas: false, r: 0.55, oynak: false };
      yuzeyler.push(y);
      return y;
    }
    const X = KALE.w, cz = KALE.cizgi;
    yuzey(new T.Vector3(-X, KALE.h, cz), new T.Vector3(X, KALE.h, cz), new T.Vector3(X, KALE.ustArkaY, KALE.ustArkaZ), new T.Vector3(-X, KALE.ustArkaY, KALE.ustArkaZ), 44, 8, new T.Vector3(0, KALE.cizgi - KALE.ustArkaZ, KALE.ustArkaY - KALE.h));
    yuzey(new T.Vector3(-X, KALE.ustArkaY, KALE.ustArkaZ), new T.Vector3(X, KALE.ustArkaY, KALE.ustArkaZ), new T.Vector3(X, 0, KALE.altArkaZ), new T.Vector3(-X, 0, KALE.altArkaZ), 44, 16, new T.Vector3(0, KALE.ustArkaZ - KALE.altArkaZ, -KALE.ustArkaY));
    yuzey(new T.Vector3(-X, KALE.h, cz), new T.Vector3(-X, KALE.ustArkaY, KALE.ustArkaZ), new T.Vector3(-X, 0, KALE.altArkaZ), new T.Vector3(-X, 0, cz), 12, 14, new T.Vector3(-1, 0, 0));
    yuzey(new T.Vector3(X, KALE.h, cz), new T.Vector3(X, KALE.ustArkaY, KALE.ustArkaZ), new T.Vector3(X, 0, KALE.altArkaZ), new T.Vector3(X, 0, cz), 12, 14, new T.Vector3(1, 0, 0));
    S.file = {
      yuzeyler: yuzeyler,
      temas: function (i, su, sv, pen, hiz) { const y = yuzeyler[i]; y.su = su; y.sv = sv; y.amp = pen; y.hiz = hiz; y.temas = true; y.oynak = true; },
      birak: function (i) { yuzeyler[i].temas = false; },
      sifirla: function () { yuzeyler.forEach(function (y) { y.amp = 0; y.hiz = 0; y.temas = false; y.oynak = true; }); },
      durum: function () { return yuzeyler.map(function (y) { return [y.su, y.sv, y.amp]; }); },
      yukle: function (d) { yuzeyler.forEach(function (y, i) { y.su = d[i][0]; y.sv = d[i][1]; y.amp = d[i][2]; y.hiz = 0; y.temas = true; y.oynak = true; }); },
      guncelle: function (dt, dondur) {
        yuzeyler.forEach(function (y) {
          if (!y.oynak) return;
          if (!y.temas && !dondur) {
            const adim = Math.min(dt, 0.05);
            y.hiz += (-150 * y.amp - 10 * y.hiz) * adim;
            y.amp += y.hiz * adim;
            if (Math.abs(y.amp) < 0.0005 && Math.abs(y.hiz) < 0.005) { y.amp = 0; y.hiz = 0; }
          }
          const p = y.mesh.geometry.attributes.position, A = p.array, n = y.n, r2 = y.r * y.r;
          for (let k = 0, q = 0; k < A.length; k += 3, q += 2) {
            const du = y.yerel[q] - y.su, dv = y.yerel[q + 1] - y.sv;
            const kenar = Math.min(1, y.yerel[q] / 0.35, (y.uL - y.yerel[q]) / 0.35, y.yerel[q + 1] / 0.35, (y.vL - y.yerel[q + 1]) / 0.35);
            const w = y.amp * Math.exp(-(du * du + dv * dv) / r2) * Math.max(0, kenar);
            A[k] = y.dinlen[k] + n.x * w; A[k + 1] = y.dinlen[k + 1] + n.y * w; A[k + 2] = y.dinlen[k + 2] + n.z * w;
          }
          p.needsUpdate = true;
          if (y.amp === 0 && !y.temas) y.oynak = false;
        });
      }
    };

    const EN = !!(window.RidsDil && window.RidsDil.en);
    const ledParcalar = [
      { t: 'RIDS GAMES', a: '#0b6fb8', b: '#07487a', c: '#ffffff' },
      { t: 'ridsgames.com', a: '#ffd23f', b: '#f0a500', c: '#16213e', k: 0.58 },
      { t: EN ? 'PENALTY' : 'PENALTI', a: '#e63946', b: '#a4161a', c: '#ffffff' },
      { t: EN ? 'PLAY' : 'OYNA', a: '#1faa59', b: '#137a3d', c: '#ffffff' },
      { t: 'RIDS GAMES', a: '#141a33', b: '#0a0e1f', c: '#5ce1ff' },
      { t: EN ? 'GOAL!' : 'GOL!', a: '#ff7a1a', b: '#c94f00', c: '#ffffff' },
      { t: 'ridsgames.com', a: '#ffffff', b: '#d9dde6', c: '#0b6fb8', k: 0.58 },
      { t: EN ? 'WIN' : 'KAZAN', a: '#6a3df0', b: '#4320b0', c: '#ffe066' }
    ];
    const ledT = ledDokusu(ledParcalar, 4096, 128); ledT.anisotropy = maxAni; ledT.repeat.set(1.4, 1);
    const ledM = new T.MeshBasicMaterial({ map: ledT, toneMapped: false });
    const pano = new T.Mesh(new T.BoxGeometry(60, 0.95, 0.14), [new T.MeshLambertMaterial({ color: '#111522' }), new T.MeshLambertMaterial({ color: '#111522' }), new T.MeshLambertMaterial({ color: '#202638' }), new T.MeshLambertMaterial({ color: '#111522' }), ledM, new T.MeshLambertMaterial({ color: '#111522' })]);
    pano.position.set(0, 0.52, -4.8);
    scene.add(pano);
    [-1, 1].forEach(function (s) {
      const yan = new T.Mesh(new T.BoxGeometry(28, 0.95, 0.14), [new T.MeshLambertMaterial({ color: '#111522' }), new T.MeshLambertMaterial({ color: '#111522' }), new T.MeshLambertMaterial({ color: '#202638' }), new T.MeshLambertMaterial({ color: '#111522' }), ledM, new T.MeshLambertMaterial({ color: '#111522' })]);
      yan.position.set(s * 31.5, 0.52, 9);
      yan.rotation.y = -s * Math.PI / 2;
      scene.add(yan);
    });

    const beton = new T.MeshLambertMaterial({ color: '#3a4256' });
    const koyuM = new T.MeshLambertMaterial({ color: '#141a2a' });
    const koltukM = new T.MeshLambertMaterial({ vertexColors: true });
    const tribunler = [];
    function tribun(x0, x1, z0, y0, n, d, h, renk, isikA, isikB) {
      const b = basamakli(x0, x1, z0, y0, n, d, h, renk);
      const m = new T.Mesh(b.geo, koltukM); scene.add(m);
      tribunler.push({ x0: x0, x1: x1, siralar: b.siralar, isikA: isikA, isikB: isikB });
      return b;
    }
    tribun(-38, 38, -8, 1.5, 26, 0.8, 0.4, '#1c2440', 1.0, 0.62);
    const onDuvar = new T.Mesh(new T.BoxGeometry(76, 1.5, 0.3), beton); onDuvar.position.set(0, 0.75, -7.85); scene.add(onDuvar);
    const arkaDuvar = new T.Mesh(new T.BoxGeometry(76, 3.2, 0.4), koyuM); arkaDuvar.position.set(0, 13.0, -28.9); scene.add(arkaDuvar);
    const tavan = new T.Mesh(new T.BoxGeometry(80, 0.4, 5.2), koyuM); tavan.position.set(0, 13.4, -26.4); scene.add(tavan);
    tribun(-40, 40, -24.2, 14.6, 22, 0.86, 0.56, '#1a2238', 0.86, 0.6);
    const kusak = new T.Mesh(new T.BoxGeometry(80, 1.9, 0.3), beton); kusak.position.set(0, 13.6, -24.0); scene.add(kusak);
    const led2T = ledDokusu([
      { t: 'RIDS GAMES', a: '#06121f', b: '#06121f', c: '#5ce1ff' },
      { t: EN ? 'PENALTY' : 'PENALTI', a: '#06121f', b: '#06121f', c: '#ffd23f' },
      { t: 'ridsgames.com', a: '#06121f', b: '#06121f', c: '#ffffff', k: 0.58 },
      { t: EN ? 'COME ON!' : 'HADİ!', a: '#06121f', b: '#06121f', c: '#ff5d5d' }
    ], 2048, 64);
    led2T.repeat.set(3, 1); led2T.anisotropy = maxAni;
    const led2 = new T.Mesh(new T.PlaneGeometry(80, 1.3), new T.MeshBasicMaterial({ map: led2T, toneMapped: false }));
    led2.position.set(0, 13.6, -23.83); scene.add(led2);
    const arkaUst = new T.Mesh(new T.BoxGeometry(84, 8, 0.6), koyuM); arkaUst.position.set(0, 30.5, -43.4); scene.add(arkaUst);
    [-1, 1].forEach(function (s) {
      const g = new T.BufferGeometry();
      const xx = s * 38;
      g.setAttribute('position', new T.Float32BufferAttribute([xx, 0, -8, xx, 1.5, -8, xx, 12, -28.8, xx, 0, -28.8, xx, 14.6, -24.2, xx, 27, -43.2, xx, 0, -43.2], 3));
      g.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4, 3, 4, 5, 3, 5, 6]);
      g.computeVertexNormals();
      const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: '#232a3d', side: T.DoubleSide }));
      scene.add(m);
    });
    const cati = new T.Mesh(new T.BoxGeometry(88, 0.9, 30), koyuM); cati.position.set(0, 32, -31); scene.add(cati);
    const catiOn = new T.Mesh(new T.BoxGeometry(88, 1.6, 0.5), new T.MeshLambertMaterial({ color: '#2a3147' })); catiOn.position.set(0, 31.2, -16.1); scene.add(catiOn);
    const isikSerit = new T.Mesh(new T.BoxGeometry(80, 0.32, 0.32), new T.MeshBasicMaterial({ color: '#fff8e8', toneMapped: false })); isikSerit.position.set(0, 30.25, -15.9); scene.add(isikSerit);
    const parlaT = parlamaDokusu('rgba(255,250,235,1)', 'rgba(255,214,150,0.25)');
    const parlaM = new T.SpriteMaterial({ map: parlaT, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, fog: false, opacity: 0.85 });
    for (let x = -36; x <= 36; x += 8) {
      const sp = new T.Sprite(parlaM); sp.position.set(x, 30.2, -15.6); sp.scale.set(9, 9, 1); scene.add(sp);
    }
    [-1, 1].forEach(function (s) {
      const kule = new T.Group();
      const ayak = new T.Mesh(new T.CylinderGeometry(0.45, 0.7, 40, 8), koyuM); ayak.position.y = 20; kule.add(ayak);
      const panel = new T.Mesh(new T.BoxGeometry(7, 4, 0.6), new T.MeshLambertMaterial({ color: '#1b2133' })); panel.position.y = 41; kule.add(panel);
      const yuz = new T.Mesh(new T.PlaneGeometry(6.4, 3.4), new T.MeshBasicMaterial({ color: '#fffaf0', toneMapped: false })); yuz.position.set(0, 41, 0.31); kule.add(yuz);
      const sp = new T.Sprite(parlaM); sp.position.set(0, 41, 0.9); sp.scale.set(26, 26, 1); kule.add(sp);
      kule.position.set(s * 52, 0, -20); kule.lookAt(0, 0, 8); kule.rotation.x = 0; kule.rotation.z = 0;
      scene.add(kule);
    });

    const atlasRenk = { ana: '#d81e2c', ikinci: '#ffffff' };
    let atlas = seyirciAtlasi(atlasRenk, 3);
    const kalabalikG = new T.InstancedBufferGeometry();
    const taban = new T.PlaneGeometry(1, 1); taban.translate(0, 0.5, 0);
    kalabalikG.index = taban.index;
    kalabalikG.setAttribute('position', taban.attributes.position);
    kalabalikG.setAttribute('uv', taban.attributes.uv);
    const kp = [], kd = [], R1 = rastgele(77);
    tribunler.forEach(function (t, ti) {
      const n = t.siralar.length;
      t.siralar.forEach(function (s, i) {
        const isk = t.isikA + (t.isikB - t.isikA) * (i / (n - 1));
        for (let x = t.x0 + 0.4; x < t.x1 - 0.3; x += 0.6 + R1() * 0.08) {
          if (R1() < 0.035) continue;
          kp.push(x + (R1() - 0.5) * 0.12, s.y - 0.06 + R1() * 0.05, s.z + (R1() - 0.5) * 0.1);
          kd.push(Math.floor(R1() * 80), R1(), isk * (0.82 + R1() * 0.3), 0.92 + R1() * 0.16);
        }
      });
    });
    kalabalikG.setAttribute('aPos', new T.InstancedBufferAttribute(new Float32Array(kp), 3));
    kalabalikG.setAttribute('aDat', new T.InstancedBufferAttribute(new Float32Array(kd), 4));
    kalabalikG.instanceCount = kp.length / 3;
    const kalabalikM = new T.ShaderMaterial({
      uniforms: { uMap: { value: atlas }, uTime: { value: 0 }, uEx: { value: 0.15 }, uFogC: { value: sisRenk }, uFogD: { value: 0.0075 }, uIsik: { value: 1.0 } },
      vertexShader: [
        'attribute vec3 aPos; attribute vec4 aDat;',
        'uniform float uTime; uniform float uEx; uniform float uFogD;',
        'varying vec2 vUv; varying float vSh; varying float vFog;',
        'void main(){',
        ' float sd = aDat.y;',
        ' float up = step(sd, uEx * 1.12 - 0.08);',
        ' float cell = aDat.x + up * 80.0;',
        ' float col = mod(cell, 16.0); float row = floor(cell / 16.0);',
        ' vUv = vec2((col + uv.x) / 16.0, 1.0 - (row + 1.0 - uv.y) * 0.099609375);',
        ' float jump = max(0.0, sin(uTime * (5.5 + sd * 3.0) + sd * 50.0)) * uEx * (0.12 + 0.26 * sd);',
        ' float idle = sin(uTime * (1.1 + sd) + sd * 31.0) * 0.03;',
        ' vec3 p = aPos + vec3(position.x * 0.64 * aDat.w + idle, position.y * 1.02 * aDat.w + jump, 0.0);',
        ' vec4 mv = modelViewMatrix * vec4(p, 1.0);',
        ' gl_Position = projectionMatrix * mv;',
        ' vSh = aDat.z;',
        ' float d = length(mv.xyz);',
        ' vFog = 1.0 - exp(-uFogD * uFogD * d * d);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D uMap; uniform vec3 uFogC; uniform float uIsik;',
        'varying vec2 vUv; varying float vSh; varying float vFog;',
        'void main(){',
        ' vec4 c = texture2D(uMap, vUv);',
        ' if (c.a < 0.5) discard;',
        ' vec3 col = c.rgb * vSh * uIsik;',
        ' gl_FragColor = vec4(mix(col, uFogC, vFog), 1.0);',
        '#include <tonemapping_fragment>',
        '#include <encodings_fragment>',
        '}'
      ].join('\n')
    });
    const kalabalik = new T.Mesh(kalabalikG, kalabalikM);
    kalabalik.frustumCulled = false;
    scene.add(kalabalik);

    const bayrakM = [];
    const bayraklar = [];
    const R2 = rastgele(19);
    function bayrakMat(t) {
      return new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: { uMap: { value: t }, uTime: { value: 0 }, uFaz: { value: 0 }, uFogC: { value: sisRenk }, uFogD: { value: 0.0075 }, uG: { value: 1 } },
        vertexShader: [
          'uniform float uTime; uniform float uFaz; uniform float uFogD; uniform float uG;',
          'varying vec2 vUv; varying float vSh; varying float vFog;',
          'void main(){',
          ' vUv = uv;',
          ' float k = uv.x;',
          ' float w = sin(position.x * 2.6 - uTime * 6.0 * uG + uFaz) * 0.16 * k + sin(position.y * 3.1 - uTime * 4.3 + uFaz) * 0.05 * k;',
          ' vec3 p = position + vec3(0.0, -k * k * 0.12, w);',
          ' vSh = 0.78 + 0.22 * cos(position.x * 2.6 - uTime * 6.0 * uG + uFaz);',
          ' vec4 mv = modelViewMatrix * vec4(p, 1.0);',
          ' gl_Position = projectionMatrix * mv;',
          ' float d = length(mv.xyz); vFog = 1.0 - exp(-uFogD * uFogD * d * d);',
          '}'
        ].join('\n'),
        fragmentShader: [
          'uniform sampler2D uMap; uniform vec3 uFogC;',
          'varying vec2 vUv; varying float vSh; varying float vFog;',
          'void main(){ vec3 c = texture2D(uMap, vUv).rgb * vSh * 0.92; gl_FragColor = vec4(mix(c, uFogC, vFog), 1.0);',
          '#include <tonemapping_fragment>',
          '#include <encodings_fragment>',
          '}'
        ].join('\n')
      });
    }
    const direkM = new T.MeshLambertMaterial({ color: '#888888' });
    const bayrakYerleri = [[-24, 3], [-15, 6], [-6, 2], [5, 5], [14, 3], [23, 7], [-19, 15], [19, 13], [-2, 11], [9, 17]];
    bayrakYerleri.forEach(function (b, i) {
      const t = tribunler[0], s = t.siralar[b[1]];
      const geo = new T.PlaneGeometry(2.6, 1.7, 18, 8); geo.translate(1.3, 0, 0);
      const m = bayrakMat(null); m.uniforms.uFaz.value = R2() * 6.28; m.uniforms.uG.value = 0.8 + R2() * 0.5;
      bayrakM.push(m);
      const f = new T.Mesh(geo, m);
      const grp = new T.Group();
      const direk = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 2.9, 6), direkM); direk.position.y = 1.45; grp.add(direk);
      f.position.set(0, 2.05, 0); grp.add(f);
      grp.position.set(b[0], s.y + 0.4, s.z + 0.05);
      grp.rotation.y = (i & 1) ? 0.25 : -0.25;
      grp.userData.f = f;
      scene.add(grp);
      bayraklar.push(grp);
    });

    const pankartM = new T.MeshBasicMaterial({ map: null, toneMapped: true, color: '#c8c8c8' });
    const pankart = new T.Mesh(new T.PlaneGeometry(76, 1.25), pankartM);
    pankart.position.set(0, 0.78, -7.68);
    scene.add(pankart);

    const yumT = yumusakDokusu();
    const DUMAN = 420;
    const dG = new T.BufferGeometry();
    const dPos = new Float32Array(DUMAN * 3), dBoy = new Float32Array(DUMAN), dSay = new Float32Array(DUMAN), dRenk = new Float32Array(DUMAN * 3);
    dG.setAttribute('position', new T.BufferAttribute(dPos, 3));
    dG.setAttribute('aBoy', new T.BufferAttribute(dBoy, 1));
    dG.setAttribute('aSay', new T.BufferAttribute(dSay, 1));
    dG.setAttribute('aRenk', new T.BufferAttribute(dRenk, 3));
    const dM = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uMap: { value: yumT }, uOlcek: { value: 400 } },
      vertexShader: 'attribute float aBoy; attribute float aSay; attribute vec3 aRenk; uniform float uOlcek; varying float vA; varying vec3 vR; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aBoy * uOlcek / -mv.z; vA = aSay; vR = aRenk; }',
      fragmentShader: 'uniform sampler2D uMap; varying float vA; varying vec3 vR; void main(){ vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(vR, t.a * vA); \n#include <encodings_fragment>\n }'
    });
    const duman = new T.Points(dG, dM); duman.frustumCulled = false; scene.add(duman);
    const dumanlar = [];
    for (let i = 0; i < DUMAN; i++) dumanlar.push({ ya: 1, omur: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, b: 1, r: 1, g: 1, bl: 1 });
    let dSira = 0;
    function dumanAt(x, y, z, renk, boy, omur, vx, vy, vz) {
      const p = dumanlar[dSira]; dSira = (dSira + 1) % DUMAN;
      p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.ya = 0; p.omur = omur; p.b = boy; p.r = renk.r; p.g = renk.g; p.bl = renk.b;
    }
    const atesM = new T.SpriteMaterial({ map: parlamaDokusu('rgba(255,240,200,1)', 'rgba(255,60,20,0.55)'), blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, fog: false });
    const mesaleler = [];
    for (let i = 0; i < 10; i++) {
      const sp = new T.Sprite(atesM); sp.visible = false; sp.scale.set(1.6, 1.6, 1); scene.add(sp);
      mesaleler.push({ sp: sp, kalan: 0, x: 0, y: 0, z: 0, faz: Math.random() * 10 });
    }
    const KONFETI = 360;
    const kG = new T.BufferGeometry();
    const kPos = new Float32Array(KONFETI * 3), kBoy = new Float32Array(KONFETI), kSay = new Float32Array(KONFETI), kRenk = new Float32Array(KONFETI * 3);
    kG.setAttribute('position', new T.BufferAttribute(kPos, 3));
    kG.setAttribute('aBoy', new T.BufferAttribute(kBoy, 1));
    kG.setAttribute('aSay', new T.BufferAttribute(kSay, 1));
    kG.setAttribute('aRenk', new T.BufferAttribute(kRenk, 3));
    const kM = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uOlcek: { value: 400 }, uTime: { value: 0 } },
      vertexShader: 'attribute float aBoy; attribute float aSay; attribute vec3 aRenk; uniform float uOlcek; uniform float uTime; varying float vA; varying vec3 vR; varying float vF; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aBoy * uOlcek / -mv.z; vA = aSay; vR = aRenk; vF = position.x * 7.0 + position.z * 5.0 + uTime * 9.0; }',
      fragmentShader: 'varying float vA; varying vec3 vR; varying float vF; void main(){ vec2 p = gl_PointCoord - 0.5; float s = abs(sin(vF)); if (abs(p.x) > 0.5 * s + 0.08 || abs(p.y) > 0.32) discard; gl_FragColor = vec4(vR * (0.75 + 0.25 * s), vA); \n#include <encodings_fragment>\n }'
    });
    const konfeti = new T.Points(kG, kM); konfeti.frustumCulled = false; scene.add(konfeti);
    const konfetiler = [];
    for (let i = 0; i < KONFETI; i++) konfetiler.push({ ya: 9, x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, f: Math.random() * 6 });
    let konfetiAcik = false;

    let coskuHedef = 0.12, cosku = 0.12, zaman = 0;
    S.cosku = function (v) { coskuHedef = v; };
    S.coskuAni = function (v) { cosku = v; coskuHedef = Math.min(coskuHedef, v); };
    S.mesale = function (sure) {
      const t = tribunler[0];
      mesaleler.forEach(function (m, i) {
        const s = t.siralar[1 + Math.floor(Math.random() * 6)];
        m.x = -26 + i * 5.6 + (Math.random() - 0.5) * 2; m.y = s.y + 1.0; m.z = s.z + 0.3;
        m.kalan = sure * (0.7 + Math.random() * 0.5);
        m.sp.position.set(m.x, m.y, m.z); m.sp.visible = true;
      });
    };
    let dTemiz = false;
    S.konfeti = function (acik) {
      konfetiAcik = acik;
      konfetiler.forEach(function (k) { k.ya = acik ? 99 : 9; });
      if (!acik) {
        mesaleler.forEach(function (m) { m.kalan = 0; m.sp.visible = false; });
        dumanlar.forEach(function (p) { p.ya = p.omur; });
        dTemiz = true;
      }
    };
    S.takimlar = function (ev) {
      atlasRenk.ana = ev.ana; atlasRenk.ikinci = ev.ikinci;
      const yeni = seyirciAtlasi(atlasRenk, 3 + Math.floor(Math.random() * 1000));
      kalabalikM.uniforms.uMap.value = yeni;
      if (atlas) atlas.dispose();
      atlas = yeni;
      const bt = bayrakDokusu(ev);
      bayrakM.forEach(function (m) { if (m.uniforms.uMap.value) m.uniforms.uMap.value.dispose(); m.uniforms.uMap.value = bt; });
      const pt = pankartDokusu(ev.adBuyuk, ev); pt.repeat.set(6, 1); pt.anisotropy = maxAni;
      if (pankartM.map) pankartM.map.dispose();
      pankartM.map = pt; pankartM.needsUpdate = true;
    };

    const tmpC = new T.Color();
    S.update = function (dt, dondur) {
      zaman += dt;
      cosku += (coskuHedef - cosku) * Math.min(1, dt * 1.6);
      kalabalikM.uniforms.uTime.value = zaman;
      kalabalikM.uniforms.uEx.value = cosku;
      bayrakM.forEach(function (m) { m.uniforms.uTime.value = zaman; });
      ledT.offset.x = (zaman * 0.018) % 1;
      led2T.offset.x = (-zaman * 0.012) % 1;
      S.file.guncelle(dt, dondur);
      let dumanVar = false;
      mesaleler.forEach(function (m) {
        if (m.kalan <= 0) { m.sp.visible = false; return; }
        m.kalan -= dt;
        const f = 1.3 + Math.sin(zaman * 31 + m.faz) * 0.25 + Math.sin(zaman * 17 + m.faz * 2) * 0.2;
        m.sp.scale.set(f * 1.4, f * 1.4, 1);
        tmpC.setRGB(0.75, 0.32 + Math.random() * 0.08, 0.3);
        if (Math.random() < dt * 22) dumanAt(m.x + (Math.random() - 0.5) * 0.3, m.y + 0.3, m.z, tmpC, 1.6 + Math.random(), 3.5 + Math.random() * 2, (Math.random() - 0.5) * 0.4, 1.0 + Math.random() * 0.6, 0.6 + Math.random() * 0.5);
        dumanVar = true;
      });
      for (let i = 0; i < DUMAN; i++) {
        const p = dumanlar[i];
        if (p.ya >= p.omur) { dBoy[i] = 0; dSay[i] = 0; continue; }
        p.ya += dt; dumanVar = true;
        const k = p.ya / p.omur;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy *= (1 - dt * 0.2);
        dPos[i * 3] = p.x; dPos[i * 3 + 1] = p.y; dPos[i * 3 + 2] = p.z;
        dBoy[i] = p.b * (1 + k * 3.2);
        dSay[i] = Math.min(1, p.ya * 3) * (1 - k) * 0.45;
        dRenk[i * 3] = p.r; dRenk[i * 3 + 1] = p.g; dRenk[i * 3 + 2] = p.bl;
      }
      if (dumanVar || dTemiz) { dTemiz = false; dG.attributes.position.needsUpdate = true; dG.attributes.aBoy.needsUpdate = true; dG.attributes.aSay.needsUpdate = true; dG.attributes.aRenk.needsUpdate = true; }
      const kRenkler = [atlasRenk.ana, atlasRenk.ikinci, '#ffd23f', '#ffffff'];
      let kVar = false;
      for (let i = 0; i < KONFETI; i++) {
        const k = konfetiler[i];
        if (k.ya > 8) {
          if (!konfetiAcik) { kSay[i] = 0; continue; }
          k.x = (Math.random() - 0.5) * 30; k.y = 9 + Math.random() * 12; k.z = 2 + Math.random() * 14;
          k.vx = (Math.random() - 0.5) * 0.8; k.vy = -1 - Math.random() * 1.2; k.vz = (Math.random() - 0.5) * 0.8; k.ya = Math.random() * -6;
          tmpC.set(kRenkler[i % 4]);
          kRenk[i * 3] = tmpC.r; kRenk[i * 3 + 1] = tmpC.g; kRenk[i * 3 + 2] = tmpC.b;
        }
        k.ya += dt; kVar = true;
        if (k.ya < 0) { kSay[i] = 0; continue; }
        k.x += (k.vx + Math.sin(zaman * 2 + k.f) * 0.5) * dt; k.y += k.vy * dt; k.z += k.vz * dt;
        kPos[i * 3] = k.x; kPos[i * 3 + 1] = k.y; kPos[i * 3 + 2] = k.z;
        kBoy[i] = 0.16; kSay[i] = k.y < 0.05 ? 0 : 1;
        if (k.y < 0) k.ya = 9;
      }
      if (kVar) { kG.attributes.position.needsUpdate = true; kG.attributes.aBoy.needsUpdate = true; kG.attributes.aSay.needsUpdate = true; kG.attributes.aRenk.needsUpdate = true; }
      kM.uniforms.uTime.value = zaman;
    };

    let pikselOran = Math.min(window.devicePixelRatio || 1, 2);
    S.pikselOran = function (v) { if (v) { pikselOran = v; S.resize(); } return pikselOran; };
    S.resize = function () {
      const w = kanvas.clientWidth || window.innerWidth, h = kanvas.clientHeight || window.innerHeight;
      renderer.setPixelRatio(pikselOran);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const olcek = h * pikselOran / (2 * Math.tan(camera.fov * Math.PI / 360));
      dM.uniforms.uOlcek.value = olcek; kM.uniforms.uOlcek.value = olcek;
    };
    S.fovGuncel = function () {
      const h = kanvas.clientHeight || window.innerHeight;
      const olcek = h * pikselOran / (2 * Math.tan(camera.fov * Math.PI / 360));
      dM.uniforms.uOlcek.value = olcek; kM.uniforms.uOlcek.value = olcek;
    };
    S.render = function () { renderer.render(scene, camera); };
    S.takimlar({ ana: '#d81e2c', ikinci: '#ffffff', bayrak: 'tr', adBuyuk: 'TÜRKİYE' });
    return S;
  };
})();
