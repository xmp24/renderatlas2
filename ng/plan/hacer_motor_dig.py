# convierte base_dig.tsx (Short 7 de Atlas) en el componente por datos DigGen.tsx
import re
s=open('/home/claude/ng117/plan/base_dig.tsx').read()
def sub(a,b,todo=False):
    global s
    assert a in s,a[:110]; s=s.replace(a,b) if todo else s.replace(a,b,1)
def corte(ini,fin,nuevo):
    global s
    i=s.index(ini);j=s.index(fin,i);s=s[:i]+nuevo+s[j:]
s=s[s.index('import React'):]
for l in ("import S9 from './s7.json';\n","import D9 from './s7_dur.json';\n","import P9 from './s7_pal.json';\n"): sub(l,'')
sub("import {INF, NPF, BDF, LKF, Turbante, Topi, Moai, Panda} from './extrasIN';\n","import {enBola, RB as RBN} from './CabeMundo';\n")
i=s.index('type Quien')
s=s[:i]+"// Motor «si cavas un agujero, ¿dónde sales?» por datos (ficha sN_cfg.json)\nexport const crearDig = (cfg: any, S9: any, D9: any, P9: any): {Comp: React.FC; DUR: number} => {\n"+s[i:]
corte("type Quien","const FPS","type Quien = string;\n")
s=s.replace('export const Vista','const Vista').replace('export const DURACION','const DURACION')
sub("export const Agujero7 = {Comp: Vista, DUR: DURACION};","return {Comp: Vista, DUR: DURACION};\n};")
# geografía
corte("const JA = G(","const DI = 0.34;","""const Q = cfg.O as [number, number][], Z = cfg.D as [number, number][], RP = cfg.R as [number, number][];
const JA = G(...Q[0]), EP = G(...Z[0]), CL = G(...Q[1]), CN = G(...Z[1]), KT = G(...Q[2]), AG = G(...Z[2]);
const RPOS: [number, number][] = RP.map((d, i) => [[EP, CN, AG][i][0] + d[0], [EP, CN, AG][i][1] + d[1]]), AU1 = RPOS[0], RB2 = RPOS[1], US2 = RPOS[2];
const KSA = EP, NZ = CN, MX = KT;
const MOF: Quien = cfg.mof, ESP: Quien = cfg.esp, MOF2: Quien = cfg.mof2, ESP3: Quien = cfg.esp3, RES: Quien[] = cfg.res, ANIM: string[] = cfg.anim;
const VIAJE: {p: Quien; de: [number, number]; a: [number, number]; i: number; o: number; mar?: boolean; hielo?: boolean}[] = [
  {p: cfg.trav[0], de: JA, a: EP, i: h2.t1 - 0.02, o: a2.t0 - 0.22, mar: cfg.mar[0], hielo: cfg.hielo?.[0]},
  {p: cfg.trav[1], de: CL, a: CN, i: b1.t1 + 0.02, o: b2.t0 - 0.42, mar: cfg.mar[1], hielo: cfg.hielo?.[1]},
  {p: cfg.trav[2], de: KT, a: AG, i: c1.t1 + 0.02, o: c2.t0 - 0.3, mar: cfg.mar[2], hielo: cfg.hielo?.[2]},
];
""")
sub("C(G(-62, 3), 0, 0, 0.55 + d * 0.015, 34, 0, 880)","C(G(...(cfg.ovw as [number, number])), 0, 0, cfg.ovz + d * 0.015, 34, 0, 880)")
sub("(CL[1] + CN[1]) / 2 + 60], 0, 0, 0.138 + d * 0.002, 14, 0, 900)","(CL[1] + CN[1]) / 2 + 60], 0, 0, cfg.genz + d * 0.002, 14, 0, 900)")
sub("C(CL, -120, -35, 1.85","C(CL, -90, -35, 1.85")
sub("f: () => C(NZ, 0, -20, 2.1, 44, 8)}","f: () => VIAJE[1].mar || cfg.isla?.[1] ? C(NZ, 20, -30, 1.5, 44, 6) : C(NZ, 0, -20, 1.9, 44, 8)}")
sub("f: (d) => C(NZ, -10, -24, 2.75 + d * 0.08, 42, 2 - d * 1.5)}","f: (d) => VIAJE[1].mar ? C(NZ, 45, -42, 1.8 + d * 0.06, 42, 2 - d * 1.5) : C(NZ, -35, -30, 2.15 + d * 0.08, 42, 2 - d * 1.5)}")
# banderas
corte("const IDF =","// vaca de la Pampa","const AQF = (R: number) => <g><rect x={-R} y={-R} width={2 * R} height={2 * R} fill=\"#3a7dce\" /><path d={`M${-R * 0.5},${-R * 0.1}Q${-R * 0.45},${-R * 0.5} ${-R * 0.1},${-R * 0.42}Q${R * 0.4},${-R * 0.55} ${R * 0.55},${-R * 0.1}Q${R * 0.62},${R * 0.35} ${R * 0.2},${R * 0.42}Q${-R * 0.05},${R * 0.5} ${-R * 0.12},${R * 0.22}Q${-R * 0.4},${R * 0.2} ${-R * 0.5},${-R * 0.1}Z`} fill=\"#fff\" /></g>;\n")
sub("{cn: CNF, nz: NZF, in: INF, np: NPF, bd: BDF, lk: LKF, au: AUF, bw: BWF, ru: RUF, id: IDF, my: MYF, ve: VEF}","{...(RBN as any), cn: CNF, nz: NZF, au: AUF, aq: AQF}")
sub("const FLG: Partial<Record<Quien, (R: number) => React.ReactNode>>","const FLG: Record<string, ((R: number) => React.ReactNode) | undefined>")
corte("const Gorro:","// ---------- taladro","const Gorro: React.FC<{p: Quien; R: number; t: number}> = ({p, R, t}) => FLG[p] ? null : <Accesorios p={p as Pais} R={R} t={t} />;\n\n")
# animales y objetos nuevos
sub("// montaña de los Andes","""const Pinguino: React.FC<{t: number; s: number; d?: number; k: number}> = ({t, s, d = 1, k}) => {const b = Math.abs(Math.sin(t * 5 + k * 1.7)) * 6, g = Math.sin(t * 5 + k * 1.7) * 7, a = Math.sin(t * (6 + (k % 3)) + k) * 16; return <g transform={`scale(${s * d} ${s}) translate(0 ${-b}) rotate(${g})`} stroke={O} strokeWidth={4} strokeLinejoin="round">
  <path d="M-16,0l-8,6h18zM16,0l-8,6h18z" fill="#ffb02e" /><ellipse cx={0} cy={-38} rx={25} ry={38} fill="#26262e" /><ellipse cx={2} cy={-30} rx={17} ry={28} fill="#fffdf6" strokeWidth={2} />
  <path d={`M-22,-54q-${14 + a * 0.4},14 -${10 + a * 0.6},34q8,-4 12,-16Z`} fill="#26262e" /><path d={`M22,-54q${14 + a * 0.4},14 ${10 + a * 0.6},34q-8,-4 -12,-16Z`} fill="#26262e" />
  <circle cx={0} cy={-76} r={19} fill="#26262e" /><ellipse cx={5} cy={-73} rx={12} ry={11} fill="#fffdf6" strokeWidth={0} /><path d="M10,-74l17,5l-16,5Z" fill="#ffb02e" strokeWidth={3} /><circle cx={6} cy={-79} r={3.6} fill={O} stroke="none" />{k % 2 === 0 && <path d="M-6,-93l-10,-7M-1,-95l-5,-11" stroke="#ffd84a" strokeWidth={5} strokeLinecap="round" />}</g>;};
const Toro: React.FC<{t: number; s: number; d?: number; k: number}> = ({t, s, d = 1, k}) => {const b = Math.abs(Math.sin(t * 3.4 + k * 1.3)) * 4, c = Math.sin(t * (3 + (k % 3)) + k) * 10, m = Math.sin(t * 5 + k) * 3; return <g transform={`scale(${s * d} ${s}) translate(0 ${-b})`} stroke={O} strokeWidth={4} strokeLinejoin="round">
  {[-26, -12, 14, 28].map((x, j) => <rect key={j} x={x - 6} y={-30} width={12} height={30} rx={4} fill="#3a2c28" />)}<path d={`M-42,-54q-16,${8 + c * 0.4} -12,${30 + c * 0.3}`} fill="none" strokeWidth={5} />
  <path d="M-44,-46q0,-24 34,-24q20,-14 42,0q12,10 6,30q-8,16 -40,16q-40,0 -42,-22Z" fill="#4a3832" /><rect x={34} y={-76 + m} width={34} height={34} rx={12} fill="#4a3832" /><rect x={46} y={-56 + m} width={26} height={17} rx={8} fill="#a98474" />
  <path d={`M38,${-74 + m}q-14,-4 -14,-18M62,${-74 + m}q14,-4 14,-18`} fill="none" stroke={O} strokeWidth={10} strokeLinecap="round" /><path d={`M38,${-74 + m}q-14,-4 -14,-18M62,${-74 + m}q14,-4 14,-18`} fill="none" stroke="#fff3d6" strokeWidth={5} strokeLinecap="round" /><circle cx={46} cy={-64 + m} r={3.8} fill="#fff" stroke="none" /><circle cx={60} cy={-64 + m} r={3.8} fill="#fff" stroke="none" /></g>;};
const Iceberg: React.FC<{t: number; s: number; k: number}> = ({t, s, k}) => <g transform={`scale(${s}) translate(0 ${Math.sin(t * 1.5 + k) * 5}) rotate(${Math.sin(t * 1.1 + k) * 3})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-80,0L-62,-52L-34,-44L-8,-104L26,-70L48,-84L82,0Z" fill="#f4fbff" /><path d="M-8,-104L26,-70L12,0H-20Z" fill="#cfe8f6" strokeWidth={0} /><path d="M48,-84L82,0H50Z" fill="#b4d8ee" strokeWidth={0} /><path d="M-94,4q24,-14 47,0t47,0t47,0t47,0" fill="none" stroke="#e6f7ff" strokeWidth={8} strokeLinecap="round" /></g>;
const Aleta: React.FC<{t: number; s: number; d?: number; k: number}> = ({t, s, d = 1, k}) => <g transform={`translate(${Math.sin(t * 1.1 + k * 2) * 60 * s * d} 0) scale(${s * d * (Math.cos(t * 1.1 + k * 2) > 0 ? 1 : -1)} ${s}) rotate(${Math.sin(t * 3 + k) * 5})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-34,0Q-12,-58 26,-66Q14,-30 34,0Z" fill="#6f7f8c" /><path d="M-52,4q20,-13 39,0t39,0t39,0" fill="none" stroke="#e6f7ff" strokeWidth={7} strokeLinecap="round" /></g>;
const Volcan: React.FC<{t: number; s: number}> = ({t, s}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={6} strokeLinejoin="round">{Array.from({length: 7}, (_, k) => {const f = (t * 0.7 + k / 7) % 1; return <circle key={k} cx={Math.sin(k * 2 + t) * 20 * f} cy={-150 - f * 130} r={16 + f * 30} fill="#8d8580" opacity={1 - f} stroke="none" />;})}<path d="M-150,0L-34,-148L34,-148L150,0Z" fill="#6b5a50" /><path d="M-34,-148L34,-148L46,-120L22,-128L8,-96L-10,-126L-44,-118Z" fill="#ff7a2b" /></g>;
// montaña de los Andes""")
# rebaños: tipos nuevos (también en el mar)
sub("(tipo === 'pino' || tipo === 'monte' ? FONDO : REBANO)","(tipo === 'pino' || tipo === 'monte' || tipo === 'iceberg' ? FONDO : tipo === 'aleta' ? REBANO.slice(0, 5) : REBANO)")
sub("g.y - (tipo === 'pino' || tipo === 'monte' ? 0","g.y - (['pino', 'monte', 'iceberg', 'aleta'].includes(tipo) ? 0")
sub("tipo === 'panda' ? <Panda t={t} s={g.e * 0.6 * e} d={d} k={k} />","tipo === 'pinguino' ? <Pinguino t={t} s={g.e * 0.58 * e} d={d} k={k} /> : tipo === 'toro' ? <Toro t={t} s={g.e * 0.55 * e} d={d} k={k} /> : tipo === 'iceberg' ? <Iceberg t={t} s={g.e * 0.62 * e} k={k} /> : tipo === 'aleta' ? <Aleta t={t} s={g.e * 0.7 * e} d={d} k={k} />")
sub("const su = t - rEnt, ll = ease(cl(su / 0.55)); if (su > 0)","animales(v.a, s, idx); if (v.hielo) nieve(v.a, 'nieve' + idx);\n      const su = t - rEnt, ll = ease(cl(su / 0.55)); if (su > 0)")
sub("if (ANIM[idx] === 'pino') nieve","if (ANIM[idx] === 'pino' || v.hielo) nieve")
# volcán en el segundo origen
sub("  destino(V2, 1,","  if (cfg.volcan && t > a3.t0 && t < V2.i + 0.6) {const g = pr(CL[0], CL[1] - 14, 0); if (g && dentro(g)) items.push({o: g.y - 300, n: <svg key=\"volcan\" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><g transform={`translate(${g.x} ${g.y})`}><Volcan t={t} s={g.e * 1.5} /></g></svg>});}\n  destino(V2, 1,")
# marcador, salpicados
corte("  const C3: [Quien","  return <div style={{position: 'absolute', left: 40, top: 120","  const C3: [Quien, Quien | 'mar', string][] = cfg.c3;\n")
sub("p={base(a)} relleno={FLG[a]}","p={base(a)} relleno={FLG[a]}");sub("<Bola t={t} x={60} y={62} R={50} relleno={FLG[b]}","<Bola t={t} x={60} y={62} R={50} p={base(b)} relleno={FLG[b]}")
corte("const SALPICA:","\nconst Vista","const HASTA = [b1.t0 + 0.6, W('b3', 2) + 0.9, e1.t0 + 0.25];\nconst SALPICA: [Quien, number, number, number][] = cfg.sal;\nconst SALN: string[] = cfg.saln;\n// silueta real del país, girada a su antípoda\nconst SOMBRA: string = ((cfg.sombra ?? []) as number[][][]).map((r) => 'M' + r.map(([lo, la]) => {const [x, y] = G(lo, la); return `${x.toFixed(0)},${y.toFixed(0)}`;}).join('L') + 'Z').join('');\n")
sub("poner(p, X, Y, 54, u2 < 1 ? 'grito' : 'nervioso'","poner(p, X, Y, 36, u2 < 1 ? 'grito' : 'nervioso'")
# imagen de mapa común + parches de detalle
sub("shorts/s7/region.jpg","shorts/region_dig.jpg")
sub("shorts/s7/${m.id}.wav","shorts/${cfg.SN}/${m.id}.wav",True)
i=s.index("<Img src={staticFile('shorts/region_dig.jpg')}");j=s.index('\n',i)
s=s[:j]+"\n        {((cfg.parches ?? []) as [string, number, number, number, number][]).map(([f, x, y, w, h]) => <Img key={f} src={staticFile('shorts/parches/' + f)} style={{position: 'absolute', left: x, top: y, width: w, height: h, maxWidth: 'none', WebkitMaskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)'}} />)}"+s[j:]
sub("top: 0, width: MW, height: MH, maxWidth: 'none'}} />","top: 0, width: MW, height: MH, maxWidth: 'none', WebkitMaskImage: 'linear-gradient(to bottom, transparent, #000 6%, #000 92%, transparent)'}} />")
sub("""          <rect x={-45} y={-45} width={MW + 90} height={MH + 90} fill="none" stroke="#8a6a3c" strokeWidth={12} />\n""","")
i=s.index("          <Ballena t={t + 2} x={AG[0] + 300}");j=s.index('        </svg>',i)
s=s[:i]+"""          {(cfg.hielos as [number, number][][]).map((r, k) => <path key={'hi' + k} d={'M' + r.map((q) => G(...q).map((z) => z.toFixed(0)).join(',')).join('L') + 'Z'} fill="#eef6fa" stroke="#b9d9ea" strokeWidth={9} strokeLinejoin="round" />)}
          {SOMBRA && t > d1.t0 - 0.35 && t < e1.t0 + 0.4 && <g opacity={suave((t - d1.t0 + 0.35) / 0.4)}><path d={SOMBRA} fill={cfg.colS} fillOpacity={0.5} stroke="#fff" strokeWidth={9 / Math.max(0.3, cfg.ovz)} strokeLinejoin="round" strokeDasharray={`${30 / cfg.ovz * 0.6} ${16 / cfg.ovz * 0.6}`} /></g>}
          {VIAJE.map((v, k) => v.mar && t > v.o - 0.3 && t < HASTA[k] && <g key={'mar' + k}>{ANIM[k] !== 'iceberg' && ANIM[k] !== 'aleta' && cfg.ballena[k] && <Ballena t={t + k} x={v.a[0] + cfg.ballena[k][0]} y={v.a[1] + cfg.ballena[k][1]} />}{cfg.barco[k] && <Barco t={t + k} x={v.a[0] + cfg.barco[k][0]} y={v.a[1] + cfg.barco[k][1]} />}</g>)}
          {(cfg.isla ?? []).map((v: number, k: number) => v && t > VIAJE[k].o - 0.4 ? <g key={'is' + k} transform={`translate(${VIAJE[k].a[0]} ${VIAJE[k].a[1]})`} strokeLinejoin="round">{[[1.16, '#8fd0dc', 0], [1.0, '#e9d7a0', 7], [0.88, '#7fae58', 0], [0.62, '#93c069', 0]].map(([q, col, sw], j) => <path key={j} d={'M' + Array.from({length: 40}, (_, a) => {const g = (a / 40) * Math.PI * 2, r = 1 + 0.1 * Math.sin(g * 3 + k * 2) + 0.07 * Math.sin(g * 5 + 1) + 0.03 * Math.sin(g * 11); return `${(Math.cos(g) * 158 * r * (q as number)).toFixed(1)},${(Math.sin(g) * 108 * r * (q as number) + 10).toFixed(1)}`;}).join('L') + 'Z'} fill={col as string} stroke={sw ? '#a5854c' : 'none'} strokeWidth={sw as number} />)}</g> : null)}
          {boquete(...JA, t < V1.i + 0.6 || fin ? 0.85 + 0.3 * cl(t / V1.i) * (fin ? 0 : 1) : 1, 1)}{t > a3.t0 && !cfg.volcan && boquete(...CL, 0.85, 7)}{t > b3.t0 && boquete(...KT, 0.85, 9)}
          {VIAJE.map((v, k) => v.mar ? t < HASTA[k] && <g key={'d' + k}>{t > v.o - 0.2 && remolino(...v.a, back((t - v.o) / 0.3) * 1.3, t, k * 2 + 2)}{remolino(...RPOS[k], cl((t - [a3, b2, c3][k].t0 + 0.5) / 0.3), t + k, k + 11)}</g> : t > v.o - 0.4 && <g key={'d' + k}>{boquete(...v.a, 0.68 * back((t - v.o + 0.02) / 0.25), k * 2 + 6)}</g>)}
"""+s[j:]
sub('[["BALI", Math','[[cfg.gen[0], Math');sub('["VENEZUELA", Math','[cfg.gen[1], Math')
sub("""IF YOU DIG FROM <span style={{color: '#e4233b'}}>INDONESIA</span>""","""IF YOU DIG FROM <span style={{color: cfg.tcol}}>{cfg.tnom}</span>""")
sub("fontFamily: 'Luckiest Guy', fontSize: 80, lineHeight: 1.05","fontFamily: 'Luckiest Guy', fontSize: cfg.tnom.length > 9 ? 66 : cfg.tnom.length > 8 ? 74 : 80, lineHeight: 1.05")
i=s.index("Most of Indonesia lands in<br />");j=s.index("</span></div>}",i)
s=s[:i]+"{(cfg.card as [string, number][][]).map((l, i) => <React.Fragment key={i}>{i > 0 && <br />}{l.map(([x, r], k) => <span key={k} style={{color: r ? '#d62f2a' : undefined}}>{x}</span>)}</React.Fragment>)}"+s[j:]
sub("top: 1120, textAlign: 'center', transform: `scale(${back((t - W('d1', 0)","top: 1130, textAlign: 'center', transform: `scale(${back((t - W('d1', 0)")
# placa de distancia a la tierra más cercana + estación espacial
sub("      <Subs t={t} />\n      {TS.map","""      {VIAJE.map((v, k) => {const d = cfg.dist?.[k]; if (!d) return null; const q0 = [a3, b3, c3][k].t0 - (k === 1 ? 0 : 0.05), q1 = k === 0 ? a3.t1 + 0.1 : k === 1 ? Math.min(b3.t1, W('b3', 2)) : d1.t0 - 0.3, e2 = back((t - (k === 1 ? b2.t0 + 0.25 : q0)) / 0.3) * (1 - suave((t - q1) / 0.2)); return e2 > 0 && t < q1 + 0.25 && <div key={'dist' + k} style={{position: 'absolute', left: 0, right: 0, top: 385, textAlign: 'center', transform: `scale(${e2})`}}><span style={{display: 'inline-block', background: '#ffd84a', border: `6px solid ${O}`, borderRadius: 24, padding: '8px 30px 10px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 38, lineHeight: 1.1, color: O, boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>{d[0]}<br /><span style={{fontSize: 66, color: '#d62f2a'}}>{d[1]}</span></span></div>;})}
      {cfg.iss && t > d1.t0 - 0.1 && t < e1.t0 + 0.1 && (() => {const u = (t - d1.t0 + 0.1) / (e1.t0 - d1.t0 + 0.2), x = mez(-160, 1240, u), y = 640 - Math.sin(Math.PI * u) * 130; return <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}><g transform={`translate(${x} ${y}) rotate(${-14 + 28 * u}) scale(1.5)`} stroke={O} strokeWidth={5} strokeLinejoin="round">{[-1, 1].map((l) => <g key={l}>{[0, 1].map((j) => <g key={j}><rect x={l > 0 ? 34 + j * 44 : -72 - j * 44} y={-52} width={38} height={104} fill="#2f5fae" />{[-26, 0, 26].map((q) => <line key={q} x1={l > 0 ? 34 + j * 44 : -72 - j * 44} x2={l > 0 ? 72 + j * 44 : -34 - j * 44} y1={q} y2={q} stroke="#9cc3ff" strokeWidth={3} />)}</g>)}</g>)}<rect x={-116} y={-7} width={232} height={14} fill="#c9d2da" /><rect x={-24} y={-40} width={48} height={80} rx={16} fill="#f4f6f8" /><circle cy={-12} r={9} fill="#7cc6ee" /><circle cy={14} r={9} fill="#7cc6ee" /></g></svg>;})()}
      <Subs t={t} />
      {TS.map""")
s=s.replace("(r[0] as Quien)","r[0]")
s=re.sub(r"const (estrella|CNF|NZF|AUF|BWF)\b",r"const \1",s)
s=re.sub(r"\n\s*\{TS\.map\(\(m\) => <Sequence key=\{m\.id\}.*?</Sequence>\)\}","",s)
open('/home/claude/ng117/sp/src/shorts/DigGen.tsx','w').write(s)
print(len(s))
