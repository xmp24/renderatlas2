// Texas statehood party: ranch living room set, table, video-call backgrounds, theme constants
import React from 'react';
import {INK, Flag} from './Chars';
import {clamp, eOut, lerp, hash, Leaves, Rain} from './Core';
import GEO from './usgeo.json';

const G: any = GEO;
export const TXPATH: string = G.tx[0]; export const TXW: number = G.tx[1], TXH: number = G.tx[2];
export const THEME = {
  listTitle: 'STATEHOOD PARTY ★', listItem: '🎸 Music', wet: ['drops'], notCancel: [] as string[], hotline: [] as string[],
};
const fmt = (mins: number) => { const h = Math.floor(mins / 60) % 24; const m = Math.floor(mins % 60); let hh = h % 12; if (hh === 0) hh = 12; return `${hh}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
const star = (cx: number, cy: number, r: number) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.382 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; };
export const Star: React.FC<{x: number; y: number; r: number; c?: string; sw?: number}> = ({x, y, r, c = '#ffd166', sw = 3}) => <path d={star(x, y, r)} fill={c} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
export const TexasShape: React.FC<{w: number; fill?: string; stroke?: string; sw?: number}> = ({w, fill = '#bf0a30', stroke = INK, sw = 6}) => <g transform={`scale(${w / 1000})`}><path d={TXPATH} fill={fill} stroke={stroke} strokeWidth={(sw * 1000) / w} strokeLinejoin="round" /></g>;
// Texas flag drawn natively (crisp at any size)
export const TXFlag: React.FC<{w: number; h: number}> = ({w, h}) => <g><rect width={w} height={h} fill="#fff" /><rect y={h / 2} width={w} height={h / 2} fill="#bf0a30" /><rect width={w / 3} height={h} fill="#002868" /><path d={star(w / 6, h / 2, h * 0.19)} fill="#fff" /></g>;

const Windmill: React.FC<{f: number; s?: number; wind?: number}> = ({f, s = 1, wind = 0}) => <g transform={`scale(${s})`}>
  <path d="M-30,0 L-8,-260 L8,-260 L30,0 M-24,-60 L24,-60 M-18,-130 L18,-130 M-12,-200 L12,-200 M-26,-30 L20,-95 M26,-30 L-20,-95" stroke="#5a4a3a" strokeWidth={6} fill="none" />
  <g transform={`translate(0,-270) rotate(${f * (2 + wind * 8)})`}>{Array.from({length: 12}, (_, i) => <path key={i} d="M0,0 L-9,-78 L9,-78 Z" fill="#d9d2c4" stroke="#5a4a3a" strokeWidth={3} transform={`rotate(${i * 30})`} />)}<circle r={10} fill="#5a4a3a" /></g>
  <path d="M10,-272 L90,-262 L90,-282 Z" fill="#bf0a30" stroke="#5a4a3a" strokeWidth={3} />
</g>;
const Cactus: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-18,0 V-150 Q-18,-170 0,-170 Q18,-170 18,-150 V0 Z M-18,-70 H-48 V-120 Q-48,-134 -38,-134 Q-28,-134 -28,-120 V-86 H-18 M18,-90 H46 V-130 Q46,-144 36,-144 Q26,-144 26,-130 V-104 H18" fill="#5b9a3c" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  {[-8, 6].map((dx) => <line key={dx} x1={dx} y1={-160} x2={dx} y2={-8} stroke="#3f7d2a" strokeWidth={3} />)}
</g>;
const Bluebonnets: React.FC<{x: number; y: number; n: number; w: number; f: number}> = ({x, y, n, w, f}) => <g transform={`translate(${x},${y})`}>{Array.from({length: n}, (_, i) => { const xx = hash(i * 3) * w, hh = 14 + hash(i * 5) * 16; return <g key={i} transform={`translate(${xx},0) rotate(${Math.sin(f * 0.05 + i) * 4})`}><line x1={0} y1={0} x2={0} y2={-hh} stroke="#4f7a2a" strokeWidth={3} /><ellipse cx={0} cy={-hh - 6} rx={5} ry={10} fill={i % 7 === 0 ? '#e9542b' : '#3b5bdb'} /><circle cx={0} cy={-hh - 14} r={2.5} fill="#fff" /></g>; })}</g>;
export const Longhorn: React.FC<{s?: number}> = ({s = 1}) => <g transform={`scale(${s})`}>
  <path d="M-30,-10 Q-120,-40 -200,-90 Q-215,-96 -205,-80 Q-150,-20 -40,12 Z M30,-10 Q120,-40 200,-90 Q215,-96 205,-80 Q150,-20 40,12 Z" fill="#f1e6cf" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  <path d="M-44,-14 Q0,-34 44,-14 L36,50 Q22,110 0,118 Q-22,110 -36,50 Z" fill="#f6efdf" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  <ellipse cx={-18} cy={22} rx={10} ry={13} fill="#3b2414" /><ellipse cx={18} cy={22} rx={10} ry={13} fill="#3b2414" /><path d="M-10,88 q10,8 20,0" stroke="#3b2414" strokeWidth={5} fill="none" />
</g>;
const Brisket: React.FC<{f: number; steam: number}> = ({f, steam}) => <g>
  <ellipse cx={0} cy={30} rx={220} ry={40} fill="#c9b79a" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={22} rx={196} ry={30} fill="#8a5a2b" stroke={INK} strokeWidth={4} />
  {Array.from({length: 7}, (_, i) => <g key={i} transform={`translate(${-150 + i * 50},${-4 - Math.sin(i) * 6}) rotate(${-8 + i * 2})`}><rect x={-26} y={-28} width={52} height={44} rx={8} fill="#5a2e16" stroke={INK} strokeWidth={4} /><rect x={-22} y={-24} width={44} height={8} rx={4} fill="#c0392b" opacity={0.75} /><rect x={-22} y={-10} width={44} height={20} rx={4} fill="#9c5a32" /></g>)}
  {[0, 1, 2].map((i) => <path key={i} d={`M${-60 + i * 60},-50 q-16,-26 0,-52 q16,-26 0,-52`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={steam * (0.3 + 0.3 * Math.sin(f * 0.08 + i * 2))} transform={`translate(0,${-((f * 0.6 + i * 20) % 30)})`} />)}
</g>;
export const TexasCake: React.FC<{f: number; lit: number}> = ({f, lit}) => <g>
  <ellipse cx={0} cy={40} rx={230} ry={34} fill="#f4f1ea" stroke={INK} strokeWidth={6} />
  <g transform="translate(-170,-150)"><g transform="translate(0,26)"><TexasShape w={340} fill="#8a4b1c" sw={6} /></g><TexasShape w={340} fill="#fffaf0" sw={6} />
    <g transform="scale(0.34)"><path d={TXPATH} fill="none" stroke="#bf0a30" strokeWidth={16} strokeDasharray="30 24" transform="translate(30,30) scale(0.94)" /></g>
    <Star x={170} y={150} r={46} c="#002868" sw={4} /><Star x={170} y={150} r={20} c="#fff" sw={0} /></g>
  {[-70, -24, 24, 70].map((x, i) => <g key={i} transform={`translate(${x},-150)`}><rect x={-7} y={-56} width={14} height={56} fill={['#bf0a30', '#fff', '#002868', '#fff'][i]} stroke={INK} strokeWidth={3} />{lit > 0 && <ellipse cx={0} cy={-68} rx={7 + Math.sin(f * 0.4 + i) * 1.5} ry={13} fill="#ffb703" opacity={lit} />}<text y={22} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill="#bf0a30" stroke={INK} strokeWidth={1}>{'1845'[i]}</text></g>)}
</g>;
const GuitarStand: React.FC<{f: number; bloom: number}> = ({f, bloom}) => <g>
  <path d="M-50,0 L0,-150 L50,0 M0,-150 L0,-190" stroke="#5a3a1e" strokeWidth={9} fill="none" strokeLinecap="round" />
  {bloom > 0 && <g transform={`translate(0,${-40 - (1 - eOut(bloom)) * 120}) scale(${0.6 + 0.4 * eOut(bloom)}) rotate(${Math.sin(f * 0.06) * 2})`} opacity={clamp(bloom * 2)}>
    <rect x={-9} y={-290} width={18} height={180} fill="#6b3f1d" stroke={INK} strokeWidth={4} /><rect x={-16} y={-320} width={32} height={40} rx={6} fill="#3b2414" stroke={INK} strokeWidth={3} />
    <path d="M0,-130 c70,0 80,60 40,84 c50,30 40,110 -40,110 c-80,0 -90,-80 -40,-110 c-40,-24 -30,-84 40,-84 Z" fill="#d4893a" stroke={INK} strokeWidth={6} /><circle cy={-30} r={18} fill="#3b2414" />
    <rect x={-26} y={34} width={52} height={10} rx={3} fill="#3b2414" />{[-6, -2, 2, 6].map((x) => <line key={x} x1={x} y1={-300} x2={x} y2={40} stroke="#eee" strokeWidth={1.2} />)}
    {Array.from({length: 3}, (_, i) => { const ph = ((f + i * 30) % 90) / 90; return <text key={i} x={60 + ph * 60} y={-120 - ph * 120} fontFamily="Lilita" fontSize={46} fill="#ffd166" stroke={INK} strokeWidth={2} opacity={(1 - ph) * bloom}>♪</text>; })}
  </g>}
  {bloom <= 0 && <g transform="translate(70,-160) rotate(8)"><line x1={-44} y1={30} x2={-14} y2={8} stroke="#6b4423" strokeWidth={2} /><rect x={-14} y={-24} width={150} height={44} rx={6} fill="#fffdf6" stroke={INK} strokeWidth={3} /><text x={61} y={5} textAnchor="middle" fontFamily="Lilita" fontSize={21} fill="#bf0a30">BAND HERE ♪</text></g>}
</g>;
const TVSet: React.FC<{f: number; mode: string}> = ({f, mode}) => <g>
  <rect x={-150} y={-20} width={300} height={140} rx={10} fill="#6b3f1d" stroke={INK} strokeWidth={6} /><rect x={-130} y={10} width={120} height={90} rx={6} fill="#8a5523" stroke={INK} strokeWidth={3} /><rect x={10} y={10} width={120} height={90} rx={6} fill="#8a5523" stroke={INK} strokeWidth={3} />
  <rect x={-190} y={-290} width={380} height={260} rx={18} fill="#2b2b33" stroke={INK} strokeWidth={7} />
  <svg x={-170} y={-272} width={340} height={224} viewBox="0 0 340 224">
    {mode === 'news' && <g><rect width={340} height={224} fill="#1d3557" /><g transform="translate(110,20)"><TexasShape w={120} fill="#bf0a30" stroke="#fff" sw={3} /></g><rect y={160} width={340} height={64} fill="#bf0a30" /><text x={170} y={186} textAnchor="middle" fontFamily="Lilita" fontSize={20} fill="#fff">TEXAS STATEHOOD DAY</text><text x={340 - ((f * 2) % 700)} y={214} fontFamily="Fredoka" fontWeight={700} fontSize={18} fill="#ffd166">★ 28th STATE · DEC 29, 1845 ★ REPUBLIC 1836-1845 ★ EVERYTHING'S BIGGER ★</text></g>}
    {mode === 'football' && <g><rect width={340} height={224} fill="#3c8d3c" />{Array.from({length: 7}, (_, i) => <line key={i} x1={20 + i * 50} y1={0} x2={20 + i * 50} y2={224} stroke="#fff" strokeWidth={3} opacity={0.7} />)}{[0, 1, 2, 3].map((i) => <circle key={i} cx={(f * (1 + i * 0.3) + i * 80) % 340} cy={60 + i * 36} r={11} fill={i % 2 ? '#002244' : '#bf5700'} stroke="#fff" strokeWidth={2} />)}<ellipse cx={(f * 2.2) % 340} cy={112 - Math.abs(Math.sin(f * 0.05)) * 60} rx={10} ry={6} fill="#7a4a2a" stroke="#fff" strokeWidth={1.5} /><rect x={8} y={186} width={170} height={30} rx={5} fill="#111" /><text x={93} y={207} textAnchor="middle" fontFamily="Lilita" fontSize={17} fill="#fff">BOWL GAME · 4Q</text></g>}
    {mode === 'off' && <g><rect width={340} height={224} fill="#15151c" /><text x={170} y={120} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill="#555">NO SIGNAL</text></g>}
    <rect width={340} height={224} fill="url(#tvglare)" />
  </svg>
  <circle cx={160} cy={-46} r={6} fill={mode === 'off' ? '#444' : '#ff4d4d'} />
</g>;
const Bunting: React.FC<{x1: number; x2: number; y: number; sag: number; n: number; f: number}> = ({x1, x2, y, sag, n, f}) => <g>
  <path d={`M${x1},${y} Q${(x1 + x2) / 2},${y + sag * 2} ${x2},${y}`} stroke="#5a3a1e" strokeWidth={4} fill="none" />
  {Array.from({length: n}, (_, i) => { const u = (i + 0.5) / n; const x = lerp(x1, x2, u); const yy = y + Math.sin(u * Math.PI) * sag; return <path key={i} d={`M${x - 22},${yy} L${x + 22},${yy} L${x},${yy + 46} Z`} fill={['#bf0a30', '#fff', '#002868'][i % 3]} stroke={INK} strokeWidth={3} transform={`rotate(${Math.sin(f * 0.05 + i) * 3} ${x} ${yy})`} />; })}
</g>;

export const SetBack: React.FC<{f: number; s: any; md: any; bloom: number; door: number; flick: number; chip: boolean; clock: {m: number; flash: number}}> = ({f, md, door, flick, chip, clock}) => {
  const dark = clamp(md.night * 0.6 + md.lonely + md.storm + md.party * 0.3 + md.warm * 0.3);
  const {m, flash} = clock;
  const hA = ((m / 60) % 12) * 30, mA = (m % 60) * 6;
  const storm = md.storm > 0.5;
  const sky = storm ? '#1a2240' : dark > 0.4 ? '#1d2a55' : '#8ec5ec';
  const sky2 = storm ? '#2c3456' : dark > 0.4 ? '#3a4a7a' : '#ffc27a';
  const lightsOn = md.lonely > 0.5 ? 0.45 : 1;
  const tvMode = storm || flick ? 'off' : m < 17 * 60 ? 'news' : m < 21 * 60 ? 'football' : md.party > 0.5 ? 'news' : 'off';
  return <svg width={2400} height={1350} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="wallg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b87333" /><stop offset="1" stopColor="#8f5424" /></linearGradient>
      <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7b4a2a" /><stop offset="1" stopColor="#4f2d18" /></linearGradient>
      <radialGradient id="fireglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffb347" stopOpacity="0.55" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
      <linearGradient id="tvglare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.18" /><stop offset="0.4" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <pattern id="check" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#fffaf0" /><rect width="30" height="30" fill="#d62828" opacity="0.85" /><rect x="30" y="30" width="30" height="30" fill="#d62828" opacity="0.85" /><rect x="30" width="30" height="30" fill="#e8a0a0" opacity="0.6" /><rect y="30" width="30" height="30" fill="#e8a0a0" opacity="0.6" /></pattern>
    </defs>
    {/* wall: horizontal log planks */}
    <rect width={2400} height={900} fill="url(#wallg)" />
    {Array.from({length: 15}, (_, i) => <g key={i}><rect y={i * 60} width={2400} height={58} fill={i % 2 ? '#a9652b' : '#b87333'} /><line x1={0} y1={i * 60 + 58} x2={2400} y2={i * 60 + 58} stroke="#6b3f1d" strokeWidth={4} />{Array.from({length: 6}, (_, j) => <ellipse key={j} cx={(hash(i * 11 + j) * 2400)} cy={i * 60 + 29} rx={18} ry={6} fill="#7a4a22" opacity={0.35} />)}</g>)}
    <rect y={640} width={2400} height={260} fill="#5a3a22" /><rect y={630} width={2400} height={16} fill="#d9a441" stroke={INK} strokeWidth={3} />
    {Array.from({length: 24}, (_, i) => <rect key={'p' + i} x={30 + i * 100} y={670} width={70} height={190} rx={6} fill="none" stroke="#3e2614" strokeWidth={5} />)}
    <rect y={890} width={2400} height={460} fill="url(#floorg)" />
    {Array.from({length: 30}, (_, i) => <line key={'fl' + i} x1={i * 90 - 300} y1={890} x2={i * 120 - 900} y2={1350} stroke="#3e2312" strokeWidth={3} opacity={0.5} />)}
    {/* cowhide rug */}
    <path d="M300,1030 Q260,980 360,990 Q500,960 700,1000 Q900,960 1100,1000 Q1400,960 1700,1000 Q1950,970 2100,1010 Q2180,1060 2100,1150 Q2160,1260 2000,1280 Q1700,1320 1300,1300 Q900,1330 600,1300 Q300,1290 280,1220 Q220,1130 300,1030 Z" fill="#f4ecdc" stroke={INK} strokeWidth={5} opacity={0.92} />
    {[[520, 1090, 90], [900, 1200, 70], [1350, 1080, 110], [1750, 1210, 80], [2000, 1100, 60]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#3b2414" opacity={0.85} transform={`rotate(${i * 30} ${x} ${y})`} />)}
    {/* window: prairie, windmill, cactus */}
    <g transform="translate(150,170)">
      <rect x={-18} y={-18} width={456} height={476} rx={10} fill="#e8d5b0" stroke={INK} strokeWidth={7} />
      <svg x={0} y={0} width={420} height={440} viewBox="0 0 420 440">
        <rect width={420} height={440} fill={sky} /><rect y={180} width={420} height={260} fill={sky2} opacity={0.6} />
        {dark > 0.4 && !storm && <g><circle cx={320} cy={80} r={34} fill="#f6f1d5" opacity={0.9} />{Array.from({length: 20}, (_, i) => <circle key={i} cx={hash(i) * 420} cy={hash(i * 3) * 200} r={1.8} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f * 0.05 + i)} />)}</g>}
        {dark <= 0.4 && <circle cx={330} cy={260} r={46} fill="#ffe08a" opacity={0.9} />}
        {storm && (f % 170) < 6 && <rect width={420} height={440} fill="#fff" opacity={0.5} />}
        <path d="M0,320 Q120,296 220,312 T420,300 V440 H0 Z" fill={storm ? '#3b4a30' : '#c9a25a'} />
        <g transform="translate(120,330)"><Windmill f={f} s={0.9} wind={storm ? 1 : 0} /></g>
        <Cactus x={330} y={380} s={0.8} /><Cactus x={40} y={400} s={0.55} />
        <Bluebonnets x={0} y={430} n={50} w={420} f={f} />
        {storm && <Rain f={f} n={70} w={420} h={440} sp={20} wind={-8} op={0.6} />}
      </svg>
      <rect x={202} y={0} width={16} height={440} fill="#e8d5b0" stroke={INK} strokeWidth={3} /><rect x={0} y={212} width={420} height={16} fill="#e8d5b0" stroke={INK} strokeWidth={3} />
      <rect x={-40} y={440} width={500} height={26} rx={5} fill="#e8d5b0" stroke={INK} strokeWidth={6} />
      <Bunting x1={-30} x2={450} y={-34} sag={30} n={9} f={f} />
    </g>
    {/* stone fireplace with longhorn */}
    <g transform="translate(660,450)">
      <rect x={-30} y={-30} width={420} height={40} rx={6} fill="#7a4a22" stroke={INK} strokeWidth={6} />
      <rect x={0} y={10} width={360} height={430} fill="#a89f91" stroke={INK} strokeWidth={6} />
      {Array.from({length: 14}, (_, i) => <ellipse key={i} cx={30 + (i % 4) * 95 + (Math.floor(i / 4) % 2) * 40} cy={40 + Math.floor(i / 4) * 100} rx={42} ry={30} fill="#bdb4a6" stroke="#6f675c" strokeWidth={4} />)}
      <path d="M70,440 V200 Q180,120 290,200 V440 Z" fill="#1d1210" stroke={INK} strokeWidth={6} />
      <ellipse cx={180} cy={360} rx={300} ry={200} fill="url(#fireglow)" opacity={(storm ? 0.4 : 0.8) * (0.8 + 0.2 * Math.sin(f * 0.4))} />
      {[0, 1, 2, 3].map((i) => { const fl = Math.sin(f * 0.35 + i * 1.7) * 10; const hh = (md.lonely > 0.5 ? 60 : 110) + fl + (i % 2) * 20; return <path key={i} d={`M${120 + i * 40},420 Q${110 + i * 40 + fl * 0.4},${420 - hh * 0.6} ${130 + i * 40},${420 - hh} Q${150 + i * 40 - fl * 0.4},${420 - hh * 0.5} ${150 + i * 40},420 Z`} fill={['#ff8c00', '#ffb703', '#e85d04', '#ffd166'][i]} opacity={storm ? 0.6 : 0.95} />; })}
      <rect x={100} y={410} width={160} height={24} rx={10} fill="#6b4423" stroke={INK} strokeWidth={4} />
      <g transform="translate(180,-120)"><Longhorn s={0.8} /></g>
      {[30, 330].map((x) => <g key={x} transform={`translate(${x},-30)`}><rect x={-14} y={-70} width={28} height={70} fill="#7a7a7a" stroke={INK} strokeWidth={3} /><Star x={0} y={-36} r={14} c="#ffd166" sw={2} /></g>)}
    </g>
    {/* wall clock (star) */}
    <g transform="translate(1200,250)">
      <path d={star(0, 0, 130)} fill="#002868" stroke={INK} strokeWidth={6} />
      <circle r={84} fill="#fffdf6" stroke="#5a3a1e" strokeWidth={12} />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-70} x2={0} y2={-58} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={8} x2={0} y2={-40} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${hA})`} />
      <line x1={0} y1={10} x2={0} y2={-62} stroke="#bf0a30" strokeWidth={6} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={9} fill={INK} />
      {chip && <g transform={`translate(0,160) scale(${1 + flash * 0.2})`}><rect x={-100} y={-26} width={200} height={52} rx={14} fill={INK} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={flash > 0.2 ? '#ffd166' : '#7ef0b0'}>{fmt(m)}</text></g>}
    </g>
    {/* banner + big Texas flag */}
    <g transform="translate(1530,140) rotate(-2)"><rect x={-200} y={-38} width={400} height={76} rx={12} fill="#fffdf6" stroke={INK} strokeWidth={5} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={32} fill="#bf0a30">HAPPY STATEHOOD DAY!</text><Star x={-178} y={-30} r={22} /><Star x={178} y={-30} r={22} /></g>
    <g transform="translate(1440,330)"><rect x={-4} y={-14} width={8} height={300} fill="#5a3a1e" /><g transform={`translate(4,-10) skewY(${Math.sin(f * 0.03) * 1.2})`}><svg width={190} height={126} style={{overflow: 'visible'}}><TXFlag w={190} h={126} /><rect width={190} height={126} fill="none" stroke={INK} strokeWidth={4} /></svg></g></g>
    {/* front door with star */}
    <g transform="translate(1660,250)">
      <rect x={-16} y={-16} width={292} height={656} fill="#d9c49a" stroke={INK} strokeWidth={6} />
      <rect width={260} height={624} fill={storm ? '#0f1630' : '#1b2a4a'} />
      {door > 0 && <svg x={0} y={0} width={260} height={624}>{storm ? <Rain f={f} n={60} w={260} h={624} sp={22} wind={-6} op={0.7} /> : null}</svg>}
      <g transform={`scale(${1 - door * 0.82},1)`}>
        <rect width={260} height={624} fill="#6b3f1d" stroke={INK} strokeWidth={6} />
        {Array.from({length: 5}, (_, i) => <line key={i} x1={52 * (i + 1)} y1={0} x2={52 * (i + 1)} y2={624} stroke="#4f2d14" strokeWidth={4} />)}
        <path d="M0,150 L260,150 M0,470 L260,470" stroke="#3b2414" strokeWidth={14} />
        <circle cx={226} cy={320} r={13} fill="#d4a24a" stroke={INK} strokeWidth={4} />
        <g transform="translate(130,300)"><circle r={70} fill="#c8873e" stroke={INK} strokeWidth={5} /><Star x={0} y={0} r={52} c="#f4f1ea" sw={4} /></g>
      </g>
    </g>
    {/* string lights */}
    <path d={`M0,40 ${Array.from({length: 13}, (_, i) => `Q${i * 200 + 100},${110} ${(i + 1) * 200},40`).join(' ')}`} stroke="#2b2b2b" strokeWidth={4} fill="none" />
    {Array.from({length: 48}, (_, i) => { const x = i * 50 + 25; const ph = (x % 200) / 200; const y = 40 + Math.sin(ph * Math.PI) * 52; const on = (flick ? 0 : 1) * lightsOn * (0.75 + 0.25 * Math.sin(f * 0.05 + i * 2.1)) * (md.lonely > 0.5 && i % 2 ? 0.1 : 1); const col = ['#ffd27a', '#ff6b6b', '#ffffff', '#6fa8ff'][i % 4]; return <g key={i}><circle cx={x} cy={y + 10} r={22} fill={col} opacity={on * 0.25} /><ellipse cx={x} cy={y + 10} rx={8} ry={12} fill={col} opacity={0.3 + on * 0.7} stroke={INK} strokeWidth={2} /></g>; })}
    {/* TV corner */}
    <g transform="translate(2150,880)"><ellipse cx={0} cy={130} rx={220} ry={26} fill="#000" opacity={0.25} /><g transform="translate(0,10)"><TVSet f={f} mode={tvMode} /></g></g>
    {/* hay bales + saddle */}
    <g><rect x={1920} y={1010} width={220} height={90} rx={14} fill="#e0b85a" stroke={INK} strokeWidth={5} />{Array.from({length: 9}, (_, i) => <line key={i} x1={1930 + i * 24} y1={1016} x2={1940 + i * 24} y2={1094} stroke="#b88a2e" strokeWidth={3} />)}
      <path d="M1960,1010 Q1970,960 2030,962 Q2090,960 2100,1010 Z" fill="#8a4b1c" stroke={INK} strokeWidth={5} /><Cactus x={2300} y={1120} s={0.9} /></g>
    {/* chairs */}
    {Array.from({length: 13}, (_, i) => <g key={i} transform={`translate(${300 + i * 150},700)`}><path d="M-46,200 V20 Q0,-20 46,20 V200" fill="#6b3f1d" stroke={INK} strokeWidth={5} /><path d="M-30,40 Q0,14 30,40 V120 H-30 Z" fill="#c8873e" stroke={INK} strokeWidth={3} /><Star x={0} y={74} r={14} c="#f4f1ea" sw={2} /></g>)}
  </svg>;
};
export const SetFront: React.FC<{f: number; md: any; bloom: number}> = ({f, md, bloom}) => {
  const steam = md.lonely > 0.5 || md.storm > 0.5 ? 0 : 1;
  const lit = md.lonely > 0.5 || md.storm > 0.5 ? 0.35 : 1;
  return <svg width={2400} height={1350} style={{position: 'absolute', left: 0, top: 0}}>
    <path d="M240,900 H2010 L2060,960 H190 Z" fill="url(#check)" stroke={INK} strokeWidth={6} />
    <rect x={190} y={958} width={1870} height={120} fill="url(#check)" stroke={INK} strokeWidth={6} />
    <path d={`M190,1078 ${Array.from({length: 24}, () => `q39,22 78,0`).join(' ')}`} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    <rect x={240} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} /><rect x={1980} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} />
    {Array.from({length: 12}, (_, i) => { const x = 330 + i * 140; if (x > 980 && x < 1560) return null; return <g key={i} transform={`translate(${x},928)`}><ellipse rx={46} ry={13} fill="#fff" stroke={INK} strokeWidth={3} /><ellipse rx={30} ry={7} fill="#eee" /><g transform="translate(26,-34)"><path d="M-14,0 L-10,-40 H10 L14,0 Z" fill="#c8873e" opacity={0.8} stroke={INK} strokeWidth={2} /><rect x={-12} y={-30} width={24} height={26} fill="#7a3b10" opacity={0.7} /></g></g>; })}
    <g transform="translate(1290,912) scale(0.7)"><TexasCake f={f} lit={lit} /></g>
    <g transform="translate(1530,930)"><GuitarStand f={f} bloom={bloom} /></g>
    <g transform="translate(720,915) scale(0.75)"><Brisket f={f} steam={steam} /></g>
    <g transform="translate(1700,915)"><ellipse rx={100} ry={26} fill="#f4d35e" stroke={INK} strokeWidth={5} />{Array.from({length: 9}, (_, i) => <path key={i} d={`M${-70 + i * 17},-4 l12,-24 l12,24 Z`} fill="#f9c74f" stroke={INK} strokeWidth={2} />)}<circle cx={-20} cy={-14} r={8} fill="#43aa8b" /><circle cx={24} cy={-12} r={7} fill="#f94144" /></g>
    <g transform="translate(1900,915)"><path d="M-40,0 Q-46,-70 -30,-120 L30,-120 Q46,-70 40,0 Z" fill="#e8f4fb" opacity={0.9} stroke={INK} strokeWidth={4} /><path d="M-38,-8 Q-42,-60 -30,-86 L30,-86 Q42,-60 38,-8 Z" fill="#c8741c" opacity={0.75} />{[[-14, -60], [10, -42], [-4, -30]].map(([x, y], i) => <rect key={i} x={x} y={y} width={18} height={16} rx={3} fill="#fff" opacity={0.7} stroke="#9fc6e8" strokeWidth={2} />)}<circle cx={22} cy={-116} r={16} fill="#ffe066" stroke={INK} strokeWidth={3} /><path d="M22,-116 m-11,0 h22 M22,-127 v22" stroke="#f2c200" strokeWidth={2} /><line x1={-12} y1={-150} x2={2} y2={-60} stroke="#ef476f" strokeWidth={6} strokeLinecap="round" /><rect x={-34} y={-20} width={68} height={22} rx={5} fill="#fffaf0" stroke={INK} strokeWidth={2} /><text y={-4} textAnchor="middle" fontFamily="Lilita" fontSize={13} fill="#c8741c">SWEET TEA</text></g>
    <g transform="translate(420,918)"><ellipse rx={60} ry={14} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M-40,-4 Q-46,-60 0,-62 Q46,-60 40,-4 Z" fill="#f77f00" stroke={INK} strokeWidth={4} /><path d="M-30,-40 q30,-16 60,0" stroke="#fcbf49" strokeWidth={6} fill="none" /></g>
    {[420, 760, 1420, 1760].map((x, i) => <g key={i} transform={`translate(${x},1200)`}><rect x={-60} y={-130} width={120} height={180} rx={14} fill="#6b3f1d" stroke={INK} strokeWidth={5} /><rect x={-42} y={-110} width={84} height={120} rx={8} fill="#c8873e" stroke={INK} strokeWidth={3} /><Star x={0} y={-50} r={22} c="#f4f1ea" sw={3} /></g>)}
  </svg>;
};
// ---------------------------------------------------------------- video-call backgrounds (880 x 600)
const PW = 880, PH = 600;
const Palm: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => <g transform={`translate(${x},${y}) scale(${s})`}><path d="M0,0 Q10,-120 30,-240" stroke="#8a5a2b" strokeWidth={18} fill="none" /><g transform={`translate(30,-240) rotate(${Math.sin(f * 0.05) * 4})`}>{[-150, -110, -60, -20, 20, 60].map((a, i) => <path key={i} d="M0,0 Q60,-30 120,10 Q60,-10 0,0 Z" fill="#3f8f3f" stroke={INK} strokeWidth={3} transform={`rotate(${a})`} />)}</g></g>;
const Mtn: React.FC<{snow?: boolean}> = ({snow}) => <g><path d="M0,420 L180,180 L300,320 L460,120 L640,330 L760,220 L880,380 V600 H0 Z" fill="#7d8fb3" stroke={INK} strokeWidth={4} />{snow && <path d="M140,232 L180,180 L215,226 L195,220 L180,236 L160,222 Z M420,172 L460,120 L505,174 L480,166 L460,182 L440,166 Z" fill="#fff" />}</g>;
export const CallBG: React.FC<{c: string; f: number}> = ({c, f}) => {
  const sun = <g><circle cx={720} cy={110} r={64} fill="#ffd166" /><circle cx={720} cy={110} r={90 + 6 * Math.sin(f * 0.1)} fill="#ffd166" opacity={0.25} /></g>;
  switch (c) {
    case 'VT': return <g><rect width={PW} height={PH} fill="#cfe4f2" /><Mtn snow />{Array.from({length: 6}, (_, i) => <g key={i} transform={`translate(${40 + i * 150},${430 + (i % 2) * 20})`}><rect x={-8} y={-60} width={16} height={70} fill="#6b3f1d" /><circle cy={-100} r={58} fill={['#d9480f', '#f59f00', '#c92a2a'][i % 3]} stroke={INK} strokeWidth={4} /></g>)}
      <rect y={480} width={PW} height={120} fill="#f4f1ea" /><g transform="translate(680,470)"><rect x={-90} y={-110} width={180} height={110} fill="#8a4b1c" stroke={INK} strokeWidth={5} /><path d="M-110,-110 L0,-170 L110,-110 Z" fill="#5a2e16" stroke={INK} strokeWidth={5} />{[0, 1, 2].map((i) => <circle key={i} cx={20 + i * 14} cy={-190 - ((f * 1.2 + i * 30) % 90)} r={14 + i * 4} fill="#fff" opacity={0.6 - ((f * 1.2 + i * 30) % 90) / 160} />)}<text y={-40} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#ffd166">SUGAR SHACK</text></g>
      <g transform={`translate(170,520) rotate(${Math.sin(f * 0.1) * 3})`}><path d="M-30,-60 h60 v60 q0,16 -16,16 h-28 q-16,0 -16,-16 Z" fill="#c8873e" stroke={INK} strokeWidth={4} /><text y={-20} textAnchor="middle" fontFamily="Lilita" fontSize={16} fill="#fff">MAPLE</text></g></g>;
    case 'CAL': return <g><rect width={PW} height={PH} fill="#8fd3ff" />{sun}<rect y={330} width={PW} height={80} fill="#1d8fc4" />{Array.from({length: 6}, (_, i) => <path key={i} d={`M${((i * 160 + f * 2) % 1000) - 100},${350 + (i % 2) * 22} q40,-26 80,0 t80,0`} stroke="#fff" strokeWidth={6} fill="none" />)}
      <rect y={400} width={PW} height={200} fill="#f4d58d" /><Palm x={110} y={470} f={f} s={1.1} /><g transform={`translate(560,${430 + Math.sin(f * 0.08) * 6}) rotate(-14)`}><ellipse rx={150} ry={22} fill="#ef476f" stroke={INK} strokeWidth={5} /><path d="M-130,0 H130" stroke="#fff" strokeWidth={5} /></g>
      <g transform="translate(700,170)"><rect x={-90} y={-58} width={180} height={116} fill="#fff" stroke={INK} strokeWidth={4} /><rect x={-90} y={38} width={180} height={20} fill="#bf0a30" /><path d="M-40,10 q20,-30 60,-16 q20,6 30,22 h-90 Z" fill="#6b3f1d" /><path d={star(-62, -30, 14)} fill="#bf0a30" /><text y={32} textAnchor="middle" fontFamily="Lilita" fontSize={14} fill={INK}>CALIFORNIA REPUBLIC</text></g></g>;
    case 'LA': return <g><rect width={PW} height={PH} fill="#4a3a6a" />{Array.from({length: 30}, (_, i) => <circle key={i} cx={hash(i) * PW} cy={hash(i * 3) * 260} r={2} fill="#fff" opacity={0.6} />)}<circle cx={720} cy={90} r={46} fill="#fff1c1" />
      {Array.from({length: 4}, (_, i) => <g key={i} transform={`translate(${60 + i * 240},420)`}><path d="M0,0 Q-10,-200 20,-300" stroke="#3b3a2a" strokeWidth={22} fill="none" />{Array.from({length: 6}, (_, j) => <path key={j} d={`M${20 - j * 6},${-260 + j * 30} q-20,40 -10,90`} stroke="#8a9a7a" strokeWidth={5} fill="none" opacity={0.8} />)}</g>)}
      <rect y={420} width={PW} height={180} fill="#2f4a3a" />{Array.from({length: 7}, (_, i) => <path key={i} d={`M${(i * 140 + f) % 980 - 50},${470 + (i % 3) * 30} q30,-10 60,0`} stroke="#6fa08a" strokeWidth={4} fill="none" />)}
      <g transform="translate(660,470)"><path d="M-110,-40 Q-110,60 0,60 Q110,60 110,-40 Z" fill="#9aa3ad" stroke={INK} strokeWidth={6} /><ellipse cy={-40} rx={110} ry={22} fill="#c0392b" stroke={INK} strokeWidth={4} />{Array.from({length: 8}, (_, i) => <path key={i} d={`M${-80 + i * 22},${-46 - (i % 2) * 6} q8,-14 16,0`} fill="#e63946" stroke={INK} strokeWidth={2} />)}{[0, 1].map((i) => <path key={i} d={`M${-30 + i * 50},-70 q-12,-24 0,-48`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.5 + 0.3 * Math.sin(f * 0.1 + i)} />)}</g>
      <g transform="translate(180,170)"><path d="M-60,0 h120 l-14,90 h-92 Z" fill="#ffd166" stroke={INK} strokeWidth={4} /><text y={58} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#4a3a6a">JAZZ ♪</text></g></g>;
    case 'DEL': return <g><rect width={PW} height={PH} fill="#f2efe8" />{Array.from({length: 4}, (_, r) => <rect key={r} x={420} y={80 + r * 110} width={440} height={12} fill="#b0a99a" />)}
      {Array.from({length: 16}, (_, i) => <rect key={i} x={440 + (i % 4) * 104} y={30 + Math.floor(i / 4) * 110} width={80} height={50} rx={6} fill={['#e63946', '#457b9d', '#f4a261', '#2a9d8f'][i % 4]} stroke={INK} strokeWidth={3} />)}
      <g transform={`translate(640,500) rotate(${Math.sin(f * 0.08) * 2})`}><rect x={-200} y={-50} width={400} height={100} rx={14} fill="#ffd166" stroke={INK} strokeWidth={6} /><text y={16} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#bf0a30">NO SALES TAX!</text></g>
      <g transform="translate(150,150)"><rect x={-80} y={-60} width={160} height={120} rx={10} fill="#fff" stroke={INK} strokeWidth={5} /><text y={-12} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill={INK}>STATE #1</text><text y={34} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#bf0a30">DEC 7, 1787</text></g>
      {Array.from({length: 3}, (_, i) => <g key={i} transform={`translate(${100 + i * 120},${520 + Math.sin(f * 0.1 + i) * 4})`}><path d="M-40,-60 h80 l8,80 h-96 Z" fill={['#c77dff', '#ef476f', '#06d6a0'][i]} stroke={INK} strokeWidth={4} /><path d="M-18,-60 q18,-30 36,0" stroke={INK} strokeWidth={4} fill="none" /></g>)}</g>;
    case 'FL': return <g><rect width={PW} height={PH} fill="#9be3ff" />{sun}<rect y={300} width={PW} height={120} fill="#00b4d8" /><rect y={400} width={PW} height={200} fill="#ffe8a3" /><Palm x={780} y={460} f={f} s={1.1} /><Palm x={90} y={480} f={f + 30} s={0.9} />
      <g transform="translate(540,470)"><path d="M-150,-10 L150,-10 L120,40 H-120 Z" fill="#ff8fab" stroke={INK} strokeWidth={4} /><path d="M0,-10 V-200" stroke="#6b3f1d" strokeWidth={8} /><path d="M-130,-150 Q0,-250 130,-150 Z" fill="#ff006e" stroke={INK} strokeWidth={5} /></g>
      <g transform="translate(250,150)"><rect x={-90} y={-60} width={180} height={120} rx={14} fill="#fff" stroke={INK} strokeWidth={5} /><text y={-8} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#f77f00">75°F</text><text y={40} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill={INK}>DECEMBER ☀</text></g></g>;
    case 'HI': return <g><rect width={PW} height={PH} fill="#ffb4a2" />{sun}<path d="M520,330 L640,150 L700,190 L780,120 L880,330 Z" fill="#6d597a" stroke={INK} strokeWidth={4} /><path d="M620,170 q20,-40 50,-60" stroke="#e5989b" strokeWidth={10} fill="none" opacity={0.7} />
      <rect y={320} width={PW} height={100} fill="#118ab2" /><rect y={410} width={PW} height={190} fill="#f6d6a8" />
      <g transform="translate(250,330)"><rect x={-170} y={-150} width={340} height={150} fill="#f2efe8" stroke={INK} strokeWidth={5} /><rect x={-190} y={-170} width={380} height={24} fill="#c9c2b3" stroke={INK} strokeWidth={4} />{Array.from({length: 6}, (_, i) => <rect key={i} x={-150 + i * 56} y={-130} width={30} height={110} rx={4} fill="#ffe7a3" stroke={INK} strokeWidth={3} />)}<rect x={-50} y={-230} width={100} height={60} fill="#f2efe8" stroke={INK} strokeWidth={4} /><text y={-180} textAnchor="middle" fontFamily="Lilita" fontSize={18} fill={INK}>💡 1887</text></g>
      <Palm x={820} y={480} f={f} /></g>;
    case 'AK': return <g><rect width={PW} height={PH} fill="#0b1a3a" />{Array.from({length: 4}, (_, i) => <path key={i} d={`M0,${120 + i * 26} Q220,${60 + i * 30 + Math.sin(f * 0.03 + i) * 30} 440,${130 + i * 20} T880,${100 + i * 24}`} stroke={['#3ddc84', '#7ef0b0', '#a78bfa', '#3ddc84'][i]} strokeWidth={26 - i * 4} fill="none" opacity={0.35 + 0.15 * Math.sin(f * 0.05 + i)} />)}
      <Mtn snow /><rect y={470} width={PW} height={130} fill="#eef4fb" />
      <g transform="translate(160,420)"><rect x={-24} y={-150} width={48} height={190} rx={24} fill="#fff" stroke={INK} strokeWidth={5} /><rect x={-10} y={-60} width={20} height={90} fill="#3b82f6" /><circle cy={40} r={30} fill="#3b82f6" stroke={INK} strokeWidth={5} /><text x={50} y={-110} fontFamily="Lilita" fontSize={40} fill="#9be1ff">-30°F</text></g>
      <g transform="translate(640,470)"><rect x={-110} y={-110} width={220} height={110} fill="#6b3f1d" stroke={INK} strokeWidth={5} /><path d="M-130,-100 L0,-180 L130,-100 Z" fill="#fff" stroke={INK} strokeWidth={5} /><rect x={-30} y={-80} width={60} height={50} fill="#ffd27a" /></g></g>;
  }
  return <rect width={PW} height={PH} fill="#334" />;
};
