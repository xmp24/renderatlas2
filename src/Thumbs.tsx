import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import {T, BY, View, clamp} from './data';
import {drawWorld, face, island, colOf, FLAG} from './world';
import {useWorld} from './Ocean';
type H = {k: string; x: number; y: number; R: number; lk: number[]; worry: number; panic: number; dead?: boolean; mo?: number; ball?: boolean; isl?: number};
const S: {v: View; ft: number; h: H[]; dim: number}[] = [
  {v: [1330, 850, 1.22], ft: 3000, dim: 0, h: [
    {k: 'CO', x: 1190, y: 851, R: 92, lk: [0.9, 0.2], worry: 0, panic: 0}, {k: 'TX', x: 1300, y: 1130, R: 82, lk: [0.9, -0.1], worry: 1, panic: 0.9}, {k: 'CA', x: 775, y: 900, R: 66, lk: [0.9, 0.3], worry: 1, panic: 0.7},
    {k: 'WY', x: 1112, y: 690, R: 60, lk: [0.6, 0.7], worry: 0.8, panic: 0}, {k: 'FL', x: 1900, y: 1200, R: 78, lk: [0, 0], worry: 1, panic: 1, dead: true, ball: true}, {k: 'NY', x: 1935, y: 700, R: 80, lk: [-0.8, 0.5], worry: 1, panic: 1, ball: true, isl: 0.55}, {k: 'NV', x: 850, y: 742, R: 58, lk: [0.9, 0.2], worry: 0.9, panic: 0.2}]},
  {v: [1690, 960, 1.75], ft: 720, dim: 0, h: [
    {k: 'FL', x: 1905, y: 1165, R: 118, lk: [-0.4, -0.7], worry: 1, panic: 1, ball: true, isl: 0.5}, {k: 'GA', x: 1838, y: 1040, R: 62, lk: [0.4, 0.9], worry: 1, panic: 0.8}, {k: 'TX', x: 1370, y: 1130, R: 96, lk: [0.95, 0.1], worry: 0.9, panic: 0.6}, {k: 'MO', x: 1530, y: 893, R: 70, lk: [0.8, 0.6], worry: 0.9, panic: 0.3}, {k: 'KY', x: 1780, y: 893, R: 52, lk: [0.6, 0.8], worry: 1, panic: 0.6}, {k: 'TN', x: 1745, y: 962, R: 46, lk: [0.6, 0.8], worry: 1, panic: 0.8}]},
  {v: [1300, 900, 1.15], ft: 13000, dim: 0.35, h: [
    {k: 'TX', x: 640, y: 1100, R: 92, lk: [0, 0], worry: 1, panic: 1, dead: true, ball: true}, {k: 'FL', x: 1990, y: 1130, R: 84, lk: [0, 0], worry: 1, panic: 1, dead: true, ball: true}, {k: 'NY', x: 1880, y: 800, R: 66, lk: [0, 0], worry: 1, panic: 1, dead: true, ball: true}, {k: 'CA', x: 730, y: 830, R: 66, lk: [0, 0], worry: 1, panic: 1, dead: true, ball: true},
    {k: 'CO', x: 1300, y: 1060, R: 150, lk: [-0.3, 0.8], worry: 1, panic: 0.8, ball: true, isl: 0.62}]},
];
export const Thumbs: React.FC = () => { const f = useCurrentFrame(); const r = useRef<HTMLCanvasElement>(null); const ok = useWorld(); useLayoutEffect(() => { if (!ok || !r.current) return; const c = r.current.getContext('2d')!; const s = S[f]; FLAG.noface = true; drawWorld(c, 'us', 1920, 1080, s.v, T.back + 1 + f, s.ft); FLAG.noface = false; c.setTransform(1, 0, 0, 1, 0, 0);
    if (s.dim) { c.fillStyle = `rgba(4,24,44,${s.dim})`; c.fillRect(0, 0, 1920, 1080); } const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(4,20,38,0.75)'); g.addColorStop(1, 'rgba(4,20,38,0)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 420);
    for (const h of s.h) { const x = (h.x - s.v[0]) * s.v[2] + 960, y = (h.y - s.v[1]) * s.v[2] + 540; if (h.isl) island(c, x, y, h.R, h.isl, colOf(h.k), 1, 1, 0.3);
      if (h.dead) { c.strokeStyle = 'rgba(230,250,255,0.75)'; c.lineWidth = 7; for (const e of [1.35, 1.75]) { c.beginPath(); c.ellipse(x, y + h.R * 0.75, h.R * e, h.R * 0.42 * e, 0, 0, 6.2832); c.stroke(); } }
      c.save(); c.translate(x, y); if (h.ball) { c.beginPath(); c.arc(0, 0, h.R * 1.12, 0, 6.2832); c.fillStyle = colOf(h.k); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = h.R * 0.12; c.stroke(); c.strokeStyle = '#161c28'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, h.R * 1.19, 0, 6.2832); c.stroke(); }
      face(c, h.R, h.lk, 0, h.mo || 0, false, h.worry, h.panic, !!h.dead); c.restore();
      if (h.dead) { c.save(); c.beginPath(); c.rect(x - h.R * 2, y + h.R * 0.62, h.R * 4, h.R); c.clip(); c.fillStyle = 'rgba(24,110,150,0.72)'; c.beginPath(); c.arc(x, y, h.R * 1.22, 0, 6.2832); c.fill(); c.restore(); }
      if (h.panic > 0.5 && !h.dead) for (const q of [-1, 1]) { c.fillStyle = 'rgba(160,230,255,0.95)'; c.strokeStyle = '#161c28'; c.lineWidth = 3; c.beginPath(); c.ellipse(x + q * h.R * 1.45, y - h.R * 0.85, h.R * 0.13, h.R * 0.2, q * 0.5, 0, 6.2832); c.fill(); c.stroke(); } }
  }); return <canvas ref={r} width={1920} height={1080} style={{display: 'block'}} />; };
void clamp; void BY;
