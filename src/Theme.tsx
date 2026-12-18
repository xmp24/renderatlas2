// Indonesia's graduation (wisuda): campus hall, LED ceremony screen, reserved chairs, batik table; video-call backgrounds
import React from 'react';
import {INK, Flag} from './Chars';
import {clamp, eOut, lerp, hash, Snow, Rain} from './Core';

export const THEME = {listTitle: 'WISUDA GUEST LIST 🎓', listItem: '💐 Bouquet', wet: ['drops'], notCancel: [] as string[], hotline: [] as string[]};
const fmt = (mins: number) => { const h = Math.floor(mins / 60) % 24; const m = Math.floor(mins % 60); let hh = h % 12; if (hh === 0) hh = 12; return `${hh}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
const star = (cx: number, cy: number, r: number) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.382 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; };
export const Star: React.FC<{x: number; y: number; r: number; c?: string; sw?: number}> = ({x, y, r, c = '#ffd166', sw = 3}) => <path d={star(x, y, r)} fill={c} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
// graduation cap (front view), tassel side -1 left / 1 right
export const Cap: React.FC<{s?: number; rot?: number; side?: number; f?: number}> = ({s = 1, rot = 0, side = -1, f = 0}) => <g transform={`scale(${s}) rotate(${rot})`}>
  <path d="M-42,4 Q0,22 42,4 L40,-22 Q0,-10 -40,-22 Z" fill="#16161d" stroke={INK} strokeWidth={4} />
  <path d="M0,-58 L84,-30 L0,-2 L-84,-30 Z" fill="#26262f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  <circle cx={0} cy={-30} r={5} fill="#ffd166" stroke={INK} strokeWidth={2} />
  <g transform={`translate(${side * 70},-30) rotate(${Math.sin(f * 0.08) * 6})`}><path d={`M${-side * 70},0 L0,0 L0,40`} stroke="#ffd166" strokeWidth={4} fill="none" /><path d="M-7,36 H7 L9,62 H-9 Z" fill="#ffd166" stroke={INK} strokeWidth={2} /></g>
</g>;
export const Bouquet: React.FC<{s?: number; f?: number; kind?: string}> = ({s = 1, f = 0, kind = 'flower'}) => <g transform={`scale(${s}) rotate(${Math.sin(f * 0.05) * 3})`}>
  <path d="M-70,-40 L0,120 L70,-40 Z" fill={kind === 'snack' ? '#ffd166' : '#f8f1e4'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  <path d="M-70,-40 L0,120 L-20,-40 Z" fill={kind === 'snack' ? '#f4a261' : '#ff9eb5'} opacity={0.7} />
  {kind === 'flower' ? [[-40, -70, '#e63946'], [0, -92, '#ffffff'], [40, -70, '#e63946'], [-18, -50, '#ffd166'], [22, -48, '#ff7aa2'], [-56, -36, '#ffffff'], [58, -38, '#ffffff']].map(([x, y, c], i) => <g key={i} transform={`translate(${x},${y})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-13} rx={10} ry={14} fill={c as string} stroke={INK} strokeWidth={2.5} transform={`rotate(${a})`} />)}<circle r={7} fill="#ffb703" stroke={INK} strokeWidth={2} /></g>)
    : [[-40, -66, '#e63946', 'CHIPS'], [8, -88, '#2a9d8f', 'CHOCO'], [44, -60, '#1d3557', 'WAFER']].map(([x, y, c, t], i) => <g key={i} transform={`translate(${x},${y}) rotate(${(i - 1) * 12})`}><rect x={-26} y={-34} width={52} height={68} rx={6} fill={c as string} stroke={INK} strokeWidth={3} /><text y={6} textAnchor="middle" fontFamily="Lilita" fontSize={13} fill="#fff">{t}</text></g>)}
  <path d="M-18,60 Q0,78 18,60 L26,90 L0,76 L-26,90 Z" fill="#c1121f" stroke={INK} strokeWidth={3} />
</g>;
const Bunting: React.FC<{y: number; f: number; n?: number; x0?: number; dx?: number}> = ({y, f, n = 24, x0 = 0, dx = 100}) => <g>
  <path d={`M${x0},${y} ${Array.from({length: n}, (_, i) => `Q${x0 + i * dx + dx / 2},${y + 34} ${x0 + (i + 1) * dx},${y}`).join(' ')}`} stroke="#3b2b20" strokeWidth={3} fill="none" />
  {Array.from({length: n * 2}, (_, i) => { const x = x0 + i * dx / 2 + dx / 4; const yy = y + Math.sin(((x - x0) % dx) / dx * Math.PI) * 30; return <path key={i} d={`M${x - 18},${yy} L${x + 18},${yy} L${x},${yy + 40} Z`} fill={i % 2 ? '#ffffff' : '#d62828'} stroke={INK} strokeWidth={2} transform={`rotate(${Math.sin(f * 0.05 + i) * 4} ${x} ${yy})`} />; })}
</g>;
const Chair: React.FC<{s?: number; tag?: boolean}> = ({s = 1, tag = true}) => <g transform={`scale(${s})`}>
  <path d="M-46,0 V-130 Q-46,-150 -26,-150 H26 Q46,-150 46,-130 V0" fill="#8d1c2c" stroke={INK} strokeWidth={5} />
  <rect x={-54} y={-14} width={108} height={30} rx={8} fill="#a8263a" stroke={INK} strokeWidth={5} />
  <rect x={-44} y={16} width={10} height={60} fill="#2b2b33" /><rect x={34} y={16} width={10} height={60} fill="#2b2b33" />
  {tag && <g transform="translate(0,-92) rotate(-4)"><rect x={-40} y={-16} width={80} height={32} rx={4} fill="#fffdf6" stroke={INK} strokeWidth={3} /><text y={6} textAnchor="middle" fontFamily="Lilita" fontSize={14} fill="#c1121f">RESERVED</text></g>}
</g>;
const LedScreen: React.FC<{f: number; mode: string}> = ({f, mode}) => <g>
  <rect x={-250} y={-170} width={500} height={320} rx={14} fill="#15151c" stroke={INK} strokeWidth={8} />
  <svg x={-236} y={-156} width={472} height={292} viewBox="0 0 472 292">
    <rect width={472} height={292} fill={mode === 'off' ? '#101016' : '#5b0f1d'} />
    {mode === 'pre' && <g><g transform="translate(236,120)"><Cap s={1.1} f={f} /></g><text x={236} y={200} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill="#ffd166">WISUDA 2026</text><text x={236} y={250} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#fff">UPACARA · 09:00</text></g>}
    {mode === 'cer' && <g><text x={236} y={40} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#ffd166">PEMANGGILAN WISUDAWAN</text>
      <svg x={20} y={56} width={432} height={226}>{Array.from({length: 14}, (_, i) => { const y = ((i * 40 - f * 0.7) % 560 + 560) % 560 - 20; return <g key={i} transform={`translate(0,${y})`}><rect width={432} height={32} rx={6} fill={i % 2 ? '#7a1a2b' : '#6a1524'} /><text x={14} y={23} fontFamily="Fredoka" fontWeight={700} fontSize={19} fill="#fff">{['A. PRATAMA, S.T.', 'B. LESTARI, S.E.', 'C. NUGROHO, S.Kom', 'D. SARI, S.Psi', 'E. WIBOWO, S.H.', 'F. HANDAYANI, S.Pd', 'G. SANTOSO, S.T.'][i % 7]}</text><text x={410} y={23} textAnchor="end" fontFamily="Lilita" fontSize={18} fill="#7ef0b0">✔</text></g>; })}</svg></g>}
    {mode === 'fin' && <g><text x={236} y={130} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill="#fff">TERIMA KASIH</text><text x={236} y={185} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#ffd166">UPACARA SELESAI</text></g>}
    {mode === 'party' && <g><text x={236} y={120} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill="#ffd166">SELAMAT,</text><text x={236} y={180} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill="#fff">INDONESIA! 🎓</text>{Array.from({length: 18}, (_, i) => <circle key={i} cx={(i * 53 + f * 2) % 472} cy={240 + Math.sin(f * 0.1 + i) * 20} r={6} fill={['#ffd166', '#fff', '#e63946'][i % 3]} />)}</g>}
    {mode === 'off' && <text x={236} y={156} textAnchor="middle" fontFamily="Lilita" fontSize={32} fill="#555">NO SIGNAL</text>}
    <rect width={472} height={292} fill="url(#tvglare)" />
  </svg>
  <rect x={-40} y={150} width={80} height={24} fill="#2b2b33" stroke={INK} strokeWidth={4} />
</g>;
export const SetBack: React.FC<{f: number; s: any; md: any; bloom: number; door: number; flick: number; chip: boolean; clock: {m: number; flash: number}}> = ({f, md, door, flick, chip, clock}) => {
  const dark = clamp(md.night * 0.4 + md.lonely * 0.6 + md.storm + md.party * 0.2 + md.warm * 0.3);
  const {m, flash} = clock;
  const hA = ((m / 60) % 12) * 30, mA = (m % 60) * 6;
  const storm = md.storm > 0.5;
  const sky = storm ? '#2a3550' : dark > 0.5 ? '#f2a65a' : '#8fd0ff';
  const lightsOn = md.lonely > 0.5 ? 0.45 : 1;
  const mode = storm || flick ? 'off' : md.party > 0.5 || md.warm > 0.5 ? 'party' : m < 9 * 60 ? 'pre' : m < 12 * 60 + 30 ? 'cer' : 'fin';
  return <svg width={2400} height={1350} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9a6b3f" /><stop offset="1" stopColor="#6a4528" /></linearGradient>
      <linearGradient id="tvglare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.16" /><stop offset="0.4" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <pattern id="kawung" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#6b3a1f" />{[[30, 12], [30, 48], [12, 30], [48, 30]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={i < 2 ? 9 : 15} ry={i < 2 ? 15 : 9} fill="#e9c46a" stroke="#3b2210" strokeWidth={2} />)}<circle cx={30} cy={30} r={3} fill="#3b2210" /></pattern>
      <pattern id="wallp" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#7a2232" /><path d="M60,10 L80,60 L60,110 L40,60 Z" fill="#83283a" /></pattern>
    </defs>
    {/* wall: maroon damask with gold pilasters */}
    <rect width={2400} height={900} fill="url(#wallp)" />
    {[90, 590, 1180, 1560, 2350].map((x) => <rect key={x} x={x - 18} y={0} width={36} height={900} fill="#c89b3c" stroke={INK} strokeWidth={3} opacity={0.9} />)}
    <rect y={640} width={2400} height={260} fill="#efe4cc" /><rect y={630} width={2400} height={22} fill="url(#kawung)" stroke={INK} strokeWidth={3} />
    {Array.from({length: 24}, (_, i) => <rect key={'p' + i} x={30 + i * 100} y={676} width={70} height={186} rx={6} fill="none" stroke="#d5c6a4" strokeWidth={5} />)}
    <rect y={890} width={2400} height={460} fill="url(#floorg)" />
    {Array.from({length: 30}, (_, i) => <line key={'fl' + i} x1={i * 90 - 300} y1={890} x2={i * 120 - 900} y2={1350} stroke="#4a3020" strokeWidth={3} opacity={0.45} />)}
    <path d="M300,1350 L700,900 H1700 L2100,1350 Z" fill="#a51d2d" opacity={0.85} /><path d="M360,1350 L730,920 H1670 L2040,1350" fill="none" stroke="#ffd166" strokeWidth={6} opacity={0.7} />
    {/* window: tropical campus, rain in the storm */}
    <g transform="translate(150,170)">
      <rect x={-18} y={-18} width={456} height={476} rx={10} fill="#f4efe1" stroke={INK} strokeWidth={7} />
      <svg x={0} y={0} width={420} height={440} viewBox="0 0 420 440"><rect width={420} height={440} fill={sky} />
        {!storm && <circle cx={320} cy={80} r={34} fill="#fff4c2" opacity={0.95} />}
        <rect x={40} y={210} width={340} height={150} fill="#f1e3c8" stroke={INK} strokeWidth={3} /><path d="M20,215 L210,130 L400,215 Z" fill="#b5462e" stroke={INK} strokeWidth={3} />
        {[80, 150, 220, 290].map((x) => <rect key={x} x={x} y={250} width={40} height={60} fill="#5a8fb8" stroke={INK} strokeWidth={2} />)}
        <g transform={`translate(60,360) rotate(${Math.sin(f * 0.04) * (storm ? 7 : 2)})`}><path d="M0,0 Q6,-90 16,-170" stroke="#7a5230" strokeWidth={12} fill="none" />{[-140, -100, -50, -10, 30, 70].map((a, i) => <path key={i} d="M16,-170 q50,-30 100,10 q-50,-12 -100,-10 Z" fill="#3f9a4a" stroke={INK} strokeWidth={2} transform={`rotate(${a} 16 -170)`} />)}</g>
        <rect y={360} width={420} height={80} fill="#5fae5a" />
        {storm && <Rain f={f} n={90} w={420} h={440} sp={22} wind={-5} op={0.8} />}
      </svg>
      <rect x={202} y={0} width={16} height={440} fill="#f4efe1" stroke={INK} strokeWidth={3} /><rect x={0} y={212} width={420} height={16} fill="#f4efe1" stroke={INK} strokeWidth={3} />
      <rect x={-40} y={440} width={500} height={26} rx={5} fill="#f4efe1" stroke={INK} strokeWidth={6} />
    </g>
    {/* photo wall: memories of 4 years */}
    <g transform="translate(660,440)">
      <rect x={-20} y={-20} width={420} height={420} rx={10} fill="#5a3a22" stroke={INK} strokeWidth={6} />
      {[[0, 0, 'MABA 2022', '#8fd0ff'], [200, 0, 'KKN 2025', '#9ad18b'], [0, 200, 'SKRIPSI ✔', '#ffd6a5'], [200, 200, 'SIDANG ✔', '#f4b6c2']].map(([x, y, t, c], i) => <g key={i} transform={`translate(${x},${y}) rotate(${[-3, 2, 2, -2][i]})`}><rect width={180} height={180} fill="#fffdf6" stroke={INK} strokeWidth={4} /><rect x={12} y={12} width={156} height={120} fill={c as string} />
        <circle cx={90} cy={86} r={34} fill="#fff" stroke={INK} strokeWidth={3} /><rect x={56} y={52} width={68} height={34} fill="#e31d1d" /><path d={`M56,86 h68`} stroke={INK} strokeWidth={2} />{i > 1 && <g transform="translate(90,50) scale(0.42)"><Cap f={f} /></g>}<circle cx={80} cy={84} r={4} fill={INK} /><circle cx={100} cy={84} r={4} fill={INK} />
        <text x={90} y={160} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill={INK}>{t}</text></g>)}
    </g>
    <Bunting y={340} f={f} n={2} x0={1100} dx={60} />
    {/* banner */}
    <g transform="translate(860,120)"><path d="M-330,-60 H330 L300,0 L330,60 H-330 L-300,0 Z" fill="#d62828" stroke={INK} strokeWidth={6} /><text y={-6} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill="#fff">WISUDA SARJANA 2026</text><text y={38} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#ffd166">SELAMAT &amp; SUKSES</text></g>
    {/* mortarboard clock */}
    <g transform="translate(1250,250)">
      <path d="M0,-150 L170,-90 L0,-30 L-170,-90 Z" fill="#26262f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <circle r={88} fill="#fffdf6" stroke="#26262f" strokeWidth={12} />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-72} x2={0} y2={-60} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={8} x2={0} y2={-42} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${hA})`} />
      <line x1={0} y1={10} x2={0} y2={-64} stroke="#c1121f" strokeWidth={6} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={9} fill={INK} />
      <g transform={`translate(150,-90) rotate(${Math.sin(f * 0.07) * 8})`}><path d="M0,0 V80" stroke="#ffd166" strokeWidth={6} /><path d="M-10,76 H10 L13,116 H-13 Z" fill="#ffd166" stroke={INK} strokeWidth={3} /></g>
      {chip && <g transform={`translate(0,160) scale(${1 + flash * 0.2})`}><rect x={-100} y={-26} width={200} height={52} rx={14} fill={INK} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={flash > 0.2 ? '#ffd166' : '#7ef0b0'}>{fmt(m)}</text></g>}
    </g>
    {/* hall door */}
    <g transform="translate(1660,250)">
      <rect x={-16} y={-16} width={292} height={656} fill="#c89b3c" stroke={INK} strokeWidth={6} />
      <rect width={260} height={624} fill={storm ? '#1a2238' : '#ffe9b8'} />
      {door > 0 && <svg x={0} y={0} width={260} height={624}>{storm ? <Rain f={f} n={50} w={260} h={624} sp={22} wind={-3} op={0.8} /> : <rect width={260} height={624} fill="#ffd27a" opacity={0.4} />}</svg>}
      <g transform={`scale(${1 - door * 0.82},1)`}>
        <rect width={260} height={624} fill="#8a5a2b" stroke={INK} strokeWidth={6} />
        <rect x={30} y={30} width={200} height={250} rx={8} fill="none" stroke="#5e3b1a" strokeWidth={8} /><rect x={30} y={320} width={200} height={260} rx={8} fill="none" stroke="#5e3b1a" strokeWidth={8} />
        <g transform="translate(130,155)">{[0, 90].map((a) => <ellipse key={a} rx={60} ry={24} fill="#a8733c" stroke="#5e3b1a" strokeWidth={4} transform={`rotate(${a})`} />)}<circle r={12} fill="#ffd166" stroke={INK} strokeWidth={3} /></g>
        <circle cx={226} cy={320} r={13} fill="#d4a24a" stroke={INK} strokeWidth={4} />
      </g>
      <g transform="translate(130,-50)"><rect x={-90} y={-26} width={180} height={52} rx={8} fill="#26262f" stroke={INK} strokeWidth={4} /><text y={12} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#ffd166">AULA</text></g>
    </g>
    {/* LED ceremony screen */}
    <g transform="translate(2140,520)"><LedScreen f={f} mode={mode} /></g>
    {/* red-white bunting + warm lights */}
    <Bunting y={22} f={f} />
    {Array.from({length: 48}, (_, i) => { const x = i * 50 + 25; const on = (flick ? 0 : 1) * lightsOn * (0.75 + 0.25 * Math.sin(f * 0.05 + i * 2.1)) * (md.lonely > 0.5 && i % 2 ? 0.1 : 1); return <circle key={i} cx={x} cy={84 + (i % 2) * 6} r={12} fill="#ffd27a" opacity={on * 0.35} />; })}
    {/* rows of empty reserved chairs */}
    {Array.from({length: 13}, (_, i) => <g key={i} transform={`translate(${300 + i * 150},860)`}><Chair s={0.85} /></g>)}
  </svg>;
};
export const SetFront: React.FC<{f: number; md: any; bloom: number}> = ({f, md, bloom}) => {
  return <svg width={2400} height={1350} style={{position: 'absolute', left: 0, top: 0}}>
    <path d="M240,900 H2010 L2060,960 H190 Z" fill="url(#kawung)" stroke={INK} strokeWidth={6} />
    <rect x={190} y={958} width={1870} height={120} fill="url(#kawung)" stroke={INK} strokeWidth={6} />
    <path d={`M190,1078 ${Array.from({length: 24}, () => `q39,22 78,0`).join(' ')}`} fill="#c1121f" stroke={INK} strokeWidth={5} />
    <rect x={240} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} /><rect x={1980} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} />
    {/* diploma tubes */}
    {[330, 470].map((x, i) => <g key={x} transform={`translate(${x},905) rotate(${i ? 8 : -10})`}><rect x={-18} y={-80} width={36} height={80} rx={6} fill="#26262f" stroke={INK} strokeWidth={4} /><rect x={-20} y={-86} width={40} height={14} rx={4} fill="#ffd166" stroke={INK} strokeWidth={3} /></g>)}
    {/* framed diploma */}
    <g transform="translate(720,915) rotate(-3)"><rect x={-110} y={-120} width={220} height={120} fill="#c89b3c" stroke={INK} strokeWidth={5} /><rect x={-96} y={-108} width={192} height={96} fill="#fffdf6" /><text y={-74} textAnchor="middle" fontFamily="Lilita" fontSize={20} fill="#c1121f">IJAZAH</text><text y={-46} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={16} fill={INK}>INDONESIA, S.Kom</text><circle cx={66} cy={-28} r={12} fill="#d62828" /></g>
    {/* kue lapis + klepon plates */}
    <g transform="translate(1000,925)"><ellipse rx={120} ry={28} fill="#fff" stroke={INK} strokeWidth={5} />{Array.from({length: 4}, (_, i) => <g key={i} transform={`translate(${-75 + i * 50},-22)`}>{[0, 1, 2, 3, 4, 5].map((j) => <rect key={j} x={-20} y={-j * 6} width={40} height={6} fill={j % 2 ? '#f4f1ea' : '#d62828'} stroke={INK} strokeWidth={1} />)}</g>)}</g>
    <g transform="translate(1330,925)"><ellipse rx={110} ry={26} fill="#7cb342" stroke={INK} strokeWidth={5} />{Array.from({length: 9}, (_, i) => <circle key={i} cx={-70 + (i % 5) * 34} cy={-12 - Math.floor(i / 5) * 18} r={14} fill="#43aa5b" stroke={INK} strokeWidth={2} />)}{Array.from({length: 14}, (_, i) => <circle key={'c' + i} cx={-80 + i * 12} cy={-6 - (i % 3) * 8} r={2.5} fill="#fff" />)}</g>
    {/* bouquet stand */}
    <g transform="translate(1560,930)">
      <path d="M-40,0 L0,-110 L40,0 M0,-110 V0" stroke="#3b3b44" strokeWidth={8} fill="none" strokeLinecap="round" />
      {bloom > 0 && <g transform={`translate(0,${-150 - (1 - eOut(bloom)) * 100}) scale(${0.6 + 0.5 * eOut(bloom)})`} opacity={clamp(bloom * 2)}><Bouquet f={f} /></g>}
      {bloom <= 0 && <g transform="translate(60,-130) rotate(8)"><line x1={-44} y1={30} x2={-14} y2={8} stroke="#6b4423" strokeWidth={2} /><rect x={-14} y={-24} width={196} height={44} rx={6} fill="#fffdf6" stroke={INK} strokeWidth={3} /><text x={84} y={5} textAnchor="middle" fontFamily="Lilita" fontSize={20} fill="#c1121f">BOUQUET HERE 💐</text></g>}
    </g>
    <g transform="translate(1800,915)"><Bouquet s={0.5} f={f + 40} kind="snack" /></g>
    {[420, 760, 1420, 1760].map((x, i) => <g key={i} transform={`translate(${x},1230)`}><Chair s={1.15} /></g>)}
  </svg>;
};
// ---------------------------------------------------------------- call backgrounds
const PW = 880, PH = 600;
const Book: React.FC<{x: number; y: number; c: string; w?: number}> = ({x, y, c, w = 120}) => <rect x={x} y={y} width={w} height={26} rx={4} fill={c} stroke={INK} strokeWidth={3} />;
const Sign: React.FC<{x: number; y: number; a: string; b: string; c?: string; w?: number}> = ({x, y, a, b, c = '#c1121f', w = 260}) => <g transform={`translate(${x},${y})`}><rect x={-w / 2} y={-56} width={w} height={112} rx={12} fill="#fff" stroke={INK} strokeWidth={4} /><text y={-10} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill={c}>{a}</text><text y={32} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill={INK}>{b}</text></g>;
export const CallBG: React.FC<{c: string; f: number}> = ({c, f}) => {
  switch (c) {
    case 'JP': return <g><rect width={PW} height={PH} fill="#f3ead2" /><rect x={120} y={60} width={520} height={250} fill="#2f5d3a" stroke="#8a5a2b" strokeWidth={14} /><text x={380} y={170} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill="#fff">そうじ TIME</text><text x={380} y={240} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#ffd166">CLEANING 15:30</text>
      <rect y={430} width={PW} height={170} fill="#c9a26b" />{[140, 420, 700].map((x) => <g key={x} transform={`translate(${x},470)`}><rect x={-80} y={-40} width={160} height={20} fill="#d9b37a" stroke={INK} strokeWidth={3} /><rect x={-70} y={-20} width={10} height={70} fill="#555" /><rect x={60} y={-20} width={10} height={70} fill="#555" /></g>)}
      <g transform={`translate(${740 + Math.sin(f * 0.15) * 30},420) rotate(${-20 + Math.sin(f * 0.15) * 15})`}><rect x={-6} y={-200} width={12} height={200} fill="#8a5a2b" /><path d="M-40,0 H40 L30,60 H-30 Z" fill="#e9c46a" stroke={INK} strokeWidth={4} /></g></g>;
    case 'KR': return <g><rect width={PW} height={PH} fill="#dfe6ee" /><rect x={60} y={50} width={760} height={90} rx={10} fill="#1d3557" /><text x={440} y={110} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#fff">수능 SUNEUNG 2026</text>
      <g transform="translate(700,250)"><circle r={60} fill="#fff" stroke={INK} strokeWidth={5} /><line x1={0} y1={0} x2={0} y2={-40} stroke={INK} strokeWidth={6} transform={`rotate(${f * 0.5})`} /><line x1={0} y1={0} x2={28} y2={0} stroke={INK} strokeWidth={6} /></g>
      <g transform="translate(200,250)"><path d="M-60,0 L60,0 M-10,0 L-40,-40 M-10,0 L-40,40 M40,0 L55,-20 M40,0 L55,20" stroke="#1d3557" strokeWidth={10} strokeLinecap="round" /><circle r={70} fill="none" stroke="#c1121f" strokeWidth={10} /><line x1={-50} y1={50} x2={50} y2={-50} stroke="#c1121f" strokeWidth={10} /></g>
      <rect y={420} width={PW} height={180} fill="#b08a5a" />{[120, 320, 520, 720].map((x) => <g key={x} transform={`translate(${x},450)`}><rect x={-70} y={-20} width={140} height={22} fill="#d9b37a" stroke={INK} strokeWidth={3} /><rect x={-40} y={-30} width={80} height={10} fill="#fff" stroke={INK} strokeWidth={2} /></g>)}</g>;
    case 'FI': return <g><rect width={PW} height={PH} fill="#bfe3ff" /><circle cx={720} cy={100} r={56} fill="#ffe27a" /><rect y={380} width={PW} height={220} fill="#cfd8e3" />{[0, 1, 2].map((i) => <rect key={i} x={60 + i * 260} y={180} width={200} height={200} fill={['#e9c46a', '#f4f1ea', '#a8dadc'][i]} stroke={INK} strokeWidth={4} />)}
      {Array.from({length: 7}, (_, i) => <g key={i} transform={`translate(${80 + i * 120},${150 + Math.sin(f * 0.06 + i) * 12})`}><line x1={0} y1={0} x2={0} y2={90} stroke="#555" strokeWidth={2} /><ellipse rx={26} ry={32} fill={['#ffffff', '#003580', '#ffffff', '#ffd166'][i % 4]} stroke={INK} strokeWidth={3} /></g>)}
      <g transform="translate(440,520)"><ellipse rx={90} ry={22} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M-70,-4 Q0,-70 70,-4" fill="#fff" stroke={INK} strokeWidth={4} /><rect x={-74} y={-12} width={148} height={14} fill="#111" /><circle cx={0} cy={-6} r={8} fill="#ffd166" stroke={INK} strokeWidth={2} /></g>
      <Sign x={700} y={300} a="VAPPU · 1 MAY" b="CAPS ON!" c="#003580" /></g>;
    case 'US': return <g><rect width={PW} height={PH} fill="#2a1f4f" />{Array.from({length: 26}, (_, i) => <circle key={i} cx={hash(i) * PW} cy={hash(i * 3) * 380} r={3 + hash(i * 5) * 4} fill={['#ff4d8d', '#7ef0b0', '#ffd166', '#6fa8ff'][i % 4]} opacity={0.5 + 0.5 * Math.sin(f * 0.2 + i)} />)}
      <g transform="translate(440,70)"><line x1={0} y1={-70} x2={0} y2={0} stroke="#aaa" strokeWidth={3} /><circle cy={40} r={48} fill="#c0c0c8" stroke={INK} strokeWidth={4} />{Array.from({length: 8}, (_, i) => <rect key={i} x={-40 + (i % 4) * 20} y={14 + Math.floor(i / 4) * 24} width={16} height={18} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.1 + i))} />)}</g>
      <rect x={170} y={190} width={540} height={100} rx={12} fill="#ff4d8d" stroke={INK} strokeWidth={5} /><text x={440} y={258} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#fff">PROM NIGHT 2026</text>
      <rect y={430} width={PW} height={170} fill="#8a5a2b" />{Array.from({length: 11}, (_, i) => <line key={i} x1={i * 80} y1={430} x2={i * 80} y2={600} stroke="#6b4423" strokeWidth={3} />)}</g>;
    case 'UK': return <g><rect width={PW} height={PH} fill="#c9b99a" />{[140, 440, 740].map((x) => <g key={x}><path d={`M${x - 110},420 V170 Q${x},40 ${x + 110},170 V420`} fill="#7d8ea0" stroke={INK} strokeWidth={6} /><svg x={x - 104} y={60} width={208} height={356}><Rain f={f} n={20} w={208} h={356} sp={14} wind={-2} op={0.6} /></svg></g>)}
      <rect y={420} width={PW} height={180} fill="#5a3a22" />{[0, 1, 2, 3].map((i) => <Book key={i} x={60 + i * 10} y={392 - i * 26} c={['#1d3557', '#c1121f', '#2a9d8f', '#e9c46a'][i]} />)}
      <g transform="translate(700,410)"><rect x={-24} y={-60} width={48} height={60} rx={6} fill="#cfe8ff" stroke={INK} strokeWidth={4} opacity={0.85} /><path d="M0,-60 Q4,-110 0,-150" stroke="#3f8f3f" strokeWidth={5} fill="none" /><g transform="translate(0,-160)">{[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx={0} cy={-12} rx={11} ry={15} fill="#ff8fab" stroke={INK} strokeWidth={2} transform={`rotate(${a})`} />)}</g></g>
      <Sign x={420} y={510} a="EXAMINATION SCHOOLS" b="SUBFUSC REQUIRED" c="#1d3557" w={380} /></g>;
    case 'IN': return <g><rect width={PW} height={PH} fill="#ffe8c2" /><g transform="translate(680,170)"><rect x={-130} y={-100} width={260} height={200} fill="#fff" stroke={INK} strokeWidth={5} /><rect x={-130} y={-100} width={260} height={46} fill="#ff9933" /><text y={-66} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#fff">BOARD EXAMS</text><text y={0} textAnchor="middle" fontFamily="Lilita" fontSize={60} fill="#c1121f">DAY 1</text><text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill={INK}>TOMORROW!</text></g>
      <rect y={420} width={PW} height={180} fill="#a0522d" />{Array.from({length: 7}, (_, i) => <Book key={i} x={80 + (i % 2) * 14} y={394 - i * 26} c={['#138808', '#ff9933', '#1d3557', '#c1121f'][i % 4]} w={150} />)}
      {[440, 520, 590].map((x, i) => <g key={x} transform={`translate(${x},420)`}><path d="M-24,-50 L-18,0 H18 L24,-50 Z" fill="#f4f1ea" stroke={INK} strokeWidth={3} /><ellipse cy={-50} rx={24} ry={6} fill="#c68642" stroke={INK} strokeWidth={2} /><path d={`M${-6 + i * 4},-62 q6,-16 0,-30`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.6 + 0.4 * Math.sin(f * 0.1 + i)} /></g>)}</g>;
  }
  return <rect width={PW} height={PH} fill="#334" />;
};
