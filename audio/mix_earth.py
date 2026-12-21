#!/usr/bin/env python3
import json, sys, math, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly
SR = 48000; A = '/home/claude/colors/audio'
tl = json.load(open(sys.argv[1])); out = sys.argv[2]; FPS = tl['fps']; N = int(tl['total'] / FPS * SR) + SR
def load(p):
    x, sr = sf.read(p, always_2d=True)
    if sr != SR: x = resample_poly(x, SR, sr, axis=0)
    return x[:, :2]
mus = np.zeros((N, 2)); fx = np.zeros((N, 2))
# one track per round, tension for the quiz, triumph for the answer, ambient for moon/sun
TR = {0: 'power-pop__Drama', 1: 'we-drove-all-night-game-soundtrack__We Drove All Night', 2: 'tiny-plastic-video-games-for-long-anxious-space-travel__Solar Flare!', 3: 'power-pop__Happy Dance', 4: 'tiny-plastic-video-games-for-long-anxious-space-travel__Pixel Party', 5: 'retro-gamer-soundtrack__City Limits', 6: 'war-game-commission__Track 2'}
segs = []; rnd = 0
for e in tl['ev']:
    if e['kind'] == 'round': rnd = e['n']
    name = TR[rnd]
    if e['kind'] == 'quiz': name = 'retro-gamer-soundtrack__A Fight In the Dark'
    if e['kind'] in ('answer', 'say') and any(x['kind'] == 'answer' and x['s'] <= e['s'] for x in tl['ev']): name = 'war-game-commission__Track 3'
    if e['kind'] in ('moon', 'sun'): name = 'background-music__Dangerous Voyage'
    if segs and segs[-1][0] == name: segs[-1][2] = e['s'] + e['d'] + 6
    else: segs.append([name, e['s'], e['s'] + e['d'] + 6])
segs[-1][2] = tl['total']
XF = SR
for i, (name, a0, a1) in enumerate(segs):
    tr = load(f'/home/claude/colors/music/{name}.mp3'); s0 = max(0, int(a0 / FPS * SR) - (XF if i else 0)); s1 = min(N, int(a1 / FPS * SR) + XF)
    seg = np.concatenate([tr] * ((s1 - s0) // len(tr) + 2))[: s1 - s0]
    g = np.ones(len(seg))
    if i: g[:XF] = np.linspace(0, 1, XF)
    g[-XF:] = np.minimum(g[-XF:], np.linspace(1, 0, XF))
    mus[s0:s1] += seg * g[:, None]
print([s[0] for s in segs])
S = {k: load(f'{A}/sfx/{k}.wav') for k in ['pop', 'whoosh', 'ding', 'slide', 'found', 'boing', 'magic', 'wobble']}
def put(k, fr, db=0):
    x = S[k]; s = int(fr / FPS * SR)
    if 0 <= s < N: m = min(len(x), N - s); fx[s:s + m] += x[:m] * 10 ** (db / 20)
for e in tl['ev']:
    k = e['kind']; s = e['s']
    if k == 'round': put('whoosh', s, 0); put('found', s + 10, -4)
    if k == 'item':
        laps = e['km'] / 40075; put('pop', s, -4); put('magic', s + 8, -12)
        g = min(e['d'] * 0.8, 60 * (1.4 + 0.55 * math.log2(1 + laps)))
        put('ding' if laps >= 1 else 'wobble', s + 8 + g, -4)
    if k == 'quiz':
        for i in range(5): put('pop', s + e['d'] - 300 + i * 60, -2)
    if k == 'vote': put('boing', s + 10, -4)
    if k in ('like', 'answer', 'vs'): put('found', s, -2)
    if k in ('title', 'sun', 'moon'): put('magic', s, -6)
meter = pyln.Meter(SR); L = lambda x: meter.integrated_loudness(x)
mus *= 10 ** ((-20 - L(mus)) / 20); fx *= 10 ** ((-24 - L(fx)) / 20)
mix = mus + fx; mix *= 10 ** ((-14 - L(mix)) / 20)
lim = 10 ** (-1.5 / 20); mix = np.where(np.abs(mix) > 0.8 * lim, np.sign(mix) * (0.8 * lim + 0.2 * lim * np.tanh((np.abs(mix) - 0.8 * lim) / (0.2 * lim))), mix)
sf.write(out, mix.astype(np.float32), SR); print(out, round(L(mix), 1))
