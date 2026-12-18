// Thanksgiving USA: the dining room set (world 2400x1350 with a virtual camera), video calls, HUD
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, FlagDot, Flag, INK} from './ThxChars';
import {W, H, clamp, eOut, eIO, back, lerp, hash, NAME, CROWD, ACC, LINES, SCENES, WINS, lineAt, amp, optAt, lastOpt, linesIn, Char, Bubble, Snow, Leaves, Rain, sty, Line} from './ThxCore';

const WW = 2400, WH = 1350;
export const POS: Record<string, [number, number, number]> = {
  US: [980, 800, 112], NL: [1760, 812, 110],
  UK: [520, 806, 90], MX: [700, 796, 96], JP: [1365, 806, 84], IT: [1560, 800, 90], FR: [330, 806, 84],
  TR: [380, 1196, 100], IN: [640, 1214, 98], BR: [870, 1204, 106], LR: [1150, 1200, 96], CA: [1420, 1196, 104], DE: [1700, 1190, 104], KR: [1980, 1204, 92],
};
const SHOTS: Record<string, {x: number; y: number; z: number}> = {
  wide: {x: 1200, y: 675, z: 0.8}, table: {x: 1180, y: 860, z: 1.45}, us: {x: 1010, y: 740, z: 1.7}, close: {x: 990, y: 740, z: 2.3},
  two: {x: 1370, y: 760, z: 1.32}, nl: {x: 1740, y: 740, z: 1.8}, center: {x: 1400, y: 820, z: 1.75}, tv: {x: 2120, y: 700, z: 1.5}, door: {x: 1790, y: 560, z: 1.45},
  window: {x: 390, y: 430, z: 1.6}, clock: {x: 1200, y: 262, z: 2.4}, call: {x: 1335, y: 735, z: 1.4},
};
// ---------------------------------------------------------------- lighting moods
type Mood = {eve: number; night: number; lonely: number; storm: number; warm: number; party: number};
const M0: Mood = {eve: 0, night: 0, lonely: 0, storm: 0, warm: 0, party: 0};
const mood = (tod: string): Mood => ({...M0, [tod || 'eve']: 1});
const moodAt = (s: any, f: number): Mood => {
  const cur = mood(s.p.tod);
  let first = s; for (let i = s.i - 1; i >= 0; i--) { if (SCENES[i].type !== 'room' || SCENES[i].p.tod !== s.p.tod) break; first = SCENES[i]; }
  const prev = first.i > 0 && SCENES[first.i - 1].type === 'room' ? SCENES[first.i - 1] : null;
  if (!prev || prev.p.cold) return cur;
  const u = eIO((f - first.start) / 90); const p = mood(prev.p.tod);
  const o: any = {}; for (const k of Object.keys(M0)) o[k] = lerp((p as any)[k], (cur as any)[k], u); return o;
};
const parseClock = (s: string) => { const m = s.match(/(\d+):(\d+) (AM|PM)/)!; let h = +m[1] % 12; if (m[3] === 'PM') h += 12; return h * 60 + +m[2]; };
const fmtClock = (mins: number) => { const h = Math.floor(mins / 60) % 24; const m = Math.floor(mins % 60); let hh = h % 12; if (hh === 0) hh = 12; return `${hh}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
const mins = (s: string) => { const v = parseClock(s); return v < 12 * 60 && s.includes('AM') ? v + 24 * 60 : v; };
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
const flickerAt = (f: number) => { // storm power flicker
  const fl = SCENES.find((s) => s.type === 'room' && s.p.tod === 'storm');
  if (!fl) return 0;
  const k = f - fl.start; if (k < 0 || k > 120) return 0;
  return [0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0][Math.floor(k / 6) % 12] * (k < 72 ? 1 : 0);
};
// ---------------------------------------------------------------- camera
const shotOf = (s: any, l: any, f: number) => {
  let shot = (l && l.cam) || 'wide';
  if (s.p.enter === 'NL' && f < s.start + 150) shot = 'two';
  if (s.p.crowd && !s.p.final && f < s.start + 140) shot = 'wide';
  let c = {...(SHOTS[shot] || SHOTS.wide)};
  if (shot === 'pan' && l) { const u = eIO((f - l.start) / Math.max(1, l.end - l.start)); c = {x: lerp(560, 1880, u), y: 860, z: 1.4}; }
  if (shot === 'spk' && l) { const p = POS[l.spk] || POS.US; c = {x: p[0], y: p[1] - 70, z: 1.6}; }
  return {c, shot};
};
// slow, eased camera: each line's shot is reached with a 0.9 s ease-in-out from the previous one; no punch-zoom per line
const camAt = (s: any, f: number) => {
  const ls = linesIn(s);
  let li = -1; for (let i = 0; i < ls.length; i++) if (ls[i].start <= f) li = i;
  const cur = shotOf(s, li >= 0 ? ls[li] : ls[0], f);
  let c = cur.c;
  if (li >= 1) {
    const pv = shotOf(s, ls[li - 1], ls[li].start);
    const u = eIO((f - ls[li].start + 6) / 54);
    if (pv.shot !== cur.shot || pv.c.x !== cur.c.x) c = {x: lerp(pv.c.x, cur.c.x, u), y: lerp(pv.c.y, cur.c.y, u), z: lerp(pv.c.z, cur.c.z, u)};
  }
  const k = f - s.start;
  const z = c.z * (1 + 0.025 * Math.sin(k / 400));
  const vw = W / z, vh = H / z;
  const x = clamp(c.x + Math.sin(k / 260) * 8, vw / 2, WW - vw / 2), y = clamp(c.y, vh / 2, WH - vh / 2);
  return {x, y, z, shot: cur.shot};
};
const toScreen = (cam: any, x: number, y: number) => ({x: (x - cam.x) * cam.z + W / 2, y: (y - cam.y) * cam.z + H / 2});

// ---------------------------------------------------------------- props
const Pumpkin: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#e8731c'}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  {[-34, -12, 12, 34].map((dx, i) => <ellipse key={i} cx={dx * 0.9} cy={-40} rx={30} ry={40} fill={c} stroke={INK} strokeWidth={4} />)}
  <ellipse cx={0} cy={-40} rx={26} ry={41} fill={c} stroke={INK} strokeWidth={4} />
  <path d="M0,-80 q4,-22 16,-28" stroke="#4f6b2a" strokeWidth={9} fill="none" strokeLinecap="round" />
  <path d="M6,-86 q22,-14 30,4 q-16,6 -30,-4 Z" fill="#5f8a32" stroke={INK} strokeWidth={2.5} />
  <ellipse cx={-14} cy={-58} rx={8} ry={14} fill="#fff" opacity={0.18} />
</g>;
const Corn: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => <g transform={`translate(${x},${y}) rotate(${r})`}>
  <ellipse cx={0} cy={-55} rx={17} ry={52} fill="#f2b632" stroke={INK} strokeWidth={3.5} />
  {Array.from({length: 7}, (_, i) => <line key={i} x1={-14} y1={-95 + i * 13} x2={14} y2={-95 + i * 13} stroke="#c9861b" strokeWidth={2} />)}
  <path d="M-4,0 Q-40,-40 -22,-110 Q-10,-60 0,-10 Z M4,0 Q40,-40 22,-110 Q10,-60 0,-10 Z" fill="#c9a66b" stroke={INK} strokeWidth={3} />
</g>;
const LeafG: React.FC<{x: number; y: number; r?: number; c: string; s?: number}> = ({x, y, r = 0, c, s = 1}) => <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}><path d="M0,-18 L5,-7 L16,-10 L11,0 L18,7 L6,8 L4,18 L0,10 L-4,18 L-6,8 L-18,7 L-11,0 L-16,-10 L-5,-7 Z" fill={c} stroke={INK} strokeWidth={2} strokeLinejoin="round" /></g>;
const LCOL = ['#d9480f', '#f59f00', '#c92a2a', '#e8590c', '#fab005'];
const Garland: React.FC<{x1: number; x2: number; y: number; sag: number; n: number}> = ({x1, x2, y, sag, n}) => <g>
  <path d={`M${x1},${y} Q${(x1 + x2) / 2},${y + sag * 2} ${x2},${y}`} stroke="#6b4423" strokeWidth={5} fill="none" />
  {Array.from({length: n}, (_, i) => { const u = i / (n - 1); const x = lerp(x1, x2, u); const yy = y + Math.sin(u * Math.PI) * sag; return <LeafG key={i} x={x} y={yy + 6} r={i * 47} c={LCOL[i % 5]} s={1.25} />; })}
</g>;
// TV in the corner (parade -> football -> off)
const TVSet: React.FC<{f: number; mode: string}> = ({f, mode}) => <g>
  <rect x={-150} y={-20} width={300} height={140} rx={10} fill="#7a4a2a" stroke={INK} strokeWidth={6} /><rect x={-130} y={10} width={120} height={90} rx={6} fill="#8c5a32" stroke={INK} strokeWidth={3} /><rect x={10} y={10} width={120} height={90} rx={6} fill="#8c5a32" stroke={INK} strokeWidth={3} />
  <rect x={-190} y={-290} width={380} height={260} rx={18} fill="#2b2b33" stroke={INK} strokeWidth={7} />
  <svg x={-170} y={-272} width={340} height={224} viewBox="0 0 340 224">
    {mode === 'parade' && <g><rect width={340} height={224} fill="#8fd0ff" />{[0, 1, 2].map((i) => <rect key={i} x={i * 120 - 10} y={70} width={90} height={160} fill={['#c9b8a6', '#b39c86', '#d8c7b3'][i]} />)}<rect y={176} width={340} height={48} fill="#7d7d86" />
      {[0, 1].map((i) => { const bx = ((f * 0.9 + i * 190) % 460) - 80; return <g key={i} transform={`translate(${bx},${92 + Math.sin(f * 0.05 + i) * 6})`}><ellipse rx={44} ry={36} fill={i ? '#ef476f' : '#ffd166'} stroke={INK} strokeWidth={3} /><circle cx={-12} cy={-6} r={5} fill={INK} /><circle cx={12} cy={-6} r={5} fill={INK} /><path d="M-10,10 q10,8 20,0" stroke={INK} strokeWidth={3} fill="none" /><line x1={0} y1={36} x2={0} y2={84} stroke="#555" strokeWidth={2} /></g>; })}
      <rect x={10} y={10} width={86} height={24} rx={4} fill="#c1121f" /><text x={53} y={28} textAnchor="middle" fontFamily="Lilita" fontSize={16} fill="#fff">LIVE · NYC</text></g>}
    {mode === 'football' && <g><rect width={340} height={224} fill="#3c8d3c" />{Array.from({length: 7}, (_, i) => <line key={i} x1={20 + i * 50} y1={0} x2={20 + i * 50} y2={224} stroke="#fff" strokeWidth={3} opacity={0.7} />)}
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={(f * (1 + i * 0.3) + i * 80) % 340} cy={60 + i * 36} r={11} fill={i % 2 ? '#0076b6' : '#c83803'} stroke="#fff" strokeWidth={2} />)}
      <ellipse cx={(f * 2.2) % 340} cy={112 - Math.abs(Math.sin(f * 0.05)) * 60} rx={10} ry={6} fill="#7a4a2a" stroke="#fff" strokeWidth={1.5} />
      <rect x={8} y={186} width={180} height={30} rx={5} fill="#111" /><text x={98} y={207} textAnchor="middle" fontFamily="Lilita" fontSize={17} fill="#fff">DET 14 · CHI 10 · 3Q</text></g>}
    {mode === 'off' && <g><rect width={340} height={224} fill="#15151c" /><text x={170} y={120} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill="#555">NO SIGNAL</text></g>}
    <rect width={340} height={224} fill="url(#tvglare)" />
  </svg>
  <circle cx={160} cy={-46} r={6} fill={mode === 'off' ? '#444' : '#ff4d4d'} />
</g>;
// the centerpiece vase (empty until the Netherlands arrives)
const Vase: React.FC<{f: number; bloom: number}> = ({f, bloom}) => <g>
  {bloom > 0 && Array.from({length: 11}, (_, i) => { const a = -1.2 + (i / 10) * 2.4; const L = (120 + (i % 3) * 34) * eOut(clamp(bloom * 1.6 - i * 0.05)); const tx = Math.sin(a) * L * 0.75, ty = -Math.cos(a) * L - 60; const col = ['#e63946', '#ff8c00', '#ffd166', '#ff4d8d', '#ffffff', '#c1121f'][i % 6]; const sw = Math.sin(f * 0.04 + i) * 3;
    return <g key={i}><path d={`M0,-60 Q${tx * 0.4},${ty * 0.5} ${tx + sw},${ty}`} stroke="#3f7d3a" strokeWidth={6} fill="none" /><g transform={`translate(${tx + sw},${ty}) scale(${clamp(bloom * 1.6 - i * 0.05)})`}><path d="M-17,6 Q-21,-20 -8,-28 L0,-14 L8,-28 Q21,-20 17,6 Q0,18 -17,6 Z" fill={col} stroke={INK} strokeWidth={3} /></g></g>; })}
  <path d="M-48,-70 Q-66,-30 -40,0 H40 Q66,-30 48,-70 Z" fill="#3d7ea6" stroke={INK} strokeWidth={5} />
  <ellipse cx={0} cy={-70} rx={48} ry={11} fill="#2c5f80" stroke={INK} strokeWidth={4} />
  <path d="M-40,-40 Q0,-28 40,-40" stroke="#fff" strokeWidth={5} fill="none" opacity={0.6} />
  {bloom <= 0 && <g transform="translate(64,-96) rotate(8)"><line x1={-40} y1={30} x2={-10} y2={8} stroke="#6b4423" strokeWidth={2} /><rect x={-14} y={-24} width={128} height={44} rx={6} fill="#fffdf6" stroke={INK} strokeWidth={3} /><text x={50} y={5} textAnchor="middle" fontFamily="Lilita" fontSize={19} fill="#c1121f">FLOWERS HERE ✿</text></g>}
</g>;
const Turkey: React.FC<{f: number; steam: number}> = ({f, steam}) => <g>
  <ellipse cx={0} cy={36} rx={210} ry={40} fill="#f4f1ea" stroke={INK} strokeWidth={6} />
  <path d="M-150,30 Q-170,-80 -40,-110 Q60,-130 140,-70 Q190,-20 150,30 Z" fill="#c8742c" stroke={INK} strokeWidth={6} />
  <path d="M-110,-40 Q-40,-95 60,-90" stroke="#e9a35d" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.8} />
  {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 120},${-10}) rotate(${d * -30})`}><path d="M0,0 Q20,-60 0,-90" stroke="#b5651d" strokeWidth={34} strokeLinecap="round" fill="none" /><circle cx={0} cy={-96} r={12} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={10} cy={-104} r={10} fill="#fff" stroke={INK} strokeWidth={4} /></g>)}
  {[0, 1, 2].map((i) => <path key={i} d={`M${-50 + i * 50},-130 q-18,-30 0,-60 q18,-30 0,-60`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={steam * (0.35 + 0.3 * Math.sin(f * 0.08 + i * 2))} transform={`translate(0,${-((f * 0.6 + i * 20) % 30)})`} />)}
  {[-170, 170].map((x) => <g key={x}><circle cx={x} cy={30} r={16} fill="#5b9a3c" stroke={INK} strokeWidth={3} /><circle cx={x + (x < 0 ? 20 : -20)} cy={36} r={10} fill="#e63946" stroke={INK} strokeWidth={3} /></g>)}
</g>;

const DiningRoom: React.FC<{f: number; s: any; md: Mood; bloom: number; door: number; flick: number; chip: boolean}> = ({f, s, md, bloom, door, flick, chip}) => {
  const dark = clamp(md.night * 0.6 + md.lonely + md.storm + md.party * 0.3 + md.warm * 0.3);
  const {m, flash} = clockAt(f);
  const hA = ((m / 60) % 12) * 30, mA = (m % 60) * 6;
  const storm = md.storm > 0.5;
  const sky = storm ? '#1a2240' : dark > 0.4 ? '#22305a' : '#7fb2e0';
  const sky2 = storm ? '#2c3456' : dark > 0.4 ? '#3a4a7a' : '#f2b27a';
  const lightsOn = md.lonely > 0.5 ? 0.45 : 1;
  const tvMode = storm || flick ? 'off' : m < 18 * 60 + 30 ? 'parade' : m < 21 * 60 ? 'football' : md.party > 0.5 ? 'football' : 'off';
  return <svg width={WW} height={WH} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="wallg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9762b" /><stop offset="1" stopColor="#a85a1c" /></linearGradient>
      <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7b4a2a" /><stop offset="1" stopColor="#4f2d18" /></linearGradient>
      <radialGradient id="fireglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffb347" stopOpacity="0.55" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
      <radialGradient id="candle" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe8a3" stopOpacity="0.6" /><stop offset="1" stopColor="#ffe8a3" stopOpacity="0" /></radialGradient>
      <linearGradient id="cloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf6" /><stop offset="1" stopColor="#e9e1cf" /></linearGradient>
      <linearGradient id="tvglare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.18" /><stop offset="0.4" stopColor="#fff" stopOpacity="0" /></linearGradient>
    </defs>
    {/* wall: warm wallpaper with leaf motif */}
    <rect width={WW} height={900} fill="url(#wallg)" />
    {Array.from({length: 40}, (_, i) => <rect key={i} x={i * 60} y={0} width={24} height={900} fill="#b9681f" opacity={0.5} />)}
    {Array.from({length: 40}, (_, i) => <LeafG key={'d' + i} x={i * 60 + 42} y={130 + (i % 2) * 70} r={i * 30} c="#8a3f10" s={0.7} />)}
    <rect y={640} width={WW} height={260} fill="#5a3a22" /><rect y={630} width={WW} height={16} fill="#d9a441" stroke={INK} strokeWidth={3} />
    {Array.from({length: 24}, (_, i) => <rect key={'p' + i} x={30 + i * 100} y={670} width={70} height={190} rx={6} fill="none" stroke="#3e2614" strokeWidth={5} />)}
    <rect y={890} width={WW} height={460} fill="url(#floorg)" />
    {Array.from({length: 30}, (_, i) => <line key={'fl' + i} x1={i * 90 - 300} y1={890} x2={i * 120 - 900} y2={1350} stroke="#3e2312" strokeWidth={3} opacity={0.5} />)}
    <rect x={200} y={1000} width={2000} height={330} rx={30} fill="#7a2e12" opacity={0.75} /><rect x={230} y={1020} width={1940} height={290} rx={22} fill="none" stroke="#e9a33a" strokeWidth={6} opacity={0.7} />
    {/* window with autumn trees */}
    <g transform="translate(150,170)">
      <rect x={-18} y={-18} width={456} height={476} rx={10} fill="#f4efe1" stroke={INK} strokeWidth={7} />
      <svg x={0} y={0} width={420} height={440} viewBox="0 0 420 440">
        <rect width={420} height={440} fill={sky} /><rect y={200} width={420} height={240} fill={sky2} opacity={0.55} />
        {dark > 0.4 && !storm && <circle cx={320} cy={80} r={34} fill="#f6f1d5" opacity={0.9} />}
        {storm && (f % 170) < 6 && <rect width={420} height={440} fill="#fff" opacity={0.5} />}
        <path d="M0,330 Q100,300 200,320 T420,310 V440 H0 Z" fill={storm ? '#3b4a30' : '#6d8a3a'} />
        {[[70, 300, '#d9480f'], [210, 320, '#f59f00'], [340, 305, '#c92a2a']].map(([x, y, c], i) => <g key={i} transform={`translate(${x},${y}) rotate(${storm ? Math.sin(f * 0.15 + i) * 6 : Math.sin(f * 0.03 + i) * 1.5})`}><rect x={-8} y={-70} width={16} height={80} fill="#5a3a22" /><circle cx={0} cy={-110} r={56} fill={c as string} stroke={INK} strokeWidth={3} /><circle cx={-30} cy={-86} r={34} fill={c as string} stroke={INK} strokeWidth={3} /><circle cx={32} cy={-88} r={32} fill={c as string} stroke={INK} strokeWidth={3} /></g>)}
        <Leaves f={f} n={storm ? 30 : 12} w={420} h={440} sp={storm ? 3 : 0.9} wind={storm ? 4 : 0.6} size={0.8} />
        {storm && <Rain f={f} n={70} w={420} h={440} sp={20} wind={-8} op={0.6} />}
      </svg>
      <rect x={202} y={0} width={16} height={440} fill="#f4efe1" stroke={INK} strokeWidth={3} /><rect x={0} y={212} width={420} height={16} fill="#f4efe1" stroke={INK} strokeWidth={3} />
      <rect x={-40} y={440} width={500} height={26} rx={5} fill="#f4efe1" stroke={INK} strokeWidth={6} />
      <Garland x1={-30} x2={450} y={-34} sag={34} n={11} />
      <Pumpkin x={20} y={442} s={0.55} /><Pumpkin x={400} y={442} s={0.45} c="#f2a33a" />
    </g>
    {/* fireplace */}
    <g transform="translate(660,450)">
      <rect x={-30} y={-30} width={420} height={40} rx={6} fill="#d8cbb0" stroke={INK} strokeWidth={6} />
      <rect x={0} y={10} width={360} height={430} fill="#b5a58a" stroke={INK} strokeWidth={6} />
      {Array.from({length: 6}, (_, r) => Array.from({length: 4}, (_, c) => <rect key={r + '_' + c} x={10 + c * 88 + (r % 2) * 40} y={20 + r * 70} width={80} height={60} fill="none" stroke="#8f7f66" strokeWidth={3} />))}
      <path d="M70,440 V200 Q180,120 290,200 V440 Z" fill="#1d1210" stroke={INK} strokeWidth={6} />
      <ellipse cx={180} cy={360} rx={300} ry={200} fill="url(#fireglow)" opacity={(storm ? 0.4 : 0.8) * (0.8 + 0.2 * Math.sin(f * 0.4))} />
      {[0, 1, 2, 3].map((i) => { const fl = Math.sin(f * 0.35 + i * 1.7) * 10; const hh = (md.lonely > 0.5 ? 60 : 110) + fl + i % 2 * 20; return <path key={i} d={`M${120 + i * 40},420 Q${110 + i * 40 + fl * 0.4},${420 - hh * 0.6} ${130 + i * 40},${420 - hh} Q${150 + i * 40 - fl * 0.4},${420 - hh * 0.5} ${150 + i * 40},420 Z`} fill={i % 2 ? '#ffb703' : '#fb8500'} opacity={0.95} />; })}
      <rect x={100} y={410} width={160} height={24} rx={10} fill="#6b4423" stroke={INK} strokeWidth={4} />
      {/* mantel: pumpkins, corn, framed Mayflower */}
      <Pumpkin x={40} y={-30} s={0.5} /><Pumpkin x={320} y={-30} s={0.42} c="#f2a33a" /><Corn x={110} y={-30} r={-12} /><Corn x={250} y={-30} r={10} />
      <g transform="translate(180,-120)"><rect x={-60} y={-50} width={120} height={90} fill="#8fc1e3" stroke="#8a5a2b" strokeWidth={8} /><path d="M-40,20 H40 L30,32 H-30 Z" fill="#7a4a2a" /><line x1={0} y1={20} x2={0} y2={-34} stroke={INK} strokeWidth={3} /><path d="M3,-32 Q26,-18 3,-4 Z M3,-2 Q30,8 3,18 Z" fill="#fff" stroke={INK} strokeWidth={2} /></g>
      <Garland x1={-30} x2={390} y={-20} sag={22} n={10} />
    </g>
    {/* wall clock */}
    <g transform="translate(1200,250)">
      <circle r={92} fill="#fffdf6" stroke="#5a3a1e" strokeWidth={14} />
      <circle r={92} fill="none" stroke={INK} strokeWidth={4} />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-74} x2={0} y2={-62} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={8} x2={0} y2={-44} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${hA})`} />
      <line x1={0} y1={10} x2={0} y2={-68} stroke="#e63946" strokeWidth={6} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={9} fill={INK} />
      {[-40, -14, 14, 40].map((x, i) => <LeafG key={i} x={x} y={-112 - Math.abs(x) * 0.3} r={i * 50} c={LCOL[i]} s={1.3} />)}
      {chip && <g transform={`translate(0,140) scale(${1 + flash * 0.2})`}><rect x={-100} y={-26} width={200} height={52} rx={14} fill={INK} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={flash > 0.2 ? '#ffd166' : '#7ef0b0'}>{fmtClock(m)}</text></g>}
    </g>
    {/* banner */}
    <g transform="translate(1530,150) rotate(-2)"><rect x={-180} y={-36} width={360} height={72} rx={12} fill="#fffdf6" stroke={INK} strokeWidth={5} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill="#c2410c">HAPPY THANKSGIVING!</text><LeafG x={-168} y={-30} c="#d9480f" s={1.4} /><LeafG x={168} y={-30} r={40} c="#f59f00" s={1.4} /></g>
    {/* front door */}
    <g transform="translate(1660,250)">
      <rect x={-16} y={-16} width={292} height={656} fill="#e9dfc8" stroke={INK} strokeWidth={6} />
      <rect width={260} height={624} fill={storm ? '#0f1630' : '#1b2a4a'} />
      {door > 0 && <svg x={0} y={0} width={260} height={624}>{storm ? <Rain f={f} n={60} w={260} h={624} sp={22} wind={-6} op={0.7} /> : null}<Leaves f={f} n={14} w={260} h={624} sp={storm ? 4 : 1.5} wind={storm ? -3 : 0.5} size={0.9} /></svg>}
      <g transform={`scale(${1 - door * 0.82},1)`}>
        <rect width={260} height={624} fill="#7a3b1e" stroke={INK} strokeWidth={6} />
        <rect x={30} y={30} width={200} height={250} rx={8} fill="none" stroke="#5e2c14" strokeWidth={8} /><rect x={30} y={320} width={200} height={260} rx={8} fill="none" stroke="#5e2c14" strokeWidth={8} />
        <circle cx={226} cy={320} r={13} fill="#d4a24a" stroke={INK} strokeWidth={4} />
        <g transform="translate(130,170)">{Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2; return <LeafG key={i} x={Math.cos(a) * 70} y={Math.sin(a) * 70} r={i * 37} c={LCOL[i % 5]} s={1.5} />; })}<path d="M-20,70 l20,-14 l20,14 l-8,40 M-20,70 l8,40" fill="#c2410c" stroke="#c2410c" strokeWidth={10} /></g>
      </g>
    </g>
    {/* warm string lights */}
    <path d={`M0,40 ${Array.from({length: 13}, (_, i) => `Q${i * 200 + 100},${110} ${(i + 1) * 200},40`).join(' ')}`} stroke="#2b2b2b" strokeWidth={4} fill="none" />
    {Array.from({length: 48}, (_, i) => { const x = i * 50 + 25; const ph = (x % 200) / 200; const y = 40 + Math.sin(ph * Math.PI) * 52; const on = (flick ? 0 : 1) * lightsOn * (0.75 + 0.25 * Math.sin(f * 0.05 + i * 2.1)) * (md.lonely > 0.5 && i % 2 ? 0.1 : 1); const col = ['#ffd27a', '#ffb347', '#ffe8a3'][i % 3]; return <g key={i}><circle cx={x} cy={y + 14} r={26} fill={col} opacity={on * 0.28} /><ellipse cx={x} cy={y + 14} rx={9} ry={13} fill={col} stroke={INK} strokeWidth={2.5} opacity={0.35 + 0.65 * on} /></g>; })}
    {/* TV corner */}
    <g transform="translate(2150,880)"><ellipse cx={0} cy={130} rx={220} ry={26} fill="#000" opacity={0.25} /><g transform="translate(0,10)"><TVSet f={f} mode={tvMode} /></g></g>
    {/* harvest pile: pumpkins, hay, corn */}
    <g><rect x={1920} y={1010} width={220} height={90} rx={14} fill="#e0b85a" stroke={INK} strokeWidth={5} />{Array.from({length: 9}, (_, i) => <line key={i} x1={1930 + i * 24} y1={1016} x2={1940 + i * 24} y2={1094} stroke="#b88a2e" strokeWidth={3} />)}
      <Pumpkin x={1990} y={1012} s={0.9} /><Pumpkin x={2090} y={1016} s={0.6} c="#f2a33a" /><Pumpkin x={2260} y={1100} s={1.1} /><Pumpkin x={2360} y={1095} s={0.7} c="#e9c46a" /><Corn x={2190} y={1090} r={-20} /><Corn x={2215} y={1092} r={8} /></g>
    {/* chairs behind the table */}
    {Array.from({length: 13}, (_, i) => <g key={i} transform={`translate(${300 + i * 150},700)`}><path d="M-46,200 V20 Q0,-20 46,20 V200" fill="#7a4a2a" stroke={INK} strokeWidth={5} /><path d="M-30,40 Q0,14 30,40 V120 H-30 Z" fill="#a0522d" stroke={INK} strokeWidth={3} /></g>)}
  </svg>;
};
const TableFront: React.FC<{f: number; md: Mood; bloom: number; pardon: number}> = ({f, md, bloom, pardon}) => {
  const steam = md.lonely > 0.5 || md.storm > 0.5 ? 0 : 1;
  const candleH = md.lonely > 0.5 || md.storm > 0.5 ? 0.45 : md.night > 0.5 ? 0.75 : 1;
  const flags = ['UK', 'MX', 'TR', 'JP', 'CA', 'BR', 'IT', 'NL', 'DE', 'KR', 'FR', 'IN', 'LR', 'CN', 'ES', 'AU'];
  return <svg width={WW} height={WH} style={{position: 'absolute', left: 0, top: 0}}>
    <path d="M240,900 H2010 L2060,960 H190 Z" fill="url(#cloth)" stroke={INK} strokeWidth={6} />
    <rect x={190} y={958} width={1870} height={120} fill="#fffaf0" stroke={INK} strokeWidth={6} />
    <path d={`M190,1078 ${Array.from({length: 24}, () => `q39,22 78,0`).join(' ')}`} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    <rect x={190} y={990} width={1870} height={20} fill="#c2410c" opacity={0.85} />
    <rect x={240} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} /><rect x={1980} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} />
    <path d="M300,930 H1950" stroke="#c2410c" strokeWidth={16} opacity={0.55} />
    {Array.from({length: 12}, (_, i) => { const x = 330 + i * 140; if (x > 1000 && x < 1560) return null; return <g key={i} transform={`translate(${x},928)`}><ellipse rx={46} ry={13} fill="#fff" stroke={INK} strokeWidth={3} /><ellipse rx={30} ry={7} fill="#eee" /><g transform="translate(22,-30) rotate(-4)"><rect x={-26} y={-16} width={52} height={32} rx={3} fill="#fffdf6" stroke={INK} strokeWidth={2.5} /><g transform="translate(-18,-10)"><svg width={36} height={20} viewBox="0 0 36 20"><Flag c={flags[i % flags.length]} w={36} h={20} /></svg></g></g></g>; })}
    {[560, 860, 1590, 1840].map((x, i) => <g key={i} transform={`translate(${x},930)`}><rect x={-10} y={-90 * candleH} width={20} height={90 * candleH} fill="#fffdf0" stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={-90 * candleH - 12} rx={8 + Math.sin(f * 0.4 + i) * 1.5} ry={15} fill="#ffb703" /><ellipse cx={0} cy={-90 * candleH - 40} rx={70} ry={70} fill="url(#candle)" /></g>)}
    <g transform="translate(1170,900) scale(0.95)"><Turkey f={f} steam={steam} /></g>
    {pardon > 0 && <g transform={`translate(1170,780) rotate(-8) scale(${back(pardon)})`}><rect x={-150} y={-40} width={300} height={80} rx={10} fill="#fffdf6" stroke={INK} strokeWidth={5} /><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={42} fill="#2a9d8f">PARDONED ✔</text></g>}
    <g transform="translate(1440,915)"><Vase f={f} bloom={bloom} /></g>
    <g transform="translate(700,915)"><ellipse rx={90} ry={22} fill="#fff" stroke={INK} strokeWidth={5} /><path d="M-80,-4 Q-60,-70 0,-74 Q60,-70 80,-4 Z" fill="#fff6dc" stroke={INK} strokeWidth={5} /><rect x={-16} y={-78} width={32} height={20} rx={4} fill="#ffd166" stroke={INK} strokeWidth={3} /></g>
    <g transform="translate(1700,918)"><ellipse rx={100} ry={26} fill="#d9a066" stroke={INK} strokeWidth={5} /><ellipse cy={-8} rx={86} ry={18} fill="#e07b24" stroke={INK} strokeWidth={4} />{[-50, -20, 10, 40].map((x) => <path key={x} d={`M${x},-20 l20,24`} stroke="#d9a066" strokeWidth={6} />)}<path d="M-30,-14 q10,-10 20,0" stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" /></g>
    <g transform="translate(1930,915)"><path d="M-70,-10 Q-80,-40 -40,-44 H50 Q80,-44 90,-60 Q96,-30 60,-10 Z" fill="#fffdf6" stroke={INK} strokeWidth={5} /><ellipse cx={-5} cy={-42} rx={44} ry={8} fill="#8a4b1c" /><rect x={-30} y={-10} width={60} height={14} rx={4} fill="#fffdf6" stroke={INK} strokeWidth={4} /><text x={-5} y={-60} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#7a3b1e">GRAVY</text></g>
    <g transform="translate(400,918)"><ellipse rx={60} ry={14} fill="#fff" stroke={INK} strokeWidth={4} /><rect x={-34} y={-70} width={68} height={66} rx={8} fill="#9d0208" stroke={INK} strokeWidth={4} />{[-52, -36, -20].map((y) => <line key={y} x1={-34} y1={y} x2={34} y2={y} stroke="#6a040f" strokeWidth={3} />)}<ellipse cx={-14} cy={-56} rx={6} ry={10} fill="#fff" opacity={0.3} /></g>
    {[420, 760, 1420, 1760].map((x, i) => <g key={i} transform={`translate(${x},1200)`}><rect x={-60} y={-130} width={120} height={180} rx={14} fill="#7a4a2a" stroke={INK} strokeWidth={5} /><rect x={-42} y={-110} width={84} height={120} rx={8} fill="#a0522d" stroke={INK} strokeWidth={3} /></g>)}
  </svg>;
};

// ---------------------------------------------------------------- video call panel
const PX = 1000, PY = 150, PW = 880, PH = 600;
const CallBG: React.FC<{c: string; f: number}> = ({c, f}) => {
  const sun = <g><circle cx={720} cy={110} r={64} fill="#ffd166" /><circle cx={720} cy={110} r={90 + 6 * Math.sin(f * 0.1)} fill="#ffd166" opacity={0.25} /></g>;
  switch (c) {
    case 'UK': return <g><rect width={PW} height={PH} fill="#5b6f80" />{Array.from({length: 18}, (_, i) => <rect key={i} x={i * 50} width={22} height={PH} fill="#66798a" />)}
      <g transform="translate(560,60)"><rect width={260} height={260} fill="#7d8ea0" stroke={INK} strokeWidth={6} /><Rain f={f} n={40} w={260} h={260} sp={14} wind={-3} op={0.7} /><line x1={130} y1={0} x2={130} y2={260} stroke={INK} strokeWidth={5} /><line x1={0} y1={130} x2={260} y2={130} stroke={INK} strokeWidth={5} /></g>
      <rect y={440} width={PW} height={160} fill="#6b4a2a" /><g transform="translate(660,430)"><path d="M-50,0 Q-60,-70 0,-74 Q60,-70 50,0 Z" fill="#f4f1ea" stroke={INK} strokeWidth={5} /><path d="M50,-50 q36,0 30,30 q-6,20 -30,14" fill="none" stroke={INK} strokeWidth={6} /><path d="M-50,-40 l-36,-20" stroke={INK} strokeWidth={8} />{[0, 1].map((i) => <path key={i} d={`M${-10 + i * 20},-80 q-10,-20 0,-40`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.5 + 0.3 * Math.sin(f * 0.1 + i)} />)}</g>
      <g transform="translate(80,90)"><rect width={200} height={140} fill="#9fc6e8" stroke="#8a5a2b" strokeWidth={10} /><path d="M50,100 H150 L135,118 H65 Z" fill="#7a4a2a" /><line x1={100} y1={100} x2={100} y2={30} stroke={INK} strokeWidth={4} /><path d="M104,32 Q140,50 104,68 Z" fill="#fff" stroke={INK} strokeWidth={2} /><text x={100} y={-10} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#fff">BON VOYAGE?</text></g></g>;
    case 'MX': return <g><rect width={PW} height={PH} fill="#f4a261" />{[0, 1].map((r) => <g key={r}><path d={`M0,${40 + r * 70} Q440,${100 + r * 70} 880,${40 + r * 70}`} stroke="#333" strokeWidth={2} fill="none" />{Array.from({length: 14}, (_, i) => { const x = 30 + i * 62; const y = 40 + r * 70 + Math.sin((x / 880) * Math.PI) * 60; return <rect key={i} x={x - 20} y={y} width={40} height={48} fill={['#e63946', '#ffd166', '#06d6a0', '#ef476f', '#118ab2', '#9b5de5'][(i + r) % 6]} transform={`rotate(${Math.sin(f * 0.05 + i) * 6} ${x} ${y})`} />; })}</g>)}
      <rect y={430} width={PW} height={170} fill="#8a4b2a" /><g transform="translate(680,420)"><path d="M-110,0 Q-110,90 0,90 Q110,90 110,0 Z" fill="#5a2e16" stroke={INK} strokeWidth={6} /><ellipse rx={110} ry={26} fill="#4a1f0e" stroke={INK} strokeWidth={5} />{[0, 1, 2].map((i) => <circle key={i} cx={-50 + i * 50} cy={-4 + Math.sin(f * 0.2 + i) * 3} r={8} fill="#7a3518" />)}{[0, 1, 2].map((i) => <path key={'s' + i} d={`M${-40 + i * 40},-30 q-12,-24 0,-48`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.4 + 0.3 * Math.sin(f * 0.1 + i)} />)}<text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#ffd166">MOLE</text></g></g>;
    case 'TR': return <g><rect width={PW} height={PH} fill="#f6c79a" /><rect x={440} y={40} width={400} height={300} fill="#ffb26b" stroke={INK} strokeWidth={6} />
      <g transform="translate(440,40)"><circle cx={300} cy={90} r={40} fill="#fff3b0" /><path d="M20,300 V210 Q80,140 140,210 V300 Z M180,300 V180 Q260,90 340,180 V300 Z" fill="#7a4a6e" stroke={INK} strokeWidth={4} /><rect x={150} y={110} width={14} height={190} fill="#7a4a6e" stroke={INK} strokeWidth={3} /><path d="M150,110 l7,-30 l7,30 Z" fill="#7a4a6e" /><rect x={356} y={130} width={14} height={170} fill="#7a4a6e" stroke={INK} strokeWidth={3} /><path d="M356,130 l7,-30 l7,30 Z" fill="#7a4a6e" /></g>
      <rect y={430} width={PW} height={170} fill="#9c4a2a" />{[560, 680, 800].map((x, i) => <g key={x} transform={`translate(${x},440)`}><path d="M-18,-60 Q-28,-30 -14,0 H14 Q28,-30 18,-60 Z" fill="#c1121f" opacity={0.85} stroke={INK} strokeWidth={3} /><ellipse cy={4} rx={28} ry={8} fill="#d4a24a" stroke={INK} strokeWidth={3} /><path d={`M0,-66 q-8,-14 0,-28`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.4 + 0.3 * Math.sin(f * 0.1 + i)} /></g>)}
      <g transform={`translate(130,140) rotate(${Math.sin(f * 0.1) * 4})`}><rect x={-80} y={-50} width={160} height={100} rx={8} fill="#fffdf6" stroke={INK} strokeWidth={5} /><text y={-8} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#c1121f">NOT ON</text><text y={26} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#c1121f">THE MENU!</text></g></g>;
    case 'JP': return <g><rect width={PW} height={PH} fill="#c9d6df" />{Array.from({length: 6}, (_, i) => <rect key={i} x={i * 150} y={0} width={6} height={PH} fill="#b0c0cc" />)}
      <g transform="translate(560,70)"><rect width={260} height={180} rx={10} fill="#2b2b33" stroke={INK} strokeWidth={6} /><rect x={14} y={14} width={232} height={152} fill="#1f6feb" />{Array.from({length: 5}, (_, i) => <rect key={i} x={30} y={30 + i * 26} width={60 + ((i * 53 + Math.floor(f / 20) * 17) % 140)} height={10} fill="#cfe3ff" />)}<rect x={110} y={180} width={40} height={40} fill="#555" /></g>
      <g transform="translate(700,320)"><circle r={60} fill="#fffdf6" stroke={INK} strokeWidth={5} /><line x1={0} y1={0} x2={0} y2={-42} stroke={INK} strokeWidth={6} transform={`rotate(${f * 0.5})`} /><line x1={0} y1={0} x2={30} y2={0} stroke={INK} strokeWidth={8} /><text y={96} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#c1121f">OVERTIME</text></g>
      <rect y={470} width={PW} height={130} fill="#8a8f99" />{Array.from({length: 4}, (_, i) => <rect key={i} x={480 + i * 90} y={430 - i * 14} width={80} height={44 + i * 14} fill="#fffdf6" stroke={INK} strokeWidth={3} />)}</g>;
    case 'CA': return <g><rect width={PW} height={PH} fill="#b5523b" />{Array.from({length: 9}, (_, i) => <rect key={i} y={i * 70} width={PW} height={6} fill="#9a4230" />)}
      <g transform="translate(560,70)"><rect width={260} height={220} fill="#9fc6e8" stroke={INK} strokeWidth={6} /><Leaves f={f} n={10} w={260} h={220} sp={0.8} wind={0.5} size={0.8} /></g>
      <rect y={440} width={PW} height={160} fill="#6b4423" /><g transform="translate(690,440)"><ellipse rx={130} ry={24} fill="#fff" stroke={INK} strokeWidth={5} /><path d="M-90,-6 Q-80,-60 -20,-64 Q50,-70 90,-10 Z" fill="#c8742c" stroke={INK} strokeWidth={5} /><path d="M-90,-6 L90,-10" stroke={INK} strokeWidth={4} /></g>
      <g transform="translate(150,160)"><rect x={-90} y={-56} width={180} height={112} rx={10} fill="#fffdf6" stroke={INK} strokeWidth={5} /><rect x={-90} y={-56} width={180} height={34} fill="#d52b1e" /><text y={-30} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#fff">OCTOBER</text><text y={36} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill={INK}>2nd MON</text></g></g>;
    case 'BR': return <g><rect width={PW} height={PH} fill="#8fd3ff" />{sun}<path d="M420,330 Q460,120 520,110 Q560,120 580,250 Q620,200 660,330 Z" fill="#3f7d4f" stroke={INK} strokeWidth={4} /><rect y={320} width={PW} height={70} fill="#1d8fc4" />{Array.from({length: 6}, (_, i) => <path key={i} d={`M${((i * 160 + f * 2) % 1000) - 100},350 q30,-20 60,0 t60,0`} stroke="#fff" strokeWidth={5} fill="none" />)}<rect y={380} width={PW} height={220} fill="#f7dca0" />
      <g transform={`translate(720,${440 + Math.sin(f * 0.1) * 3})`}><path d="M-80,40 Q0,-60 80,40 Z" fill="#ffd166" stroke={INK} strokeWidth={4} /><line x1={0} y1={-10} x2={0} y2={120} stroke={INK} strokeWidth={5} /></g><g transform="translate(560,470)"><rect x={-60} y={-30} width={120} height={50} rx={8} fill="#e63946" stroke={INK} strokeWidth={4} /><circle cx={-30} cy={-6} r={14} fill="#333" /><circle cx={30} cy={-6} r={14} fill="#333" /><text y={-40} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill={INK}>♪ ♫</text></g></g>;
    case 'IT': return <g><rect width={PW} height={PH} fill="#f3e3c3" />{Array.from({length: 10}, (_, i) => <rect key={i} x={0} y={i * 60} width={PW} height={30} fill="#efd9b0" />)}<rect y={430} width={PW} height={170} fill="#b5523b" />
      <g transform="translate(680,410)"><rect x={-150} y={-10} width={300} height={40} rx={8} fill="#d9b382" stroke={INK} strokeWidth={4} />{Array.from({length: 8}, (_, i) => <g key={i} transform={`translate(${-120 + (i % 4) * 80},${-36 - Math.floor(i / 4) * 36})`}><rect x={-26} y={-16} width={52} height={32} rx={6} fill="#f6d79a" stroke={INK} strokeWidth={3} strokeDasharray="4 3" /><circle r={7} fill="#e8731c" /></g>)}</g>
      <g transform="translate(560,240)"><Pumpkin x={0} y={0} s={0.9} /><text x={0} y={40} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill={INK}>→ RAVIOLI</text></g>
      <g transform="translate(790,200)"><rect x={-56} y={-70} width={112} height={140} rx={14} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M-40,40 L40,-40 M-40,-40 L40,40" stroke="#c1121f" strokeWidth={12} strokeLinecap="round" /><text y={98} textAnchor="middle" fontFamily="Lilita" fontSize={20} fill="#c1121f">PUMPKIN PIE</text></g></g>;
    case 'TL': return <g><rect width={PW} height={PH} fill="#2a1a10" /><g transform="translate(440,300)">{Array.from({length: 7}, (_, i) => <rect key={i} x={-380 + i * 110} y={-220} width={90} height={60} rx={6} fill={(Math.floor(f / 12) + i) % 3 ? '#e76f24' : '#ffd166'} opacity={0.75} />)}
      <circle r={120} fill="none" stroke="#e76f24" strokeWidth={6} opacity={0.5 + 0.3 * Math.sin(f * 0.1)} /><Turkey f={f} steam={1} /></g><text x={440} y={560} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#ffd166">TURKEY TALK-LINE · SINCE 1981</text></g>;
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
  const isNR = w.c === 'TL';
  return <>
    {ring && <div style={{position: 'absolute', left: 1240, top: 300, transform: `rotate(${Math.sin(f * 1.3) * 14}deg) scale(${back(k / 10)})`}}>
      <div style={{width: 200, height: 200, borderRadius: 100, background: '#2ecc71', border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 ${18 + (k % 20)}px rgba(46,204,113,${0.35 - (k % 20) / 60})`}}>
        <svg width={110} height={110} viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="#fff" /></svg>
      </div>
      <div style={{marginTop: 14, textAlign: 'center', fontFamily: 'Lilita', fontSize: 40, color: '#fff', WebkitTextStroke: `2px ${INK}`}}>{NAME[w.c].toUpperCase()}</div>
    </div>}
    {!ring && <div style={{position: 'absolute', left: PX - 18, top: PY - 64, width: PW + 36, height: PH + 120, transform: `translateX(${x}px) scale(${sc}) rotate(${rot}deg)`, transformOrigin: '70% 50%'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: '#15151f', border: `6px solid ${INK}`, boxShadow: '0 30px 60px rgba(0,0,0,.5)'}} />
      <div style={{position: 'absolute', left: 30, top: 12, right: 30, height: 40, display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#fff'}}>
        <div style={{width: 14, height: 14, borderRadius: 7, background: (f % 50) < 25 ? '#ff3b30' : '#7a1a14'}} />{isNR ? 'HOTLINE' : 'VIDEO CALL'}
        {!isNR && <FlagDot c={w.c} s={30} />}<span>{NAME[w.c].toUpperCase()}</span>
        <span style={{marginLeft: 'auto', fontFamily: 'Lilita', color: '#7ef0b0'}}>{`0${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`}</span>
      </div>
      <div style={{position: 'absolute', left: 18, top: 58, width: PW, height: PH, borderRadius: 24, overflow: 'hidden'}}>
        <svg width={PW} height={PH}><CallBG c={w.c} f={f} /></svg>
        {!isNR && <div style={{position: 'absolute', left: 300 - 140 * 2.2, top: 420 - 140 * 2.2 + Math.sin(f * st.sp + st.ph) * st.amp * 0.6}}>
          <div style={{width: 140 * 4.4, height: 140 * 4.4}}><Ball c={w.c} r={140} e={w.c === 'TR' ? (A > 0.05 ? 'angry' : 'smug') : A > 0.05 ? 'happy' : 'normal'} t={f} look={-0.6} sx={1 - A * 0.06} sy={1 + A * 0.09} rot={Math.sin(f * st.sp * 0.7 + st.ph) * st.tilt + A * 6 * Math.sin(f * 0.4)} acc={ACC[w.c] || []} blinkSeed={4} wet={w.c === 'BR' || w.c === 'AU' ? 0 : 0} /></div>
        </div>}
        {isNR && <div style={{position: 'absolute', left: 560, top: 330, width: 260, height: 220, borderRadius: 20, background: 'rgba(0,0,0,.55)', border: '3px solid #3ddc84', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8}}>
          <svg width={110} height={110} viewBox="0 0 100 100"><circle cx={50} cy={50} r={40} fill="none" stroke="#3ddc84" strokeWidth={6} /><path d="M20,50 a30,30 0 0 1 60,0" fill="none" stroke="#3ddc84" strokeWidth={10} /><rect x={12} y={44} width={16} height={26} rx={6} fill="#3ddc84" /><rect x={72} y={44} width={16} height={26} rx={6} fill="#3ddc84" /><path d={`M30,${60 + amp('TL', f) * 10} q20,${10 + amp('TL', f) * 14} 40,0`} stroke="#3ddc84" strokeWidth={5} fill="none" /></svg>
          <div style={{fontFamily: 'Lilita', fontSize: 28, color: '#3ddc84'}}>OPERATOR</div>
        </div>}
        {/* self view */}
        <div style={{position: 'absolute', right: 16, top: 16, width: 170, height: 120, borderRadius: 14, overflow: 'hidden', background: '#a85a1c', border: '3px solid #fff'}}>
          <div style={{position: 'absolute', left: 85 - 50 * 2.2, top: 70 - 50 * 2.2}}><div style={{width: 220, height: 220}}><Ball c="US" r={50} e={'normal'} t={f} look={-0.3} acc={ACC.US} blinkSeed={1} /></div></div>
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
  let n = WINS.filter((w) => w.arrive && w.c !== 'TL' && f >= w.b + 10).length;
  const ms = SCENES.find((s) => s.type === 'msgs');
  if (ms && f >= ms.start) n += Math.min(5, Math.max(0, Math.floor((f - ms.start - 50) / 42) + 1));
  return n;
};
const deScene = SCENES.find((s) => s.p.enter === 'NL');
const crowdScene = SCENES.find((s) => s.p.crowd);
export const guestsAt = (f: number) => {
  if (crowdScene && f >= crowdScene.start + 40) return Math.min(195, 1 + Math.floor(eOut((f - crowdScene.start - 40) / 120) * 194));
  if (deScene && f >= deScene.start + 50) return 1;
  return 0;
};
export const HUD: React.FC<{f: number; cold?: boolean}> = ({f, cold}) => {
  const g = guestsAt(f), {m, flash} = clockAt(f);
  const day = m >= 24 * 60 ? 'NOV 27' : 'NOV 26';
  const n = cancelsAt(f);
  const lastC = (() => { for (let t = f; t > f - 30; t--) if (cancelsAt(t - 1) < cancelsAt(t)) return f - t; return 99; })();
  const bump = lastC < 20 ? 1 + 0.25 * Math.sin((lastC / 20) * Math.PI) : 1;
  const gb = g > 0 && g < 195 ? 1.08 : 1;
  const tree = deScene && f >= deScene.start + 60;
  return <>
    <div style={{position: 'absolute', right: 30, top: 26, width: 318, padding: '10px 18px 8px', borderRadius: 14, background: '#121212', border: '4px solid #3a3a3a', boxShadow: '0 8px 20px rgba(0,0,0,.5), inset 0 0 18px rgba(0,0,0,.8)'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, lineHeight: 1.05, color: g ? '#3ddc84' : '#ff4d4d', letterSpacing: 1.5}}>GUESTS AT<br />DINNER</div>
        <div style={{fontFamily: 'Lilita', fontSize: 64, lineHeight: 1, color: g ? '#3ddc84' : '#ff4d4d', textShadow: `0 0 14px ${g ? 'rgba(61,220,132,.7)' : 'rgba(255,77,77,.7)'}`, transform: `scale(${gb})`}}>{g}<span style={{fontSize: 28, opacity: 0.6}}>/195</span></div>
      </div>
    </div>
    <div style={{position: 'absolute', left: 30, top: 26, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 18px 8px 10px', borderRadius: 14, background: 'rgba(255,253,246,.95)', border: `4px solid ${INK}`, boxShadow: '0 6px 0 rgba(27,20,48,.45)', transform: `scale(${1 + flash * 0.1})`, transformOrigin: 'left top'}}>
      <div style={{width: 62, borderRadius: 8, overflow: 'hidden', border: `3px solid ${INK}`, textAlign: 'center'}}><div style={{background: '#c1121f', color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 15}}>NOV</div><div style={{fontFamily: 'Lilita', fontSize: 30, lineHeight: 1.1, color: INK}}>{day.slice(4)}</div></div>
      <div style={{fontFamily: 'Lilita', fontSize: 40, color: flash > 0.2 ? '#c1121f' : INK}}>{fmtClock(m)}</div>
    </div>
    {!cold && <div style={{position: 'absolute', right: 30, bottom: 26, width: 300, transform: 'rotate(-2deg)'}}>
      <div style={{background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 12, padding: '10px 16px 8px', boxShadow: '0 8px 0 rgba(27,20,48,.5)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 36px, rgba(80,120,200,.18) 36px 38px)'}}>
        <div style={{fontFamily: 'Lilita', fontSize: 25, color: '#c1121f', textAlign: 'center'}}>THANKSGIVING DINNER</div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: INK}}><span style={{color: '#2a9d8f'}}>✔ Said yes</span><span style={{fontFamily: 'Lilita', fontSize: 30}}>195</span></div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: INK}}><span style={{color: '#c1121f'}}>✘ Cancelled</span><span style={{fontFamily: 'Lilita', fontSize: 30, color: '#c1121f', transform: `scale(${bump})`}}>{n}</span></div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: INK}}><span>🌷 Flowers</span><span style={{fontFamily: 'Lilita', fontSize: 30, color: tree ? '#2a9d8f' : '#c1121f'}}>{tree ? '✔' : '✘'}</span></div>
      </div>
    </div>}
  </>;
};

// ---------------------------------------------------------------- crowd entry paths
const crowdEnter = (c: string, k: number, tx: number, ty: number) => {
  const i = CROWD.indexOf(c); const d0 = 6 + i * 5;
  const speed = ({UK: 50, DE: 60, LR: 34, JP: 34, MX: 30, BR: 28, KR: 26, TR: 44} as any)[c] || 40;
  const u = clamp((k - d0) / speed);
  const sx = 1790, sy = 700;
  let x = lerp(sx, tx, c === 'JP' ? Math.floor(u * 5) / 5 + eOut((u * 5) % 1) / 5 : c === 'DE' || c === 'UK' ? eIO(u) : eOut(u)), y = lerp(sy, ty, eOut(u));
  let rot = 0;
  if (c === 'MX' || c === 'LR') y -= Math.sin(u * Math.PI) * 320;
  if (c === 'TR') rot = (1 - u) * -360;
  if (c === 'KR') rot = (1 - eOut(u)) * 540;
  if (c === 'BR' || c === 'IN' || c === 'CA') y -= Math.abs(Math.sin(u * Math.PI * 3)) * 70 * (1 - u);
  if (c === 'IT') rot = Math.sin(u * Math.PI * 4) * 20 * (1 - u);
  return {x, y, rot, vis: k >= d0};
};

// ---------------------------------------------------------------- the room scene
export const Room: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p, k = f - s.start;
  const md = moodAt(s, f);
  const cam = camAt(s, f);
  const flick = md.storm > 0.5 ? flickerAt(f) : 0;
  const lastL = lineAt(f);
  const cast: string[] = p.cast || [];
  const crowd = !!p.crowd, final = !!p.final;
  const deIn = cast.includes('NL');
  const ent = p.enter === 'NL' ? eOut((k - 10) / 80) : 1;
  const bloom = deIn ? (p.enter === 'NL' ? clamp((k - 70) / 90) : 1) : 0;
  const door = crowd && !final ? Math.min(1, Math.sin(clamp(k / 150) * Math.PI) * 1.6) : p.enter === 'NL' ? Math.min(1, Math.sin(clamp(k / 90) * Math.PI) * 1.5) : (lineAt(f)?.o.phone === undefined && optAt(f, 'cam', s.start, s.end).v === 'door' && false ? 0.2 : 0);
  const exprO = lastOpt(f, 'expr');
  let eUS: Expr = (exprO.v as Expr) || 'happy';
  if (crowd) eUS = final ? 'happy' : 'laugh';
  if (lastL && lastL.spk !== 'US' && f < lastL.end + 30 && ['UK', 'MX', 'TR', 'JP', 'CA', 'BR', 'IT', 'TL'].includes(lastL.spk) && !crowd) eUS = (exprO.v === 'angry' || exprO.v === 'shock') ? exprO.v : 'normal';
  const inCall = !!callActive(f);
  let lookUS = inCall ? 1 : 0.2;
  if (lastL && (lastL.spk === 'NL' || crowd)) lookUS = 1;
  const hop = optAt(f, 'hop', s.start, s.end); const hopY = hop.v && f - hop.at < 36 ? -Math.sin(((f - hop.at) / 36) * Math.PI) * 60 : 0;
  const pd = lastOpt(f, 'pardon'); const pardon = pd.v && lastL && lastL.o.pardon ? clamp((f - pd.at - 60) / 16) : 0;
  const ph = lastOpt(f, 'phone'); const phK = ph.v && lastL && lastL.o.phone ? f - ph.at : -1;
  const sat = md.lonely * 0.45 + md.storm * 0.25;
  // actors (world coords)
  const actors: any[] = [];
  const [ux, uy, ur] = POS.US;
  actors.push({a: {c: 'US', x: ux, y: uy + hopY, r: ur, e: eUS, look: lookUS, lookY: md.lonely > 0.5 ? 0.4 : 0}, ex: {}});
  if (deIn) {
    const [dx, dy, dr] = POS.NL;
    const x = lerp(1820, dx, ent), y = lerp(640, dy, ent) - Math.abs(Math.sin(ent * Math.PI * 2)) * 30 * (1 - ent);
    const eDE: Expr = crowd ? 'laugh' : lastL && lastL.spk === 'NL' && f < lastL.end + 20 ? 'happy' : 'calm';
    const wetNL = p.enter === 'NL' || (k < 600 && !crowd && s.i === (deScene ? deScene.i : -1));
    actors.push({a: {c: 'NL', x, y, r: dr, e: eDE, look: -1}, ex: {acc: wetNL ? ['hood', 'drops'] : ['tulip'], lively: p.enter === 'NL' && k < 100 ? 1 : 0}});
  }
  if (crowd) for (const c of CROWD) {
    const [tx, ty, r] = POS[c];
    const en = crowdScene && s.start === crowdScene.start ? crowdEnter(c, k, tx, ty) : {x: tx, y: ty, rot: 0, vis: true};
    if (!en.vis) continue;
    const entering = crowdScene && s.start === crowdScene.start && k < 200;
    actors.push({a: {c, x: en.x, y: en.y, r, e: (['UK', 'DE', 'JP'].includes(c) ? 'happy' : 'laugh') as Expr, look: en.x > 1200 ? -1 : 1}, ex: {rot: en.rot, acc: (ACC[c] || []).concat(!final ? ['drops'] : []), lively: entering ? 1 : 0}, fo: CROWD.indexOf(c) * 11});
  }
  const back_ = actors.filter((x) => x.a.y < 1000), front = actors.filter((x) => x.a.y >= 1000);
  // speaker bubble position
  let bub: any = null;
  if (lastL && lastL.spk !== 'N' && lastL.spk !== 'ALL' && f <= lastL.end + 26) {
    const ac = actors.find((x) => x.a.c === lastL.spk);
    if (ac) { const sp = toScreen(cam, ac.a.x, ac.a.y - ac.a.r * 1.2); if (sp.x > 40 && sp.x < W - 40 && sp.y > 60 && sp.y < H) bub = {x: sp.x, y: sp.y}; else bub = {x: 520, y: 1000}; }
    else if (inCall || WINS.some((w) => w.c === lastL.spk && f >= w.a && f < w.b + 30)) bub = {x: callerBubbleAnchor.x, y: callerBubbleAnchor.y};
    else bub = {x: 520, y: 1000};
  }
  const tint = md.night * 0.22 + md.lonely * 0.4 + md.storm * 0.46 + md.party * 0.05;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1a0d10'}}>
    <AbsoluteFill style={{filter: sat > 0.02 ? `saturate(${1 - sat})` : undefined}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: WH, transformOrigin: '0 0', transform: `translate(${W / 2 - cam.x * cam.z}px,${H / 2 - cam.y * cam.z}px) scale(${cam.z})`}}>
        <DiningRoom f={f} s={s} md={md} bloom={bloom} door={door} flick={flick} chip={cam.shot === 'clock'} />
        {back_.map((x) => <Char key={x.a.c} a={x.a} f={f + (x.fo || 0)} ex={x.ex} />)}
        <TableFront f={f} md={md} bloom={bloom} pardon={pardon} />
        {front.map((x) => <Char key={x.a.c} a={x.a} f={f + (x.fo || 0)} ex={x.ex} />)}
        {phK >= 0 && <div style={{position: 'absolute', left: POS.NL[0] + 70, top: POS.NL[1] - 290, transform: `rotate(6deg) scale(${back(phK / 12)})`}}>
          <div style={{width: 200, height: 330, borderRadius: 26, background: '#111', border: `5px solid ${INK}`, padding: 10, boxSizing: 'border-box'}}>
            <div style={{width: '100%', height: '100%', borderRadius: 16, background: 'linear-gradient(180deg,#1b2a4a,#0e1630)', position: 'relative', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 8, top: 10, right: 8, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 15, color: '#fff', textAlign: 'center'}}>GROUP: EVERYBODY</div>
              {['UK', 'MX', 'TR', 'JP', 'CA', 'BR'].map((c, i) => { const u = eOut((phK - 20 - i * 14) / 10); return <div key={c} style={{position: 'absolute', left: 8, top: 36 + i * 38, display: 'flex', gap: 6, alignItems: 'center', opacity: u, transform: `translateX(${(1 - u) * 30}px)`}}><FlagDot c={c} s={24} /><div style={{background: '#3ddc84', borderRadius: 10, padding: '3px 8px', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 13, color: INK}}>ON MY WAY!!</div></div>; })}
            </div>
          </div>
        </div>}
      </div>
      {/* lighting */}
      <AbsoluteFill style={{background: `rgba(${md.party + md.warm > 0.5 ? '255,180,110' : '18,26,80'},${tint})`, mixBlendMode: 'multiply'}} />
      {md.eve + md.warm > 0 && <AbsoluteFill style={{background: `rgba(255,160,60,${0.14 * md.eve + 0.2 * md.warm})`, mixBlendMode: 'soft-light'}} />}
      {flick > 0 && <AbsoluteFill style={{background: 'rgba(0,0,20,.55)'}} />}
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) ${md.lonely > 0.5 ? 30 : 48}%, rgba(10,4,12,${0.35 + md.lonely * 0.3 + md.storm * 0.2}) 100%)`}} />
    </AbsoluteFill>
    {crowd && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 60}, (_, i) => { const x = (hash(i) * W + Math.sin(f / 40 + i) * 40) % W; const y = (hash(i * 9) * H + f * (2 + hash(i * 4) * 3)) % H; return i % 3 === 0 ? <circle key={i} cx={x} cy={y} r={6} fill="#fff" opacity={0.85} /> : <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={['#e63946', '#ffffff', '#ffd166', '#06d6a0', '#118ab2'][i % 5]} transform={`rotate(${f * 4 + i * 37} ${x + 6} ${y + 10})`} />; })}</svg>}
    <CallPanel f={f} />
    {bub && lastL && <Bubble l={lastL} f={f} x={bub.x} y={bub.y} />}
    <HUD f={f} cold={!!p.cold} />
    {p.chap && k < 100 && <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', transform: `scale(${back(k / 12) * clamp((100 - k) / 12)}) rotate(-4deg)`, fontFamily: 'Lilita', fontSize: 170, color: '#ffd166', WebkitTextStroke: `7px ${INK}`, textShadow: `0 12px 0 ${INK}`}}>{p.chap}</div>}
  </AbsoluteFill>;
};
export {SHOTS, POS as ROOMPOS};
