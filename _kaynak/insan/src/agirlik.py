import sys, time
import numpy as np
import bpy
import iskelet as K

GIR, CIK = sys.argv[1], sys.argv[2]
t0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
z = np.load(GIR)
v, f = z['v'].astype(np.float64), z['f'].astype(np.int64)
me = bpy.data.meshes.new('govde')
me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel())
me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3))
me.update(calc_edges=True); me.validate()
ob = bpy.data.objects.new('govde', me)
sc = bpy.context.scene
sc.collection.objects.link(ob)
F = K.cerceve()
def o(k): return F[k][1]
def yon(k, d): return F[k][1] + F[k][0] @ np.array(d, float)
PARMAK = ['isaret', 'orta', 'yuzuk', 'serce']
S = {'kalca': ((0, 0.88, -0.005), tuple(o('bel'))),
     'bel': (tuple(o('bel')), tuple(o('sirt'))),
     'sirt': (tuple(o('sirt')), tuple(o('gogus'))),
     'gogus': (tuple(o('gogus')), tuple(o('boyun'))),
     'boyun': (tuple(o('boyun')), tuple(o('bas'))),
     'bas': (tuple(o('bas')), tuple(yon('bas', (0, 0.17, 0))))}
for y, s in K.YANLAR:
    m = 0.5 * (o('kol' + y) + o('on' + y))
    S['koprucuk' + y] = (tuple(o('koprucuk' + y)), tuple(o('kol' + y)))
    S['kolUst' + y] = (tuple(o('kol' + y)), tuple(m))
    S['kol' + y] = (tuple(m), tuple(o('on' + y)))
    S['on' + y] = (tuple(o('on' + y)), tuple(o('onBurgu' + y)))
    S['onBurgu' + y] = (tuple(o('onBurgu' + y)), tuple(o('el' + y)))
    S['el' + y] = (tuple(o('el' + y)), tuple(0.5 * (o('orta1' + y) + o('el' + y))))
    for p in PARMAK + ['basparmak']:
        for n in (1, 2):
            S[p + str(n) + y] = (tuple(o(p + str(n) + y)), tuple(o(p + str(n + 1) + y)))
        S[p + '3' + y] = (tuple(o(p + '3' + y)), tuple(o(p + '3' + y) + F[p + '3' + y][0] @ K.uc(p + '3' + y)))
    mu = 0.5 * (o('uy' + y) + o('ba' + y))
    S['uyUst' + y] = (tuple(o('uy' + y)), tuple(mu))
    S['uy' + y] = (tuple(mu), tuple(o('ba' + y)))
    S['ba' + y] = (tuple(o('ba' + y)), tuple(o('ay' + y)))
    S['ay' + y] = (tuple(o('ay' + y)), tuple(o('ayParmak' + y)))
    S['ayParmak' + y] = (tuple(o('ayParmak' + y)), tuple(yon('ayParmak' + y, (0, -0.005, 0.055))))
ad = bpy.data.armatures.new('iskelet')
arm = bpy.data.objects.new('iskelet', ad)
sc.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
arm.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
EB = {}
for k, ust, _ in K.KEMIK:
    eb = ad.edit_bones.new(k)
    if k in S:
        h, t = S[k]
    else:
        h = tuple(o(k)); t = tuple(o(k) + np.array([0, 0.02, 0]))
    eb.head = h; eb.tail = t
    eb.use_deform = k in S
    if ust:
        eb.parent = EB[ust]; eb.use_connect = False
    EB[k] = eb
bpy.ops.object.mode_set(mode='OBJECT')
for x in bpy.context.view_layer.objects:
    x.select_set(False)
ob.select_set(True); arm.select_set(True)
bpy.context.view_layer.objects.active = arm
r = bpy.ops.object.parent_set(type='ARMATURE_AUTO')
print('parent', r, round(time.time() - t0, 1), flush=True)
AD = K.AD
gi = {g.index: AD.index(g.name) for g in ob.vertex_groups if g.name in AD}
W = np.zeros((len(v), len(AD)), np.float32)
for vx in me.vertices:
    for g in vx.groups:
        if g.group in gi:
            W[vx.index, gi[g.group]] = g.weight
print('bos', int((W.sum(1) == 0).sum()), 'grup', len(ob.vertex_groups), flush=True)
np.savez_compressed(CIK, v=v.astype(np.float32), f=f.astype(np.int32), w=W)
print('bitti', round(time.time() - t0, 1), flush=True)
