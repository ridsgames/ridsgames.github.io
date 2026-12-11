import math
from mathutils import Vector, Matrix

BONES = [
    ('kalca', None, (0, 0.97, 0)),
    ('govde', 'kalca', (0, 0.03, 0)),
    ('gogus', 'govde', (0, 0.20, 0)),
    ('boyun', 'gogus', (0, 0.285, -0.012)),
    ('bas', 'boyun', (0, 0.105, 0.012)),
    ('omuzSol', 'gogus', (0.03, 0.235, -0.005)),
    ('omuzSag', 'gogus', (-0.03, 0.235, -0.005)),
    ('kolSol', 'omuzSol', (0.16, 0.02, -0.008)),
    ('kolSag', 'omuzSag', (-0.16, 0.02, -0.008)),
    ('onSol', 'kolSol', (0, -0.29, 0)),
    ('onSag', 'kolSag', (0, -0.29, 0)),
    ('elSol', 'onSol', (0, -0.255, 0)),
    ('elSag', 'onSag', (0, -0.255, 0)),
    ('uySol', 'kalca', (0.095, -0.04, 0)),
    ('uySag', 'kalca', (-0.095, -0.04, 0)),
    ('baSol', 'uySol', (0, -0.44, 0)),
    ('baSag', 'uySag', (0, -0.44, 0)),
    ('aySol', 'baSol', (0, -0.405, 0)),
    ('aySag', 'baSag', (0, -0.405, 0)),
    ('parmakSol', 'aySol', (0, -0.06, 0.13)),
    ('parmakSag', 'aySag', (0, -0.06, 0.13)),
]
AD = [b[0] for b in BONES]
UST = {b[0]: b[1] for b in BONES}
OF = {b[0]: b[2] for b in BONES}
APOZ = {'kolSol': (0, 0, 0.72), 'kolSag': (0, 0, -0.72), 'onSol': (0, 0, 0), 'onSag': (0, 0, 0),
        'uySol': (0, 0, 0.09), 'uySag': (0, 0, -0.09), 'aySol': (0, 0, -0.09), 'aySag': (0, 0, 0.09)}

def rot(e):
    return Matrix.Rotation(e[0], 4, 'X') @ Matrix.Rotation(e[1], 4, 'Y') @ Matrix.Rotation(e[2], 4, 'Z')

def dunya(poz=None):
    poz = APOZ if poz is None else poz
    W = {}
    for ad, ust, of in BONES:
        L = Matrix.Translation(Vector(of)) @ rot(poz.get(ad, (0, 0, 0)))
        W[ad] = (W[ust] if ust else Matrix.Identity(4)) @ L
    return W

def B(v):
    return Vector((v[0], -v[2], v[1]))

def T3(v):
    return Vector((v[0], v[2], -v[1]))
