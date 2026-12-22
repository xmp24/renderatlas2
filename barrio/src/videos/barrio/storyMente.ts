// Episodio 1 "¿Y si pudieras leer la mente?" — PARTE 1 (escenas 1 y 2), 61 s, 16:9, sin voces.
import { Track, CKey, V3 } from "./cam";
import { Path, pathYaw, smoothYaw } from "./actors";
import { Pose, gait, mix, Name } from "./cast3d";
import { HOUSE, DINO, ARENA } from "./house";
import { kf, faceAt, lookAt, blinks, talk as talk5, idle, shake, win } from "./act";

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
// [mundos] andar cómico (RECETAS §4, desde 37,3 s): 1 paso cada 12 f60 sea cual sea la velocidad, rebote del 6 % de la altura (baja 5 f, abajo 2 f,
// sube 5 f) hecho con squash para que los pies sigan en el suelo (snap); el contacto (f 6 del paso) cae en el fondo del rebote
const bob12 = (f: number) => { const q = ((f % 12) + 12) % 12; return q < 5 ? q / 5 : q < 7 ? 1 : 1 - (q - 7) / 5; };
const walkComic = (who: string, p: Path, t: number): Partial<Pose> => { const amt = cl(p.speed(t) / 0.5), f = t * 60; return { ...gait(who, (f / 12) * Math.PI, amt, 0), lift: 0, squash: 1 - 0.06 * amt * bob12(f) }; };
const sit = (k = 1): Partial<Pose> => ({ legL: [-88 * k, 6], legR: [-88 * k, -6], kneeL: 90 * k, kneeR: 90 * k });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const h = (x: number, y: number, z: number): V3 => [HOUSE.x + x, HOUSE.y + y, HOUSE.z + z];
export const d = (x: number, y: number, z: number): V3 => [DINO.x + x, DINO.y + y, DINO.z + z];
export const a = (x: number, y: number, z: number): V3 => [ARENA.x + x, ARENA.y + y, ARENA.z + z];

// ------------------------------------------------------------------------------------------ cámara por bloques (cortes = entrar/salir de una mente)
const K = (t: number, pos: V3, at: V3, fov: number): CKey => ({ t, pos, at, fov });
const HOUSE_CAM: CKey[] = [
  K(0.0, h(3.72, 1.27, 2.42), h(3.2, 0.83, 2.41), 19),       // QA capa 5: C1 limpio — solo la magdalena en su plato (antes: brazo de la Abuela,
  K(1.0, h(3.69, 1.25, 2.42), h(3.2, 0.83, 2.41), 18),       //   manos de Nico y la jarra desenfocada en medio); leve empuje y hold hasta 1,0 s
  K(1.4, h(4.2, 1.25, 1.0), h(3.2, 1.0, 2.6), 44),           // Nico alarga la mano, la abuela delante
  K(3.6, h(3.9, 1.2, 1.5), h(3.2, 1.15, 3.1), 34),           // la abuela piensa
  K(4.9, h(4.3, 1.2, 2.3), h(3.2, 1.12, 1.7), 40),          // [MEJORAS capa 5] desde su izquierda a 1,2 m: antes a 0,3 m de su cabeza (ojos cortados, 5,4 s)          // Nico paralizado (de frente)
  K(6.4, h(3.95, 1.35, 1.25), h(3.2, 1.15, 3.15), 34),       // "¿quieres otra magdalena, cariño?" (por encima del hombro dcho. de Nico, sin cruzar su cabeza)
  K(7.6, h(3.9, 1.33, 1.36), h(3.2, 1.15, 3.15), 33),       // [MEJORAS capa 5] leve empuje y CORTE SECO a 7,6: el travelling 6,4→7,6 atravesaba la cabeza de Nico (cámara a 0,00 m a 7,2 s)
];
const HOUSE_CAM_A2: CKey[] = [
  K(7.6, h(3.86, 1.3, 2.0), h(3.2, 1.22, 3.15), 44),         // [MEJORAS capa 5] por encima del hombro dcho. de Nico (a 0,43 m de la Abuela las gafas llenaban el plano)
  K(8.95, h(3.84, 1.3, 2.06), h(3.2, 1.22, 3.15), 42),
];
const HOUSE_CAM_A2b: CKey[] = [   // [MEJORAS capa 5] corte seco a 9,0: el giro 7,6→9,4 pasaba a 0,07 m de la cabeza de Nico
  K(9.0, h(3.6, 1.15, 2.45), h(3.2, 1.08, 1.65), 40),        // la mano de Nico retrocede (FOV 30→40: a 0,27 m de su cara quedaba cortada)
  K(9.4, h(3.6, 1.15, 2.45), h(3.2, 1.08, 1.65), 40),        // la mano retrocede
  K(11.2, h(2.2, 1.2, 2.4), h(3.2, 1.08, 1.65), 38),         // "¿abuela, has dicho algo?"
  K(13.0, h(4.2, 1.25, 2.15), h(3.2, 1.13, 3.1), 36),        // "¿yo? no, hijo" (el recorrido ya no roza la cara de Nico)
  K(14.6, h(5.6, 1.5, 0.8), h(3.6, 1.2, 3.4), 48),           // entra el padre
  K(16.6, h(5.4, 1.45, 1.0), h(4.4, 1.35, 2.5), 38),         // piensa en las llaves
  K(18.35, h(5.3, 1.45, 1.08), h(4.42, 1.33, 2.5), 37),      // [MEJORAS capa 5] hold con leve empuje: el travelling 16,6→18,4 pasaba rozando el hombro y el brazo del Padre (17,5–18,1 s: el plano era su camisa)
];
const HOUSE_CAM_A3: CKey[] = [   // [MEJORAS capa 5] inserto de las llaves en el cinturón (corte seco 18,4 → 19,0)
  K(18.4, h(3.9, 1.0, 1.85), h(4.5, 0.85, 2.55), 34),       // [MEJORAS capa 5] FOV 22→34: el inserto era solo camisa; ahora cinturón, mano y llaves       // ¡las llaves en el cinturón! (por delante del padre: antes lo atravesaba y luego la cabeza de la abuela)
  K(19.0, h(3.86, 0.99, 1.87), h(4.5, 0.85, 2.55), 32),
];
const HOUSE_CAM_A4: CKey[] = [   // [MEJORAS capa 5] corte seco a 19,0 ("Las tienes ahí"): el barrido 18,4→19,6 cruzaba el torso y la cara del Padre
  K(19.0, h(2.2, 1.35, 2.6), h(3.5, 1.1, 1.9), 42),          // "las tienes ahí" (más alta: no roza la botella de zumo)
  K(19.6, h(2.2, 1.35, 2.6), h(3.5, 1.1, 1.9), 42),          // "las tienes ahí" (más alta: no roza la botella de zumo)
];
// capa 5 (provisional, la capa 7 rehace la cámara): CORTE SECO a 20,4 s. Con el Padre en su marca nueva y Nico bien sentado no hay hueco
// para el travelling antiguo (claves 20,5 y 21,4) entre las dos cabezas: rozaba la nuca del Padre a 0,1–0,3 m o la cara de Nico.
const HOUSE_CAM_B: CKey[] = [
  K(20.4, h(5.35, 1.45, 0.85), h(4.5, 1.35, 2.45), 36),
  K(21.4, h(5.4, 1.45, 0.8), h(4.5, 1.35, 2.45), 36),         // "¿cómo sabías...?"
  K(22.6, h(3.2, 1.26, 2.58), h(3.2, 1.25, 1.6), 36),   // [MEJORAS capa 5] primer plano de Nico menos apretado: antes miraba a 1,12 m (barbilla) y los ojos quedaban cortados arriba (23–25 s); no retrocede más: detrás está la Abuela (z 2,61)
  K(23.3, h(3.2, 1.3, 2.56), h(3.2, 1.3, 1.6), 32),        // zoom rápido a Nico
  K(25.2, h(3.28, 1.3, 2.5), h(3.2, 1.3, 1.6), 34),
  K(25.85, h(4.0, 1.95, 2.9), h(3.2, 1.3, 4.6), 44),
  K(26.6, h(3.0, 1.6, 4.3), h(3.0, 1.1, 6.8), 46),           // atraviesa la puerta al salón
  K(27.8, h(4.7, 1.1, 7.3), h(3.0, 0.95, 7.1), 42),          // Nico y la hermana (de perfil)
  K(30.2, h(4.3, 1.05, 7.35), h(3.0, 0.97, 6.9), 32),           // "siete"
  K(32.2, h(4.0, 1.2, 8.2), h(3.0, 0.95, 6.8), 36),         // por encima del hombro de Nico (antes cruzaba su cabeza de lado a lado)
  K(34.4, h(3.9, 1.0, 7.9), h(3.0, 0.95, 6.65), 32),         // sospecha
  K(35.4, h(3.8, 1.0, 7.0), h(3.0, 0.97, 6.65), 28),
  K(36.0, h(3.05, 0.98, 7.04), h(3.0, 0.97, 6.65), 22),      // entramos en su mente (entre los dos; antes dentro de la cabeza de Nico)
];
const DINO_CAM: CKey[] = [
  K(37.3, d(-9.5, 4.6, 16), d(-6, 2, 4), 30),                  // por encima de la piruleta (antes la tapaba)
  K(38.6, d(-2, 2.2, 12), d(-3, 1.8, 6), 42),
  K(40.0, d(2, 1.6, 9.5), d(1, 1.9, 6), 46),
  K(41.4, d(6, 1.8, 13), d(5, 1.8, 6), 40),
  K(42.3, d(8, 1.6, 12), d(7, 1.9, 6), 34),
];
const HOUSE2_CAM: CKey[] = [
  K(42.3, h(1.7, 1.1, 7.5), h(3.0, 1.0, 7.5), 32),           // de vuelta: Nico alucinando (perfil)
  K(43.6, h(1.6, 1.15, 7.3), h(3.0, 0.95, 7.1), 40),         // "pero... ¿qué te pasa a ti?"
  K(44.8, h(2.15, 1.0, 7.0), h(3.0, 0.95, 6.65), 28),        // "nada" con sonrisa malvada (desde la izquierda: antes atravesaba a Nico)
  K(46.0, h(2.0, 1.3, 9.6), h(5.1, 1.05, 8.6), 42),          // Nico mira al abuelo
  K(47.4, h(4.1, 1.1, 8.6), h(5.2, 1.13, 8.6), 22),          // dentro de la mente del abuelo
];
const ARENA_CAM: CKey[] = [
  K(47.5, a(0, 14, 16), a(0, 2, 0), 40),
  K(49.0, a(-4, 4, 9), a(0, 2.6, 0), 44),
  K(51.0, a(2.2, 2.7, 4.2), a(0, 2.3, 0), 36),               // entra al ring por encima de la cuerda alta
  K(53.5, a(2.3, 2.5, 1.9), a(0, 2.4, 0), 30),               // antes terminaba dentro del poste de la esquina
];
const HOUSE3_CAM: CKey[] = [
  K(53.5, h(4.05, 1.12, 8.55), h(5.2, 1.1, 8.6), 26),          // el abuelo pasa la página, tan tranquilo
  K(55.4, h(3.6, 1.35, 9.6), h(5.1, 1.0, 8.5), 40),
  K(56.6, h(2.4, 1.4, 9.6), h(3.8, 1.3, 7.7), 40),          // "creo que ya he visto suficiente"
  K(58.6, h(2.4, 1.5, 9.8), h(4.2, 1.2, 6.3), 44),           // le sigue mientras rodea el sofá
  K(61.0, h(2.6, 1.6, 9.9), h(2.9, 1.2, 4.6), 46),
];
const BLOCKS = [{ t0: 0, t1: 7.6, tr: new Track(HOUSE_CAM) }, { t0: 7.6, t1: 9.0, tr: new Track(HOUSE_CAM_A2), seco: true }, { t0: 9.0, t1: 18.4, tr: new Track(HOUSE_CAM_A2b), seco: true }, { t0: 18.4, t1: 19.0, tr: new Track(HOUSE_CAM_A3), seco: true }, { t0: 19.0, t1: 20.4, tr: new Track(HOUSE_CAM_A4), seco: true }, { t0: 20.4, t1: 37.3, tr: new Track(HOUSE_CAM_B), seco: true }, { t0: 37.3, t1: 42.3, tr: new Track(DINO_CAM) }, { t0: 42.3, t1: 47.5, tr: new Track(HOUSE2_CAM) },
  { t0: 47.5, t1: 53.5, tr: new Track(ARENA_CAM) }, { t0: 53.5, t1: 99, tr: new Track(HOUSE3_CAM) }];
export const camAt = (t: number, ref = t) => { const b = BLOCKS.find((b) => ref >= b.t0 && ref < b.t1) ?? BLOCKS[BLOCKS.length - 1]; return b.tr.at(Math.max(b.t0, Math.min(b.t1 - 1e-3, t))); };
export const CUTS = BLOCKS.map((b) => b.t0).slice(1);
/** cortes con destello (entrar/salir de una mente); los demás son secos */
export const FLASH_CUTS = BLOCKS.filter((b: any) => !b.seco).map((b) => b.t0).slice(1);
export const MOOD_AT = (t: number) => (t >= 37.3 && t < 42.3) || (t >= 47.5 && t < 53.5) ? "imag" : "interior";

// ------------------------------------------------------------------------------------------ reparto
export type Role = { id: string; who: Name; t0: number; t1: number; clipY?: number; pose: (t: number) => Pose;
  /** pies pegados al suelo de pos.y (true o función del tiempo); no se aplica en saltos (lift > 0.2) */ snap?: boolean | ((t: number) => boolean | number) };
export const ROLES: Role[] = [];
const role = (r: Role) => { ROLES.push(r); return r; };

// =====================================================================================================================
// ESCENA 1 — COCINA (0 – 25,8 s). Capa 5 People: actuación con las recetas de referencia/RECETAS.md (act.ts).
// Cada uno a su manera:  NICO nervioso y rápido (gestos de 5–12 f, mirada que salta, temblor, cambios de cara instantáneos)
//                        ABUELA pausada y dulce con sospecha (curvas lentas sin rebote, parpadeo lento, mirada de reojo)
//                        PADRE torpe y con prisa (andar cómico 1 paso / 12 f, tropiezo en el paso, frenazo con overshoot,
//                        palmadas frenéticas, doble toma al ver las llaves).
// Contactos resueltos con la geometría real (sonda IK, cocina/05_people/NOTAS.md): la mano de Nico llega a la magdalena,
// la del Padre a las llaves del cinturón (y las coge: keysHeld).
// =====================================================================================================================
// capa 5: medido con la silla horneada (asiento a 0,502 m): antes las caderas quedaban 7–10 cm DENTRO del asiento. Con cadera a ~0,40 m de pie,
// sentados en una silla de 0,50 m los pies cuelgan (proporciones cartoon): es correcto y se deja así.
const NICO_SEAT = h(3.2, -0.10, 1.6), ABU_SEAT = h(3.2, -0.08, 3.2);
// sentados: rodillas juntas y espinillas algo adelantadas (con 6° de apertura y 90° los pies entraban en las patas delanteras de la silla)
const SIT = { legL: [-88, 2], legR: [-88, -2], kneeL: 78, kneeR: 78 } as Partial<Pose>;
// alcance de la mano derecha de Nico hasta la magdalena (IK sobre la pose real con la silla horneada: contacto con el lado cercano del copete)
const REACH = { lean: 26.5, twist: 24.5, lift: 0, armR: [-104.4, 5.6] as V2, foreR: [-15.6, 0] as V2, handR: 15.6 };
type V2 = [number, number];
const lerp2 = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
export const NICO_JUMP = 25.45;   // salta de la silla y corre al salón (rol nico_s)

role({ id: "nico_k", who: "Hermano", t0: 0, t1: NICO_JUMP + 0.12, pose: (t) => {
  // ---- cara (sustituciones): golosa → congelada (pop al leer la mente de la abuela) → sonrisa nerviosa → pánico → …
  const { face, close } = faceAt(t, [
    [0, { eyes: 1.05, brow: 0.006, browTilt: -4, mouth: 0, look: [0, -0.7] }],
    [0.55, { mouth: 0.6 }, "pop"], [0.7, { mouth: 0 }, "pop"],                                  // se relame
    [2.48, { eyes: 1.48, brow: 0.016, browTilt: -8, mouth: 0.55, look: [0.1, 0.5] }, "pop"],    // ¡! la lee
    [4.95, { eyes: 1.3, brow: 0.01, browTilt: -10, mouth: 0 }, "blink"],                       // sonrisa forzada
    [7.15, { eyes: 1.55, brow: 0.018, browTilt: -14, mouth: 0.55 }, "pop"],                    // "Atrévete."
    [9.0, { eyes: 1.2, brow: 0.008, browTilt: -6, mouth: 0 }, "blink"],
    [12.2, { eyes: 0.6, brow: 0, browTilt: 8, mouth: 0 }, "blink"],                            // sospecha: ¿ha sido ella?
    [14.3, { eyes: 1.1, brow: 0.004, browTilt: 0 }, "blink"],
    [16.25, { eyes: 1.4, brow: 0.014, browTilt: -4 }, "pop"],                                  // oye a papá pensar
    [18.6, { eyes: 1.0, brow: 0.004, browTilt: 4, mouth: 0 }, "blink"],                         // listillo
    [22.7, { eyes: 1.15, brow: 0.01, browTilt: -12 }, "pop"],                                   // ¿?
    [23.22, { eyes: 1.55, brow: 0.018, browTilt: -6, mouth: 1 }, "pop"],                        // ¡¿puedo leer la mente?!
    [24.5, { eyes: 1.0, brow: 0.012, browTilt: 14, mouth: 0 }, "blink"],                        // sonrisa traviesa: ya trama algo
  ]);
  const look = lookAt(t, [[0, [0, -0.7]], [1.0, [0, -0.8]], [2.5, [0.1, 0.5]], [3.05, [0, -0.7]], [3.5, [0.1, 0.5]], [4.1, [0, -0.7]], [4.4, [0.1, 0.5]],
    [8.85, [-0.2, -0.6]], [9.45, [-0.9, 0]], [9.7, [0.9, 0]], [10.0, [0, 0.3]], [12.25, [0.4, 0.4]], [14.4, [0.7, 0.6]], [15.5, [0.8, 0.1]],
    [16.3, [0.9, -0.3]], [17.2, [0.9, 0.2]], [17.9, [0.9, -0.4]], [18.8, [0.9, -0.2]], [20.6, [0.8, 0.2]], [22.75, [0, 0.8]], [23.25, [0, 0]], [24.5, [0.3, 0.2]]]);
  const bl = blinks(t, 3, 1.4, 2.6, [[12.9], [20.1]]);
  // ---- base sentado + respiración rápida (nervioso): periodo 0,8 s
  let p: Partial<Pose> = { pos: NICO_SEAT, yaw: 0, hide: ["M_extra"] };
  p = mix(p, SIT); p = mix(p, idle(t, 3, 0.8, 1.6, 2.5));
  p = mix(p, { armL: [-42, 6], foreL: [-62, 0], armR: [-42, -6], foreR: [-62, 0] });
  // tamborileo de dedos (mano izquierda) mientras espera
  const drum = win(t, 12.3, 14.2, 0.1, 0.1) + win(t, 20.6, 22.6, 0.1, 0.1); p = mix(p, { handL: Math.max(0, Math.sin(t * 40)) * 25 * drum });
  // ---- 1) mira la magdalena (0–0,9) · anticipación (0,9–1,1) · alarga la mano (1,1–1,62, overshoot) · se acerca despacito (→2,4)
  const ant = kf(t, [[0.88, 0], [1.08, 1, "out"], [1.18, 0, "io"]]);
  const reach = kf(t, [[1.1, 0], [1.62, 1, "gesto"], [2.42, 1.0], [2.5, 0.9, "snap"], [8.95, 0.9], [9.0, 0.95, "lin"], [9.42, 0, "out"]]);
  // tras el respingo la mano se queda flotando a 3 cm de la magdalena, temblando, hasta que la retira
  const freeze = t > 2.48 && t < 9.0 ? 1 : 0;
  p = mix(p, { lean: 6 * ant - 3 * ant, armR: [12 * ant, 0], head: [8 * (1 - freeze) * kf(t, [[0, 1], [1.2, 1], [1.6, 0.3]]), 0, 0] });
  p = { ...p, lean: (p.lean ?? 0) * (1 - reach) + REACH.lean * reach, twist: (p.twist ?? 0) * (1 - reach) + REACH.twist * reach, lift: REACH.lift * reach,
    armR: lerp2(p.armR as V2, REACH.armR, reach), foreR: lerp2(p.foreR as V2, REACH.foreR, reach), handR: REACH.handR * reach };
  if (freeze) p = mix(p, { armR: [-9 + shake(t, 1.3 + 1.2 * win(t, 7.1, 8.8, 0.05, 0.2), 15, 1), shake(t, 0.8, 11, 4)], head: [-3, 0, shake(t, 0.8, 9, 2)], squash: t < 2.62 ? 1 + 0.07 * (1 - (t - 2.48) / 0.14) : 1 });
  // trago saliva (6,2 s) y temblor fuerte con "Atrévete"
  p = mix(p, { squash: 1 + kf(t, [[6.15, 0], [6.25, -0.03, "out"], [6.42, 0.02, "io"], [6.55, 0, "io"]]), head: [kf(t, [[6.15, 0], [6.3, 5, "out"], [6.55, 0]]), 0, 0] });
  // ---- 2) retira la mano (9,0–9,42) hasta el pecho con rebote hacia atrás y mira a los lados (snap 5 f + hold 12 f)
  const back = kf(t, [[9.0, 0], [9.42, 1, "out"], [9.55, 0.85, "io"], [10.6, 0.85], [10.9, 0, "io"]]);
  p = mix(p, { lean: -2 * back, armR: [-28 * back, -14 * back], foreR: [-48 * back, 0], armL: [-16 * back, 10 * back], foreL: [-40 * back, 0] });
  p = mix(p, { head: [0, kf(t, [[9.42, 0], [9.5, -32, "out"], [9.72, -32], [9.8, 30, "out"], [10.02, 30], [10.12, 0, "out"]]), 0] });
  // ---- 3) "¿Abuela… has dicho algo?" (10,3–12,1): mano abierta hacia ella, cabeza ladeada
  const ask = kf(t, [[10.25, 0], [10.45, 1, "gesto"], [11.9, 1], [12.2, 0, "io"]]);
  p = mix(p, { armL: [-30 * ask, -8 * ask], foreL: [-25 * ask, 0], handL: -20 * ask, head: [0, 0, 9 * ask], mouth: talk5(t, 10.3, 12.0, 1) });
  // ---- 4) sospecha (12,2–13,8): se inclina hacia ella entornando los ojos
  p = mix(p, { lean: 6 * win(t, 12.25, 13.9, 0.35, 0.3), head: [0, 0, -6 * win(t, 12.25, 13.9, 0.35, 0.3)] });
  // ---- 5) el padre entra: lo sigue con la cabeza (a su izquierda = +Y); oye su pensamiento (16,25) y se inclina a mirarle el cinturón
  const turnP = kf(t, [[14.3, 0], [14.55, 0.5, "out"], [15.3, 0.9, "io"], [22.6, 0.9], [22.75, 0.3, "out"], [24.2, 0.3], [24.5, 0.6, "io"]]);
  p = mix(p, { head: [kf(t, [[16.2, 0], [16.4, 10, "out"], [18.5, 10], [18.7, 0, "io"]]), 42 * turnP, 0], lean: 5 * win(t, 16.3, 18.6, 0.2, 0.2) });
  // ---- 6) "Las tienes ahí" (19,0–20,3): anticipación 6 f, señala al cinturón con overshoot, sostiene ≥ 30 f, baja
  // anticipación: "¡ya sé!" — se echa atrás y baja la mano al regazo (18,3–18,55) y desde ahí señala con overshoot.
  // (la cámara provisional de 18,4–19,6 barre por delante de su cara: así queda ≥ 0,15 m; la capa 7 la rehace)
  const prep = kf(t, [[18.3, 0], [18.55, 1, "out"], [18.95, 1], [19.12, 0, "io"]]);
  p = mix(p, { armL: [52 * prep, 2 * prep], foreL: [42 * prep, 0], lean: -10 * prep, head: [-6 * prep, 0, 0] });
  const pt = kf(t, [[18.9, 0], [19.12, 1, "gesto"], [20.3, 1], [20.55, 0, "io"]]);
  p = mix(p, { armL: [-78 * pt, 58 * pt], foreL: [-8 * pt, 0], handL: 10 * pt, twist: 12 * pt, mouth: talk5(t, 19.0, 20.2, 2) });
  // encogimiento "es obvio" (20,7)
  const shrug = win(t, 20.65, 21.6, 0.12, 0.25, "out"); p = mix(p, { armL: [-10 * shrug, 30 * shrug], armR: [-10 * shrug, -30 * shrug], foreL: [-50 * shrug, 0], foreR: [-50 * shrug, 0], head: [0, 0, 8 * shrug] });
  // ---- 7) ¿? (22,7) → ¡¡!! (23,22): respingo (squash 6 f), manos a las mejillas con overshoot, luego índices a las sienes
  const shock = kf(t, [[23.2, 0], [23.38, 1, "snap"]]), temple = kf(t, [[24.25, 0], [24.5, 1, "gesto"]]);
  p = mix(p, { squash: 1 + kf(t, [[23.2, 0], [23.25, 0.09, "out"], [23.36, -0.03, "io"], [23.48, 0, "io"]]), lift: 0.04 * win(t, 23.2, 23.5, 0.05, 0.2) });
  p = mix(p, { armL: [(-72 + 4 * temple) * shock, (42 - 4 * temple) * shock], armR: [(-72 + 4 * temple) * shock, (-42 + 4 * temple) * shock],
    foreL: [(-95 - 20 * temple) * shock, 0], foreR: [(-95 - 20 * temple) * shock, 0], handL: 30 * temple * shock, handR: 30 * temple * shock,
    head: [kf(t, [[22.7, 0], [22.85, -6, "out"], [23.2, -6], [23.3, 4, "out"]]), 0, kf(t, [[22.7, 0], [22.85, 10, "out"], [23.2, 10], [23.3, 0, "out"]])], mouth: talk5(t, 23.4, 25.2, 3) });
  // ---- 8) salida: anticipación agachándose (25,22–25,45) y salto fuera de la silla hacia su derecha (−X)
  const crouch = kf(t, [[25.2, 0], [25.45, 1, "out"]]);
  p = mix(p, { lean: 14 * crouch, squash: 1 - 0.07 * crouch, armL: [30 * crouch, 0], armR: [30 * crouch, 0] });
  if (t > NICO_JUMP) { const u = (t - NICO_JUMP) / 0.12; p = mix(p, { lift: 0.32 * Math.sin(u * Math.PI * 0.5), pos: [NICO_SEAT[0] - 0.4 * u, NICO_SEAT[1], NICO_SEAT[2]] as V3, legL: [60 * u, 0], legR: [60 * u, 0], kneeL: -60 * u, kneeR: -60 * u }); }
  return { ...p, eyes: (face.eyes ?? 1) * (1 - Math.max(bl, close)), brow: face.brow, browTilt: (face.browTilt ?? 0), mouth: Math.max(p.mouth ?? 0, face.mouth ?? 0), look: face.look && t < 0.9 ? face.look : look } as Pose;
} });

// --- ABUELA: dulce por fuera… vigila su magdalena. Pausada: curvas "io/sine" lentas, sin rebote; parpadeo lento a menudo.
role({ id: "abuela", who: "Abuela", t0: 0, t1: 27.0, pose: (t) => {
  const { face, close } = faceAt(t, [
    [0, { eyes: 0.55, brow: 0, browTilt: 0, mouth: 0 }],
    [1.32, { eyes: 0.36, brow: -0.006, browTilt: 16 }, "blink"],                 // sospecha (piensa la amenaza)
    [4.85, { eyes: 0.12, brow: 0.004, browTilt: -4 }, "blink"],                  // ^^ dulcísima
    [7.05, { eyes: 0.3, brow: -0.012, browTilt: 24 }, "blink"],                  // "Atrévete."
    [9.1, { eyes: 0.12, brow: 0.004, browTilt: -4 }, "blink"],                   // satisfecha
    [10.35, { eyes: 0.55, brow: 0.004, browTilt: 0 }, "blink"],                  // ¿quién, yo? (mira a otro lado)
    [12.15, { eyes: 0.12, brow: 0.006, browTilt: -6 }, "blink"],
    [15.62, { eyes: 0.34, brow: -0.008, browTilt: 18 }, "blink"],                // la sombra del padre sobre SU magdalena
    [17.3, { eyes: 0.55, brow: 0, browTilt: 4 }, "blink"],
    [23.85, { eyes: 0.3, brow: 0.004, browTilt: 12 }, "blink"],                  // sonrisita: lo sabe todo
  ]);
  const look = lookAt(t, [[0, [0, -0.3]], [1.15, [0.5, -0.5]], [1.7, [0, 0]], [10.4, [-0.9, 0.5]], [12.2, [0, 0]], [15.45, [-0.3, -0.8]], [15.9, [-0.9, 0.3]],
    [17.3, [0, 0]], [19.1, [-0.7, 0.1]], [20.4, [0, 0]], [21.5, [-0.7, 0.1]], [23.3, [0, 0]], [24.4, [0.3, 0.2]]]);
  const bl = blinks(t, 13, 2.4, 3.8, [[3.2, true], [8.0, true], [13.4, true], [20.9, true], [25.0, true]], 2);
  let p: Partial<Pose> = { pos: ABU_SEAT, yaw: 180, hide: ["M_extra"] };
  p = mix(p, SIT); p = mix(p, idle(t, 13, 3.0, 1.0, 1.5));
  p = mix(p, { armL: [-45, 10], foreL: [-55, 0], armR: [-45, -10], foreR: [-55, 0], head: [8, 0, 0] });
  // amenaza: se inclina muy despacio hacia la mesa mientras lo piensa (1,3–4,8) y otra vez con "Atrévete"
  p = mix(p, { lean: kf(t, [[1.3, 0], [4.6, 7, "sine"], [5.1, 0, "sine"], [7.0, 0], [7.9, 9, "sine"], [8.9, 9], [9.6, 0, "sine"]]),
    head: [kf(t, [[7.0, 0], [7.9, 10, "sine"], [8.9, 10], [9.6, 0, "sine"]]), kf(t, [[1.15, 0], [1.9, -8, "sine"], [4.7, -8], [5.2, 0, "sine"]]), 0] });
  // "¿Quieres otra magdalena, cariño?" (5,0–6,9): cabeza ladeada dulce, mano abierta que ofrece, lenta
  const sweet = win(t, 4.9, 7.05, 0.5, 0.4, "sine") + win(t, 12.1, 13.9, 0.45, 0.4, "sine");
  const offer = kf(t, [[5.05, 0], [5.75, 1, "sine"], [6.6, 1], [7.1, 0, "sine"]]);
  p = mix(p, { head: [-6 * sweet, 0, 11 * sweet], armR: [-30 * offer, 14 * offer], foreR: [-20 * offer, 0], handR: -25 * offer, mouth: talk5(t, 5.0, 6.9, 4) + talk5(t, 12.2, 13.6, 5) });
  // "¿Yo? No, hijo." mano al pecho (12,2–13,6)
  const me = kf(t, [[12.15, 0], [12.7, 1, "sine"], [13.4, 1], [13.95, 0, "sine"]]); p = mix(p, { armL: [-25 * me, -25 * me], foreL: [-70 * me, 0] });
  // inocente (10,35–12,1): mira hacia el techo, cabeza girada (silbando)
  p = mix(p, { head: [-8 * win(t, 10.35, 12.15, 0.5, 0.4, "sine"), 16 * win(t, 10.35, 12.15, 0.5, 0.4, "sine"), 0] });
  // la sombra del padre cae sobre la magdalena (15,4): los ojos bajan, la cabeza gira MUY despacio hacia él (a su derecha = −Y) y sostiene
  const glare = kf(t, [[15.65, 0], [16.4, 1, "sine"], [17.1, 1], [17.8, 0, "sine"]]); p = mix(p, { head: [0, -38 * glare, 4 * glare] });
  // escucha la conversación padre–nico girando la cabeza despacio
  p = mix(p, { head: [0, -20 * win(t, 19.1, 20.4, 0.5, 0.5, "sine") - 20 * win(t, 21.5, 23.3, 0.5, 0.5, "sine"), 0] });
  // sonrisita final: tamborilea despacio con un dedo (pista del final)
  const knows = win(t, 23.85, 27.0, 0.6, 0.3, "sine"); p = mix(p, { head: [-5 * knows, 0, 9 * knows], armR: [-14 * knows, -4 * knows], handR: Math.max(0, Math.sin(t * 9)) * 18 * knows });
  // [capa 7] "cheat" a cámara: en los PP de la amenaza (plano 04, 3,65–4,95) y de "Atrévete." (plano 06, 7,1–8,72) gira 22° hacia su
  // derecha (cámara al NE): se le ven los dos ojos. El cambio cae en los cortes (en 03 y 07 no se le ve la cara)
  if ((t >= 3.65 && t < 4.95) || (t >= 7.1 && t < 8.72)) p = mix(p, { head: [0, -22, 0] });
  return { ...p, eyes: (face.eyes ?? 0.55) * (1 - Math.max(bl, close)), brow: face.brow, browTilt: face.browTilt, mouth: Math.max(p.mouth ?? 0, face.mouth ?? 0), look } as Pose;
} });

// --- PADRE: torpe y con prisa. Ruta OFICIAL con codo (FICHA §4): espera tras el tabique oeste del salón (fuera de todo plano),
// (2,9, 5,8) → codo (4,75, 3,45) → marca (4,55, 2,45). Tropieza al cruzar el paso (13,9 s) y se pasa de frenada en la marca.
const X0 = HOUSE.x, Z0 = HOUSE.z;
const PADRE = new Path([[11.7, X0 + 0.55, Z0 + 5.7, 0], [13.05, X0 + 2.9, Z0 + 5.5, 0], [13.75, X0 + 3.45, Z0 + 5.12, 0], [14.15, X0 + 3.62, Z0 + 4.92, 0], [14.95, X0 + 4.75, Z0 + 3.45, 0],
  [15.4, X0 + 4.53, Z0 + 2.33, 0], [15.75, X0 + 4.55, Z0 + 2.45, 0], [27, X0 + 4.55, Z0 + 2.45, 0]] as any);
export const PADRE_MARK = h(4.55, 0, 2.45);
/** el padre coge las llaves del cinturón (20,05) y las enseña (20,3–22,7); después las lleva en la mano */
export const keysHeld = (t: number) => t > 20.05;
// manos del padre (IK con la geometría real): coger las llaves del cinturón / alzarlas delante de la cara
const GRAB = { armL: [30, -56] as V2, foreL: [-110, 0] as V2, handL: 40 }, SHOW = { armL: [-36, -31] as V2, foreL: [-44, 0] as V2, handL: 0 };
role({ id: "padre", who: "Padre", t0: 12.15, t1: 27.0,   /* [capa 7] entra en escena en el corte 12,15 (antes 10,9: aparecía en mitad del plano 08, en su borde) */ snap: true, pose: (t) => {
  const { face, close } = faceAt(t, [
    [0, { eyes: 1.05, brow: 0.006, browTilt: -6, mouth: 0 }],
    [13.88, { eyes: 1.5, brow: 0.016, browTilt: -10, mouth: 0.8 }, "pop"],      // ¡tropieza!
    [14.3, { eyes: 1.0, brow: 0.008, browTilt: 0, mouth: 0 }, "blink"],          // como si nada
    [16.0, { eyes: 1.15, brow: 0.012, browTilt: -16 }, "blink"],                  // agobio: ¿las llaves?
    [19.05, { eyes: 1.0, brow: 0.004, browTilt: -4 }, "pop"],
    [19.92, { eyes: 1.4, brow: 0.016, browTilt: -6, mouth: 0.6 }, "pop"],         // ¡están ahí!
    [20.3, { eyes: 1.25, brow: 0.012, browTilt: -12, mouth: 0 }, "blink"],         // ¿cómo lo sabías?
    [22.8, { eyes: 0.8, brow: 0.0, browTilt: 8 }, "blink"],                         // se rasca la cabeza
  ]);
  const bl = blinks(t, 4, 1.8, 3.0, [[18.6]]);
  const pos = PADRE.at(t);
  const rest = (u: number) => (u < 13 ? 214 : u < 15.8 ? 200 : -90 + 18 * win(u, 18.95, 22.6, 0.25, 0.4));   // en la marca mira a la mesa; se gira hacia Nico al hablar con él
  // orientación: la del recorrido hasta el frenazo; después (el pasito atrás del overshoot no le hace girar) la de reposo, con giro suave
  const yawWalk = (u: number) => { if (u < 15.22 && PADRE.speed(u) > 0.2) { const [dx, dz] = PADRE.dir(u); return (Math.atan2(dx, dz) * 180) / Math.PI; } return rest(u); };
  let p: Partial<Pose> = { pos, yaw: smoothYaw(yawWalk, t, 0.35) };
  // andar cómico con prisa: paso de 0,30 m (≈ 1 paso / 12 f a 1,5 m/s); brazos más abiertos y torpes
  p = mix(p, walk("Padre", PADRE, t, 0.3)); p = mix(p, idle(t, 4, 1.1, 1.2, 2));
  // tropiezo (13,85–14,35): se va hacia delante, brazos en molinillo, se recupera con un saltito y rebote atrás
  const trip = kf(t, [[13.82, 0], [13.95, 1, "out"], [14.12, 0.7, "io"], [14.32, -0.25, "io"], [14.5, 0, "io"]]);
  p = mix(p, { pitch: 16 * trip, lean: 10 * Math.max(0, trip), armL: [-120 * Math.max(0, trip) + 40 * Math.sin(t * 30) * Math.max(0, trip), 50 * Math.max(0, trip)],
    armR: [-110 * Math.max(0, trip) - 40 * Math.sin(t * 30) * Math.max(0, trip), -50 * Math.max(0, trip)] });
  // frenazo en la marca (15,4): se inclina hacia atrás y vuelve (overshoot)
  p = mix(p, { lean: kf(t, [[15.25, 0], [15.42, -9, "out"], [15.62, 3, "io"], [15.8, 0, "io"]]) });
  // "¡Buenos días, familia!" (14,4–15,9): saluda con la mano derecha arriba (overshoot) y la agita cada 8 f
  const wave = kf(t, [[14.45, 0], [14.62, 1, "gesto"], [15.75, 1], [16.0, 0, "io"]]);
  p = mix(p, { armR: [-25 * wave, -140 * wave], foreR: [(-25 + 18 * Math.sin(t * 24)) * wave, 0], mouth: talk5(t, 14.4, 15.8, 6) });
  // ¿dónde están las llaves? (16,0–18,8): palmadas alternas en bolsillos (5 f), cabeza que busca a saltos, se agacha a mirar al suelo
  const pat = win(t, 16.0, 19.17, 0.12, 0.12) * (t < 19.2 ? 1 : 0);   // QA capa 5: suelta los brazos al hablar Nico (antes 19,0: el hold se cortaba en 26 f)
  const ph = Math.sin(Math.min(t, 18.45) * 2 * Math.PI * 3);   // 3 palmadas/s por mano · QA capa 5: se congela a mitad de palmada 18,45–19,05 (hold 36 f, RECETAS §4)
  p = mix(p, { armL: [(8 + 14 * ph) * pat, (22 + 8 * ph) * pat], foreL: [(-55 - 25 * Math.max(0, ph)) * pat, 0], armR: [(8 - 14 * ph) * pat, (-22 - 8 * ph) * pat], foreR: [(-55 - 25 * Math.max(0, -ph)) * pat, 0] });
  p = mix(p, { head: [12 * pat + 20 * win(t, 17.3, 17.95, 0.1, 0.12), kf(t, [[16.05, 0], [16.13, -35, "out"], [16.5, -35], [16.58, 30, "out"], [16.95, 30], [17.03, 0, "out"]]) * pat, 0],
    lean: 26 * win(t, 17.3, 17.95, 0.1, 0.12), browTilt: 0 });
  // [QA capa 7] "cheat" a cámara en el plano 12 (17,25–19,0, cámara al sur): gira la cabeza 34° hacia su izquierda (sur) y la ladea;
  // así se le ve la cara al palparse y en el hold congelado (antes solo la silueta). El cambio cae en los cortes 17,25 y 19,0.
  if (t >= 17.25 && t < 19.0) p = mix(p, { head: [-6, 34, 6] });
  // se queda congelado a mitad de palmada cuando Nico habla (19,05), gira la cabeza a Nico, mira el cinturón, doble toma
  const toN = kf(t, [[19.05, 0], [19.3, 1, "out"], [19.45, 1], [19.5, 0.2, "out"], [19.72, 0.2], [19.78, 0.9, "out"], [19.86, 0.9], [19.92, 0.2, "out"], [20.3, 0.2], [20.5, 0.8, "io"]]);
  const down = kf(t, [[19.42, 0], [19.5, 1, "out"], [19.72, 1], [19.78, 0, "out"], [19.86, 0], [19.92, 1, "out"], [20.15, 1], [20.4, 0, "io"]]);
  p = mix(p, { head: [36 * down, 30 * toN, 6 * toN] });
  // coge las llaves (20,0–20,1) y las alza delante de la cara (20,3–22,7) con overshoot; luego las baja
  const grab = kf(t, [[19.88, 0], [20.05, 1, "out"]]), show = kf(t, [[20.12, 0], [20.38, 1, "gesto"], [22.6, 1], [22.85, 0.25, "io"]]);
  if (t > 19.88) { const g = grab * (1 - show); p = { ...p, armL: lerp2(lerp2(p.armL as V2, GRAB.armL, g), SHOW.armL, show), foreL: lerp2(lerp2(p.foreL as V2, GRAB.foreL, g), SHOW.foreL, show), handL: GRAB.handL * g }; }
  const ask = win(t, 20.3, 22.7, 0.2, 0.3); p = mix(p, { mouth: talk5(t, 20.3, 22.5, 7), head: [-6 * ask, 0, 10 * ask], armR: [-35 * ask, 25 * ask], foreR: [-40 * ask, 0], handR: -20 * ask });
  // se rasca la cabeza (23,0–24,6), mirando a Nico
  const scr = kf(t, [[22.9, 0], [23.2, 1, "gesto"], [24.4, 1], [24.8, 0, "io"]]);
  p = mix(p, { armR: [-150 * scr, -30 * scr], foreR: [(-95 + 10 * Math.sin(t * 22)) * scr, 0], head: [0, 0, -10 * scr] });
  return { ...p, eyes: (face.eyes ?? 1) * (1 - Math.max(bl, close)), brow: (face.brow ?? 0) + (p.brow ?? 0), browTilt: face.browTilt, mouth: Math.max(p.mouth ?? 0, face.mouth ?? 0),
    look: lookAt(t, [[11, [0, 0]], [16.1, [-0.8, -0.3]], [16.5, [0.8, -0.3]], [17.3, [0, -0.9]], [18.0, [0, 0]], [19.3, [0.7, 0]], [19.5, [0, -0.9]], [19.75, [0.7, 0]], [19.9, [0, -0.9]], [20.3, [0.4, 0.5]], [22.9, [0.6, 0]]]) } as Pose;
} });
export const keysOn = (t: number) => t >= 12.15 && t < 27;   // [capa 7] con el Padre (corte 12,15)

// --- HERMANA en el sofá con su osito (escena 2)
const HERM_SEAT = h(3.0, 0.149, 6.705);   // capa 5: asiento medido en el salón horneado (salon/ MEJORAS); antes (3,0, 0,21, 6,62)   // +18 cm: antes estaba sentada DENTRO del cojín (13-20 cm por debajo de su superficie)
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
  // [capa 7] "cheat" a cámara (al este) en sus PP: 21 (29,9–31,1), 23 (32,0–32,9) y 25 (34,8–37,3): se le ven los dos ojos; el cambio cae en los cortes
  if ((t >= 29.9 && t < 31.1) || (t >= 32.0 && t < 32.9) || (t >= 34.8 && t < 37.3)) p = mix(p, { head: [0, 30, 0] });
  // [MEJORAS capa 7] también en los planos a dos de perfil 20 (27,8–29,9) y 24 (32,9–34,8), cámara al este: 25° hacia cámara (antes la cara apenas se leía)
  if ((t >= 27.8 && t < 29.9) || (t >= 32.9 && t < 34.8)) p = mix(p, { head: [0, 25, 0] });
  return p as Pose;
} });
// --- NICO en el salón: se arrodilla ante la hermana; luego mira al abuelo; se va
// rodea el sofá corriendo por el lado libre (antes lo atravesaba, y a la Hermana), se arrodilla delante de ella, luego se aparta
// junto a la mesa baja (antes se subía encima) y se va rodeando otra vez el sofá
// sale de la silla por su derecha (−X), rodea la mesa por el pasillo oeste (x≈1,95, entre encimera y silla extra), cruza el paso y rodea el sofá
const NICO2 = new Path([[NICO_JUMP + 0.12, X0 + 2.8, Z0 + 1.58, 0], [25.85, X0 + 2.1, Z0 + 1.45, 0], [26.15, X0 + 1.6, Z0 + 3.6, 0], [26.4, X0 + 2.8, Z0 + 5.4, 0], [26.62, X0 + 4.7, Z0 + 5.42, 0], [26.95, X0 + 4.85, Z0 + 7.4, 0], [27.3, X0 + 3.0, Z0 + 7.57, 0], [45.5, X0 + 3.0, Z0 + 7.57, 0],   /* capa 5: hueco sofá–mesa baja del salón horneado = 1,0 m: de rodillas en z 7,57 con la pierna de delante menos adelantada */ [46.3, X0 + 3.8, Z0 + 7.7, 0],
  [57.2, X0 + 3.8, Z0 + 7.7, 0], [57.8, X0 + 4.72, Z0 + 7.35, 0], [58.4, X0 + 4.92, Z0 + 6.6, 0], [59.4, X0 + 4.6, Z0 + 5.4, 0], [61, X0 + 3.2, Z0 + 4.3, 0]] as any);
export const nicoSalon = (t: number) => NICO2.at(t);
role({ id: "nico_s", who: "Hermano", t0: NICO_JUMP + 0.12, t1: 61, snap: true, pose: (t) => {
  const pos = NICO2.at(t);
  let p: Partial<Pose> = { pos, yaw: pathYaw(NICO2, t, (u) => (u < 26.0 ? -60 : u < 45.6 ? 180 : 58), 0.35), hide: ["M_extra"], eyes: blink(t, 3) };
  p = mix(p, t < 37.3 ? walk("Hermano", NICO2, t, 0.6) : walkComic("Hermano", NICO2, t)); p = mix(p, breathe(t, 3));   // [mundos] andar cómico desde 37,3
  const kneel = R(t, 27.38, 27.72) * (1 - R(t, 45.2, 45.6));   // capa 5: se arrodilla cuando ya ha girado hacia ella
  p = mix(p, { lift: -0.33 * kneel, legL: [-80 * kneel, 8], kneeL: 80 * kneel, legR: [0, -8], kneeR: 90 * kneel, footR: 75 * kneel });   // rodilla dcha. y pie izq. apoyados (antes el pie atravesaba el suelo 12 cm)
  const say = (a: number, b: number) => talk(t, a, b);
  p = mix(p, { mouth: say(27.8, 29.7) + say(31.1, 31.9) + say(33.9, 34.7) + say(42.4, 44.1) + say(56.35, 58.05) });
  const dem = W(t, 27.8, 29.8); p = mix(p, { armR: [-70 * dem, -10], foreR: [-30 * dem, 0], head: [0, 0, 8 * dem] });           // "piensa en un número"
  const guess = W(t, 31.0, 32.0) + W(t, 33.8, 34.8); p = mix(p, { armL: [-80 * guess, 20], foreL: [-30 * guess, 0], eyes: guess > 0.5 ? 0.15 : undefined });  // lo adivina, chulito
  if (t > 30.0 && t < 31.0 || t > 32.9 && t < 33.9) p = mix(p, { head: [10, 0, -10], eyes: 0.6 });
  // [MEJORAS capa 7] cheat a cámara (este) en los planos a dos 20 (27,8–29,9) y 24 (32,9–34,8): mira a −z, así que −25° gira la cara hacia +x; cambia en los cortes
  if ((t >= 27.8 && t < 29.9) || (t >= 32.9 && t < 34.8)) p = mix(p, { head: [0, -25, 0] });
  if (t > 42.3 && t < 44.2) p = mix(p, { eyes: 1.35, browTilt: -14, brow: 0.012, armL: [-60, 40], armR: [-60, -40], foreL: [-60, 0], foreR: [-60, 0], lean: -10 });
  if (t > 45.8 && t < 47.5) p = mix(p, { head: [0, 15, 0], eyes: 0.6, brow: 0.008 });
  if (t > 53.5 && t < 56.2) p = mix(p, { eyes: 1.3, browTilt: -10, head: [0, 10, 0] });
  if (t > 56.2) p = mix(p, { eyes: 0.4, armR: [-20, -40], foreR: [-120, 0], head: [-10, -20, 0] });           // "ya he visto suficiente"
  return p as Pose;
} });
// --- ABUELO en su sillón con el periódico
const ABUELO_SEAT = h(5.13, -0.12, 8.6);   // [mundos] +5 cm: el auditor le veía la cadera 9 cm dentro del cojín (umbral 5)
//   // capa 5: butaca del salón horneado 12 cm más adelante (antes x 5,25)   // +3 cm: no se hunde en el cojín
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
role({ id: "abuelo_arena", who: "Abuelo", t0: 47.5, t1: 53.5, snap: true, pose: (t) => {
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
export type Line = { t0: number; t1: number; who: string; at: V3 | ((t: number) => V3); text: string; think?: boolean };
export const lineAt = (l: Line, t: number): V3 => (typeof l.at === "function" ? l.at(t) : l.at);
const NICO_K = h(3.2, 1.52, 1.6), ABU = h(3.2, 1.55, 3.2), PAD = h(4.55, 2.05, 2.45), HERM = h(3.0, 1.35, 6.705), NICO_S = h(3.0, 1.45, 7.57), NICO_S2 = (t: number): V3 => { const q = NICO2.at(t); return [q[0], 1.75, q[2]]; }, ABUELO = h(5.13, 1.6, 8.6);
const PAD_WALK = (t: number): V3 => { const q = PADRE.at(t); return [q[0], 2.05, q[2]]; };   // el bocadillo le sigue mientras entra
export const LINES: Line[] = [
  { t0: 1.3, t1: 4.8, who: "ABUELA", at: ABU, think: true, text: "Como alguien vuelva a tocar mi última magdalena, aquí va a haber una desgracia." },
  { t0: 5.0, t1: 7.0, who: "ABUELA", at: ABU, text: "¿Quieres otra magdalena, cariño?" },
  { t0: 7.1, t1: 8.7, who: "ABUELA", at: ABU, think: true, text: "Atrévete." },
  { t0: 10.3, t1: 12.1, who: "NICO", at: NICO_K, text: "¿Abuela… has dicho algo?" },
  { t0: 12.2, t1: 13.8, who: "ABUELA", at: ABU, text: "¿Yo? No, hijo." },
  { t0: 14.4, t1: 15.9, who: "PADRE", at: PAD_WALK, text: "¡Buenos días, familia!" },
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
  { t0: 56.35, t1: 58.15, who: "NICO", at: NICO_S2, text: "Creo que ya he visto suficiente." },   // [mundos] empieza dentro del plano 40 (corte 56,3) y se va antes de que Nico salga de cuadro
];
export const TITLE = { t0: 25.4, t1: 27.8, lines: ["¿Y SI PUDIERAS", "LEER LA MENTE?"] };
/** quién está pensando ahora (para el brillo violeta en su cabeza) */
export const thinkers = (t: number) => LINES.filter((l) => l.think && t > l.t0 - 0.2 && t < l.t1 + 0.1).map((l) => ({ who: l.who, k: W(t, l.t0 - 0.2, l.t1 + 0.1, 0.3, 0.3), t0: l.t0, t1: l.t1 }));
export const ROLE_OF: Record<string, (t: number) => string> = { ABUELA: () => "abuela", PADRE: () => "padre", HERMANA: () => "hermana", ABUELO: (t) => (t > 47.5 && t < 53.5 ? "abuelo_arena" : "abuelo"), NICO: (t) => (t < NICO_JUMP + 0.12 ? "nico_k" : "nico_s") };

// ------------------------------------------------------------------------------------------ efectos
export type Fx = { k: string; pos: V3; size: number; rot?: number; alpha?: number; add?: boolean; tint?: string };
// capa 6 AIR — momentos de "leer la mente" (RECETAS §5/§7): pop-in 0,3 → 1,0 (f4) → 1,10 (f7) → 1,0 (f10); brillo pulsante 12 f;
// salida = pop inverso en 10 f. Halo/anillos/motas DETRÁS de la cabeza (empujados lejos de la cámara: la cabeza los tapa, nunca la cara);
// un hilo de motas lavanda viaja en arco por ENCIMA de las cabezas del que piensa a Nico, y al llegar Nico "recibe" (anillo pequeño).
const POPK: [number, number][] = [[0, 0.3], [4, 1], [7, 1.1], [10, 1]];
const popInK = (f: number) => { if (f <= 0) return POPK[0][1]; for (let i = 1; i < POPK.length; i++) if (f <= POPK[i][0]) { const u = (f - POPK[i - 1][0]) / (POPK[i][0] - POPK[i - 1][0]); return POPK[i - 1][1] + (POPK[i][1] - POPK[i - 1][1]) * u; } return 1; };
const popOutK = (fo: number) => (fo >= 10 ? 1 : fo >= 7 ? 1 + 0.1 * (10 - fo) / 3 : 0.3 + 0.8 * Math.max(0, fo) / 7);   // 1 → 1,1 → 0,3
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const awayFrom = (c: V3, cam: V3 | undefined, d: number): V3 => { if (!cam) return c; const v = sub(c, cam), l = Math.hypot(...v) || 1; return [c[0] + (v[0] / l) * d, c[1] + (v[1] / l) * d, c[2] + (v[2] / l) * d]; };
const smq = (x: number) => x * x * (3 - 2 * x);
export function fxAt(t: number, at: (id: string, node: string, off?: V3) => V3 | null, cam?: V3): Fx[] {
  const out: Fx[] = [];
  for (const th of thinkers(t)) {
    const id = ROLE_OF[th.who](t); const c0 = at(id, "cabeza", [0, 0.12, 0]); if (!c0) continue;
    const te = th.t0 - 0.2, f = (t - te) * 60, fo = (th.t1 + 0.1 - t) * 60;
    const sc = popInK(f) * popOutK(fo), al = Math.min(1, f / 4) * Math.min(1, Math.max(0, fo) / 10);
    const pulse = f < 12 ? Math.sin((Math.PI * f) / 12) : 0, breathe = 1 + 0.06 * Math.sin((t - te) * Math.PI * 2 / 1.6);
    const c = awayFrom(c0, cam, 0.14), cb = awayFrom(c0, cam, 0.22);
    out.push({ k: "glow", pos: c, size: 0.95 * sc * breathe, alpha: (0.62 + 0.45 * pulse) * al, add: true });
    for (let i = 0; i < 2; i++) { const u = ((t - te) * 0.8 + i * 0.5) % 1; if (f < 4 + i * 20) continue; out.push({ k: "ring", pos: cb, size: (0.45 + u * 0.7) * sc, alpha: (1 - u) * 0.75 * al, add: true }); }
    for (let i = 0; i < 7; i++) { const ph = ((t - te) * 0.6 + i / 7) % 1, ang = i * 2.4 + (t - te) * 1.3; out.push({ k: "mote", pos: [cb[0] + Math.cos(ang) * 0.3, cb[1] - 0.2 + ph * 0.6, cb[2] + Math.sin(ang) * 0.3], size: 0.055 * sc, alpha: Math.sin(ph * Math.PI) * al, add: true }); }
    // hilo de pensamiento hacia Nico (él lo "oye")
    if (th.who === "NICO") continue;
    const nid = ROLE_OF.NICO(t), n = at(nid, "cabeza", [0, 0.1, 0]); if (!n) continue;
    const mid: V3 = [(c0[0] + n[0]) / 2, Math.max(c0[1], n[1]) + 0.42, (c0[2] + n[2]) / 2], TRIP = 0.95, N = 12, e0 = te + 0.15;
    for (let i = 0; i < N; i++) {
      const u = (t - e0) / TRIP - i / N; if (u < 0) continue;
      const born = e0 + (Math.floor(u) + i / N) * TRIP; if (born > th.t1 - TRIP * 0.5) continue;   // no se emiten en la salida
      const ph = u % 1, s = smq(ph), a1 = 1 - s;
      const p: V3 = [a1 * a1 * c0[0] + 2 * a1 * s * mid[0] + s * s * n[0], a1 * a1 * c0[1] + 2 * a1 * s * mid[1] + s * s * n[1], a1 * a1 * c0[2] + 2 * a1 * s * mid[2] + s * s * n[2]];
      const q = awayFrom(p, cam, 0.12 * Math.min(1, Math.min(ph, 1 - ph) * 6 + 0.2));
      out.push({ k: i % 3 ? "mote" : "spark", pos: q, size: (i % 3 ? 0.05 : 0.07) * (1 - 0.45 * ph) * Math.min(1, sc), alpha: Math.sin(Math.PI * Math.min(1, ph * 1.15)) * 0.9 * al, add: true, rot: (t - born) * 4 + i, tint: i % 3 ? undefined : "#dcc6ff" });
    }
    // recepción: el primer "paquete" llega a Nico → anillo pequeño con pop (10 f) que se abre y apaga en 30 f
    const fr = (t - (e0 + TRIP)) * 60;
    if (fr > 0 && fr < 30) { const nb = awayFrom(n, cam, 0.18), k = popInK(fr); out.push({ k: "ring", pos: nb, size: (0.32 + 0.3 * (fr / 30)) * k, alpha: (1 - fr / 30) * 0.85, add: true }); out.push({ k: "glow", pos: nb, size: 0.55 * k, alpha: 0.45 * (1 - fr / 30), add: true }); }
  }
  const pop = (t0: number, dd: number) => { const u = (t - t0) / dd; return u > 0 && u < 1 ? u : -1; };
  let u = pop(2.5, 0.9); if (u >= 0) { const hd = at("nico_k", "cabeza", [0, 0.34, 0]); if (hd) out.push({ k: "ex", pos: hd, size: 0.3 * Math.min(1, u * 5) }); }
  u = pop(9.5, 1.0); if (u >= 0) { const hd = at("nico_k", "cabeza", [0.2, 0.1, 0.1]);   // [MEJORAS capa 6] gota de sudor (antes 7,6 → 9,0). [capa 7] 9,5: a 9,0 el plano nuevo es el inserto de la mano; el plano 08 (9,45–12,15) es de Nico
   if (hd) out.push({ k: "sweat", pos: [hd[0], hd[1] - u * 0.15, hd[2]], size: 0.09 }); }
  u = pop(22.7, 0.6); if (u >= 0) { const hd = at("nico_k", "cabeza", [0, 0.34, 0]); if (hd) out.push({ k: "q", pos: hd, size: 0.28 * Math.min(1, u * 5) }); }
  u = pop(23.3, 1.3); if (u >= 0) { const hd = at("nico_k", "cabeza", [0, 0.36, 0]);   /* [capa 7] acaba a 24,6, antes del corte 24,62 (no cuelga en el plano 17) */ if (hd) out.push({ k: "ex", pos: hd, size: 0.32 * Math.min(1, u * 5), rot: Math.sin(t * 30) * 0.1 }); }
  u = pop(42.3, 1.6); if (u >= 0) { const hd = at("nico_s", "cabeza", [0.22, 0.1, 0]); if (hd) out.push({ k: "sweat", pos: [hd[0], hd[1] - u * 0.2, hd[2]], size: 0.1 }); }
  // confeti y destellos en la arena
  if (t > 48.6 && t < 53.5) for (let i = 0; i < 6; i++) { const ph = (t * 1.5 + i / 6) % 1; out.push({ k: "spark", pos: a(Math.cos(i * 1.1) * 2.5, 6 - ph * 4, Math.sin(i * 1.1) * 2.5), size: 0.25 * Math.sin(ph * Math.PI), add: true }); }
  return out;
}
