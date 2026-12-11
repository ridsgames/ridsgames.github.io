import sys
sys.path.insert(0, sys.argv[1])
import numpy as np
import sdf, beden
sdf.ayarla(sdf.APOZ)
O = sdf.F['bas'][1]
K = beden.kafa()
N = beden.boyun()
def en(y):
    x = np.linspace(0, 0.1, 401); z = np.linspace(-0.13, 0.13, 261)
    X, Z = np.meshgrid(x, z)
    P = np.stack([X.ravel(), np.full(X.size, y), Z.ravel()], 1)
    d = sdf.degerlendir(K, P + O)
    m = d < 0
    if not m.any(): return 0, 0, 0
    Pm = P[m]
    on = Pm[Pm[:, 2] > 0.02]
    return 2000 * Pm[:, 0].max(), (2000 * on[:, 0].max() if len(on) else 0), 1000 * Pm[:, 2].max()
for y in np.arange(0.0, 0.2, 0.01):
    a, b, c = en(y)
    print('y %3d  en %5.1f  on-en %5.1f  onz %5.1f' % (round(y * 1000), a, b, c))
