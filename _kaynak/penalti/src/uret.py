import sys, time, os
import numpy as np
import multiprocessing as mp
from skimage.measure import marching_cubes
import sdf, beden

H = float(sys.argv[1]) if len(sys.argv) > 1 else 0.003
CIKTI = sys.argv[2] if len(sys.argv) > 2 else '../out/ham.npz'
B = 16
POZLAR = {'a': sdf.APOZ, 'dik': {'kolSol': (0.05, 0, 0.12), 'kolSag': (0.05, 0, -0.12), 'onSol': (-0.25, 0, 0), 'onSag': (-0.25, 0, 0)}}
sdf.ayarla(POZLAR[sys.argv[3] if len(sys.argv) > 3 else 'a'])
S = beden.sahne()
KOK = beden.butun(S)

LO = np.array([-0.74, -0.015, -0.23])
HI = np.array([0.74, 1.845, 0.31])
nx = int(np.ceil((HI[0] - LO[0]) / H / (2 * B))) * 2 * B
ny = int(np.ceil((HI[1] - LO[1]) / H / B)) * B
nz = int(np.ceil((HI[2] - LO[2]) / H / B)) * B
X0 = -(nx - 1) / 2 * H
O = np.array([X0, LO[1], LO[2]])

def eksen(i, n):
    return O[i] + np.arange(n) * H

XS, YS, ZS = eksen(0, nx), eksen(1, ny), eksen(2, nz)

def blok(ijk):
    i, j, k = ijk
    xs = XS[i * B:(i + 1) * B]; ys = YS[j * B:(j + 1) * B]; zs = ZS[k * B:(k + 1) * B]
    P = np.stack(np.meshgrid(xs, ys, zs, indexing='ij'), -1).reshape(-1, 3)
    bb = (np.array([xs[0], ys[0], zs[0]]), np.array([xs[-1], ys[-1], zs[-1]]))
    return ijk, sdf.degerlendir(KOK, P, bb).reshape(B, B, B)

def main():
    t0 = time.time()
    bx, by, bz = nx // B, ny // B, nz // B
    C = np.stack(np.meshgrid(np.arange(bx), np.arange(by), np.arange(bz), indexing='ij'), -1).reshape(-1, 3)
    M = O + (C * B + (B - 1) / 2) * H
    dk = sdf.degerlendir(KOK, M, None)
    esik = 1.5 * np.sqrt(3) * (B - 1) / 2 * H + 0.012
    aktif = np.abs(dk) < esik
    print('grid', nx, ny, nz, 'bloklar', len(C), 'aktif', aktif.sum(), 'kaba', round(time.time() - t0, 1), flush=True)
    V = np.empty((nx, ny, nz), np.float32)
    for c, d in zip(C[~aktif], dk[~aktif]):
        i, j, k = c
        V[i * B:(i + 1) * B, j * B:(j + 1) * B, k * B:(k + 1) * B] = sdf.BUYUK if d > 0 else -sdf.BUYUK
    isler = [tuple(c) for c in C[aktif]]
    with mp.get_context('fork').Pool(4) as havuz:
        for (i, j, k), d in havuz.imap_unordered(blok, isler, chunksize=8):
            V[i * B:(i + 1) * B, j * B:(j + 1) * B, k * B:(k + 1) * B] = d
    print('alan', round(time.time() - t0, 1), flush=True)
    v, f, n, _ = marching_cubes(V, 0.0, spacing=(H, H, H))
    v = v + O
    print('mc', len(v), len(f), round(time.time() - t0, 1), flush=True)
    np.savez_compressed(CIKTI, v=v.astype(np.float32), f=f.astype(np.int32), n=n.astype(np.float32))
    print('bitti', round(time.time() - t0, 1), flush=True)

if __name__ == '__main__':
    main()
