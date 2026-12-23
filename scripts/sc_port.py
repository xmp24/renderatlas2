# Mumbai container port: everything loaded, nothing moving
from assets import *
def ship(rng, L_=210, W=31, hull='#1f3f66'):
    m = MB(); hc, red, dk = lin(hull, .7), lin('#a8322a', .7), lin('#8d5a48'); a = L_ / 2
    plan = lambda k, b: [(-W / 2 * k, -a + 6 * b), (-W * .42 * k, -a), (W * .42 * k, -a), (W / 2 * k, -a + 6 * b), (W / 2 * k, a * .62), (W * .36 * k, a * .82), (W * .12 * k, a * (.95 + .05 * k) - 4 * b), (-W * .12 * k, a * (.95 + .05 * k) - 4 * b), (-W * .36 * k, a * .82), (-W / 2 * k, a * .62)]
    lv = [(-1, .93, 1.5, red), (2.2, .97, 1, hc), (13, 1.0, 0, hc)]; n = 10; v = []; f = []; c = []
    for z, k, b, _ in lv: v += [(x, y, z) for x, y in plan(k, b)]
    for q in range(2):
        for i in range(n): j = (i + 1) % n; f.append((q * n + i, q * n + j, (q + 1) * n + j, (q + 1) * n + i)); c.append(lv[q][3])
    f.append(tuple(range(2 * n, 3 * n))); c.append(dk); m.add(v, f, c); m.box(0, a * .84, 13, W * .5, 14, 1.6, hc, top=(.5, .9))
    for i in range(n):
        p, q = plan(1.0, 0)[i], plan(1.0, 0)[(i + 1) % n]; m.tube((*p, 14.1), (*q, 14.1), .09, WHITE, 3)
    by = -a * .62; m.box(0, by, 13, W * .82, 13, 22, WHITE); m.box(0, by + .5, 35, W * 1.0, 9, 3.2, WHITE); m.box(0, by + 5.1, 35.9, W * .96, .2, 1.3, GD, bottom=True)
    for z in range(16, 34, 3): [m.quad((x - .8, by + 6.56, z), (x - .8, by + 6.56, z + 1.2), (x + .8, by + 6.56, z + 1.2), (x + .8, by + 6.56, z), GD) for x in np.linspace(-W * .34, W * .34, 8)]; [m.quad((s * (W * .41 + .05), by + y - .8 * s, z), (s * (W * .41 + .05), by + y + .8 * s, z), (s * (W * .41 + .05), by + y + .8 * s, z + 1.2), (s * (W * .41 + .05), by + y - .8 * s, z + 1.2), GD) for y in (-4, 0, 4) for s in (-1, 1)]
    m.tube((0, by, 38), (0, by, 47), .3, WHITE, 5); m.tube((-3, by, 43), (3, by, 43), .15, WHITE, 4); m.box(0, by - 14, 13, 9, 9, 18, lin('#e08a1e', .7), top=.8); m.box(0, by - 14, 27, 8, 8, 2, DARK, bottom=True)
    y = -a * .5 + 6; bays = []
    while y < a * .74: bays.append(y); y += 12.9
    bays += [-a * .84, -a * .84 - 12.7] if L_ > 180 else []
    for y in bays:
        nx = 11 if abs(y) < a * .6 else 7; h = int(rng.integers(3, 7))
        for i in range(nx):
            hh = max(1, h + int(rng.integers(-1, 2)))
            for k in range(hh): c = lin(CONT[rng.integers(len(CONT))], .8); m.box((i - (nx - 1) / 2) * 2.55, y, 13.6 + k * 2.65, 2.44, 12.1, 2.58, shade(c, rng.uniform(.88, 1.1)))
    return m
def crane(col):
    m = MB(); c = lin(col, .65); s = 9
    for x in (-s, s):
        for y in (0, 17): m.box(x, y, 0, 1.3, 1.3, 38, c); m.box(x, y, 0, 3.4, 1.8, 1.6, DARK)
        m.box(x, 8.5, 11, 1.1, 17, 1.5, c, bottom=True); m.box(x, 8.5, 36.5, 1.3, 19, 1.7, c, bottom=True); m.tube((x, 0, 12), (x, 17, 36), .4, c, 5)
    for y in (0, 17): m.box(0, y, 36.5, 2 * s, 1.2, 1.5, c, bottom=True); m.box(0, y, 11, 2 * s, 1.0, 1.3, c, bottom=True)
    for x in (-3, 3): m.box(x, 26, 38, 1.0, 76, 1.8, c, bottom=True)
    for y in range(-10, 64, 6): m.box(0, y, 38.3, 6, .5, .6, c, bottom=True)
    for x in (-3, 3): m.tube((x, 17, 38), (0, 15, 60), .5, c, 5); m.tube((x, 0, 38), (0, 15, 60), .45, c, 5); m.tube((0, 15, 60), (x, 60, 39.6), .22, c, 4); m.tube((0, 15, 60), (x, 38, 39.6), .22, c, 4); m.tube((0, 15, 60), (x, -10, 39.6), .22, c, 4)
    m.box(0, -6, 39.8, 7, 9, 5, WHITE, topc=CONC); m.box(0, 34, 34.4, 2.6, 3, 2.8, GL, bottom=True)
    for x in (-1, 1): m.tube((x, 30, 38), (x, 30, 31), .06, DARK, 3)
    m.box(0, 30, 30.4, 2.5, 12, .6, lin('#f4c21f', .6), bottom=True); k = lin(CONT[1], .8); m.box(0, 30, 27.8, 2.44, 12.1, 2.58, k, bottom=True); return m
def sealink():
    m = MB(); w = lin('#e6e3da'); m.box(0, 0, 18, 1500, 22, 2.4, w, bottom=True); [m.box(x, 0, -2, 7, 16, 20, CONC) for x in range(-740, 750, 55)]
    for x in (-125, 125):
        for s in (-1, 1): m.tube((x, s * 17, 0), (x, s * 2, 105), 3.2, w, 6)
        m.box(x, 0, 100, 6, 7, 26, w)
        for i in range(1, 15):
            for d in (-1, 1): m.tube((x, 0, 122 - i * 1.3), (x + d * i * 8.2, 0, 20.4), .28, WHITE, 3)
    return m
def build(shot):
    S = {}; rng = np.random.default_rng(21); hz = (.78, .83, .90, 1); main_material(hz, 2300, start=80); world((.20, .46, .80, 1), hz, (.66, .78, 1, 1), 1.0); sun(-62, 36, 4.2, (1, .92, .78)); water_material(hz, 2300, (.015, .13, .20, 1), (.03, .25, .30, 1), .09, .4, 80)
    s = MB(); s.quad((-6000, .5, 0), (6000, .5, 0), (6000, 9000, 0), (-6000, 9000, 0), WHITE); me = s.mesh('sea'); me.materials.clear(); me.materials.append(MAT['w']); inst(me)
    g = MB(); g.box(0, -1500, -4, 9000, 3000, 8.0, lin('#a7a49b')); g.box(0, -1.0, 3.9, 9000, 1.6, .9, lin('#f0c23a')); g.box(0, .3, -3, 9000, .8, 7.2, DARK); Z = 4.0
    [g.cyl(x, -2.6, Z, .45, .9, DARK, 8) for x in range(-700, 700, 22)]; [g.box(0, y, Z, 1600, .25, .04, lin('#f0c23a')) for y in (-5, -28, -32, -44)]; [g.box(0, y, Z, 1600, .5, .06, DARK) for y in (-7, -24)]
    g.box(0, -262, Z, 5000, 60, .1, GRASS); g.box(0, -240, Z, 5000, 18, .12, ASPH); g.obj('land')
    lib = [container(c).mesh(f'cont{i}') for i, c in enumerate(CONT)]; bx = []
    for k in range(6):   # pre-merged stacks
        m = MB(); [m.merge(container(CONT[rng.integers(len(CONT))]), T(i * 2.6, j * 12.6, h * 2.62)) for i in range(6) for j in range(2) for h in range(int(rng.integers(2, 6)))]; bx.append(m.mesh(f'stack{k}'))
    for x in range(-640, 660, 26):
        for y in (-86, -122, -158, -194):
            if rng.random() < .93: inst(bx[rng.integers(6)], T(x + rng.uniform(-.3, .3), y, Z))
    # yard gantries
    r = MB(); yc = lin('#2f6fa8', .65); [r.box(x, y, 0, 1, 1.4, 19, yc) for x in (-11, 11) for y in (-5, 5)]; [r.box(0, y, 18, 24, 1.2, 1.6, yc, bottom=True) for y in (-5, 5)]; r.box(3, 0, 18.4, 4, 9, 3, WHITE); rm = r.mesh('rtg'); [inst(rm, T(x + 6.5, y + 6, Z)) for x, y in ((-300, -86), (-118, -122), (66, -86), (222, -158), (352, -122), (-430, -158))]
    cr = [crane(c).mesh(f'crane{i}') for i, c in enumerate(('#c8371f', '#2f6fa8', '#e08a1e'))]
    for i, x in enumerate((-330, -262, -196, -72, -8, 58, 122, 262, 330, 398, 520)): inst(cr[(i // 3) % 3], T(x, -24, Z))
    sh = [ship(rng, 214, 31, h).mesh(f'ship{i}') for i, h in enumerate(('#1f3f66', '#7b2d26', '#2f6b4f', '#26292e'))]; S['ships'] = []
    for i, (x, y, r_, k) in enumerate([(-262, 18.6, -PI / 2, 1), (22, 18.6, -PI / 2, 0), (320, 18.6, PI / 2, 2), (-420, 420, .5, 3), (-120, 700, 1.2, 0), (260, 520, .2, 1), (560, 380, -.6, 3), (-60, 330, 1.35, 2), (120, 1250, .4, 3), (-700, 1050, -.4, 2), (480, 1500, 1.3, 1), (-300, 1700, .1, 0)]): S['ships'].append((inst(sh[k]), x, y, r_, i))
    # skyline
    tw = [tower(rng, rng.uniform(18, 30), rng.uniform(18, 26), int(rng.integers(16, 44)), kind=('glass' if i % 2 else 'apt'))[0].mesh(f'tw{i}') for i in range(9)]; lo = [indian(rng, 14, 13, int(rng.integers(4, 7)), shop=False)[0].mesh(f'lo{i}') for i in range(7)]
    for i in range(330): x = rng.uniform(-2600, 2600); y = -rng.uniform(330, 1100); inst(tw[rng.integers(9)], T(x, y, Z, rng.integers(4) * PI / 2, rng.uniform(.8, 1.35)))
    for i in range(900): x = rng.uniform(-1500, 1500); y = -rng.uniform(296, 520); inst(lo[rng.integers(7)], T(x, y, Z, rng.integers(4) * PI / 2))
    hl = MB(); [hl.blob(x, -2300 + rng.uniform(-200, 200), -60, rng.uniform(320, 520), lin('#6f8f5a'), rng, .62, .1, 2) for x in range(-3600, 3700, 520)]; hl.obj('hills'); tr = [tree(rng, k, 1.3).mesh(f't{i}') for i, k in enumerate(('palm', 'palm', 'neem', 'neem'))]
    for i in range(260): inst(tr[rng.integers(4)], T(rng.uniform(-900, 900), -rng.uniform(252, 290), Z, rng.random() * 6))
    sl = sealink().obj('sealink', T(-900, 260, 0, .55) if shot == 'F' else T(1500, 900, 0, 1.0))
    # trucks waiting, workers standing
    V, Au, Sc, Bs, Tr = vehicle_set(rng); tks = [Tr[0][1], Tr[1][1]]
    fl = MB(); fl.box(0, 0, .9, 2.4, 12.4, .3, DARK); fl.box(0, 8, .5, 2.4, 2.4, 2.6, lin('#e2702e', .6), top=(.95, .85)); fl.quad((-1.05, 9.17, 1.9), (1.05, 9.17, 1.9), (1.0, 9.04, 2.9), (-1.0, 9.04, 2.9), GD); wheels(fl, (-1, 1), (8, 5.2, -3.4, -4.7), .5, .3); fm = []
    for i in range(4): q = MB(); q.merge(fl); q.merge(container(CONT[(i * 3 + 1) % 10]), T(0, 0, 1.2)); fm.append(q.mesh(f'trailer{i}'))
    for i, x in enumerate(np.arange(-420, 520, 19.5)): inst(fm[i % 4], T(x, -36.5, Z, -PI / 2))
    for i, x in enumerate(np.arange(-400, 520, 31)): inst((V + Tr)[rng.integers(len(V + Tr))][1], T(x, -48, Z, PI / 2))
    pp = []; kd = []
    for i in range(170):
        x = rng.uniform(-200, 200); y = rng.choice([-4.5, -10, -29, -33.5]) + rng.uniform(-1.2, 1.2); pp.append(dict(x=x, y=y, z=Z, yaw=rng.uniform(-.9, .9), speed=0, turn=.6, phone=1 if rng.random() < .25 else 0, wave=0)); kd.append(KINDS.index(['cap', 'shirt', 'turban', 'cap', 'tee', 'salwar'][rng.integers(6)]))
    for i, (x, y, k) in enumerate([(q - 100, w, e) for q, w, e in [(-24, -5.2, 'cap'), (-22.7, -4.6, 'shirt'), (-20.9, -5.6, 'cap'), (-18.8, -4.4, 'turban'), (-17.4, -5.0, 'cap'), (-14.5, -4.3, 'salwar'), (-12.8, -5.2, 'cap'), (-10.5, -4.6, 'shirt')]]): pp.append(dict(x=x, y=y, z=Z, yaw=rng.uniform(-.4, .4), turn=.8, call=1 if i in (1, 6) else 0)); kd.append(KINDS.index(k))
    for i in range(46): pp.append(dict(x=rng.uniform(-120, 160), y=-rng.uniform(8, 30), z=Z, yaw=rng.choice([PI / 2, -PI / 2]), speed=rng.uniform(1, 1.4), t0=26)); kd.append(0)
    S['crowd'] = Crowd('workers', pp, rng, kd)
    S['anim'] = [Flock('gulls', 40, rng, (-40, 70, 36), 60, 12, '#eceff2', 11, 2.0), Flock('gulls2', 22, rng, (-105, 60, 14), 24, 6, '#eceff2', 9, 1.6), Flags('fl', [(-101.5, -8, 15, 3.6, 2.4, .5, tiranga()), (60, -8, 15, 3.6, 2.4, .5, tiranga())], 48), Smoke('st', [(-430, 340, 34), (200, 480, 34)], 9, lin('#b9bcc0'), 46, 7, rng, (3, 1), 9)]
    p = MB(); [p.cyl(x, -8, Z, .1, 11.3, WHITE, 6) for x in (-101.5, 60)]; p.obj('poles')
    # tug boat still moving about
    b = MB(); b.box(0, 0, -.5, 7, 20, 3.6, lin('#c8371f', .6), top=(1.1, 1.05), topc=DIRT); b.box(0, 2, 3, 5, 7, 3.4, WHITE); b.box(0, 2.6, 6.4, 4.2, 4, 2.4, GD, top=.9, topc=WHITE); b.cyl(0, -3, 3, .8, 5, DARK); S['tug'] = [inst(b.mesh('tug')) for _ in range(3)]
    cm = [cloud(rng, 70).mesh(f'c{i}') for i in range(3)]; [c.polygons.foreach_set('use_smooth', np.ones(len(c.polygons), bool)) for c in cm]
    for i in range(44): a = rng.random() * 6.28; q = rng.uniform(1700, 4200); o = inst(cm[i % 3], T(q * math.cos(a), q * math.sin(a), q * rng.uniform(.12, .3) + 60, a, rng.uniform(1, 2.4))); o.visible_shadow = False
    S['cam'] = camera(27, .2, 14000)
    S['posF'] = Spl([(25.8, (-318, 262, 96)), (28.4, (-246, 202, 66)), (31.2, (-168, 118, 30)), (34.4, (-119, 38, 12.2))]); S['tgtF'] = Spl([(25.8, (-70, 0, 12)), (28.4, (-78, -2, 13)), (31.2, (-101, -6, 10)), (34.4, (-117, -12, 13.0))])
    S['posP'] = Spl([(28.4, (-127, -19.5, 8.4)), (29.4, (-124.5, -17.4, 7.7)), (30.4, (-122, -15.6, 7.1))]); S['tgtP'] = Spl([(28.4, (-104, 60, 9.5)), (29.4, (-106, 60, 9)), (30.4, (-108, 60, 8.6))]); return S
def update(S, shot, t):
    setu('wt', t * .32)
    for o, x, y, r, i in S['ships']: o.matrix_world = mat4(T(x, y, .35 * math.sin(t * .9 + i), r))
    for i, o in enumerate(S['tug']): o.matrix_world = mat4(T((-190, 90, -40)[i] + (5.5, -4, 3)[i] * (t - 26), (120, 190, 330)[i], .2 * math.sin(t * 2 + i), (-PI / 2, PI / 2, -PI / 2)[i]))
    S['crowd'].update(t); [a.update(t) for a in S['anim']]; look(S['cam'], S['pos' + shot](t), S['tgt' + shot](t))
