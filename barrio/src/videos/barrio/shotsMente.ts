// CAPA 7 CAMERA — planificación por planos de las escenas 1 (cocina, 0–25,4 s) y 2 (salón, 25,4–37,3 s) de "¿Y si pudieras leer la mente?".
// Sistema: shots.ts. Desde 37,3 s (dinosaurio y siguientes) se usa la cámara anterior de storyMente.ts (camAtLegacy) sin cambios.
import * as THREE from "three";
import { Figure } from "./cast3d";
import { ROLES, LINES, ROLE_OF, Line, lineAt, h, camAt as camAtLegacy, CUTS as CUTS_LEGACY, FLASH_CUTS as FLASH_LEGACY } from "./storyMente";
import { ShotList, Shot, ShotEvent, V3, Box, HeadFn, encuadra, encuadraDos, ots, apunta, add } from "./shots";

// ------------------------------------------------------------------------------------------ cabezas reales (figuras "fantasma")
// Para encuadrar y seguir a un personaje la cámara necesita su cabeza en t SIN depender del fotograma anterior (Remotion renderiza
// fotogramas sueltos y en paralelo): se posa una copia de la figura (no añadida a la escena) con la pose del rol y se lee el nodo
// "cabeza" + 0,12 (mismo punto que usa el auditor). Requiere loadCast() (ya hecho antes del primer fotograma en Mente.tsx/auditor).
const GHOST = new Map<string, Figure>(), HOLDER = new THREE.Group(), HCACHE = new Map<string, V3 | null>();
export const headOf: HeadFn = (rol, t) => {
  const key = rol + "@" + t.toFixed(4); if (HCACHE.has(key)) return HCACHE.get(key)!;
  const r = ROLES.find((x) => x.id === rol); let out: V3 | null = null;
  if (r && t >= r.t0 && t <= r.t1) {
    let f = GHOST.get(rol);
    // el overlay (bocadillos) se pinta antes de que loadCast() termine: sin GLB no hay cabeza y NO se memoriza nada (Remotion vuelve a pintar al continuar)
    if (!f) { try { f = new Figure(HOLDER, r.who, r.who === "Hermana" ? 1.6 : 1.65, r.clipY); } catch { return null; } GHOST.set(rol, f); }
    const p = r.pose(t); f.show(p); f.root.updateMatrixWorld(true);
    const sn = typeof r.snap === "function" ? r.snap(t) : r.snap, sw = sn === true ? 1 : +(sn || 0); if (sw > 0 && !((p.lift ?? 0) > 0.2)) f.groundTo(p.pos[1], sw);
    const w = f.world("cabeza", [0, 0.12, 0]); out = [w.x, w.y, w.z];
  }
  if (HCACHE.size > 20000) HCACHE.clear(); HCACHE.set(key, out); return out;
};

const H = (r: string, t: number): V3 => { const v = headOf(r, t); if (!v) throw new Error(`sin cabeza: ${r} @ ${t}`); return v; };
const mid = (a: V3, b: V3, k = 0.5): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ------------------------------------------------------------------------------------------ límites
export const T_SHOTS = 37.3;            // fin de la escena 2 (corte con flash a la mente de la Hermana); después, cámara anterior
const O = h(0, 0, 0);
/** cajas de vista de los sets (VISTA_CAJAS del export, en coordenadas de la casa): fuera de ellas hay caras borradas */
export const CAJAS: Box[] = [
  { nombre: "cocina", min: [O[0] + 0.3, 0.5, O[2] + 0.3], max: [O[0] + 6.1, 2.6, O[2] + 4.7] },
  { nombre: "salon", min: [O[0] + 0.3, 0.4, O[2] + 5.3], max: [O[0] + 6.1, 2.6, O[2] + 10.7] },
];
/** acercamientos buscados (umbrales.json → permitido del auditor): empujón a la cabeza de la Hermana para "entrar en su mente" */
export const ALLOW_CLOSE = [{ rol: "hermana", t0: 35.0, t1: 37.3 }];

/** posición de cámara del plano 24 (dos de 3/4 desde detrás de Nico, a su izquierda) */
const dos24 = () => encuadraDos({ a: H("nico_s", 33.9), b: H("hermana", 33.9), yaw: -62, pitch: 10, fov: 42, ancho: 0.62, sy: 0.1 }).pos;

// ------------------------------------------------------------------------------------------ PLANOS
// Escaleta (LINES/roles de storyMente.ts sin cambios). Tiempos de diálogo: ABUELA piensa 1,3–4,8 · dice 5,0–7,0 · piensa 7,1–8,7 ·
// NICO 10,3–12,1 · ABUELA 12,2–13,8 · PADRE 14,4–15,9 · piensa 16,0–18,3 · NICO 19,0–20,3 · PADRE 20,3–22,7 · NICO 23,4–25,3 · título 25,4–27,8 ·
// NICO 27,8–29,8 · HERMANA piensa 29,9–31,1 · NICO 31,1–32,0 · HERMANA piensa 32,9–33,9 · NICO 33,9–34,8 · HERMANA piensa 35,8–37,3.
// Regla: quien habla o piensa está SIEMPRE en cuadro (en las reacciones, de espaldas en primer término = plano por encima del hombro).
// Gags en 5 tiempos: planteamiento → acción → corte/zoom al resultado → reacción en primer plano 1–1,5 s → inserto.
export const SHOTS: Shot[] = [
  // ===== GAG 1: la magdalena de la Abuela =====
  { id: "01_C1_magdalena", t0: 0.0, t1: 1.15, tipo: "deriva", deriva: { zoom: 0.014, pan: -0.012 }, escala: "inserto", nota: "C1 limpio: solo magdalena+plato+mantel, antes de la mano (1,1) y del Padre",
    a: { pos: h(3.72, 1.27, 2.42), at: h(3.2, 0.83, 2.41), fov: 19 } },
  { id: "02_general_alcanza", t0: 1.15, t1: 2.48, tipo: "fijo", escala: "PM", ver: ["nico_k", "abuela"], nota: "planteamiento: Nico alarga la mano; la Abuela empieza a pensar (1,3)",
    a: { pos: h(4.58, 1.36, 1.02), at: h(3.25, 1.0, 2.62), fov: 44 } },
  { id: "03_OTS_abuela_nico_lee", t0: 2.48, t1: 3.65, tipo: "fijo", escala: "OTS", ver: ["nico_k", "abuela"], nota: "resultado: Nico LEE la mente (¡!) por encima del hombro de la Abuela (ella piensa: en cuadro)",
    a: () => ots({ front: H("nico_k", 2.6), back: H("abuela", 2.6), side: 1, fov: 36, tras: 0.78, lado: 0.38 }), sacudida: [{ t: 2.49, amp: 0.008, f: 10 }] },
  { id: "04_PP_abuela_amenaza", t0: 3.65, t1: 4.95, tipo: "deriva", deriva: { zoom: 0.014, pan: 0.018 }, escala: "PP", ver: ["abuela"], nota: "reacción en primer plano: la amenaza (se inclina despacio)",
    a: () => encuadra({ p: H("abuela", 4.3), yaw: 138, pitch: 4, fov: 30, dist: 0.98, sx: -0.12, sy: -0.02 }) },
  { id: "05_dos_este_ofrece", t0: 4.95, t1: 7.1, tipo: "fijo", escala: "PM", ver: ["abuela", "nico_k"], nota: "\"¿Quieres otra magdalena, cariño?\": la mano que ofrece y la de Nico congelada; traga saliva (6,2)",
    a: () => encuadraDos({ a: H("nico_k", 6), b: H("abuela", 6), yaw: 90, pitch: 9, fov: 44, ancho: 0.78, sy: 0.12 }) },
  { id: "06_push_abuela_atrevete", t0: 7.1, t1: 8.72, tipo: "push", m0: 7.22, escala: "PP", ver: ["abuela"], nota: "\"Atrévete.\": push-in 46 f (0,41,0,26,0,67,0,99) y hold",
    a: () => encuadra({ p: H("abuela", 7.9), yaw: 128, pitch: 5, fov: 38, dist: 1.2, sx: -0.1, sy: -0.02 }),
    b: () => { const c = encuadra({ p: H("abuela", 7.9), yaw: 128, pitch: 5, fov: 38, dist: 1.2, sx: -0.1, sy: -0.02 }); return apunta(c.pos, H("abuela", 7.9), -0.05, 0.02, 23); } },
  { id: "07_inserto_mano", t0: 8.72, t1: 9.45, tipo: "deriva", deriva: { zoom: 0.014, pan: -0.018 }, escala: "inserto", nota: "inserto: la mano temblando a 9 cm de la magdalena → la retira (9,0)",
    a: { pos: h(4.12, 1.14, 2.08), at: h(3.18, 0.86, 2.3), fov: 28 } },
  // ===== "¿Has dicho algo?" =====
  { id: "08_dos_oeste_pregunta", t0: 9.45, t1: 12.15, tipo: "deriva", deriva: { zoom: -0.014, pan: 0.012 }, escala: "PM", ver: ["nico_k", "abuela"], nota: "Nico mira a los lados y pregunta; la Abuela silba mirando al techo (contraluz de la ventana)",
    a: () => encuadraDos({ a: H("nico_k", 11), b: H("abuela", 11), yaw: -90, pitch: 7, fov: 46, ancho: 0.74, sy: 0.1 }) },
  { id: "09_OTS_nico_abuela_yo", t0: 12.15, t1: 13.62, tipo: "fijo", escala: "OTS", ver: ["abuela", "nico_k"], nota: "\"¿Yo? No, hijo.\" por encima del hombro de Nico (que sospecha)",
    a: () => ots({ front: H("abuela", 12.9), back: H("nico_k", 12.9), side: -1, fov: 38, tras: 0.7, lado: 0.75, sx: 0.45 }) },
  // ===== GAG 2: entra el Padre =====
  { id: "10_general_padre_entra", t0: 13.62, t1: 15.92, tipo: "paneo", m0: 14.4, mf: 48, escala: "PG", ver: ["padre", "abuela"], nota: "planteamiento+acción: tropieza en el paso (13,85) → paneo 48 f hasta su marca y frenazo (15,4)",
    a: () => apunta(h(5.6, 1.5, 0.8), H("padre", 13.95), -0.15, 0.05, 48), b: () => apunta(h(5.6, 1.5, 0.8), H("padre", 15.8), -0.05, 0.12, 48) },
  { id: "11_OTS_padre_sombra", t0: 15.92, t1: 17.25, tipo: "fijo", escala: "OTS", ver: ["padre", "abuela"], nota: "resultado: su sombra cae en la magdalena; la Abuela le fulmina (reacción) — el Padre piensa en primer término",
    a: () => ots({ front: mid(H("abuela", 16.6), h(3.2, 0.9, 2.4), 0.35), back: H("padre", 16.0), side: -1, fov: 40, tras: 0.72, lado: 0.34, alto: 0.15 }) },
  { id: "12_dos_nico_padre_busca", t0: 17.25, t1: 19.0, tipo: "fijo", escala: "PM", ver: ["padre", "nico_k"], nota: "Nico le mira el cinturón; el Padre se agacha y se queda CONGELADO (hold 18,45–19,05 legible, cuerpo entero hasta la cadera)",
    a: () => encuadraDos({ a: H("nico_k", 18.7), b: H("padre", 18.7), yaw: 205, pitch: 10, fov: 46, ancho: 0.62, sy: 0.18 }) },
  { id: "13_dos_senala", t0: 19.0, t1: 20.3, tipo: "fijo", escala: "PM", ver: ["nico_k", "padre"], nota: "\"Las tienes ahí.\": Nico señala; doble toma del Padre y coge las llaves",
    a: () => apunta(h(4.1, 1.45, 3.6), mid(H("nico_k", 19.6), H("padre", 19.6)), 0, 0.08, 46) },
  { id: "14_zoom_padre_llaves", t0: 20.3, t1: 21.65, tipo: "zoomBrusco", m0: 20.34, escala: "PMC", ver: ["padre"], nota: "zoom brusco 19 f a las llaves delante de su cara: \"¿Cómo sabías…?\"",
    a: () => encuadra({ p: H("padre", 20.6), yaw: -20, pitch: 4, fov: 40, dist: 1.55, sx: 0.05, sy: 0.0 }),
    b: () => { const c = encuadra({ p: H("padre", 20.6), yaw: -20, pitch: 4, fov: 40, dist: 1.55, sx: 0.05, sy: 0.0 }); return apunta(c.pos, H("padre", 20.8), 0.05, 0.12, 22); } },
  { id: "15_OTS_padre_nico", t0: 21.65, t1: 22.7, tipo: "fijo", escala: "OTS", ver: ["nico_k", "padre"], nota: "reacción: Nico tamborilea (es obvio) por encima del hombro del Padre, que sigue hablando",
    a: () => ots({ front: H("nico_k", 22.1), back: H("padre", 22.1), side: 1, fov: 36, tras: 0.8, lado: 0.38 }) },
  // ===== GAG 3: ¡puedo leer la mente! =====
  { id: "16_nico_crash", t0: 22.7, t1: 24.62, tipo: "zoomBrusco", m0: 23.22, escala: "PP", ver: ["nico_k"], nota: "¿? (22,7) → ¡! (23,22) zoom brusco 19 f a su cara: \"Espera… ¿puedo leer la mente?\" + índices a las sienes",
    a: () => encuadra({ p: H("nico_k", 23.0), yaw: 32, pitch: 6, fov: 40, dist: 1.0, sx: 0.08, sy: 0.02 }),
    b: () => { const c = encuadra({ p: H("nico_k", 23.0), yaw: 32, pitch: 6, fov: 40, dist: 1.0, sx: 0.08, sy: 0.02 }); return apunta(c.pos, H("nico_k", 23.6), 0.02, 0.1, 24); } },
  { id: "17_OTS_nico_abuela_sabe", t0: 24.62, t1: 25.4, tipo: "fijo", escala: "OTS", ver: ["nico_k", "abuela"], nota: "reacción: la Abuela sonríe (lo sabe) y el Padre se rasca la cabeza; Nico de espaldas se agacha",
    a: () => ots({ front: mid(H("abuela", 24.9), H("padre", 24.9), 0.3), back: H("nico_k", 24.9), side: 1, fov: 44, sx: 0.1, tras: 0.75 }) },
  // ===== título + escena 2 =====
  { id: "18_titulo_salta", t0: 25.4, t1: 26.2, tipo: "fijo", escala: "PG", nota: "título: Nico salta de la silla y sale disparado (cabezas fuera de la franja del título)",
    a: { pos: h(5.6, 2.45, 4.45), at: h(4.05, 0.78, 2.93), fov: 52 } },   // mira = punto de la mesa en el mismo eje (antes bajo el suelo: CAM_TAPADA leve en el auditor)
  { id: "19_titulo_salon_llega", t0: 26.2, t1: 27.8, tipo: "deriva", deriva: { zoom: 0.014, pan: -0.018 }, escala: "PG", nota: "título: Nico entra en el salón y se arrodilla ante la Hermana (cabezas bajo la franja del título)",
    a: { pos: h(6.0, 2.4, 8.6), at: h(2.3, 2.1, 7.5), fov: 50 } },   // el hueco del paso queda fuera por la derecha: la Abuela (rol hasta 27,0) no "desaparece" en cuadro
  { id: "20_dos_perfil_numero", t0: 27.8, t1: 29.9, tipo: "deriva", deriva: { zoom: -0.014, pan: -0.015 }, escala: "PM", ver: ["nico_s", "hermana"], nota: "\"Piensa en un número del uno al diez.\" (de perfil)",
    a: () => encuadraDos({ a: H("nico_s", 28.8), b: H("hermana", 28.8), yaw: 90, pitch: 6, fov: 40, ancho: 0.6, sy: 0.1 }) },
  { id: "21_PP_hermana_siete", t0: 29.9, t1: 31.1, tipo: "deriva", deriva: { zoom: 0.014, pan: 0.018 }, escala: "PP", ver: ["hermana"], nota: "piensa \"Siete.\"",
    a: () => encuadra({ p: H("hermana", 30.5), yaw: 52, pitch: 6, fov: 30, dist: 1.0, sx: -0.1, sy: -0.05 }) },
  { id: "22_OTS_hermana_nico_siete", t0: 31.1, t1: 32.0, tipo: "fijo", escala: "OTS", ver: ["nico_s", "hermana"], nota: "\"Siete.\" (chulito) por encima del hombro de la Hermana",
    a: () => ots({ front: H("nico_s", 31.5), back: H("hermana", 31.5), side: 1, fov: 40, tras: 0.4, lado: 0.95, sx: 0.25 }) },
  { id: "23_crash_hermana", t0: 32.0, t1: 32.9, tipo: "zoomBrusco", m0: 32.02, escala: "PP", nota: "resultado: zoom brusco a la cara de la Hermana (¡!)",
    a: () => encuadra({ p: H("hermana", 32.3), yaw: -54, pitch: 6, fov: 40, dist: 1.0, sx: 0.05, sy: 0.0 }),
    b: () => { const c = encuadra({ p: H("hermana", 32.3), yaw: -54, pitch: 6, fov: 40, dist: 1.0, sx: 0.05, sy: 0.0 }); return apunta(c.pos, H("hermana", 32.3), 0.0, 0.06, 22); } },
  { id: "24_dos_cuatro", t0: 32.9, t1: 34.8, tipo: "paneo", m0: 33.78, mf: 34, escala: "PM", ver: ["hermana", "nico_s"], nota: "piensa \"Cuatro.\" → paneo 34 f (0,31,0,15,0,67,0,99) → \"Cuatro.\" (los dos siempre en cuadro)",
    a: () => apunta(dos24(), H("hermana", 33.4), -0.3, 0.12, 42), b: () => apunta(dos24(), H("nico_s", 34.3), 0.28, 0.12, 42) },
  { id: "25_PP_hermana_mente", t0: 34.8, t1: 37.3, tipo: "push", m0: 36.45, mf: 50, escala: "PP", ver: ["hermana"], nota: "sospecha → piensa el dinosaurio → push-in a su cabeza y FLASH blanco al corte (37,3)",
    a: () => encuadra({ p: H("hermana", 35.5), yaw: 62, pitch: 6, fov: 32, dist: 1.0, sx: -0.08, sy: -0.04 }),
    b: () => encuadra({ p: add(H("hermana", 37.0), [0, 0.1, 0]), yaw: 62, pitch: 6, fov: 20, dist: 0.72, sx: 0, sy: 0.0 }) },
];
/** flash blanco 5 f + 12 f de fundido (RECETAS §3) solo al entrar en la mente de la Hermana: el resto, cortes secos */
export const EVENTS: ShotEvent[] = [{ t: T_SHOTS, tipo: "flash", on: 5, off: 12 }];
export const SHOTLIST = new ShotList(SHOTS, headOf, EVENTS);

// ------------------------------------------------------------------------------------------ cámara del episodio
export type CamM = { pos: V3; at: V3; fov: number; roll: number; cutIndex: number; shot: Shot | null; tipo: string; moving: boolean };
/** cámara en t (ref = fotograma al que pertenece: el motion blur evalúa t ± 1/60 DENTRO del plano de ref) */
export const camAtMente = (t: number, ref = t): CamM => {
  if (ref < T_SHOTS) { try { return SHOTLIST.at(t, ref); } catch { /* reparto aún sin cargar (overlay antes de loadCast): cámara anterior, sin memorizar */ } }
  const c = camAtLegacy(t, ref); return { pos: c.pos, at: c.at, fov: c.fov, roll: c.roll, cutIndex: SHOTS.length + CUTS_LEGACY.filter((x) => x <= ref && x > T_SHOTS).length, shot: null, tipo: "legacy", moving: false };
};
/** todos los cortes del episodio (planos nuevos + los antiguos desde 37,3) */
export const CUTS_MENTE = [...SHOTLIST.cuts(), T_SHOTS, ...CUTS_LEGACY.filter((c) => c > T_SHOTS + 1e-6)];
/** flash: los nuevos (blanco 5+12 f) y, después de 37,3, los antiguos de "entrar/salir de una mente" */
export const FLASH_NEW = (t: number) => SHOTLIST.flash(t);
export const FLASH_OLD = FLASH_LEGACY.filter((c) => c > T_SHOTS + 1e-6);
/** ancla del bocadillo: 0,36 m por encima de la cabeza REAL de quien habla/piensa (antes el del Padre estaba fijo en su marca,
 *  0,78–0,90 m por encima, y no le seguía al agacharse). Desde 37,3 s, las anclas de LINES como antes. */
export const BUBBLE_UP = 0.36;
export const anchorOf = (l: Line, t: number): V3 => {
  if (t < T_SHOTS) { const hd = headOf(ROLE_OF[l.who]?.(t) ?? "", t); if (hd) return [hd[0], hd[1] + BUBBLE_UP, hd[2]]; }
  return lineAt(l, t);
};
void LINES;
