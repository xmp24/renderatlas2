// What If Every Country Was Its Name — Atlas of War (EN). Data: src/names/map.json + src/names/tl.json (ep/names/build.py)
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import MAPJ from './names/map.json';
import TLJ from './names/tl2.json';

const M: any = MAPJ; const T: any = TLJ;
const W = 1920, H = 1080, FPS = 60, CIRC: number = T.circ;
export const names2Frames = () => Math.round(T.dur * FPS);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const eIO = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eOut = (u: number) => 1 - Math.pow(1 - u, 3);
const back = (u: number) => { u = clamp(u); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const popT = (t: number, t0: number, d = 0.35) => clamp((t - t0) / d);
const hash = (s: string | number) => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };

// ---------------- assets ----------------
const hold = delayRender('names-assets');
const FLAG: Record<string, HTMLImageElement> = {};
const loadImg = (src: string) => new Promise<HTMLImageElement>((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(im); im.src = src; });
const ISOS = new Set<string>(['IN', 'CA', 'IS']); for (const c of M.countries) ISOS.add(c.c);
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load().then((f) => document.fonts.add(f)),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load().then((f) => document.fonts.add(f)),
  ...[...ISOS].map((c) => loadImg(staticFile(`wflags/${c.toLowerCase()}.svg`)).then((im) => { FLAG[c] = im; })),
]).then(() => continueRender(hold)).catch(() => continueRender(hold));

// ---------------- geometry ----------------
const PAL = ['#e8d9a8', '#cfe2b0', '#f0c9a2', '#d8c6e6', '#bfe0d6', '#f3e2a4', '#e7bdb8', '#c9d8ee', '#dfe9b8', '#f1d3b3'];
const mkPath = (rings: number[][], q: number) => { const p = new Path2D(); for (const r of rings) { p.moveTo(r[0] / q, r[1] / q); for (let i = 2; i < r.length; i += 2) p.lineTo(r[i] / q, r[i + 1] / q); p.closePath(); } return p; };
type CT = {c: string; n: string; bb: number[]; f: number[]; A: Path2D; B: Path2D; col: string; rings: number[][]};
const CTS: CT[] = M.countries.map((c: any) => ({c: c.c, n: c.n, bb: c.bb, f: c.f, A: mkPath(c.A, 1), B: mkPath(c.B, 10), col: PAL[Math.floor(hash(c.c) * PAL.length)], rings: c.A}));
const CMAP: Record<string, CT> = {}; for (const c of CTS) CMAP[c.c] = c;
// cara (centro y radio en km) y caja de bandera por pais (los de territorios lejanos se corrigen a mano)
const FACE: Record<string, number[]> = {NO: [860, -9050, 520], NZ: [19150, 5350, 420], NL: [610, -6900, 90], US: [-10700, -4900, 1500], CA: [-12400, -8300, 1900], RU: [10000, -9300, 2700], CI: [-620, -840, 250], ES: [-406, -4782, 367], EC: [-8693, 133, 197], BR: [-5450, 1406, 1106]};
const FB: Record<string, number[]> = {CA: [-15700, -13000, -5850, -5100], NO: [100, -11400, 3750, -7900], NZ: [18400, 4200, 19900, 6100], NL: [350, -7150, 850, -6700], US: [-14200, -6600, -7400, -2800], RU: [3000, -12800, 20015, -5035], FR: [-700, -6400, 1000, -4800], ES: [-1050, -5430, 480, -4150], EC: [-9050, -185, -8364, 558], BR: [-8230, -586, -3870, 3990]};
const faceOf = (c: CT) => FACE[c.c] || c.f;
const boxOf = (c: CT) => FB[c.c] || c.bb;
// islas (anillos) por area, para banderas / coronas / velas
const bigRings = (c: CT, n: number) => {
  const out: {x: number; y: number; a: number; r: number[]}[] = [];
  for (const r of c.rings) { let a = 0, cx = 0, cy = 0; const m = r.length / 2; for (let i = 0; i < m; i++) { const j = (i + 1) % m; const x0 = r[2 * i], y0 = r[2 * i + 1], x1 = r[2 * j], y1 = r[2 * j + 1]; const k = x0 * y1 - x1 * y0; a += k; cx += (x0 + x1) * k; cy += (y0 + y1) * k; } a /= 2; if (Math.abs(a) < 1) continue; out.push({x: cx / (6 * a), y: cy / (6 * a), a: Math.abs(a), r}); }
  return out.sort((p, q) => q.a - p.a).slice(0, n);
};
const ISL: Record<string, any[]> = {ID: bigRings(CMAP.ID, 90), PH: bigRings(CMAP.PH, 45), NZ: bigRings(CMAP.NZ, 2).filter((q) => q.x > 18000 && q.x < 20015)};
// puntos del borde sur de un pais (para remos y colmillos)
const southEdge = (c: CT, n: number, xmin?: number, xmax?: number) => {
  const pts: number[][] = []; for (const r of c.rings) for (let i = 0; i < r.length; i += 2) pts.push([r[i], r[i + 1]]);
  const f = pts.filter((p) => (xmin === undefined || p[0] >= xmin) && (xmax === undefined || p[0] <= xmax)); if (!f.length) return [];
  let a = Infinity, b = -Infinity; for (const p of f) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); }
  const out: number[][] = []; for (let i = 0; i < n; i++) { const x0 = lerp(a, b, i / n), x1 = lerp(a, b, (i + 1) / n); let best: number[] | null = null; for (const p of f) if (p[0] >= x0 && p[0] <= x1 && (!best || p[1] > best[1])) best = p; if (best) out.push(best); }
  return out;
};
const RU_S = southEdge(CMAP.RU, 16, 3200, 19000); const CI_S = southEdge(CMAP.CI, 9);

// ---------------- camara ----------------
const CAM: any[] = T.cam;
const camAt = (t: number) => {
  if (t <= CAM[0][0]) return [CAM[0][1], CAM[0][2], CAM[0][3]];
  for (let i = 0; i < CAM.length - 1; i++) {
    const a = CAM[i], b = CAM[i + 1];
    if (t >= a[0] && t < b[0]) { let u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); u = b[4] === 'lin' ? u : b[4] === 'out' ? eOut(u) : eIO(u); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u))]; }
  }
  const l = CAM[CAM.length - 1]; return [l[1], l[2], l[3]];
};
type Seg = any;
const SEGS: Seg[] = T.segs;
// estado de efecto activo en t: {iso, eff, tl (s desde el reveal), seg?}
const effAt = (t: number) => {
  for (const s of SEGS) if (t >= s.t0 && t < s.t1 + 0.35) return {iso: s.iso, eff: s.eff, tl: t - s.reveal, seg: s, fade: clamp((s.t1 + 0.35 - t) / 0.35)};
  for (const e of T.hook.effs) if (t >= e.t0 - 0.2 && t < e.t1) return {iso: e.iso, eff: e.eff, tl: (t - e.t0) * 1.8, seg: null, fade: 1};
  return null;
};
const speakingAt = (t: number) => { for (const s of SEGS) for (const l of s.lines) if (l.iso && t >= l.t0 && t < l.t1) return {iso: l.iso, line: l, seg: s}; return null; };


// ---------- puntos interiores de un pais (para barcos, conejos...) ----------
const pip = (r: number[], x: number, y: number) => { let c = false; const m = r.length / 2; for (let i = 0, j = m - 1; i < m; j = i++) { const xi = r[2 * i], yi = r[2 * i + 1], xj = r[2 * j], yj = r[2 * j + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const spots = (iso: string, n: number, gap: number, margin: number, salt: string) => {
  const c = CMAP[iso]; const r = c.rings.slice().sort((a, b) => b.length - a.length)[0]; const bb = c.bb; const cand: number[][] = [];
  const stp = Math.max(20, (bb[2] - bb[0]) / 46);
  for (let x = bb[0]; x <= bb[2]; x += stp) for (let y = bb[1]; y <= bb[3]; y += stp) if (pip(r, x, y) && pip(r, x + margin, y) && pip(r, x - margin, y) && pip(r, x, y + margin) && pip(r, x, y - margin)) cand.push([x, y]);
  cand.sort((a, b) => hash(salt + a[0] + a[1]) - hash(salt + b[0] + b[1]));
  const out: number[][] = []; for (const q of cand) { if (out.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) >= gap)) out.push(q); if (out.length >= n) break; }
  return out.sort((a, b) => a[1] - b[1]);
};
const BOATS = spots('IN', 7, 900, 160, 'bt'); const BUNNY = spots('ES', 15, 120, 25, 'rb');
// ---------- barco de vela con casco sombreado, estela, cabeceo suave ----------
const ship = (ctx: CanvasRenderingContext2D, x: number, y: number, L: number, t: number, ph: number, v: number, grow = 1) => {
  const HC = [['#dca05a', '#7a4a22', '#e63946'], ['#cf9250', '#6a3d1c', '#1f9d8b'], ['#e4aa63', '#80501f', '#ff9933']][v % 3]; const SC = [['#ffffff', '#c3d6e8'], ['#fff6e2', '#e3c9a0'], ['#f7fcff', '#b9d3e6']][v % 3];
  const bob = Math.sin(t * 1.7 + ph) * L * 0.03, roll = Math.sin(t * 1.25 + ph * 1.7) * 0.06, bil = Math.sin(t * 2.2 + ph) * L * 0.035; const lw = Math.max(1.8, L * 0.028);
  ctx.save(); ctx.translate(x, y); ctx.scale(grow, grow);
  // sombra y ondas en el agua
  ctx.fillStyle = 'rgba(5,30,60,0.28)'; ctx.beginPath(); ctx.ellipse(-L * 0.02, L * 0.2, L * 0.6, L * 0.08, 0, 0, 7); ctx.fill();
  for (let k = 0; k < 3; k++) { const q = (t * 0.55 + k / 3 + ph) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - q)})`; ctx.lineWidth = Math.max(1.5, L * 0.02); ctx.beginPath(); ctx.ellipse(-L * 0.02, L * 0.2 + bob, L * (0.55 + 0.35 * q), L * (0.08 + 0.05 * q), 0, 0, 7); ctx.stroke(); }
  // estela en V detras
  const wk = ctx.createLinearGradient(-L * 1.5, 0, -L * 0.45, 0); wk.addColorStop(0, 'rgba(255,255,255,0)'); wk.addColorStop(1, 'rgba(255,255,255,0.75)'); ctx.fillStyle = wk;
  ctx.beginPath(); ctx.moveTo(-L * 0.48, L * 0.13 + bob); ctx.quadraticCurveTo(-L * 0.9, L * 0.02, -L * 1.5, -L * 0.04 + Math.sin(t * 3 + ph) * L * 0.02); ctx.lineTo(-L * 1.5, L * 0.34); ctx.quadraticCurveTo(-L * 0.9, L * 0.3, -L * 0.48, L * 0.2 + bob); ctx.closePath(); ctx.fill();
  ctx.translate(0, bob); ctx.rotate(roll);
  // casco
  const hull = () => { ctx.beginPath(); ctx.moveTo(-L * 0.5, -L * 0.07); ctx.quadraticCurveTo(-L * 0.54, L * 0.11, -L * 0.3, L * 0.18); ctx.lineTo(L * 0.22, L * 0.18); ctx.quadraticCurveTo(L * 0.5, L * 0.11, L * 0.62, -L * 0.17); ctx.quadraticCurveTo(L * 0.08, -L * 0.03, -L * 0.5, -L * 0.07); ctx.closePath(); };
  const hg = ctx.createLinearGradient(0, -L * 0.17, 0, L * 0.18); hg.addColorStop(0, HC[0]); hg.addColorStop(0.55, HC[1]); hg.addColorStop(1, '#2e1a0a');
  hull(); ctx.fillStyle = hg; ctx.fill();
  ctx.save(); hull(); ctx.clip();
  ctx.strokeStyle = 'rgba(30,15,5,0.4)'; ctx.lineWidth = Math.max(1, L * 0.012); for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(-L * 0.56, -L * 0.03 + k * L * 0.05); ctx.quadraticCurveTo(L * 0.05, L * 0.0 + k * L * 0.052, L * 0.66, -L * 0.14 + k * L * 0.05); ctx.stroke(); }
  ctx.strokeStyle = HC[2]; ctx.lineWidth = L * 0.04; ctx.beginPath(); ctx.moveTo(-L * 0.52, -L * 0.04); ctx.quadraticCurveTo(L * 0.08, L * 0.0, L * 0.64, -L * 0.14); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = L * 0.012; ctx.beginPath(); ctx.moveTo(-L * 0.45, -L * 0.075); ctx.quadraticCurveTo(L * 0.08, -L * 0.04, L * 0.6, -L * 0.17); ctx.stroke();
  const sh = ctx.createLinearGradient(-L * 0.5, 0, L * 0.6, 0); sh.addColorStop(0, 'rgba(0,0,0,0.25)'); sh.addColorStop(0.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(255,255,255,0.12)'); ctx.fillStyle = sh; ctx.fillRect(-L * 0.6, -L * 0.2, L * 1.3, L * 0.45);
  ctx.restore();
  hull(); ctx.strokeStyle = '#1d0f06'; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
  // espuma en la proa
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(L * 0.5, L * 0.13, L * 0.12 + Math.sin(t * 5 + ph) * L * 0.01, L * 0.04, -0.4, 0, 7); ctx.fill();
  // caseta
  ctx.fillStyle = '#f4e6c8'; ctx.strokeStyle = '#1d0f06'; ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.rect(-L * 0.42, -L * 0.21, L * 0.2, L * 0.15); ctx.fill(); ctx.stroke();
  ctx.fillStyle = HC[2]; ctx.beginPath(); ctx.moveTo(-L * 0.45, -L * 0.21); ctx.lineTo(-L * 0.32, -L * 0.27); ctx.lineTo(-L * 0.19, -L * 0.21); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7ec8f2'; ctx.fillRect(-L * 0.37, -L * 0.18, L * 0.06, L * 0.06);
  // mastil
  ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = Math.max(2, L * 0.03); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(L * 0.02, -L * 0.1); ctx.lineTo(L * 0.02, -L * 1.0); ctx.stroke();
  // vela mayor (hacia popa) con sombreado y costuras
  const sg = ctx.createLinearGradient(-L * 0.42, 0, L * 0.02, 0); sg.addColorStop(0, SC[1]); sg.addColorStop(1, SC[0]);
  ctx.fillStyle = sg; ctx.strokeStyle = '#1d0f06'; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.moveTo(L * 0.0, -L * 0.94); ctx.quadraticCurveTo(-L * 0.46 - bil, -L * 0.6, -L * 0.4 - bil * 0.4, -L * 0.2); ctx.lineTo(L * 0.0, -L * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(80,100,130,0.35)'; ctx.lineWidth = Math.max(1, L * 0.01); for (let k = 1; k <= 3; k++) { const yy = -L * 0.2 - k * L * 0.17; ctx.beginPath(); ctx.moveTo(L * 0.0, yy); ctx.quadraticCurveTo(-L * 0.18 - bil * 0.6, yy - L * 0.02, -L * (0.4 - k * 0.07) - bil * 0.3, yy - L * 0.01); ctx.stroke(); }
  // foque (hacia proa)
  const jg = ctx.createLinearGradient(L * 0.04, 0, L * 0.58, 0); jg.addColorStop(0, SC[0]); jg.addColorStop(1, SC[1]); ctx.fillStyle = jg; ctx.strokeStyle = '#1d0f06'; ctx.lineWidth = lw * 0.8;
  ctx.beginPath(); ctx.moveTo(L * 0.05, -L * 0.88); ctx.quadraticCurveTo(L * 0.5 + bil, -L * 0.5, L * 0.58, -L * 0.2); ctx.lineTo(L * 0.05, -L * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  // banderin
  ctx.fillStyle = HC[2]; ctx.beginPath(); ctx.moveTo(L * 0.02, -L * 1.0); for (let k = 0; k <= 6; k++) ctx.lineTo(-k * L * 0.045, -L * 1.0 + Math.sin(t * 9 + k * 0.9 + ph) * L * 0.012); for (let k = 6; k >= 0; k--) ctx.lineTo(-k * L * 0.045, -L * 0.96 + Math.sin(t * 9 + k * 0.9 + ph) * L * 0.012 + 0); ctx.closePath(); ctx.fill();
  ctx.restore();
};
// ---------- conejo con salto, squash y orejas ----------
const rabbit = (ctx: CanvasRenderingContext2D, x: number, y: number, z: number, t: number, ph: number, sp: number, pal: number, dir: number, grow: number) => {
  const col = [['#ffffff', '#ffc4d0'], ['#c99a6b', '#f1c9b0'], ['#b9bfc8', '#ffc4d0']][pal % 3];
  const u = (t * sp + ph) % 1; const air = u < 0.55 ? Math.sin(Math.PI * u / 0.55) : 0; const hy = air * z * 1.7; const land = u >= 0.55 ? Math.sin(Math.PI * (u - 0.55) / 0.45) : 0; const sq = 1 - 0.16 * land + 0.1 * air;
  ctx.save(); ctx.translate(x, y); ctx.scale(grow * dir, grow);
  ctx.fillStyle = 'rgba(0,30,10,0.3)'; ctx.beginPath(); ctx.ellipse(0, z * 0.08, z * 0.8 * (1 - air * 0.35), z * 0.16, 0, 0, 7); ctx.fill();
  ctx.translate(0, -hy); ctx.scale(1 / sq, sq); const ln = Math.max(1.5, z * 0.07);
  ctx.strokeStyle = '#0d2338'; ctx.lineWidth = ln; ctx.lineJoin = 'round';
  ctx.fillStyle = col[0]; ctx.beginPath(); ctx.arc(-z * 0.78, -z * 0.58, z * 0.21, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -z * 0.5, z * 0.78, z * 0.55, -0.08, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.beginPath(); ctx.ellipse(-z * 0.05, -z * 0.28, z * 0.6, z * 0.22, -0.08, 0, 7); ctx.fill();
  ctx.fillStyle = col[0]; ctx.beginPath(); ctx.ellipse(-z * 0.35, -z * 0.18, z * 0.3, z * 0.2, 0, 0, 7); ctx.fill(); ctx.stroke();
  const wob = Math.sin(t * 7 + ph * 9) * 0.08 + air * 0.25;
  for (const [ox, rot] of [[0.5, -0.25 - wob], [0.84, 0.18 + wob]] as number[][]) { ctx.save(); ctx.translate(z * ox, -z * 1.42); ctx.rotate(rot); ctx.fillStyle = col[0]; ctx.beginPath(); ctx.ellipse(0, -z * 0.2, z * 0.15, z * 0.5, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = col[1]; ctx.beginPath(); ctx.ellipse(0, -z * 0.2, z * 0.07, z * 0.35, 0, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = col[0]; ctx.beginPath(); ctx.arc(z * 0.68, -z * 0.98, z * 0.42, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffb3c1'; ctx.beginPath(); ctx.arc(z * 0.98, -z * 0.9, z * 0.075, 0, 7); ctx.fill();
  const bl = (t * 1.3 + ph * 7) % 3 < 0.1 ? 0.2 : 1; ctx.fillStyle = '#0d2338'; ctx.beginPath(); ctx.ellipse(z * 0.8, -z * 1.06, z * 0.07, z * 0.1 * bl, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,120,140,0.5)'; ctx.beginPath(); ctx.arc(z * 0.66, -z * 0.86, z * 0.09, 0, 7); ctx.fill();
  ctx.restore();
};

// ---------------- dibujo del mapa ----------------
const star = (x: CanvasRenderingContext2D, cx: number, cy: number, r: number, rot = 0) => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4, rr = i % 2 ? r * 0.28 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); };
const drawMap = (ctx: CanvasRenderingContext2D, t: number) => {
  const [cx, cy, cw] = camAt(t); const s = W / cw;
  const sx = (x: number) => (x - cx) * s + W / 2, sy = (y: number) => (y - cy) * s + H / 2;
  const E = effAt(t); const focus = E ? E.iso : null; const tl = E ? E.tl : -1; const eff = E ? E.eff : '';
  const e1 = (d: number, d0 = 0) => clamp((tl - d0) / d);
  const sp = speakingAt(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b7cc4'); g.addColorStop(1, '#17508f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.07; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) { const yy = ((i * 97 + t * 14) % (H + 40)) - 20; ctx.beginPath(); for (let xx = 0; xx <= W; xx += 40) ctx.lineTo(xx, yy + Math.sin(xx / 120 + t + i) * 6); ctx.stroke(); }
  ctx.globalAlpha = 1;
  const view = [cx - cw / 2, cy - (cw * H / W) / 2, cx + cw / 2, cy + (cw * H / W) / 2];
  const useA = cw > 9000;
  const MX = (o: number, k = 1, dx = 0, dy = 0, fx = 0, fy = 0) => [s * k, 0, 0, s * k, (fx * (1 - k) + dx + o - cx) * s + W / 2, (fy * (1 - k) + dy - cy) * s + H / 2];
  const setM = (m: number[]) => ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
  const flagIn = (c: CT, path: Path2D, alpha: number, o: number, k = 1, dx = 0, dy = 0, fx = 0, fy = 0) => {
    const im = FLAG[c.c]; if (!im || !im.width) return;
    const b = boxOf(c); const m = MX(0, k, dx, dy, fx, fy);
    const x0 = (b[0] + o) * m[0] + m[4], y0 = b[1] * m[3] + m[5], x1 = (b[2] + o) * m[0] + m[4], y1 = b[3] * m[3] + m[5];
    const w = x1 - x0, h = y1 - y0, kk = Math.max(w / im.width, h / im.height);
    ctx.save(); setM(MX(o, k, dx, dy, fx, fy)); ctx.clip(path); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha;
    ctx.drawImage(im, x0 + (w - im.width * kk) / 2, y0 + (h - im.height * kk) / 2, im.width * kk, im.height * kk); ctx.restore();
  };
  // pais enfocado: transformaciones geometricas
  let K = 1, DX = 0, DY = 0; const fc = focus ? CMAP[focus] : null; const ff = fc ? faceOf(fc) : [0, 0, 1];
  if (fc && E) {
    if (eff === 'village') K = 1 - 0.945 * eIO(e1(1.1));
    if (eff === 'south') { const u = e1(2.6); DY = eIO(u) * 3100 + (u >= 1 ? Math.sin((tl - 2.6) * 9) * Math.exp(-(tl - 2.6) * 2.5) * 60 : 0); }
    if (eff === 'oars') DY = Math.sin(t * 3) * 45 * eIO(e1(0.8));
    if (eff === 'ice' && tl > 0 && tl < 1.6) DX = Math.sin(t * 70) * 8 * (1 - tl / 1.6);
    if (eff === 'sealand') DY = Math.sin(t * 2.2) * 16 * eIO(e1(1));
    if (eff === 'amerigo' || eff === 'sun') K = 1 + 0.015 * Math.sin(t * 6);
  }
  const E0 = E ? E.fade : 1;
  const offs = [-CIRC, 0, CIRC];
  const drawAll = (pass: 'fill' | 'stroke') => {
    for (const o of offs) {
      if (view[2] < -CIRC / 2 + o || view[0] > CIRC / 2 + o) continue;
      for (const c of CTS) {
        const b = c.bb; if (b[2] + o < view[0] || b[0] + o > view[2] || b[3] < view[1] || b[1] > view[3]) continue;
        if (c.c === focus) continue;
        const p = useA ? c.A : c.B; setM(MX(o));
        if (pass === 'fill') {
          ctx.fillStyle = c.col; ctx.fill(p); flagIn(c, p, 0.93, o);
        } else { ctx.lineWidth = 1.3 / s; ctx.strokeStyle = 'rgba(20,35,55,0.55)'; ctx.stroke(p); }
      }
    }
  };
  ctx.lineJoin = 'round';
  drawAll('fill'); drawAll('stroke');
  // ------- pais enfocado -------
  const R = ff[2] * s * K;     // radio de la cara en px
  const FX = sx(ff[0] + DX * 0) , FY = sy(ff[1]);
  if (fc) {
    const p = useA ? fc.A : fc.B; const kx = K;
    const fx0 = ff[0], fy0 = ff[1];
    for (const o of offs) {
      const b = fc.bb; if (b[2] + o < view[0] - 99999 && false) continue;
      if (view[2] < -CIRC / 2 + o || view[0] > CIRC / 2 + o) continue;
      if (b[2] + o < view[0] || b[0] + o > view[2]) continue;
      const m = MX(o, kx, DX, DY, fx0, fy0);
      // fantasma del tamano original
      if (eff === 'village' && tl > 0.2) { setM(MX(o)); ctx.save(); ctx.setLineDash([14 / s, 12 / s]); ctx.lineWidth = 4 / s; ctx.strokeStyle = `rgba(255,255,255,${0.7 * clamp(tl / 0.8) * (1 - e1(1.2, 1.2))})`; ctx.stroke(p); ctx.restore(); }
      setM(m); ctx.save(); if (kx > 0.9) { ctx.shadowColor = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = 24; } ctx.fillStyle = fc.col; ctx.fill(p); ctx.restore();
      flagIn(fc, p, 1, o, kx, DX, DY, fx0, fy0);
      // ---- efectos dentro del pais ----
      ctx.save(); setM(m); ctx.clip(p); ctx.setTransform(1, 0, 0, 1, 0, 0);
      const bx0 = (fc.bb[0] + o - 0) * m[0] + m[4], bx1 = (fc.bb[2] + o) * m[0] + m[4], by0 = fc.bb[1] * m[3] + m[5], by1 = fc.bb[3] * m[3] + m[5];
      const ex = Math.max(0, bx0), ex1 = Math.min(W, bx1), ey = Math.max(0, by0), ey1 = Math.min(H, by1);
      const pe = eIO(e1(1.4));
      if (eff === 'river') {
        const gr = ctx.createLinearGradient(0, ey, 0, ey1); gr.addColorStop(0, '#4fc3f7'); gr.addColorStop(1, '#0277bd'); ctx.globalAlpha = 0.88 * pe; ctx.fillStyle = gr; ctx.fillRect(ex, ey, ex1 - ex, ey1 - ey); ctx.globalAlpha = pe;
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        for (let i = 0; i < 26; i++) { const yy = ey + (i / 26) * (ey1 - ey); ctx.beginPath(); for (let xx = ex; xx <= ex1; xx += 24) ctx.lineTo(xx, yy + Math.sin(xx / 70 + t * 3 + i) * 7); ctx.stroke(); }
      } else if (eff === 'pure') {
        const gr = ctx.createRadialGradient(FX, FY, 10, FX, FY, Math.max(ex1 - ex, ey1 - ey) * 0.6); gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(190,240,255,0.5)'); ctx.globalAlpha = pe; ctx.fillStyle = gr; ctx.fillRect(ex, ey, ex1 - ex, ey1 - ey);
        const sw = ((t * 0.7) % 1) * (ex1 - ex + 400) + ex - 200; ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.moveTo(sw, ey1); ctx.lineTo(sw + 90, ey1); ctx.lineTo(sw + 290, ey); ctx.lineTo(sw + 200, ey); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { const q = 0.5 + 0.5 * Math.sin(t * 5 + i * 2.1); star(ctx, lerp(ex, ex1, hash('px' + i)), lerp(ey, ey1, hash('py' + i)), 8 + q * 20, t * 0.5); }
      } else if (eff === 'mountain') {
        ctx.globalAlpha = 0.9 * pe; ctx.fillStyle = '#0a0a12'; ctx.fillRect(ex, ey, ex1 - ex, ey1 - ey);
      } else if (eff === 'lowlands') {
        const lvl = ey1 - (ey1 - ey) * 0.88 * pe; ctx.globalAlpha = 0.9; const gr = ctx.createLinearGradient(0, lvl, 0, ey1); gr.addColorStop(0, '#5ec2f2'); gr.addColorStop(1, '#0b5aa0'); ctx.fillStyle = gr;
        ctx.beginPath(); ctx.moveTo(ex, ey1 + 5); for (let xx = ex; xx <= ex1 + 20; xx += 12) ctx.lineTo(xx, lvl + Math.sin(xx / 40 + t * 4) * 6); ctx.lineTo(ex1, ey1 + 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 14; i++) { const bx = lerp(ex, ex1, hash('b' + i)), by = lerp(lvl, ey1, ((hash('c' + i) + t * 0.3) % 1)); ctx.beginPath(); ctx.arc(bx, by, 3 + hash('d' + i) * 6, 0, 7); ctx.fill(); }
      } else if (eff === 'ice') {
        const gr = ctx.createLinearGradient(ex, ey, ex1, ey1); gr.addColorStop(0, '#f2fbff'); gr.addColorStop(0.5, '#9fdcf5'); gr.addColorStop(1, '#e8f8ff'); ctx.globalAlpha = 0.9 * pe; ctx.fillStyle = gr; ctx.fillRect(ex, ey, ex1 - ex, ey1 - ey);
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; for (let i = 0; i < 22; i++) { const a = hash('ia' + i) * Math.PI * 2, l = (60 + hash('il' + i) * 260); const x0 = lerp(ex, ex1, hash('ix' + i)), y0 = lerp(ey, ey1, hash('iy' + i)); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a) * l, y0 + Math.sin(a) * l); ctx.stroke(); }
      } else if (eff === 'road') {
        ctx.globalAlpha = 0.93 * pe; ctx.fillStyle = '#3a3f47'; ctx.fillRect(ex, ey, ex1 - ex, ey1 - ey);
        const ang = 0.47; ctx.save(); ctx.translate(FX, FY); ctx.rotate(ang); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 12; ctx.setLineDash([60, 46]); ctx.lineDashOffset = t * 160; ctx.beginPath(); ctx.moveTo(0, 2400); ctx.lineTo(0, -2400); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#fff'; for (let i = -6; i <= 6; i++) { const yy = ((i * 220 - t * 220) % 1500); ctx.beginPath(); ctx.moveTo(-38, yy + 30); ctx.lineTo(0, yy - 20); ctx.lineTo(38, yy + 30); ctx.lineTo(24, yy + 36); ctx.lineTo(0, yy + 6); ctx.lineTo(-24, yy + 36); ctx.closePath(); ctx.fill(); }
        ctx.restore();
      } else if (eff === 'tusks') {
        ctx.globalAlpha = 0.42 * pe; ctx.fillStyle = '#fff6dc'; ctx.fillRect(ex, ey, ex1 - ex, ey1 - ey);
      } else if (eff === 'sun') {
        ctx.globalAlpha = 0.5 * pe; const gr = ctx.createLinearGradient(0, ey, 0, ey1); gr.addColorStop(0, '#fff2a8'); gr.addColorStop(1, '#ff9a3c'); ctx.fillStyle = gr; ctx.fillRect(ex, ey, ex1 - ex, ey1 - ey);
      } else if (eff === 'middle') {
        ctx.globalAlpha = 0.42 * pe; ctx.fillStyle = '#d62828'; ctx.fillRect(ex, ey, ex1 - ex, ey1 - ey);
        ctx.globalAlpha = 0.5 * pe; ctx.fillStyle = '#ffd23f'; for (let i = 0; i < 18; i++) { const q = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.7); star(ctx, lerp(ex, ex1, hash('mx' + i)), lerp(ey, ey1, hash('my' + i)), 8 + 10 * q, t * 0.5 + i); }
      } else if (eff === 'rabbits') {
        ctx.globalAlpha = 0.5 * pe; const gr = ctx.createLinearGradient(0, ey, 0, ey1); gr.addColorStop(0, '#b7e38a'); gr.addColorStop(1, '#6fbf5a'); ctx.fillStyle = gr; ctx.fillRect(ex, ey, ex1 - ex, ey1 - ey);
        ctx.globalAlpha = 0.5 * pe; for (let i = 0; i < 40; i++) { const gx = lerp(ex, ex1, hash('gx' + i)), gy = lerp(ey, ey1, hash('gy' + i)); ctx.strokeStyle = '#3f8f3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx - 6, gy); ctx.lineTo(gx - 3, gy - 10); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy - 13); ctx.moveTo(gx + 6, gy); ctx.lineTo(gx + 3, gy - 10); ctx.stroke(); }
      } else if (eff === 'equator') {
        ctx.globalAlpha = 0.3 * pe; ctx.fillStyle = '#ffe28a'; ctx.fillRect(ex, ey, ex1 - ex, ey1 - ey);
      } else if (eff === 'embers') {
        const fl = 0.75 + 0.25 * Math.sin(t * 13) * Math.sin(t * 7.3);
        const gr = ctx.createRadialGradient(FX, FY, 10, FX, FY, Math.max(ex1 - ex, ey1 - ey) * 0.6); gr.addColorStop(0, '#ffb52e'); gr.addColorStop(0.22, '#ff5a14'); gr.addColorStop(0.55, '#c01c0a'); gr.addColorStop(1, '#4a0804');
        ctx.globalAlpha = 0.9 * pe; ctx.fillStyle = gr; ctx.fillRect(ex, ey, ex1 - ex, ey1 - ey);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (let i = 0; i < 16; i++) { let px = lerp(ex, ex1, hash('ex' + i)), py = lerp(ey, ey1, hash('ey' + i)); ctx.strokeStyle = `rgba(255,${180 + 60 * hash('ec' + i) | 0},60,${(0.55 + 0.4 * Math.sin(t * 6 + i)) * pe})`; ctx.lineWidth = 3 + 3 * hash('ew' + i); ctx.beginPath(); ctx.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (hash('ek' + i + k) - 0.5) * 120; py += (hash('el' + i + k) - 0.5) * 120; ctx.lineTo(px, py); } ctx.stroke(); }
        ctx.globalAlpha = (1 - fl) * 0.5 * pe; ctx.fillStyle = '#ffe9a0'; ctx.fillRect(ex, ey, ex1 - ex, ey1 - ey);
      } else if (eff === 'silver') {
        const sh = ((t * 0.55) % 1.6) - 0.3; const gx = ex + (ex1 - ex) * 0.0, gw = ex1 - ex, gh = ey1 - ey;
        const gr = ctx.createLinearGradient(ex, ey, ex1, ey1); gr.addColorStop(0, '#f4f7fa'); gr.addColorStop(0.22, '#9aa5b1'); gr.addColorStop(0.45, '#eef2f6'); gr.addColorStop(0.7, '#7d8996'); gr.addColorStop(1, '#e3e9ef');
        ctx.globalAlpha = 0.96 * pe; ctx.fillStyle = gr; ctx.fillRect(ex, ey, gw, gh);
        const bx = ex + gw * sh; const bg = ctx.createLinearGradient(bx - gw * 0.18, 0, bx + gw * 0.18, 0); bg.addColorStop(0, 'rgba(255,255,255,0)'); bg.addColorStop(0.5, 'rgba(255,255,255,0.85)'); bg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.save(); ctx.translate(ex + gw / 2, ey + gh / 2); ctx.rotate(0.35); ctx.translate(-(ex + gw / 2), -(ey + gh / 2)); ctx.globalAlpha = pe; ctx.fillStyle = bg; ctx.fillRect(bx - gw * 0.18, ey - gh * 0.5, gw * 0.36, gh * 2); ctx.restore();
        ctx.fillStyle = '#fff'; ctx.globalAlpha = pe; for (let i = 0; i < 14; i++) { const q = Math.max(0, Math.sin(t * 3.1 + i * 2.3)); if (q < 0.2) continue; const gx2 = lerp(ex, ex1, hash('sg' + i)), gy2 = lerp(ey, ey1, hash('sh' + i)); ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? 4 : 26 * q; ctx.lineTo(gx2 + Math.cos(a) * rr, gy2 + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
      }
      ctx.restore();
      setM(m); ctx.lineWidth = (kx < 0.9 ? 2.5 : eff === 'ice' ? 6 : 4) / (s * kx); ctx.strokeStyle = '#ffffff'; ctx.stroke(p);
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // ------- decoraciones fuera de la geometria -------
  if (fc && E) {
    const pe = eIO(e1(1.2)); const fx2 = sx(ff[0] + DX) , fy2 = sy(ff[1] + DY);
    const Rr = R;
    if (eff === 'islands') {
      ISL.ID.forEach((q: any, i: number) => { const u = back(clamp((tl - 0.1 - hash('is' + i) * 1.4) / 0.35)); if (u <= 0) return; const px = sx(q.x), py = sy(q.y); if (px < -60 || px > W + 60 || py < -60 || py > H + 60) return; const z = clamp(Math.sqrt(q.a) * s * 0.55, 11, 52) * u;
        ctx.save(); ctx.translate(px, py); ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -z * 1.5); ctx.stroke(); const wv = Math.sin(t * 6 + i) * 3;
        const cols = ['#ff9933', '#ffffff', '#138808']; for (let k = 0; k < 3; k++) { ctx.fillStyle = cols[k]; ctx.beginPath(); ctx.moveTo(0, -z * 1.5 + k * z * 0.34); ctx.lineTo(z * 1.2, -z * 1.5 + k * z * 0.34 + wv); ctx.lineTo(z * 1.2, -z * 1.5 + (k + 1) * z * 0.34 + wv); ctx.lineTo(0, -z * 1.5 + (k + 1) * z * 0.34); ctx.closePath(); ctx.fill(); }
        ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 2; ctx.strokeRect(0, -z * 1.5, 0.01, 0); ctx.fillStyle = '#000080'; ctx.beginPath(); ctx.arc(z * 0.6, -z * 1.5 + z * 0.51 + wv * 0.5, z * 0.1, 0, 7); ctx.fill(); ctx.restore(); });
    } else if (eff === 'crowns') {
      const crown = (x: number, y: number, z: number, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = Math.max(2, z * 0.07); ctx.beginPath(); ctx.moveTo(-z, 0); ctx.lineTo(-z, -z * 0.9); ctx.lineTo(-z * 0.5, -z * 0.45); ctx.lineTo(0, -z * 1.15); ctx.lineTo(z * 0.5, -z * 0.45); ctx.lineTo(z, -z * 0.9); ctx.lineTo(z, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(0, -z * 0.25, z * 0.14, 0, 7); ctx.fill(); ctx.fillStyle = '#4cc9f0'; for (const q of [-0.62, 0.62]) { ctx.beginPath(); ctx.arc(z * q, -z * 0.2, z * 0.1, 0, 7); ctx.fill(); } ctx.restore(); };
      ISL.PH.forEach((q: any, i: number) => { const u = back(clamp((tl - 0.1 - hash('cs' + i) * 1.2) / 0.35)); if (u <= 0) return; const px = sx(q.x), py = sy(q.y); const z = clamp(Math.sqrt(q.a) * s * 0.42, 12, 70) * u; crown(px, py - z * 0.3 - (1 - u) * 80, z, Math.sin(t * 3 + i) * 0.08); });
      const u = back(clamp((tl - 0.25) / 0.5)); crown(FX, FY - Rr * 1.0 - (1 - u) * 300, Rr * 0.9 * u, Math.sin(t * 3) * 0.05);
      if (tl > 0) { ctx.fillStyle = '#fff6a8'; for (let i = 0; i < 16; i++) { const q = 0.5 + 0.5 * Math.sin(t * 6 + i * 3); star(ctx, FX + (hash('sx' + i) - 0.5) * Rr * 5, FY + (hash('sy' + i) - 0.5) * Rr * 5, 6 + q * 14, t); } }
    } else if (eff === 'sun') {
      const u = eOut(e1(2.0)); const scx = FX + Rr * 1.0, scy = lerp(FY + Rr * 2.6, FY - Rr * 2.2, u), sr = Rr * 2.1 * (0.4 + 0.6 * u);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(scx, scy, sr * 0.5, scx, scy, sr * 3.2); gl.addColorStop(0, 'rgba(255,190,60,0.7)'); gl.addColorStop(1, 'rgba(255,120,0,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.28 * u; ctx.fillStyle = '#fff1a0'; for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10 + t * 0.35; ctx.beginPath(); ctx.moveTo(scx, scy); ctx.arc(scx, scy, 2600, a, a + 0.09); ctx.closePath(); ctx.fill(); } ctx.restore();
      const gr = ctx.createRadialGradient(scx - sr * 0.2, scy - sr * 0.2, sr * 0.1, scx, scy, sr); gr.addColorStop(0, '#fff6a8'); gr.addColorStop(0.55, '#ffc21a'); gr.addColorStop(1, '#ff7a00'); ctx.fillStyle = gr; ctx.strokeStyle = '#7a2a00'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(scx, scy, sr, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,170,40,' + 0.12 * u + ')'; ctx.fillRect(0, 0, W, H);
    } else if (eff === 'oars') {
      const pts = RU_S; pts.forEach((q, i) => { const u = eOut(clamp((tl - 0.1 - i * 0.05) / 0.4)); if (u <= 0) return; const x0 = sx(q[0]), y0 = sy(q[1] + DY * 0) + 0; const sw = Math.sin(t * 3.6 + i * 0.55) * 0.5; const L = clamp(Rr * 0.6, 60, 170) * u; const a = Math.PI / 2 + sw + (i < pts.length / 2 ? 0.25 : -0.25);
        const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = '#c98a4b'; ctx.lineWidth = 6; ctx.stroke();
        ctx.save(); ctx.translate(x1, y1); ctx.rotate(a); ctx.fillStyle = '#c98a4b'; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(18, 0, 24, 11, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; const rp = (t * 1.2 + i * 0.3) % 1; ctx.beginPath(); ctx.ellipse(x1, y1 + 6, 16 + rp * 34, 5 + rp * 11, 0, 0, 7); ctx.globalAlpha = 1 - rp; ctx.stroke(); ctx.globalAlpha = 1; });
    } else if (eff === 'tusks') {
      CI_S.forEach((q, i) => { const u = back(clamp((tl - 0.1 - i * 0.12) / 0.45)); if (u <= 0) return; const x0 = sx(q[0]), y0 = sy(q[1]); const L = clamp(Rr * 1.3, 40, 150) * u, wd = L * 0.2; const dir = i % 2 ? 1 : -1;
        ctx.save(); ctx.translate(x0, y0); ctx.fillStyle = '#fff3d6'; ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-wd, 0); ctx.quadraticCurveTo(-wd * 0.4 + dir * L * 0.2, L * 0.7, dir * L * 0.55, L); ctx.quadraticCurveTo(wd * 0.5 + dir * L * 0.3, L * 0.6, wd, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-wd * 0.3, L * 0.06); ctx.quadraticCurveTo(dir * L * 0.1, L * 0.55, dir * L * 0.4, L * 0.9); ctx.stroke(); ctx.restore(); });
    } else if (eff === 'mountain') {
      const u = eOut(e1(1.6)); const bx = FX, by = FY + Rr * 0.95, mw = Rr * 3.6, mh = Rr * 2.7 * u;
      ctx.save(); const dg = ctx.createRadialGradient(FX, FY, Rr, FX, FY, 1000); dg.addColorStop(0, 'rgba(0,0,10,0)'); dg.addColorStop(1, `rgba(0,0,14,${0.5 * pe})`); ctx.fillStyle = dg; ctx.fillRect(0, 0, W, H); ctx.restore();
      ctx.fillStyle = '#3b4160'; ctx.strokeStyle = '#0a0a12'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx - mw / 2, by); ctx.lineTo(bx - mw * 0.2, by - mh * 0.62); ctx.lineTo(bx - mw * 0.05, by - mh * 0.5); ctx.lineTo(bx + mw * 0.06, by - mh); ctx.lineTo(bx + mw * 0.22, by - mh * 0.55); ctx.lineTo(bx + mw * 0.34, by - mh * 0.7); ctx.lineTo(bx + mw / 2, by); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cfd8e8'; ctx.beginPath(); ctx.moveTo(bx + mw * 0.06, by - mh); ctx.lineTo(bx - mw * 0.03, by - mh * 0.8); ctx.lineTo(bx + mw * 0.03, by - mh * 0.84); ctx.lineTo(bx + mw * 0.08, by - mh * 0.76); ctx.lineTo(bx + mw * 0.14, by - mh * 0.82); ctx.closePath(); ctx.fill();
      const ke = ctx.createRadialGradient(FX, FY, 5, FX, FY, Rr * 2.5); ke.addColorStop(0, 'rgba(255,230,150,0.35)'); ke.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = ke; ctx.fillRect(0, 0, W, H);
    } else if (eff === 'lowlands') {
      const wm = (x: number, y: number, z: number, ph: number) => { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#f4e6c8'; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-z * 0.5, 0); ctx.lineTo(-z * 0.3, -z * 1.4); ctx.lineTo(z * 0.3, -z * 1.4); ctx.lineTo(z * 0.5, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.translate(0, -z * 1.4); ctx.rotate(t * 2 + ph); for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.fillStyle = '#fff'; ctx.fillRect(0, -z * 0.12, z * 1.4, z * 0.24); ctx.strokeRect(0, -z * 0.12, z * 1.4, z * 0.24); } ctx.restore(); };
      const u = back(clamp((tl - 0.6) / 0.5)); wm(FX - Rr * 2.6, FY + Rr * 1.0, Rr * 0.5 * u, 0); wm(FX + Rr * 2.7, FY + Rr * 0.9, Rr * 0.45 * u, 1.2);
      const ly = FY - Rr * 0.4; ctx.setLineDash([16, 12]); ctx.strokeStyle = `rgba(255,255,255,${0.85 * pe})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(FX - Rr * 4, ly); ctx.lineTo(FX + Rr * 4, ly); ctx.stroke(); ctx.setLineDash([]); ctx.font = '34px Lilita'; ctx.fillStyle = `rgba(255,255,255,${pe})`; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 6; ctx.strokeText('SEA LEVEL', FX + Rr * 2.4, ly - 10); ctx.fillText('SEA LEVEL', FX + Rr * 2.4, ly - 10);
    } else if (eff === 'ice') {
      ctx.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { const x0 = (hash('fx' + i) * W + Math.sin(t * 1.5 + i) * 30), y0 = ((hash('fy' + i) * H + t * (70 + hash('fs' + i) * 120)) % (H + 40)) - 20; ctx.globalAlpha = 0.9 * pe; ctx.beginPath(); ctx.arc(x0, y0, 2 + hash('fr' + i) * 5, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(210,245,255,0.95)'; ctx.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r0 = Rr * 1.3, r1 = r0 + Rr * (0.5 + hash('sp' + i) * 0.7) * pe; ctx.beginPath(); ctx.moveTo(FX + Math.cos(a) * r0, FY + Math.sin(a) * r0 * 0.8); ctx.lineTo(FX + Math.cos(a) * r1, FY + Math.sin(a) * r1 * 0.8); ctx.stroke(); }
    } else if (eff === 'pure') {
      for (let i = 0; i < 22; i++) { const ph = (t * 0.25 + hash('bb' + i)) % 1; const bx = FX + (hash('bx' + i) - 0.5) * Rr * 7 + Math.sin(t * 2 + i) * 14, by = FY + Rr * 1.5 - ph * Rr * 5, r = 12 + hash('br' + i) * 30 * pe; ctx.globalAlpha = 0.8 * pe * (1 - ph * 0.5); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(190,240,255,0.25)'; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx - r * 0.35, by - r * 0.35, r * 0.18, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    } else if (eff === 'river') {
      BOATS.forEach((q: number[], i: number) => { const g = back(clamp((tl - 0.45 - i * 0.12) / 0.4)); if (g <= 0) return; const L = clamp(400 * s * (0.8 + 0.4 * hash('bl' + i)), 38, 150); const drift = Math.sin(t * (0.28 + 0.07 * (i % 3)) + i * 2) * 150;
        ship(ctx, sx(q[0] + drift), sy(q[1]), L, t, hash('bph' + i) * 6.28, i, g); });
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 30; i++) { const ph = (t * 0.6 + hash('rf' + i)) % 1; ctx.globalAlpha = 0.7 * pe * (1 - ph); ctx.beginPath(); ctx.arc(FX + (hash('rx' + i) - 0.5) * Rr * 6, FY - Rr * 2.5 + ph * Rr * 5, 3 + hash('rr' + i) * 5, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    } else if (eff === 'amerigo') {
      const u = back(clamp((tl - 0.2) / 0.55)); const hx = FX, hy = FY - Rr * 0.85 - (1 - u) * 600, z = Rr * 1.0;
      ctx.save(); ctx.translate(hx, hy); ctx.fillStyle = '#6b1d2a'; ctx.strokeStyle = '#1d0a0e'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(0, 0, z * 1.55, z * 0.4, -0.04, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-z * 0.85, -z * 0.1); ctx.quadraticCurveTo(-z * 0.8, -z * 1.15, 0, -z * 1.2); ctx.quadraticCurveTo(z * 0.8, -z * 1.15, z * 0.85, -z * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9a441'; ctx.fillRect(-z * 0.84, -z * 0.34, z * 1.68, z * 0.14);
      ctx.fillStyle = '#f4f1e8'; ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(z * 0.6, -z * 0.4); ctx.quadraticCurveTo(z * 1.8, -z * 1.6, z * 1.3, -z * 0.2); ctx.quadraticCurveTo(z * 1.1, -z * 0.9, z * 0.6, -z * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      const mu = back(clamp((tl - 0.45) / 0.45)); ctx.save(); ctx.translate(FX, FY + Rr * 0.62); ctx.scale(mu, mu); ctx.fillStyle = '#1a1210'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -Rr * 0.04); ctx.quadraticCurveTo(sd * Rr * 0.5, -Rr * 0.22, sd * Rr * 0.95, Rr * 0.08); ctx.quadraticCurveTo(sd * Rr * 1.15, Rr * 0.05, sd * Rr * 1.12, -Rr * 0.12); ctx.quadraticCurveTo(sd * Rr * 1.0, Rr * 0.2, sd * Rr * 0.5, Rr * 0.12); ctx.quadraticCurveTo(sd * Rr * 0.2, Rr * 0.12, 0, Rr * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore();
    } else if (eff === 'village') {
      const vx = sx(ff[0]), vy = sy(ff[1]); const u = back(clamp((tl - 0.9) / 0.5)); const z = clamp(Rr * 0.5 + 16 * s, 16, 60) * Math.max(0.01, u) * (cw < 6000 ? 2.0 : 1);
      const house = (x: number, y: number, zz: number, col: string) => { ctx.fillStyle = col; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 3; ctx.fillRect(x - zz, y - zz * 0.8, zz * 2, zz * 0.8); ctx.strokeRect(x - zz, y - zz * 0.8, zz * 2, zz * 0.8); ctx.fillStyle = '#8c2f39'; ctx.beginPath(); ctx.moveTo(x - zz * 1.2, y - zz * 0.8); ctx.lineTo(x, y - zz * 1.7); ctx.lineTo(x + zz * 1.2, y - zz * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffe28a'; ctx.fillRect(x - zz * 0.25, y - zz * 0.55, zz * 0.5, zz * 0.4); };
      house(vx - z * 2.2, vy + z * 0.6, z, '#d9b38a'); house(vx + z * 2.0, vy + z * 0.5, z * 0.9, '#c79a6e'); house(vx, vy - z * 0.2, z * 1.1, '#e3c29a'); house(vx + z * 0.4, vy + z * 1.8, z * 0.8, '#d1a77d');
      ctx.fillStyle = '#2d6a3a'; for (const q of [-3.6, 3.4, -1.0]) { ctx.beginPath(); ctx.moveTo(vx + q * z, vy + z * 1.6); ctx.lineTo(vx + q * z - z * 0.5, vy + z * 1.6); ctx.lineTo(vx + q * z, vy + z * 0.3); ctx.lineTo(vx + q * z + z * 0.5, vy + z * 1.6); ctx.fill(); }
      ctx.fillStyle = 'rgba(240,240,240,0.7)'; for (let i = 0; i < 6; i++) { const ph = (t * 0.5 + i / 6) % 1; ctx.globalAlpha = 0.7 * (1 - ph) * u; ctx.beginPath(); ctx.arc(vx + z * 0.2 + Math.sin(ph * 6 + i) * 8, vy - z * 1.9 - ph * z * 2.2, z * (0.18 + ph * 0.3), 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    } else if (eff === 'south') {
      const ay = sy(8400); const aa = clamp((tl - 0.5) / 1.0);
      if (ay < H + 40) { ctx.fillStyle = '#f4fbff'; ctx.strokeStyle = '#9fd3ea'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, H + 10); for (let xx = 0; xx <= W + 30; xx += 30) ctx.lineTo(xx, ay + Math.sin(xx / 90) * 14 + Math.sin(xx / 33) * 5); ctx.lineTo(W, H + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 4; i++) { const px = W * (0.18 + i * 0.22), py = ay + 20 + (i % 2) * 24; ctx.fillStyle = '#10151c'; ctx.beginPath(); ctx.ellipse(px, py, 18, 30, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(px, py + 6, 11, 20, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ff9a1a'; ctx.beginPath(); ctx.moveTo(px - 4, py - 20); ctx.lineTo(px + 12, py - 18); ctx.lineTo(px - 2, py - 12); ctx.fill(); } }
      if (tl < 2.6 && tl > 0) { const aw = Math.sin(clamp(tl / 2.6) * Math.PI); ctx.save(); ctx.globalAlpha = aw; ctx.translate(FX, FY - Rr * 2.2 + Math.sin(t * 8) * 8); ctx.fillStyle = '#e63946'; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40, -60); ctx.lineTo(40, -60); ctx.lineTo(40, 20); ctx.lineTo(80, 20); ctx.lineTo(0, 110); ctx.lineTo(-80, 20); ctx.lineTo(-40, 20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    } else if (eff === 'sealand') {
      ISL.NZ.forEach((q: any, i: number) => { const u = back(clamp((tl - 0.1 - i * 0.3) / 0.5)); const px = sx(q.x), py = sy(q.y + (DY * 0)) + Math.sin(t * 2.2 + i * 2) * 10; const z = clamp(Math.sqrt(q.a) * s * 0.3, 40, 130) * u;
        ctx.save(); ctx.translate(px, py); ctx.rotate(Math.sin(t * 1.7 + i) * 0.05); ctx.fillStyle = '#9a6a3a'; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-z * 1.2, z * 0.2); ctx.lineTo(z * 1.2, z * 0.2); ctx.lineTo(z * 0.8, z * 0.7); ctx.lineTo(-z * 0.8, z * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, z * 0.2); ctx.lineTo(0, -z * 1.7); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(z * 0.1, -z * 1.6); ctx.quadraticCurveTo(z * 1.2 + Math.sin(t * 3) * 6, -z * 0.8, z * 0.1, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(0, -z * 1.7); ctx.lineTo(-z * 0.5, -z * 1.55); ctx.lineTo(0, -z * 1.4); ctx.fill();
        ctx.fillStyle = '#fff'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-z * 0.7 + k * z * 0.28, z * 0.1, z * 0.1, 0, 7); ctx.fill(); } ctx.restore(); });
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 18; i++) { const yy = FY + (i - 9) * 50; ctx.beginPath(); for (let xx = 0; xx <= W; xx += 30) ctx.lineTo(xx, yy + Math.sin(xx / 60 + t * 3 + i) * 8); ctx.globalAlpha = 0.35 * pe; ctx.stroke(); } ctx.globalAlpha = 1;
    } else if (eff === 'middle') {
      const u = back(clamp((tl - 0.1) / 0.5));
      for (let k = 0; k < 4; k++) { const ph = (t * 0.55 + k / 4) % 1; ctx.strokeStyle = `rgba(255,210,63,${0.8 * (1 - ph) * pe})`; ctx.lineWidth = 8 * (1 - ph) + 2; ctx.beginPath(); ctx.arc(FX, FY, Rr * (0.5 + ph * 2.6), 0, 7); ctx.stroke(); }
      const rings = [[0.62, '#d62828'], [0.46, '#ffffff'], [0.3, '#d62828']]; ctx.save(); ctx.globalAlpha = 0.9 * u; for (const [r, c] of rings as any) { ctx.fillStyle = c; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(FX, FY, Rr * r * u, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore();
      const orb = ['IN', 'RU', 'JP', 'KZ', 'VN', 'MN', 'KR', 'TH']; orb.forEach((iso, i) => { const im = FLAG[iso]; const uu = back(clamp((tl - 0.4 - i * 0.09) / 0.4)); if (!im || uu <= 0) return; const a = t * (0.5 + 0.09 * i) * (i % 2 ? -1 : 1) + i * 0.785, rr = Rr * (1.15 + 0.2 * (i % 3)); const px = FX + Math.cos(a) * rr * 1.7, py = FY + Math.sin(a) * rr * 1.05; const fr = clamp(Rr * 0.2, 20, 46) * uu;
        ctx.save(); ctx.beginPath(); ctx.arc(px, py, fr, 0, 7); ctx.clip(); ctx.drawImage(im, px - fr * 1.5, py - fr, fr * 3, fr * 2); ctx.restore(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px, py, fr, 0, 7); ctx.stroke(); ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, fr + 3, 0, 7); ctx.stroke(); });
      ctx.fillStyle = '#ffd23f'; for (let i = 0; i < 12; i++) { const q = 0.5 + 0.5 * Math.sin(t * 5 + i * 2.1); star(ctx, FX + (hash('cx' + i) - 0.5) * Rr * 6, FY + (hash('cy' + i) - 0.5) * Rr * 4, 5 + 9 * q, t); }
    } else if (eff === 'rabbits') {
      BUNNY.forEach((q: number[], i: number) => { const g = back(clamp((tl - 0.1 - i * 0.07) / 0.35)); if (g <= 0) return; const dxm = Math.sin(t * (0.5 + 0.1 * (i % 4)) + i) * 60; const z = clamp((95 + 25 * hash('bz' + i)) * s * 0.9, 13, 44);
        rabbit(ctx, sx(q[0] + dxm), sy(q[1]), z, t, hash('bp' + i), 0.65 + 0.45 * hash('bs' + i), i, Math.cos(t * (0.5 + 0.1 * (i % 4)) + i) >= 0 ? 1 : -1, g); });
      const eu = back(clamp((tl - 0.2) / 0.45)); for (const sd of [-1, 1]) { ctx.save(); ctx.translate(FX + sd * Rr * 0.5, FY - Rr * 0.8); ctx.rotate(sd * (0.18 + Math.sin(t * 4 + sd) * 0.1)); ctx.scale(eu, eu); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -Rr * 0.4, Rr * 0.16, Rr * 0.5, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffc4d0'; ctx.beginPath(); ctx.ellipse(0, -Rr * 0.4, Rr * 0.08, Rr * 0.36, 0, 0, 7); ctx.fill(); ctx.restore(); }
    } else if (eff === 'equator') {
      const yq = sy(0); const u = eOut(e1(0.9)); const x1 = W * u;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [w, a] of [[46, 0.14], [24, 0.25], [10, 0.55]]) { ctx.strokeStyle = `rgba(255,214,90,${a * pe})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, yq); ctx.lineTo(x1, yq); ctx.stroke(); } ctx.restore();
      ctx.strokeStyle = '#fffbe0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, yq); ctx.lineTo(x1, yq); ctx.stroke();
      ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 3; ctx.setLineDash([34, 30]); ctx.lineDashOffset = -t * 120; ctx.beginPath(); ctx.moveTo(0, yq); ctx.lineTo(x1, yq); ctx.stroke(); ctx.setLineDash([]);
      for (let i = 0; i < 26; i++) { const ph = (t * 0.5 + hash('qs' + i)) % 1; const qx = ((hash('qx' + i) + ph * 0.3) % 1) * W; if (qx > x1) continue; ctx.fillStyle = '#fff6b0'; ctx.globalAlpha = (1 - Math.abs(ph - 0.5) * 2) * pe; star(ctx, qx, yq + Math.sin(t * 3 + i) * 10, 7 + 7 * hash('qr' + i), t + i); ctx.globalAlpha = 1; }
      const lu = back(clamp((tl - 0.5) / 0.4)); ctx.save(); ctx.translate(120, yq - 46); ctx.scale(lu, lu); ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-70, -34, 140, 68, 16); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#0d2338'; ctx.font = '42px Lilita'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('0° LAT', 0, 3); ctx.restore();
    } else if (eff === 'embers') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(FX, FY, Rr, FX, FY, Rr * 9); gl.addColorStop(0, `rgba(255,70,10,${0.28 * pe})`); gl.addColorStop(1, 'rgba(255,40,0,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) { const ph = (t * (0.18 + 0.25 * hash('ev' + i)) + hash('ep' + i)) % 1; const px = FX + (hash('exx' + i) - 0.5) * Rr * 9 + Math.sin(t * 2 + i) * 20 * ph, py = FY + Rr * 3.2 - ph * Rr * 8; const sz = (4 + 9 * hash('es' + i)) * (1 - ph * 0.7); const a = (1 - ph) * pe * (0.5 + 0.5 * Math.sin(t * 20 + i * 5));
        ctx.fillStyle = `rgba(255,${130 + 100 * hash('eg' + i) | 0},40,${a})`; ctx.beginPath(); ctx.arc(px, py, sz, 0, 7); ctx.fill(); } ctx.restore();
      for (let i = 0; i < 9; i++) { const ph = (t * 0.12 + hash('sm' + i)) % 1; ctx.fillStyle = `rgba(50,40,40,${0.2 * (1 - ph) * pe})`; ctx.beginPath(); ctx.arc(FX + (hash('smx' + i) - 0.5) * Rr * 3 + Math.sin(t + i) * 30, FY - Rr * 0.8 - ph * Rr * 5, Rr * (0.18 + ph * 0.45), 0, 7); ctx.fill(); }
    } else if (eff === 'silver') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const q = Math.max(0, Math.sin(t * 2.6 + i * 1.9)); if (q < 0.3) continue; const gx2 = FX + (hash('ax' + i) - 0.5) * Rr * 9, gy2 = FY + (hash('ay' + i) - 0.5) * Rr * 6; ctx.fillStyle = `rgba(255,255,255,${0.85 * q * pe})`; ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? 5 : 34 * q; ctx.lineTo(gx2 + Math.cos(a) * rr, gy2 + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); } ctx.restore();
      const ug = ctx.createRadialGradient(FX, FY, Rr, FX, FY, Rr * 5); ug.addColorStop(0, `rgba(220,235,255,${0.22 * pe})`); ug.addColorStop(1, 'rgba(220,235,255,0)'); ctx.fillStyle = ug; ctx.fillRect(0, 0, W, H);
    }
    // ---------- cara ----------
    const react = (iso: string) => E.seg && E.seg.neigh.includes(iso);
    const eyes = (px: number, py: number, er: number, look: number[], speaking: boolean, shock: number, tint = 0) => {
      const blink = (t % 3.1) < 0.11 ? 0.15 : 1; const eh = er * (1.15 + 0.35 * shock) * blink;
      for (const sd of [-1, 1]) { const ex = px + sd * er * 1.25, ey = py - er * 0.25;
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = Math.max(2.5, er * 0.18); ctx.beginPath(); ctx.ellipse(ex, ey, er * (1 + 0.2 * shock), eh, 0, 0, 7); ctx.fill(); ctx.stroke();
        if (blink > 0.5) { ctx.fillStyle = '#0d2338'; ctx.beginPath(); ctx.arc(ex + look[0] * er * 0.4, ey + look[1] * er * 0.45, er * (0.48 - 0.12 * shock), 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + look[0] * er * 0.4 - er * 0.15, ey + look[1] * er * 0.45 - er * 0.18, er * 0.14, 0, 7); ctx.fill(); } }
      const my = py + er * 1.35; ctx.strokeStyle = '#0d2338'; ctx.fillStyle = '#7a1f2b'; ctx.lineWidth = Math.max(2.5, er * 0.16);
      if (speaking || shock > 0.2) { const o = speaking ? 0.35 + 0.65 * Math.abs(Math.sin(t * 17)) : shock; ctx.beginPath(); ctx.ellipse(px, my, er * 0.55, er * (0.12 + 0.5 * o), 0, 0, 7); ctx.fill(); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(px, my - er * 0.3, er * 0.6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    };
    const showEyes = !(eff === 'village' && K < 0.3 && false);
    if (showEyes && E.fade > 0.2) {
      const er = clamp(R * 0.2, 11, 64); const shock = Math.max(0, 1 - tl / 0.7) * (tl > 0 ? 1 : 0);
      const speakingF = sp && sp.iso === focus;
      let ey = FY; let exx = FX;
      if (eff === 'village') { exx = sx(ff[0]); ey = sy(ff[1]) - clamp(R, 12, 30) * 2.4 - er * 3.2; }
      else if (eff === 'mountain') { ey = FY + Rr * 0.05; }
      else if (eff === 'south') { ey = sy(ff[1] + DY); exx = sx(ff[0]); }
      else { exx = sx(ff[0] + DX); ey = sy(ff[1] + DY); }
      eyes(exx, ey, eff === 'village' ? clamp(er, 12, 30) : er, [Math.sin(t * 0.9) * 0.6, Math.cos(t * 1.3) * 0.3], !!speakingF, shock);
    }
    // vecinos con ojos
    if (E.seg) for (const iso of E.seg.neigh) {
      const nc = CMAP[iso]; if (!nc) continue; const nf = faceOf(nc); const nx = sx(nf[0]), ny = sy(nf[1]);
      if (nx < -40 || nx > W + 40 || ny < -40 || ny > H + 40) continue;
      const er = clamp(nf[2] * s * 0.22, 8, 40); const talking = sp && sp.iso === iso; const sh = tl > 0 ? clamp(1 - (tl - 0.4) / 0.8) : 0;
      const jit = tl > 0 && tl < 1.4 ? Math.sin(t * 45) * 3 * (1 - tl / 1.4) : 0;
      const lk = [clamp((fx2 - nx) / 300, -1, 1), clamp((fy2 - ny) / 300, -1, 1)];
      ctx.save(); ctx.translate(jit, 0); eyes(nx, ny, er, lk, !!talking, Math.max(sh, talking ? 0.2 : 0)); ctx.restore();
    }
    // neutro: Groenlandia se pone verde cuando habla (chiste de Islandia)
    if (eff === 'ice' && sp && sp.iso === 'GL') { const gc = CMAP.GL; setM(MX(0)); ctx.save(); ctx.globalAlpha = 0.55 * Math.abs(Math.sin((t - sp.line.t0) * 5)); ctx.fillStyle = '#2fbf4a'; ctx.fill(useA ? gc.A : gc.B); ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); }
    // ondas de impacto en el reveal
    if (tl >= 0 && tl < 0.9) { ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - tl / 0.9)})`; ctx.lineWidth = 8 * (1 - tl / 0.9) + 1; ctx.beginPath(); ctx.arc(FX, FY, Math.max(10, R * 0.5) + tl * Math.max(300, R * 3), 0, 7); ctx.stroke(); }
  }
  // lineas de velocidad en movimientos rapidos de camara
  const [ax, ay, aw] = camAt(t - 1 / 30); const spd = Math.abs(Math.log(cw / aw)) * 30 + Math.hypot(cx - ax, cy - ay) / cw * 30;
  if (spd > 0.8) { const k = clamp((spd - 0.8) / 2.5) * 0.35; ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { const an = hash('s' + i) * Math.PI * 2, r0 = 380 + hash('r' + i) * 300, l = 120 + hash('l' + i) * 260; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(an) * r0, H / 2 + Math.sin(an) * r0); ctx.lineTo(W / 2 + Math.cos(an) * (r0 + l), H / 2 + Math.sin(an) * (r0 + l)); ctx.stroke(); } }
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,10,25,0.42)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
};

// ---------------- overlays DOM ----------------
const INK = '#0d2338', YEL = '#ffd23f', ORA = '#ff6b3d';
const stroke = (w: number, c = INK) => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'} as any);
const FlagBox: React.FC<{c: string; h: number}> = ({c, h}) => (<img src={staticFile(`wflags/${c.toLowerCase()}.svg`)} style={{height: h, width: h * 1.5, objectFit: 'cover', borderRadius: 6, border: `3px solid ${INK}`, boxShadow: '0 3px 0 rgba(0,0,0,0.3)'}} />);
const curSeg = (t: number) => { let s: any = null; for (const x of SEGS) if (t >= x.t0) s = x; return s; };

const TopBar: React.FC<{t: number}> = ({t}) => {
  const s = SEGS.find((x: any) => t >= x.t0 && t < x.t1); if (!s) return null;
  const a = clamp((t - s.t0) / 0.3) * clamp((s.t1 - t) / 0.15 + 0.5); const n = s.i + 1, tot = T.total;
  return (<div style={{position: 'absolute', left: 560, top: 18, width: 800, background: 'rgba(13,35,56,0.94)', border: `3px solid ${INK}`, borderRadius: 18, padding: '8px 22px 10px', boxShadow: '0 5px 0 rgba(0,0,0,0.3)', opacity: clamp(a)}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}><div style={{fontFamily: 'Lilita', fontSize: 30, color: '#fff', letterSpacing: 1}}>WHAT DOES ITS <span style={{color: YEL}}>NAME</span> MEAN?</div><div style={{fontFamily: 'Fredoka', fontSize: 28, color: YEL}}>{n} / {tot}</div></div>
    <div style={{marginTop: 6, height: 12, background: 'rgba(255,255,255,0.18)', borderRadius: 7, overflow: 'hidden'}}><div style={{width: `${((n - 1 + clamp((t - s.reveal) / (s.t1 - s.reveal))) / tot) * 100}%`, height: '100%', background: `linear-gradient(90deg, ${YEL}, ${ORA})`}} /></div>
  </div>);
};
const SideList: React.FC<{t: number}> = ({t}) => {
  const s = SEGS.find((x: any) => t >= x.t0 && t < x.t1); if (!s) return null; const a = clamp((t - s.t0) / 0.3);
  const next = SEGS.slice(s.i, s.i + 6);
  return (<div style={{position: 'absolute', right: 26, top: 110, width: 290, display: 'flex', flexDirection: 'column', gap: 7, opacity: a}}>
    {next.map((x: any, i: number) => (<div key={x.iso} style={{display: 'flex', alignItems: 'center', gap: 10, background: i === 0 ? 'rgba(255,255,255,0.96)' : 'rgba(13,35,56,0.78)', border: `3px solid ${i === 0 ? YEL : 'transparent'}`, borderRadius: 12, padding: '4px 10px', opacity: 1 - i * 0.13, transform: i === 0 ? `scale(${1 + 0.02 * Math.sin(t * 5)})` : 'none'}}>
      <FlagBox c={x.iso} h={i === 0 ? 30 : 24} /><div style={{fontFamily: 'Lilita', fontSize: i === 0 ? 27 : 21, color: i === 0 ? INK : '#fff', whiteSpace: 'nowrap'}}>{x.name}</div></div>))}
  </div>);
};
const BottomBar: React.FC<{t: number}> = ({t}) => {
  const s = SEGS.find((x: any) => t >= x.t0 && t < x.t1); if (!s) return null; const a = clamp((t - s.t0 - 0.5) / 0.3) * clamp((s.t1 - t) / 0.2);
  const rv = popT(t, s.reveal + 0.05, 0.3);
  return (<div style={{position: 'absolute', left: 28, bottom: 28, display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(13,35,56,0.95)', border: `3px solid ${INK}`, borderRadius: 16, padding: '8px 18px 8px 12px', boxShadow: '0 5px 0 rgba(0,0,0,0.3)', opacity: a, transform: `translateY(${(1 - a) * 30}px)`}}>
    <FlagBox c={s.iso} h={44} />
    <div><div style={{fontFamily: 'Lilita', fontSize: 34, color: '#fff', lineHeight: 1}}>{s.name.toUpperCase()}</div><div style={{fontFamily: 'Fredoka', fontSize: 18, color: '#bfe8ff', marginTop: 2}}>{s.etym}</div></div>
    <div style={{fontFamily: 'Fredoka', fontSize: 18, color: 'rgba(255,255,255,0.65)', letterSpacing: 2, marginLeft: 6}}>MEANS</div>
    <div style={{fontFamily: 'Lilita', fontSize: 34, color: INK, background: YEL, borderRadius: 10, padding: '2px 16px', transform: `scale(${back(rv)})`, opacity: rv, minWidth: rv > 0 ? undefined : 0}}>{s.meaning}</div>
  </div>);
};
const Reveal: React.FC<{t: number}> = ({t}) => {
  const s = SEGS.find((x: any) => t >= x.t0 && t < x.t1); if (!s) return null; const tl = t - s.reveal; if (tl < 0 || tl > 2.4) return null;
  const u = back(popT(t, s.reveal + 0.05, 0.4)); const o = clamp((2.4 - tl) / 0.3); const big = s.meaning.length > 14 ? 88 : s.meaning.length > 9 ? 108 : 134;
  return (<div style={{position: 'absolute', left: 60, top: 130, width: 900, opacity: o}}>
    <div style={{position: 'absolute', left: 200, top: 60, width: 900, height: 900, marginLeft: -450, marginTop: -450, background: 'repeating-conic-gradient(rgba(255,255,255,0.28) 0deg 9deg, rgba(255,255,255,0) 9deg 22deg)', borderRadius: '50%', transform: `rotate(${t * 22}deg) scale(${u})`, WebkitMaskImage: 'radial-gradient(circle, #000 20%, transparent 68%)'}} />
    <div style={{position: 'relative', transform: `scale(${u}) rotate(-3deg)`, transformOrigin: 'left center'}}>
      <div style={{fontFamily: 'Lilita', fontSize: big, color: '#fff', lineHeight: 1, ...stroke(16), textShadow: '0 10px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>{s.meaning}</div>
      <div style={{display: 'inline-block', marginTop: 8, fontFamily: 'Lilita', fontSize: 34, color: '#fff', background: '#e63946', border: `4px solid ${INK}`, borderRadius: 10, padding: '2px 16px', transform: 'rotate(1deg)'}}>{s.etym}</div>
    </div></div>);
};
const Bubbles: React.FC<{t: number}> = ({t}) => {
  const out: React.ReactNode[] = []; const [cx, cy, cw] = camAt(t); const s = W / cw;
  for (const sg of SEGS) for (const l of sg.lines) {
    if (!l.iso || t < l.t0 - 0.05 || t >= l.t1 + 0.35) continue;
    const c = CMAP[l.iso]; if (!c) continue; const f = faceOf(c); const R = f[2] * s;
    let px = (f[0] - cx) * s + W / 2, py = (f[1] - cy) * s + H / 2;
    if (sg.eff === 'village' && l.iso === 'CA') py -= 90; else if (sg.eff === 'south' && l.iso === 'AU') py += 0;
    const u = back(popT(t, l.t0, 0.25)) * clamp((l.t1 + 0.35 - t) / 0.25);
    const bw = Math.min(520, 120 + l.text.length * 15); const top = clamp(py - clamp(R * 1.7, 90, 260) - 120, 150, H - 360);
    const left = clamp(px - bw / 2, 36, W - bw - 330);
    out.push(<div key={l.key} style={{position: 'absolute', left, top, width: bw, transform: `scale(${u})`, transformOrigin: `${clamp(px - left, 20, bw - 20)}px 100%`}}>
      <div style={{background: '#fff', border: `4px solid ${INK}`, borderRadius: 22, padding: '10px 16px 12px', boxShadow: '0 6px 0 rgba(0,0,0,0.3)', display: 'flex', alignItems: 'flex-start', gap: 12}}>
        <FlagBox c={l.iso === 'US' && sg.iso === 'CA' ? 'US' : l.iso} h={26} /><div style={{fontFamily: 'Fredoka', fontSize: 30, color: INK, lineHeight: 1.12}}>{l.text}</div></div>
      <div style={{position: 'absolute', left: clamp(px - left - 14, 16, bw - 44), bottom: -22, width: 0, height: 0, borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: `24px solid ${INK}`}} />
      <div style={{position: 'absolute', left: clamp(px - left - 10, 20, bw - 40), bottom: -14, width: 0, height: 0, borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: '18px solid #fff'}} />
    </div>);
  }
  return <>{out}</>;
};
const HookOv: React.FC<{t: number}> = ({t}) => {
  const h = T.hook; if (t >= h.t1 + 0.1) return null; const out: React.ReactNode[] = [];
  const L = h.lines; const t0 = L[0].t0, t1 = L[0].t1 + 0.9;
  if (t < t1) { const u = back(popT(t, 0.1, 0.45)); const o = clamp((t1 - t) / 0.3);
    out.push(<div key="ti" style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{textAlign: 'center', transform: `scale(${u}) rotate(-1.5deg)`, fontFamily: 'Lilita', fontSize: 98, color: '#fff', lineHeight: 1.02, ...stroke(16), textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>WHAT IF EVERY<br />COUNTRY WAS <span style={{color: YEL}}>ITS NAME?</span></div></div>); }
  const labs: any = {IN: ['INDIA', 'A RIVER'], IS: ['ICELAND', 'ICE LAND'], CA: ['CANADA', 'A VILLAGE']};
  for (const e of h.effs) if (t >= e.t0 + 0.1 && t < e.t1 + 0.1) { const u = back(popT(t, e.t0 + 0.4, 0.35)); const o = clamp((e.t1 + 0.1 - t) / 0.2); const lb = labs[e.iso];
    out.push(<div key={e.iso} style={{position: 'absolute', left: 60, top: 110, opacity: o, transform: `scale(${u}) rotate(-3deg)`, transformOrigin: 'left center'}}><div style={{fontFamily: 'Lilita', fontSize: 108, color: '#fff', lineHeight: 1, ...stroke(15), textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>{lb[0]}</div><div style={{display: 'inline-block', fontFamily: 'Lilita', fontSize: 52, color: INK, background: YEL, border: `4px solid ${INK}`, borderRadius: 12, padding: '0 18px', marginTop: 6}}>= {lb[1]}</div></div>); }
  const l4 = L[4]; if (t >= l4.t0 + 2.2 && t < h.t1 + 0.1) { const u = back(popT(t, l4.t0 + 2.2, 0.3)); out.push(<div key="go" style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${u}) rotate(${Math.sin(t * 20) * 1.5}deg)`}}><div style={{fontFamily: 'Lilita', fontSize: 170, color: YEL, ...stroke(20), textShadow: '0 12px 0 rgba(0,0,0,0.35)'}}>LET'S GO!</div></div>); }
  return <>{out}</>;
};
const SubOv: React.FC<{t: number}> = ({t}) => {
  const s = T.sub; if (!s || t < s.t0 || t >= s.t1 + 0.15) return null; const u = back(popT(t, s.t0, 0.3)) * clamp((s.t1 + 0.15 - t) / 0.2); const done = t > s.t0 + 1.4;
  return (<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(8,20,40,0.35)'}}>
    <div style={{transform: `scale(${u})`, textAlign: 'center'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 70, color: '#fff', ...stroke(12), marginBottom: 18}}>ENJOYING THE TRIP?</div>
      <div style={{display: 'inline-block', fontFamily: 'Lilita', fontSize: 78, color: '#fff', background: done ? '#3a3f47' : '#e62117', border: `5px solid ${INK}`, borderRadius: 18, padding: '6px 44px', boxShadow: '0 8px 0 rgba(0,0,0,0.35)', transform: `scale(${done ? 1 : 1 + 0.04 * Math.sin(t * 12)})`}}>{done ? 'SUBSCRIBED' : 'SUBSCRIBE'}</div>
      <div style={{fontFamily: 'Fredoka', fontSize: 40, color: YEL, ...stroke(8), marginTop: 18}}>10 MORE COUNTRIES TO GO</div>
    </div></div>);
};
const CloseOv: React.FC<{t: number}> = ({t}) => {
  const c = T.close; if (t < c.t0 - 0.2) return null; const u = back(popT(t, c.t0, 0.35));
  return (<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(8,20,40,0.35)'}}>
    <div style={{transform: `scale(${u}) rotate(-2deg)`, textAlign: 'center', fontFamily: 'Lilita', fontSize: 104, color: '#fff', lineHeight: 1.03, ...stroke(16), textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>WHAT WOULD<br /><span style={{color: YEL}}>YOUR</span> COUNTRY<br />TURN INTO?</div>
  </div>);
};

export const Names2: React.FC = () => {
  const frame = useCurrentFrame(); const t = frame / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current; if (!c) return; const x = c.getContext('2d'); if (x) drawMap(x, t); }, [t]);
  return (<AbsoluteFill style={{background: '#17508f'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <TopBar t={t} /><SideList t={t} /><BottomBar t={t} /><Reveal t={t} /><Bubbles t={t} /><HookOv t={t} /><SubOv t={t} /><CloseOv t={t} />
  </AbsoluteFill>);
};
