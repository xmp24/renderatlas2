// v6 camera: ONE continuous Hermite spline per track through timed keys (seconds), velocity-continuous everywhere
// (tangents from neighbouring keys, time-aware), then a Gaussian low-pass in time. No per-segment easing, so the
// camera never stops at a key unless two keys are made to coincide. Holds are written as slow drifts.
export type V3 = [number, number, number];
export type CKey = { t: number; pos: V3; at: V3; fov?: number; roll?: number; hold?: boolean };
export type CamS = { pos: V3; at: V3; fov: number; roll: number };

const herm = (p0: number, p1: number, m0: number, m1: number, u: number) => {
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m1;
};
// channels: position, look direction as yaw/pitch (unwrapped -> constant angular rate, never snaps through the
// camera), log distance to the look point, log tan(fov/2), roll
const chans = (k: CKey) => {
  const d = [k.at[0] - k.pos[0], k.at[1] - k.pos[1], k.at[2] - k.pos[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
  return [...k.pos, Math.atan2(d[0], d[2]), Math.asin(d[1] / L), Math.log(L), Math.log(Math.tan(((k.fov ?? 45) * Math.PI) / 360)), k.roll ?? 0];
};

/** monotone-ish (Fritsch-Carlson limited) tangents in time units, per channel */
function tangents(K: CKey[]) {
  const n = K.length, C = K.map(chans), m: number[][] = [];
  for (let i = 1; i < n; i++) { let y = C[i][3]; while (y - C[i - 1][3] > Math.PI) y -= 2 * Math.PI; while (y - C[i - 1][3] < -Math.PI) y += 2 * Math.PI; C[i][3] = y; }
  for (let i = 0; i < n; i++) {
    const row: number[] = [];
    for (let c = 0; c < C[0].length; c++) {
      if (K[i].hold) { row.push(0); continue; }
      if (i === 0 || i === n - 1) {
        const j = i === 0 ? 1 : n - 2, d = (C[i === 0 ? 1 : i][c] - C[i === 0 ? 0 : i - 1][c]) / (K[i === 0 ? 1 : i].t - K[i === 0 ? 0 : i - 1].t);
        void j; row.push(d * 0.5); continue;
      }
      const d0 = (C[i][c] - C[i - 1][c]) / (K[i].t - K[i - 1].t), d1 = (C[i + 1][c] - C[i][c]) / (K[i + 1].t - K[i].t);
      // weighted harmonic-ish blend: smooth through, and no overshoot when the direction reverses
      // PCHIP (Fritsch-Butland): weighted harmonic mean -> no overshoot, a fast segment does not spill into a slow one
      if (d0 * d1 <= 0) row.push(0);
      else { const h0 = K[i].t - K[i - 1].t, h1 = K[i + 1].t - K[i].t, w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; row.push((w1 + w2) / (w1 / d0 + w2 / d1)); }
    }
    m.push(row);
  }
  return { C, m };
}

export class Track {
  K: CKey[]; C: number[][]; m: number[][];
  constructor(keys: CKey[]) { this.K = keys.slice().sort((a, b) => a.t - b.t); const r = tangents(this.K); this.C = r.C; this.m = r.m; }
  raw(t: number): number[] {
    const K = this.K, n = K.length;
    if (t <= K[0].t) { const d = this.m[0]; return this.C[0].map((v, c) => v + d[c] * (t - K[0].t) * 0.5); }
    if (t >= K[n - 1].t) { const d = this.m[n - 1]; return this.C[n - 1].map((v, c) => v + d[c] * Math.min(t - K[n - 1].t, 1.5) * 0.5); }
    let i = 0; while (t >= K[i + 1].t) i++;
    const h = K[i + 1].t - K[i].t, u = (t - K[i].t) / h;
    return this.C[i].map((p0, c) => herm(p0, this.C[i + 1][c], this.m[i][c] * h, this.m[i + 1][c] * h, u));
  }
  at(t: number, sigma = 0.06): CamS {
    // Gaussian low-pass (sigma seconds), 9 taps
    const acc = new Array(9).fill(0); let ws = 0;
    for (let j = -4; j <= 4; j++) { const w = Math.exp(-(j * j) / 8); const v = this.raw(t + (j * sigma) / 2); for (let c = 0; c < 9; c++) acc[c] += v[c] * w; ws += w; }
    const v = acc.map((x) => x / ws);
    const L = Math.exp(v[5]), cp = Math.cos(v[4]);
    const at: V3 = [v[0] + Math.sin(v[3]) * cp * L, v[1] + Math.sin(v[4]) * L, v[2] + Math.cos(v[3]) * cp * L];
    return { pos: [v[0], v[1], v[2]], at, fov: (360 / Math.PI) * Math.atan(Math.exp(v[6])), roll: v[7] };
  }
}

// helpers
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scl = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** camera position at distance r from `at`, yaw deg (0 = camera on +z side looking -z), pitch deg (+ = above) */
export const orbit = (at: V3, r: number, yaw: number, pitch: number): V3 => {
  const a = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  return [at[0] + Math.sin(a) * Math.cos(p) * r, at[1] + Math.sin(p) * r, at[2] + Math.cos(a) * Math.cos(p) * r];
};
