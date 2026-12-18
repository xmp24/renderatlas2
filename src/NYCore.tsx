// New Year India & Indonesia: timeline, camera, characters, bubbles, HUD (Nation Games style)
import React from 'react';
import {Img, staticFile} from 'remotion';
import {geoEquirectangular, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import WORLD from 'world-atlas/countries-110m.json';
import {Ball, Expr, FlagDot, INK} from './NYChars';
import TLJ from './NYTimeline.json';

export const TL: any = TLJ;
export const W = 1920, H = 1080, FPS = 60;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const eOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const eIO = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const eSine = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
export const back = (u: number) => { u = clamp(u); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };

export type Line = {id: string; spk: string; text: string; start: number; end: number; o: any; env: number[]; beats?: number[]};
export const LINES: Line[] = TL.lines;
export const SCENES: any[] = TL.scenes;
export const FACTS: Record<string, [string, string]> = TL.facts;
export const NAME: Record<string, string> = {IN: 'INDIA', ID: 'INDONESIA', KI: 'KIRIBATI', NZ: 'NEW ZEALAND', AU: 'AUSTRALIA', JP: 'JAPAN', PH: 'PHILIPPINES', CN: 'CHINA', AE: 'UAE', ES: 'SPAIN', SC: 'SCOTLAND', BR: 'BRAZIL', US: 'USA', CO: 'COLOMBIA', MX: 'MEXICO'};
export const CITY: Record<string, string> = {KI: 'KIRITIMATI', NZ: 'AUCKLAND', AU: 'SYDNEY', JP: 'TOKYO', PH: 'MANILA', CN: 'BEIJING', AE: 'DUBAI', ES: 'MADRID', SC: 'EDINBURGH', BR: 'RIO', US: 'NEW YORK', CO: 'BOGOTÁ', MX: 'MEXICO CITY', ID: 'JAKARTA', IN: 'MUMBAI'};
export const byId = (id: string) => LINES.find((l) => l.id === id) as Line;
export const lineAt = (f: number, s?: any) => { for (let i = LINES.length - 1; i >= 0; i--) { const l = LINES[i]; if (l.start <= f && (!s || l.start >= s.start)) return l; } return null; };
export const sceneLines = (s: any) => LINES.filter((l) => l.start >= s.start && l.start < s.end);
const speaks = (l: Line, c: string) => l.spk === c || (l.spk === 'BOTH' && (c === 'IN' || c === 'ID'));
export const amp = (c: string, f: number) => { for (const l of LINES) if (l.start <= f && f < l.end && speaks(l, c)) return l.env[f - l.start] || 0; return 0; };
export const talking = (c: string, f: number) => LINES.some((l) => l.start <= f && f < l.end && speaks(l, c));
export const lastOpt = (f: number, key: string, s0 = 0) => { let v: any, at = -1; for (const l of LINES) if (l.start <= f && l.start >= s0 && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
export const optLine = (key: string, val?: any) => LINES.find((l) => l.o[key] !== undefined && (val === undefined || l.o[key] === val)) as Line;

// ---------------------------------------------------------------- story clock (Jakarta time, minutes; > 1440 = next day)
const toMin = (s: string) => { const [h, m] = s.split(':').map(Number); let v = h * 60 + m; if (v < 16 * 60) v += 1440; return v; };
const CK: [number, number][] = (() => {
  const k: [number, number][] = [];
  for (const s of SCENES) if (s.p.clock) k.push([s.start, toMin(s.p.clock)]);
  for (const l of LINES) { if (l.o.clock) k.push([l.start, toMin(l.o.clock)]); if (l.o.boom === 'ID') k.push([l.start, 1440]); if (l.o.boom === 'IN') k.push([l.start, 1530]); }
  return k.sort((a, b) => a[0] - b[0]);
})();
export const BOOM: Record<string, number> = {ID: LINES.find((l) => l.o.boom === 'ID')!.start, IN: LINES.find((l) => l.o.boom === 'IN')!.start};
export const clockAt = (f: number) => {
  if (f <= CK[0][0]) return CK[0][1];
  for (let i = 1; i < CK.length; i++) if (f < CK[i][0]) {
    const [a, va] = CK[i - 1], [b, vb] = CK[i];
    if (va === 1439 && vb === 1440) return 1439 + clamp((f - a) / (b - a)) * 0.99;  // the last minute crawls
    if (va === 1529 && vb === 1530) return 1529 + clamp((f - a) / (b - a)) * 0.99;
    const v = lerp(va, Math.max(va, vb - 1), clamp((f - a) / (b - a)));  // tick toward (next - 1 min)
    return v;
  }
  return CK[CK.length - 1][1];
};
export const fmt = (m: number) => { m = ((Math.floor(m) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
// midnight order (Jakarta minutes)
export const MIDS: [string, number][] = [['KI', 1020], ['NZ', 1080], ['AU', 1200], ['JP', 1320], ['PH', 1380], ['CN', 1380], ['ID', 1440], ['IN', 1530], ['AE', 1620], ['ES', 1800], ['SC', 1860], ['BR', 2040], ['US', 2160], ['CO', 2160], ['MX', 2220]];
export const midStamp = (c: string) => { const l = LINES.find((l) => l.o.mid === c); if (c === 'CN') return LINES.find((l) => l.o.mid === 'PH')!.start; if (c === 'CO') return LINES.find((l) => l.o.mid === 'US')!.start; return l ? l.start : 1e9; };

// ---------------------------------------------------------------- personality
export const STY: Record<string, {sp: number; hop: number; stride: number; tilt: number; ph: number; lean: number}> = {
  IN: {sp: 7, hop: 18, stride: 120, tilt: 2.6, ph: 1.7, lean: 6}, ID: {sp: 10, hop: 26, stride: 95, tilt: 3, ph: 0.9, lean: 11},
  KI: {sp: 8, hop: 22, stride: 110, tilt: 2.4, ph: 2.6, lean: 6}, NZ: {sp: 7, hop: 16, stride: 120, tilt: 1.6, ph: 5.1, lean: 5}, AU: {sp: 7, hop: 36, stride: 190, tilt: 2.5, ph: 4.0, lean: 6},
  JP: {sp: 8, hop: 10, stride: 85, tilt: 0.6, ph: 2.0, lean: 4}, PH: {sp: 9, hop: 30, stride: 110, tilt: 2.8, ph: 3.1, lean: 7}, CN: {sp: 7, hop: 12, stride: 100, tilt: 1, ph: 4.4, lean: 5},
  AE: {sp: 7, hop: 14, stride: 120, tilt: 1.2, ph: 1.3, lean: 4}, ES: {sp: 9, hop: 28, stride: 135, tilt: 3, ph: 2.9, lean: 8}, SC: {sp: 7, hop: 18, stride: 120, tilt: 1.8, ph: 0.4, lean: 5},
  BR: {sp: 10, hop: 34, stride: 160, tilt: 3.5, ph: 1.3, lean: 9}, US: {sp: 9, hop: 30, stride: 150, tilt: 2.2, ph: 0, lean: 10}, CO: {sp: 9, hop: 26, stride: 130, tilt: 2.8, ph: 3.7, lean: 8}, MX: {sp: 9, hop: 30, stride: 140, tilt: 3, ph: 0.7, lean: 8},
};
export const sty = (c: string) => STY[c] || STY.NZ;

export type Actor = {c: string; x: number; y: number; r: number; e: Expr; look?: number; lookY?: number};
export type Ex = {dy?: number; dx?: number; rot?: number; sx?: number; sy?: number; acc?: string[]; still?: boolean; shadow?: boolean; op?: number; lift?: number; gray?: number};
export const Char: React.FC<{a: Actor; f: number; ex?: Ex}> = ({a, f, ex = {}}) => {
  const st = sty(a.c); const A = amp(a.c, f);
  const br = ex.still ? 0 : Math.sin(f * 0.07 + st.ph * 3);
  const talk = A * 0.06;
  const sy = (1 + br * 0.016 + talk) * (ex.sy || 1), sx = (1 - br * 0.011 - talk * 0.5) * (ex.sx || 1);
  const tilt = (ex.still ? 0 : Math.sin(f * 0.019 + st.ph) * st.tilt) + A * 2.2 * Math.sin(f * 0.15 + st.ph) + (ex.rot || 0);
  const lift = ex.lift || 0;
  const y = a.y + a.r * (1 - sy) * 0.95 + (ex.dy || 0) - lift, x = a.x + (ex.dx || 0);
  const air = Math.max(0, lift - Math.min(0, ex.dy || 0));
  const shS = 1 - clamp(air / 320) * 0.55;
  return <div style={{position: 'absolute', left: x - a.r * 2.2, top: y - a.r * 2.2, width: a.r * 4.4, height: a.r * 4.4, opacity: ex.op ?? 1}}>
    {ex.shadow !== false && <div style={{position: 'absolute', left: a.r * 2.2 - a.r * 0.95 * shS, top: a.r * 2.2 + a.r * 0.88 + air - a.r * (1 - sy) * 0.95, width: a.r * 1.9 * shS, height: a.r * 0.3 * shS, borderRadius: '50%', background: 'radial-gradient(rgba(20,10,5,.45), rgba(20,10,5,0) 70%)'}} />}
    <Ball c={a.c} r={a.r} e={a.e} t={f} look={a.look || 0} lookY={a.lookY || 0} blinkSeed={(a.c.charCodeAt(0) + a.c.charCodeAt(1)) % 9} sx={sx} sy={sy} rot={tilt} acc={ex.acc || []} gray={ex.gray} />
  </div>;
};
export const hopCycle = (c: string, dist: number, moving: number, dir = 1, k = 1) => {
  const st = sty(c); const p = ((dist / (st.stride * k)) % 1 + 1) % 1; const m = clamp(moving);
  const land = p < 0.14 ? 1 - p / 0.14 : p > 0.9 ? (p - 0.9) / 0.1 : 0; const air = Math.sin(p * Math.PI);
  return {lift: Math.sin(p * Math.PI) * st.hop * k * m, sy: 1 + (air * 0.08 - land * 0.14) * m, sx: 1 + (-air * 0.05 + land * 0.12) * m, lean: st.lean * dir * m};
};
export const travel = (c: string, f: number, t0: number, x0: number, y0: number, x1: number, y1: number, k = 1) => {
  const D = Math.max(24, Math.hypot(x1 - x0, y1 - y0) / (sty(c).sp * k) * 1.25); const u = clamp((f - t0) / D);
  const e = eIO(u); const dist = Math.hypot(x1 - x0, y1 - y0) * e; const moving = u > 0 && u < 1 ? Math.min(1, Math.sin(u * Math.PI) * 2.2) : 0;
  const h = hopCycle(c, dist, moving, Math.sign(x1 - x0) || 1);
  return {x: lerp(x0, x1, e), y: lerp(y0, y1, e), lift: h.lift, sx: h.sx, sy: h.sy, rot: h.lean, done: u >= 1, u, D};
};
export const jump = (u: number, hgt = 120) => {
  const v = clamp(u); const s = v > 0 && v < 1 ? 0.1 * Math.sin(v * Math.PI) : 0;
  const crouch = u < 0 && u > -0.25 ? Math.sin(((u + 0.25) / 0.25) * Math.PI) * 0.12 : 0;
  const landSq = u >= 1 && u < 1.3 ? Math.sin(((u - 1) / 0.3) * Math.PI) * 0.15 : 0;
  return {dy: -Math.sin(v * Math.PI) * hgt, sx: 1 - s + landSq + crouch, sy: 1 + s - landSq - crouch};
};

// ---------------------------------------------------------------- camera
export type Cam = {x: number; y: number; z: number};
export const camClamp = (c: Cam): Cam => { const hw = W / 2 / c.z, hh = H / 2 / c.z; return {x: clamp(c.x, hw, W - hw), y: clamp(c.y, hh, H - hh), z: c.z}; };
export const camKeys = (f: number, keys0: [number, Cam, number?][]): Cam => {
  const keys = keys0.slice().sort((a, b) => a[0] - b[0]);
  if (f < keys[0][0]) return keys[0][1];
  const val = (i: number, t: number): Cam => { if (i === 0) return keys[0][1]; const [t0, c, d = 120] = keys[i]; const p = val(i - 1, t0); const u = eSine((t - t0) / d); return {x: lerp(p.x, c.x, u), y: lerp(p.y, c.y, u), z: lerp(p.z, c.z, u)}; };
  let i = 0; for (let j = 0; j < keys.length; j++) if (keys[j][0] <= f) i = j;
  return val(i, f);
};
export const toScreen = (c: Cam, x: number, y: number) => ({x: (x - c.x) * c.z + W / 2, y: (y - c.y) * c.z + H / 2});
export const World: React.FC<{cam: Cam; f: number; plate?: string; children?: React.ReactNode; filter?: string; shake?: number}> = ({cam, f, plate, children, filter, shake = 0}) => {
  const sx = shake ? Math.sin(f * 2.3) * shake : 0, sy = shake ? Math.cos(f * 3.1) * shake : 0;
  return <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${W / 2 - cam.x * cam.z + sx}px, ${H / 2 - cam.y * cam.z + sy}px) scale(${cam.z})`}}>
    {plate && <Img src={staticFile(`bg/${plate}.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, filter}} />}
    {children}
  </div>;
};

// ---------------------------------------------------------------- text reveal + bubbles
const CUM = new Map<string, number[]>();
export const voiceProgress = (l: Line, f: number) => {
  let c = CUM.get(l.id);
  if (!c) { c = []; let acc = 0; for (const e of (l.env.length ? l.env : [1])) { acc += 0.15 + e; c.push(acc); } c = c.map((v) => v / acc); CUM.set(l.id, c); }
  const k = f - l.start; if (k <= 0) return 0; const n = c.length; if (k >= n - 1) return 1;
  const i = Math.floor(k); return lerp(c[i], c[Math.min(n - 1, i + 1)], k - i);
};
export const RevealText: React.FC<{text: string; p: number}> = ({text, p}) => {
  const n = text.length; const rv = clamp(p * 1.06 + 0.04) * (n + 5);
  return <>{text.split('').map((ch, i) => { const o = clamp((rv - i) / 5); return <span key={i} style={{opacity: 0.18 + 0.82 * o}}>{ch}</span>; })}</>;
};
export const Bubble: React.FC<{l: Line; f: number; x: number; y: number; scale?: number}> = ({l, f, x, y, scale = 1}) => {
  if (f > l.end + 24 || f < l.start - 2) return null;
  const txt = l.text.toUpperCase(); const k = f - l.start, out = clamp((l.end + 24 - f) / 12);
  const pop = (k < 0 ? 0 : 0.7 + 0.3 * eOut(k / 10)) * (0.9 + 0.1 * out);
  const chars = txt.length; const big = chars < 16;
  const fs = (big ? 48 : chars < 60 ? 36 : 32) * scale, cw = fs * 0.6, lh = fs * 1.16;
  const bw = Math.min((big ? 520 : 680) * scale, Math.max((big ? 200 : 300) * scale, chars * cw / (chars > 34 ? 2 : 1) + 70));
  const nLines = Math.max(1, Math.ceil((chars * cw * 1.05) / (bw - 64))); const bh = nLines * lh + 34;
  const left = clamp(x - bw / 2, 30, W - 30 - bw);
  let top = y - 34 - bh; let flip = false;
  if (top < 190) { top = y + 30; flip = true; if (top + bh > H - 160) top = Math.max(190, H - 160 - bh); }
  const tailX = clamp(x - left, 44, bw - 44);
  return <div style={{position: 'absolute', left, top, width: bw, opacity: out * clamp(k / 4), transform: `scale(${pop})`, transformOrigin: `${tailX}px ${flip ? -20 : bh + 20}px`}}>
    <div style={{background: '#fff', border: `5px solid ${INK}`, borderRadius: 26, padding: '12px 26px 14px', boxShadow: '0 7px 0 rgba(20,12,40,.28)', height: bh, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: fs, lineHeight: `${lh}px`, color: INK, textAlign: 'center', letterSpacing: 0.4}}><RevealText text={txt} p={voiceProgress(l, f)} /></div>
    </div>
    <svg style={{position: 'absolute', left: tailX - 22, top: flip ? -27 : bh - 5, overflow: 'visible', transform: flip ? 'scaleY(-1)' : undefined}} width={44} height={30}>
      <path d="M2,0 L22,26 L42,0" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={5} y={-8} width={34} height={10} fill="#fff" />
    </svg>
  </div>;
};
export const Narration: React.FC<{f: number}> = ({f}) => {
  const l = lineAt(f); if (!l || l.spk !== 'N' || f > l.end + 20) return null;
  const fact = l.o.fact; const k = f - l.start, out = clamp((l.end + 20 - f) / 12);
  const col = fact ? '#2fb344' : '#ff8a00';
  return <div style={{position: 'absolute', left: 0, right: 0, bottom: 28, display: 'flex', justifyContent: 'center', opacity: out * clamp(k / 8), transform: `translateY(${(1 - eOut(k / 14)) * 20}px)`}}>
    <div style={{position: 'relative', width: 1080, minHeight: 64, padding: '16px 34px 14px', borderRadius: 18, background: 'linear-gradient(180deg,#24305e,#161d3c)', border: `4px solid ${INK}`, boxShadow: '0 7px 0 rgba(0,0,0,.32), inset 0 2px 0 rgba(255,255,255,.12)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', left: 22, top: -20, padding: '2px 14px 1px', background: col, border: `3px solid ${INK}`, borderRadius: 8, fontFamily: 'Lilita', fontSize: 21, color: '#fff', letterSpacing: 1.5}}>{fact ? '✔ REAL FACT' : 'NARRATOR'}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 32, lineHeight: 1.22, color: '#fff', textAlign: 'center'}}><RevealText text={l.text} p={voiceProgress(l, f)} /></div>
    </div>
  </div>;
};

// ---------------------------------------------------------------- world map geometry (shared)
const geo: any = feature(WORLD as any, (WORLD as any).objects.countries);
export const mapProj = (w: number, h: number) => geoEquirectangular().rotate([-50, 0]).scale(w / (2 * Math.PI)).translate([w / 2, h / 2 + h * 0.08]);
const PATHS = new Map<string, {id: string; d: string}[]>();
export const mapPaths = (w: number, h: number) => {
  const key = `${w}x${h}`; let p = PATHS.get(key);
  if (!p) { const pr = mapProj(w, h); const g = geoPath(pr); p = geo.features.filter((ft: any) => ft.id !== '010').map((ft: any) => ({id: String(ft.id), d: g(ft) || ''})); PATHS.set(key, p); }
  return p;
};
// midnight line longitude (continuous: >180 = east of the date line) for Jakarta minute m
const MLON: [number, number][] = [[960, 230], [1020, 202.6], [1080, 174.8], [1200, 151.2], [1320, 139.7], [1380, 121], [1440, 106.8], [1530, 77], [1620, 55.3], [1800, -3.7], [1860, -3.2], [2040, -43.2], [2160, -74], [2220, -99.1], [2300, -130]];
export const midLon = (m: number) => { if (m <= MLON[0][0]) return MLON[0][1]; for (let i = 1; i < MLON.length; i++) if (m < MLON[i][0]) { const [a, va] = MLON[i - 1], [b, vb] = MLON[i]; return lerp(va, vb, (m - a) / (b - a)); } return -130; };
export const lonX = (lon: number, w: number) => ((lon - 50 + 180) / 360) * w;
export const CC: Record<string, [number, number]> = {KI: [-157.4, 1.9], NZ: [174.8, -36.8], AU: [151.2, -33.9], JP: [139.7, 35.7], PH: [121, 14.6], CN: [116.4, 39.9], ID: [106.8, -6.2], IN: [72.9, 19.1], AE: [55.3, 25.2], ES: [-3.7, 40.4], SC: [-3.2, 55.95], BR: [-43.2, -22.9], US: [-74, 40.7], CO: [-74.1, 4.7], MX: [-99.1, 19.4]};
export const ISO: Record<string, string> = {IN: '356', ID: '360', NZ: '554', AU: '036', JP: '392', PH: '608', CN: '156', AE: '784', ES: '724', SC: '826', BR: '076', US: '840', CO: '170', MX: '484'};
export const FLAGCOL: Record<string, string> = {IN: '#ff9933', ID: '#e70011', NZ: '#3a5bd9', AU: '#2c4fb3', JP: '#e8e8e8', PH: '#2f6fd6', CN: '#ee1c25', AE: '#00732f', ES: '#f1bf00', SC: '#005eb8', BR: '#009c3b', US: '#b22234', CO: '#fcd116', MX: '#006847'};

// ---------------------------------------------------------------- HUD: world clock (top-right)
const LED: React.FC<{t: string; size: number; col?: string}> = ({t, size, col = '#ff3b3b'}) => <span style={{fontFamily: 'Lilita', fontSize: size, color: col, letterSpacing: size * 0.06, textShadow: `0 0 ${size * 0.22}px ${col}, 0 0 ${size * 0.55}px ${col}88`}}>{t}</span>;
export const WorldClock: React.FC<{f: number; city: string; tz: number; flash?: number}> = ({f, city, tz, flash = -999}) => {
  const m = clockAt(f); const local = m - 7 * 60 + tz * 60;
  const next = MIDS.find(([, v]) => v > m + 0.01);
  const w = 360, mh = 74; const P = mapPaths(w - 24, mh * 2); const mx = lonX(midLon(m), w - 24);
  const blink = Math.floor(f / 30) % 2 === 0; const tt = fmt(local);
  const fl = f - flash >= 0 && f - flash < 40 ? (Math.floor((f - flash) / 6) % 2 ? 0.4 : 1) : 1;
  return <div style={{position: 'absolute', right: 22, top: 20, width: w, borderRadius: 14, background: 'linear-gradient(#191a22,#0c0d12)', border: '4px solid #3a3b48', boxShadow: '0 7px 0 rgba(0,0,0,.4), inset 0 0 20px #000', overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.05) 1px, transparent 1.5px)', backgroundSize: '6px 6px'}} />
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 14px 0'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 15, color: '#ffb547', letterSpacing: 2}}>{city} · LOCAL TIME</div>
      <div style={{fontFamily: 'Lilita', fontSize: 13, color: '#8af', letterSpacing: 1}}>31 DEC → 1 JAN</div>
    </div>
    <div style={{padding: '0 14px', height: 64, display: 'flex', alignItems: 'center', opacity: fl}}><LED t={blink ? tt : tt.replace(':', ' ')} size={58} col={m >= 1440 && tz === 7 ? '#ffd166' : '#ff3b3b'} /></div>
    <svg width={w - 24} height={mh} style={{margin: '0 12px', display: 'block', background: '#0d2440', borderRadius: 6}} viewBox={`0 ${mh * 0.35} ${w - 24} ${mh}`}>
      {P.map((p) => <path key={p.id} d={p.d} fill={p.id === '360' ? '#e70011' : p.id === '356' ? '#ff9933' : '#5b7b5f'} stroke="#0d2440" strokeWidth={0.4} />)}
      <rect x={mx} y={0} width={w} height={mh * 2} fill="#ffd166" opacity={0.18} />
      <line x1={mx} x2={mx} y1={0} y2={mh * 2} stroke="#ffd166" strokeWidth={2.5} />
    </svg>
    <div style={{padding: '5px 14px 8px', display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'Lilita', fontSize: 17, color: '#e8ecff', letterSpacing: 1}}>
      {next ? <><span style={{color: '#9aa3c7'}}>NEXT 00:00 ▸</span><FlagDot c={next[0]} s={22} /><span>{NAME[next[0]]}</span></> : <span>WORLD IN 2027 ✔</span>}
    </div>
  </div>;
};
// guests chalkboard (top-left)
export const Guests: React.FC<{f: number; n: string; sub: string; flash?: number}> = ({f, n, sub, flash = -999}) => {
  const k = f - flash; const sc = k >= 0 && k < 16 ? 1 + 0.25 * Math.sin((k / 16) * Math.PI) : 1;
  return <div style={{position: 'absolute', left: 16, top: 46, width: 220, height: 118, borderRadius: 6, background: 'linear-gradient(135deg,#4b7b58,#3a6649)', border: '6px solid #a9875a', boxShadow: '0 6px 0 rgba(0,0,0,.35)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 4, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 600, fontSize: 16, color: '#eef5ea', letterSpacing: 2}}>PARTY GUESTS</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: n.length > 3 ? 38 : 56, lineHeight: '68px', color: '#f4f8f0', transform: `scale(${sc})`}}>{n}</div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 4, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 600, fontSize: 14, color: '#e8f0e4', letterSpacing: 1}}>{sub}</div>
  </div>;
};
export const StoryTag: React.FC = () => <div style={{position: 'absolute', left: 16, top: 12, padding: '2px 10px', background: '#fff', border: `2px solid ${INK}`, borderRadius: 4, fontFamily: 'Lilita', fontSize: 15, color: INK, letterSpacing: 1}}>MADE-UP STORY · REAL FACTS</div>;
// midnight tracker (bottom-right notepad)
export const Tracker: React.FC<{f: number}> = ({f}) => {
  const rows = MIDS;
  return <div style={{position: 'absolute', right: 16, bottom: 18, width: 236, padding: '24px 12px 8px', background: '#fffdf3', border: '3px solid #c9a96a', borderRadius: 4, boxShadow: '0 6px 0 rgba(0,0,0,.3)', transform: 'rotate(1.2deg)'}}>
    <div style={{position: 'absolute', left: 10, top: -14, padding: '1px 10px', background: '#e9c46a', border: `2px solid ${INK}`, borderRadius: 4, fontFamily: 'Lilita', fontSize: 14, color: INK}}>MIDNIGHT TRACKER</div>
    {rows.map(([c]) => {
      const t = midStamp(c); const done = f >= t; const k = f - t; const sc = done && k < 12 ? 2 - eOut(k / 12) : 1;
      const now = !done && rows.find(([cc]) => f < midStamp(cc))?.[0] === c;
      return <div key={c} style={{display: 'flex', alignItems: 'center', gap: 7, height: 20, borderBottom: '1px solid #9cc3e4'}}>
        <FlagDot c={c} s={15} />
        <div style={{flex: 1, fontFamily: 'Fredoka', fontWeight: 600, fontSize: 13.5, color: now ? '#c1121f' : done ? '#3a3550' : '#8a86a0'}}>{NAME[c]}</div>
        {done && <div style={{fontFamily: 'Lilita', fontSize: 15, color: '#1e9e3e', transform: `scale(${sc}) rotate(-6deg)`}}>✔ 00:00</div>}
      </div>;
    })}
  </div>;
};
// phone notification toast
export const Toast: React.FC<{f: number; t0: number; c: string; txt: string; i: number}> = ({f, t0, c, txt, i}) => {
  const k = f - t0; if (k < 0) return null; const u = eOut(k / 14);
  return <div style={{position: 'absolute', right: 30, top: 230 + i * 96, width: 470, transform: `translateX(${(1 - u) * 560}px)`, display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', background: 'rgba(255,255,255,.97)', border: `4px solid ${INK}`, borderRadius: 22, boxShadow: '0 6px 0 rgba(0,0,0,.3)'}}>
    <FlagDot c={c} s={54} />
    <div style={{flex: 1}}><div style={{fontFamily: 'Lilita', fontSize: 20, color: '#7a7590', letterSpacing: 1}}>{NAME[c]} · now</div><div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 25, color: INK}}>{txt}</div></div>
    <div style={{padding: '4px 10px', border: '3px solid #e01e37', color: '#e01e37', borderRadius: 6, fontFamily: 'Lilita', fontSize: 18, transform: `rotate(-8deg) scale(${k > 18 ? 1 : 0})`}}>CAN'T COME</div>
  </div>;
};

// ---------------------------------------------------------------- FX
export const Burst: React.FC<{x: number; y: number; k: number; text: string; col?: string; size?: number; rot?: number; life?: number}> = ({x, y, k, text, col = '#ffd166', size = 90, rot = -8, life = 55}) => {
  if (k < 0 || k > life) return null; const s = back(k / 12) * clamp((life - k) / 10);
  const pts = Array.from({length: 24}, (_, i) => { const a = (i / 24) * Math.PI * 2, rr = (i % 2 ? 0.72 : 1) * size * (1.2 + text.length * 0.16); return `${Math.cos(a) * rr * 1.25},${Math.sin(a) * rr * 0.75}`; }).join(' ');
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`}}>
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><polygon points={pts} fill="#fff" stroke={INK} strokeWidth={5} /></svg>
    <div style={{position: 'relative', transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', fontFamily: 'Lilita', fontSize: size, color: col, WebkitTextStroke: `${size * 0.06}px ${INK}`, textShadow: `0 ${size * 0.07}px 0 ${INK}`}}>{text}</div>
  </div>;
};
export const Stamp: React.FC<{x: number; y: number; k: number; text: string; col?: string; size?: number}> = ({x, y, k, text, col = '#e01e37', size = 46}) => {
  if (k < 0) return null; const s = k < 10 ? 2.4 - 1.4 * eOut(k / 10) : 1;
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-12deg) scale(${s})`, opacity: clamp(k / 3), padding: '4px 16px', border: `6px solid ${col}`, borderRadius: 8, fontFamily: 'Lilita', fontSize: size, color: col, whiteSpace: 'nowrap', background: 'rgba(255,255,255,.88)'}}>{text}</div>;
};
export const Confetti: React.FC<{k: number; n?: number; speed?: number}> = ({k, n = 70, speed = 1}) => {
  if (k < 0) return null; const cols = ['#ff4d6d', '#ffd166', '#06d6a0', '#118ab2', '#ff8a00', '#ffffff'];
  return <svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>{Array.from({length: n}, (_, i) => {
    const kk = k * speed; const x = hash(i) * W + Math.sin(kk * 0.05 + i) * 40; const y = -40 + ((kk * (3 + hash(i + 7) * 4) + hash(i + 3) * 300) % (H + 80));
    return <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={cols[i % cols.length]} transform={`rotate(${kk * (4 + hash(i) * 8) + i * 30} ${x + 6} ${y + 10})`} />;
  })}</svg>;
};
// animated fireworks layer: t = local time in (possibly slowed) frames
export const Fireworks: React.FC<{t: number; n?: number; area?: [number, number, number, number]; seed?: number; op?: number; big?: number}> = ({t, n = 6, area = [120, 80, 1800, 420], seed = 0, op = 1, big = 1}) => {
  if (t < 0) return null;
  const cols = ['#ff4d6d', '#ffd166', '#06d6a0', '#4fc3ff', '#c77dff', '#ff8a00', '#ffffff'];
  return <svg style={{position: 'absolute', left: 0, top: 0, opacity: op}} width={W} height={H}>{Array.from({length: n}, (_, i) => {
    const per = 80 + ((i * 17) % 40); const cyc = Math.floor((t + i * 29) / per); const kk = (t + i * 29) % per;
    const rnd = (j: number) => hash(seed * 997 + i * 131 + cyc * 7 + j);
    const cx = area[0] + rnd(1) * (area[2] - area[0]), cy = area[1] + rnd(2) * (area[3] - area[1]); const col = cols[Math.floor(rnd(3) * cols.length)];
    const rise = 22; const R = (110 + rnd(4) * 90) * big;
    if (kk < rise) { const u = kk / rise; return <circle key={i} cx={cx} cy={lerp(H * 0.9, cy, eOut(u))} r={4} fill="#fff7d6" opacity={0.9} />; }
    const u = (kk - rise) / (per - rise); const d = eOut(u) * R;
    return <g key={i} opacity={(1 - u) * 0.95}>
      <circle cx={cx} cy={cy} r={d * 0.35} fill={col} opacity={0.12 * (1 - u)} />
      {Array.from({length: 18}, (_, j) => { const a = (j / 18) * Math.PI * 2; const x2 = cx + Math.cos(a) * d, y2 = cy + Math.sin(a) * d + u * u * 50; return <g key={j}><line x1={cx + Math.cos(a) * d * 0.55} y1={cy + Math.sin(a) * d * 0.55 + u * u * 30} x2={x2} y2={y2} stroke={col} strokeWidth={3.5} strokeLinecap="round" /><circle cx={x2} cy={y2} r={4.5} fill="#fff" /></g>; })}
    </g>;
  })}</svg>;
};
export {Ball, FlagDot, INK};
export type {Expr};
