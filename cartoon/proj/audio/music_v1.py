# Original score for v1 "¿Y si cada mañana tu despertador decidiera cuánto mides?" (59 s, 118 bpm, C major / A minor).
# Quirky pizzicato + glock for daily life, heavy tuba + timpani for the giant, music box for the tiny day,
# a snare roll for the falling cup, a sad music box at dusk, a big major brass hit on "¡POR FIN!", and a stomping
# minor reveal for the twist. Everything is synthesized (instruments.py), no samples, no copyright.
import numpy as np
from dsp import ns, rng, pan, place, dbg, make_ir, convolve_st, integrated, hp
import instruments as I

DUR = 59.0
N = ns(DUR)
F = I.m2f
B = 60 / 118
R = rng(2026)
def _r(): return rng(int(R.integers(1 << 30)))

class Band:
    def __init__(self): self.tr, self.send = {}, {}
    def add(self, name, x, t, p=0.0, g=1.0, send=0.18):
        if t >= DUR or t < 0: return
        if name not in self.tr: self.tr[name] = np.zeros((2, N)); self.send[name] = send
        place(self.tr[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)

CH = {"C": (36, [60, 64, 67]), "G": (31, [59, 62, 67]), "Am": (33, [60, 64, 69]), "F": (29, [60, 65, 69]), "Dm": (38, [62, 65, 69]),
      "E": (40, [59, 64, 68]), "Cm": (36, [60, 63, 67]), "Ab": (32, [60, 63, 68]), "Bb": (34, [62, 65, 70]), "G7": (31, [59, 65, 67])}

def pizz(b, t0, t1, prog, vel=0.55, hi=0, mel=None):
    """bouncy pizzicato: bass on 1, chord tones on 2-4 off-beats; optional glock melody (beat offset, midi)"""
    t, k = t0, 0
    while t < t1 - 0.05:
        ch = CH[prog[(k // 4) % len(prog)]]; beat = k % 4
        if beat == 0: b.add("bass", I.pluck(F(ch[0]), vel, _r(), dur=0.5, bright=0.35, pos=0.2), t, -0.1)
        else: b.add("pizz", I.pluck(F(ch[1][(beat + k) % 3] + hi), vel * 0.8, _r(), dur=0.28, bright=0.7, pos=0.13), t + 0.5 * B * (beat == 2), 0.25 * (-1) ** beat)
        if beat in (1, 3): b.add("brush", I.brush(0.35, _r(), dur=0.2), t, 0.1)
        t += B; k += 1
    if mel:
        for off, m in mel:
            if t0 + off * B < t1: b.add("glock", I.glock(F(m), 0.55, _r(), dur=0.9), t0 + off * B, 0.2)

def stab(b, t, mids, vel=0.8, cym=False, timp=None):
    for m in mids: b.add("stab", I.brass(F(m), 0.35, vel, _r(), kind="stab" if m > 55 else "tuba", scoop=-12, rel=0.12), t, 0.0)
    if cym: b.add("cymbal", I.cymbal(0.7, _r(), 2.0), t, 0.2)
    if timp: b.add("timpani", I.timpani(F(timp), 0.9, _r(), 1.8), t, 0.0)

def roll(b, t0, t1, v0, v1):
    for t, v in I.snare_roll(t0, t1, v0, v1, _r()): b.add("snare", I.snare(v, _r(), dur=0.2, buzz=True), t, 0.0)

def build():
    b = Band()
    # 0-4.2 morning: pizz + glock hook
    pizz(b, 0.05, 4.2, ["C", "G", "Am", "F"], 0.5, mel=[(0, 76), (1, 79), (2, 84), (3.5, 83), (4, 79), (6, 77), (7, 76)])
    # clock card 1 (4.2-7.1): ticking is SFX; the number lands ~5.75
    stab(b, 5.75, [48, 55, 64, 67, 72], 0.9, cym=True, timp=36)
    # 7.1-20.3 the giant: half-time tuba walk + timpani
    walk = [36, 43, 41, 43, 36, 43, 44, 43]
    for k, t in enumerate(np.arange(7.15, 20.2, 2 * B)):
        b.add("tuba", I.brass(F(walk[k % len(walk)] - 12 + 12), 0.8, 0.75, _r(), kind="tuba", scoop=-25, rel=0.1), t, 0.0)
        if k % 2 == 0: b.add("timpani", I.timpani(F(36 if k % 4 == 0 else 43), 0.6, _r(), 1.2), t, 0.0)
        if k % 2 == 1: b.add("pizz", I.pluck(F(67 + (k % 3) * 2), 0.4, _r(), dur=0.25, bright=0.7), t + B, 0.3)
    stab(b, 9.65, [48, 55, 63, 67], 0.85, timp=36)
    stab(b, 11.45, [44, 51, 60, 63, 68], 0.9, cym=True, timp=32)
    for k, t in enumerate(np.arange(13.3, 15.7, 0.25)): b.add("glock", I.glock(F([84, 88, 91, 96, 91, 88][k % 6]), 0.35, _r(), dur=0.7), t, 0.4 * np.sin(k))
    # ticket card: snare roll into the stamp
    roll(b, 20.35, 21.5, 0.15, 0.7)
    stab(b, 21.55, [43, 50, 59, 62, 65], 0.95, cym=True, timp=31)
    # 22.7 sad wah-wah
    for k, m in enumerate([67, 66, 65, 64]): b.add("stab", I.brass(F(m - 12), 0.22 if k < 3 else 0.6, 0.55, _r(), kind="horn", scoop=-8, fall=-40 if k == 3 else 0), 22.65 + k * 0.2, 0.0)
    # 23.6-26.5 day 2: pizz again, a little faster feel
    pizz(b, 23.6, 26.45, ["C", "G", "Am", "F"], 0.45, hi=12, mel=[(0, 79), (1, 84), (2, 88), (4, 86)])
    # card 2: lands ~27.65, tiny ding
    for k, m in enumerate([96, 100, 103]): b.add("glock", I.glock(F(m), 0.6, _r(), dur=1.2), 27.62 + k * 0.06, 0.2)
    # 28.1-34.9 tiny: music box waltz-ish
    mb = [84, 88, 91, 88, 86, 89, 93, 89, 84, 88, 91, 96, 95, 91, 86, 83]
    for k, t in enumerate(np.arange(28.15, 34.85, B * 0.5)): b.add("musicbox", I.musicbox(F(mb[k % len(mb)]), 0.5, _r(), dur=1.0), t, 0.3 * np.sin(k * 0.7))
    for k, t in enumerate(np.arange(28.15, 34.85, 2 * B)): b.add("pizz", I.pluck(F([48, 43, 45, 41][k % 4]), 0.35, _r(), dur=0.5, bright=0.4), t, -0.2)
    # 34.9-36.7 the cup: snare roll + rising pad, crash at 36.8
    roll(b, 34.9, 36.75, 0.12, 0.85)
    b.add("pad", I.pad([F(m) for m in (45, 52, 57, 60)], 1.9, 0.5, _r(), att=1.2, rel=0.2, warm=1400), 34.9, 0.0)
    stab(b, 36.8, [41, 48, 57, 60, 65], 0.95, cym=True, timp=29)
    # 38.4-43.4 dusk: slow sad music box in A minor
    for k, (t, m) in enumerate([(38.5, 81), (39.1, 76), (39.7, 72), (40.3, 74), (41.0, 71), (41.6, 72), (42.2, 69), (42.8, 71)]): b.add("musicbox", I.musicbox(F(m), 0.5, _r(), dur=1.8), t, 0.15)
    b.add("pad", I.pad([F(m) for m in (45, 52, 57, 60)], 4.9, 0.32, _r(), att=0.8, rel=1.0, warm=800), 38.45, 0.0)
    # card 3: ticking, lands ~44.95; ¡POR FIN! at 45.2
    stab(b, 45.2, [48, 55, 60, 64, 67, 72], 1.0, cym=True, timp=36)
    for k, t in enumerate(np.arange(45.25, 46.7, 0.09)): b.add("glock", I.glock(F([84, 88, 91, 96][k % 4]), 0.35, _r()), t, 0.4 * np.sin(k * 1.3))
    # 46.8-50.1 happy march
    pizz(b, 46.8, 50.05, ["C", "F", "G7", "C"], 0.6, mel=[(0, 72), (1, 76), (2, 79), (3, 84), (4, 81), (5, 79), (6, 77), (7, 79)])
    # 50.1 record stop (SFX), silence until 50.75, then the shock chord
    stab(b, 50.75, [44, 51, 56, 60, 63], 0.8, timp=32)
    # 51.6-54.6 giants: stomping minor tuba + timpani every 0.75 s
    for k, t in enumerate(np.arange(51.6, 54.55, 0.75)):
        b.add("tuba", I.brass(F([32, 31, 32, 34][k % 4]), 0.6, 0.85, _r(), kind="tuba", scoop=-30), t, 0.0)
        b.add("timpani", I.timpani(F([32, 31, 32, 34][k % 4]), 0.8, _r(), 1.2), t, 0.0)
    b.add("pad", I.pad([F(m) for m in (56, 60, 63, 68)], 3.0, 0.4, _r(), att=0.6, rel=0.6, warm=1000), 51.6, 0.0)
    # 54.6-59 the question: light pizz tag, final stab
    pizz(b, 54.6, 57.9, ["F", "G", "C", "C"], 0.4, hi=12)
    for k, m in enumerate([84, 88, 91]): b.add("glock", I.glock(F(m), 0.5, _r(), dur=1.0), 56.9 + k * 0.08, 0.2)
    stab(b, 58.0, [48, 55, 64, 67, 72], 0.7)
    return b

TARGET = {"pizz": -1.0, "bass": -3.0, "brush": -13.0, "glock": -6.0, "stab": -2.0, "cymbal": -11.0, "timpani": -4.0, "tuba": -2.0,
          "snare": -8.0, "pad": -7.0, "musicbox": -2.0}

def render(b, ref=-20.0):
    hall = make_ir(1.3, 7, pre=0.015, hf=1.3)
    dry = np.zeros((2, N)); wet = np.zeros((2, N))
    for k, x in b.tr.items():
        if not np.any(x): continue
        x = x * dbg(ref + TARGET.get(k, -6) - integrated(x))
        dry += x; wet += b.send[k] * x
    return hp(dry + 0.6 * convolve_st(wet.mean(0), hall), 30, 2)
