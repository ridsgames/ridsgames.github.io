import sys, time
import numpy as np
import bpy
import sdf

GIR, CIK = sys.argv[1], sys.argv[2]
HEDEF = int(sys.argv[3]) if len(sys.argv) > 3 else 8000
KORU = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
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
bpy.context.scene.collection.objects.link(ob)
bpy.context.view_layer.objects.active = ob
ob.select_set(True)
if KORU > 0:
    F = sdf.F
    r, o = F['bas']
    yb = (v - o) @ r
    w = np.clip((yb[:, 1] + 0.02) / 0.04, 0, 1)
    vg = ob.vertex_groups.new(name='koru')
    for val in np.unique(np.round(w, 2)):
        ids = np.nonzero(np.round(w, 2) == val)[0].tolist()
        if ids:
            vg.add(ids, float(val), 'REPLACE')
m = ob.modifiers.new('dec', 'DECIMATE')
m.decimate_type = 'COLLAPSE'
m.ratio = HEDEF / len(f)
m.use_symmetry = True
m.symmetry_axis = 'X'
m.use_collapse_triangulate = True
if KORU > 0:
    m.vertex_group = 'koru'
    m.vertex_group_factor = KORU
bpy.ops.object.modifier_apply(modifier='dec')
print('dec', len(me.vertices), len(me.polygons), round(time.time() - t0, 1), flush=True)
n = len(me.vertices)
V = np.empty(n * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3)
L = np.empty(len(me.loops), np.int64); me.loops.foreach_get('vertex_index', L)
np.savez_compressed(CIK, v=V.astype(np.float32), f=L.reshape(-1, 3).astype(np.int32))
print('bitti', round(time.time() - t0, 1), flush=True)
