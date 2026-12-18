// Alaska: exterior lodge, plane trek through the blizzard, porch arrival, fact-card art
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, Flag, INK} from './Chars';
import {W, H, clamp, eOut, eIO, back, lerp, hash, ACC, LINES, lineAt, amp, optAt, Char, Bubble, Narration, Snow, HOST, GUEST} from './Core';
import {Star, AKShape, AKFlag, Aurora} from './Theme';
import GEO from './usgeo.json';
const G: any = GEO;
export const PAL = {dark: '#1d3557', gold: '#ffd166', msgsBg: 'radial-gradient(ellipse at 40% 50%, #1d3a6b, #070d1f)', cardBg: 'linear-gradient(180deg,#14305a,#060b1a)', qBg: 'radial-gradient(ellipse at 50% 40%, #1d4e89, #050a18)'};
const INK2 = '#3b2f24';
export const Particles: React.FC<{f: number; n: number}> = ({f, n}) => <Snow f={f} n={n * 2} w={W} h={H} sp={1.2} wind={0.4} size={1.3} op={0.85} />;
const Big: React.FC<{x: number; y: number; k: number; t0: number; children: any; size?: number; color?: string; rot?: number}> = ({x, y, k, t0, children, size = 90, color = '#c1121f', rot = -4}) => <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back((k - t0) / 16)}) rotate(${rot}deg)`, fontFamily: 'Lilita', fontSize: size, color, WebkitTextStroke: `4px ${INK2}`, textShadow: `0 8px 0 ${INK2}`, whiteSpace: 'nowrap', textAlign: 'center', lineHeight: 1.05}}>{children}</div>;
const Peek: React.FC<{c: string; f: number; k: number; x?: number; e?: Expr; r?: number}> = ({c, f, k, x = 1660, e = 'happy', r = 110}) => <div style={{position: 'absolute', left: x - r * 2.2, bottom: 40 + (1 - eOut((k - 20) / 20)) * -240, width: r * 4.4, height: r * 4.4}}>
  <Ball c={c} r={r} e={e} t={k + 999} look={x > 960 ? -1 : 1} lookY={-0.5} rot={-8 + Math.sin(k * 0.08) * 5} acc={ACC[c] || []} blinkSeed={2} sy={1 + amp(c, k) * 0.08} />
</div>;
const Counter: React.FC<{x: number; y: number; v: string; label: string; w?: number}> = ({x, y, v, label, w = 340}) => <g transform={`translate(${x},${y})`}><rect x={-w / 2} y={-70} width={w} height={140} rx={18} fill="#2b2118" stroke={INK2} strokeWidth={6} /><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={72} fill="#ffd166">{v}</text><text y={56} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={22} fill="#cdbb93">{label}</text></g>;
const Cal: React.FC<{x: number; y: number; top: string; big: string; small?: string; col?: string; s?: number}> = ({x, y, top, big, small, col = '#1d4e89', s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-130} y={-120} width={260} height={240} rx={16} fill="#fffaf0" stroke={INK2} strokeWidth={8} /><rect x={-130} y={-120} width={260} height={66} fill={col} stroke={INK2} strokeWidth={8} /><text y={-74} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#fff">{top}</text><text y={50} textAnchor="middle" fontFamily="Lilita" fontSize={100} fill={INK2}>{big}</text>{small && <text y={100} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill={col}>{small}</text>}</g>;
const USMini: React.FC<{hl: string[]; col?: string; k: number; s?: number; x?: number; y?: number}> = ({hl, col = '#1d4e89', k, s = 0.62, x = 120, y = 60}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  {Object.entries(G.states).map(([c, v]: any) => { const on = hl.includes(c); const u = on ? eOut((k - 14) / 16) : 0; return <path key={c} d={v.d} fill={on ? col : '#d8ccb0'} fillOpacity={on ? 0.35 + 0.65 * u : 1} stroke={INK2} strokeWidth={on ? 3 : 1.6} />; })}
</g>;
const Bear: React.FC<{f: number}> = ({f}) => { const st = Math.sin(f * 0.2) * 6; return <g><ellipse cx={0} cy={-90} rx={150} ry={95} fill="#7a4a2a" stroke={INK2} strokeWidth={7} /><circle cx={130} cy={-140} r={62} fill="#7a4a2a" stroke={INK2} strokeWidth={7} /><circle cx={106} cy={-196} r={20} fill="#7a4a2a" stroke={INK2} strokeWidth={5} /><circle cx={154} cy={-194} r={20} fill="#7a4a2a" stroke={INK2} strokeWidth={5} /><ellipse cx={172} cy={-126} rx={24} ry={18} fill="#c49a6c" stroke={INK2} strokeWidth={4} /><circle cx={184} cy={-132} r={7} fill={INK2} /><circle cx={140} cy={-156} r={7} fill={INK2} />{[-100, -40, 40, 100].map((x, i) => <rect key={x} x={x - 22} y={-30 + (i % 2 ? st : -st)} width={44} height={60} rx={14} fill="#6b3f1d" stroke={INK2} strokeWidth={5} />)}<path d="M-60,-170 q60,-30 120,0" stroke="#5a3418" strokeWidth={10} fill="none" opacity={0.5} /></g>; };
const Plane: React.FC<{f: number; s?: number}> = ({f, s = 1}) => <g transform={`scale(${s})`}>
  <path d="M-260,0 Q-260,-60 -180,-60 L180,-60 Q280,-50 300,0 Q280,40 180,40 L-180,40 Q-260,40 -260,0 Z" fill="#f4f1ea" stroke={INK} strokeWidth={7} />
  <path d="M-40,-10 L-160,-170 L-90,-170 L60,-10 Z" fill="#c1121f" stroke={INK} strokeWidth={6} /><path d="M-40,20 L-130,140 L-70,140 L50,20 Z" fill="#c1121f" stroke={INK} strokeWidth={6} />
  <path d="M-240,-30 L-300,-140 L-250,-140 L-190,-40 Z" fill="#c1121f" stroke={INK} strokeWidth={6} />
  {Array.from({length: 6}, (_, i) => <circle key={i} cx={-140 + i * 50} cy={-22} r={12} fill="#9fd3ff" stroke={INK} strokeWidth={3} />)}
  <path d="M190,-54 Q260,-50 280,-12 L200,-12 Z" fill="#9fd3ff" stroke={INK} strokeWidth={4} />
  <circle cx={0} cy={6} r={22} fill="#c1121f" opacity={0.0} />
  <g transform="translate(-80,10)"><circle r={18} fill="#fff" stroke="#c1121f" strokeWidth={6} /><circle r={8} fill="#c1121f" /></g>
  <g transform={`translate(320,0) rotate(${f * 40})`}>{[0, 120, 240].map((a) => <ellipse key={a} rx={8} ry={60} fill="#555" opacity={0.6} transform={`rotate(${a})`} />)}</g>
</g>;
export const CutArt: React.FC<{img: string; f: number; k: number; d: number}> = ({img, f, k, d}) => {
  const svg = (ch: any) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{ch}</svg>;
  const ramp = (a: number, b: number, t0 = 20, frac = 0.6) => lerp(a, b, eIO(clamp((k - t0) / (d * frac))));
  switch (img) {
    case 'purchase': return <>{svg(<g><USMini hl={['AK']} col="#1d4e89" k={k} s={0.66} x={40} y={180} />
      <g transform="translate(1340,330) rotate(-3)"><rect x={-300} y={-120} width={600} height={240} rx={14} fill="#e8f4e0" stroke={INK2} strokeWidth={7} /><text x={-270} y={-70} fontFamily="Lilita" fontSize={30} fill="#2a6f5a">PAY TO THE ORDER OF ...</text><text y={20} textAnchor="middle" fontFamily="Lilita" fontSize={84} fill={INK2}>${(ramp(0, 7.2, 20, 0.5)).toFixed(1)}M</text><text x={-270} y={90} fontFamily="Fredoka" fontWeight={700} fontSize={26} fill="#2a6f5a">MARCH 30, 1867 · U.S. TREASURY</text></g>
      <g transform="translate(1340,620)"><rect x={-200} y={-60} width={400} height={120} rx={16} fill="#1d4e89" stroke={INK2} strokeWidth={6} /><text y={22} textAnchor="middle" fontFamily="Lilita" fontSize={58} fill="#fff">≈ 2¢ / ACRE</text></g></g>)}<Big x={700} y={900} k={k} t0={50} size={70} color="#ffd166" rot={-2}>"SEWARD'S FOLLY"</Big><Peek c="AK" f={f} k={k} x={1740} e="proud" r={95} /></>;
    case 'bigger': { const C = G.cmp; const sc = 0.8; return <>{svg(<g><g transform={`translate(${880 - C.akw * sc / 2},200) scale(${sc})`}><path d={C.ak} fill="#7fb3d5" stroke={INK2} strokeWidth={4 / sc} /><g transform="translate(300,40)" opacity={clamp((k - 25) / 12)}><path d={C.tx} fill="#bf0a30" fillOpacity={0.8} stroke={INK2} strokeWidth={4 / sc} /></g></g></g>)}
      <Big x={1560} y={300} k={k} t0={10} size={70} color="#7fb3d5">ALASKA ≈665,000 mi²</Big><Big x={1560} y={430} k={k} t0={35} size={54} color="#ff6b6b" rot={2}>TEXAS + CALIFORNIA</Big><Big x={1560} y={520} k={k} t0={50} size={54} color="#ff6b6b" rot={2}>+ MONTANA = 579,000</Big><Big x={1560} y={680} k={k} t0={80} size={100} color="#ffd166">#1 BIGGEST</Big></>; }
    case 'border': return <>{svg(<g><g transform="translate(60,160)"><AKShape w={680} fill="#7fb3d5" sw={6} /></g>
      <g transform="translate(700,420)" opacity={clamp((k - 25) / 12)}><path d="M0,0 h120 v-30 l60,50 l-60,50 v-30 h-120 Z" fill="#d52b1e" stroke={INK2} strokeWidth={5} /><text x={60} y={110} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#d52b1e">CANADA</text></g>
      <Counter x={1400} y={330} v={`${Math.round(ramp(0, 1538)).toLocaleString('en-US')} mi`} label="LAND BORDER WITH CANADA" w={500} /><g transform="translate(1400,580)"><rect x={-260} y={-60} width={520} height={120} rx={16} fill="#1d4e89" stroke={INK2} strokeWidth={6} /><text y={20} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill="#fff">0 U.S. NEIGHBORS</text></g></g>)}<Peek c="CA" f={f} k={k} x={1760} e="happy" r={85} /></>;
    case 'cold': { const t = Math.round(ramp(20, -80, 15, 0.5)); const lvl = clamp((t + 80) / 100); return <>{svg(<g><g transform="translate(620,560)"><rect x={-60} y={-420} width={120} height={520} rx={60} fill="#fff" stroke={INK2} strokeWidth={8} /><rect x={-26} y={-380 + (1 - lvl) * 380 * 0.0} width={52} height={20 + lvl * 380} fill="#3b82f6" transform={`translate(0,${(1 - lvl) * 380})`} /><circle cy={140} r={90} fill="#3b82f6" stroke={INK2} strokeWidth={8} />{Array.from({length: 11}, (_, i) => <line key={i} x1={36} y1={-370 + i * 36} x2={56} y2={-370 + i * 36} stroke={INK2} strokeWidth={5} />)}</g>
      <Counter x={1300} y={360} v={`${t}°F`} label="PROSPECT CREEK, ALASKA" w={460} /></g>)}<Big x={1300} y={620} k={k} t0={40} size={70} color="#9be1ff" rot={2}>USA RECORD · 1971</Big><Peek c="BR" f={f} k={k} x={1740} e="scared" r={90} /></>; }
    case 'polarnight': { const days = Math.round(ramp(0, 65)); return <>{svg(<g><rect width={W} height={H} fill="#0b1a3a" opacity={0.9} />{Array.from({length: 60}, (_, i) => <circle key={i} cx={hash(i) * W} cy={hash(i * 3) * 600} r={2.5} fill="#fff" opacity={0.6} />)}<Aurora f={f} w={W} h={H} y0={0.12} op={0.8} /><path d="M0,700 Q960,620 1920,700 V1080 H0 Z" fill="#e8f4fb" /><circle cx={960} cy={790} r={90} fill="#ffb347" opacity={0.85} /><path d="M0,720 Q960,650 1920,720 V1080 H0 Z" fill="#dfeaf5" />
      <Counter x={960} y={380} v={`${days} DAYS`} label="WITHOUT SUNRISE · UTQIAĠVIK" w={560} /></g>)}<Big x={960} y={170} k={k} t0={10} size={90} color="#ffd166" rot={0}>NO SUN 🌑</Big><Peek c="AU" f={f} k={k} x={1740} e="shock" r={85} /></>; }
    case 'denali': { const ft = Math.round(ramp(0, 20310, 10, 0.6)); return <>{svg(<g><path d="M200,900 L700,320 L860,420 L980,160 L1160,420 L1300,330 L1700,900 Z" fill="#8aa4c8" stroke={INK2} strokeWidth={8} strokeLinejoin="round" /><path d="M900,250 L980,160 L1060,260 L1020,240 L985,290 L950,240 Z M650,380 L700,320 L750,380 Z" fill="#fff" stroke={INK2} strokeWidth={4} />
      <line x1={980} y1={900} x2={980} y2={lerp(900, 170, eIO(clamp((k - 10) / (d * 0.6))))} stroke="#ffd166" strokeWidth={10} strokeDasharray="20 14" /><Counter x={1520} y={300} v={`${ft.toLocaleString('en-US')} ft`} label="DENALI · NORTH AMERICA #1" w={480} /></g>)}<Big x={400} y={180} k={k} t0={30} size={80} color="#ffd166">≈ 6,190 m</Big></>; }
    case 'glaciers': return <>{svg(<g>{[['100,000', 'GLACIERS', '#7fb3d5'], ['130+', 'VOLCANOES', '#e85d04'], ['3,000,000', 'LAKES', '#2ec4b6']].map(([v, l, c], i) => { const uu = eOut((k - 10 - i * 25) / 16); return <g key={i} opacity={uu} transform={`translate(${380 + i * 580},${480 + (1 - uu) * 100})`}><rect x={-250} y={-200} width={500} height={400} rx={30} fill="#fffaf0" stroke={INK2} strokeWidth={7} />
      {i === 0 && <path d="M-160,60 L-60,-120 L20,-20 L100,-140 L180,60 Z" fill="#bfe3f7" stroke={INK2} strokeWidth={6} />}{i === 1 && <g><path d="M-170,70 L-40,-110 L40,-110 L170,70 Z" fill="#6d597a" stroke={INK2} strokeWidth={6} /><path d="M-40,-110 Q0,-170 40,-110" fill="#e85d04" />{[0, 1, 2].map((j) => <circle key={j} cx={Math.sin(f * 0.05 + j) * 20} cy={-150 - ((f + j * 30) % 90)} r={18 + j * 6} fill="#9aa3ad" opacity={0.6} />)}</g>}{i === 2 && <g>{Array.from({length: 9}, (_, j) => <ellipse key={j} cx={-140 + (j % 3) * 140} cy={-100 + Math.floor(j / 3) * 70} rx={50} ry={22} fill="#2ec4b6" stroke={INK2} strokeWidth={4} />)}</g>}
      <text y={130} textAnchor="middle" fontFamily="Lilita" fontSize={70} fill={c}>{v}</text><text y={180} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={INK2}>{l}</text></g>; })}</g>)}</>;
    case 'bears': return <>{svg(<g><g transform="translate(560,760)"><Bear f={f} /></g>
      <g transform="translate(1100,300)"><rect width={600} height={70} rx={14} fill="#e9dcc3" stroke={INK2} strokeWidth={5} /><rect width={600 * ramp(0, 0.98, 20, 0.5)} height={70} rx={14} fill="#7a4a2a" /><text x={300} y={50} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#fff">{Math.round(ramp(0, 98, 20, 0.5))}% IN ALASKA</text></g>
      <text x={1400} y={460} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>OF ALL U.S. BROWN BEARS</text></g>)}<Big x={1400} y={620} k={k} t0={40} size={86} color="#ffd166">≈ 30,000 🐻</Big><Peek c="NO" f={f} k={k} x={1760} e="shock" r={80} /></>;
    case 'coast': return <>{svg(<g><g transform="translate(120,200)"><AKShape w={720} fill="#7fb3d5" sw={6} /><g transform="scale(0.72)"><path d={G.ak[0]} fill="none" stroke="#ffd166" strokeWidth={14} strokeDasharray={`${ramp(0, 9000, 10, 0.7)} 20000`} /></g></g>
      <g transform="translate(1050,330)"><rect width={700} height={80} rx={14} fill="#1d4e89" stroke={INK2} strokeWidth={5} /><text x={20} y={56} fontFamily="Lilita" fontSize={44} fill="#fff">ALASKA · 33,904 mi</text></g>
      <g transform="translate(1050,460)"><rect width={700 * 0.9} height={80} rx={14} fill="#9aa3ad" stroke={INK2} strokeWidth={5} /><text x={20} y={56} fontFamily="Lilita" fontSize={40} fill="#fff">ALL OTHER STATES</text></g></g>)}<Big x={1400} y={720} k={k} t0={50} size={80} color="#ffd166">MORE THAN ALL</Big></>;
    case 'twins': return <>{svg(<g><Cal x={600} y={420} top="JANUARY 3" big="#49" small="1959" col="#1d4e89" /><Cal x={1320} y={420} top="AUGUST 21" big="#50" small="1959" col="#e85d04" /><text x={960} y={440} textAnchor="middle" fontFamily="Lilita" fontSize={90} fill={INK2}>+</text></g>)}<Peek c="AK" f={f} k={k} x={300} e="happy" r={95} /><Peek c="HI" f={f} k={k} x={1640} e="laugh" r={95} /><Big x={960} y={140} k={k} t0={10} size={90} color="#ffd166" rot={0}>THE 1959 TWINS</Big></>;
    case 'iditarod': { const u = ramp(0, 1, 10, 0.8); return <>{svg(<g><g transform="translate(200,160) scale(0.9)"><AKShape w={800} fill="#e8f4fb" sw={6} /></g>
      {(() => { const P = (p: number[]) => [200 + p[0] * 0.72, 160 + p[1] * 0.72]; const A = P(G.akpts.anchorage), N = P(G.akpts.nome); const C = [(A[0] + N[0]) / 2 + 20, Math.max(A[1], N[1]) + 40];
        return <g><path d={`M${A[0]},${A[1]} Q${C[0]},${C[1]} ${N[0]},${N[1]}`} fill="none" stroke="#c1121f" strokeWidth={10} strokeDasharray={`${u * 520} 2000`} strokeLinecap="round" />
        <circle cx={A[0]} cy={A[1]} r={14} fill="#1d4e89" /><text x={A[0] + 20} y={A[1] + 44} fontFamily="Lilita" fontSize={34} fill={INK2}>ANCHORAGE</text><circle cx={N[0]} cy={N[1]} r={14} fill="#c1121f" opacity={u > 0.95 ? 1 : 0.4} /><text x={N[0] - 60} y={N[1] - 24} fontFamily="Lilita" fontSize={34} fill={INK2}>NOME</text></g>; })()}
      <Counter x={1400} y={330} v={`${Math.round(u * 1000)} mi`} label="ANCHORAGE → NOME" w={460} />
      <g transform={`translate(${1100 + ((k * 3) % 300)},700)`}>{Array.from({length: 4}, (_, i) => <g key={i} transform={`translate(${i * 70},${Math.abs(Math.sin(f * 0.3 + i)) * -8})`}><ellipse rx={28} ry={14} fill="#9aa3ad" stroke={INK2} strokeWidth={3} /><circle cx={26} cy={-12} r={11} fill="#9aa3ad" stroke={INK2} strokeWidth={3} /></g>)}<g transform="translate(-90,0)"><rect x={-40} y={-30} width={70} height={30} fill="#c8873e" stroke={INK2} strokeWidth={3} /></g></g></g>)}</>; }
    case 'midnightsun': { const a = f * 0.03; return <>{svg(<g><rect width={W} height={H} fill="#ffe8b0" opacity={0.6} /><path d="M0,720 Q960,660 1920,720 V1080 H0 Z" fill="#8fbf6a" stroke={INK2} strokeWidth={5} /><ellipse cx={960} cy={560} rx={620} ry={150} fill="none" stroke="#e9b949" strokeWidth={6} strokeDasharray="20 16" /><circle cx={960 + Math.cos(a) * 620} cy={560 + Math.sin(a) * 150} r={70} fill="#ffd166" stroke={INK2} strokeWidth={6} />
      <Counter x={960} y={300} v={`${Math.round(ramp(0, 80))} DAYS`} label="SUN NEVER SETS · MAY → AUG" w={560} /></g>)}<Big x={960} y={120} k={k} t0={10} size={86} color="#e85d04" rot={0}>MIDNIGHT SUN ☀</Big></>; }
    case 'aurora': return <>{svg(<g><rect width={W} height={H} fill="#06102a" />{Array.from({length: 80}, (_, i) => <circle key={i} cx={hash(i) * W} cy={hash(i * 3) * 700} r={2.5} fill="#fff" opacity={0.6} />)}<Aurora f={f} w={W} h={H} y0={0.15} /><ellipse cx={960} cy={420} rx={700} ry={200} fill="none" stroke="#3ddc84" strokeWidth={8} strokeDasharray="24 18" opacity={0.8} /><path d="M0,820 L300,700 L560,780 L860,660 L1200,790 L1500,690 L1920,800 V1080 H0 Z" fill="#1d2f5a" stroke={INK2} strokeWidth={5} /><circle cx={980} cy={800} r={16} fill="#ffd166" /><text x={1000} y={780} fontFamily="Lilita" fontSize={40} fill="#ffd166">FAIRBANKS</text></g>)}<Big x={960} y={140} k={k} t0={10} size={86} color="#7ef0b0" rot={0}>AUG → APRIL</Big></>;
    case 'northpole': return <>{svg(<g><rect width={W} height={H} fill="#0b1a3a" opacity={0.85} /><Aurora f={f} w={W} h={H} y0={0.1} op={0.7} /><path d="M0,760 Q960,700 1920,760 V1080 H0 Z" fill="#eef4fb" />
      {[300, 620, 1300, 1620].map((x, i) => <g key={x} transform={`translate(${x},780)`}><rect x={-14} y={-380} width={28} height={380} fill="#fff" stroke={INK2} strokeWidth={4} />{Array.from({length: 8}, (_, j) => <rect key={j} x={-14} y={-370 + j * 46} width={28} height={20} fill="#c1121f" transform={`skewY(-20)`} />)}<path d="M-14,-380 Q-14,-440 40,-440 Q90,-440 90,-390" stroke="#c1121f" strokeWidth={26} fill="none" /><path d="M-14,-380 Q-14,-440 40,-440 Q90,-440 90,-390" stroke="#fff" strokeWidth={26} fill="none" strokeDasharray="20 20" /><circle cx={90} cy={-380} r={22} fill="#ffe27a" opacity={0.9} /></g>)}
      <g transform="translate(960,620)"><rect x={-180} y={-150} width={360} height={150} fill="#c1121f" stroke={INK2} strokeWidth={6} /><path d="M-210,-140 L0,-250 L210,-140 Z" fill="#fff" stroke={INK2} strokeWidth={6} /><text y={-60} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#fff">NORTH POLE, AK</text></g>
      {Array.from({length: 6}, (_, i) => { const ph = ((k * 2 + i * 60) % 360) / 360; return <g key={i} transform={`translate(${200 + ph * 760},${300 + Math.sin(ph * 6 + i) * 60}) rotate(${-10 + i * 5})`} opacity={Math.sin(ph * Math.PI)}><rect x={-40} y={-26} width={80} height={52} fill="#fffaf0" stroke={INK2} strokeWidth={3} /><path d="M-40,-26 L0,4 L40,-26" fill="none" stroke={INK2} strokeWidth={3} /></g>; })}</g>)}<Big x={1400} y={200} k={k} t0={20} size={80} color="#ffd166">LETTERS TO SANTA ✉</Big><Peek c="FI" f={f} k={k} x={1760} e="shock" r={85} /></>;
    case 'colors': return <>{svg(<g><rect width={W} height={H} fill="#06102a" />{Array.from({length: 80}, (_, i) => <circle key={i} cx={hash(i) * W} cy={hash(i * 3) * 700} r={2.5} fill="#fff" opacity={0.6} />)}<Aurora f={f} w={W} h={H} y0={0.3} />
      <path d="M0,880 Q960,830 1920,880 V1080 H0 Z" fill="#1d2f5a" />
      <line x1={300} y1={880} x2={300} y2={180} stroke="#fff" strokeWidth={6} /><g fontFamily="Lilita" fontSize={36}><text x={330} y={440} fill="#3ddc84">GREEN · OXYGEN ≈ 60 mi</text><text x={330} y={220} fill="#ff6b6b">RED · OXYGEN, HIGHER</text><text x={330} y={680} fill="#c77dff">PURPLE · NITROGEN</text></g>
      {[220, 440, 680].map((y) => <line key={y} x1={290} y1={y - 12} x2={310} y2={y - 12} stroke="#fff" strokeWidth={6} />)}</g>)}<Peek c="JP" f={f} k={k} x={1700} e="happy" r={90} /></>;
    case 'charter': { const u = ramp(0, 1, 10, 0.7); const px = lerp(1600, 520, u), py = 520 - Math.sin(u * Math.PI) * 260; return <>{svg(<g><rect width={W} height={H} fill="#bfe3f7" opacity={0.5} /><path d="M1500,560 q120,-80 200,40 q-60,90 -170,40 Z" fill="#c9e4a7" stroke={INK2} strokeWidth={5} /><text x={1600} y={680} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>TOKYO</text>
      <g transform="translate(200,360)"><AKShape w={400} fill="#e8f4fb" sw={5} /></g><text x={420} y={700} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>FAIRBANKS</text>
      <path d="M1600,560 Q1060,260 520,520" fill="none" stroke="#c1121f" strokeWidth={8} strokeDasharray="18 14" /><g transform={`translate(${px},${py}) rotate(${-20 + u * 40}) scale(-0.35,0.35)`}><Plane f={f} /></g></g>)}<Big x={960} y={150} k={k} t0={10} size={80} color="#c1121f" rot={0}>AURORA CHARTERS ✈</Big><Peek c="JP" f={f} k={k} x={1700} e="happy" r={85} /></>; }
  }
  return null;
};
export const MapScene: React.FC<{s: any; f: number}> = () => null;
// ---------------------------------------------------------------- exterior: the lodge
const Lodge: React.FC<{flick: number}> = ({flick}) => <g>
  <rect x={-360} y={-280} width={720} height={280} fill="#c99a62" stroke={INK} strokeWidth={7} />{Array.from({length: 7}, (_, i) => <line key={i} x1={-360} y1={-240 + i * 40} x2={360} y2={-240 + i * 40} stroke="#7a5230" strokeWidth={5} />)}
  <path d="M-420,-270 L0,-480 L420,-270 Z" fill="#5a3a22" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M-420,-270 L0,-480 L420,-270 L380,-250 L0,-440 L-380,-250 Z" fill="#fff" stroke={INK} strokeWidth={4} />
  {[[-290, -230], [150, -230]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width={140} height={110} fill={flick ? '#3a3020' : '#ffd27a'} stroke={INK} strokeWidth={6} /><line x1={x + 70} y1={y} x2={x + 70} y2={y + 110} stroke={INK} strokeWidth={4} /></g>)}
  <rect x={-60} y={-200} width={120} height={200} fill="#7a4a22" stroke={INK} strokeWidth={6} />
  <rect x={160} y={-560} width={60} height={140} fill="#7d7d86" stroke={INK} strokeWidth={5} />
</g>;
export const Ext: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, storm = s.p.tod === 'storm' ? 1 : 0;
  const z = 1 + 0.1 * eIO(k / Math.max(1, d));
  const flick = storm && (Math.floor(k / 7) % 9 === 3) ? 1 : 0;
  return <AbsoluteFill style={{overflow: 'hidden', background: storm ? '#0e1430' : '#9ec9ef'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 62%'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="exsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={storm ? '#0e1430' : '#7fb3e0'} /><stop offset="1" stopColor={storm ? '#2a3354' : '#f7d2a6'} /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#exsky)" />
        {!storm && <circle cx={1540} cy={260} r={90} fill="#fff1c1" opacity={0.9} />}
        <path d="M0,640 L260,420 L420,520 L760,180 L960,420 L1160,300 L1420,500 L1640,360 L1920,560 V1080 H0 Z" fill={storm ? '#2a3354' : '#8aa4c8'} stroke={INK} strokeWidth={5} />
        <path d="M690,260 L760,180 L830,270 L800,250 L760,300 L720,250 Z M1110,350 L1160,300 L1210,360 Z" fill="#fff" />
        <path d="M0,700 Q480,650 960,690 T1920,680 V1080 H0 Z" fill={storm ? '#9fb0c8' : '#eef4fb'} />
        <g transform="translate(980,860)"><Lodge flick={flick} /></g>
        {Array.from({length: 12}, (_, i) => <g key={i} transform={`translate(${60 + i * 170 + (i > 4 ? 200 : 0)},${860 + (i % 3) * 30}) scale(${1 + (i % 3) * 0.2})`}><path d="M0,-150 L38,-75 L22,-75 L52,-12 L-52,-12 L-22,-75 L-38,-75 Z" fill="#2f5d50" stroke={INK} strokeWidth={4} /><path d="M0,-150 L14,-122 L-14,-122 Z" fill="#fff" /></g>)}
        <g transform="translate(1600,880)"><line x1={0} y1={-300} x2={0} y2={0} stroke="#5a3a1e" strokeWidth={10} /><g transform={`translate(6,-296) skewY(${Math.sin(f * 0.08) * (3 + storm * 6)})`}><svg width={190} height={126} style={{overflow: 'visible'}}><AKFlag w={190} h={126} /><rect width={190} height={126} fill="none" stroke={INK} strokeWidth={4} /></svg></g></g>
        <path d="M0,960 Q480,920 960,950 T1920,940 V1080 H0 Z" fill="#fff" />
        <Snow f={f} n={storm ? 320 : 50} w={W} h={H} sp={storm ? 6 : 1} wind={storm ? -6 : 0.4} size={storm ? 1.5 : 1.1} />
      </svg>
    </div>
    {storm > 0 && <AbsoluteFill style={{background: `rgba(200,215,240,${0.18 + 0.1 * Math.sin(f * 0.1)})`}} />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 45%, rgba(0,8,25,.45) 100%)'}} />
    {s.p.title && <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', opacity: eOut(k / 16), transform: `translateY(${(1 - eOut(k / 22)) * -60}px)`}}>
      <div style={{padding: '14px 40px', borderRadius: 18, background: 'linear-gradient(180deg,#f4fbff,#dbeaf7)', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 52, color: '#1d4e89', boxShadow: `0 8px 0 ${INK}`}}>❄ {s.p.title} ❄</div>
    </div>}
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- the trek: Japan's little plane in the blizzard
export const Trek: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const tr = optAt(f, 'trek', s0, s1); const st = (tr.v as number) || 1; const tk = f - (tr.at > 0 ? tr.at : s0);
  const z = st === 1 ? lerp(1.0, 1.08, eIO(k / 400)) : lerp(1.2, 1.28, eIO(tk / 400));
  const gust = Math.max(0, Math.sin(f * 0.045)) ** 6;
  const px = 960, py = 520 + Math.sin(f * 0.06) * 18 + gust * 20, rot = Math.sin(f * 0.05) * 3 - gust * 5;
  const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1026'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${px}px ${py}px`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="stsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1026" /><stop offset="1" stopColor="#3b3a5a" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#stsky)" />
        {Array.from({length: 8}, (_, i) => { const x = ((i * 320 - f * (3 + (i % 3))) % 2400 + 2400) % 2400 - 240; return <g key={i} opacity={0.55}><ellipse cx={x} cy={180 + (i % 4) * 180} rx={260} ry={60} fill="#5a6488" /><ellipse cx={x + 120} cy={160 + (i % 4) * 180} rx={160} ry={50} fill="#6b7598" /></g>; })}
        {st === 3 && <g><path d="M0,1000 L400,760 L800,900 L1200,700 L1600,880 L1920,780 V1080 H0 Z" fill="#dfeaf5" /></g>}
      </svg>
      <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}><g transform={`translate(${px},${py}) rotate(${rot}) scale(1.3)`}><Plane f={f} /></g></svg>
      <Char a={{c: GUEST, x: px + 1.3 * (232 * Math.cos(rot * Math.PI / 180) + 34 * Math.sin(rot * Math.PI / 180)), y: py + 1.3 * (232 * Math.sin(rot * Math.PI / 180) - 34 * Math.cos(rot * Math.PI / 180)), r: 34, e: (lastL && lastL.spk === GUEST && f < lastL.end + 10 ? 'smug' : 'calm') as Expr, look: 1}} f={f} ex={{lively: 1, shadow: false}} />
    </div>
    <svg width={W} height={H} style={{position: 'absolute'}}><Snow f={f} n={300} w={W} h={H} sp={7} wind={-14 - gust * 8} size={1.4} /></svg>
    <AbsoluteFill style={{background: `rgba(200,210,255,${0.06 + gust * 0.12})`}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, rgba(0,0,15,.6) 100%)'}} />
    <div style={{position: 'absolute', left: 50, bottom: 50, padding: '12px 26px', borderRadius: 14, background: 'rgba(10,16,40,.85)', border: '3px solid #a0e7ff', fontFamily: 'Lilita', fontSize: 40, color: '#a0e7ff', letterSpacing: 2, opacity: clamp(1 - (k - 150) / 20), transform: `translateY(${(1 - eOut(k / 24)) * 60}px)`}}>MEANWHILE · ABOVE THE CLOUDS</div>
    <div style={{position: 'absolute', right: 40, top: 40, padding: '10px 22px', borderRadius: 14, background: 'rgba(255,248,232,.95)', border: `4px solid ${INK}`, fontFamily: 'Lilita', fontSize: 34, color: INK}}>❄ BLIZZARD · ✈ TOKYO → FAIRBANKS · {Math.round(lerp(6, 0, clamp(k / Math.max(1, s1 - s0))) * 10) / 10} h LEFT</div>
    {lastL && lastL.spk === GUEST && lastL.start >= s0 && <Bubble l={lastL} f={f} x={(px + 230 - 960) * z + 960} y={(py - 100 - py) * z + py} />}
    <Narration f={f} />
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- porch
export const Porch: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const op = eOut((k - 10) / 46);
  const lastL = lineAt(f);
  const gSpk = lastL && lastL.spk === GUEST && f < lastL.end + 10;
  const hL = lastL && lastL.spk === HOST && lastL.start >= s.start ? lastL : null;
  const eH: Expr = hL ? (hL.o.expr || 'shock') : k < 120 ? 'shock' : 'cry';
  const z = 1 + 0.04 * clamp(k / 700);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0e1630'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><radialGradient id="spill" cx="0.3" cy="0.6" r="0.6"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.75" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} fill="#06102a" />
        <rect x={0} y={0} width={900} height={880} fill="#c99a62" stroke={INK} strokeWidth={6} />
        {Array.from({length: 20}, (_, i) => <line key={i} x1={0} y1={40 + i * 44} x2={900} y2={40 + i * 44} stroke="#7a5230" strokeWidth={4} />)}
        <rect x={300} y={140} width={420} height={740} fill="#ffcf7a" stroke={INK} strokeWidth={8} />
        <g transform={`translate(300,140) scale(${1 - op * 0.85},1)`}><rect width={420} height={740} fill="#7a4a22" stroke={INK} strokeWidth={6} /></g>
        <path d="M0,880 H1920 V1080 H0 Z" fill="#eef4fb" />
        <ellipse cx={600} cy={950} rx={700 * op} ry={150 * op} fill="url(#spill)" />
        <svg x={1000} y={0} width={920} height={880}><rect width={920} height={880} fill="#06102a" /><Aurora f={f} w={920} h={880} y0={0.1} op={clamp((k - 30) / 60)} />{Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i) * 920} cy={hash(i * 3) * 500} r={2} fill="#fff" opacity={0.6} />)}<path d="M0,700 L200,560 L400,640 L640,520 L920,660 V880 H0 Z" fill="#2a3354" /></svg>
        <g transform="translate(1720,640) scale(0.32)"><Plane f={f} /></g>
        <Snow f={f} n={60} w={W} h={H} sp={1.2} wind={-1} size={1.1} />
      </svg>
      <Char a={{c: HOST, x: 520, y: 760, r: 128, e: eH, look: 1}} f={f} ex={{dy: (1 - op) * 30}} />
      <Char a={{c: GUEST, x: 1250, y: 770, r: 128, e: (gSpk ? 'happy' : 'calm') as Expr, look: -1}} f={f} ex={{acc: [...(ACC[GUEST] || []), 'snowcap'], rot: -4}} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><g transform={`translate(1110,${800 + Math.sin(f * 0.06) * 3}) rotate(-12)`}><rect x={-60} y={-40} width={120} height={80} rx={12} fill="#2b2b33" stroke={INK} strokeWidth={5} /><circle cx={10} cy={0} r={28} fill="#55606e" stroke={INK} strokeWidth={4} /><circle cx={10} cy={0} r={15} fill="#0b1a3a" /></g></svg>
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 60%, rgba(0,0,0,0) 40%, rgba(0,0,20,.5) 100%)'}} />
    {lastL && lastL.start >= s.start && (lastL.spk === GUEST || lastL.spk === HOST) && <Bubble l={lastL} f={f} x={((lastL.spk === GUEST ? 1250 : 520) - 960) * z + 960} y={((lastL.spk === GUEST ? 770 : 760) - 160 - 540) * z + 540} />}
  </AbsoluteFill>;
};
