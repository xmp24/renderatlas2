// Argentina team: shared scene helpers (from Nation Games) (hook, title, stadium, picking teams, bench, event boards, locker room, real-fact cards, podium, question)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, FlagDot, INK} from './ArgChars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, LINES, Line, Char, Bubble, HEROES, ACC, LEFT_BAND, amp, NAME} from './ArgCore';
import {Shot, toScreen, camAt, World, curLine, sceneLines, Stadium, Crowd, CrowdDefs, SpeedLines, HLines, Confetti, Flash, Jumbo} from './ArgWorld';
import {Talk, exprOf, Pos} from './ArgSports';

// motion personality for heroes (used for hops/entrances): USA big bouncy, India steady sway, Indonesia quick zippy
export const ENT: Record<string, {d: number; h: number}> = {US: {d: 20, h: 140}, IN: {d: 30, h: 50}, ID: {d: 12, h: 90}};
export const hopArc = (a: {x: number; y: number}, b: {x: number; y: number}, u: number, h: number) => ({x: lerp(a.x, b.x, eIO(u)), y: lerp(a.y, b.y, eIO(u)) - h * 4 * u * (1 - u)});

// big pop word (screen space)
export const Word: React.FC<{f: number; t0: number; text: string; x?: number; y?: number; size?: number; col?: string; rot?: number; out?: number}> = ({f, t0, text, x = W / 2, y = 200, size = 110, col = '#ffd166', rot = -4, out = 1e9}) => {
  const k = f - t0; if (k < 0 || f > out) return null;
  const o = clamp((out - f) / 8);
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back(k / 12)}) rotate(${rot + Math.sin(k * 0.15) * 1.5}deg)`, opacity: o, fontFamily: 'Lilita', fontSize: size, color: col, WebkitTextStroke: `5px ${INK}`, textShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap', pointerEvents: 'none'}}>{text}</div>;
};
export const Stamp: React.FC<{f: number; t0: number; x: number; y: number; text: string; col?: string; size?: number}> = ({f, t0, x, y, text, col = '#e63946', size = 64}) => {
  const k = f - t0; if (k < 0) return null;
  const s = k < 8 ? lerp(2.4, 1, eOut(k / 8)) : 1;
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-12deg) scale(${s})`, opacity: clamp(k / 4), padding: '6px 22px', border: `7px solid ${col}`, borderRadius: 14, fontFamily: 'Lilita', fontSize: size, color: col, letterSpacing: 3, background: 'rgba(255,255,255,.82)', whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(0,0,0,.3)'}}>{text}</div>;
};
// grass field under a stadium (world coords)
export const Field: React.FC<{w: number; h: number; fy: number; tod?: string; col?: [string, string]}> = ({w, h, fy, tod = 'day', col}) => {
  const dark = tod === 'night' || tod === 'lonely';
  const c = col || (dark ? ['#2d5a3a', '#264f33'] : ['#4caf50', '#43a047']);
  h = h + 500;
  return <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
    <rect x={0} y={fy} width={w} height={h - fy} fill={c[0]} />
    {Array.from({length: Math.ceil(w / 160)}, (_, i) => i % 2 ? <path key={i} d={`M${i * 160},${fy} L${i * 160 + 160},${fy} L${i * 160 + 160 + (i * 160 + 80 - w / 2) * 0.35},${h} L${i * 160 + (i * 160 - 80 - w / 2) * 0.35},${h} Z`} fill={c[1]} /> : null)}
    <path d={`M0,${fy + 120} H${w}`} stroke="#fff" strokeWidth={6} opacity={0.6} />
    <ellipse cx={w / 2} cy={fy + 330} rx={360} ry={90} fill="none" stroke="#fff" strokeWidth={6} opacity={0.5} />
    {tod === 'lonely' && <rect x={0} y={fy} width={w} height={h - fy} fill="#0a1020" opacity={0.35} />}
  </svg>;
};
export const Rain: React.FC<{f: number; n?: number}> = ({f, n = 120}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
  {Array.from({length: n}, (_, i) => { const sp = 22 + hash(i) * 14; const x = (hash(i * 3) * (W + 300) + f * 4) % (W + 300) - 150; const y = (hash(i * 7) * (H + 200) + f * sp) % (H + 200) - 100; return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke="#cfe3ff" strokeWidth={2} opacity={0.35} />; })}
</svg>;


export const PAPER = '#f4ead2', INK2 = '#3b2f24';
export const CutFrame: React.FC<{k: number; label: string; year: string; src: string; children: any}> = ({k, label, year, src, children}) => <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
  <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i * 13) * W} cy={hash(i * 7) * H} r={40 + hash(i) * 120} fill="#e6d6b4" opacity={0.25} />)}</svg>
  {children}
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 96, background: 'rgba(59,47,36,.94)', transform: `translateY(${(1 - eOut(k / 18)) * -100}px)`, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 22}}>
    <div style={{padding: '6px 16px', borderRadius: 10, background: '#2a9d5c', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#fff', letterSpacing: 1.5, transform: `scale(${back((k - 8) / 12)})`}}>✔ DATO REAL</div>
    <div style={{display: 'flex', flexDirection: 'column'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 38, color: '#f6e7c1', letterSpacing: 2, lineHeight: 1.05}}>{label}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 20, color: '#cdbb93'}}>{src}</div>
    </div>
    <div style={{marginLeft: 'auto', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: '#ffd166', letterSpacing: 2}}>{year}</div>
  </div>
  <AbsoluteFill style={{boxShadow: 'inset 0 0 200px rgba(90,60,20,.35)'}} />
</AbsoluteFill>;
export const Peek: React.FC<{c: string; f: number; k: number; x?: number; e?: Expr}> = ({c, f, k, x = 1700, e = 'proud'}) => <div style={{position: 'absolute', left: x - 242, bottom: 150 + (1 - eOut((k - 20) / 20)) * -400, width: 484, height: 484}}>
  <Ball c={c} r={110} e={e} t={f} look={x > 960 ? -1 : 1} lookY={-0.5} rot={-8 + Math.sin(f * 0.08) * 5} acc={ACC[c] || []} blinkSeed={2} sy={1 + amp(c, f) * 0.08} />
</div>;
export const Big: React.FC<{x: number; y: number; k: number; t0: number; children: any; size?: number; color?: string; rot?: number}> = ({x, y, k, t0, children, size = 90, color = '#c1121f', rot = -4}) => <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back((k - t0) / 16)}) rotate(${rot}deg)`, fontFamily: 'Lilita', fontSize: size, color, WebkitTextStroke: `4px ${INK2}`, textShadow: `0 6px 0 ${INK2}`, whiteSpace: 'nowrap'}}>{children}</div>;
