// "Nobody Came to India's Wedding... Except ONE Country" - scenes, HUDs, FX (Nation Games style, 2D illustrated plates)
import React from 'react';
import {Img, staticFile} from 'remotion';
const HERO = 'MY';
import {W, H, clamp, eOut, eIO, back, lerp, hash, LINES, SCENES, Line, Char, Bubble, NAME, amp, Typed} from './RajaCore';
import {INK, Expr, FlagDot, Ball, Elephant, Emoji} from './RajaChars';
import {TL, CFG} from './RajaCore';

const GUESTS: string[] = TL.guests;
const EMO: Record<string, Expr> = {excited: 'happy', happy: 'happy', sad: 'sad', calm: 'normal', scared: 'scared', angry: 'angry', proud: 'proud', neutral: 'normal', laugh: 'laugh'};
type Cam = {x: number; y: number; z: number};
const sceneLines = (s: any) => LINES.filter((l) => l.start >= s.start && l.start < s.end);
const curLine = (s: any, f: number): Line | null => { let r: Line | null = null; for (const l of sceneLines(s)) if (l.start <= f) r = l; return r; };
const prevLine = (s: any, l: Line | null): Line | null => { if (!l) return null; const ls = sceneLines(s); const i = ls.indexOf(l); return i > 0 ? ls[i - 1] : null; };
const sceneOpt = (s: any, f: number, key: string) => { let v: any; let at = -1; for (const l of sceneLines(s)) if (l.start <= f && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
const lastSceneParam = (f: number, key: string) => { let v: any; for (const s of SCENES) if (s.start <= f && s.p[key] !== undefined) v = s.p[key]; return v; };
const lastAny = (f: number, key: string) => { let v: any; let at = -1; for (const l of LINES) if (l.start <= f && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };

// ---------------------------------------------------------------- actors: position + motion for a scene
type A = {c: string; x: number; y: number; r: number; enter: string};
const ENTER = 34;
const arrivalSlots: [number, number, number][] = [
  [420, 822, 52], [1340, 818, 52], [600, 815, 52], [1540, 822, 52], [1730, 826, 54], [480, 980, 64],
  [1300, 985, 64], [720, 990, 64], [1520, 978, 64], [1750, 990, 64], [990, 1000, 60]];
const castOf = (s: any, f: number): A[] => {
  const base: A[] = (s.p.cast || []).map((c: any[]) => ({c: c[0], x: c[1], y: Math.min(c[2], 840) - 30, r: c[3] * 1.15, enter: c[4] || 'none'}));
  if (s.type === 'arrive' || s.type === 'finale') {
    const arrived: string[] = [];
    for (const l of LINES) if (l.o.arrive && l.start <= f && l.start >= s.start && l.start < s.end) arrived.push(l.o.arrive);
    const all = arrived;
    all.forEach((g) => { const k = GUESTS.indexOf(g); const sl = arrivalSlots[k];
      if (s.type === 'mandap') base.push({c: g, x: 140 + k * 150, y: 985 + (k % 2) * 25, r: 46, enter: 'none'});
      else base.push({c: g, x: sl[0], y: sl[1], r: sl[2], enter: 'arrive'}); });
  }
  return base;
};
const arriveAt = (s: any, c: string) => { for (const l of sceneLines(s)) if (l.o.arrive === c) return l.start; return s.start; };
const posOf = (s: any, a: A, f: number): {x: number; y: number; rot: number; sx: number; sy: number; vis: boolean} => {
  let x = a.x, y = a.y, rot = 0, sx = 1, sy = 1;
  const k = f - s.start;
  const walkIn = (k0: number, dur: number, fromL: boolean) => { const u = clamp(k0 / dur); const e = eIO(u); x = lerp(fromL ? -180 : W + 180, a.x, e); const moving = u > 0 && u < 1; y = a.y - (moving ? Math.abs(Math.sin(k0 * 0.32)) * 9 : 0); rot = moving ? Math.sin(k0 * 0.32) * 5 : 0; };
  if (a.enter === 'drop' || a.enter === 'slide') walkIn(k, 70, a.x < W / 2);
  else if (a.enter === 'pop') { const u = eOut(clamp((k - 6) / 22)); sx = sy = Math.max(0.001, u); }
  else if (a.enter === 'skid') { const u = eOut(clamp(k / 50)); x = lerp(W + 250, a.x, u); rot = (1 - u) * -540; }
  else if (a.enter === 'arrive') { const t0 = arriveAt(s, a.c); const kk = f - t0; if (kk < 0) return {x, y, rot, sx, sy, vis: false}; walkIn(kk, 46, a.x < W / 2); }
  // Nepal rolling (roll scenes)
  if (a.c === HERO && s.p.boat) {
    const u = clamp(k / Math.max(1, s.end - s.start)); x = lerp(1750, 240, eIO(u)); y = a.y + Math.sin(f * 0.07) * 14; rot = Math.sin(f * 0.07 + 1) * 6;
  }
  if (false) {
    const r1 = sceneOpt(s, f, 'roll');
    if (s.p.border) {
      const ku = clamp(k / 50); x = lerp(-150, 330, eOut(ku)); rot = (1 - eOut(ku)) * -540;
      if (r1.v === 2) { const kk = f - r1.at - 50; if (kk > 0) { const u = clamp(kk / 120); x = lerp(330, W + 260, eIO(u)); rot = u * 900; y = a.y - Math.abs(Math.sin(u * Math.PI * 4)) * 50; } }
    } else if (r1.v === 1) {
      const kk = f - r1.at; const u1 = clamp(kk / 150);
      if (kk < 150) { x = lerp(1450, -260, u1); y = lerp(560, 980, u1) - Math.abs(Math.sin(u1 * Math.PI * 5)) * 40; rot = -u1 * 1600; }
      else { const u2 = eOut(clamp((kk - 150) / 70)); x = lerp(W + 240, 980, u2); y = 900 - Math.abs(Math.sin(u2 * Math.PI * 3)) * 80 * (1 - u2); rot = (1 - u2) * -900; }
    }
  }
  return {x, y, rot, sx, sy, vis: true};
};
// line action on the speaker
const actFx = (l: Line | null, c: string, f: number) => {
  let dy = 0, dx = 0, rot = 0, sx = 1, sy = 1;
  if (!l) return {dy, dx, rot, sx, sy};
  const k = f - l.start;
  const dancing = l.o.dance === c || (l.o.act === 'dance' && l.spk === c);
  if (l.spk === c || dancing) {
    const act = dancing ? 'dance' : l.o.act;
    if (act === 'jump') { // one grounded hop: anticipation squash -> stretch -> land
      if (k >= 0 && k < 8) { const q = Math.sin((k / 8) * Math.PI); sy = 1 - 0.12 * q; sx = 1 + 0.1 * q; }
      else if (k >= 8 && k < 36) { const q = (k - 8) / 28; dy = -Math.sin(q * Math.PI) * 70; sy = 1 + 0.06 * Math.cos(q * Math.PI); sx = 2 - sy; }
      else if (k >= 36 && k < 46) { const q = Math.sin(((k - 36) / 10) * Math.PI); sy = 1 - 0.1 * q; sx = 1 + 0.08 * q; }
    }
    if (act === 'bounce' && k < 50) { rot += Math.sin(k * 0.25) * 4 * (1 - k / 50); }
    if (act === 'spin') { rot += 360 * eIO(clamp((k - 4) / 40)); }
    if (act === 'shake' && k < 50) { dx += Math.sin(k * 1.6) * 5 * (1 - k / 50); }
    if (act === 'dance' && f < l.end + 60) { dy -= Math.abs(Math.sin(k * 0.2)) * 26; rot += Math.sin(k * 0.1) * 14; dx += Math.sin(k * 0.05) * 60; }
  }
  return {dy, dx, rot, sx, sy};
};
const exprOf = (s: any, c: string, f: number): Expr => {
  let e: Expr = (c === HERO ? 'happy' : (s.p.mood || 'happy')) as Expr;
  for (const l of sceneLines(s)) {
    if (l.start > f) break;
    if (l.o.ex && l.o.ex[c]) e = l.o.ex[c];
    if (l.spk === c && f < l.end + 40) e = (l.o.e || EMO[(l as any).emo] || e) as Expr;
    else if (l.spk === c && l.o.e) e = l.o.e;
  }
  if (s.type === 'arrive' || s.type === 'finale') { if (c !== 'ID' || f > (sceneLines(s).slice(-1)[0]?.start || 0)) e = e === 'sad' ? 'happy' : e; }
  return e;
};

// ---------------------------------------------------------------- camera
const BGX = 1.08;
const camShot = (s: any, l: Line | null, actors: {a: A; p: any}[]): Cam => {
  const name = l ? (l.o.cam || 'spk') : 'wide';
  const find = (c: string) => actors.find((q) => q.a.c === c);
  const rest = (q: any) => ({x: q.a.x, y: q.a.y});
  if (name.startsWith('two:')) { const [a, b] = name.slice(4).split(',').map(find); if (a && b) { const pa = rest(a), pb = rest(b); return {x: lerp(W / 2, (pa.x + pb.x) / 2, 0.5), y: lerp(H / 2, (pa.y + pb.y) / 2 - 170, 0.4), z: 1.05}; } }
  const q = name === 'spk' && l ? find(l.spk) : find(name);
  if (q) { const p = s.type === 'baraat' ? q.p : rest(q); return {x: lerp(W / 2, p.x, 0.3), y: lerp(H / 2, p.y - 190, 0.3), z: 1.06}; }
  return {x: W / 2, y: H / 2, z: 1};
};
const clampCam = (c: Cam): Cam => {
  const hw = W / 2 / c.z, hh = H / 2 / c.z, mx = (W * (BGX - 1)) / 2, my = (H * (BGX - 1)) / 2;
  return {x: clamp(c.x, -mx + hw, W + mx - hw), y: clamp(c.y, -my + hh, H + my - hh), z: c.z};
};
const CAMD = 110; // slow, eased camera moves; continuous across lines (no snapping)
const camAt = (s: any, f: number, actors: {a: A; p: any}[]): Cam => {
  if (s.p.pin || s.type === 'calls' || s.type === 'rsvp' || s.type === 'question') return (s.p.pin ? {x: W / 2, y: H / 2, z: 1} : {x: W / 2 + Math.sin(f * 0.004) * 16, y: H / 2, z: 1.02 + 0.012 * Math.sin(f * 0.005)});
  let cur: Cam = {x: W / 2, y: H / 2, z: 1};
  for (const l of sceneLines(s)) {
    if (l.start > f) break;
    const tgt = camShot(s, l, actors);
    const nx = sceneLines(s).find((q) => q.start > l.start);
    const tEnd = Math.min(f, nx ? nx.start : f);
    const u = eIO(clamp((tEnd - l.start) / CAMD));
    cur = {x: lerp(cur.x, tgt.x, u), y: lerp(cur.y, tgt.y, u), z: lerp(cur.z, tgt.z, u)};
  }
  const drift = 1 + 0.025 * clamp((f - s.start) / 900);
  return clampCam({x: cur.x, y: cur.y, z: cur.z * drift});
};
const toScreen = (p: {x: number; y: number}, c: Cam) => ({x: (p.x - c.x) * c.z + W / 2, y: (p.y - c.y) * c.z + H / 2});

// ---------------------------------------------------------------- FX
const Rain: React.FC<{f: number; n: number; op?: number}> = ({f, n, op = 0.55}) => <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
  {Array.from({length: n}, (_, i) => { const v = 26 + hash(i) * 16; const x = (hash(i * 7) * (W + 300) + f * 5) % (W + 300) - 150; const y = ((hash(i * 11) * (H + 200) + f * v) % (H + 200)) - 100; return <line key={i} x1={x} y1={y} x2={x - 7} y2={y + 34} stroke="#cfe3ff" strokeWidth={2 + hash(i * 3) * 1.5} opacity={op * (0.5 + hash(i * 5) * 0.5)} strokeLinecap="round" />; })}
  {Array.from({length: 18}, (_, i) => { const ph = (f + i * 37) % 40; const x = hash(i * 13) * W, y = 820 + hash(i * 17) * 240; return <ellipse key={'s' + i} cx={x} cy={y} rx={4 + ph * 0.9} ry={(4 + ph * 0.9) * 0.3} fill="none" stroke="#dbe9ff" strokeWidth={2} opacity={(1 - ph / 40) * op} />; })}
</svg>;
const Snow: React.FC<{f: number; n: number}> = ({f, n}) => <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
  {Array.from({length: n}, (_, i) => { const r = 2 + hash(i * 3) * 5; const v = 1 + hash(i) * 1.6; const x = ((hash(i * 7) * (W + 200) + f * 0.8 * v + Math.sin(f * 0.03 + i) * 18) % (W + 200)) - 100; const y = ((hash(i * 11) * (H + 60) + f * v * 1.4) % (H + 60)) - 30; return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.6 + hash(i * 5) * 0.4} />; })}
</svg>;
const Petals: React.FC<{f: number; n: number}> = ({f, n}) => <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
  {Array.from({length: n}, (_, i) => { const v = 1.2 + hash(i) * 1.5; const x = ((hash(i * 7) * (W + 200) + Math.sin(f * 0.02 + i) * 60 + f * 0.5) % (W + 200)) - 100; const y = ((hash(i * 11) * (H + 80) + f * v) % (H + 80)) - 40; return <ellipse key={i} cx={x} cy={y} rx={9} ry={5} fill={i % 3 ? '#ff9f1c' : '#e63946'} stroke={INK} strokeWidth={1.2} transform={`rotate(${f * 3 + i * 40} ${x} ${y})`} />; })}
</svg>;
const Confetti: React.FC<{f: number; t0: number; n?: number}> = ({f, t0, n = 120}) => { const k = f - t0; if (k < 0 || k > 200) return null; return <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
  {Array.from({length: n}, (_, i) => { const vx = (hash(i) - 0.5) * 26, vy = -18 - hash(i * 3) * 18; const x = W / 2 + vx * k; const y = H * 0.55 + vy * k + 0.5 * 0.55 * k * k; return <rect key={i} x={x} y={y} width={12} height={7} fill={['#ff9f1c', '#e63946', '#ffd166', '#2a9d8f', '#fff', '#138808'][i % 6]} transform={`rotate(${k * 9 + i * 30} ${x} ${y})`} opacity={clamp((200 - k) / 40)} />; })}
</svg>; };
const Firework: React.FC<{f: number; t0: number; x: number; y: number; col: string; n?: number}> = ({f, t0, x, y, col, n = 22}) => { const k = f - t0; if (k < 0 || k > 80) return null;
  if (k < 22) { const u = k / 22; return <circle cx={x} cy={lerp(H, y, eOut(u))} r={5} fill="#fff8d0" />; }
  const kk = k - 22; const R = eOut(kk / 40) * 170; const o = clamp((58 - kk) / 30);
  return <g>{Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2; const px = x + Math.cos(a) * R, py = y + Math.sin(a) * R + kk * kk * 0.02; return <g key={i}><line x1={x + Math.cos(a) * R * 0.6} y1={y + Math.sin(a) * R * 0.6 + kk * kk * 0.015} x2={px} y2={py} stroke={col} strokeWidth={4} strokeLinecap="round" opacity={o} /><circle cx={px} cy={py} r={4} fill="#fff" opacity={o} /></g>; })}</g>; };
const Fireworks: React.FC<{f: number; every?: number}> = ({f, every = 34}) => { const base = Math.floor(f / every); const cols = ['#ffd166', '#ff5d8f', '#4cc9f0', '#80ed99', '#ff9f1c', '#c77dff'];
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>{[0, 1, 2].map((d) => { const j = base - d; const t0 = j * every; return <Firework key={j} f={f} t0={t0} x={200 + hash(j * 7) * (W - 400)} y={120 + hash(j * 13) * 260} col={cols[Math.abs(j) % cols.length]} />; })}</svg>; };
const Lights: React.FC<{f: number; dim?: boolean; off?: number}> = ({f, dim, off = 0}) => <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: (dim ? 0.35 : 0.85) * (1 - off)}}>
  <defs><radialGradient id="spot"><stop offset="0" stopColor="#fff" stopOpacity="0.7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
  {[['#ff5d8f', 0], ['#4cc9f0', 2], ['#ffd166', 4], ['#c77dff', 1]].map(([c, ph], i) => { const a = Math.sin(f * 0.025 + (ph as number)) * 0.5; const x0 = 300 + i * 440; return <path key={i} d={`M${x0},-20 L${x0 + Math.sin(a) * 900 - 160},${H} L${x0 + Math.sin(a) * 900 + 160},${H} Z`} fill={c as string} opacity={0.16} />; })}
  {Array.from({length: 26}, (_, i) => { const x = hash(i * 7) * W, y = 760 + hash(i * 9) * 300; const on = (Math.floor(f / 12) + i) % 3 === 0; return <circle key={i} cx={x} cy={y} r={46} fill={['#ff5d8f', '#4cc9f0', '#ffd166'][i % 3]} opacity={on ? 0.22 : 0.06} />; })}
</svg>;
const Letters: React.FC<{f: number; t0: number}> = ({f, t0}) => { const k = f - t0; if (k < 0 || k > 260) return null;
  return <div style={{position: 'absolute', inset: 0}}>{GUESTS.map((g, i) => { const kk = k - i * 9; if (kk < 0) return null; const u = clamp(kk / 90); const ang = (i / 12) * Math.PI * 2; const x = W / 2 + Math.cos(ang) * eOut(u) * 1100, y = 520 + Math.sin(ang) * eOut(u) * 650 - Math.sin(u * Math.PI) * 120; return <div key={g} style={{position: 'absolute', left: x - 60, top: y - 40, transform: `rotate(${u * 540 + i * 20}deg) scale(${0.6 + u * 0.6})`, opacity: clamp((1 - u) * 3)}}>
    <svg width={120} height={80} viewBox="0 0 120 80"><rect x={3} y={3} width={114} height={74} rx={8} fill="#ffd166" stroke={INK} strokeWidth={5} /><path d="M3,6 L60,46 L117,6" fill="none" stroke={INK} strokeWidth={5} /><circle cx={60} cy={46} r={12} fill="#c8102e" stroke={INK} strokeWidth={3} /></svg>
    <div style={{position: 'absolute', right: -8, bottom: -8}}><FlagDot c={g} s={34} /></div></div>; })}</div>; };
const Flash: React.FC<{f: number; t0: number; d?: number; col?: string}> = ({f, t0, d = 12, col = '#fff'}) => { const k = f - t0; if (k < 0 || k > d) return null; return <div style={{position: 'absolute', inset: 0, background: col, opacity: 1 - k / d}} />; };
const Burst: React.FC<{f: number; t0: number; text: string; x: number; y: number; col?: string}> = ({f, t0, text, x, y, col = '#ffd166'}) => { const k = f - t0; if (k < 0 || k > 70) return null; const p = back(k / 12) * clamp((70 - k) / 12);
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p}) rotate(-8deg)`}}>
    <svg width={460} height={240} viewBox="-230 -120 460 240" style={{position: 'absolute', left: -230 + 0, top: -120}}><path d={Array.from({length: 24}, (_, i) => { const a = (i / 24) * Math.PI * 2, rr = i % 2 ? 150 : 205; return `${i ? 'L' : 'M'}${Math.cos(a) * rr},${Math.sin(a) * rr * 0.5}`; }).join('') + 'Z'} fill={col} stroke={INK} strokeWidth={6} /></svg>
    <div style={{position: 'relative', fontFamily: 'Lilita', fontSize: 64, color: '#fff', WebkitTextStroke: `3px ${INK}`, textShadow: `0 6px 0 ${INK}`, whiteSpace: 'nowrap', transform: 'translate(-50%,-50%)', left: 0, top: 0}}>{text}</div>
  </div>; };

// ---------------------------------------------------------------- Raja Ampat FX
const FISHCOL = [['#ffb703', '#fb8500'], ['#4cc9f0', '#3a86ff'], ['#ff5d8f', '#c9184a'], ['#80ed99', '#38b000'], ['#ffd166', '#ef476f'], ['#ffffff', '#ff7b00']];
const FishShape: React.FC<{c: [string, string] | string[]; s: number; t: number; dir: number}> = ({c, s, t, dir}) => <g transform={`scale(${dir * s},${s})`}>
  <path d={`M-30,0 Q-8,-18 18,-4 L30,${-12 + Math.sin(t * 0.4) * 4} L28,0 L30,${12 + Math.sin(t * 0.4) * 4} L18,4 Q-8,18 -30,0 Z`} fill={c[0]} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  <path d="M-6,-13 Q-2,0 -6,13" stroke={c[1]} strokeWidth={5} fill="none" /><circle cx={-19} cy={-3} r={4.5} fill="#fff" stroke={INK} strokeWidth={1.5} /><circle cx={-20} cy={-3} r={2.2} fill={INK} />
</g>;
const Fish: React.FC<{f: number}> = ({f}) => <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
  {Array.from({length: 26}, (_, i) => {
    const dir = hash(i * 5) > 0.5 ? 1 : -1; const sp = (0.8 + hash(i * 3) * 1.4) * (i < 14 ? 1 : 0.7); const sc = i < 14 ? 1.2 + hash(i * 9) * 0.9 : 0.7;
    const span = W + 400; const x0 = hash(i * 7) * span; const x = dir > 0 ? ((x0 - f * sp) % span + span) % span - 200 : ((x0 + f * sp) % span) - 200;
    const y = 140 + hash(i * 11) * 620 + Math.sin(f * 0.03 + i) * 14;
    return <g key={i} transform={`translate(${x},${y}) rotate(${Math.sin(f * 0.05 + i) * 4})`} opacity={i < 14 ? 1 : 0.6}><FishShape c={FISHCOL[i % FISHCOL.length]} s={sc} t={f + i * 7} dir={dir} /></g>; })}
  {/* small school */}
  {Array.from({length: 18}, (_, i) => { const u = ((f * 1.6 + 300) % (W + 600)) - 300; const x = W - u + (i % 6) * 26 + Math.sin(f * 0.1 + i) * 4; const y = 300 + Math.floor(i / 6) * 22 + (i % 2) * 10 + Math.sin(f * 0.02) * 30;
    return <g key={'s' + i} transform={`translate(${x},${y})`}><FishShape c={['#cfe9ff', '#7fb3d5']} s={0.55} t={f + i * 5} dir={1} /></g>; })}
  {Array.from({length: 24}, (_, i) => { const x = hash(i * 13) * W + Math.sin(f * 0.04 + i) * 10; const y = H - ((hash(i * 17) * (H + 100) + f * (1.2 + hash(i) * 1.5)) % (H + 100)); return <circle key={'b' + i} cx={x} cy={y} r={3 + hash(i * 3) * 6} fill="none" stroke="#e8fbff" strokeWidth={2} opacity={0.7} />; })}
</svg>;
const Manta: React.FC<{x: number; y: number; s: number; f: number; op: number}> = ({x, y, s, f, op}) => { const flap = Math.sin(f * 0.07) * 0.25;
  return <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}>
    <path d={`M0,-38 Q40,-30 70,${-6 - flap * 60} Q130,${-20 - flap * 120} 170,${10 - flap * 90} Q110,30 30,40 L6,70 Q0,120 -4,170 Q-6,120 -10,70 L-30,40 Q-110,30 -170,${10 - flap * 90} Q-130,${-20 - flap * 120} -70,${-6 - flap * 60} Q-40,-30 0,-38 Z`} fill="#123a5c" />
    <path d="M-12,-36 l-8,-22 M12,-36 l8,-22" stroke="#123a5c" strokeWidth={8} strokeLinecap="round" /></g>; };
const Mantas: React.FC<{f: number; t0: number}> = ({f, t0}) => { const k = f - t0; return <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply'}}>
  {[0, 1, 2, 3, 4].map((i) => { const kk = k - i * 50; if (kk < 0) return null; const op = clamp(kk / 40) * 0.55; const sp = 1.1 + i * 0.25; const dir = i % 2 ? -1 : 1;
    const x = dir > 0 ? -250 + ((kk * sp + i * 300) % (W + 500)) : W + 250 - ((kk * sp + i * 300) % (W + 500)); const y = 575 + (i % 3) * 45 + Math.sin(kk * 0.02 + i) * 12; const sc = 0.55 + (i % 2) * 0.15;
    return <g key={i} transform={`translate(${x},${y}) scale(1,0.4) translate(${-x},${-y})`}><Manta x={x} y={y} s={sc} f={f + i * 30} op={op * 1.2} /></g>; })}
</svg>; };
const StarField: React.FC<{f: number}> = ({f}) => <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
  {Array.from({length: 70}, (_, i) => { const x = hash(i * 7) * W, y = hash(i * 11) * 460; const tw = 0.35 + 0.65 * Math.abs(Math.sin(f * 0.05 + i * 1.7)); return <path key={i} d={`M${x},${y - 6} L${x + 1.6},${y - 1.6} L${x + 6},${y} L${x + 1.6},${y + 1.6} L${x},${y + 6} L${x - 1.6},${y + 1.6} L${x - 6},${y} L${x - 1.6},${y - 1.6} Z`} fill="#fff8d8" opacity={tw} />; })}
  {[0, 1, 2].map((j) => { const per = 260; const k = (f + j * 97) % per; if (k > 40) return null; const x0 = 300 + hash(j * 3 + Math.floor((f + j * 97) / per)) * 1200, y0 = 60 + hash(j * 5) * 160; const u = k / 40;
    return <line key={'m' + j} x1={x0 + u * 380} y1={y0 + u * 150} x2={x0 + u * 380 - 120} y2={y0 + u * 150 - 48} stroke="#fff" strokeWidth={3} opacity={1 - u} strokeLinecap="round" />; })}
  {Array.from({length: 40}, (_, i) => { const x = hash(i * 19) * W + Math.sin(f * 0.02 + i) * 30, y = 560 + hash(i * 23) * 220 + Math.cos(f * 0.025 + i) * 12; return <circle key={'g' + i} cx={x} cy={y} r={3 + hash(i) * 3} fill="#7ff9ff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f * 0.06 + i))} />; })}
</svg>;
const BirdOP: React.FC<{f: number; t0: number}> = ({f, t0}) => { const k = f - t0; if (k < 0 || k > 420) return null; const u = k / 420;
  const x = lerp(W + 200, -300, u), y = 300 + Math.sin(u * Math.PI * 3) * 70; const fl = Math.sin(k * 0.45);
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><g transform={`translate(${x},${y}) scale(1.6)`}>
    <path d="M10,4 C40,10 70,30 120,20 M10,8 C45,22 80,48 125,40" stroke={INK} strokeWidth={6} fill="none" /><path d="M10,4 C40,10 70,30 120,20 M10,8 C45,22 80,48 125,40" stroke="#6a2bd8" strokeWidth={3} fill="none" />
    <circle cx={122} cy={20} r={5} fill="#6a2bd8" stroke={INK} strokeWidth={2} /><circle cx={126} cy={40} r={5} fill="#6a2bd8" stroke={INK} strokeWidth={2} />
    <path d={`M-6,0 Q-30,${-30 - fl * 25} -52,${-14 - fl * 30} Q-30,-4 -6,8 Z`} fill="#c1121f" stroke={INK} strokeWidth={3} />
    <ellipse cx={0} cy={4} rx={24} ry={15} fill="#c1121f" stroke={INK} strokeWidth={3} /><path d="M-10,-6 Q0,-14 12,-6 Q4,2 -10,-6 Z" fill="#ffd60a" stroke={INK} strokeWidth={2} />
    <circle cx={-20} cy={-2} r={11} fill="#4cc9f0" stroke={INK} strokeWidth={3} /><circle cx={-23} cy={-4} r={2.6} fill={INK} /><path d="M-30,0 L-38,3 L-30,5 Z" fill="#ffd166" stroke={INK} strokeWidth={1.5} />
    <path d={`M6,0 Q30,${-34 + fl * 25} 56,${-20 + fl * 30} Q30,-4 6,8 Z`} fill="#9d0208" stroke={INK} strokeWidth={3} />
  </g></svg>; };
const PinAt: React.FC<{f: number; k0: number; x: number; y: number; label: string; col?: string}> = ({f, k0, x, y, label, col = '#e5383b'}) => { const k = k0; if (k < 0) return null; const p = back(clamp(k / 16)); const ring = (k % 70) / 70;
  return <div style={{position: 'absolute', left: 0, top: 0}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><circle cx={x} cy={y} r={20 + ring * 90} fill="none" stroke={col} strokeWidth={6} opacity={1 - ring} /><circle cx={x} cy={y} r={56} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="10 8" opacity={0.9 * p} transform={`rotate(${f * 0.6} ${x} ${y})`} /></svg>
    <div style={{position: 'absolute', left: x - 30, top: y - 92, transform: `scale(${p})`, transformOrigin: '30px 92px'}}><svg width={60} height={92} viewBox="0 0 60 92"><path d="M30,90 C30,90 4,52 4,30 A26,26 0 1 1 56,30 C56,52 30,90 30,90 Z" fill={col} stroke={INK} strokeWidth={5} /><circle cx={30} cy={30} r={11} fill="#fff" stroke={INK} strokeWidth={3} /></svg></div>
    <div style={{position: 'absolute', left: x - 200, top: y - 168, width: 400, textAlign: 'center', transform: `scale(${back(clamp((k - 10) / 14))}) rotate(-4deg)`}}><span style={{display: 'inline-block', padding: '8px 22px', borderRadius: 16, background: '#fffdf6', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 40, color: '#c8102e', boxShadow: '0 8px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap'}}>{label}</span></div>
  </div>; };
const MAPPT: Record<string, [number, number, string]> = {JKT: [512, 761, 'JAKARTA'], IKN: [901, 562, 'NUSANTARA'], KMD: [1041, 853, 'PULAU KOMODO']};
const Pin: React.FC<{f: number; t0: number; mode: number}> = ({f, t0, mode}) => {
  const k = f - t0 - 30;
  if (false) return <PinAt f={f} k0={k} x={MAPPT.KMD[0]} y={MAPPT.KMD[1]} label={MAPPT.KMD[2]} />;
  if (mode === 1) { // island count: islands pulse
    return <>{[[160, 300], [480, 540], [800, 470], [1100, 560], [1700, 640], [700, 780], [1050, 830], [1500, 780]].map(([x, y], i) => { const kk = k - i * 12; if (kk < 0) return null; const ring = (kk % 60) / 60; return <svg key={i} width={W} height={H} style={{position: 'absolute', inset: 0}}><circle cx={x} cy={y} r={14 + ring * 60} fill="none" stroke="#ffd166" strokeWidth={5} opacity={(1 - ring) * 0.9} /></svg>; })}
      <PinAt f={f} k0={k} x={MAPPT.JKT[0]} y={MAPPT.JKT[1]} label={MAPPT.JKT[2]} /></>;
  }
  const [x0, y0] = MAPPT.JKT, [x1, y1] = MAPPT.IKN; const u = eIO(clamp((k - 10) / 120));
  const cx = (x0 + x1) / 2 - 60, cy = (y0 + y1) / 2 + 40; const pt = (t: number) => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1];
  const N = 40; const d = Array.from({length: N + 1}, (_, i) => { const [px, py] = pt((i / N) * u); return `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`; }).join('');
  const [bx, by] = pt(u);
  return <><svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d={d} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" /><path d={d} stroke="#ffd166" strokeWidth={7} fill="none" strokeDasharray="18 14" strokeDashoffset={-f * 1.5} strokeLinecap="round" />
    <g transform={`translate(${bx},${by})`}><rect x={-22} y={-18} width={44} height={34} rx={4} fill="#c8935a" stroke={INK} strokeWidth={4} /><path d="M-22,-6 L22,-6 M0,-18 L0,-6" stroke="#8a5a2f" strokeWidth={4} /></g></svg>
    <PinAt f={f} k0={k} x={x0} y={y0} label={MAPPT.JKT[2]} col="#8892b0" /><PinAt f={f} k0={k - 120} x={x1} y={y1} label={MAPPT.IKN[2]} /></>;
};
// ---------------------------------------------------------------- HUDs
const DOT: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'], '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'], '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'], '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'], '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'], '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'], ':': ['00000', '00100', '00100', '00000', '00100', '00100', '00000'], '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000']};
const DotText: React.FC<{t: string; d: number; col: string}> = ({t, d, col}) => <svg width={t.length * 6 * d} height={7 * d}>{Array.from(t).map((ch, ci) => (DOT[ch] || DOT['0']).map((row, ry) => Array.from(row).map((b, rx) => <circle key={`${ci}-${ry}-${rx}`} cx={ci * 6 * d + rx * d + d / 2} cy={ry * d + d / 2} r={d * 0.4} fill={b === '1' ? col : 'rgba(255,255,255,.06)'} style={{filter: b === '1' ? `drop-shadow(0 0 ${d * 0.6}px ${col})` : undefined}} />)))}</svg>;
const rsvpAt = (f: number) => { const r = lastAny(f, 'rsvp'); return {n: r.v === undefined ? 0 : r.v, at: r.at}; };
const RSVPBoard: React.FC<{f: number}> = ({f}) => {
  const {n, at} = rsvpAt(f); const k = f - at; const prev = at >= 0 ? rsvpAt(at - 1).n : 0; const up = n >= prev;
  const fin = f >= (SCENES.find((q) => q.type === 'arrive')?.start ?? 1e9); const col = fin ? '#53ff7a' : n === 0 && at > 0 ? '#ff3b3b' : up ? '#53ff7a' : '#ff9f1c';
  const flash = k >= 0 && k < 24 && at >= 0 ? (Math.floor(k / 4) % 2 ? 1 : 0.4) : 1;
  return <div style={{position: 'absolute', right: 28, top: 24, width: 360, padding: '10px 16px 12px', borderRadius: 14, background: 'linear-gradient(180deg,#151a2e,#0a0d1a)', border: `5px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,.35), inset 0 0 0 3px #39415e'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Lilita', fontSize: 17, letterSpacing: 2, color: '#ffd166'}}><span>PINDAHAN · RELAWAN</span><span style={{color: '#8892b0'}}>6 DIMINTA</span></div>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 6}}>
      <div style={{fontFamily: 'Lilita', fontSize: 30, color: col, lineHeight: 1, textShadow: `0 0 10px ${col}`}}>{f >= (SCENES.find((q) => q.type === 'arrive')?.start ?? 1e9) ? 'HADIR' : (n === 0 && at > 0 ? 'KOSONG' : 'BANTU')}</div>
      <div style={{marginLeft: 'auto', opacity: flash}}><DotText t={`${String(n).padStart(2, '0')}/06`} d={6.5} col={col} /></div>
    </div>
  </div>;
};
// ---------------------------------------------------------------- LED countdown clock (Bali, WITA)
const toSec = (v: string) => { const q = v.split(':').map(Number); return q[0] * 3600 + q[1] * 60 + (q[2] || 0); };
const CLK: {at: number; sec: number}[] = (() => {
  const ev: {at: number; v: string}[] = [];
  for (const sc of SCENES) if (sc.p.clk) ev.push({at: sc.start, v: sc.p.clk});
  for (const l of LINES) { if (l.o.clk) ev.push({at: l.start, v: l.o.clk}); if (l.o.cd) ev.push({at: l.start, v: '23:59:50'}); }
  ev.sort((a, b) => a.at - b.at);
  const out: {at: number; sec: number}[] = []; let last = '';
  for (const e of ev) { if (e.v === last) continue; last = e.v; out.push({at: e.at, sec: toSec(e.v)}); }
  return out;
})();
export const clockAt = (f: number) => {
  let c = CLK[0]; let i = 0; for (let k = 0; k < CLK.length; k++) if (CLK[k].at <= f) { c = CLK[k]; i = k; }
  let sec = c.sec + Math.floor((f - c.at) / 60);
  const nx = CLK[i + 1]; if (nx && nx.sec > c.sec) sec = Math.min(sec, nx.sec - 1);
  if (c.sec >= 23 * 3600 + 59 * 60 + 50) sec = Math.min(sec, 86399);
  return {sec: sec % 86400, changed: f - c.at};
};
const pad2 = (n: number) => String(n).padStart(2, '0');
const Clock: React.FC<{f: number}> = ({f}) => {
  const {sec, changed} = clockAt(f);
  const t = `${pad2(Math.floor(sec / 3600))}:${pad2(Math.floor(sec / 60) % 60)}:${pad2(sec % 60)}`;
  const newYear = false; const dayL = lastSceneParam(f, 'day') || 'H-3';
  const late = lastSceneParam(f, 'mood') === 'sad' && SCENES.find((q) => q.start <= f && f < q.end)?.p.mood === 'sad';
  const col = late ? '#ff4d4d' : '#ffb347';
  const pulse = changed < 20 ? 1 + 0.06 * Math.sin((changed / 20) * Math.PI) : 1;
  const blink = late && (f % 60) < 30 ? 1 : 0.85;
  return <div style={{position: 'absolute', left: 24, top: 20}}>
    <div style={{display: 'inline-block', padding: '3px 10px', background: '#1d3c8f', border: `3px solid ${INK}`, borderRadius: 6, fontFamily: 'Lilita', fontSize: 15, letterSpacing: 1.5, color: '#fff'}}>CERITA FIKSI · FAKTA ASLI</div>
    <div style={{marginTop: 6, width: 330, padding: '8px 14px 10px', borderRadius: 14, background: 'linear-gradient(180deg,#151a2e,#0a0d1a)', border: `5px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,.35), inset 0 0 0 3px #39415e', transform: `scale(${pulse})`, transformOrigin: '0 0'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Lilita', fontSize: 16, letterSpacing: 2}}><span style={{color: '#ffd166'}}>PINDAHAN · WIB</span><span style={{color: '#8892b0'}}>{dayL}</span></div>
      <div style={{marginTop: 6, opacity: blink}}><DotText t={t} d={5.4} col={col} /></div>
    </div>
  </div>;
};
const Countdown: React.FC<{f: number}> = ({f}) => {
  const L = LINES.find((l) => l.o.cd); if (!L) return null;
  const k = f - L.start; if (k < 0 || k >= 600) return null;
  const n = 10 - Math.floor(k / 60); const kk = k % 60;
  const p = back(clamp(kk / 10)) * (1 - 0.15 * clamp((kk - 40) / 20));
  return <div style={{position: 'absolute', left: W / 2 - 300, width: 600, top: 210, textAlign: 'center', pointerEvents: 'none'}}>
    <div style={{fontFamily: 'Lilita', fontSize: 300, lineHeight: 1, color: n <= 3 ? '#ff4d4d' : '#ffd166', WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 14px 0 ${INK}, 0 0 60px rgba(255,209,102,.6)`, transform: `scale(${p}) rotate(${(n % 2 ? -1 : 1) * 4}deg)`, opacity: clamp((60 - kk) / 8 + 0.2)}}>{n}</div>
  </div>;
};
const CHECK: [string, string, string][] = [['box', 'KARDUS', 'package'], ['ship', 'KAPAL', 'ship'], ['route', 'RUTE', 'world-map'], ['food', 'NASI KOTAK', 'bento-box']];
const guestState = (g: string, f: number) => { let st = 'none'; for (const l of LINES) { if (l.start > f) break; if (l.spk !== g) continue; if (l.o.arrive) st = 'here'; else if (l.o.call) st = 'no'; else if (l.o.rsvp !== undefined) st = 'yes'; } return st; };
const Notebook: React.FC<{f: number}> = ({f}) => {
  const callsStart = SCENES.find((s) => s.type === 'calls')?.start ?? 1e9;
  const done = new Set<string>(); for (const s of SCENES) if (s.start <= f && s.p.check) { if (s.p.check === 'all') CHECK.forEach((c) => done.add(c[0])); else done.add(s.p.check); }
  const guests = f >= callsStart;
  return <div style={{position: 'absolute', left: 24, bottom: 26, width: 270, padding: '10px 14px 12px 34px', borderRadius: 8, background: 'repeating-linear-gradient(180deg,#fffdf4 0 27px,#c9dcf0 27px 29px)', border: `4px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,.3)', transform: 'rotate(-2deg)'}}>
    <div style={{position: 'absolute', left: 14, top: 0, bottom: 0, width: 3, background: '#e5383b'}} />
    <div style={{fontFamily: 'Lilita', fontSize: 22, color: '#c8102e', letterSpacing: 1}}>{guests ? 'DAFTAR RELAWAN' : 'PERSIAPAN'}</div>
    {!guests ? CHECK.map(([k, lab, ic]) => <div key={k} style={{display: 'flex', alignItems: 'center', gap: 8, height: 29, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 19, color: INK}}>
      <Emoji n={ic} s={22} /><span style={{flex: 1}}>{lab}</span>
      <span style={{fontSize: 24, color: '#138808', transform: `scale(${done.has(k) ? 1 : 0})`, transition: 'none'}}>✔</span></div>)
    : <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginTop: 4}}>{GUESTS.map((g) => { const st = guestState(g, f); return <div key={g} style={{position: 'relative', width: 44, height: 44}}>
        <div style={{opacity: st === 'no' ? 0.45 : 1, filter: st === 'no' ? 'grayscale(.8)' : undefined}}><FlagDot c={g} s={40} /></div>
        {st === 'no' && <div style={{position: 'absolute', left: 4, top: -6, fontFamily: 'Lilita', fontSize: 40, color: '#e5383b', WebkitTextStroke: `2px ${INK}`}}>✖</div>}
        {st === 'here' && <div style={{position: 'absolute', right: -6, bottom: -6, fontSize: 22, color: '#138808', fontFamily: 'Lilita', WebkitTextStroke: `1.5px ${INK}`}}>✔</div>}
      </div>; })}</div>}
  </div>;
};
const FactCard: React.FC<{f: number}> = ({f}) => {
  let L: Line | null = null; for (const l of LINES) if (l.o.fact && f >= l.start && f < l.end + 30) L = l; if (!L) return null;
  const k = f - L.start, out = clamp((L.end + 30 - f) / 12); const p = (0.9 + 0.1 * back(clamp(k / 16))) * out;
  
  return <div style={{position: 'absolute', left: W / 2 - 560, top: 150, width: 1120, transform: `translateY(${(1 - eOut(k / 14)) * -80}px) scale(${Math.max(0.01, p)})`, transformOrigin: '50% 0', opacity: out}}>
    <div style={{display: 'flex', gap: 22, alignItems: 'center', padding: '20px 30px 24px', borderRadius: 26, background: '#fffdf6', border: `6px solid ${INK}`, boxShadow: '0 12px 0 rgba(20,12,40,.35)'}}>
      <div style={{flex: '0 0 auto', width: 120, height: 120, borderRadius: 60, background: 'radial-gradient(#fff6d6,#ffd166)', border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${Math.sin(f * 0.08) * 8}deg)`}}><Emoji n={L.o.fact[1]} s={78} /></div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 35, lineHeight: 1.22, color: INK}}><Typed text={L.text} p={clamp(k / ((L.end - L.start) * 0.85))} /></div>
    </div>
    <div style={{position: 'absolute', left: 40, top: -30, padding: '6px 20px', borderRadius: 14, background: '#138808', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 30, color: '#fff', letterSpacing: 1.5, transform: `rotate(-4deg) scale(${back(clamp((k - 6) / 12))})`}}>✔ FAKTA ASLI</div>
  </div>;
};
export const HUD: React.FC<{f: number; s: any}> = ({f, s}) => (s.type === 'question' || CFG.clean) ? null : <>
  <Clock f={f} /><RSVPBoard f={f} /><Notebook f={f} /><FactCard f={f} /><Countdown f={f} />
</>;

// ---------------------------------------------------------------- video-call phone
const CALLBG: Record<string, [string, string, string[]]> = {
  PH: ['#7fd6e8', '#2a9db8', ['desert-island', 'package', 'palm-tree']], JP: ['#e9eef5', '#b8c7d9', ['map-of-japan', 'abacus', 'desert-island']],
  SE: ['#cfe8ff', '#6c9bd2', ['desert-island', 'hammer-and-wrench', 'evergreen-tree']], CA: ['#e8f4ff', '#9cc3e6', ['maple-leaf', 'snowflake', 'evergreen-tree']],
  AU: ['#ffd89a', '#e09a50', ['kangaroo', 'sun', 'desert-island']], BR: ['#58c4f5', '#ffd166', ['building-construction', 'parrot', 'party-popper']]};
const PH = {x: 1120, y: 150, w: 520, h: 800};
const Phone: React.FC<{s: any; f: number}> = ({s, f}) => {
  let L: Line | null = null; for (const l of sceneLines(s)) if (l.o.call && l.start <= f) L = l;
  const ended = L && f > L.end + 10;
  const c = L ? L.o.call : null;
  const k = L ? f - L.start : 0;
  const slide = L ? eOut(clamp(k / 14)) : 0;
  const [b1, b2, props] = c ? CALLBG[c] : ['#334', '#223', []];
  const e: Expr = L ? (EMO[(L as any).emo] || 'sad') : 'normal';
  const stamp = L ? f - (L.end - 18) : -1;
  return <div style={{position: 'absolute', left: PH.x, top: PH.y + (1 - eOut(clamp((f - s.start) / 24))) * 900, width: PH.w, height: PH.h, borderRadius: 60, background: '#16161e', border: `7px solid ${INK}`, boxShadow: '0 18px 0 rgba(0,0,0,.35)', transform: `rotate(${2 + Math.sin(f * 0.02) * 1.2}deg)`}}>
    <div style={{position: 'absolute', left: 18, top: 18, right: 18, bottom: 18, borderRadius: 44, overflow: 'hidden', background: `linear-gradient(180deg, ${b1}, ${b2})`}}>
      {c && <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - slide) * 480}px)`}}>
        {(props as string[]).map((p, i) => <div key={p} style={{position: 'absolute', left: [26, 290, 300][i], top: [90, 110, 560][i], transform: `rotate(${Math.sin(f * 0.05 + i) * 10}deg) scale(${1 + 0.05 * Math.sin(f * 0.1 + i)})`}}><Emoji n={p} s={[150, 130, 110][i]} /></div>)}
        {c === 'UK' && <Rain f={f} n={40} op={0.5} />}
        {c === 'MY' && <svg width={480} height={760} style={{position: 'absolute', inset: 0}}>{Array.from({length: 26}, (_, i) => <circle key={i} cx={(hash(i * 7) * 480 + Math.sin(f * 0.05 + i) * 12)} cy={760 - ((hash(i * 3) * 760 + f * 2.2) % 760)} r={4 + hash(i) * 7} fill="none" stroke="#e8fbff" strokeWidth={2.5} />)}</svg>}
        {c === 'XX' && <svg width={480} height={760} style={{position: 'absolute', inset: 0}}>{Array.from({length: 30}, (_, i) => <circle key={i} cx={(hash(i * 7) * 480 + f * 0.6) % 480} cy={(hash(i * 3) * 760 + f * 2) % 760} r={3 + hash(i) * 3} fill="#fff" />)}</svg>}
        <div style={{position: 'absolute', left: 242 - 2.2 * 125, top: 470 - 2.2 * 125}}><Ball c={c} r={125} e={ended ? 'sad' : e} t={f} look={-1} sy={1 + amp(c, f) * 0.1} sx={1 - amp(c, f) * 0.06} rot={Math.sin(f * 0.1) * 4} acc={[]} /></div>
      </div>}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, padding: '22px 24px 12px', background: 'linear-gradient(180deg, rgba(0,0,0,.55), rgba(0,0,0,0))', display: 'flex', alignItems: 'center', gap: 10}}>
        {c && <FlagDot c={c} s={36} />}<div style={{fontFamily: 'Lilita', fontSize: 30, color: '#fff'}}>{c ? NAME[c] : ''}</div>
        <div style={{marginLeft: 'auto', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 22, color: ended ? '#ff6b6b' : '#7dff9a'}}>{ended ? 'SELESAI' : `● 0:${String(Math.floor(k / 60) % 60).padStart(2, '0')}`}</div>
      </div>
      {stamp > 0 && <div style={{position: 'absolute', left: 40, top: 270, padding: '10px 26px', border: '8px solid #e5383b', borderRadius: 16, fontFamily: 'Lilita', fontSize: 58, color: '#e5383b', background: 'rgba(255,255,255,.75)', transform: `rotate(-14deg) scale(${lerp(2.4, 1, eOut(clamp(stamp / 8)))})`, opacity: clamp(stamp / 4)}}>BATAL!</div>}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 30, display: 'flex', justifyContent: 'center', gap: 60}}>
        <div style={{width: 84, height: 84, borderRadius: 42, background: '#e5383b', border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={44} height={44} viewBox="0 0 24 24"><path d="M3 15c5-5 13-5 18 0l-2.5 2.5-3-2v-2.5c-2.5-1-5-1-7.5 0V15.5l-3 2Z" fill="#fff" /></svg></div>
      </div>
    </div>
  </div>;
};
// RSVP tiles grid (yes montage)
const Tiles: React.FC<{s: any; f: number}> = ({s, f}) => {
  return <div style={{position: 'absolute', left: 880, top: 220, width: 980}}>{GUESTS.map((g, i) => {
    const l = sceneLines(s).find((q) => q.spk === g); if (!l || f < l.start) return null;
    const k = f - l.start; const p = back(clamp(k / 12)); const talking = f < l.end; const col = i % 4, row = Math.floor(i / 4);
    return <div key={g} style={{position: 'absolute', left: col * 240, top: row * 220, width: 220, height: 200, borderRadius: 22, background: talking ? '#fff6d6' : '#fffdf6', border: `5px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,.3)', transform: `scale(${p * (talking ? 1.08 : 1)}) rotate(${(hash(i) - 0.5) * 8}deg)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 105 - 2.2 * 60, top: 88 - 2.2 * 60}}><Ball c={g} r={60} e={talking ? 'laugh' : 'happy'} t={f + i * 13} sy={1 + amp(g, f) * 0.12} sx={1 - amp(g, f) * 0.07} rot={talking ? Math.sin(f * 0.3) * 6 : 0} acc={[]} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 8, textAlign: 'center', fontFamily: 'Lilita', fontSize: 22, color: INK}}>{NAME[g]}</div>
      <div style={{position: 'absolute', right: 8, top: 8, padding: '2px 10px', borderRadius: 10, background: '#138808', border: `3px solid ${INK}`, fontFamily: 'Lilita', fontSize: 20, color: '#fff', transform: `scale(${back(clamp((k - 14) / 10))}) rotate(8deg)`}}>✔ YA</div>
    </div>; })}</div>;
};


const Box: React.FC<{x: number; y: number; w: number; h: number; f: number; i: number}> = ({x, y, w, h, f, i}) => { const wob = Math.sin(f * 0.04 + i) * 0.8;
  return <g transform={`rotate(${wob} ${x + w / 2} ${y + h})`}><rect x={x} y={y} width={w} height={h} rx={3} fill={i % 3 ? '#c8935a' : '#d9a56a'} stroke={INK} strokeWidth={4} /><rect x={x + w * 0.42} y={y} width={w * 0.16} height={h} fill="#e8d6a8" opacity={0.85} /><path d={`M${x},${y + 8} L${x + w},${y + 8}`} stroke="#8a5a2f" strokeWidth={3} opacity={0.6} />
    {i % 4 === 1 && <path d={`M${x + w * 0.12},${y + h * 0.55} l${w * 0.12},${-h * 0.18} l${w * 0.12},${h * 0.18}`} stroke="#8a5a2f" strokeWidth={3} fill="none" />}</g>; };
const BoxPile: React.FC<{n: number; f: number; x0: number; base: number; dir: number}> = ({n, f, x0, base, dir}) => { const items: any[] = []; let i = 0, row = 0;
  while (i < n) { const per = Math.max(1, 5 - row); for (let j = 0; j < per && i < n; j++, i++) { const w = 120 + hash(i * 3) * 50, h = 86 + hash(i * 5) * 30; items.push(<Box key={i} i={i} f={f} x={x0 + dir * (j * 150 + row * 70 + hash(i) * 10)} y={base - (row + 1) * 104} w={w} h={h} />); } row++; }
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>{items}</svg>; };
const Wheel: React.FC<{x: number; y: number; r: number; f: number; sp: number}> = ({x, y, r, f, sp}) => <g transform={`translate(${x},${y}) rotate(${f * sp})`}><circle r={r} fill="#2b2b33" stroke={INK} strokeWidth={5} /><circle r={r * 0.45} fill="#c9ced6" stroke={INK} strokeWidth={4} /><path d={`M0,${-r * 0.45} L0,${r * 0.45} M${-r * 0.45},0 L${r * 0.45},0`} stroke={INK} strokeWidth={4} /></g>;
const truckAt = (s: any, f: number) => { const u = clamp((f - s.start) / Math.max(1, s.end - s.start)); const fast = s.p.truck === 2; const x = fast ? lerp(1500, -300, eIO(u)) : lerp(1250, 260, eIO(u)); const bump = Math.abs(Math.sin(f * (fast ? 0.5 : 0.25))) * (fast ? 7 : 4); return {x, y: 905 - bump, fast}; };
const Truck: React.FC<{s: any; f: number}> = ({s, f}) => { const t = truckAt(s, f); const x = t.x, y = t.y; const col = s.p.truck === 2 ? '#2a6fdb' : '#e63946';
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    {t.fast && [0, 1, 2, 3].map((i) => { const ph = (f * 3 + i * 25) % 100; return <line key={i} x1={x + 640 + ph * 3} y1={y - 60 - i * 40} x2={x + 700 + ph * 3 + 80} y2={y - 60 - i * 40} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={1 - ph / 100} />; })}
    {[0, 1, 2, 3, 4].map((i) => { const ph = (f * 2 + i * 17) % 60; return <circle key={'d' + i} cx={x + 600 + ph * 2} cy={y + 10 - ph * 0.3} r={10 + ph * 0.5} fill="#cdbfa5" opacity={0.6 * (1 - ph / 60)} />; })}
    <rect x={x + 170} y={y - 250} width={430} height={190} rx={10} fill="#f1e3c6" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((i) => <rect key={'b' + i} x={x + 190 + i * 135} y={y - 330 + (i % 2) * 20} width={120} height={90 - (i % 2) * 20} rx={3} fill="#c8935a" stroke={INK} strokeWidth={4} />)}
    <path d={`M${x},${y - 60} L${x},${y - 190} Q${x + 10},${y - 245} ${x + 70},${y - 250} L${x + 165},${y - 250} L${x + 165},${y - 60} Z`} fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M${x + 22},${y - 140} L${x + 28},${y - 205} Q${x + 34},${y - 228} ${x + 70},${y - 230} L${x + 140},${y - 230} L${x + 140},${y - 140} Z`} fill="#bfe9ff" stroke={INK} strokeWidth={4} />
    <rect x={x - 10} y={y - 82} width={620} height={30} rx={8} fill="#4a4a55" stroke={INK} strokeWidth={5} />
    <circle cx={x + 8} cy={y - 100} r={10} fill="#ffe08a" stroke={INK} strokeWidth={3} />
    <Wheel x={x + 95} y={y - 40} r={44} f={f} sp={t.fast ? -14 : -6} /><Wheel x={x + 430} y={y - 40} r={44} f={f} sp={t.fast ? -14 : -6} /><Wheel x={x + 530} y={y - 40} r={44} f={f} sp={t.fast ? -14 : -6} />
  </svg>; };
// cartoon Komodo dragon (side view, facing left)
const Komodo: React.FC<{s: any; f: number; l: Line | null}> = ({s, f, l}) => { const [x0, y0, sc, mode] = s.p.komodo; const k = f - s.start; const walk = mode === 'walk';
  const u = clamp(k / Math.max(1, s.end - s.start)); const x = walk ? x0 - 260 * eIO(u) : x0; const step = walk ? k * 0.12 : 0;
  const kd = l && l.o.kd && f >= l.start && f < l.end + 60 ? l.o.kd : null; const kk = l ? f - l.start : 0;
  const flick = kd === 'tongue' ? Math.max(0, Math.sin(kk * 0.35)) : Math.max(0, Math.sin(f * 0.09)) > 0.93 ? 1 : 0;
  const chomp = kd === 'eat' ? Math.abs(Math.sin(kk * 0.25)) : 0; const br = 1 + 0.02 * Math.sin(f * 0.05);
  const leg = (lx: number, ph: number, back: boolean) => { const a = walk ? Math.sin(step + ph) * 22 : 0; return <g transform={`rotate(${a} ${lx} -10)`}><path d={`M${lx - 14},-20 Q${lx - 18},20 ${lx - 26},44 L${lx - 46},50 L${lx - 46},60 L${lx + 6},60 Q${lx + 10},30 ${lx + 16},-14 Z`} fill={back ? '#5f523f' : '#7a6a52'} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d={`M${lx - 46},60 l-8,6 M${lx - 34},60 l-6,8 M${lx - 22},60 l-4,8`} stroke="#f3e9d2" strokeWidth={3} strokeLinecap="round" /></g>; };
  const tail = Math.sin(f * 0.06) * 18;
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}><g transform={`translate(${x},${y0}) scale(${sc},${sc * br})`}>
    <ellipse cx={60} cy={64} rx={300} ry={18} fill="rgba(10,5,25,.3)" />
    {leg(170, 0, true)}{leg(-70, Math.PI, true)}
    <path d={`M190,-40 Q330,-30 420,${-10 + tail * 0.5} Q500,${10 + tail} 560,${30 + tail * 1.4} Q470,${30 + tail * 0.8} 400,${22 + tail * 0.4} Q300,20 190,22 Z`} fill="#7a6a52" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M-150,-30 Q-60,-95 100,-92 Q210,-88 230,-30 Q235,15 170,28 Q20,40 -120,25 Q-170,10 -150,-30 Z`} fill="#857459" stroke={INK} strokeWidth={6} />
    {[[-60, -60, 10], [0, -70, 12], [70, -66, 9], [130, -55, 11], [30, -30, 8], [-100, -20, 7], [160, -20, 8], [300, -12, 7], [380, 4, 6]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#5f523f" opacity={0.7} />)}
    <path d={`M-120,20 Q20,36 170,24`} stroke="#c9b48a" strokeWidth={8} fill="none" opacity={0.7} />
    {leg(110, Math.PI, false)}{leg(-120, 0, false)}
    <g transform={`translate(-150,-30) rotate(${-chomp * 6})`}>
      <path d={`M10,-10 Q-30,-62 -120,-52 Q-178,-46 -190,-14 Q-150,${4 + chomp * 10} -60,${6} Q0,10 20,30 Z`} fill="#857459" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M-190,-14 Q-150,${22 + chomp * 30} -60,${24 + chomp * 22} Q-10,22 20,30`} fill="#6e5f48" stroke={INK} strokeWidth={5} />
      <path d={`M-176,-6 Q-120,4 -60,2`} stroke={INK} strokeWidth={4} fill="none" />
      <circle cx={-92} cy={-34} r={17} fill="#fff8e6" stroke={INK} strokeWidth={4} /><circle cx={-97} cy={-33} r={8} fill={INK} /><circle cx={-100} cy={-36} r={2.6} fill="#fff" />
      <path d={`M-112,-50 Q-92,-60 -72,-48`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <circle cx={-176} cy={-30} r={3.5} fill={INK} />
      {flick > 0.05 && <path d={`M-188,-4 L${-188 - 70 * flick},-2 l-22,-12 M${-188 - 70 * flick},-2 l-22,12`} stroke="#f2c94c" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </g></g></svg>; };
// ---------------------------------------------------------------- generic stage scene
export const Stage: React.FC<{s: any; f: number}> = ({s, f}) => {
  const cast = castOf(s, f);
  const l = curLine(s, f);
  const k = f - s.start;
  const raj: any = null; const _raj = (() => { if (s.type === 'baraat') { const u = clamp(k / Math.max(1, s.end - s.start)); return {x: lerp(-300, 1000, eIO(clamp(u * 1.25))), y: 640, w: 560, walk: u < 0.8 ? 1 : 0.2, dance: 0}; } if (s.type === 'finale') return {x: 1520, y: 560, w: 330, walk: 0, dance: 1}; return null; })();
  const actors = cast.map((a) => ({a, p: posOf(s, a, f)})).filter((q) => q.p.vis);
  if (s.type === 'baraat' && raj) for (const q of actors) if (q.a.c === 'IN') { q.p.x = raj.x - 0.11 * raj.w; q.p.y = raj.y - 0.33 * raj.w - q.a.r * 0.75; }
  const cam = camAt(s, f, actors);
  const lo = sceneOpt(s, f, 'lightsoff'), ln = sceneOpt(s, f, 'lightson');
  const off = lo.v ? clamp((f - lo.at) / 200) * 0.85 : 0;
  const onU = ln.v === undefined && s.p.lightson ? clamp(k / 60) : 1;
  const lon = sceneOpt(s, f, 'lightson'); const lonU = lon.v ? clamp((f - lon.at - 20) / 50) : 0;
  const darkness = (s.p.dim || 0) * (1 - lonU) + off * 0.5 * (1 - lonU) + (s.p.lightson ? (1 - onU) * 0.4 : 0);
  const shakeT = [sceneOpt(s, f, 'trumpet'), sceneOpt(s, f, 'bass')].filter((q) => q.v).map((q) => f - q.at).filter((q) => q >= 0 && q < 60);
  const shake = shakeT.length ? (1 - shakeT[0] / 60) * 10 : 0;
  const cx = cam.x + Math.sin(f * 1.9) * shake, cy = cam.y + Math.cos(f * 2.3) * shake * 0.7;
  const tf = `translate(${W / 2 - cx * cam.z}px, ${H / 2 - cy * cam.z}px) scale(${cam.z})`;
  const fx = s.p.fx;
  const elephantScene = s.type === 'baraat' || s.type === 'finale';
  // baraat: Raja walks across with India on top
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#1a1030'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: tf}}>
      <Img src={staticFile(`bg/${s.p.bg}.jpg`)} style={{position: 'absolute', left: -W * (BGX - 1) / 2, top: -H * (BGX - 1) / 2, width: W * BGX, height: H * BGX}} />
      {darkness > 0 && <div style={{position: 'absolute', left: -200, top: -200, width: W + 400, height: H + 400, background: `rgba(8,10,30,${clamp(darkness)})`}} />}
      {fx === 'lights' && <Lights f={f} off={off} />}
      {fx === 'lightsdim' && <Lights f={f} dim={lonU < 0.5} off={off * (1 - lonU)} />}
      {raj && <div style={{position: 'absolute', left: raj.x - raj.w * 0.75, top: raj.y - raj.w * 0.6 - (raj.walk ? Math.abs(Math.sin(f * 0.16)) * 8 : 0)}}><Elephant w={raj.w} t={f} walk={raj.walk} dance={raj.dance} trunkUp={raj.dance ? 1 : 0} /></div>}
      {s.p.ship && (() => { const u = clamp(k / Math.max(1, s.end - s.start)); const sx = lerp(-420, 420, eIO(u)); const bob = Math.sin(f * 0.05) * 6; return <div style={{position: 'absolute', left: sx, top: 260 + bob, width: 1300 * 0.95, height: 900 * 0.95, transform: `rotate(${Math.sin(f * 0.04) * 1.5}deg)`}}><Img src={staticFile('ship.png')} style={{width: '100%', height: '100%'}} />
        <svg width={900} height={80} style={{position: 'absolute', left: -60, top: 900 * 0.95 - 30}}>{[0, 1, 2, 3, 4, 5].map((i) => { const ph = (f * 1.5 + i * 20) % 90; return <ellipse key={i} cx={60 - ph * 1.2} cy={40} rx={24 + ph * 0.7} ry={6} fill="none" stroke="#eafcff" strokeWidth={4} opacity={1 - ph / 90} />; })}</svg></div>; })()}
      {s.p.boxes && <BoxPile n={Math.ceil(s.p.boxes / 2)} f={f} x0={1430} base={985} dir={1} />}{s.p.boxes && <BoxPile n={Math.floor(s.p.boxes / 2)} f={f} x0={330} base={985} dir={-1} />}
      {s.p.komodo && <Komodo s={s} f={f} l={l} />}
      {s.p.truck && <Truck s={s} f={f} />}
      {actors.sort((p, q) => p.p.y - q.p.y).map(({a, p}) => {
        let x = p.x, y = p.y;
        if (s.p.truck && a.c === cast[0].c) { const t = truckAt(s, f); x = t.x + 385; y = t.y - 330 - a.r * 0.6; }
        if (s.p.ship && a.c === 'ID') { const u = clamp(k / Math.max(1, s.end - s.start)); x = lerp(-420, 420, eIO(u)) + 820 * 0.95; y = 260 + Math.sin(f * 0.05) * 6 + 770 * 0.95 - a.r * 0.95; }
        if (s.type === 'baraat' && a.c === 'IN' && raj) { x = raj.x - 0.11 * raj.w; y = raj.y - 0.33 * raj.w - a.r * 0.75 - (raj.walk ? Math.abs(Math.sin(f * 0.16)) * 8 : 0); }
        const af = actFx(l, a.c, f);
        const spk = l ? actors.find((q) => q.a.c === l.spk) : null;
        const look = spk && spk.a.c !== a.c ? Math.sign(spk.p.x - x) : (a.c === 'ID' && s.type === 'calls' ? 1 : 0);
        const e = exprOf(s, a.c, f);
        const wet = (fx === 'rain' || fx === 'drizzle') ? 0.5 : 0;
        return <Char key={a.c} a={{c: a.c, x, y, r: a.r, e, look}} f={f} ex={{dy: af.dy, dx: af.dx, rot: p.rot + af.rot, sx: p.sx * af.sx, sy: p.sy * af.sy, wet, acc: s.type === 'mandap' && a.c === 'IN' ? ['flower'] : undefined}} />;
      })}
      {s.p.boat && (() => { const q = actors.find((z) => z.a.c === HERO); if (!q) return null; const bx = q.p.x, by = q.p.y + q.a.r * 0.55; const pa = Math.sin(f * 0.25);
        return <svg style={{position: 'absolute', left: bx - 260, top: by - 120, overflow: 'visible'}} width={520} height={260} viewBox="-260 -120 520 260">
          <g transform={`rotate(${q.p.rot * 0.8})`}>
            <path d="M-210,-6 L-250,-40" stroke={INK} strokeWidth={6} /><path d="M210,-6 L250,-40" stroke={INK} strokeWidth={6} />
            <path d="M-230,40 L230,40" stroke="#8a5a2b" strokeWidth={8} /><ellipse cx={0} cy={44} rx={210} ry={10} fill="#c98b4a" stroke={INK} strokeWidth={5} />
            <path d="M-190,-10 Q0,10 190,-10 L150,40 Q0,56 -150,40 Z" fill="#1b1b1b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M-170,4 Q0,22 170,4" stroke="#ffd166" strokeWidth={8} fill="none" /><path d="M-160,20 Q0,36 160,20" stroke="#ce1126" strokeWidth={7} fill="none" />
            <g transform={`rotate(${pa * 28} 40 -20)`}><path d="M40,-20 L-70,90" stroke="#8a5a2b" strokeWidth={9} strokeLinecap="round" /><ellipse cx={-78} cy={100} rx={14} ry={26} fill="#c98b4a" stroke={INK} strokeWidth={4} transform="rotate(40 -78 100)" /></g>
          </g>
          {[0, 1, 2, 3, 4].map((i) => { const ph = (f * 2 + i * 23) % 60; return <ellipse key={i} cx={240 + ph * 2} cy={52} rx={18 + ph * 0.6} ry={5} fill="none" stroke="#e6f6ff" strokeWidth={4} opacity={1 - ph / 60} />; })}
          {pa > 0.6 && [0, 1, 2].map((i) => <circle key={'d' + i} cx={-80 - i * 14} cy={70 - (pa - 0.6) * 120 - i * 8} r={6 - i} fill="#e6f6ff" />)}
        </svg>; })()}
      {s.p.garlands && <div style={{position: 'absolute', left: 1060, top: 700}}>{Array.from({length: 12}, (_, i) => <svg key={i} width={70} height={70} style={{position: 'absolute', left: (i % 4) * 34, top: Math.floor(i / 4) * 30 - (i % 2) * 6}} viewBox="-35 -35 70 70">{Array.from({length: 14}, (_, j) => { const a = (j / 14) * Math.PI * 2; return <circle key={j} cx={Math.cos(a) * 24} cy={Math.sin(a) * 18} r={7} fill={j % 2 ? '#ff9f1c' : '#ffbf1f'} stroke={INK} strokeWidth={1.5} />; })}</svg>)}</div>}
    </div>
    {/* screen-space fx */}
    {fx === 'rain' && <Rain f={f} n={sceneOpt(s, f, 'gift').v ? 140 : 220} />}
    {fx === 'drizzle' && <Rain f={f} n={90} op={0.35} />}
    {fx === 'snow' && <Snow f={f} n={90} />}
    {fx === 'petals' && <Petals f={f} n={40} />}
    {fx === 'fireworks' && <Fireworks f={f} />}
    {fx === 'fish' && <Fish f={f} />}
    {fx === 'stars' && <StarField f={f} />}
    {fx === 'manta' && (() => { const q = lastAny(f, 'manta'); return <Mantas f={f} t0={q.at >= 0 ? q.at : s.start} />; })()}
    {s.p.pin && <Pin f={f} t0={s.start} mode={s.p.pin} />}
    {(() => { const q = sceneOpt(s, f, 'bird'); return q.v ? <BirdOP f={f} t0={q.at + 20} /> : null; })()}
    {(s.type === 'arrive' || s.type === 'finale') && sceneOpt(s, f, 'fw').v && <Fireworks f={f} every={20} />}
    {s.p.fx === 'letters' && (() => { const q = sceneOpt(s, f, 'letters'); return q.v ? <Letters f={f} t0={q.at + 20} /> : null; })()}
    {s.p.thunder && <Flash f={f} t0={s.start + 8} d={16} />}
    {s.type === 'finale' && <Flash f={f} t0={s.start} d={22} col="#fff6d6" />}
    {s.type === 'finale' && <Burst f={f} t0={s.start + 4} text="RUMAH BARU!" x={W / 2} y={330} />}
    {sceneLines(s).filter((q) => q.o.arrive).map((q) => <Confetti key={q.id} f={f} t0={q.start + 22} n={40} />)}
    {(() => { const q = sceneOpt(s, f, 'trumpet'); return q.v ? <Burst f={f} t0={q.at + 10} text="PAAAWOOO!" x={1350} y={300} /> : null; })()}
    {(() => { const q = sceneOpt(s, f, 'bass'); return q.v ? <Burst f={f} t0={q.at + 50} text="BOOM BOOM!" x={1250} y={330} col="#c77dff" /> : null; })()}
    {(() => { const q = sceneOpt(s, f, 'gift'); if (!q.v) return null; const kk = f - q.at; if (kk > 420) return null; const gfade = clamp((420 - kk) / 40); return <div style={{position: 'absolute', left: 0, top: 0, opacity: gfade}}>{Array.from({length: 7}, (_, i) => { const u = clamp((kk - 30 - i * 6) / 40); if (u <= 0) return null; const sc = toScreen({x: 1120 + (hash(i) - 0.5) * 300, y: 900}, cam); return <div key={i} style={{position: 'absolute', left: sc.x - 30, top: lerp(-80, sc.y - 30 - (i % 4) * 26, eOut(u)), transform: `rotate(${(1 - u) * 400}deg)`}}><Emoji n={typeof q.v === 'string' ? q.v : 'hot-beverage'} s={60} /></div>; })}{kk < 60 && <div style={{position: 'absolute', left: toScreen({x: 1120, y: 760}, cam).x - 60, top: toScreen({x: 1120, y: 760}, cam).y - 60, transform: `scale(${back(clamp(kk / 14))})`}}><Emoji n="wrapped-gift" s={120} /></div>}</div>; })()}
    {s.type === 'calls' && <Phone s={s} f={f} />}
    {s.type === 'rsvp' && <Tiles s={s} f={f} />}
    {/* bubbles */}
    {l && l.spk !== 'N' && (() => {
      if (s.type === 'calls' && l.o.call) return <Bubble l={l} f={f} x={PH.x + PH.w / 2} y={PH.y + 40} />;
      if (s.type === 'rsvp' && l.spk !== 'ID') { const i = GUESTS.indexOf(l.spk); return <Bubble l={l} f={f} x={880 + (i % 4) * 240 + 110} y={220 + Math.floor(i / 4) * 220 + 10} />; }
      const q = actors.find((z) => z.a.c === l.spk); if (!q) return null;
      let px = q.p.x, py = q.p.y; if (s.p.truck && l.spk === cast[0].c) { const t = truckAt(s, f); px = t.x + 385; py = t.y - 330 - q.a.r * 0.6; } if (s.p.ship && l.spk === 'ID') { const u = clamp(k / Math.max(1, s.end - s.start)); px = lerp(-420, 420, eIO(u)) + 820 * 0.95; py = 260 + 770 * 0.95 - q.a.r * 0.95; } if (s.type === 'baraat' && raj && l.spk === 'IN') { px = raj.x - 0.11 * raj.w; py = raj.y - 0.33 * raj.w - q.a.r * 0.75; }
      const sc = toScreen({x: px, y: py - q.a.r * 1.15}, cam);
      return <Bubble l={l} f={f} x={sc.x} y={sc.y} />;
    })()}
  </div>;
};

// ---------------------------------------------------------------- closing question (~3 s)
export const Question: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const p = back(clamp(k / 14));
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Img src={staticFile(`bg/${s.p.bg}.jpg`)} style={{position: 'absolute', left: -60, top: -40, width: W + 120, height: H + 80, filter: 'blur(6px) brightness(.6)', transform: `scale(${1 + k * 0.0006})`}} />
    <StarField f={f} />
    {GUESTS.concat([HERO, 'ID']).map((g, i) => { const a = (i / 8) * Math.PI * 2 + k * 0.01; return <div key={g} style={{position: 'absolute', left: W / 2 + Math.cos(a) * 760 - 45, top: H / 2 + Math.sin(a) * 400 - 45, transform: `scale(${back(clamp((k - i * 2) / 12))})`}}><Ball c={g} r={42} e="happy" t={f + i * 9} acc={[]} /></div>; })}
    <div style={{position: 'absolute', left: W / 2 - 720, top: 330, width: 1440, transform: `scale(${p}) rotate(${-2 + Math.sin(f * 0.08) * 1}deg)`, padding: '34px 50px', borderRadius: 40, background: '#fffdf6', border: `8px solid ${INK}`, boxShadow: '0 16px 0 rgba(0,0,0,.4)', textAlign: 'center'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 84, lineHeight: 1.08, color: INK}}>KALAU KAMU PINDAH RUMAH, NEGARA MANA YANG KAMU <span style={{color: '#d62828'}}>MINTA BANTUAN</span>?</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 34, color: '#c8102e', marginTop: 10}}>TULIS DI KOMENTAR!</div>
    </div>
  </div>;
};
