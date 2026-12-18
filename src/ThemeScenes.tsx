// Indonesia's graduation: campus exterior, Australia's taxi through the tropical storm, hall door, fact-card art
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, Flag, INK} from './Chars';
import {W, H, clamp, eOut, eIO, back, lerp, hash, ACC, lineAt, amp, optAt, Char, Bubble, Narration, Rain, HOST, GUEST} from './Core';
import {Cap, Bouquet} from './Theme';
export const PAL = {dark: '#7a1d2b', gold: '#ffd166', msgsBg: 'radial-gradient(ellipse at 40% 50%, #6b1f2e, #1a0710)', cardBg: 'linear-gradient(180deg,#7a1d2b,#2a0a12)', qBg: 'radial-gradient(ellipse at 50% 40%, #c1121f, #3a0710)'};
const INK2 = '#3b2f24';
export const Particles: React.FC<{f: number; n: number}> = ({f, n}) => <g>{Array.from({length: n}, (_, i) => {
  const x = ((hash(i * 7) * (W + 200) + f * (0.6 + hash(i) * 0.8)) % (W + 200)) - 100; const y = ((hash(i * 11) * (H + 80) + f * (1 + hash(i * 3) * 1.5)) % (H + 80)) - 40;
  return <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={['#e63946', '#ffffff', '#ffd166', '#ff8fab'][i % 4]} transform={`rotate(${f * 4 + i * 37} ${x + 6} ${y + 10})`} opacity={0.85} />;
})}</g>;
const Big: React.FC<{x: number; y: number; k: number; t0: number; children: any; size?: number; color?: string; rot?: number}> = ({x, y, k, t0, children, size = 90, color = '#c1121f', rot = -4}) => <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back((k - t0) / 16)}) rotate(${rot}deg)`, fontFamily: 'Lilita', fontSize: size, color, WebkitTextStroke: `4px ${INK2}`, textShadow: `0 8px 0 ${INK2}`, whiteSpace: 'nowrap', textAlign: 'center', lineHeight: 1.05}}>{children}</div>;
const Peek: React.FC<{c: string; f: number; k: number; x?: number; e?: Expr; r?: number; acc?: string[]}> = ({c, f, k, x = 1660, e = 'happy', r = 110, acc}) => <div style={{position: 'absolute', left: x - r * 2.2, bottom: 40 + (1 - eOut((k - 20) / 20)) * -240, width: r * 4.4, height: r * 4.4}}>
  <Ball c={c} r={r} e={e} t={k + 999} look={x > 960 ? -1 : 1} lookY={-0.5} rot={-8 + Math.sin(k * 0.08) * 5} acc={acc || ACC[c] || []} blinkSeed={2} sy={1 + amp(c, k) * 0.08} />
</div>;
const Counter: React.FC<{x: number; y: number; v: string; label: string; w?: number}> = ({x, y, v, label, w = 340}) => <g transform={`translate(${x},${y})`}><rect x={-w / 2} y={-70} width={w} height={140} rx={18} fill="#2b2118" stroke={INK2} strokeWidth={6} /><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={72} fill="#ffd166">{v}</text><text y={56} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={22} fill="#cdbb93">{label}</text></g>;
const FlagBox: React.FC<{c: string; x: number; y: number; s: number; k: number; t0: number}> = ({c, x, y, s, k, t0}) => { const u = back((k - t0) / 14); return <g transform={`translate(${x},${y}) scale(${u})`}><rect x={-s * 0.75 - 5} y={-s / 2 - 5} width={s * 1.5 + 10} height={s + 10} rx={8} fill={INK2} /><svg x={-s * 0.75} y={-s / 2} width={s * 1.5} height={s}><Flag c={c} w={s * 1.5} h={s} /></svg></g>; };
const Check: React.FC<{x: number; y: number; t: string; k: number; t0: number}> = ({x, y, t, k, t0}) => { const u = eOut((k - t0) / 12); return <g transform={`translate(${x + (1 - u) * -60},${y})`} opacity={u}><rect x={-10} y={-40} width={500} height={80} rx={14} fill="#fffdf6" stroke={INK2} strokeWidth={5} /><text x={30} y={16} fontFamily="Lilita" fontSize={46} fill="#2a9d5c">✔</text><text x={90} y={16} fontFamily="Lilita" fontSize={44} fill={INK2}>{t}</text></g>; };
const Building: React.FC<{w?: number}> = ({w = 760}) => <g>
  <rect x={-w / 2} y={-300} width={w} height={300} fill="#f1e3c8" stroke={INK} strokeWidth={7} />
  <path d={`M${-w / 2 - 40},-290 L0,-470 L${w / 2 + 40},-290 Z`} fill="#b5462e" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  <path d={`M${-w / 2 + 120},-330 L0,-420 L${w / 2 - 120},-330 Z`} fill="#c95a3c" stroke={INK} strokeWidth={4} />
  {Array.from({length: 6}, (_, i) => <rect key={i} x={-w / 2 + 50 + i * ((w - 100) / 5) - 18} y={-280} width={36} height={280} fill="#fffaf0" stroke={INK} strokeWidth={4} />)}
  <rect x={-70} y={-170} width={140} height={170} fill="#8a5a2b" stroke={INK} strokeWidth={5} />
</g>;
export const CutArt: React.FC<{img: string; f: number; k: number; d: number}> = ({img, f, k, d}) => {
  const svg = (ch: any) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{ch}</svg>;
  const ramp = (a: number, b: number, t0 = 20, frac = 0.6) => lerp(a, b, eIO(clamp((k - t0) / (d * frac))));
  switch (img) {
    case 'bouquet': return <>{svg(<g><rect x={140} y={560} width={1640} height={40} rx={8} fill="#8a5a2b" stroke={INK2} strokeWidth={5} />
      {['flower', 'snack', 'flower', 'money', 'flower', 'snack'].map((kd, i) => { const u = back((k - 8 - i * 9) / 14); return <g key={i} transform={`translate(${300 + i * 270},${470}) scale(${u * 1.25})`}>{kd === 'money' ? <g><path d="M-70,-40 L0,120 L70,-40 Z" fill="#f8f1e4" stroke={INK} strokeWidth={5} />{[-40, 0, 40].map((x, j) => <g key={j} transform={`translate(${x},${-70 - (j % 2) * 22}) rotate(${(j - 1) * 14})`}><rect x={-22} y={-38} width={44} height={76} rx={4} fill="#7fc97f" stroke={INK} strokeWidth={3} /><circle r={12} fill="#cfeccf" stroke={INK} strokeWidth={2} /></g>)}</g> : <Bouquet f={f + i * 20} kind={kd} />}
        <g transform="translate(0,150)"><rect x={-60} y={-20} width={120} height={40} rx={8} fill="#fffdf6" stroke={INK2} strokeWidth={3} /><text y={10} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#c1121f">{['Rp 75rb', 'Rp 60rb', 'Rp 90rb', 'Rp ???', 'Rp 50rb', 'Rp 80rb'][i]}</text></g></g>; })}</g>)}
      <Big x={960} y={130} k={k} t0={40} size={84}>THE WISUDA MARKET</Big><Peek c="ID" f={f} k={k} x={1760} e="laugh" r={70} acc={['mortarboard']} /></>;
    case 'tassel': { const side = k < d * 0.5 ? -1 : 1; const sw = eIO(clamp((k - d * 0.4) / 30)); return <>{svg(<g>
      <g transform="translate(960,420) scale(3.2)"><Cap side={lerp(-1, 1, sw)} f={f} /></g>
      <g opacity={eOut((k - 10) / 12)}><text x={420} y={330} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill={side < 0 ? '#c1121f' : '#bbb'}>LEFT</text><text x={1500} y={330} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill={side > 0 ? '#2a9d5c' : '#bbb'}>RIGHT</text></g>
      <path d="M700,700 Q960,620 1220,700" stroke="#c1121f" strokeWidth={12} fill="none" strokeDasharray="30 20" strokeDashoffset={-f * 2} opacity={eOut((k - 20) / 12)} /><path d="M1220,700 l-40,-36 M1220,700 l-52,10" stroke="#c1121f" strokeWidth={12} strokeLinecap="round" opacity={eOut((k - 20) / 12)} /></g>)}
      <Big x={960} y={120} k={k} t0={d * 0.55} size={84} color="#2a9d5c">OFFICIALLY GRADUATED!</Big></>; }
    case 'kebaya': return <>{svg(<g>
      <g transform={`translate(560,520) scale(${back((k - 6) / 16)})`}><path d="M-150,-260 Q-60,-300 0,-240 Q60,-300 150,-260 L200,80 Q0,120 -200,80 Z" fill="#fff6f0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M0,-240 L-40,60 M0,-240 L40,60" stroke="#e8b4c4" strokeWidth={6} />{Array.from({length: 26}, (_, i) => <circle key={i} cx={-170 + (i % 9) * 42} cy={-180 + Math.floor(i / 9) * 110 + (i % 2) * 20} r={10} fill="none" stroke="#e48aa6" strokeWidth={3} />)}
        {[-150, -70, 10].map((y) => <circle key={y} cx={0} cy={y} r={9} fill="#ffd166" stroke={INK} strokeWidth={3} />)}
        <path d="M-200,80 Q0,120 200,80 L220,180 Q0,220 -220,180 Z" fill="url(#kawung)" stroke={INK} strokeWidth={6} /></g>
      {['ID', 'MY', 'SG', 'TH'].map((c, i) => <FlagBox key={c} c={c} x={1080 + (i % 2) * 260} y={300 + Math.floor(i / 2) * 200} s={110} k={k} t0={30 + i * 10} />)}
      <g transform={`translate(1210,700) scale(${back((k - 70) / 14)})`}><rect x={-120} y={-50} width={240} height={100} rx={12} fill="#fffdf6" stroke={INK2} strokeWidth={5} /><text y={-6} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill={INK2}>+ BRUNEI</text><text y={34} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={22} fill="#777">5 NATIONS · 1 NOMINATION</text></g>
      <defs><pattern id="kawung" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#6b3a1f" />{[[30, 12], [30, 48], [12, 30], [48, 30]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={i < 2 ? 9 : 15} ry={i < 2 ? 15 : 9} fill="#e9c46a" stroke="#3b2210" strokeWidth={2} />)}</pattern></defs></g>)}
      <Big x={1220} y={130} k={k} t0={50} size={80} color="#2a6fdb">UNESCO · 2024</Big></>;
    case 'soji': return <>{svg(<g><rect y={620} width={W} height={460} fill="#c9a26b" />{Array.from({length: 14}, (_, i) => <line key={i} x1={i * 150} y1={620} x2={i * 150 - 200} y2={1080} stroke="#a8824f" strokeWidth={4} />)}
      <g transform={`translate(${520 + Math.sin(k * 0.12) * 120},640) rotate(${-25 + Math.sin(k * 0.12) * 20})`}><rect x={-8} y={-380} width={16} height={380} fill="#8a5a2b" stroke={INK} strokeWidth={3} /><path d="M-70,0 H70 L55,90 H-55 Z" fill="#e9c46a" stroke={INK} strokeWidth={5} /></g>
      {Array.from({length: 10}, (_, i) => <circle key={i} cx={360 + hash(i) * 340 + Math.sin(k * 0.12) * 60} cy={720 + hash(i * 3) * 60} r={6 + hash(i * 7) * 6} fill="#8a7a6a" opacity={clamp(1 - k / (d * 0.7))} />)}
      <Check x={1000} y={240} t="DESKS" k={k} t0={20} /><Check x={1000} y={350} t="FLOORS" k={k} t0={40} /><Check x={1000} y={460} t="WINDOWS" k={k} t0={60} /><Check x={1000} y={570} t="TOILETS" k={k} t0={80} /></g>)}
      <Big x={540} y={150} k={k} t0={14} size={80}>NO JANITOR!</Big><Peek c="JP" f={f} k={k} x={1760} e="happy" r={70} /></>;
    case 'suneung': return <>{svg(<g>
      <g transform={`translate(520,360) scale(${back((k - 6) / 14)})`}><path d="M-200,0 L200,0 M-30,0 L-110,-110 M-30,0 L-110,110 M140,0 L180,-50 M140,0 L180,50" stroke="#1d3557" strokeWidth={34} strokeLinecap="round" /><circle r={250} fill="none" stroke="#c1121f" strokeWidth={30} /><line x1={-176} y1={176} x2={176} y2={-176} stroke="#c1121f" strokeWidth={30} /></g>
      <Counter x={1330} y={300} v={`${Math.round(ramp(0, 500, 20) / 10) * 10},000`} label="STUDENTS · SAME DAY (APPROX.)" w={560} />
      <g transform={`translate(${lerp(2200, 1330, eOut((k - 50) / 40))},620)`}><rect x={-200} y={-90} width={400} height={110} rx={30} fill="#fff" stroke={INK} strokeWidth={6} /><rect x={-200} y={-30} width={400} height={30} fill="#1d3557" /><text y={-42} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#1d3557">POLICE</text>{[-120, 120].map((x) => <circle key={x} cx={x} cy={30} r={40} fill="#222" stroke={INK} strokeWidth={5} />)}<rect x={-50} y={-120} width={100} height={30} rx={8} fill={Math.floor(f / 8) % 2 ? '#e63946' : '#3a86ff'} stroke={INK} strokeWidth={4} /></g></g>)}
      <Big x={520} y={700} k={k} t0={30} size={64}>ALL FLIGHTS PAUSED</Big><Peek c="KR" f={f} k={k} x={1800} e="shock" r={64} /></>;
    case 'whitecap': return <>{svg(<g>
      <g transform={`translate(960,${lerp(560, 430, eOut(k / 30))}) scale(3)`}><ellipse rx={90} ry={22} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M-72,-4 Q0,-78 72,-4" fill="#fff" stroke={INK} strokeWidth={4} /><rect x={-76} y={-12} width={152} height={14} fill="#111" /><g transform="translate(0,-36)"><circle r={10} fill="#ffd166" stroke={INK} strokeWidth={2} /></g></g>
      {Array.from({length: 18}, (_, i) => { const u = eOut((k - 30 - i * 3) / 20); return <g key={i} transform={`translate(${120 + (i % 9) * 210},${900 - u * (140 + (i % 3) * 30) + Math.floor(i / 9) * 60})`} opacity={u}><ellipse rx={50} ry={12} fill="#fff" stroke={INK} strokeWidth={3} /><path d="M-40,-2 Q0,-42 40,-2" fill="#fff" stroke={INK} strokeWidth={3} /><rect x={-42} y={-8} width={84} height={8} fill="#111" /></g>; })}</g>)}
      <Big x={960} y={110} k={k} t0={20} size={80} color="#003580">1 MAY · VAPPU</Big><Peek c="FI" f={f} k={k} x={1790} e="smug" r={64} /></>;
    case 'bac': { const left = Math.max(0, 4 * 3600 - ramp(0, 4 * 3600, 10, 0.8)); const hh = Math.floor(left / 3600), mm = Math.floor((left % 3600) / 60), ss = Math.floor(left % 60);
      return <>{svg(<g><g transform={`translate(640,480) rotate(-4) scale(${back((k - 4) / 14)})`}><rect x={-300} y={-380} width={600} height={720} fill="#fffdf6" stroke={INK2} strokeWidth={6} />{Array.from({length: 14}, (_, i) => <line key={i} x1={-260} y1={-220 + i * 40} x2={260 - (i % 3) * 60} y2={-220 + i * 40} stroke="#9fb7d8" strokeWidth={3} />)}<text y={-300} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#1d3557">BAC · PHILOSOPHIE</text><text y={-250} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={28} fill="#c1121f">“IS IT ALWAYS FAIR TO BE HAPPY?”</text></g>
        <Counter x={1340} y={380} v={`${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`} label="TIME LEFT" w={460} /></g>)}
        <Big x={1340} y={620} k={k} t0={30} size={76}>4 HOURS!</Big><Peek c="FR" f={f} k={k} x={1790} e="cry" r={64} /></>; }
    case 'captoss': return <>{svg(<g><rect y={760} width={W} height={320} fill="#7cb342" />
      {Array.from({length: 16}, (_, i) => { const t = clamp((k - 10 - (i % 5) * 4) / 110); const x = 200 + i * 100 + Math.sin(i) * 40; const y = 760 - Math.sin(t * Math.PI) * (420 + (i % 4) * 90); return <g key={i} transform={`translate(${x},${y}) rotate(${k * (i % 2 ? 6 : -5)}) scale(0.6)`}><Cap f={f} /></g>; })}</g>)}
      <Big x={960} y={140} k={k} t0={20} size={96} color="#1d3557">1912 · ANNAPOLIS</Big><Peek c="US" f={f} k={k} x={1780} e="laugh" r={70} /></>;
    case 'carnation': return <>{svg(<g>{['#ffffff', '#ff8fab', '#d62828'].map((c, i) => { const u = back((k - 10 - i * 22) / 14); return <g key={i} transform={`translate(${480 + i * 480},560) scale(${u * 1.6})`}><path d="M0,0 Q6,-80 0,-170" stroke="#3f8f3f" strokeWidth={8} fill="none" /><path d="M0,-60 q40,-20 60,10 q-40,4 -60,-10" fill="#5fae5a" stroke={INK} strokeWidth={3} /><g transform="translate(0,-190)">{Array.from({length: 10}, (_, j) => <path key={j} d="M0,0 L-18,-40 L-6,-34 L0,-48 L6,-34 L18,-40 Z" fill={c} stroke={INK} strokeWidth={3} transform={`rotate(${j * 36})`} />)}<circle r={14} fill={c} stroke={INK} strokeWidth={3} /></g>
        <text y={70} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>{['FIRST', 'MIDDLE', 'LAST'][i]}</text></g>; })}</g>)}
      <Big x={960} y={110} k={k} t0={80} size={70} color="#1d3557">OXFORD · SUBFUSC</Big><Peek c="UK" f={f} k={k} x={1800} e="smug" r={60} /></>;
    case 'nalanda': return <>{svg(<g>
      <g transform={`translate(560,450) rotate(-3) scale(${back((k - 6) / 14)})`}><rect x={-280} y={-220} width={560} height={420} rx={40} fill="#b87333" stroke={INK} strokeWidth={8} /><rect x={-250} y={-190} width={500} height={360} rx={26} fill="#c8844a" />{Array.from({length: 9}, (_, i) => <path key={i} d={`M-220,${-150 + i * 38} ${Array.from({length: 22}, (_, j) => `q10,${(j + i) % 2 ? -10 : 10} 20,0`).join(' ')}`} stroke="#6b3a1f" strokeWidth={4} fill="none" />)}<circle cx={0} cy={-260} r={40} fill="#b87333" stroke={INK} strokeWidth={6} /></g>
      <g opacity={eOut((k - 30) / 14)}><circle cx={1180} cy={640} r={22} fill="#e31d1d" stroke={INK} strokeWidth={5} /><text x={1180} y={710} textAnchor="middle" fontFamily="Lilita" fontSize={38} fill={INK2}>SUMATRA</text>
        <circle cx={1560} cy={300} r={22} fill="#ff9933" stroke={INK} strokeWidth={5} /><text x={1560} y={250} textAnchor="middle" fontFamily="Lilita" fontSize={38} fill={INK2}>NALANDA</text>
        <path d={`M1180,640 Q1250,320 1560,300`} stroke="#c1121f" strokeWidth={10} fill="none" strokeDasharray={`${ramp(0, 700, 40, 0.4)} 2000`} /></g></g>)}
      <Big x={560} y={120} k={k} t0={20} size={76}>9TH CENTURY</Big><Peek c="IN" f={f} k={k} x={1800} e="happy" r={60} /></>;
    case 'ui1849': return <>{svg(<g><g transform={`translate(760,${lerp(1100, 760, eOut(k / 30))})`}><Building /></g>
      <Counter x={1480} y={420} v={`${Math.round(ramp(1849, 2026, 20, 0.7))}`} label="YEARS OF GRADUATES" w={420} /></g>)}
      <Big x={760} y={150} k={k} t0={14} size={96} color="#c1121f">SINCE 1849</Big><Peek c="ID" f={f} k={k} x={1790} e="proud" r={64} acc={['mortarboard']} /></>;
    case 'kihajar': return <>{svg(<g>
      <g transform={`translate(560,460) rotate(-4) scale(${back((k - 6) / 14)})`}><rect x={-230} y={-260} width={460} height={500} rx={20} fill="#fffdf6" stroke={INK2} strokeWidth={7} /><rect x={-230} y={-260} width={460} height={110} rx={20} fill="#d62828" /><text y={-180} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill="#fff">MEI</text><text y={110} textAnchor="middle" fontFamily="Lilita" fontSize={300} fill={INK2}>2</text></g>
      <g transform={`translate(1360,420) scale(${back((k - 40) / 14)})`}><path d="M-380,-70 H380 L340,0 L380,70 H-380 L-340,0 Z" fill="#1d4e89" stroke={INK} strokeWidth={6} /><text y={18} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#ffd166">TUT WURI HANDAYANI</text></g>
      <text x={1360} y={560} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={INK2} opacity={eOut((k - 60) / 12)}>“FROM BEHIND, GIVE ENCOURAGEMENT”</text></g>)}
      <Big x={1360} y={180} k={k} t0={20} size={70} color="#c1121f">HARDIKNAS</Big><Peek c="ID" f={f} k={k} x={1800} e="sad" r={60} acc={['mortarboard']} /></>;
    case 'colombo': return <>{svg(<g>
      <FlagBox c="ID" x={330} y={430} s={150} k={k} t0={6} /><FlagBox c="AU" x={1590} y={430} s={150} k={k} t0={14} />
      <path d="M440,370 Q960,40 1480,370" stroke="#1d3557" strokeWidth={8} fill="none" strokeDasharray="24 18" strokeDashoffset={-f * 2} opacity={eOut((k - 20) / 10)} />
      {(() => { const t = clamp(((k - 20) % 120) / 120); const x = lerp(440, 1480, t), y = 370 - Math.sin(t * Math.PI) * 250; return <g transform={`translate(${x},${y}) rotate(${lerp(-30, 30, t)})`}><path d="M-50,0 H50 M-10,0 L-36,-34 M-10,0 L-36,34 M34,0 L46,-14 M34,0 L46,14" stroke="#c1121f" strokeWidth={12} strokeLinecap="round" /></g>; })()}
      <Counter x={960} y={640} v={`${Math.round(ramp(0, 200, 30)).toLocaleString('en-US')},000`} label="INDONESIAN ALUMNI (APPROX.)" w={560} /></g>)}
      <Big x={960} y={110} k={k} t0={20} size={80} color="#2a6fdb">SINCE 1953</Big></>;
    case 'bahasa': return <>{svg(<g><rect x={260} y={140} width={1400} height={620} rx={10} fill="#2f5d3a" stroke="#8a5a2b" strokeWidth={22} />
      {[['Selamat pagi!', 'Good morning!'], ['Terima kasih!', 'Thank you!'], ['Selamat wisuda!', 'Happy graduation!']].map(([a, b], i) => <g key={i} opacity={eOut((k - 14 - i * 24) / 12)}><text x={340} y={300 + i * 170} fontFamily="Lilita" fontSize={76} fill="#fff">{a}</text><text x={1000} y={300 + i * 170} fontFamily="Lilita" fontSize={56} fill="#ffd166">= {b}</text></g>)}</g>)}
      <Peek c="AU" f={f} k={k} x={1790} e="laugh" r={64} /></>;
  }
  return null;
};
export const MapScene: React.FC<{s: any; f: number}> = () => null;
// ---------------------------------------------------------------- exterior: campus gate with bouquet stalls
const Palm: React.FC<{x: number; y: number; s?: number; f: number; storm: number}> = ({x, y, s = 1, f, storm}) => <g transform={`translate(${x},${y}) scale(${s}) rotate(${Math.sin(f * 0.05 + x) * (storm ? 6 : 1.5)})`}><path d="M0,0 Q10,-150 34,-300" stroke="#7a5230" strokeWidth={22} fill="none" /><g transform="translate(34,-300)">{[-160, -120, -70, -25, 20, 65].map((a, i) => <path key={i} d="M0,0 q80,-40 160,16 q-80,-18 -160,-16 Z" fill="#3f9a4a" stroke={INK} strokeWidth={3} transform={`rotate(${a + Math.sin(f * 0.08 + i) * (storm ? 10 : 3)})`} />)}</g></g>;
export const Ext: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, storm = s.p.tod === 'storm' ? 1 : 0;
  const z = 1 + 0.1 * eIO(k / Math.max(1, d)); const flash = storm && (Math.floor(k / 6) % 23 === 4 || Math.floor(k / 6) % 31 === 9) ? 1 : 0;
  return <AbsoluteFill style={{overflow: 'hidden', background: storm ? '#1a2238' : '#8fd0ff'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 62%'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="exsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={storm ? '#141a30' : '#5fb4f0'} /><stop offset="1" stopColor={storm ? '#3a4466' : '#d8f0ff'} /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#exsky)" />{!storm && <circle cx={1580} cy={200} r={80} fill="#fff1c1" />}
        {storm > 0 && Array.from({length: 6}, (_, i) => <ellipse key={i} cx={((i * 380 + k * 0.6) % 2300) - 200} cy={120 + (i % 3) * 60} rx={260} ry={70} fill="#2a3150" opacity={0.9} />)}
        <g transform="translate(960,740)"><Building w={900} /></g>
        <Palm x={150} y={800} f={f} storm={storm} /><Palm x={1780} y={800} s={0.9} f={f} storm={storm} />
        <rect y={800} width={W} height={280} fill={storm ? '#56606e' : '#9aa5ae'} />
        {/* gate */}
        <g transform="translate(960,820)"><rect x={-520} y={-330} width={60} height={330} fill="#d9cbb0" stroke={INK} strokeWidth={6} /><rect x={460} y={-330} width={60} height={330} fill="#d9cbb0" stroke={INK} strokeWidth={6} />
          <rect x={-540} y={-400} width={1080} height={90} rx={12} fill="#7a1d2b" stroke={INK} strokeWidth={6} /><text y={-340} textAnchor="middle" fontFamily="Lilita" fontSize={54} fill="#ffd166">KAMPUS · WISUDA 2026</text></g>
        {/* bouquet stalls */}
        {Array.from({length: 8}, (_, i) => { const x = 140 + i * 235; if (x > 420 && x < 1500) return null; return <g key={i} transform={`translate(${x},940)`}><rect x={-100} y={-40} width={200} height={110} fill="#8a5a2b" stroke={INK} strokeWidth={5} /><path d="M-120,-160 H120 L100,-110 H-100 Z" fill={i % 2 ? '#d62828' : '#f4f1ea'} stroke={INK} strokeWidth={5} />{[-60, 0, 60].map((bx, j) => <g key={j} transform={`translate(${bx},-50) scale(0.42)`}><Bouquet f={f + i * 13 + j * 7} kind={(i + j) % 3 ? 'flower' : 'snack'} /></g>)}</g>; })}
        {storm > 0 && <Rain f={f} n={260} w={W} h={H} sp={26} wind={-8} op={0.7} />}
      </svg>
    </div>
    {flash > 0 && <AbsoluteFill style={{background: 'rgba(230,240,255,.55)'}} />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 45%, rgba(25,8,0,.4) 100%)'}} />
    {s.p.title && <div style={{position: 'absolute', left: 0, right: 0, top: 60, display: 'flex', justifyContent: 'center', opacity: eOut(k / 16), transform: `translateY(${(1 - eOut(k / 22)) * -60}px)`}}>
      <div style={{padding: '14px 40px', borderRadius: 18, background: 'linear-gradient(180deg,#fff8e8,#f3e2bf)', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 56, color: '#c1121f', boxShadow: `0 8px 0 ${INK}`}}>🎓 {s.p.title} 💐</div>
    </div>}
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- the trek: Australia's taxi from the airport through the storm
const Car: React.FC<{f: number; spin?: number}> = ({f, spin = 1}) => <g>
  <path d="M-260,-40 Q-270,-120 -170,-140 Q-110,-260 40,-250 Q170,-240 230,-130 Q290,-110 290,-40 Z" fill="#2a9df4" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  <path d="M-130,-140 Q-90,-220 20,-224 L20,-140 Z M50,-224 Q150,-216 196,-140 L50,-140 Z" fill="#cdeaff" stroke={INK} strokeWidth={5} />
  <rect x={-60} y={-290} width={120} height={40} rx={8} fill="#ffd166" stroke={INK} strokeWidth={5} /><text y={-261} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill={INK}>TAXI</text>
  <rect x={250} y={-110} width={40} height={26} rx={6} fill="#ffe27a" stroke={INK} strokeWidth={4} />
  {[-160, 170].map((x) => <g key={x} transform={`translate(${x},-30)`}><circle r={62} fill="#222" stroke={INK} strokeWidth={6} /><circle r={28} fill="#aaa" stroke={INK} strokeWidth={4} />{Array.from({length: 5}, (_, i) => <line key={i} x1={0} y1={0} x2={24} y2={0} stroke="#555" strokeWidth={5} transform={`rotate(${i * 72 + f * 9 * spin})`} />)}</g>)}
  <g transform="translate(-80,-200) scale(0.62)"><Bouquet f={f} /></g>
</g>;
const Monas: React.FC = () => <g><rect x={-60} y={-40} width={120} height={40} fill="#3a2a40" /><path d="M-16,-40 L-8,-330 H8 L16,-40 Z" fill="#3a2a40" /><path d="M-14,-330 Q0,-380 14,-330 Z" fill="#ffd166" /></g>;
export const Trek: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const tr = optAt(f, 'trek', s0, s1); const st = (tr.v as number) || 1; const tk = f - (tr.at > 0 ? tr.at : s0);
  const z = st === 1 ? lerp(1.0, 1.08, eIO(k / 400)) : lerp(1.2, 1.28, eIO(tk / 400));
  const walk = f * 9; const bump = Math.abs(Math.sin(f * 0.5)) * 3;
  const dx = 960, dy = 820 - bump; const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1026'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${dx}px 760px`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="stsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141a30" /><stop offset="1" stopColor="#4a4a6a" /></linearGradient><linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffe8a3" stopOpacity="0.6" /><stop offset="1" stopColor="#ffe8a3" stopOpacity="0" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#stsky)" />
        <g transform={`translate(${-(walk * 0.15) % 900},0)`}>{Array.from({length: 4}, (_, i) => <g key={i} transform={`translate(${i * 900 + 300},700)`}>{i % 2 === 0 ? <Monas /> : null}{Array.from({length: 5}, (_, j) => <rect key={j} x={-400 + j * 170 + (i % 2) * 60} y={-120 - ((j * 53 + i * 31) % 4) * 70} width={120} height={400} fill="#2a2440" />)}{Array.from({length: 14}, (_, j) => <rect key={'w' + j} x={-380 + (j % 7) * 120} y={-60 - Math.floor(j / 7) * 70} width={22} height={22} fill="#ffd27a" opacity={0.7} />)}</g>)}</g>
        <path d="M0,720 Q480,690 960,710 T1920,700 V1080 H0 Z" fill="#3a4a3a" />
        <rect y={940} width={W} height={140} fill="#4a4f5e" />
        <g transform={`translate(${-(walk) % 240},0)`}>{Array.from({length: 11}, (_, i) => <rect key={i} x={i * 240} y={1000} width={120} height={10} fill="#fff" opacity={0.7} />)}</g>
        {Array.from({length: 8}, (_, i) => <ellipse key={i} cx={((i * 300 - walk) % 2400 + 2400) % 2400 - 200} cy={1050} rx={80} ry={8} fill="#a0c4ff" opacity={0.35} />)}
        {st === 2 && <g transform={`translate(${lerp(2100, 1560, eOut(tk / 140))},940) rotate(-2)`}><rect x={-6} y={-220} width={12} height={220} fill="#5a3a1e" /><rect x={-170} y={-280} width={340} height={100} rx={10} fill="#1d6b3a" stroke="#fff" strokeWidth={6} /><text y={-215} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#fff">KAMPUS · 2 km</text></g>}
        <path d={`M${dx + 280},${dy - 130} L${dx + 1000},${dy - 260} L${dx + 1000},${dy + 40} Z`} fill="url(#beam)" />
      </svg>
      <div style={{position: 'absolute', left: dx - 400, top: dy - 520, width: 800, height: 700}}><svg width={800} height={700} style={{position: 'absolute', overflow: 'visible'}}><g transform="translate(400,600)"><Car f={f} /></g></svg></div>
      <Char a={{c: GUEST, x: dx + 60, y: dy - 96, r: 48, e: (lastL && lastL.spk === GUEST && f < lastL.end + 10 ? 'smug' : 'calm') as Expr, look: 1}} f={f} ex={{lively: 1, shadow: false}} />
    </div>
    <svg width={W} height={H} style={{position: 'absolute'}}><Rain f={f} n={300} w={W} h={H} sp={30} wind={-10} op={0.75} /></svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 35%, rgba(0,0,15,.6) 100%)'}} />
    <div style={{position: 'absolute', left: 50, bottom: 50, padding: '12px 26px', borderRadius: 14, background: 'rgba(10,16,40,.85)', border: '3px solid #a0e7ff', fontFamily: 'Lilita', fontSize: 40, color: '#a0e7ff', letterSpacing: 2, opacity: clamp(1 - (k - 150) / 20), transform: `translateY(${(1 - eOut(k / 24)) * 60}px)`}}>MEANWHILE · ON THE AIRPORT ROAD</div>
    <div style={{position: 'absolute', right: 40, top: 40, padding: '10px 22px', borderRadius: 14, background: 'rgba(255,248,232,.95)', border: `4px solid ${INK}`, fontFamily: 'Lilita', fontSize: 34, color: INK}}>⛈ TROPICAL STORM · 🚕 {Math.round(42 + Math.sin(f * 0.05) * 3)} km/h · 💐 BOUQUET SAFE</div>
    {lastL && lastL.spk === GUEST && lastL.start >= s0 && <Bubble l={lastL} f={f} x={(dx + 60 - 960) * z + 960} y={(dy - 220 - 760) * z + 760} />}
    <Narration f={f} />
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- hall door
export const Porch: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const op = eOut((k - 10) / 46); const lastL = lineAt(f);
  const gSpk = lastL && lastL.spk === GUEST && f < lastL.end + 10;
  const hL = lastL && lastL.spk === HOST && lastL.start >= s.start ? lastL : null;
  const eH: Expr = hL ? (hL.o.expr || 'shock') : k < 120 ? 'shock' : 'cry';
  const z = 1 + 0.04 * clamp(k / 700);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#141a30'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><radialGradient id="spill" cx="0.3" cy="0.6" r="0.6"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.75" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
        <rect width={W} height={H} fill="#1a2238" />
        <rect x={0} y={0} width={900} height={880} fill="#efe4cc" stroke={INK} strokeWidth={6} /><rect x={0} y={0} width={900} height={60} fill="#7a1d2b" />
        <rect x={300} y={140} width={420} height={740} fill="#ffcf7a" stroke={INK} strokeWidth={8} />
        <g transform="translate(510,110)"><rect x={-90} y={-26} width={180} height={52} rx={8} fill="#26262f" stroke={INK} strokeWidth={4} /><text y={12} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#ffd166">AULA</text></g>
        <g transform={`translate(300,140) scale(${1 - op * 0.85},1)`}><rect width={420} height={740} fill="#8a5a2b" stroke={INK} strokeWidth={6} /><g transform="translate(210,250)">{[0, 90].map((a) => <ellipse key={a} rx={90} ry={36} fill="#a8733c" stroke="#5e3b1a" strokeWidth={5} transform={`rotate(${a})`} />)}<circle r={16} fill="#ffd166" stroke={INK} strokeWidth={3} /></g></g>
        <path d="M0,880 H1920 V1080 H0 Z" fill="#5a606e" /><ellipse cx={600} cy={950} rx={700 * op} ry={150 * op} fill="url(#spill)" />
        <rect x={1000} y={0} width={920} height={880} fill="#1b2640" /><path d="M1000,700 Q1400,640 1920,690 V880 H1000 Z" fill="#2f3a2f" />
        <g transform="translate(1680,840) scale(0.7)"><Car f={0} spin={0} /></g>
        <Rain f={f} n={160} w={W} h={H} sp={26} wind={-5} op={0.6} />
      </svg>
      <Char a={{c: HOST, x: 520, y: 760, r: 128, e: eH, look: 1}} f={f} ex={{dy: (1 - op) * 30, acc: ['mortarboard']}} />
      <Char a={{c: GUEST, x: 1250, y: 770, r: 128, e: (gSpk ? 'happy' : 'calm') as Expr, look: -1}} f={f} ex={{acc: [...(ACC[GUEST] || []), 'drops'], rot: -4}} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><g transform={`translate(1060,${780 + Math.sin(f * 0.06) * 4}) rotate(-14) scale(0.9)`}><Bouquet f={f} /></g></svg>
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 60%, rgba(0,0,0,0) 40%, rgba(0,0,20,.5) 100%)'}} />
    {lastL && lastL.start >= s.start && (lastL.spk === GUEST || lastL.spk === HOST) && <Bubble l={lastL} f={f} x={((lastL.spk === GUEST ? 1250 : 520) - 960) * z + 960} y={((lastL.spk === GUEST ? 770 : 760) - 160 - 540) * z + 540} />}
  </AbsoluteFill>;
};
