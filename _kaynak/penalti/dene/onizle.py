import sys, time
sys.path.insert(0, sys.argv[1])
import numpy as np
import sdf
sdf.ayarla(sdf.APOZ)
import beden, sac, uzuv
from skimage.measure import marching_cubes

def mc(fn, lo, hi, h):
    lo, hi = np.array(lo, float), np.array(hi, float)
    n = np.ceil((hi - lo) / h).astype(int) + 1
    xs = [lo[i] + np.arange(n[i]) * h for i in range(3)]
    P = np.stack(np.meshgrid(*xs, indexing='ij'), -1).reshape(-1, 3)
    d = np.empty(len(P))
    for i in range(0, len(P), 400000):
        d[i:i + 400000] = fn(P[i:i + 400000])
    v, f, _, _ = marching_cubes(d.reshape(n), 0.0, spacing=(h, h, h))
    return v + lo, f

def yaz(parcalar, yol):
    V, C, F = [], [], []
    o = 0
    for v, f, c in parcalar:
        V.append(v); C.append(np.tile(np.array(c, np.float32), (len(v), 1))); F.append(f + o); o += len(v)
    V = np.concatenate(V).astype(np.float32); C = np.concatenate(C).astype(np.float32); F = np.concatenate(F).astype(np.uint32)
    with open(yol, 'wb') as fh:
        fh.write(np.array([len(V), len(F)], np.uint32).tobytes()); fh.write(V.tobytes()); fh.write(C.tobytes()); fh.write(F.tobytes())

t0 = time.time()
mod = sys.argv[2]
B = np.array([0, 1.575, 0])
TEN, SAC, BEYAZ = (0.86, 0.66, 0.52), (0.28, 0.18, 0.11), (0.9, 0.88, 0.85)
if mod == 'kafa':
    S = beden.sahne()
    deri = S['deri']
    h = 0.0015
    v, f = mc(lambda P: sdf.degerlendir(deri, P + B), (-0.105, -0.05, -0.13), (0.105, 0.235, 0.135), h)
    par = [(v, f, TEN)]
    print('deri', len(f), round(time.time() - t0, 1), flush=True)
    st = sys.argv[3] if len(sys.argv) > 3 else 'kisa'
    if st != 'yok':
        sv, sf = mc(lambda P: sac.sacSDF(st, P), (-0.12, -0.02, -0.15), (0.12, 0.275, 0.17), 0.0015)
        par.append((sv, sf, SAC))
        print('sac', len(sf), round(time.time() - t0, 1), flush=True)
    kv, kf = mc(uzuv.kulakSDF, (0.055, 0.06, -0.06), (0.115, 0.15, 0.02), 0.0007)
    par.append((kv, kf, TEN))
    kv2 = kv * np.array([-1, 1, 1]); par.append((kv2, kf[:, ::-1], TEN))
    print('kulak', len(kf), round(time.time() - t0, 1), flush=True)
    for s in (1, -1):
        c = np.array([s * 0.032, 0.116, 0.0715])
        gv, gf = mc(lambda P: np.linalg.norm(P - c, axis=1) - 0.0125, c - 0.014, c + 0.014, 0.001)
        par.append((gv, gf, BEYAZ))
        ci = c + np.array([0, 0, 0.0106])
        iv, i_f = mc(lambda P: np.linalg.norm((P - ci) / np.array([1, 1, 0.45]), axis=1) * 0.45 - 0.0066 * 0.45, ci - 0.008, ci + 0.008, 0.0005)
        par.append((iv, i_f, (0.18, 0.11, 0.08)))
    out = [(v + B, f, c) for v, f, c in par]
    yaz(out, sys.argv[4] if len(sys.argv) > 4 else 'kafa.bin')
else:
    par = []
    for s, dx in ((1, 0.06), (-1, -0.06)):
        dg = uzuv.elDugum(s)
        v, f = mc(lambda P: uzuv.ev(dg, P), (-0.045, -0.2, -0.05), (0.045, 0.035, 0.075), 0.001)
        par.append((v + np.array([dx, 1.0, 0]), f, TEN))
        print('el', s, len(f), round(time.time() - t0, 1), flush=True)
    yaz(par, sys.argv[4] if len(sys.argv) > 4 else 'el.bin')
print('bitti', round(time.time() - t0, 1))
