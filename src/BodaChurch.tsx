// Boda Colombia: the colonial church in Cartagena (world 2400x1350 with a virtual camera), video calls, HUD
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, FlagDot, Flag, INK} from './BodaChars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, NAME, CROWD, ACC, LINES, SCENES, WINS, lineAt, amp, optAt, lastOpt, linesIn, Char, Bubble, sty, Line, Rain, Confetti, Petals, Cafe} from './BodaCore';

const WW = 2400, WH = 1350;
export const POS: Record<string, [number, number, number]> = {
  CO: [1090, 805, 112], VE: [1540, 812, 108],
  BO: [300, 925, 80], CL: [430, 925, 84], PE: [565, 925, 90], EC: [705, 925, 86],
  CU: [1650, 928, 84], DO: [1780, 928, 82], PA: [1905, 928, 82], CR: [2030, 928, 80],
  UY: [150, 1200, 90], AR: [330, 1190, 100], PY: [510, 1200, 92], IT: [690, 1205, 94], ES: [875, 1195, 100],
  JP: [1080, 1215, 88], KR: [1290, 1215, 86], FR: [1460, 1205, 92], DE: [1640, 1210, 94], PT: [1815, 1205, 90], MX: [1990, 1190, 102], BR: [2160, 1195, 100], US: [2320, 1200, 94],
};
const CAFE = {x: 1330, y: 868, s: 0.74};
const SHOTS: Record<string, {x: number; y: number; z: number}> = {
  wide: {x: 1200, y: 675, z: 0.8}, co: {x: 1120, y: 740, z: 1.8}, close: {x: 1095, y: 735, z: 2.7}, two: {x: 1230, y: 750, z: 1.5},
  cafe: {x: 1320, y: 740, z: 2.3}, altar: {x: 1200, y: 600, z: 1.05}, pews: {x: 1200, y: 1060, z: 1.15}, door: {x: 330, y: 600, z: 1.45},
  clock: {x: 290, y: 250, z: 2.6}, ve: {x: 1520, y: 740, z: 1.9}, band: {x: 1850, y: 700, z: 1.6}, buffet: {x: 2200, y: 800, z: 1.6}, call: {x: 1335, y: 735, z: 1.4},
};
// ---------------------------------------------------------------- lighting moods
type Mood = {morn: number; noon: number; aft: number; lonely: number; rain: number; warm: number; party: number};
const M0: Mood = {morn: 0, noon: 0, aft: 0, lonely: 0, rain: 0, warm: 0, party: 0};
const mood = (tod: string): Mood => ({...M0, [tod || 'morn']: 1});
const isCh = (s: any) => s.type === 'church';
const moodAt = (s: any, f: number): Mood => {
  const cur = mood(s.p.tod);
  let first = s; for (let i = s.i - 1; i >= 0; i--) { if (!isCh(SCENES[i]) || SCENES[i].p.tod !== s.p.tod) break; first = SCENES[i]; }
  const prev = first.i > 0 && isCh(SCENES[first.i - 1]) ? SCENES[first.i - 1] : null;
  if (!prev || prev.p.cold) return cur;
  const u = eIO((f - first.start) / 90); const p = mood(prev.p.tod);
  const o: any = {}; for (const k of Object.keys(M0)) o[k] = lerp((p as any)[k], (cur as any)[k], u); return o;
};
const mins = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
export const fmtClock = (v: number) => `${Math.floor(v / 60) % 24}:${String(Math.floor(v % 60)).padStart(2, '0')}`;
export const clockAt = (f: number) => {
  let prev: any = null, cur: any = null;
  for (const s of SCENES) if (s.p.clock && s.start <= f) { if (cur && cur.p.clock !== s.p.clock) prev = cur; cur = s; }
  if (!cur) return {m: 9 * 60, flash: 0};
  const target = mins(cur.p.clock);
  let first = cur; for (const s of SCENES) if (s.p.clock === cur.p.clock && s.start <= f) { first = s; break; }
  if (!prev || prev.p.cold || cur.p.cold) return {m: target, flash: 0};
  const u = eIO((f - first.start) / 45);
  return {m: lerp(mins(prev.p.clock), target, u), flash: clamp(1 - (f - first.start) / 55)};
};
const lightningAt = (f: number) => { // flashes during the downpour
  for (const s of SCENES) if (isCh(s) && s.p.tod === 'rain' && f >= s.start && f < s.end) {
    const k = f - s.start; const ph = k % 260;
    return ph < 5 ? 1 : ph > 9 && ph < 13 ? 0.6 : 0;
  }
  return 0;
};
// ---------------------------------------------------------------- camera
const camAt = (s: any, f: number) => {
  const ls = linesIn(s);
  let li = -1; for (let i = 0; i < ls.length; i++) if (ls[i].start <= f) li = i;
  const l = li >= 0 ? ls[li] : ls[0];
  let shot = (l && l.cam) || 'wide';
  let st = li >= 0 ? ls[li].start : s.start;
  for (let i = li - 1; i >= 0 && ls[i].cam === shot; i--) st = ls[i].start;
  if (s.p.enter === 'VE' && f < s.start + 130) { shot = 'door'; st = s.start; }
  if (s.p.enter === 'VE' && f >= s.start + 130 && f < s.start + 200) { shot = 'two'; st = s.start + 130; }
  if (s.p.crowd && !s.p.final && f < s.start + 300) { shot = 'wide'; st = s.start; }
  let c = {...(SHOTS[shot] || SHOTS.wide)};
  if (shot === 'pan' && l) { const u = eIO((f - l.start) / Math.max(1, l.end - l.start)); c = {x: lerp(420, 2000, u), y: 1010, z: 1.35}; }
  if (shot === 'spk' && l) { const p = POS[l.spk] || POS.CO; c = {x: p[0], y: p[1] - 70, z: 1.65}; }
  const k = f - st;
  const z = c.z * (1 + 0.05 * clamp(k / 480)) * (1 + 0.035 * (1 - eOut(k / 12)));
  const drift = Math.sin((f - st) / 140) * 14;
  const vw = W / z, vh = H / z;
  const x = clamp(c.x + drift, vw / 2, WW - vw / 2), y = clamp(c.y, vh / 2, WH - vh / 2);
  return {x, y, z, shot};
};
const toScreen = (cam: any, x: number, y: number) => ({x: (x - cam.x) * cam.z + W / 2, y: (y - cam.y) * cam.z + H / 2});

// ---------------------------------------------------------------- props
export const Bouquet: React.FC<{x: number; y: number; s?: number; f: number; seed?: number}> = ({x, y, s = 1, f, seed = 0}) => {
  const cols = ['#e63946', '#ffd166', '#ff8fab', '#ffffff', '#f4a261', '#c77dff', '#ff4d6d', '#fcd116'];
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    {Array.from({length: 9}, (_, i) => <path key={'l' + i} d={`M0,0 Q${(i - 4) * 22},-70 ${(i - 4) * 40 + Math.sin(f * 0.03 + i) * 4},-120`} stroke="#3f8a3b" strokeWidth={8} fill="none" />)}
    {Array.from({length: 7}, (_, i) => <ellipse key={'lf' + i} cx={(i - 3) * 44} cy={-90 - Math.abs(i - 3) * -8} rx={26} ry={11} fill="#4f9a3c" stroke={INK} strokeWidth={3} transform={`rotate(${(i - 3) * 20} ${(i - 3) * 44} ${-90})`} />)}
    {Array.from({length: 16}, (_, i) => { const a = -Math.PI / 2 + (hash(i + seed * 50) - 0.5) * 2.4; const rr = 60 + hash(i * 7 + seed) * 70; const cx = Math.cos(a) * rr, cy = -60 + Math.sin(a) * rr * 0.9; const c = cols[(i + seed) % cols.length];
      return <g key={i} transform={`translate(${cx},${cy}) rotate(${f * 0.2 + i * 40})`}>{[0, 1, 2, 3, 4, 5].map((j) => <ellipse key={j} cx={Math.cos(j * 1.05) * 13} cy={Math.sin(j * 1.05) * 13} rx={13} ry={9} fill={c} stroke={INK} strokeWidth={2.5} transform={`rotate(${j * 60} ${Math.cos(j * 1.05) * 13} ${Math.sin(j * 1.05) * 13})`} />)}<circle r={8} fill={c === '#ffd166' ? '#e76f51' : '#ffd166'} stroke={INK} strokeWidth={2} /></g>; })}
  </g>;
};
const Vase: React.FC<{x: number; y: number; f: number; seed: number}> = ({x, y, f, seed}) => <g>
  <g transform={`translate(${x},${y})`}><path d="M-60,0 Q-80,-60 -40,-110 H40 Q80,-60 60,0 Z" fill="#2a6f97" stroke={INK} strokeWidth={6} /><path d="M-40,-110 H40" stroke="#f2e8cf" strokeWidth={8} /><path d="M-50,-40 Q0,-20 50,-40" stroke="#f2e8cf" strokeWidth={6} fill="none" opacity={0.7} /></g>
  <Bouquet x={x} y={y - 100} s={1.25} f={f} seed={seed} />
</g>;
const Candle: React.FC<{x: number; y: number; f: number; h: number; i: number}> = ({x, y, f, h, i}) => <g transform={`translate(${x},${y})`}>
  <rect x={-6} y={-60} width={12} height={60} fill="#c9a227" stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={-62} rx={30} ry={8} fill="#d4a017" stroke={INK} strokeWidth={3} />
  <rect x={-12} y={-62 - 110 * h} width={24} height={110 * h} rx={4} fill="#fffaf0" stroke={INK} strokeWidth={3} />
  <ellipse cx={0} cy={-62 - 110 * h - 14} rx={8 + Math.sin(f * 0.4 + i) * 1.5} ry={16} fill="#ffb703" />
  <ellipse cx={0} cy={-62 - 110 * h - 30} rx={70} ry={70} fill="url(#candleg)" />
</g>;
const Accordion: React.FC<{f: number; play: number}> = ({f, play}) => { const sq = 1 + play * 0.16 * Math.sin(f * 0.25); return <g>
  <rect x={-90} y={-70} width={40} height={140} rx={8} fill="#c1121f" stroke={INK} strokeWidth={5} />{Array.from({length: 8}, (_, i) => <circle key={i} cx={-70} cy={-52 + i * 15} r={5} fill="#fffaf0" />)}
  <g transform={`scale(${sq},1)`}>{Array.from({length: 7}, (_, i) => <rect key={i} x={-50 + i * 14} y={-62} width={14} height={124} fill={i % 2 ? '#1b1430' : '#3a2f5a'} stroke={INK} strokeWidth={2} />)}</g>
  <rect x={50 * sq} y={-70} width={44} height={140} rx={8} fill="#c1121f" stroke={INK} strokeWidth={5} />{Array.from({length: 10}, (_, i) => <rect key={i} x={56 * sq} y={-62 + i * 13} width={32} height={9} rx={2} fill={i % 2 ? '#1b1430' : '#fffaf0'} />)}
</g>; };
const Band: React.FC<{f: number; play: number}> = ({f, play}) => <g transform="translate(1640,880)">
  <rect x={0} y={-30} width={420} height={36} fill="#7a4a2a" stroke={INK} strokeWidth={5} /><rect x={0} y={-30} width={420} height={10} fill="#a0663a" />
  <g transform={`translate(85,${-150 - play * Math.abs(Math.sin(f * 0.12)) * 10}) rotate(${play * Math.sin(f * 0.12) * 5})`}><Accordion f={f} play={play} /></g>
  <line x1={85} y1={-80} x2={85} y2={-30} stroke={INK} strokeWidth={6} />
  {/* caja vallenata */}
  <g transform={`translate(230,${-110 - play * Math.max(0, Math.sin(f * 0.5)) * 8})`}><path d="M-55,-50 H55 L45,70 H-45 Z" fill="#b5651d" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-50} rx={55} ry={14} fill="#f2e2c4" stroke={INK} strokeWidth={4} />{[-30, 0, 30].map((x) => <line key={x} x1={x * 1.1} y1={-40} x2={x * 0.9} y2={66} stroke="#7a3e10" strokeWidth={4} />)}<path d="M-50,10 H50" stroke="#fcd116" strokeWidth={6} /></g>
  {/* guacharaca */}
  <g transform={`translate(350,-130) rotate(${-30 + play * Math.sin(f * 0.6) * 8})`}><rect x={-14} y={-90} width={28} height={180} rx={14} fill="#c8742c" stroke={INK} strokeWidth={5} />{Array.from({length: 12}, (_, i) => <line key={i} x1={-12} y1={-75 + i * 13} x2={12} y2={-75 + i * 13} stroke="#7a3e10" strokeWidth={3} />)}</g>
  <g transform={`translate(390,${-170 + play * Math.sin(f * 0.6) * 30})`}><line x1={0} y1={0} x2={0} y2={60} stroke="#999" strokeWidth={6} /><rect x={-10} y={-14} width={20} height={20} fill="#5a3a1e" /></g>
  <g transform="translate(210,-300) rotate(-3)"><rect x={-170} y={-36} width={340} height={64} rx={12} fill="#fffaf0" stroke={INK} strokeWidth={5} /><text x={0} y={10} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#c1121f">VALLENATO EN VIVO</text></g>
  {play > 0.5 && [0, 1, 2].map((i) => { const ph = ((f + i * 30) % 90) / 90; return <text key={i} x={60 + i * 140 + Math.sin(f * 0.05 + i) * 20} y={-220 - ph * 120} fontFamily="Lilita" fontSize={50} fill={['#FCD116', '#ff8fab', '#06d6a0'][i]} stroke={INK} strokeWidth={3} paintOrder="stroke" opacity={1 - ph}>♪</text>; })}
</g>;
const Buffet: React.FC<{f: number; hot: number}> = ({f, hot}) => <g transform="translate(2080,840)">
  <path d="M0,0 H320 L330,40 H-10 Z" fill="#fffdf6" stroke={INK} strokeWidth={5} /><rect x={-10} y={40} width={340} height={110} fill="#fffaf0" stroke={INK} strokeWidth={5} /><rect x={-10} y={60} width={340} height={14} fill="#FCD116" /><rect x={-10} y={74} width={340} height={8} fill="#003893" /><rect x={-10} y={82} width={340} height={8} fill="#CE1126" />
  {/* cake */}
  <g transform="translate(250,0)"><rect x={-60} y={-60} width={120} height={60} rx={6} fill="#fff6ea" stroke={INK} strokeWidth={4} /><rect x={-45} y={-110} width={90} height={50} rx={6} fill="#fff6ea" stroke={INK} strokeWidth={4} /><rect x={-30} y={-150} width={60} height={40} rx={6} fill="#fff6ea" stroke={INK} strokeWidth={4} />{[-48, -24, 0, 24, 48].map((x) => <circle key={x} cx={x} cy={-30} r={6} fill="#ff8fab" />)}<path d="M-60,-62 q15,12 30,0 t30,0 t30,0 t30,0" stroke="#ffd166" strokeWidth={5} fill="none" /><circle cx={-8} cy={-166} r={12} fill="#FCD116" stroke={INK} strokeWidth={3} /><rect x={4} y={-178} width={16} height={18} rx={3} fill="#fff" stroke={INK} strokeWidth={3} /></g>
  {/* bandeja paisa */}
  <g transform="translate(70,-8)"><ellipse rx={70} ry={20} fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={-30} cy={-6} rx={22} ry={9} fill="#f7f1e3" /><ellipse cx={-2} cy={-8} rx={18} ry={8} fill="#6b2f1a" /><ellipse cx={24} cy={-6} rx={16} ry={8} fill="#fff" /><circle cx={24} cy={-7} r={5} fill="#ffb703" /><path d="M36,-2 q14,-10 26,0" stroke="#c8742c" strokeWidth={9} strokeLinecap="round" fill="none" /><ellipse cx={-48} cy={2} rx={12} ry={6} fill="#7cb342" />{hot > 0.5 && [0, 1].map((i) => <path key={i} d={`M${-20 + i * 30},-24 q-8,-14 0,-28 q8,-14 0,-28`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.5 + 0.3 * Math.sin(f * 0.1 + i)} />)}</g>
  {/* arepas */}
  <g transform="translate(150,-6)">{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={0} cy={-i * 10} rx={30} ry={9} fill={i % 2 ? '#f1d18a' : '#e9c46a'} stroke={INK} strokeWidth={3} />)}</g>
  {/* aguardiente */}
  {[0, 1].map((i) => <g key={i} transform={`translate(${-40 + i * 26},-4)`}><rect x={-10} y={-80} width={20} height={80} rx={6} fill="#cfe8ff" stroke={INK} strokeWidth={3} opacity={0.95} /><rect x={-5} y={-100} width={10} height={22} fill="#cfe8ff" stroke={INK} strokeWidth={3} /><rect x={-10} y={-56} width={20} height={26} fill="#c1121f" /></g>)}
</g>;
const Pew: React.FC<{x: number; y: number; w: number; bow?: boolean; f: number}> = ({x, y, w, bow, f}) => <g transform={`translate(${x},${y})`}>
  <rect x={0} y={-130} width={w} height={130} rx={10} fill="#6e3f22" stroke={INK} strokeWidth={6} />
  <rect x={0} y={-130} width={w} height={22} rx={8} fill="#8a5330" stroke={INK} strokeWidth={4} />
  {Array.from({length: Math.floor(w / 110)}, (_, i) => <rect key={i} x={20 + i * 110} y={-96} width={80} height={80} rx={8} fill="none" stroke="#4f2b16" strokeWidth={4} />)}
  {bow && <g transform={`translate(${w > 0 ? 0 : 0},-120)`}><path d="M0,0 q-40,-30 -50,6 q30,10 50,-6 q40,-30 50,6 q-30,10 -50,-6" fill="#fffaf0" stroke={INK} strokeWidth={3} /><path d="M0,0 l-16,50 M0,0 l16,50" stroke="#fffaf0" strokeWidth={8} /><Bouquet x={0} y={-6} s={0.28} f={f} seed={x} /></g>}
</g>;

const ChurchSet: React.FC<{f: number; md: Mood; door: number; lit: number; play: number; flash: number; chip: boolean}> = ({f, md, door, lit, play, flash, chip}) => {
  const dark = clamp(md.lonely + md.rain + md.party * 0.5 + md.warm * 0.3);
  const {m, flash: cf} = clockAt(f);
  const hA = ((m / 60) % 12) * 30, mA = (m % 60) * 6;
  const sky = md.rain > 0.5 ? '#3d4a63' : md.party > 0.5 || md.warm > 0.5 ? '#2a2a5e' : md.lonely > 0.5 ? '#9a7aa0' : md.aft > 0.5 ? '#f4a259' : '#7ec8f2';
  const sky2 = md.rain > 0.5 ? '#56627d' : md.party > 0.5 || md.warm > 0.5 ? '#6a3f7a' : md.lonely > 0.5 ? '#d39a7a' : md.aft > 0.5 ? '#ffd29a' : '#c9ecff';
  const candleH = md.lonely > 0.5 || md.rain > 0.5 ? 0.45 : md.aft > 0.5 ? 0.7 : 1;
  const Win: React.FC<{x: number; y: number}> = ({x, y}) => <g transform={`translate(${x},${y})`}>
    <path d="M-90,380 V60 Q-90,-40 0,-40 Q90,-40 90,60 V380 Z" fill="#e9d7b0" stroke={INK} strokeWidth={6} />
    <svg x={-72} y={-26} width={144} height={392} viewBox="0 0 144 392" overflow="hidden">
      <defs><clipPath id={`wc${x}`}><path d="M0,392 V86 Q0,0 72,0 Q144,0 144,86 V392 Z" /></clipPath></defs>
      <g clipPath={`url(#wc${x})`}>
        <rect width={144} height={392} fill={sky} /><rect y={160} width={144} height={232} fill={sky2} opacity={0.6} />
        {md.rain < 0.5 && dark < 0.5 && <circle cx={100} cy={80} r={22} fill="#fff4c2" opacity={0.9} />}
        {(md.party > 0.5 || md.warm > 0.5) && Array.from({length: 3}, (_, i) => { const ph = ((f + i * 53) % 140) / 140; const cx = 30 + i * 45, cy = 120 - ph * 50; return <g key={i} opacity={1 - ph}>{Array.from({length: 9}, (_, j) => { const a = (j / 9) * Math.PI * 2; return <line key={j} x1={cx + Math.cos(a) * ph * 12} y1={cy + Math.sin(a) * ph * 12} x2={cx + Math.cos(a) * ph * 36} y2={cy + Math.sin(a) * ph * 36} stroke={['#FCD116', '#ff4d6d', '#06d6a0'][i]} strokeWidth={4} strokeLinecap="round" />; })}</g>; })}
        <path d="M0,300 Q40,280 72,292 T144,286 V392 H0 Z" fill="#2a6f97" opacity={0.85} />
        <rect x={10} y={250} width={34} height={60} fill="#f4a261" /><rect x={50} y={236} width={40} height={74} fill="#e9c46a" /><rect x={96} y={256} width={40} height={54} fill="#e76f51" />
        <path d="M120,300 Q126,240 112,200" stroke="#5a3a1e" strokeWidth={6} fill="none" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M112,200 q${-30 + i * 20},${-10 + Math.abs(i - 1.5) * 8} ${-40 + i * 26},${16}`} stroke="#2a9d5c" strokeWidth={7} fill="none" strokeLinecap="round" />)}
        {md.rain > 0.5 && <Rain f={f} n={40} w={144} h={392} sp={18} slant={3} op={0.7} seed={x} />}
      </g>
    </svg>
    <path d="M0,-26 V366 M-72,170 H72" stroke="#8a6a3a" strokeWidth={8} />
    <rect x={-104} y={372} width={208} height={22} rx={5} fill="#e9d7b0" stroke={INK} strokeWidth={5} />
    {/* bougainvillea over the arch */}
    {Array.from({length: 14}, (_, i) => { const a = Math.PI * (1.05 + i * 0.065); return <circle key={i} cx={Math.cos(a) * 104} cy={60 + Math.sin(a) * 110} r={14 + (i % 3) * 3} fill={i % 2 ? '#e0218a' : '#ff5fa2'} stroke={INK} strokeWidth={2} />; })}
  </g>;
  return <svg width={WW} height={WH} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="wallc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4e4bf" /><stop offset="1" stopColor="#e7cf9c" /></linearGradient>
      <linearGradient id="goldg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe08a" /><stop offset="1" stopColor="#c9962a" /></linearGradient>
      <radialGradient id="candleg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe8a3" stopOpacity="0.6" /><stop offset="1" stopColor="#ffe8a3" stopOpacity="0" /></radialGradient>
      <radialGradient id="altglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff3c4" stopOpacity="0.7" /><stop offset="1" stopColor="#fff3c4" stopOpacity="0" /></radialGradient>
      <linearGradient id="rayg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6d0" stopOpacity="0.5" /><stop offset="1" stopColor="#fff6d0" stopOpacity="0" /></linearGradient>
      <linearGradient id="doorlight" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffe3a0" stopOpacity="0.75" /><stop offset="1" stopColor="#ffe3a0" stopOpacity="0" /></linearGradient>
    </defs>
    {/* walls */}
    <rect width={WW} height={900} fill="url(#wallc)" />
    {Array.from({length: 7}, (_, i) => <g key={i} transform={`translate(${i * 400 - 100},0)`}><rect x={0} y={90} width={60} height={810} fill="#ead6a8" stroke="#c9a96b" strokeWidth={3} /><rect x={-12} y={830} width={84} height={70} fill="#d9be86" stroke={INK} strokeWidth={4} /><rect x={-12} y={80} width={84} height={34} fill="#d9be86" stroke={INK} strokeWidth={4} /></g>)}
    {/* wooden ceiling with beams */}
    <rect width={WW} height={90} fill="#6b3d1f" />{Array.from({length: 25}, (_, i) => <rect key={i} x={i * 100} y={0} width={36} height={90} fill="#4f2b16" />)}<rect y={84} width={WW} height={12} fill="#3e2312" />
    <rect y={880} width={WW} height={470} fill="#b5603a" />
    {Array.from({length: 12}, (_, r) => Array.from({length: 26}, (_, c) => <rect key={r + '_' + c} x={c * 96 + (r % 2) * 48 - 48} y={880 + r * 40} width={92} height={36} fill={(r + c) % 3 ? '#c06a42' : '#a85632'} opacity={0.9} />))}
    {/* red carpet + petals */}
    <path d="M1080,1350 L1140,880 H1260 L1320,1350 Z" fill="#a4161a" stroke={INK} strokeWidth={5} /><path d="M1100,1350 L1152,880 M1300,1350 L1248,880" stroke="#ffd166" strokeWidth={5} />
    {Array.from({length: 26}, (_, i) => <ellipse key={i} cx={1150 + hash(i) * 100 + (hash(i * 3) - 0.5) * (i / 26) * 140} cy={890 + (i / 26) * 440} rx={8} ry={5} fill={['#ff8fab', '#ffffff', '#ffd166'][i % 3]} transform={`rotate(${i * 40} ${1150 + hash(i) * 100} ${890 + (i / 26) * 440})`} />)}
    {/* windows */}
    <Win x={640} y={200} /><Win x={1760} y={200} />
    {md.rain < 0.5 && dark < 0.6 && <g opacity={0.6}>{[640, 1760].map((x) => <path key={x} d={`M${x - 70},180 L${x + 70},180 L${x + 260},900 L${x - 120},900 Z`} fill="url(#rayg)" />)}</g>}
    {/* rose window */}
    <g transform="translate(1200,210)">
      <circle r={112} fill="#e9d7b0" stroke={INK} strokeWidth={6} />
      {Array.from({length: 12}, (_, i) => { const a1 = (i / 12) * Math.PI * 2, a2 = ((i + 1) / 12) * Math.PI * 2; const c = ['#FCD116', '#003893', '#CE1126', '#2a9d8f'][i % 4]; return <path key={i} d={`M0,0 L${Math.cos(a1) * 94},${Math.sin(a1) * 94} A94,94 0 0 1 ${Math.cos(a2) * 94},${Math.sin(a2) * 94} Z`} fill={c} stroke={INK} strokeWidth={4} opacity={0.85 - dark * 0.3} />; })}
      <circle r={32} fill="#fff3c4" stroke={INK} strokeWidth={4} />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i / 12) * Math.PI * 2) * 94} y2={Math.sin((i / 12) * Math.PI * 2) * 94} stroke={INK} strokeWidth={3} />)}
    </g>
    {/* golden altarpiece (retablo) */}
    <g transform="translate(1200,830)">
      <ellipse cx={0} cy={-230} rx={420} ry={330} fill="url(#altglow)" opacity={0.6 + 0.4 * lit} />
      <path d="M-300,0 V-330 Q-300,-480 0,-500 Q300,-480 300,-330 V0 Z" fill="url(#goldg)" stroke={INK} strokeWidth={7} />
      <path d="M-240,0 V-310 Q-240,-420 0,-436 Q240,-420 240,-310 V0 Z" fill="#7a1f2b" stroke={INK} strokeWidth={5} />
      {[-270, 270].map((x) => <g key={x}><rect x={x - 18} y={-400} width={36} height={400} fill="#e9b949" stroke={INK} strokeWidth={4} />{Array.from({length: 8}, (_, i) => <path key={i} d={`M${x - 18},${-380 + i * 48} q18,12 36,0`} stroke="#a8791e" strokeWidth={4} fill="none" />)}</g>)}
      {/* sun motif */}
      <g transform={`translate(0,-330) rotate(${f * 0.05})`}>{Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a - 0.1) * 40},${Math.sin(a - 0.1) * 40} L${Math.cos(a) * (i % 2 ? 70 : 86)},${Math.sin(a) * (i % 2 ? 70 : 86)} L${Math.cos(a + 0.1) * 40},${Math.sin(a + 0.1) * 40} Z`} fill="#ffd166" stroke={INK} strokeWidth={3} />; })}<circle r={42} fill="#ffe08a" stroke={INK} strokeWidth={4} /><path d="M0,-24 V24 M-16,-6 H16" stroke="#a8791e" strokeWidth={7} strokeLinecap="round" /></g>
      {/* garland of flowers on the arch */}
      {Array.from({length: 17}, (_, i) => { const a = Math.PI * (1.08 + i * 0.0525); return <circle key={i} cx={Math.cos(a) * 270} cy={-330 + Math.sin(a) * 150} r={17} fill={['#ff8fab', '#ffffff', '#ffd166', '#e63946'][i % 4]} stroke={INK} strokeWidth={3} />; })}
    </g>
    {/* banner */}
    <g transform="translate(1200,410)">
      <path d="M-420,-60 Q0,40 420,-60" stroke="#5a3a1e" strokeWidth={4} fill="none" />
      {Array.from({length: 15}, (_, i) => { const u = i / 14; const x = -400 + u * 800; const y = -56 + Math.sin(u * Math.PI) * 52; return <path key={i} d={`M${x - 22},${y} L${x + 22},${y} L${x},${y + 44} Z`} fill={['#FCD116', '#003893', '#CE1126'][i % 3]} stroke={INK} strokeWidth={2.5} transform={`rotate(${Math.sin(f * 0.05 + i) * 4} ${x} ${y})`} />; })}
      <g transform="translate(0,96) rotate(-1.5)"><rect x={-260} y={-40} width={520} height={78} rx={16} fill="#fffdf6" stroke={INK} strokeWidth={5} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill="#c1121f">COLOMBIA ♥ EL CAFÉ</text></g>
    </g>
    {/* entrance door + clock */}
    <g transform="translate(120,330)">
      <path d="M-30,560 V120 Q-30,-40 170,-40 Q370,-40 370,120 V560 Z" fill="#d9be86" stroke={INK} strokeWidth={7} />
      <path d="M0,560 V130 Q0,0 170,0 Q340,0 340,130 V560 Z" fill={md.rain > 0.5 ? '#3d4a63' : md.party + md.warm > 0.5 ? '#ffd48a' : '#ffe9b8'} />
      {door > 0 && md.rain > 0.5 && <svg x={0} y={0} width={340} height={560} overflow="hidden"><Rain f={f} n={60} w={340} h={560} sp={22} slant={4} op={0.8} /></svg>}
      {door > 0 && md.rain < 0.5 && <g opacity={door}><path d="M0,560 L340,560 L900,900 L-200,900 Z" fill="url(#doorlight)" transform="translate(0,-340)" opacity={0.0} /></g>}
      {[0, 1].map((d) => <g key={d} transform={`translate(${d ? 340 : 0},0) scale(${(d ? -1 : 1) * (1 - door * 0.8)},1)`}>
        <path d="M0,560 V130 Q0,0 170,0 V560 Z" fill="#7a4a2a" stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((r) => <rect key={r} x={24} y={150 + r * 130} width={120} height={100} rx={8} fill="none" stroke="#5a3218" strokeWidth={7} />)}
        {Array.from({length: 4}, (_, i) => <circle key={i} cx={40 + i * 30} cy={110} r={7} fill="#d4a017" stroke={INK} strokeWidth={2} />)}
        <circle cx={150} cy={330} r={14} fill="#d4a017" stroke={INK} strokeWidth={4} />
      </g>)}
      {[-60, 400].map((x) => <g key={x} transform={`translate(${x},540)`}><path d="M-30,0 Q-40,-50 -20,-80 H20 Q40,-50 30,0 Z" fill="#c06a42" stroke={INK} strokeWidth={4} /><Bouquet x={0} y={-76} s={0.55} f={f} seed={x + 7} /></g>)}
    </g>
    <g transform="translate(290,250)">
      <circle r={70} fill="#fffdf6" stroke="#5a3a1e" strokeWidth={12} /><circle r={70} fill="none" stroke={INK} strokeWidth={4} />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-56} x2={0} y2={-46} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={6} x2={0} y2={-34} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${hA})`} />
      <line x1={0} y1={8} x2={0} y2={-52} stroke="#c1121f" strokeWidth={5} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={7} fill={INK} />
      {chip && <g transform={`translate(0,112) scale(${1 + cf * 0.2})`}><rect x={-90} y={-26} width={180} height={52} rx={14} fill={INK} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={cf > 0.2 ? '#ffd166' : '#7ef0b0'}>{fmtClock(m)}</text></g>}
    </g>
    {/* band + buffet */}
    <Band f={f} play={play} />
    <Buffet f={f} hot={md.lonely > 0.5 || md.rain > 0.5 ? 0 : 1} />
    {/* altar platform */}
    <g transform="translate(1200,880)">
      {[0, 1, 2].map((i) => <rect key={i} x={-330 + i * 30} y={-30 + i * 0} width={660 - i * 60} height={14} fill={i % 2 ? '#e9d7b0' : '#f4e4bf'} stroke={INK} strokeWidth={3} transform={`translate(0,${-i * 14})`} />)}
    </g>
    <Candle x={960} y={862} f={f} h={candleH} i={0} /><Candle x={1440} y={862} f={f} h={candleH} i={1} />
    <Vase x={880} y={870} f={f} seed={1} /><Vase x={1520} y={870} f={f} seed={4} />
  </svg>;
};
const PewsFront: React.FC<{f: number}> = ({f}) => <svg width={WW} height={WH} style={{position: 'absolute', left: 0, top: 0}}>
  <Pew x={40} y={1130} w={1010} bow f={f} /><Pew x={1350} y={1130} w={1010} bow f={f} />
  <Pew x={-20} y={1350} w={1060} bow f={f} /><Pew x={1360} y={1350} w={1060} bow f={f} />
  {[200, 480, 760, 1500, 1780, 2060].map((x, i) => <g key={x} transform={`translate(${x},1004) rotate(${i % 2 ? 4 : -3})`}><rect x={-46} y={-26} width={92} height={46} rx={5} fill="#fffdf6" stroke={INK} strokeWidth={3} /><text x={0} y={-4} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={13} fill="#c1121f">RESERVADO</text><g transform="translate(-16,2)"><svg width={32} height={14} viewBox="0 0 32 14"><Flag c={['MX', 'AR', 'ES', 'BR', 'PE', 'CL'][i]} w={32} h={14} /></svg></g></g>)}
</svg>;

// ---------------------------------------------------------------- video call panel
const PX = 1000, PY = 150, PW = 880, PH = 600;
const CallBG: React.FC<{c: string; f: number}> = ({c, f}) => {
  const sun = <g><circle cx={720} cy={110} r={64} fill="#ffd166" /><circle cx={720} cy={110} r={90 + 6 * Math.sin(f * 0.1)} fill="#ffd166" opacity={0.25} /></g>;
  switch (c) {
    case 'MX': return <g><rect width={PW} height={PH} fill="#5b2a86" />{Array.from({length: 18}, (_, i) => <rect key={i} x={i * 50} width={24} height={PH} fill="#6a35a0" />)}
      {[0, 1].map((r) => <g key={r}><path d={`M0,${40 + r * 60} Q440,${90 + r * 60} 880,${40 + r * 60}`} stroke="#333" strokeWidth={2} fill="none" />{Array.from({length: 14}, (_, i) => { const x = 30 + i * 62; const y = 40 + r * 60 + Math.sin((x / 880) * Math.PI) * 50; return <rect key={i} x={x - 20} y={y} width={40} height={44} fill={['#ff4d6d', '#ffd166', '#06d6a0', '#ff8fab', '#4cc9f0', '#f4a261'][(i + r) % 6]} transform={`rotate(${Math.sin(f * 0.05 + i) * 6} ${x} ${y})`} />; })}</g>)}
      <g transform="translate(700,170)"><line x1={0} y1={-60} x2={0} y2={0} stroke="#d4a017" strokeWidth={4} />{Array.from({length: 7}, (_, i) => <g key={i}><line x1={0} y1={0} x2={(i - 3) * 30} y2={40} stroke="#d4a017" strokeWidth={3} /><circle cx={(i - 3) * 30} cy={44 + Math.abs(i - 3) * -3} r={9} fill="#fff6c2" opacity={0.7 + 0.3 * Math.sin(f * 0.2 + i)} /></g>)}</g>
      <rect y={470} width={PW} height={130} fill="#d6b4ff" opacity={0.5} />
      <g transform="translate(720,470)">{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-90 + i * 13} y={-50 - i * 44} width={180 - i * 26} height={46} rx={6} fill={i % 2 ? '#ff8fab' : '#fff0f6'} stroke={INK} strokeWidth={3} />)}<text x={0} y={-250} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#ffd166" stroke={INK} strokeWidth={3} paintOrder="stroke">XV</text></g>
      {[[480, 120, '#ff4d6d'], [560, 90, '#ffd166'], [440, 200, '#06d6a0']].map(([x, y, col], i) => <g key={i} transform={`translate(${x},${(y as number) + Math.sin(f * 0.05 + i) * 10})`}><ellipse rx={30} ry={38} fill={col as string} stroke={INK} strokeWidth={3} /><path d="M0,38 q-6,30 4,60" stroke="#ddd" strokeWidth={2} fill="none" /></g>)}
      <text x={40} y={560} fontFamily="Lilita" fontSize={44} fill="#ffd166">¡MIS XV AÑOS!</text></g>;
    case 'AR': return <g><rect width={PW} height={PH} fill="#0b1638" />{[120, 760].map((x) => <g key={x}><rect x={x - 6} y={20} width={12} height={160} fill="#666" /><rect x={x - 50} y={10} width={100} height={40} rx={6} fill="#ffffcc" opacity={0.9} /><path d={`M${x - 50},50 L${x - 200},600 H${x + 200} L${x + 50},50 Z`} fill="#ffffcc" opacity={0.06} /></g>)}
      <path d="M0,180 Q440,140 880,180 V360 H0 Z" fill="#1f3a68" />{Array.from({length: 90}, (_, i) => <circle key={i} cx={(i % 30) * 30 + 10} cy={200 + Math.floor(i / 30) * 40 + Math.sin(f * 0.3 + i) * 4} r={9} fill={i % 30 < 15 ? (i % 2 ? '#0033a0' : '#ffcc00') : (i % 2 ? '#ffffff' : '#e3001b')} />)}
      <rect y={360} width={PW} height={240} fill="#2f8f3a" />{Array.from({length: 8}, (_, i) => <rect key={i} x={i * 110} y={360} width={55} height={240} fill="#38a045" />)}<path d="M440,360 V600" stroke="#fff" strokeWidth={5} /><circle cx={440} cy={480} r={60} fill="none" stroke="#fff" strokeWidth={5} />
      <g transform="translate(300,40)"><rect width={280} height={70} rx={10} fill="#111" stroke="#444" strokeWidth={4} /><text x={140} y={48} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#ffcc00">BOCA 0 - 0 RIVER</text></g>
      {Array.from({length: 30}, (_, i) => { const x = (hash(i) * PW + f * 0.5) % PW, y = (hash(i * 3) * 300 + f * 2.5) % 360; return <rect key={i} x={x} y={y} width={8} height={12} fill={i % 2 ? '#fff' : '#74ACDF'} transform={`rotate(${f * 5 + i * 30} ${x} ${y})`} />; })}</g>;
    case 'ES': return <g><rect width={PW} height={PH} fill="#f6e2b8" /><rect x={520} y={60} width={260} height={220} fill="#7ec8f2" stroke="#8a5a2b" strokeWidth={12} />{sun}<path d="M520,170 H780 M650,60 V280" stroke="#8a5a2b" strokeWidth={8} />
      <rect y={430} width={PW} height={170} fill="#c98b52" /><g transform="translate(560,420)"><rect x={-260} y={-40} width={520} height={90} rx={20} fill="#fffaf0" stroke={INK} strokeWidth={5} /><rect x={-270} y={-90} width={40} height={140} rx={8} fill="#8a5a2b" stroke={INK} strokeWidth={4} /><ellipse cx={-170} cy={-50} rx={70} ry={30} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M-100,-40 H250 V40 H-100 Z" fill="#AA151B" opacity={0.85} /><rect x={-100} y={-12} width={350} height={24} fill="#F1BF00" /></g>
      <g transform="translate(130,140)"><circle r={60} fill="#fffaf0" stroke={INK} strokeWidth={5} /><line x1={0} y1={0} x2={0} y2={-40} stroke={INK} strokeWidth={6} /><line x1={0} y1={0} x2={30} y2={10} stroke={INK} strokeWidth={6} /><text y={95} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill="#AA151B">16:45</text></g>
      {[0, 1, 2].map((i) => { const ph = ((f + i * 30) % 90) / 90; return <text key={i} x={140 + i * 40 + ph * 40} y={330 - ph * 80} fontFamily="Lilita" fontSize={40 + i * 10} fill="#1d4e89" opacity={1 - ph}>Z</text>; })}</g>;
    case 'BR': return <g><rect width={PW} height={PH} fill="#2b0d4f" />{Array.from({length: 12}, (_, i) => <circle key={i} cx={hash(i) * PW} cy={hash(i * 5) * 260} r={30 + hash(i * 2) * 30} fill={['#ffd166', '#06d6a0', '#ff4d6d', '#4cc9f0'][i % 4]} opacity={0.25 + 0.15 * Math.sin(f * 0.15 + i)} />)}
      <rect y={420} width={PW} height={180} fill="#4a2a6a" /><path d="M0,420 H880" stroke="#ffd166" strokeWidth={6} strokeDasharray="20 14" />
      <g transform={`translate(680,300) rotate(${Math.sin(f * 0.08) * 4})`}><path d="M-120,120 H120 L90,40 H-90 Z" fill="#009c3b" stroke={INK} strokeWidth={4} />{Array.from({length: 9}, (_, i) => { const a = Math.PI * (1.1 + i * 0.1); return <path key={i} d={`M0,40 Q${Math.cos(a) * 120},${40 + Math.sin(a) * 160} ${Math.cos(a) * 190},${40 + Math.sin(a) * 230}`} stroke={['#ffdf00', '#ff4d6d', '#4cc9f0'][i % 3]} strokeWidth={18} fill="none" strokeLinecap="round" />; })}</g>
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${80 + i * 90},${480 + (i % 2) * 20})`}><ellipse rx={36} ry={12} fill="#ddd" stroke={INK} strokeWidth={3} /><rect x={-36} y={0} width={72} height={60} fill={['#ff4d6d', '#ffdf00', '#009c3b'][i]} stroke={INK} strokeWidth={3} /><line x1={-30} y1={-30 + Math.abs(Math.sin(f * 0.4 + i)) * 20} x2={0} y2={-8} stroke="#8a5a2b" strokeWidth={5} /></g>)}
      <text x={40} y={80} fontFamily="Lilita" fontSize={46} fill="#ffdf00">ENSAYO · CARNAVAL</text></g>;
    case 'PE': return <g><rect width={PW} height={PH} fill="#8fd3ff" />{sun}
      <path d="M0,330 L160,140 L280,260 L420,90 L600,280 L740,160 L880,300 V600 H0 Z" fill="#5b7a3a" stroke={INK} strokeWidth={4} /><path d="M400,110 L420,90 L440,110 Z" fill="#fff" />
      {Array.from({length: 5}, (_, i) => <path key={i} d={`M${330 + i * 8},${210 + i * 24} H${560 - i * 8}`} stroke="#9a8a6a" strokeWidth={10} />)}
      <rect y={460} width={PW} height={140} fill="#7a9a4a" />
      <g transform={`translate(620,${430 + Math.sin(f * 0.1) * 3})`}><ellipse rx={80} ry={50} fill="#f7f1e3" stroke={INK} strokeWidth={4} /><path d="M50,-20 Q70,-110 60,-150" stroke="#f7f1e3" strokeWidth={36} strokeLinecap="round" fill="none" /><path d="M50,-20 Q70,-110 60,-150" stroke={INK} strokeWidth={42} strokeLinecap="round" fill="none" opacity={0.15} /><ellipse cx={62} cy={-166} rx={32} ry={26} fill="#f7f1e3" stroke={INK} strokeWidth={4} /><path d="M46,-186 l-6,-26 l14,14 M74,-188 l8,-26 l-16,14" stroke={INK} strokeWidth={4} fill="#f7f1e3" /><circle cx={72} cy={-170} r={5} fill={INK} /><path d="M80,-156 q-8,4 -14,0" stroke={INK} strokeWidth={3} fill="none" />{[-50, -20, 20, 50].map((x) => <line key={x} x1={x} y1={40} x2={x} y2={100} stroke={INK} strokeWidth={10} />)}<g transform={`translate(100,-200) rotate(${Math.sin(f * 0.3) * 10})`}><text fontFamily="Lilita" fontSize={46} fill="#c1121f" stroke={INK} strokeWidth={3} paintOrder="stroke">¡NO!</text></g></g>
      <g transform="translate(140,420) rotate(-8)"><path d="M-100,0 H100 Q130,0 130,14 Q130,28 100,28 H-100 Z" fill="#fff" stroke={INK} strokeWidth={4} /><path d="M-20,0 L-60,-50 H-30 L20,0 Z M-20,28 L-50,70 H-24 L10,28 Z" fill="#ddd" stroke={INK} strokeWidth={3} /></g></g>;
    case 'EC': return <g><rect width={PW} height={PH} fill="#9bd5f5" />{sun}<rect y={360} width={PW} height={240} fill="#c9b48a" />
      <g transform="translate(600,360)"><path d="M-90,0 L-60,-260 H60 L90,0 Z" fill="#d8cbb0" stroke={INK} strokeWidth={5} /><circle cx={0} cy={-300} r={46} fill="#7fc4ff" stroke={INK} strokeWidth={5} /><path d="M-46,-300 H46" stroke={INK} strokeWidth={4} /><text y={-120} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#5a3a1e">MITAD DEL</text><text y={-84} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#5a3a1e">MUNDO</text></g>
      <path d="M0,480 L880,470" stroke="#ffcc00" strokeWidth={22} /><text x={60} y={440} fontFamily="Lilita" fontSize={36} fill="#1d4e89">N ▲</text><text x={60} y={560} fontFamily="Lilita" fontSize={36} fill="#c1121f">S ▼</text><text x={700} y={520} fontFamily="Lilita" fontSize={34} fill={INK}>0°00′00″</text></g>;
    case 'CL': return <g><rect width={PW} height={PH} fill="#0b0f2e" />{Array.from({length: 90}, (_, i) => <circle key={i} cx={hash(i * 3) * PW} cy={hash(i * 7) * 380} r={1 + hash(i) * 2.4} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i))} />)}
      <path d="M0,260 Q440,120 880,200" stroke="#c9b6ff" strokeWidth={70} fill="none" opacity={0.18} /><path d="M0,430 Q300,380 600,420 T880,400 V600 H0 Z" fill="#6b3a2a" /><rect y={480} width={PW} height={120} fill="#8a4a30" />
      <g transform="translate(640,430)"><rect x={-80} y={-60} width={160} height={60} fill="#e9e9f0" stroke={INK} strokeWidth={4} /><path d="M-80,-60 A80,80 0 0 1 80,-60 Z" fill="#f4f4f8" stroke={INK} strokeWidth={4} /><rect x={-14} y={-140} width={28} height={70} fill="#222" transform={`rotate(${20 + Math.sin(f * 0.01) * 10} 0 -70)`} /></g>
      {(() => { const ph = (f % 180) / 180; return <line x1={100 + ph * 300} y1={60 + ph * 120} x2={130 + ph * 300} y2={72 + ph * 120} stroke="#fff" strokeWidth={4} opacity={1 - ph} />; })()}<text x={40} y={70} fontFamily="Lilita" fontSize={40} fill="#ffd166">ATACAMA · 0 NUBES</text></g>;
    case 'US': return <g><rect width={PW} height={PH} fill="#ffb37a" /><circle cx={720} cy={170} r={70} fill="#ffe08a" /><path d="M0,300 L880,300" stroke="#c97a4a" strokeWidth={4} />
      {[100, 230, 780].map((x, i) => <g key={x} transform={`translate(${x},300)`}><path d="M0,0 Q6,-150 -4,-260" stroke="#5a3a1e" strokeWidth={12} fill="none" />{[0, 1, 2, 3, 4].map((j) => <path key={j} d={`M-4,-260 q${-70 + j * 35},${-20 + Math.abs(j - 2) * 18} ${-90 + j * 45},${36 + Math.abs(j - 2) * 14}`} stroke="#2a6f4f" strokeWidth={12} fill="none" strokeLinecap="round" />)}</g>)}
      <rect y={300} width={PW} height={300} fill="#555" />{[380, 470].map((y) => <path key={y} d={`M0,${y} H880`} stroke="#fff" strokeWidth={5} strokeDasharray="40 30" />)}
      {Array.from({length: 14}, (_, i) => { const lane = i % 3, x = (i * 150 + lane * 60) % 1000 - 80 + Math.sin(f * 0.02 + i) * 2; return <g key={i} transform={`translate(${x},${320 + lane * 90})`}><rect width={120} height={50} rx={14} fill={['#e63946', '#118ab2', '#ffd166', '#06d6a0', '#fff'][i % 5]} stroke={INK} strokeWidth={3} /><rect x={24} y={-22} width={70} height={28} rx={8} fill="#cfe8ff" stroke={INK} strokeWidth={3} /><circle cx={28} cy={50} r={12} fill={INK} /><circle cx={92} cy={50} r={12} fill={INK} /><rect x={110} y={14} width={10} height={10} fill="#ff4d4d" opacity={(f + i * 9) % 40 < 20 ? 1 : 0.3} /></g>; })}
      <text x={40} y={80} fontFamily="Lilita" fontSize={44} fill="#7a1f2b">LOS ÁNGELES · TRÁFICO</text></g>;
    case 'JP': return <g><rect width={PW} height={PH} fill="#dfe6ee" /><rect x={420} y={50} width={420} height={300} rx={14} fill="#111" stroke={INK} strokeWidth={5} /><text x={440} y={100} fontFamily="Lilita" fontSize={32} fill="#ffd166">SALIDAS · DEPARTURES</text>
      {[['BOGOTÁ', '20 h', '#ff4d4d'], ['OSAKA', '1 h', '#7ef0b0'], ['SEÚL', '2 h', '#7ef0b0'], ['PARÍS', '14 h', '#7ef0b0']].map(([a, b, c], i) => <g key={i}><text x={440} y={150 + i * 50} fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#fff">{a}</text><text x={820} y={150 + i * 50} textAnchor="end" fontFamily="Lilita" fontSize={30} fill={c}>{b}</text></g>)}
      <rect y={430} width={PW} height={170} fill="#b8c3d0" /><g transform="translate(120,200)"><rect x={-60} y={-80} width={120} height={160} rx={10} fill="#fff" stroke={INK} strokeWidth={4} /><rect x={-60} y={-80} width={120} height={36} fill="#BC002D" /><text y={-52} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#fff">MAÑANA</text><text y={30} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill={INK}>TRABAJO</text></g></g>;
    case 'VE': return <g><rect width={PW} height={PH} fill="#2b2140" />{Array.from({length: 10}, (_, i) => <rect key={i} x={i * 90} y={0} width={44} height={PH} fill="#33284c" />)}
      <g transform={`translate(560,200) rotate(-4)`}><rect x={-250} y={-90} width={500} height={180} rx={10} fill="#fffdf6" stroke={INK} strokeWidth={5} /><text x={-200} y={30} fontFamily="Lilita" fontSize={84} fill="#c1121f">¡SORPR</text>
        <rect x={60} y={-100} width={220} height={200} fill="#2b2140" />{Array.from({length: 6}, (_, i) => <circle key={i} cx={-210 + i * 50} cy={70} r={12} fill={['#FCD116', '#00247D', '#CF142B', '#74ACDF', '#009c3b', '#D91023'][i]} />)}</g>
      <rect y={440} width={PW} height={160} fill="#5a4a6a" />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${150 + i * 120},470)`}><rect x={-14} y={-60} width={28} height={60} rx={4} fill={['#FCD116', '#00247D', '#CF142B'][i]} stroke={INK} strokeWidth={3} /><path d="M-6,-60 v-20" stroke={INK} strokeWidth={4} /></g>)}
      <g transform="translate(150,90)"><rect x={-90} y={-46} width={180} height={92} rx={8} fill="#fff3b0" stroke={INK} strokeWidth={3} transform="rotate(-6)" /><text x={0} y={-6} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={20} fill={INK} transform="rotate(-6)">PLAN SECRETO</text><text x={0} y={22} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={18} fill="#c1121f" transform="rotate(-6)">¡NO DECIR NADA!</text></g></g>;
  }
  return <rect width={PW} height={PH} fill="#334" />;
};
const CALLACC: Record<string, string[]> = {ES: ['nightcap'], PE: ['chullo'], AR: ['scarfar'], MX: ['sombrero'], BR: ['shades'], EC: ['panama'], CL: ['beanie'], US: ['cap'], JP: ['headband'], VE: ['cap']};
export const CallPanel: React.FC<{f: number}> = ({f}) => {
  const w = WINS.find((w) => f >= w.a && f < w.b + 30);
  if (!w) return null;
  const k = f - w.a, out = f - w.b;
  const inU = w.arrive ? back((k - 50) / 18) : back(k / 14);
  const ring = w.arrive && k < 60;
  let sc = inU, x = 0, rot = 0;
  if (out > 0) { const u = eIO(out / 30); sc = lerp(1, 0.2, u); x = lerp(0, 700, u); rot = lerp(0, 12, u); }
  const A = amp(w.c, f); const st = sty(w.c);
  const secs = Math.max(0, Math.floor((f - (w.a + 60)) / 60));
  const idle: Expr = w.c === 'ES' ? 'calm' : w.c === 'VE' ? 'scared' : w.c === 'AR' ? 'angry' : 'normal';
  const talk: Expr = w.c === 'ES' ? 'calm' : w.c === 'VE' ? 'smug' : 'happy';
  const look = w.c === 'VE' ? Math.sin(f * 0.2) : -0.6;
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
        <div style={{width: 14, height: 14, borderRadius: 7, background: (f % 50) < 25 ? '#ff3b30' : '#7a1a14'}} />VIDEOLLAMADA
        <FlagDot c={w.c} s={30} /><span>{NAME[w.c].toUpperCase()}</span>
        <span style={{marginLeft: 'auto', fontFamily: 'Lilita', color: '#7ef0b0'}}>{`0${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`}</span>
      </div>
      <div style={{position: 'absolute', left: 18, top: 58, width: PW, height: PH, borderRadius: 24, overflow: 'hidden'}}>
        <svg width={PW} height={PH}><CallBG c={w.c} f={f} /></svg>
        <div style={{position: 'absolute', left: 300 - 140 * 2.2 + (w.c === 'VE' ? Math.sin(f * 0.15) * 14 : 0), top: 420 - 140 * 2.2 + Math.sin(f * st.sp + st.ph) * st.amp * 0.6}}>
          <div style={{width: 140 * 4.4, height: 140 * 4.4}}><Ball c={w.c} r={140} e={A > 0.05 ? talk : idle} t={f} look={look} sx={1 - A * 0.06} sy={1 + A * 0.09} rot={Math.sin(f * st.sp * 0.7 + st.ph) * st.tilt + A * 6 * Math.sin(f * 0.4)} acc={CALLACC[w.c] || ACC[w.c] || []} blinkSeed={4} /></div>
        </div>
        <div style={{position: 'absolute', right: 16, top: 16, width: 170, height: 120, borderRadius: 14, overflow: 'hidden', background: '#f4e4bf', border: '3px solid #fff'}}>
          <div style={{position: 'absolute', left: 85 - 46 * 2.2, top: 74 - 46 * 2.2}}><div style={{width: 46 * 4.4, height: 46 * 4.4}}><Ball c="CO" r={46} e={'normal'} t={f} look={-0.3} acc={ACC.CO} blinkSeed={1} /></div></div>
        </div>
      </div>
      <div style={{position: 'absolute', left: PW / 2 - 30, bottom: 6, width: 72, height: 44, borderRadius: 22, background: '#ff3b30', border: `4px solid ${INK}`}} />
    </div>}
  </>;
};
export const callerBubbleAnchor = {x: PX + 300, y: PY + 230};
export const callActive = (f: number) => WINS.find((w) => f >= w.a + 60 && f < w.b);

// ---------------------------------------------------------------- HUD
export const cancelsAt = (f: number) => {
  let n = WINS.filter((w) => w.arrive && f >= w.b + 10).length;
  const ms = SCENES.find((s) => s.type === 'msgs');
  if (ms && f >= ms.start) n += Math.min(5, Math.max(0, Math.floor((f - ms.start - 50) / 42) + 1));
  return n;
};
const veScene = SCENES.find((s) => s.p.enter === 'VE');
const crowdScene = SCENES.find((s) => s.p.crowd);
export const guestsAt = (f: number) => {
  if (crowdScene && f >= crowdScene.start + 10) return Math.min(195, 1 + Math.floor(eOut((f - crowdScene.start - 10) / 300) * 194));
  if (veScene && f >= veScene.start + 60) return 1;
  return 0;
};
export const HUD: React.FC<{f: number; cold?: boolean}> = ({f, cold}) => {
  const g = guestsAt(f), {m, flash} = clockAt(f);
  const n = cancelsAt(f);
  const lastC = (() => { for (let t = f; t > f - 30; t--) if (cancelsAt(t - 1) < cancelsAt(t)) return f - t; return 99; })();
  const bump = lastC < 20 ? 1 + 0.25 * Math.sin((lastC / 20) * Math.PI) : 1;
  const gb = g > 0 && g < 195 ? 1.08 : 1;
  const late = m >= 17 * 60;
  return <>
    <div style={{position: 'absolute', right: 30, top: 26, width: 330, padding: '10px 18px 8px', borderRadius: 14, background: '#121212', border: '4px solid #3a3a3a', boxShadow: '0 8px 20px rgba(0,0,0,.5), inset 0 0 18px rgba(0,0,0,.8)'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 19, lineHeight: 1.05, color: g ? '#3ddc84' : '#ff4d4d', letterSpacing: 1.2}}>INVITADOS<br />EN LA IGLESIA</div>
        <div style={{fontFamily: 'Lilita', fontSize: 64, lineHeight: 1, color: g ? '#3ddc84' : '#ff4d4d', textShadow: `0 0 14px ${g ? 'rgba(61,220,132,.7)' : 'rgba(255,77,77,.7)'}`, transform: `scale(${gb})`}}>{g}<span style={{fontSize: 28, opacity: 0.6}}>/195</span></div>
      </div>
    </div>
    <div style={{position: 'absolute', left: 30, top: 26, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 18px 8px 10px', borderRadius: 14, background: 'rgba(255,253,246,.95)', border: `4px solid ${INK}`, boxShadow: '0 6px 0 rgba(27,20,48,.45)', transform: `scale(${1 + flash * 0.1})`, transformOrigin: 'left top'}}>
      <div style={{width: 66, borderRadius: 8, overflow: 'hidden', border: `3px solid ${INK}`, textAlign: 'center'}}><div style={{background: '#c1121f', color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 15}}>BODA</div><div style={{fontFamily: 'Lilita', fontSize: 24, lineHeight: 1.25, color: INK}}>💍</div></div>
      <div style={{fontFamily: 'Lilita', fontSize: 40, color: flash > 0.2 || late ? '#c1121f' : INK}}>{fmtClock(m)}</div>
    </div>
    {!cold && <div style={{position: 'absolute', right: 30, bottom: 26, width: 300, transform: 'rotate(-2deg)'}}>
      <div style={{background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 12, padding: '10px 16px 8px', boxShadow: '0 8px 0 rgba(27,20,48,.5)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 36px, rgba(80,120,200,.18) 36px 38px)'}}>
        <div style={{fontFamily: 'Lilita', fontSize: 25, color: '#c1121f', textAlign: 'center'}}>BODA DE COLOMBIA</div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 23, color: INK}}><span style={{color: '#2a9d8f'}}>✔ Dijeron que sí</span><span style={{fontFamily: 'Lilita', fontSize: 30}}>195</span></div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 23, color: INK}}><span style={{color: '#c1121f'}}>✘ Cancelaron</span><span style={{fontFamily: 'Lilita', fontSize: 30, color: '#c1121f', display: 'inline-block', transform: `scale(${bump})`}}>{n}</span></div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 23, color: INK}}><span>⛪ Hora</span><span style={{fontFamily: 'Lilita', fontSize: 30}}>17:00</span></div>
      </div>
    </div>}
  </>;
};

// ---------------------------------------------------------------- crowd entry: team by team through the side door
const TEAMS: [string, string, string[]][] = TL.teams;
const teamOf = (c: string) => TEAMS.findIndex((t) => t[2].includes(c));
const crowdEnter = (c: string, k: number, tx: number, ty: number) => {
  const ti = teamOf(c), j = TEAMS[ti][2].indexOf(c);
  const d0 = 12 + ti * 52 + j * 8;
  const speed = ({PE: 60, CL: 52, JP: 40, MX: 32, BR: 28, KR: 26, CU: 34, DO: 30, ES: 58, DE: 56, FR: 50, UY: 54, US: 38} as any)[c] || 44;
  const u = clamp((k - d0) / speed);
  const sx = 290, sy = 820;
  const steppy = c === 'JP' || c === 'DE';
  let x = lerp(sx, tx, steppy ? Math.floor(u * 6) / 6 + eOut((u * 6) % 1) / 6 : c === 'PE' || c === 'ES' || c === 'UY' ? eIO(u) : eOut(u));
  let y = lerp(sy, ty, eOut(u));
  let rot = 0;
  if (c === 'MX' || c === 'EC' || c === 'KR' || c === 'PY') y -= Math.sin(u * Math.PI) * (c === 'MX' ? 320 : 220);
  if (c === 'BR' || c === 'CU') rot = (1 - u) * -360;
  if (c === 'DO' || c === 'CR') rot = Math.sin(u * Math.PI * 6) * 16 * (1 - u);
  if (c === 'AR' || c === 'US' || c === 'BO') y -= Math.abs(Math.sin(u * Math.PI * 3)) * 70 * (1 - u);
  if (c === 'IT' || c === 'PT' || c === 'FR') rot = Math.sin(u * Math.PI * 4) * 18 * (1 - u);
  return {x, y, rot, vis: k >= d0, arr: u >= 1};
};
const TeamCard: React.FC<{k: number}> = ({k}) => {
  const ti = Math.floor((k - 12) / 52); if (ti < 0 || ti >= TEAMS.length) return null;
  const kk = k - 12 - ti * 52; const [name, col, cs] = TEAMS[ti];
  const out = clamp((60 - kk) / 10);
  return <div style={{position: 'absolute', left: 0, right: 0, top: 130, display: 'flex', justifyContent: 'center', transform: `scale(${back(kk / 10) * out}) rotate(${ti % 2 ? 3 : -3}deg)`}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 30px', borderRadius: 22, background: col, border: `6px solid ${INK}`, boxShadow: '0 10px 0 rgba(0,0,0,.35)'}}>
      <span style={{fontFamily: 'Lilita', fontSize: 62, color: '#fff', WebkitTextStroke: `3px ${INK}`}}>¡{name}!</span>
      {cs.map((c) => <FlagDot key={c} c={c} s={52} />)}
    </div>
  </div>;
};

// ---------------------------------------------------------------- the church scene
export const Church: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p, k = f - s.start;
  const md = moodAt(s, f);
  const cam = camAt(s, f);
  const lastL = lineAt(f);
  const cast: string[] = p.cast || [];
  const crowd = !!p.crowd, final = !!p.final;
  const veIn = cast.includes('VE');
  const ent = p.enter === 'VE' ? eOut((k - 20) / 90) : 1;
  const dOpen = optAt(f, 'cam', s.start, s.end);
  const bangL = linesIn(s).find((l) => l.o.cam === 'door' && l.o.expr === 'shock');
  let door = 0;
  if (bangL && f >= bangL.start - 50) door = eOut((f - bangL.start + 50) / 10);
  if (p.enter === 'VE' || veIn || crowd) door = 1;
  if (final) door = 0.0;
  const lit = md.lonely > 0.5 || md.rain > 0.5 ? 0.2 : 1;
  const play = md.party > 0.5 ? 1 : 0;
  const exprO = lastOpt(f, 'expr');
  let eCO: Expr = (exprO.v as Expr) || 'happy';
  if (crowd && !lastL?.o.expr) eCO = final ? 'happy' : 'laugh';
  if (crowd && lastL && lastL.spk === 'CO' && lastL.o.expr) eCO = lastL.o.expr;
  if (lastL && lastL.spk !== 'CO' && lastL.spk !== 'N' && f < lastL.end + 30 && WINS.some((w) => w.c === lastL.spk) && !crowd && !veIn) eCO = (exprO.v === 'angry' || exprO.v === 'shock' || exprO.v === 'sad') ? exprO.v : 'normal';
  const inCall = !!callActive(f);
  let lookCO = inCall ? 1 : 0.3;
  if (lastL && (lastL.spk === 'VE' || crowd)) lookCO = lastL.spk === 'VE' ? 1 : -0.6;
  if (cam.shot === 'door' && !veIn) lookCO = -1;
  const hop = optAt(f, 'hop', s.start, s.end); const hopY = hop.v && f - hop.at < 36 ? -Math.sin(((f - hop.at) / 36) * Math.PI) * 60 : 0;
  const unr = lastOpt(f, 'unroll'); const unK = unr.v && veIn ? f - unr.at : -1;
  const vows = optAt(f, 'vows', s.start, s.end); const vK = vows.v ? f - vows.at : -1;
  const sat = md.lonely * 0.5 + md.rain * 0.3;
  const actors: any[] = [];
  const [cx, cy, cr] = POS.CO;
  actors.push({a: {c: 'CO', x: cx, y: cy + hopY, r: cr, e: eCO, look: lookCO, lookY: md.lonely > 0.5 ? 0.4 : 0}, ex: {}});
  if (veIn) {
    const [vx, vy, vr] = POS.VE;
    const x = lerp(290, vx, ent), y = lerp(820, vy, ent) - Math.abs(Math.sin(ent * Math.PI * 3)) * 60 * (1 - ent);
    const eVE: Expr = crowd ? 'laugh' : lastL && lastL.spk === 'VE' && f < lastL.end + 20 ? 'laugh' : 'happy';
    actors.push({a: {c: 'VE', x, y, r: vr, e: eVE, look: -1}, ex: {acc: ACC.VE, wet: p.enter === 'VE' || (s.p.clock === '18:02') ? 0 : 0, rot: (1 - ent) * -12}});
  }
  if (crowd) for (const c of CROWD) {
    const [tx, ty, r] = POS[c];
    const en = crowdScene && s.start === crowdScene.start ? crowdEnter(c, k, tx, ty) : {x: tx, y: ty, rot: 0, vis: true, arr: true};
    if (!en.vis) continue;
    const dance = final || en.arr ? Math.sin(f * 0.12 + c.charCodeAt(0)) * 6 : 0;
    actors.push({a: {c, x: en.x + dance, y: en.y, r, e: (['JP', 'DE', 'FR', 'UY', 'CL'].includes(c) ? 'happy' : 'laugh') as Expr, look: en.x > 1200 ? -1 : 1}, ex: {rot: en.rot, acc: ACC[c] || []}, fo: CROWD.indexOf(c) * 11});
  }
  const back_ = actors.filter((x) => x.a.y < 1000), front = actors.filter((x) => x.a.y >= 1000);
  let bub: any = null;
  if (lastL && lastL.spk !== 'N' && lastL.spk !== 'ALL' && f <= lastL.end + 26) {
    const ac = actors.find((x) => x.a.c === lastL.spk);
    if (ac) { const sp = toScreen(cam, ac.a.x, ac.a.y - ac.a.r * 1.2); if (sp.x > 40 && sp.x < W - 40 && sp.y > 60 && sp.y < H) bub = {x: sp.x, y: sp.y}; else bub = {x: 520, y: 1000}; }
    else if (inCall || WINS.some((w) => w.c === lastL.spk && f >= w.a && f < w.b + 30)) bub = {x: callerBubbleAnchor.x, y: callerBubbleAnchor.y};
    else bub = {x: 520, y: 1000};
  }
  const lightning = lightningAt(f);
  const tint = md.lonely * 0.42 + md.rain * 0.5 + md.party * 0.12 + md.warm * 0.08 + md.aft * 0.05;
  const steam = md.lonely > 0.5 || md.rain > 0.5 ? 0 : 1;
  const eCafe: Expr = vK >= 0 ? 'happy' : md.lonely > 0.5 || md.rain > 0.5 ? 'sad' : 'happy';
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2a1a10'}}>
    <AbsoluteFill style={{filter: sat > 0.02 ? `saturate(${1 - sat})` : undefined}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: WH, transformOrigin: '0 0', transform: `translate(${W / 2 - cam.x * cam.z}px,${H / 2 - cam.y * cam.z}px) scale(${cam.z})`}}>
        <ChurchSet f={f} md={md} door={door} lit={lit} play={play} flash={lightning} chip={cam.shot === 'clock'} />
        {door > 0.3 && md.rain < 0.5 && <div style={{position: 'absolute', left: 120, top: 400, width: 1400, height: 700, background: 'linear-gradient(100deg, rgba(255,227,160,.45), rgba(255,227,160,0) 70%)', clipPath: 'polygon(0 0, 28% 0, 100% 100%, 0 100%)', opacity: door * (crowd ? 0.5 : 0.9)}} />}
        <Cafe x={CAFE.x} y={CAFE.y} s={CAFE.s} f={f} e={eCafe} steam={steam} love={vK >= 0 ? clamp(vK / 30) : crowd ? 0.5 : 0} look={-0.8} />
        {back_.map((x) => <Char key={x.a.c} a={x.a} f={f + (x.fo || 0)} ex={x.ex} />)}
        {unK >= 0 && !final && <div style={{position: 'absolute', left: POS.VE[0] + 70, top: POS.VE[1] - 330, width: 600 * eOut(unK / 30), height: 200, overflow: 'hidden', transform: 'rotate(-3deg)', transformOrigin: 'left center'}}>
          <div style={{width: 600, height: 200, background: '#fffdf6', border: `6px solid ${INK}`, borderRadius: 12, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{fontFamily: 'Lilita', fontSize: 92, lineHeight: 1, color: '#c1121f', WebkitTextStroke: `3px ${INK}`}}>¡SORPRESA!</div>
            <div style={{display: 'flex', gap: 6, marginTop: 8}}>{CROWD.slice(0, 14).map((c) => <FlagDot key={c} c={c} s={30} />)}</div>
          </div>
        </div>}
        <PewsFront f={f} />
        {front.map((x) => <Char key={x.a.c} a={x.a} f={f + (x.fo || 0)} ex={x.ex} />)}
        {vK >= 0 && <svg width={WW} height={WH} style={{position: 'absolute', left: 0, top: 0}}><g transform={`translate(1215,${640 - eOut(vK / 40) * 40}) scale(${back(vK / 20)})`}>{[-1, 1].map((d) => <circle key={d} cx={d * 22} cy={0} r={30} fill="none" stroke="#ffd166" strokeWidth={10} />)}<circle cx={-22} cy={-30} r={8} fill="#a0e7ff" /></g></svg>}
      </div>
      <AbsoluteFill style={{background: `rgba(${md.party + md.warm > 0.5 ? '255,170,100' : '22,30,90'},${tint})`, mixBlendMode: 'multiply'}} />
      {md.morn + md.noon + md.aft > 0 && <AbsoluteFill style={{background: `rgba(255,190,90,${0.08 * md.morn + 0.06 * md.noon + 0.18 * md.aft})`, mixBlendMode: 'soft-light'}} />}
      {lightning > 0 && <AbsoluteFill style={{background: `rgba(220,230,255,${0.35 * lightning})`}} />}
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) ${md.lonely > 0.5 ? 30 : 50}%, rgba(10,4,12,${0.3 + md.lonely * 0.3 + md.rain * 0.25}) 100%)`}} />
    </AbsoluteFill>
    {(crowd || vK >= 0) && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{vK >= 0 ? <Petals f={f} n={70} w={W} h={H} /> : <Confetti f={f} n={70} w={W} h={H} />}</svg>}
    {crowd && !final && crowdScene && s.start === crowdScene.start && <TeamCard k={k} />}
    <CallPanel f={f} />
    {bub && lastL && <Bubble l={lastL} f={f} x={bub.x} y={bub.y} />}
    <HUD f={f} cold={!!p.cold} />
    {p.chap && k < 100 && <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', transform: `scale(${back(k / 12) * clamp((100 - k) / 12)}) rotate(-4deg)`, fontFamily: 'Lilita', fontSize: 170, color: '#ffd166', WebkitTextStroke: `7px ${INK}`, textShadow: `0 12px 0 ${INK}`}}>{p.chap}</div>}
  </AbsoluteFill>;
};
export {SHOTS, POS as CHPOS};
