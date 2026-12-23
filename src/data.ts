import GJ from './geo.json';
import TJ from './T.json';
export const T: any = TJ; export const G: any = GJ;
const P2 = (d: string) => (typeof Path2D !== 'undefined' ? new Path2D(d) : (null as any));
export type Reg = {k: string; name: string; ty: string; lp: number[]; lr: number; bb: number[]; p: Path2D; c: string};
export type View = [number, number, number];
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ss = (x: number, a: number, b: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; };
export const camAt = (f: number): View => T.cam[Math.max(0, Math.min(T.cam.length - 1, Math.round(f)))] as View;
const PAL = ['#F2A93B', '#E8674F', '#8CBF4B', '#B784D9', '#F4D35E', '#5FB57A', '#F08FB0', '#D98B5F'];
const COL: Record<string, string> = {};
const touch = (a: any, b: any) => a.bb[0] < b.bb[2] + 3 && b.bb[0] < a.bb[2] + 3 && a.bb[1] < b.bb[3] + 3 && b.bb[1] < a.bb[3] + 3;
export const EP: Record<string, Reg[]> = {};
for (const e of Object.keys(G.ep)) {
  const L: Reg[] = G.ep[e].map(([k, i, lp]: any) => ({k, ...G.pool[i], ...(lp ? {lp} : {}), p: P2(G.pool[i].d), c: ''}));
  const done: Reg[] = []; const use: Record<string, number> = {};
  for (const s of [...L].sort((a, b) => (COL[b.k] ? 1 : 0) - (COL[a.k] ? 1 : 0) || a.lp[0] - b.lp[0])) {
    if (s.ty === 'x') { s.c = '#A79E8B'; continue; }
    const bad = new Set(done.filter((o) => touch(o, s)).map((o) => o.c)); const pref = COL[s.k];
    s.c = pref && !bad.has(pref) ? pref : [...PAL].sort((a, b) => (use[a] || 0) - (use[b] || 0)).find((x) => !bad.has(x)) || PAL[Math.floor(hash(s.k) * 8)];
    if (!pref) COL[s.k] = s.c; use[s.c] = (use[s.c] || 0) + 1; done.push(s); }
  EP[e] = L; }
const LC: Record<string, string> = {SU: '#D3F1F4', JE: '#FFB81C', AB: '#D9482B', SQ: '#8A5AD6', LI: '#2FAE72', PH: '#2FAE72', KA: '#F6C62E', WV: '#F6C62E', SC: '#F2538B', NI: '#CFC9E6', JT: '#EE9A2E', CO: '#EE9A2E', DE: '#FFCF45', UT: '#FFCF45', FR: '#3DBE93', WS: '#F07A2D', TR: '#7C3FB0'};
export const LO: Record<string, Reg> = {}; for (const k of Object.keys(G.lost)) LO[k] = {k, ty: 'l', ...G.lost[k], p: P2(G.lost[k].d), c: LC[k] || '#fff'};
export const NBR: Path2D[] = G.nbr.map(P2); export const AKP = P2(G.ak.d), HIP = P2(G.hi.d), AKN: Path2D[] = G.aknbr.map(P2);
export const eraAt = (t: number) => { let i = 0; while (i + 1 < T.eras.length && T.eras[i + 1][0] <= t) i++; return {cur: T.eras[i][1] as string, prev: T.eras[Math.max(0, i - 1)][1] as string, u: clamp((t - T.eras[i][0]) / (T.eras[i][0] > T.q[0] - 12 ? 0.45 : 0.9))}; };
export const yearAt = (t: number) => { let i = 0; while (i + 1 < T.years.length && T.years[i + 1][0] <= t) i++; if (!i) return T.years[0][1]; const d = Math.abs(T.years[i][1] - T.years[i - 1][1]); const u = ss(t, T.years[i][0], T.years[i][0] + (d < 3 ? 0.3 : d > 100 ? 4.2 : 1.1)); return Math.round(T.years[i - 1][1] + (T.years[i][1] - T.years[i - 1][1]) * u); };
export const AL: Record<string, string> = {WV: 'KA', CO: 'JT', UT: 'DE'};
export const lineAt = (t: number) => T.lines.find((l: any) => l.st && t >= l.t0 - 0.05 && t <= l.t1 + 0.1);
export const lostNow = (t: number) => T.lost.filter((q: any) => t >= q[1] && t <= q[2] + 1.1);
