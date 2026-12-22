# times per frame of cheaper Cycles variants (second frame of each variant, scene already loaded)
import sys, os, time, importlib, bpy, render as R
from lib import *
out = sys.argv[1]; os.makedirs(out, exist_ok=True); log = open(out + '/bench.txt', 'w')
class A: w, scale, engine, spp, device, optixdn = 1280, 100, 'CYCLES', 8, 'CPU', False
def shot(s, f, name):
    t = []
    for k in (0, 1, 2):
        mod.update(S, s, (f + k) / 60); bpy.context.scene.render.filepath = f'{out}/{s}_{name}.png'; a = time.time(); bpy.ops.render.render(write_still=True); t.append(time.time() - a)
    log.write(f'{s} {name} first {t[0]:.2f} next {(t[1] + t[2]) / 2:.2f}\n'); log.flush(); print(s, name, t, flush=True)
for s, f in (('E', 1500), ('K', 2600), ('L', 3600), ('D', 1150)):
    bpy.ops.wm.read_factory_settings(use_empty=True); MAT.clear(); U.clear(); mod = importlib.import_module(R.SHOTS[s][0]); mod._H.clear() if hasattr(mod, '_H') else None; S = mod.build(s); R.setup(A); c = bpy.context.scene.cycles
    for n in (10, 8, 6, 4): c.samples = n; c.max_bounces, c.diffuse_bounces = 3, 1; shot(s, f, f'{n}spp')
    c.samples = 6; c.max_bounces = c.diffuse_bounces = c.glossy_bounces = 0; c.use_fast_gi = False; shot(s, f, '6spp_0bounce'); c.max_bounces, c.diffuse_bounces, c.glossy_bounces = 1, 1, 0; shot(s, f, '6spp_1bounce'); c.denoising_input_passes = 'RGB_ALBEDO'; c.denoising_quality = 'FAST'; shot(s, f, '6spp_1b_fastOIDN')
    c.use_denoising = False; shot(s, f, '6spp_1b_noDN'); c.use_denoising = True
    if s == 'E':   # only what moves, over a transparent film (needs a locked camera to be reused)
        mv = {o.name for o in ([S['crowd'].obj] + [q[0] for q in S['cars']] + [q[0] for q in S['far']] + [a.o for a in S['anim']])}
        for o in bpy.context.scene.objects:
            if o.type == 'MESH' and o.name not in mv and o.name not in ('ground', 'avenue'): o.hide_render = True
        bpy.context.scene.render.film_transparent = True; shot(s, f, 'moving_only')
