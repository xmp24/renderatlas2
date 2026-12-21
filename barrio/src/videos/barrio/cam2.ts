// Camera grammar v2 (STYLE_REF_v2.md): long fluid beats, each with 2-3 eased 3D moves, never a dead stop,
// no 2D whips. A beat's camera is a list of keys; between keys the lens travels on a Catmull-Rom curve
// (pos and look separately) timed by a per-segment ease. The result is low-passed with a 7-tap Gaussian in time
// (still a pure function of the frame), so joins between segments have no acceleration spikes
// (reference: p99 accel <= 40 px/f^2 at 1080w).
//
//   key({ f, pos, look, fov?, roll?, ease? })
//     ease = how the lens ARRIVES at this key from the previous one:
//       "move"  fast eased move (quick start, long settle): the default for pushes / arcs / cranes
//       "glide" symmetric smootherstep
//       "drift" linear: slow continuous drift, use for holds (2-4 % of the frame over the hold)
//       "in"    accelerate (leave a hold into a fast exit, e.g. a push-through that the dissolve covers)
//       "lin"   constant speed (middle keys of an arc / fly-over)
//   After the last key the lens keeps drifting with the last segment's velocity (capped), so the outgoing shot
//   still moves under a dissolve.
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Ease = "move" | "glide" | "drift" | "in" | "lin" | "out";
export type Key = { f: number; pos: V3; look: V3; fov?: number; roll?: number; ease?: Ease };

const c01 = (x: number) => Math.max(0, Math.min(1, x));
const smoother = (x: number) => x * x * x * (x * (6 * x - 15) + 10);
export const EASES: Record<Ease, (u: number) => number> = {
  // cubic-bezier(0.55, 0, 0.15, 1)-like: reaches 50 % of the travel at ~40 % of the time, then a long settle
  move: (u) => smoother(Math.pow(c01(u), 0.82)),
  glide: (u) => smoother(c01(u)),
  drift: (u) => c01(u),
  lin: (u) => c01(u),
  in: (u) => c01(u) ** 2.2,
  out: (u) => 1 - (1 - c01(u)) ** 2.2,
};

const cr = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
};
const crV = (a: V3, b: V3, c: V3, d: V3, t: number): V3 => [cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t), cr(a[2], b[2], c[2], d[2], t)];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** raw path sample (no smoothing). Segments marked "drift" use straight lines (holds must not bow). */
const raw = (K: Key[], f: number): Cam => {
  const n = K.length, fov = (k: Key) => k.fov ?? 40, roll = (k: Key) => k.roll ?? 0;
  if (f <= K[0].f) {
    // before the first key: continue backwards with the first segment's drift (for the incoming dissolve)
    if (n < 2) return { pos: K[0].pos, look: K[0].look, fov: fov(K[0]), roll: roll(K[0]) };
    const a = K[0], b = K[1], s = Math.max(-0.35, (f - a.f) / (b.f - a.f)) * (b.ease === "drift" || !b.ease ? 0.4 : 0.15);
    return { pos: a.pos.map((v, i) => v + (b.pos[i] - v) * s) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * s) as V3, fov: fov(a), roll: roll(a) };
  }
  if (f >= K[n - 1].f) {
    const b = K[n - 1];
    if (n < 2) return { pos: b.pos, look: b.look, fov: fov(b), roll: roll(b) };
    const a = K[n - 2], span = b.f - a.f, x = Math.min((f - b.f) / span, 0.6);
    // keep going at a slow drift in the last direction (capped at 15 % of the last segment per segment length)
    const s = x * 0.15;
    return { pos: b.pos.map((v, i) => v + (v - a.pos[i]) * s) as V3, look: b.look.map((v, i) => v + (v - a.look[i]) * s) as V3, fov: fov(b), roll: roll(b) };
  }
  let i = 0; while (f >= K[i + 1].f) i++;
  const a = K[i], b = K[i + 1], u = EASES[b.ease ?? "move"]((f - a.f) / (b.f - a.f));
  const p0 = K[Math.max(0, i - 1)], p3 = K[Math.min(n - 1, i + 2)];
  const straight = (b.ease ?? "move") === "drift";
  const pos = straight ? (a.pos.map((v, j) => lerp(v, b.pos[j], u)) as V3) : crV(p0.pos, a.pos, b.pos, p3.pos, u);
  const look = straight ? (a.look.map((v, j) => lerp(v, b.look[j], u)) as V3) : crV(p0.look, a.look, b.look, p3.look, u);
  // fov eased in tan space so a zoom reads as a constant-rate scale change
  const ta = Math.tan(((a.fov ?? 40) * Math.PI) / 360), tb = Math.tan(((b.fov ?? 40) * Math.PI) / 360);
  return { pos, look, fov: (360 / Math.PI) * Math.atan(ta * Math.pow(tb / ta, u)), roll: lerp(roll(a), roll(b), u) };
};

/** the never-still layer (STYLE_REF_v2 1: <3 % static frames): a constant slow orbit of the lens around its look point
 *  (deg per frame, + = counter-clockwise seen from above) and a slow push (fraction of the distance per frame).
 *  The subject stays framed; the background parallaxes ~2-5 px/f like the references' holds. */
export type Drift = { orbit: number; push: number };
export const DRIFT: Drift = { orbit: 0.09, push: 0.0012 };
const drifted = (c: Cam, f: number, d: Drift): Cam => {
  const a = (d.orbit * f * Math.PI) / 180, k = Math.max(0.6, 1 - d.push * f);
  const dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2], dy = c.pos[1] - c.look[1];
  const ca = Math.cos(a), sa = Math.sin(a);
  return { ...c, pos: [c.look[0] + (dx * ca - dz * sa) * k, c.look[1] + dy * k, c.look[2] + (dx * sa + dz * ca) * k] };
};

const GW = [0.06, 0.12, 0.2, 0.24, 0.2, 0.12, 0.06];
/** the beat camera at frame f (frames from the beat start): drift layer + Gaussian smoothing over +-3 frames */
export const path = (K: Key[], f: number, d: Drift = DRIFT): Cam => {
  const out: Cam = { pos: [0, 0, 0], look: [0, 0, 0], fov: 0, roll: 0 };
  for (let j = 0; j < 7; j++) {
    const c = drifted(raw(K, f + j - 3), f + j - 3, d), w = GW[j];
    for (let i = 0; i < 3; i++) { out.pos[i] += c.pos[i] * w; out.look[i] += c.look[i] * w; }
    out.fov += c.fov * w; out.roll += c.roll * w;
  }
  return out;
};

// ---------------- helpers for common reference moves ----------------
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scl = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
/** a point on a horizontal circle around c (angle in degrees, 0 = -z side, i.e. looking +z at c) */
export const around = (c: V3, r: number, deg: number, h: number): V3 => {
  const a = (deg * Math.PI) / 180;
  return [c[0] + Math.sin(a) * r, c[1] + h, c[2] - Math.cos(a) * r];
};
/** keys for an orbit of `deg0 -> deg1` around c, between frames f0 and f1 (n intermediate keys, eased in/out) */
export const arc = (c: V3, look: V3, r: number, h: number, deg0: number, deg1: number, f0: number, f1: number, fov: number, n = 8, roll = 0, ease: Ease = "glide"): Key[] => {
  // dense keys on linear segments with the ANGLE eased: constant curvature, no speed jumps at the inner keys
  const ks: Key[] = [];
  for (let k = 1; k <= n; k++) {
    const u = k / n, e = EASES[ease](u);
    ks.push({ f: f0 + (f1 - f0) * u, pos: around(c, r, deg0 + (deg1 - deg0) * e, h), look, fov, roll: roll * e, ease: "lin" });
  }
  return ks;
};
/** keys along any parametric move p(e) (e = eased 0..1), dense + linear like arc(): cranes, fly-overs, push-throughs */
export const along = (f0: number, f1: number, at: (e: number) => { pos: V3; look: V3; fov?: number; roll?: number }, ease: Ease = "move", n = 10): Key[] => {
  const ks: Key[] = [];
  for (let k = 1; k <= n; k++) { const u = k / n; ks.push({ f: f0 + (f1 - f0) * u, ...at(EASES[ease](u)), ease: "lin" }); }
  return ks;
};
/** pull the camera toward its look point: k = 1 -> unchanged, k = 0.3 -> 70 % closer */
export const toward = (pos: V3, look: V3, k: number): V3 => add(look, scl(sub(pos, look), k));
