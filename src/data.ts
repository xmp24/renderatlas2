import GJ from './geo.json';
import TJ from './T.json';
export const T: any = TJ; export const G: any = GJ;
const P2 = (d: string) => (typeof Path2D !== 'undefined' ? new Path2D(d) : (null as any));
export type St = {k: string; name: string; ft: number; peak: string; w: string; lp: number[]; lr: number; pk: number[]; bb: number[]; pop: number; p: Path2D};
export const ST: St[] = Object.keys(G.states).map((k) => ({k, ...G.states[k], p: P2(G.states[k].d)}));
export const BY: Record<string, St> = {}; ST.forEach((s) => (BY[s.k] = s));
export const NBR: Record<string, Path2D[]> = {}; for (const w of Object.keys(G.worlds)) NBR[w] = G.worlds[w].nbr.map(P2);
export type View = [number, number, number];
export const camAt = (f: number): View => T.cam[Math.max(0, Math.min(T.cam.length - 1, Math.round(f)))] as View;
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ss = (x: number, a: number, b: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
// sea level in feet: monotone cubic through the keys
const K: number[][] = T.lvl; const n = K.length; const dl = K.slice(1).map((k, i) => (k[1] - K[i][1]) / Math.max(1e-6, k[0] - K[i][0]));
const mt = K.map((_, i) => (i === 0 || i === n - 1 ? 0 : dl[i - 1] * dl[i] <= 0 ? 0 : (2 * dl[i - 1] * dl[i]) / (dl[i - 1] + dl[i])));
export const level = (t: number) => {
  if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1];
  let i = 0; while (K[i + 1][0] < t) i++;
  const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * K[i][1] + (u3 - 2 * u2 + u) * h * mt[i] + (-2 * u3 + 3 * u2) * K[i + 1][1] + (u3 - u2) * h * mt[i + 1];
};
export const displaced = (ft: number) => { const D: number[][] = G.disp; for (let i = 1; i < D.length; i++) if (ft <= D[i][0]) { const u = (ft - D[i - 1][0]) / (D[i][0] - D[i - 1][0]); return D[i - 1][1] + u * (D[i][1] - D[i - 1][1]); } return D[D.length - 1][1]; };
export const outAt: Record<string, number> = {}; for (const [k, t] of T.out) outAt[k] = t;
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; };
export const lineAt = (t: number) => T.lines.find((l: any) => l.st && t >= l.t0 - 0.05 && t <= l.t1 + 0.1);
