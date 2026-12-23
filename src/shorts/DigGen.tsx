import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Pais} from '../flags';
import {O} from '../comun/ui';
import {Bola} from '../demos/comun';
import {Cara} from '../Ball';
import {Accesorios} from '../Accesorios';
import {enBola, RB as RBN} from './CabeMundo';

// Motor «si cavas un agujero, ¿dónde sales?» por datos (ficha sN_cfg.json)
export const crearDig = (cfg: any, S9: any, D9: any, P9: any): {Comp: React.FC; DUR: number} => {
type Quien = string;
const FPS = 60;
type T = {id: string; quien: Quien; cara: Cara; texto: string; t0: number; t1: number};
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v: number) => 1 - Math.pow(1 - cl(v), 3);
const suave = (v: number) => {const x = cl(v); return x * x * (3 - 2 * x);};
const suave5 = (v: number) => {const x = cl(v); return x * x * x * (x * (6 * x - 15) + 10);};
const back = (v: number) => {const x = cl(v), c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);};
const mez = (a: number, b: number, u: number) => a + (b - a) * u;
const pulso = (t: number, t0: number, d = 0.35) => (t >= t0 && t < t0 + d ? Math.sin(((t - t0) / d) * Math.PI) : 0);
const rnd = (s: number) => {const x = Math.sin(s * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x);};
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const PAL = P9 as Record<string, number[]>;
const TS: T[] = (() => {
  let t = 0; const D = D9 as Record<string, number>;
  return (S9.msgs as {id: string; quien: string; cara: string; antes: number; texto: string}[]).map((m) => {
    t += m.antes; const r = {id: m.id, quien: m.quien as Quien, cara: m.cara as Cara, texto: m.texto, t0: t, t1: t + D[m.id]}; t += D[m.id] + 0.06; return r;
  });
})();
const L = (id: string) => TS.find((m) => m.id === id)!;
const W = (id: string, n: number) => L(id).t0 + (PAL[id][n] ?? 0);
const FIN = TS[TS.length - 1].t1 + 0.5;
const DURACION = Math.ceil(FIN * FPS);
const [h2, a2, a3, b1, b2, b3, c1, c2, c3, d1, e1] = ['h2', 'a2', 'a3', 'b1', 'b2', 'b3', 'c1', 'c2', 'c3', 'd1', 'e1'].map(L);

// ---------- mapa ----------
const MW = 9436, MH = 4436, K = 28;
const merc = (a: number) => (Math.log(Math.tan(Math.PI / 4 + (a * Math.PI) / 360)) * 180) / Math.PI;
const wx = (lon: number) => (lon + 132) * K, wy = (lat: number) => (merc(66) - merc(lat)) * K;
const G = (lo: number, la: number): [number, number] => [wx(lo), wy(la)];
// India: Jaisalmer (desierto, 27.12N 70.6E) -> Isla de Pascua; Santiago -> China; Katmandú -> mar (Pacífico)
const Q = cfg.O as [number, number][], Z = cfg.D as [number, number][], RP = cfg.R as [number, number][];
const JA = G(...Q[0]), EP = G(...Z[0]), CL = G(...Q[1]), CN = G(...Z[1]), KT = G(...Q[2]), AG = G(...Z[2]);
const RPOS: [number, number][] = RP.map((d, i) => [[EP, CN, AG][i][0] + d[0], [EP, CN, AG][i][1] + d[1]]), AU1 = RPOS[0], RB2 = RPOS[1], US2 = RPOS[2];
const KSA = EP, NZ = CN, MX = KT;
const MOF: Quien = cfg.mof, ESP: Quien = cfg.esp, MOF2: Quien = cfg.mof2, ESP3: Quien = cfg.esp3, RES: Quien[] = cfg.res, ANIM: string[] = cfg.anim;
const VIAJE: {p: Quien; de: [number, number]; a: [number, number]; i: number; o: number; mar?: boolean; hielo?: boolean}[] = [
  {p: cfg.trav[0], de: JA, a: EP, i: h2.t1 - 0.02, o: a2.t0 - 0.22, mar: cfg.mar[0], hielo: cfg.hielo?.[0]},
  {p: cfg.trav[1], de: CL, a: CN, i: b1.t1 + 0.02, o: b2.t0 - 0.42, mar: cfg.mar[1], hielo: cfg.hielo?.[1]},
  {p: cfg.trav[2], de: KT, a: AG, i: c1.t1 + 0.02, o: c2.t0 - 0.3, mar: cfg.mar[2], hielo: cfg.hielo?.[2]},
];
const DI = 0.34; // lo que dura la zambullida en el agujero

type Cam = {x: number; y: number; z: number; inc: number; rot: number; sy?: number};
const PERSP = 1700;
const C = (p: [number, number], dx: number, dy: number, z: number, inc: number, rot: number, sy = 930): Cam => ({x: p[0] + dx, y: p[1] + dy, z, inc, rot, sy});
const entre = (a: Cam, b: Cam, u: number, dip = 0): Cam => ({x: mez(a.x, b.x, u), y: mez(a.y, b.y, u), z: Math.exp(mez(Math.log(a.z), Math.log(b.z), u)) * (1 - dip * Math.sin(Math.PI * u)), inc: mez(a.inc, b.inc, u), rot: mez(a.rot, b.rot, u), sy: mez(a.sy ?? 930, b.sy ?? 930, u)});
type Seg = {a: number; d: number; dip?: number; f: (d: number) => Cam; c?: boolean}; // c = empieza ahí (el corte lo tapa la Tierra por dentro)
const INI = (t: number): Cam => C(JA, 55, -30, 1.75 + t * 0.05, 48, -8 + t * 2.2);
const SEGS: Seg[] = [
  {a: h2.t0 - 0.1, d: 0.5, f: (d) => C(JA, 92, -42, 1.62 + d * 0.06, 44, 2 + d * 2)},
  {a: VIAJE[0].i + 0.7, d: 0, c: true, f: (d) => C(EP, 20, -40, 1.5, 44, -10 + d * 0.9)},
  {a: VIAJE[0].o + 0.15, d: 0.7, f: (d) => C(EP, 35, -38, 1.75 + d * 0.05, 42, -2 + d * 2)},
  {a: a3.t0 - 0.2, d: 0.45, f: (d) => C([(KSA[0] + AU1[0]) / 2, (KSA[1] + AU1[1]) / 2], 0, -10, 1.9 + d * 0.06, 42, 4)},
  {a: a3.t1 - 0.06, d: 0.75, dip: 0.55, f: (d) => C(CL, -90, -35, 1.85 + d * 0.06, 46, -6 + d * 3)},
  {a: VIAJE[1].i + 0.6, d: 0, c: true, f: () => VIAJE[1].mar || cfg.isla?.[1] ? C(NZ, 20, -30, 1.5, 44, 6) : C(NZ, 0, -20, 1.9, 44, 8)},
  {a: VIAJE[1].o + 0.1, d: 0.7, f: (d) => VIAJE[1].mar ? C(NZ, 45, -42, 1.8 + d * 0.06, 42, 2 - d * 1.5) : C(NZ, -35, -30, 2.15 + d * 0.08, 42, 2 - d * 1.5)},
  {a: W('b3', 2) - 0.1, d: 0.6, f: (d) => C([(CL[0] + CN[0]) / 2, (CL[1] + CN[1]) / 2 + 60], 0, 0, cfg.genz + d * 0.002, 14, 0, 900)},
  {a: b3.t1 + 0.02, d: 0.6, f: (d) => C(MX, 20, -45, 1.8 + d * 0.07, 46, -4 + d * 3)},
  {a: VIAJE[2].i + 0.6, d: 0, c: true, f: () => C(AG, 0, -30, 1.45, 46, -8)},
  {a: VIAJE[2].o + 0.1, d: 0.7, f: (d) => C(AG, 0, -38, 1.75 + d * 0.06, 42, 0)},
  {a: c3.t0 - 0.2, d: 0.5, f: (d) => C(US2, 10, -55, 1.75 + d * 0.06, 42, 6)},
  {a: d1.t0 - 0.25, d: 0.65, f: (d) => C(G(...(cfg.ovw as [number, number])), 0, 0, cfg.ovz + d * 0.015, 34, 0, 880)},
  {a: e1.t0 - 0.6, d: 0.72, dip: 0.35, f: (d) => INI(d * 0.3)},
  {a: FIN - 0.6, d: 0.6, f: () => INI(0)},
];
const camCruda = (t: number, corte = 0): Cam => {let c = INI(t); for (const s of SEGS) if (t >= s.a && s.a >= corte) c = s.c ? s.f(t - s.a) : entre(c, s.f(Math.min(t - s.a, 5)), s.d ? suave5((t - s.a) / s.d) : 1, s.dip ?? 0); return c;};
const camDe = (t: number): Cam => { // media gaussiana: ningún tirón (sin mezclar los dos lados de un corte)
  const tramoN = (u: number) => SEGS.filter((s) => s.c && u >= s.a).length, yo = tramoN(t);
  const r = {x: 0, y: 0, z: 0, inc: 0, rot: 0, sy: 0}; let n = 0;
  for (let k = -6; k <= 6; k++) {const u = Math.max(0, t + k * 0.03); if (tramoN(u) !== yo) continue; const c = camCruda(u), w = Math.exp(-(k * k) / 14); n += w; r.x += c.x * w; r.y += c.y * w; r.z += Math.log(c.z) * w; r.inc += c.inc * w; r.rot += c.rot * w; r.sy += (c.sy ?? 930) * w;}
  return {x: r.x / n, y: r.y / n, z: Math.exp(r.z / n), inc: r.inc / n, rot: r.rot / n + Math.sin(t * 0.8) * 0.5, sy: r.sy / n};
};
const escZ = (z: number) => cl(Math.pow(0.95 / z, 0.8), 1, 4.2);
const proyector = (c: Cam) => {
  const r = (c.rot * Math.PI) / 180, i = (c.inc * Math.PI) / 180, cr = Math.cos(r), sr = Math.sin(r), ci = Math.cos(i), si = Math.sin(i);
  return (X: number, Y: number, h = 0) => {
    const dx = (X - c.x) * c.z, dy = (Y - c.y) * c.z, x = dx * cr - dy * sr, y = dx * sr + dy * cr, hh = h * c.z;
    const zc = y * si + hh * ci, den = PERSP - zc;
    if (den < 140) return null;
    const f = PERSP / den;
    return {x: 540 + x * f, y: (c.sy ?? 930) + (y * ci - hh * si) * f, e: f * c.z};
  };
};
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
    <div style={{position: 'absolute', left: 60, right: 60, top: 1440, textAlign: 'center', transform: `scale(${0.82 + 0.18 * e})`, fontFamily: 'Rubik', fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: '#fff', WebkitTextStroke: '16px #1d1410', paintOrder: 'stroke fill', textShadow: '0 8px 18px rgba(0,0,0,.35)'}}>
      {g.map((i) => {
        const tw = m.t0 + (pal[i] ?? 0), act = t >= tw - 0.04 && t < m.t0 + (pal[i + 1] ?? m.t1 - m.t0 + 0.1);
        return <span key={i} style={{display: 'inline-block', margin: '0 .13em', color: act ? '#ffd84a' : '#fff', transform: `translateY(${-pulso(t, tw, 0.2) * 9}px)`}}>{ws[i]}</span>;
      })}
    </div>
  );
};

const Barco: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2) * 6}) rotate(${Math.sin(t * 1.8) * 5})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-58,0 L58,0 L38,34 L-40,34 Z" fill="#a9653a" /><line x1={0} x2={0} y1={0} y2={-96} /><path d="M6,-92 Q62,-50 6,-12 Z" fill="#fff6df" /><path d="M-6,-80 Q-46,-44 -6,-12 Z" fill="#e4573d" /></g>
);
const Ballena: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 1.6) * 9}) rotate(${Math.sin(t * 1.2) * 4})`} stroke={O} strokeWidth={6} strokeLinejoin="round">
    {Array.from({length: 7}, (_, k) => {const f = (t * 0.9 + k / 7) % 1; return <circle key={k} cx={-30 + (k - 3) * 13 * f} cy={-62 - Math.sin(f * Math.PI) * 66} r={8 * (1 - f * 0.5)} fill="#e8f8ff" stroke="none" />;})}
    <path d="M-110,0 Q-100,-64 -20,-62 Q60,-58 92,-8 L128,-46 L134,-6 L164,10 L104,22 Q60,48 -20,46 Q-100,44 -110,0 Z" fill="#4d7fb5" /><path d="M-106,10 Q-60,30 10,26 Q-20,46 -50,44 Q-96,36 -106,10 Z" fill="#dcebf7" strokeWidth={3} /><circle cx={-66} cy={-10} r={7} fill={O} stroke="none" />
  </g>
);


// ---------- banderas que no están en el elenco ----------
const estrella = (x: number, y: number, r: number, g = 0) => 'M' + Array.from({length: 10}, (_, k) => {const a = ((-90 + g + k * 36) * Math.PI) / 180, q = k % 2 ? r * 0.39 : r; return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`;}).join('L') + 'Z';
const CNF = (R: number) => <g><rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#de2910" /><path d={estrella(-0.45 * R, -0.5 * R, 0.27 * R)} fill="#ffde00" />{[[-0.06, -0.76, 20], [0.1, -0.56, 45], [0.1, -0.32, 0], [-0.06, -0.14, 20]].map(([x, y, g], k) => <path key={k} d={estrella(x * R, y * R, 0.1 * R, g)} fill="#ffde00" />)}</g>;
const NZF = (R: number) => <g><rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#012169" />
  <g><path d={`M${-R},${-R}L0,0M0,${-R}L${-R},0`} stroke="#fff" strokeWidth={R * 0.2} /><path d={`M${-R},${-R}L0,0M0,${-R}L${-R},0`} stroke="#c8102e" strokeWidth={R * 0.08} /><path d={`M${-R / 2},${-R}V0M${-R},${-R / 2}H0`} stroke="#fff" strokeWidth={R * 0.3} /><path d={`M${-R / 2},${-R}V0M${-R},${-R / 2}H0`} stroke="#c8102e" strokeWidth={R * 0.17} /></g>
  <rect x={-R} y={0} width={2 * R} height={R} fill="#012169" /><rect x={0.04 * R} y={-R} width={R} height={R} fill="#012169" />
  {[[0.5, -0.62, 0.12], [0.3, -0.1, 0.12], [0.73, -0.2, 0.1], [0.5, 0.5, 0.14]].map(([x, y, r], k) => <path key={k} d={estrella(x * R, y * R, r * R)} fill="#c8102e" stroke="#fff" strokeWidth={R * 0.04} />)}</g>;
const AUF = (R: number) => <g><rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#012169" />
  <g><path d={`M${-R},${-R}L0,0M0,${-R}L${-R},0`} stroke="#fff" strokeWidth={R * 0.2} /><path d={`M${-R},${-R}L0,0M0,${-R}L${-R},0`} stroke="#c8102e" strokeWidth={R * 0.08} /><path d={`M${-R / 2},${-R}V0M${-R},${-R / 2}H0`} stroke="#fff" strokeWidth={R * 0.3} /><path d={`M${-R / 2},${-R}V0M${-R},${-R / 2}H0`} stroke="#c8102e" strokeWidth={R * 0.17} /></g>
  <rect x={-R} y={0} width={2 * R} height={R} fill="#012169" /><rect x={0.04 * R} y={-R} width={R} height={R} fill="#012169" />
  <path d={estrella(-0.5 * R, 0.52 * R, 0.24 * R)} fill="#fff" />
  {[[0.5, -0.62, 0.11], [0.28, -0.12, 0.11], [0.74, -0.22, 0.1], [0.56, -0.02, 0.06], [0.5, 0.52, 0.12]].map(([x, y, r], k) => <path key={k} d={estrella(x * R, y * R, r * R)} fill="#fff" />)}</g>;
const BWF = (R: number) => <g><rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#6da9d2" /><rect x={-R} y={-R * 0.29} width={2 * R} height={R * 0.58} fill="#fff" /><rect x={-R} y={-R * 0.18} width={2 * R} height={R * 0.36} fill="#151515" /></g>;

const AQF = (R: number) => <g><rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#3a7dce" /><path d={`M${-R * 0.5},${-R * 0.1}Q${-R * 0.45},${-R * 0.5} ${-R * 0.1},${-R * 0.42}Q${R * 0.4},${-R * 0.55} ${R * 0.55},${-R * 0.1}Q${R * 0.62},${R * 0.35} ${R * 0.2},${R * 0.42}Q${-R * 0.05},${R * 0.5} ${-R * 0.12},${R * 0.22}Q${-R * 0.4},${R * 0.2} ${-R * 0.5},${-R * 0.1}Z`} fill="#fff" /></g>;
// vaca de la Pampa: cada una rumia y mueve la cola a su ritmo
const Vaca: React.FC<{t: number; s: number; d?: number; k: number}> = ({t, s, d = 1, k}) => {const b = Math.abs(Math.sin(t * 3.6 + k * 1.3)) * 4, c = Math.sin(t * (3 + (k % 3)) + k) * 10, m = Math.sin(t * 6 + k) * 2; return <g transform={`scale(${s * d} ${s}) translate(0 ${-b})`} stroke={O} strokeWidth={4} strokeLinejoin="round">
  {[-26, -12, 12, 26].map((x, j) => <rect key={j} x={x - 6} y={-30} width={12} height={30} rx={4} fill="#f6f1e6" />)}
  <path d={`M-40,-52q-14,${8 + c * 0.4} -12,${26 + c * 0.3}`} fill="none" strokeWidth={4} /><ellipse cx={0} cy={-46} rx={42} ry={24} fill="#f6f1e6" />
  <path d="M-20,-66q14,-4 18,10q-8,12 -22,4Z" fill="#2b2522" strokeWidth={0} /><path d="M10,-40q12,-6 18,6q-6,10 -18,4Z" fill="#2b2522" strokeWidth={0} />
  <rect x={30} y={-80 + m} width={34} height={36} rx={12} fill="#f6f1e6" /><rect x={40} y={-58 + m} width={28} height={18} rx={8} fill="#f3b3b3" /><path d={`M32,${-78 + m}l-8,-10M58,${-78 + m}l8,-10`} strokeWidth={5} strokeLinecap="round" /><circle cx={42} cy={-68 + m} r={3.5} fill={O} stroke="none" /><circle cx={56} cy={-68 + m} r={3.5} fill={O} stroke="none" /></g>;};
// pino nevado (Siberia)
const Pino: React.FC<{t: number; s: number; k: number}> = ({t, s, k}) => <g transform={`scale(${s}) rotate(${Math.sin(t * 1.4 + k) * 3})`} stroke={O} strokeWidth={4} strokeLinejoin="round"><rect x={-7} y={-24} width={14} height={26} fill="#7a4a24" />{[0, 1, 2].map((j) => <path key={j} d={`M${-46 + j * 10},${-20 - j * 34}L0,${-74 - j * 34}L${46 - j * 10},${-20 - j * 34}Z`} fill="#2f7a4a" />)}{[0, 1, 2].map((j) => <path key={'n' + j} d={`M${-18 + j * 4},${-58 - j * 34}L0,${-74 - j * 34}L${18 - j * 4},${-58 - j * 34}Z`} fill="#fff" strokeWidth={2} />)}</g>;
const Pinguino: React.FC<{t: number; s: number; d?: number; k: number}> = ({t, s, d = 1, k}) => {const b = Math.abs(Math.sin(t * 5 + k * 1.7)) * 6, g = Math.sin(t * 5 + k * 1.7) * 7, a = Math.sin(t * (6 + (k % 3)) + k) * 16; return <g transform={`scale(${s * d} ${s}) translate(0 ${-b}) rotate(${g})`} stroke={O} strokeWidth={4} strokeLinejoin="round">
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
// montaña de los Andes con nieve
const Monte: React.FC<{s: number}> = ({s}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-90,0L-10,-150L70,0Z" fill="#8a7a6a" /><path d="M-38,-98L-10,-150L18,-98L4,-90L-10,-104L-24,-90Z" fill="#fff" /><path d="M10,0L70,-100L130,0Z" fill="#9a8a78" /><path d="M48,-64L70,-100L92,-64L78,-58L70,-70L60,-58Z" fill="#fff" /></g>;
const FLG: Record<string, ((R: number) => React.ReactNode) | undefined> = {...(RBN as any), cn: CNF, nz: NZF, au: AUF, aq: AQF};
// elefante de Botsuana (sustituye a los pandas): cada uno balancea la trompa y las orejas a su ritmo
const Elefante: React.FC<{t: number; s: number; d?: number; k: number}> = ({t, s, d = 1, k}) => {const b = Math.abs(Math.sin(t * 3.2 + k * 1.3)) * 5, tr = Math.sin(t * (2.2 + (k % 3) * 0.5) + k) * 14, o = Math.sin(t * 4 + k) * 8; return <g transform={`scale(${s * d} ${s}) translate(0 ${-b})`} stroke={O} strokeWidth={4} strokeLinejoin="round">
  {[-30, -12, 14, 30].map((x, j) => <rect key={j} x={x - 8} y={-34} width={16} height={34 + (j % 2 ? Math.sin(t * 6 + k) * 2 : 0)} rx={5} fill="#8d939b" />)}
  <ellipse cx={0} cy={-50} rx={46} ry={30} fill="#9aa1a9" /><path d="M-46,-54q-10,4 -8,16" fill="none" strokeWidth={4} />
  <circle cx={38} cy={-70} r={24} fill="#9aa1a9" /><path d={`M24,-84q-${20 + o},6 -${16 + o},30q14,4 22,-6Z`} fill="#b7bdc4" />
  <path d={`M56,-66q16,10 10,${30 + tr * 0.3}q-2,${10 + tr * 0.2} ${8 + tr * 0.3},${12 - tr * 0.4}`} fill="none" stroke="#7c838b" strokeWidth={12} strokeLinecap="round" /><path d={`M56,-66q16,10 10,${30 + tr * 0.3}q-2,${10 + tr * 0.2} ${8 + tr * 0.3},${12 - tr * 0.4}`} fill="none" stroke="#9aa1a9" strokeWidth={7} strokeLinecap="round" />
  <path d="M52,-58l10,8" stroke="#fffbe8" strokeWidth={5} strokeLinecap="round" /><circle cx={44} cy={-76} r={4} fill={O} stroke="none" /></g>;};
const base = (p: Quien): Pais => (FLG[p] ? 'es' : (p as Pais));
const Gorro: React.FC<{p: Quien; R: number; t: number}> = ({p, R, t}) => FLG[p] ? null : <Accesorios p={p as Pais} R={R} t={t} />;

// ---------- taladro gigante: la bola va montada encima ----------
const Taladro: React.FC<{t: number; R: number; turbo?: boolean; corta?: number}> = ({t, R, turbo, corta}) => {
  const id = 'tl' + Math.round(R * 10), n = 7, g = (t * 5) % 1, H = R * 2.0, w = R * 0.74;
  return <g strokeLinejoin="round" stroke={O}>
    <defs><clipPath id={id}><path d={`M${-w},0H${w}L${w * 0.08},${H}H${-w * 0.08}Z`} /></clipPath>{corta !== undefined && <clipPath id={id + 'c'}><rect x={-R * 3} y={-R * 3} width={R * 6} height={R * 3 + corta} /></clipPath>}</defs>
    <g clipPath={corta !== undefined ? `url(#${id}c)` : undefined}>
      <path d={`M${-w},0H${w}L${w * 0.08},${H}H${-w * 0.08}Z`} fill="#b9c3cc" strokeWidth={R * 0.07} />
      <g clipPath={`url(#${id})`} stroke="none">{Array.from({length: n + 2}, (_, k) => {const y = ((k - 1 + g) / n) * H; return <path key={k} d={`M${-w},${y}Q0,${y + H * 0.13} ${w},${y - H * 0.03}V${y + H * 0.045}Q0,${y + H * 0.2} ${-w},${y + H * 0.075}Z`} fill="#66737f" />;})}<rect x={-w * 0.55} y={0} width={w * 0.22} height={H} fill="#fff" opacity={0.4} /></g>
      <path d={`M${-w},0H${w}L${w * 0.08},${H}H${-w * 0.08}Z`} fill="none" strokeWidth={R * 0.07} />
    </g>
    <rect x={-R * 0.95} y={-R * 0.34} width={R * 1.9} height={R * 0.42} rx={R * 0.14} fill={turbo ? '#1f9d55' : '#ffb81f'} strokeWidth={R * 0.07} />
    {[-0.6, -0.2, 0.2, 0.6].map((x) => <path key={x} d={`M${x * R - R * 0.1},${-R * 0.3}L${x * R + R * 0.08},${R * 0.04}`} stroke={turbo ? '#fff' : O} strokeWidth={R * 0.09} />)}
  </g>;
};
const Oveja: React.FC<{t: number; s: number; d?: number; k: number}> = ({t, s, d = 1, k}) => {const b = Math.abs(Math.sin(t * 5 + k * 1.7)) * 5 * (rnd(k) > 0.4 ? 1 : 0.2), ab = Math.sin(t * 6 + k * 2) > 0.2; return <g transform={`scale(${s * d} ${s}) translate(0 ${-b})`} stroke={O} strokeWidth={4} strokeLinejoin="round">
  {[-18, -7, 8, 19].map((x) => <path key={x} d={`M${x},-14V${4 + (x % 2 ? b : 0)}`} strokeWidth={8} strokeLinecap="round" />)}
  <path d="M-30,-22C-42,-30 -34,-48 -22,-45C-18,-58 0,-60 6,-50C18,-58 32,-48 29,-38C40,-30 32,-14 20,-16C14,-8 -2,-8 -6,-14C-16,-8 -30,-10 -30,-22Z" fill="#fffaf0" />
  <path d="M22,-46C34,-54 48,-46 47,-32C46,-20 34,-18 27,-24C20,-30 18,-40 22,-46Z" fill="#3a3130" /><path d="M23,-46L12,-50L20,-38Z" fill="#3a3130" /><circle cx={35} cy={-38} r={5} fill="#fff" stroke="none" /><circle cx={36.5} cy={-38} r={2.4} fill="#111" stroke="none" />{ab && <ellipse cx={42} cy={-25} rx={4} ry={3.4} fill="#e86a6a" strokeWidth={2} />}</g>;};

const boquete = (X: number, Y: number, e: number, k0: number) => e > 0 && <g key={'q' + k0} transform={`translate(${X} ${Y}) scale(${e})`}>
  {Array.from({length: 16}, (_, k) => {const a = (k / 16) * Math.PI * 2 + rnd(k + k0), r = 60 + rnd(k + k0 * 3) * 16; return <ellipse key={k} cx={Math.cos(a) * r} cy={Math.sin(a) * r} rx={13 + rnd(k + 5) * 10} ry={11 + rnd(k + 6) * 8} fill={k % 3 ? '#8a5a30' : '#a97442'} stroke={O} strokeWidth={4} />;})}
  <circle r={56} fill="#20120a" stroke={O} strokeWidth={6} /><circle r={40} cy={6} fill="#0c0603" /></g>;
const remolino = (X: number, Y: number, e: number, t: number, k0: number) => e > 0 && <g key={'r' + k0} transform={`translate(${X} ${Y}) scale(${e})`} fill="none" strokeLinecap="round">
  {[0, 1, 2, 3].map((k) => {const f = (t * 0.7 + k / 4) % 1; return <circle key={k} r={40 + f * 90} stroke="#e6f7ff" strokeWidth={9 * (1 - f)} opacity={1 - f} />;})}</g>;

// ---------- la Tierra por dentro ----------
const RT = 2600;
const CAPAS: [number, string, string][] = [[1, '#6b4426', 'CRUST'], [0.955, '#9c3b1e', 'MANTLE'], [0.78, '#c24a1c', 'MANTLE'], [0.546, '#f08a1d', 'OUTER CORE'], [0.19, '#ffe27a', 'INNER CORE']];
const TEMPS: [number, number][] = [[1, 15], [0.955, 600], [0.78, 2000], [0.546, 4000], [0.19, 5200], [0, 5200]];
const temp = (r: number) => {for (let k = 0; k < TEMPS.length - 1; k++) {const [a, x] = TEMPS[k], [b, y] = TEMPS[k + 1]; if (r <= a && r >= b) return mez(x, y, (a - r) / (a - b || 1));} return 15;};
const PIEDRAS = Array.from({length: 170}, (_, k) => {const a = rnd(k) * Math.PI * 2, cerca = k < 110, r = RT * (cerca ? 0.22 + rnd(k + 300) * 0.74 : 0.22 + rnd(k + 300) * 0.72), x = cerca ? (rnd(k + 50) - 0.5) * 1500 : Math.cos(a) * r, y = cerca ? (k % 2 ? 1 : -1) * r : Math.sin(a) * r; return {x: Math.abs(x) < 210 ? (x < 0 ? -1 : 1) * (230 + rnd(k) * 200) : x, y, s: 14 + rnd(k + 9) * 34, g: rnd(k + 2) * 360};}).filter((p) => Math.hypot(p.x, p.y) < RT * 0.95);
const Tunel: React.FC<{t: number; v: typeof VIAJE[number]; n: number; boca: number; habla: boolean}> = ({t, v, n, boca, habla}) => {
  const a = v.i + 0.12, b = v.o + 0.04, u = cl((t - a) / (b - a));
  const q = mez(u, suave(u), 0.55), y = mez(-0.93, 0.97, q) * RT, lejos = Math.sin(Math.PI * cl(q * 1.02 - 0.01)), zc = Math.exp(mez(Math.log(0.86), Math.log(0.2), suave(lejos * 1.02)));
  const giro = 180 * suave5((q - 0.3) / 0.4), ang = (giro * Math.PI) / 180, R = mez(150, 118, suave(lejos)), r = Math.abs(y) / RT, cal = cl((temp(r) - 900) / 2500);
  const vib = Math.sin(t * 61) * 4, px = 540 + vib, py = 880 + Math.sin(t * 47) * 5;
  const cy = y; // la cámara sigue a la bola
  const km = (q * 12742), nombre = (CAPAS.filter((c) => r <= c[0]).pop() ?? CAPAS[0])[2];
  const rumbo = -giro + Math.sin(t * 30) * 2; // el taladro apunta siempre al centro y luego a la salida
  return <AbsoluteFill style={{background: '#7cc6ee', overflow: 'hidden'}}>
    <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
      <defs>
        <radialGradient id="nuc"><stop offset="0" stopColor="#fffbe0" /><stop offset=".5" stopColor="#ffe27a" /><stop offset="1" stopColor="#ffc53a" /></radialGradient>
        <radialGradient id="ext" gradientUnits="userSpaceOnUse" cx={0} cy={0} r={RT * 0.546}><stop offset=".3" stopColor="#ffb52e" /><stop offset="1" stopColor="#ea6d17" /></radialGradient>
        <radialGradient id="man" gradientUnits="userSpaceOnUse" cx={0} cy={0} r={RT * 0.955}><stop offset=".56" stopColor="#d2541d" /><stop offset=".85" stopColor="#a33a1c" /><stop offset="1" stopColor="#7c3018" /></radialGradient>
      </defs>
      <g transform={`translate(${px} ${py}) rotate(${-giro}) scale(${zc}) translate(0 ${-cy})`}>
        <circle r={RT * 1.02} fill={v.mar ? '#3f9ad0' : '#69b34c'} /><circle r={RT} fill="#6b4426" stroke={O} strokeWidth={14} />
        {v.mar && <path d={`M${-RT * 0.5},${RT * 0.9}A${RT * 1.02},${RT * 1.02} 0 0 0 ${RT * 0.5},${RT * 0.9}L${RT * 0.42},${RT * 0.84}Q0,${RT * 0.99} ${-RT * 0.42},${RT * 0.84}Z`} fill="#3f9ad0" />}
        <circle r={RT * 0.955} fill="url(#man)" stroke="#55200f" strokeWidth={16} /><circle r={RT * 0.78} fill="none" stroke="#ff8a3a" strokeOpacity={0.35} strokeWidth={14} strokeDasharray="120 90" />
        {PIEDRAS.map((p, k) => Math.hypot(p.x, p.y) > RT * 0.56 ? <path key={k} transform={`translate(${p.x} ${p.y}) rotate(${p.g}) scale(${p.s})`} d="M-1,-.3L-.2,-.9L.8,-.5L1,.4L.1,.9L-.8,.6Z" fill={k % 2 ? '#5e2413' : '#e2682a'} stroke={O} strokeWidth={0.12} opacity={0.85} /> : null)}
        <circle r={RT * 0.546} fill="url(#ext)" stroke="#a33a10" strokeWidth={16} />
        {PIEDRAS.map((p, k) => {const d = Math.hypot(p.x, p.y); if (d > RT * 0.52 || d < RT * 0.24) return null; const f = (t * 0.8 + rnd(k)) % 1; return <circle key={'b' + k} cx={p.x} cy={p.y} r={p.s * (0.6 + f)} fill="none" stroke="#fff0a8" strokeWidth={7} opacity={1 - f} />;})}
        {[0, 1, 2].map((k) => <circle key={'o' + k} r={RT * (0.27 + k * 0.085)} fill="none" stroke="#ffe08a" strokeOpacity={0.4} strokeWidth={20} strokeDasharray="300 190" transform={`rotate(${t * (k % 2 ? -22 : 26) + k * 40})`} />)}
        <circle r={RT * 0.19 * (1 + Math.sin(t * 9) * 0.015)} fill="url(#nuc)" stroke="#d98412" strokeWidth={18} />
        {/* túnel ya cavado */}
        <rect x={-RT * 0.01 - (R * 0.86) / zc} y={-RT * 1.03} width={(R * 1.72) / zc + RT * 0.02} height={cy + RT * 1.03} fill="#1c0f08" stroke={O} strokeWidth={14 / zc} opacity={0.9} />
      </g>
      {Array.from({length: 22}, (_, k) => {const f = (t * (2.2 + rnd(k) * 1.5) + rnd(k + 7)) % 1, lado = k % 2 ? 1 : -1, d = [Math.sin(ang), Math.cos(ang)], s = 330 - f * 900, l = lado * (R * 1.0 + rnd(k + 3) * 60 + f * 90), X = px + d[0] * s + d[1] * l, Y = py + d[1] * s - d[0] * l; return <path key={k} transform={`translate(${X} ${Y}) rotate(${f * 500 + k * 40}) scale(${12 + rnd(k + 1) * 16})`} d="M-1,-.3L-.2,-.9L.8,-.5L1,.4L.1,.9L-.8,.6Z" fill={cal > 0.5 ? (k % 2 ? '#ffd65a' : '#ff8a2b') : k % 2 ? '#8a5a30' : '#b98350'} stroke={O} strokeWidth={0.14} opacity={1 - f * 0.6} />;})}
      <g transform={`translate(${px + Math.sin(ang) * R * 0.95} ${py + Math.cos(ang) * R * 0.95}) rotate(${rumbo})`}><Taladro t={t * 1.4} R={R} turbo={n === 2} /></g>
      {n === 2 && <g transform={`translate(${px} ${py}) rotate(${rumbo})`}>{[-0.7, 0, 0.7].map((x, k) => <path key={k} d={`M${x * R - R * 0.28},${-R * 0.8}Q${x * R},${-R * (2.3 + 0.35 * Math.sin(t * 40 + k * 2))} ${x * R + R * 0.28},${-R * 0.8}Z`} fill="#ffb02e" stroke={O} strokeWidth={6} />)}</g>}
    </svg>
    <Bola t={t} x={px} y={py} R={R} p={base(v.p)} relleno={FLG[v.p]} cara={n === 0 ? (cal > 0.25 ? 'grito' : 'miedo') : n === 1 ? (cal > 0.6 ? 'grito' : 'feliz') : 'decidido'} habla={habla} boca={habla ? boca : 0.5} manos={1.15} agita sudor={cal} semilla={2} rot={Math.sin(t * 17) * 6} delante={(rr) => <><Gorro p={v.p} R={rr} t={t} />{cal > 0.2 && [-0.8, -0.2, 0.5].map((x, k) => {const f = (t * 1.6 + k * 0.33) % 1; return <path key={k} d={`M${x * rr},${-rr * (0.95 + f * 0.7)}q${rr * 0.14},${-rr * 0.14} 0,${-rr * 0.28}t0,${-rr * 0.28}`} fill="none" stroke="#fff" strokeWidth={rr * 0.07} strokeLinecap="round" opacity={(1 - f) * cal} />;})}</>} />
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, rgba(255,150,30,0) 45%, rgba(255,70,0,${0.4 * cal}) 100%)`}} />
    <div style={{position: 'absolute', left: 90, right: 90, top: 130, height: 250, background: 'rgba(255,247,226,.96)', border: `6px solid ${O}`, borderRadius: 28, boxShadow: '0 12px 24px rgba(0,0,0,.35)', fontFamily: 'Rubik', fontWeight: 900, color: O, textAlign: 'center'}}>
      <div style={{fontSize: 46, marginTop: 14, color: cal > 0.4 ? '#d62f2a' : '#6b4426'}}>{nombre}</div>
      <div style={{fontSize: 92, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{miles(km)} km</div>
      <div style={{position: 'absolute', left: 34, right: 34, bottom: 22, height: 40, borderRadius: 20, background: '#e6d7ae', boxShadow: `0 0 0 5px ${O}`, overflow: 'hidden'}}><div style={{width: `${q * 100}%`, height: '100%', background: 'linear-gradient(90deg,#8a5a30,#e2682a 30%,#ffd84a 50%,#e2682a 70%,#8a5a30)', backgroundSize: '830px 100%'}} /></div>
      <div style={{position: 'absolute', right: 26, top: 14, fontSize: 40, color: '#d62f2a', fontVariantNumeric: 'tabular-nums'}}>{miles(Math.round(temp(r) / 100) * 100)} °C</div>
    </div>
  </AbsoluteFill>;
};
const Flotador: React.FC<{R: number; c?: string}> = ({R, c = '#e4573d'}) => <g><ellipse cy={R * 0.74} rx={R * 1.2} ry={R * 0.34} fill="none" stroke={O} strokeWidth={R * 0.34} /><ellipse cy={R * 0.74} rx={R * 1.2} ry={R * 0.34} fill="none" stroke="#fff" strokeWidth={R * 0.25} /><ellipse cy={R * 0.74} rx={R * 1.2} ry={R * 0.34} fill="none" stroke={c} strokeWidth={R * 0.25} strokeDasharray={`${R * 0.5} ${R * 0.5}`} /></g>;

// ---------- marcador fijo: quién sale dónde ----------
const MiniMar: React.FC<{t: number; R: number}> = ({t, R}) => <svg width={R * 2.3} height={R * 2.3} viewBox="-1.15 -1.15 2.3 2.3"><circle r={1} fill="#3f9ad0" stroke={O} strokeWidth={0.1} /><path d={`M-.8,${-0.1 + Math.sin(t * 4) * 0.05}q.2,-.25 .4,0t.4,0t.4,0t.4,0M-.6,.4q.2,-.25 .4,0t.4,0t.4,0`} fill="none" stroke="#fff" strokeWidth={0.14} strokeLinecap="round" /></svg>;
const Marcador: React.FC<{t: number}> = ({t}) => {
  const sale = VIAJE.map((v) => v.o + 0.45), e = suave((t - sale[0] + 0.3) / 0.3) * (1 - suave((t - e1.t0 + 0.35) / 0.25)) * VIAJE.reduce((a, v, i) => (i ? a * (1 - suave((t - v.i + 0.05) / 0.15) * (1 - suave((t - v.o - 0.28) / 0.2))) : a), 1); if (e <= 0) return null;
  const C3: [Quien, Quien | 'mar', string][] = cfg.c3;
  return <div style={{position: 'absolute', left: 40, top: 120, width: 1000, height: 226, opacity: e, transform: `translateY(${(1 - e) * -60}px)`, background: 'rgba(255,247,226,.96)', border: `6px solid ${O}`, borderRadius: 28, boxShadow: '0 12px 24px rgba(0,0,0,.35)', fontFamily: 'Rubik', fontWeight: 900, color: O, display: 'flex'}}>
    {C3.map(([a, b, n], i) => {const s = back((t - sale[i]) / 0.35), ya = t > sale[i]; return <div key={i} style={{position: 'relative', width: 329, borderLeft: i ? `5px dashed #cbb98a` : 'none'}}>
      <div style={{position: 'absolute', left: 14, top: 14, width: 120, height: 120}}><Bola t={t} x={60} y={62} R={50} p={base(a)} relleno={FLG[a]} cara={ya ? (i ? 'duda' : 'feliz') : 'neutral'} semilla={i} /></div>
      <svg style={{position: 'absolute', left: 138, top: 48}} width={56} height={56} viewBox="0 0 56 56"><path d="M4,20H30V6L52,28L30,50V36H4Z" fill="#ffb81f" stroke={O} strokeWidth={5} strokeLinejoin="round" /></svg>
      <div style={{position: 'absolute', left: 196, top: 14, width: 120, height: 120, transform: `scale(${ya ? s : 1})`}}>{!ya ? <div style={{fontSize: 92, lineHeight: '116px', textAlign: 'center', color: '#b9a36c', transform: `rotate(${Math.sin(t * 4 + i) * 8}deg)`}}>?</div> : b === 'mar' ? <MiniMar t={t} R={53} /> : <Bola t={t} x={60} y={62} R={50} p={base(b)} relleno={FLG[b]} cara="feliz" semilla={i + 3} />}</div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 12, textAlign: 'center', fontSize: n.length > 9 ? 34 : 44, lineHeight: 1, color: b === 'mar' ? '#1c6ea4' : '#b3201f', transform: `scale(${ya ? s : 0})`}}>{n}</div>
    </div>;})}
  </div>;
};

const OLAS: [number, number, number][] = Array.from({length: 170}, (_, k) => {const z = k % 4; return [z === 0 ? 4700 + rnd(k) * 2400 : z === 1 ? 2300 + rnd(k) * 1300 : z === 2 ? 600 + rnd(k) * 900 : 7900 + rnd(k) * 1300, z === 3 ? 1300 + rnd(k + 200) * 2700 : 2500 + rnd(k + 200) * 1500, 0.5 + rnd(k + 400) * 0.6];});
const REBANO: [number, number, number, number][] = [[-74, 26, 1.0, 1], [-96, -24, 0.85, 1], [70, 34, 1.0, -1], [98, -14, 0.85, -1], [38, 66, 1.1, -1], [-34, 74, 1.1, 1], [2, -58, 0.75, 1], [-132, 48, 0.9, 1]];
const FONDO: [number, number, number, number][] = [[-170, -30, 1.1, 1], [160, -40, 1.0, -1], [-70, -95, 0.9, 1], [80, -105, 0.95, -1], [-230, -110, 0.85, 1], [240, -120, 0.85, -1], [0, -150, 0.8, 1]];
const HASTA = [b1.t0 + 0.6, W('b3', 2) + 0.9, e1.t0 + 0.25];
const SALPICA: [Quien, number, number, number][] = cfg.sal;
const SALN: string[] = cfg.saln;
// silueta real del país, girada a su antípoda
const SOMBRA: string = ((cfg.sombra ?? []) as number[][][]).map((r) => 'M' + r.map(([lo, la]) => {const [x, y] = G(lo, la); return `${x.toFixed(0)},${y.toFixed(0)}`;}).join('L') + 'Z').join('');

const Vista: React.FC = () => {
  const t = useCurrentFrame() / FPS, c = camDe(t);
  // zambullida: la cámara se mete en el agujero; al salir, se aleja de él
  const vi = VIAJE.findIndex((v) => t >= v.i - 0.1 && t < v.o + DI + 0.05), v = vi >= 0 ? VIAJE[vi] : null;
  const ent = v ? cl((t - v.i) / DI) : 0, sal = v ? cl((t - v.o) / DI) : 0;
  const pr = proyector(c);
  const hab = TS.find((m) => t >= m.t0 && t <= m.t1);
  const boca = cl(0.4 + 0.35 * Math.sin(t * 23) + 0.25 * Math.sin(t * 37 + 1), 0.06);
  const esc = escZ(c.z);
  const items: {o: number; n: React.ReactNode}[] = [];
  type Op = {h?: number; rot?: number; mirar?: number; salto?: number; agua?: string; manos?: number; agita?: boolean; extra?: (R: number) => React.ReactNode; detras?: (R: number) => React.ReactNode; z?: number; hunde?: number; k?: string; sinSombra?: boolean};
  const poner = (p: Quien, X: number, Y: number, r: number, cara: Cara, o: Op = {}) => {
    const h = o.h ?? 0, g = pr(X, Y, 0), q = pr(X, Y, h); if (!g || !q || !dentro(q, 420)) return;
    const R = r * q.e * esc, habla = hab?.quien === p, paso = o.salto ? Math.abs(Math.sin(t * 8)) * R * 0.22 * o.salto : 0, som = Math.max(0.3, 1 - h / 500);
    items.push({o: g.y + (o.z ?? 0), n: <React.Fragment key={o.k ?? p}>
      {!o.sinSombra && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><ellipse cx={g.x} cy={g.y} rx={R * 0.95 * som} ry={R * 0.35 * som} fill="#1a1208" opacity={0.34} /></svg>}
      <Bola t={t} x={q.x} y={q.y - R * 0.92 - paso} R={R} p={base(p)} relleno={FLG[p]} cara={cara} habla={habla} boca={habla ? boca : 0} mirar={o.mirar ?? Math.sin(t * 1.4 + X) * 0.4} semilla={p.charCodeAt(0) % 7} rot={o.rot ?? Math.sin(t * 2.2 + X * 0.01) * 2.5} sudor={cara === 'nervioso' || cara === 'miedo' ? 1 : 0} manos={o.manos ?? (habla ? 0.75 : 0.35)} agita={o.agita} detras={o.detras} delante={(rr) => <>
        <Gorro p={p} R={rr} t={t} />
        {o.agua && <Flotador R={rr} c={o.agua} />}
        {o.extra?.(rr)}
      </>} />
    </React.Fragment>});
  };
  // bola montada en el taladro, sobre su agujero
  const perfora = (p: Quien, [X, Y]: [number, number], cara: Cara, hunde: number, turbo = false, agua?: string) => {
    const g = pr(X, Y, 0); if (!g || !dentro(g, 500)) return;
    const R = 62 * g.e * esc, vib = Math.sin(t * 63) * R * 0.03, baja = R * (0.15 + hunde * 2.4), habla = hab?.quien === p, y = g.y - R * 2.15 + baja;
    items.push({o: g.y, n: <React.Fragment key={'perf' + p}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
        <defs><clipPath id={'bc' + p}><path d={`M-4000,-4000H5000V${g.y}H${g.x + R * 0.86}A${R * 0.86},${R * 0.5} 0 0 1 ${g.x - R * 0.86},${g.y}H-4000Z`} /></clipPath></defs>
        <g clipPath={`url(#bc${p})`}><g transform={`translate(${g.x + vib} ${y + R * 0.95}) rotate(${Math.sin(t * 31) * 1.6})`}><Taladro t={t} R={R} turbo={turbo} /></g></g>
      </svg>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: hunde > 0.02 ? `path('M-4000,-4000H5000V${g.y + R * 0.2}H-4000Z')` : undefined}}><Bola t={t} x={g.x + vib} y={y} R={R} p={base(p)} relleno={FLG[p]} cara={cara} habla={habla} boca={habla ? boca : 0} manos={habla ? 0.95 : 0.6} semilla={p.charCodeAt(0) % 7} rot={Math.sin(t * 29) * 2.5} delante={(rr) => <><Gorro p={p} R={rr} t={t} />{agua && <Flotador R={rr} c={agua} />}</>} /></div>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>{Array.from({length: 20}, (_, k) => {const f = (t * (1.7 + rnd(k) * 0.8) + rnd(k + 40)) % 1, d = k % 2 ? 1 : -1, vx = d * (0.7 + rnd(k + 3) * 2.2) * R, X2 = g.x + d * R * 0.6 + vx * f, Y2 = g.y + R * 0.1 - Math.sin(Math.PI * f * 0.95) * R * (0.7 + rnd(k + 8) * 1.5); return <path key={k} transform={`translate(${X2} ${Y2}) rotate(${f * 400 * d}) scale(${R * (0.07 + rnd(k + 5) * 0.1)})`} d="M-1,-.3L-.2,-.9L.8,-.5L1,.4L.1,.9L-.8,.6Z" fill={k % 3 ? '#8a5a30' : '#c08a52'} stroke={O} strokeWidth={0.2} />;})}</svg>
    </React.Fragment>});
  };
  const fase = v && t < v.o ? -1 : 0; void fase;
  const [V1, V2, V3] = VIAJE;
  const ola = (R: number) => <g><path d={`M${-R * 1.35},${R * 0.62}q${R * 0.22},${-R * 0.2} ${R * 0.45},0t${R * 0.45},0t${R * 0.45},0t${R * 0.45},0t${R * 0.45},0t${R * 0.45},0V${R * 1.25}H${-R * 1.35}Z`} fill="#3f93c4" opacity={0.93} /><path d={`M${-R * 1.35},${R * 0.62}q${R * 0.22},${-R * 0.2} ${R * 0.45},0t${R * 0.45},0t${R * 0.45},0t${R * 0.45},0t${R * 0.45},0t${R * 0.45},0`} fill="none" stroke="#e6f7ff" strokeWidth={R * 0.08} strokeLinecap="round" /></g>;
  const tabla = (R: number) => <g transform={`rotate(${Math.sin(t * 2.1) * 6}) translate(0 ${R * 0.92})`} stroke={O} strokeWidth={R * 0.06}><ellipse rx={R * 1.55} ry={R * 0.26} fill="#ffd84a" /><path d={`M${-R * 1.4},0H${R * 1.4}`} stroke="#e4233b" strokeWidth={R * 0.09} /><path d={`M${R * 1.1},${R * 0.1}q${R * 0.3},${R * 0.2} ${R * 0.6},0`} fill="none" stroke="#e6f7ff" strokeWidth={R * 0.07} strokeLinecap="round" /></g>;
  const chorro = (g: {x: number; y: number; e: number}, s: number, key: string) => items.push({o: g.y - 5, n: <svg key={key} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}>{Array.from({length: 34}, (_, k) => {const f = s / (0.8 + rnd(k) * 0.5), q = f % 1, act = f < 1 || (s > 0.75 && f < 2.6), a = (rnd(k + 4) - 0.5) * 2.2, am = f < 1 ? 1 : 0.45; return act && <circle key={k} cx={g.x + a * 330 * q * g.e * 0.6} cy={g.y - Math.sin(Math.PI * q) * (240 + rnd(k + 6) * 420) * am} r={(16 + rnd(k + 8) * 20) * (1 - q * 0.5)} fill={k % 3 ? '#bfe6ff' : '#fff'} stroke={O} strokeWidth={4} />;})}</svg>});
  const fin = t > e1.t0 - 0.6;
  const caraDe = (p: Quien, d: Cara): Cara => (hab?.quien === p ? hab.cara : d);
  const animales = (A: [number, number], s: number, idx: number) => {const tipo = ANIM[idx]; if (!tipo) return; (tipo === 'pino' || tipo === 'monte' || tipo === 'iceberg' ? FONDO : tipo === 'aleta' ? REBANO.slice(0, 5) : REBANO).forEach(([x, y, e, d], k) => {const asusta = s > 0 ? Math.exp(-s * 2.2) : 0, X = A[0] + x * 0.75 * (1 + asusta * 0.35), Y = A[1] + y * 0.75 * (1 + asusta * 0.3), g = pr(X, Y, 0); if (g && dentro(g)) items.push({o: g.y, n: <svg key={'an' + idx + k} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><g transform={`translate(${g.x} ${g.y - (['pino', 'monte', 'iceberg', 'aleta'].includes(tipo) ? 0 : Math.abs(Math.sin(s * 9 + k)) * 40 * asusta * (s > 0 ? 1 : 0))})`}>{tipo === 'oveja' ? <Oveja t={t} s={g.e * 0.62 * e} d={d} k={k} /> : tipo === 'vaca' ? <Vaca t={t} s={g.e * 0.55 * e} d={d} k={k} /> : tipo === 'pinguino' ? <Pinguino t={t} s={g.e * 0.58 * e} d={d} k={k} /> : tipo === 'toro' ? <Toro t={t} s={g.e * 0.55 * e} d={d} k={k} /> : tipo === 'iceberg' ? <Iceberg t={t} s={g.e * 0.62 * e} k={k} /> : tipo === 'aleta' ? <Aleta t={t} s={g.e * 0.7 * e} d={d} k={k} /> : tipo === 'pino' ? <Pino t={t} s={g.e * 0.6 * e} k={k} /> : <Monte s={g.e * 0.55 * e} />}</g></svg>});});};
  const nieve = (A: [number, number], key: string) => {const g = pr(A[0], A[1], 0); if (g && dentro(g, 700)) items.push({o: 99999, n: <svg key={key} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}>{Array.from({length: 46}, (_, k) => {const f = (t * (0.35 + rnd(k) * 0.3) + rnd(k + 5)) % 1; return <circle key={k} cx={g.x + (rnd(k + 9) - 0.5) * 1100 + Math.sin(t * 2 + k) * 20} cy={g.y - 900 + f * 1400} r={5 + rnd(k + 2) * 7} fill="#fff" opacity={0.85} />;})}</svg>});};
  const destino = (v: typeof VIAJE[number], idx: number, hasta: number, R: Quien, RP: [number, number], rEnt: number) => {
    if (!(t > v.i + 0.6 && t < hasta)) return;
    const s = t - v.o - 0.1, u = cl(s / 0.75);
    if (v.mar) {
      if (s > 0) {const g = pr(v.a[0], v.a[1], 0); poner(v.p, v.a[0], v.a[1], 62, u < 1 ? 'grito' : caraDe(v.p, 'triste'), {k: 'tr' + idx, h: u < 1 ? Math.sin(Math.PI * u) * 240 : -16 + Math.sin(t * 5) * 5, rot: u < 1 ? mez(180, 360, ease(u)) : Math.sin(t * 6) * 9, agita: hab?.quien === v.p, manos: hab?.quien === v.p ? 1.15 : 0.5, sinSombra: true, extra: (RR) => u >= 1 && ola(RR)}); if (g && s < 2.4) chorro(g, s, 'chorro' + idx);}
      animales(v.a, s, idx); if (v.hielo) nieve(v.a, 'nieve' + idx);
      const su = t - rEnt, ll = ease(cl(su / 0.55)); if (su > 0) poner(R, RP[0] + 230 * (1 - ll), RP[1] + 20 * (1 - ll), 58, caraDe(R, 'chulo'), {k: 'r' + idx, h: 10 + Math.sin(t * 3.1) * 9, rot: -8 * (1 - ll) + Math.sin(t * 2.3) * 7, mirar: -0.9, sinSombra: true, manos: hab?.quien === R ? 1 : 0.4, extra: tabla});
    } else {
      if (s > 0) poner(v.p, v.a[0] + 6 * suave(u), v.a[1] + 3, 46, u < 1 ? 'grito' : caraDe(v.p, 'duda'), {k: 'tr' + idx, h: Math.sin(Math.PI * u) * 150 * (u < 1 ? 1 : 0), rot: u < 1 ? mez(180, 360, ease(u)) : undefined, z: 3, mirar: Math.sin(t * 5) * 0.8});
      animales(v.a, s, idx); if (ANIM[idx] === 'pino' || v.hielo) nieve(v.a, 'nieve' + idx);
      const su = t - rEnt, sp = cl(su / 0.35); if (su > 0) poner(R, RP[0], RP[1], 44 * back(sp), caraDe(R, 'chulo'), {k: 'r' + idx, mirar: 0.8, h: (1 - sp) * 220 + (hab?.quien === R ? Math.abs(Math.sin(t * 6)) * 16 : 0), rot: (1 - sp) * 200 + Math.sin(t * 3) * 6, manos: hab?.quien === R ? 0.9 : 0.4});
    }
  };
  // ---- salida 1 (principio y final)
  if (t < V1.i + 0.6 || fin) {
    perfora(V1.p, JA, fin ? 'feliz' : t < h2.t0 ? 'decidido' : t < V1.i - 0.25 ? 'chulo' : 'grito', fin ? 0 : 1.15 * Math.pow(cl((t - V1.i + 0.22) / 0.5), 2));
    poner(MOF, JA[0] + 150, JA[1] - 60, 54, caraDe(MOF, 'risa'), {salto: !fin && t > h2.t0 ? 1 : 0.4, mirar: -0.8, manos: 0.7, rot: Math.sin(t * 4.4) * 8});
    poner(ESP, JA[0] - 175, JA[1] + 70, 44, 'duda', {mirar: 0.8, rot: Math.sin(t * 2.7) * 7, h: Math.abs(Math.sin(t * 2.3)) * 10});
  }
  destino(V1, 0, b1.t0 + 0.6, RES[0], RPOS[0], a3.t0 - 0.55);
  // ---- salida 2
  if (t > a3.t0 && t < V2.i + 0.6) {
    perfora(V2.p, CL, t > V2.i - 0.2 ? 'feliz' : 'decidido', 1.15 * Math.pow(cl((t - V2.i + 0.22) / 0.5), 2));
    const emp = cl((t - W('b1', 0)) / 0.45), e = ease(emp);
    poner(MOF2, CL[0] - 200 - 40 * e, CL[1] + 10, 50, caraDe(MOF2, 'risa'), {mirar: 0.8, h: Math.sin(Math.PI * emp) * 50, rot: Math.sin(t * 4) * 6});
  }
  if (cfg.volcan && t > a3.t0 && t < V2.i + 0.6) {const g = pr(CL[0], CL[1] - 14, 0); if (g && dentro(g)) items.push({o: g.y - 300, n: <svg key="volcan" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><g transform={`translate(${g.x} ${g.y})`}><Volcan t={t} s={g.e * 1.5} /></g></svg>});}
  destino(V2, 1, W('b3', 2) + 0.9, RES[1], RPOS[1], b2.t0 - 0.3);
  // ---- salida 3 (turbo)
  if (t > b3.t1 - 0.5 && t < V3.i + 0.6) {
    perfora(V3.p, KT, t < c1.t0 ? 'decidido' : t > V3.i - 0.2 ? 'grito' : 'chulo', 1.15 * Math.pow(cl((t - V3.i + 0.22) / 0.5), 2), true);
    poner(ESP3, KT[0] - 210, KT[1] + 60, 50, caraDe(ESP3, 'duda'), {mirar: 0.8, rot: Math.sin(t * 2.6) * 7});
  }
  destino(V3, 2, e1.t0 + 0.25, RES[2], RPOS[2], c3.t0 - 0.45);
  if (t > d1.t0 - 0.3 && t < e1.t0 + 0.25) SALPICA.forEach(([p, lo, la, r], k) => {const s2 = t - d1.t0 - r + 0.1, [X, Y] = G(lo, la), u2 = cl(s2 / 0.6); if (s2 <= 0) return; poner(p, X, Y, 36, u2 < 1 ? 'grito' : 'nervioso', {k: 'sal' + k, h: u2 < 1 ? Math.sin(Math.PI * u2) * 420 : Math.sin(t * 5 + k) * 8, rot: u2 < 1 ? 180 + 180 * u2 : Math.sin(t * 5 + k) * 8, sinSombra: true, agua: ['#ffb81f', '#e4233b', '#1fae6a', '#6ab7ea'][k], manos: 1}); const g = pr(X, Y, 0); if (g && s2 < 0.8) items.push({o: g.y + 1, n: <svg key={'ch' + k} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}>{Array.from({length: 12}, (_, j) => {const q = s2 / 0.8, a = (rnd(j + k * 9) - 0.5) * 2; return <circle key={j} cx={g.x + a * 130 * q} cy={g.y - Math.sin(Math.PI * q) * (60 + rnd(j + 3) * 130)} r={11 * (1 - q * 0.6)} fill="#dff4ff" stroke={O} strokeWidth={3} />;})}</svg>}); if (g && u2 >= 1) items.push({o: g.y + 2, n: <div key={'et' + k} style={{position: 'absolute', left: g.x, top: g.y + 30, transform: `translate(-50%,0) scale(${back((s2 - 0.6) / 0.3)})`, background: '#fff6df', border: `4px solid ${O}`, borderRadius: 12, padding: '2px 12px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 30, color: '#b3201f', whiteSpace: 'nowrap'}}>{SALN[k]}</div>});});
  items.sort((a, b) => a.o - b.o);
  // plano general: línea Madrid <-> Nueva Zelanda
  const gen = cl((t - W('b3', 2) - 0.25) / 0.3) * (1 - suave((t - b3.t1 - 0.1) / 0.2)), pE = pr(...CL), pZ = pr(...CN);
  const ondas: [number, number][] = [[V1.o + 0.1, 24], [V2.o + 0.1, 20], [V3.o + 0.1, 18], [V1.i - 0.05, 14]];
  const golpe = ondas.reduce((a, [q, f]) => a + (t > q ? Math.exp(-(t - q) * 9) * Math.sin((t - q) * 52) * f : 0), 0) + (t < V1.i || t > FIN - 0.5 ? Math.sin(t * 57) * 2 : 0);
  const centro = v ? pr(...(t < v.o ? v.de : v.a)) : null;
  const zum = v ? (t < v.o ? 1 + 1.6 * Math.pow(ent, 2.2) : 1 + 0.9 * Math.pow(1 - sal, 2.5)) : 1;
  const verTunel = v && t >= v.i && t < v.o + DI;
  const rad = v ? (t < v.o ? 1500 * Math.pow(ent, 1.7) : 1500) : 0, radS = 1500 * Math.pow(sal, 1.6); // al salir se abre un círculo de luz
  const verMapa = !v || ent < 1 || sal > 0;
  const mapa = <AbsoluteFill style={{transform: `translate(${golpe * 0.4}px, ${golpe}px) scale(${zum})`, transformOrigin: centro ? `${centro.x}px ${centro.y}px` : '50% 50%', background: '#2c6892', overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, perspective: PERSP, perspectiveOrigin: `540px ${c.sy ?? 930}px`}}>
      <div style={{position: 'absolute', left: 540, top: c.sy ?? 930, width: 0, height: 0, transformOrigin: '0 0', transform: `rotateX(${c.inc}deg) rotateZ(${c.rot}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`}}>
        <Img src={staticFile('shorts/fondo_mundo.jpg')} style={{position: 'absolute', left: -3200, top: -4600, width: MW + 6400, height: MH + 9200, maxWidth: 'none'}} />
        <Img src={staticFile('shorts/region_dig.jpg')} style={{position: 'absolute', left: 0, top: 0, width: MW, height: MH, maxWidth: 'none', WebkitMaskImage: 'linear-gradient(to bottom, transparent, #000 6%, #000 92%, transparent)'}} />
        {((cfg.parches ?? []) as [string, number, number, number, number][]).map(([f, x, y, w, h]) => <Img key={f} src={staticFile('shorts/parches/' + f)} style={{position: 'absolute', left: x, top: y, width: w, height: h, maxWidth: 'none', WebkitMaskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)'}} />)}
        <svg width={MW} height={MH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {Array.from({length: 34}, (_, k) => <line key={'m' + k} x1={wx(-130 + k * 10)} x2={wx(-130 + k * 10)} y1={0} y2={MH} stroke="#fff" strokeOpacity={0.12} strokeWidth={3} />)}
          {Array.from({length: 12}, (_, k) => <line key={'p' + k} y1={wy(-50 + k * 10)} y2={wy(-50 + k * 10)} x1={0} x2={MW} stroke="#fff" strokeOpacity={k === 5 ? 0.35 : 0.12} strokeWidth={3} strokeDasharray={k === 5 ? '26 18' : undefined} />)}
          {OLAS.map(([X, Y, g], k) => {const d = Math.sin(t * 2.2 + k) * 12; return <path key={'o' + k} d={`M${X + d - 34 * g},${Y} q${17 * g},${-15 * g} ${34 * g},0 t${34 * g},0`} fill="none" stroke="#bfe6ff" strokeOpacity={0.3 + 0.2 * Math.sin(t * 3 + k * 2)} strokeWidth={5} strokeLinecap="round" />;})}
          {(cfg.hielos as [number, number][][]).map((r, k) => <path key={'hi' + k} d={'M' + r.map((q) => G(...q).map((z) => z.toFixed(0)).join(',')).join('L') + 'Z'} fill="#eef6fa" stroke="#b9d9ea" strokeWidth={9} strokeLinejoin="round" />)}
          {SOMBRA && t > d1.t0 - 0.35 && t < e1.t0 + 0.4 && <g opacity={suave((t - d1.t0 + 0.35) / 0.4)}><path d={SOMBRA} fill={cfg.colS} fillOpacity={0.5} stroke="#fff" strokeWidth={9 / Math.max(0.3, cfg.ovz)} strokeLinejoin="round" strokeDasharray={`${30 / cfg.ovz * 0.6} ${16 / cfg.ovz * 0.6}`} /></g>}
          {VIAJE.map((v, k) => v.mar && t > v.o - 0.3 && t < HASTA[k] && <g key={'mar' + k}>{ANIM[k] !== 'iceberg' && ANIM[k] !== 'aleta' && cfg.ballena[k] && <Ballena t={t + k} x={v.a[0] + cfg.ballena[k][0]} y={v.a[1] + cfg.ballena[k][1]} />}{cfg.barco[k] && <Barco t={t + k} x={v.a[0] + cfg.barco[k][0]} y={v.a[1] + cfg.barco[k][1]} />}</g>)}
          {(cfg.isla ?? []).map((v: number, k: number) => v && t > VIAJE[k].o - 0.4 ? <g key={'is' + k} transform={`translate(${VIAJE[k].a[0]} ${VIAJE[k].a[1]})`} strokeLinejoin="round">{[[1.16, '#8fd0dc', 0], [1.0, '#e9d7a0', 7], [0.88, '#7fae58', 0], [0.62, '#93c069', 0]].map(([q, col, sw], j) => <path key={j} d={'M' + Array.from({length: 40}, (_, a) => {const g = (a / 40) * Math.PI * 2, r = 1 + 0.1 * Math.sin(g * 3 + k * 2) + 0.07 * Math.sin(g * 5 + 1) + 0.03 * Math.sin(g * 11); return `${(Math.cos(g) * 158 * r * (q as number)).toFixed(1)},${(Math.sin(g) * 108 * r * (q as number) + 10).toFixed(1)}`;}).join('L') + 'Z'} fill={col as string} stroke={sw ? '#a5854c' : 'none'} strokeWidth={sw as number} />)}</g> : null)}
          {boquete(...JA, t < V1.i + 0.6 || fin ? 0.85 + 0.3 * cl(t / V1.i) * (fin ? 0 : 1) : 1, 1)}{t > a3.t0 && !cfg.volcan && boquete(...CL, 0.85, 7)}{t > b3.t0 && boquete(...KT, 0.85, 9)}
          {VIAJE.map((v, k) => v.mar ? t < HASTA[k] && <g key={'d' + k}>{t > v.o - 0.2 && remolino(...v.a, back((t - v.o) / 0.3) * 1.3, t, k * 2 + 2)}{remolino(...RPOS[k], cl((t - [a3, b2, c3][k].t0 + 0.5) / 0.3), t + k, k + 11)}</g> : t > v.o - 0.4 && <g key={'d' + k}>{boquete(...v.a, 0.68 * back((t - v.o + 0.02) / 0.25), k * 2 + 6)}</g>)}
        </svg>
      </div>
    </div>
    {items.map((i) => i.n)}
    {gen > 0 && pE && pZ && <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920} opacity={gen}>
      <path d={`M${pE.x},${pE.y}Q${(pE.x + pZ.x) / 2},${pE.y + 620} ${pZ.x},${pZ.y}`} fill="none" stroke={O} strokeWidth={22} strokeLinecap="round" /><path d={`M${pE.x},${pE.y}Q${(pE.x + pZ.x) / 2},${pE.y + 620} ${pZ.x},${pZ.y}`} fill="none" stroke="#ffd84a" strokeWidth={11} strokeDasharray="30 22" strokeDashoffset={-t * 200} strokeLinecap="round" />
      {[pE, pZ].map((p, k) => <circle key={k} cx={p.x} cy={p.y} r={20 + 5 * Math.sin(t * 9)} fill="#e4233b" stroke="#fff" strokeWidth={8} />)}
    </svg>}
    {gen > 0 && pE && pZ && ([[cfg.gen[0], Math.min(Math.max(pE.x, 220), 860), pE.y + 90, '#3c3b6e'], [cfg.gen[1], Math.min(Math.max(pZ.x, 220), 860), pZ.y - 90, '#1d6fa8']] as [string, number, number, string][]).map(([n, x, y, col]) => <div key={n} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back(gen)})`, background: '#fff6df', border: `6px solid ${O}`, borderRadius: 16, padding: '6px 22px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 50, color: col, whiteSpace: 'nowrap', boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>{n}</div>)}
  </AbsoluteFill>;
  const tit = t < h2.t1 ? 1 - suave((t - h2.t1 + 0.4) / 0.25) : t > FIN - 0.3 ? suave((t - FIN + 0.3) / 0.25) : 0;
  return (
    <AbsoluteFill style={{background: '#2c6892', overflow: 'hidden'}}>
      {verMapa && !(v && t < v.o && ent >= 1) && mapa}
      {verTunel && <AbsoluteFill style={ent < 1 && centro ? {clipPath: `circle(${rad}px at ${centro.x}px ${centro.y}px)`} : {WebkitMaskImage: `radial-gradient(circle at 540px 700px, transparent ${radS}px, #000 ${radS + 30}px)`}}><Tunel t={t} v={v!} n={vi} boca={boca} habla={hab?.quien === v!.p} /></AbsoluteFill>}
      {v && sal > 0 && sal < 1 && <AbsoluteFill style={{background: `radial-gradient(circle at 540px 700px, rgba(255,250,220,${0.75 * (1 - sal)}) 0, rgba(255,250,220,0) ${300 + 900 * sal}px)`}} />}
      <Marcador t={t} />
      {tit > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 118, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: cfg.tnom.length > 9 ? 66 : cfg.tnom.length > 8 ? 74 : 80, lineHeight: 1.05, color: '#fff', WebkitTextStroke: `20px ${O}`, paintOrder: 'stroke fill', opacity: tit, textShadow: '0 12px 22px rgba(0,0,0,.4)'}}>IF YOU DIG FROM <span style={{color: cfg.tcol}}>{cfg.tnom}</span><br /><span style={{fontSize: 106, color: '#ffd84a'}}>WHERE DO YOU LAND?</span></div>}
      {t > W('d1', 0) + 0.1 && t < e1.t0 + 0.1 && <div style={{position: 'absolute', left: 0, right: 0, top: 1130, textAlign: 'center', transform: `scale(${back((t - W('d1', 0) - 0.1) / 0.3) * (1 - suave((t - e1.t0 + 0.2) / 0.2))})`}}><span style={{display: 'inline-block', background: '#fff6df', border: `6px solid ${O}`, borderRadius: 26, padding: '12px 30px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 46, lineHeight: 1.15, color: '#1c6ea4', boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>{(cfg.card as [string, number][][]).map((l, i) => <React.Fragment key={i}>{i > 0 && <br />}{l.map(([x, r], k) => <span key={k} style={{color: r ? '#d62f2a' : undefined}}>{x}</span>)}</React.Fragment>)}</span></div>}
      {t > W('e1', 1) && <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', transform: `scale(${back((t - W('e1', 1)) / 0.3) * (1 - suave((t - FIN + 0.2) / 0.15))})`}}><span style={{display: 'inline-block', background: '#ffd84a', border: `6px solid ${O}`, borderRadius: 26, padding: '14px 34px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 58, lineHeight: 1.1, color: O, boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>Comment your country 👇</span></div>}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(20,10,0,.42) 100%)'}} />
      {VIAJE.map((v, k) => {const d = cfg.dist?.[k]; if (!d) return null; const q0 = [a3, b3, c3][k].t0 - (k === 1 ? 0 : 0.05), q1 = k === 0 ? a3.t1 + 0.1 : k === 1 ? Math.min(b3.t1, W('b3', 2)) : d1.t0 - 0.3, e2 = back((t - (k === 1 ? b2.t0 + 0.25 : q0)) / 0.3) * (1 - suave((t - q1) / 0.2)); return e2 > 0 && t < q1 + 0.25 && <div key={'dist' + k} style={{position: 'absolute', left: 0, right: 0, top: 385, textAlign: 'center', transform: `scale(${e2})`}}><span style={{display: 'inline-block', background: '#ffd84a', border: `6px solid ${O}`, borderRadius: 24, padding: '8px 30px 10px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 38, lineHeight: 1.1, color: O, boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>{d[0]}<br /><span style={{fontSize: 66, color: '#d62f2a'}}>{d[1]}</span></span></div>;})}
      {cfg.iss && t > d1.t0 - 0.1 && t < e1.t0 + 0.1 && (() => {const u = (t - d1.t0 + 0.1) / (e1.t0 - d1.t0 + 0.2), x = mez(-160, 1240, u), y = 640 - Math.sin(Math.PI * u) * 130; return <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}><g transform={`translate(${x} ${y}) rotate(${-14 + 28 * u}) scale(1.5)`} stroke={O} strokeWidth={5} strokeLinejoin="round">{[-1, 1].map((l) => <g key={l}>{[0, 1].map((j) => <g key={j}><rect x={l > 0 ? 34 + j * 44 : -72 - j * 44} y={-52} width={38} height={104} fill="#2f5fae" />{[-26, 0, 26].map((q) => <line key={q} x1={l > 0 ? 34 + j * 44 : -72 - j * 44} x2={l > 0 ? 72 + j * 44 : -34 - j * 44} y1={q} y2={q} stroke="#9cc3ff" strokeWidth={3} />)}</g>)}</g>)}<rect x={-116} y={-7} width={232} height={14} fill="#c9d2da" /><rect x={-24} y={-40} width={48} height={80} rx={16} fill="#f4f6f8" /><circle cy={-12} r={9} fill="#7cc6ee" /><circle cy={14} r={9} fill="#7cc6ee" /></g></svg>;})()}
      <Subs t={t} />
    </AbsoluteFill>
  );
};

return {Comp: Vista, DUR: DURACION};
};
