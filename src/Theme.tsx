// 4th of July: backyard BBQ set (sky + fireworks), picnic table, video-call backgrounds
import React from 'react';
import {INK, Flag} from './Chars';
import {clamp, eOut, lerp, hash, Rain} from './Core';

export const THEME = {listTitle: '4th OF JULY BBQ 🎆', listItem: '🎆 Fireworks', wet: ['drops'], notCancel: [] as string[], hotline: [] as string[]};
const fmt = (mins: number) => { const h = Math.floor(mins / 60) % 24; const m = Math.floor(mins % 60); let hh = h % 12; if (hh === 0) hh = 12; return `${hh}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
const star = (cx: number, cy: number, r: number) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.382 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; };
export const Star: React.FC<{x: number; y: number; r: number; c?: string; sw?: number}> = ({x, y, r, c = '#ffd166', sw = 3}) => <path d={star(x, y, r)} fill={c} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
// firework bursts: deterministic schedule, each burst 70 frames
export const Fireworks: React.FC<{f: number; w: number; h: number; n?: number; op?: number; seed?: number}> = ({f, w, h, n = 6, op = 1, seed = 0}) => <g opacity={op}>{Array.from({length: n}, (_, i) => {
  const per = 70 + (i % 3) * 17; const ph = (f + i * 23 + seed * 7) % per; const cyc = Math.floor((f + i * 23 + seed * 7) / per);
  const x = (0.1 + hash(i * 31 + cyc * 7 + seed) * 0.8) * w, y = (0.12 + hash(i * 17 + cyc * 3 + seed) * 0.35) * h; const col = ['#ff4d6d', '#ffd166', '#4dabf7', '#ffffff', '#7ef0b0', '#c77dff'][(i + cyc) % 6];
  if (ph < 18) { const u = ph / 18; return <line key={i} x1={x} y1={h * 0.95} x2={x} y2={lerp(h * 0.95, y, u)} stroke="#ffe8a3" strokeWidth={3} opacity={0.8} />; }
  const u = (ph - 18) / (per - 18); const R = h * 0.16 * eOut(u * 1.4);
  return <g key={i} opacity={1 - u}>{Array.from({length: 16}, (_, j) => { const a = (j / 16) * Math.PI * 2; return <g key={j}><line x1={x + Math.cos(a) * R * 0.45} y1={y + Math.sin(a) * R * 0.45 + u * 20} x2={x + Math.cos(a) * R} y2={y + Math.sin(a) * R + u * 30} stroke={col} strokeWidth={4} strokeLinecap="round" /><circle cx={x + Math.cos(a) * R} cy={y + Math.sin(a) * R + u * 30} r={4} fill="#fff" /></g>; })}<circle cx={x} cy={y} r={R * 0.25} fill={col} opacity={0.3 * (1 - u)} /></g>;
})}</g>;
const Tree: React.FC<{x: number; y: number; s?: number; f: number; wind?: number}> = ({x, y, s = 1, f, wind = 0}) => <g transform={`translate(${x},${y}) scale(${s}) rotate(${Math.sin(f * 0.04 + x) * (0.8 + wind * 4)})`}>
  <path d="M-26,0 L-16,-220 L16,-220 L26,0 Z" fill="#6b4423" stroke={INK} strokeWidth={5} />
  {[[0, -330, 150], [-110, -270, 100], [110, -270, 100], [-60, -400, 100], [70, -400, 96]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={['#3f8f3f', '#4fa34f', '#3a8a3a'][i % 3]} stroke={INK} strokeWidth={5} />)}
  <g transform={`rotate(${Math.sin(f * 0.05) * 6} -110 -260)`}><line x1={-110} y1={-260} x2={-110} y2={-90} stroke="#5a3a1e" strokeWidth={4} /><ellipse cx={-110} cy={-80} rx={34} ry={14} fill="none" stroke="#2b2b2b" strokeWidth={12} /></g>
</g>;
const Grill: React.FC<{f: number; on: number}> = ({f, on}) => <g>
  <rect x={-30} y={-10} width={340} height={30} rx={8} fill="#3b3b44" stroke={INK} strokeWidth={5} />
  <path d="M0,-10 Q0,-160 150,-160 Q300,-160 300,-10 Z" fill="#c1121f" stroke={INK} strokeWidth={6} /><path d="M40,-60 H260" stroke="#8a0d18" strokeWidth={6} />
  {[40, 260].map((x) => <line key={x} x1={x} y1={20} x2={x + (x < 150 ? -30 : 30)} y2={260} stroke="#2b2b33" strokeWidth={12} strokeLinecap="round" />)}
  <circle cx={10} cy={262} r={22} fill="#222" /><circle cx={290} cy={262} r={22} fill="#222" />
  {on > 0 && [0, 1, 2, 3].map((i) => <path key={i} d={`M${80 + i * 50},-170 q-24,-40 0,-80 q24,-40 0,-80`} stroke="#ddd" strokeWidth={12} fill="none" strokeLinecap="round" opacity={on * (0.25 + 0.2 * Math.sin(f * 0.07 + i * 2))} transform={`translate(0,${-((f * 0.6 + i * 25) % 40)})`} />)}
  <rect x={320} y={-30} width={140} height={50} rx={6} fill="#c8873e" stroke={INK} strokeWidth={4} /><rect x={340} y={-60} width={30} height={34} rx={4} fill="#e9c46a" stroke={INK} strokeWidth={3} /><rect x={390} y={-56} width={40} height={30} rx={4} fill="#e63946" stroke={INK} strokeWidth={3} />
</g>;
const FireworksCrate: React.FC<{f: number; bloom: number}> = ({f, bloom}) => <g>
  <path d="M-80,0 L-70,-70 H70 L80,0 Z" fill="#c8873e" stroke={INK} strokeWidth={5} /><path d="M-74,-36 H74" stroke="#8a5523" strokeWidth={4} />
  {bloom > 0 && <g opacity={clamp(bloom * 2)}>{Array.from({length: 7}, (_, i) => { const x = -54 + i * 18; const hgt = (80 + (i % 3) * 30) * eOut(bloom); return <g key={i}><rect x={x - 6} y={-70 - hgt} width={12} height={hgt} fill={['#c1121f', '#1d3557', '#fff'][i % 3]} stroke={INK} strokeWidth={2} /><path d={`M${x - 8},${-70 - hgt} L${x},${-90 - hgt} L${x + 8},${-70 - hgt} Z`} fill="#ffd166" stroke={INK} strokeWidth={2} /></g>; })}
    {Array.from({length: 8}, (_, i) => { const a = f * 0.2 + i; return <circle key={'s' + i} cx={Math.cos(a) * (40 + (i % 3) * 20)} cy={-200 + Math.sin(a * 1.3) * 30} r={4} fill="#ffe8a3" opacity={0.5 + 0.5 * Math.sin(f * 0.3 + i)} />; })}</g>}
  {bloom <= 0 && <g transform="translate(60,-120) rotate(8)"><line x1={-44} y1={30} x2={-14} y2={8} stroke="#6b4423" strokeWidth={2} /><rect x={-14} y={-24} width={196} height={44} rx={6} fill="#fffdf6" stroke={INK} strokeWidth={3} /><text x={84} y={5} textAnchor="middle" fontFamily="Lilita" fontSize={20} fill="#c1121f">FIREWORKS HERE 🎆</text></g>}
</g>;
export const SetBack: React.FC<{f: number; s: any; md: any; bloom: number; door: number; flick: number; chip: boolean; clock: {m: number; flash: number}}> = ({f, md, door, flick, chip, clock}) => {
  const dark = clamp(md.night * 0.75 + md.lonely + md.storm + md.party * 0.85 + md.warm * 0.85);
  const {m, flash} = clock;
  const hA = ((m / 60) % 12) * 30, mA = (m % 60) * 6;
  const storm = md.storm > 0.5;
  const sky1 = storm ? '#141a33' : dark > 0.5 ? '#0d1530' : md.eve > 0.5 && m > 17 * 60 ? '#f08a4b' : '#5fa8e8';
  const sky2 = storm ? '#2a3354' : dark > 0.5 ? '#2a2f5a' : md.eve > 0.5 && m > 17 * 60 ? '#ffd29a' : '#bfe3ff';
  const fw = storm ? 0 : clamp(md.party + md.warm);
  const lightsOn = md.lonely > 0.5 ? 0.45 : 1;
  return <svg width={2400} height={1350} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky1} /><stop offset="1" stopColor={sky2} /></linearGradient>
      <pattern id="check" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#fffaf0" /><rect width="30" height="30" fill="#d62828" opacity="0.85" /><rect x="30" y="30" width="30" height="30" fill="#d62828" opacity="0.85" /><rect x="30" width="30" height="30" fill="#e8a0a0" opacity="0.6" /><rect y="30" width="30" height="30" fill="#e8a0a0" opacity="0.6" /></pattern>
    </defs>
    <rect width={2400} height={900} fill="url(#skyg)" />
    {dark > 0.5 && !storm && Array.from({length: 60}, (_, i) => <circle key={i} cx={hash(i) * 2400} cy={hash(i * 3) * 500} r={2} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f * 0.05 + i)} />)}
    {dark <= 0.5 && <g>{[[400, 150], [1300, 110], [2000, 180]].map(([x, y], i) => <g key={i} transform={`translate(${x + Math.sin(f * 0.005 + i) * 40},${y})`}><ellipse rx={120} ry={34} fill="#fff" opacity={0.85} /><ellipse cx={60} cy={-20} rx={70} ry={30} fill="#fff" opacity={0.85} /></g>)}</g>}
    {fw > 0 && <Fireworks f={f} w={2400} h={900} n={8} op={fw} />}
    {storm && (f % 170) < 6 && <rect width={2400} height={900} fill="#fff" opacity={0.35} />}
    {/* neighborhood */}
    {Array.from({length: 9}, (_, i) => <g key={i} transform={`translate(${i * 280 + 60},${600})`}><rect x={-80} y={-110} width={160} height={110} fill={dark > 0.5 ? '#2a2f4a' : ['#e9c46a', '#a8dadc', '#f4a261'][i % 3]} stroke={INK} strokeWidth={3} /><path d="M-100,-104 L0,-170 L100,-104 Z" fill={dark > 0.5 ? '#1b1f33' : '#8a4b2a'} stroke={INK} strokeWidth={3} /><rect x={-20} y={-80} width={40} height={36} fill={dark > 0.5 ? '#ffd27a' : '#fff'} opacity={0.9} /></g>)}
    {/* fence */}
    <rect y={640} width={2400} height={260} fill="#f4efe1" />{Array.from({length: 40}, (_, i) => <path key={i} d={`M${i * 60 + 6},900 V662 L${i * 60 + 30},636 L${i * 60 + 54},662 V900 Z`} fill="#fffdf6" stroke="#c9bfa8" strokeWidth={3} />)}
    <rect y={700} width={2400} height={16} fill="#e5dcc8" /><rect y={820} width={2400} height={16} fill="#e5dcc8" />
    {/* lawn */}
    <rect y={890} width={2400} height={460} fill={dark > 0.5 ? '#2f5d34' : '#5cae4c'} />{Array.from({length: 12}, (_, i) => <rect key={i} x={i * 200} y={890} width={100} height={460} fill="#000" opacity={0.06} />)}
    {/* oak tree with swing */}
    <g transform="translate(330,900)"><Tree x={0} y={0} s={1.05} f={f} wind={storm ? 1 : 0} /></g>
    {/* grill station */}
    <g transform="translate(360,640)"><Grill f={f} on={md.lonely > 0.5 || storm ? 0 : 1} /></g>
    {/* clock on a post */}
    <g transform="translate(1200,250)">
      <rect x={-10} y={0} width={20} height={650} fill="#6b4423" stroke={INK} strokeWidth={4} />
      <circle r={92} fill="#fffdf6" stroke="#1d3557" strokeWidth={14} />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-74} x2={0} y2={-62} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={8} x2={0} y2={-44} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${hA})`} />
      <line x1={0} y1={10} x2={0} y2={-68} stroke="#c1121f" strokeWidth={6} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={9} fill={INK} />{[-40, 0, 40].map((x, i) => <path key={i} d={star(x, -122, 16)} fill={['#c1121f', '#fff', '#1d3557'][i]} stroke={INK} strokeWidth={2} />)}
      {chip && <g transform={`translate(0,150) scale(${1 + flash * 0.2})`}><rect x={-100} y={-26} width={200} height={52} rx={14} fill={INK} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={flash > 0.2 ? '#ffd166' : '#7ef0b0'}>{fmt(m)}</text></g>}
    </g>
    {/* banner between poles */}
    <g><line x1={1320} y1={110} x2={1320} y2={900} stroke="#6b4423" strokeWidth={10} /><line x1={1800} y1={110} x2={1800} y2={900} stroke="#6b4423" strokeWidth={10} />
      <g transform={`translate(1560,150) rotate(${Math.sin(f * 0.03) * 1})`}><rect x={-230} y={-40} width={460} height={80} rx={12} fill="#fffdf6" stroke={INK} strokeWidth={5} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={32} fill="#c1121f">HAPPY BIRTHDAY, AMERICA!</text></g></g>
    <g transform="translate(1440,330)"><rect x={-4} y={-14} width={8} height={300} fill="#5a3a1e" /><g transform={`translate(4,-10) skewY(${Math.sin(f * 0.05) * 2})`}><svg width={190} height={110} style={{overflow: 'visible'}}><Flag c="US" w={190} h={110} /><rect width={190} height={110} fill="none" stroke={INK} strokeWidth={4} /></svg></g></g>
    {/* garden gate (door) */}
    <g transform="translate(1660,250)">
      <path d="M-30,0 Q130,-110 290,0" fill="none" stroke="#3f8f3f" strokeWidth={40} /><path d="M-30,0 Q130,-110 290,0" fill="none" stroke="#6b4423" strokeWidth={14} />
      {Array.from({length: 10}, (_, i) => <circle key={i} cx={-20 + i * 34} cy={-10 - Math.sin((i / 9) * Math.PI) * 70} r={10} fill={['#ff4d6d', '#fff', '#4dabf7'][i % 3]} stroke={INK} strokeWidth={2} />)}
      <rect width={260} height={624} fill={storm ? '#0f1630' : dark > 0.5 ? '#1b2a4a' : '#5cae4c'} />
      {door > 0 && <svg x={0} y={0} width={260} height={624}>{storm ? <Rain f={f} n={60} w={260} h={624} sp={22} wind={-6} op={0.7} /> : null}</svg>}
      <g transform={`scale(${1 - door * 0.82},1)`}>
        <rect width={260} height={624} fill="#8a5a2b" stroke={INK} strokeWidth={6} />
        {Array.from({length: 6}, (_, i) => <rect key={i} x={10 + i * 42} y={10} width={34} height={604} rx={4} fill="#a0703a" stroke="#6b4423" strokeWidth={3} />)}
        <path d="M10,120 L250,500 M10,500 L250,120" stroke="#6b4423" strokeWidth={14} /><circle cx={226} cy={320} r={13} fill="#d4a24a" stroke={INK} strokeWidth={4} />
        <g transform="translate(130,300)"><circle r={60} fill="#1d3557" stroke={INK} strokeWidth={5} /><path d={star(0, 0, 44)} fill="#fff" /></g>
      </g>
    </g>
    {/* bunting */}
    {[0, 1].map((r) => <g key={r}><path d={`M0,${40 + r * 0} ${Array.from({length: 13}, (_, i) => `Q${i * 200 + 100},${110} ${(i + 1) * 200},40`).join(' ')}`} stroke="#2b2b2b" strokeWidth={4} fill="none" /></g>)}
    {Array.from({length: 48}, (_, i) => { const x = i * 50 + 25; const ph = (x % 200) / 200; const y = 40 + Math.sin(ph * Math.PI) * 52; const on = (flick ? 0 : 1) * lightsOn * (0.75 + 0.25 * Math.sin(f * 0.05 + i * 2.1)) * (md.lonely > 0.5 && i % 2 ? 0.1 : 1); const col = ['#ff4d6d', '#ffffff', '#4dabf7'][i % 3]; return <g key={i}><circle cx={x} cy={y + 10} r={22} fill={col} opacity={on * 0.25} /><ellipse cx={x} cy={y + 10} rx={8} ry={12} fill={col} opacity={0.3 + on * 0.7} stroke={INK} strokeWidth={2} /></g>; })}
    {/* cooler + speaker */}
    <g transform="translate(2150,1100)"><rect x={-110} y={-90} width={220} height={110} rx={14} fill="#1d3557" stroke={INK} strokeWidth={5} /><rect x={-110} y={-100} width={220} height={26} rx={8} fill="#fff" stroke={INK} strokeWidth={4} /><text y={-20} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill="#fff">ICE ❄</text></g>
    {Array.from({length: 13}, (_, i) => <g key={i} transform={`translate(${300 + i * 150},700)`}><path d="M-46,200 V20 Q0,-20 46,20 V200" fill="#fffdf6" stroke={INK} strokeWidth={5} /><path d="M-30,40 Q0,14 30,40 V120 H-30 Z" fill={['#c1121f', '#1d3557'][i % 2]} stroke={INK} strokeWidth={3} /><Star x={0} y={74} r={14} c="#fff" sw={2} /></g>)}
  </svg>;
};
export const SetFront: React.FC<{f: number; md: any; bloom: number}> = ({f, md, bloom}) => {
  const steam = md.lonely > 0.5 || md.storm > 0.5 ? 0 : 1;
  return <svg width={2400} height={1350} style={{position: 'absolute', left: 0, top: 0}}>
    <path d="M240,900 H2010 L2060,960 H190 Z" fill="url(#check)" stroke={INK} strokeWidth={6} />
    <rect x={190} y={958} width={1870} height={120} fill="url(#check)" stroke={INK} strokeWidth={6} />
    <path d={`M190,1078 ${Array.from({length: 24}, () => `q39,22 78,0`).join(' ')}`} fill="#1d3557" stroke={INK} strokeWidth={5} />
    <rect x={240} y={1100} width={30} height={160} fill="#8a5a2b" stroke={INK} strokeWidth={4} /><rect x={1980} y={1100} width={30} height={160} fill="#8a5a2b" stroke={INK} strokeWidth={4} />
    {Array.from({length: 12}, (_, i) => { const x = 330 + i * 140; if (x > 980 && x < 1560) return null; return <g key={i} transform={`translate(${x},928)`}><ellipse rx={46} ry={13} fill="#fff" stroke={INK} strokeWidth={3} /><g transform="translate(26,-34)"><path d="M-14,0 L-10,-40 H10 L14,0 Z" fill="#ffe066" opacity={0.85} stroke={INK} strokeWidth={2} /><circle cx={4} cy={-30} r={6} fill="#fff176" stroke={INK} strokeWidth={1.5} /></g></g>; })}
    {/* apple pies (center) */}
    <g transform="translate(1290,915)">{[-80, 80].map((x) => <g key={x} transform={`translate(${x},0)`}><ellipse rx={90} ry={24} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M-74,-4 Q0,-50 74,-4 Z" fill="#e9a35d" stroke={INK} strokeWidth={4} />{[-40, -14, 14, 40].map((dx) => <path key={dx} d={`M${dx},-28 l10,22`} stroke="#c8742c" strokeWidth={5} />)}{steam > 0 && <path d={`M0,-50 q-10,-20 0,-40 q10,-20 0,-40`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.3 + 0.3 * Math.sin(f * 0.09 + x)} />}</g>)}</g>
    <g transform="translate(1560,930)"><FireworksCrate f={f} bloom={bloom} /></g>
    {/* hot dogs */}
    <g transform="translate(720,915)"><rect x={-150} y={-24} width={300} height={40} rx={12} fill="#c9b79a" stroke={INK} strokeWidth={5} />{Array.from({length: 6}, (_, i) => <g key={i} transform={`translate(${-120 + i * 48},-24) rotate(-8)`}><rect x={-20} y={-14} width={40} height={24} rx={12} fill="#f4c27a" stroke={INK} strokeWidth={3} /><rect x={-24} y={-12} width={48} height={12} rx={6} fill="#c0392b" stroke={INK} strokeWidth={2} /><path d="M-18,-8 q6,-6 12,0 t12,0 t12,0" stroke="#ffd166" strokeWidth={3} fill="none" /></g>)}</g>
    {/* watermelon */}
    <g transform="translate(1760,915)"><ellipse rx={110} ry={26} fill="#fff" stroke={INK} strokeWidth={5} />{[-60, 0, 60].map((x) => <g key={x} transform={`translate(${x},-10)`}><path d="M-34,0 A34,34 0 0 1 34,0 Z" fill="#ff4d6d" stroke={INK} strokeWidth={3} /><path d="M-34,0 A34,34 0 0 1 34,0" fill="none" stroke="#2f8f3a" strokeWidth={6} />{[-12, 0, 12].map((d) => <ellipse key={d} cx={d} cy={-14} rx={2.5} ry={4} fill={INK} />)}</g>)}</g>
    {/* burgers */}
    <g transform="translate(430,918)"><ellipse rx={70} ry={16} fill="#fff" stroke={INK} strokeWidth={4} />{[-30, 30].map((x) => <g key={x} transform={`translate(${x},-6)`}><path d="M-26,0 Q-26,-30 0,-32 Q26,-30 26,0 Z" fill="#e9a35d" stroke={INK} strokeWidth={3} /><rect x={-27} y={-2} width={54} height={10} rx={4} fill="#5a2e16" /><rect x={-28} y={-6} width={56} height={5} rx={2} fill="#7cb342" /></g>)}</g>
    {[420, 760, 1420, 1760].map((x, i) => <g key={i} transform={`translate(${x},1200)`}><rect x={-60} y={-130} width={120} height={180} rx={14} fill="#fffdf6" stroke={INK} strokeWidth={5} /><rect x={-42} y={-110} width={84} height={120} rx={8} fill={['#c1121f', '#1d3557'][i % 2]} stroke={INK} strokeWidth={3} /><Star x={0} y={-50} r={22} c="#fff" sw={3} /></g>)}
  </svg>;
};
// ---------------------------------------------------------------- call backgrounds
const PW = 880, PH = 600;
const Cal: React.FC<{x: number; y: number; top: string; big: string; col: string}> = ({x, y, top, big, col}) => <g transform={`translate(${x},${y})`}><rect x={-90} y={-60} width={180} height={120} rx={10} fill="#fffdf6" stroke={INK} strokeWidth={5} /><rect x={-90} y={-60} width={180} height={34} fill={col} /><text y={-35} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#fff">{top}</text><text y={40} textAnchor="middle" fontFamily="Lilita" fontSize={50} fill={INK}>{big}</text></g>;
export const CallBG: React.FC<{c: string; f: number}> = ({c, f}) => {
  switch (c) {
    case 'UK': return <g><rect width={PW} height={PH} fill="#5b6f80" />{Array.from({length: 18}, (_, i) => <rect key={i} x={i * 50} width={22} height={PH} fill="#66798a" />)}
      <g transform="translate(560,60)"><rect width={260} height={260} fill="#7d8ea0" stroke={INK} strokeWidth={6} /><Rain f={f} n={40} w={260} h={260} sp={14} wind={-3} op={0.7} /><line x1={130} y1={0} x2={130} y2={260} stroke={INK} strokeWidth={5} /><line x1={0} y1={130} x2={260} y2={130} stroke={INK} strokeWidth={5} /></g>
      <rect y={440} width={PW} height={160} fill="#6b4a2a" /><g transform="translate(660,430)"><path d="M-50,0 Q-60,-70 0,-74 Q60,-70 50,0 Z" fill="#f4f1ea" stroke={INK} strokeWidth={5} /><path d="M50,-50 q36,0 30,30 q-6,20 -30,14" fill="none" stroke={INK} strokeWidth={6} /></g>
      <g transform="translate(150,160) rotate(-4)"><rect x={-100} y={-70} width={200} height={140} fill="#f6ecd2" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-80} y1={-40 + i * 22} x2={80 - (i % 2) * 30} y2={-40 + i * 22} stroke="#b5a58a" strokeWidth={4} />)}<text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={20} fill="#c1121f">THE LIST (27)</text></g></g>;
    case 'CA': return <g><rect width={PW} height={PH} fill="#b5523b" />{Array.from({length: 9}, (_, i) => <rect key={i} y={i * 70} width={PW} height={6} fill="#9a4230" />)}
      <rect y={440} width={PW} height={160} fill="#6b4423" /><g transform="translate(660,440)"><rect x={-100} y={-90} width={200} height={90} rx={10} fill="#fff" stroke={INK} strokeWidth={5} /><rect x={-100} y={-90} width={60} height={90} fill="#d52b1e" /><rect x={40} y={-90} width={60} height={90} fill="#d52b1e" /><text y={-30} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#d52b1e">🍁</text><path d="M-40,-60 L-40,-110 M0,-60 V-116 M40,-60 V-110" stroke={INK} strokeWidth={4} /></g>
      <Cal x={170} y={170} top="JULY" big="1" col="#d52b1e" /></g>;
    case 'MX': return <g><rect width={PW} height={PH} fill="#f4a261" />{[0, 1].map((r) => <g key={r}><path d={`M0,${40 + r * 70} Q440,${100 + r * 70} 880,${40 + r * 70}`} stroke="#333" strokeWidth={2} fill="none" />{Array.from({length: 14}, (_, i) => { const x = 30 + i * 62; const y = 40 + r * 70 + Math.sin((x / 880) * Math.PI) * 60; return <path key={i} d={`M${x - 24},${y} h48 v40 l-8,-8 l-8,8 l-8,-8 l-8,8 l-8,-8 l-8,8 Z`} fill={['#e63946', '#2a9d8f', '#ffd166', '#c77dff'][i % 4]} />; })}</g>)}
      <rect y={430} width={PW} height={170} fill="#8a4b2a" /><Cal x={680} y={330} top="SEPTEMBER" big="16" col="#006847" /></g>;
    case 'DE': return <g><rect width={PW} height={PH} fill="#9fc6e8" />{Array.from({length: 7}, (_, i) => <rect key={i} x={420 + i * 64} y={120 + (i % 3) * 40} width={54} height={400} fill={['#7d8ea0', '#5b6f80', '#8a9aa8'][i % 3]} stroke={INK} strokeWidth={3} />)}
      <rect y={460} width={PW} height={140} fill="#6b6b6b" /><g transform="translate(220,380)"><rect x={-140} y={-60} width={280} height={140} rx={10} fill="#c1121f" stroke={INK} strokeWidth={5} /><rect x={-150} y={-90} width={300} height={36} rx={6} fill="#fff" stroke={INK} strokeWidth={4} /><text y={-64} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#c1121f">FRANKFURTER</text>{[-80, -20, 40, 100].map((x) => <rect key={x} x={x - 22} y={-20} width={44} height={16} rx={8} fill="#c0392b" stroke={INK} strokeWidth={2} />)}</g></g>;
    case 'CN': return <g><rect width={PW} height={PH} fill="#3a0d14" /><g><circle cx={0} cy={0} r={0} /></g>{Array.from({length: 6}, (_, i) => <g key={i} transform={`translate(${80 + i * 150},${110 + Math.sin(f * 0.05 + i) * 8})`}><line x1={0} y1={-110} x2={0} y2={-40} stroke="#333" strokeWidth={3} /><ellipse rx={40} ry={50} fill="#e63946" stroke={INK} strokeWidth={4} /><rect x={-18} y={46} width={36} height={14} fill="#ffd166" /></g>)}
      <svg width={PW} height={PH}><Fireworks f={f} w={PW} h={PH} n={4} seed={3} /></svg><rect y={470} width={PW} height={130} fill="#5a1e1e" /></g>;
    case 'JP': return <g><rect width={PW} height={PH} fill="#ffe3d3" /><circle cx={700} cy={140} r={70} fill="#ffb703" /><rect y={380} width={PW} height={220} fill="#c9a66b" /><g transform="translate(620,420)"><rect x={-150} y={-20} width={300} height={40} rx={8} fill="#8a5a2b" stroke={INK} strokeWidth={4} /><ellipse cx={-70} cy={-30} rx={50} ry={16} fill="#fff" stroke={INK} strokeWidth={3} /><ellipse cx={60} cy={-34} rx={40} ry={22} fill="#c1121f" stroke={INK} strokeWidth={3} /></g>
      <g transform="translate(200,170)"><rect x={-110} y={-60} width={220} height={120} rx={12} fill="#fff" stroke={INK} strokeWidth={4} /><text y={-8} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#bc002d">JULY 5</text><text y={36} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill={INK}>7:00 AM ☀</text></g></g>;
    case 'PH': return <g><rect width={PW} height={PH} fill="#9be3ff" /><circle cx={720} cy={110} r={64} fill="#ffd166" /><rect y={300} width={PW} height={100} fill="#00b4d8" /><rect y={390} width={PW} height={210} fill="#ffe8a3" />
      <Cal x={210} y={170} top="JUNE" big="12" col="#0038a8" /><g transform="translate(420,170)"><text fontFamily="Lilita" fontSize={50} fill={INK}>←</text></g><g transform="translate(600,170)" opacity={0.6}><Cal x={0} y={0} top="JULY · 1946" big="4" col="#ce1126" /></g></g>;
  }
  return <rect width={PW} height={PH} fill="#334" />;
};
