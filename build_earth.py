#!/usr/bin/env python3
import json, math, sys
sys.path.insert(0, '/home/claude/colors')
import earth_story as m
FPS = 60; t = 30; out = []; rnd = 0
for e in m.EV:
    words = len(e['text'].replace('*', '').split())
    d = words * 0.43 + 1.0
    k = e['kind']
    if k == 'item':
        laps = e['km'] / 40075
        d = max(d, 1.4 + 0.55 * math.log2(1 + laps) + 1.6)
        e['round'] = rnd
    if k == 'round': rnd = e['n']; d = max(d, 3.6)
    if k == 'quiz': d += 5.2
    if k == 'vote': d += 1.6
    if k == 'title': d = 4.0
    if k in ('like', 'answer', 'vs'): d += 1.2
    if k == 'sun': d += 0.6
    e['s'] = t; e['d'] = int(d * FPS)
    t += e['d'] + 6
    out.append(e)
json.dump(dict(fps=FPS, total=t + 30, ev=out), open('/home/claude/colors/engine/src/earth_tl.json', 'w'))
print('earth', round((t + 30) / FPS / 60, 2), 'min', t + 30)
