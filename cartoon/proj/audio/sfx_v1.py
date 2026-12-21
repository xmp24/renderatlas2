# Sound effects for v1, placed on the shot list (story.ts). Reuses the synth builders of sfx.py / sfx_gen.py.
# Levels are relative to the voice (events: momentary max, beds: integrated); the whole stem gets SFX_DB in the mix.
# Rule from the user: clean effects, never saturated -> every hit is short, filtered, and at least ~10 dB under the voice.
import numpy as np
from dsp import SR, ns, tt, lp, hp, bp, colored, fades, pan
import sfx as S
import sfx_gen as G

DUR = 59.0
C = []
add = lambda *a, **k: C.append(S.Cue(*a, **k))
R = S._r
W = lambda s_, d=0.5, a=0.25: (lambda: (G.whoosh(d, R(s_), 0.35, 300, 2600, 0.8, 0.15, 0.3), a))

def ring(r, dur):
    """old twin-bell alarm: fast hammer between two detuned bells"""
    y = np.zeros(ns(dur))
    for k in range(int(dur * 22)):
        G._place_mono(y, G.clink(r, [2350, 2780][k % 2] * r.uniform(0.99, 1.01), 0.09, 0.7), k / 22)
    return fades(lp(y, 6500, 1), 0.005, 0.08)

def roll_ticks(r, dur, n=8):
    """slot-machine roll: ticks that slow down"""
    y = np.zeros(ns(dur + 0.1)); t = 0.0
    for k in range(n):
        G._place_mono(y, G.clink(r, 3000, 0.03, 0.5), t); t += 0.04 + 0.025 * k
        if t > dur: break
    return y

def boom(r, f=48, dec=0.5):
    t = tt(dec * 3); x = np.sin(2 * np.pi * f * t * (1 + 0.6 * np.exp(-t / 0.05))) * np.exp(-t / dec)
    return fades(x + 0.25 * lp(colored(len(t), r, 1.0), 300) * np.exp(-t / 0.08), 0.001, 0.1)

def cues():
    C.clear()
    # beds
    add(0.0, "room tone", lambda: (lp(colored(ns(4.2), R(1), 1.2), 900) * 0.3, 0.0), -32, kind="bed")
    add(7.1, "city air", lambda: (S.amb(13.2, R(2), 0.5, 0.9, 0), 0.0), -27, kind="bed")
    add(15.8, "crowd murmur", lambda: (S.murmur(4.5, R(3), 10), 0.0), -24, kind="bed")
    add(23.55, "room tone 2", lambda: (lp(colored(ns(3.0), R(4), 1.2), 900) * 0.3, 0.0), -32, kind="bed")
    add(28.1, "café bed", lambda: (S.amb(10.3, R(5), 0.3, 0.5, 6), 0.0), -28, kind="bed")
    add(38.4, "dusk street", lambda: (S.amb(5.0, R(6), 0.2, 0.7, 0), 0.0), -28, kind="bed")
    add(46.8, "morning street", lambda: (S.amb(12.2, R(8), 0.6, 0.8, 0), 0.0), -27, kind="bed")
    # day 1
    add(0.05, "alarm ring", lambda: (ring(R(10), 1.8), 0.0), -12)
    add(1.9, "cut whoosh", W(11, 0.3, 0.12), -20)
    add(3.3, "shock boing", lambda: (S.boing(R(12), 260, 0.35), 0.0), -17)
    add(4.2, "card whoosh", W(13, 0.4, 0.15), -17)
    add(4.25, "card ring", lambda: (ring(R(14), 0.8), 0.0), -15)
    add(4.7, "roll ticks", lambda: (roll_ticks(R(15), 1.0), 0.0), -16)
    add(7.1, "giant boom", lambda: (boom(R(16), 42, 0.6), 0.0), -10)
    for k, t in enumerate((7.9, 9.0)): add(t, "giant step", (lambda s_: (lambda: (boom(R(s_), 38, 0.45), 0.0)))(17 + k), -13)
    add(11.4, "rise", lambda: (S.rise(R(19), 1.4, 300, 1500), 0.0), -21)
    add(13.3, "cloud swish", lambda: (S.swish(R(20), 0.6), 0.0), -20)
    add(14.4, "giggle", lambda: (S.laughs(R(21), 2, 1.0), 0.0), -17)
    add(16.35, "gasps", lambda: (S.whoas(R(22), 5, 0.7), 0.0), -14)
    add(17.85, "whistle", lambda: (S.police_whistle(R(23), 0.7), 0.0), -16)
    add(18.6, "pen scribble", lambda: (bp(colored(ns(0.9), R(24), 0.4), 1500, 5000, 1) * (0.5 + 0.5 * np.sin(np.arange(ns(0.9)) / SR * 22 * np.pi)), 0.0), -21)
    add(20.3, "card whoosh 2", W(25, 0.4, 0.15), -17)
    add(20.65, "pen scribble 2", lambda: (bp(colored(ns(0.8), R(26), 0.4), 1500, 5000, 1) * (0.5 + 0.5 * np.sin(np.arange(ns(0.8)) / SR * 24 * np.pi)), 0.0), -20)
    add(21.55, "stamp", lambda: (S.stamp(R(27)), 0.0), -10)
    add(23.33, "iris whoosh", W(28, 0.5, 0.25), -16)
    # day 2
    add(23.6, "alarm ring 2", lambda: (ring(R(30), 2.8), 0.0), -13)
    add(26.5, "card whoosh 3", W(31, 0.4, 0.15), -17)
    add(26.95, "roll ticks 2", lambda: (roll_ticks(R(32), 0.7, 6), 0.0), -16)
    add(27.65, "tiny ding", lambda: (S.twinkle(R(33), 0.5), 0.0), -17)
    add(30.5, "crumb crunch", lambda: (S.chomp(R(34)), 0.0), -15)
    add(33.0, "waiter steps", lambda: (S.steps(R(35), [0.0, 0.5, 1.0, 1.4], 0.4), 0.0), -17)
    add(34.9, "cup whoosh", lambda: (G.whoosh(1.8, R(36), 0.8, 200, 1500, 0.8, 0.3, 0.2), 1.2), -18)
    add(36.8, "cup clink", lambda: (G.clink(R(37), 1900, 0.35, 1.0), 0.0), -11)
    add(36.8, "cup thud", lambda: (S.thump(R(38), 120, 0.08), 0.0), -12)
    add(37.35, "phew", lambda: (G.oof(R(39), "oof"), 0.0), -16)
    add(38.4, "cut whoosh 2", W(40, 0.3, 0.12), -21)
    add(38.5, "tiny steps", lambda: (S.ticks(R(41), 2.3, 5) * 0.5, 0.0), -24)
    for k, t in enumerate((38.6, 39.3, 39.9, 40.5)): add(t, "big footfall", (lambda s_: (lambda: (boom(R(s_), 60, 0.18), 0.0)))(42 + k), -16)
    # day 3
    add(43.4, "card whoosh 4", W(50, 0.4, 0.15), -17)
    add(43.45, "card ring 3", lambda: (ring(R(51), 0.8), 0.0), -15)
    add(43.9, "roll ticks 3", lambda: (roll_ticks(R(52), 1.0), 0.0), -16)
    add(45.2, "cheer", lambda: (S.cheer(1.4, R(53), 12, False), 0.0), -18)
    add(46.8, "door", lambda: (G.creak(0.6, R(54)), 0.0), -21)
    add(50.1, "record stop", lambda: (lp(np.sin(np.cumsum(2 * np.pi * np.linspace(600, 60, ns(0.45)) / SR)) * np.linspace(1, 0, ns(0.45)), 2500), 0.0), -15)
    for k, t in enumerate(np.arange(51.6, 54.55, 0.75)): add(float(t), "giant stomp", (lambda s_: (lambda: (boom(R(s_), 40, 0.5), 0.0)))(60 + k), -12)
    add(52.6, "nervous gulp", lambda: (S.glug(R(66), 1), 0.0), -18)
    add(56.0, "wink ding", lambda: (S.twinkle(R(67), 0.4), 0.0), -18)
    add(56.9, "question pop", lambda: (S.poof(R(68), 0.3), 0.0), -18)
    return C

def render(v_ref):
    S.DUR = DUR; S.N = ns(DUR); S.cues = cues
    return S.render(v_ref)
