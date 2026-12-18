// Extra props/FX for the India War (MEGA-GLOOP kaiju, missiles, jets, carrier, HP bar) and India Christmas (mango tree, paper stars, diyas, cake)
import React from 'react';
import {W, H, clamp, eOut, eIO, back, lerp, hash, LINES} from './WedCore';
import {INK, Emoji} from './WedChars';

const lastAt = (f: number, key: string, s0 = 0) => { let v: any; let at = -1; for (const l of LINES) if (l.start <= f && l.start >= s0 && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
export const hpAt = (f: number) => { const h = lastAt(f, 'hit'); return {hp: h.v === undefined ? 100 : h.v, at: h.at}; };

// ---------------------------------------------------------------- MEGA-GLOOP (cartoon jelly kaiju, purple, big eyes, tentacle arms)
export const Kaiju: React.FC<{f: number; x: number; y: number; sc: number; s: any}> = ({f, x, y, sc, s}) => {
  const k = f - s.start;
  const rise = s.p.rise ? (() => { const r = lastAt(f, 'rise', s.start); const t0 = r.at >= 0 ? r.at : s.start + 9999; return eOut(clamp((f - t0) / 170)); })() : 1;
  const roar = lastAt(f, 'roar', s.start); const rk = roar.at >= 0 ? f - roar.at : 999; const roaring = rk >= 8 && rk < 80;
  const hit = lastAt(f, 'hit', s.start); const hk = hit.at >= 0 ? f - hit.at - 30 : 999; const hurt = hk >= 0 && hk < 40;
  const grow = lastAt(f, 'grow', s.start); const gk = grow.at >= 0 ? eOut(clamp((f - grow.at) / 80)) : 0;
  const def = lastAt(f, 'defeat', s.start); const dk = def.at >= 0 ? clamp((f - def.at - 40) / 110) : 0;
  const S = sc * (1 + gk * 0.15) * (roaring ? 1 + 0.04 * Math.sin(rk * 0.6) : 1);
  const bob = Math.sin(f * 0.045) * 14 + (hurt ? Math.sin(hk * 1.3) * 12 * (1 - hk / 40) : 0);
  const sink = (1 - rise) * 700 + eIO(dk) * 760;
  const tilt = Math.sin(f * 0.03) * 3 + (def.at >= 0 ? Math.sin((f - def.at) * 0.25) * 10 * (1 - dk) + dk * 25 : 0);
  const mouth = roaring ? 0.9 : hurt ? 0.5 : 0.25 + 0.08 * Math.sin(f * 0.1);
  const arm = (side: number) => { const a = Math.sin(f * 0.06 + side) * 18 + (roaring ? -40 : 0); const bx = side * 170, by = -40;
    return <path d={`M${bx},${by} q${side * 90},${-60 + a} ${side * 150},${-140 + a * 2} q${side * 20},-30 ${side * -10},-40 q${side * -40},20 ${side * -40},60 q${side * -40},70 ${side * -110},90`} fill="#7b3fc4" stroke={INK} strokeWidth={9} strokeLinejoin="round" />; };
  return <div style={{position: 'absolute', left: x, top: y + sink + bob, transform: `translate(-50%,-50%) scale(${S}) rotate(${tilt}deg)`, transformOrigin: '50% 70%'}}>
    <svg width={700} height={760} viewBox="-350 -420 700 760" style={{overflow: 'visible', filter: hurt ? 'brightness(1.6)' : undefined}}>
      <defs><radialGradient id="kg" cx="40%" cy="30%"><stop offset="0" stopColor="#b98af0" /><stop offset="0.6" stopColor="#8a4fd6" /><stop offset="1" stopColor="#5a2a99" /></radialGradient></defs>
      {arm(-1)}{arm(1)}
      {/* spikes */}
      {Array.from({length: 7}, (_, i) => { const a = -Math.PI * 0.85 + i * (Math.PI * 0.7 / 6); const r0 = 230, x0 = Math.cos(a) * r0, y0 = Math.sin(a) * r0 * 1.1 - 40; return <path key={i} d={`M${x0 - 30},${y0 + 14} L${x0 * 1.18},${y0 * 1.18 - 30} L${x0 + 30},${y0 + 14} Z`} fill="#ffcc33" stroke={INK} strokeWidth={8} strokeLinejoin="round" />; })}
      <path d="M-240,340 C-280,120 -260,-150 -150,-250 C-60,-330 60,-330 150,-250 C260,-150 280,120 240,340 Z" fill="url(#kg)" stroke={INK} strokeWidth={11} />
      {/* slime drips + spots */}
      {[[-120, 40, 26], [90, -60, 20], [140, 120, 30], [-60, 180, 18], [-170, -90, 16]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#6a35b0" opacity={0.6} />)}
      {[-150, -40, 70, 170].map((dx, i) => { const L = 30 + 30 * (0.5 + 0.5 * Math.sin(f * 0.05 + i * 2)); return <path key={i} d={`M${dx - 14},300 q14,${L} 28,0`} fill="#8a4fd6" stroke={INK} strokeWidth={6} />; })}
      {/* eyes */}
      {[-85, 85].map((ex, i) => <g key={i}>
        <ellipse cx={ex} cy={-120} rx={62} ry={70 * (hurt ? 0.4 : 1)} fill="#fffbe0" stroke={INK} strokeWidth={9} />
        {!hurt && <circle cx={ex + Math.sin(f * 0.02) * 12} cy={-108} r={28} fill="#ff2a2a" stroke={INK} strokeWidth={5} />}
        {!hurt && <circle cx={ex + Math.sin(f * 0.02) * 12 - 9} cy={-118} r={9} fill="#fff" />}
        <path d={`M${ex * 1.82},-205 L${ex * 0.3},-170`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
      </g>)}
      {/* mouth */}
      <path d={`M-120,20 Q0,${20 + 160 * mouth} 120,20 Q0,${20 + 40 * mouth} -120,20 Z`} fill="#3a0d4f" stroke={INK} strokeWidth={8} />
      {Array.from({length: 6}, (_, i) => { const tx = -95 + i * 38; return <path key={i} d={`M${tx},${24 + 6 * mouth} l14,${30 + 20 * mouth} l14,${-30 - 20 * mouth}Z`} fill="#fff" stroke={INK} strokeWidth={4} />; })}
      {/* water line: wide sea band fading at the sides (no hard edges), white crest */}
      <defs><linearGradient id="kw" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#2f7fb5" stopOpacity="0" /><stop offset="0.3" stopColor="#2f7fb5" stopOpacity="0.85" /><stop offset="0.7" stopColor="#2f7fb5" stopOpacity="0.85" /><stop offset="1" stopColor="#2f7fb5" stopOpacity="0" /></linearGradient>
        <linearGradient id="kc" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#e8f6ff" stopOpacity="0" /><stop offset="0.3" stopColor="#e8f6ff" stopOpacity="1" /><stop offset="0.7" stopColor="#e8f6ff" stopOpacity="1" /><stop offset="1" stopColor="#e8f6ff" stopOpacity="0" /></linearGradient></defs>
      <path d={`M-700,318 ${Array.from({length: 23}, (_, i) => `Q${-670 + i * 60},${300 + Math.sin(f * 0.15 + i) * 10} ${-640 + i * 60},318`).join(' ')} L700,440 L-700,440 Z`} fill="url(#kw)" />
      <path d={`M-700,318 ${Array.from({length: 23}, (_, i) => `Q${-670 + i * 60},${300 + Math.sin(f * 0.15 + i) * 10} ${-640 + i * 60},318`).join(' ')}`} fill="none" stroke="url(#kc)" strokeWidth={9} strokeLinecap="round" />
    </svg>
    {roaring && <div style={{position: 'absolute', left: 350, top: 120, transform: `translate(-50%,-50%) scale(${back(clamp((rk - 8) / 12))}) rotate(-6deg)`, fontFamily: 'Lilita', fontSize: 120, color: '#ff4d6d', WebkitTextStroke: `5px ${INK}`, textShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>ROOOAR!</div>}
  </div>;
};
// rockets from (x0,y0) to (x1,y1), n staggered
export const Missiles: React.FC<{f: number; t0: number; x0: number; y0: number; x1: number; y1: number; n?: number}> = ({f, t0, x0, y0, x1, y1, n = 4}) => <>
  {Array.from({length: n}, (_, i) => { const k = f - t0 - i * 7; if (k < 0 || k > 60) return null; const u = clamp(k / 34);
    const x = lerp(x0, x1 + (hash(i * 3) - 0.5) * 120, u), y = lerp(y0, y1 + (hash(i * 5) - 0.5) * 120, u) - Math.sin(u * Math.PI) * 220;
    const ang = Math.atan2(lerp(y0, y1, Math.min(1, u + 0.03)) - Math.sin(Math.min(1, u + 0.03) * Math.PI) * 220 - y, lerp(x0, x1, Math.min(1, u + 0.03)) - x) * 180 / Math.PI;
    if (u >= 1) { const b = k - 34; return <div key={i} style={{position: 'absolute', left: x - 90, top: y - 90, width: 180, height: 180, transform: `scale(${eOut(clamp(b / 10)) * (1.4 - b / 40)})`, opacity: clamp((26 - b) / 10)}}><svg width={180} height={180} viewBox="-90 -90 180 180">{Array.from({length: 12}, (_, j) => { const a = j * Math.PI / 6, rr = j % 2 ? 50 : 86; return null; })}<path d={Array.from({length: 16}, (_, j) => { const a = j * Math.PI / 8, rr = j % 2 ? 48 : 86; return `${j ? 'L' : 'M'}${Math.cos(a) * rr},${Math.sin(a) * rr}`; }).join('') + 'Z'} fill="#ffb703" stroke={INK} strokeWidth={6} /><circle r={34} fill="#fff3b0" /></svg></div>; }
    return <div key={i} style={{position: 'absolute', left: x - 30, top: y - 12, transform: `rotate(${ang}deg)`}}>
      <svg width={60} height={24} viewBox="0 0 60 24"><path d="M2,12 L14,4 L48,6 Q58,12 48,18 L14,20 Z" fill="#e9ecef" stroke={INK} strokeWidth={3} /><path d="M14,4 L8,-2 L20,5Z M14,20 L8,26 L20,19Z" fill="#e63946" stroke={INK} strokeWidth={2} /><circle cx={2} cy={12} r={6 + Math.sin(k) * 2} fill="#ff9f1c" /></svg>
    </div>; })}
</>;
// jets flyby with tricolour (FR) or plain smoke
export const Jets: React.FC<{f: number; t0: number; tri?: boolean; y?: number}> = ({f, t0, tri = true, y = 230}) => { const k = f - t0; if (k < 0 || k > 200) return null;
  const cols = tri ? ['#0055A4', '#ffffff', '#EF4135'] : ['#dde', '#dde', '#dde'];
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    {cols.map((c, i) => { const u = clamp(k / 120); const x = lerp(-300, W + 400, u) - i * 40; const yy = y + i * 46 - Math.sin(u * 3) * 30;
      const trail = Math.min(x + 300, 1400); return <g key={i}>
        <path d={`M${x - trail},${yy + 8 + Math.sin(f * 0.1 + i) * 3} L${x - 30},${yy + 8}`} stroke={c} strokeWidth={26} strokeLinecap="round" opacity={0.85 * clamp((200 - k) / 60)} />
        <g transform={`translate(${x},${yy}) rotate(${-4 + Math.sin(u * 3) * 4})`}>
          <path d="M-60,8 L40,0 Q75,6 40,14 Z" fill="#c7ced8" stroke={INK} strokeWidth={4} /><path d="M-10,6 L-40,-30 L-24,-30 L14,4 Z M-10,12 L-36,36 L-22,36 L12,14Z" fill="#9aa5b4" stroke={INK} strokeWidth={3} />
          <path d="M-58,6 L-70,-14 L-52,-12 L-44,6Z" fill="#9aa5b4" stroke={INK} strokeWidth={3} /><ellipse cx={22} cy={4} rx={12} ry={5} fill="#4cc9f0" stroke={INK} strokeWidth={2} />
        </g></g>; })}
  </svg>; };
// aircraft carrier silhouette sailing
export const Carrier: React.FC<{f: number; t0: number; x: number; y: number}> = ({f, t0, x, y}) => { const k = f - t0; const u = eOut(clamp(k / 160)); const xx = lerp(x - 700, x, u);
  return <div style={{position: 'absolute', left: xx, top: y + Math.sin(f * 0.05) * 5}}><svg width={560} height={170} viewBox="0 0 560 170">
    <path d="M10,90 L540,80 L500,150 L60,150 Z" fill="#7d8a99" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M0,78 L555,70 L548,90 L8,96Z" fill="#5c6773" stroke={INK} strokeWidth={5} />
    <rect x={340} y={22} width={60} height={52} fill="#9aa5b4" stroke={INK} strokeWidth={5} /><rect x={355} y={4} width={10} height={20} fill="#5c6773" stroke={INK} strokeWidth={3} />
    <rect x={348} y={32} width={44} height={10} fill="#4cc9f0" stroke={INK} strokeWidth={2} />
    <g transform="translate(150,30)"><rect width={60} height={40} fill="#fff" stroke={INK} strokeWidth={3} /><rect width={60} height={13.3} fill="#FF9933" /><rect y={26.7} width={60} height={13.3} fill="#138808" /><circle cx={30} cy={20} r={5} fill="none" stroke="#000080" strokeWidth={2} /><line x1={0} y1={0} x2={0} y2={60} stroke={INK} strokeWidth={4} /></g>
    {Array.from({length: 6}, (_, i) => <path key={i} d={`M${60 + i * 80},${150 + 4} q20,${8 + Math.sin(f * 0.2 + i) * 4} 40,0`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.8} />)}
  </svg></div>; };
export const HPBar: React.FC<{f: number}> = ({f}) => { const {hp, at} = hpAt(f); const k = at >= 0 ? f - at - 30 : 999; const shown = k >= 0 ? hp : hpAt(at - 1).hp; const prev = at >= 0 ? hpAt(at - 1).hp : 100;
  const cur = k < 0 ? prev : lerp(prev, hp, eOut(clamp(k / 30)));
  const col = cur > 60 ? '#53ff7a' : cur > 30 ? '#ffd166' : '#ff3b3b';
  return <div style={{position: 'absolute', left: W / 2 - 300, top: 22, width: 600, padding: '8px 14px 10px', borderRadius: 14, background: 'linear-gradient(180deg,#221033,#120820)', border: `5px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,.35)', transform: k >= 0 && k < 16 ? `translateX(${Math.sin(k * 2) * 6}px)` : undefined}}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Lilita', fontSize: 20, letterSpacing: 2, color: '#c77dff'}}><span>MEGA-GLOOP</span><span style={{color: col}}>{Math.round(cur)} HP</span></div>
    <div style={{marginTop: 6, height: 22, borderRadius: 11, background: '#2a1a3a', border: `3px solid ${INK}`, overflow: 'hidden'}}><div style={{width: `${cur}%`, height: '100%', background: `linear-gradient(180deg, ${col}, ${col}aa)`, boxShadow: `0 0 12px ${col}`}} /></div>
  </div>; };

// ---------------------------------------------------------------- Christmas props
export const MangoTree: React.FC<{f: number; x: number; y: number; lvl: number; starOn: number}> = ({f, x, y, lvl, starOn}) => {
  const leaves = Array.from({length: 26}, (_, i) => ({a: hash(i * 7) * Math.PI * 2, r: 40 + hash(i * 3) * 140, s: 0.8 + hash(i * 11) * 0.5}));
  return <div style={{position: 'absolute', left: x - 220, top: y - 560}}><svg width={440} height={580} viewBox="-220 -560 440 580" style={{overflow: 'visible'}}>
    <path d="M-28,0 C-22,-90 -30,-160 -10,-240 L14,-240 C24,-160 20,-90 30,0Z" fill="#8a5a2b" stroke={INK} strokeWidth={7} />
    <path d="M-10,-200 Q-80,-250 -110,-300 M10,-210 Q80,-260 110,-310" stroke="#8a5a2b" strokeWidth={18} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-360} rx={190} ry={150} fill="#2f8f3a" stroke={INK} strokeWidth={8} />
    {leaves.map((l, i) => <ellipse key={i} cx={Math.cos(l.a) * l.r * 0.95} cy={-360 + Math.sin(l.a) * l.r * 0.7} rx={34 * l.s} ry={14 * l.s} fill={i % 2 ? '#3fae4a' : '#257a30'} stroke={INK} strokeWidth={3} transform={`rotate(${l.a * 57} ${Math.cos(l.a) * l.r * 0.95} ${-360 + Math.sin(l.a) * l.r * 0.7})`} />)}
    {[[-60, -330], [70, -300], [-20, -410]].map(([a, b], i) => <g key={'m' + i}><ellipse cx={a} cy={b} rx={18} ry={24} fill="#ffb703" stroke={INK} strokeWidth={4} /></g>)}
    {lvl >= 1 && <path d={`M-170,-330 Q0,-260 170,-340 M-150,-420 Q0,-360 150,-430`} stroke="#ffd166" strokeWidth={9} fill="none" strokeDasharray="4 10" strokeLinecap="round" />}
    {lvl >= 1 && Array.from({length: 12}, (_, i) => { const a = hash(i * 13) * Math.PI * 2, r = 40 + hash(i * 17) * 130; const on = (Math.floor(f / 14) + i) % 3 !== 0; return <circle key={'b' + i} cx={Math.cos(a) * r} cy={-360 + Math.sin(a) * r * 0.65} r={12} fill={['#e63946', '#4cc9f0', '#ffd166', '#c77dff'][i % 4]} stroke={INK} strokeWidth={3} opacity={on ? 1 : 0.55} />; })}
    {lvl >= 1 && [-110, 0, 110].map((bx, i) => <g key={'bell' + i} transform={`translate(${bx},${-300 + (i % 2) * 40}) rotate(${Math.sin(f * 0.08 + i) * 12})`}><path d="M-14,0 Q-14,-26 0,-28 Q14,-26 14,0 L18,6 L-18,6Z" fill="#ffd166" stroke={INK} strokeWidth={3} /><circle cy={9} r={4} fill={INK} /></g>)}
    {lvl >= 1 && <g transform={`translate(0,-520) rotate(${Math.sin(f * 0.04) * 4})`} opacity={starOn}>
      <circle r={70} fill="#ffe066" opacity={0.25 + 0.15 * Math.sin(f * 0.1)} />
      <path d={Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 22 : 50; return `${i ? 'L' : 'M'}${Math.cos(a) * rr},${Math.sin(a) * rr}`; }).join('') + 'Z'} fill="#ffd166" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>}
  </svg></div>; };
// hanging paper star lanterns (Kerala/Goa style)
export const StarLanterns: React.FC<{f: number; n: number; on: number}> = ({f, n, on}) => <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
  <path d={`M-20,40 ${Array.from({length: n + 1}, (_, i) => `Q${(i + 0.5) * (W / n)},${110} ${(i + 1) * (W / n)},40`).join(' ')}`} stroke="#3a2a1a" strokeWidth={4} fill="none" />
  {Array.from({length: n}, (_, i) => { const cx = (i + 0.5) * (W / n), cy = 120 + Math.sin(f * 0.04 + i) * 4; const col = ['#e63946', '#ffd166', '#4cc9f0', '#ff5d8f', '#80ed99', '#c77dff'][i % 6]; const sw = Math.sin(f * 0.03 + i * 1.3) * 6;
    const lit = on * (0.75 + 0.25 * Math.sin(f * 0.12 + i));
    return <g key={i} transform={`rotate(${sw} ${cx} 75)`}>
      <line x1={cx} y1={75} x2={cx} y2={cy - 50} stroke="#3a2a1a" strokeWidth={3} />
      <circle cx={cx} cy={cy} r={78} fill={col} opacity={0.22 * lit} />
      <path d={Array.from({length: 10}, (_, j) => { const a = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? 22 : 52; return `${j ? 'L' : 'M'}${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`; }).join('') + 'Z'} fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" style={{filter: `brightness(${0.6 + 0.6 * lit})`}} />
      {[-10, 0, 10].map((t, j) => <path key={j} d={`M${cx + t - 4},${cy + 40} l4,${30 + j * 6} l4,${-30 - j * 6}`} stroke={col} strokeWidth={3} fill="none" />)}
    </g>; })}
</svg>;
export const Diyas: React.FC<{f: number; n?: number; y?: number}> = ({f, n = 14, y = 1010}) => <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
  {Array.from({length: n}, (_, i) => { const cx = 70 + i * ((W - 140) / (n - 1)), fl = 1 + 0.15 * Math.sin(f * 0.3 + i * 1.7);
    return <g key={i}><circle cx={cx} cy={y - 24} r={46} fill="#ffb703" opacity={0.18} />
      <path d={`M${cx - 34},${y - 10} Q${cx},${y + 26} ${cx + 34},${y - 10} Z`} fill="#c8553d" stroke={INK} strokeWidth={4} />
      <path d={`M${cx},${y - 14 - 30 * fl} Q${cx + 11},${y - 22} ${cx},${y - 10} Q${cx - 11},${y - 22} ${cx},${y - 14 - 30 * fl}Z`} fill="#ffd166" stroke="#ff7b00" strokeWidth={3} /></g>; })}
</svg>;
export const Cake: React.FC<{x: number; y: number; f: number; cold?: boolean}> = ({x, y, f, cold}) => <div style={{position: 'absolute', left: x - 90, top: y - 120}}>
  <svg width={180} height={150} viewBox="0 0 180 150"><ellipse cx={90} cy={132} rx={86} ry={14} fill="#fff" stroke={INK} strokeWidth={4} />
    <path d="M20,60 L160,60 L160,122 Q90,138 20,122Z" fill="#6b3a1e" stroke={INK} strokeWidth={5} />
    <path d="M20,60 Q90,40 160,60 Q90,78 20,60Z" fill="#8a4b25" stroke={INK} strokeWidth={4} />
    {Array.from({length: 12}, (_, i) => <circle key={i} cx={34 + (i % 6) * 22} cy={82 + Math.floor(i / 6) * 22} r={4} fill={i % 3 ? '#2b0f05' : '#e63946'} />)}
    {!cold && [0, 1, 2].map((i) => <path key={i} d={`M${60 + i * 30},40 q-10,-${14} 0,-${26} q10,-12 0,-24`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.5 + 0.3 * Math.sin(f * 0.1 + i)} transform={`translate(0,${-((f * 0.5 + i * 10) % 14)})`} />)}
  </svg></div>;
export {Emoji};
