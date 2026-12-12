import sys, os, time, json
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'penalti', 'src')]
import numpy as np
from scipy.spatial import cKDTree
import iskelet as K
import mhYukle
import mhIskelet as X
from disa import bol, normaller, sadele, mc, b64, hucre, ETIKET, HUCRE, BV0, BV1, HV0, HV1, M as MARJ, KAFA_D
import sac

def ss(u):
    u = np.clip(u, 0, 1)
    return u * u * (3 - 2 * u)

def parcaDogru(x, xs, ys):
    xs = np.asarray(xs, float); ys = np.asarray(ys, float)
    y = np.interp(x, xs, ys)
    a0 = (ys[1] - ys[0]) / (xs[1] - xs[0]); a1 = (ys[-1] - ys[-2]) / (xs[-1] - xs[-2])
    y = np.where(x < xs[0], ys[0] + (x - xs[0]) * a0, y)
    return np.where(x > xs[-1], ys[-1] + (x - xs[-1]) * a1, y)

class Kafa:
    def __init__(s, M, P):
        h = P['bas']
        Hv = M['V'][:M['nb']] - h
        s.ust = float(Hv[(np.abs(Hv[:, 0]) < 0.03)][:, 1].max())
        goz = P['gozSol'] - h
        B, U = M['bas'], M['uc']
        cene = B['special04'] - h
        agizY = (U['oris05'][1] + U['oris04.L'][1]) / 2 - h[1] - 0.004
        agizX = (U['oris03.L'][0] + U['oris07.L'][0]) / 2 + 0.003
        arka = Hv[(np.abs(Hv[:, 0]) < 0.01) & (np.abs(Hv[:, 1] - goz[1]) < 0.01)][:, 2].min()
        s.YM = [cene[1], agizY, goz[1], goz[1] + 0.072, s.ust]
        s.YE = [0.0056, 0.0565, 0.1165, 0.187, 0.2018]
        s.SX = [0.02 / agizX, 0.032 / goz[0]]
        s.az = (0.079 + 0.112) / (goz[2] - arka)
        s.bz = 0.079 - s.az * goz[2]
        s.h = h

    def ileri(s, P):
        y = parcaDogru(P[:, 1], s.YM, s.YE)
        sx = np.interp(y, [0.0565, 0.1165], s.SX)
        return np.stack([P[:, 0] * sx, y, P[:, 2] * s.az + s.bz], 1)

    def geri(s, Q):
        y = parcaDogru(Q[:, 1], s.YE, s.YM)
        sx = np.interp(Q[:, 1], [0.0565, 0.1165], s.SX)
        return np.stack([Q[:, 0] / sx, y, (Q[:, 2] - s.bz) / s.az], 1)

def yuzeyOrnek(V, T, adim):
    P, N = [], []
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]
    fn = np.cross(b - a, c - a)
    alan = np.linalg.norm(fn, axis=1)
    fn = fn / np.maximum(alan[:, None], 1e-12)
    vn = np.zeros_like(V)
    for k in range(3):
        np.add.at(vn, T[:, k], fn * alan[:, None])
    vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)
    n = np.maximum(1, np.ceil(np.sqrt(alan / 2) / adim)).astype(int)
    for k in np.unique(n):
        m = n == k
        u, v = np.meshgrid(np.arange(k + 1), np.arange(k + 1), indexing='ij')
        u, v = u.ravel(), v.ravel()
        q = u + v <= k
        u, v = u[q] / k, v[q] / k
        w = 1 - u - v
        P.append((a[m][:, None] * w[None, :, None] + b[m][:, None] * u[None, :, None] + c[m][:, None] * v[None, :, None]).reshape(-1, 3))
        nn = vn[T[m, 0]][:, None] * w[None, :, None] + vn[T[m, 1]][:, None] * u[None, :, None] + vn[T[m, 2]][:, None] * v[None, :, None]
        N.append(nn.reshape(-1, 3))
    P = np.concatenate(P); N = np.concatenate(N)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    return P, N

class Alan:
    def __init__(s, V, T):
        s.P, s.N = yuzeyOrnek(V, T, 0.0007)
        s.ag = cKDTree(s.P)

    def __call__(s, Q):
        d, i = s.ag.query(Q, k=1, workers=-1)
        sg = np.sign(np.einsum('ij,ij->i', Q - s.P[i], s.N[i]))
        sg[sg == 0] = 1
        return d * sg

TH = np.array([0.0, 0.35, 0.6, 0.75, 1.0, 1.15, 1.3, 1.45, 1.6, 2.1, 2.4, 2.8, np.pi])
YH = np.array([0.187, 0.186, 0.18, 0.168, 0.14, 0.112, 0.092, 0.08, 0.082, 0.084, 0.07, 0.05, 0.042])

def bolge(L):
    x, y, z = L[:, 0], L[:, 1], L[:, 2]
    th = np.abs(np.arctan2(x, z))
    s1 = (y - np.interp(th, TH, YH)) * 0.8
    s2 = (np.sqrt(((y - 0.098) / 0.03) ** 2 + ((z + 0.016) / 0.019) ** 2) - 1) * 0.045
    return np.minimum(s1, s2)

def sacSDF(st, P, D, kafa):
    L = kafa.ileri(P)
    d = D(P)
    s = bolge(L)
    t0, tu, te = sac.KAL[st]
    u = ss(s / 0.009)
    tk = sac.kalinlikSac(st, L)
    h = d - (te + (tk - te) * u)
    if st == 'kivircik':
        f = 2 * np.pi / 0.028
        h = h - 0.0045 * u * np.sin(f * L[:, 0]) * np.sin(f * L[:, 1] + 1.0) * np.sin(f * L[:, 2] + 2.0)
    h = np.maximum(h, -s)
    if st == 'yukari':
        q = sac.ev(sac.TEPE, L)
        k = 0.015
        hh = np.clip(0.5 + 0.5 * (q - h) / k, 0, 1)
        h = q + (h - q) * hh - k * hh * (1 - hh)
    h = np.maximum(h, -(d + 0.0035))
    return h

def sacTon(st, P, D, kafa):
    L = kafa.ileri(P)
    d = D(P)
    s = bolge(L)
    w = ss(s / 0.02) * ss((d - 0.0015) / 0.004)
    g = 0.5 + w * (0.055 * sac.gurultu(L * np.array([1.0, 0.55, 0.35]), 2 * np.pi / 0.022, 11) + 0.15 * ss((L[:, 1] - 0.13) / 0.08) - 0.04)
    return np.clip(g, 0.06, 0.97)

def mhAgirlik(M, adlar):
    nb = M['nb']
    w = np.zeros(nb)
    for b in adlar:
        for v, x in M['W'].get(b, []):
            if v < nb:
                w[v] += x
    return w

def eksenMesafe(V, a, b):
    d = b - a
    L = np.linalg.norm(d)
    d = d / L
    t = (V - a) @ d
    q = V - a - t[:, None] * d
    return t / L, q, np.linalg.norm(q, axis=1)

def tirnakSkor(V, M, P, Rw):
    N = np.full(len(V), 9.0)
    B, U = M['bas'], M['uc']
    for y, t in (('Sol', 'L'), ('Sag', 'R')):
        s = 1.0 if y == 'Sol' else -1.0
        for k in range(1, 6):
            bn = 'finger%d-3.%s' % (k, t)
            w = mhAgirlik(M, [bn])
            a, b = B[bn], U[bn]
            tt, q, r = eksenMesafe(V, a, b)
            if k == 1:
                n = Rw['basparmak3' + y] @ np.array([s * 0.45, 0.0, 0.9])
            else:
                Rf = Rw['%s3%s' % ([x for x, j in X.PARMAK_MH.items() if j == k][0], y)]
                n = Rf[:, 0] * s
            n = n - (n @ ((b - a) / np.linalg.norm(b - a))) * (b - a) / np.linalg.norm(b - a)
            n /= np.linalg.norm(n)
            mm = (w > 0.8) & (tt > 0.3) & (tt < 0.7)
            rr = np.median(r[mm]) if mm.any() else 0.006
            L = np.linalg.norm(b - a)
            g = np.maximum.reduce([(0.4 - tt) * L, 0.35 * rr - q @ n, (0.5 - w) * 0.02, (tt - 1.15) * L])
            N = np.minimum(N, g)
        for k in range(1, 6):
            son = 'toe1-2.%s' % t if k == 1 else 'toe%d-3.%s' % (k, t)
            w = mhAgirlik(M, [son])
            a, b = B[son], U[son]
            tt, q, r = eksenMesafe(V, a, b)
            L = np.linalg.norm(b - a)
            rr = np.median(r[(w > 0.8)]) if (w > 0.8).any() else 0.005
            g = np.maximum.reduce([(0.25 - tt) * L, 0.3 * rr - q[:, 1], (0.5 - w) * 0.02, (tt - 1.3) * L])
            N = np.minimum(N, g)
    return N

def skorlar(V, M, P, Rw, W, kafa):
    kolI = [i for i, a in enumerate(K.AD) if a.startswith(('koprucuk', 'kol', 'omuzBasi', 'on', 'el', 'basparmak', 'isaret', 'orta', 'yuzuk', 'serce'))]
    kol = W[:, kolI].sum(1)
    yb = V[:, 1] - P['boyun'][1]
    gBas = np.maximum(-(yb + 0.025), np.abs(V[:, 0]) - 0.13)
    Ky = V[:, 1] - P['kalca'][1]
    U = np.where((V[:, 0] >= 0)[:, None], (V - P['uySol']) @ Rw['uySol'], (V - P['uySag']) @ Rw['uySag'])
    SORT_UST, BANT, SORT_ALT = 0.068, 0.03, -0.2
    gS = np.maximum.reduce([Ky - SORT_UST, SORT_ALT - U[:, 1], (kol - 0.5) * 0.05, -gBas])
    gN = tirnakSkor(V, M, P, Rw)
    L = kafa.ileri(V - P['bas'])
    sB = bolge(L)
    Sk = np.full((len(V), len(ETIKET)), 9.0)
    Sk[:, 0] = -np.minimum.reduce([gBas, gS, gN])
    Sk[:, 1] = np.maximum(gBas, sB - KAFA_D)
    Sk[:, 2] = np.maximum(gBas, KAFA_D - sB)
    Sk[:, 3] = np.maximum(gS, Ky - (SORT_UST - BANT))
    Sk[:, 4] = np.maximum(gS, (SORT_UST - BANT) - Ky)
    Sk[:, 5] = gN
    return Sk

def uvlar(V, W, L, Y, kafa, hb):
    uv = np.zeros((len(V), 2))
    for ad, c in HUCRE.items():
        if ad in ETIKET:
            uv[L == ETIKET.index(ad)] = hucre(c)
    ib = ETIKET.index('bas')
    mb = L == ib
    Lb = kafa.ileri(V[mb] - hb)
    uv[mb, 0] = (np.arctan2(Lb[:, 0], Lb[:, 2]) / (2 * np.pi) + 0.5) % 1.0
    uv[mb, 1] = HV0 + MARJ + (HV1 - HV0 - 2 * MARJ) * np.clip((Lb[:, 1] - BV0) / (BV1 - BV0), 0, 1)
    V = list(V); W = list(W); L = list(L); uv = list(uv)
    ek = {}
    Y2 = []
    for tri in Y:
        if L[tri[0]] == ib:
            us = [uv[x][0] for x in tri]
            if max(us) - min(us) > 0.5:
                yeni = []
                for x in tri:
                    if uv[x][0] < 0.5:
                        if x not in ek:
                            V.append(V[x]); W.append(W[x]); L.append(ib)
                            uv.append(np.array([uv[x][0] + 1.0, uv[x][1]]))
                            ek[x] = len(V) - 1
                        yeni.append(ek[x])
                    else:
                        yeni.append(x)
                Y2.append(tuple(yeni)); continue
        Y2.append(tuple(tri))
    return np.array(V), np.array(W), np.array(L), np.array(uv), np.array(Y2, np.int64)

def yaricap(V, w, a, b, t0, t1, esik=0.6):
    tt, q, r = eksenMesafe(V, a, b)
    m = (w > esik) & (tt > t0) & (tt < t1)
    return float(np.percentile(r[m], 30)) if m.sum() > 10 else 0.01

def kesit(V, y, gen, mask):
    m = mask & (np.abs(V[:, 1] - y) < 0.006) & (np.abs(V[:, 0]) < gen)
    Q = V[m]
    return Q[:, 0].max(), Q[:, 2].min(), Q[:, 2].max()

def kapsuller(V, W, P, Rw, S, M):
    idx = {a: i for i, a in enumerate(K.AD)}
    def bw(*adlar):
        return W[:, [idx[a] for a in adlar]].sum(1)
    govde = bw('kalca', 'bel', 'sirt', 'gogus', 'koprucukSol', 'koprucukSag') > 0.5
    KP = []
    def yatay(ad, kemik, y, gen, kis=0.9):
        xm, z0, z1 = kesit(V, y, gen, govde)
        r = kis * (z1 - z0) / 2
        zc = (z0 + z1) / 2
        hx = max(0.0, kis * xm - r)
        KP.append([ad, kemik, [round(-hx, 4), round(y, 4), round(zc, 4)], [round(hx, 4), round(y, 4), round(zc, 4)], round(r, 4)])
    yatay('leğen', 'kalca', P['uySol'][1] + 0.02, 0.25)
    yatay('karın', 'bel', (P['bel'][1] + P['sirt'][1]) / 2 + 0.03, 0.2)
    yatay('göğüsAlt', 'sirt', P['sirt'][1] + 0.08, 0.2)
    yatay('göğüsÜst', 'gogus', P['gogus'][1] + 0.05, 0.17)
    by = bw('boyun') > 0.5
    a, b = P['boyun'] + np.array([0, -0.01, -0.012]), P['bas'] + np.array([0, -0.01, -0.03])
    rb = 0.92 * yaricap(V, bw('boyun'), a, b, 0.1, 0.9)
    KP.append(['boyun', 'boyun', [0, round(a[1], 4), round(a[2], 4)], [0, round(b[1], 4), round(b[2], 4)], round(rb, 4)])
    h = P['bas']
    Hv = V[(bw('bas') > 0.5)]
    kr = 0.9 * min(Hv[:, 0].max(), (Hv[:, 2].max() - Hv[:, 2].min()) / 2)
    kz = (Hv[:, 2].max() + Hv[:, 2].min()) / 2 - 0.02
    ust = Hv[:, 1].max()
    KP.append(['kafa', 'bas', [0, round(ust - kr - 0.06, 4), round(kz, 4)], [0, round(ust - kr - 0.005, 4), round(kz, 4)], round(kr, 4)])
    KP.append(['yüz', 'bas', [0, round(h[1] - 0.03, 4), round(h[2] + 0.06, 4)], [0, round(h[1] + 0.04, 4), round(h[2] + 0.07, 4)], 0.05])
    for y, s in K.YANLAR:
        def uzuv(ad, kemik, cocuk, t0, t1, kis=0.95, ekW=()):
            a, b = P[kemik], P[cocuk]
            L = np.linalg.norm(b - a)
            r = kis * yaricap(V, bw(kemik, *ekW), a, b, t0, t1)
            KP.append([ad + y, kemik, [0, round(-t0 * L, 4), 0], [0, round(-t1 * L, 4), 0], round(r, 4), 1])
        uzuv('pazu', 'kol' + y, 'on' + y, 0.22, 0.85, kis=0.9, ekW=('kolUst' + y,))
        uzuv('önKol', 'on' + y, 'el' + y, 0.17, 0.9, ekW=('onBurgu' + y,))
        el = np.array(S['ofset']['orta1' + y])
        Lh = -el[1]
        zi, zs = S['ofset']['isaret1' + y][2], S['ofset']['serce1' + y][2]
        for ad, z in (('el', zi - 0.012), ('elB', zs + 0.012)):
            KP.append([ad + y, 'el' + y, [0, round(-0.35 * Lh, 4), round(z, 4)], [0, round(-0.85 * Lh, 4), round(z, 4)], 0.018, 1])
        uzuv('uyluk', 'uy' + y, 'ba' + y, 0.3, 0.6, kis=0.9, ekW=('uyUst' + y,))
        a, b = P['uy' + y], P['ba' + y]
        L = np.linalg.norm(b - a)
        r = 0.9 * yaricap(V, bw('uy' + y, 'uyUst' + y), a, b, 0.6, 0.9)
        KP.append(['dizÜstü' + y, 'uy' + y, [0, round(-0.6 * L, 4), 0], [0, round(-0.88 * L, 4), 0.005], round(r, 4), 1])
        uzuv('baldır', 'ba' + y, 'ay' + y, 0.15, 0.8, kis=0.9)
        ay = P['ay' + y]
        Fv = V[bw('ay' + y, 'ayParmak' + y) > 0.5] - ay
        r = 0.033
        yy = Fv[:, 1].min() + r - 0.002
        xc = float(np.median(Fv[:, 0]))
        KP.append(['ayak' + y, 'ay' + y, [round(xc, 4), round(yy, 4), round(Fv[:, 2].min() + r, 4)], [round(xc, 4), round(yy, 4), round(Fv[:, 2].max() - r - 0.02, 4)], r, 1])
    PR = {}
    for y, t in (('Sol', 'L'), ('Sag', 'R')):
        for ad, k in list(X.PARMAK_MH.items()) + [('basparmak', 1)]:
            for i in (1, 2, 3):
                bn = 'finger%d-%d.%s' % (k, i, t)
                w = mhAgirlik(M, [bn])
                PR.setdefault(ad, {}).setdefault(i, []).append(0.85 * yaricap(V, w, M['bas'][bn], M['uc'][bn], 0.25, 0.75, 0.7))
    for y, s in K.YANLAR:
        for ad in ('isaret', 'orta', 'yuzuk', 'serce', 'basparmak'):
            for i in (1, 2, 3):
                KP.append(['parmak%d%s%s' % (i, ad, y), '%s%d%s' % (ad, i, y), None, i, round(float(np.mean(PR[ad][i])), 4), 2])
    return KP

def omuzYumusat(V, Y, W, P, R=0.12, IT=100, YUK=0.04):
    from scipy.sparse import coo_matrix
    _, gid = np.unique(np.round(V * 1e4).astype(np.int64), axis=0, return_inverse=True)
    gid = gid.ravel()
    ng = gid.max() + 1
    T = Y.reshape(-1, 3)
    e = gid[np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]])]
    e = np.concatenate([e, e[:, ::-1]])
    A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(ng, ng)).tocsr()
    A.data[:] = 1
    deg = np.asarray(A.sum(1)).ravel()
    cnt = np.bincount(gid)
    Wg = np.zeros((ng, W.shape[1])); np.add.at(Wg, gid, W); Wg /= cnt[:, None]
    Vg = np.zeros((ng, 3)); np.add.at(Vg, gid, V); Vg /= cnt[:, None]
    for y, s in K.YANLAR:
        g = P['kol' + y]
        agr = np.exp(-(np.linalg.norm(Vg - g, axis=1) / R) ** 2)
        agr *= np.clip((g[1] + YUK - Vg[:, 1]) / 0.03, 0, 1)
        agr *= Vg[:, 0] * s > 0
        zon = agr > 0.02
        for _ in range(IT):
            Ws = (A @ Wg) / deg[:, None]
            Wg = np.where(zon[:, None], Wg + agr[:, None] * (Ws - Wg), Wg)
    return Wg[gid]

def main():
    t0 = time.time()
    M = mhYukle.yukle(sys.argv[1])
    S, P, Rw = X.iskelet(M)
    nb = M['nb']
    v = M['V'][:nb]
    Fq = M['F']
    f = np.concatenate([Fq[:, [0, 1, 2]], Fq[:, [0, 2, 3]]]).astype(np.int64)
    W = X.agirliklar(M)
    kafa = Kafa(M, P)
    Sk = skorlar(v, M, P, Rw, W, kafa)
    V, Wb, L, Y = bol(v, f, W, Sk)
    V, Wb, L, UV, Y = uvlar(V, Wb, L, Y, kafa, P['bas'])
    print('etiket', {a: int((L == i).sum()) for i, a in enumerate(ETIKET)}, flush=True)
    N = normaller(V, Y)
    Wb = omuzYumusat(V, Y, Wb, P)
    o = np.argsort(-Wb, axis=1)[:, :4]
    ww = np.take_along_axis(Wb, o, 1)
    ww = ww / np.maximum(ww.sum(1, keepdims=True), 1e-9)
    q = np.floor(ww * 255 + 0.5).astype(np.int64)
    q[:, 0] += 255 - q.sum(1)
    q[ww < 1e-6] = 0
    q[:, 0] += 255 - q.sum(1)
    o[q == 0] = 0
    print('govde', len(V), len(Y), round(time.time() - t0, 1), flush=True)
    if len(V) > 65535:
        raise SystemExit('cok kose')
    govdeV = {'v': b64(np.round(V * 1e4).astype(np.int16)), 'n': b64(np.round(N * 127).astype(np.int8)), 't': b64(np.round(UV * 32768).astype(np.uint16)),
              'j': b64(o.astype(np.uint8)), 'a': b64(q.astype(np.uint8)), 'i': b64(Y.astype(np.uint16))}
    np.savez_compressed(sys.argv[3], V=V, Y=Y, L=L, UV=UV, W=Wb)
    hb = P['bas']
    kafaM = (v[:, 1] > P['boyun'][1] - 0.02) & (np.abs(v[:, 0]) < 0.14)
    ft = kafaM[f].all(1)
    D = Alan(v - hb, f[ft])
    print('alan', len(D.P), round(time.time() - t0, 1), flush=True)
    Hv = v[kafaM] - hb
    lo = Hv.min(0) - 0.03; hi = Hv.max(0) + 0.03
    lo[1] = max(lo[1], -0.06)
    saclar = {}
    for st, hedef in (('kisa', 2400), ('yukari', 2800), ('kivircik', 3600)):
        sv, sf = mc(lambda Q: sacSDF(st, Q, D, kafa), lo, hi, 0.0018)
        sv, sf = sadele(sv, sf, hedef)
        g = np.round(sacTon(st, sv, D, kafa) * 255).astype(np.uint8)
        saclar[st] = {'v': b64(np.round(sv * 1e4).astype(np.int16)), 'i': b64(sf.astype(np.uint16)), 'g': b64(g)}
        print('sac', st, len(sv), len(sf), round(time.time() - t0, 1), flush=True)
    NU, NV = 128, 64
    th = ((np.arange(NU) + 0.5) / NU - 0.5) * 2 * np.pi
    yv = BV0 + (np.arange(NV) + 0.5) / NV * (BV1 - BV0)
    YY, TT = np.meshgrid(yv, th, indexing='ij')
    yon = np.stack([np.sin(TT), np.zeros_like(TT), np.cos(TT)], -1).reshape(-1, 3)
    ts = np.arange(0.004, 0.16, 0.0005)
    Lk = np.stack([np.zeros(NU * NV), YY.reshape(-1), np.zeros(NU * NV)], -1)
    vur = np.full(NU * NV, np.nan)
    for t in ts:
        Lp = Lk + yon * t
        d = D(kafa.geri(Lp))
        yeni = np.isnan(vur) & (d > 0)
        vur[yeni] = t
    vur[np.isnan(vur)] = ts[-1]
    H = Lk + yon * vur[:, None]
    sc = bolge(H)
    sacCizgi = {'n': [NU, NV], 's': b64(np.clip(np.round((sc / 0.04 + 0.5) * 255), 0, 255).astype(np.uint8))}
    print('sacCizgi', round(time.time() - t0, 1), flush=True)
    S['kapsul'] = kapsuller(v, W, P, Rw, S, M)
    gr = 0.92 * M['goz']['Sol'][1]
    veri = {'iskelet': S, 'govde': govdeV, 'sac': saclar, 'sacCizgi': sacCizgi, 'bv': [BV0, BV1], 'hv': [HV0, HV1],
            'hucre': HUCRE, 'ofs': [0, 0, 0], 'goz': {'Sol': S['ofset']['gozSol'], 'Sag': S['ofset']['gozSag']}, 'gozR': round(float(gr), 5)}
    js = "window.INSAN = window.INSAN || {};\nINSAN.VERI = " + json.dumps(veri, separators=(',', ':'), ensure_ascii=False) + ";\n"
    open(sys.argv[2], 'w').write(js)
    print('yazildi', len(js), round(time.time() - t0, 1))

if __name__ == '__main__':
    main()
