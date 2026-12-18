// Short ¿CUÁNTOS DÍAS PARA CRUZAR CHILE ANDANDO? (1080x1920). Formato nuevo «cruzar andando». Guion: s3.json.
// Misma base que el agujero: mapa del mundo inclinado sobre la mesa, bolas, subtítulos palabra a palabra.
// La bola camina por la ruta real (NH44 Srinagar -> Kanyakumari) y el marcador cuenta días y km en vivo.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Pais} from '../flags';
import {O} from '../comun/ui';
import {Bola} from '../demos/comun';
import {Cara} from '../Ball';
import {Accesorios} from '../Accesorios';
import {Volcan} from './extrasLA';
import S4 from './s4.json';
import D4 from './s4_dur.json';
import P4 from './s4_pal.json';

type Quien = Pais | 'nar';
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
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const PAL = P4 as Record<string, number[]>;
const TS: T[] = (() => {
  let t = 0; const D = D4 as Record<string, number>;
  return (S4.msgs as {id: string; quien: string; cara: string; antes: number; texto: string}[]).map((m) => {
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
const TOTAL = 3363, KMDIA = 40;
// Ruta 5 (Panamericana) de Arica a Quellón: 3.363 km (MOP). Km intermedios aproximados.
const RUTA: [string, number, number, number][] = [
  ['Arica', -70.31, -18.48, 0], ['Cuya', -70.17, -19.16, 105], ['Pozo Almonte', -69.78, -20.26, 250], ['Quillagua', -69.54, -21.65, 410], ['Carmen Alto', -69.67, -23.3, 600],
  ['La Negra', -70.3, -23.75, 700], ['Mano del Desierto', -70.06, -24.16, 760], ['Chañaral', -70.62, -26.35, 1060], ['Copiapó', -70.33, -27.37, 1230], ['Vallenar', -70.76, -28.57, 1375],
  ['La Serena', -71.25, -29.9, 1565], ['Los Vilos', -71.51, -31.91, 1795], ['Santiago', -70.65, -33.45, 2050], ['Talca', -71.66, -35.43, 2305], ['Chillán', -72.1, -36.6, 2455],
  ['Los Ángeles', -72.35, -37.47, 2560], ['Temuco', -72.6, -38.74, 2725], ['Osorno', -73.13, -40.57, 2970], ['Puerto Montt', -72.94, -41.47, 3075], ['Chacao', -73.52, -41.82, 3135],
  ['Castro', -73.76, -42.48, 3250], ['Quellón', -73.6, -43.12, 3363],
];
const RP = RUTA.map(([, lo, la]) => G(lo, la));
const enRuta = (km: number): [number, number] => {
  const k = cl(km, 0, TOTAL); let i = 0; while (i < RUTA.length - 2 && RUTA[i + 1][3] < k) i++;
  const u = (k - RUTA[i][3]) / (RUTA[i + 1][3] - RUTA[i][3]); return [mez(RP[i][0], RP[i + 1][0], u), mez(RP[i][1], RP[i + 1][1], u)];
};
const rumbo = (km: number) => {const [x0, y0] = enRuta(km - 25), [x1, y1] = enRuta(km + 25); return Math.atan2(y1 - y0, x1 - x0);};
// km en cada momento: tramos rápidos en los huecos, casi quieto mientras hablan
const KF: [number, number][] = [[0, 0], [h2.t1 - 0.05, 0], [a1.t0 + 0.1, 268], [a2.t1, 279], [a3.t0 + 0.05, 750], [b2.t1 + 0.1, 768], [c1.t0 + 0.1, 2042], [c1.t1, 2056], [c2.t0 + 0.05, 2790], [c2.t1, 2806], [d1.t0 + 0.02, TOTAL], [FIN + 1, TOTAL]];
const kmDe = (t: number) => {for (let k = 0; k < KF.length - 1; k++) {const [ta, ka] = KF[k], [tb, kb] = KF[k + 1]; if (t <= tb) return mez(ka, kb, suave5((t - ta) / (tb - ta || 1)));} return TOTAL;};
const viaja = (t: number) => {for (let k = 0; k < KF.length - 1; k++) {const [ta, ka] = KF[k], [tb, kb] = KF[k + 1]; if (t >= ta && t <= tb && kb - ka > 200) return Math.sin(Math.PI * cl((t - ta) / (tb - ta)));} return 0;};
const diaDe = (km: number) => Math.max(0, Math.round(km / KMDIA));

// ---------- cámara ----------
type Cam = {x: number; y: number; z: number; inc: number; rot: number; sy?: number};
const PERSP = 1700;
const INI = (t: number): Cam => {const [x, y] = RP[0]; return {x: x + 40, y: y - 10, z: 1.9 + t * 0.04, inc: 46, rot: -6 + t * 2, sy: 930};};
const camCruda = (t: number): Cam => {
  const km = kmDe(t), [x, y] = enRuta(km), v = viaja(t), dentroR = suave((t - h2.t0 + 0.2) / 0.6);
  let c: Cam = {x: x + 30, y: y + 40 - 80 * v, z: 1.75 - 0.95 * v + 0.03 * Math.sin(t * 0.7), inc: 44 - 6 * v, rot: Math.sin(t * 0.5) * 5 - 3, sy: 930};
  if (t > d2.t0 - 0.3) c = {...c, z: c.z - 0.25 * suave((t - d2.t0 + 0.3) / 0.6), y: c.y - 30};
  if (t > d3.t0 + 0.4) {const u = suave((t - d3.t0 - 0.4) / 0.6); c = {...c, x: mez(c.x, wx(-73.4), u), y: mez(c.y, wy(-42.6), u), z: mez(c.z, 1.0, u)};}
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
const FLG: Partial<Record<Quien, (R: number) => React.ReactNode>> = {};
const base = (p: Quien): Pais => (FLG[p] ? 'es' : (p as Pais));
const Gorro: React.FC<{p: Quien; R: number; t: number}> = ({p, R, t}) => p === 'nar' ? null : <Accesorios p={p as Pais} R={R} t={t} />;
const Barco: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => <g transform={`translate(${x} ${y + Math.sin(t * 2) * 6}) rotate(${Math.sin(t * 1.8) * 5})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-58,0 L58,0 L38,34 L-40,34 Z" fill="#a9653a" /><line x1={0} x2={0} y1={0} y2={-96} /><path d="M6,-92 Q62,-50 6,-12 Z" fill="#fff6df" /><path d="M-6,-80 Q-46,-44 -6,-12 Z" fill="#e4573d" /></g>;
const Ballena: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => <g transform={`translate(${x} ${y + Math.sin(t * 1.6) * 9}) rotate(${Math.sin(t * 1.2) * 4})`} stroke={O} strokeWidth={6} strokeLinejoin="round">
  {Array.from({length: 7}, (_, k) => {const f = (t * 0.9 + k / 7) % 1; return <circle key={k} cx={-30 + (k - 3) * 13 * f} cy={-62 - Math.sin(f * Math.PI) * 66} r={8 * (1 - f * 0.5)} fill="#e8f8ff" stroke="none" />;})}
  <path d="M-110,0 Q-100,-64 -20,-62 Q60,-58 92,-8 L128,-46 L134,-6 L164,10 L104,22 Q60,48 -20,46 Q-100,44 -110,0 Z" fill="#4d7fb5" /><path d="M-106,10 Q-60,30 10,26 Q-20,46 -50,44 Q-96,36 -106,10 Z" fill="#dcebf7" strokeWidth={3} /><circle cx={-66} cy={-10} r={7} fill={O} stroke="none" /></g>;
const Mano: React.FC<{s: number; t: number}> = ({s, t}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round">
  <ellipse cx={0} cy={4} rx={120} ry={16} fill="#d9b98a" />
  <path d="M-46,0L-40,-60L-52,-150Q-54,-168 -40,-166Q-30,-164 -28,-150L-20,-96L-22,-196Q-22,-214 -8,-214Q6,-214 6,-196L8,-104L12,-210Q14,-228 28,-226Q42,-224 40,-206L34,-100L48,-176Q52,-192 64,-188Q76,-184 72,-168L56,-70L44,0Z" fill="#c9a77e" />
  <path d="M-46,0L-40,-60L-80,-110Q-92,-120 -100,-110Q-104,-100 -96,-92L-48,-30Z" fill="#c9a77e" />
  <path d="M-30,-60Q0,-50 30,-62M-34,-30Q0,-20 38,-32" fill="none" strokeWidth={3} opacity={0.6} />
</g>;
const Auto: React.FC<{t: number; s: number}> = ({t, s}) => {const v = Math.sin(t * 40) * 2; return <g transform={`scale(${s}) translate(0 ${v})`} stroke={O} strokeWidth={6} strokeLinejoin="round">
  <path d="M-130,-10V-60Q-130,-80 -105,-84L-70,-90L-40,-140Q-30,-152 -10,-152H60Q80,-152 92,-136L120,-90Q140,-86 140,-64V-10Z" fill="#75aadb" />
  <path d="M-30,-90L-8,-136H38V-90ZM50,-90V-136H62Q74,-136 80,-126L100,-90Z" fill="#cfeaf7" />
  <rect x={-135} y={-24} width={280} height={20} rx={8} fill="#fbfbf7" /><circle cx={128} cy={-62} r={9} fill="#ffcf33" />
  {[-80, 92].map((x) => <g key={x} transform={`translate(${x} 0) rotate(${t * 900})`}><circle r={30} fill="#333" /><circle r={12} fill="#aaa" /><path d="M-12,0H12M0,-12V12" stroke="#666" /></g>)}
  {Array.from({length: 4}, (_, k) => {const f = (t * 2.5 + k / 4) % 1; return <circle key={k} cx={-150 - f * 120} cy={-10 - f * 40} r={10 + f * 22} fill="#d8cdb8" opacity={(1 - f) * 0.8} stroke="none" />;})}</g>;};
const Hito: React.FC<{s: number}> = ({s}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><rect x={-60} y={-16} width={120} height={22} fill="#c9b48a" /><rect x={-26} y={-150} width={52} height={136} fill="#e8dcc0" /><path d="M-32,-150H32L24,-170H-24Z" fill="#c9b48a" /><text x={0} y={-90} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={17} fill={O} stroke="none">KM</text><text x={0} y={-66} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={17} fill={O} stroke="none">2.050</text></g>;
const Palmera: React.FC<{s: number; t: number; k: number}> = ({s, t, k}) => <g transform={`scale(${s}) rotate(${Math.sin(t * 1.5 + k) * 4})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-6,0Q-14,-70 4,-130L14,-128Q0,-70 8,0Z" fill="#a0703c" />{[0, 60, 120, 180, 240, 300].map((g) => <path key={g} transform={`translate(9 -130) rotate(${g + Math.sin(t * 2 + k + g) * 6})`} d="M0,0Q40,-26 80,6Q40,-6 0,0Z" fill="#3c9a3c" />)}</g>;
const Meta: React.FC<{s: number; t: number}> = ({s, t}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5}><path d="M0,0V-180" strokeWidth={8} />{Array.from({length: 12}, (_, k) => {const x = (k % 4) * 22, y = Math.floor(k / 4) * 22, w = Math.sin(t * 6 + x * 0.05) * 6; return <rect key={k} x={x} y={-180 + y + w} width={22} height={22} fill={(k + Math.floor(k / 4)) % 2 ? '#fff' : '#222'} strokeWidth={2} />;})}</g>;
const Avion: React.FC<{t: number; s: number}> = ({t, s}) => <g transform={`scale(${s}) rotate(-14)`} stroke={O} strokeWidth={6} strokeLinejoin="round"><path d="M-150,0Q-150,-26 -110,-26H120Q160,-20 170,0Q160,20 120,26H-110Q-150,26 -150,0Z" fill="#fbfbf7" /><path d="M-20,-20L-70,-110H-30L40,-20Z" fill="#d52b1e" /><path d="M-20,20L-70,110H-30L40,20Z" fill="#0039a6" /><path d="M-150,-4L-176,-70H-140L-110,-20Z" fill="#d52b1e" />{[-80, -40, 0, 40, 80].map((x) => <circle key={x} cx={x} cy={-4} r={8} fill="#9fd3f0" strokeWidth={3} />)}<path d={`M-200,${Math.sin(t * 20) * 3}H-250`} stroke="#fff" strokeWidth={8} opacity={0.7} /></g>;

// zona que se escribe bajo el caminante (como «DESIERTO DE SONORA» en el de México)
const ZONAS: [number, number, string][] = [[0, 200, 'ARICA'], [200, 700, 'DESIERTO DE ATACAMA'], [700, 1060, 'ANTOFAGASTA'], [1060, 1400, 'COPIAPÓ'], [1400, 1800, 'COQUIMBO'], [1800, 2200, 'SANTIAGO'], [2200, 2620, 'VALLE CENTRAL'], [2620, 2900, 'ARAUCANÍA'], [2900, 3130, 'LOS LAGOS'], [3130, 9999, 'CHILOÉ']];
const CIUDADES: [string, number, number][] = [['Arica', -70.31, -18.48], ['Iquique', -70.15, -20.21], ['Antofagasta', -70.4, -23.65], ['Copiapó', -70.33, -27.37], ['La Serena', -71.25, -29.9], ['Santiago', -70.65, -33.45], ['Concepción', -73.05, -36.83], ['Temuco', -72.6, -38.74], ['Puerto Montt', -72.94, -41.47], ['Quellón', -73.6, -43.12], ['La Paz', -68.15, -16.5], ['Mendoza', -68.83, -32.89], ['Salta', -65.41, -24.79]];

// ---------- marcador: día, km y barra ----------
const Marcador: React.FC<{t: number; km: number}> = ({t, km}) => {
  const e = suave((t - h2.t1 + 0.35) / 0.35); if (e <= 0) return null;
  const dia = diaDe(km), pct = Math.round((km / TOTAL) * 100), noche = Math.floor(km / 14) % 3 === 2, salto = pulso(t, d1.t0, 0.4);
  return <div style={{position: 'absolute', left: 40, top: 112, width: 1000, height: 222, opacity: e, transform: `translateY(${(1 - e) * -60}px) scale(${1 + salto * 0.05})`, background: 'rgba(255,247,226,.97)', border: `6px solid ${O}`, borderRadius: 28, boxShadow: '0 12px 24px rgba(0,0,0,.35)', fontFamily: 'Rubik', fontWeight: 900, color: O}}>
    <div style={{position: 'absolute', left: 26, top: 14, fontSize: 34, letterSpacing: 1}}>DÍA</div>
    <svg style={{position: 'absolute', left: 104, top: 14}} width={42} height={42} viewBox="-21 -21 42 42">{noche ? <path d="M6,-16A16,16 0 1 0 6,16A12,12 0 1 1 6,-16Z" fill="#6b7bd6" stroke={O} strokeWidth={3} /> : <g transform={`rotate(${t * 90})`}>{Array.from({length: 8}, (_, k) => <path key={k} transform={`rotate(${k * 45})`} d="M0,-19V-13" stroke="#f2a20a" strokeWidth={4} strokeLinecap="round" />)}<circle r={10} fill="#ffcf33" stroke={O} strokeWidth={3} /></g>}</svg>
    <div style={{position: 'absolute', left: 22, top: 54, width: 160, fontSize: 104, lineHeight: 1, color: km >= TOTAL ? '#1f9d55' : O, fontVariantNumeric: 'tabular-nums'}}>{dia}</div>
    <div style={{position: 'absolute', left: 196, top: 16, right: 30, height: 190, borderLeft: `5px solid ${O}`, paddingLeft: 22}}>
      <div style={{fontSize: 62, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>{miles(km)}<span style={{fontSize: 34, color: '#7a6a4a'}}> / {miles(TOTAL)} km</span><span style={{position: 'absolute', right: 0, top: 8, fontSize: 50, color: '#d62f2a'}}>{pct} %</span></div>
      <div style={{position: 'relative', marginTop: 10, height: 44, borderRadius: 22, background: '#e6d7ae', boxShadow: `0 0 0 5px ${O}`, overflow: 'hidden'}}><div style={{width: `${(km / TOTAL) * 100}%`, height: '100%', background: 'linear-gradient(90deg,#0039a6 0 33%,#fbfbf7 33% 66%,#d52b1e 66% 100%)', backgroundSize: '760px 100%'}} /></div>
      <div style={{position: 'absolute', left: 22 + (km / TOTAL) * 700, top: 66, width: 50, height: 50}}><Bola t={t} x={25} y={25} R={21} p="cl" cara={km >= TOTAL ? 'risa' : 'decidido'} semilla={1} /></div>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 16, fontSize: 28, color: '#5a4a32'}}><span>📍 ARICA</span><span>🏁 QUELLÓN</span></div>
    </div>
  </div>;
};

export const Vista: React.FC = () => {
  const t = useCurrentFrame() / FPS, c = camDe(t), pr = proyector(c), esc = escZ(c.z);
  const km = kmDe(t), v = viaja(t), anda = v > 0.02 || (t > h2.t1 - 0.1 && t < d1.t0 + 0.05 && Math.abs(kmDe(t + 0.05) - km) > 0.5);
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

  // ---- el caminante (Chile): cada paso bota, se balancea y levanta polvo; mochila y bastón
  const [PX, PY] = enRuta(km), dir = rumbo(km), paso = anda ? Math.abs(Math.sin(t * (v > 0.3 ? 16 : 9))) : 0;
  const caraIn: Cara = t < h2.t0 ? 'decidido' : t < h2.t1 ? 'enfado' : v > 0.3 ? 'decidido' : (hab?.id === 'a1' ? 'nervioso' : hab?.id === 'c2' ? 'triste' : hab?.id === 'd1' ? 'risa' : hab?.id === 'd3' ? 'chulo' : hab?.id === 'b2' ? 'decidido' : hab?.id === 'a3' ? 'feliz' : t > d1.t0 ? 'feliz' : 'neutral');
  poner('cl', PX, PY, 60, caraIn, {k: 'walker', h: paso * 34 + (t > d1.t0 && t < d1.t1 ? Math.abs(Math.sin(t * 9)) * 60 : 0), rot: anda ? Math.sin(t * (v > 0.3 ? 16 : 9)) * 9 : Math.sin(t * 2) * 3, mirar: Math.cos(dir) * 0.7, sudor: t > c2.t0 - 0.3 && t < c2.t1 + 0.2 ? 1 : 0, manos: anda ? 0.55 : undefined, agita: hab?.id === 'd1',
    detras: (R) => <g stroke={O} strokeWidth={R * 0.06}><rect x={-R * 1.15} y={-R * 0.55} width={R * 0.55} height={R * 0.95} rx={R * 0.16} fill="#a0703c" /><path d={`M${-R * 1.12},${-R * 0.2}H${-R * 0.62}`} /><path d={`M${R * 1.05},${R * 0.9}L${R * 1.25},${-R * 0.75}`} stroke="#7a4a24" strokeWidth={R * 0.1} strokeLinecap="round" /></g>,
    extra: (R) => <>{[-1, 1].map((l) => <ellipse key={l} cx={l * R * 0.42} cy={R * 0.98 - (anda ? Math.max(0, Math.sin(t * (v > 0.3 ? 16 : 9) + (l > 0 ? Math.PI : 0))) * R * 0.25 : 0)} rx={R * 0.26} ry={R * 0.13} fill="#7a4a24" stroke={O} strokeWidth={R * 0.05} />)}{t > c2.t0 - 0.2 && t < c2.t1 + 0.3 && <g>{[-0.42, 0.42].map((x) => <rect key={x} x={x * R - R * 0.2} y={R * 0.86} width={R * 0.4} height={R * 0.18} fill="#fff" stroke={O} strokeWidth={R * 0.03} />)}</g>}</>});
  // polvo de los pasos
  if (anda) Array.from({length: 6}, (_, k) => {const f = (t * 2.2 + k / 6) % 1, [x, y] = enRuta(km - 8 - f * 30 * (1 + v * 3)); pieza('polvo' + k, x + (rnd(k) - 0.5) * 30, y, -2, (s) => <circle r={(14 + f * 30) * s * 1.6} fill="#e3d3b0" opacity={(1 - f) * 0.7} stroke="none" />);});

  // ---- Srinagar: Nepal se ríe; nieve; cartel de salida
  if (t < a1.t0 + 0.3 || t > e1.t0 - 0.7) {
    const [SX, SY] = RP[0], fin = t > e1.t0 - 0.7;
    pieza('salida', SX - 150, SY - 40, -1, (s) => <g transform={`scale(${s * 1.6})`} stroke={O} strokeWidth={5}><path d="M0,0V-110" strokeWidth={7} /><rect x={-4} y={-120} width={128} height={50} rx={6} fill="#fff6df" /><text x={60} y={-86} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={30} fill="#d62f2a" stroke="none">SALIDA</text></g>);
    if (!fin) {const sp = cl((t - h2.t0 + 0.3) / 0.3); poner('pe', SX + 120, SY - 70, 50 * back(sp), t < h2.t0 ? 'neutral' : 'risa', {h: Math.abs(Math.sin(t * 7)) * 40 * (t > h2.t0 && t < h2.t1 ? 1 : 0.2), rot: Math.sin(t * 5) * 10, mirar: -0.8, manos: 0.9, agita: t > h2.t0 && t < h2.t1});}
    if (fin) {const sp = cl((t - e1.t0 + 0.4) / 0.35); poner('mx', SX + 130, SY - 40, 56 * back(sp), 'feliz', {h: (1 - sp) * 260 + Math.abs(Math.sin(t * 6)) * 14, rot: (1 - sp) * 180, mirar: -0.7, manos: 0.9});}
  }
  // ---- Agra: Taj Mahal
  const AG = G(-70.06, -24.16);
  if (t > a2.t1 - 0.2 && t < b2.t1 + 0.6) {const e = back((t - a3.t0 + 0.3) / 0.4); pieza('mano', AG[0] + 95, AG[1] - 40, -6, (s) => <Mano s={s * 1.1} t={t} />, e);}
  // ---- Sri Lanka en tuk-tuk: entra con prisa, frena, y se va sin él
  if (t > b1.t0 - 0.8 && t < c1.t0) {
    const ent = ease((t - b1.t0 + 0.8) / 0.75), sal = suave((t - b2.t1 + 0.05) / 0.5), X = AG[0] + 120 + 420 * (1 - ent) + 520 * sal, Y = AG[1] + 70 - 120 * sal;
    pieza('auto', X, Y + 6, 1, (s) => <g transform="scale(-1 1)"><Auto t={t} s={s * 1.0} /></g>);
    poner('ar', X - 30, Y + 4, 36, t < b2.t0 ? 'chulo' : 'triste', {k: 'ar', h: 70 + Math.sin(t * 40) * 3, z: 40, rot: Math.sin(t * 30) * 2, mirar: -0.8, manos: 0.6});
  }
  // ---- Nagpur: el hito «Zero Mile», centro de India
  const NG = G(-70.65, -33.45);
  if (t > c1.t0 - 0.5 && t < c2.t0) pieza('hito', NG[0] + 105, NG[1] - 30, -4, (s) => <Hito s={s * 1.5} />, back((t - c1.t0 + 0.3) / 0.35));
  // ---- Kanyakumari: meta, palmeras, confeti, Nepal llega, avión
  const KY = RP[RP.length - 1];
  if (t > c2.t1) {
    pieza('meta', KY[0] + 60, KY[1] - 12, -3, (s) => <Meta s={s * 1.3} t={t} />);
    [[-150, -60], [170, -80]].forEach(([dx, dy], k) => pieza('vol' + k, KY[0] + dx, KY[1] + dy, -5, (s) => <Volcan t={t} s={s * 0.9} k={k} />));
    const sn = cl((t - d2.t0 + 0.45) / 0.4); if (sn > 0) poner('pe', KY[0] - 95, KY[1] - 30, 46 * back(sn), t > e0.t0 ? 'duda' : 'risa', {k: 'pe2', h: (1 - sn) * 300 + Math.abs(Math.sin(t * 6.5)) * 22, rot: Math.sin(t * 4) * 12, mirar: 0.8, manos: 0.8});
  }
  items.sort((a, b) => a.o - b.o);

  // ruta: toda en discontinua; lo andado, gruesa en amarillo
  const ruta = RP.map(([x, y]) => `${x},${y}`).join(' ');
  const hecho: string[] = []; for (let k = 0; k <= km + 1; k += 25) {const [x, y] = enRuta(Math.min(k, km)); hecho.push(`${x},${y}`);}
  const golpe = (t > d1.t0 ? Math.exp(-(t - d1.t0) * 7) * Math.sin((t - d1.t0) * 50) * 14 : 0);
  const zona = ZONAS.find(([a, b]) => km >= a && km < b)!, gW = pr(PX, PY, 0);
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
              {Array.from({length: 60}, (_, k) => {const X = wx(-80 + rnd(k) * 7), Y = wy(-44 + rnd(k + 90) * 26), d = Math.sin(t * 2.2 + k) * 10; return <path key={'o' + k} d={`M${X + d - 30},${Y} q15,-13 30,0 t30,0`} fill="none" stroke="#bfe6ff" strokeOpacity={0.3 + 0.2 * Math.sin(t * 3 + k * 2)} strokeWidth={5} strokeLinecap="round" />;})}
              <Ballena t={t} x={wx(-73.2)} y={wy(-22)} /><Ballena t={t + 2} x={wx(-74.6)} y={wy(-31)} /><Barco t={t} x={wx(-72.4)} y={wy(-19.5)} /><Barco t={t + 2} x={wx(-73.4)} y={wy(-27)} /><Barco t={t + 1} x={wx(-74.6)} y={wy(-36)} /><Ballena t={t + 1} x={wx(-75.6)} y={wy(-40.5)} /><Barco t={t + 3} x={wx(-75.2)} y={wy(-43.6)} />
              <polyline points={ruta} fill="none" stroke={O} strokeWidth={13} strokeOpacity={0.35} strokeDasharray="22 16" strokeLinejoin="round" strokeLinecap="round" />
              {hecho.length > 1 && <><polyline points={hecho.join(' ')} fill="none" stroke={O} strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" /><polyline points={hecho.join(' ')} fill="none" stroke="#ffd84a" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" /></>}
              {CIUDADES.map(([n, lo, la]) => {const [x, y] = G(lo, la); return <g key={n}><circle cx={x} cy={y} r={9} fill="#fff" stroke={O} strokeWidth={4} /><text x={x + 14} y={y - 10} fontFamily="Rubik" fontWeight={900} fontSize={26} fill="#2b2014" stroke="#fff6df" strokeWidth={6} paintOrder="stroke">{n}</text></g>;})}
              
            </svg>
          </div>
        </div>
        {items.map((i) => i.n)}
        {gW && t > 0.2 && t < d2.t0 && <div style={{position: 'absolute', left: gW.x, top: gW.y + 34, transform: 'translate(-50%,0)', background: '#fff6df', border: `5px solid ${O}`, borderRadius: 14, padding: '4px 18px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 36, color: '#c4600e', whiteSpace: 'nowrap', boxShadow: '0 8px 14px rgba(0,0,0,.3)'}}>{zona[2]}</div>}
        {t > b1.t0 - 0.3 && t < b1.t0 + 0.6 && <div style={{position: 'absolute', left: 700, top: 760, transform: `rotate(-10deg) scale(${back((t - b1.t0 + 0.3) / 0.25)})`, fontFamily: 'Luckiest Guy', fontSize: 92, color: '#ffd84a', WebkitTextStroke: `14px ${O}`, paintOrder: 'stroke fill'}}>¡PIII!</div>}
        {t > d3.t0 - 0.1 && t < d3.t1 + 0.9 && (() => {const u = (t - d3.t0 + 0.1) / 1.6; return <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}><g transform={`translate(${mez(-260, 1340, u)} ${mez(1180, 520, u)})`}><Avion t={t} s={1.6} /></g></svg>;})()}
      </AbsoluteFill>
      {conf > 0 && conf < 2.6 && <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>{Array.from({length: 70}, (_, k) => {const x = 540 + (rnd(k) - 0.5) * 1100 * Math.min(1, conf * 2.4), y = 700 - Math.sin(Math.min(1, conf * 1.6) * Math.PI / 2) * (200 + rnd(k + 2) * 400) + conf * conf * 260; return <rect key={k} x={x} y={y} width={18} height={10} fill={['#0039a6', '#fbfbf7', '#d52b1e', '#ffd84a', '#0039a6'][k % 5]} transform={`rotate(${conf * 400 * (rnd(k + 4) - 0.5)} ${x} ${y})`} stroke={O} strokeWidth={1.5} />;})}</svg>}
      {t > d1.t0 && t < d2.t0 + 0.2 && <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', transform: `scale(${back((t - d1.t0) / 0.3) * (1 - suave((t - d2.t0) / 0.2))}) rotate(-4deg)`, fontFamily: 'Luckiest Guy', fontSize: 150, color: '#ffd84a', WebkitTextStroke: `20px ${O}`, paintOrder: 'stroke fill', textShadow: '0 12px 22px rgba(0,0,0,.4)'}}>¡84 DÍAS!</div>}
      {t > W('e0b', 0) && t < e1.t0 + 0.05 && <div style={{position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', transform: `scale(${back((t - W('e0b', 0)) / 0.3) * (1 - suave((t - e1.t0 + 0.15) / 0.2))})`}}><span style={{display: 'inline-block', background: '#fff6df', border: `6px solid ${O}`, borderRadius: 26, padding: '12px 30px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 46, lineHeight: 1.15, color: '#1c6ea4', boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>Cruzar <span style={{color: '#d62f2a'}}>RUSIA</span> andando:<br />más de 200 días 😮</span></div>}
      {t > W('e1', 1) - 0.3 && <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', transform: `scale(${back((t - W('e1', 1) + 0.3) / 0.3) * (1 - suave((t - FIN + 0.2) / 0.15))})`}}><span style={{display: 'inline-block', background: '#ffd84a', border: `6px solid ${O}`, borderRadius: 26, padding: '14px 34px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 56, lineHeight: 1.1, color: O, boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>¿Qué país cruzamos ahora? 👇</span></div>}
      <Marcador t={t} km={km} />
      {tit > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: 80, lineHeight: 1.02, color: '#fff', WebkitTextStroke: `18px ${O}`, paintOrder: 'stroke fill', opacity: tit, textShadow: '0 12px 22px rgba(0,0,0,.4)'}}>¿CUÁNTOS DÍAS PARA<br />CRUZAR <span style={{fontSize: 118, color: '#e4233b'}}>CHILE</span><br />ANDANDO?</div>}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(20,10,0,.42) 100%)'}} />
      <Subs t={t} />
      {TS.map((m) => <Sequence key={m.id} from={Math.round(m.t0 * FPS)}><Audio src={staticFile(`shorts/s4/${m.id}.wav`)} /></Sequence>)}
    </AbsoluteFill>
  );
};

export const Agujero4 = {Comp: Vista, DUR: DURACION};
