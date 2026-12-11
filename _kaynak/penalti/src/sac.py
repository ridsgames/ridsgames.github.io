import numpy as np
import sdf
from sdf import Kure, Elips, Koni, Birles, Kes, Duzlem

KAFATASI = Birles([Elips(None, (0, 0.125, -0.012), (0.081, 0.094, 0.1)), (Elips(None, (0, 0.14, 0.04), (0.07, 0.06, 0.055)), 0.03)])
TEPE = Elips(None, (0, 0.198, 0.04), (0.052, 0.032, 0.045))

def ev(n, P):
    return sdf.degerlendir(n, np.asarray(P, np.float64), None).astype(np.float64)

def bolge(L):
    x, y, z = L[:, 0], L[:, 1], L[:, 2]
    s1 = (y - (0.03 + 0.795 * (z + 0.11))) / 1.278
    s2 = np.sqrt((y - 0.106) ** 2 + (z + 0.01) ** 2) - 0.042
    return np.minimum(s1, s2)

KAL = {'kisa': (0.008, 0.0015), 'yukari': (0.009, 0.0015), 'kivircik': (0.019, 0.002)}

def sacSDF(st, P):
    d = ev(KAFATASI, P)
    s = bolge(P)
    t0, te = KAL[st]
    u = np.clip(s / 0.02, 0, 1)
    u = u * u * (3 - 2 * u)
    h = d - (te + (t0 - te) * u)
    if st == 'kivircik':
        f = 2 * np.pi / 0.028
        h = h - 0.0045 * u * np.sin(f * P[:, 0]) * np.sin(f * P[:, 1] + 1.0) * np.sin(f * P[:, 2] + 2.0)
    h = np.maximum(h, -s)
    if st == 'yukari':
        q = ev(TEPE, P)
        k = 0.015
        hh = np.clip(0.5 + 0.5 * (q - h) / k, 0, 1)
        h = q + (h - q) * hh - k * hh * (1 - hh)
    return h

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
