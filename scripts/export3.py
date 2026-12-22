# scene -> raw buffers for three.js (one entry per unique mesh + instance matrices)
import sys, json, importlib, bpy, render as R, numpy as np
from lib import *
s, f, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]; bpy.ops.wm.read_factory_settings(use_empty=True); mod = importlib.import_module(R.SHOTS[s][0]); S = mod.build(s); mod.update(S, s, f / 60); bpy.context.view_layer.update(); D = {}
for o in bpy.context.scene.objects:
    if o.type == 'MESH' and not o.hide_render and 'Col' in o.data.attributes: D.setdefault(o.data.name, []).append([o.matrix_world[r][c] for c in range(4) for r in range(4)])
b = open(out + '.bin', 'wb'); J = dict(m=[], tris=0); off = 0
for n, M in D.items():
    me = bpy.data.meshes[n]; me.calc_loop_triangles(); k = len(me.loop_triangles); vi = np.empty(k * 3, np.int32); me.loop_triangles.foreach_get('vertices', vi); pi = np.empty(k, np.int32); me.loop_triangles.foreach_get('polygon_index', pi); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); c = np.empty(len(me.polygons) * 4, np.float32); me.attributes['Col'].data.foreach_get('color', c)
    P = co.reshape(-1, 3)[vi]; C = (np.repeat(c.reshape(-1, 4)[pi], 3, 0).clip(0, 1) * 255).astype(np.uint8); b.write(P.tobytes()); b.write(C.tobytes()); J['m'].append(dict(o=off, n=k * 3, i=M)); off += len(P) * 16; J['tris'] += k * len(M)
cam = bpy.context.scene.camera; J['cam'] = [cam.matrix_world[r][c] for c in range(4) for r in range(4)]; J['lens'] = cam.data.lens; sn = bpy.data.objects['Sun'].matrix_world; J['sun'] = [sn[0][2], sn[1][2], sn[2][2]]; json.dump(J, open(out + '.json', 'w')); print(s, 'triangles drawn', J['tris'], 'bytes', off)
