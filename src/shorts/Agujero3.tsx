// Short ¿CUÁNTOS DÍAS PARA CRUZAR INDIA ANDANDO? (1080x1920). Formato nuevo «cruzar andando». Guion: s3.json.
// Misma base que el agujero: mapa del mundo inclinado sobre la mesa, bolas, subtítulos palabra a palabra.
// La bola camina por la ruta real (NH44 Srinagar -> Kanyakumari) y el marcador cuenta días y km en vivo.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Pais} from '../flags';
import {O} from '../comun/ui';
import {Bola} from '../demos/comun';
import {Cara} from '../Ball';
import {Accesorios} from '../Accesorios';
import {INF, NPF, LKF, Turbante, Topi} from './extrasIN';
import S3 from './s3.json';
import D3 from './s3_dur.json';
import P3 from './s3_pal.json';

type Quien = Pais | 'in' | 'np' | 'lk' | 'nar' | 'id' | 'my' | 'au';
// INDONESIA (Short 3): Banda Aceh -> Banyuwangi; el ferry de la Sonda NO cuenta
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

const PAL = P3 as Record<string, number[]>;
const TS: T[] = (() => {
  let t = 0; const D = D3 as Record<string, number>;
  return (S3.msgs as {id: string; quien: string; cara: string; antes: number; texto: string}[]).map((m) => {
    t += m.antes; const r = {id: m.id, quien: m.quien as Quien, cara: m.cara as Cara, texto: m.texto, t0: t, t1: t + D[m.id]}; t += D[m.id] + 0.06; return r;
  });
})();
const L = (id: string) => TS.find((m) => m.id === id)!;
const W = (id: string, n: number) => L(id).t0 + (PAL[id][n] ?? 0);
const FIN = TS[TS.length - 1].t1 + 0.5;
export const DURACION = Math.ceil(FIN * FPS);
const [h1, h2, a1, a2, a3, b1, b2, c1, c2, d1, d2, d3, e0, e0b, e1] = ['h1', 'h2', 'a1', 'a2', 'a3', 'b1', 'b2', 'c1', 'c2', 'd1', 'd2', 'd3', 'e0', 'e0b', 'e1'].map(L);

// ---------- mapa (el mismo mapa del mundo que el agujero) ----------
const MW = 9436, MH = 4436, K = 28;
const merc = (a: number) => (Math.log(Math.tan(Math.PI / 4 + (a * Math.PI) / 360)) * 180) / Math.PI;
const wx = (lon: number) => (lon + 132) * K, wy = (lat: number) => (merc(66) - merc(lat)) * K;
const G = (lo: number, la: number): [number, number] => [wx(lo), wy(la)];

// ---------- la ruta: NH44 (km por carretera aproximados, total oficial 3.745 km) ----------
const TOTAL = 3914, KMDIA = 40, B0 = 2598, B1 = 2638, TOTALD = TOTAL + (B1 - B0);
const kmV = (d: number) => (d < B0 ? d : d < B1 ? B0 : d - (B1 - B0)); // km andados (el ferry no cuenta)
// Trans-Sumatra (Banda Aceh - Bandar Lampung, 2.508 km) + Bakauheni + Pantura (Merak - Ketapang, 1.316 km)
const RUTA: [string, number, number, number][] = [
  ['Banda Aceh', 95.32, 5.55, 0], ['Lhokseumawe', 97.15, 5.18, 275], ['Medan', 98.67, 3.59, 600], ['Pematangsiantar', 99.07, 2.96, 730], ['Parapat', 98.93, 2.66, 780],
  ['Rantau Prapat', 99.83, 2.1, 980], ['Pekanbaru', 101.45, 0.51, 1300], ['Jambi', 103.61, -1.61, 1750], ['Palembang', 104.76, -2.99, 2010], ['Bandar Lampung', 105.26, -5.43, 2508],
  ['Bakauheni', 105.75, -5.87, B0], ['Merak', 106.0, -5.93, B1], ['Jakarta', 106.85, -6.2, B1 + 120], ['Cirebon', 108.55, -6.73, B1 + 370], ['Semarang', 110.42, -6.97, B1 + 620],
  ['Tuban', 112.05, -6.9, B1 + 800], ['Surabaya', 112.75, -7.25, B1 + 970], ['Probolinggo', 113.22, -7.75, B1 + 1070], ['Situbondo', 114.0, -7.7, B1 + 1180], ['Banyuwangi', 114.39, -8.15, TOTALD],
];
const RP = RUTA.map(([, lo, la]) => G(lo, la));
const enRuta = (km: number): [number, number] => {
  const k = cl(km, 0, TOTALD); let i = 0; while (i < RUTA.length - 2 && RUTA[i + 1][3] < k) i++;
  const u = (k - RUTA[i][3]) / (RUTA[i + 1][3] - RUTA[i][3]); return [mez(RP[i][0], RP[i + 1][0], u), mez(RP[i][1], RP[i + 1][1], u)];
};
const rumbo = (km: number) => {const [x0, y0] = enRuta(km - 25), [x1, y1] = enRuta(km + 25); return Math.atan2(y1 - y0, x1 - x0);};
// km en cada momento: tramos rápidos en los huecos, casi quieto mientras hablan
const KF: [number, number][] = [[0, 0], [h2.t1 - 0.05, 0], [a1.t0 + 0.1, 268], [a2.t1, 281], [a3.t0 + 0.05, 770], [a3.t1, 782], [b1.t0 + 0.02, B0 - 6], [b2.t1 + 0.1, B0], [b2.t1 + 0.6, B1], [c1.t0 + 0.1, B1 + 112], [c1.t1, B1 + 120], [c2.t0 + 0.05, B1 + 962], [c2.t1, B1 + 972], [d1.t0 + 0.02, TOTALD], [FIN + 1, TOTALD]];
const kmDe = (t: number) => {for (let k = 0; k < KF.length - 1; k++) {const [ta, ka] = KF[k], [tb, kb] = KF[k + 1]; if (t <= tb) return mez(ka, kb, suave5((t - ta) / (tb - ta || 1)));} return TOTALD;};
const viaja = (t: number) => {for (let k = 0; k < KF.length - 1; k++) {const [ta, ka] = KF[k], [tb, kb] = KF[k + 1]; if (t >= ta && t <= tb && kb - ka > 200 && !(ka >= B0 && kb <= B1)) return Math.sin(Math.PI * cl((t - ta) / (tb - ta)));} return 0;};
const diaDe = (km: number) => Math.max(0, Math.round(km / KMDIA));

// ---------- cámara ----------
type Cam = {x: number; y: number; z: number; inc: number; rot: number; sy?: number};
const PERSP = 1700;
const INI = (t: number): Cam => {const [x, y] = RP[0]; return {x: x + 40, y: y - 10, z: 1.9 + t * 0.04, inc: 46, rot: -6 + t * 2, sy: 930};};
const camCruda = (t: number): Cam => {
  const km = kmDe(t), [x, y] = enRuta(km), v = viaja(t), dentroR = suave((t - h2.t0 + 0.2) / 0.6);
  let c: Cam = {x: x + 30, y: y + 40 - 80 * v, z: 1.75 - 0.95 * v + 0.03 * Math.sin(t * 0.7), inc: 44 - 6 * v, rot: Math.sin(t * 0.5) * 5 - 3, sy: 930};
  if (t > d2.t0 - 0.3) c = {...c, z: c.z - 0.25 * suave((t - d2.t0 + 0.3) / 0.6), y: c.y - 30};
  if (t > d3.t0 + 0.4) {const u = suave((t - d3.t0 - 0.4) / 0.6); c = {...c, x: mez(c.x, wx(113.6), u), y: mez(c.y, wy(-7.6), u), z: mez(c.z, 1.0, u)};}
  const ini = INI(t); c = {x: mez(ini.x, c.x, dentroR), y: mez(ini.y, c.y, dentroR), z: Math.exp(mez(Math.log(ini.z), Math.log(c.z), dentroR)), inc: mez(ini.inc, c.inc, dentroR), rot: mez(ini.rot, c.rot, dentroR), sy: 930};
  const vuelta = suave5((t - e1.t0 + 0.55) / 0.7); // al final vuelve al primer plano: bucle
  if (vuelta > 0) {const f = INI(0), dip = Math.sin(Math.PI * vuelta) * 0.55; c = {x: mez(c.x, f.x, vuelta), y: mez(c.y, f.y, vuelta), z: Math.exp(mez(Math.log(c.z), Math.log(f.z), vuelta)) * (1 - dip), inc: mez(c.inc, f.inc, vuelta), rot: mez(c.rot, f.rot, vuelta), sy: 930};}
  return c;
};
const camDe = (t: number): Cam => {const r = {x: 0, y: 0, z: 0, inc: 0, rot: 0}; let n = 0; for (let k = -5; k <= 5; k++) {const u = Math.max(0, t + k * 0.03), c = camCruda(u), w = Math.exp(-(k * k) / 12); n += w; r.x += c.x * w; r.y += c.y * w; r.z += Math.log(c.z) * w; r.inc += c.inc * w; r.rot += c.rot * w;} return {x: r.x / n, y: r.y / n, z: Math.exp(r.z / n), inc: r.inc / n, rot: r.rot / n, sy: 930};};
const escZ = (z: number) => cl(Math.pow(0.95 / z, 0.8), 1, 4.2);
const proyector = (c: Cam) => {
  const r = (c.rot * Math.PI) / 180, i = (c.inc * Math.PI) / 180, cr = Math.cos(r), sr = Math.sin(r), ci = Math.cos(i), si = Math.sin(i);
  return (X: number, Y: number, h = 0) => {
    const dx = (X - c.x) * c.z, dy = (Y - c.y) * c.z, x = dx * cr - dy * sr, y = dx * sr + dy * cr, hh = h * c.z;
    const zc = y * si + hh * ci, den = PERSP - zc; if (den < 140) return null; const f = PERSP / den;
    return {x: 540 + x * f, y: (c.sy ?? 930) + (y * ci - hh * si) * f, e: f * c.z};
  };
};
const dentro = (p: {x: number; y: number} | null, m = 500) => !!p && p.x > -m && p.x < 1080 + m && p.y > -m && p.y < 1920 + m;

// ---------- subtítulos (iguales a los otros Shorts) ----------
const trozos = (m: T) => {const ws = m.texto.split(' '), r: number[][] = [[]]; ws.forEach((w, i) => {const u = r[r.length - 1], n = u.reduce((a, k) => a + ws[k].length + 1, 0); if (u.length && (n + w.length > 19 || /[.?!…]$/.test(ws[i - 1]))) r.push([i]); else u.push(i);}); return {ws, r};};
const Subs: React.FC<{t: number}> = ({t}) => {
  const m = TS.find((q) => t >= q.t0 - 0.03 && t < q.t1 + 0.12); if (!m) return null;
  const {ws, r} = trozos(m), pal = PAL[m.id]; let g = r[0]; for (const q of r) if (t >= m.t0 + (pal[q[0]] ?? 0) - 0.04) g = q;
  const e = back((t - m.t0 - (pal[g[0]] ?? 0) + 0.06) / 0.18);
  return <div style={{position: 'absolute', left: 60, right: 60, top: 1440, textAlign: 'center', transform: `scale(${0.82 + 0.18 * e})`, fontFamily: 'Rubik', fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: '#fff', WebkitTextStroke: '16px #1d1410', paintOrder: 'stroke fill', textShadow: '0 8px 18px rgba(0,0,0,.35)'}}>
    {g.map((i) => {const tw = m.t0 + (pal[i] ?? 0), act = t >= tw - 0.04 && t < m.t0 + (pal[i + 1] ?? m.t1 - m.t0 + 0.1); return <span key={i} style={{display: 'inline-block', margin: '0 .13em', color: act ? '#ffd84a' : '#fff', transform: `translateY(${-pulso(t, tw, 0.2) * 9}px)`}}>{ws[i]}</span>;})}
  </div>;
};

// ---------- piezas ----------
const IDF = (R: number) => <g><rect x={-R} y={-R} width={2 * R} height={R} fill="#e4233b" /><rect x={-R} y={0} width={2 * R} height={R} fill="#fbfbf7" /></g>;
const MYF = (R: number) => <g>{Array.from({length: 14}, (_, k) => <rect key={k} x={-R} y={-R + (k * 2 * R) / 14} width={2 * R} height={(2 * R) / 14 + 0.5} fill={k % 2 ? '#fbfbf7' : '#cc0001'} />)}<rect x={-R} y={-R} width={R} height={R * 8 / 7} fill="#010066" /><circle cx={-R * 0.55} cy={-R * 0.43} r={R * 0.36} fill="#ffcc00" /><circle cx={-R * 0.45} cy={-R * 0.43} r={R * 0.3} fill="#010066" /><circle cx={-R * 0.12} cy={-R * 0.43} r={R * 0.12} fill="#ffcc00" /></g>;
const estrella = (x: number, y: number, r: number) => 'M' + Array.from({length: 10}, (_, k) => {const a = ((-90 + k * 36) * Math.PI) / 180, q = k % 2 ? r * 0.39 : r; return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`;}).join('L') + 'Z';
const AUF = (R: number) => <g><rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#012169" /><path d={`M${-R},${-R}L0,0M0,${-R}L${-R},0`} stroke="#fff" strokeWidth={R * 0.2} /><path d={`M${-R / 2},${-R}V0M${-R},${-R / 2}H0`} stroke="#fff" strokeWidth={R * 0.3} /><path d={`M${-R / 2},${-R}V0M${-R},${-R / 2}H0`} stroke="#c8102e" strokeWidth={R * 0.17} /><path d={estrella(-0.5 * R, 0.52 * R, 0.24 * R)} fill="#fff" />{[[0.5, -0.62, 0.11], [0.28, -0.12, 0.11], [0.74, -0.22, 0.1], [0.5, 0.52, 0.12]].map(([x, y, r], k) => <path key={k} d={estrella(x * R, y * R, r * R)} fill="#fff" />)}</g>;
// Monas (Monumento Nacional, Yakarta): obelisco con la llama dorada
const Monas: React.FC<{s: number; t: number}> = ({s, t}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-120,0L-90,-34H90L120,0Z" fill="#e9e2d0" /><path d="M-22,-34L-14,-250H14L22,-34Z" fill="#fbf7ee" /><path d="M-30,-250H30L22,-262H-22Z" fill="#e9e2d0" /><path d={`M0,${-262}Q${-18 + Math.sin(t * 9) * 3},-290 0,${-318 + Math.sin(t * 7) * 4}Q${18 + Math.sin(t * 8) * 3},-290 0,-262Z`} fill="#f4c430" /></g>;
// volcán con humo (Bromo)
const Volcan: React.FC<{s: number; t: number}> = ({s, t}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-170,0L-50,-150H40L160,0Z" fill="#8a7a6a" /><path d="M-50,-150Q-5,-130 40,-150L22,-124Q-5,-112 -32,-124Z" fill="#5a4a3a" />{Array.from({length: 5}, (_, k) => {const f = (t * 0.5 + k / 5) % 1; return <circle key={k} cx={-5 + Math.sin(f * 6 + k) * 20 + f * 60} cy={-160 - f * 220} r={22 + f * 50} fill="#e6e1dc" opacity={(1 - f) * 0.85} stroke="none" />;})}</g>;
const Lago: React.FC<{s: number; t: number; n: string}> = ({s, t, n}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-60,-150Q0,-180 30,-110Q50,-40 100,0Q60,40 10,10Q-30,-40 -60,-90Q-80,-130 -60,-150Z" fill="#4e9fcf" /><path d="M-20,-100Q0,-120 15,-90Q20,-60 -5,-60Q-25,-75 -20,-100Z" fill="#5f9a4a" />{[0, 1].map((k) => <path key={k} d={`M${-30 + k * 70 + Math.sin(t * 2 + k) * 6},${-130 + k * 110}q12,-8 24,0`} fill="none" stroke="#e6f7ff" strokeWidth={4} />)}<path d="M-150,-40V-120" strokeWidth={7} /><rect x={-280} y={-180} width={260} height={60} rx={10} fill="#fff6df" /><text x={-150} y={-139} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={32} fill="#1c6ea4" stroke="none">{n}</text></g>;
const Isla: React.FC<{t: number}> = ({t}) => <svg width={300} height={170} viewBox="-150 -110 300 170" style={{display: 'block', margin: '0 auto'}}><g stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-150,30Q0,10 150,30V60H-150Z" fill="#4e9fcf" /><path d="M-110,30Q-60,-30 10,-20Q80,-30 110,30Z" fill="#e8d08a" /><path d="M-40,-10Q-30,-60 -10,-90" fill="none" stroke="#a0703c" strokeWidth={9} />{[0, 60, 120, 180, 240, 300].map((g) => <path key={g} transform={`translate(-10 -90) rotate(${g + Math.sin(t * 2 + g) * 6})`} d="M0,0Q30,-14 56,4Q30,-2 0,0Z" fill="#3f9a4a" />)}<path d="M20,-10L50,-50L80,-10Z" fill="#c4600e" /></g></svg>;
const FLG: Partial<Record<Quien, (R: number) => React.ReactNode>> = {in: INF, np: NPF, lk: LKF, id: IDF, my: MYF, au: AUF};
const WK: Quien = 'id';
const base = (p: Quien): Pais => (FLG[p] ? 'es' : (p as Pais));
const Gorro: React.FC<{p: Quien; R: number; t: number}> = ({p, R, t}) => p === 'in' ? <Turbante R={R} /> : p === 'np' ? <Topi R={R} /> : FLG[p] ? null : <Accesorios p={p as Pais} R={R} t={t} />;
const Barco: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => <g transform={`translate(${x} ${y + Math.sin(t * 2) * 6}) rotate(${Math.sin(t * 1.8) * 5})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-58,0 L58,0 L38,34 L-40,34 Z" fill="#a9653a" /><line x1={0} x2={0} y1={0} y2={-96} /><path d="M6,-92 Q62,-50 6,-12 Z" fill="#fff6df" /><path d="M-6,-80 Q-46,-44 -6,-12 Z" fill="#e4573d" /></g>;
const Ballena: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => <g transform={`translate(${x} ${y + Math.sin(t * 1.6) * 9}) rotate(${Math.sin(t * 1.2) * 4})`} stroke={O} strokeWidth={6} strokeLinejoin="round">
  {Array.from({length: 7}, (_, k) => {const f = (t * 0.9 + k / 7) % 1; return <circle key={k} cx={-30 + (k - 3) * 13 * f} cy={-62 - Math.sin(f * Math.PI) * 66} r={8 * (1 - f * 0.5)} fill="#e8f8ff" stroke="none" />;})}
  <path d="M-110,0 Q-100,-64 -20,-62 Q60,-58 92,-8 L128,-46 L134,-6 L164,10 L104,22 Q60,48 -20,46 Q-100,44 -110,0 Z" fill="#4d7fb5" /><path d="M-106,10 Q-60,30 10,26 Q-20,46 -50,44 Q-96,36 -106,10 Z" fill="#dcebf7" strokeWidth={3} /><circle cx={-66} cy={-10} r={7} fill={O} stroke="none" /></g>;
const TajMahal: React.FC<{s: number; t: number}> = ({s, t}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round">
  <rect x={-150} y={-12} width={300} height={22} fill="#e9dfcf" />
  {[-130, 130].map((x) => <g key={x}><rect x={x - 9} y={-150} width={18} height={140} fill="#fbf7ee" /><path d={`M${x - 14},-150Q${x},-178 ${x + 14},-150Z`} fill="#fbf7ee" /></g>)}
  <rect x={-90} y={-112} width={180} height={102} fill="#fbf7ee" /><path d="M-30,-10V-70Q0,-98 30,-70V-10Z" fill="#c9d6e6" />
  {[-62, 62].map((x) => <path key={x} d={`M${x - 14},-30V-62Q${x},-76 ${x + 14},-62V-30Z`} fill="#dfe6ef" strokeWidth={3} />)}
  <path d="M-56,-112Q-62,-196 0,-208Q62,-196 56,-112Z" fill="#fbf7ee" /><path d="M0,-208V-232" strokeWidth={4} /><circle cy={-236} r={5} fill="#e8c34a" />
  {[-70, 70].map((x) => <path key={'c' + x} d={`M${x - 18},-112Q${x},-148 ${x + 18},-112Z`} fill="#fbf7ee" strokeWidth={4} />)}
  <rect x={-150} y={10} width={300} height={34} fill="#7fc3e6" opacity={0.85} strokeWidth={3} /><path d={`M-120,${27 + Math.sin(t * 3) * 3}q20,-8 40,0t40,0t40,0t40,0t40,0t40,0`} fill="none" stroke="#fff" strokeWidth={3} />
</g>;
// Congreso Nacional de Brasília: dos torres y las dos cúpulas
const Congreso: React.FC<{s: number; t: number}> = ({s, t}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><rect x={-170} y={-14} width={340} height={22} fill="#d9d2c0" /><rect x={-150} y={-44} width={300} height={32} fill="#f3efe4" />
  <rect x={-26} y={-210} width={22} height={170} fill="#f3efe4" /><rect x={4} y={-210} width={22} height={170} fill="#f3efe4" /><rect x={-26} y={-150} width={52} height={10} fill="#f3efe4" />
  <path d="M-140,-44Q-100,-104 -60,-44Z" fill="#fbfbf7" /><path d="M60,-58Q100,-6 140,-58Z" fill="#fbfbf7" /><path d="M60,-58H140" />
  <path d={`M-4,-214V-250`} strokeWidth={4} /><path d={`M-4,-250h${40 + Math.sin(t * 6) * 4}v24h${-40 - Math.sin(t * 6) * 4}Z`} fill="#1fae4a" /><path d={`M8,-238l12,-8l12,8l-12,8Z`} fill="#ffdf00" strokeWidth={2} /></g>;
// Cristo Redentor sobre el Corcovado
const Cristo: React.FC<{s: number; t: number}> = ({s, t}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-150,0Q-90,-120 -20,-150Q40,-170 80,-110Q120,-60 160,0Z" fill="#4f9a4a" /><path d="M-60,-60q20,-10 40,0M20,-90q20,-10 40,0" fill="none" stroke="#3a7a36" strokeWidth={4} />
  <rect x={-8} y={-176} width={16} height={28} fill="#e8e4da" /><path d="M-10,-176L-14,-250H14L10,-176Z" fill="#f3efe4" /><path d="M-78,-242H78V-230H-78Z" fill="#f3efe4" /><circle cy={-262} r={12} fill="#f3efe4" />
  {[0, 1, 2].map((k) => {const f = (t * 0.6 + k / 3) % 1; return <circle key={k} cy={-262} r={20 + f * 60} fill="none" stroke="#fff2a8" strokeWidth={4 * (1 - f)} opacity={1 - f} />;})}</g>;
// río Amazonas: ancho y con olas, cartel
const Rio: React.FC<{s: number; t: number}> = ({s, t}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-260,-30Q-120,-70 0,-34T260,-40V40Q120,70 0,36T-260,34Z" fill="#4e9fcf" />
  {[-180, -60, 60, 180].map((x, k) => <path key={k} d={`M${x - 40 + Math.sin(t * 2 + k) * 10},${(k % 2 ? 8 : -6)}q20,-10 40,0t40,0`} fill="none" stroke="#e6f7ff" strokeWidth={5} strokeLinecap="round" />)}
  </g>;
// barco fluvial de Perú, con humo
const Lancha: React.FC<{t: number; s: number}> = ({t, s}) => {const v = Math.sin(t * 3) * 4; return <g transform={`scale(${s}) translate(0 ${v}) rotate(${Math.sin(t * 2.4) * 3})`} stroke={O} strokeWidth={6} strokeLinejoin="round">
  <path d="M-170,-30H170L140,24H-150Z" fill="#d91023" /><path d="M-160,-30H160V-42H-160Z" fill="#fbfbf7" /><rect x={-110} y={-120} width={170} height={78} rx={8} fill="#fbfbf7" /><path d="M-124,-124H76L66,-140H-114Z" fill="#2e7fb8" />
  {[-84, -40, 4].map((x) => <rect key={x} x={x} y={-104} width={32} height={30} rx={4} fill="#bfe6ff" strokeWidth={4} />)}<rect x={74} y={-150} width={22} height={60} fill="#555" />
  {Array.from({length: 4}, (_, k) => {const f = (t * 1.4 + k / 4) % 1; return <circle key={k} cx={85 - f * 60} cy={-160 - f * 120} r={10 + f * 26} fill="#ddd" opacity={(1 - f) * 0.8} stroke="none" />;})}
  {Array.from({length: 5}, (_, k) => {const f = (t * 2 + k / 5) % 1; return <path key={'w' + k} d={`M${-190 - f * 100},${20 + k * 4}q20,-10 40,0`} fill="none" stroke="#e6f7ff" strokeWidth={5} opacity={1 - f} />;})}</g>;};
// cataratas de Iguazú (tarjeta)
const Cataratas: React.FC<{t: number}> = ({t}) => <svg width={300} height={190} viewBox="-150 -110 300 190" style={{display: 'block', margin: '0 auto'}}><g stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-150,-60Q-80,-90 0,-70T150,-70V-30H-150Z" fill="#4f9a4a" />
  {[-120, -70, -20, 30, 80, 125].map((x, k) => <g key={k}><rect x={x - 18} y={-40} width={36} height={100} fill="#bfe6ff" strokeWidth={3} />{[0, 1, 2].map((j) => {const f = (t * 1.6 + j / 3 + k * 0.17) % 1; return <path key={j} d={`M${x - 10 + j * 10},${-40 + f * 90}v14`} stroke="#fff" strokeWidth={4} />;})}</g>)}
  <path d="M-150,60Q0,40 150,60V80H-150Z" fill="#4e9fcf" />{Array.from({length: 8}, (_, k) => {const f = (t + k / 8) % 1; return <circle key={k} cx={-130 + k * 37} cy={56 - f * 30} r={8 + f * 10} fill="#fff" opacity={1 - f} stroke="none" />;})}</g></svg>;
const Hito: React.FC<{s: number}> = ({s}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><rect x={-60} y={-16} width={120} height={22} fill="#c9b48a" /><rect x={-26} y={-150} width={52} height={136} fill="#e8dcc0" /><path d="M-32,-150H32L24,-170H-24Z" fill="#c9b48a" /><text x={0} y={-90} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={20} fill={O} stroke="none">ZERO</text><text x={0} y={-66} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={20} fill={O} stroke="none">MILE</text></g>;
const Palmera: React.FC<{s: number; t: number; k: number}> = ({s, t, k}) => <g transform={`scale(${s}) rotate(${Math.sin(t * 1.5 + k) * 4})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-6,0Q-14,-70 4,-130L14,-128Q0,-70 8,0Z" fill="#a0703c" />{[0, 60, 120, 180, 240, 300].map((g) => <path key={g} transform={`translate(9 -130) rotate(${g + Math.sin(t * 2 + k + g) * 6})`} d="M0,0Q40,-26 80,6Q40,-6 0,0Z" fill="#3c9a3c" />)}</g>;
const Meta: React.FC<{s: number; t: number}> = ({s, t}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5}><path d="M0,0V-180" strokeWidth={8} />{Array.from({length: 12}, (_, k) => {const x = (k % 4) * 22, y = Math.floor(k / 4) * 22, w = Math.sin(t * 6 + x * 0.05) * 6; return <rect key={k} x={x} y={-180 + y + w} width={22} height={22} fill={(k + Math.floor(k / 4)) % 2 ? '#fff' : '#222'} strokeWidth={2} />;})}</g>;
const TukTuk: React.FC<{t: number; s: number}> = ({t, s}) => {const v = Math.sin(t * 40) * 2; return <g transform={`scale(${s}) translate(0 ${v})`} stroke={O} strokeWidth={6} strokeLinejoin="round">
  <path d="M-120,-10V-110Q-120,-150 -70,-150H60Q110,-150 120,-100L130,-10Z" fill="#2e9e55" /><path d="M-110,-150Q-5,-178 110,-150" fill="none" /><rect x={-128} y={-160} width={256} height={20} rx={8} fill="#ffcf33" />
  <path d="M40,-130H100Q112,-128 116,-100V-60H40Z" fill="#cfeaf7" /><rect x={-130} y={-20} width={262} height={24} rx={10} fill="#ffcf33" />
  {[-80, 92].map((x) => <g key={x} transform={`translate(${x} 10) rotate(${t * 900})`}><circle r={30} fill="#333" /><circle r={12} fill="#aaa" /><path d="M-12,0H12M0,-12V12" stroke="#666" /></g>)}
  {Array.from({length: 4}, (_, k) => {const f = (t * 2.5 + k / 4) % 1; return <circle key={k} cx={-150 - f * 120} cy={-10 - f * 40} r={10 + f * 22} fill="#d8cdb8" opacity={(1 - f) * 0.8} stroke="none" />;})}</g>;};
const Avion: React.FC<{t: number; s: number}> = ({t, s}) => <g transform={`scale(${s}) rotate(-14)`} stroke={O} strokeWidth={6} strokeLinejoin="round"><path d="M-150,0Q-150,-26 -110,-26H120Q160,-20 170,0Q160,20 120,26H-110Q-150,26 -150,0Z" fill="#fbfbf7" /><path d="M-20,-20L-70,-110H-30L40,-20Z" fill="#e4233b" /><path d="M-20,20L-70,110H-30L40,20Z" fill="#e4233b" /><path d="M-150,-4L-176,-70H-140L-110,-20Z" fill="#1fae4a" />{[-80, -40, 0, 40, 80].map((x) => <circle key={x} cx={x} cy={-4} r={8} fill="#9fd3f0" strokeWidth={3} />)}<path d={`M-200,${Math.sin(t * 20) * 3}H-250`} stroke="#fff" strokeWidth={8} opacity={0.7} /></g>;

// zona que se escribe bajo el caminante (como «DESIERTO DE SONORA» en el de México)
const ZONAS: [number, number, string][] = [[0, 450, 'ACEH'], [450, 1150, 'NORTH SUMATRA'], [1150, 1600, 'RIAU'], [1600, 1900, 'JAMBI'], [1900, 2350, 'SOUTH SUMATRA'], [2350, B0, 'LAMPUNG'], [B0, B1, 'SUNDA STRAIT'], [B1, B1 + 80, 'BANTEN'], [B1 + 80, B1 + 160, 'JAKARTA'], [B1 + 160, B1 + 400, 'WEST JAVA'], [B1 + 400, B1 + 720, 'CENTRAL JAVA'], [B1 + 720, B1 + 1260, 'EAST JAVA'], [B1 + 1260, 99999, 'BANYUWANGI']];
const CIUDADES: [string, number, number][] = [['Banda Aceh', 95.32, 5.55], ['Medan', 98.67, 3.59], ['Pekanbaru', 101.45, 0.51], ['Padang', 100.35, -0.95], ['Palembang', 104.76, -2.99], ['Jakarta', 106.85, -6.2], ['Bandung', 107.61, -6.91], ['Semarang', 110.42, -6.97], ['Surabaya', 112.75, -7.25], ['Banyuwangi', 114.39, -8.15], ['Kuala Lumpur', 101.69, 3.14], ['Singapore', 103.82, 1.35], ['Pontianak', 109.33, -0.03]];

// ---------- marcador: día, km y barra ----------
const Marcador: React.FC<{t: number; km: number}> = ({t, km}) => {
  const e = suave((t - h2.t1 + 0.35) / 0.35); if (e <= 0) return null;
  const dia = diaDe(km), pct = Math.round((km / TOTAL) * 100), noche = Math.floor(km / 14) % 3 === 2, salto = pulso(t, d1.t0, 0.4);
  return <div style={{position: 'absolute', left: 40, top: 112, width: 1000, height: 222, opacity: e, transform: `translateY(${(1 - e) * -60}px) scale(${1 + salto * 0.05})`, background: 'rgba(255,247,226,.97)', border: `6px solid ${O}`, borderRadius: 28, boxShadow: '0 12px 24px rgba(0,0,0,.35)', fontFamily: 'Rubik', fontWeight: 900, color: O}}>
    <div style={{position: 'absolute', left: 26, top: 14, fontSize: 34, letterSpacing: 1}}>DAY</div>
    <svg style={{position: 'absolute', left: 104, top: 14}} width={42} height={42} viewBox="-21 -21 42 42">{noche ? <path d="M6,-16A16,16 0 1 0 6,16A12,12 0 1 1 6,-16Z" fill="#6b7bd6" stroke={O} strokeWidth={3} /> : <g transform={`rotate(${t * 90})`}>{Array.from({length: 8}, (_, k) => <path key={k} transform={`rotate(${k * 45})`} d="M0,-19V-13" stroke="#f2a20a" strokeWidth={4} strokeLinecap="round" />)}<circle r={10} fill="#ffcf33" stroke={O} strokeWidth={3} /></g>}</svg>
    <div style={{position: 'absolute', left: 22, top: 54, width: 168, fontSize: dia >= 100 ? 76 : 104, lineHeight: 1, color: km >= TOTAL ? '#1f9d55' : O, fontVariantNumeric: 'tabular-nums'}}>{dia}</div>
    <div style={{position: 'absolute', left: 196, top: 16, right: 30, height: 190, borderLeft: `5px solid ${O}`, paddingLeft: 22}}>
      <div style={{fontSize: 62, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>{miles(km)}<span style={{fontSize: 34, color: '#7a6a4a'}}> / {miles(TOTAL)} km</span><span style={{position: 'absolute', right: 0, top: 8, fontSize: 50, color: '#d62f2a'}}>{pct} %</span></div>
      <div style={{position: 'relative', marginTop: 10, height: 44, borderRadius: 22, background: '#e6d7ae', boxShadow: `0 0 0 5px ${O}`, overflow: 'hidden'}}><div style={{width: `${(km / TOTAL) * 100}%`, height: '100%', background: 'linear-gradient(90deg,#e4233b 0 50%,#fbfbf7 50% 100%)', backgroundSize: '760px 100%'}} /></div>
      <div style={{position: 'absolute', left: 22 + (km / TOTAL) * 700, top: 66, width: 50, height: 50}}><Bola t={t} x={25} y={25} R={21} p={base(WK)} relleno={FLG[WK]} cara={km >= TOTAL ? 'risa' : 'decidido'} semilla={1} /></div>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 16, fontSize: 28, color: '#5a4a32'}}><span>📍 BANDA ACEH</span><span>🏁 BANYUWANGI</span></div>
    </div>
  </div>;
};

export const Vista: React.FC = () => {
  const t = useCurrentFrame() / FPS, c = camDe(t), pr = proyector(c), esc = escZ(c.z);
  const dd = kmDe(t), km = kmV(dd), v = viaja(t), enBarco = dd > B0 + 0.5 && dd < B1 - 0.5, anda = !enBarco && (v > 0.02 || (t > h2.t1 - 0.1 && t < d1.t0 + 0.05 && Math.abs(kmDe(t + 0.05) - dd) > 0.5));
  const hab = TS.find((m) => t >= m.t0 && t <= m.t1), boca = cl(0.4 + 0.35 * Math.sin(t * 23) + 0.25 * Math.sin(t * 37 + 1), 0.06);
  const items: {o: number; n: React.ReactNode}[] = [];
  type Op = {h?: number; rot?: number; mirar?: number; agua?: string; manos?: number; agita?: boolean; extra?: (R: number) => React.ReactNode; detras?: (R: number) => React.ReactNode; z?: number; k?: string; sx?: number; sy?: number; sudor?: number};
  const poner = (p: Quien, X: number, Y: number, r: number, cara: Cara, o: Op = {}) => {
    const h = o.h ?? 0, g = pr(X, Y, 0), q = pr(X, Y, h); if (!g || !q || !dentro(q, 420) || r <= 0.5) return;
    const R = r * q.e * esc, habla = hab?.quien === p, som = Math.max(0.3, 1 - h / 500);
    items.push({o: g.y + (o.z ?? 0), n: <React.Fragment key={o.k ?? p}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><ellipse cx={g.x} cy={g.y} rx={R * 0.95 * som} ry={R * 0.35 * som} fill="#1a1208" opacity={0.32} /></svg>
      <Bola t={t} x={q.x} y={q.y - R * 0.92} R={R} p={base(p)} relleno={FLG[p]} cara={cara} habla={habla} boca={habla ? boca : 0} mirar={o.mirar ?? Math.sin(t * 1.4 + X) * 0.4} semilla={p.charCodeAt(0) % 7} rot={o.rot ?? Math.sin(t * 2.2 + X * 0.01) * 2.5} sudor={o.sudor ?? (cara === 'nervioso' || cara === 'miedo' || cara === 'triste' ? 1 : 0)} manos={o.manos ?? (habla ? 0.75 : 0.35)} agita={o.agita} sx={o.sx} sy={o.sy} detras={o.detras} delante={(rr) => <><Gorro p={p} R={rr} t={t} />{o.extra?.(rr)}</>} />
    </React.Fragment>});
  };
  const pieza = (k: string, X: number, Y: number, z: number, n: (s: number) => React.ReactNode, e = 1) => {const g = pr(X, Y, 0); if (g && dentro(g, 600) && e > 0.01) items.push({o: g.y + z, n: <svg key={k} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><g transform={`translate(${g.x} ${g.y})`}>{n(g.e * esc * 0.55 * e)}</g></svg>});};

  // ---- el caminante (India): cada paso bota, se balancea y levanta polvo; mochila y bastón
  const [PX, PY] = enRuta(dd), dir = rumbo(dd), paso = anda ? Math.abs(Math.sin(t * (v > 0.3 ? 16 : 9))) : 0;
  const caraIn: Cara = enBarco ? 'nervioso' : t < h2.t0 ? 'decidido' : t < h2.t1 ? 'enfado' : v > 0.3 ? 'decidido' : (hab?.id === 'a1' ? 'nervioso' : hab?.id === 'c2' ? 'triste' : hab?.id === 'd1' ? 'risa' : hab?.id === 'd3' ? 'chulo' : hab?.id === 'b2' ? 'decidido' : hab?.id === 'a3' ? 'feliz' : hab?.id === 'c1' ? 'feliz' : t > d1.t0 ? 'feliz' : 'neutral');
  poner(WK, PX, PY, 60, caraIn, {k: 'walker', h: (enBarco ? 46 + Math.sin(t * 5) * 6 : 0) + paso * 34 + (t > d1.t0 && t < d1.t1 ? Math.abs(Math.sin(t * 9)) * 60 : 0), rot: anda ? Math.sin(t * (v > 0.3 ? 16 : 9)) * 9 : Math.sin(t * 2) * 3, mirar: Math.cos(dir) * 0.7, sudor: t > c2.t0 - 0.3 && t < c2.t1 + 0.2 ? 1 : 0, manos: anda ? 0.55 : undefined, agita: hab?.id === 'd1',
    detras: (R) => enBarco ? null :  <g stroke={O} strokeWidth={R * 0.06}><rect x={-R * 1.15} y={-R * 0.55} width={R * 0.55} height={R * 0.95} rx={R * 0.16} fill="#a0703c" /><path d={`M${-R * 1.12},${-R * 0.2}H${-R * 0.62}`} /><path d={`M${R * 1.05},${R * 0.9}L${R * 1.25},${-R * 0.75}`} stroke="#7a4a24" strokeWidth={R * 0.1} strokeLinecap="round" /></g>,
    extra: (R) => <>{[-1, 1].map((l) => <ellipse key={l} cx={l * R * 0.42} cy={R * 0.98 - (anda ? Math.max(0, Math.sin(t * (v > 0.3 ? 16 : 9) + (l > 0 ? Math.PI : 0))) * R * 0.25 : 0)} rx={R * 0.26} ry={R * 0.13} fill="#7a4a24" stroke={O} strokeWidth={R * 0.05} />)}{t > c2.t0 - 0.2 && t < c2.t1 + 0.3 && <g>{[-0.42, 0.42].map((x) => <rect key={x} x={x * R - R * 0.2} y={R * 0.86} width={R * 0.4} height={R * 0.18} fill="#fff" stroke={O} strokeWidth={R * 0.03} />)}</g>}</>});
  // polvo de los pasos
  if (anda) Array.from({length: 6}, (_, k) => {const f = (t * 2.2 + k / 6) % 1, [x, y] = enRuta(dd - 8 - f * 30 * (1 + v * 3)); pieza('polvo' + k, x + (rnd(k) - 0.5) * 30, y, -2, (s) => <circle r={(14 + f * 30) * s * 1.6} fill="#e3d3b0" opacity={(1 - f) * 0.7} stroke="none" />);});

  // ---- Banda Aceh: Malasia (justo enfrente) se ríe; palmeras; cartel de salida
  if (t < a1.t0 + 0.3 || t > e1.t0 - 0.7) {
    const [SX, SY] = RP[0], fin = t > e1.t0 - 0.7;
    pieza('salida', SX - 150, SY - 40, -1, (s) => <g transform={`scale(${s * 1.6})`} stroke={O} strokeWidth={5}><path d="M0,0V-110" strokeWidth={7} /><rect x={-4} y={-120} width={128} height={50} rx={6} fill="#fff6df" /><text x={60} y={-86} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={30} fill="#d62f2a" stroke="none">START</text></g>);
    [[-230, -120], [200, 60], [-120, 90]].forEach(([dx, dy], k) => pieza('selva' + k, SX + dx, SY + dy, -5, (s) => <Palmera s={s * 1.1} t={t} k={k + 3} />));
    if (!fin) {const sp = cl((t - h2.t0 + 0.3) / 0.3); poner('my', SX + 130, SY - 70, 50 * back(sp), t < h2.t0 ? 'neutral' : 'risa', {h: Math.abs(Math.sin(t * 6.2)) * 34 * (t > h2.t0 && t < h2.t1 ? 1 : 0.2), rot: Math.sin(t * 3.4) * 12, mirar: -0.8, manos: 0.9, agita: t > h2.t0 && t < h2.t1});}
    if (fin) {const sp = cl((t - e1.t0 + 0.4) / 0.35); poner('jp', SX + 130, SY - 40, 56 * back(sp), 'feliz', {h: (1 - sp) * 260 + Math.abs(Math.sin(t * 6)) * 14, rot: (1 - sp) * 180, mirar: -0.7, manos: 0.9});}
  }
  // ---- lago Toba
  const TB = G(98.85, 2.6);
  if (t > a3.t0 - 0.6 && t < b1.t0 - 0.2) pieza('toba', TB[0] + 230, TB[1] - 40, -4, (s) => <Lago s={s * 1.15} t={t} n="LAKE TOBA" />, back((t - a3.t0 + 0.5) / 0.4));
  // ---- estrecho de la Sonda: el mar corta el camino
  const MC = G(105.75, -5.87), BL = G(106.0, -5.93);
  if (t > b1.t0 - 0.5 && t < c1.t0 - 0.2) {const e = back((t - b1.t0 + 0.5) / 0.4); pieza('rio', MC[0] + 30, MC[1] + 10, -6, (s) => <Rio s={s * 0.95} t={t} />, e);}
  // ---- Australia llega en el ferry (¡TUUT!); el caminante sube SOLO para el estrecho
  if (t > b1.t0 - 0.9 && t < c1.t0 + 0.2) {
    const ent = ease((t - b1.t0 + 0.9) / 0.8), cruza = cl((dd - B0) / (B1 - B0)), sal = suave((t - (KF[8][0] + 0.05)) / 0.5);
    const X = dd > B0 + 0.5 ? PX : MC[0] + 150 + 420 * (1 - ent), Y = dd > B0 + 0.5 ? PY + 30 : MC[1] + 75;
    const XX = X + 380 * sal, YY = Y + 120 * sal;
    if (cruza < 1 || sal < 1) {pieza('lancha', XX, YY + 18, -2, (s) => <g transform="scale(-1 1)"><Lancha t={t} s={s * 0.95} /></g>); poner('au', XX + 60, YY + 4, 36, t < b2.t0 ? 'chulo' : cruza > 0 ? 'feliz' : 'risa', {k: 'au', h: 70 + Math.sin(t * 3) * 4, z: 40, rot: Math.sin(t * 2.8) * 5, mirar: 0.8, manos: 0.6});}
  }
  // ---- Yakarta: el Monas
  const JK = G(106.83, -6.18);
  if (t > c1.t0 - 0.5 && t < c2.t0) pieza('monas', JK[0] + 100, JK[1] - 30, -4, (s) => <Monas s={s * 1.0} t={t} />, back((t - c1.t0 + 0.3) / 0.35));
  // ---- Surabaya: el Bromo echa humo
  const BR = G(112.95, -7.94);
  if (t > c2.t0 - 0.5 && t < d1.t0) pieza('bromo', BR[0] + 60, BR[1] - 10, -4, (s) => <Volcan s={s * 1.0} t={t} />, back((t - c2.t0 + 0.3) / 0.35));
  // ---- Banyuwangi: meta, palmeras, confeti, Malasia llega cayendo, avión
  const KY = RP[RP.length - 1];
  if (t > c2.t1) {
    pieza('meta', KY[0] + 60, KY[1] - 12, -3, (s) => <Meta s={s * 1.3} t={t} />);
    [[-120, -40], [-160, 10], [150, -60]].forEach(([dx, dy], k) => pieza('pal' + k, KY[0] + dx, KY[1] + dy, -5, (s) => <Palmera s={s * 1.2} t={t} k={k} />));
    const sn = cl((t - d2.t0 + 0.45) / 0.4); if (sn > 0) poner('my', KY[0] - 95, KY[1] - 30, 46 * back(sn), t > e0.t0 ? 'duda' : 'risa', {k: 'my2', h: (1 - sn) * 300 + Math.abs(Math.sin(t * 5.5)) * 22, rot: (1 - sn) * 300 + Math.sin(t * 3.6) * 12, mirar: 0.8, manos: 0.8, agita: t > d2.t0 && t < d2.t1});
  }
  items.sort((a, b) => a.o - b.o);

  // ruta: toda en discontinua; lo andado, gruesa en amarillo
  const ruta = RP.map(([x, y]) => `${x},${y}`).join(' ');
  const hecho: string[] = []; for (let k = 0; k <= dd + 1; k += 25) {const [x, y] = enRuta(Math.min(k, dd)); hecho.push(`${x},${y}`);}
  const golpe = (t > d1.t0 ? Math.exp(-(t - d1.t0) * 7) * Math.sin((t - d1.t0) * 50) * 14 : 0);
  const zona = ZONAS.find(([a, b]) => dd >= a && dd < b)!, gW = pr(PX, PY, 0);
  const tit = t < h2.t1 ? 1 - suave((t - h2.t1 + 0.3) / 0.25) : t > FIN - 0.3 ? suave((t - FIN + 0.3) / 0.25) : 0;
  const conf = t > d1.t0 ? t - d1.t0 : -1;
  return (
    <AbsoluteFill style={{background: '#2c6892', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${golpe * 0.4}px, ${golpe}px)`}}>
        <div style={{position: 'absolute', inset: 0, perspective: PERSP, perspectiveOrigin: `540px ${c.sy ?? 930}px`}}>
          <div style={{position: 'absolute', left: 540, top: c.sy ?? 930, width: 0, height: 0, transformOrigin: '0 0', transform: `rotateX(${c.inc}deg) rotateZ(${c.rot}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`}}>
            <Img src={staticFile('shorts/fondo_mundo.jpg')} style={{position: 'absolute', left: -3200, top: -4600, width: MW + 6400, height: MH + 9200, maxWidth: 'none'}} />
            <Img src={staticFile('shorts/s3/region.jpg')} style={{position: 'absolute', left: 0, top: 0, width: MW, height: MH, maxWidth: 'none'}} />
            <svg width={MW} height={MH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              {Array.from({length: 60}, (_, k) => {const X = wx(88 + rnd(k) * 30), Y = wy(-16 + rnd(k + 90) * 12), d = Math.sin(t * 2.2 + k) * 10; return <path key={'o' + k} d={`M${X + d - 30},${Y} q15,-13 30,0 t30,0`} fill="none" stroke="#bfe6ff" strokeOpacity={0.3 + 0.2 * Math.sin(t * 3 + k * 2)} strokeWidth={5} strokeLinecap="round" />;})}
              <Ballena t={t} x={wx(91)} y={wy(-6)} /><Ballena t={t + 2} x={wx(110)} y={wy(-12)} /><Barco t={t} x={wx(108.5)} y={wy(-4.2)} /><Barco t={t + 2} x={wx(95.5)} y={wy(0.5)} /><Barco t={t + 1} x={wx(116)} y={wy(-5.5)} />
              <polyline points={ruta} fill="none" stroke={O} strokeWidth={13} strokeOpacity={0.35} strokeDasharray="22 16" strokeLinejoin="round" strokeLinecap="round" />
              {hecho.length > 1 && <><polyline points={hecho.join(' ')} fill="none" stroke={O} strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" /><polyline points={hecho.join(' ')} fill="none" stroke="#ffd84a" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" /></>}
              {CIUDADES.map(([n, lo, la]) => {const [x, y] = G(lo, la); return <g key={n}><circle cx={x} cy={y} r={9} fill="#fff" stroke={O} strokeWidth={4} /><text x={x + 14} y={y - 10} fontFamily="Rubik" fontWeight={900} fontSize={26} fill="#2b2014" stroke="#fff6df" strokeWidth={6} paintOrder="stroke">{n}</text></g>;})}
              
            </svg>
          </div>
        </div>
        {items.map((i) => i.n)}
        {gW && t > 0.2 && t < d2.t0 && <div style={{position: 'absolute', left: gW.x, top: gW.y + 34, transform: 'translate(-50%,0)', background: '#fff6df', border: `5px solid ${O}`, borderRadius: 14, padding: '4px 18px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 36, color: '#c4600e', whiteSpace: 'nowrap', boxShadow: '0 8px 14px rgba(0,0,0,.3)'}}>{zona[2]}</div>}
        {t > b1.t0 - 0.3 && t < b1.t0 + 0.6 && <div style={{position: 'absolute', left: 700, top: 760, transform: `rotate(-10deg) scale(${back((t - b1.t0 + 0.3) / 0.25)})`, fontFamily: 'Luckiest Guy', fontSize: 92, color: '#ffd84a', WebkitTextStroke: `14px ${O}`, paintOrder: 'stroke fill'}}>TOOT!</div>}
        {t > d3.t0 - 0.1 && t < d3.t1 + 0.9 && (() => {const u = (t - d3.t0 + 0.1) / 1.6; return <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}><g transform={`translate(${mez(-260, 1340, u)} ${mez(1180, 520, u)})`}><Avion t={t} s={1.6} /></g></svg>;})()}
      </AbsoluteFill>
      {conf > 0 && conf < 2.6 && <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>{Array.from({length: 70}, (_, k) => {const x = 540 + (rnd(k) - 0.5) * 1100 * Math.min(1, conf * 2.4), y = 700 - Math.sin(Math.min(1, conf * 1.6) * Math.PI / 2) * (200 + rnd(k + 2) * 400) + conf * conf * 260; return <rect key={k} x={x} y={y} width={18} height={10} fill={['#e4233b', '#fbfbf7', '#e4233b', '#ffd84a', '#fbfbf7'][k % 5]} transform={`rotate(${conf * 400 * (rnd(k + 4) - 0.5)} ${x} ${y})`} stroke={O} strokeWidth={1.5} />;})}</svg>}
      {t > d1.t0 && t < d2.t0 + 0.2 && <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', transform: `scale(${back((t - d1.t0) / 0.3) * (1 - suave((t - d2.t0) / 0.2))}) rotate(-4deg)`, fontFamily: 'Luckiest Guy', fontSize: 150, color: '#ffd84a', WebkitTextStroke: `20px ${O}`, paintOrder: 'stroke fill', textShadow: '0 12px 22px rgba(0,0,0,.4)'}}>98 DAYS!</div>}
      {t > W('e0b', 0) && t < e1.t0 + 0.05 && <div style={{position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', transform: `scale(${back((t - W('e0b', 0)) / 0.3) * (1 - suave((t - e1.t0 + 0.15) / 0.2))})`}}><span style={{display: 'inline-block', background: '#fff6df', border: `6px solid ${O}`, borderRadius: 26, padding: '12px 30px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 46, lineHeight: 1.15, color: '#1c6ea4', boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>Indonesia has<br /><span style={{color: '#d62f2a'}}>17,000+ ISLANDS</span> 🏝️</span></div>}
      {t > W('e1', 1) - 0.3 && <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', transform: `scale(${back((t - W('e1', 1) + 0.3) / 0.3) * (1 - suave((t - FIN + 0.2) / 0.15))})`}}><span style={{display: 'inline-block', background: '#ffd84a', border: `6px solid ${O}`, borderRadius: 26, padding: '14px 34px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 56, lineHeight: 1.1, color: O, boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>Which country next? 👇</span></div>}
      {t > W('d2', 1) && t < d3.t1 + 0.1 && <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', transform: `scale(${back((t - W('d2', 1)) / 0.3) * (1 - suave((t - d3.t1 + 0.15) / 0.2))}) rotate(3deg)`}}><div style={{display: 'inline-block', background: '#fff6df', border: `7px solid ${O}`, borderRadius: 26, padding: '10px 24px 14px', boxShadow: '0 12px 20px rgba(0,0,0,.35)'}}><Isla t={t} /><div style={{fontFamily: 'Luckiest Guy', fontSize: 58, color: '#1c6ea4', lineHeight: 1}}>BALI</div><div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 34, color: '#b3201f'}}>just across the water 🏝️</div></div></div>}
      <Marcador t={t} km={km} />
      {tit > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: 80, lineHeight: 1.02, color: '#fff', WebkitTextStroke: `18px ${O}`, paintOrder: 'stroke fill', opacity: tit, textShadow: '0 12px 22px rgba(0,0,0,.4)'}}>HOW MANY DAYS TO<br />WALK ACROSS<br /><span style={{fontSize: 118, color: '#e4233b'}}>INDONESIA</span>?</div>}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(20,10,0,.42) 100%)'}} />
      <Subs t={t} />
      {TS.map((m) => <Sequence key={m.id} from={Math.round(m.t0 * FPS)}><Audio src={staticFile(`shorts/s3/${m.id}.wav`)} /></Sequence>)}
    </AbsoluteFill>
  );
};

export const Agujero3 = {Comp: Vista, DUR: DURACION};
