# sharpness / flicker / time at 1080p for 4, 6, 8, 16 samples
import sys, os, time, importlib, bpy, render as R
from lib import *; from timeline import SHOTS
sh, f0, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]; os.makedirs(out, exist_ok=True); mod, sn, a, b, off = SHOTS[sh]; bpy.ops.wm.read_factory_settings(use_empty=True); mod = importlib.import_module(mod); S = mod.build(sn)
class A: w, scale, engine, spp, device, optixdn = 1920, 100, 'CYCLES', 8, 'CPU', False
R.setup(A)
for n in (4, 6, 8, 16):
    bpy.context.scene.cycles.samples = n; T_ = []
    for f in range(f0, f0 + (5 if n < 16 else 3)): mod.update(S, sn, f / 60 - off); bpy.context.scene.render.filepath = f'{out}/{sh}_{n:02d}_{f}.png'; t = time.time(); bpy.ops.render.render(write_still=True); T_.append(time.time() - t)
    open(out + '/t.txt', 'a').write(f'{sh} {n}spp ' + ' '.join(f'{x:.1f}' for x in T_) + '\n')
