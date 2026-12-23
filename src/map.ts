import GJ from './geo.json'; import SH from './shade.json'; import TJ from './T.json';
export const T: any = TJ; export const EV: any = T.ev; const G: any = GJ;
const d = Math.PI / 180, R = 955, RA = 1170, L0 = -98, P0 = 39;
const mil = (p: number) => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * p * d));
const s1 = 29.5 * d, s2 = 45.5 * d, n = (Math.sin(s1) + Math.sin(s2)) / 2, C = Math.cos(s1) ** 2 + 2 * n * Math.sin(s1), r0 = Math.sqrt(C - 2 * n * Math.sin(P0 * d)) / n;
export const W360 = 2 * Math.PI * R;
export const proj = (lon: number, lat: number, u: number): [number, number] => {
  const mx = (lon - L0) * d * R, my = -(mil(lat) - mil(P0)) * R; if (u <= 0) return [mx, my];
  const r = Math.sqrt(Math.max(0, C - 2 * n * Math.sin(lat * d))) / n, th = n * (lon - L0) * d;
  const ax = RA * r * Math.sin(th), ay = -RA * (r0 - r * Math.cos(th)); if (u >= 1) return [ax, ay];
  return [mx + (ax - mx) * u, my + (ay - my) * u];
};
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const eo = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const sm = (u: number) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const back = (u: number) => { u = clamp(u); return 1 + 2.70158 * Math.pow(u - 1, 3) + 1.70158 * Math.pow(u - 1, 2); };
export const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => clamp(Math.min((t - a) / fi, (b - t) / fo));
export const hash = (s: string, k = 0) => { let h = 2166136261 ^ k; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return ((h >>> 0) % 100003) / 100003; };
export type View = number[];
export const camAt = (t: number): View => { if (t >= EV.end) return camK(t); return T.cam[Math.max(0, Math.min(T.cam.length - 1, Math.round(t * 60)))]; };
const l0 = (i: number): number => T.lines[i].t0; export const CHEND = l0(21) - 0.35;
// cámara por tramos tras la muestra: [inicio, vista A, vista B, segundos]
const V = (lo: number, la: number, z: number, u = 1): number[] => { const p = proj(lo, la, u); return [p[0], p[1], z]; };
let KF: [number, number[], number[], number][] | null = null;
const kf = () => KF || (KF = [[EV.end, T.cam[T.cam.length - 1], [T.cam[T.cam.length - 1][0], T.cam[T.cam.length - 1][1], 1.12], 15], [l0(71) - 1, V(-97, 37.2, 1.42), V(-94, 37.2, 1.6), 16], [l0(128) - 1, V(-96.5, 37.2, 1.4), V(-95, 37.2, 1.52), 26], [l0(133) - 1, V(-95, 37.2, 1.52), V(-100, 37, 1.6), 28], [l0(157) - 1, V(-112, 0, 0.345, 0), V(-112, 0, 0.36, 0), 36], [l0(176) - 1, V(-111, 42, 0.86), V(-110, 41.5, 0.95), 32], [l0(191) - 1, V(-112, 0, 0.36, 0), V(-112, 0, 0.375, 0), 13]].map((k: any) => { if (k[1][2] < 0.4) { k[1] = [k[1][0], 260, k[1][2]]; k[2] = [k[2][0], 260, k[2][2]]; } return k; }) as any);
const camK = (t: number): View => { let k = kf()[0]; for (const q of kf()) if (t >= q[0]) k = q; const u = clamp((t - k[0]) / k[3]); const e = u - Math.sin(2 * Math.PI * u) / (2 * Math.PI); return [0, 1, 2].map((i) => k[1][i] + (k[2][i] - k[1][i]) * e); };
export const flat = (t: number) => (t >= l0(157) - 1 && t < l0(176) - 1) || t >= l0(191) - 1;
export const w2s = (v: View, p: number[]): [number, number] => [(p[0] - v[0]) * v[2] + 960, (p[1] - v[1]) * v[2] + 540];
export const morphAt = (t: number) => (t < EV.morph0 || flat(t) ? 0 : t > EV.end ? 1 : sm((t - EV.morph0 - 0.1) / (EV.morph1 - EV.morph0 - 0.2)));
// ------------------------------------------------ reparto
export type Actor = {code: string; name: string; flag: string; col: string; style: string; lp: number[]; lp1?: number[]; R: number};
export const ACT: Record<string, Actor> = {
  USA: {code: 'USA', name: 'United States of America', flag: 'us', col: '#3F74C2', style: 'swagger', lp: [-98, 39.5], lp1: [-111.5, 40], R: 52},
  CAN: {code: 'CAN', name: 'Canada', flag: 'ca', col: '#E0584C', style: 'shrug', lp: [-106, 58], lp1: [-107, 57.5], R: 46},
  MEX: {code: 'MEX', name: 'Mexico', flag: 'mx', col: '#2F9E68', style: 'jump', lp: [-102.3, 23.8], R: 25},
  CHN: {code: 'CHN', name: 'China', flag: 'cn', col: '#E9A83A', style: 'float', lp: [-256, 34], R: 46},
  TWN: {code: 'TWN', name: 'Taiwan', flag: 'tw', col: '#7C6CE0', style: 'tick', lp: [-239.1, 23.6], R: 10},
  JPN: {code: 'JPN', name: 'Japan', flag: 'jp', col: '#EE86AC', style: 'bow', lp: [-221.6, 36.3], R: 13},
  KOR: {code: 'KOR', name: 'South Korea', flag: 'kr', col: '#43B3D3', style: 'bounce', lp: [-232.1, 36.4], R: 12},
  DEU: {code: 'DEU', name: 'Germany', flag: 'de', col: '#B8884E', style: 'tick', lp: [10.2, 51.1], R: 15},
  VNM: {code: 'VNM', name: 'Vietnam', flag: 'vn', col: '#F07A38', style: 'bounce', lp: [-253.8, 15.5], R: 13},
  IND: {code: 'IND', name: 'India', flag: 'in', col: '#F3A048', style: 'wobble', lp: [-281, 22], R: 34},
  BRA: {code: 'BRA', name: 'Brazil', flag: 'br', col: '#55B54B', style: 'samba', lp: [-52, -10], R: 44},
  COL: {code: 'COL', name: 'Colombia', flag: 'co', col: '#EFC142', style: 'groove', lp: [-73, 4], R: 18},
  CHL: {code: 'CHL', name: 'Chile', flag: 'cl', col: '#C2506C', style: 'heavy', lp: [-70, -27], R: 13},
};
const BYNAME: Record<string, string> = {}; for (const k in ACT) BYNAME[ACT[k].name] = k;
export const facePos = (k: string, u: number): number[] => { const a = ACT[k], p = proj(a.lp[0], a.lp[1], u); if (!a.lp1 || u === 0) return p; const q = proj(a.lp1[0], a.lp1[1], u); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; };
export const line = (t: number) => T.lines.find((l: any) => l.sp !== 'N' && t >= l.t0 - 0.05 && t <= l.t1 + 0.08);
const talkAmt = (k: string, t: number) => { let a = 0; for (const l of T.lines) if (l.sp === k) a = Math.max(a, sm(Math.min((t - l.t0 + 0.28) / 0.3, (l.t1 + 0.4 - t) / 0.35))); return a; };
export const mouth = (t: number) => { const l = line(t); if (!l) return 0; const j = Math.floor((t - l.t0) * 60); return j < 0 || j >= l.m.length ? 0 : +l.m[j] / 9; };
export const motion = (style: string, t: number, amp: number, seed: number) => {
  const s = (f: number, ph = 0) => Math.sin(2 * Math.PI * f * t + seed * 6.28 + ph); let dx = 0, dy = 0, rot = 0, sx = 1, sy = 1;
  switch (style) {
    case 'tick': rot = 0.05 * Math.tanh(4 * s(1.4)); dy = -1.5 * Math.abs(s(1.4)); break;
    case 'float': dy = 4 * s(0.45); rot = 0.035 * s(0.3, 1); break;
    case 'wobble': rot = 0.13 * s(2.1); dx = 2.5 * s(2.1, 0.5); break;
    case 'jump': dy = -10 * Math.abs(s(1.7)); sy = 1 + 0.07 * s(3.4); sx = 2 - sy; break;
    case 'heavy': rot = 0.045 * s(0.5); dy = 2.5 * s(0.5, 1.4); break;
    case 'bounce': dy = -6 * Math.abs(s(2.3)); rot = 0.03 * s(1.15); break;
    case 'bow': rot = 0.12 * Math.max(0, s(0.7)); dy = 5 * Math.max(0, s(0.7)); break;
    case 'shrug': sy = 1 + 0.06 * Math.max(0, s(1.1)); dy = -5 * Math.max(0, s(1.1)); rot = 0.05 * s(0.55); break;
    case 'groove': dx = 4.5 * s(1.05); rot = 0.06 * s(2.1); dy = -2 * Math.abs(s(2.1)); break;
    case 'samba': dy = -5 * Math.abs(s(2.6)); dx = 3.5 * s(1.3); rot = 0.06 * s(1.3, 0.7); break;
    case 'swagger': dx = 6 * s(0.85); rot = 0.08 * s(0.85, 0.3); dy = -2 * Math.abs(s(1.7)); break;
  }
  return {dx: dx * amp, dy: dy * amp, rot: rot * amp, sx: 1 + (sx - 1) * amp, sy: 1 + (sy - 1) * amp};
};
// ------------------------------------------------ geometría
type F = {name: string; rings: number[][]; a: number; k?: string};
const WORLD: F[] = G.world.map((f: any) => ({...f, k: BYNAME[f.name]})), ST: F[] = G.states;
const LAKES: F = {name: 'lakes', rings: G.lakes, a: 0};
const mk = (f: F, u: number, open = false) => { const p = new Path2D(); for (const r of f.rings) { let pen = false; for (let i = 0; i < r.length; i += 2) {
  const seam = open && i > 1 && Math.abs(((r[i] % 360) + 360) % 360 - 180) < 0.02 && Math.abs(((r[i - 2] % 360) + 360) % 360 - 180) < 0.02;
  const [x, y] = proj(r[i], r[i + 1], u); if (!pen || seam) p.moveTo(x, y); else p.lineTo(x, y); pen = true; } if (!open) p.closePath(); } return p; };
type Set = {w: Path2D[]; wo: Path2D[]; s: Path2D[]; l: Path2D; all: Path2D; ss: Path2D; pl: Path2D};
const cache: Record<string, Set> = {};
const setFor = (u: number): Set => { const key = u <= 0 ? '0' : u >= 1 ? '1' : 'x' + u; if (cache[key]) return cache[key]; const o = {w: WORLD.map((f) => mk(f, u)), wo: WORLD.map((f) => (f.name === 'Russia' || f.name === 'Fiji' ? mk(f, u, true) : mk(f, u))), s: ST.map((f) => mk(f, u)), l: mk(LAKES, u)} as any; o.all = new Path2D(); o.ss = new Path2D(); o.pl = new Path2D(); o.wo.forEach((p: Path2D, i: number) => { o.all.addPath(p); if (!WORLD[i].k) o.pl.addPath(p); }); o.s.forEach((p: Path2D) => { o.all.addPath(p); o.ss.addPath(p); }); for (const k in cache) if (k[0] === 'x') delete cache[k]; cache[key] = o; return o; };
const BLUES = ['#3F74C2', '#4C82CF', '#5B90DA', '#3768B2', '#6A9CE2']; const LANDC = ['#E7DCC2', '#E2D5B8', '#EBE1CB', '#DDCFB0'];
export const imgs: Record<string, HTMLImageElement> = {};
export {ICONS} from './icons'; import {ICONS as _I} from './icons';
// ------------------------------------------------ rutas comerciales
type Route = {p: number[][]; kind: 'ship' | 'truck' | 'train' | 'plane'; n: number; v: number; ic: string[]; from: string; mapU?: number; toff: number; pts?: number[][]};
const LA = [-118.6, 33.5], SEA = [-125, 48.2], NYC = [-73.6, 40.3], HOU = [-94.6, 29], SAV = [-80.6, 31.8], NOLA = [-89.3, 28.8], BAL = [-75, 36.8];
const r = (from: string, kind: Route['kind'], k: number, ic: string[], ...p: number[][]): Route => ({from, kind, n: k, v: kind === 'plane' ? 0.13 : kind === 'ship' ? 0.055 : 0.11, ic, p, toff: 0});
export const ROUTES: Route[] = [
  r('CHN', 'ship', 6, ['laptop', 'teddy-bear', 'magnet'], [-238, 30.8], [-224, 32.8], [-200, 42], [-165, 45.5], [-138, 40], LA),
  r('CHN', 'ship', 5, ['television', 'mobile-phone'], [-245.5, 21.8], [-236, 20.4], [-205, 32], [-170, 38.5], [-140, 36], LA),
  r('CHN', 'ship', 4, ['t-shirt', 'package'], [-239.5, 35.4], [-231, 33.1], [-214, 41], [-180, 50], [-150, 51.5], SEA),
  r('TWN', 'plane', 3, ['floppy-disk'], [-239, 24], [-205, 40], [-160, 50], [-121.8, 37.4]),
  r('TWN', 'ship', 3, ['floppy-disk'], [-238, 24.6], [-205, 29], [-160, 34], LA),
  r('JPN', 'ship', 4, ['automobile'], [-219.5, 35], [-195, 41], [-160, 43], LA),
  r('KOR', 'ship', 3, ['automobile', 'high-voltage'], [-230.6, 35], [-222, 40.5], [-190, 47], [-150, 48.5], SEA),
  r('VNM', 'ship', 4, ['running-shoe', 't-shirt'], [-252.6, 10.2], [-243, 18.4], [-215, 24], [-160, 30], LA),
  r('IND', 'ship', 3, ['pill'], [-287.5, 18.5], [-282, 5], [-262, 6], [-256.6, 1.4], [-250, 9], [-240, 19.6], [-190, 28], LA),
  r('DEU', 'ship', 4, ['automobile', 'pill'], [8, 54.2], [2.8, 52], [-5, 49], [-30, 48], [-55, 43], NYC),
  r('DEU', 'ship', 3, ['automobile'], [4, 52.4], [-4.6, 48.9], [-30, 43], [-60, 36.5], BAL),
  r('DEU', 'plane', 3, ['pill'], [8.6, 50], [-20, 57], [-50, 54], [-74, 41]),
  r('IND', 'plane', 2, ['pill'], [72, 19], [40, 45], [0, 58], [-40, 57], [-74, 41]),
  r('BRA', 'ship', 4, ['hot-beverage'], [-45.8, -24.5], [-36, -18], [-33, -6], [-50, 12], [-65, 25], SAV),
  r('BRA', 'ship', 3, ['hot-beverage'], [-34, -8], [-45, 6], [-62, 14.4], [-75, 18.8], [-86, 24], NOLA),
  r('COL', 'ship', 3, ['hot-beverage', 'banana'], [-75.6, 10.8], [-79, 16.5], [-85.6, 21.8], [-90, 26], HOU),
  r('CHL', 'ship', 3, ['high-voltage'], [-72, -33], [-77, -18], [-83.5, -3], [-94, 11], [-110, 22], LA),
  r('CHL', 'ship', 2, ['grapes'].map(() => 'package'), [-71.6, -23.6], [-79, -12], [-81.5, 4], [-79.6, 9], [-76, 18], [-73, 26], NYC),
  r('MEX', 'truck', 4, ['avocado', 'tomato'], [-101, 20.4], [-100.4, 25], [-99, 28.5], [-97.4, 32]),
  r('MEX', 'truck', 3, ['bell-pepper', 'automobile'], [-107, 24.6], [-110.6, 29.4], [-112, 33]),
  r('MEX', 'train', 2, ['automobile'], [-99.4, 19.6], [-99.6, 24], [-96.6, 30.6], [-92, 38]),
  r('CAN', 'train', 3, ['seedling', 'oil-drum'], [-107, 52], [-101, 49], [-95, 44.5], [-89, 41.6]),
  r('CAN', 'truck', 3, ['automobile', 'package'], [-79.6, 44], [-83, 42.2], [-86, 40]),
  r('CAN', 'truck', 2, ['package'], [-123, 50], [-121.6, 45], [-121, 39]),
];
const spline = (p: number[][], m = 90) => { const o: number[][] = []; const N = p.length - 1; for (let i = 0; i <= m; i++) { const x = (i / m) * N, j = Math.min(N - 1, Math.floor(x)), u = x - j; const a = p[Math.max(0, j - 1)], b = p[j], c = p[j + 1], e = p[Math.min(N, j + 2)]; o.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * u * u * u))); } return o; };
for (const q of ROUTES) { q.pts = spline(q.p); const a = proj(q.p[0][0], q.p[0][1], 0); q.toff = EV.off + 0.12 + 0.9 * clamp(Math.hypot(a[0], a[1]) / 3200); }
export const at = (P: number[][], s: number) => { let L = 0; const D = [0]; for (let i = 1; i < P.length; i++) { L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); D.push(L); } const x = clamp(s) * L; let i = 1; while (i < P.length - 1 && D[i] < x) i++; const u = clamp((x - D[i - 1]) / (D[i] - D[i - 1] || 1)); const a = P[i - 1], b = P[i]; return {x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, h: Math.atan2(b[1] - a[1], b[0] - a[0])}; };
// distancia recorrida con frenada y media vuelta
const travel = (t: number, off: number) => { if (t < off) return t; const x = t - off; const brake = 0.9; let s = off + (x < brake ? x - (x * x) / (2 * brake) : brake / 2); if (x > 1.7) { const y = x - 1.7; s -= 0.75 * (y < 0.8 ? (y * y) / 1.6 : y - 0.4); } return s; };
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, q: number) => { c.beginPath(); (c as any).roundRect(x, y, w, h, q); };
const BOX = ['#E4572E', '#F3A712', '#29A19C', '#5B8DEF', '#A05CC9', '#EDEDED'];
const gmix = (h: string, u: number) => { if (u <= 0) return h; const n6 = parseInt(h.slice(1), 16), R6 = n6 >> 16, G6 = (n6 >> 8) & 255, B6 = n6 & 255, y = 0.3 * R6 + 0.55 * G6 + 0.12 * B6; const f = (q: number) => Math.round((q + (y * 0.85 - q) * u)); return `rgb(${f(R6)},${f(G6)},${f(B6)})`; };
export const vehicle = (c: CanvasRenderingContext2D, kind: string, x: number, y: number, h: number, s: number, t: number, seed: number, grey = 0) => {
  c.save(); c.translate(x, y); const fl = Math.cos(h) < 0 ? -1 : 1; c.lineWidth = 1.6; c.strokeStyle = '#132033'; c.lineJoin = 'round'; const K = (h6: string) => gmix(h6, grey * 0.72);
  if (kind === 'ship') { c.scale(s * fl, s); c.rotate(0.05 * Math.sin(t * 2.2 + seed * 9)); c.translate(0, Math.sin(t * 2.7 + seed * 7) * 0.8);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-3, 8, 21, 3, 0, 0, 7); c.fill();
    for (let i = 0; i < 4; i++) for (let j = 0; j < (i === 0 ? 2 : 3); j++) { c.fillStyle = K(BOX[Math.floor(hash('b' + i + j, Math.floor(seed * 999)) * 6)]); c.fillRect(-9 + i * 6, -3 - j * 4.4, 5.6, 4.2); c.strokeRect(-9 + i * 6, -3 - j * 4.4, 5.6, 4.2); }
    c.fillStyle = K('#F6F7F9'); c.fillRect(-16, -11, 6, 12); c.strokeRect(-16, -11, 6, 12); c.fillStyle = K('#7EC8E8'); c.fillRect(-14.6, -9, 3.4, 2.4);
    c.fillStyle = K('#B73A3A'); c.beginPath(); c.moveTo(-19, 1); c.lineTo(21, 1); c.lineTo(16, 8); c.lineTo(-17, 8); c.closePath(); c.fill(); c.stroke();
  } else if (kind === 'plane') { c.rotate(h); c.scale(s * 0.95, s * 0.95); c.fillStyle = 'rgba(0,20,40,0.2)'; c.beginPath(); c.ellipse(-3, 13, 16, 3, 0, 0, 7); c.fill(); c.fillStyle = K('#F8FAFD');
    c.beginPath(); c.moveTo(2, 0); c.lineTo(-7, -17); c.lineTo(-11, -17); c.lineTo(-6, 0); c.lineTo(-11, 17); c.lineTo(-7, 17); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-13, 0); c.lineTo(-18, -6); c.lineTo(-20, -6); c.lineTo(-18, 0); c.lineTo(-20, 6); c.lineTo(-18, 6); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(-1, 0, 18, 3.6, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = K('#5B8DEF'); c.fillRect(11, -1.6, 3, 3.2);
  } else { const w = kind === 'train' ? 3 : 1; c.scale(s * fl, s); c.translate(0, -Math.abs(Math.sin(t * 9 + seed * 5)) * 0.7);
    for (let i = 0; i < w; i++) { c.fillStyle = K(kind === 'train' ? ['#6B4A34', '#D9893B', '#6B4A34'][i] : BOX[Math.floor(seed * 5)]); rr(c, -14 - i * 21, -8, 19, 12, 2); c.fill(); c.stroke(); }
    c.fillStyle = K(kind === 'train' ? '#2F7D5B' : '#F4F6FA'); rr(c, 6, -5, 10, 9, 2.4); c.fill(); c.stroke(); c.fillStyle = K('#7EC8E8'); c.fillRect(11, -3.4, 3.6, 3.4);
    c.fillStyle = K('#132033'); for (const q of kind === 'train' ? [-52, -40, -31, -19, -10, 2, 12] : [-10, -3, 11]) { c.beginPath(); c.arc(q, 5, 2.5, 0, 7); c.fill(); } }
  c.restore();
};
const bubbleIcon = (c: CanvasRenderingContext2D, ic: string, x: number, y: number, s: number, a = 1) => { const im = imgs[ic]; if (!im) return; c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x, y, 14 * s, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#132033'; c.stroke(); c.drawImage(im, x - 9.5 * s, y - 9.5 * s, 19 * s, 19 * s); c.restore(); };
export const drawFace = (c: CanvasRenderingContext2D, R0: number, o: {look: number[]; blink: number; m: number; brow: number; worry: number}) => {
  const er = R0 * 0.34, ex = R0 * 0.41, ey = -R0 * 0.1; c.strokeStyle = '#1b1f2a'; const lw = Math.max(1.4, R0 * 0.075);
  for (const q of [-1, 1]) { const x = q * ex; c.lineWidth = lw; c.beginPath(); c.ellipse(x, ey, er, Math.max(er * 1.14 * (1 - 0.92 * o.blink), er * 0.08), 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke();
    if (o.blink < 0.6) { const px = x + o.look[0] * er * 0.38, py = ey + o.look[1] * er * 0.38; c.beginPath(); c.arc(px, py, er * (0.52 - 0.14 * o.worry), 0, 7); c.fillStyle = '#1b1f2a'; c.fill(); c.beginPath(); c.arc(px - er * 0.18, py - er * 0.2, er * 0.17, 0, 7); c.fillStyle = '#fff'; c.fill(); }
    const by = ey - er * 1.5 - o.worry * er * 0.3, tl = (o.worry - o.brow) * er * 0.38 * q; c.lineCap = 'round'; c.lineWidth = lw * 1.25; c.beginPath(); c.moveTo(x - er * 0.75, by - tl); c.lineTo(x + er * 0.75, by + tl); c.stroke(); }
  const my = R0 * 0.44; c.lineWidth = lw;
  if (o.m > 0.08) { const w = R0 * (0.23 + 0.07 * o.m), h = R0 * (0.06 + 0.26 * o.m); c.beginPath(); c.ellipse(0, my, w, h, 0, 0, 7); c.fillStyle = '#5a1420'; c.fill(); c.stroke(); c.save(); c.clip(); c.beginPath(); c.ellipse(0, my + h * 0.75, w * 0.7, h * 0.55, 0, 0, 7); c.fillStyle = '#ff6f7d'; c.fill(); c.restore(); }
  else if (o.worry > 0.4) { c.beginPath(); c.arc(0, my + R0 * 0.14, R0 * 0.16, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke(); } else { c.beginPath(); c.arc(0, my - R0 * 0.12, R0 * 0.22, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
};
// ------------------------------------------------ capítulo Canadá
const PIPES = [[[-113.4, 53.4], [-104.6, 50.4], [-97, 48.9], [-92.1, 46.6], [-88.6, 43], [-87.5, 41.6]], [[-111.3, 52.6], [-107, 49.4], [-100, 44], [-97, 40.2], [-96.8, 36], [-95.4, 30]], [[-111.3, 52.6], [-110, 49], [-108.6, 45.8], [-106.3, 42.9], [-104.8, 41.2]], [[-92.1, 46.6], [-85.6, 45.8], [-83.6, 43.4], [-83.2, 42.2]], [[-97, 40.2], [-92.4, 39.4], [-90.1, 38.7]]].map((p) => spline(p, 60));
const REF: [string, number, number][] = [['Whiting', -87.5, 41.6], ['St. Paul', -93.1, 44.85], ['Wood River', -90.1, 38.7], ['Detroit', -83.2, 42.2], ['El Dorado', -96.8, 37.6], ['Billings', -108.6, 45.8]];
const LIGHT = [[[-102, 31.8], [-99, 34], [-96.9, 36.4], [-92.6, 38.6], [-90.4, 38.9]], [[-102, 31.8], [-100, 35.6], [-97.4, 38.2], [-94.6, 42], [-93.2, 44.4]], [[-103, 47.8], [-98, 47], [-94, 45.4]]].map((p) => spline(p, 60));
const TRAIN = spline([[-106.6, 52.1], [-102, 50.4], [-97.6, 48.4], [-95.6, 45], [-94.2, 42.4]], 60);
export const refLevel = (t: number) => { const a = 1 - 0.72 * sm((t - EV.drain) / (EV.canadian + 0.5 - EV.drain)); return a + 0.16 * sm((t - EV.north) / 1.2); };
const pump = (c: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, a: number) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.strokeStyle = '#132033'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, 12); c.lineTo(0, -6); c.lineTo(8, 12); c.stroke(); c.save(); c.translate(0, -6); c.rotate(0.32 * Math.sin(t * 6)); c.beginPath(); c.moveTo(-15, 0); c.lineTo(15, 0); c.stroke(); c.fillStyle = '#F3A712'; c.beginPath(); c.arc(15, 2, 5, 0, 7); c.fill(); c.lineWidth = 2; c.stroke(); c.restore(); c.restore(); };
const poly = (c: CanvasRenderingContext2D, P: number[][], a = 0, b = 1) => { const N = P.length - 1; const i0 = Math.floor(a * N), i1 = Math.ceil(b * N); c.beginPath(); for (let i = i0; i <= i1; i++) { if (i === i0) c.moveTo(P[i][0], P[i][1]); else c.lineTo(P[i][0], P[i][1]); } };
// ------------------------------------------------ dibujo
export const shades: {m?: HTMLImageElement; a?: HTMLImageElement} = {};
export const drawMap = (c: CanvasRenderingContext2D, t: number) => {
  const v = camAt(t), z = v[2], u = morphAt(t); const P = setFor(u); const dark = sm((t - EV.off) / 0.5) * (1 - sm((t - EV.morph0) / 1.5)) * 0.32;
  c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createRadialGradient(960, 470, 100, 960, 540, 1250); g.addColorStop(0, '#1A7C9C'); g.addColorStop(0.55, '#115877'); g.addColorStop(1, '#0A3A55'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
  const world = (k = 0) => c.setTransform(z, 0, 0, z, 960 - (v[0] - k * W360) * z, 540 - v[1] * z);
  const tiles = u > 0 ? [0] : [-1, 0, 1].filter((k) => { const a = (-3370 + k * W360 - v[0]) * z + 960, b = (2640 + k * W360 - v[0]) * z + 960; return b > 0 && a < 1920; });
  c.lineJoin = 'round';
  // olas
  c.lineWidth = 2; for (let i = 0; i < 46; i++) { const wx = ((hash('w' + i) * 2100 + t * 9 * (0.5 + hash('q' + i))) % 2100) - 90, wy = hash('y' + i) * 1080, a = 0.05 + 0.07 * Math.sin(t * 1.3 + i); if (a <= 0) continue; c.setTransform(1, 0, 0, 1, 0, 0); c.strokeStyle = `rgba(190,235,250,${a})`; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 9, wy - 7, wx + 18, wy); c.quadraticCurveTo(wx + 27, wy - 7, wx + 36, wy); c.stroke(); }
  for (const k of tiles) {
    world(k); c.strokeStyle = 'rgba(130,220,240,0.14)'; c.lineWidth = 15 / z; c.stroke(P.all); c.strokeStyle = 'rgba(160,235,250,0.22)'; c.lineWidth = 6 / z; c.stroke(P.all);
    c.save(); c.translate(0, 4 / z); c.fillStyle = 'rgba(3,22,38,0.45)'; c.fill(P.all); c.restore();
    WORLD.forEach((f, i) => { c.fillStyle = f.k ? ACT[f.k].col : LANDC[Math.floor(hash(f.name) * 4)]; c.fill(P.w[i]); if (f.k) { c.strokeStyle = ACT[f.k].col; c.lineWidth = 1.2 / z; c.stroke(P.wo[i]); } }); c.strokeStyle = 'rgba(110,92,64,0.55)'; c.lineWidth = 1 / z; c.stroke(P.pl);
    ST.forEach((f, i) => { c.fillStyle = BLUES[Math.floor(hash(f.name, 3) * 5)]; c.fill(P.s[i]); });
    c.strokeStyle = 'rgba(235,244,255,0.62)'; c.lineWidth = Math.min(1.5, 0.6 + z * 0.8) / z; c.stroke(P.ss);
    c.fillStyle = '#2387A8'; c.fill(P.l); c.strokeStyle = 'rgba(10,50,80,0.5)'; c.lineWidth = 1 / z; c.stroke(P.l);
  }
  c.globalCompositeOperation = 'soft-light'; c.imageSmoothingQuality = 'medium';
  if (shades.m && u < 1) { const m = (SH as any).m; for (const k of tiles) { world(k); c.globalAlpha = 0.62 * (1 - u); c.drawImage(shades.m, m[0], m[1], m[2], m[3]); } }
  if (shades.a && u > 0) { const m = (SH as any).a; world(); c.globalAlpha = 0.62 * u; c.drawImage(shades.a, m[0], m[1], m[2], m[3]); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  // contorno blanco de los países que hablan
  world(); WORLD.forEach((f, i) => { if (!f.k) return; const a = 0.55 + 0.45 * talkAmt(f.k, t); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = (1.6 + 1.6 * talkAmt(f.k, t)) / z; c.stroke(P.wo[i]); if (f.k === 'IND' || f.k === 'CHN' ) { /* visibles en la tira */ } });
  if (dark > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(6,18,38,${dark})`; c.fillRect(0, 0, 1920, 1080); }
  const S = (p: number[]) => { const q = proj(p[0], p[1], u); return w2s(v, q); };
  c.setTransform(1, 0, 0, 1, 0, 0);
  // rutas
  const rv = 1 - sm((t - EV.quad0) / 0.4); // tras la regla ya no quedan rutas
  if (rv > 0) for (let i = 0; i < ROUTES.length; i++) { const q = ROUTES[i]; const L = q.pts!.map(S); const gone = sm((t - q.toff) / 0.9); const land = q.kind === 'truck' || q.kind === 'train'; const born = eo((t + 0.6 - i * 0.05) / 0.9);
    c.lineCap = 'round'; const col = q.kind === 'plane' ? '255,255,255' : land ? '255,214,90' : '140,240,255';
    if (gone < 1) { c.strokeStyle = `rgba(${col},${0.16 * born})`; c.lineWidth = 9; poly(c, L, gone, 1); c.stroke(); c.strokeStyle = `rgba(${col},${0.8 * born})`; c.lineWidth = q.kind === 'plane' ? 2 : 3; c.setLineDash(q.kind === 'plane' ? [3, 9] : [13, 10]); c.lineDashOffset = -t * 60; poly(c, L, gone, 1); c.stroke(); c.setLineDash([]); }
    if (gone > 0) { c.strokeStyle = `rgba(190,200,215,${0.28 * rv})`; c.lineWidth = 2; c.setLineDash([4, 9]); poly(c, L, 0, gone); c.stroke(); c.setLineDash([]); } }
  if (rv > 0) for (let i = 0; i < ROUTES.length; i++) { const q = ROUTES[i]; const L = q.pts!.map(S); const x = t - q.toff;
    for (let j = 0; j < q.n; j++) { const seed = hash('v' + i + '_' + j); const ph = (j + 0.35 * seed) / q.n; const s0 = ph + q.v * travel(t, q.toff); const s = ((s0 % 1) + 1) % 1; const m = at(L, s); const e = clamp(Math.min(s, 1 - s) / 0.05); const a = e * eo((t + 0.8 - i * 0.05) / 0.6) * rv * (1 - 0.55 * sm((x - 6) / 3)); if (a <= 0.01) continue;
      const turn = x > 1.35; c.globalAlpha = a; const land = q.kind === 'truck' || q.kind === 'train'; const sc = (land ? 0.72 : q.kind === 'plane' ? 0.95 : 0.98);
      vehicle(c, q.kind, m.x, m.y, m.h + (turn ? Math.PI : 0), sc, t, seed, sm(x / 0.8));
      if (j % 2 === 0 && !land && x < 1.1) bubbleIcon(c, q.ic[(j / 2) % q.ic.length | 0], m.x, m.y - 31, 0.95, 1 - sm(x / 0.8));
      if (x > 0.5 && x < 2.6 && j % 2 === 0 && q.kind === 'ship') { c.font = '30px Lilita'; c.textAlign = 'center'; c.fillStyle = '#FFD23F'; c.strokeStyle = '#132033'; c.lineWidth = 6; const by = m.y - 24 - 8 * eo((x - 0.5) / 0.3); c.strokeText(j % 4 === 0 ? '!' : '?', m.x, by); c.fillText(j % 4 === 0 ? '!' : '?', m.x, by); }
      c.globalAlpha = 1; } }
  // capítulo Canadá
  const ch0 = sm((t - EV.morph1 + 0.5) / 0.6);
  const po = sm((t - EV.potash + 0.9) / 0.6); const ch = ch0 * (1 - 0.62 * po); if (ch0 > 0 && t > EV.morph0 && t < CHEND + 1) { c.globalAlpha = ch; const lv = 1 - sm((t - EV.drain) / 2.6); const k = Math.max(0.9, z * 0.95); c.lineCap = 'round';
    PIPES.forEach((p, i) => { const L = p.map(S); c.strokeStyle = '#132033'; c.lineWidth = 13 * k; poly(c, L); c.stroke(); c.strokeStyle = '#8E9AAB'; c.lineWidth = 9 * k; poly(c, L); c.stroke(); const from = 1 - lv; if (from < 1) { c.strokeStyle = '#2A1B12'; c.lineWidth = 7 * k; poly(c, L, from, 1); c.stroke(); c.strokeStyle = '#FF9B3D'; c.lineWidth = 3 * k; c.setLineDash([10 * k, 15 * k]); c.lineDashOffset = -t * 95; poly(c, L, from, 1); c.stroke(); c.setLineDash([]); } });
    const lt = sm((t - EV.texas) / 0.5);
    if (lt > 0) { LIGHT.forEach((p, i) => { const L = p.map(S); const e = sm((t - EV.texas - 0.25 - 0.2 * i) / 1.3); if (e <= 0) return; c.strokeStyle = 'rgba(19,32,51,0.85)'; c.lineWidth = 9 * k; poly(c, L, 0, e); c.stroke(); c.strokeStyle = '#FFE27A'; c.lineWidth = 5 * k; c.setLineDash([14 * k, 11 * k]); c.lineDashOffset = -t * 110; poly(c, L, 0, e); c.stroke(); c.setLineDash([]); const h = at(L, e); c.save(); c.translate(h.x, h.y); c.rotate(h.h); c.fillStyle = '#FFE27A'; c.strokeStyle = '#132033'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(13 * k, 0); c.lineTo(-7 * k, -9 * k); c.lineTo(-7 * k, 9 * k); c.closePath(); c.fill(); c.stroke(); c.restore(); });
      [[-103.4, 32.2], [-100.4, 30.9], [-97.8, 29.6], [-103.6, 47.4]].forEach((q, i) => { const [x, y] = S(q); pump(c, x, y, k * 1.35 * back((t - EV.texas - 0.1 * i) / 0.35), t + i * 0.4, lt); }); }
    // refinerías con indicador
    REF.forEach(([nm, lo, la], i) => { const [x, y] = S([lo, la]); const p = back((t - EV.crude - 0.5 - 0.09 * i) / 0.4); if (p <= 0) return; const f = clamp(refLevel(t) + 0.02 * Math.sin(t * 5 + i)); const R1 = 21 * k; const low = f < 0.6; const sh = low ? Math.sin(t * 26 + i) * 1.4 : 0; c.save(); c.translate(x + sh, y); c.scale(p, p); c.beginPath(); c.arc(0, 0, R1 + 4, 0, 7); c.fillStyle = '#132033'; c.fill(); c.lineWidth = 6 * k; c.lineCap = 'butt'; c.strokeStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.arc(0, 0, R1 - 1, 0, 7); c.stroke(); c.strokeStyle = low ? '#FF5A4D' : '#5FE08A'; c.beginPath(); c.arc(0, 0, R1 - 1, -Math.PI / 2, -Math.PI / 2 + f * 2 * Math.PI); c.stroke();
      const w = t > EV.refit && imgs.wrench; if (w) { c.rotate(0.5 * Math.sin(t * 7 + i)); c.drawImage(imgs.wrench, -10 * k, -10 * k, 20 * k, 20 * k); } else { c.fillStyle = '#E9EEF5'; c.fillRect(-9 * k, -2 * k, 18 * k, 9 * k); c.fillRect(-7 * k, -11 * k, 4 * k, 10 * k); c.fillRect(2 * k, -8 * k, 4 * k, 7 * k); if (!low) { c.fillStyle = 'rgba(255,255,255,0.65)'; for (let q = 0; q < 3; q++) { const e = (t * 0.8 + q / 3 + i * 0.2) % 1; c.beginPath(); c.arc(-5 * k + e * 7, -12 * k - e * 13 * k, (2 + 3 * e) * k, 0, 7); c.globalAlpha = ch * (1 - e) * 0.7; c.fill(); } c.globalAlpha = ch; } } c.restore(); });
    // tren de potasa
    if (t > EV.potash - 0.9) { const L = TRAIN.map(S); const a = sm((t - EV.potash + 0.9) / 0.4); c.globalAlpha = a; const k1 = k; { const k = k1 * 1.45; c.strokeStyle = '#132033'; c.lineWidth = 8 * k; poly(c, L); c.stroke(); c.strokeStyle = '#F0E3CC'; c.lineWidth = 3; c.setLineDash([3, 8]); poly(c, L); c.stroke(); c.setLineDash([]); const s = 0.13 + 0.26 * sm((t - EV.potash + 0.6) / 1.5); for (let i = 5; i >= 0; i--) { const m = at(L, s - i * 0.071); c.save(); c.translate(m.x, m.y - 6); let h = m.h; if (Math.cos(h) < 0) h += Math.PI; c.rotate(h * 0.8); c.fillStyle = i === 0 ? '#2F7D5B' : '#D66A8C'; c.strokeStyle = '#132033'; c.lineWidth = 2.4; rr(c, -13 * k, -10 * k, 25 * k, 17 * k, 4); c.fill(); c.stroke(); if (i) { c.fillStyle = '#F7B7C8'; c.beginPath(); c.arc(-1, -10 * k, 8 * k, Math.PI, 0); c.fill(); c.stroke(); } else { c.fillStyle = '#FFE27A'; c.fillRect(6 * k, -6 * k, 5 * k, 5 * k); } c.fillStyle = '#132033'; for (const q of [-7, 6]) { c.beginPath(); c.arc(q * k, 8 * k, 3.4 * k, 0, 7); c.fill(); } c.restore(); }
      const [bx, by] = S([-97.2, 48.6]); c.save(); c.translate(bx - 26, by + 24); c.fillStyle = '#132033'; c.fillRect(-6, -34, 12, 40); c.translate(0, -30); c.rotate(-1.35 + 1.05 * back((t - EV.potash - 0.1) / 0.5)); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#E2483D'; c.fillRect(i * 17, -6, 17, 12); } c.lineWidth = 3; c.strokeStyle = '#132033'; c.strokeRect(0, -6, 102, 12); c.restore(); } }
    c.globalAlpha = 1; }
  // caras
  const sp = line(t); const sPos = sp ? w2s(v, facePos(sp.sp, u)) : null; const mo = mouth(t);
  for (const k of Object.keys(ACT)) { const a = ACT[k]; const [x0, y0] = w2s(v, facePos(k, u)); const sc = 0.8 + 0.2 * clamp((z - 0.3) / 0.7); const ta = talkAmt(k, t); let R1 = a.R * sc * 1.0; R1 = Math.max(R1, 11); R1 += (Math.max(R1, 46) - R1) * ta; if (x0 < -90 || x0 > 2010 || y0 < -90 || y0 > 1170) continue; if (u > 0.5 && ['BRA', 'COL', 'CHL', 'DEU'].includes(k)) continue;
    const seed = hash(k); const mv = motion(a.style, t, 0.4 + 0.6 * ta, seed); const per = 2.6 + 2.4 * seed, ph = (t + seed * 7) % per; const blink = k === 'USA' && t > l0(194) ? 0.62 + 0.3 * Math.sin(t * 1.5) : ph < 0.13 ? Math.sin((ph / 0.13) * Math.PI) : 0;
    let look = [Math.sin(t * 0.7 + seed * 9) * 0.5, Math.sin(t * 0.5 + seed * 5) * 0.3]; if (sPos && sp.sp !== k) { const dx = sPos[0] - x0, dy = sPos[1] - y0, q = Math.hypot(dx, dy) || 1; look = [dx / q, dy / q]; }
    const worry = t > CHEND + 1 ? (k === 'USA' && t > l0(157) && t < l0(176) ? 0.7 : 0.1) : k === 'USA' ? sm((t - EV.canadian) / 0.4) * (1 - 0.5 * ta) : sm((t - EV.off - 0.5) / 0.4) * (1 - 0.6 * sm((t - EV.morph0) / 1)) * (k === 'CAN' ? 0.6 : 1); const jolt = Math.exp(-6 * Math.max(0, t - EV.off - 0.35)) * (t > EV.off + 0.35 ? Math.sin((t - EV.off) * 40) * 7 : 0);
    c.save(); c.translate(x0 + mv.dx * (0.4 + 0.6 * ta), y0 + mv.dy - 8 * ta + jolt); c.rotate(mv.rot); c.scale(mv.sx, mv.sy); if (ta > 0.01) { c.shadowColor = 'rgba(0,15,30,0.35)'; c.shadowBlur = 14 * ta; } drawFace(c, R1, {look, blink, m: sp && sp.sp === k ? mo : 0, brow: k === 'USA' ? 0.5 : 0, worry}); c.restore(); }
};
