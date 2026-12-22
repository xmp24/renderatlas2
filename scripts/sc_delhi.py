# Delhi: arrival from the clouds down to a busy street (day 1, 9 am)
from assets import *
T_STOP = 23.2
B, P = 84.0, 75.0
def block(rng, kind, signs=False, avenue=0):
    m = MB(); h = P / 2; m.box(0, 0, 0, P, P, .18, PAVE)
    for s in range(4):   # road marks around the block
        M = T(0, 0, 0, s * PI / 2)
        for i in range(9): m.quad((-36 + i * 9, -B / 2 - .12, .02), (-32.5 + i * 9, -B / 2 - .12, .02), (-32.5 + i * 9, -B / 2 + .12, .02), (-36 + i * 9, -B / 2 + .12, .02), WHITE, M)
        for i in range(5): m.box(h - .4, -34 + 0 * i, .18, .1, .1, .1, PAVE, M)
    tr = lambda n, x0, x1, y0, y1, k='neem', s=1.0: [m.merge(tree(rng, k, s * rng.uniform(.85, 1.2)), T(rng.uniform(x0, x1), rng.uniform(y0, y1), .18, rng.random() * 6.28)) for _ in range(n)]
    if kind in ('dense', 'hero'):
        for s in range(4):
            M = T(0, 0, 0, s * PI / 2); x = -h + (2.5 if s % 2 == 0 else 18.5); xe = h - (2.5 if s % 2 == 0 else 18.5); front = (kind == 'hero' and s == avenue)
            while x < xe - 6:
                w = min(rng.uniform(8, 13.5), xe - x); w = xe - x if xe - x - w < 7 else w; d = rng.uniform(12, 15); bm, H = indian(rng, w - .15, d, int(rng.integers(2, 6)), shop=True if front else rng.random() < .55, signs=front); m.merge(bm, M @ T(x + w / 2, -h + 3 + d / 2, .18)); x += w
        for i in range(3):
            for j in range(2):
                if rng.random() < .85: w, d = rng.uniform(9, 12), rng.uniform(9, 12); bm, H = indian(rng, w, d, int(rng.integers(2, 5)), shop=False); m.merge(bm, T(-13 + i * 13, -7.5 + j * 15, .18, rng.integers(2) * PI))
        for s in range(4):
            for i in range(5):
                if rng.random() < .6 and not (kind == 'hero' and s == avenue): m.merge(tree(rng, 'neem', rng.uniform(.7, 1.0)), T(0, 0, 0, s * PI / 2) @ T(-28 + i * 14 + rng.uniform(-3, 3), -h + 1.2, .18))
    elif kind == 'tower':
        m.box(0, 0, .16, P - 6, P - 6, .1, GRASS)
        for sx in (-1, 1):
            for sy in (-1, 1): bm, H = tower(rng, rng.uniform(15, 19), rng.uniform(14, 18), int(rng.integers(9, 21)), kind='apt'); m.merge(bm, T(sx * 19, sy * 19, .18))
        m.box(0, 0, .2, 6, P - 6, .1, CONC); m.box(0, 0, .2, P - 6, 6, .1, CONC); m.box(0, 0, .3, 14, 7, .1, lin('#4fb3cf', .3)); tr(14, -34, 34, -34, -31); tr(14, -34, 34, 31, 34); tr(6, -34, -31, -30, 30)
    elif kind == 'office':
        for x, y, w, d, f in ((-18, -16, 24, 22, 22), (17, 15, 22, 26, 30), (19, -20, 18, 16, 12)): bm, H = tower(rng, w, d, int(f * rng.uniform(.7, 1.15)), kind='glass'); m.merge(bm, T(x, y, .18))
        m.box(-18, 18, .18, 30, 30, .1, GRASS); tr(9, -32, -5, 5, 32); tr(8, -34, 34, -36, -34)
    elif kind == 'park':
        m.box(0, 0, .16, P - 3, P - 3, .12, GRASS); m.box(0, 0, .2, 4, P - 3, .12, lin('#d9c08f')); m.box(0, 0, .2, P - 3, 4, .12, lin('#d9c08f')); m.cyl(0, 0, .2, 8, .3, lin('#d9c08f'), 16); m.cyl(0, 0, .4, 4.4, .7, WHITE, 12); m.cyl(0, 0, 1.0, 4.0, .14, lin('#4fb3cf', .3), 12)
        for sx in (-1, 1):
            for sy in (-1, 1): x0, x1 = sorted((sx * 7, sx * 34)); y0, y1 = sorted((sy * 7, sy * 34)); tr(11, x0, x1, y0, y1, s=1.2)
    elif kind == 'lawn':
        m.box(0, 0, .16, P - 1, P - 1, .12, GRASS); tr(5, -34, -26, -34, 34, s=1.1); tr(5, 26, 34, -34, 34, s=1.1)
    elif kind == 'temple':
        m.box(0, 0, .16, P - 4, P - 4, .16, lin('#e6cfa6')); m.merge(temple(rng), T(4, 0, .3, -PI / 2)); tr(8, -30, 34, 26, 34); tr(8, -30, 34, -34, -26); tr(4, 28, 34, -20, 20, 'palm')
        for i in range(9): m.merge(tree(rng, 'bush'), T(-33, -28 + i * 7, .3))
        for y in (-12, 12): m.merge(umbrella(lin('#f59f1b'), lin('#d81b60'), 2.2, 2.6), T(-30, y, .3))
    return m

def build(shot):
    S = {}; rng = np.random.default_rng(7); hz = (.70, .81, .93, 1); main_material(hz, 2300, start=80); world((.16, .40, .80, 1), hz, (.62, .77, 1, 1), 1.05); sun(218, 44, 4.0)
    A = MB(); A.quad((-4200, -4200, -.02), (4200, -4200, -.02), (4200, 4200, -.02), (-4200, 4200, -.02), ASPH); A.obj('ground')
    cx = lambda k: (57.5 + (k - 1) * B) if k > 0 else -(57.5 + (-k - 1) * B)
    lib = {}
    for i in range(5): lib[f'dense{i}'] = block(rng, 'dense').mesh(f'b_dense{i}')
    for k, n in (('tower', 2), ('office', 2), ('park', 2), ('lawn', 1)):
        for i in range(n): lib[f'{k}{i}'] = block(rng, k).mesh(f'b_{k}{i}')
    pick = ['dense0', 'dense1', 'dense2', 'dense3', 'dense4', 'tower0', 'tower1', 'office0', 'office1', 'park0', 'park1']; pw = np.array([.17, .17, .16, .15, .14, .05, .05, .02, .02, .04, .03]); pw /= pw.sum()
    R = 19 if shot == 'D' else 9
    for k in list(range(-R, 0)) + list(range(1, R + 1)):
        for j in range(-R, R + 1):
            if abs(k) == 1 and -1 <= j <= 4: continue
            x, y = cx(k), j * B; river = abs(x - 760 - 90 * math.sin(y / 420)) < 95
            if river: continue
            if 5 <= j <= 8 and abs(k) <= 2: nm = 'lawn0'
            elif 520 < x < 1000 and rng.random() < .5: nm = 'park0' if rng.random() < .5 else 'lawn0'
            elif (k + 9) ** 2 + (j - 8) ** 2 < 12 or (k - 5) ** 2 + (j - 12) ** 2 < 6: nm = ['office0', 'office1', 'tower0'][rng.integers(3)]
            else: nm = pick[rng.choice(len(pick), p=pw)]
            inst(lib[nm], T(x, y, 0, rng.integers(4) * PI / 2))
    w = MB(); ys = np.linspace(-4000, 4000, 60); [w.quad((760 + 90 * math.sin(a / 420) - 82, a, .3), (760 + 90 * math.sin(a / 420) + 82, a, .3), (760 + 90 * math.sin(b / 420) + 82, b, .3), (760 + 90 * math.sin(b / 420) - 82, b, .3), lin('#4d8ea8', .35)) for a, b in zip(ys, ys[1:])]; w.obj('river')
    # hero blocks along the avenue
    for j in range(-1, 5):
        for k in (-1, 1):
            if j == 1 and k == 1: block(rng, 'temple').obj('temple', T(cx(k), j * B)); continue
            block(rng, 'hero', True, avenue=0).obj(f'hero{j}{k}', T(cx(k), j * B, 0, PI / 2 if k < 0 else -PI / 2))
    # avenue strip
    m = MB(); y0, y1 = -1600, 470
    for sx in (-1, 1):
        m.box(sx * 16.6, (y0 + y1) / 2, 0, 6.8, y1 - y0, .18, PAVE); m.box(sx * 13.1, (y0 + y1) / 2, 0, .3, y1 - y0, .24, WHITE)
        for y in np.arange(-300, 460, 9):
            for x in (5.0, 8.6): m.quad((sx * x - .08, y, .02), (sx * x + .08, y, .02), (sx * x + .08, y + 4, .02), (sx * x - .08, y + 4, .02), WHITE)
    m.box(0, (y0 + y1) / 2, 0, 2.4, y1 - y0, .3, PAVE); m.box(0, (y0 + y1) / 2, .3, 1.8, y1 - y0, .06, GRASS)
    for y in np.arange(-280, 460, 3.2):
        if abs(y - 30) > 11: m.merge(tree(rng, 'bush', .8), T(0, y, .3, rng.random() * 6, .75))
    for y in (24, 28 + 126):   # crossings
        for i in range(17): x = -12 + i * 1.5; m.quad((x - .4, y, .03), (x + .4, y, .03), (x + .4, y + 5, .03), (x - .4, y + 5, .03), WHITE)
    for y in np.arange(-290, 460, 21):
        for sx in (-1, 1):
            m.merge(lamp(8.5), T(sx * 13.7, y + 4, .18, PI / 2 * sx)); m.merge(tree(rng, 'neem', .95), T(sx * 14.6, y + 13, .18)) if rng.random() < .8 else None
    for i, y in enumerate(np.arange(-60, 300, 13.5)):
        sx = -1 if i % 2 else 1; m.merge(cart(rng, i), T(sx * 15.4, y + rng.uniform(-2, 2), .18, PI / 2 + rng.uniform(-.2, .2)))
    for y in (62, 104, 188, 230):   # bunting across the street
        n = 34; pts = [(-19.5 + 39 * i / n, y, 9.6 - 1.7 * (1 - (2 * i / n - 1) ** 2)) for i in range(n + 1)]
        for a, b in zip(pts, pts[1:]): m.tube(a, b, .015, WHITE, 3); xm = (a[0] + b[0]) / 2; z = (a[2] + b[2]) / 2; m.add([(xm - .4, y, z), (xm + .4, y, z), (xm, y + .12, z - .75)], [(0, 1, 2)], SIGN[rng.integers(8)])
    m.obj('avenue'); gate().obj('gate', T(0, 560, .2)); g = MB(); g.cyl(0, 560, 0, 52, .2, lin('#e0c79c'), 40); g.obj('plaza')
    # metro viaduct + train
    v = MB(); vy = -126
    for x in np.arange(-1500, 1500, 28): v.cyl(x, vy, 0, 1.1, 9.6, CONC, 8) if abs(x) > 14 or True else None; v.box(x, vy, 9.0, 3, 7.4, 1.0, CONC, top=(1, 1.15), bottom=True)
    v.box(0, vy, 10, 3000, 8.6, 1.1, shade(CONC, 1.08), bottom=True); [v.box(0, vy + s * 4.3, 11.1, 3000, .2, 1.0, shade(CONC, 1.15)) for s in (-1, 1)]; v.obj('viaduct')
    c = MB(); c.box(0, 0, .5, 2.9, 21.4, 3.3, lin('#d7dce0', .4), top=(.9, 1)); [c.box(sx * 1.46, 0, 1.75, .06, 20.4, 1.0, GD) for sx in (-1, 1)]; [c.box(sx * 1.47, 0, 1.25, .06, 21.4, .28, lin('#e2a31b', .5)) for sx in (-1, 1)]; car_m = c.mesh('metro'); S['metro'] = [inst(car_m) for _ in range(16)]
    # traffic
    V, Au, Sc, Bs, Tr = vehicle_set(rng); S['cars'] = []
    for li, x in enumerate((-3.2, -6.8, -10.6, 3.2, 6.8, 10.6)):
        d = 1 if x < 0 else -1; y = -620.; lane = li % 3
        while y < 470:
            r = rng.random(); s_ = (Au if r < .30 else V if r < .72 else Sc if r < .86 else Bs if r < .92 else Tr) if lane else (Au if r < .2 else V if r < .9 else Sc); n, me, L_ = s_[rng.integers(len(s_))]
            y += L_ / 2; o = inst(me); S['cars'].append((o, x + rng.uniform(-.25, .25) * (1 if n != 'scoot' else 2.5), y, d, 10.5 - 1.4 * lane)); y += L_ / 2 + rng.uniform(2.2, 9.5) + (0 if y > -300 else 6)
    S['far'] = []
    for i in range(520 if shot == 'D' else 60):
        s_ = (Au, V, V, Bs)[rng.integers(4)]; me = s_[rng.integers(len(s_))][1]; o = inst(me); hor = rng.random() < .5; k = int(rng.integers(-9, 9)); q = rng.uniform(-800, 800); d = 1 if rng.random() < .5 else -1
        if hor: line = k * B + B / 2
        else: line = (cx(k if k else 1) + B / 2 * (1 if k > 0 else -1)) if k else cx(1) + B / 2
        S['far'].append((o, hor, line, q, d, rng.uniform(7, 11)))
    # people
    pp = []; far = shot == 'D'
    for i in range(330 if far else 230):
        sx = -1 if rng.random() < .5 else 1; d = 1 if rng.random() < .5 else -1; ph = 1 if rng.random() < .4 else 0
        pp.append(dict(x=sx * rng.uniform(16.3, 19.2), y=rng.uniform(-90, 260), z=.18, yaw=0 if d > 0 else PI, speed=rng.uniform(1.0, 1.55), t0=17, stop=T_STOP + rng.uniform(-.5, .55), look=1, phone=ph, call=0 if ph else (1 if rng.random() < .15 else 0), turn=.4))
    for i in range(34 if far else 60):   # crossing the avenue
        d = 1 if rng.random() < .5 else -1; q_ = rng.uniform(1, 12.5) if far else rng.uniform(9, 13); pp.append(dict(x=-d * q_, y=rng.uniform(24.2, 28.8), z=.03, yaw=-d * PI / 2, speed=rng.uniform(.9, 1.3), t0=19.5, stop=T_STOP + rng.uniform(-.4, .4), look=1, phone=1 if rng.random() < .35 else 0, turn=.5))
    # hero group, facing the camera
    kin = None; hg = [(-2.6, 31.6, 'sari'), (-1.2, 32.8, 'shirt'), (.4, 31.4, 'turban'), (1.7, 32.7, 'girl'), (3.1, 31.7, 'suit'), (4.6, 33.2, 'salwar'), (-4.1, 33.0, 'tee'), (-5.8, 32.2, 'kurta'), (6.2, 32.4, 'cap'), (-.4, 35.0, 'wsuit'), (2.6, 35.4, 'kurta'), (-3.2, 35.6, 'salwar'), (5.4, 36.0, 'shirt'), (-7.4, 34.6, 'girl'), (7.8, 34.4, 'sari'), (-6.2, 36.8, 'suit'), (.9, 37.8, 'tee')]
    for i in range(26):
        a = rng.uniform(-10, 10); b = rng.uniform(33.5, 41); hg.append((a, b, KINDS[rng.choice(len(KINDS), p=KW / KW.sum())])) if all((a - q[0]) ** 2 + (b - q[1]) ** 2 > .9 for q in hg) else None
    for x, y, kd in hg: pp.append(dict(x=x, y=y + 1.6, z=.03, yaw=PI + rng.uniform(-.35, .35), speed=rng.uniform(.8, 1.1), t0=T_STOP - 1.8, stop=T_STOP + rng.uniform(-.35, .2), look=1, phone=1 if rng.random() < .5 else 0, turn=.35))
    names = list(rng.choice(len(KINDS), len(pp) - len(hg), p=KW / KW.sum())) + [KINDS.index(h[2]) for h in hg]; S['crowd'] = Crowd('crowd', pp, rng, names)
    # flags, birds, clouds, smoke
    pm = MB(); fl = []
    for x, y, h in ((-19.2, 48, 13), (19.2, 118, 13), (-19.2, 176, 13)): pm.cyl(x, y, 0, .09, h, WHITE, 6); fl.append((x, y, h - .2, 3.6, 2.4, .5, tiranga()))
    pm.cyl(60, 500, 0, .5, 62, WHITE, 8); fl.append((60, 500, 61, 27, 18, .2, tiranga())); pm.obj('poles'); S['anim'] = [Flags('tiranga', fl, 48), Flock('b1', 46, rng, (30, 150, 34), 46, 7, size=1.3), Flock('b2', 40, rng, (-60, -200, 70), 60, 10, size=2.2)]
    S['anim'].append(Smoke('chai', [(-15.6, 40.5, 1.6), (15.5, 66, 1.6)], 7, lin('#f2f2ee'), 3.2, .22, rng, (.2, .1), 3.2))
    if shot == 'D':
        S['cl'] = []; cm = [cloud(rng, 55).mesh(f'cloud{i}') for i in range(4)]
        for m_ in cm: m_.polygons.foreach_set('use_smooth', np.ones(len(m_.polygons), bool))
        for i in range(70):
            x, y, z = rng.uniform(-1500, 1500), rng.uniform(-1500, 1900), rng.uniform(560, 900)
            if abs(x + 60) < 170 and y < 300: x += 330 * np.sign(x + 60)
            o = inst(cm[i % 4]); o.visible_shadow = z > 9999; S['cl'].append((o, x, y, z, rng.uniform(.8, 1.9), rng.random() * 6))
    for i in range(26):
        if i == 0: cm2 = [cloud(rng, 60).mesh(f'far{i}') for i in range(3)]; [m_.polygons.foreach_set('use_smooth', np.ones(len(m_.polygons), bool)) for m_ in cm2]
        o = inst(cm2[i % 3]); o.visible_shadow = False; a = rng.uniform(-.75, .75); q = rng.uniform(1500, 3000); S.setdefault('cl', []).append((o, q * math.sin(a), q * math.cos(a), q * rng.uniform(.14, .34), rng.uniform(1.0, 2.2), rng.random() * 6))
    S['cam'] = camera(26 if shot == 'D' else 30, .1, 9000)
    S['posD'] = Spl([(11.8, (-262, -1210, 1120)), (13.2, (-200, -950, 760)), (14.8, (-125, -630, 408)), (16.4, (-62, -372, 188)), (18.0, (-22, -178, 76)), (19.4, (-6, -72, 32)), (20.7, (0, -16, 13.5)), (21.8, (1.6, 6, 7.6))]); S['tgtD'] = Spl([(11.8, (-60, -380, 0)), (13.2, (-36, -260, 0)), (14.8, (-14, -120, 0)), (16.4, (-3, -10, 0)), (18.0, (0, 70, 0)), (19.4, (0, 108, 2.5)), (20.7, (.4, 116, 6)), (21.8, (.6, 110, 8))])
    S['posE'] = Spl([(21.4, (-3.1, 24.9, 1.82)), (24.6, (-1.2, 25.5, 1.62)), (28.0, (.9, 26.1, 1.40))]); S['tgtE'] = Spl([(21.4, (-1.1, 34, 2.05)), (24.6, (-.1, 34, 2.35)), (28.0, (.9, 34, 2.85))]); return S
def dist(t, v, t1, t2):
    """distance along the lane with a smooth stop between t1 and t2"""
    D = t2 - t1; u = min(max((t - t1) / D, 0), 1); return v * (min(t, t1) - 17 + D * (u - u ** 3 + u ** 4 / 2))
def update(S, shot, t):
    if 'plan' not in S:   # who queues at the crossing and who is already past it (they stop later, with everybody)
        S['plan'] = []
        for o, x, y, d, v in S['cars']:
            pos = lambda D: (y + d * (D - v * 3 + 620)) % 1090 - 620
            e = (14.6, 17.0); L_ = (22.0, 23.5); queued = d * (pos(dist(99, v, *e)) - 30) < 0; w = e if queued else L_; hide = 19 < pos(dist(99, v, *w)) < 42; S['plan'].append(w); o.hide_render = hide
    for (o, x, y, d, v), w in zip(S['cars'], S['plan']): o.matrix_world = mat4(T(x, (y + d * (dist(t, v, *w) - v * 3 + 620)) % 1090 - 620, 0, 0 if d > 0 else PI))
    for o, hor, line, q, d, v in S['far']:
        a = (q + d * v * (t - 17) + 800) % 1600 - 800; o.matrix_world = mat4(T(a, line - d * 2.0, 0, -PI / 2 * d) if hor else T(line - d * 2.0, a, 0, 0 if d > 0 else PI))
    for i, o in enumerate(S['metro']): tr = i // 8; d = 1 if tr else -1; o.matrix_world = mat4(T(d * (-330 + (t - 17) * 21) + (i % 8) * 22 * -d + (60 if tr else 40), -126 + (-1.9 if tr else 1.9), 11, PI / 2))
    S['crowd'].update(t); [a.update(t) for a in S['anim']]
    for o, x, y, z, s, r in S.get('cl', []): o.matrix_world = mat4(T(x + 5 * (t - 17), y, z, r, s))
    k = shot; look(S['cam'], S['pos' + k](t), S['tgt' + k](t))
