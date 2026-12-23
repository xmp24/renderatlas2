// Motor del Short «¿CUÁNTOS PAÍSES CABEN EN…?» (1080x1920). Los datos de cada Short salen de su ficha sN_cfg.json (ver CabeMundo.tsx)
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Pais} from '../flags';
import {O} from '../comun/ui';
import {Bola} from '../demos/comun';
import {Cara} from '../Ball';
import {Accesorios} from '../Accesorios';
export type Cfg = {SN: string; S: unknown; D: unknown; P: unknown; GEO: any; K: number; L0: number; L1: number; A0: number; A1: number; nombre: string; grad: string; CTR: Record<Id, [number, number]>; NOM: Record<Id, string>; LADO: Record<Id, string>; TEX: Record<Id, string>;
  SITIO: Record<Id, [number, number]>; MX0: [number, number]; BR0: [number, number]; preg: string; RB: Record<string, (R: number) => React.ReactNode>; BANDAS: Record<Id, [string, [number, string][]]>; DIB: (id: Id, caja: number[]) => [number[][], string][];
  MARES: [number, number, number, number][]; PUBLICO: [string, number, number, number][]; TAM: Record<Id, number>; BALLENAS: [number, number][]; BARCOS: [number, number][]; VAT: string; seco?: boolean; secoPt?: boolean; MX0A?: [number, number]; bola?: number; cerca?: number; titulo?: number; barra?: number};
type Id = 'uy' | 'pt' | 'cu' | 'ch' | 'be' | 'cr' | 'x1' | 'x2' | 'x3' | 'x4';
const merc = (a: number) => (Math.log(Math.tan(Math.PI / 4 + (a * Math.PI) / 360)) * 180) / Math.PI;
export const circ = (x: number, y: number, r: number, n = 24) => Array.from({length: n}, (_, k) => [x + r * Math.cos((k / n) * 2 * Math.PI), y + r * Math.sin((k / n) * 2 * Math.PI)]);
export const estre = (x: number, y: number, r: number, n = 5, q = 0.4) => Array.from({length: n * 2}, (_, k) => {const a = (k / n) * Math.PI - Math.PI / 2, d = k % 2 ? r * q : r; return [x + d * Math.cos(a), y + d * Math.sin(a)];});
// banderas de bolas que no están en flags.tsx (por código real)
const franjas = (cs: string[], v = false) => (R: number) => <g>{cs.map((c, k) => v ? <rect key={k} x={-R + (k * 2 * R) / cs.length} y={-R} width={(2 * R) / cs.length + 0.5} height={2 * R} fill={c} /> : <rect key={k} x={-R} y={-R + (k * 2 * R) / cs.length} width={2 * R} height={(2 * R) / cs.length + 0.5} fill={c} />)}</g>;
const RBC: Record<string, (R: number) => React.ReactNode> = {
  bo: franjas(['#d52b1e', '#f9e300', '#007934']),
  ie: franjas(['#169b62', '#fbfbf7', '#ff883e'], true),
  ad: (R) => <g>{franjas(['#10069f', '#fedd00', '#d50032'], true)(R)}<rect x={-R * 0.2} y={-R * 0.28} width={R * 0.4} height={R * 0.46} rx={R * 0.08} fill="#c7a03a" stroke="#8a6a1c" strokeWidth={R * 0.03} /></g>,
  do: (R) => <g><rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#002d62" /><rect x={0} y={-R} width={R} height={R} fill="#ce1126" /><rect x={-R} y={0} width={R} height={R} fill="#ce1126" /><rect x={-R * 0.13} y={-R} width={R * 0.26} height={2 * R} fill="#fff" /><rect x={-R} y={-R * 0.13} width={2 * R} height={R * 0.26} fill="#fff" /><circle r={R * 0.16} fill="#2b7a3d" stroke="#fff" strokeWidth={R * 0.03} /></g>,
  pt: (R) => <g><rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#dd2a35" /><rect x={-R} y={-R} width={0.8 * R} height={2 * R} fill="#0f8a4a" /><circle cx={-R * 0.2} cy={R * 0.45} r={R * 0.34} fill="#fcc82e" stroke="#a87a10" strokeWidth={R * 0.03} /><rect x={-R * 0.32} y={R * 0.3} width={R * 0.24} height={R * 0.3} fill="#dd2a35" stroke="#fff" strokeWidth={R * 0.035} /></g>,
  py: (R) => <g>{franjas(['#d52b1e', '#fbfbf7', '#0038a8'])(R)}<circle r={R * 0.16} fill="none" stroke="#2b7a3d" strokeWidth={R * 0.04} /></g>,
  ve: (R) => <g>{franjas(['#ffcc00', '#00247d', '#cf142b'])(R)}{Array.from({length: 8}, (_, k) => {const a = Math.PI * (0.15 + (k * 0.7) / 7); return <circle key={k} cx={-Math.cos(a) * R * 0.42} cy={R * 0.12 - Math.sin(a) * R * 0.3} r={R * 0.045} fill="#fff" />;})}</g>,
};
export function crear(cfg: Cfg) {
const S8 = cfg.S as {msgs: {id: string; quien: string; cara: string; antes: number; texto: string}[]}, D8 = cfg.D, P8 = cfg.P, GEO = cfg.GEO;
type Quien = string;
const FPS = 60;
type T = {id: string; quien: Quien; cara: Cara; texto: string; t0: number; t1: number};
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v: number) => 1 - Math.pow(1 - cl(v), 3);
const suave = (v: number) => {const x = cl(v); return x * x * (3 - 2 * x);};
const back = (v: number) => {const x = cl(v), c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);};
const mez = (a: number, b: number, u: number) => a + (b - a) * u;
const pulso = (t: number, t0: number, d = 0.35) => (t >= t0 && t < t0 + d ? Math.sin(((t - t0) / d) * Math.PI) : 0);
const rnd = (s: number) => {const x = Math.sin(s * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x);};
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');


const PAL = P8 as Record<string, number[]>;
const TS: T[] = (() => {
  let t = 0; const D = D8 as Record<string, number>;
  return S8.msgs.map((m) => {
    t += m.antes; const r = {id: m.id, quien: m.quien as Quien, cara: m.cara as Cara, texto: m.texto, t0: t, t1: t + D[m.id]}; t += D[m.id] + 0.06; return r;
  });
})();
const L = (id: string) => TS.find((m) => m.id === id)!;
const W = (id: string, n: number) => L(id).t0 + (PAL[id][n] ?? 0);
const FIN = TS[TS.length - 1].t1 + 0.5;
const DUR = Math.ceil(FIN * FPS);
const suave5 = (v: number) => {const x = cl(v); return x * x * x * (x * (6 * x - 15) + 10);};
const tramo = (t: number, [a, b]: [number, number]) => cl((t - a) / (b - a));

// ---------- mapa y piezas ----------
const K = cfg.K;
const wx = (lon: number) => (lon - cfg.L0) * K, wy = (lat: number) => (merc(cfg.A1) - merc(lat)) * K;
const MW = GEO.rect ? (GEO.rect[1] - GEO.rect[0]) * GEO.E : (cfg.L1 - cfg.L0) * K, MH = GEO.rect ? (GEO.rect[3] - GEO.rect[2]) * GEO.E : (merc(cfg.A1) - merc(cfg.A0)) * K;
// mapa de áreas reales (LAEA): GEO.rect en km, GEO.C = centro; si no, Mercator como siempre
const LA = GEO.rect as number[] | undefined;
const laea = (lo: number, la: number) => {const q = Math.PI / 180, l = (lo - GEO.C[0]) * q, f = la * q, f0 = GEO.C[1] * q, k = Math.sqrt(2 / Math.max(0.02, 1 + Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l))) * 6371;
  return {X: (k * Math.cos(f) * Math.sin(l) - LA![0]) * GEO.E, Y: (-k * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l)) - LA![2]) * GEO.E};};
const G = (lo: number, la: number) => (LA ? laea(lo, la) : {X: wx(lo), Y: wy(la)});
// países de fuera del mapa: esperan en mar abierto dentro del mapa, lejos de los bordes
const MARPT = ({s5: [563, 1620], s11: [1848, 2357], s15: [2056, 962], s19: [473, 2230], s21: [2700, 1900], s23: [520, 1923]} as Record<string, [number, number]>)[cfg.SN as string];
const CASA = (id: Id) => (id === 'pt' && MARPT ? {X: MARPT[0], Y: MARPT[1]} : LA ? {X: GEO.casa[id][0] as number, Y: GEO.casa[id][1] as number} : G(...cfg.CTR[id]));
type Pieza = {r: number[][][]; pos: number[]; cen: number[]; casa: number[]; band: [string, [number, string][]]; caja: number[]};
const PZ = GEO.p as unknown as Record<Id, Pieza>, TI = GEO.t as unknown as Record<Id, [number, number, number, number, string][]>, KM2 = GEO.km as Record<string, number>;
const [AX, AY] = GEO.anc, IDS: Id[] = (['uy', 'pt', 'cu', 'ch', 'be', 'cr', 'x1', 'x2', 'x3', 'x4'] as Id[]).filter((i) => PZ[i]), ULT: Id = IDS[IDS.length - 1], EXT = IDS.slice(6);
const CTR = cfg.CTR, NOM = cfg.NOM, LADO = cfg.LADO, TEX = cfg.TEX, REAL = GEO.real as Record<string, string>;
const [h1, h2, m1, a2, a3, a4, a5, b1, b2, c1, c2, c3, c4, d1, d2, e1] = ['h1', 'h2', 'm1', 'a2', 'a3', 'a4', 'a5', 'b1', 'b2', 'c1', 'c2', 'c3', 'c4', 'd1', 'd2', 'e1'].map(L);
// vuelo de la silueta y momento en que se trocea
const PUM = h1.t1 + 0.06; // Francia choca contra México
const IDA = {uy: [-2, -1], pt: [a2.t1 - 0.1, a3.t0 + 0.45], cu: [a3.t1 - 0.6, W('a4', 3) + 0.25], ch: [b1.t0 - 0.5, b1.t0 + 0.2], be: [c2.t0 - 0.35, c2.t0 + 0.6], cr: [c3.t0 - 0.2, c3.t0 + 0.7]} as Record<Id, [number, number]>;
EXT.forEach((id, k) => {IDA[id] = [c3.t0 + 0.12 + k * 0.12, c3.t0 + 0.92 + k * 0.12];});
const ROMPE = b2.t1 - 0.02;
const PTL = !!(GEO as any).lejos?.includes('pt'), VEPT = m1.t0; // 2º país con casa fuera del mapa: se ve flotando en el mar mientras habla

const CORTA = {uy: ROMPE, pt: ROMPE + 0.16, ch: ROMPE + 0.32, cu: ROMPE + 0.48, be: c2.t1 - 0.02, cr: c3.t0 + 0.95} as Record<Id, number>;
EXT.forEach((id, k) => {CORTA[id] = c3.t0 + 1.1 + k * 0.14;});
const DT = 0.55, ESP: Record<Id, number> = {uy: 0.36, pt: 0.36, ch: 0.36, cu: 0.36, be: 0.22, cr: 0.14, x1: 0.14, x2: 0.12, x3: 0.12, x4: 0.12};
const mundo = (t: number) => (t > FIN - 0.85 ? 0 : t); // al cerrar el bucle el mundo ya está como en el fotograma 0
const caida = (t: number) => 430 * (1 - Math.pow(cl((t + 0.25) / (PUM + 0.25)), 1.7)) + (t > PUM ? Math.abs(Math.sin((t - PUM) * 13)) * 34 * Math.exp(-(t - PUM) * 7) : 0);
const LLENO = (id: Id) => CORTA[id] + ESP[id] + DT;
const POS = {uy: PZ.uy.pos, pt: PZ.pt.pos, cu: PZ.cu.pos, ch: [PZ.ch.cen[0], PZ.ch.cen[1] - 40, 0], be: [PZ.be.cen[0] + 10, PZ.be.cen[1] - 10, 0], cr: [PZ.cr.cen[0] + 30, PZ.cr.cen[1] - 10, 0]} as Record<Id, number[]>;
EXT.forEach((id) => {POS[id] = [PZ[id].cen[0], PZ[id].cen[1] - 10, 0];});
const gira = (x: number, y: number, g: number) => {const a = (g * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c];};
const fuera = (id: Id, t: number) => suave5(tramo(t, IDA[id]));
const flota = (id: Id, t: number) => (id === 'ch' ? 70 : id === 'be' || id === 'cr' || id[0] === 'x' ? 40 : 0) * fuera(id, t);
const punto = (id: Id, hx: number, hy: number, lx: number, ly: number, t: number) => {const u = fuera(id, t), w = id === 'uy' && t < PUM ? Math.sin(t * 11) * 16 * (1 - cl(t / PUM) * 0.7) : 0, [a, b] = gira(lx, ly, POS[id][2] + w); return {X: mez(hx, POS[id][0] + a, u), Y: mez(hy, POS[id][1] + b, u), h: Math.sin(Math.PI * u) * 340 + flota(id, t) + (u > 0 ? 8 : 0) + (id === 'uy' ? caida(t) : 0)};};
const FX = (cfg as any).FINAL as {mar: string; mar2: string; titulo: string; img: string; img2: string; pie: string} | undefined;
const SITIO = cfg.SITIO; // dónde se sienta cada bola al final
const dBola = (id: Id, t0: number) => { const t = mundo(t0); // en casa -> encima de su silueta -> encima de sus trocitos
  const c = CASA(id), u = fuera(id, t), v = suave5((t - CORTA[id] - 0.15) / 0.8), [x, y] = [mez(c.X, POS[id][0], u), mez(c.Y, POS[id][1], u)];
  return {X: mez(x, AX + SITIO[id][0], v), Y: mez(y, AY + SITIO[id][1], v), h: mez(Math.sin(Math.PI * u) * 340 + flota(id, t) + (u > 0 ? 10 : 0) + (id === 'uy' ? caida(t) : 0), 0, v) + Math.sin(Math.PI * v) * 130, v, u};
};
const llena = (t: number) => IDS.map((id) => suave(tramo(t, [CORTA[id] + 0.25, LLENO(id)])));
const cuantos = (t: number) => Math.max(t > PUM ? 1 : 0, llena(t).filter((x) => x > 0.9).length);

// ---------- cámara: un solo vuelo continuo, sin cortes ----------
type Cam = {x: number; y: number; z: number; inc: number; rot: number; sy?: number};
const PERSP = 1700;
const entre = (a: Cam, b: Cam, u: number, dip = 0): Cam => ({x: mez(a.x, b.x, u), y: mez(a.y, b.y, u), z: a.z * Math.pow(b.z / a.z, u) * (1 - dip * Math.sin(Math.PI * u)), inc: mez(a.inc, b.inc, u), rot: mez(a.rot, b.rot, u), sy: mez(a.sy ?? 900, b.sy ?? 900, u)});
const C = (x: number, y: number, z: number, inc: number, rot: number, sy = 900): Cam => ({x, y, z: z * (1 + ((cfg.cerca ?? 1) - 1) * suave((z - 1.5) / 0.4)), inc, rot, sy}); // cerca: primeros planos más cerrados en países estrechos

const MX0 = cfg.MX0A ? {X: AX + cfg.MX0A[0], Y: AY + cfg.MX0A[1]} : G(...cfg.MX0), BR0 = G(...cfg.BR0), HC = [(PZ.be.cen[0] + PZ.cr.cen[0]) / 2, (PZ.be.cen[1] + PZ.cr.cen[1]) / 2];
const MEXI = (d: number) => C(AX + 28, AY + 25, 1.4 + d * 0.015, 30, 3 + d * 0.5, 890);
const ATL = (d: number) => C(CASA('pt').X + 20, CASA('pt').Y - 40, 1.75 + d * 0.1, 40, -8 + d * 3, 930);
type Seg = {a: number; d: number; dip?: number; f: (t: number, d: number) => Cam};
const LetrasES: React.FC = () => <span style={{position: 'relative', display: 'inline-block'}}>{cfg.nombre}
  <span style={{position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', WebkitTextStroke: '0px transparent', textShadow: 'none', background: cfg.grad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>{cfg.nombre}</span></span>;
const SEGS: Seg[] = [
  {a: PUM - 0.12, d: 0.42, f: (_, d) => C(POS.uy[0], POS.uy[1] - 40, 2.25 + d * 0.16, 40, 6 - d * 3, 930)},
  {a: m1.t0 - 0.15, d: 0.5, f: (_, d) => C(AX + 100, AY + 15, 1.5 + d * 0.06, 34, 4 + d * 2, 900)},
  {a: a2.t0 - 0.35, d: 0.5, f: (_, d) => ATL(d)},
  {a: IDA.pt[0] + 0.42, d: 0.6, f: (_, d) => MEXI(d)},
  {a: a3.t0 + 0.02, d: 0.45, f: (_, d) => C(POS.pt[0] - 5, POS.pt[1] + 10, 2.0 + d * 0.1, 38, 10 - d * 3, 930)},
  {a: a3.t1 - 0.55, d: 0.6, f: (_, d) => C(AX - 60, AY - 50, 1.24 + d * 0.05, 32, -3, 890)},
  {a: a5.t0 - 0.1, d: 0.4, f: (_, d) => C(mez(POS.uy[0], POS.cu[0], 0.4), mez(POS.uy[1], POS.cu[1], 0.4), 1.95 + d * 0.12, 38, -6 + d * 3, 930)},
  {a: b1.t0 - 0.4, d: 0.55, f: (_, d) => C(POS.ch[0], POS.ch[1] + 40, 1.3 + d * 0.06, 30, 4, 890)},
  {a: b2.t0 - 0.12, d: 0.32, f: (_, d) => C(POS.cu[0], POS.cu[1] - 20, 2.5 + d * 0.2, 36, -4, 930)},
  {a: ROMPE - 0.02, d: 0.6, f: (_, d) => MEXI(d * 0.6)},
  {a: W('c1', 3) - 0.2, d: 0.5, f: (_, d) => C(HC[0], HC[1] + 40, 1.72 + d * 0.1, 36, 6, 900)},
  {a: c2.t0 - 0.15, d: 0.55, f: (_, d) => C(PZ.be.cen[0], PZ.be.cen[1] - 10, 1.5 * cl(170 / Math.max(PZ.be.caja[3] - PZ.be.caja[1], (PZ.be.caja[2] - PZ.be.caja[0]) * 0.8), 0.74, 1) + d * 0.04, 32, 4, 890)},
  {a: c3.t0 - 0.1, d: 0.55, f: (_, d) => C(PZ.cr.cen[0], PZ.cr.cen[1] + 30, 1.55 + d * 0.06, 34, 7, 890)},
  {a: c4.t0 - 0.2, d: 0.55, f: (_, d) => MEXI(d)},
  {a: W('c4', 2) - 0.1, d: 0.45, f: (_, d) => C(MX0.X - 40, MX0.Y - 30, 2.0 + d * 0.1, 38, 4, 930)},
  {a: d1.t0 - 0.2, d: 0.45, f: (_, d) => C(AX + SITIO.pt[0] - 20, AY + SITIO.pt[1] - 20, 2.4 + d * 0.15, 38, 6, 900)},
  {a: d2.t0 - 0.12, d: 0.42, f: (_, d) => C(MX0.X - 25, MX0.Y - 45, 2.45 + d * 0.12, 40, 2, 930)},
  {a: e1.t0 - 0.5, d: 0.85, dip: 0.35, f: (_, d) => C(BR0.X, BR0.Y - 60, 1.6 + d * 0.15, 46, 0 + d * 4)},
  {a: FIN - 0.82, d: 0.8, dip: 0.2, f: () => INI(0)},
];
const INI = (t: number): Cam => {const u = cl(t / PUM), v = suave(u); const c0 = C(mez(POS.uy[0] + 10, AX + 10, v), mez(POS.uy[1] - 10, AY - 10, v), 1.42, mez(LA ? 40 : 46, 34, v), mez(-10, 4, v), mez(1640, 925, Math.pow(u, 1.25))); return {...c0, z: mez(1.95, 1.42, v)};};
const camCruda = (t: number): Cam => {let c = INI(t); for (const s of SEGS) if (t > s.a) c = entre(c, s.f(t, Math.min(t - s.a, 5)), suave5((t - s.a) / s.d), s.dip ?? 0); return c;};
const camDe = (t: number): Cam => { // media gaussiana: ningún tirón
  const r = {x: 0, y: 0, z: 0, inc: 0, rot: 0, sy: 0}; let n = 0;
  for (let k = -6; k <= 6; k++) {const c = camCruda(Math.max(0, t + k * 0.03)), w = Math.exp(-(k * k) / 14); n += w; r.x += c.x * w; r.y += c.y * w; r.z += Math.log(c.z) * w; r.inc += c.inc * w; r.rot += c.rot * w; r.sy += (c.sy ?? 900) * w;}
  return {x: r.x / n, y: r.y / n, z: Math.exp(r.z / n), inc: r.inc / n, rot: r.rot / n + Math.sin(t * 0.8) * 0.5, sy: r.sy / n};
};
const escZ = (z: number) => cl(Math.pow(0.95 / z, 0.75), 1, 2.1); // en los planos generales todo se dibuja más grande

const proyector = (c: Cam, tope = false) => {
  const r = (c.rot * Math.PI) / 180, i = (c.inc * Math.PI) / 180, cr = Math.cos(r), sr = Math.sin(r), ci = Math.cos(i), si = Math.sin(i);
  return (X: number, Y: number, h = 0) => {
    const dx = (X - c.x) * c.z, dy = (Y - c.y) * c.z, x = dx * cr - dy * sr, y = dx * sr + dy * cr, hh = h * c.z;
    const zc = y * si + hh * ci, den = tope ? Math.max(260, PERSP - zc) : PERSP - zc;
    if (den < 140) return null;
    const f = PERSP / den;
    return {x: 540 + x * f, y: (c.sy ?? 900) + (y * ci - hh * si) * f, e: f * c.z};
  };
};
type Proy = ReturnType<typeof proyector>;

const dentro = (p: {x: number; y: number} | null, m = 500) => !!p && p.x > -m && p.x < 1080 + m && p.y > -m && p.y < 1920 + m;
// ---------- subtítulos: pocas palabras, al ritmo de la voz ----------
const trozos = (m: T) => {
  const ws = m.texto.split(' '), r: number[][] = [[]];
  ws.forEach((w, i) => {
    const u = r[r.length - 1], n = u.reduce((a, k) => a + ws[k].length + 1, 0);
    if (u.length && (n + w.length > 19 || /[.?!…]$/.test(ws[i - 1]))) r.push([i]); else u.push(i);
  });
  return {ws, r};
};
const Subs: React.FC<{t: number}> = ({t}) => {
  const m = TS.find((q) => t >= q.t0 - 0.03 && t < q.t1 + 0.12);
  if (!m) return null;
  const {ws, r} = trozos(m), pal = PAL[m.id];
  let g = r[0]; for (const q of r) if (t >= m.t0 + (pal[q[0]] ?? 0) - 0.04) g = q;
  const e = back((t - m.t0 - (pal[g[0]] ?? 0) + 0.06) / 0.18);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1450, textAlign: 'center', transform: `scale(${0.82 + 0.18 * e})`, fontFamily: 'Rubik', fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: '#fff', WebkitTextStroke: '16px #1d1410', paintOrder: 'stroke fill', textShadow: '0 8px 18px rgba(0,0,0,.35)'}}>
      {g.map((i) => {
        const tw = m.t0 + (pal[i] ?? 0), act = t >= tw - 0.04 && t < m.t0 + (pal[i + 1] ?? m.t1 - m.t0 + 0.1);
        return <span key={i} style={{display: 'inline-block', margin: '0 .13em', color: act ? '#ffd84a' : '#fff', transform: `translateY(${-pulso(t, tw, 0.2) * 9}px)`}}>{ws[i]}</span>;
      })}
    </div>
  );
};

// etiqueta de cartón atada a la punta del río
const Etiqueta: React.FC<{x: number; y: number; n: string; km: string; color: string; e: number; s: number; rot: number}> = ({x, y, n, km, color, e, s, rot}) => (
  <div style={{position: 'absolute', left: cl(x, km.length > 11 ? 240 : 195, km.length > 11 ? 840 : 885), top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s * e})`, background: '#fff6df', border: `6px solid ${O}`, borderRadius: 16, padding: '10px 24px 6px', textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>
    <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 32, color, letterSpacing: 1}}>{n}</div>
    <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 56, lineHeight: 1, color: O}}>{km}</div>
  </div>
);
const Barco: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2) * 6}) rotate(${Math.sin(t * 1.8) * 5})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-58,0 L58,0 L38,34 L-40,34 Z" fill="#a9653a" /><line x1={0} x2={0} y1={0} y2={-96} /><path d="M6,-92 Q62,-50 6,-12 Z" fill="#fff6df" /><path d="M-6,-80 Q-46,-44 -6,-12 Z" fill="#e4573d" /></g>
);
const Ballena: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 1.6) * 9}) rotate(${Math.sin(t * 1.2) * 4})`} stroke={O} strokeWidth={6} strokeLinejoin="round">
    {Array.from({length: 7}, (_, k) => {const f = (t * 0.9 + k / 7) % 1; return <circle key={k} cx={-30 + (k - 3) * 13 * f} cy={-62 - Math.sin(f * Math.PI) * 66} r={8 * (1 - f * 0.5)} fill="#e8f8ff" stroke="none" />;})}
    <path d="M-110,0 Q-100,-64 -20,-62 Q60,-58 92,-8 L128,-46 L134,-6 L164,10 L104,22 Q60,48 -20,46 Q-100,44 -110,0 Z" fill="#4d7fb5" /><path d="M-106,10 Q-60,30 10,26 Q-20,46 -50,44 Q-96,36 -106,10 Z" fill="#dcebf7" strokeWidth={3} /><circle cx={-66} cy={-10} r={7} fill={O} stroke="none" />
  </g>
);

const prLejos = (c: Cam) => {const b = proyector(c, true); return (X: number, Y: number, h = 0) => b(X, Y, h)!;};
const RB = {...RBC, ...cfg.RB} as Record<string, (R: number) => React.ReactNode>;

// silueta con su bandera, como cartón grueso
const Silueta: React.FC<{id: Id; t: number; pr: ReturnType<typeof prLejos>}> = ({id, t, pr}) => {
  const z = PZ[id], op = suave((t - (id === 'pt' && PTL ? VEPT : IDA[id][0])) / 0.2) * (1 - suave((t - CORTA[id]) / 0.12)); if (op <= 0) return null;
  const tiembla = t > CORTA[id] - 0.45 ? Math.sin(t * 70) * 5 : 0;
  const P = z.r.map((r) => r.map((q) => punto(id, q[0] + (id === 'pt' && MARPT ? MARPT[0] - GEO.casa.pt[0] : 0), q[1] + (id === 'pt' && MARPT ? MARPT[1] - GEO.casa.pt[1] : 0), q[2], q[3], t)));
  const cam = (dh: number, f = 1, dx = 0) => P.map((r) => 'M' + r.map((p) => {const q = pr(p.X + dx * p.h, p.Y + dx * p.h, p.h * f + dh); return `${(q.x + tiembla).toFixed(1)},${q.y.toFixed(1)}`;}).join('L') + 'Z').join('');
  const [x0, y0, x1, y1] = z.caja, [eje, bs] = BANDAS[id], S = bs.reduce((a, b) => a + b[0], 0), c = CASA(id), f = LA ? 1 : Math.cos((40 * Math.PI) / 180) / Math.cos((CTR[id][1] * Math.PI) / 180);
  const esq = (lx: number, ly: number) => {const [gx, gy] = LA ? gira(lx, ly, GEO.conv[id]) : [lx * f, ly * f], p = punto(id, c.X + gx, c.Y + gy, lx, ly, t), q = pr(p.X, p.Y, p.h + 16); return `${(q.x + tiembla).toFixed(1)},${q.y.toFixed(1)}`;};
  let ac = 0; const cara = cam(16), k = `sil-${id}`;
  return <g opacity={op} strokeLinejoin="round">
    <path d={cam(0, 0, 0.3)} fill="#1a1208" opacity={0.28} />
    <path d={cam(0)} fill={LADO[id]} stroke={O} strokeWidth={9} /><path d={cam(8)} fill={LADO[id]} />
    <clipPath id={k}><path d={cara} /></clipPath>
    <g clipPath={`url(#${k})`}>{bs.map(([n, col], i) => {
      const a = ac / S, b = (ac + n) / S; ac += n; const A = i === 0 ? -0.3 : a, B = i === bs.length - 1 ? 1.3 : b + 0.004, w = x1 - x0, h = y1 - y0;
      const p = eje === 'u' ? [[x0 + A * w, y0 - h * 0.3], [x0 + B * w, y0 - h * 0.3], [x0 + B * w, y1 + h * 0.3], [x0 + A * w, y1 + h * 0.3]] : [[x0 - w * 0.3, y0 + A * h], [x1 + w * 0.3, y0 + A * h], [x1 + w * 0.3, y0 + B * h], [x0 - w * 0.3, y0 + B * h]];
      return <polygon key={i} points={p.map((q) => esq(q[0], q[1])).join(' ')} fill={col} />;
    })}{DIB(id).map(([p, col], i) => <polygon key={'d' + i} points={p.map((q) => esq(q[0], q[1])).join(' ')} fill={col} />)}</g>
    <path d={cara} fill="none" stroke="#fffaf0" strokeWidth={5} />
  </g>;
};

// mosaico
const BANDAS = cfg.BANDAS;
const DIB = (id: Id): [number[][], string][] => cfg.DIB(id, PZ[id].caja);
const s3 = Math.sqrt(3) / 2, HEX = [[0, -1], [s3, -0.5], [s3, 0.5], [0, 1], [-s3, 0.5], [-s3, -0.5]];
const hexEn = (X: number, Y: number, r: number) => 'M' + HEX.map(([a, b]) => `${(X + a * r).toFixed(1)},${(Y + b * r).toFixed(1)}`).join('L') + 'Z';
const R0 = GEO.s;
const TODOS = IDS.flatMap((id) => TI[id].map((q, i) => ({id, i, n: TI[id].length, q, t0: CORTA[id] + ESP[id] * (0.75 * rnd(i * 3 + id.charCodeAt(0)) + 0.25 * cl((AY + 500 - q[3]) / 900)), d: hexEn(q[2], q[3], R0 * 0.965)})));
const VACIO = [...TODOS.map((x) => [x.q[2], x.q[3]]), ...(GEO.libre as number[][])].map(([x, y]) => hexEn(x, y, R0)).join('');
const HUECO = [...TODOS.filter((x) => x.id === 'be' || x.id === 'cr' || x.id[0] === 'x').map((x) => [x.q[2], x.q[3]]), ...(GEO.libre as number[][])].map(([x, y]) => hexEn(x, y, R0)).join('');
const MXD = (GEO.es as number[][][]).map((r) => 'M' + r.map((q) => q.join(',')).join('L') + 'Z').join('');
const CASAS = Object.fromEntries(IDS.map((i) => [i, PZ[i].r.map((r) => 'M' + r.map((q) => `${q[0]},${q[1]}`).join('L') + 'Z').join('')])) as Record<Id, string>;
const Bandeja: React.FC<{t: number}> = ({t}) => {
  const e = 1, brilla = t < PUM ? 0.8 : 1 - suave((t - PUM) / 0.4), p = 0.5 + 0.5 * Math.sin(t * 9);
  return <g strokeLinejoin="round">
    {brilla > 0 && <g opacity={brilla}><path d={MXD} fill="none" stroke="#ffd84a" strokeWidth={20 + 8 * p} strokeOpacity={0.45} /></g>}
    {e > 0 && <g opacity={e}>
      <path d={MXD} fill="#1a1208" opacity={0.35} transform="translate(22 30)" /><path d={MXD} fill="#8f1414" stroke={O} strokeWidth={12} transform="translate(5 12)" />
      <path d={MXD} fill="#f7ecd0" stroke="#d42a2a" strokeWidth={10} />
      <clipPath id="mxc"><path d={MXD} /></clipPath>
      <g clipPath="url(#mxc)"><path d={VACIO} fill="none" stroke="#cdb98a" strokeWidth={1.6} />
        {t > c1.t0 && t < c3.t1 && <path d={HUECO} fill="#ffd84a" opacity={suave((t - W('c1', 3) + 0.25) / 0.2) * (1 - suave((t - CORTA.be) / 0.3)) * (0.45 + 0.35 * Math.sin(t * 9))} />}
        {TODOS.map((x) => {const v = t - x.t0 - DT; if (v < 0) return null; const b = 1 - cl(v / 0.35); return <g key={x.id + x.i}><path d={x.d} fill={x.q[4]} stroke="#1d1410" strokeOpacity={0.28} strokeWidth={1.8} />{rnd(x.i + 7) > 0.5 && <path d={x.d} fill={rnd(x.i) > 0.5 ? '#fff' : '#000'} opacity={0.07} />}{b > 0 && <path d={x.d} fill="#fff" opacity={b * 0.75} />}</g>;})}
      </g>
      <path d={MXD} fill="none" stroke="#fff" strokeWidth={5} />
    </g>}
  </g>;
};
const Trozos: React.FC<{t: number; pr: ReturnType<typeof prLejos>; c: Cam}> = ({t, pr}) => <g strokeLinejoin="round">{TODOS.map((x) => {
  const u = (t - x.t0) / DT; if (t < CORTA[x.id] || u >= 1) return null;
  const e = suave(u), [a, b] = gira(x.q[0], x.q[1], POS[x.id][2]), X0 = POS[x.id][0] + a, Y0 = POS[x.id][1] + b, hh = flota(x.id, CORTA[x.id]) + 24, h = mez(hh, 0, e) + Math.sin(Math.PI * cl(u)) * (110 + 170 * rnd(x.i + 31));
  const X = mez(X0, x.q[2], e), Y = mez(Y0, x.q[3], e), g = (rnd(x.i + 5) - 0.5) * 5 * Math.sin(Math.PI * cl(u)), cg = Math.cos(g), sg = Math.sin(g);
  const pts = HEX.map(([p, q]) => {const m = pr(X + (p * cg - q * sg) * R0, Y + (p * sg + q * cg) * R0, h); return `${m.x.toFixed(1)},${m.y.toFixed(1)}`;}).join(' ');
  return <polygon key={x.id + x.i} points={pts} fill={x.q[4]} stroke={O} strokeOpacity={0.55} strokeWidth={2} />;
})}</g>;

// marcador fijo: barra de México que se llena
const Barra: React.FC<{t: number}> = ({t}) => {
  const e = ease((t - h2.t1 + 0.15) / 0.35) * (1 - suave((t - e1.t0 + 0.4) / 0.3)); if (e <= 0) return null;
  const f = llena(t).map((v, i) => (IDS[i] === 'uy' ? Math.max(v, suave((t - h2.t1) / 0.5)) : v)), pc = f.reduce((a, v, i) => a + (v * KM2[IDS[i]]) / KM2.es, 0) * 100, n = cuantos(t), salta = IDS.reduce((a, id) => a + pulso(t, id === 'uy' ? h2.t1 + 0.2 : LLENO(id) - 0.1, 0.35), 0);
  return <div style={{position: 'absolute', left: 40, top: 104, width: 1000, height: 250, opacity: e, transform: `translateY(${(1 - e) * -60}px)`, background: 'rgba(255,247,226,.96)', border: `6px solid ${O}`, borderRadius: 28, boxShadow: '0 12px 24px rgba(0,0,0,.35)', fontFamily: 'Rubik', fontWeight: 900, color: O}}>
    <div style={{position: 'absolute', left: 30, top: cfg.barra ? 26 : 18, fontSize: cfg.barra ?? 46, whiteSpace: 'nowrap'}}>{cfg.nombre} <span style={{fontSize: cfg.barra ? 30 : 34, color: '#b3201f'}}>{miles(KM2.es)} km²</span></div>
    <div style={{position: 'absolute', right: 30, top: 6, fontSize: 74, lineHeight: 1, color: '#d62f2a', transform: `scale(${1 + salta * 0.16})`, transformOrigin: '100% 50%', fontVariantNumeric: 'tabular-nums'}}>{LA && pc < 99.9 ? Math.min(99, Math.round(pc)) : Math.round(pc)} %</div>
    <div style={{position: 'absolute', left: 30, top: 92, width: 928, height: 66, borderRadius: 18, overflow: 'hidden', background: '#e6d7ae', boxShadow: `0 0 0 5px ${O}`, display: 'flex'}}>
      {IDS.map((id, i) => {const bs = BANDAS[id][1], S = bs.reduce((a, b) => a + b[0], 0); let a = 0; const g = bs.map(([m, c]) => {const s = `${c} ${(a / S) * 100}% ${((a + m) / S) * 100}%`; a += m; return s;}).join(','); return f[i] > 0 && <div key={id} style={{width: ((f[i] * KM2[id]) / KM2.es) * 928, height: 66, background: `linear-gradient(${BANDAS[id][0] === 'u' ? '90deg' : '180deg'},${g})`, boxShadow: `inset -3px 0 0 ${O}`}} />;})}
    </div>
    <div style={{position: 'absolute', left: 30, top: 174, fontSize: 44}}>COUNTRIES IN:</div>
    <div style={{position: 'absolute', left: 420, top: 166, fontSize: 60, lineHeight: 1, color: '#b3201f', transform: `scale(${1 + salta * 0.3})`}}>{n}</div>
    {IDS.map((id, i) => {const v = id === 'uy' ? t - h2.t1 - 0.1 : t - LLENO(id) + 0.2; return v > 0 && <div key={id} style={{position: 'absolute', left: 488 + i * Math.min(78, 474 / IDS.length), top: 168, width: 64, height: 64, transform: `scale(${back(v / 0.35) * Math.min(1, 6.6 / IDS.length)})`}}><Bola t={t} x={32} y={32} R={25} p={RB[REAL[id]] ? 'es' : (REAL[id] as Pais)} relleno={RB[REAL[id]]} cara="feliz" semilla={i} /></div>;})}
  </div>;
};

const MARES = cfg.MARES;
const OLAS: [number, number, number][] = Array.from({length: 130}, (_, k) => {const [a, b, c, d] = MARES[k % MARES.length], g = G(a + rnd(k) * (b - a), c + rnd(k + 200) * (d - c)); return [g.X, g.Y, 0.5 + rnd(k + 400) * 0.6];});
const PUBLICO = cfg.PUBLICO;
const MALLA = LA ? [...Array.from({length: 36}, (_, k) => Array.from({length: 33}, (_, j) => [k * 10 - 180, -80 + j * 5])), ...Array.from({length: 17}, (_, k) => Array.from({length: 73}, (_, j) => [-180 + j * 5, -80 + k * 10]))].map((ps) => {let a = '', an = false; for (const [lo, la] of ps) {const g = G(lo, la), ok = g.X > -60 && g.X < MW + 60 && g.Y > -60 && g.Y < MH + 60; if (ok) a += `${an ? 'L' : 'M'}${g.X.toFixed(0)},${g.Y.toFixed(0)}`; an = ok;} return a;}).filter(Boolean) : [];

const Comp: React.FC = () => {
  const t = useCurrentFrame() / FPS, c = camDe(t), pr = proyector(c);
  const tm = mundo(t);
  const HITS: [number, number][] = [[PUM, 26], [IDA.pt[1], 15], [IDA.cu[1], 17], [ROMPE, 20], [LLENO(ULT), 12]];
  const golpe = HITS.reduce((a, [q, f]) => a + (t > q ? Math.exp(-(t - q) * 9) * Math.sin((t - q) * 52) * f : 0), 0), zum = 1 + HITS.reduce((a, [q, f]) => a + (t > q ? Math.exp(-(t - q) * 8) * f * 0.0028 : 0), 0);
  const hab = TS.find((m) => t >= m.t0 && t <= m.t1);
  const boca = cl(0.4 + 0.35 * Math.sin(t * 23) + 0.25 * Math.sin(t * 37 + 1), 0.06);
  const esc = escZ(c.z);
  const lejos = 1 + 0.45 * (1 - suave((c.z - 0.33) / 0.45)); // en el plano general, los protagonistas más grandes
  const items: {o: number; n: React.ReactNode}[] = [];
  const poner = (p: Quien, g0: {X: number; Y: number; h?: number}, r: number, cara: Cara, o: {rot?: number; mirar?: number; salto?: number; agua?: boolean; extra?: (R: number) => React.ReactNode; z?: number; pais?: string; espera?: boolean} = {}) => {
    const rp = o.pais ?? REAL[p] ?? p;
    const {X, Y} = g0, h = g0.h ?? 0, g = pr(X, Y, 0), q = pr(X, Y, h); if (!g || !q || !dentro(q, 420)) return;
    const banda = o.espera ? cl(Math.max(Math.abs(q.x - 540) / 90 - 5.2, Math.abs(q.y - 1490) / 60 - 2.6)) : 1; if (banda <= 0.02) return;
    const R = r * q.e * esc * suave(banda), habla = hab?.quien === p, paso = o.salto ? Math.abs(Math.sin(t * 8)) * R * 0.22 * o.salto : 0, som = Math.max(0.3, 1 - h / 700);
    items.push({o: g.y + (o.z ?? 0), n: <React.Fragment key={p}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><ellipse cx={g.x} cy={g.y} rx={R * 0.95 * som} ry={R * 0.35 * som} fill="#1a1208" opacity={0.34} /></svg>
      <Bola t={t} x={q.x} y={q.y - R * 0.92 - paso} R={R} p={RB[rp] ? 'es' : (rp as Pais)} relleno={RB[rp]} cara={cara} habla={habla} boca={habla ? boca : 0} mirar={o.mirar ?? Math.sin(t * 1.4 + X) * 0.4} semilla={p.charCodeAt(0) % 7} rot={o.rot ?? Math.sin(t * 2.2 + X * 0.01) * 2.5} sudor={cara === 'nervioso' || cara === 'miedo' ? 1 : 0} manos={h > 60 ? 1.1 : habla ? 0.75 : 0.35} delante={(rr) => <>
        {!RB[rp] && <Accesorios p={rp as Pais} R={rr} t={t} />}
        {o.agua && <g><ellipse cy={rr * 0.74} rx={rr * 1.2} ry={rr * 0.34} fill="none" stroke={O} strokeWidth={rr * 0.34} /><ellipse cy={rr * 0.74} rx={rr * 1.2} ry={rr * 0.34} fill="none" stroke="#fff" strokeWidth={rr * 0.25} /><ellipse cy={rr * 0.74} rx={rr * 1.2} ry={rr * 0.34} fill="none" stroke="#e0242c" strokeWidth={rr * 0.25} strokeDasharray={`${rr * 0.5} ${rr * 0.5}`} /></g>}
        {o.extra?.(rr)}
      </>} />
    </React.Fragment>});
  };
  PUBLICO.forEach(([p, lo, la, r], i) => {const g = G(lo, la); poner('pub' + p, g, r, t > PUM - 0.5 && t < m1.t0 ? 'grito' : (['neutral', 'feliz', 'duda'] as Cara[])[(i + Math.floor(t / 2.3)) % 3], {mirar: cl((AX - g.X) / 500, -1, 1), pais: p, espera: true});});
  if (t > e1.t0 - 0.75 && t < FIN - 0.1) poner(cfg.preg, BR0, 92 * back((t - e1.t0 + 0.75) / 0.4) * (1 - suave((t - FIN + 0.42) / 0.3)), t < e1.t0 - 0.1 ? 'neutral' : 'feliz', {salto: t > e1.t0 ? 1 : 0, pais: cfg.preg});
  poner('es', MX0, (62) * lejos, tm < PUM - 0.1 ? 'grito' : t < m1.t0 - 0.1 ? 'duda' : t < a2.t0 ? 'risa' : t < b1.t0 ? 'feliz' : t < ROMPE ? 'duda' : t < c4.t0 - 0.1 ? 'feliz' : t < d1.t0 ? 'risa' : 'chulo', {agua: !cfg.seco, salto: (t > m1.t0 && t < m1.t1) || (t > c1.t0 && t < c1.t1) || (t > c4.t0 && t < c4.t1) ? 1.2 : 0, mirar: t < m1.t0 ? -1 : undefined});
  const caras: Record<Id, Cara> = {
    uy: tm < PUM + 0.1 ? 'grito' : t < m1.t0 ? 'nervioso' : t < a3.t0 ? 'pasota' : t < IDA.cu[1] ? 'duda' : t < ROMPE ? 'enfado' : t < c1.t0 ? 'grito' : 'pasota',
    pt: t < IDA.pt[0] ? 'feliz' : t < IDA.pt[1] ? 'risa' : t < a3.t1 + 0.1 ? 'grito' : t < ROMPE ? 'nervioso' : t < c1.t0 ? 'grito' : t < d1.t0 ? 'feliz' : t < d2.t0 ? 'duda' : 'triste',
    cu: t < IDA.cu[0] ? 'neutral' : t < IDA.cu[1] ? 'decidido' : t < b1.t0 ? 'feliz' : t < b2.t0 ? 'duda' : t < c1.t0 ? 'miedo' : 'neutral',
    ch: t < b1.t0 - 0.6 ? 'neutral' : t < b1.t1 ? 'enfado' : t < c1.t0 ? 'decidido' : 'feliz',
    be: t < c2.t0 - 0.2 ? 'neutral' : 'pasota', cr: t < c3.t0 - 0.3 ? 'neutral' : 'feliz'};
  IDS.forEach((id) => {if ((id === 'cr' || id[0] === 'x') && tm < m1.t0) return; const g = dBola(id, t); const ptv = id === 'pt' && PTL && tm > VEPT; if (g.u === 0 && GEO.lejos?.includes(id) && !ptv) return; const vuela = (g.u > 0 && g.u < 1) || (id === 'uy' && tm < PUM); poner(id, g, mez(mez(cfg.TAM[id], 60, g.u), 40, g.v) * lejos * (cfg.bola ?? 1), caras[id], {z: 4, espera: g.u === 0 && !ptv, rot: vuela ? Math.sin(t * 8) * 9 : g.v > 0 && g.v < 1 ? g.v * 360 : undefined, salto: (id === 'ch' && t > b1.t0 && t < b1.t1) || (hab?.quien === id && g.u >= 1) ? 0.6 : 0,
    extra: id === 'pt' && !cfg.secoPt && t > IDA.pt[1] && t < ROMPE + 0.3 ? (rr) => <g>{[-1, 0, 1].map((k) => {const f = (t * 1.5 + k * 0.3 + 1) % 1; return <circle key={k} cx={k * rr * 0.9 * (0.6 + f)} cy={rr * (0.9 - Math.sin(Math.PI * f) * 0.7)} r={rr * 0.11 * (1 - f * 0.5)} fill="#bfe6ff" stroke={O} strokeWidth={rr * 0.03} />;})}</g> : undefined});});
  items.sort((a, b) => a.o - b.o);
  const cartel = (id: Id, desde: number, hasta: number, dy: number, dx = 0) => {
    const g = dBola(id, t), p = pr(g.X, g.Y, 0); if (!p || t < desde - 0.1 || t > hasta + 0.3) return null;
    const v = back((t - desde) / 0.3) * (1 - suave((t - hasta) / 0.25)); return <Etiqueta key={id} x={p.x + dx} y={p.y + dy} n={NOM[id]} km={`${miles(KM2[id])} km²`} color={TEX[id]} e={v} s={1.0} rot={Math.sin(t * 1.6) * 1.5} />;
  };
  const tw = t - LLENO(ULT) - 0.05, vat = pr(AX + SITIO.pt[0], AY + SITIO.pt[1], 0);
  return (
    <AbsoluteFill style={{background: '#2c6892', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${golpe * 0.4}px, ${golpe}px) scale(${zum})`}}>
      <div style={{position: 'absolute', inset: 0, perspective: PERSP, perspectiveOrigin: `540px ${c.sy ?? 900}px`}}>
        <div style={{position: 'absolute', left: 540, top: c.sy ?? 900, width: 0, height: 0, transformOrigin: '0 0', transform: `rotateX(${c.inc}deg) rotateZ(${c.rot}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`}}>
          <Img src={staticFile(`shorts/${cfg.SN}/fondo.jpg`)} style={{position: 'absolute', left: -(cfg as any).MG * GEO.E, top: -(cfg as any).MG * GEO.E, width: MW + 2 * (cfg as any).MG * GEO.E, height: MH + 2 * (cfg as any).MG * GEO.E, maxWidth: 'none'}} />
          <Img src={staticFile(`shorts/${cfg.SN}/region.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: MW, height: MH, maxWidth: 'none'}} />
          <svg width={MW} height={MH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            
            {LA && MALLA.map((d, k) => <path key={'g' + k} d={d} fill="none" stroke="#fff" strokeOpacity={0.14} strokeWidth={3} />)}
            {!LA && Array.from({length: 19}, (_, k) => <line key={'m' + k} x1={wx(-140 + k * 10)} x2={wx(-140 + k * 10)} y1={0} y2={MH} stroke="#fff" strokeOpacity={0.12} strokeWidth={3} />)}
            {!LA && Array.from({length: 14}, (_, k) => <line key={'p' + k} y1={wy(-50 + k * 10)} y2={wy(-50 + k * 10)} x1={0} x2={MW} stroke="#fff" strokeOpacity={k === 5 ? 0.35 : 0.12} strokeWidth={3} strokeDasharray={k === 5 ? '26 18' : undefined} />)}
            {OLAS.map(([X, Y, g], k) => {const d = Math.sin(t * 2.2 + k) * 12; return <path key={'o' + k} d={`M${X + d - 34 * g},${Y} q${17 * g},${-15 * g} ${34 * g},0 t${34 * g},0`} fill="none" stroke="#bfe6ff" strokeOpacity={0.3 + 0.2 * Math.sin(t * 3 + k * 2)} strokeWidth={5} strokeLinecap="round" />;})}
            {cfg.BALLENAS.map(([lo, la], k) => <Ballena key={'b' + k} t={t + k * 2} x={G(lo, la).X + Math.sin(t * 0.6 + k) * 40} y={G(lo, la).Y} />)}{cfg.BARCOS.map(([lo, la], k) => <Barco key={'c' + k} t={t + k} x={G(lo, la).X + (k % 2 ? -3 : 3) * t} y={G(lo, la).Y} />)}
            {IDS.map((id) => {const f = cl(fuera(id, tm) * 6); return f > 0 && !GEO.lejos?.includes(id) && <path key={id} d={CASAS[id]} fill="#3b2a17" fillOpacity={0.45 * f} stroke="#fff6df" strokeOpacity={0.8 * f} strokeWidth={5} strokeDasharray="14 12" />;})}
            <Bandeja t={tm} />
          </svg>
        </div>
      </div>
      <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>{IDS.map((id) => <Silueta key={id} id={id} t={tm} pr={prLejos(c)} />)}</svg>
      {items.map((i) => i.n)}
      <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}><Trozos t={tm} pr={prLejos(c)} c={c} /></svg>
      </AbsoluteFill>
      {(t < PUM || t > FIN - 0.2) && <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>{Array.from({length: 18}, (_, k) => {const x = k % 2 ? 20 + rnd(k) * 230 : 830 + rnd(k) * 230, f = (tm * (2.6 + rnd(k + 5)) + rnd(k + 9)) % 1, y = 1900 - f * 2100, l = 130 + rnd(k + 2) * 190; return <line key={k} x1={x} x2={x} y1={y} y2={y + l} stroke="#fff" strokeOpacity={0.55} strokeWidth={8} strokeLinecap="round" />;})}</svg>}
      {cartel('uy', m1.t0 - 0.05, a2.t0 - 0.25, 130)}
      {cartel('pt', a3.t0 + 0.6, a3.t1 - 0.4, 150)}
      {cartel('cu', IDA.cu[1] + 0.6, a5.t1 - 0.15, 150)}
      {cartel('ch', b1.t0 + 0.2, b2.t0 - 0.15, 130)}
      {cartel('be', c2.t0 + 0.3, c2.t1 + 0.1, 130)}
      {cartel('cr', c3.t0 + 0.45, c3.t0 + 1.2, 130)}
      {([[PUM, 'BOOM!', POS.uy, 180], [IDA.pt[1], (cfg as any).PUM2 ?? 'SPLASH!', POS.pt, 130], [IDA.cu[1], 'BONK!', POS.cu, 140]] as [number, string, number[], number][]).map(([q, txt, P, f]) => {const d = t - q, p = pr(P[0], P[1]); if (d < 0 || d > 0.75 || !p) return null; return <React.Fragment key={txt}>
        <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>{Array.from({length: 16}, (_, k) => {const a = (k / 16) * Math.PI * 2 + rnd(k) * 0.3, e = ease(d / 0.5), R = 150 + e * 420; return <g key={k} opacity={1 - cl(d / 0.6)}><circle cx={p.x + Math.cos(a) * R} cy={p.y + Math.sin(a) * R * 0.55} r={46 * (1 - e * 0.5) * (0.6 + rnd(k + 3) * 0.7)} fill="#f4ead0" stroke={O} strokeOpacity={0.35} strokeWidth={4} /><line x1={p.x + Math.cos(a) * (R + 60)} y1={p.y + Math.sin(a) * (R + 60)} x2={p.x + Math.cos(a) * (R + 190)} y2={p.y + Math.sin(a) * (R + 190)} stroke="#fff" strokeWidth={9} strokeLinecap="round" /></g>;})}</svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1130, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: f, color: '#ffd84a', WebkitTextStroke: `24px ${O}`, paintOrder: 'stroke fill', transform: `rotate(-7deg) scale(${back(d / 0.18) * (1 - suave((d - 0.5) / 0.2))})`}}>{txt}</div></React.Fragment>;})}
      <AbsoluteFill style={{background: '#fff', opacity: [PUM, ROMPE].reduce((a, q) => a + (t >= q ? 0.75 * (1 - cl((t - q) / 0.16)) : 0), 0)}} />
      {FX && t > W('d1', 1) && t < d2.t0 + 0.15 && <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', transform: `scale(${back((t - W('d1', 1)) / 0.3) * (1 - suave((t - d2.t0 - 0.15 + 0.25) / 0.2))}) rotate(-3deg)`}}><span style={{display: 'inline-block', background: '#e6f6ff', border: `7px solid ${O}`, borderRadius: 26, padding: '12px 30px', fontFamily: 'Luckiest Guy', fontSize: 84, lineHeight: 1.0, color: '#1c6ea4', boxShadow: '0 12px 20px rgba(0,0,0,.35)'}}>{FX.mar}<br /><span style={{fontSize: 52, color: O}}>{FX.mar2}</span></span></div>}
      {FX && t > d2.t0 - 0.05 && t < e1.t0 + 0.05 && (() => {const u = back((t - d2.t0 + 0.05) / 0.32) * (1 - suave((t - e1.t0 + 0.2) / 0.2)), bar = suave((t - W('d2', 2)) / 0.6); return <div style={{position: 'absolute', left: 40, right: 40, top: 360, transform: `scale(${u})`, background: '#fff6df', border: `8px solid ${O}`, borderRadius: 30, padding: 18, boxShadow: '0 16px 30px rgba(0,0,0,.45)', textAlign: 'center'}}>
        <div style={{fontFamily: 'Luckiest Guy', fontSize: 62, color: O, lineHeight: 1.05}}>{FX.titulo}</div>
        <div style={{position: 'relative', marginTop: 10, borderRadius: 18, overflow: 'hidden', border: `5px solid ${O}`}}><Img src={staticFile(`shorts/${cfg.SN}/${FX.img}`)} style={{width: '100%', display: 'block'}} />
          <div style={{position: 'absolute', left: 0, top: 0, width: `${100 * bar}%`, height: '100%', overflow: 'hidden'}}><Img src={staticFile(`shorts/${cfg.SN}/${FX.img2}`)} style={{width: 938, maxWidth: 'none', display: 'block'}} /></div></div>
        <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 44, color: '#b3201f', marginTop: 10}}>{FX.pie}</div></div>;})()}
      {!FX && t > W('d1', 2) && t < d2.t0 && vat && <div style={{position: 'absolute', left: vat.x, top: vat.y + 46, transform: `translate(-50%,0) scale(${back((t - W('d1', 2)) / 0.3) * (1 - suave((t - d2.t0 + 0.3) / 0.25))})`, background: '#fff6df', border: `6px solid ${O}`, borderRadius: 18, padding: '8px 22px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 40, color: O, whiteSpace: 'nowrap', textAlign: 'center'}}>{(cfg as any).UNI.n}<br /><span style={{color: '#b07a00'}}>{(cfg as any).UNI.a} km²</span></div>}
      {!FX && t > W('d2', 2) - 0.1 && t < e1.t0 && <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: cfg.VAT.length > 8 ? 118 : 150, lineHeight: 0.95, color: '#ffd84a', WebkitTextStroke: `22px ${O}`, paintOrder: 'stroke fill', transform: `scale(${back((t - W('d2', 2)) / 0.3) * (1 - suave((t - e1.t0 + 0.5) / 0.25))})`}}>{cfg.VAT}<br /><span style={{fontSize: 74, color: '#fff'}}>{(cfg as any).UNI.pl} 🤯</span></div>}
      {t > LLENO(ULT) && t < d1.t0 && <div style={{position: 'absolute', left: 300, right: 0, top: 395, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: 96, color: '#ffd84a', WebkitTextStroke: `22px ${O}`, paintOrder: 'stroke fill', transform: `scale(${back((t - LLENO(ULT)) / 0.3) * (1 - suave((t - d1.t0 + 0.4) / 0.25))}) rotate(-3deg)`}}>{IDS.length} COUNTRIES!</div>}
      <Barra t={t} />
      {(t < m1.t0 || t > FIN - 0.3) && <div style={{position: 'absolute', left: 0, right: 0, top: 88, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: 84, lineHeight: 1.16, color: '#fff', WebkitTextStroke: `20px ${O}`, paintOrder: 'stroke fill', opacity: t > FIN - 0.3 ? suave((t - FIN + 0.3) / 0.25) : 1 - suave((t - h2.t1 + 0.35) / 0.2), textShadow: '0 12px 22px rgba(0,0,0,.4)'}}>HOW MANY COUNTRIES<br />FIT IN {cfg.nombre.length > 9 && <br />}<span style={{fontSize: cfg.titulo ?? 128}}><LetrasES />?</span></div>}
      {t > W('e1', 1) && <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', transform: `scale(${back((t - W('e1', 1)) / 0.3) * (1 - suave((t - FIN + 0.5) / 0.2))})`}}><span style={{display: 'inline-block', background: '#ffd84a', border: `6px solid ${O}`, borderRadius: 26, padding: '14px 34px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 56, lineHeight: 1.1, color: O, boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>Which country<br />do we fill next? 👇</span></div>}
      {tw > 0 && tw < 2.6 && <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>{Array.from({length: 46}, (_, k) => {const v = 500 + rnd(k) * 900, a = -Math.PI / 2 + (rnd(k + 60) - 0.5) * 1.5; return <rect key={k} x={-9} y={-6} width={18} height={12} fill={['#ffd84a', '#1fae6a', '#e4233b', '#fff', '#3f8df0'][k % 5]} transform={`translate(${540 + Math.cos(a) * v * tw} ${960 + Math.sin(a) * v * tw + 620 * tw * tw}) rotate(${tw * 500 * (rnd(k + 9) - 0.5)})`} opacity={cl(2.6 - tw)} />;})}</svg>}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(20,10,0,.42) 100%)'}} />
      <Subs t={t} />
    </AbsoluteFill>
  );
};
return {Comp, DUR};
}
