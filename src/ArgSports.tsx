// Nation Games: action scenes (relay track, beach volleyball, tug of war, dodgeball)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, FlagDot, INK} from './ArgChars';
import {W, H, clamp, eOut, eIO, back, lerp, hash, LINES, Line, Char, Bubble, HEROES, sty, amp} from './ArgCore';
import {Shot, toScreen, camAt, World, curLine, sceneLines, Stadium, Crowd, CrowdDefs, SpeedLines, HLines, Confetti, Flash, Replay, EventHUD, Jumbo} from './ArgWorld';

export type Pos = {x: number; y: number; r: number};
const EMO: Record<string, Expr> = {excited: 'happy', happy: 'happy', angry: 'angry', sad: 'sad', surprised: 'shock', scared: 'scared', calm: 'calm', neutral: 'normal'};
export const exprOf = (s: any, f: number, c: string, base: Expr): Expr => {
  const l = curLine(s, f);
  if (l && f < l.end + 20 && (l.spk === c || (l.spk === 'TRIO' && HEROES.includes(c)))) return (l.o.expr as Expr) || EMO[(l as any).emo] || base;
  return base;
};
// first line in the scene carrying opt key (=val)
export const lw = (s: any, key: string, val?: any): Line | null => { for (const l of sceneLines(s)) if (l.o[key] !== undefined && (val === undefined || l.o[key] === val)) return l; return null; };
export const nextLine = (l: Line | null): Line | null => { if (!l) return null; const i = LINES.indexOf(l); return LINES[i + 1] || null; };
// speech bubble anchored over the speaker
export const Talk: React.FC<{s: any; f: number; cam: Shot; act: Record<string, Pos>}> = ({s, f, cam, act}) => {
  const l = curLine(s, f); if (!l || l.spk === 'N') return null;
  let p: Pos | undefined = act[l.spk];
  if (l.spk === 'TRIO') { const ps = HEROES.map((c) => act[c]).filter(Boolean); if (ps.length) p = {x: ps.reduce((a, q) => a + q.x, 0) / ps.length, y: Math.min(...ps.map((q) => q.y)), r: ps[0].r}; }
  if (!p) return <Bubble l={l} f={f} x={W / 2} y={H - 150} />;
  const q = toScreen({x: p.x, y: p.y - p.r * 1.25}, cam);
  return <Bubble l={l} f={f} x={clamp(q.x, 200, W - 200)} y={clamp(q.y, 260, H - 60)} />;
};
export const arc = (a: {x: number; y: number}, b: {x: number; y: number}, h: number, u: number) => ({x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) - h * 4 * u * (1 - u)});
// slow-motion time warp: inside [tc-half, tc+half] time runs at k
export const warp = (f: number, tc: number, half: number, k: number) => f - (1 - k) * clamp(f - (tc - half), 0, 2 * half);

// ---------------------------------------------------------------- props
export const BallProp: React.FC<{x: number; y: number; r: number; kind?: 'volley' | 'dodge'; rot?: number; trail?: {x: number; y: number}[]}> = ({x, y, r, kind = 'volley', rot = 0, trail = []}) => <g>
  {trail.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={r * (0.5 + 0.5 * i / trail.length)} fill={kind === 'volley' ? '#fff3c4' : '#ff6b3d'} opacity={0.08 + 0.3 * i / trail.length} />)}
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    {kind === 'volley' ? <g>
      <circle r={r} fill="#fffdf2" stroke={INK} strokeWidth={r * 0.12} />
      <path d={`M${-r},0 Q0,${-r * 0.5} ${r},0`} stroke="#2a6fdb" strokeWidth={r * 0.28} fill="none" opacity={0.9} />
      <path d={`M0,${-r} Q${r * 0.4},0 0,${r}`} stroke="#ffcc00" strokeWidth={r * 0.28} fill="none" opacity={0.95} />
      <path d={`M${-r},0 Q0,${-r * 0.5} ${r},0 M0,${-r} Q${r * 0.4},0 0,${r}`} stroke={INK} strokeWidth={r * 0.06} fill="none" opacity={0.6} />
    </g> : <g>
      <circle r={r} fill="#ff5a36" stroke={INK} strokeWidth={r * 0.12} />
      <path d={`M${-r * 0.9},${-r * 0.2} Q0,${r * 0.25} ${r * 0.9},${-r * 0.2}`} stroke="#c23a1c" strokeWidth={r * 0.1} fill="none" />
    </g>}
    <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.25} fill="#fff" opacity={0.5} />
  </g>
</g>;
export const Puff: React.FC<{x: number; y: number; k: number; col?: string; n?: number; s?: number}> = ({x, y, k, col = '#f1d9a6', n = 10, s = 1}) => {
  if (k < 0 || k > 40) return null; const u = k / 40;
  return <g>{Array.from({length: n}, (_, i) => { const a = Math.PI * (1 + i / (n - 1)); const d = eOut(u) * (60 + hash(i) * 70) * s; return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.6} r={(16 + hash(i * 3) * 18) * s * (1 - u * 0.5)} fill={col} opacity={0.85 * (1 - u)} />; })}</g>;
};
export const Stars: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => <g>{[0, 1, 2].map((i) => { const a = f * 0.15 + i * 2.1; return <path key={i} d={star5(x + Math.cos(a) * 60, y + Math.sin(a) * 16, 14)} fill="#ffd166" stroke={INK} strokeWidth={3} />; })}</g>;
export const star5 = (cx: number, cy: number, r: number) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; };
export const Shock: React.FC<{x: number; y: number; k: number; col?: string}> = ({x, y, k, col = '#fff'}) => { if (k < 0 || k > 24) return null; const u = k / 24; return <g><ellipse cx={x} cy={y} rx={40 + u * 260} ry={(40 + u * 260) * 0.35} fill="none" stroke={col} strokeWidth={14 * (1 - u)} opacity={1 - u} />
  {Array.from({length: 10}, (_, i) => { const a = i * 0.628; return <line key={i} x1={x + Math.cos(a) * (40 + u * 120)} y1={y + Math.sin(a) * (40 + u * 120) * 0.6} x2={x + Math.cos(a) * (80 + u * 220)} y2={y + Math.sin(a) * (80 + u * 220) * 0.6} stroke="#ffd166" strokeWidth={8 * (1 - u)} strokeLinecap="round" />; })}</g>; };
export const BigWord: React.FC<{f: number; t0: number; text: string; x?: number; y?: number; col?: string; size?: number; rot?: number}> = ({f, t0, text, x = W / 2, y = 330, col = '#ffd166', size = 150, rot = -6}) => {
  const k = f - t0; if (k < 0 || k > 50) return null;
  return <div style={{position: 'absolute', left: x - 700, width: 1400, top: y - size * 0.6, textAlign: 'center', transform: `scale(${back(k / 10) * (1 + k * 0.004)}) rotate(${rot}deg)`, opacity: clamp((50 - k) / 10), fontFamily: 'Lilita', fontSize: size, color: col, WebkitTextStroke: `7px ${INK}`, textShadow: `0 10px 0 ${INK}`, pointerEvents: 'none'}}>{text}</div>;
};

// ================================================================ RELAY TRACK
