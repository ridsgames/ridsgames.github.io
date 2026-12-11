import sys, time, base64, json
import numpy as np
import sdf
sdf.ayarla(sdf.APOZ)
import bolge, sac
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
for st, hedef in (('kisa', 900), ('yukari', 1100), ('kivircik', 1600)):
    sv, sf = mc(lambda P: sac.sacSDF(st, P), (-0.12, -0.02, -0.15), (0.12, 0.275, 0.17), 0.002)
    n0 = len(sf)
    sv, sf = sadele(sv, sf, hedef)
    saclar[st] = {'v': b64(np.round(sv * 1e4).astype(np.int16)), 'i': b64(sf.astype(np.uint16))}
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

kemik = [[ad, ([k[0] for k in sdf.KEMIKLER].index(u) if u else -1), list(of)] for ad, u, of in sdf.KEMIKLER]
veri = {'kemik': kemik, 'apoz': {k: list(v) for k, v in sdf.APOZ.items()}, 'govde': govde, 'sac': saclar, 'eldiven': eldiven,
        'hucre': bolge.HUCRE}
js = "'use strict';\nwindow.PN = window.PN || {};\nPN.GOVDE = " + json.dumps(veri, separators=(',', ':')) + ";\n"
open(sys.argv[2], 'w').write(js)
print('yazildi', len(js), round(time.time() - t0, 1))
