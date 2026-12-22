# assets.py - low-poly pieces (all original, made by script)
from lib import *
FONT = None
GL = lin('#6fa3c4', .3); GD = lin('#2b4256', .3); GD2 = lin('#3c5a70', .3); DARK = lin('#23262b'); CONC = lin('#b9b4a8'); ASPH = lin('#4a4d52'); PAVE = lin('#c4bcab'); WHITE = lin('#ece8dd'); GRASS = lin('#7da345'); DIRT = lin('#b99a6b')
WALLS = [lin(c) for c in ('#ead9b5', '#e2b48a', '#d98f6c', '#a9c9c0', '#9fbdd6', '#e6c9c2', '#efe6d3', '#e8c76a', '#c9d6b0', '#d7a5a0', '#f0ece2', '#c7b299', '#e0987a', '#8fb3ac')]
SIGN = [lin(c) for c in ('#c62828', '#1565c0', '#f9a825', '#2e7d32', '#6a1b9a', '#ef6c00', '#00838f', '#ad1457')]
WORDS = ['TEA HOUSE', 'MOBILE WORLD', 'SWEETS', 'BOOKS', 'PHARMACY', 'TAILOR', 'JEWELLERS', 'BANK', 'SAREES', 'CAFE', 'ELECTRONICS', 'BAKERY', 'OPTICIAN', 'SPICES', 'GYM', 'TRAVELS', 'SHOES', 'STUDIO']

def wall(m, M, w, floors, fh, z0, rng, col, style='flat', wincol=None, lit=0.0):
    """facade in plane y=0 facing -y, from x=-w/2..w/2"""
    n = max(1, int(w / 2.9)); p = w / n; fr = shade(col, 1.18); bal = rng.random(n) < (.45 if style == 'bal' else .15)
    for f in range(floors):
        z = z0 + f * fh
        for i in range(n):
            x = -w / 2 + (i + .5) * p; ww, wh = min(1.45, p * .55), 1.45; zb = z + .95; on = lit and rng.random() < lit; g = lin('#ffd68a', 0) if on else (GD if rng.random() < .55 else GD2 if rng.random() < .7 else GL)
            if bal[i]:
                m.box(x, -.62, z + .02, p * .86, 1.25, .13, shade(col, .92), M, bottom=True); rc = shade(col, 1.12) if rng.random() < .5 else lin('#5c6670'); m.box(x, -1.2, z + .15, p * .86, .07, .82, rc, M); m.box(x - p * .41, -.62, z + .15, .06, 1.15, .82, rc, M); m.box(x + p * .41, -.62, z + .15, .06, 1.15, .82, rc, M)
                m.quad((x - ww * .55, -.03, z + .15), (x + ww * .55, -.03, z + .15), (x + ww * .55, -.03, z + 2.35), (x - ww * .55, -.03, z + 2.35), g, M)
                r = rng.random()
                if r < .35:
                    for q in range(3): m.box(x + (q - 1) * .5, -1.27, z + .4, .4, .03, .62, SIGN[rng.integers(8)] if rng.random() < .6 else WHITE, M)
                elif r < .7: m.blob(x + p * .25, -.95, z + .55, .32, lin('#4f8a3a'), rng, M=M, sub=0); m.box(x + p * .25, -.95, z + .15, .3, .3, .3, lin('#b5623c'), M)
            else:
                m.box(x, -.02, zb - .08, ww + .2, .1, wh + .16, fr, M); m.quad((x - ww / 2, -.085, zb), (x + ww / 2, -.085, zb), (x + ww / 2, -.085, zb + wh), (x - ww / 2, -.085, zb + wh), g, M); m.box(x, -.09, zb, .06, .05, wh, fr, M)
                m.box(x, -.3, zb + wh + .12, ww + .5, .6, .08, shade(col, 1.08), M, bottom=True)
                if rng.random() < .22: m.box(x + ww * .2, -.3, zb - .72, .8, .42, .55, lin('#dcdcd6'), M, bottom=True); m.quad((x + ww * .2 - .22, -.52, zb - .65), (x + ww * .2 + .22, -.52, zb - .65), (x + ww * .2 + .22, -.52, zb - .25), (x + ww * .2 - .22, -.52, zb - .25), lin('#7c8286'), M)
        m.box(0, -.06, z - .1, w, .14, .16, shade(col, 1.12), M)
def tank(m, M, x, y, z, rng):
    c = [lin('#1d1f22', .7), lin('#1d1f22', .7), lin('#e8e8e4'), lin('#2f6fa8')][rng.integers(4)]; m.box(x, y, z, 1.7, 1.7, .5, CONC, M); m.loft([(z + .5, .72, .72, x, y), (z + 1.75, .74, .74, x, y), (z + 1.95, .5, .5, x, y), (z + 2.0, .26, .26, x, y), (z + 2.12, .26, .26, x, y)], c, 9, M)
def roof(m, M, w, d, z, rng, col, solar=.4):
    rc = [lin('#cdbfa6'), lin('#b8a68c'), lin('#c07b5c'), lin('#d8d3c6')][rng.integers(4)]; m.quad((-w / 2, -d / 2, z + .02), (w / 2, -d / 2, z + .02), (w / 2, d / 2, z + .02), (-w / 2, d / 2, z + .02), rc, M); pc = shade(col, 1.1)
    for a in ((0, -d / 2, w, .22), (0, d / 2, w, .22), (-w / 2, 0, .22, d), (w / 2, 0, .22, d)): m.box(a[0], a[1], z, a[2] + .1, a[3] + .1, .95, pc, M)
    sx = (w / 2 - 2.2) * (1 if rng.random() < .5 else -1); m.box(sx, d / 2 - 2.4, z, 3.4, 3.6, 2.5, col, M, topc=shade(rc, .95)); m.quad((sx - .5, d / 2 - 4.23, z), (sx + .5, d / 2 - 4.23, z), (sx + .5, d / 2 - 4.23, z + 2), (sx - .5, d / 2 - 4.23, z + 2), lin('#5f7f95'), M); tank(m, M, sx, d / 2 - 2.4, z + 2.5, rng)
    if w > 8 and rng.random() < .7: tank(m, M, -sx * .8, d / 2 - 1.6, z, rng)
    if rng.random() < solar:
        for i in range(int((w - 5) / 2.2)): x = -np.sign(sx) * (w / 2 - 1.8 - i * 2.2); m.add([(x - 1, -d / 2 + 1.2, z + .4), (x + 1, -d / 2 + 1.2, z + .4), (x + 1, -d / 2 + 3, z + 1.3), (x - 1, -d / 2 + 3, z + 1.3)], [(0, 1, 2, 3)], lin('#20406e', .35), M); m.tube((x, -d / 2 + 3, z), (x, -d / 2 + 3, z + 1.25), .05, DARK, 4, M)
    elif rng.random() < .6:
        y = -d / 2 + 2.2; L_ = w * .3; m.tube((-L_, y, z), (-L_, y, z + 2), .04, DARK, 4, M); m.tube((L_, y, z), (L_, y, z + 2), .04, DARK, 4, M); m.tube((-L_, y, z + 1.95), (L_, y, z + 1.95), .015, WHITE, 3, M)
        for i in range(int(L_ * 2 / .9)): m.box(-L_ + .5 + i * .9, y, z + .95, .7, .03, 1.0, (SIGN + [WHITE, WHITE, WALLS[4]])[rng.integers(11)], M)
    if rng.random() < .5: x = -sx * .4; m.tube((x, 0, z), (x, 0, z + 2.6), .04, DARK, 4, M); m.loft([(z + 1.0, .05, .05, x, .3), (z + 1.25, .5, .5, x, .3)], lin('#c9ccd0'), 8, M)
def indian(rng, w, d, floors, col=None, shop=True, signs=False, name=None, lit=0., style=None):
    """flat-roof street building; front faces -y; origin = centre of footprint"""
    m = MB(); col = col or WALLS[rng.integers(len(WALLS))]; fh = 3.2; g = 3.9 if shop else 3.2; H = g + floors * fh; I = None; st = style or ('bal' if rng.random() < .6 else 'flat')
    m.box(0, 0, 0, w, d, H, col, I); m.box(0, 0, 0, w + .25, d + .25, .35, shade(col, .75), I)
    F = T(0, -d / 2); wall(m, F, w, floors, fh, g, rng, col, st, lit=lit); wall(m, T(0, d / 2, 0, PI), w, floors, fh, g, rng, col, 'flat', lit=lit); wall(m, T(-w / 2, 0, 0, -PI / 2), d, floors, fh, g, rng, col, 'flat', lit=lit); wall(m, T(w / 2, 0, 0, PI / 2), d, floors, fh, g, rng, col, 'flat', lit=lit)
    if shop:
        n = max(1, int(round(w / 4.6))); p = w / n
        for i in range(n):
            x = -w / 2 + (i + .5) * p; sc = SIGN[rng.integers(8)]; m.quad((x - p * .42, -.14, .36), (x + p * .42, -.14, .36), (x + p * .42, -.14, 2.75), (x - p * .42, -.14, 2.75), lin('#3a2f28') if rng.random() < .7 else lin('#8d9196'), F)
            for q in range(4): m.box(x - p * .3 + q * p * .2, -.2, .36, p * .16, .1, .5 + rng.random() * 1.2, (SIGN + WALLS)[rng.integers(22)], F)
            m.box(x, -.28, 2.95, p * .92, .16, .82, sc, F, bottom=True)
            if signs: s = WORDS[rng.integers(len(WORDS))]; m.merge(text_mb(s, min(.62, p * .92 / (len(s) * .72)), WHITE if sc[1] < .45 else DARK, FONT), F @ T(x, -.37, 3.14))
            if rng.random() < .75:
                k = 6; a, b = (sc, WHITE) if rng.random() < .6 else (lin('#d9a441'), lin('#f0e6cf'))
                for q in range(k): x0, x1 = x - p * .45 + q * p * .9 / k, x - p * .45 + (q + 1) * p * .9 / k; m.add([(x0, -.3, 2.92), (x1, -.3, 2.92), (x1, -1.9, 2.45), (x0, -1.9, 2.45), (x0, -1.9, 2.2), (x1, -1.9, 2.2)], [(3, 2, 1, 0), (4, 5, 2, 3)], a if q % 2 else b, F)
    else:
        m.quad((-.7, -.14, 0), (.7, -.14, 0), (.7, -.14, 2.3), (-.7, -.14, 2.3), lin('#6d4a32'), F); n = int(w / 3.2)
        for i in range(n):
            x = -w / 2 + (i + .5) * w / n
            if abs(x) > 1.3: m.box(x, -.02, 1, 1.5, .1, 1.4, shade(col, 1.15), F); m.quad((x - .65, -.09, 1.1), (x + .65, -.09, 1.1), (x + .65, -.09, 2.3), (x - .65, -.09, 2.3), GD, F)
    roof(m, I, w, d, H, rng, col); return m, H
def tower(rng, w, d, floors, col=None, kind=None, lit=0.):
    """modern apartment / office tower"""
    m = MB(); kind = kind or ('glass' if rng.random() < .45 else 'apt'); fh = 3.3; H = floors * fh + 5; col = col or [WHITE, lin('#d9cdb8'), lin('#c9d2d8'), lin('#d6b59a'), lin('#b7c4c9')][rng.integers(5)]
    m.box(0, 0, 0, w + 5, d + 5, 5, shade(col, .85), topc=lin('#9fb27a'))
    if kind == 'glass':
        gc = [lin('#5d8fae', .3), lin('#3f6e86', .3), lin('#6fa6a4', .3), lin('#46607c', .3)][rng.integers(4)]; t = rng.uniform(.8, 1.0); m.box(0, 0, 5, w, d, H - 5, gc, top=t, topc=CONC); mu = lin('#dfe6ea')
        for f in range(0, floors + 1, 1):
            k = 1 - (1 - t) * f / floors; z = 5 + f * fh; m.box(0, 0, z - .16, w * k + .3, d * k + .3, .3, mu if f % 4 == 0 else shade(gc, .7), bottom=True)
            if lit and f < floors:
                for s in range(4):
                    for i in range(3):
                        if rng.random() < lit: a = (rng.random() - .5) * .8 * (w if s % 2 == 0 else d); M = T(0, 0, 0, s * PI / 2) @ T(a, -(d if s % 2 == 0 else w) * k / 2 - .06); m.quad((-1, 0, z + .5), (1, 0, z + .5), (1, 0, z + 2.6), (-1, 0, z + 2.6), lin('#ffdf9e', 0), M)
        for s in range(4):
            L_ = w if s % 2 == 0 else d; o = (d if s % 2 == 0 else w) / 2; M = T(0, 0, 0, s * PI / 2)
            for i in range(int(L_ / 3.4) + 1): x = -L_ / 2 + i * L_ / int(L_ / 3.4); m.add([(x - .1, -o - .13, 5), (x + .1, -o - .13, 5), (x * t + .1, -o * t - .13, H), (x * t - .1, -o * t - .13, H)], [(0, 1, 2, 3)], mu, M)
        m.box(0, 0, H, w * t * .55, d * t * .55, 3.2, CONC); m.tube((0, 0, H + 3), (0, 0, H + 12), .16, DARK, 5)
    else:
        m.box(0, 0, 5, w, d, H - 5, col, topc=CONC); ac = [lin('#c96f4a'), lin('#4d7f96'), lin('#d9a441'), lin('#6b8f71')][rng.integers(4)]
        for s in range(4):
            L_ = w if s % 2 == 0 else d; o = (d if s % 2 == 0 else w) / 2; M = T(0, 0, 0, s * PI / 2) @ T(0, -o); n = int(L_ / 3.6); p = L_ / n
            for i in range(n):
                x = -L_ / 2 + (i + .5) * p; b = (i % 3 == 1)
                if b: m.box(x, -.05, 5, p * .98, .12, H - 5, ac, M)
                for f in range(floors):
                    z = 5 + f * fh; g = lin('#ffd68a', 0) if lit and rng.random() < lit else (GD if rng.random() < .6 else GL)
                    if b: m.box(x, -.7, z, p * .9, 1.3, .14, WHITE, M, bottom=True); m.box(x, -1.32, z + .14, p * .9, .06, .8, GL if rng.random() < .8 else WHITE, M); m.quad((x - 1, -.13, z + .15), (x + 1, -.13, z + .15), (x + 1, -.13, z + 2.4), (x - 1, -.13, z + 2.4), g, M)
                    else: m.quad((x - .85, -.04, z + .9), (x + .85, -.04, z + .9), (x + .85, -.04, z + 2.4), (x - .85, -.04, z + 2.4), g, M); m.box(x, -.12, z + .74, 2.0, .22, .12, WHITE, M)
        m.box(0, 0, H, w + .4, d + .4, .9, shade(col, .92), topc=CONC); m.box(w * .2, 0, H + .9, w * .3, d * .4, 3, col); tank(m, None, -w * .25, d * .2, H + .9, rng); tank(m, None, -w * .25, -d * .2, H + .9, rng)
    return m, H
def temple(rng):
    m = MB(); s1, s2, gold, red = lin('#e9d3b4'), lin('#d9a981'), lin('#e8b23a', .5), lin('#e4572e')
    for i in range(4): m.box(0, 0, i * .38, 23 - i * 1.3, 32 - i * 1.3, .4, s1 if i % 2 else s2)
    z = 1.5
    def shik(x, y, r, h, z):
        prof = [(0, 1.0), (.12, 1.0), (.3, .93), (.5, .8), (.68, .62), (.83, .42), (.93, .27)]
        m.loft([(z + a * h, r * b * 1.1, r * b * 1.1, x, y) for a, b in prof], s1, 4, rot=PI / 4); m.loft([(z + a * h, r * b * .98, r * b * .98, x, y) for a, b in prof], s2, 8, rot=PI / 8)
        for k in range(1, 14): a = k / 15 * .9; b = np.interp(a, [p[0] for p in prof], [p[1] for p in prof]); m.loft([(z + a * h, r * b * 1.15, r * b * 1.15, x, y), (z + a * h + h * .012, r * b * 1.15, r * b * 1.15, x, y)], shade(s2, .92), 4, rot=PI / 4)
        m.loft([(z + .93 * h, r * .25, r * .25, x, y), (z + .955 * h, r * .42, r * .42, x, y), (z + .985 * h, r * .42, r * .42, x, y), (z + 1.0 * h, r * .2, r * .2, x, y)], s2, 12); m.loft([(z + h, .1 * r, .1 * r, x, y), (z + h * 1.03, .2 * r, .2 * r, x, y), (z + h * 1.06, .06 * r, .06 * r, x, y), (z + h * 1.1, .01, .01, x, y)], gold, 8)
    m.box(0, 6, z, 10, 10, 5.5, s1); shik(0, 6, 6.4, 21, z + 5.2)
    for x, y in ((-6.4, 6), (6.4, 6), (0, 12.6)): m.box(x, y, z, 4, 4, 4, s1); shik(x, y, 2.7, 9, z + 4)
    for x in (-5.2, -1.9, 1.9, 5.2):
        for y in (-9.5, -5.5, -1.5): m.loft([(z, .5, .5, x, y), (z + .4, .5, .5, x, y), (z + .5, .34, .34, x, y), (z + 4, .3, .3, x, y), (z + 4.3, .52, .52, x, y), (z + 4.5, .52, .52, x, y)], s1, 8)
    m.box(0, -5.5, z + 4.5, 13, 11, .6, s2, bottom=True); m.loft([(z + 5.1, 7.6, 6.4, 0, -5.5), (z + 6.2, 6.2, 5.2, 0, -5.5), (z + 7.6, 4, 3.2, 0, -5.5), (z + 8.6, 1.3, 1.1, 0, -5.5)], s1, 8, rot=PI / 8); m.loft([(z + 8.6, .4, .4, 0, -5.5), (z + 9.6, .02, .02, 0, -5.5)], gold, 6)
    for i in range(26): a = i / 25; x = -6.4 + 12.8 * a; m.blob(x, -11.1, z + 4.4 - .5 * abs(math.sin(a * PI * 4)), .22, lin('#f59f1b') if i % 2 else lin('#f5c61b'), sub=0)
    m.tube((0, 6, z + 26), (0, 6, z + 32), .07, DARK, 4); return m
def tree(rng, kind='neem', s=1.0):
    m = MB(); tr = lin('#6f5039')
    if kind == 'neem':
        h = rng.uniform(2.4, 3.4) * s; m.loft([(0, .24 * s, .24 * s), (h, .15 * s, .15 * s), (h + 1.3 * s, .06 * s, .06 * s, .3, .1)], tr, 6); g = [lin(c) for c in ('#5c9134', '#6da33c', '#4c8033', '#7fb044')][rng.integers(4)]
        for i in range(rng.integers(4, 7)): a = rng.random() * 6.28; q = rng.uniform(.3, 1.35) * s; m.blob(q * math.cos(a), q * math.sin(a), h + rng.uniform(.7, 2.0) * s, rng.uniform(1.0, 1.65) * s, shade(g, rng.uniform(.88, 1.1)), rng, .82, .16, two=shade(g, .72))
    elif kind == 'palm':
        h = rng.uniform(6, 9) * s; b = rng.uniform(-.8, .8); m.loft([(0, .26, .26), (h * .5, .18, .18, b * .4, 0), (h, .14, .14, b, 0)], lin('#8a6f52'), 6); g = lin('#4f8f3a')
        for i in range(10):
            a = i / 10 * 6.28 + rng.random() * .3; c, q = math.cos(a), math.sin(a); L_ = 2.9 * s; e = rng.uniform(-.2, .5); P = [(0, 0), (.4, .55 + e * .4), (.75, .35 + e * .3), (1, -.55)]
            for k in range(3): (r0, z0), (r1, z1) = P[k], P[k + 1]; w0, w1 = (.12, .42, .34, .03)[k], (.12, .42, .34, .03)[k + 1]; r0, r1 = r0 * L_, r1 * L_; m.add([(b + r0 * c - w0 * q, r0 * q + w0 * c, h + z0 - .12), (b + r0 * c, r0 * q, h + z0), (b + r0 * c + w0 * q, r0 * q - w0 * c, h + z0 - .12), (b + r1 * c - w1 * q, r1 * q + w1 * c, h + z1 - .12), (b + r1 * c, r1 * q, h + z1), (b + r1 * c + w1 * q, r1 * q - w1 * c, h + z1 - .12)], [(0, 1, 4, 3), (1, 2, 5, 4)], shade(g, rng.uniform(.85, 1.15)))
    elif kind == 'plane':   # clipped Paris tree
        h = 2.6 * s; m.loft([(0, .2, .2), (h, .14, .14)], lin('#7d6b57'), 6); g = [lin(c) for c in ('#c98b2e', '#b8772b', '#8a9a3a', '#d3a23c')][rng.integers(4)]; m.blob(0, 0, h + 1.5, 1.7 * s, g, rng, 1.05, .1, two=shade(g, .72)); m.blob(.7, .3, h + 1.0, 1.1 * s, shade(g, .92), rng, .9, .12, two=shade(g, .7))
    elif kind == 'bush': g = lin('#5f9a3c'); m.blob(0, 0, .4, .7 * s, g, rng, .8); m.blob(.6, .2, .3, .5 * s, shade(g, .9), rng, .8)
    return m
# ------------------------------------------------------------------ vehicles: length along y, nose +y, wheels on z=0
TY = lin('#1c1d20')
def wheels(m, xs, ys, r, w=.2):
    for x in xs:
        for y in ys: v = MB().loft([(-w / 2, r, r), (w / 2, r, r)], TY, 10); v.loft([(w / 2, r * .55, r * .55), (w / 2 + .01, r * .5, r * .5)], lin('#b9bcc0', .5), 8); v.loft([(-w / 2 - .01, r * .5, r * .5), (-w / 2, r * .55, r * .55)], lin('#b9bcc0', .5), 8); R = np.array([[0, 0, 1, x], [0, 1, 0, y], [-1, 0, 0, r], [0, 0, 0, 1]], float); m.merge(v, R)
def lights(m, w, yf, yb, z, s=.28):
    for x in (-w / 2 + .3, w / 2 - .3): m.box(x, yf, z, s, .05, .16, lin('#fff6d8', .4), bottom=True); m.box(x, yb, z, s, .05, .16, lin('#c4161c', .4), bottom=True)
def car(col, kind='hatch'):
    m = MB(); L_, W, H = dict(hatch=(3.7, 1.62, .84), sedan=(4.4, 1.7, .82), suv=(4.4, 1.82, 1.0), van=(4.6, 1.75, 1.0))[kind]; a, b = L_ / 2, -L_ / 2; c = lin(col, .55) if isinstance(col, str) else col; z = .26
    m.prism([(b, z), (a, z), (a, z + H * .42), (a - .12, z + H * .55), (a - 1.0, z + H * .72), (b + .1, z + H * .76), (b, z + H * .5)], -W / 2, W / 2, c)
    y0, y1, t0, t1, zt = dict(hatch=(b + .06, a - .95, b + .42, a - 1.72, 1.5), sedan=(b + .7, a - 1.2, b + 1.45, a - 2.0, 1.44), suv=(b + .05, a - 1.1, b + .3, a - 1.75, 1.78), van=(b + .02, a - .55, b + .1, a - 1.3, 1.9))[kind]; z1 = z + H * .72; w1, w2 = W / 2 - .06, W / 2 - .2
    v = [(-w1, y0, z1), (w1, y0, z1), (w1, y1, z1 - .02), (-w1, y1, z1 - .02), (-w2, t0, zt), (w2, t0, zt), (w2, t1, zt), (-w2, t1, zt)]; m.add(v, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], [c, GD, GD, GD, GD]); m.box(0, (t0 + t1) / 2, zt, 2 * w2 + .06, abs(t1 - t0) + .1, .05, c)
    for q in (.02, .52, .98):   # pillars
        for sx in (-1, 1): yb_, yt = y0 + (y1 - y0) * q, t0 + (t1 - t0) * q; m.tube((sx * (w1 + .005), yb_, z1), (sx * (w2 + .01), yt, zt), .045, c, 4)
    m.box(0, a + .01, z + .02, W * .96, .1, .2, DARK, bottom=True); m.box(0, b - .01, z + .02, W * .96, .1, .2, DARK, bottom=True); m.box(0, a + .015, z + .27, .5, .04, .13, WHITE); lights(m, W, a - .02, b + .0, z + H * .42); wheels(m, (-W / 2 + .06, W / 2 - .06), (a - .75, b + .75), .31); return m
def auto(rng, driver=True, pal=0):
    """auto-rickshaw"""
    m = MB(); g, y, k = (lin('#1f8a4c', .55), lin('#f4c21f', .6), DARK) if pal == 0 else (lin('#f4c21f', .6), lin('#26292e', .6), DARK)
    m.prism([(-1.3, .3), (.95, .3), (1.32, .55), (1.22, 1.0), (.98, 1.12), (.82, .55), (-.1, .5), (-.35, .82), (-1.32, .92)], -.62, .62, g); m.box(0, -.75, .82, 1.14, .5, .12, lin('#5a2d2a')); m.box(0, -1.05, .9, 1.14, .14, .6, lin('#5a2d2a'))
    m.prism([(-1.34, 1.35), (-1.3, 1.62), (-1.0, 1.8), (.55, 1.8), (.86, 1.66), (.9, 1.56), (-1.2, 1.5)], -.64, .64, y); m.box(0, -1.33, .9, 1.26, .05, .75, y); m.quad((-.5, -1.365, 1.3), (.5, -1.365, 1.3), (.45, -1.365, 1.55), (-.45, -1.365, 1.55), GD)
    for x in (-.6, .6): m.tube((x, 1.0, 1.08), (x, .86, 1.62), .035, k, 4); m.tube((x, -.25, .8), (x, -.3, 1.56), .035, k, 4); m.quad(*[(x * 1.03, a, b) for a, b in ((-1.3, .92), (-.75, .9), (-.75, 1.5), (-1.3, 1.5))], y)
    m.quad((-.58, 1.0, 1.1), (.58, 1.0, 1.1), (.56, .87, 1.6), (-.56, .87, 1.6), GL); m.blob(0, 1.33, .82, .12, lin('#fff6d8', .4), sub=0); m.box(0, -1.36, .42, 1.2, .06, .14, k); wheels(m, (-.52, .52), (-.85,), .24, .13); wheels(m, (0,), (1.12,), .24, .13); m.box(0, 1.12, .48, .22, .5, .08, g)
    if driver: m.merge(static_person(['shirt', 'kurta', 'turban'][rng.integers(3)], 'sit', rng), T(0, .02, .52, 0, .82))
    return m
def bus(col='#c8371f', L_=11.0, stripe='#f3e9d2'):
    m = MB(); c, s = lin(col, .6), lin(stripe, .6); W = 2.5; m.box(0, 0, .4, W, L_, .95, c); m.box(0, 0, 1.35, W - .04, L_ - .05, 1.05, GD); m.box(0, 0, 2.4, W, L_, .5, c, top=(.94, .98)); m.box(0, 0, 1.2, W + .02, L_ + .02, .16, s, bottom=True)
    for i in range(8):
        y = -L_ / 2 + .4 + i * (L_ - .8) / 7
        for x in (-W / 2 + .01, W / 2 - .01): m.box(x, y, 1.35, .06, .16, 1.05, c)
    m.box(0, L_ / 2 + .01, 2.45, 1.7, .05, .36, lin('#ffb43a', 0), bottom=True); m.box(0, -1, 2.9, 1.6, 2.4, .25, WHITE); m.box(0, L_ / 2, .45, W, .12, .3, DARK); lights(m, W, L_ / 2 + .04, -L_ / 2 - .02, .8, .36); wheels(m, (-W / 2 + .14, W / 2 - .14), (L_ / 2 - 2.1, -L_ / 2 + 2.6), .5, .28); return m
def truck(col='#e2702e', cargo='#3d6fa3', box=True):
    m = MB(); c, k = lin(col, .6), lin(cargo, .7); m.box(0, 0, .55, 2.0, 8.0, .25, DARK); m.box(0, 3.1, .5, 2.4, 1.7, 1.2, c); m.box(0, 3.05, 1.7, 2.35, 1.55, 1.0, c, top=(.94, .85)); m.quad((-1.02, 3.86, 1.72), (1.02, 3.86, 1.72), (.98, 3.76, 2.52), (-.98, 3.76, 2.52), GD); m.box(0, 2.95, 2.7, 2.3, 1.2, .22, lin('#f4c21f', .6))
    for x in (-1.19, 1.19): m.quad((x, 2.7, 1.75), (x, 3.6, 1.75), (x * .97, 3.5, 2.4), (x * .97, 2.75, 2.4), GD)
    if box: m.box(0, -.95, .82, 2.44, 6.1, 2.6, k); [m.box(sx * 1.23, -3.7 + i * .55, .95, .04, .16, 2.35, shade(k, .82)) for i in range(11) for sx in (-1, 1)]
    else: m.box(0, -.95, .82, 2.44, 6.1, 1.2, k)
    lights(m, 2.4, 3.97, -4.02, .8, .34); wheels(m, (-1.02, 1.02), (2.9, -1.9, -3.05), .5, .3); return m
def tanker(col='#eeeae0'):
    m = MB(); base = truck('#2f6fa8', box=False); m.merge(base); m.v[-1] = m.v[-1]; v = MB().loft([(-3.1, .7, .7), (-2.95, 1.15, 1.1), (2.95, 1.15, 1.1), (3.1, .7, .7)], lin(col, .4), 14); m.merge(v, np.array([[1, 0, 0, 0], [0, 0, 1, -.95], [0, -1, 0, 2.05], [0, 0, 0, 1]], float)); m.box(0, -.95, 1.98, 2.33, 5.6, .18, lin('#c8371f', .5), bottom=True); m.box(0, -.95, 3.12, .7, 1.2, .2, DARK); return m
def scooter(rng, rider=True, col=None):
    m = MB(); c = lin(col or ['#b3232a', '#2b5f9e', '#e9e6df', '#23262b', '#2f7f6b', '#d99a2b'][rng.integers(6)], .5); m.prism([(-.75, .42), (-.2, .3), (.3, .28), (.42, .4), (-.02, .42), (-.15, .7), (-.8, .74)], -.15, .15, c); m.box(0, -.42, .72, .26, .72, .1, DARK); m.prism([(.36, .3), (.52, .3), (.62, .95), (.5, .98)], -.18, .18, c); m.tube((-.3, .52, 1.04), (.3, .52, 1.04), .025, DARK, 5); m.blob(0, .6, .92, .09, lin('#fff6d8', .4), sub=0); wheels(m, (0,), (-.52, .66), .25, .1)
    if rider:
        m.merge(static_person(['shirt', 'tee', 'salwar', 'cap', 'suit'][rng.integers(5)], 'sit', rng), T(0, -.35, .8, 0, .92)); m.loft([(2.05 - .28, .13, .14, 0, -.34), (2.05 - .1, .12, .13, 0, -.35), (2.05, .05, .06, 0, -.35)], SIGN[rng.integers(8)][:3] + (.4,), 9)
    return m
CARC = ['#f1efe9', '#f1efe9', '#d7d9db', '#9aa0a6', '#2a2d31', '#b3232a', '#27548f', '#7c2a2a', '#c8a96a', '#4d6b57', '#d8792c']
def vehicle_set(rng):
    V = [('hatch', car(CARC[i], 'hatch').mesh(f'hatch{i}'), 3.9) for i in (0, 1, 3, 5, 6, 10)] + [('sedan', car(CARC[i], 'sedan').mesh(f'sedan{i}'), 4.6) for i in (0, 2, 4, 7)] + [('suv', car(CARC[i], 'suv').mesh(f'suv{i}'), 4.6) for i in (0, 4, 9, 3)]
    A = [('auto', auto(rng, True, 0).mesh(f'auto{i}'), 2.9) for i in range(3)] + [('auto', auto(rng, True, 1).mesh('autoY'), 2.9)]; S = [('scoot', scooter(rng).mesh(f'scoot{i}'), 2.1) for i in range(7)]; B = [('bus', bus().mesh('busR'), 11.4), ('bus', bus('#2f8f57').mesh('busG'), 11.4), ('bus', bus('#2f6fa8', stripe='#ffffff').mesh('busB'), 11.4)]; K = [('truck', truck().mesh('truck1'), 8.4), ('truck', truck('#2f7f6b', '#c8371f').mesh('truck2'), 8.4), ('van', car('#f1efe9', 'van').mesh('van1'), 4.8)]; return V, A, S, B, K
def container(col, L_=12.2):
    m = MB(); c = lin(col, .75); m.box(0, 0, 0, 2.44, L_, 2.6, c)
    for i in range(int(L_ / .62)):
        for sx in (-1, 1): m.box(sx * 1.225, -L_ / 2 + .4 + i * .62, .15, .05, .26, 2.3, shade(c, .84))
    m.box(0, L_ / 2, .1, 2.3, .06, 2.4, shade(c, .9)); m.box(0, L_ / 2 + .04, .1, .05, .06, 2.4, DARK); m.box(0, -L_ / 2, .1, 2.3, .06, 2.4, shade(c, .9)); return m
CONT = ['#c0392b', '#1f5f99', '#e08a1e', '#2e7d5b', '#8e9aa3', '#7b2d26', '#e9e4d8', '#3b8ea5', '#d4a017', '#5b3a6e']
def umbrella(c1, c2, r=1.5, h=2.4):
    m = MB(); m.cyl(0, 0, 0, .04, h, DARK, 5)
    for i in range(8): a, b = i / 8 * 6.283, (i + 1) / 8 * 6.283; m.add([(0, 0, h + .45), (r * math.cos(a), r * math.sin(a), h - .1), (r * math.cos(b), r * math.sin(b), h - .1), (r * math.cos(a), r * math.sin(a), h - .3), (r * math.cos(b), r * math.sin(b), h - .3)], [(0, 1, 2), (1, 3, 4, 2)], c1 if i % 2 else c2)
    return m
def cart(rng, kind=0):
    """street stall with fruit / flowers / snacks"""
    m = MB(); wd = lin('#8a5a36'); m.box(0, 0, .75, 2.1, 1.15, .12, wd, bottom=True); [m.tube((x, y, 0), (x, y, .78), .04, wd, 4) for x in (-.95, .95) for y in (-.5, .5)]; wheels(m, (-.9, .9), (0,), .33, .07); m.box(0, 0, .5, 1.9, .95, .06, shade(wd, .8), bottom=True)
    pal = [['#f39c1b', '#e2452f', '#f2d43a', '#6fae3b'], ['#f59f1b', '#f5c61b', '#d81b60', '#ffffff'], ['#c98b4e', '#8d5a2b', '#e6c27a', '#b5452c']][kind % 3]
    for i in range(4):
        x = -.75 + i * .5; c = lin(pal[i]); m.box(x, 0, .87, .46, .95, .1, shade(wd, 1.15))
        for a in range(3):
            for b in range(5): m.blob(x - .13 + a * .13, -.36 + b * .18, 1.02 + .05 * (a == 1), .09, shade(c, .85 + .3 * rng.random()), sub=0)
    m.merge(umbrella(SIGN[rng.integers(8)], WHITE, 1.45, 2.3), T(-.3, .1)); return m
def lamp(h=8):
    m = MB(); c = lin('#5a6067'); m.loft([(0, .16, .16), (.5, .1, .1), (h, .06, .06)], c, 6); m.tube((0, 0, h), (0, 1.8, h + .35), .05, c, 5); m.box(0, 1.9, h + .28, .26, .7, .1, WHITE, bottom=True); return m
def gate():
    """India Gate, simplified (42 m)"""
    m = MB(); s, d = lin('#dcbf92'), lin('#b88f61'); m.box(0, 0, 0, 32, 14, 2.2, d)
    for sx in (-1, 1): m.box(sx * 9.4, 0, 2, 9.2, 10, 26, s); m.quad((sx * 9.4 - 2, -5.05, 3), (sx * 9.4 + 2, -5.05, 3), (sx * 9.4 + 2, -5.05, 9), (sx * 9.4 - 2, -5.05, 9), d); m.box(sx * 9.4, 0, 12, 9.7, 10.5, .8, shade(s, 1.08), bottom=True)
    n = 10; pts = [(4.8 * math.cos(PI * i / n), 20 + 4.8 * math.sin(PI * i / n)) for i in range(n + 1)]
    for i in range(n): (x0, z0), (x1, z1) = pts[i], pts[i + 1]; m.add([(x0, -5, z0), (x1, -5, z1), (x1, -5, 28), (x0, -5, 28), (x0, 5, z0), (x1, 5, z1), (x1, 5, 28), (x0, 5, 28)], [(0, 1, 2, 3), (7, 6, 5, 4), (4, 5, 1, 0)], [s, s, d])
    m.box(0, 0, 28, 29.5, 11.5, 1.2, shade(s, 1.1), bottom=True); m.box(0, 0, 29.2, 27.5, 10, 6.2, s); m.merge(text_mb('INDIA', 4.2, d, FONT), T(0, -5.05, 30.6)); m.box(0, 0, 35.4, 29, 11, 1, shade(s, 1.1), bottom=True); m.box(0, 0, 36.4, 20, 8, 2, s); m.box(0, 0, 38.4, 13, 6, 1.7, s); m.loft([(40, 3, 3), (41, 2.6, 2.6), (42, 1.4, 1.4)], d, 12); return m
def cloud(rng, r=30, sub=2):
    m = MB(); c = lin('#ffffff')
    for i in range(rng.integers(6, 10)): a = rng.random() * 6.28; q = rng.random() ** .6 * r * 1.35; k = r * rng.uniform(.42, .8) * (1 - .35 * q / (1.35 * r)); m.blob(q * math.cos(a) * 1.35, q * math.sin(a) * .8, k * .28, k, c, rng, .62, .07 if sub == 2 else .03, sub=sub)
    return m
def bird(col='#8b929b'):
    c = lin(col); m = MB(); m.add([(0, .22, 0), (.05, 0, .04), (0, -.26, .02), (-.05, 0, .04), (0, 0, -.05)], [(0, 1, 3), (1, 2, 3), (0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0)], c); return m
class Flock:
    """birds with flapping wings, single mesh"""
    def __init__(s, name, n, rng, centre, rad, h, col='#7f8791', speed=9, size=1.0):
        s.n, s.c, s.r = n, centre, rng.uniform(.5, 1, n) * rad; s.h = rng.uniform(-1, 1, n) * h; s.p = rng.normal(0, .5, n); s.f = rng.uniform(17, 23, n); s.sp = speed / rad * rng.uniform(.95, 1.05, n); s.q = rng.random(n) * 6.28; s.size = size
        s.t = np.array([(0, .22, 0), (.06, 0, .04), (0, -.28, .02), (-.06, 0, .04), (0, 0, -.05), (.05, .1, .03), (.05, -.08, .03), (.55, -.02, .03), (-.05, .1, .03), (-.05, -.08, .03), (-.55, -.02, .03)]) * size
        F = [(0, 1, 3), (1, 2, 3), (0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0), (5, 6, 7), (8, 10, 9)]; m = MB(); m.v = [np.zeros((n * 11, 3))]; m.n = n * 11
        for i in range(n): c = shade(lin(col), rng.uniform(.75, 1.25)); m.f += [tuple(q + i * 11 for q in f) for f in F]; m.c += [c] * 8
        s.me = m.mesh(name); s.o = inst(s.me); s.o.visible_shadow = False
    def update(s, t):
        a = s.p + s.sp * t; P = np.repeat(s.t[None], s.n, 0); w = np.sin(s.f * t + s.q); P[:, 7, 2] += .32 * w * s.size; P[:, 10, 2] += .32 * w * s.size; c, q = np.cos(a)[:, None], np.sin(a)[:, None]; X = P[:, :, 0] * c - P[:, :, 1] * q; Y = P[:, :, 0] * q + P[:, :, 1] * c
        X += (s.c[0] + s.r * np.cos(a))[:, None]; Y += (s.c[1] + s.r * np.sin(a))[:, None]; Z = P[:, :, 2] + (s.c[2] + s.h + 1.2 * np.sin(t * .9 + s.q))[:, None]; s.me.vertices.foreach_set('co', np.stack([X, Y, Z], 2).astype(np.float32).ravel()); s.me.update()
class Flags:
    """waving cloth: list of (x,y,z,w,h,yaw,cols)"""
    def __init__(s, name, L_, nx=9):
        s.L, s.nx = L_, nx; m = MB(); n = 0
        for x, y, z, w, h, yaw, cols in L_:
            k = len(cols)
            for r in range(k):
                for i in range(nx): a = n + r * (nx + 1) + i; m.f.append((a, a + 1, a + nx + 2, a + nx + 1)); m.c.append(cols[r][i] if isinstance(cols[r], list) else cols[r])
            n += (k + 1) * (nx + 1)
        m.v = [np.zeros((n, 3))]; m.n = n; s.me = m.mesh(name); s.o = inst(s.me)
    def update(s, t):
        out = []
        for j, (x, y, z, w, h, yaw, cols) in enumerate(s.L):
            k = len(cols); u, v = np.meshgrid(np.linspace(0, 1, s.nx + 1), np.linspace(0, 1, k + 1)); d = np.sin(u * 7 - t * 5.2 + j * 1.7 + v * .8) * .13 * w * u ** .8; X = u * w * .97; Zz = -v * h - .05 * w * u + d * .25; out.append(np.stack([x + X * math.cos(yaw) - d * math.sin(yaw), y + X * math.sin(yaw) + d * math.cos(yaw), z + Zz], 2).reshape(-1, 3))
        s.me.vertices.foreach_set('co', np.concatenate(out).astype(np.float32).ravel()); s.me.update()
class Smoke:
    """rising low-poly puffs"""
    def __init__(s, name, src, n, col, rise=6, size=1., rng=None, drift=(1.2, .4), life=6.):
        s.src, s.n, s.life, s.rise, s.size, s.drift = src, n, life, rise, size, drift; v, f = ico(1); s.v = v; m = MB(); s.k = len(src) * n; s.rnd = rng.random((s.k, 3))
        for i in range(s.k): m.add(v * 0, f, shade(col, .85 + .3 * s.rnd[i, 0]))
        s.me = m.mesh(name); s.o = inst(s.me)
    def update(s, t):
        out = []
        for i in range(s.k):
            x, y, z = s.src[i // s.n]; a = ((t / s.life + (i % s.n) / s.n + .37 * (i // s.n)) % 1); r = s.size * (.25 + 1.1 * a) * math.sin(PI * min(1, a * 1.02)) ** .5 * (.8 + .4 * s.rnd[i, 1]); out.append(s.v * r + [x + s.drift[0] * a * s.life + math.sin(a * 5 + i) * .3 * s.size, y + s.drift[1] * a * s.life, z + s.rise * a])
        s.me.vertices.foreach_set('co', np.concatenate(out).astype(np.float32).ravel()); s.me.update()

def tiranga(nx=48, rows=30):
    """Indian national flag as a grid: saffron, white, green and the navy Ashoka Chakra"""
    sa, wh, gr, nv = lin('#ff8a1f'), lin('#f7f5ee'), lin('#138808'), lin('#1a2a80'); g = []
    for r in range(rows):
        row = []
        for i in range(nx):
            c = sa if r < rows / 3 else wh if r < 2 * rows / 3 else gr; dx, dy = (i + .5) / nx * 1.5 - .75, (r + .5) / rows - .5; q = math.hypot(dx, dy)
            if q < .04 or .095 < q < .152 or (q < .1 and (abs(dx) < .02 or abs(dy) < .02)): c = nv
            row.append(c)
        g.append(row)
    return g
