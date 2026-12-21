#!/usr/bin/env python3
# story -> timeline json (frames @60fps). Durations estimated from words until real voices exist.
import json, sys, importlib, os
FPS = 60
FALLBACK = {'b_laundry': 'r_stage', 'b_hq': 'r_stage', 'b_lair': 'b_space'}
def dur(spk, text, act):
    w = len(text.split())
    s = w * (0.40 if spk == 'N' else 0.36) + 0.75
    if act.startswith('card') or act.startswith('fact'): s += 0.8
    if act in ('strip', 'unstrip'): s += 1.4
    if act == 'find' : s += 0.6
    return max(1.8, s)
def build(mod, color, out, clock0=None, title='', bgsuffix=''):
    m = importlib.import_module(mod)
    t = 0; scenes = []
    for k, sc in enumerate(m.S):
        st = t; t += int(1.1 * FPS)
        lines = []
        for spk, text, expr, act in sc['lines']:
            d = int(dur(spk, text, act) * FPS)
            lines.append(dict(spk=spk, text=text, expr=expr, act=act, s=t, d=d))
            t += d + 8
        final = k == len(m.S) - 1
        t += int((4.8 if final else 0.9) * FPS)
        bg = sc['bg'] if os.path.exists(f"/home/claude/colors/engine/public/bg/{sc['bg']}.jpg") else FALLBACK.get(sc['bg'], 'r_stage')
        scenes.append(dict(bg=bg, loc=sc['loc'], cast=sc['cast'], s=st, d=t - st, lines=lines, final=final))
    tl = dict(fps=FPS, total=t, color=color, title=title, scenes=scenes, question=m.QUESTION, bgSuffix=bgsuffix)
    if clock0: tl.update(clock0=clock0, clock1=59)
    json.dump(tl, open(out, 'w'))
    print(out, round(t / FPS / 60, 2), 'min', t, 'frames')
if __name__ == '__main__':
    sys.path.insert(0, '/home/claude/colors')
    build('red_story', 'red', '/home/claude/colors/engine/src/red_tl.json', clock0=3600, title='What If RED Left Every Flag?')
    build('blue_story', 'blue', '/home/claude/colors/engine/src/blue_tl.json', title='Who Turned Off BLUE?', bgsuffix='_nb')
