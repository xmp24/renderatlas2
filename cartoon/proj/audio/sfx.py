# Synthesized sound effects for "The Man Who Sold the Eiffel Tower" (own numpy synthesis via sfx_gen.py).
# Every event is placed on the picture's beats (story.ts / words.json). Levels are relative to the voice
# (events: momentary max; beds: integrated), then the whole stem gets SFX_DB in the mix.
import numpy as np
from dsp import (SR, ns, tt, rng, lp, hp, bp, pan, st, place, fades, widen, colored, modal, make_ir, convolve_st, integrated,
                 momentary_max, dbg)
import sfx_gen as G

DUR = 61.6
N = ns(DUR)


class Cue:
    def __init__(self, t, name, gen, level, p=0.0, kind="event", lpf=None, send=0.12):
        self.t, self.name, self.gen, self.level, self.p, self.kind, self.lpf, self.send = t, name, gen, level, p, kind, lpf, send


def _r(seed):
    return rng(seed)


# ---------------- builders ----------------
def amb(dur, r, birds=0.4, breeze=0.8, crowd=0):
    x = G.breeze(dur, r, breeze, 0.15, 800)
    x += pan(G.bird_chirps(dur, r, birds, "sparrow") * 0.05, -0.5)
    x += pan(G.bird_chirps(dur, r, birds * 0.6, "blackbird") * 0.04, 0.6)
    if crowd:
        x += murmur(dur, r, crowd) * 0.6
    return fades(x, 0.3, 0.4)


def murmur(dur, r, voices):
    out = np.zeros((2, ns(dur)))
    for v in range(voices):
        k = r.uniform()
        base, scale = ((r.uniform(95, 140), 1.0) if k < 0.45 else (r.uniform(175, 235), 1.15) if k < 0.85 else (r.uniform(260, 330), 1.3))
        y = G.babble(dur, r, base, scale, r.uniform(3.6, 4.8), r.uniform(0.55, 0.8), fmax=3400)
        out += pan(lp(y, r.uniform(2200, 3600), 1) * r.uniform(0.3, 1.0), r.uniform(-0.85, 0.85))
    return fades(out, 0.25, 0.6)


def cheer(dur, r, voices=20, kids=True):
    n = ns(dur)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for v in range(voices):
        kid = kids and v % 6 == 5
        base = r.uniform(270, 340) if kid else (r.uniform(105, 160) if v % 2 else r.uniform(180, 250))
        h = G.hurrah(r, base, 1.3 if kid else (1.0 if v % 2 else 1.15), kid)
        place(out, pan(lp(h, 4000, 1) * r.uniform(0.35, 1.0), r.uniform(-0.9, 0.9)), r.uniform(0.0, 0.5))
    out += G.applause(dur, r, 30, np.interp(t, [0, 0.3, 0.9, dur], [0, 1, 0.7, 0])) * 0.6
    return fades(out, 0.02, 0.4)


def whoas(r, n=7, dur=0.8):
    out = np.zeros((2, ns(dur)))
    for v in range(n):
        place(out, pan(G.whoa(r, dur=r.uniform(0.35, 0.5)) * r.uniform(0.4, 1.0), r.uniform(-0.8, 0.8)), r.uniform(0.0, 0.18))
    return out


def scuffle(r, dur=0.6, k=18):
    y = np.zeros((2, ns(dur)))
    for _ in range(k):
        place(y, pan(G.stroll_step(r, r.uniform(0.6, 1.2)) * r.uniform(0.3, 1.0), r.uniform(-0.6, 0.6)), r.uniform(0, dur - 0.3))
    return y


def oofs(r, n=6):
    out = np.zeros((2, ns(0.9)))
    for v in range(n):
        place(out, pan(G.oof(r, ["oof", "ugh", "oh", "ow"][v % 4]) * r.uniform(0.45, 1.0), r.uniform(-0.85, 0.85)), abs(r.normal(0.08, 0.1)))
    return out


def stone_groan(dur, r, low=1.0):
    # stick-slip creak on heavy stone/timber modes, very low: the tower complaining
    x = G.creak(dur, r, 40 * low, 80 * low, G.TIMBER, rough=0.2, noise=0.08)
    x += lp(colored(len(x), r, 1.6), 140) * np.interp(np.arange(len(x)), [0, len(x) * 0.3, len(x)], [0, 0.6, 0.2])
    return fades(x, 0.05, 0.2)


def rumble(r, dur=1.4):
    t = tt(dur)
    y = lp(colored(len(t), r, 1.8), 120) * np.exp(-t / 0.5) * 2.0
    y += np.exp(-t / 0.35) * np.sin(2 * np.pi * 46 * t) * 0.9
    return fades(y, 0.002, 0.2)


def thump(r, f=70, dec=0.12):
    t = tt(0.6)
    y = np.exp(-t / dec) * np.sin(2 * np.pi * f * (1 + 0.4 * np.exp(-t / 0.02)) * t)
    y += bp(r.standard_normal(len(t)), 300, 2500, 1) * np.exp(-t / 0.01) * 0.4
    return fades(y, 0.0005, 0.1)


def stone_clack(r):
    return modal(0.6, [(r.uniform(700, 900), 1.0, 0.03), (r.uniform(1500, 1900), 0.6, 0.02), (r.uniform(2600, 3200), 0.4, 0.012)], r) + thump(r, 60, 0.08) * 0.8


def squelch(r, dur=0.5, rate=60):
    e = np.exp(-tt(dur) / (dur * 0.4))
    return G.bubbles(dur, r, rate, 120, 900, (0.01, 0.05), e) * 1.2 + lp(colored(ns(dur), r, 1.0), 500) * e * 0.4


def trickle(dur, r):
    e = np.interp(np.arange(ns(dur)), [0, ns(0.2), ns(dur) - ns(0.3), ns(dur)], [0, 1, 1, 0])
    return G.bubbles(dur, r, 70, 1200, 4500, (0.004, 0.015), e)


def coins(r, n=12, dur=1.6):
    y = np.zeros(ns(dur))
    for k in range(n):
        c = G.clink(r, r.uniform(3800, 6200), 0.15, 1.2) * r.uniform(0.4, 1.0)
        G._place_mono(y, c, 0.06 * k + r.uniform(0, 0.02) + 0.45)
    return y


def falling(r, dur=1.0):
    # descending whistle-whoosh of a dropped tool
    t = tt(dur)
    f = 1800 * np.exp(-t * 1.5)
    ph = np.cumsum(2 * np.pi * f / SR)
    y = np.sin(ph) * 0.25 * np.interp(t, [0, 0.1, dur * 0.8, dur], [0, 1, 0.8, 0])
    return y + G.whoosh(dur, r, 0.5, 300, 2000) * 0.6


def flash(r):
    dur = 0.75
    y = G.whoosh(dur, r, 0.33, 500, 4200, 0.9, 0.09, 0.4)
    t = tt(dur)
    boom = np.where(t > 0.33, np.exp(-(t - 0.33) / 0.12) * np.sin(2 * np.pi * 62 * (t - 0.33)), 0) * 0.8
    return widen(y + boom, r, 12, 0.9), 0.33


def waves(dur, r):
    x = G.water_bed(dur, r, 0.6, 0.35)
    t = np.arange(ns(dur)) / SR
    surf = bp(colored(len(t), r, 0.5), 300, 5000, 1) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 4.8)) ** 3 * 0.5
    x = st(x) + widen(surf, r, 14, 1.0)
    x += pan(G.bird_chirps(dur, r, 0.2, "sparrow") * 0.02, 0.6)
    return fades(x, 0.3, 0.3)


def golden(dur, r):
    x = G.breeze(dur, r, 0.7, 0.1, 650)
    x += pan(G.bird_chirps(dur, r, 0.35, "blackbird") * 0.06, -0.5)
    x += widen(G.crickets(dur, r, 3) * 0.008, r, 9, 1.0)
    return fades(x, 0.3, 0.4)


def steps(r, times, scuff=0.5):
    if not times:
        return np.zeros(ns(0.4))
    y = np.zeros(ns(times[-1] - times[0] + 0.5))
    for t in times:
        s = G.stroll_step(r, scuff)
        G._place_mono(y, s, t - times[0])
    return y


def dig(r, dur=2.4):
    out = np.zeros((2, ns(dur)))
    for k, t in enumerate(np.arange(0.0, dur - 0.5, 0.42)):
        scrape = G.creak(0.18, r, 300, 500, G.SMALLMETAL, rough=0.3, noise=0.3) * 0.5
        dump = bp(colored(ns(0.35), r, 0.5), 200, 2500, 1) * np.exp(-tt(0.35) / 0.08)
        place(out, pan(scrape, -0.2 + 0.1 * (k % 3)), t)
        place(out, pan(dump * 0.8, 0.3), t + 0.2)
    return out


def church_bell(r, f0=220.0, dur=4.0):
    """bronze bell: hum, prime, tierce (minor third), quint, nominal + strike"""
    t = tt(dur)
    modes = [(f0 * 0.5, 1.0, 3.2), (f0, 0.9, 2.4), (f0 * 1.19, 0.6, 1.6), (f0 * 1.5, 0.45, 1.3), (f0 * 2.0, 0.55, 1.1), (f0 * 2.51, 0.3, 0.7),
             (f0 * 2.66, 0.25, 0.6), (f0 * 3.01, 0.2, 0.5), (f0 * 4.1, 0.12, 0.3)]
    y = modal(dur, modes, r)
    y += bp(r.standard_normal(len(t)), 800, 6000, 1) * np.exp(-t / 0.01) * 0.6
    return fades(y, 0.0005, 0.3)


def gnod(r):
    x = church_bell(r, 220.0, 2.2)[::-1].copy()
    return fades(x, 0.4, 0.004), len(x) / SR       # anchor = its end (the hard stop lands on the word)


def reverse(x):
    x = np.asarray(x)
    return x[..., ::-1].copy()


def knock(r):
    t = tt(0.25)
    return modal(0.25, [(r.uniform(150, 190), 1.0, 0.05), (r.uniform(380, 450), 0.6, 0.03), (r.uniform(900, 1100), 0.3, 0.015)], r) + bp(r.standard_normal(len(t)), 300, 3000, 1) * np.exp(-t / 0.006) * 0.5


def ticks(r, dur=1.0, rate=30):
    y = np.zeros(ns(dur))
    for k in range(int(dur * rate)):
        G._place_mono(y, G.clink(r, r.uniform(3500, 4200), 0.04, 0.6) * (0.6 + 0.4 * (k % 2)), k / rate)
    return y


def popper(r):
    t = tt(0.6)
    bang = bp(r.standard_normal(len(t)), 400, 6000, 1) * np.exp(-t / 0.02) * 1.2 + np.exp(-t / 0.05) * np.sin(2 * np.pi * 90 * t)
    y = bang.copy()
    for k in range(14):
        G._place_mono(y, bp(r.standard_normal(ns(0.05)), 3000, 9000, 1) * np.exp(-tt(0.05) / 0.01) * 0.3, 0.05 + r.uniform(0, 0.5))
    return y


# ---------------- bread-specific sounds ----------------
def boing(r, f0=180, dur=0.6):
    t = tt(dur)
    f = f0 * (1 + 0.35 * np.exp(-t / 0.25) * np.sin(2 * np.pi * 11 * t))
    y = np.sin(np.cumsum(2 * np.pi * f / SR)) * np.exp(-t / 0.22)
    return fades(y + 0.3 * np.sin(2 * np.cumsum(2 * np.pi * f / SR)) * np.exp(-t / 0.12), 0.002, 0.1)


def burp(r, f0=85, dur=0.45):
    t = tt(dur)
    f = f0 * (1 + 0.08 * np.sin(2 * np.pi * 23 * t)) * (1 - 0.15 * t / dur)
    ph = np.cumsum(2 * np.pi * f / SR)
    saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
    am = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 31 * t + r.uniform(0, 3)))
    y = bp(saw * am, 120, 900, 2) * np.interp(t, [0, 0.03, dur * 0.7, dur], [0, 1, 0.7, 0])
    return y * 2.0


def rise(r, dur=1.2, f0=500, f1=1800):
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    y = np.sin(np.cumsum(2 * np.pi * f / SR)) * 0.22 * np.interp(t, [0, 0.15, dur * 0.8, dur], [0, 1, 0.8, 0])
    return y + G.whoosh(dur, r, dur * 0.6, 400, 2500) * 0.4


def poof(r, dur=0.5):
    t = tt(dur)
    y = lp(colored(len(t), r, 0.8), 1400) * np.exp(-t / 0.09) * 1.2 + np.exp(-t / 0.06) * np.sin(2 * np.pi * 110 * t) * 0.5
    return fades(y, 0.001, 0.1)


def chomp(r):
    y = np.zeros(ns(0.4))
    for k in range(2):
        t = tt(0.12)
        c = bp(r.standard_normal(len(t)), 600, 4000, 1) * np.exp(-t / 0.02) + np.exp(-t / 0.03) * np.sin(2 * np.pi * 180 * t) * 0.6
        G._place_mono(y, c, 0.14 * k)
    return y


def glug(r, n=5):
    y = np.zeros(ns(0.25 * n + 0.4))
    for k in range(n):
        t = tt(0.22)
        f = r.uniform(180, 260) * (1 + 1.5 * t)
        g = np.sin(np.cumsum(2 * np.pi * f / SR)) * np.exp(-t / 0.06)
        G._place_mono(y, g, 0.18 * k)
    return y


def twinkle(r, dur=1.4):
    y = np.zeros(ns(dur))
    for k in range(int(dur * 10)):
        G._place_mono(y, G.clink(r, r.uniform(4200, 7000), 0.25, 1.4) * r.uniform(0.3, 0.9), k / 10 + r.uniform(0, 0.04))
    return y


def run_steps(r, dur=3.0, rate=7.0):
    out = np.zeros((2, ns(dur)))
    for k in range(int(dur * rate)):
        place(out, pan(G.stroll_step(r, 0.8) * r.uniform(0.4, 1.0), r.uniform(-0.8, 0.8)), k / rate + r.uniform(0, 0.05))
    return out


def crash(r):
    x = G.wood_crack(r)
    y = np.zeros(ns(1.8))
    G._place_mono(y, x, 0.0)
    G._place_mono(y, rumble(r, 1.4) * 0.9, 0.02)
    G._place_mono(y, G.timber_tear(r, 0.6) * 0.5, 0.05)
    return y


def night(dur, r):
    x = widen(G.crickets(dur, r, 4) * 0.012, r, 9, 1.0) + G.breeze(dur, r, 0.4, 0.1, 500)
    return fades(x, 0.4, 0.4)


def bakery_bed(dur, r):
    t = np.arange(ns(dur)) / SR
    fire = lp(colored(len(t), r, 1.0), 900) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 0.7 * t)))
    crk = np.zeros(len(t))
    for k in range(int(dur * 6)):
        G._place_mono(crk, bp(r.standard_normal(ns(0.02)), 1500, 6000, 1) * np.exp(-tt(0.02) / 0.004) * r.uniform(0.2, 1), r.uniform(0, dur - 0.05))
    x = st(fire * 0.5 + crk * 0.6) + pan(G.bird_chirps(dur, r, 0.25, "sparrow") * 0.02, 0.7)
    return fades(x, 0.3, 0.3)


def dough_bed(dur, r):
    e = np.ones(ns(dur))
    x = st(G.bubbles(dur, r, 25, 150, 1200, (0.01, 0.05), e)) * 0.6 + st(lp(colored(ns(dur), r, 1.6), 260)) * 0.4
    return fades(x, 0.3, 0.3)


def hatpop(r):
    # cartoon cork pop + a rising slide whistle as the hat leaves the head
    t = tt(0.45)
    pop_ = bp(r.standard_normal(len(t)), 600, 5000, 1) * np.exp(-t / 0.008) + np.exp(-t / 0.03) * np.sin(2 * np.pi * 420 * t) * 0.6
    f = 700 * (2.2 ** (np.clip(t / 0.3, 0, 1)))
    sl = np.sin(np.cumsum(2 * np.pi * f / SR)) * 0.25 * np.interp(t, [0, 0.03, 0.3, 0.45], [0, 1, 0.8, 0])
    return fades(pop_ + sl, 0.0005, 0.08)


def laughs(r, n=5, dur=1.6):
    out = np.zeros((2, ns(dur)))
    for v in range(n):
        base = r.uniform(110, 260)
        t0 = r.uniform(0, 0.25)
        for k in range(int(r.integers(4, 7))):
            h = G.oof(r, "oh", base=base * (1.05 - 0.03 * k), scale=1.0 + 0.2 * (v % 3))
            h = h[: ns(0.13)] * np.hanning(ns(0.13)) if len(h) > ns(0.13) else h
            place(out, pan(h * r.uniform(0.5, 1.0) * (1 - 0.08 * k), r.uniform(-0.8, 0.8)), t0 + k * r.uniform(0.15, 0.19))
    return out


def clap(r):
    t = tt(0.25)
    return bp(r.standard_normal(len(t)), 800, 6000, 1) * np.exp(-t / 0.012) * 1.4 + bp(r.standard_normal(len(t)), 300, 1500, 1) * np.exp(-t / 0.03) * 0.4


def swish(r, d=0.3):
    return G.whoosh(d, r, d * 0.5, 900, 4500, 0.7, 0.05, 0.4)


def gull(r, dur=0.6):
    t = tt(dur)
    f = 1500 * (1 - 0.35 * t / dur) * (1 + 0.04 * np.sin(2 * np.pi * 38 * t))
    ph = np.cumsum(2 * np.pi * f / SR)
    y = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * np.interp(t, [0, 0.04, dur * 0.5, dur], [0, 1, 0.6, 0])
    return bp(y, 600, 5000, 1) * 0.6


def moo(r, dur=1.0):
    t = tt(dur)
    f = 110 * (1 + 0.25 * np.sin(np.pi * t / dur)) * (1 + 0.02 * np.sin(2 * np.pi * 5 * t))
    ph = np.cumsum(2 * np.pi * f / SR)
    saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
    form = 300 + 500 * np.sin(np.pi * t / dur)
    y = sum(bp(saw, max(80, fc - 120), fc + 120, 1) for fc in (float(np.mean(form)), 900.0)) * np.interp(t, [0, 0.12, dur * 0.8, dur], [0, 1, 0.8, 0])
    return y * 1.5


def saw_rasp(r, dur=2.2, rate=2.1):
    t = tt(dur)
    env = np.abs(np.sin(np.pi * rate * t)) ** 0.6
    y = bp(r.standard_normal(len(t)), 1800, 7000, 1) * env * (0.6 + 0.4 * np.sin(2 * np.pi * 90 * t) ** 2)
    return fades(y, 0.05, 0.1)


def scrape(r, n=4, gap=0.6):
    y = np.zeros(ns(n * gap + 0.4))
    for k in range(n):
        s = bp(r.standard_normal(ns(0.3)), 400, 3000, 1) * np.exp(-tt(0.3) / 0.12)
        G._place_mono(y, s, k * gap + r.uniform(0, 0.05))
        G._place_mono(y, bp(colored(ns(0.4), r, 0.5), 300, 4000, 1) * np.exp(-tt(0.4) / 0.2) * 0.5, k * gap + 0.25)
    return y


def pops(r, n=8, dur=1.0):
    y = np.zeros(ns(dur + 0.2))
    for k in range(n):
        f0 = r.uniform(500, 1400); t = tt(0.08)
        G._place_mono(y, np.sin(2 * np.pi * f0 * (1 + 2 * t) * t) * np.exp(-t / 0.02), r.uniform(0, dur))
    return y


def crackle(r, dur=2.0, density=40):
    y = np.zeros(ns(dur))
    for k in range(int(dur * density)):
        G._place_mono(y, bp(r.standard_normal(ns(0.02)), 1500, 7000, 1) * np.exp(-tt(0.02) / 0.004) * r.uniform(0.3, 1), r.uniform(0, dur - 0.03))
    return y + lp(colored(ns(dur), r, 1.0), 700) * 0.3


def drips(r, n=5, dur=1.6):
    y = np.zeros(ns(dur + 0.2))
    for k in range(n):
        f0 = r.uniform(900, 1600); t = tt(0.15)
        G._place_mono(y, np.sin(2 * np.pi * f0 * (1 + 0.8 * t) * t) * np.exp(-t / 0.04), k * dur / n + r.uniform(0, 0.08))
    return y


def jingle(r, n=14, dur=1.6):
    y = np.zeros(ns(dur + 0.4))
    for k in range(n): G._place_mono(y, G.clink(r, r.uniform(3200, 5600), 0.3, 1.1) * r.uniform(0.4, 1.0), r.uniform(0, dur))
    return y


def fly(r, dur=1.6):
    t = tt(dur)
    f = 220 + 25 * np.sin(2 * np.pi * 3 * t)
    ph = np.cumsum(2 * np.pi * f / SR)
    y = (np.sign(np.sin(ph)) * 0.4 + np.sin(2 * ph) * 0.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.8 * t))
    return lp(y, 2500) * np.interp(t, [0, 0.2, dur - 0.3, dur], [0, 1, 1, 0])


def slurp(r):
    t = tt(0.5)
    return bp(r.standard_normal(len(t)), 300, 2500, 1) * np.interp(t, [0, 0.05, 0.35, 0.5], [0, 1, 0.7, 0]) * (0.5 + 0.5 * np.sin(2 * np.pi * 18 * t))


def winter_amb(dur, r, crowd=0):
    x = G.breeze(dur, r, 1.0, 0.25, 700)
    x = x + G.water_bed(dur, r, 0.4, 0.5) * 0.25
    if crowd: x += murmur(dur, r, crowd) * 0.5
    return fades(x, 0.4, 0.4)


def tropic_amb(dur, r, crowd=6):
    x = waves(dur, r) * 0.8
    x += pan(G.bird_chirps(dur, r, 0.5, "sparrow") * 0.04, -0.5)
    if crowd: x += murmur(dur, r, crowd) * 0.45
    return fades(x, 0.3, 0.4)



def rustle(r, dur=0.5):
    x = bp(colored(ns(dur), r, 0.2), 1500, 9000, 1) * (0.5 + 0.5 * np.abs(np.sin(np.arange(ns(dur)) / SR * 40 * np.pi)))
    return fades(x * np.exp(-tt(dur) / (dur * 0.6)), 0.005, 0.05)

def stamp(r):
    return thump(r, 90, 0.08)[:ns(0.4)] + 0.6 * stone_clack(r)[:ns(0.4)] if len(stone_clack(r)) >= ns(0.4) else thump(r, 90, 0.08)

def kaching(r):
    x = np.zeros(ns(1.2)); y = jingle(r, 10, 0.9)
    x[:len(y)] += y[:len(x)] * 0.6
    t = tt(1.2); bell = np.sin(2 * np.pi * 2100 * t) * np.exp(-t / 0.35) + 0.5 * np.sin(2 * np.pi * 3150 * t) * np.exp(-t / 0.25)
    x[ns(0.12):] += 0.8 * bell[:len(x) - ns(0.12)]
    return x

def police_whistle(r, dur=0.9):
    t = tt(dur); f = 2900 + 260 * np.sign(np.sin(2 * np.pi * 26 * t))
    ph = np.cumsum(2 * np.pi * f / SR); x = np.sin(ph) * (0.8 + 0.2 * colored(len(t), r, 0.0) * 0.3)
    x += 0.15 * bp(colored(len(t), r, 0.0), 2000, 5000, 1)
    return fades(x, 0.02, 0.08)

def train_whistle(r, dur=1.4):
    t = tt(dur); x = np.zeros(len(t))
    for f in (440, 554, 659): x += np.sin(2 * np.pi * f * t + 0.5 * np.sin(2 * np.pi * 5 * t)) / 3
    x += 0.2 * bp(colored(len(t), r, 0.0), 300, 3000, 1)
    env = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.25)
    return x * env

def chuffs(r, dur=3.0, rate0=2.0, rate1=6.0):
    n = ns(dur); out = np.zeros(n); t = 0.0
    while t < dur - 0.2:
        k = t / dur; rate = rate0 + (rate1 - rate0) * k
        b = bp(colored(ns(0.25), r, 0.6), 150, 3000, 1) * np.exp(-tt(0.25) / 0.07)
        i = ns(t); out[i:i + len(b)] += b[: n - i]; t += 1 / rate
    return out

def hiss(r, dur=1.2):
    return bp(colored(ns(dur), r, 0.0), 3000, 10000, 1) * np.interp(np.arange(ns(dur)), [0, ns(0.05), ns(dur * 0.6), ns(dur)], [0, 1, 0.6, 0])

def clang(r):
    return modal(1.5, [(310, 0.9, 1.2), (735, 0.6, 0.8), (1210, 0.4, 0.5), (1900, 0.3, 0.3)], r)

def cues():
    C = []
    add = lambda *a, **k: C.append(Cue(*a, **k))
    W = lambda s_, d=0.7, a=0.3: (lambda: (G.whoosh(d, _r(s_), 0.35, 300, 2800, 0.8, 0.2, 0.35), a))
    # ---- 0-8 Paris, the tower ----
    add(0.0, "city air", lambda: (amb(8.2, _r(1), 0.5, 1.0, 0), 0.0), -25, kind="bed")
    add(0.1, "flight whoosh", lambda: (G.whoosh(3.0, _r(2), 0.9, 200, 1800, 0.8, 0.5, 0.4), 1.4), -20)
    add(2.95, "reveal swish", lambda: (swish(_r(3), 0.3), 0.15), -17)
    add(3.85, "wink ding", lambda: (twinkle(_r(4), 0.4), 0.0), -18)
    add(5.2, "hat pop", lambda: (hatpop(_r(5)), 0.0), -15)
    add(7.1, "hand rub", lambda: (bp(colored(ns(0.6), _r(6), 0.3), 800, 4000, 1) * (0.5 + 0.5 * np.sin(np.arange(ns(0.6)) / SR * 16 * np.pi)), 0.0), -21)
    add(7.7, "fly to café", W(7, 1.6, 0.8), -18)
    # ---- café ----
    add(8.8, "café bed", lambda: (amb(12.2, _r(10), 0.3, 0.5, 8), 0.0), -24, kind="bed")
    add(9.6, "paper rustle", lambda: (rustle(_r(11), 0.6), 0.0), -18)
    add(11.25, "paper rustle 2", lambda: (rustle(_r(12), 0.4), 0.0), -19)
    add(12.1, "ka-ching", lambda: (kaching(_r(13)), 0.0), -12)
    add(13.3, "protest", lambda: (murmur(2.3, _r(14), 14) + 0.5 * cheer(2.3, _r(15), 10, False)[:, :ns(2.3)], 0.0), -16)
    add(13.3, "march steps", lambda: (run_steps(_r(16), 2.2, 3.4), 0.0), -21)
    for k, t in enumerate((16.55, 17.15, 17.75)): add(t, "stamp", (lambda s_: (lambda: (thump(_r(s_), 95, 0.07), 0.0)))(20 + k), -11)
    add(18.4, "letters fly", lambda: (G.flag_flutter(1.6, _r(24)), 0.0), -18)
    add(18.4, "letters whoosh", W(25, 1.4, 0.2), -19)
    for k in range(5): add(20.25 + k * 0.07, "catch", (lambda s_: (lambda: (rustle(_r(s_), 0.15), 0.0)))(26 + k), -19)
    # ---- hotel ----
    add(21.3, "crane up", W(31, 1.2, 0.6), -19)
    add(22.6, "salon room", lambda: (lp(colored(ns(18.0), _r(32), 1.2), 900) * 0.25, 0.0), -30, kind="bed")
    add(24.75, "coins burst", lambda: (jingle(_r(33), 24, 1.6), 0.0), -13)
    add(24.8, "gasps", lambda: (whoas(_r(34), 5, 0.7), 0.0), -15)
    add(27.1, "greedy rub", lambda: (bp(colored(ns(0.8), _r(35), 0.3), 800, 4000, 1) * (0.5 + 0.5 * np.sin(np.arange(ns(0.8)) / SR * 18 * np.pi)), 0.0), -20)
    add(29.0, "question", lambda: (boing(_r(36), 380, 0.3), 0.0), -18)
    add(35.45, "idea ding", lambda: (twinkle(_r(37), 0.7) + kaching(_r(38))[:ns(0.7)] * 0.0, 0.0), -15)
    add(38.5, "envelope", lambda: (rustle(_r(39), 0.35), 0.0), -18)
    add(39.65, "money", lambda: (rustle(_r(40), 0.9) + 0.5 * np.pad(jingle(_r(41), 8, 0.9), (0, ns(0.9)))[:ns(0.9)], 0.0), -15)
    add(40.9, "zip off", lambda: (swish(_r(42), 0.25), 0.1), -14)
    add(41.0, "dealers whoa", lambda: (whoas(_r(43), 4, 0.6), 0.0), -18)
    add(41.6, "out the window", W(44, 0.8, 0.4), -16)
    add(42.17, "landing", lambda: (thump(_r(45), 60, 0.15), 0.0), -12)
    add(42.42, "zoom off", lambda: (rise(_r(46), 0.7, 400, 2600), 0.0), -15)
    add(42.5, "fly to station", W(47, 1.3, 0.3), -19)
    # ---- station ----
    add(43.0, "station bed", lambda: (amb(5.2, _r(50), 0.2, 0.6, 6), 0.0), -24, kind="bed")
    add(43.0, "chuffs", lambda: (chuffs(_r(51), 3.6, 3.0, 6.5), 0.0), -15)
    add(43.2, "train whistle", lambda: (train_whistle(_r(52), 1.2), 0.0), -14)
    add(43.4, "steam hiss", lambda: (hiss(_r(53), 1.3), 0.0), -19)
    add(44.4, "running", lambda: (run_steps(_r(54), 1.2, 7.0), 0.0), -18)
    add(45.6, "skid", lambda: (scrape(_r(55), 1, 0.3), 0.0), -15)
    add(46.4, "embarrassed", lambda: (boing(_r(56), 160, 0.5), 0.0), -18)
    # ---- dusk at the tower ----
    add(47.8, "dusk bed", lambda: (amb(7.6, _r(60), 0.2, 0.8, 3), 0.0), -24, kind="bed")
    add(47.9, "footsteps", lambda: (steps(_r(61), list(np.arange(0, 1.5, 0.42)), 0.4), 0.0), -20)
    add(50.35, "handshake", lambda: (clap(_r(62)), 0.0), -18)
    add(51.05, "VENDU stamp", lambda: (thump(_r(63), 70, 0.12), 0.0), -9)
    add(51.95, "gasp", lambda: (whoas(_r(64), 1, 0.5), 0.0), -15)
    add(52.2, "run to police", lambda: (run_steps(_r(65), 0.9, 7.5), 0.0), -19)
    add(53.35, "police whistles", lambda: (police_whistle(_r(66), 0.9), 0.0), -13, p=-0.3)
    add(53.55, "police whistle 2", lambda: (police_whistle(_r(67), 0.7), 0.0), -15, p=0.3)
    add(54.45, "zoom off 2", lambda: (rise(_r(68), 0.7, 400, 2600), 0.0), -15)
    add(54.6, "chase steps", lambda: (run_steps(_r(69), 1.0, 8.0), 0.0), -18)
    # ---- prison / night ----
    add(55.5, "cell door", lambda: (clang(_r(70)), 0.0), -14)
    add(55.6, "night bed", lambda: (night(6.0, _r(71)), 0.0), -24, kind="bed")
    add(56.4, "drips", lambda: (drips(_r(72), 4, 1.6), 0.0), -20)
    add(58.6, "rise out", W(73, 1.6, 0.4), -19)
    add(59.6, "sparkle", lambda: (twinkle(_r(74), 1.6), 0.0), -15)
    add(60.2, "sparkle 2", lambda: (twinkle(_r(75), 1.2), 0.0), -17)
    return C


def render(v_ref):
    C = cues()
    out = np.zeros((2, N))
    send = np.zeros(N)
    for c in C:
        x, anchor = c.gen()
        x = np.asarray(x, float)
        x = pan(x, c.p) if x.ndim == 1 else x
        cur = momentary_max(x) if c.kind == "event" else integrated(x)
        if np.isfinite(cur):
            x = x * dbg(v_ref + c.level - cur)
        if c.lpf:
            x = lp(x, c.lpf, 1)
        t0 = c.t - anchor
        place(out, x, t0)
        if c.send > 0:
            G._place_mono(send, c.send * x.mean(0), t0)
    ir = make_ir(1.0, 77, pre=0.01, hf=1.6, early=[(0.09, 0.45, -0.5), (0.14, 0.3, 0.6)])
    out += 0.5 * convolve_st(send, ir)
    out = hp(out, 25, 2)
    end = ns(DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
