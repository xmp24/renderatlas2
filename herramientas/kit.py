#!/usr/bin/env python3
"""Herramienta única para hacer un Short. Se lanza SIEMPRE desde la carpeta del proyecto:
  python herramientas/kit.py comprobar                      qué falta en el ordenador
  python herramientas/kit.py combina it                     seis países que llenan Italia (para elegir)
  python herramientas/kit.py nuevo 1 it pt,gt,ch,be,cr,sv co   crea el Short 1: país · los seis · quién pregunta al final
  python herramientas/kit.py nuevo 2 agujero                crea un Short del agujero a partir del ejemplo
  python herramientas/kit.py mapa 1                         siluetas, mosaico y mapa (repítelo si cambias la ficha)
  python herramientas/kit.py guion 1                        revisa el guion y dice cuánto dura
  python herramientas/kit.py voces 1 [--si]                 dice cuántos caracteres gasta; con --si graba las que falten
  python herramientas/kit.py rehacer 1 h1 c3                vuelve a grabar esas frases (gasta caracteres)
  python herramientas/kit.py palabras 1                     sincroniza los subtítulos y marca las voces raras
  python herramientas/kit.py fotos 1 [0.3,2,4 …]            hoja de fotogramas en out/short1_fotos.jpg
  python herramientas/kit.py video 1                        vídeo final + comprobaciones en out/short1.mp4
  python herramientas/kit.py antipoda "Bogotá" 4.71 -74.07  qué hay justo al otro lado de la Tierra
"""
import difflib, itertools, json, math, os, re, shutil, subprocess, sys, urllib.error, urllib.request, wave
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
os.chdir(RAIZ)
for _s in (sys.stdout, sys.stderr): _s.reconfigure(encoding='utf-8')  # Windows
os.environ['PYTHONUTF8'] = '1'
EJEMPLOS = {9: 'el agujero', 13: 'Chile'}
CON_BOLA = 'mx es ar co br pe cl uy ec us ca fr it de jp'.split()
CARAS = 'neutral feliz risa duda chulo pasota miedo nervioso grito decidido enfado triste'.split()
RANURAS = ('uy', 'pt', 'cu', 'ch', 'be', 'cr')
IDS = 'h1 h2 m1 a2 a3 a4 a5 b1 b2 c1 c2 c3 c4 d1 d2 e1'.split()
MINIMO = {'a4': 4, 'c1': 4, 'c4': 3, 'd1': 3, 'd2': 3, 'e1': 2}  # palabras que mueven cámara y carteles
CANCION = 'public/musica/Sneaky Snitch x1.12.mp3'

def fin(m): sys.exit('✗ ' + m)
def leer(p): return json.loads(Path(p).read_text('utf-8'))
def guardar(p, x): Path(p).parent.mkdir(parents=True, exist_ok=True); Path(p).write_text(json.dumps(x, ensure_ascii=False, indent=1), 'utf-8')
def prog(n):
    x = shutil.which(n)
    if not x: fin(f'falta {n}. Mira referencias/instalacion.md')
    return x
def ff(*a): subprocess.run([prog('ffmpeg'), '-y', '-loglevel', 'error', *map(str, a)], check=True)
def entorno(**k):
    e = {**os.environ, **k}
    if sys.platform == 'darwin':
        for d in (RAIZ / 'node_modules/@remotion').glob('compositor-darwin-*'): e['DYLD_LIBRARY_PATH'] = str(d)
    return e
def py(*a, **k): subprocess.run([sys.executable, *map(str, a)], check=True, env=entorno(**k))
def clave():
    k = os.environ.get('ELEVENLABS_API_KEY', '').strip(); f = Path.home() / '.elevenlabs_key'
    return k or (f.read_text().strip() if f.exists() else '')
def seg(p):
    with wave.open(str(p)) as w: return round(w.getnframes() / w.getframerate(), 3)
def J(N, s=''): return Path(f'src/shorts/s{N}{s}.json')
def no_ejemplo(N):
    if N in EJEMPLOS: fin(f'el Short {N} ({EJEMPLOS[N]}) es de ejemplo y no se toca. Crea el tuyo con «nuevo».')
def paises(): return leer('datos/paises.json')
def banderas(): return leer('src/shorts/banderas_cabe.json')
def nombre(c): return banderas()[c]['nom'].title().replace(' De ', ' de ')

# ---------- mapa del mundo ----------
_M = None
def mundo():
    global _M
    if _M is None: _M = leer('datos/paises_mapa.json')
    return _M
def dentro(r, x, y):
    d = False
    for (x1, y1), (x2, y2) in zip(r, r[1:] + r[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: d = not d
    return d
def tierra(lo, la):
    lo = (lo + 180) % 360 - 180
    return [c['n'] for c in mundo() if any(dentro(p[0], lo, la) and not any(dentro(h, lo, la) for h in p[1:]) for p in c['p'])]
def laea(o, a, o0, a0):
    r = math.radians; l, f, f0 = r(o - o0), r(a), r(a0); k = math.sqrt(2 / max(.02, 1 + math.sin(f0) * math.sin(f) + math.cos(f0) * math.cos(f) * math.cos(l))) * 6371
    return k * math.cos(f) * math.sin(l), -k * (math.cos(f0) * math.sin(f) - math.sin(f0) * math.cos(f) * math.cos(l))
def inversa(x, y, o0, a0):
    R = 6371.; r = max(1e-6, math.hypot(x, y)); c = 2 * math.asin(min(1, r / (2 * R))); f0 = math.radians(a0); y = -y
    la = math.asin(max(-1, min(1, math.cos(c) * math.sin(f0) + y * math.sin(c) * math.cos(f0) / r)))
    return (o0 + math.degrees(math.atan2(x * math.sin(c), r * math.cos(f0) * math.cos(c) - y * math.sin(f0) * math.sin(c))) + 180) % 360 - 180, math.degrees(la)
def mar(x, y, C, m):  # ¿es mar alrededor de ese punto (km)?
    return not any(tierra(*inversa(x + dx * m, y + dy * m, *C)) for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)))

def combina(h):
    P, B = paises(), banderas()
    if h not in P: fin(f'no tengo «{h}». Códigos: {" ".join(P)}. Para añadir uno: referencias/caben-en.md')
    T = P[h]['km2']; chicos = [c for c in P if c in B and c != h and P[c]['km2'] < T * .5]; res = []
    fama = {'mx': 5, 'ar': 5, 'es': 4, 'co': 4, 'pe': 3, 'cl': 3, 'uy': 3, 've': 3, 'ec': 3, 'gt': 2, 'cu': 2, 'it': 2, 'de': 2, 'pt': 2, 'bo': 2, 'py': 2}
    for q in itertools.combinations(chicos, 6):
        s = sum(P[c]['km2'] for c in q) / T
        if .95 <= s < .9999:
            g = sorted(q, key=lambda c: -P[c]['km2']); k = P[g[0]]['km2'] / T
            res.append((sum(fama.get(c, 0) for c in q) - 12 * abs(k - .33) - (P[g[-1]]['km2'] / T < .012) * 4, s, g))
    res.sort(key=lambda r: -r[0])
    if not res: return print(f'Con los países que hay no sale ninguna suma entre el 95 y el 100 % de {nombre(h)}. Añade más en datos/paises.json y banderas_cabe.json')
    print(f'{nombre(h)}: {T:,} km²'.replace(',', '.'))
    for _, s, g in res[:8]: print(f'  {100 * s:.1f} %  ' + ','.join(g) + '   ' + ', '.join(f"{nombre(c)} {100 * P[c]['km2'] / T:.0f} %" for c in g))
    print('El orden para «nuevo» es por papeles: 1 cae y cabe entero · 2 se moja los pies · 3 forma rara · 4 gruñón · 5 tapa hueco · 6 el pequeño')

# ---------- crear ----------
def registrar():
    L = ['// Lo escribe kit.py: no lo toques a mano', "import {cabe, Corto} from './CabeMundo';"]; R = []
    for f in sorted(Path('src/shorts').glob('s*_cfg.json'), key=lambda f: int(re.findall(r'\d+', f.name)[0])):
        n = int(re.findall(r'\d+', f.name)[0]); t = leer(f)['tipo']
        if not all(J(n, s).exists() for s in ('', '_dur', '_pal')): continue
        if t == 'agujero': L.append(f"import {{Agujero{n}}} from './Agujero{n}';"); R.append(f'  {n}: Agujero{n},'); continue
        if not J(n, '_geo').exists(): continue
        L += [f"import S{n} from './s{n}.json';", f"import D{n} from './s{n}_dur.json';", f"import P{n} from './s{n}_pal.json';", f"import G{n} from './s{n}_geo.json';", f"import C{n} from './s{n}_cfg.json';"]
        R.append(f"  {n}: cabe('s{n}', C{n}, S{n}, D{n}, P{n}, G{n}),")
    Path('src/shorts/registro.ts').write_text('\n'.join(L) + '\n\nexport const CORTOS: Record<number, Corto> = {\n' + '\n'.join(R) + '\n};\n', 'utf-8')

def degradado(b):
    S = sum(z for z, _ in b['b']); ac = 0; p = []
    for z, c in b['b'][:3]: p.append(f'{c} {100 * ac / S:.0f}% {100 * (ac + z) / S:.0f}%'); ac += z
    if len(b['b']) > 3: p = [f"{b['b'][0][1]} 0 50%", f"{b['b'][1][1]} 50% 100%"]
    return f"linear-gradient({90 if b['eje'] == 'u' else 180}deg, {', '.join(p)})"

def nuevo(N, r):
    no_ejemplo(N)
    if J(N, '_cfg').exists(): fin(f'el Short {N} ya existe. Usa otro número.')
    if not r: fin('di de qué va: kit.py nuevo 1 it pt,gt,ch,be,cr,sv co   (o «nuevo 1 agujero»)')
    if r[0] == 'agujero':
        for s in ('', '_dur', '_pal'): shutil.copy2(J(9, s), J(N, s))
        shutil.copytree('public/shorts/s9', f'public/shorts/s{N}', ignore=shutil.ignore_patterns('*.wav'))
        t = Path('src/shorts/Agujero9.tsx').read_text('utf-8'); Path(f'src/shorts/Agujero{N}.tsx').write_text(t.replace("'./s9", f"'./s{N}").replace('shorts/s9/', f'shorts/s{N}/').replace('Agujero9', f'Agujero{N}'), 'utf-8')
        shutil.copy2('herramientas/audio_agujero.py', f'herramientas/audio_agujero_s{N}.py'); guardar(J(N, '_cfg'), {'tipo': 'agujero', 'fx': f'audio_agujero_s{N}.py'}); provisional(N); registrar()
        return print(f'✓ Short {N} creado como copia del agujero (con voces mudas).\nCambia países, ciudades y frases en src/shorts/s{N}.json y src/shorts/Agujero{N}.tsx. Guía: referencias/agujero.md')
    P, B = paises(), banderas()
    if len(r) < 3: fin('faltan datos: kit.py nuevo 1 it pt,gt,ch,be,cr,sv co   → país · los seis por papeles · quién pregunta al final')
    h, seis, preg = r[0], r[1].split(','), r[2]
    if len(set(seis)) != 6 or h in seis or preg in seis + [h]: fin('tienen que ser seis países distintos, y ni el anfitrión ni el que pregunta pueden estar entre ellos')
    for c in [h, *seis, preg]:
        if c not in P or (c not in B and c not in CON_BOLA) or (c != preg and c not in B): fin(f'falta «{c}» en datos/paises.json o en src/shorts/banderas_cabe.json. Cómo añadirlo: referencias/caben-en.md')
    q = P[h]; C = [q['lon'], q['lat']]; suma = sum(P[c]['km2'] for c in seis) / q['km2']
    pts = [laea(x, y, *C) for c in mundo() if c['n'] == q['mapa'] for p in c['p'] if all(q['ventana'][0] < a < q['ventana'][1] for a, _ in p[0]) for x, y in p[0]]
    w, al = max(p[0] for p in pts) - min(p[0] for p in pts), max(p[1] for p in pts) - min(p[1] for p in pts); E = float(f'{min(560 / w, 780 / al):.2g}')
    lim = lambda v: round(max(-9000, min(9000, v / E)) / 100) * 100
    rect = [lim(-1150), lim(1150), lim(-2100), lim(1050)]; px, pyy = laea(P[preg]['lon'], P[preg]['lat'], *C); m = 800 / E
    rect = [round(v / 100) * 100 for v in (min(rect[0], px - m), max(rect[1], px + m), min(rect[2], pyy - 1.5 * m), max(rect[3], pyy + m))]
    rect = [max(-11000, min(11000, v)) for v in rect]
    # mares, barcos y ballenas: se buscan solos en el mar, cerca del país
    k0 = 110 / E; mares = []; sitios = []
    for d in range(3, 14):
        for k in range(16):
            x, y = d * k0 * math.cos(k * math.pi / 8 + d), d * k0 * math.sin(k * math.pi / 8 + d)
            if rect[0] < x < rect[1] and rect[2] < y < rect[3] and all(math.hypot(x - a, y - b) > 2.6 * k0 for a, b in sitios) and mar(x, y, C, k0 * .9): sitios.append((x, y))
    for x, y in sitios[:9]:
        e = [inversa(x + a * k0 * .6, y + b * k0 * .6, *C) for a in (-1, 1) for b in (-1, 1)]; lo = [z[0] for z in e]
        if max(lo) - min(lo) < 90: mares.append([round(min(lo), 1), round(max(lo), 1), round(min(z[1] for z in e), 1), round(max(z[1] for z in e), 1)])
    pt = [[round(z, 1) for z in inversa(x, y, *C)] for x, y in sitios]
    bx = (max(p[0] for p in pts) + min(p[0] for p in pts)) / 2; by = (max(p[1] for p in pts) + min(p[1] for p in pts)) / 2
    cand = [(r_, g) for g in (10, 30, 50, -10, 70, -30) for r_ in (300, 250, 345)]; mx = None
    for r_, g in cand:
        x, y = r_ * math.cos(math.radians(g)), r_ * math.sin(math.radians(g))
        if mar(bx + x / E, by + y / E, C, 55 / E): mx = [round(x), round(y)]; break
    seco = mx is None; mx = mx or [300, 110]
    usados = {h, preg, *seis}; vec = []
    for c in CON_BOLA + [c for c in B if c not in CON_BOLA]:
        if c in usados or c not in P: continue
        x, y = laea(P[c]['lon'], P[c]['lat'], *C); d = math.hypot(x - bx, y - by) * E
        if 260 < d < 1300 and math.hypot(x - bx - mx[0] / E, y - by - mx[1] / E) * E > 190 and (y - by) * E < 260 and rect[0] < x < rect[1] and rect[2] < y < rect[3] and all(math.hypot(x - a, y - b) * E > 150 for _, _, a, b in vec): vec.append((d, c, x, y))
    vec = sorted(vec)[:4]; rel = lambda c: round(max(34, min(62, 60 * math.sqrt(P[c]['km2']) * E / 110)))
    g_ = q['km2'] / .49; e_ = 10 ** (len(str(int(g_))) - 2); vat = f'{round(g_ / e_) * e_:,}'.replace(',', '.'); nom = B[h]['nom']
    cfg = {'tipo': 'cabe', 'anfitrion': h, 'seis': seis, 'pregunta': preg, 'nombre': nom, 'grad': degradado(B[h]), 'VAT': vat,
           'mapa': {'E': E, 'A': float(f"{q['km2'] / 520:.3g}"), 'C': C, 'rect': rect, 'orden1': ['uy', 'cu', 'pt'], 'empuja': {}, **({'lat': q['lat_ventana']} if 'lat_ventana' in q else {})},
           'escena': {'BR0': [P[preg]['lon'], P[preg]['lat']], 'MX0A': mx, 'seco': seco, 'MARES': mares or [[C[0] + 170, C[0] + 171, -60, -59]], 'PUBLICO': [[c, P[c]['lon'], P[c]['lat'], rel(c)] for _, c, _, _ in vec],
                      'BALLENAS': pt[1:3], 'BARCOS': [pt[0], *pt[3:5]] if pt else [], **({'titulo': 108} if len(nom) > 9 else {}), **({'bola': .66, 'cerca': 1.4} if w * E < 230 else {})}}
    if 0 < (pyy - by) * E < 900 and abs(px - bx) * E < 600: print(f'  ⚠ {nombre(preg) if preg in B else preg} queda justo al sur: puede tapar los subtítulos. Mejor que pregunte otro')
    guardar(J(N, '_cfg'), cfg); V = leer('herramientas/voces.json'); voz = lambda c: c if c in V else paises()[c].get('voz', 'mx'); ac = lambda c: paises()[c].get('acento', 'Mexican'); R = dict(zip(RANURAS, seis), es=h)
    lleno = '¡Quedé llenito!' if suma >= .995 else '¡Y ni así me lleno!'
    G = [('h1', 'uy', 'grito', 0, '¡Que no quepo! ¡Que no quepo!', 'screaming, panicking, falling'), ('h2', 'uy', 'nervioso', .5, 'Ah… pues sí quepo.', 'surprised, then relieved'),
         ('m1', 'es', 'risa', .08, f'¡{nombre(seis[0])} cabe! ¿Quién más?', 'laughing, excited'), ('a2', 'pt', 'feliz', .03, '¡Yo, yo, yo!', 'very excited, shouting'), ('a3', 'pt', 'miedo', .4, '¡Ay! ¡Mis pies, en el agua!', 'panicking'),
         ('a4', 'cu', 'decidido', 0, '¡Cuidado, que voy yo!', 'shouting, excited'), ('a5', 'uy', 'enfado', .12, '¡Ay! ¡Quita ese brazo!', 'angry, shouting'), ('b1', 'ch', 'enfado', .03, '¡Orden! ¡Todos en trocitos!', 'shouting, firm'),
         ('b2', 'cu', 'miedo', 0, '¿¡En qué!?', 'shocked, panicking'), ('c1', 'es', 'feliz', 1.35, '¡Ya van cuatro! ¿Y ese hueco?', 'excited, amused'), ('c2', 'be', 'pasota', .03, 'Permiso, permiso…', 'calm, polite'),
         ('c3', 'cr', 'feliz', .1, '¡Voy yo! ¡Que quepo!', 'cheerful, excited'), ('c4', 'es', 'risa', .5, f'¡Seis países! {lleno}', 'laughing, proud, excited'), ('d1', 'pt', 'duda', .03, '¿Y el Vaticano?', 'curious'),
         ('d2', 'es', 'chulo', .03, f'De esos, ¡{enletra(round(g_ / e_) * e_)}!', 'smug, then excited'), ('e1', preg, 'feliz', .22, '¿Y en mí? ¿Cuántos caben?', 'excited, cheerful')]
    guardar(J(N), {'titulo': f'¿CUÁNTOS PAÍSES CABEN EN {nom}?', '_fuentes': 'km² por comprobar en una fuente oficial: ' + ', '.join(f"{c} {P[c]['km2']}" for c in [h, *seis]) + f'. Suma {100 * suma:.2f} %',
      'msgs': [{'id': i, 'quien': s, 'cara': c, 'antes': a, 'texto': t, 'voz': f"[{e}, {ac(R.get(s, s))} accent, speaking Spanish] {t.replace('…', '...').replace('¡Todos en', '¡Todos, en')}", 'estab': 0.0 if i == 'h1' else .5, 'voz_de': voz(R.get(s, s))} for i, s, c, a, t, e in G]})
    Path(f'public/shorts/s{N}').mkdir(parents=True, exist_ok=True); provisional(N)
    print(f'✓ Short {N}: {nombre(h)}. Los seis suman el {100 * suma:.1f} % de su superficie' + ('' if .95 <= suma < .9999 else '  ⚠ tiene que quedar entre 95 y 99,99 %: cambia algún país'))
    print(f'  ficha: {J(N, "_cfg")}\n  guion: {J(N)}  (plantilla sosa: ponle bromas y muletillas de cada país)\nAhora: kit.py mapa {N}')

def enletra(n):
    u = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte'.split(); dec = {3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa'}
    def c(k):
        if k <= 20: return u[k]
        if k < 30: return 'veinti' + {2: 'dós', 3: 'trés', 6: 'séis'}.get(k - 20, u[k - 20])
        if k < 100: return dec[k // 10] + (f' y {u[k % 10]}' if k % 10 else '')
        return {1: 'ciento' if k % 100 else 'cien', 5: 'quinientos', 7: 'setecientos', 9: 'novecientos'}.get(k // 100, u[k // 100] + 'cientos') + (' ' + c(k % 100) if k % 100 else '')
    ap = lambda s: re.sub(r'veintiuno$', 'veintiún', re.sub(r'(^| )uno$', r'\1un', s))
    if n < 1000: return c(n)
    if n < 10 ** 6: return ('' if n < 2000 else ap(c(n // 1000)) + ' ') + 'mil' + (' ' + c(n % 1000) if n % 1000 else '')
    M, r = divmod(n, 10 ** 6); s = 'un millón' if M == 1 else ap(c(M)) + ' millones' if M < 1000 else f'{M} millones'
    return s + (' y medio' if r == 500000 else ' ' + enletra(r) if r else '')

def mapa(N):
    no_ejemplo(N); c = leer(J(N, '_cfg'))
    if c['tipo'] != 'cabe': return print('el agujero usa el mapa del mundo, que ya está hecho')
    P = paises(); suma = sum(P[k]['km2'] for k in c['seis']) / P[c['anfitrion']]['km2']
    if not .95 <= suma < .9999: fin(f"los seis suman el {100 * suma:.1f} % de {nombre(c['anfitrion'])}: tiene que ser entre 95 y 99,99 %. Busca otros con «kit.py combina {c['anfitrion']}», borra {J(N, '_cfg')} y vuelve a lanzar «nuevo»")
    Path('out').mkdir(exist_ok=True); Path('tmp').mkdir(exist_ok=True); x = c['mapa']; X0, X1, Y0, Y1 = x['rect']
    r = subprocess.run([sys.executable, 'herramientas/cabe_mundo.py', str(RAIZ), f's{N}', f'out/short{N}_vista.png'], capture_output=True, text=True, encoding='utf-8', env=entorno())
    if r.returncode: fin('la geometría ha fallado:\n' + r.stderr[-1200:])
    d = {m[0]: float(m[1]) for m in re.findall(r'^(\w\w) DENTRO ([\d.]+)', r.stdout, re.M)}; lib = int(re.findall(r'libres (-?\d+)', r.stdout)[0]); nb = dict(zip(RANURAS, c['seis'])); al = []
    print(f"  {nombre(nb['uy'])} cabe al {100 * d['uy']:.0f} % · {nombre(nb['pt'])} al {100 * d['pt']:.0f} % · {nombre(nb['cu'])} al {100 * d['cu']:.0f} % · piezas sin llenar: {lib}")
    if d['uy'] < .97: al.append(f"{nombre(nb['uy'])} no cabe entero y el vídeo dice que sí: cambia el primero de los seis (nunca se finge)")
    if d['pt'] > .97: al.append(f"{nombre(nb['pt'])} cabe entero y su frase dice que se moja: cambia la frase a3 o el país")
    for q, la, km, of in [(a, 0, float(b), float(e)) for a, b, e in re.findall(r'^(\w\w) .*km2 polígono (\d+) oficial (\d+)', r.stdout, re.M)]:
        if abs(km / of - 1) > .12: al.append(f"la silueta de «{nb.get(q, c['anfitrion'])}» mide {km:,.0f} km² y la cifra oficial es {of:,.0f}: revisa su ventana en datos/paises.json")
    for lo, la in c['escena']['BALLENAS'] + c['escena']['BARCOS']:
        if tierra(lo, la): al.append(f'un barco o ballena está en tierra ({lo}, {la})')
    xy = laea(*c['escena']['BR0'], *x['C'])
    if not (X0 < xy[0] < X1 and Y0 < xy[1] < Y1): al.append('el país que pregunta queda fuera del mapa: amplía «rect»')
    ppk = min(5400 / max(X1 - X0, Y1 - Y0), 5 * x['E']); py('herramientas/mapa_laea.py', 'datos/paises_mapa.json', f'public/shorts/s{N}', 'tmp', ppk, *x['C'], X0, X1, Y0, Y1); registrar()
    for a in al: print('  ⚠ ' + a)
    print(f'✓ mapa listo. Mira out/short{N}_vista.png: cada país tiene que reconocerse. Ahora: kit.py guion {N}')

# ---------- guion y voces ----------
def msgs(N): return leer(J(N))['msgs']
def wav(N, i): return Path(f'public/shorts/s{N}/{i}.wav')
def toma(N, i): return Path(f'voces_originales/s{N}/{i}.wav')
def grabada(N, m):
    f = toma(N, m['id']).with_suffix('.txt'); return toma(N, m['id']).exists() and f.exists() and f.read_text('utf-8') == m['voz']
def provisional(N):  # voces mudas con duración calculada, para ver el vídeo sin gastar
    dur = leer(J(N, '_dur')) if J(N, '_dur').exists() else {}; pal = leer(J(N, '_pal')) if J(N, '_pal').exists() else {}
    for m in msgs(N):
        i, n = m['id'], len(m['texto'].split(' '))
        if not toma(N, i).exists():
            d = max(.6, len(m['texto']) * .052 + .25); wav(N, i).parent.mkdir(parents=True, exist_ok=True)
            with wave.open(str(wav(N, i)), 'w') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100); w.writeframes(b'\0\0' * int(d * 44100))
            pal.pop(i, None)
        dur[i] = seg(wav(N, i))
        if len(pal.get(i, [])) != n: pal[i] = [round(k * dur[i] * .9 / n, 2) for k in range(n)]
    v = {m['id'] for m in msgs(N)}; guardar(J(N, '_dur'), {k: x for k, x in dur.items() if k in v}); guardar(J(N, '_pal'), {k: x for k, x in pal.items() if k in v})
def guion(N):
    G = msgs(N); t = leer(J(N, '_cfg'))['tipo']; mal = []; V = leer('herramientas/voces.json'); modelo = IDS if t == 'cabe' else [m['id'] for m in msgs(9)]
    if [m['id'] for m in G] != modelo: fin('las frases tienen que ser estas y en este orden: ' + ' '.join(modelo))
    for m in G:
        n = len(m['texto'].split(' '))
        if m['cara'] not in CARAS: mal.append(f"{m['id']}: la cara «{m['cara']}» no existe ({' '.join(CARAS)})")
        if m.get('voz_de', m['quien']) not in V: mal.append(f"{m['id']}: no hay voz «{m.get('voz_de', m['quien'])}» en herramientas/voces.json")
        if t == 'cabe' and n < MINIMO.get(m['id'], 1): mal.append(f"{m['id']}: necesita al menos {MINIMO[m['id']]} palabras (mueven la cámara)")
        if n > 9: mal.append(f"{m['id']}: {n} palabras; intenta que sean 7 como mucho")
        if re.search(r'\b[A-ZÁÉÍÓÚÑ]{3,}\b', re.sub(r'\[[^\]]*\]', '', m['voz'])): mal.append(f"{m['id']}: no pongas MAYÚSCULAS en «voz»: la deforman")
    if not N in EJEMPLOS: provisional(N); registrar()
    D = leer(J(N, '_dur')); T = sum(m['antes'] + D[m['id']] + .06 for m in G) - .06 + .5; mudas = [m['id'] for m in G if not toma(N, m['id']).exists()] if N not in EJEMPLOS else []
    for a in mal: print('  ⚠ ' + a)
    print(f"{'✓' if 28 <= T <= 32 else '·' if mudas else '⚠'} dura {T:.1f} s (objetivo 28-31)" + (f' · es un cálculo: {len(mudas)} frases sin grabar' if mudas else ''))
def voces(N, si=False, rehacer=()):
    no_ejemplo(N); G = msgs(N); V = leer('herramientas/voces.json'); raros = set(rehacer) - {m['id'] for m in G}
    if raros: fin(f'no existen esas frases: {" ".join(raros)}')
    falta = [m for m in G if m['id'] in rehacer or (not rehacer and not grabada(N, m))]
    print(f"{len(falta)} frases por grabar · {sum(len(m['voz']) for m in falta)} caracteres de tu cuenta de ElevenLabs")
    if not falta: provisional(N); return
    if not si: return print(f'Para grabarlas: kit.py voces {N} --si')
    if not clave(): fin('falta la clave de ElevenLabs. Mira referencias/instalacion.md (el vídeo se puede ver sin voces)')
    toma(N, 'x').parent.mkdir(parents=True, exist_ok=True)
    for k, m in enumerate(falta, 1):
        r = toma(N, m['id']); mp3 = r.with_suffix('.mp3'); c = {'text': m['voz'], 'model_id': 'eleven_v3', 'voice_settings': {'stability': m.get('estab', .5)}}
        rq = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[m.get('voz_de', m['quien'])]}?output_format=mp3_44100_128", data=json.dumps(c).encode(), headers={'xi-api-key': clave(), 'Content-Type': 'application/json'})
        try: mp3.write_bytes(urllib.request.urlopen(rq, timeout=180).read())
        except urllib.error.HTTPError as e: fin(f"ElevenLabs ha respondido {e.code} en {m['id']}: " + {401: 'la clave no vale', 402: 'esa voz necesita un plan de pago', 429: 'demasiadas peticiones, espera un minuto'}.get(e.code, e.read().decode('utf-8', 'replace')[:200]) + '. Lo ya grabado se conserva.')
        except urllib.error.URLError as e: fin(f'no hay conexión con ElevenLabs ({e.reason}). Lo ya grabado se conserva.')
        b = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-16:TP=-1.5'
        ff('-i', mp3, '-af', b, '-ar', 44100, '-ac', 1, r); mp3.unlink(); r.with_suffix('.txt').write_text(m['voz'], 'utf-8')
        ff('-i', r, '-af', 'silenceremove=stop_periods=-1:stop_duration=0.2:stop_threshold=-42dB:stop_silence=0.1,atempo=1.2305', '-ar', 44100, '-ac', 1, wav(N, m['id']))
        p = leer(J(N, '_pal')); p.pop(m['id'], None); guardar(J(N, '_pal'), p); print(f"  {k}/{len(falta)} · {m['id']}: {m['texto']}", flush=True)
    guion(N); print(f'✓ voces listas. Ahora: kit.py palabras {N}')
def palabras(N):
    no_ejemplo(N)
    try: from faster_whisper import WhisperModel
    except ImportError: fin('falta faster-whisper (opcional: sin él, los subtítulos van a ritmo fijo)')
    w = WhisperModel('small', device='cpu', compute_type='int8'); pal = leer(J(N, '_pal')); norm = lambda s: re.sub(r'[^a-záéíóúñü ]', '', re.sub(r'\[[^\]]*\]', '', s.lower())).split()
    for m in msgs(N):
        if not toma(N, m['id']).exists(): print(f"  {m['id']}: sin grabar"); continue
        n = len(m['texto'].split(' ')); sg = list(w.transcribe(str(wav(N, m['id'])), language='es', beam_size=1, word_timestamps=True)[0]); ws = [x.start for s in sg for x in (s.words or [])] or [0.0]
        r = ws[:n] if len(ws) >= n else [ws[min(len(ws) - 1, int(k * len(ws) / n))] for k in range(n)]; r[0] = 0.0; pal[m['id']] = [round(float(x), 2) for x in r]
        t = ' '.join(s.text for s in sg).strip(); q = difflib.SequenceMatcher(None, norm(m['voz']), norm(t)).ratio(); print(f"  {'⚠' if q < .6 else ' '} {m['id']}: se oye «{t[:80]}»")
    guardar(J(N, '_pal'), pal); print('✓ subtítulos sincronizados. Escucha las marcadas con ⚠ y usa «rehacer» si no se entienden')

# ---------- imagen ----------
def ligera(N):
    D = Path(f'tmp/public_s{N}'); shutil.rmtree(D, ignore_errors=True); (D / 'shorts').mkdir(parents=True); shutil.copytree(f'public/shorts/s{N}', D / f'shorts/s{N}'); shutil.copy2('public/shorts/mesa.jpg', D / 'shorts/mesa.jpg'); return D
def listo(N):
    if not Path('node_modules').exists(): fin('falta instalar el proyecto: npm ci')
    if N not in EJEMPLOS: provisional(N)
    registrar()
    if f'  {N}: ' not in Path('src/shorts/registro.ts').read_text('utf-8'): fin(f'falta el mapa: kit.py mapa {N}')
def total(N): D = leer(J(N, '_dur')); return sum(m['antes'] + D[m['id']] + .06 for m in msgs(N)) - .06 + .5
def fotos(N, ts=()):
    from PIL import Image, ImageDraw
    listo(N); T = total(N); ts = sorted({round(float(x), 2) for a in ts for x in a.split(',')}) or [round(T * k / 19.01, 1) for k in range(20)]
    S = Path(f'tmp/fotos_s{N}'); shutil.rmtree(S, ignore_errors=True); S.mkdir(parents=True); D = ligera(N)
    subprocess.run([prog('node'), 'herramientas/fotos.mjs', str(D), str(S), f'Short{N}:' + ','.join(map(str, ts))], check=True, env=entorno()); a = 300 if len(ts) > 8 else 400; b = a * 16 // 9; c = min(len(ts), 7 if len(ts) > 8 else 4)
    h = Image.new('RGB', (a * c, (b + 22) * math.ceil(len(ts) / c)), '#111'); d = ImageDraw.Draw(h)
    for k, t in enumerate(ts): x, y = k % c * a, k // c * (b + 22); h.paste(Image.open(S / f'{t}.jpeg').resize((a, b)), (x, y + 22)); d.text((x + 6, y + 5), f'{t} s', fill='#fff')
    Path('out').mkdir(exist_ok=True); h.save(f'out/short{N}_fotos.jpg', quality=88); print(f'✓ out/short{N}_fotos.jpg')
def video(N):
    import numpy as np
    listo(N); D = ligera(N); Path('out').mkdir(exist_ok=True); mudo, S = f'tmp/s{N}_mudo.mp4', f'out/short{N}.mp4'
    if N not in EJEMPLOS and any(not grabada(N, m) for m in msgs(N)): print('  ⚠ hay frases sin grabar o cambiadas: irán mudas o con el texto viejo')
    subprocess.run([prog('npx'), 'remotion', 'render', 'src/shorts/index.ts', f'Short{N}', mudo, f'--public-dir={D}', '--muted', '--crf=16', '--log=error'], check=True, env=entorno())
    py('herramientas/' + leer(J(N, '_cfg')).get('fx', 'audio_cabe.py'), RAIZ, SN=f's{N}', SOLO_FX='1'); py('herramientas/mezcla.py', RAIZ, mudo, S, CANCION, -17, 6, SN=f's{N}'); Path(mudo).unlink()
    j = json.loads(subprocess.run([prog('ffprobe'), '-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration', '-of', 'json', S], capture_output=True, text=True, encoding='utf-8', check=True).stdout); v = next(x for x in j['streams'] if x['codec_type'] == 'video'); s = float(j['format']['duration'])
    log = subprocess.run([prog('ffmpeg'), '-i', S, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8').stderr; I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1]); pk = re.findall(r'Peak:\s+(-?[\d.]+|-inf) dBFS', log)[-1]
    a = np.frombuffer(subprocess.run([prog('ffmpeg'), '-v', 'error', '-i', S, '-vf', 'scale=90:160,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout, np.uint8).reshape(-1, 160, 90).astype(float); d = np.abs(np.diff(a, axis=0)).mean((1, 2)); salto = [round(float(i + 1) / 30, 1) for i in np.argsort(-np.abs(np.diff(d)))[:4]]
    for ok, t in (((v['width'], v['height']) == (1080, 1920), f"{v['width']}×{v['height']}"), (28 <= s <= 32, f'{s:.1f} s (objetivo 28-31)'), (-17.5 < I < -13, f'volumen {I} LUFS (ideal −17 a −14; sin voces sale más bajo, es normal)'), (float(pk) < -.8, f'pico {pk} dB'), (a.mean((1, 2)).min() > 12, 'sin fotogramas negros')): print('  ' + ('✓ ' if ok else '⚠ ') + t)
    print(f'  · saltos de imagen más fuertes en {sorted(set(salto))} s: solo deben ser el choque y los trocitos')
    ff('-i', S, '-vf', 'fps=1,scale=200:-1,tile=11x3', '-frames:v', 1, f'out/short{N}_hoja.jpg'); ff('-t', 4, '-i', S, '-vf', 'fps=5,scale=200:-1,tile=10x2', '-frames:v', 1, f'out/short{N}_inicio.jpg')
    print(f'→ {S}. Mira out/short{N}_hoja.jpg y out/short{N}_inicio.jpg, y escucha el vídeo entero antes de subirlo.')

def antipoda(a):
    if len(a) < 3: fin('así: kit.py antipoda "Bogotá" 4.71 -74.07')
    for n, la, lo in zip(a[::3], a[1::3], a[2::3]):
        la, lo = -float(la), float(lo); lo = lo + 180 if lo <= 0 else lo - 180; print(f'{n} → lat {la:.2f} lon {lo:.2f}:', ', '.join(tierra(lo, la)) or 'MAR')
def comprobar():
    ok = True
    def ver(b, t, ay=''):
        nonlocal ok; ok &= b; print(('✓ ' if b else '✗ ') + t + ('' if b else f' → {ay}'))
    ver(sys.version_info >= (3, 9), f'Python {sys.version.split()[0]}', 'instala Python 3.9 o más')
    n = shutil.which('node'); v = subprocess.run([n, '-v'], capture_output=True, text=True, encoding='utf-8').stdout.strip() if n else ''
    ver(bool(v) and int(v[1:].split('.')[0]) >= 18, f'Node {v}', 'instala Node LTS desde nodejs.org')
    for p in ('ffmpeg', 'ffprobe'): ver(bool(shutil.which(p)), p, 'instala ffmpeg')
    ver(Path('node_modules/remotion').exists(), 'proyecto instalado', 'lanza: npm ci')
    for m, q in (('numpy', 1), ('PIL', 1), ('faster_whisper', 0)):
        try: __import__(m); print('✓ ' + m)
        except ImportError: ver(False, m, 'pip install numpy pillow') if q else print('· faster-whisper no está (opcional: sincroniza el texto con la voz)')
    print('✓ clave de ElevenLabs guardada' if clave() else '· sin clave de ElevenLabs (puedes probar el vídeo sin voces)')
    lib = shutil.disk_usage('.').free / 1e9; ver(lib > 4, f'{lib:.0f} GB libres', 'deja al menos 4 GB'); print('TODO LISTO' if ok else 'Falta lo marcado con ✗')

def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help', 'ayuda'): return print(__doc__)
    o, r = a[0], a[1:]
    if o == 'comprobar': return comprobar()
    if o == 'antipoda': return antipoda(r)
    if o == 'combina': return combina(r[0]) if r else fin('di el país: kit.py combina it')
    if not r or not r[0].isdigit(): fin('falta el número del Short. Ayuda: kit.py ayuda')
    N = int(r[0]); r = r[1:]
    if o != 'nuevo' and not J(N, '_cfg').exists(): fin(f'el Short {N} no existe. Créalo con «nuevo»')
    if o == 'nuevo': nuevo(N, r)
    elif o == 'mapa': mapa(N)
    elif o == 'guion': guion(N)
    elif o == 'voces': voces(N, '--si' in r)
    elif o == 'rehacer': voces(N, True, r) if r else fin('di qué frases: kit.py rehacer 1 h1 c3')
    elif o == 'palabras': palabras(N)
    elif o == 'fotos': fotos(N, r)
    elif o == 'video': video(N)
    else: fin(f'no conozco «{o}». Ayuda: kit.py ayuda')
if __name__ == '__main__':
    try: main()
    except subprocess.CalledProcessError as e: fin(f'ha fallado: {" ".join(map(str, e.cmd))[:200]}')
