#!/usr/bin/env python3
"""render.py - builds a scene and renders frames. Works with the bpy module (python render.py ...) and with blender -b -P render.py -- ...
  --shot D --frames 1020-1100[:step] --out DIR [--engine CYCLES|EEVEE] [--spp 16] [--scale 100] [--device CPU|GPU] [--save x.blend] [--ext png]"""
import sys, os, time, argparse; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, 'pynp')) if os.path.isdir(os.path.join(HERE, 'pynp')) else None
import bpy, importlib
SHOTS = {  # shot: (module, first frame, last frame+1)
 'A': ('sc_globe', 0, 240), 'B': ('sc_globe', 240, 510), 'C': ('sc_globe', 510, 750), 'G': ('sc_globe', 750, 1050), 'D': ('sc_delhi', 1020, 1410), 'E': ('sc_delhi', 1410, 1554),
 'F': ('sc_port', 1554, 1704), 'P': ('sc_port', 1704, 1818), 'O': ('sc_petrol', 1818, 2058), 'Q': ('sc_petrol', 2058, 2274), 'H': ('sc_paris', 2274, 2478), 'K': ('sc_paris', 2478, 2676),
 'I': ('sc_globe', 2676, 3138), 'J': ('sc_globe', 3138, 3480), 'L': ('sc_globe', 3480, 3840)}
def setup(a):
    s = bpy.context.scene; r = s.render; r.resolution_x, r.resolution_y, r.resolution_percentage, r.fps = a.w, a.w * 9 // 16, a.scale, 60; r.image_settings.file_format = 'PNG'; r.image_settings.compression = 5; r.image_settings.color_mode = 'RGB'
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; r.use_motion_blur = False; s.display_settings.display_device = 'sRGB'
    if a.engine == 'EEVEE':
        r.engine = 'BLENDER_EEVEE_NEXT'; e = s.eevee; e.taa_render_samples = a.spp; e.use_shadows = True; e.use_raytracing = False; e.shadow_ray_count = 1; e.shadow_step_count = 4; e.use_shadow_jitter_viewport = False; e.fast_gi_distance = 12
        try: e.use_fast_gi = True
        except Exception: pass
    else:
        r.engine = 'CYCLES'; c = s.cycles; c.samples = a.spp; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'FAST'; c.max_bounces = 3; c.diffuse_bounces = 1; c.glossy_bounces = 1; c.transparent_max_bounces = 16; c.transmission_bounces = 0
        try: c.denoising_quality = 'HIGH' if a.device == 'GPU' else 'BALANCED'
        except Exception: pass
        c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.seed = 7; r.use_persistent_data = True; c.device = a.device; c.use_light_tree = False
        if a.device == 'GPU':
            p = bpy.context.preferences.addons['cycles'].preferences
            for dt in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI'):
                try:
                    p.compute_device_type = dt; p.get_devices(); g = [d for d in p.devices if d.type == dt]
                    if g:
                        for d in p.devices: d.use = d.type == dt
                        if dt == 'OPTIX': c.denoiser = 'OPTIX' if a.optixdn else 'OPENIMAGEDENOISE'
                        try: c.denoising_use_gpu = True
                        except Exception: pass
                        print('GPU', dt, [d.name for d in g]); break
                except Exception as ex: print(dt, ex)
            else: c.device = 'CPU'; print('no GPU found: CPU')
def frames(s):
    o = []
    for p in s.split(','):
        q, st = (p.split(':') + ['1'])[:2]; a, b = (q.split('-') + [q])[:2]; o += list(range(int(a), int(b) + 1, int(st)))
    return o
def main(av):
    p = argparse.ArgumentParser(); p.add_argument('--shot', required=True); p.add_argument('--frames'); p.add_argument('--out', default='frames'); p.add_argument('--engine', default='CYCLES'); p.add_argument('--spp', type=int, default=16); p.add_argument('--scale', type=int, default=100); p.add_argument('--w', type=int, default=1920); p.add_argument('--device', default='CPU'); p.add_argument('--save'); p.add_argument('--optixdn', action='store_true'); a = p.parse_args(av)
    mod, f0, f1 = SHOTS[a.shot]; bpy.ops.wm.read_factory_settings(use_empty=True); t0 = time.time(); m = importlib.import_module(mod); S = m.build(a.shot); setup(a); print(f'BUILD {a.shot} {time.time() - t0:.1f}s', flush=True)
    if a.save: m.update(S, a.shot, f0 / 60); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(a.save), compress=True); print('SAVED', a.save)
    os.makedirs(a.out, exist_ok=True)
    for f in (frames(a.frames) if a.frames else ([] if a.save else range(f0, f1))):
        fn = os.path.abspath(os.path.join(a.out, f'{a.shot}_{f:05d}.png'))
        if os.path.exists(fn) and os.path.getsize(fn) > 5000: continue
        t1 = time.time(); m.update(S, a.shot, f / 60); t2 = time.time(); r = bpy.context.scene.render; r.filepath = fn[:-4] + '.part.png'; bpy.ops.render.render(write_still=True); os.replace(r.filepath, fn); print(f'FRAME {a.shot} {f} update {t2 - t1:.2f}s render {time.time() - t2:.2f}s', flush=True)
if __name__ == '__main__': main(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
