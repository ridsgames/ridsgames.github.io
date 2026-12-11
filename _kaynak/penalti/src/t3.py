import bpy, bmesh, time
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.2, segments=24, ring_count=12)
s = bpy.context.active_object
bpy.ops.mesh.primitive_cylinder_add(radius=0.08, depth=0.8, location=(0.25, 0, 0))
c = bpy.context.active_object
c.rotation_euler = (0, 1.2, 0)
for o in (s, c): o.select_set(True)
bpy.context.view_layer.objects.active = s
bpy.ops.object.join()
o = bpy.context.active_object
o.data.remesh_voxel_size = 0.01
r = bpy.ops.object.voxel_remesh()
print('vr', r, len(o.data.vertices))
bm = bmesh.new(); bm.from_mesh(o.data)
print('nonmanifold verts', sum(1 for v in bm.verts if not v.is_manifold), 'edges', sum(1 for e in bm.edges if not e.is_manifold), 'wire', sum(1 for e in bm.edges if e.is_wire))
bm.free()
r = bpy.ops.object.quadriflow_remesh(target_faces=800)
print('qf', r, len(o.data.polygons))
bm = bmesh.new(); bm.from_mesh(o.data)
sh = sum(1 for e in bm.edges if e.calc_length() < 2e-4)
print('short edges', sh)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
bmesh.ops.dissolve_degenerate(bm, dist=0.0005, edges=bm.edges)
bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
print('after short', sum(1 for e in bm.edges if e.calc_length() < 2e-4), 'nm', sum(1 for e in bm.edges if not e.is_manifold))
bm.to_mesh(o.data); bm.free(); o.data.update()
r = bpy.ops.object.quadriflow_remesh(target_faces=800)
print('qf2', r, len(o.data.polygons))
