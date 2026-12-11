import sys, time, base64, json
import numpy as np
import sdf
sdf.ayarla(sdf.APOZ)
import bolge, sac, uzuv
from skimage.measure import marching_cubes
import pymeshlab as ml

def b64(a):
    return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()

def normaller(V, Y):
    n = np.zeros_like(V)
    a, b, c = V[Y[:, 0]], V[Y[:, 1]], V[Y[:, 2]]
    fn = np.cross(b - a, c - a)
    for k in range(3):
        np.add.at(n, Y[:, k], fn)
    q = np.round(V * 1e5).astype(np.int64)
    _, inv = np.unique(q, axis=0, return_inverse=True)
    inv = inv.ravel()
    t = np.zeros((inv.max() + 1, 3))
    np.add.at(t, inv, n)
    n = t[inv]
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)

def sadele(v, f, hedef):
    ms = ml.MeshSet()
    ms.add_mesh(ml.Mesh(vertex_matrix=v.astype(np.float64), face_matrix=f.astype(np.int32)))
    ms.meshing_decimation_quadric_edge_collapse(targetfacenum=hedef, qualitythr=0.6, preservenormal=True, optimalplacement=True, planarquadric=True, autoclean=True)
    m = ms.current_mesh()
    return m.vertex_matrix(), m.face_matrix().astype(np.int64)

def mc(fn, lo, hi, h):
    lo, hi = np.array(lo, float), np.array(hi, float)
    n = np.ceil((hi - lo) / h).astype(int) + 1
    xs = [lo[i] + np.arange(n[i]) * h for i in range(3)]
    P = np.stack(np.meshgrid(*xs, indexing='ij'), -1).reshape(-1, 3)
    d = fn(P).reshape(n)
    v, f, _, _ = marching_cubes(d, 0.0, spacing=(h, h, h))
    return v + lo, f

t0 = time.time()
z = np.load(sys.argv[1])
v, f, w = z['v'].astype(np.float64), z['f'].astype(np.int64), z['w'].astype(np.float64)
V, W, L, Y = bolge.bol(v, f, w)
V, W, L, UV, Y = bolge.uvlar(V, W, L, Y)
N = normaller(V, Y)
o = np.argsort(-W, axis=1)[:, :4]
ww = np.take_along_axis(W, o, 1)
ww = ww / np.maximum(ww.sum(1, keepdims=True), 1e-9)
q = np.floor(ww * 255 + 0.5).astype(np.int64)
q[:, 0] += 255 - q.sum(1)
q[ww < 1e-6] = 0
q[:, 0] += 255 - q.sum(1)
o[q == 0] = 0
print('govde', len(V), len(Y), 'agirlik max hata', np.abs(q.sum(1) - 255).max(), round(time.time() - t0, 1), flush=True)

govde = {
    'v': b64(np.round(V * 1e4).astype(np.int16)),
    't': b64(np.round(UV * 32768).astype(np.uint16)),
    'j': b64(o.astype(np.uint8)),
    'a': b64(q.astype(np.uint8)),
    'i': b64(Y.astype(np.uint16)),
}

saclar = {}
for st, hedef in (('kisa', 2000), ('yukari', 2400), ('kivircik', 3200)):
    sv, sf = mc(lambda P: sac.sacSDF(st, P), (-0.12, -0.02, -0.15), (0.12, 0.275, 0.17), 0.002)
    n0 = len(sf)
    sv, sf = sadele(sv, sf, hedef)
    g = np.round(sac.sacTon(st, sv) * 255).astype(np.uint8)
    saclar[st] = {'v': b64(np.round(sv * 1e4).astype(np.int16)), 'i': b64(sf.astype(np.uint16)), 'g': b64(g)}
    print('sac', st, n0, '->', len(sv), len(sf), round(time.time() - t0, 1), flush=True)

eldiven = {}
for ad, s in (('elSol', 1), ('elSag', -1)):
    dg = sac.eldivenDugum(s)
    ev, ef = mc(lambda P: sac.ev(dg, P), (-0.08, -0.21, -0.075), (0.08, 0.07, 0.11), 0.0015)
    ev, ef = sadele(ev, ef, 700)
    Sk = sac.eldivenSkor(s, ev)
    EV, _, EL, EY = bolge.bol(ev, ef, np.zeros((len(ev), 1)), Sk)
    c = np.array([bolge.HUCRE[x] for x in ('eldiven', 'eldivenBant', 'eldivenIc')])[EL]
    eldiven[ad] = {'v': b64(np.round(EV * 1e4).astype(np.int16)), 'c': b64(c.astype(np.uint8)), 'i': b64(EY.astype(np.uint16))}
    print('eldiven', ad, len(EV), len(EY), np.bincount(EL, minlength=3), flush=True)

kv, kf = mc(uzuv.kulakSDF, (0.055, 0.06, -0.06), (0.115, 0.15, 0.02), 0.0008)
kv, kf = sadele(kv, kf, 460)
KV = np.concatenate([kv, kv * np.array([-1.0, 1.0, 1.0])])
KF = np.concatenate([kf, kf[:, ::-1] + len(kv)])
kulak = {'v': b64(np.round(KV * 1e4).astype(np.int16)), 'i': b64(KF.astype(np.uint16))}
print('kulak', len(KV), len(KF), round(time.time() - t0, 1), flush=True)

eller = {}
for ad, s in (('elSol', 1), ('elSag', -1)):
    dg = uzuv.elDugum(s)
    ev_, ef_ = mc(lambda P: uzuv.ev(dg, P), (-0.045, -0.19, -0.05), (0.045, 0.035, 0.07), 0.001)
    ev_, ef_ = sadele(ev_, ef_, 1100)
    eller[ad] = {'v': b64(np.round(ev_ * 1e4).astype(np.int16)), 'i': b64(ef_.astype(np.uint16))}
    print('el', ad, len(ev_), len(ef_), round(time.time() - t0, 1), flush=True)

NU, NV = 128, 64
rb, ob = sdf.F['bas']
th = ((np.arange(NU) + 0.5) / NU - 0.5) * 2 * np.pi
yv = bolge.BV0 + (np.arange(NV) + 0.5) / NV * (bolge.BV1 - bolge.BV0)
YY, TT = np.meshgrid(yv, th, indexing='ij')
yon = np.stack([np.sin(TT), np.zeros_like(TT), np.cos(TT)], -1).reshape(-1, 3)
ts = np.arange(0.004, 0.14, 0.0005)
Lk = np.stack([np.zeros(NU * NV), YY.reshape(-1), np.zeros(NU * NV)], -1)
vur = np.full(NU * NV, np.nan)
for t in ts:
    L = Lk + yon * t
    d = sdf.degerlendir(bolge.S['deri'], L @ rb.T + ob)
    yeni = np.isnan(vur) & (d > 0)
    vur[yeni] = t
vur[np.isnan(vur)] = ts[-1]
H = Lk + yon * vur[:, None]
sc = sac.bolge(H)
for st in ('kisa', 'yukari', 'kivircik'):
    ort = sac.sacSDF(st, H) < 0
    print('kapsama', st, 'acik en buyuk s', round(float(np.max(np.where(~ort & (sc > 0), sc, -1))), 4), flush=True)
sacCizgi = {'n': [NU, NV], 's': b64(np.clip(np.round((sc / 0.04 + 0.5) * 255), 0, 255).astype(np.uint8))}
print('sacCizgi', round(time.time() - t0, 1), flush=True)

kemik = [[ad, ([k[0] for k in sdf.KEMIKLER].index(u) if u else -1), list(of)] for ad, u, of in sdf.KEMIKLER]
veri = {'kemik': kemik, 'apoz': {k: list(v) for k, v in sdf.APOZ.items()}, 'govde': govde, 'sac': saclar, 'eldiven': eldiven, 'kulak': kulak, 'el': eller, 'sacCizgi': sacCizgi, 'kafaD': bolge.KAFA_D, 'bv': [bolge.BV0, bolge.BV1],
        'hucre': bolge.HUCRE}
js = "'use strict';\nwindow.PN = window.PN || {};\nPN.GOVDE = " + json.dumps(veri, separators=(',', ':')) + ";\n"
open(sys.argv[2], 'w').write(js)
print('yazildi', len(js), round(time.time() - t0, 1))
