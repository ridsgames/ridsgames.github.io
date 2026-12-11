import sys, time
import numpy as np
import sdf
sdf.ayarla(sdf.APOZ)
import bolge

z = np.load(sys.argv[1])
v, f, w = z['v'].astype(np.float64), z['f'].astype(np.int64), z['w'].astype(np.float64)
t0 = time.time()
V, W, L, Y = bolge.bol(v, f, w)
V, W, L, UV, Y = bolge.uvlar(V, W, L, Y)
print('bol', len(v), len(f), '->', len(V), len(Y), round(time.time() - t0, 1), 's')
print(dict(zip(bolge.ETIKET, np.bincount(L, minlength=len(bolge.ETIKET)))))
np.savez(sys.argv[2], v=V, w=W, l=L, uv=UV, f=Y)
RENK = np.array([[0.86, 0.64, 0.5], [0.95, 0.75, 0.6], [0.9, 0.7, 0.55], [0.35, 0.22, 0.12], [0.8, 0.12, 0.14], [0.2, 0.3, 0.8], [0.95, 0.9, 0.2],
                 [0.1, 0.8, 0.3], [0.95, 0.95, 0.95], [0.1, 0.1, 0.1], [0.85, 0.15, 0.6], [0.2, 0.9, 0.9], [0.12, 0.12, 0.14], [0.9, 0.9, 0.9], [0.95, 0.5, 0.1]], np.float32)
c = RENK[L]
with open(sys.argv[3], 'wb') as o:
    o.write(np.array([len(V), len(Y)], np.uint32).tobytes())
    o.write(V.astype(np.float32).tobytes())
    o.write(c.astype(np.float32).tobytes())
    o.write(Y.astype(np.uint32).tobytes())
