import numpy as np
from sdf import Kure, Elips, Koni, Simit, Duzlem, Birles, Kes, Oy, Siskin

def yan(s):
    return 'Sol' if s > 0 else 'Sag'

def kafa():
    b = 'bas'
    kafatasi = Elips(b, (0, 0.125, -0.012), (0.081, 0.094, 0.1))
    alin = Elips(b, (0, 0.14, 0.04), (0.07, 0.06, 0.055))
    yuzAlt = Elips(b, (0, 0.068, 0.026), (0.066, 0.066, 0.072))
    ceneUc = Elips(b, (0, 0.021, 0.066), (0.025, 0.02, 0.022))
    elmacik = [Elips(b, (s * 0.049, 0.1, 0.05), (0.02, 0.014, 0.024)) for s in (1, -1)]
    cene = [Kure(b, (s * 0.038, 0.043, -0.002), 0.023) for s in (1, -1)]
    kas = Elips(b, (0, 0.138, 0.082), (0.058, 0.012, 0.018))
    burunKok = Koni(b, (0, 0.132, 0.09), (0, 0.089, 0.111), 0.008, 0.0105)
    burunUc = Kure(b, (0, 0.085, 0.108), 0.0122)
    kanat = [Kure(b, (s * 0.0135, 0.082, 0.098), 0.0092) for s in (1, -1)]
    dudakU = Elips(b, (0, 0.062, 0.089), (0.021, 0.006, 0.009))
    dudakA = Elips(b, (0, 0.051, 0.087), (0.019, 0.007, 0.009))
    kulak = [Elips(b, (s * 0.079, 0.108, -0.012), (0.011, 0.03, 0.019), dondur=(-0.25, s * 0.35, 0)) for s in (1, -1)]
    yuz = Birles([kafatasi, (alin, 0.03), (yuzAlt, 0.035), (ceneUc, 0.018)] + [(e, 0.02) for e in elmacik] + [(c, 0.025) for c in cene]
                 + [(kas, 0.015), (burunKok, 0.008), (burunUc, 0.008)] + [(k, 0.006) for k in kanat]
                 + [(dudakU, 0.009), (dudakA, 0.009)] + [(k, 0.008) for k in kulak])
    goz = Birles([Kure(b, (s * 0.032, 0.117, 0.085), 0.0165) for s in (1, -1)])
    yuz = Oy(yuz, goz, 0.007)
    agiz = Elips(b, (0, 0.0565, 0.096), (0.019, 0.0016, 0.01))
    yuz = Oy(yuz, agiz, 0.002)
    return yuz

def govdeListe(km=1.0, kalca=True):
    P = []
    if kalca:
        P.append((Elips(None, (0, 0.955, -0.005), (0.152, 0.1, 0.108)), 0))
        for s in (1, -1):
            P.append((Elips(None, (s * 0.064, 0.905, -0.05), (0.08, 0.088, 0.068)), 0.035 * km))
    P.append((Elips(None, (0, 0.995, 0.012), (0.13, 0.08, 0.086)), 0.04 * km))
    P.append((Koni(None, (0, 1.0, -0.01), (0, 1.2, -0.004), 0.14, 0.147, olcek=(1, 1, 0.67)), 0.05 * km))
    P.append((Elips(None, (0, 1.3, -0.005), (0.148, 0.17, 0.106)), 0.05 * km))
    for s in (1, -1):
        P.append((Elips(None, (s * 0.06, 1.355, 0.064), (0.07, 0.056, 0.04)), 0.03 * km))
        P.append((Elips(None, (s * 0.095, 1.285, -0.032), (0.062, 0.125, 0.066)), 0.04 * km))
        P.append((Elips(None, (s * 0.055, 1.448, -0.036), (0.07, 0.05, 0.054)), 0.04 * km))
        P.append((Koni(None, (s * 0.02, 1.418, 0.0), (s * 0.15, 1.425, -0.012), 0.042, 0.045), 0.03 * km))
    P[0] = P[0][0]
    return P

def boyun():
    return Koni('boyun', (0, -0.045, 0.0), (0, 0.1, 0.012), 0.064, 0.055, olcek=(1, 1, 0.92))

def ustKolListe(s, km=1.0):
    kol = 'kol' + yan(s)
    P = [Elips(kol, (s * 0.01, -0.05, 0.0), (0.05, 0.08, 0.054))]
    P.append((Koni(kol, (0, -0.03, 0), (0, -0.29, 0), 0.045, 0.037), 0.02 * km))
    P.append((Elips(kol, (0, -0.16, 0.017), (0.039, 0.088, 0.037)), 0.02 * km))
    P.append((Elips(kol, (0, -0.14, -0.02), (0.039, 0.098, 0.037)), 0.02 * km))
    return P

def altKolListe(s):
    y = yan(s)
    on, el = 'on' + y, 'el' + y
    P = []
    P.append((Kure(on, (0, 0.0, -0.02), 0.03), 0.02))
    P.append((Koni(on, (0, -0.01, 0), (0, -0.25, 0), 0.041, 0.027, olcek=(0.82, 1, 1)), 0.02))
    P.append((Elips(on, (0, -0.075, 0.004), (0.039, 0.088, 0.043)), 0.02))
    P.append((Elips(el, (0, -0.052, 0.004), (0.018, 0.056, 0.043)), 0.02))
    P.append((Elips(el, (-s * 0.006, -0.12, 0.006), (0.0145, 0.05, 0.039), dondur=(0, 0, -s * 0.18)), 0.015))
    P.append((Koni(el, (-s * 0.008, -0.022, 0.032), (-s * 0.021, -0.075, 0.052), 0.013, 0.011), 0.01))
    return P

def ustBacakListe(s, km=1.0):
    uy = 'uy' + yan(s)
    P = [Koni(uy, (0, 0.01, 0.0), (0, -0.42, 0), 0.088, 0.057)]
    P.append((Elips(uy, (0, -0.2, 0.028), (0.068, 0.15, 0.055)), 0.03 * km))
    P.append((Elips(uy, (-s * 0.03, -0.34, 0.018), (0.032, 0.052, 0.034)), 0.025 * km))
    P.append((Elips(uy, (0, -0.2, -0.028), (0.062, 0.15, 0.055)), 0.03 * km))
    P.append((Elips(uy, (s * 0.035, -0.2, 0.0), (0.05, 0.14, 0.06)), 0.03 * km))
    return P

def altBacakListe(s, km=1.0, ayak=True):
    y = yan(s)
    ba, ay = 'ba' + y, 'ay' + y
    P = [Kure(ba, (0, 0.0, -0.004), 0.05)]
    P.append((Elips(ba, (0, 0.008, 0.042), (0.03, 0.033, 0.018)), 0.015 * km))
    P.append((Koni(ba, (0, -0.02, 0.0), (0, -0.39, -0.008), 0.048, 0.032), 0.02 * km))
    P.append((Elips(ba, (-s * 0.006, -0.12, -0.028), (0.052, 0.11, 0.048)), 0.03 * km))
    P.append((Elips(ba, (0, -0.2, 0.02), (0.03, 0.15, 0.03)), 0.02 * km))
    if ayak:
        P.append((Kure(ay, (0, 0, 0), 0.036), 0.02 * km))
    return P

def deriGruplar():
    G = {'govde': Birles(govdeListe() + [(boyun(), 0.03)]), 'kafa': kafa()}
    for s in (1, -1):
        y = yan(s)
        G['kol' + y] = Birles(ustKolListe(s) + altKolListe(s))
        G['bacak' + y] = Birles(ustBacakListe(s) + [(Birles(altBacakListe(s)), 0.04)])
    return G

def deri(G):
    return Birles([G['govde'], (G['kafa'], 0.02), (G['kolSol'], 0.03), (G['kolSag'], 0.03), (G['bacakSol'], 0.04), (G['bacakSag'], 0.04)])

def formaGovde():
    g = Siskin(Birles(govdeListe(2.4, kalca=False)), 0.011)
    return Kes(g, Duzlem(None, (0, 1.0, 0), (0, -1, 0)))

def forma(fg, kl):
    return Birles([fg, (kl, 0.035)])

def kollar():
    K = []
    for s in (1, -1):
        kol = 'kol' + yan(s)
        g = Siskin(Birles(ustKolListe(s, 1.8)), 0.01)
        K.append(Kes(g, Duzlem(kol, (0, -0.18, 0), (0, -1, 0))))
    return Birles(K)

def yaka():
    return Simit(None, (0, 1.462, -0.014), 0.066, 0.0095, dondur=(0.28, 0, 0))

def sort():
    P = [Elips(None, (0, 0.955, -0.008), (0.168, 0.118, 0.124))]
    for s in (1, -1):
        P.append((Elips(None, (s * 0.064, 0.905, -0.05), (0.094, 0.1, 0.082)), 0.05))
    P.append((Koni(None, (0, 0.96, 0), (0, 1.045, 0), 0.166, 0.163, olcek=(1, 1, 0.78)), 0.03))
    g = Birles(P)
    T = []
    for s in (1, -1):
        uy = 'uy' + yan(s)
        bacak = Koni(uy, (0, 0.02, 0), (0, -0.24, 0.0), 0.1, 0.1, olcek=(0.96, 1, 1.04))
        T.append((Birles([g, (Kes(bacak, Duzlem(uy, (0, -0.22, 0), (0, -1, 0))), 0.05)]), 0))
    T[0] = T[0][0]
    return Kes(Birles(T), Duzlem(None, (0, 1.045, 0), (0, 1, 0)))

def coraplar():
    K = []
    for s in (1, -1):
        ba = 'ba' + yan(s)
        P = altBacakListe(s, 1.5, ayak=False)[2:]
        P[0] = P[0][0]
        P.append((Elips(ba, (0, -0.21, 0.036), (0.038, 0.13, 0.02)), 0.015))
        P.append((Kure('ay' + yan(s), (0, 0.012, -0.004), 0.035), 0.015))
        g = Siskin(Birles(P), 0.005)
        K.append(Kes(g, Duzlem(ba, (0, -0.065, 0), (0, 1, 0))))
    return Birles(K)

def kramponlar():
    K = []
    for s in (1, -1):
        ay = 'ay' + yan(s)
        P = [Elips(ay, (0, -0.035, -0.03), (0.04, 0.042, 0.05))]
        P.append((Elips(ay, (0, -0.04, 0.04), (0.044, 0.038, 0.08)), 0.025))
        P.append((Elips(ay, (0, -0.048, 0.105), (0.047, 0.03, 0.078)), 0.025))
        P.append((Koni(ay, (0, 0.015, -0.008), (0, -0.02, 0.0), 0.039, 0.043), 0.02))
        K.append(Kes(Birles(P), Duzlem(ay, (0, -0.075, 0), (0, -1, 0))))
    return Birles(K)

PARCALAR = ['deri', 'forma', 'kol', 'yaka', 'sort', 'corap', 'krampon']

def sahne():
    G = deriGruplar()
    fg, kl = formaGovde(), kollar()
    return {'deri': deri(G), 'deriGrup': G, 'forma': forma(fg, kl), 'formaGovde': fg, 'kol': kl, 'yaka': yaka(), 'sort': sort(), 'corap': coraplar(), 'krampon': kramponlar()}

GEOMETRI = ['deri', 'forma', 'yaka', 'sort', 'corap', 'krampon']
BOLGE = ['deri', 'formaGovde', 'kol', 'yaka', 'sort', 'corap', 'krampon']

def butun(S):
    return Birles([S[a] for a in GEOMETRI])
