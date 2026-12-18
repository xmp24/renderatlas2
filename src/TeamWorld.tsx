// Nation Games: shared world pieces (crowds, stadium, jumbotron, camera, transitions, overlays)
import React from 'react';
import {Img, staticFile} from 'remotion';
import {INK, FlagDot} from './TeamChars';
import {W, H, clamp, eOut, eIO, back, lerp, hash, LINES, Line, CFG} from './TeamCore';
import {Ambient} from './TeamAmbient';

// ---------------------------------------------------------------- camera
export type Shot = {x: number; y: number; z: number};
export const toScreen = (p: {x: number; y: number}, c: Shot) => ({x: (p.x - c.x) * c.z + W / 2, y: (p.y - c.y) * c.z + H / 2});
export const sceneLines = (s: any) => LINES.filter((l) => l.start >= s.start && l.start < s.end);
export const curLine = (s: any, f: number): Line | null => { let r: Line | null = null; for (const l of LINES) if (l.start >= s.start && l.start < s.end && l.start <= f) r = l; return r; };
// shot for the current line with a slow push-in and drift; `dyn` lets a scene supply live (tracking) shots
export const camAt = (s: any, f: number, shots: Record<string, Shot>, first: string, dyn?: (name: string, l: Line | null) => Shot | null, shake = 0): Shot => {
  const l = curLine(s, f);
  const name = l ? (l.cam || 'spk') : first;
  const a = l ? l.start : s.start, b = l ? Math.max(l.end + 20, l.start + 60) : (sceneLines(s)[0]?.start || s.end);
  let sh = (dyn && dyn(name, l)) || shots[name] || shots[first];
  const u = eIO(clamp((f - a) / Math.max(1, b - a)));
  const i = l ? LINES.indexOf(l) : 0;
  const dir = i % 2 ? 1 : -1;
  const z = sh.z * (1 + 0.055 * u);
  const sx = shake ? Math.sin(f * 1.7) * shake + Math.sin(f * 2.9) * shake * 0.5 : 0;
  const sy = shake ? Math.cos(f * 2.3) * shake * 0.7 : 0;
  return {x: sh.x + dir * 22 * u / sh.z + sx, y: sh.y - 6 * u + sy, z};
};
export const World: React.FC<{c: Shot; w: number; h: number; children: React.ReactNode; style?: React.CSSProperties}> = ({c, w, h, children, style}) =>
  <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: `translate(${W / 2 - c.x * c.z}px, ${H / 2 - c.y * c.z}px) scale(${c.z})`, filter: CFG.plate ? 'drop-shadow(0 10px 8px rgba(0,0,0,.32)) saturate(1.06)' : undefined, ...style}}>{children}</div>;

// ---------------------------------------------------------------- crowd (cheap gradient-flag balls)
const CG: Record<string, [string, string[]]> = {
  FR: ['v', ['#0055A4', '#fff', '#EF4135']], IT: ['v', ['#009246', '#fff', '#CE2B37']], MX: ['v', ['#006847', '#fff', '#CE1126']], NG: ['v', ['#008751', '#fff', '#008751']],
  CA: ['v', ['#D52B1E', '#fff', '#D52B1E']], DE: ['h', ['#111', '#DD0000', '#FFCE00']], NL: ['h', ['#AE1C28', '#fff', '#21468B']], IN: ['h', ['#FF9933', '#fff', '#138808']],
  ID: ['h', ['#E70011', '#fff']], ES: ['h', ['#AA151B', '#F1BF00', '#F1BF00', '#AA151B']], US: ['h', ['#B22234', '#fff', '#B22234', '#fff', '#3C3B6E']],
  UK: ['h', ['#012169', '#C8102E', '#012169']], AR: ['h', ['#74ACDF', '#fff', '#74ACDF']], PL: ['h', ['#fff', '#DC143C']], SE: ['h', ['#006AA7', '#FECC02', '#006AA7']],
  BR: ['r', ['#FFDF00', '#009C3B']], JP: ['r', ['#BC002D', '#fff']], KR: ['r', ['#CD2E3A', '#fff']], AU: ['h', ['#012169', '#012169']], TR: ['r', ['#fff', '#E30A17']],
  EG: ['h', ['#CE1126', '#fff', '#111']], TH: ['h', ['#A51931', '#fff', '#2D2A4A', '#fff', '#A51931']], CO: ['h', ['#FCD116', '#FCD116', '#003893', '#CE1126']], PH: ['h', ['#0038A8', '#CE1126']],
};
export const CROWDC = Object.keys(CG);
export const CrowdDefs: React.FC = () => <defs>
  {Object.entries(CG).map(([c, [k, cols]]) => {
    if (k === 'r') return <radialGradient key={c} id={`cg${c}`} cx="0.5" cy="0.5" r="0.5"><stop offset="0.45" stopColor={cols[0]} /><stop offset="0.47" stopColor={cols[1]} /></radialGradient>;
    const n = cols.length;
    return <linearGradient key={c} id={`cg${c}`} x1="0" y1="0" x2={k === 'v' ? 1 : 0} y2={k === 'v' ? 0 : 1}>
      {cols.flatMap((col, i) => [<stop key={i + 'a'} offset={i / n} stopColor={col} />, <stop key={i + 'b'} offset={(i + 1) / n} stopColor={col} />])}
    </linearGradient>;
  })}
  <radialGradient id="cgShade" cx="0.35" cy="0.3" r="0.75"><stop offset="0" stopColor="#fff" stopOpacity="0.35" /><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.35" /></radialGradient>
</defs>;
// rows of fans on tiers: x0..x0+w, top y0, each row `rh` lower; excite 0..1 (jumping), wave = Mexican wave on/off
export const Crowd: React.FC<{f: number; x0: number; y0: number; w: number; rows: number; r: number; rh?: number; excite?: number; wave?: number; seed?: number; dim?: number; flags?: number}> = ({f, x0, y0, w, rows, r, rh, excite = 0.3, wave = 0, seed = 0, dim = 0, flags = 0.12}) => {
  const out: React.ReactNode[] = [];
  const step = r * 2.15, RH = rh || r * 1.9;
  for (let row = 0; row < rows; row++) {
    const n = Math.floor(w / step);
    const off = (row % 2) * step * 0.5;
    for (let i = 0; i < n; i++) {
      const j = seed * 7919 + row * 131 + i;
      const c = CROWDC[Math.floor(hash(j) * CROWDC.length)];
      const x = x0 + off + i * step + (hash(j * 3) - 0.5) * r * 0.5;
      const ph = hash(j * 5) * 6.28;
      const jump = excite > 0 ? Math.max(0, Math.sin(f * (0.16 + hash(j * 7) * 0.12) + ph)) * r * 0.9 * excite : 0;
      const wv = wave ? Math.max(0, Math.sin((x - f * 9) / 260)) ** 6 * r * 1.6 * wave : 0;
      const y = y0 + row * RH - jump - wv;
      const look = Math.sin(f * 0.02 + ph) * r * 0.12;
      out.push(<g key={j}>
        <circle cx={x} cy={y} r={r} fill={`url(#cg${c})`} stroke={INK} strokeWidth={r * 0.12} />
        <circle cx={x} cy={y} r={r} fill="url(#cgShade)" />
        <circle cx={x - r * 0.3 + look} cy={y - r * 0.1} r={r * 0.17} fill="#fff" /><circle cx={x + r * 0.3 + look} cy={y - r * 0.1} r={r * 0.17} fill="#fff" />
        <circle cx={x - r * 0.3 + look * 1.3} cy={y - r * 0.08} r={r * 0.09} fill={INK} /><circle cx={x + r * 0.3 + look * 1.3} cy={y - r * 0.08} r={r * 0.09} fill={INK} />
        {hash(j * 11) < flags && <g transform={`translate(${x + r * 0.9},${y - r * 0.4}) rotate(${Math.sin(f * 0.15 + ph) * 22})`}><line x1={0} y1={0} x2={0} y2={-r * 2.4} stroke="#5a4632" strokeWidth={r * 0.14} /><rect x={0} y={-r * 2.4} width={r * 1.7} height={r * 1.1} fill={`url(#cg${c})`} stroke={INK} strokeWidth={r * 0.08} /></g>}
      </g>);
    }
  }
  return <g opacity={1 - dim * 0.6}>{out}</g>;
};

// ---------------------------------------------------------------- stadium backdrop (sky + stands + lights). size w x h, field line at fy
export const Stadium: React.FC<{f: number; w: number; h: number; fy: number; tod?: string; excite?: number; wave?: number; rows?: number; seed?: number; crowdR?: number; empty?: boolean; board?: React.ReactNode}> = ({f, w, h, fy, tod = 'day', excite = 0.3, wave = 0, rows = 7, seed = 1, crowdR = 15, empty, board}) => {
  const night = tod === 'night' || tod === 'lonely';
  const sky = tod === 'lonely' ? ['#1a2236', '#3b4a66'] : tod === 'night' ? ['#0b1030', '#243a7a'] : tod === 'up' ? ['#ff9a5a', '#ffd9a0'] : ['#3a8ee6', '#bfe6ff'];
  const standTop = fy - rows * crowdR * 1.9 - 70;
  if (CFG.plate) return null;
  return <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
    <CrowdDefs />
    <defs>
      <linearGradient id={`sky${tod}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient>
      <linearGradient id="standG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night ? '#1d2540' : '#3d4a6b'} /><stop offset="1" stopColor={night ? '#121729' : '#283350'} /></linearGradient>
      <radialGradient id="beam" cx="0.5" cy="0" r="1"><stop offset="0" stopColor="#fffbe0" stopOpacity={night ? 0.5 : 0.18} /><stop offset="1" stopColor="#fffbe0" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={w} height={fy} fill={`url(#sky${tod})`} />
    {night && Array.from({length: 60}, (_, i) => <circle key={i} cx={hash(i * 3 + seed) * w} cy={hash(i * 5 + seed) * standTop} r={1.4 + hash(i) * 1.8} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(f * 0.03 + i))} />)}
    {!night && Array.from({length: 5}, (_, i) => { const x = ((hash(i * 9 + seed) * w + f * (0.25 + i * 0.05)) % (w + 400)) - 200; const y = 40 + hash(i * 4) * standTop * 0.5; return <g key={i} opacity={0.8}><ellipse cx={x} cy={y} rx={110} ry={30} fill="#fff" /><ellipse cx={x + 60} cy={y - 18} rx={70} ry={34} fill="#fff" /><ellipse cx={x - 50} cy={y - 10} rx={60} ry={26} fill="#fff" /></g>; })}
    {/* roof ring + light towers */}
    <path d={`M0,${standTop - 40} Q${w / 2},${standTop - 110} ${w},${standTop - 40} V${standTop + 10} Q${w / 2},${standTop - 60} 0,${standTop + 10} Z`} fill={night ? '#2a3150' : '#d9dee8'} stroke={INK} strokeWidth={5} />
    {Array.from({length: Math.max(2, Math.round(w / 900))}, (_, i) => { const x = (i + 0.5) * w / Math.max(2, Math.round(w / 900)); return <g key={i}>
      <path d={`M${x - 160},${standTop - 70} L${x - 520},${fy + 400} L${x + 520},${fy + 400} L${x + 160},${standTop - 70} Z`} fill="url(#beam)" />
      <rect x={x - 90} y={standTop - 120} width={180} height={56} rx={8} fill="#39415e" stroke={INK} strokeWidth={4} />
      {Array.from({length: 8}, (_, k) => <circle key={k} cx={x - 70 + (k % 4) * 46} cy={standTop - 104 + Math.floor(k / 4) * 24} r={9} fill={night ? '#fffbe0' : '#f3f6ff'} opacity={night ? 1 : 0.8} />)}
    </g>; })}
    <rect x={0} y={standTop} width={w} height={fy - standTop} fill="url(#standG)" />
    {Array.from({length: rows + 1}, (_, i) => <line key={i} x1={0} y1={standTop + 50 + i * crowdR * 1.9} x2={w} y2={standTop + 50 + i * crowdR * 1.9} stroke={night ? '#0d1122' : '#1f2840'} strokeWidth={3} opacity={0.6} />)}
    {!empty && <Crowd f={f} x0={0} y0={standTop + 50} w={w} rows={rows} r={crowdR} excite={excite} wave={wave} seed={seed} dim={tod === 'lonely' ? 0.7 : tod === 'night' ? 0.3 : 0} />}
    {empty && Array.from({length: rows}, (_, i) => <line key={i} x1={0} y1={standTop + 40 + i * crowdR * 1.9} x2={w} y2={standTop + 40 + i * crowdR * 1.9} stroke="#5a6688" strokeWidth={crowdR * 1.2} strokeDasharray={`${crowdR * 1.6} ${crowdR * 0.5}`} opacity={0.35} />)}
    {/* ad boards */}
    <rect x={0} y={fy - 56} width={w} height={56} fill="#0e1430" />
    {Array.from({length: Math.ceil(w / 420)}, (_, i) => { const txt = ['NATION GAMES', 'GO TEAM!', 'FAIR PLAY', 'NATION GAMES', 'WORLD SPORTS DAY'][i % 5]; const sh = ((f * 2 + i * 140) % 420); return <g key={i}>
      <rect x={i * 420 + 6} y={fy - 50} width={408} height={44} rx={4} fill={['#e8590c', '#1d3c8f', '#138a3d', '#c1121f', '#6a3fb5'][i % 5]} />
      <text x={i * 420 + 210} y={fy - 18} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill="#fff" opacity={0.95}>{txt}</text>
      <rect x={i * 420 + 6 + sh} y={fy - 50} width={30} height={44} fill="#fff" opacity={0.12} />
    </g>; })}
    {board}
  </svg>;
};

// ---------------------------------------------------------------- jumbotron (in SVG coords)
export const Jumbo: React.FC<{x: number; y: number; w: number; h: number; f: number; text: string; sub?: string; t0?: number; col?: string}> = ({x, y, w, h, f, text, sub, t0 = 0, col = '#ffb703'}) => {
  const k = f - t0, pop = clamp(k / 10);
  const flick = k < 14 && k % 4 < 2 ? 0.5 : 1;
  return <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={14} fill="#20263d" stroke={INK} strokeWidth={6} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#060a1c" />
    <g opacity={flick}>
      <text x={0} y={sub ? -h * 0.02 : h * 0.12} textAnchor="middle" fontFamily="Lilita" fontSize={Math.min(h * 0.42, (w * 1.6) / Math.max(6, text.length))} fill={col} style={{filter: `drop-shadow(0 0 10px ${col})`}} transform={`scale(${lerp(1.3, 1, eOut(pop))})`}>{text}</text>
      {sub && <text x={0} y={h * 0.3} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={h * 0.16} fill="#fff" opacity={0.9}>{sub}</text>}
    </g>
    {Array.from({length: Math.floor(h / 8)}, (_, i) => <line key={i} x1={-w / 2} x2={w / 2} y1={-h / 2 + i * 8} y2={-h / 2 + i * 8} stroke="#000" strokeWidth={2} opacity={0.25} />)}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="url(#jg)" opacity={0.25} />
    <rect x={-w / 2 + 10} y={-h / 2 + 8} width={w * 0.4} height={10} rx={5} fill="#fff" opacity={0.08} />
    <rect x={-w * 0.05} y={h / 2 + 14} width={w * 0.1} height={90} fill="#30364f" stroke={INK} strokeWidth={5} />
  </g>;
};

// ---------------------------------------------------------------- overlays
export const SpeedLines: React.FC<{f: number; cx?: number; cy?: number; s?: number; col?: string}> = ({f, cx = W / 2, cy = H / 2, s = 1, col = '#fff'}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
  {Array.from({length: 46}, (_, i) => {
    const a = hash(i * 13 + Math.floor(f / 3) * 7) * Math.PI * 2; const r0 = 380 + hash(i * 5 + Math.floor(f / 3)) * 300; const len = 300 + hash(i * 3) * 500;
    return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * (r0 + len)} y2={cy + Math.sin(a) * (r0 + len)} stroke={col} strokeWidth={2 + hash(i) * 5} opacity={0.5 * s} strokeLinecap="round" />;
  })}
</svg>;
export const HLines: React.FC<{f: number; s?: number; dir?: number}> = ({f, s = 1, dir = -1}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
  {Array.from({length: 26}, (_, i) => { const y = hash(i * 7) * H; const x = ((hash(i * 3) * W * 1.5 + dir * f * (40 + hash(i) * 30)) % (W * 1.5) + W * 1.5) % (W * 1.5) - W * 0.25; return <line key={i} x1={x} y1={y} x2={x + 200 + hash(i * 5) * 300} y2={y} stroke="#fff" strokeWidth={2 + hash(i * 9) * 4} opacity={0.45 * s} strokeLinecap="round" />; })}
</svg>;
export const Confetti: React.FC<{f: number; t0: number; n?: number; w?: number; h?: number}> = ({f, t0, n = 140, w = W, h = H}) => {
  const k = f - t0; if (k < 0) return null;
  const cols = ['#ff7a1a', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#ffffff', '#8338ec'];
  return <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
    {Array.from({length: n}, (_, i) => {
      const x0 = hash(i * 3) * w, vy = 3 + hash(i * 5) * 5, sway = Math.sin(k * (0.05 + hash(i) * 0.08) + i) * 40;
      const y = -40 - hash(i * 7) * h * 0.9 + k * vy; if (y > h + 30) return null;
      const rot = k * (4 + hash(i * 11) * 9) + i * 40;
      return <rect key={i} x={x0 + sway} y={y} width={10 + hash(i * 2) * 8} height={6 + hash(i * 4) * 6} fill={cols[i % cols.length]} transform={`rotate(${rot} ${x0 + sway} ${y}) scale(1,${Math.abs(Math.cos(k * 0.2 + i))})`} />;
    })}
  </svg>;
};
export const Flash: React.FC<{f: number; t0: number; d?: number; col?: string}> = ({f, t0, d = 10, col = '#fff'}) => { const k = f - t0; if (k < 0 || k > d) return null; return <div style={{position: 'absolute', inset: 0, background: col, opacity: 0.75 * (1 - k / d), pointerEvents: 'none'}} />; };
export const Replay: React.FC<{f: number; t0: number}> = ({f, t0}) => {
  const k = f - t0;
  return <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(60,30,0,.45) 100%)', boxShadow: 'inset 0 0 0 10px rgba(255,183,3,.55)'}} />
    <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.04) 0 2px, rgba(0,0,0,0) 2px 5px)'}} />
    <div style={{position: 'absolute', left: 60, top: 104, display: 'flex', alignItems: 'center', gap: 14, transform: `translateX(${(1 - eOut(k / 12)) * -300}px)`}}>
      <svg width={54} height={54} viewBox="0 0 24 24" style={{transform: `rotate(${-k * 4}deg)`}}><path d="M12 4V1L7 6l5 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" fill="#ffb703" /></svg>
      <div style={{fontFamily: 'Lilita', fontSize: 52, color: '#fff', letterSpacing: 3, textShadow: '0 4px 0 #e8590c'}}>REPLAY</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#ffb703', padding: '2px 12px', border: '3px solid #ffb703', borderRadius: 8}}>SLOW-MO ×0.25</div>
    </div>
  </div>;
};
// event HUD (top-left) + medal tally
export const EventHUD: React.FC<{f: number; ev: number; label: string; score?: string; teams?: [string, string]; t0: number}> = ({f, ev, label, score, teams, t0}) => {
  if (CFG.clean) return null;
  const k = f - t0, a = eOut(k / 14);
  const [l, r] = (score || '').split('-');
  return <div style={{position: 'absolute', left: 34, top: 30, transform: `translateX(${(1 - a) * -500}px)`, display: 'flex', flexDirection: 'column', gap: 8}}>
    <div style={{display: 'flex', alignItems: 'stretch', boxShadow: '0 8px 20px rgba(0,0,0,.4)'}}>
      <div style={{background: '#e8590c', color: '#fff', fontFamily: 'Lilita', fontSize: 26, padding: '6px 14px', display: 'flex', alignItems: 'center'}}>EVENT {ev}/4</div>
      <div style={{background: 'rgba(10,14,34,.92)', color: '#fff', fontFamily: 'Lilita', fontSize: 26, padding: '6px 18px', letterSpacing: 1, display: 'flex', alignItems: 'center'}}>{label}</div>
    </div>
    {score && teams && <div style={{display: 'flex', alignItems: 'center', background: 'rgba(10,14,34,.92)', borderRadius: 8, overflow: 'hidden', alignSelf: 'flex-start', boxShadow: '0 8px 20px rgba(0,0,0,.4)'}}>
      <div style={{display: 'flex', gap: 2, padding: '6px 10px', background: '#e8590c'}}>{teams[0] === 'LEFT' ? ['US', 'IN', 'ID'].map((c) => <FlagDot key={c} c={c} s={30} />) : null}</div>
      <div style={{fontFamily: 'Lilita', fontSize: 40, color: '#fff', padding: '0 16px', minWidth: 140, textAlign: 'center'}}>{l} <span style={{color: '#ffb703'}}>–</span> {r}</div>
      <div style={{display: 'flex', gap: 2, padding: '6px 10px', background: teams[1] === 'SAMBA' ? '#138a3d' : '#1d3c8f'}}>{(teams[1] === 'SAMBA' ? ['BR', 'AU'] : ['UK', 'FR', 'DE']).map((c) => <FlagDot key={c} c={c} s={30} />)}</div>
    </div>}
  </div>;
};
// flag-stripe whip transition (covers the cut; never black)
export const Wipe: React.FC<{f: number; at: number}> = ({f, at}) => {
  const k = f - at; if (k < -9 || k > 9) return null;
  const u = (k + 9) / 18; // 0..1
  const cols = ['#ff7a1a', '#ffffff', '#1d3c8f'];
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
    {cols.map((c, i) => { const x = lerp(-1.45, 1.45, eIO(clamp(u + (1 - i) * 0.06))) * W; return <div key={i} style={{position: 'absolute', top: -200, bottom: -200, left: x + W / 2 - 1350, width: 2700, background: c, transform: 'skewX(-18deg)', boxShadow: '0 0 40px rgba(0,0,0,.3)'}} />; })}
  </div>;
};

// ---------------------------------------------------------------- HD background plate (Google Flow art) with parallax + depth of field
// screen-space layer: follows the scene camera at a reduced rate (parallax), always covers the frame (clamped), blurs when the camera pushes in
export const Plate: React.FC<{set: string; c?: Shot; base?: Shot; par?: number; blur?: number; tile?: boolean; dim?: number; tint?: string; f?: number; zoom?: number; fy?: number}> = ({set, c, base, par = 0.42, blur = 0, tile, dim = 0, tint, f = 0, zoom = 1, fy = 0.5}) => {
  const src = staticFile(`bg/${set}.jpg`);
  const b = base || c || {x: 0, y: 0, z: 1}; const cc = c || b;
  const zr = cc.z / b.z;
  const s = Math.max(1.06, 1.12 * zoom * (1 + par * (zr - 1))) * (1 + 0.006 * Math.sin(f * 0.013));
  const iw = W * s, ih = H * s;
  let left = (W - iw) / 2 - par * (cc.x - b.x) * cc.z;
  let top = (H - ih) * fy - par * 0.55 * (cc.y - b.y) * cc.z;
  top = clamp(top, H - ih, 0);
  const bl = blur + clamp((zr - 1) * 6, 0, 5);
  const filt = bl > 0.2 ? `blur(${bl.toFixed(1)}px)` : undefined;
  const sc = iw / 2560;
  const tileAt = (l: number, flip: boolean, key: number) => <div key={key} style={{position: 'absolute', left: l, top, width: iw + 2, height: ih, overflow: 'hidden', filter: filt, transform: flip ? 'scaleX(-1)' : undefined}}>
    <Img src={src} style={{position: 'absolute', left: 0, top: 0, width: iw + 2, height: ih}} />
    {!CFG.noamb && <Ambient set={set} f={f} sc={sc} src={src} />}
  </div>;
  let imgs: React.ReactNode;
  if (tile) {
    const L0 = ((left % (2 * iw)) + 2 * iw) % (2 * iw) - 2 * iw;
    imgs = [0, 1, 2, 3].filter((i) => L0 + i * iw < W && L0 + (i + 1) * iw > 0).map((i) => tileAt(L0 + i * iw, i % 2 === 1, i));
  } else { left = clamp(left, W - iw, 0); imgs = tileAt(left, false, 0); }
  return <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden'}}>
    {imgs}
    {dim > 0 && <div style={{position: 'absolute', inset: 0, background: `rgba(6,9,24,${dim})`}} />}
    {tint && <div style={{position: 'absolute', inset: 0, background: tint, mixBlendMode: 'soft-light'}} />}
  </div>;
};
// unifying grade over plate + characters (light wrap / vignette)
export const Grade: React.FC<{warm?: number; vig?: number}> = ({warm = 0.08, vig = 0.32}) => <>
  <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: `linear-gradient(180deg, rgba(255,214,150,${warm}) 0%, rgba(0,0,0,0) 45%, rgba(10,14,40,${warm * 0.8}) 100%)`, mixBlendMode: 'soft-light'}} />
  <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 58%, rgba(5,8,22,${vig}) 100%)`}} />
</>;

// in plate mode the stadium screen becomes a broadcast board pinned inside the top safe area (never cut by the frame)
export const HUDBoard: React.FC<{children: React.ReactNode; bh?: number; cy?: number}> = ({children, bh = 220, cy = 330}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
  <defs><clipPath id="hudclip"><rect x={0} y={0} width={2400} height={cy + bh / 2 + 15} /></clipPath></defs>
  <g transform={`translate(${W / 2},${70 + bh * 0.31}) scale(0.62) translate(-1200,${-cy})`} clipPath="url(#hudclip)">{children}</g>
</svg>;
