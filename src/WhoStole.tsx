// Who Stole the Internet? — 195 suspects, real-fact clues, map elimination waves, case-file UI, countryball reactions
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame, delayRender, continueRender, staticFile} from 'remotion';
import {KOF, FlagCanvas} from './HexWorld';
import {flagK, drawCover} from './flagfit';
import DJ from './hw/whostole.json';
import WJ from './world.json';

const fh = delayRender('ws-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Lilita', `url(${staticFile('lilita-ext.woff2')})`, {unicodeRange: 'U+0100-024F'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

const D: any = DJ;
const FPS = 60, W = 1920, H = 1080, SP = 950;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eOut = (u: number) => 1 - Math.pow(1 - u, 3);
const back = (u: number) => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
const F = {fontFamily: 'Lilita', letterSpacing: 0.5} as const;
const FR = {fontFamily: 'Fredoka', fontWeight: 700} as const;
const stroke = (c = '#000', w = 8) => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'} as any);

// ---------- projection (Natural Earth, same as world.json) ----------
const ne = (lon: number, lat: number): [number, number] => {
  const l = (lon * Math.PI) / 180, p = (lat * Math.PI) / 180, p2 = p * p, p4 = p2 * p2;
  const x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
  const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
  return [960 + 347.87 * x, 617.27 - 347.87 * y];
};

// ---------- data ----------
const PLAYERS: any = (WJ as any).players;
const PIECES: any[] = (WJ as any).pieces.map((p: any) => ({code: p.code, d: p.d, b: p.bbox, c: p.c, path: null as Path2D | null, k: KOF[p.code], sus: !!PLAYERS[p.code]}));
const pathOf = (p: any) => { if (!p.path) p.path = new Path2D(p.d); return p.path as Path2D; };
const HOME: Record<string, number[]> = {}; Object.keys(PLAYERS).forEach((c) => { HOME[c] = PLAYERS[c].home; }); HOME['SG'] = D.sg;
const NAMEOF = (c: string) => (PLAYERS[c] ? PLAYERS[c].name : c).toUpperCase();
const ELIM: Record<string, number> = {};
for (const w of D.waves) for (const c of w.codes) { const h = HOME[c]; ELIM[c] = w.t + Math.hypot(h[0] - w.ox, h[1] - w.oy) / SP; }
const ELT = Object.values(ELIM).sort((a, b) => a - b);
const aliveAt = (t: number) => { let n = 0; for (const e of ELT) if (e <= t) n++; return 195 - n; };
const lastDrop = (t: number) => { let l = -9; for (const e of ELT) if (e <= t) l = e; return l; };

// ---------- cables (illustrative) ----------
const ROUTES: number[][][] = [
  [[-74, 40], [-50, 43], [-20, 50], [-5, 50]], [[-80, 26], [-40, 25], [-10, 37], [-9, 38.7]], [[-38, -4], [-25, 10], [-12, 32], [-9, 38]],
  [[-43, -23], [-10, -30], [18, -34]], [[-9, 38], [-18, 25], [-17, 14], [-4, 5], [3, 6], [9, 3], [12, -5], [13, -9], [18, -34]],
  [[18, -34], [33, -30], [41, -12], [40, -4], [45, 10], [52, 13]], [[-9, 38], [3, 37], [15, 35], [30, 32], [32.5, 30], [34, 26], [39, 18], [43, 12.5], [53, 13], [60, 22], [70, 18], [77, 8], [88, 5], [96, 5.5], [100, 3.5], [103.8, 1.3]],
  [[56, 25], [52, 26], [50.5, 26]], [[58, 23], [56, 25]], [[80, 13], [90, 10], [98, 6], [103.5, 1.3]], [[103.8, 1.3], [106, 8], [109, 12], [114, 18], [114.2, 22]], [[114, 22], [122, 26], [130, 31], [140, 35]],
  [[140, 35], [160, 41], [179, 43]], [[-179, 43], [-150, 45], [-124, 40]], [[103.8, 1.3], [110, -6], [114, -9], [116, -20], [115.8, -32]], [[151, -34], [175, -30], [179, -25]], [[-179, -25], [-150, -5], [-125, 34]],
  [[103.8, 1.3], [107, -1], [112, -7], [118, -9]], [[103.8, 1.3], [113, 4], [118, 8], [121, 14]], [[-5, 50], [4, 52], [8, 57]], [[-80, 26], [-70, 20], [-62, 10], [-45, 0], [-38, -4]], [[-124, 47], [-120, 35], [-117, 32]],
];
const ROUTEPTS = ROUTES.map((r) => r.map(([lo, la]) => ne(lo, la)));
const strokeRoute = (ctx: CanvasRenderingContext2D, pts: number[][]) => {
  let started = false;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    if (!started || (i > 0 && Math.abs(x - pts[i - 1][0]) > 900)) { ctx.moveTo(x, y); started = true; continue; }
    const [px, py] = pts[i - 1]; const mx = (px + x) / 2, my = (py + y) / 2;
    ctx.quadraticCurveTo(px, py, mx, my);
    if (i === pts.length - 1) ctx.lineTo(x, y);
  }
  ctx.stroke();
};
const FAN: number[][] = [[72.8, 19], [80.2, 13], [79.8, 6.9], [39, 21.5], [5.4, 43.3], [56.3, 25.1], [115.8, -32], [151.2, -33.8], [106.8, -6.2], [121, 14.6], [114.2, 22.3], [139.7, 35.6], [129, 35.1], [121.5, 25], [105.8, 21], [100.5, 13.7], [101.7, 3.1], [114.9, 4.9], [144.8, 13.4], [-118, 34], [18.4, -33.9], [39.7, -4], [43.1, 11.6], [67, 24.9], [58.4, 23.6], [32.5, 30], [-9, 38.7], [-5, 50]];

// ---------- camera ----------
const camAt = (t: number) => {
  const M: any[] = D.moves; if (!M.length) return {cx: 960, cy: 540, s: 1};
  let m: any = null; for (const x of M) { if (t >= x.a) m = x; else break; }
  if (!m) return {cx: M[0].from[0], cy: M[0].from[1], s: M[0].from[2]};
  if (t >= m.b) return {cx: m.to[0], cy: m.to[1], s: m.to[2]};
  const u = ease(clamp((t - m.a) / (m.b - m.a)));
  const dip = m.mid ? 0.42 * Math.sin(Math.PI * u) : 0;
  const s = Math.exp(lerp(Math.log(m.from[2]), Math.log(m.to[2]), u) - dip);
  const pu = m.mid ? ease(clamp(((t - m.a) / (m.b - m.a) - 0.12) / 0.76)) : u;
  return {cx: lerp(m.from[0], m.to[0], pu), cy: lerp(m.from[1], m.to[1], pu), s};
};
const anchorOf = (s: number) => ({ax: 960 - 150 * clamp((s - 1.15) / 0.9), ay: 540});

// ---------- world drawing ----------
type Cam = {cx: number; cy: number; s: number; ax: number; ay: number};
const drawWorld = (ctx: CanvasRenderingContext2D, t: number, cam: Cam, full: boolean, force = '') => {
  const s = cam.s; const ox = cam.ax - cam.cx * s, oy = cam.ay - cam.cy * s;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (full) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#12467c'); g.addColorStop(1, '#0a2c57'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  ctx.setTransform(s, 0, 0, s, ox, oy);
  const vx0 = -ox / s, vy0 = -oy / s, vx1 = (W - ox) / s, vy1 = (H - oy) / s;
  // graticule
  ctx.lineWidth = 1 / s; ctx.strokeStyle = 'rgba(140,200,255,0.07)';
  for (let lo = -180; lo <= 180; lo += 30) { ctx.beginPath(); for (let la = -85; la <= 85; la += 5) { const [x, y] = ne(lo, la); if (la === -85) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  for (let la = -60; la <= 80; la += 30) { ctx.beginPath(); for (let lo = -180; lo <= 180; lo += 5) { const [x, y] = ne(lo, la); if (lo === -180) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  // undersea cables
  const l1 = D.lines.s1[0]; const ca = t < l1 ? 0 : t < D.rev.t0 ? lerp(0.35, 0.9, Math.exp(-(t - l1) / 12)) * clamp((t - l1) / 1.2) : 1;
  if (ca > 0.01) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.save(); ctx.shadowColor = '#37d6ff'; ctx.shadowBlur = 10;
    ctx.lineWidth = 3.2 / Math.sqrt(s); ctx.strokeStyle = `rgba(60,210,255,${0.55 * ca})`;
    for (const r of ROUTEPTS) strokeRoute(ctx, r);
    ctx.restore();
    ctx.lineWidth = 3.6 / Math.sqrt(s); ctx.strokeStyle = `rgba(230,250,255,${0.9 * ca})`; ctx.setLineDash([14 / Math.sqrt(s), 150 / Math.sqrt(s)]);
    ROUTEPTS.forEach((r, i) => { ctx.lineDashOffset = -(t * 120 + i * 37) / Math.sqrt(s); strokeRoute(ctx, r); });
    ctx.setLineDash([]);
  }
  // countries
  const pulseF = t > D.lines.c5e[0] - 0.3;
  for (const p of PIECES) {
    const b = p.b; const bw = b[2] - b[0], bh = b[3] - b[1];
    if (b[2] < vx0 || b[0] > vx1 || b[3] < vy0 || b[1] > vy1) continue;
    const tE = p.sus ? (ELIM[p.code] ?? 1e9) : 1e9; const pr = p.code === force ? 0 : clamp((t - tE) / 0.7);
    const P = pathOf(p);
    if (!p.sus) { ctx.fillStyle = '#244066'; ctx.fill(P); ctx.lineWidth = 0.6 / s; ctx.strokeStyle = '#122642'; ctx.stroke(P); continue; }
    ctx.save(); ctx.clip(P);
    ctx.fillStyle = '#1c2b46'; ctx.fillRect(b[0], b[1], bw, bh);
    if (pr < 1) { ctx.globalAlpha = 1 - pr; const fl = p.k >= 0 ? flagK(p.k) : null; if (fl) drawCover(ctx, fl, b[0], b[1], bw, bh); ctx.globalAlpha = 1; }
    if (p.code !== force && t >= tE && t < tE + 0.28) { ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - (t - tE) / 0.28)})`; ctx.fillRect(b[0], b[1], bw, bh); }
    ctx.restore();
    ctx.lineWidth = 0.7 / s; ctx.strokeStyle = pr > 0.5 ? '#33496d' : '#06101f'; ctx.stroke(P);
    if (Math.max(bw, bh) < 4.5) {  // microstate badge
      const rr = 4.2 / Math.pow(s, 0.45); const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#1c2b46'; ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
      if (pr < 1) { ctx.globalAlpha = 1 - pr; const fl = p.k >= 0 ? flagK(p.k) : null; if (fl) drawCover(ctx, fl, cx - rr, cy - rr, rr * 2, rr * 2); ctx.globalAlpha = 1; }
      ctx.restore(); ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.lineWidth = 1.1 / Math.pow(s, 0.8); ctx.strokeStyle = pr > 0.5 ? '#4a6591' : '#fff'; ctx.stroke();
    }
    if (pulseF && pr === 0 && ['BH', 'SG', 'TW'].includes(p.code)) {
      const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; const k = (t * 1.4) % 1;
      ctx.beginPath(); ctx.arc(cx, cy, (Math.max(bw, bh) / 2 + 7 + 14 * k) / Math.pow(s, 0.5), 0, Math.PI * 2); ctx.lineWidth = 3 / Math.pow(s, 0.8); ctx.strokeStyle = `rgba(255,210,63,${1 - k})`; ctx.stroke();
    }
  }
  // elimination shockwaves
  for (const w of D.waves) {
    const u = t - w.t; if (u < 0 || u > 2.6) continue; const r = u * SP; const a = 1 - u / 2.6;
    ctx.save(); ctx.shadowColor = '#ff4d4d'; ctx.shadowBlur = 24;
    ctx.beginPath(); ctx.arc(w.ox, w.oy, r, 0, Math.PI * 2); ctx.lineWidth = (16 * a + 3) / s; ctx.strokeStyle = `rgba(255,90,80,${0.85 * a})`; ctx.stroke();
    ctx.beginPath(); ctx.arc(w.ox, w.oy, Math.max(0, r - 26), 0, Math.PI * 2); ctx.lineWidth = 4 / s; ctx.strokeStyle = `rgba(255,255,255,${0.7 * a})`; ctx.stroke();
    ctx.restore();
  }
  // planted clue (cable fault)
  const pl = D.plant; const showBig = t >= pl.t0 && t < pl.hold; const tiny = t >= pl.hold && t < D.rev.t0; const rv = t >= D.rev.t0 && t < D.rev.restore;
  if (showBig || tiny || rv) {
    const k = (t * 1.1) % 1; const R = showBig ? 16 : rv ? 22 : 5;
    ctx.save(); ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(pl.x, pl.y, R / Math.pow(s, 0.55), 0, Math.PI * 2); ctx.fillStyle = (Math.floor(t * 3) % 2 === 0 || tiny) ? '#ff2a2a' : '#7a1010'; ctx.fill();
    if (!tiny) { ctx.beginPath(); ctx.arc(pl.x, pl.y, (R + 40 * k) / Math.pow(s, 0.55), 0, Math.PI * 2); ctx.lineWidth = 3 / Math.pow(s, 0.8); ctx.strokeStyle = `rgba(255,60,60,${1 - k})`; ctx.stroke(); }
    ctx.restore();
  }
  // singapore hub fan (reveal)
  if (t >= D.rev.t0 + 1.6 && t < D.rev.restore + 1.5) {
    const sg = D.sg; ctx.save(); ctx.lineCap = 'round'; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 12;
    FAN.forEach((e, i) => {
      const u = clamp((t - (D.rev.t0 + 1.6 + i * 0.07)) / 1.1); if (u <= 0) return; const [ex, ey] = ne(e[0], e[1]);
      const mx = (sg[0] + ex) / 2, my = (sg[1] + ey) / 2 - Math.hypot(ex - sg[0], ey - sg[1]) * 0.28;
      const px = (1 - u) * (1 - u) * sg[0] + 2 * (1 - u) * u * mx + u * u * ex, py = (1 - u) * (1 - u) * sg[1] + 2 * (1 - u) * u * my + u * u * ey;
      ctx.beginPath(); ctx.moveTo(sg[0], sg[1]); const cx1 = lerp(sg[0], mx, u), cy1 = lerp(sg[1], my, u); ctx.quadraticCurveTo(cx1, cy1, px, py);
      ctx.lineWidth = 2.6 / Math.pow(s, 0.7); ctx.strokeStyle = 'rgba(255,214,70,0.9)'; ctx.stroke();
    });
    ctx.restore();
  }
};
const MapCanvas: React.FC<{t: number}> = ({t}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return; const ctx = c.getContext('2d')!;
    const k = camAt(t); const {ax, ay} = anchorOf(k.s); const cam = {...k, ax, ay};
    drawWorld(ctx, t, cam, true);
    for (const L of D.lens) {
      const u = t - L.t0; if (u < 0 || u > L.t1 - L.t0 + 0.3) continue;
      const g = back(clamp(u / 0.35)) * (1 - clamp((t - L.t1 + 0.3) / 0.3)); if (g <= 0.02) continue;
      const sx = ax + (L.x - k.cx) * k.s, sy = ay + (L.y - k.cy) * k.s; const R = L.r * g;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.arc(sx, sy, R, 0, Math.PI * 2); ctx.clip();
      let fc = ''; let bd = 8; for (const c of Object.keys(HOME)) { const d = Math.hypot(HOME[c][0] - L.x, HOME[c][1] - L.y); if (d < bd) { bd = d; fc = c; } }
      drawWorld(ctx, t, {cx: L.x, cy: L.y, s: k.s * L.z, ax: sx, ay: sy}, false, fc);
      ctx.setTransform(1, 0, 0, 1, 0, 0); const gg = ctx.createRadialGradient(sx - R * 0.35, sy - R * 0.4, R * 0.1, sx, sy, R); gg.addColorStop(0, 'rgba(255,255,255,0.28)'); gg.addColorStop(0.5, 'rgba(255,255,255,0)'); gg.addColorStop(1, 'rgba(0,0,0,0.25)'); ctx.fillStyle = gg; ctx.fillRect(sx - R, sy - R, R * 2, R * 2);
      ctx.restore();
      const col = L.col === 'r' ? '#ff5a4d' : L.col === 'g' ? '#5be37d' : '#ffd23f';
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const hx = sx + R * 0.7071, hy = sy + R * 0.7071;
      ctx.lineCap = 'round'; ctx.strokeStyle = '#111'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + R * 0.62, hy + R * 0.62); ctx.stroke();
      ctx.strokeStyle = '#8a5a1c'; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + R * 0.62, hy + R * 0.62); ctx.stroke();
      ctx.beginPath(); ctx.arc(sx, sy, R, 0, Math.PI * 2); ctx.lineWidth = 20; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
    }
  });
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};

// ---------- hook (screens going dark, wi-fi icon shattering) ----------
const wifiPath = (ctx: CanvasRenderingContext2D, cx: number, cy: number, sc: number) => {
  ctx.lineCap = 'round'; ctx.lineWidth = 38 * sc;
  for (const r of [105, 190, 275]) { ctx.beginPath(); ctx.arc(cx, cy + 90 * sc, r * sc, -Math.PI * 0.82, -Math.PI * 0.18); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(cx, cy + 90 * sc, 21 * sc, 0, Math.PI * 2); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
};
const SHARDS = (() => { const out: any[] = []; const nx = 9, ny = 7; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x0 = -340 + (680 / nx) * i, x1 = x0 + 680 / nx, y0 = -300 + (560 / ny) * j, y1 = y0 + 560 / ny; const jx = (a: number) => a + (hash(i * 13 + j * 7 + Math.round(a)) - 0.5) * 36; out.push({tri: [[jx(x0), jx(y0)], [jx(x1), jx(y0)], [jx(x0), jx(y1)]], id: out.length}); out.push({tri: [[jx(x1), jx(y0)], [jx(x1), jx(y1)], [jx(x0), jx(y1)]], id: out.length}); } return out; })();
export const drawWifi = (ctx: CanvasRenderingContext2D, cx: number, cy: number, sc: number, u: number, col = '#2fd0ff', cracks = 0) => {
  ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 40 * sc; ctx.strokeStyle = col;
  if (u <= 0) { wifiPath(ctx, cx, cy, sc); }
  else for (const sh of SHARDS) {
    const hh = hash(sh.id + 5), h2 = hash(sh.id * 3 + 1), h3 = hash(sh.id * 7 + 2); const ang = (hh - 0.5) * Math.PI * 2; const sp = (260 + 900 * h2) * sc; const e = eOut(clamp(u));
    ctx.save(); ctx.translate(cx + Math.cos(ang) * sp * e, cy + Math.sin(ang) * sp * e * 0.7 + 420 * sc * u * u * (0.4 + h3)); ctx.rotate((h3 - 0.5) * 9 * e); ctx.globalAlpha = 1 - clamp((u - 0.55) / 0.45);
    ctx.beginPath(); ctx.moveTo(sh.tri[0][0] * sc, sh.tri[0][1] * sc); ctx.lineTo(sh.tri[1][0] * sc, sh.tri[1][1] * sc); ctx.lineTo(sh.tri[2][0] * sc, sh.tri[2][1] * sc); ctx.closePath(); ctx.clip();
    ctx.translate(-cx, -cy); wifiPath(ctx, cx, cy, sc); ctx.restore();
  }
  if (cracks > 0 && u <= 0) { ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5 * sc; for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.3; let x = cx, y = cy + 90 * sc; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 1; k <= 5; k++) { if (k / 5 > cracks) break; const rr = k * 60 * sc * (0.8 + hash(i * 9 + k) * 0.5); x = cx + Math.cos(a + (hash(i + k * 3) - 0.5) * 0.5) * rr; y = cy + 90 * sc + Math.sin(a + (hash(i + k * 5) - 0.5) * 0.5) * rr; ctx.lineTo(x, y); } ctx.stroke(); } }
  ctx.restore();
};
const SCR = (() => { const a: any[] = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) a.push({x: 110 + c * 300 + (r % 2) * 40, y: 120 + r * 330, w: 250, h: 200, dk: 0.25 + hash(r * 6 + c + 3) * 1.15, ph: hash(r * 11 + c)}); return a; })();
const HookCanvas: React.FC<{t: number}> = ({t}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return; const ctx = c.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    const sh = D.h.shatter; const bg = 1 - clamp((t - sh - 0.15) / 0.9);
    if (bg > 0) {
      ctx.globalAlpha = bg; const g = ctx.createRadialGradient(960, 540, 100, 960, 540, 1200); g.addColorStop(0, '#0f2542'); g.addColorStop(1, '#03060d'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const shake = t > sh && t < sh + 0.35 ? (1 - (t - sh) / 0.35) * 14 : 0; ctx.translate((hash(Math.floor(t * 60)) - 0.5) * shake, (hash(Math.floor(t * 60) + 9) - 0.5) * shake);
      for (const s of SCR) {
        const on = t < s.dk; const fl = t >= s.dk && t < s.dk + 0.14;
        ctx.save(); ctx.fillStyle = '#0b1220'; ctx.strokeStyle = on ? '#2fd0ff' : '#1d2a3f'; ctx.lineWidth = 6; ctx.beginPath(); (ctx as any).roundRect(s.x, s.y, s.w, s.h, 16); ctx.fill(); ctx.stroke(); ctx.clip();
        if (on) { const gg = ctx.createLinearGradient(s.x, s.y, s.x, s.y + s.h); gg.addColorStop(0, '#1b6fd0'); gg.addColorStop(1, '#0f3f86'); ctx.fillStyle = gg; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.strokeStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 8; wifiPath(ctx, s.x + s.w / 2, s.y + s.h * 0.42, 0.17); ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(s.x + 24, s.y + s.h - 40, (s.w - 48) * (0.4 + 0.6 * ((t * 0.9 + s.ph) % 1)), 10); }
        else if (fl) { for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(255,255,255,${hash(i + Math.floor(t * 60) * 3 + s.ph * 99) * 0.9})`; ctx.fillRect(s.x, s.y + i * (s.h / 14), s.w, s.h / 14); } }
        else { ctx.fillStyle = '#05080f'; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.font = '700 22px Fredoka'; ctx.fillStyle = `rgba(255,70,70,${0.5 + 0.5 * Math.sin(t * 8 + s.ph * 6)})`; ctx.textAlign = 'center'; ctx.fillText('NO SIGNAL', s.x + s.w / 2, s.y + s.h / 2 + 8); }
        ctx.restore();
      }
      if (t > 0.9) { const u = clamp((t - 0.9) / 0.4); const sc = (0.6 + 0.4 * back(u)) * 1.15; const dark = ctx.createRadialGradient(960, 520, 50, 960, 520, 520); dark.addColorStop(0, 'rgba(3,6,13,0.78)'); dark.addColorStop(1, 'rgba(3,6,13,0)'); ctx.fillStyle = dark; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = bg * u; drawWifi(ctx, 960, 500, sc, clamp((t - sh) / 1.3), '#2fd0ff', clamp((t - (sh - 0.5)) / 0.5)); }
      if (t > sh && t < sh + 0.12) { ctx.globalAlpha = 1 - (t - sh) / 0.12; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
    }
  });
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};
const HookText: React.FC<{t: number}> = ({t}) => {
  const a = D.h.slam; if (t < a || t > D.hookEnd + 0.9) return null;
  const u = clamp((t - a) / 0.22); const sc = 2.6 - 1.6 * eOut(u); const sh = t < a + 0.3 ? (hash(Math.floor(t * 90)) - 0.5) * 16 * (1 - (t - a) / 0.3) : 0;
  const k = clamp((t - (D.hookEnd - 0.2)) / 0.8); const e = ease(k);
  return (<AbsoluteFill style={{opacity: u > 0 ? 1 : 0}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', transform: `translate(${lerp(0, -690, e) + sh}px, ${lerp(0, -20, e)}px) scale(${sc * lerp(1, 0.35, e)})`, transformOrigin: '50% 40%'}}>
      <div style={{...F, fontSize: 470, lineHeight: 0.9, color: '#ff3b30', ...stroke('#fff', 22), filter: 'drop-shadow(0 12px 0 #000)'}}>195</div>
      <div style={{...F, fontSize: 190, lineHeight: 0.9, color: '#ffd23f', ...stroke('#000', 18), letterSpacing: 6, marginTop: 6}}>SUSPECTS</div>
    </div></AbsoluteFill>);
};

// ---------- countryball ----------
const Face: React.FC<{ex: string; open: number; look: number; t: number; seed: number}> = ({ex, open, look, t, seed}) => {
  const blink = ((t + seed) % 3.7) < 0.1; const E = (x: number, ry: number, pr: number, lk = look) => (<g>
    <ellipse cx={x} cy={44} rx={11.5} ry={blink ? 1.5 : ry} fill="#fff" stroke="#111" strokeWidth={2.6} />{!blink && <circle cx={x + lk * 3.5} cy={45 + (ex === 'smug' ? 3 : 0)} r={pr} fill="#111" />}</g>);
  const arc = (x: number, up: boolean) => <path d={up ? `M${x - 10},48 Q${x},34 ${x + 10},48` : `M${x - 10},42 Q${x},54 ${x + 10},42`} fill="none" stroke="#111" strokeWidth={4} strokeLinecap="round" />;
  const brow = (x: number, dy: number, rot: number) => <line x1={x - 10} y1={28 + dy} x2={x + 10} y2={28 + dy} stroke="#111" strokeWidth={4.5} strokeLinecap="round" transform={`rotate(${rot} ${x} ${28 + dy})`} />;
  let eyes: React.ReactNode, mouth: React.ReactNode = null, extra: React.ReactNode = null; const m = open;
  switch (ex) {
    case 'happy': eyes = <>{arc(35, true)}{arc(65, true)}</>; mouth = <path d={`M40,64 Q50,${74 + m * 8} 60,64`} fill="none" stroke="#111" strokeWidth={3.6} strokeLinecap="round" />; break;
    case 'laugh': eyes = <>{arc(35, true)}{arc(65, true)}</>; mouth = <path d="M36,62 Q50,86 64,62 Z" fill="#6b1620" stroke="#111" strokeWidth={3.4} strokeLinejoin="round" />; break;
    case 'scared': eyes = <>{E(35, 14, 2.6)}{E(65, 14, 2.6)}{brow(33, -2, -18)}{brow(67, -2, 18)}</>; mouth = <path d="M38,68 Q43,62 47,68 T56,68 T62,68" fill="none" stroke="#111" strokeWidth={3.4} strokeLinecap="round" />; extra = <path d={`M80,${22 + ((t * 40) % 20)} q4,8 0,12 q-4,-4 0,-12z`} fill="#7fd3ff" stroke="#111" strokeWidth={1.6} />; break;
    case 'shock': eyes = <>{E(35, 16, 2.2)}{E(65, 16, 2.2)}</>; mouth = <ellipse cx={50} cy={70} rx={7 + m * 2} ry={9 + m * 3} fill="#4a0d14" stroke="#111" strokeWidth={3} />; break;
    case 'sad': eyes = <>{E(35, 11, 4.2)}{E(65, 11, 4.2)}{brow(33, 0, 16)}{brow(67, 0, -16)}</>; mouth = <path d="M38,70 Q50,60 62,70" fill="none" stroke="#111" strokeWidth={3.6} strokeLinecap="round" />; break;
    case 'cry': eyes = <>{E(35, 11, 4.2)}{E(65, 11, 4.2)}{brow(33, 0, 16)}{brow(67, 0, -16)}</>; mouth = <path d="M36,74 Q50,56 64,74 Z" fill="#4a0d14" stroke="#111" strokeWidth={3.2} strokeLinejoin="round" />; extra = <>{[0, 1].map((i) => <rect key={i} x={i ? 62 : 30} y={54} width={5} height={30} rx={2.5} fill="#7fd3ff" opacity={0.85} transform={`translate(0 ${((t * 30 + i * 9) % 12)})`} />)}</>; break;
    case 'angry': eyes = <>{E(35, 10, 4.6)}{E(65, 10, 4.6)}{brow(35, 1, 22)}{brow(65, 1, -22)}</>; mouth = m > 0.25 ? <ellipse cx={50} cy={70} rx={10} ry={5 + m * 6} fill="#4a0d14" stroke="#111" strokeWidth={3} /> : <path d="M38,70 L62,70" stroke="#111" strokeWidth={4} strokeLinecap="round" />; break;
    case 'smug': case 'proud': eyes = <>{E(35, 8.5, 4.6)}{E(65, 8.5, 4.6)}<line x1={23} y1={39} x2={47} y2={39} stroke="#111" strokeWidth={5} strokeLinecap="round" /><line x1={53} y1={39} x2={77} y2={39} stroke="#111" strokeWidth={5} strokeLinecap="round" /></>; mouth = <path d="M40,68 Q55,76 64,64" fill="none" stroke="#111" strokeWidth={3.6} strokeLinecap="round" />; break;
    case 'dead': eyes = <><path d="M27,36 l16,16 m0,-16 l-16,16 M57,36 l16,16 m0,-16 l-16,16" stroke="#111" strokeWidth={4.5} strokeLinecap="round" /></>; mouth = <path d="M40,70 L60,70" stroke="#111" strokeWidth={4} strokeLinecap="round" />; break;
    default: eyes = <>{E(35, 12.5, 4.6)}{E(65, 12.5, 4.6)}</>; mouth = m > 0.2 ? <ellipse cx={50} cy={70} rx={8} ry={3 + m * 8} fill="#4a0d14" stroke="#111" strokeWidth={3} /> : <path d="M42,68 Q50,72 58,68" fill="none" stroke="#111" strokeWidth={3.2} strokeLinecap="round" />;
  }
  return <svg viewBox="0 0 100 100" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>{eyes}{mouth}{extra}</svg>;
};
const Ball: React.FC<{k: number; size: number; ex: string; open: number; look: number; t: number; seed: number; gray: number}> = ({k, size, ex, open, look, t, seed, gray}) => (
  <div style={{width: size, height: size, borderRadius: '50%', position: 'relative', overflow: 'hidden', border: `${Math.max(3, size * 0.035)}px solid #111`, boxShadow: '0 10px 24px rgba(0,0,0,0.45)', filter: gray > 0 ? `grayscale(${gray}) brightness(${1 - 0.35 * gray})` : undefined, background: '#888'}}>
    <FlagCanvas k={k} w={size} h={size} style={{position: 'absolute', inset: 0}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 34% 28%, rgba(255,255,255,0.38), rgba(255,255,255,0) 46%), radial-gradient(circle at 70% 80%, rgba(0,0,0,0.28), rgba(0,0,0,0) 60%)'}} />
    <Face ex={ex} open={open} look={look} t={t} seed={seed} />
  </div>);
const Balls: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t); const {ax, ay} = anchorOf(cam.s); const out: React.ReactNode[] = [];
  D.balls.forEach((b: any, bi: number) => {
    if (t < b.t0 || t > b.t1 + 0.6) return; const age = t - b.t0; const k = KOF[b.k]; if (k === undefined) return;
    const tE = b.keep ? 1e9 : ELIM[b.k] ?? 1e9; const dead = t >= tE; const du = t - tE;
    if (dead && du > 2.7) return;
    let ex = b.ex[0][1]; for (const [te, e] of b.ex) if (t >= te) ex = e;
    if (dead) ex = du < 0.5 ? 'shock' : du < 1.9 ? 'cry' : 'dead';
    const style = b.entry ?? Math.floor(hash(b.seed) * 5); const eu = clamp(age / 0.65);
    let sc = 1, dx = 0, dy = 0, rot = 0;
    if (style === 0) { dy = -420 * (1 - eOut(eu)) + (eu < 1 ? 0 : 0); sc = 0.7 + 0.3 * eOut(eu); }
    else if (style === 1) sc = back(eu) ;
    else if (style === 2) { dx = -700 * (1 - eOut(eu)); rot = -360 * (1 - eOut(eu)); }
    else if (style === 3) { sc = eOut(eu); rot = 540 * (1 - eOut(eu)); }
    else { dy = 380 * (1 - eOut(eu)); sc = 0.8 + 0.2 * eOut(eu); }
    const per = 1.4 + hash(b.seed + 1) * 1.8, amp = 3 + hash(b.seed + 2) * 7; const ph = hash(b.seed + 3) * 6.28;
    const bob = Math.sin((t / per) * 6.28 + ph) * amp * (dead ? 0.2 : 1), tilt = Math.sin((t / (per * 1.3)) * 6.28 + ph) * (3 + hash(b.seed + 4) * 7) * (dead ? 0.3 : 1);
    let px = ax + (b.pos[0] - cam.cx) * cam.s, py = ay + (b.pos[1] - cam.cy) * cam.s; let size = b.sz * Math.min(2.4, Math.pow(cam.s, 0.55));
    if (b.off) { px += b.off[0]; py += b.off[1]; }
    if (b.fix) { px = b.fix[0]; py = b.fix[1]; size = b.sz; }
    else for (const L of D.lens) { if (t >= L.t0 - 0.1 && t <= L.t1 + 0.4 && Math.hypot(L.x - b.pos[0], L.y - b.pos[1]) < 8) { const g = ease(clamp((t - L.t0) / 0.4)) * (1 - clamp((t - L.t1) / 0.4)); px = lerp(px, ax + (L.x - cam.cx) * cam.s - L.r - size * 0.62 - 30, g); py = lerp(py, ay + (L.y - cam.cy) * cam.s - L.r * 0.55, g); } }
    if (!b.fix && (px < -150 || px > W + 150 || py < -150 || py > H + 150)) return;
    const exitU = dead ? clamp((du - 2.2) / 0.5) : t > b.t1 ? clamp((t - b.t1) / 0.5) : 0; sc *= 1 - exitU;
    const talk = D.says.find((s: any) => s.k === b.k && t >= s.t0 && t <= s.t1 && s.t0 >= b.t0 - 0.5 && s.t0 <= b.t1 + 0.5);
    const open = talk ? 0.5 + 0.5 * Math.sin(t * 26 + b.seed) * Math.sin(t * 9 + 1) : 0; const look = Math.sin(t * 0.9 + b.seed) * 0.8;
    const gray = dead ? clamp(du / 0.9) : 0; const fall = dead ? 28 * du * du : 0;
    out.push(<div key={'b' + bi} style={{position: 'absolute', left: px - size / 2 + dx, top: py - size / 2 + dy + bob + fall, width: size, transform: `scale(${sc}) rotate(${tilt + rot}deg)`, transformOrigin: '50% 60%'}}>
      <Ball k={k} size={size} ex={ex} open={open} look={look} t={t} seed={b.seed} gray={gray} />
      {size > 70 && !b.fix && <div style={{position: 'absolute', left: '50%', top: size + 4, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...F, fontSize: Math.max(18, size * 0.17), color: dead ? '#9aa8c0' : '#fff', ...stroke('#000', 5)}}>{NAMEOF(b.k)}</div>}
    </div>);
    if (talk) {
      const u = back(clamp((t - talk.t0) / 0.25)) * (1 - clamp((t - talk.t1 - 0.15) / 0.3)); const bw = Math.min(560, 40 + talk.txt.length * 17);
      let bx = clamp(px - bw / 2, 20, W - bw - 20); const by = Math.max(20, py - size / 2 - 150 - Math.ceil(talk.txt.length / 26) * 14);
      out.push(<div key={'s' + bi} style={{position: 'absolute', left: bx, top: by, width: bw, padding: '14px 20px', borderRadius: 24, background: '#fff', border: '5px solid #111', boxShadow: '0 6px 0 #111', ...FR, fontSize: 38, color: '#111', lineHeight: 1.1, textAlign: 'center', transform: `scale(${u})`, transformOrigin: '50% 100%'}}>{talk.txt}
        <div style={{position: 'absolute', left: clamp(px - bx - 16, 30, bw - 60), bottom: -26, width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: '26px solid #111'}} /></div>);
    }
  });
  return <AbsoluteFill>{out}</AbsoluteFill>;
};

// ---------- HUD ----------
const Counter: React.FC<{t: number}> = ({t}) => {
  const o = clamp((t - D.hookEnd + 0.15) / 0.5); if (o <= 0) return null;
  const arrested = t >= D.rev.arrest; let n = aliveAt(t) - (arrested ? 1 : 0); const ld = arrested ? D.rev.arrest : lastDrop(t); const since = t - ld; const pulse = since >= 0 && since < 0.5 ? 1 + 0.16 * Math.sin((since / 0.5) * Math.PI) : 1;
  const hot = since >= 0 && since < 0.6; const pct = n / 195;
  return (<div style={{position: 'absolute', left: 28, top: 22, opacity: o, transform: `scale(${pulse})`, transformOrigin: 'left top'}}>
    <div style={{padding: '8px 26px 14px', background: '#0a1730', border: '5px solid #ffd23f', borderRadius: 18, boxShadow: '0 7px 0 #000a', minWidth: 250, textAlign: 'center'}}>
      <div style={{...FR, fontSize: 22, color: '#ffd23f', letterSpacing: 4}}>SUSPECTS LEFT</div>
      <div style={{...F, fontSize: 124, lineHeight: 0.92, color: hot ? '#ff6a5e' : n === 0 ? '#5be37d' : '#fff', ...stroke('#000', 6)}}>{n}</div>
      <div style={{height: 12, borderRadius: 6, background: '#22324f', marginTop: 6, overflow: 'hidden'}}><div style={{width: `${pct * 100}%`, height: '100%', background: 'linear-gradient(90deg,#ffd23f,#ff7a3d)'}} /></div>
    </div></div>);
};
const CaseFile: React.FC<{t: number}> = ({t}) => {
  const o = clamp((t - D.lines.h3[0] - 0.5) / 0.6); if (o <= 0) return null;
  const rows: any[] = D.cf.filter((r: any) => t >= r.t);
  return (<div style={{position: 'absolute', right: 26, top: 22, width: 420, opacity: o, transform: 'rotate(1deg)'}}>
    <div style={{position: 'absolute', left: 24, top: -22, padding: '4px 18px', background: '#d9bf7b', border: '4px solid #5a3f10', borderBottom: 'none', borderRadius: '12px 12px 0 0', ...F, fontSize: 24, color: '#4a3208'}}>CASE FILE #195</div>
    <div style={{padding: '14px 18px 16px', background: '#ecd9a2', border: '4px solid #5a3f10', borderRadius: '6px 14px 14px 14px', boxShadow: '0 8px 0 #000a'}}>
      <div style={{...F, fontSize: 30, color: '#3b2a08', borderBottom: '3px dashed #8a6a28', paddingBottom: 4, marginBottom: 8}}>THE MISSING INTERNET</div>
      <div style={{...FR, fontSize: 21, color: '#7b5a1a', marginBottom: 4}}>THIEF PROFILE</div>
      {rows.length === 0 && <div style={{...FR, fontSize: 24, color: '#9a7b3a'}}>No clues yet...</div>}
      {rows.map((r: any) => { const u = back(clamp((t - r.t) / 0.4)); const done = t >= r.done; const pu = D.pulse.map((p: number) => t - p).filter((x: number) => x >= 0 && x < 0.8); const pl = (D.pulse[r.n - 1] !== undefined && t - D.pulse[r.n - 1] >= 0 && t - D.pulse[r.n - 1] < 0.9) ? 1 : 0;
        return (<div key={r.n} style={{display: 'flex', alignItems: 'center', gap: 10, margin: '6px 0', transform: `scale(${u * (1 + 0.1 * pl)})`, transformOrigin: 'left center', background: pl ? '#fff3b0' : 'transparent', borderRadius: 8, padding: '2px 4px'}}>
          <div style={{...F, fontSize: 26, width: 38, height: 38, lineHeight: '38px', textAlign: 'center', borderRadius: 19, background: '#3b2a08', color: '#ffd23f'}}>{r.n}</div>
          <div style={{...FR, fontSize: 24, color: '#2b1d08', flex: 1}}>{r.txt}</div>
          <div style={{...F, fontSize: 34, color: done ? '#1f9d3d' : '#b08a35'}}>{done ? '✓' : '?'}</div></div>); })}
      {t >= D.log.t && (() => { const u = clamp((t - D.log.t) / 1.2); const full = '03:00 · CABLE FAULT · STRAIT OF MALACCA'; return (<div style={{marginTop: 10, paddingTop: 8, borderTop: '3px dashed #8a6a28', ...FR, fontSize: 18, color: '#a31616', letterSpacing: 0.5}}>LOG · {full.slice(0, Math.round(full.length * u))}</div>); })()}
    </div></div>);
};
const ClueStamp: React.FC<{t: number}> = ({t}) => {
  const c = D.clues.find((x: any) => t >= x.t0 && t < x.t1 + 0.6); if (!c) return null;
  const a = t - c.t0; const outK = ease(clamp((t - (c.t1 - 0.5)) / 0.7)); const u = clamp(a / 0.2); const sc = 2.8 - 1.8 * eOut(u); const shk = a > 0.18 && a < 0.45 ? (hash(Math.floor(t * 80)) - 0.5) * 12 * (1 - (a - 0.18) / 0.27) : 0;
  const dark = Math.min(clamp(a / 0.2), 1 - clamp((t - (c.t1 - 0.4)) / 0.5)) * 0.5;
  return (<AbsoluteFill><AbsoluteFill style={{background: `rgba(4,8,18,${dark})`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', transform: `translate(${outK * 640 + shk}px, ${-outK * 90}px) scale(${1 - 0.72 * outK})`, transformOrigin: '50% 0%', opacity: 1 - outK * 0.6}}>
      <div style={{display: 'inline-block', transform: `rotate(-5deg) scale(${sc})`, padding: '4px 36px 0', border: '12px solid #ff3b30', borderRadius: 22, background: 'rgba(255,255,255,0.08)'}}>
        <span style={{...F, fontSize: 84, color: '#ff3b30', letterSpacing: 6}}>CLUE </span><span style={{...F, fontSize: 190, color: '#ff3b30', lineHeight: 1}}>#{c.n}</span></div>
      <div style={{margin: '26px auto 0', display: 'inline-block', maxWidth: 1400, padding: '12px 56px 16px', background: '#fff', border: '7px solid #111', borderRadius: 26, boxShadow: '0 10px 0 #000', transform: `scale(${back(clamp((a - 0.25) / 0.35))})`, display2: 'block'} as any}>
        <div style={{...F, fontSize: c.title.length > 14 ? 96 : 120, color: '#111', lineHeight: 1}}>{c.title}</div>
        <div style={{...FR, fontSize: 40, color: '#1e63d6'}}>{c.sub}</div>
        <div style={{...FR, fontSize: 24, color: '#777', marginTop: 4}}>SOURCE · {c.src}</div></div>
    </div></AbsoluteFill>);
};
const ElimSweep: React.FC<{t: number}> = ({t}) => {
  const w = D.waves.find((x: any) => t >= x.t + 0.1 && t < x.t + 1.2); if (!w) return null;
  const a = t - w.t - 0.1; const inK = eOut(clamp(a / 0.2)); const outK = ease(clamp((a - 0.72) / 0.3));
  const label = w.n === 1 ? NAMEOF(w.codes[0]) : `−${w.n}`;
  return (<div style={{position: 'absolute', left: -60, right: -60, top: 738, height: 98, opacity: 0.93, transform: `translateX(${(1 - inK) * -2200 + outK * 2200}px) rotate(-3deg)`, background: 'linear-gradient(90deg,#b3141b,#ff3b30 50%,#b3141b)', borderTop: '5px solid #fff', borderBottom: '5px solid #fff', boxShadow: '0 8px 20px rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24}}>
    {w.n === 1 && <span style={{...F, fontSize: 50, color: '#ffd23f', ...stroke('#000', 8)}}>{label}</span>}
    <span style={{...F, fontSize: 72, color: '#fff', letterSpacing: 6, ...stroke('#000', 8)}}>ELIMINATED</span>
    {w.n > 1 && <span style={{...F, fontSize: 70, color: '#ffd23f', ...stroke('#000', 8)}}>{label}</span>}
  </div>);
};
const NEG = new Set(['OUT', 'GONE', 'BELOW', 'UNDER', 'FALLS']);
const Captions: React.FC<{t: number}> = ({t}) => {
  const c = D.caps.find((x: any) => t >= x.t0 && t < x.t1); if (!c) return null; const u = back(clamp((t - c.t0) / 0.14));
  return (<div style={{position: 'absolute', left: 60, right: 60, bottom: 62, textAlign: 'center', transform: `scale(${0.8 + 0.2 * u})`, opacity: clamp((t - c.t0) / 0.06)}}>
    {c.w.map((x: any, i: number) => { const col = !x[1] ? '#fff' : x[0].startsWith('CLEARED') ? '#5be37d' : NEG.has(x[0].replace(/[^A-Z]/g, '')) ? '#ff6a5e' : '#ffd23f';
      return <span key={i} style={{...F, fontSize: 92, color: col, marginRight: 34, display: 'inline-block', ...stroke('#000', 16), filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.6))', transform: x[1] ? 'scale(1.08)' : 'none'}}>{x[0]}</span>; })}</div>);
};
const LensLabels: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t); const {ax, ay} = anchorOf(cam.s);
  return (<AbsoluteFill>{D.lens.map((L: any, i: number) => { if (t < L.t0 || t > L.t1) return null; const g = back(clamp((t - L.t0 - 0.15) / 0.35)) * (1 - clamp((t - L.t1 + 0.3) / 0.3));
    const sx = ax + (L.x - cam.cx) * cam.s, sy = ay + (L.y - cam.cy) * cam.s; const col = L.col === 'r' ? '#ff5a4d' : L.col === 'g' ? '#5be37d' : '#ffd23f';
    const left = clamp(sx - 320, 20, W - 660), top = clamp(sy + L.r + 70, 20, H - 280);
    return (<div key={i} style={{position: 'absolute', left, top, width: 640, padding: '10px 22px 12px', background: '#0a1730', border: `6px solid ${col}`, borderRadius: 18, boxShadow: '0 8px 0 #000a', textAlign: 'center', transform: `scale(${g})`}}>
      <div style={{...F, fontSize: 44, color: col, lineHeight: 1.05}}>{L.label}</div><div style={{...FR, fontSize: 26, color: '#cfe1ff'}}>{L.sub}</div></div>); })}</AbsoluteFill>);
};
const Reveal: React.FC<{t: number}> = ({t}) => {
  const R = D.rev; if (t < R.t0 - 0.5 || t > R.t1) return null; const k = clamp((t - R.t0) / 1.0) * (1 - clamp((t - R.restore) / 0.8));
  const arrested = t >= R.arrest; const au = back(clamp((t - R.arrest) / 0.25));
  return (<AbsoluteFill>
    <AbsoluteFill style={{background: `radial-gradient(circle at 68% 52%, rgba(0,0,0,0) 20%, rgba(0,0,10,${0.78 * k}) 75%)`}} />
    <div style={{position: 'absolute', left: 70, top: 440, transform: `translateX(${(1 - eOut(clamp((t - R.t0 - 0.3) / 0.5))) * -600}px)`, opacity: 1 - clamp((t - R.restore) / 0.6)}}>
      <div style={{...F, fontSize: 54, color: '#ff5a4d', letterSpacing: 10, ...stroke('#000', 8)}}>THE THIEF IS</div>
      <div style={{...F, fontSize: 170, color: '#fff', lineHeight: 0.95, ...stroke('#000', 16)}}>SINGAPORE</div></div>
    {arrested && t < R.restore + 0.4 && <div style={{position: 'absolute', left: 470, top: 120, transform: `rotate(-9deg) scale(${au * (1 - clamp((t - R.restore) / 0.4))})`, padding: '0 36px', border: '12px solid #ff3b30', borderRadius: 18, ...F, fontSize: 150, color: '#ff3b30', background: 'rgba(0,0,0,0.35)', letterSpacing: 8}}>ARRESTED</div>}
    {t >= R.restore && <RestoreBanner t={t - R.restore} />}
  </AbsoluteFill>);
};
const RestoreBanner: React.FC<{t: number}> = ({t}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current; if (!c) return; const ctx = c.getContext('2d')!; ctx.clearRect(0, 0, 700, 600); drawWifi(ctx, 350, 230, 0.78, 1 - eOut(clamp(t / 1.2)), '#4dff9a'); });
  const u = back(clamp((t - 0.9) / 0.4));
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 40, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <canvas ref={ref} width={700} height={560} style={{width: 560, height: 448}} />
    <div style={{...F, fontSize: 96, color: '#4dff9a', ...stroke('#000', 14), transform: `scale(${u})`, marginTop: -40}}>INTERNET RESTORED</div></div>);
};
const EndQ: React.FC<{t: number}> = ({t}) => {
  const [a, b] = D.endq; if (t < a || t > b) return null; const u = back(clamp((t - a) / 0.3));
  return (<AbsoluteFill><AbsoluteFill style={{background: 'rgba(3,8,20,0.62)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', transform: `scale(${u}) rotate(${Math.sin(t * 5) * 1.2}deg)`}}>
      <div style={{...F, fontSize: 190, color: '#fff', ...stroke('#000', 20)}}>DID YOU</div>
      <div style={{...F, fontSize: 230, color: '#ffd23f', ...stroke('#000', 22), lineHeight: 0.95}}>GUESS IT?</div></div></AbsoluteFill>);
};
const Vignette: React.FC = () => <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,12,0.5) 100%)', pointerEvents: 'none'}} />;

export const WhoStole: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS; const hook = t < D.hookEnd + 1.0;
  return (<AbsoluteFill style={{background: '#0a2c57'}}>
    <MapCanvas t={t} /><Vignette />
    {hook && <HookCanvas t={t} />}
    <Balls t={t} /><LensLabels t={t} />
    <Reveal t={t} /><CaseFile t={t} /><Counter t={t} /><ClueStamp t={t} /><ElimSweep t={t} /><Captions t={t} /><HookText t={t} /><EndQ t={t} />
  </AbsoluteFill>);
};
export const wsFrames = () => Math.round(D.dur * FPS);
