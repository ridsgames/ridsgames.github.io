import sys
import numpy as np
import sdf, beden, sac

ETIKET = ['ten', 'kolAlt', 'bas', 'kafa', 'forma', 'kol', 'manset', 'yaka', 'sort', 'sortBant', 'corap', 'corapBant', 'krampon', 'taban', 'kSerit']
S = beden.sahne()
YAKA_R = 0.082
KAFA_D = 0.012
G = S['deriGrup']

def ev(node, P):
    return sdf.degerlendir(node, P.astype(np.float64), None).astype(np.float64)

def yerel(P, k):
    r, o = sdf.F[k]
    return (P - o) @ r

def taraf(P, a, b):
    sol = (P[:, 0] >= 0)[:, None]
    return np.where(sol, yerel(P, a), yerel(P, b))

def skorlar(P):
    P = P.astype(np.float64)
    d = {a: ev(S[a], P) for a in ['deri', 'formaGovde', 'kol', 'yaka', 'sort', 'corap', 'krampon']}
    g = {a: ev(G[a], P) for a in ['govde', 'kafa', 'kolSol', 'kolSag', 'bacakSol', 'bacakSag']}
    yb = yerel(P, 'boyun')
    gBas = np.maximum(-(yb[:, 1] + 0.06), np.abs(P[:, 0]) - 0.16)
    gArm = np.minimum(g['kolSol'], g['kolSag']) - np.minimum.reduce([g['govde'], g['kafa'], g['bacakSol'], g['bacakSag']])
    E = taraf(P, 'elSol', 'elSag')
    gK = np.maximum(gArm, -(E[:, 1] + 0.012))
    K = taraf(P, 'kolSol', 'kolSag')
    gM = K[:, 1] + 0.163
    U = taraf(P, 'uySol', 'uySag')
    gSB = U[:, 1] + 0.203
    B = taraf(P, 'baSol', 'baSag')
    gCB = -(B[:, 1] + 0.105)
    A = taraf(P, 'aySol', 'aySag')
    gT = A[:, 1] + 0.064
    s = np.where(P[:, 0] >= 0, 1.0, -1.0)
    xo = A[:, 0] * s
    bant = np.abs(0.55 * (A[:, 1] + 0.028) - 0.3 * (A[:, 2] - 0.03)) - 0.0085
    gS = np.maximum(np.maximum(bant, 0.018 - xo), np.abs(A[:, 2] - 0.035) - 0.07)
    Sk = np.full((len(P), len(ETIKET)), 9.0)
    dd = d['deri']
    Sk[:, 0] = np.maximum(dd, -np.minimum(gK, gBas))
    Sk[:, 1] = np.maximum(dd, gK)
    sB = sac.bolge(yerel(P, 'bas'))
    Sk[:, 2] = np.maximum(np.maximum(dd, gBas), sB - KAFA_D)
    Sk[:, 3] = np.maximum(np.maximum(dd, gBas), KAFA_D - sB)
    ry = np.sqrt(P[:, 0] ** 2 + ((P[:, 2] + 0.008) / 0.92) ** 2) - YAKA_R
    Sk[:, 4] = np.maximum(d['formaGovde'], -ry)
    Sk[:, 5] = np.maximum(d['kol'], -gM)
    Sk[:, 6] = np.maximum(d['kol'], gM)
    Sk[:, 7] = np.maximum(d['formaGovde'], ry)
    Sk[:, 8] = np.maximum(d['sort'], -gSB)
    Sk[:, 9] = np.maximum(d['sort'], gSB)
    Sk[:, 10] = np.maximum(d['corap'], -gCB)
    Sk[:, 11] = np.maximum(d['corap'], gCB)
    kr = d['krampon']
    Sk[:, 12] = np.maximum(kr, -np.minimum(gT, gS))
    Sk[:, 13] = np.maximum(kr, gT)
    Sk[:, 14] = np.maximum(np.maximum(kr, gS), -gT)
    return Sk

def bol(v, f, W, Sk=None):
    if Sk is None:
        Sk = skorlar(v)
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
            ma, mb, mc = orta(t, a), orta(t, b), orta(t, c)
            Y += [(i, ab_a, ma), (i, ma, ca_a), (j, bc_b, mb), (j, mb, ab_b), (k, ca_c, mc), (k, mc, bc_c)]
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

M = 3.0 / 512

def hucre(c):
    return ((c % 16 + 0.5) / 16, (c // 16 + 0.5) / 16)

HUCRE = {'ten': 0, 'kolAlt': 1, 'kafa': 2, 'kol': 3, 'manset': 4, 'yaka': 5, 'sort': 6, 'sortBant': 7, 'corap': 8, 'corapBant': 9,
         'krampon': 10, 'taban': 11, 'kSerit': 12, 'eldiven': 13, 'eldivenBant': 14, 'eldivenIc': 15, 'sac': 16, 'gozBeyaz': 17, 'gozIris': 18}
FY0, FY1 = 0.98, 1.54
BV0, BV1 = -0.075, 0.21
JV0, JV1 = 0.38, 0.995
HV0, HV1 = 0.125, 0.375

def uvlar(V, W, L, Y):
    n = len(V)
    uv = np.zeros((n, 2))
    for ad, c in HUCRE.items():
        if ad in ETIKET:
            uv[L == ETIKET.index(ad)] = hucre(c)
    mf = L == ETIKET.index('forma')
    uv[mf, 0] = (np.arctan2(V[mf, 0], V[mf, 2]) / (2 * np.pi)) % 1.0
    uv[mf, 1] = JV0 + M + (JV1 - JV0 - 2 * M) * np.clip((V[mf, 1] - FY0) / (FY1 - FY0), 0, 1)
    mb = L == ETIKET.index('bas')
    Lb = yerel(V[mb], 'bas')
    uv[mb, 0] = (np.arctan2(Lb[:, 0], Lb[:, 2]) / (2 * np.pi) + 0.5) % 1.0
    uv[mb, 1] = HV0 + M + (HV1 - HV0 - 2 * M) * np.clip((Lb[:, 1] - BV0) / (BV1 - BV0), 0, 1)
    V = list(V); W = list(W); L = list(L); uv = list(uv)
    ek = {}
    Y2 = []
    ib, if_ = ETIKET.index('bas'), ETIKET.index('forma')
    for tri in Y:
        lab = L[tri[0]]
        if lab in (ib, if_):
            us = [uv[x][0] for x in tri]
            if max(us) - min(us) > 0.5:
                yeni = []
                for x in tri:
                    if uv[x][0] < 0.5:
                        key = (x, lab)
                        if key not in ek:
                            V.append(V[x]); W.append(W[x]); L.append(lab)
                            uv.append(np.array([uv[x][0] + 1.0, uv[x][1]]))
                            ek[key] = len(V) - 1
                        yeni.append(ek[key])
                    else:
                        yeni.append(x)
                Y2.append(tuple(yeni)); continue
        Y2.append(tuple(tri))
    return np.array(V), np.array(W), np.array(L), np.array(uv), np.array(Y2, np.int64)
