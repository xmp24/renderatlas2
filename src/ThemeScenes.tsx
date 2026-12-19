// What If Indonesia Died? — scenes (map, rooms, news, calls, cards, meeting, tribute), 1080p60
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Ball, FlagDot, INK, Expr} from './Chars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, LINES, SCENES, lineAt, linesIn, Char, Bubble, STY, NAME} from './Core';
import GEO from './geo.json';

Object.assign(STY, {
  ID: {sp: 0.12, amp: 8, tilt: 6, sq: 0.11, ph: 1.4, hopEvery: 64, sway: 6},
  MY: {sp: 0.15, amp: 7, tilt: 5, sq: 0.11, ph: 2.6, hopEvery: 50},
  SG: {sp: 0.08, amp: 3, tilt: 1.5, sq: 0.07, ph: 0.8, hopEvery: 0},
  SA: {sp: 0.05, amp: 3, tilt: 1.5, sq: 0.06, ph: 3.1, hopEvery: 0, sway: 3},
  NG: {sp: 0.17, amp: 9, tilt: 7, sq: 0.12, ph: 4.2, hopEvery: 42, sway: 6},
  TL: {sp: 0.09, amp: 5, tilt: 3, sq: 0.09, ph: 5.5, hopEvery: 0, sway: 4},
});
const G: any = GEO;
G.cen.AU = [1650, 735];
const sceneAt = (f: number) => { for (let i = SCENES.length - 1; i >= 0; i--) if (SCENES[i].start <= f) return SCENES[i]; return SCENES[0]; };
const exprOf = (c: string, f: number, s: any, def: Expr): Expr => { let e: Expr = def; for (const l of linesIn(s)) { if (l.start > f) break; if (l.spk === c && l.o.expr) e = l.o.expr; } return e; };
const curL = (s: any, f: number) => { const l = lineAt(f); return l && l.start >= s.start && f <= l.end + 30 ? l : null; };
const actOn = (s: any, f: number, a: string) => { for (const l of linesIn(s)) if (l.o.act === a && f >= l.start && f < (l.o.act === 'sleep' ? s.end : l.end + 40)) return f - l.start; return -1; };

// ---------------------------------------------------------------- small UI pieces
export const Pop: React.FC<{x: number; y: number; t: string; k: number; size?: number; c?: string; rot?: number; life?: number}> = ({x, y, t, k, size = 70, c = '#ffd166', rot = -6, life = 9999}) => k < 0 || k > life ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back(k / 14) * (k > life - 10 ? clamp((life - k) / 10) : 1)}) rotate(${rot + Math.sin(k * 0.08) * 2}deg)`, fontFamily: 'Lilita', fontSize: size, color: c, WebkitTextStroke: `${size / 18}px ${INK}`, textShadow: `0 ${size / 12}px 0 ${INK}`, whiteSpace: 'nowrap'}}>{t}</div>;
const Tag: React.FC<{x: number; y: number; t: string; k: number; c?: string; rot?: number}> = ({x, y, t, k, c = '#fff8e8', rot = -3}) => k < 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `scale(${back(k / 16)}) rotate(${rot}deg)`, padding: '10px 24px', borderRadius: 18, background: c, border: `5px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, fontFamily: 'Lilita', fontSize: 40, color: INK, whiteSpace: 'nowrap'}}>{t}</div>;
const LocHUD: React.FC<{f: number; s: any}> = ({f, s}) => {
  const k = f - s.start; const p = s.p; if (!p.label && !p.clock) return null;
  const prev = SCENES[s.i - 1]; const fresh = !prev || prev.p.label !== p.label;
  const u = fresh ? eOut(k / 18) : 1;
  return <div style={{position: 'absolute', left: 36, top: 34, display: 'flex', flexDirection: 'column', gap: 10, transform: `translateX(${(1 - u) * -520}px)`}}>
    {p.label && <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 22px 8px 12px', borderRadius: 16, background: 'rgba(20,14,40,.82)', border: '4px solid #ffd166'}}>
      <svg width={30} height={36} viewBox="0 0 24 30"><path d="M12 0C6 0 1.5 4.5 1.5 10.5 1.5 18 12 30 12 30s10.5-12 10.5-19.5C22.5 4.5 18 0 12 0z" fill="#e63946" stroke="#fff" strokeWidth={2} /><circle cx={12} cy={10.5} r={4} fill="#fff" /></svg>
      <span style={{fontFamily: 'Lilita', fontSize: 34, color: '#fff', letterSpacing: 1.5}}>{p.label}</span></div>}
    {p.clock && <div style={{alignSelf: 'flex-start', padding: '6px 20px', borderRadius: 12, background: '#ffd166', border: `4px solid ${INK}`, fontFamily: 'Lilita', fontSize: 34, color: INK, transform: `rotate(-2deg) scale(${back((k - 10) / 14)})`}}>⏪ {p.clock}</div>}
  </div>;
};
const Motes: React.FC<{f: number; n?: number; col?: string; up?: number}> = ({f, n = 24, col = '#fff2b0', up = 0.6}) => <svg style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}} width={W} height={H}>{Array.from({length: n}, (_, i) => { const y = (hash(i * 7) * H - f * up * (0.5 + hash(i))) % H; return <circle key={i} cx={hash(i * 3) * W + Math.sin(f * 0.02 + i) * 30} cy={y < 0 ? y + H : y} r={2 + hash(i * 11) * 4} fill={col} opacity={0.25 + 0.35 * Math.sin(f * 0.05 + i)} />; })}</svg>;
const Fireworks: React.FC<{f: number; n?: number; y1?: number}> = ({f, n = 3, y1 = 420}) => <svg style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}} width={W} height={H}>{Array.from({length: n}, (_, i) => { const P = 110 + i * 23; const t = (f + i * 47) % P; const cyc = Math.floor((f + i * 47) / P); const x = 200 + hash(i * 13 + cyc) * 1500, y = 120 + hash(i * 5 + cyc) * (y1 - 120); const u = t / 60; if (u > 1) return null; const col = ['#ffd166', '#ff6b9a', '#7fe0ff', '#9bff8a'][(i + cyc) % 4]; return <g key={i} opacity={1 - u}>{Array.from({length: 14}, (_, j) => { const a = (j / 14) * Math.PI * 2; const r = eOut(u) * 110; return <circle key={j} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r + u * u * 40} r={4} fill={col} />; })}</g>; })}</svg>;
const Birds: React.FC<{f: number; y?: number}> = ({f, y = 220}) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{[0, 1, 2, 3].map((i) => { const x = ((f * (1.6 + i * 0.2) + i * 140) % 2400) - 200; const yy = y + i * 18 + Math.sin(f * 0.05 + i) * 10; const fl = Math.sin(f * 0.4 + i) * 8; return <path key={i} d={`M${x - 16},${yy - fl} Q${x - 6},${yy - 4} ${x},${yy} Q${x + 6},${yy - 4} ${x + 16},${yy - fl}`} stroke="#2b2238" strokeWidth={3.5} fill="none" strokeLinecap="round" />; })}</svg>;
const Steam: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => <g>{[0, 1, 2].map((i) => { const p = ((f + i * 22) % 66) / 66; return <path key={i} d={`M${x + (i - 1) * 14 * s},${y - p * 90 * s} q${10 * s},${-14 * s} 0,${-28 * s} q${-10 * s},${-14 * s} 0,${-28 * s}`} stroke="#fff" strokeWidth={6 * s} fill="none" strokeLinecap="round" opacity={0.7 * Math.sin(p * Math.PI)} />; })}</g>;
const Zzz: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => <svg style={{position: 'absolute', left: x, top: y - 260, overflow: 'visible'}} width={260} height={260}>{[0, 1, 2].map((i) => { const ph = ((f + i * 40) % 120) / 120; return <text key={i} x={30 + ph * 140 + i * 10} y={230 - ph * 210} fontFamily="Lilita" fontSize={56 + ph * 50} fill="#cfd3ff" stroke={INK} strokeWidth={3} paintOrder="stroke" opacity={1 - ph}>Z</text>; })}</svg>;

// ---------------------------------------------------------------- world map
const NEAR = ['MY', 'SG', 'PH', 'TL', 'AU'];
const idPaths = G.paths.filter((p: any) => p.c === 'ID').map((p: any, i: number) => ({...p, x: +(p.d.match(/M(-?[\d.]+)/) || [0, 1558])[1], i}));
const IDX = [...idPaths].sort((a: any, b: any) => a.x - b.x).map((p: any) => p.i);
const islandU = (i: number, f: number, t0: number, dur: number) => { const r = IDX.indexOf(i) / Math.max(1, IDX.length - 1); return clamp((f - t0 - r * dur) / 14); };
const FILL: Record<string, string> = {MY: '#f6c9c9', SG: '#f6c9c9', PH: '#cfe0ff', TL: '#ffd9a8', AU: '#c9d8ff', PG: '#ffe1b0', BN: '#fff1a8', TH: '#e5d4ff', VN: '#ffd0d0', KH: '#d6efff'};
export const MapView: React.FC<{f: number; mode: string; k: number; d: number; cam: {x: number; y: number; z: number}; balls?: boolean}> = ({f, mode, k, d, cam, balls = true}) => {
  const [cx, cy] = G.cen.ID;
  const tr = `translate(${W / 2},${H / 2}) scale(${cam.z}) translate(${-cam.x},${-cam.y})`;
  const toS = (x: number, y: number) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2];
  const st = (i: number) => mode === 'vanish' ? 1 - islandU(i, k, 95, 120) : mode === 'back' ? islandU(i, k, 40, 330) : 0;
  const holeOp = mode === 'vanish' ? clamp((k - 150) / 60) : mode === 'back' ? 1 - clamp((k - 300) / 80) : 1;
  const sw = 2.4 / cam.z;
  return <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
    <defs>
      <radialGradient id="sea" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#4fb3e6" /><stop offset="1" stopColor="#1f5f9e" /></radialGradient>
      <linearGradient id="idflag" x1="0" y1="0" x2="0" y2="1"><stop offset="0.5" stopColor="#e70011" /><stop offset="0.5" stopColor="#ffffff" /></linearGradient>
      <radialGradient id="hole" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#020b1e" /><stop offset="1" stopColor="#0c3566" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#sea)" />
    <g transform={tr}>
      {Array.from({length: 30}, (_, i) => { const y = i * 38 + ((f * 0.12) % 38); return <path key={i} d={`M0,${y} ${Array.from({length: 40}, (_, j) => `Q${j * 48 + 12},${y + (j % 2 ? 3 : -3)} ${j * 48 + 24},${y}`).join(' ')}`} stroke="#ffffff" strokeOpacity={0.08} strokeWidth={sw * 0.8} fill="none" />; })}
      {G.paths.filter((p: any) => p.c !== 'ID').map((p: any, i: number) => <path key={i} d={p.d} fill={FILL[p.c] || '#f2e2b8'} stroke="#5a4630" strokeWidth={sw} strokeLinejoin="round" />)}
      <g opacity={holeOp}>
        <ellipse cx={cx} cy={cy + 6} rx={125 + Math.sin(f * 0.05) * 3} ry={48} fill="url(#hole)" opacity={0.7} />
        {Array.from({length: 4}, (_, i) => { const p = ((f * 0.6 + i * 30) % 120) / 120; return <ellipse key={i} cx={cx} cy={cy + 6} rx={120 * (1 - p)} ry={46 * (1 - p)} fill="none" stroke="#8fd3ff" strokeWidth={sw * 0.8} opacity={0.6 * p} />; })}
      </g>
      {idPaths.map((p: any) => { const u = st(p.i); return <g key={p.i}>
        <path d={p.d} fill="none" stroke="#ffd166" strokeWidth={sw * 1.1} strokeDasharray={`${3 * sw} ${2 * sw}`} strokeDashoffset={-f * 0.2} opacity={holeOp * (1 - u)} />
        {u > 0 && <path d={p.d} fill="url(#idflag)" stroke="#5a4630" strokeWidth={sw} opacity={clamp(u * 1.4)} transform={u < 1 ? `translate(${p.x} ${cy}) scale(${0.6 + 0.4 * u}) translate(${-p.x} ${-cy})` : undefined} />}
      </g>; })}
    </g>
    {(mode === 'vanish' || mode === 'back') && idPaths.filter((_: any, j: number) => j % 3 === 0).map((p: any) => { const r = IDX.indexOf(p.i) / Math.max(1, IDX.length - 1); const t0 = mode === 'vanish' ? 95 + r * 120 : 40 + r * 330; const kk = k - t0; if (kk < 0 || kk > 30) return null; const [sx, sy] = toS(p.x + 8, cy + (hash(p.i) - 0.5) * 30); const u = kk / 30; return <g key={'pf' + p.i} opacity={1 - u}>{Array.from({length: 8}, (_, j) => { const a = j * Math.PI / 4; return <circle key={j} cx={sx + Math.cos(a) * u * 60} cy={sy + Math.sin(a) * u * 60} r={mode === 'back' ? 6 : 14 * (1 - u) + 4} fill={mode === 'back' ? '#fff6a8' : '#ffffff'} />; })}</g>; })}
    {balls && NEAR.map((c, i) => { const [mx, my] = G.cen[c]; const [sx, sy] = toS(mx + (c === 'SG' ? -4 : 0), my); if (sx < -100 || sx > W + 100 || sy < -100 || sy > H + 100) return null;
      const t0 = mode === 'vanish' ? 160 + i * 12 : 8 + i * 8; const u = eOut((k - t0) / 18); const r = (c === 'AU' ? 70 : c === 'SG' ? 34 : 50) * Math.min(1.2, cam.z / 3.2);
      const e: Expr = mode === 'back' ? (k > 300 ? 'happy' : 'shock') : c === 'MY' && k > 260 ? 'smug' : 'shock';
      return u > 0 ? <foreignObject key={c} x={0} y={0} width={W} height={H}><div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${u})`, transformOrigin: `${sx}px ${sy}px`}}><Char a={{c, x: sx, y: sy - r * 0.3 - Math.abs(Math.sin((f + i * 20) * 0.12)) * 10, r, e, look: (cx - mx) > 0 ? 1 : -1}} f={f + i * 13} ex={{lively: 0.6, shadow: false}} /></div></foreignObject> : null; })}
  </svg>;
};
const SatHUD: React.FC<{f: number; label: string; sub: string}> = ({f, label, sub}) => <>
  <div style={{position: 'absolute', left: 36, top: 34, padding: '10px 22px', borderRadius: 14, background: 'rgba(10,20,40,.8)', border: '4px solid #7fe0ff', fontFamily: 'Lilita', fontSize: 34, color: '#7fe0ff', letterSpacing: 2, display: 'flex', alignItems: 'center', gap: 12}}>
    <div style={{width: 18, height: 18, borderRadius: 9, background: '#ff4d4d', opacity: (f % 50) < 28 ? 1 : 0.25}} />{label}<span style={{color: '#fff', fontSize: 26}}>{sub}</span></div>
  <svg style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} width={W} height={H}>{[[30, 30, 1, 1], [W - 30, 30, -1, 1], [30, H - 30, 1, -1], [W - 30, H - 30, -1, -1]].map(([x, y, sx, sy], i) => <path key={i} d={`M${x},${y + sy * 70} L${x},${y} L${x + sx * 70},${y}`} stroke="#7fe0ff" strokeWidth={6} fill="none" />)}<rect x={0} y={(f * 4) % H} width={W} height={3} fill="#7fe0ff" opacity={0.12} /></svg>
</>;
const ORDER = ['MY', 'SG', 'PH', 'TL', 'AU', 'IN', 'CN', 'JP', 'KR', 'NL', 'SA', 'US', 'BR', 'NG'];
export const MapScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p, k = f - s.start, d = s.end - s.start, [cx, cy] = G.cen.ID;
  let cam = {x: cx, y: cy, z: 3.2};
  if (p.mode === 'vanish') cam = {x: cx + 10, y: cy - 20, z: lerp(2.3, 3.3, eIO(k / 140)) + k * 0.0004};
  if (p.mode === 'hole') cam = {x: cx + Math.sin(k * 0.01) * 40, y: cy - 10, z: 3.4 + k * 0.0012};
  if (p.mode === 'back') cam = {x: lerp(cx - 120, cx + 120, eIO(k / Math.max(1, d))), y: cy - 10, z: 3.5};
  if (p.mode === 'spread') { const u = eIO(k / 110); cam = {x: lerp(cx, 1100, u), y: lerp(cy, 470, u), z: lerp(3.2, 1.04, u)}; }
  const toS = (x: number, y: number) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2];
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <MapView f={f} mode={p.mode === 'spread' ? 'hole' : p.mode} k={k} d={d} cam={cam} balls={p.mode !== 'spread'} />
    {p.mode === 'spread' && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{ORDER.map((c, i) => { const t0 = 90 + i * 16; const u = clamp((k - t0) / 40); if (u <= 0) return null; const [x0, y0] = toS(cx, cy), [x1, y1] = toS(G.cen[c][0], G.cen[c][1]); const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 120 - Math.abs(x1 - x0) * 0.15; const L = 1600; return <path key={c} d={`M${x0},${y0} Q${mx},${my} ${x1},${y1}`} stroke="#ffd166" strokeWidth={5} fill="none" strokeDasharray={`${L}`} strokeDashoffset={L * (1 - u)} opacity={0.85} strokeLinecap="round" />; })}</svg>}
    {p.mode === 'spread' && ORDER.map((c, i) => { const t0 = 120 + i * 16; const u = eOut((k - t0) / 16); if (u <= 0) return null; const [x, y] = toS(G.cen[c][0], G.cen[c][1]); return <div key={c} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${u})`, transformOrigin: `${x}px ${y}px`}}><Char a={{c, x, y: y - 30 - Math.abs(Math.sin((f + i * 17) * 0.14)) * 12, r: 40, e: i % 4 === 3 ? 'cry' : 'shock', look: x > W / 2 + 300 ? -1 : 1}} f={f + i * 11} ex={{lively: 0.8, shadow: false}} /><Pop x={x + 34} y={y - 90} t="!" k={k - t0 - 6} size={60} c="#ff4d4d" rot={10} /></div>; })}
    {p.mode === 'vanish' && <Pop x={W / 2} y={250} t="?!" k={k - 225} size={150} c="#ffd166" />}
    {p.mode === 'vanish' && <Tag x={1180} y={760} t="⚠ INDONESIA: NOT FOUND" k={k - 250} c="#ff8a8a" rot={4} />}
    {p.mode === 'vanish' && k > 95 && k < 260 && <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: 0.35 * Math.max(0, Math.sin((k - 95) * 0.4)) * clamp((215 - k) / 30)}} />}
    {p.mode === 'hole' && [['JAVA?', -130, 40], ['BALI?', 30, 70], ['SUMATRA?', -300, -40], ['PAPUA?', 300, 0], ['BORNEO?', -60, -90]].map(([t, dx, dy], i) => { const [x, y] = toS(cx + (dx as number) / 3.4, cy + (dy as number) / 3.4); return <Pop key={t as string} x={x} y={y} t={t as string} k={k - 120 - i * 34} size={54} c="#fff" rot={(i % 2 ? 4 : -5)} />; })}
    {(p.mode === 'hole' || p.mode === 'back') && <div style={{position: 'absolute', right: 40, bottom: 150, padding: '12px 26px', background: '#1b1430', border: `5px solid ${p.mode === 'back' ? '#7bff8f' : '#ff4d4d'}`, borderRadius: 14, fontFamily: 'Lilita', fontSize: 40, color: p.mode === 'back' ? '#7bff8f' : '#ff4d4d', transform: `rotate(3deg) scale(${back((k - 30) / 14)})`, letterSpacing: 2}}>ISLANDS FOUND: <span style={{color: '#fff'}}>{p.mode === 'back' ? Math.round(17000 * clamp((k - 40) / 330)) : k < 60 ? 17000 : Math.max(0, Math.round(17000 * (1 - eOut((k - 60) / 80))))}</span></div>}
    <SatHUD f={f} label={p.mode === 'spread' ? 'WORLD NEWS' : 'SATELLITE VIEW'} sub={p.mode === 'spread' ? `· ${Math.min(14, Math.max(0, Math.floor((k - 104) / 16)))} COUNTRIES INFORMED` : p.mode === 'back' ? '· SUNSET' : '· 06:00 AM'} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- room (location) scene
const POS = (n: number) => n === 1 ? [760] : n === 2 ? [600, 1320] : [480, 960, 1440];
const camAt = (s: any, f: number, xs: number[], cast: string[]) => {
  const ls = linesIn(s); let cur = {z: 1.03, x: 0}, prev = cur, t0 = s.start;
  for (const l of ls) { if (l.start - 10 > f) break; prev = cur; const j = cast.indexOf(l.spk); cur = j >= 0 ? {z: 1.1, x: (W / 2 - xs[j]) * 0.3} : {z: 1.05, x: 0}; t0 = l.start - 10; }
  const u = eIO((f - t0) / 40);
  return {z: lerp(prev.z, cur.z, u) + (f - s.start) * 0.00003, x: lerp(prev.x, cur.x, u) + Math.sin((f - s.start) * 0.006) * 14};
};
const NIGHT = ['jakarta_hi', 'jakarta_fw', 'dubai', 'times_sq', 'sydney', 'rio', 'tokyo_temple', 'mumbai_marine'];
const Feast: React.FC<{f: number; x: number; eat: number; gone: number}> = ({f, x, eat, gone}) => <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={W} height={H}>
  <g transform={`translate(${x},955)`}>
    <ellipse cx={0} cy={60} rx={520} ry={40} fill="#000" opacity={0.18} />
    <rect x={-470} y={-10} width={940} height={60} rx={14} fill="#8a4b22" stroke={INK} strokeWidth={6} />
    <rect x={-490} y={-30} width={980} height={30} rx={10} fill="#e9d3a3" stroke={INK} strokeWidth={5} />
    {[[-360, '#7a2e12'], [-150, '#f2d36b'], [70, '#9fd36b'], [280, '#d62828']].map(([px, col], i) => <g key={i} transform={`translate(${px},-40)`}>
      <ellipse cx={0} cy={10} rx={90} ry={24} fill="#fff" stroke={INK} strokeWidth={5} />
      <ellipse cx={0} cy={0} rx={70 * (1 - (i === 3 ? gone * 0.6 : gone * 0.3))} ry={18} fill={col as string} stroke={INK} strokeWidth={3} />
      {i === 2 && [-30, 0, 30].map((dx) => <path key={dx} d={`M${dx - 16},-8 l16,-20 l16,20 l-16,20 z`} fill="#b9e07a" stroke={INK} strokeWidth={3} />)}
      {i === 3 && [-28, 0, 26].map((dx, j) => <path key={dx} d={`M${dx - 14},-6 q14,-26 30,-6`} stroke="#b5121b" strokeWidth={9} fill="none" strokeLinecap="round" transform={`rotate(${j * 20 - 20} ${dx} -6)`} />)}
      <Steam x={0} y={-14} f={f + i * 9} s={0.7} />
    </g>)}
  </g>
  {eat >= 0 && (() => { const ph = (eat % 50) / 50; const a = Math.sin(ph * Math.PI); return <g transform={`translate(${lerp(1060, 920, a)},${lerp(900, 790, a)}) rotate(${-30 + a * 40})`}><rect x={-8} y={-10} width={16} height={110} rx={8} fill="#c0c0c8" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={-16} rx={26} ry={18} fill="#c0c0c8" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={-20} rx={16} ry={8} fill="#d62828" opacity={1 - a * 0.9} /></g>; })()}
</svg>;
const Suitcase: React.FC<{k: number; x: number}> = ({k, x}) => { if (k < 0) return null; const u = clamp(k / 40); const y = 960 - Math.abs(Math.sin(u * Math.PI * 2.5)) * 160 * (1 - u); return <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><g transform={`translate(${x + u * 360},${y}) rotate(${u * 200})`}><rect x={-90} y={-70} width={180} height={130} rx={18} fill="#e76f24" stroke={INK} strokeWidth={6} /><rect x={-34} y={-98} width={68} height={30} rx={10} fill="none" stroke={INK} strokeWidth={7} /><rect x={-90} y={-14} width={180} height={14} fill="#ffd166" stroke={INK} strokeWidth={3} /><circle cx={-50} cy={20} r={16} fill="#2a9d8f" stroke={INK} strokeWidth={3} /></g></svg>; };
const Plane: React.FC<{f: number}> = ({f}) => { const x = 2200 - ((f * 6) % 2800); return <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><g transform={`translate(${x},${170 + Math.sin(f * 0.02) * 10}) scale(-1,1)`}><path d="M-90,0 L80,-6 Q110,0 80,6 Z" fill="#fff" stroke={INK} strokeWidth={4} /><path d="M-10,0 L-50,-50 L-30,-50 L20,0 Z M-10,2 L-50,50 L-30,50 L20,2 Z M-80,0 L-100,-28 L-88,-28 L-66,0 Z" fill="#cfe8ff" stroke={INK} strokeWidth={3} /></g></svg>; };
const Bikes: React.FC<{f: number}> = ({f}) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{[0, 1].map((i) => { const x = i ? 2200 - ((f * 5 + 700) % 2800) : ((f * 4.2) % 2800) - 300; return <g key={i} transform={`translate(${x},${1000 - i * 30}) scale(${i ? -1 : 1},1)`}>{[-55, 55].map((wx) => <g key={wx}><circle cx={wx} cy={0} r={38} fill="none" stroke={INK} strokeWidth={6} /><line x1={wx} y1={0} x2={wx + Math.cos(f * 0.3) * 36} y2={Math.sin(f * 0.3) * 36} stroke={INK} strokeWidth={3} /></g>)}<path d="M-55,0 L-10,-50 L40,-50 L55,0 M-10,-50 L0,0 L40,-50 M40,-50 L35,-72 M-20,-60 L5,-60" stroke={i ? '#2a9d8f' : '#e63946'} strokeWidth={7} fill="none" strokeLinecap="round" /><rect x={-80} y={-48} width={50} height={30} rx={6} fill="#ffd166" stroke={INK} strokeWidth={4} /></g>; })}</svg>;
const Tulips: React.FC<{f: number; x: number}> = ({f, x}) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><rect x={x - 30} y={990} width={230} height={50} rx={10} fill="#8a5a2b" stroke={INK} strokeWidth={5} />{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${x + i * 42},${995}) rotate(${Math.sin(f * 0.05 + i) * 5})`}><path d="M0,0 L0,-80" stroke="#2a9d5c" strokeWidth={6} /><path d="M-18,-80 Q-20,-120 0,-118 Q20,-120 18,-80 Q0,-70 -18,-80 Z" fill={['#e63946', '#ffd166', '#ff7ab6', '#e76f24', '#c1121f'][i]} stroke={INK} strokeWidth={4} /></g>)}</svg>;
const Lightstick: React.FC<{f: number; x: number; y: number; on: number}> = ({f, x, y, on}) => <g transform={`translate(${x},${y}) rotate(${Math.sin(f * 0.25) * 28 * on})`}><rect x={-9} y={0} width={18} height={110} rx={8} fill="#333" stroke={INK} strokeWidth={4} /><circle cx={0} cy={-18} r={58} fill="#ff7ab6" opacity={0.25 * on} /><circle cx={0} cy={-18} r={34} fill="#ff7ab6" stroke={INK} strokeWidth={5} /></g>;
const Hearts: React.FC<{f: number}> = ({f}) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 12}, (_, i) => { const p = ((f * 0.8 + i * 60) % 700) / 700; const x = 200 + hash(i * 5) * 1500 + Math.sin(f * 0.04 + i) * 30; const y = H + 40 - p * (H + 80); return <path key={i} d={`M${x},${y} c-12,-16 -36,-4 -24,14 l24,22 l24,-22 c12,-18 -12,-30 -24,-14 z`} fill={['#ff7ab6', '#c77dff', '#ffd166'][i % 3]} stroke={INK} strokeWidth={3} opacity={0.75} />; })}</svg>;
const Ticker: React.FC<{f: number; text: string; y?: number; col?: string}> = ({f, text, y = 0, col = '#c1121f'}) => <div style={{position: 'absolute', left: 0, right: 0, bottom: y, height: 58, background: col, borderTop: `4px solid ${INK}`, overflow: 'hidden'}}><div style={{position: 'absolute', top: 8, left: 1920 - ((f * 4) % 5200), whiteSpace: 'nowrap', fontFamily: 'Lilita', fontSize: 36, color: '#fff', letterSpacing: 1.5}}>{text}  •  {text}</div></div>;
const Phone: React.FC<{f: number; x: number; y: number; k: number}> = ({f, x, y, k}) => { const buzz = Math.sin(f * 1.9) * 5; return <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={W} height={H}><g transform={`translate(${x + buzz},${y}) rotate(${buzz})`}><rect x={-60} y={-110} width={120} height={220} rx={20} fill="#222" stroke={INK} strokeWidth={6} /><rect x={-48} y={-92} width={96} height={184} rx={10} fill="#3ec1ff" />{[0, 1, 2, 3].map((i) => <rect key={i} x={-40} y={-80 + i * 44} width={80} height={34} rx={8} fill="#fff" opacity={clamp((k - i * 12) / 10)} />)}<circle cx={52} cy={-104} r={26} fill="#e63946" stroke={INK} strokeWidth={4} /><text x={52} y={-95} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill="#fff">9K</text></g>{[0, 1].map((i) => <path key={i} d={`M${x + 80 + i * 18},${y - 40} q14,40 0,80`} stroke="#ffd166" strokeWidth={5} fill="none" opacity={(f % 20) < 10 ? 1 : 0.2} />)}</svg>; };
const CoffeeCup: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={W} height={H}><g transform={`translate(${x},${y})`}><path d="M-60,-70 L60,-70 L48,40 Q0,60 -48,40 Z" fill="#fff" stroke={INK} strokeWidth={6} /><path d="M60,-40 q40,0 30,40 q-6,20 -38,18" fill="none" stroke={INK} strokeWidth={7} /><ellipse cx={0} cy={-70} rx={60} ry={14} fill="#6b3a1e" stroke={INK} strokeWidth={4} /><Steam x={0} y={-80} f={f} s={0.9} /></g></svg>;
const Sand: React.FC<{f: number}> = ({f}) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 40}, (_, i) => { const x = ((hash(i) * W + f * (3 + hash(i * 3) * 4)) % (W + 100)) - 50; return <circle key={i} cx={x} cy={700 + hash(i * 7) * 380 + Math.sin(f * 0.05 + i) * 10} r={2 + hash(i * 9) * 3} fill="#f3d08a" opacity={0.6} />; })}</svg>;
const PalmLeaves: React.FC<{f: number}> = ({f}) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{[[1760, -30, 1], [160, -50, -1]].map(([x, y, s], i) => <g key={i} transform={`translate(${x},${y}) scale(${s},1) rotate(${Math.sin(f * 0.03 + i) * 4})`}>{[0, 1, 2, 3, 4].map((j) => <path key={j} d={`M0,0 Q${120 + j * 20},${40 + j * 50} ${200 + j * 10},${160 + j * 60}`} stroke="#1f6b3a" strokeWidth={34 - j * 3} fill="none" strokeLinecap="round" />)}</g>)}</svg>;

export const Room: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p, k = f - s.start; const cast: string[] = p.cast || []; const xs = POS(cast.length);
  const props: string[] = (p.props || '').split(',').filter(Boolean); const has = (x: string) => props.includes(x);
  const prev = SCENES[s.i - 1]; const fresh = !prev || prev.type !== 'room' || prev.p.bg !== p.bg;
  const cam = camAt(s, f, xs, cast);
  const l = curL(s, f);
  const hotK = l && l.o.hot ? f - l.start : -1;
  const shake = hotK > 20 && hotK < 140 ? Math.sin(f * 1.7) * 6 : 0;
  const sleepL = LINES.find((x) => x.start >= s.start && x.start < s.end && x.o.act === 'sleep');
  const dark = sleepL ? clamp((f - sleepL.start - 40) / 200) : 0;
  const night = p.night || NIGHT.includes(p.bg);
  const eat = actOn(s, f, 'eat');
  const feastGone = clamp(k / Math.max(1, s.end - s.start));
  const suit = actOn(s, f, 'suitcase'); const spit = actOn(s, f, 'spit');
  const bx = (j: number) => (xs[j] - W / 2) * cam.z + W / 2 + cam.x;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1b1430'}}>
    <AbsoluteFill style={{transform: `translate(${cam.x + shake}px,0px) scale(${cam.z})`, transformOrigin: '50% 60%'}}>
      <Img src={staticFile(`bg/${p.bg}.jpg`)} style={{width: W, height: H, objectFit: 'cover', filter: p.night ? 'brightness(.62) saturate(.9) hue-rotate(-8deg)' : undefined}} />
      {!night && <Birds f={f} />}
      {(p.bg === 'jakarta_fw' || p.bg === 'sydney' || p.bg === 'rio') && <Fireworks f={f} n={2} />}
      {has('suitcase') && <Plane f={f} />}
      {has('bike') && <><Bikes f={f} /><Tulips f={f} x={1560} /></>}
      {has('sand') && <Sand f={f} />}
      {has('palm') && <PalmLeaves f={f} />}
      {has('kpop') && <Hearts f={f} />}
      {has('feast') && <Feast f={f} x={1180} eat={eat} gone={feastGone} />}
      {cast.map((c, j) => { const me = !!(l && l.spk === c); const ent = fresh ? eOut((k - j * 8) / 26) : 1;
        const x = lerp(j % 2 ? 2150 : -230, xs[j], ent); const hop = me && l!.o.hop ? Math.abs(Math.sin((f - l!.start) * 0.16)) * 40 : 0;
        let e: Expr = exprOf(c, f, s, c === 'ID' && has('wake') ? 'shock' : 'normal');
        if (c === 'ID' && dark > 0.3) e = 'calm';
        if (hotK > 20 && hotK < 160 && me) e = 'furious';
        const r = cast.length === 1 ? 135 : 122; const y = 830 - (fresh ? Math.sin(clamp((k - j * 8) / 26) * Math.PI) * 60 : 0) - hop + (c === 'ID' && dark > 0.3 ? dark * 30 : 0);
        const lookTo = l && l.spk !== c && cast.includes(l.spk) ? (xs[cast.indexOf(l.spk)] > xs[j] ? 1 : -1) : (j === 0 ? 0.6 : -0.6);
        const stomp = c === 'AU' && suit >= 0 && suit < 70 ? Math.abs(Math.sin(suit * 0.35)) * 50 : 0;
        return <React.Fragment key={c}>
          <Char a={{c, x, y: y - stomp, r, e, look: lookTo, lookY: -0.12}} f={f} ex={{rot: c === 'ID' && dark > 0.3 ? 18 * dark : 0, lively: (me ? 0.4 : 0.12) + (has('kpop') && c === 'KR' ? 0.5 : 0), sy: c === 'ID' && dark > 0.3 ? 1 - dark * 0.08 : 1, sx: c === 'ID' && dark > 0.3 ? 1 + dark * 0.06 : 1}} />
          {hotK > 20 && hotK < 160 && me && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Steam x={x - 70} y={y - 130} f={f} s={1.3} /><Steam x={x + 70} y={y - 130} f={f + 11} s={1.3} /></svg>}
          {has('kpop') && c === 'KR' && <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={W} height={H}><Lightstick f={f} x={x + 150} y={y - 60} on={me ? 1 : 0.4} /></svg>}
          {has('coffee') && c === 'BR' && <CoffeeCup f={f} x={x + 230} y={y + 20} />}
        </React.Fragment>; })}
      {dark > 0 && <AbsoluteFill style={{background: `rgba(8,6,30,${dark * 0.55})`}} />}
      {dark > 0.3 && <Zzz f={f} x={xs[0] + 60} y={760} />}
      {has('wake') && <Phone f={f} x={1300} y={720} k={k} />}
      {suit >= 0 && <Suitcase k={suit - 30} x={xs[0] + 120} />}
    </AbsoluteFill>
    {hotK > 20 && <Pop x={1250} y={330} t="SPICY!!" k={hotK - 20} size={120} c="#ff6b1a" life={150} />}
    {has('ticker') && <Ticker f={f} text="BREAKING: INDONESIA MISSING FROM MAP • 285 MILLION PEOPLE ASKING 'WHAT HAPPENED?' • SATELLITES CONFIRM: ONLY OCEAN" y={0} />}
    {suit >= 0 && <Tag x={1180} y={240} t="BALI ✈ CANCELLED" k={suit - 40} c="#ffd166" />}
    {spit >= 0 && <Pop x={1350} y={380} t="BLEH!" k={spit - 20} size={110} c="#a0522d" />}
    {has('palm') && <Tag x={1150} y={250} t="OIL PALM: FROM WEST AFRICA 🌴" k={k - 60} />}
    {has('bike') && <Tag x={1150} y={200} t="RIJSTTAFEL = 'RICE TABLE'" k={k - 300} c="#ffb347" rot={3} />}
    {has('sand') && <Tag x={1150} y={240} t="HAJJ PILGRIMS ✈" k={k - 40} />}
    {has('wake') && <Tag x={1150} y={210} t="9,000 MISSED CALLS" k={k - 50} c="#ff8a8a" rot={4} />}
    {cast.map((c, j) => l && l.spk === c ? <Bubble key={c} l={l} f={f} x={bx(j)} y={(830 - 150 - H * 0.6) * cam.z + H * 0.6} /> : null)}
    {night && <Motes f={f} n={14} />}
    <LocHUD f={f} s={s} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- breaking news studio
export const News: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const l = curL(s, f);
  const cam = {z: 1.02 + k * 0.00006, x: Math.sin(k * 0.008) * 20};
  return <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg,#0b1f4a,#14306b 55%,#0a1838)'}}>
    <AbsoluteFill style={{transform: `translateX(${cam.x}px) scale(${cam.z})`}}>
      <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
        {Array.from({length: 18}, (_, i) => <rect key={'w' + i} x={i * 110} y={120} width={100} height={460} fill="#1c3d7c" stroke="#2a5aa8" strokeWidth={3} opacity={0.6} />)}
        {Array.from({length: 6}, (_, i) => <path key={i} d={`M${200 + i * 300},0 L${120 + i * 300 + Math.sin(f * 0.02 + i) * 160},${H} L${300 + i * 300 + Math.sin(f * 0.02 + i) * 160},${H} Z`} fill="#7fc8ff" opacity={0.06} />)}
        <rect x={0} y={760} width={W} height={320} fill="#0d1c3c" />
      </svg>
      <div style={{position: 'absolute', left: 1020, top: 150, width: 780, height: 440, borderRadius: 24, overflow: 'hidden', border: `8px solid ${INK}`, boxShadow: '0 0 40px rgba(127,200,255,.5)', background: '#1f5f9e'}}>
        <div style={{position: 'absolute', left: 0, top: 0, transform: 'scale(0.41)', transformOrigin: '0 0', width: W, height: H}}><MapView f={f} mode="hole" k={k} d={600} cam={{x: G.cen.ID[0], y: G.cen.ID[1], z: 3.0}} balls={false} /></div>
        <div style={{position: 'absolute', left: 16, top: 14, padding: '4px 14px', background: '#c1121f', fontFamily: 'Lilita', fontSize: 30, color: '#fff', borderRadius: 8, opacity: (f % 40) < 26 ? 1 : 0.5}}>● LIVE</div>
      </div>
      <Char a={{c: 'US', x: 620, y: 650, r: 150, e: exprOf('US', f, s, 'shock'), look: 1, lookY: -0.05}} f={f} ex={{lively: l && l.spk === 'US' ? 0.5 : 0.1}} />
      <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><path d="M330,780 Q960,710 1590,780 L1620,1040 L300,1040 Z" fill="#163f8f" stroke={INK} strokeWidth={8} /><path d="M330,780 Q960,710 1590,780 L1594,812 Q960,742 326,812 Z" fill="#ffd166" stroke={INK} strokeWidth={5} /><text x={960} y={930} textAnchor="middle" fontFamily="Lilita" fontSize={70} fill="#ffd166" stroke={INK} strokeWidth={4} paintOrder="stroke">WORLD BALL NEWS</text></svg>
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 60, bottom: 120, display: 'flex', transform: `translateX(${(1 - eOut(k / 20)) * -1200}px)`}}>
      <div style={{padding: '12px 26px', background: '#c1121f', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 50, color: '#fff', letterSpacing: 2, transform: `scale(${1 + Math.max(0, Math.sin(k * 0.2)) * 0.04})`}}>BREAKING NEWS</div>
      <div style={{padding: '12px 26px', background: '#fff8e8', border: `5px solid ${INK}`, borderLeft: 'none', fontFamily: 'Lilita', fontSize: 50, color: INK}}>{s.p.head}</div>
    </div>
    <Ticker f={f} text="17,000 ISLANDS MISSING • SATELLITES SEE ONLY OCEAN • NEIGHBOURS IN SHOCK • AUSTRALIA RE-CHECKS BALI BOOKINGS" y={0} />
    {l && l.spk === 'US' && <Bubble l={l} f={f} x={640} y={470} />}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- video call (split screen)
const Panel: React.FC<{c: string; bg: string; x: number; f: number; s: any; fresh: boolean}> = ({c, bg, x, f, s, fresh}) => {
  const l = lineAt(f); const talking = !!(l && l.spk === c && l.start >= s.start - 2 && f <= l.end + 10);
  const k = f - s.start; const e = exprOf(c, f, s, c === 'ID' ? 'laugh' : 'sad');
  const shock = l && l.spk === c && (l.o.expr === 'shock' || l.o.expr === 'furious') ? Math.sin(f * 1.5) * 4 * clamp((l.end - f) / 20) * clamp((f - l.start) / 6) : 0;
  const radar = c === 'SG' && actOn(s, f, 'radar') >= 0;
  return <div style={{position: 'absolute', left: x, top: 150, width: 860, height: 650, borderRadius: 34, overflow: 'hidden', border: `7px solid ${INK}`, boxShadow: talking ? '0 0 0 8px #ffd166, 0 20px 50px rgba(0,0,0,.5)' : '0 20px 50px rgba(0,0,0,.5)', transform: `translateX(${shock}px) scale(${(0.97 + 0.03 * (talking ? 1 : 0)) * (fresh ? 0.9 + 0.1 * eOut(k / 18) : 1)})`}}>
    <Img src={staticFile(`bg/${bg}.jpg`)} style={{position: 'absolute', width: 1300, height: 731, left: -220 + Math.sin(f * 0.004 + x) * 30, top: -60, objectFit: 'cover'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 64, background: 'rgba(15,10,30,.75)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px'}}>
      <div style={{width: 14, height: 14, borderRadius: 7, background: '#ff4d4d', opacity: (f % 60) < 30 ? 1 : 0.3}} />
      <FlagDot c={c} s={36} /><span style={{fontFamily: 'Lilita', fontSize: 30, color: '#fff', letterSpacing: 1}}>{(NAME[c] || c).toUpperCase()}</span>
    </div>
    {radar && <svg style={{position: 'absolute', right: 20, bottom: 20}} width={260} height={260} viewBox="-130 -130 260 260"><circle r={120} fill="#062b1a" stroke="#7bff8f" strokeWidth={5} />{[40, 80].map((r) => <circle key={r} r={r} fill="none" stroke="#7bff8f" strokeWidth={2} opacity={0.5} />)}<path d={`M0,0 L${Math.cos(f * 0.08) * 120},${Math.sin(f * 0.08) * 120} A120,120 0 0 0 ${Math.cos(f * 0.08 - 0.6) * 120},${Math.sin(f * 0.08 - 0.6) * 120} Z`} fill="#7bff8f" opacity={0.3} /><text y={8} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill="#7bff8f">NOTHING FOUND</text></svg>}
    <Char a={{c, x: 430, y: 470, r: 150, e, look: x < 500 ? 1 : -1, lookY: -0.1}} f={f} ex={{lively: talking ? 0.6 : 0.08}} />
  </div>;
};
export const Call: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p; const l = curL(s, f); const k = f - s.start; const who: string[] = p.who; const bgs: string[] = p.bgs;
  const prev = SCENES[s.i - 1]; const fresh = !prev || prev.type !== 'call' || prev.p.who.join() !== who.join();
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #3a2a6a, #120a26)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={(hash(i * 7) * H + f * (0.3 + hash(i) * 0.6)) % H} r={2 + hash(i * 5) * 4} fill="#ffd166" opacity={0.25} />)}</svg>
    <Panel c={who[0]} bg={bgs[0]} x={70} f={f} s={s} fresh={fresh} />
    <Panel c={who[1]} bg={bgs[1]} x={990} f={f} s={s} fresh={fresh} />
    {fresh && k < 50 && <div style={{position: 'absolute', left: 960 - 60, top: 430, width: 120, height: 120, borderRadius: 60, background: '#2a9d5c', border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${back(k / 14) * clamp((50 - k) / 10)}) rotate(${Math.sin(k * 0.9) * 12}deg)`}}>
      <svg width={60} height={60} viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" fill="#fff" /></svg></div>}
    <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontFamily: 'Lilita', fontSize: 52, color: p.last ? '#7bff8f' : '#fff', WebkitTextStroke: `3px ${INK}`, letterSpacing: 3}}>{p.last ? 'INCOMING CALL: INDONESIA?!' : 'EMERGENCY CALL'}</div>
    {l && who.includes(l.spk) && <Bubble l={l} f={f} x={l.spk === who[0] ? 500 : 1420} y={420} />}
    {l && l.spk === 'ALL' && <><Pop x={W / 2} y={560} t={l.text.toUpperCase()} k={f - l.start} size={130} c="#ff4d4d" life={l.end - l.start + 30} /></>}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- REAL FACT cards
const ICON: Record<string, (f: number) => any> = {
  islands: (f) => <g>{[[-80, 10, 50], [30, -30, 34], [100, 30, 40], [-20, 60, 24], [150, -40, 18]].map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y + Math.sin(f * 0.05 + i) * 3})`}><ellipse rx={r} ry={r * 0.45} fill="#e9c46a" stroke={INK} strokeWidth={4} /><path d={`M0,${-r * 0.2} q4,-30 14,-40 M0,${-r * 0.2} q-2,-26 -10,-36`} stroke="#2a9d5c" strokeWidth={6} fill="none" /></g>)}</g>,
  palm: (f) => <g transform={`rotate(${Math.sin(f * 0.04) * 3})`}><path d="M0,90 Q8,20 0,-40" stroke="#7a4a1e" strokeWidth={16} fill="none" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M0,-40 Q${Math.cos(i * 1.05) * 60},${-80 + Math.sin(i * 1.05) * 30} ${Math.cos(i * 1.05) * 110},${-30 + Math.sin(i * 1.05) * 60}`} stroke="#2a9d5c" strokeWidth={14} fill="none" strokeLinecap="round" />)}{[-14, 4, 18].map((x) => <circle key={x} cx={x} cy={-30} r={12} fill="#e2541a" stroke={INK} strokeWidth={3} />)}</g>,
  border: () => <g><path d="M-140,-40 Q-60,-70 0,-30 L0,40 Q-80,60 -150,30 Z" fill="#fff" stroke={INK} strokeWidth={5} /><path d="M0,-30 Q80,-70 150,-30 Q140,30 70,50 L0,40 Z" fill="#DC241F" stroke={INK} strokeWidth={5} /><path d="M0,-50 L0,60" stroke="#ffd166" strokeWidth={6} strokeDasharray="10 8" /></g>,
  plane: (f) => <g transform={`translate(${Math.sin(f * 0.04) * 30},${Math.cos(f * 0.04) * 10})`}><path d="M-150,0 L130,-10 Q170,0 130,10 Z" fill="#fff" stroke={INK} strokeWidth={6} /><path d="M-20,0 L-80,-80 L-50,-80 L30,0 Z M-20,2 L-80,80 L-50,80 L30,2 Z" fill="#cfe8ff" stroke={INK} strokeWidth={5} /></g>,
  battery: (f) => <g><rect x={-80} y={-120} width={160} height={240} rx={20} fill="#fff" stroke={INK} strokeWidth={7} /><rect x={-30} y={-140} width={60} height={22} rx={6} fill={INK} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-60} y={80 - i * 52} width={120} height={42} rx={8} fill="#7bd389" opacity={(Math.floor(f / 14) % 5) > i ? 1 : 0.25} />)}<text y={10} textAnchor="middle" fontFamily="Lilita" fontSize={60} fill={INK}>Ni</text></g>,
  kpop: (f) => <Lightstick f={f} x={0} y={-20} on={1} />,
  komodo: (f) => <g transform={`scale(1.4) translate(0,${Math.sin(f * 0.1) * 3})`}><path d="M-120,10 Q-60,-30 20,-20 Q60,-30 90,-10 Q110,0 90,10 Q40,30 -20,25 Q-80,30 -150,40 Z" fill="#7d8b5a" stroke={INK} strokeWidth={5} /><circle cx={75} cy={-12} r={4} fill={INK} /><path d={`M100,4 l${20 + Math.sin(f * 0.5) * 8},2 l6,-6 M${120 + Math.sin(f * 0.5) * 8},6 l6,6`} stroke="#e63946" strokeWidth={3} fill="none" />{[-60, -10, 40].map((x) => <path key={x} d={`M${x},20 l-8,20 l14,0`} stroke={INK} strokeWidth={6} fill="none" />)}</g>,
  nutmeg: () => <g>{[[-50, 0], [40, 20], [0, -50]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><ellipse rx={46} ry={38} fill="#8b5a2b" stroke={INK} strokeWidth={5} /><path d="M-30,-10 Q0,-30 30,-10 M-34,8 Q0,-10 34,8" stroke="#c1121f" strokeWidth={6} fill="none" /></g>)}</g>,
  people: (f) => <g>{Array.from({length: 15}, (_, i) => <circle key={i} cx={-140 + (i % 5) * 70} cy={-70 + Math.floor(i / 5) * 70 + Math.sin(f * 0.1 + i) * 4} r={26} fill={i % 2 ? '#e70011' : '#fff'} stroke={INK} strokeWidth={4} />)}</g>,
  coffee: (f) => <g transform="scale(1.4)"><path d="M-60,-50 L60,-50 L48,50 Q0,70 -48,50 Z" fill="#fff" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-50} rx={60} ry={14} fill="#6b3a1e" stroke={INK} strokeWidth={4} /><Steam x={0} y={-60} f={f} /></g>,
  temple: () => <g>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-160 + i * 26} y={60 - i * 34} width={320 - i * 52} height={34} fill="#9c8c74" stroke={INK} strokeWidth={4} />)}<path d="M-20,-110 Q0,-170 20,-110 Z" fill="#9c8c74" stroke={INK} strokeWidth={4} /></g>,
  batik: () => <g><rect x={-150} y={-110} width={300} height={220} rx={10} fill="#5a2d0c" stroke={INK} strokeWidth={6} />{Array.from({length: 12}, (_, i) => <g key={i} transform={`translate(${-110 + (i % 4) * 74},${-70 + Math.floor(i / 4) * 70})`}><circle r={24} fill="none" stroke="#e9c46a" strokeWidth={5} /><path d="M-14,0 Q0,-18 14,0 Q0,18 -14,0" fill="#e76f24" /></g>)}</g>,
  volcano: (f) => <g><path d="M-170,90 L-40,-60 L40,-60 L170,90 Z" fill="#6b4a3a" stroke={INK} strokeWidth={6} />{[0, 1, 2].map((i) => { const p = ((f + i * 30) % 90) / 90; return <circle key={i} cx={Math.sin(i * 2 + f * 0.02) * 20} cy={-80 - p * 120} r={20 + p * 30} fill="#bbb" opacity={0.7 * (1 - p)} />; })}{[0, 1, 2].map((i) => { const p = ((f + i * 20) % 60) / 60; return <circle key={'w' + i} cx={0} cy={-60} r={60 + p * 160} fill="none" stroke="#ffd166" strokeWidth={5} opacity={1 - p} />; })}</g>,
  langs: () => <g>{[['#ff9933', -120, -70], ['#2a9d8f', 110, -80], ['#e63946', -90, 70], ['#7b2cbf', 130, 60]].map(([c, x, y], i) => <g key={i} transform={`translate(${x},${y})`}><rect x={-90} y={-46} width={180} height={92} rx={40} fill={c as string} stroke={INK} strokeWidth={6} /><circle cx={-36} r={9} fill="#fff" /><circle r={9} fill="#fff" /><circle cx={36} r={9} fill="#fff" /></g>)}</g>,
  rendang: (f) => <g><ellipse cx={0} cy={40} rx={170} ry={46} fill="#fff" stroke={INK} strokeWidth={6} />{Array.from({length: 9}, (_, i) => <path key={i} d={`M${-110 + i * 27},${30 - (i % 3) * 14} q14,-24 30,0 q-14,14 -30,0`} fill="#5a2410" stroke={INK} strokeWidth={4} />)}<Steam x={0} y={0} f={f} /></g>,
};
const NumUp: React.FC<{t: string; k: number}> = ({t, k}) => {
  const m = t.match(/([\d.,]+)/); if (!m) return <>{t}</>;
  const raw = m[1]; const v = parseFloat(raw.replace(/,/g, '')); if (!isFinite(v)) return <>{t}</>;
  if (v > 1000 && v < 2100 && !raw.includes(',')) return <>{t}</>;
  const dec = raw.includes('.') ? raw.split('.')[1].length : 0;
  const cur = v * eOut((k - 10) / 50); const s = dec ? cur.toFixed(dec) : Math.round(cur).toLocaleString('en-US');
  return <>{t.replace(raw, s)}</>;
};
const PAPER = '#efe3c8';
export const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p; const icon = ICON[p.icon];
  const z = 1 + 0.04 * eIO(k / Math.max(1, d)); const u = eIO(k / Math.max(1, d));
  return <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 30}, (_, i) => <circle key={i} cx={hash(i * 13) * W} cy={hash(i * 7) * H} r={40 + hash(i) * 120} fill="#e6d6b4" opacity={0.3} />)}{Array.from({length: 15}, (_, i) => <line key={'l' + i} x1={0} y1={i * 80 + (f * 0.2) % 80} x2={W} y2={i * 80 + (f * 0.2) % 80} stroke="#d9c79f" strokeWidth={2} />)}</svg>
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 45%'}}>
      <div style={{position: 'absolute', left: 90, top: 120, width: 820, height: 600, background: '#fff', padding: 18, border: `7px solid ${INK}`, boxShadow: `0 14px 0 ${INK}`, transform: `rotate(-2.5deg) scale(${back(k / 18)})`}}>
        <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden', border: `4px solid ${INK}`}}>
          <Img src={staticFile(`bg/${p.img}.jpg`)} style={{position: 'absolute', width: 1100, height: 619, left: lerp(-40, -180, u), top: lerp(-20, -40, u), objectFit: 'cover'}} />
        </div>
        {icon && <div style={{position: 'absolute', right: -70, bottom: -80, width: 300, height: 300, borderRadius: 150, background: '#fff8e8', border: `7px solid ${INK}`, boxShadow: `0 10px 0 ${INK}`, transform: `scale(${back((k - 16) / 16)}) rotate(${Math.sin(f * 0.03) * 4}deg)`, overflow: 'hidden'}}><svg width={300} height={300}><g transform="translate(150,150) scale(0.8)">{icon(f)}</g></svg></div>}
        <div style={{position: 'absolute', left: -20, top: -34, width: 180, height: 44, background: 'rgba(255,230,150,.85)', transform: 'rotate(-8deg)'}} />
      </div>
      <div style={{position: 'absolute', left: 1010, top: 210, width: 860, transform: `translateX(${(1 - eOut((k - 8) / 20)) * 300}px)`, opacity: eOut((k - 8) / 14)}}>
        <div style={{display: 'inline-block', padding: '8px 22px', borderRadius: 14, background: '#2a9d5c', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 42, color: '#fff', letterSpacing: 2, transform: `rotate(-3deg) scale(${back((k - 14) / 12)})`}}>✔ REAL FACT</div>
        <div style={{marginTop: 26, fontFamily: 'Lilita', fontSize: p.big.length > 9 ? 104 : 140, lineHeight: 1.0, color: '#c1121f', WebkitTextStroke: `5px ${INK}`, textShadow: `0 9px 0 ${INK}`, transform: `scale(${back((k - 20) / 16)})`, transformOrigin: 'left center', whiteSpace: 'nowrap'}}><NumUp t={p.big} k={k} /></div>
        <div style={{marginTop: 26, fontFamily: 'Lilita', fontSize: 52, lineHeight: 1.12, color: '#3b2414'}}>{p.label}</div>
      </div>
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 64, background: 'rgba(59,47,36,.94)', transform: `translateY(${(1 - eOut(k / 18)) * 80}px)`, display: 'flex', alignItems: 'center', padding: '0 40px'}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 22, color: '#cdbb93'}}>SOURCE: {p.src}</div></div>
    <AbsoluteFill style={{boxShadow: 'inset 0 0 200px rgba(90,60,20,.35)'}} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- emergency world meeting
const SEATS: [string, number, number, number][] = [['MY', 300, 900, 92], ['SG', 520, 930, 80], ['PH', 760, 950, 86], ['TL', 1160, 950, 80], ['AU', 1400, 930, 96], ['IN', 1630, 900, 92],
  ['CN', 380, 690, 74], ['JP', 590, 700, 70], ['KR', 790, 710, 70], ['NL', 1130, 710, 70], ['SA', 1330, 700, 72], ['BR', 1540, 690, 74], ['NG', 1720, 640, 66]];
const LIST: [string, string][] = [['Borobudur!', 'BOROBUDUR'], ['Batik!', 'BATIK'], ['Krakatoa!', 'KRAKATOA'], ['seven hundred languages', '700 LANGUAGES'], ['Nickel!', 'NICKEL'], ['My palm oil!', 'PALM OIL'], ['K-pop fans!', 'K-POP FANS'], ['Bali, mate!', 'BALI'], ['nasi goreng!', 'NASI GORENG']];
const listItems = (f: number) => { const out: string[] = []; for (const l of LINES) { if (l.start > f) break; if (sceneAt(l.start).type !== 'meeting') continue; for (const [key, v] of LIST) if (l.text.includes(key) && !out.includes(v)) out.push(v); } return out; };
const mPos = (c: string): [number, number, number] => { if (c === 'US') return [960, 520, 110]; const q = SEATS.find((x) => x[0] === c); return q ? [q[1], q[2], q[3]] : [960, 700, 80]; };
const mCam = (c: string | null, chain: boolean) => { if (!c) return {z: 1.02, x: 0, y: 0}; const [x, y] = mPos(c); const z = chain ? 1.3 : 1.18; return {z, x: (W / 2 - x) * (z - 1) * 1.6, y: (H * 0.55 - y) * (z - 1) * 1.2}; };
export const Meeting: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const l = curL(s, f); const chain = !!s.p.chain;
  const prev = SCENES[s.i - 1]; const fresh = !prev || prev.type !== 'meeting';
  const ls = linesIn(s); let pc = mCam(null, chain), cc = pc, t0 = s.start;
  for (const x of ls) { if (x.start - 6 > f) break; pc = cc; cc = mCam(x.spk !== 'N' && x.spk !== 'ALL' ? x.spk : null, chain); t0 = x.start - 6; }
  const u = eIO((f - t0) / (chain ? 14 : 30));
  const cam = {z: lerp(pc.z, cc.z, u), x: lerp(pc.x, cc.x, u), y: lerp(pc.y, cc.y, u)};
  const items = listItems(f); const gav = actOn(s, f, 'gavel');
  const allAngry = !!(l && l.spk === 'ALL');
  const scr = (x: number, y: number) => [(x - W / 2) * cam.z + W / 2 + cam.x, (y - H * 0.55) * cam.z + H * 0.55 + cam.y];
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1b1430'}}>
    <AbsoluteFill style={{transform: `translate(${cam.x}px,${cam.y}px) scale(${cam.z})`, transformOrigin: '50% 55%'}}>
      <Img src={staticFile('bg/reception.jpg')} style={{width: W, height: H, objectFit: 'cover', filter: 'brightness(.8) saturate(.85)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,30,70,.35), rgba(20,30,70,.1))'}} />
      <div style={{position: 'absolute', left: 560, top: 40, width: 800, padding: '14px 0', textAlign: 'center', background: '#1d3c78', border: `6px solid ${INK}`, borderRadius: 16, fontFamily: 'Lilita', fontSize: 52, color: '#ffd166', letterSpacing: 3, transform: `rotate(${Math.sin(f * 0.03) * 1.2}deg)`}}>EMERGENCY WORLD MEETING</div>
      <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><rect x={860} y={600} width={200} height={260} rx={14} fill="#8a5a2b" stroke={INK} strokeWidth={7} /><circle cx={960} cy={680} r={50} fill="#cfe8ff" stroke={INK} strokeWidth={6} /><path d="M930,680 a30,30 0 1 0 60,0 a30,30 0 1 0 -60,0 M960,650 L960,710 M930,680 L990,680" stroke="#1d3c78" strokeWidth={4} fill="none" /></svg>
      <Char a={{c: 'US', x: 960, y: 520, r: 110, e: exprOf('US', f, s, 'angry'), look: 0}} f={f} ex={{lively: l && l.spk === 'US' ? 0.5 : 0.15}} />
      {gav >= 0 && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><g transform={`translate(1090,520) rotate(${-40 + Math.abs(Math.sin(gav * 0.25)) * 60})`}><rect x={-8} y={-10} width={16} height={110} rx={6} fill="#5a3d2b" stroke={INK} strokeWidth={4} /><rect x={-40} y={-40} width={80} height={36} rx={10} fill="#8a5a2b" stroke={INK} strokeWidth={5} /></g></svg>}
      {SEATS.map(([c, x, y, r], i) => { const me = !!(l && (l.spk === c || (allAngry && TL.allv.includes(c)))); const ent = fresh ? eOut((k - i * 4) / 22) : 1; const hop = me && l ? Math.abs(Math.sin((f - l.start) * 0.18)) * 26 : 0;
        const e: Expr = allAngry ? (c === 'MY' ? 'scared' : 'angry') : me ? exprOf(c, f, s, 'shock') : c === 'MY' && items.length > 6 ? 'smug' : (['sad', 'normal', 'cry'] as Expr[])[i % 3];
        return <Char key={c} a={{c, x, y: y + (1 - ent) * 300 - hop, r: r * (me ? 1.12 : 1), e, look: x < 960 ? 1 : -1, lookY: -0.1}} f={f + i * 9} ex={{lively: me ? 0.7 : 0.15}} />; })}
      <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><path d="M80,1080 Q960,880 1840,1080" fill="#5a3d2b" stroke={INK} strokeWidth={8} /></svg>
    </AbsoluteFill>
    {items.length > 0 && <div style={{position: 'absolute', right: 34, top: 150, width: 380, padding: '16px 20px', background: '#fffdf2', border: `6px solid ${INK}`, borderRadius: 16, boxShadow: `0 10px 0 ${INK}`, transform: 'rotate(2deg)'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 34, color: '#c1121f', marginBottom: 6}}>WHAT WE LOSE:</div>
      {items.map((t) => <div key={t} style={{fontFamily: 'Lilita', fontSize: 30, color: INK, lineHeight: 1.25}}>✖ {t}</div>)}
    </div>}
    {allAngry && <Pop x={W / 2} y={300} t="MALAYSIA!!" k={f - l!.start} size={150} c="#ff4d4d" />}
    {l && l.spk !== 'N' && l.spk !== 'ALL' && (() => { const [x, y, r] = mPos(l.spk); const [sx, sy] = scr(x, y); return <Bubble l={l} f={f} x={sx} y={sy - r * cam.z - 20} />; })()}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- tribute at sunset
const MOURN: [string, number, number, number][] = [['KR', 230, 720, 74], ['NL', 440, 740, 74], ['IN', 640, 760, 70], ['MY', 1280, 780, 84], ['TL', 1480, 740, 74], ['BR', 1690, 720, 74], ['SG', 300, 900, 96], ['AU', 520, 960, 104], ['PH', 1400, 960, 100], ['US', 1620, 900, 96], ['CN', 110, 940, 84], ['JP', 1820, 940, 80]];
export const Funeral: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start; const l = curL(s, f);
  const pos = (c: string) => MOURN.find((m) => m[0] === c);
  const tc = (c: string | null) => { const q = c ? pos(c) : null; return q ? {z: 1.16, x: (W / 2 - q[1]) * 0.25} : {z: 1.04, x: 0}; };
  let pc = tc(null), cc = pc, t0 = s.start; for (const x of linesIn(s)) { if (x.start - 8 > f) break; pc = cc; cc = tc(x.spk); t0 = x.start - 8; }
  const uu = eIO((f - t0) / 36);
  const cam = {z: lerp(pc.z, cc.z, uu) + 0.03 * eIO(k / Math.max(1, d)), x: lerp(pc.x, cc.x, uu) + Math.sin(k * 0.004) * 30};
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1b1430'}}>
    <AbsoluteFill style={{transform: `translateX(${cam.x}px) scale(${cam.z})`, transformOrigin: '50% 60%'}}>
      <Img src={staticFile('bg/bali_beach_sunset.jpg')} style={{width: W, height: H, objectFit: 'cover', filter: 'saturate(.9)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,150,80,.12), rgba(60,20,60,.35))'}} />
      <Birds f={f} y={160} />
      <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><path d="M880,560 L820,960 M1040,560 L1100,960 M960,560 L960,960" stroke="#5a3d2b" strokeWidth={14} strokeLinecap="round" /></svg>
      <div style={{position: 'absolute', left: 800, top: 270, width: 320, height: 330, background: '#fff8e8', border: '10px solid #c9a227', outline: `5px solid ${INK}`, borderRadius: 12, overflow: 'hidden', transform: `rotate(${Math.sin(f * 0.02) * 1}deg)`}}>
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle, #fff3c4, #f0c987)'}} />
        <div style={{position: 'absolute', left: 150 - 95 * 2.2, top: 140 - 95 * 2.2}}><Ball c="ID" r={95} e="laugh" t={f} look={0} /></div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 50, background: '#1b1430', color: '#ffd166', fontFamily: 'Lilita', fontSize: 30, textAlign: 'center', lineHeight: '50px'}}>INDONESIA</div>
      </div>
      <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
        {Array.from({length: 14}, (_, i) => { const x = 700 + i * 38; return <g key={i} transform={`translate(${x},${640 + (i % 2) * 10})`}><path d="M0,0 L0,-40" stroke="#2a9d5c" strokeWidth={5} /><circle cy={-46} r={16} fill={['#ff7ab6', '#ffd166', '#fff', '#e63946'][i % 4]} stroke={INK} strokeWidth={3} /></g>; })}
        {Array.from({length: 9}, (_, i) => { const x = 700 + i * 65, fl = 1 + Math.sin(f * 0.5 + i * 2) * 0.15; return <g key={'c' + i} transform={`translate(${x},1010)`}><rect x={-10} y={-50} width={20} height={50} fill="#fff8e8" stroke={INK} strokeWidth={3} /><ellipse cy={-64} rx={18} ry={24} fill="#ffd166" opacity={0.35} /><path d={`M0,-52 q-7,-10 0,${-22 * fl} q7,10 0,${22 * fl} Z`} fill="#ffb347" stroke="#ff7b00" strokeWidth={2} /></g>; })}
      </svg>
      {MOURN.map(([c, x, y, r], i) => { const me = !!(l && l.spk === c); const ent = eOut((k - i * 5) / 24);
        return <Char key={c} a={{c, x: x + (me ? (x < 960 ? 40 : -40) * eOut((f - l!.start) / 20) : 0), y: y + (1 - ent) * 400, r: r * (me ? 1.1 : 1), e: me ? exprOf(c, f, s, 'cry') : (i % 3 === 0 ? 'cry' : 'sad'), look: x < 960 ? 1 : -1, lookY: -0.2}} f={f + i * 7} ex={{lively: me ? 0.5 : 0.08}} />; })}
    </AbsoluteFill>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 22}, (_, i) => { const p = ((f * (0.6 + hash(i) * 0.6) + i * 90) % 1300) / 1300; const x = hash(i * 3) * W + Math.sin(f * 0.03 + i) * 60; const y = -40 + p * (H + 80); return <ellipse key={i} cx={x} cy={y} rx={9} ry={5} fill={['#ff9ec7', '#fff', '#ffd166'][i % 3]} opacity={0.8} transform={`rotate(${f * 2 + i * 30} ${x} ${y})`} />; })}</svg>
    <Motes f={f} n={18} col="#ffd9a0" />
    <div style={{position: 'absolute', left: 36, top: 34, padding: '8px 22px', borderRadius: 16, background: 'rgba(20,14,40,.82)', border: '4px solid #ffd166', fontFamily: 'Lilita', fontSize: 34, color: '#fff', letterSpacing: 1.5}}>🕯 GOODBYE, INDONESIA</div>
    {l && l.spk !== 'N' && pos(l.spk) && (() => { const [, x, y, r] = pos(l.spk)!; const sx = (x - W / 2) * cam.z + W / 2 + cam.x, sy = (y - H * 0.6) * cam.z + H * 0.6; return <Bubble l={l} f={f} x={sx} y={sy - r * cam.z - 20} />; })()}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- title + question
export const TitleCard: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(circle at 70% 50%, #2b4f8f, #0b1430)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 16}, (_, i) => { const a = i * 0.39 + f * 0.01; return <path key={i} d={`M1350,540 L${1350 + Math.cos(a) * 1600},${540 + Math.sin(a) * 1600} L${1350 + Math.cos(a + 0.15) * 1600},${540 + Math.sin(a + 0.15) * 1600} Z`} fill="#fff" opacity={0.05} />; })}</svg>
    <div style={{position: 'absolute', left: 1350 - 200, top: 300 - Math.sin(f * 0.06) * 20, width: 400, height: 460, opacity: 0.88}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={400} height={460}><ellipse cx={200} cy={45} rx={95} ry={22} fill="none" stroke="#ffd166" strokeWidth={12} /></svg><div style={{position: 'absolute', left: 200 - 160 * 2.2, top: 250 - 160 * 2.2}}><Ball c="ID" r={160} e="calm" t={f} /></div>
    </div>
    <div style={{position: 'absolute', left: 90, top: 260, fontFamily: 'Lilita', lineHeight: 1.0}}>
      <div style={{fontSize: 120, color: '#fff', WebkitTextStroke: `6px ${INK}`, textShadow: `0 10px 0 ${INK}`, transform: `scale(${back(k / 12)})`, transformOrigin: 'left center'}}>WHAT IF</div>
      <div style={{fontSize: 150, color: '#fff', WebkitTextStroke: `7px ${INK}`, textShadow: `0 10px 0 ${INK}`, transform: `scale(${back((k - 6) / 12)})`, transformOrigin: 'left center'}}>INDONESIA</div>
      <div style={{fontSize: 190, color: '#ffb020', WebkitTextStroke: `8px ${INK}`, textShadow: `0 12px 0 ${INK}`, transform: `scale(${back((k - 14) / 12)}) rotate(-4deg)`, transformOrigin: 'left center'}}>DIED?!</div>
    </div>
  </AbsoluteFill>;
};
export const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg, #e70011 0%, #e70011 50%, #ffffff 50%, #ffffff 100%)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', opacity: eOut(k / 8), transform: `scale(${0.9 + 0.1 * eOut(k / 14)})`, fontFamily: 'Lilita', fontSize: 110, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: `5px ${INK}`, textShadow: `0 9px 0 ${INK}`}} dangerouslySetInnerHTML={{__html: TL.question}} />
    {['MY', 'ID', 'AU'].map((c, i) => <Char key={c} a={{c, x: 560 + i * 400, y: 870 + (1 - eOut((k - i * 4) / 18)) * 300, r: c === 'ID' ? 170 : 130, e: c === 'ID' ? 'laugh' : 'happy', look: i === 1 ? 0 : i === 0 ? 1 : -1}} f={f + i * 9} ex={{lively: 1}} />)}
  </AbsoluteFill>;
};
