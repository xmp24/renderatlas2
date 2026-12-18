// Short HOW MANY DAYS TO WALK ACROSS THE USA? (New York -> Los Angeles, ~2,800 mi, 25 mi/day) (1080x1920). Formato nuevo «cruzar andando». Guion: s3.json.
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
import S3 from './s4.json';
import D3 from './s4_dur.json';
import P3 from './s4_pal.json';

type Quien = Pais | 'in' | 'np' | 'lk' | 'nar';
// BRASIL: Oiapoque -> Chuí. dd = distancia sobre el dibujo (incluye 330 «km» de barco por el Amazonas, que NO cuentan); km = lo andado de verdad
const FPS = 30;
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
const TOTAL = 2800, KMDIA = 25, B0 = 99998, B1 = 99999, TOTALD = TOTAL; // miles (sin barco)
const kmV = (d: number) => (d < B0 ? d : d < B1 ? B0 : d - (B1 - B0)); // km andados (el barco no cuenta)
const RUTA: [string, number, number, number][] = [
  ['New York', -74.0, 40.71, 0], ['Allentown', -75.49, 40.6, 88], ['Harrisburg', -76.88, 40.27, 168], ['Pittsburgh', -79.99, 40.44, 368], ['Columbus', -82.99, 39.96, 551],
  ['Indianapolis', -86.16, 39.77, 725], ['St. Louis', -90.2, 38.63, 968], ['Joplin', -94.51, 37.08, 1246], ['Tulsa', -95.99, 36.15, 1356], ['Oklahoma City', -97.52, 35.47, 1465],
  ['Amarillo', -101.83, 35.22, 1723], ['Albuquerque', -106.65, 35.08, 2011], ['Gallup', -108.74, 35.53, 2150], ['Flagstaff', -111.65, 35.2, 2334], ['Kingman', -114.05, 35.19, 2480],
  ['Barstow', -117.02, 34.9, 2637], ['Los Angeles', -118.49, 34.01, TOTALD],
];
const RP = RUTA.map(([, lo, la]) => G(lo, la));
const enRuta = (km: number): [number, number] => {
  const k = cl(km, 0, TOTALD); let i = 0; while (i < RUTA.length - 2 && RUTA[i + 1][3] < k) i++;
  const u = (k - RUTA[i][3]) / (RUTA[i + 1][3] - RUTA[i][3]); return [mez(RP[i][0], RP[i + 1][0], u), mez(RP[i][1], RP[i + 1][1], u)];
};
const rumbo = (km: number) => {const [x0, y0] = enRuta(km - 25), [x1, y1] = enRuta(km + 25); return Math.atan2(y1 - y0, x1 - x0);};
// km en cada momento: tramos rápidos en los huecos, casi quieto mientras hablan
const KF: [number, number][] = [[0, 0], [h2.t1 - 0.05, 0], [a1.t0 + 0.1, 168], [a2.t1, 175], [a3.t0 + 0.05, 962], [b2.t1 + 0.1, 975], [c1.t0 + 0.1, 1995], [c1.t1, 2000], [c2.t0 + 0.05, 2495], [c2.t1, 2500], [d1.t0 + 0.02, TOTALD], [FIN + 1, TOTALD]];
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
  if (t > d3.t0 + 0.4) {const u = suave((t - d3.t0 - 0.4) / 0.6); c = {...c, x: mez(c.x, wx(-116.5), u), y: mez(c.y, wy(35.2), u), z: mez(c.z, 1.0, u)};}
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
const FLG: Partial<Record<Quien, (R: number) => React.ReactNode>> = {in: INF, np: NPF, lk: LKF};
const base = (p: Quien): Pais => (FLG[p] ? 'es' : (p as Pais));
const Gorro: React.FC<{p: Quien; R: number; t: number}> = ({p, R, t}) => p === 'in' ? <Turbante R={R} /> : p === 'np' ? <Topi R={R} /> : FLG[p] ? null : <Accesorios p={p as Pais} R={R} t={t} />;
// Estatua de la Libertad + rascacielos (salida en Nueva York)
const Libertad: React.FC<{s: number; t: number}> = ({s, t}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><rect x={-40} y={-40} width={80} height={40} fill="#b9a58a" /><path d="M-26,-40L-20,-120H20L26,-40Z" fill="#7cc4a4" /><circle cy={-134} r={17} fill="#7cc4a4" />{[-2, -1, 0, 1, 2].map((k) => <path key={k} d={`M${k * 7},-148l${k * 4},-16`} stroke="#7cc4a4" strokeWidth={6} strokeLinecap="round" />)}<path d="M14,-112L32,-186" stroke="#7cc4a4" strokeWidth={12} strokeLinecap="round" /><path d={`M24,-196q8,${-18 - Math.sin(t * 9) * 5} 16,0z`} fill="#ffb81f" /><rect x={-24} y={-104} width={14} height={22} fill="#7cc4a4" strokeWidth={3} /></g>;
const Torres: React.FC<{s: number; t: number}> = ({s, t}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round">{[[-110, 150, 44, '#9fb3c8'], [-60, 220, 50, '#b7c7d6'], [-6, 300, 40, '#8ea4ba'], [40, 190, 56, '#c3d1de'], [100, 130, 40, '#a9bccd']].map(([x, h, w, c], k) => <g key={k}><rect x={x as number} y={-(h as number)} width={w as number} height={h as number} fill={c as string} />{Array.from({length: Math.floor((h as number) / 34)}, (_, j) => <rect key={j} x={(x as number) + 9} y={-(h as number) + 14 + j * 34} width={(w as number) - 18} height={12} fill={(j + k + Math.floor(t * 2)) % 5 ? '#fff3b0' : '#5d7085'} strokeWidth={2} />)}</g>)}<path d="M18,-300V-340" strokeWidth={4} /></g>;
// Gateway Arch (St. Louis)
const Arco: React.FC<{s: number; t: number}> = ({s}) => <g transform={`scale(${s})`} stroke={O} strokeLinejoin="round"><path d="M-110,0Q-100,-260 0,-262Q100,-260 110,0" fill="none" strokeWidth={30} /><path d="M-110,0Q-100,-260 0,-262Q100,-260 110,0" fill="none" stroke="#dfe6ee" strokeWidth={20} /><path d="M-102,-20Q-92,-240 0,-244" fill="none" stroke="#fff" strokeWidth={5} /><rect x={-150} y={-6} width={300} height={16} fill="#6fa85a" strokeWidth={4} /></g>;
// camión de tacos de México
const TacoTruck: React.FC<{t: number; s: number}> = ({t, s}) => {const v = Math.sin(t * 14) * 2; return <g transform={`scale(${s}) translate(0 ${v})`} stroke={O} strokeWidth={6} strokeLinejoin="round">
  <path d="M-170,-10V-140Q-170,-160 -150,-160H70V-10Z" fill="#fbfbf7" /><path d="M70,-120H120Q150,-118 160,-80L170,-10H70Z" fill="#e4233b" /><path d="M82,-108H118Q136,-104 142,-78H82Z" fill="#bfe6ff" strokeWidth={4} />
  <rect x={-170} y={-160} width={80} height={150} fill="#1fae4a" /><rect x={-10} y={-160} width={80} height={150} fill="#e4233b" />
  <rect x={-130} y={-200} width={180} height={44} rx={10} fill="#ffd84a" /><text x={-40} y={-166} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={34} fill={O} stroke="none">TACOS</text>
  <rect x={-150} y={-120} width={190} height={60} rx={6} fill="#5a3a22" /><path d="M-120,-80q20,-34 40,0z" fill="#ffcf5a" strokeWidth={4} /><path d="M-60,-80q20,-34 40,0z" fill="#ffcf5a" strokeWidth={4} /><path d="M-114,-84l28,0" stroke="#3c9a3c" strokeWidth={6} /><path d="M-54,-84l28,0" stroke="#e4233b" strokeWidth={6} />
  {[-110, 110].map((x) => <g key={x} transform={`translate(${x} 0) rotate(${t * 500})`}><circle r={30} fill="#333" /><circle r={12} fill="#aaa" /><path d="M-12,0H12M0,-12V12" stroke="#666" /></g>)}
  {Array.from({length: 4}, (_, k) => {const f = (t * 1.5 + k / 4) % 1; return <circle key={k} cx={-40 + Math.sin(f * 6 + k) * 10} cy={-210 - f * 110} r={10 + f * 18} fill="#eee" opacity={(1 - f) * 0.7} stroke="none" />;})}</g>;};
// globo aerostático (Albuquerque, Balloon Fiesta)
const Globo: React.FC<{s: number; t: number}> = ({s, t}) => {const y = Math.sin(t * 1.6) * 14; return <g transform={`scale(${s}) translate(0 ${y})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M0,-300C-110,-300 -120,-190 -60,-120L-24,-80H24L60,-120C120,-190 110,-300 0,-300Z" fill="#e4233b" /><path d="M0,-300C-46,-280 -50,-170 -24,-80M0,-300C46,-280 50,-170 24,-80" fill="none" strokeWidth={4} /><path d="M-36,-250Q0,-240 36,-250" stroke="#ffd84a" strokeWidth={14} fill="none" /><path d="M-24,-80L-20,-50M24,-80L20,-50" strokeWidth={3} /><rect x={-24} y={-50} width={48} height={36} rx={6} fill="#a0703c" /></g>;};
// cactus saguaro (desierto de Mojave)
const Cactus: React.FC<{s: number; t: number; k: number}> = ({s, t, k}) => <g transform={`scale(${s}) rotate(${Math.sin(t * 1.2 + k) * 2})`} stroke={O} strokeWidth={5} strokeLinejoin="round" fill="#4f9a4a"><rect x={-20} y={-180} width={40} height={180} rx={20} /><path d="M-20,-90H-50Q-62,-90 -62,-102V-140" fill="none" stroke={O} strokeWidth={30} strokeLinecap="round" /><path d="M-20,-90H-50Q-62,-90 -62,-102V-140" fill="none" stroke="#4f9a4a" strokeWidth={20} strokeLinecap="round" /><path d="M20,-120H46Q58,-120 58,-132V-160" fill="none" stroke={O} strokeWidth={30} strokeLinecap="round" /><path d="M20,-120H46Q58,-120 58,-132V-160" fill="none" stroke="#4f9a4a" strokeWidth={20} strokeLinecap="round" /><path d="M-6,-160V-20M6,-150V-30" stroke="#3a7a36" strokeWidth={3} /></g>;
// Gran Cañón (tarjeta)
const Canon: React.FC<{t: number}> = ({t}) => <svg width={300} height={190} viewBox="-150 -110 300 190" style={{display: 'block', margin: '0 auto'}}><g stroke={O} strokeWidth={4} strokeLinejoin="round"><rect x={-150} y={-110} width={300} height={190} fill="#ffd9a8" stroke="none" /><circle cx={90} cy={-70} r={22} fill="#ffcf33" />
  <path d="M-150,-40H-60L-50,-10H-80L-70,20H-100L-90,80H-150Z" fill="#c8643a" /><path d="M150,-30H60L50,0H80L68,30H98L88,80H150Z" fill="#c8643a" /><path d="M-150,-40H-60L-56,-28H-150Z" fill="#e0894f" /><path d="M150,-30H60L56,-18H150Z" fill="#e0894f" />
  <path d="M-90,80Q0,60 88,80" fill="none" /><path d={`M-80,76q20,-6 40,0t40,0t40,0t40,0`} fill="none" stroke="#4e9fcf" strokeWidth={8} /></g></svg>;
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
const Avion: React.FC<{t: number; s: number}> = ({t, s}) => <g transform={`scale(${s}) rotate(-14)`} stroke={O} strokeWidth={6} strokeLinejoin="round"><path d="M-150,0Q-150,-26 -110,-26H120Q160,-20 170,0Q160,20 120,26H-110Q-150,26 -150,0Z" fill="#fbfbf7" /><path d="M-20,-20L-70,-110H-30L40,-20Z" fill="#3c3b6e" /><path d="M-20,20L-70,110H-30L40,20Z" fill="#b22234" /><path d="M-150,-4L-176,-70H-140L-110,-20Z" fill="#b22234" />{[-80, -40, 0, 40, 80].map((x) => <circle key={x} cx={x} cy={-4} r={8} fill="#9fd3f0" strokeWidth={3} />)}<path d={`M-200,${Math.sin(t * 20) * 3}H-250`} stroke="#fff" strokeWidth={8} opacity={0.7} /></g>;

// zona que se escribe bajo el caminante (como «DESIERTO DE SONORA» en el de México)
const ZONAS: [number, number, string][] = [[0, 12, 'NEW YORK'], [12, 60, 'NEW JERSEY'], [60, 410, 'PENNSYLVANIA'], [410, 640, 'OHIO'], [640, 800, 'INDIANA'], [800, 968, 'ILLINOIS'], [968, 1250, 'MISSOURI'], [1250, 1560, 'OKLAHOMA'], [1560, 1735, 'TEXAS'], [1735, 2110, 'NEW MEXICO'], [2110, 2545, 'ARIZONA'], [2545, 99999, 'CALIFORNIA']];
const CIUDADES: [string, number, number][] = [['New York', -74.0, 40.71], ['Pittsburgh', -79.99, 40.44], ['Chicago', -87.63, 41.88], ['St. Louis', -90.2, 38.63], ['Oklahoma City', -97.52, 35.47], ['Denver', -104.99, 39.74], ['Dallas', -96.8, 32.78], ['Albuquerque', -106.65, 35.08], ['Flagstaff', -111.65, 35.2], ['Las Vegas', -115.14, 36.17], ['Los Angeles', -118.24, 34.05], ['Washington', -77.04, 38.9]];

// ---------- marcador: día, km y barra ----------
const Marcador: React.FC<{t: number; km: number}> = ({t, km}) => {
  const e = suave((t - h2.t1 + 0.35) / 0.35); if (e <= 0) return null;
  const dia = diaDe(km), pct = Math.round((km / TOTAL) * 100), noche = Math.floor(km / 14) % 3 === 2, salto = pulso(t, d1.t0, 0.4);
  return <div style={{position: 'absolute', left: 40, top: 112, width: 1000, height: 222, opacity: e, transform: `translateY(${(1 - e) * -60}px) scale(${1 + salto * 0.05})`, background: 'rgba(255,247,226,.97)', border: `6px solid ${O}`, borderRadius: 28, boxShadow: '0 12px 24px rgba(0,0,0,.35)', fontFamily: 'Rubik', fontWeight: 900, color: O}}>
    <div style={{position: 'absolute', left: 26, top: 14, fontSize: 34, letterSpacing: 1}}>DAY</div>
    <svg style={{position: 'absolute', left: 104, top: 14}} width={42} height={42} viewBox="-21 -21 42 42">{noche ? <path d="M6,-16A16,16 0 1 0 6,16A12,12 0 1 1 6,-16Z" fill="#6b7bd6" stroke={O} strokeWidth={3} /> : <g transform={`rotate(${t * 90})`}>{Array.from({length: 8}, (_, k) => <path key={k} transform={`rotate(${k * 45})`} d="M0,-19V-13" stroke="#f2a20a" strokeWidth={4} strokeLinecap="round" />)}<circle r={10} fill="#ffcf33" stroke={O} strokeWidth={3} /></g>}</svg>
    <div style={{position: 'absolute', left: 22, top: 54, width: 160, fontSize: 104, lineHeight: 1, color: km >= TOTAL ? '#1f9d55' : O, fontVariantNumeric: 'tabular-nums'}}>{dia}</div>
    <div style={{position: 'absolute', left: 196, top: 16, right: 30, height: 190, borderLeft: `5px solid ${O}`, paddingLeft: 22}}>
      <div style={{fontSize: 62, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>{miles(km)}<span style={{fontSize: 34, color: '#7a6a4a'}}> / {miles(TOTAL)} mi</span><span style={{position: 'absolute', right: 0, top: 8, fontSize: 50, color: '#d62f2a'}}>{pct} %</span></div>
      <div style={{position: 'relative', marginTop: 10, height: 44, borderRadius: 22, background: '#e6d7ae', boxShadow: `0 0 0 5px ${O}`, overflow: 'hidden'}}><div style={{width: `${(km / TOTAL) * 100}%`, height: '100%', background: 'linear-gradient(90deg,#b22234 0 33%,#fbfbf7 33% 66%,#3c3b6e 66% 100%)', backgroundSize: '760px 100%'}} /></div>
      <div style={{position: 'absolute', left: 22 + (km / TOTAL) * 700, top: 66, width: 50, height: 50}}><Bola t={t} x={25} y={25} R={21} p="us" cara={km >= TOTAL ? 'risa' : 'decidido'} semilla={1} /></div>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 16, fontSize: 28, color: '#5a4a32'}}><span>📍 NEW YORK</span><span>🏁 LOS ANGELES</span></div>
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
  const caraIn: Cara = enBarco ? 'nervioso' : t < h2.t0 ? 'decidido' : t < h2.t1 ? 'enfado' : v > 0.3 ? 'decidido' : (hab?.id === 'a1' ? 'nervioso' : hab?.id === 'c2' ? 'triste' : hab?.id === 'd1' ? 'risa' : hab?.id === 'd3' ? 'chulo' : hab?.id === 'b2' ? 'decidido' : hab?.id === 'a3' ? 'triste' : t > d1.t0 ? 'feliz' : 'neutral');
  poner('us', PX, PY, 60, caraIn, {k: 'walker', h: (enBarco ? 46 + Math.sin(t * 5) * 6 : 0) + paso * 34 + (t > d1.t0 && t < d1.t1 ? Math.abs(Math.sin(t * 9)) * 60 : 0), rot: anda ? Math.sin(t * (v > 0.3 ? 16 : 9)) * 9 : Math.sin(t * 2) * 3, mirar: Math.cos(dir) * 0.7, sudor: t > c2.t0 - 0.3 && t < c2.t1 + 0.2 ? 1 : 0, manos: anda ? 0.55 : undefined, agita: hab?.id === 'd1',
    detras: (R) => enBarco ? null :  <g stroke={O} strokeWidth={R * 0.06}><rect x={-R * 1.15} y={-R * 0.55} width={R * 0.55} height={R * 0.95} rx={R * 0.16} fill="#a0703c" /><path d={`M${-R * 1.12},${-R * 0.2}H${-R * 0.62}`} /><path d={`M${R * 1.05},${R * 0.9}L${R * 1.25},${-R * 0.75}`} stroke="#7a4a24" strokeWidth={R * 0.1} strokeLinecap="round" /></g>,
    extra: (R) => <>{[-1, 1].map((l) => <ellipse key={l} cx={l * R * 0.42} cy={R * 0.98 - (anda ? Math.max(0, Math.sin(t * (v > 0.3 ? 16 : 9) + (l > 0 ? Math.PI : 0))) * R * 0.25 : 0)} rx={R * 0.26} ry={R * 0.13} fill="#7a4a24" stroke={O} strokeWidth={R * 0.05} />)}{t > c2.t0 - 0.2 && t < c2.t1 + 0.3 && <g>{[-0.42, 0.42].map((x) => <rect key={x} x={x * R - R * 0.2} y={R * 0.86} width={R * 0.4} height={R * 0.18} fill="#fff" stroke={O} strokeWidth={R * 0.03} />)}</g>}</>});
  // polvo de los pasos
  if (anda) Array.from({length: 6}, (_, k) => {const f = (t * 2.2 + k / 6) % 1, [x, y] = enRuta(dd - 8 - f * 30 * (1 + v * 3)); pieza('polvo' + k, x + (rnd(k) - 0.5) * 30, y, -2, (s) => <circle r={(14 + f * 30) * s * 1.6} fill="#e3d3b0" opacity={(1 - f) * 0.7} stroke="none" />);});

  // ---- Oiapoque: Francia (Guayana Francesa, justo enfrente) se ríe; selva; cartel de salida
  if (t < a1.t0 + 0.3 || t > e1.t0 - 0.7) {
    const [SX, SY] = RP[0], fin = t > e1.t0 - 0.7;
    pieza('salida', SX - 150, SY - 40, -1, (s) => <g transform={`scale(${s * 1.6})`} stroke={O} strokeWidth={5}><path d="M0,0V-110" strokeWidth={7} /><rect x={-4} y={-120} width={128} height={50} rx={6} fill="#fff6df" /><text x={60} y={-86} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={30} fill="#d62f2a" stroke="none">START</text></g>);
    pieza('torres', SX - 230, SY - 120, -5, (s) => <Torres s={s * 0.9} t={t} />); pieza('libertad', SX + 60, SY + 120, -4, (s) => <Libertad s={s * 1.1} t={t} />);
    if (!fin) {const sp = cl((t - h2.t0 + 0.3) / 0.3); poner('ca', SX + 130, SY - 70, 50 * back(sp), t < h2.t0 ? 'neutral' : 'risa', {h: Math.abs(Math.sin(t * 6.2)) * 34 * (t > h2.t0 && t < h2.t1 ? 1 : 0.2), rot: Math.sin(t * 3.4) * 12, mirar: -0.8, manos: 0.9, agita: t > h2.t0 && t < h2.t1});}
    if (fin) {const sp = cl((t - e1.t0 + 0.4) / 0.35); poner('mx', SX + 130, SY - 40, 56 * back(sp), 'feliz', {h: (1 - sp) * 260 + Math.abs(Math.sin(t * 6)) * 14, rot: (1 - sp) * 180, mirar: -0.7, manos: 0.9});}
  }
  // ---- Macapá: el río Amazonas corta el camino
  const MC = G(-90.2, 38.63), BL = G(-90.2, 38.63);
  if (t > a2.t1 - 0.2 && t < c1.t0 - 0.2) {const e = back((t - a3.t0 + 0.3) / 0.4); pieza('arco', MC[0] + 150, MC[1] - 50, -6, (s) => <Arco s={s * 1.0} t={t} />, e);}
  // ---- Perú llega en su lancha (¡TUUT!), el caminante sube SOLO para el río y la lancha lo cruza hasta Belém
  if (t > b1.t0 - 0.9 && t < c1.t0 + 0.2) {
    const ent = ease((t - b1.t0 + 0.9) / 0.8), cruza = 0, sal = suave((t - b2.t1 - 0.15) / 0.6);
    const X = dd > B0 + 0.5 ? PX : MC[0] + 150 + 420 * (1 - ent), Y = dd > B0 + 0.5 ? PY + 30 : MC[1] + 75;
    const XX = X - 520 * sal, YY = Y + 40 * sal;
    if (cruza < 1 || sal < 1) {pieza('lancha', XX, YY + 18, -2, (s) => <g transform="scale(-1 1)"><TacoTruck t={t} s={s * 0.8} /></g>); poner('mx', XX + 40, YY - 6, 38, t < b2.t0 ? 'chulo' : 'risa', {k: 'mxt', h: 150 + Math.sin(t * 3) * 4, z: 40, rot: Math.sin(t * 2.8) * 5, mirar: 0.8, manos: 0.6});}
  }
  // ---- Brasília: el Congreso
  const BS = G(-106.65, 35.08);
  if (t > c1.t0 - 0.5 && t < c2.t0) {const e = back((t - c1.t0 + 0.3) / 0.35); pieza('globo1', BS[0] + 120, BS[1] - 60, -4, (s) => <Globo s={s * 0.9} t={t} />, e); pieza('globo2', BS[0] - 140, BS[1] - 90, -6, (s) => <g transform="scale(0.7)"><Globo s={s * 0.9} t={t + 1.3} /></g>, e);}
  // ---- Río: el Cristo
  const RJ = G(-114.05, 35.19);
  if (t > c2.t0 - 0.5 && t < d1.t0) {const e = back((t - c2.t0 + 0.3) / 0.35); [[120, -50], [-130, -20], [60, 80]].forEach(([dx, dy], k) => pieza('cactus' + k, RJ[0] + dx, RJ[1] + dy, -4, (s) => <Cactus s={s * (k ? 0.75 : 1)} t={t} k={k} />, e));}
  // ---- Chuí: meta, butiás, confeti, Argentina llega cayendo, avión
  const KY = RP[RP.length - 1];
  if (t > c2.t1) {
    pieza('meta', KY[0] + 60, KY[1] - 12, -3, (s) => <Meta s={s * 1.3} t={t} />);
    [[-120, -40], [-160, 10], [150, -60]].forEach(([dx, dy], k) => pieza('pal' + k, KY[0] + dx, KY[1] + dy, -5, (s) => <Palmera s={s * 1.2} t={t} k={k} />));
    const sn = cl((t - d2.t0 + 0.45) / 0.4); if (sn > 0) poner('ca', KY[0] - 95, KY[1] - 30, 46 * back(sn), t > e0.t0 ? 'duda' : 'risa', {k: 'ca2', h: (1 - sn) * 300 + Math.abs(Math.sin(t * 5.5)) * 22, rot: (1 - sn) * 300 + Math.sin(t * 3.6) * 12, mirar: 0.8, manos: 0.8, agita: t > d2.t0 && t < d2.t1});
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
    <AbsoluteFill style={{background: '#5d3b22', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${golpe * 0.4}px, ${golpe}px)`}}>
        <div style={{position: 'absolute', inset: 0, perspective: PERSP, perspectiveOrigin: `540px ${c.sy ?? 930}px`}}>
          <div style={{position: 'absolute', left: 540, top: c.sy ?? 930, width: 0, height: 0, transformOrigin: '0 0', transform: `rotateX(${c.inc}deg) rotateZ(${c.rot}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`}}>
            <Img src={staticFile('shorts/mesa.jpg')} style={{position: 'absolute', left: -3200, top: -4600, width: MW + 6400, height: MH + 9200, maxWidth: 'none'}} />
            <div style={{position: 'absolute', left: -130, top: -130, width: MW + 260, height: MH + 260, background: '#f6ecd2', boxShadow: '0 40px 120px rgba(0,0,0,.55)'}} />
            <Img src={staticFile('shorts/s4/region.jpg')} style={{position: 'absolute', left: 0, top: 0, width: MW, height: MH, maxWidth: 'none'}} />
            <svg width={MW} height={MH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              {Array.from({length: 60}, (_, k) => {const X = k % 2 ? wx(-124 - rnd(k) * 6) : wx(-72 + rnd(k) * 8), Y = k % 2 ? wy(30 + rnd(k + 90) * 8) : wy(33 + rnd(k + 90) * 7), d = Math.sin(t * 2.2 + k) * 10; return <path key={'o' + k} d={`M${X + d - 30},${Y} q15,-13 30,0 t30,0`} fill="none" stroke="#bfe6ff" strokeOpacity={0.3 + 0.2 * Math.sin(t * 3 + k * 2)} strokeWidth={5} strokeLinecap="round" />;})}
              <Ballena t={t} x={wx(-124.5)} y={wy(31.5)} /><Ballena t={t + 2} x={wx(-69)} y={wy(37.5)} /><Barco t={t} x={wx(-72.6)} y={wy(39.9)} /><Barco t={t + 2} x={wx(-121.2)} y={wy(33.3)} /><Barco t={t + 1} x={wx(-79)} y={wy(31)} />
              <polyline points={ruta} fill="none" stroke={O} strokeWidth={13} strokeOpacity={0.35} strokeDasharray="22 16" strokeLinejoin="round" strokeLinecap="round" />
              {hecho.length > 1 && <><polyline points={hecho.join(' ')} fill="none" stroke={O} strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" /><polyline points={hecho.join(' ')} fill="none" stroke="#ffd84a" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" /></>}
              {CIUDADES.map(([n, lo, la]) => {const [x, y] = G(lo, la); return <g key={n}><circle cx={x} cy={y} r={9} fill="#fff" stroke={O} strokeWidth={4} /><text x={x + 14} y={y - 10} fontFamily="Rubik" fontWeight={900} fontSize={26} fill="#2b2014" stroke="#fff6df" strokeWidth={6} paintOrder="stroke">{n}</text></g>;})}
              
            </svg>
          </div>
        </div>
        {items.map((i) => i.n)}
        {gW && t > 0.2 && t < d2.t0 && <div style={{position: 'absolute', left: gW.x, top: gW.y + 34, transform: 'translate(-50%,0)', background: '#fff6df', border: `5px solid ${O}`, borderRadius: 14, padding: '4px 18px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 36, color: '#c4600e', whiteSpace: 'nowrap', boxShadow: '0 8px 14px rgba(0,0,0,.3)'}}>{zona[2]}</div>}
        {t > b1.t0 - 0.3 && t < b1.t0 + 0.6 && <div style={{position: 'absolute', left: 700, top: 760, transform: `rotate(-10deg) scale(${back((t - b1.t0 + 0.3) / 0.25)})`, fontFamily: 'Luckiest Guy', fontSize: 92, color: '#ffd84a', WebkitTextStroke: `14px ${O}`, paintOrder: 'stroke fill'}}>HONK!</div>}
        {t > d3.t0 - 0.1 && t < d3.t1 + 0.9 && (() => {const u = (t - d3.t0 + 0.1) / 1.6; return <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}><g transform={`translate(${mez(-260, 1340, u)} ${mez(1180, 520, u)})`}><Avion t={t} s={1.6} /></g></svg>;})()}
      </AbsoluteFill>
      {conf > 0 && conf < 2.6 && <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>{Array.from({length: 70}, (_, k) => {const x = 540 + (rnd(k) - 0.5) * 1100 * Math.min(1, conf * 2.4), y = 700 - Math.sin(Math.min(1, conf * 1.6) * Math.PI / 2) * (200 + rnd(k + 2) * 400) + conf * conf * 260; return <rect key={k} x={x} y={y} width={18} height={10} fill={['#b22234', '#fbfbf7', '#3c3b6e', '#ffd84a', '#e4233b'][k % 5]} transform={`rotate(${conf * 400 * (rnd(k + 4) - 0.5)} ${x} ${y})`} stroke={O} strokeWidth={1.5} />;})}</svg>}
      {t > d1.t0 && t < d2.t0 + 0.2 && <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', transform: `scale(${back((t - d1.t0) / 0.3) * (1 - suave((t - d2.t0) / 0.2))}) rotate(-4deg)`, fontFamily: 'Luckiest Guy', fontSize: 150, color: '#ffd84a', WebkitTextStroke: `20px ${O}`, paintOrder: 'stroke fill', textShadow: '0 12px 22px rgba(0,0,0,.4)'}}>112 DAYS!</div>}
      {t > W('e0b', 0) && t < e1.t0 + 0.05 && <div style={{position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', transform: `scale(${back((t - W('e0b', 0)) / 0.3) * (1 - suave((t - e1.t0 + 0.15) / 0.2))})`}}><span style={{display: 'inline-block', background: '#fff6df', border: `6px solid ${O}`, borderRadius: 26, padding: '12px 30px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 46, lineHeight: 1.15, color: '#1c6ea4', boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>Walking around the <span style={{color: '#d62f2a'}}>EQUATOR</span>:<br />24,901 mi ≈ 1,000 days 😮</span></div>}
      {t > W('e1', 1) - 0.3 && <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', transform: `scale(${back((t - W('e1', 1) + 0.3) / 0.3) * (1 - suave((t - FIN + 0.2) / 0.15))})`}}><span style={{display: 'inline-block', background: '#ffd84a', border: `6px solid ${O}`, borderRadius: 26, padding: '14px 34px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 56, lineHeight: 1.1, color: O, boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>Which country next? 👇</span></div>}
      {t > W('d2', 1) && t < d3.t1 + 0.1 && <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', transform: `scale(${back((t - W('d2', 1)) / 0.3) * (1 - suave((t - d3.t1 + 0.15) / 0.2))}) rotate(3deg)`}}><div style={{display: 'inline-block', background: '#fff6df', border: `7px solid ${O}`, borderRadius: 26, padding: '10px 24px 14px', boxShadow: '0 12px 20px rgba(0,0,0,.35)'}}><Canon t={t} /><div style={{fontFamily: 'Luckiest Guy', fontSize: 58, color: '#c8643a', lineHeight: 1}}>GRAND CANYON</div><div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 34, color: '#b3201f'}}>not on the route 😅</div></div></div>}
      <Marcador t={t} km={km} />
      {tit > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: 80, lineHeight: 1.02, color: '#fff', WebkitTextStroke: `18px ${O}`, paintOrder: 'stroke fill', opacity: tit, textShadow: '0 12px 22px rgba(0,0,0,.4)'}}>HOW MANY DAYS TO<br />WALK ACROSS <span style={{fontSize: 118, color: '#e4233b'}}>THE USA</span>?</div>}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(20,10,0,.42) 100%)'}} />
      <Subs t={t} />
      {TS.map((m) => <Sequence key={m.id} from={Math.round(m.t0 * FPS)}><Audio src={staticFile(`shorts/s4/${m.id}.wav`)} /></Sequence>)}
    </AbsoluteFill>
  );
};

export const Agujero4 = {Comp: Vista, DUR: DURACION};
