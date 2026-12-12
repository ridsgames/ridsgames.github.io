import sys, os
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'penalti', 'src'))
import numpy as np
import sdf
import iskelet as I

BAS_SDF = np.array([0, 1.575, 0.0])
BOYUN_SDF = np.array([0, 1.47, -0.012])

def kur(poz=None):
    F = I.cerceve(poz)
    rb, ob = F['bas']
    F['basSDF'] = (rb, ob + rb @ (BAS_SDF - I.cerceve({})['bas'][1]))
    rn, on = F['boyun']
    F['boyunSDF'] = (rn, on + rn @ (BOYUN_SDF - I.cerceve({})['boyun'][1]))
    G = dict(F)
    G['bas'] = F['basSDF']
    G['boyun'] = F['boyunSDF']
    sdf.F = G
    return F

kur()
import beden
from sdf import Kure, Elips, Koni, Birles, Kes, Oy, Duzlem

def yan(s):
    return 'Sol' if s > 0 else 'Sag'

def parmakDugum(ad, y, uz, r):
    P = []
    b = [ad + '1' + y, ad + '2' + y, ad + '3' + y]
    for i in range(3):
        P.append(Koni(b[i], (0, 0.004 if i == 0 else 0, 0), (0, -uz[i] + (r[3] if i == 2 else 0), 0), r[i], r[i + 1], olcek=(0.88, 1, 1)))
    return Birles(P)

def basparmakDugum(s, y):
    d1, d2, d3 = I.basYon(s)
    b = ['basparmak1' + y, 'basparmak2' + y, 'basparmak3' + y]
    L, R = I.BAS_UZ, I.BAS_R
    P = [Koni(b[0], tuple(d1 * 0.006), tuple(d1 * L[0]), R[0], R[1])]
    P.append(Koni(b[1], (0, 0, 0), tuple(d2 * L[1]), R[1], R[2]))
    P.append(Koni(b[2], (0, 0, 0), tuple(d3 * (L[2] - R[3])), R[2], R[3]))
    pal = I.birim(np.cross(np.cross(d1, (-s, 0, 0)), d1))
    tenar = Elips(b[0], tuple(d1 * 0.018 + pal * 0.005 + np.array([0, 0, -0.008])), (0.0115, 0.024, 0.0125))
    P.append((tenar, 0.012))
    return Birles(P)

def elDugum(s):
    y = yan(s)
    el = 'el' + y
    bilek = Koni(el, (0, 0.03, 0), (0, -0.014, 0.001), 0.0205, 0.0248, olcek=(0.8, 1, 1))
    avuc = Elips(el, (s * 0.0015, -0.054, 0.0), (0.0132, 0.05, 0.041))
    hipo = Elips(el, (-s * 0.004, -0.06, -0.026), (0.0105, 0.033, 0.0125))
    eklem = Koni(el, (s * 0.001, -0.092, 0.026), (s * 0.001, -0.084, -0.026), 0.0092, 0.0084)
    P = [bilek, (avuc, 0.012), (hipo, 0.008), (eklem, 0.008)]
    for ad, m, uz, r in I.PARMAK:
        P.append((parmakDugum(ad, y, uz, r), 0.006))
    P.append((basparmakDugum(s, y), 0.008))
    return Birles(P)

BUYUK_PARMAK = (((-0.027, -0.006, -0.012), (-0.029, -0.011, 0.028), 0.0128, 0.0118), ((-0.029, -0.011, 0.028), (-0.03, -0.0135, 0.05), 0.0118, 0.0108))
KUCUK_PARMAK = [((-0.0055, -0.009, 0.0), 0.0086, (0.0, 0.004, 0.024), (0.0, -0.011, 0.014)),
                ((0.0105, -0.01, -0.009), 0.0081, (0.001, 0.0035, 0.022), (0.0, -0.009, 0.013)),
                ((0.0255, -0.0105, -0.019), 0.0076, (0.002, 0.003, 0.019), (0.0, -0.008, 0.012)),
                ((0.0395, -0.011, -0.031), 0.0071, (0.003, 0.0025, 0.016), (0.0, -0.0075, 0.011))]

def AYAK_PARMAK(s):
    T = []
    for a, b, r0, r1 in BUYUK_PARMAK:
        T.append(((s * a[0], a[1], a[2]), (s * b[0], b[1], b[2]), r0, r1))
    for m, r, d1, d2 in KUCUK_PARMAK:
        p0 = np.array((s * m[0], m[1], m[2]))
        p1 = p0 + np.array((s * d1[0], d1[1], d1[2]))
        p2 = p1 + np.array((s * d2[0], d2[1], d2[2]))
        T.append((tuple(p0), tuple(p1), r, r * 0.97))
        T.append((tuple(p1), tuple(p2), r * 0.97, r * 0.9))
    return T

def ayakDugum(s):
    y = yan(s)
    ay, pa = 'ay' + y, 'ayParmak' + y
    topuk = Elips(ay, (s * 0.002, -0.06, -0.036), (0.029, 0.026, 0.036))
    P = [topuk]
    P.append((Elips(ay, (s * 0.024, -0.071, 0.05), (0.022, 0.0145, 0.085)), 0.02))
    P.append((Elips(ay, (-s * 0.004, -0.045, 0.035), (0.033, 0.03, 0.07)), 0.022))
    P.append((Elips(ay, (-s * 0.022, -0.052, 0.075), (0.018, 0.02, 0.062)), 0.016))
    P.append((Elips(ay, (s * 0.002, -0.068, 0.124), (0.046, 0.017, 0.03)), 0.022))
    P.append((Elips(ay, (-s * 0.004, -0.06, 0.108), (0.043, 0.018, 0.04)), 0.018))
    P.append((Kure(ay, (-s * 0.022, 0.006, 0.004), 0.0082), 0.022))
    P.append((Kure(ay, (s * 0.023, -0.008, -0.01), 0.0076), 0.024))
    P.append((Koni(ay, (0, 0.11, -0.03), (s * 0.002, -0.056, -0.05), 0.012, 0.016, olcek=(1.15, 1, 1)), 0.024))
    T = AYAK_PARMAK(s)
    tp = [(Koni(pa, a, b, r0, r1, olcek=(1, 0.86, 1)), 0.0025) for a, b, r0, r1 in T[:2]]
    P.append((Birles([tp[0][0], tp[1]]), 0.012))
    for i in range(4):
        a1, b1, r0, r1 = T[2 + 2 * i]
        a2, b2, r2, r3 = T[3 + 2 * i]
        k = Birles([Koni(pa, a1, b1, r0, r1, olcek=(1, 0.88, 1)), (Koni(pa, a2, b2, r2, r3, olcek=(1, 0.88, 1)), 0.003)])
        P.append((k, 0.0035))
    return Birles(P)

def gruplar():
    import anatomi as A
    G = {'govde': Birles([A.govde(), (A.boyun(), 0.03)]), 'kafa': beden.kafa()}
    for s in (1, -1):
        y = yan(s)
        G['kol' + y] = Birles(A.ustKol(s) + A.altKol(s) + [(elDugum(s), 0.012)])
        G['bacak' + y] = Birles([Birles(A.bacak(s)), (ayakDugum(s), 0.02)])
    return G

def deri(G):
    return Birles([G['govde'], (G['kafa'], 0.02), (G['kolSol'], 0.03), (G['kolSag'], 0.03), (G['bacakSol'], 0.03), (G['bacakSag'], 0.03)])
