// CAPA 7 CAMERA de la PARTE 3: planos con cortes secos (sistema shots.ts, RECETAS.md: ~38 cortes/min, 60 % quieta, deriva 1,4 %/s,
// zoom brusco 19 f, push 46 f). Encuadres calculados sobre las cabezas reales (figuras fantasma, como shotsMente.ts).
import * as THREE from "three";
import { Figure } from "../cast3d";
import { ShotList, Shot, ShotEvent, V3, Box, HeadFn, encuadra, encuadraDos, ots, apunta, add } from "../shots";
import { ROLES, LINES, ROLE_OF, Line, h, T_END } from "./storyP3";

const GHOST = new Map<string, Figure>(), HOLDER = new THREE.Group(), HCACHE = new Map<string, V3 | null>();
export const headOf: HeadFn = (rol, t) => {
  const key = rol + "@" + t.toFixed(4); if (HCACHE.has(key)) return HCACHE.get(key)!;
  const r = ROLES.find((x) => x.id === rol); let out: V3 | null = null;
  if (r && t >= r.t0 && t <= r.t1) {
    let f = GHOST.get(rol);
    if (!f) { try { f = new Figure(HOLDER, r.who, r.who === "Hermana" ? 1.6 : 1.65, r.clipY); } catch { return null; } GHOST.set(rol, f); }
    const p = r.pose(t); f.show(p); f.root.updateMatrixWorld(true);
    const sn = typeof r.snap === "function" ? r.snap(t) : r.snap, sw = sn === true ? 1 : +(sn || 0); if (sw > 0 && !((p.lift ?? 0) > 0.2)) f.groundTo(p.pos[1], sw);
    const w = f.world("cabeza", [0, 0.12, 0]); out = [w.x, w.y, w.z];
  }
  if (HCACHE.size > 20000) HCACHE.clear(); HCACHE.set(key, out); return out;
};
const H = (r: string, t: number): V3 => { const v = headOf(r, t); if (!v) throw new Error(`sin cabeza: ${r} @ ${t}`); return v; };
const O = h(0, 0, 0);
export const CAJAS: Box[] = [
  { nombre: "cocina", min: [O[0] + 0.3, 0.5, O[2] + 0.3], max: [O[0] + 6.1, 2.6, O[2] + 4.7] },
  { nombre: "salon", min: [O[0] + 0.3, 0.4, O[2] + 5.3], max: [O[0] + 6.1, 2.6, O[2] + 10.7] },
  { nombre: "paso", min: [O[0] + 1.75, 0.5, O[2] + 4.5], max: [O[0] + 4.85, 2.1, O[2] + 5.5] },
  { nombre: "calle", min: [O[0] + 6.7, 0.3, O[2] - 30], max: [O[0] + 23.8, 12, O[2] + 3] },
];
export const ALLOW_CLOSE: { rol: string; t0: number; t1: number }[] = [];

const S = (s: Shot) => s;
export const SHOTS: Shot[] = [
  // ===== ESCENA 6 — calle =====
  S({ id: "601_PG_calle", t0: 0, t1: 1.9, tipo: "deriva", deriva: { zoom: 0.014 }, escala: "PG", ver: ["nico6"], nota: "la calle hacia el sur: la Tía viene de frente, Nico más allá",
    a: () => encuadra({ p: H("nico6", 1.0), yaw: 30, pitch: 8, fov: 40, dist: 6, sx: -0.15, sy: 0.05 }) }),
  S({ id: "602_dos_tia_hola", t0: 1.9, t1: 3.5, tipo: "fijo", escala: "PM", ver: ["nico6", "tia6"], nota: "\"¡Hola, Nico, guapo!\" — se cruzan",
    a: () => apunta(h(16.9, 1.45, -14.2), add(H("nico6", 2.45), [(H("tia6", 2.45)[0] - H("nico6", 2.45)[0]) / 2, -0.2, (H("tia6", 2.45)[2] - H("nico6", 2.45)[2]) / 2]), 0, 0, 46) }),
  S({ id: "603_PM_tia_piensa", t0: 3.5, t1: 5.3, tipo: "seguimiento", sigue: { rol: "tia6", k: 0 }, escala: "PM", ver: ["tia6"], nota: "nube: \"¿o estoy encogiendo yo?\"",
    a: () => encuadra({ p: H("tia6", 5.0), yaw: 195, pitch: 6, fov: 36, dist: 4.4, sx: 0.15, sy: 0.15 }) }),
  S({ id: "604_PM_panadero_saluda", t0: 5.3, t1: 6.9, tipo: "fijo", escala: "PM", ver: ["panadero6"], nota: "\"¡Adiós, campeón!\" desde la otra acera (tele desde la de Nico)",
    a: () => encuadra({ p: H("panadero6", 6.1), yaw: -95, pitch: 3, fov: 22, dist: 10.5, sx: 0.1, sy: 0.1 }) }),
  S({ id: "605_PM_panadero_piensa", t0: 6.9, t1: 8.6, tipo: "deriva", deriva: { zoom: 0.02 }, escala: "PM", ver: ["panadero6"], nota: "nube: \"Mañana le vendo la barra de hoy.\"",
    a: () => encuadra({ p: H("panadero6", 7.7), yaw: -80, pitch: 4, fov: 34, dist: 3.6, sx: -0.15, sy: 0.15 }) }),
  S({ id: "606_PM_nico_oye", t0: 8.6, t1: 10.0, tipo: "seguimiento", sigue: { rol: "nico6", k: 1 }, escala: "PM", ver: ["nico6"], nota: "empiezan a llover pensamientos",
    a: () => encuadra({ p: H("nico6", 8.6), yaw: 25, pitch: 4, fov: 38, dist: 2.6, sx: -0.2, sy: 0.15 }) }),
  S({ id: "607_PG_alto_nubes", t0: 10.0, t1: 11.3, tipo: "deriva", deriva: { zoom: 0.03 }, escala: "PG", ver: ["nico6"], nota: "plano alto: nubes por toda la calle",
    a: () => encuadra({ p: H("nico6", 10.6), yaw: 60, pitch: 32, fov: 42, dist: 7, sy: -0.1 }) }),
  S({ id: "608_PMC_mas_cerca", t0: 11.3, t1: 12.5, tipo: "deriva", deriva: { zoom: 0.04 }, escala: "PMC", ver: ["nico6"], nota: "la cámara cada vez más cerca",
    a: () => encuadra({ p: H("nico6", 11.9), yaw: 10, pitch: 2, fov: 36, dist: 1.9, sy: 0.2 }) }),
  S({ id: "609_snap_zoom_cara", t0: 12.5, t1: 13.4, tipo: "zoomBrusco", m0: 12.52, escala: "PP", ver: ["nico6"], nota: "SNAP ZOOM a su cara agobiada (19 f) y hold",
    a: () => encuadra({ p: H("nico6", 12.9), yaw: -5, pitch: 0, fov: 40, dist: 1.6, sy: 0.1 }),
    b: () => { const c = encuadra({ p: H("nico6", 12.9), yaw: -5, pitch: 0, fov: 40, dist: 1.6, sy: 0.1 }); return apunta(c.pos, add(H("nico6", 12.9), [0, 0.02, 0]), 0, -0.05, 17); } }),
  S({ id: "610_PM_orejas", t0: 13.4, t1: 16.2, tipo: "deriva", deriva: { zoom: 0.025 }, escala: "PM", ver: ["nico6"], sacudida: [{ t: 14.0, amp: 0.012 }], nota: "se tapa los oídos: \"¡Fuera de mi cabeza!\" (no sirve)",
    a: () => encuadra({ p: H("nico6", 14.5), yaw: 20, pitch: -10, fov: 40, dist: 2.0, sy: 0.12 }) }),
  S({ id: "611_PG_sale_corriendo", t0: 16.2, t1: 17.3, tipo: "fijo", escala: "PG", ver: ["nico6"], nota: "sale disparado hacia su cancela",
    a: () => apunta(h(15.4, 1.5, 0.2), h(11.6, 1.0, -3.6), 0, 0, 46) }),
  S({ id: "612_PG_puerta_portazo", t0: 17.3, t1: 19.3, tipo: "fijo", escala: "PG", sacudida: [{ t: 18.87, amp: 0.02, f: 12 }], nota: "entra en casa y PORTAZO → corte seco a silencio",
    a: () => apunta(h(10.9, 1.65, -4.3), h(7.4, 1.1, -1.5), 0, 0, 44) }),
  // ===== ESCENA 7 — cocina =====
  S({ id: "701_PG_cocina_silencio", t0: 19.3, t1: 20.9, tipo: "fijo", escala: "PG", ver: ["nico7"], nota: "silencio total; Nico entra derrotado, la Madre friega de espaldas",
    a: () => apunta(h(5.6, 1.6, 0.6), h(2.2, 1.0, 4.4), 0, 0, 48) }),
  S({ id: "702_OTS_madre_pregunta", t0: 20.9, t1: 22.5, tipo: "fijo", escala: "OTS", ver: ["madre7"], nota: "\"¿Qué tal el día, cielo?\"",
    a: () => encuadra({ p: H("madre7", 21.7), yaw: 5, pitch: 4, fov: 34, dist: 2.0, sx: -0.1, sy: 0.15 }) }),
  S({ id: "703_PP_nico_lo_peor", t0: 22.5, t1: 23.9, tipo: "deriva", deriva: { zoom: 0.02 }, escala: "PP", ver: ["nico7"], nota: "se prepara para lo peor",
    a: () => encuadra({ p: H("nico7", 23.2), yaw: -120, pitch: 2, fov: 32, dist: 1.3, sy: 0.2 }) }),
  S({ id: "704_PM_nico_pregunta", t0: 23.9, t1: 25.9, tipo: "fijo", escala: "PM", ver: ["nico7"], nota: "\"Mamá… ¿tú qué piensas de mí?\"",
    a: () => encuadra({ p: H("nico7", 24.9), yaw: -100, pitch: 4, fov: 36, dist: 2.0, sx: 0.15, sy: 0.15 }) }),
  S({ id: "705_PM_madre_cielo", t0: 25.9, t1: 27.5, tipo: "deriva", deriva: { zoom: 0.014 }, escala: "PM", ver: ["madre7"], nota: "\"Que eres mi cielo.\"",
    a: () => encuadra({ p: H("madre7", 26.7), yaw: 75, pitch: 4, fov: 34, dist: 1.7, sx: -0.12, sy: 0.15 }) }),
  S({ id: "706_OTS_madre_nube", t0: 27.5, t1: 30.4, tipo: "deriva", deriva: { zoom: 0.02 }, escala: "OTS", ver: ["madre7"], nota: "nube: lo mismo que dice (y lo de los calcetines)",
    a: () => encuadra({ p: H("madre7", 29.0), yaw: 95, pitch: 6, fov: 34, dist: 2.3, sx: 0.1, sy: 0.05 }) }),
  S({ id: "707_PP_nico_sonrie", t0: 30.4, t1: 31.9, tipo: "deriva", deriva: { zoom: 0.014 }, escala: "PP", ver: ["nico7"], nota: "primera sonrisa de verdad",
    a: () => encuadra({ p: H("nico7", 31.1), yaw: -100, pitch: 2, fov: 30, dist: 1.5, sy: 0.08 }) }),
  S({ id: "708_dos_beso", t0: 31.9, t1: 33.4, tipo: "fijo", escala: "PM", ver: ["madre7", "nico7"], nota: "beso lanzado (corazón que vuela)",
    a: () => apunta(h(3.75, 1.45, 3.05), add(H("madre7", 32.6), [(H("nico7", 32.6)[0] - H("madre7", 32.6)[0]) / 2, -0.15, (H("nico7", 32.6)[2] - H("madre7", 32.6)[2]) / 2]), 0, 0.05, 46) }),
  S({ id: "709_PG_entra_abuela", t0: 33.4, t1: 34.6, tipo: "fijo", escala: "PG", ver: ["abuela7"], nota: "la Abuela entra hecha una furia",
    a: () => apunta(h(5.6, 1.6, 0.6), h(2.9, 1.0, 4.5), 0, 0, 46) }),
  S({ id: "710_PM_abuela_grita", t0: 34.6, t1: 36.6, tipo: "fijo", escala: "PM", ver: ["abuela7"], sacudida: [{ t: 34.72, amp: 0.012 }], nota: "\"¿¡Quién se ha comido mi última magdalena!?\"",
    a: () => encuadra({ p: H("abuela7", 35.6), yaw: 150, pitch: 4, fov: 36, dist: 1.9, sx: 0.1, sy: 0.12 }) }),
  S({ id: "711_inserto_plato_vacio", t0: 36.6, t1: 37.6, tipo: "deriva", deriva: { zoom: 0.014 }, escala: "inserto", nota: "callback: el plato de la magdalena, vacío",
    a: { pos: h(3.72, 1.27, 2.42), at: h(3.2, 0.83, 2.41), fov: 22 } }),
  S({ id: "712_PP_abuela_piensa", t0: 37.6, t1: 40.4, tipo: "deriva", deriva: { zoom: 0.02 }, escala: "PP", ver: ["abuela7"], nota: "nube: se la comió ella",
    a: () => encuadra({ p: H("abuela7", 39.0), yaw: 165, pitch: 4, fov: 32, dist: 1.85, sy: 0.08 }) }),
  S({ id: "713_zoom_migas", t0: 40.4, t1: 41.4, tipo: "zoomBrusco", m0: 40.42, escala: "PPP", nota: "zoom brusco a las migas de la barbilla",
    a: () => encuadra({ p: H("abuela7", 40.8), yaw: 178, pitch: -4, fov: 34, dist: 1.35, sy: 0.15 }),
    b: () => { const c = encuadra({ p: H("abuela7", 40.8), yaw: 178, pitch: -4, fov: 34, dist: 1.35, sy: 0.15 }); return apunta(c.pos, add(H("abuela7", 40.8), [0, -0.06, 0]), 0, -0.12, 22); } }),
  S({ id: "714_PP_nico_poker", t0: 41.4, t1: 42.7, tipo: "deriva", deriva: { zoom: 0.014 }, escala: "PP", ver: ["nico7"], nota: "Nico la mira, cara de póker",
    a: () => encuadra({ p: H("nico7", 42.0), yaw: 60, pitch: 2, fov: 30, dist: 1.3, sy: 0.2 }) }),
  S({ id: "715_OTS_abuela_gato", t0: 42.7, t1: 44.4, tipo: "fijo", escala: "OTS", ver: ["abuela7"], nota: "\"Habrá sido el gato.\"",
    a: () => encuadra({ p: H("abuela7", 43.5), yaw: -40, pitch: 4, fov: 34, dist: 1.8, sx: 0.1, sy: 0.15 }) }),
  S({ id: "716_OTS_nico_gato", t0: 44.4, t1: 45.9, tipo: "fijo", escala: "OTS", ver: ["nico7"], nota: "\"Pero si no tenemos gato.\"",
    a: () => encuadra({ p: H("nico7", 45.1), yaw: 68, pitch: 4, fov: 34, dist: 1.7, sx: -0.1, sy: 0.15 }) }),
  S({ id: "717_PP_abuela_guino", t0: 45.9, t1: 47.3, tipo: "deriva", deriva: { zoom: 0.014 }, escala: "PP", ver: ["abuela7"], nota: "guiño lento y \"shh\"",
    a: () => encuadra({ p: H("abuela7", 46.4), yaw: -125, pitch: 2, fov: 30, dist: 1.6, sy: 0.08 }) }),
  S({ id: "718_PM_nico_cremallera", t0: 47.3, t1: 48.6, tipo: "fijo", escala: "PM", ver: ["nico7"], nota: "se calla: cremallera en la boca",
    a: () => encuadra({ p: H("nico7", 47.9), yaw: 68, pitch: 4, fov: 34, dist: 1.75, sx: -0.1, sy: 0.12 }) }),
  // ===== ESCENA 8 — salón =====
  S({ id: "801_PG_plof_sofa", t0: 48.6, t1: 50.0, tipo: "fijo", escala: "PG", ver: ["nico8"], nota: "Nico se deja caer en el sofá (el Abuelo dormita)",
    a: () => apunta(h(4.3, 1.5, 9.4), h(3.0, 0.8, 6.5), 0, 0, 46) }),
  S({ id: "802_PM_nico_prefiero", t0: 50.0, t1: 52.4, tipo: "deriva", deriva: { zoom: 0.014 }, escala: "PM", ver: ["nico8"], nota: "\"Creo que prefiero no saber…\"",
    a: () => encuadra({ p: H("nico8", 51.2), yaw: 15, pitch: 4, fov: 34, dist: 1.8, sy: 0.15 }) }),
  S({ id: "803_PG_hermana_pasa", t0: 52.4, t1: 53.7, tipo: "fijo", escala: "PG", ver: ["hermana8"], nota: "la Hermana pasa por detrás con su osito",
    a: () => apunta(h(2.4, 1.45, 9.6), h(3.1, 0.9, 6.0), 0, 0, 50) }),
  S({ id: "804_PM_hermana_nube", t0: 53.7, t1: 56.6, tipo: "seguimiento", sigue: { rol: "hermana8", k: 0 }, escala: "PM", ver: ["hermana8"], nota: "nube: le toca a ella fregar",
    a: () => encuadra({ p: H("hermana8", 53.7), yaw: -55, pitch: 22, fov: 38, dist: 2.6, sx: 0.15, sy: 0.15 }) }),
  S({ id: "805_PP_nico_que", t0: 56.6, t1: 57.9, tipo: "fijo", escala: "PP", ver: ["nico8"], sacudida: [{ t: 56.66, amp: 0.015 }], nota: "\"¡¿QUÉ?!\" se incorpora de golpe",
    a: () => encuadra({ p: H("nico8", 57.2), yaw: -10, pitch: 0, fov: 32, dist: 1.35, sy: 0.15 }) }),
  S({ id: "806_PM_hermana_angelito", t0: 57.9, t1: 59.0, tipo: "fijo", escala: "PM", ver: ["hermana8"], nota: "cara de angelito",
    a: () => encuadra({ p: H("hermana8", 58.5), yaw: 20, pitch: 4, fov: 34, dist: 1.8, sy: 0.15 }) }),
  S({ id: "807_PG_entra_padre", t0: 59.0, t1: 60.4, tipo: "fijo", escala: "PG", ver: ["padre8"], nota: "el Padre entra feliz con las llaves",
    a: () => apunta(h(4.3, 1.5, 9.4), h(4.0, 1.0, 5.8), 0, 0, 48) }),
  S({ id: "808_PM_padre_encontradas", t0: 60.4, t1: 62.0, tipo: "fijo", escala: "PM", ver: ["padre8"], nota: "\"¡Encontradas! Estaban… donde siempre.\"",
    a: () => encuadra({ p: H("padre8", 61.2), yaw: -55, pitch: 4, fov: 34, dist: 2.0, sx: 0.1, sy: 0.15 }) }),
  S({ id: "809_PP_padre_nevera", t0: 62.0, t1: 63.8, tipo: "deriva", deriva: { zoom: 0.02 }, escala: "PP", ver: ["padre8"], nota: "nube: \"Estaban en la nevera.\"",
    a: () => encuadra({ p: H("padre8", 62.9), yaw: -70, pitch: 2, fov: 30, dist: 1.85, sy: 0.08 }) }),
  S({ id: "810_PP_nico_facepalm", t0: 63.8, t1: 65.2, tipo: "deriva", deriva: { zoom: 0.014 }, escala: "PP", ver: ["nico8"], nota: "facepalm",
    a: () => encuadra({ p: H("nico8", 64.4), yaw: 10, pitch: 2, fov: 32, dist: 1.45, sy: 0.15 }) }),
  S({ id: "811_PG_pregunta_final", t0: 65.2, t1: T_END, tipo: "deriva", deriva: { zoom: -0.014 }, escala: "PG", nota: "cierre 3 s: \"¿Y tú querrías leer la mente?\" y corte a negro (68,2)",
    a: () => apunta(h(3.9, 1.8, 9.8), h(3.5, 0.9, 6.4), 0, 0, 48) }),
];
export const EVENTS: ShotEvent[] = [];
export const SHOTLIST = new ShotList(SHOTS, headOf, EVENTS);
export type CamM = { pos: V3; at: V3; fov: number; roll: number; cutIndex: number; shot: Shot | null; tipo: string; moving: boolean };
const FALLBACK: CamM = { pos: h(5.6, 1.6, 0.6), at: h(2.2, 1.0, 4.4), fov: 48, roll: 0, cutIndex: 0, shot: null, tipo: "fijo", moving: false };
export const camAtP3 = (t: number, ref = t): CamM => { try { return SHOTLIST.at(t, ref); } catch { return FALLBACK; } };
export const CUTS_P3 = SHOTLIST.cuts();
export const BUBBLE_UP = 0.36;
export const anchorOf = (l: Line, t: number): V3 | null => { const hd = headOf(ROLE_OF[l.who]?.(t) ?? "", t); return hd ? [hd[0], hd[1] + BUBBLE_UP, hd[2]] : null; };
void LINES;
