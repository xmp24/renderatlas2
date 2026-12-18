import React from 'react';
import {interpolate, Easing, staticFile, spring} from 'remotion';
import TL from './timeline.json';
import BT from './beats.json';

export const FPS = 30;
export const W = 1920, H = 1080;
export const SC: Record<string, {id: string; start: number; dur: number; words: [string, number][]}> = {};
(TL as any).scenes.forEach((s: any) => (SC[s.id] = s));
export const TOTAL: number = (TL as any).total;
export const ORDER: string[] = (TL as any).scenes.map((s: any) => s.id);
// ---------- pulso musical ----------
export let BEATS: number[] = (BT as any).beats, DOWN: number[] = (BT as any).down;
export const setBeats = (b: number[], d: number[]) => { BEATS = b; DOWN = d; };
export const snap = (f: number, tol = 7) => { let best = f, d = tol + 1; for (const b of BEATS) { const e = Math.abs(b - f); if (e < d) { d = e; best = b; } if (b > f + tol) break; } return d <= tol ? best : f; };
const lastOf = (arr: number[], f: number) => { let lo = 0, hi = arr.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (arr[m] <= f) { r = m; lo = m + 1; } else hi = m - 1; } return r < 0 ? -999 : arr[r]; };
export const beatK = (f: number, dec = 4) => Math.exp(-(f - lastOf(BEATS, f)) / dec);
export const downK = (f: number, dec = 6) => Math.exp(-(f - lastOf(DOWN, f)) / dec);
// frame absoluto: inicio de escena + segundos (ajustado al beat si sec>0)
export const at = (id: string, sec = 0) => sec > 0 ? snap(SC[id].start + Math.round(sec * FPS)) : SC[id].start;
export const fr = (id: string, k: number) => SC[id].start + Math.round(SC[id].dur * k);
export const end = (id: string) => SC[id].start + SC[id].dur;
// frame de la n-ésima palabra que empieza por w (para sincronizar con la voz)
export const wd = (id: string, w: string, n = 0) => {
  const lw = w.toLowerCase();
  const hits = SC[id].words.filter(([x]) => x.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(lw));
  return snap(hits.length ? hits[Math.min(n, hits.length - 1)][1] : SC[id].start + 10);
};

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const lin = (f: number, a: number, b: number, v0 = 0, v1 = 1, e = ease) =>
  interpolate(f, [a, b], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const pop = (f: number, t: number, damping = 11) =>
  f < t ? 0 : spring({frame: f - t, fps: FPS, config: {damping, stiffness: 170, mass: 0.7}});
export const win = (f: number, a: number, b: number, fade = 8) => (f < a || f > b ? 0 : Math.min(1, (f - a) / fade, (b - f) / fade));
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const FONTS = `
@font-face{font-family:PF;src:url(${staticFile('fonts/pf900.woff2')}) format('woff2');font-weight:900}
@font-face{font-family:PF;src:url(${staticFile('fonts/pf700.woff2')}) format('woff2');font-weight:700}
@font-face{font-family:Fell;src:url(${staticFile('fonts/fell.woff2')}) format('woff2')}
@font-face{font-family:Mont;src:url(${staticFile('fonts/mont900.woff2')}) format('woff2');font-weight:900}
@font-face{font-family:Mont;src:url(${staticFile('fonts/mont800.woff2')}) format('woff2');font-weight:800}
@font-face{font-family:Anton;src:url(${staticFile('fonts/anton.woff2')}) format('woff2')}
@font-face{font-family:Fell;src:url(${staticFile('fonts/fellit.woff2')}) format('woff2');font-style:italic}`;

export const COL = {
  us: '#2f6fd6', usL: '#7fb2ff', sp: '#f0b429', spL: '#ffe08a', fr: '#7b4fd1', frL: '#c6a8ff',
  br: '#d8343a', brL: '#ff9a9a', org: '#8d9aa3', hti: '#1f8a55', gold: '#ffd34d', ink: '#151515', paper: '#f1e3bd',
};

// ---------- cara de territorio (estilo del vídeo de referencia: ojos blancos saltones) ----------
export type Mood = 'normal' | 'happy' | 'angry' | 'shock' | 'smug' | 'worried' | 'sad';
export const Face: React.FC<{f: number; size: number; mood?: Mood; look?: [number, number]; seed?: number; appear?: number; talk?: boolean; sweat?: boolean}> = ({f, size, mood = 'normal', look = [0, 0], seed = 1, appear = -999, talk = false, sweat = false}) => {
  const s = size / 100;
  const p = pop(f, appear, 9);
  if (p <= 0.001) return null;
  // parpadeo propio de cada cara
  const per = 70 + Math.floor(hash(seed) * 60), ph = (f + Math.floor(hash(seed + 3) * per)) % per;
  const blink = ph < 4 ? Math.abs(ph - 2) / 2 : 1;
  const wob = Math.sin(f / (9 + hash(seed) * 5) + seed) * 0.03;
  const lx = look[0] * 7 + Math.sin(f / 23 + seed) * 1.5, ly = look[1] * 6 + Math.cos(f / 31 + seed) * 1.2;
  const eyeR = mood === 'shock' ? 22 : 18, eyeY = -6;
  const mouth = (() => {
    const t = talk ? (Math.sin(f * 0.9 + seed) > 0 ? 1 : 0.4) : 0;
    switch (mood) {
      case 'happy': return <path d="M-22,22 Q0,46 22,22 Z" fill="#3a1414" stroke="#111" strokeWidth={4} strokeLinejoin="round" />;
      case 'smug': return <path d="M-16,28 Q4,36 22,20" fill="none" stroke="#111" strokeWidth={5} strokeLinecap="round" />;
      case 'angry': return <path d="M-18,34 Q0,20 18,34" fill="none" stroke="#111" strokeWidth={5} strokeLinecap="round" />;
      case 'sad': case 'worried': return <path d="M-14,34 Q0,24 14,34" fill="none" stroke="#111" strokeWidth={5} strokeLinecap="round" />;
      case 'shock': return <ellipse cx={0} cy={30} rx={10} ry={13} fill="#3a1414" stroke="#111" strokeWidth={4} />;
      default: return talk ? <ellipse cx={0} cy={28} rx={11} ry={4 + 8 * t} fill="#3a1414" stroke="#111" strokeWidth={4} /> : <path d="M-14,26 Q0,36 14,26" fill="none" stroke="#111" strokeWidth={5} strokeLinecap="round" />;
    }
  })();
  const brow = (sd: number) => {
    const y = eyeY - eyeR - 8;
    if (mood === 'angry') return <path d={`M${sd * 34},${y - 6} L${sd * 8},${y + 6}`} stroke="#111" strokeWidth={6} strokeLinecap="round" />;
    if (mood === 'worried' || mood === 'sad') return <path d={`M${sd * 34},${y + 4} L${sd * 10},${y - 6}`} stroke="#111" strokeWidth={5} strokeLinecap="round" />;
    if (mood === 'shock') return <path d={`M${sd * 34},${y - 4} Q${sd * 20},${y - 14} ${sd * 8},${y - 4}`} fill="none" stroke="#111" strokeWidth={5} strokeLinecap="round" />;
    return null;
  };
  return (
    <g transform={`scale(${s * p * (1 + wob)},${s * p * (1 - wob)}) rotate(${wob * 60})`}>
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <ellipse cx={sd * 21} cy={eyeY} rx={eyeR} ry={eyeR * 1.12 * blink} fill="#fff" stroke="#111" strokeWidth={4.5} />
          {blink > 0.5 && <circle cx={sd * 21 + lx * (mood === 'smug' ? 0.4 : 1)} cy={eyeY + ly + (mood === 'smug' ? 5 : 0)} r={mood === 'shock' ? 6 : 8} fill="#111" />}
          {mood === 'smug' && blink > 0.5 && <rect x={sd * 21 - eyeR - 2} y={eyeY - eyeR - 3} width={eyeR * 2 + 4} height={eyeR * 0.95} fill="#fff" stroke="#111" strokeWidth={4} />}
          {brow(sd)}
        </g>
      ))}
      {mouth}
      {sweat && <path d={`M44,-30 q8,14 0,20 q-8,-6 0,-20Z`} fill="#8fd3ff" stroke="#123" strokeWidth={2.5} transform={`translate(0,${(f % 30) * 0.8})`} />}
    </g>
  );
};

// texto con contorno (estilo títulos del vídeo de referencia)
export const txt = (size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: 'PF, Georgia, serif', fontWeight: 900, fontSize: size, color: '#fff', lineHeight: 1.05,
  WebkitTextStroke: `${Math.max(2, size * 0.07)}px #0d0d0d`, paintOrder: 'stroke fill' as any,
  textShadow: `0 ${size * 0.06}px ${size * 0.12}px rgba(0,0,0,.55)`, ...extra,
});

// pastilla de dato
export const Pill: React.FC<{f: number; t: number; x: number; y: number; children: any; bg?: string; size?: number; out?: number}> = ({f, t, x, y, children, bg = '#fff', size = 48, out = 99999}) => {
  const p = pop(f, t, 10), o = f > out ? lin(f, out, out + 8, 1, 0) : 1;
  if (p <= 0.001 || o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p}) rotate(${(1 - p) * -8}deg)`, opacity: o,
      background: bg, border: '5px solid #111', borderRadius: 18, padding: `${size * 0.18}px ${size * 0.5}px`, boxShadow: '0 8px 0 #111',
      fontFamily: 'PF, Georgia, serif', fontWeight: 900, fontSize: size, color: '#111', whiteSpace: 'nowrap'}}>{children}</div>
  );
};

// fecha grande tipo sello (arriba centrada)
export const DateCard: React.FC<{f: number; t: number; out: number; big: string; small?: string}> = ({f, t, out, big, small}) => {
  const p = pop(f, t, 12), o = lin(f, out - 8, out, 1, 0);
  if (p <= 0.001 || o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', opacity: o, transform: `scale(${0.6 + 0.4 * p})`}}>
      <div style={txt(110)}>{big}</div>
      {small && <div style={{...txt(40, {color: COL.gold}), marginTop: 6}}>{small}</div>}
    </div>
  );
};

// entrada/salida de capas tipo "barrido de cámara" (sin fundidos a negro)
export const Swipe: React.FC<{f: number; a: number; b: number; children: any; dir?: number}> = ({f, a, b, children, dir = 1}) => {
  if (f < a || f > b + 1) return null;
  const pin = lin(f, a, a + 9, 1, 0, Easing.out(Easing.cubic));
  const pout = lin(f, b - 8, b, 0, 1, Easing.in(Easing.cubic));
  const x = (pin * dir - pout * dir) * W;
  const blur = (pin > 0 && pin < 1) || (pout > 0 && pout < 1) ? 10 * Math.sin(Math.PI * Math.max(pin, pout)) : 0;
  return <div style={{position: 'absolute', inset: 0, transform: `translateX(${x}px)`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined}}>{children}</div>;
};
