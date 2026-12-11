import numpy as np
import sdf
from sdf import Kure, Elips, Koni, Birles, Kes, Duzlem

KAFATASI = Birles([Elips(None, (0, 0.13, -0.012), (0.081, 0.089, 0.1)), (Elips(None, (0, 0.14, 0.04), (0.07, 0.06, 0.055)), 0.03)])
TEPE = Elips(None, (0, 0.198, 0.04), (0.052, 0.032, 0.045))

def ev(n, P):
    return sdf.degerlendir(n, np.asarray(P, np.float64), None).astype(np.float64)

TH = np.array([0.0, 0.35, 0.6, 0.75, 1.0, 1.25, 1.38, 1.5, 2.1, 2.4, 2.8, np.pi])
YH = np.array([0.187, 0.186, 0.18, 0.17, 0.15, 0.12, 0.092, 0.086, 0.084, 0.07, 0.05, 0.042])

def bolge(L):
    x, y, z = L[:, 0], L[:, 1], L[:, 2]
    th = np.abs(np.arctan2(x, z))
    s1 = (y - np.interp(th, TH, YH)) * 0.8
    s2 = (np.sqrt(((y - 0.104) / 0.04) ** 2 + ((z + 0.022) / 0.025) ** 2) - 1) * 0.025
    return np.minimum(s1, s2)

KAL = {'kisa': (0.005, 0.0052, -0.0045), 'yukari': (0.0055, 0.0055, -0.0045), 'kivircik': (0.016, 0.004, -0.004)}

def gurultu(P, f, tohum):
    R = np.random.RandomState(tohum)
    n = np.zeros(len(P))
    for i in range(6):
        d = R.normal(size=3); d /= np.linalg.norm(d)
        n += np.sin((P @ d) * f * (0.8 + 0.4 * R.rand()) + R.rand() * 6.283)
    return n / 6 ** 0.5

def ss(u):
    u = np.clip(u, 0, 1)
    return u * u * (3 - 2 * u)

def kalinlikSac(st, P):
    t0, tu, te = KAL[st]
    y, z = P[:, 1], P[:, 2]
    ust = ss((y - 0.12) / 0.08)
    on = ss((z + 0.01) / 0.07)
    t = t0 + tu * ust + 0.0025 * ust * on
    if st != 'kivircik':
        t = t + 0.0013 * gurultu(P, 2 * np.pi / 0.035, 7) * ust
    return t

def sacSDF(st, P):
    d = ev(KAFATASI, P)
    s = bolge(P)
    t0, tu, te = KAL[st]
    gen = 0.02
    u = ss(s / gen)
    tk = kalinlikSac(st, P)
    h = d - (te + (tk - te) * u)
    if st == 'kivircik':
        f = 2 * np.pi / 0.028
        h = h - 0.0045 * u * np.sin(f * P[:, 0]) * np.sin(f * P[:, 1] + 1.0) * np.sin(f * P[:, 2] + 2.0)
    h = np.maximum(h, -s)
    if st == 'yukari':
        q = ev(TEPE, P)
        k = 0.015
        hh = np.clip(0.5 + 0.5 * (q - h) / k, 0, 1)
        h = q + (h - q) * hh - k * hh * (1 - hh)
    h = np.maximum(h, -(d + 0.0035))
    return h

def sacTon(st, P):
    d = ev(KAFATASI, P)
    s = bolge(P)
    w = ss(s / 0.02) * ss((d - 0.0015) / 0.004)
    g = 0.5 + w * (0.055 * gurultu(P * np.array([1.0, 0.55, 0.35]), 2 * np.pi / 0.022, 11) + 0.15 * ss((P[:, 1] - 0.13) / 0.08) - 0.04)
    return np.clip(g, 0.06, 0.97)

def eldivenDugum(s):
    avuc = Elips(None, (0, -0.055, 0.004), (0.027, 0.062, 0.05))
    parmak = Elips(None, (-s * 0.006, -0.127, 0.006), (0.022, 0.06, 0.047), dondur=(0, 0, -s * 0.18))
    bas = Koni(None, (-s * 0.008, -0.022, 0.034), (-s * 0.024, -0.082, 0.058), 0.019, 0.016)
    bilek = Koni(None, (0, 0.05, 0), (0, -0.02, 0), 0.041, 0.044)
    g = Birles([avuc, (parmak, 0.012), (bas, 0.01), (bilek, 0.012)])
    return Kes(g, Duzlem(None, (0, 0.05, 0), (0, 1, 0)))

def eldivenSkor(s, P):
    gB = P[:, 1] + 0.008
    gP = np.minimum(-(P[:, 0] * s) - 0.012, -(P[:, 1] + 0.02))
    return np.stack([np.maximum(gB, gP), -gB, np.maximum(gB, -gP)], 1)
