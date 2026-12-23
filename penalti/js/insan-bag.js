'use strict';
(function () {
  const T = window.THREE, PN = window.PN, INSAN = window.INSAN;
  if (!T || !PN || !PN.Oyuncu || !INSAN || !INSAN.Model) return;
  const OLCEK = 0.98, D = Math.PI / 180, EY = new T.Vector3(0, 1, 0);
  const G = PN.GOVDE, PK = G.kemik.map(function (d) { return d[0]; }), PP = G.kemik.map(function (d) { return d[1]; });
  const PI = {};
  PK.forEach(function (a, i) { PI[a] = i; });
  const ZINCIR = [
    ['bel', 'kalca', 'govde'], ['sirt', 'bel', null], ['gogus', 'sirt', 'gogus'], ['boyun', 'gogus', 'boyun'], ['bas', 'boyun', 'bas']
  ];
  ['Sol', 'Sag'].forEach(function (y) {
    ZINCIR.push(['kol' + y, 'gogus', 'kol' + y, 'kol'], ['on' + y, 'kol' + y, 'on' + y, 'dirsek'], ['el' + y, 'on' + y, 'el' + y, 'bilek']);
    ZINCIR.push(['uy' + y, 'kalca', 'uy' + y], ['ba' + y, 'uy' + y, 'ba' + y, 'diz'], ['ay' + y, 'ba' + y, 'ay' + y], ['ayParmak' + y, 'ay' + y, 'parmak' + y]);
  });
  const PARMAK = { isaret: [12, 14, 8], orta: [16, 18, 10], yuzuk: [20, 20, 10], serce: [24, 22, 10] };
  const ELDIVEN = { isaret: [6, 6, 4], orta: [8, 8, 4], yuzuk: [10, 8, 4], serce: [12, 8, 4] };
  const yardim = INSAN.yardim;
  const listeler = PN.insanlar = [];

  function sec(a, b) { return a === undefined || a === null || a === '' ? b : a; }
  function karsit(r) {
    const c = new T.Color(r);
    return c.r * 0.299 + c.g * 0.587 + c.b * 0.114 > 0.55 ? '#111111' : '#ffffff';
  }
  function tohum(kit) {
    const s = String(kit.no || 0) + (kit.ten || '') + (kit.sac || '') + (kit.sacStil || '');
    let h = 7;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003;
    return h % 97 + 1;
  }
  const KRAMPON = [['#17191f', '#f1f1f1', '#f2c230'], ['#f3f4f6', '#1b1d22', '#e5402c'], ['#e3f23a', '#16181c', '#16181c'], ['#ff5a2a', '#f6f6f6', '#1a1c21'], ['#1d5fe0', '#f6f6f6', '#ffffff'], ['#1a1c21', '#1a1c21', '#ff4a36'], ['#f3f4f6', '#f3f4f6', '#1fb6c9']];
  PN.insanKit = function (kit) {
    const t = tohum(kit);
    const k = {
      ten: kit.ten, sac: kit.sac, sacStil: kit.sacStil || 'kisa', tohum: t,
      ust: kit.kaleci ? 'kaleci' : 'tisort', alt: 'sort',
      ustRenk: kit.forma, ikinci: kit.ikinci, desen: kit.desen, yaka: sec(kit.yaka, kit.ikinci),
      sort: sec(kit.sort, '#ffffff'), sortBant: sec(kit.sortBant, sec(kit.sort, '#ffffff')),
      corap: sec(kit.corap, kit.forma), corapBant: sec(kit.corapBant, sec(kit.corap, kit.forma)),
      numara: kit.numara, numaraKenar: kit.numaraKenar, no: kit.no,
      ayakkabi: KRAMPON[t % KRAMPON.length][0], taban: KRAMPON[t % KRAMPON.length][1], vurgu: KRAMPON[t % KRAMPON.length][2]
    };
    k.sortNumara = karsit(k.sort);
    if (kit.kaleci) { k.eldiven = sec(kit.eldiven, '#f6f6f6'); k.eldivenBant = sec(kit.eldivenBant, kit.forma); }
    return k;
  };

  const eskiOyuncu = PN.Oyuncu;
  PN.Oyuncu = function (sahne) {
    const O = eskiOyuncu(sahne);
    const M = new INSAN.Model({ anizotropi: PN.maxAni || 1, elle: true });
    const I = M.iskelet, K = I.kemik;
    I.carpisma = false; I.itme = false;
    const kap = new T.Group();
    kap.add(M.kok);
    M.kok.scale.setScalar(OLCEK);
    sahne.add(kap);
    I.sifirla(true); I.guncelle();
    const W0 = {}, W0i = {}, _q = new T.Quaternion();
    ['kalca'].concat(ZINCIR.map(function (z) { return z[0]; })).concat(['onBurguSol', 'onBurguSag']).forEach(function (a) {
      K[a].getWorldQuaternion(_q);
      W0[a] = _q.clone(); W0i[a] = _q.clone().invert();
    });
    const kalca0 = K.kalca.position.clone();
    const kalcaOrta = K.uySol.position.clone().add(K.uySag.position).multiplyScalar(0.5);
    const pnKalcaOrta = new T.Vector3().fromArray(G.kemik[PI.uySol][2]).add(new T.Vector3().fromArray(G.kemik[PI.uySag][2])).multiplyScalar(0.5);
    const kemikP = PK.map(function (a) { return O.k[a]; });
    const PW = PK.map(function () { return new T.Quaternion(); }), PD = PK.map(function () { return new T.Quaternion(); });
    const PW0i = PK.map(function () { return new T.Quaternion(); });
    function pnDunya() {
      for (let i = 0; i < PK.length; i++) {
        if (PP[i] < 0) PW[i].copy(kemikP[i].quaternion);
        else PW[i].copy(PW[PP[i]]).multiply(kemikP[i].quaternion);
      }
    }
    const pzSon = new Float32Array(O.son.length);
    pzSon.set(O.son);
    O.poz(new Float32Array(O.son.length));
    pnDunya();
    for (let i = 0; i < PK.length; i++) PW0i[i].copy(PW[i]).invert();
    O.poz(pzSon);
    function parmakKur(el) {
      const P = el ? ELDIVEN : PARMAK;
      ['Sol', 'Sag'].forEach(function (y) {
        Object.keys(P).forEach(function (p) {
          for (let j = 1; j <= 3; j++) { const d = I.d[p + j + y]; if (d && 'buk' in d) d.buk = P[p][j - 1]; }
        });
        const b = I.d['basparmak1' + y];
        if (b) Object.keys(b).forEach(function (x) { b[x] = 0; });
      });
    }
    parmakKur(false);

    const Wa = {}, Wh = {};
    ZINCIR.forEach(function (z) { Wa[z[0]] = new T.Quaternion(); Wh[z[0]] = new T.Quaternion(); });
    Wa.kalca = new T.Quaternion(); Wa.onBurguSol = new T.Quaternion(); Wa.onBurguSag = new T.Quaternion();
    const _a = new T.Quaternion(), _b = new T.Quaternion(), _c = new T.Quaternion(), _v = new T.Vector3(), _w = new T.Vector3(), _u = new T.Vector3();
    const onceki = {};
    ZINCIR.forEach(function (z) { onceki[z[0]] = Object.assign({}, I.d[z[0]]); });
    function dofAyarla(ad, hedef, ebeveynQ, onc) {
      const e = I.E[ad], d = I.d[ad], o = onc || onceki;
      _a.copy(ebeveynQ).invert().multiply(hedef);
      e.coz(_a, d, o[ad], I);
      e.projeksiyon(d, I);
      Object.assign(o[ad], d);
      e.yap(d, _b, I);
      return _b;
    }
    function bilekAyarla(ad, hedef, eb, onc) {
      const y = ad.slice(2), s = y === 'Sol' ? 1 : -1;
      _a.copy(eb).invert().multiply(hedef);
      const ob = I.d['onBurgu' + y];
      let pr = -s * yardim.burguAci(_a, EY);
      while (pr > 180) pr -= 360;
      while (pr < -180) pr += 360;
      ob.pron = pr;
      I.E['onBurgu' + y].projeksiyon(ob, I);
      I.E['onBurgu' + y].yap(ob, _b, I);
      Wa['onBurgu' + y].copy(eb).multiply(_b);
      Wa[ad].copy(Wa['onBurgu' + y]).multiply(dofAyarla(ad, hedef, Wa['onBurgu' + y], onc));
    }
    const COCUK = {};
    G.kemik.forEach(function (x, i) { if (x[1] >= 0 && COCUK[x[1]] === undefined) COCUK[x[1]] = i; });
    function pnYon(ad, out) {
      const i = PI[ad], c = COCUK[i];
      return out.fromArray(G.kemik[c][2]).normalize().applyQuaternion(PW[i]);
    }

    let gorunurSon = null;
    O.esitle = function () {
      const gor = O.kok.visible;
      if (gor !== gorunurSon) { kap.visible = gor; gorunurSon = gor; }
      if (!gor) return;
      kap.position.copy(O.kok.position);
      kap.quaternion.copy(O.kok.quaternion);
      kap.scale.copy(O.kok.scale);
      pnDunya();
      for (let i = 0; i < PK.length; i++) PD[i].copy(PW[i]).multiply(PW0i[i]);
      Wa.kalca.copy(PD[PI.kalca]).multiply(W0.kalca);
      K.kalca.quaternion.copy(Wa.kalca);
      _v.copy(pnKalcaOrta).applyQuaternion(PW[PI.kalca]).add(O.k.kalca.position).multiplyScalar(1 / OLCEK);
      _w.copy(kalcaOrta).applyQuaternion(Wa.kalca);
      K.kalca.position.copy(_v).sub(_w);
      for (let n = 0; n < ZINCIR.length; n++) {
        const z = ZINCIR[n], ad = z[0], eb = Wa[z[1]];
        if (z[2]) Wh[ad].copy(PD[PI[z[2]]]).multiply(W0[ad]);
        else Wh[ad].copy(PD[PI.govde]).slerp(_c.copy(PD[PI.gogus]), 0.5).multiply(W0[ad]);
        if (z[3] === 'dirsek' || z[3] === 'diz') {
          const ust = ad.slice(0, 2) === 'on' ? 'kol' + ad.slice(2) : 'uy' + ad.slice(2);
          pnYon(ust, _v); pnYon(ad, _w);
          const aci = Math.acos(Math.max(-1, Math.min(1, _v.dot(_w)))) / D;
          const d = I.d[ad];
          d.buk = aci;
          if ('don' in d) d.don = 0;
          I.E[ad].projeksiyon(d, I);
          I.E[ad].yap(d, _b, I);
          Wa[ad].copy(eb).multiply(_b);
          continue;
        }
        if (z[3] === 'bilek') { bilekAyarla(ad, Wh[ad], eb); continue; }
        Wa[ad].copy(eb).multiply(dofAyarla(ad, Wh[ad], eb));
      }
      I.guncelle();
      if (TUT.a) tutusCoz();
    };

    const TR = (PN.TOP_R || 0.11) / OLCEK, TUTUS = new T.Vector3(0, -0.03, 0.3);
    const TUT = O.tutus = { a: false, t: 0, b0: new T.Vector3(), q0: new T.Quaternion(), p: new T.Vector3(), mesh: null };
    const KB1 = K.onSol.position.length(), KB2 = K.onBurguSol.position.length() + K.elSol.position.length();
    const AVK = 0.024, AVB = 0.078;
    const KOL2 = ['Sol', 'Sag'].map(function (y, i) {
      return { y: y, s: i ? -1 : 1, W: new T.Vector3(), Q: new T.Quaternion(), P: new T.Vector3() };
    });
    const oncT = {};
    ['kolSol', 'kolSag', 'elSol', 'elSag'].forEach(function (a) { oncT[a] = Object.assign({}, I.d[a]); });
    const KAVRA = { isaret: [30, 20, 12, 6], orta: [32, 22, 12, 0], yuzuk: [32, 22, 12, 5], serce: [32, 22, 12, 12] };
    const tMi = new T.Matrix4(), tM = new T.Matrix4(), tB = new T.Vector3(), tG = new T.Vector3(), tC = new T.Vector3(), tS = new T.Vector3(), tn = new T.Vector3(), tt = new T.Vector3(), tf = new T.Vector3(), tp = new T.Vector3(), tW = new T.Vector3(), tQ = new T.Quaternion(), tq = new T.Quaternion(), tH = new T.Vector3();
    const dY = new T.Vector3(), dU = new T.Vector3(), dF = new T.Vector3(), dP = new T.Vector3(), dX = new T.Vector3(), a1 = new T.Vector3(), a2 = new T.Vector3(), a3 = new T.Vector3(), mA = new T.Matrix4(), mB = new T.Matrix4(), qOn = new T.Quaternion(), qK = new T.Quaternion();
    function yum(u) { u = u < 0 ? 0 : (u > 1 ? 1 : u); return u * u * (3 - 2 * u); }
    function yerY(h) { return (h - kap.position.y) / OLCEK; }
    function modelKonum(k, out) { return out.setFromMatrixPosition(tM.multiplyMatrices(tMi, k.matrixWorld)); }
    function parmakKavra(w) {
      const P = ELDIVEN;
      KOL2.forEach(function (k) {
        Object.keys(KAVRA).forEach(function (p) {
          for (let j = 1; j <= 3; j++) { const d = I.d[p + j + k.y]; d.buk = P[p][j - 1] + (KAVRA[p][j - 1] - P[p][j - 1]) * w; }
          if (p !== 'orta') I.d[p + '1' + k.y].yana = KAVRA[p][3] * w;
        });
        const b = I.d['basparmak1' + k.y]; b.pal = 26 * w; b.rad = 26 * w;
        I.d['basparmak2' + k.y].buk = 12 * w; I.d['basparmak3' + k.y].buk = 14 * w;
      });
    }
    function kolCoz(k, S, W, Q, P) {
      const y = k.y;
      dY.copy(W).sub(S);
      let d = dY.length();
      dY.multiplyScalar(1 / Math.max(1e-5, d));
      d = Math.max(0.166, Math.min(KB1 + KB2 - 0.006, d));
      const ca = Math.max(-1, Math.min(1, (KB1 * KB1 + d * d - KB2 * KB2) / (2 * KB1 * d))), sa = Math.sqrt(1 - ca * ca);
      dP.copy(P).addScaledVector(dY, -P.dot(dY));
      if (dP.lengthSq() < 1e-5) dP.set(0, -1, 0).addScaledVector(dY, dY.y);
      dP.normalize();
      const c0 = S.y + dY.y * ca * KB1, c1 = dP.y * sa * KB1;
      a3.crossVectors(dY, dP);
      const c2 = a3.y * sa * KB1, ge = yerY(0.075) - c0, bo = Math.sqrt(c1 * c1 + c2 * c2);
      if (c1 < ge && bo > 1e-4) {
        const f0 = Math.atan2(c2, c1), ac = ge >= bo ? 0 : Math.acos(Math.max(-1, ge / bo)), fi = f0 - (f0 > 0 ? ac : -ac);
        dP.multiplyScalar(Math.cos(fi)).addScaledVector(a3, Math.sin(fi)).normalize();
      }
      dU.copy(dY).multiplyScalar(ca).addScaledVector(dP, sa);
      dF.copy(dY).multiplyScalar(d / KB2).addScaledVector(dU, -KB1 / KB2).normalize();
      const o = I.d['on' + y];
      o.buk = Math.acos(Math.max(-1, Math.min(1, dU.dot(dF)))) / D;
      I.E['on' + y].projeksiyon(o, I);
      I.E['on' + y].yap(o, qOn, I);
      a1.set(0, -1, 0); dX.set(0, -1, 0).applyQuaternion(qOn);
      a3.crossVectors(a1, dX).normalize(); a2.crossVectors(a3, a1);
      mA.makeBasis(a1, a2, a3);
      a3.crossVectors(dP, dY).normalize(); a2.crossVectors(a3, dU);
      mB.makeBasis(dU, a2, a3).multiply(mA.transpose());
      qK.setFromRotationMatrix(mB);
      Wa['kol' + y].copy(Wa.gogus).multiply(dofAyarla('kol' + y, qK, Wa.gogus, oncT));
      Wa['on' + y].copy(Wa['kol' + y]).multiply(qOn);
      bilekAyarla('el' + y, Q, Wa['on' + y], oncT);
    }
    function tutusCoz() {
      kap.updateMatrixWorld(true);
      tMi.copy(I.kok.matrixWorld).invert();
      const w = yum(TUT.t / 0.13), s = yum((TUT.t - 0.05) / 0.36), gq = Wa.gogus;
      modelKonum(K.gogus, tG);
      tB.copy(TUT.b0).lerp(TUTUS, s);
      modelKonum(K.bas, tH).sub(tG).applyQuaternion(tq.copy(gq).invert());
      tH.y += 0.09; tH.z += 0.02;
      tp.copy(tB).sub(tH);
      const bu = tp.length(), en = TR + 0.125;
      if (bu < en) { tp.z += (en - bu) * 1.5 + 0.02; tB.copy(tH).addScaledVector(tp.normalize(), en); }
      const uzak = yum((tB.distanceTo(TUTUS) - 0.08) / 0.36);
      tC.copy(tB).applyQuaternion(gq).add(tG);
      tC.y = Math.max(tC.y, yerY(0.128));
      TUT.p.copy(tC).applyMatrix4(I.kok.matrixWorld);
      KOL2.forEach(function (k) {
        modelKonum(K['el' + k.y], k.W); k.Q.copy(Wa['el' + k.y]);
        modelKonum(K['on' + k.y], k.P); modelKonum(K['kol' + k.y], tS);
        k.P.sub(tS.add(k.W).multiplyScalar(0.5)).normalize();
      });
      parmakKavra(w);
      for (let gec = 0; gec < 2; gec++) {
        KOL2.forEach(function (k) {
          const z = k.s;
          modelKonum(K['kol' + k.y], tS);
          tn.set(z * (0.78 - 0.14 * uzak), z * 0.16 * (1 - uzak) - 0.14, 0.58 - 1.32 * uzak).normalize().applyQuaternion(gq);
          const ny = Math.min(0.9, (yerY(0.03) - tC.y) / (TR + AVK));
          if (tn.y < ny) { const yt = Math.sqrt((1 - ny * ny) / Math.max(1e-6, tn.x * tn.x + tn.z * tn.z)); tn.set(tn.x * yt, ny, tn.z * yt); }
          tp.set(z * (0.36 + 0.5 * uzak), -0.86 + 0.76 * uzak, -0.3 + 0.6 * uzak).applyQuaternion(gq);
          tf.copy(tC).addScaledVector(tn, TR).sub(tS).normalize();
          for (let it = 0; it < 3; it++) {
            tt.set(-z * 0.35 * (1 - uzak), 0.7, 0.35 * (1 - uzak)).applyQuaternion(gq).multiplyScalar(0.55).add(tf);
            tt.addScaledVector(tn, -tt.dot(tn)).normalize();
            tW.copy(tC).addScaledVector(tn, TR + AVK).addScaledVector(tt, -AVB);
            dY.copy(tW).sub(tS);
            const d = Math.max(0.166, Math.min(KB1 + KB2 - 0.006, dY.length())); dY.normalize();
            const ca = (KB1 * KB1 + d * d - KB2 * KB2) / (2 * KB1 * d);
            dP.copy(tp).addScaledVector(dY, -tp.dot(dY)).normalize();
            tf.copy(dY).multiplyScalar(d).addScaledVector(dY, -KB1 * ca).addScaledVector(dP, -KB1 * Math.sqrt(Math.max(0, 1 - ca * ca))).normalize();
          }
          a1.copy(tn).multiplyScalar(z); a2.copy(tt).negate(); a3.crossVectors(a1, a2);
          tQ.setFromRotationMatrix(mA.makeBasis(a1, a2, a3));
          tW.y = Math.max(tW.y, yerY(0.045));
          tW.lerp(k.W, 1 - w); tp.normalize().lerp(k.P, 1 - w); tq.copy(k.Q).slerp(tQ, w);
          kolCoz(k, tS, tW, tq, tp);
        });
        I.guncelle();
        kap.updateMatrixWorld(true);
      }
      if (TUT.mesh) {
        TUT.mesh.position.copy(TUT.p);
        K.gogus.getWorldQuaternion(tq);
        TUT.mesh.quaternion.copy(tq).multiply(TUT.q0);
      }
    }
    O.tutusBasla = function (p, mesh) {
      TUT.a = false;
      O.esitle();
      kap.updateMatrixWorld(true);
      TUT.b0.copy(p).applyMatrix4(tM.copy(K.gogus.matrixWorld).invert());
      K.gogus.getWorldQuaternion(tq);
      TUT.q0.copy(tq).invert().multiply(mesh.quaternion);
      TUT.p.copy(p); TUT.mesh = mesh; TUT.t = 0; TUT.a = true;
      ['kolSol', 'kolSag', 'elSol', 'elSag'].forEach(function (a) { Object.assign(oncT[a], I.d[a]); });
    };
    O.tutusBitir = function () {
      if (!TUT.a) return;
      TUT.a = false; TUT.mesh = null;
      parmakKavra(0);
    };
    const eskiGiydir = O.giydir;
    O.giydir = function (kit) {
      eskiGiydir(kit);
      M.giydir(PN.insanKit(kit));
      parmakKur(!!kit.kaleci);
    };
    O.insan = M;
    listeler.push(O);
    return O;
  };

  PN.kumasDt = 0;
  const bekler = [], kalcaY = new T.Vector3(), gorusM = new T.Matrix4(), gorus = new T.Frustum(), govdeK = new T.Sphere(new T.Vector3(), 1.35);
  let kareNo = 0, sureT = 0, sureN = 0, yavas = false;
  PN.insanEsitle = function () {
    const t0 = performance.now(), dt = Math.min(0.066, PN.kumasDt), kam = PN.stadyum && PN.stadyum.camera;
    PN.kumasDt = 0;
    kareNo++;
    if (kam) { kam.updateMatrixWorld(); gorus.setFromProjectionMatrix(gorusM.multiplyMatrices(kam.projectionMatrix, gorusM.copy(kam.matrixWorld).invert())); }
    for (let i = 0; i < listeler.length; i++) {
      const O = listeler[i];
      O.esitle();
      if (!O.kok.visible) continue;
      const b = bekler[i] || (bekler[i] = { dt: 0, gizli: false });
      b.dt = Math.min(0.066, b.dt + dt);
      let kaba = 0;
      if (kam) {
        O.insan.iskelet.kemik.kalca.getWorldPosition(kalcaY);
        govdeK.center.copy(kalcaY);
        if (!gorus.intersectsSphere(govdeK)) { b.gizli = true; continue; }
        if (kalcaY.distanceTo(kam.position) * Math.tan(kam.fov * Math.PI / 360) > 3.2) kaba = 2;
      }
      if (yavas && !kaba) kaba = 1;
      if (b.gizli) { b.gizli = false; O.insan.kumasTaze(); } else if (kaba && dt > 0 && (kareNo + i) % 2) continue;
      O.insan.kumasIlerlet(b.dt, kaba);
      b.dt = 0;
    }
    sureT += performance.now() - t0;
    if (++sureN >= 60) { yavas = sureT / sureN > (yavas ? 2.6 : 6.5); sureT = sureN = 0; }
    PN.kumasYavas = yavas;
  };
  const eskiStadyum = PN.Stadyum;
  PN.Stadyum = function (kanvas) {
    const S = eskiStadyum(kanvas);
    PN.stadyum = S;
    if (S && S.render) {
      const r = S.render;
      S.render = function () { PN.insanEsitle(); r.apply(S, arguments); };
    }
    return S;
  };
})();
