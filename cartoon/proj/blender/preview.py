import bpy, math
bpy.ops.wm.read_factory_settings(use_empty=True)
P="/home/claude/renderatlas2/cartoon/proj/public/"
for f,x in [("clock",-0.22),("croissant",0.0),("cup",0.22)]:
    bpy.ops.import_scene.gltf(filepath=P+f+".glb")
    for o in bpy.context.selected_objects:
        if o.parent is None: o.location.x+=x
bpy.ops.mesh.primitive_plane_add(size=3)
cam=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",cam); bpy.context.scene.collection.objects.link(co)
co.location=(0,-0.8,0.32); co.rotation_euler=(math.radians(68),0,0); bpy.context.scene.camera=co
L=bpy.data.lights.new("s","SUN"); L.energy=4; lo=bpy.data.objects.new("s",L); lo.rotation_euler=(0.7,0.3,0.5); bpy.context.scene.collection.objects.link(lo)
w=bpy.data.worlds.new("w"); bpy.context.scene.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(0.6,0.7,0.9,1); w.node_tree.nodes["Background"].inputs[1].default_value=0.8
s=bpy.context.scene; s.render.engine="CYCLES"; s.cycles.samples=24; s.cycles.device="CPU"; s.render.resolution_x=960; s.render.resolution_y=420
s.render.filepath="/home/claude/props_preview.png"; bpy.ops.render.render(write_still=True)
