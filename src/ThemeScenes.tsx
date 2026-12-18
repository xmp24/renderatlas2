// Super Bowl: exterior, Germany's little car in the snow, porch, fact-card art
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, Flag, FlagDot, INK} from './Chars';
import {W, H, clamp, eOut, eIO, back, lerp, hash, ACC, lineAt, amp, optAt, Char, Bubble, Narration, Snow, HOST, GUEST} from './Core';
import {Star, Football, Field} from './Theme';
export const PAL = {dark: '#1d3557', gold: '#ffd166', msgsBg: 'radial-gradient(ellipse at 40% 50%, #1d3a6b, #070d1f)', cardBg: 'linear-gradient(180deg,#1d3557,#0a1224)', qBg: 'radial-gradient(ellipse at 50% 40%, #2f8f3a, #0d2a12)'};
const INK2 = '#3b2f24';
export const Particles: React.FC<{f: number; n: number}> = ({f, n}) => <g>{Array.from({length: n}, (_, i) => {
  const x = ((hash(i * 7) * (W + 200) + f * (0.6 + hash(i) * 0.8)) % (W + 200)) - 100; const y = ((hash(i * 11) * (H + 80) + f * (1 + hash(i * 3) * 1.5)) % (H + 80)) - 40;
  return <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={['#e63946', '#ffffff', '#1d3557', '#ffd166'][i % 4]} transform={`rotate(${f * 4 + i * 37} ${x + 6} ${y + 10})`} opacity={0.85} />;
})}</g>;
const Big: React.FC<{x: number; y: number; k: number; t0: number; children: any; size?: number; color?: string; rot?: number}> = ({x, y, k, t0, children, size = 90, color = '#c1121f', rot = -4}) => <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back((k - t0) / 16)}) rotate(${rot}deg)`, fontFamily: 'Lilita', fontSize: size, color, WebkitTextStroke: `4px ${INK2}`, textShadow: `0 8px 0 ${INK2}`, whiteSpace: 'nowrap', textAlign: 'center', lineHeight: 1.05}}>{children}</div>;
const Peek: React.FC<{c: string; f: number; k: number; x?: number; e?: Expr; r?: number}> = ({c, f, k, x = 1660, e = 'happy', r = 110}) => <div style={{position: 'absolute', left: x - r * 2.2, bottom: 40 + (1 - eOut((k - 20) / 20)) * -240, width: r * 4.4, height: r * 4.4}}>
  <Ball c={c} r={r} e={e} t={k + 999} look={x > 960 ? -1 : 1} lookY={-0.5} rot={-8 + Math.sin(k * 0.08) * 5} acc={ACC[c] || []} blinkSeed={2} sy={1 + amp(c, k) * 0.08} />
</div>;
const Counter: React.FC<{x: number; y: number; v: string; label: string; w?: number}> = ({x, y, v, label, w = 340}) => <g transform={`translate(${x},${y})`}><rect x={-w / 2} y={-70} width={w} height={140} rx={18} fill="#2b2118" stroke={INK2} strokeWidth={6} /><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={72} fill="#ffd166">{v}</text><text y={56} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={22} fill="#cdbb93">{label}</text></g>;
const Trophy: React.FC<{s?: number; f: number}> = ({s = 1, f}) => <g transform={`scale(${s})`}><path d="M-120,0 L-90,-120 H90 L120,0 Z" fill="#2b2b33" stroke={INK2} strokeWidth={6} /><path d="M-40,-120 L-20,-340 H20 L40,-120 Z" fill="#d8dde6" stroke={INK2} strokeWidth={6} /><g transform="translate(0,-400) rotate(-35)"><path d="M-90,0 Q0,-60 90,0 Q0,60 -90,0 Z" fill="#e8ecf2" stroke={INK2} strokeWidth={6} /><path d="M-30,0 H30" stroke="#9aa3ad" strokeWidth={5} /></g><circle cx={-30 + Math.sin(f * 0.05) * 60} cy={-300} r={10} fill="#fff" opacity={0.7} /><text y={-40} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#d8dde6">VINCE LOMBARDI</text></g>;
const Stage: React.FC<{f: number}> = ({f}) => <g><path d="M-400,0 L-300,-80 H300 L400,0 Z" fill="#2b2b33" stroke={INK2} strokeWidth={6} />{Array.from({length: 7}, (_, i) => <path key={i} d={`M${-300 + i * 100},-600 L${-360 + i * 100 + Math.sin(f * 0.05 + i) * 80},-80 L${-240 + i * 100 + Math.sin(f * 0.05 + i) * 80},-80 Z`} fill={['#ff4d8d', '#ffd166', '#7ef0b0', '#6fa8ff'][i % 4]} opacity={0.35} />)}<rect x={-60} y={-200} width={12} height={120} fill="#aaa" /><circle cx={-54} cy={-210} r={16} fill="#555" /></g>;
export const CutArt: React.FC<{img: string; f: number; k: number; d: number}> = ({img, f, k, d}) => {
  const svg = (ch: any) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{ch}</svg>;
  const ramp = (a: number, b: number, t0 = 20, frac = 0.6) => lerp(a, b, eIO(clamp((k - t0) / (d * frac))));
  switch (img) {
    case 'roman': return <>{['XLVIII', 'XLIX', '50', 'LI', 'LII'].map((t, i) => { const uu = eOut((k - 10 - i * 14) / 14); return <div key={i} style={{position: 'absolute', left: 280 + i * 340, top: 400, transform: `translate(-50%,-50%) scale(${(i === 2 ? 1.4 : 1) * (0.6 + 0.4 * uu)})`, opacity: uu, fontFamily: 'Lilita', fontSize: 110, color: i === 2 ? '#ffd166' : '#1d3557', WebkitTextStroke: `4px ${INK2}`, textShadow: `0 8px 0 ${INK2}`}}>{t}</div>; })}
      <Big x={960} y={640} k={k} t0={60} size={60} color="#ff6b6b" rot={-2}>"L" LOOKED... WEIRD</Big><Big x={960} y={150} k={k} t0={4} size={90} color="#ffd166" rot={0}>SUPER BOWL 50</Big></>;
    case 'viewers': return <>{svg(<g><g transform="translate(600,470)"><rect x={-300} y={-200} width={600} height={360} rx={20} fill="#15151c" stroke={INK2} strokeWidth={8} /><svg x={-280} y={-180} width={560} height={320}><Field w={560} h={320} f={f} /></svg><rect x={-60} y={160} width={120} height={30} fill="#2b2b33" /></g>
      <Counter x={1380} y={360} v={`${Math.round(ramp(0, 100))},000,000+`} label="VIEWERS IN THE USA" w={620} /></g>)}<Big x={1380} y={580} k={k} t0={40} size={70} color="#ffd166">#1 SHOW ON TV</Big></>;
    case 'wings': { const n = Math.round(ramp(0, 1450, 10, 0.6)); return <>{svg(<g><g transform="translate(560,560)"><circle r={240} fill="#6fa8ff" stroke={INK2} strokeWidth={7} /><path d="M-160,-80 q60,-60 120,-20 q40,40 100,0 q50,-30 80,30 q-20,80 -80,60 q-60,-20 -100,30 q-60,40 -110,-20 Z" fill="#7cb342" stroke={INK2} strokeWidth={5} />
      <ellipse rx={320} ry={80} fill="none" stroke="#d9480f" strokeWidth={22} strokeDasharray={`${ramp(0, 1300)} 3000`} transform="rotate(-15)" /><ellipse rx={340} ry={96} fill="none" stroke="#e85d04" strokeWidth={16} strokeDasharray={`${ramp(0, 800, 60, 0.4)} 3000`} transform="rotate(-12)" /></g>
      <Counter x={1400} y={360} v={`${(n / 1000).toFixed(2)} B`} label="WINGS · SUPER BOWL WEEKEND" w={560} /></g>)}<Big x={1400} y={600} k={k} t0={60} size={66} color="#ffd166">AROUND THE EARTH 🌍</Big></>; }
    case 'rugby': { const u = eIO(clamp((k - 20) / 50)); return <>{svg(<g><g transform="translate(560,500)"><g opacity={1 - u}><ellipse rx={150} ry={100} fill="#f4f1ea" stroke={INK2} strokeWidth={7} /></g><g opacity={u}><Football s={2.6} rot={-15} /></g></g>
      <g transform="translate(1400,330)"><rect x={-260} y={-70} width={520} height={140} rx={16} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={-10} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#1d3557">RUTGERS vs PRINCETON</text><text y={44} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#c1121f">1869</text></g></g>)}<Big x={1400} y={620} k={k} t0={50} size={64} color="#ffd166">RUGBY + SOCCER = ?</Big><Peek c="UK" f={f} k={k} x={1760} e="smug" r={85} /></>; }
    case 'worldcup': return <>{svg(<g><g transform="translate(560,760)"><path d="M-80,0 L-60,-80 H60 L80,0 Z" fill="#2a9d5c" stroke={INK2} strokeWidth={6} /><path d="M-40,-80 Q-90,-200 -30,-300 Q0,-340 30,-300 Q90,-200 40,-80 Z" fill="#ffd166" stroke={INK2} strokeWidth={7} /><circle cy={-330} r={50} fill="#ffd166" stroke={INK2} strokeWidth={7} /></g>
      {['1958', '1962', '1970', '1994', '2002'].map((y, i) => { const uu = eOut((k - 15 - i * 12) / 12); return <g key={y} opacity={uu} transform={`translate(${1050 + i * 170},${380 - (1 - uu) * 40})`}><Star x={0} y={0} r={60} c="#ffd166" sw={5} /><text y={110} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#1d3557">{y}</text></g>; })}</g>)}<Peek c="BR" f={f} k={k} x={1760} e="laugh" r={85} /><Big x={1380} y={660} k={k} t0={70} size={70} color="#ffd166">MOST EVER</Big></>;
    case 'avocado': return <>{svg(<g>{Array.from({length: 9}, (_, i) => { const x = 300 + (i % 3) * 180, y = 300 + Math.floor(i / 3) * 190; const uu = eOut((k - 5 - i * 5) / 12); return <g key={i} opacity={uu} transform={`translate(${x},${y}) rotate(${-10 + i * 7}) scale(${uu})`}><path d="M0,-80 Q60,-60 60,20 Q60,80 0,80 Q-60,80 -60,20 Q-60,-60 0,-80 Z" fill="#4f6b2a" stroke={INK2} strokeWidth={5} /><path d="M0,-60 Q44,-44 44,20 Q44,64 0,64 Q-44,64 -44,20 Q-44,-44 0,-60 Z" fill="#c5e17a" /><circle cy={24} r={24} fill="#8b5a2b" stroke={INK2} strokeWidth={3} /></g>; })}
      <g transform="translate(1380,420)"><path d="M-200,0 Q-200,140 0,140 Q200,140 200,0 Z" fill="#5a2e16" stroke={INK2} strokeWidth={7} /><ellipse rx={200} ry={44} fill="#7cb342" stroke={INK2} strokeWidth={6} />{Array.from({length: 6}, (_, i) => <circle key={i} cx={-120 + i * 48} cy={-6 + (i % 2) * 10} r={8} fill={i % 2 ? '#e63946' : '#fff'} />)}</g></g>)}<Big x={1380} y={200} k={k} t0={20} size={80} color="#7cb342">GUAC DAY 🥑</Big><Peek c="MX" f={f} k={k} x={1760} e="laugh" r={85} /></>;
    case 'cfl': return <>{svg(<g><g transform="translate(160,250)"><Field w={1100} h={480} f={f} mode="none" /><rect width={1100} height={480} fill="none" stroke={INK2} strokeWidth={6} /></g>
      <g transform="translate(160,780)"><line x1={0} y1={0} x2={1100} y2={0} stroke="#d52b1e" strokeWidth={8} /><text x={550} y={50} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#d52b1e">110 YARDS 🇨🇦</text></g>
      <g transform="translate(160,200)"><line x1={0} y1={0} x2={1000} y2={0} stroke="#1d3557" strokeWidth={8} /><text x={500} y={-14} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#1d3557">100 YARDS 🇺🇸</text></g></g>)}
      <Big x={1560} y={380} k={k} t0={20} size={70} color="#ffd166">3 DOWNS</Big><Big x={1560} y={520} k={k} t0={35} size={70} color="#ffd166">12 PLAYERS</Big><Peek c="CA" f={f} k={k} x={1760} e="happy" r={80} /></>;
    case 'aussie': return <>{svg(<g><ellipse cx={700} cy={520} rx={520} ry={330} fill="#2f8f3a" stroke="#fff" strokeWidth={10} /><ellipse cx={700} cy={520} rx={500} ry={310} fill="none" stroke={INK2} strokeWidth={4} /><rect x={680} y={460} width={40} height={120} fill="none" stroke="#fff" strokeWidth={5} />
      {[220, 1180].map((x) => <g key={x}>{[-40, -14, 14, 40].map((d, i) => <line key={d} x1={x} y1={520 + d} x2={x} y2={520 + d - (i % 3 ? 120 : 80)} stroke="#fff" strokeWidth={6} transform={`rotate(-90 ${x} ${520 + d})`} />)}</g>)}</g>)}
      <Big x={1560} y={360} k={k} t0={20} size={70} color="#ffd166">18 PLAYERS</Big><Big x={1560} y={500} k={k} t0={35} size={70} color="#ff6b6b">0 PADS</Big><Peek c="AU" f={f} k={k} x={1760} e="laugh" r={80} /></>;
    case 'ads': { const sec = Math.max(0, 30 - Math.floor(ramp(0, 30, 10, 0.8))); return <>{svg(<g><g transform="translate(600,480)"><rect x={-320} y={-210} width={640} height={380} rx={20} fill="#15151c" stroke={INK2} strokeWidth={8} /><rect x={-300} y={-190} width={600} height={340} fill="#1d3557" /><text y={-20} textAnchor="middle" fontFamily="Lilita" fontSize={90} fill="#ffd166">BUY NOW!</text><text y={90} textAnchor="middle" fontFamily="Lilita" fontSize={80} fill="#fff">0:{String(sec).padStart(2, '0')}</text></g>
      <Counter x={1420} y={400} v={`$${(ramp(0, 8, 10, 0.6)).toFixed(1)}M`} label="FOR 30 SECONDS" w={460} /></g>)}<Big x={1420} y={640} k={k} t0={50} size={60} color="#ffd166">≈ $266,000 / SECOND</Big></>; }
    case 'halftime': return <>{svg(<g><g transform="translate(700,640)"><Stage f={f} /></g>{Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i) * 1400 + 50} cy={900 + hash(i * 3) * 120} r={10} fill="#fff" opacity={0.3 + 0.3 * Math.sin(f * 0.2 + i)} />)}</g>)}
      <Big x={1500} y={330} k={k} t0={20} size={70} color="#ffd166">HALFTIME SHOW</Big><Big x={1500} y={480} k={k} t0={45} size={56} color="#7ef0b0">PAY: UNION SCALE</Big></>;
    case 'cricket': return <>{svg(<g>{['DAY 1', 'DAY 2', 'DAY 3', 'DAY 4', 'DAY 5'].map((t, i) => { const uu = eOut((k - 10 - i * 10) / 12); return <g key={t} opacity={uu} transform={`translate(${200 + i * 200},360)`}><rect x={-80} y={-80} width={160} height={160} rx={14} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><rect x={-80} y={-80} width={160} height={44} fill="#138808" stroke={INK2} strokeWidth={6} /><text y={50} textAnchor="middle" fontFamily="Lilita" fontSize={50} fill={INK2}>{t.split(' ')[1]}</text></g>; })}
      <g transform="translate(1500,360)"><circle r={110} fill="#fffaf0" stroke={INK2} strokeWidth={7} /><line x1={0} y1={0} x2={0} y2={-80} stroke={INK2} strokeWidth={8} transform={`rotate(${ramp(0, 210, 10, 0.6)})`} /><text y={170} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#1d3557">SUPER BOWL ≈ 3.5 h</text></g></g>)}<Big x={600} y={620} k={k} t0={60} size={60} color="#ffd166">TEST CRICKET: UP TO 5 DAYS</Big><Peek c="IN" f={f} k={k} x={1760} e="laugh" r={80} /></>;
    case 'trophy': return <>{svg(<g><g transform="translate(700,900)"><Trophy f={f} s={1.4} /></g></g>)}<Big x={1450} y={340} k={k} t0={20} size={70} color="#d8dde6">STERLING SILVER</Big><Big x={1450} y={470} k={k} t0={35} size={60} color="#7fd3d8">TIFFANY & CO.</Big><Big x={1450} y={620} k={k} t0={55} size={56} color="#ffd166">NEW ONE EVERY YEAR</Big></>;
    case 'superball': { const bounce = Math.abs(Math.sin(k * 0.12)); return <>{svg(<g><rect x={0} y={820} width={W} height={260} fill="#e9dcc3" /><ellipse cx={700} cy={830} rx={90 * (1 - bounce * 0.4)} ry={16} fill="#000" opacity={0.2} /><g transform={`translate(700,${760 - bounce * 420})`}><circle r={70} fill="#ff4d8d" stroke={INK2} strokeWidth={6} /><path d="M-60,-30 Q0,10 60,-30 M-60,30 Q0,-10 60,30" stroke="#ffd166" strokeWidth={10} fill="none" /></g></g>)}
      <Big x={1400} y={340} k={k} t0={20} size={80} color="#ff4d8d">SUPER BALL</Big><Big x={1400} y={480} k={k} t0={40} size={60} color="#ffd166">→ SUPER BOWL</Big><Peek c="US" f={f} k={k} x={1760} e="smug" r={80} /></>; }
    case 'nfleurope': return <>{svg(<g><g transform="translate(260,240)"><rect width={560} height={340} fill="#000" /><rect y={113} width={560} height={114} fill="#DD0000" /><rect y={227} width={560} height={113} fill="#FFCE00" /><rect width={560} height={340} fill="none" stroke={INK2} strokeWidth={8} /></g>
      {['FRANKFURT GALAXY', 'RHEIN FIRE', 'BERLIN THUNDER', 'COLOGNE CENTURIONS', 'HAMBURG SEA DEVILS'].map((t, i) => { const uu = eOut((k - 15 - i * 14) / 12); return <g key={t} opacity={uu} transform={`translate(${1000 + (1 - uu) * 60},${230 + i * 110})`}><rect width={680} height={86} rx={14} fill="#fffaf0" stroke={INK2} strokeWidth={5} /><g transform="translate(46,43)"><Football s={0.45} rot={-20} /></g><text x={90} y={58} fontFamily="Lilita" fontSize={40} fill="#1d3557">{t}</text></g>; })}</g>)}<Big x={540} y={720} k={k} t0={80} size={80} color="#ffd166">5 OF 6 TEAMS</Big></>;
    case 'munich': { const n = Math.round(ramp(0, 800, 10, 0.6)); return <>{svg(<g><g transform="translate(600,600)"><ellipse rx={420} ry={170} fill="#e9e1d0" stroke={INK2} strokeWidth={8} />{Array.from({length: 30}, (_, i) => <path key={i} d={`M${-400 + i * 27},-40 l14,-60 l14,60 Z`} fill="#fff" stroke="#c0b8a8" strokeWidth={2} />)}<ellipse cy={-10} rx={420} ry={110} fill="#c1121f" opacity={0.35 + 0.15 * Math.sin(f * 0.1)} /><ellipse rx={260} ry={80} fill="#2f8f3a" stroke={INK2} strokeWidth={5} /></g>
      <Counter x={1420} y={360} v={`${n},000`} label="TICKET REQUESTS (APPROX.)" w={520} /></g>)}<Big x={1420} y={600} k={k} t0={50} size={64} color="#ffd166">MUNICH · 2022</Big><Peek c="DE" f={f} k={k} x={1760} e="laugh" r={80} /></>; }
  }
  return null;
};
export const MapScene: React.FC<{s: any; f: number}> = () => null;
// ---------------------------------------------------------------- exterior
const House: React.FC<{flick: number}> = ({flick}) => <g>
  <rect x={-330} y={-320} width={660} height={320} fill="#e8e1d0" stroke={INK} strokeWidth={7} />{Array.from({length: 8}, (_, i) => <line key={i} x1={-330} y1={-280 + i * 40} x2={330} y2={-280 + i * 40} stroke="#d2c8b2" strokeWidth={3} />)}
  <path d="M-380,-310 L0,-540 L380,-310 Z" fill="#1d3557" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M-380,-310 L0,-540 L380,-310 L340,-290 L0,-500 L-340,-290 Z" fill="#fff" />
  {[[-250, -260], [120, -260]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width={140} height={110} fill={flick ? '#3a3020' : '#9fd3ff'} stroke={INK} strokeWidth={6} /><svg x={x + 6} y={y + 6} width={128} height={98}><Field w={128} h={98} f={0} mode="none" /></svg></g>)}
  <rect x={-55} y={-200} width={110} height={200} fill="#c1121f" stroke={INK} strokeWidth={6} />
  <g transform="translate(260,-340)"><rect x={-4} y={-10} width={8} height={120} fill="#5a3a1e" /><g transform="translate(4,-6)"><svg width={100} height={64} style={{overflow: 'visible'}}><Flag c="US" w={100} h={64} /></svg></g></g>
</g>;
export const Ext: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, storm = s.p.tod === 'storm' ? 1 : 0;
  const z = 1 + 0.1 * eIO(k / Math.max(1, d)); const flick = storm && Math.floor(k / 7) % 9 === 3 ? 1 : 0;
  return <AbsoluteFill style={{overflow: 'hidden', background: storm ? '#0e1430' : '#a9cdef'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 62%'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="exsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={storm ? '#0e1430' : '#7fb3e0'} /><stop offset="1" stopColor={storm ? '#2a3354' : '#dfeaf5'} /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#exsky)" />{!storm && <circle cx={1540} cy={260} r={90} fill="#fff1c1" opacity={0.9} />}
        <path d="M0,700 Q480,650 960,690 T1920,680 V1080 H0 Z" fill={storm ? '#9fb0c8' : '#eef4fb'} />
        {[300, 1650].map((x, i) => <g key={x} transform={`translate(${x},${820})`}><rect x={-160} y={-220} width={320} height={220} fill={['#f4a261', '#9fd3ff'][i]} stroke={INK} strokeWidth={5} /><path d="M-190,-210 L0,-340 L190,-210 Z" fill="#fff" stroke={INK} strokeWidth={5} /></g>)}
        <g transform="translate(980,870)"><House flick={flick} /></g>
        <g transform="translate(640,880)"><rect x={-6} y={-130} width={12} height={130} fill="#5a3a1e" /><rect x={-60} y={-190} width={120} height={64} rx={30} fill="#1d3557" stroke={INK} strokeWidth={5} /><text y={-148} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill="#fff">USA</text></g>
        <path d="M0,960 Q480,920 960,950 T1920,940 V1080 H0 Z" fill="#fff" />
        <Snow f={f} n={storm ? 320 : 40} w={W} h={H} sp={storm ? 6 : 1} wind={storm ? -6 : 0.4} size={storm ? 1.5 : 1.1} />
      </svg>
    </div>
    {storm > 0 && <AbsoluteFill style={{background: `rgba(200,215,240,${0.16 + 0.1 * Math.sin(f * 0.1)})`}} />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 45%, rgba(0,8,25,.45) 100%)'}} />
    {s.p.title && <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', opacity: eOut(k / 16), transform: `translateY(${(1 - eOut(k / 22)) * -60}px)`}}>
      <div style={{padding: '14px 40px', borderRadius: 18, background: 'linear-gradient(180deg,#fff8e8,#f3e2bf)', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 56, color: '#c1121f', boxShadow: `0 8px 0 ${INK}`}}>🏈 {s.p.title} 🏈</div>
    </div>}
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- the trek: Germany drives through the snow
const Car: React.FC<{f: number; spin?: number}> = ({f, spin = 1}) => <g>
  <path d="M-260,-40 Q-270,-120 -170,-140 Q-110,-260 40,-250 Q170,-240 230,-130 Q290,-110 290,-40 Z" fill="#ffd166" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  <path d="M-130,-140 Q-90,-220 20,-224 L20,-140 Z M50,-224 Q150,-216 196,-140 L50,-140 Z" fill="#9fd3ff" stroke={INK} strokeWidth={5} />
  <rect x={250} y={-110} width={40} height={26} rx={6} fill="#ffe27a" stroke={INK} strokeWidth={4} />
  {[-160, 170].map((x) => <g key={x} transform={`translate(${x},-30)`}><circle r={62} fill="#222" stroke={INK} strokeWidth={6} /><circle r={28} fill="#aaa" stroke={INK} strokeWidth={4} />{Array.from({length: 5}, (_, i) => <line key={i} x1={0} y1={0} x2={24} y2={0} stroke="#555" strokeWidth={5} transform={`rotate(${i * 72 + f * 9 * spin})`} />)}</g>)}
  <g transform={`translate(-40,-250) rotate(${-10 + Math.sin(f * 0.1) * 6})`}><path d="M-30,40 Q-36,-20 -20,-30 L-20,-100 Q-20,-118 -6,-118 Q8,-118 8,-100 L8,-50 Q26,-56 34,-40 Q40,-10 34,40 Z" fill="#ffd166" stroke={INK} strokeWidth={5} /><text y={20} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#c1121f">#1</text></g>
</g>;
export const Trek: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const tr = optAt(f, 'trek', s0, s1); const st = (tr.v as number) || 1; const tk = f - (tr.at > 0 ? tr.at : s0);
  const z = st === 1 ? lerp(1.0, 1.08, eIO(k / 400)) : lerp(1.2, 1.28, eIO(tk / 400));
  const walk = f * 9; const bump = Math.abs(Math.sin(f * 0.5)) * 3;
  const dx = 960, dy = 820 - bump; const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1026'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${dx}px 760px`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="stsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1026" /><stop offset="1" stopColor="#3b3a5a" /></linearGradient><linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffe8a3" stopOpacity="0.6" /><stop offset="1" stopColor="#ffe8a3" stopOpacity="0" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#stsky)" />
        <g transform={`translate(${-(walk * 0.3) % 700},0)`}>{Array.from({length: 5}, (_, i) => <g key={i} transform={`translate(${i * 700 + 200},720)`}><rect x={-120} y={-160} width={240} height={160} fill="#2a2440" /><path d="M-140,-160 L0,-240 L140,-160 Z" fill="#3a2a40" /><rect x={-80} y={-110} width={40} height={40} fill="#ffd27a" opacity={0.8} /><rect x={40} y={-110} width={40} height={40} fill="#ffd27a" opacity={0.8} /></g>)}</g>
        <path d="M0,720 Q480,690 960,710 T1920,700 V1080 H0 Z" fill="#cfd8e3" />
        <rect y={940} width={W} height={140} fill="#5a5f6e" />
        <g transform={`translate(${-(walk) % 240},0)`}>{Array.from({length: 11}, (_, i) => <rect key={i} x={i * 240} y={1000} width={120} height={10} fill="#fff" opacity={0.7} />)}</g>
        {st === 2 && <g transform={`translate(${lerp(2100, 1560, eOut(tk / 140))},940) rotate(-2)`}><rect x={-6} y={-220} width={12} height={220} fill="#5a3a1e" /><rect x={-170} y={-280} width={340} height={100} rx={10} fill="#1d6b3a" stroke="#fff" strokeWidth={6} /><text y={-215} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#fff">USA PARTY · 2 mi</text></g>}
        <path d={`M${dx + 280},${dy - 130} L${dx + 1000},${dy - 260} L${dx + 1000},${dy + 40} Z`} fill="url(#beam)" />
      </svg>
      <div style={{position: 'absolute', left: dx - 400, top: dy - 520, width: 800, height: 700}}><svg width={800} height={700} style={{position: 'absolute', overflow: 'visible'}}><g transform="translate(400,600)"><Car f={f} /></g></svg></div>
      <Char a={{c: GUEST, x: dx - 30, y: dy - 96, r: 48, e: (lastL && lastL.spk === GUEST && f < lastL.end + 10 ? 'smug' : 'calm') as Expr, look: 1}} f={f} ex={{lively: 1, shadow: false}} />
    </div>
    <svg width={W} height={H} style={{position: 'absolute'}}><Snow f={f} n={300} w={W} h={H} sp={6} wind={-12} size={1.4} /></svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 35%, rgba(0,0,15,.6) 100%)'}} />
    <div style={{position: 'absolute', left: 50, bottom: 50, padding: '12px 26px', borderRadius: 14, background: 'rgba(10,16,40,.85)', border: '3px solid #a0e7ff', fontFamily: 'Lilita', fontSize: 40, color: '#a0e7ff', letterSpacing: 2, opacity: clamp(1 - (k - 150) / 20), transform: `translateY(${(1 - eOut(k / 24)) * 60}px)`}}>MEANWHILE · ON THE HIGHWAY</div>
    <div style={{position: 'absolute', right: 40, top: 40, padding: '10px 22px', borderRadius: 14, background: 'rgba(255,248,232,.95)', border: `4px solid ${INK}`, fontFamily: 'Lilita', fontSize: 34, color: INK}}>❄ SNOWSTORM · 🚗 {Math.round(45 + Math.sin(f * 0.05) * 3)} mph · ⏺ GAME RECORDED</div>
    {lastL && lastL.spk === GUEST && lastL.start >= s0 && <Bubble l={lastL} f={f} x={(dx - 30 - 960) * z + 960} y={(dy - 220 - 760) * z + 760} />}
    <Narration f={f} />
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- porch
export const Porch: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const op = eOut((k - 10) / 46); const lastL = lineAt(f);
  const gSpk = lastL && lastL.spk === GUEST && f < lastL.end + 10;
  const hL = lastL && lastL.spk === HOST && lastL.start >= s.start ? lastL : null;
  const eH: Expr = hL ? (hL.o.expr || 'shock') : k < 120 ? 'shock' : 'cry';
  const z = 1 + 0.04 * clamp(k / 700);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0e1630'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><radialGradient id="spill" cx="0.3" cy="0.6" r="0.6"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.75" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} fill="#16204a" />
        <rect x={0} y={0} width={900} height={880} fill="#e8e1d0" stroke={INK} strokeWidth={6} />{Array.from({length: 20}, (_, i) => <line key={i} x1={0} y1={40 + i * 44} x2={900} y2={40 + i * 44} stroke="#d2c8b2" strokeWidth={3} />)}
        <rect x={300} y={140} width={420} height={740} fill="#ffcf7a" stroke={INK} strokeWidth={8} />
        <g transform={`translate(300,140) scale(${1 - op * 0.85},1)`}><rect width={420} height={740} fill="#c1121f" stroke={INK} strokeWidth={6} /><g transform="translate(210,260)"><Football s={1.6} rot={-25} /></g></g>
        <path d="M0,880 H1920 V1080 H0 Z" fill="#eef4fb" /><ellipse cx={600} cy={950} rx={700 * op} ry={150 * op} fill="url(#spill)" />
        <rect x={1000} y={0} width={920} height={880} fill="#1b2650" /><path d="M1000,700 Q1400,640 1920,690 V880 H1000 Z" fill="#cfd8e3" />
        <g transform="translate(1680,840) scale(0.7)"><Car f={0} spin={0} /></g>
        <Snow f={f} n={120} w={W} h={H} sp={2.5} wind={-3} size={1.2} />
      </svg>
      <Char a={{c: HOST, x: 520, y: 760, r: 128, e: eH, look: 1}} f={f} ex={{dy: (1 - op) * 30}} />
      <Char a={{c: GUEST, x: 1250, y: 770, r: 128, e: (gSpk ? 'happy' : 'calm') as Expr, look: -1}} f={f} ex={{acc: [...(ACC[GUEST] || []), 'snowcap'], rot: -4}} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><g transform={`translate(1110,${820 + Math.sin(f * 0.06) * 3}) rotate(-12)`}><path d="M-50,0 Q-60,-60 0,-70 Q60,-60 50,0 Q30,-30 0,-30 Q-30,-30 -50,0 Z M-30,-40 Q0,-10 30,-40" fill="#a0522d" stroke={INK} strokeWidth={6} />{[-24, 0, 24].map((x) => <circle key={x} cx={x} cy={-52} r={3} fill="#fff" />)}</g></svg>
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 60%, rgba(0,0,0,0) 40%, rgba(0,0,20,.5) 100%)'}} />
    {lastL && lastL.start >= s.start && (lastL.spk === GUEST || lastL.spk === HOST) && <Bubble l={lastL} f={f} x={((lastL.spk === GUEST ? 1250 : 520) - 960) * z + 960} y={((lastL.spk === GUEST ? 770 : 760) - 160 - 540) * z + 540} />}
  </AbsoluteFill>;
};
