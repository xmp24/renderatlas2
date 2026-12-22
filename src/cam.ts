import {T} from './geo';
// Camera v3: keys [t, cx, cy, z, moveDur]. Each move = van Wijk smooth zoom/pan (arcs out on long trips)
// driven by an S-curve whose velocity AND acceleration are continuous (raised-cosine ramps + cruise),
// plus a global, always-on drift (continuous for every t) and a gentle eased push-in while holding.
export type View = [number, number, number]; // cx, cy, z (screen px per world px)
const KEYS: number[][] = T.cam;
// ---- S-curve with smooth ramps: v(u) = raised-cosine up over [0,a], 1 in the middle, raised-cosine down over [1-a,1]
const A = 0.38, NS = 2048;
const TAB = new Float64Array(NS + 1);
{
  let acc = 0; TAB[0] = 0;
  const v = (u: number) => (u < A ? 0.5 - 0.5 * Math.cos((Math.PI * u) / A) : u > 1 - A ? 0.5 - 0.5 * Math.cos((Math.PI * (1 - u)) / A) : 1);
  for (let i = 1; i <= NS; i++) { const u0 = (i - 1) / NS, u1 = i / NS; acc += (v(u0) + v(u1)) * 0.5 / NS; TAB[i] = acc; }
  for (let i = 0; i <= NS; i++) TAB[i] /= acc;
}
export const ease = (u: number) => { if (u <= 0) return 0; if (u >= 1) return 1; const x = u * NS, i = Math.floor(x), f = x - i; return TAB[i] + (TAB[Math.min(NS, i + 1)] - TAB[i]) * f; };
const RHO = 1.4;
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
// eased push-in while holding: starts with zero velocity, saturates smoothly
const push = (dt: number) => { const k = Math.min(dt / 9, 1); return 0.035 * (k * k * (3 - 2 * k)); };
const FROM: View[] = [];
const evalKey = (i: number, t: number): View => {
  const k = KEYS[i]; const to: View = [k[1], k[2], k[3]];
  const md = Math.max(0.05, k[4]);
  const u = (t - k[0]) / md;
  if (u < 1) return vw(FROM[i], to, ease(Math.max(0, u)));
  return [to[0], to[1], to[2] * Math.exp(push(t - k[0] - md))];
};
for (let i = 0; i < KEYS.length; i++) FROM[i] = i === 0 ? [KEYS[0][1], KEYS[0][2], KEYS[0][3]] : evalKey(i - 1, KEYS[i][0]);
// global drift: smooth for all t (screen px + log-zoom breathing)
const drift = (v: View, t: number): View => {
  // elliptical drift: screen speed stays between ~0.3 and ~0.5 px/frame, never zero
  const w = 0.62; const dxs = 46 * Math.cos(w * t + 1.1), dys = 30 * Math.sin(w * t + 1.1);
  const lz = 0.02 * Math.sin(0.11 * t + 0.7);
  return [v[0] + dxs / v[2], v[1] + dys / v[2], v[2] * Math.exp(lz)];
};
export const camRaw = (t: number): View => {
  let i = 0;
  while (i + 1 < KEYS.length && KEYS[i + 1][0] <= t) i++;
  return evalKey(i, Math.max(t, KEYS[0][0]));
};
const CF: number[][] = (T as any).camf;
export const camAt = (t: number): View => {
  const x = Math.max(0, Math.min(CF.length - 1.000001, t * 60)); const i = Math.floor(x), u = x - i;
  const a = CF[i], b = CF[Math.min(CF.length - 1, i + 1)];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] * Math.pow(b[2] / a[2], u)];
};
export const w2s = (v: View, x: number, y: number) => [(x - v[0]) * v[2] + 960, (y - v[1]) * v[2] + 540];
// screen-space speed (px per frame at 60 fps) of the view, for motion blur
export const camSpeed = (t: number) => {
  const a = camAt(t - 1 / 120), b = camAt(t + 1 / 120); const z = (a[2] + b[2]) / 2;
  const pan = Math.hypot(b[0] - a[0], b[1] - a[1]) * z; const zoom = Math.abs(Math.log(b[2] / a[2])) * 900;
  return pan + zoom;
};
