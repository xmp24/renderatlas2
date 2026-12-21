#!/usr/bin/env python3
# timeline json -> stereo mix (music per scene + synced SFX [+ voices later]).  usage: mix_colors.py tl.json out.wav
import json, sys, os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly
SR = 48000
A = '/home/claude/colors/audio'
tl = json.load(open(sys.argv[1])); out = sys.argv[2]
FPS = tl['fps']; N = int(tl['total'] / FPS * SR) + SR
mus = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32)
def load(p):
    x, sr = sf.read(p, always_2d=True)
    if sr != SR: x = resample_poly(x, SR, sr, axis=0)
    x = x[:, :2] if x.shape[1] >= 2 else np.repeat(x, 2, 1)
    return x.astype(np.float32)
cache = {}
def L(p):
    if '/music/' in p: return load(p)
    if p not in cache: cache[p] = load(p)
    return cache[p]
M = '/home/claude/colors/music/'
PLAN = {'red': ['stranger-than-fiction-halloween-sci-fi__Somethings Out There', 'retro-gamer-soundtrack__Quickly!', 'retro-gamer-soundtrack__Jump!', 'retro-gamer-soundtrack__F F S HURRY UP', 'war-game-commission__Track 1', 'power-pop__50 Over The Speed Limit', 'gamer-soundtrack-quiet-towns__Quiet Village 1', 'power-pop__Funky Pop', 'retro-gamer-soundtrack__A Hero Is Born', 'retro-gamer-soundtrack__Righteous Sword', 'retro-gamer-soundtrack__Skyline', 'power-pop__Retro Synths', 'stranger-than-fiction-halloween-sci-fi__An Ocean in Outer Space', 'war-game-commission__Track 1 + 2  + 3'],
        'blue': ['stranger-than-fiction-halloween-sci-fi__Little Green Men', 'retro-gamer-soundtrack__Mystery', 'retro-gamer-soundtrack__Secret Map', 'we-drove-all-night-game-soundtrack__Side Quest to Nowhere', 'power-pop__Bouncing', 'retro-gamer-soundtrack__Starships', 'stranger-than-fiction-halloween-sci-fi__Sky Fish', 'power-pop__Back In The 80s', 'tiny-plastic-video-games-for-long-anxious-space-travel__Space Castle', 'retro-gamer-soundtrack__Mini Boss', 'tiny-plastic-video-games-for-long-anxious-space-travel__Crash Landing!', 'gamer-beats__Hard Mode', 'war-game-commission__Track 1 + 2  + 3']}
def music_for(k, sc, n):
    p = PLAN[tl['color']]
    if sc.get('final'): return p[-1]
    return p[min(k, len(p) - 2)]
XF = int(0.8 * SR)
for k, sc in enumerate(tl['scenes']):
    name = music_for(k, sc, len(tl['scenes']))
    tr = L(f'{M}{name}.mp3')
    s = int(sc['s'] / FPS * SR) - (XF if k else 0); e = int((sc['s'] + sc['d']) / FPS * SR) + XF
    s = max(0, s); e = min(N, e)
    off = 0
    need = off + (e - s); reps = need // len(tr) + 1
    seg = (np.tile(tr, (reps, 1)) if reps > 1 else tr)[off: off + (e - s)]
    g = np.ones(len(seg))
    if k: g[:XF] = np.linspace(0, 1, XF)
    g[-XF:] = np.minimum(g[-XF:], np.linspace(1, 0, XF))
    mus[s:s + len(seg)] += seg * g[:, None]
def put(name, frame, gain_db=0.0):
    x = L(f'{A}/sfx/{name}.wav'); s = int(frame / FPS * SR)
    if s < 0 or s >= N: return
    n = min(len(x), N - s); fx[s:s + n] += x[:n] * 10 ** (gain_db / 20)
for k, sc in enumerate(tl['scenes']):
    if k: put('whoosh', sc['s'] - 26, -3)
    for l in sc['lines']:
        a = l['act']; s = l['s']
        if l['spk'] != 'N': put('pop', s, -6)
        if a == 'jump': put('boing', s + 2, -4)
        if a == 'shake': put('wobble', s, -4)
        if a == 'find': put('found', s, -2)
        if a.startswith('card'): put('slide', s, -2); put('magic', s + 25, -10)
        if a.startswith('fact'): put('ding', s, -4)
        if a == 'strip': put('magic', s, 0)
        if a == 'unstrip': put('magic_rev', s, 0)
        if a == 'flash': put('shutter', s + l['d'] - 20, 0)
        if a.startswith('enter'): put('whoosh', s, -2)
        if a == 'exit': put('whoosh', s + l['d'] - 12, -8)
        if a == 'hide': put('found', s + 30, -14)
# voices (optional): /home/claude/colors/vo/<color>/<idx>.wav placed at line starts, with music ducking
vo = np.zeros((N, 2)); vdir = f"/home/claude/colors/vo/{tl['color']}"
if os.path.isdir(vdir):
    i = 0
    for sc in tl['scenes']:
        for l in sc['lines']:
            p = f'{vdir}/{i:03d}.wav'
            if os.path.exists(p):
                x = L(p); s = int(l['s'] / FPS * SR); n = min(len(x), N - s); vo[s:s + n] += x[:n]
            i += 1
has_vo = np.abs(vo).max() > 0
meter = pyln.Meter(SR)
def lufs(x): return meter.integrated_loudness(x) if np.abs(x).max() > 0 else -70
# music bed: constant and soft (-26 LUFS with voices, -20 without), sfx clean
mus *= 10 ** ((( -26 if has_vo else -20) - lufs(mus)) / 20)
fx *= 10 ** ((-24 - lufs(fx)) / 20)
if has_vo:
    vo *= 10 ** ((-16 - lufs(vo)) / 20)
mix = mus + fx + vo
mix *= 10 ** ((-14 - lufs(mix)) / 20)
pk = np.abs(mix).max(); lim = 10 ** (-1.5 / 20)
if pk > lim: mix = np.where(np.abs(mix) > 0.8 * lim, np.sign(mix) * (0.8 * lim + 0.2 * lim * np.tanh((np.abs(mix) - 0.8 * lim) / (0.2 * lim))), mix)
sf.write(out, mix.astype(np.float32), SR)
print(out, round(len(mix) / SR / 60, 2), 'min', 'LUFS', round(lufs(mix), 1), 'peak dB', round(20 * np.log10(np.abs(mix).max()), 2))
