import sys
sys.path.insert(0, sys.argv[1])
import numpy as np
import sdf
sdf.ayarla(sdf.APOZ)
import beden, uzuv
S = beden.sahne()
deri = S['deri']
r, o = sdf.F['elSol']
dg = uzuv.elDugum(1)
def yaricap(fn, y, phi):
    d = np.array([np.cos(phi), 0, np.sin(phi)])
    ts = np.linspace(0.002, 0.06, 400)
    L = np.array([0, y, 0]) + ts[:, None] * d
    v = fn(L)
    k = np.where(v > 0)[0]
    return ts[k[0]] if len(k) else np.nan
fb = lambda L: sdf.degerlendir(deri, L @ r.T + o)
fe = lambda L: uzuv.ev(dg, L)
for y in [0.06, 0.04, 0.03, 0.02, 0.01, 0.0, -0.01, -0.02, -0.03]:
    row = []
    for a in range(0, 360, 45):
        p = np.radians(a)
        row.append('%5.1f/%5.1f' % (yaricap(fb, y, p) * 1000, yaricap(fe, y, p) * 1000))
    print('%6.3f' % y, ' '.join(row))
