// Shared pieces for the vertical Atlas of War shorts (1080x1920, 60 fps).
import React, {useLayoutEffect, useRef, useState} from 'react';
import {staticFile, delayRender, continueRender} from 'remotion';
import {Eyes, Expr} from '../HospChars';

export const W = 1080, H = 1920, FPS = 60, INK = '#0e1733';
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mez = (a: number, b: number, u: number) => a + (b - a) * u;
export const s5 = (v: number) => {const x = cl(v); return x * x * x * (x * (6 * x - 15) + 10);};
export const easeOut = (v: number) => 1 - Math.pow(1 - cl(v), 3);
export const back = (v: number) => {const x = cl(v), c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);};
export const pulse = (t: number, t0: number, d = 0.35) => (t >= t0 && t < t0 + d ? Math.sin(((t - t0) / d) * Math.PI) : 0);
export const rnd = (s: number) => {const x = Math.sin(s * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x);};
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

export const Fonts: React.FC = () => <style>{`
@font-face{font-family:'Rubik';font-weight:900;src:url(${staticFile('rubik900.woff2')}) format('woff2');}
@font-face{font-family:'Luckiest';src:url(${staticFile('luckiest.woff2')}) format('woff2');}
@font-face{font-family:'Fredoka';font-weight:700;src:url(${staticFile('fredoka700.woff2')}) format('woff2');}
`}</style>;

// ---------------------------------------------------------------- timeline types
export type Word = {w: string; s: number; e: number};
export type Line = {id: string; spk: string; text: string; s: number; e: number; words: Word[]; expr?: string; tag?: string};
export type TL = {total: number; lines: Line[]; [k: string]: any};
export const lineAt = (tl: TL, t: number) => tl.lines.find((l) => t >= l.s && t < l.e + 0.12);
export const L = (tl: TL, id: string) => tl.lines.find((l) => l.id === id)!;

// ---------------------------------------------------------------- space background
export const Space: React.FC<{t: number; dx?: number; dy?: number; tint?: string}> = ({t, dx = 0, dy = 0, tint = '#0b1640'}) => {
  const st: React.ReactNode[] = [];
  for (let i = 0; i < 170; i++) {
    const d = 0.25 + rnd(i * 3.1) * 0.75;
    const x = ((rnd(i) * W * 1.4 - dx * d * 0.15) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2;
    const y = ((rnd(i * 7.7) * H * 1.3 - dy * d * 0.15) % (H * 1.3) + H * 1.3) % (H * 1.3) - H * 0.15;
    const r = 1 + d * 2.4, a = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + d) + i));
    st.push(<circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={a * d} />);
  }
  return <>
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 45%, ${tint} 0%, #050a22 60%, #02040f 100%)`}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>{st}</svg>
  </>;
};

// ---------------------------------------------------------------- flag globe (per-pixel orthographic)
let TEX: ImageData | null = null;
export const useTex = () => {
  const [ok, setOk] = useState(!!TEX);
  const [h] = useState(() => (TEX ? null : delayRender('tex')));
  useLayoutEffect(() => {
    if (TEX) {setOk(true); return;}
    const im = new Image(); im.src = staticFile('earth_flags.jpg');
    im.onload = () => {const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d')!; x.drawImage(im, 0, 0); TEX = x.getImageData(0, 0, im.width, im.height); setOk(true); if (h !== null) continueRender(h);};
  }, []);
  return ok;
};
// screen offset (unit sphere, y down) of lon/lat seen from view (lon0,lat0); z>0 = visible
export const orth = (lon: number, lat: number, lon0: number, lat0: number) => {
  const q = Math.PI / 180, l = (lon - lon0) * q, f = lat * q, f0 = lat0 * q;
  return {x: Math.cos(f) * Math.sin(l), y: -(Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l)), z: Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l)};
};
export const Globe: React.FC<{cx: number; cy: number; R: number; lon: number; lat: number; ok: boolean; glow?: number}> = ({cx, cy, R, lon, lat, ok, glow = 1}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  // only the part of the disc that is on screen
  const x0 = Math.max(0, Math.floor(cx - R - 4)), y0 = Math.max(0, Math.floor(cy - R - 4)), x1 = Math.min(W, Math.ceil(cx + R + 4)), y1 = Math.min(H, Math.ceil(cy + R + 4));
  const CW = Math.max(1, x1 - x0), CH = Math.max(1, y1 - y0);
  useLayoutEffect(() => {
    const c = ref.current; if (!c || !TEX || !ok) return;
    const ctx = c.getContext('2d')!; const img = ctx.createImageData(CW, CH); const o = img.data; const src = TEX.data, TW = TEX.width, TH = TEX.height;
    const l0 = (lon * Math.PI) / 180, p0 = (lat * Math.PI) / 180, cp = Math.cos(p0), sp = Math.sin(p0);
    const Lx = -0.45, Ly = -0.55, Lz = 0.7, ln = Math.hypot(Lx, Ly, Lz);
    for (let y = 0; y < CH; y++) {
      const ny = (y0 + y + 0.5 - cy) / R;
      for (let x = 0; x < CW; x++) {
        const nx = (x0 + x + 0.5 - cx) / R, r2 = nx * nx + ny * ny; if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2), y3 = -ny * cp + nz * sp, z3 = ny * sp + nz * cp;
        const la = Math.asin(cl(y3, -1, 1)), lo = l0 + Math.atan2(nx, z3);
        const u = (((lo / (2 * Math.PI) + 0.5) % 1) + 1) % 1, v = 0.5 - la / Math.PI;
        const fx = u * TW - 0.5, fy = cl(v * TH - 0.5, 0, TH - 1.001), ix = Math.floor(fx), iy = Math.floor(fy), ax = fx - ix, ay = fy - iy;
        const xa = ((ix % TW) + TW) % TW, xb = (xa + 1) % TW, ya = iy * TW, yb = Math.min(TH - 1, iy + 1) * TW;
        const p00 = (ya + xa) * 4, p10 = (ya + xb) * 4, p01 = (yb + xa) * 4, p11 = (yb + xb) * 4;
        const w00 = (1 - ax) * (1 - ay), w10 = ax * (1 - ay), w01 = (1 - ax) * ay, w11 = ax * ay;
        const dif = Math.max(0, (nx * Lx + ny * Ly + nz * Lz) / ln), sh = 0.5 + 0.62 * dif, rim = Math.pow(1 - nz, 2.5) * 0.55;
        const a = Math.min(1, (1 - Math.sqrt(r2)) * R * 0.9), k = (y * CW + x) * 4;
        for (let ch = 0; ch < 3; ch++) {const sv = src[p00 + ch] * w00 + src[p10 + ch] * w10 + src[p01 + ch] * w01 + src[p11 + ch] * w11; o[k + ch] = Math.min(255, sv * sh + [70, 130, 230][ch] * rim);}
        o[k + 3] = 255 * a;
      }
    }
    ctx.putImageData(img, 0, 0);
  });
  return <>
    {R < 1500 && <div style={{position: 'absolute', left: cx - R * 1.25, top: cy - R * 1.25, width: R * 2.5, height: R * 2.5, borderRadius: '50%', background: 'radial-gradient(circle, rgba(90,170,255,0.45) 38%, rgba(90,170,255,0) 70%)', opacity: glow}} />}
    {x1 > x0 && y1 > y0 && <canvas ref={ref} width={CW} height={CH} style={{position: 'absolute', left: x0, top: y0}} />}
  </>;
};

// ---------------------------------------------------------------- countryball (flag-icons svg)
export const Ball: React.FC<{c: string; r: number; e?: Expr; t: number; look?: number; talk?: number; sq?: number}> = ({c, r, e = 'normal', t, look = 0, talk = 0, sq = 0}) => {
  const id = `b${c}${Math.round(r)}`;
  const sx = 1 + sq * 0.12, sy = 1 - sq * 0.12;
  return <svg width={r * 2.6} height={r * 2.6} viewBox={`${-r * 1.3} ${-r * 1.3} ${r * 2.6} ${r * 2.6}`} style={{overflow: 'visible', position: 'absolute', left: -r * 1.3, top: -r * 1.3}}>
    <defs><radialGradient id={`g${id}`} cx="0.35" cy="0.3" r="0.75"><stop offset="0" stopColor="#fff" stopOpacity="0.38" /><stop offset="0.6" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.32" /></radialGradient><clipPath id={`c${id}`}><circle r={r} /></clipPath></defs>
    <g transform={`scale(${sx},${sy})`}>
      <ellipse cx={0} cy={r * 1.02} rx={r * 0.8} ry={r * 0.12} fill="rgba(0,0,0,0.25)" />
      <g clipPath={`url(#c${id})`}><image href={staticFile(`flags/${c}.svg`)} x={-r * 1.34} y={-r} width={r * 2.68} height={r * 2} preserveAspectRatio="none" /><circle r={r} fill={`url(#g${id})`} /></g>
      <circle r={r} fill="none" stroke={INK} strokeWidth={r * 0.07} />
      <Eyes r={r} e={e as Expr} look={look} blink={(t * 60) % 190 < 6 ? 1 : 0} t={t * 60} />
      {talk > 0 && <ellipse cx={-r * 0.03} cy={r * 0.38} rx={r * 0.16} ry={r * 0.04 + r * 0.13 * talk} fill={INK} />}
    </g>
  </svg>;
};
export const talkAmp = (tl: TL, spk: string, t: number) => {const l = lineAt(tl, t); if (!l || l.spk !== spk || t > l.e) return 0; return 0.35 + 0.65 * Math.abs(Math.sin(t * 17));};

// ---------------------------------------------------------------- subtitles (word by word)
export const Subs: React.FC<{tl: TL; t: number; y?: number}> = ({tl, t, y = 1445}) => {
  const l = lineAt(tl, t); if (!l) return null;
  // chunks of max 3 words, show chunk containing the current word
  const ch: Word[][] = []; l.words.forEach((w, i) => {if (i % 3 === 0) ch.push([]); ch[ch.length - 1].push(w);});
  let k = ch.findIndex((c) => t < c[c.length - 1].e + 0.02); if (k < 0) k = ch.length - 1;
  const c = ch[k], pop = back((t - c[0].s + 0.04) / 0.16);
  return <div style={{position: 'absolute', left: 40, right: 40, top: y - 70, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px', transform: `scale(${0.85 + 0.15 * pop})`}}>
    {c.map((w, i) => {const on = t >= w.s - 0.02 && t < w.e + 0.04;
      return <span key={i} style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 84, lineHeight: 1.08, color: on ? '#ffe23a' : '#fff', WebkitTextStroke: '13px #0b0f24', paintOrder: 'stroke fill', textShadow: '0 7px 0 rgba(0,0,0,0.45)', textTransform: 'uppercase', transform: on ? 'scale(1.08)' : undefined, display: 'inline-block'}}>{w.w}</span>;})}
  </div>;
};

// ---------------------------------------------------------------- title, pow, hud
export const Title: React.FC<{t: number; out: number; lines: string[]; hi?: string}> = ({t, out, lines, hi}) => {
  const a = cl(1 - (t - out) / 0.3); if (a <= 0) return null;
  return <div style={{position: 'absolute', top: 120, left: 30, right: 30, textAlign: 'center', opacity: a, transform: `translateY(${-(1 - a) * 60}px) rotate(-2deg)`}}>
    {lines.map((s, i) => <div key={i} style={{fontFamily: 'Luckiest', fontSize: i === 0 ? 74 : 92, lineHeight: 1.02, color: hi && s.includes(hi) ? '#ffe23a' : '#fff', WebkitTextStroke: '12px #0b0f24', paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.5)', transform: `scale(${0.96 + 0.04 * Math.sin(t * 6 + i)})`}}>{s}</div>)}
  </div>;
};
export const Pow: React.FC<{t: number; t0: number; text: string; x: number; y: number; rot?: number; color?: string; size?: number}> = ({t, t0, text, x, y, rot = -8, color = '#ffe23a', size = 120}) => {
  const u = t - t0; if (u < 0 || u > 0.9) return null;
  const s = back(u / 0.18) * (1 + 0.06 * Math.sin(u * 30)), a = cl(1 - (u - 0.65) / 0.25);
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: a, fontFamily: 'Luckiest', fontSize: size, color, WebkitTextStroke: '14px #0b0f24', paintOrder: 'stroke fill', textShadow: '0 9px 0 rgba(0,0,0,0.5)', whiteSpace: 'nowrap'}}>{text}</div>;
};
export const Panel: React.FC<{children: React.ReactNode; t: number; t0: number; top?: number}> = ({children, t, t0, top = 96}) => {
  const a = back((t - t0) / 0.35); if (t < t0) return null;
  return <div style={{position: 'absolute', top, left: 60, right: 60, transform: `translateY(${(1 - a) * -260}px)`, background: 'rgba(8,14,40,0.9)', border: '5px solid #ffe23a', borderRadius: 34, padding: '18px 30px', boxShadow: '0 12px 0 rgba(0,0,0,0.35)', fontFamily: 'Rubik', fontWeight: 900, color: '#fff'}}>{children}</div>;
};
export const Flag: React.FC<{c: string; h: number}> = ({c, h}) => <img src={staticFile(`flags/${c}.svg`)} style={{height: h, width: h * 4 / 3, borderRadius: 6, border: '3px solid #0b0f24', objectFit: 'cover', verticalAlign: 'middle'}} />;
