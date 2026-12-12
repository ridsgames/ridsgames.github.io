import numpy as np

def eksenAci(e, a):
    e = np.asarray(e, float); e = e / np.linalg.norm(e)
    x, y, z = e; c, s = np.cos(a), np.sin(a); t = 1 - c
    return np.array([[t * x * x + c, t * x * y - s * z, t * x * z + s * y],
                     [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
                     [t * x * z - s * y, t * y * z + s * x, t * z * z + c]])

def Rx(a): return eksenAci((1, 0, 0), a)
def Ry(a): return eksenAci((0, 1, 0), a)
def Rz(a): return eksenAci((0, 0, 1), a)

def birim(v):
    v = np.asarray(v, float); return v / np.linalg.norm(v)

D = np.radians
YANLAR = (('Sol', 1.0), ('Sag', -1.0))
PARMAK = [('isaret', (0.001, -0.093, 0.026), (0.038, 0.024, 0.019), (0.0094, 0.0082, 0.0072, 0.0062)),
          ('orta', (0.001, -0.096, 0.008), (0.042, 0.027, 0.020), (0.0097, 0.0085, 0.0074, 0.0064)),
          ('yuzuk', (0.001, -0.093, -0.010), (0.039, 0.025, 0.019), (0.0091, 0.0080, 0.0070, 0.0061)),
          ('serce', (0.001, -0.085, -0.026), (0.031, 0.019, 0.017), (0.0081, 0.0071, 0.0063, 0.0055))]
BAS_CMC = (-0.008, -0.020, 0.017)
BAS_UZ = (0.044, 0.031, 0.025)
BAS_R = (0.0118, 0.0104, 0.0094, 0.0082)

def basYon(s):
    d1 = birim((-0.22 * s, -0.80, 0.46))
    d2 = birim((-0.25 * s, -0.92, 0.30))
    d3 = birim((-0.20 * s, -0.95, 0.20))
    return d1, d2, d3

def kemikler():
    K = [('kalca', None, (0, 0.97, 0)),
         ('bel', 'kalca', (0, 0.05, -0.035)),
         ('sirt', 'bel', (0, 0.15, -0.01)),
         ('gogus', 'sirt', (0, 0.13, -0.005)),
         ('boyun', 'gogus', (0, 0.16, 0.02)),
         ('bas', 'boyun', (0, 0.17, 0.01)),
         ('cene', 'bas', (0, 0.043, 0.012)),
         ('gozSol', 'bas', (0.032, 0.0615, 0.099)),
         ('gozSag', 'bas', (-0.032, 0.0615, 0.099))]
    for y, s in YANLAR:
        K += [('koprucuk' + y, 'gogus', (s * 0.025, 0.13, 0.09)),
              ('kol' + y, 'koprucuk' + y, (s * 0.155, -0.005, -0.055)),
              ('omuzBasi' + y, 'koprucuk' + y, (s * 0.155, -0.005, -0.055)),
              ('kolUst' + y, 'kol' + y, (0, 0, 0)),
              ('on' + y, 'kol' + y, (0, -0.30, 0)),
              ('onBurgu' + y, 'on' + y, (0, -0.13, 0)),
              ('el' + y, 'onBurgu' + y, (0, -0.13, 0))]
        d1, d2, d3 = basYon(s)
        K += [('basparmak1' + y, 'el' + y, (s * BAS_CMC[0], BAS_CMC[1], BAS_CMC[2])),
              ('basparmak2' + y, 'basparmak1' + y, tuple(d1 * BAS_UZ[0])),
              ('basparmak3' + y, 'basparmak2' + y, tuple(d2 * BAS_UZ[1]))]
        for ad, m, uz, _ in PARMAK:
            K += [(ad + '1' + y, 'el' + y, (s * m[0], m[1], m[2])),
                  (ad + '2' + y, ad + '1' + y, (0, -uz[0], 0)),
                  (ad + '3' + y, ad + '2' + y, (0, -uz[1], 0))]
        K += [('uy' + y, 'kalca', (s * 0.095, -0.04, 0)),
              ('uyUst' + y, 'uy' + y, (0, 0, 0)),
              ('ba' + y, 'uy' + y, (0, -0.44, 0)),
              ('ay' + y, 'ba' + y, (0, -0.405, -0.005)),
              ('ayParmak' + y, 'ay' + y, (0, -0.06, 0.14))]
    return K

KEMIK = kemikler()
AD = [k[0] for k in KEMIK]
UST = {k[0]: k[1] for k in KEMIK}
OF = {k[0]: np.array(k[2], float) for k in KEMIK}

def basEksen(s):
    d1, _, _ = basYon(s)
    pal = birim(np.cross(d1, (-s, 0, 0)))
    rad = birim(np.cross(d1, (0, 0, 1)))
    return pal, rad

def bagPoz():
    P = {}
    for y, s in YANLAR:
        P['kol' + y] = Rz(s * D(45))
        P['omuzBasi' + y] = Rz(s * D(45))
        P['uy' + y] = Rz(s * D(4))
        P['ay' + y] = Rz(-s * D(4))
        P['isaret1' + y] = Rx(-D(8))
        P['yuzuk1' + y] = Rx(D(7))
        P['serce1' + y] = Rx(D(15))
        pal, rad = basEksen(s)
        P['basparmak1' + y] = eksenAci(pal, D(14)) @ eksenAci(rad, D(6))
    return P

BAG = bagPoz()

def cerceve(poz=None):
    poz = BAG if poz is None else poz
    F = {}
    for ad, ust, of in KEMIK:
        r = poz.get(ad, np.eye(3))
        if ust is None:
            F[ad] = (r, np.array(of, float))
        else:
            Ru, ou = F[ust]
            F[ad] = (Ru @ r, ou + Ru @ np.array(of, float))
    return F

def uc(ad):
    s = 1.0 if ad.endswith('Sol') else -1.0
    if ad.startswith('basparmak3'):
        return basYon(s)[2] * BAS_UZ[2]
    for p, _, uz, _ in PARMAK:
        if ad.startswith(p + '3'):
            return np.array((0, -uz[2], 0))
    return None
