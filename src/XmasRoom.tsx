// Navidad Argentina: the summer patio set (world 2400x1350 with a virtual camera), video calls, HUD
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, FlagDot, Flag, INK} from './XmasChars';
import {W, H, clamp, eOut, eIO, back, lerp, hash, NAME, CROWD, ACC, LINES, SCENES, WINS, lineAt, amp, optAt, lastOpt, linesIn, Char, Bubble, sty} from './XmasCore';

const WW = 2400, WH = 1350;
export const POS: Record<string, [number, number, number]> = {
  AR: [980, 800, 112], CL: [1760, 812, 112],
  BR: [520, 806, 92], UY: [700, 796, 94], MX: [1365, 800, 92], IT: [1548, 800, 90], FR: [330, 806, 84],
  CO: [380, 1196, 100], PE: [640, 1214, 98], ES: [870, 1204, 104], US: [1170, 1200, 98], JP: [1440, 1206, 90], DE: [1730, 1190, 104], SE: [1990, 1204, 90], KR: [2240, 1206, 88],
};
const SHOTS: Record<string, {x: number; y: number; z: number}> = {
  wide: {x: 1200, y: 675, z: 0.8}, table: {x: 1180, y: 880, z: 1.5}, us: {x: 1010, y: 740, z: 1.8}, close: {x: 985, y: 735, z: 2.7},
  two: {x: 1370, y: 760, z: 1.32}, cl: {x: 1770, y: 740, z: 1.9}, grill: {x: 2130, y: 720, z: 1.5}, grillar: {x: 1560, y: 740, z: 1.15}, argate: {x: 1360, y: 690, z: 1.2}, gate: {x: 1710, y: 600, z: 1.5},
  sky: {x: 1150, y: 330, z: 1.35}, clock: {x: 330, y: 330, z: 2.6}, call: {x: 1335, y: 735, z: 1.4},
};
// ---------------------------------------------------------------- lighting moods
type Mood = {eve: number; night: number; lonely: number; warm: number; party: number};
const M0: Mood = {eve: 0, night: 0, lonely: 0, warm: 0, party: 0};
const mood = (tod: string): Mood => ({...M0, [tod || 'eve']: 1});
const moodAt = (s: any, f: number): Mood => {
  const cur = mood(s.p.tod);
  let first = s; for (let i = s.i - 1; i >= 0; i--) { if (SCENES[i].type !== 'room' || SCENES[i].p.tod !== s.p.tod) break; first = SCENES[i]; }
  const prev = first.i > 0 && SCENES[first.i - 1].type === 'room' ? SCENES[first.i - 1] : null;
  if (!prev || prev.p.cold) return cur;
  const u = eIO((f - first.start) / 90); const p = mood(prev.p.tod);
  const o: any = {}; for (const k of Object.keys(M0)) o[k] = lerp((p as any)[k], (cur as any)[k], u); return o;
};
const parseClock = (s: string) => { const m = s.match(/(\d+):(\d+)/)!; return +m[1] * 60 + +m[2]; };
export const fmtClock = (mins: number) => { const h = Math.floor(mins / 60) % 24; const m = Math.floor(mins % 60); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
const mins = (s: string) => { const v = parseClock(s); return v < 12 * 60 ? v + 24 * 60 : v; };
export const clockAt = (f: number) => {
  let prev: any = null, cur: any = null;
  for (const s of SCENES) if (s.p.clock && s.start <= f) { if (cur && cur.p.clock !== s.p.clock) prev = cur; cur = s; }
  if (!cur) return {m: 18 * 60, flash: 0};
  const target = mins(cur.p.clock);
  let first = cur; for (const s of SCENES) if (s.p.clock === cur.p.clock && s.start <= f) { first = s; break; }
  if (!prev || prev.p.cold || cur.p.cold) return {m: target, flash: 0};
  const u = eIO((f - first.start) / 45);
  return {m: lerp(mins(prev.p.clock), target, u), flash: clamp(1 - (f - first.start) / 55)};
};
export const tempAt = (m: number) => Math.round(m < 20 * 60 ? 34 : m < 22 * 60 ? 32 : m < 24 * 60 ? 30 : 29);
// ---------------------------------------------------------------- camera
const camAt = (s: any, f: number) => {
  const ls = linesIn(s);
  let li = -1; for (let i = 0; i < ls.length; i++) if (ls[i].start <= f) li = i;
  const l = li >= 0 ? ls[li] : ls[0];
  let shot = (l && l.cam) || 'wide';
  let st = li >= 0 ? ls[li].start : s.start;
  for (let i = li - 1; i >= 0 && ls[i].cam === shot; i--) st = ls[i].start;
  if (s.p.enter === 'CL' && f < s.start + 150) { shot = 'two'; st = s.start; }
  if (s.p.crowd && !s.p.final && f < s.start + 140) { shot = 'wide'; st = s.start; }
  let c = {...(SHOTS[shot] || SHOTS.wide)};
  if (shot === 'pan' && l) { const u = eIO((f - l.start) / Math.max(1, l.end - l.start)); c = {x: lerp(560, 1880, u), y: 860, z: 1.45}; }
  if (shot === 'spk' && l) { const p = POS[l.spk] || POS.AR; c = {x: p[0], y: p[1] - 70, z: 1.7}; }
  const k = f - st;
  const z = c.z * (1 + 0.05 * clamp(k / 480)) * (1 + 0.03 * (1 - eOut(k / 12)));
  const drift = Math.sin(f * 0.006) * 14;
  const vw = W / z, vh = H / z;
  const x = clamp(c.x + drift, vw / 2, WW - vw / 2), y = clamp(c.y, vh / 2, WH - vh / 2);
  return {x, y, z, shot};
};
const toScreen = (cam: any, x: number, y: number) => ({x: (x - cam.x) * cam.z + W / 2, y: (y - cam.y) * cam.z + H / 2});

// ---------------------------------------------------------------- props
export const Firework: React.FC<{x: number; y: number; ph: number; col: string; r?: number}> = ({x, y, ph, col, r = 120}) => {
  if (ph < 0 || ph > 1) return null;
  if (ph < 0.22) { const u = ph / 0.22; return <circle cx={x} cy={y + (1 - u) * 380} r={5} fill="#fff6d0" opacity={0.9} />; }
  const u = (ph - 0.22) / 0.78; const rr = r * eOut(u);
  return <g opacity={1 - u * u}>{Array.from({length: 16}, (_, j) => { const a = (j / 16) * Math.PI * 2; const dr = rr * (0.8 + (j % 3) * 0.1); return <g key={j}><line x1={x + Math.cos(a) * dr * 0.55} y1={y + Math.sin(a) * dr * 0.55 + u * 20} x2={x + Math.cos(a) * dr} y2={y + Math.sin(a) * dr + u * 26} stroke={col} strokeWidth={5} strokeLinecap="round" /><circle cx={x + Math.cos(a) * dr} cy={y + Math.sin(a) * dr + u * 26} r={4} fill="#fff" /></g>; })}<circle cx={x} cy={y} r={rr * 0.5 * (1 - u)} fill={col} opacity={0.25} /></g>;
};
export const Lantern: React.FC<{x: number; y: number; s?: number; f: number; i: number}> = ({x, y, s = 1, f, i}) => <g transform={`translate(${x + Math.sin(f * 0.02 + i) * 14},${y}) scale(${s})`}>
  <ellipse cx={0} cy={-4} rx={60} ry={70} fill="#ffb347" opacity={0.18} />
  <path d="M-22,-34 Q0,-46 22,-34 L18,22 Q0,28 -18,22 Z" fill="#ffd27a" stroke="#c8741a" strokeWidth={3} />
  <path d="M-10,-40 L-8,24 M10,-40 L8,24" stroke="#f0a64a" strokeWidth={2} opacity={0.7} />
  <ellipse cx={0} cy={16} rx={8} ry={5} fill="#fff1b8" opacity={0.6 + 0.4 * Math.sin(f * 0.3 + i)} />
</g>;
const Glass: React.FC<{x: number; y: number; fill: number; bub: boolean; f: number; s?: number}> = ({x, y, fill, bub, f, s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-14,-74 L14,-74 L11,-22 Q0,-14 -11,-22 Z" fill="rgba(220,240,255,.35)" stroke={INK} strokeWidth={3} />
  {fill > 0 && <path d={`M${-14 + 3 * (1 - fill)},${-22 - 50 * fill} L${14 - 3 * (1 - fill)},${-22 - 50 * fill} L11,-22 Q0,-14 -11,-22 Z`} fill="#f6d27a" opacity={0.9} />}
  {bub && fill > 0 && Array.from({length: 4}, (_, i) => { const ph = ((f * 0.6 + i * 13) % 40) / 40; return <circle key={i} cx={-6 + i * 4} cy={-24 - ph * 46 * fill} r={1.8} fill="#fff" opacity={1 - ph} />; })}
  <line x1={0} y1={-18} x2={0} y2={6} stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={8} rx={12} ry={4} fill="rgba(220,240,255,.5)" stroke={INK} strokeWidth={3} />
</g>;
const Patio: React.FC<{f: number; s: any; md: Mood; gate: number; chip: boolean; party: number}> = ({f, s, md, gate, chip, party}) => {
  const dark = clamp(md.night * 0.75 + md.lonely + md.warm * 0.85 + md.party * 0.85);
  const {m, flash} = clockAt(f);
  const hA = ((m / 60) % 12) * 30, mA = (m % 60) * 6;
  const lonely = md.lonely;
  const lightsOn = 1 - lonely * 0.55;
  const smoke = 1 - lonely;
  const ember = 1 - lonely * 0.75;
  const skyTop = dark > 0.5 ? '#0b1638' : '#3b4f8f', skyMid = dark > 0.5 ? '#1c2d63' : '#c86b7a', skyLow = dark > 0.5 ? '#33477e' : '#f4a35f';
  return <svg width={WW} height={WH} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyTop} /><stop offset="0.6" stopColor={skyMid} /><stop offset="1" stopColor={skyLow} /></linearGradient>
      <linearGradient id="pfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c46a43" /><stop offset="1" stopColor="#8e4429" /></linearGradient>
      <radialGradient id="emberg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ff8c2a" stopOpacity="0.75" /><stop offset="1" stopColor="#ff8c2a" stopOpacity="0" /></radialGradient>
      <radialGradient id="bulbg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe3a0" stopOpacity="0.7" /><stop offset="1" stopColor="#ffe3a0" stopOpacity="0" /></radialGradient>
      <linearGradient id="pcloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf6" /><stop offset="1" stopColor="#e9e1cf" /></linearGradient>
    </defs>
    {/* sky */}
    <rect width={WW} height={640} fill="url(#psky)" />
    {dark > 0.3 && Array.from({length: 90}, (_, i) => <circle key={i} cx={hash(i * 3) * WW} cy={hash(i * 5) * 520} r={1.4 + hash(i) * 2.2} fill="#fff" opacity={dark * (0.35 + 0.55 * Math.abs(Math.sin(f * 0.03 + i)))} />)}
    {/* Cruz del Sur */}
    {dark > 0.3 && [[1180, 120], [1215, 170], [1150, 172], [1186, 228], [1205, 196]].map(([x, y], i) => <g key={'cs' + i} opacity={dark}><circle cx={x} cy={y} r={i === 4 ? 3 : 6} fill="#fff" /><circle cx={x} cy={y} r={16} fill="#cfe3ff" opacity={0.2 + 0.1 * Math.sin(f * 0.05 + i)} /></g>)}
    {dark > 0.3 ? <g opacity={dark}><circle cx={2050} cy={150} r={56} fill="#f6f1d5" /><circle cx={2072} cy={138} r={52} fill={skyTop} opacity={0.0} /></g> : <circle cx={1980} cy={420} r={90} fill="#ffd08a" opacity={0.9} />}
    {/* fireworks over the city */}
    {party > 0 && Array.from({length: 7}, (_, i) => { const per = 110 + i * 17; const ph = ((f + i * 37) % per) / per; return <Firework key={'fw' + i} x={300 + ((i * 331) % 1800)} y={120 + (i % 3) * 90} ph={ph * 1.25} col={['#ffd166', '#ef476f', '#06d6a0', '#a0e7ff', '#ff9ff3', '#74ACDF', '#fff'][i]} r={110 + (i % 3) * 30} />; })}
    {party > 0 && Array.from({length: 9}, (_, i) => { const ph = ((f * 0.7 + i * 90) % 700) / 700; return <Lantern key={'lt' + i} x={150 + i * 260} y={620 - ph * 700} s={0.8 - ph * 0.4} f={f} i={i} />; })}
    {/* neighbour roofs / water tanks */}
    <path d="M520,560 L520,470 L700,470 L700,430 L860,430 L860,500 L1080,500 L1080,450 L1300,450 L1300,520 L1500,520 L1500,440 L1900,440 L1900,520 L2400,520 V640 H520 Z" fill={dark > 0.5 ? '#1a2244' : '#6b5a7a'} />
    {[[760, 400], [1420, 470], [2100, 470]].map(([x, y], i) => <g key={'tk' + i} transform={`translate(${x},${y})`}><rect x={-34} y={-46} width={68} height={50} rx={6} fill={dark > 0.5 ? '#26315a' : '#8a7a96'} /><rect x={-26} y={4} width={6} height={30} fill="#333" /><rect x={20} y={4} width={6} height={30} fill="#333" /></g>)}
    {/* back brick wall (medianera) */}
    <rect x={520} y={560} width={1880} height={360} fill="#b4623f" />
    {Array.from({length: 9}, (_, r) => Array.from({length: 32}, (_, c) => <rect key={r + '_' + c} x={520 + c * 60 + (r % 2) * 30} y={560 + r * 40} width={56} height={36} fill="none" stroke="#934a2e" strokeWidth={3} />))}
    {/* ivy */}
    {Array.from({length: 26}, (_, i) => <ellipse key={'iv' + i} cx={560 + hash(i * 7) * 900} cy={590 + hash(i * 11) * 200} rx={34} ry={18} fill="#3f7d4f" opacity={0.85} transform={`rotate(${hash(i) * 60 - 30} ${560 + hash(i * 7) * 900} ${590 + hash(i * 11) * 200})`} />)}
    {/* gate (portón) */}
    <g transform="translate(1560,420)">
      <rect x={-16} y={-16} width={332} height={516} fill="#6b4a32" stroke={INK} strokeWidth={6} />
      <rect width={300} height={484} fill="#101a36" />
      {gate > 0 && <g opacity={gate}><rect width={300} height={484} fill="#1b2a5a" />{Array.from({length: 20}, (_, i) => <circle key={i} cx={hash(i * 9) * 300} cy={hash(i * 4) * 240} r={2} fill="#fff" />)}<path d="M0,300 L80,200 L140,260 L220,150 L300,260 V484 H0 Z" fill="#3b4d7a" /><path d="M200,170 L220,150 L240,175 Z" fill="#fff" /></g>}
      <g transform={`scale(${1 - gate * 0.86},1)`}>
        <rect width={300} height={484} fill="#2f2f38" stroke={INK} strokeWidth={6} />
        {Array.from({length: 9}, (_, i) => <rect key={i} x={18 + i * 31} y={20} width={14} height={444} rx={6} fill="#4a4a58" stroke={INK} strokeWidth={2} />)}
        <rect x={0} y={230} width={300} height={18} fill="#4a4a58" stroke={INK} strokeWidth={3} />
        <circle cx={270} cy={260} r={11} fill="#d4a24a" stroke={INK} strokeWidth={3} />
      </g>
      <g transform="translate(150,-50)"><rect x={-90} y={-26} width={180} height={52} rx={10} fill="#fffdf6" stroke={INK} strokeWidth={4} /><text y={10} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#2f6fb0">PASEN 🎄</text></g>
    </g>
    {/* house back wall (left) */}
    <rect x={0} y={150} width={540} height={770} fill="#f1e3c6" stroke={INK} strokeWidth={6} />
    <rect x={0} y={130} width={560} height={34} fill="#c46a43" stroke={INK} strokeWidth={5} />
    <g transform="translate(70,470)"><rect x={-10} y={-10} width={220} height={460} fill="#7a5230" stroke={INK} strokeWidth={5} /><rect width={200} height={440} fill={dark > 0.5 ? '#ffcf7a' : '#e9b96a'} /><rect width={200} height={440} fill="#5b3a22" opacity={0.0} />
      <g transform="translate(0,0) scale(0.18,1)"><rect width={200} height={440} fill="#7a5230" stroke={INK} strokeWidth={5} /></g>
      <rect x={20} y={20} width={160} height={180} fill="none" stroke="#c48a3a" strokeWidth={4} opacity={0.5} /></g>
    {/* window with mosquitero */}
    <g transform="translate(320,520)"><rect x={-8} y={-8} width={176} height={196} fill="#7a5230" stroke={INK} strokeWidth={5} /><rect width={160} height={180} fill={dark > 0.5 ? '#ffd88f' : '#cfe3ef'} />{Array.from({length: 9}, (_, i) => <line key={i} x1={i * 20} y1={0} x2={i * 20} y2={180} stroke="#7a7a7a" strokeWidth={1} opacity={0.5} />)}{Array.from({length: 10}, (_, i) => <line key={'h' + i} x1={0} y1={i * 20} x2={160} y2={i * 20} stroke="#7a7a7a" strokeWidth={1} opacity={0.5} />)}</g>
    {/* wall clock + thermometer */}
    <g transform="translate(330,330)">
      <circle r={86} fill="#fffdf6" stroke="#5a3a1e" strokeWidth={13} /><circle r={86} fill="none" stroke={INK} strokeWidth={4} />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-70} x2={0} y2={-58} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={8} x2={0} y2={-42} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${hA})`} />
      <line x1={0} y1={10} x2={0} y2={-64} stroke="#e63946" strokeWidth={6} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={9} fill={INK} />
      {chip && <g transform={`translate(0,132) scale(${1 + flash * 0.2})`}><rect x={-90} y={-26} width={180} height={52} rx={14} fill={INK} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={38} fill={flash > 0.2 ? '#ffd166' : '#7ef0b0'}>{fmtClock(m)}</text></g>}
    </g>
    <g transform="translate(150,250)"><rect x={-22} y={-70} width={44} height={150} rx={22} fill="#fffdf6" stroke={INK} strokeWidth={4} /><rect x={-6} y={-50} width={12} height={100} rx={6} fill="#eee" /><rect x={-6} y={50 - tempAt(m) * 2.6} width={12} height={tempAt(m) * 2.6} rx={6} fill="#e63946" /><circle cy={58} r={14} fill="#e63946" stroke={INK} strokeWidth={3} /><text x={34} y={-40} fontFamily="Lilita" fontSize={34} fill="#c1121f">{tempAt(m)}°</text></g>
    {/* parrilla (brick grill) */}
    <g transform="translate(1950,450)">
      <rect x={120} y={-330} width={120} height={340} fill="#a4553a" stroke={INK} strokeWidth={6} />
      {Array.from({length: 8}, (_, r) => <line key={r} x1={120} y1={-300 + r * 40} x2={240} y2={-300 + r * 40} stroke="#7e3d27" strokeWidth={3} />)}
      {smoke > 0 && [0, 1, 2, 3, 4].map((i) => { const ph = ((f * 0.7 + i * 34) % 170) / 170; return <circle key={i} cx={180 + ph * 160 + Math.sin(f * 0.04 + i) * 20} cy={-360 - ph * 260} r={26 + ph * 50} fill="#d8d8e0" opacity={(1 - ph) * 0.5 * smoke} />; })}
      <rect x={-20} y={0} width={420} height={450} fill="#a4553a" stroke={INK} strokeWidth={6} />
      {Array.from({length: 11}, (_, r) => Array.from({length: 7}, (_, c) => <rect key={r + '-' + c} x={-20 + c * 60 + (r % 2) * 30} y={r * 40} width={56} height={36} fill="none" stroke="#7e3d27" strokeWidth={3} />))}
      <rect x={20} y={60} width={340} height={150} fill="#24140e" stroke={INK} strokeWidth={5} />
      <ellipse cx={190} cy={190} rx={220} ry={110} fill="url(#emberg)" opacity={ember * (0.75 + 0.25 * Math.sin(f * 0.25))} />
      {Array.from({length: 14}, (_, i) => <circle key={i} cx={40 + i * 23} cy={190 + (i % 3) * 6} r={8} fill={i % 2 ? '#ff7b2a' : '#ffb347'} opacity={ember * (0.5 + 0.5 * Math.sin(f * 0.2 + i * 1.7))} />)}
      <line x1={20} y1={110} x2={360} y2={110} stroke="#555" strokeWidth={6} />
      {Array.from({length: 12}, (_, i) => <line key={'g' + i} x1={30 + i * 28} y1={100} x2={30 + i * 28} y2={120} stroke="#555" strokeWidth={3} />)}
      {/* meat */}
      {[[60, 90, 'ch'], [110, 90, 'ch'], [160, 90, 'ch'], [240, 86, 'va'], [320, 92, 'mo']].map(([x, y, t], i) => t === 'ch' ? <rect key={i} x={(x as number) - 18} y={(y as number) - 12} width={36} height={22} rx={11} fill={lonely > 0.5 ? '#6e4a3a' : '#a0402a'} stroke={INK} strokeWidth={3} /> : t === 'va' ? <path key={i} d={`M${(x as number) - 50},${y} q50,-26 100,0 q-50,22 -100,0 Z`} fill={lonely > 0.5 ? '#6e4a3a' : '#9b3b26'} stroke={INK} strokeWidth={3} /> : <rect key={i} x={(x as number) - 22} y={(y as number) - 12} width={44} height={22} rx={11} fill="#3a1d1d" stroke={INK} strokeWidth={3} />)}
      {smoke > 0 && [0, 1, 2].map((i) => { const ph = ((f + i * 30) % 90) / 90; return <path key={'st' + i} d={`M${100 + i * 100},${80 - ph * 80} q12,-14 0,-28 q-12,-14 0,-28`} stroke="#fff" strokeWidth={4} fill="none" opacity={(1 - ph) * 0.5 * smoke} />; })}
      <rect x={-40} y={40} width={460} height={22} fill="#8e4429" stroke={INK} strokeWidth={4} />
    </g>
    {/* parra: pergola beams + grape leaves */}
    {[620, 1000, 1380, 1760].map((x) => <rect key={'po' + x} x={x - 12} y={240} width={24} height={680} fill="#7a5230" stroke={INK} strokeWidth={4} />)}
    <rect x={560} y={230} width={1340} height={24} fill="#7a5230" stroke={INK} strokeWidth={4} />
    {Array.from({length: 12}, (_, i) => <rect key={'bm' + i} x={590 + i * 110} y={200} width={16} height={70} fill="#6b4423" stroke={INK} strokeWidth={3} />)}
    {Array.from({length: 46}, (_, i) => { const x = 560 + hash(i * 13) * 1340, y = 200 + hash(i * 17) * 80; return <g key={'lf' + i} transform={`translate(${x},${y}) rotate(${hash(i) * 360 + Math.sin(f * 0.02 + i) * 4})`}><path d="M0,-30 L12,-12 L30,-14 L20,2 L26,20 L6,14 L0,30 L-6,14 L-26,20 L-20,2 L-30,-14 L-12,-12 Z" fill={i % 3 ? '#4f8a3c' : '#3f7d4f'} stroke="#2c5a2a" strokeWidth={2} /></g>; })}
    {[700, 1080, 1460, 1820].map((x, i) => <g key={'gr' + i} transform={`translate(${x},${280 + Math.sin(f * 0.03 + i) * 3})`}>{Array.from({length: 7}, (_, j) => <circle key={j} cx={(j % 3 - 1) * 12 + (j > 5 ? 0 : 0)} cy={Math.floor(j / 3) * 14} r={9} fill="#6a2c70" stroke={INK} strokeWidth={2} />)}</g>)}
    {/* string lights under the parra */}
    {[0, 1].map((row) => <path key={'wr' + row} d={`M560,${270 + row * 30} ${Array.from({length: 7}, (_, i) => `Q${560 + i * 192 + 96},${340 + row * 30} ${560 + (i + 1) * 192},${270 + row * 30}`).join(' ')}`} stroke="#2b2b2b" strokeWidth={3} fill="none" />)}
    {Array.from({length: 2 * 28}, (_, i) => { const row = i % 2, j = Math.floor(i / 2); const x = 580 + j * 48; const ph = ((x - 560) % 192) / 192; const y = 270 + row * 30 + Math.sin(ph * Math.PI) * 62; const on = lightsOn * (0.6 + 0.4 * Math.sin(f * 0.07 + i * 2.3)) * (lonely > 0.5 && i % 3 === 0 ? 0.08 : 1); const col = row ? ['#ffe3a0', '#ffd166'][j % 2] : ['#ff595e', '#74ACDF', '#ffca3a', '#8ac926'][j % 4]; return <g key={'b' + i}><circle cx={x} cy={y + 12} r={30} fill="url(#bulbg)" opacity={on * (dark > 0.4 ? 1 : 0.4)} /><circle cx={x} cy={y + 12} r={9} fill={col} stroke={INK} strokeWidth={2} opacity={0.35 + 0.65 * on} /></g>; })}
    {/* floor tiles */}
    <rect y={900} width={WW} height={450} fill="url(#pfloor)" />
    {Array.from({length: 26}, (_, i) => <line key={'fl' + i} x1={i * 100 - 100} y1={900} x2={i * 140 - 700} y2={1350} stroke="#7a3a22" strokeWidth={3} opacity={0.6} />)}
    {Array.from({length: 6}, (_, i) => <line key={'fh' + i} x1={0} y1={930 + i * i * 14} x2={WW} y2={930 + i * i * 14} stroke="#7a3a22" strokeWidth={3} opacity={0.6} />)}
    {/* pelopincho (little inflatable pool) */}
    <g transform="translate(250,1180)"><ellipse rx={200} ry={60} fill="#2a9df4" stroke={INK} strokeWidth={6} /><ellipse cy={-6} rx={170} ry={44} fill="#7fd1ff" /><path d={`M-120,${-6 + Math.sin(f * 0.08) * 4} q40,-10 80,0 t80,0 t80,0`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.7} /><g transform={`translate(60,${-20 + Math.sin(f * 0.06) * 5}) rotate(${Math.sin(f * 0.04) * 8})`}><ellipse rx={34} ry={14} fill="#ffd166" stroke={INK} strokeWidth={3} /><circle cx={30} cy={-12} r={12} fill="#ffd166" stroke={INK} strokeWidth={3} /><path d="M40,-12 l10,3 l-10,3 Z" fill="#fb8500" /></g></g>
    {/* chairs behind the table */}
    {Array.from({length: 9}, (_, i) => <g key={'c' + i} transform={`translate(${680 + i * 140},700)`}><rect x={-44} y={20} width={88} height={180} rx={10} fill="none" stroke="#e9eef2" strokeWidth={10} /><path d={`M-40,40 H40 M-40,80 H40 M-40,120 H40`} stroke="#e9eef2" strokeWidth={8} /></g>)}
  </svg>;
};
const TableFront: React.FC<{f: number; md: Mood; toast: number}> = ({f, md, toast}) => {
  const lonely = md.lonely > 0.5;
  const flags = ['BR', 'UY', 'MX', 'IT', 'CO', 'PE', 'ES', 'US', 'JP', 'DE', 'FR', 'SE', 'KR', 'CL', 'CA', 'UK'];
  return <svg width={WW} height={WH} style={{position: 'absolute', left: 0, top: 0}}>
    <path d="M600,900 H1880 L1930,960 H550 Z" fill="url(#pcloth)" stroke={INK} strokeWidth={6} />
    <rect x={550} y={958} width={1380} height={120} fill="#fffaf0" stroke={INK} strokeWidth={6} />
    {Array.from({length: 23}, (_, i) => <rect key={i} x={550 + i * 60} y={958} width={30} height={120} fill="#74ACDF" opacity={0.35} />)}
    <path d={`M550,1078 ${Array.from({length: 18}, () => `q38.3,22 76.6,0`).join(' ')}`} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    <rect x={600} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} /><rect x={1850} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} />
    {Array.from({length: 9}, (_, i) => { const x = 660 + i * 140; if (x > 880 && x < 1120) return null; return <g key={i} transform={`translate(${x},928)`}><ellipse rx={44} ry={12} fill="#fff" stroke={INK} strokeWidth={3} /><ellipse rx={28} ry={6} fill="#eee" /><g transform="translate(22,-30) rotate(-4)"><rect x={-26} y={-16} width={52} height={32} rx={3} fill="#fffdf6" stroke={INK} strokeWidth={2.5} /><g transform="translate(-18,-10)"><svg width={36} height={20} viewBox="0 0 36 20"><Flag c={flags[i % flags.length]} w={36} h={20} /></svg></g></g><Glass x={-30} y={4} fill={lonely ? 0.15 : 0.7} bub={!lonely} f={f + i * 7} s={0.75} /></g>; })}
    {/* vitel toné */}
    <g transform="translate(720,912)"><ellipse rx={92} ry={24} fill="#f4f1ea" stroke={INK} strokeWidth={5} />{Array.from({length: 6}, (_, i) => <ellipse key={i} cx={-60 + i * 24} cy={-8} rx={20} ry={10} fill="#e9d9b0" stroke="#b39a66" strokeWidth={2} />)}<path d="M-70,-12 q70,-18 140,0" stroke="#f3e7c4" strokeWidth={14} fill="none" />{[-40, 0, 40].map((x) => <circle key={x} cx={x} cy={-14} r={4} fill="#4f7a3a" />)}</g>
    {/* pan dulce */}
    <g transform="translate(1600,912)"><ellipse rx={70} ry={18} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M-56,-4 Q-60,-90 0,-96 Q60,-90 56,-4 Z" fill="#d9a066" stroke={INK} strokeWidth={5} /><path d="M-50,-60 Q0,-112 50,-60 Q0,-80 -50,-60 Z" fill="#8a4b20" />{Array.from({length: 9}, (_, i) => <circle key={i} cx={-36 + (i % 3) * 30 + (i > 5 ? 8 : 0)} cy={-46 + Math.floor(i / 3) * 14} r={5} fill={['#c1121f', '#2a9d5c', '#ffd166'][i % 3]} />)}</g>
    {/* garrapiñadas cone + ensalada */}
    <g transform="translate(1440,918)"><path d="M-30,-60 L30,-60 L0,10 Z" fill="#fffdf6" stroke={INK} strokeWidth={4} />{Array.from({length: 6}, (_, i) => <circle key={i} cx={-18 + (i % 3) * 18} cy={-66 - Math.floor(i / 3) * 12} r={9} fill="#b86a2a" stroke={INK} strokeWidth={2} />)}</g>
    <g transform="translate(870,918)"><path d="M-70,-30 Q0,30 70,-30 Z" fill="#fffdf6" stroke={INK} strokeWidth={4} />{Array.from({length: 8}, (_, i) => <circle key={i} cx={-50 + i * 14} cy={-34 - (i % 2) * 8} r={10} fill={['#e63946', '#8ac926', '#ffd166'][i % 3]} stroke={INK} strokeWidth={2} />)}</g>
    {/* sidra in ice bucket */}
    <g transform="translate(1185,918)"><path d="M-60,-50 H60 L50,10 H-50 Z" fill="#c9d6df" stroke={INK} strokeWidth={4} />{[-24, 24].map((x, i) => <g key={i} transform={`translate(${x},-50) rotate(${i ? 10 : -10})`}><rect x={-12} y={-90} width={24} height={90} rx={8} fill="#2f6b3a" stroke={INK} strokeWidth={3} /><rect x={-6} y={-120} width={12} height={34} fill="#2f6b3a" stroke={INK} strokeWidth={3} /><rect x={-8} y={-128} width={16} height={12} fill="#d4a24a" stroke={INK} strokeWidth={2} /><rect x={-12} y={-60} width={24} height={26} fill="#fffdf6" /><text y={-42} textAnchor="middle" fontFamily="Lilita" fontSize={11} fill="#c1121f">SIDRA</text></g>)}{Array.from({length: 5}, (_, i) => <rect key={i} x={-52 + i * 22} y={-58} width={18} height={14} rx={3} fill="#e8f6ff" stroke="#9cc" strokeWidth={2} />)}</g>
    {/* the two toast glasses in front of Argentina */}
    {toast === 0 && <><Glass x={1060} y={918} fill={lonely ? 0.5 : 0.75} bub={!lonely} f={f} s={1.1} /><Glass x={1110} y={918} fill={0} bub={false} f={f} s={1.1} /></>}
    {/* chairs in front */}
    {[700, 1000, 1500, 1800].map((x, i) => <g key={i} transform={`translate(${x},1200)`}><rect x={-60} y={-130} width={120} height={180} rx={14} fill="none" stroke="#e9eef2" strokeWidth={14} /><path d="M-56,-90 H56 M-56,-40 H56 M-56,10 H56" stroke="#e9eef2" strokeWidth={10} /></g>)}
  </svg>;
};

// ---------------------------------------------------------------- video call panel
const PX = 1000, PY = 150, PW = 880, PH = 600;
const CallBG: React.FC<{c: string; f: number}> = ({c, f}) => {
  const sun = <g><circle cx={720} cy={110} r={64} fill="#ffd166" /><circle cx={720} cy={110} r={90 + 6 * Math.sin(f * 0.1)} fill="#ffd166" opacity={0.25} /></g>;
  const night = (col: string) => <g><rect width={PW} height={PH} fill={col} />{Array.from({length: 30}, (_, i) => <circle key={i} cx={hash(i * 3) * PW} cy={hash(i * 5) * 260} r={1.5 + hash(i) * 2} fill="#fff" opacity={0.5 + 0.4 * Math.sin(f * 0.05 + i)} />)}</g>;
  switch (c) {
    case 'BR': return <g>{night('#1c2a66')}{Array.from({length: 3}, (_, i) => { const ph = ((f + i * 40) % 120) / 120; return <Firework key={i} x={520 + i * 120} y={110 + i * 30} ph={ph * 1.2} col={['#ffd166', '#06d6a0', '#ff9ff3'][i]} r={70} />; })}
      <path d="M420,330 Q470,140 540,130 Q590,150 600,270 Q640,220 680,330 Z" fill="#26384f" /><rect y={320} width={PW} height={110} fill="#1b4f8a" />{Array.from({length: 6}, (_, i) => <path key={i} d={`M${((i * 160 + f * 2) % 1000) - 100},${360 + (i % 2) * 30} q40,-12 80,0`} stroke="#bfe6ff" strokeWidth={4} fill="none" />)}<rect y={420} width={PW} height={180} fill="#e9cf98" />
      {[[640, 520], [760, 540]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><rect x={-4} y={-150} width={8} height={150} fill="#7a5230" /><path d="M0,-150 q-60,10 -80,50 M0,-150 q60,10 80,50 M0,-150 q-30,-30 -70,-20 M0,-150 q30,-30 70,-20" stroke="#2a7d4f" strokeWidth={12} fill="none" strokeLinecap="round" /></g>)}</g>;
    case 'UY': return <g>{night('#2a2a5e')}<rect y={420} width={PW} height={180} fill="#6b8f4a" /><g transform="translate(600,300)"><rect x={-110} y={60} width={220} height={140} fill="#9b4a2f" stroke={INK} strokeWidth={5} /><rect x={-100} y={40} width={200} height={30} fill="#333" stroke={INK} strokeWidth={4} />{Array.from({length: 5}, (_, i) => <rect key={i} x={-90 + i * 38} y={28} width={30} height={16} rx={8} fill="#a0402a" stroke={INK} strokeWidth={2} />)}{[0, 1, 2].map((i) => { const ph = ((f + i * 30) % 90) / 90; return <circle key={i} cx={Math.sin(f * 0.05 + i) * 20} cy={10 - ph * 140} r={16 + ph * 26} fill="#ccc" opacity={(1 - ph) * 0.5} />; })}</g>
      <g transform="translate(780,500)"><path d="M-22,0 Q-30,-50 0,-56 Q30,-50 22,0 Z" fill="#8a5a2b" stroke={INK} strokeWidth={4} /><rect x={-3} y={-90} width={6} height={44} fill="#c0c0c0" stroke={INK} strokeWidth={2} transform="rotate(12)" /><ellipse cx={0} cy={-54} rx={20} ry={6} fill="#4f8a3c" /></g></g>;
    case 'MX': return <g><rect width={PW} height={PH} fill="#20194a" />{[0, 1].map((r) => <g key={r}><path d={`M0,${50 + r * 70} Q440,${110 + r * 70} 880,${50 + r * 70}`} stroke="#333" strokeWidth={2} fill="none" />{Array.from({length: 11}, (_, i) => <path key={i} d={`M${i * 82 + 10},${52 + r * 70 + Math.sin(i / 10 * Math.PI) * 50} h56 v40 l-28,12 l-28,-12 Z`} fill={['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#ff9ff3'][(i + r) % 5]} opacity={0.9} transform={`rotate(${Math.sin(f * 0.06 + i) * 4} ${i * 82 + 38} ${60 + r * 70})`} />)}</g>)}
      <g transform={`translate(640,${250 + Math.sin(f * 0.08) * 20}) rotate(${Math.sin(f * 0.05) * 12})`}><line x1={0} y1={-200} x2={0} y2={-60} stroke="#ddd" strokeWidth={3} /><circle r={70} fill="#ff9f1c" stroke={INK} strokeWidth={5} />{Array.from({length: 7}, (_, i) => { const a = (i / 7) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 60},${Math.sin(a) * 60} L${Math.cos(a) * 130},${Math.sin(a) * 130} L${Math.cos(a + 0.3) * 60},${Math.sin(a + 0.3) * 60} Z`} fill={['#e63946', '#ffd166', '#06d6a0', '#118ab2'][i % 4]} stroke={INK} strokeWidth={4} />; })}</g>
      <rect y={480} width={PW} height={120} fill="#5b3a22" />{Array.from({length: 6}, (_, i) => <g key={i} transform={`translate(${470 + i * 70},520)`}><path d="M-22,0 L22,0 L14,-34 L-14,-34 Z" fill="#e9c46a" stroke={INK} strokeWidth={3} /></g>)}</g>;
    case 'IT': return <g><rect width={PW} height={PH} fill="#f3e3c3" />{Array.from({length: 10}, (_, i) => <rect key={i} x={0} y={i * 60} width={PW} height={30} fill="#efd9b0" />)}<rect y={430} width={PW} height={170} fill="#7a4a2a" />
      <g transform="translate(560,300)"><rect x={-200} y={60} width={400} height={120} rx={30} fill="#c1121f" stroke={INK} strokeWidth={6} /><rect x={-220} y={20} width={60} height={160} rx={24} fill="#a00f1a" stroke={INK} strokeWidth={5} /><rect x={160} y={20} width={60} height={160} rx={24} fill="#a00f1a" stroke={INK} strokeWidth={5} /></g>
      {[[700, 470, 1], [780, 480, 0.8], [740, 420, 0.7]].map(([x, y, s], i) => <g key={i} transform={`translate(${x},${y}) scale(${s})`}><path d="M-40,0 Q-44,-70 0,-74 Q44,-70 40,0 Z" fill="#d9a066" stroke={INK} strokeWidth={4} /><path d="M-36,-46 Q0,-90 36,-46 Q0,-60 -36,-46 Z" fill="#8a4b20" /><rect x={-44} y={-6} width={88} height={14} fill="#2a9d5c" /></g>)}
      <text x={720} y={110} textAnchor="middle" fontFamily="Lilita" fontSize={50} fill="#c1121f" opacity={0.5 + 0.5 * Math.sin(f * 0.1)}>Z z z</text></g>;
    case 'CO': return <g>{night('#141a3e')}{Array.from({length: 5}, (_, r) => <path key={r} d={`M0,${60 + r * 70} Q440,${120 + r * 70} 880,${60 + r * 70}`} stroke="#333" strokeWidth={2} fill="none" />)}
      {Array.from({length: 5 * 16}, (_, i) => { const r = Math.floor(i / 16), j = i % 16; const x = j * 56 + 20; const y = 60 + r * 70 + Math.sin((x / 880) * Math.PI) * 60; const on = 0.5 + 0.5 * Math.sin(f * 0.12 + i * 1.3); const col = ['#ffd166', '#ef476f', '#06d6a0', '#74c0fc', '#ff9ff3'][(i + r) % 5]; return <g key={i}><circle cx={x} cy={y + 8} r={16} fill={col} opacity={on * 0.3} /><circle cx={x} cy={y + 8} r={6} fill={col} opacity={0.4 + 0.6 * on} /></g>; })}
      <rect y={460} width={PW} height={140} fill="#2b2140" />{Array.from({length: 9}, (_, i) => <g key={i} transform={`translate(${450 + i * 45},500)`}><rect x={-6} y={-30} width={12} height={30} fill="#fffdf0" /><ellipse cy={-38} rx={6 + Math.sin(f * 0.4 + i) * 1.5} ry={10} fill="#ffb703" /></g>)}
      <g transform="translate(760,560)"><ellipse rx={80} ry={16} fill="#fff" stroke={INK} strokeWidth={3} />{Array.from({length: 5}, (_, i) => <circle key={i} cx={-48 + i * 24} cy={-14} r={16} fill="#e0a64a" stroke={INK} strokeWidth={3} />)}</g></g>;
    case 'PE': return <g><rect width={PW} height={PH} fill="#f2d7a8" /><rect y={430} width={PW} height={170} fill="#8a5a3a" />
      <g transform="translate(600,430)"><path d="M-150,0 L-130,-200 H130 L150,0 Z" fill="#5b5b6b" stroke={INK} strokeWidth={6} /><ellipse cy={-200} rx={132} ry={26} fill="#5a2d14" stroke={INK} strokeWidth={5} />{[0, 1, 2, 3].map((i) => { const ph = ((f + i * 25) % 100) / 100; return <path key={i} d={`M${-60 + i * 40},${-220 - ph * 120} q16,-20 0,-40 q-16,-20 0,-40`} stroke="#fff" strokeWidth={6} fill="none" opacity={(1 - ph) * 0.7} />; })}<g transform={`rotate(${Math.sin(f * 0.1) * 20} 40 -200)`}><rect x={30} y={-330} width={14} height={150} fill="#8a5a2b" /></g></g>
      {[[790, 500], [820, 440], [770, 380]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><rect x={-46} y={-50} width={92} height={60} fill="#c1121f" stroke={INK} strokeWidth={3} /><text y={-14} textAnchor="middle" fontFamily="Lilita" fontSize={16} fill="#ffd166">PANETÓN</text></g>)}
      <text x={130} y={90} fontFamily="Lilita" fontSize={44} fill="#c1121f">🌡 30°C</text></g>;
    case 'ES': return <g>{night('#0e1430')}<rect y={420} width={PW} height={180} fill="#3a2f5a" /><rect x={418} y={270} width={34} height={260} rx={10} fill="#7a4a2a" stroke={INK} strokeWidth={5} /><rect x={848} y={340} width={26} height={190} rx={8} fill="#7a4a2a" stroke={INK} strokeWidth={5} /><rect x={440} y={380} width={420} height={140} rx={20} fill="#e9e1cf" stroke={INK} strokeWidth={5} /><rect x={540} y={372} width={320} height={150} rx={22} fill="#c1121f" stroke={INK} strokeWidth={5} /><rect x={540} y={372} width={60} height={150} fill="#f6b40e" opacity={0.9} /><rect x={456} y={350} width={100} height={64} rx={22} fill="#fffdf6" stroke={INK} strokeWidth={4} /><text x={760} y={330} fontFamily="Lilita" fontSize={46} fill="#a0c4ff" opacity={0.5 + 0.5 * Math.sin(f * 0.1)}>Z z z</text>
      <g transform="translate(690,140)"><rect x={-110} y={-50} width={220} height={100} rx={16} fill="#111" stroke="#555" strokeWidth={4} /><text y={22} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill="#ff4d4d" opacity={(f % 60) < 40 ? 1 : 0.4}>03:00</text></g>
      <g transform={`translate(600,280) rotate(${-6 + Math.sin(f * 0.08) * 4})`}><rect x={-110} y={-45} width={220} height={90} rx={6} fill="#f6e7c1" stroke={INK} strokeWidth={4} /><text y={-8} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill="#8a4b20">LOTERÍA DE NAVIDAD</text><text y={28} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#c1121f">Nº 04536 ★</text></g></g>;
    case 'US': return <g><rect width={PW} height={PH} fill="#9fb3c8" /><path d={`M0,${300 + Math.sin(f * 0.02) * 4} Q220,220 440,280 T880,240 V600 H0 Z`} fill="#f4f8fc" stroke="#b8c7dc" strokeWidth={5} />
      <g transform="translate(560,180)"><rect x={-150} y={-20} width={300} height={420} fill="#5a3a22" stroke={INK} strokeWidth={6} /><path d="M-150,180 Q0,120 150,170 V400 H-150 Z" fill="#fff" stroke="#b8c7dc" strokeWidth={4} /><circle cx={110} cy={200} r={10} fill="#d4a24a" /></g>
      {Array.from({length: 40}, (_, i) => <circle key={i} cx={(hash(i) * PW + f * 2) % PW} cy={(hash(i * 3) * PH + f * (2 + hash(i) * 2)) % PH} r={3 + hash(i * 5) * 4} fill="#fff" />)}
      <text x={780} y={90} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#1d4e89">−12°C</text></g>;
  }
  return <rect width={PW} height={PH} fill="#334" />;
};
const CallPanel: React.FC<{f: number}> = ({f}) => {
  const w = WINS.find((w) => f >= w.a && f < w.b + 30);
  if (!w) return null;
  const k = f - w.a, out = f - w.b;
  const inU = w.arrive ? back((k - 50) / 18) : back(k / 14);
  const ring = w.arrive && k < 60;
  let sc = inU, x = 0, rot = 0;
  if (out > 0) { const u = eIO(out / 30); sc = lerp(1, 0.2, u); x = lerp(0, 700, u); rot = lerp(0, 12, u); }
  const A = amp(w.c, f); const st = sty(w.c);
  const secs = Math.max(0, Math.floor((f - (w.a + 60)) / 60));
  const acc = (ACC[w.c] || []).concat(w.c === 'US' ? ['snowcap'] : []);
  const idle: Expr = w.c === 'ES' ? 'smug' : w.c === 'IT' ? 'calm' : 'normal';
  return <>
    {ring && <div style={{position: 'absolute', left: 1240, top: 300, transform: `rotate(${Math.sin(f * 1.3) * 14}deg) scale(${back(k / 10)})`}}>
      <div style={{width: 200, height: 200, borderRadius: 100, background: '#2ecc71', border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 ${18 + (k % 20)}px rgba(46,204,113,${0.35 - (k % 20) / 60})`}}>
        <svg width={110} height={110} viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="#fff" /></svg>
      </div>
      <div style={{marginTop: 14, width: 200, textAlign: 'center', fontFamily: 'Lilita', fontSize: 40, color: '#fff', WebkitTextStroke: `2px ${INK}`, whiteSpace: 'nowrap', display: 'flex', justifyContent: 'center'}}>{NAME[w.c].toUpperCase()}</div>
    </div>}
    {!ring && <div style={{position: 'absolute', left: PX - 18, top: PY - 64, width: PW + 36, height: PH + 120, transform: `translateX(${x}px) scale(${sc}) rotate(${rot}deg)`, transformOrigin: '70% 50%'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: '#15151f', border: `6px solid ${INK}`, boxShadow: '0 30px 60px rgba(0,0,0,.5)'}} />
      <div style={{position: 'absolute', left: 30, top: 12, right: 30, height: 40, display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#fff'}}>
        <div style={{width: 14, height: 14, borderRadius: 7, background: (f % 50) < 25 ? '#ff3b30' : '#7a1a14'}} />VIDEOLLAMADA
        <FlagDot c={w.c} s={30} /><span>{NAME[w.c].toUpperCase()}</span>
        <span style={{marginLeft: 'auto', fontFamily: 'Lilita', color: '#7ef0b0'}}>{`0${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`}</span>
      </div>
      <div style={{position: 'absolute', left: 18, top: 58, width: PW, height: PH, borderRadius: 24, overflow: 'hidden'}}>
        <svg width={PW} height={PH}><CallBG c={w.c} f={f} /></svg>
        <div style={{position: 'absolute', left: 300 - 140 * 2.2, top: 420 - 140 * 2.2 + Math.sin(f * st.sp + st.ph) * st.amp * 0.6}}>
          <div style={{width: 140 * 4.4, height: 140 * 4.4}}><Ball c={w.c} r={140} e={A > 0.05 ? 'happy' : idle} t={f} look={-0.6} sx={1 - A * 0.06} sy={1 + A * 0.09} rot={Math.sin(f * st.sp * 0.7 + st.ph) * st.tilt + A * 6 * Math.sin(f * 0.4)} acc={acc} blinkSeed={4} /></div>
        </div>
        <div style={{position: 'absolute', right: 16, top: 16, width: 170, height: 120, borderRadius: 14, overflow: 'hidden', background: '#c46a43', border: '3px solid #fff'}}>
          <div style={{position: 'absolute', left: 85 - 50 * 2.2, top: 70 - 50 * 2.2}}><div style={{width: 220, height: 220}}><Ball c="AR" r={50} e={'normal'} t={f} look={-0.3} acc={ACC.AR} blinkSeed={1} /></div></div>
        </div>
      </div>
      <div style={{position: 'absolute', left: PW / 2 - 30, bottom: 6, width: 72, height: 44, borderRadius: 22, background: '#ff3b30', border: `4px solid ${INK}`}} />
    </div>}
  </>;
};
export const callerBubbleAnchor = {x: PX + 300, y: PY + 230};
export const callActive = (f: number) => WINS.find((w) => f >= w.a + 60 && f < w.b);

// ---------------------------------------------------------------- HUD
const cancelsAt = (f: number) => {
  let n = WINS.filter((w) => w.arrive && f >= w.b + 10).length;
  const ms = SCENES.find((s) => s.type === 'msgs');
  if (ms && f >= ms.start) n += Math.min(5, Math.max(0, Math.floor((f - ms.start - 50) / 42) + 1));
  return n;
};
const clScene = SCENES.find((s) => s.p.enter === 'CL');
const crowdScene = SCENES.find((s) => s.p.crowd);
export const guestsAt = (f: number) => {
  if (crowdScene && f >= crowdScene.start + 40) return Math.min(195, 1 + Math.floor(eOut((f - crowdScene.start - 40) / 120) * 194));
  if (clScene && f >= clScene.start + 50) return 1;
  return 0;
};
const firstToast = LINES.find((l) => l.o.toast === 1);
export const HUD: React.FC<{f: number; cold?: boolean}> = ({f, cold}) => {
  const g = guestsAt(f), {m, flash} = clockAt(f);
  const day = m >= 24 * 60 ? '25' : '24';
  const n = cancelsAt(f);
  const lastC = (() => { for (let t = f; t > f - 30; t--) if (cancelsAt(t - 1) < cancelsAt(t)) return f - t; return 99; })();
  const bump = lastC < 20 ? 1 + 0.25 * Math.sin((lastC / 20) * Math.PI) : 1;
  const gb = g > 0 && g < 195 ? 1.08 : 1;
  const toast = firstToast && f >= firstToast.start + 30;
  return <>
    <div style={{position: 'absolute', right: 30, top: 26, width: 330, padding: '10px 18px 8px', borderRadius: 14, background: '#121212', border: '4px solid #3a3a3a', boxShadow: '0 8px 20px rgba(0,0,0,.5), inset 0 0 18px rgba(0,0,0,.8)'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, lineHeight: 1.05, color: g ? '#3ddc84' : '#ff4d4d', letterSpacing: 1.5}}>INVITADOS<br />EN EL PATIO</div>
        <div style={{fontFamily: 'Lilita', fontSize: 62, lineHeight: 1, color: g ? '#3ddc84' : '#ff4d4d', textShadow: `0 0 14px ${g ? 'rgba(61,220,132,.7)' : 'rgba(255,77,77,.7)'}`, transform: `scale(${gb})`}}>{g}<span style={{fontSize: 28, opacity: 0.6}}>/195</span></div>
      </div>
    </div>
    <div style={{position: 'absolute', left: 30, top: 26, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 18px 8px 10px', borderRadius: 14, background: 'rgba(255,253,246,.95)', border: `4px solid ${INK}`, boxShadow: '0 6px 0 rgba(27,20,48,.45)', transform: `scale(${1 + flash * 0.1})`, transformOrigin: 'left top'}}>
      <div style={{width: 62, borderRadius: 8, overflow: 'hidden', border: `3px solid ${INK}`, textAlign: 'center'}}><div style={{background: '#2f6fb0', color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 15}}>DIC</div><div style={{fontFamily: 'Lilita', fontSize: 30, lineHeight: 1.1, color: INK}}>{day}</div></div>
      <div style={{fontFamily: 'Lilita', fontSize: 40, color: flash > 0.2 ? '#c1121f' : INK}}>{fmtClock(m)}</div>
      <div style={{fontFamily: 'Lilita', fontSize: 30, color: '#e63946', marginLeft: 4}}>🌡{tempAt(m)}°C</div>
    </div>
    {!cold && <div style={{position: 'absolute', right: 30, bottom: 26, width: 310, transform: 'rotate(-2deg)'}}>
      <div style={{background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 12, padding: '10px 16px 8px', boxShadow: '0 8px 0 rgba(27,20,48,.5)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 36px, rgba(80,120,200,.18) 36px 38px)'}}>
        <div style={{fontFamily: 'Lilita', fontSize: 25, color: '#2f6fb0', textAlign: 'center'}}>ASADO DE NOCHEBUENA</div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: INK}}><span style={{color: '#2a9d8f'}}>✔ Dijeron que sí</span><span style={{fontFamily: 'Lilita', fontSize: 30}}>195</span></div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: INK}}><span style={{color: '#c1121f'}}>✘ Cancelaron</span><span style={{fontFamily: 'Lilita', fontSize: 30, color: '#c1121f', transform: `scale(${bump})`}}>{n}</span></div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: INK}}><span>🥂 Brindis</span><span style={{fontFamily: 'Lilita', fontSize: 30, color: toast ? '#2a9d8f' : '#c1121f'}}>{toast ? '✔' : '✘'}</span></div>
      </div>
    </div>}
  </>;
};

// ---------------------------------------------------------------- crowd entry paths (each with its own gait and speed)
const crowdEnter = (c: string, k: number, tx: number, ty: number) => {
  const i = CROWD.indexOf(c); const d0 = 6 + i * 5;
  const speed = ({UY: 60, PE: 64, DE: 70, JP: 36, MX: 30, BR: 26, CO: 28, ES: 46, US: 40, IT: 50, KR: 26, FR: 56, SE: 58} as any)[c] || 40;
  const u = clamp((k - d0) / speed);
  const sx = 1710, sy = 700;
  let x = lerp(sx, tx, c === 'JP' ? Math.floor(u * 5) / 5 + eOut((u * 5) % 1) / 5 : c === 'DE' || c === 'UY' || c === 'PE' ? eIO(u) : eOut(u)), y = lerp(sy, ty, eOut(u));
  let rot = 0;
  if (c === 'MX' || c === 'CO') y -= Math.sin(u * Math.PI) * 320;
  if (c === 'BR') rot = (1 - u) * -360;
  if (c === 'KR') rot = (1 - eOut(u)) * 540;
  if (c === 'ES' || c === 'US' || c === 'SE') y -= Math.abs(Math.sin(u * Math.PI * 3)) * 70 * (1 - u);
  if (c === 'IT') rot = Math.sin(u * Math.PI * 4) * 20 * (1 - u);
  return {x, y, rot, vis: k >= d0};
};

// ---------------------------------------------------------------- the patio scene
export const Room: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p, k = f - s.start;
  const md = moodAt(s, f);
  const cam = camAt(s, f);
  const lastL = lineAt(f);
  const cast: string[] = p.cast || [];
  const crowd = !!p.crowd, final = !!p.final;
  const clIn = cast.includes('CL');
  const ent = p.enter === 'CL' ? eOut((k - 10) / 80) : 1;
  const gate = crowd && !final ? Math.min(1, Math.sin(clamp(k / 150) * Math.PI) * 1.6) : p.enter === 'CL' ? Math.min(1, Math.sin(clamp(k / 90) * Math.PI) * 1.5) : 0;
  const exprO = lastOpt(f, 'expr');
  let eAR: Expr = (exprO.v as Expr) || 'happy';
  if (crowd) eAR = final ? 'happy' : 'laugh';
  if (lastL && lastL.spk !== 'AR' && f < lastL.end + 30 && WINS.some((w) => w.c === lastL.spk) && !crowd) eAR = (exprO.v === 'angry' || exprO.v === 'shock') ? exprO.v : 'normal';
  const inCall = !!callActive(f);
  let lookAR = inCall ? 1 : 0.2;
  if (lastL && (lastL.spk === 'CL' || crowd)) lookAR = 1;
  const hop = optAt(f, 'hop', s.start, s.end); const hopY = hop.v && f - hop.at < 36 ? -Math.sin(((f - hop.at) / 36) * Math.PI) * 60 : 0;
  const ph = lastOpt(f, 'phone'); const phK = ph.v && lastL && lastL.o.phone ? f - ph.at : -1;
  const tst = optAt(f, 'toast', s.start, s.end); const tK = tst.v ? f - tst.at : -1;
  const sadToast = lastL && lastL.o.cam === 'close' && lastL.text.startsWith('Bueno... brindo') ? f - lastL.start : -1;
  const party = (md.party + md.warm) > 0.5 ? 1 : 0;
  const sat = md.lonely * 0.45;
  const actors: any[] = [];
  const [ax, ay, ar] = POS.AR;
  actors.push({a: {c: 'AR', x: ax, y: ay + hopY, r: ar, e: eAR, look: lookAR, lookY: md.lonely > 0.5 ? 0.4 : 0}, ex: {}});
  if (clIn) {
    const [cx, cy, cr] = POS.CL;
    const x = lerp(1710, cx, ent), y = lerp(660, cy, ent) - Math.abs(Math.sin(ent * Math.PI * 2)) * 30 * (1 - ent);
    const eCL: Expr = crowd ? 'laugh' : lastL && lastL.spk === 'CL' && f < lastL.end + 20 ? 'happy' : 'calm';
    actors.push({a: {c: 'CL', x, y, r: cr, e: eCL, look: -1}, ex: {acc: ['scarf'].concat(p.enter === 'CL' || (k < 600 && !crowd && s.i === (clScene ? clScene.i : -1)) ? ['beanie', 'snowcap'] : [])}});
  }
  if (crowd) for (const c of CROWD) {
    const [tx, ty, r] = POS[c];
    const en = crowdScene && s.start === crowdScene.start ? crowdEnter(c, k, tx, ty) : {x: tx, y: ty, rot: 0, vis: true};
    if (!en.vis) continue;
    actors.push({a: {c, x: en.x, y: en.y, r, e: (['DE', 'UY', 'JP', 'SE'].includes(c) ? 'happy' : 'laugh') as Expr, look: en.x > 1200 ? -1 : 1}, ex: {rot: en.rot, acc: ACC[c] || []}, fo: CROWD.indexOf(c) * 11});
  }
  const back_ = actors.filter((x) => x.a.y < 1000), front = actors.filter((x) => x.a.y >= 1000);
  let bub: any = null;
  if (lastL && lastL.spk !== 'N' && lastL.spk !== 'ALL' && f <= lastL.end + 26) {
    const ac = actors.find((x) => x.a.c === lastL.spk);
    if (ac) { const sp = toScreen(cam, ac.a.x, ac.a.y - ac.a.r * 1.2); if (sp.x > 40 && sp.x < W - 40 && sp.y > 60 && sp.y < H) bub = {x: sp.x, y: sp.y}; else bub = {x: 520, y: 1000}; }
    else if (inCall || WINS.some((w) => w.c === lastL.spk && f >= w.a && f < w.b + 30)) bub = {x: callerBubbleAnchor.x, y: callerBubbleAnchor.y};
    else bub = {x: 520, y: 1000};
  }
  // toast: Argentina (and Chile) lift glasses
  const raise = tK >= 0 ? eOut(tK / 18) : sadToast >= 0 ? eOut(sadToast / 18) : 0;
  const tint = md.night * 0.2 + md.lonely * 0.42 + md.party * 0.05 + md.warm * 0.08;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#140c10'}}>
    <AbsoluteFill style={{filter: sat > 0.02 ? `saturate(${1 - sat})` : undefined}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: WH, transformOrigin: '0 0', transform: `translate(${W / 2 - cam.x * cam.z}px,${H / 2 - cam.y * cam.z}px) scale(${cam.z})`}}>
        <Patio f={f} s={s} md={md} gate={gate} chip={cam.shot === 'clock'} party={party} />
        {back_.map((x) => <Char key={x.a.c} a={x.a} f={f + (x.fo || 0)} ex={x.ex} />)}
        <TableFront f={f} md={md} toast={raise > 0 || clIn ? 1 : 0} />
        {(raise > 0 || clIn) && <svg width={WW} height={WH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <Glass x={ax + 120} y={918 - raise * 120} fill={md.lonely > 0.5 ? 0.5 : 0.8} bub={md.lonely < 0.5} f={f} s={1.2} />
          {clIn && <Glass x={POS.CL[0] - 120} y={918 - (tK >= 0 ? raise : 0) * 120} fill={0.8} bub f={f + 9} s={1.2} />}
          {!clIn && <Glass x={ax + 175} y={918} fill={0} bub={false} f={f} s={1.2} />}
        </svg>}
        {front.map((x) => <Char key={x.a.c} a={x.a} f={f + (x.fo || 0)} ex={x.ex} />)}
        {phK >= 0 && <div style={{position: 'absolute', left: POS.CL[0] + 80, top: POS.CL[1] - 260, transform: `rotate(6deg) scale(${back(phK / 12)})`}}>
          <div style={{width: 200, height: 330, borderRadius: 26, background: '#111', border: `5px solid ${INK}`, padding: 10, boxSizing: 'border-box'}}>
            <div style={{width: '100%', height: '100%', borderRadius: 16, background: 'linear-gradient(180deg,#1b2a5a,#3b4d7a)', position: 'relative', overflow: 'hidden'}}>
              <svg width={170} height={240} style={{position: 'absolute', left: 5, top: 20}}><path d="M0,200 L50,90 L80,130 L120,50 L170,150 V240 H0 Z" fill="#dfe6f2" /><path d="M110,70 L120,50 L132,74 Z M40,110 L50,90 L60,110 Z" fill="#fff" /><g transform="translate(86,150)"><rect x={-3} y={-40} width={6} height={40} fill="#555" /><rect x={-14} y={-34} width={28} height={6} fill="#555" /></g></svg>
              <div style={{position: 'absolute', left: 10, bottom: 12, fontFamily: 'Lilita', fontSize: 26, color: '#ff4d6d'}}>♥ {Math.min(9999, Math.floor(eOut(phK / 120) * 1950) * 5)}</div>
            </div>
          </div>
        </div>}
      </div>
      <AbsoluteFill style={{background: `rgba(${party ? '255,170,110' : '18,26,80'},${tint})`, mixBlendMode: 'multiply'}} />
      {md.eve + md.warm > 0 && <AbsoluteFill style={{background: `rgba(255,150,60,${0.16 * md.eve + 0.14 * md.warm})`, mixBlendMode: 'soft-light'}} />}
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) ${md.lonely > 0.5 ? 30 : 50}%, rgba(10,4,12,${0.3 + md.lonely * 0.32}) 100%)`}} />
    </AbsoluteFill>
    {tK >= 0 && tK < 40 && lastL && lastL.o.toast && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; const sp = toScreen(cam, (ax + POS.CL[0]) / 2, 790); const d = eOut(tK / 30) * 90; return <line key={i} x1={sp.x + Math.cos(a) * d * 0.5} y1={sp.y + Math.sin(a) * d * 0.5} x2={sp.x + Math.cos(a) * d} y2={sp.y + Math.sin(a) * d} stroke="#ffd166" strokeWidth={5} opacity={1 - tK / 40} strokeLinecap="round" />; })}</svg>}
    {crowd && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 60}, (_, i) => { const x = (hash(i) * W + Math.sin(f / 40 + i) * 40) % W; const y = (hash(i * 9) * H + f * (2 + hash(i * 4) * 3)) % H; return <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={['#74ACDF', '#ffffff', '#ffd166', '#06d6a0', '#e63946'][i % 5]} transform={`rotate(${f * 4 + i * 37} ${x + 6} ${y + 10})`} />; })}</svg>}
    <CallPanel f={f} />
    {bub && lastL && <Bubble l={lastL} f={f} x={bub.x} y={bub.y} />}
    <HUD f={f} cold={!!p.cold} />
    {p.chap && k < 100 && <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', transform: `scale(${back(k / 12) * clamp((100 - k) / 12)}) rotate(-4deg)`, fontFamily: 'Lilita', fontSize: 170, color: '#ffd166', WebkitTextStroke: `7px ${INK}`, textShadow: `0 12px 0 ${INK}`}}>{p.chap}</div>}
  </AbsoluteFill>;
};
export {SHOTS, POS as ROOMPOS};
