(async function () {
  const T = THREE, q = new URLSearchParams(location.search);
  const W = innerWidth, H = innerHeight;
  const r = new T.WebGLRenderer({ antialias: true }); r.setSize(W, H); r.setPixelRatio(1);
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  document.body.appendChild(r.domElement);
  PN.maxAni = r.capabilities.getMaxAnisotropy();
  const sc = new T.Scene(); sc.background = new T.Color('#39414d');
  sc.add(new T.HemisphereLight(0xe4ecff, 0x50603e, 0.8));
  const gl = new T.DirectionalLight(0xfff2e2, 2.0); gl.position.set(2.5, 6, 5); gl.castShadow = true;
  gl.shadow.mapSize.set(2048, 2048); const c = gl.shadow.camera; c.left = -2; c.right = 2; c.top = 3; c.bottom = -1; c.near = 1; c.far = 20; gl.shadow.bias = -0.0004; gl.shadow.normalBias = 0.02;
  sc.add(gl);
  const ar = new T.DirectionalLight(0xc6d8ff, 0.7); ar.position.set(-4, 3, -5); sc.add(ar);
  const zm = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshStandardMaterial({ color: '#4c7238', roughness: 1 }));
  zm.rotation.x = -Math.PI / 2; zm.receiveShadow = true; sc.add(zm);
  try { await document.fonts.load('800 40px "Baloo 2"'); } catch (e) {}
  const t = PN.takim(q.get('t') || 'tr'), kal = q.get('kal') === '1';
  const forma = q.get('f') === 'dep' ? t.dep : t.ev;
  const kit = kal ? PN.kaleciKit(t) : PN.oyuncuKit(t, forma, +(q.get('s') || 0), +(q.get('tohum') || 0));
  if (q.get('stil')) kit.sacStil = q.get('stil');
  if (q.get('sakal')) kit.sakal = q.get('sakal') === '1';
  if (q.get('ten')) kit.ten = '#' + q.get('ten');
  const O = PN.Oyuncu(sc); O.giydir(kit); PN.__son = O;
  const pn = q.get('poz') || 'dik';
  O.yereBas(PN.POZ[pn] || PN.POZ.dik);
  O.kok.updateMatrixWorld(true);
  window.KIT = kit;
  const kam = new T.PerspectiveCamera(30, 1, 0.05, 100);
  function gor(x, y, w, h, p, l, fov) {
    r.setViewport(x, H - y - h, w, h); r.setScissor(x, H - y - h, w, h); r.setScissorTest(true);
    kam.fov = fov; kam.aspect = w / h; kam.updateProjectionMatrix();
    kam.position.set(p[0], p[1], p[2]); kam.lookAt(l[0], l[1], l[2]);
    r.render(sc, kam);
  }
  const cw = Math.round(W / 4);
  gor(0, 0, cw, H, [0, 1.0, 4.4], [0, 0.93, 0], 28);
  gor(cw, 0, cw, H, [0, 1.0, -4.4], [0, 0.93, 0], 28);
  gor(cw * 2, 0, cw, H, [3.4, 1.15, 2.4], [0, 0.93, 0], 28);
  gor(cw * 3, 0, W - cw * 3, H / 2, [0.0, 1.62, 0.95], [0, 1.6, 0], 26);
  gor(cw * 3, H / 2, W - cw * 3, H / 2, [0.75, 1.62, 0.62], [0, 1.6, 0], 26);
  document.title = 'hazir';
})().catch(function (e) { console.error(e && e.stack || e); document.title = 'hazir'; });
