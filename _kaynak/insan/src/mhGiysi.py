import sys, os, json, base64
import numpy as np
from scipy.spatial import cKDTree

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'insan', 'js')

def oku():
    s = open(os.path.join(KOK, 'insan-veri.js'), encoding='utf8').read()
    a = s.index('INSAN.VERI = ') + 13
    return json.loads(s[a:s.rindex('}') + 1])

def coz(s, t):
    return np.frombuffer(base64.b64decode(s), t)

def b64(a):
    return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()

def qMat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])

def kemikler(j):
    K = j['iskelet']['kemik']; B = j['iskelet']['bag']
    R, P, ad = [], [], []
    for n, p, o in K:
        r = qMat(B[n]) if n in B else np.eye(3)
        if p < 0:
            R.append(r); P.append(np.array(o, float))
        else:
            R.append(R[p] @ r); P.append(P[p] + R[p] @ np.array(o, float))
        ad.append(n)
    return ad, np.array(P), np.array(R)

def ss(u):
    u = np.clip(u, 0, 1)
    return u * u * (3 - 2 * u)

def kaynak(V):
    k = np.round(V * 1e4).astype(np.int64)
    anah = k[:, 0] * 10 ** 10 + k[:, 1] * 10 ** 5 + k[:, 2]
    u, ilk, grup = np.unique(anah, return_index=True, return_inverse=True)
    return ilk, grup

def komsuluk(F, n):
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    e = np.concatenate([e, e[:, ::-1]])
    e = np.unique(e, axis=0)
    return e

def laplas(X, e, n, sabit=None, lam=0.5):
    s = np.zeros_like(X); c = np.zeros(n)
    np.add.at(s, e[:, 0], X[e[:, 1]]); np.add.at(c, e[:, 0], 1)
    L = s / np.maximum(c, 1)[:, None] - X
    if sabit is not None:
        L[sabit] = 0
    return X + lam * L

def normal(V, F):
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    fn = np.cross(b - a, c - a)
    vn = np.zeros_like(V)
    for k in range(3):
        np.add.at(vn, F[:, k], fn)
    return vn / np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)

def sinirKenar(F):
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    k = np.sort(e, axis=1)
    u, ters, say = np.unique(k, axis=0, return_inverse=True, return_counts=True)
    return e[say[ters.ravel()] == 1]

def halkalar(E):
    sonraki = {int(a): int(b) for a, b in E}
    gor, H = set(), []
    for a in sonraki:
        if a in gor:
            continue
        h = [a]; gor.add(a); b = sonraki[a]
        while b != a and b not in gor:
            h.append(b); gor.add(b); b = sonraki.get(b, a)
        H.append(h)
    return H

def bol(F, X):
    e = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), axis=1)
    u, ters = np.unique(e, axis=0, return_inverse=True)
    ters = ters.ravel()
    n = len(X[0])
    m = n + ters.reshape(3, -1).T
    a, b, c = F[:, 0], F[:, 1], F[:, 2]
    ab, bc, ca = m[:, 0], m[:, 1], m[:, 2]
    YF = np.concatenate([np.stack([a, ab, ca], 1), np.stack([ab, b, bc], 1), np.stack([ca, bc, c], 1), np.stack([ab, bc, ca], 1)])
    Y = [np.concatenate([x, (x[u[:, 0]] + x[u[:, 1]]) / 2]) for x in X]
    return YF, Y

def yumusat(Q, E, sinir, LE, it, proj):
    n = len(Q)
    for k in range(it):
        for lam in (0.5, -0.52):
            s = np.zeros_like(Q); c = np.zeros(n)
            np.add.at(s, E[:, 0], Q[E[:, 1]]); np.add.at(c, E[:, 0], 1)
            L = s / np.maximum(c, 1)[:, None] - Q
            s2 = np.zeros_like(Q); c2 = np.zeros(n)
            np.add.at(s2, LE[:, 0], Q[LE[:, 1]]); np.add.at(c2, LE[:, 0], 1)
            L2 = s2 / np.maximum(c2, 1)[:, None] - Q
            L[sinir] = L2[sinir]
            Q = Q + lam * L
        Q = proj(Q, k)
    return Q

STIL = {
    'tisort': {'hem': 0.875, 'kol': 'kisa', 'kolT': 0.42, 'bol': 0.012, 'kolBol': 0.008, 'bant': {'yaka': 0.012}},
    'kaleci': {'hem': 0.86, 'kol': 'uzun', 'kolT': 0.9, 'bol': 0.014, 'kolBol': 0.009, 'bant': {'yaka': 0.024, 'kol': 0.035}},
}

def giysi(j, V0, F0, J0, A0, stil):
    S = STIL[stil]
    ad, BP, BR = kemikler(j)
    nk = len(ad); ix = {n: i for i, n in enumerate(ad)}
    ilk, grup = kaynak(V0)
    V = V0[ilk]; F = grup[F0]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    n = len(V)
    W = np.zeros((n, nk))
    for k in range(4):
        np.add.at(W, (grup, J0[:, k]), A0[:, k])
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    N = normal(V, F)

    def bw(*adlar):
        return W[:, [ix[a] for a in adlar if a in ix]].sum(1)
    kolW = bw(*[a for a in ad if a.startswith(('kol', 'on', 'el', 'basparmak', 'isaret', 'orta', 'yuzuk', 'serce'))])
    elW = bw(*[a for a in ad if a.startswith(('el', 'basparmak', 'isaret', 'orta', 'yuzuk', 'serce'))])
    bacW = bw(*[a for a in ad if a.startswith(('uy', 'baSol', 'baSag', 'ay'))])
    basW = bw('boyun', 'bas', 'cene', 'gozSol', 'gozSag')

    HEM = S['hem']
    secim = V[:, 1] > HEM
    kesik = {}
    for y, s in (('Sol', 1), ('Sag', -1)):
        if S['kol'] == 'kisa':
            A = BP[ix['kol' + y]]; B = BP[ix['on' + y]]; T0 = S['kolT']
        else:
            A = BP[ix['on' + y]]; B = BP[ix['el' + y]]; T0 = S['kolT']
        d = B - A; L = np.linalg.norm(d); u = d / L
        t = (V - A) @ u / L
        r = np.linalg.norm((V - A) - np.outer((V - A) @ u, u), axis=1)
        taraf = V[:, 0] * s > 0.02
        kesik[y] = (A, u, L, T0)
        secim &= ~(taraf & (kolW > 0.5) & (t > T0))
        secim &= ~(taraf & (t > T0 + 0.15) & (r < 0.1))
        secim &= ~(taraf & (elW > 0.3))
    NB = BP[ix['boyun']]
    yak = V[(np.abs(V[:, 1] - (NB[1] - 0.02)) < 0.006) & (basW > 0.5)]
    nz = (yak[:, 2].min() + yak[:, 2].max()) / 2 if len(yak) else NB[2]
    hx = V[:, 0]; hz = V[:, 2] - nz
    hr = np.sqrt(hx * hx + hz * hz)
    on = np.clip(hz / np.maximum(hr, 1e-6), -1, 1)
    yakaY = NB[1] - 0.05 - 0.022 * np.clip(on, 0, 1)
    secim &= ~((V[:, 1] > yakaY) & (hr < 0.075 + 0.01 * np.abs(hx / np.maximum(hr, 1e-6))))
    secim &= ~(V[:, 1] > NB[1] - 0.01)
    secim &= ~(bacW > 0.92)
    SF = F[secim[F].all(1)]
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    e = np.concatenate([SF[:, [0, 1]], SF[:, [1, 2]]])
    cc, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)
    say = np.bincount(lab[SF[:, 0]])
    SF = SF[lab[SF[:, 0]] == np.argmax(say)]
    kul = np.unique(SF)
    yeni = -np.ones(n, np.int64); yeni[kul] = np.arange(len(kul))
    TF = yeni[SF]
    TF, (P, PN, TW, KW) = bol(TF, [V[kul], N[kul], W[kul], kolW[kul]])
    PN /= np.maximum(np.linalg.norm(PN, axis=1, keepdims=True), 1e-9)
    tn = len(P)
    E = komsuluk(TF, tn)
    BE = sinirKenar(TF)
    sinir = np.zeros(tn, bool); sinir[BE.ravel()] = True
    LE = np.concatenate([BE, BE[:, ::-1]])
    H = [np.array(h) for h in halkalar(BE)]

    G0 = S['bol']
    Q = P + PN * (G0 + S['kolBol'] * ss((KW - 0.3) / 0.4))[:, None]
    ust = 1.335
    zk = V[(np.abs(V[:, 1] - 1.2) < 0.01) & (np.abs(V[:, 0]) < 0.02)][:, 2]
    zc = float((zk.min() + zk.max()) / 2)
    gov = (KW < 0.35) & (np.abs(Q[:, 0]) < 0.2)
    th = np.arctan2(Q[:, 0], Q[:, 2] - zc)
    rr = np.hypot(Q[:, 0], Q[:, 2] - zc)
    NT = 144
    bi = ((th + np.pi) / (2 * np.pi) * NT).astype(int) % NT
    ys = np.arange(HEM - 0.03, ust + 0.03, 0.005)
    Rb = np.zeros((NT, len(ys)))
    yi = np.clip(((Q[:, 1] - ys[0]) / 0.005).astype(int), 0, len(ys) - 1)
    gv = gov & (Q[:, 1] < ust + 0.03)
    np.maximum.at(Rb, (bi[gv], yi[gv]), rr[gv])
    for _ in range(6):
        Rb = np.maximum(Rb, 0.5 * (np.roll(Rb, 1, 0) + np.roll(Rb, -1, 0)))
    for _ in range(3):
        Rb = 0.25 * np.roll(Rb, 1, 0) + 0.5 * Rb + 0.25 * np.roll(Rb, -1, 0)
    EG = 0.06
    Cu = np.zeros_like(Rb)
    for k in range(len(ys)):
        dy = ys[k:] - ys[k]
        Cu[:, k] = (Rb[:, k:] - EG * dy[None, :]).max(1)
    hedefR = Cu[bi, yi] + 0.004
    w = gov * (1 - ss((Q[:, 1] - (ust - 0.04)) / 0.06))
    yeniR = np.maximum(rr, rr + w * (hedefR - rr))
    Q[:, 0] = np.sin(th) * yeniR
    Q[:, 2] = zc + np.cos(th) * yeniR

    tur = []
    for h in H:
        c = Q[h].mean(0)
        if abs(c[0]) > 0.12:
            tur.append('Sol' if c[0] > 0 else 'Sag')
        elif c[1] > 1.3:
            tur.append('yaka')
        else:
            tur.append('etek')
    Vs = V.copy()
    for _ in range(25):
        Vs = laplas(Vs, komsuluk(F, n), n, None, 0.5)
    Ns = normal(Vs, F)
    alan = cKDTree(V)
    alanS = cKDTree(Vs)

    def proj(Q, k):
        for h, t in zip(H, tur):
            if t == 'etek':
                Q[h, 1] = HEM + 0.004
            elif t == 'yaka' and k % 3 == 2:
                dd, ii = alanS.query(Q[h], k=6)
                for kk in range(6):
                    b = ii[:, kk]
                    dlt = ((Q[h] - Vs[b]) * Ns[b]).sum(1)
                    Q[h] -= ((dlt - 0.005) / 6)[:, None] * Ns[b]
            elif t in ('Sol', 'Sag'):
                A, u, L, T0 = kesik[t]
                Q[h] -= np.outer((Q[h] - A) @ u - T0 * L, u)
        if k % 3 == 2:
            dd, ii = alan.query(Q, k=8)
            for kk in range(8):
                b = ii[:, kk]
                dlt = ((Q - V[b]) * N[b]).sum(1)
                az = np.minimum(dlt - 0.003, 0)
                Q -= (az * (dd[:, kk] < 0.04))[:, None] * N[b]
            dd, ii = alanS.query(Q, k=8)
            for kk in range(8):
                b = ii[:, kk]
                dlt = ((Q - Vs[b]) * Ns[b]).sum(1)
                az = np.minimum(dlt - 0.009, 0)
                Q -= (az * (dd[:, kk] < 0.05) * (KW < 0.5) / 8)[:, None] * Ns[b]
        return Q
    Q = proj(Q, 0)
    Q = yumusat(Q, E, sinir, LE, 70, proj)
    sabit = ~sinir
    for k in range(80):
        s2 = np.zeros_like(Q); c2 = np.zeros(tn)
        np.add.at(s2, LE[:, 0], Q[LE[:, 1]]); np.add.at(c2, LE[:, 0], 1)
        L2 = s2 / np.maximum(c2, 1)[:, None] - Q
        L2[sabit] = 0
        Q = proj(Q + 0.5 * L2, 0)
    Q = yumusat(Q, E, sinir, LE, 6, proj)
    Q = proj(Q, 2)
    QN = normal(Q, TF)

    for it in range(60):
        TW = laplas(TW, E, tn, None, 0.6)
    TW /= np.maximum(TW.sum(1, keepdims=True), 1e-9)

    ekV, ekF, ekR, ekN = [], [], [], []
    toplam = tn
    for h in H:
        ic = Q[h] - QN[h] * 0.004
        k0 = toplam + np.arange(len(h))
        ekV.append(ic); ekR.append(TW[h]); ekN.append(QN[h])
        toplam += len(h)
        a = h; b = np.roll(h, -1); c = k0; d = np.roll(k0, -1)
        ekF.append(np.stack([b, a, c], 1)); ekF.append(np.stack([b, c, d], 1))
    QQ = np.concatenate([Q] + ekV)
    WW = np.concatenate([TW] + ekR)
    FF = np.concatenate([TF] + ekF)
    PN2 = np.concatenate([PN] + ekN)
    kenar = np.zeros(len(QQ), np.uint8); kenar[tn:] = 1
    for h, t in zip(H, tur):
        gen = S['bant'].get('yaka' if t == 'yaka' else ('kol' if t in ('Sol', 'Sag') else 'etek'), 0)
        if gen > 0:
            dsk, _ = cKDTree(Q[h]).query(Q, k=1)
            kenar[:tn] |= (dsk < gen).astype(np.uint8)
    U = np.zeros((len(QQ), 2))
    arka = PN2[:, 2] < 0
    U[:, 0] = np.where(arka, 0.5 + 0.5 * np.clip(0.5 - QQ[:, 0] / 0.9, 0.01, 0.99), 0.5 * np.clip(0.5 + QQ[:, 0] / 0.9, 0.01, 0.99))
    U[:, 1] = np.clip((QQ[:, 1] - 0.8) / 0.8, 0, 1)

    o = np.argsort(-WW, 1)[:, :4]
    q = np.take_along_axis(WW, o, 1)
    q /= np.maximum(q.sum(1, keepdims=True), 1e-9)
    q8 = np.round(q * 255).astype(np.int32)
    q8[:, 0] += 255 - q8.sum(1)

    dsin, _ = cKDTree(Q[sinir]).query(V, k=1)
    icte = np.zeros(n, bool); icte[kul] = True
    gizV = icte & (dsin > 0.035)
    gizF = gizV[grup[F0]].all(1)
    maske = np.packbits(gizF.astype(np.uint8), bitorder='little')
    print(stil, 'kose', len(QQ), 'ucgen', len(FF), 'halka', list(zip(tur, [len(h) for h in H])), 'gizli', int(gizF.sum()))
    return {'v': b64(np.round(QQ * 1e4).astype(np.int16)), 'i': b64(FF.astype(np.uint16)),
            'j': b64(o.astype(np.uint8)), 'a': b64(q8.astype(np.uint8)), 'k': b64(kenar),
            't': b64(np.round(U * 32767).astype(np.uint16)), 'g': b64(maske)}

def sort(j, V0, F0, J0, A0, gomlek):
    ad, BP, BR = kemikler(j)
    nk = len(ad); ix = {n: i for i, n in enumerate(ad)}
    ilk, grup = kaynak(V0)
    V = V0[ilk]; F = grup[F0]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    n = len(V)
    W = np.zeros((n, nk))
    for k in range(4):
        np.add.at(W, (grup, J0[:, k]), A0[:, k])
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    N = normal(V, F)
    def bw(*adlar):
        return W[:, [ix[a] for a in adlar if a in ix]].sum(1)
    kolW = bw(*[a for a in ad if a.startswith(('kol', 'on', 'el', 'basparmak', 'isaret', 'orta', 'yuzuk', 'serce'))])
    BEL = 1.0
    bacak = {}
    for y, sg in (('Sol', 1), ('Sag', -1)):
        A = BP[ix['uy' + y]]; B = BP[ix['ba' + y]]
        u = (B - A) / np.linalg.norm(B - A)
        bacak[y] = (A, u, sg)
    TH = 0.33
    def bacakT(P, y):
        A, u, sg = bacak[y]
        return (P - A) @ u
    secim = (V[:, 1] < BEL) & (kolW < 0.05) & (np.abs(V[:, 0]) < 0.3)
    for y in ('Sol', 'Sag'):
        A, u, sg = bacak[y]
        taraf = V[:, 0] * sg > 0
        secim &= ~(taraf & (bacakT(V, y) > TH))
    secim &= V[:, 1] > 0.45
    SF = F[secim[F].all(1)]
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    e = np.concatenate([SF[:, [0, 1]], SF[:, [1, 2]]])
    cc, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)
    say = np.bincount(lab[SF[:, 0]])
    SF = SF[lab[SF[:, 0]] == np.argmax(say)]
    kul = np.unique(SF)
    yeni = -np.ones(n, np.int64); yeni[kul] = np.arange(len(kul))
    TF = yeni[SF]
    TF, (P, PN, TW) = bol(TF, [V[kul], N[kul], W[kul]])
    PN /= np.maximum(np.linalg.norm(PN, axis=1, keepdims=True), 1e-9)
    tn = len(P)
    E = komsuluk(TF, tn)
    BE = sinirKenar(TF)
    sinir = np.zeros(tn, bool); sinir[BE.ravel()] = True
    LE = np.concatenate([BE, BE[:, ::-1]])
    H = [np.array(h) for h in halkalar(BE)]
    Q = P + PN * (0.009 + 0.01 * ss((0.95 - P[:, 1]) / 0.2))[:, None]
    def ustZarf(x, z):
        o = np.argsort(x); x = x[o]; z = z[o]
        h = []
        for k in range(len(x)):
            while len(h) >= 2:
                i0, i1 = h[-2], h[-1]
                if (x[i1] - x[i0]) * (z[k] - z[i0]) - (z[i1] - z[i0]) * (x[k] - x[i0]) >= 0:
                    h.pop()
                else:
                    break
            h.append(k)
        return x[h], z[h]
    for y0 in np.arange(0.84, 1.0, 0.008):
        bant = (Q[:, 1] >= y0) & (Q[:, 1] < y0 + 0.008)
        agir = ss((y0 - 0.845) / 0.04)
        if agir <= 0:
            continue
        for yon in (1, -1):
            m = bant & (Q[:, 2] * yon > 0.0)
            if m.sum() < 4:
                continue
            hx, hz = ustZarf(Q[m, 0], Q[m, 2] * yon)
            zz = np.interp(Q[m, 0], hx, hz)
            Q[m, 2] = yon * np.maximum(Q[m, 2] * yon, Q[m, 2] * yon + agir * (zz - Q[m, 2] * yon))
    for y in ('Sol', 'Sag'):
        A, u, sg = bacak[y]
        on = np.array([0.0, 0.0, 1.0]); on -= u * (on @ u); on /= np.linalg.norm(on)
        yan = np.cross(u, on)
        taraf = Q[:, 0] * sg > 0
        d = Q - A
        t = d @ u
        r3 = d - np.outer(t, u)
        r = np.linalg.norm(r3, axis=1)
        th = np.arctan2(r3 @ yan, r3 @ on)
        NT = 96
        bi = ((th + np.pi) / (2 * np.pi) * NT).astype(int) % NT
        ts = np.arange(-0.12, TH + 0.03, 0.005)
        ti = np.clip(((t - ts[0]) / 0.005).astype(int), 0, len(ts) - 1)
        gv = taraf & (t > -0.12)
        Rb = np.zeros((NT, len(ts)))
        np.maximum.at(Rb, (bi[gv], ti[gv]), r[gv])
        for _ in range(4):
            Rb = np.maximum(Rb, 0.5 * (np.roll(Rb, 1, 0) + np.roll(Rb, -1, 0)))
        for _ in range(3):
            Rb = 0.25 * np.roll(Rb, 1, 0) + 0.5 * Rb + 0.25 * np.roll(Rb, -1, 0)
        EG = 0.3
        Cu = np.zeros_like(Rb)
        for k in range(len(ts)):
            dt = ts[k] - ts[:k + 1]
            Cu[:, k] = (Rb[:, :k + 1] - EG * dt[None, :]).max(1)
        hedef = Cu[bi, ti] + 0.006
        w = taraf * ss((t + 0.02) / 0.1)
        rn = np.maximum(r, r + w * (hedef - r))
        Q[gv] = (A + np.outer(t, u) + r3 * (rn / np.maximum(r, 1e-9))[:, None])[gv]
    tur = []
    for h in H:
        c = Q[h].mean(0)
        tur.append('bel' if c[1] > BEL - 0.05 else ('Sol' if c[0] > 0 else 'Sag'))
    GT, GY, GY0 = 96, 0.005, 0.6
    GR = np.full((GT, int(0.6 / GY)), np.inf)
    GZ = np.zeros(GR.shape[1]); GC = np.zeros(GR.shape[1])
    for S in gomlek:
        m = (S[:, 1] > GY0) & (S[:, 1] < GY0 + 0.6)
        yi = ((S[m, 1] - GY0) / GY).astype(int)
        np.add.at(GZ, yi, S[m, 2]); np.add.at(GC, yi, 1)
    GZ = np.where(GC > 0, GZ / np.maximum(GC, 1), 0)
    for S in gomlek:
        m = (S[:, 1] > GY0) & (S[:, 1] < GY0 + 0.6)
        yi = ((S[m, 1] - GY0) / GY).astype(int)
        d = S[m] - np.stack([np.zeros(len(yi)), S[m, 1], GZ[yi]], 1)
        th = ((np.arctan2(d[:, 0], d[:, 2]) + np.pi) / (2 * np.pi) * GT).astype(int) % GT
        r = np.hypot(d[:, 0], d[:, 2])
        R1 = np.zeros(GR.shape)
        np.maximum.at(R1, (th, yi), r)
        R1[R1 == 0] = np.inf
        GR = np.minimum(GR, R1)
    G2 = GR.copy()
    for o in (-2, -1, 1, 2):
        G2 = np.minimum(G2, np.roll(GR, o, 1))
    for o in (-1, 1):
        G2 = np.minimum(G2, np.roll(GR, o, 0))
    GR = np.where(np.isfinite(GR), G2, GR)
    def gomlekIci(Q):
        yi = ((Q[:, 1] - GY0) / GY).astype(int)
        ok = (yi >= 0) & (yi < GR.shape[1])
        yi = np.clip(yi, 0, GR.shape[1] - 1)
        d = Q - np.stack([np.zeros(len(Q)), Q[:, 1], GZ[yi]], 1)
        th = ((np.arctan2(d[:, 0], d[:, 2]) + np.pi) / (2 * np.pi) * GT).astype(int) % GT
        r = np.hypot(d[:, 0], d[:, 2])
        sin = GR[th, yi] - 0.012
        m = ok & np.isfinite(sin) & (r > sin)
        f = np.where(m, sin / np.maximum(r, 1e-9), 1)
        Q[:, 0] *= f
        Q[:, 2] = GZ[yi] + (Q[:, 2] - GZ[yi]) * np.where(m, f, 1)
        return Q
    alan = cKDTree(V)
    def proj(Q, k):
        for h, tt in zip(H, tur):
            if tt == 'bel':
                Q[h, 1] = BEL - 0.002
            else:
                A, u, sg = bacak[tt]
                Q[h] -= np.outer((Q[h] - A) @ u - TH, u)
        if k % 3 == 2:
            dd, ii = alan.query(Q, k=8)
            for kk in range(8):
                b = ii[:, kk]
                dlt = ((Q - V[b]) * N[b]).sum(1)
                az = np.minimum(dlt - 0.004, 0)
                Q -= (az * (dd[:, kk] < 0.04))[:, None] * N[b]
            Q = gomlekIci(Q)
        return Q
    Q = proj(Q, 0)
    Q = yumusat(Q, E, sinir, LE, 30, proj)
    Q = proj(Q, 2)
    QN = normal(Q, TF)
    for it in range(60):
        TW = laplas(TW, E, tn, None, 0.6)
    TW /= np.maximum(TW.sum(1, keepdims=True), 1e-9)
    ekV, ekF, ekR, ekN = [], [], [], []
    toplam = tn
    for h in H:
        ic = Q[h] - QN[h] * 0.004
        k0 = toplam + np.arange(len(h))
        ekV.append(ic); ekR.append(TW[h]); ekN.append(QN[h])
        toplam += len(h)
        a = h; b = np.roll(h, -1); c = k0; d = np.roll(k0, -1)
        ekF.append(np.stack([b, a, c], 1)); ekF.append(np.stack([b, c, d], 1))
    QQ = np.concatenate([Q] + ekV)
    WW = np.concatenate([TW] + ekR)
    FF = np.concatenate([TF] + ekF)
    PN2 = np.concatenate([QN] + ekN)
    kenar = np.zeros(len(QQ), np.uint8); kenar[tn:] = 1
    for h, tt in zip(H, tur):
        dsk, _ = cKDTree(Q[h]).query(Q, k=1)
        kenar[:tn] |= (dsk < (0.03 if tt == 'bel' else 0.012)).astype(np.uint8)
    U = np.zeros((len(QQ), 2))
    arka = PN2[:, 2] < 0
    U[:, 0] = np.where(arka, 0.5 + 0.5 * np.clip(0.5 - QQ[:, 0] / 0.9, 0.01, 0.99), 0.5 * np.clip(0.5 + QQ[:, 0] / 0.9, 0.01, 0.99))
    U[:, 1] = np.clip((QQ[:, 1] - 0.8) / 0.8 + 0.5, 0, 1)
    o = np.argsort(-WW, 1)[:, :4]
    q = np.take_along_axis(WW, o, 1)
    q /= np.maximum(q.sum(1, keepdims=True), 1e-9)
    q8 = np.round(q * 255).astype(np.int32)
    q8[:, 0] += 255 - q8.sum(1)
    dsin, _ = cKDTree(Q[sinir]).query(V, k=1)
    icte = np.zeros(n, bool); icte[kul] = True
    gizV = icte & (dsin > 0.03)
    gizF = gizV[grup[F0]].all(1)
    maske = np.packbits(gizF.astype(np.uint8), bitorder='little')
    print('sort kose', len(QQ), 'ucgen', len(FF), 'halka', list(zip(tur, [len(h) for h in H])), 'gizli', int(gizF.sum()))
    return {'v': b64(np.round(QQ * 1e4).astype(np.int16)), 'i': b64(FF.astype(np.uint16)),
            'j': b64(o.astype(np.uint8)), 'a': b64(q8.astype(np.uint8)), 'k': b64(kenar),
            't': b64(np.round(U * 32767).astype(np.uint16)), 'g': b64(maske), 'alt': 1}

def main():
    cikis = sys.argv[1] if len(sys.argv) > 1 else os.path.join(KOK, 'insan-giysi.js')
    j = oku()
    g = j['govde']
    V0 = coz(g['v'], np.int16).reshape(-1, 3) / 1e4
    F0 = coz(g['i'], np.uint16).reshape(-1, 3).astype(np.int64)
    J0 = coz(g['j'], np.uint8).reshape(-1, 4).astype(np.int64)
    A0 = coz(g['a'], np.uint8).reshape(-1, 4) / 255.0
    veri = {st: giysi(j, V0, F0, J0, A0, st) for st in STIL}
    veri['sort'] = sort(j, V0, F0, J0, A0, [coz(veri[st]['v'], np.int16).reshape(-1, 3) / 1e4 for st in STIL])
    with open(cikis, 'w', encoding='utf8') as f:
        f.write('window.INSAN = window.INSAN || {};\nINSAN.GIYSI = ' + json.dumps(veri, separators=(',', ':')) + ';\n')
    print('boyut', os.path.getsize(cikis))

main()
