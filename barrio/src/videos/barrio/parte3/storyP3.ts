// Episodio 1 "¿Y si pudieras leer la mente?" — PARTE 3 (escenas 6, 7 y 8: vuelta a casa y final). Tiempo LOCAL 0 … T_END
// (en el episodio empieza en 3:15 = 195 s; ver T_EPISODIO). 16:9, sin voces: bocadillos blancos (dice) y nubes moradas (piensa).
// Actuación con las recetas de referencia/RECETAS.md (act.ts): cada personaje a su manera —
//   NICO      rápido y nervioso; en la calle cada vez más agobiado; en casa se relaja (primera sonrisa de verdad) y acaba derrotado
//   MADRE     cálida y suave: curvas "sine", cabeza ladeada, manos al pecho, beso lanzado (primera aparición)
//   ABUELA    indignada: pasitos rápidos y cortos, puño; luego pillina (guiño lento)
//   HERMANA   saltarina (andar cómico 1 paso / 12 f, rebote 6 %), con su osito (M_extra)
//   PADRE     torpe y feliz, llaves en alto
//   calle     Tía muy rápida, Vecina rígida regando, Panadero saludando con todo el brazo, Tío limpiándose las manos
// Coordenadas: h(x, y, z) = casa (motor); Blender (X, Y, Z) de las fichas = h(X, Z, −Y).
import { Path, smoothYaw } from "../actors";
import { Pose, mix, Name, GAITS, Gait } from "../cast3d";
import { HOUSE } from "../house";
import { kf, faceAt, lookAt, blinks, talk, idle, shake, win, FaceKey } from "../act";

export type V3 = [number, number, number];
export const T_EPISODIO = 195;            // la parte 3 empieza en el 3:15 del episodio
export const T_END = 68.45;               // 68,2 = corte a negro; 0,25 s de negro final
export const T_NEGRO = 68.2;
export const T_S7 = 19.3, T_S8 = 48.6;
const T_S7_ = 19.3;    // inicio de las escenas 7 (cocina) y 8 (salón)
export const PREGUNTA = { t0: 65.2, t1: T_NEGRO, lines: ["¿Y TÚ QUERRÍAS", "LEER LA MENTE?"] };

const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const R = (t: number, a: number, b: number) => sm((t - a) / (b - a));
export const h = (x: number, y: number, z: number): V3 => [HOUSE.x + x, HOUSE.y + y, HOUSE.z + z];
const X0 = HOUSE.x, Z0 = HOUSE.z;
const P = (k: [number, number, number][]) => new Path(k.map(([t, x, z]) => [t, X0 + x, Z0 + z, 0]) as any);

// ------------------------------------------------------------------------------------------ andares (copia local: la Abuela no tiene en cast3d)
const G: Record<string, Gait> = { ...GAITS, Abuela: { leg: 18, knee: 22, arm: 30, elbow: 55, bob: 0.02, lean: 10, sway: 4, rate: 1.6 } };
function gaitP(name: string, phase: number, amt: number, run = 0): Partial<Pose> {
  const g = G[name], k = amt * (0.75 + 0.5 * run), s = Math.sin(phase), c = Math.cos(phase);
  const lift = Math.abs(Math.sin(phase)) * g.bob * (1 + run) * amt;
  return {
    legL: [-g.leg * s * k, 0], legR: [g.leg * s * k, 0],
    kneeL: g.knee * Math.max(0, -c) * k + 4 * amt, kneeR: g.knee * Math.max(0, c) * k + 4 * amt,
    footL: -8 * s * k, footR: 8 * s * k,
    armL: [g.arm * s * k, (g.armOut ?? 6) * k], armR: [-g.arm * s * k, -(g.armOut ?? 6) * k],
    foreL: [-g.elbow * (0.5 + 0.5 * run) * amt - (g.stiff ? 0 : 8 * Math.max(0, s)) * k, 0],
    foreR: [-g.elbow * (0.5 + 0.5 * run) * amt - (g.stiff ? 0 : 8 * Math.max(0, -s)) * k, 0],
    lean: g.lean * (0.4 * amt + 0.8 * run), roll: g.sway * s * k * 0.5, twist: 6 * s * k, lift,
    head: [-g.lean * 0.4 * run, -6 * s * k, 0],
  };
}
/** andar según la distancia recorrida (los pies no patinan) */
const walk = (who: string, p: Path, t: number, stride: number, runFrom = 2.2): Partial<Pose> => {
  const sp = p.speed(t), amt = cl(sp / 0.45), run = cl((sp - runFrom) / 2);
  return gaitP(who, (p.dist(t) / (stride * (1 + run * 0.7))) * Math.PI, amt, run);
};
/** andar cómico (RECETAS §4): 1 paso cada `per` f60, rebote hecho con squash (pies en el suelo) */
const bobQ = (f: number, per = 12) => { const q = ((f % per) + per) % per, a = per * 5 / 12, b = per * 7 / 12; return q < a ? q / a : q < b ? 1 : 1 - (q - b) / (per - b); };
const walkComic = (who: string, p: Path, t: number, per = 12, amp = 0.06): Partial<Pose> => { const amt = cl(p.speed(t) / 0.45), f = t * 60; return { ...gaitP(who, (f / per) * Math.PI, amt, 0), lift: 0, squash: 1 - amp * amt * bobQ(f, per) }; };
const yawPath = (p: Path, t: number, rest: (t: number) => number, w = 0.3, vmin = 0.25) => smoothYaw((u) => { if (p.speed(u) > vmin) { const [dx, dz] = p.dir(u); return (Math.atan2(dx, dz) * 180) / Math.PI; } return rest(u); }, t, w);
const yawTo = (a: V3, b: V3) => (Math.atan2(b[0] - a[0], b[2] - a[2]) * 180) / Math.PI;
const SIT = { legL: [-88, 2], legR: [-88, -2], kneeL: 78, kneeR: 78 } as Partial<Pose>;
const face = (p: Partial<Pose>, t: number, keys: FaceKey[], look: [number, number], bl: number, def = 1) => {
  const { face: f, close } = faceAt(t, keys);
  return { ...p, eyes: (f.eyes ?? def) * (1 - Math.max(bl, close)), brow: f.brow, browTilt: f.browTilt, mouth: Math.max(p.mouth ?? 0, f.mouth ?? 0), look: f.look ?? look } as Pose;
};
/** manos a las orejas (se tapa los oídos) */
const EARS = (k: number): Partial<Pose> => ({ armL: [-62 * k, 48 * k], armR: [-62 * k, -48 * k], foreL: [-118 * k, 0], foreR: [-118 * k, 0], handL: 25 * k, handR: 25 * k });

// ------------------------------------------------------------------------------------------ reparto
export type Role = { id: string; who: Name; t0: number; t1: number; clipY?: number; pose: (t: number) => Pose & { wink?: number };
  snap?: boolean | ((t: number) => boolean | number) };
export const ROLES: Role[] = [];
const role = (r: Role) => { ROLES.push(r); return r; };

// =====================================================================================================================
// ESCENA 6 — DEMASIADAS MENTES (calle, 0 – 19,3)
// =====================================================================================================================
export const ACERA = -0.06, CESPED = -0.15;
export const NP6 = P([[-1, 12.3, -19.6], [0, 12.3, -18.5], [9.5, 12.3, -7.2], [11.4, 12.3, -6.6], [16.3, 12.3, -6.6], [16.45, 12.3, -6.45],
  [17.2, 12.3, -2.75], [17.45, 12.0, -1.85], [18.05, 9.3, -1.6], [18.45, 7.35, -1.6], [18.75, 6.05, -1.6]]);
export const T_RUN = 16.3, DOOR_OPEN: [number, number] = [18.02, 18.3], DOOR_SLAM: [number, number] = [18.82, 18.92];
/** puerta de Nico (INT_puerta_Nico, bisagra en Y 1,1): ángulo de apertura hacia dentro (rad) */
export const doorAngle = (t: number) => (t < DOOR_OPEN[0] || t > DOOR_SLAM[1] + 0.3 ? 0 : t < DOOR_OPEN[1] ? 1.45 * sm((t - DOOR_OPEN[0]) / (DOOR_OPEN[1] - DOOR_OPEN[0])) : t < DOOR_SLAM[0] ? 1.45 : t < DOOR_SLAM[1] ? 1.45 * (1 - (t - DOOR_SLAM[0]) / (DOOR_SLAM[1] - DOOR_SLAM[0])) : -0.03 * Math.sin((t - DOOR_SLAM[1]) * 60) * Math.exp(-(t - DOOR_SLAM[1]) * 14));
export const GROUND = { path: -0.13 };
export const floorNico = (x: number) => (x > 11.35 ? ACERA : x > 7.05 ? GROUND.path : x > 6.62 ? -0.075 : 0);

role({ id: "nico6", who: "Hermano", t0: 0, t1: 18.95, snap: true, pose: (t) => {
  const p0 = NP6.at(t), lx = p0[0] - X0;
  const pos: V3 = [p0[0], floorNico(lx), p0[2]];
  const run = t > T_RUN ? 1 : 0;
  let p: Partial<Pose> = { pos, yaw: yawPath(NP6, t, () => 0, 0.25), hide: ["M_extra"] };
  p = mix(p, run ? walk("Hermano", NP6, t, 0.62) : walkComic("Hermano", NP6, t, 13, 0.045));
  p = mix(p, idle(t, 3, 0.9, 1.2, 2.2));
  const relax = 1 - R(t, 2.0, 2.3);
  p = mix(p, { armL: [6 * relax, -6 * relax], armR: [6 * relax, 6 * relax], foreL: [-35 * relax, 0], foreR: [-35 * relax, 0], head: [-3 * relax, 0, 0] });
  const hi = kf(t, [[2.3, 0], [2.5, 1, "gesto"], [3.3, 1], [3.6, 0, "io"]]);
  p = mix(p, { armR: [-30 * hi, -120 * hi], foreR: [(-30 + 16 * Math.sin(t * 22)) * hi, 0], head: [0, 28 * win(t, 2.2, 4.4, 0.2, 0.3), 0] });
  p = mix(p, { head: [0, -40 * win(t, 3.6, 5.2, 0.12, 0.25, "out") + 55 * win(t, 5.7, 8.5, 0.15, 0.25, "out"), 0] });
  // inundación (8,6–16,3): la cabeza salta de un pensamiento a otro (snap 5 f + hold)
  const fl = R(t, 8.6, 11.0) * (1 - R(t, 16.2, 16.4));
  const jerk: [number, number][] = [[8.6, 0], [8.7, 25], [9.3, -18], [9.8, 30], [10.3, -14], [10.75, 32], [11.15, -12], [11.5, 28], [11.9, -12], [12.3, 0]];
  let hy = 0; if (t > 8.6 && t < 13.5) { let i = 0; while (i + 1 < jerk.length && jerk[i + 1][0] <= t) i++; const prev = i > 0 ? jerk[i - 1][1] : 0; hy = prev + (jerk[i][1] - prev) * cl((t - jerk[i][0]) * 12); }
  p = mix(p, { head: [-4 * fl, hy, shake(t, 2.5 * fl, 7, 2)], lean: -4 * fl, side: shake(t, 1.6 * fl, 3, 1) });
  const ears = kf(t, [[13.4, 0], [13.6, 1, "gesto"], [16.05, 1], [16.25, 0, "out"]]);
  p = mix(p, EARS(ears)); p = mix(p, { squash: 1 - 0.05 * ears + kf(t, [[13.4, 0], [13.48, -0.04, "out"], [13.6, 0.02, "io"], [13.72, 0]]), head: [8 * ears, 0, shake(t, 4 * ears, 9)], lean: 10 * ears });
  p = mix(p, { mouth: talk(t, 14.0, 15.6, 2) });
  const ant = kf(t, [[16.1, 0], [16.3, 1, "out"], [16.42, 0, "io"]]);
  p = mix(p, { squash: 1 - 0.08 * ant, lean: 12 * ant + 14 * run, armL: [run ? 0 : 30 * ant, 0], armR: [run ? 0 : 30 * ant, 0] });
  const push = kf(t, [[17.9, 0], [18.05, 1, "out"], [18.35, 0.3, "io"]]);
  p = mix(p, { armL: [-80 * push, 10 * push], armR: [-80 * push, -10 * push], foreL: [-10 * push, 0], foreR: [-10 * push, 0] });
  const bl = blinks(t, 3, 1.1, 2.4, [[1.6], [8.4]]);
  return face(p, t, [
    [0, { eyes: 0.85, brow: 0.004, browTilt: 4, mouth: 0 }],
    [2.3, { eyes: 1.05, brow: 0.008, browTilt: -4, mouth: 0.6 }, "pop"],
    [2.75, { mouth: 0 }, "pop"],
    [3.6, { eyes: 0.55, brow: 0, browTilt: 14 }, "blink"],
    [5.75, { eyes: 1.0, brow: 0.006, browTilt: 0 }, "blink"],
    [6.95, { eyes: 0.6, browTilt: 12 }, "blink"],
    [8.6, { eyes: 1.35, brow: 0.014, browTilt: -10 }, "pop"],
    [10.7, { eyes: 1.55, brow: 0.018, browTilt: -16, mouth: 0.55 }, "pop"],
    [13.45, { eyes: 0.12, brow: 0.0, browTilt: -22, mouth: 0.6 }, "pop"],
    [16.3, { eyes: 1.45, brow: 0.016, browTilt: -12, mouth: 1 }, "pop"],
  ], lookAt(t, [[0, [0, -0.2]], [2.2, [0.6, 0]], [3.6, [-0.9, 0.1]], [5.6, [0.9, 0]], [8.7, [-0.9, 0.3]], [9.3, [0.9, 0.4]], [9.8, [-0.5, 0.6]], [10.3, [0.9, 0.1]], [10.75, [-0.9, 0.4]], [11.15, [0.6, 0.7]], [11.5, [-0.9, 0.2]], [11.9, [0.9, 0.5]], [12.3, [0, 0]]]), bl);
} });

// --- TÍA: andar rapidísimo por la acera oeste hacia el sur; saluda y sigue
export const TIA6 = P([[-1, 12.92, -5.4], [0, 12.92, -7.1], [4.6, 12.92, -14.9], [5.4, 12.6, -16.3], [6.2, 12.6, -17.7], [7.0, 12.85, -19.0], [9, 12.85, -22.4], [13, 12.85, -29.0], [T_S7_, 12.85, -38.0]]);
role({ id: "tia6", who: "Tia", t0: 0, t1: T_S7_, snap: true, pose: (t) => {
  const q = TIA6.at(t); const pos: V3 = [q[0], ACERA, q[2]];
  let p: Partial<Pose> = { pos, yaw: yawPath(TIA6, t, () => 180) };
  p = mix(p, walk("Tia", TIA6, t, 0.5)); p = mix(p, idle(t, 21, 0.8, 1, 2));
  const wave = kf(t, [[1.95, 0], [2.12, 1, "gesto"], [3.3, 1], [3.55, 0, "io"]]);
  p = mix(p, { armL: [-20 * wave, 130 * wave], foreL: [(-20 + 22 * Math.sin(t * 26)) * wave, 0], head: [0, 35 * win(t, 1.9, 3.6, 0.15, 0.25), 8 * wave], mouth: talk(t, 2.0, 3.3, 1) });
  const shr = win(t, 3.5, 5.3, 0.2, 0.3); p = mix(p, { head: [14 * shr, -18 * shr, 0], squash: 1 - 0.03 * shr });
  return face(p, t, [[0, { eyes: 1.0, brow: 0.008, browTilt: -6, mouth: 0 }], [1.95, { eyes: 0.35, brow: 0.01, browTilt: -8 }, "blink"], [3.45, { eyes: 0.9, brow: 0.0, browTilt: 12 }, "blink"], [5.3, { eyes: 1.0, browTilt: -6 }, "blink"]],
    lookAt(t, [[0, [0, 0]], [1.9, [0.8, 0]], [3.5, [0.2, -0.8]], [5.3, [0, 0]]]), blinks(t, 21, 1.6, 3.0));
} });

// --- PANADERO: en la puerta de su panadería, saluda con todo el brazo desde la otra acera
const PAN_POS = h(23.55, ACERA, -14.05);
role({ id: "panadero6", who: "Panadero", t0: 0, t1: T_S7, snap: true, pose: (t) => {
  let p: Partial<Pose> = { pos: PAN_POS, yaw: -90 + 25 * win(t, 5.4, 9.0, 0.3, 0.4, "sine") };
  p = mix(p, idle(t, 9, 1.3, 1.5, 2.5));
  const wave = kf(t, [[5.55, 0], [5.75, 1, "gesto"], [6.9, 1], [7.2, 0, "io"]]);
  p = mix(p, { armL: [-12, 38], foreL: [-95, 0], armR: [-12 * (1 - wave) - 20 * wave, -38 * (1 - wave) - 135 * wave], foreR: [-95 * (1 - wave) + (-15 + 25 * Math.sin(t * 20)) * wave, 0], mouth: talk(t, 5.6, 6.9, 4) });
  const sch = win(t, 7.0, 8.6, 0.2, 0.25); p = mix(p, { armL: [-40 * sch, -26 * sch], armR: [-40 * sch, 26 * sch], foreL: [-30 * sch + 8 * Math.sin(t * 30) * sch, -40 * sch], foreR: [-30 * sch - 8 * Math.sin(t * 30) * sch, 40 * sch], lean: 6 * sch });
  return face(p, t, [[0, { eyes: 0.9, brow: 0.006, browTilt: -4, mouth: 0 }], [5.55, { eyes: 0.3, mouth: 0.6 }, "pop"], [6.95, { eyes: 0.4, brow: -0.004, browTilt: 18, mouth: 0 }, "blink"], [8.7, { eyes: 0.9, browTilt: -4 }, "blink"]], [0, 0], blinks(t, 9, 2, 3.5));
} });

// --- VECINA: en su jardín (tras la valla), regando; rígida
role({ id: "vecina6", who: "Vecina", t0: 0, t1: T_S7, snap: true, pose: (t) => {
  let p: Partial<Pose> = { pos: h(10.75, CESPED, -9.15), yaw: 120 - 50 * win(t, 8.4, 12.5, 0.4, 0.5, "sine") };
  p = mix(p, idle(t, 17, 1.6, 0.6, 1.4));
  p = mix(p, { armR: [-58 + 6 * Math.sin(t * 2.2), -8], foreR: [-20, 0], armL: [-10, 6], foreL: [-60, 0], lean: 6 });
  return face(p, t, [[0, { eyes: 0.4, brow: 0.004, browTilt: -6, mouth: 0 }], [8.8, { eyes: 0.7, brow: -0.006, browTilt: 18 }, "blink"]], lookAt(t, [[0, [0, -0.6]], [8.8, [0.7, 0]]]), blinks(t, 17, 2.4, 4));
} });

// --- TÍO: a la puerta del taller limpiándose las manos (lejos, al sur)
role({ id: "tio6", who: "Tio", t0: 0, t1: T_S7, snap: true, pose: (t) => {
  let p: Partial<Pose> = { pos: h(25.3, 0, -26.2), yaw: -70 };
  p = mix(p, idle(t, 27, 1.1, 1, 2));
  const rub = Math.sin(t * 9); p = mix(p, { armL: [-45, -20], armR: [-45, 20], foreL: [-40 + 10 * rub, -30], foreR: [-40 - 10 * rub, 30], lean: 5 });
  return face(p, t, [[0, { eyes: 0.6, brow: 0, browTilt: 10, mouth: 0 }]], [0, 0], blinks(t, 27, 2, 3.4));
} });

// =====================================================================================================================
// ESCENA 7 — COCINA, LA VERDAD (19,3 – 48,6)
// =====================================================================================================================
export const NP7 = P([[T_S7 - 0.4, 2.85, 6.1], [T_S7, 2.8, 5.55], [20.5, 2.45, 4.2], [20.7, 2.45, 4.15]]);
export const NICO7: V3 = h(2.45, 0, 4.15), MADRE7: V3 = h(1.3, 0, 2.55);
export const AP7 = P([[33.4, 1.35, 5.85], [33.75, 2.3, 5.35], [34.45, 3.9, 3.9], [34.6, 4.0, 3.8]]);
export const ABU7: V3 = h(4.0, 0, 3.8);
export const T_ABU_IN = 33.4;
role({ id: "nico7", who: "Hermano", t0: T_S7, t1: T_S8, snap: true, pose: (t) => {
  const pos = NP7.at(t);
  const rest = (u: number) => (u < 34.0 ? yawTo(NICO7, MADRE7) : yawTo(NICO7, MADRE7) + ((((yawTo(NICO7, ABU7) - yawTo(NICO7, MADRE7)) % 360) + 540) % 360 - 180) * R(u, 34.0, 34.6));
  let p: Partial<Pose> = { pos, yaw: yawPath(NP7, t, rest, 0.35), hide: ["M_extra"] };
  p = mix(p, walk("Hermano", NP7, t, 0.45)); p = mix(p, idle(t, 3, 1.4, 1.2, 1.6));
  const tired = 1 - R(t, 20.8, 21.2);
  p = mix(p, { lean: 10 * tired, head: [14 * tired, 0, 0] });
  const sigh = win(t, 20.45, 21.1, 0.15, 0.3); p = mix(p, { squash: 1 + 0.05 * sigh, armR: [-40 * sigh, -20 * sigh], foreR: [-80 * sigh, 0] });
  const brace = kf(t, [[22.5, 0], [22.62, 1, "out"], [23.9, 1], [24.1, 0.35, "io"], [25.9, 0.35], [26.1, 0, "io"]]);
  p = mix(p, { squash: 1 - 0.07 * brace, armL: [-30 * brace, 20 * brace], armR: [-30 * brace, -20 * brace], foreL: [-90 * brace, 0], foreR: [-90 * brace, 0], head: [10 * brace, 0, shake(t, 1.5 * brace, 8)] });
  p = mix(p, { mouth: talk(t, 24.0, 25.8, 1) + talk(t, 44.5, 45.8, 3), head: [0, 0, 8 * win(t, 24.0, 25.9, 0.2, 0.3)] });
  const happy = R(t, 30.4, 30.7) * (1 - R(t, 34.3, 34.6));
  p = mix(p, { armL: [20 * happy, -12 * happy], armR: [20 * happy, 12 * happy], foreL: [-30 * happy, 0], foreR: [-30 * happy, 0], head: [-6 * happy, 0, 6 * Math.sin(t * 3) * happy], squash: 1 + 0.015 * Math.sin(t * 6) * happy });
  p = mix(p, { squash: 1 + kf(t, [[34.68, 0], [34.74, 0.06, "out"], [34.86, -0.02, "io"], [34.98, 0]]) });
  p = mix(p, { lean: 5 * win(t, 41.4, 42.7, 0.25, 0.2), head: [6 * win(t, 41.4, 42.7, 0.25, 0.2), 0, 0] });
  const pal = win(t, 44.45, 45.95, 0.15, 0.25); p = mix(p, { armL: [-30 * pal, 30 * pal], armR: [-30 * pal, -30 * pal], foreL: [-40 * pal, 0], foreR: [-40 * pal, 0], handL: -30 * pal, handR: -30 * pal });
  // cremallera en la boca (47,4–48,3)
  const zip = kf(t, [[47.35, 0], [47.55, 1, "gesto"], [48.6, 1]]), zx = kf(t, [[47.55, 0], [47.75, 1, "out"]]);
  p = mix(p, { armR: [(-70 - 10 * zx) * zip, (-10 + 40 * zx) * zip], foreR: [-95 * zip, 0], handR: 20 * zip, head: [kf(t, [[47.9, 0], [48.05, 8, "out"], [48.2, 0, "io"]]), 0, 0] });
  const bl = blinks(t, 31, 1.5, 3, [[26.0], [36.7]]);
  return face(p, t, [
    [T_S7, { eyes: 0.55, brow: 0, browTilt: -10, mouth: 0 }],
    [20.6, { eyes: 0.15, brow: 0.004, browTilt: -6, mouth: 0 }, "pop"],
    [21.3, { eyes: 0.9, brow: 0.004, browTilt: 0 }, "blink"],
    [22.55, { eyes: 0.06, brow: -0.004, browTilt: -20, mouth: 0.55 }, "pop"],
    [24.0, { eyes: 0.6, brow: 0.008, browTilt: -8, mouth: 0 }, "blink"],
    [27.6, { eyes: 1.25, brow: 0.014, browTilt: -6 }, "pop"],
    [30.45, { eyes: 0.18, brow: 0.01, browTilt: -10, mouth: 0 }, "blink"],
    [34.7, { eyes: 1.4, brow: 0.016, browTilt: -4 }, "pop"],
    [35.6, { eyes: 0.8, brow: 0.004, browTilt: 6 }, "blink"],
    [41.4, { eyes: 0.5, brow: 0.0, browTilt: 4 }, "blink"],
    [44.45, { eyes: 0.55, brow: 0.01, browTilt: -10 }, "blink"],
    [47.3, { eyes: 0.2, brow: 0.008, browTilt: -6 }, "blink"],
  ], lookAt(t, [[T_S7, [0, -0.5]], [20.8, [-0.4, 0]], [22.5, [0, 0]], [34.7, [0.6, 0.2]], [37.0, [0.4, 0.1]], [41.4, [0.4, -0.5]], [42.8, [0.4, 0.1]]]), bl);
} });

// --- MADRE (primera aparición): friega, se gira con una sonrisa enorme; manos al pecho, beso lanzado
role({ id: "madre7", who: "Madre", t0: T_S7, t1: T_S8, snap: true, pose: (t) => {
  const turn = kf(t, [[20.9, 0], [21.45, 1, "sine"]]), toAbu = R(t, 34.7, 35.2) * (1 - R(t, 41.0, 41.6));
  const yN = yawTo(MADRE7, NICO7), yA = yawTo(MADRE7, ABU7);
  let p: Partial<Pose> = { pos: MADRE7, yaw: -90 + (yN + 90) * turn + (yA - yN) * toAbu };
  p = mix(p, idle(t, 41, 1.8, 1.2, 1.8));
  const wash = 1 - turn; p = mix(p, { armL: [-36 * wash, 8 * wash], armR: [-36 * wash, -8 * wash], foreL: [(-62 + 10 * Math.sin(t * 7)) * wash, 0], foreR: [(-62 - 10 * Math.sin(t * 7)) * wash, 0], lean: 5 * wash, head: [10 * wash, 0, 7 * Math.sin(t * 2.6) * wash] });
  const ask = win(t, 20.95, 22.6, 0.4, 0.3, "sine");
  p = mix(p, { head: [-4 * ask, 0, 12 * ask], armR: [-22 * ask, -16 * ask], foreR: [-50 * ask, 0], mouth: talk(t, 21.0, 22.4, 2) + talk(t, 26.0, 27.3, 5) });
  const aww = win(t, 25.95, 30.5, 0.5, 0.4, "sine");
  p = mix(p, { armL: [-38 * aww, -18 * aww], armR: [-38 * aww, 18 * aww], foreL: [-70 * aww, 0], foreR: [-70 * aww, 0], head: [-6 * aww, 0, (10 + 5 * Math.sin(t * 2.2)) * aww], squash: 1 + 0.02 * aww * Math.sin(t * 4.4) });
  const kiss = kf(t, [[31.85, 0], [32.1, 1, "gesto"], [32.4, 1], [32.6, 2, "out"], [33.2, 2], [33.6, 0, "sine"]]);
  const k1 = Math.min(1, kiss), k2 = Math.max(0, kiss - 1);
  p = mix(p, { armR: [(-60 + 20 * k2) * k1, (-12 - 30 * k2) * k1], foreR: [(-100 + 90 * k2) * k1, 0], head: [-4 * k1, 0, 0] });
  p = mix(p, { squash: 1 + kf(t, [[34.7, 0], [34.78, 0.05, "out"], [34.95, 0, "io"]]) });
  const bl = blinks(t, 41, 2.2, 3.8, [[27.45, true]], 3);
  return face(p, t, [
    [T_S7, { eyes: 0.25, brow: 0.004, browTilt: -4, mouth: 0 }],
    [21.0, { eyes: 0.75, brow: 0.01, browTilt: -6 }, "blink"],
    [26.0, { eyes: 0.15, brow: 0.012, browTilt: -10 }, "blink"],
    [33.4, { eyes: 0.75, brow: 0.008, browTilt: -6 }, "blink"],
    [34.7, { eyes: 1.25, brow: 0.014, browTilt: -2 }, "pop"],
    [35.3, { eyes: 0.4, brow: 0.004, browTilt: 8 }, "blink"],
  ], lookAt(t, [[T_S7, [0, -0.6]], [21.0, [0.2, 0.1]], [34.7, [0.6, 0.1]]]), bl);
} });

// --- ABUELA: entra indignada a pasitos; puño en alto; luego pillina (guiño lento) — migas en la barbilla (worldP3)
role({ id: "abuela7", who: "Abuela", t0: T_ABU_IN, t1: T_S8, snap: true, pose: (t) => {
  const pos = AP7.at(t);
  const rest = (u: number) => (u < 41.4 ? 195 : 195 + (((yawTo(ABU7, NICO7) - 195) % 360 + 540) % 360 - 180) * R(u, 41.4, 41.9));
  let p: Partial<Pose> = { pos, yaw: yawPath(AP7, t, rest, 0.3), hide: ["M_extra"] };
  p = mix(p, walkComic("Abuela", AP7, t, 9, 0.04)); p = mix(p, idle(t, 13, 2.0, 1.0, 1.5));
  const fist = kf(t, [[34.6, 0], [34.78, 1, "gesto"], [36.4, 1], [36.75, 0, "io"]]);
  p = mix(p, { armR: [-40 * fist, -100 * fist], foreR: [(-60 + 14 * Math.sin(t * 18)) * fist, 0], handR: 40 * fist, armL: [-10 * fist, 38 * fist], foreL: [-95 * fist, 0], lean: 8 * fist, mouth: talk(t, 34.7, 36.5, 4) + talk(t, 42.8, 44.2, 6) });
  const inn = win(t, 37.6, 40.5, 0.3, 0.3, "sine"); p = mix(p, { armL: [25 * inn, -10 * inn], armR: [25 * inn, 10 * inn], foreL: [-40 * inn, 0], foreR: [-40 * inn, 0], head: [-12 * inn, 14 * inn * Math.sin(t * 1.4), 0] });
  const shrug = win(t, 42.75, 44.4, 0.2, 0.3); p = mix(p, { armL: [-15 * shrug, 35 * shrug], armR: [-15 * shrug, -35 * shrug], foreL: [-55 * shrug, 0], foreR: [-55 * shrug, 0], head: [0, 0, 10 * shrug] });
  const shh = kf(t, [[45.95, 0], [46.25, 1, "sine"], [47.6, 1], [48.0, 0, "sine"]]);
  p = mix(p, { armL: [-62 * shh, -40 * shh], foreL: [-108 * shh, 0], handL: 10 * shh, head: [4 * shh, -30 * win(t, 45.9, 47.3, 0.01, 0.01), -6 * shh] });   // cheat a cámara en el PP 717
  const bl = blinks(t, 13, 2.4, 3.8, [[39.0, true]], 2);
  const f = face(p, t, [
    [T_ABU_IN, { eyes: 0.9, brow: -0.012, browTilt: 26, mouth: 0 }],
    [34.7, { eyes: 1.1, brow: -0.012, browTilt: 30, mouth: 0.8 }, "pop"],
    [36.6, { eyes: 0.55, brow: 0.004, browTilt: 0, mouth: 0 }, "blink"],
    [40.45, { eyes: 0.35, brow: 0.0, browTilt: 10 }, "blink"],
    [42.75, { eyes: 0.12, brow: 0.006, browTilt: -4 }, "blink"],
    [45.0, { eyes: 0.5, brow: -0.004, browTilt: 14 }, "blink"],
  ], lookAt(t, [[T_ABU_IN, [0, -0.3]], [36.6, [0.5, 0.7]], [37.9, [-0.6, 0.7]], [38.8, [0.6, 0.6]], [39.7, [-0.5, 0.5]], [40.45, [-0.8, 0.1]], [42.75, [0, 0.2]]]), bl, 0.55);
  return { ...f, wink: kf(t, [[45.95, 0], [46.12, 1, "io"], [46.6, 1], [46.85, 0, "io"]]) };
} });

// =====================================================================================================================
// ESCENA 8 — FINAL (salón, 48,6 – 68,45)
// =====================================================================================================================
export const NICO_SOFA = h(3.0, -0.11, 6.705), T_FLOP = 48.6;
role({ id: "nico8", who: "Hermano", t0: T_S8, t1: T_END, pose: (t) => {
  const u = cl((t - T_FLOP) / 0.32), fall = 1 - u;
  const lift = t < 48.92 ? 0.55 * (1 - u * u) : 0.04 * Math.max(0, Math.sin((t - 48.92) * 18)) * Math.exp(-(t - 48.92) * 6);
  let p: Partial<Pose> = { pos: NICO_SOFA, yaw: 0, lift, hide: ["M_extra"] };
  p = mix(p, { legL: [-84, 4], legR: [-84, -4], kneeL: 22 + 6 * Math.sin(t * 1.3), kneeR: 22 - 6 * Math.sin(t * 1.3) });   // piernas estiradas fuera del cojín (como la Hermana en la parte 1)
  p = mix(p, { squash: 1 + kf(t, [[48.9, 0], [48.95, -0.1, "out"], [49.1, 0.04, "io"], [49.25, 0, "io"]]), legL: [30 * fall, 10 * fall], legR: [30 * fall, -10 * fall], armL: [-60 * fall, 50 * fall], armR: [-60 * fall, -50 * fall] });
  const slump = R(t, 48.95, 49.3) * (1 - R(t, 56.6, 56.72)) + R(t, 64.0, 64.6) * 0.8;
  p = mix(p, idle(t, 3, 2.2, 1.5, 1.5));
  p = mix(p, { lean: -16 * slump, armL: [-38 * slump, 12 * slump], armR: [-38 * slump, -12 * slump], foreL: [-72 * slump, 0], foreR: [-72 * slump, 0], head: [-8 * slump, 0, 12 * slump] });
  p = mix(p, { mouth: talk(t, 50.1, 52.3, 1) + talk(t, 56.7, 57.8, 3) });
  const fh = win(t, 50.0, 52.5, 0.25, 0.3); p = mix(p, { armR: [-70 * fh, -26 * fh], foreR: [-105 * fh, 0], handR: 20 * fh });
  const up = kf(t, [[56.58, 0], [56.68, 1, "snap"], [58.6, 1], [59.0, 0.4, "io"], [63.9, 0.4], [64.3, 0, "io"]]);
  p = mix(p, { lean: 14 * up, armL: [-50 * up, 45 * up], armR: [-50 * up, -45 * up], foreL: [-40 * up, 0], foreR: [-40 * up, 0], head: [0, -30 * win(t, 56.6, 59.0, 0.08, 0.3), 0], squash: 1 + kf(t, [[56.58, 0], [56.64, 0.08, "out"], [56.78, -0.02, "io"], [56.9, 0]]) });
  const fp = kf(t, [[63.9, 0], [64.35, 1, "sine"]]);
  p = mix(p, { head: [12 * fp, 32 * R(t, 60.3, 60.6) * (1 - fp * 0.6), 0], armL: [-85 * fp, -38 * fp], foreL: [-125 * fp, 0], handL: 25 * fp });
  const bl = blinks(t, 33, 1.6, 3.2, [[53.5]]);
  return face(p, t, [
    [T_S8, { eyes: 1.3, brow: 0.012, browTilt: -8, mouth: 0.6 }],
    [49.0, { eyes: 0.35, brow: -0.002, browTilt: -14, mouth: 0 }, "pop"],
    [53.8, { eyes: 0.7, brow: 0.004, browTilt: 8 }, "blink"],
    [56.6, { eyes: 1.55, brow: 0.018, browTilt: -6, mouth: 1 }, "pop"],
    [57.9, { eyes: 1.1, brow: 0.01, browTilt: 16, mouth: 0 }, "blink"],
    [60.4, { eyes: 0.9, brow: 0.006, browTilt: 0 }, "blink"],
    [62.3, { eyes: 0.45, brow: 0.0, browTilt: 10 }, "blink"],
    [64.1, { eyes: 0.06, brow: -0.004, browTilt: -16 }, "blink"],
  ], lookAt(t, [[T_S8, [0, 0.3]], [49.0, [0, 0.4]], [53.8, [-0.7, 0]], [56.6, [-0.4, 0]], [60.4, [0.9, 0.1]], [62.3, [0.9, 0.3]]]), bl);
} });

// --- HERMANA: entra saltarina por el paso, cruza por detrás del sofá con su osito y se para junto a la librería
export const HP8 = P([[51.6, 4.35, 4.55], [52.4, 4.3, 5.55], [53.4, 3.0, 5.72], [55.4, 1.35, 5.75], [56.4, 0.95, 5.8]]);
role({ id: "hermana8", who: "Hermana", t0: 51.6, t1: T_END, snap: true, pose: (t) => {
  const pos = HP8.at(t);
  const rest = (u: number) => -90 + 150 * R(u, 58.0, 58.35) - 150 * R(u, 58.8, 59.1);
  let p: Partial<Pose> = { pos, yaw: yawPath(HP8, t, rest, 0.3, 0.2) };
  p = mix(p, walkComic("Hermana", HP8, t, 12, 0.06)); p = mix(p, idle(t, 12, 1.2, 1.5, 2));
  p = mix(p, { armL: [-30, -12], foreL: [-70, -45], armR: [-30, 12], foreR: [-70, 45], head: [0, 0, 9 * Math.sin(t * 5.2)] });
  const ang = win(t, 58.0, 59.0, 0.15, 0.2); p = mix(p, { head: [-8 * ang, 0, 14 * ang] });
  return face(p, t, [[51.6, { eyes: 0.45, brow: 0.004, browTilt: -4, mouth: 0 }], [53.65, { eyes: 0.35, brow: -0.006, browTilt: 18 }, "blink"], [57.95, { eyes: 0.08, brow: 0.01, browTilt: -10 }, "pop"], [59.0, { eyes: 0.45, browTilt: 6 }, "blink"]],
    lookAt(t, [[51.6, [0, 0]], [53.7, [0.8, -0.3]], [58.0, [0, 0]]]), blinks(t, 12, 1.8, 3.2));
} });

// --- PADRE: entra feliz con las llaves en alto (worldP3 las pone en su mano izquierda)
export const PP8 = P([[58.7, 3.6, 4.4], [59.3, 4.3, 5.2], [60.0, 4.75, 6.0], [60.55, 4.75, 6.95], [60.7, 4.72, 7.0]]);
const PADRE8: V3 = h(4.72, 0, 7.0);
role({ id: "padre8", who: "Padre", t0: 58.7, t1: T_END, snap: true, pose: (t) => {
  const pos = PP8.at(t);
  let p: Partial<Pose> = { pos, yaw: yawPath(PP8, t, () => yawTo(PADRE8, NICO_SOFA) + 15, 0.3) };
  p = mix(p, walkComic("Padre", PP8, t, 12, 0.05)); p = mix(p, idle(t, 4, 1.1, 1.2, 2));
  const show = kf(t, [[59.0, 0.6], [60.6, 1, "out"]]);
  p = mix(p, { armL: [-36 * show, -31 * show], foreL: [-44 * show, 0], head: [-6, 0, 6 * Math.sin(t * 3)] });
  const proud = win(t, 60.45, 62.1, 0.15, 0.3); p = mix(p, { armR: [-10 * proud, 40 * proud], foreR: [-90 * proud, 0], lean: -6 * proud, mouth: talk(t, 60.5, 61.9, 6) });
  const guilt = win(t, 62.05, 64.2, 0.2, 0.3); p = mix(p, { armR: [-120 * guilt, -40 * guilt], foreR: [-80 * guilt, 0], head: [6 * guilt, 0, -8 * guilt] });
  return face(p, t, [[58.7, { eyes: 0.3, brow: 0.01, browTilt: -8, mouth: 0 }], [60.45, { eyes: 1.0, brow: 0.012, browTilt: -6, mouth: 0.6 }, "pop"], [60.9, { mouth: 0 }, "pop"], [62.05, { eyes: 0.55, brow: -0.004, browTilt: 14, mouth: 0 }, "blink"], [64.3, { eyes: 0.9, brow: 0.008, browTilt: 0 }, "blink"]],
    lookAt(t, [[58.7, [0, 0.5]], [60.45, [0, 0]], [62.05, [-0.8, 0.2]], [64.3, [0, 0]]]), blinks(t, 4, 1.8, 3.0));
} });
export const keysOnP3 = (t: number) => t >= 58.7;

// --- ABUELO: dormita en su butaca (callback de la parte 1)
const ABUELO_SEAT = h(5.13, -0.075, 8.6);
role({ id: "abuelo8", who: "Abuelo", t0: T_S8, t1: T_END, pose: (t) => {
  let p: Partial<Pose> = { pos: ABUELO_SEAT, yaw: -90, hide: ["M_extra"], eyes: 0 };
  p = mix(p, SIT);
  const br = Math.sin(t * 1.6);
  p = mix(p, { armL: [-30, 10], foreL: [-70, 30], armR: [-30, -10], foreR: [-70, -30], head: [22 + 3 * br, 0, 14], lean: -8 + 2 * br, squash: 1 + 0.012 * br, mouth: br > 0.6 ? 0.55 : 0 });
  return p as Pose;
} });

// ------------------------------------------------------------------------------------------ bocadillos (dice) y nubes (piensa)
export type Line = { t0: number; t1: number; who: string; text: string; think?: boolean };
export const LINES: Line[] = [
  { t0: 2.25, t1: 3.4, who: "TÍA", text: "¡Hola, Nico, guapo!" },
  { t0: 3.5, t1: 5.3, who: "TÍA", think: true, text: "Qué alto está… ¿o estoy encogiendo yo?" },
  { t0: 5.6, t1: 6.9, who: "PANADERO", text: "¡Adiós, campeón!" },
  { t0: 6.95, t1: 8.6, who: "PANADERO", think: true, text: "Mañana le vendo la de hoy." },
  { t0: 14.0, t1: 15.6, who: "NICO", text: "¡Fuera de mi cabeza!" },
  { t0: 21.0, t1: 22.5, who: "MADRE", text: "¿Qué tal el día, cielo?" },
  { t0: 24.0, t1: 25.9, who: "NICO", text: "Mamá… ¿tú qué piensas de mí?" },
  { t0: 26.0, t1: 27.4, who: "MADRE", text: "Que eres mi cielo." },
  { t0: 27.5, t1: 30.4, who: "MADRE", think: true, text: "Te quiero muchísimo. Aunque dejes los calcetines en el sofá." },
  { t0: 34.7, t1: 36.6, who: "ABUELA", text: "¿¡Quién se ha comido mi última magdalena!?" },
  { t0: 37.7, t1: 40.4, who: "ABUELA", think: true, text: "Que nadie sepa que me la he comido yo." },
  { t0: 42.8, t1: 44.3, who: "ABUELA", text: "Habrá sido el gato." },
  { t0: 44.5, t1: 45.9, who: "NICO", text: "Pero si no tenemos gato." },
  { t0: 50.1, t1: 52.4, who: "NICO", text: "Prefiero no saber lo que piensa la gente." },
  { t0: 53.7, t1: 56.6, who: "HERMANA", think: true, text: "Mañana le toca fregar a él… aunque me toca a mí." },
  { t0: 56.7, t1: 57.9, who: "NICO", text: "¡¿QUÉ?!" },
  { t0: 60.5, t1: 62.0, who: "PADRE", text: "¡Encontradas! Estaban… donde siempre." },
  { t0: 62.1, t1: 63.8, who: "PADRE", think: true, text: "Estaban en la nevera." },
];
export const ROLE_OF: Record<string, (t: number) => string> = {
  NICO: (t) => (t < T_S7 ? "nico6" : t < T_S8 ? "nico7" : "nico8"), "TÍA": () => "tia6", PANADERO: () => "panadero6", VECINA: () => "vecina6", "TÍO": () => "tio6",
  MADRE: () => "madre7", ABUELA: () => "abuela7", HERMANA: () => "hermana8", PADRE: () => "padre8",
};
const Wn = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => R(t, a, a + fi) * (1 - R(t, b - fo, b));
export const thinkers = (t: number) => LINES.filter((l) => l.think && t > l.t0 - 0.2 && t < l.t1 + 0.1).map((l) => ({ who: l.who, k: Wn(t, l.t0 - 0.2, l.t1 + 0.1), t0: l.t0, t1: l.t1 }));

// ------------------------------------------------------------------------------------------ MURMULLO de la escena 6
/** nubes pequeñas de pensamiento. rol = ancla (cabeza + off); sin rol, posición fija de pantalla (sx, sy en 0..1) */
export type Murmur = { t0: number; t1: number; text: string; rol?: string; off?: V3; sx?: number; sy?: number };
const MUR: [number, number, string, string | null, number, number][] = [
  [0.4, 1.9, "Qué prisa llevo…", "tia6", 0.2, 0.3],
  [8.6, 11.6, "¿Habré cerrado el gas?", "tia6", 0, 0.2],
  [8.9, 12.0, "Que no pise el césped…", "vecina6", 0, 0.25],
  [9.2, 12.4, "Odio los lunes.", "tio6", 0, 0.2],
  [9.5, 12.8, "¿Ese perro me mira?", "tia6", 0.6, 0.75],
  [9.8, 13.2, "Tengo hambre.", "panadero6", -0.4, 0.65],
  [10.1, 13.4, "¿Qué ceno hoy?", "vecina6", 0.5, 0.75],
  [10.4, 13.6, "Necesito vacaciones.", "tio6", 0.5, 0.75],
  [10.6, 16.3, "¿Y si llueve?", null, 0.16, 0.2],
  [10.85, 16.3, "Me pica la nariz.", null, 0.82, 0.28],
  [11.1, 16.3, "¿Dónde he aparcado?", null, 0.2, 0.62],
  [11.3, 16.3, "¿Llegaré tarde?", null, 0.8, 0.66],
  [11.55, 16.3, "Bla, bla, bla…", null, 0.5, 0.12],
  [11.75, 16.3, "Qué calor hace.", null, 0.13, 0.42],
  [11.95, 16.3, "¿Apagué la plancha?", null, 0.86, 0.46],
  [12.15, 16.3, "Odio los lunes.", null, 0.33, 0.86],
  [12.35, 16.3, "¿Y mi móvil?", null, 0.68, 0.86],
  [12.55, 16.3, "Tengo sueño.", null, 0.3, 0.3],
  [12.75, 16.3, "¿Cuánto falta?", null, 0.7, 0.18],
  [12.95, 16.3, "Qué rico el pan.", null, 0.16, 0.8],
  [13.15, 16.3, "¿Ese perro me mira?", null, 0.85, 0.82],
  [13.35, 16.3, "Pizza. Pizza. Pizza.", null, 0.5, 0.92],
  [16.4, 18.87, "¿Habré cerrado el gas?", null, 0.2, 0.25],
  [16.5, 18.87, "Odio los lunes.", null, 0.78, 0.3],
  [16.6, 18.87, "Tengo hambre.", null, 0.25, 0.75],
  [16.7, 18.87, "¿Y si llueve?", null, 0.75, 0.72],
];
export const MURMURS: Murmur[] = MUR.map(([t0, t1, text, rol, a, b]) => (rol ? { t0, t1, text, rol, off: [a, 0.45 + b, 0] as V3 } : { t0, t1, text, sx: a, sy: b }));
export const MURMUR_CUT = DOOR_SLAM[0] + 0.05;

// ------------------------------------------------------------------------------------------ efectos 3D (sprites de fx.ts)
export type Fx = { k: string; pos: V3; size: number; rot?: number; alpha?: number; add?: boolean; tint?: string };
const POPK: [number, number][] = [[0, 0.3], [4, 1], [7, 1.1], [10, 1]];
const popInK = (f: number) => { if (f <= 0) return POPK[0][1]; for (let i = 1; i < POPK.length; i++) if (f <= POPK[i][0]) { const u = (f - POPK[i - 1][0]) / (POPK[i][0] - POPK[i - 1][0]); return POPK[i - 1][1] + (POPK[i][1] - POPK[i - 1][1]) * u; } return 1; };
const popOutK = (fo: number) => (fo >= 10 ? 1 : fo >= 7 ? 1 + 0.1 * (10 - fo) / 3 : 0.3 + 0.8 * Math.max(0, fo) / 7);
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const awayFrom = (c: V3, cam: V3 | undefined, d: number): V3 => { if (!cam) return c; const v = sub(c, cam), l = Math.hypot(...v) || 1; return [c[0] + (v[0] / l) * d, c[1] + (v[1] / l) * d, c[2] + (v[2] / l) * d]; };
const smq = (x: number) => x * x * (3 - 2 * x);
type At = (id: string, node: string, off?: V3) => V3 | null;
function thinkFx(out: Fx[], t: number, who: string, te: number, t1: number, at: At, cam: V3 | undefined, small = false) {
  const id = ROLE_OF[who]?.(t) ?? who; const c0 = at(id, "cabeza", [0, 0.12, 0]); if (!c0) return;
  const f = (t - te) * 60, fo = (t1 + 0.1 - t) * 60, k = small ? 0.6 : 1;
  const sc = popInK(f) * popOutK(fo), al = Math.min(1, f / 4) * Math.min(1, Math.max(0, fo) / 10);
  const pulse = f < 12 ? Math.sin((Math.PI * f) / 12) : 0, breathe = 1 + 0.06 * Math.sin((t - te) * Math.PI * 2 / 1.6);
  const c = awayFrom(c0, cam, 0.14), cb = awayFrom(c0, cam, 0.22);
  out.push({ k: "glow", pos: c, size: 0.95 * k * sc * breathe, alpha: (0.62 + 0.45 * pulse) * al, add: true });
  for (let i = 0; i < 2; i++) { const u = ((t - te) * 0.8 + i * 0.5) % 1; if (f < 4 + i * 20) continue; out.push({ k: "ring", pos: cb, size: (0.45 + u * 0.7) * k * sc, alpha: (1 - u) * 0.75 * al, add: true }); }
  for (let i = 0; i < (small ? 4 : 7); i++) { const ph = ((t - te) * 0.6 + i / 7) % 1, ang = i * 2.4 + (t - te) * 1.3; out.push({ k: "mote", pos: [cb[0] + Math.cos(ang) * 0.3, cb[1] - 0.2 + ph * 0.6, cb[2] + Math.sin(ang) * 0.3], size: 0.055 * sc, alpha: Math.sin(ph * Math.PI) * al, add: true }); }
  if (who === "NICO") return;
  const n = at(ROLE_OF.NICO(t), "cabeza", [0, 0.1, 0]); if (!n) return;
  const mid: V3 = [(c0[0] + n[0]) / 2, Math.max(c0[1], n[1]) + 0.42, (c0[2] + n[2]) / 2], TRIP = 0.95, N = small ? 6 : 12, e0 = te + 0.15;
  for (let i = 0; i < N; i++) {
    const u = (t - e0) / TRIP - i / N; if (u < 0) continue;
    const born = e0 + (Math.floor(u) + i / N) * TRIP; if (born > t1 - TRIP * 0.5) continue;
    const ph = u % 1, s = smq(ph), a1 = 1 - s;
    const p: V3 = [a1 * a1 * c0[0] + 2 * a1 * s * mid[0] + s * s * n[0], a1 * a1 * c0[1] + 2 * a1 * s * mid[1] + s * s * n[1], a1 * a1 * c0[2] + 2 * a1 * s * mid[2] + s * s * n[2]];
    const q = awayFrom(p, cam, 0.12 * Math.min(1, Math.min(ph, 1 - ph) * 6 + 0.2));
    out.push({ k: i % 3 ? "mote" : "spark", pos: q, size: (i % 3 ? 0.05 : 0.07) * (1 - 0.45 * ph) * Math.min(1, sc), alpha: Math.sin(Math.PI * Math.min(1, ph * 1.15)) * 0.9 * al, add: true, rot: (t - born) * 4 + i, tint: i % 3 ? undefined : "#dcc6ff" });
  }
}
export function fxAt(t: number, at: At, cam?: V3): Fx[] {
  const out: Fx[] = [];
  for (const th of thinkers(t)) thinkFx(out, t, th.who, th.t0 - 0.2, th.t1, at, cam);
  for (const m of MURMURS) if (m.rol && t > m.t0 - 0.1 && t < Math.min(m.t1, MURMUR_CUT)) thinkFx(out, t, m.rol, m.t0 - 0.1, Math.min(m.t1, MURMUR_CUT), at, cam, true);
  const pop = (t0: number, dd: number) => { const u = (t - t0) / dd; return u > 0 && u < 1 ? u : -1; };
  let u = pop(10.75, 1.4); if (u >= 0) { const hd = at("nico6", "cabeza", [0.2, 0.1, 0.1]); if (hd) out.push({ k: "sweat", pos: [hd[0], hd[1] - u * 0.18, hd[2]], size: 0.09 }); }
  u = pop(12.6, 0.8); if (u >= 0) { const hd = at("nico6", "cabeza", [-0.2, 0.12, 0.1]); if (hd) out.push({ k: "sweat", pos: [hd[0], hd[1] - u * 0.18, hd[2]], size: 0.08 }); }
  u = pop(16.3, 0.7); if (u >= 0) { const hd = at("nico6", "cabeza", [0, 0.36, 0]); if (hd) out.push({ k: "ex", pos: hd, size: 0.3 * Math.min(1, u * 5) }); }
  if (t > 16.4 && t < 18.6) for (let i = 0; i < 4; i++) { const tb = 16.4 + Math.floor((t - 16.4) / 0.22) * 0.22 - i * 0.22, a = (t - tb) / 0.5; if (a < 0 || a > 1 || tb < 16.4) continue; const q = NP6.at(tb); out.push({ k: "dust", pos: [q[0], floorNico(q[0] - X0) + 0.12 + a * 0.15, q[2]], size: 0.25 + 0.3 * a, alpha: 0.75 * (1 - a) }); }
  u = pop(MURMUR_CUT, 0.4); if (u >= 0) for (let i = 0; i < 5; i++) { const ang = i * 1.3; out.push({ k: "puff", pos: h(6.9 + 0.25 * Math.cos(ang) * u, 1.3 + 0.6 * Math.sin(ang) * u + i * 0.12, -1.6 + 0.5 * Math.sin(ang * 2) * u), size: 0.3 + 0.4 * u, alpha: 1 - u }); }
  if (t > 27.6 && t < 30.6) for (let i = 0; i < 4; i++) { const ph = ((t - 27.6) * 0.7 + i / 4) % 1; const hd = at("madre7", "cabeza", [0.25 * Math.cos(i * 1.7), 0.15 + ph * 0.45, 0.1]); if (hd) out.push({ k: "heart", pos: hd, size: 0.11 * popInK((t - 27.6) * 60 - i * 6), alpha: Math.sin(ph * Math.PI) }); }
  u = pop(32.55, 0.75); if (u >= 0) { const a = at("madre7", "mano_R", [0, -0.05, 0.05]), b = at("nico7", "cabeza", [0, 0.05, 0.15]); if (a && b) { const s = smq(u); out.push({ k: "heart", pos: [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + Math.sin(u * Math.PI) * 0.25, a[2] + (b[2] - a[2]) * s], size: 0.14 + 0.06 * Math.sin(u * 20), rot: Math.sin(u * 12) * 0.3 }); } }
  u = pop(33.3, 0.6); if (u >= 0) { const b = at("nico7", "cabeza", [0, 0.05, 0.15]); if (b) out.push({ k: "spark", pos: b, size: 0.3 * (1 - u), alpha: 1 - u, add: true }); }
  u = pop(22.6, 1.2); if (u >= 0) { const hd = at("nico7", "cabeza", [0.2, 0.1, 0.1]); if (hd) out.push({ k: "sweat", pos: [hd[0], hd[1] - u * 0.18, hd[2]], size: 0.09 }); }
  u = pop(34.7, 0.8); if (u >= 0) { const hd = at("nico7", "cabeza", [0, 0.36, 0]); if (hd) out.push({ k: "ex", pos: hd, size: 0.28 * Math.min(1, u * 5) }); }
  u = pop(48.92, 0.6); if (u >= 0) for (let i = 0; i < 4; i++) out.push({ k: "puff", pos: h(3.0 + (i - 1.5) * 0.28 * (0.6 + u), 0.55 + u * 0.15, 6.6 + 0.1 * Math.sin(i * 2)), size: 0.18 + 0.25 * u, alpha: 0.85 * (1 - u) });
  u = pop(56.65, 1.0); if (u >= 0) { const hd = at("nico8", "cabeza", [0, 0.36, 0]); if (hd) out.push({ k: "ex", pos: hd, size: 0.3 * Math.min(1, u * 5), rot: Math.sin(t * 30) * 0.1 }); }
  if (t > 62.1 && t < 63.8) for (let i = 0; i < 3; i++) { const ph = ((t - 62.1) * 1.3 + i / 3) % 1; const k = at("padre8", "mano_L", [0.03 * Math.cos(i * 2.1), -0.08 + 0.04 * Math.sin(i * 3), 0.03]); if (k) out.push({ k: "spark", pos: k, size: 0.09 * Math.sin(ph * Math.PI), alpha: 0.9, add: true, tint: "#cfefff" }); }
  return out;
}
