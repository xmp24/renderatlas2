// «¿Y si pudieras leer la mente?» — PARTE 2 (escenas 3, 4 y 5; 1:01–3:15 del episodio). Tiempo LOCAL 0–134 s (episodio = t + 61).
// Esc. 3 calle y jardín de la Vecina (0–39) · Esc. 4 panadería + concierto imaginario en el estadio (39–89) · Esc. 5 taller (89–134).
// Lo que se DICE va en bocadillo blanco; lo que se PIENSA, en nube morada con brillo. El gag = el contraste.
// Actuación (act.ts, RECETAS.md), cada uno a su manera:
//   NICO rápido y nervioso (gestos 5–12 f, caras por sustitución, andar cómico 12 f/paso) · VECINA dulce y lenta por fuera, ceja que la delata
//   PANADERO grande y teatral (brazos abiertos; en el concierto, saltos y cabeceo) · TÍO bonachón y torpe (se frota las manos, sudor) · TÍA paso corto y rápido
import { V3 } from "../cam";
import { Path, smoothYaw } from "../actors";
import { Pose, gait, mix, Name } from "../cast3d";
import { HOUSE, ARENA } from "../house";
import { kf, faceAt, lookAt, blinks, talk as talk5, idle, shake, win } from "../act";

export const T_END = 134.0;
export const T_OFFSET = 61.0;
const cl = (x: number) => Math.max(0, Math.min(1, x));
type V2 = [number, number];
/** calle (Blender X, Y, Z) → motor */
export const C = (X: number, Y: number, Z = 0): V3 => [HOUSE.x + X, Z, HOUSE.z - Y];
/** panadería (locales Blender x, y, z) → motor (M_PAN = T(24,30, 12,90, 0)·Rz(+90°)) */
export const P = (x: number, y: number, z = 0): V3 => C(24.3 - y, 12.9 + x, z);
/** estadio (motor local del set) → motor */
export const A = (x: number, y: number, z: number): V3 => [ARENA.x + x, ARENA.y + y, ARENA.z + z];
const N_ = 0, E_ = 90, S_ = 180, W_ = -90;
const path = (k: number[][]) => new Path(k.map(([t, X, Y, y]) => [t, HOUSE.x + X, HOUSE.z - Y, y ?? 0]) as any);

export type SetK = "calle" | "pan" | "estadio";
export const T_ESC = { e3: 0, e4: 39.0, pan0: 41.4, imag0: 59.8, imag1: 67.6, pan1: 84.2, e5: 89.0 };
export const MOOD_AT = (t: number): "imag" | "real" => (t >= T_ESC.imag0 && t < T_ESC.imag1 ? "imag" : "real");

export type Role = { id: string; who: Name; t0: number; t1: number; pose: (t: number) => Pose; snap?: boolean | ((t: number) => boolean | number); extra?: (t: number) => { wink?: number } };
export const ROLES: Role[] = [];
const role = (r: Role) => { ROLES.push(r); return r; };
const yawPath = (p: Path, rest: (t: number) => number, t: number, w0 = 0.3) => smoothYaw((u) => { if (p.speed(u) > 0.25) { const [dx, dz] = p.dir(u); return (Math.atan2(dx, dz) * 180) / Math.PI; } return rest(u); }, t, w0);
const bob12 = (f: number) => { const q = ((f % 12) + 12) % 12; return q < 5 ? q / 5 : q < 7 ? 1 : 1 - (q - 7) / 5; };
const walkComic = (who: string, p: Path, t: number, per = 12): Partial<Pose> => { const amt = cl(p.speed(t) / 0.45), f = t * 60; return { ...gait(who, (f / per) * Math.PI, amt, 0), lift: 0, squash: 1 - 0.05 * amt * bob12((f * 12) / per) }; };
const run = (who: string, p: Path, t: number): Partial<Pose> => { const amt = cl(p.speed(t) / 0.5), f = t * 60; return { ...gait(who, (f / 9.5) * Math.PI, amt, 1), lift: 0 }; };
const faceOut = (p: Partial<Pose>, face: any, close: number, bl: number, look: V2) => ({ ...p, eyes: (face.eyes ?? 1) * (1 - Math.max(bl, close)), brow: face.brow, browTilt: face.browTilt ?? 0, mouth: Math.max(p.mouth ?? 0, face.mouth ?? 0), look } as Pose);

// ============================================================================================================== NICO
const NG = { acera: -0.06, jardin: -0.13, escalon: -0.075, calzada: -0.17 };
const NICO3 = path([[0, 6.35, 1.6, 0], [0.7, 6.35, 1.6, 0], [1.3, 7.4, 1.6, NG.jardin], [3.05, 7.4, 1.6, NG.jardin], [5.3, 11.0, 1.6, NG.jardin],
  [5.75, 11.95, 1.75, NG.acera], [6.35, 12.35, 2.45, NG.acera], [8.75, 12.3, 8.3, NG.acera], [9.15, 11.85, 8.6, NG.acera], [32.7, 11.85, 8.6, NG.acera], [33.4, 12.35, 9.3, NG.acera], [37.0, 12.35, 13.6, NG.acera],
  [38.3, 12.35, 14.1, NG.acera]]);
const NICO_CRUZA = path([[38.3, 12.35, 14.1, NG.acera], [39.25, 12.9, 14.1, NG.acera], [39.45, 14.3, 14.1, NG.calzada], [40.75, 21.0, 14.1, NG.calzada], [41.0, 21.6, 14.1, NG.acera], [41.25, 22.4, 14.0, NG.acera], [41.6, 23.3, 14.3, NG.acera]]);
const PANIN = path([[41.6, 23.3, 14.3, NG.acera], [42.3, 24.3, 14.38, 0], [43.0, 25.55, 14.6, 0], [44.3, 26.13, 18.0, 0], [44.6, 26.13, 18.2, 0], [79.6, 26.13, 18.2, 0], [80.5, 25.55, 16.2, 0], [81.4, 25.4, 14.5, 0], [81.9, 24.3, 14.4, 0],
  [82.5, 23.3, 14.4, NG.acera], [83.1, 22.4, 14.9, NG.acera], [88.9, 22.4, 23.6, NG.acera], [89.7, 22.4, 24.4, NG.acera]]);
export const BIKE0: V2 = [23.25, 25.6];
const BIKE = path([[0, BIKE0[0], BIKE0[1], NG.acera], [101.8, BIKE0[0], BIKE0[1], NG.acera], [103.0, BIKE0[0], BIKE0[1] - 1.9, NG.acera], [103.35, BIKE0[0], BIKE0[1] - 2.15, NG.acera], [113.2, BIKE0[0], BIKE0[1] - 2.15, NG.acera],
  [113.9, 22.75, 23.0, NG.acera], [126.2, 22.75, 17.3, NG.acera], [134, 22.75, 17.3, NG.acera]]);
export const bikeAt = (t: number) => BIKE.at(t);
export const bikeYaw = (t: number) => yawPath(BIKE, () => 0, t, 0.25);
export const bikeDist = (t: number) => BIKE.dist(t);
const NICO5 = path([[89.7, 22.4, 24.4, NG.acera], [99.9, 22.4, 24.4, NG.acera], [100.7, 22.75, 25.45, NG.acera], [112.9, 22.75, 23.25, NG.acera], [113.3, 23.2, 23.2, NG.acera], [113.9, 23.2, 22.9, NG.acera],
  [126.2, 23.2, 17.2, NG.acera], [134, 23.2, 17.2, NG.acera]]);
export const RIDE: [number, number] = [101.15, 112.95];
export const nicoPos = (t: number): V3 => (t < 38.3 ? NICO3.at(t) : t < 41.6 ? NICO_CRUZA.at(t) : t < 89.7 ? PANIN.at(t) : NICO5.at(t));
const nicoPath = (t: number) => (t < 38.3 ? NICO3 : t < 41.6 ? NICO_CRUZA : t < 89.7 ? PANIN : NICO5);
export const BREAD = { pan: 47.6, nico: 48.55, crac: 52.0, bocado: 85.4, cesta: 100.9 };
export const CHAIN_DROP = 103.0, PEDAL_DROP = 110.45, COINS = 78.5;
/** sillín: Nico sobre la bici (pies a 0,30 m de la acera) */
export function bikeSeat(t: number, k = 1): V3 {
  const b = bikeAt(t), y = (bikeYaw(t) * Math.PI) / 180, n = nicoPos(t);
  const s: V3 = [b[0] - Math.sin(y) * 0.1, NG.acera + 0.3, b[2] - Math.cos(y) * 0.1];
  return [n[0] + (s[0] - n[0]) * k, n[1] + (s[1] - n[1]) * k, n[2] + (s[2] - n[2]) * k];
}

role({ id: "nico", who: "Hermano", t0: 0, t1: T_END, snap: (t) => (t >= RIDE[0] && t < RIDE[1] ? 0 : t > 11.0 && t < 19.3 ? 0 : 1), pose: (t) => {
  const pth = nicoPath(t), pos = nicoPos(t);
  const { face, close } = faceAt(t, [
    [0, { eyes: 1.0, brow: 0.004, browTilt: -6, mouth: 0 }],
    [1.6, { eyes: 0.0, brow: 0.008, browTilt: -8, mouth: 0 }, "pop"],
    [2.75, { eyes: 1.12, brow: 0.008, browTilt: -6, mouth: 0.55 }, "pop"],
    [3.2, { eyes: 1.0, brow: 0.004, browTilt: -4, mouth: 0 }, "blink"],
    [9.05, { eyes: 1.08, brow: 0.008, browTilt: -4 }, "pop"],
    [12.25, { eyes: 1.5, brow: 0.016, browTilt: -8, mouth: 0 }, "pop"],
    [15.1, { eyes: 1.55, brow: 0.018, browTilt: -12, mouth: 0.55 }, "pop"],
    [16.3, { eyes: 1.3, brow: 0.012, browTilt: -12, mouth: 0 }, "blink"],
    [19.5, { eyes: 1.0, brow: 0.006, browTilt: -4, mouth: 0 }, "blink"],
    [22.75, { eyes: 1.25, brow: 0.01, browTilt: 10 }, "pop"],
    [26.1, { eyes: 0.75, brow: 0.0, browTilt: 4, mouth: 0 }, "blink"],
    [31.2, { eyes: 0.55, brow: -0.002, browTilt: 0, mouth: 0 }, "blink"],
    [36.4, { eyes: 1.0, brow: 0.004, browTilt: -4 }, "blink"],
    [44.5, { eyes: 1.05, brow: 0.006, browTilt: -4 }, "blink"],
    [48.9, { eyes: 1.35, brow: 0.012, browTilt: 6 }, "pop"],
    [51.3, { eyes: 0.7, brow: 0.002, browTilt: 10, mouth: 0 }, "blink"],
    [52.0, { eyes: 0.5, brow: -0.004, browTilt: 14, mouth: 0 }, "pop"],
    [57.2, { eyes: 0.9, brow: 0.008, browTilt: -6 }, "blink"],
    [67.7, { eyes: 0.8, brow: 0.002, browTilt: 8, mouth: 0 }, "blink"],
    [69.7, { eyes: 0.62, brow: 0.0, browTilt: 14, mouth: 0 }, "pop"],
    [76.3, { eyes: 0.9, brow: 0.006, browTilt: 4 }, "blink"],
    [85.3, { eyes: 0.4, brow: 0.004, browTilt: -2, mouth: 0.6 }, "pop"],
    [85.75, { eyes: 1.0, brow: 0.004, browTilt: -4, mouth: 0 }, "pop"],
    [93.7, { eyes: 1.2, brow: 0.01, browTilt: -6 }, "blink"],
    [98.7, { eyes: 0.6, brow: -0.004, browTilt: 12 }, "blink"],
    [101.4, { eyes: 1.05, brow: 0.006, browTilt: -6, mouth: 0 }, "blink"],
    [103.0, { eyes: 1.0, brow: 0.0, browTilt: 0, mouth: 0 }, "pop"],
    [104.2, { eyes: 0.55, brow: -0.006, browTilt: 6, mouth: 0 }, "blink"],
    [110.5, { eyes: 0.45, brow: -0.006, browTilt: 10 }, "pop"],
    [114.0, { eyes: 0.8, brow: 0.0, browTilt: 4 }, "blink"],
    [117.0, { eyes: 1.2, brow: 0.01, browTilt: -8 }, "pop"],
    [119.4, { eyes: 1.3, brow: 0.012, browTilt: -10 }, "pop"],
    [123.9, { eyes: 1.45, brow: 0.016, browTilt: -14, mouth: 0.6 }, "pop"],
    [131.0, { eyes: 1.6, brow: 0.02, browTilt: -16, mouth: 1 }, "pop"],
  ]);
  const look = lookAt(t, [[0, [0, 0]], [9.1, [-0.5, 0]], [15.15, [0, -0.9]], [19.5, [0, 0]], [26.2, [0.6, -0.2]], [31.2, [0, 0]], [36.5, [-0.8, 0]], [36.9, [0.8, 0]], [37.4, [0, 0]],
    [48.9, [0, -0.6]], [50.2, [0, 0]], [69.7, [0.3, 0]], [81.0, [0, 0]], [98.7, [0, -0.5]], [99.6, [0, 0]], [103.0, [0, -0.4]], [104.4, [0, 0]], [111.6, [0.8, 0]],
    [117.0, [0.8, 0.1]], [118.0, [-0.7, 0]], [119.6, [0.8, 0]], [121.6, [-0.6, 0.3]], [123.9, [0.7, 0]], [124.6, [-0.7, 0]], [125.3, [0.6, 0.3]], [126.0, [-0.5, 0]], [127.0, [0, 0]]]);
  const bl = blinks(t, 21, 1.6, 3.0, [[12.2], [31.0, true], [70.0, true], [104.3, true]]);
  const rest = (u: number) => u < 6.4 ? E_ : u < 9.0 ? S_ : u < 33 ? W_ + 10 * win(u, 25.9, 31.1, 0.4, 0.4) : u < 38.3 ? S_ : u < 79.6 ? E_ : u < 82.6 ? W_ : u < 89.8 ? S_
    : u < 99.9 ? E_ - 20 : u < 101.15 ? N_ : u < 113.3 ? N_ + 40 * win(u, 111.0, 112.7, 0.3, 0.3) : u < 126.2 ? N_ : N_ + 25 * Math.sin((u - 126.2) * 2.3) * win(u, 126.2, 131, 0.3, 0.3);
  const riding = t >= RIDE[0] && t < RIDE[1];
  let p: Partial<Pose> = { pos, yaw: riding ? bikeYaw(t) : yawPath(pth, rest, t) };
  p = mix(p, idle(t, 5, 0.85, 1.4, 2.2));
  if (t >= 39.2 && t < 41.5) p = mix(p, run("Hermano", pth, t)); else if (!riding) p = mix(p, walkComic("Hermano", pth, t, t > 113 ? 15 : 12));
  const br = win(t, 1.55, 2.75, 0.35, 0.3, "sine");
  p = mix(p, { lean: -9 * br, head: [-12 * br, 0, 0], armL: [-40 * br, 50 * br], armR: [-40 * br, -50 * br], foreL: [-30 * br, 0], foreR: [-30 * br, 0], squash: 1 + 0.03 * br });
  const wv = kf(t, [[9.05, 0], [9.3, 1, "gesto"], [9.9, 1], [10.15, 0, "io"], [10.95, 0], [11.15, 0.8, "gesto"], [11.9, 0.8], [12.15, 0, "io"]]);
  p = mix(p, { armR: [-20 * wv, -130 * wv], foreR: [(-30 + 18 * Math.sin(t * 24)) * wv, 0] });
  // EL PIE: el izquierdo entra en el césped por la cancela abierta (11,05–11,3) y lo retira MUY despacio (16,9–19,2)
  const step = kf(t, [[11.0, 0], [11.28, 1, "out"], [16.9, 1], [19.2, 0, "sine"]]);
  const froz = win(t, 12.3, 16.9, 0.1, 0.3);
  p = mix(p, { legL: [-30 * step, 4 * step], kneeL: 6 * step, footL: 14 * step, kneeR: 10 * step, lean: -4 * step, lift: -0.03 * step,
    armL: [shake(t, 2, 13, 1) * froz, 10 * froz], head: [kf(t, [[15.05, 0], [15.25, 22, "out"], [16.4, 22], [16.7, 0, "io"]]), 0, shake(t, 1.2, 9, 2) * froz] });
  const nuca = win(t, 24.95, 26.0, 0.18, 0.25, "out");
  p = mix(p, { armR: [-150 * nuca, -40 * nuca], foreR: [-95 * nuca, 0], head: [6 * nuca, 0, 8 * nuca] });
  p = mix(p, { head: [0, kf(t, [[36.4, 0], [36.48, -55, "out"], [36.85, -55], [36.93, 55, "out"], [37.3, 55], [37.38, 0, "out"]]), 0] });
  const take = kf(t, [[47.95, 0], [48.2, 1, "gesto"], [48.55, 1], [48.9, 0, "io"]]);
  p = mix(p, { armR: [-55 * take, -4 * take], foreR: [-30 * take, 0] });
  if (t >= BREAD.nico && t < 82.4) p = mix(p, { armR: [-38, -6], foreR: [-58, 0] });
  const sq = kf(t, [[51.35, 0], [51.75, 1, "io"], [52.6, 1], [52.95, 0, "io"]]), sqz = kf(t, [[51.9, 0], [52.0, 1, "snap"], [52.5, 1], [52.8, 0, "io"]]);
  p = mix(p, { armL: [-40 * sq, -6 * sq], foreL: [-62 * sq, 0], armR: [-4 * sq, 8 * sq], handL: 30 * sqz, handR: 30 * sqz, squash: 1 - 0.03 * sqz, head: [8 * sqz, 0, 0] });
  const tap = kf(t, [[70.85, 0], [71.05, 1, "gesto"], [72.9, 1], [73.2, 0, "io"]]);
  p = mix(p, { armL: [-55 * tap, 14 * tap], foreL: [-40 * tap, 0], handL: 15 * tap, head: [0, 0, -8 * tap] });
  const pay = kf(t, [[77.8, 0], [78.2, 1, "gesto"], [78.6, 1], [78.95, 0, "io"]]); p = mix(p, { armL: [-100 * pay, 4 * pay], foreL: [22 * pay, 0], lean: 6 * pay });
  const bite = win(t, 85.15, 85.9, 0.12, 0.2, "out"); p = mix(p, { armR: [-55 * bite, 18 * bite], foreR: [-62 * bite, 0], head: [-4 * bite, 0, 0] });
  const cross = win(t, 98.7, 99.85, 0.2, 0.25); p = mix(p, { armL: [-45 * cross, -25 * cross], armR: [-45 * cross, 25 * cross], foreL: [-90 * cross, 0], foreR: [-90 * cross, 0], head: [0, 0, 10 * cross] });
  const drop = win(t, 100.45, 101.05, 0.18, 0.15, "out"); p = mix(p, { armR: [-60 * drop, 0], foreR: [-25 * drop, 0], lean: 16 * drop });
  if (riding) {
    const mnt = kf(t, [[RIDE[0], 0], [RIDE[0] + 0.45, 1, "out"], [RIDE[1] - 0.45, 1], [RIDE[1], 0, "io"]]);
    const spin = t > CHAIN_DROP && t < CHAIN_DROP + 0.5 ? (t - CHAIN_DROP) * 30 : 0;
    const a = (t > CHAIN_DROP ? (bikeDist(CHAIN_DROP) / 0.27) * 1.1 : (bikeDist(t) / 0.27) * 1.1) + spin;
    p = mix(p, { lean: 14 * mnt, legL: [(-62 + 24 * Math.sin(a)) * mnt, 6 * mnt], legR: [(-62 - 24 * Math.sin(a)) * mnt, -6 * mnt], kneeL: (70 - 26 * Math.sin(a)) * mnt, kneeR: (70 + 26 * Math.sin(a)) * mnt,
      armL: [-62 * mnt, 10 * mnt], armR: [-62 * mnt, -10 * mnt], foreL: [-20 * mnt, 0], foreR: [-20 * mnt, 0] });
    p.pos = bikeSeat(t, mnt);
  }
  const push = win(t, 113.2, 134, 0.3, 0.01); p = mix(p, { armL: [-28 * push, 18 * push], foreL: [-32 * push, 0] });
  const ears = kf(t, [[126.0, 0], [126.3, 1, "gesto"]]);
  p = mix(p, { armL: [-78 * ears, 40 * ears], armR: [-78 * ears, -40 * ears], foreL: [-110 * ears, 0], foreR: [-110 * ears, 0], handL: 25 * ears, handR: 25 * ears, head: [0, 0, shake(t, 2.5, 7, 3) * ears] });
  p = mix(p, { mouth: talk5(t, 11.0, 11.95, 1) + talk5(t, 25.0, 25.85, 2) + talk5(t, 70.9, 73.1, 3) });
  return faceOut(p, face, close, bl, look);
} });

// ============================================================================================================== VECINA
const VEC = C(10.6, 8.75, -0.15);
export const VEC_CAN = { riega: [5.0, 8.85] as V2, salpica: [9.05, 9.7] as V2, gnomo: [28.2, 29.6] as V2 };
export const GNOMO = C(10.2, 7.65, 0.13);
role({ id: "vecina", who: "Vecina", t0: 0, t1: 39.0, snap: true, pose: (t) => {
  const { face, close } = faceAt(t, [
    [0, { eyes: 0.5, brow: 0.004, browTilt: -4, mouth: 0 }],
    [8.95, { eyes: 0.18, brow: 0.012, browTilt: -10, mouth: 0.75 }, "pop"],
    [11.0, { eyes: 0.18, brow: 0.012, browTilt: -10, mouth: 0 }, "pop"],
    [12.2, { eyes: 0.3, brow: -0.004, browTilt: 22, mouth: 0 }, "pop"],
    [15.0, { eyes: 0.2, brow: 0.01, browTilt: -8, mouth: 0 }, "pop"],
    [22.7, { eyes: 0.28, brow: -0.006, browTilt: 20 }, "pop"],
    [25.0, { eyes: 0.18, brow: 0.012, browTilt: -10 }, "pop"],
    [26.4, { eyes: 0.12, brow: 0.014, browTilt: -14, mouth: 0 }, "blink"],
    [32.0, { eyes: 0.3, brow: 0.004, browTilt: -2 }, "blink"],
  ]);
  const look = lookAt(t, [[0, [0, -0.6]], [8.9, [0.3, 0]], [26.2, [-0.6, -0.5]], [31.0, [0.3, 0]]]);
  const bl = t > 9 && t < 26 ? 0 : blinks(t, 31, 2.6, 3.8, [[26.25, true]], 2);   // no parpadea mientras sonríe (da miedo)
  const yaw = smoothYaw((u) => (u < 8.85 ? S_ + 20 : u < 26.0 ? E_ : u < 31.0 ? -10 : E_ - 10), t, 0.45);
  let p: Partial<Pose> = { pos: VEC, yaw };
  p = mix(p, idle(t, 9, 2.2, 1.0, 1.6));
  const ri = win(t, VEC_CAN.riega[0], VEC_CAN.riega[1], 0.5, 0.35, "sine"), sweep = Math.sin(t * 1.6) * 8 * ri;
  p = mix(p, { armR: [-55 - 10 * ri, -12 + sweep], foreR: [-20, 0], handR: -18 * ri, armL: [-20, 14], foreL: [-60, 0], lean: 8 * ri, head: [10 * ri, 0, 4 * Math.sin(t * 3.2) * ri] });
  const hi = kf(t, [[8.95, 0], [9.25, 1, "gesto"], [10.6, 1], [10.95, 0, "sine"]]);
  p = mix(p, { armL: [-30 * hi, 120 * hi], foreL: [-20 * hi + 14 * Math.sin(t * 18) * hi, 0], head: [-6 * hi, 0, 10 * hi], mouth: talk5(t, 9.0, 10.8, 4) + talk5(t, 20.7, 22.5, 6) });
  const spl = kf(t, [[9.0, 0], [9.2, 1, "out"], [9.6, 0, "sine"]]); p = mix(p, { armR: [-30 * spl, 0], handR: -25 * spl });
  const sweet = win(t, 20.6, 22.7, 0.4, 0.35, "sine"); p = mix(p, { armL: [-30 * sweet, -20 * sweet], foreL: [-75 * sweet, 0], head: [0, 0, 12 * sweet] });
  const gn = win(t, 26.0, 31.0, 0.5, 0.45, "sine"); p = mix(p, { lean: 18 * gn, head: [14 * gn, 0, -14 * gn], armR: [-10 * gn, 0], handR: -30 * win(t, VEC_CAN.gnomo[0], VEC_CAN.gnomo[1], 0.2, 0.2) });
  return faceOut(p, face, close, bl, look);
} });

// ============================================================================================================== PANADERO
export const PAN_SPOT = P(5.3, -3.55);
const PANADERO = new Path(([[41.4, 5.3, -3.78], [46.95, 5.3, -3.78], [47.3, 5.3, -4.05], [47.6, 5.3, -4.05], [47.95, 5.3, -3.72], [48.7, 5.3, -3.78], [82.55, 5.3, -3.78], [82.9, 5.3, -4.0], [120, 5.3, -4.0]] as number[][]).map(([t, x, y]) => { const q = P(x, y); return [t, q[0], q[2], 0]; }) as any);
role({ id: "panadero", who: "Panadero", t0: T_ESC.pan0 - 0.01, t1: 89.0, snap: true, pose: (t) => {
  const { face, close } = faceAt(t, [
    [0, { eyes: 0.6, brow: 0.004, browTilt: 0, mouth: 0 }],
    [44.3, { eyes: 0.2, brow: 0.014, browTilt: -12, mouth: 0.8 }, "pop"],
    [47.0, { eyes: 0.3, brow: 0.01, browTilt: -8, mouth: 0 }, "blink"],
    [48.7, { eyes: 0.22, brow: 0.012, browTilt: -10, mouth: 0 }, "pop"],
    [52.05, { eyes: 1.35, brow: 0.016, browTilt: -12, mouth: 0 }, "pop"],
    [56.1, { eyes: 0.4, brow: 0.01, browTilt: -6, mouth: 0 }, "pop"],
    [57.0, { eyes: 0.5, brow: 0.014, browTilt: -14, mouth: 0 }, "blink"],
    [67.6, { eyes: 0.55, brow: -0.004, browTilt: 12, mouth: 0 }, "pop"],
    [73.3, { eyes: 1.45, brow: 0.018, browTilt: -12, mouth: 0 }, "pop"],
    [76.2, { eyes: 0.5, brow: -0.006, browTilt: -16, mouth: 0 }, "blink"],
    [82.5, { eyes: 0.8, brow: 0.004, browTilt: -4 }, "blink"],
    [83.2, { eyes: 0.25, brow: 0.014, browTilt: -14, mouth: 0.8 }, "pop"],
  ]);
  const look = lookAt(t, [[0, [0, -0.4]], [43.5, [0, 0]], [73.3, [0, 0.2]], [76.2, [0.4, -0.5]], [77.6, [0, 0]]]);
  const bl = blinks(t, 41, 2.2, 3.4, [[54.4], [74.9]]);
  const yaw = E_ - 180 * kf(t, [[44.1, 0], [44.34, 1, "out"], [47.0, 1], [47.3, 0, "io"], [47.85, 0], [48.1, 1, "io"]]) + 25 * win(t, 82.6, 89, 0.3, 0.1);
  let p: Partial<Pose> = { pos: PANADERO.at(t), yaw };
  p = mix(p, idle(t, 17, 1.4, 1.2, 2)); p = mix(p, walkComic("Panadero", PANADERO, t));
  const ord = win(t, 41.4, 43.95, 0.1, 0.2); p = mix(p, { armL: [-70 * ord + 10 * Math.sin(t * 7) * ord, 0], armR: [-70 * ord - 10 * Math.sin(t * 7) * ord, 0], foreL: [-40 * ord, 0], foreR: [-40 * ord, 0] });
  const big = kf(t, [[44.1, 0], [44.4, 1, "gesto"], [46.7, 1], [47.0, 0, "io"]]);
  p = mix(p, { armL: [-30 * big, 75 * big], armR: [-30 * big, -75 * big], foreL: [-30 * big, 0], foreR: [-30 * big, 0], lean: -6 * big, squash: 1 + 0.03 * big, mouth: talk5(t, 44.6, 46.9, 7) });
  const reach = win(t, 47.3, 47.7, 0.12, 0.12, "out"); p = mix(p, { armR: [-80 * reach, 0], foreR: [-10 * reach, 0] });
  const give = kf(t, [[47.9, 0], [48.2, 1, "gesto"], [48.55, 1], [48.9, 0, "io"]]); p = mix(p, { armR: [-112 * give, 0], foreR: [18 * give, 0], lean: 12 * give });
  const th = win(t, 48.7, 51.5, 0.25, 0.2); p = mix(p, { armL: [-95 * th, 20 * th], foreL: [-60 * th, 0], head: [0, 0, 6 * th] });
  p = mix(p, { squash: 1 + kf(t, [[52.0, 0], [52.08, 0.06, "out"], [52.25, -0.02, "io"], [52.4, 0, "io"]]), head: [kf(t, [[52.0, 0], [52.1, -8, "out"], [53.6, -8], [53.9, 0]]), 0, 0] });
  const wink = win(t, 55.95, 56.95, 0.1, 0.2, "out"); p = mix(p, { head: [0, 0, 14 * wink], armR: [-70 * wink, -10 * wink], foreR: [-20 * wink, 0] });
  const dream = win(t, 57.0, 60, 0.4, 0.1, "sine"); p = mix(p, { head: [-18 * dream, 0, 8 * dream], armL: [-40 * dream, -25 * dream], armR: [-40 * dream, 25 * dream], foreL: [-80 * dream, 0], foreR: [-80 * dream, 0] });
  const jar = win(t, 67.6, 73.3, 0.05, 0.1); p = mix(p, { armL: [-10 * jar, 40 * jar], armR: [-10 * jar, -40 * jar], foreL: [-100 * jar, 0], foreR: [-100 * jar, 0], mouth: talk5(t, 67.7, 69.5, 8) + talk5(t, 76.2, 77.7, 9) });
  const shr = win(t, 73.3, 78.0, 0.12, 0.3); p = mix(p, { squash: 1 - 0.03 * shr, head: [8 * shr, 0, shake(t, 1.5, 11) * win(t, 73.3, 76.1, 0.05, 0.1)], armL: [6 * shr, 10 * shr], armR: [6 * shr, -10 * shr] });
  const air = win(t, 82.9, 84.3, 0.15, 0.05); p = mix(p, { armL: [-60 * air, 30 * air], foreL: [-40 * air, 0], armR: [(-30 + 25 * Math.sin(t * 40)) * air, -20 * air], foreR: [-60 * air, 0], head: [12 * Math.max(0, Math.sin(t * 16)) * air, 0, 0], lean: -6 * air });
  return faceOut(p, face, close, bl, look);
}, extra: (t) => ({ wink: win(t, 55.95, 56.95, 0.06, 0.12) }) });

// --- PANADERO ROCKERO (estadio, 59,8–67,6): tarima de 1,2 m en el centro, guitarra-barra
export const STAGE_Y = 1.2;
const ROCK = A(0, STAGE_Y, 0.4);
role({ id: "rock", who: "Panadero", t0: T_ESC.imag0, t1: T_ESC.imag1, snap: (t) => (t > 64.55 && t < 65.6 ? 0 : 1), pose: (t) => {
  const { face, close } = faceAt(t, [
    [0, { eyes: 0.25, brow: 0.016, browTilt: -14, mouth: 1 }],
    [61.2, { eyes: 0.0, brow: 0.02, browTilt: 16, mouth: 0.6 }, "pop"],
    [62.4, { eyes: 1.4, brow: 0.02, browTilt: -10, mouth: 1 }, "pop"],
    [64.6, { eyes: 1.5, brow: 0.02, browTilt: -16, mouth: 1 }, "pop"],
    [66.0, { eyes: 0.2, brow: 0.016, browTilt: -12, mouth: 0.8 }, "pop"],
  ]);
  let p: Partial<Pose> = { pos: [ROCK[0] + 0.25 * Math.sin((t - 59.8) * 1.3), ROCK[1], ROCK[2]], yaw: Math.sin((t - 59.8) * 2.1) * 12 };
  const strum = Math.sin(t * 47);
  p = mix(p, { armL: [-62, 38], foreL: [-55, 0], handL: 10, armR: [-38 + 14 * strum, -14], foreR: [-62, 0], handR: 20 * strum });
  p = mix(p, { head: [16 * Math.max(0, Math.sin(t * 12.6)), 0, 6 * Math.sin(t * 6.3)], legL: [0, 16], legR: [0, -16], kneeL: 10, kneeR: 10, lean: 6 * Math.max(0, Math.sin(t * 12.6)) });
  const jump = kf(t, [[64.55, 0], [64.9, 1, "out"], [65.2, 1], [65.55, 0, "in"]]), crouch = kf(t, [[64.25, 0], [64.55, 1, "io"], [64.6, 0, "out"]]) + kf(t, [[65.5, 0], [65.58, 1, "out"], [65.9, 0, "io"]]);
  p = mix(p, { lift: 0.75 * jump, legL: [-50 * jump, 30 * jump], legR: [50 * jump, -30 * jump], kneeL: 60 * jump, kneeR: 40 * jump, squash: 1 - 0.1 * crouch + 0.06 * jump });
  const hero = kf(t, [[65.95, 0], [66.2, 1, "gesto"]]); p = mix(p, { armL: [-90 * hero, 0], armR: [-120 * hero, 0], foreR: [40 * hero, 0], foreL: [30 * hero, 0], head: [-20 * hero, 0, 0], lean: -8 * hero });
  return faceOut(p, face, close, blinks(t, 51, 2.5, 3.5), [0, 0]);
} });

// ============================================================================================================== TÍO (mecánico)
const TIO = path([[89.0, 27.6, 26.9, 0], [90.6, 27.6, 26.9, 0], [91.6, 25.1, 26.1, 0], [105.5, 25.1, 26.1, 0], [106.3, 24.55, 24.3, 0], [114.0, 24.55, 24.3, 0], [115.2, 25.3, 26.4, 0], [134, 25.3, 26.4, 0]]);
role({ id: "tio", who: "Tio", t0: 89.0, t1: T_END, snap: true, pose: (t) => {
  const { face, close } = faceAt(t, [
    [0, { eyes: 0.8, brow: 0.004, browTilt: 0, mouth: 0 }],
    [91.3, { eyes: 0.35, brow: 0.012, browTilt: -10, mouth: 0.8 }, "pop"],
    [93.7, { eyes: 0.4, brow: 0.01, browTilt: -8, mouth: 0 }, "blink"],
    [95.0, { eyes: 0.6, brow: 0.004, browTilt: 6, mouth: 0 }, "blink"],
    [103.05, { eyes: 1.45, brow: 0.018, browTilt: -12, mouth: 0.6 }, "pop"],
    [105.6, { eyes: 0.5, brow: 0.014, browTilt: -14, mouth: 0 }, "pop"],
    [110.5, { eyes: 1.5, brow: 0.02, browTilt: -14, mouth: 0.55 }, "pop"],
    [112.6, { eyes: 0.6, brow: 0.004, browTilt: -10, mouth: 0 }, "blink"],
  ]);
  const look = lookAt(t, [[0, [0, -0.5]], [90.6, [0, 0]], [103.05, [0, -0.6]], [104.4, [0, 0]], [110.5, [0, -0.7]], [111.6, [0, 0]]]);
  const rest = (u: number) => (u < 90.6 ? E_ : u < 105.5 ? W_ + 10 : u < 114 ? W_ - 20 : W_);
  let p: Partial<Pose> = { pos: TIO.at(t), yaw: yawPath(TIO, rest, t) };
  p = mix(p, idle(t, 23, 1.2, 1.2, 1.8)); p = mix(p, walkComic("Tio", TIO, t));
  const bend = win(t, 89.0, 90.7, 0.05, 0.3); p = mix(p, { lean: 34 * bend, armL: [-60 * bend, 0], armR: [-60 * bend + 10 * Math.sin(t * 11) * bend, 0] });
  const rub = win(t, 90.6, 95.2, 0.2, 0.2) + win(t, 106.4, 108.0, 0.2, 0.2);
  p = mix(p, { armL: [-42 * rub, -18 * rub], armR: [-42 * rub, 18 * rub], foreL: [(-62 + 10 * Math.sin(t * 19)) * rub, 0], foreR: [(-62 - 10 * Math.sin(t * 19)) * rub, 0] });
  p = mix(p, { mouth: talk5(t, 91.3, 93.6, 10) + talk5(t, 105.7, 107.9, 11) });
  const thumb = win(t, 95.0, 98.7, 0.2, 0.25); p = mix(p, { armR: [-80 * thumb, -10 * thumb], foreR: [-60 * thumb, 0], handR: -20 * thumb, lean: -5 * thumb });
  const oh = win(t, 103.05, 104.3, 0.1, 0.3, "out"); p = mix(p, { armL: [-150 * oh, 30 * oh], armR: [-150 * oh, -30 * oh], foreL: [-60 * oh, 0], foreR: [-60 * oh, 0] });
  const calm = win(t, 105.6, 108.0, 0.15, 0.25, "out"); p = mix(p, { armL: [-40 * calm, 30 * calm], armR: [-40 * calm, -30 * calm], foreL: [-20 * calm, 0], foreR: [-20 * calm, 0] });
  const fing = win(t, 108.1, 110.4, 0.15, 0.1); p = mix(p, { armL: [-50 * fing, -12 * fing], armR: [-50 * fing, 12 * fing], foreL: [-80 * fing, 0], foreR: [-80 * fing, 0], head: [0, 0, shake(t, 1.6, 10) * fing] });
  const bye = win(t, 113.3, 114.6, 0.2, 0.3); p = mix(p, { armR: [-20 * bye, -110 * bye], foreR: [(-30 + 12 * Math.sin(t * 14)) * bye, 0] });
  return faceOut(p, face, close, blinks(t, 61, 1.8, 3.0), look);
} });

// ============================================================================================================== FONDO (113–134)
const TIA = path([[113.0, 22.1, 13.5, NG.acera], [125.5, 22.1, 26.0, NG.acera], [134, 22.1, 29.0, NG.acera]]);
role({ id: "tia", who: "Tia", t0: 113.0, t1: T_END, snap: true, pose: (t) => {
  const { face, close } = faceAt(t, [[0, { eyes: 0.9, brow: 0.006, browTilt: -10, mouth: 0 }], [119.3, { eyes: 1.25, brow: 0.014, browTilt: -14 }, "pop"]]);
  let p: Partial<Pose> = { pos: TIA.at(t), yaw: yawPath(TIA, () => S_, t) };
  p = mix(p, walkComic("Tia", TIA, t, 10)); p = mix(p, { armL: [-30, 10], foreL: [-80, 0] });
  return faceOut(p, face, close, blinks(t, 71, 1.8, 2.8), [0, 0]);
} });
role({ id: "panadero_puerta", who: "Panadero", t0: 117.0, t1: T_END, snap: true, pose: (t) => {
  let p: Partial<Pose> = { pos: C(23.6, 14.35, NG.acera), yaw: W_ + 30 };
  p = mix(p, idle(t, 29, 1.6, 1.4, 2)); p = mix(p, { armL: [-45, -25], armR: [-45, 25], foreL: [-90, 0], foreR: [-90, 0], lean: -4 });
  return faceOut(p, { eyes: 0.45, brow: -0.004, browTilt: 12 }, 0, blinks(t, 81, 2, 3), [0, 0]);
} });
role({ id: "vecina_fondo", who: "Vecina", t0: 117.0, t1: T_END, snap: true, pose: (t) => {
  let p: Partial<Pose> = { pos: VEC, yaw: E_ - 20 };
  p = mix(p, idle(t, 37, 2.2, 1.0, 1.6)); p = mix(p, { armR: [-55, -12], foreR: [-20, 0], armL: [-20, 14], foreL: [-60, 0] });
  return faceOut(p, { eyes: 0.5, brow: 0, browTilt: 10 }, 0, blinks(t, 91, 2, 3), [0, 0]);
} });

// ------------------------------------------------------------------------------------------ diálogos
export type Line = { t0: number; t1: number; who: string; at: V3 | ((t: number) => V3); text: string; think?: boolean; small?: boolean };
export const lineAt = (l: Line, t: number): V3 => (typeof l.at === "function" ? l.at(t) : l.at);
const V_AT: V3 = [VEC[0], 1.5, VEC[2]], PA_AT: V3 = [PAN_SPOT[0], 1.9, PAN_SPOT[2]], N_AT = (t: number): V3 => { const q = nicoPos(t); return [q[0], 1.45, q[2]]; };
export const LINES: Line[] = [
  { t0: 9.0, t1: 10.9, who: "VECINA", at: V_AT, text: "¡Buenos días, Nico, cariño!" },
  { t0: 11.0, t1: 12.0, who: "NICO", at: N_AT, text: "¡Buenos días!" },
  { t0: 12.2, t1: 14.4, who: "VECINA", at: V_AT, think: true, text: "Como vuelva a pisar mi césped, le quito el balón." },
  { t0: 20.7, t1: 22.6, who: "VECINA", at: V_AT, text: "¡Y dale recuerdos a tu madre!" },
  { t0: 22.7, t1: 24.9, who: "VECINA", at: V_AT, think: true, text: "…que aún me debe la fiambrera." },
  { t0: 25.0, t1: 25.9, who: "NICO", at: N_AT, text: "Claro…" },
  { t0: 26.9, t1: 30.0, who: "VECINA", at: V_AT, think: true, text: "Tú eres el único que me entiende, Gustavo." },
  { t0: 44.6, t1: 47.0, who: "PANADERO", at: PA_AT, text: "¡La barra de siempre, campeón!" },
  { t0: 48.7, t1: 51.4, who: "PANADERO", at: PA_AT, think: true, text: "Es de ayer. Nadie nota nunca nada." },
  { t0: 57.0, t1: 59.8, who: "PANADERO", at: PA_AT, think: true, text: "En realidad, yo quería ser estrella del rock…" },
  { t0: 67.7, t1: 69.6, who: "PANADERO", at: PA_AT, text: "Son 90 céntimos." },
  { t0: 70.9, t1: 73.2, who: "NICO", at: N_AT, text: "¿No serán 45? Es de ayer." },
  { t0: 74.5, t1: 76.1, who: "PANADERO", at: PA_AT, think: true, text: "¡¿Cómo lo sabe?!" },
  { t0: 76.2, t1: 77.8, who: "PANADERO", at: PA_AT, text: "…45 céntimos." },
  { t0: 91.3, t1: 93.7, who: "TÍO", at: N_AT, text: "¡Nico! Tu bici está como nueva." },
  { t0: 95.0, t1: 98.6, who: "TÍO", at: N_AT, think: true, text: "No tengo ni idea de qué le pasaba. Le he dado aceite a todo." },
  { t0: 105.7, t1: 108.0, who: "TÍO", at: N_AT, text: "¡Eso es normal! Es… el rodaje." },
  { t0: 108.1, t1: 110.4, who: "TÍO", at: N_AT, think: true, text: "Que no se caiga, que no se caiga." },
  { t0: 116.8, t1: 119.4, who: "TÍA", at: N_AT, think: true, small: true, text: "¿Habré cerrado el gas?" },
  { t0: 119.4, t1: 121.8, who: "PANADERO", at: N_AT, think: true, small: true, text: "Odio los lunes." },
  { t0: 121.8, t1: 124.0, who: "VECINA", at: N_AT, think: true, small: true, text: "¿Ese perro me mira?" },
  { t0: 123.9, t1: 134.0, who: "TÍA", at: N_AT, think: true, small: true, text: "¿Y la plancha? ¿Apagué la plancha?" },
  { t0: 124.4, t1: 134.0, who: "TÍO", at: N_AT, think: true, small: true, text: "Que no vuelva, que no vuelva…" },
  { t0: 125.0, t1: 134.0, who: "PANADERO", at: N_AT, think: true, small: true, text: "Do, re, mi… ¡ROCK!" },
  { t0: 125.6, t1: 134.0, who: "VECINA", at: N_AT, think: true, small: true, text: "Gustavo, ese chico trama algo." },
];
export const ROLE_OF: Record<string, (t: number) => string> = {
  NICO: () => "nico", VECINA: (t) => (t > 115 ? "vecina_fondo" : "vecina"), PANADERO: (t) => (t > 115 ? "panadero_puerta" : t >= T_ESC.imag0 && t < T_ESC.imag1 ? "rock" : "panadero"), "TÍO": () => "tio", "TÍA": () => "tia",
};
export const thinkers = (t: number) => LINES.filter((l) => l.think && !l.small && t > l.t0 - 0.2 && t < l.t1 + 0.1);
export const ONO_T: Record<string, [number, number, string, string]> = {
  ding: [41.85, 42.75, "¡DING!", "#ffd23a"], crac: [52.0, 53.0, "¡CRAC!", "#ff8a2a"], crac2: [85.38, 86.0, "crac", "#ff8a2a"], ding2: [81.4, 82.3, "¡DING!", "#ffd23a"],
  clonc: [103.0, 104.15, "¡CLONC!", "#ff5a3a"], clinc: [110.45, 111.35, "¡CLINC!", "#5ab0ff"],
};

// ------------------------------------------------------------------------------------------ EVENTOS DE SONIDO (tiempo local; episodio = +61 s)
export const SFX_EVENTS: [number, string][] = [
  [0.15, "puerta de casa se abre (bisagra)"], [1.6, "inspiración honda + pajaritos"], [2.7, "\"¡ah!\" contento"], [3.4, "pasos cómicos por el jardín"],
  [5.0, "agua de la regadera (loop hasta 8,85) + tarareo de la Vecina"], [9.0, "salpicón de agua"], [11.05, "pisada en el césped (crujido de hierba)"],
  [12.2, "pensamiento (pad morado)"], [15.1, "zoom brusco (whoosh corto)"], [16.9, "hierba que cruje muy despacio"], [22.7, "pensamiento"], [26.9, "pensamiento tierno (arpa)"],
  [30.0, "ding de brillo en el gnomo"], [32.6, "pasos rígidos"], [36.4, "dos giros de cabeza (swish x2)"], [39.2, "carrera cómica por la cebra (whoosh)"],
  [41.85, "CAMPANILLA"], [44.3, "\"¡campeón!\" (golpe alegre)"], [47.35, "barra sacada de la cesta (papel)"], [48.7, "pensamiento"], [52.0, "¡CRAC! (madera que se parte)"],
  [52.6, "silencio + tic-tac de reloj hasta 56,0"], [56.1, "guiño (ting)"], [57.0, "pensamiento soñador"], [59.8, "FLASH + acorde de guitarra eléctrica + estadio rugiendo"],
  [60.0, "música rock (loop) hasta 67,6"], [62.4, "explosión de harina (puf)"], [64.55, "salto + platillo"], [65.55, "aterrizaje"], [66.0, "acorde final + público"], [67.6, "CORTE SECO: silencio de tienda"],
  [73.3, "respingo (stinger)"], [74.5, "pensamiento"], [78.5, "monedas en el mármol (3 clinks)"], [81.4, "CAMPANILLA"], [83.2, "mini riff de air-guitar"],
  [85.4, "crac del bocado"], [89.0, "taller: radio de fondo + herramientas"], [91.3, "\"¡Nico!\""], [93.8, "brillo de bici (ting)"], [95.0, "pensamiento"], [96.0, "goteo de aceite"],
  [101.2, "se monta (muelles del sillín)"], [101.8, "pedaleo (cadena)"], [103.0, "CLONC (cadena al suelo)"], [103.2, "rueda libre (tic-tic) hasta 104"], [105.7, "risa nerviosa"], [108.1, "pensamiento tembloroso"],
  [110.45, "CLINC del pedal + rebote"], [113.3, "bici empujada (tic-tic lento)"], [116.8, "nube pequeña (pop)"], [119.4, "nube pequeña (pop)"], [121.8, "nube pequeña (pop)"],
  [123.9, "nubes pop-pop-pop + murmullo que sube hasta 134"], [126.0, "manos a las orejas"], [131.0, "zoom brusco a la cara de Nico + acorde tenso"],
];
