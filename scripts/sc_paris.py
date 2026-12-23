# Paris at first light: everything on, nobody there
from assets import *
ST = [lin(c) for c in ('#e9dcc0', '#e3d3b4', '#efe4cc', '#dccbab', '#e6d8be')]; ZN = lin('#6f8296', .6); LIT = lin('#f5a94e', 0)
def haus(rng, w, d, lit=.4, fl=5, cafe=False):
    m = MB(); c = ST[rng.integers(5)]; g, fh = 4.4, 3.3; H = g + fl * fh; m.box(0, 0, 0, w, d, H, c)
    for s in range(4):
        L_ = w if s % 2 == 0 else d; o = (d if s % 2 == 0 else w) / 2; M = T(0, 0, 0, s * PI / 2) @ T(0, -o); n = max(2, int(L_ / 2.7)); p = L_ / n; sc = [lin('#7b1f24'), lin('#1f4a3b'), lin('#1f3557'), lin('#2a2320'), lin('#8a5a24')][rng.integers(5)]
        m.box(0, -.1, g - .7, L_ - .3, .3, .7, sc, M, bottom=True); m.box(0, -.15, H - .5, L_ + .5, .5, .5, shade(c, 1.1), M, bottom=True)
        for i in range(n):
            x = -L_ / 2 + (i + .5) * p; m.quad((x - p * .4, -.05, .5), (x + p * .4, -.05, .5), (x + p * .4, -.05, g - .8), (x - p * .4, -.05, g - .8), LIT if rng.random() < lit * 1.3 else GD, M)
            for f in range(fl):
                z = g + f * fh; m.box(x, -.02, z + .15, 1.5, .12, 2.65, shade(c, 1.1), M); m.quad((x - .58, -.1, z + .25), (x + .58, -.1, z + .25), (x + .58, -.1, z + 2.55), (x - .58, -.1, z + 2.55), LIT if rng.random() < lit else GD, M); m.box(x, -.12, z + .25, .05, .04, 2.3, WHITE, M)
                for q in (-1, 1): m.box(x + q * .86, -.1, z + .25, .44, .08, 2.3, lin('#b9c3c4'), M)
        for f in range(fl):
            z = g + f * fh
            if f in (1, fl - 1): m.box(0, -.4, z - .05, L_ - .4, .8, .16, shade(c, 1.05), M, bottom=True); m.box(0, -.78, z + .85, L_ - .4, .05, .07, DARK, M, bottom=True); [m.box(-L_ / 2 + .4 + i * (L_ - .8) / 16, -.78, z + .1, .04, .04, .8, DARK, M) for i in range(17)]
    k = .82; m.box(0, 0, H, w, d, 3.3, ZN, top=(k, k), topc=shade(ZN, 1.12)); m.box(0, 0, H + 3.3, w * k, d * k, .7, shade(ZN, 1.12), top=(.7, .6))
    for s in range(4):
        L_ = w if s % 2 == 0 else d; o = (d if s % 2 == 0 else w) / 2; M = T(0, 0, 0, s * PI / 2) @ T(0, -o)
        for i in range(max(1, int(L_ / 4))): n = max(1, int(L_ / 4)); x = -L_ / 2 * .84 + (i + .5) * L_ * .84 / n; m.box(x, .9, H + .4, 1.3, 1.4, 2.0, c, M, topc=ZN); m.quad((x - .42, .18, H + .7), (x + .42, .18, H + .7), (x + .42, .18, H + 2.1), (x - .42, .18, H + 2.1), LIT if rng.random() < lit else GD, M)
    for x in (-w * .33, w * .33): m.box(x, 0, H + 3.4, .9, d * .4, 2.2, lin('#c08560')); [m.cyl(x, y, H + 5.6, .16, .6, lin('#b5623c'), 5) for y in np.linspace(-d * .16, d * .16, 5)]
    return m
def pblock(rng, W=78, D=62, lit=.4):
    m = MB(); m.box(0, 0, 0, W + 7, D + 7, .16, lin('#b7b2a8'))
    for s in range(4):
        L_ = (W if s % 2 == 0 else D - 28); o = (D if s % 2 == 0 else W) / 2; x = -L_ / 2; M = T(0, 0, 0, s * PI / 2)
        while x < L_ / 2 - 5: w = min(rng.uniform(14, 21), L_ / 2 - x); w = L_ / 2 - x if L_ / 2 - x - w < 9 else w; m.merge(haus(rng, w - .1, 13.6, lit, int(rng.integers(4, 6))), M @ T(x + w / 2, -o + 6.8, .16)); x += w
        for i in range(int((L_ + 6) / 11)): m.merge(tree(rng, 'plane', .8), M @ T(-L_ / 2 + 4 + i * 11, -o - 2.3, .16))
    [m.merge(tree(rng, 'plane'), T(rng.uniform(-18, 18), rng.uniform(-9, 9), .16)) for _ in range(5)]; return m
def eiffel():
    m = MB(); c = lin('#a5794a', .8); gl = lin('#ffb95a', 0); prof = [(0, 62.5, 25), (28, 47, 19.5), (57, 35.5, 15), (86, 26.5, 11.8), (115, 20, 9.4)]
    def at(z): return np.interp(z, [p[0] for p in prof], [p[1] for p in prof]), np.interp(z, [p[0] for p in prof], [p[2] for p in prof])
    zs = [0, 11, 22, 33, 44, 57, 67, 77, 87, 96, 105, 115]
    for sx in (-1, 1):
        for sy in (-1, 1):
            C = lambda z: (lambda o, w: [np.array((sx * a, sy * b, z)) for a, b in ((o, o), (o - w, o), (o - w, o - w), (o, o - w))])(*at(z))
            for a, b in zip(zs, zs[1:]):
                A, B_ = C(a), C(b); r = .95 - .4 * a / 115
                for i in range(4): j = (i + 1) % 4; m.tube(A[i], B_[i], r, c, 5); m.tube(A[i], B_[j], r * .5, c, 4); m.tube(A[j], B_[i], r * .5, c, 4); m.tube(B_[i], B_[j], r * .55, c, 4); m.blob(*B_[i], .75, gl, sub=0); m.blob(*((A[i] + B_[j]) / 2), .55, gl, sub=0)
            m.box(sx * 50, sy * 50, 0, 30, 30, 4, lin('#c9b48f'), top=.86)
    o2 = lambda z: float(np.interp(z, [115, 150, 200, 250, 276], [17.5, 11.6, 7.4, 5.0, 4.2])); zs = list(np.linspace(115, 276, 21)); C = lambda z: [np.array((a * o2(z), b * o2(z), z)) for a, b in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
    for a, b in zip(zs, zs[1:]):
        A, B_ = C(a), C(b)
        for i in range(4): j = (i + 1) % 4; m.tube(A[i], B_[i], .6, c, 5); m.tube(A[i], B_[j], .3, c, 4); m.tube(A[j], B_[i], .3, c, 4); m.tube(B_[i], B_[j], .28, c, 4); m.blob(*B_[i], .55, gl, sub=0)
    for z, w, h in ((56, 74, 5), (113, 42, 4.5), (275, 13, 4)): m.box(0, 0, z, w, w, h, c, bottom=True); m.box(0, 0, z + h, w + 3, w + 3, 1, shade(c, 1.15), bottom=True); m.box(0, 0, z + h * .4, w + .3, w + .3, h * .25, gl, bottom=True)
    m.loft([(280, 5, 5), (288, 4.4, 4.4), (292, 1.2, 1.2)], c, 8); m.tube((0, 0, 290), (0, 0, 328), .5, c, 5); m.blob(0, 0, 329, 1.6, gl, sub=0)
    for s in range(4):   # arches
        M = T(0, 0, 0, s * PI / 2); pts = [(37.5 * math.cos(a), -52 + 14 * math.sin(a) * .9 + 2, 13 + 38 * math.sin(a)) for a in np.linspace(0, PI, 17)]
        for a, b in zip(pts, pts[1:]): m.tube(a, b, .8, c, 5, M); m.tube((a[0] * .92, a[1], a[2] - 2.8), (b[0] * .92, b[1], b[2] - 2.8), .5, c, 4, M); m.tube(a, (b[0] * .92, b[1], b[2] - 2.8), .3, c, 3, M)
    return m
def table(rng):
    m = MB(); bl = lin('#2b2b2e'); m.cyl(0, 0, .72, .36, .04, lin('#e9e4d8'), 14); m.tube((0, 0, 0), (0, 0, .72), .035, bl, 6); m.cyl(0, 0, 0, .22, .03, bl, 10); m.cyl(.14, .1, .76, .035, .07, WHITE, 8); m.cyl(.14, .1, .76, .07, .012, WHITE, 8); m.cyl(-.14, -.06, .76, .035, .07, WHITE, 8); m.cyl(-.14, -.06, .76, .07, .012, WHITE, 8); m.cyl(-.05, .16, .76, .02, .16, lin('#c23b2e', .4), 6)
    m.cyl(.03, -.2, .76, .1, .012, WHITE, 10); [m.blob(.03 + .045 * math.cos(a), -.2 + .045 * math.sin(a), .795, .035, lin('#c98b3e'), sub=0) for a in (0, .8, 1.6, 2.4)]
    for a in (0, PI): M = T(0, 0, 0, a) @ T(.72, 0, 0); s = lin('#b5242a'); m.cyl(0, 0, .44, .22, .04, s, 10, M); [m.tube((x, y, 0), (x * .8, y * .8, .45), .015, bl, 4, M) for x in (-.18, .18) for y in (-.17, .17)]; m.add([(.2, -.2, .5), (.2, .2, .5), (.27, .17, .92), (.27, -.17, .92)], [(0, 1, 2, 3), (3, 2, 1, 0)], s, M)
    return m
def plamp(): m = MB(); c = lin('#22352f'); m.loft([(0, .22, .22), (.5, .2, .2), (.7, .08, .08), (3.6, .05, .05), (3.7, .12, .12)], c, 8); m.loft([(3.7, .14, .14), (4.2, .24, .24)], lin('#ffd996', 0), 6); m.loft([(4.2, .28, .28), (4.5, .05, .05)], c, 6); return m
def deer(rng):
    m = MB(); c, w, d = lin('#a86f3f'), lin('#ead9bf'), lin('#5b3a22'); m.loft([(-.55, .10, .12), (-.45, .20, .24), (0, .19, .25), (.42, .21, .27), (.58, .10, .16)], c, 8, np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, -1, 0, .98], [0, 0, 0, 1]], float))
    for x in (-.13, .13):
        for y in (-.42, .42): m.tube((x, y, .85), (x, y - .03, .42), .05, c, 5); m.tube((x, y - .03, .42), (x, y, 0), .032, d, 5)
    return m, c, w, d
def deer_mesh(rng, graze, stag):
    m, c, w, d = deer(rng); h = np.array((0, .98, .38) if graze else (0, .86, 1.62)); n = np.array((0, .50, 1.10)); m.tube(n, h, .085, c, 6); m.blob(*(h + (0, .04, 0)), .115, c, sq=.95); m.tube(h + (0, .05, 0), h + ((0, .16, -.2) if graze else (0, .27, -.06)), .055, c, 5); m.blob(*(h + ((0, .16, -.2) if graze else (0, .27, -.06))), .035, d, sub=0); m.blob(0, -.60, 1.05, .075, w, sub=0)
    for s in (-1, 1):
        m.add([h + (s * .05, 0, .07), h + (s * .20, -.05, .13), h + (s * .06, -.06, .11)], [(0, 1, 2)], c)
        if stag: a = h + (s * .05, -.02, .10); b = a + (s * .20, -.12, .28); e = b + (s * .02, .10, .26); m.tube(a, b, .018, w, 4); m.tube(b, e, .015, w, 4); m.tube(b, b + (s * .14, -.10, .14), .012, w, 4); m.tube((a + b) / 2, (a + b) / 2 + (s * .02, .16, .10), .012, w, 4)
    return m.mesh('deer')
def overgrow(S, rng):   # WILD: five years later - grass in the street, saplings, ivy, no lights, deer at the cafe
    g = MB(); gc = [lin(c) for c in ('#6f9b3e', '#83ad48', '#5c8a36', '#94b657')]
    for i in range(5200):
        x = rng.uniform(-13.5, 13.5); y = -30 + 210 * rng.random() ** 1.5; k = rng.uniform(.10, .34) * (1.5 if abs(abs(x) - 5) < .5 or abs(x) < .4 else 1); z = .16 if abs(x) > 5.2 else .01; a = rng.random() * 3.14
        for q in range(3): b = a + q * 1.05; g.add([(x + .045 * math.cos(b), y + .045 * math.sin(b), z), (x - .045 * math.cos(b), y - .045 * math.sin(b), z), (x + .10 * math.sin(b), y + .10 * math.cos(b), z + k)], [(0, 1, 2)], gc[rng.integers(4)])
    for i in range(420): x, y = rng.uniform(-13, 13), rng.uniform(-10, 330); g.loft([(.004, rng.uniform(.4, 1.7), rng.uniform(.3, 1.2), x, y), (.022, .05, .05, x, y)], gc[rng.integers(4)], 7) if abs(x) < 5 else None
    g.obj('grass'); bs = [tree(rng, k, s).mesh(f'wl{i}') for i, (k, s) in enumerate((('bush', 1.), ('bush', .8), ('neem', .8), ('neem', 1.1)))]
    for i in range(90): x = rng.uniform(-4.4, 4.4) if i % 3 else rng.choice([-13.4, 13.4]) + rng.uniform(-.3, .3); y = rng.uniform(24, 330); inst(bs[rng.integers(2) if y < 60 or rng.random() < .6 else 2 + rng.integers(2)], T(x, y, 0, rng.random() * 6, rng.uniform(.5, 1.2)))
    iv = MB()
    for s in (-1, 1):
        for i in range(52):
            y0 = rng.uniform(4, 210); h = rng.uniform(4, 17); w = rng.uniform(1.0, 2.6)
            for q in range(int(h * 5)): z = h * rng.random() ** 1.3; yy = y0 + rng.normal() * w * (.35 + z / h * .5); iv.blob(s * 13.75, yy, z + .2, rng.uniform(.22, .5), gc[rng.integers(4)], rng, .9, .25, 0)
    iv.obj('ivy'); me = [deer_mesh(rng, g_, st) for g_, st in ((1, 0), (0, 0), (0, 1), (1, 1))]; S['deer'] = []
    for i, (x, y, r, k, sp) in enumerate(((-9.6, 6.4, 1.9, 1, 0), (-7.7, 9.2, .5, 0, 0), (-3.9, 8.0, -.9, 2, 0), (-2.2, 12.0, .7, 0, 0), (.8, 10.6, 2.4, 1, 0), (2.6, 17, 1.2, 3, 0), (-1.2, 21, -1.4, 1, .55), (1.2, 27, -1.57, 0, 0), (-3.2, 31, 1.9, 1, 0), (3.0, 35, -2, 2, 0), (0, 44, 1.2, 0, 0))): S['deer'].append((inst(me[k]), x, y, r, sp, i))
def build(shot):
    WILD = shot == 'W'; global LIT; LIT = lin('#2b4256', .3) if WILD else lin('#f5a94e', 0); shot = 'K' if WILD else shot
    S = {}; rng = np.random.default_rng(55); hz = (.93, .64, .50, 1); hz = (.80, .87, .93, 1) if WILD else hz; main_material(hz, 2600 if shot == 'H' else 1500, 1.5, start=250 if shot == 'H' else 60); world(*(((.22, .48, .82, 1), hz, (.66, .78, 1, 1), 1.05) if WILD else ((.19, .28, .56, 1), (.98, .67, .46, 1), (.55, .60, .92, 1), .95))); sun(*((152, 40, 3.9, (1, .94, .82), 1.2) if WILD else (75 if shot == 'H' else 118, 13, 3.6, (1, .66, .40), 2)))
    pigeon = [Flock('p1', 34, rng, (0, -40, 60) if shot == 'H' else (4, 34, 9), 60 if shot == 'H' else 13, 9 if shot == 'H' else 2.5, '#4d5661', 10, 2.4 if shot == 'H' else 1.0)]; S['anim'] = pigeon; et = eiffel()
    cm = [cloud(rng, 70).mesh(f'c{i}') for i in range(3)]; [c.polygons.foreach_set('use_smooth', np.ones(len(c.polygons), bool)) for c in cm]
    for i in range(40): a = rng.uniform(-1.3, 1.3); q = rng.uniform(1900, 3600); o = inst(cm[i % 3], T(q * math.sin(a), q * math.cos(a), q * rng.uniform(.1, .3) + 40, a, rng.uniform(1, 2.6))); o.visible_shadow = False
    if shot == 'H':
        et.obj('eiffel'); g = MB(); g.quad((-4000, -4000, -.02), (4000, -4000, -.02), (4000, 4000, -.02), (-4000, 4000, -.02), lin('#5b5d61')); g.box(0, 0, 0, 190, 210, .12, lin('#cdbf9f')); g.box(0, -430, 0, 210, 640, .1, lin('#cdbf9f'))
        for i in range(6): [g.box(x, -165 - i * 98, .1, 44, 84, .12, GRASS) for x in (-62, 0, 62)]
        g.box(0, 178, .0, 8000, 112, .1, lin('#3f6b80', .32)); [g.box(0, y, 0, 8000, 4, 1.2, lin('#cbbf a5'.replace(' ', ''))) for y in (120, 236)]
        for x in (0, -420, 460, -900, 980): g.box(x, 178, 2.5, 24, 122, 2, lin('#d9ccb0'), bottom=True); [g.box(x, y, -1, 20, 5, 4, lin('#d9ccb0')) for y in (140, 165, 190, 215)]; [g.box(x + s * 11.6, 178, 4.5, .8, 122, 1, lin('#e6dbc3')) for s in (-1, 1)]
        g.obj('ground'); tr = [tree(rng, 'plane', 1.35).mesh(f't{i}') for i in range(5)]
        for y in np.arange(-740, -100, 11):
            for x in (-101, -91, -34, -28, 28, 34, 91, 101): inst(tr[rng.integers(5)], T(x, y, .1, rng.random() * 6))
        for x in np.arange(-1500, 1500, 11): inst(tr[rng.integers(5)], T(x, 114, .1, rng.random() * 6)); inst(tr[rng.integers(5)], T(x, 243, .1, rng.random() * 6))
        lb = [pblock(rng).mesh(f'pb{i}') for i in range(5)]
        for i in range(-17, 18):
            for j in range(-14, 26):
                x, y = i * 99, j * 82 + 20
                if 95 < y < 268 or (abs(x) < 150 and -790 < y < 110): continue
                y2 = y + 20 if y > 200 else y; inst(lb[rng.integers(5)], T(x, y2, 0, rng.integers(2) * PI))
        lm = plamp().mesh('pl'); [inst(lm, T(x, y, .1, 0, 1.6)) for y in range(-740, -100, 28) for x in (-23, 23, -85, 85)]; [inst(lm, T(x, 178 + 0 * x + y, 4.5, 0, 1.3)) for x in (-11, 11) for y in (-50, -25, 0, 25, 50)]
        V = [car(CARC[i], k).mesh(f'c{i}{k}') for i, k in ((0, 'hatch'), (4, 'hatch'), (3, 'sedan'), (6, 'hatch'), (5, 'hatch'), (2, 'suv'))]
        for x in np.arange(-900, 900, 6.5):
            for y, q in ((104, .75), (98, .12), (252, .7)):
                if rng.random() < q: inst(V[rng.integers(6)], T(x, y, .02, PI / 2))
        for y in np.arange(-740, -90, 6.2): [inst(V[rng.integers(6)], T(s * 108.5, y, .02)) for s in (-1, 1) if rng.random() < .75]
        b = MB(); b.box(0, 0, 0, 8, 40, 2.2, lin('#1f3557', .6), top=(1, .96)); b.box(0, -2, 2.2, 6.6, 30, 2.4, GL, topc=WHITE); bm = b.mesh('boat'); [inst(bm, T(x, 178 + y, 0, PI / 2)) for x, y in ((-90, 22), (-160, -30), (120, -28), (230, 20))]
        S['cam'] = camera(24, .5, 9000); S['posH'] = Spl([(37.9, (-400, -430, 60)), (39.6, (-320, -400, 112)), (41.4, (-225, -385, 172))]); S['tgtH'] = Spl([(37.9, (-10, 0, 135)), (39.6, (-2, 0, 130)), (41.4, (8, 6, 122))])
    else:
        et.obj('eiffel', T(16, 470, 0, .35)); g = MB(); g.quad((-3000, -3000, -.02), (3000, -3000, -.02), (3000, 3000, -.02), (-3000, 3000, -.02), lin('#5f6165')); [g.box(s * 9.5, 60, 0, 9, 700, .16, lin('#b3aea4')) for s in (-1, 1)]; [g.box(s * 5.05, 60, 0, .3, 700, .2, lin('#d6d1c6')) for s in (-1, 1)]
        for i in range(17): g.quad((-4.6 + i * .56, 30, .01), (-4.32 + i * .56, 30, .01), (-4.32 + i * .56, 34, .01), (-4.6 + i * .56, 34, .01), WHITE)
        for y in np.arange(-6, 330, 3.0): [g.quad((x, y, .012), (x + .06, y, .012), (x + .06, y + 1.4, .012), (x, y + 1.4, .012), WHITE) for x in (0,)]
        g.obj('ground')
        for s in (-1, 1):
            y = -150.
            while y < 370:
                w = rng.uniform(15, 21); haus(rng, w - .1, 14, .42, int(rng.integers(4, 7))).obj('hs', T(s * 21, y + w / 2, .1, s * -PI / 2 if s > 0 else PI / 2)); y += w + (9 if rng.random() < .16 else 0)
        for y in np.arange(-24, 360, 13): [inst(tree(rng, 'plane', 1.1).mesh('t'), T(s * 6.3, y + (5 if s > 0 else 0), .16)) for s in (-1, 1) if not (s < 0 and y < 22)]; [inst(plamp().mesh('l'), T(s * 5.8, y + 6.5 + (5 if s > 0 else 0), .16)) for s in (-1, 1) if s > 0 or y > 5]
        V = [car(CARC[i], k).mesh(f'c{i}{k}') for i, k in ((0, 'hatch'), (4, 'hatch'), (3, 'sedan'), (6, 'hatch'), (5, 'hatch'))]
        for y in np.arange(18, 330, 5.2): inst(V[rng.integers(5)], T(4.0, y, .01)) if rng.random() < .8 else None
        inst(V[4], T(-1.8, 40, .01, .1)); c = MB(); red, cr = lin('#b5242a'), lin('#f1e6cf')   # cafe on the left pavement
        for i in range(16): y = 1 + i * 1.25; c.add([(-13.8, y, 3.5), (-13.8, y + 1.25, 3.5), (-11.0, y + 1.25, 2.85), (-11.0, y, 2.85), (-11.0, y + 1.25, 2.5), (-11.0, y, 2.5)], [(0, 1, 2, 3), (3, 2, 1, 0), (3, 2, 4, 5), (5, 4, 2, 3)], red if i % 2 else cr)
        c.box(-13.95, 11, 3.55, .2, 20, .85, red, bottom=True); c.merge(text_mb('CAFE DE LA TOUR', .62, cr, FONT), T(-13.8, 11, 3.7, PI / 2)); c.box(-13.9, 11, .4, .12, 19, 2.3, lin('#f2a54c', 0), bottom=True); [c.box(-13.8, 1.5 + i * 2.7, .16, .18, .22, 3.4, red) for i in range(8)]
        c.merge(tm := text_mb('MENU', .22, WHITE, FONT), T(-7.2, 3.4, .72)); c.box(-7.2, 3.44, .16, .62, .05, .95, DARK); [c.merge(tree(rng, 'bush', .8), T(-11.2, y, .55, 0, .7)) for y in (.4, 21.6)]; [c.box(-11.2, y, .16, 1.0, 1.0, .5, DARK) for y in (.4, 21.6)]
        c.obj('cafe'); tb = table(rng).mesh('table')
        for i in range(8):
            for x in (-12.4, -10.4, -8.5): inst(tb, T(x + rng.uniform(-.12, .12), 2.4 + i * 2.35 + rng.uniform(-.15, .15), .16, rng.uniform(-.4, .4)))
        bk = MB(); wheels(bk, (0,), (-.52, .52), .34, .05); bc = lin('#1f6f8f', .5); bk.tube((0, -.52, .34), (0, -.1, .8), .025, bc); bk.tube((0, -.1, .8), (0, .42, .82), .025, bc); bk.tube((0, .52, .34), (0, .4, 1.0), .025, bc); bk.tube((0, -.02, .34), (0, .42, .82), .025, bc); bk.tube((0, -.52, .34), (0, -.02, .34), .02, bc); bk.tube((-.25, .38, 1.02), (.25, .38, 1.02), .02, DARK); bk.box(0, -.12, .82, .14, .26, .06, DARK); bk.obj('bike', T(-5.9, 6.2, .16, .12)); bk.obj('bike2', T(-5.7, 14.2, .16, .2))
        # pigeons on the ground
        pg = MB(); pc = lin('#79828e'); pg.blob(0, 0, .12, .085, pc, sq=.85); pg.blob(0, .09, .22, .045, lin('#4d6a6a')); pg.add([(-.04, -.06, .13), (.04, -.06, .13), (0, -.22, .1)], [(0, 1, 2)], shade(pc, .7)); pg.box(0, .14, .21, .015, .04, .015, lin('#d9a05a')); [pg.tube((x, 0, 0), (x, 0, .08), .008, lin('#c96f4a'), 3) for x in (-.03, .03)]; pm = pg.mesh('pigeon'); S['pg'] = [(inst(pm), rng.uniform(-7.4, -.2), rng.uniform(4.5, 15), rng.random() * 6.28, rng.uniform(.6, 1.6)) for _ in range(34)]
        lf = MB(); lf.add([(-.06, 0, 0), (0, -.09, .01), (.06, 0, 0), (0, .09, .01)], [(0, 1, 2, 3)], lin('#d08a2c')); lm = [lf.mesh('leaf')]; S['lf'] = [(inst(lm[0]), rng.uniform(-9, 6), rng.uniform(2, 34), rng.uniform(0, 7), rng.random() * 6, rng.uniform(.8, 1.7)) for _ in range(110)]
        S['cam'] = camera(25, .05, 9000); S['posK'] = Spl([(37.8, (-3.0, -112, 50)), (40.0, (-3.6, -76, 32)), (42.0, (-4.6, -42, 15)), (43.8, (-5.9, -17, 5.0)), (45.6, (-6.8, -5.0, 1.95)), (47.8, (-6.7, -2.2, 1.6))]); S['tgtK'] = Spl([(37.8, (12, 300, 104)), (40.0, (9, 180, 60)), (42.0, (2, 74, 20)), (43.8, (-4, 30, 5.5)), (45.6, (-6.6, 16, 3.0)), (47.8, (-6.3, 16, 3.2))])
        lb = [pblock(rng).mesh(f'pb{i}') for i in range(4)]
        for i in range(-12, 13):
            for j in range(-3, 17):
                if i == 0 or (abs(i) <= 1 and 395 < j * 72 < 560): continue
                inst(lb[rng.integers(4)], T(math.copysign(28.6 + 42 + (abs(i) - 1) * 92, i), j * 72, 0, rng.integers(2) * PI))
        [inst(lb[rng.integers(4)], T(0, 660 + k * 72, 0)) for k in range(8)]
        gl = MB(); gl.box(16, 470, 0, 170, 130, .14, GRASS); gl.box(16, 470, 0, 60, 132, .16, lin('#cdbf9f')); gl.obj('champ'); S['anim'].append(Flock('p2', 30, rng, (4, 90, 44), 34, 6, '#4d5661', 10, 1.4))
    if WILD: setu('emit', 0); overgrow(S, rng); S['posW'] = Spl([(-.5, (-4.6, -8.5, 2.5)), (3, (-4.9, -5.2, 1.95)), (7, (-4.6, -1.4, 1.55)), (11.5, (-3.6, 2.0, 1.45))]); S['tgtW'] = Spl([(-.5, (-5.6, 20, 5.2)), (3, (-5.0, 20, 4.2)), (7, (-3.8, 21, 3.5)), (11.5, (-2.0, 22, 3.3))])
    return S
def update(S, shot, t):
    for o, x, y, r, sp, i in S.get('deer', []): o.matrix_world = mat4(T(x - sp * t * math.sin(r), y + sp * t * math.cos(r), (.16 if x < -5.2 else .01) + .012 * math.sin(t * 1.3 + i), r + .10 * math.sin(t * .6 + i * 2) + .06 * math.sin(t * 1.9 + i)))
    [a.update(t) for a in S['anim']]
    for i, (o, x, y, r, v) in enumerate(S.get('pg', [])): a = r + .5 * math.sin(t * .7 + i); q = .22 * math.sin(t * v + i); o.matrix_world = mat4(T(x + q * math.sin(-a), y + q * math.cos(a), .16 if x < -5.2 else .01, a) @ np.array([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, .012 * abs(math.sin(t * 9 * v + i))], [0, 0, 0, 1]]))
    for i, (o, x, y, z, r, v) in enumerate(S.get('lf', [])): z2 = (z - v * .55 * (t - 41)) % 7; o.matrix_world = mat4(T(x + .5 * math.sin(t * v + r) + .5 * (t - 41), y + .3 * math.cos(t * v * .8 + r), z2 + .18, r + t * v)) @ Matrix.Rotation(.9 * math.sin(t * 2.3 * v + r), 4, 'X')
    look(S['cam'], S['pos' + shot](t), S['tgt' + shot](t))
