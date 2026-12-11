import bpy, bmesh, time
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
bpy.ops.mesh.primitive_ico_sphere_add(radius=0.2, subdivisions=4)
s = bpy.context.active_object
bm = bmesh.new(); bm.from_mesh(s.data)
bad = sum(1 for e in bm.edges if len(e.link_loops) == 2 and e.link_loops[0].vert == e.link_loops[1].vert)
print('ico verts', len(bm.verts), 'bad winding', bad)
bm.free()
r = bpy.ops.object.quadriflow_remesh(target_faces=300)
print('qf ico', r, len(s.data.polygons))
