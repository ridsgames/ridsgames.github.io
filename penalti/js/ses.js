'use strict';
(function () {
  const PN = window.PN = window.PN || {};
  let ac = null, cikis = null, acik = true, gurultu = null, ugultu = null, ugultuG = null, ugultuF = null, hedefSes = 0.05;

  function baglam() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { ac = new C(); } catch (e) { ac = null; return null; }
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 3; comp.attack.value = 0.004; comp.release.value = 0.2;
    cikis = ac.createGain(); cikis.gain.value = 0.85;
    cikis.connect(comp); comp.connect(ac.destination);
    return ac;
  }
  function tampon() {
    if (gurultu) return gurultu;
    const n = Math.floor(ac.sampleRate * 3), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0526;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.16;
    }
    const k = Math.floor(ac.sampleRate * 0.05);
    for (let i = 0; i < k; i++) { const a = i / k; d[i] = d[i] * a + d[n - k + i] * (1 - a); }
    gurultu = b;
    return b;
  }
  function hazir() { return acik && baglam() && cikis; }
  function zarf(g, t, a, tepe, s) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(tepe, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + s);
  }
  function sinus(f0, f1, sure, tepe, gecikme, tip) {
    const t = ac.currentTime + (gecikme || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = tip || 'sine';
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + sure);
    zarf(g, t, 0.006, tepe, sure);
    o.connect(g); g.connect(cikis);
    o.start(t); o.stop(t + sure + 0.05);
    return o;
  }
  function hisirti(fTip, f, q, sure, tepe, gecikme, atak) {
    const t = ac.currentTime + (gecikme || 0), s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = tampon();
    s.playbackRate.value = 1;
    fl.type = fTip; fl.frequency.value = f; fl.Q.value = q;
    zarf(g, t, atak || 0.005, tepe, sure);
    s.connect(fl); fl.connect(g); g.connect(cikis);
    const o = Math.random() * 2;
    s.start(t, o); s.stop(t + (atak || 0.005) + sure + 0.05);
    return fl;
  }

  function ugultuKur() {
    if (ugultu || !hazir()) return;
    ugultu = ac.createBufferSource(); ugultu.buffer = tampon(); ugultu.loop = true;
    ugultuF = ac.createBiquadFilter(); ugultuF.type = 'lowpass'; ugultuF.frequency.value = 520; ugultuF.Q.value = 0.4;
    const f2 = ac.createBiquadFilter(); f2.type = 'highpass'; f2.frequency.value = 90;
    ugultuG = ac.createGain(); ugultuG.gain.value = 0;
    ugultu.connect(ugultuF); ugultuF.connect(f2); f2.connect(ugultuG); ugultuG.connect(cikis);
    ugultu.start();
    ugultuG.gain.setTargetAtTime(hedefSes, ac.currentTime, 0.8);
  }

  PN.Ses = {
    ac: function () { return baglam(); },
    acik: function (v) {
      if (v !== undefined) {
        acik = !!v;
        if (ugultuG && ac) ugultuG.gain.setTargetAtTime(acik ? hedefSes : 0, ac.currentTime, 0.2);
      }
      return acik;
    },
    basla: function () { if (hazir()) ugultuKur(); },
    kalabalik: function (v, sure) {
      hedefSes = v;
      if (!ugultuG || !ac) return;
      const t = ac.currentTime;
      ugultuG.gain.cancelScheduledValues(t);
      ugultuG.gain.setTargetAtTime(acik ? v : 0, t, sure || 0.6);
      ugultuF.frequency.setTargetAtTime(380 + v * 2600, t, sure || 0.6);
    },
    vurus: function (guc) {
      if (!hazir()) return;
      const k = Math.max(0.35, Math.min(1, guc));
      sinus(150, 48, 0.13, 0.55 * k);
      hisirti('lowpass', 1600, 0.7, 0.035, 0.28 * k);
      sinus(620, 380, 0.03, 0.06 * k);
    },
    file: function (guc) {
      if (!hazir()) return;
      const k = Math.max(0.3, Math.min(1, guc));
      hisirti('bandpass', 760, 0.55, 0.42, 0.22 * k, 0, 0.025);
      hisirti('lowpass', 300, 0.6, 0.18, 0.14 * k);
    },
    direk: function (guc) {
      if (!hazir()) return;
      const k = Math.max(0.3, Math.min(1, guc));
      sinus(392, 392, 0.85, 0.11 * k);
      sinus(947, 947, 0.5, 0.05 * k);
      sinus(1611, 1611, 0.3, 0.022 * k);
      sinus(120, 60, 0.1, 0.3 * k);
    },
    tut: function () {
      if (!hazir()) return;
      hisirti('lowpass', 900, 0.7, 0.09, 0.32);
      sinus(110, 60, 0.09, 0.32);
    },
    sek: function (guc) {
      if (!hazir()) return;
      const k = Math.max(0.2, Math.min(1, guc));
      hisirti('lowpass', 1100, 0.7, 0.06, 0.22 * k);
      sinus(130, 70, 0.08, 0.3 * k);
    },
    yer: function (guc) {
      if (!hazir()) return;
      const k = Math.max(0.15, Math.min(1, guc));
      sinus(90, 55, 0.07, 0.22 * k);
    },
    pano: function (guc) {
      if (!hazir()) return;
      const k = Math.max(0.2, Math.min(1, guc));
      hisirti('lowpass', 700, 0.8, 0.1, 0.25 * k);
      sinus(85, 50, 0.12, 0.25 * k);
    },
    duduk: function () {
      if (!hazir()) return;
      const t = ac.currentTime, o = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(), fl = ac.createBiquadFilter();
      o.type = 'sine'; o.frequency.value = 2350;
      lfo.frequency.value = 34; lg.gain.value = 55;
      lfo.connect(lg); lg.connect(o.frequency);
      fl.type = 'lowpass'; fl.frequency.value = 3200;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.035, t + 0.03);
      g.gain.setValueAtTime(0.035, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      o.connect(fl); fl.connect(g); g.connect(cikis);
      o.start(t); lfo.start(t); o.stop(t + 0.45); lfo.stop(t + 0.45);
    },
    sevinc: function (guc) {
      if (!hazir()) return;
      const k = guc === undefined ? 1 : guc;
      hisirti('bandpass', 950, 0.5, 2.6, 0.2 * k, 0, 0.25);
      hisirti('bandpass', 1900, 0.7, 2.0, 0.07 * k, 0.05, 0.3);
      hisirti('lowpass', 500, 0.5, 2.8, 0.18 * k, 0, 0.3);
    },
    ah: function () {
      if (!hazir()) return;
      const f = hisirti('bandpass', 520, 2.2, 1.3, 0.17, 0, 0.12);
      const t = ac.currentTime;
      f.frequency.setValueAtTime(560, t); f.frequency.exponentialRampToValueAtTime(330, t + 1.3);
      hisirti('lowpass', 400, 0.5, 1.2, 0.1, 0, 0.15);
    },
    tik: function () {
      if (!hazir()) return;
      sinus(700, 560, 0.05, 0.05);
    },
    zafer: function () {
      if (!hazir()) return;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { sinus(f, f, 0.5, 0.06, i * 0.12, 'triangle'); });
    }
  };
})();
