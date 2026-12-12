import sys, time, base64, json
import numpy as np
import govde
import sdf, sac, uzuv
import iskelet as K
import veriJs
from skimage.measure import marching_cubes
import pymeshlab as ml

OFS = np.array([0.0, -0.055, 0.02])
ETIKET = ['ten', 'bas', 'kafa', 'sort', 'sortBant', 'tirnak']
HUCRE = {'ten': 0, 'kafa': 2, 'sort': 6, 'sortBant': 7, 'tirnak': 8, 'sac': 16, 'gozBeyaz': 17, 'gozIris': 18}
KAFA_D = 0.012
BV0, BV1 = -0.075, 0.21
HV0, HV1 = 0.125, 0.375
M = 3.0 / 512
SORT_UST, BANT, SORT_ALT = 0.035, 0.03, -0.19

def b64(a):
    return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()

def ev(node, P):
    return sdf.degerlendir(node, P.astype(np.float64), None).astype(np.float64)

def yerel(P, k):
    r, o = sdf.F[k]
    return (P - o) @ r

def taraf(P, a, b):
    sol = (P[:, 0] >= 0)[:, None]
    return np.where(sol, yerel(P, a), yerel(P, b))

def segMesafe(L, a, b, olcek):
    a, b = np.array(a, float), np.array(b, float)
    d = b - a
    t = np.clip(((L - a) @ d) / (d @ d), 0, 1)
    q = (L - a - t[:, None] * d) / np.array(olcek)
    return np.linalg.norm(q, axis=1), t

def tirnak(P):
    N = np.full(len(P), 9.0)
    for y, s in K.YANLAR:
        for ad, m, uz, r in K.PARMAK:
            L = yerel(P, ad + '3' + y)
            d, t = segMesafe(L, (0, 0, 0), (0, -uz[2] + r[3], 0), (0.88, 1, 1))
            g = np.maximum.reduce([d - (r[2] + 0.003), 0.3 * r[2] - s * L[:, 0], L[:, 1] + 0.42 * uz[2]])
            N = np.minimum(N, g)
        _, _, d3 = K.basYon(s)
        L = yerel(P, 'basparmak3' + y)
        uz = K.BAS_UZ[2] - K.BAS_R[3]
        d, t = segMesafe(L, (0, 0, 0), d3 * uz, (1, 1, 1))
        n = np.array([s * 0.45, 0.0, 0.9]); n = n - (n @ d3) * d3; n /= np.linalg.norm(n)
        g = np.maximum.reduce([d - (K.BAS_R[2] + 0.003), 0.3 * K.BAS_R[2] - L @ n, (0.45 - t) * uz])
        N = np.minimum(N, g)
        L = yerel(P, 'ayParmak' + y)
        for i, (a, b, r0, r1) in enumerate(govde.AYAK_PARMAK(s)):
            if i % 2 == 0:
                continue
            d, t = segMesafe(L, a, b, (1, 0.85, 1))
            a, b = np.array(a), np.array(b)
            ay = a[1] + t * (b[1] - a[1])
            boy = np.linalg.norm(b - a)
            g = np.maximum.reduce([d - (r1 + 0.003), 0.3 * r1 - (L[:, 1] - ay), (0.3 - t) * boy])
            N = np.minimum(N, g)
    return N

def skorlar(P, G):
    P = P.astype(np.float64)
    g = {a: ev(G[a], P) for a in G}
    yb = yerel(P, 'boyun')
    gBas = np.maximum(-(yb[:, 1] + 0.06), np.abs(P[:, 0]) - 0.16)
    kolD = np.minimum(g['kolSol'], g['kolSag']) - np.minimum.reduce([g['govde'], g['bacakSol'], g['bacakSag']])
    Ky = yerel(P, 'kalca')[:, 1]
    U = taraf(P, 'uySol', 'uySag')
    gS = np.maximum.reduce([Ky - SORT_UST, SORT_ALT - U[:, 1], -kolD, -gBas])
    gN = tirnak(P)
    sB = sac.bolge(yerel(P, 'bas'))
    Sk = np.full((len(P), len(ETIKET)), 9.0)
    Sk[:, 0] = -np.minimum.reduce([gBas, gS, gN])
    Sk[:, 1] = np.maximum(gBas, sB - KAFA_D)
    Sk[:, 2] = np.maximum(gBas, KAFA_D - sB)
    Sk[:, 3] = np.maximum(gS, Ky - (SORT_UST - BANT))
    Sk[:, 4] = np.maximum(gS, (SORT_UST - BANT) - Ky)
    Sk[:, 5] = gN
    return Sk

def bol(v, f, W, Sk):
    L = Sk.argmin(1)
    V = [p for p in v]; WW = [w for w in W]; LL = list(L)
    kenar = {}
    def nokta(i, j, a, b):
        key = (min(i, j), max(i, j), a)
        if key in kenar:
            return kenar[key]
        k0 = (min(i, j), max(i, j), b)
        fi = Sk[i, a] - Sk[i, b]; fj = Sk[j, a] - Sk[j, b]
        den = fi - fj
        t = 0.5 if abs(den) < 1e-12 else fi / den
        t = min(0.95, max(0.05, t))
        p = v[i] + t * (v[j] - v[i]); w = W[i] + t * (W[j] - W[i])
        V.append(p); WW.append(w); LL.append(a); kenar[key] = len(V) - 1
        if k0 not in kenar:
            V.append(p); WW.append(w); LL.append(b); kenar[k0] = len(V) - 1
        return kenar[key]
    def orta(tri, a):
        key = ('m', tri, a)
        if key in kenar:
            return kenar[key]
        i, j, k = f[tri]
        V.append((v[i] + v[j] + v[k]) / 3); WW.append((W[i] + W[j] + W[k]) / 3); LL.append(a)
        kenar[key] = len(V) - 1
        return kenar[key]
    Y = []
    for t, (i, j, k) in enumerate(f):
        a, b, c = L[i], L[j], L[k]
        if a == b == c:
            Y.append((i, j, k)); continue
        if a != b and b != c and a != c:
            ab_a, ab_b = nokta(i, j, a, b), nokta(j, i, b, a)
            bc_b, bc_c = nokta(j, k, b, c), nokta(k, j, c, b)
            ca_c, ca_a = nokta(k, i, c, a), nokta(i, k, a, c)
            ma, mb, mc_ = orta(t, a), orta(t, b), orta(t, c)
            Y += [(i, ab_a, ma), (i, ma, ca_a), (j, bc_b, mb), (j, mb, ab_b), (k, ca_c, mc_), (k, mc_, bc_c)]
            continue
        if a == b:
            o, p, q = k, i, j
        elif b == c:
            o, p, q = i, j, k
        else:
            o, p, q = j, k, i
        lo, lp = L[o], L[p]
        p1o, p1p = nokta(o, p, lo, lp), nokta(p, o, lp, lo)
        p2o, p2p = nokta(o, q, lo, lp), nokta(q, o, lp, lo)
        Y += [(o, p1o, p2o), (p1p, p, q), (p1p, q, p2p)]
    return np.array(V), np.array(WW), np.array(LL), np.array(Y, np.int64)

def hucre(c):
    return ((c % 16 + 0.5) / 16, (c // 16 + 0.5) / 16)

def uvlar(V, W, L, Y):
    uv = np.zeros((len(V), 2))
    for ad, c in HUCRE.items():
        if ad in ETIKET:
            uv[L == ETIKET.index(ad)] = hucre(c)
    ib = ETIKET.index('bas')
    mb = L == ib
    Lb = yerel(V[mb], 'bas')
    uv[mb, 0] = (np.arctan2(Lb[:, 0], Lb[:, 2]) / (2 * np.pi) + 0.5) % 1.0
    uv[mb, 1] = HV0 + M + (HV1 - HV0 - 2 * M) * np.clip((Lb[:, 1] - BV0) / (BV1 - BV0), 0, 1)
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

def normaller(V, Y):
    n = np.zeros_like(V)
    a, b, c = V[Y[:, 0]], V[Y[:, 1]], V[Y[:, 2]]
    fn = np.cross(b - a, c - a)
    for k in range(3):
        np.add.at(n, Y[:, k], fn)
    q = np.round(V * 1e5).astype(np.int64)
    _, inv = np.unique(q, axis=0, return_inverse=True)
    inv = inv.ravel()
    t = np.zeros((inv.max() + 1, 3))
    np.add.at(t, inv, n)
    n = t[inv]
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)

def ss(u):
    u = np.clip(u, 0, 1)
    return u * u * (3 - 2 * u)

def ceneAgirlik(V, W):
    ib, ic = K.AD.index('bas'), K.AD.index('cene')
    F0 = K.cerceve()
    Rb, ob = F0['bas']
    L = (V - ob) @ Rb
    A = np.array([0.043, 0.012]); B = np.array([0.0015, 0.116])
    d = B - A
    n = np.array([-d[1], d[0]]); n /= np.linalg.norm(n)
    if (np.array([-0.03, 0.1]) - A) @ n < 0:
        n = -n
    yz = L[:, 1:3]
    h = (yz - A) @ n
    ax = np.abs(L[:, 0])
    on = ss((L[:, 2] - 0.085) / 0.02) * (1 - ss((ax - 0.018) / 0.012))
    gen = 0.0009 * on + 0.012 * (1 - on)
    f = ss(h / (2 * gen) + 0.5)
    f *= ss((L[:, 2] + 0.01) / 0.035)
    f *= ss((L[:, 1] + 0.1) / 0.035)
    wc = W[:, ib] * f
    W = W.copy()
    W[:, ib] -= wc
    W[:, ic] += wc
    return W

def sadele(v, f, hedef):
    ms = ml.MeshSet()
    ms.add_mesh(ml.Mesh(vertex_matrix=v.astype(np.float64), face_matrix=f.astype(np.int32)))
    ms.meshing_decimation_quadric_edge_collapse(targetfacenum=hedef, qualitythr=0.6, preservenormal=True, optimalplacement=True, planarquadric=True, autoclean=True)
    m = ms.current_mesh()
    return m.vertex_matrix(), m.face_matrix().astype(np.int64)

def mc(fn, lo, hi, h):
    lo, hi = np.array(lo, float), np.array(hi, float)
    n = np.ceil((hi - lo) / h).astype(int) + 1
    xs = [lo[i] + np.arange(n[i]) * h for i in range(3)]
    P = np.stack(np.meshgrid(*xs, indexing='ij'), -1).reshape(-1, 3)
    d = fn(P).reshape(n)
    v, f, _, _ = marching_cubes(d, 0.0, spacing=(h, h, h))
    return v + lo, f

def main():
    t0 = time.time()
    z = np.load(sys.argv[1])
    v, f, w = z['v'].astype(np.float64), z['f'].astype(np.int64), z['w'].astype(np.float64)
    w = w / np.maximum(w.sum(1, keepdims=True), 1e-9)
    w = ceneAgirlik(v, w)
    G = govde.gruplar()
    Sk = skorlar(v, G)
    V, W, L, Y = bol(v, f, w, Sk)
    V, W, L, UV, Y = uvlar(V, W, L, Y)
    print('etiket', {a: int((L == i).sum()) for i, a in enumerate(ETIKET)}, flush=True)
    N = normaller(V, Y)
    o = np.argsort(-W, axis=1)[:, :4]
    ww = np.take_along_axis(W, o, 1)
    ww = ww / np.maximum(ww.sum(1, keepdims=True), 1e-9)
    q = np.floor(ww * 255 + 0.5).astype(np.int64)
    q[:, 0] += 255 - q.sum(1)
    q[ww < 1e-6] = 0
    q[:, 0] += 255 - q.sum(1)
    o[q == 0] = 0
    print('govde', len(V), len(Y), 'agirlik hata', np.abs(q.sum(1) - 255).max(), round(time.time() - t0, 1), flush=True)
    if len(V) > 65535:
        raise SystemExit('cok kose')
    govdeV = {'v': b64(np.round(V * 1e4).astype(np.int16)), 'n': b64(np.round(N * 127).astype(np.int8)), 't': b64(np.round(UV * 32768).astype(np.uint16)),
              'j': b64(o.astype(np.uint8)), 'a': b64(q.astype(np.uint8)), 'i': b64(Y.astype(np.uint16))}
    np.savez_compressed(sys.argv[3], V=V, Y=Y, L=L, UV=UV, W=W)
    saclar = {}
    for st, hedef in (('kisa', 2400), ('yukari', 2800), ('kivircik', 3600)):
        sv, sf = mc(lambda P: sac.sacSDF(st, P), (-0.12, -0.02, -0.15), (0.12, 0.275, 0.17), 0.0018)
        sv, sf = sadele(sv, sf, hedef)
        g = np.round(sac.sacTon(st, sv) * 255).astype(np.uint8)
        saclar[st] = {'v': b64(np.round((sv + OFS) * 1e4).astype(np.int16)), 'i': b64(sf.astype(np.uint16)), 'g': b64(g)}
        print('sac', st, len(sv), len(sf), round(time.time() - t0, 1), flush=True)
    kv, kf = mc(uzuv.kulakSDF, (0.055, 0.06, -0.06), (0.115, 0.15, 0.02), 0.0007)
    kv, kf = sadele(kv, kf, 700)
    KV = np.concatenate([kv, kv * np.array([-1.0, 1.0, 1.0])]) + OFS
    KF = np.concatenate([kf, kf[:, ::-1] + len(kv)])
    kulak = {'v': b64(np.round(KV * 1e4).astype(np.int16)), 'i': b64(KF.astype(np.uint16))}
    print('kulak', len(KV), len(KF), flush=True)
    KOK = govde.deri(G)
    NU, NV = 128, 64
    rb, ob = sdf.F['bas']
    th = ((np.arange(NU) + 0.5) / NU - 0.5) * 2 * np.pi
    yv = BV0 + (np.arange(NV) + 0.5) / NV * (BV1 - BV0)
    YY, TT = np.meshgrid(yv, th, indexing='ij')
    yon = np.stack([np.sin(TT), np.zeros_like(TT), np.cos(TT)], -1).reshape(-1, 3)
    ts = np.arange(0.004, 0.14, 0.0005)
    Lk = np.stack([np.zeros(NU * NV), YY.reshape(-1), np.zeros(NU * NV)], -1)
    vur = np.full(NU * NV, np.nan)
    for t in ts:
        Lp = Lk + yon * t
        d = sdf.degerlendir(KOK, Lp @ rb.T + ob)
        yeni = np.isnan(vur) & (d > 0)
        vur[yeni] = t
    vur[np.isnan(vur)] = ts[-1]
    H = Lk + yon * vur[:, None]
    sc = sac.bolge(H)
    sacCizgi = {'n': [NU, NV], 's': b64(np.clip(np.round((sc / 0.04 + 0.5) * 255), 0, 255).astype(np.uint8))}
    print('sacCizgi', round(time.time() - t0, 1), flush=True)
    veri = {'iskelet': veriJs.veri(), 'govde': govdeV, 'sac': saclar, 'kulak': kulak, 'sacCizgi': sacCizgi, 'bv': [BV0, BV1], 'hv': [HV0, HV1],
            'hucre': HUCRE, 'ofs': list(OFS), 'goz': {'Sol': list(K.OF['gozSol']), 'Sag': list(K.OF['gozSag'])}}
    js = "window.INSAN = window.INSAN || {};\nINSAN.VERI = " + json.dumps(veri, separators=(',', ':')) + ";\n"
    open(sys.argv[2], 'w').write(js)
    print('yazildi', len(js), round(time.time() - t0, 1))

if __name__ == '__main__':
    main()
