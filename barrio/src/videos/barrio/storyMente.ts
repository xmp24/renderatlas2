// Episodio 1 "¿Y si pudieras leer la mente?" — PARTE 1 (escenas 1 y 2), 61 s, 16:9, sin voces.
import { Track, CKey, V3 } from "./cam";
import { Path } from "./actors";
import { Pose, gait, mix, Name } from "./cast3d";
import { HOUSE, DINO, ARENA } from "./house";

export const T_END = 61.0;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const R = (t: number, a: number, b: number) => sm((t - a) / (b - a));
const W = (t: number, a: number, b: number, fi = 0.2, fo = 0.2) => R(t, a, a + fi) * (1 - R(t, b - fo, b));   // ventana suave
const hh = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const blink = (t: number, seed: number, base = 1) => { let tb = hh(seed) * 2; for (let n = 0; tb < t + 0.2 && n < 100; n++) { const d = t - tb; if (d > -0.06 && d < 0.08) return base * Math.min(1, Math.abs(d - 0.01) / 0.07); tb += 1.8 + 2.2 * hh(seed * 7 + n); } return base; };
const breathe = (t: number, s: number): Partial<Pose> => ({ lean: Math.sin(t * 2.1 + s) * 1.5, head: [Math.sin(t * 1.3 + s) * 2, Math.sin(t * 0.7 + s * 3) * 4, Math.sin(t * 1.1 + s) * 2], armL: [Math.sin(t * 2.1 + s) * 2, 4], armR: [Math.sin(t * 2.1 + s) * 2, -4] });
const talk = (t: number, a: number, b: number) => (t > a && t < b && Math.sin((t - a) * 23) > -0.1 ? 1 : 0);
const yawOf = (p: Path, t: number) => { const [dx, dz] = p.dir(t); return (Math.atan2(dx, dz) * 180) / Math.PI; };
const walk = (who: string, p: Path, t: number, stride: number): Partial<Pose> => { const sp = p.speed(t), amt = cl(sp / 0.5), run = cl((sp - 1.8) / 3); return gait(who, (p.dist(t) / (stride * (1 + run * 0.6))) * Math.PI, amt, run); };
const sit = (k = 1): Partial<Pose> => ({ legL: [-88 * k, 6], legR: [-88 * k, -6], kneeL: 90 * k, kneeR: 90 * k });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const h = (x: number, y: number, z: number): V3 => [HOUSE.x + x, HOUSE.y + y, HOUSE.z + z];
export const d = (x: number, y: number, z: number): V3 => [DINO.x + x, DINO.y + y, DINO.z + z];
export const a = (x: number, y: number, z: number): V3 => [ARENA.x + x, ARENA.y + y, ARENA.z + z];

// ------------------------------------------------------------------------------------------ cámara por bloques (cortes = entrar/salir de una mente)
const K = (t: number, pos: V3, at: V3, fov: number): CKey => ({ t, pos, at, fov });
const HOUSE_CAM: CKey[] = [
  K(0.0, h(3.2, 1.0, 1.98), h(3.2, 0.87, 2.4), 30),          // la última magdalena
  K(1.4, h(4.2, 1.25, 1.0), h(3.2, 1.0, 2.6), 44),           // Nico alarga la mano, la abuela delante
  K(3.6, h(3.9, 1.2, 1.5), h(3.2, 1.15, 3.1), 34),           // la abuela piensa
  K(4.9, h(3.9, 1.15, 2.5), h(3.2, 1.1, 1.65), 32),          // Nico paralizado (de frente)
  K(6.4, h(2.5, 1.2, 1.7), h(3.2, 1.15, 3.15), 34),          // "¿quieres otra magdalena, cariño?"
  K(7.6, h(4.25, 1.2, 2.2), h(3.2, 1.1, 3.2), 30),         // "Atrévete"
  K(9.4, h(3.6, 1.15, 2.45), h(3.2, 1.08, 1.65), 30),        // la mano retrocede
  K(11.2, h(2.2, 1.2, 2.4), h(3.2, 1.08, 1.65), 38),         // "¿abuela, has dicho algo?"
  K(13.0, h(4.1, 1.2, 1.6), h(3.2, 1.13, 3.1), 36),          // "¿yo? no, hijo"
  K(14.6, h(5.6, 1.5, 0.8), h(3.6, 1.2, 3.4), 48),           // entra el padre
  K(16.6, h(5.4, 1.45, 1.0), h(4.4, 1.35, 2.5), 38),         // piensa en las llaves
  K(18.4, h(4.0, 0.92, 3.15), h(4.45, 0.82, 2.6), 28),          // ¡las llaves en el cinturón!
  K(19.6, h(2.2, 1.25, 2.6), h(3.5, 1.1, 1.9), 42),          // "las tienes ahí"
  K(21.4, h(5.3, 1.4, 1.2), h(4.5, 1.35, 2.45), 36),         // "¿cómo sabías...?"
  K(22.6, h(3.2, 1.2, 2.6), h(3.2, 1.1, 1.6), 36),
  K(23.3, h(3.2, 1.22, 2.55), h(3.2, 1.12, 1.6), 28),        // zoom rápido a Nico
  K(25.2, h(3.3, 1.22, 2.45), h(3.2, 1.12, 1.6), 32),
  K(25.85, h(4.0, 1.95, 2.9), h(3.2, 1.3, 4.6), 44),
  K(26.6, h(3.0, 1.6, 4.3), h(3.0, 1.1, 6.8), 46),           // atraviesa la puerta al salón
  K(27.8, h(4.7, 1.1, 7.3), h(3.0, 0.95, 7.1), 42),          // Nico y la hermana (de perfil)
  K(30.2, h(4.3, 1.05, 7.35), h(3.0, 0.97, 6.75), 32),          // "siete"
  K(32.2, h(1.6, 1.05, 7.5), h(3.0, 0.95, 7.2), 36),
  K(34.4, h(3.9, 1.0, 7.9), h(3.0, 0.95, 6.65), 32),         // sospecha
  K(36.0, h(3.15, 0.98, 7.25), h(3.0, 0.97, 6.65), 22),      // entramos en su mente
];
const DINO_CAM: CKey[] = [
  K(37.3, d(-6, 3.5, 16), d(-6, 2, 4), 30),
  K(38.6, d(-2, 2.2, 12), d(-3, 1.8, 6), 42),
  K(40.0, d(2, 1.6, 9.5), d(1, 1.9, 6), 46),
  K(41.4, d(6, 1.8, 13), d(5, 1.8, 6), 40),
  K(42.3, d(8, 1.6, 12), d(7, 1.9, 6), 34),
];
const HOUSE2_CAM: CKey[] = [
  K(42.3, h(1.7, 1.1, 7.5), h(3.0, 1.0, 7.6), 32),           // de vuelta: Nico alucinando (perfil)
  K(43.6, h(1.6, 1.15, 7.3), h(3.0, 0.95, 7.2), 40),         // "pero... ¿qué te pasa a ti?"
  K(44.8, h(3.8, 1.0, 7.7), h(3.0, 0.95, 6.65), 28),         // "nada" con sonrisa malvada
  K(46.0, h(2.0, 1.3, 9.6), h(5.1, 1.05, 8.6), 42),          // Nico mira al abuelo
  K(47.4, h(4.1, 1.1, 8.6), h(5.2, 1.13, 8.6), 22),          // dentro de la mente del abuelo
];
const ARENA_CAM: CKey[] = [
  K(47.5, a(0, 14, 16), a(0, 2, 0), 40),
  K(49.0, a(-4, 4, 9), a(0, 2.6, 0), 44),
  K(51.0, a(2.2, 2.4, 4.2), a(0, 2.3, 0), 36),
  K(53.5, a(3.0, 2.0, 2.6), a(0, 2.4, 0), 30),
];
const HOUSE3_CAM: CKey[] = [
  K(53.5, h(4.05, 1.12, 8.55), h(5.2, 1.1, 8.6), 26),          // el abuelo pasa la página, tan tranquilo
  K(55.4, h(3.6, 1.35, 9.6), h(5.1, 1.0, 8.5), 40),
  K(56.6, h(2.4, 1.4, 9.6), h(3.3, 1.3, 8.0), 40),          // "creo que ya he visto suficiente"
  K(58.6, h(2.4, 1.5, 9.8), h(3.0, 1.2, 6.0), 44),
  K(61.0, h(2.6, 1.6, 9.9), h(2.9, 1.2, 4.6), 46),
];
const BLOCKS = [{ t0: 0, t1: 37.3, tr: new Track(HOUSE_CAM) }, { t0: 37.3, t1: 42.3, tr: new Track(DINO_CAM) }, { t0: 42.3, t1: 47.5, tr: new Track(HOUSE2_CAM) },
  { t0: 47.5, t1: 53.5, tr: new Track(ARENA_CAM) }, { t0: 53.5, t1: 99, tr: new Track(HOUSE3_CAM) }];
export const camAt = (t: number, ref = t) => { const b = BLOCKS.find((b) => ref >= b.t0 && ref < b.t1) ?? BLOCKS[BLOCKS.length - 1]; return b.tr.at(Math.max(b.t0, Math.min(b.t1 - 1e-3, t))); };
export const CUTS = BLOCKS.map((b) => b.t0).slice(1);
export const MOOD_AT = (t: number) => (t >= 37.3 && t < 42.3) || (t >= 47.5 && t < 53.5) ? "imag" : "interior";

// ------------------------------------------------------------------------------------------ reparto
export type Role = { id: string; who: Name; t0: number; t1: number; clipY?: number; pose: (t: number) => Pose };
export const ROLES: Role[] = [];
const role = (r: Role) => { ROLES.push(r); return r; };

// --- NICO (el Hermano) en la cocina
const NICO_SEAT = h(3.2, -0.22, 1.6), ABU_SEAT = h(3.2, -0.22, 3.2);
role({ id: "nico_k", who: "Hermano", t0: 0, t1: 26.6, pose: (t) => {
  let p: Partial<Pose> = { pos: NICO_SEAT, yaw: 0, hide: ["M_extra"], eyes: blink(t, 3) };
  p = mix(p, breathe(t, 3)); p = mix(p, sit());
  p = mix(p, { armL: [-40, 6], foreL: [-60, 0], armR: [-40, -6], foreR: [-60, 0] });
  const reach = R(t, 1.0, 2.3) * (1 - R(t, 8.8, 10.2)), freeze = t > 2.5 && t < 10.0;
  p = mix(p, { armR: [-45 * reach, 8 * reach], foreR: [45 * reach, 0], lean: 14 * reach });
  if (freeze) p = mix(p, { eyes: t < 5.0 ? 1.45 : t > 7.2 ? 1.35 : 1.1, brow: 0.012, head: [-4, 0, 0], squash: t < 2.8 ? 1.06 : 1 });
  if (t > 9.4 && t < 10.3) p = mix(p, { head: [0, 35 * Math.sin((t - 9.4) * 7), 0], eyes: 1.2 });           // mira a los lados
  p = mix(p, { mouth: talk(t, 10.3, 12.0) + talk(t, 19.0, 20.0) + talk(t, 23.4, 25.1), browTilt: t > 10.3 && t < 12.1 ? -12 : 0 });
  const point = W(t, 18.9, 20.4); p = mix(p, { armL: [-85 * point, 55 * point], foreL: [50 * point, 0], head: [0, 35 * point, 0] });
  if (t > 16.2 && t < 18.8) p = mix(p, { head: [5, 40, 0], eyes: 0.6, brow: 0.008 });                         // escucha al padre
  const shock = R(t, 23.2, 23.35); if (shock > 0 && t < 26.6) p = mix(p, { eyes: 1.5, brow: 0.016, mouth: t > 25.1 ? 1 : undefined, squash: 1 + (t < 23.6 ? 0.08 : 0), armL: [-70, 40], armR: [-70, -40], foreL: [-60, 0], foreR: [-60, 0] });
  return p as Pose;
} });
// --- ABUELA: dulce por fuera...
role({ id: "abuela", who: "Abuela", t0: 0, t1: 27.0, pose: (t) => {
  let p: Partial<Pose> = { pos: ABU_SEAT, yaw: 180, eyes: blink(t, 13, 0.55), hide: ["M_extra"] };
  p = mix(p, breathe(t, 13)); p = mix(p, sit());
  p = mix(p, { armL: [-45, 10], foreL: [-55, 0], armR: [-45, -10], foreR: [-55, 0], head: [8, 0, 0] });
  const dare = W(t, 7.0, 8.7, 0.15, 0.2), sweet = W(t, 4.9, 7.0) + W(t, 12.1, 13.8);
  p = mix(p, { mouth: talk(t, 5.0, 6.9) + talk(t, 12.2, 13.6), head: [-8 * sweet, 0, 10 * sweet], eyes: sweet > 0.5 ? 0.12 : undefined });
  if (dare > 0) p = mix(p, { eyes: 0.4, browTilt: 22 * dare, brow: -0.01 * dare, head: [10 * dare, 0, 0], lean: 6 * dare });
  if (t > 1.3 && t < 4.8) p = mix(p, { eyes: 0.5, browTilt: 10 });
  if (t > 23.9 && t < 25.4) p = mix(p, { eyes: 0.12, head: [-6, 0, 8], armR: [-70, -10], foreR: [-60, 0] });   // sonrisita sospechosa (pista del final)
  return p as Pose;
} });
// --- PADRE: entra, busca las llaves
const PADRE = new Path([[13.3, HOUSE.x + 2.9, HOUSE.z + 5.8, 0], [15.3, HOUSE.x + 4.55, HOUSE.z + 2.45, 0], [27, HOUSE.x + 4.55, HOUSE.z + 2.45, 0]] as any);
role({ id: "padre", who: "Padre", t0: 13.2, t1: 27.0, pose: (t) => {
  let p: Partial<Pose> = { pos: PADRE.at(t), yaw: PADRE.speed(t) > 0.2 ? yawOf(PADRE, t) : -90, eyes: blink(t, 4) };
  p = mix(p, walk("Padre", PADRE, t, 0.5)); p = mix(p, breathe(t, 4));
  const wave = W(t, 14.3, 15.9); p = mix(p, { armR: [-20, -150 * wave], foreR: [-20 * wave + Math.sin(t * 14) * 15 * wave, 0], mouth: talk(t, 14.4, 15.8) });
  const pat = W(t, 16.0, 18.3); if (pat > 0) p = mix(p, { armL: [10, 20 + Math.sin(t * 12) * 10], foreL: [-60, 0], armR: [10, -20 - Math.sin(t * 12 + 1) * 10], foreR: [-60, 0], head: [20, Math.sin(t * 3) * 20, 0], browTilt: -12, brow: 0.008 });
  const ask = W(t, 20.2, 22.7); p = mix(p, { mouth: talk(t, 20.3, 22.5), head: [0, -20 * ask, 10 * ask], eyes: ask > 0.5 ? 1.25 : undefined, brow: 0.01 * ask, armL: [-40 * ask, 30 * ask], foreL: [-40 * ask, 0] });
  if (t > 19.4 && t < 20.3) p = mix(p, { head: [35, 0, 0], eyes: 1.3 });                                     // se mira el cinturón
  return p as Pose;
} });
export const keysOn = (t: number) => t > 13.2 && t < 27;

// --- HERMANA en el sofá con su osito (escena 2)
const HERM_SEAT = h(3.0, 0.03, 6.62);
role({ id: "hermana", who: "Hermana", t0: 25.5, t1: 61, pose: (t) => {
  let p: Partial<Pose> = { pos: HERM_SEAT, yaw: 0, eyes: blink(t, 12) };
  p = mix(p, breathe(t, 12));
  p = mix(p, { legL: [-85, 6], legR: [-85, -6], kneeL: 10, kneeR: 10, armL: [-30, -12], foreL: [-70, -45], armR: [-30, 12], foreR: [-70, 45] });
  const think = W(t, 29.9, 31.1) + W(t, 32.8, 33.9) + W(t, 35.8, 37.3);
  if (think > 0) p = mix(p, { eyes: 0.45, head: [-10, 0, 10 * think], mouth: 0 });
  if (t > 32.0 && t < 32.8) p = mix(p, { eyes: 1.45, brow: 0.014, mouth: 1, squash: 1.05 });
  const sus = W(t, 34.6, 35.8); if (sus > 0) p = mix(p, { eyes: 0.35, browTilt: 20 * sus, head: [0, 20 * Math.sin(t * 2), 0] });
  if (t > 35.8 && t < 37.3) p = mix(p, { browTilt: 18, eyes: 0.4 });
  if (t > 44.2 && t < 46) p = mix(p, { mouth: talk(t, 44.3, 45.2), eyes: 0.15, browTilt: 22, head: [-6, 0, -10] });   // "nada" (malvada)
  return p as Pose;
} });
// --- NICO en el salón: se arrodilla ante la hermana; luego mira al abuelo; se va
const NICO2 = new Path([[25.6, HOUSE.x + 3.1, HOUSE.z + 3.8, 0], [27.3, HOUSE.x + 3.0, HOUSE.z + 7.65, 0], [45.5, HOUSE.x + 3.0, HOUSE.z + 7.65, 0], [46.2, HOUSE.x + 3.3, HOUSE.z + 8.0, 0], [57.2, HOUSE.x + 3.3, HOUSE.z + 8.0, 0], [61, HOUSE.x + 2.9, HOUSE.z + 4.6, 0]] as any);
role({ id: "nico_s", who: "Hermano", t0: 25.6, t1: 61, pose: (t) => {
  const pos = NICO2.at(t), mv = NICO2.speed(t) > 0.2;
  let p: Partial<Pose> = { pos, yaw: mv ? yawOf(NICO2, t) : t < 45.6 ? 180 : 100, hide: ["M_extra"], eyes: blink(t, 3) };
  p = mix(p, walk("Hermano", NICO2, t, 0.6)); p = mix(p, breathe(t, 3));
  const kneel = R(t, 27.2, 27.6) * (1 - R(t, 45.2, 45.6));
  p = mix(p, { lift: -0.33 * kneel, legL: [-80 * kneel, 8], kneeL: 100 * kneel, legR: [10 * kneel, -8], kneeR: 110 * kneel });
  const say = (a: number, b: number) => talk(t, a, b);
  p = mix(p, { mouth: say(27.8, 29.7) + say(31.1, 31.9) + say(33.9, 34.7) + say(42.4, 44.1) + say(56.2, 58.3) });
  const dem = W(t, 27.8, 29.8); p = mix(p, { armR: [-70 * dem, -10], foreR: [-30 * dem, 0], head: [0, 0, 8 * dem] });           // "piensa en un número"
  const guess = W(t, 31.0, 32.0) + W(t, 33.8, 34.8); p = mix(p, { armL: [-80 * guess, 20], foreL: [-30 * guess, 0], eyes: guess > 0.5 ? 0.15 : undefined });  // lo adivina, chulito
  if (t > 30.0 && t < 31.0 || t > 32.9 && t < 33.9) p = mix(p, { head: [10, 0, -10], eyes: 0.6 });
  if (t > 42.3 && t < 44.2) p = mix(p, { eyes: 1.35, browTilt: -14, brow: 0.012, armL: [-60, 40], armR: [-60, -40], foreL: [-60, 0], foreR: [-60, 0], lean: -10 });
  if (t > 45.8 && t < 47.5) p = mix(p, { head: [0, 15, 0], eyes: 0.6, brow: 0.008 });
  if (t > 53.5 && t < 56.2) p = mix(p, { eyes: 1.3, browTilt: -10, head: [0, 10, 0] });
  if (t > 56.2) p = mix(p, { eyes: 0.4, armR: [-20, -40], foreR: [-120, 0], head: [-10, -20, 0] });           // "ya he visto suficiente"
  return p as Pose;
} });
// --- ABUELO en su sillón con el periódico
const ABUELO_SEAT = h(5.25, -0.2, 8.6);
export const paperFlip = (t: number) => R(t, 54.2, 55.0);
role({ id: "abuelo", who: "Abuelo", t0: 44.0, t1: 61, pose: (t) => {
  let p: Partial<Pose> = { pos: ABUELO_SEAT, yaw: -90, hide: ["M_extra"], eyes: blink(t, 5, 0.7) };
  p = mix(p, breathe(t, 5)); p = mix(p, sit());
  const flip = W(t, 54.0, 55.2);
  p = mix(p, { armL: [-62, 18], foreL: [-55, 0], armR: [-62 - 25 * flip, -18 - 30 * flip], foreR: [-55, 0], head: [12, 0, 0] });
  if (t > 55.4) p = mix(p, { head: [6, -8, 0], eyes: 0.5 });
  return p as Pose;
} });
export const paperOn = (t: number) => t > 44 && t < 61;
// --- ABUELO, campeón del mundo (en su imaginación)
role({ id: "abuelo_arena", who: "Abuelo", t0: 47.5, t1: 53.5, pose: (t) => {
  const up = R(t, 48.6, 49.1);
  let p: Partial<Pose> = { pos: a(0, 1.06, 0), yaw: 10 * Math.sin(t * 1.3), hide: ["M_extra"], eyes: 0.15 };
  p = mix(p, { armL: [0, 170 * up - 20], foreL: [0, -10 * up], armR: [0, -170 * up + 20], foreR: [0, 10 * up], legL: [0, 14], legR: [0, -14], lean: -8 * up, mouth: 1, head: [-15 * up, 0, 0], squash: 1 + 0.04 * Math.sin(t * 9) * up, browTilt: 15 });
  if (t < 48.6) p = mix(p, { armL: [-30, 30], foreL: [-110, 0], armR: [-30, -30], foreR: [-110, 0], legL: [-10, 18], legR: [10, -18] });   // pose de culturista
  return p as Pose;
} });

// ------------------------------------------------------------------------------------------ dinosaurio
export const dinoX = (t: number) => -14 + (t - 37.3) * 5.2;
export const burgerAt = (t: number, i: number): { pos: V3; rot: number } | null => {
  const t0 = 38.4 + i * 0.42, u = (t - t0) / 0.9; if (u < 0 || u > 1) return null;
  const s: V3 = d(dinoX(t0) + 0.0, 1.75, 1.3 + 6), c = camAt(t0 + 0.9).pos; const e: V3 = [c[0] + (i % 3 - 1) * 0.8, c[1] + (i % 2 ? 0.4 : -0.3), c[2] - 1.0];
  return { pos: [s[0] + (e[0] - s[0]) * u, s[1] + (e[1] - s[1]) * u + Math.sin(u * Math.PI) * 1.2, s[2] + (e[2] - s[2]) * u], rot: t * 9 + i };
};

// ------------------------------------------------------------------------------------------ bocadillos (dice) y nubes (piensa)
export type Line = { t0: number; t1: number; who: string; at: V3; text: string; think?: boolean };
const NICO_K = h(3.2, 1.52, 1.6), ABU = h(3.2, 1.55, 3.2), PAD = h(4.55, 2.05, 2.45), HERM = h(3.0, 1.35, 6.62), NICO_S = h(3.0, 1.45, 7.65), ABUELO = h(5.25, 1.6, 8.6);
export const LINES: Line[] = [
  { t0: 1.3, t1: 4.8, who: "ABUELA", at: ABU, think: true, text: "Como alguien vuelva a tocar mi última magdalena, aquí va a haber una desgracia." },
  { t0: 5.0, t1: 7.0, who: "ABUELA", at: ABU, text: "¿Quieres otra magdalena, cariño?" },
  { t0: 7.1, t1: 8.7, who: "ABUELA", at: ABU, think: true, text: "Atrévete." },
  { t0: 10.3, t1: 12.1, who: "NICO", at: NICO_K, text: "¿Abuela… has dicho algo?" },
  { t0: 12.2, t1: 13.8, who: "ABUELA", at: ABU, text: "¿Yo? No, hijo." },
  { t0: 14.4, t1: 15.9, who: "PADRE", at: PAD, text: "¡Buenos días, familia!" },
  { t0: 16.0, t1: 18.3, who: "PADRE", at: PAD, think: true, text: "¿Dónde habré dejado las llaves?" },
  { t0: 19.0, t1: 20.3, who: "NICO", at: NICO_K, text: "Las tienes ahí." },
  { t0: 20.3, t1: 22.7, who: "PADRE", at: PAD, text: "¿Cómo sabías que estaba buscando las llaves?" },
  { t0: 23.4, t1: 25.3, who: "NICO", at: NICO_K, text: "Espera… ¿puedo leer la mente?" },
  { t0: 27.8, t1: 29.8, who: "NICO", at: NICO_S, text: "Piensa en un número del uno al diez." },
  { t0: 29.9, t1: 31.1, who: "HERMANA", at: HERM, think: true, text: "Siete." },
  { t0: 31.1, t1: 32.0, who: "NICO", at: NICO_S, text: "Siete." },
  { t0: 32.9, t1: 33.9, who: "HERMANA", at: HERM, think: true, text: "Cuatro." },
  { t0: 33.9, t1: 34.8, who: "NICO", at: NICO_S, text: "Cuatro." },
  { t0: 35.8, t1: 37.3, who: "HERMANA", at: HERM, think: true, text: "Un dinosaurio rosa… en bici… ¡que dispara hamburguesas!" },
  { t0: 42.4, t1: 44.2, who: "NICO", at: NICO_S, text: "Pero… ¿qué te pasa a ti?" },
  { t0: 44.3, t1: 45.4, who: "HERMANA", at: HERM, text: "Nada." },
  { t0: 47.6, t1: 50.6, who: "ABUELO", at: a(0, 3.4, 0), think: true, text: "¡Y el campeón del mundo es… EL ABUELO!" },
  { t0: 56.2, t1: 58.4, who: "NICO", at: NICO_S, text: "Creo que ya he visto suficiente." },
];
export const TITLE = { t0: 25.4, t1: 27.8, lines: ["¿Y SI PUDIERAS", "LEER LA MENTE?"] };
/** quién está pensando ahora (para el brillo violeta en su cabeza) */
export const thinkers = (t: number) => LINES.filter((l) => l.think && t > l.t0 - 0.2 && t < l.t1 + 0.1).map((l) => ({ who: l.who, k: W(t, l.t0 - 0.2, l.t1 + 0.1, 0.3, 0.3) }));
export const ROLE_OF: Record<string, (t: number) => string> = { ABUELA: () => "abuela", PADRE: () => "padre", HERMANA: () => "hermana", ABUELO: (t) => (t > 47.5 && t < 53.5 ? "abuelo_arena" : "abuelo"), NICO: (t) => (t < 26.6 ? "nico_k" : "nico_s") };

// ------------------------------------------------------------------------------------------ efectos
export type Fx = { k: string; pos: V3; size: number; rot?: number; alpha?: number; add?: boolean };
export function fxAt(t: number, at: (id: string, node: string, off?: V3) => V3 | null): Fx[] {
  const out: Fx[] = [];
  for (const th of thinkers(t)) {
    const id = ROLE_OF[th.who](t); const c = at(id, "cabeza", [0, 0.12, 0]); if (!c) continue;
    out.push({ k: "glow", pos: c, size: 0.95 * th.k, alpha: 0.75 * th.k, add: true });
    for (let i = 0; i < 2; i++) { const u = ((t * 0.8 + i * 0.5) % 1); out.push({ k: "ring", pos: c, size: (0.45 + u * 0.7) * th.k, alpha: (1 - u) * 0.8 * th.k, add: true }); }
    for (let i = 0; i < 7; i++) { const ph = (t * 0.6 + i / 7) % 1, ang = i * 2.4 + t * 1.3; out.push({ k: "mote", pos: [c[0] + Math.cos(ang) * 0.32, c[1] - 0.2 + ph * 0.6, c[2] + Math.sin(ang) * 0.32], size: 0.06 * th.k, alpha: Math.sin(ph * Math.PI) * th.k, add: true }); }
  }
  const pop = (t0: number, dd: number) => { const u = (t - t0) / dd; return u > 0 && u < 1 ? u : -1; };
  let u = pop(2.5, 0.9); if (u >= 0) { const hd = at("nico_k", "cabeza", [0, 0.34, 0]); if (hd) out.push({ k: "ex", pos: hd, size: 0.3 * Math.min(1, u * 5) }); }
  u = pop(7.6, 1.0); if (u >= 0) { const hd = at("nico_k", "cabeza", [0.2, 0.1, 0.1]); if (hd) out.push({ k: "sweat", pos: [hd[0], hd[1] - u * 0.15, hd[2]], size: 0.09 }); }
  u = pop(22.7, 0.6); if (u >= 0) { const hd = at("nico_k", "cabeza", [0, 0.34, 0]); if (hd) out.push({ k: "q", pos: hd, size: 0.28 * Math.min(1, u * 5) }); }
  u = pop(23.3, 1.6); if (u >= 0) { const hd = at("nico_k", "cabeza", [0, 0.36, 0]); if (hd) out.push({ k: "ex", pos: hd, size: 0.32 * Math.min(1, u * 5), rot: Math.sin(t * 30) * 0.1 }); }
  u = pop(42.3, 1.6); if (u >= 0) { const hd = at("nico_s", "cabeza", [0.22, 0.1, 0]); if (hd) out.push({ k: "sweat", pos: [hd[0], hd[1] - u * 0.2, hd[2]], size: 0.1 }); }
  // confeti y destellos en la arena
  if (t > 48.6 && t < 53.5) for (let i = 0; i < 6; i++) { const ph = (t * 1.5 + i / 6) % 1; out.push({ k: "spark", pos: a(Math.cos(i * 1.1) * 2.5, 6 - ph * 4, Math.sin(i * 1.1) * 2.5), size: 0.25 * Math.sin(ph * Math.PI), add: true }); }
  return out;
}
