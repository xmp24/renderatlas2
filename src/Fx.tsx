import React from 'react';
import {Img, staticFile, Easing} from 'remotion';
import {lin, pop, hash, clamp, COL, W, H, FPS, beatK, downK} from './lib';

// ===================== BANDERAS (patrones SVG estirados al territorio) =====================
export const FlagDefs: React.FC<{f: number}> = ({f}) => {
  const sh = ((f * 0.012) % 1) * 2 - 0.5; // brillo que recorre la bandera (ondeo)
  const stars15 = Array.from({length: 15}).map((_, i) => { const a = (i / 15) * Math.PI * 2; return <circle key={i} cx={0.19 + Math.cos(a) * 0.12} cy={0.27 + Math.sin(a) * 0.17} r={0.018} fill="#fff" />; });
  return (
    <defs>
      <linearGradient id="wave" x1="0" y1="0" x2="1" y2="0.3" gradientTransform={`translate(${sh},0)`}>
        <stop offset="0" stopColor="#000" stopOpacity="0.28" /><stop offset="0.18" stopColor="#fff" stopOpacity="0.22" /><stop offset="0.36" stopColor="#000" stopOpacity="0.25" />
        <stop offset="0.54" stopColor="#fff" stopOpacity="0.18" /><stop offset="0.72" stopColor="#000" stopOpacity="0.28" /><stop offset="1" stopColor="#fff" stopOpacity="0.15" />
      </linearGradient>
      <pattern id="fl-us" patternUnits="objectBoundingBox" patternContentUnits="objectBoundingBox" width={1} height={1}>
        {Array.from({length: 15}).map((_, i) => <rect key={i} x={0} y={i / 15} width={1} height={1 / 15 + 0.002} fill={i % 2 ? '#fff' : '#c4122f'} />)}
        <rect x={0} y={0} width={0.4} height={8 / 15} fill="#1f3c88" />{stars15}
      </pattern>
      <pattern id="fl-fr" patternUnits="objectBoundingBox" patternContentUnits="objectBoundingBox" width={1} height={1}>
        <rect width={0.34} height={1} fill="#1f3c99" /><rect x={0.333} width={0.34} height={1} fill="#f4f4f4" /><rect x={0.666} width={0.34} height={1} fill="#d6232c" />
      </pattern>
      <pattern id="fl-es" patternUnits="objectBoundingBox" patternContentUnits="objectBoundingBox" width={1} height={1}>
        <rect width={1} height={1} fill="#c8102e" /><rect y={0.25} width={1} height={0.5} fill="#f6c400" />
        <rect x={0.22} y={0.36} width={0.07} height={0.28} rx={0.01} fill="#c8102e" opacity={0.7} />
      </pattern>
      <pattern id="fl-uk" patternUnits="objectBoundingBox" patternContentUnits="objectBoundingBox" width={1} height={1}>
        <rect width={1} height={1} fill="#1d2f73" />
        <path d="M0,0 L1,1 M1,0 L0,1" stroke="#fff" strokeWidth={0.14} /><path d="M0,0 L1,1 M1,0 L0,1" stroke="#c8102e" strokeWidth={0.05} />
        <path d="M0.5,0 V1 M0,0.5 H1" stroke="#fff" strokeWidth={0.22} /><path d="M0.5,0 V1 M0,0.5 H1" stroke="#c8102e" strokeWidth={0.13} />
      </pattern>
      <pattern id="fl-ht" patternUnits="objectBoundingBox" patternContentUnits="objectBoundingBox" width={1} height={1}>
        <rect width={0.5} height={1} fill="#1f3c99" /><rect x={0.5} width={0.5} height={1} fill="#d6232c" />
      </pattern>
      <filter id="grunge" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.55" result="m" />
        <feComposite in="SourceGraphic" in2="m" operator="in" />
      </filter>
      <filter id="soft"><feGaussianBlur stdDeviation="8" /></filter>
    </defs>
  );
};

// ===================== PAÍS-PERSONAJE: cara + brazos + sombrero + objeto =====================
type Pose = 'down' | 'wave' | 'point' | 'fist' | 'hold' | 'shrug' | 'up' | 'hip';
export type Mood = 'normal' | 'happy' | 'angry' | 'shock' | 'smug' | 'worried' | 'sad' | 'greedy';
const ARMP: Record<Pose, [number, number, number, number]> = { // codo x,y  mano x,y (lado derecho, unidades cara=100)
  down: [78, 70, 70, 112], wave: [96, 10, 104, -52], point: [110, 22, 168, 6], fist: [98, 14, 86, -42], hold: [82, 62, 40, 70],
  shrug: [94, 18, 120, -12], up: [86, -10, 92, -80], hip: [96, 46, 60, 62],
};
const Hat: React.FC<{k: string}> = ({k}) => {
  if (k === 'tricorn') return <g transform="translate(0,-70)"><path d="M-78,8 Q-70,-38 -30,-30 Q0,-70 30,-30 Q70,-38 78,8 Q0,-14 -78,8Z" fill="#1d1a20" stroke="#111" strokeWidth={5} strokeLinejoin="round" /><path d="M-72,4 Q-64,-30 -30,-24 Q0,-60 30,-24 Q64,-30 72,4" fill="none" stroke="#d8b24a" strokeWidth={5} /></g>;
  if (k === 'bicorne') return <g transform="translate(0,-78) rotate(-4)"><path d="M-110,10 Q-80,-62 0,-58 Q80,-62 110,10 Q0,-12 -110,10Z" fill="#17161b" stroke="#000" strokeWidth={5} strokeLinejoin="round" /><circle cx={26} cy={-24} r={14} fill="#1f3c99" stroke="#111" strokeWidth={3} /><circle cx={26} cy={-24} r={9} fill="#fff" /><circle cx={26} cy={-24} r={4.5} fill="#d6232c" /></g>;
  if (k === 'crown') return <g transform="translate(0,-74)"><path d="M-46,14 L-52,-30 L-26,-6 L0,-42 L26,-6 L52,-30 L46,14Z" fill="#f2c230" stroke="#6a4a00" strokeWidth={5} strokeLinejoin="round" /><circle cx={0} cy={-42} r={7} fill="#e8342e" stroke="#6a4a00" strokeWidth={3} /><circle cx={-52} cy={-30} r={6} fill="#2f6fd6" stroke="#6a4a00" strokeWidth={3} /><circle cx={52} cy={-30} r={6} fill="#2f6fd6" stroke="#6a4a00" strokeWidth={3} /><rect x={-46} y={4} width={92} height={12} fill="#e0a91e" stroke="#6a4a00" strokeWidth={4} /></g>;
  return null;
};
const PropG: React.FC<{k: string; f: number}> = ({k, f}) => {
  if (k === 'paper') return <g transform="rotate(-8)"><rect x={-22} y={-30} width={44} height={56} rx={3} fill="#f1e2b8" stroke="#3a2a12" strokeWidth={4} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M-14,${-18 + i * 11} H14`} stroke="#8a6c3c" strokeWidth={3} />)}</g>;
  if (k === 'money') return <g><path d="M-30,10 Q-34,-26 -12,-30 L12,-30 Q34,-26 30,10 Q30,36 0,36 Q-30,36 -30,10Z" fill="#cfa96a" stroke="#3a2a12" strokeWidth={4} /><path d="M-14,-30 L-8,-42 L8,-42 L14,-30" fill="#b88d4e" stroke="#3a2a12" strokeWidth={4} /><text y={18} textAnchor="middle" fontSize={34} fontWeight={900} fill="#2f6b2a" fontFamily="PF, Georgia, serif">$</text></g>;
  if (k === 'pitchfork') return <g transform="rotate(-10)"><path d="M0,60 V-70" stroke="#6b4a2a" strokeWidth={7} /><path d="M-16,-70 V-96 M0,-70 V-100 M16,-70 V-96 M-16,-70 H16" stroke="#9aa1a8" strokeWidth={5} strokeLinecap="round" /></g>;
  if (k === 'key') return <g><circle cx={0} cy={-14} r={12} fill="none" stroke="#e0b030" strokeWidth={7} /><path d="M0,-2 V34 M0,22 H12 M0,30 H10" stroke="#e0b030" strokeWidth={7} strokeLinecap="round" /></g>;
  return null;
};
export const CountryChar: React.FC<{f: number; size: number; mood?: Mood; appear?: number; seed?: number; hat?: string; L?: Pose; R?: Pose; propR?: string; propL?: string; look?: [number, number]; talk?: boolean; sweat?: boolean; noArms?: boolean}> = ({f, size, mood = 'normal', appear = -999, seed = 1, hat, L = 'down', R = 'down', propR, propL, look = [0, 0], talk, sweat, noArms}) => {
  const p = pop(f, appear, 9);
  if (p <= 0.001) return null;
  const s = size / 100;
  const per = 70 + Math.floor(hash(seed) * 60), ph = (f + Math.floor(hash(seed + 3) * per)) % per;
  const blink = ph < 4 ? Math.abs(ph - 2) / 2 : 1;
  const bob = Math.sin(f / (8 + hash(seed) * 6) + seed) * 3 - beatK(f + Math.floor(hash(seed) * 3), 3 + hash(seed) * 2) * (6 + hash(seed + 1) * 5);
  const wob = Math.sin(f / (11 + hash(seed) * 5) + seed) * 0.025;
  const lx = look[0] * 7 + Math.sin(f / 23 + seed) * 1.5, ly = look[1] * 6 + Math.cos(f / 31 + seed) * 1.2;
  const eyeR = mood === 'shock' ? 22 : 18, eyeY = -6;
  const arm = (side: number, pose: Pose, prop?: string) => {
    let [ex, ey, hx, hy] = ARMP[pose];
    if (pose === 'wave') { hx += Math.sin(f / 3 + seed) * 16; ex += Math.sin(f / 3 + seed) * 6; }
    if (pose === 'fist') { hy += Math.abs(Math.sin(f / 2.2 + seed)) * -18; }
    if (pose === 'point') { hx += Math.sin(f / 5) * 4; }
    if (pose === 'up') { hy += Math.sin(f / 4 + seed) * 8; }
    const sx = 50 * side, sy = 30;
    const d = `M${sx},${sy} Q${ex * side},${ey} ${hx * side},${hy}`;
    return (
      <g key={side}>
        <path d={d} fill="none" stroke="#111" strokeWidth={11} strokeLinecap="round" />
        {prop && <g transform={`translate(${hx * side + side * 6},${hy - 18})`}><PropG k={prop} f={f} /></g>}
        <g transform={`translate(${hx * side},${hy})`}>
          <circle r={14} fill="#fff" stroke="#111" strokeWidth={5} />
          {pose === 'point' ? <ellipse cx={side * 16} cy={-2} rx={10} ry={5.5} fill="#fff" stroke="#111" strokeWidth={4} /> : <ellipse cx={side * -6} cy={-11} rx={5} ry={7} fill="#fff" stroke="#111" strokeWidth={4} />}
        </g>
      </g>
    );
  };
  const mouth = (() => {
    const t = talk ? (Math.sin(f * 0.9 + seed) > 0 ? 1 : 0.4) : 0;
    switch (mood) {
      case 'happy': case 'greedy': return <path d="M-24,20 Q0,50 24,20 Z" fill="#5a1414" stroke="#111" strokeWidth={4.5} strokeLinejoin="round" />;
      case 'smug': return <path d="M-18,28 Q4,36 24,18" fill="none" stroke="#111" strokeWidth={5.5} strokeLinecap="round" />;
      case 'angry': return <path d="M-20,36 Q0,18 20,36 Z" fill="#5a1414" stroke="#111" strokeWidth={4.5} />;
      case 'sad': case 'worried': return <path d="M-15,34 Q0,24 15,34" fill="none" stroke="#111" strokeWidth={5.5} strokeLinecap="round" />;
      case 'shock': return <ellipse cx={0} cy={30} rx={11} ry={15} fill="#5a1414" stroke="#111" strokeWidth={4.5} />;
      default: return talk ? <ellipse cx={0} cy={28} rx={12} ry={4 + 9 * t} fill="#5a1414" stroke="#111" strokeWidth={4} /> : <path d="M-15,26 Q0,38 15,26" fill="none" stroke="#111" strokeWidth={5.5} strokeLinecap="round" />;
    }
  })();
  const brow = (sd: number) => {
    const y = eyeY - eyeR - 9;
    if (mood === 'angry') return <path d={`M${sd * 36},${y - 8} L${sd * 8},${y + 7}`} stroke="#111" strokeWidth={7} strokeLinecap="round" />;
    if (mood === 'worried' || mood === 'sad') return <path d={`M${sd * 36},${y + 5} L${sd * 10},${y - 7}`} stroke="#111" strokeWidth={6} strokeLinecap="round" />;
    if (mood === 'shock') return <path d={`M${sd * 36},${y - 5} Q${sd * 20},${y - 16} ${sd * 8},${y - 5}`} fill="none" stroke="#111" strokeWidth={6} strokeLinecap="round" />;
    if (mood === 'smug' || mood === 'greedy') return <path d={`M${sd * 36},${y + (sd > 0 ? -6 : 2)} L${sd * 10},${y}`} stroke="#111" strokeWidth={6} strokeLinecap="round" />;
    return null;
  };
  return (
    <g transform={`translate(0,${bob}) scale(${s * p * (1 + wob + downK(f) * 0.03)},${s * p * (1 - wob - downK(f) * 0.03)})`}>
      {!noArms && <>{arm(-1, L, propL)}{arm(1, R, propR)}</>}
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <ellipse cx={sd * 22} cy={eyeY} rx={eyeR} ry={eyeR * 1.15 * blink} fill="#fff" stroke="#111" strokeWidth={5} />
          {blink > 0.5 && (mood === 'greedy' ? <text x={sd * 22} y={eyeY + 9} textAnchor="middle" fontSize={26} fontWeight={900} fill="#1f7a34" fontFamily="PF, Georgia, serif">$</text>
            : <circle cx={sd * 22 + lx * (mood === 'smug' ? 0.4 : 1)} cy={eyeY + ly + (mood === 'smug' ? 5 : 0)} r={mood === 'shock' ? 6 : 8.5} fill="#111" />)}
          {mood === 'smug' && blink > 0.5 && <path d={`M${sd * 22 - eyeR - 2},${eyeY - 2} H${sd * 22 + eyeR + 2}`} stroke="#111" strokeWidth={5} />}
          {brow(sd)}
        </g>
      ))}
      {mouth}
      {hat && <Hat k={hat} />}
      {sweat && <path d={`M48,-34 q9,15 0,22 q-9,-7 0,-22Z`} fill="#8fd3ff" stroke="#123" strokeWidth={3} transform={`translate(0,${(f % 30) * 0.9})`} opacity={1 - (f % 30) / 30} />}
    </g>
  );
};

// ===================== FLECHAS =====================
// flecha blanca gruesa que rebota apuntando a un punto (coordenadas de pantalla)
export const BigArrow: React.FC<{f: number; t: number; out: number; x: number; y: number; ang?: number; size?: number; col?: string}> = ({f, t, out, x, y, ang = 135, size = 1, col = '#fff'}) => {
  const p = pop(f, t, 9) * (f > out ? lin(f, out, out + 7, 1, 0) : 1);
  if (p <= 0.001) return null;
  const b = Math.abs(Math.sin((f - t) / 5)) * 22;
  return (
    <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={1} height={1}>
      <g transform={`rotate(${ang}) translate(${-30 - b},0) scale(${p * size})`} style={{filter: 'drop-shadow(0 6px 4px rgba(0,0,0,.45))'}}>
        <path d="M0,0 L-70,-52 L-70,-22 L-170,-22 L-170,22 L-70,22 L-70,52 Z" fill={col} stroke="#111" strokeWidth={7} strokeLinejoin="round" />
      </g>
    </svg>
  );
};
// flecha curva dibujada a mano (se traza sola)
export const CurveArrow: React.FC<{f: number; t: number; out: number; a: number[]; b: number[]; bend?: number; col?: string; w?: number; dur?: number}> = ({f, t, out, a, b, bend = 0.3, col = '#fff', w = 9, dur = 14}) => {
  if (f < t || f > out + 8) return null;
  const k = lin(f, t, t + dur, 0, 1, Easing.out(Easing.cubic)), o = f > out ? lin(f, out, out + 8, 1, 0) : 1;
  const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  const d = `M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}`;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.25;
  const tx = b[0] - mx, ty = b[1] - my, an = Math.atan2(ty, tx) * 180 / Math.PI;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}} width={W} height={H}>
      <path d={d} fill="none" stroke="#111" strokeWidth={w + 6} strokeLinecap="round" strokeDasharray={`${L * k} ${L}`} opacity={0.55} />
      <path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${L * k} ${L}`} />
      {k > 0.92 && <g transform={`translate(${b[0]},${b[1]}) rotate(${an}) scale(${pop(f, t + dur - 2, 8)})`}><path d="M6,0 L-26,-18 M6,0 L-26,18" stroke="#111" strokeWidth={w + 6} strokeLinecap="round" opacity={0.55} /><path d="M6,0 L-26,-18 M6,0 L-26,18" stroke={col} strokeWidth={w} strokeLinecap="round" /></g>}
    </svg>
  );
};

// ===================== SELLO de tampón =====================
export const Stamp: React.FC<{f: number; t: number; out: number; x: number; y: number; text: string; col?: string; size?: number; rot?: number}> = ({f, t, out, x, y, text, col = '#c41b22', size = 90, rot = -12}) => {
  if (f < t) return null;
  const k = lin(f, t, t + 6, 0, 1, Easing.in(Easing.quad)), o = f > out ? lin(f, out, out + 8, 1, 0) : 1;
  if (o <= 0) return null;
  const sc = 2.6 - 1.6 * k, shake = f < t + 12 && k >= 1 ? Math.sin((f - t) * 4) * (12 - (f - t)) * 0.6 : 0;
  return (
    <div style={{position: 'absolute', left: x + shake, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: o * clamp(k * 1.3)}}>
      <svg width={size * text.length * 0.78 + 80} height={size * 1.5} style={{overflow: 'visible'}}>
        <g filter="url(#grunge)">
          <rect x={6} y={6} width={size * text.length * 0.78 + 68} height={size * 1.5 - 12} rx={14} fill="none" stroke={col} strokeWidth={10} />
          <text x={(size * text.length * 0.78 + 80) / 2} y={size * 1.08} textAnchor="middle" fontSize={size} fontFamily="PF, Georgia, serif" fontWeight={900} fill={col} letterSpacing={4}>{text}</text>
        </g>
      </svg>
      {f < t + 16 && Array.from({length: 14}).map((_, i) => { const a = hash(i) * 6.28, r = (f - t - 6) * (6 + hash(i + 2) * 8); return f > t + 6 ? <div key={i} style={{position: 'absolute', left: '50%', top: '50%', width: 10, height: 10, borderRadius: 5, background: 'rgba(120,100,80,.5)', transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px)`, opacity: 1 - (f - t - 6) / 10}} /> : null; })}
    </div>
  );
};

// ===================== TÍTULOS letra a letra =====================
export const RevealTitle: React.FC<{f: number; t: number; out: number; text: string; sub?: string; x?: number; y?: number; size?: number; align?: 'center' | 'left'}> = ({f, t, out, text, sub, x = W / 2, y = 150, size = 92, align = 'center'}) => {
  if (f < t || f > out + 10) return null;
  const o = f > out ? lin(f, out, out + 10, 1, 0) : 1, grow = 1 + (f - t) * 0.0016;
  const st: React.CSSProperties = {fontFamily: 'PF, Georgia, serif', fontWeight: 900, color: '#fff', WebkitTextStroke: `${size * 0.05}px #111`, paintOrder: 'stroke fill' as any, textShadow: `0 ${size * 0.05}px ${size * 0.14}px rgba(0,0,0,.6)`};
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : '0'},-50%) scale(${grow})`, opacity: o, textAlign: align, whiteSpace: 'nowrap', transformOrigin: align === 'center' ? '50% 50%' : '0 50%'}}>
      <div style={{...st, fontSize: size, lineHeight: 1}}>{text.split('').map((c, i) => { const k = lin(f, t + i * 1.2, t + i * 1.2 + 9, 0, 1, Easing.out(Easing.back(1.6))); return <span key={i} style={{display: 'inline-block', opacity: clamp(k * 1.5), transform: `translateY(${(1 - k) * 40}px) scale(${0.6 + 0.4 * k})`, filter: k < 0.6 ? `blur(${(1 - k) * 6}px)` : undefined, whiteSpace: 'pre'}}>{c}</span>; })}</div>
      {sub && <div style={{...st, fontSize: size * 0.42, color: COL.gold, marginTop: size * 0.12, opacity: lin(f, t + 10, t + 20), transform: `translateY(${(1 - lin(f, t + 10, t + 20)) * 20}px)`}}>{sub}</div>}
    </div>
  );
};

// ===================== REGLA DE AÑOS (arriba) =====================
export const YearRuler: React.FC<{f: number; keys: [number, number][]; show: [number, number][]}> = ({f, keys, show}) => {
  const vis = show.reduce((m, [a, b]) => Math.max(m, f < a || f > b ? 0 : Math.min(1, (f - a) / 10, (b - f) / 10)), 0);
  if (vis <= 0) return null;
  let yr = keys[0][1];
  for (let i = 0; i < keys.length; i++) if (f >= keys[i][0]) { const nx = keys[i + 1]; yr = nx && f < keys[i][0] + 20 && i > 0 ? keys[i][1] : keys[i][1]; }
  // interpolación suave entre años
  let cur = keys[0][1];
  for (let i = 0; i < keys.length; i++) { const [t, y] = keys[i]; if (f >= t) { const prev = i ? keys[i - 1][1] : y; cur = prev + (y - prev) * lin(f, t, t + 20, 0, 1, Easing.inOut(Easing.cubic)); } }
  const sp = 150;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 26, height: 90, opacity: vis, transform: `translateY(${(1 - vis) * -40}px)`, WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 25%, #000 75%, transparent)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 58, height: 3, background: 'rgba(255,255,255,.75)', boxShadow: '0 2px 3px rgba(0,0,0,.6)'}} />
      {Array.from({length: 40}).map((_, i) => {
        const y = 1780 + i, x = W / 2 + (y - cur) * sp, d = Math.abs(y - cur), on = d < 0.5;
        if (x < -100 || x > W + 100) return null;
        return <div key={i} style={{position: 'absolute', left: x, top: 0, transform: `translateX(-50%) scale(${on ? 1.35 - d * 0.7 : 1})`, textAlign: 'center'}}>
          <div style={{fontFamily: 'PF, Georgia, serif', fontWeight: 900, fontSize: 40, color: on ? COL.gold : '#fff', WebkitTextStroke: '2px #111', paintOrder: 'stroke fill' as any}}>{y}</div>
          <div style={{width: 3, height: on ? 26 : 14, background: on ? COL.gold : '#fff', margin: '2px auto 0', boxShadow: '0 1px 2px #000'}} />
        </div>;
      })}
      {Array.from({length: 160}).map((_, i) => { const y = 1780 + i / 4, x = W / 2 + (y - cur) * sp; return i % 4 && x > 0 && x < W ? <div key={'m' + i} style={{position: 'absolute', left: x, top: 52, width: 2, height: 8, background: 'rgba(255,255,255,.6)'}} /> : null; })}
    </div>
  );
};

// ===================== PARTÍCULAS =====================
export const Fireworks: React.FC<{f: number; t: number; x: number; y: number; col?: string; n?: number; r?: number}> = ({f, t, x, y, col = '#ffd34d', n = 36, r = 220}) => {
  const k = (f - t) / 40;
  if (k < 0 || k > 1) return null;
  return <>{Array.from({length: n}).map((_, i) => {
    const a = (i / n) * 6.283 + hash(t + i) * 0.3, sp = r * (0.7 + hash(i + t) * 0.5), e = 1 - (1 - k) ** 3;
    const px = x + Math.cos(a) * sp * e, py = y + Math.sin(a) * sp * e + k * k * 120;
    const c = [col, '#fff', '#ff5a5a', '#7fd3ff'][i % 4];
    return <div key={i} style={{position: 'absolute', left: px, top: py, width: 8, height: 8, borderRadius: 4, background: c, boxShadow: `0 0 12px ${c}`, opacity: 1 - k, transform: 'translate(-50%,-50%)'}} />;
  })}</>;
};
export const Sparkles: React.FC<{f: number; a: number; b: number; x: number; y: number; r?: number; n?: number}> = ({f, a, b, x, y, r = 160, n = 12}) => {
  if (f < a || f > b) return null;
  return <>{Array.from({length: n}).map((_, i) => {
    const per = 20 + hash(i) * 20, ph = ((f + hash(i + 4) * per) % per) / per, s = Math.sin(ph * Math.PI);
    const px = x + (hash(i + 1) - 0.5) * 2 * r, py = y + (hash(i + 2) - 0.5) * 2 * r * 0.6;
    return <svg key={i} style={{position: 'absolute', left: px - 20, top: py - 20}} width={40} height={40}><path d="M20,0 L24,16 L40,20 L24,24 L20,40 L16,24 L0,20 L16,16Z" fill="#fff8c0" opacity={s} transform={`scale(${s}) translate(${20 / Math.max(s, 0.01) - 20},${20 / Math.max(s, 0.01) - 20})`} style={{filter: 'drop-shadow(0 0 6px #ffd34d)'}} /></svg>;
  })}</>;
};
export const Smoke: React.FC<{f: number; a: number; b: number; x: number; y: number; n?: number; col?: string; s?: number}> = ({f, a, b, x, y, n = 10, col = '90,90,90', s = 1}) => {
  if (f < a || f > b + 40) return null;
  return <>{Array.from({length: n}).map((_, i) => {
    const per = 40, t0 = a + i * (per / n), age = ((f - t0) % per + per) % per, k = age / per;
    if (f < t0 || (f > b && f - age > b)) return null;
    const px = x + (hash(i) - 0.5) * 80 * s + k * 30 * s, py = y - k * 140 * s, rr = (30 + k * 80) * s;
    return <div key={i} style={{position: 'absolute', left: px - rr, top: py - rr, width: rr * 2, height: rr * 2, borderRadius: '50%', background: `radial-gradient(circle, rgba(${col},.55), rgba(${col},0) 70%)`, opacity: Math.sin(k * Math.PI)}} />;
  })}</>;
};
export const Confetti: React.FC<{f: number; t: number; n?: number; w?: number; h?: number}> = ({f, t, n = 70, w = W, h = H}) => {
  const k = (f - t) / 90;
  if (k < 0 || k > 1.2) return null;
  return <>{Array.from({length: n}).map((_, i) => {
    const x0 = hash(i) * w, y = -40 + (f - t) * (5 + hash(i + 1) * 6) - 0, x = x0 + Math.sin((f - t) / 9 + i) * 40;
    const c = ['#c4122f', '#fff', '#1f3c88', '#ffd34d'][i % 4];
    return y < h + 40 ? <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 8, background: c, transform: `rotate(${(f - t) * (6 + hash(i) * 8) + i * 40}deg) scaleY(${Math.cos((f - t) / 4 + i)})`, opacity: 1 - Math.max(0, k - 0.9) * 4}} /> : null;
  })}</>;
};
export const CoinRain: React.FC<{f: number; a: number; b: number; n?: number; w?: number}> = ({f, a, b, n = 26, w = W}) => {
  if (f < a || f > b + 40) return null;
  return <>{Array.from({length: n}).map((_, i) => {
    const t0 = a + hash(i) * (b - a), age = f - t0;
    if (age < 0 || age > 50) return null;
    const x = 100 + hash(i + 3) * (w - 200), y = -60 + age * age * 0.45;
    return <div key={i} style={{position: 'absolute', left: x, top: y, width: 46, height: 46, borderRadius: 23, background: 'radial-gradient(circle at 35% 35%, #fff2a8, #f2c230 45%, #b8860b)', border: '4px solid #6a4a00', transform: `scaleX(${Math.cos(age / 3 + i)})`, fontFamily: 'PF, Georgia, serif', fontWeight: 900, fontSize: 26, color: '#6a4a00', textAlign: 'center', lineHeight: '40px'}}>$</div>;
  })}</>;
};

// ===================== FOTO / CUADRO lanzado (estilo referencia) =====================
export const PhotoCard: React.FC<{f: number; t: number; out: number; src: string; caption?: string; credit?: string; x?: number; y?: number; w?: number; h?: number; rot?: number; from?: number}> = ({f, t, out, src, caption, credit, x = W / 2, y = H / 2 - 20, w = 620, h = 760, rot = -4, from = 1}) => {
  if (f < t || f > out + 12) return null;
  const k = lin(f, t, t + 13, 0, 1, Easing.out(Easing.cubic)), ko = lin(f, out, out + 12, 0, 1, Easing.in(Easing.cubic));
  const dx = (1 - k) * from * 1400 - ko * from * 1500, dr = (1 - k) * from * 25 - ko * 20;
  const blur = (k < 1 ? (1 - k) * 14 : 0) + ko * 14;
  const drift = (f - t) * 0.08;
  return (
    <div style={{position: 'absolute', left: x + dx, top: y + drift, transform: `translate(-50%,-50%) rotate(${rot + dr}deg) scale(${1 + (f - t) * 0.0007})`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined}}>
      <div style={{background: '#f7f3ea', padding: '18px 18px 70px', boxShadow: '0 30px 60px rgba(0,0,0,.55)', borderRadius: 4}}>
        <Img src={staticFile(src)} style={{width: w, height: h, objectFit: 'cover', display: 'block', filter: 'sepia(.15) contrast(1.05)'}} />
        {caption && <div style={{position: 'absolute', left: 0, right: 0, bottom: 18, textAlign: 'center', fontFamily: 'Fell, Georgia, serif', fontStyle: 'italic', fontSize: 38, color: '#2a1d10'}}>{caption}</div>}
      </div>
      <div style={{position: 'absolute', left: '50%', top: -18, width: 160, height: 44, transform: 'translateX(-50%) rotate(3deg)', background: 'rgba(235,225,190,.85)', boxShadow: '0 2px 4px rgba(0,0,0,.2)'}} />
      {credit && <div style={{position: 'absolute', right: 8, bottom: -26, fontFamily: 'Georgia, serif', fontSize: 15, color: 'rgba(255,255,255,.8)'}}>{credit}</div>}
    </div>
  );
};
