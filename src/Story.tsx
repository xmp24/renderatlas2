// Motor genérico de Shorts-historia (adaptado del motor de shorts-paises): mapa inclinado, bolas, rutas, anillos, marcador, subtítulos.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Bola} from './demos/comun';
import {Cara} from './Ball';
import {Pais} from './flags';
import {Accesorios} from './Accesorios';
import {FLAG} from './banderas';
const O = '#1d1410';
type K4 = [number, number, number, number];
export type Spec = {id: string; dur: number; W: number; H: number; lines: {who: string; t0: number; t1: number; w: [string, number][]}[];
  actors: {k: string; flag: string; R: number; keys: K4[]; faces: [number, string][]; tag?: string; t0?: number; t1?: number; acc?: boolean; walk?: number; flip?: boolean}[];
  cams: [number, number, number, number, number, number, number][]; // t, X, Y, z, inc, rot, d
  shapes: {d: string; fill: string; fill2?: string; stroke?: string; sw?: number; t0: number; t1: number; op: number; cx?: number; cy?: number; s0?: number; s1?: number; ts?: [number, number]; mv?: number[]; swm?: number; tc?: [number, number]; dash?: boolean; pulse?: boolean}[];
  routes: {pts: [number, number][]; t0: number; t1: number; color: string; w: number; dash?: boolean; fade?: number}[];
  rings: {X: number; Y: number; r: number; r0?: number; t0: number; t1: number; color: string; n?: number; fill?: boolean}[];
  icons: {kind: string; keys: K4[]; t0: number; t1: number; s: number}[];
  labels: {text: string; sub?: string; X: number; Y: number; t0: number; t1: number; color?: string}[];
  counters: {label: string; keys: [number, number][]; unit: string; t0: number; t1: number; dec?: number; step?: boolean; color?: string}[];
  pops: {text: string; t: number; d?: number; color?: string; size?: number; y?: number; burst?: boolean}[];
  title: {l1: string; l2: string; c2: string[]; until: number; size2?: number};
  q: {text: string; t: number}; shake: [number, number][]; flash: number[]; waves: [number, number][]; sea?: string};
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = (v: number) => {const x = cl(v); return x * x * (3 - 2 * x);};
const suave5 = (v: number) => {const x = cl(v); return x * x * x * (x * (6 * x - 15) + 10);};
const back = (v: number) => {const x = cl(v), c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);};
const mez = (a: number, b: number, u: number) => a + (b - a) * u;
const rnd = (s: number) => {const x = Math.sin(s * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x);};
const pulso = (t: number, t0: number, d = 0.35) => (t >= t0 && t < t0 + d ? Math.sin(((t - t0) / d) * Math.PI) : 0);
const miles = (n: number, dec = 0) => {const s = n.toFixed(dec).split('.'); return s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (s[1] ? ',' + s[1] : '');};
const PERSP = 1700;
type Cam = {x: number; y: number; z: number; inc: number; rot: number};
const camCruda = (S: Spec, t: number): Cam => {
  const k0 = S.cams[0]; let c: Cam = {x: k0[1], y: k0[2], z: k0[3], inc: k0[4], rot: k0[5]};
  for (let i = 1; i < S.cams.length; i++) {const k = S.cams[i]; if (t <= k[0]) break; const u = suave5((t - k[0]) / k[6]); c = {x: mez(c.x, k[1], u), y: mez(c.y, k[2], u), z: c.z * Math.pow(k[3] / c.z, u), inc: mez(c.inc, k[4], u), rot: mez(c.rot, k[5], u)};}
  return c;
};
const camDe = (S: Spec, t: number): Cam => {
  const r = {x: 0, y: 0, z: 0, inc: 0, rot: 0}; let n = 0;
  for (let k = -6; k <= 6; k++) {const c = camCruda(S, Math.max(0, t + k * 0.03)), w = Math.exp(-(k * k) / 14); n += w; r.x += c.x * w; r.y += c.y * w; r.z += Math.log(c.z) * w; r.inc += c.inc * w; r.rot += c.rot * w;}
  // empuje lento constante: la cámara nunca está quieta
  const last = S.cams.filter((k) => k[0] <= t).pop()!, ds = t - last[0];
  return {x: r.x / n + Math.sin(t * 0.7) * 6 / Math.exp(r.z / n), y: r.y / n, z: Math.exp(r.z / n) * (1 + 0.018 * Math.min(ds, 4)), inc: r.inc / n, rot: r.rot / n + Math.sin(t * 0.8) * 0.6};
};
const SY = 960;
const proyector = (c: Cam) => {
  const r = (c.rot * Math.PI) / 180, i = (c.inc * Math.PI) / 180, cr = Math.cos(r), sr = Math.sin(r), ci = Math.cos(i), si = Math.sin(i);
  return (X: number, Y: number, h = 0) => {
    const dx = (X - c.x) * c.z, dy = (Y - c.y) * c.z, x = dx * cr - dy * sr, y = dx * sr + dy * cr, hh = h;
    const zc = y * si + hh * ci, den = Math.max(220, PERSP - zc), f = PERSP / den;
    return {x: 540 + x * f, y: SY + (y * ci - hh * si) * f, e: f * c.z};
  };
};
const enKeys = (keys: K4[], t: number) => {
  if (t <= keys[0][0]) return {X: keys[0][1], Y: keys[0][2], h: keys[0][3], mv: 0, dir: 0};
  for (let i = 1; i < keys.length; i++) {const a = keys[i - 1], b = keys[i]; if (t < b[0]) {const u = (t - a[0]) / Math.max(0.001, b[0] - a[0]), m = a[1] !== b[1] || a[2] !== b[2]; return {X: mez(a[1], b[1], u), Y: mez(a[2], b[2], u), h: mez(a[3], b[3], u), mv: m ? 1 : 0, dir: Math.sign(b[1] - a[1])};}}
  const z = keys[keys.length - 1]; return {X: z[1], Y: z[2], h: z[3], mv: 0, dir: 0};
};
const paso = (fs: [number, string][], t: number) => {let c = fs[0][1]; for (const [q, f] of fs) if (t >= q) c = f; return c;};
// ---------- iconos (de pie sobre el mapa) ----------
const Icono: React.FC<{k: string; s: number; t: number}> = ({k, s, t}) => {
  const st = {stroke: O, strokeWidth: 5, strokeLinejoin: 'round' as const};
  switch (k) {
    case 'volcan': return <g transform={`scale(${s})`}><path d="M-110,0 L-30,-120 L30,-120 L110,0 Z" fill="#7a5a3c" {...st} /><path d="M-30,-120 L-14,-96 L2,-118 L16,-94 L30,-120 Z" fill="#e8502a" {...st} />{[0, 1, 2, 3, 4].map((i) => {const f = (t * 0.9 + i / 5) % 1; return <circle key={i} cx={Math.sin(i * 2.1 + t) * 30 * f} cy={-130 - f * 170} r={26 + f * 40} fill="#8d8d8d" opacity={0.75 * (1 - f)} />;})}</g>;
    case 'barco': return <g transform={`scale(${s}) rotate(${Math.sin(t * 2) * 4})`}><path d="M-80,-10 L80,-10 L60,30 L-62,30 Z" fill="#c8452c" {...st} /><rect x={-50} y={-62} width={34} height={52} fill="#3f8df0" {...st} /><rect x={-12} y={-62} width={34} height={52} fill="#ffd84a" {...st} /><rect x={26} y={-62} width={34} height={52} fill="#1fae6a" {...st} /><rect x={-74} y={-96} width={22} height={86} fill="#fff6df" {...st} /></g>;
    case 'huracan': return <g transform={`scale(${s}) rotate(${-t * 400})`}>{[0, 1, 2].map((i) => <path key={i} transform={`rotate(${i * 120})`} d="M0,0 Q70,-20 90,-90 Q60,-30 0,-14 Z" fill="#e9f2f7" {...st} strokeWidth={4} />)}<circle r={22} fill="#7aa7c9" {...st} /></g>;
    case 'casa': return <g transform={`scale(${s})`}><rect x={-40} y={-50} width={80} height={50} fill="#fff6df" {...st} /><path d="M-52,-48 L0,-92 L52,-48 Z" fill="#c8452c" {...st} /><rect x={-10} y={-30} width={20} height={30} fill="#7a5a3c" {...st} strokeWidth={3} /></g>;
    case 'estrella': return <g transform={`scale(${s}) rotate(${Math.sin(t * 3) * 8})`}><path d={Array.from({length: 10}, (_, i) => {const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 26 : 62; return `${i ? 'L' : 'M'}${Math.cos(a) * r},${Math.sin(a) * r - 70}`;}).join('') + 'Z'} fill="#ffd84a" {...st} /></g>;
    case 'pino': return <g transform={`scale(${s})`}><rect x={-8} y={-30} width={16} height={30} fill="#7a5a3c" {...st} strokeWidth={3} /><circle cy={-62} r={40} fill="#2f8a3e" {...st} /></g>;
    case 'camion': return <g transform={`scale(${s})`}><rect x={-70} y={-60} width={90} height={50} fill="#3f8df0" {...st} /><rect x={20} y={-46} width={44} height={36} fill="#ffd84a" {...st} /><circle cx={-44} cy={-8} r={13} fill="#333" {...st} /><circle cx={42} cy={-8} r={13} fill="#333" {...st} /></g>;
    case 'avion': return <g transform={`scale(${s}) rotate(-8)`}><path d="M-90,-6 Q-90,-22 -60,-22 L70,-22 Q96,-16 96,-6 Q96,4 70,8 L-60,8 Q-90,8 -90,-6 Z" fill="#fff" {...st} /><path d="M-10,-18 L-40,-70 L-14,-70 L30,-18 Z M-10,4 L-40,50 L-14,50 L30,4 Z M-70,-20 L-86,-52 L-70,-52 L-52,-20 Z" fill="#d9e3ea" {...st} /></g>;
    case 'taza': return <g transform={`scale(${s})`}><path d="M-46,-80 L46,-80 L36,0 L-36,0 Z" fill="#fff6df" {...st} /><path d="M46,-66 Q78,-60 66,-34 Q58,-20 40,-24" fill="none" {...st} strokeWidth={9} /><ellipse cx={0} cy={-80} rx={46} ry={10} fill="#5a3418" {...st} />{[0, 1, 2].map((i) => {const f = (t * 0.8 + i / 3) % 1; return <path key={i} d={`M${-20 + i * 20},${-96 - f * 70} q10,-14 0,-28`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={1 - f} />;})}</g>;
    case 'ola': return <g transform={`scale(${s})`}><path d="M-100,0 Q-60,-120 20,-110 Q80,-100 60,-40 Q30,-80 0,-50 Q-20,-20 10,0 Z" fill="#3f8df0" {...st} /></g>;
    case 'bandera': return <g transform={`scale(${s})`}><line x1={0} y1={0} x2={0} y2={-150} {...st} strokeWidth={8} /><path d={`M0,-150 Q40,${-160 + Math.sin(t * 6) * 8} 80,-150 L80,-100 Q40,${-110 + Math.sin(t * 6) * 8} 0,-100 Z`} fill="#e4233b" {...st} /></g>;
    default: return null;
  }
};
// komodo: lagarto con cara
const Komodo: React.FC<{s: number; t: number; nada: number; cara: string}> = ({s, t, nada, cara}) => {
  const st = {stroke: O, strokeWidth: 6, strokeLinejoin: 'round' as const}, w = Math.sin(t * 9) * 14;
  return <g transform={`scale(${s})`}>
    <path d={`M-60,-20 Q-130,${-10 + w} -170,${10 - w}`} fill="none" stroke={O} strokeWidth={30} strokeLinecap="round" /><path d={`M-60,-20 Q-130,${-10 + w} -170,${10 - w}`} fill="none" stroke="#7b8b3e" strokeWidth={20} strokeLinecap="round" />
    {[-1, 1].map((l) => <ellipse key={l} cx={-20 + l * 30} cy={8} rx={16} ry={9} fill="#6c7a34" {...st} transform={`rotate(${Math.sin(t * 9 + l) * 30} ${-20 + l * 30} 0)`} />)}
    <ellipse cx={-10} cy={-24} rx={78} ry={34} fill="#7b8b3e" {...st} /><ellipse cx={70} cy={-40} rx={46} ry={30} fill="#869a44" {...st} />
    <path d={cara === 'miedo' || cara === 'grito' ? 'M96,-30 Q112,-16 96,-10' : 'M88,-26 Q104,-20 114,-30'} fill={cara === 'grito' ? '#7a1f1f' : 'none'} {...st} strokeWidth={4} />
    <circle cx={74} cy={-54} r={13} fill="#fff" {...st} strokeWidth={4} /><circle cx={78 + (cara === 'pasota' ? 0 : 3)} cy={cara === 'pasota' ? -60 : -54} r={6} fill={O} />
    {cara === 'cansado' && <path d="M62,-62 L86,-58" {...st} strokeWidth={5} />}
    {nada > 0 && <g opacity={nada}><ellipse cx={0} cy={0} rx={150} ry={22} fill="none" stroke="#e8f8ff" strokeWidth={8} strokeDasharray="30 20" strokeDashoffset={-t * 120} /></g>}
  </g>;
};
const Etiq: React.FC<{x: number; y: number; text: string; sub?: string; e: number; color?: string}> = ({x, y, text, sub, e, color}) => (
  <div style={{position: 'absolute', left: cl(x, 200, 880), top: cl(y, 380, 1380), transform: `translate(-50%,-50%) scale(${e}) rotate(${Math.sin(x) * 2}deg)`, background: '#fff6df', border: `6px solid ${O}`, borderRadius: 16, padding: '8px 22px 4px', textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 10px 18px rgba(0,0,0,.35)'}}>
    <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: sub ? 32 : 44, color: color ?? '#b3201f', letterSpacing: 1}}>{text}</div>
    {sub && <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 52, lineHeight: 1, color: O}}>{sub}</div>}
  </div>
);
const Subs: React.FC<{S: Spec; t: number}> = ({S, t}) => {
  const m = S.lines.find((q) => t >= q.t0 - 0.03 && t < q.t1 + 0.12); if (!m) return null;
  const ws = m.w; const grupos: number[][] = [[]];
  ws.forEach(([w], i) => {const u = grupos[grupos.length - 1], n = u.reduce((a, k) => a + ws[k][0].length + 1, 0); if (u.length && (n + w.length > 18 || /[.?!…,]$/.test(ws[i - 1][0]))) grupos.push([i]); else u.push(i);});
  let g = grupos[0]; for (const q of grupos) if (t >= ws[q[0]][1] - 0.04) g = q;
  const e = back((t - ws[g[0]][1] + 0.06) / 0.18);
  return <div style={{position: 'absolute', left: 50, right: 50, top: 1430, textAlign: 'center', transform: `scale(${0.82 + 0.18 * e})`, fontFamily: 'Rubik', fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: '#fff', WebkitTextStroke: `16px ${O}`, paintOrder: 'stroke fill', textShadow: '0 8px 18px rgba(0,0,0,.35)'}}>
    {g.map((i) => {const tw = ws[i][1], nx = ws[i + 1]?.[1] ?? m.t1 + 0.1, act = t >= tw - 0.04 && t < nx; return <span key={i} style={{display: 'inline-block', margin: '0 .13em', color: act ? '#ffd84a' : '#fff', transform: `translateY(${-pulso(t, tw, 0.2) * 9}px)`}}>{ws[i][0]}</span>;})}
  </div>;
};
export const Story: React.FC<{S: Spec; t: number}> = ({S, t}) => {
  const c = camDe(S, t), pr = proyector(c);
  const golpe = S.shake.reduce((a, [q, f]) => a + (t > q ? Math.exp(-(t - q) * 8) * Math.sin((t - q) * 50) * f : 0), 0);
  const hab = S.lines.find((m) => t >= m.t0 && t <= m.t1);
  const boca = cl(0.4 + 0.35 * Math.sin(t * 23) + 0.25 * Math.sin(t * 37 + 1), 0.06);
  const items: {o: number; n: React.ReactNode}[] = [];
  S.actors.forEach((a, ai) => {
    if ((a.t0 !== undefined && t < a.t0) || (a.t1 !== undefined && t > a.t1)) return;
    const p = enKeys(a.keys, t), ap = a.t0 !== undefined ? back((t - a.t0) / 0.35) : 1, de = a.t1 !== undefined ? 1 - suave((t - a.t1 + 0.25) / 0.25) : 1;
    const habla = hab?.who === a.k, hop = p.mv ? Math.abs(Math.sin(t * (a.walk ?? 9))) * 26 : habla ? Math.abs(Math.sin(t * 7)) * 8 : 0;
    const g = pr(p.X, p.Y, 0), q = pr(p.X, p.Y, p.h + hop); if (q.x < -400 || q.x > 1480 || q.y < -400 || q.y > 2300) return;
    const R = a.R * cl(Math.pow(q.e, 0.45), 0.55, 1.7) * ap * de; if (R < 2) return;
    const cara = paso(a.faces, t) as Cara, som = Math.max(0.3, 1 - p.h / 700);
    items.push({o: g.y, n: <React.Fragment key={a.k}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><ellipse cx={g.x} cy={g.y} rx={R * 0.95 * som} ry={R * 0.33 * som} fill="#1a1208" opacity={0.34} /></svg>
      {a.flag === 'komodo' ? <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><g transform={`translate(${q.x} ${q.y - R * 0.3}) scale(${p.dir < 0 || a.flip ? -1 : 1} 1)`}><Komodo s={R / 60} t={t} nada={p.h < 1 && p.mv ? 1 : 0} cara={cara} /></g></svg> :
      <Bola t={t} x={q.x} y={q.y - R * 0.92} R={R} p={(FLAG[a.flag] ? 'es' : a.flag) as Pais} relleno={FLAG[a.flag]} cara={cara} habla={habla} boca={habla ? boca : 0} mirar={p.dir !== 0 ? p.dir * 0.8 : Math.sin(t * 1.4 + ai) * 0.4} semilla={ai} rot={p.mv ? Math.sin(t * 10) * 7 : Math.sin(t * 2.2 + ai) * 2.5} sudor={cara === 'nervioso' || cara === 'miedo' ? 1 : 0} manos={habla ? 0.75 : cara === 'grito' || cara === 'miedo' ? 1.1 : 0.3} agita={cara === 'grito'} delante={(rr) => a.acc !== false && !FLAG[a.flag] ? <Accesorios p={a.flag as Pais} R={rr} t={t} /> : null} />}
      {a.tag && <div style={{position: 'absolute', left: q.x, top: q.y + 8, transform: 'translate(-50%,0)', fontFamily: 'Rubik', fontWeight: 900, fontSize: Math.max(26, R * 0.42), color: '#fff', WebkitTextStroke: `8px ${O}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{a.tag}</div>}
    </React.Fragment>});
  });
  S.icons.forEach((ic, k) => {
    if (t < ic.t0 || t > ic.t1) return; const p = enKeys(ic.keys, t), g = pr(p.X, p.Y, 0), q = pr(p.X, p.Y, p.h);
    const s = ic.s * cl(Math.pow(q.e, 0.45), 0.55, 1.7) * back((t - ic.t0) / 0.35) * (1 - suave((t - ic.t1 + 0.25) / 0.25));
    items.push({o: g.y - 1, n: <svg key={'i' + k} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}><g transform={`translate(${q.x} ${q.y})${p.dir < 0 ? ' scale(-1 1)' : ''}`}><Icono k={ic.kind} s={s} t={t} /></g></svg>});
  });
  items.sort((a, b) => a.o - b.o);
  const ct = S.counters.find((c) => t > c.t0 - 0.1 && t < c.t1 + 0.4); let cv = 0, csalta = 0;
  if (ct) {const ks = ct.keys; if (t <= ks[0][0]) cv = ks[0][1]; else {cv = ks[ks.length - 1][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) {const u = (t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]); cv = ct.step ? ks[i - 1][1] : mez(ks[i - 1][1], ks[i][1], suave(u)); break;}} csalta = ks.reduce((a, k) => a + pulso(t, k[0], 0.3), 0);}
  const fin = S.dur;
  return (
    <AbsoluteFill style={{background: '#5d3b22', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${golpe * 0.5}px, ${golpe}px)`}}>
        <div style={{position: 'absolute', inset: 0, perspective: PERSP, perspectiveOrigin: `540px ${SY}px`}}>
          <div style={{position: 'absolute', left: 540, top: SY, width: 0, height: 0, transformOrigin: '0 0', transform: `rotateX(${c.inc}deg) rotateZ(${c.rot}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`}}>
            <Img src={staticFile('mesa.jpg')} style={{position: 'absolute', left: -3000, top: -3000, width: S.W + 6000, height: S.H + 6000, maxWidth: 'none'}} />
            <div style={{position: 'absolute', left: -60, top: -60, width: S.W + 120, height: S.H + 120, background: '#f6ecd2', boxShadow: '0 40px 120px rgba(0,0,0,.55)'}} />
            <Img src={staticFile(`s/${S.id}/map.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: S.W, height: S.H, maxWidth: 'none'}} />
            <svg width={S.W} height={S.H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              <rect x={-30} y={-30} width={S.W + 60} height={S.H + 60} fill="none" stroke="#8a6a3c" strokeWidth={10} />
              {S.waves.map(([X, Y], k) => {const d = Math.sin(t * 2.2 + k) * 10, g = 0.6 + rnd(k) * 0.6; return <path key={'o' + k} d={`M${X + d - 30 * g},${Y} q${15 * g},${-13 * g} ${30 * g},0 t${30 * g},0`} fill="none" stroke="#d6f0ff" strokeOpacity={0.3 + 0.2 * Math.sin(t * 3 + k * 2)} strokeWidth={4} strokeLinecap="round" />;})}
              {S.shapes.map((s, k) => {
                if (t < s.t0 - 0.05 || t > s.t1 + 0.4) return null;
                const e = suave((t - s.t0) / 0.4) * (1 - suave((t - s.t1) / 0.4)); if (e <= 0) return null;
                const sc = s.ts ? mez(s.s0 ?? 1, s.s1 ?? 1, suave((t - s.ts[0]) / (s.ts[1] - s.ts[0]))) : 1;
                const mv = s.mv ? suave5((t - s.mv[0]) / (s.mv[1] - s.mv[0])) : 0, dx = s.mv ? mez(s.mv[2], s.mv[4], mv) : 0, dy = s.mv ? mez(s.mv[3], s.mv[5], mv) : 0, lift = s.mv ? Math.sin(Math.PI * cl(mv)) : 0;
                const col = s.fill2 && s.tc ? (t > mez(s.tc[0], s.tc[1], 0.5) ? s.fill2 : s.fill) : s.fill, tcm = s.tc ? suave((t - s.tc[0]) / (s.tc[1] - s.tc[0])) : 0;
                const op = s.op * e * (s.pulse ? 0.75 + 0.25 * Math.sin(t * 8) : 1);
                const tr = `translate(${dx} ${dy}) translate(${s.cx ?? 0} ${s.cy ?? 0}) scale(${sc * (1 + lift * 0.06)}) translate(${-(s.cx ?? 0)} ${-(s.cy ?? 0)})`;
                return <g key={'s' + k} transform={tr}>
                  {lift > 0.02 && <path d={s.d} fill="#1a1208" opacity={0.3 * lift} transform={`translate(${30 * lift / c.z} ${40 * lift / c.z})`} />}
                  {s.fill2 && s.tc ? <><path d={s.d} fill={s.fill} opacity={op * (1 - tcm)} /><path d={s.d} fill={s.fill2} opacity={op * tcm} /></> : <path d={s.d} fill={col} opacity={op} />}
                  {s.stroke && <path d={s.d} fill="none" stroke={s.stroke} strokeWidth={s.swm ?? (s.sw ?? 5) / Math.max(0.15, c.z)} opacity={e} strokeDasharray={s.dash ? `${16 / c.z} ${12 / c.z}` : undefined} strokeDashoffset={s.dash ? -t * 40 / c.z : 0} strokeLinejoin="round" />}
                </g>;
              })}
              {S.rings.map((r, k) => {
                if (t < r.t0 || t > r.t1 + 0.6) return null; const u = cl((t - r.t0) / (r.t1 - r.t0)), op = 1 - suave((t - r.t1) / 0.6);
                return <g key={'r' + k} opacity={op}>{Array.from({length: r.n ?? 1}, (_, j) => {const uu = cl(u - j * 0.12); if (uu <= 0) return null; return <circle key={j} cx={r.X} cy={r.Y} r={mez(r.r0 ?? 0, r.r, suave(uu))} fill={r.fill && j === 0 ? r.color : 'none'} fillOpacity={0.18} stroke={r.color} strokeWidth={(10 - j * 2) / Math.max(0.15, c.z)} />;})}</g>;
              })}
              {S.routes.map((r, k) => {
                if (t < r.t0) return null; const u = suave(cl((t - r.t0) / (r.t1 - r.t0))); const L: number[] = [0];
                for (let i = 1; i < r.pts.length; i++) L.push(L[i - 1] + Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]));
                const tot = L[L.length - 1], lim = tot * u; let d = `M${r.pts[0][0]},${r.pts[0][1]}`;
                for (let i = 1; i < r.pts.length; i++) {if (L[i] <= lim) d += `L${r.pts[i][0]},${r.pts[i][1]}`; else {const f = (lim - L[i - 1]) / (L[i] - L[i - 1]); d += `L${mez(r.pts[i - 1][0], r.pts[i][0], f)},${mez(r.pts[i - 1][1], r.pts[i][1], f)}`; break;}}
                const fo = r.fade ? 1 - suave((t - r.fade) / 0.4) : 1; if (fo <= 0) return null; const w = r.w / Math.max(0.15, c.z);
                return <g key={'ru' + k} opacity={fo}><path d={d} fill="none" stroke={O} strokeWidth={w + 6 / Math.max(0.15, c.z)} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={r.color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={r.dash ? `${w * 1.6} ${w * 1.3}` : undefined} strokeDashoffset={r.dash ? -t * w * 6 : 0} /></g>;
              })}
            </svg>
          </div>
        </div>
        {items.map((i) => i.n)}
      </AbsoluteFill>
      {S.labels.map((l, k) => {if (t < l.t0 - 0.05 || t > l.t1 + 0.3) return null; const p = pr(l.X, l.Y, 0); return <Etiq key={'l' + k} x={p.x} y={p.y} text={l.text} sub={l.sub} color={l.color} e={back((t - l.t0) / 0.3) * (1 - suave((t - l.t1) / 0.25))} />;})}
      {S.pops.map((p, k) => {const d = t - p.t, D = p.d ?? 1.1; if (d < 0 || d > D) return null; return <React.Fragment key={'p' + k}>
        {p.burst && <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>{Array.from({length: 14}, (_, j) => {const a = (j / 14) * Math.PI * 2, e = suave(d / 0.5), R = 120 + e * 380, y0 = (p.y ?? 1150) + 60; return <line key={j} x1={540 + Math.cos(a) * R} y1={y0 + Math.sin(a) * R * 0.6} x2={540 + Math.cos(a) * (R + 120)} y2={y0 + Math.sin(a) * (R + 120) * 0.6} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={1 - cl(d / 0.6)} />;})}</svg>}
        <div style={{position: 'absolute', left: 20, right: 20, top: p.y ?? 1150, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: p.size ?? 120, lineHeight: 1, color: p.color ?? '#ffd84a', WebkitTextStroke: `${(p.size ?? 120) / 6}px ${O}`, paintOrder: 'stroke fill', transform: `rotate(-5deg) scale(${back(d / 0.2) * (1 - suave((d - D + 0.2) / 0.2))})`, whiteSpace: 'pre-line'}}>{p.text}</div></React.Fragment>;})}
      <AbsoluteFill style={{background: '#fff', opacity: S.flash.reduce((a, q) => a + (t >= q ? 0.7 * (1 - cl((t - q) / 0.16)) : 0), 0)}} />
      {ct && t > ct.t0 - 0.1 && t < ct.t1 + 0.4 && (() => {const e = back((t - ct.t0) / 0.35) * (1 - suave((t - ct.t1) / 0.3)); return <div style={{position: 'absolute', left: 60, right: 60, top: 104, height: 200, transform: `translateY(${(1 - cl(e)) * -80}px) scale(${0.9 + 0.1 * cl(e)})`, opacity: cl(e * 2), background: 'rgba(255,247,226,.96)', border: `6px solid ${O}`, borderRadius: 28, boxShadow: '0 12px 24px rgba(0,0,0,.35)', fontFamily: 'Rubik', fontWeight: 900, color: O, textAlign: 'center'}}>
        <div style={{fontSize: 40, marginTop: 14, letterSpacing: 1}}>{ct.label}</div>
        <div style={{fontSize: 96, lineHeight: 1.05, color: ct.color ?? '#d62f2a', transform: `scale(${1 + csalta * 0.14})`, fontVariantNumeric: 'tabular-nums'}}>{miles(cv, ct.dec ?? 0)}<span style={{fontSize: 52, color: O}}> {ct.unit}</span></div>
      </div>;})()}
      {t < S.title.until + 0.3 && <div style={{position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', fontFamily: 'Luckiest Guy', fontSize: 76, lineHeight: 1.12, color: '#fff', WebkitTextStroke: `18px ${O}`, paintOrder: 'stroke fill', opacity: 1 - suave((t - S.title.until) / 0.25), textShadow: '0 12px 22px rgba(0,0,0,.4)', transform: `scale(${0.85 + 0.15 * back(t / 0.25)})`}}>{S.title.l1}<br /><span style={{fontSize: S.title.size2 ?? 104, position: 'relative', display: 'inline-block'}}>{S.title.l2}<span style={{position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', WebkitTextStroke: '0px transparent', textShadow: 'none', background: `linear-gradient(180deg, ${S.title.c2.map((c, i) => `${c} ${(i / S.title.c2.length) * 100}% ${((i + 1) / S.title.c2.length) * 100}%`).join(',')})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>{S.title.l2}</span></span></div>}
      {t > S.q.t && <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', transform: `scale(${back((t - S.q.t) / 0.3) * (1 - suave((t - fin + 0.3) / 0.2))})`}}><span style={{display: 'inline-block', background: '#ffd84a', border: `6px solid ${O}`, borderRadius: 26, padding: '14px 34px', fontFamily: 'Rubik', fontWeight: 900, fontSize: 56, lineHeight: 1.12, color: O, boxShadow: '0 10px 18px rgba(0,0,0,.35)', whiteSpace: 'pre-line', maxWidth: 900}}>{S.q.text}</span></div>}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(20,10,0,.42) 100%)'}} />
      <Subs S={S} t={t} />
    </AbsoluteFill>
  );
};
