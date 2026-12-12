import sys, json
import numpy as np

def hedefOku(p, n):
    D = np.zeros((n, 3))
    for L in open(p):
        if L.startswith('#') or not L.strip():
            continue
        a = L.split()
        D[int(a[0])] = [float(x) for x in a[1:4]]
    return D

def main():
    kay, hed, cik = sys.argv[1], sys.argv[2], sys.argv[3]
    V = []; F = []; grup = {}; g = None
    for L in open(kay + '/base.obj'):
        if L.startswith('v '):
            V.append([float(x) for x in L.split()[1:4]])
        elif L.startswith('g '):
            g = L.split()[1]
        elif L.startswith('f '):
            f = [int(x.split('/')[0]) - 1 for x in L.split()[1:]]
            grup.setdefault(g, []).append(f)
    V = np.array(V)
    n = len(V)
    E = sum(hedefOku('%s/%s-male-young.target' % (hed, e), n) for e in ['caucasian', 'african', 'asian']) / 3
    K = hedefOku(hed + '/universal-male-young-maxmuscle-averageweight.target', n)
    s = json.load(open(kay + '/default.mhskel'))
    w = json.load(open(kay + '/default_weights.mhw'))['weights']
    kemik = sorted(s['bones'])
    ust = [kemik.index(s['bones'][b]['parent']) if s['bones'][b]['parent'] else -1 for b in kemik]
    eklem = sorted(s['joints'])
    ek_i = np.concatenate([np.array(s['joints'][j], np.int32) for j in eklem])
    ek_n = np.array([len(s['joints'][j]) for j in eklem], np.int32)
    bh = np.array([eklem.index(s['bones'][b]['head']) for b in kemik], np.int32)
    bt = np.array([eklem.index(s['bones'][b]['tail']) for b in kemik], np.int32)
    wi, wb, ww = [], [], []
    for b, l in w.items():
        for v, x in l:
            wi.append(v); wb.append(kemik.index(b)); ww.append(x)
    gz = {}
    for k in ['helper-l-eye', 'helper-r-eye']:
        gz[k] = np.unique(np.array(grup[k]).ravel()).astype(np.int32)
    np.savez_compressed(cik, V=V.astype(np.float32), E=E.astype(np.float32), K=K.astype(np.float32),
                        F=np.array(grup['body'], np.int32), kemik=np.array(kemik), ust=np.array(ust, np.int32),
                        ek_i=ek_i, ek_n=ek_n, bh=bh, bt=bt, wi=np.array(wi, np.int32), wb=np.array(wb, np.int16), ww=np.array(ww, np.float32),
                        gozSol=gz['helper-l-eye'], gozSag=gz['helper-r-eye'])

if __name__ == '__main__':
    main()
