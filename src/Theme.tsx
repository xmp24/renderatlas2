// Super Bowl party: living room with a giant TV, snack table, video-call backgrounds
import React from 'react';
import {INK, Flag} from './Chars';
import {clamp, eOut, lerp, hash, Snow, Rain} from './Core';

export const THEME = {listTitle: 'SUPER BOWL PARTY 🏈', listItem: '☝ Foam finger', wet: ['snowcap'], notCancel: [] as string[], hotline: [] as string[]};
const fmt = (mins: number) => { const h = Math.floor(mins / 60) % 24; const m = Math.floor(mins % 60); let hh = h % 12; if (hh === 0) hh = 12; return `${hh}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
const star = (cx: number, cy: number, r: number) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.382 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; };
export const Star: React.FC<{x: number; y: number; r: number; c?: string; sw?: number}> = ({x, y, r, c = '#ffd166', sw = 3}) => <path d={star(x, y, r)} fill={c} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
export const Football: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => <g transform={`scale(${s}) rotate(${rot})`}><path d="M-60,0 Q0,-44 60,0 Q0,44 -60,0 Z" fill="#8b4513" stroke={INK} strokeWidth={5} /><path d="M-30,-20 Q-40,0 -30,20 M30,-20 Q40,0 30,20" stroke="#fff" strokeWidth={4} fill="none" /><path d="M-20,0 H20" stroke="#fff" strokeWidth={4} />{[-12, -4, 4, 12].map((x) => <path key={x} d={`M${x},-6 V6`} stroke="#fff" strokeWidth={3} />)}</g>;
export const Field: React.FC<{w: number; h: number; f: number; mode?: string}> = ({w, h, f, mode = 'game'}) => <g>
  <rect width={w} height={h} fill="#2f8f3a" />{Array.from({length: 11}, (_, i) => <rect key={i} x={(i * w) / 11} width={w / 22} height={h} fill="#2a8034" />)}
  {Array.from({length: 10}, (_, i) => <line key={i} x1={((i + 0.5) * w) / 10} y1={0} x2={((i + 0.5) * w) / 10} y2={h} stroke="#fff" strokeWidth={2.5} opacity={0.75} />)}
  <rect width={w * 0.07} height={h} fill="#1d3557" /><rect x={w * 0.93} width={w * 0.07} height={h} fill="#c1121f" />
  {mode === 'game' && <g>{Array.from({length: 8}, (_, i) => <circle key={i} cx={((f * (1 + (i % 3) * 0.3) + i * 70) % (w * 0.8)) + w * 0.1} cy={h * (0.2 + (i % 4) * 0.2)} r={h * 0.045} fill={i % 2 ? '#1d3557' : '#c1121f'} stroke="#fff" strokeWidth={2} />)}
    <ellipse cx={(f * 2.4) % w} cy={h * 0.5 - Math.abs(Math.sin(f * 0.05)) * h * 0.3} rx={h * 0.04} ry={h * 0.025} fill="#8b4513" stroke="#fff" strokeWidth={1.5} /></g>}
</g>;
const Pennant: React.FC<{x: number; y: number; c1: string; c2: string; t: string; rot?: number; f: number}> = ({x, y, c1, c2, t, rot = 0, f}) => <g transform={`translate(${x},${y}) rotate(${rot + Math.sin(f * 0.04 + x) * 2})`}><path d="M0,0 L180,40 L0,80 Z" fill={c1} stroke={INK} strokeWidth={4} /><rect x={-8} y={-4} width={14} height={88} rx={4} fill={c2} stroke={INK} strokeWidth={3} /><text x={60} y={48} fontFamily="Lilita" fontSize={22} fill="#fff">{t}</text></g>;
const FoamStand: React.FC<{f: number; bloom: number}> = ({f, bloom}) => <g>
  <path d="M-40,0 L0,-110 L40,0 M0,-110 V0" stroke="#3b3b44" strokeWidth={8} fill="none" strokeLinecap="round" />
  {bloom > 0 && <g transform={`translate(0,${-120 - (1 - eOut(bloom)) * 100}) scale(${0.6 + 0.4 * eOut(bloom)}) rotate(${Math.sin(f * 0.08) * 6})`} opacity={clamp(bloom * 2)}>
    <path d="M-60,40 Q-70,-40 -40,-60 L-40,-160 Q-40,-190 -14,-190 Q12,-190 12,-160 L12,-80 Q40,-90 60,-60 Q70,-20 60,40 Z" fill="#ffd166" stroke={INK} strokeWidth={6} /><text x={0} y={10} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#c1121f">#1</text></g>}
  {bloom <= 0 && <g transform="translate(60,-130) rotate(8)"><line x1={-44} y1={30} x2={-14} y2={8} stroke="#6b4423" strokeWidth={2} /><rect x={-14} y={-24} width={186} height={44} rx={6} fill="#fffdf6" stroke={INK} strokeWidth={3} /><text x={79} y={5} textAnchor="middle" fontFamily="Lilita" fontSize={20} fill="#1d3557">FOAM FINGER HERE ☝</text></g>}
</g>;
const BigTV: React.FC<{f: number; mode: string; m: number}> = ({f, mode, m}) => <g>
  <rect x={-250} y={-160} width={500} height={300} rx={14} fill="#15151c" stroke={INK} strokeWidth={8} />
  <svg x={-236} y={-146} width={472} height={272} viewBox="0 0 472 272">
    {mode === 'pre' && <g><rect width={472} height={272} fill="#1d3557" /><g transform="translate(236,110)"><Football s={1.2} rot={-15} /></g><text x={236} y={210} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#ffd166">PREGAME SHOW</text><text x={236} y={250} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill="#fff">KICKOFF 6:30 PM</text></g>}
    {(mode === 'game' || mode === 'final') && <g><Field w={472} h={272} f={f} mode={mode === 'game' ? 'game' : 'none'} /><rect x={10} y={226} width={300} height={36} rx={6} fill="#111" /><text x={160} y={251} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#fff">{mode === 'final' ? 'HOME 31 · AWAY 27 · FINAL' : `HOME ${Math.min(31, Math.floor((m - 1110) / 9))} · AWAY ${Math.min(27, Math.floor((m - 1110) / 11))} · ${m < 1200 ? '1Q' : m < 1250 ? 'HALFTIME' : m < 1290 ? '3Q' : '4Q'}`}</text></g>}
    {mode === 'off' && <g><rect width={472} height={272} fill="#15151c" /><text x={236} y={146} textAnchor="middle" fontFamily="Lilita" fontSize={32} fill="#555">NO SIGNAL</text></g>}
    <rect width={472} height={272} fill="url(#tvglare)" />
  </svg>
  <rect x={-40} y={140} width={80} height={24} fill="#2b2b33" stroke={INK} strokeWidth={4} />
</g>;
export const SetBack: React.FC<{f: number; s: any; md: any; bloom: number; door: number; flick: number; chip: boolean; clock: {m: number; flash: number}}> = ({f, md, door, flick, chip, clock}) => {
  const dark = clamp(md.night * 0.6 + md.lonely + md.storm + md.party * 0.3 + md.warm * 0.3);
  const {m, flash} = clock;
  const hA = ((m / 60) % 12) * 30, mA = (m % 60) * 6;
  const storm = md.storm > 0.5;
  const sky = storm ? '#1a2240' : dark > 0.4 ? '#14203f' : '#a9cdef';
  const lightsOn = md.lonely > 0.5 ? 0.45 : 1;
  const mode = storm || flick ? 'off' : m < 18 * 60 + 30 ? 'pre' : m < 22 * 60 ? 'game' : md.party > 0.5 || md.warm > 0.5 ? 'game' : 'final';
  return <svg width={2400} height={1350} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a6a4a" /><stop offset="1" stopColor="#5a4430" /></linearGradient>
      <linearGradient id="tvglare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.18" /><stop offset="0.4" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <pattern id="check" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#2f8f3a" /><rect width="80" height="40" fill="#2a8034" /><line x1="0" y1="0" x2="80" y2="0" stroke="#fff" strokeWidth="3" opacity="0.8" /></pattern>
    </defs>
    {/* wall: navy with stripes */}
    <rect width={2400} height={900} fill="#2b4a7a" />{Array.from({length: 30}, (_, i) => <rect key={i} x={i * 80} width={40} height={900} fill="#29466f" />)}
    <rect y={640} width={2400} height={260} fill="#e8e1d0" /><rect y={630} width={2400} height={16} fill="#c1121f" stroke={INK} strokeWidth={3} />
    {Array.from({length: 24}, (_, i) => <rect key={'p' + i} x={30 + i * 100} y={670} width={70} height={190} rx={6} fill="none" stroke="#cbbfa6" strokeWidth={5} />)}
    <rect y={890} width={2400} height={460} fill="url(#floorg)" />
    {Array.from({length: 30}, (_, i) => <line key={'fl' + i} x1={i * 90 - 300} y1={890} x2={i * 120 - 900} y2={1350} stroke="#4a3624" strokeWidth={3} opacity={0.5} />)}
    <rect x={200} y={1000} width={2000} height={330} rx={30} fill="#1d3557" opacity={0.75} /><rect x={230} y={1020} width={1940} height={290} rx={22} fill="none" stroke="#fff" strokeWidth={6} opacity={0.6} />
    {/* window: snowy suburban street */}
    <g transform="translate(150,170)">
      <rect x={-18} y={-18} width={456} height={476} rx={10} fill="#f4efe1" stroke={INK} strokeWidth={7} />
      <svg x={0} y={0} width={420} height={440} viewBox="0 0 420 440"><rect width={420} height={440} fill={sky} />
        {dark > 0.4 && !storm && <circle cx={320} cy={80} r={30} fill="#f6f1d5" opacity={0.9} />}
        {[[40, 250, '#c1121f'], [200, 230, '#457b9d'], [330, 260, '#e9c46a']].map(([x, y, c], i) => <g key={i}><rect x={x as number} y={y as number} width={90} height={110} fill={c as string} stroke={INK} strokeWidth={3} /><path d={`M${(x as number) - 10},${y} L${(x as number) + 45},${(y as number) - 50} L${(x as number) + 100},${y} Z`} fill="#fff" stroke={INK} strokeWidth={3} /><rect x={(x as number) + 30} y={(y as number) + 40} width={30} height={30} fill={dark > 0.4 ? '#ffd27a' : '#bde0fe'} /></g>)}
        <rect y={360} width={420} height={80} fill="#eef4fb" />
        <Snow f={f} n={storm ? 120 : 24} w={420} h={440} sp={storm ? 4 : 0.9} wind={storm ? -3 : 0.3} size={storm ? 1.2 : 0.8} />
      </svg>
      <rect x={202} y={0} width={16} height={440} fill="#f4efe1" stroke={INK} strokeWidth={3} /><rect x={0} y={212} width={420} height={16} fill="#f4efe1" stroke={INK} strokeWidth={3} />
      <rect x={-40} y={440} width={500} height={26} rx={5} fill="#f4efe1" stroke={INK} strokeWidth={6} />
    </g>
    {/* trophy shelf + pennants */}
    <g transform="translate(660,450)">
      <rect x={-20} y={-20} width={400} height={440} rx={10} fill="#5a3a22" stroke={INK} strokeWidth={6} />{[100, 220, 340].map((y) => <rect key={y} x={0} y={y} width={360} height={14} fill="#8a5a2b" stroke={INK} strokeWidth={3} />)}
      <g transform="translate(90,70)"><Football s={0.8} rot={-20} /></g><g transform="translate(250,60)"><path d="M-30,30 h60 l-10,-20 h-40 Z M-8,10 V-40 M8,10 V-40" stroke={INK} strokeWidth={4} fill="#c0c0c8" /><ellipse cx={0} cy={-52} rx={26} ry={16} fill="#c0c0c8" stroke={INK} strokeWidth={4} transform="rotate(-30 0 -52)" /></g>
      <g transform="translate(70,190)"><path d="M-30,0 Q-36,-40 -20,-52 V-100 Q-20,-116 -6,-116 Q8,-116 8,-100 V-60 Q24,-66 32,-50 Q38,-20 30,0 Z" fill="#ffd166" stroke={INK} strokeWidth={4} /></g>
      <g transform="translate(250,190)"><rect x={-60} y={-70} width={120} height={70} rx={8} fill="#fff" stroke={INK} strokeWidth={4} /><text y={-26} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#c1121f">GO TEAM!</text></g>
      <g transform="translate(180,320)"><Football s={1} rot={10} /></g>
    </g>
    <Pennant x={1080} y={360} c1="#c1121f" c2="#1d3557" t="GO!" rot={-8} f={f} /><Pennant x={1080} y={480} c1="#1d3557" c2="#c1121f" t="#1" rot={6} f={f} />
    {/* clock (football) */}
    <g transform="translate(1250,250)">
      <path d="M-150,0 Q0,-110 150,0 Q0,110 -150,0 Z" fill="#8b4513" stroke={INK} strokeWidth={8} />
      <circle r={78} fill="#fffdf6" stroke="#1d3557" strokeWidth={10} />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-64} x2={0} y2={-54} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={8} x2={0} y2={-38} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${hA})`} />
      <line x1={0} y1={10} x2={0} y2={-58} stroke="#c1121f" strokeWidth={6} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={9} fill={INK} />
      {chip && <g transform={`translate(0,150) scale(${1 + flash * 0.2})`}><rect x={-100} y={-26} width={200} height={52} rx={14} fill={INK} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={flash > 0.2 ? '#ffd166' : '#7ef0b0'}>{fmt(m)}</text></g>}
    </g>
    <g transform="translate(1560,130) rotate(-2)"><rect x={-210} y={-38} width={420} height={76} rx={12} fill="#fffdf6" stroke={INK} strokeWidth={5} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill="#c1121f">SUPER BOWL PARTY!</text><g transform="translate(-180,-26)"><Football s={0.35} rot={-20} /></g><g transform="translate(180,-26)"><Football s={0.35} rot={20} /></g></g>
    {/* front door */}
    <g transform="translate(1660,250)">
      <rect x={-16} y={-16} width={292} height={656} fill="#e8e1d0" stroke={INK} strokeWidth={6} />
      <rect width={260} height={624} fill={storm ? '#0f1630' : '#1b2a4a'} />
      {door > 0 && <svg x={0} y={0} width={260} height={624}><Snow f={f} n={60} w={260} h={624} sp={storm ? 5 : 1.5} wind={-2} size={1} /></svg>}
      <g transform={`scale(${1 - door * 0.82},1)`}>
        <rect width={260} height={624} fill="#c1121f" stroke={INK} strokeWidth={6} />
        <rect x={30} y={30} width={200} height={250} rx={8} fill="none" stroke="#8a0d18" strokeWidth={8} /><rect x={30} y={320} width={200} height={260} rx={8} fill="none" stroke="#8a0d18" strokeWidth={8} />
        <circle cx={226} cy={320} r={13} fill="#d4a24a" stroke={INK} strokeWidth={4} />
        <g transform="translate(130,160)"><Football s={1.3} rot={-25} /></g>
      </g>
    </g>
    {/* giant TV on the right wall */}
    <g transform="translate(2140,520)"><BigTV f={f} mode={mode} m={m} /></g>
    {/* string lights */}
    <path d={`M0,40 ${Array.from({length: 13}, (_, i) => `Q${i * 200 + 100},${110} ${(i + 1) * 200},40`).join(' ')}`} stroke="#2b2b2b" strokeWidth={4} fill="none" />
    {Array.from({length: 48}, (_, i) => { const x = i * 50 + 25; const ph = (x % 200) / 200; const y = 40 + Math.sin(ph * Math.PI) * 52; const on = (flick ? 0 : 1) * lightsOn * (0.75 + 0.25 * Math.sin(f * 0.05 + i * 2.1)) * (md.lonely > 0.5 && i % 2 ? 0.1 : 1); const col = ['#ff6b6b', '#ffffff', '#6fa8ff'][i % 3]; return <g key={i}><circle cx={x} cy={y + 10} r={22} fill={col} opacity={on * 0.25} /><ellipse cx={x} cy={y + 10} rx={8} ry={12} fill={col} opacity={0.3 + on * 0.7} stroke={INK} strokeWidth={2} /></g>; })}
    {/* bean bags + cooler */}
    <g transform="translate(2040,1100)"><rect x={-90} y={-60} width={180} height={90} rx={14} fill="#1d3557" stroke={INK} strokeWidth={5} /><rect x={-90} y={-70} width={180} height={24} rx={8} fill="#fff" stroke={INK} strokeWidth={4} /><text y={0} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#fff">SODA</text></g>
    {Array.from({length: 13}, (_, i) => <g key={i} transform={`translate(${300 + i * 150},700)`}><path d="M-46,200 V20 Q0,-20 46,20 V200" fill="#1d3557" stroke={INK} strokeWidth={5} /><path d="M-30,40 Q0,14 30,40 V120 H-30 Z" fill="#c1121f" stroke={INK} strokeWidth={3} /><Star x={0} y={74} r={14} c="#fff" sw={2} /></g>)}
  </svg>;
};
export const SetFront: React.FC<{f: number; md: any; bloom: number}> = ({f, md, bloom}) => {
  const steam = md.lonely > 0.5 || md.storm > 0.5 ? 0 : 1;
  return <svg width={2400} height={1350} style={{position: 'absolute', left: 0, top: 0}}>
    <path d="M240,900 H2010 L2060,960 H190 Z" fill="url(#check)" stroke={INK} strokeWidth={6} />
    <rect x={190} y={958} width={1870} height={120} fill="url(#check)" stroke={INK} strokeWidth={6} />
    <path d={`M190,1078 ${Array.from({length: 24}, () => `q39,22 78,0`).join(' ')}`} fill="#2a8034" stroke={INK} strokeWidth={5} />
    <rect x={240} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} /><rect x={1980} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} />
    {Array.from({length: 12}, (_, i) => { const x = 330 + i * 140; if (x > 980 && x < 1560) return null; return <g key={i} transform={`translate(${x},930)`}><path d="M-16,0 L-20,-56 H20 L16,0 Z" fill={['#c1121f', '#1d3557'][i % 2]} stroke={INK} strokeWidth={3} /><ellipse cy={-56} rx={20} ry={5} fill="#fff" stroke={INK} strokeWidth={2} /><line x1={6} y1={-56} x2={14} y2={-80} stroke="#fff" strokeWidth={4} /></g>; })}
    {/* 8-layer dip in a football dish */}
    <g transform="translate(1330,915)"><path d="M-170,0 Q0,-110 170,0 Q0,60 -170,0 Z" fill="#8b4513" stroke={INK} strokeWidth={6} />{['#6b3f1d', '#fff2cc', '#7cb342', '#ffb703', '#e63946', '#fff', '#2f8f3a', '#f4a261'].map((c, i) => <path key={i} d={`M${-150 + i * 6},${-8 - i * 7} Q0,${-96 + i * 8} ${150 - i * 6},${-8 - i * 7}`} stroke={c} strokeWidth={7} fill="none" />)}<path d="M-20,-60 H20 M-12,-66 V-54 M0,-66 V-54 M12,-66 V-54" stroke="#fff" strokeWidth={4} /></g>
    <g transform="translate(1560,930)"><FoamStand f={f} bloom={bloom} /></g>
    {/* wings */}
    <g transform="translate(720,915)"><ellipse rx={160} ry={34} fill="#fff" stroke={INK} strokeWidth={5} />{Array.from({length: 11}, (_, i) => <g key={i} transform={`translate(${-120 + (i % 6) * 48},${-14 - Math.floor(i / 6) * 22}) rotate(${-30 + i * 17})`}><path d="M-22,6 Q-26,-14 -6,-18 Q16,-20 22,-4 Q24,12 4,14 Z" fill="#d9480f" stroke={INK} strokeWidth={3} /><path d="M-10,-6 q8,-6 16,0" stroke="#ffb703" strokeWidth={3} fill="none" /></g>)}{steam > 0 && [0, 1].map((i) => <path key={i} d={`M${-40 + i * 80},-50 q-14,-24 0,-48 q14,-24 0,-48`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.3 + 0.3 * Math.sin(f * 0.08 + i * 2)} />)}</g>
    <g transform="translate(1740,915)"><ellipse rx={100} ry={26} fill="#f4d35e" stroke={INK} strokeWidth={5} />{Array.from({length: 9}, (_, i) => <path key={i} d={`M${-70 + i * 17},-4 l12,-24 l12,24 Z`} fill="#f9c74f" stroke={INK} strokeWidth={2} />)}<circle cx={-20} cy={-14} r={8} fill="#43aa8b" /><circle cx={24} cy={-12} r={7} fill="#f94144" /></g>
    <g transform="translate(430,918)"><rect x={-80} y={-26} width={160} height={30} fill="#fff" stroke={INK} strokeWidth={4} /><rect x={-74} y={-56} width={148} height={30} fill="#f4f1ea" stroke={INK} strokeWidth={4} /><text y={-35} textAnchor="middle" fontFamily="Lilita" fontSize={18} fill="#c1121f">PIZZA</text></g>
    {[420, 760, 1420, 1760].map((x, i) => <g key={i} transform={`translate(${x},1200)`}><rect x={-60} y={-130} width={120} height={180} rx={14} fill="#1d3557" stroke={INK} strokeWidth={5} /><rect x={-42} y={-110} width={84} height={120} rx={8} fill="#c1121f" stroke={INK} strokeWidth={3} /><Star x={0} y={-50} r={22} c="#fff" sw={3} /></g>)}
  </svg>;
};
// ---------------------------------------------------------------- call backgrounds
const PW = 880, PH = 600;
const Palm: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => <g transform={`translate(${x},${y}) scale(${s})`}><path d="M0,0 Q10,-120 30,-240" stroke="#8a5a2b" strokeWidth={18} fill="none" /><g transform={`translate(30,-240) rotate(${Math.sin(f * 0.05) * 4})`}>{[-150, -110, -60, -20, 20, 60].map((a, i) => <path key={i} d="M0,0 Q60,-30 120,10 Q60,-10 0,0 Z" fill="#3f8f3f" stroke={INK} strokeWidth={3} transform={`rotate(${a})`} />)}</g></g>;
const SoccerBall: React.FC<{r: number}> = ({r}) => <g><circle r={r} fill="#fff" stroke={INK} strokeWidth={4} /><path d={`M0,${-r * 0.35} L${r * 0.33},${-r * 0.1} L${r * 0.2},${r * 0.3} L${-r * 0.2},${r * 0.3} L${-r * 0.33},${-r * 0.1} Z`} fill={INK} /></g>;
export const CallBG: React.FC<{c: string; f: number}> = ({c, f}) => {
  const sun = <g><circle cx={720} cy={110} r={64} fill="#ffd166" /><circle cx={720} cy={110} r={90 + 6 * Math.sin(f * 0.1)} fill="#ffd166" opacity={0.25} /></g>;
  switch (c) {
    case 'UK': return <g><rect width={PW} height={PH} fill="#5a3a22" />{Array.from({length: 18}, (_, i) => <rect key={i} x={i * 50} width={22} height={PH} fill="#4a2e1a" />)}
      <g transform="translate(560,60)"><rect width={260} height={220} fill="#7d8ea0" stroke={INK} strokeWidth={6} /><Rain f={f} n={40} w={260} h={220} sp={14} wind={-3} op={0.7} /></g>
      <rect y={440} width={PW} height={160} fill="#3b2414" /><g transform="translate(640,420)"><path d="M-30,0 V-90 H30 V0 Z" fill="#f4a261" opacity={0.85} stroke={INK} strokeWidth={4} /><ellipse cy={-90} rx={30} ry={8} fill="#fff" /></g>
      <g transform={`translate(200,180) rotate(${Math.sin(f * 0.06) * 8})`}><path d="M-90,0 Q0,-70 90,0 Q0,70 -90,0 Z" fill="#f4f1ea" stroke={INK} strokeWidth={5} /><path d="M-40,0 H40" stroke="#c1121f" strokeWidth={5} /></g><text x={200} y={300} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#ffd166">RUGBY 🏉</text></g>;
    case 'BR': return <g><rect width={PW} height={PH} fill="#8fd3ff" />{sun}<path d="M420,330 Q460,120 520,110 Q560,120 580,250 Q620,200 660,330 Z" fill="#3f7d4f" stroke={INK} strokeWidth={4} /><rect y={320} width={PW} height={70} fill="#1d8fc4" /><rect y={380} width={PW} height={220} fill="#f4d58d" /><Palm x={110} y={470} f={f} />
      <g transform={`translate(${600 + Math.sin(f * 0.07) * 60},${470 - Math.abs(Math.sin(f * 0.14)) * 120})`}><SoccerBall r={44} /></g>
      <g transform="translate(700,170)"><rect x={-110} y={-50} width={220} height={100} rx={10} fill="#fff" stroke={INK} strokeWidth={4} /><text y={-6} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#009c3b">★★★★★</text><text y={34} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill={INK}>5 WORLD CUPS</text></g></g>;
    case 'MX': return <g><rect width={PW} height={PH} fill="#f4a261" />{sun}<rect y={360} width={PW} height={240} fill="#8a6a2b" />{Array.from({length: 5}, (_, i) => <g key={i} transform={`translate(${80 + i * 170},420)`}><rect x={-10} y={-60} width={20} height={80} fill="#5a3a1e" /><circle cy={-110} r={70} fill="#3f7d3a" stroke={INK} strokeWidth={4} />{[0, 1, 2].map((j) => <ellipse key={j} cx={-30 + j * 30} cy={-90 - (j % 2) * 20} rx={12} ry={16} fill="#4f6b2a" stroke={INK} strokeWidth={2} />)}</g>)}
      <g transform="translate(640,480)"><path d="M-110,0 Q-110,90 0,90 Q110,90 110,0 Z" fill="#5a2e16" stroke={INK} strokeWidth={6} /><ellipse rx={110} ry={26} fill="#7cb342" stroke={INK} strokeWidth={5} /></g></g>;
    case 'CA': return <g><rect width={PW} height={PH} fill="#cfe4f2" /><rect y={330} width={PW} height={270} fill="#2f8f3a" />{Array.from({length: 12}, (_, i) => <line key={i} x1={i * 80} y1={330} x2={i * 80 - 60} y2={600} stroke="#fff" strokeWidth={3} opacity={0.7} />)}
      <g transform="translate(700,330)"><path d="M0,0 V-160 M-60,-160 V-260 M60,-160 V-260 M-60,-160 H60" stroke="#ffd166" strokeWidth={10} fill="none" /></g>
      <g transform="translate(200,170)"><rect x={-110} y={-56} width={220} height={112} rx={10} fill="#fff" stroke={INK} strokeWidth={4} /><text y={-12} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#d52b1e">3 DOWNS</text><text y={30} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill={INK}>12 PLAYERS</text></g><Snow f={f} n={30} w={PW} h={PH} sp={1} wind={0.3} /></g>;
    case 'AU': return <g><rect width={PW} height={PH} fill="#9be3ff" />{sun}<rect y={300} width={PW} height={100} fill="#00b4d8" /><rect y={390} width={PW} height={210} fill="#ffe8a3" />{Array.from({length: 6}, (_, i) => <path key={i} d={`M${((i * 160 + f * 2) % 1000) - 100},${330 + (i % 2) * 20} q40,-24 80,0 t80,0`} stroke="#fff" strokeWidth={6} fill="none" />)}
      <g transform="translate(620,180)"><rect x={-130} y={-60} width={260} height={120} rx={14} fill="#fff" stroke={INK} strokeWidth={5} /><text y={-6} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#e85d04">MONDAY 9 AM</text><text y={38} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill={INK}>SUMMER IN FEBRUARY ☀</text></g>
      <g transform={`translate(200,470) rotate(${Math.sin(f * 0.05) * 10})`}><path d="M-60,0 Q0,-44 60,0 Q0,44 -60,0 Z" fill="#c1121f" stroke={INK} strokeWidth={4} /></g></g>;
    case 'IN': return <g><rect width={PW} height={PH} fill="#8ecae6" />{sun}<rect y={320} width={PW} height={280} fill="#5fa05a" /><ellipse cx={440} cy={460} rx={300} ry={80} fill="#c9b27a" stroke={INK} strokeWidth={3} />
      {[300, 580].map((x) => <g key={x} transform={`translate(${x},440)`}>{[-14, 0, 14].map((d) => <rect key={d} x={d - 4} y={-80} width={8} height={80} fill="#f4f1ea" stroke={INK} strokeWidth={2} />)}<rect x={-18} y={-86} width={36} height={6} fill="#c1121f" /></g>)}
      <g transform="translate(700,170)"><rect x={-110} y={-56} width={220} height={112} rx={10} fill="#fff" stroke={INK} strokeWidth={4} /><text y={-12} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill="#138808">TEST MATCH</text><text y={30} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill={INK}>DAY 3 of 5</text></g></g>;
  }
  return <rect width={PW} height={PH} fill="#334" />;
};
