// Texas statehood: exterior, pickup trek in the storm, porch arrival, fact-card art, expansion map
import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Ball, Expr, FlagDot, Flag, INK, STATES} from './Chars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, NAME, ACC, LINES, lineAt, amp, optAt, Char, Bubble, Narration, Rain, HOST, GUEST} from './Core';
import {Star, TexasShape, TXFlag, TXPATH, Longhorn} from './Theme';
import GEO from './usgeo.json';
const G: any = GEO;
export const PAL = {dark: '#7a1f1f', gold: '#ffd166', msgsBg: 'radial-gradient(ellipse at 40% 50%, #8f2a1c, #2a0d08)', cardBg: 'linear-gradient(180deg,#9a3a1c,#3a1206)', qBg: 'radial-gradient(ellipse at 50% 40%, #b3261e, #3a0d08)'};
const INK2 = '#3b2f24';
export const Particles: React.FC<{f: number; n: number}> = ({f, n}) => <g>{Array.from({length: n}, (_, i) => {
  const x = ((hash(i * 7) * (W + 200) + f * (0.4 + hash(i) * 0.8) + Math.sin(f * 0.02 + i) * 30) % (W + 200)) - 100;
  const y = ((hash(i * 11) * (H + 80) - f * (0.5 + hash(i * 3) * 0.9)) % (H + 80) + H + 80) % (H + 80) - 40;
  const r = 8 + hash(i * 5) * 14;
  return <g key={i} transform={`translate(${x},${y}) rotate(${f * (1 + hash(i) * 2) + i * 40})`} opacity={0.5 + 0.4 * Math.sin(f * 0.05 + i)}><Star x={0} y={0} r={r} c={['#ffd166', '#ffffff', '#ff8fa3'][i % 3]} sw={2} /></g>;
})}</g>;
const Big: React.FC<{x: number; y: number; k: number; t0: number; children: any; size?: number; color?: string; rot?: number}> = ({x, y, k, t0, children, size = 90, color = '#c1121f', rot = -4}) => <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back((k - t0) / 16)}) rotate(${rot}deg)`, fontFamily: 'Lilita', fontSize: size, color, WebkitTextStroke: `4px ${INK2}`, textShadow: `0 8px 0 ${INK2}`, whiteSpace: 'nowrap', textAlign: 'center', lineHeight: 1.05}}>{children}</div>;
const Peek: React.FC<{c: string; f: number; k: number; x?: number; e?: Expr; r?: number}> = ({c, f, k, x = 1660, e = 'happy', r = 110}) => <div style={{position: 'absolute', left: x - r * 2.2, bottom: 40 + (1 - eOut((k - 20) / 20)) * -240, width: r * 4.4, height: r * 4.4}}>
  <Ball c={c} r={r} e={e} t={k + 999} look={x > 960 ? -1 : 1} lookY={-0.5} rot={-8 + Math.sin(k * 0.08) * 5} acc={ACC[c] || []} blinkSeed={2} sy={1 + amp(c, k) * 0.08} />
</div>;
const Counter: React.FC<{x: number; y: number; v: string; label: string; w?: number}> = ({x, y, v, label, w = 340}) => <g transform={`translate(${x},${y})`}><rect x={-w / 2} y={-70} width={w} height={140} rx={18} fill="#2b2118" stroke={INK2} strokeWidth={6} /><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={72} fill="#ffd166">{v}</text><text y={56} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={22} fill="#cdbb93">{label}</text></g>;
const Cal: React.FC<{x: number; y: number; top: string; big: string; small?: string; col?: string; s?: number}> = ({x, y, top, big, small, col = '#bf0a30', s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-130} y={-120} width={260} height={240} rx={16} fill="#fffaf0" stroke={INK2} strokeWidth={8} /><rect x={-130} y={-120} width={260} height={66} fill={col} stroke={INK2} strokeWidth={8} /><text y={-74} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#fff">{top}</text><text y={50} textAnchor="middle" fontFamily="Lilita" fontSize={100} fill={INK2}>{big}</text>{small && <text y={100} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill={col}>{small}</text>}</g>;
const Wave: React.FC<{c: string; x: number; y: number; w: number; f: number; tx?: boolean}> = ({c, x, y, w, f}) => {
  const h = w * 0.66; const wav = (i: number) => Math.sin(f * 0.12 + i + x) * 6;
  const d = `M0,0 Q${w / 3},${wav(1)} ${(2 * w) / 3},${wav(2)} T${w},${wav(3)} V${h + wav(3)} Q${(2 * w) / 3},${h + wav(2)} ${w / 3},${h + wav(1)} T0,${h} Z`;
  return <g transform={`translate(${x},${y})`}><line x1={0} y1={-10} x2={0} y2={h * 2.6} stroke={INK2} strokeWidth={8} /><circle cy={-14} r={9} fill="#d4a24a" stroke={INK2} strokeWidth={3} /><clipPath id={`wv${c}${x}`}><path d={d} /></clipPath><g clipPath={`url(#wv${c}${x})`}>{c === 'TXR' ? <TXFlag w={w} h={h + 10} /> : <Flag c={c} w={w} h={h + 10} />}</g><path d={d} fill="none" stroke={INK2} strokeWidth={4} /></g>;
};
// mini US map with highlighted states
const USMini: React.FC<{hl: string[]; col?: string; k: number; s?: number; x?: number; y?: number; dim?: string}> = ({hl, col = '#bf0a30', k, s = 0.62, x = 120, y = 60, dim = '#d8ccb0'}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  {Object.entries(G.states).map(([c, v]: any) => { const on = hl.includes(c); const u = on ? eOut((k - 14 - hl.indexOf(c) * 4) / 16) : 0; return <path key={c} d={v.d} fill={on ? col : dim} fillOpacity={on ? 0.35 + 0.65 * u : 1} stroke={INK2} strokeWidth={on ? 3 : 1.6} />; })}
</g>;
const Alamo: React.FC = () => <g>
  <path d="M-300,0 V-260 H-120 Q-110,-330 -40,-340 Q0,-400 40,-340 Q110,-330 120,-260 H300 V0 Z" fill="#e9dcc3" stroke={INK2} strokeWidth={8} strokeLinejoin="round" />
  <path d="M-60,0 V-150 Q0,-210 60,-150 V0 Z" fill="#5a3a22" stroke={INK2} strokeWidth={6} />
  {[-220, 160].map((x) => <g key={x}><rect x={x} y={-200} width={60} height={90} rx={30} fill="#c9b79a" stroke={INK2} strokeWidth={5} /><rect x={x} y={-80} width={60} height={60} rx={10} fill="#c9b79a" stroke={INK2} strokeWidth={5} /></g>)}
  {[-230, -150, 150, 230].map((x) => <rect key={x} x={x - 10} y={-250} width={20} height={250} fill="#d6c7aa" stroke={INK2} strokeWidth={3} />)}
  <rect x={-330} y={0} width={660} height={30} fill="#b5a58a" stroke={INK2} strokeWidth={5} />
</g>;
const Palace: React.FC<{f: number; on: number}> = ({f, on}) => <g>
  <rect x={-330} y={-220} width={660} height={220} fill="#f2efe8" stroke={INK2} strokeWidth={7} /><rect x={-360} y={-246} width={720} height={30} fill="#c9c2b3" stroke={INK2} strokeWidth={6} />
  {[-330, -110, 110, 330].map((x) => <g key={x}><rect x={x - 50} y={-340} width={100} height={120} fill="#f2efe8" stroke={INK2} strokeWidth={6} /><path d={`M${x - 60},-340 h120 l-10,-30 h-100 Z`} fill="#c9c2b3" stroke={INK2} strokeWidth={5} /></g>)}
  {Array.from({length: 10}, (_, i) => <g key={i}><rect x={-300 + i * 62} y={-190} width={30} height={150} rx={6} fill={on ? '#ffe27a' : '#5a6a7a'} stroke={INK2} strokeWidth={4} />{on > 0 && <circle cx={-285 + i * 62} cy={-115} r={40} fill="#ffe27a" opacity={0.25 * on * (0.8 + 0.2 * Math.sin(f * 0.2 + i))} />}</g>)}
</g>;
export const CutArt: React.FC<{img: string; f: number; k: number; d: number}> = ({img, f, k, d}) => {
  const u = clamp(k / d);
  const svg = (ch: any) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{ch}</svg>;
  switch (img) {
    case 'sixflags': {
      const L = [['ES', 'SPAIN', '1519'], ['FR', 'FRANCE', '1685'], ['MX', 'MEXICO', '1821'], ['TXR', 'REPUBLIC', '1836'], ['', 'CONFEDERACY', '1861'], ['US', 'USA', '1845']];
      return <>{svg(<g>{L.map(([c, n, y], i) => { const x = 150 + i * 290, uu = eOut((k - 8 - i * 14) / 16); return <g key={i} transform={`translate(0,${(1 - uu) * 500})`} opacity={uu}>{c ? <Wave c={c} x={x} y={260} w={200} f={f} /> : <g transform={`translate(${x},260)`}><line x1={0} y1={-10} x2={0} y2={340} stroke={INK2} strokeWidth={8} /><rect width={200} height={132} rx={8} fill="#b8aa90" stroke={INK2} strokeWidth={4} /><text x={100} y={80} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#fffaf0">1861-65</text></g>}<text x={x + 100} y={680} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>{n}</text><text x={x + 100} y={730} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={32} fill="#bf0a30">{y}</text></g>; })}</g>)}<Big x={960} y={130} k={k} t0={4} size={110} color="#ffd166">6 FLAGS</Big></>;
    }
    case 'republic': return <>{svg(<g><g transform={`translate(180,220) rotate(${Math.sin(f * 0.04) * 1.5})`}><svg width={720} height={480} style={{overflow: 'visible'}}><TXFlag w={720} h={480} /><rect width={720} height={480} fill="none" stroke={INK2} strokeWidth={8} /></svg></g>
      <Counter x={1240} y={300} v={String(Math.round(lerp(1836, 1845, eIO(clamp((k - 20) / (d * 0.6))))))} label="REPUBLIC OF TEXAS" />
      {['🏛 PRESIDENT', '⚔ ARMY', '💵 MONEY', '🇺🇳 EMBASSIES'].map((t, i) => { const uu = eOut((k - 40 - i * 18) / 14); return <g key={i} opacity={uu} transform={`translate(${1060 + (1 - uu) * 60},${450 + i * 80})`}><rect width={380} height={64} rx={14} fill="#fffaf0" stroke={INK2} strokeWidth={4} /><text x={20} y={44} fontFamily="Lilita" fontSize={36} fill={INK2}>{t.replace('🇺🇳 ', '✉ ')}</text></g>; })}</g>)}<Peek c="TX" f={f} k={k} x={1700} e="proud" /></>;
    case 'vermont': return <>{svg(<g><USMini hl={['VT']} col="#2a9d5c" k={k} s={0.6} x={60} y={160} />
      <Counter x={1330} y={300} v={String(Math.round(lerp(1777, 1791, eIO(clamp((k - 20) / (d * 0.6))))))} label="VERMONT REPUBLIC" /><g transform="translate(1330,560)"><rect x={-240} y={-60} width={480} height={120} rx={16} fill="#2a9d5c" stroke={INK2} strokeWidth={6} /><text y={22} textAnchor="middle" fontFamily="Lilita" fontSize={62} fill="#fff">14 YEARS</text></g></g>)}<Big x={1000} y={140} k={k} t0={30} size={70} color="#ffd166" rot={3}>LONGER THAN TEXAS (9)</Big><Peek c="VT" f={f} k={k} x={1700} e="smug" /></>;
    case 'bearflag': { const days = Math.round(lerp(0, 25, eIO(clamp((k - 30) / (d * 0.55))))); return <>{svg(<g><g transform={`translate(160,200) rotate(${Math.sin(f * 0.05) * 2})`}><Flag c="CAL" w={760} h={500} /><rect width={760} height={500} fill="none" stroke={INK2} strokeWidth={8} /></g>
      <Counter x={1300} y={330} v={`${days} DAYS`} label="JUNE 14 → JULY 9, 1846" w={460} /></g>)}<Big x={1300} y={560} k={k} t0={50} size={80} color="#ffd166">STILL COUNTS?</Big><Peek c="CAL" f={f} k={k} x={1700} e="laugh" /></>; }
    case 'gold': { const n = Math.round(lerp(0, 300000, eIO(clamp((k - 20) / (d * 0.6))))); return <>{svg(<g><USMini hl={['CA']} col="#e9b949" k={k} s={0.55} x={60} y={200} />
      <g transform="translate(1250,330)"><ellipse rx={260} ry={70} fill="#8a8f99" stroke={INK2} strokeWidth={7} /><ellipse rx={220} ry={50} fill="#6c7a89" />{Array.from({length: 14}, (_, i) => <path key={i} d={`M${-150 + hash(i) * 300},${-20 + hash(i * 3) * 40} l14,-10 l16,6 l-4,14 l-18,4 Z`} fill="#ffd166" stroke={INK2} strokeWidth={3} opacity={clamp((k - 20 - i * 4) / 10)} />)}</g>
      <Counter x={1250} y={580} v={n.toLocaleString('en-US')} label="PEOPLE RUSHED IN" w={460} /></g>)}<Big x={1250} y={150} k={k} t0={8} size={110} color="#ffd166">GOLD! 1848</Big></>; }
    case 'purchase': { const lp = Object.entries(G.states).filter(([c, v]: any) => v.y === 1803).map(([c]) => c); return <>{svg(<g><USMini hl={lp} col="#7b2cbf" k={k} s={0.72} x={40} y={110} />
      <Counter x={1500} y={300} v={`$${Math.round(lerp(0, 15, eIO(clamp((k - 30) / (d * 0.5)))))}M`} label="PAID TO FRANCE · 1803" w={420} /><g transform="translate(1500,520)"><rect x={-200} y={-60} width={400} height={120} rx={16} fill="#7b2cbf" stroke={INK2} strokeWidth={6} /><text y={22} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#fff">≈ 3¢ / ACRE</text></g></g>)}<Big x={700} y={890} k={k} t0={40} size={84} color="#ffd166" rot={-2}>USA × 2</Big><Peek c="LA" f={f} k={k} x={1700} e="laugh" r={95} /></>; }
    case 'first': return <>{svg(<g><USMini hl={['DE', 'NH', 'MA', 'RI', 'CT', 'NY', 'NJ', 'PA', 'MD', 'VA', 'NC', 'SC', 'GA']} col="#1d4e89" k={k} s={0.62} x={40} y={170} />
      <Cal x={1340} y={330} top="DECEMBER" big="7" small="1787" /><g transform="translate(1340,620)">{Array.from({length: 13}, (_, i) => { const a = (i / 13) * Math.PI * 2 - Math.PI / 2; return <g key={i} opacity={clamp((k - 30 - i * 3) / 8)}><Star x={Math.cos(a) * 110} y={Math.sin(a) * 110} r={22} c={i === 0 ? '#ffd166' : '#fff'} /></g>; })}<text y={18} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill={INK2}>13</text></g></g>)}<Big x={760} y={150} k={k} t0={6} size={120} color="#ffd166">STATE #1</Big><Peek c="DEL" f={f} k={k} x={1720} e="proud" r={95} /></>;
    case 'florida': return <>{svg(<g><USMini hl={['FL']} col="#f77f00" k={k} s={0.6} x={60} y={200} />
      <g transform={`translate(1240,560) rotate(-3)`}><rect x={-230} y={-150} width={460} height={300} rx={10} fill="#f6ecd2" stroke={INK2} strokeWidth={7} /><text y={-80} textAnchor="middle" fontFamily="Lilita" fontSize={38} fill={INK2}>ADAMS–ONÍS TREATY</text>{[0, 1, 2, 3].map((i) => <line key={i} x1={-180} y1={-30 + i * 34} x2={180 - (i % 2) * 60} y2={-30 + i * 34} stroke="#b5a58a" strokeWidth={6} />)}<text y={130} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#bf0a30">1819</text></g>
      <Cal x={1700} y={330} top="MARCH" big="3" small="STATE · 1845" col="#f77f00" s={0.8} /></g>)}<Peek c="FL" f={f} k={k} x={1760} e="happy" r={85} /></>;
    case 'iolani': { const on = clamp((k - 40) / 12); return <>{svg(<g><g transform="translate(700,720)"><Palace f={f} on={on} /></g>
      <g transform="translate(1500,330)"><rect x={-200} y={-90} width={400} height={180} rx={16} fill="#2b2118" stroke={INK2} strokeWidth={6} /><text y={-20} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#ffe27a">💡 1887 · PALACE</text><text y={50} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#cdbb93">1891 · WHITE HOUSE</text></g></g>)}<Big x={700} y={150} k={k} t0={10} size={96} color="#ffd166">A ROYAL PALACE</Big><Peek c="HI" f={f} k={k} x={1720} e="happy" r={95} /></>; }
    case 'bigger': { const C = G.cmp; const sc = 0.8; const p2 = eIO(clamp((k - 60) / 40)); return <>{svg(<g><g transform={`translate(${900 - C.akw * sc / 2},${200})`}><g transform={`scale(${sc})`}><path d={C.ak} fill="#7fb3d5" stroke={INK2} strokeWidth={4 / sc} />
      <g transform={`translate(300,40)`} opacity={clamp((k - 25) / 12)}><path d={C.tx} fill="#bf0a30" fillOpacity={0.85} stroke={INK2} strokeWidth={4 / sc} /></g>
      <g transform={`translate(${lerp(300, 330, p2)},${lerp(40, 300, p2)})`} opacity={clamp((k - 60) / 12)}><path d={C.tx} fill="#bf0a30" fillOpacity={0.7} stroke={INK2} strokeWidth={4 / sc} strokeDasharray="14 10" /></g></g></g></g>)}
      <Big x={1560} y={260} k={k} t0={20} size={66} color="#7fb3d5">ALASKA 665,000 mi²</Big><Big x={1560} y={380} k={k} t0={40} size={66} color="#ff6b6b">TEXAS 269,000 mi²</Big><Big x={1560} y={560} k={k} t0={90} size={110} color="#ffd166">× 2.5</Big></>; }
    case 'annex': { const yr = Math.min(1845, 1836 + Math.floor(clamp((k - 10) / (d * 0.7)) * 10)); const yes = yr >= 1845; return <>{svg(<g><Cal x={560} y={420} top="TEXAS ASKS" big={String(yr)} col={yes ? '#2a9d5c' : '#bf0a30'} s={1.3} />
      {Array.from({length: yr - 1836}, (_, i) => <g key={i} transform={`translate(${1060 + (i % 3) * 230},${200 + Math.floor(i / 3) * 170}) rotate(${-12 + (i * 7) % 20})`}><rect x={-100} y={-50} width={200} height={100} rx={12} fill="none" stroke="#bf0a30" strokeWidth={10} /><text y={22} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill="#bf0a30">NO</text></g>)}
      {yes && <g transform={`translate(1290,760) scale(${back((k - 10 - d * 0.7) / 14)}) rotate(-6)`}><rect x={-230} y={-70} width={460} height={140} rx={16} fill="#2a9d5c" stroke={INK2} strokeWidth={8} /><text y={26} textAnchor="middle" fontFamily="Lilita" fontSize={80} fill="#fff">YES · 1845</text></g>}</g>)}<Peek c="TX" f={f} k={k} x={1760} e={yes ? 'happy' : 'sad'} r={95} /></>; }
    case 'flagmyth': return <>{svg(<g><Wave c="US" x={520} y={180} w={300} f={f} /><Wave c="TXR" x={1100} y={180} w={300} f={f + 20} />
      <line x1={480} y1={170} x2={1460} y2={170} stroke="#2a9d5c" strokeWidth={6} strokeDasharray="20 14" /><text x={970} y={150} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#2a9d5c">SAME HEIGHT ✔</text></g>)}
      <Big x={700} y={720} k={k} t0={30} size={80} color="#ff6b6b" rot={-3}>"ONLY TEXAS" ✘</Big><Big x={1300} y={720} k={k} t0={50} size={64} color="#2a9d5c" rot={2}>ANY STATE CAN ✔</Big></>;
    case 'five': { const sp = eIO(clamp((k - 30) / 40)); const cols = ['#bf0a30', '#1d4e89', '#2a9d5c', '#e9b949', '#7b2cbf']; const cuts = [[0, 330, 1000, 280], [0, 560, 1000, 520], [480, 0, 520, 1000], [0, 780, 1000, 760]];
      return <>{svg(<g><g transform="translate(560,150) scale(0.75)">{cols.map((c, i) => { const ox = [-1, 1, -1, 1, 0][i] * 40 * sp, oy = [-1, -1, 1, 1, 0.3][i] * 40 * sp; const clip = [[0, 0, 500, 300], [500, 0, 1000, 300], [0, 300, 500, 1000], [500, 300, 1000, 650], [500, 650, 1000, 1000]][i]; return <g key={i} transform={`translate(${ox},${oy})`}><clipPath id={`cp5${i}`}><rect x={clip[0]} y={clip[1]} width={clip[2] - clip[0]} height={clip[3] - clip[1]} /></clipPath><path d={TXPATH} fill={c} stroke={INK2} strokeWidth={6} clipPath={`url(#cp5${i})`} /></g>; })}</g></g>)}
      <Big x={1560} y={360} k={k} t0={20} size={100} color="#ffd166">UP TO 5</Big><Big x={1560} y={500} k={k} t0={35} size={60} color="#fff8e8" rot={0}>STATES</Big><Big x={1560} y={680} k={k} t0={70} size={56} color="#ff6b6b" rot={2}>NEVER USED</Big></>; }
    case 'houston': return <>{svg(<g><USMini hl={['TN', 'TX']} col="#bf0a30" k={k} s={0.66} x={60} y={160} />
      <path d={`M${60 + G.states.TN.cx * 0.66},${160 + G.states.TN.cy * 0.66} Q${60 + (G.states.TN.cx + G.states.TX.cx) / 2 * 0.66},${160 + G.states.TX.cy * 0.66 - 260} ${60 + G.states.TX.cx * 0.66},${160 + G.states.TX.cy * 0.66}`} fill="none" stroke="#ffd166" strokeWidth={12} strokeDasharray={`${1200 * eIO(clamp((k - 20) / 50))} 2000`} strokeLinecap="round" />
      {[['GOVERNOR OF TENNESSEE', '1827'], ['WINS SAN JACINTO', '1836'], ['PRESIDENT OF TEXAS', '1836']].map(([t, y], i) => { const uu = eOut((k - 40 - i * 22) / 14); return <g key={i} opacity={uu} transform={`translate(${1220 + (1 - uu) * 80},${260 + i * 150})`}><rect width={620} height={110} rx={16} fill="#fffaf0" stroke={INK2} strokeWidth={5} /><text x={24} y={48} fontFamily="Lilita" fontSize={38} fill={INK2}>{t}</text><text x={24} y={92} fontFamily="Fredoka" fontWeight={700} fontSize={32} fill="#bf0a30">{y}</text></g>; })}</g>)}<Big x={760} y={120} k={k} t0={6} size={100} color="#ffd166">SAM HOUSTON</Big></>;
    case 'alamo': return <>{svg(<g><g transform="translate(700,780) scale(1.1)"><Alamo /></g><g transform="translate(700,330)"><Star x={0} y={0} r={50} c="#ffd166" sw={4} /></g></g>)}<Big x={1430} y={340} k={k} t0={16} size={84} color="#ffd166">REMEMBER<br />THE ALAMO</Big><Big x={1430} y={600} k={k} t0={40} size={52} color="#fff8e8" rot={0}>MARCH 6, 1836</Big><Peek c="TN" f={f} k={k} x={1760} e="sad" r={90} /></>;
    case 'polk': return <>{svg(<g><g transform="translate(620,560)"><rect x={-220} y={-160} width={440} height={320} rx={16} fill="#c8873e" stroke={INK2} strokeWidth={8} /><rect x={-120} y={-170} width={240} height={24} rx={8} fill={INK2} />{Array.from({length: 4}, (_, i) => { const yy = -360 + ((k * 4 + i * 90) % 220); return <g key={i} transform={`translate(${-60 + i * 40},${yy}) rotate(${-10 + i * 6})`} opacity={yy < -160 ? 1 : 0}><rect x={-40} y={-26} width={80} height={52} fill="#fffaf0" stroke={INK2} strokeWidth={4} /><text y={10} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#1d4e89">✔ TX</text></g>; })}<text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={80} fill="#fffaf0">1844</text></g>
      <g transform="translate(1340,300) rotate(-3)"><rect x={-330} y={-70} width={660} height={140} rx={14} fill="#1d4e89" stroke={INK2} strokeWidth={7} /><text y={24} textAnchor="middle" fontFamily="Lilita" fontSize={62} fill="#fff">BRING TEXAS IN!</text></g></g>)}<Big x={1340} y={560} k={k} t0={30} size={60} color="#ffd166" rot={0}>JAMES K. POLK · TENNESSEE</Big><Peek c="TN" f={f} k={k} x={1740} e="proud" r={90} /></>;
  }
  return null;
};
// ---------------------------------------------------------------- expansion map
const MAPC: Record<number, string> = {1783: '#1d4e89', 1803: '#7b2cbf', 1819: '#f77f00', 1845: '#bf0a30', 1846: '#2a9d5c', 1848: '#e9b949', 1867: '#48cae4', 1898: '#ff4d8d'};
const MAPN: Record<number, string> = {1783: '1783 · THE ORIGINAL USA', 1803: '1803 · LOUISIANA PURCHASE', 1819: '1819 · FLORIDA', 1845: '1845 · TEXAS', 1846: '1846 · OREGON', 1848: '1848 · MEXICAN CESSION', 1867: '1867 · ALASKA', 1898: '1898 · HAWAII'};
export const MapScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const ls = LINES.filter((l) => l.start >= s.start && l.start < s.end && l.o.map);
  const yrs = [1783, 1803, 1819, 1845, 1846, 1848, 1867, 1898];
  const appear: Record<number, number> = {};
  ls.forEach((l, i) => { const prevMax = i ? ls[i - 1].o.map : 0; const mine = yrs.filter((y) => y > prevMax && y <= l.o.map); mine.forEach((y, j) => { appear[y] = l.start + ((l.end - l.start) * j) / Math.max(1, mine.length) - 6; }); });
  const cur = [...yrs].reverse().find((y) => appear[y] !== undefined && f >= appear[y]) || 0;
  const z = 1 + 0.06 * eIO(k / Math.max(1, s.end - s.start));
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 45%, #a8d8f0, #4a8ab5)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      {Array.from({length: 14}, (_, i) => <path key={i} d={`M${((i * 170 + f * 0.6) % 2100) - 100},${100 + (i * 83) % 900} q30,-16 60,0 t60,0`} stroke="#d6eefa" strokeWidth={4} fill="none" opacity={0.6} />)}
      <g transform={`translate(960,520) scale(${z}) translate(-960,-520) translate(130,20) scale(1.02)`}>
        {Object.entries(G.states).map(([c, v]: any) => { const a = appear[v.y]; const on = a !== undefined && f >= a; const uu = on ? eOut((f - a) / 18) : 0; const flash = on && f - a < 30 ? 1 - (f - a) / 30 : 0;
          return <path key={c} d={v.d} fill={on ? MAPC[v.y] : '#efe3c8'} fillOpacity={on ? 0.25 + 0.75 * uu : 1} stroke={flash > 0 ? '#fff' : INK2} strokeWidth={2 + flash * 3} />; })}
        {Object.entries(G.states).map(([c, v]: any) => { const a = appear[v.y]; if (a === undefined || f < a || !v.o) return null; return <g key={'o' + c} opacity={eOut((f - a) / 12)}><Star x={v.cx} y={v.cy} r={9} c="#fff" sw={1.5} /></g>; })}
      </g>
    </svg>
    {cur > 0 && <div key={cur} style={{position: 'absolute', left: 60, top: 50, padding: '14px 30px', borderRadius: 18, background: MAPC[cur], border: `5px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, fontFamily: 'Lilita', fontSize: 54, color: '#fff', transform: `scale(${back((f - appear[cur]) / 14)}) rotate(-2deg)`, transformOrigin: 'left center'}}>{MAPN[cur]}</div>}
    <div style={{position: 'absolute', right: 40, top: 50, width: 330, padding: '12px 18px', borderRadius: 14, background: 'rgba(255,250,240,.95)', border: `4px solid ${INK}`, boxShadow: `0 6px 0 ${INK}`}}>
      <div style={{fontFamily: 'Lilita', fontSize: 28, color: INK, textAlign: 'center'}}>HOW THE USA GREW</div>
      {yrs.map((y) => <div key={y} style={{display: 'flex', alignItems: 'center', gap: 10, opacity: appear[y] !== undefined && f >= appear[y] ? 1 : 0.25, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, color: INK}}><div style={{width: 22, height: 22, borderRadius: 5, background: MAPC[y], border: `2px solid ${INK}`}} />{MAPN[y].replace(' · ', ' ')}</div>)}
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 15, color: '#6b5a44', marginTop: 4}}>today's borders · simplified</div>
    </div>
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- exterior: the ranch
const Windmill2: React.FC<{f: number; wind: number}> = ({f, wind}) => <g><path d="M-40,0 L-10,-360 L10,-360 L40,0 M-34,-80 L34,-80 M-24,-180 L24,-180 M-16,-270 L16,-270" stroke="#4a3a2a" strokeWidth={8} fill="none" /><g transform={`translate(0,-370) rotate(${f * (2 + wind * 8)})`}>{Array.from({length: 14}, (_, i) => <path key={i} d="M0,0 L-12,-110 L12,-110 Z" fill="#d9d2c4" stroke="#4a3a2a" strokeWidth={3} transform={`rotate(${i * 25.7})`} />)}<circle r={14} fill="#4a3a2a" /></g><path d="M14,-372 L130,-360 L130,-386 Z" fill="#bf0a30" stroke="#4a3a2a" strokeWidth={3} /></g>;
const Ranch: React.FC<{f: number; storm: number; flick: number}> = ({f, storm, flick}) => <g>
  <rect x={-380} y={-300} width={760} height={300} fill="#c8873e" stroke={INK} strokeWidth={7} />
  {Array.from({length: 7}, (_, i) => <line key={i} x1={-380} y1={-260 + i * 40} x2={380} y2={-260 + i * 40} stroke="#8a5523" strokeWidth={4} />)}
  <path d="M-430,-290 L0,-470 L430,-290 Z" fill="#7a2e12" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  <rect x={-460} y={-140} width={920} height={24} fill="#6b3f1d" stroke={INK} strokeWidth={5} />{[-440, -220, 0, 220, 440].map((x) => <rect key={x} x={x - 10} y={-116} width={20} height={116} fill="#6b3f1d" stroke={INK} strokeWidth={4} />)}
  {[[-300, -250], [160, -250]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width={140} height={100} fill={flick ? '#3a3020' : '#ffd27a'} stroke={INK} strokeWidth={6} /><line x1={x + 70} y1={y} x2={x + 70} y2={y + 100} stroke={INK} strokeWidth={4} /></g>)}
  <rect x={-60} y={-210} width={120} height={210} fill="#6b3f1d" stroke={INK} strokeWidth={6} /><g transform="translate(0,-130)"><Star x={0} y={0} r={30} c="#f4f1ea" sw={3} /></g>
  <g transform="translate(-150,-300)"><Longhorn s={0.45} /></g>
</g>;
export const Ext: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, storm = s.p.tod === 'storm' ? 1 : 0;
  const z = 1 + 0.1 * eIO(k / Math.max(1, d));
  const flick = storm && (Math.floor(k / 7) % 9 === 3 || Math.floor(k / 7) % 13 === 5) ? 1 : 0;
  const sky1 = storm ? '#0e1430' : '#f08a4b', sky2 = storm ? '#2a3354' : '#ffe2a8';
  return <AbsoluteFill style={{overflow: 'hidden', background: sky1}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 62%'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="exsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky1} /><stop offset="1" stopColor={sky2} /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#exsky)" />
        {!storm && <circle cx={1540} cy={300} r={100} fill="#fff1c1" opacity={0.9} />}
        {storm && (k % 150) < 5 && <rect width={W} height={H} fill="#fff" opacity={0.45} />}
        {storm && (k % 150) < 8 && <path d={`M${1300 + (k % 300)},0 l-40,180 l40,-10 l-60,220`} stroke="#fff" strokeWidth={8} fill="none" />}
        <path d="M0,600 L240,520 L420,580 L700,500 L980,580 L1300,510 L1600,570 L1920,520 V1080 H0 Z" fill={storm ? '#2a2a40' : '#d08c5a'} opacity={0.8} />
        <path d="M0,660 Q300,620 640,650 T1300,640 T1920,660 V1080 H0 Z" fill={storm ? '#3b4a30' : '#c9a25a'} />
        <g transform="translate(260,760)"><Windmill2 f={f} wind={storm} /></g>
        <g transform="translate(980,830)"><Ranch f={f} storm={storm} flick={flick} /></g>
        <g transform="translate(1560,860)"><line x1={0} y1={-300} x2={0} y2={0} stroke="#5a3a1e" strokeWidth={10} /><g transform={`translate(6,-296) skewY(${Math.sin(f * 0.08) * (3 + storm * 6)})`}><svg width={190} height={126} style={{overflow: 'visible'}}><TXFlag w={190} h={126} /><rect width={190} height={126} fill="none" stroke={INK} strokeWidth={4} /></svg></g></g>
        <path d="M0,860 Q480,820 960,850 T1920,840 V1080 H0 Z" fill={storm ? '#4c5a3a' : '#b5803a'} />
        {Array.from({length: 16}, (_, i) => <g key={i}><rect x={i * 130} y={900} width={12} height={90} fill="#6b3f1d" /><line x1={i * 130} y1={920} x2={i * 130 + 130} y2={920} stroke="#6b3f1d" strokeWidth={6} /><line x1={i * 130} y1={955} x2={i * 130 + 130} y2={955} stroke="#6b3f1d" strokeWidth={6} /></g>)}
        {Array.from({length: 70}, (_, i) => { const xx = hash(i * 3) * W, hh = 16 + hash(i * 5) * 18; return <g key={i} transform={`translate(${xx},${1020 + hash(i) * 50}) rotate(${Math.sin(f * 0.05 + i) * (4 + storm * 12)})`}><line x1={0} y1={0} x2={0} y2={-hh} stroke="#4f7a2a" strokeWidth={4} /><ellipse cx={0} cy={-hh - 8} rx={7} ry={13} fill="#3b5bdb" /></g>; })}
        {storm && <Rain f={f} n={260} w={W} h={H} sp={26} wind={-9} op={0.55} />}
      </svg>
    </div>
    {storm > 0 && <AbsoluteFill style={{background: `rgba(10,16,40,${flick ? 0.35 : 0.15})`}} />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 45%, rgba(25,8,0,.45) 100%)'}} />
    {s.p.title && <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', opacity: eOut(k / 16), transform: `translateY(${(1 - eOut(k / 22)) * -60}px)`}}>
      <div style={{padding: '14px 40px', borderRadius: 18, background: 'linear-gradient(180deg,#fff8e8,#f3e2bf)', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 54, color: '#bf0a30', boxShadow: `0 8px 0 ${INK}`}}>★ {s.p.title} ★</div>
    </div>}
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- the trek: Tennessee drives through the storm
const Pickup: React.FC<{f: number; spin?: number}> = ({f, spin = 1}) => <g>
  <path d="M-330,-40 L-330,-150 L-60,-150 L-20,-250 L170,-250 L230,-150 L330,-140 L340,-40 Z" fill="#2a6fb0" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  <path d="M-10,-236 L160,-236 L208,-156 L-40,-156 Z" fill="#9fd3ff" stroke={INK} strokeWidth={5} />
  <rect x={-330} y={-150} width={260} height={18} fill="#1d4e89" stroke={INK} strokeWidth={4} />
  <rect x={300} y={-120} width={44} height={30} rx={6} fill="#ffe27a" stroke={INK} strokeWidth={4} />
  {[-220, 210].map((x) => <g key={x} transform={`translate(${x},-30)`}><circle r={70} fill="#222" stroke={INK} strokeWidth={6} /><circle r={34} fill="#aaa" stroke={INK} strokeWidth={4} />{Array.from({length: 5}, (_, i) => <line key={i} x1={0} y1={0} x2={30} y2={0} stroke="#555" strokeWidth={5} transform={`rotate(${i * 72 + f * 9 * spin})`} />)}</g>)}
  {/* guitar in the bed */}
  <g transform="translate(-200,-180) rotate(-62)"><rect x={-8} y={-200} width={16} height={150} fill="#6b3f1d" stroke={INK} strokeWidth={4} /><path d="M0,-60 c60,0 70,50 34,72 c44,26 34,96 -34,96 c-68,0 -78,-70 -34,-96 c-36,-22 -26,-72 34,-72 Z" fill="#d4893a" stroke={INK} strokeWidth={5} /><circle cy={30} r={14} fill="#3b2414" /></g>
</g>;
export const Trek: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const tr = optAt(f, 'trek', s0, s1); const st = (tr.v as number) || 1; const tk = f - (tr.at > 0 ? tr.at : s0);
  const z = st === 1 ? lerp(1.0, 1.08, eIO(k / 400)) : st === 2 ? lerp(1.15, 1.22, eIO(tk / 400)) : lerp(1.3, 1.36, eIO(tk / 400));
  const walk = f * 9;
  const gust = Math.max(0, Math.sin(f * 0.045)) ** 6;
  const bump = Math.abs(Math.sin(f * 0.5)) * 3;
  const dx = 960, dy = 820 - bump;
  const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1026'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${dx}px 760px`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="stsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1026" /><stop offset="1" stopColor="#3b3a5a" /></linearGradient><linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffe8a3" stopOpacity="0.6" /><stop offset="1" stopColor="#ffe8a3" stopOpacity="0" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#stsky)" />
        {(k % 200) < 5 && <rect width={W} height={H} fill="#fff" opacity={0.35} />}
        <g transform={`translate(${-(walk * 0.08) % 1400},0)`}>{Array.from({length: 3}, (_, i) => <path key={i} d={`M${i * 1400},640 l200,-90 l160,60 l220,-120 l260,110 l240,-70 l320,110 V700 H${i * 1400} Z`} fill="#1e2340" />)}</g>
        <g transform={`translate(${-(walk * 0.3) % 700},0)`}>{Array.from({length: 5}, (_, i) => <g key={i} transform={`translate(${i * 700 + 300},720)`}><Windmill2 f={f} wind={1} /></g>)}</g>
        <path d="M0,720 Q480,690 960,710 T1920,700 V1080 H0 Z" fill="#2f3a2a" />
        <g transform={`translate(${-(walk * 0.7) % 900},0)`}>{Array.from({length: 4}, (_, i) => <g key={i} transform={`translate(${i * 900 + 300},820)`}><rect x={-6} y={-160} width={12} height={160} fill="#5a4a3a" /><line x1={-6} y1={-150} x2={900} y2={-150} stroke="#3a3a3a" strokeWidth={3} /></g>)}</g>
        <rect y={940} width={W} height={140} fill="#3d3d4a" />
        <g transform={`translate(${-(walk) % 240},0)`}>{Array.from({length: 11}, (_, i) => <rect key={i} x={i * 240} y={1000} width={120} height={10} fill="#ffd166" opacity={0.7} />)}{Array.from({length: 9}, (_, i) => <ellipse key={'p' + i} cx={i * 240 + 60} cy={970 + (i % 2) * 40} rx={60} ry={8} fill="#8fa4c8" opacity={0.35} />)}</g>
        {st === 3 && <g transform={`translate(${lerp(2100, 1560, eOut(tk / 140))},940) rotate(-2)`}><rect x={-6} y={-220} width={12} height={220} fill="#5a3a1e" /><rect x={-170} y={-280} width={340} height={100} rx={10} fill="#1d6b3a" stroke="#fff" strokeWidth={6} /><text y={-215} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#fff">TEXAS ★ 12 mi</text></g>}
        <path d={`M${dx + 330},${dy - 130} L${dx + 1000},${dy - 260} L${dx + 1000},${dy + 40} Z`} fill="url(#beam)" />
      </svg>
      <div style={{position: 'absolute', left: dx - 400, top: dy - 520, width: 800, height: 700, transform: `rotate(${-1 - gust * 2}deg)`, transformOrigin: '400px 520px'}}>
        <svg width={800} height={700} style={{position: 'absolute', overflow: 'visible'}}><g transform="translate(400,600)"><Pickup f={f} /></g></svg>
      </div>
      <Char a={{c: GUEST, x: dx + 92, y: dy - 128, r: 50, e: (lastL && lastL.spk === GUEST && f < lastL.end + 10 ? 'smug' : 'calm') as Expr, look: 1, lookY: 0}} f={f} ex={{lively: 1, shadow: false}} />
    </div>
    <svg width={W} height={H} style={{position: 'absolute'}}><Rain f={f} n={320} w={W} h={H} sp={30} wind={-14 - gust * 8} op={0.6} /></svg>
    <AbsoluteFill style={{background: `rgba(200,210,255,${0.05 + gust * 0.12})`}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 35%, rgba(0,0,15,.6) 100%)'}} />
    <div style={{position: 'absolute', left: 50, bottom: 50, padding: '12px 26px', borderRadius: 14, background: 'rgba(10,16,40,.85)', border: '3px solid #a0e7ff', fontFamily: 'Lilita', fontSize: 40, color: '#a0e7ff', letterSpacing: 2, opacity: clamp(1 - (k - 150) / 20), transform: `translateY(${(1 - eOut(k / 24)) * 60}px)`}}>MEANWHILE · ON THE HIGHWAY</div>
    <div style={{position: 'absolute', right: 40, top: 40, padding: '10px 22px', borderRadius: 14, background: 'rgba(255,248,232,.95)', border: `4px solid ${INK}`, fontFamily: 'Lilita', fontSize: 34, color: INK}}>⛈ STORM · 🛻 {Math.round(62 + Math.sin(f * 0.05) * 3)} mph · NASHVILLE → TEXAS</div>
    {lastL && lastL.spk === GUEST && lastL.start >= s0 && <Bubble l={lastL} f={f} x={(dx + 92 - 960) * z + 960} y={(dy - 220 - 760) * z + 760} />}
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
        <rect width={W} height={H} fill="#16204a" />
        <rect x={0} y={0} width={900} height={880} fill="#c8873e" stroke={INK} strokeWidth={6} />
        {Array.from({length: 20}, (_, i) => <line key={i} x1={0} y1={40 + i * 44} x2={900} y2={40 + i * 44} stroke="#8a5523" strokeWidth={4} />)}
        <rect x={300} y={140} width={420} height={740} fill="#ffcf7a" stroke={INK} strokeWidth={8} />
        <rect x={300} y={140} width={420} height={740} fill="#ffb347" opacity={0.3 + 0.08 * Math.sin(f * 0.2)} />
        <g transform={`translate(300,140) scale(${1 - op * 0.85},1)`}><rect width={420} height={740} fill="#6b3f1d" stroke={INK} strokeWidth={6} /><g transform="translate(210,330)"><circle r={100} fill="#c8873e" stroke={INK} strokeWidth={5} /><Star x={0} y={0} r={76} c="#f4f1ea" sw={4} /></g></g>
        <path d="M0,880 H1920 V1080 H0 Z" fill="#7a5230" />{Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={900 + i * 16} x2={1920} y2={900 + i * 16} stroke="#5e3d22" strokeWidth={3} />)}
        <ellipse cx={600} cy={950} rx={700 * op} ry={150 * op} fill="url(#spill)" />
        <g transform="translate(150,880)"><Longhorn s={0.5} /></g>
        <rect x={1000} y={0} width={920} height={880} fill="#1b2650" />
        <path d="M1000,700 Q1400,640 1920,690 V880 H1000 Z" fill="#2f3a2a" />
        <g transform="translate(1680,840) scale(0.8)"><Pickup f={0} spin={0} /></g>
        <rect x={1060} y={880} width={360} height={40} rx={8} fill="#6b3f1d" stroke={INK} strokeWidth={4} /><text x={1240} y={910} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#fff">HOWDY</text>
        <Rain f={f} n={140} w={W} h={H} sp={24} wind={-7} op={0.5} />
      </svg>
      <Char a={{c: HOST, x: 520, y: 760, r: 128, e: eH, look: 1}} f={f} ex={{dy: (1 - op) * 30}} />
      <Char a={{c: GUEST, x: 1250, y: 770, r: 128, e: (gSpk ? 'happy' : 'calm') as Expr, look: -1}} f={f} ex={{acc: [...(ACC[GUEST] || []), 'guitar', 'drops'], rot: -4}} />
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 60%, rgba(0,0,0,0) 40%, rgba(0,0,20,.5) 100%)'}} />
    {lastL && lastL.start >= s.start && (lastL.spk === GUEST || lastL.spk === HOST) && <Bubble l={lastL} f={f} x={((lastL.spk === GUEST ? 1250 : 520) - 960) * z + 960} y={((lastL.spk === GUEST ? 770 : 760) - 160 - 540) * z + 540} />}
  </AbsoluteFill>;
};
