// Convierte la ficha de un Short (sN_cfg.json) en el vídeo. Para un Short nuevo no hay que tocar este archivo.
import React from 'react';
import {Cfg, crear, circ, estre} from './CabeGen';
import BAN from './banderas_cabe.json';

type Forma = [string, unknown, string];
type Ban = {nom: string; lado: string; tex: string; eje: string; b: [number, string][]; d: Forma[]};
const B = BAN as unknown as Record<string, Ban>;
const TODAS = ['uy', 'pt', 'cu', 'ch', 'be', 'cr', 'x1', 'x2', 'x3', 'x4'] as const;
// formas de la bandera (coordenadas 0-1) -> polígonos
export const formas = (b: Ban, x0: number, y0: number, w: number, h: number): [number[][], string][] => b.d.map(([tipo, v, col]) => {
  const m = Math.min(w, h);
  if (tipo === 'p') return [(v as number[][]).map(([x, y]) => [x0 + x * w, y0 + y * h]), col];
  const n = v as number[];
  if (tipo === 'r') return [[[n[0], n[1]], [n[2], n[1]], [n[2], n[3]], [n[0], n[3]]].map(([x, y]) => [x0 + x * w, y0 + y * h]), col];
  return [tipo === 'c' ? circ(x0 + n[0] * w, y0 + n[1] * h, n[2] * m) : estre(x0 + n[0] * w, y0 + n[1] * h, n[2] * m), col];
});
export const enBola = (k: string) => (R: number) => {const b = B[k], S = b.b.reduce((a, z) => a + z[0], 0); let ac = 0;
  return <g>{b.b.map(([n, c], i) => {const a = (ac / S) * 2 * R - R, g = (n / S) * 2 * R + 1; ac += n; return b.eje === 'u' ? <rect key={i} x={a} y={-R} width={g} height={2 * R} fill={c} /> : <rect key={i} x={-R} y={a} width={2 * R} height={g} fill={c} />;})}
    {formas(b, -R * 0.86, -R * 0.86, R * 1.72, R * 1.72).map(([p, c], i) => <polygon key={'f' + i} points={p.map((q) => q.join(',')).join(' ')} fill={c} />)}</g>;};
const DE_SERIE = ['mx', 'es', 'ar', 'co', 'br', 'pe', 'cl', 'uy', 'ec', 'us', 'ca', 'fr', 'it', 'de', 'jp']; // su bola ya está dibujada en flags.tsx
export const RB = Object.fromEntries(Object.keys(B).filter((k) => !DE_SERIE.includes(k)).map((k) => [k, enBola(k)]));

type Geo = {real: Record<string, string>; anc: number[]; p: Record<string, {cen: number[]; caja: number[]}>};
type Extra = Pick<Cfg, 'SN' | 'S' | 'D' | 'P' | 'nombre' | 'grad' | 'preg' | 'BR0' | 'MX0A' | 'VAT' | 'MARES' | 'PUBLICO' | 'BALLENAS' | 'BARCOS'> & Partial<Cfg>;
const hacer = (G0: unknown, o: Extra) => {
  const G = G0 as Geo, IDS = TODAS.filter((i) => G.p[i]), de = <T,>(f: (id: (typeof TODAS)[number]) => T) => Object.fromEntries(IDS.map((i) => [i, f(i)])) as Record<(typeof TODAS)[number], T>, b = (i: string) => B[G.real[i]];
  const gap = 92 * (o.bola ?? 1), s = IDS.map((i) => [G.p[i].cen[0] - G.anc[0], G.p[i].cen[1] - G.anc[1]]); // cada bola se sienta en sus trocitos, sin pisar a otra
  for (let k = 0; k < 60; k++) for (let i = 0; i < IDS.length; i++) for (let j = 0; j < i; j++) {const dx = s[i][0] - s[j][0], dy = s[i][1] - s[j][1], d = Math.hypot(dx, dy) || 1; if (d < gap) {const e = (gap - d) / 2; s[i][0] += (dx / d) * e; s[i][1] += (dy / d) * e; s[j][0] -= (dx / d) * e; s[j][1] -= (dy / d) * e;}}
  return crear({GEO: G, K: 1, L0: 0, L1: 1, A0: 0, A1: 1, CTR: de(() => [0, 0] as [number, number]), NOM: de((i) => b(i).nom), LADO: de((i) => b(i).lado), TEX: de((i) => b(i).tex),
    SITIO: de((i) => s[IDS.indexOf(i)] as [number, number]), MX0: [0, 0], RB, BANDAS: de((i) => [b(i).eje, b(i).b] as [string, [number, string][]]),
    DIB: (id, c) => formas(b(id), c[0], c[1], c[2] - c[0], c[3] - c[1]), TAM: de((i) => (i === 'cr' ? 38 : i[0] === 'x' ? 34 : 60)), ...o});
};

export type Corto = {Comp: React.FC; DUR: number};
export const cabe = (SN: string, ficha: any, S: unknown, D: unknown, P: unknown, G: unknown): Corto =>
  hacer(G, {SN, S, D, P, nombre: ficha.nombre, grad: ficha.grad, VAT: ficha.VAT, preg: ficha.pregunta, ...({UNI: ficha.UNI, TIT: ficha.TIT, PIE: ficha.PIE} as object), ...ficha.escena});
