# shots after the first 85 s. id: (module, scene, first frame, last+1, offset) - scene time starts at 0 in every shot. Frame numbers follow guion_20min.md
def S_(mod, sn, a, b): return (mod, sn, round(a * 60), round(b * 60), a)
SHOTS8 = {'n03': S_('sc_new', 'airport', 104, 114), 'n09': S_('sc_new', 'farm', 163, 173), 'n14': S_('sc_new', 'dam', 216, 226), 'n15': S_('sc_paris', 'W', 226, 237), 'n22': S_('sc_new', 'colony', 295, 306), 'n27': S_('sc_new', 'solar', 347, 358)}
