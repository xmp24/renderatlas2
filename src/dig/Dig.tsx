// "If Every Country Dug a Hole Straight Down… Where Would It Come Out?" — long 16:9 version of the shorts-paises hole engine.
// Everything is driven by timeline.json (built by build.py). No voices: dialogue in comic bubbles, narrator as captions.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Bola} from '../demos/comun';
import {Cara} from '../Ball';
import {Accesorios} from '../Accesorios';
import {Pais} from '../flags';
import TLj from './timeline.json';
import SEA from './sea.json';

const TL: any = TLj;
export const FPS = 60;
export const DUR = TL.frames as number;
const WD = 1920, HT = 1080, CX = 960, O = '#1d1410';
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v: number) => 1 - Math.pow(1 - cl(v), 3);
const suave = (v: number) => {const x = cl(v); return x * x * (3 - 2 * x);};
const suave5 = (v: number) => {const x = cl(v); return x * x * x * (x * (6 * x - 15) + 10);};
const back = (v: number) => {const x = cl(v), c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);};
const mez = (a: number, b: number, u: number) => a + (b - a) * u;
const rnd = (s: number) => {const x = Math.sin(s * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x);};
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const hsh = (s: string) => {let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h;};
const inT = (t: number, a: number, b: number) => t >= a && t < b;

// ---------- map ----------
const MW = 10180, MH = 4436, K = 28;
const merc = (a: number) => (Math.log(Math.tan(Math.PI / 4 + (a * Math.PI) / 360)) * 180) / Math.PI;
const wx = (lon: number) => (lon + 132) * K, wy = (lat: number) => (merc(66) - merc(lat)) * K;

// ---------- flags / names ----------
const NAME: Record<string, string> = {es: 'SPAIN', pt: 'PORTUGAL', gb: 'UK', fr: 'FRANCE', de: 'GERMANY', it: 'ITALY', pl: 'POLAND', ru: 'RUSSIA', cn: 'CHINA', ar: 'ARGENTINA', jp: 'JAPAN', br: 'BRAZIL', in: 'INDIA', id: 'INDONESIA', co: 'COLOMBIA', mn: 'MONGOLIA', cl: 'CHILE', ph: 'PHILIPPINES', za: 'SOUTH AFRICA', us: 'USA', eg: 'EGYPT', ma: 'MOROCCO', ng: 'NIGERIA', ke: 'KENYA', bw: 'BOTSWANA', ca: 'CANADA', mx: 'MEXICO', ec: 'ECUADOR', pe: 'PERU', kh: 'CAMBODIA', au: 'AUSTRALIA', fj: 'FIJI', ml: 'MALI', nz: 'NEW ZEALAND'};
const ACC = ['us', 'mx', 'fr', 'ca', 'co', 'ar', 'jp', 'es'];
const flagFill = (p: string) => (R: number) => <image href={staticFile(`flags/${p}.svg`)} x={-R} y={-R} width={2 * R} height={2 * R} preserveAspectRatio="xMidYMid slice" />;
const FILL: Record<string, (R: number) => React.ReactNode> = {};
const fillOf = (p: string) => (FILL[p] = FILL[p] || flagFill(p));
const Gorro: React.FC<{p: string; R: number; t: number}> = ({p, R, t}) => (ACC.includes(p) ? <Accesorios p={p as Pais} R={R} t={t} /> : null);
const MiniBall: React.FC<{p: string; R: number; t: number; cara?: Cara; s?: number}> = ({p, R, t, cara = 'feliz', s = 0}) => (
  <div style={{position: 'relative', width: R * 2.4, height: R * 2.4}}><Bola t={t} x={R * 1.2} y={R * 1.2} R={R} p={'es' as Pais} relleno={fillOf(p)} cara={cara} semilla={s} /></div>
);

// ---------- styles: every country moves its own way ----------
type Sty = 'samba' | 'bouncy' | 'stiff' | 'calm' | 'proud' | 'jitter' | 'swagger' | 'chill' | 'polite';
const STY: Record<string, Sty> = {br: 'samba', co: 'samba', mx: 'samba', ec: 'bouncy', id: 'bouncy', ph: 'bouncy', pl: 'bouncy', ng: 'bouncy', ke: 'bouncy', de: 'stiff', jp: 'stiff', gb: 'stiff', nz: 'calm', pt: 'calm', kh: 'calm', ml: 'calm', bw: 'calm', fj: 'calm', cn: 'proud', ar: 'proud', es: 'proud', ru: 'proud', za: 'proud', eg: 'proud', mn: 'proud', cl: 'proud', fr: 'jitter', it: 'jitter', ma: 'jitter', us: 'swagger', au: 'chill', ca: 'polite', in: 'bouncy', pe: 'calm'};
const mov = (st: Sty, t: number, ph: number, habla: boolean) => {
  let h = 0, rot = 0, sx = 1, sy = 1, agita = false;
  switch (st) {
    case 'samba': h = Math.abs(Math.sin(t * 5.2 + ph)) * 14; rot = Math.sin(t * 2.6 + ph) * 10; sx = 1 + Math.sin(t * 10.4 + ph) * 0.03; break;
    case 'bouncy': h = Math.abs(Math.sin(t * 6.8 + ph)) * 18; rot = Math.sin(t * 6.8 + ph) * 4; sy = 1 - Math.abs(Math.cos(t * 6.8 + ph)) * 0.05; break;
    case 'stiff': h = Math.max(0, Math.sin(t * 2.8 + ph) - 0.85) * 40; rot = Math.sin(t * 0.8 + ph) * 1.5; break;
    case 'calm': h = (Math.sin(t * 1.6 + ph) * 0.5 + 0.5) * 6; rot = Math.sin(t * 1.1 + ph) * 3.5; break;
    case 'proud': h = Math.abs(Math.sin(t * 1.8 + ph)) * 6; rot = Math.sin(t * 0.9 + ph) * 5; sy = 1.03; break;
    case 'jitter': h = Math.abs(Math.sin(t * 11 + ph)) * 5; rot = Math.sin(t * 13 + ph) * 3; agita = true; break;
    case 'swagger': h = Math.abs(Math.sin(t * 3.4 + ph)) * 9; rot = Math.sin(t * 1.7 + ph) * 8; break;
    case 'chill': h = Math.abs(Math.sin(t * 1.2 + ph)) * 4; rot = Math.sin(t * 0.7 + ph) * 7; break;
    case 'polite': h = Math.abs(Math.sin(t * 2.2 + ph)) * 5; rot = Math.sin(t * 2 + ph) * 2 + (habla ? -8 * Math.abs(Math.sin(t * 3)) : 0); break;
  }
  if (habla) {h += Math.abs(Math.sin(t * 9 + ph)) * 12; agita = true;}
  return {h, rot, sx, sy, agita};
};

// ---------- lines ----------
type Line = {id: string; spk: string; text: string; t0: number; d: number; cara: Cara | null};
const LINES: Line[] = TL.lines;
const lineAt = (t: number) => LINES.find((l) => l.spk !== 'N' && t >= l.t0 && t < l.t0 + l.d) ?? LINES.find((l) => t >= l.t0 && t < l.t0 + l.d);
const narrAt = (t: number) => LINES.find((l) => l.spk === 'N' && t >= l.t0 && t < l.t0 + l.d);

// ---------- camera ----------
type Cam = {x: number; y: number; z: number; inc: number; rot: number; sy: number};
const KEYS: any[] = TL.cam;
const PERSP = 1900;
const pose = (k: any): Cam => ({x: k.x, y: k.y, z: k.z, inc: k.inc, rot: k.rot, sy: k.sy ?? 600});
const entre = (a: Cam, b: Cam, u: number, dip = 0): Cam => ({x: mez(a.x, b.x, u), y: mez(a.y, b.y, u), z: Math.exp(mez(Math.log(a.z), Math.log(b.z), u)) * (1 - dip * Math.sin(Math.PI * u)), inc: mez(a.inc, b.inc, u), rot: mez(a.rot, b.rot, u), sy: mez(a.sy, b.sy, u)});
const camCruda = (t: number): Cam => {let c = pose(KEYS[0]); for (const k of KEYS) {if (t < k.t) break; c = k.cut ? pose(k) : entre(c, pose(k), k.d ? suave5((t - k.t) / k.d) : 1, k.dip ?? 0);} return c;};
const CUTS = KEYS.filter((k) => k.cut).map((k) => k.t as number);
const seg = (u: number) => {let n = 0; for (const c of CUTS) if (u >= c) n++; return n;};
const camDe = (t: number): Cam => {
  const yo = seg(t), r = {x: 0, y: 0, z: 0, inc: 0, rot: 0, sy: 0}; let n = 0;
  for (let k = -6; k <= 6; k++) {const u = Math.max(0, t + k * 0.035); if (seg(u) !== yo) continue; const c = camCruda(u), w = Math.exp(-(k * k) / 14); n += w; r.x += c.x * w; r.y += c.y * w; r.z += Math.log(c.z) * w; r.inc += c.inc * w; r.rot += c.rot * w; r.sy += c.sy * w;}
  const z = Math.exp(r.z / n);
  return encuadre({x: r.x / n + (Math.sin(t * 0.23) * 14) / z, y: r.y / n + (Math.sin(t * 0.31 + 1) * 10) / z, z: z * (1 + 0.022 * Math.sin(t * 0.27)), inc: r.inc / n + Math.sin(t * 0.19) * 1.2, rot: r.rot / n + Math.sin(t * 0.35) * 1.3, sy: r.sy / n});
};
// keep the visible ground rectangle inside the map (never show the paper border or the table)
const esquinas = (c: Cam) => {
  const r = (c.rot * Math.PI) / 180, i = (c.inc * Math.PI) / 180, cr = Math.cos(r), sr = Math.sin(r), ci = Math.cos(i), si = Math.sin(i);
  return [[0, 0], [WD, 0], [0, HT], [WD, HT]].map(([u, v]) => {
    const a = u - CX, b = v - c.sy, y = (b * PERSP) / (ci * PERSP + b * si), f = PERSP / (PERSP - y * si), x = a / f;
    return [(x * cr + y * sr) / c.z, (-x * sr + y * cr) / c.z];
  });
};
const enMapa = (c0: Cam): Cam => {
  const M = 12; let c = {...c0}; let o = esquinas(c);
  const ox = o.map((p) => p[0]), oy = o.map((p) => p[1]);
  const k = Math.max(1, (Math.max(...ox) - Math.min(...ox)) / (MW - 2 * M), (Math.max(...oy) - Math.min(...oy)) / (MH - 2 * M));
  if (k > 1) {c = {...c, z: c.z * k * 1.0005}; o = esquinas(c);}
  const px = o.map((p) => p[0]), py = o.map((p) => p[1]);
  return {...c, x: Math.min(Math.max(c.x, M - Math.min(...px)), MW - M - Math.max(...px)), y: Math.min(Math.max(c.y, M - Math.min(...py)), MH - M - Math.max(...py))};
};
// if keeping inside the map pushes the subject too far from centre, zoom in a little (max x1.6)
const encuadre = (c: Cam): Cam => {
  for (let m = 1; ; m += 0.02) {
    const n = enMapa({...c, z: c.z * m}), p = proyector(n)(c.x, c.y);
    if (m >= 1.6 || (p && Math.abs(p.x - CX) <= 640 && p.y - c.sy >= -420 && p.y - c.sy <= 300)) return n;
  }
};
const escZ = (z: number) => cl(Math.pow(0.95 / z, 0.8), 1, 4.2);
const proyector = (c: Cam) => {
  const r = (c.rot * Math.PI) / 180, i = (c.inc * Math.PI) / 180, cr = Math.cos(r), sr = Math.sin(r), ci = Math.cos(i), si = Math.sin(i);
  return (X: number, Y: number, h = 0) => {
    const dx = (X - c.x) * c.z, dy = (Y - c.y) * c.z, x = dx * cr - dy * sr, y = dx * sr + dy * cr, hh = h * c.z;
    const zc = y * si + hh * ci, den = PERSP - zc; if (den < 140) return null; const f = PERSP / den;
    return {x: CX + x * f, y: c.sy + (y * ci - hh * si) * f, e: f * c.z};
  };
};
const dentro = (p: {x: number; y: number} | null, m = 400) => !!p && p.x > -m && p.x < WD + m && p.y > -m && p.y < HT + m;

// ---------- pieces ----------
const Barco: React.FC<{t: number; x: number; y: number; s?: number}> = ({t, x, y, s = 1}) => <g transform={`translate(${x} ${y + Math.sin(t * 2) * 6}) rotate(${Math.sin(t * 1.8) * 5}) scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-58,0 L58,0 L38,34 L-40,34 Z" fill="#a9653a" /><line x1={0} x2={0} y1={0} y2={-96} /><path d="M6,-92 Q62,-50 6,-12 Z" fill="#fff6df" /><path d="M-6,-80 Q-46,-44 -6,-12 Z" fill="#e4573d" /></g>;
const Ballena: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => <g transform={`translate(${x} ${y + Math.sin(t * 1.6) * 9}) rotate(${Math.sin(t * 1.2) * 4})`} stroke={O} strokeWidth={6} strokeLinejoin="round">
  {Array.from({length: 7}, (_, k) => {const f = (t * 0.9 + k / 7) % 1; return <circle key={k} cx={-30 + (k - 3) * 13 * f} cy={-62 - Math.sin(f * Math.PI) * 66} r={8 * (1 - f * 0.5)} fill="#e8f8ff" stroke="none" />;})}
  <path d="M-110,0 Q-100,-64 -20,-62 Q60,-58 92,-8 L128,-46 L134,-6 L164,10 L104,22 Q60,48 -20,46 Q-100,44 -110,0 Z" fill="#4d7fb5" /><path d="M-106,10 Q-60,30 10,26 Q-20,46 -50,44 Q-96,36 -106,10 Z" fill="#dcebf7" strokeWidth={3} /><circle cx={-66} cy={-10} r={7} fill={O} stroke="none" /></g>;
const DIRT = 'M-1,-.3L-.2,-.9L.8,-.5L1,.4L.1,.9L-.8,.6Z';
const Taladro: React.FC<{t: number; R: number; turbo?: boolean}> = ({t, R, turbo}) => {
  const id = 'tl' + Math.round(R * 10) + (turbo ? 't' : ''), n = 7, g = (t * 5) % 1, H = R * 2.0, w = R * 0.74;
  return <g strokeLinejoin="round" stroke={O}>
    <defs><clipPath id={id}><path d={`M${-w},0H${w}L${w * 0.08},${H}H${-w * 0.08}Z`} /></clipPath></defs>
    <path d={`M${-w},0H${w}L${w * 0.08},${H}H${-w * 0.08}Z`} fill="#b9c3cc" strokeWidth={R * 0.07} />
    <g clipPath={`url(#${id})`} stroke="none">{Array.from({length: n + 2}, (_, k) => {const y = ((k - 1 + g) / n) * H; return <path key={k} d={`M${-w},${y}Q0,${y + H * 0.13} ${w},${y - H * 0.03}V${y + H * 0.045}Q0,${y + H * 0.2} ${-w},${y + H * 0.075}Z`} fill="#66737f" />;})}<rect x={-w * 0.55} y={0} width={w * 0.22} height={H} fill="#fff" opacity={0.4} /></g>
    <path d={`M${-w},0H${w}L${w * 0.08},${H}H${-w * 0.08}Z`} fill="none" strokeWidth={R * 0.07} />
    <rect x={-R * 0.95} y={-R * 0.34} width={R * 1.9} height={R * 0.42} rx={R * 0.14} fill={turbo ? '#d62f2a' : '#ffb81f'} strokeWidth={R * 0.07} />
    {[-0.6, -0.2, 0.2, 0.6].map((x) => <path key={x} d={`M${x * R - R * 0.1},${-R * 0.3}L${x * R + R * 0.08},${R * 0.04}`} stroke={turbo ? '#fff' : O} strokeWidth={R * 0.09} />)}
    {turbo && [-0.7, 0, 0.7].map((x, k) => <path key={'f' + k} d={`M${x * R - R * 0.2},${-R * 0.3}Q${x * R},${-R * (1.3 + 0.3 * Math.sin(t * 40 + k * 2))} ${x * R + R * 0.2},${-R * 0.3}Z`} fill="#ffb02e" strokeWidth={R * 0.05} opacity={0.95} />)}
  </g>;
};
// Japanese tunnel boring machine: cylinder + rotating cutter head
const TBM: React.FC<{t: number; R: number}> = ({t, R}) => {const w = R * 0.95, H = R * 1.7, a = t * 300; return <g stroke={O} strokeWidth={R * 0.06} strokeLinejoin="round">
  <rect x={-w} y={-R * 0.3} width={2 * w} height={H} rx={R * 0.12} fill="#e9eef2" />{[0.2, 0.6, 1.0].map((f) => <path key={f} d={`M${-w},${-R * 0.3 + H * f}H${w}`} strokeWidth={R * 0.04} />)}
  <rect x={-w} y={-R * 0.3 + H * 0.3} width={2 * w} height={R * 0.22} fill="#d62f2a" strokeWidth={R * 0.04} />
  <g transform={`translate(0 ${H - R * 0.3})`}><ellipse rx={w * 1.08} ry={R * 0.34} fill="#7a8794" />{Array.from({length: 6}, (_, k) => {const g = ((a + k * 60) * Math.PI) / 180; return <line key={k} x1={0} y1={0} x2={Math.cos(g) * w} y2={Math.sin(g) * R * 0.3} strokeWidth={R * 0.07} />;})}<ellipse rx={R * 0.2} ry={R * 0.08} fill="#ffb81f" /></g></g>;};
const Pala: React.FC<{R: number; spoon?: boolean}> = ({R, spoon}) => <g stroke={O} strokeWidth={R * 0.06} strokeLinejoin="round"><rect x={-R * 0.07} y={-R * 1.6} width={R * 0.14} height={R * 1.6} rx={R * 0.05} fill={spoon ? '#b98350' : '#8a5a30'} />{spoon ? <ellipse cy={R * 0.25} rx={R * 0.42} ry={R * 0.55} fill="#c99a5a" /> : <path d={`M${-R * 0.38},0H${R * 0.38}L${R * 0.3},${R * 0.62}Q0,${R * 0.85} ${-R * 0.3},${R * 0.62}Z`} fill="#9aa4ad" />}</g>;
const Martillo: React.FC<{t: number; R: number}> = ({t, R}) => <g stroke={O} strokeWidth={R * 0.06} strokeLinejoin="round"><rect x={-R * 0.9} y={-R * 0.35} width={R * 1.8} height={R * 0.26} rx={R * 0.1} fill="#2a2a2a" /><rect x={-R * 0.42} y={-R * 0.12} width={R * 0.84} height={R * 1.0} rx={R * 0.12} fill="#ffcf33" /><rect x={-R * 0.1} y={R * 0.85} width={R * 0.2} height={R * (0.8 + 0.25 * Math.abs(Math.sin(t * 50)))} fill="#9aa4ad" /></g>;
const Torre: React.FC<{t: number; R: number}> = ({t, R}) => <g stroke={O} strokeWidth={R * 0.05} strokeLinejoin="round" fill="none"><path d={`M${-R * 1.1},0L${-R * 0.25},${-R * 4.2}H${R * 0.25}L${R * 1.1},0`} stroke="#b3201f" strokeWidth={R * 0.12} />{[0.2, 0.4, 0.6, 0.8].map((f) => <path key={f} d={`M${-R * 1.1 + R * 0.85 * f},${-R * 4.2 * f}H${R * 1.1 - R * 0.85 * f}`} stroke="#b3201f" strokeWidth={R * 0.07} />)}<path d={`M0,${-R * 4.1}V${R * 0.4}`} stroke="#9aa4ad" strokeWidth={R * 0.22} /><rect x={-R * 0.3} y={-R * 4.5} width={R * 0.6} height={R * 0.4} fill="#ffcf33" /><g transform={`translate(0 ${-R * 1.4}) rotate(${t * 400})`}><rect x={-R * 0.42} y={-R * 0.08} width={R * 0.84} height={R * 0.16} fill="#555" /></g></g>;
const Castillete: React.FC<{t: number; R: number}> = ({t, R}) => <g stroke={O} strokeWidth={R * 0.05} strokeLinejoin="round"><path d={`M${-R * 1.2},0L${-R * 0.5},${-R * 3.6}M${R * 1.2},0L${R * 0.5},${-R * 3.6}M${-R * 0.95},${-R * 1.2}H${R * 0.95}M${-R * 0.72},${-R * 2.4}H${R * 0.72}`} stroke="#3d4a57" strokeWidth={R * 0.12} fill="none" /><g transform={`translate(0 ${-R * 3.7}) rotate(${t * 200})`}><circle r={R * 0.5} fill="#ffcf33" />{[0, 60, 120].map((a) => <path key={a} transform={`rotate(${a})`} d={`M${-R * 0.5},0H${R * 0.5}`} />)}</g></g>;
const Excavadora: React.FC<{t: number; R: number}> = ({t, R}) => {const a = Math.sin(t * 2.4) * 18; return <g stroke={O} strokeWidth={R * 0.06} strokeLinejoin="round">
  <rect x={-R * 1.4} y={R * 0.55} width={R * 2.6} height={R * 0.5} rx={R * 0.25} fill="#444" />{[-1, -0.3, 0.4, 1.0].map((x) => <circle key={x} cx={x * R} cy={R * 0.8} r={R * 0.16} fill="#888" />)}
  <rect x={-R * 1.2} y={-R * 0.25} width={R * 2.2} height={R * 0.85} rx={R * 0.12} fill="#ffb81f" />
  <g transform={`translate(${R * 0.9} ${R * 0.0}) rotate(${-30 + a})`}><rect x={0} y={-R * 0.14} width={R * 1.6} height={R * 0.28} fill="#ffb81f" /><g transform={`translate(${R * 1.6} 0) rotate(${70 - a * 1.5})`}><rect x={0} y={-R * 0.1} width={R * 1.1} height={R * 0.2} fill="#ffb81f" /><path d={`M${R * 1.1},${-R * 0.2}l${R * 0.4},${R * 0.1}l${-R * 0.1},${R * 0.45}l${-R * 0.4},0Z`} fill="#777" /></g></g></g>;};
const boquete = (X: number, Y: number, e: number, k0: number) => e > 0 && <g key={'q' + k0} transform={`translate(${X} ${Y}) scale(${e})`}>
  {Array.from({length: 16}, (_, k) => {const a = (k / 16) * Math.PI * 2 + rnd(k + k0), r = 60 + rnd(k + k0 * 3) * 16; return <ellipse key={k} cx={Math.cos(a) * r} cy={Math.sin(a) * r} rx={13 + rnd(k + 5) * 10} ry={11 + rnd(k + 6) * 8} fill={k % 3 ? '#8a5a30' : '#a97442'} stroke={O} strokeWidth={4} />;})}
  <circle r={56} fill="#20120a" stroke={O} strokeWidth={6} /><circle r={40} cy={6} fill="#0c0603" /><path d="M-46,-18A50,50 0 0 1 46,-18" fill="none" stroke="#a97442" strokeWidth={5} opacity={0.7} /></g>;
const remolino = (X: number, Y: number, e: number, t: number, k0: number) => e > 0 && <g key={'r' + k0} transform={`translate(${X} ${Y}) scale(${e})`} fill="none" strokeLinecap="round">
  {[0, 1, 2, 3].map((k) => {const f = (t * 0.7 + k / 4) % 1; return <circle key={k} r={40 + f * 90} stroke="#e6f7ff" strokeWidth={9 * (1 - f)} opacity={1 - f} />;})}</g>;
const Flotador: React.FC<{R: number; c?: string}> = ({R, c = '#e4573d'}) => <g><ellipse cy={R * 0.74} rx={R * 1.2} ry={R * 0.34} fill="none" stroke={O} strokeWidth={R * 0.34} /><ellipse cy={R * 0.74} rx={R * 1.2} ry={R * 0.34} fill="none" stroke="#fff" strokeWidth={R * 0.25} /><ellipse cy={R * 0.74} rx={R * 1.2} ry={R * 0.34} fill="none" stroke={c} strokeWidth={R * 0.25} strokeDasharray={`${R * 0.5} ${R * 0.5}`} /></g>;
const Oveja: React.FC<{t: number; s: number; d?: number; k: number}> = ({t, s, d = 1, k}) => {const b = Math.abs(Math.sin(t * 5 + k * 1.7)) * 5 * (rnd(k) > 0.4 ? 1 : 0.2); return <g transform={`scale(${s * d} ${s}) translate(0 ${-b})`} stroke={O} strokeWidth={4} strokeLinejoin="round">
  {[-18, -7, 8, 19].map((x) => <path key={x} d={`M${x},-14V${4 + (x % 2 ? b : 0)}`} strokeWidth={8} strokeLinecap="round" />)}
  <path d="M-30,-22C-42,-30 -34,-48 -22,-45C-18,-58 0,-60 6,-50C18,-58 32,-48 29,-38C40,-30 32,-14 20,-16C14,-8 -2,-8 -6,-14C-16,-8 -30,-10 -30,-22Z" fill="#fffaf0" />
  <path d="M22,-46C34,-54 48,-46 47,-32C46,-20 34,-18 27,-24C20,-30 18,-40 22,-46Z" fill="#3a3130" /><circle cx={35} cy={-38} r={5} fill="#fff" stroke="none" /><circle cx={36.5} cy={-38} r={2.4} fill="#111" stroke="none" /></g>;};
const Moai: React.FC<{t: number; s: number}> = ({t, s}) => <g transform={`scale(${s}) rotate(${Math.sin(t * 1.3) * 0.6})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><rect x={-46} y={-8} width={92} height={22} rx={6} fill="#8d8478" /><path d="M-30,-8L-34,-120Q-34,-150 0,-152Q34,-150 34,-120L30,-8Z" fill="#9b9286" /><path d="M-34,-112L34,-112" strokeWidth={7} /><path d="M-6,-110L-12,-62Q0,-56 12,-62L6,-110" fill="#8a8175" strokeWidth={4} /><path d="M-20,-46H20" strokeWidth={6} strokeLinecap="round" /><ellipse cx={-38} cy={-90} rx={6} ry={18} fill="#8a8175" /><ellipse cx={38} cy={-90} rx={6} ry={18} fill="#8a8175" /></g>;
const Iceberg: React.FC<{t: number; s: number}> = ({t, s}) => <g transform={`scale(${s}) translate(0 ${Math.sin(t * 1.2) * 5})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-110,0L-70,-80L-30,-60L0,-130L50,-70L80,-90L120,0Z" fill="#eaf8ff" /><path d="M-30,-60L0,-130L20,-50Z" fill="#c4e6f7" strokeWidth={3} /><path d="M-120,0Q0,16 130,0" fill="none" stroke="#e6f7ff" strokeWidth={6} /></g>;
const Animal: React.FC<{t: number; s: number; kind: 'guanaco' | 'camel'}> = ({t, s, kind}) => {const p = Math.sin(t * 7) * 8, c = Math.sin(t * 3.5) * 5, col = kind === 'camel' ? '#d9a95b' : '#c98a4e'; return <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round">
  {[-34, -18, 18, 34].map((x, j) => <path key={j} d={`M${x},-24L${x + (j % 2 ? p : -p) * 0.5},12`} stroke={col} strokeWidth={11} strokeLinecap="round" />)}
  <ellipse cy={-40} rx={50} ry={24} fill={col} />{kind === 'camel' && <path d="M-22,-58q12,-34 26,0q10,-26 22,0Z" fill={col} />}{kind === 'guanaco' && <ellipse cy={-34} rx={40} ry={12} fill="#f3e6d0" stroke="none" />}
  <path d={`M40,-50L58,${-112 + c}`} stroke={col} strokeWidth={16} strokeLinecap="round" /><ellipse cx={66} cy={-116 + c} rx={18} ry={11} fill={col} /><circle cx={70} cy={-120 + c} r={3.5} fill={O} stroke="none" />{kind === 'guanaco' && <path d={`M58,${-126 + c}l-4,-14l8,6Z`} fill={col} strokeWidth={3} />}</g>;};
const Templo: React.FC<{s: number}> = ({s}) => <g transform={`scale(${s})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><rect x={-150} y={-30} width={300} height={34} fill="#b9a27a" /><rect x={-110} y={-70} width={220} height={40} fill="#c9b38a" />{[-90, 0, 90].map((x, k) => <path key={x} d={`M${x - 30},-70L${x - 18},${k === 1 ? -200 : -150}Q${x},${k === 1 ? -228 : -172} ${x + 18},${k === 1 ? -200 : -150}L${x + 30},-70Z`} fill="#d6c196" />)}</g>;
const Palmera: React.FC<{s: number; t: number; k: number}> = ({s, t, k}) => <g transform={`scale(${s}) rotate(${Math.sin(t * 1.5 + k) * 4})`} stroke={O} strokeWidth={5} strokeLinejoin="round"><path d="M-6,0Q-14,-70 4,-130L14,-128Q0,-70 8,0Z" fill="#a0703c" />{[0, 60, 120, 180, 240, 300].map((g) => <path key={g} transform={`translate(9 -130) rotate(${g + Math.sin(t * 2 + k + g) * 6})`} d="M0,0Q40,-26 80,6Q40,-6 0,0Z" fill="#3c9a3c" />)}</g>;
const Check: React.FC<{s?: number; c?: string}> = ({s = 40, c = '#1f9d55'}) => <svg width={s} height={s} viewBox="-20 -20 40 40" style={{display: 'inline-block', verticalAlign: 'middle'}}><circle r={18} fill={c} stroke={O} strokeWidth={3} /><path d="M-9,0L-3,7L10,-8" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Wave: React.FC<{s?: number}> = ({s = 40}) => <svg width={s} height={s} viewBox="-20 -20 40 40" style={{display: 'inline-block', verticalAlign: 'middle'}}><circle r={18} fill="#2f8fd0" stroke={O} strokeWidth={3} /><path d="M-13,-2q3.2,-5 6.5,0t6.5,0t6.5,0t6.5,0M-11,6q3,-4.5 6,0t6,0t6,0" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" /></svg>;
const Prop: React.FC<{q: string; R: number; t: number}> = ({q, R, t}) => {
  if (q === 'tea') return <g transform={`translate(${R * 1.05} ${R * 0.2})`} stroke={O} strokeWidth={R * 0.05}><path d={`M${-R * 0.22},${-R * 0.1}H${R * 0.22}L${R * 0.17},${R * 0.26}H${-R * 0.17}Z`} fill="#fff" /><path d={`M${R * 0.2},${-R * 0.02}q${R * 0.14},${R * 0.02} ${R * 0.04},${R * 0.18}`} fill="none" />{[0, 1].map((k) => {const f = (t * 0.8 + k / 2) % 1; return <path key={k} d={`M${-R * 0.06 + k * R * 0.1},${-R * (0.18 + f * 0.4)}q${R * 0.08},${-R * 0.08} 0,${-R * 0.16}`} fill="none" stroke="#fff" strokeWidth={R * 0.04} opacity={1 - f} />;})}</g>;
  if (q === 'mate') return <g transform={`translate(${R * 1.0} ${R * 0.12})`} stroke={O} strokeWidth={R * 0.05}><path d={`M${R * 0.02},${-R * 0.08}L${R * 0.2},${-R * 0.5}`} stroke="#b8bec4" strokeWidth={R * 0.08} strokeLinecap="round" /><path d={`M${-R * 0.2},${-R * 0.08}Q${-R * 0.28},${R * 0.34} 0,${R * 0.36}Q${R * 0.28},${R * 0.34} ${R * 0.2},${-R * 0.08}Z`} fill="#7a4a24" /><ellipse cy={-R * 0.08} rx={R * 0.2} ry={R * 0.07} fill="#6f9b3a" /></g>;
  if (q === 'coffee') return <g transform={`translate(${R * 1.05} ${R * 0.2})`} stroke={O} strokeWidth={R * 0.05}><rect x={-R * 0.2} y={-R * 0.16} width={R * 0.4} height={R * 0.42} rx={R * 0.06} fill="#fff" /><rect x={-R * 0.2} y={-R * 0.16} width={R * 0.4} height={R * 0.1} fill="#5a3418" /><path d={`M${R * 0.2},${-R * 0.06}q${R * 0.16},${R * 0.04} 0,${R * 0.2}`} fill="none" /></g>;
  if (q === 'lei') return <g>{Array.from({length: 11}, (_, k) => {const a = Math.PI * (0.12 + (k / 10) * 0.76); return <circle key={k} cx={Math.cos(a) * R * 0.86} cy={Math.sin(a) * R * 0.78} r={R * 0.13} fill={['#ff5f8f', '#ffd84a', '#ff8a2b'][k % 3]} stroke={O} strokeWidth={R * 0.03} />;})}</g>;
  return null;
};

const PDIM: Record<string, [number, number]> = {sheep: [400, 332], moai: [264, 388], temple: [491, 340], iceberg: [406, 427], camel: [432, 432], guanaco: [330, 464]};
// Flow props, always alive: bob, sway, squash-and-stretch, optional walk flip
const PropImg: React.FC<{n: string; t: number; s: number; k: number; h?: number; flip?: boolean; style?: 'walk' | 'float' | 'breathe'}> = ({n, t, s, k, h = 130, flip, style = 'breathe'}) => {
  const [W0, H0] = PDIM[n]; const H = h * s * 1.7, W = (W0 / H0) * H;
  const ph = k * 1.37, bob = style === 'walk' ? Math.abs(Math.sin(t * 6 + ph)) * 8 * s : style === 'float' ? Math.sin(t * 1.4 + ph) * 7 * s : Math.sin(t * 2.2 + ph) * 2.5 * s;
  const rot = style === 'walk' ? Math.sin(t * 6 + ph) * 4 : style === 'float' ? Math.sin(t * 0.9 + ph) * 3 : Math.sin(t * 1.3 + ph) * 1.5;
  const sq = style === 'breathe' ? 1 + Math.sin(t * 2.2 + ph) * 0.025 : 1;
  return <g transform={`translate(0 ${-bob}) rotate(${rot}) scale(${(flip ? -1 : 1) * (2 - sq)} ${sq})`}><ellipse cx={0} cy={2} rx={W * 0.38} ry={W * 0.08} fill="#1a1208" opacity={style === 'float' ? 0 : 0.25} /><image href={staticFile(`props/${n}.png`)} x={-W / 2} y={-H} width={W} height={H} /></g>;
};
// ---------- the Earth inside ----------
const RT = 2600;
const CAPAS: [number, string][] = [[1, 'CRUST'], [0.955, 'MANTLE'], [0.78, 'MANTLE'], [0.546, 'OUTER CORE'], [0.19, 'INNER CORE']];
const TEMPS: [number, number][] = [[1, 15], [0.955, 600], [0.78, 2000], [0.546, 4000], [0.19, 5200], [0, 5300]];
const temp = (r: number) => {for (let k = 0; k < TEMPS.length - 1; k++) {const [a, x] = TEMPS[k], [b, y] = TEMPS[k + 1]; if (r <= a && r >= b) return mez(x, y, (a - r) / (a - b || 1));} return 15;};
const PIEDRAS = Array.from({length: 190}, (_, k) => {const a = rnd(k) * Math.PI * 2, cerca = k < 120, r = RT * (0.22 + rnd(k + 300) * 0.74), x = cerca ? (rnd(k + 50) - 0.5) * 2400 : Math.cos(a) * r, y = cerca ? (k % 2 ? 1 : -1) * r : Math.sin(a) * r; return {x: Math.abs(x) < 210 ? (x < 0 ? -1 : 1) * (230 + rnd(k) * 260) : x, y, s: 14 + rnd(k + 9) * 34, g: rnd(k + 2) * 360};}).filter((p) => Math.hypot(p.x, p.y) < RT * 0.95);
const DI = 0.34;
const ToolHead: React.FC<{tool: string; t: number; R: number}> = ({tool, t, R}) => {
  if (tool === 'tbm') return <g transform={`translate(0 ${-R * 0.3})`}><TBM t={t} R={R * 1.05} /></g>;
  if (tool === 'spoon' || tool === 'shovel') return <g transform={`translate(${R * 0.25} ${R * 1.95}) rotate(${180 + Math.sin(t * 9) * 12})`}><Pala R={R * 1.1} spoon={tool === 'spoon'} /></g>;
  if (tool === 'jackhammer') return <g transform={`translate(0 ${Math.sin(t * 50) * R * 0.05})`}><Martillo t={t} R={R} /></g>;
  if (tool === 'excavator') return <g transform={`translate(${R * 0.2} ${R * 1.3}) rotate(${Math.sin(t * 5) * 14})`}><path d={`M${-R * 0.6},${-R * 0.2}H${R * 0.6}L${R * 0.45},${R * 0.55}Q0,${R * 0.75} ${-R * 0.45},${R * 0.55}Z`} fill="#ffb81f" stroke={O} strokeWidth={R * 0.07} />{[-0.35, 0, 0.35].map((x) => <path key={x} d={`M${x * R - R * 0.08},${R * 0.6}l${R * 0.08},${R * 0.22}l${R * 0.08},${-R * 0.22}`} fill="#9aa4ad" stroke={O} strokeWidth={R * 0.04} />)}</g>;
  if (tool === 'derrick') return <g><rect x={-R * 0.12} y={-R * 0.2} width={R * 0.24} height={R * 1.6} fill="#9aa4ad" stroke={O} strokeWidth={R * 0.05} /><g transform={`translate(0 ${R * 1.4})`}><Taladro t={t} R={R * 0.6} /></g></g>;
  if (tool === 'mine') return <g stroke={O} strokeWidth={R * 0.06}><rect x={-R * 1.25} y={-R * 1.5} width={R * 2.5} height={R * 2.6} fill="none" stroke="#3d4a57" strokeWidth={R * 0.1} /><path d={`M0,${-R * 1.5}V${-R * 3}`} stroke="#555" strokeWidth={R * 0.06} /><rect x={-R * 1.3} y={R * 1.05} width={R * 2.6} height={R * 0.18} fill="#ffcf33" /></g>;
  return <Taladro t={t * 1.4} R={R} turbo={tool === 'turbo'} />;
};
const Tunel: React.FC<{t: number; v: any; boca: number; habla: string | null; reg: (k: string, x: number, y: number, R: number) => void}> = ({t, v, boca, habla, reg}) => {
  const a = v.i + 0.12, b = v.o + 0.04, u = cl((t - a) / (b - a));
  const q = mez(u, suave(u), 0.55), y = mez(-0.93, 0.97, q) * RT, lejos = Math.sin(Math.PI * cl(q * 1.02 - 0.01)), zc = Math.exp(mez(Math.log(0.86), Math.log(0.2), suave(lejos * 1.02)));
  const giro = 180 * suave5((q - 0.3) / 0.4), ang = (giro * Math.PI) / 180, R = mez(130, 104, suave(lejos)), r = Math.abs(y) / RT, cal = cl((temp(r) - 900) / 2500);
  const vib = Math.sin(t * 61) * 4, px = CX + vib + (v.p2 ? 110 : 0), py = 560 + Math.sin(t * 47) * 5;
  const km = q * 12742, nombre = (CAPAS.filter((c) => r <= c[0]).pop() ?? CAPAS[0])[1], rumbo = -giro + Math.sin(t * 30) * 2;
  const caraDe = (p: string): Cara => (habla === p ? 'grito' : cal > 0.45 ? 'grito' : cal > 0.15 ? 'miedo' : 'decidido');
  // second rider (race): same Earth frame, lagging behind
  let r2: {x: number; y: number} | null = null;
  if (v.p2) {const q2 = cl(q - v.lag), y2 = mez(-0.93, 0.97, q2) * RT, dxw = -230 / zc, xs = dxw, ys = y2 - y, ca = Math.cos(-ang), sa = Math.sin(-ang); r2 = {x: px + (xs * ca - ys * sa) * zc, y: py + (xs * sa + ys * ca) * zc};}
  reg(v.p, px, py, R); if (r2 && v.p2) reg(v.p2, r2.x, r2.y, R * 0.96);
  const mar = v.mar;
  const hud = v.hud, mins = 42.2 * q;
  return <AbsoluteFill style={{background: '#7cc6ee', overflow: 'hidden'}}>
    <svg style={{position: 'absolute', left: 0, top: 0}} width={WD} height={HT}>
      <defs>
        <radialGradient id="nuc"><stop offset="0" stopColor="#fffbe0" /><stop offset=".5" stopColor="#ffe27a" /><stop offset="1" stopColor="#ffc53a" /></radialGradient>
        <radialGradient id="ext" gradientUnits="userSpaceOnUse" cx={0} cy={0} r={RT * 0.546}><stop offset=".3" stopColor="#ffb52e" /><stop offset="1" stopColor="#ea6d17" /></radialGradient>
        <radialGradient id="man" gradientUnits="userSpaceOnUse" cx={0} cy={0} r={RT * 0.955}><stop offset=".56" stopColor="#d2541d" /><stop offset=".85" stopColor="#a33a1c" /><stop offset="1" stopColor="#7c3018" /></radialGradient>
      </defs>
      <g transform={`translate(${px} ${py}) rotate(${-giro}) scale(${zc}) translate(0 ${-y})`}>
        <circle r={RT * 1.02} fill={mar ? '#3f9ad0' : '#69b34c'} /><circle r={RT} fill="#6b4426" stroke={O} strokeWidth={14} />
        {mar && <path d={`M${-RT * 0.5},${RT * 0.9}A${RT * 1.02},${RT * 1.02} 0 0 0 ${RT * 0.5},${RT * 0.9}L${RT * 0.42},${RT * 0.84}Q0,${RT * 0.99} ${-RT * 0.42},${RT * 0.84}Z`} fill="#3f9ad0" />}
        <circle r={RT * 0.955} fill="url(#man)" stroke="#55200f" strokeWidth={16} /><circle r={RT * 0.78} fill="none" stroke="#ff8a3a" strokeOpacity={0.35} strokeWidth={14} strokeDasharray="120 90" />
        {PIEDRAS.map((p, k) => Math.hypot(p.x, p.y) > RT * 0.56 ? <path key={k} transform={`translate(${p.x} ${p.y}) rotate(${p.g}) scale(${p.s})`} d={DIRT} fill={k % 2 ? '#5e2413' : '#e2682a'} stroke={O} strokeWidth={0.12} opacity={0.85} /> : null)}
        <circle r={RT * 0.546} fill="url(#ext)" stroke="#a33a10" strokeWidth={16} />
        {PIEDRAS.map((p, k) => {const d = Math.hypot(p.x, p.y); if (d > RT * 0.52 || d < RT * 0.24) return null; const f = (t * 0.8 + rnd(k)) % 1; return <circle key={'b' + k} cx={p.x} cy={p.y} r={p.s * (0.6 + f)} fill="none" stroke="#fff0a8" strokeWidth={7} opacity={1 - f} />;})}
        {[0, 1, 2].map((k) => <circle key={'o' + k} r={RT * (0.27 + k * 0.085)} fill="none" stroke="#ffe08a" strokeOpacity={0.4} strokeWidth={20} strokeDasharray="300 190" transform={`rotate(${t * (k % 2 ? -22 : 26) + k * 40})`} />)}
        <circle r={RT * 0.3} fill="#fff3b0" opacity={0.18 + 0.06 * Math.sin(t * 5)} />
        <circle r={RT * 0.19 * (1 + Math.sin(t * 9) * 0.015)} fill="url(#nuc)" stroke="#d98412" strokeWidth={18} />
        {([[0.977, 'CRUST', '#fff6df', 70], [0.75, 'MANTLE', '#ffe2c4', 110], [0.37, 'OUTER CORE', '#fff6df', 100], [0.0, 'INNER CORE', '#7a3a10', 90]] as [number, string, string, number][]).map(([rr, nm, col, fs], k) => [-1, 1].map((sd) => {const an = (sd * 40 * Math.PI) / 180; return <text key={k + '_' + sd} x={Math.sin(an) * rr * RT} y={-Math.cos(an) * rr * RT + (rr ? fs * 0.35 : 30 + sd * 60)} transform={`rotate(${rr ? sd * 40 : 0} ${Math.sin(an) * rr * RT} ${-Math.cos(an) * rr * RT})`} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={fs} fill={col} stroke={O} strokeWidth={rr ? 14 : 0} paintOrder="stroke" opacity={rr || sd > 0 ? 0.92 : 0}>{nm}</text>;}))}
        <rect x={-RT * 0.01 - (R * 0.86) / zc} y={-RT * 1.03} width={(R * 1.72) / zc + RT * 0.02} height={y + RT * 1.03} fill="#1c0f08" stroke={O} strokeWidth={14 / zc} opacity={0.9} />
        {v.p2 && (() => {const q2 = cl(q - v.lag), y2 = mez(-0.93, 0.97, q2) * RT; return <rect x={-230 / zc - (R * 0.8) / zc} y={-RT * 1.03} width={(R * 1.6) / zc} height={y2 + RT * 1.03} fill="#1c0f08" stroke={O} strokeWidth={14 / zc} opacity={0.9} />;})()}
      </g>
      {Array.from({length: 26}, (_, k) => {const f = (t * (2.2 + rnd(k) * 1.5) + rnd(k + 7)) % 1, lado = k % 2 ? 1 : -1, d = [Math.sin(ang), Math.cos(ang)], s = 330 - f * 1100, l = lado * (R * 1.0 + rnd(k + 3) * 80 + f * 120), X = px + d[0] * s + d[1] * l, Y = py + d[1] * s - d[0] * l; return <path key={k} transform={`translate(${X} ${Y}) rotate(${f * 500 + k * 40}) scale(${12 + rnd(k + 1) * 16})`} d={DIRT} fill={cal > 0.5 ? (k % 2 ? '#ffd65a' : '#ff8a2b') : k % 2 ? '#8a5a30' : '#b98350'} stroke={O} strokeWidth={0.14} opacity={1 - f * 0.6} />;})}
      <g transform={`translate(${px + Math.sin(ang) * R * 0.95} ${py + Math.cos(ang) * R * 0.95}) rotate(${rumbo})`}><ToolHead tool={v.tool} t={t} R={R} /></g>
      {r2 && <g transform={`translate(${r2.x + Math.sin(ang) * R * 0.9} ${r2.y + Math.cos(ang) * R * 0.9}) rotate(${rumbo})`}><ToolHead tool={v.tool2 || 'drill'} t={t + 0.3} R={R * 0.96} /></g>}
    </svg>
    {r2 && <Bola t={t} x={r2.x} y={r2.y} R={R * 0.96} p={'es' as Pais} relleno={fillOf(v.p2)} cara={caraDe(v.p2)} habla={habla === v.p2} boca={habla === v.p2 ? boca : 0.5} manos={1.1} agita sudor={cal} semilla={5} rot={Math.sin(t * 15) * 6} delante={(rr) => <Gorro p={v.p2} R={rr} t={t} />} />}
    <Bola t={t} x={px} y={py} R={R} p={'es' as Pais} relleno={fillOf(v.p)} cara={caraDe(v.p)} habla={habla === v.p} boca={habla === v.p ? boca : 0.5} manos={1.15} agita sudor={cal} semilla={2} rot={Math.sin(t * 17) * 6} delante={(rr) => <><Gorro p={v.p} R={rr} t={t} />{v.tool === 'mine' && <ToolHead tool="mine" t={t} R={rr} />}{cal > 0.2 && [-0.8, -0.2, 0.5].map((x, k) => {const f = (t * 1.6 + k * 0.33) % 1; return <path key={k} d={`M${x * rr},${-rr * (0.95 + f * 0.7)}q${rr * 0.14},${-rr * 0.14} 0,${-rr * 0.28}t0,${-rr * 0.28}`} fill="none" stroke="#fff" strokeWidth={rr * 0.07} strokeLinecap="round" opacity={(1 - f) * cal} />;})}</>} />
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(255,150,30,0) 45%, rgba(255,70,0,${0.4 * cal}) 100%)`}} />
    {/* depth HUD */}
    <div style={{position: 'absolute', left: CX - 430, top: 26, width: 860, height: hud === 'race' || hud === 'kola' || hud === 'fall' ? 214 : 178, background: 'rgba(255,247,226,.96)', border: `6px solid ${O}`, borderRadius: 28, boxShadow: '0 12px 24px rgba(0,0,0,.35)', fontFamily: 'Rubik', fontWeight: 900, color: O, textAlign: 'center'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', padding: '8px 28px 0', fontSize: 32}}><span style={{color: cal > 0.4 ? '#d62f2a' : '#6b4426'}}>{nombre}</span><span style={{color: '#d62f2a', fontVariantNumeric: 'tabular-nums'}}>{miles(Math.round(temp(r) / 100) * 100)} °C</span></div>
      <div style={{fontSize: 70, lineHeight: 1, marginTop: -4, fontVariantNumeric: 'tabular-nums'}}>{miles(km)} <span style={{fontSize: 38}}>/ 12,742 km</span></div>
      {hud === 'kola' && <div style={{fontSize: 30, color: '#b3201f', marginTop: 2}}>AT KOLA SPEED: YEAR {miles(19744 * q)}</div>}
      {hud === 'fall' && <div style={{fontSize: 30, color: '#1c6ea4', marginTop: 2}}>FALLING TIME: {Math.floor(mins)} min {String(Math.floor((mins % 1) * 60)).padStart(2, '0')} s</div>}
      {hud === 'race' && <div style={{display: 'flex', justifyContent: 'center', gap: 40, fontSize: 30, marginTop: 4}}><span style={{color: '#1c6ea4'}}>{NAME[v.p2]} {miles(cl(q - v.lag) * 12742)} km</span><span style={{color: '#b3201f'}}>{NAME[v.p]} {miles(km)} km</span></div>}
      <div style={{position: 'absolute', left: 30, right: 30, bottom: 16, height: 26, borderRadius: 13, background: '#e6d7ae', boxShadow: `0 0 0 4px ${O}`, overflow: 'hidden'}}><div style={{width: `${q * 100}%`, height: '100%', background: 'linear-gradient(90deg,#8a5a30,#e2682a 30%,#ffd84a 50%,#e2682a 70%,#8a5a30)', backgroundSize: '800px 100%'}} /></div>
    </div>
  </AbsoluteFill>;
};

// ---------- speech bubble ----------
const Bubble: React.FC<{l: Line; t: number; x: number; y: number; R: number}> = ({l, t, x, y, R}) => {
  const e = back((t - l.t0) / 0.22) * (1 - suave((t - l.t0 - l.d + 0.12) / 0.14));
  const ws = l.text.split(' '), nv = Math.min(ws.length, Math.floor(((t - l.t0) / Math.min(0.7, l.d * 0.35)) * ws.length) + 1);
  const fs = ws.length > 7 ? 34 : 40, w = Math.min(640, Math.max(220, l.text.length * fs * 0.56 + 60));
  let bx = cl(x, w / 2 + 30, WD - w / 2 - 30), by = y - R * 1.05 - 40; const abajo = by - 120 < 40; if (abajo) by = y + R * 1.1 + 40;
  const tx = cl(x - bx, -w / 2 + 40, w / 2 - 40), col = NAME[l.spk] ? '#fff' : '#fff';
  return <div style={{position: 'absolute', left: bx, top: by, transform: `translate(-50%, ${abajo ? '0' : '-100%'}) scale(${e})`, transformOrigin: `${50 + (tx / w) * 100}% ${abajo ? '0%' : '100%'}`, width: w}}>
    <div style={{position: 'relative', background: col, border: `6px solid ${O}`, borderRadius: 30, padding: '14px 22px 16px', fontFamily: 'Rubik', fontWeight: 900, fontSize: fs, lineHeight: 1.12, color: O, textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,.25)'}}>
      {NAME[l.spk] && <div style={{position: 'absolute', left: 18, top: -30, background: '#1d1410', color: '#ffd84a', borderRadius: 12, padding: '2px 14px', fontSize: 22, letterSpacing: 1}}>{NAME[l.spk]}</div>}
      {ws.map((wd, i) => <span key={i} style={{opacity: i < nv ? 1 : 0, color: /[A-Z]{3,}|!$|\?!/.test(wd) && wd === wd.toUpperCase() ? '#d62f2a' : O}}>{wd} </span>)}
      <svg style={{position: 'absolute', left: w / 2 + tx - 26, [abajo ? 'top' : 'bottom']: -34, overflow: 'visible'} as any} width={52} height={36}>{abajo ? <path d="M6,40L26,2L46,40" fill="#fff" stroke={O} strokeWidth={6} strokeLinejoin="round" /> : <path d="M6,-4L26,34L46,-4" fill="#fff" stroke={O} strokeWidth={6} strokeLinejoin="round" />}</svg>
    </div>
  </div>;
};
const Caption: React.FC<{l: Line; t: number; who?: string}> = ({l, t, who}) => {
  const e = back((t - l.t0) / 0.2) * (1 - suave((t - l.t0 - l.d + 0.12) / 0.14));
  const ws = l.text.split(' '), nv = Math.floor(((t - l.t0) / Math.min(0.8, l.d * 0.4)) * ws.length) + 1;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 920, display: 'flex', justifyContent: 'center', transform: `scale(${e})`}}>
    <div style={{maxWidth: 1500, background: 'rgba(24,14,8,.82)', border: '5px solid #ffd84a', borderRadius: 24, padding: '12px 30px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 44, lineHeight: 1.15, color: '#fff', textAlign: 'center', boxShadow: '0 10px 20px rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', gap: 16}}>
      {who && <MiniBall p={who} R={24} t={t} cara="grito" />}
      <div>{ws.map((wd, i) => <span key={i} style={{opacity: i < nv ? 1 : 0.0, color: /\d/.test(wd) || wd === wd.toUpperCase() && wd.length > 2 ? '#ffd84a' : '#fff'}}>{wd} </span>)}</div>
    </div>
  </div>;
};

// ---------- overlays ----------
const T3: React.CSSProperties = {fontFamily: 'Luckiest Guy', color: '#fff', WebkitTextStroke: `16px ${O}`, paintOrder: 'stroke fill', textShadow: `0 6px 0 ${O}, 0 10px 0 #7a3a10, 0 16px 24px rgba(0,0,0,.45)`, lineHeight: 1};
const Y3: React.CSSProperties = {...T3, background: 'linear-gradient(180deg,#fff27a 0%,#ffd23a 45%,#ff8a1f 100%)', WebkitBackgroundClip: 'text', color: 'transparent'};
const yellowText = (txt: string, size: number) => <span style={{...T3, fontSize: size, color: '#ffc21f', textShadow: `0 6px 0 ${O}, 0 10px 0 #9a4a08, 0 16px 24px rgba(0,0,0,.45), inset 0 0 0 #fff`}}>{txt}</span>;
const CONT_COL: Record<string, string> = {EUROPE: '#1c6ea4', ASIA: '#c0392b', AFRICA: '#c4600e', AMERICAS: '#1f9d55', OCEANIA: '#6b4fb5', 'THE AMERICAS': '#1f9d55'};
const TALLY: any[] = TL.tally;
const CARDS: any[] = TL.cards;
const ScorePanel: React.FC<{t: number; cont: string}> = ({t, cont}) => {
  const ts = TALLY.filter((x) => x.c === cont && x.t <= t), land = ts.filter((x) => x.land).length, sea = ts.length - land;
  const last = ts[ts.length - 1], pop = last ? back((t - last.t) / 0.35) : 1;
  return <div style={{position: 'absolute', left: 24, top: 22, background: 'rgba(255,247,226,.95)', border: `5px solid ${O}`, borderRadius: 22, padding: '8px 16px 10px', fontFamily: 'Rubik', fontWeight: 900, color: O, boxShadow: '0 10px 20px rgba(0,0,0,.3)', minWidth: 300}}>
    <div style={{fontSize: 26, color: CONT_COL[cont] || O, letterSpacing: 1}}>{cont}</div>
    <div style={{display: 'flex', gap: 18, alignItems: 'center', fontSize: 34, marginTop: 2}}>
      <span><Check s={34} /> LAND <span style={{color: '#1f9d55', display: 'inline-block', transform: `scale(${last?.land ? pop : 1})`}}>{land}</span></span>
      <span><Wave s={34} /> OCEAN <span style={{color: '#1c6ea4', display: 'inline-block', transform: `scale(${last && !last.land ? pop : 1})`}}>{sea}</span></span>
    </div>
    <div style={{display: 'flex', gap: 2, marginTop: 4, height: 40}}>{ts.map((x, i) => <div key={i} style={{position: 'relative', transform: `scale(${back((t - x.t) / 0.3)})`}}><MiniBall p={x.p} R={15} t={t} cara={x.land ? 'feliz' : 'nervioso'} s={i} /><div style={{position: 'absolute', right: -2, bottom: -2}}>{x.land ? <Check s={16} /> : <Wave s={16} />}</div></div>)}</div>
  </div>;
};
const SplashStamp: React.FC<{t: number}> = ({t}) => {
  const ss = TALLY.filter((x) => !x.land && x.t <= t), last = ss[ss.length - 1]; if (!last || t - last.t > 1.6) return null;
  const e = back((t - last.t) / 0.3) * (1 - suave((t - last.t - 1.3) / 0.3));
  return <div style={{position: 'absolute', left: 30, top: 168, transform: `scale(${e}) rotate(-6deg)`, fontSize: 44, ...T3, WebkitTextStroke: `10px ${O}`}}><span style={{color: '#6fd0ff'}}>SPLASH</span> x{ss.length}</div>;
};
const Card: React.FC<{c: any; t: number}> = ({c, t}) => {
  const u = (t - c.t0) / 0.32, e = back(u) * (1 - suave((t - c.t1 + 0.25) / 0.25));
  if (c.type === 'title') return <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', transform: `scale(${e})`}}><div style={{...T3, fontSize: 84}}>IF EVERY COUNTRY DUG A HOLE</div><div style={{marginTop: 10}}>{yellowText('STRAIGHT DOWN…', 104)}</div></div>;
  if (c.type === 'title2') return <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', transform: `scale(${e}) rotate(-2deg)`}}>{yellowText('WHERE WOULD', 120)}<br /><div style={{...T3, fontSize: 120, marginTop: 14}}>THEY COME OUT?</div></div>;
  if (c.type === 'wipe') {const p = suave5((t - c.t0) / (c.t1 - c.t0)); return <AbsoluteFill style={{pointerEvents: 'none'}}>{['#ffd84a', '#ff8a1f', '#1c6ea4'].map((col, k) => <div key={k} style={{position: 'absolute', top: -400, height: 1900, width: 900, left: mez(-1500, 2600, p) - k * 260, background: col, transform: 'rotate(18deg)', borderLeft: `14px solid ${O}`, borderRight: `14px solid ${O}`}} />)}</AbsoluteFill>;}
  if (c.type === 'chapter') return <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', transform: `translateX(${(1 - ease(u * 1.2)) * -1400 + suave((t - c.t1 + 0.4) / 0.4) * 1600}px)`}}>
    <div style={{display: 'inline-block', background: CONT_COL[c.name] || '#c0392b', border: `8px solid ${O}`, borderRadius: 30, padding: '18px 70px 26px', boxShadow: '0 18px 0 rgba(0,0,0,.3)', transform: 'rotate(-2deg)'}}>
      <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 40, color: '#fff6df', letterSpacing: 6}}>CHAPTER {c.n}</div>
      <div style={{...T3, fontSize: 150}}>{c.name}</div></div></div>;
  if (c.type === 'upnext') return <div style={{position: 'absolute', right: 30, top: 26, transform: `translateX(${(1 - ease(u)) * 520 + suave((t - c.t1 + 0.3) / 0.3) * 520}px)`, display: 'flex', alignItems: 'center', gap: 12, background: '#1d1410', border: '5px solid #ffd84a', borderRadius: 22, padding: '6px 22px 6px 8px', boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}><MiniBall p={c.p} R={30} t={t} cara="decidido" /><div style={{fontFamily: 'Rubik', fontWeight: 900, lineHeight: 1}}><div style={{fontSize: 22, color: '#ffd84a', letterSpacing: 3}}>UP NEXT</div><div style={{fontSize: 40, color: '#fff'}}>{NAME[c.p]}</div></div></div>;
  if (c.type === 'banner') return <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', transform: `scale(${e}) rotate(-5deg)`}}>{yellowText(c.text, 150)}</div>;
  if (c.type === 'fact') return <div style={{position: 'absolute', right: 30, top: 150, width: 640, transform: `translateX(${(1 - ease(u)) * 720 + suave((t - c.t1 + 0.3) / 0.3) * 720}px) rotate(1.5deg)`, background: '#fff6df', border: `7px solid ${O}`, borderRadius: 26, boxShadow: '0 14px 0 rgba(0,0,0,.25)', overflow: 'hidden'}}>
    <div style={{background: '#1f9d55', borderBottom: `6px solid ${O}`, padding: '8px 20px', fontFamily: 'Luckiest Guy', fontSize: 44, color: '#fff', WebkitTextStroke: `8px ${O}`, paintOrder: 'stroke fill', display: 'flex', alignItems: 'center', gap: 12}}><Check s={46} c="#fff6df" /><span>{c.head}</span></div>
    <div style={{padding: '14px 22px 18px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 34, lineHeight: 1.18, color: O}}>{c.body.split(' ').map((w: string, i: number) => <span key={i} style={{color: /\d/.test(w) ? '#d62f2a' : O}}>{w} </span>)}</div></div>;
  if (c.type === 'poll') {const rv = t >= c.rev, cnt = Math.max(0, Math.ceil(c.rev - t)); return <div style={{position: 'absolute', right: 40, top: 130, width: 720, transform: `scale(${e})`, transformOrigin: '100% 0', background: '#fff6df', border: `7px solid ${O}`, borderRadius: 28, boxShadow: '0 14px 0 rgba(0,0,0,.25)', padding: '16px 22px 20px', fontFamily: 'Rubik', fontWeight: 900, color: O}}>
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}><div style={{fontFamily: 'Luckiest Guy', fontSize: 46, color: '#d62f2a'}}>GUESS!</div>
      <svg width={84} height={84} viewBox="-42 -42 84 84"><circle r={34} fill="#fff" stroke={O} strokeWidth={6} /><circle r={26} fill="none" stroke={rv ? '#1f9d55' : '#ffb81f'} strokeWidth={12} strokeDasharray={`${163 * cl((c.rev - t) / 3)} 200`} transform="rotate(-90)" /><text y={13} textAnchor="middle" fontSize={36} fontFamily="Rubik" fontWeight={900} fill={O}>{rv ? '!' : cnt}</text></svg></div>
    <div style={{fontSize: 34, margin: '4px 0 12px'}}>{c.q}</div>
    {c.opts.map((op: string, i: number) => {const ok = i === c.ans, f = suave((t - c.t0 - 0.4) / 2.2) * c.pct[i]; return <div key={i} style={{position: 'relative', height: 62, marginTop: 10, borderRadius: 16, border: `5px solid ${O}`, background: '#efe2bd', overflow: 'hidden', opacity: rv && !ok ? 0.45 : 1, transform: `scale(${rv && ok ? 1 + 0.05 * back((t - c.rev) / 0.3) : 1})`}}>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${f}%`, background: rv && ok ? '#4cd07d' : '#ffd84a'}} />
      <div style={{position: 'absolute', left: 16, top: 8, fontSize: 34}}>{'ABC'[i]}) {op}</div>
      <div style={{position: 'absolute', right: 14, top: 8, fontSize: 32}}>{rv && ok ? <Check s={38} /> : Math.round(f) + '%'}</div></div>;})}</div>;}
  if (c.type === 'race') return <div style={{position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center', transform: `scale(${e})`}}><div style={{display: 'inline-flex', alignItems: 'center', gap: 22, background: '#fff6df', border: `7px solid ${O}`, borderRadius: 30, padding: '8px 26px', boxShadow: '0 12px 0 rgba(0,0,0,.25)'}}><MiniBall p={c.a} R={36} t={t} cara="decidido" /><span style={{fontFamily: 'Luckiest Guy', fontSize: 70, color: '#d62f2a'}}>RACE TO CHINA!</span><MiniBall p={c.b} R={36} t={t} cara="chulo" s={3} /></div></div>;
  if (c.type === 'scorecard') {
    const conts = c.cont === 'WORLD' ? ['EUROPE', 'ASIA', 'AFRICA', 'AMERICAS', 'OCEANIA'] : [c.cont];
    const all = TALLY.filter((x) => conts.includes(x.c)), land = all.filter((x) => x.land).length;
    return <div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center', transform: `scale(${e})`}}><div style={{background: '#fff6df', border: `8px solid ${O}`, borderRadius: 34, padding: '18px 36px 24px', boxShadow: '0 16px 0 rgba(0,0,0,.25)', textAlign: 'center', fontFamily: 'Rubik', fontWeight: 900, color: O, maxWidth: 1500}}>
      <div style={{...T3, fontSize: 84, WebkitTextStroke: `12px ${O}`, color: CONT_COL[c.cont] || '#ffd84a'}}>{c.cont === 'WORLD' ? 'FINAL SCORE' : c.cont}</div>
      {c.cont === 'WORLD' ? <div style={{display: 'flex', gap: 26, justifyContent: 'center', margin: '14px 0'}}>{conts.map((k, j) => {const a = TALLY.filter((x) => x.c === k), l = a.filter((x) => x.land).length; return <div key={k} style={{transform: `scale(${back((t - c.t0 - 0.2 - j * 0.15) / 0.3)})`, border: `5px solid ${O}`, borderRadius: 18, padding: '8px 14px', background: '#fff'}}><div style={{fontSize: 30, color: CONT_COL[k]}}>{k}</div><div style={{fontSize: 34}}><span style={{color: '#1f9d55'}}>{l}</span> – <span style={{color: '#1c6ea4'}}>{a.length - l}</span></div></div>;})}</div>
        : <div style={{display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', margin: '14px 0', maxWidth: 1200}}>{all.map((x, j) => <div key={j} style={{position: 'relative', transform: `scale(${back((t - c.t0 - 0.2 - j * 0.1) / 0.3)})`}}><MiniBall p={x.p} R={40} t={t} cara={x.land ? 'feliz' : 'triste'} s={j} /><div style={{position: 'absolute', right: 0, bottom: 0}}>{x.land ? <Check s={36} /> : <Wave s={36} />}</div></div>)}</div>}
      <div style={{fontSize: 56}}><Check s={56} /> LAND <span style={{color: '#1f9d55'}}>{land}</span>   <Wave s={56} /> OCEAN <span style={{color: '#1c6ea4'}}>{all.length - land}</span></div></div></div>;
  }
  if (c.type === 'question') return <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', transform: `scale(${e})`}}><div style={{display: 'inline-block', background: '#ffd84a', border: `8px solid ${O}`, borderRadius: 34, padding: '22px 50px', boxShadow: '0 16px 0 rgba(0,0,0,.3)', fontFamily: 'Rubik', fontWeight: 900, fontSize: 70, color: O}}>{c.text}<div style={{fontSize: 40, marginTop: 6}}>Tell me your city in the comments ↓</div></div></div>;
  return null;
};

// ---------- living room (NZ pops into Spain's house) ----------
const LivingRoom: React.FC<{t: number; c: any; o: number; boca: number; habla: string | null; reg: (k: string, x: number, y: number, R: number) => void}> = ({t, c, o, boca, habla, reg}) => {
  const s = t - o, u = cl(s / 0.8), fin = suave((t - c.t1 + 0.7) / 0.6), sc = 1 - fin * 0.62, crack = back(s / 0.3);
  const shake = s > 0 && s < 0.6 ? Math.sin(s * 70) * 14 * (1 - s / 0.6) : 0;
  const esX = 330, esY = 655, nzX = 1120 + 150 * suave(u), nzY = 860 - Math.sin(Math.PI * u) * 360 * (u < 1 ? 1 : 0);
  const R = 104; reg('es', esX, esY - 20, R); reg('nz', nzX, nzY - R * 0.9, R);
  return <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.4}px) scale(${sc})`, borderRadius: 40 * fin, overflow: 'hidden', opacity: 1 - suave((t - c.t1 + 0.25) / 0.25), boxShadow: `0 0 0 ${10 * fin}px ${O}`}}>
    <Img src={staticFile('props/living.jpg')} style={{position: 'absolute', left: 0, top: 0, width: WD, height: HT, transform: `scale(${1.04 + 0.02 * Math.sin(t * 0.6)}) translate(${Math.sin(t * 0.4) * 6}px, 0)`}} />
    <svg width={WD} height={HT} style={{position: 'absolute', left: 0, top: 0}}>
      {s > -0.2 && <g transform={`translate(${1120} ${905}) scale(${crack})`}><ellipse rx={230} ry={70} fill="#20120a" stroke={O} strokeWidth={8} />{Array.from({length: 14}, (_, k) => {const a = (k / 14) * Math.PI * 2; return <path key={k} d={`M${Math.cos(a) * 200},${Math.sin(a) * 60}l${Math.cos(a) * 70},${Math.sin(a) * 26}`} stroke={O} strokeWidth={6} />;})}<ellipse rx={170} ry={46} fill="#0c0603" /></g>}
      {s > 0 && s < 1.6 && Array.from({length: 26}, (_, k) => {const f = cl(s / (0.9 + rnd(k) * 0.5)), a = (rnd(k + 3) - 0.5) * 2; return <path key={k} transform={`translate(${1120 + a * 600 * f} ${905 - Math.sin(Math.PI * f) * (300 + rnd(k + 5) * 300)}) rotate(${f * 500}) scale(${16 + rnd(k) * 12})`} d={DIRT} fill={k % 2 ? '#d9794a' : '#8a5a30'} stroke={O} strokeWidth={0.12} opacity={1 - f * 0.5} />;})}
    </svg>
    <Bola t={t} x={esX} y={esY - 20} R={R} p={'es' as Pais} relleno={fillOf('es')} cara={habla === 'es' ? 'enfado' : s < 0.5 ? 'feliz' : 'grito'} habla={habla === 'es'} boca={habla === 'es' ? boca : 0} manos={habla === 'es' ? 1 : 0.4} agita={habla === 'es'} ira={habla === 'es' ? 0.7 : 0} semilla={1} rot={Math.sin(t * 2) * 3} delante={(rr) => <Accesorios p={'es'} R={rr} t={t} />} />
    {s > 0 && <Bola t={t} x={nzX} y={nzY - R * 0.9} R={R} p={'es' as Pais} relleno={fillOf('nz')} cara={u < 1 ? 'grito' : 'risa'} habla={habla === 'nz'} boca={habla === 'nz' ? boca : 0} manos={0.9} agita={u >= 1} semilla={3} rot={u < 1 ? mez(180, 720, ease(u)) : Math.sin(t * 3) * 6} />}
  </AbsoluteFill>;
};

// ---------- main ----------
const LINKS: any[] = TL.links || [];
const ACTORS: any[] = TL.actors, DIGS: any[] = TL.digs, TUNNELS: any[] = TL.tunnels, HOLES: any[] = TL.holes, SPL: any[] = TL.splashes, ARCS: any[] = TL.arcs, LABELS: any[] = TL.labels;
const chapterAt = (t: number) => {let n = ''; for (const c of CARDS) if (c.type === 'chapter' && t >= c.t0 + 1.2) n = c.name === 'THE AMERICAS' ? 'AMERICAS' : c.name; return n;};

export const Dig: React.FC = () => {
  const t = useCurrentFrame() / FPS, c = camDe(t), pr = proyector(c), esc = escZ(c.z);
  const v = TUNNELS.find((q) => t >= q.i - 0.1 && t < q.o + DI + 0.05) ?? null;
  const ent = v ? cl((t - v.i) / DI) : 0, sal = v ? cl((t - v.o) / DI) : 0;
  const line = lineAt(t), habla = line && line.spk !== 'N' ? line.spk : null;
  const boca = cl(0.4 + 0.35 * Math.sin(t * 23) + 0.25 * Math.sin(t * 37 + 1), 0.06);
  const pos: Record<string, {x: number; y: number; R: number}> = {};
  const reg = (k: string, x: number, y: number, R: number) => {pos[k] = {x, y, R};};
  const items: {o: number; n: React.ReactNode}[] = [];

  const poner = (a: any) => {
    const p = a.p, ph = hsh(a.k) * 0.37, st: Sty = (a.style as Sty) || STY[p] || 'calm', hab = habla === p;
    let X = a.x, Y = a.y, h = 0, rot = 0, sx = 1, sy = 1, sc = 1, agita = false, cara: Cara = (hab && line?.cara) || a.face;
    const s = t - a.t0, m = mov(st, t, ph, hab); h = m.h; rot = m.rot; sx = m.sx; sy = m.sy; agita = m.agita;
    let extra: React.ReactNode = null, water = false, boat = false, surf = false;
    if (a.enter === 'pop') sc = back(s / 0.35);
    if (a.enter === 'drop') {const u = cl(s / 0.45); h += (1 - u * u) * 380; rot += (1 - u) * 260; if (u < 1) cara = 'grito';}
    if (a.enter === 'hole') {const u = cl(s / 0.75); if (u < 1) {h = Math.sin(Math.PI * u) * 260; rot = mez(180, 720, ease(u)); X += 50 * suave(u); cara = 'grito'; agita = true;} else X += 50;}
    if (a.enter === 'splash' || a.float) {const u = cl(s / 0.75); water = u >= 1; if (u < 1) {h = Math.sin(Math.PI * u) * 260; rot = mez(180, 540, ease(u)); cara = 'grito';} else {h = -16 + Math.sin(t * 5 + ph) * 5; rot = Math.sin(t * 3.2 + ph) * 8 + (hab ? Math.sin(t * 9) * 6 : 0);}}
    if (a.enter === 'boat') {const u = ease(s / 0.9); X += (1 - u) * 400; boat = true; h = Math.sin(t * 2.2) * 6 + 30;}
    if (a.enter === 'surf') {const u = ease(s / 0.9); X += (1 - u) * 420; surf = true; h = Math.sin(t * 2.6 + ph) * 8 + 14; rot = Math.sin(t * 1.9) * 9;}
    if (s < 0 || t > a.t1) return;
    const g = pr(X, Y, 0), q = pr(X, Y, h); if (!g || !q || !dentro(q, 300)) return;
    const R = a.r * q.e * esc * sc; if (R < 1) return;
    reg(p, q.x, q.y - R * 0.92, R);
    if (water) extra = <g><path d={`M${-R * 1.35},${R * 0.62}q${R * 0.22},${-R * 0.2} ${R * 0.45},0t${R * 0.45},0t${R * 0.45},0t${R * 0.45},0t${R * 0.45},0t${R * 0.45},0V${R * 1.25}H${-R * 1.35}Z`} fill="#3f93c4" opacity={0.93} /><path d={`M${-R * 1.35},${R * 0.62}q${R * 0.22},${-R * 0.2} ${R * 0.45},0t${R * 0.45},0t${R * 0.45},0t${R * 0.45},0t${R * 0.45},0t${R * 0.45},0`} fill="none" stroke="#e6f7ff" strokeWidth={R * 0.08} strokeLinecap="round" /></g>;
    items.push({o: g.y + (a.z ?? 0), n: <React.Fragment key={a.k}>
      {!water && !boat && !surf && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><ellipse cx={g.x} cy={g.y} rx={R * 0.95 * Math.max(0.3, 1 - h / 500)} ry={R * 0.33 * Math.max(0.3, 1 - h / 500)} fill="#1a1208" opacity={0.32} /></svg>}
      {(boat || surf) && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><g transform={`translate(${q.x} ${q.y + R * 0.05}) rotate(${rot * 0.5})`} stroke={O} strokeWidth={R * 0.07} strokeLinejoin="round">{boat ? <><path d={`M${-R * 2},${-R * 0.1}H${R * 2}L${R * 1.4},${R * 0.7}H${-R * 1.5}Z`} fill="#ffdf00" /><path d={`M${-R * 2},${-R * 0.1}H${R * 2}`} stroke="#009c3b" strokeWidth={R * 0.16} /></> : <ellipse rx={R * 1.7} ry={R * 0.28} fill="#ffcf33" />}<path d={`M${-R * 2.3},${R * 0.55}q${R * 0.3},${-R * 0.25} ${R * 0.6},0t${R * 0.6},0t${R * 0.6},0t${R * 0.6},0t${R * 0.6},0t${R * 0.6},0t${R * 0.6},0t${R * 0.6},0`} fill="none" stroke="#e6f7ff" strokeWidth={R * 0.1} /></g></svg>}
      <Bola t={t} x={q.x} y={q.y - R * 0.92} R={R} p={'es' as Pais} relleno={fillOf(p)} cara={cara} habla={hab} boca={hab ? boca : 0} mirar={Math.sin(t * 1.4 + ph) * 0.5} semilla={hsh(a.k) % 7} rot={rot} sx={sx} sy={sy} sudor={cara === 'nervioso' || cara === 'miedo' ? 1 : 0} manos={hab ? 0.8 : 0.35} agita={agita} delante={(rr) => <><Gorro p={p} R={rr} t={t} />{(a.enter === 'splash' || a.float) && water && <Flotador R={rr} c={a.float || '#e4573d'} />}{a.prop && <Prop q={a.prop} R={rr} t={t} />}{extra}</>} />
    </React.Fragment>});
  };

  // digger on its tool over the hole
  const perfora = (d: any) => {
    const end = d.endT ?? (d.dive !== undefined ? d.dive + 0.95 : 1e9); if (t < d.t0 || t > end) return;
    const g = pr(d.x, d.y, 0); if (!g || !dentro(g, 400)) return;
    const R = (d.r ?? 54) * g.e * esc, vib = Math.sin(t * 63) * R * 0.03, p = d.p, hab = habla === p, tool = d.tool;
    const ride = ['drill', 'turbo', 'tbm', 'jackhammer'].includes(tool);
    const dv = d.dive !== undefined ? t - d.dive : -9, hunde = dv > -0.22 ? 1.15 * Math.pow(cl((dv + 0.22) / 0.5), 2) : 0;
    let bx = g.x, by = g.y - R * (ride ? 2.15 : 1.0), rot = Math.sin(t * 29) * 2.5;
    if (!ride) {bx = g.x - R * 1.5; if (dv > -0.45) {const u = cl((dv + 0.45) / 0.4); bx = mez(g.x - R * 1.5, g.x, u); by = by - Math.sin(Math.PI * u) * R * 1.6 + u * R * 0.3; rot = u * 360;} else {by += -Math.abs(Math.sin(t * 6)) * R * 0.15; rot = Math.sin(t * 6) * 8;}}
    by += R * (hunde * 2.4) + (tool === 'jackhammer' ? Math.abs(Math.sin(t * 25)) * R * 0.12 : 0);
    const cara: Cara = hab && line?.cara ? line.cara : dv > -0.3 ? 'grito' : 'decidido';
    reg(p, bx, by, R);
    const clipY = g.y + R * 0.2, id = 'bc' + d.k;
    items.push({o: g.y, n: <React.Fragment key={'perf' + d.k}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={WD} height={HT}>
        <defs><clipPath id={id}><path d={`M-4000,-4000H6000V${g.y}H${g.x + R * 0.86}A${R * 0.86},${R * 0.5} 0 0 1 ${g.x - R * 0.86},${g.y}H-4000Z`} /></clipPath></defs>
        {tool === 'derrick' && <g transform={`translate(${g.x} ${g.y})`}><Torre t={t} R={R} /></g>}
        {tool === 'mine' && <g transform={`translate(${g.x} ${g.y})`}><Castillete t={t} R={R} /></g>}
        {tool === 'excavator' && <g transform={`translate(${g.x + R * 2.2} ${g.y - R * 0.95}) scale(-1 1)`}><Excavadora t={t} R={R} /></g>}
        <g clipPath={`url(#${id})`}>
          {(tool === 'drill' || tool === 'turbo') && <g transform={`translate(${g.x + vib} ${by + R * 0.95}) rotate(${Math.sin(t * 31) * 1.6})`}><Taladro t={t} R={R} turbo={tool === 'turbo'} /></g>}
          {tool === 'tbm' && <g transform={`translate(${g.x + vib} ${by + R * 0.95})`}><TBM t={t} R={R} /></g>}
          {tool === 'jackhammer' && <g transform={`translate(${g.x + vib * 3} ${by + R * 0.95})`}><Martillo t={t} R={R} /></g>}
        </g>
        {(tool === 'spoon' || tool === 'shovel') && dv < -0.45 && <g transform={`translate(${g.x - R * 0.5} ${g.y - R * 0.6}) rotate(${-30 + Math.abs(Math.sin(t * 6)) * 70})`}><Pala R={R} spoon={tool === 'spoon'} /></g>}
      </svg>
      <div style={{position: 'absolute', left: 0, top: 0, width: WD, height: HT, clipPath: hunde > 0.02 ? `path('M-4000,-4000H6000V${clipY}H-4000Z')` : undefined}}>
        <Bola t={t} x={bx + (ride ? vib : 0)} y={by} R={R} p={'es' as Pais} relleno={fillOf(p)} cara={cara} habla={hab} boca={hab ? boca : 0} manos={hab ? 0.95 : 0.6} agita={hab} semilla={hsh(d.k) % 7} rot={rot} delante={(rr) => <Gorro p={p} R={rr} t={t} />} />
      </div>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={WD} height={HT}>{Array.from({length: 18}, (_, k) => {const f = (t * (1.7 + rnd(k) * 0.8) + rnd(k + 40)) % 1, dd = k % 2 ? 1 : -1, vx = dd * (0.7 + rnd(k + 3) * 2.2) * R, X2 = g.x + dd * R * 0.6 + vx * f, Y2 = g.y + R * 0.1 - Math.sin(Math.PI * f * 0.95) * R * (0.7 + rnd(k + 8) * 1.5); return <path key={k} transform={`translate(${X2} ${Y2}) rotate(${f * 400 * dd}) scale(${R * (0.07 + rnd(k + 5) * 0.1)})`} d={DIRT} fill={k % 3 ? '#8a5a30' : '#c08a52'} stroke={O} strokeWidth={0.2} />;})}</svg>
    </React.Fragment>});
  };

  // ---- actors, digs, arc riders, decorations
  for (const d of DIGS) perfora(d);
  for (const a of ACTORS) poner(a);
  for (const a of ARCS) if (a.p && t >= a.t0 && t < a.t1) {
    const u = suave((t - a.t0) / (a.t1 - a.t0)), mx = (a.x1 + a.x2) / 2, my = (a.y1 + a.y2) / 2 + 700;
    const X = (1 - u) * (1 - u) * a.x1 + 2 * u * (1 - u) * mx + u * u * a.x2, Y = (1 - u) * (1 - u) * a.y1 + 2 * u * (1 - u) * my + u * u * a.y2;
    poner({k: 'arc' + a.p, p: a.p, x: X, y: Y, t0: a.t0, t1: a.t1, r: 40, enter: 'none', face: 'grito', style: 'bouncy'});
  }
  const pieza = (k: string, X: number, Y: number, z: number, n: (s: number) => React.ReactNode, e = 1) => {const g = pr(X, Y, 0); if (g && dentro(g, 500) && e > 0.01) items.push({o: g.y + z, n: <svg key={k} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><g transform={`translate(${g.x} ${g.y})`}>{n(g.e * esc * 0.55 * e)}</g></svg>});};
  for (const [j, cc] of CARDS.entries()) {
    if (!['sheep', 'moai', 'iceberg', 'guanaco', 'temple', 'camel'].includes(cc.type) || t < cc.t0 || t > cc.t1) continue;
    const e = back((t - cc.t0) / 0.4);
    if (cc.type === 'sheep') [[-200, -60, 1], [-90, 110, -1], [150, 120, 1], [240, -40, -1], [-260, 80, 1], [60, -150, -1], [330, 60, 1]].forEach(([dx, dy, d], k) => {const sp = Math.exp(-Math.max(0, t - cc.t0 - 0.8) * 2.2) * (t > cc.t0 + 0.8 ? 1 : 0); pieza('ov' + k, cc.x + dx * (1 + sp * 0.4), cc.y + dy * (1 + sp * 0.4), 0, (s) => <PropImg n="sheep" t={t} s={s * 1.5} k={k} h={70} flip={d < 0} style="walk" />, e);});
    if (cc.type === 'moai') [[0, 0], [70, 30], [-60, 40]].forEach(([dx, dy], k) => pieza('mo' + k, cc.x + dx, cc.y + dy, -4, (s) => <PropImg n="moai" t={t} s={s * 1.1} k={k} h={150} />, e));
    if (cc.type === 'iceberg') pieza('ice' + j, cc.x, cc.y, -5, (s) => <PropImg n="iceberg" t={t} s={s * 1.4} k={j} h={190} style="float" />, e);
    if (cc.type === 'guanaco' || cc.type === 'camel') [[0, 0], [-120, 70]].forEach(([dx, dy], k) => pieza(cc.type + k, cc.x + dx, cc.y + dy, 0, (s) => <PropImg n={cc.type === 'camel' ? 'camel' : 'guanaco'} t={t} s={s * 1.2} k={k} h={150} flip={k % 2 === 1} style="walk" />, e));
    if (cc.type === 'temple') pieza('tem' + j, cc.x, cc.y, -6, (s) => <PropImg n="temple" t={t} s={s * 1.3} k={j} h={200} />, e);
  }
  // palms near some exits
  for (const a of ACTORS) if ((a.k === 'us_hw' || a.k === 'co_1' || a.k === 'br_1') && t > a.t0 && t < a.t1) [[-170, -90], [200, -120]].forEach(([dx, dy], k) => pieza('pal' + a.k + k, a.x + dx, a.y + dy, -8, (s) => <Palmera s={s * 1.4} t={t} k={k} />));
  items.sort((a, b) => a.o - b.o);
  if (v && t >= v.i + 0.2 && t < v.o) {reg(v.p, CX + (v.p2 ? 110 : 0), 560, 118); if (v.p2) reg(v.p2, CX - 130, 640, 112);}
  {const lv = CARDS.find((cc) => cc.type === 'living' && t >= cc.t0 + 0.4 && t < cc.t1); if (lv) {reg('es', 330, 635, 104); reg('nz', 1270, 760, 104);}}

  // ---- splash jets
  const jets: React.ReactNode[] = [];
  for (const [k0, sp] of SPL.entries()) {const s = t - sp.t; if (s < 0 || s > 2.4) continue; const g = pr(sp.x, sp.y, 0); if (!g || !dentro(g)) continue; const sz = Math.max(0.35, Math.min(1.2, g.e * esc));
    jets.push(<svg key={'j' + k0} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}>{Array.from({length: 30}, (_, k) => {const f = s / (0.8 + rnd(k) * 0.5), qq = f % 1, act = f < 1 || (s > 0.75 && f < 2.6), a = (rnd(k + 4 + k0) - 0.5) * 2.2, am = f < 1 ? 1 : 0.45; return act && <circle key={k} cx={g.x + a * 330 * qq * sz} cy={g.y - Math.sin(Math.PI * qq) * (240 + rnd(k + 6) * 420) * am * sz} r={(16 + rnd(k + 8) * 20) * (1 - qq * 0.5) * sz} fill={k % 3 ? '#bfe6ff' : '#fff'} stroke={O} strokeWidth={4} />;})}</svg>);}

  // ---- map
  const centro = v ? pr(...((t < v.o ? [v.x, v.y] : [v.dx, v.dy]) as [number, number])) : null;
  const zum = v ? (t < v.o ? 1 + 1.6 * Math.pow(ent, 2.2) : 1 + 0.9 * Math.pow(1 - sal, 2.5)) : 1;
  const verTunel = v && t >= v.i && t < v.o + DI;
  const rad = v ? (t < v.o ? 2200 * Math.pow(ent, 1.7) : 2200) : 0, radS = 2200 * Math.pow(sal, 1.6);
  const liv = CARDS.find((cc) => cc.type === 'living' && t >= cc.t0 && t < cc.t1);
  const livT = liv ? TUNNELS.find((q) => q.living) : null;
  const verMapa = (!v || ent < 1 || sal > 0) && !(liv && t > liv.t0 + 0.4 && t < liv.t1 - 0.7);
  const golpe = SPL.concat(HOLES.filter((h) => h.kind === 'hole')).reduce((acc, q) => acc + (t > q.t && t < q.t + 0.6 ? Math.exp(-(t - q.t) * 9) * Math.sin((t - q.t) * 52) * 12 : 0), 0);
  const cx = centro ? centro.x : CX, cy = centro ? centro.y : 540;
  const mapa = <AbsoluteFill style={{transform: `translate(${golpe * 0.4}px, ${golpe}px) scale(${zum})`, transformOrigin: `${cx}px ${cy}px`, background: '#5d3b22', overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, perspective: PERSP, perspectiveOrigin: `${CX}px ${c.sy}px`}}>
      <div style={{position: 'absolute', left: CX, top: c.sy, width: 0, height: 0, transformOrigin: '0 0', transform: `rotateX(${c.inc}deg) rotateZ(${c.rot}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`}}>
        <Img src={staticFile('mesa.jpg')} style={{position: 'absolute', left: -3600, top: -4800, width: MW + 7200, height: MH + 9600, maxWidth: 'none'}} />
        <div style={{position: 'absolute', left: -130, top: -130, width: MW + 260, height: MH + 260, background: '#f6ecd2', boxShadow: '0 40px 120px rgba(0,0,0,.55)'}} />
        <Img src={staticFile('region.jpg')} style={{position: 'absolute', left: 0, top: 0, width: MW, height: MH, maxWidth: 'none'}} />
        <svg width={MW} height={MH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <rect x={-45} y={-45} width={MW + 90} height={MH + 90} fill="none" stroke="#8a6a3c" strokeWidth={12} />
          {Array.from({length: 37}, (_, k) => <line key={'m' + k} x1={wx(-130 + k * 10)} x2={wx(-130 + k * 10)} y1={0} y2={MH} stroke="#fff" strokeOpacity={0.12} strokeWidth={3} />)}
          {Array.from({length: 12}, (_, k) => <line key={'p' + k} y1={wy(-50 + k * 10)} y2={wy(-50 + k * 10)} x1={0} x2={MW} stroke="#fff" strokeOpacity={k === 5 ? 0.35 : 0.12} strokeWidth={3} strokeDasharray={k === 5 ? '26 18' : undefined} />)}
          {(SEA as any).w.map(([X, Y, g]: number[], k: number) => {const d = Math.sin(t * 2.2 + k) * 12; return <path key={'o' + k} d={`M${X + d - 34 * g},${Y} q${17 * g},${-15 * g} ${34 * g},0 t${34 * g},0`} fill="none" stroke="#bfe6ff" strokeOpacity={0.3 + 0.2 * Math.sin(t * 3 + k * 2)} strokeWidth={5} strokeLinecap="round" />;})}
          {(SEA as any).b.map(([X, Y]: number[], k: number) => k % 3 === 0 ? <Ballena key={'w' + k} t={t + k} x={X + Math.sin(t * 0.1 + k) * 60} y={Y} /> : <Barco key={'b' + k} t={t + k} x={X + Math.sin(t * 0.15 + k) * 50} y={Y} />)}
          {DIGS.map((d, k) => t >= d.t0 && boquete(d.x, d.y, (d.r ?? 54) / 62 * (t < d.t0 + 0.4 ? back((t - d.t0) / 0.4) : 1), 100 + k))}
          {HOLES.map((h, k) => t >= h.t && (h.kind === 'hole' ? boquete(h.x, h.y, 0.85 * back((t - h.t) / 0.25), 300 + k) : remolino(h.x, h.y, 1.2 * back((t - h.t) / 0.3), t, 300 + k)))}
          {LINKS.filter((l) => t > l.t0 && t < l.t1).map((l, k) => {const u = suave((t - l.t0) / Math.max(0.3, (l.t1 - l.t0) * 0.6)), op = 1 - suave((t - l.t1 + 0.4) / 0.4), L = Math.hypot(l.x2 - l.x1, l.y2 - l.y1) + 1; return <g key={'lk' + k} opacity={op}><path d={`M${l.x1},${l.y1}L${l.x2},${l.y2}`} fill="none" stroke={O} strokeWidth={22} strokeLinecap="round" strokeDasharray={`${L * u} ${L * 2}`} /><path d={`M${l.x1},${l.y1}L${l.x2},${l.y2}`} fill="none" stroke="#fff6df" strokeWidth={10} strokeLinecap="round" strokeDasharray="34 26" strokeDashoffset={-t * 120} style={{clipPath: 'none'}} opacity={u > 0.02 ? 1 : 0} /><circle cx={l.x1 + (l.x2 - l.x1) * u} cy={l.y1 + (l.y2 - l.y1) * u} r={26} fill="#ffd84a" stroke={O} strokeWidth={8} /></g>;})}
          {ARCS.map((a, k) => {if (t < a.t0 - 0.05 || t > (a.keep ?? a.t1 + 0.6)) return null; const u = suave((t - a.t0) / (a.t1 - a.t0)), mx = (a.x1 + a.x2) / 2, my = (a.y1 + a.y2) / 2 + 700, L = Math.hypot(a.x2 - a.x1, a.y2 - a.y1) * 1.3, op = a.keep ? 1 - suave((t - a.keep + 0.4) / 0.4) : 1 - suave((t - a.t1 - 0.2) / 0.4);
            return <g key={'a' + k} opacity={op}><path d={`M${a.x1},${a.y1}Q${mx},${my} ${a.x2},${a.y2}`} fill="none" stroke={O} strokeWidth={30} strokeDasharray={`${L * u} ${L * 2}`} strokeLinecap="round" /><path d={`M${a.x1},${a.y1}Q${mx},${my} ${a.x2},${a.y2}`} fill="none" stroke={a.col} strokeWidth={14} strokeDasharray={`${L * u} ${L * 2}`} strokeLinecap="round" />
              {[[a.x1, a.y1], [a.x2, a.y2]].map(([x, y], j) => <circle key={j} cx={x} cy={y} r={34 + 8 * Math.sin(t * 9)} fill="#e4233b" stroke="#fff" strokeWidth={12} opacity={j && u < 0.95 ? 0 : 1} />)}</g>;})}
        </svg>
      </div>
    </div>
    {items.map((i) => i.n)}
    {jets}
    {ARCS.filter((a) => a.n1 && t > a.t0 && t < a.keep).map((a, k) => {const e = back((t - a.t0 - 0.2) / 0.3) * (1 - suave((t - a.keep + 0.3) / 0.3)); return [[a.x1, a.y1, a.n1, '#b3201f'], [a.x2, a.y2, a.n2, '#012169']].map(([x, y, n, col]: any, j) => {const g = pr(x, y, 0); return g && <div key={k + '_' + j} style={{position: 'absolute', left: g.x, top: g.y + (j ? 70 : -80), transform: `translate(-50%,-50%) scale(${e})`, background: '#fff6df', border: `6px solid ${O}`, borderRadius: 16, padding: '6px 22px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 46, color: col, whiteSpace: 'nowrap', boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>{n}</div>;});})}
    {LABELS.filter((l) => t > l.t0 && t < l.t1).map((l, k) => {const g = pr(l.x, l.y, 0); if (!g) return null; const e = back((t - l.t0) / 0.3) * (1 - suave((t - l.t1 + 0.25) / 0.25)); return <div key={'lb' + k} style={{position: 'absolute', left: g.x, top: g.y + 40, transform: `translate(-50%,0) scale(${e})`, background: '#fff6df', border: `5px solid ${O}`, borderRadius: 14, padding: '4px 18px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 36, color: l.col, whiteSpace: 'nowrap', boxShadow: '0 8px 14px rgba(0,0,0,.3)'}}>{l.text}</div>;})}
  </AbsoluteFill>;

  // ---- tunnel
  const tunel = verTunel ? <AbsoluteFill style={ent < 1 && centro ? {clipPath: `circle(${rad}px at ${centro.x}px ${centro.y}px)`} : {WebkitMaskImage: `radial-gradient(circle at ${cx}px ${cy}px, transparent ${radS}px, #000 ${radS + 30}px)`}}><Tunel t={t} v={v} boca={boca} habla={habla} reg={reg} /></AbsoluteFill> : null;
  const livingEl = liv && livT ? <AbsoluteFill style={t < livT.o + DI ? {WebkitMaskImage: `radial-gradient(circle at ${CX}px 600px, #000 ${radS}px, transparent ${radS + 30}px)`} : {}}><LivingRoom t={t} c={liv} o={livT.o} boca={boca} habla={habla} reg={reg} /></AbsoluteFill> : null;

  const cont = chapterAt(t);
  const activeCards = CARDS.filter((cc) => !['sheep', 'moai', 'iceberg', 'guanaco', 'temple', 'camel', 'living'].includes(cc.type) && t >= cc.t0 && t < cc.t1);
  return (
    <AbsoluteFill style={{background: '#1c0f08', overflow: 'hidden'}}>
      {verMapa && !(v && t < v.o && ent >= 1) && mapa}
      {livingEl}
      {tunel}
      {v && sal > 0 && sal < 1 && <AbsoluteFill style={{background: `radial-gradient(circle at ${cx}px ${cy}px, rgba(255,250,220,${0.75 * (1 - sal)}) 0, rgba(255,250,220,0) ${300 + 900 * sal}px)`}} />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, rgba(20,10,0,.38) 100%)'}} />
      {cont && !verTunel && <ScorePanel t={t} cont={cont} />}
      {cont && <SplashStamp t={t} />}
      {activeCards.filter((cc) => cc.type !== 'wipe').map((cc, k) => <Card key={'c' + k} c={cc} t={t} />)}
      {line && line.spk !== 'N' && pos[line.spk] && <Bubble l={line} t={t} x={pos[line.spk].x} y={pos[line.spk].y} R={pos[line.spk].R} />}
      {line && line.spk !== 'N' && !pos[line.spk] && !narrAt(t) && <Caption l={line} t={t} who={line.spk} />}
      {(() => {const nl = narrAt(t); return nl ? <Caption l={nl} t={t} /> : null;})()}
      {activeCards.filter((cc) => cc.type === 'wipe').map((cc, k) => <Card key={'w' + k} c={cc} t={t} />)}
    </AbsoluteFill>
  );
};
export const ThumbC: React.FC = () => {
  const t = 101.2, c = {t1: 200}, o = 100;
  return <AbsoluteFill>
    <AbsoluteFill style={{transform: "scale(1.55)", transformOrigin: "52% 78%"}}><LivingRoom t={t} c={c} o={o} boca={0.8} habla="es" reg={() => {}} /></AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 60%, rgba(0,0,0,0) 45%, rgba(20,10,0,.55) 100%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center'}}>
      <div style={{...T3, fontSize: 130, WebkitTextStroke: `22px ${O}`}}>I DUG THROUGH</div>
      <div style={{marginTop: 12}}><span style={{...T3, fontSize: 130, color: '#ffc21f', WebkitTextStroke: `22px ${O}`}}>THE EARTH…</span></div>
    </div>
    <div style={{position: 'absolute', left: 1220, top: 900, transform: 'rotate(-5deg)', background: '#ffd84a', border: `10px solid ${O}`, borderRadius: 30, padding: '6px 30px', fontFamily: 'Luckiest Guy', fontSize: 72, color: O}}>SPAIN?!</div>
  </AbsoluteFill>;
};
const Globo: React.FC<{R: number}> = ({R}) => <g>
  <circle r={R * 1.03} fill="#3f9ad0" stroke={O} strokeWidth={14} /><clipPath id="gtop"><circle r={R} /></clipPath>
  <g clipPath="url(#gtop)" stroke={O} strokeWidth={8} strokeLinejoin="round"><path d={`M${-R * 0.85},${-R * 0.1}Q${-R * 0.95},${-R * 0.5} ${-R * 0.55},${-R * 0.62}Q${-R * 0.35},${-R * 0.85} ${-R * 0.1},${-R * 0.6}Q${-R * 0.25},${-R * 0.3} ${-R * 0.5},${-R * 0.25}Q${-R * 0.6},${-R * 0.05} ${-R * 0.85},${-R * 0.1}Z`} fill="#69b34c" /><path d={`M${R * 0.15},${-R * 0.8}Q${R * 0.5},${-R * 0.95} ${R * 0.75},${-R * 0.55}Q${R * 0.9},${-R * 0.25} ${R * 0.55},${-R * 0.15}Q${R * 0.3},${-R * 0.35} ${R * 0.15},${-R * 0.8}Z`} fill="#7cc35a" /></g>
  <path d={`M${-R},0A${R},${R} 0 0 0 ${R},0Z`} fill="#6b4426" stroke={O} strokeWidth={12} /><path d={`M${-R * 0.955},0A${R * 0.955},${R * 0.955} 0 0 0 ${R * 0.955},0Z`} fill="#b8461c" /><path d={`M${-R * 0.546},0A${R * 0.546},${R * 0.546} 0 0 0 ${R * 0.546},0Z`} fill="#f39a24" /><path d={`M${-R * 0.19},0A${R * 0.19},${R * 0.19} 0 0 0 ${R * 0.19},0Z`} fill="#ffe27a" />
  <rect x={-R * 0.08} y={-R * 1.04} width={R * 0.16} height={R * 2.08} fill="#1c0f08" stroke={O} strokeWidth={8} />
  {Array.from({length: 18}, (_, k) => <path key={k} transform={`translate(${(rnd(k) - 0.5) * R * 1.6} ${R * (0.08 + rnd(k + 9) * 0.8)}) rotate(${k * 40}) scale(${R * 0.03})`} d={DIRT} fill={k % 2 ? '#ffd65a' : '#e2682a'} stroke={O} strokeWidth={0.12} />)}
</g>;
export const ThumbA: React.FC = () => {
  const t = 1.3;
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 30% 40%, #7fd0ff 0%, #2e7fc4 70%, #164a7a 100%)'}}>
    <svg width={WD} height={HT} style={{position: 'absolute'}}>{Array.from({length: 26}, (_, k) => <circle key={k} cx={rnd(k) * WD} cy={rnd(k + 3) * HT} r={3 + rnd(k + 5) * 5} fill="#fff" opacity={0.5} />)}<g transform="translate(560 560)"><Globo R={430} /></g></svg>
    <Bola t={t} x={560} y={140} R={120} p={'es' as Pais} relleno={fillOf('es')} cara="grito" manos={1.1} agita semilla={1} rot={-12} delante={(rr) => <Accesorios p={'es'} R={rr} t={t} />} />
    <Bola t={t} x={600} y={990} R={100} p={'es' as Pais} relleno={fillOf('nz')} cara="miedo" manos={1.1} agita semilla={2} rot={170} />
    <div style={{position: 'absolute', left: 1010, top: 150, width: 880, textAlign: 'center'}}>
      <div style={{...T3, fontSize: 150, WebkitTextStroke: `22px ${O}`}}>DIG A HOLE</div>
      <div style={{marginTop: 20}}><span style={{...T3, fontSize: 132, color: '#ffc21f', WebkitTextStroke: `22px ${O}`}}>WHERE DO</span></div>
      <div style={{marginTop: 14}}><span style={{...T3, fontSize: 132, color: '#ff8a1f', WebkitTextStroke: `22px ${O}`}}>YOU LAND?</span></div>
    </div>
    <svg width={WD} height={HT} style={{position: 'absolute'}}><path d="M1060,820Q900,900 800,960" fill="none" stroke={O} strokeWidth={40} strokeLinecap="round" /><path d="M1060,820Q900,900 800,960" fill="none" stroke="#ffd84a" strokeWidth={22} strokeLinecap="round" /><path d="M770,985L860,920L835,1000Z" fill="#ffd84a" stroke={O} strokeWidth={10} strokeLinejoin="round" /></svg>
    <div style={{position: 'absolute', left: 1090, top: 770, transform: 'rotate(-4deg)', background: '#fff', border: `10px solid ${O}`, borderRadius: 30, padding: '10px 34px', fontFamily: 'Luckiest Guy', fontSize: 86, color: '#d62f2a'}}>12,742 KM</div>
  </AbsoluteFill>;
};
export const ThumbB: React.FC = () => {
  const t = 2.0;
  return <AbsoluteFill style={{background: '#2f86c9', overflow: 'hidden'}}>
    <Img src={staticFile('region.jpg')} style={{position: 'absolute', left: -640, top: -280, width: MW * 0.72, height: MH * 0.72, maxWidth: 'none', filter: 'saturate(1.2)'}} />
    <svg width={WD} height={HT} style={{position: 'absolute'}}>
      <g transform="translate(470 640)">{boquete(0, 0, 2.2, 7)}</g>
      <g transform="translate(470 330)"><Taladro t={t} R={170} turbo /></g>
      <path d="M470,700Q900,1200 1500,760" fill="none" stroke={O} strokeWidth={34} strokeDasharray="60 40" strokeLinecap="round" /><path d="M470,700Q900,1200 1500,760" fill="none" stroke="#ffd84a" strokeWidth={16} strokeDasharray="60 40" strokeLinecap="round" />
      <g transform="translate(1500 760)">{remolino(0, 0, 2.2, 0.4, 3)}{Array.from({length: 22}, (_, k) => <circle key={k} cx={(rnd(k) - 0.5) * 420} cy={-rnd(k + 2) * 380} r={16 + rnd(k + 5) * 22} fill={k % 3 ? '#bfe6ff' : '#fff'} stroke={O} strokeWidth={5} />)}</g>
    </svg>
    <Bola t={t} x={470} y={180} R={150} p={'es' as Pais} relleno={fillOf('us')} cara="decidido" manos={0.9} agita semilla={1} rot={-6} delante={(rr) => <Accesorios p={'us'} R={rr} t={t} />} />
    <Bola t={t} x={1500} y={640} R={130} p={'es' as Pais} relleno={fillOf('us')} cara="grito" manos={1.15} agita semilla={3} rot={14} delante={(rr) => <Flotador R={rr} c="#3c3b6e" />} />
    <div style={{position: 'absolute', left: 820, top: 40, width: 1080, textAlign: 'center'}}>
      <div style={{...T3, fontSize: 120, WebkitTextStroke: `20px ${O}`}}>EVERY COUNTRY</div>
      <div style={{marginTop: 10}}><span style={{...T3, fontSize: 120, color: '#ffc21f', WebkitTextStroke: `20px ${O}`}}>DIGS A HOLE</span></div>
    </div>
    <div style={{position: 'absolute', left: 1150, top: 900, transform: 'rotate(-5deg)', background: '#ffd84a', border: `10px solid ${O}`, borderRadius: 30, padding: '6px 30px', fontFamily: 'Luckiest Guy', fontSize: 80, color: O}}>NOT CHINA?!</div>
  </AbsoluteFill>;
};

const ThumbText: React.FC<{l1: string; l2: string; l3?: string; x: number; y: number; w: number; size?: number; tag?: string; tx?: number; ty?: number}> = ({l1, l2, l3, x, y, w, size = 128, tag, tx = 0, ty = 0}) => <>
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: 'center', transform: 'rotate(-2deg)'}}>
    <div style={{...T3, fontSize: size, WebkitTextStroke: `22px ${O}`}}>{l1}</div>
    <div style={{marginTop: 10}}><span style={{...T3, fontSize: size * 1.05, color: '#ffc21f', WebkitTextStroke: `22px ${O}`}}>{l2}</span></div>
    {l3 && <div style={{marginTop: 10}}><span style={{...T3, fontSize: size * 1.05, color: '#ff8a1f', WebkitTextStroke: `22px ${O}`}}>{l3}</span></div>}
  </div>
  {tag && <div style={{position: 'absolute', left: tx, top: ty, transform: 'rotate(-5deg)', background: '#ffd84a', border: `10px solid ${O}`, borderRadius: 30, padding: '6px 30px', fontFamily: 'Luckiest Guy', fontSize: 84, color: O, boxShadow: '0 12px 0 rgba(0,0,0,.35)'}}>{tag}</div>}
</>;
const TBG: React.FC<{src: string; pos?: string}> = ({src, pos = 'center'}) => <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: WD, height: HT, objectFit: 'cover', objectPosition: pos}} />;
export const ThumbF1: React.FC = () => <AbsoluteFill><TBG src="props/thumb_a.jpg" /><AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 45%, rgba(10,40,90,.35) 100%)'}} /><ThumbText l1="DIG A HOLE" l2="WHERE DO" l3="YOU LAND?" x={1000} y={120} w={900} tag="12,742 KM" tx={1130} ty={850} /></AbsoluteFill>;
export const ThumbF2: React.FC = () => <AbsoluteFill><TBG src="props/thumb_b.jpg" /><ThumbText l1="EVERY COUNTRY" l2="DIGS A HOLE" x={760} y={40} w={1140} size={118} tag="NOT CHINA?!" tx={1240} ty={880} /></AbsoluteFill>;
export const ThumbF3: React.FC = () => <AbsoluteFill><TBG src="props/thumb_c.jpg" /><AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,10,0,.45) 0%, rgba(0,0,0,0) 35%)'}} /><ThumbText l1="I DUG THROUGH" l2="THE EARTH..." x={0} y={30} w={1920} size={120} tag="WRONG HOUSE?!" tx={90} ty={860} /></AbsoluteFill>;
