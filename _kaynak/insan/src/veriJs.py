import json, sys
import numpy as np
from scipy.spatial.transform import Rotation as R
import iskelet as K

def veri():
    idx = {a: i for i, a in enumerate(K.AD)}
    kemik = [[a, -1 if u is None else idx[u], [round(float(x), 6) for x in o]] for a, u, o in K.KEMIK]
    ofset = {a: [round(float(x), 6) for x in K.OF[a]] for a in K.AD}
    uc = {}
    for a in K.AD:
        v = K.uc(a)
        if v is not None:
            uc[a] = [round(float(x), 6) for x in v]
    for y, s in K.YANLAR:
        uc['ayParmak' + y] = [0, -0.012, 0.055]
    uc['bas'] = [0, 0.13, 0.0]
    bag = {a: [round(float(x), 7) for x in R.from_matrix(m).as_quat()] for a, m in K.BAG.items()}
    return {'kemik': kemik, 'ofset': ofset, 'uc': uc, 'bag': bag}

if __name__ == '__main__':
    json.dump(veri(), open(sys.argv[1], 'w'), separators=(',', ':'))
