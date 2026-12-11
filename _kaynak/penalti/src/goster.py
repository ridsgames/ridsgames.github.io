import sys, json
import numpy as np
import sdf, beden

GIR = sys.argv[1]
CIK = sys.argv[2]
z = np.load(GIR)
POZLAR = {'a': sdf.APOZ, 'dik': {'kolSol': (0.05, 0, 0.12), 'kolSag': (0.05, 0, -0.12), 'onSol': (-0.25, 0, 0), 'onSag': (-0.25, 0, 0)}}
sdf.ayarla(POZLAR[sys.argv[3] if len(sys.argv) > 3 else 'a'])
v, f = z['v'], z['f']
S = beden.sahne()
D = np.stack([sdf.degerlendir(S[a], v.astype(np.float64), None) for a in beden.BOLGE], 1)
r = D.argmin(1).astype(np.uint8)
RENK = np.array([[0.86, 0.64, 0.5], [0.8, 0.12, 0.14], [0.7, 0.1, 0.12], [0.95, 0.95, 0.95], [0.93, 0.93, 0.93], [0.82, 0.14, 0.16], [0.1, 0.1, 0.11]], np.float32)
c = RENK[r]
with open(CIK, 'wb') as o:
    o.write(np.array([len(v), len(f)], np.uint32).tobytes())
    o.write(v.astype(np.float32).tobytes())
    o.write(c.astype(np.float32).tobytes())
    o.write(f.astype(np.uint32).tobytes())
print('yazildi', len(v), len(f), np.bincount(r, minlength=7))
