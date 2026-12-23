'use strict';
(function () {
  const T = window.THREE, PN = window.PN;
  const EN = !!(window.RidsDil && window.RidsDil.en);
  function TX(tr, en) { return EN ? en : tr; }
  function $(s) { return document.querySelector(s); }
  function say(olay, ad) { if (window.rgSay) window.rgSay(olay, ad); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  const sinir = PN.sinir;
  function gauss() { let u = 0; while (u === 0) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }
  function karisik(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function takimVar(k) { return typeof k === 'string' && PN.TAKIMLAR.some(function (t) { return t.kod === k; }); }
  function tAd(t) { return EN ? t.en : t.ad; }
  function tKisa(t) { return EN ? t.enKisa : t.kisa; }
  function buyuk(s) { return EN ? s.toUpperCase() : s.toLocaleUpperCase('tr'); }
  function rastgeleRakip(kod) { const d = PN.TAKIMLAR.filter(function (t) { return t.kod !== kod; }); return d[Math.floor(Math.random() * d.length)]; }
  const ZOR = [0.15, 0.5, 0.85], ZOR_AD = ['kolay', 'orta', 'zor'], ZOR_YAZI = [TX('Kolay', 'Easy'), TX('Orta', 'Medium'), TX('Zor', 'Hard')];
  const TUR_AD = [TX('Son 16', 'Round of 16'), TX('Çeyrek Final', 'Quarter-final'), TX('Yarı Final', 'Semi-final'), TX('Final', 'Final')];
  const TUR_ELENDI = [TX('Son 16 turunda elendin.', 'Out in the round of 16.'), TX('Çeyrek finalde elendin.', 'Out in the quarter-finals.'), TX('Yarı finalde elendin.', 'Out in the semi-finals.'), TX('Finalde kaybettin.', 'Lost in the final.')];
  function turNo(n) { return n >= 16 ? 0 : (n >= 8 ? 1 : (n >= 4 ? 2 : 3)); }

  const KAYIT = 'penalti_v1';
  const ayar = { sfx: true, vib: true, tekrar: true, zorluk: 1, takim: 'tr', rakip: '', ogrendi: 0, turnuva: null, istat: { mac: 0, gal: 0, gol: 0, kurt: 0, kupa: 0 } };
  (function () {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KAYIT) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object') return;
    ['sfx', 'vib', 'tekrar'].forEach(function (k) { if (typeof d[k] === 'boolean') ayar[k] = d[k]; });
    if (d.zorluk === 0 || d.zorluk === 1 || d.zorluk === 2) ayar.zorluk = d.zorluk;
    if (takimVar(d.takim)) ayar.takim = d.takim;
    if (d.rakip === '' || takimVar(d.rakip)) ayar.rakip = d.rakip;
    if (typeof d.ogrendi === 'number' && isFinite(d.ogrendi)) ayar.ogrendi = d.ogrendi | 0;
    if (d.istat && typeof d.istat === 'object') Object.keys(ayar.istat).forEach(function (k) { const v = d.istat[k]; if (typeof v === 'number' && isFinite(v) && v >= 0) ayar.istat[k] = Math.floor(v); });
    const t = d.turnuva;
    if (t && typeof t === 'object' && takimVar(t.takim) && Array.isArray(t.kalan) && [16, 8, 4, 2].indexOf(t.kalan.length) >= 0 && t.kalan.every(takimVar) && t.kalan.indexOf(t.takim) >= 0 && (t.zorluk === 0 || t.zorluk === 1 || t.zorluk === 2)) {
      const son = Array.isArray(t.son) ? t.son.filter(function (s) { return Array.isArray(s) && s.length === 3 && takimVar(s[0]) && takimVar(s[1]) && takimVar(s[2]); }) : [];
      ayar.turnuva = { takim: t.takim, kalan: t.kalan.slice(), zorluk: t.zorluk, son: son };
    }
  })();
  function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(ayar)); } catch (e) {} }

  const kanvas = $('#c'), izK = $('#iz'), izG = izK.getContext('2d'), perde = $('#perde'), hud = $('#hud');
  let toastZ = 0;
  function toast(m, sure) {
    const t = $('#toast');
    t.textContent = m; t.classList.add('on');
    clearTimeout(toastZ);
    toastZ = setTimeout(function () { t.classList.remove('on'); }, sure || 1800);
  }
  function titret(ms) { if (ayar.vib && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } }
  let sesHazir = false;
  function sesBaslat() {
    if (sesHazir) return;
    sesHazir = true;
    PN.Ses.acik(ayar.sfx);
    PN.Ses.ac();
    PN.Ses.basla();
  }
  function sesCal(ad, a) { if (!sesHazir || !oyun || oyun.mod === 'demo') return; const f = PN.Ses[ad]; if (f) f(a); }
  function ugul(v, s) { if (sesHazir) PN.Ses.kalabalik(v, s); }
  function tik() { sesBaslat(); PN.Ses.tik(); }

  let S = null, ao = null, ko = null, sut = null, kk = null, B = null;
  const T0 = new T.Vector3(0, PN.TOP_R, 11), KZ = 0.37;
  const kBag = { kapsuller: function () { return ko.kapsuller(); }, dt: 1 / 60, tutabilir: function (tur, hiz) { return tutabilir(tur, hiz); } };
  let ekW = window.innerWidth, ekH = window.innerHeight, dpr = 1;

  const kam = { mod: 'menu', t: 0, lx: 0 };
  const oyunKam = { p: new T.Vector3(0, 2.8, 17), l: new T.Vector3(0, 1, 0), fov: 40 };
  const nisYer = { p: new T.Vector3(), l: new T.Vector3(), fov: 40 }, nisKam = new T.PerspectiveCamera(40, 1, 0.1, 200);
  function kameraCoz(yer, a, h, z) {
    const beta = Math.atan2(h - 0.11, z - 11), gam = Math.atan2(2.79 - h, z);
    let lo = -0.6, hi = 0.6;
    for (let i = 0; i < 40; i++) {
      const p = (lo + hi) / 2;
      if (Math.tan(beta - p) / 0.62 - Math.tan(gam + p) / 0.6 > 0) lo = p; else hi = p;
    }
    let p = (lo + hi) / 2, th = Math.tan(beta - p) / 0.62;
    const tw = 4.25 / z / a;
    if (tw > th) { th = tw; p = beta - Math.atan(0.62 * th); }
    yer.p.set(0, h, z);
    yer.l.set(0, h - Math.tan(p) * z, 0);
    yer.fov = 2 * Math.atan(th) * 180 / Math.PI;
  }
  function oyunKameraHesap() {
    const a = S.camera.aspect, k = sinir((a - 0.55) / 0.95, 0, 1);
    kameraCoz(oyunKam, a, lerp(3.55, 3.3, k), lerp(28, 25.4, k));
    kameraCoz(nisYer, a, lerp(2.6, 3.25, k), lerp(16.5, 19.5, k));
    nisKam.aspect = a; nisKam.fov = nisYer.fov;
    nisKam.position.copy(nisYer.p); nisKam.lookAt(nisYer.l);
    nisKam.updateProjectionMatrix(); nisKam.updateMatrixWorld();
  }
  function fovAyarla(f) {
    const c = S.camera;
    if (Math.abs(c.fov - f) > 0.01) { c.fov = f; c.updateProjectionMatrix(); S.fovGuncel(); }
  }
  function kameraGuncelle(rdt) {
    const c = S.camera, a = c.aspect;
    if (kam.mod === 'menu') {
      kam.t += rdt;
      const k = sinir((a - 0.5) / 1.0, 0, 1);
      const an = Math.sin(kam.t * 0.11) * lerp(0.17, 0.55, k);
      const r = lerp(13.5, 10.5, k);
      c.position.set(Math.sin(an) * r, lerp(2.9, 2.3, k) + Math.sin(kam.t * 0.17) * 0.35, 6 + Math.cos(an) * r);
      c.lookAt(Math.sin(an) * lerp(1.2, 0, k), lerp(1.25, 1.0, k), 2.5);
      fovAyarla(lerp(56, 40, k));
    } else if (kam.mod === 'oyun') {
      c.position.copy(oyunKam.p);
      c.lookAt(oyunKam.l);
      fovAyarla(oyunKam.fov);
    } else if (kam.mod === 'tekrar') tekrarKamera();
    c.updateMatrixWorld();
  }

  const _e = new T.Vector3(), _ray = new T.Raycaster(), _duz = new T.Plane(new T.Vector3(0, 0, 1), 0), _nd = new T.Vector2();
  function ekranda(x, y, z, c) {
    _e.set(x, y, z).project(c || S.camera);
    return { x: (_e.x + 1) / 2 * ekW, y: (1 - _e.y) / 2 * ekH };
  }
  function kaleye(sx, sy, out, c) {
    _nd.set(sx / ekW * 2 - 1, 1 - sy / ekH * 2);
    _ray.setFromCamera(_nd, c || S.camera);
    return _ray.ray.intersectPlane(_duz, out);
  }

  let oyun = null;
  let faz = 'yok', fazT = 0, ucusT = 0, sonuc = '', plan = null, kPlan = null, kTap = null, kNiyet = null, sutBekle = 0, dudukCaldi = false;
  let tepkiS = false, tepkiK = false, tutKarar = null, gecti = null, direkTur = '', olcek = 1, olcekHedef = 1, dur = false, temasZ = 0, sonucZ = 0, geriT = -1;
  let tribunKod = EN ? '' : 'tr', oynadi = false;
  const onceP = new T.Vector3(), _eu = new T.Euler();

  function insanSutcu() { return !!oyun && oyun.mod !== 'demo' && (oyun.mod === 'iki' || oyun.sira === 0); }
  function insanKaleci() { return !!oyun && (oyun.mod === 'hizli' || oyun.mod === 'turnuva') && oyun.sira === 1; }
  function macta() { return !!oyun && oyun.mod !== 'demo'; }

  function yeniMac(mod, A, B2, z, zi, turAd) {
    const ilk = Math.random() < 0.5 ? 0 : 1;
    return { mod: mod, A: A, B: B2, kitA: A.ev, kitB: PN.formaSec(A, B2), skor: [0, 0], atis: [[], []], ilk: ilk, sira: ilk, z: z, zi: zi, turAd: turAd || '', kaleKod: '', no: [0, 0], benGol: 0, benAtis: 0, benKurt: 0, bitti: -1, tr: '', yon: [], tohum: Math.floor(Math.random() * 100000) };
  }
  function tribun(t) {
    if (tribunKod === t.kod) return;
    tribunKod = t.kod;
    S.takimlar({ ana: t.seyirci[0], ikinci: t.seyirci[1], bayrak: t.kod, adBuyuk: buyuk(tAd(t)) });
  }

  function atisHazirla() {
    const m = oyun, s = m.sira;
    const atan = s === 0 ? m.A : m.B, kaleT = s === 0 ? m.B : m.A;
    ao.giydir(PN.oyuncuKit(atan, s === 0 ? m.kitA : m.kitB, m.no[s]++, m.tohum));
    if (m.kaleKod !== kaleT.kod) { ko.giydir(PN.kaleciKit(kaleT)); m.kaleKod = kaleT.kod; }
    B.koy(T0.x, T0.y, T0.z);
    B.mesh.quaternion.setFromEuler(_eu.set(Math.random() * 6.28, Math.random() * 6.28, 0));
    sut.hazirla(T0, Math.random() < 0.3);
    kk.yerles(0, 0.25);
    kk.hiz = insanKaleci() ? 1.08 : 1;
    kk.hizli = insanKaleci() ? 0.62 : lerp(0.98, 0.68, m.z);
    kk.erisim = insanKaleci() ? 1.88 : lerp(1.6, 1.8, m.z);
    kk.uzanK = insanKaleci() ? 1 : lerp(0.45, 0.82, m.z);
    kk.uzanG = insanKaleci() ? 0.12 : lerp(0.22, 0.14, m.z);
    S.file.sifirla();
    S.cosku(0.15);
    faz = 'hazir'; fazT = 0; ucusT = 0; geriT = -1; sonuc = ''; plan = null; kPlan = null; kTap = null; kNiyet = null; dudukCaldi = false;
    tepkiS = false; tepkiK = false; tutKarar = null; gecti = null; direkTur = '';
    sutBekle = 1.35 + Math.random() * 0.6;
    olcek = 1; olcekHedef = 1;
    kSay = 0; kZaman = 0;
    for (let i = 0; i < 3; i++) { sut.guncelle(1 / 60); kk.guncelle(1 / 60); }
    ko.kok.updateMatrixWorld(true);
    B.kaleciAyarla(kBag);
    kam.mod = m.mod === 'demo' ? 'menu' : 'oyun';
    $('#afis').hidden = true;
    if (m.mod !== 'demo') { tabelaCiz(); ipucuGoster(); ugul(0.05, 1.2); }
  }

  function sutBasla() {
    sut.basla(plan ? plan.v : null);
    kk.hazirlan();
    if (!insanKaleci()) cpuNiyet();
    faz = 'kos'; fazT = 0;
    ipucuGizle(); parmakGizle();
    if (macta()) ugul(0.085, 0.5);
  }
  function cpuSut() {
    const z = oyun.z, yan = Math.random() < 0.5 ? -1 : 1, r = Math.random();
    const guc = Math.random(), v = 18 + guc * 9 * (0.6 + 0.4 * z);
    const sig = lerp(0.45, 0.2, z) * (0.8 + guc * 0.5);
    const sp = Math.random() < 0.3 ? (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 28) : 0;
    if (r < 0.28) {
      const w = new T.Vector3(0, sp * 0.6, 0);
      plan = { v: B.cozYer(T0, yan * (1.2 + Math.random() * 2.0) + gauss() * sig, v - 1, w, 0.4 + Math.random() * 1.0), w: w, hiz: v - 1 };
      sutBasla();
      return;
    }
    let tx, ty;
    if (r < 0.35) { tx = gauss() * 0.35; ty = 0.4 + Math.random() * 1.2; }
    else if (Math.random() < lerp(0.3, 0.55, z)) { tx = yan * (2.5 + Math.random() * 0.75); ty = Math.random() < 0.45 ? 0.45 + Math.random() * 0.3 : 1.7 + Math.random() * 0.5; }
    else { tx = yan * (1.1 + Math.random() * 1.5); ty = 0.45 + Math.random() * 1.45; }
    tx += gauss() * sig;
    ty = Math.max(0.4, ty + gauss() * sig * 0.7);
    const w = new T.Vector3(-6, sp, 0);
    plan = { v: B.coz(T0, new T.Vector3(tx, ty, 0), v, w), w: w, hiz: v };
    sutBasla();
  }
  function kaydirmaBitti(iz) {
    const n = iz.length;
    if (n < 2) return false;
    const a = iz[0], b = iz[n - 1], dx = b.x - a.x, dy = b.y - a.y, H = ekH;
    if (-dy < 0.05 * H || -dy < 0.35 * Math.abs(dx)) return false;
    let t0 = a.t;
    for (let i = 1; i < n; i++) { if (Math.hypot(iz[i].x - a.x, iz[i].y - a.y) > 0.015 * H) { t0 = iz[i - 1].t; break; } }
    const sure = Math.max(0.03, (b.t - t0) / 1000), uz = Math.hypot(dx, dy), yer = -dy < 0.15 * H;
    const hiz = yer ? sinir(14 + (uz / H / sure - 0.45) * 8, 14, 28) : sinir(13 + (uz / H / sure - 0.6) * 7, 13, 30);
    const top = ekranda(T0.x, T0.y, T0.z, nisKam), alt = ekranda(0, yer ? PN.TOP_R : 0.4, 0, nisKam), ust = ekranda(0, 2.44, 0, nisKam);
    const dAlt = top.y - alt.y, dUst = top.y - ust.y;
    const hedefDy = yer ? dAlt : dAlt + (-dy - 0.15 * H) * (dUst - dAlt) / (0.25 * H);
    const m = hedefDy / -dy;
    const hedef = kaleye(top.x + dx * m, top.y + dy * m, new T.Vector3(), nisKam) || new T.Vector3(0, 1, 0);
    let bul = 0;
    for (let i = 1; i < n - 1; i++) { const d = ((iz[i].y - a.y) * dx - (iz[i].x - a.x) * dy) / uz; if (Math.abs(d) > Math.abs(bul)) bul = d; }
    bul /= uz;
    const bk = Math.sign(bul) * Math.max(0, Math.abs(bul) - 0.03);
    insanSut(hedef, hiz, sinir(bk / 0.17, -1, 1) * 55, yer);
    return true;
  }
  function insanSut(hedef, hiz, sp, yer) {
    const sig = 0.05 + 0.32 * Math.pow((hiz - 13) / 17, 2);
    hedef.x += gauss() * sig;
    let w;
    if (yer) {
      w = new T.Vector3(0, sp * 0.6, 0);
      plan = { v: B.cozYer(T0, hedef.x, hiz, w, 0.4 + Math.random() * 0.9), w: w, hiz: hiz };
    } else {
      hedef.y = Math.max(0.3, hedef.y + gauss() * sig * 0.8);
      hedef.z = 0;
      w = new T.Vector3(-6, sp, 0);
      plan = { v: B.coz(T0, hedef, hiz, w), w: w, hiz: hiz };
    }
    oyun.yon.push(hedef.x < -0.8 ? -1 : (hedef.x > 0.8 ? 1 : 0));
    if (oyun.yon.length > 4) oyun.yon.shift();
    oyun.benAtis++;
    if (!(ayar.ogrendi & 1)) { ayar.ogrendi |= 1; kaydet(); }
    sutBasla();
  }

  function kaleciAtla(tx, ty) { const t = B.tahmin(KZ, 2.5); kk.atla(tx, ty, t ? t.t : undefined); }
  function kaleciDokun(sx, sy) {
    if (kTap || kk.durum !== 'bekle') return;
    const p = kaleye(sx, sy, new T.Vector3());
    if (!p) return;
    halka(sx, sy);
    kaleciHedef(p.x, p.y, sx, sy);
  }
  function kaleciHedef(x, y, sx, sy) {
    let tx = x, ty = y;
    if (faz === 'ucus') {
      const t = B.tahmin(KZ, 2.5);
      if (t) {
        let yakin = false;
        if (sx !== undefined) {
          const b = ekranda(B.p.x, B.p.y, B.p.z), c = ekranda(t.x, t.y, KZ), r = Math.min(ekW, ekH);
          yakin = Math.hypot(sx - b.x, sy - b.y) < 0.2 * r || Math.hypot(sx - c.x, sy - c.y) < 0.24 * r;
        }
        const ayni = Math.abs(t.x) < 0.9 ? Math.abs(x) < 1.5 : t.x * x > 0;
        if (yakin || ayni) { const k = yakin ? 0.78 : 0.6; tx = x + (t.x - x) * k + gauss() * 0.18; ty = y + (t.y - y) * k + gauss() * 0.12; }
      }
    }
    kTap = { tx: sinir(tx, -4.2, 4.2), ty: sinir(ty, 0.15, 2.6) };
    ipucuGizle();
    if (!(ayar.ogrendi & 2)) { ayar.ogrendi |= 2; kaydet(); }
    if (faz === 'ucus') kaleciAtla(kTap.tx, kTap.ty);
  }
  function yonu(x) { return x < -0.8 ? -1 : (x > 0.8 ? 1 : 0); }
  function topTahmin() { return B.tahmin(KZ, 2.5) || { x: sinir(B.p.x + B.v.x * 0.6, -3, 3), y: 0.15, t: 0.9 }; }
  function cpuNiyet() {
    const z = oyun.z;
    B.v.copy(plan.v); B.w.copy(plan.w);
    const gercek = yonu(topTahmin().x);
    B.v.set(0, 0, 0); B.w.set(0, 0, 0);
    let g;
    if (Math.random() < lerp(0.06, 0.24, z)) g = gercek;
    else {
      let e = 0;
      const y = oyun.yon;
      if (insanSutcu() && y.length) { for (let i = 0; i < y.length; i++) e += y[i]; e = e / y.length * lerp(0, 0.2, z); }
      const q = Math.random();
      g = q < 0.12 ? 0 : (q < 0.56 - e ? -1 : 1);
    }
    kNiyet = { g: g, t: 0.2 + Math.random() * 0.1, yuklendi: false };
  }
  function kaleciYuklen() {
    const kalan = sut.vurusT - fazT;
    if (kalan <= 0.02) return;
    if (insanKaleci()) {
      if (kTap && kalan < 0.3 && Math.abs(kTap.tx) > 0.9) kk.yuklen(kTap.tx, kalan);
    } else if (kNiyet && kNiyet.g && !kNiyet.yuklendi && kalan < kNiyet.t) { kNiyet.yuklendi = true; kk.yuklen(kNiyet.g, kalan); }
  }
  function cpuKaleci() {
    const z = oyun.z, tah = topTahmin(), gercek = yonu(tah.x), g = kNiyet ? kNiyet.g : 0;
    const sapma = lerp(0.8, 0.32, z);
    let tx, ty, t0 = Math.random() * 0.06;
    if (g !== 0 && g === gercek) { tx = tah.x + gauss() * sapma; ty = tah.y + gauss() * sapma * 0.6; }
    else if (g !== 0) {
      const h = Math.random();
      tx = g * (1.5 + Math.random() * 1.3);
      ty = h < 0.5 ? 0.25 + Math.random() * 0.45 : (h < 0.8 ? 0.8 + Math.random() * 0.6 : 1.5 + Math.random() * 0.5);
    } else {
      if (Math.abs(tah.x) > 4.2 || tah.y > 2.95) return;
      const uz = lerp(1.2, 1.9, z);
      t0 = lerp(0.3, 0.18, z) + Math.random() * 0.06;
      tx = sinir(tah.x + gauss() * sapma * 0.5, -uz, uz); ty = tah.y + gauss() * sapma * 0.3;
    }
    kPlan = { t: t0, tx: sinir(tx, -4.2, 4.2), ty: sinir(ty, 0.15, 2.6), varis: Math.max(0.05, tah.t - t0) };
  }
  function tutabilir(tur, hiz) {
    if (tur !== 'el' && tur !== 'govde') return false;
    if (tutKarar === null) {
      let p = tur === 'el' ? 1.25 - hiz / 22 : 1.45 - hiz / 20;
      if (tur === 'el' && (kk.durum === 'orta' || kk.durum === 'zipla')) p += 0.35;
      p = sinir(p, 0, 0.92) * (insanKaleci() ? 1 : lerp(0.75, 1.05, oyun.z));
      tutKarar = Math.random() < p;
    }
    if (tutKarar) kk.tut(B.p, B.mesh);
    return tutKarar;
  }

  function vurusAni() {
    if (!plan) return;
    B.at(plan.v, plan.w);
    onceP.copy(B.p); gecti = null;
    const tg = B.tahmin(KZ, 2.5);
    if (tg) {
      const on = B.tahmin(KZ + 0.4, 2.5) || tg;
      kk.topGel(tg.x, tg.y, tg.t, (on.x - tg.x) / 0.4, (on.y - tg.y) / 0.4);
    }
    faz = 'ucus'; fazT = 0; ucusT = 0; temasZ = kZaman;
    sesCal('vurus', plan.hiz / 28);
    titret(15);
    if (macta()) hizGoster(plan.hiz);
    if (insanKaleci()) {
      if (kTap) {
        const t = B.tahmin(KZ, 2.5);
        let tx = kTap.tx, ty = kTap.ty;
        if (t && (Math.abs(t.x) < 0.75 ? Math.abs(tx) < 0.75 : t.x * tx > 0)) { tx += (t.x - tx) * 0.5; ty += (t.y - ty) * 0.5; }
        kaleciAtla(tx, ty);
      }
    } else cpuKaleci();
  }
  function topOlay(tur, guc) {
    if (tur === 'direk' || tur === 'ust') { direkTur = tur; sesCal('direk', guc / 18); if (macta()) titret(30); }
    else if (tur === 'file') sesCal('file', guc / 18);
    else if (tur === 'tut') { sesCal('tut'); if (macta()) titret(25); }
    else if (tur === 'kaleci') { sesCal('sek', guc / 18); if (macta()) titret(18); }
    else if (tur === 'yer') sesCal('yer', guc / 8);
    else if (tur === 'pano') sesCal('pano', guc / 10);
  }

  function sonucKontrol() {
    const p = B.p;
    if (!gecti && onceP.z >= 0 && p.z < 0) { const f = onceP.z / (onceP.z - p.z); gecti = { x: lerp(onceP.x, p.x, f), y: lerp(onceP.y, p.y, f) }; }
    onceP.copy(p);
    if (B.tutuldu) return bitir('kurtardi');
    const icerde = !!gecti && Math.abs(gecti.x) < 3.66 && gecti.y < 2.44;
    if (icerde && p.z < -0.17) return bitir('gol');
    if (gecti && !icerde && p.z < -0.25) return bitir(B.temasKaleci ? 'kurtardi' : (B.temasDirek ? 'direk' : (gecti.y >= 2.44 ? 'ust' : 'aut')));
    if ((B.temasKaleci || B.temasDirek) && B.v.z > 0.4 && p.z > 0.25) return bitir(B.temasKaleci ? 'kurtardi' : 'direk');
    if ((B.temasKaleci || B.temasDirek) && ((B.v.z > 0 && p.z > 0.3) || (Math.abs(p.x) > 4.1 && p.x * B.v.x > 0))) {
      if (geriT < 0) geriT = ucusT;
      else if (ucusT - geriT > 0.2) return bitir(B.temasKaleci ? 'kurtardi' : 'direk');
    } else geriT = -1;
    if (!B.ucuyor || ucusT > 3) return bitir(B.temasKaleci ? 'kurtardi' : (B.temasDirek ? 'direk' : 'kacti'));
  }
  function bitir(tur) {
    if (sonuc) return;
    sonuc = tur; faz = 'sonuc'; fazT = 0; sonucZ = kZaman;
    olcekHedef = 1;
    kk.sonucBildir(tur);
    const m = oyun, s = m.sira, gol = tur === 'gol';
    if (m.mod !== 'demo') {
      m.atis[s].push(gol);
      if (gol) m.skor[s]++;
      if (insanSutcu() && gol) { ayar.istat.gol++; if (m.mod !== 'iki') m.benGol++; }
      if (insanKaleci() && tur === 'kurtardi') { ayar.istat.kurt++; m.benKurt++; }
      kaydet();
      tabelaCiz();
      afisGoster(tur);
    }
    const evIyi = (s === 0) === gol;
    if (evIyi) { S.cosku(1); sesCal('sevinc', gol ? 1 : 0.7); if (macta()) ugul(0.11, 0.3); }
    else { S.cosku(0.04); sesCal('ah'); if (macta()) ugul(0.035, 0.4); }
    if (gol && macta()) titret(40);
  }

  function bittiMi() {
    const m = oyun, a = m.skor[0], b = m.skor[1], na = m.atis[0].length, nb = m.atis[1].length;
    if (na <= 5 && nb <= 5) {
      if (a + (5 - na) < b) return 1;
      if (b + (5 - nb) < a) return 0;
      if (na === 5 && nb === 5 && a !== b) return a > b ? 0 : 1;
      return -1;
    }
    if (na === nb && a !== b) return a > b ? 0 : 1;
    return -1;
  }
  function sonraki() {
    const m = oyun;
    if (m.mod !== 'demo') { const k = bittiMi(); if (k >= 0) { macBitti(k); return; } }
    m.sira = 1 - m.sira;
    atisHazirla();
  }
  function sonrakiAdim() {
    if (faz !== 'sonuc') return;
    faz = 'gecis';
    gecis(sonraki, true);
  }

  let gecisNo = 0, gecisKul = false;
  function gecis(fn, oto) {
    if (oto && gecisKul) return;
    const no = ++gecisNo;
    gecisKul = !oto;
    perde.classList.toggle('alt', !!oto && !macta());
    perde.classList.add('on');
    setTimeout(function () {
      if (no !== gecisNo) return;
      gecisKul = false;
      fn();
      setTimeout(function () { if (no === gecisNo) perde.classList.remove('on'); }, 60);
    }, 240);
  }

  const KN = 1500, kayit = [];
  let kSay = 0, kZaman = 0, tk = null, canliFile = null;
  const PU = PN.POZ_UZ, OU = PU + 7, BO = OU * 2, FO = BO + 7, KU = FO + 12, _rp = PN.yeniPoz();
  function oyuncuYaz(O, d, o) {
    const kp = O.kok.position;
    d[o] = kp.x; d[o + 1] = kp.y; d[o + 2] = kp.z; d[o + 3] = O.kok.rotation.y;
    d.set(O.son, o + 4);
    const h = O.k.kalca.position, j = o + 4 + PU;
    d[j] = h.x; d[j + 1] = h.y; d[j + 2] = h.z;
  }
  function kayitEkle(dt) {
    if (!macta()) return;
    if (!kayit.length) for (let i = 0; i < KN; i++) kayit.push({ t: 0, d: new Float32Array(KU) });
    if (kSay >= KN) return;
    kZaman += dt;
    const k = kayit[kSay++], d = k.d;
    k.t = kZaman;
    oyuncuYaz(ao, d, 0); oyuncuYaz(ko, d, OU);
    const mp = B.mesh.position, mq = B.mesh.quaternion;
    d[BO] = mp.x; d[BO + 1] = mp.y; d[BO + 2] = mp.z; d[BO + 3] = mq.x; d[BO + 4] = mq.y; d[BO + 5] = mq.z; d[BO + 6] = mq.w;
    const y = S.file.yuzeyler;
    for (let i = 0; i < 4; i++) { d[FO + i * 3] = y[i].su || 0; d[FO + 1 + i * 3] = y[i].sv || 0; d[FO + 2 + i * 3] = y[i].amp || 0; }
  }
  const _q1 = new T.Quaternion(), _q2 = new T.Quaternion(), fileD = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  function oyuncuOku(O, a, b, f, o) {
    O.kok.position.set(lerp(a[o], b[o], f), lerp(a[o + 1], b[o + 1], f), lerp(a[o + 2], b[o + 2], f));
    O.kok.rotation.y = PN.aciKaristir(a[o + 3], b[o + 3], f);
    for (let i = 0; i < PU; i++) _rp[i] = lerp(a[o + 4 + i], b[o + 4 + i], f);
    O.poz(_rp);
    const j = o + 4 + PU;
    O.k.kalca.position.set(lerp(a[j], b[j], f), lerp(a[j + 1], b[j + 1], f), lerp(a[j + 2], b[j + 2], f));
  }
  function kareOku(a, b, f) {
    oyuncuOku(ao, a, b, f, 0); oyuncuOku(ko, a, b, f, OU);
    B.mesh.position.set(lerp(a[BO], b[BO], f), lerp(a[BO + 1], b[BO + 1], f), lerp(a[BO + 2], b[BO + 2], f));
    _q1.set(a[BO + 3], a[BO + 4], a[BO + 5], a[BO + 6]); _q2.set(b[BO + 3], b[BO + 4], b[BO + 5], b[BO + 6]);
    B.mesh.quaternion.copy(_q1).slerp(_q2, f);
    for (let i = 0; i < 4; i++) { const r = fileD[i]; r[0] = lerp(a[FO + i * 3], b[FO + i * 3], f); r[1] = lerp(a[FO + 1 + i * 3], b[FO + 1 + i * 3], f); r[2] = lerp(a[FO + 2 + i * 3], b[FO + 2 + i * 3], f); }
    S.file.yukle(fileD);
  }
  function tekrarBasla() {
    if (kSay < 2) { sonraki(); return; }
    const bas = Math.max(kayit[0].t, temasZ - 0.38), son = Math.min(kayit[kSay - 1].t, sonucZ + 0.8);
    tk = { t: bas, bas: bas, son: son, i: 0 };
    while (tk.i < kSay - 2 && kayit[tk.i + 1].t <= bas) tk.i++;
    canliFile = S.file.durum();
    faz = 'tekrar'; fazT = 0;
    kam.mod = 'tekrar'; kam.lx = 0;
    hud.classList.add('tekrar');
    $('#tekrarEt').hidden = false;
    $('#afis').hidden = true;
    $('#hizPill').hidden = true;
    tekrarAdim(0);
  }
  function tekrarAdim(rdt) {
    fazT += rdt;
    tk.t += rdt * 0.55;
    if (tk.t >= tk.son) { tekrarBitir(); return; }
    while (tk.i < kSay - 2 && kayit[tk.i + 1].t <= tk.t) tk.i++;
    const a = kayit[tk.i], b = kayit[Math.min(kSay - 1, tk.i + 1)];
    kareOku(a.d, b.d, b.t > a.t ? sinir((tk.t - a.t) / (b.t - a.t), 0, 1) : 0);
  }
  function tekrarBitir() {
    if (faz !== 'tekrar') return;
    faz = 'gecis';
    gecis(function () {
      $('#tekrarEt').hidden = true;
      hud.classList.remove('tekrar');
      if (canliFile) { S.file.yukle(canliFile); for (let i = 0; i < 4; i++) S.file.birak(i); canliFile = null; }
      kam.mod = 'oyun';
      sonraki();
    }, true);
  }
  function tekrarKamera() {
    const c = S.camera, a = c.aspect, k = sinir((a - 0.5) / 1.0, 0, 1);
    const ilerle = tk ? sinir((tk.t - tk.bas) / Math.max(0.1, tk.son - tk.bas), 0, 1) : 0;
    const bp = B.mesh.position;
    kam.lx += (sinir(bp.x * 0.75, -2.6, 2.6) - kam.lx) * 0.06;
    c.position.set(1.5 - 0.4 * ilerle, 1.32, 18.2 - 1.6 * ilerle);
    c.lookAt(kam.lx * 0.85, 1.05, 0);
    const yariG = lerp(2.4, 4.0, k) * lerp(1.05, 0.88, ilerle);
    fovAyarla(2 * Math.atan(yariG / c.position.z / a) * 180 / Math.PI);
  }

  function adim(rdt) {
    olcek += (olcekHedef - olcek) * Math.min(1, rdt * 9);
    if (faz === 'tekrar') { tekrarAdim(rdt); return rdt * 0.55; }
    const dt = Math.min(0.05, rdt) * olcek;
    PN.kumasDt = (PN.kumasDt || 0) + dt;
    sut.guncelle(dt);
    kk.guncelle(dt);
    ko.kok.updateMatrixWorld(true);
    kBag.dt = dt;
    B.kaleciGuncelle();
    if (B.temasKaleci) kk.uzanDur();
    if (kPlan) { kPlan.t -= dt; if (kPlan.t <= 0) { kk.atla(kPlan.tx, kPlan.ty, kPlan.varis); kPlan = null; } }
    if (B.ucuyor) B.adim(dt);
    if (B.tutuldu) kk.topTut(B.p);
    B.ciz(dt);
    if (faz === 'kos' || faz === 'ucus' || faz === 'sonuc') kayitEkle(dt);
    mantik(rdt, dt);
    return dt;
  }
  function mantik(rdt, dt) {
    fazT += rdt;
    if (faz === 'hazir') {
      if (!dudukCaldi && fazT > 0.5) { dudukCaldi = true; sesCal('duduk'); }
      if (insanSutcu()) { if (dudukCaldi && !(ayar.ogrendi & 1)) parmakGoster(); }
      else if (fazT > sutBekle) cpuSut();
    } else if (faz === 'kos') kaleciYuklen();
    else if (faz === 'ucus') {
      ucusT += dt;
      sonucKontrol();
    } else if (faz === 'sonuc') {
      if (!tepkiS && sut.tepkiHazir()) { tepkiS = true; sut.tepki(sonuc === 'gol' ? 'sevinc' : 'uzgun'); }
      if (!tepkiK && !kk.tutuyor && (kk.durum === 'ayakta' || kk.durum === 'bekle')) { tepkiK = true; kk.tepki(sonuc === 'gol' ? 'uzgun' : 'sevinc'); }
      if (fazT > (oyun.mod === 'demo' ? 2.0 : 2.3)) sonrakiAdim();
    }
  }

  const tbSatir = [$('#tb0'), $('#tb1')];
  function tabelaCiz() {
    const m = oyun;
    $('#tbTur').textContent = m.mod === 'turnuva' ? buyuk(m.turAd) : (m.mod === 'iki' ? TX('İKİ KİŞİLİK', 'TWO PLAYERS') : TX('PENALTILAR', 'PENALTIES'));
    const na = m.atis[0].length, nb = m.atis[1].length, taban = Math.max(0, Math.max(na, nb) - 5);
    for (let s = 0; s < 2; s++) {
      const r = tbSatir[s], t = s === 0 ? m.A : m.B;
      const img = r.querySelector('img'), kod = t.kod;
      if (img.dataset.kod !== kod) { img.src = PN.bayrakURL(kod, 48, 32); img.dataset.kod = kod; }
      r.querySelector('.tbAd').textContent = tKisa(t);
      r.querySelector('.tbOy').textContent = m.mod === 'iki' ? (s === 0 ? '1' : '2') : '';
      const nok = r.querySelectorAll('.tbNok i');
      for (let i = 0; i < 5; i++) { const v = m.atis[s][taban + i]; nok[i].className = v === undefined ? '' : (v ? 'g' : 'k'); }
      r.querySelector('.tbSkor').textContent = m.skor[s];
      r.classList.toggle('on', s === m.sira && m.bitti < 0);
    }
  }
  let afisZ = 0;
  function afisGoster(tur) {
    let b = '', k = '';
    if (tur === 'gol') { b = TX('GOL!', 'GOAL!'); k = B.temasDirek ? TX('Direkten içeri!', 'In off the woodwork!') : (B.temasKaleci ? TX('Kaleciye rağmen!', 'Past the keeper!') : ''); }
    else if (tur === 'kurtardi') b = insanKaleci() ? TX('KURTARDIN!', 'GREAT SAVE!') : TX('KURTARDI!', 'SAVED!');
    else if (tur === 'direk') b = direkTur === 'ust' ? TX('ÜST DİREK!', 'CROSSBAR!') : TX('DİREK!', 'POST!');
    else if (tur === 'ust') { b = TX('AUT', 'OVER!'); k = TX('Üstten dışarı', 'Over the bar'); }
    else if (tur === 'aut') { b = TX('AUT', 'WIDE!'); k = TX('Yandan dışarı', 'Wide of the post'); }
    else b = TX('KAÇTI', 'MISSED');
    const kalanK = bittiMi() >= 0;
    if (kalanK) k = (k ? k + ' · ' : '') + TX('Maç bitti', 'Full time');
    const el = $('#afis');
    el.className = 'afis ' + (tur === 'gol' ? 'gol' : (tur === 'kurtardi' ? 'kurt' : 'kac'));
    $('#afisB').textContent = b;
    el.style.setProperty('--n', b.length);
    $('#afisK').textContent = k;
    $('#afisK').hidden = !k;
    el.hidden = false;
    void el.offsetWidth;
    el.classList.add('on');
    clearTimeout(afisZ);
    afisZ = setTimeout(function () { el.hidden = true; }, 2100);
  }
  let hizZ = 0;
  function hizGoster(v) {
    $('#hizN').textContent = Math.round(v * 3.6);
    const el = $('#hizPill');
    el.hidden = false;
    clearTimeout(hizZ);
    hizZ = setTimeout(function () { el.hidden = true; }, 2600);
  }
  function halka(x, y) {
    const el = $('#halka');
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el.hidden = false;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    setTimeout(function () { el.hidden = true; }, 700);
  }
  function ipucuGoster() {
    const m = oyun, el = $('#ipucu');
    let t = '';
    if (m.mod === 'iki') t = (m.sira === 0 ? TX('1. OYUNCU', 'PLAYER 1') : TX('2. OYUNCU', 'PLAYER 2')) + ' · ' + tAd(m.sira === 0 ? m.A : m.B);
    else if (insanSutcu()) t = ayar.ogrendi & 1 ? TX('Şut sende', 'Your kick') : TX('Yukarı doğru kaydırarak şut çek', 'Swipe up to shoot');
    else if (insanKaleci()) t = ayar.ogrendi & 2 ? TX('Kaledesin', 'You are in goal') : TX('Topun gideceği yere dokun', 'Tap where the ball will go');
    el.textContent = t;
    el.className = 'ipucu' + (insanKaleci() ? ' kal' : '');
    el.hidden = !t;
  }
  function ipucuGizle() { $('#ipucu').hidden = true; }
  function parmakGoster() {
    const el = $('#parmak');
    if (!el.hidden) return;
    const p = ekranda(T0.x, T0.y, T0.z);
    el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
    el.hidden = false;
  }
  function parmakGizle() { $('#parmak').hidden = true; }

  let izNok = [], izSil = 0, izVar = false, suruk = null;
  function izCiz(rdt) {
    if (!izNok.length) { if (izVar) { izG.clearRect(0, 0, izK.width, izK.height); izVar = false; } return; }
    izG.clearRect(0, 0, izK.width, izK.height);
    izVar = true;
    if (!suruk) { izSil += rdt * 2.6; if (izSil >= 1) { izNok = []; izSil = 0; return; } }
    const n = izNok.length, al = 1 - izSil;
    izG.save();
    izG.scale(dpr, dpr);
    izG.lineCap = 'round'; izG.lineJoin = 'round';
    for (let gec = 0; gec < 2; gec++) {
      for (let i = 1; i < n; i++) {
        const f = i / (n - 1), a = izNok[i - 1], b = izNok[i];
        izG.strokeStyle = gec === 0 ? 'rgba(120,200,255,' + (0.28 * al * f) + ')' : 'rgba(255,255,255,' + (0.9 * al * (0.25 + 0.75 * f)) + ')';
        izG.lineWidth = gec === 0 ? 10 + 14 * f : 3 + 6 * f;
        izG.beginPath(); izG.moveTo(a.x, a.y); izG.lineTo(b.x, b.y); izG.stroke();
      }
    }
    izG.restore();
  }
  function noktaAl(e) { return { x: e.clientX, y: e.clientY, t: e.timeStamp || performance.now() }; }
  izK.addEventListener('pointerdown', function (e) {
    sesBaslat();
    if (!S || !macta() || dur) return;
    if (faz === 'sonuc') { if (fazT > 0.7) sonrakiAdim(); return; }
    if (faz === 'tekrar') { if (fazT > 0.3) tekrarBitir(); return; }
    if (faz === 'hazir' && insanSutcu()) {
      if (fazT < 0.45) return;
      suruk = { id: e.pointerId, iz: [noktaAl(e)] };
      izNok = suruk.iz; izSil = 0;
      try { izK.setPointerCapture(e.pointerId); } catch (er) {}
      parmakGizle();
      return;
    }
    if (insanKaleci() && ((faz === 'hazir' && fazT > 0.45) || faz === 'kos' || faz === 'ucus')) kaleciDokun(e.clientX, e.clientY);
  });
  izK.addEventListener('pointermove', function (e) {
    if (!suruk || e.pointerId !== suruk.id) return;
    const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    if (ev && ev.length) ev.forEach(function (c) { suruk.iz.push(noktaAl(c)); });
    else suruk.iz.push(noktaAl(e));
    if (suruk.iz.length > 600) suruk.iz.splice(1, suruk.iz.length - 600);
  });
  izK.addEventListener('pointerup', function (e) {
    if (!suruk || e.pointerId !== suruk.id) return;
    suruk.iz.push(noktaAl(e));
    const iz = suruk.iz;
    suruk = null;
    if (faz !== 'hazir' || !insanSutcu()) return;
    if (!kaydirmaBitti(iz)) {
      izNok = [];
      if (Math.hypot(iz[iz.length - 1].x - iz[0].x, iz[iz.length - 1].y - iz[0].y) > 12) toast(TX('Topa doğru değil, kaleye doğru yukarı kaydır', 'Swipe upward, toward the goal'));
      if (!(ayar.ogrendi & 1)) setTimeout(function () { if (faz === 'hazir' && insanSutcu()) $('#parmak').hidden = true; }, 0);
    }
  });
  izK.addEventListener('pointercancel', function (e) { if (suruk && e.pointerId === suruk.id) { suruk = null; izNok = []; } });

  function ekran(ad) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('on', s.id === ad); });
    document.body.classList.toggle('menude', !!ad);
  }
  function ovKapat() { document.querySelectorAll('.ov').forEach(function (o) { if (o.id !== 'hataOv') o.hidden = true; }); }

  function demoBasla() {
    const A = PN.takim(ayar.takim);
    oyun = yeniMac('demo', A, rastgeleRakip(A.kod), 0.5, 1, '');
    tribun(A);
    S.konfeti(false);
    hud.hidden = true;
    hud.classList.remove('tekrar');
    dur = false;
    ugul(0.05, 1);
    atisHazirla();
  }
  function menuyeDon() {
    ovKapat();
    gecis(function () {
      ovKapat();
      demoBasla();
      anaCiz();
      ekran('ana');
    });
  }
  function macBasla(mod, A, B2, z, zi, turAd) {
    if (!S) return;
    say(oynadi ? 'tekrar' : 'basladi', oynadi ? 'Yeni maç' : 'Oyun başladı');
    oynadi = true;
    if (mod === 'iki') say('mod/iki', 'İki kişilik');
    else say('mod/' + mod + '-' + ZOR_AD[zi], (mod === 'turnuva' ? 'Turnuva' : 'Hızlı maç') + ' ' + ZOR_AD[zi]);
    ovKapat();
    gecis(function () {
      ovKapat();
      ekran(null);
      S.konfeti(false);
      oyun = yeniMac(mod, A, B2, z, zi, turAd);
      tribun(A);
      dur = false;
      hud.hidden = false;
      atisHazirla();
      toast(TX('İlk vuruş: ', 'First kick: ') + tAd(oyun.ilk === 0 ? A : B2), 2200);
    });
  }

  function turnuvaSonuc(kazandi) {
    const tr = ayar.turnuva;
    if (!tr) return 'elendi';
    if (!kazandi) { ayar.turnuva = null; return 'elendi'; }
    if (tr.kalan.length <= 2) { ayar.istat.kupa++; ayar.turnuva = null; return 'sampiyon'; }
    const yeni = [], son = [];
    for (let i = 0; i < tr.kalan.length; i += 2) {
      const a = tr.kalan[i], b = tr.kalan[i + 1];
      if (a === tr.takim || b === tr.takim) { yeni.push(tr.takim); son.push([a, b, tr.takim]); continue; }
      const p = sinir(0.5 + (PN.takim(a).guc - PN.takim(b).guc) * 2, 0.25, 0.75), w = Math.random() < p ? a : b;
      yeni.push(w); son.push([a, b, w]);
    }
    tr.kalan = yeni; tr.son = son;
    return 'devam';
  }
  function macBitti(k) {
    const m = oyun;
    m.bitti = k; faz = 'bitti';
    hud.hidden = true;
    kam.mod = 'menu';
    const kazandi = k === 0;
    ayar.istat.mac++;
    if (m.mod !== 'iki' && kazandi) ayar.istat.gal++;
    if (m.mod === 'turnuva') m.tr = turnuvaSonuc(kazandi);
    kaydet();
    say('bitti', 'Maç bitti');
    if (m.mod !== 'iki') say('sonuc/' + (kazandi ? 'insan' : 'bilgisayar') + '-' + ZOR_AD[m.zi], kazandi ? 'Oyuncu kazandı' : 'Bilgisayar kazandı');
    const kutla = m.mod === 'iki' || kazandi;
    if (kutla) { S.konfeti(true); S.mesale(m.tr === 'sampiyon' ? 9 : 6); S.cosku(1); sesCal('zafer'); sesCal('sevinc', 1); ugul(0.1, 0.6); }
    else { S.cosku(0.05); sesCal('ah'); ugul(0.04, 0.6); }
    sonucCiz();
    $('#sonOv').hidden = false;
  }
  function sonucCiz() {
    const m = oyun, k = m.bitti, ani = m.atis[0].length > 5;
    let bas, alt = '';
    if (m.mod === 'iki') bas = k === 0 ? TX('1. OYUNCU KAZANDI', 'PLAYER 1 WINS') : TX('2. OYUNCU KAZANDI', 'PLAYER 2 WINS');
    else if (m.mod === 'turnuva') {
      if (m.tr === 'sampiyon') { bas = TX('ŞAMPİYON!', 'CHAMPIONS!'); alt = TX('Kupa senin!', 'The cup is yours!'); }
      else if (m.tr === 'elendi') { bas = TX('ELENDİN', 'KNOCKED OUT'); alt = TUR_ELENDI[turNo(m.turAd === TUR_AD[3] ? 2 : (m.turAd === TUR_AD[2] ? 4 : (m.turAd === TUR_AD[1] ? 8 : 16)))]; }
      else { bas = TX('KAZANDIN!', 'YOU WIN!'); alt = TX('Sıradaki tur: ', 'Next round: ') + TUR_AD[turNo(ayar.turnuva.kalan.length)]; }
    } else bas = k === 0 ? TX('KAZANDIN!', 'YOU WIN!') : TX('KAYBETTİN', 'YOU LOST');
    if (ani) alt = (alt ? alt + ' ' : '') + TX('Seri penaltılarla bitti.', 'Decided in sudden death.');
    $('#sonBaslik').textContent = bas;
    $('#sonOv .sheet').classList.toggle('kayip', m.mod !== 'iki' && k !== 0);
    $('#sonBA').src = PN.bayrakURL(m.A.kod, 96, 64); $('#sonBB').src = PN.bayrakURL(m.B.kod, 96, 64);
    $('#sonAdA').textContent = tAd(m.A); $('#sonAdB').textContent = tAd(m.B);
    $('#sonSkor').textContent = m.skor[0] + ' - ' + m.skor[1];
    $('#sonAlt').textContent = alt;
    $('#sonAlt').hidden = !alt;
    const st = $('#sonStat');
    if (m.mod === 'iki') st.hidden = true;
    else {
      st.hidden = false;
      st.innerHTML = '';
      [[m.benGol + '/' + m.benAtis, TX('golün', 'your goals')], [m.benKurt, TX('kurtarışın', 'your saves')], [ayar.istat.gal, TX('toplam galibiyet', 'total wins')]].forEach(function (c) {
        const d = document.createElement('div');
        d.textContent = c[0];
        const s = document.createElement('small'); s.textContent = c[1]; d.appendChild(s);
        st.appendChild(d);
      });
    }
    const tur = m.mod === 'turnuva';
    $('#sonDevam').hidden = !(tur && m.tr === 'devam');
    $('#sonRovans').hidden = tur;
    $('#sonYeniTur').hidden = !(tur && m.tr !== 'devam');
  }

  const sec = { mod: 'hizli', adim: 1, kod: 'tr', A: '' };
  function secimSon() { return sec.mod === 'turnuva' || sec.adim === 2; }
  function secimAc(mod) {
    sec.mod = mod; sec.adim = 1; sec.kod = ayar.takim; sec.A = '';
    secimCiz();
    ekran('secim');
  }
  function secimCiz() {
    let bas;
    if (sec.mod === 'iki') bas = sec.adim === 1 ? TX('1. Oyuncu: takım seç', 'Player 1: pick a team') : TX('2. Oyuncu: takım seç', 'Player 2: pick a team');
    else bas = sec.adim === 1 ? TX('Takımını seç', 'Pick your team') : TX('Rakibini seç', 'Pick the opponent');
    $('#secimBaslik').textContent = bas;
    const g = $('#takimGrid');
    g.innerHTML = '';
    if (sec.mod === 'hizli' && sec.adim === 2) g.appendChild(kutu('', TX('Rastgele', 'Random')));
    PN.TAKIMLAR.forEach(function (t) {
      const b = kutu(t.kod, tAd(t));
      if (sec.adim === 2 && t.kod === sec.A) b.disabled = true;
      g.appendChild(b);
    });
    $('#zorRow').hidden = !secimSon();
    zorCiz();
    $('#secimOk span').textContent = secimSon() ? TX('Başla', 'Start') : TX('Devam', 'Next');
    $('#secim .scroll').scrollTop = 0;
  }
  function kutu(kod, ad) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tk' + (kod === sec.kod ? ' on' : '');
    b.dataset.kod = kod;
    if (kod) { const im = document.createElement('img'); im.alt = ''; im.src = PN.bayrakURL(kod, 96, 64); b.appendChild(im); }
    else { const z = document.createElement('i'); z.className = 'zar'; b.appendChild(z); }
    const s = document.createElement('span'); s.textContent = ad; b.appendChild(s);
    b.addEventListener('click', function () {
      tik();
      sec.kod = kod;
      document.querySelectorAll('#takimGrid .tk').forEach(function (x) { x.classList.toggle('on', x.dataset.kod === kod); });
    });
    return b;
  }
  function zorCiz() { document.querySelectorAll('#zorSeg button').forEach(function (b) { b.classList.toggle('on', +b.dataset.z === ayar.zorluk); }); }
  document.querySelectorAll('#zorSeg button').forEach(function (b) { b.addEventListener('click', function () { tik(); ayar.zorluk = +b.dataset.z; kaydet(); zorCiz(); }); });
  $('#secimOk').addEventListener('click', function () {
    tik();
    if (!S) return;
    if (sec.mod === 'turnuva') { turnuvaKur(sec.kod || ayar.takim); return; }
    if (sec.adim === 1) {
      sec.A = sec.kod || ayar.takim;
      if (sec.mod === 'hizli') { ayar.takim = sec.A; kaydet(); }
      sec.adim = 2;
      if (sec.mod === 'hizli') sec.kod = ayar.rakip !== sec.A ? ayar.rakip : '';
      else sec.kod = rastgeleRakip(sec.A).kod;
      secimCiz();
      return;
    }
    let bk = sec.kod;
    if (sec.mod === 'hizli') { ayar.rakip = bk; if (!bk) bk = rastgeleRakip(sec.A).kod; }
    if (bk === sec.A) bk = rastgeleRakip(sec.A).kod;
    kaydet();
    macBasla(sec.mod, PN.takim(sec.A), PN.takim(bk), ZOR[ayar.zorluk], ayar.zorluk, '');
  });
  $('#secimGeri').addEventListener('click', function () {
    tik();
    if (sec.adim === 2) { sec.adim = 1; sec.kod = sec.A; secimCiz(); return; }
    anaCiz(); ekran('ana');
  });

  function turnuvaKur(kod) {
    ayar.turnuva = { takim: kod, kalan: karisik(PN.TAKIMLAR.map(function (t) { return t.kod; })), zorluk: ayar.zorluk, son: [] };
    ayar.takim = kod;
    kaydet();
    turnuvaAc();
  }
  function turnuvaAc() { turnuvaCiz(); ekran('turnuva'); }
  function turRakip() {
    const tr = ayar.turnuva, i = tr.kalan.indexOf(tr.takim);
    return tr.kalan[i % 2 === 0 ? i + 1 : i - 1];
  }
  function turSatir(a, b, w, ben) {
    const d = document.createElement('div');
    d.className = 'tsat' + (ben ? ' ben' : '');
    [a, b].forEach(function (kod, j) {
      const t = PN.takim(kod), y = document.createElement('span');
      y.className = 'tt' + (j ? ' sag' : '') + (w && w !== kod ? ' kay' : '') + (w === kod ? ' kaz' : '');
      const im = document.createElement('img'); im.alt = ''; im.src = PN.bayrakURL(kod, 48, 32);
      const s = document.createElement('b'); s.textContent = tAd(t);
      if (j) { y.appendChild(s); y.appendChild(im); } else { y.appendChild(im); y.appendChild(s); }
      d.appendChild(y);
      if (!j) { const v = document.createElement('i'); v.textContent = w ? '' : TX('vs', 'vs'); d.appendChild(v); }
    });
    return d;
  }
  function turnuvaCiz() {
    const tr = ayar.turnuva, n = turNo(tr.kalan.length);
    $('#turAd').textContent = TUR_AD[n];
    $('#turZor').textContent = PN.takim(tr.takim) ? tAd(PN.takim(tr.takim)) + ' · ' + ZOR_YAZI[tr.zorluk] : '';
    document.querySelectorAll('#turPip i').forEach(function (p, i) { p.className = i < n ? 'ok' : (i === n ? 'on' : ''); });
    const l = $('#turListe');
    l.innerHTML = '';
    for (let i = 0; i < tr.kalan.length; i += 2) l.appendChild(turSatir(tr.kalan[i], tr.kalan[i + 1], '', tr.kalan[i] === tr.takim || tr.kalan[i + 1] === tr.takim));
    if (tr.son && tr.son.length) {
      const h = document.createElement('h3'); h.className = 'tbas'; h.textContent = TX('Önceki tur', 'Previous round'); l.appendChild(h);
      tr.son.forEach(function (s) { l.appendChild(turSatir(s[0], s[1], s[2], s[0] === tr.takim || s[1] === tr.takim)); });
    }
    $('#turOynaAlt').textContent = TX('Rakip: ', 'Opponent: ') + tAd(PN.takim(turRakip()));
  }
  $('#turOyna').addEventListener('click', function () {
    tik();
    if (!S || !ayar.turnuva) return;
    const tr = ayar.turnuva, n = turNo(tr.kalan.length);
    macBasla('turnuva', PN.takim(tr.takim), PN.takim(turRakip()), sinir(ZOR[tr.zorluk] * 0.85 + n * 0.12, 0, 1), tr.zorluk, TUR_AD[n]);
  });
  $('#turGeri').addEventListener('click', function () { tik(); anaCiz(); ekran('ana'); });
  $('#turBirak').addEventListener('click', function () {
    tik();
    ayar.turnuva = null; kaydet();
    anaCiz(); ekran('ana');
    toast(TX('Turnuva bırakıldı', 'Tournament abandoned'));
  });

  function anaCiz() {
    const t = PN.takim(ayar.takim);
    $('#hizliSub').textContent = tAd(t) + ' · ' + ZOR_YAZI[ayar.zorluk];
    const tr = ayar.turnuva;
    $('#turSub').textContent = tr ? TUR_AD[turNo(tr.kalan.length)] : TX('16 takım', '16 teams');
    const i = ayar.istat, el = $('#istat');
    if (i.mac) {
      el.textContent = i.mac + ' ' + TX('maç', i.mac === 1 ? 'match' : 'matches') + ' · ' + i.gal + ' ' + TX('galibiyet', i.gal === 1 ? 'win' : 'wins') + (i.kupa ? ' · ' + i.kupa + ' ' + TX('kupa', i.kupa === 1 ? 'cup' : 'cups') : '');
      el.hidden = false;
    } else el.hidden = true;
  }
  $('#hizliBtn').addEventListener('click', function () { tik(); secimAc('hizli'); });
  $('#ikiBtn').addEventListener('click', function () { tik(); secimAc('iki'); });
  $('#turBtn').addEventListener('click', function () { tik(); if (ayar.turnuva) turnuvaAc(); else secimAc('turnuva'); });

  function durdur() {
    if (!macta() || dur || faz === 'bitti') return;
    dur = true; cizGerek = true;
    suruk = null; izNok = [];
    $('#durOv').hidden = false;
  }
  function devam() { dur = false; $('#durOv').hidden = true; }
  $('#durBtn').addEventListener('click', function () { tik(); durdur(); });
  $('#durDevam').addEventListener('click', function () { tik(); devam(); });
  $('#durCik').addEventListener('click', function () { tik(); dur = false; menuyeDon(); });
  $('#durAyar').addEventListener('click', function () { tik(); $('#durOv').hidden = true; ayarAc(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) durdur(); });

  function ayarCiz() {
    $('#setSfx .sw').classList.toggle('on', ayar.sfx);
    $('#setVib .sw').classList.toggle('on', ayar.vib);
    $('#setTekrar .sw').classList.toggle('on', ayar.tekrar);
  }
  function ayarAc() { ayarCiz(); $('#setOv').hidden = false; }
  function ayarKapat() { $('#setOv').hidden = true; if (dur) $('#durOv').hidden = false; }
  document.querySelectorAll('.setBtn').forEach(function (b) { b.addEventListener('click', function () { tik(); ayarAc(); }); });
  $('#setSfx').addEventListener('click', function () { ayar.sfx = !ayar.sfx; PN.Ses.acik(ayar.sfx); if (ayar.sfx && sesHazir) PN.Ses.basla(); kaydet(); ayarCiz(); tik(); });
  $('#setVib').addEventListener('click', function () { tik(); ayar.vib = !ayar.vib; kaydet(); ayarCiz(); if (ayar.vib) titret(30); });
  $('#setTekrar').addEventListener('click', function () { tik(); ayar.tekrar = !ayar.tekrar; kaydet(); ayarCiz(); });
  $('#setOk').addEventListener('click', function () { tik(); ayarKapat(); });
  function yardimAc() { $('#helpOv').hidden = false; say('kurallar', 'Kurallar'); }
  $('#setHelp').addEventListener('click', function () { tik(); $('#setOv').hidden = true; yardimAc(); });
  $('#anaYardim').addEventListener('click', function () { tik(); yardimAc(); });
  $('#helpOk').addEventListener('click', function () { tik(); $('#helpOv').hidden = true; if (dur) $('#durOv').hidden = false; });

  $('#sonDevam').addEventListener('click', function () { tik(); $('#sonOv').hidden = true; S.konfeti(false); gecis(function () { demoBasla(); turnuvaAc(); }); });
  $('#sonRovans').addEventListener('click', function () { tik(); const m = oyun; $('#sonOv').hidden = true; macBasla(m.mod, m.A, m.B, m.z, m.zi, m.turAd); });
  $('#sonYeniTur').addEventListener('click', function () { tik(); $('#sonOv').hidden = true; S.konfeti(false); gecis(function () { demoBasla(); secimAc('turnuva'); }); });
  $('#sonAna').addEventListener('click', function () { tik(); menuyeDon(); });

  function boyutla() {
    ekW = kanvas.clientWidth || window.innerWidth;
    ekH = kanvas.clientHeight || window.innerHeight;
    S.resize();
    oyunKameraHesap();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    izK.width = Math.round(ekW * dpr); izK.height = Math.round(ekH * dpr);
    izVar = true;
    cizGerek = true;
    if (!$('#parmak').hidden) { $('#parmak').hidden = true; }
  }
  window.addEventListener('resize', function () { if (S) boyutla(); });

  const perfD = [];
  let perfSay = 0;
  function perfOlc(rdt) {
    if (++perfSay < 150) return;
    perfD.push(rdt);
    if (perfD.length < 90) return;
    const s = perfD.slice().sort(function (a, b) { return a - b; }), med = s[45];
    perfD.length = 0;
    if (med > 1 / 40) {
      const p = S.pikselOran(), yeni = p > 1.01 ? Math.max(1, p - 0.25) : (p > 0.76 ? 0.75 : p);
      if (yeni !== p) S.pikselOran(yeni);
    }
  }

  let onceZ = 0, cizGerek = true;
  function kare(z) {
    requestAnimationFrame(kare);
    let rdt = onceZ ? (z - onceZ) / 1000 : 1 / 60;
    onceZ = z;
    if (rdt > 0.1) rdt = 0.1;
    if (rdt < 0) rdt = 0;
    if (dur) {
      if (cizGerek) { kameraGuncelle(0); S.render(); cizGerek = false; }
      return;
    }
    perfOlc(rdt);
    const sdt = adim(rdt);
    kameraGuncelle(rdt);
    S.update(sdt, false);
    S.render();
    izCiz(rdt);
  }

  function sahneKur() {
    try { S = PN.Stadyum(kanvas); } catch (e) { S = null; }
    if (!S) { $('#hataOv').hidden = false; document.body.classList.add('hazir'); return false; }
    PN.maxAni = S.maxAni;
    ao = PN.Oyuncu(S.scene); ko = PN.Oyuncu(S.scene);
    sut = PN.Sutcu(ao); kk = PN.Kaleci(ko);
    B = PN.Top(S.scene);
    B.baglan(S.file, topOlay);
    B.kaleciAyarla(kBag);
    sut.vurus = vurusAni;
    return true;
  }
  function baslat() {
    if (S || !sahneKur()) return;
    boyutla();
    demoBasla();
    anaCiz();
    ayarCiz();
    document.body.classList.add('hazir');
    requestAnimationFrame(kare);
  }
  window.addEventListener('pointerdown', sesBaslat, { once: true, capture: true });
  ['touchend', 'click'].forEach(function (t) { window.addEventListener(t, function () { if (sesHazir && ayar.sfx) PN.Ses.ac(); }, { capture: true, passive: true }); });
  const fontSoz = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('800 40px "Baloo 2"', 'TÜRKİYE ŞĞÇÖ 0123456789'), new Promise(function (r) { setTimeout(r, 1500); })]) : Promise.resolve();
  const seyirciBekle = Promise.race([PN.seyirciSoz, new Promise(function (r) { setTimeout(r, 4000); })]);
  Promise.all([fontSoz, seyirciBekle]).then(baslat, baslat);
  window.PNOyun = { ileri: function (n, dt) { for (let i = 0; i < n; i++) adim(dt || 1 / 60); }, dondur: function (v) { dur = !!v; }, sut: function (x, y, hiz, sp) { if (faz === 'hazir' && insanSutcu() && fazT > 0.45) { insanSut(new T.Vector3(x, y, 0), hiz, sp || 0, y < 0.2); return true; } return false; }, dokun: function (sx, sy) { if (insanKaleci() && !kTap && kk.durum === 'bekle') { kaleciDokun(sx, sy); return !!kTap; } return false; }, kaleci: function (x, y) { if (insanKaleci() && !kTap && kk.durum === 'bekle' && (faz === 'hazir' || faz === 'kos' || faz === 'ucus')) { kaleciHedef(x, y); return true; } return false; }, kaydir: function (iz) { if (faz === 'hazir' && insanSutcu() && fazT > 0.45) { izNok = iz; izSil = 0; parmakGizle(); return kaydirmaBitti(iz); } return false; }, durum: function () { return { faz: faz, fazT: fazT, insanS: insanSutcu(), insanK: insanKaleci(), mod: oyun ? oyun.mod : '', sira: oyun ? oyun.sira : -1, skor: oyun ? oyun.skor.slice() : [], atis: oyun ? [oyun.atis[0].slice(), oyun.atis[1].slice()] : [], sonuc: sonuc, kk: kk ? kk.durum : '', kx: ko ? ko.kok.position.x : 0, top: B ? [B.p.x, B.p.y, B.p.z] : [] }; }, ekranda: function (x, y, z) { return ekranda(x, y, z); }, tahmin: function (d) { const t = B && B.ucuyor ? B.tahmin(KZ, 2.5) : null; return t ? (d ? t : ekranda(t.x, t.y, KZ)) : null; } };
})();
