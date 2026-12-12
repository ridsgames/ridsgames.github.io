import sys, time
import numpy as np
import multiprocessing as mp
from skimage.measure import marching_cubes
import govde, sdf

H = float(sys.argv[1])
CIKTI = sys.argv[2]
LO = np.array([float(x) for x in sys.argv[3].split(',')]) if len(sys.argv) > 3 else np.array([-0.75, -0.015, -0.23])
HI = np.array([float(x) for x in sys.argv[4].split(',')]) if len(sys.argv) > 4 else np.array([0.75, 1.845, 0.31])
B = 16
KOK = govde.deri(govde.gruplar())
n = np.ceil((HI - LO) / H / B).astype(int) * B
O = LO.copy()
XS = [O[i] + np.arange(n[i]) * H for i in range(3)]

def blok(ijk):
    i, j, k = ijk
    xs = XS[0][i * B:(i + 1) * B]; ys = XS[1][j * B:(j + 1) * B]; zs = XS[2][k * B:(k + 1) * B]
    P = np.stack(np.meshgrid(xs, ys, zs, indexing='ij'), -1).reshape(-1, 3)
    bb = (np.array([xs[0], ys[0], zs[0]]), np.array([xs[-1], ys[-1], zs[-1]]))
    return ijk, sdf.degerlendir(KOK, P, bb).reshape(B, B, B)

def main():
    t0 = time.time()
    bx, by, bz = n // B
    C = np.stack(np.meshgrid(np.arange(bx), np.arange(by), np.arange(bz), indexing='ij'), -1).reshape(-1, 3)
    M = O + (C * B + (B - 1) / 2) * H
    dk = sdf.degerlendir(KOK, M, None)
    esik = 1.5 * np.sqrt(3) * (B - 1) / 2 * H + 0.012
    aktif = np.abs(dk) < esik
    print('grid', n, 'aktif', aktif.sum(), '/', len(C), flush=True)
    V = np.empty(tuple(n), np.float32)
    for c, d in zip(C[~aktif], dk[~aktif]):
        i, j, k = c
        V[i * B:(i + 1) * B, j * B:(j + 1) * B, k * B:(k + 1) * B] = sdf.BUYUK if d > 0 else -sdf.BUYUK
    isler = [tuple(c) for c in C[aktif]]
    with mp.get_context('fork').Pool(4) as havuz:
        for (i, j, k), d in havuz.imap_unordered(blok, isler, chunksize=8):
            V[i * B:(i + 1) * B, j * B:(j + 1) * B, k * B:(k + 1) * B] = d
    print('alan', round(time.time() - t0, 1), flush=True)
    v, f, nn, _ = marching_cubes(V, 0.0, spacing=(H, H, H))
    v = v + O
    print('mc', len(v), len(f), round(time.time() - t0, 1), flush=True)
    np.savez_compressed(CIKTI, v=v.astype(np.float32), f=f.astype(np.int32))

if __name__ == '__main__':
    main()
