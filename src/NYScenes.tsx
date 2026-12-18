// New Year India & Indonesia: scene builders
import React from 'react';
import {Img, staticFile} from 'remotion';
import {Char, LINES, SCENES, byId, clamp, eOut, eIO, eSine, back, lerp, hash, jump, travel, camKeys, Cam, W, H, INK, Expr, Line, sceneLines, lastOpt,
  Burst, Stamp, Confetti, Fireworks, Toast, FlagDot, NAME, CITY, mapPaths, mapProj, lonX, midLon, clockAt, fmt, CC, ISO, FLAGCOL, BOOM, FACTS, talking, optLine} from './NYCore';
import {Flag} from './NYChars';

export type P = {x: number; y: number; r: number};
export type Built = {cam: Cam; plate?: string; filter?: string; acts: Record<string, P>; world: React.ReactNode; screen?: React.ReactNode; noBubble?: boolean; shake?: number; bubScale?: number};
const GY: Record<string, number> = {india_home: 905, indo_home: 915, jakarta_fw: 905, bali_beach: 915, goa_beach: 925, mumbai_marine: 925};
// expression memory: last expr a character set on its own line in this scene; listeners react softly
export const exprOf = (c: string, f: number, s: any, dflt: Expr = 'normal'): Expr => {
  let e: Expr = dflt;
  for (const l of sceneLines(s)) { if (l.start > f) break; if ((l.spk === c || (l.spk === 'BOTH' && (c === 'IN' || c === 'ID'))) && l.o.expr) e = l.o.expr; }
  if (talking(c, f) && e === 'normal') e = 'happy';
  return e;
};
const opt = (s: any, key: string) => sceneLines(s).find((l) => l.o[key] !== undefined);
const Label: React.FC<{text: string; k: number}> = ({text, k}) => k < 0 ? null : <div style={{position: 'absolute', left: 60, top: 190, transform: `rotate(-3deg) scale(${back(k / 14)})`, padding: '6px 22px', background: '#fffdf3', border: `5px solid ${INK}`, borderRadius: 10, fontFamily: 'Lilita', fontSize: 46, color: '#c1121f', boxShadow: '0 7px 0 rgba(0,0,0,.3)'}}>{text}</div>;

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
const Trumpet: React.FC<{x: number; y: number; k: number; dir: number; sad?: boolean; f: number}> = ({x, y, k, dir, sad, f}) => {
  if (k < 0 || k > 150) return null; const o = clamp(k / 8) * clamp((150 - k) / 12); const wob = sad ? Math.sin(f * 0.1) * 4 - 14 : Math.sin(f * 0.6) * 3;
  return <svg style={{position: 'absolute', left: x, top: y - 40, overflow: 'visible', opacity: o, transform: `scaleX(${dir}) rotate(${wob}deg)`, transformOrigin: '0 40px'}} width={10} height={80}>
    <path d="M0,34 L150,4 L150,76 Z" fill="#ffd166" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[30, 70, 110].map((xx) => <path key={xx} d={`M${xx},${34 - xx * 0.2} L${xx},${46 + xx * 0.2}`} stroke="#e63946" strokeWidth={8} />)}
    <rect x={-10} y={32} width={14} height={16} rx={3} fill="#e63946" stroke={INK} strokeWidth={4} />
    {!sad && [0, 1, 2].map((i) => <path key={i} d={`M${165 + i * 16},${20 + i * 2} q10,20 0,40`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.5 + 0.5 * Math.sin(f * 0.4 + i)} />)}
  </svg>;
};
const Diyas: React.FC<{f: number; k: number; y: number}> = ({f, k, y}) => <>{Array.from({length: 9}, (_, i) => {
  const kk = k - i * 6; if (kk < 0) return null; const x = 260 + i * 175; const fl = 1 + Math.sin(f * 0.4 + i * 2) * 0.12;
  return <svg key={i} style={{position: 'absolute', left: x - 40, top: y - 70, overflow: 'visible', transform: `scale(${back(kk / 10)})`}} width={80} height={80}>
    <ellipse cx={40} cy={56} rx={34} ry={14} fill="#c2410c" stroke={INK} strokeWidth={4} /><path d="M8,52 Q40,82 72,52" fill="#ea580c" stroke={INK} strokeWidth={4} />
    <ellipse cx={40} cy={40 - 10 * fl} rx={9} ry={18 * fl} fill="#ffd166" /><ellipse cx={40} cy={44 - 6 * fl} rx={5} ry={9 * fl} fill="#fff7d6" />
    <circle cx={40} cy={36} r={40} fill="#ffd166" opacity={0.12} />
  </svg>;
})}</>;
const Lights: React.FC<{f: number; k: number; y: number}> = ({f, k, y}) => k < 0 ? null : <svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>
  <path d={`M60,${y} Q480,${y + 70} 960,${y} T1860,${y}`} stroke="#3b2a1a" strokeWidth={3} fill="none" opacity={clamp(k / 10)} />
  {Array.from({length: 24}, (_, i) => { const u = i / 23; if (u > k / 40) return null; const x = 60 + u * 1800; const yy = y + Math.sin(u * Math.PI * 2) * 35 + 30; const c = ['#ff9933', '#ffffff', '#138808', '#e70011'][i % 4]; return <circle key={i} cx={x} cy={yy} r={9} fill={c} stroke={INK} strokeWidth={2} opacity={0.7 + 0.3 * Math.sin(f * 0.2 + i)} />; })}
</svg>;
const Zzz: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => k < 0 || k > 200 ? null : <>{[0, 1, 2].map((i) => { const u = ((k + i * 30) % 90) / 90; return <div key={i} style={{position: 'absolute', left: x + u * 70 + i * 6, top: y - u * 110, opacity: Math.sin(u * Math.PI), fontFamily: 'Lilita', fontSize: 34 + i * 8, color: '#cfe0ff', WebkitTextStroke: `2px ${INK}`}}>Z</div>; })}</>;
const Sparkle: React.FC<{x: number; y: number; k: number; col?: string}> = ({x, y, k, col = '#ffd166'}) => {
  if (k < 0 || k > 36) return null; const u = k / 36;
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>{Array.from({length: 8}, (_, i) => { const a = (i / 8) * Math.PI * 2; const d = eOut(u) * 90; const cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d; const r = 11 * (1 - u); return <path key={i} d={`M${cx},${cy - r} L${cx + r * 0.3},${cy - r * 0.3} L${cx + r},${cy} L${cx + r * 0.3},${cy + r * 0.3} L${cx},${cy + r} L${cx - r * 0.3},${cy + r * 0.3} L${cx - r},${cy} L${cx - r * 0.3},${cy - r * 0.3} Z`} fill={col} stroke={INK} strokeWidth={1.5} />; })}</svg>;
};
const Plane: React.FC<{x: number; y: number; rot: number; s: number}> = ({x, y, rot, s}) => <svg style={{position: 'absolute', left: x - 60 * s, top: y - 40 * s, overflow: 'visible', transform: `rotate(${rot}deg)`, transformOrigin: `${60 * s}px ${40 * s}px`}} width={120 * s} height={80 * s} viewBox="0 0 120 80">
  <path d="M10,40 Q10,30 30,30 L95,30 Q115,32 115,40 Q115,48 95,50 L30,50 Q10,50 10,40 Z" fill="#fff" stroke={INK} strokeWidth={4} /><path d="M55,30 L40,4 L55,4 L75,30 Z M55,50 L40,76 L55,76 L75,50 Z M14,36 L6,18 L18,18 L28,32 Z" fill="#ff9933" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  {[60, 72, 84].map((xx) => <circle key={xx} cx={xx} cy={40} r={4} fill="#4fc3ff" stroke={INK} strokeWidth={2} />)}
</svg>;

// ================================================================== ROOM (generic stage on a plate)
export const buildRoom = (s: any, f: number): Built => {
  const k = f - s.start; const gy = GY[s.p.plate] || 910; const R = 104;
  const cast: string[] = s.p.cast; const xs = cast.length === 1 ? [960] : [760, 1160];
  const acts: Record<string, P> = {}; const items: React.ReactNode[] = []; const scr: React.ReactNode[] = [];
  const ls = sceneLines(s); const dark = ls.find((l) => l.o.dark);
  cast.forEach((c, i) => {
    let x = xs[i]; let y = gy; const ex: any = {acc: f >= BOOM.ID ? ['partyhat'] : []};
    // entrance at scene start (soft slide from the side) unless postcard cut
    if (!s.p.cut && k < 80 && !(s.p.meet && c === 'IN')) { const tr = travel(c, k, 0, i === 0 ? x - 260 : x + 260, y, x, y, 1.1); x = tr.x; ex.lift = tr.lift; ex.sx = tr.sx; ex.sy = tr.sy; ex.rot = tr.rot; }
    if (s.p.meet && c === 'IN') { const el = opt(s, 'enter'); const t0 = el ? el.start - 50 : 1e9; const tr = travel('IN', f, t0, 2150, y, x, y); x = tr.x; ex.lift = tr.lift; ex.sx = tr.sx; ex.sy = tr.sy; ex.rot = tr.rot; }
    for (const l of ls) {
      if (!(l.spk === c || l.spk === 'BOTH')) continue; const kk = f - l.start;
      if (l.o.hop && kk >= 0 && kk < 70) { const j = jump((kk - 8) / 32, 80); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
      if (l.o.dance && kk >= 0 && kk < l.end - l.start + 40) { const ph = (kk % 36) / 36; const j = jump(ph, 46); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; ex.rot = Math.sin(kk * 0.17) * 12; }
    }
    const hug = ls.find((l) => l.o.hug && f >= l.start && f < l.start + 110);
    if (hug && cast.length === 2) { const u = Math.sin(clamp((f - hug.start) / 110) * Math.PI); ex.dx = (i === 0 ? 1 : -1) * 150 * eIO(Math.min(1, u * 1.6)); ex.sx = (ex.sx || 1) * (1 - 0.06 * u); ex.sy = (ex.sy || 1) * (1 + 0.05 * u); }
    const other = cast.length === 2 ? xs[1 - i] : 960;
    const e = exprOf(c, f, s, dark && f >= dark.start ? 'calm' : 'normal');
    items.push(<Char key={c} a={{c, x, y: y - R * 0.98, r: R, e, look: cast.length === 2 ? Math.sign(other - x) : 0}} f={f} ex={ex} />);
    acts[c] = {x: x + (ex.dx || 0), y: y - R * 0.98 + (ex.dy || 0), r: R};
  });
  // event props
  for (const l of ls) {
    const kk = f - l.start; const who = acts[l.spk] || acts[cast[0]];
    if (l.o.buzz) scr.push(<Phone key={'ph' + l.id} x={1500} y={620} f={f} k={kk} />);
    if (l.o.msgs) l.o.msgs.split(',').forEach((c: string, i: number) => scr.push(<Toast key={l.id + c} f={f} t0={l.start + i * Math.round((l.end - l.start) / 3.2)} c={c} i={i} txt={{JP: 'Temple bells tonight. Sorry!', BR: 'Beach party at home!', ES: 'Grapes with my family!', AU: "Sorry, mate. Home fireworks!", PH: 'Family night, sorry!', MX: 'Next year, amigo!'}[c] || 'Sorry!'} />));
    if (l.o.zero) scr.push(<Stamp key={'z' + l.id} x={960} y={330} k={f - l.end + 30} text="0 GUESTS" size={80} />);
    if (l.o.trumpet && who) items.push(<Trumpet key={'tr' + l.id} x={who.x + 70} y={who.y + 20} k={kk} dir={1} f={f} />);
    if (l.o.trumpet && who) scr.push(<Burst key={'tb' + l.id} x={1350} y={330} k={kk - 20} text="TOOOT!" size={80} />);
    if (l.o.trumpet_sad && who) items.push(<Trumpet key={'ts' + l.id} x={who.x + 70} y={who.y + 30} k={kk - 30} dir={1} sad f={f} />);
    if (l.o.bell) scr.push(<Burst key={'b' + l.id} x={1500} y={420} k={kk + 4} text="DING DONG!" size={76} rot={6} />);
    if (l.o.ring) { scr.push(<Phone key={'r' + l.id} x={acts.ID ? acts.ID.x - 170 : 600} y={600} f={f} k={kk} ring />); scr.push(<Burst key={'rb' + l.id} x={560} y={330} k={kk - 10} text="RING RING!" size={64} col="#06d6a0" />); }
    if (l.o.guests2) scr.push(<Burst key={'g2' + l.id} x={960} y={300} k={kk - 30} text="2 GUESTS!" size={84} col="#06d6a0" />);
    if (l.o.fw) items.push(<Fireworks key="fw" t={f - l.start} n={7} area={[150, 60, 1770, 420]} seed={3} />);
    if (l.o.plane) { scr.push(<div key="pl" style={{position: 'absolute', left: lerp(-200, 2100, clamp(kk / 140)), top: 250}}><Plane x={0} y={0} rot={-4} s={1.4} /></div>); scr.push(<Stamp key="plc" x={960} y={300} k={kk - 40} text="AIRPORT CLOSED 24H" size={54} />); }
    if (l.o.nyepi) scr.push(<Burst key="shh" x={1400} y={300} k={kk - 60} text="SHHH..." size={70} col="#cfe0ff" />);
    if (l.o.dance) scr.push(<Burst key="dj" x={1400} y={280} k={kk} text="DANCE!" size={70} col="#ff4d6d" />);
  }
  if (s.p.cut) scr.push(<Label key="lab" text={s.p.city === 'GOA' ? 'GOA, INDIA' : s.p.city === 'MUMBAI' ? 'MUMBAI, INDIA' : 'BALI, INDONESIA'} k={k - 6} />);
  // camera: wide, then a slow push; gentle drift toward the current speaker (long eased moves, no per-line jumps)
  const mid = cast.length === 1 ? 960 : 960; const keys: [number, Cam, number?][] = [[s.start, {x: 960, y: 540, z: 1.0}], [s.start + 40, {x: mid, y: gy - 300, z: 1.1}, 260]];
  let lastSpk = '';
  for (const l of ls) { const c = l.spk === 'BOTH' || l.spk === 'N' ? '' : l.spk; if (c && c !== lastSpk && acts[c]) { keys.push([l.start - 6, {x: lerp(960, acts[c].x, 0.32), y: gy - 310, z: 1.16}, 130]); lastSpk = c; } }
  if (dark) keys.push([dark.start, {x: 960, y: gy - 340, z: 1.08}, 160]);
  const cam = camKeys(f, keys);
  const darkU = dark ? clamp((f - dark.start) / 90) * (1 - clamp((f - (ls.find((l) => l.o.plane)?.start || 1e9) - 30) / 60)) : 0;
  const dim = s.p.dim ? s.p.dim : 0;
  const filter = `brightness(${(1 - dim) * (1 - darkU * 0.72)}) saturate(${1 - darkU * 0.6})`;
  return {cam, plate: s.p.plate, filter, acts, world: <>{items}</>, screen: <>{darkU > 0 && <svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>{Array.from({length: 60}, (_, i) => <circle key={i} cx={hash(i) * W} cy={hash(i + 9) * 520} r={1.5 + hash(i + 3) * 2} fill="#fff" opacity={darkU * (0.5 + 0.5 * Math.sin(f * 0.05 + i))} />)}</svg>}{scr}</>};
};

// ================================================================== STATUS (split screen, both alone, then the idea)
export const buildStatus = (s: any, f: number): Built => {
  const k = f - s.start; const ls = sceneLines(s);
  const panel = (c: string, plate: string, side: number) => {
    const x0 = side < 0 ? 0 : 960; const e = exprOf(c, f, s, 'sad');
    const ex: any = {};
    for (const l of ls) if ((l.spk === c) && l.o.hop) { const kk = f - l.start; if (kk >= 0 && kk < 70) { const j = jump((kk - 8) / 32, 70); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; } }
    return <div key={c} style={{position: 'absolute', left: x0, top: 0, width: 960, height: H, overflow: 'hidden'}}>
      <Img src={staticFile(`bg/${plate}.jpg`)} style={{position: 'absolute', left: side < 0 ? -380 : -560, top: -60, width: 1920 * 1.1, height: 1080 * 1.1, filter: 'brightness(0.82)'}} />
      <Char a={{c, x: 480, y: 780, r: 118, e, look: -side}} f={f} ex={ex} />
      <div style={{position: 'absolute', left: 40, bottom: 40, padding: '4px 14px', background: '#fff', border: `4px solid ${INK}`, borderRadius: 8, fontFamily: 'Lilita', fontSize: 30, color: INK, display: 'flex', alignItems: 'center', gap: 10}}><FlagDot c={c} s={34} />{c === 'IN' ? 'MUMBAI' : 'JAKARTA'}</div>
    </div>;
  };
  const post = (c: string, x: number, t0: number) => { const kk = f - t0; if (kk < 0) return null; const u = back(kk / 14); const shrink = clamp((f - byId('IN_04').start) / 40);
    return <div key={'p' + c} style={{position: 'absolute', left: x - 230, top: lerp(150, 70, shrink), width: 460, transform: `scale(${u * lerp(1, 0.7, shrink)}) rotate(${c === 'IN' ? -3 : 3}deg)`, background: '#fff', border: `5px solid ${INK}`, borderRadius: 20, padding: '14px 18px', boxShadow: '0 8px 0 rgba(0,0,0,.3)'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12}}><FlagDot c={c} s={52} /><div><div style={{fontFamily: 'Lilita', fontSize: 24, color: INK}}>{NAME[c]}</div><div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 17, color: '#7a7590'}}>posted · 31 DEC</div></div></div>
      <div style={{fontFamily: 'Lilita', fontSize: 40, color: '#c1121f', marginTop: 8}}>PARTY CANCELLED :(</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 20, color: '#3a3550'}}>Everyone is busy. Again.</div>
    </div>; };
  const n5 = byId('N_05').start; const idea = byId('IN_05').start; const yes = byId('ID_05').start;
  const glow = clamp((f - idea) / 40);
  // zig-zag divider that turns into a heart-ish lightning when they connect
  const zz = Array.from({length: 13}, (_, i) => `${960 + (i % 2 ? 18 : -18) * (1 - glow)},${i * 90}`).join(' ');
  const scr = <>
    {panel('IN', 'india_home', -1)}{panel('ID', 'indo_home', 1)}
    <svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}><polyline points={zz} stroke={INK} strokeWidth={16} fill="none" /><polyline points={zz} stroke={glow > 0 ? '#ffd166' : '#fff'} strokeWidth={8} fill="none" /></svg>
    {post('IN', 480, n5 + 20)}{post('ID', 1440, n5 + 20)}
    <Burst x={960} y={520} k={f - n5 - 120} text="SAME SECOND!" size={64} col="#ff8a00" life={70} />
    <Burst x={960} y={420} k={f - yes} text="DEAL!" size={96} col="#06d6a0" />
  </>;
  // cam is identity (screen-space composition)
  const acts: Record<string, P> = {IN: {x: 480, y: 670, r: 118}, ID: {x: 1440, y: 670, r: 118}};
  return {cam: {x: 960, y: 540, z: 1}, acts, world: null, screen: scr, plate: undefined};
};

// ================================================================== MAP (flight + time zones)
const MW = 1920, MH = 1080;
export const buildMap = (s: any, f: number): Built => {
  const k = f - s.start; const pr = mapProj(MW, MH); const P = mapPaths(MW, MH);
  const pt = (c: string) => { const p = pr(CC[c]) as [number, number]; return {x: p[0], y: p[1]}; };
  const mum = pt('IN'), jak = pt('ID');
  const n6 = byId('N_06').start, n7 = byId('N_07').start, n8 = byId('N_08').start, n9 = byId('N_09').start, n10 = byId('N_10').start;
  // flight progress
  const fu = eIO(clamp((k - 20) / 230));
  const cx = lerp(mum.x, jak.x, fu), cyy = lerp(mum.y, jak.y, fu) - Math.sin(fu * Math.PI) * 70;
  // midnight sweep demo during N_07
  const sweep = clamp((f - n7) / 170); const lon = f < n7 ? midLon(clockAt(f)) : f < n8 ? lerp(229, -128, eIO(sweep)) : midLon(clockAt(f));
  const lx = lonX(lon, MW);
  const mid = {x: (mum.x + jak.x) / 2, y: (mum.y + jak.y) / 2};
  const cam = camKeys(f, [[s.start, {x: mid.x, y: mid.y, z: 2.6}], [n6 + 20, {x: 960, y: 540, z: 1.0}, 150], [n8 - 10, {x: mum.x + 20, y: mum.y + 20, z: 2.4}, 130], [n9 - 10, {x: jak.x + 120, y: jak.y + 10, z: 2.2}, 130], [n10, {x: mid.x + 40, y: mid.y, z: 2.0}, 120]]);
  const hl = f >= n8 && f < n9 ? '356' : f >= n9 && f < n10 ? '360' : '';
  const flagFill = (id: string) => id === '356' ? 'url(#fIN)' : id === '360' ? 'url(#fID)' : '';
  const world = <>
    <div style={{position: 'absolute', left: 0, top: 0, width: MW, height: MH, background: 'linear-gradient(#2a8fd6,#1c6fb3)'}} />
    <svg style={{position: 'absolute', left: 0, top: 0}} width={MW} height={MH}>
      <defs>
        <pattern id="fIN" patternContentUnits="objectBoundingBox" width={1} height={1}><Flag c="IN" w={1} h={1} /></pattern>
        <pattern id="fID" patternContentUnits="objectBoundingBox" width={1} height={1}><Flag c="ID" w={1} h={1} /></pattern>
        <pattern id="wv" width={60} height={30} patternUnits="userSpaceOnUse"><path d="M0,15 q15,-8 30,0 t30,0" stroke="#ffffff" strokeWidth={1.5} fill="none" opacity={0.18} /></pattern>
      </defs>
      <rect width={MW} height={MH} fill="url(#wv)" />
      {P.map((p) => <path key={p.id} d={p.d} fill={flagFill(p.id) || '#f0e0b2'} stroke={INK} strokeWidth={p.id === hl ? 2.4 : 0.9} strokeLinejoin="round" />)}
      {/* new-year zone + midnight line */}
      <rect x={lx} y={0} width={MW} height={MH} fill="#ffd166" opacity={0.16} />
      <line x1={lx} x2={lx} y1={0} y2={MH} stroke="#ffd166" strokeWidth={5} /><line x1={lx} x2={lx} y1={0} y2={MH} stroke="#fff" strokeWidth={1.5} />
      {f >= n7 && f < n8 + 30 && <g transform={`translate(${lx + 10},${120})`}><rect width={210} height={44} rx={10} fill={INK} /><text x={105} y={31} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#ffd166">00:00 MIDNIGHT</text></g>}
      {/* Indonesia time zone bands */}
      {f >= n9 && f < n10 + 40 && [['WIB', 95, 114.5, '#4fc3ff'], ['WITA', 114.5, 125, '#06d6a0'], ['WIT', 125, 141.5, '#c77dff']].map(([n, a, b, col], i) => { const x1 = (pr([a as number, 0]) as any)[0], x2 = (pr([b as number, 0]) as any)[0]; const y0 = (pr([0, 7]) as any)[1], y1 = (pr([0, -11]) as any)[1]; const u = clamp((f - n9 - i * 14) / 16);
        return <g key={n as string} opacity={u}><rect x={x1} y={y0} width={x2 - x1} height={y1 - y0} fill={col as string} opacity={0.35} stroke={INK} strokeWidth={1.5} /><text x={(x1 + x2) / 2} y={y0 - 6} textAnchor="middle" fontFamily="Lilita" fontSize={14} fill="#fff" stroke={INK} strokeWidth={3} paintOrder="stroke">{n} UTC+{7 + i}</text></g>; })}
      {f >= n8 && f < n9 && <g><text x={mum.x + 30} y={mum.y - 80} textAnchor="middle" fontFamily="Lilita" fontSize={18} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke">ONE ZONE · UTC+5:30</text></g>}
      {/* flight trail */}
      {k > 20 && <path d={`M${mum.x},${mum.y} Q${mid.x},${mid.y - 140} ${jak.x},${jak.y}`} stroke="#fff" strokeWidth={3} strokeDasharray="8 8" fill="none" opacity={0.85} pathLength={1} style={{strokeDasharray: `${fu} ${1 - fu + 0.0001}` as any}} />}
    </svg>
    {[['IN', mum], ['ID', jak]].map(([c, p]: any) => <div key={c} style={{position: 'absolute', left: p.x - 7, top: p.y - 7, width: 14, height: 14, borderRadius: 7, background: '#fff', border: `3px solid ${INK}`}} />)}
    {fu < 1 && k > 15 && <><Plane x={cx} y={cyy} rot={Math.atan2(jak.y - mum.y, jak.x - mum.x) * 57 - 10 + (fu - 0.5) * 30} s={0.38} /><Char a={{c: 'IN', x: cx - 6, y: cyy - 26, r: 13, e: 'happy'}} f={f} ex={{shadow: false}} /></>}
    {fu >= 1 && <Char a={{c: 'IN', x: jak.x - 16, y: jak.y - 22, r: 13, e: 'happy'}} f={f} ex={{shadow: false}} />}
    <Char a={{c: 'ID', x: jak.x + 18, y: jak.y - 22, r: 13, e: fu >= 1 ? 'laugh' : 'happy'}} f={f} ex={{shadow: false}} />
  </>;
  // two clocks for the 1.5 h gap
  const scr = f >= n10 ? <div style={{position: 'absolute', left: 0, right: 0, top: 210, display: 'flex', justifyContent: 'center', gap: 60, transform: `scale(${back((f - n10) / 14)})`}}>
    {[['ID', 'JAKARTA', clockAt(f)], ['IN', 'MUMBAI', clockAt(f) - 90]].map(([c, n, m]: any) => <div key={c} style={{padding: '10px 26px', background: '#111218', border: '5px solid #3a3b48', borderRadius: 14, textAlign: 'center', boxShadow: '0 7px 0 rgba(0,0,0,.4)'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 22, color: '#ffb547', display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center'}}><FlagDot c={c} s={26} />{n}</div>
      <div style={{fontFamily: 'Lilita', fontSize: 64, color: '#ff3b3b', textShadow: '0 0 14px #ff3b3b'}}>{fmt(m)}</div></div>)}
    <div style={{position: 'absolute', top: 150, fontFamily: 'Lilita', fontSize: 54, color: '#ffd166', WebkitTextStroke: `3px ${INK}`}}>+1 h 30 min</div>
  </div> : null;
  return {cam, acts: {}, world, screen: scr, noBubble: true};
};

// ================================================================== CALL (video call UI)
const callersAt = (s: any, f: number): {list: string[]; t0: number} => {
  let list: string[] = s.p.callers; let t0 = s.start;
  for (const l of sceneLines(s)) if (l.o.switch && l.start - 20 <= f) { list = [l.o.switch]; t0 = l.start - 20; }
  return {list, t0};
};
const Tile: React.FC<{c: string; plate: string; x: number; y: number; w: number; h: number; f: number; t0: number; s: any}> = ({c, plate, x, y, w, h, f, t0, s}) => {
  const k = f - t0; const ring = 46; const open = eIO(clamp((k - ring) / 22));
  const midL = LINES.find((l) => l.o.mid === c || (l.o.mid === 'PH' && c === 'CN') || (l.o.mid === 'US' && c === 'CO'));
  const isMid = midL && f >= midL.start; const mk = midL ? f - midL.start : -1;
  const R = Math.min(w, h) * 0.2; const bx = x + w / 2, by = y + h * 0.86 - R * 0.98;
  const ex: any = {acc: ['partyhat']}; const ls = sceneLines(s);
  for (const l of ls) { const kk = f - l.start;
    if (l.spk === c && kk >= 0 && kk < 50 && !l.o.ball) { const j = jump((kk - 6) / 30, R * 0.5); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
    if (l.o.jump && c === 'PH' && kk >= 0 && kk < 120) { const j = jump(((kk % 40) - 4) / 30, R * 0.8); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; } }
  const e: Expr = talking(c, f) ? (c === 'JP' ? 'happy' : 'laugh') : 'happy';
  const local = isMid ? Math.floor(mk / 60 / 60 * 60) : 0;
  const scale = 1 + 0.05 * clamp(k / 900);
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h + 64, transform: `scale(${0.85 + 0.15 * back(clamp(k / 16))})`, opacity: clamp(k / 8)}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: 58, background: 'linear-gradient(#2b2d3a,#1d1f29)', border: `5px solid ${INK}`, borderBottom: 'none', borderRadius: '22px 22px 0 0', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', boxSizing: 'border-box'}}>
      <FlagDot c={c} s={36} /><div style={{fontFamily: 'Lilita', fontSize: 28, color: '#fff', letterSpacing: 1}}>{NAME[c]}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 18, color: '#9aa3c7'}}>· {CITY[c]}</div>
      <div style={{flex: 1}} />
      {open > 0.5 && <div style={{display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'Lilita', fontSize: 18, color: '#ff5a5a'}}><div style={{width: 12, height: 12, borderRadius: 6, background: '#ff3b3b', opacity: Math.floor(f / 20) % 2 ? 0.3 : 1}} />LIVE</div>}
      <div style={{marginLeft: 10, padding: '0 10px', background: '#0b0c10', borderRadius: 6, fontFamily: 'Lilita', fontSize: 28, color: isMid ? '#ffd166' : '#ff3b3b', textShadow: `0 0 8px ${isMid ? '#ffd166' : '#ff3b3b'}`, transform: `scale(${mk >= 0 && mk < 20 ? 1 + 0.3 * Math.sin((mk / 20) * Math.PI) : 1})`}}>{isMid ? `00:0${Math.min(9, local)}` : '23:59'}</div>
    </div>
    <div style={{position: 'absolute', left: 0, top: 58, width: w, height: h, overflow: 'hidden', border: `5px solid ${INK}`, borderRadius: '0 0 22px 22px', boxSizing: 'border-box', background: '#141622'}}>
      {/* video */}
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${open * 120}% at 50% 60%)`}}>
        <Img src={staticFile(`bg/${plate}.jpg`)} style={{position: 'absolute', left: -w * 0.06, top: -h * 0.04, width: w * 1.12, height: h * 1.12, objectFit: 'cover', transform: `scale(${scale})`, filter: isMid ? 'brightness(1.08)' : 'brightness(0.92)'}} />
        {isMid && <Fireworks t={mk} n={5} area={[w * 0.08, h * 0.05, w * 0.92, h * 0.45]} seed={c.charCodeAt(0)} big={w / 1500} />}
        <div style={{position: 'absolute', left: -x, top: -y - 58}}>
          <Char a={{c, x: x + w / 2, y: y + 58 + h * 0.86 - R * 0.98, r: R, e}} f={f} ex={ex} />
        </div>
        {isMid && mk < 70 && <div style={{position: 'absolute', left: 0, right: 0, top: h * 0.12, textAlign: 'center', fontFamily: 'Lilita', fontSize: w * 0.075, color: '#ffd166', WebkitTextStroke: `4px ${INK}`, transform: `scale(${back(mk / 14)})`, opacity: clamp((70 - mk) / 12)}}>00:00!</div>}
      </div>
      {/* incoming */}
      {open < 1 && <div style={{position: 'absolute', inset: 0, opacity: 1 - open, background: 'radial-gradient(circle at 50% 45%, #3b3f5c, #15172a)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
        <div style={{transform: `scale(${1 + 0.08 * Math.sin(f * 0.25)})`, borderRadius: '50%', boxShadow: `0 0 0 ${10 + 8 * Math.sin(f * 0.25)}px rgba(47,179,68,.35)`}}><FlagDot c={c} s={Math.min(170, h * 0.32)} /></div>
        <div style={{fontFamily: 'Lilita', fontSize: 40, color: '#fff'}}>{NAME[c]}</div>
        <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 24, color: '#9aa3c7', letterSpacing: 2}}>INCOMING VIDEO CALL...</div>
      </div>}
      {/* call controls */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 14, display: 'flex', justifyContent: 'center', gap: 16}}>
        {['#3b3f5c', '#3b3f5c', open < 1 ? '#2fb344' : '#e01e37'].map((col, i) => <div key={i} style={{width: 50, height: 50, borderRadius: 25, background: col, border: `3px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: i === 2 && open < 1 ? `scale(${1 + 0.12 * Math.sin(f * 0.3)})` : undefined}}>
          <svg width={26} height={26} viewBox="0 0 24 24">{i === 0 ? <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 6-6.9h-2z" fill="#fff" /> : i === 1 ? <path d="M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11l-4 4z" fill="#fff" /> : <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill="#fff" />}</svg></div>)}
      </div>
    </div>
  </div>;
};
export const buildCall = (s: any, f: number): Built => {
  const k = f - s.start; const ls = sceneLines(s); const {list, t0} = callersAt(s, f);
  const tiles = list.length === 1 ? [{x: 300, y: 96, w: 1200, h: 620}] : [{x: 130, y: 170, w: 690, h: 470}, {x: 840, y: 170, w: 690, h: 470}];
  const plates = list[0] === 'MX' ? ['latin_street'] : list[0] === 'NZ' ? ['pacific'] : [s.p.cplate, s.p.cplate2 || (list[1] === 'CN' ? 'manila_home' : s.p.cplate)];
  const tone = s.p.late ? 'brightness(0.42) saturate(0.7) hue-rotate(-10deg)' : s.p.dawn ? 'brightness(0.85) sepia(0.35) saturate(1.2)' : s.p.day ? 'brightness(1.05) saturate(1.05)' : 'brightness(0.62)';
  const acts: Record<string, P> = {};
  // foreground heroes (watching the screen)
  const fg: React.ReactNode[] = [];
  const heroes: [string, number][] = [['IN', 300], ['ID', 1620]];
  for (const [c, x0] of heroes) {
    let x = x0; let y = 1010; const R = 120; const ex: any = {acc: f >= BOOM.ID ? ['partyhat'] : []};
    for (const l of ls) { const kk = f - l.start;
      if (l.spk === c && kk >= 0 && kk < 60 && !l.o.sleepy) { const j = jump((kk - 6) / 30, 40); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
      if (l.o.jump && kk >= 0 && kk < 140) { const j = jump((((kk + (c === 'IN' ? 12 : 0)) % 46) - 4) / 34, 130); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
      if (l.o.sleepy && c === 'IN' && f >= l.start) { const u = clamp((f - l.start) / 60) * (1 - clamp((f - (optLine('poke')?.start || 1e9) - 10) / 10)); ex.rot = -22 * u; ex.dy = 10 * u; }
      if (l.o.poke && c === 'ID' && kk >= 0 && kk < 60) ex.dx = -Math.sin(clamp(kk / 30) * Math.PI) * 90;
      if (l.o.poke && c === 'IN' && kk >= 14 && kk < 60) { const j = jump((kk - 14) / 26, 60); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
      if (l.o.run && c === 'IN' && kk >= 0) { const u = clamp(kk / 150); x = u < 0.5 ? lerp(x0, 2200, eIO(u * 2)) : lerp(-300, x0, eIO(u * 2 - 1)); ex.rot = 14; const h = Math.abs(Math.sin(kk * 0.35)) * 40; ex.dy = -h; }
    }
    const e: Expr = l_expr(c, f, s);
    fg.push(<Char key={c} a={{c, x, y, r: R, e, look: c === 'IN' ? 1 : -1, lookY: -1}} f={f} ex={ex} />);
    acts[c] = {x: x + (ex.dx || 0), y: y + (ex.dy || 0), r: R};
    const run = ls.find((l) => l.o.run); if (run && c === 'IN' && f >= run.start && f < run.start + 150) fg.push(<svg key="suit" style={{position: 'absolute', left: x - 170, top: y - 40 + (ex.dy || 0)}} width={90} height={110}><rect x={6} y={24} width={78} height={80} rx={10} fill="#e63946" stroke={INK} strokeWidth={5} /><path d="M30,24 V10 H60 V24" stroke={INK} strokeWidth={6} fill="none" /><circle cx={22} cy={106} r={6} fill={INK} /><circle cx={68} cy={106} r={6} fill={INK} /></svg>);
  }
  const sl = ls.find((l) => l.o.sleepy); if (sl) fg.push(<Zzz key="z" x={acts.IN.x + 40} y={acts.IN.y - 140} k={f - sl.start - 30} />);
  const ch = ls.find((l) => l.o.cheeks); if (ch && f >= ch.start && f < ch.end + 40) fg.push(<svg key="ch" style={{position: 'absolute', left: acts.IN.x - 130, top: acts.IN.y - 10}} width={260} height={80}>{[30, 230].map((xx) => <circle key={xx} cx={xx} cy={40} r={26 + 3 * Math.sin(f * 0.4)} fill="#8e44ad" stroke={INK} strokeWidth={4} opacity={0.85} />)}</svg>);
  // tile set
  const tl = list.map((c, i) => <Tile key={c + t0} c={c} plate={plates[i]} {...tiles[i]} f={f} t0={t0 + i * 10} s={s} />);
  for (const [i, c] of list.entries()) { const t = tiles[i]; const R = Math.min(t.w, t.h) * 0.2; acts[c] = {x: t.x + t.w / 2, y: t.y + 58 + t.h * 0.86 - R * 1.6, r: R}; }
  // gags
  const gx: React.ReactNode[] = [];
  for (const l of ls) { const kk = f - l.start;
    if (l.o.gong) { gx.push(<Burst key={'g' + l.id} x={1350} y={330} k={kk - 10} text="BONG!" size={70} col="#ffd166" />); gx.push(<svg key={'rp' + l.id} style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>{[0, 1, 2].map((i) => { const u = ((kk - i * 18) % 90) / 90; return kk - i * 18 < 0 ? null : <circle key={i} cx={700} cy={380} r={u * 360} fill="none" stroke="#ffd166" strokeWidth={6} opacity={(1 - u) * 0.6} />; })}</svg>); }
    if (l.o.fruit) gx.push(<div key="fr" style={{position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', justifyContent: 'center', gap: 8}}>{Array.from({length: 12}, (_, i) => { const kk2 = kk - 20 - i * 9; return <svg key={i} width={54} height={54} style={{transform: `scale(${kk2 < 0 ? 0 : back(kk2 / 10)})`}}><circle cx={27} cy={29} r={21} fill={['#ff8a00', '#e63946', '#8e44ad', '#2fb344', '#ffd166', '#ff4d6d'][i % 6]} stroke={INK} strokeWidth={4} /><path d="M27,8 q4,-6 10,-4" stroke="#2f7d32" strokeWidth={4} fill="none" /></svg>; })}</div>);
    if (l.o.grapes) { const n = l.o.grapes === 2 ? Math.min(12, Math.floor(clamp(kk / (l.end - l.start)) * 12) + 1) : 0;
      if (l.o.grapes === 1 && kk >= 0) gx.push(<Burst key="gr" x={960} y={760} k={kk - 30} text="12 GRAPES!" size={60} col="#a855f7" />);
      if (l.o.grapes === 2 && kk >= 0) gx.push(<div key="grc" style={{position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', gap: 6}}>{Array.from({length: 12}, (_, i) => <svg key={i} width={46} height={46} style={{opacity: i < n ? 1 : 0.25, transform: `scale(${i === n - 1 ? 1.25 : 1})`}}><circle cx={23} cy={23} r={18} fill="#7c3aed" stroke={INK} strokeWidth={4} /><circle cx={17} cy={17} r={5} fill="#fff" opacity={0.6} /></svg>)}<div style={{fontFamily: 'Lilita', fontSize: 44, color: '#fff', WebkitTextStroke: `3px ${INK}`, marginLeft: 12}}>{n}/12</div></div>); }
    if (l.o.waves && kk >= 0) { const n = Math.min(7, Math.floor(clamp((kk - 40) / 220) * 7) + (kk > 40 ? 1 : 0)); gx.push(<div key="wv" style={{position: 'absolute', left: 0, right: 0, top: 770, display: 'flex', justifyContent: 'center', gap: 8, alignItems: 'center'}}>{Array.from({length: 7}, (_, i) => <svg key={i} width={60} height={40} style={{opacity: i < n ? 1 : 0.25}}><path d="M2,30 q14,-26 28,0 t28,0" stroke="#4fc3ff" strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M2,30 q14,-26 28,0 t28,0" stroke={INK} strokeWidth={2} fill="none" /></svg>)}<div style={{fontFamily: 'Lilita', fontSize: 40, color: '#fff', WebkitTextStroke: `3px ${INK}`}}>{n} WAVES · {n} WISHES</div></div>); }
    if (l.o.ball && kk >= 0) { const u = clamp((kk - 30) / (l.end - l.start - 30)); gx.push(<svg key="ball" style={{position: 'absolute', left: tiles[0].x + tiles[0].w * 0.5 - 60, top: tiles[0].y + 80}} width={120} height={300}><rect x={56} y={0} width={8} height={290} fill="#cfd6df" stroke={INK} strokeWidth={2} /><circle cx={60} cy={20 + eIO(u) * 240} r={30} fill="#e0f2ff" stroke={INK} strokeWidth={4} /><circle cx={50} cy={10 + eIO(u) * 240} r={8} fill="#fff" />{u >= 1 && <text x={60} y={300} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#ffd166" stroke={INK} strokeWidth={3} paintOrder="stroke">2027</text>}</svg>); }
    if (l.o.run) gx.push(<Burst key="runb" x={960} y={850} k={kk - 10} text="ZOOOM!" size={66} col="#ff8a00" />);
    if (l.o.jump) gx.push(<Burst key="jb" x={960} y={820} k={kk} text="JUMP!" size={70} col="#06d6a0" />);
  }
  return {cam: {x: 960, y: 540, z: 1}, acts, world: null, plate: undefined, screen: <>
    <Img src={staticFile(`bg/${s.p.plate}.jpg`)} style={{position: 'absolute', left: -60, top: -40, width: W + 120, height: H + 80, filter: `blur(7px) ${tone}`, transform: `scale(${1 + 0.02 * Math.sin(k * 0.004)})`}} />
    {tl}{gx}{fg}
  </>, bubScale: 0.95};
};
const l_expr = (c: string, f: number, s: any): Expr => exprOf(c, f, s, 'happy');

// ================================================================== MIDNIGHT (Jakarta) and INDIA midnight
const CountDown: React.FC<{l: Line; f: number; hindi?: boolean}> = ({l, f, hindi}) => {
  const k = f - l.start; if (k < -30 || f > l.end + 6) return null;
  const beats = l.beats || [0, 50, 100, 150, 200]; let i = -1; for (let j = 0; j < beats.length; j++) if (k >= beats[j] - 2) i = j;
  const n = 5 - Math.max(0, i); const kk = i >= 0 ? k - beats[i] : 0; const s = i >= 0 ? 1.5 - 0.5 * eOut(kk / 12) : 0.8;
  const word = hindi ? ['PAANCH', 'CHAAR', 'TEEN', 'DO', 'EK'][Math.max(0, i)] : '';
  return <div style={{position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <div style={{padding: '6px 40px', background: 'linear-gradient(#17171c,#0c0c10)', border: '6px solid #3a3a44', borderRadius: 20, boxShadow: '0 10px 0 rgba(0,0,0,.45), 0 0 60px rgba(255,59,59,.35)', transform: `scale(${s})`}}>
      <span style={{fontFamily: 'Lilita', fontSize: 170, color: '#ff3b3b', textShadow: '0 0 30px #ff3b3b, 0 0 70px #ff3b3b88', letterSpacing: 8}}>{i < 0 ? '...' : n}</span>
    </div>
    {hindi && i >= 0 && <div style={{marginTop: 14, fontFamily: 'Lilita', fontSize: 64, color: '#ff9933', WebkitTextStroke: `4px ${INK}`, transform: `scale(${back(kk / 10)})`}}>{word}!</div>}
  </div>;
};
const NYTitle: React.FC<{k: number; sub: string; line2?: string}> = ({k, sub, line2}) => k < 0 || k > 420 ? null : <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: clamp((420 - k) / 30)}}>
  <div style={{transform: `scale(${back(k / 22)}) rotate(-2deg)`, fontFamily: 'Lilita', fontSize: 150, lineHeight: 1, color: '#ffd166', WebkitTextStroke: `8px ${INK}`, textShadow: `0 12px 0 ${INK}`}}>{line2 || 'HAPPY NEW YEAR!'}</div>
  <div style={{marginTop: 22, display: 'inline-block', transform: `scale(${back((k - 18) / 16)})`, padding: '6px 26px', background: INK, borderRadius: 12, fontFamily: 'Lilita', fontSize: 52, color: '#fff', letterSpacing: 3}}>{sub}</div>
</div>;
// slow-mo time warp after a boom: returns warped local time for FX
const warp = (k: number) => k < 0 ? k : k < 150 ? k * 0.3 : 45 + (k - 150) * lerp(0.3, 1, clamp((k - 150) / 60));
export const buildMidnight = (s: any, f: number): Built => {
  const k = f - s.start; const ls = sceneLines(s); const gy = 905; const R = 104;
  const cd = ls.find((l) => l.o.cd)!; const boom = ls.find((l) => l.o.boom)!; const bk = f - boom.start; const after = bk >= 0;
  const quiet = ls.find((l) => l.o.quiet)!; const tw = ls.find((l) => l.o.twice)!;
  const acts: Record<string, P> = {}; const items: React.ReactNode[] = [];
  (['ID', 'IN'] as const).forEach((c, i) => {
    const x = i === 0 ? 760 : 1160; const ex: any = {acc: after ? ['partyhat'] : []};
    if (k < 80) { const tr = travel(c, k, 0, i === 0 ? 500 : 1420, gy, x, gy, 1.1); ex.dx = tr.x - x; ex.lift = tr.lift; ex.sx = tr.sx; ex.sy = tr.sy; ex.rot = tr.rot; }
    if (after && bk < 300) { const w = warp(bk); const ph = ((w + i * 9) % 34) / 34; const j = jump(ph * 1.1 - 0.05, 120); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; ex.rot = Math.sin(w * 0.1 + i) * 10; }
    for (const l of ls) if (l.spk === c && l.o.hop) { const kk = f - l.start; if (kk >= 0 && kk < 70) { const j = jump((kk - 8) / 32, 80); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; } }
    const e: Expr = after && bk < 300 ? 'laugh' : f < cd.start ? (c === 'ID' ? 'happy' : 'normal') : f < boom.start ? 'shock' : exprOf(c, f, s, 'happy');
    items.push(<Char key={c} a={{c, x, y: gy - R * 0.98, r: R, e, look: i === 0 ? 1 : -1, lookY: f < boom.start ? -1 : 0}} f={f} ex={ex} />);
    acts[c] = {x: x + (ex.dx || 0), y: gy - R * 0.98 + (ex.dy || 0), r: R};
  });
  const fwT = after ? warp(bk) : -1; const calm = f >= quiet.start ? 0.45 : 1;
  const cam = camKeys(f, [[s.start, {x: 960, y: 540, z: 1.0}], [s.start + 30, {x: 960, y: 600, z: 1.12}, 400], [cd.start, {x: 960, y: 640, z: 1.22}, 240], [boom.start, {x: 960, y: 520, z: 1.04}, 50], [quiet.start, {x: 1100, y: 700, z: 1.2}, 200], [tw.start, {x: 960, y: 660, z: 1.12}, 120]]);
  const bright = after ? lerp(1.15, 1.0, clamp(bk / 60)) : 0.5;
  const flash = after && bk < 14 ? 1 - bk / 14 : 0;
  return {cam, plate: s.p.plate, filter: `brightness(${bright}) saturate(${after ? 1.1 : 0.75})`, acts, shake: after && bk < 30 ? (30 - bk) / 6 : 0,
    world: <>{after && <Fireworks t={fwT} n={11} area={[80, 40, 1840, 430]} seed={5} op={calm} big={1.2} />}{items}</>,
    screen: <>
      <CountDown l={cd} f={f} />
      {!after && f >= cd.start - 60 && <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 ${200 + 60 * Math.sin(f * 0.2)}px rgba(0,0,0,.7)`}} />}
      <NYTitle k={bk} sub="2027 · JAKARTA · INDONESIA" />
      {after && <Confetti k={warp(bk)} n={80} />}
      <Burst x={960} y={360} k={f - tw.start - 40} text="TWO NEW YEARS!" size={84} col="#ff8a00" />
      {flash > 0 && <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} />}
    </>};
};
export const buildIndia = (s: any, f: number): Built => {
  const k = f - s.start; const ls = sceneLines(s); const R = 104;
  const b1 = ls.find((l) => l.o.build === 1)!, b2 = ls.find((l) => l.o.build === 2)!; const sp = ls.find((l) => l.o.split === 1)!;
  const cd = ls.find((l) => l.o.cd)!; const boom = ls.find((l) => l.o.boom)!; const bk = f - boom.start; const after = bk >= 0;
  const gy = after ? 925 : 915; const acts: Record<string, P> = {}; const items: React.ReactNode[] = [];
  (['ID', 'IN'] as const).forEach((c, i) => {
    let x = i === 0 ? 760 : 1160; const ex: any = {acc: ['partyhat']};
    // Indonesia busily decorating during build lines
    if (c === 'ID' && !after && f >= b1.start && f < b2.end) { const u = (f - b1.start) / 70; const tr = Math.sin(u * Math.PI) ; x = 760 + Math.sin(u * 2.2) * 420; const h = Math.abs(Math.sin(u * 7)) * 50; ex.dy = -h; ex.rot = Math.cos(u * 2.2) * 12; }
    if (after && bk < 320) { const w = warp(bk); const ph = ((w + i * 11) % 34) / 34; const j = jump(ph * 1.1 - 0.05, 130); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
    for (const l of ls) if ((l.spk === c) && l.o.hop) { const kk = f - l.start; if (kk >= 0 && kk < 70) { const j = jump((kk - 8) / 32, 80); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; } }
    const e: Expr = after && bk < 320 ? 'laugh' : exprOf(c, f, s, 'happy');
    items.push(<Char key={c} a={{c, x, y: gy - R * 0.98, r: R, e, look: i === 0 ? 1 : -1, lookY: !after && f >= b2.start ? -0.6 : 0}} f={f} ex={ex} />);
    acts[c] = {x: x + (ex.dx || 0), y: gy - R * 0.98 + (ex.dy || 0), r: R};
  });
  // big TV on the back wall streaming Marine Drive
  const tvK = f - b2.start; const tv = !after && tvK >= 0 ? <div style={{position: 'absolute', left: 520, top: 150, width: 880, height: 500, transform: `scale(${back(tvK / 18)})`, background: '#111', border: `10px solid ${INK}`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 14px 0 rgba(0,0,0,.35)'}}>
    <Img src={staticFile('bg/mumbai_marine.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.85)'}} />
    <div style={{position: 'absolute', left: 14, top: 12, padding: '2px 12px', background: '#e01e37', borderRadius: 6, fontFamily: 'Lilita', fontSize: 26, color: '#fff'}}>● LIVE · MUMBAI</div>
    <div style={{position: 'absolute', right: 14, top: 10, padding: '0 12px', background: '#0b0c10', borderRadius: 6, fontFamily: 'Lilita', fontSize: 34, color: '#ff3b3b'}}>{fmt(clockAt(f) - 90)}</div>
  </div> : null;
  const plate = after ? 'mumbai_marine' : s.p.plate;
  const cam = after ? camKeys(f, [[boom.start, {x: 960, y: 520, z: 1.02}], [boom.start + 200, {x: 960, y: 600, z: 1.12}, 400]])
    : camKeys(f, [[s.start, {x: 960, y: 540, z: 1.0}], [b2.start, {x: 960, y: 480, z: 1.06}, 160], [sp.start, {x: 960, y: 470, z: 1.18}, 300], [cd.start, {x: 960, y: 470, z: 1.28}, 240]]);
  const bright = after ? lerp(1.2, 1.02, clamp(bk / 60)) : 0.88;
  const flash = after && bk < 16 ? 1 - bk / 16 : 0;
  return {cam, plate, filter: `brightness(${bright})`, acts, shake: after && bk < 30 ? (30 - bk) / 6 : 0,
    world: <>{!after && <Lights f={f} k={f - b1.start} y={110} />}{tv}{!after && <Diyas f={f} k={f - b1.start - 20} y={1000} />}
      {after && <Fireworks t={warp(bk)} n={12} area={[60, 40, 1860, 420]} seed={9} big={1.25} />}{items}
      {!after && [0, 1, 2, 3, 4].map((i) => <Sparkle key={i} x={300 + i * 330} y={980} k={f - b1.start - 20 - i * 12} />)}</>,
    screen: <>
      {!after && f >= sp.start && <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', gap: 40}}>{[['ID', 'JAKARTA', clockAt(f)], ['IN', 'MUMBAI', clockAt(f) - 90]].map(([c, n, m]: any) => <div key={c} style={{padding: '4px 18px', background: '#111218', border: '4px solid #3a3b48', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${back((f - sp.start) / 14)})`}}><FlagDot c={c} s={30} /><span style={{fontFamily: 'Lilita', fontSize: 24, color: '#ffb547'}}>{n}</span><span style={{fontFamily: 'Lilita', fontSize: 44, color: c === 'IN' ? '#ff3b3b' : '#ffd166', textShadow: '0 0 10px currentColor'}}>{fmt(m)}</span></div>)}</div>}
      <CountDown l={cd} f={f} hindi />
      <NYTitle k={bk} sub="2027 · MUMBAI · INDIA" line2="HAPPY NEW YEAR, INDIA!" />
      {after && <Confetti k={warp(bk)} n={90} />}
      {flash > 0 && <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} />}
    </>};
};

// ================================================================== FINALE (the whole world on video) + QUESTION
const ALLC = ['KI', 'NZ', 'AU', 'JP', 'PH', 'CN', 'AE', 'ES', 'SC', 'BR', 'US', 'CO', 'MX'];
export const buildFinale = (s: any, f: number): Built => {
  const k = f - s.start; const ls = sceneLines(s); const gl = ls.find((l) => l.o.grid)!; const gk = f - gl.start; const R = 112;
  const acts: Record<string, P> = {}; const items: React.ReactNode[] = [];
  (['IN', 'ID'] as const).forEach((c, i) => {
    const x = i === 0 ? 800 : 1120; const ex: any = {acc: ['partyhat']};
    const ph = ((k + i * 14) % 70) / 70; if (gk > 0) { const j = jump(ph * 1.6 - 0.3, 70); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
    items.push(<Char key={c} a={{c, x, y: 905 - R, r: R, e: exprOf(c, f, s, 'happy'), look: i === 0 ? 1 : -1}} f={f} ex={ex} />);
    acts[c] = {x, y: 905 - R + (ex.dy || 0), r: R};
  });
  const pos = ALLC.map((_, i) => { const row = i < 7 ? 0 : 1; const col = row === 0 ? i : i - 7; const n = row === 0 ? 7 : 6; return {x: 960 + (col - (n - 1) / 2) * 250 - 118, y: 250 + row * 188}; });
  const grid = gk >= 0 ? ALLC.map((c, i) => { const kk = gk - i * 7; if (kk < 0) return null; const p = pos[i];
    const j = jump(((kk + i * 13) % 60) / 40 - 0.2, 18);
    return <div key={c} style={{position: 'absolute', left: p.x, top: p.y, width: 236, height: 170, transform: `scale(${back(kk / 12)})`, background: '#141622', border: `4px solid ${INK}`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 6px 0 rgba(0,0,0,.35)'}}>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${FLAGCOL[c] || '#3a5bd9'}, #15172a)`}} />
      <div style={{position: 'absolute', left: -800, top: -800}}><Char a={{c, x: 800 + 118, y: 800 + 98 + j.dy, r: 46, e: 'laugh'}} f={f} ex={{acc: ['partyhat'], sx: j.sx, sy: j.sy}} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '2px 0', background: 'rgba(0,0,0,.55)', textAlign: 'center', fontFamily: 'Lilita', fontSize: 19, color: '#fff', letterSpacing: 1}}>{NAME[c]}</div>
    </div>; }) : null;
  const cam = camKeys(f, [[s.start, {x: 960, y: 600, z: 1.15}], [s.start + 40, {x: 960, y: 560, z: 1.06}, 300], [gl.start, {x: 960, y: 540, z: 1.0}, 160]]);
  return {cam, plate: s.p.plate, filter: 'brightness(1.05)', acts, world: <><Fireworks t={k} n={10} area={[60, 40, 1860, 420]} seed={21} big={1.1} />{items}</>,
    screen: <>{grid}<Confetti k={k} n={50} speed={0.8} /></>};
};
export const buildQuestion = (s: any, f: number): Built => {
  const k = f - s.start;
  const items = (['IN', 'ID'] as const).map((c, i) => { const x = 640 + i * 640; const u = (k - i * 8) / 18; const j = jump(u, 160); const y = lerp(1300, 760, eOut(clamp(u * 1.5))); return <Char key={c} a={{c, x, y: y + j.dy, r: 150, e: 'laugh'}} f={f} ex={{acc: ['partyhat'], sx: j.sx, sy: j.sy}} />; });
  return {cam: {x: 960, y: 540, z: 1}, plate: 'jakarta_fw', filter: 'blur(6px) brightness(0.5)', acts: {}, noBubble: true, world: null, screen: <>
    <Fireworks t={k + 200} n={6} seed={33} op={0.7} />{items}
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', transform: `scale(${back(k / 14)}) rotate(-2deg)`, fontFamily: 'Lilita', fontSize: 110, lineHeight: 1.05, color: '#ffd166', WebkitTextStroke: `7px ${INK}`, textShadow: `0 10px 0 ${INK}`}}>HOW DO <span style={{color: '#06d6a0'}}>YOU</span><br />CELEBRATE NEW YEAR?</div>
  </>};
};

// ================================================================== REAL FACT card + India calendar
const FACTC: Record<string, string> = {in_tz: 'IN', id_tz: 'ID', ki: 'KI', nyepi: 'ID', au: 'AU', regional: 'IN', jp: 'JP', ph: 'PH', cn: 'CN', ae: 'AE', es: 'ES', sc: 'SC', br: 'BR', us: 'US'};
export const FactCard: React.FC<{f: number}> = ({f}) => {
  const l = LINES.find((l) => l.o.fact && l.start <= f && f < l.end + 20); if (!l) return null;
  const [big, sub] = FACTS[l.o.fact]; const k = f - l.start; const out = clamp((l.end + 20 - f) / 12);
  return <div style={{position: 'absolute', left: 960 - 380, top: 820 - 210, width: 760, transform: `rotate(-1.2deg) scale(${(0.6 + 0.4 * back(k / 14)) * out})`, opacity: clamp(k / 6) * out, background: '#fffdf6', border: `5px solid ${INK}`, borderRadius: 14, boxShadow: '0 12px 0 rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', gap: 22, padding: '16px 24px'}}>
    <div style={{position: 'absolute', left: 20, top: -24, padding: '2px 14px', background: '#2fb344', border: `3px solid ${INK}`, borderRadius: 6, fontFamily: 'Lilita', fontSize: 24, color: '#fff', letterSpacing: 2}}>✔ REAL FACT</div>
    <div style={{borderRadius: '50%', border: `5px solid ${INK}`, transform: `rotate(${Math.sin(f * 0.06) * 6}deg)`}}><FlagDot c={FACTC[l.o.fact] || 'ID'} s={96} /></div>
    <div><div style={{fontFamily: 'Lilita', fontSize: 50, color: '#c1121f', lineHeight: 1.02}}>{big}</div><div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 25, color: INK, marginTop: 6, lineHeight: 1.15}}>{sub}</div></div>
  </div>;
};
export const Calendar: React.FC<{f: number}> = ({f}) => {
  const ls = LINES.filter((l) => l.o.cal); if (!ls.length || f < ls[0].start || f > ls[ls.length - 1].end + 40) return null;
  const lvl = Math.max(...ls.filter((l) => l.start <= f).map((l) => l.o.cal));
  const cards = [['DAY AFTER DIWALI', 'GUJARAT', 'OCT/NOV'], ['UGADI', 'SOUTH INDIA', 'MAR/APR'], ['BAISAKHI', 'PUNJAB', 'APRIL'], ['PUTHANDU', 'TAMIL NADU', 'APRIL']];
  const out = clamp((ls[ls.length - 1].end + 40 - f) / 12);
  return <div style={{position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', gap: 22, opacity: out}}>{cards.map(([n, r, m], i) => {
    const t0 = ls[i < 2 ? 0 : 1].start + (i % 2) * 40; const kk = f - t0; if (kk < 0) return <div key={i} style={{width: 250}} />;
    return <div key={i} style={{width: 250, transform: `rotate(${(i - 1.5) * 3}deg) scale(${back(kk / 12)})`, background: '#fff', border: `5px solid ${INK}`, borderRadius: 12, overflow: 'hidden', boxShadow: '0 8px 0 rgba(0,0,0,.3)'}}>
      <div style={{background: '#e63946', padding: '4px 0', textAlign: 'center', fontFamily: 'Lilita', fontSize: 24, color: '#fff', letterSpacing: 2}}>{m}</div>
      <div style={{padding: '10px 8px', textAlign: 'center'}}><div style={{fontFamily: 'Lilita', fontSize: 28, color: INK, lineHeight: 1.05}}>{n}</div><div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 18, color: '#7a7590'}}>{r}</div><div style={{fontFamily: 'Lilita', fontSize: 22, color: '#2fb344', marginTop: 4}}>NEW YEAR ✔</div></div>
    </div>; })}
    {lvl >= 3 && <Stamp x={960} y={250} k={f - ls[2].start - 20} text="MANY NEW YEARS!" size={52} col="#2fb344" />}
  </div>;
};
