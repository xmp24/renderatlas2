# export_globe.py SHOT a b out/ - the Blender globe scene (same geometry, same animation, same uniforms) as raw buffers for three.js
import sys, os, json, importlib, bpy, numpy as np
from lib import *; import lib; from timeline import SHOTS
sh, a, b, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; os.makedirs(out, exist_ok=True); mod, sn, f0, f1, off = SHOTS[sh]; bpy.ops.wm.read_factory_settings(use_empty=True); G = importlib.import_module(mod); S = G.build(sn); st = open(out + '/static.bin', 'wb'); J = dict(mesh={}, shot=sn, frames=[a, b])
def put(x): o = st.tell(); st.write(np.ascontiguousarray(x).tobytes()); return [o, x.size]
def dump(name, me, col=False, uv=False):
    n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); me.calc_loop_triangles(); k = len(me.loop_triangles); vi = np.empty(k * 3, np.int32); me.loop_triangles.foreach_get('vertices', vi); d = {}
    if col:
        pi = np.empty(k, np.int32); me.loop_triangles.foreach_get('polygon_index', pi); c = np.empty(len(me.polygons) * 4, np.float32); me.attributes['Col'].data.foreach_get('color', c); d['p'] = put(co.reshape(-1, 3)[vi]); d['c'] = put(np.repeat(c.reshape(-1, 4)[pi], 3, 0)[:, :3].astype(np.float32))
    else: d['p'] = put(co); d['i'] = put(vi.astype(np.uint32))
    if uv:
        for q, nm in (('u', 'UV'), ('w', 'W')):
            L = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[nm].data.foreach_get('uv', L); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv); V = np.zeros((n, 2), np.float32); V[lv] = L.reshape(-1, 2); d[q] = put(V)
    J['mesh'][name] = d
O = bpy.data.objects
for n in ('world', 'asia', 'delhi'):
    if n in O: dump(n, O[n].data, uv=True)
for n in ('bo', 'bi'): dump(n, O[n].data)
dump('stars', O['stars'].data, col=True); cl = []
for q in S['cl']:
    if q[0].data.name not in cl: cl.append(q[0].data.name); dump(q[0].data.name, q[0].data)
J['clouds'] = [cl.index(q[0].data.name) for q in S['cl']]; J['cloudmesh'] = cl
TR = S.get('tr', []); J['tr'] = [[x.o.data.name, x.tr.data.materials[0].name, x.n] for x in TR]
for n in {t[0] for t in J['tr']}: dump(n, bpy.data.meshes[n], col=True)
J['un'] = sorted(U); fb = open(out + '/frames.bin', 'wb'); mw = lambda o: np.array(o.matrix_world, np.float32).T.ravel()
i = G.img('g_rank.png', True); w, h = i.size; p = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(p); J['rank'] = [w, h]; open(out + '/rank.bin', 'wb').write(p[::4].astype(np.float16).tobytes()); st.close()
for f in range(a, b + 1):
    t = f / 60 - off; G.update(S, sn, t); bpy.context.view_layer.update(); h_ = G.cam_at(sn, t)[3]; tg = G.cam_at(sn, t)[1]
    row = [mw(S['cam']), np.array([h_, *tg, *S['atm_sun'].default_value, float(S['atm'].hide_render)], np.float32), np.array([U[n][0].outputs[0].default_value for n in J['un']], np.float32)] + [mw(q[0]) for q in S['cl']]
    for x in TR:
        c = np.zeros(x.n * 6, np.float32); v = not x.tr.hide_render
        if v: x.me.vertices.foreach_get('co', c)
        row += [np.array([float(v), float(not x.o.hide_render)], np.float32), mw(x.o), c]
    r = np.concatenate(row).astype(np.float32); fb.write(r.tobytes()); J['stride'] = len(r)
json.dump(J, open(out + '/static.json', 'w')); print('EXPORT', sh, a, b, 'stride', J['stride'])
