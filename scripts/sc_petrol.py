# the fuel queue
from sc_delhi import *
def station(rng):
    m = MB(); o, b = lin('#f07f1a', .6), lin('#17407a', .6); m.box(0, 0, 0, 34, 40, .2, lin('#bdb9ae')); m.box(0, 0, 6, 25, 31, 1.5, o, bottom=True, topc=lin('#a9aeb2')); [m.box(px, py, 7.55, 5.4, 3.4, .12, lin('#20406e', .35)) for px in (-8.6, -2.9, 2.9, 8.6) for py in (-12, -8, -4, 0, 4, 8, 12)]; m.box(0, 0, 6.45, 25.1, 31.1, .55, WHITE, bottom=True); m.box(0, 0, 5.94, 24, 30, .06, WHITE, bottom=True)
    for x in (-7, 0, 7):
        for y in (-9, 9): m.box(x, y, .2, .6, .6, 5.8, WHITE)
        m.box(x, 0, .2, 1.4, 25, .25, lin('#e9c13a'))
        for y in (-6, 0, 6):
            m.box(x, y, .45, .8, 1.2, 1.9, WHITE); m.box(x, y, 2.35, .84, 1.24, .35, o); m.box(x, y, .45, .84, 1.24, .4, b)
            for s in (-1, 1): m.box(x + s * .41, y, 1.5, .03, .8, .5, DARK); m.box(x + s * .43, y, 1.62, .02, .6, .22, lin('#ff5a3c', 0)); m.box(x + s * .43, y + .35, 1.0, .1, .1, .35, DARK); m.tube((x + s * .43, y + .35, 1.0), (x + s * .75, y + .1, .7), .025, DARK, 4)
        for y in np.linspace(-13, 13, 6): m.box(x + 3.4, y, 5.9, .4, 1.8, .05, lin('#fff4d8', 0), bottom=True)
    m.box(12.5, 0, .2, 7, 24, 4.2, lin('#efe6d3')); m.quad((8.95, -9, .4), (8.95, -9, 3.3), (8.95, 9, 3.3), (8.95, 9, .4), GL); m.box(8.9, 0, 3.5, .3, 23, .7, b, bottom=True); tx = text_mb('FUEL', 1.05, WHITE, FONT)
    for y in (-12, 0, 12): m.merge(tx, T(-12.58, y, 6.36, -PI / 2))
    for x in (-8, 0, 8): m.merge(tx, T(x, -15.58, 6.36)); m.merge(tx, T(x, 15.58, 6.36, PI))
    return m
def nostock():
    m = MB(); m.box(0, 0, 0, 1.15, .06, .5, WHITE, bottom=True); m.merge(text_mb('RATIONED', .21, lin('#c4161c'), FONT), T(0, -.05, .16)); return m
def board():
    m = MB(); m.box(-1.6, 0, 0, .3, .3, 9.4, DARK); m.box(1.6, 0, 0, .3, .3, 9.4, DARK); m.box(0, 0, 4.2, 4.6, .5, 5.4, lin('#17407a', .6), bottom=True)
    for s in (0, PI): M = T(0, 0, 0, s); m.merge(text_mb('FUEL', 1.25, WHITE, FONT), M @ T(0, -.28, 8.2)); m.box(0, -.26, 6.35, 4.2, .06, 1.35, lin('#d42a1e', 0), M, bottom=True); m.merge(text_mb('5 L MAX', .82, WHITE, FONT), M @ T(0, -.32, 6.72)); m.merge(text_mb('PER VEHICLE', .5, WHITE, FONT), M @ T(0, -.28, 5.3))
    return m
def build(shot):
    S = {}; rng = np.random.default_rng(33); hz = (.86, .82, .74, 1); main_material(hz, 1500, start=60); world((.27, .52, .80, 1), hz, (.70, .78, .95, 1), 1.0); sun(118, 34, 4.3, (1, .88, .68))
    A = MB(); A.quad((-4000, -4000, -.02), (4000, -4000, -.02), (4000, 4000, -.02), (-4000, 4000, -.02), ASPH); A.obj('ground')
    lib = [block(rng, 'dense').mesh(f'd{i}') for i in range(4)] + [block(rng, 'tower').mesh('tw0'), block(rng, 'tower').mesh('tw1'), block(rng, 'office').mesh('of'), block(rng, 'park').mesh('pk')]
    for k in range(-9, 10):
        for j in range(-7, 16):
            if k == 0: continue
            x = 61.5 + (k - 1) * B if k > 0 else -(61.5 + (-k - 1) * B); y = j * B - 20
            if k == 1 and j == 0: continue
            if abs(k) == 1 and -3 <= j <= 4: block(rng, 'hero', True).obj(f'h{k}{j}', T(x, y, 0, PI / 2 if k < 0 else -PI / 2)); continue
            inst(lib[rng.choice(8, p=[.17, .17, .16, .14, .11, .11, .05, .09])], T(x, y, 0, rng.integers(4) * PI / 2))
    m = MB(); y0, y1 = -1700, 600
    m.box(-18.8, (y0 + y1) / 2, 0, 9, y1 - y0, .18, PAVE); [m.box(20.6, a, 0, 5.4, b_, .18, PAVE) for a, b_ in (((y0 - 62) / 2, -62 - y0), ((y1 + 22) / 2, y1 - 22))]; m.box(-1.5, (y0 + y1) / 2, 0, 1.6, y1 - y0, .5, CONC); m.box(-1.5, (y0 + y1) / 2, .5, 1.2, y1 - y0, .1, GRASS)
    for y in np.arange(-900, 560, 9): [m.quad((x - .08, y, .02), (x + .08, y, .02), (x + .08, y + 4, .02), (x - .08, y + 4, .02), WHITE) for x in (-5.5, -9.5, 3.2, 7.2, 11.4, 15.0)]
    for y in np.arange(-900, 560, 22): m.merge(lamp(8.5), T(-14.6, y, .18, -PI / 2)); m.merge(tree(rng, 'neem' if rng.random() < .7 else 'palm', 1.1), T(-17.5, y + 11, .18)); (m.merge(tree(rng, 'neem', 1.0), T(20.5, y + 9, .18)), m.merge(lamp(8.5), T(18.6, y, .18, PI / 2))) if not -104 < y < 24 else None
    for y in np.arange(-890, 560, 6): m.merge(tree(rng, 'bush', .7), T(-1.5, y, .6, rng.random() * 6, .6))
    m.box(61.5, -20, 0, 76, 80, .12, PAVE); [m.merge(tree(rng, 'palm' if i % 3 else 'neem', 1.0), T(rng.uniform(62, 95), rng.uniform(-56, 16), .12)) for i in range(16)]
    for i in range(12): m.merge(cart(rng, i), T(-18.2 + rng.uniform(-.6, .6), -190 + i * 19, .18, PI / 2))
    m.obj('road'); ns = nostock().mesh('ns'); [inst(ns, T(41 + x - .5, -18 + y, 1.42, -PI / 2)) for x, y in ((-7, 6), (0, 0), (7, 6), (0, -6))]; station(rng).obj('station', T(41, -18, .02)); board().obj('board', T(23.4, 7, .1, .22)); bd, _ = indian(rng, 22, 14, 4, shop=True, signs=True); bd.obj('back', T(80, 6, .1, -PI / 2))
    V, Au, Sc, Bs, Tr = vehicle_set(rng); S['q'] = []
    for li, x in enumerate((1.3, 5.2, 9.3, 13.2, 16.9)):   # the queue: 5 lanes, scooters outside
        y = -4. - li * 1.5 if li < 4 else -26.
        while y > -1000:
            r = rng.random(); s_ = Sc if li == 4 or (li == 0 and r < .5) else (Au if r < .30 else V if r < .84 else Sc if r < .9 else Bs if r < .945 else Tr); n, me, L_ = s_[rng.integers(len(s_))]; y -= L_ / 2
            S['q'].append((inst(me), x + rng.uniform(-.3, .3), y, 0, rng.uniform(.0, 1))); y -= L_ / 2 + rng.uniform(.7, 1.6) * (.55 if n == 'scoot' else 1)
    for x in (30.6, 37.4, 44.4):   # at the pumps
        for y in (-27, -18, -9): s_ = (Au, V, Sc)[rng.integers(3)]; S['q'].append((inst(s_[rng.integers(len(s_))][1]), x + .5, y + rng.uniform(-1, 1), 0, -1))
    tk = tanker().mesh('tanker'); inst(tk, T(56.5, -46, .15, PI / 2 + .15)); S['mv'] = []
    for li, x in enumerate((-3.6, -7.5, -11.5)):
        y = 700.
        while y > -900: s_ = (Au, V, V, Sc, Bs)[rng.integers(5)]; n, me, L_ = s_[rng.integers(len(s_))]; S['mv'].append((inst(me), x, y, 9.5 - li)); y -= L_ + rng.uniform(14, 48)
    pp = []; kd = None
    for i in range(210): x = rng.choice([3.25, 7.25, 11.25, 15.1, 18.7, -16.5, -18.5]) + rng.uniform(-.25, .25); pp.append(dict(x=x, y=rng.uniform(-210, -2), z=.02 if -16 < x < 18 else .18, yaw=rng.uniform(-3.1, 3.1) if rng.random() < .5 else rng.uniform(-.5, .5), turn=.7, phone=1 if rng.random() < .35 else 0, call=0, wave=0))
    for i in range(46): d = 1 if rng.random() < .5 else -1; pp.append(dict(x=rng.uniform(-22, -17), y=rng.uniform(-300, 40), z=.18, yaw=0 if d > 0 else PI, speed=rng.uniform(1, 1.5), t0=30))
    hero = [(33.2, -23.6), (33.4, -8.2), (29.1, -20.7), (28.7, -16.0), (28.9, -11.8), (35.2, -15.6), (36.3, -21.8), (39.6, -14.6), (40.2, -21.2), (27.6, -24.4), (26.3, -18.6), (25.8, -13.5), (42.2, -9.6), (27.2, -8.4)]
    for i, (x, y) in enumerate(hero): pp.append(dict(x=x, y=y, z=.22, yaw=rng.uniform(1.2, 2.6) if i % 2 else rng.uniform(.4, 1.6), turn=.7, phone=1 if i % 3 == 0 else 0, call=1 if i % 5 == 1 else 0))
    S['crowd'] = Crowd('queue', pp, rng); pm = MB(); fl = []
    for x, y in ((24.4, 12), (24.4, 16)): pm.cyl(x, y, 0, .07, 9, WHITE, 6); fl.append((x, y, 8.8, 2.4, 1.6, .6, [lin('#f07f1a')] * 2 + [WHITE] * 2 + [lin('#17407a')] * 2))
    pm.obj('poles'); S['anim'] = [Flags('fl', fl, 12), Flock('b', 40, rng, (20, -170, 42), 50, 8, size=1.6), Smoke('ex', [(5.2, -31, .4), (9.3, -47, .4), (13.2, -62, .4), (1.4, -76, .4)], 6, lin('#c9c5bd'), 2.6, .35, rng, (.5, .3), 3)]
    cm = [cloud(rng, 60).mesh(f'c{i}') for i in range(3)]; [c.polygons.foreach_set('use_smooth', np.ones(len(c.polygons), bool)) for c in cm]
    for i in range(30): a = rng.uniform(-1, 1); q = rng.uniform(1500, 3200); o = inst(cm[i % 3], T(q * math.sin(a), q * math.cos(a), q * rng.uniform(.14, .32), a, rng.uniform(1, 2.2))); o.visible_shadow = False
    if shot == 'O': l = bpy.data.lights.new('can', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y, l.energy = 22, 28, 3000; l.color = (1, .95, .86); lo = bpy.data.objects.new('can', l); bpy.context.scene.collection.objects.link(lo); lo.location = (41, -18, 5.8)
    S['cam'] = camera(26, .1, 9000)
    S['posO'] = Spl([(30.2, (6, -168, 31)), (33.0, (9, -124, 21.5)), (35.8, (14, -80, 12)), (38.4, (20.4, -45, 5.2)), (40.2, (23.4, -30.5, 3.0)), (41.4, (24.4, -25.6, 2.45))]); S['tgtO'] = Spl([(30.2, (12, -70, 0)), (33.0, (14, -40, 0)), (35.8, (22, -16, 1.2)), (38.4, (32, -10, 2.0)), (40.2, (37, -12.5, 2.0)), (41.4, (38, -13.5, 2.0))])
    S['posQ'] = Spl([(34.3, (24.0, -28.5, 2.6)), (36.1, (24.9, -21.5, 2.25)), (37.9, (26.2, -14.4, 2.1))]); S['tgtQ'] = Spl([(34.3, (36, -17.5, 1.9)), (36.1, (37, -14.0, 2.0)), (37.9, (38, -10.2, 2.3))]); return S
def update(S, shot, t):
    for o, x, y, r, k in S['q']:   # stop-and-go creeping wave
        if k < 0: d = 0
        else: w = t * .42 + y / 46; fl = math.floor(w); u = min(1, max(0, (w - fl - .55) / .45)); d = 1.5 * (fl + u * u * u * (u * (u * 6 - 15) + 10) - math.floor(30 * .42))
        o.matrix_world = mat4(T(x, y - 8 + min(d, 8) if k >= 0 else y, .02 if k >= 0 else .24, 0))
    for o, x, y, v in S['mv']: o.matrix_world = mat4(T(x, (y - v * (t - 30) + 900) % 1600 - 900, 0, PI))
    S['crowd'].update(t); [a.update(t) for a in S['anim']]; look(S['cam'], S['pos' + shot](t), S['tgt' + shot](t))
