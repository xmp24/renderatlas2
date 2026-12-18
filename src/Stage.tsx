import React, {useLayoutEffect, useRef} from 'react';
// @ts-ignore
import {rick} from './chars/rickall.js';
import {Img, staticFile} from 'remotion';
import {W, H, hash, beatK, downK} from './lib';

type Ctx = CanvasRenderingContext2D;
const rr = (g: Ctx, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const ink = (g: Ctx, w = 5, c = '#2e211d') => { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; g.stroke(); };
const fill = (g: Ctx, c: string | CanvasGradient) => { g.fillStyle = c; g.fill(); };
const lg = (g: Ctx, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => gr.addColorStop(k, c)); return gr; };
const rg = (g: Ctx, x: number, y: number, r0: number, r1: number, stops: [number, string][]) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([k, c]) => gr.addColorStop(k, c)); return gr; };

// ---------- piezas comunes ----------
const floorPlanks = (g: Ctx, y0: number, col = '#7a4a2a') => {
  g.fillStyle = lg(g, 0, y0, 0, H + 200, [[0, col], [1, '#3a200f']]); g.fillRect(-400, y0, W + 800, H);
  for (let i = -10; i < 40; i++) { const x = i * 90; g.beginPath(); g.moveTo(W / 2 + (x - W / 2) * 0.6, y0); g.lineTo(W / 2 + (x - W / 2) * 1.8, H + 200); ink(g, 3, 'rgba(40,20,8,.55)'); }
  for (let k = 0; k < 6; k++) { const y = y0 + (H + 200 - y0) * (k / 6) ** 1.6; g.beginPath(); g.moveTo(-400, y); g.lineTo(W + 400, y); ink(g, 2, 'rgba(40,20,8,.35)'); }
};
const candle = (g: Ctx, x: number, y: number, t: number, s = 1) => {
  const fl = 1 + Math.sin(t * 0.9) * 0.06 + Math.sin(t * 2.3) * 0.04;
  g.fillStyle = rg(g, x, y - 60 * s, 0, 260 * s * fl, [[0, 'rgba(255,200,110,.55)'], [1, 'rgba(255,170,80,0)']]); g.fillRect(x - 300 * s, y - 360 * s, 600 * s, 600 * s);
  rr(g, x - 12 * s, y - 50 * s, 24 * s, 50 * s, 4); fill(g, '#f4ead2'); ink(g, 3);
  g.beginPath(); g.ellipse(x, y - 66 * s, 9 * s, 20 * s * fl, Math.sin(t * 0.7) * 0.15, 0, 7); fill(g, '#ffd35a'); ink(g, 2.5, '#b8661a');
  g.beginPath(); g.ellipse(x, y - 60 * s, 4 * s, 9 * s, 0, 0, 7); fill(g, '#fff6d0');
  rr(g, x - 30 * s, y - 4 * s, 60 * s, 12 * s, 6); fill(g, '#b08a3e'); ink(g, 3);
};
const windowNight = (g: Ctx, x: number, y: number, w: number, h: number, t: number, day = false) => {
  rr(g, x - 16, y - 16, w + 32, h + 32, 10); fill(g, '#4a2e1a'); ink(g, 6);
  g.fillStyle = day ? lg(g, 0, y, 0, y + h, [[0, '#9fd3ff'], [1, '#e9f4ff']]) : lg(g, 0, y, 0, y + h, [[0, '#0e1a3a'], [1, '#2a3f6e']]); g.fillRect(x, y, w, h);
  if (!day) { g.beginPath(); g.arc(x + w * 0.7, y + h * 0.28, 34, 0, 7); fill(g, '#f6f0cf'); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(255,255,230,${0.4 + 0.5 * Math.sin(t / 9 + i)})`; g.fillRect(x + hash(i) * w, y + hash(i + 3) * h * 0.6, 3, 3); } }
  g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); ink(g, 8, '#4a2e1a');
};
const bookshelf = (g: Ctx, x: number, y: number, w: number, h: number) => {
  rr(g, x, y, w, h, 6); fill(g, '#5b371d'); ink(g, 6);
  const rows = 4, rh = h / rows; const cols = ['#8e2f2f', '#2f4f8e', '#3d6b3a', '#a77b2c', '#5a3a6b', '#7a2222', '#d1b06a'];
  for (let r = 0; r < rows; r++) { let bx = x + 14; let i = r * 7; while (bx < x + w - 30) { const bw = 18 + hash(i) * 22, bh = rh - 24 - hash(i + 1) * 30; rr(g, bx, y + r * rh + rh - 10 - bh, bw, bh, 3); fill(g, cols[i % cols.length]); ink(g, 3); bx += bw + 3; i++; }
    g.beginPath(); g.moveTo(x, y + (r + 1) * rh - 8); g.lineTo(x + w, y + (r + 1) * rh - 8); ink(g, 10, '#3a2010'); }
};
const framedMap = (g: Ctx, x: number, y: number, w: number, h: number) => {
  rr(g, x - 14, y - 14, w + 28, h + 28, 6); fill(g, '#b8862e'); ink(g, 6);
  g.fillStyle = '#e8d6a6'; g.fillRect(x, y, w, h);
  g.fillStyle = '#9cc0c4'; g.fillRect(x, y, w, h * 0.25); g.fillRect(x + w * 0.72, y, w * 0.28, h);
  g.beginPath(); g.moveTo(x + w * 0.1, y + h * 0.25); g.bezierCurveTo(x + w * 0.4, y + h * 0.45, x + w * 0.6, y + h * 0.3, x + w * 0.72, y + h * 0.5); g.lineTo(x + w * 0.72, y + h); g.lineTo(x + w * 0.2, y + h); g.closePath(); fill(g, '#c9b27a'); ink(g, 2.5, '#6a5530');
  g.beginPath(); g.moveTo(x + w * 0.45, y + h * 0.3); g.bezierCurveTo(x + w * 0.5, y + h * 0.55, x + w * 0.44, y + h * 0.7, x + w * 0.48, y + h * 0.95); ink(g, 4, '#4a7ab0');
};
const drapes = (g: Ctx, x: number, w: number, col: string, t: number, flip = 1) => {
  for (let i = 0; i < 5; i++) { const xx = x + flip * i * (w / 5); g.beginPath(); g.moveTo(xx, -20); g.bezierCurveTo(xx + flip * 30 + Math.sin(t / 30 + i) * 4, H * 0.4, xx - flip * 20, H * 0.7, xx + flip * 10, H + 20); g.lineTo(xx + flip * w / 5, H + 20); g.lineTo(xx + flip * w / 5, -20); g.closePath();
    fill(g, lg(g, xx, 0, xx + flip * w / 5, 0, [[0, col], [0.5, '#00000000'], [1, col]])); g.fillStyle = col; g.globalAlpha = 0.85; g.fill(); g.globalAlpha = 1; ink(g, 4); }
};
const chandelier = (g: Ctx, x: number, y: number, t: number) => {
  g.fillStyle = rg(g, x, y + 60, 0, 380, [[0, 'rgba(255,220,140,.45)'], [1, 'rgba(255,220,140,0)']]); g.fillRect(x - 400, y - 300, 800, 800);
  g.beginPath(); g.moveTo(x, -10); g.lineTo(x, y); ink(g, 5, '#8a6a2a');
  g.beginPath(); g.ellipse(x, y + 40, 150, 34, 0, 0, Math.PI); ink(g, 10, '#c9a64a'); g.beginPath(); g.ellipse(x, y + 40, 150, 34, 0, 0, Math.PI); ink(g, 4, '#6a4a10');
  for (let i = -3; i <= 3; i++) { const cx = x + i * 46, cy = y + 40 + Math.sqrt(Math.max(0, 1 - (i * 46 / 150) ** 2)) * 34; candle(g, cx, cy, t + i * 5, 0.45); }
};
const marbleFloor = (g: Ctx, y0: number) => {
  g.fillStyle = '#e9e2d4'; g.fillRect(-400, y0, W + 800, H);
  const n = 14; for (let r = 0; r < 8; r++) for (let c = -n; c < n; c++) {
    const yA = y0 + (H + 150 - y0) * (r / 8) ** 1.5, yB = y0 + (H + 150 - y0) * ((r + 1) / 8) ** 1.5;
    const sx = (y: number) => 0.55 + 1.3 * (y - y0) / (H - y0);
    if ((r + c) % 2) { g.beginPath(); g.moveTo(W / 2 + c * 130 * sx(yA), yA); g.lineTo(W / 2 + (c + 1) * 130 * sx(yA), yA); g.lineTo(W / 2 + (c + 1) * 130 * sx(yB), yB); g.lineTo(W / 2 + c * 130 * sx(yB), yB); g.closePath(); fill(g, '#2f2a2c'); }
  }
  g.fillStyle = lg(g, 0, y0, 0, y0 + 160, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(-400, y0, W + 800, 160);
};

// ---------- escenarios ----------
export const SETS: Record<string, (g: Ctx, t: number) => void> = {
  study: (g, t) => {
    g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#24382f'], [1, '#1a2a22']]); g.fillRect(-400, -200, W + 800, H + 400);
    for (let i = -3; i < 14; i++) { rr(g, i * 170 + 20, 120, 130, 420, 6); ink(g, 4, 'rgba(0,0,0,.35)'); }
    g.fillStyle = '#3b2414'; g.fillRect(-400, 640, W + 800, 90); g.beginPath(); g.moveTo(-400, 640); g.lineTo(W + 400, 640); ink(g, 5);
    windowNight(g, 1230, 150, 360, 380, t);
    bookshelf(g, 140, 120, 420, 560);
    framedMap(g, 720, 170, 340, 230);
    floorPlanks(g, 730);
    g.fillStyle = rg(g, 960, 520, 100, 1100, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.55)']]); g.fillRect(-400, -200, W + 800, H + 400);
  },
  studyDesk: (g, t) => { // primer término: escritorio con vela
    rr(g, 1180, 760, 640, 360, 10); fill(g, lg(g, 0, 760, 0, 1100, [[0, '#6e3f1f'], [1, '#3a1f0c']])); ink(g, 7);
    rr(g, 1160, 740, 680, 40, 8); fill(g, '#80492a'); ink(g, 6);
    rr(g, 1300, 700, 150, 40, 4); fill(g, '#f1e3bd'); ink(g, 4);
    candle(g, 1700, 742, t, 1.1);
  },
  palace: (g, t) => {
    g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#f2e6c9'], [1, '#d9c79c']]); g.fillRect(-400, -200, W + 800, H + 400);
    for (let i = -2; i < 12; i++) { const x = i * 300 + 60; rr(g, x, 40, 70, 640, 4); fill(g, lg(g, x, 0, x + 70, 0, [[0, '#caa24a'], [0.5, '#f6dc8a'], [1, '#a9832e']])); ink(g, 5); }
    framedMap(g, 640, 130, 640, 400);
    marbleFloor(g, 690);
    chandelier(g, 960, 60, t);
    drapes(g, -40, 330, '#8e1b25', t); drapes(g, W + 40, 330, '#8e1b25', t, -1);
    g.fillStyle = rg(g, 960, 480, 200, 1200, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(40,10,0,.45)']]); g.fillRect(-400, -200, W + 800, H + 400);
  },
  salon: (g, t) => {
    g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#d7c3e0'], [1, '#b9a2c6']]); g.fillRect(-400, -200, W + 800, H + 400);
    for (let i = -2; i < 12; i++) { const x = i * 260 + 100; rr(g, x, 120, 180, 470, 10); ink(g, 5, '#c9a64a'); }
    windowNight(g, 800, 130, 320, 400, t, true);
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(800 + i * 60, 530); g.lineTo(800 + i * 60, 450 - hash(i) * 90); g.lineTo(840 + i * 60, 470 - hash(i) * 90); g.lineTo(840 + i * 60, 530); fill(g, '#b9b2a8'); ink(g, 2); }
    g.beginPath(); g.arc(1010, 430, 40, Math.PI, 0); fill(g, '#cbbfa8'); ink(g, 3);
    marbleFloor(g, 690);
    chandelier(g, 960, 40, t);
    drapes(g, -40, 280, '#2a3f7a', t); drapes(g, W + 40, 280, '#2a3f7a', t, -1);
  },
  salonTable: (g, t) => {
    rr(g, 620, 800, 680, 300, 12); fill(g, lg(g, 0, 800, 0, 1100, [[0, '#7a3f1f'], [1, '#3a1f0c']])); ink(g, 7);
    rr(g, 590, 780, 740, 40, 10); fill(g, '#8a4c28'); ink(g, 6);
    rr(g, 820, 740, 160, 44, 4); fill(g, '#f1e3bd'); ink(g, 4); candle(g, 1160, 782, t, 0.9);
  },
  river: (g, t) => {
    g.fillStyle = lg(g, 0, 0, 0, 600, [[0, '#7fb6e8'], [1, '#f6d9a8']]); g.fillRect(-400, -200, W + 800, 800);
    for (let i = 0; i < 5; i++) { const x = ((i * 520 + t * 0.6) % 2600) - 400; g.beginPath(); g.ellipse(x, 140 + i * 30, 120, 34, 0, 0, 7); fill(g, 'rgba(255,255,255,.85)'); }
    g.beginPath(); g.moveTo(-400, 520); for (let x = -400; x <= W + 400; x += 80) g.lineTo(x, 470 - 50 * Math.sin(x / 260) - 30 * Math.sin(x / 90)); g.lineTo(W + 400, 640); g.lineTo(-400, 640); fill(g, '#5f8f4a'); ink(g, 4);
    for (let i = 0; i < 26; i++) { const x = i * 95 - 300, y = 560 - hash(i) * 40; g.beginPath(); g.ellipse(x, y, 60, 80, 0, 0, 7); fill(g, i % 2 ? '#3f6e2e' : '#4b7d36'); ink(g, 4); }
    g.fillStyle = lg(g, 0, 600, 0, H, [[0, '#4c88a8'], [1, '#1f4f6e']]); g.fillRect(-400, 600, W + 800, H);
    for (let i = 0; i < 40; i++) { const y = 620 + hash(i) * 460, x = ((hash(i + 5) * 2600 + t * (2 + y / 300)) % 2600) - 400; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60 + y / 20, y); ink(g, 3, 'rgba(255,255,255,.45)'); }
  },
  camp: (g, t) => {
    g.fillStyle = lg(g, 0, 0, 0, 640, [[0, '#ffb26b'], [1, '#ffe3a8']]); g.fillRect(-400, -200, W + 800, 900);
    g.beginPath(); g.arc(1300, 380, 90, 0, 7); fill(g, '#fff3c4');
    for (const [a, c] of [[0, '#5d8f5a'], [1, '#3f7044']] as [number, string][]) { g.beginPath(); g.moveTo(-400, 620); for (let x = -400; x <= W + 400; x += 60) g.lineTo(x, 470 - a * 40 - 160 * Math.abs(Math.sin(x / (420 - a * 120) + a))); g.lineTo(W + 400, 700); g.lineTo(-400, 700); fill(g, c); ink(g, 4); }
    g.fillStyle = '#c9a66b'; g.fillRect(-400, 640, W + 800, H); g.beginPath(); g.moveTo(-400, 640); g.lineTo(W + 400, 640); ink(g, 5);
    for (const [x, s] of [[150, 1], [1760, 1.2], [420, 0.7]] as [number, number][]) { // palmeras
      g.beginPath(); g.moveTo(x, 660); g.quadraticCurveTo(x + 40 * s, 400, x + 10 * s, 260 * s + 100); ink(g, 22 * s, '#6b4a2a'); ink(g, 10 * s, '#8a6a3a');
      for (let k = 0; k < 6; k++) { const a = -Math.PI + k * 0.6 + Math.sin(t / 25 + k) * 0.05; g.beginPath(); g.moveTo(x + 10 * s, 260 * s + 100); g.quadraticCurveTo(x + 10 * s + Math.cos(a) * 130 * s, 260 * s + 60 + Math.sin(a) * 80 * s, x + 10 * s + Math.cos(a) * 220 * s, 260 * s + 120 + Math.sin(a) * 30 * s); ink(g, 18 * s, '#2f6b2f'); }
    }
    for (const x of [700, 1100]) { g.beginPath(); g.moveTo(x - 150, 700); g.lineTo(x, 520); g.lineTo(x + 150, 700); g.closePath(); fill(g, '#efe6cf'); ink(g, 6); g.beginPath(); g.moveTo(x, 520); g.lineTo(x - 30, 700); g.lineTo(x + 30, 700); g.closePath(); fill(g, '#3a2a1a'); }
    g.fillStyle = 'rgba(120,200,80,.12)'; g.fillRect(-400, -200, W + 800, H + 400);
  },
  square: (g, t) => {
    g.fillStyle = lg(g, 0, 0, 0, 560, [[0, '#8cc4f0'], [1, '#eaf5ff']]); g.fillRect(-400, -200, W + 800, 900);
    // catedral al fondo
    const cx = 960; rr(g, cx - 220, 200, 440, 420, 6); fill(g, '#f3ede0'); ink(g, 6);
    for (const [dx, hh] of [[-170, 150], [0, 230], [170, 150]] as [number, number][]) { rr(g, cx + dx - 45, 200 - hh + 60, 90, hh, 4); fill(g, '#efe7d6'); ink(g, 5); g.beginPath(); g.moveTo(cx + dx - 50, 200 - hh + 60); g.lineTo(cx + dx, 200 - hh - 50); g.lineTo(cx + dx + 50, 200 - hh + 60); g.closePath(); fill(g, '#3d3d46'); ink(g, 5); }
    for (let i = 0; i < 3; i++) { rr(g, cx - 140 + i * 110, 420, 60, 200, 30); fill(g, '#5a4632'); ink(g, 4); }
    // edificios coloniales con balcones
    const bs: [number, number, string][] = [[-380, 380, '#e9b7a0'], [-20, 330, '#f2d48a'], [1380, 360, '#a9cbb8'], [1720, 400, '#e7a7a7']];
    for (const [x, w, c] of bs) { rr(g, x, 250, w, 420, 4); fill(g, c); ink(g, 6); for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { rr(g, x + 40 + k * (w - 80) / 3, 300 + r * 180, 60, 120, 28); fill(g, '#3a4a5a'); ink(g, 4); }
      g.beginPath(); g.moveTo(x - 10, 440); g.lineTo(x + w + 10, 440); ink(g, 8, '#222'); for (let k = 0; k <= w; k += 22) { g.beginPath(); g.moveTo(x + k, 440); g.lineTo(x + k, 480); ink(g, 3, '#222'); } g.beginPath(); g.moveTo(x - 10, 480); g.lineTo(x + w + 10, 480); ink(g, 5, '#222'); }
    g.fillStyle = '#d8c39a'; g.fillRect(-400, 660, W + 800, H); g.beginPath(); g.moveTo(-400, 660); g.lineTo(W + 400, 660); ink(g, 5);
    for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(hash(i) * 2400 - 200, 700 + hash(i + 2) * 380, 40, 10, 0, 0, 7); fill(g, 'rgba(120,90,50,.2)'); }
  },
};

// ---------- banderas animadas en el mástil ----------
const flagWave = (g: Ctx, x: number, y: number, w: number, h: number, t: number, draw: (g: Ctx, w: number, h: number) => void) => {
  const n = 24; for (let i = 0; i < n; i++) { const sx = (i / n) * w, sw = w / n + 1, dy = Math.sin(t / 5 + i / 4) * 8 * (i / n);
    g.save(); g.beginPath(); g.rect(x + sx, y + dy, sw, h); g.clip(); g.translate(x, y + dy); draw(g, w, h); g.restore(); }
  g.beginPath(); g.rect(x, y, w, h); ink(g, 4);
};
export const FLAGS = {
  fr: (g: Ctx, w: number, h: number) => { g.fillStyle = '#21409a'; g.fillRect(0, 0, w / 3, h); g.fillStyle = '#fff'; g.fillRect(w / 3, 0, w / 3, h); g.fillStyle = '#d22630'; g.fillRect(2 * w / 3, 0, w / 3, h); },
  us15: (g: Ctx, w: number, h: number) => { for (let i = 0; i < 15; i++) { g.fillStyle = i % 2 ? '#fff' : '#bf1e2e'; g.fillRect(0, i * h / 15, w, h / 15 + 1); } g.fillStyle = '#1f3a7a'; g.fillRect(0, 0, w * 0.42, h * 8 / 15);
    g.fillStyle = '#fff'; for (let i = 0; i < 15; i++) { const c = i % 5, r = Math.floor(i / 5); g.beginPath(); g.arc(14 + c * (w * 0.42 - 28) / 4, 14 + r * (h * 8 / 15 - 28) / 2, 4.5, 0, 7); g.fill(); } },
};
export {flagWave};

// ---------- escenario + reparto ----------
export type Actor = {o: any; x: number; y: number; s: number; opts?: any; flip?: boolean; z?: number};
export const Stage: React.FC<{vw?: number; vh?: number; f: number; set: string; photo?: string; fore?: string; cam: {x: number; y: number; z: number}; actors: Actor[]; extra?: (g: Ctx, f: number) => void; tint?: string}> = ({vw = W, vh = H, f, set, photo, fore, cam, actors, extra, tint}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  cam = {...cam, z: cam.z * (1 + 0.004 * downK(f, 7))};
  useLayoutEffect(() => {
    const c = ref.current!; const g = c.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, vw, vh);
    // fondo con paralaje (se mueve menos que el primer término)
    const bz = 1 + (cam.z - 1) * 0.6;
    g.save(); g.translate(W / 2, H / 2); g.scale(bz, bz); g.translate(-W / 2 - (cam.x - W / 2) * 0.6, -H / 2 - (cam.y - H / 2) * 0.6);
    if (!photo) SETS[set](g, f); g.restore();
    g.save(); g.translate(vw / 2, vh / 2); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y);
    if (extra) extra(g, f);
    [...actors].sort((a, b) => (a.z ?? a.y) - (b.z ?? b.y)).forEach((a) => {
      // sombra en el suelo
      g.save(); g.translate(a.x, a.y); g.scale(a.s, a.s); g.beginPath(); g.ellipse(0, 4, 110, 24, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,.28)'; g.fill();
      if (a.flip) g.scale(-1, 1);
      rick(g, a.o, a.opts || {}); g.restore();
    });
    if (fore) SETS[fore](g, f);
    g.restore();
    if (tint) { g.fillStyle = tint; g.fillRect(0, 0, vw, vh); }
    // brillo suave de cara (regla del kit: screen ~0.4) + viñeta
    g.globalCompositeOperation = 'screen'; g.fillStyle = rg(g, vw / 2, vh * 0.4, 50, 900, [[0, 'rgba(255,240,220,.10)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(0, 0, vw, vh); g.globalCompositeOperation = 'source-over';
    g.fillStyle = rg(g, vw / 2, vh / 2, 600, 1250, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.42)']]); g.fillRect(0, 0, vw, vh);
  });
  const bz = 1 + (cam.z - 1) * 0.55;
  return <>
    {photo && <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#000'}}>
      <Img src={staticFile(photo)} style={{position: 'absolute', left: vw > vh ? -240 : -(vh * 16 / 9 * 1.05 - vw) / 2, top: vw > vh ? -135 : -vh * 0.025, width: vw > vh ? 2400 : vh * 16 / 9 * 1.05, height: vw > vh ? 1350 : vh * 1.05, transformOrigin: '50% 50%',
        transform: `scale(${bz * 1.02}) translate(${-(cam.x - vw / 2) * 0.35}px,${-(cam.y - vh / 2) * 0.35}px)`, filter: 'blur(3px) saturate(1.12) brightness(0.9) contrast(1.05)'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,.35) 100%)'}} />
    </div>}
    <canvas ref={ref} width={vw} height={vh} style={{position: 'absolute', inset: 0, width: vw, height: vh}} />
  </>;
};
