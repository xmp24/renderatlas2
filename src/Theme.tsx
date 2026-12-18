// Alaska aurora night: log lodge set, table, video-call backgrounds, theme constants
import React from 'react';
import {staticFile} from 'remotion';
import {INK, Flag} from './Chars';
import {clamp, eOut, lerp, hash, Snow, Rain} from './Core';
import GEO from './usgeo.json';

const G: any = GEO;
export const AKPATH: string = G.ak[0];
export const THEME = {listTitle: 'AURORA NIGHT ✨', listItem: '📷 Cameras', wet: ['snowcap'], notCancel: [] as string[], hotline: [] as string[]};
const fmt = (mins: number) => { const h = Math.floor(mins / 60) % 24; const m = Math.floor(mins % 60); let hh = h % 12; if (hh === 0) hh = 12; return `${hh}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
const star = (cx: number, cy: number, r: number) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.382 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; };
export const Star: React.FC<{x: number; y: number; r: number; c?: string; sw?: number}> = ({x, y, r, c = '#ffd166', sw = 3}) => <path d={star(x, y, r)} fill={c} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
export const AKShape: React.FC<{w: number; fill?: string; stroke?: string; sw?: number}> = ({w, fill = '#0f204b', stroke = INK, sw = 6}) => <g transform={`scale(${w / 1000})`}><path d={AKPATH} fill={fill} stroke={stroke} strokeWidth={(sw * 1000) / w} strokeLinejoin="round" /></g>;
export const AKFlag: React.FC<{w: number; h: number}> = ({w, h}) => {
  const pts = [[0.2, 0.32], [0.29, 0.36], [0.37, 0.43], [0.45, 0.5], [0.47, 0.67], [0.58, 0.71], [0.6, 0.56], [0.86, 0.22]];
  return <g><rect width={w} height={h} fill="#0f204b" />{pts.map(([x, y], i) => <path key={i} d={star(x * w, y * h, (i === 7 ? 0.085 : 0.06) * h)} fill="#ffb612" />)}</g>;
};
export const Aurora: React.FC<{f: number; w: number; h: number; op?: number; y0?: number}> = ({f, w, h, op = 1, y0 = 0.25}) => <g opacity={op}>{Array.from({length: 5}, (_, i) => {
  const yy = h * (y0 + i * 0.06); const amp = h * 0.12; const ph = f * 0.012 + i * 1.3;
  const d = `M${-w * 0.1},${yy + Math.sin(ph) * amp} C${w * 0.25},${yy - amp + Math.sin(ph + 1) * amp} ${w * 0.5},${yy + amp + Math.sin(ph + 2) * amp * 0.6} ${w * 0.75},${yy + Math.sin(ph + 3) * amp} S${w * 1.1},${yy - amp * 0.5}`;
  return <path key={i} d={d} stroke={['#3ddc84', '#7ef0b0', '#a78bfa', '#2ec4b6', '#c3f584'][i]} strokeWidth={h * (0.09 - i * 0.012)} fill="none" strokeLinecap="round" opacity={0.28 + 0.14 * Math.sin(f * 0.04 + i * 1.7)} style={{filter: `blur(${h * 0.012}px)`}} />;
})}</g>;
const Mountains: React.FC<{w: number; h: number; dark: number}> = ({w, h, dark}) => <g>
  <path d={`M0,${h * 0.7} L${w * 0.12},${h * 0.5} L${w * 0.24},${h * 0.62} L${w * 0.42},${h * 0.28} L${w * 0.58},${h * 0.56} L${w * 0.72},${h * 0.44} L${w * 0.9},${h * 0.6} L${w},${h * 0.52} V${h} H0 Z`} fill={dark > 0.4 ? '#3b4a6b' : '#8aa4c8'} stroke={INK} strokeWidth={3} />
  <path d={`M${w * 0.36},${h * 0.37} L${w * 0.42},${h * 0.28} L${w * 0.48},${h * 0.38} L${w * 0.45},${h * 0.36} L${w * 0.42},${h * 0.4} L${w * 0.39},${h * 0.36} Z M${w * 0.68},${h * 0.48} L${w * 0.72},${h * 0.44} L${w * 0.76},${h * 0.49} Z`} fill="#fff" />
</g>;
const Pines: React.FC<{x: number; y: number; n: number; w: number; s?: number; c?: string}> = ({x, y, n, w, s = 1, c = '#2f5d50'}) => <g transform={`translate(${x},${y})`}>{Array.from({length: n}, (_, i) => { const xx = (i / Math.max(1, n - 1)) * w, sc = s * (0.7 + hash(i * 7) * 0.5); return <g key={i} transform={`translate(${xx},0) scale(${sc})`}><path d="M0,-120 L30,-60 L18,-60 L42,-10 L-42,-10 L-18,-60 L-30,-60 Z" fill={c} stroke={INK} strokeWidth={3} /><path d="M0,-120 L12,-96 L-12,-96 Z" fill="#fff" /><rect x={-6} y={-10} width={12} height={14} fill="#5a3a22" /></g>; })}</g>;
const Mug: React.FC<{x: number; y: number; s?: number; c?: string; f: number; steam: number}> = ({x, y, s = 1, c = '#c1121f', f, steam}) => <g transform={`translate(${x},${y}) scale(${s})`}><path d="M-22,-44 H22 V-4 Q22,4 14,4 H-14 Q-22,4 -22,-4 Z" fill={c} stroke={INK} strokeWidth={3} /><path d="M22,-34 q16,0 14,14 q-2,10 -14,10" fill="none" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={-44} rx={22} ry={6} fill="#6b3f1d" stroke={INK} strokeWidth={2} />{[-8, 6].map((xx) => <rect key={xx} x={xx - 5} y={-52} width={11} height={10} rx={3} fill="#fff" stroke={INK} strokeWidth={1.5} />)}{steam > 0 && [0, 1].map((i) => <path key={i} d={`M${-6 + i * 12},-60 q-6,-10 0,-20 q6,-10 0,-20`} stroke="#fff" strokeWidth={3} fill="none" opacity={steam * (0.3 + 0.3 * Math.sin(f * 0.1 + i * 2 + x))} />)}</g>;
const Tripod: React.FC<{f: number; bloom: number}> = ({f, bloom}) => <g>
  <path d="M-50,0 L0,-150 L50,0 M0,-150 L0,0" stroke="#3b3b44" strokeWidth={8} fill="none" strokeLinecap="round" />
  {bloom > 0 && <g transform={`translate(0,${-160 - (1 - eOut(bloom)) * 100}) scale(${0.6 + 0.4 * eOut(bloom)})`} opacity={clamp(bloom * 2)}>
    <rect x={-70} y={-60} width={140} height={90} rx={14} fill="#2b2b33" stroke={INK} strokeWidth={5} /><rect x={-40} y={-78} width={50} height={22} rx={5} fill="#2b2b33" stroke={INK} strokeWidth={4} />
    <circle cx={10} cy={-15} r={34} fill="#55606e" stroke={INK} strokeWidth={5} /><circle cx={10} cy={-15} r={20} fill="#0b1a3a" /><circle cx={2} cy={-22} r={6} fill="#fff" opacity={0.7} />
    {(f % 90) < 6 && <circle cx={50} cy={-50} r={60} fill="#fff" opacity={0.6} />}
  </g>}
  {bloom <= 0 && <g transform="translate(70,-160) rotate(8)"><line x1={-44} y1={30} x2={-14} y2={8} stroke="#6b4423" strokeWidth={2} /><rect x={-14} y={-24} width={176} height={44} rx={6} fill="#fffdf6" stroke={INK} strokeWidth={3} /><text x={74} y={5} textAnchor="middle" fontFamily="Lilita" fontSize={21} fill="#1d4e89">CAMERAS HERE 📷</text></g>}
</g>;
const TVSet: React.FC<{f: number; mode: string}> = ({f, mode}) => <g>
  <rect x={-150} y={-20} width={300} height={140} rx={10} fill="#6b4a2a" stroke={INK} strokeWidth={6} />
  <rect x={-190} y={-290} width={380} height={260} rx={18} fill="#2b2b33" stroke={INK} strokeWidth={7} />
  <svg x={-170} y={-272} width={340} height={224} viewBox="0 0 340 224">
    {mode === 'on' && <g><rect width={340} height={224} fill="#0b1a3a" /><Aurora f={f} w={340} h={224} /><rect y={160} width={340} height={64} fill="#1d4e89" /><text x={170} y={186} textAnchor="middle" fontFamily="Lilita" fontSize={20} fill="#fff">AURORA FORECAST</text><text x={170} y={214} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#3ddc84">KP 7 · STRONG ✨</text></g>}
    {mode === 'off' && <g><rect width={340} height={224} fill="#15151c" /><text x={170} y={120} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill="#555">NO SIGNAL</text></g>}
    <rect width={340} height={224} fill="url(#tvglare)" />
  </svg>
</g>;
const Snowflake: React.FC<{x: number; y: number; r: number; c?: string}> = ({x, y, r, c = '#fff'}) => <g transform={`translate(${x},${y})`}>{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><line x1={-r} y1={0} x2={r} y2={0} stroke={c} strokeWidth={r * 0.16} strokeLinecap="round" />{[-1, 1].map((d) => <path key={d} d={`M${d * r * 0.55},0 l${d * r * 0.2},${-r * 0.2} M${d * r * 0.55},0 l${d * r * 0.2},${r * 0.2}`} stroke={c} strokeWidth={r * 0.12} strokeLinecap="round" />)}</g>)}</g>;
const Sled: React.FC = () => <g><path d="M-120,0 H110 Q150,0 150,-30" stroke="#6b3f1d" strokeWidth={10} fill="none" strokeLinecap="round" /><rect x={-110} y={-70} width={200} height={50} rx={8} fill="#c8873e" stroke={INK} strokeWidth={5} />{[-90, -10, 70].map((x) => <line key={x} x1={x} y1={-20} x2={x} y2={0} stroke="#6b3f1d" strokeWidth={8} />)}<path d="M90,-70 V-130 Q90,-150 110,-150" stroke="#6b3f1d" strokeWidth={8} fill="none" /></g>;

export const SetBack: React.FC<{f: number; s: any; md: any; bloom: number; door: number; flick: number; chip: boolean; clock: {m: number; flash: number}}> = ({f, md, door, flick, chip, clock}) => {
  const dark = clamp(md.night * 0.6 + md.lonely + md.storm + md.party * 0.3 + md.warm * 0.3);
  const {m, flash} = clock;
  const hA = ((m / 60) % 12) * 30, mA = (m % 60) * 6;
  const storm = md.storm > 0.5;
  const sky = storm ? '#1a2240' : dark > 0.4 ? '#08142e' : '#9ec9ef';
  const sky2 = storm ? '#2c3456' : dark > 0.4 ? '#1d2f5a' : '#f7d2a6';
  const aur = storm ? 0 : clamp(md.warm * 1 + md.party * 1 + md.lonely * 0.25 + md.night * 0.4);
  const lightsOn = md.lonely > 0.5 ? 0.45 : 1;
  const tvMode = storm || flick ? 'off' : 'on';
  return <svg width={2400} height={1350} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7b4a2a" /><stop offset="1" stopColor="#4f2d18" /></linearGradient>
      <radialGradient id="fireglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffb347" stopOpacity="0.55" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
      <linearGradient id="tvglare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.18" /><stop offset="0.4" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <pattern id="check" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#1d4e5f" /><rect width="30" height="60" fill="#2a6f5a" opacity="0.7" /><rect width="60" height="30" fill="#c1121f" opacity="0.45" /><line x1="0" y1="45" x2="60" y2="45" stroke="#ffd166" strokeWidth="2" opacity="0.6" /></pattern>
    </defs>
    {/* round-log wall */}
    {Array.from({length: 15}, (_, i) => <g key={i}><rect y={i * 60} width={2400} height={60} rx={30} fill={i % 2 ? '#c99a62' : '#d6a86f'} stroke="#7a5230" strokeWidth={4} />{[0, 2400].map((x) => <circle key={x} cx={x} cy={i * 60 + 30} r={28} fill="#e8c28e" stroke="#7a5230" strokeWidth={4} />)}{Array.from({length: 5}, (_, j) => <ellipse key={j} cx={hash(i * 11 + j) * 2400} cy={i * 60 + 30} rx={22} ry={5} fill="#a8794a" opacity={0.4} />)}</g>)}
    <rect y={890} width={2400} height={460} fill="url(#floorg)" />
    {Array.from({length: 30}, (_, i) => <line key={'fl' + i} x1={i * 90 - 300} y1={890} x2={i * 120 - 900} y2={1350} stroke="#3e2312" strokeWidth={3} opacity={0.5} />)}
    <ellipse cx={1200} cy={1180} rx={1000} ry={150} fill="#7a2e2e" opacity={0.8} /><ellipse cx={1200} cy={1180} rx={940} ry={120} fill="none" stroke="#e9c46a" strokeWidth={8} opacity={0.6} />
    {/* BIG window: Denali, pines, aurora */}
    <g transform="translate(110,150)">
      <rect x={-20} y={-20} width={760} height={500} rx={10} fill="#8a5a2b" stroke={INK} strokeWidth={7} />
      <svg x={0} y={0} width={720} height={460} viewBox="0 0 720 460">
        <rect width={720} height={460} fill={sky} /><rect y={200} width={720} height={260} fill={sky2} opacity={0.55} />
        {dark > 0.4 && Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i) * 720} cy={hash(i * 3) * 230} r={1.8} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f * 0.05 + i)} />)}
        {aur > 0 && <Aurora f={f} w={720} h={460} op={aur} y0={0.12} />}
        {dark <= 0.4 && <circle cx={600} cy={110} r={44} fill="#fff1c1" opacity={0.9} />}
        <Mountains w={720} h={460} dark={dark} />
        <Pines x={10} y={450} n={9} w={700} s={0.9} />
        {storm && <Snow f={f} n={120} w={720} h={460} sp={4} wind={-3} size={1.2} />}
        {!storm && <Snow f={f} n={16} w={720} h={460} sp={0.8} wind={0.3} size={0.8} op={0.7} />}
      </svg>
      <rect x={352} y={0} width={16} height={460} fill="#8a5a2b" stroke={INK} strokeWidth={3} /><rect x={0} y={222} width={720} height={16} fill="#8a5a2b" stroke={INK} strokeWidth={3} />
      <path d="M-20,-20 h760 v30 q-60,20 -120,0 q-60,22 -120,0 q-60,20 -120,0 q-60,22 -120,0 q-60,20 -120,0 q-60,22 -160,0 Z" fill="#fff" stroke={INK} strokeWidth={3} />
      <rect x={-40} y={460} width={800} height={26} rx={5} fill="#8a5a2b" stroke={INK} strokeWidth={6} />
    </g>
    {/* wood stove + snowshoes */}
    <g transform="translate(960,560)">
      <rect x={-12} y={-420} width={24} height={300} fill="#3b3b44" stroke={INK} strokeWidth={4} />
      <rect x={-110} y={-120} width={220} height={190} rx={16} fill="#2b2b33" stroke={INK} strokeWidth={6} />
      <rect x={-80} y={-90} width={160} height={110} rx={10} fill="#1a1010" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={-30} rx={200} ry={150} fill="url(#fireglow)" opacity={(storm ? 0.4 : 0.85) * (0.8 + 0.2 * Math.sin(f * 0.4))} />
      {[0, 1, 2].map((i) => { const fl = Math.sin(f * 0.35 + i * 1.7) * 8; const hh = (md.lonely > 0.5 ? 40 : 70) + fl; return <path key={i} d={`M${-40 + i * 30},15 Q${-48 + i * 30},${15 - hh * 0.6} ${-30 + i * 30},${15 - hh} Q${-12 + i * 30},${15 - hh * 0.5} ${-16 + i * 30},15 Z`} fill={['#ff8c00', '#ffb703', '#e85d04'][i]} />; })}
      <rect x={-100} y={70} width={30} height={40} fill="#2b2b33" /><rect x={70} y={70} width={30} height={40} fill="#2b2b33" />
      {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 190},-260) rotate(${d * 14})`}><ellipse rx={40} ry={95} fill="none" stroke="#6b3f1d" strokeWidth={9} />{Array.from({length: 6}, (_, i) => <line key={i} x1={-34} y1={-60 + i * 24} x2={34} y2={-60 + i * 24} stroke="#c9a66b" strokeWidth={3} />)}</g>)}
    </g>
    {/* clock (snowflake) */}
    <g transform="translate(1290,250)">
      <Snowflake x={0} y={0} r={130} c="#e8f4fb" />
      <circle r={80} fill="#fffdf6" stroke="#1d4e89" strokeWidth={12} />
      {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-66} x2={0} y2={-56} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={8} x2={0} y2={-38} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${hA})`} />
      <line x1={0} y1={10} x2={0} y2={-58} stroke="#1d4e89" strokeWidth={6} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={9} fill={INK} />
      {chip && <g transform={`translate(0,160) scale(${1 + flash * 0.2})`}><rect x={-100} y={-26} width={200} height={52} rx={14} fill={INK} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={flash > 0.2 ? '#ffd166' : '#7ef0b0'}>{fmt(m)}</text></g>}
    </g>
    <g transform="translate(1560,120) rotate(-2)"><rect x={-210} y={-38} width={420} height={76} rx={12} fill="#fffdf6" stroke={INK} strokeWidth={5} /><text x={0} y={14} textAnchor="middle" fontFamily="Lilita" fontSize={32} fill="#1d4e89">WELCOME TO ALASKA!</text><Snowflake x={-188} y={-30} r={20} c="#7fb3d5" /><Snowflake x={188} y={-30} r={20} c="#7fb3d5" /></g>
    <g transform="translate(1440,330)"><rect x={-4} y={-14} width={8} height={300} fill="#5a3a1e" /><g transform={`translate(4,-10) skewY(${Math.sin(f * 0.03) * 1.2})`}><svg width={190} height={126} style={{overflow: 'visible'}}><AKFlag w={190} h={126} /><rect width={190} height={126} fill="none" stroke={INK} strokeWidth={4} /></svg></g></g>
    {/* front door */}
    <g transform="translate(1660,250)">
      <rect x={-16} y={-16} width={292} height={656} fill="#c99a62" stroke={INK} strokeWidth={6} />
      <rect width={260} height={624} fill={storm ? '#0f1630' : '#1b2a4a'} />
      {door > 0 && <svg x={0} y={0} width={260} height={624}><Snow f={f} n={60} w={260} h={624} sp={storm ? 5 : 1.5} wind={-2} size={1} /></svg>}
      <g transform={`scale(${1 - door * 0.82},1)`}>
        <rect width={260} height={624} fill="#7a4a22" stroke={INK} strokeWidth={6} />
        {Array.from({length: 5}, (_, i) => <line key={i} x1={52 * (i + 1)} y1={0} x2={52 * (i + 1)} y2={624} stroke="#5a3418" strokeWidth={4} />)}
        <circle cx={226} cy={320} r={13} fill="#d4a24a" stroke={INK} strokeWidth={4} />
        <g transform="translate(130,190)"><circle r={78} fill="none" stroke="#2f5d50" strokeWidth={26} /><circle r={78} fill="none" stroke={INK} strokeWidth={3} /><Snowflake x={0} y={0} r={40} c="#e8f4fb" />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={Math.cos(i) * 78} cy={Math.sin(i) * 78} r={8} fill="#c1121f" />)}</g>
      </g>
    </g>
    {/* string lights */}
    <path d={`M0,40 ${Array.from({length: 13}, (_, i) => `Q${i * 200 + 100},${110} ${(i + 1) * 200},40`).join(' ')}`} stroke="#2b2b2b" strokeWidth={4} fill="none" />
    {Array.from({length: 48}, (_, i) => { const x = i * 50 + 25; const ph = (x % 200) / 200; const y = 40 + Math.sin(ph * Math.PI) * 52; const on = (flick ? 0 : 1) * lightsOn * (0.75 + 0.25 * Math.sin(f * 0.05 + i * 2.1)) * (md.lonely > 0.5 && i % 2 ? 0.1 : 1); const col = ['#bde0fe', '#ffffff', '#a2d2ff', '#ffd27a'][i % 4]; return <g key={i}><circle cx={x} cy={y + 10} r={22} fill={col} opacity={on * 0.25} /><ellipse cx={x} cy={y + 10} rx={8} ry={12} fill={col} opacity={0.3 + on * 0.7} stroke={INK} strokeWidth={2} /></g>; })}
    <g transform="translate(2150,880)"><ellipse cx={0} cy={130} rx={220} ry={26} fill="#000" opacity={0.25} /><g transform="translate(0,10)"><TVSet f={f} mode={tvMode} /></g></g>
    <g transform="translate(2030,1100)"><Sled /></g>
    {Array.from({length: 13}, (_, i) => <g key={i} transform={`translate(${300 + i * 150},700)`}><path d="M-46,200 V20 Q0,-20 46,20 V200" fill="#8a5a2b" stroke={INK} strokeWidth={5} /><path d="M-30,40 Q0,14 30,40 V120 H-30 Z" fill="#2a6f5a" stroke={INK} strokeWidth={3} /><Snowflake x={0} y={74} r={14} c="#e8f4fb" /></g>)}
  </svg>;
};
export const SetFront: React.FC<{f: number; md: any; bloom: number}> = ({f, md, bloom}) => {
  const steam = md.lonely > 0.5 || md.storm > 0.5 ? 0 : 1;
  return <svg width={2400} height={1350} style={{position: 'absolute', left: 0, top: 0}}>
    <path d="M240,900 H2010 L2060,960 H190 Z" fill="url(#check)" stroke={INK} strokeWidth={6} />
    <rect x={190} y={958} width={1870} height={120} fill="url(#check)" stroke={INK} strokeWidth={6} />
    <path d={`M190,1078 ${Array.from({length: 24}, () => `q39,22 78,0`).join(' ')}`} fill="#1d4e5f" stroke={INK} strokeWidth={5} />
    <rect x={240} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} /><rect x={1980} y={1100} width={30} height={160} fill="#5a3a1e" stroke={INK} strokeWidth={4} />
    {Array.from({length: 12}, (_, i) => { const x = 330 + i * 140; if (x > 980 && x < 1560) return null; return <Mug key={i} x={x} y={930} s={0.9} c={['#c1121f', '#1d4e89', '#2a6f5a'][i % 3]} f={f} steam={steam} />; })}
    {/* aurora cake: two tiers, navy frosting, Big Dipper in gold */}
    <g transform="translate(1340,925) scale(0.85)"><ellipse cx={0} cy={14} rx={170} ry={28} fill="#f4f1ea" stroke={INK} strokeWidth={6} />
      <path d="M-130,0 V-80 Q0,-104 130,-80 V0 Q0,24 -130,0 Z" fill="#0f204b" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={-80} rx={130} ry={22} fill="#1d3a6b" stroke={INK} strokeWidth={5} />
      <path d="M-84,-80 V-140 Q0,-158 84,-140 V-80" fill="#0f204b" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={-140} rx={84} ry={16} fill="#2ec4b6" stroke={INK} strokeWidth={5} />
      {[[-100, -40], [-70, -50], [-40, -46], [-10, -40], [0, -20], [30, -16], [36, -36], [90, -60]].map(([x, y], i) => <path key={i} d={star(x, y, i === 7 ? 11 : 8)} fill="#ffb612" stroke={INK} strokeWidth={1.5} />)}
      <path d="M-120,-60 q30,14 60,0 t60,0 t60,0 t60,0" stroke="#3ddc84" strokeWidth={6} fill="none" opacity={0.8} />
      {[-40, 0, 40].map((x, i) => <g key={i} transform={`translate(${x},-150)`}><rect x={-6} y={-40} width={12} height={40} fill="#fff" stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={-50} rx={6} ry={11} fill="#ffb703" opacity={md.lonely > 0.5 || md.storm > 0.5 ? 0.3 : 1} /></g>)}
    </g>
    <g transform="translate(1530,930)"><Tripod f={f} bloom={bloom} /></g>
    <g transform="translate(720,915)"><ellipse rx={150} ry={30} fill="#c9b79a" stroke={INK} strokeWidth={5} />{Array.from({length: 6}, (_, i) => <g key={i} transform={`translate(${-110 + i * 44},-10) rotate(${-20 + i * 8})`}><rect x={-34} y={-10} width={68} height={20} rx={10} fill="#8a2e12" stroke={INK} strokeWidth={3} /><line x1={-20} y1={-4} x2={-10} y2={4} stroke="#5a1e0a" strokeWidth={3} /><line x1={10} y1={-4} x2={20} y2={4} stroke="#5a1e0a" strokeWidth={3} /></g>)}</g>
    <g transform="translate(1720,915)"><ellipse rx={110} ry={26} fill="#fff" stroke={INK} strokeWidth={5} /><path d="M-80,-6 Q-40,-50 40,-44 Q90,-30 80,-6 Z" fill="#ff8c69" stroke={INK} strokeWidth={4} />{[-50, -20, 10, 40].map((x) => <path key={x} d={`M${x},-38 l10,26`} stroke="#fff" strokeWidth={4} opacity={0.7} />)}</g>
    <g transform="translate(420,918)"><ellipse rx={60} ry={14} fill="#fff" stroke={INK} strokeWidth={4} />{Array.from({length: 7}, (_, i) => <circle key={i} cx={-30 + (i % 4) * 20} cy={-14 - Math.floor(i / 4) * 16} r={12} fill="#7b2cbf" stroke={INK} strokeWidth={2} />)}</g>
    {[420, 760, 1420, 1760].map((x, i) => <g key={i} transform={`translate(${x},1200)`}><rect x={-60} y={-130} width={120} height={180} rx={14} fill="#8a5a2b" stroke={INK} strokeWidth={5} /><rect x={-42} y={-110} width={84} height={120} rx={8} fill="#2a6f5a" stroke={INK} strokeWidth={3} /><Snowflake x={0} y={-50} r={22} c="#e8f4fb" /></g>)}
  </svg>;
};
// ---------------------------------------------------------------- call backgrounds
const PW = 880, PH = 600;
const Palm: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => <g transform={`translate(${x},${y}) scale(${s})`}><path d="M0,0 Q10,-120 30,-240" stroke="#8a5a2b" strokeWidth={18} fill="none" /><g transform={`translate(30,-240) rotate(${Math.sin(f * 0.05) * 4})`}>{[-150, -110, -60, -20, 20, 60].map((a, i) => <path key={i} d="M0,0 Q60,-30 120,10 Q60,-10 0,0 Z" fill="#3f8f3f" stroke={INK} strokeWidth={3} transform={`rotate(${a})`} />)}</g></g>;
export const CallBG: React.FC<{c: string; f: number}> = ({c, f}) => {
  const sun = <g><circle cx={720} cy={110} r={64} fill="#ffd166" /><circle cx={720} cy={110} r={90 + 6 * Math.sin(f * 0.1)} fill="#ffd166" opacity={0.25} /></g>;
  switch (c) {
    case 'CA': return <g><rect width={PW} height={PH} fill="#0e1f44" /><Aurora f={f} w={PW} h={PH} op={0.9} y0={0.1} /><Mountains w={PW} h={PH} dark={1} /><Pines x={20} y={560} n={9} w={840} s={1.1} />
      <g transform="translate(680,430)"><ellipse rx={80} ry={40} fill="#6b3f1d" stroke={INK} strokeWidth={4} /><circle cx={70} cy={-30} r={26} fill="#6b3f1d" stroke={INK} strokeWidth={4} /><path d="M70,-56 l-30,-40 l10,30 l-24,-20 l14,30 M80,-56 l30,-40 l-10,30 l24,-20 l-14,30" stroke="#c9a66b" strokeWidth={8} fill="none" strokeLinecap="round" />{[-50, -20, 20, 50].map((x) => <rect key={x} x={x - 6} y={30} width={12} height={50} fill="#6b3f1d" />)}</g>
      <g transform="translate(140,140)"><rect x={-90} y={-50} width={180} height={100} rx={10} fill="#fff" stroke={INK} strokeWidth={4} /><text y={-8} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill="#d52b1e">ME TOO, EH:</text><text y={30} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill={INK}>🐻 🦌 ✨</text></g></g>;
    case 'BR': return <g><rect width={PW} height={PH} fill="#8fd3ff" />{sun}<path d="M420,330 Q460,120 520,110 Q560,120 580,250 Q620,200 660,330 Z" fill="#3f7d4f" stroke={INK} strokeWidth={4} /><rect y={320} width={PW} height={70} fill="#1d8fc4" /><rect y={380} width={PW} height={220} fill="#f4d58d" /><Palm x={110} y={470} f={f} />
      <g transform={`translate(640,150) rotate(${Math.sin(f * 0.1) * 3})`}><rect x={-110} y={-60} width={220} height={120} rx={14} fill="#fff" stroke={INK} strokeWidth={5} /><text y={-6} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill="#f77f00">+32°C</text><text y={38} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill={INK}>RIO DE JANEIRO ☀</text></g></g>;
    case 'AU': return <g><rect width={PW} height={PH} fill="#9be3ff" />{sun}<rect y={300} width={PW} height={100} fill="#00b4d8" /><rect y={390} width={PW} height={210} fill="#ffe8a3" />{Array.from({length: 6}, (_, i) => <path key={i} d={`M${((i * 160 + f * 2) % 1000) - 100},${330 + (i % 2) * 20} q40,-24 80,0 t80,0`} stroke="#fff" strokeWidth={6} fill="none" />)}
      <g transform="translate(620,180)"><rect x={-120} y={-60} width={240} height={120} rx={14} fill="#fff" stroke={INK} strokeWidth={5} /><text y={-6} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#e85d04">35°C</text><text y={38} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill={INK}>MARCH = SUMMER 🏖</text></g>
      <g transform="translate(180,470)"><rect x={-6} y={-130} width={12} height={130} fill="#6b3f1d" /><path d="M-70,-200 L70,-200 L0,-120 Z" fill="#ffd166" stroke={INK} strokeWidth={4} /><text y={-160} textAnchor="middle" fontFamily="Lilita" fontSize={30}>🦘</text></g></g>;
    case 'NO': return <g><rect width={PW} height={PH} fill="#0b1a3a" /><Aurora f={f + 50} w={PW} h={PH} y0={0.1} /><path d="M0,240 L160,140 L260,300 L0,420 Z M880,220 L700,120 L580,300 L880,440 Z" fill="#3b4a6b" stroke={INK} strokeWidth={4} /><rect y={380} width={PW} height={220} fill="#1d3557" />{Array.from({length: 5}, (_, i) => <path key={i} d={`M${((i * 200 + f) % 1000) - 100},${430 + (i % 2) * 30} q40,-12 80,0`} stroke="#7fb3d5" strokeWidth={4} fill="none" />)}
      {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${380 + i * 70},${390 - (i % 2) * 10})`}><rect x={-26} y={-50} width={52} height={50} fill={['#c1121f', '#f4a261', '#c1121f', '#ffd166'][i]} stroke={INK} strokeWidth={3} /><path d="M-32,-50 L0,-78 L32,-50 Z" fill="#3b2414" stroke={INK} strokeWidth={3} /><rect x={-8} y={-34} width={16} height={16} fill="#ffe27a" /></g>)}</g>;
    case 'FI': return <g><rect width={PW} height={PH} fill="#0e1f44" /><Aurora f={f + 90} w={PW} h={PH} y0={0.1} /><rect y={420} width={PW} height={180} fill="#eef4fb" /><Pines x={20} y={440} n={7} w={420} s={1} />
      <g transform="translate(640,430)"><rect x={-120} y={-110} width={240} height={110} fill="#c1121f" stroke={INK} strokeWidth={5} /><path d="M-140,-100 L0,-180 L140,-100 Z" fill="#fff" stroke={INK} strokeWidth={5} /><text y={-40} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#fff">SANTA'S HOUSE 🎅</text></g>
      <g transform="translate(160,150)"><rect x={-100} y={-50} width={200} height={100} rx={10} fill="#fff" stroke={INK} strokeWidth={4} /><text y={-8} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill="#1d4e89">LAPLAND</text><text y={30} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill={INK}>🦌 ✨ 🎅</text></g></g>;
    case 'HI': return <g><rect width={PW} height={PH} fill="#ffb4a2" />{sun}<path d="M520,330 L640,150 L700,190 L780,120 L880,330 Z" fill="#6d597a" stroke={INK} strokeWidth={4} /><path d="M640,150 q10,-30 30,-50" stroke="#e85d04" strokeWidth={10} fill="none" /><rect y={320} width={PW} height={100} fill="#118ab2" /><rect y={410} width={PW} height={190} fill="#f6d6a8" /><Palm x={120} y={480} f={f} /><Palm x={820} y={480} f={f + 20} s={0.8} />
      <g transform="translate(320,150)"><rect x={-110} y={-60} width={220} height={120} rx={14} fill="#fff" stroke={INK} strokeWidth={5} /><text y={-4} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#f77f00">80°F</text><text y={38} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill={INK}>STATE #50 · 1959</text></g></g>;
  }
  return <rect width={PW} height={PH} fill="#334" />;
};
