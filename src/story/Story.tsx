// Story/What-if engine for vertical Shorts (1080x1920). Same look as shorts-paises: tilted physical map on a table,
// countryballs, live counter, word-by-word captions. All data comes from sN.json (built by herramientas/story.py).
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Bola} from '../demos/comun';
import {Cara} from '../Ball';
import {O} from '../comun/ui';
import FLAGS from './flags.json';
import ICONS from './icons.json';

type LL = [number, number];
type MapDef = {c: LL; rect: [number, number, number, number]; ppk: number; img: string; W: number; H: number; sea?: boolean};
type Ev = any;
export type Story = {id: string; dur: number[]; words: number[][]; lines: {who: string; text: string; gap: number}[]; title: string[]; tcol: string[]; hypo?: string; maps: MapDef[]; balls: Record<string, any>; ev: Ev[]; cam: any[]; counter?: any; close: string; land?: any};

const FPS = 30;
const PERSP = 1700;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mez = (a: number, b: number, u: number) => a + (b - a) * u;
const s5 = (v: number) => {const x = cl(v); return x * x * x * (x * (6 * x - 15) + 10);};
const ease = (v: number) => 1 - Math.pow(1 - cl(v), 3);
const back = (v: number) => {const x = cl(v), c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);};
const RT = 6371;
const rad = Math.PI / 180;

// ---------- projection (same LAEA as mapa_laea.py) ----------
const proj = (m: MapDef) => {
  const O0 = m.c[0], f0 = m.c[1] * rad, [X0, , Y0] = m.rect;
  return (lon: number, lat: number): LL => {
    const l = (lon - O0) * rad, f = Math.max(-89.9, Math.min(89.9, lat)) * rad;
    const d = Math.max(0.02, 1 + Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l));
    const k = Math.sqrt(2 / d) * RT;
    return [(k * Math.cos(f) * Math.sin(l) - X0) * m.ppk, (-k * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l)) - Y0) * m.ppk];
  };
};
// destination point (great circle)
const dest = ([lon, lat]: LL, brg: number, km: number): LL => {
  const d = km / RT, f1 = lat * rad, l1 = lon * rad, b = brg * rad;
  const f2 = Math.asin(Math.sin(f1) * Math.cos(d) + Math.cos(f1) * Math.sin(d) * Math.cos(b));
  const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(f1), Math.cos(d) - Math.sin(f1) * Math.sin(f2));
  return [l2 / rad, f2 / rad];
};

type Cam = {x: number; y: number; z: number; inc: number; rot: number; sy: number; m: number};
const proyector = (c: Cam) => {
  const r = c.rot * rad, i = c.inc * rad, cr = Math.cos(r), sr = Math.sin(r), ci = Math.cos(i), si = Math.sin(i);
  return (X: number, Y: number, h = 0) => {
    const dx = (X - c.x) * c.z, dy = (Y - c.y) * c.z, x = dx * cr - dy * sr, y = dx * sr + dy * cr, hh = h * c.z;
    const zc = y * si + hh * ci, den = Math.max(200, PERSP - zc);
    const f = PERSP / den;
    return {x: 540 + x * f, y: c.sy + (y * ci - hh * si) * f, e: f, ok: PERSP - zc > 160};
  };
};

const Flagfill = (code: string) => (R: number) => {
  const svg = (FLAGS as Record<string, string>)[code] ?? (FLAGS as Record<string, string>).xx;
  return <svg x={-R} y={-R} width={2 * R} height={2 * R} viewBox="0 0 512 512" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{__html: svg}} />;
};
const Icon: React.FC<{name: string; size: number; flip?: boolean; rot?: number}> = ({name, size, flip, rot = 0}) => {
  const b = (ICONS as Record<string, string>)[name];
  if (!b) return null;
  return <svg width={size} height={size} viewBox="0 0 36 36" style={{overflow: 'visible', transform: `scaleX(${flip ? -1 : 1}) rotate(${rot}deg)`}} dangerouslySetInnerHTML={{__html: b}} />;
};

// hats drawn on top of the ball (R = radius)
const Hat = (kind: string) => (R: number) => {
  const s = {stroke: O, strokeWidth: R * 0.06, strokeLinejoin: 'round' as const};
  switch (kind) {
    case 'bicorne': return <g transform={`translate(0 ${-R * 0.92})`}><path d={`M${-R * 1.05} ${R * 0.12} Q0 ${-R * 0.95} ${R * 1.05} ${R * 0.12} Q0 ${-R * 0.12} ${-R * 1.05} ${R * 0.12}Z`} fill="#1b1b22" {...s} /><circle cx={R * 0.3} cy={-R * 0.22} r={R * 0.12} fill="#e8333a" stroke="#fff" strokeWidth={R * 0.04} /></g>;
    case 'laurel': return <g transform={`translate(0 ${-R * 0.78})`}>{Array.from({length: 9}, (_, k) => {const a = Math.PI * (0.08 + (k / 8) * 0.84); return <ellipse key={k} cx={-Math.cos(a) * R * 0.78} cy={-Math.sin(a) * R * 0.28 + R * 0.12} rx={R * 0.17} ry={R * 0.08} transform={`rotate(${(k - 4) * 14} ${-Math.cos(a) * R * 0.78} ${-Math.sin(a) * R * 0.28 + R * 0.12})`} fill="#d9b23a" stroke="#7a5d10" strokeWidth={R * 0.03} />;})}</g>;
    case 'helmet': return <g transform={`translate(0 ${-R * 0.55})`}><path d={`M${-R * 0.98} ${R * 0.05} Q${-R * 0.95} ${-R * 0.75} 0 ${-R * 0.78} Q${R * 0.95} ${-R * 0.75} ${R * 0.98} ${R * 0.05}Z`} fill="#5d6b3c" {...s} /><rect x={-R * 1.12} y={0} width={R * 2.24} height={R * 0.14} rx={R * 0.07} fill="#4a5630" {...s} /></g>;
    case 'fez': return <g transform={`translate(0 ${-R * 0.86})`}><path d={`M${-R * 0.42} ${R * 0.1} L${-R * 0.32} ${-R * 0.55} L${R * 0.32} ${-R * 0.55} L${R * 0.42} ${R * 0.1}Z`} fill="#c0182b" {...s} /><path d={`M0 ${-R * 0.55} Q${R * 0.45} ${-R * 0.5} ${R * 0.5} ${-R * 0.05}`} fill="none" stroke="#1d1410" strokeWidth={R * 0.05} /></g>;
    case 'crown': return <g transform={`translate(0 ${-R * 0.98})`}><path d={`M${-R * 0.55} ${R * 0.18} L${-R * 0.6} ${-R * 0.35} L${-R * 0.28} ${-R * 0.08} L0 ${-R * 0.45} L${R * 0.28} ${-R * 0.08} L${R * 0.6} ${-R * 0.35} L${R * 0.55} ${R * 0.18}Z`} fill="#f5c518" {...s} /></g>;
    case 'furhat': return <g transform={`translate(0 ${-R * 0.82})`}><path d={`M${-R * 0.7} ${R * 0.12} Q${-R * 0.7} ${-R * 0.6} 0 ${-R * 0.62} Q${R * 0.7} ${-R * 0.6} ${R * 0.7} ${R * 0.12}Z`} fill="#b33a2a" {...s} /><rect x={-R * 0.82} y={-R * 0.02} width={R * 1.64} height={R * 0.26} rx={R * 0.12} fill="#7a5a3a" {...s} /></g>;
    case 'pirate': return <g transform={`translate(0 ${-R * 0.9})`}><path d={`M${-R * 1.0} ${R * 0.15} Q${-R * 0.6} ${-R * 0.7} 0 ${-R * 0.55} Q${R * 0.6} ${-R * 0.7} ${R * 1.0} ${R * 0.15} Q0 ${-R * 0.1} ${-R * 1.0} ${R * 0.15}Z`} fill="#222" {...s} /></g>;
    case 'ushanka': return <g transform={`translate(0 ${-R * 0.8})`}><path d={`M${-R * 0.75} ${R * 0.2} Q${-R * 0.75} ${-R * 0.6} 0 ${-R * 0.6} Q${R * 0.75} ${-R * 0.6} ${R * 0.75} ${R * 0.2}Z`} fill="#6b4a2e" {...s} /><rect x={-R * 0.9} y={-R * 0.05} width={R * 1.8} height={R * 0.3} rx={R * 0.14} fill="#8a6a48" {...s} /><path d="M-6 -30 l6 -6 l6 6 l-6 6z" transform={`scale(${R / 60})`} fill="#e33" /></g>;
    case 'sombrero': return <g transform={`translate(0 ${-R * 0.85})`}><ellipse cx={0} cy={R * 0.12} rx={R * 1.25} ry={R * 0.22} fill="#e0b048" {...s} /><path d={`M${-R * 0.45} ${R * 0.1} Q${-R * 0.4} ${-R * 0.6} 0 ${-R * 0.62} Q${R * 0.4} ${-R * 0.6} ${R * 0.45} ${R * 0.1}Z`} fill="#e0b048" {...s} /></g>;
    case 'tophat': return <g transform={`translate(0 ${-R * 0.85})`}><rect x={-R * 0.42} y={-R * 0.72} width={R * 0.84} height={R * 0.78} fill="#1b1b22" {...s} /><rect x={-R * 0.75} y={0} width={R * 1.5} height={R * 0.14} rx={R * 0.06} fill="#1b1b22" {...s} /></g>;
    default: return null;
  }
};

export const crearStory = (S: Story) => {
  const D = S.dur;
  // timeline
  const T0: number[] = [], T1: number[] = [];
  {let t = 0; S.lines.forEach((l, i) => {t += l.gap; T0.push(t); T1.push(t + D[i]); t += D[i];});}
  const FIN = T1[T1.length - 1] + 0.45;
  const DUR = Math.ceil(FIN * FPS);
  const R = (ref: any): number => {
    if (typeof ref === 'number') return ref;
    if (ref === 'END') return FIN;
    const m = /^(\d+)(e|w(\d+))?([+-][\d.]+)?$/.exec(String(ref));
    if (!m) return 0;
    const i = +m[1] - 1;
    let t = m[2] === 'e' ? T1[i] : m[3] !== undefined ? T0[i] + (S.words[i][+m[3]] ?? 0) : T0[i];
    return t + (m[4] ? parseFloat(m[4]) : 0);
  };
  const PJ = S.maps.map(proj);
  // events resolved
  const EV = S.ev.map((e) => ({...e, ta: R(e.a), tb: e.b !== undefined ? R(e.b) : undefined}));
  // routes: densified + projected (map px), cumulative length
  const RUT = new Map<number, {P: LL[]; L: number[]}>();
  EV.forEach((e, i) => {
    if (e.k !== 'route') return;
    const P = (e.pts as LL[]).map((q) => PJ[e.m ?? 0](q[0], q[1]));
    const L = [0];
    for (let j = 1; j < P.length; j++) L.push(L[j - 1] + Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]));
    RUT.set(i, {P, L});
  });
  const along = (r: {P: LL[]; L: number[]}, u: number) => {
    const tot = r.L[r.L.length - 1], d = u * tot;
    let j = 1; while (j < r.L.length - 1 && r.L[j] < d) j++;
    const a = r.P[j - 1], b = r.P[j], seg = r.L[j] - r.L[j - 1] || 1, v = cl((d - r.L[j - 1]) / seg);
    return {x: mez(a[0], b[0], v), y: mez(a[1], b[1], v), dx: b[0] - a[0], dy: b[1] - a[1], j};
  };
  const pathTo = (r: {P: LL[]; L: number[]}, u: number) => {
    if (u <= 0) return '';
    const h = along(r, u);
    return 'M' + r.P.slice(0, h.j).map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L') + `L${h.x.toFixed(1)},${h.y.toFixed(1)}`;
  };
  const polyPath = (m: number, rings: LL[][], dlat = 0) => rings.map((r) => 'M' + r.map((q) => {const p = PJ[m](q[0], q[1] + dlat); return `${p[0].toFixed(1)},${p[1].toFixed(1)}`;}).join('L') + 'Z').join('');
  const AREA = EV.map((e) => (e.k === 'area' ? polyPath(e.m ?? 0, e.rings) : ''));
  const LAND = S.land ? true : null;

  // ---------- camera ----------
  const KEYS = S.cam.map((k: any) => ({...k, t: R(k.at)}));
  const camKey = (k: any): Cam => {
    const m = S.maps[k.m ?? 0]; const [x, y] = PJ[k.m ?? 0](k.c[0], k.c[1]);
    return {x, y, z: 1080 / (k.w * m.ppk), inc: k.inc ?? 36, rot: k.rot ?? 0, sy: k.sy ?? 930, m: k.m ?? 0};
  };
  const camRaw = (t: number): Cam => {
    let c = camKey(KEYS[0]);
    let since = t;
    for (let i = 1; i < KEYS.length; i++) {
      const k = KEYS[i]; if (t < k.t) break;
      const n = camKey(k); const u = s5((t - k.t) / (k.d ?? 0.55));
      if (n.m !== c.m) {c = u > 0.5 ? n : c; since = t - k.t; continue;}
      c = {x: mez(c.x, n.x, u), y: mez(c.y, n.y, u), z: c.z * Math.pow(n.z / c.z, u), inc: mez(c.inc, n.inc, u), rot: mez(c.rot, n.rot, u), sy: mez(c.sy, n.sy, u), m: n.m};
      since = t - k.t;
    }
    // slow continuous push so the camera is never still
    return {...c, z: c.z * (1 + 0.018 * Math.min(since, 6))};
  };
  const camDe = (t: number): Cam => {
    const base = camRaw(t);
    const r = {x: 0, y: 0, z: 0, inc: 0, rot: 0, sy: 0}; let n = 0;
    for (let k = -5; k <= 5; k++) {
      const c = camRaw(Math.max(0, t + k * 0.03)); if (c.m !== base.m) continue;
      const w = Math.exp(-(k * k) / 10); n += w;
      r.x += c.x * w; r.y += c.y * w; r.z += Math.log(c.z) * w; r.inc += c.inc * w; r.rot += c.rot * w; r.sy += c.sy * w;
    }
    return {x: r.x / n, y: r.y / n, z: Math.exp(r.z / n), inc: r.inc / n, rot: r.rot / n + Math.sin(t * 0.8) * 0.5, sy: r.sy / n, m: base.m};
  };
  const switches = KEYS.filter((k: any, i: number) => i > 0 && (k.m ?? 0) !== (KEYS[i - 1].m ?? 0)).map((k: any) => k.t + (k.d ?? 0.55) / 2);

  // who speaks
  const speaking = (t: number) => {const i = S.lines.findIndex((_, j) => t >= T0[j] && t <= T1[j]); return i < 0 ? null : {i, who: S.lines[i].who};};

  const Comp: React.FC = () => {
    const f = useCurrentFrame(); const t = f / FPS;
    let c = camDe(t);
    // shakes
    let shx = 0, shy = 0;
    EV.forEach((e) => {if (e.k === 'shake' && t >= e.ta && t < e.ta + (e.d ?? 0.5)) {const a = (e.amp ?? 14) * (1 - (t - e.ta) / (e.d ?? 0.5)); shx += Math.sin(t * 71) * a; shy += Math.cos(t * 53) * a;}});
    const m = S.maps[c.m]; const pj = PJ[c.m];
    const pr = proyector(c);
    const k = 1 / c.z; // map px per screen px
    const sp = speaking(t);
    // whip transition blur
    let blur = 0; switches.forEach((s: number) => {const d = Math.abs(t - s); if (d < 0.18) blur = Math.max(blur, (1 - d / 0.18) * 18);});
    // vector shift (all-countries-move scenarios)
    let dlat = 0; EV.forEach((e) => {if (e.k === 'shift' && t >= e.ta) dlat = e.dlat * s5((t - e.ta) / ((e.tb ?? e.ta + 2) - e.ta));});

    const vis = (e: any) => (e.m ?? 0) === c.m && t >= e.ta - 0.001 && (e.tb === undefined || e.k === 'route' || e.k === 'ring' || t < e.tb + (e.out ?? 0.3));
    const fadeOut = (e: any) => (e.tb !== undefined && e.k !== 'route' && e.k !== 'ring' ? 1 - cl((t - e.tb) / (e.out ?? 0.3)) : 1);

    // ---------- map plane ----------
    const plane = (
      <div style={{position: 'absolute', inset: 0, perspective: PERSP, perspectiveOrigin: `540px ${c.sy}px`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined, transform: `translate(${shx}px, ${shy}px)`}}>
        <div style={{position: 'absolute', left: 540, top: c.sy, width: 0, height: 0, transformOrigin: '0 0', transform: `rotateX(${c.inc}deg) rotateZ(${c.rot}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`}}>
          <Img src={staticFile('mesa.jpg')} style={{position: 'absolute', left: -m.W * 1.2, top: -m.H * 1.2, width: m.W * 3.4, height: m.H * 3.4, maxWidth: 'none'}} />
          <div style={{position: 'absolute', left: -14, top: -14, width: m.W + 28, height: m.H + 28, background: '#3b2416', boxShadow: '0 30px 60px rgba(0,0,0,0.55)'}} />
          {m.sea ? <div style={{position: 'absolute', left: 0, top: 0, width: m.W, height: m.H, background: 'radial-gradient(circle at 50% 40%, #4f9fd0, #2c6fa3)'}} /> : <Img src={staticFile(m.img)} style={{position: 'absolute', left: 0, top: 0, width: m.W, height: m.H, maxWidth: 'none'}} />}
          <svg width={m.W} height={m.H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            {LAND && m.sea && <>
              {dlat !== 0 && <path d={polyPath(c.m, (m as any).land)} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={3 * k} strokeDasharray={`${10 * k} ${8 * k}`} />}
              <path d={polyPath(c.m, (m as any).land, dlat)} fill="#8fbf6a" stroke="#3d5a2a" strokeWidth={2.5 * k} />
            </>}
            {EV.map((e, i) => {
              if (!vis(e)) return null;
              const fo = fadeOut(e);
              if (e.k === 'area') {
                const u = ease((t - e.ta) / (e.fade ?? 0.45));
                return <path key={i} d={AREA[i]} fill={e.col ?? '#e33'} fillOpacity={(e.op ?? 0.55) * u * fo} stroke={e.line ?? e.col ?? '#e33'} strokeOpacity={u * fo * (e.so ?? 1)} strokeWidth={(e.sw ?? 4) * k} strokeLinejoin="round" />;
              }
              if (e.k === 'route') {
                const r = RUT.get(i)!; const u = s5((t - e.ta) / ((e.tb ?? e.ta + 1) - e.ta));
                const w = (e.w ?? 9) * k;
                return <g key={i}>
                  <path d={pathTo(r, u)} fill="none" stroke={O} strokeWidth={w + 6 * k} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.55} />
                  <path d={pathTo(r, u)} fill="none" stroke={e.col ?? '#ffd23f'} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={e.dash ? `${w * 2.2} ${w * 1.6}` : undefined} />
                </g>;
              }
              if (e.k === 'ring') {
                const n = e.n ?? 1; const span = (e.tb ?? e.ta + 2) - e.ta;
                return <g key={i}>{Array.from({length: n}, (_, j) => {
                  const u = cl((t - e.ta - j * span * 0.12) / span); if (u <= 0) return null;
                  const rk = mez(e.r0 ?? 0, e.r1, ease(u));
                  const pts = Array.from({length: 72}, (_, q) => dest(e.c, q * 5, Math.max(1, rk)));
                  const d = polyPath(c.m, [pts]);
                  const op = e.keep ? 1 : 1 - Math.pow(u, 3);
                  return <path key={j} d={d} fill={e.fill ?? 'none'} fillOpacity={0.18 * op} stroke={e.col ?? '#fff'} strokeOpacity={op} strokeWidth={(e.w ?? 7) * k} />;
                })}</g>;
              }
              return null;
            })}
          </svg>
        </div>
      </div>
    );

    // ---------- billboards (screen space) ----------
    const bill: React.ReactNode[] = [];
    const scr = (q: LL, mi: number) => {const p = PJ[mi](q[0], q[1]); return pr(p[0], p[1]);};
    // pins & icons & route heads
    EV.forEach((e, i) => {
      if (!vis(e)) return;
      const fo = fadeOut(e);
      if (e.k === 'pin') {
        const s = scr(e.p, e.m ?? 0); if (!s.ok) return;
        const u = back((t - e.ta) / 0.35);
        bill.push(<div key={'p' + i} style={{position: 'absolute', left: s.x, top: s.y, transform: `translate(-50%,-11px) scale(${u})`, transformOrigin: '50% 11px', opacity: fo, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{width: 22, height: 22, borderRadius: 11, background: e.dot ?? '#ffd23f', border: `5px solid ${O}`}} />
          {e.text && <div style={{fontFamily: 'Luckiest Guy', fontSize: e.fs ?? 38, color: e.tc ?? '#fff', background: e.col ?? '#e8333a', border: `5px solid ${O}`, borderRadius: 14, padding: '6px 14px 0', whiteSpace: 'nowrap', boxShadow: `0 5px 0 ${O}`, marginTop: 6}}>{e.text}</div>}
        </div>);
      }
      if (e.k === 'icon') {
        let q: LL = e.p;
        if (e.to) {const u = s5((t - R(e.ma ?? e.a)) / (R(e.mb ?? e.b) - R(e.ma ?? e.a))); q = [mez(e.p[0], e.to[0], u), mez(e.p[1], e.to[1], u)];}
        const s = scr(q, e.m ?? 0); if (!s.ok) return;
        const u = back((t - e.ta) / 0.35); const bob = Math.sin(t * 5 + i) * 5;
        bill.push(<div key={'i' + i} style={{position: 'absolute', left: s.x, top: s.y + bob, transform: `translate(-50%,-60%) scale(${u})`, opacity: fo, filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.35))'}}><Icon name={e.name} size={e.size ?? 90} flip={e.flip} rot={e.rot} /></div>);
      }
      if (e.k === 'route' && e.head) {
        const r = RUT.get(i)!; const u = s5((t - e.ta) / ((e.tb ?? e.ta + 1) - e.ta));
        if (t > (e.tb ?? 0) + (e.hold ?? 0.6) && !e.keephead) return;
        const h = along(r, u); const s = pr(h.x, h.y); if (!s.ok) return;
        const sx2 = pr(h.x + h.dx * 0.01, h.y + h.dy * 0.01); const left = sx2.x < s.x;
        if (e.head.icon) bill.push(<div key={'h' + i} style={{position: 'absolute', left: s.x, top: s.y, transform: 'translate(-50%,-70%)', filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.35))'}}><Icon name={e.head.icon} size={e.head.size ?? 100} flip={e.head.noflip ? false : (e.head.faceLeft ? !left : left)} /></div>);
      }
    });
    // balls
    Object.entries(S.balls).forEach(([id, b]: [string, any]) => {
      if ((b.m ?? 0) !== c.m) return;
      const a = b.a !== undefined ? R(b.a) : -1, z = b.b !== undefined ? R(b.b) : 1e9;
      if (t < a || t > z + 0.3) return;
      let q: LL = b.at; let hop = 0;
      // follow a route head
      if (b.ride !== undefined) {const e = EV[b.ride]; const r = RUT.get(b.ride)!; const u = s5((t - e.ta) / ((e.tb ?? e.ta + 1) - e.ta)); const h = along(r, u); const s = pr(h.x, h.y); if (!s.ok) return; return pushBall(id, b, s.x, s.y - (b.R ?? 62) * 0.7 - Math.abs(Math.sin(t * 9)) * 10, a, z);}
      (b.moves ?? []).forEach((mv: any) => {const ta = R(mv.a), tb = R(mv.b); if (t >= ta) {const u = s5((t - ta) / (tb - ta)); q = [mez(q[0], mv.to[0], u), mez(q[1], mv.to[1], u)]; if (t < tb && mv.hop !== false) hop = Math.abs(Math.sin(((t - ta) / (tb - ta)) * Math.PI * (mv.hops ?? 3))) * 40;}});
      const s = scr(q, b.m ?? 0); if (!s.ok) return;
      pushBall(id, b, s.x, s.y - (b.R ?? 62) * 0.75 - hop, a, z);
    });
    function pushBall(id: string, b: any, x: number, y: number, a: number, z: number) {
      const Rr = b.R ?? 62;
      const ent = a < 0 ? 1 : back((t - a) / 0.4); const sal = 1 - cl((t - z) / 0.3);
      const habla = sp?.who === id;
      let cara: Cara = b.face ?? 'neutral';
      (b.faces ?? []).forEach(([ref, fc]: [any, Cara]) => {if (t >= R(ref)) cara = fc;});
      if (habla && b.talkFace) cara = b.talkFace;
      const boca = habla ? 0.35 + 0.65 * Math.abs(Math.sin(t * 17 + Math.sin(t * 5))) : 0;
      const sc = ent * sal * (habla ? 1.08 : 1);
      bill.push(<div key={'b' + id} style={{position: 'absolute', left: 0, top: 0, transform: `scale(1)`}}>
        <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `scale(${sc})`}}>
          <Bola t={t} x={0} y={0} R={Rr} relleno={Flagfill(b.f)} cara={cara} habla={habla} boca={boca} mirar={b.mirar ?? Math.sin(t * 1.3 + id.length) * 0.5} semilla={id.charCodeAt(0) % 7} delante={b.hat ? Hat(b.hat) : undefined} manos={b.manos} agita={habla && !!b.agita} sudor={b.sudor} />
        </div>
      </div>);
    }

    // onomatopoeias, flashes, cards
    const fx: React.ReactNode[] = [];
    EV.forEach((e, i) => {
      if (e.k === 'boom' && t >= e.ta && t < e.ta + 1.3) {
        let x = e.xy ? e.xy[0] : 540, y = e.xy ? e.xy[1] : 760;
        if (e.p) {const s = scr(e.p, e.m ?? 0); x = s.x; y = s.y - 120;}
        const u = back((t - e.ta) / 0.3), out = cl((t - e.ta - 0.95) / 0.35);
        const size = e.size ?? 130;
        fx.push(<div key={'o' + i} style={{position: 'absolute', left: cl(x, 220, 860), top: cl(y, 520, 1250), transform: `translate(-50%,-50%) rotate(${e.rot ?? -8}deg) scale(${u * (1 + out * 0.2)})`, opacity: 1 - out, fontFamily: 'Luckiest Guy', fontSize: size, color: e.col ?? '#ffd23f', WebkitTextStroke: `${size * 0.07}px ${O}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.08}px 0 ${O}`, whiteSpace: 'nowrap'}}>{e.text}</div>);
      }
      if (e.k === 'flash' && t >= e.ta && t < e.ta + 0.35) fx.push(<AbsoluteFill key={'f' + i} style={{background: e.col ?? '#fff', opacity: 0.5 * (1 - (t - e.ta) / 0.35)}} />);
      if (e.k === 'card' && t >= e.ta && t < (e.tb ?? e.ta + 1.5) + 0.25) {
        const u = back((t - e.ta) / 0.35), out = cl((t - (e.tb ?? e.ta + 1.5)) / 0.25);
        fx.push(<div key={'c' + i} style={{position: 'absolute', left: 540, top: e.y ?? 700, transform: `translate(-50%,-50%) rotate(-3deg) scale(${u * (1 - out)})`, textAlign: 'center'}}>
          {e.top && <div style={{display: 'inline-block', fontFamily: 'Luckiest Guy', fontSize: 46, color: '#fff', background: e.col ?? '#ff3b1f', border: `6px solid ${O}`, borderRadius: 14, padding: '8px 22px 0', boxShadow: `0 6px 0 ${O}`, whiteSpace: 'nowrap'}}>{e.top}</div>}
          <div style={{fontFamily: 'Luckiest Guy', fontSize: e.fs ?? 120, color: e.bc ?? '#fff4e0', WebkitTextStroke: `9px ${O}`, paintOrder: 'stroke fill', textShadow: `0 10px 0 ${O}`, lineHeight: 1.02, marginTop: 6, whiteSpace: 'nowrap'}}>{e.big}</div>
        </div>);
      }
    });

    // ---------- HUD ----------
    const titleOut = cl((t - (S.counter ? R(S.counter.from ?? 4) : 4.2) + 0.3) / 0.3);
    const title = titleOut < 1 && (
      <div style={{position: 'absolute', left: 0, right: 0, top: 150 - titleOut * 300, textAlign: 'center', transform: `scale(${1 + Math.sin(t * 4) * 0.015})`}}>
        {S.title.map((ln, i) => (
          <div key={i} style={{fontFamily: 'Luckiest Guy', fontSize: ln.length > 16 ? 82 : 98, lineHeight: 1.02, color: S.tcol[i] ?? '#fff4e0', WebkitTextStroke: `9px ${O}`, paintOrder: 'stroke fill', textShadow: `0 9px 0 ${O}`, padding: '0 30px'}}>{ln}</div>
        ))}
      </div>
    );
    let counter: React.ReactNode = null;
    if (S.counter) {
      const C = S.counter; const from = R(C.from ?? 4);
      if (t >= from - 0.2) {
        const ent = back((t - from + 0.2) / 0.4);
        const ks = C.keys.map(([ref, v]: [any, any]) => [R(ref), v]);
        let val: any = ks[0][1]; let pop = 0;
        for (let i = 0; i < ks.length; i++) {
          const [tk, v] = ks[i]; if (t < tk) break;
          if (typeof v === 'number' && i > 0 && typeof ks[i - 1][1] === 'number') {const dd = C.tw ?? 0.8; val = mez(ks[i - 1][1], v, ease((t - tk) / dd));}
          else val = v;
          pop = Math.max(pop, 1 - cl((t - tk) / 0.3));
        }
        const fmt = (v: any) => {
          if (typeof v !== 'number') return v;
          if (C.fmt === 'year') {const y = Math.round(v); return y < 0 ? `${-y} BC` : y < 1000 ? `${y} AD` : `${y}`;}
          const n = C.dec ? v.toFixed(C.dec) : Math.round(v).toLocaleString('en-US');
          return `${C.pre ?? ''}${n}${C.suf ?? ''}`;
        };
        counter = (
          <div style={{position: 'absolute', left: '50%', top: 120, transform: `translateX(-50%) scale(${ent * (1 + pop * 0.08)})`, transformOrigin: '50% 0', textAlign: 'center'}}>
            <div style={{background: 'linear-gradient(180deg,#3a2219,#22130e)', border: '6px solid #ffd23f', borderRadius: 22, boxShadow: `0 8px 0 ${O}, 0 0 0 4px ${O}`, padding: '10px 34px 4px', minWidth: 420}}>
              <div style={{fontFamily: 'Luckiest Guy', fontSize: 34, color: '#ffcf8a', whiteSpace: 'nowrap'}}>{C.label}</div>
              <div style={{fontFamily: 'Luckiest Guy', fontSize: 92, lineHeight: 1.0, color: pop > 0.4 ? '#ffd23f' : '#fff4e0', whiteSpace: 'nowrap'}}>{fmt(val)}</div>
            </div>
            {S.hypo && <div style={{display: 'inline-block', marginTop: 12, fontFamily: 'Rubik', fontWeight: 900, fontSize: 26, color: O, background: '#ffd23f', border: `4px solid ${O}`, borderRadius: 10, padding: '2px 14px'}}>{S.hypo}</div>}
          </div>
        );
      }
    }
    // captions
    let cap: React.ReactNode = null;
    if (sp) {
      const ln = S.lines[sp.i]; const all = ln.text.split(' '); const W = S.words[sp.i];
      const curA = Math.max(0, W.filter((w) => t - T0[sp.i] >= w - 0.03).length - 1);
      // chunks of max 4 words / 20 chars, show the chunk holding the current word
      const ch: number[][] = []; let c0: number[] = [];
      all.forEach((w, j) => {const len = c0.reduce((a, k) => a + all[k].length + 1, 0); if (c0.length && (c0.length >= 4 || len + w.length > 20)) {ch.push(c0); c0 = [];} c0.push(j);});
      if (c0.length) ch.push(c0);
      const chunk = ch.find((c) => c.includes(curA)) ?? ch[0];
      const ws = chunk.map((k) => all[k]); const cur = curA - chunk[0];
      const tc = T0[sp.i] + (W[chunk[0]] ?? 0); const u = back((t - tc) / 0.18);
      cap = (
        <div style={{position: 'absolute', left: 50, right: 50, top: 1445, transform: `translateY(-50%) scale(${0.85 + 0.15 * u})`, textAlign: 'center', fontFamily: 'Rubik', fontWeight: 900, fontSize: 84, lineHeight: 1.08, textTransform: 'uppercase'}}>
          {ws.map((w, j) => <span key={j} style={{color: j === cur ? '#ffd23f' : '#fff', WebkitTextStroke: `14px ${O}`, paintOrder: 'stroke fill', display: 'inline-block', marginRight: 22, transform: j === cur ? 'scale(1.08)' : undefined}}>{w}</span>)}
        </div>
      );
    }
    // closing question card
    const qa = T0[S.lines.length - 1];
    const close = t >= qa - 0.1 && (
      <div style={{position: 'absolute', left: 540, top: 1180, transform: `translate(-50%,-50%) rotate(-3deg) scale(${back((t - qa + 0.1) / 0.35) * (1 + Math.sin(t * 7) * 0.03)})`}}>
        <div style={{fontFamily: 'Luckiest Guy', fontSize: 64, color: O, background: '#ffd23f', border: `7px solid ${O}`, borderRadius: 20, padding: '14px 30px 4px', boxShadow: `0 9px 0 ${O}`, whiteSpace: 'nowrap'}}>{S.close}</div>
      </div>
    );

    return (
      <AbsoluteFill style={{background: '#2a1a10', overflow: 'hidden'}}>
        {plane}
        <AbsoluteFill style={{transform: `translate(${shx}px, ${shy}px)`, filter: blur > 0.5 ? `blur(${blur * 0.6}px)` : undefined}}>{bill}</AbsoluteFill>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.45) 100%)'}} />
        {fx}
        {title}
        {counter}
        {close}
        {cap}
      </AbsoluteFill>
    );
  };
  return {Comp, DUR};
};
