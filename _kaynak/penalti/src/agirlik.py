import sys, time
import numpy as np
import bpy
import sdf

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
F = sdf.F
def o(k): return F[k][1]
def yon(k, d): return F[k][1] + F[k][0] @ np.array(d, float)
PARCA = {
    'kalca': ((0, 0.87, 0), (0, 1.0, 0)),
    'govde': ((0, 1.0, 0), (0, 1.2, 0)),
    'gogus': ((0, 1.2, 0), (0, 1.45, -0.01)),
    'boyun': ((0, 1.45, -0.012), tuple(o('bas'))),
    'bas': (tuple(o('bas')), (0, 1.8, 0)),
}
for y in ('Sol', 'Sag'):
    PARCA['omuz' + y] = (tuple(o('omuz' + y)), tuple(o('omuz' + y) * 0.1 + o('kol' + y) * 0.9))
    PARCA['kol' + y] = (tuple(o('kol' + y)), tuple(o('on' + y)))
    PARCA['on' + y] = (tuple(o('on' + y)), tuple(o('el' + y)))
    PARCA['el' + y] = (tuple(o('el' + y)), tuple(yon('el' + y, (0, -0.1, 0.01))))
    PARCA['uy' + y] = (tuple(o('uy' + y)), tuple(o('ba' + y)))
    PARCA['ba' + y] = (tuple(o('ba' + y)), tuple(o('ay' + y)))
    PARCA['ay' + y] = (tuple(o('ay' + y)), tuple(o('parmak' + y)))
    PARCA['parmak' + y] = (tuple(o('parmak' + y)), tuple(yon('parmak' + y, (0, 0, 0.07))))
ad = bpy.data.armatures.new('iskelet')
arm = bpy.data.objects.new('iskelet', ad)
sc.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
arm.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
EB = {}
for k, ust, _ in sdf.KEMIKLER:
    eb = ad.edit_bones.new(k)
    h, t = PARCA[k]
    eb.head = h; eb.tail = t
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
AD = [k for k, _, _ in sdf.KEMIKLER]
gi = {g.index: AD.index(g.name) for g in ob.vertex_groups if g.name in AD}
W = np.zeros((len(v), len(AD)), np.float32)
for vx in me.vertices:
    for g in vx.groups:
        if g.group in gi:
            W[vx.index, gi[g.group]] = g.weight
print('bos', int((W.sum(1) == 0).sum()), 'grup', len(ob.vertex_groups), flush=True)
np.savez_compressed(CIK, v=v.astype(np.float32), f=f.astype(np.int32), w=W)
print('bitti', round(time.time() - t0, 1), flush=True)
