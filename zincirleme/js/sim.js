// Zincirleme fizik çekirdeği: bölüm + oyuncunun parçaları -> planck dünyası. Tarayıcıda ve doğrulama betiğinde (node) aynı kod çalışır.
// Birimler metre, y yukarı; tahta 9 x 13. Açılar derece (dosyada), radyan (motorda).
(function (root) {
  const pl = root.planck || (typeof require === 'function' ? require('planck') : null);
  const W = 9, H = 13, DT = 1 / 60, MAX_T = 20;
  const RAD = Math.PI / 180;
  // oyuncunun parçaları
  const PIECES = {
    ramp: { w: 2.4, h: 0.26 },
    short: { w: 1.4, h: 0.26 },
    spring: { w: 1.1, h: 0.36, power: 10.5 },
    block: { w: 0.8, h: 0.8 },
  };
  const BALL = { red: { r: 0.32, d: 1.5 }, blue: { r: 0.3, d: 1.2 }, iron: { r: 0.36, d: 7 }, ten: { r: 0.42, d: 0.25 } };
  const DOM = { w: 0.22, h: 1.1 };
  const V = (x, y) => new pl.Vec2(x, y);

  // Bir öğenin çarpışma şekilleri (konum ve açıyla); düzenlemede çakışma denetimi de bunları kullanır
  function shapes(it) {
    const a = (it.a || 0) * RAD, out = [];
    const box = (x, y, w, h, ang) => out.push({ s: new pl.BoxShape(w / 2, h / 2), x, y, a: ang });
    switch (it.t) {
      case 'plank': box(it.x, it.y, it.w, 0.26, a); break;
      case 'wall': box(it.x, it.y, it.w, it.h, a); break;
      case 'ball': out.push({ s: new pl.CircleShape(BALL[it.c || 'red'].r), x: it.x, y: it.y, a: 0 }); break;
      case 'peg': out.push({ s: new pl.CircleShape(0.14), x: it.x, y: it.y, a: 0 }); break;
      case 'domino': box(it.x, it.y + DOM.h / 2, DOM.w, DOM.h, 0); break;
      case 'box': box(it.x, it.y + (it.s || 0.8) / 2, it.s || 0.8, it.s || 0.8, 0); break;
      case 'seesaw': box(it.x, it.y + 0.13, it.w, 0.22, a); out.push({ s: new pl.PolygonShape([V(-0.4, -0.75), V(0.4, -0.75), V(0, -0.02)]), x: it.x, y: it.y, a: 0, foot: true }); break;
      case 'bell': out.push({ s: new pl.CircleShape(0.5), x: it.x, y: it.y, a: 0 }); break;
      case 'cup': box(it.x, it.y + 0.07, 1.5, 0.14, 0); box(it.x - 0.68, it.y + 0.5, 0.14, 1, 0); box(it.x + 0.68, it.y + 0.5, 0.14, 1, 0); break;
      case 'star': out.push({ s: new pl.CircleShape(0.32), x: it.x, y: it.y, a: 0 }); break;
      default: { const P = PIECES[it.t]; if (P) box(it.x, it.y, P.w, P.h, a); }
    }
    return out;
  }
  const xf = (o) => new pl.Transform(V(o.x, o.y), o.a);

  // Düzenleme: parça tahtanın içinde mi, bir şeye çarpıyor mu (yıldız ve zil halkası sayılmaz)
  function pieceOk(level, pieces, i) {
    const me = shapes(pieces[i]);
    for (const o of me) {
      const ab = new pl.AABB(); o.s.computeAABB(ab, xf(o), 0);
      if (ab.lowerBound.x < 0.02 || ab.upperBound.x > W - 0.02 || ab.lowerBound.y < 0.02 || ab.upperBound.y > H - 0.02) return false;
    }
    const others = level.items.filter((it) => it.t !== 'star').concat(pieces.filter((p, j) => j !== i));
    for (const it of others) for (const s of shapes(it)) for (const o of me) {
      if (pl.testOverlap(o.s, 0, s.s, 0, xf(o), xf(s))) return false;
    }
    return true;
  }

  function build(level, pieces) {
    const world = new pl.World({ gravity: V(0, -10) });
    const ground = world.createBody();
    // kenarlar: sol, sağ, taban (üst açık)
    ground.createFixture(new pl.EdgeShape(V(0, 0), V(W, 0)), { friction: 0.6 });
    ground.createFixture(new pl.EdgeShape(V(0, 0), V(0, H + 4)), { friction: 0.2 });
    ground.createFixture(new pl.EdgeShape(V(W, 0), V(W, H + 4)), { friction: 0.2 });
    const S = { world, t: 0, won: false, wonT: 0, star: false, starT: 0, stopped: false, quiet: 0, parts: [], hits: [], ring: 0, bounce: [] };
    const springHits = [];
    const add = (it, mine) => {
      const a = (it.a || 0) * RAD, p = { it, mine, body: null };
      const dyn = (pos, ang, o) => world.createBody(Object.assign({ type: 'dynamic', position: pos, angle: ang || 0 }, o || {}));
      switch (it.t) {
        case 'ball': {
          const B = BALL[it.c || 'red'];
          p.body = dyn(V(it.x, it.y), 0, { bullet: true, angularDamping: 0.05 });
          p.body.createFixture(new pl.CircleShape(B.r), { density: B.d, friction: 0.35, restitution: it.c === 'ten' ? 0.75 : 0.15 });
          break;
        }
        case 'domino':
          p.body = dyn(V(it.x, it.y + DOM.h / 2));
          p.body.createFixture(new pl.BoxShape(DOM.w / 2, DOM.h / 2), { density: 1, friction: 0.55, restitution: 0.02 });
          break;
        case 'box': {
          const s = it.s || 0.8;
          p.body = dyn(V(it.x, it.y + s / 2));
          p.body.createFixture(new pl.BoxShape(s / 2, s / 2), { density: 0.8, friction: 0.6 });
          break;
        }
        case 'seesaw': {
          ground.createFixture(new pl.PolygonShape([V(it.x - 0.4, it.y - 0.75), V(it.x + 0.4, it.y - 0.75), V(it.x, it.y - 0.02)]), { friction: 0.5 });
          p.body = dyn(V(it.x, it.y + 0.13), a);
          p.body.createFixture(new pl.BoxShape(it.w / 2, 0.11), { density: 0.6, friction: 0.6 });
          const lim = (it.lim || 22) * RAD;
          world.createJoint(new pl.RevoluteJoint({ enableLimit: true, lowerAngle: -lim - a, upperAngle: lim - a }, ground, p.body, V(it.x, it.y + 0.13)));
          break;
        }
        case 'pend': { // sarkaç: (x,y) askı, len ip, a ipin düşeyden açısı, sağa pozitif
          const bx = it.x + Math.sin(a) * it.len, by = it.y - Math.cos(a) * it.len;
          p.body = dyn(V(bx, by), 0, { bullet: true });
          p.body.createFixture(new pl.CircleShape(BALL.iron.r), { density: 5, friction: 0.3 });
          world.createJoint(new pl.DistanceJoint({ length: it.len, frequencyHz: 0, dampingRatio: 0 }, ground, p.body, V(it.x, it.y), V(bx, by)));
          p.ball = true;
          break;
        }
        case 'bell': case 'star': {
          p.body = world.createBody({ position: V(it.x, it.y) });
          p.body.createFixture(new pl.CircleShape(it.t === 'bell' ? 0.5 : 0.32), { isSensor: true, userData: { k: it.t } });
          break;
        }
        case 'cup': {
          p.body = world.createBody({ position: V(it.x, it.y) });
          for (const s of shapes(Object.assign({}, it, { x: 0, y: 0 }))) p.body.createFixture(new pl.PolygonShape(s.s.m_vertices.map((v) => V(v.x + s.x, v.y + s.y))), { friction: 0.5 });
          p.body.createFixture(new pl.BoxShape(0.5, 0.35, V(0, 0.5), 0), { isSensor: true, userData: { k: 'bell' } });
          break;
        }
        default: { // sabit: tahta, duvar, çivi ve oyuncunun parçaları
          p.body = world.createBody({ position: V(it.x, it.y), angle: a });
          if (it.t === 'peg') p.body.createFixture(new pl.CircleShape(0.14), { friction: 0.3 });
          else {
            const sz = it.t === 'plank' ? { w: it.w, h: 0.26 } : it.t === 'wall' ? it : PIECES[it.t];
            p.body.createFixture(new pl.BoxShape(sz.w / 2, sz.h / 2), { friction: it.t === 'spring' ? 0.2 : 0.4, userData: it.t === 'spring' ? { k: 'spring', p } : null });
          }
        }
      }
      if (it.t === 'ball' || it.t === 'pend') p.ball = true;
      S.parts.push(p);
      return p;
    };
    level.items.forEach((it) => add(it, false));
    (pieces || []).forEach((it) => add(it, true));
    // sarkaçlar Başlat'a kadar tutulur: dünya ilk adıma kadar zaten duruyor

    world.on('begin-contact', (c) => {
      const fa = c.getFixtureA(), fb = c.getFixtureB();
      for (const [f, g] of [[fa, fb], [fb, fa]]) {
        const u = f.getUserData();
        if (!u || g.getBody().getType() !== 'dynamic') continue;
        if (u.k === 'bell' && !S.won) { S.won = true; S.wonT = S.t; S.ring = 1; S.winBody = g.getBody(); }
        if (u.k === 'star' && !S.star) { S.star = true; S.starT = S.t; S.starBody = f.getBody(); }
        if (u.k === 'spring') springHits.push([u.p, g.getBody()]);
      }
      // çarpma sesi: yaklaşma hızı
      if (!fa.isSensor() && !fb.isSensor()) {
        const va = fa.getBody().getLinearVelocity(), vb = fb.getBody().getLinearVelocity(), v = Math.hypot(va.x - vb.x, va.y - vb.y);
        if (v > 0.8 && S.t > 0.05) S.hits.push(v);
      }
    });

    S.step = function () {
      if (S.stopped) return;
      world.step(DT, 8, 3);
      S.t += DT;
      // yay: üst yüzüne değen cismi yayın baktığı yöne sabit hızla fırlatır
      while (springHits.length) {
        const [sp, b] = springHits.shift();
        const ang = sp.body.getAngle(), n = V(-Math.sin(ang), Math.cos(ang));
        const rel = pl.Vec2.sub(b.getPosition(), sp.body.getPosition());
        if (pl.Vec2.dot(rel, n) <= 0) continue;
        if (b.__sp && S.t - b.__sp < 0.25) continue;
        b.__sp = S.t;
        const v = b.getLinearVelocity(), vn = pl.Vec2.dot(v, n);
        b.setLinearVelocity(V(v.x - vn * n.x + n.x * PIECES.spring.power, v.y - vn * n.y + n.y * PIECES.spring.power));
        b.setAwake(true);
        S.bounce.push({ p: sp, t: S.t });
      }
      if (S.ring) S.ring = Math.max(0, S.ring - DT * 0.8);
      // durma: her şey uyudu ya da süre doldu
      let awake = false;
      for (let b = world.getBodyList(); b; b = b.getNext()) {
        if (b.getType() !== 'dynamic') continue;
        if (b.getPosition().y < -2) continue;
        if (b.isAwake() && b.getLinearVelocity().lengthSquared() > 0.0004) { awake = true; break; }
      }
      S.quiet = awake ? 0 : S.quiet + DT;
      if ((S.quiet > 0.6 && S.t > 0.5) || S.t > MAX_T) S.stopped = true;
    };
    return S;
  }

  // Doğrulama: çözümü sona kadar oynat
  function run(level, pieces, max) {
    const S = build(level, pieces), lim = Math.round((max || MAX_T) / DT);
    for (let i = 0; i < lim && !S.stopped && !(S.won && S.t - S.wonT > 0.3); i++) S.step();
    return { won: S.won, t: S.wonT, star: S.star, sim: S };
  }

  const api = { W, H, DT, MAX_T, PIECES, BALL, DOM, shapes, pieceOk, build, run };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ZN = api;
})(typeof window !== 'undefined' ? window : globalThis);
