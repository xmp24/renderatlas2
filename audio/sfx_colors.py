#!/usr/bin/env python3
# Clean, non-saturated SFX (peaks ~ -6 dBFS) for the colour videos.
import numpy as np, os, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000
OUT = '/home/claude/colors/audio/sfx'
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(5)
t = lambda d: np.arange(int(SR * d)) / SR
def lp(x, f): return sosfilt(butter(2, f / (SR / 2), 'low', output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f / (SR / 2), 'high', output='sos'), x)
def bp(x, a, b): return sosfilt(butter(2, [a / (SR / 2), b / (SR / 2)], 'band', output='sos'), x)
def env(d, a, r):
    n = len(t(d)); e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    e *= np.exp(-np.maximum(0, t(d) - a) / r); return e
def save(n, x, pk=-6):
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (pk / 20)
    st = np.stack([x, x], 1)
    sf.write(f'{OUT}/{n}.wav', st.astype(np.float32), SR)
# pop (bubble appears)
d = 0.12; f = 900 * np.exp(-t(d) * 18) + 380
save('pop', np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.002, 0.03), -9)
# whoosh (transition)
d = 0.7; n = rng.standard_normal(len(t(d)))
x = np.zeros_like(n)
for k in range(12):
    a, b = 300 + k * 260, 520 + k * 300
    seg = slice(int(k / 12 * len(n)), int((k + 1) / 12 * len(n)))
    x[seg] = bp(n, a, b)[seg]
save('whoosh', lp(x, 5000) * np.sin(np.pi * t(d) / d) ** 1.5, -8)
# boing (jump)
d = 0.35; f = 220 + 260 * (1 - np.exp(-t(d) * 9)) + 18 * np.sin(2 * np.pi * 14 * t(d))
save('boing', np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.004, 0.12), -10)
# ding (fact)
d = 1.4; x = sum(np.sin(2 * np.pi * fr * t(d)) * g for fr, g in [(1318.5, 1), (2637, 0.35), (1975.5, 0.25)])
save('ding', x * env(d, 0.003, 0.45), -10)
# card slide
d = 0.35; n = rng.standard_normal(len(t(d)))
save('slide', bp(n, 1500, 6000) * env(d, 0.02, 0.09), -14)
# found (sparkle)
d = 0.9; x = np.zeros(len(t(d)))
for i, fr in enumerate([1046.5, 1318.5, 1568, 2093]):
    s = int(i * 0.07 * SR); tt = t(d - i * 0.07)
    x[s:s + len(tt)] += np.sin(2 * np.pi * fr * tt) * np.exp(-tt / 0.25)
save('found', x, -9)
# shake (wobble)
d = 0.5; x = np.sin(2 * np.pi * (110 + 30 * np.sin(2 * np.pi * 18 * t(d))) * t(d)) + 0.3 * lp(rng.standard_normal(len(t(d))), 400)
save('wobble', lp(x, 900) * env(d, 0.01, 0.2), -12)
# camera shutter
d = 0.25; n = rng.standard_normal(len(t(d)))
x = hp(n, 2000) * (np.exp(-t(d) / 0.012) + 0.7 * np.exp(-np.maximum(0, t(d) - 0.09) / 0.015) * (t(d) > 0.09))
save('shutter', x, -7)
# magic sweep (colour leaves / returns)
d = 2.0; f = 300 + 1500 * (t(d) / d) ** 2
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + bp(rng.standard_normal(len(t(d))), 2000, 7000) * 0.5
for k in range(14):
    s = int(rng.uniform(0, d - 0.3) * SR); tt = t(0.3)
    x[s:s + len(tt)] += np.sin(2 * np.pi * rng.uniform(1500, 3500) * tt) * np.exp(-tt / 0.06) * 0.6
save('magic', x * np.sin(np.pi * t(d) / d), -8)
save('magic_rev', (x * np.sin(np.pi * t(d) / d))[::-1], -8)
# vacuum hum (blue)
d = 2.5; x = lp(rng.standard_normal(len(t(d))), 900) + 0.5 * np.sin(2 * np.pi * 95 * t(d))
save('vacuum', x * np.sin(np.pi * t(d) / d) ** 0.5, -12)
print(sorted(os.listdir(OUT)))
