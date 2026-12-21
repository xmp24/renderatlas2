# Hero props for the v1 short, modelled procedurally in Blender (bpy) and exported as GLB (metres, +Y up in glTF).
import bpy, math, sys
OUT = sys.argv[-1]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name, col, rough=0.5, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; return m
def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(((x+0.055)/1.055)**2.4 if x > 0.04045 else x/12.92 for x in c)
def finish(o, m, bevel=0.0, sub=0, smooth=True):
    o.data.materials.append(m)
    if bevel: md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = 3
    if sub: md = o.modifiers.new("s", "SUBSURF"); md.levels = sub; md.render_levels = sub
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o
def export(name, rot=False):
    import mathutils
    R = mathutils.Matrix.Rotation(math.pi/2, 4, 'X')
    for o in bpy.data.objects:
        if rot and o.parent is None: o.matrix_world = R @ o.matrix_world
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=f"{OUT}/{name}.glb", export_format='GLB', use_selection=True, export_apply=True)

# ---------------------------------------------------------------- alarm clock (twin bell, own design: teal body, orange bells)
reset()
teal, orange, cream, ink, gold = mat("teal", srgb("#1f8a8a"), 0.35), mat("orange", srgb("#ff7a2a"), 0.3, 0.6), mat("cream", srgb("#fff4dc"), 0.4), mat("ink", srgb("#1b1418"), 0.5), mat("gold", srgb("#e8b040"), 0.25, 0.9)
bpy.ops.mesh.primitive_cylinder_add(radius=0.07, depth=0.045, vertices=48, location=(0, 0, 0.085), rotation=(math.pi/2, 0, 0)); finish(bpy.context.object, teal, 0.008)
bpy.ops.mesh.primitive_cylinder_add(radius=0.058, depth=0.006, vertices=48, location=(0, -0.022, 0.085), rotation=(math.pi/2, 0, 0)); finish(bpy.context.object, cream, 0.002)
for i in range(12):
    a = i*math.pi/6; bpy.ops.mesh.primitive_cube_add(size=1, location=(0.048*math.sin(a), -0.026, 0.085+0.048*math.cos(a))); o = bpy.context.object; o.scale = (0.003, 0.002, 0.009 if i % 3 == 0 else 0.005); o.rotation_euler = (0, a, 0); finish(o, ink, smooth=False)
for L, ang in [(0.038, 0.6), (0.028, -1.9)]:
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0.5*L*math.sin(ang), -0.029, 0.085+0.5*L*math.cos(ang))); o = bpy.context.object; o.scale = (0.004, 0.002, L); o.rotation_euler = (0, ang, 0); finish(o, ink, smooth=False)
for s_ in (-1, 1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.034, segments=32, ring_count=16, location=(s_*0.045, 0, 0.158)); o = bpy.context.object; o.scale = (1, 1, 0.75); finish(o, orange)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.006, depth=0.06, location=(s_*0.035, 0, 0.03), rotation=(0, -s_*0.5, 0)); finish(bpy.context.object, gold)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.008, location=(0, 0, 0.172)); finish(bpy.context.object, gold)
bpy.ops.mesh.primitive_torus_add(major_radius=0.03, minor_radius=0.005, location=(0, 0, 0.17), rotation=(math.pi/2, 0, 0)); finish(bpy.context.object, gold)
export("clock")

# ---------------------------------------------------------------- croissant (bent segmented crescent)
reset()
crust, dark = mat("crust", srgb("#d9902e"), 0.45), mat("crustD", srgb("#a8601c"), 0.5)
n = 9
for i in range(n):
    u = (i/(n-1))*2-1; a = u*1.25; r = 0.05*(1-0.78*abs(u)**1.8)
    x, z = 0.085*math.sin(a), -0.085*math.cos(a)+0.06
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=24, ring_count=12, location=(x, r*0.75, z)); o = bpy.context.object
    o.scale = (0.95, 0.85, 1.25); o.rotation_euler = (0, a, 0); finish(o, crust if i % 2 == 0 else dark, 0, 1)
export("croissant", True)

# ---------------------------------------------------------------- cup + saucer (café crème)
reset()
por, cof, gold2 = mat("porcelain", srgb("#fbf8f2"), 0.15), mat("coffee", srgb("#5a3418"), 0.1), mat("rim", srgb("#e8b040"), 0.2, 0.9)
bpy.ops.mesh.primitive_cylinder_add(radius=0.075, depth=0.008, vertices=64, location=(0, 0, 0.004)); finish(bpy.context.object, por, 0.003)
bpy.ops.mesh.primitive_cone_add(radius1=0.034, radius2=0.048, depth=0.075, vertices=64, end_fill_type='NOTHING', location=(0, 0, 0.046)); o = bpy.context.object
sl = o.modifiers.new("sol", "SOLIDIFY"); sl.thickness = 0.004; finish(o, por, 0.002)
bpy.ops.mesh.primitive_cylinder_add(radius=0.034, depth=0.006, vertices=64, location=(0, 0, 0.011)); finish(bpy.context.object, por)
bpy.ops.mesh.primitive_cylinder_add(radius=0.045, depth=0.002, vertices=64, location=(0, 0, 0.074)); finish(bpy.context.object, cof)
bpy.ops.mesh.primitive_torus_add(major_radius=0.0185, minor_radius=0.0045, location=(0.055, 0, 0.048), rotation=(math.pi/2, 0, 0)); finish(bpy.context.object, por)
bpy.ops.mesh.primitive_torus_add(major_radius=0.0478, minor_radius=0.0016, location=(0, 0, 0.0835)); finish(bpy.context.object, gold2)
export("cup")
print("OK")
