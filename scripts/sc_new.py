# sc_new.py - the sets of chapters 1-3: airport, farm, dam, colony, solar (each one a function; everything seeded)
from assets import *
ZY = lambda x=0, y=0, z=0: np.array([[1, 0, 0, x], [0, 0, 1, y], [0, -1, 0, z], [0, 0, 0, 1]], float)   # loft axis -> +y
def sky(rng, S, hz, top=(.18, .44, .82, 1), light=(.64, .78, 1, 1), sn=(215, 42, 4.0, (1, .93, .82)), dist=1900, start=80, n=34, rad=(1500, 3400)):
    main_material(hz, dist, start=start); world(top, hz, light, 1.05); sun(*sn); cm = [cloud(rng, 62).mesh(f'cl{i}') for i in range(3)]; [c.polygons.foreach_set('use_smooth', np.ones(len(c.polygons), bool)) for c in cm]; S['cl'] = []
    for i in range(n): a = rng.random() * 6.283; q = rng.uniform(*rad); o = inst(cm[i % 3]); o.visible_shadow = False; S['cl'].append((o, q * math.sin(a), q * math.cos(a), q * rng.uniform(.13, .33) + 40, rng.uniform(1, 2.4), a))
def ground(col, z=-.02, s=4500): g = MB(); g.quad((-s, -s, z), (s, -s, z), (s, s, z), (-s, s, z), col); g.obj('ground')
def ridge(rng, y0, h, col, n=26, w=5200, name='ridge'):
    m = MB(); [m.blob(x + rng.uniform(-60, 60), y0 + rng.uniform(-160, 160), -h * .15, rng.uniform(.75, 1.25) * h, shade(col, rng.uniform(.9, 1.1)), rng, .72, .13, 2) for x in np.linspace(-w / 2, w / 2, n)]; m.obj(name)
def airliner(c1, c2, L_=37.):
    m = MB(); w = lin('#f3f4f5', .45); a, b = lin(c1, .5), lin(c2, .5); r = 1.95; H = 3.6; h = L_ / 2
    m.loft([(-h, .25, .3, 0, -1.2), (-h * .72, 1.2, 1.25, 0, -.55), (-h * .45, r, r), (h * .74, r, r), (h * .88, r * .82, r * .8, 0, .12), (h * .97, r * .42, r * .42, 0, .32), (h, .12, .12, 0, .42)], w, 14, ZY(0, 0, H)); s = MB().loft([(-h * .5, r + .02, .42), (h * .80, r + .02, .42)], a, 14); m.merge(s, ZY(0, 0, H - .25))
    for y in np.linspace(-h * .5, h * .70, 30): [m.box(q * (r - .02), y, H + .38, .06, .36, .42, GD) for q in (-1, 1)]
    m.quad((-.95, h * .90, H + .55), (.95, h * .90, H + .55), (.7, h * .84, H + 1.25), (-.7, h * .84, H + 1.25), GD)
    for q in (-1, 1):
        W = [(q * 1.4, 4.2, 2.7), (q * 1.4, -2.2, 2.7), (q * 17.0, -6.6, 4.0), (q * 17.0, -4.8, 4.0)]; m.add(W + [(x, y, z - .32) for x, y, z in W], [(0, 1, 2, 3), (3, 2, 1, 0), (4, 5, 6, 7), (7, 6, 5, 4), (0, 3, 7, 4), (4, 7, 3, 0), (1, 2, 6, 5), (5, 6, 2, 1)], w); m.add([(q * 17, -4.8, 4), (q * 17, -6.6, 4), (q * 17.4, -7.2, 6), (q * 17.4, -6.2, 6)], [(0, 1, 2, 3)], b)
        m.add([(q * .5, -h * .80, 4.2), (q * .5, -h * .97, 4.2), (q * 6.2, -h * 1.04, 4.7), (q * 6.2, -h * .95, 4.7)], [(0, 1, 2, 3)], w); m.merge(MB().loft([(-1.9, .55, .55), (-.6, .95, .95), (1.5, 1.05, 1.05), (1.9, .92, .92)], b, 12), ZY(q * 5.6, 2.6, 1.75)); m.merge(MB().loft([(1.9, .86, .86), (1.93, .3, .3)], DARK, 12), ZY(q * 5.6, 2.6, 1.75)); wheels(m, (q * 2.6,), (-1.6, -.4), .52, .4); m.tube((q * 2.6, -1, .6), (q * 2.2, -1, 2.6), .14, DARK, 5)
    m.add([(0, -h * .70, 5.2), (0, -h * .98, 4.8), (0, -h * 1.05, 11.2), (0, -h * .93, 11.2)], [(0, 1, 2, 3)], a); [m.add([(q * .06, -h * .80, 7.0), (q * .06, -h * .99, 7.0), (q * .06, -h * 1.02, 9.4), (q * .06, -h * .88, 9.4)], [(0, 1, 2, 3)], b) for q in (-1, 1)]; wheels(m, (-.25, .25), (h * .72,), .42, .25); m.tube((0, h * .72, .5), (0, h * .72, 2.2), .1, DARK, 5); return m
def suitcase(rng): m = MB(); c = lin(['#c0392b', '#1f5f99', '#2e7d5b', '#e08a1e', '#5b3a6e', '#23262b'][rng.integers(6)], .5); m.box(0, 0, .06, .46, .28, .66, c); m.box(0, .145, .12, .36, .02, .54, shade(c, .85)); [m.tube((x, -.1, .72), (x, -.1, 1.05), .012, DARK, 4) for x in (-.1, .1)]; m.tube((-.1, -.1, 1.05), (.1, -.1, 1.05), .016, DARK, 4); return m
def sit(rng, kd): return static_person(kd, 'sit', rng)
def airport(rng, S):
    hz = (.80, .87, .93, 1); sky(rng, S, hz, sn=(205, 38, 4.0, (1, .93, .80))); ground(lin('#9aa877')); g = MB(); g.quad((-700, -60, 0), (700, -60, 0), (700, 260, 0), (-700, 260, 0), lin('#a9aaa6')); g.quad((-1500, 330, 0), (1500, 330, 0), (1500, 385, 0), (-1500, 385, 0), ASPH); [g.quad((x, 356, .02), (x + 30, 356, .02), (x + 30, 358, .02), (x, 358, .02), WHITE) for x in range(-1400, 1400, 60)]
    for x in range(-560, 561, 46): g.quad((x - .2, 4, .015), (x + .2, 4, .015), (x + .2, 92, .015), (x - .2, 92, .015), lin('#e9c13a'))
    g.quad((-700, 118, .015), (700, 118, .015), (700, 118.5, .015), (-700, 118.5, .015), lin('#e9c13a')); g.obj('apron')
    P = [airliner(a, b).mesh(f'pl{i}') for i, (a, b) in enumerate((('#c8371f', '#f0a020'), ('#1f4f8f', '#e9e9e9'), ('#117a65', '#e8b23a'), ('#6a2c70', '#d86f8f'), ('#0f6f8f', '#8fd0e0'), ('#33383f', '#c8371f')))]; S['pl'] = []
    for i, x in enumerate(range(-552, 553, 46)): inst(P[rng.integers(6)], T(x, 50 + rng.uniform(-1, 1), 0, PI))
    for i, x in enumerate(range(-520, 540, 48)): inst(P[rng.integers(6)], T(x, 176 + rng.uniform(-2, 2), 0, PI / 2 * 1.35 + rng.uniform(-.05, .05))) if i != 9 else None
    S['land'] = [(inst(P[1]), 300, 0.), (inst(P[0]), 1050, 0.)]
    t = MB(); t.box(0, -22, 0, 1180, 30, 6, WHITE); t.box(0, -22, 6, 1184, 34, 6.5, lin('#7fb0c8', .3)); [t.box(x, -4.9, 6, .5, .5, 6.5, WHITE) for x in range(-588, 590, 6)]; t.box(0, -20, 12.5, 1200, 46, 1.6, lin('#e6e8ea'), top=(1, .9)); [t.box(x, 6, 4.2, 3.2, 24, 3.2, lin('#d9dde0'), bottom=True) for x in range(-529, 552, 46)]
    tw = MB(); tw.loft([(0, 5, 5), (34, 3.2, 3.2), (36, 7, 7), (38, 7.6, 7.6)], WHITE, 12); tw.loft([(38, 7.4, 7.4), (42.5, 8.4, 8.4)], GL, 12); tw.loft([(42.5, 8.8, 8.8), (44, 6, 6)], lin('#c8371f', .6), 12); t.merge(tw, T(150, 300 - 20, 0)); t.obj('terminal'); ridge(rng, 1900, 170, lin('#8fa37a'))
    lo = [indian(rng, 14, 13, int(rng.integers(3, 7)), shop=False)[0].mesh(f'lo{i}') for i in range(5)]; [inst(lo[rng.integers(5)], T(rng.uniform(-1100, 1100), rng.uniform(470, 900), 0, rng.integers(4) * PI / 2)) for _ in range(420)]
    b = MB(); b.box(0, 0, .5, 1.5, 3, .3, lin('#e08a1e', .6), bottom=True); b.box(0, 1, .8, 1.4, .9, .7, lin('#e08a1e', .6)); wheels(b, (-.6, .6), (-1, 1), .28); [(b.box(0, -3.2 - k * 3, .45, 1.6, 2.5, .15, DARK, bottom=True), [b.box(rng.uniform(-.4, .4), -4 - k * 3 + q * .7, .6, .6, .55, rng.uniform(.4, .9), SIGN[rng.integers(8)]) for q in range(3)], wheels(b, (-.7, .7), (-3.9 - k * 3, -2.5 - k * 3), .22)) for k in range(3)]; bm = b.mesh('tug'); S['tug'] = [(inst(bm), 15 + 6 * i, -260 + 190 * i, 1 if i % 2 else -1, 5 + i) for i in range(4)]
    # people waiting on the apron with their luggage, near the camera
    su = [suitcase(rng).mesh(f'su{i}') for i in range(8)]; st = [sit(rng, k).mesh(f'si{i}') for i, k in enumerate(('shirt', 'salwar', 'tee', 'kurta', 'girl', 'suit'))]; pp = []
    for i in range(170):
        x, y = rng.uniform(-46, 46), 100 + rng.uniform(-3, 11) + abs(rng.normal()) * 2; r = rng.random()
        if r < .28: inst(su[rng.integers(8)], T(x, y, 0, rng.random() * 6, 1.05)); inst(st[rng.integers(6)], T(x, y, .66, rng.uniform(-.9, .9) + PI, .95))
        else: pp.append(dict(x=x, y=y, yaw=PI + rng.uniform(-1.3, 1.3), turn=.7, phone=1 if rng.random() < .45 else 0, call=1 if rng.random() < .12 else 0)); inst(su[rng.integers(8)], T(x + .55, y + rng.uniform(-.3, .3), 0, rng.random() * 6)) if rng.random() < .8 else None
    for i in range(34): d = rng.choice([-1, 1]); pp.append(dict(x=rng.uniform(-70, 70), y=rng.uniform(80, 97), yaw=-d * PI / 2, speed=rng.uniform(1, 1.4)))
    S['crowd'] = Crowd('wait', pp, rng); S['anim'] = [Flock('b', 36, rng, (10, 60, 22), 40, 7, size=1.4)]; S['cam'] = camera(27, .1, 9000); S['pos'] = Spl([(-.5, (-46, 128, 11.5)), (4, (-36, 122, 7.6)), (10.5, (-21, 114.5, 4.4))]); S['tgt'] = Spl([(-.5, (30, 46, 3)), (4, (42, 46, 4)), (10.5, (58, 46, 5.4))])
def a_airport(S, t):
    for o, x, y, d, v in S['tug']: o.matrix_world = mat4(T(y + d * v * t, 86 + x * .3, 0, -PI / 2 * d))
    for o, d, _ in S['land']: q = d - 46 * t; o.matrix_world = mat4(T(-420 + q * 1.2, 358, max(0, (q - 160) * .055), PI / 2))
def farm(rng, S):
    hz = (.98, .74, .48, 1); sky(rng, S, hz, top=(.30, .46, .74, 1), light=(.80, .74, .86, 1), sn=(-58, 15, 4.2, (1, .74, .44)), dist=1500); ground(lin('#a88f4e')); g = MB(); cols = ['#d9b23a', '#c99a2e', '#8fae3f', '#6f9a3a', '#e2c25a', '#a8772f', '#b9c65a']
    for i in range(-16, 17):
        for j in range(-3, 22):
            x, y = i * 62 + (j % 2) * 14, j * 48; c = lin(cols[rng.integers(7)]); g.quad((x - 29, y - 22, 0), (x + 29, y - 22, 0), (x + 29, y + 22, 0), (x - 29, y + 22, 0), c)
            if j > 3: [g.box(x - 27 + q * 6, y, 0, 3.2, 43, .5, shade(c, rng.uniform(.9, 1.1))) for q in range(10)]
    g.obj('fields'); w = MB(); wc = [lin(c) for c in ('#e0b63c', '#d1a231', '#ecc95a')]
    for i in range(15000):
        x, y = rng.uniform(-44, 44), rng.uniform(-26, 60)
        if y < 7 + 2.2 * math.sin(x * .3): h = .07
        else: h = rng.uniform(.75, 1.05)
        a = rng.random() * 3.14; c, s_ = math.cos(a) * .10, math.sin(a) * .10; w.add([(x - c, y - s_, 0), (x + c, y + s_, 0), (x + c * 1.6, y + s_ * 1.6 + .05, h), (x - c * 1.6, y - s_ * 1.6 + .05, h)], [(0, 1, 2, 3)], wc[rng.integers(3)])
    w.obj('wheat'); sv = MB()
    for i in range(46): x, y = rng.uniform(-30, 30), rng.uniform(-14, 3.5); sv.loft([(0, .42, .42, x, y), (.5, .20, .20, x, y), (.55, .22, .22, x, y), (1.0, .46, .46, x, y)], wc[rng.integers(3)], 9)
    sv.obj('sheaves'); tr = MB(); c = lin('#c8371f', .55); tr.box(0, .9, .75, .8, 1.9, .75, c); tr.box(0, 1.86, .8, .72, .05, .55, DARK); tr.box(0, -.35, .7, .9, .9, .35, DARK); tr.box(0, -.8, .75, 1.5, .5, .6, c); [tr.tube((x, y, 1.0), (x, y, 2.35), .035, DARK, 4) for x in (-.6, .6) for y in (-.95, .3)]; tr.box(0, -.32, 2.35, 1.5, 1.6, .08, c, bottom=True); tr.cyl(.25, 1.3, 1.5, .05, .8, DARK, 6); wheels(tr, (-.78, .78), (-.55,), .74, .34); wheels(tr, (-.55, .55), (1.45,), .42, .2); tr.merge(sit(rng, 'turban'), T(0, -.35, .98, 0, .95)); tl = MB(); tl.box(0, -3.2, .7, 1.9, 3.2, .7, lin('#2f6fa8', .6)); [tl.blob(rng.uniform(-.7, .7), -3.2 + rng.uniform(-1.3, 1.3), 1.45, .5, wc[1], rng, .7) for _ in range(9)]; tl.tube((0, -.9, .6), (0, -1.7, .75), .05, DARK, 4); wheels(tl, (-.95, .95), (-3.6,), .42, .2); tr.merge(tl); tm = tr.mesh('tractor'); S['tr'] = [(inst(tm), -36, 4.4, 1.5, 1), (inst(tm), 70, 74, 1.9, -1), (inst(tm), -150, 130, 1.7, 1)]
    hs = [indian(rng, rng.uniform(7, 10), 8, int(rng.integers(0, 2)), shop=False)[0].mesh(f'h{i}') for i in range(6)]; [inst(hs[rng.integers(6)], T(-60 + i * 15 + rng.uniform(-3, 3), 118 + rng.uniform(-9, 26), 0, rng.uniform(-.3, .3))) for i in range(16)]; tt = [tree(rng, k, 1.4).mesh(f't{i}') for i, k in enumerate(('neem', 'neem', 'palm', 'neem', 'palm'))]
    for i in range(520): x, y = rng.uniform(-900, 900), 90 + 850 * rng.random() ** 1.6; inst(tt[rng.integers(5)], T(x, y, 0, rng.random() * 6, rng.uniform(.8, 1.4)))
    ridge(rng, 1500, 150, lin('#8a8f62')); pp = []; kd = []
    for i in range(46): pp.append(dict(x=rng.uniform(-26, 26), y=rng.uniform(-3, 8.2), yaw=rng.uniform(-1, 1) if rng.random() < .6 else rng.uniform(-3, 3), turn=.8, wave=1 if i in (4, 19) else 0)); kd.append(KINDS.index(['kurta', 'sari', 'turban', 'shirt', 'salwar', 'cap'][rng.integers(6)]))
    for i in range(16): d = rng.choice([-1, 1]); pp.append(dict(x=rng.uniform(-26, 26), y=rng.uniform(-9, -1), yaw=-d * PI / 2, speed=rng.uniform(.8, 1.2))); kd.append(KINDS.index(['sari', 'kurta', 'shirt'][rng.integers(3)]))
    S['crowd'] = Crowd('farm', pp, rng, kd); S['anim'] = [Flock('b', 44, rng, (-10, 70, 20), 46, 6, '#4d5661', size=1.5), Smoke('s', [(-28, 120, 6), (32, 128, 6)], 8, lin('#cfc3b4'), 16, 1.2, rng, (1.4, .3), 8)]; S['cam'] = camera(27, .1, 9000); S['pos'] = Spl([(-.5, (-17, -21, 7.8)), (4.5, (-9, -17.5, 5.2)), (10.5, (2, -14.5, 3.0))]); S['tgt'] = Spl([(-.5, (4, 30, 3)), (4.5, (4, 30, 3.2)), (10.5, (5, 30, 4.0))])
def a_farm(S, t):
    for o, x, y, v, d in S['tr']: o.matrix_world = mat4(T(x + d * v * t, y, .03 * math.sin(t * 9 + x), -PI / 2 * d))
def dam(rng, S):
    hz = (.76, .85, .93, 1); sky(rng, S, hz, sn=(140, 40, 4.1, (1, .94, .82))); water_material(hz, 1900, (.02, .16, .20, 1), (.04, .30, .32, 1), .07, .3, 80); R_ = 210.; A = .62; N = 40; m = MB(); c = lin('#cfc9bb')
    prof = [(0, -8), (26, -8), (9, 74), (9, 78), (-3, 78), (-3, 74), (-6, -8)]   # (downstream thickness, height); downstream = -y
    V = []
    for i in range(N + 1): a = -A + 2 * A * i / N; V += [((R_ + q) * math.sin(a), R_ - (R_ + q) * math.cos(a), z) for q, z in prof]
    k = len(prof); m.add(V, [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(N) for j in range(k)], [shade(c, 1 if (i // 2) % 2 else .95) for i in range(N) for j in range(k)])
    def at(a, q, z): return ((R_ + q) * math.sin(a), R_ - (R_ + q) * math.cos(a), z)
    for i in range(N * 2): a, b = -A + A * i / N, -A + A * (i + .5) / N; [m.tube(at(a, q, 79.1), at(-A + A * (i + 1) / N, q, 79.1), .09, DARK, 4) or m.tube(at(a, q, 78), at(a, q, 79.1), .06, DARK, 3) for q in (8.6, -2.6)]
    S['fall'] = []; gates = [-.21, -.105, 0, .105, .21]
    for a in gates: [m.box(*at(a + e * .019, 7, 0)[:2], 66, 1.6, 9, 15, shade(c, 1.06)) for e in (-1, 1)]; m.box(*at(a, 6, 0)[:2], 80, 9, 7, 2, lin('#c8371f', .6), bottom=True)
    m.box(-46, -62, -8, 40, 20, 24, shade(c, 1.05), topc=CONC); [m.quad((-64 + i * 8, -72.1, 2), (-59 + i * 8, -72.1, 2), (-59 + i * 8, -72.1, 11), (-64 + i * 8, -72.1, 11), GD) for i in range(5)]; m.obj('dam')
    s = MB(); arc = [at(-A + 2 * A * i / 30, -2, 72.5) for i in range(31)]; s.add(arc + [(900, arc[-1][1], 72.5), (900, 2600, 72.5), (-900, 2600, 72.5), (-900, arc[0][1], 72.5)], [tuple(range(35))], WHITE); s.quad((-70, -2200, -4), (70, -2200, -4), (70, 6, -4), (-70, 6, -4), WHITE); me = s.mesh('water'); me.materials.clear(); me.materials.append(MAT['w']); inst(me)
    # valley sides: one height field
    nx, ny = 150, 130; X, Y = np.meshgrid(np.linspace(-1500, 1500, nx), np.linspace(-1500, 2600, ny)); ax = np.abs(X + 40 * np.sin(Y / 260)); Zv = np.clip((ax - 62) / 150, 0, None) ** .8 * 118; Zv = Zv * (1 + .25 * np.sin(X / 90 + Y / 130) * np.cos(Y / 170)) + rng.normal(0, 5, X.shape) * (ax > 85) - 10; Zv = np.where(Y > 60, np.clip((ax - 150 - 90 * np.sin(Y / 420)) / 260, -.3, None) * 150 + 66 + rng.normal(0, 4, X.shape), Zv); Zv = np.where((Y > -20) & (Y < 60), np.maximum(np.clip((ax - 104) / 60, -1, 1) * 90, 0) + np.where(ax > 164, Zv * .4, 0) - 9, Zv); F_, CC = [], []; gr = [lin('#6f9a45'), lin('#82a94f'), lin('#5f8a3d')]; rk = [lin('#a3937a'), lin('#93846c')]; id_ = lambda i, j: j * nx + i
    for j in range(ny - 1):
        for i in range(nx - 1): sl = np.ptp(Zv[j:j + 2, i:i + 2]); c1 = (rk if sl > 27 else gr); F_ += [(id_(i, j), id_(i + 1, j), id_(i + 1, j + 1)), (id_(i, j), id_(i + 1, j + 1), id_(i, j + 1))]; CC += [shade(c1[rng.integers(len(c1))], rng.uniform(.93, 1.07)) for _ in range(2)]
    v = MB(); v.add(np.stack([X.ravel(), Y.ravel(), Zv.ravel()], 1), F_, CC); v.obj('valley'); tt = [tree(rng, 'neem', 2.2).mesh(f't{i}') for i in range(4)]
    for i in range(2600):
        a, b = int(rng.integers(2, nx - 2)), int(rng.integers(2, ny - 2)); z = Zv[b, a]
        if z < (74 if Y[b, a] > 0 else 2) or np.ptp(Zv[b - 1:b + 2, a - 1:a + 2]) > 46: continue
        inst(tt[rng.integers(4)], T(X[b, a], Y[b, a], z - .6, rng.random() * 6, rng.uniform(.8, 1.5)))
    # crest: inspection team
    V_, Au, Sc, Bs, Tr = vehicle_set(rng); [inst(q, T(*at(a, 3, 78.02), -a + r)) for q, a, r in ((V_[10][1], -.375, PI / 2), (Tr[2][1], -.41, PI / 2), (V_[3][1], -.445, PI / 2))]; pp = []
    for i in range(15): a = -.335 + rng.uniform(-.03, .035); x, y, z = at(a, rng.uniform(2, 7.4), 78.02); pp.append(dict(x=x, y=y, z=z, yaw=rng.uniform(2.2, 4.0), turn=.9, phone=1 if i % 5 == 0 else 0))
    S['crowd'] = Crowd('team', pp, rng, [KINDS.index(['cap', 'shirt', 'cap', 'salwar', 'tee'][i % 5]) for i in range(15)]); S['anim'] = [Flock('b', 40, rng, (-20, -60, 60), 60, 14, '#eceff2', size=1.9)]
    # falling water: tumbling low-poly foam, recomputed per frame
    iv, if_ = ico(1); n = 190; f = MB(); S['fr'] = rng.random((len(gates) * n, 4)); S['iv'] = iv; S['gates'] = gates; S['fn'] = n; [f.add(iv * 0, if_, shade(lin('#eaf6fb'), rng.uniform(.88, 1.0))) for _ in range(len(gates) * n)]; S['fme'] = f.mesh('foam'); inst(S['fme']); sh = MB()
    for a in gates: x, y, _ = at(a, 8, 0); dx, dy = math.sin(a), -math.cos(a); pts = [(x + dx * q, y + dy * q, z) for q, z in ((0, 78.5), (6, 75), (12, 64), (17, 44), (20, 20), (22, -4))]; nx_ = np.array((-dy, dx)) * 3.6; [sh.quad((p[0] - nx_[0], p[1] - nx_[1], p[2]), (p[0] + nx_[0], p[1] + nx_[1], p[2]), (q[0] + nx_[0], q[1] + nx_[1], q[2]), (q[0] - nx_[0], q[1] - nx_[1], q[2]), lin('#bfe3ee')) for p, q in zip(pts, pts[1:])]
    sh.obj('sheet'); S['at'] = at; S['cam'] = camera(25, .1, 9000); S['pos'] = Spl([(-.5, (-128, -128, 92)), (4.5, (-112, -104, 94)), (10.5, (-93, -74, 92))]); S['tgt'] = Spl([(-.5, (4, 6, 48)), (4.5, (-2, 8, 54)), (10.5, (-14, 12, 63))])
def a_dam(S, t):
    out = []; Q = S['fr']; n = S['fn']; X = [0, 6, 12, 17, 20, 23]; Zq = [79, 75.5, 64, 44, 20, -4]; i = np.arange(len(Q)); u = (t / 3.1 + Q[:, 0]) % 1; w = u ** 1.55 * 5; q = np.interp(w, range(6), X); z = np.interp(w, range(6), Zq); a = np.array(S['gates'])[i // n]; R_ = 210. + 8 + q + Q[:, 1] * 2.2; r = (.55 + 1.5 * u) * (.6 + .8 * Q[:, 2]); lat = (Q[:, 3] - .5) * 7.4
    c = np.stack([R_ * np.sin(a) + lat * np.cos(a), 210. - R_ * np.cos(a) + lat * np.sin(a), z], 1); S['fme'].vertices.foreach_set('co', (S['iv'][None] * r[:, None, None] * [1, 1, 1.35] + c[:, None]).astype(np.float32).ravel()); S['fme'].update(); setu('wt', t * .32)
def colony(rng, S):
    hz = (.78, .88, .94, 1); sky(rng, S, hz, sn=(150, 44, 4.1, (1, .93, .80))); water_material(hz, 1900, (.02, .30, .40, 1), (.08, .55, .58, 1), .10, .3, 80); ground(lin('#7da05a')); s = MB(); s.quad((-3000, -3000, .05), (-8, -3000, .05), (-26, 3000, .05), (-3000, 3000, .05), WHITE); me = s.mesh('sea'); me.materials.clear(); me.materials.append(MAT['w']); inst(me); g = MB(); ys = np.linspace(-400, 900, 60); sx = lambda y: -17 + 5 * math.sin(y / 34) + 2 * math.sin(y / 11)
    for a, b in zip(ys, ys[1:]): g.quad((sx(a), a, .06), (sx(a) + 24, a, .10), (sx(b) + 24, b, .10), (sx(b), b, .06), lin('#ead3a0')); g.quad((sx(a) - 2.2, a, .07), (sx(a) + .4, a, .075), (sx(b) + .4, b, .075), (sx(b) - 2.2, b, .07), lin('#f4f7f4'))
    pl = [(26, -200), (27, 0), (30, 60), (28, 130), (34, 260)]; [g.quad((a[0] - 3, a[1], .11), (a[0] + 3, a[1], .11), (b[0] + 3, b[1], .11), (b[0] - 3, b[1], .11), lin('#cda873')) for a, b in zip(pl, pl[1:])]; [g.quad((20 + (i % 5) * 34 + 44, 6 + (i // 5) * 40, .08), (50 + (i % 5) * 34 + 44, 6 + (i // 5) * 40, .08), (50 + (i % 5) * 34 + 44, 40 + (i // 5) * 40, .08), (20 + (i % 5) * 34 + 44, 40 + (i // 5) * 40, .08), lin(['#8fb14a', '#a98a4a', '#6f9a3a', '#c2a24a'][rng.integers(4)])) for i in range(30)]; g.obj('beach')
    def hut(i):
        m = MB(); w, d, h = rng.uniform(5.5, 7.5), rng.uniform(5, 6), 3.0; c = lin(['#f0a53a', '#4fa3b8', '#e4736a', '#8fbf6a', '#f2d9a0', '#b685c4', '#e88f4f', '#6fb7a4'][i % 8]); m.box(0, 0, 0, w, d, h, c); m.box(0, 0, 0, w + .3, d + .3, .3, shade(c, .7)); rc = lin(['#b5522f', '#8a5a36', '#c9d2d8'][i % 3]); m.prism([(-d / 2 - .6, h - .1), (d / 2 + .6, h - .1), (0, h + 1.9)], -w / 2 - .4, w / 2 + .4, rc, side=shade(c, 1.05)); m.quad((-.5, -d / 2 - .03, .3), (.5, -d / 2 - .03, .3), (.5, -d / 2 - .03, 2.3), (-.5, -d / 2 - .03, 2.3), lin('#5a3a26'))
        for x in (-w * .32, w * .32): m.box(x, -d / 2, 1.1, 1.2, .12, 1.1, WHITE); m.quad((x - .48, -d / 2 - .08, 1.2), (x + .48, -d / 2 - .08, 1.2), (x + .48, -d / 2 - .08, 2.1), (x - .48, -d / 2 - .08, 2.1), GD); m.box(x, -d / 2 - .2, .92, 1.2, .3, .16, lin('#e4736a'))
        m.add([(-w * .3, -.7 - d * .14, h + .95), (w * .1, -.7 - d * .14, h + .95), (w * .1, -d * .40, h + .42), (-w * .3, -d * .40, h + .42)], [(3, 2, 1, 0)], lin('#20406e', .35)); return m.mesh(f'hut{i}')
    H = [hut(i) for i in range(8)]; k = 0
    for j in range(14):
        for x in (19.5, 36.5, 47):
            y = -12 + j * 12.5 + (6 if x == 47 else 0) + rng.uniform(-1, 1)
            if (x == 36.5 and 20 < y < 44) or (x == 19.5 and y < 9): continue
            inst(H[k % 8], T(x + rng.uniform(-.6, .6), y, 0, (PI / 2 if x < 26 else -PI / 2) + rng.uniform(-.12, .12))); k += 1
    n = MB()   # unfinished frames, well, boats, table
    for q in range(3): x, y = 37, 168 + q * 13; [n.box(x + a, y + b, 0, .25, .25, 3, lin('#c49a62')) for a in (-3, 0, 3) for b in (-2.6, 2.6)]; [n.box(x, y + b, 3, 6.4, .25, .25, lin('#c49a62'), bottom=True) for b in (-2.6, 2.6)]
    n.cyl(33.5, 31, 0, 1.3, .95, lin('#c9c0ac'), 12); n.cyl(33.5, 31, .96, 1.05, .02, lin('#2f6b80', .3), 12); [n.tube((33.5 + a, 31, .9), (33.5 + a, 31, 2.9), .09, lin('#8a5a36'), 5) for a in (-1.2, 1.2)]; n.prism([(30.0, 2.9), (32.0, 2.9), (31.0, 3.8)], 31.8, 35.2, lin('#b5522f')); n.tube((32.3, 31, 2.6), (34.7, 31, 2.6), .07, lin('#8a5a36'), 5); [n.merge(cart(rng, i), T(24.2 + (i % 2) * 5.6, 12 + i * 9, .1, PI / 2)) for i in range(5)]; n.cyl(31, 40, 0, .09, 11, WHITE, 6); n.obj('stuff')
    b = MB(); bc = lin('#1f6f8f', .6); b.add([(-.75, -2.4, .75), (.75, -2.4, .75), (.95, .6, .8), (0, 2.9, 1.2), (-.95, .6, .8), (-.4, -2.1, 0), (.4, -2.1, 0), (.5, .5, 0), (0, 2.1, .1), (-.5, .5, 0)], [(5, 6, 1, 0), (6, 7, 2, 1), (7, 8, 3, 2), (8, 9, 4, 3), (9, 5, 0, 4), (0, 1, 2, 3, 4)], [bc] * 5 + [lin('#8a5a36')]); bm = b.mesh('boat'); [inst(bm, T(sx(y) + 7 + rng.uniform(-1, 2), y, .1, rng.uniform(1.0, 2.0), 1.3)) for y in (2, 9, 17, 31, 47, 58, 90)]; S['bt'] = [(inst(bm), -34 - 9 * i, 10 + 27 * i, 1.4 + i, .35) for i in range(6)]; from sc_port import ship; sh = ship(rng, 150, 24, '#c8371f').mesh('bigship'); inst(sh, T(-330, 420, 0, .5))
    tt = [tree(rng, 'palm', 1.0).mesh(f'p{i}') for i in range(5)] + [tree(rng, 'neem', 1.2).mesh(f'n{i}') for i in range(3)]
    for i in range(150): y = rng.uniform(-60, 420); inst(tt[rng.integers(5)], T(sx(y) + rng.uniform(17, 27), y, 0, rng.random() * 6, rng.uniform(.8, 1.15))) if not (26 < sx(y) + 27 and False) and rng.random() < .35 else None
    for i in range(1500): x, y = rng.uniform(58, 900), rng.uniform(-100, 1300); inst(tt[rng.integers(8)], T(x, y, 0, rng.random() * 6, rng.uniform(.9, 1.5))) if x > 250 or y > 250 else None
    ridge(rng, 1700, 190, lin('#6f8f5a')); pp = []; kd = []
    for i in range(74): x, y = rng.uniform(23.5, 32), rng.uniform(-4, 130); pp.append(dict(x=x, y=y, z=.11, yaw=rng.uniform(-3.1, 3.1), turn=.8, wave=1 if rng.random() < .10 else 0)) if rng.random() < .55 else pp.append(dict(x=x, y=y, z=.11, yaw=0 if rng.random() < .5 else PI, speed=rng.uniform(.9, 1.35)))
    for i in range(14): y = rng.uniform(0, 60); pp.append(dict(x=sx(y) + rng.uniform(4, 11), y=y, z=.1, yaw=rng.uniform(-3, 3), turn=.7))
    S['crowd'] = Crowd('col', pp, rng); S['anim'] = [Flags('f', [(31, 40, 10.8, 3.3, 2.2, .5, tiranga())], 48), Flock('g', 34, rng, (-8, 48, 17), 34, 6, '#f2f4f6', size=1.4), Smoke('s', [(47, 66, 5), (19.5, 88, 5)], 8, lin('#e4e4e0'), 12, .7, rng, (1.2, .4), 7)]; S['cam'] = camera(26, .1, 9000); S['pos'] = Spl([(-.5, (8, -46, 23)), (5, (15.5, -31, 14)), (11.5, (24.5, -13.5, 5.2))]); S['tgt'] = Spl([(-.5, (17, 40, 3)), (5, (21, 42, 3)), (11.5, (27.5, 44, 4))])
def a_colony(S, t):
    setu('wt', t * .32)
    for i, (o, x, y, r, v) in enumerate(S['bt']): o.matrix_world = mat4(T(x + v * t, y, .10 * math.sin(t * 1.7 + i), r + .05 * math.sin(t + i), 1.3))
def solar(rng, S):
    hz = (.96, .84, .66, 1); sky(rng, S, hz, top=(.20, .46, .82, 1), light=(.70, .80, 1, 1), sn=(-120, 40, 4.3, (1, .92, .76)), dist=2100, n=16); nx, ny = 160, 140; X, Y = np.meshgrid(np.linspace(-2600, 2600, nx), np.linspace(-400, 4200, ny)); d = np.maximum(np.abs(X) - 560, 0) + np.maximum(Y - 1250, 0) + np.maximum(-60 - Y, 0); Z = np.clip(d / 420, 0, 1.2) * (60 + 55 * np.sin(X / 210 + 1.3 * np.sin(Y / 330)) + 38 * np.sin(Y / 160 + X / 400)); m = MB(); ds = [lin('#dcae6c'), lin('#e3b878'), lin('#d3a261')]; F_ = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]; m.add(np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1), F_, [shade(ds[rng.integers(3)], rng.uniform(.97, 1.03)) for _ in F_]); g = m.obj('dunes'); g.data.polygons.foreach_set('use_smooth', np.ones(len(F_), bool)); r = MB(); r.quad((-4, -300, .06), (4, -300, .06), (4, 1500, .06), (-4, 1500, .06), lin('#8a7a66')); [r.quad((-.1, y, .08), (.1, y, .08), (.1, y + 5, .08), (-.1, y + 5, .08), WHITE) for y in range(-100, 1400, 12)]; r.obj('road')
    p = MB(); pc, fr = lin('#173a6b', .25), lin('#d5dadf', .5); p.box(0, 0, 1.55, 11.6, 3.4, .10, fr, bottom=True); [p.quad((-5.7 + i * 1.92, -1.62 + j * 1.64, 1.67), (-3.88 + i * 1.92, -1.62 + j * 1.64, 1.67), (-3.88 + i * 1.92, -.06 + j * 1.64, 1.67), (-5.7 + i * 1.92, -.06 + j * 1.64, 1.67), shade(pc, 1 + .12 * ((i + j) % 2))) for i in range(6) for j in range(2)]; pm = p.mesh('panel'); q = MB(); [q.tube((x, 0, 0), (x, 0, 1.6), .09, DARK, 5) for x in (-3.6, 3.6)]; qm = q.mesh('post'); S['pan'] = []
    for x in range(-39, 40):
        for y in range(-2, 150):
            if x == 0 or abs(x) * 13 > 60 + 5.2 * (y + 14) * 1.25: continue
            X_ = x * 13 + (1.5 if x > 0 else -1.5) * (1 + abs(x) // 13 * 4); S['pan'].append((inst(pm), X_, y * 7.4)); inst(qm, T(X_, y * 7.4, 0)) if y < 40 else None
    u = MB(); u.box(0, 0, 0, 12, 3, 3.2, WHITE); [u.box(-4 + i * 2.6, -1.55, .6, 1.8, .1, 1.8, lin('#9aa3aa')) for i in range(4)]; um = u.mesh('inv'); [inst(um, T(s * 12, y, 0, PI / 2)) for y in range(66, 1100, 118) for s in (-1, 1)]; tw = MB(); [tw.tube((a * 3.4, b * 3.4, 0), (a * .8, b * .8, 30), .16, lin('#b9bec4'), 4) for a in (-1, 1) for b in (-1, 1)]; [tw.tube((-6, 0, z), (6, 0, z), .16, lin('#b9bec4'), 4) for z in (22, 26, 30)]; [[tw.tube((a * h0, -h0, z), (-a * h1, -h1, z + 6), .09, lin('#b9bec4'), 3) for a in (-1, 1)] for z, h0, h1 in ((0, 3.4, 2.9), (6, 2.9, 2.3), (12, 2.3, 1.8), (18, 1.8, 1.3))]; tm = tw.mesh('pyl'); L_ = [(620 - 8 * i * 0, 60 + i * 150) for i in range(9)]; [inst(tm, T(-545, y, 0)) for _, y in L_]; wr = MB(); [[wr.tube((-545 + a, y0 + (y1 - y0) * k / 8, z - 26 * (k / 8) * (1 - k / 8)), (-545 + a, y0 + (y1 - y0) * (k + 1) / 8, z - 26 * ((k + 1) / 8) * (1 - (k + 1) / 8)), .05, DARK, 3) for k in range(8)] for (_, y0), (_, y1) in zip(L_, L_[1:]) for a in (-6, 6) for z in (22, 26, 30)]; wr.obj('wires')
    V, Au, Sc, Bs, Tr = vehicle_set(rng); S['v'] = [(inst(Tr[2][1]), 2, 240, -9), (inst(Tr[0][1]), -2, 30, 8), (inst(V[10][1]), 2, 520, -11)]; inst(V[11][1], T(3.0, 13, .06, .1)); pp = [dict(x=.9, y=5.4, z=.06, yaw=2.6, turn=.5, phone=1), dict(x=-.5, y=6.3, z=.06, yaw=-2.3, turn=.8), dict(x=-1.5, y=5.0, z=.06, yaw=-1.6, turn=.6), dict(x=2.0, y=7.0, z=.06, yaw=2.2, turn=.8, wave=1)]; kd = [KINDS.index(k) for k in ('salwar', 'cap', 'turban', 'shirt')]
    for i in range(52): s = rng.choice([-1, 1]); pp.append(dict(x=s * rng.uniform(4.4, 6.4), y=rng.uniform(12, 210), z=.05, yaw=rng.uniform(-3, 3), turn=.6)); kd.append(KINDS.index(['cap', 'shirt', 'cap', 'tee', 'salwar'][rng.integers(5)]))
    S['crowd'] = Crowd('sol', pp, rng, kd); S['anim'] = [Flock('b', 22, rng, (20, 110, 34), 50, 8, size=1.6)]; S['cam'] = camera(26, .1, 12000); S['pos'] = Spl([(-.5, (1.2, -4.5, 2.4)), (3.5, (-1.8, -9.5, 7.5)), (7.5, (-7, -20, 24)), (11.5, (-11, -30, 38))]); S['tgt'] = Spl([(-.5, (.4, 20, 2.2)), (3.5, (.6, 34, 1.5)), (7.5, (2, 70, 0)), (11.5, (4, 120, 0))])
def a_solar(S, t):
    a = .42 + .030 * (t - 5); c, s = math.cos(a), math.sin(a)
    for o, x, y in S['pan']: o.matrix_world = Matrix(((1, 0, 0, x), (0, c, -s, y + s * 1.6), (0, s, c, 1.6 - c * 1.6), (0, 0, 0, 1)))
    for o, x, y, v in S['v']: o.matrix_world = mat4(T(x, y + v * t, .06, 0 if v > 0 else PI))
def build(shot): S = {}; globals()[shot](np.random.default_rng(sum(map(ord, shot))), S); return S
def update(S, shot, t):
    for o, x, y, z, s, r in S['cl']: o.matrix_world = mat4(T(x + 4 * t, y, z, r, s))
    globals()['a_' + shot](S, t); S['crowd'].update(t); [a.update(t) for a in S['anim']]; look(S['cam'], S['pos'](t), S['tgt'](t))
