  const POZ = PN.POZ = {};
  POZ.dik = pz({ kolSol: [0.04, 0, 0.12], kolSag: [0.04, 0, -0.12], onSol: [-0.22, 0, 0], onSag: [-0.22, 0, 0], uySol: [0, 0, 0.035], uySag: [0, 0, -0.035], aySol: [0, 0, -0.035], aySag: [0, 0, 0.035] });
  POZ.bekle = pz({ govde: [0.06, 0, 0], bas: [0.12, 0, 0], kolSol: [0.1, 0, 0.16], kolSag: [0.1, 0, -0.16], onSol: [-0.35, 0, 0], onSag: [-0.35, 0, 0], uySol: [-0.08, 0, 0.06], uySag: [0.04, 0, -0.06], baSol: [0.16, 0, 0], baSag: [0.06, 0, 0], aySol: [-0.08, 0, -0.06], aySag: [-0.1, 0, 0.06] });
  POZ.kaleciHazir = pz({ k: [0, -0.115, 0], govde: [0.42, 0, 0], boyun: [-0.12, 0, 0], bas: [-0.22, 0, 0], kolSol: [-0.62, 0, 0.62], kolSag: [-0.62, 0, -0.62], onSol: [-0.62, 0, 0], onSag: [-0.62, 0, 0], uySol: [-0.55, 0.12, 0.2], uySag: [-0.55, -0.12, -0.2], baSol: [1.0, 0, 0], baSag: [1.0, 0, 0], aySol: [-0.45, 0, -0.2], aySag: [-0.45, 0, 0.2] });
  POZ.kaleciCok = pz({ k: [0, -0.16, 0], govde: [0.5, 0, 0], boyun: [-0.12, 0, 0], bas: [-0.3, 0, 0], kolSol: [-0.75, 0, 0.55], kolSag: [-0.75, 0, -0.55], onSol: [-0.5, 0, 0], onSag: [-0.5, 0, 0], uySol: [-0.7, 0.12, 0.24], uySag: [-0.7, -0.12, -0.24], baSol: [1.28, 0, 0], baSag: [1.28, 0, 0], aySol: [-0.58, 0, -0.24], aySag: [-0.58, 0, 0.24] });
  POZ.kollarYukari = pz({ govde: [-0.08, 0, 0], bas: [-0.25, 0, 0], kolSol: [-0.25, 0, 2.55], kolSag: [-0.25, 0, -2.55], onSol: [-0.45, 0, 0], onSag: [-0.45, 0, 0], uySol: [0, 0, 0.08], uySag: [0, 0, -0.08], aySol: [0, 0, -0.08], aySag: [0, 0, 0.08] });
  POZ.yumruk = pz({ govde: [0.05, 0, 0], bas: [-0.1, 0, 0], kolSol: [0.1, 0, 0.3], kolSag: [-0.5, 0.3, -0.6], onSol: [-0.5, 0, 0], onSag: [-2.0, 0, 0], uySol: [-0.05, 0, 0.1], uySag: [0.05, 0, -0.1], baSol: [0.1, 0, 0], aySol: [-0.05, 0, -0.1], aySag: [-0.05, 0, 0.1] });
  POZ.basEller = pz({ govde: [0.25, 0, 0], bas: [0.25, 0, 0], kolSol: [-1.3, 0, 1.1], kolSag: [-1.3, 0, -1.1], onSol: [-2.25, 0.3, 0], onSag: [-2.25, -0.3, 0], uySol: [-0.12, 0, 0.06], uySag: [0.0, 0, -0.06], baSol: [0.22, 0, 0], baSag: [0.1, 0, 0], aySol: [-0.1, 0, -0.06], aySag: [-0.1, 0, 0.06] });
  POZ.egil = pz({ k: [0, -0.06, 0], govde: [0.75, 0, 0], bas: [0.1, 0, 0], kolSol: [-0.55, 0, 0.18], kolSag: [-0.55, 0, -0.18], onSol: [-0.25, 0, 0], onSag: [-0.25, 0, 0], uySol: [-0.32, 0, 0.08], uySag: [-0.32, 0, -0.08], baSol: [0.55, 0, 0], baSag: [0.55, 0, 0], aySol: [-0.23, 0, -0.08], aySag: [-0.23, 0, 0.08] });
  POZ.diz = pz({ k: [0, -0.42, 0.05], govde: [-0.25, 0, 0], bas: [-0.35, 0, 0], kolSol: [-0.3, 0, 2.2], kolSag: [-0.3, 0, -2.2], onSol: [-0.9, 0, 0], onSag: [-0.9, 0, 0], uySol: [0.2, 0, 0.18], uySag: [0.2, 0, -0.18], baSol: [2.0, 0, 0], baSag: [2.0, 0, 0], aySol: [0.9, 0, 0], aySag: [0.9, 0, 0] });

  PN.kosuPozu = function (faz, s, out) {
    out = out || yeniPoz();
    out.fill(0);
    const f = faz * Math.PI * 2, TAM = Math.PI * 2;
    for (let j = 0; j < 2; j++) {
      const ph = f + (j ? Math.PI : 0);
      const uy = -0.3 - 0.62 * Math.sin(ph);
      let psi = (ph - Math.PI * 1.5) % TAM; if (psi < 0) psi += TAM;
      let diz, mut;
      if (psi < Math.PI) { diz = 0.3 + 1.45 * Math.sin(psi); mut = 0.6 - 0.75 * psi / Math.PI; }
      else {
        const u = (psi - Math.PI) / Math.PI;
        diz = 0.3 + 0.28 * Math.sin(u * Math.PI);
        mut = u < 0.25 ? -0.15 + 0.6 * u : (u < 0.68 ? 0 : (u - 0.68) / 0.32 * 0.6);
      }
      const b = j ? 1 : 0, sd = j ? -1 : 1;
      out[(8 + b) * 3] = uy * s;
      out[(8 + b) * 3 + 2] = sd * 0.03;
      out[(10 + b) * 3] = diz * s;
      out[(12 + b) * 3] = (mut - (uy + diz)) * s;
      out[(4 + b) * 3] = 0.62 * Math.sin(ph) * s;
      out[(4 + b) * 3 + 2] = sd * 0.14;
      out[(6 + b) * 3] = -1.35 + 0.22 * Math.sin(ph) * s;
    }
    out[1 * 3] = 0.16 * s;
    out[1 * 3 + 1] = 0.26 * Math.sin(f) * s;
    out[0 * 3 + 1] = -0.12 * Math.sin(f) * s;
    out[3 * 3] = -0.1 * s;
    out[43] = (-0.045 + 0.04 * Math.abs(Math.sin(f))) * s;
    return out;
  };

  POZ.sutP = null;
  POZ.sutK1 = pz({ k: [0, -0.09, 0], kalca: [0, -0.3, 0.06], govde: [0.08, 0.28, -0.14], bas: [0.32, -0.05, 0], kolSol: [-0.25, 0, 1.2], kolSag: [0.35, 0, -0.45], onSol: [-0.35, 0, 0], onSag: [-0.85, 0, 0], uySol: [-0.3, 0.12, 0.08], uySag: [0.62, 0, -0.08], baSol: [0.42, 0, 0], baSag: [1.75, 0, 0], aySol: [-0.12, 0, -0.08], aySag: [0.65, 0, 0] });
  POZ.sutK2 = pz({ k: [0, -0.07, 0], kalca: [0, 0.22, 0.08], govde: [0.14, -0.05, -0.16], bas: [0.38, 0, 0], kolSol: [-0.35, 0, 1.35], kolSag: [-0.45, 0, -0.42], onSol: [-0.3, 0, 0], onSag: [-0.95, 0, 0], uySol: [-0.12, 0.1, 0.1], uySag: [-0.42, 0.05, 0.02], baSol: [0.36, 0, 0], baSag: [0.32, 0, 0], aySol: [-0.18, 0, -0.1], aySag: [0.78, 0, 0] });
  POZ.sutK3 = pz({ k: [0, -0.01, 0], kalca: [-0.1, 0.32, 0.05], govde: [-0.1, 0.0, -0.12], bas: [0.12, 0, 0], kolSol: [-0.65, 0, 1.0], kolSag: [-0.35, 0, -0.7], onSol: [-0.45, 0, 0], onSag: [-0.7, 0, 0], uySol: [0.1, 0.05, 0.08], uySag: [-1.2, 0.05, 0.06], baSol: [0.18, 0, 0], baSag: [0.18, 0, 0], aySol: [0.35, 0, -0.08], aySag: [0.6, 0, 0] });
  POZ.sutK4 = pz({ k: [0, -0.04, 0], kalca: [0, 0.12, 0], govde: [0.12, 0, 0], bas: [0.05, 0, 0], kolSol: [-0.2, 0, 0.45], kolSag: [0.1, 0, -0.35], onSol: [-0.5, 0, 0], onSag: [-0.5, 0, 0], uySol: [0.25, 0, 0.06], uySag: [-0.45, 0, -0.04], baSol: [0.45, 0, 0], baSag: [0.35, 0, 0], aySol: [-0.2, 0, -0.06], aySag: [0.1, 0, 0.04] });

  PN.ucusPozu = function (sd, th, yuk, out) {
    out = out || yeniPoz();
    out.set(pz({
      kalca: [-0.12, 0, -sd * th],
      govde: [0.05, sd * 0.1, -sd * 0.12],
      boyun: [0, 0, -sd * 0.1],
      bas: [-0.1, sd * 0.25, -sd * 0.2],
      kolSol: [-2.75 - yuk * 0.2, 0, sd > 0 ? -0.1 : -0.16],
      kolSag: [-2.75 - yuk * 0.2, 0, sd > 0 ? 0.16 : 0.1],
      onSol: [-0.12, 0, 0], onSag: [-0.12, 0, 0],
      uySol: [-0.25 + (sd > 0 ? 0.15 : -0.2), 0, 0.12 + sd * 0.05],
      uySag: [-0.25 + (sd < 0 ? 0.15 : -0.2), 0, -0.12 + sd * 0.05],
      baSol: [sd > 0 ? 0.35 : 0.75, 0, 0], baSag: [sd < 0 ? 0.35 : 0.75, 0, 0],
      aySol: [0.45, 0, 0], aySag: [0.45, 0, 0]
    }));
    return out;
  };
  PN.yatisPozu = function (sd, out) {
    out = out || yeniPoz();
    out.set(pz({
      kalca: [-0.1, 0, -sd * 1.5],
      govde: [0.12, sd * 0.05, -sd * 0.05],
      bas: [0.05, sd * 0.3, -sd * 0.3],
      kolSol: [sd > 0 ? -2.75 : -2.5, 0, sd > 0 ? -0.35 : 0.3], kolSag: [sd > 0 ? -2.5 : -2.75, 0, sd > 0 ? -0.3 : 0.35],
      onSol: [-0.4, 0, 0], onSag: [-0.4, 0, 0],
      uySol: [-0.35, 0, sd > 0 ? -0.12 : 0.18], uySag: [-0.3, 0, sd > 0 ? -0.18 : 0.12],
      baSol: [0.6, 0, 0], baSag: [0.75, 0, 0],
      aySol: [0.4, 0, 0], aySag: [0.4, 0, 0]
    }));
    return out;
  };
  PN.sarilmaPozu = function (sd, th, out) {
    out = out || yeniPoz();
    out.set(pz({
      kalca: [-0.1, 0, -sd * th],
      govde: [0.3, 0, 0],
      bas: [0.2, 0, 0],
      kolSol: [-1.15, 0.2, 0.35], kolSag: [-1.15, -0.2, -0.35],
      onSol: [-1.5, 0, 0], onSag: [-1.5, 0, 0],
      uySol: [-0.6, 0, 0.1], uySag: [-0.5, 0, -0.1],
      baSol: [1.1, 0, 0], baSag: [1.2, 0, 0],
      aySol: [0.3, 0, 0], aySag: [0.3, 0, 0]
    }));
    return out;
  };
})();
