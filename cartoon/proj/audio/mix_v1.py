# Final mix of "The Man Who Sold the Eiffel Tower": voice unchanged + original score (ducked under speech, +3 dB rule)
# + synthesized SFX stem (-6 dB rule). Master to -15 LUFS integrated, own look-ahead limiter <= -1.2 dBTP,
# exactly 1680 frames / 30 fps = 56.0 s, 48 kHz stereo 24-bit. Writes mix.wav + stems + cues.md.
import os, json
import numpy as np
from scipy import ndimage, signal
from dsp import SR, ns, st, dbg, read_wav, write_wav, integrated, true_peak, fades, lra
import music_v1 as music, sfx_v1 as sfx

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
N = ns(59.0)
TARGET_LUFS = -14.0
CEIL_DBTP = -1.2
MUSIC_REL = -9.0
SFX_DB = -6.0             # standard mix rule
DUCK_DB = -4.0

def limiter(x, ceil_db=CEIL_DBTP, look=0.003, rel=0.08):
    """4x-oversampled peak detection, look-ahead min filter, release one-pole, centred smoothing -> gain curve"""
    c = dbg(ceil_db)
    n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * n - len(up))))[: 4 * n].reshape(n, 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12))
    La = max(1, ns(look))
    g1 = ndimage.minimum_filter1d(gr, 2 * La + 1, mode="nearest")
    g2 = g1.copy()
    idx = np.flatnonzero(g1 < 1.0)
    if len(idx):
        # one-pole release, run only over clusters of reduced samples (elsewhere the gain is 1)
        kr = 1 - np.exp(-1 / (rel * SR))
        gap = ns(rel * 8)
        brk = np.flatnonzero(np.diff(idx) > gap)
        starts = np.concatenate([[idx[0]], idx[brk + 1]])
        ends = np.concatenate([idx[brk], [idx[-1]]])
        for a, b_ in zip(starts, ends):
            e = min(n, b_ + gap)
            seg = g1[a:e]
            out = np.empty(len(seg))
            g = 1.0
            for k in range(len(seg)):
                g = min(seg[k], g + (1 - g) * kr)
                out[k] = g
            g2[a:e] = out
    g3 = ndimage.uniform_filter1d(g2, 2 * La + 1, mode="nearest")
    g3 = np.minimum(g3, 1.0)
    return x * g3[None, :], g3



def lufs(x):
    v = integrated(x)
    return v if np.isfinite(v) else -99.0


def main():
    words = [{"start": a, "end": b} for a, b, _ in json.load(open(os.path.join(ROOT, "voice", "segs.json")))]
    x, sr = read_wav(os.path.join(ROOT, "voice", "voice.wav"))
    assert sr == SR
    v1 = x[0] if x.shape[0] == 1 else x.mean(0)
    vv = np.zeros(N); vv[:min(N, len(v1))] = v1[:N]
    v = st(vv)
    v_ref = lufs(v)
    print("voice", round(v_ref, 2))
    # music
    m = music.render(music.build())
    m = m * dbg(v_ref + MUSIC_REL - lufs(m))
    ctrl = 1000; nc = int(N / SR * ctrl) + 2; va = np.zeros(nc)
    sp = []
    for w in words:
        s, e = w["start"], w["end"]
        if sp and s - sp[-1][1] < 0.3: sp[-1][1] = e
        else: sp.append([s, e])
    for s, e in sp: va[max(0, int((s - 0.08) * ctrl)): int((e + 0.12) * ctrl)] = 1
    env = np.zeros(nc); g = 0.0; ka, kr = 1 - np.exp(-1 / (0.07 * ctrl)), 1 - np.exp(-1 / (0.45 * ctrl))
    for i in range(nc):
        g += (va[i] - g) * (ka if va[i] > g else kr); env[i] = g
    duck = np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, DUCK_DB * env)
    m = m * dbg(duck)[None, :]
    # sfx
    s_st, C = sfx.render(v_ref)
    s_st = s_st * dbg(SFX_DB)
    mix0 = v + m + s_st
    G = TARGET_LUFS - lufs(mix0)
    for it in range(6):
        y, g3 = limiter(mix0 * dbg(G))
        L = lufs(y)
        if abs(L - TARGET_LUFS) < 0.02: break
        G += TARGET_LUFS - L
    y = fades(y, 0.0, 0.03)
    write_wav(os.path.join(HERE, "mix.wav"), y); write_wav(os.path.join(ROOT, "public", "mix.wav"), y)
    for nm, a in (("voice", v), ("music", m), ("sfx", s_st)): write_wav(os.path.join(HERE, f"stem_{nm}.wav"), a * dbg(G))
    rep = dict(I=round(lufs(y), 2), TP=round(true_peak(y), 2), LRA=round(lra(y), 2), voice=round(lufs(v * dbg(G)), 2),
               music=round(lufs(m * dbg(G)), 2), sfx=round(lufs(s_st * dbg(G)), 2), dur=y.shape[1] / SR)
    print(rep)
    with open(os.path.join(HERE, "cues.md"), "w") as f:
        f.write("# Sound cues: v1 tamaño\n\n")
        f.write(f"Loudness: {rep}\n\nRules: voice unchanged, music +3 dB (bed {MUSIC_REL} LU vs voice, ducked {DUCK_DB} dB under speech), SFX {SFX_DB} dB.\n\n")
        f.write("| t (s) | event | level vs voice (dB) |\n|---|---|---|\n")
        for c in sorted(C, key=lambda c: c.t): f.write(f"| {c.t:.2f} | {c.name} | {c.level} |\n")


if __name__ == "__main__":
    main()
