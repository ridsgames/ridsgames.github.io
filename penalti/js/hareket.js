'use strict';
(function () {
  const T = window.THREE, PN = window.PN;
  const POZ = PN.POZ, yumusak = PN.yumusak;
  const _a = new T.Vector3(), _b = new T.Vector3();

  function sinir(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function aciKaristir(a, b, t) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * t; }
  PN.sinir = sinir; PN.aciKaristir = aciKaristir;

  const TABAN = [0, -0.074, 0.05], UST = [0, 0.012, 0.075];
  const DIZ_KURTAR = PN.pz({ govde: [0.7, 0, 0], boyun: [-0.2, 0, 0], bas: [-0.3, 0, 0], kolSol: [-1.05, 0, 0.22], kolSag: [-1.05, 0, -0.22], onSol: [-0.2, 0, 0], onSag: [-0.2, 0, 0], uySol: [-0.25, 0, 0.12], uySag: [-0.25, 0, -0.12], baSol: [1.75, 0, 0], baSag: [1.75, 0, 0], aySol: [0.6, 0, -0.12], aySag: [0.6, 0, 0.12] });

  PN.Sutcu = function (O) {
    const S = { durum: 'bos', t: 0, Tr: 0.62 };
    const kok = O.kok, p = PN.yeniPoz(), q = PN.yeniPoz(), son = PN.yeniPoz();
    const top = new T.Vector3(), plant = new T.Vector3(), R1 = new T.Vector3(), bas = new T.Vector3(), yon = new T.Vector3(), kilit = new T.Vector3();
    let yawKos = Math.PI, D = 2.2, vmax = 1, vurdu = false, tepki = '', yaw0 = Math.PI;
    const kTr = PN.Iz([[0, POZ.sutK1], [0.11, POZ.sutK2], [0.3, POZ.sutK3], [0.58, POZ.sutK4], [1.0, POZ.bekle]]);

    function yerlestir(poz, x, z, yaw) { kok.position.set(x, 0, z); kok.rotation.y = yaw; O.yereBas(poz); }
    function ayak(ad, n, out) { return O.nokta(ad, n[0], n[1], n[2], out); }

    S.hazirla = function (topPos, aci, mesafe) {
      top.copy(topPos);
      const al = aci === undefined ? 0.4 : aci;
      D = mesafe || 1.6;
      yerlestir(POZ.sutK2, 0, 0, Math.PI);
      const ri = ayak('aySag', UST, new T.Vector3()), lf = ayak('aySol', TABAN, new T.Vector3());
      S.temasY = ri.y;
      plant.set(top.x - ri.x + lf.x, 0, top.z + 0.115 - ri.z + lf.z);
      yerlestir(POZ.sutK1, 0, 0, Math.PI);
      ayak('aySol', TABAN, _a);
      R1.set(plant.x - _a.x, 0, plant.z - _a.z);
      yon.set(-Math.sin(al), 0, Math.cos(al));
      bas.copy(R1).addScaledVector(yon, D);
      yawKos = Math.atan2(-yon.x, -yon.z);
      vmax = D / (S.Tr - 0.075);
      S.durum = 'bekle'; S.t = 0; vurdu = false; tepki = '';
      kok.position.copy(bas); kok.rotation.y = yawKos;
      O.yereBas(POZ.bekle);
    };
    S.vurusAni = function () { return S.Tr + 0.11; };
    S.basla = function () { if (S.durum === 'bekle') { S.durum = 'kos'; S.t = 0; } };
    S.tepki = function (tur) { tepki = tur; S.durum = 'tepki'; S.t = 0; son.set(p); yaw0 = kok.rotation.y; kilit.copy(kok.position); };

    S.guncelle = function (dt) {
      S.t += dt;
      const u = S.t, Tr = S.Tr;
      if (S.durum === 'bekle') {
        p.set(POZ.bekle);
        p[3] += 0.018 * Math.sin(u * 2.2);
        p[9] += 0.03 * Math.sin(u * 2.2 + 1);
        p[12] += 0.03 * Math.sin(u * 1.7); p[15] += 0.03 * Math.sin(u * 1.7 + 0.5);
        kok.position.copy(bas); kok.rotation.y = yawKos;
        O.yereBas(p);
      } else if (S.durum === 'kos') {
        if (u < Tr) {
          PN.kosuPozu(-0.25 + 1.5 * u / Tr, 1, p);
          const w0 = yumusak(u / 0.16);
          if (w0 < 1) PN.karistir(POZ.bekle, p, w0, p);
          const w1 = yumusak((u - (Tr - 0.14)) / 0.14);
          if (w1 > 0) PN.karistir(p, POZ.sutK1, w1, p);
          const d = u < 0.15 ? vmax * u * u / 0.3 : vmax * (u - 0.075);
          kok.position.copy(bas).addScaledVector(yon, -d);
          kok.rotation.y = aciKaristir(yawKos, Math.PI, yumusak((u - (Tr - 0.24)) / 0.24));
          O.yereBas(p);
        } else {
          const k = u - Tr;
          kTr(k, p);
          kok.rotation.y = Math.PI;
          if (k < 0.3) {
            O.yereBas(p);
            ayak('aySol', TABAN, _a);
            kok.position.x += plant.x - _a.x; kok.position.z += plant.z - _a.z;
            kok.updateMatrixWorld(true);
            kilit.copy(kok.position);
          } else {
            kok.position.copy(kilit);
            kok.position.z -= 0.42 * yumusak((k - 0.3) / 0.55);
            O.yereBas(p);
          }
          if (!vurdu && k >= 0.11) { vurdu = true; if (S.vurus) S.vurus(); }
          if (k >= kTr.son) { S.durum = 'izle'; S.t = 0; kilit.copy(kok.position); }
        }
      } else if (S.durum === 'izle') {
        p.set(POZ.bekle);
        p[3] += 0.015 * Math.sin(u * 2.2);
        kok.position.copy(kilit);
        O.yereBas(p);
      } else if (S.durum === 'tepki') {
        const w = yumusak(u / 0.45);
        if (tepki === 'sevinc') {
          const z = u * 5.5;
          q.set(u < 0.9 ? POZ.yumruk : POZ.kollarYukari);
          if (u >= 0.9) { q[12 + 2] += 0.25 * Math.sin(z); q[15 + 2] -= 0.25 * Math.sin(z); }
          PN.karistir(son, q, u < 0.9 ? w : 1, p);
          if (u >= 0.9 && u < 1.3) PN.karistir(POZ.yumruk, q, yumusak((u - 0.9) / 0.4), p);
          kok.rotation.y = aciKaristir(yaw0, 0.35, yumusak(u / 0.7));
          kok.position.copy(kilit);
          O.yereBas(p);
          if (u > 0.9) kok.position.y = Math.max(0, Math.sin((u - 0.9) * 7)) * 0.16;
        } else {
          q.set(POZ.basEller);
          q[9] += 0.05 * Math.sin(u * 1.6);
          PN.karistir(son, q, w, p);
          kok.position.copy(kilit);
          O.yereBas(p);
        }
      }
      return p;
    };
    S.konum = function () { return kok.position; };
    return S;
  };

  PN.Kaleci = function (O) {
    const K = { durum: 'bekle', t: 0, tutuyor: false, hiz: 1, hizli: 0.7, erisim: 1.7 };
    const kok = O.kok, p = PN.yeniPoz(), q = PN.yeniPoz(), r = PN.yeniPoz(), bas0 = PN.yeniPoz();
    const H0 = new T.Vector3(), He = new T.Vector3(), Hd = new T.Vector3(), Hs = new T.Vector3(), hed = new T.Vector3();
    let x0 = 0, z0 = 0.25, sd = 1, the = 1.2, Te = 0.4, Tf = 0.3, tur = 'dalis', yuk = 0.5, ziplaH = 0.3, hazirlan = 0, tepki = '', yaw0 = 0;
    K.x = function () { return x0; };

    function elOfset(s, th, yk, out) {
      kok.position.set(0, 0, 0); kok.rotation.y = 0;
      PN.ucusPozu(s, th, yk, q);
      O.poz(q); kok.updateMatrixWorld(true);
      O.elOrta(out);
      O.nokta('kalca', 0, 0, 0, _b);
      return out.sub(_b);
    }
    function kalcaKoy(H, poz) {
      kok.position.set(H.x - poz[42], H.y - PN.KALCA_Y - poz[43], H.z - poz[44]);
      O.poz(poz);
    }

    K.yerles = function (x, z) {
      x0 = x; z0 = z === undefined ? 0.25 : z;
      K.durum = 'bekle'; K.t = 0; K.tutuyor = false; hazirlan = 0; tepki = '';
      kok.position.set(x0, 0, z0); kok.rotation.y = 0;
      O.yereBas(POZ.kaleciHazir);
    };
    K.hazirlan = function () { hazirlan = 1; };

    K.atla = function (tx, ty, varis) {
      if (K.durum !== 'bekle') return;
      kok.updateMatrixWorld(true);
      O.nokta('kalca', 0, 0, 0, H0);
      bas0.set(p);
      hed.set(tx, ty, z0 + 0.12);
      const dx = tx - kok.position.x, adx = Math.abs(dx);
      sd = dx >= 0 ? 1 : -1;
      if (adx < 0.55 && ty < 1.3) {
        tur = 'orta';
        Te = 0.22;
      } else if (adx < 0.85 && ty >= 1.3) {
        tur = 'zipla';
        ziplaH = sinir(ty - 2.05, 0, 0.42) + 0.1;
        Te = 0.3 + ziplaH * 0.3;
      } else {
        tur = 'dalis';
        the = sinir(Math.atan2(adx, ty - 0.62), 0.6, 1.5);
        yuk = sinir((ty - 0.4) / 1.6, 0, 1);
        const of = elOfset(sd, the, yuk, _a);
        He.set(tx - of.x, ty - of.y, hed.z - of.z);
        He.x = H0.x + sinir(He.x - H0.x, -K.erisim, K.erisim);
        He.y = sinir(He.y, 0.24, 1.38);
        Te = 0.3 + 0.1 * Math.abs(He.x - H0.x) + 0.08 * Math.max(0, He.y - 0.9);
        Tf = 0.16 + 0.22 * Math.max(0, He.y - 0.2);
      }
      Te /= K.hiz;
      if (varis !== undefined && varis > Te) Te = Math.min(varis, Te * 1.5);
      else if (varis !== undefined && varis < Te) Te = Math.max(Te * K.hizli, varis);
      K.durum = tur; K.t = 0;
      return tur;
    };

    K.tut = function () { K.tutuyor = true; };
    K.tepki = function (tt) { tepki = tt; K.durum = 'tepki'; K.t = 0; r.set(p); yaw0 = kok.rotation.y; Hs.copy(kok.position); };

    K.guncelle = function (dt) {
      K.t += dt;
      const u = K.t;
      if (K.durum === 'bekle') {
        hazirlan = hazirlan ? Math.min(1, hazirlan + dt * 3) : 0;
        p.set(POZ.kaleciHazir);
        if (hazirlan > 0) PN.karistir(POZ.kaleciHazir, POZ.kaleciCok, yumusak(hazirlan), p);
        const z = u * 9.5;
        p[43] += 0.018 * Math.sin(z) * (1 - hazirlan * 0.7);
        p[12 + 2] += 0.08 * Math.sin(u * 2.3); p[15 + 2] -= 0.08 * Math.sin(u * 2.3);
        p[24] -= 0.03 * Math.sin(z); p[27] -= 0.03 * Math.sin(z);
        kok.position.set(x0, 0, z0); kok.rotation.y = 0;
        O.yereBas(p);
      } else if (K.durum === 'orta') {
        const s = sinir(u / Te, 0, 1), w = yumusak(s);
        const alcak = hed.y < 0.55;
        q.set(alcak ? DIZ_KURTAR : POZ.kaleciCok);
        if (!alcak) {
          const kol = -1.25 - sinir((hed.y - 0.9) * 0.9, -0.4, 0.6);
          q[12] = kol; q[15] = kol; q[14] = -0.1; q[17] = 0.1; q[18] = -0.5; q[21] = -0.5; q[3] = 0.15;
        }
        if (K.tutuyor) { const h = PN.sarilmaPozu(sd, 0, r); h[42] = 0; h[43] = -0.1; PN.karistir(q, h, yumusak((u - Te) / 0.3), q); }
        PN.karistir(bas0, q, w, p);
        const dx = (hed.x - x0) * 0.75 * w;
        kok.position.set(x0 + dx, 0, z0 + 0.1 * w); kok.rotation.y = 0;
        O.yereBas(p);
        if (u > Te + 1.2 && !K.tutuyor) { K.durum = 'ayakta'; K.t = 0; Hs.copy(kok.position); bas0.set(p); }
      } else if (K.durum === 'zipla') {
        const s = u / Te;
        q.set(POZ.kollarYukari);
        const egim = sinir((hed.x - x0) * 0.35, -0.3, 0.3);
        q[2] = -egim; q[14] = 3.2 + egim * 0.5; q[17] = -3.2 + egim * 0.5;
        const w = yumusak(s / 0.7);
        PN.karistir(bas0, q, w, p);
        let h;
        if (s < 1) h = ziplaH * (1 - (1 - s) * (1 - s));
        else { const f = (u - Te); h = Math.max(0, ziplaH - 4.9 * f * f); }
        const dx = (hed.x - x0) * 0.5 * yumusak(s);
        kok.position.set(x0 + dx, 0, z0 + 0.08 * yumusak(s)); kok.rotation.y = 0;
        O.yereBas(p);
        kok.position.y += h;
        if (s > 1 && h <= 0 && u > Te + 0.6) { K.durum = 'ayakta'; K.t = 0; Hs.copy(kok.position); bas0.set(p); }
      } else if (K.durum === 'dalis') {
        const s = sinir(u / Te, 0, 1);
        const th = the * yumusak(Math.min(1, s * 1.15));
        PN.ucusPozu(sd, th, yuk, q);
        if (K.tutuyor) { PN.sarilmaPozu(sd, th, r); PN.karistir(q, r, yumusak((u - Te * 0.9) / 0.25), q); }
        PN.karistir(bas0, q, yumusak(Math.min(1, s * 1.6)), p);
        const ex = 1 - (1 - s) * (1 - s);
        Hd.set(H0.x + (He.x - H0.x) * ex,
          He.y >= H0.y ? H0.y + (He.y - H0.y) * ex : H0.y + (He.y - H0.y) * Math.pow(s, 1.35),
          H0.z + (He.z - H0.z) * ex);
        if (s < 0.25) Hd.y -= 0.06 * Math.sin(s / 0.25 * Math.PI);
        kalcaKoy(Hd, p);
        if (u >= Te) { K.durum = 'dus'; K.t = 0; bas0.set(p); Hs.copy(Hd); }
      } else if (K.durum === 'dus') {
        const s = sinir(u / Tf, 0, 1);
        PN.yatisPozu(sd, q);
        if (K.tutuyor) { PN.sarilmaPozu(sd, 1.5, r); PN.karistir(q, r, 0.85, q); }
        PN.karistir(bas0, q, yumusak(s), p);
        Hd.set(Hs.x + sd * 0.32 * (1 - (1 - s) * (1 - s)), Hs.y + (0.17 - Hs.y) * s * s, Hs.z + 0.08 * s);
        kalcaKoy(Hd, p);
        if (s >= 1) { K.durum = 'yat'; K.t = 0; Hs.copy(Hd); bas0.set(p); }
      } else if (K.durum === 'yat') {
        p.set(bas0);
        if (K.tutuyor) { p[3] += 0.04 * Math.sin(u * 3); }
        kalcaKoy(Hs, p);
        if (u > (K.tutuyor ? 9 : 0.55)) { K.durum = 'kalk'; K.t = 0; }
      } else if (K.durum === 'kalk') {
        const s = sinir(u / 0.75, 0, 1), w = yumusak(s);
        PN.karistir(bas0, POZ.dik, w, p);
        kok.rotation.y = 0;
        O.poz(p);
        Hd.set(Hs.x, Hs.y + (PN.KALCA_Y - Hs.y) * w, Hs.z);
        kalcaKoy(Hd, p);
        if (s >= 1) { kok.position.y = 0; O.yereBas(p); K.durum = 'ayakta'; K.t = 0; Hs.copy(kok.position); bas0.set(p); }
      } else if (K.durum === 'ayakta') {
        p.set(POZ.dik);
        p[3] += 0.015 * Math.sin(u * 2);
        if (u < 0.4) PN.karistir(bas0, p, yumusak(u / 0.4), p);
        kok.position.copy(Hs); kok.position.y = 0;
        O.yereBas(p);
      } else if (K.durum === 'tepki') {
        const w = yumusak(u / 0.4);
        if (tepki === 'sevinc') {
          q.set(POZ.yumruk);
          q[15 + 2] -= 0.15 * Math.sin(u * 9);
          PN.karistir(r, q, w, p);
          kok.rotation.y = aciKaristir(yaw0, 0, w);
          kok.position.copy(Hs); kok.position.y = 0;
          O.yereBas(p);
        } else {
          q.set(POZ.diz);
          PN.karistir(r, q, w, p);
          kok.position.copy(Hs); kok.position.y = 0;
          O.yereBas(p);
        }
      }
      return p;
    };
    K.elOrta = function (out) { kok.updateMatrixWorld(true); return O.elOrta(out); };
    K.topTut = function (out) {
      kok.updateMatrixWorld(true);
      O.elOrta(out);
      O.nokta('govde', 0, 0.28, 0.24, _a);
      return out.lerp(_a, 0.35);
    };
    return K;
  };
})();
