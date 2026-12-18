// Nobody Celebrated New Year With USA: scene builders (Nation Games style)
import React from 'react';
import {Img, staticFile} from 'remotion';
import {geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import USJ from './usStates.json';
import {Char, LINES, SCENES, byId, clamp, eOut, eIO, back, lerp, hash, jump, travel, camKeys, Cam, W, H, INK, Expr, Line, sceneLines,
  Burst, Stamp, Confetti, Fireworks, Toast, FlagDot, NAME, CITY, clockAt, fmt, FLAGCOL, BOOM, FACTS, talking, optLine} from './NYCore';

export type P = {x: number; y: number; r: number};
export type Built = {cam: Cam; plate?: string; filter?: string; acts: Record<string, P>; world: React.ReactNode; screen?: React.ReactNode; noBubble?: boolean; shake?: number; bubScale?: number};
export const exprOf = (c: string, f: number, s: any, dflt: Expr = 'normal'): Expr => {
  let e: Expr = dflt;
  for (const l of sceneLines(s)) { if (l.start > f) break; if (l.spk === c && l.o.expr) e = l.o.expr; }
  if (talking(c, f) && e === 'normal') e = 'happy';
  return e;
};
const opt = (s: any, key: string) => sceneLines(s).find((l) => l.o[key] !== undefined);

// ---------------------------------------------------------------- small props
const Phone: React.FC<{x: number; y: number; f: number; k: number; ring?: boolean}> = ({x, y, f, k, ring}) => {
  if (k < 0) return null; const vib = k < 90 ? Math.sin(f * 2.2) * 5 : 0; const s = back(k / 10);
  return <svg style={{position: 'absolute', left: x - 40 + vib, top: y - 70, overflow: 'visible', transform: `scale(${s}) rotate(${vib * 1.5}deg)`}} width={80} height={140}>
    <rect x={4} y={4} width={72} height={132} rx={14} fill="#1d1d24" stroke={INK} strokeWidth={5} /><rect x={12} y={18} width={56} height={98} rx={6} fill={ring ? '#2fb344' : '#4fc3ff'} />
    {ring && <path d="M28,58 q12,-14 24,0 M33,66 q7,-8 14,0" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />}
    {!ring && <g><rect x={18} y={30} width={44} height={10} rx={4} fill="#fff" /><rect x={18} y={48} width={34} height={10} rx={4} fill="#fff" opacity={0.7} /><rect x={18} y={66} width={40} height={10} rx={4} fill="#fff" opacity={0.5} /></g>}
    {k < 120 && [0, 1].map((i) => <path key={i} d={`M${-10 - i * 12},${50 - i * 6} q-8,20 0,40 M${90 + i * 12},${50 - i * 6} q8,20 0,40`} stroke="#ffd166" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f * 0.5 + i)} />)}
  </svg>;
};
const Zzz: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => k < 0 || k > 400 ? null : <>{[0, 1, 2].map((i) => { const u = ((k + i * 30) % 90) / 90; return <div key={i} style={{position: 'absolute', left: x + u * 70 + i * 6, top: y - u * 110, opacity: Math.sin(u * Math.PI), fontFamily: 'Lilita', fontSize: 34 + i * 8, color: '#cfe0ff', WebkitTextStroke: `2px ${INK}`}}>Z</div>; })}</>;
const Plane: React.FC<{x: number; y: number; rot: number; s: number}> = ({x, y, rot, s}) => <svg style={{position: 'absolute', left: x - 60 * s, top: y - 40 * s, overflow: 'visible', transform: `rotate(${rot}deg)`, transformOrigin: `${60 * s}px ${40 * s}px`}} width={120 * s} height={80 * s} viewBox="0 0 120 80">
  <path d="M10,40 Q10,30 30,30 L95,30 Q115,32 115,40 Q115,48 95,50 L30,50 Q10,50 10,40 Z" fill="#fff" stroke={INK} strokeWidth={4} /><path d="M55,30 L40,4 L55,4 L75,30 Z M55,50 L40,76 L55,76 L75,50 Z M14,36 L6,18 L18,18 L28,32 Z" fill="#ce1126" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  {[60, 72, 84].map((xx) => <circle key={xx} cx={xx} cy={40} r={4} fill="#4fc3ff" stroke={INK} strokeWidth={2} />)}
</svg>;
const AClock: React.FC<{x: number; y: number; r: number; m: number; k: number}> = ({x, y, r, m, k}) => {
  if (k < 0) return null; const hA = ((m / 60) % 12) / 12 * 360, mA = (m % 60) / 60 * 360;
  return <svg style={{position: 'absolute', left: x - r - 10, top: y - r - 10, overflow: 'visible', transform: `scale(${back(k / 14)})`}} width={2 * r + 20} height={2 * r + 20}>
    <circle cx={r + 10} cy={r + 10} r={r} fill="#fffdf3" stroke={INK} strokeWidth={7} />
    {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={r + 10 + Math.sin(a) * r * 0.78} y1={r + 10 - Math.cos(a) * r * 0.78} x2={r + 10 + Math.sin(a) * r * 0.9} y2={r + 10 - Math.cos(a) * r * 0.9} stroke={INK} strokeWidth={i % 3 ? 3 : 6} />; })}
    <line x1={r + 10} y1={r + 10} x2={r + 10 + Math.sin((hA * Math.PI) / 180) * r * 0.5} y2={r + 10 - Math.cos((hA * Math.PI) / 180) * r * 0.5} stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <line x1={r + 10} y1={r + 10} x2={r + 10 + Math.sin((mA * Math.PI) / 180) * r * 0.78} y2={r + 10 - Math.cos((mA * Math.PI) / 180) * r * 0.78} stroke="#c1121f" strokeWidth={5} strokeLinecap="round" />
    <circle cx={r + 10} cy={r + 10} r={8} fill={INK} />
  </svg>;
};

// ================================================================== ROOM (USA's living room; montage)
const CANCEL: Record<string, string> = {CA: 'Hockey game, eh!', MX: 'Grapes with my family!', JP: 'Temple bells. Sorry!', UK: 'Big Ben at home, mate.', BR: 'Beach party in white!', WS: "I'll already be in next year!"};
const POSTS: Record<string, string> = {JP: 'Happy 2027 from Tokyo!', AU: 'Harbour fireworks! 2027!', UK: 'Big Ben just bonged! 2027!'};
export const buildRoom = (s: any, f: number): Built => {
  const k = f - s.start; const gy = 910; const R = 108;
  const acts: Record<string, P> = {}; const items: React.ReactNode[] = []; const scr: React.ReactNode[] = [];
  const ls = sceneLines(s); const dark = opt(s, 'dark'); const run = opt(s, 'run');
  let x = 900; const ex: any = {acc: []};
  if (k < 80 && !s.p.montage) { const tr = travel('US', k, 0, x - 300, gy, x, gy, 1.1); x = tr.x; ex.lift = tr.lift; ex.sx = tr.sx; ex.sy = tr.sy; ex.rot = tr.rot; }
  for (const l of ls) {
    if (l.spk !== 'US') continue; const kk = f - l.start;
    if (l.o.hop && kk >= 0 && kk < 70) { const j = jump((kk - 8) / 32, 80); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
  }
  if (run && f >= run.start + 40) { const tr = travel('US', f, run.start + 40, 900, gy, 2300, gy, 2.2); x = tr.x; ex.lift = tr.lift; ex.sx = tr.sx; ex.sy = tr.sy; ex.rot = tr.rot; }
  const e = exprOf('US', f, s, 'normal');
  items.push(<Char key="US" a={{c: 'US', x, y: gy - R * 0.98, r: R, e, look: x > 1200 ? 1 : 0}} f={f} ex={ex} />);
  acts.US = {x, y: gy - R * 0.98 + (ex.dy || 0) - (ex.lift || 0), r: R};
  for (const l of ls) {
    const kk = f - l.start; const nT = Math.round((l.end - l.start) / 3.2);
    if (l.o.buzz) scr.push(<Phone key={'ph' + l.id} x={1500} y={640} f={f} k={kk} />);
    if (l.o.msgs) l.o.msgs.split(',').forEach((c: string, i: number) => scr.push(<Toast key={l.id + c} f={f} t0={l.start + i * nT} c={c} i={i} txt={CANCEL[c] || 'Sorry!'} />));
    if (l.o.posts) l.o.posts.split(',').forEach((c: string, i: number) => scr.push(<Toast key={l.id + c} f={f} t0={l.start + i * nT} c={c} i={i} txt={POSTS[c] || 'Happy 2027!'} stamp="IN 2027 ✔" scol="#1e9e3e" />));
    if (l.o.zero) scr.push(<Stamp key={'z' + l.id} x={960} y={330} k={f - l.end + 30} text="0 GUESTS" size={80} />);
    if (l.o.ring) { scr.push(<Phone key={'r' + l.id} x={acts.US.x + 200} y={620} f={f} k={kk} ring />); scr.push(<Burst key={'rb' + l.id} x={1350} y={330} k={kk - 10} text="RING RING!" size={64} col="#06d6a0" />); }
    if (l.o.run) scr.push(<Burst key="runb" x={1300} y={420} k={kk - 30} text="ZOOOM!" size={70} col="#ff8a00" />);
    if (l.o.hop && s.p.montage) scr.push(<Burst key={'hb' + l.id} x={1350} y={360} k={kk - 6} text="CHALLENGE ACCEPTED!" size={52} col="#ffd166" life={70} />);
  }
  const darkU = s.p.montage ? clamp((clockAt(f) - 960) / 360) : 0;
  const winNight = darkU > 0 ? <div key="wn" style={{position: 'absolute', left: 1240, top: 120, width: 560, height: 430, background: 'linear-gradient(#0b1236, #2a2f6a)', opacity: darkU * 0.85, mixBlendMode: 'multiply'}} /> : null;
  const winStars = darkU > 0.5 ? <svg key="ws" style={{position: 'absolute', left: 1240, top: 120}} width={560} height={200}>{Array.from({length: 26}, (_, i) => <circle key={i} cx={hash(i) * 560} cy={hash(i + 9) * 180} r={1.5 + hash(i + 3) * 2} fill="#fff" opacity={(darkU - 0.5) * 2 * (0.5 + 0.5 * Math.sin(f * 0.05 + i))} />)}
    {darkU > 0.7 && Array.from({length: 3}, (_, i) => { const t = (f + i * 47) % 140; const u = t / 140; return <circle key={'fw' + i} cx={90 + i * 180} cy={70 + (i % 2) * 30} r={u * 40} fill="none" stroke={['#ff4d6d', '#ffd166', '#4fc3ff'][i]} strokeWidth={4} opacity={(1 - u) * (darkU - 0.7) * 3} />; })}</svg> : null;
  const lamp = darkU > 0.3 ? <div key="lamp" style={{position: 'absolute', left: 0, top: 0, width: W, height: H, background: 'radial-gradient(circle at 900px 700px, rgba(255,200,120,.22), rgba(0,0,0,0) 45%)', opacity: darkU}} /> : null;
  const keys: [number, Cam, number?][] = [[s.start, {x: 960, y: 540, z: 1.0}], [s.start + 40, {x: 940, y: gy - 330, z: 1.1}, 300]];
  if (dark) keys.push([dark.start, {x: 1000, y: gy - 340, z: 1.16}, 200]);
  if (run) keys.push([run.start + 40, {x: 1150, y: gy - 330, z: 1.08}, 120]);
  const cam = camKeys(f, keys);
  const filter = `brightness(${1 - darkU * 0.42}) saturate(${1 - darkU * 0.25})`;
  const clk = s.p.montage ? <AClock key="ac" x={600} y={250} r={92} m={clockAt(f)} k={k - 10} /> : null;
  return {cam, plate: s.p.plate, filter, acts, world: <>{winNight}{winStars}{clk}{items}</>, screen: <>{lamp}{scr}</>};
};

// ================================================================== MAP (USA time zones)
const usGeo: any = feature(USJ as any, (USJ as any).objects.states);
const ZONE: Record<string, number> = {};
[['09', '10', '11', '12', '13', '18', '21', '23', '24', '25', '26', '33', '34', '36', '37', '39', '42', '44', '45', '50', '51', '54'], ['01', '05', '17', '19', '20', '22', '27', '28', '29', '31', '38', '40', '46', '47', '48', '55'], ['04', '08', '16', '30', '35', '49', '56'], ['06', '32', '41', '53'], ['02'], ['15']].forEach((ids, z) => ids.forEach((id) => (ZONE[id] = z)));
const ZN = [['EASTERN', 'UTC−5', '#ff6b6b'], ['CENTRAL', 'UTC−6', '#ffb347'], ['MOUNTAIN', 'UTC−7', '#ffe066'], ['PACIFIC', 'UTC−8', '#7bdc7b'], ['ALASKA', 'UTC−9', '#6ec6ff'], ['HAWAII', 'UTC−10', '#c792ff']];
const MS = 1.62, MX0 = 175, MY0 = 70;
const usPath = geoPath();
const US_P = usGeo.features.map((ft: any) => ({id: String(ft.id), d: usPath(ft) || '', c: usPath.centroid(ft) as [number, number]}));
export const buildMap = (s: any, f: number): Built => {
  const n5 = byId('N_05').start, n6 = byId('N_06').start, n7 = byId('N_07').start;
  const d6 = byId('N_06').end - n6;
  const zT = (i: number) => n6 + d6 * (0.36 + i * 0.105);
  const sweepU = clamp((f - n5 - 40) / 220); const sx = lerp(980, -80, eIO(sweepU));
  const fillOf = (id: string) => { const z = ZONE[id]; if (z === undefined) return '#f0e0b2'; const kk = f - zT(z); if (f < n6 || kk < 0) return '#f0e0b2'; return ZN[z][2]; };
  const pulse = (id: string) => { const z = ZONE[id]; if (z === undefined) return 0; const kk = f - zT(z); return kk >= 0 && kk < 20 ? Math.sin((kk / 20) * Math.PI) : 0; };
  const cam = camKeys(f, [[s.start, {x: 960, y: 560, z: 1.25}], [n5 + 20, {x: 960, y: 540, z: 1.0}, 160], [n7 + 30, {x: 960, y: 560, z: 0.98}, 120]]);
  const world = <>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, background: 'linear-gradient(#2a8fd6,#1c6fb3)'}} />
    <svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>
      <defs><pattern id="wv" width={60} height={30} patternUnits="userSpaceOnUse"><path d="M0,15 q15,-8 30,0 t30,0" stroke="#ffffff" strokeWidth={1.5} fill="none" opacity={0.18} /></pattern>
        <clipPath id="mapclip"><rect x={-100} y={0} width={1300} height={700} /></clipPath></defs>
      <rect width={W} height={H} fill="url(#wv)" />
      <g transform={`translate(${MX0},${MY0}) scale(${MS})`}>
        <rect x={-75} y={410} width={370} height={215} rx={10} fill="rgba(255,255,255,.08)" stroke="#fff" strokeWidth={1} strokeDasharray="4 4" />
        {US_P.map((p: any) => <path key={p.id} d={p.d} fill={fillOf(p.id)} stroke={INK} strokeWidth={0.9} strokeLinejoin="round" transform={pulse(p.id) ? `translate(${p.c[0]},${p.c[1]}) scale(${1 + pulse(p.id) * 0.04}) translate(${-p.c[0]},${-p.c[1]})` : undefined} />)}
        {f >= n5 && f < n6 + 20 && <g clipPath="url(#mapclip)" opacity={clamp((n6 + 20 - f) / 20)}><rect x={sx} y={-20} width={1200} height={700} fill="#ffd166" opacity={0.22} /><line x1={sx} x2={sx} y1={-20} y2={680} stroke="#ffd166" strokeWidth={4} /><line x1={sx} x2={sx} y1={-20} y2={680} stroke="#fff" strokeWidth={1.2} />
          <g transform={`translate(${sx + 8},20)`}><rect width={120} height={28} rx={7} fill={INK} /><text x={60} y={20} textAnchor="middle" fontFamily="Lilita" fontSize={17} fill="#ffd166">00:00 ←</text></g></g>}
      </g>
    </svg>
    {ZN.map(([n, u, col], i) => { const kk = f - zT(i); if (f < n6 || kk < 0) return null; const pos = [[1560, 300], [1180, 640], [880, 760], [520, 760], [140, 520], [560, 930]][i];
      return <div key={n} style={{position: 'absolute', left: pos[0], top: pos[1], transform: `translate(-50%,-50%) scale(${back(kk / 12)})`, padding: '6px 16px', background: col, border: `4px solid ${INK}`, borderRadius: 12, boxShadow: '0 6px 0 rgba(0,0,0,.3)', textAlign: 'center'}}>
        <div style={{fontFamily: 'Lilita', fontSize: 30, color: INK, lineHeight: 1}}>{n}</div><div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, color: INK}}>{u}</div></div>; })}
  </>;
  const n6k = f - (zT(5) + 20), n7k = f - (n7 + 50);
  const scr = <>
    {n6k >= 0 && <div style={{position: 'absolute', left: 60, top: 200, transform: `scale(${back(n6k / 14)}) rotate(-4deg)`, fontFamily: 'Lilita', fontSize: 110, color: '#ffd166', WebkitTextStroke: `7px ${INK}`, textShadow: `0 9px 0 ${INK}`}}>{n7k >= 0 ? '9' : '6'} <span style={{fontSize: 52}}>{n7k >= 0 ? 'BY LAW!' : 'ZONES'}</span></div>}
    {n7k >= 0 && [['PR', 'ATLANTIC · UTC−4'], ['AS', 'SAMOA · UTC−11'], ['GU', 'CHAMORRO · UTC+10']].map(([c, t], i) => { const kk = n7k - i * 14; if (kk < 0) return null;
      return <div key={c} style={{position: 'absolute', right: 60, top: 260 + i * 92, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 18px 8px 10px', background: '#fffdf3', border: `4px solid ${INK}`, borderRadius: 40, transform: `translateX(${(1 - eOut(kk / 16)) * 500}px)`, boxShadow: '0 6px 0 rgba(0,0,0,.3)'}}><FlagDot c={c} s={54} /><div><div style={{fontFamily: 'Lilita', fontSize: 26, color: INK}}>{NAME[c]}</div><div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 17, color: '#7a7590'}}>{t}</div></div></div>; })}
    {n7k >= 60 && <Burst x={1250} y={860} k={n7k - 60 - Math.round((byId('N_07').end - n7) * 0.35)} text="AGAIN! AND AGAIN!" size={70} col="#ff8a00" life={90} />}
  </>;
  return {cam, acts: {}, world, screen: scr, noBubble: true};
};

// ================================================================== CALL (video call UI) — USA watches in the foreground
const TZ: Record<string, number> = {GU: 10, PR: -4, GA: -5, AL: -6, IDH: -7, NV: -8, CAL: -8, AK: -9, HI: -10, AS: -11, WS: -11};
const ACC: Record<string, string[]> = {GU: ['flower'], PR: [], GA: ['chefhat'], AL: ['cap'], IDH: ['beanie'], NV: ['shades'], CAL: ['shades'], AK: ['earmuffs'], HI: ['flower'], AS: ['flower'], WS: ['flower']};
const midFrame = (c: string) => { if (c === 'WS' || c === 'AS') { const b = LINES.find((l) => l.o.boom2); return b ? b.start + Math.round((b.end - b.start) * 0.5) : 1e9; } if (c === 'CAL') c = 'NV'; const l = LINES.find((l) => l.o.mid === c); return l ? l.start : -1e9; };
const callersAt = (s: any, f: number): {list: string[]; t0: number; tw: number; u: number} => {
  let list: string[] = s.p.callers; const t0 = s.start; let tw = 1e9, u = 0;
  for (const l of sceneLines(s)) if (l.o.switch2 && l.start + 20 <= f) { list = [...s.p.callers, l.o.switch2]; tw = l.start + 20; u = eIO(clamp((f - tw) / 26)); }
  return {list, t0, tw, u};
};
const Tile: React.FC<{c: string; plate: string; x: number; y: number; w: number; h: number; f: number; t0: number; s: any}> = ({c, plate, x, y, w, h, f, t0, s}) => {
  const k = f - t0; const ring = 46; const open = eIO(clamp((k - ring) / 22));
  const mf = midFrame(c); const isMid = f >= mf; const mk = f - mf;
  const lm = clockAt(f) + ((TZ[c] ?? -5) + 5) * 60; const shown = isMid ? Math.max(1440, lm) : Math.min(lm, 1439);
  const date = c === 'WS' ? (isMid ? '2 JAN' : '1 JAN') : isMid ? '1 JAN' : '31 DEC';
  const R = Math.min(w, h) * 0.2;
  const ex: any = {acc: [...(ACC[c] || []), ...(isMid ? ['partyhat'] : [])]}; const ls = sceneLines(s);
  for (const l of ls) { const kk = f - l.start;
    if (l.spk === c && kk >= 0 && kk < 50) { const j = jump((kk - 6) / 30, R * 0.5); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; } }
  if (isMid && mk < 200) { const ph = ((mk + c.length * 9) % 40) / 40; const j = jump(ph * 1.2 - 0.1, R * 0.7); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
  const e: Expr = talking(c, f) ? 'laugh' : isMid ? 'laugh' : 'happy';
  const tone = s.p.ctone === 'night' ? 'brightness(0.55) saturate(0.85) hue-rotate(-12deg)' : '';
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h + 64, transform: `scale(${0.85 + 0.15 * back(clamp(k / 16))})`, opacity: clamp(k / 8)}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: 58, background: 'linear-gradient(#2b2d3a,#1d1f29)', border: `5px solid ${INK}`, borderBottom: 'none', borderRadius: '22px 22px 0 0', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', boxSizing: 'border-box'}}>
      <FlagDot c={c} s={36} /><div style={{fontFamily: 'Lilita', fontSize: w > 900 ? 28 : 24, color: '#fff', letterSpacing: 1, whiteSpace: 'nowrap'}}>{NAME[c]}</div>
      {w > 900 && <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 18, color: '#9aa3c7'}}>· {CITY[c]}</div>}
      <div style={{flex: 1}} />
      {open > 0.5 && <div style={{display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'Lilita', fontSize: 18, color: '#ff5a5a'}}><div style={{width: 12, height: 12, borderRadius: 6, background: '#ff3b3b', opacity: Math.floor(f / 20) % 2 ? 0.3 : 1}} />LIVE</div>}
      <div style={{marginLeft: 8, padding: '0 8px', background: c === 'WS' ? '#ce1126' : '#3a3b48', borderRadius: 6, fontFamily: 'Lilita', fontSize: 18, color: '#fff'}}>{date}</div>
      <div style={{marginLeft: 6, padding: '0 10px', background: '#0b0c10', borderRadius: 6, fontFamily: 'Lilita', fontSize: 28, color: isMid ? '#ffd166' : '#ff3b3b', textShadow: `0 0 8px ${isMid ? '#ffd166' : '#ff3b3b'}`, transform: `scale(${mk >= 0 && mk < 20 ? 1 + 0.3 * Math.sin((mk / 20) * Math.PI) : 1})`}}>{fmt(shown)}</div>
    </div>
    <div style={{position: 'absolute', left: 0, top: 58, width: w, height: h, overflow: 'hidden', border: `5px solid ${INK}`, borderRadius: '0 0 22px 22px', boxSizing: 'border-box', background: '#141622'}}>
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${open * 120}% at 50% 60%)`}}>
        <Img src={staticFile(`bg/${plate}.jpg`)} style={{position: 'absolute', left: -w * 0.06, top: -h * 0.04, width: w * 1.12, height: h * 1.12, objectFit: 'cover', transform: `scale(${1 + 0.05 * clamp(k / 900)})`, filter: `${tone} ${isMid ? 'brightness(1.06)' : 'brightness(0.94)'}`}} />
        {isMid && <Fireworks t={mk} n={5} area={[w * 0.08, h * 0.05, w * 0.92, h * 0.42]} seed={c.charCodeAt(0) + c.length} big={w / 1500} />}
        <TileGag c={c} f={f} w={w} h={h} s={s} />
        <div style={{position: 'absolute', left: -x, top: -y - 58}}>
          <Char a={{c, x: x + w / 2, y: y + 58 + h * 0.86 - R * 0.98, r: R, e, look: c === 'WS' ? -1 : 0}} f={f} ex={ex} />
        </div>
        {isMid && mk < 70 && <div style={{position: 'absolute', left: 0, right: 0, top: h * 0.12, textAlign: 'center', fontFamily: 'Lilita', fontSize: w * 0.075, color: '#ffd166', WebkitTextStroke: `4px ${INK}`, transform: `scale(${back(mk / 14)})`, opacity: clamp((70 - mk) / 12)}}>00:00!</div>}
      </div>
      {open < 1 && <div style={{position: 'absolute', inset: 0, opacity: 1 - open, background: 'radial-gradient(circle at 50% 45%, #3b3f5c, #15172a)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
        <div style={{transform: `scale(${1 + 0.08 * Math.sin(f * 0.25)})`, borderRadius: '50%', boxShadow: `0 0 0 ${10 + 8 * Math.sin(f * 0.25)}px rgba(47,179,68,.35)`}}><FlagDot c={c} s={Math.min(170, h * 0.32)} /></div>
        <div style={{fontFamily: 'Lilita', fontSize: 40, color: '#fff'}}>{NAME[c]}</div>
        <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 24, color: '#9aa3c7', letterSpacing: 2}}>INCOMING VIDEO CALL...</div>
      </div>}
    </div>
  </div>;
};
const TileGag: React.FC<{c: string; f: number; w: number; h: number; s: any}> = ({c, f, w, h, s}) => {
  const ls = sceneLines(s); const g: React.ReactNode[] = [];
  for (const l of ls) { const kk = f - l.start;
    if (l.o.moonpie && c === 'AL' && kk >= 0) { const u = eIO(clamp((kk - 20) / 260)); const y = lerp(-60, h * 0.42, u);
      g.push(<svg key="mp" style={{position: 'absolute', left: w * 0.72 - 70, top: 0, overflow: 'visible'}} width={140} height={h}><line x1={70} y1={0} x2={70} y2={y} stroke="#cfd6df" strokeWidth={4} />
        <ellipse cx={70} cy={y + 50} rx={66} ry={58} fill="#7a4a24" stroke={INK} strokeWidth={5} /><ellipse cx={70} cy={y + 50} rx={66} ry={14} fill="#f4efe1" stroke={INK} strokeWidth={3} /><ellipse cx={52} cy={y + 26} rx={16} ry={8} fill="#a0703f" />
        {Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 2; return <circle key={i} cx={70 + Math.cos(a) * 66} cy={y + 50 + Math.sin(a) * 58} r={4} fill={Math.floor(f / 8 + i) % 2 ? '#ffd166' : '#fff'} />; })}</svg>); }
    if (l.o.potato && c === 'IDH' && kk >= 0) { const u = eIO(clamp((kk - 20) / 240)); const y = lerp(-80, h * 0.3, u); const gl = 0.6 + 0.4 * Math.sin(f * 0.2);
      g.push(<svg key="po" style={{position: 'absolute', left: w * 0.73 - 90, top: 0, overflow: 'visible'}} width={180} height={h}><line x1={90} y1={0} x2={90} y2={y} stroke="#cfd6df" strokeWidth={4} />
        <ellipse cx={90} cy={y + 60} rx={110} ry={80} fill="#ffe08a" opacity={0.25 * gl} /><path d={`M20,${y + 70} Q10,${y + 10} 80,${y + 12} Q170,${y} 168,${y + 64} Q166,${y + 120} 90,${y + 118} Q24,${y + 116} 20,${y + 70} Z`} fill="#c9935a" stroke={INK} strokeWidth={5} />
        {[[50, 50], [110, 40], [130, 90], [70, 95], [95, 70]].map(([px, py], i) => <ellipse key={i} cx={px} cy={y + py} rx={6} ry={4} fill="#8a5a2e" />)}</svg>); }
    if (l.o.vegasfw && c === 'NV' && kk >= 0) g.push(<Fireworks key="vf" t={kk} n={8} area={[w * 0.05, h * 0.05, w * 0.95, h * 0.5]} seed={77} big={w / 1300} />);
    if (l.o.roses && c === 'CAL' && kk >= 0) g.push(<svg key="rs" style={{position: 'absolute', left: 0, top: 0}} width={w} height={h}>{Array.from({length: 22}, (_, i) => { const t = kk * (1 + hash(i) * 0.8) + hash(i + 4) * 300; const px = hash(i + 2) * w + Math.sin(t * 0.03) * 30; const py = (t * 1.4) % (h + 40) - 20; return <g key={i} transform={`translate(${px},${py}) rotate(${t * 2})`}><circle r={9} fill="#e63950" stroke={INK} strokeWidth={2} /><circle r={4} fill="#ff8fa3" /></g>; })}</svg>);
    if (l.o.bucket && c === 'PR' && kk >= 20) { const u = clamp((kk - 20) / 50);
      g.push(<svg key="bk" style={{position: 'absolute', left: w * 0.62, top: h * 0.12, overflow: 'visible'}} width={10} height={10}><g transform={`rotate(${lerp(0, 120, eOut(clamp((kk - 20) / 16)))} 40 30)`}><path d="M10,10 L70,10 L62,60 L18,60 Z" fill="#9aa3b5" stroke={INK} strokeWidth={4} /><path d="M10,10 Q40,-20 70,10" stroke={INK} strokeWidth={4} fill="none" /></g>
        {u > 0 && Array.from({length: 16}, (_, i) => { const a = 0.4 + hash(i) * 1.2; const d = u * (120 + hash(i + 3) * 120); return <circle key={i} cx={70 + Math.cos(a) * d} cy={40 + Math.sin(a) * d + u * u * 120} r={6 + hash(i + 6) * 6} fill="#6ec6ff" stroke={INK} strokeWidth={2} opacity={1 - u * 0.6} />; })}</svg>); }
  }
  return <>{g}</>;
};
export const buildCall = (s: any, f: number): Built => {
  const k = f - s.start; const ls = sceneLines(s); const {list, t0, tw, u} = callersAt(s, f);
  const one = {x: 560, y: 96, w: 1200, h: 620}; const two = [{x: 470, y: 150, w: 700, h: 480}, {x: 1190, y: 150, w: 700, h: 480}];
  const tiles = s.p.callers.length === 2 ? two : list.length === 1 ? [one] : [{x: lerp(one.x, two[0].x, u), y: lerp(one.y, two[0].y, u), w: lerp(one.w, two[0].w, u), h: lerp(one.h, two[0].h, u)}, two[1]];
  const plates = [s.p.cplate, s.p.cplate2 || s.p.cplate];
  const tone = s.p.dawn ? 'brightness(0.8) sepia(0.3) saturate(1.1) hue-rotate(-8deg)' : s.p.night ? 'brightness(0.55) saturate(0.8)' : 'brightness(0.75)';
  const acts: Record<string, P> = {}; const fg: React.ReactNode[] = [];
  { let x = 250; const y = 1010; const R = 124; const ex: any = {acc: f >= BOOM.US ? ['partyhat'] : []};
    for (const l of ls) { const kk = f - l.start;
      if (l.spk === 'US' && kk >= 0 && kk < 60 && !l.o.sleepy) { const j = jump((kk - 6) / 30, 40); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
      if (l.o.sleepy && f >= l.start) { const w = clamp((f - l.start) / 60) * (1 - clamp((f - (optLine('poke')?.start || 1e9) - 10) / 10)); ex.rot = -22 * w; ex.dy = (ex.dy || 0) + 10 * w; }
      if (l.o.poke && kk >= 10 && kk < 60) { const j = jump((kk - 10) / 26, 70); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
      if (l.o.boom2 && kk >= 0) { const b = kk - Math.round((l.end - l.start) * 0.5); if (b > 0 && b < 260) { const ph = (b % 34) / 34; const j = jump(ph * 1.1 - 0.05, 110); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; } }
    }
    if (s.p.runner && k < 70) { const tr = travel('US', k, 0, -200, y, x, y, 2); x = tr.x; ex.lift = tr.lift; ex.sx = tr.sx; ex.sy = tr.sy; ex.rot = tr.rot; }
    const e: Expr = exprOf('US', f, s, 'happy');
    fg.push(<Char key="US" a={{c: 'US', x, y: y - R * 0.98, r: R, e, look: 1, lookY: -1}} f={f} ex={ex} />);
    acts.US = {x: x + (ex.dx || 0), y: y - R * 0.98 + (ex.dy || 0) - (ex.lift || 0), r: R};
    const sl = ls.find((l) => l.o.sleepy); if (sl) fg.push(<Zzz key="z" x={x + 40} y={y - 300} k={f - sl.start - 30} />);
  }
  const tl = list.map((c, i) => <Tile key={c} c={c} plate={c === 'WS' ? plates[0] : plates[i]} {...tiles[i]} f={f} t0={c === 'WS' ? tw : t0 + i * 10} s={s} />);
  for (const [i, c] of list.entries()) { const t = tiles[i]; const R = Math.min(t.w, t.h) * 0.2; acts[c] = {x: t.x + t.w / 2, y: t.y + 58 + t.h * 0.86 - R * 1.6, r: R}; }
  const gx: React.ReactNode[] = [];
  for (const l of ls) { const kk = f - l.start;
    if (l.o.food && kk >= 0 && f < l.end + 40) gx.push(<div key="food" style={{position: 'absolute', left: 520, right: 100, top: 770, display: 'flex', justifyContent: 'center', gap: 26}}>{[['PEAS', 'COINS', '#e8dcc0'], ['GREENS', 'BILLS', '#3f8f3a'], ['CORNBREAD', 'GOLD', '#f2c14e']].map(([a, b, col], i) => { const k2 = kk - Math.round((l.end - l.start) * (0.08 + i * 0.3)); if (k2 < 0) return <div key={i} style={{width: 330}} />;
      return <div key={i} style={{width: 330, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', background: '#fffdf3', border: `4px solid ${INK}`, borderRadius: 16, transform: `scale(${back(k2 / 12)}) rotate(${(i - 1) * 3}deg)`, boxShadow: '0 6px 0 rgba(0,0,0,.3)'}}>
        <svg width={70} height={56}><ellipse cx={35} cy={38} rx={32} ry={14} fill="#fff" stroke={INK} strokeWidth={3} />{i === 0 && Array.from({length: 7}, (_, j) => <g key={j}><ellipse cx={14 + (j % 4) * 13} cy={30 - Math.floor(j / 4) * 8} rx={7} ry={5} fill={col} stroke={INK} strokeWidth={1.5} /><circle cx={14 + (j % 4) * 13} cy={30 - Math.floor(j / 4) * 8} r={1.8} fill={INK} /></g>)}
          {i === 1 && <path d="M8,34 Q20,6 34,26 Q46,4 62,32 Z" fill={col} stroke={INK} strokeWidth={3} />}{i === 2 && <rect x={12} y={14} width={46} height={26} rx={4} fill={col} stroke={INK} strokeWidth={3} />}</svg>
        <div><div style={{fontFamily: 'Lilita', fontSize: 24, color: INK, lineHeight: 1}}>{a}</div><div style={{fontFamily: 'Lilita', fontSize: 30, color: '#1e9e3e'}}>= {b}</div></div></div>; })}</div>);
    if (l.o.sun && kk >= 0) gx.push(<div key="sun" style={{position: 'absolute', left: 600, top: 750, display: 'flex', alignItems: 'center', gap: 20, transform: `scale(${back(kk / 14)})`}}>
      {[['LAST SUNSET', '~NOV 18'], ['NEXT SUNRISE', '~JAN 22']].map(([a, b], i) => <div key={i} style={{width: 230, background: '#fff', border: `5px solid ${INK}`, borderRadius: 12, overflow: 'hidden', boxShadow: '0 6px 0 rgba(0,0,0,.3)', opacity: i === 1 ? clamp((kk - 70) / 10) : 1}}><div style={{background: '#e63946', textAlign: 'center', fontFamily: 'Lilita', fontSize: 22, color: '#fff'}}>{a}</div><div style={{textAlign: 'center', fontFamily: 'Lilita', fontSize: 44, color: INK}}>{b}</div></div>)}
      <div style={{fontFamily: 'Lilita', fontSize: 50, color: '#cfe0ff', WebkitTextStroke: `4px ${INK}`}}>≈ 2 MONTHS OF NIGHT</div></div>);
    if (l.o.flight && kk >= 0) { const u2 = eIO(clamp((kk - 20) / 150)); const a = tiles[1] || tiles[0], b = tiles[0];
      const x0 = a.x + a.w * 0.5, x1 = b.x + b.w * 0.5, yy = 110 - Math.sin(u2 * Math.PI) * 50;
      gx.push(<div key="fl"><Plane x={lerp(x0, x1, u2)} y={yy} rot={180 + Math.sin(u2 * Math.PI) * 8} s={0.8} />
        <div style={{position: 'absolute', left: 760, top: 650, padding: '4px 18px', background: '#fffdf3', border: `4px solid ${INK}`, borderRadius: 12, fontFamily: 'Lilita', fontSize: 34, color: INK, transform: `scale(${back((kk - 30) / 12)})`}}>✈ 45 MIN · <span style={{color: '#ce1126'}}>1 JAN</span> → <span style={{color: '#002b7f'}}>31 DEC</span></div></div>); }
    if (l.o.guest1 && kk >= 0) gx.push(<Burst key="g1" x={1150} y={820} k={kk - 10} text="1 GUEST!" size={84} col="#06d6a0" life={90} />);
    if (l.o.boom2 && kk >= 0) { const b = kk - Math.round((l.end - l.start) * 0.5);
      gx.push(<Confetti key="cf2" k={b} n={70} />); gx.push(<Burst key="b2" x={1180} y={800} k={b} text="HAPPY NEW YEAR!" size={86} col="#ffd166" life={110} />);
      if (b >= 0 && b < 12) gx.push(<div key="fl2" style={{position: 'absolute', inset: 0, background: '#fff', opacity: 1 - b / 12}} />); }
    if (l.o.mid && kk >= 0 && kk < 30 && !l.o.boom2) gx.push(<div key={'mf' + l.id} style={{position: 'absolute', inset: 0, background: '#fff', opacity: (1 - kk / 30) * 0.35}} />);
  }
  return {cam: {x: 960, y: 540, z: 1}, acts, world: null, plate: undefined, screen: <>
    <Img src={staticFile(`bg/${s.p.plate}.jpg`)} style={{position: 'absolute', left: -60, top: -40, width: W + 120, height: H + 80, filter: `blur(7px) ${tone}`, transform: `scale(${1 + 0.02 * Math.sin(k * 0.004)})`}} />
    {tl}{gx}{fg}
  </>, bubScale: 0.95};
};

// ================================================================== MIDNIGHT: Times Square ball drop
const CountDown: React.FC<{l: Line; f: number}> = ({l, f}) => {
  const k = f - l.start; if (k < -30 || f > l.end + 6) return null;
  const beats = l.beats || [0, 50, 100, 150, 200]; let i = -1; for (let j = 0; j < beats.length; j++) if (k >= beats[j] - 2) i = j;
  const n = 5 - Math.max(0, i); const kk = i >= 0 ? k - beats[i] : 0; const s = i >= 0 ? 1.5 - 0.5 * eOut(kk / 12) : 0.8;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <div style={{padding: '6px 40px', background: 'linear-gradient(#17171c,#0c0c10)', border: '6px solid #3a3a44', borderRadius: 20, boxShadow: '0 10px 0 rgba(0,0,0,.45), 0 0 60px rgba(255,59,59,.35)', transform: `scale(${s})`}}>
      <span style={{fontFamily: 'Lilita', fontSize: 170, color: '#ff3b3b', textShadow: '0 0 30px #ff3b3b, 0 0 70px #ff3b3b88', letterSpacing: 8}}>{i < 0 ? '...' : n}</span>
    </div>
  </div>;
};
const NYTitle: React.FC<{k: number; sub: string; line2?: string}> = ({k, sub, line2}) => k < 0 || k > 420 ? null : <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: clamp((420 - k) / 30)}}>
  <div style={{transform: `scale(${back(k / 22)}) rotate(-2deg)`, fontFamily: 'Lilita', fontSize: 150, lineHeight: 1, color: '#ffd166', WebkitTextStroke: `8px ${INK}`, textShadow: `0 12px 0 ${INK}`}}>{line2 || 'HAPPY NEW YEAR!'}</div>
  <div style={{marginTop: 22, display: 'inline-block', transform: `scale(${back((k - 18) / 16)})`, padding: '6px 26px', background: INK, borderRadius: 12, fontFamily: 'Lilita', fontSize: 52, color: '#fff', letterSpacing: 3}}>{sub}</div>
</div>;
const warp = (k: number) => k < 0 ? k : k < 150 ? k * 0.3 : 45 + (k - 150) * lerp(0.3, 1, clamp((k - 150) / 60));
const BallPole: React.FC<{f: number; u: number; lit: number}> = ({f, u, lit}) => {
  const top = 70, bot = 330; const y = lerp(top + 30, bot - 10, u); const x = 950;
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={H}>
    <rect x={x - 5} y={top - 30} width={10} height={bot - top + 40} fill="#c9d2de" stroke={INK} strokeWidth={3} />
    <circle cx={x} cy={y} r={58} fill={`rgba(255,230,150,${0.25 + 0.25 * lit})`} />
    <circle cx={x} cy={y} r={34} fill="#dff3ff" stroke={INK} strokeWidth={4} />
    {Array.from({length: 7}, (_, i) => <path key={i} d={`M${x - 34},${y - 24 + i * 8} Q${x},${y - 30 + i * 9} ${x + 34},${y - 24 + i * 8}`} stroke="#8ab6e8" strokeWidth={2} fill="none" />)}
    {Array.from({length: 6}, (_, i) => <path key={'v' + i} d={`M${x - 30 + i * 12},${y - 30} Q${x - 36 + i * 14},${y} ${x - 30 + i * 12},${y + 30}`} stroke="#8ab6e8" strokeWidth={2} fill="none" />)}
    {Array.from({length: 10}, (_, i) => { const a = i * 0.7 + f * 0.04; return <circle key={'g' + i} cx={x + Math.cos(a) * 22} cy={y + Math.sin(a * 1.3) * 22} r={3} fill={['#ff4d6d', '#ffd166', '#4fc3ff', '#fff'][i % 4]} opacity={0.6 + 0.4 * Math.sin(f * 0.3 + i)} />; })}
    <circle cx={x - 12} cy={y - 12} r={8} fill="#fff" opacity={0.85} />
  </svg>;
};
export const buildMidnight = (s: any, f: number): Built => {
  const k = f - s.start; const ls = sceneLines(s); const gy = 930; const R = 112;
  const cd = ls.find((l) => l.o.cd)!; const boom = ls.find((l) => l.o.boom)!; const bk = f - boom.start; const after = bk >= 0;
  const drop = ls.find((l) => l.o.drop)!; const quiet = ls.find((l) => l.o.quiet)!; const show = ls.find((l) => l.o.ballshow)!; const plunge = ls.find((l) => l.o.plunge)!;
  const acts: Record<string, P> = {}; const items: React.ReactNode[] = [];
  { const x = 960; const ex: any = {acc: after ? ['partyhat'] : ['tophat']};
    if (k < 90) { const tr = travel('US', k, 0, -150, gy, x, gy, 1.8); ex.dx = tr.x - x; ex.lift = tr.lift; ex.sx = tr.sx; ex.sy = tr.sy; ex.rot = tr.rot; }
    if (after && bk < 300) { const w = warp(bk); const ph = (w % 34) / 34; const j = jump(ph * 1.1 - 0.05, 130); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; ex.rot = Math.sin(w * 0.1) * 10; }
    if (f >= plunge.start && f < plunge.end + 30) { const kk = f - plunge.start; ex.sx = (ex.sx || 1) * (1 + Math.sin(kk * 1.7) * 0.03); }
    const e: Expr = after && bk < 300 ? 'laugh' : f < show.start ? 'happy' : f < cd.start ? (f >= drop.start ? 'happy' : 'normal') : f < boom.start ? 'shock' : exprOf('US', f, s, 'happy');
    items.push(<Char key="US" a={{c: 'US', x, y: gy - R * 0.98, r: R, e, look: 0, lookY: f >= show.start && f < boom.start ? -1 : 0}} f={f} ex={ex} />);
    acts.US = {x: x + (ex.dx || 0), y: gy - R * 0.98 + (ex.dy || 0) - (ex.lift || 0), r: R};
  }
  const du = after ? 1 : f < drop.start ? 0 : clamp((f - drop.start) / (boom.start - drop.start)) * 0.98;
  const fwT = after ? warp(bk) : -1; const calm = f >= quiet.start ? 0.45 : 1;
  const cam = camKeys(f, [[s.start, {x: 960, y: 600, z: 1.08}], [show.start, {x: 950, y: 330, z: 1.7}, 220], [drop.start - 20, {x: 960, y: 560, z: 1.05}, 160], [cd.start, {x: 960, y: 600, z: 1.14}, 200], [boom.start, {x: 960, y: 520, z: 1.02}, 50], [quiet.start, {x: 960, y: 640, z: 1.14}, 220]]);
  const bright = after ? lerp(1.15, 1.0, clamp(bk / 60)) : 0.72;
  const flash = after && bk < 14 ? 1 - bk / 14 : 0;
  const pk = f - plunge.start;
  return {cam, plate: s.p.plate, filter: `brightness(${bright}) saturate(${after ? 1.1 : 0.85})`, acts, shake: after && bk < 30 ? (30 - bk) / 6 : 0,
    world: <><BallPole f={f} u={du} lit={after ? 1 : 0.4} />{after && <Fireworks t={fwT} n={11} area={[80, 40, 1840, 430]} seed={5} op={calm} big={1.2} />}{items}</>,
    screen: <>
      <CountDown l={cd} f={f} />
      {!after && f >= cd.start - 60 && <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 ${200 + 60 * Math.sin(f * 0.2)}px rgba(0,0,0,.7)`}} />}
      <NYTitle k={bk} sub="2027 · NEW YORK · USA" />
      {after && <Confetti k={warp(bk)} n={90} />}
      {pk >= 0 && pk < plunge.end - plunge.start + 30 && <div style={{position: 'absolute', left: 1320, top: 260, transform: `scale(${back(pk / 14)}) rotate(4deg)`, display: 'flex', alignItems: 'center', gap: 16}}>
        <svg width={70} height={200}><rect x={22} y={8} width={26} height={160} rx={13} fill="#fff" stroke={INK} strokeWidth={5} /><rect x={29} y={lerp(30, 120, clamp(pk / 60))} width={12} height={150 - lerp(30, 120, clamp(pk / 60))} fill="#4fc3ff" /><circle cx={35} cy={172} r={24} fill="#4fc3ff" stroke={INK} strokeWidth={5} /></svg>
        <div style={{fontFamily: 'Lilita', fontSize: 80, color: '#bfe6ff', WebkitTextStroke: `5px ${INK}`}}>BRRR!</div></div>}
      {flash > 0 && <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} />}
    </>};
};

// ================================================================== FINALE + QUESTION
const ALLC = ['GU', 'PR', 'GA', 'AL', 'IDH', 'NV', 'CAL', 'AK', 'HI', 'AS'];
export const buildFinale = (s: any, f: number): Built => {
  const k = f - s.start; const ls = sceneLines(s); const gl = ls.find((l) => l.o.grid)!; const gk = f - gl.start; const R = 112;
  const bl = ls.find((l) => l.o.fact === 'baker')!; const bkk = f - bl.start;
  const acts: Record<string, P> = {}; const items: React.ReactNode[] = [];
  (['US', 'WS'] as const).forEach((c, i) => {
    const x = i === 0 ? 800 : 1120; const ex: any = {acc: c === 'WS' ? ['flower', 'partyhat'] : ['partyhat']};
    const per = c === 'US' ? 70 : 56; const ph = ((k + i * 14) % per) / per; if (gk > 0) { const j = jump(ph * 1.6 - 0.3, c === 'US' ? 70 : 90); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
    for (const l of ls) if (l.spk === c && l.o.hop) { const kk = f - l.start; if (kk >= 0 && kk < 70) { const j = jump((kk - 6) / 30, 120); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; } }
    items.push(<Char key={c} a={{c, x, y: 935 - R, r: R, e: exprOf(c, f, s, 'happy'), look: i === 0 ? 1 : -1}} f={f} ex={ex} />);
    acts[c] = {x, y: 935 - R + (ex.dy || 0), r: R};
  });
  const pos = ALLC.map((_, i) => { const row = i < 5 ? 0 : 1; const col = row === 0 ? i : i - 5; return {x: 960 + (col - 2) * 260 - 118, y: 230 + row * 188}; });
  const grid = gk >= 0 ? ALLC.map((c, i) => { const kk = gk - i * 7; if (kk < 0) return null; const p = pos[i];
    const j = jump(((kk + i * 13) % 60) / 40 - 0.2, 18);
    return <div key={c} style={{position: 'absolute', left: p.x, top: p.y, width: 236, height: 170, transform: `scale(${back(kk / 12)})`, background: '#141622', border: `4px solid ${INK}`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 6px 0 rgba(0,0,0,.35)'}}>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${FLAGCOL[c] || '#3a5bd9'}, #15172a)`}} />
      <div style={{position: 'absolute', left: -800, top: -800}}><Char a={{c, x: 800 + 118, y: 800 + 98 + j.dy, r: 46, e: 'laugh'}} f={f} ex={{acc: ['partyhat'], sx: j.sx, sy: j.sy}} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '2px 0', background: 'rgba(0,0,0,.55)', textAlign: 'center', fontFamily: 'Lilita', fontSize: 19, color: '#fff', letterSpacing: 1}}>{NAME[c]}</div>
    </div>; }) : null;
  const baker = bkk >= 0 && f < gl.start + 10 ? <div style={{position: 'absolute', left: 1240, top: 170, width: 520, transform: `scale(${back(bkk / 14)}) rotate(2deg)`, opacity: clamp((gl.start + 10 - f) / 10), background: '#1c6fb3', border: `5px solid ${INK}`, borderRadius: 18, overflow: 'hidden', boxShadow: '0 8px 0 rgba(0,0,0,.35)'}}>
    <svg width={520} height={220}><defs><pattern id="wv2" width={40} height={20} patternUnits="userSpaceOnUse"><path d="M0,10 q10,-6 20,0 t20,0" stroke="#fff" strokeWidth={1.5} fill="none" opacity={0.25} /></pattern></defs><rect width={520} height={220} fill="url(#wv2)" />
      <ellipse cx={260} cy={120} rx={90} ry={40} fill="#f0e0b2" stroke={INK} strokeWidth={4} /><ellipse cx={240} cy={110} rx={40} ry={14} fill="#9bd06b" />
      {[[200, 96], [290, 104], [250, 130]].map(([x, y], i) => <path key={i} d={`M${x},${y} q8,-10 16,0 q8,-10 16,0`} stroke={INK} strokeWidth={3} fill="none" transform={`translate(0,${Math.sin(f * 0.1 + i) * 4})`} />)}
      <text x={260} y={200} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke">POPULATION: 0 · UTC−12</text></svg>
    <div style={{background: '#fffdf3', padding: '6px 0', textAlign: 'center', fontFamily: 'Lilita', fontSize: 34, color: '#c1121f', borderTop: `4px solid ${INK}`}}>BAKER ISLAND · USA</div></div> : null;
  const cam = camKeys(f, [[s.start, {x: 960, y: 600, z: 1.15}], [s.start + 40, {x: 960, y: 560, z: 1.06}, 300], [gl.start, {x: 960, y: 540, z: 1.0}, 160]]);
  return {cam, plate: s.p.plate, filter: 'brightness(1.05)', acts, world: <><Fireworks t={k} n={10} area={[60, 40, 1860, 420]} seed={21} big={1.1} />{items}</>,
    screen: <>{grid}{baker}{gk >= 20 && <Stamp x={960} y={150} k={gk - 20} text="22 HOURS OF NEW YEAR!" col="#1e9e3e" size={58} />}<Confetti k={k} n={50} speed={0.8} /></>};
};
export const buildQuestion = (s: any, f: number): Built => {
  const k = f - s.start;
  const items = (['US', 'WS'] as const).map((c, i) => { const x = 640 + i * 640; const u = (k - i * 8) / 18; const j = jump(u, 160); const y = lerp(1300, 760, eOut(clamp(u * 1.5))); return <Char key={c} a={{c, x, y: y + j.dy, r: 150, e: 'laugh'}} f={f} ex={{acc: ['partyhat'], sx: j.sx, sy: j.sy}} />; });
  return {cam: {x: 960, y: 540, z: 1}, plate: 'midnight_fireworks', filter: 'blur(6px) brightness(0.5)', acts: {}, noBubble: true, world: null, screen: <>
    <Fireworks t={k + 200} n={6} seed={33} op={0.7} />{items}
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', transform: `scale(${back(k / 14)}) rotate(-2deg)`, fontFamily: 'Lilita', fontSize: 110, lineHeight: 1.05, color: '#ffd166', WebkitTextStroke: `7px ${INK}`, textShadow: `0 10px 0 ${INK}`}}>WOULD <span style={{color: '#06d6a0'}}>YOU</span> CELEBRATE<br />NEW YEAR TWICE?</div>
  </>};
};

// ================================================================== REAL FACT card
const FACTC: Record<string, string> = {gu: 'GU', tz6: 'US', ball1907: 'US', ball: 'US', polar: 'US', food: 'GA', moonpie: 'AL', potato: 'IDH', vegas: 'NV', rose: 'CAL', polarnight: 'AK', hi: 'HI', as: 'AS', samoa: 'WS', baker: 'US', pr: 'PR'};
const sceneType = (f: number) => { const s = SCENES.find((s: any) => s.start <= f && f < s.end); return s ? s.type : ''; };
export const FactCard: React.FC<{f: number}> = ({f}) => {
  const l = LINES.find((l) => l.o.fact && l.start <= f && f < l.end + 20); if (!l) return null;
  const [big, sub] = FACTS[l.o.fact]; const k = f - l.start; const out = clamp((l.end + 20 - f) / 12);
  const call = sceneType(f) === 'call';
  return <div style={{position: 'absolute', left: call ? 600 : 580, top: call ? 150 : 610, width: 760, transform: `rotate(-1.2deg) scale(${(0.6 + 0.4 * back(k / 14)) * out * (call ? 0.85 : 1)})`, transformOrigin: 'center', opacity: clamp(k / 6) * out, background: '#fffdf6', border: `5px solid ${INK}`, borderRadius: 14, boxShadow: '0 12px 0 rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', gap: 22, padding: '16px 24px'}}>
    <div style={{position: 'absolute', left: 20, top: -24, padding: '2px 14px', background: '#2fb344', border: `3px solid ${INK}`, borderRadius: 6, fontFamily: 'Lilita', fontSize: 24, color: '#fff', letterSpacing: 2}}>✔ REAL FACT</div>
    <div style={{borderRadius: '50%', border: `5px solid ${INK}`, transform: `rotate(${Math.sin(f * 0.06) * 6}deg)`}}><FlagDot c={FACTC[l.o.fact] || 'US'} s={96} /></div>
    <div><div style={{fontFamily: 'Lilita', fontSize: 50, color: '#c1121f', lineHeight: 1.02}}>{big}</div><div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 25, color: INK, marginTop: 6, lineHeight: 1.15}}>{sub}</div></div>
  </div>;
};
export const Calendar: React.FC<{f: number}> = () => null;
