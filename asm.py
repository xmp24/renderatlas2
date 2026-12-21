#!/usr/bin/env python3
# Assemble tagged base64 chunks ("CHK|name|part|total|data") from browser tool-result files.
import glob, json, base64, os, re
out = '/home/claude/colors/flow'
os.makedirs(out, exist_ok=True)
parts = {}
for f in glob.glob('/tmp/claude-tool-results/*/*'):
    try:
        t = json.load(open(f))[0]['text']
    except Exception:
        continue
    m = re.match(r'"CHK\|([^|]+)\|(\d+)\|(\d+)\|', t)
    if not m:
        continue
    s = json.loads(t[:t.rindex('"') + 1])
    _, name, p, n, data = s.split('|', 4)
    parts.setdefault(name, {})[int(p)] = (int(n), data)
for name, d in parts.items():
    n = next(iter(d.values()))[0]
    dst = f'{out}/{name}.webp'
    if len(d) == n and not os.path.exists(dst):
        b64 = ''.join(d[i][1] for i in range(n)).split(',', 1)[1]
        open(dst, 'wb').write(base64.b64decode(b64))
        print('ok', name)
    elif len(d) != n:
        print('incomplete', name, sorted(d), n)
