// Who Would Rule the Moon? V4 (V3 + Jordi's V4 fixes: no Earth intro, smoothed faces, full outlines, whole flags) — flat cartoon Moon with a face that unwraps into an organic rectangular map,
// seas as dead zones, buildings that grow everywhere, rocket strikes, unions, top-5 count.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import DJ from './hw/usbr.json';

const fh = delayRender('usbr-assets');
const loadImg = (src: string) => new Promise<HTMLImageElement>((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(im); im.src = src; });
let MAPIMG: HTMLImageElement | null = null;
const VFLAG: Record<string, HTMLCanvasElement> = {};
const VURL: Record<string, string> = {};
const MCOL: Record<string, string> = {};
const drawCover = (ctx: CanvasRenderingContext2D, img: any, x: number, y: number, w: number, h: number) => { if (!img) return; const iw = img.width, ih = img.height; const sc = Math.max(w / iw, h / ih); ctx.drawImage(img, x + (w - iw * sc) / 2, y + (h - ih * sc) / 2, iw * sc, ih * sc); };
const drawFit = (ctx: CanvasRenderingContext2D, img: any, x: number, y: number, w: number, h: number) => {
  if (!img) return; const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height; if (!iw || !ih || w <= 0 || h <= 0) return;
  const A = w / h, F = iw / ih; const r = Math.max(1 / 1.8, Math.min(1.8, A / F)); const G = F * r;
  let dw: number, dh: number; if (G > A) { dh = h; dw = h * G; } else { dw = w; dh = w / G; }
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
};
const toCanvas = (im: HTMLImageElement) => { const c = document.createElement('canvas'); c.width = 500; c.height = 300; const x = c.getContext('2d')!; if (im.width) x.drawImage(im, 0, 0, 500, 300); return c; };
const avgCol = (c: HTMLCanvasElement) => { const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; const cnt: Record<string, number> = {}; for (let i = 0; i < d.length; i += 4 * 37) { const k = ((d[i] >> 5) << 6) | ((d[i + 1] >> 5) << 3) | (d[i + 2] >> 5); cnt[k] = (cnt[k] || 0) + 1; } const k = +Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0]; const r = ((k >> 6) & 7) * 32 + 16, g = ((k >> 3) & 7) * 32 + 16, b = (k & 7) * 32 + 16; return `rgb(${r},${g},${b})`; };
const STATES: string[] = (DJ as any).countries.map((c: any) => c.c).filter((c: string) => c !== 'NEU');
const makeNE = () => { const c = document.createElement('canvas'); c.width = 500; c.height = 300; const x = c.getContext('2d')!;
  x.fillStyle = '#123a7a'; x.fillRect(0, 0, 500, 300); x.fillStyle = '#ffffff'; x.fillRect(0, 120, 500, 60); x.fillStyle = '#c8102e'; x.fillRect(0, 135, 500, 30);
  x.beginPath(); x.arc(250, 150, 92, 0, Math.PI * 2); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 10; x.strokeStyle = '#0b2350'; x.stroke();
  x.fillStyle = '#1e7a34'; x.beginPath(); x.moveTo(250, 78); x.lineTo(300, 190); x.lineTo(200, 190); x.closePath(); x.fill(); x.fillStyle = '#6b3d1f'; x.fillRect(240, 190, 20, 28);
  for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + k * Math.PI / 3; const sx = 250 + Math.cos(a) * 125, sy = 150 + Math.sin(a) * 125; x.beginPath(); for (let i = 0; i < 10; i++) { const aa = -Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? 7 : 16; x.lineTo(sx + Math.cos(aa) * rr, sy + Math.sin(aa) * rr); } x.closePath(); x.fillStyle = '#ffd23f'; x.fill(); }
  VFLAG.NEU = c; VURL.NEU = c.toDataURL('image/png'); MCOL.NEU = '#123a7a'; };
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load().then((f) => document.fonts.add(f)),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load().then((f) => document.fonts.add(f)),
  loadImg(staticFile('usbr/usmap.jpg')).then((i) => { MAPIMG = i; }),
  ...STATES.map((s) => loadImg(staticFile(`usflags/${s}.svg`)).then((im) => { const c = toCanvas(im); VFLAG[s] = c; MCOL[s] = avgCol(c); })),
]).then(() => { makeNE(); continueRender(fh); }).catch(() => continueRender(fh));

const D: any = DJ;
const W = 1920, H = 1080;
const OX = D.OX, OY = D.OY, MW = D.MW, MH = D.MH;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eOut = (u: number) => 1 - Math.pow(1 - u, 3);
const back = (u: number) => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
const CT: any[] = D.countries; const NC = CT.length;
const COLP: string[] = CT.map(() => '#888'); const COL = new Proxy(COLP, {get: (a: any, k: any) => (typeof k === 'string' && /^\d+$/.test(k) ? (MCOL[CT[+k].c] || '#888') : a[k])}) as any as string[];
const FLAG = (c: number): any => VFLAG[CT[c].c];
const ISL: number[] = D.isl;
const POLYS: number[][][] = D.polys; const NCELL = POLYS.length;
const TL: number[][][] = D.tl; const EDGES: number[][] = D.edges; const CEN: number[][] = D.cen;
const T0 = 0; const IN = {settle: 0};
const ADJ: number[][] = Array.from({length: NCELL}, () => []);
for (const e of EDGES) { if (!ADJ[e[0]].includes(e[1])) { ADJ[e[0]].push(e[1]); ADJ[e[1]].push(e[0]); } }
const CST: number[] = D.cst;
const CEDGES: number[][] = D.cedges; const FTR: Record<string, [number, number[]][]> = D.ftr; const OHZ: number = D.ohz;
const trackAt = (c: number, t: number): number[] | null => {
  const segs = FTR[String(c)]; if (!segs) return null;
  for (const [s0, a] of segs) { const n = a.length / 7; const u = (t - s0) * OHZ; if (u < 0 || u > n - 1 + 0.6) continue;
    const k = Math.min(n - 1, Math.floor(u)), k2 = Math.min(n - 1, k + 1), f = clamp(u - k); const o: number[] = [];
    for (let q = 0; q < 7; q++) o.push(a[k * 7 + q] + (a[k2 * 7 + q] - a[k * 7 + q]) * f); return o; }
  return null;
};
const FADE = 0.55;
const LASTBOX: Record<number, number[]> = {};
// smoothed flag box from the track (centred moving average computed in build5.py); remembered after a country disappears
const flagBox = (c: number, t: number, live: number[] | null): number[] | null => {
  const tr = trackAt(c, t); if (tr) { const b = [tr[3], tr[4], tr[5], tr[6]]; LASTBOX[c] = b; return b; }
  if (live && live[2] > live[0]) { const cx = (live[0] + live[2]) / 2, cy = (live[1] + live[3]) / 2, hw = Math.max(28, (live[2] - live[0]) / 2), hh = Math.max(19, (live[3] - live[1]) / 2); return [cx - hw, cy - hh, cx + hw, cy + hh]; }
  return LASTBOX[c] || null;
};
const CBX = POLYS.map((pl) => [Math.min(...pl.map((p) => p[0])), Math.min(...pl.map((p) => p[1])), Math.max(...pl.map((p) => p[0])), Math.max(...pl.map((p) => p[1]))]);
const mkPath = (pts: number[][], close = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x + OX, y + OY) : p.moveTo(x + OX, y + OY))); if (close) p.closePath(); return p; };
const DOM = typeof Path2D !== 'undefined' ? mkPath(D.dom) : (null as any);
const COAST = typeof Path2D !== 'undefined' ? (() => { const p = new Path2D(); for (const r of D.coast as number[][][]) p.addPath(mkPath(r)); return p; })() : (null as any);
const interior = (own: Int16Array) => {
  const dist = new Int16Array(NCELL).fill(-1); const q: number[] = [];
  for (let i = 0; i < NCELL; i++) { if (own[i] < 0) continue; let edge = ADJ[i].length < 3 || CST[i] === 1; for (const j of ADJ[i]) if (own[j] !== own[i]) { edge = true; break; } if (edge) { dist[i] = 0; q.push(i); } }
  for (let h = 0; h < q.length; h++) { const i = q[h]; for (const j of ADJ[i]) if (own[j] === own[i] && dist[j] < 0) { dist[j] = dist[i] + 1; q.push(j); } }
  const best = new Int32Array(NC).fill(-1);
  for (let i = 0; i < NCELL; i++) { const o = own[i]; if (o < 0) continue; if (best[o] < 0 || dist[i] > dist[best[o]] || (dist[i] === dist[best[o]] && hash(i) > hash(best[o]))) best[o] = i; }
  return {best, dist};
};

// ---------- camera (kept over the landmass) ----------
const camAt = (t: number) => {
  const K = D.cam as number[][]; let st = {x: K[0][1], y: K[0][2], s: K[0][3]};
  for (let i = 1; i < K.length; i++) {
    const [t0, x, y, s, dur] = K[i]; if (t < t0) break;
    const u = dur > 0 ? ease(clamp((t - t0) / dur)) : 1;
    st = {x: st.x + (x - st.x) * u, y: st.y + (y - st.y) * u, s: Math.exp(Math.log(st.s) + (Math.log(s) - Math.log(st.s)) * u)};
  }
  // gentle drift so a held shot is never frozen
  const dk = clamp((t - IN.settle) / 3); // slow breathing camera: a held shot is never frozen
  const s = st.s * (1 + dk * (0.02 * Math.sin(t * 0.31) + 0.008 * Math.sin(t * 0.83))); let cx = st.x + dk * 10 * Math.sin(t * 0.19), cy = st.y + dk * 6 * Math.cos(t * 0.15);
  if (s > 1.02) {
    const hw = W / 2 / s, hh = H / 2 / s;
    cx = clamp(cx, OX - 260 + hw, OX + MW + 260 - hw); cy = clamp(cy, OY - 160 + hh, OY + MH + 160 - hh);
    if (2 * hw > MW + 60) cx = OX + MW / 2; if (2 * hh > MH + 60) cy = OY + MH / 2;
  } else { cx = OX + MW / 2 + (cx - OX - MW / 2) * 0.2; cy = OY + MH / 2 + (cy - OY - MH / 2) * 0.2; }
  return {cx, cy, s};
};
const toScr = (cam: any, x: number, y: number) => [(x - cam.cx) * cam.s + W / 2, (y - cam.cy) * cam.s + H / 2];

// ---------- ownership ----------
let CELLP: Path2D[] | null = null;
const cellP = () => { if (!CELLP) CELLP = POLYS.map((pl) => mkPath(pl)); return CELLP; };
const WG: number[] = D.w;
const DEL: Record<string, number> = {}; for (const [c, q, d] of (D.tdl as number[][])) DEL[c + '_' + q] = d;
const ETL: number[][] = TL.map((tl, i) => tl.map((e, q) => { let te = e[0] + (DEL[i + '_' + q] || 0); if (q + 1 < tl.length) te = Math.min(te, tl[q + 1][0] - 0.01); return te; }));
const ownerAt = (t: number) => {
  const own = new Int16Array(NCELL).fill(-1); const since = new Float32Array(NCELL); const prev = new Int16Array(NCELL).fill(-1);
  for (let i = 0; i < NCELL; i++) { const tl = TL[i], et = ETL[i]; for (let q = 0; q < tl.length; q++) { if (et[q] <= t) { prev[i] = own[i]; own[i] = tl[q][1]; since[i] = et[q]; } else break; } }
  return {own, since, prev};
};
const shareOf = (own: Int16Array) => { const s = new Float64Array(NC); let tot = 0; for (let i = 0; i < NCELL; i++) if (own[i] >= 0) { s[own[i]] += WG[i]; tot += WG[i]; } return {s, tot}; };

const drawFace = (ctx: CanvasRenderingContext2D, x: number, y: number, e: number, t: number, angry: boolean, c: number) => {
  const blink = ((t + c * 0.7) % 4.3) < 0.12 ? 0.15 : 1; const gap = e * 0.95;
  for (const sgn of [-1, 1]) {
    const ex = x + sgn * gap * 0.8, ey = y; const ry = e * 0.8 * blink;
    ctx.beginPath(); ctx.ellipse(ex, ey, e * 0.55, ry, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = Math.max(2, e * 0.13); ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.save(); ctx.clip(); const pr = e * 0.3; const lk = Math.sin(t * 0.7 + c) * e * 0.12; ctx.beginPath(); ctx.arc(ex + lk, ey + e * 0.08, pr, 0, Math.PI * 2); ctx.fillStyle = '#111'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + lk - pr * 0.35, ey - pr * 0.3, pr * 0.32, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
    if (angry) { ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2.5, e * 0.18); ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.moveTo(ex - sgn * e * 0.55, ey - e * 1.05); ctx.lineTo(ex + sgn * e * 0.4, ey - e * 0.7); ctx.stroke(); }
  }
};
const drawCrown = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-30, 10); ctx.lineTo(-34, -22); ctx.lineTo(-15, -4); ctx.lineTo(0, -30); ctx.lineTo(15, -4); ctx.lineTo(34, -22); ctx.lineTo(30, 10); ctx.closePath();
  ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.stroke();
  for (const [cx, cy] of [[-34, -22], [0, -30], [34, -22]]) { ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fillStyle = '#e53935'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke(); }
  ctx.restore();
};

// ---------- buildings (isometric cartoon models) ----------
const shade = (hex: string, f: number) => { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; const m = (v: number) => Math.round(clamp(f > 0 ? v + (255 - v) * f : v * (1 + f), 0, 255)); return `rgb(${m(r)},${m(g)},${m(b)})`; };
const isoBox = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, d: number, h: number, top: string, left: string, right: string) => {
  // footprint diamond centred at (x,y); w along +x-axis, d along +y-axis (iso 2:1)
  const ax = w * 0.5, ay = w * 0.25, bx = d * 0.5, by = d * 0.25;
  const T = [[x, y - ay - by - h], [x + ax, y - by - h + ay - ay], [x + ax - bx, y + ay - by - h + by], [x - bx, y + by - h - ay + ay]];
  // left face
  ctx.beginPath(); ctx.moveTo(x - bx, y - ay + by); ctx.lineTo(x + ax - bx, y + by); ctx.lineTo(x + ax - bx, y + by - h); ctx.lineTo(x - bx, y - ay + by - h); ctx.closePath(); ctx.fillStyle = left; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + ax - bx, y + by); ctx.lineTo(x + ax, y); ctx.lineTo(x + ax, y - h); ctx.lineTo(x + ax - bx, y + by - h); ctx.closePath(); ctx.fillStyle = right; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - bx, y - ay + by - h); ctx.lineTo(x, y - ay - h); ctx.lineTo(x + ax, y - h); ctx.lineTo(x + ax - bx, y + by - h); ctx.closePath(); ctx.fillStyle = top; ctx.fill(); ctx.stroke();
  return T;
};
const drawBuilding = (ctx: CanvasRenderingContext2D, X: number, Y: number, S: number, type: number, col: string, grow: number, t: number, seed: number) => {
  // S = footprint size in px. grow 0..1 reveals the model bottom-up behind scaffolding
  ctx.save(); ctx.translate(X, Y);
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1, S * 0.06); ctx.strokeStyle = '#1b1b22';
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(S * 0.08, S * 0.1, S * 0.62, S * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  const Hm = S * 1.4; const reveal = clamp(grow * 1.15);
  ctx.save(); ctx.beginPath(); ctx.rect(-S * 2, Hm * (1 - reveal) - Hm * 1.3 + S * 0.35, S * 4, Hm * 2.2); ctx.clip();
  const light = shade(col, 0.35), dark = shade(col, -0.3);
  if (type === 0) { // house with a red roof
    isoBox(ctx, 0, S * 0.12, S * 0.9, S * 0.8, S * 0.5, '#f4efe4', '#c9c0ad', '#ddd5c4');
    ctx.beginPath(); ctx.moveTo(-S * 0.42, -S * 0.42); ctx.lineTo(-S * 0.02, -S * 0.95); ctx.lineTo(S * 0.42, -S * 0.42); ctx.lineTo(S * 0.42, -S * 0.32); ctx.lineTo(-S * 0.42, -S * 0.32); ctx.closePath(); ctx.fillStyle = '#c0392b'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7fd0ff'; ctx.fillRect(-S * 0.25, -S * 0.2, S * 0.16, S * 0.14); ctx.strokeRect(-S * 0.25, -S * 0.2, S * 0.16, S * 0.14);
    ctx.fillStyle = col; ctx.fillRect(S * 0.08, -S * 0.22, S * 0.16, S * 0.26); ctx.strokeRect(S * 0.08, -S * 0.22, S * 0.16, S * 0.26);
  } else if (type === 1) { // rocket launch pad
    isoBox(ctx, 0, S * 0.15, S * 1.1, S * 1.1, S * 0.14, '#8d939e', '#5f646d', '#767b85');
    ctx.fillStyle = '#e0a12a'; ctx.fillRect(S * 0.2, -S * 1.05, S * 0.08, S * 1.1); ctx.strokeRect(S * 0.2, -S * 1.05, S * 0.08, S * 1.1);
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(S * 0.2, -S * 0.95 + k * S * 0.25); ctx.lineTo(S * 0.06, -S * 0.85 + k * S * 0.25); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-S * 0.06, -S * 1.25); ctx.quadraticCurveTo(S * 0.1, -S * 1.05, S * 0.08, -S * 0.75); ctx.lineTo(S * 0.08, -S * 0.05); ctx.lineTo(-S * 0.2, -S * 0.05); ctx.lineTo(-S * 0.2, -S * 0.75); ctx.quadraticCurveTo(-S * 0.22, -S * 1.05, -S * 0.06, -S * 1.25); ctx.closePath();
    ctx.fillStyle = '#f7f7f4'; ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-S * 0.2, -S * 0.42, S * 0.28, S * 0.16); ctx.strokeRect(-S * 0.2, -S * 0.42, S * 0.28, S * 0.16);
    ctx.beginPath(); ctx.moveTo(-S * 0.06, -S * 1.25); ctx.quadraticCurveTo(S * 0.06, -S * 1.12, S * 0.07, -S * 1.0); ctx.lineTo(-S * 0.19, -S * 1.0); ctx.quadraticCurveTo(-S * 0.18, -S * 1.12, -S * 0.06, -S * 1.25); ctx.fillStyle = '#e53935'; ctx.fill(); ctx.stroke();
  } else if (type === 2) { // habitat module (lying cylinder)
    isoBox(ctx, 0, S * 0.12, S * 1.2, S * 0.7, S * 0.1, '#cfd3da', '#9aa0ab', '#b5bac3');
    ctx.beginPath(); ctx.moveTo(-S * 0.55, -S * 0.25); ctx.lineTo(S * 0.35, -S * 0.02 - S * 0.25); ctx.arc(S * 0.35, -S * 0.27 + S * 0.25 - S * 0.25, S * 0.25, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-S * 0.55, S * 0.25 - S * 0.25 + S * 0.0); ctx.closePath();
    ctx.beginPath(); ctx.rect(-S * 0.55, -S * 0.55, S * 0.95, S * 0.5); ctx.fillStyle = '#eef1f5'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(S * 0.4, -S * 0.3, S * 0.12, S * 0.25, 0, 0, Math.PI * 2); ctx.fillStyle = '#c9d0da'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = col; ctx.fillRect(-S * 0.55, -S * 0.36, S * 0.95, S * 0.1); ctx.strokeRect(-S * 0.55, -S * 0.36, S * 0.95, S * 0.1);
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-S * 0.38 + k * S * 0.24, -S * 0.46, S * 0.05, 0, Math.PI * 2); ctx.fillStyle = (Math.floor(t * 2 + seed + k) % 5) ? '#ffe27a' : '#7fd0ff'; ctx.fill(); ctx.stroke(); }
  } else if (type === 3) { // mining rig / drill
    isoBox(ctx, 0, S * 0.15, S * 1.0, S * 1.0, S * 0.1, '#9b8b74', '#6e604d', '#84745f');
    ctx.beginPath(); ctx.moveTo(-S * 0.35, -S * 0.02); ctx.lineTo(0, -S * 1.15); ctx.lineTo(S * 0.35, -S * 0.02); ctx.moveTo(0, -S * 1.15); ctx.lineTo(0, -S * 0.02); ctx.lineWidth = Math.max(1.4, S * 0.08); ctx.strokeStyle = '#3a3a44'; ctx.stroke();
    ctx.lineWidth = Math.max(1, S * 0.06); ctx.strokeStyle = '#1b1b22';
    const bob = Math.sin(t * 6 + seed) * S * 0.08; ctx.fillStyle = col; ctx.fillRect(-S * 0.12, -S * 0.75 + bob, S * 0.24, S * 0.3); ctx.strokeRect(-S * 0.12, -S * 0.75 + bob, S * 0.24, S * 0.3);
    ctx.beginPath(); ctx.moveTo(-S * 0.05, -S * 0.45 + bob); ctx.lineTo(0, -S * 0.15 + bob); ctx.lineTo(S * 0.05, -S * 0.45 + bob); ctx.fillStyle = '#ddd'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(S * 0.45, S * 0.1, S * 0.22, S * 0.12, 0, Math.PI, 0); ctx.fillStyle = '#5d6b7a'; ctx.fill(); ctx.stroke();
  } else if (type === 4) { // radar dish
    isoBox(ctx, 0, S * 0.12, S * 0.8, S * 0.8, S * 0.25, '#cfd3da', '#9aa0ab', '#b5bac3');
    ctx.fillStyle = '#6b707a'; ctx.fillRect(-S * 0.05, -S * 0.6, S * 0.1, S * 0.5); ctx.strokeRect(-S * 0.05, -S * 0.6, S * 0.1, S * 0.5);
    const a = Math.sin(t * 0.8 + seed) * 0.6; ctx.save(); ctx.translate(0, -S * 0.7); ctx.rotate(-0.5 + a * 0.3); ctx.scale(Math.cos(a) * 0.7 + 0.3, 1);
    ctx.beginPath(); ctx.ellipse(0, 0, S * 0.5, S * 0.32, 0, 0, Math.PI * 2); ctx.fillStyle = '#f2f4f7'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, S * 0.3, S * 0.18, 0, 0, Math.PI * 2); ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, S * 0.08); ctx.stroke();
    ctx.restore(); ctx.beginPath(); ctx.arc(0, -S * 0.7, S * 0.06, 0, Math.PI * 2); ctx.fillStyle = (Math.floor(t * 3 + seed) % 2) ? '#ff4d4d' : '#ffd23f'; ctx.fill();
  } else { // solar station
    for (let k = 0; k < 3; k++) {
      const px = -S * 0.5 + k * S * 0.42, py = S * 0.05 - k * S * 0.08;
      ctx.fillStyle = '#6b707a'; ctx.fillRect(px - S * 0.03, py - S * 0.28, S * 0.06, S * 0.28);
      ctx.beginPath(); ctx.moveTo(px - S * 0.22, py - S * 0.28); ctx.lineTo(px + S * 0.18, py - S * 0.42); ctx.lineTo(px + S * 0.26, py - S * 0.2); ctx.lineTo(px - S * 0.14, py - S * 0.06); ctx.closePath();
      ctx.fillStyle = '#2f5fd0'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px - S * 0.02, py - S * 0.35); ctx.lineTo(px + S * 0.06, py - S * 0.13); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = Math.max(0.8, S * 0.03); ctx.stroke(); ctx.lineWidth = Math.max(1, S * 0.06); ctx.strokeStyle = '#1b1b22';
    }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(S * 0.5, -S * 0.05, S * 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
  // scaffolding + dust while it is being built
  if (grow < 1) {
    const sa = 1 - clamp((grow - 0.75) / 0.25);
    ctx.globalAlpha = sa; ctx.strokeStyle = '#d99a2b'; ctx.lineWidth = Math.max(1, S * 0.05);
    const top = -Hm * clamp(grow * 1.2) + S * 0.2;
    for (const sx of [-0.55, 0.55]) { ctx.beginPath(); ctx.moveTo(sx * S, S * 0.2); ctx.lineTo(sx * S, top); ctx.stroke(); }
    for (let yy = S * 0.2; yy > top; yy -= S * 0.3) { ctx.beginPath(); ctx.moveTo(-0.55 * S, yy); ctx.lineTo(0.55 * S, yy - S * 0.15); ctx.stroke(); }
    ctx.globalAlpha = 1;
    for (let k = 0; k < 5; k++) { const u = clamp(grow * 1.4 - k * 0.08); if (u <= 0 || u >= 1) continue; const ang = hash(seed * 7 + k) * Math.PI * 2;
      ctx.globalAlpha = 0.55 * (1 - u); ctx.fillStyle = '#d8d2c4'; ctx.beginPath(); ctx.arc(Math.cos(ang) * S * 0.7 * u, S * 0.15 + Math.sin(ang) * S * 0.25 * u, S * (0.12 + 0.25 * u), 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
};
const BLD: number[][] = D.bld; const STRK: number[][] = D.strk;
const WALLS: number[][] = D.walls; const TROOP: number[][] = D.troop;
const WUP = (D.wunits as number[][][]).map((pls) => { let len = 0, mx = 0, my = 0, n = 0; const p = typeof Path2D !== 'undefined' ? new Path2D() : (null as any);
  for (const pl of pls) { for (let q = 0; q + 1 < pl.length; q += 2) { if (p) (q ? p.lineTo(pl[q] + OX, pl[q + 1] + OY) : p.moveTo(pl[q] + OX, pl[q + 1] + OY)); mx += pl[q]; my += pl[q + 1]; n++; if (q + 3 < pl.length) len += Math.hypot(pl[q + 2] - pl[q], pl[q + 3] - pl[q + 1]); } }
  return {p, pls, len: len || 1, mx: mx / (n || 1), my: my / (n || 1)}; });
const explosion = (ctx: CanvasRenderingContext2D, X: number, Y: number, u: number, R: number) => {
  if (u < 0 || u > 1) return;
  const r = R * (0.3 + 0.9 * eOut(u)); ctx.globalAlpha = 1 - u;
  const g = ctx.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.35, '#ffb21e'); g.addColorStop(0.7, 'rgba(230,70,20,0.85)'); g.addColorStop(1, 'rgba(120,30,10,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2); ctx.fill();
  if (u > 0.25) { ctx.globalAlpha = 0.5 * (1 - u); ctx.fillStyle = '#4a4a52'; ctx.beginPath(); ctx.arc(X + r * 0.2, Y - r * 0.5 * u, r * 0.55, 0, Math.PI * 2); ctx.fill(); }
  // shockwave ring + debris
  ctx.globalAlpha = 0.7 * (1 - u); ctx.strokeStyle = '#fff2c4'; ctx.lineWidth = Math.max(1, R * 0.08 * (1 - u)); ctx.beginPath(); ctx.arc(X, Y, R * (0.4 + 1.3 * eOut(u)), 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1 - u; ctx.fillStyle = '#3b3530';
  for (let k = 0; k < 6; k++) { const a = k * 1.047 + X * 0.01; const d = R * 1.1 * eOut(u); ctx.beginPath(); ctx.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.7 - R * 0.6 * u * (1 - u) * 4, Math.max(1, R * 0.07), 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
};

// ---------- main draw ----------
const drawAll = (ctx: CanvasRenderingContext2D, t: number) => {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const cam = camAt(t);
  ctx.fillStyle = '#3c8fd6'; ctx.fillRect(0, 0, W, H);
  const mapA = 1;
  // ---------------- moon map ----------------
  ctx.save(); ctx.globalAlpha = mapA; ctx.setTransform(cam.s, 0, 0, cam.s, W / 2 - cam.cx * cam.s, H / 2 - cam.cy * cam.s);
  if (MAPIMG) ctx.drawImage(MAPIMG, OX, OY, MW, MH);
  const {own, since, prev} = ownerAt(t); const CP = cellP();
  const rankCard = (D.cards as any[]).find((c) => c.k === 'rank' && t >= c.t0 && t < c.t1);
  const paths: (Path2D | null)[] = new Array(NC).fill(null); const fresh = new Path2D(); let nf = 0;
  const BB = Array.from({length: NC}, () => [1e9, 1e9, -1e9, -1e9]);
  const ipath: Record<string, Path2D> = {}; const ibb: Record<string, number[]> = {};
  for (let i = 0; i < NCELL; i++) { const o = own[i]; if (o < 0) continue; if (!paths[o]) paths[o] = new Path2D(); paths[o]!.addPath(CP[i]);
    if (ISL[i] > 0) { const key = o + '_' + ISL[i]; if (!ipath[key]) { ipath[key] = new Path2D(); ibb[key] = [1e9, 1e9, -1e9, -1e9]; } ipath[key].addPath(CP[i]); const q = ibb[key], cb = CBX[i]; q[0] = Math.min(q[0], cb[0]); q[1] = Math.min(q[1], cb[1]); q[2] = Math.max(q[2], cb[2]); q[3] = Math.max(q[3], cb[3]); } if (t - since[i] < 0.3) { fresh.addPath(CP[i]); nf++; }
    const b = BB[o], cb = CBX[i]; if (cb[0] < b[0]) b[0] = cb[0]; if (cb[1] < b[1]) b[1] = cb[1]; if (cb[2] > b[2]) b[2] = cb[2]; if (cb[3] > b[3]) b[3] = cb[3]; }
  for (let c = 0; c < NC; c++) {
    const P = paths[c]; if (!P) continue; const fb = flagBox(c, t, BB[c]); const fl = FLAG(c);
    ctx.save(); ctx.clip(P); ctx.fillStyle = COL[c]; ctx.fillRect(BB[c][0] + OX - 2, BB[c][1] + OY - 2, BB[c][2] - BB[c][0] + 4, BB[c][3] - BB[c][1] + 4);
    if (fl) { ctx.globalAlpha = 0.95 * mapA; drawFit(ctx, fl, fb[0] + OX - 1, fb[1] + OY - 1, fb[2] - fb[0] + 2, fb[3] - fb[1] + 2); }
    if (MAPIMG) { ctx.globalAlpha = 0.16 * mapA; ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(MAPIMG, OX, OY, MW, MH); }
    ctx.restore();
  }
  for (const key in ipath) { const c = +key.split('_')[0]; const b = ibb[key]; const fl = FLAG(c); const fb = flagBox(c, t, null); if (fb && b[0] >= fb[0] - 4 && b[2] <= fb[2] + 4 && b[1] >= fb[1] - 4 && b[3] <= fb[3] + 4) continue;
    ctx.save(); ctx.clip(ipath[key]); ctx.fillStyle = COL[c]; ctx.fillRect(b[0] - 2, b[1] - 2, b[2] - b[0] + 4, b[3] - b[1] + 4); if (fl) { const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, hw = Math.max(30, (b[2] - b[0]) / 2 + 4), hh = Math.max(20, (b[3] - b[1]) / 2 + 4); drawFit(ctx, fl, cx - hw, cy - hh, hw * 2, hh * 2); } ctx.restore();
    // cover hairline gaps between the country's own cells
    ctx.save(); ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(0,0,0,0)'; ctx.restore();
  }
  // progressive conquest: each newly taken cell fades from the old owner's flag to the new one
  { const fp: (Path2D | null)[] = new Array(NC).fill(null); const fa: number[] = new Array(NC).fill(0);
    for (let i = 0; i < NCELL; i++) { const age = t - since[i]; if (own[i] < 0 || prev[i] < 0 || age >= FADE) continue; const p = prev[i]; if (!fp[p]) fp[p] = new Path2D(); fp[p]!.addPath(CP[i]); fa[p] = Math.max(fa[p], 1 - age / FADE); }
    for (let p = 0; p < NC; p++) { if (!fp[p]) continue;
      for (const [lo, hi] of [[0.66, 1.01], [0.33, 0.66], [0, 0.33]]) {
        const sub = new Path2D(); let any = false;
        for (let i = 0; i < NCELL; i++) { if (prev[i] !== p || own[i] < 0) continue; const age = t - since[i]; if (age >= FADE) continue; const a = 1 - age / FADE; if (a >= lo && a < hi) { sub.addPath(CP[i]); any = true; } }
        if (!any) continue; const fb = flagBox(p, t, null); const fl = FLAG(p);
        ctx.save(); ctx.clip(sub); ctx.globalAlpha = (lo + hi) / 2 * mapA; ctx.fillStyle = COL[p]; ctx.fillRect(OX - 50, OY - 50, MW + 100, MH + 100);
        if (fl && fb) drawFit(ctx, fl, fb[0] + OX, fb[1] + OY, fb[2] - fb[0], fb[3] - fb[1]);
        ctx.restore();
      } } }
  if (nf) { ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff'; ctx.fill(fresh); ctx.globalAlpha = 1; }
  // borders: thick dark line between countries, thinner one toward free land; the coast stays navy
  const bp = new Path2D();
  for (const e of EDGES) { const a = own[e[0]], b = own[e[1]]; if (a === b) continue;
    bp.moveTo(e[2] + OX, e[3] + OY); for (let q = 4; q + 1 < e.length; q += 2) bp.lineTo(e[q] + OX, e[q + 1] + OY); }
  for (const e of CEDGES) { if (own[e[0]] < 0) continue;
    bp.moveTo(e[1] + OX, e[2] + OY); for (let q = 3; q + 1 < e.length; q += 2) bp.lineTo(e[q] + OX, e[q + 1] + OY); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = 3.0 / cam.s; ctx.strokeStyle = '#1c3f73'; ctx.stroke(COAST);
  ctx.lineWidth = 6.2 / cam.s; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke(bp);
  ctx.lineWidth = 4.2 / cam.s; ctx.strokeStyle = '#0d0d14'; ctx.stroke(bp);
  // ---------- V5: border walls (built segment by segment, blown up in attacks) ----------
  { const full = new Path2D(); let nfull = 0; const ww = Math.max(6.0 / cam.s, 3.4);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const w of WALLS) {
      const [tb, tx, u, side, war, h] = w; if (t < tb || t > tx + 0.8) continue;
      const P = WUP[u];
      if (t < tx) {
        const g = clamp((t - tb) / 0.45);
        if (g >= 1) { full.addPath(P.p); nfull++; continue; }
        // partial wall + builder dust at the head
        const L = P.len * g; let acc = 0; const pp = new Path2D(); let hx = 0, hy = 0;
        for (const pl of P.pls) { for (let q = 0; q + 3 < pl.length; q += 2) { const dx = pl[q + 2] - pl[q], dy = pl[q + 3] - pl[q + 1]; const sl = Math.hypot(dx, dy); if (acc >= L) break; const f = Math.min(1, (L - acc) / (sl || 1)); pp.moveTo(pl[q] + OX, pl[q + 1] + OY); hx = pl[q] + OX + dx * f; hy = pl[q + 1] + OY + dy * f; pp.lineTo(hx, hy); acc += sl; } }
        ctx.lineWidth = ww + 2.4 / cam.s; ctx.strokeStyle = '#22232b'; ctx.stroke(pp); ctx.lineWidth = ww; ctx.strokeStyle = '#a7adb6'; ctx.stroke(pp);
        ctx.globalAlpha = 0.6 * (1 - g); ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.arc(hx, hy, (3 + 5 * g) / Math.sqrt(cam.s) * 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = COL[side]; ctx.globalAlpha = 1; ctx.fillRect(hx - 1.6 / cam.s * 2, hy - 1.6 / cam.s * 2, 6.4 / cam.s, 6.4 / cam.s);
        continue;
      }
      // destroyed: broken pieces fly apart, fade out
      const u2 = (t - tx) / 0.8; ctx.globalAlpha = 1 - u2;
      ctx.setLineDash([2.2, 3.2]); ctx.lineDashOffset = u2 * 6; ctx.lineWidth = ww; ctx.strokeStyle = war ? '#5b5f66' : '#a7adb6'; ctx.stroke(P.p); ctx.setLineDash([]);
      if (war && h % 3 === 0) { ctx.globalAlpha = 1; explosion(ctx, P.mx + OX, P.my + OY, u2, 16 / Math.sqrt(cam.s)); }
      ctx.globalAlpha = 1;
    }
    if (nfull) {
      ctx.lineWidth = ww + 2.4 / cam.s; ctx.strokeStyle = '#22232b'; ctx.stroke(full);
      ctx.lineWidth = ww; ctx.strokeStyle = '#a7adb6'; ctx.stroke(full);
      ctx.setLineDash([ww * 0.5, ww * 0.5]); ctx.lineWidth = ww * 0.45; ctx.strokeStyle = '#e4e7ec'; ctx.stroke(full); ctx.setLineDash([]);
    }
    ctx.restore(); }
  if (rankCard && paths[rankCard.c]) {
    const u = clamp((t - rankCard.t0) / 0.35) * (1 - clamp((t - rankCard.t1 + 0.3) / 0.3));
    const m = new Path2D(); m.rect(OX - 80, OY - 80, MW + 160, MH + 160); m.addPath(paths[rankCard.c]!);
    ctx.save(); ctx.clip(DOM); ctx.fillStyle = `rgba(5,8,20,${0.55 * u})`; ctx.fill(m, 'evenodd'); ctx.restore();
    const fp = new Path2D(); for (const e of EDGES) { const a = own[e[0]] === rankCard.c, b = own[e[1]] === rankCard.c; if (a !== b) { fp.moveTo(e[2] + OX, e[3] + OY); for (let q = 4; q + 1 < e.length; q += 2) fp.lineTo(e[q] + OX, e[q + 1] + OY); } }
    for (const e of CEDGES) { if (own[e[0]] !== rankCard.c) continue; fp.moveTo(e[1] + OX, e[2] + OY); for (let q = 3; q + 1 < e.length; q += 2) fp.lineTo(e[q] + OX, e[q + 1] + OY); }
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 5 / cam.s; ctx.strokeStyle = `rgba(255,215,64,${u})`; ctx.stroke(fp); ctx.restore();
  }
  const activeWar = new Set<number>();
  for (const w of D.wars as any[]) { if (t < w.t0 - 0.2 || t > w.t1 + 0.6) continue; activeWar.add(w.a); activeWar.add(w.d); }
  // conquest bursts (war) / golden glow (unions)
  for (let i = 0; i < NCELL; i++) {
    const age = t - since[i]; if (own[i] < 0 || age > 0.9 || prev[i] < 0) continue;
    const isMerge = (D.merges as any[]).some((m) => m.to === own[i] && m.m.includes(prev[i]));
    const cx = CEN[i][0] + OX, cy = CEN[i][1] + OY;
    const u = age / 0.9; const r = (6 + 18 * eOut(u)) / Math.sqrt(cam.s) * 1.2;
    ctx.globalAlpha = (1 - u) * (isMerge ? 0.7 : 1); const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    if (isMerge) { g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#ffe680'); g.addColorStop(1, 'rgba(255,230,120,0)'); }
    else { g.addColorStop(0, '#fff3b0'); g.addColorStop(0.4, '#ff9b1f'); g.addColorStop(1, 'rgba(200,40,0,0)'); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.restore();
  // ---------- buildings (screen space, sorted back to front) ----------
  const bs = clamp(15 * Math.pow(cam.s, 0.85), 10, 34);
  const vis: number[][] = [];
  for (let k = 0; k < BLD.length; k++) {
    const [b0, b1, cell, ty] = BLD[k]; if (t < b0 || (b1 >= 0 && t > b1 + 0.9)) continue;
    const [X, Y] = toScr(cam, CEN[cell][0] + OX, CEN[cell][1] + OY); if (X < -60 || X > W + 60 || Y < -80 || Y > H + 60) continue;
    vis.push([Y, X, k]);
  }
  // watchtowers on the walls
  for (let k = 0; k < WALLS.length; k++) { const [tb, tx, u, side, war, h] = WALLS[k]; if (h % 5 !== 0 || t < tb + 0.2 || t > tx + 0.9) continue;
    const P = WUP[u]; const [X, Y] = toScr(cam, P.mx + OX, P.my + OY); if (X < -60 || X > W + 60 || Y < -80 || Y > H + 60) continue; vis.push([Y, X, -(k + 1)]); }
  vis.sort((a, b) => a[0] - b[0]);
  ctx.save(); ctx.globalAlpha = 1;
  for (const [Y, X, k] of vis) {
    if (k < 0) { const [tb, tx, u, side, war] = WALLS[-k - 1]; const ts = bs * 0.62;
      if (t >= tx) { if (war) explosion(ctx, X, Y - ts, (t - tx) / 0.9, ts * 2.2); continue; }
      const g = clamp((t - tb - 0.2) / 0.7); ctx.save(); ctx.translate(X, Y); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1, ts * 0.07); ctx.strokeStyle = '#1b1b22';
      const hh = ts * 1.5 * eOut(g); isoBox(ctx, 0, 0, ts * 0.8, ts * 0.8, hh, '#c9ced6', '#8d939e', '#a9aeb7');
      isoBox(ctx, 0, -hh, ts * 1.05, ts * 1.05, ts * 0.22 * g, shade(COL[side], 0.2), shade(COL[side], -0.3), COL[side]);
      if (g > 0.6) { ctx.beginPath(); ctx.moveTo(0, -hh - ts * 0.3); ctx.lineTo(0, -hh - ts * 1.0); ctx.stroke(); const fl = FLAG(side); if (fl) { const wv = Math.sin(t * 3 + tb) * 0.06; ctx.save(); ctx.transform(1, wv, 0, 1, 0, 0); drawCover(ctx, fl, 0, -hh - ts * 1.0, ts * 0.6, ts * 0.38); ctx.restore(); } }
      ctx.restore(); continue; }
    const [b0, b1, cell, ty] = BLD[k]; const o = own[cell];
    if (b1 >= 0 && t >= b1) { const u = (t - b1) / 0.9; explosion(ctx, X, Y - bs * 0.3, u, bs * 1.6); ctx.globalAlpha = 0.7 * (1 - u); ctx.fillStyle = '#3b3b42'; ctx.beginPath(); ctx.ellipse(X, Y, bs * 0.5, bs * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; continue; }
    const grow = clamp((t - b0) / 0.9);
    drawBuilding(ctx, X, Y, bs, ty, o >= 0 ? COL[o] : '#999', grow, t, k);
  }
  ctx.restore();
  // ---------- rocket strikes ----------
  for (const s of STRK) {
    const [s0, s1, x0, y0, x1, y1, a] = s; if (t < s0 || t > s1 + 0.7) continue;
    const [A0, A1] = toScr(cam, x0 + OX, y0 + OY), [B0, B1] = toScr(cam, x1 + OX, y1 + OY);
    if (Math.max(A0, B0) < -50 || Math.min(A0, B0) > W + 50 || Math.max(A1, B1) < -200 || Math.min(A1, B1) > H + 50) continue;
    const dist = Math.hypot(B0 - A0, B1 - A1); const hgt = Math.min(260, dist * 0.55 + 40);
    const P = (u: number) => [A0 + (B0 - A0) * u, A1 + (B1 - A1) * u - hgt * 4 * u * (1 - u)];
    if (t <= s1) {
      const u = (t - s0) / (s1 - s0);
      ctx.save(); ctx.lineCap = 'round';
      for (let q = 1; q < 14; q++) { const uu = Math.max(0, u - q * 0.025); const [px, py] = P(uu); ctx.globalAlpha = 0.35 * (1 - q / 14); ctx.fillStyle = '#eeeeee'; ctx.beginPath(); ctx.arc(px, py, 2 + q * 0.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1; const [px, py] = P(u), [qx, qy] = P(Math.min(1, u + 0.02)); const ang = Math.atan2(qy - py, qx - px);
      ctx.translate(px, py); ctx.rotate(ang); const sc = clamp(cam.s * 0.8, 0.8, 1.6); ctx.scale(sc, sc);
      ctx.fillStyle = '#ffb21e'; ctx.beginPath(); ctx.moveTo(-9, -2.5); ctx.lineTo(-17 - 4 * Math.sin(t * 50), 0); ctx.lineTo(-9, 2.5); ctx.fill();
      ctx.fillStyle = '#f2f2f2'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(4, -3.5); ctx.lineTo(-9, -3.5); ctx.lineTo(-9, 3.5); ctx.lineTo(4, 3.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COL[a]; ctx.fillRect(-7, -3.5, 4, 7);
      ctx.restore();
    } else explosion(ctx, B0, B1, (t - s1) / 0.7, clamp(26 * cam.s, 22, 60));
  }
  // ---------- V5: troops / drones crossing the border on every capture ----------
  { const us = clamp(Math.sqrt(cam.s) * 0.9, 0.75, 1.5);
    for (const q of TROOP) {
      const [ta, sx, sy, dx, dy, a, ty] = q; if (t < ta - 0.95 || t > ta + 0.45) continue;
      const [A0, A1] = toScr(cam, sx + OX, sy + OY), [B0, B1] = toScr(cam, dx + OX, dy + OY);
      if (Math.max(A0, B0) < -40 || Math.min(A0, B0) > W + 40 || Math.max(A1, B1) < -40 || Math.min(A1, B1) > H + 40) continue;
      if (t >= ta) { explosion(ctx, B0, B1, (t - ta) / 0.45, 14 * us); continue; }
      const u = ease(clamp((t - ta + 0.95) / 0.95)); const x = A0 + (B0 - A0) * u, y = A1 + (B1 - A1) * u; const ang = Math.atan2(B1 - A1, B0 - A0);
      ctx.save(); ctx.globalAlpha = clamp((t - ta + 0.95) / 0.15); ctx.translate(x, y); ctx.scale(us, us); ctx.lineWidth = 1.6; ctx.strokeStyle = '#111';
      if (ty === 1) { // drone
        const bob = Math.sin(t * 9 + sx) * 2; ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 9, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.translate(0, -6 + bob); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(8, 8); ctx.moveTo(-8, 8); ctx.lineTo(8, -8); ctx.lineWidth = 2.4; ctx.stroke();
        for (const [px, py] of [[-8, -8], [8, 8], [-8, 8], [8, -8]]) { ctx.beginPath(); ctx.ellipse(px, py, 5, 5 * Math.abs(Math.sin(t * 40 + px)), 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(220,220,230,0.7)'; ctx.fill(); }
        ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fillStyle = COL[a]; ctx.fill(); ctx.lineWidth = 1.6; ctx.stroke();
        ctx.beginPath(); ctx.arc(1.5, 0, 1.4, 0, Math.PI * 2); ctx.fillStyle = '#ff3b30'; ctx.fill();
      } else if (ty === 2) { // squad of soldiers
        for (let k = 0; k < 3; k++) { const ox = -k * 7 * Math.cos(ang) + (k - 1) * 4 * Math.sin(ang), oy = -k * 7 * Math.sin(ang) - (k - 1) * 4 * Math.cos(ang); const st = Math.abs(Math.sin(t * 14 + k)) * 2;
          ctx.fillStyle = COL[a]; ctx.beginPath(); ctx.ellipse(ox, oy - st, 3.2, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#4b5320'; ctx.beginPath(); ctx.arc(ox, oy - 5 - st, 2.6, Math.PI, 0); ctx.fill(); ctx.stroke(); }
      } else { // tank
        ctx.rotate(ang); for (let k = 1; k < 4; k++) { ctx.globalAlpha = 0.25 * (1 - k / 4); ctx.fillStyle = '#d8d2c4'; ctx.beginPath(); ctx.arc(-10 - k * 5, 0, 3 + k, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1;
        ctx.fillStyle = '#2d2d33'; ctx.fillRect(-10, -7.5, 20, 15); ctx.strokeRect(-10, -7.5, 20, 15);
        ctx.fillStyle = COL[a]; ctx.fillRect(-8, -5.5, 16, 11); ctx.strokeRect(-8, -5.5, 16, 11);
        ctx.fillStyle = '#333'; ctx.fillRect(2, -1.3, 11, 2.6); ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fillStyle = shade(COL[a], -0.25); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    } }
  // ---------- faces + names (screen space, no overlaps) ----------
  const ncell = new Int32Array(NC); for (let i = 0; i < NCELL; i++) if (own[i] >= 0) ncell[own[i]]++;
  const crownCard = (D.cards as any[]).find((q) => q.k === 'winner');
  const lead = crownCard && t >= crownCard.t0 ? crownCard.c : -1;
  const order = Array.from({length: NC}, (_, c) => c).filter((c) => ncell[c] >= 3 && trackAt(c, t)).sort((a, b) => ncell[b] - ncell[a]);
  const boxes: number[][] = [];
  const hit = (b: number[]) => boxes.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
  for (const c of order) {
    const tr = trackAt(c, t)!; let [X, Y] = toScr(cam, tr[0] + OX, tr[1] + OY); if (X < -80 || X > W + 80 || Y < -80 || Y > H + 80) continue;
    let e = clamp(tr[2] * cam.s, 7, 42);   // position and size are smoothed over time (no jumping eyes)
    const nm = CT[c].n.toUpperCase();
    let fs = Math.round(clamp(e * 0.85, 13, 32));
    ctx.font = `${fs}px Lilita`; let tw = ctx.measureText(nm).width;
    X = clamp(X, tw / 2 + 14, W - tw / 2 - 14); Y = clamp(Y, e + 16, H - e * 1.2 - fs - 14);
    const faceB = [X - e * 1.4, Y - e, X + e * 1.4, Y + e];
    if (hit(faceB)) { e = Math.max(6, e * 0.7); const fb2 = [X - e * 1.4, Y - e, X + e * 1.4, Y + e]; if (hit(fb2)) continue; }
    drawFace(ctx, X, Y, e, t, activeWar.has(c), c); boxes.push([X - e * 1.4, Y - e, X + e * 1.4, Y + e]);
    if (c === lead) drawCrown(ctx, X, Y - e * 1.7, clamp(e / 22, 0.6, 1.4) * back(clamp((t - crownCard.t0) / 0.5)));
    let lb = [X - tw / 2 - 3, Y + e * 1.2, X + tw / 2 + 3, Y + e * 1.2 + fs + 2];
    if (hit(lb)) { fs = Math.max(12, Math.round(fs * 0.8)); ctx.font = `${fs}px Lilita`; tw = ctx.measureText(nm).width; lb = [X - tw / 2 - 3, Y - e * 1.25 - fs - 2, X + tw / 2 + 3, Y - e * 1.25]; if (hit(lb)) continue; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3.5, fs * 0.2); ctx.strokeStyle = '#111'; ctx.strokeText(nm, X, lb[1] + 1); ctx.fillStyle = '#fff'; ctx.fillText(nm, X, lb[1] + 1); ctx.textBaseline = 'alphabetic';
    boxes.push(lb);
  }
  // war arrows
  const acc = Array.from({length: NC}, () => [0, 0, 0]);
  for (let i = 0; i < NCELL; i++) { const o = own[i]; if (o < 0) continue; acc[o][0] += CEN[i][0]; acc[o][1] += CEN[i][1]; acc[o][2] += 1; }
  for (const w of D.wars as any[]) {
    if (w.silent || t < w.t0 || t > w.t1) continue;
    const a = acc[w.a], d = acc[w.d]; if (a[2] < 1 || d[2] < 1) continue;
    // arrow from the attacker side of the front to the defender side
    let fx = 0, fy = 0, fn = 0; for (const e of EDGES) { if ((own[e[0]] === w.a && own[e[1]] === w.d) || (own[e[1]] === w.a && own[e[0]] === w.d)) { fx += e[2]; fy += e[3]; fn++; } }
    if (!fn) continue; fx /= fn; fy /= fn;
    const ax0 = a[0] / a[2], ay0 = a[1] / a[2], dx0 = d[0] / d[2], dy0 = d[1] / d[2];
    const ux = dx0 - ax0, uy = dy0 - ay0, ul = Math.hypot(ux, uy) || 1;
    const L = 70 / cam.s + 40;
    const [ax, ay] = toScr(cam, fx - ux / ul * L * 0.6 + OX, fy - uy / ul * L * 0.6 + OY), [ex2, ey2] = toScr(cam, fx + ux / ul * L * 0.6 + OX, fy + uy / ul * L * 0.6 + OY);
    const u = clamp((t - w.t0) / 0.5); const ex = ax + (ex2 - ax) * eOut(u), ey = ay + (ey2 - ay) * eOut(u);
    const ang = Math.atan2(ey - ay, ex - ax);
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#111'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = '#e53935'; ctx.lineWidth = 10; ctx.stroke();
    ctx.translate(ex, ey); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, -16); ctx.lineTo(-10, 16); ctx.closePath(); ctx.fillStyle = '#e53935'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.restore();
  }
  // fleets crossing the ocean (sea invasions)
  for (const f of D.fleet as number[][]) { const [f0, f1, x0, y0, x1, y1, a] = f; if (t < f0 || t > f1) continue; const u = ease(clamp((t - f0) / (f1 - f0)));
    for (let k = 0; k < 3; k++) { const uu = clamp(u - k * 0.07); const [X, Y] = toScr(cam, x0 + (x1 - x0) * uu + (k - 1) * 9, y0 + (y1 - y0) * uu + (k % 2) * 8); const ang = Math.atan2(y1 - y0, x1 - x0); const sc = clamp(cam.s * 0.8, 0.8, 1.8);
      ctx.save(); ctx.translate(X, Y); ctx.scale(sc, sc); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14 * Math.cos(ang), -14 * Math.sin(ang)); ctx.lineTo(-34 * Math.cos(ang) + 6 * Math.sin(ang), -34 * Math.sin(ang) - 6 * Math.cos(ang)); ctx.moveTo(-14 * Math.cos(ang), -14 * Math.sin(ang)); ctx.lineTo(-34 * Math.cos(ang) - 6 * Math.sin(ang), -34 * Math.sin(ang) + 6 * Math.cos(ang)); ctx.stroke(); ctx.globalAlpha = 1;
        ctx.rotate(Math.abs(ang) > Math.PI / 2 ? ang + Math.PI : ang); if (Math.abs(ang) > Math.PI / 2) ctx.scale(-1, 1);
        ctx.fillStyle = '#5b6470'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-16, -3); ctx.lineTo(16, -3); ctx.lineTo(11, 5); ctx.lineTo(-13, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = COL[a]; ctx.fillRect(-6, -9, 10, 6); ctx.strokeRect(-6, -9, 10, 6); ctx.fillStyle = '#333'; ctx.fillRect(4, -7, 9, 2);
        const fl = FLAG(a); if (fl) drawCover(ctx, fl, -12, -19, 10, 6); ctx.beginPath(); ctx.moveTo(-12, -19); ctx.lineTo(-12, -3); ctx.stroke();
      ctx.restore(); } }
};
const MapCanvas: React.FC<{t: number}> = ({t}) => { const ref = useRef<HTMLCanvasElement>(null); useLayoutEffect(() => { const c = ref.current; if (c) drawAll(c.getContext('2d')!, t); }); return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />; };

// ---------- HUD ----------
const F = {fontFamily: 'Lilita', letterSpacing: 0.5} as const;
const stroke = (c = '#111', w = 5) => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'} as any);
const flagSrc = (c: string) => VURL[c] || staticFile(`usflags/${c}.svg`);
const box = {background: '#fff', border: '4px solid #111', boxShadow: '0 5px 0 #111', borderRadius: 14} as const;
const nameOf = (c: number) => CT[c].n.toUpperCase();
const aliveAt = (t: number) => { const K = D.alive as number[][]; let v = K[0][1]; for (const [a, n] of K) { if (t >= a) v = n; else break; } return v; };
const FlagI: React.FC<{c: number; w: number; h: number; b?: number}> = ({c, w, h, b = 3}) => <Img src={flagSrc(CT[c].c)} style={{width: w, height: h, objectFit: 'cover', border: `${b}px solid #111`, borderRadius: 5, flexShrink: 0}} />;
const topAt = (t: number, n = 5) => { const {own} = ownerAt(t); const {s} = shareOf(own); return Array.from({length: NC}, (_, c) => c).filter((c) => s[c] > 0).sort((a, b) => s[b] - s[a]).slice(0, n).map((c) => [c, s[c]] as [number, number]); };
const Hud: React.FC<{t: number}> = ({t}) => {
  const o = ease(clamp((t - 3.2) / 0.8));
  if (o <= 0) return null;
  const ph = (D.phases as any[]).filter((p) => t >= p[0] - 0.05).pop();
  const inFinal = t > D.win - 0.2;
  const top = topAt(t);
  const n = aliveAt(t); const prev = aliveAt(t - 0.6); const bump = n !== prev ? 1 + 0.25 * Math.sin(clamp((t - (D.alive as number[][]).filter((a: number[]) => a[0] <= t).pop()![0]) / 0.6) * Math.PI) : 1;
  const po = ph ? clamp((t - ph[0] - 2.2) / 0.3) : 0;
  return (
    <AbsoluteFill style={{opacity: o}}>
      {ph && !inFinal && <div style={{position: 'absolute', left: 20, top: 20, display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px 6px 8px', ...box, background: '#111', border: '4px solid #ffd23f', boxShadow: '0 5px 0 #000', opacity: po, transform: `scale(${0.7 + 0.3 * back(po)})`, transformOrigin: 'left top'}}>
        <div style={{...F, fontSize: 22, color: '#111', background: '#ffd23f', borderRadius: 8, padding: '2px 10px'}}>PHASE {ph[1]}/7</div>
        <div style={{...F, fontSize: 24, color: '#fff', whiteSpace: 'nowrap'}}>{ph[2]}</div></div>}
      {top.length > 0 && !inFinal && <div style={{position: 'absolute', left: 20, top: 84, width: 300, padding: '8px 12px', ...box}}>
        <div style={{...F, fontSize: 20, color: '#111', marginBottom: 4}}>🇺🇸 WHO RULES AMERICA?</div>
        {top.map(([c, s], i) => <div key={c} style={{display: 'flex', alignItems: 'center', gap: 7, height: 30}}>
          <div style={{...F, fontSize: 18, width: 18, color: '#777'}}>{i + 1}</div>
          <FlagI c={c} w={32} h={21} b={2} />
          <div style={{...F, fontSize: 16, flex: 1, color: '#111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{nameOf(c)}</div>
          <div style={{...F, fontSize: 18, color: '#1e63d6'}}>{(s * 100).toFixed(1)}%</div></div>)}
      </div>}
      {!inFinal && <div style={{position: 'absolute', right: 20, top: 20, width: 300, padding: '8px 16px 12px', ...box}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{...F, fontSize: 25, color: '#111'}}>STATES LEFT</div>
          <div style={{...F, fontSize: 46, lineHeight: 1, color: n <= 4 ? '#e53935' : '#111', transform: `scale(${bump})`}}>{n}</div></div>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 3, marginTop: 6}}>{Array.from({length: 50}, (_, k) => <div key={k} style={{width: 7.4, height: 12, borderRadius: 2, background: k < n ? '#43c943' : '#d33', opacity: k < n ? 1 : 0.35}} />)}</div>
      </div>}
    </AbsoluteFill>);
};
const Cards: React.FC<{t: number}> = ({t}) => {
  const out: React.ReactNode[] = [];
  const card = (key: string, t0: number, t1: number, el: (u: number, o: number) => React.ReactNode) => { if (t < t0 || t >= t1) return; const u = back(clamp((t - t0) / 0.32)); const o = 1 - clamp((t - t1 + 0.25) / 0.25); out.push(<React.Fragment key={key}>{el(u, o)}</React.Fragment>); };
  const top = (bg: string, kids: React.ReactNode, u: number, o: number) => <div style={{position: 'absolute', top: 24, left: '50%', opacity: o, transform: `translateX(-50%) scale(${u})`, display: 'flex', alignItems: 'center', gap: 14, padding: '10px 24px', ...box, background: bg}}>{kids}</div>;
  const nShort = (c: number) => nameOf(c);
  for (const c of D.cards as any[]) {
    if (c.k === 'hook') card('hook', c.t0, c.t1, (u, o) => <AbsoluteFill style={{opacity: o}}><AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(5,8,20,0.15) 30%, rgba(5,8,20,0.55) 100%)'}} />
      <div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', transform: `scale(${u})`}}>
        <div style={{...F, fontSize: 150, color: '#fff', ...stroke('#111', 16), lineHeight: 1}}>50 STATES</div>
        <div style={{...F, fontSize: 104, color: '#ffd23f', ...stroke('#111', 13), lineHeight: 1.1}}>ONLY 1 SURVIVES</div></div></AbsoluteFill>);
    if (c.k === 'rules') card('rules', c.t0, c.t1, (u, o) => <div style={{position: 'absolute', bottom: 40, left: '50%', opacity: o, transform: `translateX(-50%) scale(${u})`, display: 'flex', gap: 18}}>
      <div style={{...box, padding: '12px 26px', ...F, fontSize: 38, color: '#111', whiteSpace: 'nowrap'}}>⚔️ ATTACK ONLY YOUR NEIGHBORS</div>
      <div style={{...box, padding: '12px 26px', background: '#2a0b0b', border: '4px solid #ff3b30', ...F, fontSize: 38, color: '#fff', whiteSpace: 'nowrap', opacity: clamp((t - c.t0 - 1.6) / 0.3), transform: `scale(${back(clamp((t - c.t0 - 1.6) / 0.3))})`}}>💀 NO LAND LEFT = ELIMINATED</div></div>);
    if (c.k === 'cta' || c.k === 'cta2') card(c.k, c.t0, c.t1, (u, o) => <div style={{position: 'absolute', bottom: 40, right: 40, opacity: o, transform: `scale(${u})`, transformOrigin: 'right bottom', ...box, background: '#ffd23f', padding: '10px 22px', ...F, fontSize: 36, color: '#111', whiteSpace: 'nowrap'}}>{c.k === 'cta' ? '💬 COMMENT WHO WINS!' : '💬 WHICH STATE ARE YOU FROM?'}</div>);
    if (c.k === 'phase') card('ph' + c.n, c.t0, c.t1, (u, o) => <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', top: 395, left: 0, right: 0, height: 290, background: 'linear-gradient(90deg, rgba(5,8,20,0) 0%, rgba(5,8,20,0.82) 22%, rgba(5,8,20,0.82) 78%, rgba(5,8,20,0) 100%)', transform: `scaleY(${clamp((t - c.t0) / 0.25)})`}} />
      <div style={{position: 'absolute', top: 410, width: '100%', textAlign: 'center', transform: `scale(${u})`}}>
        <div style={{display: 'inline-block', ...F, fontSize: 54, color: '#111', background: '#ffd23f', border: '5px solid #111', borderRadius: 14, padding: '2px 28px', boxShadow: '0 6px 0 #111'}}>PHASE {c.n}</div>
        <div style={{...F, fontSize: 112, color: '#fff', ...stroke('#111', 14), lineHeight: 1.15, whiteSpace: 'nowrap'}}>{c.title}</div>
        <div style={{display: 'flex', justifyContent: 'center', gap: 10, marginTop: 4}}>{[1, 2, 3, 4, 5, 6, 7].map((q) => <div key={q} style={{width: 46, height: 12, borderRadius: 6, border: '3px solid #111', background: q < c.n ? '#ffd23f' : q === c.n ? (Math.floor(t * 4) % 2 ? '#fff' : '#ffd23f') : '#555'}} />)}</div>
      </div></AbsoluteFill>);
    if (c.k === 'war') card('w' + c.t0 + '_' + c.a, c.t0, c.t1, (u, o) => top('#ffe3e0', <><FlagI c={c.a} w={72} h={48} /><div style={{...F, fontSize: 40, color: '#c62828', whiteSpace: 'nowrap'}}>⚔️ {nShort(c.a)} ATTACKS {nShort(c.d)}</div><FlagI c={c.d} w={72} h={48} /></>, u, o));
    if (c.k === 'union') card('un' + c.t0, c.t0, c.t1 + 0.6, (u, o) => top('#e3ecff', <>{(c.m as number[]).map((q, i) => <div key={q} style={{transform: `scale(${back(clamp((t - c.t0 - i * 0.25) / 0.3))})`}}><FlagI c={q} w={60} h={40} /></div>)}
      <div style={{...F, fontSize: 38, color: '#1f3c9c', whiteSpace: 'nowrap'}}>🤝 = {nameOf(c.a)}</div>
      <div style={{transform: `scale(${back(clamp((t - c.t0 - 0.25 * (c.m as number[]).length - 0.2) / 0.35))})`}}><FlagI c={c.a} w={84} h={56} /></div></>, u, o));
    if (c.k === 'pact') card('pa' + c.t0, c.t0, c.t1, (u, o) => top('#e3f5e1', <>{(c.m as number[]).map((q) => <FlagI key={q} c={q} w={66} h={44} />)}
      <div style={{...F, fontSize: 38, color: '#1b7a2a', whiteSpace: 'nowrap'}}>{c.d < 0 ? '🤝 PEACE DEAL?' : '🤝 TEAM UP AGAINST'}</div>{c.d >= 0 && <FlagI c={c.d} w={66} h={44} />}</>, u, o));
    if (c.k === 'war2') card('w2' + c.t0, c.t0, c.t1, (u, o) => top('#ffe3e0', <><FlagI c={c.a} w={66} h={44} /><FlagI c={c.b} w={66} h={44} />
      <div style={{...F, fontSize: 40, color: '#c62828', whiteSpace: 'nowrap'}}>⚔️ 2 VS 1: {nShort(c.d)}</div><FlagI c={c.d} w={66} h={44} /></>, u, o));
    if (c.k === 'betray') card('bt' + c.t0, c.t0, c.t1, (u, o) => <div style={{position: 'absolute', top: 360, width: '100%', textAlign: 'center', opacity: o, transform: `scale(${u}) rotate(${-3 + 2 * Math.sin(t * 20) * (1 - clamp((t - c.t0) / 0.6))}deg)`}}>
      <div style={{...F, fontSize: 150, color: '#e53935', ...stroke('#111', 16)}}>BETRAYAL!</div>
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20}}><FlagI c={c.a} w={120} h={80} b={5} /><div style={{...F, fontSize: 60, color: '#fff', ...stroke('#111', 8)}}>🔪</div><FlagI c={c.d} w={120} h={80} b={5} /></div></div>);
    if (c.k === 'elim') card('el' + c.c, c.t0, c.t1, (u, o) => top('#2a0b0b', <><div style={{position: 'relative'}}><div style={{filter: 'grayscale(1)'}}><FlagI c={c.c} w={84} h={56} /></div>
        <div style={{position: 'absolute', inset: 0, ...F, fontSize: 64, lineHeight: '56px', textAlign: 'center', color: '#ff3b30', ...stroke('#111', 6)}}>✕</div></div>
      <div><div style={{...F, fontSize: 46, color: '#fff', lineHeight: 1, whiteSpace: 'nowrap'}}>{nameOf(c.c)} IS ELIMINATED</div>
        <div style={{...F, fontSize: 26, color: '#ff6b5e', letterSpacing: 2}}>{aliveAt(c.t0 + 0.01)} STATES LEFT</div></div></>, u, o));
    if (c.k === 'mile') card('mi' + c.n, c.t0, c.t1, (u, o) => <div style={{position: 'absolute', bottom: 46, width: '100%', textAlign: 'center', opacity: o, transform: `scale(${u})`}}>
      <span style={{...F, fontSize: 84, color: c.n <= 4 ? '#ff3b30' : '#ffd23f', ...stroke('#111', 11)}}>{c.n} STATES LEFT</span></div>);
    if (c.k === 'akgag') card('ak', c.t0, c.t1, (u, o) => <div style={{position: 'absolute', left: 340, top: 120, opacity: o, transform: `scale(${u})`, transformOrigin: 'left top', ...box, background: '#fff7d6', padding: '10px 22px', textAlign: 'center'}}>
      <div style={{...F, fontSize: 44, color: '#e0a100'}}>👑 #1 IN THE RANKING</div><div style={{...F, fontSize: 30, color: '#111'}}>ALASKA · 0 SHOTS FIRED</div></div>);
    if (c.k === 'board') card('bd' + c.t0, c.t0, c.t1, (u, o) => { const rows = topAt(c.t0); const mx = rows[0][1];
      return <div style={{position: 'absolute', left: '50%', top: 200, width: 860, opacity: o, transform: `translateX(-50%) scale(${u})`, padding: '16px 26px 20px', ...box}}>
        <div style={{...F, fontSize: 44, color: '#111', textAlign: 'center', marginBottom: 6}}>🇺🇸 WHO RULES AMERICA RIGHT NOW</div>
        {rows.map(([q, p], i) => { const g = eOut(clamp((t - c.t0 - 0.2 - i * 0.12) / 1.0)); return <div key={q} style={{display: 'flex', alignItems: 'center', gap: 12, height: 60}}>
          <div style={{...F, fontSize: 30, width: 34, color: '#777'}}>{i + 1}</div><FlagI c={q} w={66} h={44} />
          <div style={{...F, fontSize: 28, width: 250, color: '#111', whiteSpace: 'nowrap'}}>{nameOf(q)}</div>
          <div style={{flex: 1, height: 32, background: '#eee', border: '3px solid #111', borderRadius: 9, overflow: 'hidden'}}><div style={{width: `${(p / mx) * 100 * g}%`, height: '100%', background: COL[q], borderRight: g > 0.02 ? '3px solid #111' : 'none'}} /></div>
          <div style={{...F, fontSize: 30, width: 96, textAlign: 'right', color: '#1e63d6'}}>{(p * 100 * g).toFixed(1)}%</div></div>; })}
      </div>; });
    if (c.k === 'four') card('four', c.t0, c.t1, (u, o) => <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', opacity: o}}>
      <div style={{...F, fontSize: 120, color: '#ffd23f', ...stroke('#111', 14), transform: `scale(${u})`}}>THE FINAL FOUR</div>
      <div style={{display: 'flex', justifyContent: 'center', gap: 34, marginTop: 10}}>{(c.m as number[]).map((q, i) => { const k = back(clamp((t - c.t0 - 0.4 - i * 0.35) / 0.35)); return <div key={q} style={{transform: `scale(${k})`, textAlign: 'center'}}><FlagI c={q} w={210} h={140} b={6} /><div style={{...F, fontSize: 40, color: '#fff', ...stroke('#111', 7)}}>{nameOf(q)}</div></div>; })}</div></div>);
    if (c.k === 'duel') card('duel', c.t0, c.t1, (u, o) => { const k = ease(clamp((t - c.t0) / 0.5)); return <AbsoluteFill style={{opacity: o}}><AbsoluteFill style={{background: 'rgba(5,8,20,0.45)'}} />
      <div style={{position: 'absolute', top: 330, left: 960 - 760 * k - 150, transform: `rotate(-4deg)`}}><FlagI c={c.a} w={420} h={280} b={8} /><div style={{...F, fontSize: 64, color: '#fff', textAlign: 'center', ...stroke('#111', 9)}}>{nameOf(c.a)}</div></div>
      <div style={{position: 'absolute', top: 330, left: 960 + 760 * k - 270, transform: `rotate(4deg)`}}><FlagI c={c.d} w={420} h={280} b={8} /><div style={{...F, fontSize: 64, color: '#fff', textAlign: 'center', ...stroke('#111', 9)}}>{nameOf(c.d)}</div></div>
      <div style={{position: 'absolute', top: 380, width: '100%', textAlign: 'center', ...F, fontSize: 190, color: '#e53935', ...stroke('#111', 18), transform: `scale(${u})`}}>VS</div>
      <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', ...F, fontSize: 90, color: '#ffd23f', ...stroke('#111', 12), transform: `scale(${u})`}}>THE FINAL DUEL</div></AbsoluteFill>; });
    if (c.k === 'winner') card('win', c.t0, c.t1, (u, o) => <div style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center', opacity: o, transform: `scale(${u})`}}>
      <div style={{...F, fontSize: 70, color: '#fff', ...stroke('#111', 9)}}>👑 LAST STATE STANDING</div>
      <div style={{...F, fontSize: 170, color: '#ffd23f', ...stroke('#111', 18), lineHeight: 1}}>{nameOf(c.c)} WINS</div></div>);
    if (c.k === 'final') card('fin', c.t0, c.t1 + 1, (u) => <AbsoluteFill><AbsoluteFill style={{background: `rgba(5,8,20,${0.5 * clamp((t - c.t0) / 0.3)})`}} /><div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', transform: `scale(${u})`}}>
      <div style={{...F, fontSize: 100, color: '#fff', ...stroke('#111', 12)}}>WHICH STATE WOULD</div>
      <div style={{...F, fontSize: 130, color: '#ffd23f', ...stroke('#111', 14)}}>REALLY WIN?</div>
      <div style={{...F, fontSize: 50, color: '#fff', ...stroke('#111', 6)}}>👇 COMMENT! 👇</div></div></AbsoluteFill>);
  }
  return <AbsoluteFill>{out}</AbsoluteFill>;
};

export const UsaBR: React.FC<{clean?: boolean}> = ({clean}) => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; return (<AbsoluteFill style={{background: '#3c8fd6'}}><MapCanvas t={t} />{!clean && <Hud t={t} />}{!clean && <Cards t={t} />}</AbsoluteFill>); };
export const usbrFrames = (fps: number) => Math.round(D.dur * fps);
