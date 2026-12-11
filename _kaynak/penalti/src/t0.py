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
t = time.time()
dg = bpy.context.evaluated_depsgraph_get()
me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
print('remesh', len(me.vertices), len(me.polygons), time.time() - t)
o2 = bpy.data.objects.new('u', me); bpy.context.scene.collection.objects.link(o2)
for x in bpy.context.selected_objects: x.select_set(False)
o2.select_set(True); bpy.context.view_layer.objects.active = o2
t = time.time()
try:
    r = bpy.ops.object.quadriflow_remesh(target_faces=800)
    print('qf', r, len(o2.data.vertices), len(o2.data.polygons), time.time() - t)
except Exception as e:
    print('qf fail', e)
arm_d = bpy.data.armatures.new('a'); arm = bpy.data.objects.new('a', arm_d); bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')
b1 = arm_d.edit_bones.new('b1'); b1.head = (-0.2, 0, 0); b1.tail = (0.1, 0, 0)
b2 = arm_d.edit_bones.new('b2'); b2.head = (0.1, 0, 0); b2.tail = (0.6, 0, 0.3); b2.parent = b1
bpy.ops.object.mode_set(mode='OBJECT')
for x in bpy.context.selected_objects: x.select_set(False)
o2.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
r = bpy.ops.object.parent_set(type='ARMATURE_AUTO')
print('parent', r, [g.name for g in o2.vertex_groups], sum(1 for v in o2.data.vertices if len(v.groups)))
