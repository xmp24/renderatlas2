// piezas compartidas de la tanda 2: país grande relleno de «Indonesias» (Dentro) y globo terráqueo (Globo)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {back, camino, cl, hexEn, letra, O, rnd, suave} from './kit';
import DG from './dentro_geo.json';
import GL from './globo.json';
import PG from './paises_globo.json';
const COL = ['#e4233b', '#ffd84a', '#23b5a0', '#a05cf0', '#fff6df'];
export const Dentro: React.FC<{t: number; a: number; b: number; k: 'br' | 'au'; llena: number; paso: number; titulo: React.ReactNode; pie: React.ReactNode; fondo: string; borde: string}> = ({t, a, b, k, llena, paso, titulo, pie, fondo, borde}) => {
  const g = (DG as any)[k], v = suave((t - a) / 0.3) * (1 - suave((t - b + 0.25) / 0.25)); if (v < 0.01) return null; const e = back((t - a) / 0.45), d = camino(g.r), N = Math.floor(g.n);
  const cen = Array.from({length: N}, (_, q) => {const h = g.h.filter((x: number[]) => x[2] === q); return [h.reduce((z: number, x: number[]) => z + x[0], 0) / h.length, h.reduce((z: number, x: number[]) => z + x[1], 0) / h.length];});
  return <AbsoluteFill style={{opacity: v}}><AbsoluteFill style={{background: 'rgba(8,24,60,.62)'}} /><svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}><g transform={`translate(540 ${k === 'br' ? 900 : 860}) scale(${(k === 'br' ? 1.12 : 1.16) * e}) rotate(${Math.sin(t * 1.5) * 1.2})`} strokeLinejoin="round"><path d={d} fill="#1a1208" opacity={0.4} transform="translate(16 26)" /><path d={d} fill={borde} stroke={O} strokeWidth={14} transform="translate(5 13)" /><path d={d} fill={fondo} stroke={O} strokeWidth={5} /><clipPath id={'dn' + k}><path d={d} /></clipPath><g clipPath={`url(#dn${k})`}>{g.h.map((h: number[], i: number) => {const q = t - llena - h[2] * paso - rnd(i) * paso * 0.7; return h[2] < N && q > 0 ? <path key={i} d={hexEn(h[0], h[1], g.s * (0.97 + 0.5 * Math.max(0, 1 - q / 0.2)))} fill={COL[h[2]]} stroke={O} strokeOpacity={0.3} strokeWidth={1.5} /> : null;})}</g><path d={d} fill="none" stroke="#fff" strokeWidth={5} />
    {cen.map((c, q) => {const s = back((t - llena - (q + 0.8) * paso) / 0.25); return s > 0.02 && t > llena + (q + 0.8) * paso && <text key={q} x={c[0]} y={c[1] + 34} transform={`translate(${c[0]} ${c[1]}) scale(${s}) translate(${-c[0]} ${-c[1]})`} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={100} fill="#fff" stroke={O} strokeWidth={16} paintOrder="stroke">{q + 1}</text>;})}</g></svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 372, ...letra(92, '#fff', 20)}}>{titulo}</div>{t > llena + N * paso && <div style={{position: 'absolute', left: 0, right: 0, top: 1318, ...letra(84, '#ffd84a', 18), transform: `scale(${back((t - llena - N * paso) / 0.25)})`}}>{pie}</div>}</AbsoluteFill>;
};
const Q = Math.PI / 180;
export type Vista = {lo: number; la: number; R: number; x: number; y: number};
export const enGlobo = (c: Vista) => {const sf = Math.sin(c.la * Q), cf = Math.cos(c.la * Q); return (lo: number, la: number, h = 0) => {const l = (lo - c.lo) * Q, a = Math.sin(la * Q), b = Math.cos(la * Q), z = sf * a + cf * b * Math.cos(l), r = c.R * (1 + h); return {x: c.x + r * b * Math.sin(l), y: c.y - r * (cf * a - sf * b * Math.cos(l)), z};};};
export const Globo: React.FC<{c: Vista; costa?: boolean; pinta?: {k: string; c: string; o?: number}[]; tono?: string}> = ({c, costa, pinta = [], tono}) => {
  const p = enGlobo(c), trozo = (q: number[][]) => {let vis = false; const o = q.map(([a, b]) => {const v = p(a, b); if (v.z > 0) {vis = true; return `${v.x.toFixed(1)},${v.y.toFixed(1)}`;} const dx = v.x - c.x, dy = v.y - c.y, m = Math.hypot(dx, dy) || 1; return `${(c.x + (dx / m) * c.R).toFixed(1)},${(c.y + (dy / m) * c.R).toFixed(1)}`;}); return vis ? 'M' + o.join('L') + 'Z' : '';};
  const T0 = (GL as any[]).map(([i, q]) => [i, trozo(q)]).filter((x) => x[1]);
  return <g><defs><radialGradient id="glo" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stopColor="#4fb0ea" /><stop offset="0.6" stopColor="#2874b4" /><stop offset="1" stopColor="#123f78" /></radialGradient><radialGradient id="gls" cx="0.36" cy="0.3" r="0.78"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#020a24" stopOpacity={0.55} /></radialGradient></defs>
    <circle cx={c.x} cy={c.y} r={c.R * 1.045} fill="#8fd4ff" opacity={0.25} /><circle cx={c.x} cy={c.y} r={c.R} fill="url(#glo)" stroke={O} strokeWidth={8} />
    <path d={T0.filter((x) => !x[0]).map((x) => x[1]).join('')} fill={tono ?? '#7fb356'} stroke="#3f6b2c" strokeWidth={2.4} strokeLinejoin="round" /><path d={T0.filter((x) => x[0]).map((x) => x[1]).join('')} fill="#f7ecd0" stroke="#d42a2a" strokeWidth={costa ? 5 : 3} strokeLinejoin="round" />{pinta.map((q) => (q.o ?? 1) > 0.01 && <path key={q.k} d={(PG as any)[q.k].map(trozo).join('')} fill={q.c} fillOpacity={q.o ?? 1} stroke="#fff" strokeOpacity={q.o ?? 1} strokeWidth={4} strokeLinejoin="round" />)}<circle cx={c.x} cy={c.y} r={c.R} fill="url(#gls)" /></g>;
};
