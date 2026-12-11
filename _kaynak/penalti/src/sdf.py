import numpy as np

BUYUK = 0.5

def Rx(a):
    c, s = np.cos(a), np.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def Ry(a):
    c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def Rz(a):
    c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def R(e):
    return Rx(e[0]) @ Ry(e[1]) @ Rz(e[2])

KEMIKLER = [
    ('kalca', None, (0, 0.97, 0)),
    ('govde', 'kalca', (0, 0.03, 0)),
    ('gogus', 'govde', (0, 0.20, 0)),
    ('boyun', 'gogus', (0, 0.27, -0.012)),
    ('bas', 'boyun', (0, 0.105, 0.012)),
    ('omuzSol', 'gogus', (0.03, 0.215, -0.005)),
    ('omuzSag', 'gogus', (-0.03, 0.215, -0.005)),
    ('kolSol', 'omuzSol', (0.15, 0.02, -0.008)),
    ('kolSag', 'omuzSag', (-0.15, 0.02, -0.008)),
    ('onSol', 'kolSol', (0, -0.3, 0)),
    ('onSag', 'kolSag', (0, -0.3, 0)),
    ('elSol', 'onSol', (0, -0.26, 0)),
    ('elSag', 'onSag', (0, -0.26, 0)),
    ('uySol', 'kalca', (0.095, -0.04, 0)),
    ('uySag', 'kalca', (-0.095, -0.04, 0)),
    ('baSol', 'uySol', (0, -0.44, 0)),
    ('baSag', 'uySag', (0, -0.44, 0)),
    ('aySol', 'baSol', (0, -0.405, 0)),
    ('aySag', 'baSag', (0, -0.405, 0)),
    ('parmakSol', 'aySol', (0, -0.06, 0.13)),
    ('parmakSag', 'aySag', (0, -0.06, 0.13)),
]
APOZ = {'kolSol': (0, 0, 0.72), 'kolSag': (0, 0, -0.72), 'uySol': (0, 0, 0.09), 'uySag': (0, 0, -0.09),
        'aySol': (0, 0, -0.09), 'aySag': (0, 0, 0.09)}

def cerceveler(poz=APOZ):
    F = {}
    for ad, ust, of in KEMIKLER:
        r = R(poz.get(ad, (0, 0, 0)))
        if ust is None:
            F[ad] = (r, np.array(of, float))
        else:
            Ru, ou = F[ust]
            F[ad] = (Ru @ r, ou + Ru @ np.array(of, float))
    return F

F = cerceveler()

def ayarla(poz):
    global F
    F = cerceveler(poz)

def yerel(P, kemik):
    if kemik is None:
        return P
    r, o = F[kemik]
    return (P - o) @ r

def dunyaNokta(kemik, p):
    if kemik is None:
        return np.array(p, float)
    r, o = F[kemik]
    return o + r @ np.array(p, float)

class Dugum:
    def ev(self, P, bb):
        raise NotImplementedError

def uzak(bb, c, r):
    if bb is None:
        return False
    lo, hi = bb
    d = np.maximum(np.maximum(lo - c, c - hi), 0)
    return np.sqrt((d * d).sum()) > r

class Yaprak(Dugum):
    def __init__(self, kemik, dondur=None, olcek=None):
        self.kemik = kemik
        self.dondur = None if dondur is None else R(dondur)
        self.olcek = None if olcek is None else np.array(olcek, float)
    def hazirla(self, merkez, yaricap):
        self.mw = dunyaNokta(self.kemik, merkez)
        self.rw = yaricap
    def q(self, P):
        L = yerel(P, self.kemik)
        L = L - self.mer
        if self.dondur is not None:
            L = L @ self.dondur
        if self.olcek is not None:
            L = L / self.olcek
        return L
    def ev(self, P, bb):
        if uzak(bb, self.mw, self.rw + 0.14):
            return None
        d = self.f(self.q(P))
        if self.olcek is not None:
            d = d * self.olcek.min()
        return d

class Kure(Yaprak):
    def __init__(self, kemik, c, r, **kw):
        super().__init__(kemik, **kw); self.mer = np.array(c, float); self.r = r
        s = 1 if self.olcek is None else self.olcek.max()
        self.hazirla(c, r * s)
    def f(self, L):
        return np.sqrt((L * L).sum(1)) - self.r

class Elips(Yaprak):
    def __init__(self, kemik, c, r, **kw):
        super().__init__(kemik, **kw); self.mer = np.array(c, float); self.r = np.array(r, float)
        self.hazirla(c, self.r.max())
    def f(self, L):
        q = L / self.r
        k0 = np.sqrt((q * q).sum(1))
        q2 = q / self.r
        k1 = np.sqrt((q2 * q2).sum(1))
        return k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)

class Koni(Yaprak):
    def __init__(self, kemik, a, b, r1, r2, **kw):
        super().__init__(kemik, **kw)
        a = np.array(a, float); b = np.array(b, float)
        self.mer = np.zeros(3)
        self.a = a; self.b = b; self.r1 = r1; self.r2 = r2
        s = 1 if self.olcek is None else self.olcek.max()
        c = (a + b) / 2
        self.hazirla(c, (np.linalg.norm(b - a) / 2 + max(r1, r2)) * s)
        if self.olcek is not None:
            self.a = a / self.olcek; self.b = b / self.olcek
    def q(self, P):
        L = yerel(P, self.kemik)
        if self.dondur is not None:
            L = L @ self.dondur
        if self.olcek is not None:
            L = L / self.olcek
        return L
    def f(self, P):
        a, b, r1, r2 = self.a, self.b, self.r1, self.r2
        ba = b - a; l2 = ba @ ba; rr = r1 - r2; a2 = l2 - rr * rr; il2 = 1.0 / l2
        pa = P - a
        y = pa @ ba
        z = y - l2
        xv = pa * l2 - y[:, None] * ba
        x2 = (xv * xv).sum(1)
        y2 = y * y * l2
        z2 = z * z * l2
        k = np.sign(rr) * rr * rr * x2
        out = (np.sqrt(np.maximum(x2 * a2 * il2, 0)) + y * rr) * il2 - r1
        m2 = np.sign(y) * a2 * y2 < k
        out = np.where(m2, np.sqrt(x2 + y2) * il2 - r1, out)
        m1 = np.sign(z) * a2 * z2 > k
        out = np.where(m1, np.sqrt(x2 + z2) * il2 - r2, out)
        return out

class Simit(Yaprak):
    def __init__(self, kemik, c, R0, r, **kw):
        super().__init__(kemik, **kw); self.mer = np.array(c, float); self.R0 = R0; self.r = r
        self.hazirla(c, R0 + r)
    def f(self, L):
        qx = np.sqrt(L[:, 0] ** 2 + L[:, 2] ** 2) - self.R0
        return np.sqrt(qx * qx + L[:, 1] ** 2) - self.r

class Duzlem(Dugum):
    def __init__(self, kemik, nokta, normal):
        self.kemik = kemik; self.n = np.array(normal, float); self.n /= np.linalg.norm(self.n); self.p = np.array(nokta, float)
    def ev(self, P, bb):
        L = yerel(P, self.kemik)
        return (L - self.p) @ self.n

def _smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)

class Birles(Dugum):
    def __init__(self, cocuklar, k=0.0):
        self.c = [c if isinstance(c, tuple) else (c, k) for c in cocuklar]
    def ev(self, P, bb):
        d = None
        for c, k in self.c:
            v = c.ev(P, bb)
            if v is None:
                continue
            if d is None:
                d = v
            elif k <= 0:
                d = np.minimum(d, v)
            else:
                d = _smin(d, v, k)
        return d

class Kes(Dugum):
    def __init__(self, ana, kesen, k=0.0):
        self.ana = ana; self.kesen = kesen; self.k = k
    def ev(self, P, bb):
        a = self.ana.ev(P, bb)
        if a is None:
            return None
        b = self.kesen.ev(P, bb)
        if b is None:
            return a
        if self.k <= 0:
            return np.maximum(a, b)
        h = np.clip(0.5 - 0.5 * (b - a) / self.k, 0, 1)
        return b * (1 - h) + a * h + self.k * h * (1 - h)

class Oy(Dugum):
    def __init__(self, ana, oyulan, k=0.0):
        self.ana = ana; self.oy = oyulan; self.k = k
    def ev(self, P, bb):
        a = self.ana.ev(P, bb)
        if a is None:
            return None
        b = self.oy.ev(P, bb)
        if b is None:
            return a
        if self.k <= 0:
            return np.maximum(a, -b)
        h = np.clip(0.5 - 0.5 * (a + b) / self.k, 0, 1)
        return a * (1 - h) + (-b) * h + self.k * h * (1 - h)

class SiskinY(Dugum):
    def __init__(self, ana, t0, t1, y0, y1):
        self.ana = ana; self.t0 = t0; self.t1 = t1; self.y0 = y0; self.y1 = y1
    def ev(self, P, bb):
        a = self.ana.ev(P, bb)
        if a is None:
            return None
        u = np.clip((P[:, 1] - self.y0) / (self.y1 - self.y0), 0, 1)
        u = u * u * (3 - 2 * u)
        return a - (self.t0 + (self.t1 - self.t0) * u)

class Siskin(Dugum):
    def __init__(self, ana, t):
        self.ana = ana; self.t = t
    def ev(self, P, bb):
        a = self.ana.ev(P, bb)
        return None if a is None else a - self.t

def degerlendir(kok, P, bb=None):
    d = kok.ev(P, bb)
    if d is None:
        return np.full(len(P), BUYUK, np.float32)
    return d.astype(np.float32)
