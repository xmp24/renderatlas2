import {T} from './geo';
// camera: keys [t, cx, cy, z, moveDur]; van Wijk smooth zoom between views + gentle drift so it never stops
export type View = [number, number, number]; // cx, cy, z (screen px per world px)
const KEYS: number[][] = T.cam;
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const RHO = 1.35;
const vw = (p0: View, p1: View, u: number): View => {
  const ux0 = p0[0], uy0 = p0[1], w0 = 1920 / p0[2];
  const ux1 = p1[0], uy1 = p1[1], w1 = 1920 / p1[2];
  const dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy;
  if (d2 < 1e-6) { const w = w0 * Math.exp(Math.log(w1 / w0) * u); return [ux0, uy0, 1920 / w]; }
  const d1 = Math.sqrt(d2), b0 = (w1 * w1 - w0 * w0 + RHO ** 4 * d2) / (2 * w0 * RHO * RHO * d1), b1 = (w1 * w1 - w0 * w0 - RHO ** 4 * d2) / (2 * w1 * RHO * RHO * d1);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), S = (r1 - r0) / RHO;
  const s = u * S, coshr0 = Math.cosh(r0), uu = (w0 / (RHO * RHO * d1)) * (coshr0 * Math.tanh(RHO * s + r0) - Math.sinh(r0));
  const w = (w0 * coshr0) / Math.cosh(RHO * s + r0);
  return [ux0 + uu * dx, uy0 + uu * dy, 1920 / w];
};
const drift = (v: View, dt: number, seed: number): View => {
  const k = Math.min(dt, 14);
  const zz = v[2] * (1 + 0.0055 * k);
  const a = 5 / v[2];
  return [v[0] + a * Math.sin(dt * 0.37 + seed) , v[1] + a * 0.6 * Math.sin(dt * 0.29 + seed * 1.7), zz];
};
const FROM: View[] = [];
const evalKey = (i: number, t: number): View => {
  const k = KEYS[i]; const to: View = [k[1], k[2], k[3]];
  const md = Math.max(0.05, k[4]);
  const u = (t - k[0]) / md;
  if (u < 1) return vw(FROM[i], to, ease(Math.max(0, u)));
  return drift(to, t - k[0] - md, i * 1.3);
};
for (let i = 0; i < KEYS.length; i++) FROM[i] = i === 0 ? [KEYS[0][1], KEYS[0][2], KEYS[0][3]] : evalKey(i - 1, KEYS[i][0]);
export const camAt = (t: number): View => {
  let i = 0;
  while (i + 1 < KEYS.length && KEYS[i + 1][0] <= t) i++;
  return evalKey(i, Math.max(t, KEYS[0][0]));
};
export const w2s = (v: View, x: number, y: number) => [(x - v[0]) * v[2] + 960, (y - v[1]) * v[2] + 540];
