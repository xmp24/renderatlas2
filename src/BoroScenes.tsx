// "Tak Ada yang Mau ke Borobudur... Kecuali SATU Negara" - scenes, HUDs, FX (Nation Games style, 2D illustrated plates)
import React from 'react';
import {Img, staticFile} from 'remotion';
import {W, H, clamp, eOut, eIO, back, lerp, hash, LINES, SCENES, Line, Char, Bubble, NAME, amp, Typed} from './BoroCore';
import {INK, Expr, FlagDot, Ball, Emoji} from './BoroChars';
import {TL, CFG} from './BoroCore';

const GUESTS: string[] = TL.guests;
const ALLG: string[] = [...GUESTS, 'IN'];
const EMO: Record<string, Expr> = {excited: 'happy', happy: 'happy', sad: 'sad', calm: 'normal', scared: 'scared', angry: 'angry', proud: 'proud', neutral: 'normal', laugh: 'laugh', smug: 'smug'};
type Cam = {x: number; y: number; z: number};
const sceneLines = (s: any) => LINES.filter((l) => l.start >= s.start && l.start < s.end);
const curLine = (s: any, f: number): Line | null => { let r: Line | null = null; for (const l of sceneLines(s)) if (l.start <= f) r = l; return r; };
const sceneOpt = (s: any, f: number, key: string) => { let v: any; let at = -1; for (const l of sceneLines(s)) if (l.start <= f && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
const lastSceneParam = (f: number, key: string) => { let v: any; for (const s of SCENES) if (s.start <= f && s.p[key] !== undefined) v = s.p[key]; return v; };
const lastAny = (f: number, key: string) => { let v: any; let at = -1; for (const l of LINES) if (l.start <= f && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };

// ---------------------------------------------------------------- actors
type A = {c: string; x: number; y: number; r: number; enter: string};
const SLOTS: [number, number, number][] = [
  [190, 770, 52], [370, 760, 50], [550, 750, 48], [1390, 750, 48], [1570, 760, 50], [1750, 770, 52],
  [540, 935, 58], [690, 965, 56], [1290, 960, 56], [1500, 935, 58]];
const castOf = (s: any, f: number): A[] => {
  const base: A[] = (s.p.cast || []).map((c: any[]) => ({c: c[0], x: c[1], y: Math.min(c[2], 840) - 30, r: c[3], enter: c[4] || 'none'}));
  if (s.type === 'arrive' || s.type === 'finale') {
    const arrived: string[] = s.type === 'finale' ? GUESTS : [];
    if (s.type === 'arrive') for (const l of LINES) if (l.o.arrive && l.start <= f && l.start >= s.start) arrived.push(l.o.arrive);
    arrived.forEach((g) => { const k = GUESTS.indexOf(g); const sl = SLOTS[k]; base.push({c: g, x: sl[0], y: sl[1] - 30, r: sl[2], enter: s.type === 'arrive' ? 'arrive' : 'none'}); });
  }
  return base;
};
const arriveAt = (s: any, c: string) => { for (const l of sceneLines(s)) if (l.o.arrive === c) return l.start; return s.start; };
const posOf = (s: any, a: A, f: number): {x: number; y: number; rot: number; sx: number; sy: number; vis: boolean} => {
  let x = a.x, y = a.y, rot = 0, sx = 1, sy = 1;
  const k = f - s.start;
  // grounded travel: small step bob only while moving
  const walkIn = (k0: number, dur: number, fromL: boolean) => { const u = clamp(k0 / dur); const e = eIO(u); x = lerp(fromL ? -180 : W + 180, a.x, e); const moving = u > 0 && u < 1; y = a.y - (moving ? Math.abs(Math.sin(k0 * 0.3)) * 8 : 0); rot = moving ? Math.sin(k0 * 0.3) * 4 : 0; };
  if (a.enter === 'drop' || a.enter === 'slide') walkIn(k, 80, a.x < W / 2);
  else if (a.enter === 'skid') { const u = eOut(clamp(k / 55)); x = lerp(W + 250, a.x, u); rot = (1 - u) * -540; }
  else if (a.enter === 'arrive') { const t0 = arriveAt(s, a.c); const kk = f - t0; if (kk < 0) return {x, y, rot, sx, sy, vis: false}; walkIn(kk, 56, a.x < W / 2); }
  // celebration: one staggered hop for everyone after the "everyone came" line
  const cel = sceneOpt(s, f, 'act');
  if (s.type === 'arrive' && cel.v === 'jump') { const kk = f - cel.at - (ALLG.indexOf(a.c) + 1) * 4; if (kk > 0 && kk < 30) y -= Math.sin((kk / 30) * Math.PI) * 46; }
  if (s.type === 'finale' && a.c !== 'ID' && a.c !== 'IN') rot += Math.sin(f * 0.04 + hash(a.c.charCodeAt(0)) * 6) * 3;
  return {x, y, rot, sx, sy, vis: true};
};
const actFx = (l: Line | null, c: string, f: number) => {
  let dy = 0, dx = 0, rot = 0, sx = 1, sy = 1;
  if (!l || l.spk !== c) return {dy, dx, rot, sx, sy};
  const k = f - l.start; const act = l.o.act;
  if (act === 'jump') {
    if (k >= 0 && k < 9) { const q = Math.sin((k / 9) * Math.PI); sy = 1 - 0.12 * q; sx = 1 + 0.1 * q; }
    else if (k >= 9 && k < 39) { const q = (k - 9) / 30; dy = -Math.sin(q * Math.PI) * 64; sy = 1 + 0.06 * Math.cos(q * Math.PI); sx = 2 - sy; }
    else if (k >= 39 && k < 50) { const q = Math.sin(((k - 39) / 11) * Math.PI); sy = 1 - 0.1 * q; sx = 1 + 0.08 * q; }
  }
  if (act === 'bounce' && k < 60) rot += Math.sin(k * 0.22) * 4 * (1 - k / 60);
  if (act === 'spin') rot += 360 * eIO(clamp((k - 4) / 44));
  if (act === 'shake' && k < 50) dx += Math.sin(k * 1.6) * 5 * (1 - k / 50);
  return {dy, dx, rot, sx, sy};
};
const exprOf = (s: any, c: string, f: number): Expr => {
  let e: Expr = (s.p.mood || 'happy') as Expr;
  if (s.type === 'arrive' || s.type === 'finale') e = 'happy';
  for (const l of sceneLines(s)) {
    if (l.start > f) break;
    if (l.o.ex && l.o.ex[c]) e = l.o.ex[c];
    if (l.spk === c && f < l.end + 40) e = (l.o.e || EMO[(l as any).emo] || e) as Expr;
    else if (l.spk === c && l.o.e) e = l.o.e;
  }
  return e;
};

// ---------------------------------------------------------------- camera (slow eased moves, stable during dialogue)
const BGX = 1.08;
const camShot = (s: any, l: Line | null, actors: {a: A; p: any}[]): Cam => {
  const name = l ? (l.o.cam || 'spk') : 'wide';
  const find = (c: string) => actors.find((q) => q.a.c === c);
  const rest = (q: any) => ({x: q.a.x, y: q.a.y});
  if (name.startsWith('two:')) { const [a, b] = name.slice(4).split(',').map(find); if (a && b) { const pa = rest(a), pb = rest(b); return {x: lerp(W / 2, (pa.x + pb.x) / 2, 0.6), y: lerp(H / 2, (pa.y + pb.y) / 2 - 170, 0.5), z: 1.1}; } }
  const q = name === 'spk' && l ? find(l.spk) : find(name);
  if (q && (s.type === 'stage')) { const p = rest(q); return {x: lerp(W / 2, p.x, 0.4), y: lerp(H / 2, p.y - 190, 0.4), z: 1.1}; }
  return {x: W / 2, y: H / 2, z: 1};
};
const clampCam = (c: Cam): Cam => {
  const hw = W / 2 / c.z, hh = H / 2 / c.z, mx = (W * (BGX - 1)) / 2, my = (H * (BGX - 1)) / 2;
  return {x: clamp(c.x, -mx + hw, W + mx - hw), y: clamp(c.y, -my + hh, H + my - hh), z: c.z};
};
const CAMD = 96;
const camAt = (s: any, f: number, actors: {a: A; p: any}[]): Cam => {
  if (s.type === 'calls' || s.type === 'rsvp' || s.type === 'question') return {x: W / 2 + Math.sin(f * 0.004) * 14, y: H / 2, z: 1.02 + 0.01 * Math.sin(f * 0.005)};
  if (s.type === 'sail' || s.p.drive) return clampCam({x: W / 2 + Math.sin(f * 0.003) * 20, y: H / 2, z: 1.02 + 0.02 * clamp((f - s.start) / 900)});
  let cur: Cam = {x: W / 2, y: H / 2, z: 1};
  for (const l of sceneLines(s)) {
    if (l.start > f) break;
    const tgt = camShot(s, l, actors);
    const nx = sceneLines(s).find((q) => q.start > l.start);
    const tEnd = Math.min(f, nx ? nx.start : f);
    const u = eIO(clamp((tEnd - l.start) / CAMD));
    cur = {x: lerp(cur.x, tgt.x, u), y: lerp(cur.y, tgt.y, u), z: lerp(cur.z, tgt.z, u)};
  }
  const drift = 1 + 0.022 * clamp((f - s.start) / 900);
  return clampCam({x: cur.x, y: cur.y, z: cur.z * drift});
};
const toScreen = (p: {x: number; y: number}, c: Cam) => ({x: (p.x - c.x) * c.z + W / 2, y: (p.y - c.y) * c.z + H / 2});

// ---------------------------------------------------------------- FX
const Mist: React.FC<{f: number; op: number; y0?: number; n?: number; seed?: number}> = ({f, op, y0 = 560, n = 9, seed = 0}) => op <= 0.01 ? null : <svg width={W * 1.2} height={H} style={{position: 'absolute', left: -W * 0.1, top: 0, opacity: op}}>
  <defs><filter id={`mb${seed}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="38" /></filter></defs>
  <g filter={`url(#mb${seed})`}>{Array.from({length: n}, (_, i) => { const j = i + seed * 31; const sp = 0.25 + hash(j) * 0.35; const x = ((hash(j * 7) * W * 1.6 + f * sp) % (W * 1.6)) - W * 0.2; const y = y0 + hash(j * 3) * 380; return <ellipse key={i} cx={x} cy={y} rx={330 + hash(j * 5) * 260} ry={70 + hash(j * 9) * 50} fill="#eef2f8" opacity={0.55 + hash(j * 11) * 0.35} />; })}</g>
</svg>;
const SunGlow: React.FC<{f: number; x: number; y: number; op: number}> = ({f, x, y, op}) => <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: op}}>
  <defs><radialGradient id="sg"><stop offset="0" stopColor="#fff4c2" stopOpacity="0.95" /><stop offset="0.35" stopColor="#ffc96b" stopOpacity="0.45" /><stop offset="1" stopColor="#ff9f43" stopOpacity="0" /></radialGradient></defs>
  {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2 + f * 0.0016; return <path key={i} d={`M${x},${y} L${x + Math.cos(a - 0.05) * 1500},${y + Math.sin(a - 0.05) * 1500} L${x + Math.cos(a + 0.05) * 1500},${y + Math.sin(a + 0.05) * 1500} Z`} fill="#ffe3a0" opacity={0.07 + 0.03 * Math.sin(f * 0.03 + i)} />; })}
  <circle cx={x} cy={y} r={420 + 20 * Math.sin(f * 0.02)} fill="url(#sg)" />
</svg>;
const Lanterns: React.FC<{f: number; n: number}> = ({f, n}) => <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
  <defs><radialGradient id="lg"><stop offset="0" stopColor="#ffd27a" stopOpacity="0.8" /><stop offset="1" stopColor="#ff8a00" stopOpacity="0" /></radialGradient></defs>
  {Array.from({length: n}, (_, i) => { const d = 0.4 + hash(i * 3) * 0.6; const v = 0.5 + d * 0.9; const y = H + 80 - ((hash(i * 11) * (H + 200) + f * v) % (H + 200)); const x = hash(i * 7) * W + Math.sin(f * 0.012 + i) * 30 * d; const s = 14 + d * 22; const fl = 0.85 + 0.15 * Math.sin(f * 0.2 + i * 3);
    return <g key={i} opacity={0.5 + d * 0.5}><circle cx={x} cy={y} r={s * 2.4} fill="url(#lg)" opacity={fl} /><path d={`M${x - s * 0.55},${y - s * 0.7} Q${x},${y - s * 0.95} ${x + s * 0.55},${y - s * 0.7} L${x + s * 0.42},${y + s * 0.62} L${x - s * 0.42},${y + s * 0.62} Z`} fill="#ffb347" stroke="#7a3d00" strokeWidth={1.6} /><ellipse cx={x} cy={y + s * 0.55} rx={s * 0.22} ry={s * 0.1} fill="#fff3c4" opacity={fl} /></g>; })}
</svg>;
const Confetti: React.FC<{f: number; t0: number; n?: number; x?: number; y?: number}> = ({f, t0, n = 120, x: x0 = W / 2, y: y0 = H * 0.55}) => { const k = f - t0; if (k < 0 || k > 200) return null; return <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
  {Array.from({length: n}, (_, i) => { const vx = (hash(i) - 0.5) * 22, vy = -14 - hash(i * 3) * 16; const x = x0 + vx * k; const y = y0 + vy * k + 0.5 * 0.5 * k * k; return <rect key={i} x={x} y={y} width={12} height={7} fill={['#e70011', '#ffffff', '#ffd166', '#2a9d8f', '#ff9933', '#138808'][i % 6]} stroke={INK} strokeWidth={0.8} transform={`rotate(${k * 9 + i * 30} ${x} ${y})`} opacity={clamp((200 - k) / 40)} />; })}
</svg>; };
const Flash: React.FC<{f: number; t0: number; d?: number; col?: string}> = ({f, t0, d = 12, col = '#fff'}) => { const k = f - t0; if (k < 0 || k > d) return null; return <div style={{position: 'absolute', inset: 0, background: col, opacity: (1 - k / d) * 0.7}} />; };
const Burst: React.FC<{f: number; t0: number; text: string; x: number; y: number; col?: string}> = ({f, t0, text, x, y, col = '#ffd166'}) => { const k = f - t0; if (k < 0 || k > 80) return null; const p = (0.6 + 0.4 * eOut(k / 14)) * clamp((80 - k) / 14);
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p}) rotate(-6deg)`, opacity: clamp(k / 5)}}>
    <svg width={500} height={260} viewBox="-250 -130 500 260" style={{position: 'absolute', left: -250, top: -130}}><path d={Array.from({length: 24}, (_, i) => { const a = (i / 24) * Math.PI * 2, rr = i % 2 ? 160 : 215; return `${i ? 'L' : 'M'}${Math.cos(a) * rr},${Math.sin(a) * rr * 0.5}`; }).join('') + 'Z'} fill={col} stroke={INK} strokeWidth={6} /></svg>
    <div style={{position: 'relative', fontFamily: 'Lilita', fontSize: 62, color: '#fff', WebkitTextStroke: `3px ${INK}`, textShadow: `0 6px 0 ${INK}`, whiteSpace: 'nowrap', transform: 'translate(-50%,-50%)'}}>{text}</div>
  </div>; };
// flying tickets (one per country)
const Tickets: React.FC<{f: number; t0: number}> = ({f, t0}) => { const k = f - t0; if (k < 0 || k > 260) return null;
  return <div style={{position: 'absolute', inset: 0}}>{ALLG.map((g, i) => { const kk = k - i * 8; if (kk < 0) return null; const u = clamp(kk / 100); const ang = -Math.PI * 0.95 + (i / (ALLG.length - 1)) * Math.PI * 0.9; const x = 820 + Math.cos(ang) * eOut(u) * 1150, y = 560 + Math.sin(ang) * eOut(u) * 560 - Math.sin(u * Math.PI) * 140; return <div key={g} style={{position: 'absolute', left: x - 70, top: y - 38, transform: `rotate(${u * 420 + i * 17}deg) scale(${0.7 + u * 0.5})`, opacity: clamp((1 - u) * 3)}}>
    <svg width={140} height={76} viewBox="0 0 140 76"><path d="M4,4 H136 V28 A10,10 0 0 0 136,48 V72 H4 V48 A10,10 0 0 0 4,28 Z" fill="#ffe8a3" stroke={INK} strokeWidth={4} /><line x1={100} y1={8} x2={100} y2={68} stroke={INK} strokeWidth={2.5} strokeDasharray="5 4" /><path d="M118,22 q-8,10 0,12 q8,-2 0,-12 M108,52 h20 M110,46 h16 q-2,-12 -8,-12 q-6,0 -8,12" fill="#c8a25a" stroke={INK} strokeWidth={2} /><text x={14} y={46} fontFamily="Lilita" fontSize={24} fill="#c8102e">TIKET</text></svg>
    <div style={{position: 'absolute', left: 50, top: 40}}><FlagDot c={g} s={32} /></div></div>; })}</div>; };

// guide flag held by Indonesia (rolls up when Indonesia gives up)
const flagRoll = (f: number) => {
  const a = lastAny(f, 'foldflag'), b = lastAny(f, 'fogup');
  if (a.at < 0 || f < a.at) return 0;
  if (b.at > a.at && f >= b.at) return 1 - eIO(clamp((f - b.at - 10) / 40));
  return eIO(clamp((f - a.at - 20) / 80));
};
const GuideFlag: React.FC<{x: number; y: number; r: number; f: number; roll: number}> = ({x, y, r, f, roll}) => {
  const L = r * 2.5, fw = r * 1.3 * (1 - roll * 0.85), fh = r * 0.85;
  const px = x + r * 0.98, top = y - r * 1.9;
  const wv = (t: number) => Math.sin(f * 0.12 - t * 4) * r * 0.08 * (1 - roll);
  const pts = (yy: number) => Array.from({length: 9}, (_, i) => { const t = i / 8; return `${px + t * fw},${yy + wv(t) * (0.3 + t)}`; });
  const top1 = pts(top), mid = pts(top + fh / 2), bot = pts(top + fh);
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
    <line x1={px} y1={top - r * 0.12} x2={px - r * 0.12} y2={top + L} stroke="#6b4423" strokeWidth={r * 0.09} strokeLinecap="round" />
    <circle cx={px} cy={top - r * 0.14} r={r * 0.09} fill="#ffd166" stroke={INK} strokeWidth={2} />
    <path d={`M${top1.join(' L')} L${[...mid].reverse().join(' L')} Z`} fill="#e70011" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d={`M${mid.join(' L')} L${[...bot].reverse().join(' L')} Z`} fill="#ffffff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </svg>;
};
// ten stupa keychains on a ring
const Keychains: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
  <circle cx={x} cy={y} r={26} fill="none" stroke="#b8c1cc" strokeWidth={5} />
  {Array.from({length: 10}, (_, i) => { const a = Math.PI * (0.15 + (i / 9) * 0.7) + Math.sin(f * 0.05 + i) * 0.08; const cx = x + Math.cos(a) * 26, cy = y + Math.sin(a) * 26; const lx = cx + Math.cos(a) * 26, ly = cy + Math.sin(a) * 26;
    return <g key={i}><line x1={cx} y1={cy} x2={lx} y2={ly} stroke="#9aa4ad" strokeWidth={2} /><path d={`M${lx - 9},${ly + 18} Q${lx - 9},${ly} ${lx},${ly - 2} Q${lx + 9},${ly} ${lx + 9},${ly + 18} Z`} fill="#c9a66b" stroke={INK} strokeWidth={2} /><rect x={lx - 1.5} y={ly - 9} width={3} height={8} fill="#c9a66b" stroke={INK} strokeWidth={1} /></g>; })}
</svg>;
// tour minibus with Indonesia at the wheel
const Bus: React.FC<{x: number; y: number; f: number; moving: number; e: Expr}> = ({x, y, f, moving, e}) => {
  const bob = moving ? Math.sin(f * 0.5) * 2.5 : 0; const wr = f * 6 * moving;
  return <div style={{position: 'absolute', left: x - 300, top: y - 300 + bob, width: 600, height: 320}}>
    <svg width={600} height={320} viewBox="0 0 600 320" style={{position: 'absolute', left: 0, top: 0}}>
      <path d="M30,250 L30,110 Q30,80 62,80 L500,80 Q560,80 575,150 L585,250 Z" fill="#f4a261" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M30,200 L585,200 L585,232 L30,232 Z" fill="#2a9d8f" stroke={INK} strokeWidth={4} />
      <path d="M60,175 C160,160 260,190 420,170" stroke="#e76f51" strokeWidth={12} fill="none" strokeLinecap="round" />
      {[60, 160, 260, 350].map((wx, i) => <rect key={i} x={wx} y={96} width={78} height={66} rx={10} fill="#bfe6ff" stroke={INK} strokeWidth={5} />)}
      <rect x={440} y={92} width={110} height={98} rx={14} fill="#d8f0ff" />
    </svg>
    <div style={{position: 'absolute', left: 440, top: 92, width: 110, height: 98, borderRadius: 14, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 55 - 2.2 * 40, top: 58 - 2.2 * 40}}><Ball c="ID" r={40} e={e} t={f} look={1} acc={['songkok']} /></div>
    </div>
    <svg width={600} height={320} viewBox="0 0 600 320" style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={440} y={92} width={110} height={98} rx={14} fill="none" stroke={INK} strokeWidth={6} />
      <path d="M452,100 L470,100 L452,124 Z" fill="#fff" opacity={0.5} />
      <rect x={566} y={206} width={18} height={14} rx={4} fill="#ffe066" stroke={INK} strokeWidth={3} />
      {[140, 470].map((cx, i) => <g key={i} transform={`translate(${cx},252) rotate(${wr})`}><circle r={42} fill="#2b2b33" stroke={INK} strokeWidth={6} /><circle r={18} fill="#c9ccd4" stroke={INK} strokeWidth={4} /><line x1={-18} y1={0} x2={18} y2={0} stroke={INK} strokeWidth={4} /><line x1={0} y1={-18} x2={0} y2={18} stroke={INK} strokeWidth={4} /></g>)}
      <text x={70} y={226} fontFamily="Lilita" fontSize={26} fill="#fff" stroke={INK} strokeWidth={1.2}>TUR BOROBUDUR</text>
    </svg>
  </div>;
};
// Borobudur-style outrigger ship (from the temple reliefs)
const Ship: React.FC<{x: number; y: number; f: number; speed: number}> = ({x, y, f, speed}) => {
  const rk = Math.sin(f * 0.05) * 3; const bob = Math.sin(f * 0.07) * 8;
  return <div style={{position: 'absolute', left: x - 380, top: y - 470 + bob, width: 760, height: 560, transform: `rotate(${rk}deg)`, transformOrigin: '50% 85%'}}>
    <svg width={760} height={560} viewBox="0 0 760 560" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {/* sails (tanja, tilted quadrilaterals) */}
      <line x1={300} y1={450} x2={280} y2={70} stroke="#6b4423" strokeWidth={12} strokeLinecap="round" />
      <line x1={500} y1={450} x2={490} y2={140} stroke="#6b4423" strokeWidth={10} strokeLinecap="round" />
      <path d={`M150,${130 + speed * 6} L330,60 L360,330 L190,370 Z`} fill="#f3e3c3" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M170,190 L345,130 M180,260 L352,210 M188,330 L358,292" stroke="#c9a66b" strokeWidth={4} />
      <path d={`M390,${190 + speed * 6} L520,130 L545,350 L420,380 Z`} fill="#efd9b0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M405,250 L532,200 M412,315 L540,280" stroke="#c9a66b" strokeWidth={4} />
      {/* outrigger */}
      <line x1={230} y1={470} x2={230} y2={515} stroke="#8a5a2b" strokeWidth={9} /><line x1={540} y1={470} x2={540} y2={515} stroke="#8a5a2b" strokeWidth={9} />
      <path d="M120,512 Q385,535 650,512 L640,528 Q385,550 130,528 Z" fill="#a8743a" stroke={INK} strokeWidth={5} />
      {/* hull */}
      <path d="M40,410 Q60,400 90,440 L670,440 Q700,400 730,395 Q720,470 640,498 L140,498 Q60,480 40,410 Z" fill="#8a5a2b" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M90,458 L670,458" stroke="#5e3b1a" strokeWidth={5} />
      <path d="M120,476 L640,476" stroke="#b07b42" strokeWidth={4} />
      {[180, 260, 340, 420, 500, 580].map((cx, i) => <circle key={i} cx={cx} cy={448} r={8} fill="#e9c46a" stroke={INK} strokeWidth={3} />)}
    </svg>
  </div>;
};
const Waves: React.FC<{f: number; y: number; col: string; amp: number; sp: number; op?: number}> = ({f, y, col, amp: a, sp, op = 1}) => {
  const pts = Array.from({length: 41}, (_, i) => { const x = (i / 40) * (W + 200) - 100; return `${x},${y + Math.sin(i * 0.9 + f * sp) * a + Math.sin(i * 0.37 - f * sp * 0.6) * a * 0.5}`; });
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: op}}><path d={`M-100,${H} L${pts.join(' L')} L${W + 100},${H} Z`} fill={col} stroke={INK} strokeWidth={4} /></svg>;
};
const SpeedLines: React.FC<{f: number; op: number}> = ({f, op}) => op <= 0 ? null : <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: op}}>
  {Array.from({length: 22}, (_, i) => { const y = 120 + hash(i * 5) * 760; const len = 140 + hash(i) * 260; const x = ((hash(i * 3) * (W + 600) + f * (22 + hash(i * 9) * 16)) % (W + 600)) - 300; return <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke="#ffffff" strokeWidth={3 + hash(i * 7) * 3} strokeLinecap="round" opacity={0.55} />; })}
</svg>;

// ---------------------------------------------------------------- HUDs
const DOT: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'], '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'], '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'], '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'], '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'], '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'], '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'], ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'], ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000']};
const DotText: React.FC<{t: string; d: number; col: string}> = ({t, d, col}) => <svg width={t.length * 6 * d} height={7 * d}>{Array.from(t).map((ch, ci) => (DOT[ch] || DOT['0']).map((row, ry) => Array.from(row).map((b, rx) => <circle key={`${ci}-${ry}-${rx}`} cx={ci * 6 * d + rx * d + d / 2} cy={ry * d + d / 2} r={d * 0.4} fill={b === '1' ? col : 'rgba(255,255,255,.06)'} style={{filter: b === '1' ? `drop-shadow(0 0 ${d * 0.6}px ${col})` : undefined}} />)))}</svg>;
const rsvpAt = (f: number) => { const r = lastAny(f, 'rsvp'); return {n: r.v === undefined ? 0 : r.v, at: r.at}; };
const LEDBoard: React.FC<{f: number}> = ({f}) => {
  const {n, at} = rsvpAt(f); const k = f - at; const prev = at >= 0 ? rsvpAt(at - 1).n : 0; const up = n >= prev;
  const zero = n === 0 && at > 0;
  const col = zero ? '#ff3b3b' : up ? '#53ff7a' : '#ff9f1c';
  const flash = k >= 0 && k < 24 && at >= 0 ? (Math.floor(k / 4) % 2 ? 1 : 0.4) : 1;
  return <div style={{position: 'absolute', right: 28, top: 22, width: 372, padding: '10px 16px 12px', borderRadius: 14, background: 'linear-gradient(180deg,#151a2e,#0a0d1a)', border: `5px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,.35), inset 0 0 0 3px #39415e'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Lilita', fontSize: 17, letterSpacing: 2, color: '#ffd166'}}><span>TUR SUNRISE · PENGUNJUNG</span><span style={{color: '#8892b0'}}>11 TIKET</span></div>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 6}}>
      <div style={{fontFamily: 'Lilita', fontSize: 30, color: col, lineHeight: 1, textShadow: `0 0 10px ${col}`}}>{zero ? 'KOSONG' : 'IKUT'}</div>
      <div style={{marginLeft: 'auto', opacity: flash}}><DotText t={`${String(n).padStart(2, '0')}/11`} d={6.5} col={col} /></div>
    </div>
  </div>;
};
const Clock: React.FC<{f: number}> = ({f}) => {
  const c: string = lastSceneParam(f, 'clock') || '05:30'; const hh = parseInt(c.slice(0, 2), 10);
  const night = hh >= 18 || hh < 5; const colon = Math.floor(f / 30) % 2 === 0;
  return <div style={{position: 'absolute', right: 28, top: 138, display: 'flex', alignItems: 'center', gap: 10, padding: '6px 14px 6px 10px', borderRadius: 12, background: 'linear-gradient(180deg,#1d2440,#0e1222)', border: `4px solid ${INK}`, boxShadow: '0 6px 0 rgba(0,0,0,.3)'}}>
    <Emoji n={night ? 'crescent-moon' : (hh < 7 ? 'sunrise' : 'sun')} s={34} />
    <div style={{opacity: 1}}><DotText t={colon ? c : c.replace(':', ' ')} d={4.4} col="#ffd166" /></div>
  </div>;
};
const Board: React.FC<{f: number}> = ({f}) => {
  const day = lastSceneParam(f, 'day') || 'H-7';
  return <div style={{position: 'absolute', left: 24, top: 20}}>
    <div style={{display: 'inline-block', padding: '3px 10px', background: '#1d3c8f', border: `3px solid ${INK}`, borderRadius: 6, fontFamily: 'Lilita', fontSize: 15, letterSpacing: 1.5, color: '#fff'}}>CERITA FIKSI · FAKTA ASLI</div>
    <div style={{marginTop: 6, width: 310, padding: '10px 16px', borderRadius: 10, background: '#2f4a3a', border: '8px solid #8a5a2b', boxShadow: '0 8px 0 rgba(0,0,0,.3)'}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 17, color: 'rgba(255,255,255,.72)', letterSpacing: 1}}>TUR BOROBUDUR</div>
      <div style={{fontFamily: 'Lilita', fontSize: 34, color: '#f6f1e3', letterSpacing: 1, textShadow: '0 0 2px rgba(255,255,255,.5)'}}>{day}</div>
    </div>
  </div>;
};
const CHECK: [string, string, string][] = [['tiket', 'TIKET', 'ticket'], ['oleh', 'OLEH-OLEH', 'wrapped-gift'], ['rute', 'RUTE TUR', 'world-map'], ['bendera', 'BENDERA PEMANDU', 'compass'], ['prambanan', 'BONUS PRAMBANAN', 'classical-building']];
const guestState = (g: string, f: number) => { let st = g === 'IN' ? 'wait' : 'none'; for (const l of LINES) { if (l.start > f) break; if (l.spk !== g) continue; if (l.o.arrive || (g === 'IN' && l.o.rsvp !== undefined)) st = 'here'; else if (l.o.call) st = 'no'; else if (l.o.rsvp !== undefined) st = 'yes'; } return st; };
const Notebook: React.FC<{f: number}> = ({f}) => {
  const callsStart = SCENES.find((s) => s.type === 'calls')?.start ?? 1e9;
  const done = new Map<string, number>(); for (const s of SCENES) if (s.start <= f && s.p.check) { if (s.p.check === 'all') CHECK.forEach((c) => { if (!done.has(c[0])) done.set(c[0], s.start); }); else done.set(s.p.check, s.start); }
  const guests = f >= callsStart;
  return <div style={{position: 'absolute', left: 24, bottom: 26, width: 290, padding: '10px 14px 12px 34px', borderRadius: 8, background: 'repeating-linear-gradient(180deg,#fffdf4 0 27px,#c9dcf0 27px 29px)', border: `4px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,.3)', transform: 'rotate(-2deg)'}}>
    <div style={{position: 'absolute', left: 14, top: 0, bottom: 0, width: 3, background: '#e5383b'}} />
    <div style={{fontFamily: 'Lilita', fontSize: 22, color: '#c8102e', letterSpacing: 1}}>{guests ? 'DAFTAR TAMU' : 'DAFTAR TUR'}</div>
    {!guests ? CHECK.map(([k, lab, ic]) => { const t0 = done.get(k); const p = t0 === undefined ? 0 : back(clamp((f - t0 - 30) / 14)); return <div key={k} style={{display: 'flex', alignItems: 'center', gap: 8, height: 29, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 18, color: INK}}>
      <Emoji n={ic} s={22} /><span style={{flex: 1, textDecoration: p > 0.5 ? 'line-through' : 'none', textDecorationColor: '#138808'}}>{lab}</span>
      <span style={{fontSize: 24, color: '#138808', transform: `scale(${p})`}}>✔</span></div>; })
    : <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginTop: 4}}>{ALLG.map((g) => { const st = guestState(g, f); return <div key={g} style={{position: 'relative', width: 46, height: 46}}>
        <div style={{opacity: st === 'no' ? 0.45 : st === 'wait' ? 0.75 : 1, filter: st === 'no' ? 'grayscale(.8)' : undefined}}><FlagDot c={g} s={42} /></div>
        {st === 'no' && <div style={{position: 'absolute', left: 6, top: -6, fontFamily: 'Lilita', fontSize: 40, color: '#e5383b', WebkitTextStroke: `2px ${INK}`}}>✖</div>}
        {st === 'here' && <div style={{position: 'absolute', right: -6, bottom: -6, fontSize: 24, color: '#138808', fontFamily: 'Lilita', WebkitTextStroke: `1.5px ${INK}`}}>✔</div>}
        {st === 'wait' && <div style={{position: 'absolute', right: -4, bottom: -8, fontSize: 26, color: '#ff9f1c', fontFamily: 'Lilita', WebkitTextStroke: `1.5px ${INK}`}}>?</div>}
      </div>; })}</div>}
  </div>;
};
const FactCard: React.FC<{f: number}> = ({f}) => {
  let L: Line | null = null; for (const l of LINES) if (l.o.fact && f >= l.start && f < l.end + 30) L = l; if (!L) return null;
  const k = f - L.start, out = clamp((L.end + 30 - f) / 12); const p = (0.92 + 0.08 * eOut(clamp(k / 16))) * out;
  return <div style={{position: 'absolute', left: W / 2 - 560, top: 150, width: 1120, transform: `translateY(${(1 - eOut(clamp(k / 16))) * -60}px) scale(${Math.max(0.01, p)})`, transformOrigin: '50% 0', opacity: clamp(k / 8) * out}}>
    <div style={{display: 'flex', gap: 22, alignItems: 'center', padding: '20px 30px 24px', borderRadius: 26, background: '#fffdf6', border: `6px solid ${INK}`, boxShadow: '0 12px 0 rgba(20,12,40,.35)'}}>
      <div style={{flex: '0 0 auto', width: 120, height: 120, borderRadius: 60, background: 'radial-gradient(#fff6d6,#ffd166)', border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${Math.sin(f * 0.05) * 6}deg)`}}><Emoji n={L.o.fact[1]} s={78} /></div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 34, lineHeight: 1.22, color: INK}}><Typed text={L.o.show || L.text} p={clamp(k / ((L.end - L.start) * 0.85))} /></div>
    </div>
    <div style={{position: 'absolute', left: 40, top: -30, padding: '6px 20px', borderRadius: 14, background: '#138808', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 30, color: '#fff', letterSpacing: 1.5, transform: `rotate(-4deg) scale(${0.7 + 0.3 * eOut(clamp((k - 6) / 12))})`, opacity: clamp((k - 4) / 6)}}>✔ FAKTA ASLI</div>
  </div>;
};
export const HUD: React.FC<{f: number; s: any}> = ({f, s}) => (s.type === 'question' || CFG.clean) ? null : <>
  <Board f={f} /><LEDBoard f={f} /><Clock f={f} /><Notebook f={f} /><FactCard f={f} />
</>;

// ---------------------------------------------------------------- video-call phone
const CALLBG: Record<string, [string, string, string[]]> = {
  JP: ['#ffe3ea', '#f4acb7', ['shinto-shrine', 'japanese-castle', 'shinto-shrine']], TH: ['#ffe8a3', '#f4c95d', ['crown', 'sparkles', 'gem-stone']],
  KH: ['#bde0fe', '#a2d2ff', ['classical-building', 'sparkles']], US: ['#2b2d42', '#1d1f33', ['sleeping-face', 'zzz', 'alarm-clock']],
  CN: ['#ffcdb2', '#e5989b', ['hourglass-not-done', 'camera-with-flash', 'construction']], MY: ['#cfe8ff', '#90b4d8', ['oncoming-automobile', 'automobile', 'construction']],
  AU: ['#f4a261', '#e76f51', ['kangaroo', 'automobile', 'zzz']], NL: ['#a8c5ff', '#6b8fd6', ['bicycle', 'hammer-and-wrench']],
  SA: ['#ffd6a5', '#ff9f1c', ['hot-face', 'thermometer', 'sun']], KR: ['#e0c3fc', '#8ec5fc', ['microphone', 'musical-notes', 'ticket']]};
const PH = {x: 1120, y: 150, w: 520, h: 800};
const Phone: React.FC<{s: any; f: number}> = ({s, f}) => {
  let L: Line | null = null; for (const l of sceneLines(s)) if (l.o.call && l.start <= f) L = l;
  const ended = L && f > L.end + 10;
  const c = L ? L.o.call : null;
  const k = L ? f - L.start : 0;
  const slide = L ? eOut(clamp(k / 16)) : 0;
  const [b1, b2, props] = c ? CALLBG[c] : ['#334', '#223', []];
  const e: Expr = L ? (EMO[(L as any).emo] || 'sad') : 'normal';
  const stamp = L ? f - (L.end - 18) : -1;
  return <div style={{position: 'absolute', left: PH.x, top: PH.y + (1 - eOut(clamp((f - s.start) / 26))) * 900, width: PH.w, height: PH.h, borderRadius: 60, background: '#16161e', border: `7px solid ${INK}`, boxShadow: '0 18px 0 rgba(0,0,0,.35)', transform: `rotate(${2 + Math.sin(f * 0.015) * 0.8}deg)`}}>
    <div style={{position: 'absolute', left: 18, top: 18, right: 18, bottom: 18, borderRadius: 44, overflow: 'hidden', background: `linear-gradient(180deg, ${b1}, ${b2})`}}>
      {c && <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - slide) * 480}px)`}}>
        {(props as string[]).map((p, i) => <div key={p + i} style={{position: 'absolute', left: [26, 290, 300][i], top: [90, 110, 560][i], transform: `rotate(${Math.sin(f * 0.04 + i) * 8}deg)`}}><Emoji n={p} s={[150, 130, 110][i]} /></div>)}
        <div style={{position: 'absolute', left: 242 - 2.2 * 125, top: 470 - 2.2 * 125}}><Ball c={c} r={125} e={ended ? 'sad' : e} t={f} look={-1} sy={1 + amp(c, f) * 0.08} sx={1 - amp(c, f) * 0.05} rot={Math.sin(f * 0.05) * 3} acc={[]} /></div>
      </div>}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, padding: '22px 24px 12px', background: 'linear-gradient(180deg, rgba(0,0,0,.55), rgba(0,0,0,0))', display: 'flex', alignItems: 'center', gap: 10}}>
        {c && <FlagDot c={c} s={36} />}<div style={{fontFamily: 'Lilita', fontSize: 28, color: '#fff'}}>{c ? NAME[c] : ''}</div>
        <div style={{marginLeft: 'auto', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 21, color: ended ? '#ff6b6b' : '#7dff9a'}}>{ended ? 'PANGGILAN BERAKHIR' : `● 0:${String(Math.floor(k / 60) % 60).padStart(2, '0')}`}</div>
      </div>
      {stamp > 0 && <div style={{position: 'absolute', left: 60, top: 270, padding: '10px 30px', border: '8px solid #e5383b', borderRadius: 16, fontFamily: 'Lilita', fontSize: 66, color: '#e5383b', background: 'rgba(255,255,255,.78)', transform: `rotate(-14deg) scale(${lerp(2.2, 1, eOut(clamp(stamp / 9)))})`, opacity: clamp(stamp / 4)}}>BATAL!</div>}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 30, display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 84, height: 84, borderRadius: 42, background: '#e5383b', border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={44} height={44} viewBox="0 0 24 24"><path d="M3 15c5-5 13-5 18 0l-2.5 2.5-3-2v-2.5c-2.5-1-5-1-7.5 0V15.5l-3 2Z" fill="#fff" /></svg></div>
      </div>
    </div>
  </div>;
};
// RSVP tiles grid
const Tiles: React.FC<{s: any; f: number}> = ({s, f}) => <div style={{position: 'absolute', left: 860, top: 230, width: 1000}}>{GUESTS.map((g, i) => {
    const l = sceneLines(s).find((q) => q.spk === g); if (!l || f < l.start) return null;
    const k = f - l.start; const p = 0.6 + 0.4 * eOut(clamp(k / 14)); const talking = f < l.end; const col = i % 4, row = Math.floor(i / 4);
    return <div key={g} style={{position: 'absolute', left: col * 245 + (row === 2 ? 245 : 0), top: row * 225, width: 222, height: 205, borderRadius: 22, background: talking ? '#fff6d6' : '#fffdf6', border: `5px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,.3)', transform: `scale(${p * (talking ? 1.05 : 1)}) rotate(${(hash(i) - 0.5) * 6}deg)`, opacity: clamp(k / 8), overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 106 - 2.2 * 60, top: 88 - 2.2 * 60}}><Ball c={g} r={60} e={talking ? 'laugh' : 'happy'} t={f + i * 13} sy={1 + amp(g, f) * 0.1} sx={1 - amp(g, f) * 0.06} rot={talking ? Math.sin(f * 0.12) * 4 : 0} acc={[]} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 8, textAlign: 'center', fontFamily: 'Lilita', fontSize: 22, color: INK}}>{NAME[g]}</div>
      <div style={{position: 'absolute', right: 8, top: 8, padding: '2px 10px', borderRadius: 10, background: '#138808', border: `3px solid ${INK}`, fontFamily: 'Lilita', fontSize: 20, color: '#fff', transform: `scale(${eOut(clamp((k - 14) / 10))}) rotate(8deg)`}}>✔ YA</div>
    </div>; })}</div>;

// ---------------------------------------------------------------- generic stage scene
export const Stage: React.FC<{s: any; f: number}> = ({s, f}) => {
  const cast = castOf(s, f);
  const l = curLine(s, f);
  const k = f - s.start;
  const dur = Math.max(1, s.end - s.start);
  const actors = cast.map((a) => ({a, p: posOf(s, a, f)})).filter((q) => q.p.vis);
  const cam = camAt(s, f, actors);
  const fogU = sceneOpt(s, f, 'fogup'); const fogLift = fogU.v ? eIO(clamp((f - fogU.at) / 150)) : 0;
  const darkness = Math.max(0, (s.p.dim || 0) * (1 - fogLift));
  const tf = `translate(${W / 2 - cam.x * cam.z}px, ${H / 2 - cam.y * cam.z}px) scale(${cam.z})`;
  const fx = s.p.fx;
  const roll = flagRoll(f);
  const isSail = s.type === 'sail';
  // sail: ship travels right -> left after the "sail" line
  const sl = sceneOpt(s, f, 'sail');
  const shipU = sl.v ? eIO(clamp((f - sl.at) / Math.max(60, s.end - sl.at))) : 0;
  const shipX = isSail ? lerp(1250, 640, shipU) : 0, shipY = 900;
  // drive: bus crosses the rice fields
  const busX = s.p.drive ? lerp(-340, 1180, eIO(clamp(k / (dur * 0.92)))) : 0; const busMoving = s.p.drive && k < dur * 0.92 ? 1 : 0;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#1a1030'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: tf}}>
      <Img src={staticFile(`bg/${s.p.bg}.jpg`)} style={{position: 'absolute', left: -W * (BGX - 1) / 2, top: -H * (BGX - 1) / 2, width: W * BGX, height: H * BGX}} />
      {darkness > 0 && <div style={{position: 'absolute', left: -200, top: -200, width: W + 400, height: H + 400, background: `rgba(8,12,34,${clamp(darkness)})`}} />}
      {fogLift > 0 && <div style={{position: 'absolute', left: -200, top: -200, width: W + 400, height: H + 400, background: 'radial-gradient(ellipse at 30% 30%, rgba(255,200,120,.35), rgba(255,160,80,0) 60%)', opacity: fogLift}} />}
      {(fx === 'mist') && <Mist f={f} op={0.75 * (1 - fogLift)} y0={420} seed={1} />}
      {fx === 'fogsun' && <Mist f={f} op={0.6 * (1 - eIO(clamp(k / 200)))} y0={520} seed={2} />}
      {s.p.drive && <Bus x={busX} y={890} f={f} moving={busMoving} e={exprOf(s, 'ID', f)} />}
      {isSail && <>
        <Waves f={f} y={830} col="#1f8fa3" amp={10} sp={0.05} />
        <Ship x={shipX} y={shipY - 40} f={f} speed={shipU > 0 && shipU < 1 ? 1 : 0} />
      </>}
      {actors.filter((q) => !s.p.drive).sort((p, q) => p.p.y - q.p.y).map(({a, p}) => {
        let x = p.x, y = p.y;
        if (isSail && a.c === 'IN') { x = shipX + 20; y = shipY - 160 + Math.sin(f * 0.07) * 8; }
        const af = actFx(l, a.c, f);
        const spk = l ? actors.find((q) => q.a.c === l.spk) : null;
        const look = spk && spk.a.c !== a.c ? Math.sign(spk.p.x - x) : (a.c === 'ID' && s.type === 'calls' ? 1 : 0);
        const e = exprOf(s, a.c, f);
        const showFlag = a.c === 'ID' && s.type !== 'calls' && s.type !== 'rsvp';
        return <React.Fragment key={a.c}>
          <Char a={{c: a.c, x, y, r: a.r, e, look}} f={f} ex={{dy: af.dy, dx: af.dx, rot: p.rot + af.rot, sx: p.sx * af.sx, sy: p.sy * af.sy}} />
          {showFlag && <GuideFlag x={x + af.dx} y={y + af.dy} r={a.r} f={f} roll={roll} />}
          {a.c === 'ID' && s.p.keychains && <Keychains x={x - a.r * 1.25} y={y + a.r * 0.1} f={f} />}
        </React.Fragment>;
      })}
      {isSail && <Waves f={f + 40} y={905} col="#2aa7b8" amp={12} sp={0.07} op={0.95} />}
    </div>
    {/* screen-space fx */}
    {fx === 'mist' && <Mist f={f + 300} op={0.35 * (1 - fogLift)} y0={760} n={6} seed={3} />}
    {fx === 'fogsun' && <SunGlow f={f} x={W * 0.22} y={H * 0.3} op={0.55 + 0.25 * eIO(clamp(k / 180))} />}
    {fogLift > 0 && <SunGlow f={f} x={W * 0.25} y={H * 0.28} op={fogLift * 0.6} />}
    {fx === 'lanterns' && <Lanterns f={f} n={46} />}
    {isSail && <SpeedLines f={f} op={sl.v ? 0.8 * clamp((f - sl.at) / 30) : 0} />}
    {fx === 'letters' && (() => { const q = sceneOpt(s, f, 'letters'); return q.v ? <Tickets f={f} t0={q.at + 20} /> : null; })()}
    {sceneLines(s).filter((q) => q.o.arrive).map((q) => { const sc = toScreen({x: SLOTS[GUESTS.indexOf(q.o.arrive)][0], y: SLOTS[GUESTS.indexOf(q.o.arrive)][1] - 60}, cam); return <Confetti key={q.id} f={f} t0={q.start + 40} n={36} x={sc.x} y={sc.y} />; })}
    {(() => { const q = sceneOpt(s, f, 'act'); return s.type === 'arrive' && q.v === 'jump' ? <Confetti f={f} t0={q.at + 6} n={160} /> : null; })()}
    {(() => { const q = sceneOpt(s, f, 'zero'); return q.v ? <Burst f={f} t0={q.at + 70} text="0 PENGUNJUNG" x={760} y={330} col="#ff6b6b" /> : null; })()}
    {(() => { const q = sceneOpt(s, f, 'gift'); if (!q.v) return null; const kk = f - q.at; const base = actors.find((z) => z.a.c === 'IN'); if (!base) return null; const sc0 = toScreen({x: base.p.x, y: base.p.y}, cam);
      return <div style={{position: 'absolute', left: 0, top: 0}}>{Array.from({length: 11}, (_, i) => { const u = clamp((kk - 40 - i * 5) / 36); if (u <= 0) return null; const tx = sc0.x - 520 + i * 70, ty = sc0.y + 70 - (i % 2) * 20; return <div key={i} style={{position: 'absolute', left: lerp(sc0.x - 30, tx, eOut(u)), top: lerp(sc0.y - 120, ty, eOut(u)) - Math.sin(u * Math.PI) * 90}}><Emoji n="teacup-without-handle" s={54} /></div>; })}
        {kk < 70 && <div style={{position: 'absolute', left: sc0.x - 60, top: sc0.y - 260, transform: `scale(${0.6 + 0.4 * eOut(clamp(kk / 14))})`, opacity: clamp((70 - kk) / 12)}}><Emoji n="wrapped-gift" s={120} /></div>}</div>; })()}
    {s.type === 'calls' && <Phone s={s} f={f} />}
    {s.type === 'rsvp' && <Tiles s={s} f={f} />}
    {/* bubbles */}
    {l && l.spk !== 'N' && (() => {
      if (s.type === 'calls' && l.o.call) return <Bubble l={l} f={f} x={PH.x + PH.w / 2} y={PH.y + 40} />;
      if (s.type === 'rsvp' && l.spk !== 'ID') { const i = GUESTS.indexOf(l.spk); const row = Math.floor(i / 4); return <Bubble l={l} f={f} x={860 + (i % 4) * 245 + (row === 2 ? 245 : 0) + 111} y={230 + row * 225 + 10} />; }
      if (s.p.drive && l.spk === 'ID') { const sc = toScreen({x: busX + 190, y: 890 - 230}, cam); return <Bubble l={l} f={f} x={sc.x} y={sc.y} />; }
      const q = actors.find((z) => z.a.c === l.spk); if (!q) return null;
      let px = q.p.x, py = q.p.y; if (isSail && l.spk === 'IN') { px = shipX + 20; py = shipY - 160; }
      const sc = toScreen({x: px, y: py - q.a.r * 1.15}, cam);
      return <Bubble l={l} f={f} x={sc.x} y={sc.y} />;
    })()}
  </div>;
};

// ---------------------------------------------------------------- closing question (~3 s)
export const Question: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const p = 0.8 + 0.2 * eOut(clamp(k / 14));
  const ring = ['ID', ...ALLG];
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Img src={staticFile(`bg/${s.p.bg}.jpg`)} style={{position: 'absolute', left: -60, top: -40, width: W + 120, height: H + 80, filter: 'blur(6px) brightness(.6)', transform: `scale(${1 + k * 0.0006})`}} />
    <Lanterns f={f} n={30} />
    {ring.map((g, i) => { const a = (i / ring.length) * Math.PI * 2 + k * 0.006; return <div key={g} style={{position: 'absolute', left: W / 2 + Math.cos(a) * 780 - 2.2 * 42, top: H / 2 + Math.sin(a) * 410 - 2.2 * 42, transform: `scale(${eOut(clamp((k - i * 2) / 12))})`}}><Ball c={g} r={42} e="happy" t={f + i * 9} acc={[]} /></div>; })}
    <div style={{position: 'absolute', left: W / 2 - 740, top: 320, width: 1480, transform: `scale(${p})`, opacity: clamp(k / 8), padding: '34px 50px', borderRadius: 40, background: '#fffdf6', border: `8px solid ${INK}`, boxShadow: '0 16px 0 rgba(0,0,0,.4)', textAlign: 'center'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 82, lineHeight: 1.08, color: INK}}>NEGARA MANA YANG PALING DULU DATANG KE <span style={{color: '#c8102e'}}>TURMU</span>?</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 34, color: '#c8102e', marginTop: 10}}>TULIS DI KOMENTAR!</div>
    </div>
  </div>;
};
