# lib.py - mesh builder, materials, camera splines, crowd. Blender 4.5 LTS (bpy). All geometry is made here: no external assets.
import bpy, math, numpy as np
from mathutils import Matrix, Vector
FPS = 60
PI = math.pi

def lin(h, a=1.0):
    """'#rrggbb' -> linear rgba. a: 1 matte, .6 paint, .3 glass, 0 light"""
    if not isinstance(h, str): return tuple(h[:3]) + (a if len(h) < 4 else h[3],)
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (a,)
def shade(c, k): return tuple(min(1, x * k) for x in c[:3]) + (c[3],)
def T(x=0, y=0, z=0, rz=0, s=1):
    c, q = math.cos(rz) * s, math.sin(rz) * s
    return np.array([[c, -q, 0, x], [q, c, 0, y], [0, 0, s, z], [0, 0, 0, 1]], float)

_ico = {}
def ico(sub=1):
    if sub not in _ico:
        g = (1 + 5 ** .5) / 2
        v = [(-1, g, 0), (1, g, 0), (-1, -g, 0), (1, -g, 0), (0, -1, g), (0, 1, g), (0, -1, -g), (0, 1, -g), (g, 0, -1), (g, 0, 1), (-g, 0, -1), (-g, 0, 1)]
        f = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
        v = [np.array(p) / np.linalg.norm(p) for p in v]
        for _ in range(sub):
            m, nf = {}, []
            def mid(a, b):
                k = (min(a, b), max(a, b))
                if k not in m: p = v[a] + v[b]; v.append(p / np.linalg.norm(p)); m[k] = len(v) - 1
                return m[k]
            for a, b, c in f: d, e, h = mid(a, b), mid(b, c), mid(c, a); nf += [(a, d, h), (b, e, d), (c, h, e), (d, e, h)]
            f = nf
        _ico[sub] = (np.array(v), f)
    return _ico[sub]

class MB:
    def __init__(s): s.v, s.f, s.c, s.n = [], [], [], 0
    def add(s, v, f, col, M=None):
        v = np.asarray(v, float)
        if M is not None: v = v @ M[:3, :3].T + M[:3, 3]
        n = s.n; s.v.append(v); s.f += [tuple(i + n for i in q) for q in f]; s.n += len(v)
        s.c += (col if isinstance(col, list) else [col] * len(f))
        return s
    def box(s, x, y, z, sx, sy, sz, col, M=None, top=1.0, topc=None, bottom=False):
        """centre x,y; base z"""
        a, b = sx / 2, sy / 2; t = top if isinstance(top, tuple) else (top, top); c, d = a * t[0], b * t[1]
        v = [(x - a, y - b, z), (x + a, y - b, z), (x + a, y + b, z), (x - a, y + b, z), (x - c, y - d, z + sz), (x + c, y - d, z + sz), (x + c, y + d, z + sz), (x - c, y + d, z + sz)]
        f = [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)] + ([(3, 2, 1, 0)] if bottom else [])
        return s.add(v, f, [topc or col] + [col] * (len(f) - 1), M)
    def loft(s, rings, col, seg=8, M=None, cap=True, rot=0.0, cols=None):
        """rings: (z, rx, ry, cx, cy)"""
        v, f, cc = [], [], []
        for r in rings:
            z, rx = r[0], r[1]; ry = r[2] if len(r) > 2 else rx; cx = r[3] if len(r) > 3 else 0; cy = r[4] if len(r) > 4 else 0
            for i in range(seg): a = 2 * PI * i / seg + rot; v.append((cx + rx * math.cos(a), cy + ry * math.sin(a), z))
        for k in range(len(rings) - 1):
            for i in range(seg): j = (i + 1) % seg; f.append((k * seg + i, k * seg + j, (k + 1) * seg + j, (k + 1) * seg + i)); cc.append(cols[k] if cols else col)
        if cap: f.append(tuple((len(rings) - 1) * seg + i for i in range(seg))); f.append(tuple(reversed(range(seg)))); cc += [cols[-1] if cols else col, cols[0] if cols else col]
        return s.add(v, f, cc, M)
    def cyl(s, x, y, z, r, h, col, seg=8, M=None, r2=None): return s.loft([(z, r, r, x, y), (z + h, r if r2 is None else r2, r if r2 is None else r2, x, y)], col, seg, M)
    def tube(s, a, b, r, col, seg=5, M=None):
        a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.linalg.norm(d); d /= L
        u = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)); u /= np.linalg.norm(u); w = np.cross(d, u)
        v = [p + r * (math.cos(2 * PI * i / seg) * u + math.sin(2 * PI * i / seg) * w) for p in (a, b) for i in range(seg)]
        return s.add(v, [(i, i + seg, (i + 1) % seg + seg, (i + 1) % seg) for i in range(seg)], col, M)
    def prism(s, prof, x0, x1, col, M=None, side=None):
        """profile [(y,z)] counter-clockwise seen from +x, extruded along x"""
        n = len(prof); v = [(x0, y, z) for y, z in prof] + [(x1, y, z) for y, z in prof]
        f = [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
        f = [tuple(reversed(q)) for q in f] + [tuple(range(n, 2 * n)), tuple(reversed(range(n)))]
        return s.add(v, f, [col] * n + [side or col] * 2, M)
    def quad(s, a, b, c, d, col, M=None): return s.add([a, b, c, d], [(0, 1, 2, 3)], col, M)
    def blob(s, x, y, z, r, col, rng=None, sq=1.0, jit=.12, sub=1, M=None, two=None):
        v, f = ico(sub); v = v.copy()
        if rng is not None: v *= (1 + jit * (rng.random(len(v)) * 2 - 1))[:, None]
        w = v * [r, r, r * sq] + [x, y, z]
        col = [col if (two is None or v[q[0]][2] > -.2) else two for q in f]
        return s.add(w, f, col, M)
    def merge(s, o, M=None, k=None):
        if not o.v: return s
        v = np.concatenate(o.v); v = v if M is None else v @ M[:3, :3].T + M[:3, 3]; n = s.n
        s.v.append(v); s.f += [tuple(i + n for i in q) for q in o.f]; s.c += o.c if k is None else [shade(c, k) for c in o.c]; s.n += len(v); return s
    def mesh(s, name):
        me = bpy.data.meshes.new(name); v = np.concatenate(s.v).astype(np.float32)
        ls = np.fromiter((len(q) for q in s.f), np.int32, len(s.f)); lo = np.fromiter((i for q in s.f for i in q), np.int32, int(ls.sum()))
        me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(len(lo)); me.loops.foreach_set('vertex_index', lo)
        me.polygons.add(len(ls)); me.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(ls)[:-1]]).astype(np.int32))
        me.update(calc_edges=True)
        at = me.attributes.new('Col', 'FLOAT_COLOR', 'FACE'); at.data.foreach_set('color', np.asarray(s.c, np.float32).ravel())
        me.polygons.foreach_set('use_smooth', np.zeros(len(ls), bool)); me.materials.append(MAT['m']); return me
    def obj(s, name, M=None): return inst(s.mesh(name), M, name)

def mat4(M): return Matrix([list(map(float, r)) for r in M])
def inst(me, M=None, name=None):
    o = bpy.data.objects.new(name or me.name, me); bpy.context.scene.collection.objects.link(o)
    if M is not None: o.matrix_world = mat4(M)
    return o

_txt = {}
def text_mb(txt, size, col, font=None, depth=.03):
    """flat text facing -y, centred on x, base z=0"""
    k = (txt, font)
    if k not in _txt:
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = txt; cu.align_x = 'CENTER'; cu.resolution_u = 2
        if font: cu.font = bpy.data.fonts.load(font, check_existing=True)
        o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); v = [(p.co.x, -.0, p.co.y) for p in me.vertices]; f = [tuple(p.vertices) for p in me.polygons]
        _txt[k] = (np.array(v) if v else np.zeros((0, 3)), f); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); bpy.data.curves.remove(cu)
    v, f = _txt[k]; m = MB(); m.add(v * size - [0, depth, 0], f, col); return m

# ------------------------------------------------------------------ materials
MAT, U = {}, {}
def nd(nt, t, **k):
    n = nt.nodes.new(t)
    for a, b in k.items():
        if a[0] == 'i' and a[1:].isdigit(): n.inputs[int(a[1:])].default_value = b
        else: setattr(n, a, b)
    return n
def math_n(nt, op, a, b=None, c=None, clamp=False):
    n = nd(nt, 'ShaderNodeMath', operation=op, use_clamp=clamp)
    for i, x in enumerate((a, b, c)):
        if x is None: continue
        if hasattr(x, 'is_output') or hasattr(x, 'links'): nt.links.new(x, n.inputs[i])
        else: n.inputs[i].default_value = x
    return n.outputs[0]
def uniform(nt, name, v=0.0):
    n = nd(nt, 'ShaderNodeValue'); n.outputs[0].default_value = v; n.name = n.label = 'U_' + name; U.setdefault(name, []).append(n); return n.outputs[0]
def setu(name, v):
    for n in U.get(name, []): n.outputs[0].default_value = float(v)
def sstep(nt, x, a, b):
    m = nd(nt, 'ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); nt.links.new(x, m.inputs[0])
    for i, q in ((1, a), (2, b)):
        if hasattr(q, 'is_output'): nt.links.new(q, m.inputs[i])
        else: m.inputs[i].default_value = q
    return m.outputs[0]
def haze(nt, sh, haze_col, dist, mx=.92, start=0.0):
    """aerial perspective, camera rays only (free: no volume)"""
    cd = nd(nt, 'ShaderNodeCameraData'); lp = nd(nt, 'ShaderNodeLightPath')
    d = math_n(nt, 'MAXIMUM', math_n(nt, 'SUBTRACT', cd.outputs['View Distance'], start), 0.0)
    f = math_n(nt, 'SUBTRACT', 1.0, math_n(nt, 'EXPONENT', math_n(nt, 'DIVIDE', d, -dist)))
    f = math_n(nt, 'MULTIPLY', math_n(nt, 'MULTIPLY', f, mx), lp.outputs['Is Camera Ray'])
    e = nd(nt, 'ShaderNodeEmission'); e.inputs[0].default_value = haze_col; mx_ = nd(nt, 'ShaderNodeMixShader')
    nt.links.new(f, mx_.inputs[0]); nt.links.new(sh, mx_.inputs[1]); nt.links.new(e.outputs[0], mx_.inputs[2]); return mx_.outputs[0]
def main_material(haze_col, dist, emit=2.2, start=0.0):
    m = bpy.data.materials.new('M'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    a = nd(nt, 'ShaderNodeAttribute', attribute_name='Col'); al = a.outputs['Alpha']
    p = nd(nt, 'ShaderNodeBsdfPrincipled'); nt.links.new(a.outputs['Color'], p.inputs['Base Color'])
    nt.links.new(sstep(nt, al, .15, .95), p.inputs['Roughness']); p.inputs['Specular IOR Level'].default_value = .35
    nt.links.new(a.outputs['Color'], p.inputs['Emission Color'])
    nt.links.new(math_n(nt, 'MULTIPLY', math_n(nt, 'LESS_THAN', al, .1), uniform(nt, 'emit', emit)), p.inputs['Emission Strength'])
    o = nd(nt, 'ShaderNodeOutputMaterial'); nt.links.new(haze(nt, p.outputs[0], haze_col, dist, start=start), o.inputs[0]); m.cycles.emission_sampling = 'NONE'; MAT['m'] = m; return m
def water_material(haze_col, dist, deep, shallow, scale=.12, bump=.35, start=0):
    m = bpy.data.materials.new('W'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    g = nd(nt, 'ShaderNodeTexCoord'); n = nd(nt, 'ShaderNodeTexNoise', noise_dimensions='4D'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 3
    nt.links.new(g.outputs['Object'], n.inputs['Vector']); nt.links.new(uniform(nt, 'wt'), n.inputs['W'])
    n2 = nd(nt, 'ShaderNodeTexNoise', noise_dimensions='4D'); n2.inputs['Scale'].default_value = scale * .13; n2.inputs['Detail'].default_value = 2; nt.links.new(g.outputs['Object'], n2.inputs['Vector']); nt.links.new(uniform(nt, 'wt'), n2.inputs['W'])
    r = nd(nt, 'ShaderNodeMix', data_type='RGBA'); nt.links.new(sstep(nt, n2.outputs[0], .38, .62), r.inputs[0]); r.inputs[6].default_value = deep; r.inputs[7].default_value = shallow
    # soft low-poly glints: lighter crests
    r2 = nd(nt, 'ShaderNodeMix', data_type='RGBA'); nt.links.new(math_n(nt, 'MULTIPLY', sstep(nt, n.outputs[0], .60, .68), .45), r2.inputs[0]); nt.links.new(r.outputs[2], r2.inputs[6]); r2.inputs[7].default_value = (.62, .82, .9, 1)
    b = nd(nt, 'ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = 1.2; nt.links.new(n.outputs[0], b.inputs['Height'])
    p = nd(nt, 'ShaderNodeBsdfPrincipled'); nt.links.new(r2.outputs[2], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .28; p.inputs['Specular IOR Level'].default_value = .5; nt.links.new(b.outputs[0], p.inputs['Normal'])
    o = nd(nt, 'ShaderNodeOutputMaterial'); nt.links.new(haze(nt, p.outputs[0], haze_col, dist, start=start), o.inputs[0]); MAT['w'] = m; return m
def world(top, hor, light, strength):
    w = bpy.data.worlds.new('World'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    g = nd(nt, 'ShaderNodeNewGeometry'); sx = nd(nt, 'ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Incoming'], sx.inputs[0]); z = math_n(nt, 'MULTIPLY', sx.outputs[2], -1.0)
    mx = nd(nt, 'ShaderNodeMix', data_type='RGBA'); nt.links.new(sstep(nt, z, -.02, .42), mx.inputs[0]); mx.inputs[6].default_value = hor; mx.inputs[7].default_value = top
    b1 = nd(nt, 'ShaderNodeBackground'); nt.links.new(mx.outputs[2], b1.inputs[0]); b2 = nd(nt, 'ShaderNodeBackground'); b2.inputs[0].default_value = light; b2.inputs[1].default_value = strength
    lp = nd(nt, 'ShaderNodeLightPath'); ms = nd(nt, 'ShaderNodeMixShader'); cam = math_n(nt, 'MAXIMUM', lp.outputs['Is Camera Ray'], lp.outputs['Is Glossy Ray'])
    nt.links.new(cam, ms.inputs[0]); nt.links.new(b2.outputs[0], ms.inputs[1]); nt.links.new(b1.outputs[0], ms.inputs[2]); o = nd(nt, 'ShaderNodeOutputWorld'); nt.links.new(ms.outputs[0], o.inputs[0])
def sun(az, el, strength, col=(1, .93, .82), angle=1.2):
    l = bpy.data.lights.new('Sun', 'SUN'); l.energy = strength; l.color = col; l.angle = math.radians(angle); o = bpy.data.objects.new('Sun', l); bpy.context.scene.collection.objects.link(o)
    a, e = math.radians(az), math.radians(el); d = Vector((-math.cos(e) * math.sin(a), -math.cos(e) * math.cos(a), -math.sin(e))); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('-Z', 'Y'); return o

# ------------------------------------------------------------------ time curves
def smooth(x, a=0., b=1.):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * t * (t * (t * 6 - 15) + 10)
class Spl:
    """C2 cubic spline through (t, vector); end slopes free (or given) - no jerks, no hard starts"""
    def __init__(s, keys, d0=None, d1=None):
        s.t = np.array([k[0] for k in keys], float); s.y = np.array([np.atleast_1d(k[1]) for k in keys], float); n = len(s.t); h = np.diff(s.t); A = np.zeros((n, n)); B = np.zeros_like(s.y)
        A[0, 0] = A[-1, -1] = 1
        for i in range(1, n - 1): A[i, i - 1], A[i, i], A[i, i + 1] = h[i - 1], 2 * (h[i - 1] + h[i]), h[i]; B[i] = 6 * ((s.y[i + 1] - s.y[i]) / h[i] - (s.y[i] - s.y[i - 1]) / h[i - 1])
        if d0 is not None: A[0, :2] = 2 * h[0], h[0]; B[0] = 6 * ((s.y[1] - s.y[0]) / h[0] - np.atleast_1d(d0))
        if d1 is not None: A[-1, -2:] = h[-1], 2 * h[-1]; B[-1] = 6 * (np.atleast_1d(d1) - (s.y[-1] - s.y[-2]) / h[-1])
        s.m = np.linalg.solve(A, B); s.h = h
    def __call__(s, t):
        i = int(np.clip(np.searchsorted(s.t, t) - 1, 0, len(s.h) - 1)); h = s.h[i]; a = (s.t[i + 1] - t) / h; b = (t - s.t[i]) / h
        r = a * s.y[i] + b * s.y[i + 1] + ((a ** 3 - a) * s.m[i] + (b ** 3 - b) * s.m[i + 1]) * h * h / 6; return r if len(r) > 1 else float(r[0])
def look(cam, pos, tgt, roll=0.0, up=(0, 0, 1)):
    p, q = np.array(pos, float), np.array(tgt, float); f = q - p; f /= np.linalg.norm(f); r = np.cross(f, up); r /= np.linalg.norm(r); u = np.cross(r, f)
    if roll: c, s_ = math.cos(roll), math.sin(roll); r, u = r * c + u * s_, u * c - r * s_
    M = np.eye(4); M[:3, 0], M[:3, 1], M[:3, 2], M[:3, 3] = r, u, -f, p; cam.matrix_world = mat4(M)
def camera(lens=28, near=.1, far=20000):
    c = bpy.data.cameras.new('Cam'); c.lens = lens; c.clip_start = near; c.clip_end = far; o = bpy.data.objects.new('Cam', c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; return o

# ------------------------------------------------------------------ crowd: one mesh, recomputed every frame (smooth walk at 60 fps)
SKIN = [lin(c) for c in ('#8d5a3b', '#a56e48', '#b98056', '#7a4a30', '#c9966b', '#96613f')]
HAIR = [lin(c) for c in ('#17120f', '#1d1613', '#241a15', '#17120f', '#6e6a66')]
TOPS = [lin(c) for c in ('#e8e3d6', '#2f5d8c', '#c8452f', '#e9a23b', '#2f7f6b', '#7a3b6e', '#f1efe9', '#d86f8f', '#34495e', '#8fb7d6', '#b9402c', '#5b8c4a', '#f3c84b', '#1f2a36', '#9c5bb0')]
BOTT = [lin(c) for c in ('#2b3442', '#3c4a5e', '#5a5148', '#22262c', '#7c6f5f', '#46566e', '#d9d3c4')]
SARI = [lin(c) for c in ('#c2185b', '#e65100', '#00796b', '#6a1b9a', '#c62828', '#f9a825', '#1565c0', '#ad1457', '#2e7d32', '#ef6c00')]
P_BODY, P_HEAD, P_UAL, P_UAR, P_LAL, P_LAR, P_ULL, P_ULR, P_LLL, P_LLR, P_SK = range(11)
SH_Z, HIP_Z, KN_Z, EL_Z, NK_Z, SHX, HPX = 1.40, .90, .48, 1.13, 1.47, .205, .095
class Person:
    """one body type: list of parts with colour slots (0 skin 1 hair 2 top 3 bottom 4 accent 5 shoes 6 phone/black 7 white)"""
    def __init__(s, kind):
        s.v, s.f, s.pt, s.cs, n = [], [], [], [], 0; s.kind = kind
        def put(mb, part):
            nonlocal n
            v = np.concatenate(mb.v); s.v.append(v); s.f += [tuple(i + n for i in q) for q in mb.f]; s.cs += mb.c; s.pt += [part] * len(v); n += len(v)
        def L(r, c, p, seg=8, **k): put(MB().loft(r, c, seg, **k), p)
        fem = kind in ('sari', 'salwar', 'girl', 'wsuit')
        # head
        L([(1.44, .05, .05), (1.52, .052, .055)], 0, P_HEAD, 6)
        L([(1.51, .045, .055, 0, .012), (1.545, .078, .092, 0, .01), (1.62, .09, .104), (1.69, .086, .1), (1.745, .055, .066)], 0, P_HEAD, 10)
        m = MB(); m.box(-.034, .1, 1.628, .02, .012, .024, 6); m.box(.034, .1, 1.628, .02, .012, .024, 6); m.box(0, .108, 1.588, .022, .03, .034, 0, top=.6); put(m, P_HEAD)
        if kind == 'turban': L([(1.655, .1, .115, 0, -.004), (1.70, .118, .134, 0, -.01), (1.775, .098, .112, 0, -.014), (1.80, .04, .05, 0, -.014)], 4, P_HEAD, 10); L([(1.50, .03, .03, 0, .07), (1.56, .075, .05, 0, .066), (1.60, .08, .04, 0, .05)], 1, P_HEAD, 8)
        elif kind == 'cap': L([(1.68, .096, .11), (1.75, .08, .092), (1.775, .03, .04)], 4, P_HEAD, 10); m = MB(); m.box(0, .13, 1.688, .13, .09, .014, 4); put(m, P_HEAD)
        else:
            L([(1.645, .098, .106, 0, -.018), (1.70, .1, .114, 0, -.012), (1.76, .074, .086, 0, -.008), (1.785, .03, .036, 0, -.006)], 1, P_HEAD, 10)
            if fem: L([(1.30 if kind != 'sari' else 1.50, .05, .022, 0, -.11), (1.5, .078, .036, 0, -.096), (1.70, .085, .05, 0, -.07)], 1, P_HEAD, 8)
            if kind == 'sari': L([(1.52, .02, .02, 0, -.13), (1.565, .05, .045, 0, -.135), (1.61, .02, .02, 0, -.13)], 1, P_HEAD, 6)
        # torso
        w = .165 if fem else .195
        L([(.88, w * .92, .115), (1.02, w * .82 if fem else w * .93, .10), (1.22, w, .118), (1.38, w * 1.08, .11), (1.455, w * .55, .075)], 2, P_BODY, 10)
        if kind in ('kurta', 'turban', 'salwar'): L([(.60, w * 1.22, .15), (.90, w, .122)], 2, P_SK, 10)
        if kind == 'suit': L([(.80, .2, .13), (.9, .192, .122)], 2, P_BODY, 10); m = MB(); m.box(0, .117, 1.2, .07, .012, .24, 7, top=1.5); m.box(0, .125, 1.16, .028, .012, .27, 4); put(m, P_BODY)
        if kind == 'sari':
            L([(.06, .235, .2), (.35, .205, .175), (.90, .17, .125)], 2, P_SK, 12); m = MB()
            m.add([(-.17, .12, .92), (.02, .135, .9), (.19, .09, 1.44), (.10, .1, 1.47), (.19, -.1, 1.44), (.1, -.09, 1.47), (.2, -.15, .62), (.02, -.16, .62)], [(0, 1, 2, 3), (3, 2, 4, 5), (5, 4, 6, 7)], 4); put(m, P_BODY)
        if kind == 'salwar': m = MB(); m.add([(-.1, .125, 1.4), (-.17, .13, 1.02), (-.08, .14, 1.0), (-.03, .125, 1.42), (.1, .125, 1.4), (.17, .13, 1.0), (.08, .14, .98), (.03, .125, 1.42)], [(0, 1, 2, 3), (7, 6, 5, 4)], 4); put(m, P_BODY)
        if kind in ('tee', 'girl', 'cap'): m = MB(); m.box(0, -.16, 1.02, .24, .12, .34, 4, top=(.85, .7), bottom=True); put(m, P_BODY)   # backpack
        # arms
        sl = 0 if kind in ('tee', 'cap', 'girl', 'sari') else 2
        for sx, ua, la in ((-1, P_UAL, P_LAL), (1, P_UAR, P_LAR)):
            L([(EL_Z, .038, .04, sx * (SHX + .02)), (1.26, .048, .05, sx * (SHX + .012)), (1.43, .05, .055, sx * (SHX - .02))], 2, ua, 7)
            L([(.90, .026, .03, sx * (SHX + .035), .015), (EL_Z + .01, .037, .039, sx * (SHX + .02))], sl, la, 7); L([(.815, .02, .034, sx * (SHX + .037), .02), (.905, .03, .036, sx * (SHX + .035), .015)], 0, la, 6)
            if kind != 'sari':
                a, b = (P_ULL, P_LLL) if sx < 0 else (P_ULR, P_LLR)
                L([(KN_Z - .01, .062, .066, sx * HPX), (.7, .078, .088, sx * HPX), (.93, .088, .108, sx * (HPX - .008))], 3, a, 8); L([(.06, .045, .05, sx * HPX), (KN_Z + .01, .062, .066, sx * HPX)], 3, b, 8)
            else: a, b = (P_ULL, P_LLL) if sx < 0 else (P_ULR, P_LLR)
            m = MB(); m.box(sx * HPX, .045, 0, .092, .25, .075, 5, top=(.85, .72)); put(m, b)
        m = MB(); m.box(SHX + .037, .045, .775, .078, .014, .155, 6, bottom=True); m.quad((SHX + .003, .036, .785), (SHX + .003, .036, .92), (SHX + .071, .036, .92), (SHX + .071, .036, .785), 8); put(m, P_LAR); s.nph = 12
        s.v = np.concatenate(s.v); s.pt = np.array(s.pt); s.nv = len(s.v)
KINDS = ['shirt', 'kurta', 'sari', 'salwar', 'suit', 'tee', 'girl', 'turban', 'cap', 'wsuit']
KW = np.array([.2, .12, .13, .13, .09, .12, .09, .04, .05, .03])
_P = {}
def rotx(P, mask, piv, a):
    """P (N,K,3): rotate the masked vertices about the x axis through piv=(y,z) by a (N)"""
    y = P[:, mask, 1] - piv[0]; z = P[:, mask, 2] - piv[1]; c, s = np.cos(a)[:, None], np.sin(a)[:, None]; P[:, mask, 1] = piv[0] + y * c - z * s; P[:, mask, 2] = piv[1] + y * s + z * c
class Crowd:
    """people: dict arrays x,y,yaw,speed, stop (time they stop), look (0..1), phone(0/1). Path = straight walk from (x,y)."""
    def __init__(s, name, ppl, rng, kinds=None):
        s.g = []; N = len(ppl); k = rng.choice(len(KINDS), N, p=KW / KW.sum()) if kinds is None else np.array(kinds); s.obj = None; F, C, off = [], [], 0
        for i, kd in enumerate(KINDS):
            idx = np.where(k == i)[0]
            if not len(idx): continue
            if kd not in _P: _P[kd] = Person(kd)
            p = _P[kd]; A = {q: np.array([ppl[j].get(q, d) for j in idx], float) for q, d in dict(x=0, y=0, z=0, yaw=0, speed=0, stop=1e9, t0=0, look=0, phone=0, call=0, turn=0, wave=0).items()}
            A['ph'] = rng.random(len(idx)) * 6.28; A['sc'] = rng.uniform(.93, 1.06, len(idx)) * (.96 if kd in ('sari', 'salwar', 'girl', 'wsuit') else 1); A['r'] = rng.random(len(idx))
            for j in range(len(idx)):
                pal = {0: SKIN[rng.integers(len(SKIN))], 1: HAIR[rng.integers(len(HAIR))], 2: (SARI if kd in ('sari', 'salwar') else TOPS)[rng.integers(10)], 3: BOTT[rng.integers(len(BOTT))], 4: (SARI + TOPS)[rng.integers(20)], 5: lin('#2a2320') if rng.random() < .7 else lin('#e9e6df'), 6: lin('#101216', .4), 7: lin('#f2f0ea'), 8: lin('#a9d8ff', 0)}
                if kd in ('suit', 'wsuit'): pal[2] = pal[3] = lin(('#26303d', '#3a3f47', '#4a3b32', '#1d2733')[rng.integers(4)])
                F += [tuple(q + off for q in f) for f in p.f]; C += [pal[c] for c in p.cs]; off += p.nv
            s.g.append((p, A))
        m = MB(); m.v = [np.zeros((off, 3))]; m.f, m.c, m.n = F, C, off; s.me = m.mesh(name); s.obj = inst(s.me, None, name); s.name = name
    def verts(s, t):
        out = []
        for p, A in s.g:
            N = len(A['x']); tt = t - A['t0']; dec = 1.1; v0 = A['speed']; ts = A['stop'] - A['t0']; u = np.clip((tt - ts) / dec, 0, 1); go = 1 - (u * u * (3 - 2 * u)); d = v0 * np.where(tt < ts, tt, ts + dec * (u - u ** 3 + u ** 4 / 2)); sp = go * (v0 > 0)
            ph = A['ph'] + d * 2 * PI / 1.42; P = np.repeat(p.v[None], N, 0); pt = p.pt; idle = .02 * np.sin(t * (1.1 + A['r']) + A['ph'])
            sw = .48 * sp * np.minimum(v0 / 1.25, 1.25); S = np.sin(ph)
            for ul, ll, q in ((P_ULL, P_LLL, 0.), (P_ULR, P_LLR, PI)):
                a = sw * np.sin(ph + q); kn = -(sw * 1.35) * np.clip(np.sin(ph + q + 2.2), 0, 1) - .04 * sp; rotx(P, pt == ll, (0, KN_Z), kn); rotx(P, np.isin(pt, (ul, ll)), (0, HIP_Z), a)
            lk = smooth(t, A['stop'] + .5 + .8 * A['r'], A['stop'] + 1.35 + .8 * A['r']) if True else 0
            up = A['look'] * lk; phn = A['phone'] * np.where(A['stop'] < 1e8, np.maximum(1 - lk * A['look'] * .9, .1), 1); cl = A['call']
            aR = -sw * .8 * S * -1; aL = sw * .8 * S * -1
            # right arm: phone in front / at the ear; some shade their eyes
            rotx(P, pt == P_LAR, (0, EL_Z), .12 + 1.25 * phn + 2.35 * cl + .25 * sp); rotx(P, np.isin(pt, (P_UAR, P_LAR)), (0, SH_Z), aR * (1 - phn) * (1 - cl) + .45 * phn + .55 * cl + idle)
            sh = up * (A['r'] > .62); w = A['wave'] * (1 + .15 * np.sin(t * 7 + A['ph'])); rotx(P, pt == P_LAL, (0, EL_Z), .12 + .25 * sp + 1.75 * sh + .5 * w); rotx(P, np.isin(pt, (P_UAL, P_LAL)), (0, SH_Z), aL + 1.45 * sh + 2.5 * w - idle)
            hd = pt == P_HEAD; rotx(P, hd, (-.01, NK_Z), .52 * up - .38 * phn * (1 - up) + idle * .8)
            ty = A['turn'] * np.sin(t * .8 + A['ph']) * .5; hx, hy = P[:, hd, 0], P[:, hd, 1]; c, s_ = np.cos(ty)[:, None], np.sin(ty)[:, None]; P[:, hd, 0], P[:, hd, 1] = hx * c - hy * s_, hx * s_ + hy * c
            sk = pt == P_SK; h = np.clip(.95 - P[:, sk, 2], 0, 1); P[:, sk, 1] += h * (sw * .55 * S)[:, None]
            P[:, pt != P_LLL, 2] += 0; bob = .022 * sp * np.abs(np.cos(ph)); P[:, :, 2] += bob[:, None]; bd = ~np.isin(pt, (P_ULL, P_ULR, P_LLL, P_LLR)); P[:, bd, 0] += (idle * .5)[:, None]
            P *= A['sc'][:, None, None]; c, s_ = np.cos(A['yaw'])[:, None], np.sin(A['yaw'])[:, None]; X = P[:, :, 0] * c - P[:, :, 1] * s_; Y = P[:, :, 0] * s_ + P[:, :, 1] * c
            out.append(np.stack([X + (A['x'] - np.sin(A['yaw']) * d)[:, None], Y + (A['y'] + np.cos(A['yaw']) * d)[:, None], P[:, :, 2] + A['z'][:, None]], 2).reshape(-1, 3))
        return np.concatenate(out)
    def update(s, t): s.me.vertices.foreach_set('co', s.verts(t).astype(np.float32).ravel()); s.me.update()
def static_person(kind, pose, rng):
    """merged seated person for vehicles"""
    c = Crowd('tmp', [dict(phone=0)], rng, [KINDS.index(kind)]); v = c.verts(0).copy(); m = MB(); p = c.g[0][0]; pt = p.pt; P = v[None]
    if pose == 'sit':
        P[:, :, 0:2] -= 0; rotx(P, np.isin(pt, (P_LLL, P_LLR)), (0, KN_Z), np.array([-1.35])); rotx(P, np.isin(pt, (P_ULL, P_LLL, P_ULR, P_LLR)), (0, HIP_Z), np.array([1.4])); rotx(P, np.isin(pt, (P_UAL, P_LAL, P_UAR, P_LAR)), (0, SH_Z), np.array([.95])); P[:, :, 2] -= .82
    at = np.zeros(len(c.me.polygons) * 4, np.float32); c.me.attributes['Col'].data.foreach_get('color', at); m.add(P[0], p.f, [tuple(map(float, q)) for q in at.reshape(-1, 4)]); bpy.data.objects.remove(c.obj); return m
