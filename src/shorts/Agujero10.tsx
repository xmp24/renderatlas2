// Short 10: «Semua orang Indonesia gandengan tangan, sampai ke Bulan?» (1080x1920, 60 fps). Todo cuelga de los tiempos de la voz.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {O} from '../comun/ui';
import {Bola} from '../demos/comun';
import {Cara} from '../Ball';
import {RB} from './CabeMundo';
import S from './s10.json';
import D from './s10_dur.json';
import P from './s10_pal.json';
import GEO from './s10_geo.json';

const FPS = 60;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = (v: number) => {const x = cl(v); return x * x * (3 - 2 * x);};
const suave5 = (v: number) => {const x = cl(v); return x * x * x * (x * (6 * x - 15) + 10);};
const ease = (v: number) => 1 - Math.pow(1 - cl(v), 3);
const back = (v: number) => {const x = cl(v), c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);};
const mez = (a: number, b: number, u: number) => a + (b - a) * u;
const pulso = (t: number, t0: number, d = 0.35) => (t >= t0 && t < t0 + d ? Math.sin(((t - t0) / d) * Math.PI) : 0);
const rnd = (s: number) => {const x = Math.sin(s * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x);};
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const PAL = P as Record<string, number[]>, DU = D as Record<string, number>;
type T = {id: string; quien: string; cara: Cara; texto: string; t0: number; t1: number};
const TS: T[] = (() => {let t = 0; return (S.msgs as {id: string; quien: string; cara: string; antes: number; texto: string}[]).map((m) => {t += m.antes; const r = {id: m.id, quien: m.quien, cara: m.cara as Cara, texto: m.texto, t0: t, t1: t + DU[m.id]}; t += DU[m.id] + 0.06; return r;});})();
const L = (id: string) => TS.find((m) => m.id === id)!;
const W = (id: string, n: number) => L(id).t0 + (PAL[id][n] ?? 0);
const FIN = TS[TS.length - 1].t1 + 0.55;
const DUR = Math.ceil(FIN * FPS);
const [h2, h3, a1, a2, b1, b2, b3, c1, c2, c3, c4, d1, d2, e1] = ['h2', 'h3', 'a1', 'a2', 'b1', 'b2', 'b3', 'c1', 'c2', 'c3', 'c4', 'd1', 'd2', 'e1'].map(L);

// ---------- datos (ONU, WPP 2024, estimación 2026; 1,5 m por persona) ----------
const LUNA = 384400, KM = {my: 54578, jp: 183642, ru: 215091, id: 431830};
const RT = 6371, RL = 1737;

// ---------- parte 1 y final: mapa ----------
const E = GEO.E, RC = GEO.rect, MW = (RC[1] - RC[0]) * E, MH = (RC[3] - RC[2]) * E, [AX, AY] = GEO.anc;
const G = (lo: number, la: number) => {const q = Math.PI / 180, l = (lo - GEO.C[0]) * q, f = la * q, f0 = GEO.C[1] * q, k = Math.sqrt(2 / (1 + Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l))) * 6371;
  return {X: (k * Math.cos(f) * Math.sin(l) - RC[0]) * E, Y: (-k * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l)) - RC[2]) * E};};
const JKT = G(110.3, -7.3), MAL = G(100.6, 5.2), IND = G(79, 21), AUS = G(133, -25);
type Cam = {x: number; y: number; z: number; inc: number; rot: number; sy: number};
const PERSP = 1700;
const C = (x: number, y: number, z: number, inc: number, rot: number, sy = 980): Cam => ({x, y, z, inc, rot, sy});
const entre = (a: Cam, b: Cam, u: number): Cam => ({x: mez(a.x, b.x, u), y: mez(a.y, b.y, u), z: a.z * Math.pow(b.z / a.z, u), inc: mez(a.inc, b.inc, u), rot: mez(a.rot, b.rot, u), sy: mez(a.sy, b.sy, u)});
const GAS = W('a2', 5) - 0.05;               // «Gas!»: despega la cadena
const NUBE1 = GAS + 0.62, NUBE2 = e1.t0 - 0.42; // centros de las dos cortinas de nubes
const INI = (t: number) => C(JKT.X + 55, JKT.Y - 20, 1.75 + t * 0.035, 50, -5 + t * 1.6, 1240);
const SEGS: {a: number; d: number; f: (d: number) => Cam}[] = [
  {a: h2.t0 - 0.12, d: 0.45, f: (d) => C(JKT.X - 25, JKT.Y - 60, 1.95 + d * 0.08, 46, 3 + d * 2, 1130)},
  {a: h3.t0 - 0.12, d: 0.42, f: (d) => C(JKT.X + 25, JKT.Y - 20, 2.0 + d * 0.08, 48, -4 - d, 1200)},
  {a: a1.t0 - 0.3, d: 0.6, f: (d) => C(AX + 10, AY + 20, 1.36 + d * 0.035, 36, -2 + d * 1.5, 960)},
  {a: a2.t0 - 0.2, d: 0.55, f: (d) => C(JKT.X + 30, JKT.Y - 20, 1.9 + d * 0.07, 50, 3 - d * 2, 1230)},
  {a: GAS - 0.02, d: 0.8, f: () => C(JKT.X + 10, JKT.Y - 10, 1.5, 58, 0, 1900)},
];
const camCruda = (t: number): Cam => {
  if (t > NUBE2) {const d = t - NUBE2, u = suave5((t - (FIN - 0.8)) / 0.78), a = C(IND.X, IND.Y - 30, 1.75 + d * 0.07, 44, -4 + d * 2, 960); return entre(a, INI(0), u);}
  let c = INI(t); for (const s of SEGS) if (t > s.a) c = entre(c, s.f(Math.min(t - s.a, 5)), suave5((t - s.a) / s.d)); return c;
};
const camDe = (t: number): Cam => {const r = {x: 0, y: 0, z: 0, inc: 0, rot: 0, sy: 0}; let n = 0; const lado = t > NUBE2;
  for (let k = -6; k <= 6; k++) {const q = t + k * 0.03, u = lado ? Math.max(NUBE2 + 1e-4, q) : Math.min(NUBE2, Math.max(0, q)), c = camCruda(u), w = Math.exp(-(k * k) / 14); n += w; r.x += c.x * w; r.y += c.y * w; r.z += Math.log(c.z) * w; r.inc += c.inc * w; r.rot += c.rot * w; r.sy += c.sy * w;}
  return {x: r.x / n, y: r.y / n, z: Math.exp(r.z / n), inc: r.inc / n, rot: r.rot / n, sy: r.sy / n};};
const proyector = (c: Cam) => {const r = (c.rot * Math.PI) / 180, i = (c.inc * Math.PI) / 180, cr = Math.cos(r), sr = Math.sin(r), ci = Math.cos(i), si = Math.sin(i);
  return (X: number, Y: number, h = 0) => {const dx = (X - c.x) * c.z, dy = (Y - c.y) * c.z, x = dx * cr - dy * sr, y = dx * sr + dy * cr, hh = h * c.z, den = PERSP - (y * si + hh * ci); if (den < 160) return null; const f = PERSP / den; return {x: 540 + x * f, y: c.sy + (y * ci - hh * si) * f, e: f * c.z};};};

// personita rojiblanca de la cadena
const Mini: React.FC<{x: number; y: number; r: number; k: number; t: number; col?: [string, string]; brazos?: boolean; rot?: number}> = ({x, y, r, k, t, col = ['#e4233b', '#fbfbf7'], brazos, rot = 0}) => {
  const p = (t * 1.1 + k * 0.37) % 3.1 < 0.1 ? 0.15 : 1, m = 0.5 + 0.5 * Math.sin(t * 6 + k * 1.9);
  return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${r.toFixed(2)})`}>
    {brazos && <path d="M0,-.9V-1.5M0,.9V1.5" stroke={O} strokeWidth={0.42} strokeLinecap="round" />}{brazos && <path d="M0,-.9V-1.5M0,.9V1.5" stroke="#fff" strokeWidth={0.2} strokeLinecap="round" />}
    <circle r={1} fill={col[1]} /><path d="M-1,0A1,1 0 0 1 1,0Z" fill={col[0]} /><circle r={1} fill="none" stroke={O} strokeWidth={0.17} />
    <ellipse cx={-0.34} cy={-0.06} rx={0.25} ry={0.3 * p} fill="#fff" stroke={O} strokeWidth={0.07} /><ellipse cx={0.34} cy={-0.06} rx={0.25} ry={0.3 * p} fill="#fff" stroke={O} strokeWidth={0.07} /><circle cx={-0.3} cy={-0.06} r={0.11 * p} fill={O} /><circle cx={0.38} cy={-0.06} r={0.11 * p} fill={O} />
    <ellipse cx={0.02} cy={0.45} rx={0.2} ry={0.06 + 0.13 * m} fill="#7a1420" stroke={O} strokeWidth={0.06} />
  </g>;
};
const LUNAF = (R: number) => <g><rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#dcd9cf" /><path d={`M${-R},${R}V0Q${-R * 0.2},${R * 0.9} ${R},${R * 0.75}V${R}Z`} fill="#bdb9ac" />{[[-0.62, -0.5, 0.2], [0.55, -0.62, 0.15], [0.74, 0.28, 0.19], [-0.72, 0.36, 0.14], [0.1, -0.84, 0.1], [0.2, 0.82, 0.17]].map(([x, y, r], k) => <g key={k}><circle cx={x * R} cy={y * R} r={r * R} fill="#aaa698" /><circle cx={x * R + r * R * 0.18} cy={y * R + r * R * 0.2} r={r * R * 0.78} fill="#c6c2b5" /></g>)}</g>;

const Nubes: React.FC<{t: number; c: number; baja: boolean}> = ({t, c, baja}) => {const u = (t - c + 0.55) / 1.1; if (u <= 0 || u >= 1) return null; const y = mez(-2600, 2600, u) * (baja ? 1 : -1);
  return <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}><g transform={`translate(0 ${y})`}><rect x={-50} y={-50} width={1180} height={2020} fill="#eef7fd" />
    {[0, 1].map((q) => Array.from({length: 9}, (_, k) => {const r = 150 + rnd(k + q * 20) * 110; return <circle key={q * 10 + k} cx={k * 140 - 20} cy={q ? 1960 : -30} r={r} fill={k % 2 ? '#eef7fd' : '#fff'} />;}))}
    {Array.from({length: 26}, (_, k) => <ellipse key={k} cx={rnd(k) * 1080} cy={60 + rnd(k + 9) * 1800} rx={150 + rnd(k + 3) * 160} ry={60 + rnd(k + 5) * 60} fill={k % 2 ? '#fff' : '#d8ebf7'} />)}</g></svg>;};
const Ola: React.FC<{t: number}> = ({t}) => <>{Array.from({length: 90}, (_, k) => {const Z = [[84.9, 96.6, -11.4, -0.6], [129, 141.2, 13.6, 24.6], [107.5, 121.6, -44.7, -33.2], [74.5, 91.7, -30, -15], [106, 122, -18, -11]][k % 5], g = G(Z[0] + rnd(k) * (Z[1] - Z[0]), Z[2] + rnd(k + 200) * (Z[3] - Z[2])), s = 0.5 + rnd(k + 400) * 0.6, d = Math.sin(t * 2.2 + k) * 12; return <path key={k} d={`M${g.X + d - 34 * s},${g.Y} q${17 * s},${-15 * s} ${34 * s},0 t${34 * s},0`} fill="none" stroke="#bfe6ff" strokeOpacity={0.3 + 0.2 * Math.sin(t * 3 + k * 2)} strokeWidth={5} strokeLinecap="round" />;})}</>;
const Barco: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => <g transform={`translate(${x + t * 3} ${y + Math.sin(t * 2) * 6}) rotate(${Math.sin(t * 1.8) * 5}) scale(.8)`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-58,0 L58,0 L38,34 L-40,34 Z" fill="#a9653a" /><line x1={0} x2={0} y1={0} y2={-96} /><path d="M6,-92 Q62,-50 6,-12 Z" fill="#fff6df" /><path d="M-6,-80 Q-46,-44 -6,-12 Z" fill="#e4573d" /></g>;

const s3 = Math.sqrt(3) / 2, HX = [[0, -1], [s3, -0.5], [s3, 0.5], [0, 1], [-s3, 0.5], [-s3, -0.5]], R0 = GEO.s;
const hexEn = (X: number, Y: number, r: number) => 'M' + HX.map(([a, b]) => `${(X + a * r).toFixed(1)},${(Y + b * r).toFixed(1)}`).join('L') + 'Z';
const HEX = (GEO.hex as number[][]).map(([X, Y], i) => ({d: hexEn(X, Y, R0 * 0.965), X, Y, i, f: 0.72 * cl((X - AX + 340) / 690) + 0.28 * rnd(i * 3)}));
const IDP = (GEO.es as number[][][]).map((r) => 'M' + r.map((q) => q.join(',')).join('L') + 'Z').join('');
const GENTE = (GEO.gente as number[][]).map(([X, Y], i) => ({X, Y, i, f: 0.72 * cl((X - AX + 340) / 690) + 0.28 * rnd(i * 7)})).sort((a, b) => a.Y - b.Y);
const CU0 = a1.t0 - 0.12, CU1 = a1.t1 - 0.35, cuenta = (t: number) => suave((t - CU0) / (CU1 - CU0));
const CONJ = (id: string, t: number) => {const h = TS.find((m) => t >= m.t0 && t <= m.t1); return h?.quien === id ? h : null;};

const Mapa: React.FC<{t: number}> = ({t}) => {
  const c = camDe(t), pr = proyector(c), fin = t > NUBE2, boca = cl(0.4 + 0.35 * Math.sin(t * 23) + 0.25 * Math.sin(t * 37 + 1), 0.06);
  const cta = fin ? 0 : cuenta(t);
  const golpes = [h3.t1 + 0.02, GAS + 0.05], golpe = golpes.reduce((a, q) => a + (t > q ? Math.exp(-(t - q) * 8) * Math.sin((t - q) * 52) * 18 : 0), 0);
  // torre de gente: al principio 6 (la bola de Indonesia va encima); con «Gas!» sale disparada
  const gas = Math.max(0, t - GAS), nT = fin ? 6 : 6 + Math.floor(Math.max(0, gas) * 60), paso = 23;
  const alt = (fin ? 6 : 6 + 60 * Math.pow(gas, 1.35)) * paso;
  const vaiven = (h: number) => Math.sin(t * 5.2 + h * 0.008) * h * 0.075 * (1 - suave(gas / 0.3) * 0.7);
  const torre = Array.from({length: Math.min(nT, 90)}, (_, k) => {const h = (k + 0.5) * (gas > 0 ? alt / nT : paso), q = pr(JKT.X + vaiven(h), JKT.Y, h); return q ? {q, k} : null;}).filter(Boolean) as {q: {x: number; y: number; e: number}; k: number}[];
  const top = pr(JKT.X + vaiven(alt), JKT.Y, alt), base = pr(JKT.X, JKT.Y, 0), hId = CONJ('id', t), hMy = CONJ('my', t), hIn = CONJ('in', t);
  const my = pr(MAL.X, MAL.Y), ind = pr(IND.X, IND.Y), au = pr(AUS.X, AUS.Y);
  const caraId: Cara = fin ? 'feliz' : t < h2.t0 ? 'grito' : hId ? hId.cara : t < h3.t0 ? 'pasota' : 'feliz';
  const bola = (id: string, p: {x: number; y: number; e: number} | null, r: number, cara: Cara, rot: number, salto = 0) => {if (!p || p.y < -300 || p.y > 2300 || p.x < -300 || p.x > 1400) return null; const R = r * p.e, h = CONJ(id, t); return <React.Fragment key={id}><svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><ellipse cx={p.x} cy={p.y} rx={R * 0.95} ry={R * 0.33} fill="#1a1208" opacity={0.34} /></svg><Bola t={t} x={p.x} y={p.y - R * 0.92 - Math.abs(Math.sin(t * 8)) * R * 0.25 * salto} R={R} relleno={RB[id]} cara={cara} habla={!!h} boca={h ? boca : 0} manos={h ? 0.8 : 0.35} semilla={id.charCodeAt(0) % 7} rot={rot} mirar={Math.sin(t * 1.4 + r) * 0.5} /></React.Fragment>;};
  return <AbsoluteFill style={{background: '#2c6892', overflow: 'hidden'}}><AbsoluteFill style={{transform: `translate(${golpe * 0.4}px,${golpe}px)`}}>
    <div style={{position: 'absolute', inset: 0, perspective: PERSP, perspectiveOrigin: `540px ${c.sy}px`}}><div style={{position: 'absolute', left: 540, top: c.sy, width: 0, height: 0, transformOrigin: '0 0', transform: `rotateX(${c.inc}deg) rotateZ(${c.rot}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`}}>
      <Img src={staticFile('shorts/s10/fondo.jpg')} style={{position: 'absolute', left: -6000 * E, top: -6000 * E, width: MW + 12000 * E, height: MH + 12000 * E, maxWidth: 'none'}} />
      <Img src={staticFile('shorts/s10/region.jpg')} style={{position: 'absolute', left: 0, top: 0, width: MW, height: MH, maxWidth: 'none'}} />
      <svg width={MW} height={MH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><Ola t={t} /><Barco t={t} x={G(92, -9).X} y={G(92, -9).Y} /><Barco t={t + 3} x={G(126, -13).X} y={G(126, -13).Y} /><Barco t={t + 5} x={G(114, 9).X} y={G(114, 9).Y} />
        <g strokeLinejoin="round"><path d={IDP} fill="#1a1208" opacity={0.35} transform="translate(18 26)" /><path d={IDP} fill="#8f1414" stroke={O} strokeWidth={12} transform="translate(5 12)" /><path d={IDP} fill="#f7ecd0" stroke="#d42a2a" strokeWidth={9} /><clipPath id="idc"><path d={IDP} /></clipPath>
          <g clipPath="url(#idc)">{HEX.map((x) => {const u = (cta * 1.12 - x.f) / 0.06, on = !fin && u > 0, b = on ? 1 - cl(u / 2.4) : 0; return <g key={x.i}><path d={x.d} fill={on ? (x.Y < AY - 6 ? '#e4233b' : '#fbfbf7') : 'none'} stroke={on ? O : '#cdb98a'} strokeOpacity={on ? 0.28 : 1} strokeWidth={1.6} />{b > 0 && b < 1 && <path d={x.d} fill="#ffd84a" opacity={b * 0.8} />}</g>;})}</g><path d={IDP} fill="none" stroke="#fff" strokeWidth={4} /></g>
      </svg></div></div>
    {t > h3.t1 - 0.2 && !fin && bola('au', au, 64 * back((t - h3.t1 + 0.2) / 0.4) * (1 - suave((t - a1.t1 + 0.35) / 0.3)) + 0.01, 'neutral', Math.sin(t * 2) * 4)}
    {bola('in', ind, fin ? 74 : 56, fin ? 'feliz' : 'neutral', Math.sin(t * 2.3) * 4, hIn ? 0.8 : 0)}
    {bola('my', my, 45, hMy ? 'risa' : fin ? 'feliz' : t < h2.t0 ? 'duda' : t < h3.t1 ? 'risa' : 'duda', hMy ? Math.sin(t * 9) * 9 : Math.sin(t * 2) * 4, hMy ? 1 : 0)}
    <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
      {!fin && GENTE.map((g) => {const u = (cta * 1.12 - g.f) / 0.09; if (u <= 0) return null; const s = back(u), j = Math.abs(Math.sin(t * (5 + rnd(g.i) * 3) + g.i)) * 7;
        const ir = suave((t - a2.t0 - 0.15 - rnd(g.i + 3) * (GAS - a2.t0) * 0.9) / 0.42); if (ir >= 1) return null; // saltan a la torre
        const q = pr(mez(g.X, JKT.X, ir), mez(g.Y, JKT.Y, ir), 9 + j + Math.sin(Math.PI * ir) * 110); return q && q.y < 2050 ? <Mini key={g.i} x={q.x} y={q.y} r={9.5 * q.e * s} k={g.i} t={t} rot={ir * 360} /> : null;})}
      {base && <ellipse cx={base.x} cy={base.y} rx={30 * base.e} ry={11 * base.e} fill="#1a1208" opacity={0.4} />}
      {torre.map(({q, k}) => q.y > -80 && q.y < 2050 && <Mini key={k} x={q.x} y={q.y} r={10.2 * q.e} k={k} t={t} brazos rot={Math.sin(t * 5.2 + k * 0.2) * 5} />)}
    </svg>
    {top && top.y > -400 && <Bola t={t} x={top.x} y={top.y - 40 * top.e} R={41 * top.e} relleno={RB.id} cara={caraId} habla={!!hId} boca={hId ? boca : 0.4} manos={1.15} agita={t < h2.t0 || fin} semilla={2} rot={Math.sin(t * 5.2 + 1) * 8} mirar={t < h2.t0 || fin ? 0.8 : -0.4} />}
    {t > h3.t1 && t < h3.t1 + 0.7 && base && <div style={{position: 'absolute', left: 0, right: 0, top: 1180, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: 170, color: '#ffd84a', WebkitTextStroke: `24px ${O}`, paintOrder: 'stroke fill', transform: `rotate(-6deg) scale(${back((t - h3.t1) / 0.18) * (1 - suave((t - h3.t1 - 0.48) / 0.2))})`}}>HAP!</div>}
  </AbsoluteFill>
    {(() => {const v = fin ? suave((t - FIN + 0.7) / 0.6) : 1 - suave((t - a1.t0 + 0.3) / 0.4); if (v <= 0) return null; return <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${(1 - v) * 400}px,${(1 - v) * -300 + Math.sin(t * 1.7) * 10}px)`}}><div style={{position: 'absolute', left: 860 - 260, top: 560 - 260, width: 520, height: 520, borderRadius: 260, background: 'radial-gradient(circle, rgba(255,250,215,.75) 40%, rgba(255,250,215,0) 70%)'}} /><Bola t={t} x={860} y={560} R={138} relleno={LUNAF} cara={t < h2.t0 || fin ? 'duda' : t < h3.t0 ? 'pasota' : 'miedo'} semilla={5} mirar={-0.8} /></div>;})()}
  </AbsoluteFill>;
};

// ---------- parte 2: el espacio (px reales por km) ----------
const PUNTOS: [number, number][] = [[NUBE1 - 0.45, 500], [NUBE1, 9000], [b1.t0 - 0.12, KM.my], [b2.t0 - 0.1, KM.jp], [b3.t0 - 0.08, KM.ru], [c2.t0, 338000], [c2.t1, 379000], [c3.t0 + 0.12, LUNA], [999, LUNA]];
const lin = (t: number) => {let k = 0; while (k < PUNTOS.length - 2 && t > PUNTOS[k + 1][0]) k++; const [a, x] = PUNTOS[k], [b, y] = PUNTOS[k + 1]; return mez(x, y, cl((t - a) / (b - a)));};
const punta = (t: number) => {let s = 0, n = 0; for (let k = -5; k <= 5; k++) {const w = 6 - Math.abs(k); s += lin(t + k * 0.022) * w; n += w;} return s / n;};
const TOCA = c3.t0 + 0.2;
type Es = {y: number; s: number; ay: number; ax: number};
const ESC: {a: number; d: number; f: (t: number) => Es}[] = [
  {a: b1.t0 - 0.75, d: 0.75, f: (t) => ({y: punta(t), s: 0.0125, ay: 760, ax: 540})},
  {a: b1.t1 - 0.1, d: 0.9, f: (t) => ({y: punta(t), s: 0.0058, ay: 700, ax: 540})},
  {a: b3.t1 - 0.2, d: 0.7, f: (t) => ({y: punta(t), s: 0.0092, ay: 720, ax: 540})},
  {a: c2.t0 + 0.05, d: Math.max(0.9, TOCA - c2.t0 - 0.05), f: (t) => ({y: mez(punta(t), LUNA, 0.45), s: 0.115 + Math.max(0, t - TOCA) * 0.004, ay: 1010, ax: 540})},
  {a: d1.t0 - 0.12, d: 0.95, f: (t) => ({y: LUNA / 2, s: 0.00222 + Math.max(0, t - d1.t0) * 0.00002, ay: 915, ax: 540})},
  {a: d2.t0 - 0.62, d: 0.85, f: (t) => ({y: -3905, s: 0.047 + Math.max(0, t - d2.t0) * 0.002, ay: 860, ax: 540})},
];
const escCruda = (t: number): Es => {let c: Es = {y: punta(t), s: 0.055, ay: 860, ax: 540}; for (const s of ESC) if (t > s.a) {const b = s.f(t), u = suave5((t - s.a) / s.d), sc = Math.exp(mez(Math.log(c.s), Math.log(b.s), u)); // interpola el punto fijo sin latigazos
  const y0 = c.y + c.ay / c.s, y1 = b.y + b.ay / b.s; void y0; void y1; const v = Math.abs(b.s - c.s) < 1e-9 ? u : (1 / c.s - 1 / sc) / (1 / c.s - 1 / b.s); c = {y: mez(c.y, b.y, cl(v)), s: sc, ay: mez(c.ay, b.ay, u), ax: 540};} return c;};
const RIVAL: [string, number, number, [string, string]][] = [['my', 205, KM.my, ['#cc0001', '#fbfbf7']], ['jp', 372, KM.jp, ['#fbfbf7', '#fbfbf7']], ['ru', 885, KM.ru, ['#fbfbf7', '#d52b1e']]];
const ESTR = Array.from({length: 150}, (_, k) => ({x: rnd(k) * 1080, y: rnd(k + 300) * 2200, r: 1.5 + rnd(k + 600) * 3.5, p: 0.02 + rnd(k + 900) * 0.09}));

const Cadena: React.FC<{t: number; x: number; h: number; c: Es; col?: [string, string]; r?: number; toca?: boolean}> = ({t, x, h, c, col, r = 21}) => {
  // eslabones en km: potencias de 2 que se funden al alejarse, para que nunca parpadee
  const lv = Math.log2((r * 2.55) / c.s), n0 = Math.floor(lv), f = lv - n0, st = Math.pow(2, n0), Y = (y: number) => c.ay - (y - c.y) * c.s;
  const ymin = Math.max(0, c.y - (2050 - c.ay) / c.s), ymax = Math.min(h, c.y + (c.ay + 120) / c.s), i0 = Math.ceil(ymin / st), i1 = Math.floor(ymax / st), out: React.ReactNode[] = [];
  const onda = (y: number) => mez(540, x, suave((y * c.s) / mez(300, 110, suave((0.004 - c.s) / 0.0015)))) + Math.sin(Y(y) * 0.006 + t * 2.4) * 9 * cl((h - y) * c.s / 200) * cl((y * c.s) / 200);
  for (let i = i0; i <= i1; i++) {const par = i % 2 === 0, e = par ? 1 : 1 - suave((f - 0.35) / 0.6); if (e <= 0.04) continue; const y = i * st; if (h - y < (r * 1.2) / c.s) continue; out.push(<Mini key={i} x={onda(y)} y={Y(y)} r={r * e * (par ? 1 : 1)} k={(i % 97) + 1} t={t} col={col} rot={Math.sin(t * 3 + i) * 7} />);}
  const pts: string[] = []; for (let y = Math.min(2000, Y(0)); y >= Math.max(-60, Y(h)); y -= 24) {const km = c.y + (c.ay - y) / c.s; pts.push(`${onda(km).toFixed(1)},${y}`);} pts.push(`${x},${Math.max(-60, Y(h))}`);
  return <g strokeLinecap="round" strokeLinejoin="round"><polyline points={pts.join(' ')} fill="none" stroke={O} strokeWidth={15} /><polyline points={pts.join(' ')} fill="none" stroke="#fff" strokeWidth={8} />{out}</g>;
};

const Espacio: React.FC<{t: number}> = ({t}) => {
  const c = escCruda(t), Y = (y: number) => c.ay - (y - c.y) * c.s, h = punta(t), boca = cl(0.4 + 0.35 * Math.sin(t * 23) + 0.25 * Math.sin(t * 37 + 1), 0.06);
  const RTp = RT * c.s, RLp = Math.max(RL * c.s * 1.35, 52), RTv = Math.max(RTp, 62), yT = Y(-0.6129 * RT), yL = Y(LUNA) - RLp * 0.96;
  const vel = Math.min(1, (Math.abs(punta(t + 0.05) - punta(t - 0.05)) * 10 * c.s) / 900), choque = t > TOCA ? Math.exp(-(t - TOCA) * 7) : 0, sac = choque * Math.sin((t - TOCA) * 55) * 26;
  const anillo = suave((t - d2.t0 + 0.1) / Math.max(0.6, d2.t1 - d2.t0)), general = suave((t - d1.t0 - 0.35) / 0.35) * (1 - suave((t - d2.t0 + 0.7) / 0.25));
  const caraId: Cara = t < c1.t0 ? (vel > 0.4 ? 'grito' : 'decidido') : t < c1.t1 ? 'risa' : t < c2.t1 ? 'decidido' : t < d1.t0 ? 'feliz' : t < d1.t1 ? 'chulo' : 'feliz';
  const hId = CONJ('id', t), hL = CONJ('moon', t), ptId = Y(h), estira = t > c2.t0 && t < TOCA ? Math.sin(t * 30) * 3 : 0;
  const etq = (txt: string, x: number, y: number, col = O, tam = 40, v = 1) => v > 0 && <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${v})`, background: '#fff6df', border: `6px solid ${O}`, borderRadius: 16, padding: '6px 20px', fontFamily: 'Rubik', fontWeight: 900, fontSize: tam, lineHeight: 1.1, color: col, whiteSpace: 'nowrap', textAlign: 'center', boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>{txt}</div>;
  const vis = (id: string, y: number) => (id === 'my' ? 1 : Math.max(general, 1 - suave((y - 1260) / 100)));
  const satY = Y(35786), hazY = ptId;
  return <AbsoluteFill style={{background: 'linear-gradient(180deg,#0b1033 0%,#1b1f5c 45%,#2d3f94 100%)', overflow: 'hidden'}}><AbsoluteFill style={{transform: `translate(${sac * 0.4}px,${sac}px) scale(${1 + choque * 0.05})`}}>
    <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
      <defs><radialGradient id="neb"><stop offset="0" stopColor="#7a5bd0" stopOpacity=".5" /><stop offset="1" stopColor="#7a5bd0" stopOpacity="0" /></radialGradient></defs>
      <ellipse cx={200} cy={620} rx={560} ry={420} fill="url(#neb)" /><ellipse cx={940} cy={1300} rx={520} ry={460} fill="url(#neb)" />
      {ESTR.map((e, k) => {const y = ((e.y + c.y * 0.0055 * (1 + e.p * 9) + t * 6) % 2200 + 2200) % 2200 - 100; return <g key={k} opacity={0.55 + 0.45 * Math.sin(t * 3 + k)}><circle cx={e.x} cy={y} r={e.r} fill={k % 5 ? '#fff' : '#ffe9a0'} />{vel > 0.35 && k % 4 === 0 && <line x1={e.x} x2={e.x} y1={y} y2={y - 190 * vel * (0.4 + e.p * 6)} stroke="#cfe0ff" strokeOpacity={0.4} strokeWidth={e.r * 1.4} strokeLinecap="round" />}</g>;})}
    </svg>
    {yT < 3500 && <><div style={{position: 'absolute', left: 540 + 0.106 * RTv - RTv * 1.14, top: yT - RTv * 1.14, width: RTv * 2.28, height: RTv * 2.28, borderRadius: '50%', background: 'radial-gradient(circle, rgba(120,200,255,.95) 80%, rgba(120,200,255,0) 100%)'}} /><Img src={staticFile('shorts/s10/bumi.png')} style={{position: 'absolute', left: 540 + 0.106 * RTv - RTv, top: yT - RTv, width: RTv * 2, height: RTv * 2, maxWidth: 'none'}} /></>}
    {/* luna */}
    {yL > -700 && yL < 2600 && <><div style={{position: 'absolute', left: 540 - RLp * 1.7, top: yL - RLp * 1.7, width: RLp * 3.4, height: RLp * 3.4, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,248,205,.6) 50%, rgba(255,248,205,0) 72%)'}} /><Bola t={t} x={540} y={yL} R={RLp} relleno={LUNAF} cara={t < c2.t1 ? 'duda' : t < c4.t0 ? 'miedo' : t < c4.t1 ? 'grito' : 'feliz'} habla={!!hL} boca={hL ? boca : 0} semilla={5} sy={1 - choque * 0.16} sx={1 + choque * 0.1} rot={Math.sin(t * 2.1) * 4} /></>}
    <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
      {satY > -200 && satY < 2100 && c.s > 0.004 && <g transform={`translate(${810 + Math.sin(t) * 14} ${satY}) rotate(${-14 + Math.sin(t * 1.5) * 6})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><rect x={-26} y={-34} width={52} height={68} rx={8} fill="#e9e4d4" />{[-1, 1].map((d) => <g key={d}><rect x={d > 0 ? 34 : -124} y={-26} width={90} height={52} fill="#3f76d8" />{[1, 2].map((q) => <line key={q} x1={(d > 0 ? 34 : -124) + q * 30} x2={(d > 0 ? 34 : -124) + q * 30} y1={-26} y2={26} />)}</g>)}<path d="M-22,-34Q0,-70 22,-34Z" fill="#fff" /></g>}
      {t > NUBE1 - 0.5 && t < d2.t0 - 0.3 && RIVAL.map(([id, x, km, col]) => <g key={id} opacity={vis(id, Y(Math.min(h, km)))}><Cadena t={t} x={x} h={Math.min(h, km)} c={c} col={col} r={17} /></g>)}
      <Cadena t={t} x={540} h={h} c={c} />
      {anillo > 0 && (() => {const cx = 540 + 0.106 * RTv, r = RTv * 1.2, N = 46, vuelta = anillo * 1.18; return <g>{Array.from({length: Math.floor(N * Math.min(vuelta, 1.18))}, (_, k) => {const a = -Math.PI / 2 - 0.12 + (k / N) * Math.PI * 2 + t * 0.25, rr = r + (k >= N ? 44 : 0); return <Mini key={k} x={cx + Math.cos(a) * rr} y={yT + Math.sin(a) * rr} r={20} k={k} t={t} rot={(a * 180) / Math.PI + 90} />;})}</g>;})()}
    </svg>
    {satY > 360 && satY < 1700 && c.s > 0.008 && etq('SATELIT TV · 35.786 km', 790, satY + 74, '#1c6ea4', 32)}
    {RIVAL.map(([id, x, km], i) => {const y = Y(Math.min(h, km)), m = [b1, b2, b3][i], hab = CONJ(id, t), fuera = h >= km - 200; if (y > 2100 || y < -200 || t > d2.t0 - 0.3) return null; const R = 74 * (fuera ? 1.06 : 0.92) * (1 - 0.42 * general) * (1 - suave((t - d2.t0 + 0.6) / 0.25)) * vis(id, y) + 0.01; return <React.Fragment key={id}><Bola t={t} x={x + (fuera ? 0 : Math.sin(t * 9 + i) * 5)} y={y - R * 0.5} R={R} relleno={RB[id]} p={id === 'jp' ? 'jp' : 'es'} cara={!fuera ? 'decidido' : hab ? m.cara : 'triste'} habla={!!hab} boca={hab ? boca : 0} manos={fuera ? 0.4 : 1.1} agita={!fuera} semilla={i + 1} sudor={fuera ? 1 : 0} rot={fuera ? Math.sin(t * 2 + i) * 7 : Math.sin(t * 8 + i) * 5} mirar={fuera ? 0.3 : 0} />
      {fuera && R > 30 && general < 0.4 && etq(`${miles(km)} km`, cl(x, 170, 910), y + R * 0.95, '#d62f2a', 38, back((t - m.t0 + 0.05) / 0.3))}</React.Fragment>;})}
    {t < d2.t0 - 0.05 && ptId > -300 && <Bola t={t} x={540 + estira} y={hazY - 78 * 0.45 - estira + (t > TOCA ? 34 * (1 - general) * (1 - Math.exp(-(t - TOCA) * 6)) : 0)} R={(t > c2.t0 ? 88 : 96) * (1 - suave((t - d1.t0 - 0.3) / 0.35)) + 0.01} relleno={RB.id} cara={caraId} habla={!!hId} boca={hId ? boca : 0.3} manos={1.2} agita={t < TOCA + 1.4} semilla={2} sudor={t > c2.t0 && t < TOCA ? 1 : 0} rot={Math.sin(t * 7) * 5} />}
    {general > 0 && <>{etq('BULAN', 720, yL + 4, O, 46, general)}{etq('BUMI', 730, yT + 4, '#1c6ea4', 46, general)}<div style={{position: 'absolute', left: 585, top: yL + (yT - yL) * 0.2, fontFamily: 'Rubik', fontWeight: 900, fontSize: 58, color: '#ffd84a', WebkitTextStroke: `12px ${O}`, paintOrder: 'stroke fill', opacity: general}}>384.400 km</div></>}
    {t > d2.t0 - 0.35 && (() => {const hm = CONJ('my', t), v = back((t - d2.t0 + 0.35) / 0.35); return <><Bola t={t} x={232} y={1235} R={92 * v} relleno={RB.my} cara="feliz" habla={!!hm} boca={hm ? boca : 0} manos={0.9} agita={!!hm} semilla={1} rot={Math.sin(t * 6) * 8} /><Bola t={t} x={850} y={1235} R={92 * v} relleno={RB.id} cara="risa" manos={1.1} agita semilla={2} rot={Math.sin(t * 5 + 1) * 8} /></>;})()}
    {t > TOCA && t < TOCA + 0.8 && <><svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>{Array.from({length: 18}, (_, k) => {const a = (k / 18) * Math.PI * 2 + rnd(k) * 0.3, e = ease((t - TOCA) / 0.55), R = 130 + e * 480; return <g key={k} opacity={1 - cl((t - TOCA) / 0.7)}><circle cx={540 + Math.cos(a) * R} cy={1000 + Math.sin(a) * R * 0.6} r={44 * (1 - e * 0.5) * (0.6 + rnd(k + 3) * 0.7)} fill="#f4ead0" stroke={O} strokeOpacity={0.35} strokeWidth={4} /><line x1={540 + Math.cos(a) * (R + 60)} y1={1000 + Math.sin(a) * (R + 60)} x2={540 + Math.cos(a) * (R + 190)} y2={1000 + Math.sin(a) * (R + 190)} stroke="#fff" strokeWidth={9} strokeLinecap="round" /></g>;})}</svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1170, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: 180, color: '#ffd84a', WebkitTextStroke: `24px ${O}`, paintOrder: 'stroke fill', transform: `rotate(-7deg) scale(${back((t - TOCA) / 0.18) * (1 - suave((t - TOCA - 0.55) / 0.2))})`}}>TUK!</div></>}
    {t > TOCA && t < TOCA + 2.6 && <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>{Array.from({length: 46}, (_, k) => {const q = t - TOCA, v = 500 + rnd(k) * 900, a = -Math.PI / 2 + (rnd(k + 60) - 0.5) * 2.4; return <rect key={k} x={-9} y={-6} width={18} height={12} fill={['#ffd84a', '#1fae6a', '#e4233b', '#fff', '#3f8df0'][k % 5]} transform={`translate(${540 + Math.cos(a) * v * q} ${1000 + Math.sin(a) * v * q + 500 * q * q}) rotate(${q * 500 * (rnd(k + 9) - 0.5)})`} opacity={cl(2.6 - q)} />;})}</svg>}
  </AbsoluteFill><AbsoluteFill style={{background: '#fff', opacity: t > TOCA ? 0.7 * (1 - cl((t - TOCA) / 0.18)) : 0}} /></AbsoluteFill>;
};

// ---------- marcador ----------
const Barra: React.FC<{t: number}> = ({t}) => {
  const e = ease((t - NUBE1) / 0.4) * (1 - suave((t - d2.t0 + 0.45) / 0.3)); if (e <= 0) return null;
  const h = punta(t), f = cl(h / LUNA), sal = pulso(t, TOCA, 0.4);
  return <div style={{position: 'absolute', left: 40, top: 104, width: 1000, height: 262, opacity: e, transform: `translateY(${(1 - e) * -60}px)`, background: 'rgba(255,247,226,.96)', border: `6px solid ${O}`, borderRadius: 28, boxShadow: '0 12px 24px rgba(0,0,0,.35)', fontFamily: 'Rubik', fontWeight: 900, color: O}}>
    <div style={{position: 'absolute', left: 30, top: 18, fontSize: 42}}>KE BULAN <span style={{fontSize: 34, color: '#b3201f'}}>384.400 km</span></div>
    <div style={{position: 'absolute', right: 30, top: 8, fontSize: 68, lineHeight: 1, color: '#d62f2a', fontVariantNumeric: 'tabular-nums', transform: `scale(${1 + sal * 0.16})`, transformOrigin: '100% 50%'}}>{miles(Math.floor(h / 100) * 100)} km</div>
    <div style={{position: 'absolute', left: 30, top: 92, width: 928, height: 62, borderRadius: 18, overflow: 'hidden', background: '#e6d7ae', boxShadow: `0 0 0 5px ${O}`}}><div style={{width: f * 928, height: 62, background: 'linear-gradient(180deg,#e4233b 50%,#fbfbf7 50%)', boxShadow: `inset -4px 0 0 ${O}`}} /></div>
    <div style={{position: 'absolute', left: 30 + f * 928 - 34, top: 88, width: 70, height: 70}}><Bola t={t} x={35} y={35} R={33} relleno={RB.id} cara="feliz" semilla={2} /></div>
    {RIVAL.map(([id, , km], i) => {const v = t - [b1, b2, b3][i].t0 + 0.1; return v > 0 && <div key={id} style={{position: 'absolute', left: 30 + (km / LUNA) * 928 - 32, top: 172, width: 64, height: 64, transform: `scale(${back(v / 0.35)})`}}><svg style={{position: 'absolute', left: 24, top: -16}} width={16} height={16}><path d="M8,0L16,14H0Z" fill={O} /></svg><Bola t={t} x={32} y={34} R={27} relleno={RB[id]} p={id === 'jp' ? 'jp' : 'es'} cara="triste" semilla={i} /></div>;})}
  </div>;
};
const Contador: React.FC<{t: number}> = ({t}) => {const v = back((t - CU0) / 0.3) * (1 - suave((t - NUBE1 + 0.35) / 0.2)); if (v <= 0 || t < CU0) return null; const m = t > a2.t0;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', transform: `scale(${v})`}}><div style={{display: 'inline-block', background: 'rgba(255,247,226,.96)', border: `6px solid ${O}`, borderRadius: 28, padding: '14px 40px', boxShadow: '0 12px 24px rgba(0,0,0,.35)', fontFamily: 'Rubik', fontWeight: 900, color: O}}>
    <div style={{fontSize: 112, lineHeight: 1, color: '#d62f2a', fontVariantNumeric: 'tabular-nums'}}>{Math.round(287 * cuenta(t))} JUTA</div><div style={{fontSize: 46}}>ORANG INDONESIA</div>
    {m && <div style={{fontSize: 70, lineHeight: 1.1, color: '#1c6ea4', transform: `scale(${back((t - a2.t0) / 0.3)})`}}>× 1,5 METER</div>}</div></div>;};

const trozos = (m: T) => {const ws = m.texto.split(' '), r: number[][] = [[]]; ws.forEach((w, i) => {const u = r[r.length - 1], n = u.reduce((a, k) => a + ws[k].length + 1, 0); if (u.length && (n + w.length > 19 || /[.?!…]$/.test(ws[i - 1]))) r.push([i]); else u.push(i);}); return {ws, r};};
const Subs: React.FC<{t: number}> = ({t}) => {
  const m = TS.find((q) => t >= q.t0 - 0.03 && t < q.t1 + 0.12); if (!m) return null;
  const {ws, r} = trozos(m), pal = PAL[m.id]; let g = r[0]; for (const q of r) if (t >= m.t0 + (pal[q[0]] ?? 0) - 0.04) g = q;
  const e = back((t - m.t0 - (pal[g[0]] ?? 0) + 0.06) / 0.18);
  return <div style={{position: 'absolute', left: 60, right: 60, top: 1450, textAlign: 'center', transform: `scale(${0.82 + 0.18 * e})`, fontFamily: 'Rubik', fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: '#fff', WebkitTextStroke: `16px ${O}`, paintOrder: 'stroke fill', textShadow: '0 8px 18px rgba(0,0,0,.35)'}}>
    {g.map((i) => {const tw = m.t0 + (pal[i] ?? 0), act = t >= tw - 0.04 && t < m.t0 + (pal[i + 1] ?? m.t1 - m.t0 + 0.1); return <span key={i} style={{display: 'inline-block', margin: '0 .13em', color: act ? '#ffd84a' : '#fff', transform: `translateY(${-pulso(t, tw, 0.2) * 9}px)`}}>{ws[i]}</span>;})}</div>;
};

const Comp: React.FC = () => {
  const t = useCurrentFrame() / FPS, esp = t > NUBE1 && t < NUBE2;
  const tit = t < h3.t1 ? 1 - suave((t - h3.t1 + 0.3) / 0.25) : t > FIN - 0.4 ? suave((t - FIN + 0.4) / 0.3) : 0;
  return <AbsoluteFill style={{background: '#0b1033', overflow: 'hidden'}}>
    {esp ? <Espacio t={t} /> : <Mapa t={t} />}
    <Nubes t={t} c={NUBE1} baja /><Nubes t={t} c={NUBE2} baja={false} />
    <Contador t={t} /><Barra t={t} />
    {t > d2.t0 - 0.05 && t < NUBE2 && <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: 118, lineHeight: 1, color: '#ffd84a', WebkitTextStroke: `22px ${O}`, paintOrder: 'stroke fill', transform: `scale(${back((t - d2.t0 + 0.05) / 0.3)})`}}>SISA 47.430 km<br /><span style={{fontSize: 66, color: '#fff'}}>KELILING BUMI: 40.075 km</span></div>}
    {tit > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: 82, lineHeight: 1.12, color: '#fff', WebkitTextStroke: `20px ${O}`, paintOrder: 'stroke fill', opacity: tit, textShadow: '0 12px 22px rgba(0,0,0,.4)'}}>SEMUA ORANG <span style={{color: '#e4233b'}}>INDONESIA</span><br />GANDENGAN TANGAN<br /><span style={{fontSize: 100, color: '#ffd84a'}}>SAMPAI KE BULAN?</span></div>}
    {t > W('e1', 1) && t < FIN - 0.35 && <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', transform: `scale(${back((t - W('e1', 1)) / 0.3) * (1 - suave((t - FIN + 0.6) / 0.2))})`}}><span style={{display: 'inline-block', background: '#ffd84a', border: `6px solid ${O}`, borderRadius: 26, padding: '14px 34px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 56, lineHeight: 1.1, color: O, boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>Orang India: 1,48 miliar!<br />Sampai mana? 👇</span></div>}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(20,10,0,.42) 100%)'}} />
    <Subs t={t} />
    {TS.map((m) => <Sequence key={m.id} from={Math.round(m.t0 * FPS)}><Audio src={staticFile(`shorts/s10/${m.id}.wav`)} /></Sequence>)}
  </AbsoluteFill>;
};
export const Agujero10 = {Comp, DUR};
