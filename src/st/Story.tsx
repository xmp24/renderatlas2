// Motor genérico de Shorts-historia (99_shorts): mapa inclinado + bolas + HUD + subtítulos, todo desde un JSON.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Bola} from '../demos/comun';
import {Cara} from '../Ball';
import {Accesorios} from '../Accesorios';
import {Pais} from '../flags';
import {circ, estre} from '../shorts/CabeGen';
import BAN0 from '../shorts/banderas_cabe.json';
import BANX from './banderas_extra.json';

const O = '#1d1410', FPS = 30;
type Ban = {nom: string; eje: string; b: [number, string][]; d: [string, unknown, string][]};
const BAN = {...(BAN0 as unknown as Record<string, Ban>), ...(BANX as unknown as Record<string, Ban>)};
const SERIE = ['mx', 'es', 'ar', 'co', 'br', 'pe', 'cl', 'uy', 'ec', 'us', 'ca', 'fr', 'it', 'de', 'jp'];
const formas = (b: Ban, x0: number, y0: number, w: number, h: number): [number[][], string][] => b.d.map(([tipo, v, col]) => {
  const m = Math.min(w, h);
  if (tipo === 'p') return [(v as number[][]).map(([x, y]) => [x0 + x * w, y0 + y * h]), col];
  const n = v as number[];
  if (tipo === 'r') return [[[n[0], n[1]], [n[2], n[1]], [n[2], n[3]], [n[0], n[3]]].map(([x, y]) => [x0 + x * w, y0 + y * h]), col];
  return [tipo === 'c' ? circ(x0 + n[0] * w, y0 + n[1] * h, n[2] * m) : estre(x0 + n[0] * w, y0 + n[1] * h, n[2] * m), col];
});
const enBola = (k: string) => (R: number) => {const b = BAN[k], S = b.b.reduce((a, z) => a + z[0], 0); let ac = 0;
  return <g>{b.b.map(([n, c], i) => {const a = (ac / S) * 2 * R - R, g = (n / S) * 2 * R + 1; ac += n; return b.eje === 'u' ? <rect key={i} x={a} y={-R} width={g} height={2 * R} fill={c} /> : <rect key={i} x={-R} y={a} width={2 * R} height={g} fill={c} />;})}
    {formas(b, -R * 0.86, -R * 0.86, R * 1.72, R * 1.72).map(([p, c], i) => <polygon key={'f' + i} points={p.map((q) => q.join(',')).join(' ')} fill={c} />)}</g>;};
const RB: Record<string, (R: number) => React.ReactNode> = {};
const relleno = (p: string) => (SERIE.includes(p) ? undefined : BAN[p] ? (RB[p] ??= enBola(p)) : undefined);

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = (v: number) => {const x = cl(v); return x * x * (3 - 2 * x);};
const s5 = (v: number) => {const x = cl(v); return x * x * x * (x * (6 * x - 15) + 10);};
const back = (v: number) => {const x = cl(v), c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);};
const mez = (a: number, b: number, u: number) => a + (b - a) * u;
const pulso = (t: number, t0: number, d = 0.35) => (t >= t0 && t < t0 + d ? Math.sin(((t - t0) / d) * Math.PI) : 0);
const rnd = (s: number) => {const x = Math.sin(s * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x);};
const hsh = (s: string) => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 1000;
const miles = (n: number, d = 0) => (d ? n.toFixed(d) : Math.round(n).toString()).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const merc = (a: number) => (Math.log(Math.tan(Math.PI / 4 + (a * Math.PI) / 360)) * 180) / Math.PI;
const PERSP = 1700, MW = 9436, MH = 4436;

type Msg = {id: string; quien: string; cara?: string; antes: number; texto: string; b?: string; q?: number; card?: string};
type TT = number | string;
export type Cfg = any;

const Acc: React.FC<{k: string; R: number; t: number; p: string}> = ({k, R, t, p}) => {
  const w = R * 0.07;
  if (k === 'pais') return SERIE.includes(p) ? <Accesorios p={p as Pais} R={R} t={t} /> : null;
  if (k === 'party') return <g><path d={`M${-R * 0.42},${-R * 0.84}L${R * 0.08},${-R * 1.9}L${R * 0.5},${-R * 0.74}Z`} fill="#ff5fa2" stroke={O} strokeWidth={w} strokeLinejoin="round" /><path d={`M${-R * 0.25},${-R * 1.2}L${R * 0.35},${-R * 1.05}M${-R * 0.1},${-R * 1.55}L${R * 0.22},${-R * 1.45}`} stroke="#ffd84a" strokeWidth={w * 1.4} /><circle cx={R * 0.08} cy={-R * 1.95} r={R * 0.14} fill="#ffd84a" stroke={O} strokeWidth={w * 0.7} /></g>;
  if (k === 'helmet') return <g><circle r={R * 1.18} fill="#cfeeff" fillOpacity={0.28} stroke="#eef6ff" strokeWidth={w * 1.6} /><path d={`M${-R * 0.7},${-R * 0.75}Q${-R * 0.2},${-R * 1.1} ${R * 0.3},${-R * 0.95}`} fill="none" stroke="#fff" strokeWidth={w * 1.3} strokeLinecap="round" opacity={0.8} /><rect x={-R * 0.95} y={R * 0.9} width={R * 1.9} height={R * 0.32} rx={R * 0.12} fill="#e8e8e8" stroke={O} strokeWidth={w} /></g>;
  if (k === 'cap') return <g transform={`rotate(-6)`}><path d={`M${-R * 0.82},${-R * 0.5}Q${-R * 0.8},${-R * 1.18} 0,${-R * 1.18}Q${R * 0.8},${-R * 1.18} ${R * 0.82},${-R * 0.5}Z`} fill="#d62f2a" stroke={O} strokeWidth={w} /><path d={`M${R * 0.4},${-R * 0.55}Q${R * 1.2},${-R * 0.62} ${R * 1.3},${-R * 0.42}L${R * 0.6},${-R * 0.42}Z`} fill="#b3221e" stroke={O} strokeWidth={w} /></g>;
  if (k === 'crown') return <path d={`M${-R * 0.55},${-R * 0.8}L${-R * 0.6},${-R * 1.4}L${-R * 0.28},${-R * 1.12}L0,${-R * 1.52}L${R * 0.28},${-R * 1.12}L${R * 0.6},${-R * 1.4}L${R * 0.55},${-R * 0.8}Z`} fill="#ffcf33" stroke={O} strokeWidth={w} strokeLinejoin="round" />;
  if (k === 'cowboy') return <Accesorios p={'us'} R={R} t={t} />;
  if (k === 'chef') return <g><rect x={-R * 0.45} y={-R * 1.25} width={R * 0.9} height={R * 0.45} fill="#fff" stroke={O} strokeWidth={w} /><circle cx={-R * 0.3} cy={-R * 1.35} r={R * 0.3} fill="#fff" stroke={O} strokeWidth={w} /><circle cx={R * 0.3} cy={-R * 1.35} r={R * 0.3} fill="#fff" stroke={O} strokeWidth={w} /><circle cy={-R * 1.55} r={R * 0.33} fill="#fff" stroke={O} strokeWidth={w} /></g>;
  if (k === 'shades') return <g><rect x={-R * 0.72} y={-R * 0.32} width={R * 0.6} height={R * 0.34} rx={R * 0.1} fill="#111" /><rect x={R * 0.12} y={-R * 0.32} width={R * 0.6} height={R * 0.34} rx={R * 0.1} fill="#111" /><path d={`M${-R * 0.12},${-R * 0.2}H${R * 0.12}`} stroke="#111" strokeWidth={w} /></g>;
  return null;
};
// vehículos bajo/tras la bola
const Veh: React.FC<{v: string; R: number; t: number; front?: boolean}> = ({v, R, t, front}) => {
  const w = R * 0.07;
  if (v === 'boat') return front ? <g><path d={`M${-R * 1.6},${R * 0.55}H${R * 1.6}L${R * 1.15},${R * 1.25}H${-R * 1.2}Z`} fill="#b5733f" stroke={O} strokeWidth={w} strokeLinejoin="round" /><path d={`M${-R * 1.5},${R * 0.75}H${R * 1.5}`} stroke="#fff" strokeWidth={w} />{[-1, 1].map((l) => <path key={l} d={`M${l * R * 0.9},${R * 0.5}L${l * R * (2 + 0.3 * Math.sin(t * 7))},${R * (1.3 + 0.25 * Math.sin(t * 7 + 1))}`} stroke="#7a4a24" strokeWidth={w * 1.6} strokeLinecap="round" />)}{[0, 1, 2].map((k) => {const f = (t * 1.3 + k / 3) % 1; return <path key={k} d={`M${-R * (1.6 + f * 1.6)},${R * (1.2 + k * 0.12)}q${R * 0.3},${-R * 0.2} ${R * 0.6},0`} fill="none" stroke="#e6f7ff" strokeWidth={w} opacity={1 - f} />;})}</g> : null;
  if (v === 'rocket') return front ? <g>{[0, 1, 2, 3].map((k) => {const f = (t * 3 + k / 4) % 1; return <circle key={k} cx={Math.sin(t * 30 + k) * R * 0.1} cy={R * (1.9 + f * 1.4)} r={R * (0.45 - f * 0.3)} fill={k % 2 ? '#ffb81f' : '#ff5a1f'} opacity={1 - f} />;})}</g> : <g><path d={`M0,${-R * 2.1}Q${R * 1.25},${-R * 1.2} ${R * 1.15},${R * 1.6}H${-R * 1.15}Q${-R * 1.25},${-R * 1.2} 0,${-R * 2.1}Z`} fill="#f1f1ee" stroke={O} strokeWidth={w} /><path d={`M${-R * 1.15},${R * 0.9}L${-R * 1.8},${R * 1.9}L${-R * 1.1},${R * 1.6}ZM${R * 1.15},${R * 0.9}L${R * 1.8},${R * 1.9}L${R * 1.1},${R * 1.6}Z`} fill="#d62f2a" stroke={O} strokeWidth={w} /></g>;
  if (v === 'plane') return front ? null : <g><path d={`M${-R * 2.4},${R * 0.2}L${R * 2.4},${R * 0.2}L${R * 1.8},${R * 0.55}H${-R * 1.8}Z`} fill="#e9eef3" stroke={O} strokeWidth={w} /><path d={`M${R * 1.2},${-R * 0.2}L${R * 1.9},${-R * 1.1}H${R * 2.3}L${R * 2.1},${R * 0.2}Z`} fill="#3c78d8" stroke={O} strokeWidth={w} /></g>;
  if (v === 'car') return front ? <g><path d={`M${-R * 1.5},${R * 0.45}H${R * 1.6}Q${R * 1.8},${R * 0.5} ${R * 1.75},${R * 1.05}H${-R * 1.55}Z`} fill="#ffcf33" stroke={O} strokeWidth={w} />{[-0.9, 1].map((x) => <g key={x} transform={`translate(${x * R} ${R * 1.1}) rotate(${t * 900})`}><circle r={R * 0.34} fill="#333" stroke={O} strokeWidth={w * 0.6} /><path d={`M${-R * 0.2},0H${R * 0.2}`} stroke="#aaa" strokeWidth={w} /></g>)}</g> : null;
  return null;
};

const Panel: React.FC<{k: any; t: number; e: number}> = ({k, t, e}) => {
  const st: React.CSSProperties = {position: 'absolute', inset: 0, transform: `scale(${0.6 + 0.4 * back(e)}) rotate(${(1 - e) * -8}deg)`, opacity: cl(e * 1.6)};
  if (k.k === 'space') return <div style={{...st, background: 'radial-gradient(ellipse at 50% 40%, #1c2a5c 0%, #0a0f26 70%)'}}><svg width={1080} height={1920}>{Array.from({length: 120}, (_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 300) * 1920} r={1 + rnd(i + 77) * 2.6} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * (1 + rnd(i)) + i))} />)}
    {(k.bodies ?? []).map(([n, x, y, r]: [string, number, number, number], i: number) => <g key={i} transform={`translate(${x} ${y}) rotate(${t * 6})`}>{n === 'earth' ? <><circle r={r} fill="#2f7fd0" stroke={O} strokeWidth={8} /><path d={`M${-r * 0.6},${-r * 0.4}q${r * 0.3},${-r * 0.4} ${r * 0.6},${-r * 0.1}t${r * 0.2},${r * 0.5}t${-r * 0.5},${r * 0.3}z`} fill="#4fb35a" /><path d={`M${r * 0.1},${r * 0.2}q${r * 0.4},${-r * 0.1} ${r * 0.5},${r * 0.3}t${-r * 0.3},${r * 0.4}z`} fill="#4fb35a" /></> : n === 'mars' ? <><circle r={r} fill="#d2603a" stroke={O} strokeWidth={8} /><circle cx={-r * 0.3} cy={-r * 0.2} r={r * 0.18} fill="#b0482a" /><circle cx={r * 0.35} cy={r * 0.3} r={r * 0.12} fill="#b0482a" /><path d={`M${-r * 0.5},${-r * 0.85}q${r * 0.5},${-r * 0.15} ${r},0`} stroke="#fff" strokeWidth={r * 0.1} fill="none" /></> : <><circle r={r} fill="#d8d8d0" stroke={O} strokeWidth={8} /><circle cx={-r * 0.3} cy={-r * 0.25} r={r * 0.18} fill="#b8b8ae" /><circle cx={r * 0.3} cy={r * 0.3} r={r * 0.14} fill="#b8b8ae" /><circle cx={r * 0.35} cy={-r * 0.35} r={r * 0.09} fill="#b8b8ae" /></>}</g>)}</svg></div>;
  if (k.k === 'cabin') return <div style={{...st, background: '#8fb8de'}}><svg width={1080} height={1920}>{Array.from({length: 10}, (_, i) => {const y = ((i * 260 + t * 160) % 2600) - 340; return <ellipse key={i} cx={i % 2 ? 140 : 940} cy={y} rx={120} ry={40} fill="#fff" opacity={0.7} />;})}
    <path d="M200,-20H880Q980,900 880,1960H200Q100,900 200,-20Z" fill="#f3efe6" stroke={O} strokeWidth={10} /><rect x={490} y={0} width={100} height={1920} fill="#c9b79a" />{(k.seats ?? []).map(([x, y]: number[], i: number) => <g key={i}><rect x={x - 74} y={y - 50} width={148} height={140} rx={22} fill="#2e5fa8" stroke={O} strokeWidth={7} /><rect x={x - 74} y={y + 80} width={148} height={34} rx={10} fill="#244a85" stroke={O} strokeWidth={6} /></g>)}
    {[300, 700, 1100, 1500].map((y) => <rect key={y} x={210} y={y} width={26} height={60} rx={12} fill="#bfe6ff" stroke={O} strokeWidth={4} />)}{[300, 700, 1100, 1500].map((y) => <rect key={'r' + y} x={844} y={y} width={26} height={60} rx={12} fill="#bfe6ff" stroke={O} strokeWidth={4} />)}</svg></div>;
  if (k.k === 'fridge') return <div style={{...st, background: 'linear-gradient(#f5e6c8,#e8d3a8)'}}><svg width={1080} height={1920}><rect x={110} y={330} width={860} height={1220} rx={50} fill="#eef3f6" stroke={O} strokeWidth={12} /><rect x={150} y={370} width={780} height={1140} rx={30} fill="#d9eef8" stroke={O} strokeWidth={6} />{[640, 920, 1200].map((y) => <rect key={y} x={150} y={y} width={780} height={22} fill="#fff" stroke={O} strokeWidth={5} />)}<rect x={970} y={330} width={60} height={1220} rx={20} fill="#dfe6ea" stroke={O} strokeWidth={8} /><circle cx={540} cy={400} r={14} fill="#fffbe0" opacity={0.6 + 0.4 * Math.sin(t * 9)} /></svg></div>;
  if (k.k === 'phone') return <div style={{...st}}><svg width={1080} height={1920}><rect x={250} y={420} width={580} height={1080} rx={70} fill="#222" stroke={O} strokeWidth={10} /><rect x={280} y={480} width={520} height={960} rx={40} fill="#1a7a4a" /><text x={540} y={640} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={56} fill="#fff">{k.txt ?? 'CALLING...'}</text></svg></div>;
  return null;
};

export const hacer = (C: Cfg, TIM: any, GEO: any) => {
  const D = TIM.dur as Record<string, number>, PAL = TIM.pal as Record<string, number[]>;
  let acc = 0;
  const TS = (C.msgs as Msg[]).map((m) => {acc += m.antes; const r = {...m, t0: acc, t1: acc + D[m.id]}; acc += D[m.id] + 0.06; return r;});
  const FIN = TS[TS.length - 1].t1 + (C.cola ?? 0.45);
  const DUR = Math.ceil(FIN * FPS);
  const T = (x: TT): number => {
    if (typeof x === 'number') return x;
    const m = /^([a-z0-9_]+)(\$|@(\d+))?([+-][\d.]+)?$/i.exec(x); if (!m) throw new Error('tiempo ' + x);
    const L = TS.find((q) => q.id === m[1]); if (!L) throw new Error('falta ' + x);
    return (m[2] === '$' ? L.t1 : m[3] !== undefined ? L.t0 + (PAL[L.id][+m[3]] ?? 0) : L.t0) + (m[4] ? +m[4] : 0);
  };
  const M = C.map ?? {}, K = M.K ?? 28, LO0 = M.lon0 ?? -132, LA0 = M.lat0 ?? 66;
  const wx = (lo: number) => (lo - LO0) * K, wy = (la: number) => (merc(LA0) - merc(la)) * K;
  // cámara
  const CK = (C.cam as any[]).map(([t, lo, la, z, inc, rot]) => ({t: T(t), fo: typeof lo === 'string' ? lo : null, dy: typeof lo === 'string' ? (la ?? 0) : 0, x: typeof lo === 'string' ? 0 : wx(lo), y: typeof lo === 'string' ? 0 : wy(la), z, inc: inc ?? 42, rot: rot ?? 0}));
  const fol = (k: any, u: number) => {if (!k.fo) return k; const a = ACT.find((q: any) => q.k === k.fo); const p = posA(a, Math.max(u, a.K[0].t)); return {...k, x: wx(p.x), y: wy(p.y + k.dy)};};
  const camC = (u: number) => {
    let i = 0; while (i < CK.length - 1 && CK[i + 1].t <= u) i++;
    const a = fol(CK[i], u), b = CK[i + 1] ? fol(CK[i + 1], u) : undefined;
    let c = {...a}, push = 0;
    if (b) {
      const mv = Math.min(0.6, b.t - a.t), s = (u - (b.t - mv)) / mv;
      if (s > 0) {const e = s5(s), dist = Math.hypot(b.x - a.x, b.y - a.y) / K, dip = dist > 12 ? Math.sin(Math.PI * e) * 0.35 : 0;
        c = {t: u, x: mez(a.x, b.x, e), y: mez(a.y, b.y, e), z: Math.exp(mez(Math.log(a.z), Math.log(b.z), e)) * (1 - dip), inc: mez(a.inc, b.inc, e), rot: mez(a.rot, b.rot, e)};
        push = (b.t - mv - a.t) * (1 - e);
      } else push = u - a.t;
    } else push = u - a.t;
    return {...c, z: c.z * (1 + 0.035 * Math.min(push, 4)), rot: c.rot + Math.sin(u * 0.5) * 2};
  };
  const camDe = (t: number) => {const r = {x: 0, y: 0, z: 0, inc: 0, rot: 0}; let n = 0; for (let k = -4; k <= 4; k++) {const c = camC(Math.max(0, t + k * 0.025)), w = Math.exp(-(k * k) / 8); n += w; r.x += c.x * w; r.y += c.y * w; r.z += Math.log(c.z) * w; r.inc += c.inc * w; r.rot += c.rot * w;} return {x: r.x / n, y: r.y / n, z: Math.exp(r.z / n), inc: r.inc / n, rot: r.rot / n};};
  const SY = 960;
  const proyector = (c: any) => {
    const r = (c.rot * Math.PI) / 180, i = (c.inc * Math.PI) / 180, cr = Math.cos(r), sr = Math.sin(r), ci = Math.cos(i), si = Math.sin(i);
    return (X: number, Y: number, h = 0) => {const dx = (X - c.x) * c.z, dy = (Y - c.y) * c.z, x = dx * cr - dy * sr, y = dx * sr + dy * cr, zc = y * si + h * ci, den = PERSP - zc; if (den < 140) return null; const f = PERSP / den; return {x: 540 + x * f, y: SY + (y * ci - h * si) * f, f};};
  };
  // actores
  const ACT = (C.act ?? []).map((a: any) => ({...a, who: a.who ?? a.k, K: a.kf.map(([t, x, y, o]: any) => ({t: T(t), x, y, o: o ?? {}})), g: hsh(a.k)}));
  const posA = (a: any, t: number) => {
    const K2 = a.K; if (t < K2[0].t - 0.001) return null;
    let i = 0; while (i < K2.length - 1 && K2[i + 1].t <= t) i++;
    const A = K2[i], B = K2[i + 1]; let o: any = {}; for (let j = 0; j <= i; j++) o = {...o, ...K2[j].o};
    if (!B) return {x: A.x, y: A.y, o, mv: 0};
    const d = Math.min(B.t - A.t, B.o.d ?? a.d ?? 0.7), u = cl((t - (B.t - d)) / d), e = a.lin ? u : suave(u), mv = (A.x !== B.x || A.y !== B.y) && u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
    return {x: mez(A.x, B.x, e), y: mez(A.y, B.y, e), o, mv};
  };
  const HUD = C.hud ? {...C.hud, a: T(C.hud.a), K: C.hud.kf.map(([t, v]: any) => [T(t), v])} : null;
  const hudV = (t: number) => {const K2 = HUD.K; if (t <= K2[0][0]) return K2[0][1]; for (let k = 0; k < K2.length - 1; k++) if (t <= K2[k + 1][0]) return mez(K2[k][1], K2[k + 1][1], suave((t - K2[k][0]) / (K2[k + 1][0] - K2[k][0] || 1))); return K2[K2.length - 1][1];};
  const tTit = HUD ? HUD.a : T(C.titHasta ?? 3.2);
  const ROUT = (C.routes ?? []).map((r: any) => {const P = r.pts.map(([lo, la]: number[]) => [wx(lo), wy(la)]); const L = [0]; for (let k = 1; k < P.length; k++) L.push(L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1])); return {...r, P, L, a: T(r.a), b: T(r.b), z: r.z !== undefined ? T(r.z) : 1e9};});
  const REG = (C.regs ?? []).map((r: any) => ({...r, a: T(r.a ?? 0), z: r.z !== undefined ? T(r.z) : 1e9, TF: (r.tf ?? []).map(([t, lo, la, s, rot, op]: any) => ({t: T(t), lo, la, s: s ?? 1, rot: rot ?? 0, op: op ?? 1})), G: GEO.r[r.id]}));
  const regTf = (r: any, t: number) => {
    const base = {x: r.G.cx, y: r.G.cy, s: 1, rot: 0, op: 1}; if (!r.TF.length) return base;
    const st = r.TF.map((f: any) => ({x: f.lo === null ? r.G.cx : wx(f.lo), y: f.la === null ? r.G.cy : wy(f.la), s: f.s, rot: f.rot, op: f.op, t: f.t}));
    if (t <= st[0].t) return {...base, ...(r.tf0 ? st[0] : {})};
    let i = 0; while (i < st.length - 1 && st[i + 1].t <= t) i++;
    const A = i === 0 && t < st[0].t ? base : st[i], B = st[i + 1]; if (!B) return A;
    const e = s5((t - A.t) / (B.t - A.t)); return {x: mez(A.x, B.x, e), y: mez(A.y, B.y, e), s: mez(A.s, B.s, e), rot: mez(A.rot, B.rot, e), op: mez(A.op, B.op, e)};
  };
  const PROPS = (C.props ?? []).map((p: any) => ({...p, a: T(p.a ?? 0), z: p.z !== undefined ? T(p.z) : 1e9, K: p.kf ? p.kf.map(([t, x, y]: any) => [T(t), x, y]) : null}));
  const BLOBS = (C.blobs ?? []).map((b: any) => ({...b, K: b.kf.map(([t, r]: any) => [T(t), r])}));
  const POPS = (C.pops ?? []).map((p: any) => ({...p, t: T(p.t)}));
  const CARDS = (C.cards ?? []).map((c: any) => ({...c, a: T(c.a), b: T(c.b)}));
  const PANELS = (C.panels ?? []).map((c: any) => ({...c, a: T(c.a), b: T(c.b)}));
  const LABS = (C.labels ?? []).map((l: any) => ({...l, a: T(l.a ?? 0), z: l.z !== undefined ? T(l.z) : 1e9}));
  const SHK = (C.shake ?? []).map(T);
  const QM = TS.find((m) => m.q);

  const trozos = (m: Msg) => {const ws = m.texto.split(' '), r: number[][] = [[]]; ws.forEach((w, i) => {const u = r[r.length - 1], n = u.reduce((a, k) => a + ws[k].length + 1, 0); if (u.length && (n + w.length > 19 || /[.?!…,]$/.test(ws[i - 1]))) r.push([i]); else u.push(i);}); return {ws, r};};
  const Subs: React.FC<{t: number}> = ({t}) => {
    const m = TS.find((q) => t >= q.t0 - 0.03 && t < q.t1 + 0.12); if (!m) return null;
    const {ws, r} = trozos(m), pal = PAL[m.id]; let g = r[0]; for (const q of r) if (t >= m.t0 + (pal[q[0]] ?? 0) - 0.04) g = q;
    const e = back((t - m.t0 - (pal[g[0]] ?? 0) + 0.06) / 0.18);
    return <div style={{position: 'absolute', left: 50, right: 50, top: 1430, textAlign: 'center', transform: `scale(${0.82 + 0.18 * e})`, fontFamily: 'Rubik', fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: '#fff', WebkitTextStroke: '16px #1d1410', paintOrder: 'stroke fill', textShadow: '0 8px 18px rgba(0,0,0,.35)'}}>
      {g.map((i) => {const tw = m.t0 + (pal[i] ?? 0), act = t >= tw - 0.04 && t < m.t0 + (pal[i + 1] ?? m.t1 - m.t0 + 0.1); return <span key={i} style={{display: 'inline-block', margin: '0 .13em', color: act ? '#ffd84a' : '#fff', transform: `translateY(${-pulso(t, tw, 0.2) * 9}px)`}}>{ws[i]}</span>;})}
    </div>;
  };
  const Big: React.FC<{txt: string; s: number; c?: string; sz?: number}> = ({txt, s, c = '#ffd84a', sz = 120}) => <div style={{fontFamily: 'Luckiest Guy', fontSize: sz, lineHeight: 1, color: c, WebkitTextStroke: `${Math.round(sz / 7)}px ${O}`, paintOrder: 'stroke fill', textShadow: '0 12px 22px rgba(0,0,0,.4)', transform: `scale(${s})`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>;

  const Vista: React.FC = () => {
    const t = useCurrentFrame() / FPS, c = camDe(t), pr = proyector(c);
    const hab = TS.find((m) => t >= m.t0 && t <= m.t1), boca = cl(0.4 + 0.35 * Math.sin(t * 23) + 0.25 * Math.sin(t * 37 + 1), 0.06);
    const items: {o: number; n: React.ReactNode}[] = [], over: {o: number; n: React.ReactNode}[] = [], posBy: Record<string, [number, number, number]> = {};
    ACT.forEach((a: any) => {
      const P = posA(a, t); if (!P) return; const o = P.o; if (o.o === 0) return;
      const ap = a.K[0].t > 0.05 ? back((t - a.K[0].t) / 0.3) : 1;
      const g = a.g, gait = 8 + (g % 7), amp = 16 + (g % 5) * 5, hop = (o.hop ?? !o.v) ? Math.abs(Math.sin(t * gait + g)) * amp * P.mv : 0;
      const speak = hab?.quien === a.who, jump = speak ? Math.abs(Math.sin(t * 6 + g)) * 10 : 0, idle = Math.sin(t * (1.6 + (g % 3) * 0.4) + g) * 4;
      let sx: number, sy: number, f = 1, gy = 0;
      if (a.scr) {sx = P.x; sy = P.y; gy = sy;} else {const q = pr(wx(P.x), wy(P.y), 0); if (!q) return; sx = q.x; sy = q.y; gy = q.y; f = q.f;}
      if (sx < -300 || sx > 1380 || sy < -300 || sy > 2200) return;
      const R = (a.r ?? 58) * (o.s ?? 1) * f * ap * (1 + pulso(t, speak ? (hab as any).t0 : -9, 0.25) * 0.08);
      const h = (o.h ?? 0) + hop + jump + idle * 0.5;
      const cara = (speak ? hab!.cara : o.f) ?? (P.mv > 0.2 ? 'decidido' : 'neutral');
      const rot = (o.spin ? t * o.spin : 0) + (P.mv > 0.1 && !o.v ? Math.sin(t * gait + g) * 8 * P.mv : Math.sin(t * 1.9 + g) * 3) + (o.rot ?? 0);
      posBy[a.k] = [sx, sy - h - R * 0.9, R];
      const el = <React.Fragment key={a.k}>
        {!o.v && !a.scr && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><ellipse cx={sx} cy={gy} rx={R * 0.9} ry={R * 0.3} fill="#1a1208" opacity={0.3 * Math.max(0.3, 1 - h / 300)} /></svg>}
        <Bola t={t + g} x={sx} y={sy - h - R * 0.9} R={R} p={(SERIE.includes(a.p) ? a.p : 'es') as Pais} relleno={relleno(a.p)} cara={cara as Cara} habla={speak} boca={speak ? boca : 0} mirar={o.m ?? Math.sin(t * 1.3 + g) * 0.5} semilla={g % 7} rot={rot} sudor={cara === 'nervioso' || cara === 'miedo' ? 1 : 0} manos={speak ? 0.7 : P.mv > 0.2 ? 0.5 : 0.3} agita={speak && (cara === 'grito' || cara === 'enfado' || cara === 'risa')} sx={o.flip ? -1 : 1}
          detras={(rr) => <Veh v={o.v ?? ''} R={rr} t={t} />} delante={(rr) => <>{a.acc && <Acc k={a.acc} R={rr} t={t} p={a.p} />}<Veh v={o.v ?? ''} R={rr} t={t} front />{o.e && <text x={rr * 0.9} y={rr * 0.6} fontSize={rr * 1.1} textAnchor="middle">{o.e}</text>}</>} />
      </React.Fragment>;
      (a.scr ? over : items).push({o: gy + (a.zo ?? 0), n: el});
    });
    PROPS.forEach((p: any, i: number) => {
      if (t < p.a || t > p.z) return; let lo = p.lon, la = p.lat;
      if (p.K) {const K2 = p.K; let k = 0; while (k < K2.length - 1 && K2[k + 1][0] <= t) k++; const A = K2[k], B = K2[k + 1]; if (t < A[0]) {lo = A[1]; la = A[2];} else if (!B) {lo = A[1]; la = A[2];} else {const e = suave((t - A[0]) / (B[0] - A[0])); lo = mez(A[1], B[1], e); la = mez(A[2], B[2], e);}}
      const e = back((t - p.a) / 0.3) * (1 - suave((t - p.z + 0.2) / 0.2)), bob = Math.sin(t * 3 + i) * 6;
      let x: number, y: number, f = 1; if (p.scr) {x = lo; y = la;} else {const q = pr(wx(lo), wy(la), 0); if (!q) return; x = q.x; y = q.y; f = q.f;}
      const sz = 96 * (p.s ?? 1) * f * e;
      (p.scr ? over : items).push({o: y + (p.zo ?? -1), n: <div key={'p' + i} style={{position: 'absolute', left: x, top: y - sz * 0.5 + bob, transform: `translate(-50%,-50%) rotate(${(p.rot ?? 0) + (p.spin ? t * p.spin : Math.sin(t * 2 + i) * 6)}deg)`, fontSize: sz, lineHeight: 1, filter: 'drop-shadow(0 6px 4px rgba(0,0,0,.35))'}}>{p.e}</div>});
    });
    items.sort((a, b) => a.o - b.o); over.sort((a, b) => a.o - b.o);
    const shk = SHK.reduce((s: number, t0: number) => s + (t > t0 ? Math.exp(-(t - t0) * 6) * Math.sin((t - t0) * 48) * 16 : 0), 0);
    const tit = t < tTit ? 1 - suave((t - tTit + 0.3) / 0.25) : 0;
    const panel = PANELS.find((p: any) => t >= p.a - 0.01 && t < p.b + 0.35);
    const pe = panel ? Math.min(cl((t - panel.a) / 0.35), 1 - cl((t - panel.b) / 0.35)) : 0;
    const hudOn = HUD ? suave((t - HUD.a + 0.35) / 0.35) : 0;
    return (
      <AbsoluteFill style={{background: '#5d3b22', overflow: 'hidden'}}>
        <AbsoluteFill style={{transform: `translate(${shk * 0.5}px, ${shk}px)`}}>
          <div style={{position: 'absolute', inset: 0, perspective: PERSP, perspectiveOrigin: `540px ${SY}px`}}>
            <div style={{position: 'absolute', left: 540, top: SY, width: 0, height: 0, transformOrigin: '0 0', transform: `rotateX(${c.inc}deg) rotateZ(${c.rot}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`}}>
              <Img src={staticFile('st/mesa.jpg')} style={{position: 'absolute', left: -3200 + Math.min(0, ...(M.copies ?? [0])) * K, top: -4600, width: MW + 6400 + (Math.max(0, ...(M.copies ?? [0])) - Math.min(0, ...(M.copies ?? [0]))) * K, height: MH + 9200, maxWidth: 'none'}} />
              {[0, ...(M.copies ?? [])].map((dx: number) => <React.Fragment key={dx}><div style={{position: 'absolute', left: dx * K - 130, top: -130, width: MW + 260, height: MH + 260, background: '#f6ecd2', boxShadow: '0 40px 120px rgba(0,0,0,.55)'}} /></React.Fragment>)}
              {[0, ...(M.copies ?? [])].map((dx: number) => <Img key={'i' + dx} src={staticFile('st/world.jpg')} style={{position: 'absolute', left: dx * K, top: 0, width: MW, height: MH, maxWidth: 'none'}} />)}
              {(M.fill ?? []).map(([d0, d1, s0, lc]: number[], i: number) => {const y0 = lc === undefined ? 0 : wy(lc); return <React.Fragment key={'f' + i}>{y0 > 0 && <div style={{position: 'absolute', left: (d0 - LO0) * K, top: 0, width: (d1 - d0) * K, height: y0, background: 'rgb(44,104,147)'}} />}<div style={{position: 'absolute', left: (d0 - LO0) * K, top: y0, width: (d1 - d0) * K, height: MH - y0, overflow: 'hidden'}}><Img src={staticFile('st/world.jpg')} style={{position: 'absolute', left: -(s0 - LO0) * K, top: -y0, width: MW, height: MH, maxWidth: 'none'}} /></div></React.Fragment>;})}
              <svg width={MW} height={MH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                {GEO.bd && <path d={GEO.bd} fill="none" stroke="#fff8e6" strokeOpacity={0.75} strokeWidth={(M.bw ?? 3) / Math.max(0.25, c.z * 1.2)} strokeLinejoin="round" />}
                {BLOBS.map((b: any, i: number) => {const K2 = b.K; let r = 0; if (t >= K2[0][0]) {let k = 0; while (k < K2.length - 1 && K2[k + 1][0] <= t) k++; const A = K2[k], B = K2[k + 1]; r = B ? mez(A[1], B[1], suave((t - A[0]) / (B[0] - A[0]))) : A[1];} if (r <= 0) return null; const ppk = K / (111.32 * Math.cos((b.lat * Math.PI) / 180)), R = r * ppk; return <g key={'b' + i}><defs><radialGradient id={'bg' + i}><stop offset="0%" stopColor={b.c} stopOpacity={b.o ?? 0.85} /><stop offset="70%" stopColor={b.c} stopOpacity={(b.o ?? 0.85) * 0.6} /><stop offset="100%" stopColor={b.c} stopOpacity={0} /></radialGradient></defs><ellipse cx={wx(b.lon) + (b.dx ?? 0) * R} cy={wy(b.lat)} rx={R * (b.sx ?? 1)} ry={R} fill={`url(#bg${i})`} transform={`rotate(${b.rot ?? 0} ${wx(b.lon)} ${wy(b.lat)})`} /></g>;})}
                {REG.map((r: any, i: number) => {if (t < r.a || t > r.z + 0.4 || !r.G) return null; const f = regTf(r, t), e = back((t - r.a) / 0.35) * (1 - suave((t - r.z) / 0.4)), pl = r.pulse ? 0.7 + 0.3 * Math.sin(t * 6) : 1; return <g key={'r' + i} transform={`translate(${f.x} ${f.y}) rotate(${f.rot}) scale(${f.s}) translate(${-r.G.cx} ${-r.G.cy})`} opacity={f.op * cl(e)}><path d={r.G.d} fill={r.fill ?? '#ffd84a'} fillOpacity={(r.fo ?? 0.75) * pl} stroke={r.st ?? O} strokeWidth={(r.sw ?? 5) / Math.max(0.2, c.z) / f.s} strokeLinejoin="round" /></g>;})}
                {ROUT.map((r: any, i: number) => {if (t < r.a || t > r.z) return null; const L = r.L[r.L.length - 1] * suave((t - r.a) / Math.max(0.01, r.b - r.a)); const pts: number[][] = [r.P[0]]; for (let k = 1; k < r.P.length; k++) {if (r.L[k] <= L) pts.push(r.P[k]); else {const u = (L - r.L[k - 1]) / (r.L[k] - r.L[k - 1]); pts.push([mez(r.P[k - 1][0], r.P[k][0], u), mez(r.P[k - 1][1], r.P[k][1], u)]); break;}} const sw = (r.w ?? 9) / Math.max(0.2, c.z); const s = pts.map((p) => p.join(',')).join(' ');
                  return <g key={'ro' + i}>{r.ghost && <polyline points={r.P.map((p: number[]) => p.join(',')).join(' ')} fill="none" stroke={O} strokeOpacity={0.35} strokeWidth={sw} strokeDasharray={`${sw * 2} ${sw * 1.5}`} strokeLinecap="round" />}<polyline points={s} fill="none" stroke={O} strokeWidth={sw * 1.7} strokeLinejoin="round" strokeLinecap="round" /><polyline points={s} fill="none" stroke={r.c ?? '#ffd84a'} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={r.dash ? `${sw * 2} ${sw * 1.4}` : undefined} /></g>;})}
                {LABS.map((l: any, i: number) => {if (t < l.a || t > l.z) return null; const e = back((t - l.a) / 0.3), fs = (l.s ?? 30) / Math.max(0.18, c.z); return <text key={'l' + i} x={wx(l.lon)} y={wy(l.lat)} textAnchor="middle" fontFamily="Rubik" fontWeight={900} fontSize={fs * e} fill={l.c ?? '#2b2014'} stroke="#fff6df" strokeWidth={fs * 0.22} paintOrder="stroke">{l.txt}</text>;})}
              </svg>
            </div>
          </div>
          {items.map((i) => i.n)}
          {panel && <Panel k={panel} t={t} e={pe} />}
          {panel && over.map((i) => i.n)}
          {!panel && over.map((i) => i.n)}
          {/* bocadillos de cómic */}
          {hab && hab.b && posBy[(ACT.find((a: any) => a.who === hab.quien) ?? {}).k] && (() => {const [x, y, R] = posBy[(ACT.find((a: any) => a.who === hab.quien)).k]; const e = back((t - hab.t0) / 0.22) * (1 - suave((t - hab.t1 - 0.05) / 0.15)); const bx = cl(x, 230, 850), by = cl(y - R - 40, 420, 1300); return <div style={{position: 'absolute', left: bx, top: by, transform: `translate(-50%,-100%) scale(${e}) rotate(${Math.sin(t * 3) * 2}deg)`, transformOrigin: '50% 100%'}}><div style={{position: 'relative', background: '#fff', border: `7px solid ${O}`, borderRadius: 34, padding: '10px 26px', fontFamily: 'Luckiest Guy', fontSize: 58, color: O, whiteSpace: 'nowrap', boxShadow: '0 8px 0 rgba(0,0,0,.25)'}}>{hab.b}<div style={{position: 'absolute', left: '50%', bottom: -34, marginLeft: -18 + cl(x - bx, -120, 120) * 0.4, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `34px solid ${O}`}} /></div></div>;})()}
          {POPS.map((p: any, i: number) => {const d = p.d ?? 0.9; if (t < p.t || t > p.t + d) return null; const e = back((t - p.t) / 0.22) * (1 - suave((t - p.t - d + 0.18) / 0.18)); return <div key={'po' + i} style={{position: 'absolute', left: p.x ?? 540, top: p.y ?? 760, transform: `translate(-50%,-50%) rotate(${p.rot ?? -6}deg)`}}><Big txt={p.txt} s={e} c={p.c} sz={p.sz ?? 120} /></div>;})}
        </AbsoluteFill>
        {CARDS.map((k: any, i: number) => {if (t < k.a || t > k.b + 0.2) return null; const e = back((t - k.a) / 0.3) * (1 - suave((t - k.b) / 0.2)); return <div key={'c' + i} style={{position: 'absolute', left: 0, right: 0, top: k.y ?? 400, textAlign: 'center', transform: `scale(${e}) rotate(${k.rot ?? 2}deg)`}}><span style={{display: 'inline-block', background: k.bg ?? '#fff6df', border: `7px solid ${O}`, borderRadius: 28, padding: '14px 32px', fontFamily: 'Rubik', fontWeight: 900, fontSize: k.sz ?? 50, lineHeight: 1.15, color: k.c ?? '#1c6ea4', boxShadow: '0 12px 20px rgba(0,0,0,.35)', whiteSpace: 'pre-line', maxWidth: 940}}>{k.emo && <span style={{fontSize: (k.sz ?? 50) * 1.5, display: 'block', lineHeight: 1.1}}>{k.emo}</span>}{k.txt}</span></div>;})}
        {HUD && hudOn > 0 && (() => {const v = hudV(t), fin = HUD.max && v >= HUD.max - 1e-6, sal = HUD.K.reduce((s: number, [tt]: any) => s + pulso(t, tt - 0.05, 0.3), 0); return <div style={{position: 'absolute', left: 40, top: 112, width: 1000, height: 200, opacity: hudOn, transform: `translateY(${(1 - hudOn) * -60}px) scale(${1 + sal * 0.04})`, background: 'rgba(255,247,226,.97)', border: `6px solid ${O}`, borderRadius: 28, boxShadow: '0 12px 24px rgba(0,0,0,.35)', fontFamily: 'Rubik', fontWeight: 900, color: O}}>
          <div style={{position: 'absolute', left: 30, top: 14, fontSize: 34, letterSpacing: 1, color: '#7a5a2a'}}>{HUD.lab}</div>
          <div style={{position: 'absolute', left: 26, top: 50, fontSize: 108, lineHeight: 1, color: fin ? '#1f9d55' : HUD.c ?? O, fontVariantNumeric: 'tabular-nums'}}>{HUD.pre ?? ''}{miles(v, HUD.dec ?? 0)}<span style={{fontSize: 46, color: '#7a6a4a'}}>{HUD.unit ? ' ' + HUD.unit : ''}{HUD.max && !HUD.nomax ? ` / ${miles(HUD.max)}` : ''}</span></div>
          {HUD.max && <div style={{position: 'absolute', right: 30, top: 30, width: 300, height: 40, borderRadius: 20, background: '#e6d7ae', boxShadow: `0 0 0 5px ${O}`, overflow: 'hidden'}}><div style={{width: `${cl(v / HUD.max) * 100}%`, height: '100%', background: HUD.bar ?? '#e4233b'}} /></div>}
          {HUD.icon && <div style={{position: 'absolute', right: 30 + (HUD.max ? 300 * (1 - cl(v / HUD.max)) : 0) - 26, top: 92, width: 90, height: 90}}><Bola t={t} x={45} y={45} R={38} p={(SERIE.includes(HUD.icon) ? HUD.icon : 'es') as Pais} relleno={relleno(HUD.icon)} cara={fin ? 'risa' : 'decidido'} semilla={2} /></div>}
          {HUD.sub && <div style={{position: 'absolute', left: 30, bottom: 12, fontSize: 30, color: '#9a3a2a'}}>{HUD.sub}</div>}
        </div>;})()}
        {C.tag && t > tTit && <div style={{position: 'absolute', right: 40, top: HUD ? 330 : 120, background: '#d62f2a', color: '#fff', border: `5px solid ${O}`, borderRadius: 16, padding: '4px 18px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 32, transform: `rotate(3deg) scale(${back((t - tTit) / 0.3)})`}}>{C.tag}</div>}
        {tit > 0 && <div style={{position: 'absolute', left: 30, right: 30, top: 116, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: C.title[3] ?? 78, lineHeight: 1.02, color: '#fff', WebkitTextStroke: `18px ${O}`, paintOrder: 'stroke fill', opacity: tit, textShadow: '0 12px 22px rgba(0,0,0,.4)', transform: `scale(${0.94 + 0.06 * back(t / 0.3)})`}}>{C.title[0]}<br /><span style={{fontSize: (C.title[3] ?? 78) * 1.35, color: C.title[2] ?? '#ffd84a'}}>{C.title[1]}</span></div>}
        {QM && t > T(QM.id) - 0.15 && <div style={{position: 'absolute', left: 0, right: 0, top: 430, textAlign: 'center', transform: `scale(${back((t - T(QM.id) + 0.15) / 0.3)}) rotate(-2deg)`}}><span style={{display: 'inline-block', background: '#ffd84a', border: `7px solid ${O}`, borderRadius: 28, padding: '16px 36px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 60, lineHeight: 1.1, color: O, boxShadow: '0 12px 20px rgba(0,0,0,.35)', whiteSpace: 'pre-line', maxWidth: 960}}>{QM.card ?? QM.texto} 👇</span></div>}
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(20,10,0,.4) 100%)'}} />
        <Subs t={t} />
      </AbsoluteFill>
    );
  };
  return {Comp: Vista, DUR};
};
