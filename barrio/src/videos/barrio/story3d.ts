// "La última barra de pan" — 59.5 s, sin voz. Una sola cámara continua por la avenida, del café a la estación.
import { Track, CKey, V3 } from "./cam";
import { Path, smoothYaw } from "./actors";
import { Pose, gait, mix, Name } from "./cast3d";

export const T_END = 59.5;
export const MOOD = "morning";
const cl = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const R = (t: number, a: number, b: number) => sm((t - a) / (b - a));          // rampa 0→1 suavizada
const bk = (x: number) => { const k = cl(x), c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); }; // con rebote
const B = (t: number, a: number, b: number) => bk((t - a) / (b - a));
/** valor por claves [t, v] con transiciones suaves */
const K = (t: number, ks: [number, number][]) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) { const [a, va] = ks[i], [b, vb] = ks[i + 1]; if (t < b) return va + (vb - va) * sm((t - a) / (b - a)); } return ks[ks.length - 1][1]; };
const hh = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** ojos con parpadeo automático (1 abierto) */
const blink = (t: number, seed: number, base = 1) => { let tb = hh(seed) * 2; for (let n = 0; tb < t + 0.2 && n < 100; n++) { const d = t - tb; if (d > -0.06 && d < 0.08) return base * Math.min(1, Math.abs(d - 0.01) / 0.07); tb += 1.8 + 2.2 * hh(seed * 7 + n); } return base; };
const breathe = (t: number, s: number): Partial<Pose> => ({ lean: Math.sin(t * 2.1 + s) * 1.5, head: [Math.sin(t * 1.3 + s) * 2, Math.sin(t * 0.7 + s * 3) * 4, Math.sin(t * 1.1 + s) * 2], armL: [Math.sin(t * 2.1 + s) * 2, 4], armR: [Math.sin(t * 2.1 + s) * 2, -4] });
const yawOf = (p: Path, t: number) => { const [dx, dz] = p.dir(t); return (Math.atan2(dx, dz) * 180) / Math.PI; };
const walk = (who: string, p: Path, t: number, stride: number, runAt = 3): Partial<Pose> => {
  const sp = p.speed(t), amt = cl(sp / 0.5), run = cl((sp - 1.6) / runAt);
  return gait(who, (p.dist(t) / (stride * (1 + run * 0.6))) * Math.PI, amt, run);
};

// ------------------------------------------------------------------------------------------ lugares
export const Y_WALK = 0.15, PLAT = 0.9, TRACK_Z = 712, TRAIN_Y = -0.25;
export const TABLE: V3 = [19.3, 0.15, 300];
/** tren: avanza despacio hacia +x y acelera tras el robo */
export const trainX = (t: number) => 36.8 + 3.5 * (t - 45.6) + (t > 46.3 ? 0.8 * (t - 46.3) ** 2 : 0);
export const WIN_DX = -36.2;                         // ventana del último vagón respecto al tren
export const winX = (t: number) => trainX(t) + WIN_DX;

// ------------------------------------------------------------------------------------------ cámara
const CAM: CKey[] = [
  { t: 0.0, pos: [2, 58, 205], at: [18, 2, 300], fov: 52 },
  { t: 1.6, pos: [10, 16, 266], at: [20, 1.5, 300], fov: 50 },
  { t: 2.9, pos: [15.6, 2.0, 295.6], at: [21.0, 1.4, 300.3], fov: 46 },
  { t: 4.8, pos: [16.3, 1.75, 297.4], at: [20.2, 1.3, 300.0], fov: 42 },
  { t: 6.3, pos: [17.5, 1.5, 298.2], at: [19.4, 1.1, 300.0], fov: 36 },
  { t: 8.0, pos: [17.0, 1.6, 297.5], at: [19.8, 1.35, 300.1], fov: 40 },
  { t: 9.2, pos: [15.4, 1.5, 300.5], at: [17.8, 1.0, 282], fov: 50 },
  { t: 9.9, pos: [15.2, 1.45, 302.5], at: [18.0, 1.0, 288], fov: 54 },
  { t: 10.6, pos: [15.1, 1.4, 303.0], at: [18.6, 1.1, 299.3], fov: 54 },
  { t: 11.1, pos: [15.4, 1.5, 298.0], at: [19.9, 1.4, 300.4], fov: 44 },
  { t: 12.2, pos: [15.2, 2.2, 304], at: [15.0, 1.0, 322], fov: 50 },
  { t: 13.3, pos: [10.9, 1.6, 330.5], at: [13.0, 1.3, 338.2], fov: 46 },
  { t: 14.6, pos: [10.8, 1.45, 333.4], at: [12.8, 0.9, 338.4], fov: 44 },
  { t: 15.3, pos: [10.4, 1.8, 336], at: [13.4, 1.1, 349], fov: 48 },
  { t: 16.2, pos: [10.8, 2.4, 352], at: [13.4, 1.2, 372], fov: 50 },
  { t: 17.6, pos: [11.8, 1.4, 380.0], at: [14.6, 1.25, 386.8], fov: 46 },
  { t: 19.0, pos: [11.9, 1.6, 382.2], at: [14.0, 1.7, 387.5], fov: 50 },
  { t: 20.0, pos: [12.0, 1.5, 383.2], at: [14.8, 1.3, 386.8], fov: 42 },
  { t: 20.8, pos: [11.0, 2.2, 395], at: [13.5, 1.2, 405], fov: 50 },
  { t: 22.3, pos: [11.5, 1.6, 446], at: [13.8, 1.2, 432], fov: 48 },
  { t: 23.6, pos: [11.8, 1.5, 441], at: [14.0, 1.25, 431.5], fov: 46 },
  { t: 24.4, pos: [11.6, 1.4, 434.5], at: [14.0, 0.8, 428.5], fov: 44 },
  { t: 25.2, pos: [11.0, 2.4, 438], at: [13.8, 1.2, 452], fov: 50 },
  { t: 27.6, pos: [11.6, 1.9, 467], at: [14.4, 1.25, 478], fov: 50 },
  { t: 29.0, pos: [11.0, 1.9, 503.0], at: [15.2, 1.3, 492], fov: 46 },
  { t: 29.9, pos: [11.8, 1.7, 502.0], at: [16.4, 1.2, 493.0], fov: 44 },
  { t: 30.7, pos: [12.0, 2.4, 495], at: [13.6, 1.2, 512], fov: 52 },
  { t: 33.4, pos: [10.2, 1.7, 567], at: [14.2, 1.2, 555], fov: 46 },
  { t: 35.0, pos: [10.6, 1.6, 562.5], at: [14.6, 1.35, 555.4], fov: 42 },
  { t: 36.0, pos: [10, 6, 562], at: [12, 1.5, 592], fov: 52 },
  { t: 38.5, pos: [4, 14, 612], at: [5, 2, 682], fov: 52 },
  { t: 40.5, pos: [0.5, 4.5, 672], at: [3, 1.5, 700], fov: 50 },
  { t: 42.0, pos: [-1.6, 2.6, 699.0], at: [1.4, 1.9, 707.5], fov: 48 },
  { t: 43.4, pos: [-0.7, 2.5, 703.0], at: [0.6, 2.3, 709.6], fov: 44 },
  { t: 45.6, pos: [-0.3, 2.6, 704.0], at: [0.7, 2.6, 710.0], fov: 40 },
  { t: 46.8, pos: [0.1, 2.35, 705.4], at: [0.6, 2.25, 709.3], fov: 38 },
  { t: 48.0, pos: [winX(48) - 2.2, 3.0, 707.0], at: [winX(48) + 0.3, 2.95, 710.3], fov: 42 },
  { t: 49.5, pos: [winX(49.5) - 2.4, 3.0, 706.8], at: [winX(49.5) + 0.3, 2.95, 710.3], fov: 42 },
  { t: 50.7, pos: [3.0, 4.2, 697.0], at: [0.2, 1.6, 707.4], fov: 50 },
  { t: 53.0, pos: [1.8, 3.8, 698.2], at: [0.0, 1.6, 707.4], fov: 50 },
  { t: 55.3, pos: [1.2, 3.6, 699.0], at: [0.0, 1.6, 707.4], fov: 48 },
  { t: 57.2, pos: [2.5, 9, 691], at: [0.5, 2, 707], fov: 50 },
  { t: 59.5, pos: [0, 28, 655], at: [0, 4, 712], fov: 52 },
];
export const TRACK = new Track(CAM);

// ------------------------------------------------------------------------------------------ reparto
export type Role = { id: string; who: Name; t0: number; t1: number; clipY?: number; pose: (t: number) => Pose;
  /** pies pegados al suelo de pos.y (true o función del tiempo); no se aplica en saltos (lift > 0.2) */ snap?: boolean | ((t: number) => boolean | number) };
export const ROLES: Role[] = [];
const role = (r: Role) => { ROLES.push(r); return r; };
const P = (k: [number, number, number, number?][]) => new Path(k.map(([t, x, z, y]) => [t, x, z, y ?? 0]) as any);

// --- Hermano en monopatín (mira de lado, a -X, avanzando hacia +Z)
export const HERMANO = P([
  [9.0, 18.7, 262, Y_WALK], [10.6, 18.25, 300, Y_WALK], [11.8, 17.0, 314, Y_WALK], /* esquiva las jardineras de x≈17.8 (antes las atravesaba) */ [12.6, 13.6, 324, 0],
  [13.6, 13.2, 333, 0], [14.0, 11.2, 338, 0], [14.6, 12.4, 344, 0], [15.6, 13.4, 354, 0], [18.9, 14.0, 386.5, 0],
  [21.0, 13.8, 407, 0], [23.55, 13.6, 431, 0], [24.4, 13.7, 439, 0], [29.0, 13.8, 490, 0], [34.4, 13.6, 555, 0],
  [37.8, 12.0, 592, 0], [40.0, 7.5, 640, 0], [41.3, 4.0, 690, 0], [42.1, 1.6, 707.5, PLAT], [42.9, 0.6, 709.1, PLAT],
]);
const ollie = (t: number, a: number, b: number, h: number) => (t > a && t < b ? Math.sin(((t - a) / (b - a)) * Math.PI) * h : 0);
export const boardLift = (t: number) => ollie(t, 18.55, 19.35, 1.05) + ollie(t, 41.3, 42.1, 0.9);
export const skating = (t: number) => t < 42.9;
role({ id: "hermano", who: "Hermano", t0: 8.9, t1: T_END, snap: (t) => !skating(t), pose: (t) => {
  const pos = HERMANO.at(t); const s = 1.0;
  let p: Partial<Pose> = { pos: [pos[0], pos[1] + (skating(t) ? 0.11 : 0), pos[2]], yaw: -90 + 270 * R(t, 42.6, 43.2), hide: ["M_extra"], eyes: blink(t, 3) };
  if (skating(t)) {
    const push = Math.sin(t * 9) * 0.5 + 0.5, duck = R(t, 23.25, 23.45) * (1 - R(t, 23.75, 24.0)), tuck = ollie(t, 18.55, 19.35, 1) + ollie(t, 41.3, 42.1, 1);
    p = mix(p, { legL: [-12 - 30 * tuck - 25 * duck, 10], legR: [-12 - 30 * tuck - 25 * duck, -10], kneeL: 35 + 55 * tuck + 50 * duck, kneeR: 35 + 55 * tuck + 50 * duck,
      lift: boardLift(t) - 0.06 - 0.12 * duck - 0.1 * tuck, lean: 10 + 30 * duck + 6 * push, side: Math.sin(t * 3) * 4, head: [0, -55 + 20 * duck, 0],
      armL: [-15, 55 - 20 * tuck], foreL: [-30, 0], armR: [-10 - 140 * R(t, 10.6, 11.0), -40], foreR: [-20, 0], squash: 1 - 0.08 * duck });
    // Grita y celebra según el momento
    if (t > 10.4 && t < 11.4) p = mix(p, { mouth: 1, eyes: 1.15 });
    if (t > 19.4 && t < 20.2) p = mix(p, { mouth: 1, armL: [0, 60] });
    if (t > 28.9 && t < 30.0) p = mix(p, { eyes: 0.15, lean: 18 });           // sonrisa pícara al acelerar
  } else {
    // en el andén: gira hacia la cámara, levanta la barra; luego el susto y el bajón
    const turn = R(t, 42.6, 43.2), shock = R(t, 46.55, 46.75), sad = R(t, 53.4, 54.0), look = R(t, 46.1, 46.4);
    p.yaw = -90 + 270 * turn;
    p = mix(p, breathe(t, 3));
    p = mix(p, { armR: [-160 * (1 - 0.6 * shock) * (1 - sad), -20 + 10 * shock], foreR: [-10, 0], armL: [-20 + 15 * shock, 30 + 40 * shock], foreL: [-60 * shock, 0],
      head: [-8 + 25 * look - 30 * shock + 25 * sad, 30 * look * (1 - shock), 0], eyes: K(t, [[43.0, 1], [43.3, 0.15], [45.9, 0.15], [46.1, 1], [46.6, 1], [46.75, 1.45], [53.4, 1.45], [53.8, 0.55]]),
      mouth: shock > 0.5 && t < 53.6 ? 1 : 0, brow: 0.012 * shock * (1 - sad), squash: 1 - 0.1 * sad + (t > 46.6 && t < 46.9 ? 0.08 : 0), lean: 18 * sad, legL: [0, 6], legR: [0, -6] });
  }
  void s;
  return p as Pose;
} });
export const handOf = { hermano: "mano_R" };

// --- Panadero: sale del café, deja la barra, la admira; el robo; corre detrás agitando el puño
const PAN_A = P([[3.0, 21.7, 300.2, Y_WALK], [5.4, 20.0, 300.05, Y_WALK], [9.0, 20.0, 300.05, Y_WALK], [9.4, 20.2, 300.6, Y_WALK], [11.0, 20.2, 300.6, Y_WALK], [13.0, 18.4, 318, Y_WALK]]);
role({ id: "panadero", who: "Panadero", t0: 0, t1: 13.0, snap: true, pose: (t) => {   // ya está en la puerta desde el principio (antes aparecía de golpe en plano)
  const pos = PAN_A.at(t);
  let p: Partial<Pose> = { pos, yaw: smoothYaw((u) => (u < 11.2 ? (u < 9.0 ? -90 : -90 - 70 * R(u, 9.0, 9.5) + 70 * R(u, 10.3, 10.6)) : yawOf(PAN_A, u)), t, 0.3), hide: ["M_extra"], eyes: blink(t, 6) };
  p = mix(p, walk("Panadero", PAN_A, t, 0.55));
  const place = R(t, 5.5, 6.0) * (1 - R(t, 6.6, 7.0)), proud = R(t, 6.9, 7.3) * (1 - R(t, 10.4, 10.6)), shock = R(t, 10.55, 10.7), chase = R(t, 11.2, 11.5);
  if (t < 5.5) p = mix(p, { armL: [-30, -12], armR: [-30, 12], foreL: [-35, 0], foreR: [-35, 0] });             // lleva la barra con las dos manos
  p = mix(p, { armL: [-75 * place, -10 * place], armR: [-75 * place, 10 * place], lean: 25 * place, head: [20 * place, 0, 0] });
  p = mix(p, { armL: [0, 25 * proud], foreL: [-110 * proud, 0], armR: [0, -25 * proud], foreR: [-110 * proud, 0], lean: -6 * proud, head: [-10 * proud, 0, Math.sin(t * 5) * 6 * proud], eyes: proud > 0.5 ? 0.15 : undefined });
  if (shock > 0 && t < 11.2) p = mix(p, { eyes: 1.45, mouth: 1, brow: 0.014, armL: [-60 * shock, 40 * shock], armR: [-60 * shock, -40 * shock], squash: 1 + 0.08 * Math.sin(cl((t - 10.55) / 0.2) * Math.PI) });
  if (chase > 0) p = mix(p, { armR: [-150 + Math.sin(t * 20) * 15, -10], foreR: [-40, 0], mouth: 1, brow: -0.006, eyes: 1.1 });
  return p as Pose;
} });

// --- Padre: cruza la calle, intenta bloquear con los brazos abiertos, gira como una peonza y cae de culo
role({ id: "padre", who: "Padre", t0: 0, t1: 17.0, snap: true, pose: (t) => {
  const block = R(t, 13.2, 13.5), spin = R(t, 13.95, 14.8), fall = R(t, 14.55, 14.85), stars = t > 14.9;
  let p: Partial<Pose> = { pos: [13.0 - 0.6 * fall, 0, 338.2], yaw: 180 + 540 * spin, eyes: blink(t, 4) };
  p = mix(p, breathe(t, 4));
  p = mix(p, { armL: [-20 * block, 80 * block], armR: [-20 * block, -80 * block], legL: [0, 12 * block], legR: [0, -12 * block], lean: 8 * block, eyes: block > 0.5 && spin < 0.1 ? 1.2 : undefined, brow: -0.008 * block });
  if (spin > 0) p = mix(p, { armL: [0, 30], armR: [0, -30], eyes: 0.1, head: [0, 0, 15 * Math.sin(t * 20)] });
  if (fall > 0) p = mix(p, { lift: -0.42 * fall, pitch: -18 * fall, legL: [-80 * fall, 8], legR: [-75 * fall, -8], kneeL: 10, kneeR: 10, armL: [0, 40], armR: [0, -40], squash: 1 - 0.1 * Math.sin(cl((t - 14.85) / 0.2) * Math.PI) });
  if (stars) p = mix(p, { eyes: 0.12, head: [10, Math.sin(t * 6) * 14, Math.sin(t * 5) * 10], mouth: 1 });
  return p as Pose;
} });

// --- Abuelo: saca el bastón como una barrera; el Hermano lo salta; el Abuelo queda mareado
export const ABUELO_POS: V3 = [14.9, 0, 386.6];
role({ id: "abuelo", who: "Abuelo", t0: 0, t1: 21.5, snap: true, pose: (t) => {
  const bar = R(t, 17.9, 18.25) * (1 - R(t, 19.6, 20.0)), dizzy = R(t, 19.4, 19.6);
  let p: Partial<Pose> = { pos: ABUELO_POS, yaw: 180 + 25 * Math.sin((t - 19.5) * 6) * dizzy * (t < 21 ? 1 : 0), hide: ["M_extra"], eyes: blink(t, 5) };
  p = mix(p, breathe(t, 5));
  p = mix(p, { lean: 10, armL: [-10, 88 * bar], foreL: [0, 0], armR: [-35, -10], foreR: [-30, 0], head: [0, -20 * bar, 0], eyes: bar > 0.6 && dizzy < 0.2 ? 1.2 : undefined, brow: -0.006 * bar, mouth: t > 18.6 && t < 19.3 ? 1 : 0 });
  if (dizzy > 0) p = mix(p, { eyes: 0.12, head: [5, Math.sin(t * 7) * 18, Math.sin(t * 6) * 12], roll: Math.sin(t * 6) * 6, lean: 4 });
  return p as Pose;
} });
/** bastón (sale del puño izquierdo, horizontal hacia la calzada) */
export const caneOn = (t: number) => t < 21.5;

// --- Vecina: hace molinete con el bolso; el Hermano se agacha; el bolso le da al Tío
role({ id: "vecina", who: "Vecina", t0: 0, t1: 26.0, snap: true, pose: (t) => {
  const wind = R(t, 22.6, 23.1), swing = t > 23.1 && t < 24.3 ? (t - 23.1) / 1.2 : t >= 24.3 ? 1 : 0;
  let p: Partial<Pose> = { pos: [14.95, 0, 436.4], yaw: -100, eyes: blink(t, 8) };
  p = mix(p, breathe(t, 8));
  p = mix(p, { armR: [-90 * wind, -80 * wind], foreR: [0, 0], armL: [-30, 50], foreL: [-80, 0], lean: -6 * wind, brow: -0.01 * wind, eyes: wind > 0.5 ? 1.15 : undefined });
  if (swing > 0) p = mix(p, { twist: Math.sin(swing * Math.PI * 3) * 35, armR: [-90 + 20 * Math.sin(swing * 12), -80 + 10 * Math.cos(swing * 12)], mouth: t < 24.4 ? 1 : 0 });
  if (t > 24.1) p = mix(p, { eyes: 1.4, mouth: 1, armL: [-60, 20], foreL: [-100, 0], head: [0, 30, 0] });   // "¡uy!" al darle al Tío
  return p as Pose;
} });

// --- Tío: persigue con la llave; recibe el bolsazo y cae de espaldas
const TIO = P([[20.8, 14.6, 411, 0], [23.95, 14.25, 428.8, 0], [25.6, 14.25, 428.8, 0]]);
role({ id: "tio", who: "Tio", t0: 0, t1: 26.0, snap: true, pose: (t) => {
  const hit = R(t, 23.95, 24.4);
  let p: Partial<Pose> = { pos: TIO.at(t), yaw: 0, eyes: blink(t, 9) };
  if (hit < 0.01) p = mix(p, walk("Tio", TIO, t, 0.6)), p = mix(p, { armL: [-130 + Math.sin(t * 18) * 15, 15], foreL: [-30, 0], mouth: 1, brow: -0.01 });
  else p = mix(p, { pitch: -82 * hit, lift: 0.15 * Math.sin(hit * Math.PI), legL: [-30 * hit, 10], legR: [-50 * hit, -10], armL: [-160 * hit, 30], armR: [-150 * hit, -30], eyes: 0.12, mouth: 1, squash: 1 - 0.08 * Math.sin(cl((t - 24.4) / 0.2) * Math.PI) });
  return p as Pose;
} });

// --- Tía: corre en paralelo, casi la alcanza... y se come la farola
const TIA = P([[25.8, 15.6, 462, 0], [27.5, 15.1, 476, 0], [29.0, 15.3, 489.6, 0], [29.55, 16.55, 492.6, Y_WALK], [31.0, 16.45, 492.6, Y_WALK]]);   // sube al bordillo (antes se hundía 15 cm en la acera)
role({ id: "tia", who: "Tia", t0: 0, t1: 31.5, snap: true, pose: (t) => {
  const reach = R(t, 28.3, 28.7) * (1 - R(t, 29.1, 29.3)), bonk = R(t, 29.5, 29.62), fall = R(t, 29.9, 30.4);
  let p: Partial<Pose> = { pos: TIA.at(t), yaw: smoothYaw((u) => (u < 29.5 ? (TIA.speed(u) > 0.2 ? yawOf(TIA, u) : 0) : 15), t, 0.12), eyes: blink(t, 10) };
  if (bonk < 0.01) { p = mix(p, walk("Tia", TIA, t, 0.75)); p = mix(p, { armL: [-100 * reach, 40 * reach], foreL: [0, 0], head: [0, -40, 0], mouth: reach > 0.5 ? 1 : 0, brow: -0.008 }); }
  else p = mix(p, { squash: 1 - 0.25 * Math.sin(cl((t - 29.5) / 0.25) * Math.PI), eyes: 0.12, mouth: 1, pitch: -70 * fall, lift: 0.1 * Math.sin(fall * Math.PI), legL: [-40 * fall, 10], legR: [-55 * fall, -10], armL: [-120 * fall, 30], armR: [-110 * fall, -30] });
  return p as Pose;
} });
export const LAMP_BONK: V3 = [16.8, 0, 493];

// --- Madre: tomando café; el viento del monopatín la hace girar como una peonza... y sigue bebiendo
role({ id: "madre", who: "Madre", t0: 0, t1: 37.0, snap: true, pose: (t) => {
  const spin = R(t, 34.35, 35.4), sip = R(t, 35.5, 35.8);
  let p: Partial<Pose> = { pos: [14.85, 0, 555.4], yaw: -90 + 720 * spin, eyes: blink(t, 11) };
  p = mix(p, breathe(t, 11));
  p = mix(p, { armL: [-60, 10], foreL: [-90 + 30 * (Math.sin(t * 1.6) > 0.6 ? 1 : 0), 0], head: [0, 0, 0] });
  if (spin > 0 && spin < 1) p = mix(p, { eyes: 0.1, mouth: 1, armR: [0, -70], roll: 8 * Math.sin(t * 25) });
  if (t > 35.4) p = mix(p, { eyes: sip > 0.5 ? 0.15 : 1, armL: [-80 * sip, 10], head: [-10 * sip, 0, 0] });
  return p as Pose;
} });

// --- Hermana en la ventanilla del último vagón (recortada por el alféizar)
export const WIN_SILL = 2.62;
role({ id: "hermana", who: "Hermana", t0: 38.0, t1: 51.0, clipY: WIN_SILL, pose: (t) => {
  const reach = R(t, 45.25, 45.55) * (1 - R(t, 45.85, 46.3)), bite = t > 46.6 ? 1 : 0, chew = Math.sin(t * 14) * bite;
  let p: Partial<Pose> = { pos: [winX(t), 2.02, 710.25], yaw: 180 + 15 * reach, hide: ["M_extra"], eyes: blink(t, 12) };
  p = mix(p, breathe(t, 12));
  p = mix(p, { armR: [-95 * reach - 70 * bite, 20 * reach + 10 * bite], foreR: [10 * reach - 80 * bite, 0], lean: 25 * reach, lift: 0.08 * reach,
    armL: [-20, 30 + 100 * R(t, 48.2, 48.5) * (1 - R(t, 49.6, 49.9))], foreL: [-60 * R(t, 48.2, 48.5), Math.sin(t * 12) * 20 * R(t, 48.2, 48.5)],
    eyes: bite ? (t > 47.6 && t < 48.2 ? 1 : 0.15) : undefined, mouth: bite && chew > 0 ? 1 : 0, head: [5 * chew, 15 * bite, 6 * chew] });
  return p as Pose;
} });

// --- El final: todos llegan al andén
type Arr = { who: Name; from: V3; to: V3; seed: number; arrive: number; react: number };
const GROUP: Arr[] = [
  { who: "Panadero", from: [-6, PLAT, 701.4], to: [-2.2, PLAT, 707.6], seed: 21, arrive: 51.8, react: 52.2 },
  { who: "Padre", from: [-8, PLAT, 701.2], to: [-3.4, PLAT, 706.6], seed: 22, arrive: 52.2, react: 52.5 },
  { who: "Tia", from: [5, PLAT, 701.2], to: [2.4, PLAT, 708.0], seed: 23, arrive: 51.6, react: 52.0 },
  { who: "Tio", from: [7, PLAT, 701.4], to: [3.6, PLAT, 706.9], seed: 24, arrive: 52.0, react: 52.4 },
  { who: "Vecina", from: [-4, PLAT, 701.2], to: [-1.0, PLAT, 706.2], seed: 25, arrive: 52.4, react: 52.7 },
  { who: "Madre", from: [3, PLAT, 701.2], to: [1.6, PLAT, 706.0], seed: 26, arrive: 52.5, react: 52.8 },
  { who: "Abuelo", from: [-9, PLAT, 701.6], to: [-4.6, PLAT, 707.8], seed: 27, arrive: 53.4, react: 53.6 },
];
for (const g of GROUP) {
  const path = P([[50.0, g.from[0], g.from[2], PLAT], [g.arrive, g.to[0], g.to[2], PLAT]]);
  role({ id: "fin_" + g.who, who: g.who, t0: 50.0, t1: T_END, snap: true, pose: (t) => {
    const r = R(t, g.react, g.react + 0.25);
    let p: Partial<Pose> = { pos: path.at(t), yaw: t < g.arrive ? yawOf(path, t) : K(t, [[g.arrive, yawOf(path, g.arrive - 0.05)], [g.arrive + 0.3, 60]]), hide: g.who === "Abuelo" ? [] : ["M_extra"], eyes: blink(t, g.seed) };
    p = mix(p, walk(g.who, path, t, 0.6));
    if (t > g.arrive) p = mix(p, { lean: 22 * (1 - r) + Math.sin(t * 7) * 3, head: [0, 0, 0], armL: [-25, 10], armR: [-25, -10], squash: 1 + 0.03 * Math.sin(t * 7) });   // jadeando
    if (r > 0) p = mix(p, { eyes: 1.4, mouth: 1, brow: 0.012, head: [-5, 35 * r, 0] });
    if (g.who === "Panadero" && t > 53.0) p = mix(p, { armR: [-130 * R(t, 53.0, 53.3), 20], foreR: [-60 * R(t, 53.0, 53.3), 0], head: [20, 35, 0], eyes: 0.1, mouth: 0 });
    if (g.who === "Tio" && t > 53.4) p = mix(p, { armL: [-150, 10 + Math.sin(t * 16) * 15], mouth: 1, brow: -0.012 });
    return p as Pose;
  } });
}

// ------------------------------------------------------------------------------------------ objetos
/** dónde está la barra de pan en cada momento */
export type Hold = { kind: "table" } | { kind: "hand"; role: string; node: string; off: V3; rot: V3 } | { kind: "free"; pos: V3 };
export const breadHold = (t: number): Hold => {
  if (t < 5.85) return { kind: "hand", role: "panadero", node: "mano_R", off: [0.07, -0.08, 0.06], rot: [0, 0, 90] };
  if (t < 10.6) return { kind: "table" };
  if (t < 45.65) return { kind: "hand", role: "hermano", node: "mano_R", off: [0, -0.08, 0], rot: [0, 0, 0] };
  return { kind: "hand", role: "hermana", node: "mano_R", off: [0, -0.07, 0], rot: [0, 0, 0] };
};
export const breadLen = (t: number) => (t < 46.6 ? 1 : K(t, [[46.6, 1], [48.0, 0.78], [49.5, 0.55], [51, 0.4]]));

// ------------------------------------------------------------------------------------------ efectos
export type Fx = { k: string; pos: V3; size: number; rot?: number; alpha?: number; add?: boolean };
export function fxAt(t: number, at: (id: string, node: string, off?: V3) => V3 | null): Fx[] {
  const out: Fx[] = [];
  const pop = (t0: number, d: number) => { const u = (t - t0) / d; return u > 0 && u < 1 ? u : -1; };
  const stars = (c: V3, t0: number, t1: number, r = 0.32) => { if (t > t0 && t < t1) for (let i = 0; i < 4; i++) { const a = t * 6 + (i * Math.PI) / 2; out.push({ k: "spark", pos: [c[0] + Math.cos(a) * r, c[1] + Math.sin(a * 2) * 0.05, c[2] + Math.sin(a) * r], size: 0.16, rot: t * 4 }); } };
  // líneas de velocidad detrás del monopatín
  if (t > 10.0 && t < 41.3) { const h = at("hermano", "pecho", [0, 0, 0]); if (h) for (let i = 0; i < 3; i++) out.push({ k: "speed", pos: [h[0] + (i - 1) * 0.35, h[1] - 0.2 + i * 0.25, h[2] - 1.5 - i * 0.4], size: 0.35, alpha: 0.55, rot: Math.PI / 2 }); }
  // ¡! del Panadero
  let u = pop(10.6, 0.9); if (u >= 0) { const h = at("panadero", "cabeza", [0, 0.32, 0]); if (h) out.push({ k: "ex", pos: h, size: 0.42 * Math.min(1, u * 5), rot: Math.sin(t * 30) * 0.1 }); }
  // Padre: polvo y estrellas
  u = pop(14.8, 0.8); if (u >= 0) out.push({ k: "dust", pos: [12.4, 0.35 + u * 0.4, 338.2], size: 0.8 + u * 1.2, alpha: 1 - u });
  { const h = at("padre", "cabeza", [0, 0.28, 0]); if (h) stars(h, 14.95, 17); }
  // Abuelo mareado
  { const h = at("abuelo", "cabeza", [0, 0.3, 0]); if (h) { stars(h, 19.5, 21.5, 0.28); if (t > 19.6 && t < 21.3) out.push({ k: "q", pos: [h[0], h[1] + 0.2, h[2]], size: 0.3, rot: Math.sin(t * 3) * 0.2 }); } }
  u = pop(18.5, 0.5); if (u >= 0) out.push({ k: "dust", pos: [14.0, 0.2, 386.3], size: 0.5 + u, alpha: 1 - u });
  // bolsazo al Tío
  u = pop(23.95, 0.35); if (u >= 0) { const h = at("tio", "cabeza", [0, 0, 0.2]); if (h) out.push({ k: "spark", pos: h, size: 0.6 * (1 - u) + 0.2, add: true }); }
  { const h = at("tio", "cabeza", [0, 0.3, 0]); if (h) stars(h, 24.4, 26); }
  // Tía contra la farola
  u = pop(29.5, 0.4); if (u >= 0) out.push({ k: "spark", pos: [16.7, 1.6, 492.6], size: 0.8 * (1 - u) + 0.2, add: true });
  { const h = at("tia", "cabeza", [0, 0.3, 0]); if (h) stars(h, 29.7, 31.4); }
  // Madre: café salpicando
  u = pop(34.4, 0.7); if (u >= 0) for (let i = 0; i < 5; i++) out.push({ k: "sweat", pos: [14.9 + Math.cos(i * 1.3) * 0.5 * u, 1.7 + u * 0.5 - u * u * 1.4, 555.4 + Math.sin(i * 1.3) * 0.5 * u], size: 0.12, rot: i, alpha: 1 - u * 0.5 });
  // aterrizaje en el andén
  u = pop(42.05, 0.5); if (u >= 0) out.push({ k: "dust", pos: [1.6, PLAT + 0.2, 707.5], size: 0.5 + u, alpha: 1 - u });
  // vapor de la locomotora
  for (let k = 0; k < 10; k++) { const t0 = 36 + k * 0.6 + ((t - 36) % 0.6), uu = (t - (Math.floor((t - 36) / 6) * 6 + 36 + k * 0.6)) / 6; void t0; if (uu > 0 && uu < 1) { const x = trainX(t) + 2.6 - uu * 6; out.push({ k: "steam", pos: [x, 4.4 + TRAIN_Y + uu * 5, TRACK_Z + Math.sin(k) * 0.5], size: 1.2 + uu * 3, alpha: (1 - uu) * 0.8 }); } }
  // ¡! y sudor del Hermano al ver la mano vacía
  u = pop(46.6, 1.2); if (u >= 0) { const h = at("hermano", "cabeza", [0, 0.34, 0]); if (h) { out.push({ k: "ex", pos: h, size: 0.45 * Math.min(1, u * 5), rot: Math.sin(t * 30) * 0.1 }); out.push({ k: "sweat", pos: [h[0] + 0.25, h[1] - 0.15 - u * 0.2, h[2]], size: 0.16 }); } }
  // migas y corazón de la Hermana
  if (t > 46.6 && t < 50.5) { const h = at("hermana", "cabeza", [0, -0.12, 0.25]); if (h) { for (let i = 0; i < 3; i++) { const ph = ((t * 3 + i / 3) % 1); out.push({ k: "dust", pos: [h[0] + (i - 1) * 0.08, h[1] - ph * 0.4, h[2] + 0.05], size: 0.06, alpha: 1 - ph }); } if (t > 47.6 && t < 48.6) out.push({ k: "heart", pos: [h[0] + 0.2, h[1] + 0.5, h[2]], size: 0.22 }); } }
  return out;
}
