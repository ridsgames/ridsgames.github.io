import numpy as np
from scipy.spatial.transform import Rotation as R
import iskelet as K

PARMAK_MH = {'isaret': 2, 'orta': 3, 'yuzuk': 4, 'serce': 5}

def birim(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)

def cerceve(asagi, zRef):
    y = -birim(asagi)
    z = np.asarray(zRef, float) - (np.asarray(zRef, float) @ y) * y
    z = birim(z)
    x = np.cross(y, z)
    return np.stack([x, y, z], 1)

def cerceveX(asagi, xRef):
    y = -birim(asagi)
    x = np.asarray(xRef, float) - (np.asarray(xRef, float) @ y) * y
    x = birim(x)
    z = np.cross(x, y)
    return np.stack([x, y, z], 1)

def burgu(Rm):
    q = R.from_matrix(Rm).as_quat()
    p, w = q[1], q[3]
    if w < 0:
        p, w = -p, -w
    return 2 * np.arctan2(p, w)

def Ry(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])

def konumlar(M):
    B = M['bas']
    P = {'kalca': B['spine05'], 'bel': B['spine04'], 'sirt': B['spine02'], 'gogus': B['spine01'],
         'boyun': B['neck01'], 'bas': B['head'], 'cene': B['jaw'], 'gozSol': B['eye.L'], 'gozSag': B['eye.R']}
    for y, t in (('Sol', 'L'), ('Sag', 'R')):
        P['koprucuk' + y] = B['clavicle.' + t]
        for a in ('kol', 'omuzBasi', 'kolUst'):
            P[a + y] = B['upperarm01.' + t]
        P['on' + y] = B['lowerarm01.' + t]
        P['onBurgu' + y] = B['lowerarm02.' + t]
        P['el' + y] = B['wrist.' + t]
        for i in (1, 2, 3):
            P['basparmak%d%s' % (i, y)] = B['finger1-%d.%s' % (i, t)]
            for ad, k in PARMAK_MH.items():
                P['%s%d%s' % (ad, i, y)] = B['finger%d-%d.%s' % (k, i, t)]
        P['uy' + y] = B['upperleg01.' + t]
        P['uyUst' + y] = B['upperleg01.' + t]
        P['ba' + y] = B['lowerleg01.' + t]
        P['ay' + y] = B['foot.' + t]
        P['ayParmak' + y] = np.mean([B['toe%d-1.%s' % (k, t)] for k in range(1, 6)], 0)
    return P

def uclar(M):
    U = M['uc']
    T = {'bas': U['head']}
    for y, t in (('Sol', 'L'), ('Sag', 'R')):
        T['basparmak3' + y] = U['finger1-3.' + t]
        for ad, k in PARMAK_MH.items():
            T[ad + '3' + y] = U['finger%d-3.%s' % (k, t)]
        T['ayParmak' + y] = U['toe2-3.' + t] * 0.5 + U['toe3-3.' + t] * 0.5
    return T

def uclu(a, b):
    a = a / np.linalg.norm(a)
    n = np.cross(a, b); n /= np.linalg.norm(n)
    return np.stack([a, n, np.cross(a, n)], 1)

def dunyaDonus(P, T):
    I = np.eye(3)
    Rw = {a: I for a in K.AD}
    for y, s in K.YANLAR:
        u = P['on' + y] - P['kol' + y]
        f = P['el' + y] - P['on' + y]
        Rk = cerceve(u, f)
        Rw['kol' + y] = Rk; Rw['omuzBasi' + y] = Rk; Rw['kolUst' + y] = Rk
        Ro = cerceveX(f, Rk[:, 0])
        Rw['on' + y] = Ro
        h = P['orta1' + y] - P['el' + y]
        Re = cerceve(h, P['isaret1' + y] - P['serce1' + y])
        tau = burgu(Ro.T @ Re)
        Rw['onBurgu' + y] = Ro @ Ry(tau / 2)
        Rw['el' + y] = Re
        for ad in PARMAK_MH:
            zr = Re[:, 2]
            for i in (1, 2, 3):
                a = P['%s%d%s' % (ad, i, y)]
                b = P['%s%d%s' % (ad, i + 1, y)] if i < 3 else T[ad + '3' + y]
                Rf = cerceve(b - a, zr)
                Rw['%s%d%s' % (ad, i, y)] = Rf
                zr = Rf[:, 2]
        d1m = Re.T @ (P['basparmak2' + y] - P['basparmak1' + y])
        d3m = Re.T @ (T['basparmak3' + y] - P['basparmak3' + y])
        Cb = uclu(d1m, d3m) @ uclu(np.array([-0.232 * s, -0.843, 0.485]), np.array([-0.202 * s, -0.958, 0.202])).T
        for i in (1, 2, 3):
            Rw['basparmak%d%s' % (i, y)] = Re @ Cb
        Ru = cerceve(P['ba' + y] - P['uy' + y], (0, 0, 1))
        Rw['uy' + y] = Ru; Rw['uyUst' + y] = Ru
        Rw['ba' + y] = cerceve(P['ay' + y] - P['ba' + y], Ru[:, 2])
    return Rw

def iskelet(M):
    P = konumlar(M)
    T = uclar(M)
    Rw = dunyaDonus(P, T)
    kemik, ofset, bag = [], {}, {}
    idx = {a: i for i, a in enumerate(K.AD)}
    for ad, ust, _ in K.KEMIK:
        if ust is None:
            o = P[ad]
            q = Rw[ad]
        else:
            o = Rw[ust].T @ (P[ad] - P[ust])
            q = Rw[ust].T @ Rw[ad]
        o = [round(float(x), 6) for x in o]
        ofset[ad] = o
        kemik.append([ad, -1 if ust is None else idx[ust], o])
        qq = R.from_matrix(q).as_quat()
        if np.abs(qq[:3]).max() > 1e-7:
            bag[ad] = [round(float(x), 7) for x in qq]
    uc = {a: [round(float(x), 6) for x in Rw[a].T @ (T[a] - P[a])] for a in T}
    return {'kemik': kemik, 'ofset': ofset, 'uc': uc, 'bag': bag}, P, Rw

def esle(b):
    m = b.rsplit('.', 1)
    yan = {'L': 'Sol', 'R': 'Sag'}.get(m[1]) if len(m) == 2 else None
    k = m[0]
    if yan:
        if k.startswith('finger'):
            f, j = k[6:].split('-')
            f, j = int(f), int(j)
            if f == 1:
                return 'basparmak%d%s' % (j, yan)
            return '%s%d%s' % ([a for a, n in PARMAK_MH.items() if n == f][0], j, yan)
        tablo = {'metacarpal1': 'el', 'metacarpal2': 'el', 'metacarpal3': 'el', 'metacarpal4': 'el', 'wrist': 'el',
                 'lowerarm02': 'onBurgu', 'lowerarm01': 'on', 'upperarm02': 'kol', 'upperarm01': 'kolUst',
                 'shoulder01': 'omuzBasi', 'clavicle': 'koprucuk', 'foot': 'ay', 'lowerleg01': 'ba', 'lowerleg02': 'ba',
                 'upperleg02': 'uy', 'upperleg01': 'uyUst'}
        if k in ('pelvis', 'breast'):
            return 'kalca' if k == 'pelvis' else 'gogus'
        if k.startswith('toe'):
            return 'ayParmak' + yan
        if k in tablo:
            return tablo[k] + yan
        return None
    tablo = {'root': 'kalca', 'spine05': 'kalca', 'spine04': 'bel', 'spine03': 'bel', 'spine02': 'sirt', 'spine01': 'gogus',
             'neck01': 'boyun', 'neck02': 'boyun', 'neck03': 'boyun', 'head': 'bas', 'jaw': 'cene'}
    return tablo.get(k)

def kemikEsle(M):
    E = {}
    for b in M['kemik']:
        x = b
        while x is not None:
            e = esle(x)
            if e is not None:
                E[b] = e
                break
            x = M['ust'][x]
        else:
            E[b] = 'kalca'
    return E

def agirliklar(M):
    E = kemikEsle(M)
    nb = M['nb']
    W = np.zeros((nb, len(K.AD)))
    idx = {a: i for i, a in enumerate(K.AD)}
    for b, l in M['W'].items():
        j = idx[E[b]]
        for v, w in l:
            if v < nb:
                W[v, j] += w
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return W
