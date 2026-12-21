# Original score for "The Man Who Sold the Eiffel Tower": a sly Paris musette (3/4, D minor, 160 bpm) for the con
# man, accordion = detuned tremolo reed pad, melody = mandolin tremolo + vibes; big brass hits on the reveals,
# 2/4 galop for the getaways, sad music box in the cell, sparkling major music box on the tower at night.
import numpy as np
from dsp import SR, ns, rng, pan, place, dbg, make_ir, convolve_st, integrated, hp
import instruments as I

DUR = 61.6
N = ns(DUR)
F = I.m2f
Q = 60 / 160  # quarter
BAR = 3 * Q
R = rng(1925)
def _r(): return rng(int(R.integers(1 << 30)))

class Band:
    def __init__(self): self.tr, self.send = {}, {}
    def add(self, name, x, t, p=0.0, g=1.0, send=0.18):
        if t >= DUR: return
        if name not in self.tr: self.tr[name] = np.zeros((2, N)); self.send[name] = send
        place(self.tr[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)

# chords: bass root, bass fifth, accordion voicing
CH = {"Dm": (38, 45, [62, 65, 69]), "A7": (33, 40, [61, 64, 67]), "Gm": (31, 38, [62, 67, 70]), "Bb": (34, 41, [62, 65, 70]),
      "C7": (36, 43, [64, 67, 70]), "F": (41, 36, [60, 65, 69]), "E7": (40, 35, [62, 64, 68]), "D": (38, 45, [62, 66, 69]), "G": (43, 38, [62, 67, 71]), "A": (33, 40, [61, 64, 69])}
# the con-man waltz (bar, beat, beats, midi)
MEL = [(0, 0, 1, 69), (0, 1, .5, 70), (0, 1.5, .5, 69), (0, 2, 1, 68), (1, 0, 2, 69), (1, 2, 1, 62),
       (2, 0, 1, 65), (2, 1, .5, 64), (2, 1.5, .5, 62), (2, 2, 1, 61), (3, 0, 2, 64), (3, 2, 1, 57),
       (4, 0, 1, 67), (4, 1, .5, 69), (4, 1.5, .5, 70), (4, 2, 1, 72), (5, 0, 1.5, 70), (5, 1.5, .5, 69), (5, 2, 1, 67),
       (6, 0, 1, 65), (6, 1, 1, 64), (6, 2, 1, 61), (7, 0, 3, 62)]
PROG = ["Dm", "Dm", "A7", "A7", "Gm", "Dm", "A7", "Dm"]

def accordion(mids, dur, vel):
    tr = lambda t: 1 + 0.18 * np.sin(2 * np.pi * 6.2 * t)
    return I.pad([F(m) for m in mids], dur, vel, _r(), att=0.015, rel=0.08, warm=2600, detune=11, trem=tr)

def mando(b, t, d, m, vel=0.6, p=0.2):
    if d < 0.3: b.add("mando", I.pluck(F(m), vel, _r(), dur=0.45, bright=0.85, pos=0.12), t, p); return
    tt, k = t, 0
    while tt < t + d - 0.02: b.add("mando", I.pluck(F(m), vel * (0.95 if k % 2 == 0 else 0.7), _r(), dur=0.22, bright=0.85, pos=0.12), tt, p); tt += 0.06; k += 1

def waltz(b, t0, t1, vel=0.55, mel=("mando",), prog=PROG, tr=0, bass=True, acc=True, start_bar=0):
    """musette waltz: bass on 1, accordion chord on 2 and 3; melody over the 8-bar progression"""
    nb = int(np.ceil((t1 - t0) / BAR))
    for i in range(nb):
        tb = t0 + i * BAR; c = CH[prog[(i + start_bar) % len(prog)]]
        if bass: b.add("bass", I.pluck(F(c[0 if i % 2 == 0 else 1] + tr), vel * 1.1, _r(), dur=0.5, bright=0.35, pos=0.3), tb, -0.1)
        if acc:
            for beat in (1, 2):
                t = tb + beat * Q
                if t < t1: b.add("acc", accordion([m + tr for m in c[2]], Q * 0.6, vel * 0.8), t, 0.15)
        b.add("brush", I.brush(0.4 * vel, _r()), tb, 0.3)
    for (bar, beat, d, m) in MEL:
        for rep in range(0, nb, 8):
            bb = bar + rep - start_bar % 8
            t = t0 + bb * BAR + beat * Q
            if t < t0 - 1e-3 or t >= t1: continue
            if "mando" in mel: mando(b, t, d * Q, m + tr, vel)
            if "vibes" in mel: b.add("vibes", I.vibes(F(m + tr), vel * 0.75, _r(), dur=max(0.9, d * Q + 0.5), damp=d * Q + 0.25), t, -0.1)
            if "acc" in mel: b.add("accmel", accordion([m + tr + 12], d * Q * 0.92, vel * 0.7), t, -0.15)
            if "glock" in mel: b.add("glock", I.glock(F(m + tr + 12), vel * 0.45, _r()), t, 0.25)
            if "musicbox" in mel: b.add("musicbox", I.musicbox(F(m + tr + 12), vel * 0.8, _r()), t, 0.1)

def stab(b, t, mids, vel=0.8, cym=False, timp=None):
    for k, m in enumerate(mids): b.add("stab", I.brass(F(m), 0.34, vel, _r(), "stab", scoop=-30), t + 0.003 * k, -0.3 + 0.2 * k)
    if cym: b.add("cymbal", I.cymbal(0.7 * vel, _r()), t, 0.2)
    if timp: b.add("timpani", I.timpani(F(timp), vel, _r()), t, -0.1)

def galop(b, t0, t1, vel=0.6, prog=("Dm", "A7", "Dm", "A7"), q=0.25):
    """2/4 getaway: oom-pah tuba + snare 8ths + mandolin runs"""
    k = 0
    for tb in np.arange(t0, t1 - 0.01, 2 * q):
        c = CH[prog[(k // 2) % len(prog)]]; k += 1
        b.add("tuba", I.brass(F(c[0]), 0.18, vel, _r(), "tuba"), tb, -0.1)
        for j, m in enumerate(c[2]): b.add("acc", accordion([m], q * 0.5, vel * 0.5), tb + q + 0.004 * j, 0.2)
        for s in range(4):
            ts = tb + s * q / 2
            if ts < t1: b.add("snare", I.snare(0.5 if s % 2 else 0.32, _r(), dur=0.18), ts, 0.25)
        run = [62, 64, 65, 67, 69, 70, 72, 74]
        for s in range(4):
            ts = tb + s * q / 2
            if ts < t1: b.add("mando", I.pluck(F(run[(k * 4 + s) % 8]), vel * 0.7, _r(), dur=0.25, bright=0.9, pos=0.12), ts, 0.2)

def build():
    b = Band()
    # 0 - 3.3 tower reveal: rising swell + fanfare hit on "Eiffel Tower"
    x = I.pad([F(m) for m in (50, 57, 62, 66)], 2.6, 0.5, _r(), att=2.2, rel=0.5, warm=1500); b.add("pad", x, 0.2)
    for k, t in enumerate(np.arange(0.4, 2.9, 0.16)): b.add("glock", I.glock(F(74 + (k * 7) % 12), 0.3, _r()), t, 0.3 * np.sin(k))
    stab(b, 2.95, [50, 57, 62, 66, 69], 0.9, cym=True, timp=38)
    b.add("tuba", I.brass(F(38), 0.8, 0.6, _r(), "tuba", scoop=-5), 2.95, 0.0)
    # 3.4 - 8.0 the con-man waltz (sly)
    waltz(b, 3.4, 8.0, 0.55, ("mando",))
    stab(b, 4.55, [57, 61, 64, 67], 0.55)                                  # "again"
    # 8.0 - 13.2 café: accordion melody, lighter
    waltz(b, 8.0, 13.2, 0.45, ("acc",), start_bar=0)
    stab(b, 12.15, [62, 65, 69, 74], 0.7, cym=True)                        # money eyes
    # 13.3 - 15.6 protest: marching snare + low brass
    for t in np.arange(13.3, 15.6, 0.25): b.add("snare", I.snare(0.55 if int((t - 13.3) / 0.25) % 2 == 0 else 0.35, _r(), dur=0.2), t, 0.2)
    for k, t in enumerate(np.arange(13.3, 15.6, 0.5)): b.add("tuba", I.brass(F([38, 45, 38, 41][k % 4]), 0.35, 0.6, _r(), "tuba"), t, -0.1)
    # 15.8 - 21.6 stamping + letters: waltz with vibes; glock sparkle when the letters fly
    waltz(b, 15.8, 21.6, 0.5, ("vibes", "mando"), start_bar=4)
    for k, t in enumerate(np.arange(18.4, 20.3, 0.09)): b.add("glock", I.glock(F(81 + (k * 5) % 12), 0.28, _r()), t, 0.4 * np.sin(k * 1.3))
    # 21.7 - 26.5 the salon: grand version, brass hit on SEVEN THOUSAND TONS
    waltz(b, 21.7, 24.7, 0.55, ("acc", "mando"))
    stab(b, 24.75, [50, 57, 62, 65, 69, 74], 1.0, cym=True, timp=38)
    for k, t in enumerate(np.arange(24.9, 26.4, 0.11)): b.add("glock", I.glock(F(86 + (k * 7) % 12), 0.3, _r()), t, 0.3)
    # 26.7 - 35.3 greed, doubts, the whisper: sneaky pizzicato + clock ticks, quiet
    for k, t in enumerate(np.arange(26.7, 35.3, Q)):
        m = [38, 45, 41, 45, 38, 44, 40, 44][k % 8]
        b.add("bass", I.pluck(F(m), 0.5, _r(), dur=0.3, bright=0.3, pos=0.3), t, -0.1)
        if k % 2: b.add("vibes", I.vibes(F(m + 24 + (3 if k % 4 == 1 else 0)), 0.22, _r(), dur=0.5, damp=0.3), t, 0.2)
    stab(b, 28.95, [56, 59, 62, 65], 0.45)                                 # doubts (dim)
    # 35.4 - 40.7 the bribe: bright major reprise in F
    waltz(b, 35.4, 40.7, 0.55, ("mando", "glock"), prog=["F", "F", "C7", "C7", "Bb", "F", "C7", "F"], tr=3)
    stab(b, 35.48, [53, 57, 60, 65], 0.8, cym=True)
    # 40.8 - 44.6 the getaway galop
    galop(b, 40.8, 44.6, 0.62)
    stab(b, 44.45, [50, 57, 62], 0.7, cym=True)
    # 44.7 - 47.8 embarrassment: sad tuba slide + lonely accordion
    b.add("tuba", I.brass(F(45), 0.8, 0.55, _r(), "tuba", scoop=-5, fall=-14), 45.3, 0.0)
    b.add("tuba", I.brass(F(44), 0.8, 0.55, _r(), "tuba", scoop=-5, fall=-14), 46.1, 0.0)
    b.add("tuba", I.brass(F(43), 1.4, 0.55, _r(), "tuba", scoop=-5, fall=-20), 46.9, 0.0)
    b.add("acc", accordion([57, 60, 64], 2.6, 0.35), 45.2, 0.1)
    # 48.0 - 51.7 a few months later: the waltz again (dusk), VENDU hit
    waltz(b, 48.0, 51.0, 0.5, ("acc",))
    stab(b, 51.05, [50, 57, 62, 65, 69], 0.95, cym=True, timp=38)
    # 51.9 - 55.4 police! galop
    galop(b, 52.0, 55.4, 0.6, prog=("Gm", "Dm", "A7", "Dm"))
    # 55.5 - 58.4 the cell: sad music box in D minor
    for k, (t, m) in enumerate([(55.7, 69), (56.1, 65), (56.5, 62), (56.9, 64), (57.5, 61), (57.9, 62)]): b.add("musicbox", I.musicbox(F(m + 12), 0.5, _r(), dur=2.0), t, 0.1)
    b.add("pad", I.pad([F(m) for m in (50, 53, 57)], 2.6, 0.3, _r(), att=0.6, rel=0.8, warm=800), 55.6, 0.0)
    # 58.4 - end: the tower still stands: sparkling D major music box + final chord
    for k, t in enumerate(np.arange(58.45, 60.6, 0.27)): b.add("musicbox", I.musicbox(F([74, 78, 81, 86, 81, 78, 76, 81][k % 8]), 0.45, _r(), dur=1.6), t, 0.2 * np.sin(k))
    for k, t in enumerate(np.arange(59.0, 61.0, 0.08)): b.add("glock", I.glock(F(86 + (k * 5) % 12), 0.2, _r()), t, 0.4 * np.sin(k * 1.7))
    b.add("pad", I.pad([F(m) for m in (50, 57, 62, 66, 69)], 2.0, 0.45, _r(), att=0.8, rel=1.2, warm=1600), 59.2, 0.0)
    stab(b, 60.15, [50, 57, 62, 66], 0.55)
    return b

TARGET = {"mando": 0.0, "acc": -4.0, "accmel": -1.5, "bass": -3.0, "brush": -12.0, "vibes": -2.5, "glock": -7.0, "stab": -2.5, "cymbal": -11.0,
          "timpani": -5.0, "tuba": -3.0, "snare": -8.0, "pad": -6.0, "musicbox": -1.5}

def render(b, ref=-20.0):
    hall = make_ir(1.5, 7, pre=0.018, hf=1.3)
    dry = np.zeros((2, N)); wet = np.zeros((2, N))
    for k, x in b.tr.items():
        if not np.any(x): continue
        x = x * dbg(ref + TARGET.get(k, -6) - integrated(x))
        dry += x; wet += b.send[k] * x
    return hp(dry + 0.7 * convolve_st(wet.mean(0), hall), 30, 2)

if __name__ == "__main__":
    from dsp import write_wav
    out = render(build())
    write_wav("music_raw.wav", out / max(1e-9, np.abs(out).max()) * 0.8)
    print("ok", integrated(out))
