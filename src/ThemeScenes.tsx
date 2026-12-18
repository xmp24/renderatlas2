// USA <-> India swap: scenes, props, HUDs (Atlas Of War, 1080p60)
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Ball, FlagDot, INK, Expr} from './Chars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, LINES, SCENES, lineAt, linesIn, Char, Bubble, amp} from './Core';

export const PAL = {gold: '#ffd166', saffron: '#ff9933', green: '#138808', navy: '#1d3c78', red: '#c8102e'};
const LOCNAME: Record<string, string> = {
  baraat_street: 'NEW DELHI, INDIA', times_sq: 'NEW YORK CITY, USA', us_suburb: 'SUBURBIA, USA', wedding_kitchen: 'HOST FAMILY KITCHEN, INDIA',
  us_diner: 'ROADSIDE DINER, USA', india_train: 'INDIAN RAILWAYS', us_supermarket: 'SUPERMARKET, USA', stadium_wide: 'CRICKET STADIUM, INDIA',
  stadium_night_finale: 'NFL STADIUM, USA', elephant_gate: 'JAIPUR, INDIA', india_home: 'FAMILY HOME, INDIA', sangeet_night: 'DANCE NIGHT, INDIA',
};
const sceneAt = (f: number) => { for (let i = SCENES.length - 1; i >= 0; i--) if (SCENES[i].start <= f) return SCENES[i]; return SCENES[0]; };
// latest shock values up to frame f
export const shockAt = (f: number) => {
  let us = 0, inn = 0, tu = -999, ti = -999, pu = 0, pi = 0;
  for (const s of SCENES) { if (s.start > f) break; if (s.p.shockUS !== undefined) { pu = us; us = s.p.shockUS; tu = s.start; } if (s.p.shockIN !== undefined) { pi = inn; inn = s.p.shockIN; ti = s.start; } }
  return {us: lerp(pu, us, eIO((f - tu - 20) / 40)), inn: lerp(pi, inn, eIO((f - ti - 20) / 40)), fu: f - tu, fi: f - ti};
};
export const dayAt = (f: number) => { let d = 1, lab = 'ARRIVAL'; for (const s of SCENES) { if (s.start > f) break; if (s.type === 'day') { d = s.p.n; lab = s.p.label; } } return {d, lab}; };

// ---------------------------------------------------------------- HUD
const Meter: React.FC<{c: string; v: number; fresh: number; y: number}> = ({c, v, fresh, y}) => {
  const col = v > 70 ? '#e63946' : v > 40 ? '#f4a261' : '#2a9d8f';
  const pulse = fresh < 70 ? 1 + 0.06 * Math.sin(fresh * 0.4) * (1 - fresh / 70) : 1;
  return <div style={{position: 'absolute', left: 30, top: y, display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${pulse})`, transformOrigin: 'left center'}}>
    <FlagDot c={c} s={38} />
    <div style={{width: 250, height: 26, borderRadius: 13, background: 'rgba(20,14,40,.75)', border: `3px solid ${INK}`, overflow: 'hidden', position: 'relative'}}>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${v}%`, background: `linear-gradient(180deg, ${col}, ${col}cc)`, borderRight: '3px solid rgba(255,255,255,.5)'}} />
      {Array.from({length: 9}, (_, i) => <div key={i} style={{position: 'absolute', left: (i + 1) * 25, top: 4, bottom: 4, width: 2, background: 'rgba(255,255,255,.18)'}} />)}
    </div>
    <div style={{fontFamily: 'Lilita', fontSize: 28, color: '#fff', WebkitTextStroke: `1.5px ${INK}`, width: 70}}>{Math.round(v)}%</div>
  </div>;
};
export const HUD: React.FC<{f: number; loc?: string; land?: string}> = ({f, loc, land}) => {
  const {d, lab} = dayAt(f); const sh = shockAt(f);
  return <>
    <div style={{position: 'absolute', left: 30, top: 26, display: 'flex', alignItems: 'stretch', borderRadius: 16, overflow: 'hidden', border: `4px solid ${INK}`, boxShadow: '0 6px 0 rgba(0,0,0,.35)'}}>
      <div style={{background: '#e63946', padding: '4px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 16, color: '#fff', letterSpacing: 2}}>DAY</div>
        <div style={{fontFamily: 'Lilita', fontSize: 44, lineHeight: 1, color: '#fff'}}>{d}<span style={{fontSize: 24, opacity: 0.8}}>/7</span></div>
      </div>
      <div style={{background: '#fff8e8', padding: '6px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6}}>
        <div style={{fontFamily: 'Lilita', fontSize: 26, color: INK, letterSpacing: 1.5}}>{lab}</div>
        <div style={{display: 'flex', gap: 6}}>{Array.from({length: 7}, (_, i) => <div key={i} style={{width: 18, height: 8, borderRadius: 4, background: i < d ? '#e63946' : '#d9cdb3'}} />)}</div>
      </div>
    </div>
    <div style={{position: 'absolute', left: 32, top: 132, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 17, color: '#fff', letterSpacing: 2, textShadow: '0 2px 4px rgba(0,0,0,.8)'}}>CULTURE SHOCK</div>
    <Meter c="US" v={sh.us} fresh={sh.fu} y={158} />
    <Meter c="IN" v={sh.inn} fresh={sh.fi} y={200} />
    {loc && <div style={{position: 'absolute', right: 30, top: 30, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 20px 8px 12px', borderRadius: 30, background: 'rgba(255,248,232,.95)', border: `4px solid ${INK}`, boxShadow: '0 6px 0 rgba(0,0,0,.35)'}}>
      <svg width={30} height={38} viewBox="-15 -19 30 38"><path d="M0,17 C-6,6 -12,0 -12,-6 A12,12 0 1 1 12,-6 C12,0 6,6 0,17 Z" fill="#e63946" stroke={INK} strokeWidth={2.5} /><circle cy={-6} r={4.5} fill="#fff" /></svg>
      <FlagDot c={land === 'IN' ? 'IN' : 'US'} s={30} />
      <span style={{fontFamily: 'Lilita', fontSize: 28, color: INK, letterSpacing: 1}}>{loc}</span>
    </div>}
  </>;
};

// ---------------------------------------------------------------- small drawn props
const Rickshaw: React.FC<{x: number; y: number; s: number; f: number; dir: number}> = ({x, y, s, f, dir}) => <g transform={`translate(${x},${y + Math.sin(f * 0.6) * 1.5}) scale(${s * dir},${s})`}>
  <path d="M-70,-10 L-70,-80 Q-60,-110 -10,-110 L40,-110 Q70,-108 75,-70 L80,-10 Z" fill="#1f7a3a" stroke={INK} strokeWidth={5} />
  <rect x={-75} y={-70} width={160} height={58} rx={10} fill="#ffd23f" stroke={INK} strokeWidth={5} />
  <path d="M-40,-102 L30,-102 L40,-72 L-50,-72 Z" fill="#cfe8ff" stroke={INK} strokeWidth={4} />
  {[-50, 55].map((cx, i) => <g key={i}><circle cx={cx} cy={-8} r={20} fill="#222" stroke={INK} strokeWidth={4} /><circle cx={cx} cy={-8} r={7} fill="#aaa" /></g>)}
  <circle cx={88} cy={-40} r={7} fill="#fff3a0" stroke={INK} strokeWidth={3} />
</g>;
const Scooter: React.FC<{x: number; y: number; s: number; f: number; dir: number; c: string}> = ({x, y, s, f, dir, c}) => <g transform={`translate(${x},${y + Math.sin(f * 0.9) * 1.2}) scale(${s * dir},${s})`}>
  <path d="M-55,-20 Q-50,-60 -10,-60 L20,-60 L30,-20 Z" fill={c} stroke={INK} strokeWidth={5} />
  <path d="M30,-20 L45,-90 L60,-90" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  {[-40, 45].map((cx, i) => <circle key={i} cx={cx} cy={-10} r={16} fill="#222" stroke={INK} strokeWidth={4} />)}
</g>;
export const Cow: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => {
  const nod = Math.sin(f * 0.05) * 4, tail = Math.sin(f * 0.12) * 18;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={140} ry={16} fill="rgba(0,0,0,.25)" />
    {[-90, -55, 55, 90].map((lx, i) => <rect key={i} x={lx - 10} y={-70} width={20} height={72} rx={8} fill="#f3eee4" stroke={INK} strokeWidth={5} />)}
    <path d={`M-118,-120 Q${-150 + tail},-90 ${-140 + tail},-40`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <ellipse cx={0} cy={-115} rx={125} ry={62} fill="#f3eee4" stroke={INK} strokeWidth={6} />
    <path d="M10,-176 Q40,-200 70,-172" fill="#f3eee4" stroke={INK} strokeWidth={6} />
    <ellipse cx={-30} cy={-120} rx={28} ry={18} fill="#d9c9ad" />
    <g transform={`translate(115,${-140 + nod}) rotate(${nod})`}>
      <path d="M-10,-40 Q-30,-70 -14,-80" fill="none" stroke="#c9a46a" strokeWidth={9} strokeLinecap="round" />
      <path d="M30,-40 Q50,-70 34,-80" fill="none" stroke="#c9a46a" strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={12} cy={0} rx={42} ry={50} fill="#f3eee4" stroke={INK} strokeWidth={6} />
      <ellipse cx={14} cy={30} rx={30} ry={18} fill="#f2b8a8" stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-10} r={6} fill={INK} /><circle cx={28} cy={-10} r={6} fill={INK} />
      <path d="M-30,-20 Q-22,-40 -6,-30" fill="#e85d75" stroke={INK} strokeWidth={3} />
      <circle cx={12} cy={58} r={9} fill="#ffd166" stroke={INK} strokeWidth={3} />
    </g>
  </g>;
};
const Steam: React.FC<{x: number; y: number; f: number; n?: number; s?: number}> = ({x, y, f, n = 3, s = 1}) => <g>{Array.from({length: n}, (_, i) => { const p = ((f + i * 23) % 70) / 70; return <path key={i} d={`M${x + (i - 1) * 16 * s},${y - p * 90 * s} q${10 * s},-12 0,-24 q${-10 * s},-12 0,-24`} fill="none" stroke="rgba(255,255,255,.85)" strokeWidth={5 * s} strokeLinecap="round" opacity={Math.sin(p * Math.PI)} />; })}</g>;
const Chai: React.FC<{x: number; y: number; s: number; f: number; ice?: boolean}> = ({x, y, s, f, ice}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <Steam x={0} y={-70} f={f} />
  <path d="M-34,-60 L34,-60 L26,0 L-26,0 Z" fill="#b5562b" stroke={INK} strokeWidth={5} />
  <ellipse cx={0} cy={-60} rx={34} ry={9} fill="#c98b4e" stroke={INK} strokeWidth={4} />
  {ice && [-14, 4, 16].map((ix, i) => <rect key={i} x={ix - 8} y={-74 + (i % 2) * 4} width={16} height={16} rx={3} fill="#dff4ff" stroke="#6ab7e0" strokeWidth={3} transform={`rotate(${i * 20 - 15} ${ix} -66)`} />)}
</g>;
const Phone: React.FC<{x: number; y: number; s: number; f: number; k: number; mode: 'qr' | 'paid'}> = ({x, y, s, k, mode}) => <g transform={`translate(${x},${y}) scale(${s}) rotate(${-6 + Math.sin(k * 0.05) * 2})`}>
  <rect x={-70} y={-130} width={140} height={260} rx={22} fill="#222" stroke={INK} strokeWidth={6} />
  <rect x={-60} y={-112} width={120} height={224} rx={12} fill="#fff" />
  {mode === 'qr' ? <g transform="translate(-45,-75)">{Array.from({length: 81}, (_, i) => { const cx = i % 9, cy = Math.floor(i / 9); const fin = (cx < 3 && cy < 3) || (cx > 5 && cy < 3) || (cx < 3 && cy > 5); return (fin ? (cx % 9 === 1 && cy % 9 === 1) || (cx === 7 && cy === 1) || (cx === 1 && cy === 7) ? true : !(cx % 3 === 1 && cy % 3 === 1) : hash(i * 7 + 3) > 0.5) ? <rect key={i} x={cx * 10} y={cy * 10} width={10} height={10} fill={INK} /> : null; })}</g>
    : <g><circle cx={0} cy={-20} r={42} fill="#2a9d5c" /><path d="M-20,-20 L-5,-5 L22,-36" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>}
  <text x={0} y={mode === 'qr' ? 60 : 50} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill={mode === 'qr' ? INK : '#2a9d5c'}>{mode === 'qr' ? 'SCAN & PAY' : 'PAID'}</text>
  <text x={0} y={90} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={20} fill="#666">UPI · Rs 10</text>
</g>;
const Thali: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <ellipse cx={0} cy={0} rx={170} ry={56} fill="#c9ced6" stroke={INK} strokeWidth={6} />
  <ellipse cx={0} cy={-4} rx={150} ry={46} fill="#e3e7ec" />
  {[['#e9a23b', -95, -12], ['#c1440e', -40, -26], ['#f2d16b', 20, -26], ['#7aa33a', 78, -14], ['#fff6e0', 20, 12]].map(([c, cx, cy], i) => <g key={i}><ellipse cx={cx as number} cy={cy as number} rx={30} ry={12} fill="#aab0b8" stroke={INK} strokeWidth={3} /><ellipse cx={cx as number} cy={(cy as number) - 2} rx={24} ry={8} fill={c as string} /></g>)}
  <path d="M-130,10 Q-90,30 -40,18 Q-80,-2 -130,10 Z" fill="#f5deb3" stroke={INK} strokeWidth={3} />
  <Steam x={-40} y={-40} f={f} />
</g>;
const Flames: React.FC<{x: number; y: number; f: number; s: number}> = ({x, y, f, s}) => <g transform={`translate(${x},${y}) scale(${s})`}>{[-40, 0, 40].map((fx, i) => { const h = 70 + Math.sin(f * 0.5 + i * 2) * 18; return <g key={i}><path d={`M${fx - 22},0 Q${fx - 26},${-h * 0.6} ${fx},${-h} Q${fx + 26},${-h * 0.6} ${fx + 22},0 Z`} fill="#ff6b1a" stroke={INK} strokeWidth={4} /><path d={`M${fx - 11},0 Q${fx - 12},${-h * 0.35} ${fx},${-h * 0.6} Q${fx + 12},${-h * 0.35} ${fx + 11},0 Z`} fill="#ffd23f" /></g>; })}</g>;
const Pancakes: React.FC<{x: number; y: number; s: number; f: number; k: number}> = ({x, y, s, f, k}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <ellipse cx={0} cy={0} rx={190} ry={40} fill="#fff" stroke={INK} strokeWidth={6} />
  {Array.from({length: 7}, (_, i) => { const u = eOut((k - 20 - i * 6) / 12); return <g key={i} transform={`translate(0,${-14 - i * 30 - (1 - u) * 300})`} opacity={u}><ellipse cx={0} cy={0} rx={130 - i * 3} ry={26} fill="#d9963f" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-8} rx={120 - i * 3} ry={18} fill="#f0b85a" /></g>; })}
  <path d="M-60,-232 Q0,-250 60,-232 L50,-200 Q0,-190 -50,-200 Z" fill="#a8521e" opacity={0.9} />
  <rect x={-24} y={-255} width={48} height={20} rx={4} fill="#fff4b0" stroke={INK} strokeWidth={4} />
  <g transform="translate(250,10)">
    <path d="M-70,-330 L70,-330 L55,0 L-55,0 Z" fill="#e63946" stroke={INK} strokeWidth={6} />
    <rect x={-60} y={-330} width={120} height={36} fill="#fff" stroke={INK} strokeWidth={4} />
    <line x1={20} y1={-330} x2={40} y2={-420} stroke="#ffd166" strokeWidth={14} strokeLinecap="round" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-40 + (i % 2) * 40} y={-310 + Math.floor(i / 2) * 30 + Math.sin(f * 0.05 + i) * 3} width={34} height={30} rx={5} fill="#e8f8ff" stroke="#6ab7e0" strokeWidth={3} />)}
  </g>
</g>;
const SpiceBox: React.FC<{x: number; y: number; s: number; k: number}> = ({x, y, s, k}) => { const u = back(k / 18); return <g transform={`translate(${x},${y}) scale(${s * u})`}>
  <ellipse cx={0} cy={0} rx={120} ry={44} fill="#b9bfc8" stroke={INK} strokeWidth={6} />
  {[['#f2c12e', 0, -8], ['#c1440e', -60, -4], ['#8b5a2b', 60, -4], ['#e85d04', -32, 16], ['#6b8f2a', 32, 16], ['#5a3d2b', -32, -24], ['#d4a373', 32, -24]].map(([c, cx, cy], i) => <ellipse key={i} cx={cx as number} cy={cy as number} rx={22} ry={10} fill={c as string} stroke={INK} strokeWidth={2.5} />)}
  {Array.from({length: 14}, (_, i) => { const p = clamp((k - 10 - i * 3) / 40); return p > 0 && p < 1 ? <circle key={i} cx={(hash(i) - 0.5) * 300 * p} cy={-60 - Math.sin(p * Math.PI) * 140} r={5} fill={['#f2c12e', '#c1440e', '#e85d04'][i % 3]} /> : null; })}
</g>; };
const Receipt: React.FC<{x: number; y: number; k: number; rows: [string, string, boolean?][]; total: string; stamp?: string}> = ({x, y, k, rows, total, stamp}) => {
  const u = eOut(k / 24);
  return <div style={{position: 'absolute', left: x, top: y + (1 - u) * 500, width: 330, transform: `rotate(${3 + Math.sin(k * 0.03) * 1}deg)`, background: '#fffef8', border: `4px solid ${INK}`, padding: '18px 22px', boxShadow: '0 14px 30px rgba(0,0,0,.35)', fontFamily: 'Fredoka', fontWeight: 700, color: INK}}>
    <div style={{textAlign: 'center', fontFamily: 'Lilita', fontSize: 30, letterSpacing: 2}}>RECEIPT</div>
    <div style={{borderTop: '3px dashed #999', margin: '8px 0'}} />
    {rows.map(([a, b, hi], i) => <div key={i} style={{display: 'flex', justifyContent: 'space-between', fontSize: 26, color: hi ? '#e63946' : INK, opacity: eOut((k - 20 - i * 10) / 10), background: hi ? 'rgba(230,57,70,.12)' : undefined}}><span>{a}</span><span>{b}</span></div>)}
    <div style={{borderTop: '3px dashed #999', margin: '8px 0'}} />
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Lilita', fontSize: 34, opacity: eOut((k - 20 - rows.length * 10) / 10)}}><span>TOTAL</span><span>{total}</span></div>
    {stamp && k > 70 && <div style={{position: 'absolute', left: 30, top: 90, padding: '6px 16px', border: '6px solid #e63946', borderRadius: 10, color: '#e63946', fontFamily: 'Lilita', fontSize: 40, transform: `rotate(-14deg) scale(${back((k - 70) / 12)})`, background: 'rgba(255,255,255,.7)'}}>{stamp}</div>}
  </div>;
};
const Cart: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-130,-170 L-100,-170 L-70,-30 L110,-30 L140,-140 L-90,-140" fill="rgba(200,215,230,.5)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  {Array.from({length: 6}, (_, i) => <line key={i} x1={-80 + i * 35} y1={-140} x2={-70 + i * 33} y2={-30} stroke={INK} strokeWidth={3} />)}
  <rect x={-50} y={-210} width={60} height={80} rx={6} fill="#2a9d8f" stroke={INK} strokeWidth={4} /><rect x={20} y={-190} width={70} height={60} rx={6} fill="#f4a261" stroke={INK} strokeWidth={4} />
  {[-60, 90].map((cx, i) => <circle key={i} cx={cx} cy={0} r={16} fill="#333" stroke={INK} strokeWidth={4} />)}
</g>;
const Tag: React.FC<{x: number; y: number; t: string; k: number; rot?: number; c?: string}> = ({x, y, t, k, rot = -6, c = '#ffd166'}) => <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${back(k / 14)})`, padding: '6px 18px', background: c, border: `4px solid ${INK}`, borderRadius: 10, fontFamily: 'Lilita', fontSize: 38, color: INK, boxShadow: '0 6px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap'}}>{t}</div>;
const Pop: React.FC<{x: number; y: number; t: string; k: number; size?: number; c?: string; rot?: number}> = ({x, y, t, k, size = 70, c = '#ffd166', rot = -8}) => k < 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${back(k / 10) * (k > 50 ? clamp((70 - k) / 20) : 1)})`, fontFamily: 'Lilita', fontSize: size, color: c, WebkitTextStroke: `4px ${INK}`, textShadow: `0 6px 0 ${INK}`, whiteSpace: 'nowrap'}}>{t}</div>;
const CerealBoxes: React.FC<{k: number}> = ({k}) => <g>{Array.from({length: 10}, (_, i) => { const t = clamp((k - 30 - i * 8) / 26); const y = lerp(-200, 900 - Math.floor(i / 5) * 120, t * t); const x = 1180 + (i % 5) * 120; const c = ['#e63946', '#ffd166', '#2a9d8f', '#7b2cbf', '#f4a261'][i % 5]; return t > 0 ? <g key={i} transform={`translate(${x},${y}) rotate(${(1 - t) * 40 * (hash(i) - 0.5)})`}><rect x={-50} y={-110} width={100} height={120} rx={6} fill={c} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-50} r={26} fill="#fff8e8" stroke={INK} strokeWidth={3} /><circle cx={-8} cy={-54} r={6} fill="#d9963f" /><circle cx={8} cy={-46} r={6} fill="#d9963f" /></g> : null; })}</g>;
const Grill: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => <g transform={`translate(${x},${y})`}>
  <Steam x={0} y={-140} f={f} n={4} s={1.6} />
  <rect x={-20} y={-30} width={14} height={110} fill="#333" /><rect x={10} y={-30} width={14} height={110} fill="#333" />
  <path d="M-150,-110 L150,-110 Q140,-20 0,-20 Q-140,-20 -150,-110 Z" fill="#2b2b2b" stroke={INK} strokeWidth={6} />
  <Flames x={0} y={-112} f={f} s={0.5} />
  {[-90, -30, 30, 90].map((rx, i) => <rect key={i} x={rx - 26} y={-132} width={52} height={22} rx={10} fill="#8c3b1f" stroke={INK} strokeWidth={3} />)}
</g>;
const Football: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <g transform={`translate(${x},${y}) scale(${s})`}><ellipse rx={60} ry={36} fill="#8b4513" stroke={INK} strokeWidth={5} /><line x1={-24} y1={0} x2={24} y2={0} stroke="#fff" strokeWidth={5} />{[-14, -4, 6, 16].map((lx) => <line key={lx} x1={lx} y1={-7} x2={lx} y2={7} stroke="#fff" strokeWidth={4} />)}</g>;
const Bat: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => <g transform={`translate(${x},${y}) rotate(${r})`}><rect x={-8} y={-150} width={16} height={60} rx={6} fill="#5a3d2b" stroke={INK} strokeWidth={4} /><path d="M-22,-92 L22,-92 L20,40 Q0,52 -20,40 Z" fill="#f0d9a8" stroke={INK} strokeWidth={5} /></g>;

// ---------------------------------------------------------------- camera (eased, speaker-follow)
const camTarget = (l: any, who: string) => l && l.spk === who ? {z: 1.13, x: -60, y: -30} : l && l.spk !== 'N' ? {z: 1.08, x: 80, y: -20} : {z: 1.04, x: 0, y: 0};
const camAt = (s: any, f: number, who: string) => {
  const ls = linesIn(s); let cur = {z: 1.02, x: 0, y: 0}, prev = cur, t0 = s.start;
  for (const l of ls) { if (l.start - 10 > f) break; prev = cur; cur = camTarget(l, who); t0 = l.start - 10; }
  const u = eIO((f - t0) / 40);
  const drift = Math.sin((f - s.start) * 0.006) * 14;
  return {z: lerp(prev.z, cur.z, u) + (f - s.start) * 0.00003, x: lerp(prev.x, cur.x, u) + drift, y: lerp(prev.y, cur.y, u)};
};

const exprOf = (c: string, f: number, s: any, def: Expr): Expr => {
  let e: Expr = def;
  for (const l of linesIn(s)) { if (l.start > f) break; if (l.spk === c && l.o.expr) e = l.o.expr; }
  return e;
};
// ---------------------------------------------------------------- location scene
export const Loc: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p, k = f - s.start, d = s.end - s.start, who: string = p.who;
  const props: string[] = (p.props || '').split(',').filter(Boolean); const has = (x: string) => props.includes(x);
  const prevS = SCENES[s.i - 1];
  const fresh = !prevS || prevS.type !== 'loc' || prevS.p.bg !== p.bg;
  const cam = camAt(s, f, who);
  const l = lineAt(f); const myL = l && l.start >= s.start && l.spk === who ? l : null;
  const hot = l && l.o.hot && f >= l.start + (l.end - l.start) * 0.45 ? 1 : 0;
  const hop = l && l.o.hop && l.start >= s.start ? Math.abs(Math.sin((f - l.start) * 0.16)) * 46 : 0;
  const shake = hot ? Math.sin(f * 1.7) * 6 : 0;
  const ent = fresh ? eOut(k / 28) : 1;
  const cx = (has('stack') || has('plate') || has('cart') || has('receipt') || has('bill') || has('cereal') || has('nachos') || has('masala') ? 560 : 760) + (p.guest ? -120 : 0);
  const bx = lerp(-250, cx, ent), by = 860 - hop - (fresh ? Math.sin(clamp(k / 28) * Math.PI) * 60 : 0);
  let e: Expr = exprOf(who, f, s, p.home ? 'happy' : 'normal');
  if (hot) e = 'furious';
  const guestE: Expr = l && l.spk === p.guest ? 'smug' : 'happy';
  const night = p.bg === 'times_sq' || p.bg === 'sangeet_night' || p.bg === 'stadium_night_finale';
  const wordK = (frac: number) => l ? f - (l.start + (l.end - l.start) * frac) : -1;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <AbsoluteFill style={{transform: `translate(${cam.x + shake}px,${cam.y}px) scale(${cam.z})`, transformOrigin: '50% 55%'}}>
      <Img src={staticFile(`bg/${p.bg}.jpg`)} style={{width: W, height: H, objectFit: 'cover'}} />
      {p.bg === 'stadium_wide' && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
        <path d="M880,640 L1040,640 L1120,1000 L800,1000 Z" fill="#d8c08a" stroke="#b89a5a" strokeWidth={4} opacity={0.95} />
        {[0, 1].map((j) => <g key={j}>{[-14, 0, 14].map((sx) => <rect key={sx} x={960 + sx * (j ? 1.6 : 1) - 3} y={j ? 930 : 620} width={6} height={j ? 60 : 30} fill="#fff8e8" stroke={INK} strokeWidth={2} />)}</g>)}
      </svg>}
      <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={W} height={H}>
        {has('traffic') && Array.from({length: 6}, (_, i) => { const dir = i % 2 ? -1 : 1; const sp = 4 + hash(i) * 3; const x = dir > 0 ? ((f * sp + i * 420) % 2600) - 340 : 2260 - ((f * sp + i * 420) % 2600); const y = 760 + (i % 3) * 40; return i % 3 === 0 ? <Scooter key={i} x={x} y={y} s={0.7} f={f + i * 9} dir={dir} c={['#e63946', '#2a9d8f', '#7b2cbf'][i % 3]} /> : <Rickshaw key={i} x={x} y={y} s={0.75} f={f + i * 5} dir={dir} />; })}
        {has('cow') && <Cow x={lerp(2200, 1330, eOut((k - (has('bow') ? -99 : 10)) / 50))} y={960} s={1} f={f} />}
        {has('car') && <g transform={`translate(${2300 - ((k * 9) % 3200)},880)`}><path d="M-260,-20 L-260,-120 L-90,-130 L-40,-220 L150,-220 L200,-130 L270,-120 L270,-20 Z" fill="#3a6ea5" stroke={INK} strokeWidth={7} /><path d="M-20,-200 L130,-200 L170,-135 L-60,-135 Z" fill="#cfe8ff" stroke={INK} strokeWidth={5} />{[-160, 170].map((wx) => <circle key={wx} cx={wx} cy={-10} r={48} fill="#222" stroke={INK} strokeWidth={6} />)}</g>}
        {has('empty') && <g transform={`translate(${((k * 5) % 2400) - 200},${930 - Math.abs(Math.sin(k * 0.08)) * 40}) rotate(${k * 5})`}><circle r={48} fill="none" stroke="#b08850" strokeWidth={6} strokeDasharray="20 10" /><circle r={30} fill="none" stroke="#8a6a3a" strokeWidth={5} strokeDasharray="14 9" /></g>}
        {has('plate') && <Thali x={1010} y={985} s={1.1} f={f} />}
        {has('stack') && <Pancakes x={1080} y={1010} s={0.95} f={f} k={k} />}
        {has('cart') && <Cart x={1150} y={1000} s={1.15} f={f} />}
        {has('cereal') && <CerealBoxes k={k} />}
        {has('grill') || has('bbq') ? <Grill x={1250} y={950} f={f} /> : null}
        {has('nfl') && <Football x={1500 + Math.sin(k * 0.05) * 200} y={360 - Math.abs(Math.sin(k * 0.05)) * 120} s={1} />}
        {has('cricket') && !has('six') && <Bat x={cx + 150} y={870} r={20 + Math.sin(f * 0.08) * 8} />}
        {has('six') && (() => { const t = clamp(wordK(0.3) / 50); return t > 0 && t < 1 ? <circle cx={lerp(960, 1700, t)} cy={lerp(700, 120, Math.sin(t * Math.PI / 2)) } r={14} fill="#b5102c" stroke={INK} strokeWidth={3} /> : null; })()}
        {has('nachos') && <g transform="translate(1060,990)"><path d="M-140,0 L140,0 L120,-40 L-120,-40 Z" fill="#c1440e" stroke={INK} strokeWidth={5} />{Array.from({length: 9}, (_, i) => <path key={i} d={`M${-110 + i * 26},-40 l20,-50 l20,50 z`} fill="#f2c12e" stroke={INK} strokeWidth={3} />)}</g>}
        {(has('chai') || has('homechai')) && <Chai x={has('homechai') ? 1010 : cx + 200} y={has('homechai') ? 990 : 930} s={1.3} f={f} />}
        {has('icechai') && <Chai x={1010} y={990} s={1.3} f={f} ice={f > (LINES.find((x) => x.spk === 'IN' && x.start >= s.start)?.start || 0)} />}
        {has('qr') && <Phone x={1300} y={560} s={1.4} f={f} k={k} mode={has('chai') ? 'qr' : 'paid'} />}
        {has('masala') && <SpiceBox x={has('bbq') ? 1500 : 1380} y={has('bbq') ? 1000 : 960} s={1} k={k - 10} />}
      </svg>
      {/* extra cast */}
      {has('family') && ['IN', 'IN', 'IN', 'IN', 'IN', 'IN'].map((c, i) => <Char key={i} a={{c, x: 1080 + i * 130, y: 820 + (i % 2) * 40, r: 62 + (i % 3) * 8, e: i % 2 ? 'happy' : 'laugh', look: -1}} f={f + i * 17} ex={{lively: 0.5, acc: i % 3 === 0 ? ['flower'] : []}} />)}
      {has('dance') && ['IN', 'IN', 'IN', 'IN', 'IN'].map((c, i) => <Char key={i} a={{c, x: 1050 + i * 160, y: 860 - Math.abs(Math.sin(f * 0.13 + i)) * 40, r: 66, e: 'laugh', look: -1}} f={f + i * 11} ex={{lively: 1, rot: Math.sin(f * 0.1 + i) * 12}} />)}
      {has('icechai') && ['IN', 'IN', 'IN'].map((c, i) => <Char key={i} a={{c, x: 1300 + i * 170, y: 840, r: 70, e: f > s.start + 120 ? 'shock' : 'happy', look: -1}} f={f + i * 13} />)}
      {p.guest && <Char a={{c: p.guest, x: lerp(2200, 1400, eOut((k - 8) / 36)), y: 860, r: 112, e: guestE, look: -1, lookY: -0.1}} f={f} ex={p.guest === 'UK' ? {acc: ['tophat']} : {acc: ['toque']}} />}
      <Char a={{c: who, x: bx, y: by, r: 130, e, look: 1, lookY: -0.15}} f={f} ex={{rot: has('bow') && myL ? 18 : hop ? Math.sin(f * 0.3) * 10 : 0, lively: hop ? 1 : 0}} />
      {hot ? <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><Steam x={bx - 70} y={by - 120} f={f} n={2} s={1.4} /><Steam x={bx + 70} y={by - 120} f={f + 11} n={2} s={1.4} /></svg> : null}
      {p.home && <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, background: 'radial-gradient(ellipse at 40% 60%, rgba(255,200,120,.0), rgba(255,170,80,.18))'}} />}
      {night && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 70%, rgba(0,0,0,0), rgba(0,0,20,.25))'}} />}
    </AbsoluteFill>
    {/* overlays (screen space) */}
    {has('traffic') && !has('bow') && [0, 1, 2, 3].map((i) => { const kk = (k + i * 37) % 150; return kk < 40 ? <Pop key={i} x={300 + hash(i * 3 + Math.floor((k + i * 37) / 150)) * 1300} y={380 + hash(i * 5 + Math.floor((k + i * 37) / 150)) * 200} t={i % 2 ? 'HONK!' : 'BEEP BEEP!'} k={kk} size={56} c="#ffd23f" rot={(hash(i) - 0.5) * 20} /> : null; })}
    {has('fire') && hot ? <Pop x={1250} y={330} t="SPICY!!" k={wordK(0.45)} size={110} c="#ff6b1a" /> : null}
    {has('hands') && <Tag x={1180} y={420} t="NO FORK NEEDED" k={k - 30} c="#fff8e8" />}
    {has('lights') && Array.from({length: 12}, (_, i) => { const kk = (f + i * 29) % 90; return kk < 10 ? <div key={i} style={{position: 'absolute', left: hash(i * 9 + Math.floor(f / 90)) * W, top: 120 + hash(i * 4 + Math.floor(f / 90)) * 500, width: 60, height: 60, borderRadius: 30, background: 'radial-gradient(#fff, rgba(255,255,255,0) 70%)', opacity: 1 - kk / 10}} /> : null; })}
    {has('bill') && <Receipt x={1150} y={150} k={k - 20} rows={[['PANCAKES x3', '$8.99'], ['BACON', '$3.49'], ['HASH BROWNS', '$2.99'], ['SODA (XXL)', '$2.99'], ['TAX', '$1.54']]} total="$20.00" stamp={wordK(0) > 0 && LINES.some((x) => x.spk === 'CA' && x.start <= f && x.start >= s.start) ? 'TIP 20%?' : undefined} />}
    {has('receipt') && <Receipt x={1250} y={160} k={k - 10} rows={[['SHAMPOO', '$9.99'], ['BREAD', '$3.99'], ['SALES TAX', '+$1.14', true]]} total="$15.12" stamp="TAX?!" />}
    {has('cart') && !has('receipt') && <><Tag x={1100} y={560} t="$9.99" k={k - 30} /><Tag x={1330} y={620} t="$3.99" k={k - 60} rot={5} c="#7fd1ae" /></>}
    {has('cereal') && <Tag x={1250} y={240} t="200+ CEREALS" k={k - 20} c="#fff8e8" rot={-4} />}
    {has('stack') && !has('masala') && <Tag x={1350} y={300} t="ONE PANCAKE?" k={k - 50} c="#fff8e8" rot={6} />}
    {has('chai') && <Tag x={cx + 280} y={600} t="Rs 10" k={k - 30} c="#7fd1ae" rot={8} />}
    {has('cricket') && <div style={{position: 'absolute', right: 40, top: 120, padding: '10px 18px', background: '#111', border: `5px solid ${INK}`, borderRadius: 12, fontFamily: 'Lilita', color: '#ffd23f', fontSize: 34, letterSpacing: 2, boxShadow: '0 0 20px rgba(255,210,63,.4)'}}>IND {has('six') && wordK(0.4) > 0 ? '293' : '287'}/4<div style={{fontSize: 22, color: '#7fd1ae'}}>TEST MATCH · DAY 3 OF 5</div></div>}
    {has('six') && <Pop x={1300} y={380} t="SIX!" k={wordK(0.4)} size={170} c="#ffd23f" rot={-6} />}
    {has('nfl') && !has('nachos') && (() => { const n = l && l.spk === 'IN' && l.start >= s.start ? Math.min(3, Math.floor(clamp((f - l.start) / (l.end - l.start)) * 3.4)) : 0; return <><div style={{position: 'absolute', right: 40, top: 120, padding: '10px 20px', background: '#111', border: `5px solid ${INK}`, borderRadius: 12, fontFamily: 'Lilita', color: '#ff4d4d', fontSize: 34, letterSpacing: 2}}>GAME STOPPED: {n}</div>{n > 0 && <Pop x={1250} y={500} t="STOP!" k={(f - l!.start) - (n - 1) * (l!.end - l!.start) / 3.4} size={130} c="#ff4d4d" />}</>; })()}
    {has('namaste') && <Pop x={1250} y={420} t="NAMASTE!" k={k - 30} size={100} c="#ff9933" />}
    {has('langs') && ['VANAKKAM', 'NOMOSKAR', 'NAMASKARA', 'SAT SRI AKAL', 'KEM CHO', 'NAMASKARAM', 'KHAMMA GHANI'].map((t, i) => { const kk = k - 20 - i * 22; if (kk < 0) return null; const c = ['#ff9933', '#2a9d8f', '#e63946', '#7b2cbf', '#1d3c78', '#138808', '#c1440e'][i]; return <div key={t} style={{position: 'absolute', left: 980 + (i % 2) * 380 + Math.sin(f * 0.03 + i) * 10, top: 260 + i * 86 - Math.min(kk, 60) * 0.3, transform: `scale(${back(kk / 12)}) rotate(${(hash(i) - 0.5) * 10}deg)`, padding: '8px 20px', borderRadius: 22, background: '#fff8e8', border: `4px solid ${INK}`, fontFamily: 'Lilita', fontSize: 38, color: c, boxShadow: '0 6px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap'}}>{t}!</div>; })}
    {has('family') && (() => { const n = Math.floor(clamp(k / Math.max(1, d)) * 9); return <div style={{position: 'absolute', right: 40, top: 120, padding: '10px 20px', background: '#fff8e8', border: `5px solid ${INK}`, borderRadius: 14, fontFamily: 'Lilita', fontSize: 32, color: INK}}>PLATE REFILLS: <span style={{color: '#e63946'}}>{n}</span></div>; })()}
    {has('dance') && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 5}, (_, i) => <path key={i} d={`M${300 + i * 330},0 L${200 + i * 330 + Math.sin(f * 0.04 + i) * 260},${H} L${420 + i * 330 + Math.sin(f * 0.04 + i) * 260},${H} Z`} fill={['#ff4fa3', '#ffd23f', '#3ec1ff', '#7bff8f', '#ff9933'][i]} opacity={0.13} />)}{Array.from({length: 8}, (_, i) => { const p = ((f + i * 31) % 120) / 120; return <text key={'n' + i} x={200 + hash(i) * 1500} y={800 - p * 600} fontSize={60} fontFamily="Lilita" fill="#ffd23f" stroke={INK} strokeWidth={3} opacity={Math.sin(p * Math.PI)}>♪</text>; })}</svg>}
    {has('bbq') && has('masala') && <Tag x={1150} y={330} t="RECIPE PLEASE!" k={k - 60} c="#ffd166" />}
    {has('icechai') && (() => { const li = LINES.find((x) => x.spk === 'IN' && x.start >= s.start && x.start < s.end); return li ? <Pop x={1500} y={480} t="WITH ICE?!" k={f - li.end - 4} size={100} c="#6ab7e0" /> : null; })()}
    {has('homechai') && <Tag x={1150} y={520} t="MASALA CHAI · MADE IN USA" k={k - 40} c="#fff8e8" rot={-3} />}
    {myL && <Bubble l={myL} f={f} x={bx + 40} y={by - 150} />}
    {l && l.start >= s.start && p.guest && l.spk === p.guest && <Bubble l={l} f={f} x={1400} y={720} />}
    <HUD f={f} loc={LOCNAME[p.bg]} land={p.land} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- video call (split screen)
const Panel: React.FC<{c: string; bg: string; x: number; f: number; s: any; label: string; time: string; night: boolean}> = ({c, bg, x, f, s, label, time, night}) => {
  const l = lineAt(f); const talking = l && l.spk === c && l.start >= s.start - 2 && f <= l.end + 10;
  const glow = talking ? 1 : 0;
  const e = exprOf(c, f, s, 'happy');
  const k = f - s.start;
  return <div style={{position: 'absolute', left: x, top: 150, width: 860, height: 650, borderRadius: 34, overflow: 'hidden', border: `7px solid ${INK}`, boxShadow: talking ? '0 0 0 8px #ffd166, 0 20px 50px rgba(0,0,0,.5)' : '0 20px 50px rgba(0,0,0,.5)', transform: `scale(${(0.97 + 0.03 * glow) * (0.9 + 0.1 * eOut(k / 18))})`}}>
    <Img src={staticFile(`bg/${bg}.jpg`)} style={{position: 'absolute', width: 1300, height: 731, left: -220, top: -60, objectFit: 'cover', filter: night ? 'brightness(.55) saturate(.8) hue-rotate(-10deg)' : 'brightness(1.05)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 64, background: 'rgba(15,10,30,.75)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px'}}>
      <div style={{width: 14, height: 14, borderRadius: 7, background: '#ff4d4d', opacity: (f % 60) < 30 ? 1 : 0.3}} />
      <FlagDot c={c} s={36} />
      <span style={{fontFamily: 'Lilita', fontSize: 28, color: '#fff', letterSpacing: 1}}>{label}</span>
      <span style={{marginLeft: 'auto', fontFamily: 'Lilita', fontSize: 30, color: '#ffd166'}}>{time}</span>
    </div>
    <Char a={{c, x: 430, y: 470, r: 150, e, look: x < 500 ? 1 : -1, lookY: -0.1}} f={f} ex={{lively: talking ? 0.6 : 0}} />
  </div>;
};
export const Call: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p; const l = lineAt(f); const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #3a2a6a, #120a26)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={(hash(i * 7) * H + f * (0.3 + hash(i) * 0.6)) % H} r={2 + hash(i * 5) * 4} fill="#ffd166" opacity={0.25} />)}</svg>
    <Panel c="US" bg="india_home" x={70} f={f} s={s} label="USA  ·  IN INDIA" time={p.tUS} night={false} />
    <Panel c="IN" bg="us_suburb" x={990} f={f} s={s} label="INDIA  ·  IN THE USA" time={p.tIN} night={true} />
    <div style={{position: 'absolute', left: 960 - 60, top: 430, width: 120, height: 120, borderRadius: 60, background: '#2a9d5c', border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${back(k / 14)})`}}>
      <svg width={60} height={60} viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" fill="#fff" /></svg>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontFamily: 'Lilita', fontSize: 52, color: '#fff', WebkitTextStroke: `3px ${INK}`, letterSpacing: 3}}>{p.last ? 'THE LAST CALL' : 'VIDEO CALL'}</div>
    {l && l.start >= s.start && (l.spk === 'US' || l.spk === 'IN') && <Bubble l={l} f={f} x={l.spk === 'US' ? 500 : 1420} y={420} />}
    <HUD f={f} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- airport cold open (split, code-drawn)
const Terminal: React.FC<{land: string; f: number; w: number}> = ({land, f, w}) => {
  const IN = land === 'IN';
  return <svg width={w} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <defs><linearGradient id={`sky${land}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={IN ? '#ffb36b' : '#7cc6ff'} /><stop offset="1" stopColor={IN ? '#ffe0a8' : '#d8f0ff'} /></linearGradient></defs>
    <rect width={w} height={H} fill={IN ? '#f3d9b1' : '#dfe8f1'} />
    <rect x={0} y={90} width={w} height={430} fill={`url(#sky${land})`} />
    {Array.from({length: 7}, (_, i) => <rect key={i} x={i * 170 - 10} y={90} width={14} height={430} fill={IN ? '#8a5a2b' : '#5a6b7d'} />)}
    <g transform={`translate(${((f * 3) % (w + 600)) - 300},${260 - Math.sin(f * 0.01) * 20}) scale(${IN ? 1 : -1},1)`}><path d="M-120,0 L110,0 Q140,0 140,14 Q140,26 110,26 L-110,26 Z" fill="#fff" stroke={INK} strokeWidth={5} /><path d="M-20,10 L-70,70 L-40,70 L30,12 Z" fill="#ddd" stroke={INK} strokeWidth={4} /><path d="M-110,4 L-140,-40 L-115,-40 L-80,4 Z" fill={IN ? '#ff9933' : '#3c3b6e'} stroke={INK} strokeWidth={4} /></g>
    <rect x={0} y={520} width={w} height={40} fill={IN ? '#8a5a2b' : '#5a6b7d'} />
    <rect x={0} y={560} width={w} height={520} fill={IN ? '#e8c48e' : '#c9d6e3'} />
    {Array.from({length: 12}, (_, i) => <line key={i} x1={i * 100 - 200} y1={1080} x2={w / 2 + (i * 100 - 200 - w / 2) * 0.3} y2={560} stroke={IN ? '#d4ab70' : '#b3c2d1'} strokeWidth={3} />)}
    <rect x={(IN ? w * 0.27 : w * 0.73) - 330} y={150} width={660} height={110} rx={14} fill={IN ? '#138808' : '#1d3c78'} stroke={INK} strokeWidth={6} />
    <text x={IN ? w * 0.27 : w * 0.73} y={225} textAnchor="middle" fontFamily="Lilita" fontSize={58} fill="#fff" letterSpacing={3}>{IN ? 'WELCOME TO INDIA' : 'WELCOME TO THE USA'}</text>
    <rect x={w / 2 - 260} y={600} width={520} height={60} rx={30} fill="#555" stroke={INK} strokeWidth={5} />
    {Array.from({length: 5}, (_, i) => { const x = w / 2 - 240 + ((f * 2 + i * 110) % 500); return <rect key={i} x={x} y={580} width={70} height={46} rx={8} fill={['#e63946', '#2a9d8f', '#ffd166', '#7b2cbf', '#f4a261'][i]} stroke={INK} strokeWidth={4} />; })}
  </svg>;
};
export const Airport: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const l = lineAt(f);
  const eUS = exprOf('US', f, s, 'happy'), eIN = exprOf('IN', f, s, 'happy');
  const xu = lerp(-200, 470, eOut((k - 10) / 40)), xi = lerp(2150, 1450, eOut((k - 25) / 40));
  const split = 960 + Math.sin(f * 0.01) * 8;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <div style={{position: 'absolute', inset: 0, clipPath: `polygon(0 0, ${split + 60}px 0, ${split - 60}px 100%, 0 100%)`}}><Terminal land="IN" f={f} w={W} /></div>
    <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${split + 60}px 0, 100% 0, 100% 100%, ${split - 60}px 100%)`}}><div style={{position: 'absolute', left: 0, top: 0, transform: 'translateX(0)'}}><Terminal land="US" f={f} w={W} /></div></div>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}><line x1={split + 60} y1={0} x2={split - 60} y2={H} stroke={INK} strokeWidth={14} /><line x1={split + 60} y1={0} x2={split - 60} y2={H} stroke="#fff" strokeWidth={5} /></svg>
    {/* suitcases */}
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      <g transform={`translate(${xu + 150},930)`}><rect x={-45} y={-120} width={90} height={120} rx={14} fill="#1d3c78" stroke={INK} strokeWidth={5} /><rect x={-14} y={-150} width={28} height={34} rx={6} fill="none" stroke={INK} strokeWidth={5} /></g>
      <g transform={`translate(${xi - 150},930)`}><rect x={-45} y={-120} width={90} height={120} rx={14} fill="#ff9933" stroke={INK} strokeWidth={5} /><rect x={-14} y={-150} width={28} height={34} rx={6} fill="none" stroke={INK} strokeWidth={5} /></g>
    </svg>
    <Char a={{c: 'US', x: xu, y: 850, r: 130, e: eUS, look: 1, lookY: -0.2}} f={f} ex={{lively: k < 50 ? 1 : 0}} />
    <Char a={{c: 'IN', x: xi, y: 850, r: 130, e: eIN, look: -1, lookY: -0.2}} f={f} ex={{lively: k < 65 ? 1 : 0}} />
    {l && l.start >= s.start && l.spk === 'US' && <Bubble l={l} f={f} x={xu + 30} y={690} />}
    {l && l.start >= s.start && l.spk === 'IN' && <Bubble l={l} f={f} x={xi - 30} y={690} />}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- title card (balls swap sides)
export const TitleCard: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const t = eIO((k - 20) / 50);
  const ux = lerp(420, 1500, t), ix = lerp(1500, 420, t), arc = Math.sin(t * Math.PI) * 220;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <AbsoluteFill style={{background: `linear-gradient(105deg, #ff9933 0%, #fff4e0 49.8%, #3c3b6e 50.2%, #1d3c78 100%)`}} />
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 24}, (_, i) => <line key={i} x1={960} y1={540} x2={960 + Math.cos(i / 24 * Math.PI * 2 + f * 0.004) * 1600} y2={540 + Math.sin(i / 24 * Math.PI * 2 + f * 0.004) * 1600} stroke="#fff" strokeWidth={60} opacity={0.07} />)}</svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: 'Lilita', fontSize: 150, color: '#fff', WebkitTextStroke: `7px ${INK}`, textShadow: `0 12px 0 ${INK}`, transform: `scale(${back(k / 16)})`}}>USA <span style={{color: '#ffd166'}}>⇄</span> INDIA</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: 'Lilita', fontSize: 96, color: '#ffd166', WebkitTextStroke: `5px ${INK}`, textShadow: `0 9px 0 ${INK}`, transform: `scale(${back((k - 24) / 14)}) rotate(-3deg)`, opacity: clamp((k - 24) / 6)}}>7 DAYS SWAP</div>
    <Char a={{c: 'US', x: ux, y: 860 - arc, r: 140, e: 'laugh', look: t < 0.5 ? 1 : -1}} f={f} ex={{lively: 1, rot: t * 360 * (t < 1 ? 1 : 0)}} />
    <Char a={{c: 'IN', x: ix, y: 860 - arc * 0.8, r: 140, e: 'laugh', look: t < 0.5 ? -1 : 1}} f={f + 9} ex={{lively: 1, rot: -t * 360}} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- day card (calendar flip)
export const DayCard: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, n = s.p.n;
  const flip = eIO(k / 22);
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 45%, #ff7b54, #7a1f3d)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 30}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={hash(i * 11) * H - k * (1 + hash(i) * 3)} r={6 + hash(i) * 14} fill="#ffd166" opacity={0.25} />)}</svg>
    <div style={{position: 'absolute', left: 960 - 230, top: 170, width: 460, height: 520, perspective: 1200}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: '#fff8e8', border: `8px solid ${INK}`, boxShadow: `0 16px 0 ${INK}`, overflow: 'hidden'}}>
        <div style={{height: 120, background: '#e63946', borderBottom: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Lilita', fontSize: 70, color: '#fff', letterSpacing: 6}}>DAY</div>
        <div style={{textAlign: 'center', fontFamily: 'Lilita', fontSize: 280, lineHeight: '360px', color: INK}}>{n}</div>
      </div>
      {n > 1 && <div style={{position: 'absolute', left: 0, right: 0, top: 128, height: 392, transformOrigin: 'top center', transform: `rotateX(${flip * 110}deg)`, opacity: flip < 0.9 ? 1 : 0, background: '#f3e7cf', border: `8px solid ${INK}`, borderTop: 'none', borderRadius: '0 0 30px 30px', textAlign: 'center', fontFamily: 'Lilita', fontSize: 280, lineHeight: '360px', color: '#9b8f78'}}>{n - 1}</div>}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', fontFamily: 'Lilita', fontSize: 110, color: '#fff', WebkitTextStroke: `5px ${INK}`, textShadow: `0 9px 0 ${INK}`, transform: `scale(${back((k - 10) / 14)})`}}>{s.p.label}</div>
    <Char a={{c: 'US', x: 330, y: 820, r: 110, e: 'happy', look: 1}} f={f} ex={{lively: 1}} />
    <Char a={{c: 'IN', x: 1590, y: 820, r: 110, e: 'happy', look: -1}} f={f + 7} ex={{lively: 1}} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- fact cards
const ICONS: Record<string, (f: number) => any> = {
  horn: (f) => <g><rect x={-200} y={-130} width={400} height={250} rx={20} fill="#ff9933" stroke={INK} strokeWidth={8} /><rect x={-180} y={-110} width={360} height={210} rx={14} fill="#ffd23f" stroke={INK} strokeWidth={5} />{[-150, 150].map((x) => <circle key={x} cx={x} cy={140} r={40} fill="#222" stroke={INK} strokeWidth={6} />)}<text y={-30} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill="#c1121f">HORN</text><text y={40} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill="#1d3c78">OK PLEASE</text><path d={`M-120,80 q20,-20 40,0 q20,20 40,0`} fill="none" stroke="#138808" strokeWidth={6} /></g>,
  cow: (f) => <g transform="translate(-60,140) scale(1.2)"><Cow x={0} y={0} s={1} f={f} /></g>,
  cars: () => <g>{[-160, 0, 160].map((x, i) => <g key={i} transform={`translate(${x},${i * 30 - 30})`}><path d="M-80,30 L-80,-20 L-40,-24 L-20,-60 L50,-60 L70,-24 L90,-20 L90,30 Z" fill={['#e63946', '#3a6ea5', '#2a9d8f'][i]} stroke={INK} strokeWidth={6} /><circle cx={-45} cy={32} r={18} fill="#222" /><circle cx={55} cy={32} r={18} fill="#222" /></g>)}</g>,
  clock: (f) => <g>{[-130, 130].map((x, i) => <g key={i} transform={`translate(${x},0)`}><circle r={110} fill="#fff" stroke={INK} strokeWidth={8} /><line x1={0} y1={0} x2={Math.cos(f * 0.05 + i * 3) * 70} y2={Math.sin(f * 0.05 + i * 3) * 70} stroke={INK} strokeWidth={8} strokeLinecap="round" /><line x1={0} y1={0} x2={0} y2={-50} stroke="#e63946" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i ? 150 : -40})`} /><circle r={10} fill={INK} /><g transform="translate(-30,135)"><FlagDot c={i ? 'IN' : 'US'} s={60} /></g></g>)}</g>,
  pepper: (f) => <g transform={`rotate(${Math.sin(f * 0.1) * 4})`}><path d="M-160,40 Q-40,-40 120,-40 Q170,-30 150,10 Q60,90 -160,40 Z" fill="#d62828" stroke={INK} strokeWidth={8} /><path d="M120,-40 Q150,-80 190,-70" fill="none" stroke="#2a9d5c" strokeWidth={14} strokeLinecap="round" /><Flames x={-40} y={-30} f={f} s={1.1} /></g>,
  portion: () => <g><ellipse cx={0} cy={90} rx={230} ry={50} fill="#fff" stroke={INK} strokeWidth={7} /><path d="M-150,40 Q0,-180 150,40 Z" fill="#e9a23b" stroke={INK} strokeWidth={7} /><rect x={-160} y={30} width={320} height={30} rx={10} fill="#7a3b1a" stroke={INK} strokeWidth={5} /><rect x={-170} y={10} width={340} height={20} rx={8} fill="#7fc241" stroke={INK} strokeWidth={4} /><path d="M-150,60 Q0,120 150,60 L150,80 Q0,140 -150,80 Z" fill="#e9a23b" stroke={INK} strokeWidth={6} /></g>,
  tip: () => <g><rect x={-130} y={-170} width={260} height={320} fill="#fffef8" stroke={INK} strokeWidth={7} /><text y={-90} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill={INK}>TIP:</text><text y={20} textAnchor="middle" fontFamily="Lilita" fontSize={110} fill="#e63946">20%</text><line x1={-100} y1={70} x2={100} y2={70} stroke="#999" strokeWidth={5} strokeDasharray="12 8" /></g>,
  train: (f) => <g transform={`translate(${Math.sin(f * 0.02) * 30},0)`}><rect x={-260} y={-90} width={520} height={170} rx={30} fill="#1d5fa8" stroke={INK} strokeWidth={8} />{[-190, -90, 10, 110].map((x) => <rect key={x} x={x} y={-60} width={70} height={60} rx={8} fill="#cfe8ff" stroke={INK} strokeWidth={5} />)}<rect x={-260} y={20} width={520} height={24} fill="#ffd166" />{[-180, -60, 60, 180].map((x) => <circle key={x} cx={x} cy={90} r={26} fill="#222" stroke={INK} strokeWidth={5} />)}</g>,
  tea: (f) => <g transform="scale(2.4) translate(0,40)"><Chai x={0} y={0} s={1} f={f} /></g>,
  upi: (f) => <Phone x={0} y={0} s={1.3} f={f} k={f} mode="qr" />,
  tax: () => <g transform="rotate(-12)"><path d="M-170,-90 L110,-90 L190,0 L110,90 L-170,90 Z" fill="#ffd166" stroke={INK} strokeWidth={8} /><circle cx={120} cy={0} r={16} fill="#fff" stroke={INK} strokeWidth={5} /><text x={-40} y={25} textAnchor="middle" fontFamily="Lilita" fontSize={80} fill={INK}>$9.99</text><text x={-40} y={80} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill="#e63946">+ TAX</text></g>,
  cricket: () => <g><Bat x={-60} y={60} r={-25} /><Bat x={60} y={60} r={25} /><circle cx={0} cy={-120} r={34} fill="#b5102c" stroke={INK} strokeWidth={6} /><path d="M-26,-130 Q0,-110 26,-130" fill="none" stroke="#fff" strokeWidth={4} /></g>,
  nfl: (f) => <g><Football x={-90} y={20} s={2.2} /><g transform="translate(150,-20)"><circle r={80} fill="#fff" stroke={INK} strokeWidth={7} /><line x1={0} y1={0} x2={Math.cos(f * 0.08) * 60} y2={Math.sin(f * 0.08) * 60} stroke="#e63946" strokeWidth={7} strokeLinecap="round" /><rect x={-14} y={-104} width={28} height={22} rx={5} fill={INK} /></g></g>,
  langs: () => <g>{[['#ff9933', -140, -80], ['#2a9d8f', 120, -100], ['#e63946', -100, 80], ['#7b2cbf', 140, 70]].map(([c, x, y], i) => <g key={i} transform={`translate(${x},${y})`}><rect x={-100} y={-50} width={200} height={100} rx={40} fill={c as string} stroke={INK} strokeWidth={6} /><circle cx={-40} r={10} fill="#fff" /><circle r={10} fill="#fff" /><circle cx={40} r={10} fill="#fff" /></g>)}</g>,
  data: (f) => <g><rect x={-90} y={-170} width={180} height={340} rx={26} fill="#222" stroke={INK} strokeWidth={7} /><rect x={-76} y={-148} width={152} height={296} rx={14} fill="#3ec1ff" />{[0, 1, 2, 3].map((i) => <rect key={i} x={-50 + i * 28} y={40 - i * 34} width={20} height={30 + i * 34} rx={4} fill="#fff" opacity={(Math.floor(f / 12) % 5) > i ? 1 : 0.35} />)}</g>,
  film: () => <g><rect x={-180} y={-60} width={360} height={200} rx={14} fill="#222" stroke={INK} strokeWidth={8} /><g transform="rotate(-14 -180 -60)"><rect x={-180} y={-120} width={360} height={60} fill="#fff" stroke={INK} strokeWidth={7} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-160 + i * 76},-120 l40,0 l-30,60 l-40,0 z`} fill={INK} />)}</g><text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill="#ffd166">ACTION!</text></g>,
  house: () => <g><path d="M-230,0 L0,-170 L230,0 Z" fill="#c1440e" stroke={INK} strokeWidth={8} /><rect x={-200} y={0} width={400} height={180} fill="#fff8e8" stroke={INK} strokeWidth={8} />{[-140, 60].map((x) => <rect key={x} x={x} y={40} width={80} height={60} fill="#cfe8ff" stroke={INK} strokeWidth={5} />)}<rect x={-40} y={80} width={70} height={100} fill="#8a5a2b" stroke={INK} strokeWidth={5} /></g>,
};
const PAPER = '#efe3c8';
export const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p;
  const z = 1 + 0.05 * eIO(k / Math.max(1, d));
  const icon = ICONS[p.img];
  return <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i * 13) * W} cy={hash(i * 7) * H} r={40 + hash(i) * 120} fill="#e6d6b4" opacity={0.3} />)}{Array.from({length: 14}, (_, i) => <line key={'l' + i} x1={0} y1={i * 80} x2={W} y2={i * 80} stroke="#d9c79f" strokeWidth={2} />)}</svg>
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 45%'}}>
      <div style={{position: 'absolute', left: 120, top: 110, width: 760, height: 700, borderRadius: 40, background: '#fff8e8', border: `8px solid ${INK}`, boxShadow: `0 14px 0 ${INK}`, transform: `rotate(-2deg) scale(${back(k / 18)})`}}>
        <svg width={760} height={700} style={{position: 'absolute', inset: 0, overflow: 'visible'}}><g transform="translate(380,350)">{icon ? icon(f) : null}</g></svg>
      </div>
      <div style={{position: 'absolute', left: 960, top: 230, width: 860, transform: `translateX(${(1 - eOut((k - 8) / 20)) * 300}px)`, opacity: eOut((k - 8) / 14)}}>
        <div style={{display: 'inline-block', padding: '8px 22px', borderRadius: 14, background: '#2a9d5c', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 40, color: '#fff', letterSpacing: 2, transform: `rotate(-3deg) scale(${back((k - 14) / 12)})`}}>✔ REAL FACT</div>
        <div style={{marginTop: 30, fontFamily: 'Lilita', fontSize: 90, lineHeight: 1.02, color: '#c1121f', WebkitTextStroke: `4px ${INK}`, textShadow: `0 8px 0 ${INK}`}}>{p.year}</div>
        <div style={{marginTop: 24, fontFamily: 'Lilita', fontSize: 54, lineHeight: 1.1, color: '#3b2414'}}>{p.label}</div>
      </div>
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 70, background: 'rgba(59,47,36,.94)', transform: `translateY(${(1 - eOut(k / 18)) * 80}px)`, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 16}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 22, color: '#cdbb93'}}>SOURCE: {p.src}</div>
    </div>
    <AbsoluteFill style={{boxShadow: 'inset 0 0 200px rgba(90,60,20,.35)'}} />
  </AbsoluteFill>;
};

export const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(105deg, #ff9933 0%, #ffcf8a 49.8%, #3c5ba8 50.2%, #1d3c78 100%)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', opacity: eOut(k / 8), transform: `scale(${0.9 + 0.1 * eOut(k / 14)})`, fontFamily: 'Lilita', fontSize: 110, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: `5px ${INK}`, textShadow: `0 9px 0 ${INK}`}} dangerouslySetInnerHTML={{__html: TL.question}} />
    <Char a={{c: 'US', x: 620, y: 860 + (1 - eOut(k / 18)) * 300, r: 150, e: 'laugh', look: 1}} f={f} ex={{lively: 1}} />
    <Char a={{c: 'IN', x: 1300, y: 860 + (1 - eOut((k - 4) / 18)) * 300, r: 150, e: 'laugh', look: -1}} f={f + 9} ex={{lively: 1}} />
  </AbsoluteFill>;
};
