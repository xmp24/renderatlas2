// Living backgrounds: per-plate ambient animation, drawn in the plate's own pixel space (2560x1440) so it tracks parallax/blur exactly.
import React from 'react';
import {hash} from './TeamCore';
import {Crowd, CrowdDefs} from './TeamWorld';

const IW = 2560, IH = 1440;
type R = [number, number, number, number]; // x, y, w, h in plate px

// ---- cloth / foliage motion: re-draws a strip of the plate in thin slices displaced by a travelling sine
const Wave: React.FC<{src: string; sc: number; r: R; f: number; amp: number; n?: number; lam?: number; sp?: number; dir?: 'v' | 'h'; anchor?: 'bottom' | 'none'}> = ({src, sc, r, f, amp, n = 64, lam = 420, sp = 0.06, dir = 'v', anchor = 'none'}) => {
  const [x, y, w, h] = r; const out: React.ReactNode[] = [];
  const bs = `${IW * sc}px ${IH * sc}px`;
  if (dir === 'v') {
    const sw = w / n;
    for (let i = 0; i < n; i++) {
      const xi = x + i * sw; const edge = Math.min(1, Math.min(i, n - 1 - i) / 4);
      const d = amp * edge * (Math.sin((xi / lam) * 6.283 - f * sp) + 0.35 * Math.sin((xi / (lam * 0.37)) * 6.283 - f * sp * 1.7));
      out.push(<div key={i} style={{position: 'absolute', left: xi * sc, top: (y + d) * sc, width: sw * sc + 1.2, height: h * sc, backgroundImage: `url(${src})`, backgroundSize: bs, backgroundPosition: `${-xi * sc}px ${-y * sc}px`}} />);
    }
  } else {
    const sh = h / n;
    for (let j = 0; j < n; j++) {
      const yj = y + j * sh; const k = anchor === 'bottom' ? Math.pow(1 - j / n, 1.4) : Math.min(1, Math.min(j, n - 1 - j) / 4);
      const d = amp * k * (Math.sin(f * sp + yj / lam) + 0.3 * Math.sin(f * sp * 2.3 + yj / (lam * 0.5)));
      out.push(<div key={j} style={{position: 'absolute', left: (x + d) * sc, top: yj * sc, width: w * sc, height: sh * sc + 1.2, backgroundImage: `url(${src})`, backgroundSize: bs, backgroundPosition: `${-x * sc}px ${-yj * sc}px`}} />);
    }
  }
  return <>{out}</>;
};

// ---- fireworks: staggered shells (rise trail -> burst of streaks with gravity + glitter fade)
const FW_COLS = ['#ffd166', '#ff5fa2', '#5ef0ff', '#9b7bff', '#7dff8a', '#ff8a3d', '#ffffff'];
const Fireworks: React.FC<{f: number; r: R; n?: number; seed?: number; scale?: number}> = ({f, r, n = 6, seed = 1, scale = 1}) => {
  const [x, y, w, h] = r; const out: React.ReactNode[] = [];
  for (let s = 0; s < n; s++) {
    const per = 150 + Math.floor(hash(s * 17 + seed) * 110); const ph = Math.floor(hash(s * 29 + seed) * per);
    const cyc = Math.floor((f + ph) / per); const t = (f + ph) % per;
    const j = s * 1000 + cyc * 7 + seed;
    const cx = x + w * (0.06 + 0.88 * hash(j * 3)), cy = y + h * (0.15 + 0.6 * hash(j * 5));
    const col = FW_COLS[Math.floor(hash(j * 11) * FW_COLS.length)], col2 = FW_COLS[Math.floor(hash(j * 13) * FW_COLS.length)];
    const R0 = (150 + hash(j * 7) * 130) * scale; const RISE = 22;
    if (t < RISE) { // rising shell
      const u = t / RISE; const yy = y + h * 1.15 - (y + h * 1.15 - cy) * (1 - (1 - u) * (1 - u));
      out.push(<line key={'r' + s} x1={cx} y1={yy + 70 * scale} x2={cx} y2={yy} stroke={col} strokeWidth={5 * scale} strokeLinecap="round" opacity={0.9} />);
      continue;
    }
    const k = t - RISE; const LIFE = 85; if (k > LIFE) continue;
    const u = k / LIFE; const fade = Math.pow(1 - u, 1.3);
    if (k < 8) out.push(<circle key={'c' + s} cx={cx} cy={cy} r={R0 * 0.45 * (1 - k / 8)} fill="url(#fwGlow)" opacity={0.9} />);
    const P = 34;
    for (let i = 0; i < P; i++) {
      const a = (i / P) * 6.283 + hash(j + i) * 0.15; const sp = R0 * (0.75 + 0.25 * hash(j * 3 + i));
      const d = sp * (1 - Math.pow(1 - Math.min(1, k / 26), 2.2)) + sp * 0.12 * u; const g = 160 * scale * u * u;
      const px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d + g; const tl = 0.22 * sp * (1 - u) + 6;
      const tw = k > 45 && hash(i * 7 + k) < 0.35 ? 0.25 : 1; // glitter twinkle near the end
      out.push(<line key={s + '_' + i} x1={px - Math.cos(a) * tl} y1={py - Math.sin(a) * tl - g * 0.05} x2={px} y2={py} stroke={i % 3 === 0 ? col2 : col} strokeWidth={(4.2 - 2 * u) * scale} strokeLinecap="round" opacity={fade * tw} />);
    }
  }
  return <g style={{mixBlendMode: 'screen'}}>{out}</g>;
};

// ---- confetti falling in plate space
const CCOL = ['#ff7a1a', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#ffffff', '#8338ec'];
const PlateConfetti: React.FC<{f: number; r: R; n?: number; size?: number}> = ({f, r, n = 70, size = 1}) => {
  const [x, y, w, h] = r;
  return <g>{Array.from({length: n}, (_, i) => {
    const vy = 1.1 + hash(i * 5) * 1.6; const yy = y + (((hash(i * 7) * h + f * vy) % h) + h) % h;
    const xx = x + hash(i * 3) * w + Math.sin(f * (0.03 + hash(i) * 0.04) + i) * 30;
    const s = (8 + hash(i * 2) * 8) * size; const flip = Math.abs(Math.cos(f * (0.08 + hash(i * 9) * 0.1) + i));
    return <rect key={i} x={xx} y={yy} width={s} height={s * 0.6 * (0.2 + flip)} fill={CCOL[i % CCOL.length]} opacity={0.85} transform={`rotate(${(f * (2 + hash(i * 11) * 5) + i * 40) % 360} ${xx} ${yy})`} />;
  })}</g>;
};

// ---- camera flashes + phone twinkles in the stands
const Flashes: React.FC<{f: number; r: R; n?: number; night?: boolean; seed?: number}> = ({f, r, n = 18, night, seed = 3}) => {
  const [x, y, w, h] = r; const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const per = 45 + Math.floor(hash(i * 7 + seed) * 80); const ph = Math.floor(hash(i * 13 + seed) * per);
    const k = (f + ph) % per; if (k > 4) continue; const cyc = Math.floor((f + ph) / per);
    const px = x + hash(i * 31 + cyc * 7 + seed) * w, py = y + hash(i * 17 + cyc * 3 + seed) * h;
    const o = k < 1 ? 1 : 1 - k / 5;
    out.push(<circle key={'f' + i} cx={px} cy={py} r={34} fill="url(#flashG)" opacity={o} />);
    out.push(<path key={'s' + i} d={`M${px - 40},${py} L${px + 40},${py} M${px},${py - 26} L${px},${py + 26}`} stroke="#fff" strokeWidth={2.5} opacity={o * 0.8} />);
  }
  if (night) for (let i = 0; i < 90; i++) {
    const px = x + hash(i * 41 + 9) * w, py = y + hash(i * 23 + 4) * h;
    out.push(<circle key={'t' + i} cx={px} cy={py} r={3.2} fill="#fffbe6" opacity={0.25 + 0.75 * Math.max(0, Math.sin(f * (0.05 + hash(i) * 0.08) + i * 2.1))} />);
  }
  return <g style={{mixBlendMode: 'screen'}}>{out}</g>;
};
// subtle crowd shimmer: soft light pulses rolling across the stands (reads as a crowd moving)
const CrowdPulse: React.FC<{f: number; r: R}> = ({f, r}) => {
  const [x, y, w, h] = r;
  return <g style={{mixBlendMode: 'soft-light'}}>{Array.from({length: 7}, (_, i) => {
    const cx = x + ((hash(i * 5) * w + f * (1.2 + hash(i) * 1.5)) % w); const o = 0.25 + 0.2 * Math.sin(f * 0.07 + i * 1.7);
    return <ellipse key={i} cx={cx} cy={y + h * (0.2 + 0.6 * hash(i * 9))} rx={w * 0.09} ry={h * 0.22} fill="url(#pulseG)" opacity={o} />;
  })}</g>;
};
// ---- drifting cloud wisps
const Clouds: React.FC<{f: number; r: R; n?: number}> = ({f, r, n = 5}) => {
  const [x, y, w, h] = r;
  return <g>{Array.from({length: n}, (_, i) => {
    const sp = 0.25 + hash(i * 3) * 0.35; const cx = x - 400 + (((hash(i * 7) * (w + 800)) + f * sp) % (w + 800)); const cy = y + h * (0.2 + 0.6 * hash(i * 11));
    const rx = 260 + hash(i * 13) * 220;
    return <g key={i} opacity={0.38}><ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.28} fill="url(#cloudG)" /><ellipse cx={cx + rx * 0.35} cy={cy - rx * 0.12} rx={rx * 0.55} ry={rx * 0.24} fill="url(#cloudG)" /></g>;
  })}</g>;
};
// ---- floodlight flares (pulse + anamorphic streak)
const Flares: React.FC<{f: number; pts: [number, number][]; s?: number}> = ({f, pts, s = 1}) => <g style={{mixBlendMode: 'screen'}}>{pts.map(([x, y], i) => {
  const p = 0.65 + 0.25 * Math.sin(f * 0.09 + i * 1.9) + 0.1 * Math.sin(f * 0.31 + i);
  return <g key={i} opacity={p}><circle cx={x} cy={y} r={150 * s} fill="url(#flareG)" /><ellipse cx={x} cy={y} rx={520 * s * (0.8 + 0.2 * p)} ry={7 * s} fill="url(#streakG)" /><circle cx={x + (1280 - x) * 0.35} cy={y + (720 - y) * 0.35} r={26 * s} fill="#9fd8ff" opacity={0.12} /></g>;
})}</g>;
// ---- sea glints
const Glints: React.FC<{f: number; r: R; n?: number}> = ({f, r, n = 46}) => {
  const [x, y, w, h] = r;
  return <g style={{mixBlendMode: 'screen'}}>{Array.from({length: n}, (_, i) => {
    const per = 30 + Math.floor(hash(i * 3) * 50); const k = (f + Math.floor(hash(i * 5) * per)) % per; const cyc = Math.floor((f + hash(i * 5) * per) / per);
    const o = Math.max(0, Math.sin((k / per) * Math.PI)); const px = x + hash(i * 7 + cyc) * w, py = y + Math.pow(hash(i * 9 + cyc), 1.5) * h; const s = 6 + (py - y) / h * 10;
    return <g key={i} opacity={o}><ellipse cx={px} cy={py} rx={s * 2.4} ry={s * 0.35} fill="#fff" /><ellipse cx={px} cy={py} rx={s * 0.35} ry={s * 1.1} fill="#fff" opacity={0.6} /></g>;
  })}</g>;
};
// ---- dust motes in lamp cones
const Dust: React.FC<{f: number; lamps: [number, number, number][]}> = ({f, lamps}) => <g>
  {lamps.map(([x, y, s], i) => <polygon key={'c' + i} points={`${x - 60 * s},${y} ${x + 60 * s},${y} ${x + 380 * s},${y + 900 * s} ${x - 380 * s},${y + 900 * s}`} fill="url(#coneG)" opacity={0.55 + 0.08 * Math.sin(f * 0.05 + i)} style={{mixBlendMode: 'screen'}} />)}
  {Array.from({length: 120}, (_, i) => {
    const L = lamps[i % lamps.length]; const [lx, ly, s] = L; const t = f * (0.15 + hash(i * 3) * 0.25);
    const dy = ((hash(i * 7) * 900 * s + t * 0.8) % (900 * s)); const spread = (60 + dy * 0.35) * s / s;
    const px = lx + (hash(i * 5) - 0.5) * 2 * spread * 0.9 + Math.sin(t * 0.05 + i) * 18; const py = ly + 40 + dy;
    const o = 0.25 + 0.6 * Math.abs(Math.sin(t * 0.04 + i)); const rr = 1.6 + hash(i * 11) * 3.2;
    return <circle key={i} cx={px} cy={py} r={rr} fill="#fff6d8" opacity={o * (1 - dy / (950 * s))} />;
  })}
</g>;

const Defs: React.FC = () => <defs>
  <radialGradient id="fwGlow"><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset="0.3" stopColor="#fff2c4" stopOpacity="0.6" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
  <radialGradient id="flashG"><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset="0.25" stopColor="#fffbe8" stopOpacity="0.7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
  <radialGradient id="pulseG"><stop offset="0" stopColor="#fff" stopOpacity="0.9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
  <radialGradient id="cloudG"><stop offset="0" stopColor="#fff" stopOpacity="0.95" /><stop offset="0.6" stopColor="#fff" stopOpacity="0.45" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
  <radialGradient id="flareG"><stop offset="0" stopColor="#fff" stopOpacity="0.95" /><stop offset="0.18" stopColor="#fff4d0" stopOpacity="0.55" /><stop offset="1" stopColor="#ffd89a" stopOpacity="0" /></radialGradient>
  <radialGradient id="streakG"><stop offset="0" stopColor="#dff1ff" stopOpacity="0.9" /><stop offset="1" stopColor="#9fd0ff" stopOpacity="0" /></radialGradient>
  <linearGradient id="coneG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3c8" stopOpacity="0.35" /><stop offset="1" stopColor="#fff3c8" stopOpacity="0" /></linearGradient>
</defs>;

// countryball crowd over painted stands (rule: no humans anywhere)
const BallCrowd: React.FC<{f: number; rows: [number, number, number, number, number][]; skip?: [number, number]}> = ({f, rows, skip}) => <>
  <CrowdDefs />
  {rows.map(([x0, y0, w, n, r], i) => {
    if (!skip) return <Crowd key={i} f={f} x0={x0} y0={y0} w={w} rows={n} r={r} excite={0.6} seed={i + 30} flags={0.22} />;
    return <g key={i}><Crowd f={f} x0={x0} y0={y0} w={skip[0] - x0} rows={n} r={r} excite={0.6} seed={i + 30} flags={0.22} /><Crowd f={f} x0={skip[1]} y0={y0} w={x0 + w - skip[1]} rows={n} r={r} excite={0.6} seed={i + 60} flags={0.22} /></g>;
  })}
</>;

// sets -> layers. sc = rendered px per plate px
export const Ambient: React.FC<{set: string; f: number; sc: number; src: string}> = ({set, f, sc, src}) => {
  const svg = (ch: React.ReactNode) => <svg viewBox={`0 0 ${IW} ${IH}`} preserveAspectRatio="none" style={{position: 'absolute', left: 0, top: 0, width: IW * sc, height: IH * sc, overflow: 'hidden'}}><Defs />{ch}</svg>;
  switch (set) {
    case 'stadium_wide': return <>
      <Wave src={src} sc={sc} r={[0, 40, 2560, 330]} f={f} amp={4} sp={0.07} />
      {svg(<><Clouds f={f} r={[900, 0, 1660, 260]} n={4} /><CrowdPulse f={f} r={[0, 330, 2560, 640]} /><Flashes f={f} r={[0, 340, 2560, 620]} n={20} /><PlateConfetti f={f} r={[0, 0, 2560, 1100]} n={45} size={0.9} /></>)}
    </>;
    case 'team_pick_line': return <>
      <Wave src={src} sc={sc} r={[0, 200, 2560, 340]} f={f} amp={7} sp={0.08} lam={360} />
      <Wave src={src} sc={sc} r={[0, 660, 2560, 320]} f={f} amp={2.5} sp={0.05} lam={600} n={48} />
      {svg(<Clouds f={f} r={[0, 0, 2560, 330]} n={5} />)}
    </>;
    case 'bench_sideline': return svg(<><CrowdPulse f={f} r={[1100, 0, 1460, 380]} /><PlateConfetti f={f} r={[0, 0, 2560, 900]} n={10} size={1.2} /></>);
    case 'relay_track': return <>
      <Wave src={src} sc={sc} r={[0, 0, 2560, 200]} f={f} amp={4} sp={0.09} lam={300} />
      {svg(<><Clouds f={f} r={[0, 0, 2560, 160]} n={4} /><CrowdPulse f={f} r={[0, 180, 2560, 560]} /><Flashes f={f} r={[0, 200, 2560, 520]} n={16} /></>)}
    </>;
    case 'beach_volley': return <>
      <Wave src={src} sc={sc} r={[0, 60, 900, 560]} f={f} amp={10} sp={0.045} lam={300} dir="h" anchor="bottom" n={70} />
      <Wave src={src} sc={sc} r={[1880, 100, 680, 520]} f={f + 50} amp={10} sp={0.04} lam={300} dir="h" anchor="bottom" n={70} />
      <Wave src={src} sc={sc} r={[60, 490, 2440, 120]} f={f} amp={3.5} sp={0.12} lam={140} n={60} />
      {svg(<><Clouds f={f} r={[700, 0, 1300, 420]} n={4} /><Glints f={f} r={[560, 720, 1500, 130]} /></>)}
    </>;
    case 'tug_of_war': return <>
      <Wave src={src} sc={sc} r={[0, 30, 2560, 170]} f={f} amp={4} sp={0.08} lam={260} />
      {svg(<Clouds f={f} r={[0, 0, 2560, 140]} n={3} />)}
    </>;
    case 'dodgeball_arena': return <>
      <Wave src={src} sc={sc} r={[0, 0, 540, 430]} f={f} amp={6} sp={0.05} lam={240} dir="h" n={56} />
      <Wave src={src} sc={sc} r={[2020, 0, 540, 420]} f={f + 30} amp={6} sp={0.05} lam={240} dir="h" n={56} />
      <Wave src={src} sc={sc} r={[0, 350, 2560, 270]} f={f} amp={4} sp={0.07} lam={300} />
      {svg(<Flares f={f} pts={[[770, 20], [940, 300], [1600, 300], [1790, 20]]} s={0.8} />)}
    </>;
    case 'locker_room': return svg(<Dust f={f} lamps={[[870, 175, 1], [1100, 345, 0.75], [1820, 160, 1], [1756, 335, 0.75]]} />);
    case 'stadium_night_finale': return svg(<>
      <Fireworks f={f} r={[220, 0, 2120, 460]} n={7} seed={5} />
      <BallCrowd f={f} rows={[[0, 1016, 2560, 3, 13]]} skip={[1180, 1400]} />
      <Flashes f={f} r={[0, 520, 2560, 560]} n={22} night seed={7} />
      <Flares f={f} pts={[[320, 310], [840, 550], [1720, 570], [2240, 310]]} />
      <PlateConfetti f={f} r={[0, 0, 2560, 1250]} n={70} />
    </>);
    case 'podium_trophy': return svg(<>
      <Fireworks f={f} r={[100, 0, 2360, 420]} n={8} seed={11} />
      <BallCrowd f={f} rows={[[0, 620, 1700, 7, 19], [2070, 620, 490, 7, 19], [0, 880, 1700, 2, 21], [2070, 880, 490, 2, 21], [0, 960, 840, 3, 22], [2050, 960, 510, 3, 22]]} />
      <Flashes f={f} r={[0, 560, 2560, 520]} n={16} night seed={9} />
      <PlateConfetti f={f} r={[0, 0, 2560, 1440]} n={90} size={1.2} />
    </>);
  }
  return null;
};
