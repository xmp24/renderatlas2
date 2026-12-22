# sc_globe.py - the map: relief globe, city lights that go out, India outline, ships/planes and the settlement front driven by sim_1000_years.csv
from assets import *
import json, csv, os
HERE = os.path.dirname(os.path.abspath(__file__)); TX = os.path.join(HERE, '..', 'tex') + os.sep; R = 100.0
def sph(lon, lat, r=R):
    a, b = np.radians(lon), np.radians(lat); return np.stack([r * np.cos(b) * np.cos(a), r * np.cos(b) * np.sin(a), r * np.sin(b)], -1)
IND = sph(79., 22., 1.0)
SIM = [float(r['empty_land_settled_pct']) / 100 for r in csv.DictReader(open(os.path.join(HERE, '..', 'sim_1000_years.csv')))]
def settled(y): return float(np.interp(y, range(1001), SIM))
# year shown on the HUD in the last part (shared with the compositor)
def year_at(t):
    if t < 46.0: return 0.
    return float(np.interp(t, [46.0, 47.5, 50.0, 52.3, 54.0, 56.6, 57.9, 59.0, 64.0], [0.1, 1, 6, 14, 40, 100, 126, 154, 154]))
def img(n, data=False):
    i = bpy.data.images.load(TX + n, check_existing=True); i.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return i
_H = {}
def hgt(lon, lat):
    if 'h' not in _H: i = img('g_height.png', True); w, h = i.size; a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); _H['h'] = a.reshape(h, w, 4)[::-1, :, 0]
    H = _H['h']; h, w = H.shape; u = (np.asarray(lon) + 180) / 360 * w - .5; v = np.clip((90 - np.asarray(lat)) / 180 * h - .5, 0, h - 1.001); i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = u - i, v - j; a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b); g = lambda y, x: H[np.clip(y, 0, h - 1), x % w]; return ((g(j, i) * (1 - a) + g(j, i + 1) * a) * (1 - b) + (g(j + 1, i) * (1 - a) + g(j + 1, i + 1) * a) * b)
def patch(name, b, nx, ny, mat, lift=0., sink=None):
    lo, la = np.meshgrid(np.linspace(b[0], b[1], nx + 1), np.linspace(b[2], b[3], ny + 1)); r = R + 2.6 * hgt(lo, la) ** 1.15 + lift
    if sink:
        for s in sink: m = (lo > s[0] + .6) & (lo < s[1] - .6) & (la > s[2] + .6) & (la < s[3] - .6); r = np.where(m, r - .12, r)
    v = sph(lo, la, 1.0) * r[..., None]; me = bpy.data.meshes.new(name); n = (nx + 1) * (ny + 1); me.vertices.add(n); me.vertices.foreach_set('co', v.reshape(-1, 3).astype(np.float32).ravel()); i = np.arange(ny)[:, None] * (nx + 1) + np.arange(nx)[None]; q = np.stack([i, i + 1, i + nx + 2, i + nx + 1], -1).reshape(-1, 4); me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel().astype(np.int32)); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool))
    uv = me.uv_layers.new(name='UV'); U0 = np.stack([(lo - b[0]) / (b[1] - b[0]), (la - b[2]) / (b[3] - b[2])], -1).reshape(-1, 2); uv.data.foreach_set('uv', U0[q.ravel()].astype(np.float32).ravel()); u2 = me.uv_layers.new(name='W'); U1 = np.stack([(lo + 180) / 360, (la + 90) / 180], -1).reshape(-1, 2); u2.data.foreach_set('uv', U1[q.ravel()].astype(np.float32).ravel()); me.materials.append(mat); return inst(me)
def globe_mat(name, colimg, indimg=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    def tex(n, uv, data=True, cub=False): t = nd(nt, 'ShaderNodeTexImage', image=img(n, data), interpolation='Cubic' if cub else 'Linear', extension='EXTEND'); u = nd(nt, 'ShaderNodeUVMap', uv_map=uv); L(u.outputs[0], t.inputs[0]); return t
    c = tex(colimg, 'UV', False); d = tex('g_data.png', 'W'); sp = nd(nt, 'ShaderNodeSeparateColor'); L(d.outputs[0], sp.inputs[0]); lights, land = sp.outputs[2], sp.outputs[1]; ind = sp.outputs[0]
    if indimg: ind = tex(indimg, 'UV').outputs[0]
    rk = tex('g_rank.png', 'W').outputs[0]
    g = nd(nt, 'ShaderNodeNewGeometry'); no = nd(nt, 'ShaderNodeVectorMath', operation='NORMALIZE'); L(g.outputs['Position'], no.inputs[0]); dt = nd(nt, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); L(no.outputs[0], dt.inputs[0]); dt.inputs[1].default_value = IND; ang = math_n(nt, 'ARCCOSINE', dt.outputs['Value'])   # distance to India
    wv = uniform(nt, 'wave', 9.); lit = math_n(nt, 'SUBTRACT', 1.0, sstep(nt, math_n(nt, 'SUBTRACT', ang, wv), -.10, .10)); lit = math_n(nt, 'MAXIMUM', lit, ind); empty = math_n(nt, 'SUBTRACT', 1.0, lit)
    front = math_n(nt, 'MULTIPLY', math_n(nt, 'SUBTRACT', 1.0, sstep(nt, math_n(nt, 'ABSOLUTE', math_n(nt, 'SUBTRACT', ang, wv)), .0, .13)), math_n(nt, 'SUBTRACT', 1.0, ind))
    st = uniform(nt, 'settled', 0.); have = math_n(nt, 'MULTIPLY', math_n(nt, 'SUBTRACT', 1.0, sstep(nt, math_n(nt, 'SUBTRACT', rk, st), -.012, .004)), math_n(nt, 'GREATER_THAN', st, .00005)); have = math_n(nt, 'MULTIPLY', math_n(nt, 'MULTIPLY', have, land), math_n(nt, 'SUBTRACT', 1.0, ind))
    edge = math_n(nt, 'MULTIPLY', math_n(nt, 'SUBTRACT', 1.0, sstep(nt, math_n(nt, 'ABSOLUTE', math_n(nt, 'SUBTRACT', rk, st)), .0, .007)), math_n(nt, 'MULTIPLY', land, math_n(nt, 'GREATER_THAN', st, .0005)))
    # colours: empty land goes grey, India and the settled land warm
    bw = nd(nt, 'ShaderNodeRGBToBW'); L(c.outputs[0], bw.inputs[0]); gy = nd(nt, 'ShaderNodeCombineColor'); [L(math_n(nt, 'MULTIPLY', bw.outputs[0], k), gy.inputs[i]) for i, k in enumerate((.80, .90, 1.0))]
    def mix(f, a, b, bt='MIX'):
        n = nd(nt, 'ShaderNodeMix', data_type='RGBA', blend_type=bt)
        L(f, n.inputs[0]) if hasattr(f, 'is_output') else setattr(n.inputs[0], 'default_value', f)
        for i, x in ((6, a), (7, b)): L(x, n.inputs[i]) if hasattr(x, 'is_output') else setattr(n.inputs[i], 'default_value', x)
        return n.outputs[2]
    x = mix(math_n(nt, 'MULTIPLY', math_n(nt, 'MULTIPLY', empty, land), uniform(nt, 'grey', .72)), c.outputs[0], gy.outputs[0]); x = mix(math_n(nt, 'MULTIPLY', ind, uniform(nt, 'itint', .5)), x, (.95, .42, .06, 1)); x = mix(math_n(nt, 'MULTIPLY', have, .62), x, (.95, .47, .10, 1))
    p = nd(nt, 'ShaderNodeBsdfPrincipled'); L(x, p.inputs['Base Color']); L(math_n(nt, 'ADD', math_n(nt, 'MULTIPLY', land, .5), .42), p.inputs['Roughness']); p.inputs['Specular IOR Level'].default_value = .10
    dn = uniform(nt, 'night', 1.); reb = math_n(nt, 'MULTIPLY', lights, have); em = math_n(nt, 'MULTIPLY', lights, math_n(nt, 'MAXIMUM', lit, have)); em = math_n(nt, 'MULTIPLY', em, dn)
    e1 = mix(front, (1, .62, .22, 1), (1, .25, .12, 1)); L(e1, p.inputs['Emission Color']); fl = math_n(nt, 'MULTIPLY', math_n(nt, 'MULTIPLY', front, lights), 7.0); ed = math_n(nt, 'MULTIPLY', edge, 1.3); hot = math_n(nt, 'MULTIPLY', math_n(nt, 'MULTIPLY', front, land), uniform(nt, 'flash', .35)); L(math_n(nt, 'ADD', math_n(nt, 'ADD', math_n(nt, 'MULTIPLY', em, 4.0), fl), math_n(nt, 'ADD', ed, hot)), p.inputs['Emission Strength'])
    # region that stops answering (last beat): blackout inside a circle
    d2 = nd(nt, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); L(no.outputs[0], d2.inputs[0]); d2.inputs[1].default_value = sph(4., 47., 1.0); a2 = math_n(nt, 'ARCCOSINE', d2.outputs['Value']); bl = math_n(nt, 'MULTIPLY', math_n(nt, 'SUBTRACT', 1.0, sstep(nt, a2, .12, .20)), uniform(nt, 'black', 0.)); bl = math_n(nt, 'MULTIPLY', bl, land); red = nd(nt, 'ShaderNodeEmission'); red.inputs[0].default_value = (.55, .02, .02, 1); L(uniform(nt, 'redk', .3), red.inputs[1]); ms = nd(nt, 'ShaderNodeMixShader'); L(math_n(nt, 'MULTIPLY', bl, .96), ms.inputs[0]); L(p.outputs[0], ms.inputs[1]); L(red.outputs[0], ms.inputs[2])
    o = nd(nt, 'ShaderNodeOutputMaterial'); L(ms.outputs[0], o.inputs[0]); m.cycles.emission_sampling = 'NONE'; return m
def emit_mat(name, col, uni=None, k=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = nd(nt, 'ShaderNodeEmission'); e.inputs[0].default_value = col; o = nd(nt, 'ShaderNodeOutputMaterial'); out = e.outputs[0]
    if uni: tr = nd(nt, 'ShaderNodeBsdfTransparent'); ms = nd(nt, 'ShaderNodeMixShader'); nt.links.new(uniform(nt, uni, 1.), ms.inputs[0]); nt.links.new(tr.outputs[0], ms.inputs[1]); nt.links.new(out, ms.inputs[2]); out = ms.outputs[0]
    e.inputs[1].default_value = k; nt.links.new(out, o.inputs[0]); m.cycles.emission_sampling = 'NONE'; return m
def lines(name, rings, r, w, mat):
    """ribbons lying on the sphere (camera facing enough from above), one mesh"""
    V, F, n = [], [], 0
    for g in rings:
        a = np.array(g, float); 
        if len(a) < 2: continue
        P = sph(a[:, 0], a[:, 1], 1.0) * (r + 2.6 * hgt(a[:, 0], a[:, 1]) ** 1.15)[:, None]; t = np.gradient(P, axis=0); s = np.cross(t, P); s /= np.linalg.norm(s, axis=1, keepdims=True) + 1e-9; k = len(P); V += [P - s * w / 2, P + s * w / 2]; F += [(n + i, n + i + 1, n + k + i + 1, n + k + i) for i in range(k - 1)]; n += 2 * k
    me = bpy.data.meshes.new(name); me.from_pydata(np.concatenate(V).tolist(), [], F); me.materials.append(mat); o = inst(me); o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False; return o
def dens(P, step=1.0):
    out = [P[0]]
    for a, b in zip(P, P[1:]): n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / step)); out += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
    return np.array(out, float)
def route(P, h=0.):
    q = dens(P, .6)
    for _ in range(26): q[1:-1] = .5 * q[1:-1] + .25 * (q[:-2] + q[2:])
    v = sph(q[:, 0], q[:, 1], 1.0); n = len(v); s = np.linspace(0, 1, n); return v * (R + .35 + h * np.sin(PI * s))[:, None]
def gc(a, b, h):
    p, q = sph(*a, 1.0), sph(*b, 1.0); w = math.acos(np.clip(p @ q, -1, 1)); s = np.linspace(0, 1, 60)[:, None]; v = (np.sin((1 - s) * w) * p + np.sin(s * w) * q) / math.sin(w); return v * (R + .5 + h * np.sin(PI * s) ** .8)
class Trail:
    def __init__(s, P, t0, dur, w, mat, me, size):
        s.P, s.t0, s.dur, s.w = P, t0, dur, w; s.L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); s.L /= s.L[-1]; s.n = 48; m = bpy.data.meshes.new('trail'); m.vertices.add(2 * s.n); k = [(i, i + 1, s.n + i + 1, s.n + i) for i in range(s.n - 1)]; m.from_pydata([(0, 0, 0)] * 0, [], []) if False else None; m.clear_geometry(); m.from_pydata([(0, 0, 0)] * (2 * s.n), [], k); m.materials.append(mat); s.me = m; s.tr = inst(m); s.tr.visible_shadow = False; s.o = inst(me); s.size = size
    def at(s, u): return np.stack([np.interp(u, s.L, s.P[:, i]) for i in range(3)], -1)
    def update(s, t):
        x = (t - s.t0) / s.dur; u = float(np.clip(x, 0, 1)); u = u * .25 + .75 * u * u * (3 - 2 * u); vis = 0 < x < 1.25; s.o.hide_render = not (0 < x < 1.02); s.tr.hide_render = not vis
        if not vis: return
        tail = max(0, u - .55) if x < 1 else .45 + .55 * min(1, (x - 1) * 4); q = np.linspace(tail, max(u, tail + 1e-3), s.n); P = s.at(q); T_ = s.at(np.minimum(q + .004, 1)) - s.at(np.maximum(q - .004, 0)); d = np.cross(T_, P); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9; w = s.w * np.linspace(.05, 1, s.n)[:, None]; s.me.vertices.foreach_set('co', np.concatenate([P - d * w / 2, P + d * w / 2]).astype(np.float32).ravel()); s.me.update()
        p = P[-1]; f = T_[-1] / (np.linalg.norm(T_[-1]) + 1e-9); up = p / np.linalg.norm(p); r = np.cross(f, up); r /= np.linalg.norm(r); up = np.cross(r, f); k = s.size * min(1, x * 9 + .1) * (1 if x < .95 else max(.02, (1.02 - x) / .07)); M = np.eye(4); M[:3, 0], M[:3, 1], M[:3, 2], M[:3, 3] = r * k, f * k, up * k, p; s.o.matrix_world = mat4(M)
def plane_mesh():
    m = MB(); w = lin('#f6f4ee', .6); o = lin('#f07f1a', .6); b = MB().loft([(-1, .03, .03), (-.75, .1, .1), (.6, .11, .11), (.9, .06, .06), (1, .01, .01)], w, 8); m.merge(b, np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, -1, 0, 0], [0, 0, 0, 1]], float))
    for s in (-1, 1): m.add([(s * .08, .25, 0), (s * .08, -.12, 0), (s * 1.0, -.42, .06), (s * 1.0, -.28, .06)], [(0, 1, 2, 3), (3, 2, 1, 0)], w); m.add([(s * .04, -.72, .02), (s * .04, -.92, .02), (s * .38, -1.02, .04), (s * .38, -.92, .04)], [(0, 1, 2, 3), (3, 2, 1, 0)], w); m.box(s * .4, .06, -.1, .09, .24, .09, o, bottom=True)
    m.add([(0, -.65, .08), (0, -.95, .08), (0, -1.05, .42), (0, -.92, .42)], [(0, 1, 2, 3), (3, 2, 1, 0)], o); return m.mesh('plane')
def ship_mesh():
    m = MB(); m.add([(-.2, -1, .28), (.2, -1, .28), (.24, .5, .28), (0, 1.05, .34), (-.24, .5, .28), (-.14, -.95, -.05), (.14, -.95, -.05), (.17, .45, -.05), (0, .85, -.05), (-.17, .45, -.05)], [(0, 1, 2, 3, 4), (5, 6, 1, 0), (6, 7, 2, 1), (7, 8, 3, 2), (8, 9, 4, 3), (9, 5, 0, 4)], [lin('#8d5a48')] + [lin('#c8371f', .6)] * 5); m.box(0, -.72, .28, .3, .22, .42, lin('#f6f4ee')); r = np.random.default_rng(1)
    for i in range(5):
        for x in (-.11, 0, .11): m.box(x, -.45 + i * .2, .28, .1, .18, .1 * r.integers(1, 4), lin(CONT[r.integers(10)], .8))
    return m.mesh('ship')
def build(shot):
    S = {'shot': shot}; rng = np.random.default_rng(11); main_material((0, 0, 0, 1), 1e7); w = bpy.data.worlds.new('W'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); b1, b2 = nd(nt, 'ShaderNodeBackground'), nd(nt, 'ShaderNodeBackground'); b1.inputs[0].default_value = (.30, .42, .75, 1); b1.inputs[1].default_value = 1.0; nt.links.new(uniform(nt, 'amb', .3), b1.inputs[1]); b2.inputs[0].default_value = (.004, .008, .022, 1); lp = nd(nt, 'ShaderNodeLightPath'); ms = nd(nt, 'ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Camera Ray'], ms.inputs[0]); nt.links.new(b1.outputs[0], ms.inputs[1]); nt.links.new(b2.outputs[0], ms.inputs[2]); o = nd(nt, 'ShaderNodeOutputWorld'); nt.links.new(ms.outputs[0], o.inputs[0])
    AB, DB = (50, 110, -6, 54), (72, 82, 23.5, 33.5); near = shot in 'GCBAIJL'
    patch('world', (-180, 180, -90, 90), 1080, 540, globe_mat('gw', 'g_world.jpg'), sink=[AB]); patch('asia', AB, 700, 700, globe_mat('ga', 'g_asia.jpg', 'g_ind_asia.png'), .0, [DB] if shot == 'G' else None)
    if shot == 'G': patch('delhi', DB, 300, 300, globe_mat('gd', 'g_delhi.jpg', None), .0)
    B = json.load(open(TX + 'borders.json')); lw = dict(A=.30, B=.26, C=.12, G=.12, I=.18, J=.3, L=.22)[shot]
    lines('bo', B['other'], R + .10, lw * .55, emit_mat('mo', (.80, .88, 1., 1), 'bord', .55)); lines('bi', B['india'], R + .16, lw * 1.25, emit_mat('mi', (1, .50, .10, 1), 'ind', 1.5))
    a = bpy.data.materials.new('atm'); a.use_nodes = True; nt = a.node_tree; nt.nodes.clear(); g = nd(nt, 'ShaderNodeNewGeometry'); vd = nd(nt, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); nt.links.new(g.outputs['Normal'], vd.inputs[0]); nt.links.new(g.outputs['Incoming'], vd.inputs[1]); c = math_n(nt, 'ABSOLUTE', vd.outputs['Value']); s_ = math_n(nt, 'SQRT', math_n(nt, 'SUBTRACT', 1.0, math_n(nt, 'MULTIPLY', c, c))); rp = nd(nt, 'ShaderNodeValToRGB'); nt.links.new(s_, rp.inputs[0]); cr = rp.color_ramp; cr.interpolation = 'EASE'; k = R / 104.5
    for i, (p, v) in enumerate([(.0, 0), (.70, .05), (k - .004, .62), (k + .004, .50), (.985, .07), (1.0, 0)]): e_ = cr.elements[i] if i < 2 else cr.elements.new(p); e_.position = p; e_.color = (v, v, v, 1)
    ls = nd(nt, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); nt.links.new(g.outputs['Normal'], ls.inputs[0]); S['atm_sun'] = ls.inputs[1]; day = math_n(nt, 'ADD', math_n(nt, 'MULTIPLY', sstep(nt, ls.outputs['Value'], -.35, .5), .85), .22)
    e = nd(nt, 'ShaderNodeEmission'); e.inputs[0].default_value = (.20, .50, 1, 1); nt.links.new(day, e.inputs[1]); tr = nd(nt, 'ShaderNodeBsdfTransparent'); mx = nd(nt, 'ShaderNodeMixShader'); nt.links.new(math_n(nt, 'MULTIPLY', rp.outputs[0], uniform(nt, 'atm', 1.)), mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); o = nd(nt, 'ShaderNodeOutputMaterial'); nt.links.new(mx.outputs[0], o.inputs[0]); a.cycles.emission_sampling = 'NONE'
    v, f = ico(5); am = bpy.data.meshes.new('atm'); am.from_pydata((v * 104.5).tolist(), [], f); am.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); am.materials.append(a); S['atm'] = inst(am); [setattr(S['atm'], q, False) for q in ('visible_shadow', 'visible_diffuse', 'visible_glossy')]
    st = MB(); d = rng.normal(size=(900, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True)
    for p in d: st.blob(*(p * 3000), rng.uniform(1.1, 2.6) * (1 if rng.random() < .93 else 1.7), shade(lin('#dfe8ff', 0), rng.uniform(.15, .55)), sub=0)
    so = st.obj('stars'); so.visible_diffuse = so.visible_glossy = False
    cm = [cloud(rng, 1.9).mesh(f'c{i}') for i in range(5)]; [c.polygons.foreach_set('use_smooth', np.ones(len(c.polygons), bool)) for c in cm]; S['cl'] = []
    for i in range(210):
        p = rng.normal(size=3); p /= np.linalg.norm(p); la, lo = math.degrees(math.asin(p[2])), math.degrees(math.atan2(p[1], p[0])); di = math.acos(np.clip(p @ IND, -1, 1))
        if di < .30 or abs(la) > 72 or (shot in 'GC' and di < .5): continue
        S['cl'].append((inst(cm[i % 5]), lo, la, rng.uniform(.6, 1.25) * (.8 if shot in 'CIJL' else 1), rng.random() * 6))
    if shot == 'G':   # cloud deck to fall through, over Delhi
        for i in range(64): q = rng.uniform(.10, 1.0) ** .7 * 5.5; an = rng.random() * 6.28; S['cl'].append((inst(cm[i % 5]), 77.2 + q * math.cos(an) * 1.1, 28.6 + q * math.sin(an), rng.uniform(.10, .24), rng.random() * 6, rng.uniform(.6, 1.4)))
    if shot in 'IJL':
        sm, pm = ship_mesh(), plane_mesh(); mt, mp = emit_mat('t1', (.95, .97, 1, 1), None, .8), emit_mat('t2', (1, .62, .18, 1), None, 1.3); S['tr'] = []; z = 1.15 if shot == 'I' else 1.7
        mum, che, koc = (72.3, 18.7), (81., 13.), (75.8, 9.5)
        SR = [([mum, (66, 21), (60.5, 24.6), (56.8, 26.1), (52.6, 26.6), (50.4, 28.2)], 46.0, 3.0), ([mum, (64, 22.2), (60.2, 25), (56.5, 26.5), (53.5, 25.6)], 46.7, 2.7), ([mum, (62, 9), (52, 1), (42, -3.6), (40.4, -4.3)], 47.6, 3.4), ([koc, (62, 6), (52, -6), (42, -10), (40, -14)], 48.2, 3.6), ([koc, (60, 12), (50, 12.6), (43.6, 12.4), (40, 17), (36.2, 24), (33.4, 28.4)], 48.0, 3.8), ([koc, (70, -8), (55, -28), (35, -35.5), (19, -35.4), (12, -22), (8.5, -4), (6.2, 3.6)], 48.6, 5.6), ([che, (88, 8), (95.5, 5.8), (101, 2.4), (103.9, 1.0)], 47.0, 3.6), ([che, (92, 14), (97, 14.8)], 48.4, 2.6), ([che, (90, -6), (105, -22), (114.6, -31.6)], 49.0, 4.4),
              ([(32.4, 31.8), (24, 34.2), (15, 36), (9, 38.4), (5.2, 42.8)], 50.6, 2.4), ([(32.4, 31.6), (26, 34.0), (19.5, 36.6), (18.2, 40.2), (13.2, 44.8)], 50.9, 2.2)]
        if shot == 'I': SR += [([mum, (65, 20), (60.3, 24.4), (56.7, 26.2), (51.8, 26.7)], 49.0, 2.6), ([mum, (64, 14), (54, 13.2), (44, 11.9), (41, 15.6)], 49.8, 3)]
        PL = [((77.2, 28.6), (55.3, 25.2), 46.4, 2.2), ((72.9, 19.1), (36.8, -1.3), 48.4, 2.8), ((77.2, 28.6), (31.2, 30.), 48.7, 2.8), ((77.2, 28.6), (39, 9), 49.2, 2.6), ((77.2, 28.6), (12.5, 41.9), 50.0, 3.0), ((77.2, 28.6), (2.3, 48.8), 50.4, 3.2), ((77.2, 28.6), (-.4, 51.5), 50.9, 3.2), ((80.2, 13), (103.8, 1.3), 47.4, 2.8), ((88.4, 22.6), (100.5, 13.7), 47.9, 2.2), ((77.2, 28.6), (37.6, 55.7), 50.6, 3)]
        CT = [(77.2, 28.6), (72.9, 19.1), (55.3, 25.2), (36.8, -1.3), (31.2, 30.), (12.5, 41.9), (2.3, 48.8), (103.8, 1.3), (121.4, 31.2), (28, -26), (139.7, 35.7), (151, -33.8), (3.4, 6.5), (37.6, 55.7), (-46.6, -23.5), (-3.7, 40.4), (18, 59), (69, 41)]
        if shot != 'I':
            for i in range(120): a_, b_ = rng.choice(9 if i < 40 else len(CT), 2, replace=False); t0 = 51.6 + i * .102; PL.append((CT[a_], CT[b_], t0, rng.uniform(1.7, 2.6)))
        for P, t0, du in SR: S['tr'].append(Trail(route(P), t0, du, .42 * z, mt, sm, 1.35 * z))
        for a_, b_, t0, du in PL: dd = math.acos(np.clip(sph(*a_, 1.) @ sph(*b_, 1.), -1, 1)); S['tr'].append(Trail(gc(a_, b_, 5 + 13 * dd), t0, du, .30 * z, mp, pm, 1.25 * z))
    S['sun'] = sun(0, 0, 3.6, (1, .95, .86), 1.0); S['cam'] = camera(32, .01, 9000); return S
# camera: target lon, lat, altitude (radii of 100, log), tilt (deg from vertical), heading
CAM = {'A': [(0, (28, 20, 215, 6, -8)), (1.3, (43, 20, 196, 8, -6)), (2.7, (60, 20, 176, 11, -4)), (4.0, (74, 20, 160, 14, -2))],
 'B': [(4.0, (100, 14, 118, 34, 26)), (5.6, (92, 17, 104, 31, 18)), (7.1, (86, 19, 92, 28, 11)), (8.5, (81, 20.5, 82, 25, 5))],
 'C': [(8.5, (90, 27, 40, 47, 30)), (9.9, (85, 27.5, 38.5, 46, 18)), (11.2, (79.5, 27.5, 37.5, 44, 6)), (12.5, (74, 27, 37, 41, -6))],
 'G': [(12.5, (78.5, 22, 92, 26, 8)), (13.7, (77.6, 25.5, 40, 25, 5)), (14.9, (77.25, 27.9, 11.5, 24, 2)), (16.0, (77.2, 28.5, 2.9, 22, 0)), (17.0, (77.2, 28.66, .62, 18, 0)), (17.6, (77.2, 28.7, .30, 16, 0))],
 'I': [(44.6, (76, 19, 56, 30, 4)), (46.5, (66, 20, 58, 34, -4)), (48.6, (52, 17, 74, 36, -12)), (50.6, (38, 25, 82, 34, -10)), (52.4, (24, 33, 84, 32, -6))],
 'J': [(52.3, (96, 8, 205, 10, 0)), (54.2, (72, 13, 214, 9, 0)), (56.2, (45, 16, 222, 8, 0)), (58.1, (18, 18, 226, 8, 0))],
 'L': [(58.0, (34, 28, 150, 20, -4)), (59.8, (19, 38, 105, 26, -2)), (61.8, (9, 44, 76, 30, 1)), (64.0, (2, 47, 62, 33, 4))]}
_cs = {}
def cam_at(shot, t):
    if shot not in _cs: _cs[shot] = Spl([(a, (*b[:2], math.log(b[2]), *b[3:])) for a, b in CAM[shot]])
    lo, la, h, ti, hd = _cs[shot](t); h = math.exp(h); P = sph(lo, la, 1.0); e = np.array([-math.sin(math.radians(lo)), math.cos(math.radians(lo)), 0]); n = np.cross(P, e); fw = n * math.cos(math.radians(hd)) + e * math.sin(math.radians(hd)); ti = math.radians(ti); return P * R + (P * math.cos(ti) - fw * math.sin(ti)) * h, P * R, fw * math.cos(ti) + P * math.sin(ti), h
def update(S, shot, t):
    pos, tgt, up, h = cam_at(shot, t); look(S['cam'], pos, tgt, up=up); P = pos / np.linalg.norm(pos)
    # sun: night in A, sunrise in B, morning after
    base = np.degrees(np.arctan2(tgt[1], tgt[0])); az = dict(A=lambda: 150 + 3 * t, B=lambda: 165 - 95 * smooth(t, 4.0, 7.6), C=lambda: 118, G=lambda: 112, I=lambda: 88 - 5 * (t - 44.6), J=lambda: 96 - 14 * (t - 52.3), L=lambda: base + 62)[shot](); el = dict(A=12, B=16, C=30, G=26, I=24, J=20, L=30)[shot]; lon0 = az if shot in 'ABCGIJL' else 0
    d = sph(float(lon0), el, 1.0); S['sun'].rotation_quaternion = Vector(-d).to_track_quat('-Z', 'Y'); S['atm_sun'].default_value = tuple(d)
    ang = 1.95 - 2.0 * smooth(t, .3, 3.3) if shot == 'A' else -1.; setu('wave', ang if ang > .02 else -1.); setu('amb', dict(A=.24, B=.30, L=.42).get(shot, .5)); nn = dict(A=1.0, B=1.0 - .75 * float(smooth(t, 4.6, 7.4)), C=.12, G=.1, I=.35, J=.75, L=.9)[shot]; setu('night', nn)
    setu('grey', dict(A=.55, B=.7, C=.7, G=.72 * (1 - .9 * float(smooth(t, 14.2, 15.8))), I=.5, J=.42, L=.45)[shot]); setu('itint', dict(A=.42, B=.42, C=.42, G=.42 * (1 - float(smooth(t, 13.8, 15.4))), I=.55, J=.6, L=.6)[shot]); setu('flash', .45 if shot == 'A' else 0)
    setu('settled', settled(year_at(t)) if shot in 'IJL' else 0.); setu('bord', dict(A=.35 * (1 - float(smooth(t, 1.2, 3.4))), C=.75 * (1 - float(smooth(t, 9.4, 11.6))) + .08).get(shot, .06)); setu('ind', 1.0 if shot != 'G' else 1 - float(smooth(t, 14.4, 15.6)))
    setu('atm', float(np.clip((h - 9) / 25, 0, 1))); S['atm'].hide_render = h < 9.5
    pulse = .5 + .5 * math.sin((t - 60) * 5.2); setu('black', float(smooth(t, 60.0, 60.35)) if shot == 'L' else 0); setu('redk', .06 + .9 * pulse * pulse)
    for q in S['cl']:
        o, lo, la, s, r = q[:5]; alt = R + 2.0 if len(q) < 6 else R + q[5]; lo2 = lo + .32 * (t % 30) * (1 if len(q) < 6 else .1); p = sph(lo2, la, 1.0); e = np.array([-math.sin(math.radians(lo2)), math.cos(math.radians(lo2)), 0]); n = np.cross(p, e); c, k = math.cos(r) * .3, math.sin(r) * .3; a, b = e * math.cos(c) + n * math.sin(c), n * math.cos(c) - e * math.sin(c); M = np.eye(4); M[:3, 0], M[:3, 1], M[:3, 2], M[:3, 3] = a * s, b * s, p * s * .7, p * alt; o.matrix_world = mat4(M)
    for x in S.get('tr', []): x.update(t)
