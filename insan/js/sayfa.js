(function () {
  var T = THREE;
  var tuval = document.getElementById('c'), sahneEl = document.getElementById('sahne');
  var R = new T.WebGLRenderer({ canvas: tuval, antialias: true });
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  if (T.sRGBEncoding !== undefined) R.outputEncoding = T.sRGBEncoding;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  var S = new T.Scene();
  S.background = new T.Color('#2a323b');
  S.fog = new T.Fog('#2a323b', 6, 14);
  S.add(new T.HemisphereLight(0xf2f4ff, 0x4a4036, 0.7));
  var gunes = new T.DirectionalLight(0xffffff, 0.95);
  gunes.position.set(1.6, 3.2, 2.4);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048);
  gunes.shadow.camera.left = -1.5; gunes.shadow.camera.right = 1.5;
  gunes.shadow.camera.top = 2.2; gunes.shadow.camera.bottom = -0.6;
  gunes.shadow.camera.near = 0.5; gunes.shadow.camera.far = 8;
  gunes.shadow.bias = -0.0004;
  S.add(gunes);
  var arka = new T.DirectionalLight(0xbfd0ff, 0.35);
  arka.position.set(-2, 1.6, -2.2);
  S.add(arka);
  var zemin = new T.Mesh(new T.CircleGeometry(4, 64), new T.MeshStandardMaterial({ color: '#3b434b', roughness: 0.95 }));
  zemin.rotation.x = -Math.PI / 2;
  zemin.receiveShadow = true;
  S.add(zemin);
  var izgara = new T.GridHelper(8, 32, 0x6c7884, 0x606a74);
  izgara.position.y = 0.001;
  izgara.material.transparent = true; izgara.material.opacity = 0.35;
  S.add(izgara);

  var kit = Object.assign({}, INSAN.VARSAYILAN);
  var M = new INSAN.Model({ kit: kit, anizotropi: R.capabilities.getMaxAnisotropy ? Math.min(8, R.capabilities.getMaxAnisotropy()) : 1 });
  var I = M.iskelet;
  S.add(M.kok);

  var C = new T.PerspectiveCamera(32, 1, 0.02, 40);
  var kam = { yaw: 0.45, pitch: 0.12, uzak: 4.3, hedef: new T.Vector3(0, 0.9, 0), odak: 'beden', don: false };
  var ODAK = {
    beden: { uzak: 4.3, kemik: null, nokta: [0, 0.9, 0] },
    bas: { uzak: 0.75, kemik: 'bas', ek: [0, 0.07, 0.02] },
    omuzSol: { uzak: 0.85, kemik: 'kolSol', ek: [0, -0.04, 0] },
    omuzSag: { uzak: 0.85, kemik: 'kolSag', ek: [0, -0.04, 0] },
    elSol: { uzak: 0.5, kemik: 'elSol', ek: [0, -0.05, 0] },
    elSag: { uzak: 0.5, kemik: 'elSag', ek: [0, -0.05, 0] },
    ayak: { uzak: 1.1, kemik: null, nokta: [0, 0.1, 0.06] }
  };
  function hedefHesap(out) {
    var o = ODAK[kam.odak];
    if (o.kemik) {
      I.kemik[o.kemik].getWorldPosition(out);
      var e = new T.Vector3().fromArray(o.ek).applyQuaternion(I.kemik[o.kemik].getWorldQuaternion(new T.Quaternion()));
      return out.add(e);
    }
    return out.fromArray(o.nokta);
  }
  document.getElementById('odak').addEventListener('change', function (e) {
    kam.odak = e.target.value;
    kam.uzak = ODAK[kam.odak].uzak;
    hedefHesap(kam.hedef);
  });
  var donBtn = document.getElementById('donBtn');
  donBtn.addEventListener('click', function () { kam.don = !kam.don; donBtn.classList.toggle('acik', kam.don); });

  var isaretler = {}, surukle = null, sonMesafe = 0;
  sahneEl.addEventListener('pointerdown', function (e) {
    if (e.target !== tuval) return;
    isaretler[e.pointerId] = { x: e.clientX, y: e.clientY };
    tuval.setPointerCapture(e.pointerId);
    var k = Object.keys(isaretler);
    if (k.length === 2) { var a = isaretler[k[0]], b = isaretler[k[1]]; sonMesafe = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  sahneEl.addEventListener('pointermove', function (e) {
    var p = isaretler[e.pointerId];
    if (!p) return;
    var k = Object.keys(isaretler);
    if (k.length === 1) {
      kam.yaw -= (e.clientX - p.x) * 0.008;
      kam.pitch = Math.max(-0.6, Math.min(1.35, kam.pitch + (e.clientY - p.y) * 0.006));
    } else if (k.length === 2) {
      p.x = e.clientX; p.y = e.clientY;
      var a = isaretler[k[0]], b = isaretler[k[1]], m = Math.hypot(a.x - b.x, a.y - b.y);
      if (sonMesafe > 0) kam.uzak = Math.max(0.25, Math.min(8, kam.uzak * sonMesafe / m));
      sonMesafe = m;
      return;
    }
    p.x = e.clientX; p.y = e.clientY;
  });
  function birak(e) { delete isaretler[e.pointerId]; sonMesafe = 0; }
  sahneEl.addEventListener('pointerup', birak);
  sahneEl.addEventListener('pointercancel', birak);
  sahneEl.addEventListener('wheel', function (e) {
    e.preventDefault();
    kam.uzak = Math.max(0.25, Math.min(8, kam.uzak * Math.exp(e.deltaY * 0.001)));
  }, { passive: false });

  var ornek = [], _v = new T.Vector3();
  (function () {
    var p = M.govde.geometry.attributes.position, adim = 4;
    for (var i = 0; i < p.count; i += adim) ornek.push(i);
  })();
  function zemineOturt() {
    M.kok.position.y = 0;
    M.kok.updateMatrixWorld(true);
    var g = M.govde, p = g.geometry.attributes.position, en = Infinity;
    var dt = g.boneTransform ? 'boneTransform' : (g.applyBoneTransform ? 'applyBoneTransform' : null);
    if (!dt) return;
    for (var j = 0; j < ornek.length; j++) {
      _v.fromBufferAttribute(p, ornek[j]);
      g[dt](ornek[j], _v);
      _v.applyMatrix4(g.matrixWorld);
      if (_v.y < en) en = _v.y;
    }
    if (isFinite(en)) M.kok.position.y = -en;
    M.kok.updateMatrixWorld(true);
  }

  var uyariEl = document.getElementById('uyari'), uyariZ = 0;
  function uyar(m) {
    uyariEl.textContent = m;
    uyariEl.classList.add('on');
    clearTimeout(uyariZ);
    uyariZ = setTimeout(function () { uyariEl.classList.remove('on'); }, 1600);
  }

  var kaydiricilar = [], legenGirdi = {};
  function bicim(v) { var r = Math.round(v * 10) / 10; return (Math.abs(r) < 0.05 ? 0 : r).toFixed(Math.abs(r - Math.round(r)) < 0.05 ? 0 : 1) + '°'; }
  function yenile() {
    for (var i = 0; i < kaydiricilar.length; i++) {
      var k = kaydiricilar[i], v = I.d[k.ad][k.dof];
      if (document.activeElement !== k.girdi || !k.surukleniyor) k.girdi.value = v;
      k.cikti.textContent = bicim(v);
    }
    Object.keys(legenGirdi).forEach(function (k) { legenGirdi[k].o.textContent = bicim(legen[k]); });
  }
  var bekleyen = false;
  function degisti() {
    if (bekleyen) return;
    bekleyen = true;
    requestAnimationFrame(function () { bekleyen = false; zemineOturt(); yenile(); });
  }

  var gruplar = [], grupEl = {}, eklemKutu = document.getElementById('eklemler');
  I.sira.forEach(function (ad) {
    var e = I.E[ad];
    if (!grupEl[e.grup]) {
      var det = document.createElement('details'), sm = document.createElement('summary');
      sm.textContent = e.grup;
      det.appendChild(sm);
      eklemKutu.appendChild(det);
      grupEl[e.grup] = det;
      gruplar.push(e.grup);
    }
    var kutu = document.createElement('div');
    kutu.className = 'eklem';
    var bas = document.createElement('div');
    bas.className = 'eklemBas';
    var ba = document.createElement('b');
    ba.textContent = e.etiket;
    var sf = document.createElement('button');
    sf.type = 'button';
    sf.textContent = 'Sıfırla';
    sf.addEventListener('click', function () {
      e.dof.forEach(function (x) { I.ayarla(ad, x.ad, 0); });
      degisti();
    });
    bas.appendChild(ba); bas.appendChild(sf);
    kutu.appendChild(bas);
    e.dof.forEach(function (x) {
      var d = document.createElement('div');
      d.className = 'dof';
      var ust = document.createElement('div');
      ust.className = 'dofUst';
      var et = document.createElement('span');
      et.textContent = x.etiket;
      var ci = document.createElement('output');
      ust.appendChild(et); ust.appendChild(ci);
      var g = document.createElement('input');
      g.type = 'range'; g.min = x.min; g.max = x.max; g.step = 0.5; g.value = I.d[ad][x.ad];
      g.setAttribute('aria-label', e.etiket + ': ' + x.etiket);
      var alt = document.createElement('div');
      alt.className = 'dofAlt';
      var s1 = document.createElement('span'), s2 = document.createElement('span');
      s1.textContent = x.eksi + ' ' + x.min + '°';
      s2.textContent = x.arti + ' ' + x.max + '°';
      alt.appendChild(s1); alt.appendChild(s2);
      d.appendChild(ust); d.appendChild(g); d.appendChild(alt);
      kutu.appendChild(d);
      var k = { ad: ad, dof: x.ad, girdi: g, cikti: ci, surukleniyor: false };
      kaydiricilar.push(k);
      g.addEventListener('input', function () {
        k.surukleniyor = true;
        var iste = +g.value, r = I.ayarla(ad, x.ad, iste);
        if (Math.abs(r - iste) > 0.75) uyar(e.etiket + ': ' + x.etiket.toLowerCase() + ' burada durur (' + bicim(r) + ')');
        degisti();
      });
      g.addEventListener('change', function () { k.surukleniyor = false; g.value = I.d[ad][x.ad]; });
    });
    grupEl[e.grup].appendChild(kutu);
  });

  function iki(o) {
    var p = {};
    Object.keys(o).forEach(function (k) {
      if (k.indexOf('*') >= 0) { p[k.replace('*', 'Sol')] = o[k]; p[k.replace('*', 'Sag')] = o[k]; }
      else p[k] = o[k];
    });
    return p;
  }
  function yumruk(y) {
    var p = {};
    ['isaret', 'orta', 'yuzuk', 'serce'].forEach(function (f) {
      p[f + '1' + y] = { buk: 88, yana: 0 };
      p[f + '2' + y] = { buk: 105 };
      p[f + '3' + y] = { buk: 62 };
    });
    p['basparmak1' + y] = { pal: 48, rad: 10 };
    p['basparmak2' + y] = { buk: 45 };
    p['basparmak3' + y] = { buk: 55 };
    return p;
  }
  var POZ = [
    ['Ayakta', {}],
    ['Kollar yukarı', iki({ 'kol*': { yana: 175 }, 'el*': { buk: -20 } })],
    ['Kollar öne', iki({ 'kol*': { one: 90 }, 'onBurgu*': { pron: 80 } })],
    ['Çömelme', iki({ 'uy*': { one: 118, yana: 14, don: -12 }, 'ba*': { buk: 138 }, 'ay*': { buk: 18 }, bel: { one: 35 }, sirt: { one: 12 }, 'kol*': { one: 60 }, 'on*': { buk: 40 } })],
    ['Sandalyede', iki({ 'uy*': { one: 88 }, 'ba*': { buk: 88 }, 'kol*': { one: 20 }, 'on*': { buk: 70 } })],
    ['Koşu', { uySol: { one: 62 }, baSol: { buk: 95 }, aySol: { buk: 10 }, uySag: { one: -22 }, baSag: { buk: 35 }, aySag: { buk: -30 }, kolSol: { one: -45 }, onSol: { buk: 95 }, kolSag: { one: 55 }, onSag: { buk: 100 }, bel: { one: 10, don: 4 }, gogus: { don: -10 } }],
    ['Tekme', { uySag: { one: 110 }, baSag: { buk: 0 }, aySag: { buk: -40 }, kolSol: { yana: 70 }, kolSag: { yana: 50, one: -20 }, bel: { one: -15 } }],
    ['Yumruk', Object.assign(iki({ 'el*': { buk: 10 }, 'on*': { buk: 120 }, 'kol*': { one: 35, don: 20 } }), yumruk('Sol'), yumruk('Sag'))],
    ['Sağa bak', { boyun: { don: -40, yana: -8 }, bas: { don: -30 }, gozSol: { yatay: -30 }, gozSag: { yatay: -30 } }],
    ['Yukarı bak', { boyun: { one: -40 }, bas: { one: -18 }, cene: { ac: 6 }, gozSol: { dikey: 20 }, gozSag: { dikey: 20 } }],
    ['Ağız açık', { cene: { ac: 26 }, bas: { one: -8 } }],
    ['Öne eğil', iki({ bel: { one: 40 }, sirt: { one: 15 }, gogus: { one: 8 }, 'uy*': { one: 78 }, 'kol*': { one: 75 }, boyun: { one: -15 } }), { one: 78 }],
    ['Yüzüstü', iki({ 'kol*': { yana: 80, don: -60 }, 'on*': { buk: 90 }, boyun: { one: -30 }, 'ay*': { buk: -45 } }), { one: 90 }],
    ['Yan yatış', { kolSag: { one: 90, yana: 0 }, onSag: { buk: 120 }, uySol: { one: 40 }, baSol: { buk: 70 }, uySag: { one: 20 }, baSag: { buk: 30 }, boyun: { yana: 20 } }, { yana: 90 }]
  ];
  var legen = { one: 0, yana: 0, don: 0 };
  function legenUygula() {
    var D = Math.PI / 180;
    I.kemik.kalca.quaternion.setFromEuler(new T.Euler(legen.one * D, legen.don * D, -legen.yana * D, 'YXZ'));
    I.kemik.kalca.updateMatrixWorld(true);
  }
  function legenAyarla(o) {
    ['one', 'yana', 'don'].forEach(function (k) { legen[k] = o && isFinite(o[k]) ? +o[k] : 0; if (legenGirdi[k]) legenGirdi[k].g.value = legen[k]; });
    legenUygula();
  }
  [['one', 'Öne-arkaya eğim', -90, 90, 'Arkaya', 'Öne'], ['yana', 'Yana yatma', -90, 90, 'Sağa', 'Sola'], ['don', 'Dönüş', -180, 180, 'Sağa', 'Sola']].forEach(function (x) {
    var kutu = document.getElementById('legen'), d = document.createElement('div');
    d.className = 'dof';
    d.innerHTML = '<div class="dofUst"><span></span><output></output></div><input type="range" step="1"><div class="dofAlt"><span></span><span></span></div>';
    d.querySelector('.dofUst span').textContent = x[1];
    var g = d.querySelector('input'), o = d.querySelector('output'), al = d.querySelectorAll('.dofAlt span');
    g.min = x[2]; g.max = x[3]; g.value = 0;
    g.setAttribute('aria-label', 'Beden: ' + x[1]);
    al[0].textContent = x[4] + ' ' + x[2] + '°'; al[1].textContent = x[5] + ' ' + x[3] + '°';
    o.textContent = '0°';
    legenGirdi[x[0]] = { g: g, o: o };
    g.addEventListener('input', function () { legen[x[0]] = +g.value; legenUygula(); degisti(); });
    kutu.appendChild(d);
  });
  var pozKutu = document.getElementById('pozlar');
  POZ.forEach(function (p) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = p[0];
    b.addEventListener('click', function () { legenAyarla(p[2]); I.poz(p[1], true); degisti(); });
    pozKutu.appendChild(b);
  });
  var rb = document.createElement('button');
  rb.type = 'button';
  rb.textContent = 'Rastgele';
  rb.addEventListener('click', function () {
    var p = {};
    I.sira.forEach(function (ad) {
      var o = {};
      I.E[ad].dof.forEach(function (x) { o[x.ad] = x.min + Math.random() * (x.max - x.min); });
      p[ad] = o;
    });
    legenAyarla(null);
    I.poz(p, true);
    degisti();
  });
  pozKutu.appendChild(rb);
  var salla = null, sb = document.createElement('button');
  sb.type = 'button';
  sb.textContent = 'Salla';
  sb.addEventListener('click', function () {
    if (salla) {
      I.durumYaz(salla.d);
      I.guncelle();
      M.kok.rotation.y = 0;
      salla = null;
      sb.classList.remove('secili');
      degisti();
      return;
    }
    salla = { d: I.durumAl(), t0: -1 };
    sb.classList.add('secili');
  });
  pozKutu.appendChild(sb);
  function sallaAdim(t) {
    if (!salla) return;
    if (salla.t0 < 0) salla.t0 = t;
    var u = (t - salla.t0) / 1000, w = Math.PI * 2 * 1.1, s = Math.sin(w * u), c = Math.cos(w * u);
    var d = salla.d, e = Math.max(0, Math.sin(w * 2 * u));
    I.durumYaz(d);
    I.d.kolSol.one = d.kolSol.one + 55 * s;
    I.d.kolSag.one = d.kolSag.one - 55 * s;
    I.d.kolSol.yana = d.kolSol.yana + 25 * (1 - c) * 0.5;
    I.d.kolSag.yana = d.kolSag.yana + 25 * (1 + c) * 0.5;
    I.d.gogus.don = d.gogus.don + 12 * s;
    I.guncelle();
    zemineOturt();
    M.kok.position.y += 0.09 * e * e;
    M.kok.rotation.y = 0.55 * s;
    M.kok.updateMatrixWorld(true);
  }

  function renkler(id, liste, alan) {
    var k = document.getElementById(id);
    liste.forEach(function (r) {
      var b = document.createElement('button');
      b.type = 'button';
      b.style.background = r;
      b.setAttribute('aria-label', r);
      if (kit[alan] === r) b.classList.add('secili');
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(k.children, function (c) { c.classList.remove('secili'); });
        b.classList.add('secili');
        kit[alan] = r;
        if (alan === 'sort') kit.sortBant = koyu(r);
        M.giydir(Object.assign({}, kit));
      });
      k.appendChild(b);
    });
  }
  function koyu(h) {
    var c = new T.Color(h);
    c.multiplyScalar(0.72);
    return '#' + c.getHexString();
  }
  renkler('tenler', ['#f1c9a8', '#e2b08c', '#d9a57f', '#b98160', '#8d5a3c', '#5e3a26'], 'ten');
  renkler('saclar', ['#1c1410', '#3a2618', '#6b4426', '#a8743e', '#d8b46a', '#8a8a8a'], 'sac');
  renkler('sortlar', ['#5b616b', '#1f3f7a', '#8a1f24', '#2d6a3a', '#e3e3e3', '#1a1a1a'], 'sort');
  renkler('ustRenkler', ['#b9db2f', '#f08a24', '#e8e5de', '#26282c', '#e0457b', '#3d8fd1'], 'ustRenk');
  document.getElementById('ustSec').addEventListener('change', function (e) { kit.ust = e.target.value; M.giydir(Object.assign({}, kit)); });
  document.getElementById('altSec').addEventListener('change', function (e) { kit.alt = e.target.value; M.giydir(Object.assign({}, kit)); });
  document.getElementById('sacStil').addEventListener('change', function (e) { kit.sacStil = e.target.value; M.giydir(Object.assign({}, kit)); });
  document.getElementById('kirp').addEventListener('input', function (e) { M.kirp(+e.target.value); });
  document.getElementById('carpisma').addEventListener('change', function (e) { I.carpisma = e.target.checked; });
  document.getElementById('ritim').addEventListener('change', function (e) { I.ritimAcik = e.target.checked; I.guncelle(); degisti(); });

  function boyut() {
    var w = sahneEl.clientWidth, h = sahneEl.clientHeight;
    R.setSize(w, h, false);
    C.aspect = w / Math.max(1, h);
    C.updateProjectionMatrix();
  }
  window.addEventListener('resize', boyut);
  boyut();
  zemineOturt();
  yenile();

  var _h = new T.Vector3(), onceki = performance.now();
  function kare(t) {
    var dt = Math.min(0.05, (t - onceki) / 1000);
    onceki = t;
    if (kam.don) kam.yaw += dt * 0.5;
    sallaAdim(t);
    hedefHesap(_h);
    kam.hedef.lerp(_h, 1 - Math.exp(-dt * 10));
    var cp = Math.cos(kam.pitch);
    C.position.set(kam.hedef.x + Math.sin(kam.yaw) * cp * kam.uzak, kam.hedef.y + Math.sin(kam.pitch) * kam.uzak, kam.hedef.z + Math.cos(kam.yaw) * cp * kam.uzak);
    C.lookAt(kam.hedef);
    R.render(S, C);
    requestAnimationFrame(kare);
  }
  requestAnimationFrame(kare);
  window.INSAN_SAYFA = { salla: function () { sb.click(); }, ODAK: ODAK, M: M, I: I, kam: kam, legenAyarla: legenAyarla, zemineOturt: zemineOturt, degisti: degisti };
})();
