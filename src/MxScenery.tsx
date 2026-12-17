// Bday Mexico: all backdrops are drawn in code (SVG) - no images needed.
import React from 'react';
import {Flag} from './BdayChars';

const W = 1920, H = 1080;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
const INK = '#1b1430';

// ------------------------------------------------------------------ papel picado
// one flag 80 x 58 with scalloped bottom + cut-out holes (evenodd)
const PP_PATH = 'M0,0 H80 V46 q-6.6,12 -13.3,0 q-6.6,12 -13.3,0 q-6.7,12 -13.4,0 q-6.6,12 -13.3,0 q-6.7,12 -13.4,0 Z ' +
  'M40,10 l9,10 l-9,10 l-9,-10 Z M12,12 a5,5 0 1 0 0.1,0 Z M68,12 a5,5 0 1 0 0.1,0 Z M20,32 l4,-7 l4,7 Z M52,32 l4,-7 l4,7 Z M38,38 a2.6,2.6 0 1 0 0.1,0 Z';
const PP_COL = ['#ff3d81', '#ff9f1c', '#ffd23f', '#2ec4b6', '#3a86ff', '#9b5de5', '#ef233c', '#7bd96b', '#ffffff', '#ff6f91'];
export const PapelPicado: React.FC<{f: number; y0: number; y1: number; x0?: number; x1?: number; sag?: number; n?: number; seed?: number; night?: boolean}> = ({f, y0, y1, x0 = -40, x1 = W + 40, sag = 90, n = 22, seed = 0, night}) => {
  const pts = Array.from({length: n}, (_, i) => {
    const u = (i + 0.5) / n; const x = x0 + (x1 - x0) * u; const y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag;
    return {x, y, u};
  });
  return <g>
    <path d={`M${x0},${y0} Q${(x0 + x1) / 2},${(y0 + y1) / 2 + sag * 2} ${x1},${y1}`} stroke="#5b3a1e" strokeWidth={3} fill="none" opacity={0.85} />
    {pts.map((p, i) => {
      const sw = Math.sin(f / 22 + i * 0.7 + seed) * 5;
      return <g key={i} transform={`translate(${p.x},${p.y + 2}) rotate(${sw}) translate(-40,0)`} style={{color: PP_COL[(i + seed) % PP_COL.length]}}>
        <path d={PP_PATH} fill="currentColor" fillRule="evenodd" opacity={night ? 0.92 : 1} />
        <path d={PP_PATH} fill="none" stroke="rgba(0,0,0,.12)" strokeWidth={1} />
      </g>;
    })}
  </g>;
};

const Fireworks: React.FC<{f: number}> = ({f}) => <g>
  {Array.from({length: 7}, (_, i) => {
    const per = 130 + i * 17, ph = (f + i * 53) % per, u = ph / (per * 0.75);
    if (u > 1) return null;
    const cx = 200 + hash(i * 7 + Math.floor((f + i * 53) / per)) * 1500, cy = 110 + hash(i * 3 + Math.floor((f + i * 53) / per) * 5) * 230;
    const col = ['#ff3d81', '#ffd23f', '#2ec4b6', '#9b5de5', '#ffffff', '#ff9f1c', '#7bd96b'][(i + Math.floor((f + i * 53) / per)) % 7];
    const R = 150 * (1 - Math.pow(1 - u, 3));
    return <g key={i} opacity={1 - u * u}>
      {Array.from({length: 18}, (_, j) => { const a = (j * Math.PI * 2) / 18; return <g key={j}><line x1={cx + Math.cos(a) * R * 0.55} y1={cy + Math.sin(a) * R * 0.55 + u * 20} x2={cx + Math.cos(a) * R} y2={cy + Math.sin(a) * R + u * 40} stroke={col} strokeWidth={4} strokeLinecap="round" /><circle cx={cx + Math.cos(a) * R} cy={cy + Math.sin(a) * R + u * 40} r={4} fill={col} /></g>; })}
    </g>;
  })}
</g>;

// ------------------------------------------------------------------ the party courtyard (hacienda)
type Tod = 'day' | 'sunset' | 'night' | 'party';
const PAL: Record<Tod, {sky: [string, string, string]; wall: string; wall2: string; floor: string; floor2: string; hill: string; hill2: string; cloth: string}> = {
  day: {sky: ['#4fb4f2', '#9fdcff', '#e6f7ff'], wall: '#e08a4f', wall2: '#c8703a', floor: '#d9b27a', floor2: '#b98b52', hill: '#7da86a', hill2: '#5f8f5a', cloth: '#ffffff'},
  sunset: {sky: ['#5a3f9a', '#ff7f5a', '#ffd08a'], wall: '#d9703f', wall2: '#a9532b', floor: '#c9925a', floor2: '#9d6a3b', hill: '#6c6a8a', hill2: '#4e4b73', cloth: '#fff1dd'},
  night: {sky: ['#080c2e', '#151a55', '#2d2a78'], wall: '#7a4a4f', wall2: '#5a3440', floor: '#6d5757', floor2: '#4d3d44', hill: '#23284f', hill2: '#181c3f', cloth: '#e9e4ee'},
  party: {sky: ['#080c2e', '#1a1b62', '#3a2f8a'], wall: '#85505a', wall2: '#5f3646', floor: '#715a61', floor2: '#503f4a', hill: '#272c58', hill2: '#1a1e44', cloth: '#efe8f2'},
};
const Cactus: React.FC<{x: number; y: number; s: number; c?: string}> = ({x, y, s, c = '#3d8b3d'}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-14} y={-150} width={28} height={150} rx={14} fill={c} stroke="#215a26" strokeWidth={3} />
  <path d="M-14,-90 h-26 a12,12 0 0 1 -12,-12 v-40 a12,12 0 0 1 24,0 v28 h14 Z" fill={c} stroke="#215a26" strokeWidth={3} />
  <path d="M14,-70 h26 a12,12 0 0 0 12,-12 v-40 a12,12 0 0 0 -24,0 v28 h-14 Z" fill={c} stroke="#215a26" strokeWidth={3} />
  {[-120, -90, -60, -30].map((y2, i) => <line key={i} x1={0} y1={y2} x2={0} y2={y2 + 18} stroke="#215a26" strokeWidth={2} opacity={0.5} />)}
  <circle cx={0} cy={-154} r={7} fill="#ff4d8d" />
</g>;
const Agave: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  {Array.from({length: 11}, (_, i) => { const a = -Math.PI / 2 + (i - 5) * 0.26; return <path key={i} d={`M0,0 Q${Math.cos(a) * 40},${Math.sin(a) * 60} ${Math.cos(a) * 95},${Math.sin(a) * 120} Q${Math.cos(a + 0.12) * 40},${Math.sin(a + 0.12) * 50} 0,0 Z`} fill={i % 2 ? '#4f9d93' : '#66b3a6'} stroke="#2b6b62" strokeWidth={2} />; })}
</g>;
const Sombrero: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <ellipse cx={0} cy={0} rx={150} ry={34} fill="#e8c36a" stroke={INK} strokeWidth={5} />
  <ellipse cx={0} cy={-4} rx={140} ry={26} fill="none" stroke="#c0392b" strokeWidth={6} strokeDasharray="14 8" />
  <path d="M-62,-4 Q-60,-86 0,-90 Q60,-86 62,-4 Z" fill="#e8c36a" stroke={INK} strokeWidth={5} />
  <rect x={-62} y={-30} width={124} height={16} fill="#1f7a3a" />{Array.from({length: 9}, (_, i) => <circle key={i} cx={-52 + i * 13} cy={-22} r={4} fill="#ffd23f" />)}
</g>;
const Guitar: React.FC<{x: number; y: number; s: number; rot: number}> = ({x, y, s, rot}) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <rect x={-8} y={-230} width={16} height={150} fill="#5b3a1e" stroke={INK} strokeWidth={4} /><rect x={-14} y={-262} width={28} height={40} rx={6} fill="#3d2511" stroke={INK} strokeWidth={4} />
  <path d="M0,-90 C-48,-100 -62,-50 -40,-30 C-66,0 -48,56 0,56 C48,56 66,0 40,-30 C62,-50 48,-100 0,-90 Z" fill="#d98a3d" stroke={INK} strokeWidth={5} />
  <circle cx={0} cy={-12} r={17} fill="#2a1a0c" stroke={INK} strokeWidth={4} /><rect x={-22} y={34} width={44} height={9} rx={3} fill="#3d2511" />
</g>;
const Trumpet: React.FC<{x: number; y: number; s: number; rot: number}> = ({x, y, s, rot}) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <path d="M-100,0 H70 Q96,0 96,-22 Q96,-44 70,-44 H-60" fill="none" stroke="#e5b422" strokeWidth={12} strokeLinecap="round" />
  <path d="M70,0 L140,-34 V34 Z" fill="#f2cd4a" stroke={INK} strokeWidth={4} /><rect x={-30} y={-26} width={8} height={26} fill="#c99a12" /><rect x={-10} y={-26} width={8} height={26} fill="#c99a12" /><rect x={10} y={-26} width={8} height={26} fill="#c99a12" />
</g>;
const Chair: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#9a5a2c'}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-34} y={-120} width={68} height={86} rx={8} fill={c} stroke={INK} strokeWidth={4} />{[-18, 0, 18].map((xx) => <rect key={xx} x={xx - 4} y={-110} width={8} height={66} fill="#c47a42" />)}
  <rect x={-40} y={-36} width={80} height={14} rx={4} fill={c} stroke={INK} strokeWidth={4} /><rect x={-34} y={-22} width={9} height={70} fill="#6e3d1b" /><rect x={25} y={-22} width={9} height={70} fill="#6e3d1b" />
</g>;
const Pinata: React.FC<{x: number; y: number; s: number; f: number; rot?: number; c?: number}> = ({x, y, s, f, rot = 0, c = 0}) => {
  const cols = ['#ff3d81', '#ffd23f', '#2ec4b6', '#3a86ff', '#ff9f1c', '#9b5de5', '#7bd96b'];
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {Array.from({length: 7}, (_, i) => { const a = (i * Math.PI * 2) / 7 - Math.PI / 2; const a2 = a + Math.PI / 7, a3 = a + (2 * Math.PI) / 7;
      return <g key={i}><path d={`M0,0 L${Math.cos(a) * 90},${Math.sin(a) * 90} L${Math.cos(a2) * 55},${Math.sin(a2) * 55} Z`} fill={cols[(i + c) % 7]} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {Array.from({length: 4}, (_, k) => <path key={k} d={`M${Math.cos(a) * (28 + k * 16)},${Math.sin(a) * (28 + k * 16)} l${Math.cos(a + 1.57) * 9},${Math.sin(a + 1.57) * 9}`} stroke="#fff" strokeWidth={2.5} opacity={0.8} />)}</g>; })}
    <circle r={38} fill="#ffd23f" stroke={INK} strokeWidth={4} /><circle r={26} fill="#ff3d81" /><circle r={12} fill="#fff" />
  </g>;
};
const Balloons: React.FC<{x: number; y: number; f: number; seed: number}> = ({x, y, f, seed}) => <g>
  {[['#ff3d81', -34, -40], ['#ffd23f', 6, -86], ['#2ec4b6', 40, -34], ['#3a86ff', -4, -20], ['#ff9f1c', 70, -70]].map(([c, dx, dy], i) => {
    const sw = Math.sin(f / 40 + i + seed) * 4;
    return <g key={i} transform={`translate(${x + (dx as number) + sw},${y + (dy as number)})`}><line x1={0} y1={34} x2={-(dx as number) - sw} y2={-(dy as number) + 130} stroke="#eee" strokeWidth={2} /><ellipse cx={0} cy={0} rx={28} ry={34} fill={c as string} stroke={INK} strokeWidth={3} /><ellipse cx={-9} cy={-12} rx={7} ry={11} fill="#fff" opacity={0.45} /></g>;
  })}
</g>;
const Food: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => <g transform={`translate(${x},${y})`}>
  {k === 0 && <g><ellipse cx={0} cy={0} rx={34} ry={10} fill="#fff" stroke={INK} strokeWidth={3} /><path d="M-26,-2 Q0,-34 26,-2 Z" fill="#e8b45c" stroke={INK} strokeWidth={3} /><path d="M-18,-6 Q0,-22 18,-6" fill="none" stroke="#5fb034" strokeWidth={5} /><circle cx={-6} cy={-10} r={3} fill="#d8344c" /></g>}
  {k === 1 && <g><path d="M-30,-6 H30 Q28,22 0,24 Q-28,22 -30,-6 Z" fill="#c75b2a" stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={-6} rx={30} ry={9} fill="#e04a3a" stroke={INK} strokeWidth={3} /><circle cx={-8} cy={-7} r={4} fill="#fff1c9" /><circle cx={9} cy={-5} r={3} fill="#fff1c9" /></g>}
  {k === 2 && <g><path d="M-28,-4 H28 Q26,18 0,20 Q-26,18 -28,-4 Z" fill="#3b7d23" stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={-4} rx={28} ry={8} fill="#8fcf4a" stroke={INK} strokeWidth={3} /></g>}
  {k === 3 && <g><rect x={-18} y={-26} width={36} height={32} rx={6} fill="#ffd9ec" stroke={INK} strokeWidth={3} /><rect x={-18} y={-26} width={36} height={12} rx={6} fill="#fff" stroke={INK} strokeWidth={3} /><rect x={-3} y={-42} width={6} height={16} fill="#ff4d8d" stroke={INK} strokeWidth={2} /></g>}
  {k === 4 && <g><ellipse cx={0} cy={0} rx={30} ry={9} fill="#fff" stroke={INK} strokeWidth={3} />{[-14, 0, 14].map((xx) => <path key={xx} d={`M${xx - 8},-2 Q${xx},-26 ${xx + 8},-2 Z`} fill="#f2c14e" stroke={INK} strokeWidth={2.5} />)}</g>}
</g>;

export const Courtyard: React.FC<{tod: Tod; f: number}> = ({tod, f}) => {
  const P = PAL[tod], night = tod === 'night' || tod === 'party';
  const sunY = tod === 'sunset' ? 360 : 170;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id={`sky${tod}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.sky[0]} /><stop offset="0.55" stopColor={P.sky[1]} /><stop offset="1" stopColor={P.sky[2]} /></linearGradient>
      <linearGradient id={`fl${tod}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.floor} /><stop offset="1" stopColor={P.floor2} /></linearGradient>
      <linearGradient id={`wl${tod}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.wall} /><stop offset="1" stopColor={P.wall2} /></linearGradient>
      <radialGradient id={`glow${tod}`}><stop offset="0" stopColor="#fff6c0" stopOpacity="0.95" /><stop offset="1" stopColor="#fff6c0" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#sky${tod})`} />
    {night && Array.from({length: 70}, (_, i) => <circle key={i} cx={hash(i) * W} cy={hash(i * 3) * 380} r={1 + hash(i * 5) * 2} fill="#fff" opacity={0.35 + 0.65 * Math.abs(Math.sin(f / (30 + i % 9) + i))} />)}
    {night ? <g><circle cx={1480} cy={150} r={120} fill={`url(#glow${tod})`} opacity={0.5} /><circle cx={1480} cy={150} r={54} fill="#f6f1d8" /><circle cx={1462} cy={138} r={10} fill="#e0dabb" /><circle cx={1500} cy={168} r={14} fill="#e0dabb" /></g>
      : <g><circle cx={tod === 'sunset' ? 520 : 1400} cy={sunY} r={170} fill={`url(#glow${tod})`} /><circle cx={tod === 'sunset' ? 520 : 1400} cy={sunY} r={tod === 'sunset' ? 76 : 58} fill={tod === 'sunset' ? '#ffe3a0' : '#fff6b0'} /></g>}
    {!night && [[300, 120, 1], [900, 80, 0.8], [1600, 200, 1.1]].map(([x, y, s], i) => <g key={i} transform={`translate(${((x as number) + f * 0.12 * (i + 1)) % 2200 - 150},${y}) scale(${s})`} opacity={0.92}><ellipse cx={0} cy={0} rx={90} ry={26} fill="#fff" /><ellipse cx={-40} cy={-16} rx={46} ry={26} fill="#fff" /><ellipse cx={30} cy={-24} rx={52} ry={30} fill="#fff" /></g>)}
    {/* far mountains + Popocatepetl */}
    <path d={`M0,520 L140,420 L260,490 L420,380 L560,480 L700,430 L860,520 L860,560 L0,560 Z`} fill={P.hill} opacity={0.85} />
    <path d={`M900,560 L1130,300 L1200,310 L1400,520 L1560,430 L1720,500 L1920,430 V560 Z`} fill={P.hill} opacity={0.95} />
    <path d="M1100,330 L1130,300 L1200,310 L1228,345 L1195,335 L1165,352 L1140,336 Z" fill="#fff" opacity={night ? 0.55 : 0.95} />
    <path d={`M1160,300 q${10 + Math.sin(f / 50) * 8},-40 ${-4},-80 q${-12},-30 ${14},-62`} stroke={night ? '#8a8fb8' : '#eef1f6'} strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.55} />
    <path d={`M0,600 C220,520 420,560 640,540 C860,520 1100,570 1320,540 C1560,510 1740,560 1920,530 V640 H0 Z`} fill={P.hill2} />
    {/* hacienda wall */}
    <rect x={0} y={405} width={W} height={400} fill={`url(#wl${tod})`} />
    <rect x={0} y={395} width={W} height={26} fill={P.wall2} /><rect x={0} y={395} width={W} height={7} fill="rgba(255,255,255,.18)" />
    {Array.from({length: 22}, (_, i) => <rect key={i} x={i * 90 + 8} y={372} width={70} height={30} rx={6} fill={P.wall2} />)}
    {[150, 520, 880, 1240].map((x, i) => <g key={i}>
      <path d={`M${x - 55},700 V560 Q${x - 55},480 ${x},480 Q${x + 55},480 ${x + 55},560 V700 Z`} fill={night ? '#ffd57a' : '#9ad4f0'} stroke="#5a3a1e" strokeWidth={8} opacity={night ? 0.95 : 0.9} />
      <path d={`M${x},480 V700 M${x - 55},590 H${x + 55}`} stroke="#5a3a1e" strokeWidth={6} />
      <rect x={x - 70} y={696} width={140} height={14} rx={4} fill="#5a3a1e" />
      <g>{[-26, 26].map((dx, j) => <g key={j}><rect x={x + dx - 14} y={704} width={28} height={20} rx={3} fill="#a4572b" stroke={INK} strokeWidth={2} /><path d={`M${x + dx},704 q-14,-22 0,-34 q14,12 0,34`} fill="#e0407a" stroke={INK} strokeWidth={2} /></g>)}</g>
    </g>)}
    {/* big arch door right */}
    <path d="M1560,810 V560 Q1560,430 1680,430 Q1800,430 1800,560 V810 Z" fill="#6f3f1e" stroke="#4a2810" strokeWidth={10} />
    <path d="M1590,810 V565 Q1590,462 1680,462 Q1770,462 1770,565 V810 Z" fill={night ? '#ffbf5e' : '#ffe8b0'} opacity={0.95} />
    <path d="M1536,810 V550 Q1536,404 1680,404 Q1824,404 1824,550 V810" fill="none" stroke="#f6d27a" strokeWidth={10} strokeDasharray="22 12" />
    <g transform={`translate(1680,440) rotate(${Math.sin(f / 26) * 7}) translate(0,0)`}><path d="M-22,0 Q-24,34 -30,46 H30 Q24,34 22,0 Z" fill="#e5b422" stroke={INK} strokeWidth={4} /><circle cx={0} cy={50} r={6} fill="#c99a12" /></g>
    {/* wall decorations: sombrero, guitar, trumpet, banner */}
    <Sombrero x={330} y={500} s={0.9} rot={-6} />
    <Guitar x={1470} y={760} s={0.9} rot={14} />
    <Trumpet x={1380} y={512} s={0.55} rot={-24} />
    <g transform="translate(960,340)">
      <path d={`M-520,-6 Q0,${90 + Math.sin(f / 60) * 4} 520,-6`} stroke="#5b3a1e" strokeWidth={3} fill="none" />
      {'VIVA MÉXICO'.split('').map((ch, i) => { const u = (i + 0.5) / 11; const x = -470 + u * 940, y = 14 + Math.sin(u * Math.PI) * 70; const cols = ['#0b8a4d', '#ffffff', '#e0262d']; return <g key={i} transform={`translate(${x},${y}) rotate(${Math.sin(f / 30 + i) * 3 + (u - 0.5) * 16})`}><text x={0} y={0} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill={ch === ' ' ? 'none' : cols[(i % 3)]} stroke={INK} strokeWidth={5} paintOrder="stroke">{ch}</text></g>; })}
    </g>
    {/* papel picado (3 strings) */}
    <PapelPicado f={f} y0={96} y1={96} sag={46} n={24} seed={0} night={night} />
    <PapelPicado f={f} y0={150} y1={120} sag={60} n={20} seed={3} night={night} />
    <PapelPicado f={f} y0={500} y1={500} x0={0} x1={W} sag={30} n={24} seed={5} night={night} />
    {/* string lights */}
    <path d={`M-20,70 Q480,150 960,70 T1940,70`} stroke="#33261a" strokeWidth={3} fill="none" opacity={0.7} />
    {Array.from({length: 26}, (_, i) => { const u = i / 25; const x = -20 + u * 1960; const y = 70 + (Math.sin(u * Math.PI * 4) * 0.5 + 0.5) * 0 + Math.abs(Math.sin(u * Math.PI * 2)) * 62; const on = night ? 1 : 0.45;
      return <g key={i}><circle cx={x} cy={y + 8} r={night ? 22 : 12} fill="#ffd27a" opacity={night ? 0.25 + 0.1 * Math.sin(f / 14 + i) : 0.12} /><circle cx={x} cy={y + 8} r={7} fill={['#ffd27a', '#ff8fb1', '#9be1ff'][i % 3]} opacity={on} /></g>; })}
    {/* plants */}
    <Cactus x={110} y={800} s={1.1} /><Cactus x={250} y={812} s={0.7} c="#4a9a4a" /><Agave x={360} y={818} s={0.9} /><Agave x={1500} y={822} s={1.0} /><Cactus x={1860} y={812} s={1.0} /><Cactus x={1750} y={820} s={0.6} c="#4a9a4a" />
    {/* floor */}
    <rect x={0} y={790} width={W} height={H - 790} fill={`url(#fl${tod})`} />
    {Array.from({length: 7}, (_, i) => <line key={i} x1={0} y1={800 + i * i * 7 + i * 12} x2={W} y2={800 + i * i * 7 + i * 12} stroke="rgba(0,0,0,.09)" strokeWidth={2} />)}
    {Array.from({length: 26}, (_, i) => <line key={i} x1={960 + (i - 13) * 60} y1={792} x2={960 + (i - 13) * 190} y2={H} stroke="rgba(0,0,0,.07)" strokeWidth={2} />)}
    {/* long table */}
    <g>
      <rect x={300} y={716} width={1320} height={84} fill={P.cloth} />
      <path d="M300,716 L360,680 H1560 L1620,716 Z" fill={night ? '#f4eef7' : '#ffffff'} stroke="rgba(0,0,0,.18)" strokeWidth={2} />
      <path d="M300,716 H1620 V800 H300 Z" fill={P.cloth} stroke="rgba(0,0,0,.18)" strokeWidth={2} />
      {Array.from({length: 33}, (_, i) => <rect key={i} x={300 + i * 40} y={778} width={40} height={22} fill={['#0b8a4d', '#ffffff', '#e0262d', '#ffd23f', '#3a86ff'][i % 5]} opacity={0.95} />)}
      <path d="M380,700 H1540" stroke="#e0262d" strokeWidth={14} /><path d="M380,700 H1540" stroke="#ffd23f" strokeWidth={4} strokeDasharray="30 18" />
      {[0, 1, 2, 3, 4, 0, 1, 2, 3, 4, 0, 1, 2, 3, 4, 0, 1].map((k, i) => <Food key={i} x={410 + i * 70} y={688 + (i % 2) * 5} k={k} />)}
      {[470, 690, 960, 1230, 1450].map((x, i) => <g key={i}><rect x={x - 3} y={652} width={6} height={32} fill="#fff" stroke={INK} strokeWidth={2} /><ellipse cx={x} cy={646} rx={5} ry={9} fill="#ffb703" /></g>)}
    </g>
    {[420, 620, 1300, 1500].map((x, i) => <Chair key={i} x={x} y={684} s={0.8} c={['#e0262d', '#0b8a4d', '#ffd23f', '#3a86ff'][i]} />)}
    <Pinata x={230} y={330} s={0.8} f={f} rot={Math.sin(f / 40) * 6} c={0} />
    <Pinata x={1700} y={300} s={0.65} f={f} rot={Math.sin(f / 36 + 1) * 6} c={3} />
    <Balloons x={190} y={620} f={f} seed={1} /><Balloons x={1750} y={600} f={f} seed={4} />
    {tod === 'party' && <Fireworks f={f} />}
  </svg>;
};

// ------------------------------------------------------------------ cut-scene backdrops
const Sky: React.FC<{id: string; a: string; b: string; c?: string}> = ({id, a, b, c}) => <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} />{c && <stop offset="1" stopColor={c} />}</linearGradient></defs>;
const Steps: React.FC<{cx: number; baseY: number; w0: number; h: number; n: number; shrink: number; col: string; dark: string}> = ({cx, baseY, w0, h, n, shrink, col, dark}) => <g>
  {Array.from({length: n}, (_, i) => { const w = w0 - i * shrink; return <g key={i}><rect x={cx - w / 2} y={baseY - (i + 1) * h} width={w} height={h} fill={col} stroke={dark} strokeWidth={2} /><rect x={cx - w / 2} y={baseY - (i + 1) * h + h * 0.7} width={w} height={h * 0.3} fill="rgba(0,0,0,.14)" /></g>; })}
</g>;
const Bird: React.FC<{x: number; y: number; s: number; f: number; c: string}> = ({x, y, s, f, c}) => { const fl = Math.sin(f / 5) * 0.5; return <g transform={`translate(${x},${y}) scale(${s})`}><path d={`M0,0 Q-20,${-22 * fl - 6} -40,${-4 * fl}`} stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" /><path d={`M0,0 Q20,${-22 * fl - 6} 40,${-4 * fl}`} stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" /><circle r={6} fill={c} /></g>; };
const Jungle: React.FC<{y: number; col: string; seed: number; n: number; r0: number; f?: number}> = ({y, col, seed, n, r0}) => <g fill={col}>
  {Array.from({length: n}, (_, i) => <circle key={i} cx={(i / (n - 1)) * (W + 160) - 80} cy={y + hash(i + seed) * 60 - 20} r={r0 + hash(i * 3 + seed) * r0 * 0.7} />)}
  <rect x={0} y={y + 30} width={W} height={H - y} />
</g>;

const ART_DOLORES: React.FC<{f: number; k: number}> = ({f, k}) => <svg width={W} height={H}>
  <Sky id="skyD" a="#1b1740" b="#ff9a5e" />
  <rect width={W} height={H} fill="url(#skyD)" />
  {Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i) * W} cy={hash(i * 3) * 380} r={1.4 + hash(i * 5) * 1.6} fill="#fff" opacity={0.3 + 0.7 * Math.abs(Math.sin(f / 24 + i))} />)}
  <Fireworks f={f + 40} />
  <path d="M0,640 C300,560 600,600 900,570 C1300,530 1600,590 1920,560 V1080 H0 Z" fill="#3a2a4f" />
  {/* church: two towers + facade */}
  <g>
    <rect x={560} y={330} width={200} height={500} fill="#d9a08c" stroke="#7a4a3a" strokeWidth={6} /><rect x={1160} y={330} width={200} height={500} fill="#d9a08c" stroke="#7a4a3a" strokeWidth={6} />
    {[600, 1200].map((x, i) => <g key={i}><path d={`M${x - 20},330 L${x + 100},170 L${x + 220},330 Z`} fill="#b8604c" stroke="#7a4a3a" strokeWidth={6} /><circle cx={x + 100} cy={150} r={14} fill="#f6d27a" /><rect x={x + 96} y={110} width={8} height={40} fill="#f6d27a" />
      <path d={`M${x + 40},520 V430 Q${x + 40},380 ${x + 100},380 Q${x + 160},380 ${x + 160},430 V520 Z`} fill="#3a2230" stroke="#7a4a3a" strokeWidth={5} /></g>)}
    <g transform={`translate(660,440) rotate(${Math.sin(f / 11) * 22 * clamp(1 - k / 400 * 0.0)}) `}><path d="M-34,-70 V-20" stroke="#6b4423" strokeWidth={8} /><path d="M-30,-20 Q-34,34 -44,56 H44 Q34,34 30,-20 Z" fill="#f2c230" stroke={INK} strokeWidth={5} /><circle cx={0} cy={62} r={9} fill="#c99a12" /></g>
    <rect x={740} y={440} width={440} height={400} fill="#e8b29c" stroke="#7a4a3a" strokeWidth={6} />
    <path d="M740,440 H1180 L960,300 Z" fill="#d98c76" stroke="#7a4a3a" strokeWidth={6} /><circle cx={960} cy={390} r={34} fill="#ffe9b0" stroke="#7a4a3a" strokeWidth={6} />
    <path d="M880,840 V630 Q880,560 960,560 Q1040,560 1040,630 V840 Z" fill="#5b3a1e" stroke="#7a4a3a" strokeWidth={6} /><path d="M880,630 H1040" stroke="#7a4a3a" strokeWidth={4} />
    {[800, 1120].map((x) => <rect key={x} x={x - 16} y={560} width={32} height={90} rx={16} fill="#2a1a30" stroke="#7a4a3a" strokeWidth={4} />)}
  </g>
  {/* Mexican flag waving on the facade */}
  <g transform="translate(960,160)"><rect x={-3} y={-40} width={6} height={120} fill="#5b3a1e" />
    <g transform={`translate(3,-36) skewY(${Math.sin(f / 9) * 5})`}><svg x={0} y={0} width={140} height={80} viewBox="0 0 140 80"><Flag c="MX" w={140} h={80} /></svg></g></g>
  <rect x={0} y={830} width={W} height={250} fill="#5a4a5f" />
  {Array.from({length: 12}, (_, i) => <path key={i} d={`M${i * 170},840 L${i * 170 - 120},1080`} stroke="rgba(255,255,255,.07)" strokeWidth={3} />)}
  <PapelPicado f={f} y0={700} y1={700} x0={-40} x1={W + 40} sag={40} n={22} seed={2} night />
  {Array.from({length: 26}, (_, i) => { const x = 80 + hash(i) * 1760, y = 900 + hash(i * 3) * 150; return <g key={i} transform={`translate(${x},${y})`}><ellipse cx={0} cy={0} rx={22} ry={26} fill="#2a1f3a" /><circle cx={0} cy={-34} r={14} fill="#2a1f3a" /></g>; })}
</svg>;

const ART_CHOLULA: React.FC<{f: number; k: number}> = ({f}) => <svg width={W} height={H}>
  <Sky id="skyC" a="#58b9f0" b="#e3f6ff" />
  <rect width={W} height={H} fill="url(#skyC)" />
  {[[300, 120, 1.2], [1300, 90, 1], [1650, 220, 0.9]].map(([x, y, s], i) => <g key={i} transform={`translate(${((x as number) + f * 0.2) % 2300 - 200},${y}) scale(${s})`}><ellipse rx={100} ry={28} fill="#fff" /><ellipse cx={-44} cy={-18} rx={50} ry={28} fill="#fff" /><ellipse cx={34} cy={-26} rx={56} ry={32} fill="#fff" /></g>)}
  <path d="M120,720 L430,420 L520,400 L840,720 Z" fill="#6f78a8" /><path d="M1060,740 L1330,260 L1420,250 L1700,740 Z" fill="#8089b6" /><path d="M1290,330 L1330,260 L1420,250 L1470,340 L1420,320 L1380,350 L1340,322 Z" fill="#fff" />
  <path d={`M1375,252 q${14 + Math.sin(f / 40) * 10},-50 ${-6},-100 q${-16},-40 ${20},-80`} stroke="#fff" strokeWidth={22} strokeLinecap="round" fill="none" opacity={0.7} />
  <path d="M0,730 C400,690 900,720 1300,700 C1600,690 1800,720 1920,700 V1080 H0 Z" fill="#6aa84f" />
  <path d="M260,850 C400,520 700,430 960,430 C1220,430 1520,520 1700,850 Z" fill="#7fb85a" stroke="#4d8a3a" strokeWidth={6} />
  {[0, 1, 2, 3].map((i) => <path key={i} d={`M${330 + i * 55},${840 - i * 60} Q960,${700 - i * 105} ${1630 - i * 55},${840 - i * 60}`} stroke="#c8b27a" strokeWidth={8} fill="none" opacity={0.7} />)}
  <g transform="translate(960,330)"><rect x={-90} y={0} width={180} height={90} fill="#fff4e0" stroke={INK} strokeWidth={5} /><path d="M-96,0 H96 L0,-60 Z" fill="#e8a23c" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-62} rx={30} ry={24} fill="#f2c230" stroke={INK} strokeWidth={5} /><rect x={-20} y={20} width={40} height={70} rx={20} fill="#5b3a1e" /><rect x={-150} y={-30} width={60} height={120} fill="#fff4e0" stroke={INK} strokeWidth={5} /><path d="M-156,-30 H-84 L-120,-76 Z" fill="#e8a23c" stroke={INK} strokeWidth={5} /><rect x={90} y={-30} width={60} height={120} fill="#fff4e0" stroke={INK} strokeWidth={5} /><path d="M84,-30 H156 L120,-76 Z" fill="#e8a23c" stroke={INK} strokeWidth={5} /></g>
  <path d="M800,850 L930,440 H990 L1120,850 Z" fill="#e7d9b0" stroke="#a8956a" strokeWidth={5} />{Array.from({length: 16}, (_, i) => <line key={i} x1={810 + i * 2} y1={850 - i * 26} x2={1110 - i * 2} y2={850 - i * 26} stroke="#a8956a" strokeWidth={3} />)}
  {[160, 330, 1520, 1760].map((x, i) => <Agave2 key={i} x={x} y={900 + (i % 2) * 40} s={0.9 + (i % 2) * 0.3} />)}
</svg>;
const Agave2: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <g transform={`translate(${x},${y}) scale(${s})`}>{Array.from({length: 9}, (_, i) => { const a = -Math.PI / 2 + (i - 4) * 0.3; return <path key={i} d={`M0,0 Q${Math.cos(a) * 50},${Math.sin(a) * 70} ${Math.cos(a) * 110},${Math.sin(a) * 130} Q${Math.cos(a + 0.14) * 44},${Math.sin(a + 0.14) * 56} 0,0 Z`} fill={i % 2 ? '#4f9d93' : '#66b3a6'} stroke="#2b6b62" strokeWidth={2} />; })}</g>;

const ART_TIKAL: React.FC<{f: number; k: number}> = ({f}) => <svg width={W} height={H}>
  <Sky id="skyT" a="#2aa6a0" b="#ffe9b0" />
  <rect width={W} height={H} fill="url(#skyT)" />
  <circle cx={420} cy={260} r={150} fill="#fff6c0" opacity={0.35} /><circle cx={420} cy={260} r={60} fill="#fff6c0" />
  <Jungle y={640} col="#1f6b4a" seed={1} n={22} r0={110} />
  <g>
    <Steps cx={1200} baseY={760} w0={560} h={46} n={9} shrink={50} col="#d2c39a" dark="#8d7f58" />
    <rect x={1130} y={288} width={140} height={110} fill="#d9caa0" stroke="#8d7f58" strokeWidth={3} />
    <rect x={1100} y={178} width={200} height={110} fill="#d2c39a" stroke="#8d7f58" strokeWidth={3} /><rect x={1160} y={120} width={80} height={60} fill="#d9caa0" stroke="#8d7f58" strokeWidth={3} />
    <path d="M1160,120 h80 l10,-26 h-100 Z" fill="#c9b98c" stroke="#8d7f58" strokeWidth={3} />
    <path d="M1160,760 L1190,300 H1210 L1240,760 Z" fill="#e9dcb4" stroke="#8d7f58" strokeWidth={3} />{Array.from({length: 14}, (_, i) => <line key={i} x1={1168 + i} y1={740 - i * 32} x2={1232 - i} y2={740 - i * 32} stroke="#8d7f58" strokeWidth={2} />)}
  </g>
  <Jungle y={760} col="#144d36" seed={9} n={26} r0={90} />
  <Jungle y={860} col="#0d3b2a" seed={17} n={20} r0={120} />
  <rect x={0} y={640} width={W} height={150} fill="url(#skyT)" opacity={0.18} />
  {[0, 1, 2, 3].map((i) => <Bird key={i} x={((f * (2.4 + i * 0.5) + i * 520) % 2200) - 150} y={220 + i * 60 + Math.sin(f / 30 + i) * 20} s={0.9} f={f + i * 3} c={['#e0262d', '#2aa5ff', '#ffd23f', '#e0262d'][i]} />)}
</svg>;

const ART_CACAO: React.FC<{f: number; k: number}> = ({f, k}) => <svg width={W} height={H}>
  <defs><radialGradient id="cacbg" cx="0.5" cy="0.45" r="0.8"><stop offset="0" stopColor="#8a4b23" /><stop offset="1" stopColor="#2e1409" /></radialGradient></defs>
  <rect width={W} height={H} fill="url(#cacbg)" />
  {[0, 1].map((r) => <g key={r} transform={`translate(0,${r ? 1000 : 20})`}>{Array.from({length: 33}, (_, i) => <path key={i} d={`M${i * 60},0 h30 v30 h-18 v-18 h-6 v30 h30 v-30`} stroke="#e8a23c" strokeWidth={5} fill="none" opacity={0.75} />)}</g>)}
  <path d="M-20,150 Q500,90 960,170 T1940,150" stroke="#4a2810" strokeWidth={26} fill="none" />
  {Array.from({length: 6}, (_, i) => { const x = 250 + i * 270, y = 190 + Math.sin(i) * 12; const sw = Math.sin(f / 30 + i) * 4;
    return <g key={i} transform={`translate(${x},${y}) rotate(${sw})`}><path d="M0,0 V50" stroke="#4a2810" strokeWidth={8} /><path d="M0,50 C-50,70 -52,200 0,250 C52,200 50,70 0,50 Z" fill={['#e8a23c', '#c8561f', '#e8c23c'][i % 3]} stroke="#4a2810" strokeWidth={5} />{[-22, 0, 22].map((dx) => <path key={dx} d={`M${dx},70 Q${dx * 1.5},150 ${dx * 0.3},238`} stroke="rgba(74,40,16,.55)" strokeWidth={4} fill="none" />)}</g>; })}
  <g transform="translate(960,760)">
    <ellipse cx={0} cy={150} rx={300} ry={36} fill="rgba(0,0,0,.35)" />
    <path d="M-190,-40 H190 Q200,150 130,160 H-130 Q-200,150 -190,-40 Z" fill="#b5502a" stroke={INK} strokeWidth={8} /><ellipse cx={0} cy={-40} rx={190} ry={44} fill="#4a1f0e" stroke={INK} strokeWidth={8} /><ellipse cx={0} cy={-44} rx={160} ry={32} fill="#6b3216" />
    <path d="M-190,10 H190" stroke="#ffd23f" strokeWidth={10} strokeDasharray="22 12" />
    <path d="M200,-10 Q290,-8 280,60 Q270,110 190,100" fill="none" stroke={INK} strokeWidth={10} />
    <g transform="translate(-60,-60) rotate(-22)"><rect x={-5} y={-250} width={10} height={250} fill="#c9a36a" stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={-20} rx={34} ry={14} fill="#c9a36a" stroke={INK} strokeWidth={3} /></g>
    {[0, 1, 2].map((i) => <path key={i} d={`M${-80 + i * 80},-80 q${-40 + (i % 2) * 80},-60 0,-120 q${40 - (i % 2) * 80},-60 0,-110`} stroke="rgba(255,255,255,.5)" strokeWidth={14} strokeLinecap="round" fill="none" strokeDasharray="30 20" strokeDashoffset={-f * 2 - i * 30} opacity={0.7} />)}
  </g>
  {Array.from({length: 14}, (_, i) => <ellipse key={i} cx={140 + hash(i) * 400} cy={820 + hash(i * 3) * 190} rx={26} ry={16} fill="#6b3a1d" stroke="#2e1409" strokeWidth={3} transform={`rotate(${hash(i * 5) * 180} ${140 + hash(i) * 400} ${820 + hash(i * 3) * 190})`} />)}
</svg>;

const ART_SPANISH: React.FC<{f: number; k: number}> = ({f, k}) => {
  const u = clamp(k / 70), e = 1 - Math.pow(1 - u, 3);
  const bar = (y: number, v: number, c: string, name: string, flag: string, val: string) => <g>
    <text x={240} y={y + 70} textAnchor="end" fontFamily="Lilita" fontSize={56} fill="#fff">{name}</text>
    <rect x={270} y={y} width={1400} height={100} rx={22} fill="rgba(255,255,255,.1)" />
    <rect x={270} y={y} width={Math.max(30, 1400 * v * e)} height={100} rx={22} fill={c} stroke={INK} strokeWidth={6} />
    <g transform={`translate(${270 + Math.max(30, 1400 * v * e) - 130},${y + 14})`}><svg width={110} height={72} viewBox="0 0 110 72"><clipPath id={'bf' + flag}><rect width={110} height={72} rx={10} /></clipPath><g clipPath={`url(#bf${flag})`}><Flag c={flag} w={110} h={72} /></g></svg></g>
    <text x={270 + Math.max(30, 1400 * v * e) + 20} y={y + 72} fontFamily="Lilita" fontSize={64} fill="#ffd166" stroke={INK} strokeWidth={6} paintOrder="stroke">{val}</text>
  </g>;
  return <svg width={W} height={H}>
    <defs><linearGradient id="spbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0f6e73" /><stop offset="1" stopColor="#0a2a52" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#spbg)" />
    {Array.from({length: 40}, (_, i) => <text key={i} x={hash(i) * W} y={hash(i * 3) * H} fontFamily="Lilita" fontSize={50 + hash(i * 7) * 60} fill="#fff" opacity={0.05}>{['¡Hola!', 'Hola', '¿Qué tal?', 'Amigo', '¡Viva!'][i % 5]}</text>)}
    <text x={900} y={290} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke">PEOPLE WHO SPEAK SPANISH</text>
    {bar(380, 1, '#0b8a4d', 'MEXICO', 'MX', '~130M')}
    {bar(640, 0.37, '#e0262d', 'SPAIN', 'ES', '~48M')}
  </svg>;
};

const ART_PACIFIC: React.FC<{f: number; k: number}> = ({f, k, ...r}) => {
  const d = (r as any).d || 600; const u = clamp(k / Math.max(1, d - 20));
  const px = 330 + 1260 * u, py = 520 - Math.sin(u * Math.PI) * 230 + 40;
  return <svg width={W} height={H}>
    <defs><linearGradient id="pcbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d8fd9" /><stop offset="1" stopColor="#0a3d7a" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#pcbg)" />
    {Array.from({length: 26}, (_, i) => <path key={i} d={`M${hash(i) * W},${300 + hash(i * 3) * 700} q30,-14 60,0 t60,0`} stroke="rgba(255,255,255,.25)" strokeWidth={4} fill="none" strokeLinecap="round" transform={`translate(${((f * (0.4 + hash(i) * 0.5)) % 160)},0)`} />)}
    {/* Japan */}
    <g transform="translate(180,320)"><path d="M120,-60 Q170,-30 150,30 Q140,70 110,100 Q80,120 70,90 Q80,40 100,10 Q90,-30 120,-60 Z" fill="#7bb86a" stroke={INK} strokeWidth={6} /><path d="M60,120 Q95,110 100,140 Q80,160 55,150 Z" fill="#7bb86a" stroke={INK} strokeWidth={6} /><path d="M165,-110 Q205,-130 215,-85 Q190,-70 165,-80 Z" fill="#a8d38a" stroke={INK} strokeWidth={6} /></g>
    <g transform="translate(1480,480)"><path d="M0,-40 L130,-10 L220,60 L250,140 L330,150 L360,110 L400,130 L380,200 L320,230 L250,200 L190,230 L120,160 L60,100 L10,40 Z" fill="#6bb04f" stroke={INK} strokeWidth={6} /><path d="M-20,-60 L10,-10 L-4,60 L-36,10 Z" fill="#6bb04f" stroke={INK} strokeWidth={6} /></g>
    <path d={`M330,430 Q960,${180} 1590,540`} stroke="#fff" strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" fill="none" />
    <circle cx={280} cy={440} r={16} fill="#ffd23f" stroke={INK} strokeWidth={5} /><text x={280} y={410} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">TOKYO</text>
    <path d="M1600,548 l14,-14 l14,14 l-14,26 Z" fill="#ff4d6d" stroke={INK} strokeWidth={4} /><text x={1560} y={640} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">MEXICO CITY</text>
    <g transform={`translate(${px},${py - 40}) rotate(${-30 + u * 60})`}><path d="M-60,0 Q0,-18 70,0 Q0,18 -60,0 Z" fill="#fff" stroke={INK} strokeWidth={5} /><path d="M-10,0 L-40,-50 L-20,-50 L20,-2 Z" fill="#e8eef7" stroke={INK} strokeWidth={4} /><path d="M-10,0 L-40,50 L-20,50 L20,2 Z" fill="#e8eef7" stroke={INK} strokeWidth={4} /><path d="M-56,-2 L-66,-22 L-52,-16 Z" fill="#e0262d" stroke={INK} strokeWidth={3} /></g>
    <text x={960} y={900} textAnchor="middle" fontFamily="Lilita" fontSize={110} fill="#ffd166" stroke={INK} strokeWidth={9} paintOrder="stroke">PACIFIC OCEAN</text>
  </svg>;
};

const ART_CANADA: React.FC<{f: number; k: number}> = ({f}) => <svg width={W} height={H}>
  <Sky id="skyCa" a="#3d8fe0" b="#d8efff" />
  <rect width={W} height={H} fill="url(#skyCa)" />
  <path d="M0,520 L180,330 L300,430 L500,250 L700,440 L860,360 L1040,470 L1240,300 L1420,450 L1600,340 L1920,520 V640 H0 Z" fill="#7f93b5" />
  <path d="M440,290 L500,250 L560,300 L530,296 L500,316 L470,298 Z M1190,340 L1240,300 L1296,340 L1264,336 L1240,352 L1212,338 Z" fill="#fff" />
  <rect x={0} y={560} width={W} height={300} fill="#1f77b8" />{Array.from({length: 14}, (_, i) => <path key={i} d={`M${hash(i) * W},${590 + hash(i * 3) * 250} q40,-10 80,0`} stroke="rgba(255,255,255,.4)" strokeWidth={4} fill="none" />)}
  {[60, 220, 400, 1470, 1640, 1820].map((x, i) => <g key={i} transform={`translate(${x},${620 + (i % 3) * 20}) scale(${1.1 + (i % 2) * 0.4})`}><rect x={-8} y={-10} width={16} height={60} fill="#5b3a1e" />{i % 2 ? <g><circle cy={-60} r={56} fill="#e0482a" /><circle cx={-34} cy={-34} r={38} fill="#f0872b" /><circle cx={34} cy={-34} r={38} fill="#c8281e" /></g> : <path d="M0,-170 L-60,-50 H-30 L-80,10 H80 L30,-50 H60 Z" fill="#1d5a3a" />}</g>)}
  <g transform={`translate(960,${720 + Math.sin(f / 30) * 6}) rotate(${Math.sin(f / 40) * 3})`}><path d="M-190,0 Q0,70 190,0 L160,-20 Q0,26 -160,-20 Z" fill="#c9742a" stroke={INK} strokeWidth={6} /></g>
  <rect x={0} y={860} width={W} height={220} fill="#3e2a1a" />
  {Array.from({length: 7}, (_, i) => { const x = 260 + i * 230, y = 880 + Math.abs(Math.sin(f / 18 + i)) * -14; return <g key={i} transform={`translate(${x},${y})`}><rect x={-26} y={-20} width={52} height={110} rx={10} fill="#c0701f" stroke={INK} strokeWidth={4} /><rect x={-12} y={-50} width={24} height={34} rx={5} fill="#8a4a12" stroke={INK} strokeWidth={4} /><svg x={-22} y={20} width={44} height={44} viewBox="-30 -30 60 60"><path fill="#e0262d" d="M0,-26 L-5,-15 L-12,-18 L-9,-5 L-19,-10 L-16,0 L-26,5 L-11,10 L-13,17 L-2,15 L-2,27 L2,27 L2,15 L13,17 L11,10 L26,5 L16,0 L19,-10 L9,-5 L12,-18 L5,-15 Z" /></svg></g>; })}
  
</svg>;

const ART_REEF: React.FC<{f: number; k: number}> = ({f}) => <svg width={W} height={H}>
  <defs><linearGradient id="rfbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3fc5e8" /><stop offset="0.5" stopColor="#0a82c4" /><stop offset="1" stopColor="#063a6e" /></linearGradient></defs>
  <rect width={W} height={H} fill="url(#rfbg)" />
  {Array.from({length: 7}, (_, i) => <path key={i} d={`M${200 + i * 260 + Math.sin(f / 70 + i) * 30},0 L${60 + i * 260},${H} L${200 + i * 260},${H} L${340 + i * 260 + Math.sin(f / 70 + i) * 30},0 Z`} fill="#fff" opacity={0.06} />)}
  <path d="M0,900 C400,860 800,920 1200,880 C1500,850 1720,900 1920,870 V1080 H0 Z" fill="#e9d9a5" />
  {Array.from({length: 18}, (_, i) => { const x = 40 + i * 108, y = 900 + hash(i) * 40, c = ['#ff6f91', '#ff9f1c', '#9b5de5', '#2ec4b6', '#ff3d81'][i % 5];
    return <g key={i} transform={`translate(${x},${y}) scale(${0.8 + hash(i * 3) * 0.9})`}>{i % 3 === 0 ? <g>{[-1, 0, 1].map((d) => <path key={d} d={`M${d * 14},0 Q${d * 40},-60 ${d * 22},-130 M${d * 14},-50 Q${d * 50},-70 ${d * 60},-100`} stroke={c} strokeWidth={14} strokeLinecap="round" fill="none" />)}</g> : i % 3 === 1 ? <g><ellipse cx={0} cy={-30} rx={56} ry={44} fill={c} stroke="rgba(0,0,0,.25)" strokeWidth={3} /><path d="M-40,-30 q20,-20 40,0 t40,0 M-30,-10 q20,-16 30,0 t30,0" stroke="rgba(0,0,0,.25)" strokeWidth={4} fill="none" /></g> : <path d="M0,0 L-40,-100 Q0,-140 40,-100 Z" fill={c} stroke="rgba(0,0,0,.25)" strokeWidth={3} />}</g>; })}
  {Array.from({length: 10}, (_, i) => { const dir = i % 2 ? 1 : -1, sp = 1.2 + hash(i) * 2; const x = dir > 0 ? ((f * sp + i * 300) % 2200) - 150 : 2070 - ((f * sp + i * 300) % 2200); const y = 240 + hash(i * 3) * 520 + Math.sin(f / 20 + i) * 18; const c = ['#ffb703', '#ff4d6d', '#8ecae6', '#ffd166'][i % 4];
    return <g key={i} transform={`translate(${x},${y}) scale(${dir},1)`}><ellipse cx={0} cy={0} rx={38} ry={20} fill={c} stroke={INK} strokeWidth={3} /><path d="M-34,0 L-60,-18 L-60,18 Z" fill={c} stroke={INK} strokeWidth={3} /><circle cx={20} cy={-4} r={4} fill="#fff" /><circle cx={21} cy={-4} r={2} fill={INK} /></g>; })}
  <g transform={`translate(${((f * 1.1) % 2300) - 200},${420 + Math.sin(f / 40) * 20})`}><ellipse cx={0} cy={0} rx={96} ry={62} fill="#4f9d5a" stroke={INK} strokeWidth={5} /><path d="M-60,-20 Q0,-50 60,-20 M-56,16 Q0,40 56,16" stroke="#2f6a3a" strokeWidth={5} fill="none" /><ellipse cx={106} cy={-6} rx={30} ry={22} fill="#8bc58a" stroke={INK} strokeWidth={5} /><circle cx={116} cy={-12} r={4} fill={INK} /><path d="M-20,50 Q-40,100 -70,96" stroke={INK} strokeWidth={5} fill="#8bc58a" /><path d="M30,56 Q40,104 74,96" stroke={INK} strokeWidth={5} fill="#8bc58a" /></g>
  {Array.from({length: 22}, (_, i) => <circle key={i} cx={hash(i) * W} cy={(1080 - ((f * (0.8 + hash(i * 3)) + hash(i * 5) * 1080) % 1080))} r={4 + hash(i * 7) * 10} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth={3} />)}
</svg>;

const ART_MAYA: React.FC<{f: number; k: number}> = ({f}) => <svg width={W} height={H}>
  <Sky id="skyM" a="#5a3a8a" b="#ffd27a" />
  <rect width={W} height={H} fill="url(#skyM)" />
  <circle cx={960} cy={560} r={260} fill="#fff1b8" opacity={0.35} /><circle cx={960} cy={560} r={120} fill="#fff1b8" />
  {Array.from({length: 5}, (_, i) => <path key={i} d={`M${i * 480 - 100},${120 + i * 30} q90,-34 180,0 q90,-34 180,0`} stroke="rgba(255,255,255,.18)" strokeWidth={16} fill="none" strokeLinecap="round" transform={`translate(${(f * 0.3 + i * 200) % 500},0)`} />)}
  <Jungle y={600} col="#2b5a3a" seed={5} n={24} r0={90} />
  <g>
    <Steps cx={960} baseY={820} w0={700} h={52} n={9} shrink={66} col="#e3cf9b" dark="#9a8754" />
    <rect x={860} y={240} width={200} height={110} fill="#ecd9a3" stroke="#9a8754" strokeWidth={4} /><rect x={850} y={228} width={220} height={16} fill="#d4bf88" stroke="#9a8754" strokeWidth={4} />
    <rect x={940} y={270} width={40} height={80} fill="#4a3a2a" />
    <path d="M900,820 L930,350 H990 L1020,820 Z" fill="#f2e4b8" stroke="#9a8754" strokeWidth={4} />{Array.from({length: 15}, (_, i) => <line key={i} x1={912 + i * 1.5} y1={805 - i * 30} x2={1008 - i * 1.5} y2={805 - i * 30} stroke="#9a8754" strokeWidth={2} />)}
    <path d="M880,820 q-40,-12 -30,-40 q16,-12 50,0 Z" fill="#6b8f3a" stroke={INK} strokeWidth={4} /><path d="M1040,820 q40,-12 30,-40 q-16,-12 -50,0 Z" fill="#6b8f3a" stroke={INK} strokeWidth={4} />
  </g>
  <rect x={0} y={820} width={W} height={260} fill="#7b9a4a" />{Array.from({length: 20}, (_, i) => <path key={i} d={`M${i * 100},830 L${i * 100 - 140},1080`} stroke="rgba(0,0,0,.08)" strokeWidth={4} />)}
  <Jungle y={780} col="#1d4a32" seed={21} n={10} r0={70} />
  {[0, 1, 2].map((i) => <Bird key={i} x={((f * (2 + i * 0.6) + i * 700) % 2200) - 150} y={160 + i * 70 + Math.sin(f / 26 + i) * 16} s={0.9} f={f + i * 4} c={['#2b1d3a', '#2b1d3a', '#e0262d'][i]} />)}
</svg>;

export const CutArt: React.FC<{id: string; f: number; k: number; d: number}> = ({id, f, k, d}) => {
  switch (id) {
    case 'dolores': return <ART_DOLORES f={f} k={k} />;
    case 'cholula': return <ART_CHOLULA f={f} k={k} />;
    case 'tikal': return <ART_TIKAL f={f} k={k} />;
    case 'cacao': return <ART_CACAO f={f} k={k} />;
    case 'spanish': return <ART_SPANISH f={f} k={k} />;
    case 'pacific': return <ART_PACIFIC f={f} k={k} {...({d} as any)} />;
    case 'canada': return <ART_CANADA f={f} k={k} />;
    case 'reef': return <ART_REEF f={f} k={k} />;
    case 'maya': return <ART_MAYA f={f} k={k} />;
  }
  return null;
};
export {Pinata, Fireworks};
