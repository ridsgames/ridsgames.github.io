(async function () {
  const T = THREE, q = new URLSearchParams(location.search);
  const W = innerWidth, H = innerHeight;
  const r = new T.WebGLRenderer({ antialias: true }); r.setSize(W, H); r.setPixelRatio(1);
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping;
  r.shadowMap.enabled = true;
  document.body.appendChild(r.domElement);
  const sc = new T.Scene(); sc.background = new T.Color('#39414d');
  sc.add(new T.HemisphereLight(0xe4ecff, 0x50603e, 0.8));
  const gl = new T.DirectionalLight(0xfff2e2, 2.0); gl.castShadow = true; gl.position.set(3, 9, 6); sc.add(gl);
  const zm = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ color: '#4c7238', roughness: 1 }));
  zm.rotation.x = -Math.PI / 2; zm.receiveShadow = true; sc.add(zm);
  const grid = new T.GridHelper(10, 40, 0x2b4520, 0x3a5a2c); grid.position.y = 0.002; sc.add(grid);
  const O = PN.Oyuncu(sc);
  O.giydir(q.get('kal') === '0' ? PN.oyuncuKit(PN.takim('tr'), PN.takim('tr').ev, 0, 0) : PN.kaleciKit(PN.takim('tr')));
  const pozlar = (q.get('p') || '{}').split('|').map(function (s) { return JSON.parse(s); });
  const kams = (q.get('kam') || 'on,yan').split(',');
  const cols = pozlar.length, rows = kams.length, tw = Math.floor(W / cols), th = Math.floor(H / rows);
  const kam = new T.PerspectiveCamera(+(q.get('fov') || 30), tw / th, 0.05, 100);
  r.setScissorTest(true);
  const temel = q.get('b') ? PN.POZ[q.get('b')] : null;
  pozlar.forEach(function (o, i) {
    const p = PN.pz(o);
    if (temel) { for (let j = 0; j < p.length; j++) if (!pzVar(o, j)) p[j] = temel[j]; }
    O.kok.position.set(0, 0, 0); O.kok.rotation.y = 0;
    O.yereBas(p);
    kams.forEach(function (k, rr) {
      const x = i * tw, y = rr * th;
      r.setViewport(x, H - y - th, tw, th); r.setScissor(x, H - y - th, tw, th);
      if (k === 'on') kam.position.set(0, 1.0, 4.2); else if (k === 'yan') kam.position.set(4.2, 1.0, 0.2); else if (k === 'ust') kam.position.set(0.1, 4.4, 0.6); else kam.position.set(2.8, 1.4, 3.0);
      kam.lookAt(0, 0.75, 0); r.render(sc, kam);
    });
  });
  function pzVar(o, j) {
    const ad = PN.KEMIK.find(function (a) { const y = PN.POZ_YER[a]; return j >= y && j < y + 3; });
    if (ad) return !!o[ad];
    return !!o.k;
  }
  document.title = 'hazir';
})().catch(function (e) { console.error(e && e.stack || e); document.title = 'hazir'; });
