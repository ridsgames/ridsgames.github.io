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
m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = 0.01
dg = bpy.context.evaluated_depsgraph_get()
me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
bm = bmesh.new(); bm.from_mesh(me)
nm = sum(1 for e in bm.edges if len(e.link_faces) != 2)
print('nonmanifold edges', nm, 'loose verts', sum(1 for v in bm.verts if not v.link_faces))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bm.to_mesh(me); bm.free()
o2 = bpy.data.objects.new('u', me); bpy.context.scene.collection.objects.link(o2)
for x in bpy.context.selected_objects: x.select_set(False)
o2.select_set(True); bpy.context.view_layer.objects.active = o2
t = time.time()
r = bpy.ops.object.quadriflow_remesh(target_faces=800, use_mesh_symmetry=False, use_preserve_sharp=False, use_preserve_boundary=False)
print('qf', r, len(o2.data.vertices), len(o2.data.polygons), time.time() - t)
