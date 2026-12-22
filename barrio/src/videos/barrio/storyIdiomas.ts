// "¿Y si un día entendieras TODOS los idiomas?" — 59.5 s, sin voz, bocadillos con traducción. Historia propia en el barrio.
import { Track, CKey, V3 } from "./cam";
import { Path, pathYaw, smoothYaw } from "./actors";
import { Pose, gait, mix, Name } from "./cast3d";

export const T_END = 59.5;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const R = (t: number, a: number, b: number) => sm((t - a) / (b - a));
const K = (t: number, ks: [number, number][]) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) { const [a, va] = ks[i], [b, vb] = ks[i + 1]; if (t < b) return va + (vb - va) * sm((t - a) / (b - a)); } return ks[ks.length - 1][1]; };
const hh = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const blink = (t: number, seed: number, base = 1) => { let tb = hh(seed) * 2; for (let n = 0; tb < t + 0.2 && n < 100; n++) { const d = t - tb; if (d > -0.06 && d < 0.08) return base * Math.min(1, Math.abs(d - 0.01) / 0.07); tb += 1.8 + 2.2 * hh(seed * 7 + n); } return base; };
const breathe = (t: number, s: number): Partial<Pose> => ({ lean: Math.sin(t * 2.1 + s) * 1.5, head: [Math.sin(t * 1.3 + s) * 2, Math.sin(t * 0.7 + s * 3) * 4, Math.sin(t * 1.1 + s) * 2], armL: [Math.sin(t * 2.1 + s) * 2, 4], armR: [Math.sin(t * 2.1 + s) * 2, -4] });
const yawOf = (p: Path, t: number) => { const [dx, dz] = p.dir(t); return (Math.atan2(dx, dz) * 180) / Math.PI; };
const walk = (who: string, p: Path, t: number, stride: number): Partial<Pose> => { const sp = p.speed(t), amt = cl(sp / 0.5), run = cl((sp - 1.8) / 3); return gait(who, (p.dist(t) / (stride * (1 + run * 0.6))) * Math.PI, amt, run); };
/** habla: boca que se abre y cierra */
const talk = (t: number, a: number, b: number) => (t > a && t < b && Math.sin((t - a) * 23) > -0.1 ? 1 : 0);

export const SW = 0.15;                       // acera
export const SEAT: V3 = [19.3, 0.02, 300.48]; // +11 cm y 14 cm hacia la mesa: antes atravesaba el asiento y el pecho se metía en el respaldo // el Hermano sentado (mira a -z, a la mesa)

// ------------------------------------------------------------------------------------------ cámara
const CAM: CKey[] = [
  { t: 0.0, pos: [4, 46, 236], at: [18, 2, 300], fov: 52 },
  { t: 2.2, pos: [14, 9, 286], at: [19.4, 1.2, 300.4], fov: 48 },
  { t: 3.3, pos: [16.6, 2.2, 293.2], at: [19.3, 1.2, 300.4], fov: 46 },     // baja por fuera del toldo y entra por debajo (antes lo atravesaba)
  { t: 4.2, pos: [20.9, 1.55, 298.2], at: [19.2, 1.2, 300.6], fov: 42 },
  { t: 6.4, pos: [18.0, 1.6, 297.6], at: [19.6, 1.4, 300.3], fov: 46 },        // Panadero + Hermano (desde la calle)
  { t: 9.6, pos: [18.2, 1.5, 298.0], at: [19.5, 1.3, 300.4], fov: 42 },
  { t: 11.6, pos: [18.7, 1.35, 298.6], at: [19.4, 1.0, 300.2], fov: 38 },       // moneda
  { t: 13.6, pos: [18.4, 1.6, 298.2], at: [19.9, 1.5, 299.9], fov: 40 },        // Panadero flipando
  { t: 15.2, pos: [19.0, 1.7, 298.6], at: [17.4, 1.5, 312.0], fov: 40 },        // por encima del hombro: las cotillas
  { t: 18.2, pos: [18.6, 1.6, 305.5], at: [17.2, 1.55, 312.4], fov: 40 },
  { t: 20.6, pos: [18.2, 1.6, 308.0], at: [17.6, 1.6, 316.0], fov: 42 },        // el Padre pasando
  { t: 21.6, pos: [18.6, 1.35, 298.5], at: [19.3, 1.2, 300.6], fov: 42 },      // el Hermano se ahoga de risa (de frente)
  { t: 24.4, pos: [17.9, 1.5, 298.6], at: [18.8, 1.4, 302.0], fov: 46 },        // el Padre le mira mal
  { t: 26.6, pos: [16.2, 2.2, 303], at: [17.6, 1.3, 312], fov: 50 },
  { t: 30.5, pos: [15.6, 2.0, 326], at: [17.4, 1.2, 338], fov: 50 },
  { t: 32.8, pos: [15.4, 1.35, 335.2], at: [17.3, 0.9, 339.1], fov: 44 },       // el Tío en la farola
  { t: 35.0, pos: [15.6, 1.1, 337.0], at: [17.4, 0.4, 339.4], fov: 40 },        // ¡el tornillo!
  { t: 36.8, pos: [15.3, 1.6, 343.2], at: [17.5, 1.2, 336.8], fov: 48 },        // le grita en alemán
  { t: 39.5, pos: [15.4, 1.5, 337.5], at: [17.3, 0.9, 339.2], fov: 42 },
  { t: 41.0, pos: [15.6, 2.0, 344], at: [17.4, 1.0, 353], fov: 48 },
  { t: 43.2, pos: [15.9, 1.2, 349.6], at: [17.4, 0.95, 353.0], fov: 40 },       // la Hermana y el osito
  { t: 46.8, pos: [15.7, 1.25, 350.4], at: [17.4, 1.0, 353.1], fov: 36 },
  { t: 48.0, pos: [16.0, 1.6, 348.2], at: [17.4, 1.45, 351.2], fov: 42 },       // el Hermano en shock
  { t: 50.0, pos: [16.4, 1.05, 351.2], at: [17.4, 0.95, 353.1], fov: 34 },      // guiño a cámara
  { t: 53.0, pos: [15.6, 1.4, 349.0], at: [17.4, 1.1, 352.0], fov: 46 },
  { t: 55.6, pos: [13, 5, 344], at: [17.4, 1.0, 352], fov: 50 },
  { t: 59.5, pos: [6, 22, 326], at: [17.5, 1.0, 350], fov: 52 },
];
export const TRACK = new Track(CAM);

// ------------------------------------------------------------------------------------------ reparto
export type Role = { id: string; who: Name; t0: number; t1: number; clipY?: number; pose: (t: number) => Pose;
  /** pies pegados al suelo de pos.y (true o función del tiempo); no se aplica en saltos (lift > 0.2) */ snap?: boolean | ((t: number) => boolean | number) };
export const ROLES: Role[] = [];
const role = (r: Role) => { ROLES.push(r); return r; };
const P = (k: [number, number, number, number?][]) => new Path(k.map(([t, x, z, y]) => [t, x, z, y ?? SW]) as any);

// --- Hermano: sentado en la terraza; se levanta y pasea por la acera
// sale de la silla sin saltar (antes se teletransportaba 1 m al levantarse) y no se va hasta acabar de gritarle al Tío
const HER_WALK = P([[26.3, 19.3, 300.48], [26.8, 18.85, 300.6], [27.05, 18.9, 301.6], [27.4, 17.6, 302.6], [32.6, 17.7, 334.6], [38.7, 17.7, 334.6], [39.9, 18.45, 339.0], [41.6, 17.8, 349.4], [55, 17.8, 349.4]]);   // rodea al Tío arrodillado (antes le atravesaba la cabeza)
export const herAt = (t: number) => HER_WALK.at(t);
const seatedYaw = (t: number) => 180 - 30 * R(t, 15.0, 15.5) * (1 - R(t, 20.8, 21.3)) + 20 * R(t, 23.6, 24.0) * (1 - R(t, 25.6, 26));
role({ id: "hermano", who: "Hermano", t0: 0, t1: T_END, snap: (t) => R(t, 25.8, 26.3), pose: (t) => {   // se apoya en la acera poco a poco al levantarse
  let p: Partial<Pose> = { hide: ["M_extra"], eyes: blink(t, 3) };
  if (t < 26.3) {
    const stand = R(t, 25.8, 26.3);
    p.pos = [SEAT[0], SEAT[1] + (SW - SEAT[1]) * stand, SEAT[2]]; p.yaw = seatedYaw(t);
    p = mix(p, breathe(t, 3));
    p = mix(p, { legL: [-88 * (1 - stand), 6], legR: [-88 * (1 - stand), -6], kneeL: 90 * (1 - stand), kneeR: 90 * (1 - stand), lift: 0.09 * stand,
      armL: [-55, 10], foreL: [-55, 0], armR: [-40, -10], foreR: [-70, 0] });
    // café en la mano y sorbo (0-6)
    if (t < 6) p = mix(p, { armR: [-15, -10], foreR: [-50 + 30 * Math.max(0, Math.sin(t * 1.5)), 0], head: [-6 * Math.max(0, Math.sin(t * 1.5)), 0, 0] });
    // escucha al Panadero (8-10), le contesta en francés y deja la moneda (10.4-13)
    const ans = R(t, 10.3, 10.6) * (1 - R(t, 13.4, 13.8)), coin = R(t, 11.4, 11.8) * (1 - R(t, 12.4, 12.8));
    if (t > 8.2 && t < 10.3) p = mix(p, { eyes: 0.55, head: [0, -25, 8], brow: 0.008 });
    p = mix(p, { head: [0, -30 * ans, 0], armL: [-30 * coin, 0], foreL: [-30 * coin, 0], mouth: talk(t, 10.4, 12.0), eyes: ans > 0.5 && t > 12.0 ? 0.2 : undefined });
    // escucha a las cotillas (15.2-21) y se ahoga de risa (21-24)
    if (t > 16 && t < 21.2) p = mix(p, { head: [0, 10, -6], eyes: 0.6, brow: 0.01 });
    const lol = R(t, 21.1, 21.3) * (1 - R(t, 23.6, 24.0));
    if (lol > 0) p = mix(p, { lean: -8 * lol + Math.sin(t * 22) * 4 * lol, head: [-20 * lol, 0, Math.sin(t * 18) * 8], eyes: 0.1, mouth: 1, armL: [-60, 20], foreL: [-90, 0], squash: 1 + 0.04 * Math.sin(t * 22) });
    if (t > 23.8 && t < 25.6) p = mix(p, { eyes: 1.3, head: [0, 20, 0], mouth: 0, brow: 0.012, lean: 8 });    // pillado por el Padre
    return p as Pose;
  }
  p.pos = HER_WALK.at(t); p.yaw = smoothYaw((u) => (u < 26.3 ? seatedYaw(u) : HER_WALK.speed(u) > 0.2 ? yawOf(HER_WALK, u) : u < 40 ? -110 : 40), t, 0.35);
  p = mix(p, walk("Hermano", HER_WALK, t, 0.6)); p = mix(p, breathe(t, 3));
  // le grita al Tío (36.3-39)
  const yell = R(t, 36.2, 36.4) * (1 - R(t, 38.8, 39.2));
  p = mix(p, { armR: [-100 * yell, -20 * yell], foreR: [0, 0], lean: 10 * yell, mouth: talk(t, 36.3, 38.6), brow: -0.008 * yell });
  // la Hermana: shock (47-50) y la señala (50-55)
  const shock = R(t, 47.0, 47.2), point = R(t, 50.6, 51.0);
  if (t > 43 && t < 47) p = mix(p, { head: [8, 0, -8], eyes: 0.6, brow: 0.008 });
  if (shock > 0) p = mix(p, { eyes: 1.45, mouth: t < 50.6 ? 1 : 0, brow: 0.015, squash: 1 + (t < 47.4 ? 0.08 : 0), armL: [-40 * (1 - point), 50], armR: [-90 * point, -10], foreR: [0, 0], lean: -6 });
  return p as Pose;
} });

// --- Panadero: sale con su delantal, le sirve y murmura en francés; se queda flipando con la respuesta
const PAN = P([[3.5, 21.7, 299.0], [6.0, 19.95, 299.75], [14.5, 19.95, 299.75], [15.8, 21.7, 299.2]]);
role({ id: "panadero", who: "Panadero", t0: 3.4, t1: 16.0, snap: true, pose: (t) => {
  let p: Partial<Pose> = { pos: PAN.at(t), yaw: pathYaw(PAN, t, -40), hide: ["M_extra"], eyes: blink(t, 6) };
  p = mix(p, walk("Panadero", PAN, t, 0.55)); p = mix(p, breathe(t, 6));
  const mutter = R(t, 6.6, 6.9) * (1 - R(t, 10.4, 10.6)), shock = R(t, 10.8, 11.0);
  p = mix(p, { armL: [-20, 20 * mutter], foreL: [-100 * mutter, 0], armR: [-20, -20 * mutter], foreR: [-100 * mutter, 0], eyes: mutter > 0.5 ? 0.45 : undefined, brow: -0.01 * mutter, head: [0, -25 * mutter, 6 * mutter], mouth: talk(t, 6.8, 10.2) });
  if (shock > 0) p = mix(p, { eyes: 1.45, mouth: 1, brow: 0.015, lean: -10 * shock, armL: [-60, 40], armR: [-60, -40], squash: 1 + (t < 11.3 ? 0.08 : 0) });
  if (t > 13.2) p = mix(p, { eyes: 0.15, mouth: 0, armR: [-140 * R(t, 13.2, 13.5), -20], foreR: [-40, 0], head: [-10, 0, 12] });   // se toca el gorro, avergonzado
  return p as Pose;
} });
export const coinOn = (t: number) => t > 12.2 && t < 16;

// --- Vecina y Tía: cotilleo en italiano
role({ id: "vecina", who: "Vecina", t0: 14.0, t1: 33.0, snap: true, pose: (t) => {   // se queda cotilleando (antes desaparecía en plano a los 27 s)
  let p: Partial<Pose> = { pos: [17.2, SW, 311.6], yaw: 25 + 40 * R(t, 16.0, 16.3) * (1 - R(t, 21.0, 21.6)), eyes: blink(t, 8) };
  p = mix(p, breathe(t, 8));
  const g = R(t, 16.1, 16.4) * (1 - R(t, 19.4, 19.8));
  p = mix(p, { armL: [-50 * g, 30 * g], foreL: [-110 * g, 0], head: [5, 30 * g, -10 * g], mouth: talk(t, 16.3, 18.8), eyes: g > 0.5 ? 0.5 : undefined, lean: 8 * g });
  if (t > 18.8 && t < 21.5) p = mix(p, { armL: [-60, 30], foreL: [-120, 0], eyes: 0.1, mouth: 1, lean: -8 + Math.sin(t * 20) * 4 });  // se ríe tapándose la boca
  return p as Pose;
} });
role({ id: "tia", who: "Tia", t0: 14.0, t1: 33.0, snap: true, pose: (t) => {
  let p: Partial<Pose> = { pos: [17.0, SW, 312.9], yaw: 175, eyes: blink(t, 10) };
  p = mix(p, breathe(t, 10));
  const g = R(t, 18.6, 18.9) * (1 - R(t, 21.4, 21.8));
  p = mix(p, { armL: [-15, 45], foreL: [-90, 0], armR: [-15, -45], foreR: [-90, 0] });   // brazos en jarra
  p = mix(p, { armR: [-80 * g, 0], foreR: [40 * g, 0], head: [5, -20 * g, 8 * g], mouth: talk(t, 18.8, 21.2), eyes: g > 0.5 ? 0.5 : undefined });
  if (t > 21.2 && t < 23) p = mix(p, { eyes: 0.1, mouth: 1, lean: -10 + Math.sin(t * 18) * 4 });
  return p as Pose;
} });

// --- Padre: pasa con su bigote; mira mal al Hermano que se ríe
const PAD = P([[17.6, 18.45, 325], [21.0, 18.5, 314.0], [24.2, 18.1, 304.2], [25.6, 18.1, 304.2], [28.0, 18.3, 297.0]]);   // entre el poste de z=322 y la jardinera de z=313.5 (antes atravesaba la jardinera)
role({ id: "padre", who: "Padre", t0: 0, t1: 28.5, snap: true, pose: (t) => {
  let p: Partial<Pose> = { pos: PAD.at(t), yaw: pathYaw(PAD, t, (u) => (u < 20 ? 180 : 120)), eyes: blink(t, 4) };
  p = mix(p, walk("Padre", PAD, t, 0.5)); p = mix(p, breathe(t, 4));
  const glare = R(t, 23.9, 24.2) * (1 - R(t, 25.5, 25.8));
  p = mix(p, { head: [0, 40 * glare, 0], eyes: glare > 0.5 ? 0.45 : undefined, brow: -0.012 * glare, armL: [-20 * glare, 30 * glare], foreL: [-90 * glare, 0], armR: [-20 * glare, -30 * glare], foreR: [-90 * glare, 0] });
  return p as Pose;
} });

// --- Tío: arreglando la farola; se le cae el tornillo
role({ id: "tio", who: "Tio", t0: 0, t1: 41.5, snap: true, pose: (t) => {
  let p: Partial<Pose> = { pos: [17.55, SW, 339.0] /* 20 cm más lejos de la farola (antes metía brazos y pie dentro del poste) */, yaw: -90 + 70 * R(t, 35.4, 35.7) * (1 - R(t, 36.4, 36.8)) - 110 * R(t, 36.6, 36.9) * (1 - R(t, 39.6, 40)), eyes: blink(t, 9) };
  p = mix(p, breathe(t, 9));
  const kneel = 1 - R(t, 38.6, 39.2), look = R(t, 35.3, 35.6) * (1 - R(t, 36.5, 36.8));
  p = mix(p, { lift: -0.32 * kneel, legL: [-92 * kneel, 8], kneeL: 92 * kneel, legR: [0, -8], kneeR: 90 * kneel, footR: 75 * kneel, lean: 18 * kneel,   // rodilla y pie en el suelo (antes el pie se hundía 16 cm en la acera)
    armL: [-75 * kneel + Math.sin(t * 9) * 8 * kneel * (t < 35 ? 1 : 0), 10], foreL: [-30 * kneel, 0], armR: [-60 * kneel, -10], foreR: [-40 * kneel, 0],
    mouth: talk(t, 32.8, 35.0), brow: -0.012, eyes: t > 32.8 && t < 35 ? 0.55 : undefined });
  if (look > 0) p = mix(p, { head: [25 * look, Math.sin(t * 9) * 40 * look, 0], eyes: 1.35, mouth: 1 });
  if (t > 39.2) p = mix(p, { armL: [-150 * R(t, 39.2, 39.5), 20], foreL: [-20, 0], eyes: 0.15, mouth: 1, brow: 0.01 });   // ¡lo encontró!
  return p as Pose;
} });
export const screwPos = (t: number): V3 | null => { if (t < 35.0 || t > 41.4) return null; const u = cl((t - 35.0) / 0.45); const bounce = t > 35.45 ? Math.abs(Math.sin((t - 35.45) * 14)) * 0.06 * Math.exp(-(t - 35.45) * 6) : 0; return [17.15 + 0.25 * u, 0.62 * (1 - u * u) + SW + 0.012 + bounce, 339.2 - 0.15 * u]; };
export const screwHidden = (t: number) => t > 35.6 && t < 38.9;     // tapado por la bota

// --- Hermana con su osito (idioma bebé)
role({ id: "hermana", who: "Hermana", t0: 0, t1: T_END, snap: true, pose: (t) => {
  let p: Partial<Pose> = { pos: [17.45, SW, 353.0], yaw: -60 - 90 * R(t, 49.4, 49.8) * (1 - R(t, 52.6, 53)), eyes: blink(t, 12) };
  p = mix(p, breathe(t, 12));
  p = mix(p, { armL: [-30, -12], foreL: [-70, -45], armR: [-30, 12], foreR: [-70, 45] });
  const whisper = R(t, 43.0, 43.3) * (1 - R(t, 46.8, 47.1)), wink = R(t, 49.8, 50.0) * (1 - R(t, 51.4, 51.7));
  p = mix(p, { head: [22 * whisper, -10 * whisper, 10 * whisper], mouth: talk(t, 43.1, 46.6), eyes: whisper > 0.5 ? 0.6 : undefined });
  if (wink > 0) p = mix(p, { eyes: 0.12, mouth: 0, head: [-5, 0, -14 * wink], squash: 1 + 0.05 * Math.sin(cl((t - 49.8) / 0.2) * Math.PI) });
  if (t > 51.8) p = mix(p, { mouth: 1, eyes: 0.15, head: [0, 0, Math.sin(t * 8) * 6] });   // risita
  return p as Pose;
} });

// ------------------------------------------------------------------------------------------ bocadillos
export type Bubble = { t0: number; t1: number; at: V3 | ((t: number) => V3); lang: string; flag: string[]; orig: string; es: string };
export const bubbleAt = (b: Bubble, t: number): V3 => (typeof b.at === "function" ? b.at(t) : b.at);
const FR = ["#1f3fa0", "#ffffff", "#e23a3a"], IT = ["#169a4a", "#ffffff", "#d8343c"], DE = ["#111111", "#d8262f", "#f5c518"], BB = ["#ffb6cf", "#fff1f6", "#9ad8f5"];
export const BUBBLES: Bubble[] = [
  { t0: 6.8, t1: 10.5, at: [19.95, 2.45, 299.75], lang: "FRANCÉS", flag: FR, orig: "Ce gamin ne laisse jamais de pourboire…", es: "Este crío nunca deja propina…" },
  { t0: 10.4, t1: 13.8, at: [19.3, 1.95, 300.62], lang: "FRANCÉS", flag: FR, orig: "Voilà votre pourboire, monsieur.", es: "Aquí tiene su propina, señor." },
  { t0: 16.2, t1: 18.75, at: [17.2, 2.35, 311.6], lang: "ITALIANO", flag: IT, orig: "Hai visto i baffi di quello?", es: "¿Has visto el bigote de ese?" },
  { t0: 18.7, t1: 21.6, at: [17.0, 2.4, 312.9], lang: "ITALIANO", flag: IT, orig: "Sembra che abbia un tricheco in faccia!", es: "¡Parece que lleva una morsa en la cara!" },
  { t0: 32.8, t1: 35.2, at: [17.35, 1.95, 339.0], lang: "ALEMÁN", flag: DE, orig: "Wenn ich diese Schraube verliere…", es: "Si pierdo este tornillo, estoy acabado…" },
  { t0: 36.3, t1: 39.0, at: (t: number) => { const q = HER_WALK.at(t); return [q[0], 2.4, q[2]]; }, lang: "ALEMÁN", flag: DE, orig: "Sie ist unter deinem Stiefel!", es: "¡Está debajo de tu bota!" },
  { t0: 43.0, t1: 47.2, at: [17.45, 1.6, 353.0], lang: "BEBÉ", flag: BB, orig: "Agu, tata… bu-bu ¡gaaa!", es: "Fui yo quien rompió el jarrón. Que culpen a mi hermano." },
];
export const TITLE = { t0: 0.35, t1: 4.0, lines: ["¿Y SI UN DÍA", "ENTENDIERAS", "TODOS LOS IDIOMAS?"] };
export const QUESTION = { t0: 55.9, lines: ["¿QUÉ IDIOMA", "TE GUSTARÍA", "ENTENDER?"] };

// ------------------------------------------------------------------------------------------ efectos
export type Fx = { k: string; pos: V3; size: number; rot?: number; alpha?: number; add?: boolean };
export function fxAt(t: number, at: (id: string, node: string, off?: V3) => V3 | null): Fx[] {
  const out: Fx[] = [];
  const pop = (t0: number, d: number) => { const u = (t - t0) / d; return u > 0 && u < 1 ? u : -1; };
  let u = pop(10.85, 1.0); if (u >= 0) { const h = at("panadero", "cabeza", [0, 0.32, 0]); if (h) out.push({ k: "ex", pos: h, size: 0.4 * Math.min(1, u * 5), rot: Math.sin(t * 30) * 0.1 }); }
  // café que sale disparado de la risa
  u = pop(21.2, 0.7); if (u >= 0) for (let i = 0; i < 6; i++) out.push({ k: "sweat", pos: [19.3 + Math.sin(i * 1.7) * 0.2 * u, 1.35 + u * 0.3 - u * u * 0.8, 300.45 - u * 0.6 - i * 0.03], size: 0.07, rot: i, alpha: 1 - u * 0.4 });
  if (t > 23.9 && t < 25.6) { const h = at("hermano", "cabeza", [0.22, 0.1, 0]); if (h) out.push({ k: "sweat", pos: [h[0], h[1] - (t - 23.9) * 0.15, h[2]], size: 0.1 }); }
  u = pop(35.4, 1.1); if (u >= 0) { const h = at("tio", "cabeza", [0, 0.32, 0]); if (h) out.push({ k: "q", pos: h, size: 0.3 * Math.min(1, u * 5), rot: Math.sin(t * 6) * 0.2 }); }
  u = pop(39.2, 0.6); if (u >= 0) out.push({ k: "spark", pos: [17.2, 0.25, 339.05], size: 0.25 * (1 - u) + 0.1, add: true });
  u = pop(47.0, 1.3); if (u >= 0) { const h = at("hermano", "cabeza", [0, 0.34, 0]); if (h) { out.push({ k: "ex", pos: h, size: 0.42 * Math.min(1, u * 5), rot: Math.sin(t * 30) * 0.1 }); out.push({ k: "sweat", pos: [h[0] + 0.25, h[1] - 0.15 - u * 0.2, h[2]], size: 0.13 }); } }
  u = pop(49.85, 0.6); if (u >= 0) { const h = at("hermana", "cabeza", [0.18, 0.12, 0.15]); if (h) out.push({ k: "spark", pos: h, size: 0.18 * Math.sin(u * Math.PI) + 0.02, add: true }); }
  return out;
}
