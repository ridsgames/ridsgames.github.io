import sys
sys.path.insert(0, sys.argv[1])
import numpy as np
import sdf, beden
sdf.ayarla(sdf.APOZ)
O = sdf.F['bas'][1]
orj = sdf.Oy
def yuzey(K, y, x):
    t = np.linspace(0.0, 0.16, 3201)
    P = np.stack([np.full_like(t, x), np.full_like(t, y), t], 1)
    d = sdf.degerlendir(K, P + O)
    i = np.where(d < 0)[0]
    return None if len(i) == 0 else round(float(t[i.max()]) * 1000, 1)
K1 = beden.kafa()
sayac = [0]
def oyYok(a, b, k):
    sayac[0] += 1
    return a if sayac[0] == 1 else orj(a, b, k)
sdf.Oy = oyYok
beden.Oy = oyYok
K0 = beden.kafa()
sdf.Oy = orj; beden.Oy = orj
print('dikey x=32mm: y -> z oyuksuz / oyuklu')
for y in np.arange(0.09, 0.15, 0.004):
    print(round(y * 1000), yuzey(K0, y, 0.032), yuzey(K1, y, 0.032))
print('yatay y=116mm: x -> z oyuksuz / oyuklu')
for x in np.arange(0.0, 0.07, 0.004):
    print(round(x * 1000), yuzey(K0, 0.116, x), yuzey(K1, 0.116, x))
