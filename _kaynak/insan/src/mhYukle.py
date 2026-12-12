import numpy as np

KAS = 0.4
OLCEK = 0.1
BOY = 1.76

def yukle(yol):
    z = np.load(yol)
    V = (z['V'] + z['E'] + KAS * z['K']).astype(np.float64)
    kemik = [str(x) for x in z['kemik']]
    ust = z['ust']
    ek_i, ek_n = z['ek_i'], z['ek_n']
    J = []
    o = 0
    for n in ek_n:
        J.append(V[ek_i[o:o + n]].mean(0)); o += n
    J = np.array(J)
    F = z['F']
    nb = F.max() + 1
    zemin = V[:nb, 1].min()
    kay = np.array([0.0, -zemin, 0.0])
    V = (V + kay) * OLCEK
    J = (J + kay) * OLCEK
    k = BOY / V[:nb, 1].max()
    V = V * k
    J = J * k
    bas = {b: J[z['bh'][i]] for i, b in enumerate(kemik)}
    uc = {b: J[z['bt'][i]] for i, b in enumerate(kemik)}
    W = {}
    for v, b, w in zip(z['wi'], z['wb'], z['ww']):
        W.setdefault(kemik[b], []).append((int(v), float(w)))
    goz = {}
    for y, k in (('Sol', 'gozSol'), ('Sag', 'gozSag')):
        P = V[z[k]]
        c = (P.max(0) + P.min(0)) / 2
        goz[y] = (c, float(np.linalg.norm(P - c, axis=1).mean()))
    return {'V': V, 'F': F, 'nb': int(nb), 'kemik': kemik, 'ust': {b: (kemik[u] if u >= 0 else None) for b, u in zip(kemik, ust)},
            'bas': bas, 'uc': uc, 'W': W, 'goz': goz}
