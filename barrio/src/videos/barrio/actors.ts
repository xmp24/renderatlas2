// v6 actors: 2D characters redrawn EVERY frame (continuous motion, no pose quantization) on a canvas whose
// resolution follows their size on screen; cylindrical billboards standing in the 3D world, with a soft contact
// shadow and a real cast shadow (alpha-tested depth). Plus a performer that turns timed cues into a Draw state
// with reference-style acting: instant face swaps hidden by a quick blink, eased-overshoot arm gestures, auto blinks,
// head tilt / lean / turn eased, mouth flaps while talking, anticipation squash on big takes, walk cycles from motion.
import * as THREE from "three";
import { drawChar, Draw, Look, LOOKS, FACES, POSES, CW, CH, FOOT, ArmPose, Face } from "./char";

export const UNIT = 1.8 / 1000; // metres per design unit (character 1000 units tall = 1.8 m)

// --------------------------------------------------------------------------------- performer
export type Cue = {
  t: number;
  face?: string | Face; pose?: string; look?: [number, number]; turn?: number; tilt?: number; lean?: number;
  propL?: string | null; propR?: string | null; pop?: number; hat?: number; tint?: string | null; tintK?: number;
  jit?: number; sit?: number; blink?: boolean; snap?: boolean;
};
export type Talk = [number, number, number?]; // t0, t1, energy
const sm = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const backOut = (x: number) => { const k = Math.max(0, Math.min(1, x)); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const hh = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

export type Perf = { cues: Cue[]; talk?: Talk[]; seed: number };
/** state at time t from the cue list (sorted). Continuous for everything except the face drawing. */
export function perform(t: number, P: Perf, base: Partial<Draw> = {}): Draw {
  const cues = P.cues;
  // scalar channels: eased from the previous value to the new one over `dur`
  const chan = (get: (c: Cue) => number | undefined, def: number, dur = 0.35) => {
    let v = def, from = def, t0 = -1e9;
    for (const c of cues) { const x = get(c); if (x === undefined) continue; if (c.t > t) break; from = v0(from, t0, v, c.t, dur); v = x; t0 = c.t; }
    return v0(from, t0, v, t, dur);
  };
  function v0(from: number, t0: number, to: number, t: number, dur: number) { return from + (to - from) * sm((t - t0) / dur); }
  let face: Face = FACES.neutral, faceT = -1e9, poseA: ArmPose = POSES.idle, poseB: ArmPose = POSES.idle, poseT = -1e9;
  let propL: string | undefined, propR: string | undefined, tint: string | undefined, popT = -1e9, popA = 0, hatT = -1e9, hatA = 0;
  for (const c of cues) {
    if (c.t > t) break;
    if (c.face) { face = typeof c.face === "string" ? FACES[c.face] : c.face; faceT = c.t; }
    if (c.pose) { const k = backOut((c.t - poseT) / 0.32); poseA = mixPose(poseA, poseB, Math.min(1, k)); poseB = POSES[c.pose]; poseT = c.t; }
    if (c.propL !== undefined) propL = c.propL ?? undefined;
    if (c.propR !== undefined) propR = c.propR ?? undefined;
    if (c.tint !== undefined) tint = c.tint ?? undefined;
    if (c.pop) { popT = c.t; popA = c.pop; }
    if (c.hat) { hatT = c.t; hatA = c.hat; }
  }
  const armK = Math.min(1.12, backOut((t - poseT) / 0.32));
  // blinks: around every face swap (hides the swap, 0.13 s) + auto blinks every 1.6-3.6 s
  let blink = 0;
  const dsw = t - faceT; if (dsw > -0.07 && dsw < 0.07) blink = Math.max(blink, 1 - Math.abs(dsw) / 0.07);
  let tb = hh(P.seed) * 2;
  for (let n = 0; tb < t + 0.2 && n < 200; n++) { const d = t - tb; if (d > -0.06 && d < 0.09) blink = Math.max(blink, 1 - Math.abs(d - 0.015) / 0.075); tb += 1.6 + 2.0 * hh(P.seed * 7 + n); }
  for (const c of cues) if (c.blink && Math.abs(t - c.t) < 0.08) blink = Math.max(blink, 1 - Math.abs(t - c.t) / 0.08);
  // talk mouth: syllables ~7.5 Hz with variation, envelope in/out
  let talk = 0;
  for (const [a, b, e] of P.talk ?? []) if (t > a - 0.05 && t < b + 0.05) {
    const env = sm((t - a) / 0.06) * sm((b - t) / 0.08), ph = t * 7.4 * Math.PI * 2 + Math.sin(t * 3.1 + P.seed) * 2.2;
    talk = Math.max(talk, env * (e ?? 1) * (0.25 + 0.75 * Math.abs(Math.sin(ph * 0.5)) * (0.6 + 0.4 * hh(Math.floor(t * 7.4) + P.seed))));
  }
  // takes: anticipation (squash) then stretch, then settle
  let squash = 1; const dp = t - popT;
  if (dp > -0.1 && dp < 0.45) squash = dp < 0 ? 1 + popA * 0.12 * (1 + dp / 0.1) * 0 + popA * 0.12 * sm((dp + 0.1) / 0.1) : 1 + popA * 0.12 - popA * 0.32 * Math.sin(Math.min(1, dp / 0.2) * Math.PI) * (dp < 0.2 ? 1 : 0) - popA * 0.12 * sm(dp / 0.12) + popA * 0.05 * Math.sin(Math.max(0, dp - 0.2) * 30) * Math.exp(-(dp - 0.2) * 12) * (dp > 0.2 ? 1 : 0);
  const dh = t - hatT, hatOff = dh > 0 && dh < 0.7 ? hatA * Math.sin((dh / 0.7) * Math.PI) : 0;
  const breathe = Math.sin(t * 2.3 + P.seed) * 5;
  return {
    t, seed: P.seed, face, talk, blink,
    lookX: chan((c) => c.look?.[0], 0, 0.18), lookY: chan((c) => c.look?.[1], 0, 0.18),
    turn: chan((c) => c.turn, 0, 0.3), headTilt: chan((c) => c.tilt, 0, 0.35) + Math.sin(t * 1.3 + P.seed) * 2.2 + talk * Math.sin(t * 9) * 2,
    lean: chan((c) => c.lean, 0, 0.4) + Math.sin(t * 1.1 + P.seed * 2) * 1.2,
    squash, bob: breathe, armA: poseA, armB: poseB, armK, armJitter: chan((c) => c.jit, 0, 0.3) + talk * 0.5,
    walk: 0, phase: 0, run: 0, tuck: 0, sit: chan((c) => c.sit, 0, 0.3), propL, propR, propK: 1, hatOff,
    tint, tintK: chan((c) => c.tintK, 0, 0.4),
    ...base,
  } as Draw;
}
const mixPose = (a: ArmPose, b: ArmPose, k: number): ArmPose => ({
  l: [a.l[0] + (b.l[0] - a.l[0]) * k, a.l[1] + (b.l[1] - a.l[1]) * k, (a.l[2] ?? 0) + ((b.l[2] ?? 0) - (a.l[2] ?? 0)) * k],
  r: [a.r[0] + (b.r[0] - a.r[0]) * k, a.r[1] + (b.r[1] - a.r[1]) * k, (a.r[2] ?? 0) + ((b.r[2] ?? 0) - (a.r[2] ?? 0)) * k],
  lTop: k < 0.5 ? a.lTop : b.lTop, rTop: k < 0.5 ? a.rTop : b.rTop,
});

// --------------------------------------------------------------------------------- motion paths
export type PK = [number, number, number, number?]; // t, x, z, y
/** smooth position along timed keys (Hermite in time), plus the travelled distance (for the walk phase) */
/** giro suave: media circular de la orientación objetivo en los últimos `win` s (sin estado; quita los giros de golpe al arrancar/parar) */
export const smoothYaw = (target: (t: number) => number, t: number, win = 0.3) => {
  let sx = 0, cy = 0; const N = 10;
  for (let k = 0; k < N; k++) { const w = 1 - k / N, a = (target(t - (win * k) / N) * Math.PI) / 180; sx += Math.sin(a) * w; cy += Math.cos(a) * w; }
  return (Math.atan2(sx, cy) * 180) / Math.PI;
};
/** orientación de un recorrido: hacia donde camina si se mueve, `rest` si está quieto, con giro suave */
export const pathYaw = (p: Path, t: number, rest: number | ((t: number) => number), win = 0.3) => smoothYaw((u) => {
  if (p.speed(u) > 0.2) { const [dx, dz] = p.dir(u); return (Math.atan2(dx, dz) * 180) / Math.PI; }
  return typeof rest === "function" ? rest(u) : rest;
}, t, win);
export class Path {
  K: PK[];
  constructor(K: PK[]) { this.K = K; }
  at(t: number): [number, number, number] {
    const K = this.K, n = K.length;
    if (n === 1 || t <= K[0][0]) return [K[0][1], K[0][3] ?? 0, K[0][2]];
    if (t >= K[n - 1][0]) return [K[n - 1][1], K[n - 1][3] ?? 0, K[n - 1][2]];
    let i = 0; while (t >= K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], u = sm((t - a[0]) / (b[0] - a[0])) * 0.35 + ((t - a[0]) / (b[0] - a[0])) * 0.65; // mostly linear (constant walk), eased ends
    const ease = i === 0 || i === n - 2 ? sm((t - a[0]) / (b[0] - a[0])) : u;
    return [a[1] + (b[1] - a[1]) * ease, (a[3] ?? 0) + ((b[3] ?? 0) - (a[3] ?? 0)) * ease, a[2] + (b[2] - a[2]) * ease];
  }
  dist(t: number) { let d = 0, p = this.at(this.K[0][0]); const t0 = this.K[0][0]; for (let x = t0 + 1 / 60; x <= t; x += 1 / 60) { const q = this.at(x); d += Math.hypot(q[0] - p[0], q[2] - p[2]); p = q; } return d; }
  speed(t: number) { const a = this.at(t - 1 / 60), b = this.at(t + 1 / 60); return Math.hypot(b[0] - a[0], b[2] - a[2]) * 30; }
  dir(t: number) { const a = this.at(t - 0.05), b = this.at(t + 0.05); return [b[0] - a[0], b[2] - a[2]]; }
}

// --------------------------------------------------------------------------------- the billboard actor
const blobTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(20,14,22,0.55)"); gr.addColorStop(0.6, "rgba(20,14,22,0.25)"); gr.addColorStop(1, "rgba(20,14,22,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t;
})();
const CARD_GEO = (() => { const g = new THREE.PlaneGeometry(CW * UNIT, CH * UNIT); g.translate(0, (FOOT - CH / 2) * UNIT, 0); return g; })();

export class Actor {
  cv = document.createElement("canvas"); g: CanvasRenderingContext2D; tex: THREE.CanvasTexture;
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; blob: THREE.Mesh; k = 0; look: Look;
  constructor(parent: THREE.Object3D, look: Look | string) {
    this.look = typeof look === "string" ? LOOKS[look] : look;
    this.g = this.cv.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: true });
    this.mesh = new THREE.Mesh(CARD_GEO, this.mat);
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    this.mesh.castShadow = true; this.mesh.renderOrder = 2;
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, toneMapped: false }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.renderOrder = 1;
    parent.add(this.mesh, this.blob);
    this.hide();
  }
  hide() { this.mesh.visible = false; this.blob.visible = false; }
  /** pose in the world and redraw. scale = character size multiplier; face = 1 right / -1 left (mirrors the drawing) */
  show(d: Draw, pos: [number, number, number], cam: THREE.PerspectiveCamera, outH: number, opts: { scale?: number; mirror?: boolean; tint?: THREE.Color; floorY?: number; shadow?: boolean; lift?: number; spin?: number } = {}) {
    const s = opts.scale ?? 1;
    this.mesh.visible = true;
    // resolution from projected size
    const p = new THREE.Vector3(pos[0], pos[1] + 1.0 * s, pos[2]).project(cam);
    const dist = cam.position.distanceTo(new THREE.Vector3(...pos)) || 1;
    const pxPerM = outH / (2 * Math.tan((cam.fov * Math.PI) / 360) * dist);
    const want = (CH * UNIT * s * pxPerM) / CH;
    void p;
    const k = Math.min(1.5, Math.max(0.12, Math.pow(1.25, Math.ceil(Math.log(want * 1.15) / Math.log(1.25)))));
    if (k !== this.k) { this.k = k; this.cv.width = Math.round(CW * k); this.cv.height = Math.round(CH * k); this.tex.dispose(); this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4; this.mat.map = this.tex; (this.mesh.customDepthMaterial as THREE.MeshDepthMaterial).map = this.tex; this.mat.needsUpdate = true; }
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(k, 0, 0, k, 0, 0);
    drawChar(g, this.look, d);
    this.tex.needsUpdate = true;
    // billboard (yaw toward the camera)
    this.mesh.position.set(pos[0], pos[1] + (opts.lift ?? 0), pos[2]);
    const yaw = Math.atan2(cam.position.x - pos[0], cam.position.z - pos[2]);
    this.mesh.rotation.set(0, yaw, opts.spin ?? 0, "YXZ");
    this.mesh.scale.set(opts.mirror ? -s : s, s, s);
    if (opts.tint) this.mat.color.copy(opts.tint); else this.mat.color.setRGB(1, 1, 1);
    this.mesh.castShadow = opts.shadow ?? true;
    const fy = opts.floorY ?? 0;
    const air = Math.max(0, pos[1] + (opts.lift ?? 0) - fy);
    this.blob.visible = air < 1.5;
    this.blob.position.set(pos[0], fy + 0.03, pos[2]);
    const bs = (0.85 - air * 0.3) * s; this.blob.scale.set(bs * 1.2, bs * 0.55, 1);
    (this.blob.material as THREE.MeshBasicMaterial).opacity = 1 - air / 1.5;
  }
}

/** walk state from a path at time t (walk amount, phase, facing) */
export function walkState(path: Path, t: number, stride = 1.1) {
  const sp = path.speed(t), walk = Math.min(1, sp / 0.6), run = Math.max(0, Math.min(1, (sp - 2.2) / 2.5));
  const phase = (path.dist(t) / (stride * (1 + run * 0.8))) * Math.PI;
  const [dx, dz] = path.dir(t);
  return { walk, run, phase, dx, dz, bob: -Math.abs(Math.sin(phase)) * 22 * walk };
}
