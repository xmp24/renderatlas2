// Christmas USA: the dining room set (world 2400x1350 with a virtual camera), video calls, HUD
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, FlagDot, Flag, INK} from './XmasChars';
import {W, H, clamp, eOut, eIO, back, lerp, hash, NAME, CROWD, ACC, LINES, SCENES, WINS, lineAt, amp, optAt, lastOpt, linesIn, Char, Bubble, Snow, sty, Line} from './XmasCore';

const WW = 2400, WH = 1350;
export const POS: Record<string, [number, number, number]> = {
  US: [980, 800, 112], DE: [1760, 812, 112],
  UK: [520, 806, 90], MX: [700, 796, 96], JP: [1365, 806, 84], IT: [1548, 800, 90], FR: [330, 806, 84],
  PH: [380, 1196, 100], IN: [640, 1214, 98], BR: [870, 1204, 106], NL: [1170, 1200, 96], CA: [1440, 1196, 104], AU: [1730, 1186, 110], KR: [1990, 1204, 92], SE: [2240, 1206, 88], FI: [2080, 830, 86],
};
const SHOTS: Record<string, {x: number; y: number; z: number}> = {
  wide: {x: 1200, y: 675, z: 0.8}, table: {x: 1180, y: 860, z: 1.5}, us: {x: 1010, y: 740, z: 1.8}, close: {x: 985, y: 735, z: 2.7},
  two: {x: 1370, y: 760, z: 1.32}, de: {x: 1770, y: 740, z: 1.9}, tree: {x: 2060, y: 620, z: 1.42}, door: {x: 1790, y: 560, z: 1.45},
  window: {x: 390, y: 430, z: 1.7}, clock: {x: 1200, y: 262, z: 2.7}, call: {x: 1335, y: 735, z: 1.4},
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
const camAt = (s: any, f: number) => {
  const ls = linesIn(s);
  let li = -1; for (let i = 0; i < ls.length; i++) if (ls[i].start <= f) li = i;
  const l = li >= 0 ? ls[li] : ls[0];
  let shot = (l && l.cam) || 'wide';
  let st = li >= 0 ? ls[li].start : s.start;
  for (let i = li - 1; i >= 0 && ls[i].cam === shot; i--) st = ls[i].start;
  if (s.p.enter === 'DE' && f < s.start + 150) { shot = 'two'; st = s.start; }
  if (s.p.crowd && !s.p.final && f < s.start + 140) { shot = 'wide'; st = s.start; }
  let c = {...(SHOTS[shot] || SHOTS.wide)};
  if (shot === 'pan' && l) { const u = eIO((f - l.start) / Math.max(1, l.end - l.start)); c = {x: lerp(560, 1880, u), y: 860, z: 1.45}; }
  if (shot === 'spk' && l) { const p = POS[l.spk] || POS.US; c = {x: p[0], y: p[1] - 70, z: 1.7}; }
  const k = f - st;
  const z = c.z * (1 + 0.045 * clamp(k / 480)) * (1 + 0.03 * (1 - eOut(k / 12)));
  const vw = W / z, vh = H / z;
  const x = clamp(c.x, vw / 2, WW - vw / 2), y = clamp(c.y, vh / 2, WH - vh / 2);
  return {x, y, z, shot};
};
const toScreen = (cam: any, x: number, y: number) => ({x: (x - cam.x) * cam.z + W / 2, y: (y - cam.y) * cam.z + H / 2});

// ---------------------------------------------------------------- props
const Tree: React.FC<{f: number; lit: number; grow: number; rot?: number}> = ({f, lit, grow, rot = 0}) => {
  const tiers = [[0, 520, 300], [-120, 430, 250], [-230, 340, 200], [-330, 250, 150], [-420, 160, 100]];
  const orn = Array.from({length: 26}, (_, i) => ({x: (hash(i * 3) - 0.5) * (0.9 - (i % 5) * 0.13), y: -40 - (i % 5) * 95 - hash(i) * 50, c: ['#e63946', '#ffd166', '#118ab2', '#f1faee', '#ef476f'][i % 5]}));
  return <g transform={`rotate(${rot}) scale(${grow})`}>
    <rect x={-34} y={0} width={68} height={70} fill="#6b4423" stroke={INK} strokeWidth={5} />
    {tiers.map(([y, w, h], i) => <path key={i} d={`M${-w / 2},${y + 20} Q0,${y + 50} ${w / 2},${y + 20} L${0},${y - h} Z`} fill={i % 2 ? '#1f7a43' : '#23894b'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
    {tiers.map(([y, w], i) => <path key={'g' + i} d={`M${-w / 2 + 30},${y + 6} Q0,${y + 40} ${w / 2 - 30},${y + 6}`} stroke="#ffd166" strokeWidth={5} fill="none" opacity={0.85 * lit} />)}
    {orn.map((o, i) => { const w = 520 - (i % 5) * 90; const on = lit > (i / 26); return <circle key={i} cx={o.x * w} cy={o.y} r={13} fill={o.c} stroke={INK} strokeWidth={3} opacity={on ? 1 : 0} />; })}
    {Array.from({length: 30}, (_, i) => { const tw = 0.5 + 0.5 * Math.sin(f * 0.12 + i * 1.7); const yy = -20 - (i % 6) * 80; const ww = 500 - (i % 6) * 80; return <circle key={'l' + i} cx={(hash(i * 13) - 0.5) * ww * 0.85} cy={yy - hash(i) * 40} r={6} fill={['#fff3b0', '#ffadad', '#a0e7ff'][i % 3]} opacity={lit * (0.4 + 0.6 * tw)} />; })}
    <g transform={`translate(0,${-505}) rotate(${Math.sin(f * 0.05) * 4}) scale(${lit > 0.95 ? 1 + 0.08 * Math.sin(f * 0.1) : lit})`}><path d="M0,-52 L14,-16 L52,-16 L22,8 L33,46 L0,24 L-33,46 L-22,8 L-52,-16 L-14,-16 Z" fill="#ffd166" stroke={INK} strokeWidth={5} strokeLinejoin="round" />{lit > 0.95 && <circle r={90} fill="#fff3b0" opacity={0.25 + 0.1 * Math.sin(f * 0.1)} />}</g>
  </g>;
};
const Present: React.FC<{x: number; y: number; w: number; h: number; c1: string; c2: string; tag?: string}> = ({x, y, w, h, c1, c2, tag}) => <g transform={`translate(${x},${y})`}>
  <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill={c1} stroke={INK} strokeWidth={4} />
  <rect x={-w * 0.08} y={-h} width={w * 0.16} height={h} fill={c2} /><rect x={-w / 2} y={-h * 0.62} width={w} height={h * 0.14} fill={c2} />
  <path d={`M0,${-h} q${-w * 0.28},${-h * 0.4} ${-w * 0.18},0 M0,${-h} q${w * 0.28},${-h * 0.4} ${w * 0.18},0`} stroke={c2} strokeWidth={8} fill="none" strokeLinecap="round" />
  <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill="none" stroke={INK} strokeWidth={4} />
  {tag && <g transform={`translate(${w * 0.18},${-h * 0.3}) rotate(8)`}><rect x={0} y={-12} width={36} height={24} rx={4} fill="#fffdf6" stroke={INK} strokeWidth={2} /><g transform="translate(4,-8)"><svg width={28} height={16} viewBox="0 0 28 16"><Flag c={tag} w={28} h={16} /></svg></g></g>}
</g>;

const Turkey: React.FC<{f: number; steam: number}> = ({f, steam}) => <g>
  <ellipse cx={0} cy={36} rx={210} ry={40} fill="#f4f1ea" stroke={INK} strokeWidth={6} />
  <path d="M-150,30 Q-170,-80 -40,-110 Q60,-130 140,-70 Q190,-20 150,30 Z" fill="#c8742c" stroke={INK} strokeWidth={6} />
  <path d="M-110,-40 Q-40,-95 60,-90" stroke="#e9a35d" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.8} />
  {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 120},${-10}) rotate(${d * -30})`}><path d="M0,0 Q20,-60 0,-90" stroke="#b5651d" strokeWidth={34} strokeLinecap="round" fill="none" /><circle cx={0} cy={-96} r={12} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={10} cy={-104} r={10} fill="#fff" stroke={INK} strokeWidth={4} /></g>)}
  {[0, 1, 2].map((i) => <path key={i} d={`M${-50 + i * 50},-130 q-18,-30 0,-60 q18,-30 0,-60`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={steam * (0.35 + 0.3 * Math.sin(f * 0.08 + i * 2))} transform={`translate(0,${-((f * 0.6 + i * 20) % 30)})`} />)}
  {[-170, 170].map((x) => <g key={x}><circle cx={x} cy={30} r={16} fill="#5b9a3c" stroke={INK} strokeWidth={3} /><circle cx={x + (x < 0 ? 20 : -20)} cy={36} r={10} fill="#e63946" stroke={INK} strokeWidth={3} /></g>)}
</g>;

const DiningRoom: React.FC<{f: number; s: any; md: Mood; tree: number; treeLit: number; door: number; flick: number; chip: boolean}> = ({f, s, md, tree, treeLit, door, flick, chip}) => {
  const dark = clamp(md.night * 0.6 + md.lonely + md.storm + md.party * 0.3 + md.warm * 0.3);
  const {m, flash} = clockAt(f);
  const hA = ((m / 60) % 12) * 30, mA = (m % 60) * 6;
  const sky = md.storm > 0.5 ? '#1a2240' : dark > 0.4 ? '#1f2c55' : '#5d7fb8';
  const sky2 = md.storm > 0.5 ? '#2c3456' : dark > 0.4 ? '#34477a' : '#e4a979';
  const lightsOn = md.lonely > 0.5 ? 0.45 : 1;
  const steam = md.lonely > 0.5 || md.storm > 0.5 ? 0 : 1;
  const candleH = md.lonely > 0.5 || md.storm > 0.5 ? 0.45 : md.night > 0.5 ? 0.7 : 1;
  const party = md.party > 0.5;
  return <svg width={WW} height={WH} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="wallg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a1f2b" /><stop offset="1" stopColor="#5e1520" /></linearGradient>
      <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7b4a2a" /><stop offset="1" stopColor="#4f2d18" /></linearGradient>
      <radialGradient id="fireglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffb347" stopOpacity="0.55" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
      <radialGradient id="candle" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe8a3" stopOpacity="0.6" /><stop offset="1" stopColor="#ffe8a3" stopOpacity="0" /></radialGradient>
      <linearGradient id="cloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf6" /><stop offset="1" stopColor="#e9e1cf" /></linearGradient>
    </defs>
    {/* wall: damask stripes */}
    <rect width={WW} height={900} fill="url(#wallg)" />
    {Array.from({length: 40}, (_, i) => <rect key={i} x={i * 60} y={0} width={26} height={900} fill="#8c2a37" opacity={0.45} />)}
    {Array.from({length: 40}, (_, i) => <path key={'d' + i} d={`M${i * 60 + 43},${120 + (i % 2) * 60} l10,18 l-10,18 l-10,-18 Z`} fill="#c99a3a" opacity={0.35} />)}
    <rect y={640} width={WW} height={260} fill="#3e5b3a" /><rect y={630} width={WW} height={16} fill="#c99a3a" stroke={INK} strokeWidth={3} />
    {Array.from({length: 24}, (_, i) => <rect key={'p' + i} x={30 + i * 100} y={670} width={70} height={190} rx={6} fill="none" stroke="#2c4429" strokeWidth={5} />)}
    <rect y={890} width={WW} height={460} fill="url(#floorg)" />
    {Array.from({length: 30}, (_, i) => <line key={'fl' + i} x1={i * 90 - 300} y1={890} x2={i * 120 - 900} y2={1350} stroke="#3e2312" strokeWidth={3} opacity={0.5} />)}
    <rect x={200} y={1000} width={2000} height={330} rx={30} fill="#8e1b26" opacity={0.75} /><rect x={230} y={1020} width={1940} height={290} rx={22} fill="none" stroke="#d4a24a" strokeWidth={6} opacity={0.7} />
    {/* window */}
    <g transform="translate(150,170)">
      <rect x={-18} y={-18} width={456} height={476} rx={10} fill="#f4efe1" stroke={INK} strokeWidth={7} />
      <svg x={0} y={0} width={420} height={440} viewBox="0 0 420 440">
        <rect width={420} height={440} fill={sky} /><rect y={220} width={420} height={220} fill={sky2} opacity={0.5} />
        {dark > 0.4 && md.storm < 0.5 && <circle cx={320} cy={80} r={34} fill="#f6f1d5" opacity={0.9} />}
        {party && Array.from({length: 4}, (_, i) => { const ph = ((f + i * 47) % 150) / 150; const cx = 80 + i * 90, cy = 160 - ph * 60; return <g key={i} opacity={1 - ph}>{Array.from({length: 10}, (_, j) => { const a = (j / 10) * Math.PI * 2; return <line key={j} x1={cx + Math.cos(a) * ph * 20} y1={cy + Math.sin(a) * ph * 20} x2={cx + Math.cos(a) * ph * 60} y2={cy + Math.sin(a) * ph * 60} stroke={['#ffd166', '#ef476f', '#06d6a0', '#a0e7ff'][i]} strokeWidth={4} strokeLinecap="round" />; })}</g>; })}
        <path d="M0,330 Q100,300 200,320 T420,310 V440 H0 Z" fill="#e9f1fb" />
        {[[40, 300], [150, 315], [300, 300]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><rect x={0} y={-60} width={80} height={60} fill="#6d5a6e" /><path d="M-10,-60 L40,-100 L90,-60 Z" fill="#f4f7fb" /><rect x={15} y={-45} width={18} height={18} fill={dark > 0.4 ? '#ffd27a' : '#c4ccd8'} /><rect x={48} y={-45} width={18} height={18} fill={dark > 0.4 ? '#ffd27a' : '#c4ccd8'} /></g>)}
        <Snow f={f} n={md.storm > 0.5 ? 90 : 40} w={420} h={440} sp={md.storm > 0.5 ? 4 : 1.2} wind={md.storm > 0.5 ? 3 : 0.4} />
      </svg>
      <rect x={202} y={0} width={16} height={440} fill="#f4efe1" stroke={INK} strokeWidth={3} /><rect x={0} y={212} width={420} height={16} fill="#f4efe1" stroke={INK} strokeWidth={3} />
      <rect x={-40} y={440} width={500} height={26} rx={5} fill="#f4efe1" stroke={INK} strokeWidth={6} />
      <path d="M-30,-40 Q210,40 450,-40" stroke="#2a7d4f" strokeWidth={26} fill="none" strokeLinecap="round" />
      {[-10, 100, 210, 320, 430].map((x, i) => <circle key={i} cx={x} cy={-30 + Math.sin((x + 30) / 480 * Math.PI) * 38} r={10} fill="#e63946" stroke={INK} strokeWidth={3} />)}
    </g>
    {/* fireplace */}
    <g transform="translate(660,450)">
      <rect x={-30} y={-30} width={420} height={40} rx={6} fill="#d8cbb0" stroke={INK} strokeWidth={6} />
      <rect x={0} y={10} width={360} height={430} fill="#b5a58a" stroke={INK} strokeWidth={6} />
      {Array.from({length: 6}, (_, r) => Array.from({length: 4}, (_, c) => <rect key={r + '_' + c} x={10 + c * 88 + (r % 2) * 40} y={20 + r * 70} width={80} height={60} fill="none" stroke="#8f7f66" strokeWidth={3} />))}
      <path d="M70,440 V200 Q180,120 290,200 V440 Z" fill="#1d1210" stroke={INK} strokeWidth={6} />
      <ellipse cx={180} cy={360} rx={300} ry={200} fill="url(#fireglow)" opacity={(md.storm > 0.5 ? 0.4 : 0.8) * (0.8 + 0.2 * Math.sin(f * 0.4))} />
      {[0, 1, 2, 3].map((i) => { const fl = Math.sin(f * 0.35 + i * 1.7) * 10; const hh = (md.lonely > 0.5 ? 60 : 110) + fl + i % 2 * 20; return <path key={i} d={`M${120 + i * 40},420 Q${110 + i * 40 + fl * 0.4},${420 - hh * 0.6} ${130 + i * 40},${420 - hh} Q${150 + i * 40 - fl * 0.4},${420 - hh * 0.5} ${150 + i * 40},420 Z`} fill={i % 2 ? '#ffb703' : '#fb8500'} opacity={0.95} />; })}
      <rect x={100} y={410} width={160} height={24} rx={10} fill="#6b4423" stroke={INK} strokeWidth={4} />
      {/* stockings */}
      {['US', 'DE', 'UK', 'MX'].map((c, i) => <g key={c} transform={`translate(${40 + i * 92},10) rotate(${Math.sin(f * 0.03 + i) * 2})`}><path d="M0,0 h44 v80 q0,30 -30,34 h-26 q-18,0 -12,-20 q6,-14 24,-14 Z" fill="#d62828" stroke={INK} strokeWidth={4} /><rect x={-4} y={-4} width={52} height={22} rx={6} fill="#fffdf6" stroke={INK} strokeWidth={4} /><g transform="translate(10,40)"><svg width={26} height={18} viewBox="0 0 26 18"><Flag c={c} w={26} h={18} /></svg></g></g>)}
      {/* garland on mantel */}
      <path d="M-30,-24 Q180,40 390,-24" stroke="#2a7d4f" strokeWidth={22} fill="none" strokeLinecap="round" />
      {[20, 100, 180, 260, 340].map((x, i) => <circle key={i} cx={x} cy={-8 + Math.sin((x + 30) / 420 * Math.PI) * 26} r={9} fill={['#ffd166', '#e63946'][i % 2]} stroke={INK} strokeWidth={3} />)}
    </g>
    {/* wall clock */}
    <g transform="translate(1200,250)">
      <circle r={92} fill="#fffdf6" stroke="#5a3a1e" strokeWidth={14} />
      <circle r={92} fill="none" stroke={INK} strokeWidth={4} />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-74} x2={0} y2={-62} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={8} x2={0} y2={-44} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${hA})`} />
      <line x1={0} y1={10} x2={0} y2={-68} stroke="#e63946" strokeWidth={6} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={9} fill={INK} />
      <path d="M-60,-110 Q0,-150 60,-110" stroke="#2a7d4f" strokeWidth={18} fill="none" strokeLinecap="round" /><circle cx={0} cy={-128} r={12} fill="#e63946" stroke={INK} strokeWidth={3} />
      {chip && <g transform={`translate(0,140) scale(${1 + flash * 0.2})`}><rect x={-100} y={-26} width={200} height={52} rx={14} fill={INK} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={flash > 0.2 ? '#ffd166' : '#7ef0b0'}>{fmtClock(m)}</text></g>}
    </g>
    {/* banner */}
    <g transform="translate(1530,150) rotate(-2)"><rect x={-150} y={-36} width={300} height={72} rx={12} fill="#fffdf6" stroke={INK} strokeWidth={5} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#c1121f">WELCOME, WORLD!</text></g>
    {/* front door */}
    <g transform="translate(1660,250)">
      <rect x={-16} y={-16} width={292} height={656} fill="#e9dfc8" stroke={INK} strokeWidth={6} />
      <rect width={260} height={624} fill={md.storm > 0.5 ? '#0f1630' : '#1b2a4a'} />
      {door > 0 && <svg x={0} y={0} width={260} height={624}><Snow f={f} n={50} w={260} h={624} sp={md.storm > 0.5 ? 5 : 2} wind={md.storm > 0.5 ? -3 : 0.5} /></svg>}
      <g transform={`scale(${1 - door * 0.82},1)`}>
        <rect width={260} height={624} fill="#2f5d3a" stroke={INK} strokeWidth={6} />
        <rect x={30} y={30} width={200} height={250} rx={8} fill="none" stroke="#244a2d" strokeWidth={8} /><rect x={30} y={320} width={200} height={260} rx={8} fill="none" stroke="#244a2d" strokeWidth={8} />
        <circle cx={226} cy={320} r={13} fill="#d4a24a" stroke={INK} strokeWidth={4} />
        <g transform="translate(130,170)"><circle r={74} fill="none" stroke="#1f7a43" strokeWidth={30} /><circle r={74} fill="none" stroke={INK} strokeWidth={3} opacity={0.4} />{Array.from({length: 8}, (_, i) => <circle key={i} cx={Math.cos(i * 0.8) * 74} cy={Math.sin(i * 0.8) * 74} r={8} fill="#e63946" />)}<path d="M-20,70 l20,-14 l20,14 l-8,40 M-20,70 l8,40" fill="#d62828" stroke="#d62828" strokeWidth={10} /></g>
      </g>
    </g>
    {/* string lights across the wall */}
    <path d={`M0,40 ${Array.from({length: 13}, (_, i) => `Q${i * 200 + 100},${110} ${(i + 1) * 200},40`).join(' ')}`} stroke="#2b2b2b" strokeWidth={4} fill="none" />
    {Array.from({length: 48}, (_, i) => { const x = i * 50 + 25; const ph = (x % 200) / 200; const y = 40 + Math.sin(ph * Math.PI) * 52; const on = (flick ? 0 : 1) * lightsOn * (0.55 + 0.45 * Math.sin(f * 0.08 + i * 2.1)) * (md.lonely > 0.5 && i % 2 ? 0.1 : 1); const col = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#ff9ff3'][i % 5]; return <g key={i}><circle cx={x} cy={y + 14} r={26} fill={col} opacity={on * 0.25} /><ellipse cx={x} cy={y + 14} rx={9} ry={13} fill={col} stroke={INK} strokeWidth={2.5} opacity={0.35 + 0.65 * on} /></g>; })}
    {/* tree corner */}
    <g transform="translate(2150,890)">
      <ellipse cx={0} cy={10} rx={220} ry={30} fill="#000" opacity={0.25} />
      {tree <= 0 && <g><rect x={-60} y={-40} width={120} height={50} rx={8} fill="#9c6b3c" stroke={INK} strokeWidth={5} /><g transform="translate(0,-260) rotate(4)"><line x1={0} y1={0} x2={0} y2={210} stroke="#6b4423" strokeWidth={10} /><rect x={-150} y={-80} width={300} height={110} rx={10} fill="#fffdf6" stroke={INK} strokeWidth={5} /><text y={-30} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#2a7d4f">TREE GOES</text><text y={16} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#2a7d4f">HERE ★</text></g></g>}
      {tree > 0 && <Tree f={f} lit={treeLit} grow={1} rot={(1 - tree) * -62} />}
    </g>
    {/* presents pile */}
    {[[1950, 1080, 120, 90, '#e63946', '#ffd166', 'MX'], [2080, 1100, 150, 110, '#118ab2', '#f1faee', 'JP'], [2240, 1090, 110, 140, '#2a9d8f', '#e63946', 'UK'], [2000, 990, 90, 70, '#ffd166', '#e63946', 'BR'], [2170, 980, 120, 80, '#7b2cbf', '#ffd166', 'CA'], [2330, 1000, 80, 100, '#e76f51', '#fff', 'FI']].map(([x, y, w, h, c1, c2, t], i) => <Present key={i} x={x as number} y={y as number} w={w as number} h={h as number} c1={c1 as string} c2={c2 as string} tag={t as string} />)}
    {/* chairs behind the table */}
    {Array.from({length: 13}, (_, i) => <g key={i} transform={`translate(${300 + i * 150},700)`}><path d="M-46,200 V20 Q0,-20 46,20 V200" fill="#7a4a2a" stroke={INK} strokeWidth={5} /><path d="M-30,40 Q0,14 30,40 V120 H-30 Z" fill="#a0522d" stroke={INK} strokeWidth={3} /></g>)}
  </svg>;
};
const TableFront: React.FC<{f: number; md: Mood}> = ({f, md}) => {
  const steam = md.lonely > 0.5 || md.storm > 0.5 ? 0 : 1;
  const candleH = md.lonely > 0.5 || md.storm > 0.5 ? 0.45 : md.night > 0.5 ? 0.75 : 1;
  const flags = ['UK', 'MX', 'JP', 'IT', 'AU', 'CA', 'PH', 'FI', 'NL', 'BR', 'FR', 'KR', 'IN', 'SE', 'DE', 'ES', 'CN', 'NG', 'TH', 'VN', 'SA'];
  return <svg width={WW} height={WH} style={{position: 'absolute', left: 0, top: 0}}>
    {/* table top & cloth */}
    <path d="M240,900 H2010 L2060,960 H190 Z" fill="url(#cloth)" stroke={INK} strokeWidth={6} />
    <rect x={190} y={958} width={1870} height={120} fill="#fffaf0" stroke={INK} strokeWidth={6} />
    <path d={`M190,1078 ${Array.from({length: 24}, (_, i) => `q39,22 78,0`).join(' ')}`} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    <rect x={190} y={990} width={1870} height={20} fill="#c1121f" opacity={0.85} />
    <rect x={240} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} /><rect x={1980} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} />
    {/* runner + plates + place cards */}
    <path d="M300,930 H1950" stroke="#2a7d4f" strokeWidth={16} opacity={0.7} />
    {Array.from({length: 12}, (_, i) => { const x = 330 + i * 140; if (x > 1050 && x < 1320) return null; return <g key={i} transform={`translate(${x},928)`}><ellipse rx={46} ry={13} fill="#fff" stroke={INK} strokeWidth={3} /><ellipse rx={30} ry={7} fill="#eee" /><g transform="translate(22,-30) rotate(-4)"><rect x={-26} y={-16} width={52} height={32} rx={3} fill="#fffdf6" stroke={INK} strokeWidth={2.5} /><g transform="translate(-18,-10)"><svg width={36} height={20} viewBox="0 0 36 20"><Flag c={flags[i % flags.length]} w={36} h={20} /></svg></g></g></g>; })}
    {/* candles */}
    {[560, 860, 1500, 1820].map((x, i) => <g key={i} transform={`translate(${x},930)`}><rect x={-10} y={-90 * candleH} width={20} height={90 * candleH} fill="#fffdf0" stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={-90 * candleH - 12} rx={8 + Math.sin(f * 0.4 + i) * 1.5} ry={15} fill="#ffb703" /><ellipse cx={0} cy={-90 * candleH - 40} rx={70} ry={70} fill="url(#candle)" /></g>)}
    {/* turkey, potatoes, pie, eggnog */}
    <g transform="translate(1190,900) scale(0.95)"><Turkey f={f} steam={steam} /></g>
    <g transform="translate(700,915)"><ellipse rx={90} ry={22} fill="#fff" stroke={INK} strokeWidth={5} /><path d="M-80,-4 Q-60,-70 0,-74 Q60,-70 80,-4 Z" fill="#fff6dc" stroke={INK} strokeWidth={5} /><rect x={-16} y={-78} width={32} height={20} rx={4} fill="#ffd166" stroke={INK} strokeWidth={3} /></g>
    <g transform="translate(1600,918)"><ellipse rx={100} ry={26} fill="#d9a066" stroke={INK} strokeWidth={5} /><ellipse cy={-8} rx={86} ry={18} fill="#e07b24" stroke={INK} strokeWidth={4} />{[-50, -20, 10, 40].map((x) => <path key={x} d={`M${x},-20 l20,24`} stroke="#d9a066" strokeWidth={6} />)}<path d="M-30,-14 q10,-10 20,0" stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" /></g>
    <g transform="translate(1910,912)"><path d="M-80,-60 H80 Q76,10 0,20 Q-76,10 -80,-60 Z" fill="#cfe8ff" stroke={INK} strokeWidth={5} opacity={0.95} /><ellipse cy={-60} rx={80} ry={16} fill="#fff4d6" stroke={INK} strokeWidth={4} /><rect x={-10} y={18} width={20} height={20} fill="#cfe8ff" stroke={INK} strokeWidth={4} /><text y={-20} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill="#1d4e89">EGGNOG</text></g>
    <g transform="translate(380,920)"><path d="M-40,-50 h80 l-10,60 h-60 Z" fill="#d62828" stroke={INK} strokeWidth={4} />{Array.from({length: 7}, (_, i) => { const a = (i * 2 * Math.PI) / 7; return <path key={i} d={`M0,-70 Q${Math.cos(a - 0.4) * 30},${-70 + Math.sin(a - 0.4) * 30} ${Math.cos(a) * 44},${-70 + Math.sin(a) * 44} Q${Math.cos(a + 0.4) * 30},${-70 + Math.sin(a + 0.4) * 30} 0,-70 Z`} fill="#e63946" stroke={INK} strokeWidth={2} />; })}<circle cy={-70} r={8} fill="#ffd166" /></g>
    {/* chairs in front (backs towards camera) */}
    {[420, 760, 1420, 1760].map((x, i) => <g key={i} transform={`translate(${x},1200)`}><rect x={-60} y={-130} width={120} height={180} rx={14} fill="#7a4a2a" stroke={INK} strokeWidth={5} /><rect x={-42} y={-110} width={84} height={120} rx={8} fill="#a0522d" stroke={INK} strokeWidth={3} /></g>)}
  </svg>;
};

// ---------------------------------------------------------------- video call panel
const PX = 1000, PY = 150, PW = 880, PH = 600;
const CallBG: React.FC<{c: string; f: number}> = ({c, f}) => {
  const sun = <g><circle cx={720} cy={110} r={64} fill="#ffd166" /><circle cx={720} cy={110} r={90 + 6 * Math.sin(f * 0.1)} fill="#ffd166" opacity={0.25} /></g>;
  switch (c) {
    case 'UK': return <g><rect width={PW} height={PH} fill="#3f5e7a" />{Array.from({length: 18}, (_, i) => <rect key={i} x={i * 50} width={22} height={PH} fill="#4a6c8a" />)}<rect y={420} width={PW} height={180} fill="#6b4a2a" /><g transform="translate(640,250)"><rect width={200} height={170} fill="#c9b79c" stroke={INK} strokeWidth={5} /><rect x={50} y={60} width={100} height={110} fill="#2b1a12" /><path d={`M70,170 q30,${-60 - 10 * Math.sin(f * 0.4)} 60,0`} fill="#fb8500" /></g><g transform={`translate(150,340) rotate(${Math.sin(f * 0.2) * 5})`}><rect x={-70} y={-16} width={140} height={32} rx={14} fill="#c1121f" stroke={INK} strokeWidth={4} /><path d="M-70,-16 l-26,-10 v52 l26,-10 M70,-16 l26,-10 v52 l26,-10" fill="#ffd166" stroke={INK} strokeWidth={3} /></g><text x={150} y={300} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#ffd166" opacity={(f % 90) < 20 ? 1 : 0}>BANG!</text></g>;
    case 'MX': return <g><rect width={PW} height={PH} fill="#20194a" />{[0, 1].map((r) => <g key={r}><path d={`M0,${50 + r * 70} Q440,${110 + r * 70} 880,${50 + r * 70}`} stroke="#333" strokeWidth={2} fill="none" />{Array.from({length: 14}, (_, i) => { const x = 30 + i * 62; const y = 50 + r * 70 + Math.sin((x / 880) * Math.PI) * 60; return <rect key={i} x={x - 20} y={y} width={40} height={48} fill={['#e63946', '#ffd166', '#06d6a0', '#ef476f', '#118ab2', '#f4a261'][(i + r) % 6]} transform={`rotate(${Math.sin(f * 0.05 + i) * 6} ${x} ${y})`} />; })}</g>)}<rect y={460} width={PW} height={140} fill="#a0522d" /><g transform={`translate(700,${230 + Math.sin(f * 0.08) * 10}) rotate(${Math.sin(f * 0.06) * 12})`}><line x1={0} y1={-150} x2={0} y2={-50} stroke="#ccc" strokeWidth={3} /><circle r={50} fill="#ffd166" stroke={INK} strokeWidth={4} />{Array.from({length: 7}, (_, i) => { const a = (i / 7) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 44},${Math.sin(a) * 44} L${Math.cos(a) * 100},${Math.sin(a) * 100} L${Math.cos(a + 0.3) * 46},${Math.sin(a + 0.3) * 46} Z`} fill={['#e63946', '#06d6a0', '#118ab2'][i % 3]} stroke={INK} strokeWidth={3} />; })}</g></g>;
    case 'JP': return <g><rect width={PW} height={PH} fill="#1a1f3a" /><rect x={480} y={80} width={360} height={380} fill="#f4efe1" stroke={INK} strokeWidth={5} /><g>{Array.from({length: 6}, (_, i) => <rect key={i} x={480 + i * 60} y={80} width={30} height={80} fill="#c1121f" />)}</g><rect x={480} y={160} width={360} height={8} fill={INK} /><text x={660} y={230} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#c1121f">CHICKEN</text><rect x={560} y={260} width={200} height={200} fill="#ffe8a3" stroke={INK} strokeWidth={4} />{Array.from({length: 6}, (_, i) => <g key={i} transform={`translate(${430 - i * 70},${470 + Math.sin(f * 0.1 + i) * 3})`}><circle r={30} fill="#fff" stroke={INK} strokeWidth={4} /><circle r={11} fill="#BC002D" /></g>)}<rect y={500} width={PW} height={100} fill="#3a3f5c" /><Snow f={f} n={30} w={PW} h={PH} sp={1} /></g>;
    case 'IT': return <g><rect width={PW} height={PH} fill="#f3e3c3" />{Array.from({length: 10}, (_, i) => <rect key={i} x={0} y={i * 60} width={PW} height={30} fill="#efd9b0" />)}<rect y={430} width={PW} height={170} fill="#b5523b" /><g transform="translate(660,330)"><rect x={-70} y={40} width={140} height={100} fill="#8a5a2b" stroke={INK} strokeWidth={5} /><path d="M-80,40 V-40 Q-80,-130 0,-130 Q80,-130 80,-40 V40 Z" fill="#d9a066" stroke={INK} strokeWidth={6} /><path d="M-80,-40 Q-80,-130 0,-130 Q80,-130 80,-40 Q0,-60 -80,-40 Z" fill="#8a4b1c" stroke={INK} strokeWidth={5} />{Array.from({length: 7}, (_, i) => <circle key={i} cx={-50 + (i % 4) * 34} cy={-10 + Math.floor(i / 4) * 34} r={6} fill="#5a2e16" />)}<ellipse cx={0} cy={-60} rx={200} ry={260} fill="#fff3b0" opacity={0.18 + 0.05 * Math.sin(f * 0.1)} /></g>{[540, 780].map((x) => <g key={x}><line x1={x} y1={330} x2={x} y2={470} stroke="#d4a24a" strokeWidth={8} /><circle cx={x} cy={326} r={10} fill="#d4a24a" /></g>)}<path d="M540,350 Q660,400 780,350" stroke="#c1121f" strokeWidth={10} fill="none" /></g>;
    case 'AU': return <g><rect width={PW} height={PH} fill="#7ec8f2" />{sun}<rect y={300} width={PW} height={90} fill="#2b8cc4" />{Array.from({length: 6}, (_, i) => <path key={i} d={`M${((i * 160 + f * 2) % 1000) - 100},330 q30,-20 60,0 t60,0`} stroke="#fff" strokeWidth={5} fill="none" />)}<rect y={380} width={PW} height={220} fill="#f2d49b" /><g transform="translate(690,420)"><rect x={-90} y={0} width={180} height={20} fill="#555" stroke={INK} strokeWidth={4} /><line x1={-60} y1={20} x2={-80} y2={120} stroke="#555" strokeWidth={8} /><line x1={60} y1={20} x2={80} y2={120} stroke="#555" strokeWidth={8} />{[-50, -10, 30].map((x, i) => <path key={i} d={`M${x},-6 q20,-26 40,-6`} stroke="#ff7f50" strokeWidth={12} fill="none" strokeLinecap="round" />)}{[0, 1, 2].map((i) => <path key={'s' + i} d={`M${-30 + i * 30},-20 q-10,-30 0,-60`} stroke="#ccc" strokeWidth={5} fill="none" opacity={0.5 + 0.3 * Math.sin(f * 0.1 + i)} />)}</g><g transform="translate(90,380)"><path d="M0,0 Q10,-150 -10,-260" stroke="#8a5a2b" strokeWidth={18} fill="none" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-10,-260 q${-90 + i * 45},${-30 + Math.abs(i - 2) * 25} ${-120 + i * 60},${40 + Math.abs(i - 2) * 20}`} stroke="#2a9d5c" strokeWidth={16} fill="none" strokeLinecap="round" />)}</g><text x={140} y={90} fontFamily="Lilita" fontSize={50} fill="#c1121f">30°C</text></g>;
    case 'PH': return <g><rect width={PW} height={PH} fill="#1b1d4a" />{[[620, 150, 1.0], [780, 260, 0.7], [470, 120, 0.6], [740, 420, 0.5]].map(([x, y, s], i) => <g key={i} transform={`translate(${x},${y + Math.sin(f * 0.05 + i) * 8}) scale(${s})`}><circle r={120} fill="#ffd166" opacity={0.15 + 0.08 * Math.sin(f * 0.1 + i)} /><path d="M0,-80 L22,-26 L78,-24 L34,10 L50,66 L0,34 L-50,66 L-34,10 L-78,-24 L-22,-26 Z" fill={['#ffd166', '#ef476f', '#06d6a0', '#a0e7ff'][i]} stroke="#fff" strokeWidth={5} /><path d="M-20,60 q-10,60 -30,100 M20,60 q10,60 30,100" stroke="#fff" strokeWidth={5} fill="none" /></g>)}<rect y={500} width={PW} height={100} fill="#2a2d5a" /><text x={40} y={80} fontFamily="Lilita" fontSize={36} fill="#ffd166">SINCE SEPTEMBER!</text></g>;
    case 'CA': return <g><rect width={PW} height={PH} fill="#9fb3c8" /><path d={`M0,${340 + Math.sin(f * 0.02) * 4} Q220,260 440,320 T880,280 V600 H0 Z`} fill="#f4f8fc" stroke="#b8c7dc" strokeWidth={5} /><g transform="translate(640,330)"><path d="M-110,0 Q-90,-50 -20,-56 Q60,-60 100,-10 Z" fill="#c1121f" stroke={INK} strokeWidth={4} /><line x1={70} y1={-40} x2={92} y2={-140} stroke={INK} strokeWidth={4} /><circle cx={92} cy={-144} r={6} fill="#e63946" /><path d="M-140,10 Q0,-30 140,10 V80 H-140 Z" fill="#f4f8fc" /></g><g transform="translate(220,420)"><path d="M-70,0 h140 l-16,90 h-108 Z" fill="#7a5230" stroke={INK} strokeWidth={4} />{Array.from({length: 5}, (_, i) => <rect key={i} x={-60 + i * 22} y={-40 - (i % 2) * 12} width={40} height={28} fill="#fffdf6" stroke={INK} strokeWidth={2.5} transform={`rotate(${(i - 2) * 8})`} />)}<text x={0} y={60} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#fff">SANTA MAIL</text></g><Snow f={f} n={80} w={PW} h={PH} sp={3} wind={1.5} /></g>;
    case 'FI': return <g><rect width={PW} height={PH} fill="#c98b52" />{Array.from({length: 12}, (_, i) => <rect key={i} y={i * 50} width={PW} height={4} fill="#a86d3a" />)}<rect x={470} y={50} width={300} height={200} fill="#0c1a36" stroke="#6b4423" strokeWidth={14} /><path d={`M480,${150 + Math.sin(f * 0.03) * 10} Q560,70 640,${140 - Math.sin(f * 0.04) * 15} T760,110`} stroke="#5ef2a3" strokeWidth={18} fill="none" opacity={0.6} /><path d="M480,180 Q580,120 760,170" stroke="#9b7bff" strokeWidth={10} fill="none" opacity={0.4} /><rect y={380} width={PW} height={60} fill="#a86d3a" stroke={INK} strokeWidth={4} /><rect y={480} width={PW} height={120} fill="#8a5a2b" />{Array.from({length: 5}, (_, i) => <path key={i} d={`M${120 + i * 150},${360 - ((f * 1.2 + i * 40) % 260)} q-20,-30 0,-60 q20,-30 0,-60`} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.25} />)}<text x={60} y={90} fontFamily="Lilita" fontSize={44} fill="#fff">-30°C</text><g transform="translate(140,330)"><path d="M-40,0 h80 l-10,60 h-60 Z" fill="#8a5a2b" stroke={INK} strokeWidth={4} /><line x1={30} y1={0} x2={60} y2={-50} stroke="#6b4423" strokeWidth={6} /></g></g>;
    case 'NL': return <g><rect width={PW} height={PH} fill="#26305e" />{[[430, 150, '#b5523b'], [530, 120, '#e9c46a'], [630, 170, '#6d5a6e'], [730, 130, '#2a9d8f'], [830, 160, '#c1121f']].map(([x, h, col], i) => <g key={i} transform={`translate(${x},${360})`}><path d={`M-50,0 V${-h} l20,-20 v-20 h60 v20 l20,20 V0 Z`} fill={col as string} stroke={INK} strokeWidth={4} />{[0, 1].map((r) => <g key={r}><rect x={-30} y={-(h as number) + 20 + r * 60} width={22} height={30} fill="#ffd27a" /><rect x={8} y={-(h as number) + 20 + r * 60} width={22} height={30} fill="#ffd27a" /></g>)}</g>)}<rect y={360} width={PW} height={240} fill="#1b4a6b" />{Array.from({length: 8}, (_, i) => <path key={i} d={`M${((i * 130 + f) % 960) - 60},${420 + (i % 3) * 50} h50`} stroke="#ffd27a" strokeWidth={4} opacity={0.5} />)}<g transform="translate(160,360)"><circle cx={-40} cy={-30} r={28} fill="none" stroke="#ddd" strokeWidth={5} /><circle cx={40} cy={-30} r={28} fill="none" stroke="#ddd" strokeWidth={5} /><path d="M-40,-30 L-5,-70 L40,-30 M-5,-70 L-12,-84 M-5,-70 L30,-70" stroke="#c1121f" strokeWidth={6} fill="none" /></g></g>;
    case 'BR': return <g><rect width={PW} height={PH} fill="#8fd3ff" />{sun}<path d="M420,330 Q460,120 520,110 Q560,120 580,250 Q620,200 660,330 Z" fill="#3f7d4f" stroke={INK} strokeWidth={4} /><rect y={320} width={PW} height={70} fill="#1d8fc4" /><rect y={380} width={PW} height={220} fill="#f7dca0" /><g transform="translate(740,470)"><path d="M0,-150 L60,0 H-60 Z" fill="#23894b" stroke={INK} strokeWidth={4} /><rect x={-10} y={0} width={20} height={30} fill="#6b4423" />{[0, 1, 2].map((i) => <circle key={i} cx={-30 + i * 30} cy={-40 - i * 20} r={8} fill={['#e63946', '#ffd166', '#118ab2'][i]} />)}</g><g transform="translate(160,440) rotate(-10)"><path d="M-20,0 L0,70 L20,0 Z" fill="#d9a066" stroke={INK} strokeWidth={3} /><circle cy={-12} r={24} fill="#ffadc8" stroke={INK} strokeWidth={3} /><circle cx={6} cy={-36} r={18} fill="#fff3b0" stroke={INK} strokeWidth={3} /></g><text x={80} y={90} fontFamily="Lilita" fontSize={50} fill="#c1121f">35°C</text></g>;
    case 'NR': return <g><rect width={PW} height={PH} fill="#071a12" /><g transform="translate(440,300)">{[60, 130, 200, 260].map((r) => <circle key={r} r={r} fill="none" stroke="#1f7a43" strokeWidth={3} />)}<line x1={-270} y1={0} x2={270} y2={0} stroke="#1f7a43" strokeWidth={2} /><line x1={0} y1={-270} x2={0} y2={270} stroke="#1f7a43" strokeWidth={2} /><path d={`M0,0 L${Math.cos(f * 0.05) * 260},${Math.sin(f * 0.05) * 260} A260,260 0 0 0 ${Math.cos(f * 0.05 - 0.5) * 260},${Math.sin(f * 0.05 - 0.5) * 260} Z`} fill="#3ddc84" opacity={0.25} />{(() => { const bx = -180 + ((f * 0.6) % 360), by = -90 + Math.sin(f * 0.02) * 20; return <g><circle cx={bx} cy={by} r={10} fill="#ff4d4d" /><circle cx={bx} cy={by} r={22} fill="none" stroke="#ff4d4d" strokeWidth={3} opacity={(f % 30) / 30} />{[1, 2, 3, 4].map((i) => <circle key={i} cx={bx - i * 18} cy={by + i * 3} r={4} fill="#3ddc84" opacity={1 - i * 0.2} />)}</g>; })()}</g><text x={40} y={70} fontFamily="Lilita" fontSize={40} fill="#3ddc84">NORAD · TRACKING</text><text x={40} y={560} fontFamily="Fredoka" fontWeight={700} fontSize={26} fill="#3ddc84">OBJECTS OVER NORTH AMERICA: 1</text></g>;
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
  const isNR = w.c === 'NR';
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
          <div style={{width: 140 * 4.4, height: 140 * 4.4}}><Ball c={w.c} r={140} e={A > 0.05 ? 'happy' : (w.c === 'BR' ? 'scared' : 'normal')} t={f} look={-0.6} sx={1 - A * 0.06} sy={1 + A * 0.09} rot={Math.sin(f * st.sp * 0.7 + st.ph) * st.tilt + A * 6 * Math.sin(f * 0.4)} acc={(ACC[w.c] || []).concat(w.c === 'CA' ? ['snowcap'] : [])} blinkSeed={4} wet={w.c === 'BR' || w.c === 'AU' ? 0 : 0} /></div>
        </div>}
        {isNR && <div style={{position: 'absolute', left: 560, top: 330, width: 260, height: 220, borderRadius: 20, background: 'rgba(0,0,0,.55)', border: '3px solid #3ddc84', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8}}>
          <svg width={110} height={110} viewBox="0 0 100 100"><circle cx={50} cy={50} r={40} fill="none" stroke="#3ddc84" strokeWidth={6} /><path d="M20,50 a30,30 0 0 1 60,0" fill="none" stroke="#3ddc84" strokeWidth={10} /><rect x={12} y={44} width={16} height={26} rx={6} fill="#3ddc84" /><rect x={72} y={44} width={16} height={26} rx={6} fill="#3ddc84" /><path d={`M30,${60 + amp('NR', f) * 10} q20,${10 + amp('NR', f) * 14} 40,0`} stroke="#3ddc84" strokeWidth={5} fill="none" /></svg>
          <div style={{fontFamily: 'Lilita', fontSize: 28, color: '#3ddc84'}}>OPERATOR</div>
        </div>}
        {/* self view */}
        <div style={{position: 'absolute', right: 16, top: 16, width: 170, height: 120, borderRadius: 14, overflow: 'hidden', background: '#7a1f2b', border: '3px solid #fff'}}>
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
  let n = WINS.filter((w) => w.arrive && w.c !== 'NR' && f >= w.b + 10).length;
  const ms = SCENES.find((s) => s.type === 'msgs');
  if (ms && f >= ms.start) n += Math.min(5, Math.max(0, Math.floor((f - ms.start - 50) / 42) + 1));
  return n;
};
const deScene = SCENES.find((s) => s.p.enter === 'DE');
const crowdScene = SCENES.find((s) => s.p.crowd);
export const guestsAt = (f: number) => {
  if (crowdScene && f >= crowdScene.start + 40) return Math.min(195, 1 + Math.floor(eOut((f - crowdScene.start - 40) / 120) * 194));
  if (deScene && f >= deScene.start + 50) return 1;
  return 0;
};
export const HUD: React.FC<{f: number; cold?: boolean}> = ({f, cold}) => {
  const g = guestsAt(f), {m, flash} = clockAt(f);
  const day = m >= 24 * 60 ? 'DEC 25' : 'DEC 24';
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
      <div style={{width: 62, borderRadius: 8, overflow: 'hidden', border: `3px solid ${INK}`, textAlign: 'center'}}><div style={{background: '#c1121f', color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 15}}>DEC</div><div style={{fontFamily: 'Lilita', fontSize: 30, lineHeight: 1.1, color: INK}}>{day.slice(4)}</div></div>
      <div style={{fontFamily: 'Lilita', fontSize: 40, color: flash > 0.2 ? '#c1121f' : INK}}>{fmtClock(m)}</div>
    </div>
    {!cold && <div style={{position: 'absolute', right: 30, bottom: 26, width: 300, transform: 'rotate(-2deg)'}}>
      <div style={{background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 12, padding: '10px 16px 8px', boxShadow: '0 8px 0 rgba(27,20,48,.5)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 36px, rgba(80,120,200,.18) 36px 38px)'}}>
        <div style={{fontFamily: 'Lilita', fontSize: 25, color: '#c1121f', textAlign: 'center'}}>CHRISTMAS DINNER</div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: INK}}><span style={{color: '#2a9d8f'}}>✔ Said yes</span><span style={{fontFamily: 'Lilita', fontSize: 30}}>195</span></div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: INK}}><span style={{color: '#c1121f'}}>✘ Cancelled</span><span style={{fontFamily: 'Lilita', fontSize: 30, color: '#c1121f', transform: `scale(${bump})`}}>{n}</span></div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: INK}}><span>🎄 Tree</span><span style={{fontFamily: 'Lilita', fontSize: 30, color: tree ? '#2a9d8f' : '#c1121f'}}>{tree ? '✔' : '✘'}</span></div>
      </div>
    </div>}
  </>;
};

// ---------------------------------------------------------------- crowd entry paths
const crowdEnter = (c: string, k: number, tx: number, ty: number) => {
  const i = CROWD.indexOf(c); const d0 = 6 + i * 5;
  const speed = ({UK: 50, FI: 70, NL: 56, JP: 34, MX: 30, BR: 28, KR: 26, AU: 44} as any)[c] || 40;
  const u = clamp((k - d0) / speed);
  const sx = 1790, sy = 700;
  let x = lerp(sx, tx, c === 'JP' ? Math.floor(u * 5) / 5 + eOut((u * 5) % 1) / 5 : c === 'FI' || c === 'UK' ? eIO(u) : eOut(u)), y = lerp(sy, ty, eOut(u));
  let rot = 0;
  if (c === 'MX' || c === 'PH') y -= Math.sin(u * Math.PI) * 320;
  if (c === 'AU') rot = (1 - u) * -360;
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
  const deIn = cast.includes('DE');
  const ent = p.enter === 'DE' ? eOut((k - 10) / 80) : 1;
  const treeU = deIn ? (p.enter === 'DE' ? eIO((k - 60) / 50) : 1) : 0;
  const treeLit = deIn ? (p.enter === 'DE' ? clamp((k - 110) / 70) : 1) : 0;
  const door = crowd && !final ? Math.min(1, Math.sin(clamp(k / 150) * Math.PI) * 1.6) : p.enter === 'DE' ? Math.min(1, Math.sin(clamp(k / 90) * Math.PI) * 1.5) : (lineAt(f)?.o.phone === undefined && optAt(f, 'cam', s.start, s.end).v === 'door' && false ? 0.2 : 0);
  const exprO = lastOpt(f, 'expr');
  let eUS: Expr = (exprO.v as Expr) || 'happy';
  if (crowd) eUS = final ? 'happy' : 'laugh';
  if (lastL && lastL.spk !== 'US' && f < lastL.end + 30 && ['UK', 'MX', 'JP', 'IT', 'AU', 'PH', 'CA', 'FI', 'NL', 'BR', 'NR'].includes(lastL.spk) && !crowd) eUS = (exprO.v === 'angry' || exprO.v === 'shock') ? exprO.v : 'normal';
  const inCall = !!callActive(f);
  let lookUS = inCall ? 1 : 0.2;
  if (lastL && (lastL.spk === 'DE' || crowd)) lookUS = 1;
  const hop = optAt(f, 'hop', s.start, s.end); const hopY = hop.v && f - hop.at < 36 ? -Math.sin(((f - hop.at) / 36) * Math.PI) * 60 : 0;
  const pres = lastOpt(f, 'present'); const prK = pres.v && lastL && lastL.o.present ? f - pres.at : -1;
  const ph = lastOpt(f, 'phone'); const phK = ph.v && lastL && lastL.o.phone ? f - ph.at : -1;
  const sat = md.lonely * 0.45 + md.storm * 0.25;
  // actors (world coords)
  const actors: any[] = [];
  const [ux, uy, ur] = POS.US;
  actors.push({a: {c: 'US', x: ux, y: uy + hopY, r: ur, e: eUS, look: lookUS, lookY: md.lonely > 0.5 ? 0.4 : 0}, ex: {}});
  if (deIn) {
    const [dx, dy, dr] = POS.DE;
    const x = lerp(1820, dx, ent), y = lerp(640, dy, ent) - Math.abs(Math.sin(ent * Math.PI * 2)) * 30 * (1 - ent);
    const eDE: Expr = crowd ? 'laugh' : lastL && lastL.spk === 'DE' && f < lastL.end + 20 ? 'happy' : 'calm';
    actors.push({a: {c: 'DE', x, y, r: dr, e: eDE, look: -1}, ex: {acc: ['scarf', 'beanie'].concat(p.enter === 'DE' || (k < 600 && !crowd && s.i === (deScene ? deScene.i : -1)) ? ['snowcap'] : [])}});
  }
  if (crowd) for (const c of CROWD) {
    const [tx, ty, r] = POS[c];
    const en = crowdScene && s.start === crowdScene.start ? crowdEnter(c, k, tx, ty) : {x: tx, y: ty, rot: 0, vis: true};
    if (!en.vis) continue;
    const snow = !final ? ['snowcap'] : [];
    actors.push({a: {c, x: en.x, y: en.y, r, e: (['NL', 'FI', 'UK', 'SE'].includes(c) ? 'happy' : 'laugh') as Expr, look: en.x > 1200 ? -1 : 1}, ex: {rot: en.rot, acc: (ACC[c] || []).concat(snow)}, fo: CROWD.indexOf(c) * 11});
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
        <DiningRoom f={f} s={s} md={md} tree={treeU} treeLit={treeLit} door={door} flick={flick} chip={cam.shot === 'clock'} />
        {back_.map((x) => <Char key={x.a.c} a={x.a} f={f + (x.fo || 0)} ex={x.ex} />)}
        <TableFront f={f} md={md} />
        {front.map((x) => <Char key={x.a.c} a={x.a} f={f + (x.fo || 0)} ex={x.ex} />)}
        {prK >= 0 && <div style={{position: 'absolute', left: ux + 60, top: uy - 40 - eOut(prK / 20) * 80, transform: `rotate(${-8 + Math.sin(f * 0.1) * 4}deg) scale(${back(prK / 14)})`}}>
          <svg width={220} height={170} viewBox="0 0 220 170"><path d="M40,20 L80,10 Q110,30 140,10 L180,20 L210,70 L180,84 L170,60 V160 H50 V60 L40,84 L10,70 Z" fill="#c1121f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${60 + i * 30},110 l12,-14 l12,14`} stroke="#fff" strokeWidth={5} fill="none" />)}<path d="M95,60 l15,-14 l15,14" stroke="#ffd166" strokeWidth={6} fill="none" /><text x={110} y={150} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill="#fff">CANADA</text></svg>
        </div>}
        {phK >= 0 && <div style={{position: 'absolute', left: POS.DE[0] + 80, top: POS.DE[1] - 260, transform: `rotate(6deg) scale(${back(phK / 12)})`}}>
          <div style={{width: 200, height: 330, borderRadius: 26, background: '#111', border: `5px solid ${INK}`, padding: 10, boxSizing: 'border-box'}}>
            <div style={{width: '100%', height: '100%', borderRadius: 16, background: 'linear-gradient(180deg,#1b2a4a,#0e1630)', position: 'relative', overflow: 'hidden'}}>
              <svg width={170} height={200} style={{position: 'absolute', left: 5, top: 30}}><g transform="translate(85,190) scale(0.3)"><Tree f={f} lit={1} grow={1} /></g><Snow f={f} n={20} w={170} h={200} sp={2} /></svg>
              <div style={{position: 'absolute', left: 10, bottom: 12, fontFamily: 'Lilita', fontSize: 26, color: '#ff4d6d'}}>♥ {Math.min(9999, Math.floor(eOut(phK / 120) * 1950) * 5)}</div>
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
