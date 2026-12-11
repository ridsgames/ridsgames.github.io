import numpy as np
import sdf
from sdf import Kure, Elips, Koni, Birles, Kes, Oy, Duzlem

def ev(n, P):
    return sdf.degerlendir(n, np.asarray(P, np.float64), None).astype(np.float64)

def zincir(noktalar, r0, r1, k=0.0015):
    P = []
    n = len(noktalar) - 1
    for i in range(n):
        ra = r0 + (r1 - r0) * i / n
        rb = r0 + (r1 - r0) * (i + 1) / n
        P.append((Koni(None, tuple(noktalar[i]), tuple(noktalar[i + 1]), ra, rb), k))
    P[0] = P[0][0]
    return Birles(P)

def kulakYerel():
    yol = []
    for a in np.linspace(np.radians(35), np.radians(262), 11):
        yol.append((0.0016, 0.002 + 0.0262 * np.sin(a), -0.0025 + 0.0142 * np.cos(a)))
    kivrim = zincir(yol, 0.0031, 0.0036)
    kok = zincir([(0.0005, 0.004, 0.0095), (0.0012, 0.0115, 0.0105), yol[0]], 0.0026, 0.0031)
    yolA = [(0.0012, -0.014, -0.0075), (0.0016, -0.002, -0.0085), (0.0016, 0.01, -0.0065), (0.0012, 0.0175, -0.001)]
    karsi = zincir(yolA, 0.0024, 0.0021)
    yaprak = Elips(None, (0, 0.002, -0.002), (0.0029, 0.0265, 0.0145))
    lob = Elips(None, (0, -0.0215, -0.0035), (0.0034, 0.0085, 0.0075))
    tragus = Elips(None, (0.0024, -0.0045, 0.0112), (0.0026, 0.0042, 0.0028))
    baglanti = Elips(None, (-0.0065, 0.0, 0.0045), (0.0075, 0.021, 0.0095))
    g = Birles([yaprak, (kivrim, 0.002), (kok, 0.002), (karsi, 0.002), (lob, 0.003), (tragus, 0.002), (baglanti, 0.004)])
    canak = Elips(None, (0.0048, -0.0035, 0.0015), (0.0044, 0.0105, 0.0072))
    ust = Elips(None, (0.0042, 0.0125, -0.0015), (0.0032, 0.0072, 0.0062))
    g = Oy(g, Birles([canak, (ust, 0.002)]), 0.0018)
    return Kes(g, Duzlem(None, (-0.011, 0, 0), (-1, 0, 0)))

GAMA, BETA = np.radians(24), np.radians(14)
def kulakEksen():
    n = np.array([np.cos(GAMA), 0, np.sin(GAMA)])
    u = np.array([0, np.cos(BETA), -np.sin(BETA)])
    u = u - (u @ n) * n; u /= np.linalg.norm(u)
    w = np.cross(n, u)
    return np.stack([n, u, w], 1)

KULAK_C = np.array([0.0838, 0.103, -0.0215])
KULAK = kulakYerel()

def kulakSDF(P):
    M = kulakEksen()
    s = np.where(P[:, 0] >= 0, 1.0, -1.0)
    Q = P.copy(); Q[:, 0] = np.abs(Q[:, 0])
    L = (Q - KULAK_C) @ M
    return ev(KULAK, L)

def parmak(s, m, uz, r0, r1, egim, acik):
    d = np.array([0.0, -1.0, 0.0])
    p = np.array(m, float)
    yol = [p.copy()]
    t = 0.0
    for L, a in zip(uz, egim):
        t += a
        yon = np.array([-s * np.sin(t), -np.cos(t), 0.0])
        c, si = np.cos(acik), np.sin(acik)
        yon = np.array([yon[0], yon[1] * c, yon[1] * si])
        p = p + yon * L
        yol.append(p.copy())
    return zincir(yol, r0, r1, 0.0012)

def elDugum(s):
    P = []
    bilek = Koni(None, (0, 0.03, 0), (0, -0.014, 0.001), 0.0205, 0.0248, olcek=(0.8, 1, 1))
    avuc = Elips(None, (s * 0.002, -0.056, 0.0), (0.0132, 0.051, 0.041))
    tenar = Elips(None, (-s * 0.0065, -0.04, 0.021), (0.0122, 0.027, 0.016))
    hipo = Elips(None, (-s * 0.004, -0.06, -0.026), (0.0105, 0.033, 0.0125))
    eklem = Koni(None, (s * 0.001, -0.094, 0.028), (s * 0.001, -0.086, -0.029), 0.0092, 0.0086)
    P = [bilek, (avuc, 0.012), (tenar, 0.008), (hipo, 0.008), (eklem, 0.008)]
    F = [((s * 0.001, -0.093, 0.0272), (0.036, 0.022, 0.018), 0.0093, 0.0074, (0.16, 0.3, 0.14), -0.03),
         ((s * 0.001, -0.096, 0.0088), (0.04, 0.025, 0.019), 0.0096, 0.0076, (0.19, 0.34, 0.16), 0.0),
         ((s * 0.001, -0.093, -0.0098), (0.037, 0.023, 0.018), 0.009, 0.0071, (0.23, 0.38, 0.18), 0.025),
         ((s * 0.001, -0.086, -0.0265), (0.029, 0.018, 0.016), 0.0081, 0.0064, (0.28, 0.42, 0.2), 0.06)]
    for m, uz, r0, r1, eg, ac in F:
        P.append((parmak(s, m, uz, r0, r1, eg, ac), 0.007))
    bas = zincir([(-s * 0.009, -0.024, 0.021), (-s * 0.019, -0.05, 0.039), (-s * 0.027, -0.072, 0.046), (-s * 0.031, -0.091, 0.047)], 0.0118, 0.0083, 0.004)
    P.append((bas, 0.006))
    g = Birles(P)
    return Kes(g, Duzlem(None, (0, 0.03, 0), (0, 1, 0)))
