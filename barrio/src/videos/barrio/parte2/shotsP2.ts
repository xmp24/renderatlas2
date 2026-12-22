// PARTE 2 — cámara POR PLANO (shots.ts: una pista por plano, cortes secos; RECETAS.md). 78 planos en 134 s ≈ 35 cortes/min.
// Cada plano lleva su set (calle / pan / estadio): MenteP2.tsx pone la exposición y el look de ese set (luz.json).
import * as THREE from "three";
import { Figure } from "../cast3d";
import { ShotList, Shot, ShotEvent, Box, HeadFn, encuadra, apunta, ots, V3, Ctx } from "./shotsBase";
import { ROLES, LINES, ROLE_OF, Line, lineAt, C, P, A, SetK } from "./storyP2";

const GHOST = new Map<string, Figure>(), HOLDER = new THREE.Group(), HCACHE = new Map<string, V3 | null>();
export const headOf: HeadFn = (rol, t) => {
  const key = rol + "@" + t.toFixed(4); if (HCACHE.has(key)) return HCACHE.get(key)!;
  const r = ROLES.find((x) => x.id === rol); let out: V3 | null = null;
  if (r && t >= r.t0 && t <= r.t1) {
    let f = GHOST.get(rol);
    if (!f) { try { f = new Figure(HOLDER, r.who, 1.65); } catch { return null; } GHOST.set(rol, f); }
    const p = r.pose(t); f.show(p); f.root.updateMatrixWorld(true);
    const sn = typeof r.snap === "function" ? r.snap(t) : r.snap, sw = sn === true ? 1 : +(sn || 0); if (sw > 0 && !((p.lift ?? 0) > 0.2)) f.groundTo(p.pos[1], sw);
    const w = f.world("cabeza", [0, 0.12, 0]); out = [w.x, w.y, w.z];
  }
  if (HCACHE.size > 20000) HCACHE.clear(); HCACHE.set(key, out); return out;
};
const H = (c: Ctx, r: string, t: number): V3 => { const v = c.head(r, t); if (!v) throw new Error(`sin cabeza: ${r} @ ${t}`); return v; };
const mid = (a: V3, b: V3, k = 0.5): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const dn = (a: V3, d: number): V3 => [a[0], a[1] - d, a[2]];

export type ShotP2 = Shot & { set: SetK };
const S = (set: SetK, s: Shot): ShotP2 => ({ ...s, set });
export const SHOTS: ShotP2[] = [
  // ===================== ESC. 3 — calle y jardín de la Vecina (0–39)
  S("calle", { id: "p2_01_puerta", t0: 0, t1: 1.5, tipo: "fijo", escala: "PG", ver: ["nico"], nota: "se abre la puerta de casa y sale Nico", a: { pos: C(10.3, 0.95, 1.6), at: C(6.6, 1.6, 1.05), fov: 38 } }),
  S("calle", { id: "p2_02_respira", t0: 1.5, t1: 3.1, tipo: "deriva", escala: "PM", ver: ["nico"], nota: "respira hondo al sol, ojos cerrados → \"¡ah!\"", a: (c) => encuadra({ p: H(c, "nico", 2.2), yaw: 75, pitch: 4, fov: 36, dist: 2.1, sx: 0.12, sy: 0.12 }) }),
  S("calle", { id: "p2_03_jardin_PG", t0: 3.1, t1: 4.6, tipo: "fijo", escala: "PG", ver: ["nico"], nota: "baja por el camino del jardín (andar cómico)", a: { pos: C(13.3, -1.6, 1.8), at: C(9.2, 1.7, 0.6), fov: 46 } }),
  S("calle", { id: "p2_04_cancela", t0: 4.6, t1: 6.0, tipo: "seguimiento", escala: "PM", ver: ["nico"], sigue: { rol: "nico", k: 0.6 }, nota: "sale por la cancela y gira a la acera", a: (c) => apunta(C(15.2, 2.6, 1.35), H(c, "nico", 4.6), -0.15, 0.1, 40) }),
  S("calle", { id: "p2_05_vecina_riega", t0: 6.0, t1: 7.3, tipo: "deriva", escala: "PM", ver: ["vecina"], nota: "la Vecina riega los rosales y tararea", a: (c) => encuadra({ p: H(c, "vecina", 6.6), yaw: 188, pitch: 10, fov: 38, dist: 2.0, sx: 0.1, sy: 0.1 }) }),
  S("calle", { id: "p2_06_nico_acera", t0: 7.3, t1: 9.0, tipo: "seguimiento", escala: "PM", ver: ["nico"], sigue: { rol: "nico", k: 0 }, nota: "Nico por la acera; la Vecina al fondo tras la valla", a: (c) => apunta(C(12.55, 11.6, 1.3), H(c, "nico", 7.3), 0.1, 0.1, 40) }),
  S("calle", { id: "p2_07_saludo_OTS", t0: 9.0, t1: 11.0, tipo: "fijo", escala: "OTS", ver: ["vecina"], nota: "\"¡Buenos días, Nico, cariño!\" sonrisa enorme (sobre el hombro de Nico)", a: (c) => apunta(C(12.75, 7.35, 1.5), H(c, "vecina", 9.6), 0.15, 0.08, 32) }),
  S("calle", { id: "p2_08_nico_pisa", t0: 11.0, t1: 12.2, tipo: "fijo", escala: "PM", ver: ["nico"], nota: "\"¡Buenos días!\" y, sin darse cuenta, mete el pie en el césped", a: (c) => encuadra({ p: H(c, "nico", 11.5), yaw: -38, pitch: 2, fov: 40, dist: 2.0, sx: 0.12, sy: 0.15 }) }),
  S("calle", { id: "p2_09_vecina_piensa", t0: 12.2, t1: 14.4, tipo: "deriva", escala: "PP", ver: ["vecina"], nota: "nube: \"Como vuelva a pisar mi césped…\"; la ceja la delata", a: (c) => encuadra({ p: H(c, "vecina", 13.0), yaw: 128, pitch: 6, fov: 34, dist: 1.7, sx: -0.12, sy: 0.05 }) }),
  S("calle", { id: "p2_10_nico_oye", t0: 14.4, t1: 15.1, tipo: "deriva", escala: "PP", ver: ["nico"], nota: "reacción: Nico lo ha oído (ojos como platos)", a: (c) => encuadra({ p: H(c, "nico", 14.5), yaw: -42, pitch: 3, fov: 32, dist: 1.5, sx: 0.12, sy: 0.12 }) }),
  S("calle", { id: "p2_11_zoom_pie", t0: 15.1, t1: 16.3, tipo: "zoomBrusco", m0: 15.12, escala: "inserto", nota: "zoom brusco 19 f a su pie… ¡en el césped!", a: { pos: C(13.1, 9.9, 0.8), at: C(11.5, 8.75, -0.05), fov: 42 }, b: { pos: C(13.1, 9.9, 0.8), at: C(11.5, 8.75, -0.05), fov: 13 } }),
  S("calle", { id: "p2_12_retira_pie", t0: 16.3, t1: 19.3, tipo: "deriva", escala: "inserto", deriva: { zoom: 0.014 }, nota: "lo retira MUUUY despacio (pies a ras de suelo)", a: { pos: C(12.55, 10.2, 0.28), at: C(11.65, 8.7, 0.02), fov: 34 } }),
  S("calle", { id: "p2_13_vecina_sonrie", t0: 19.3, t1: 20.6, tipo: "deriva", escala: "PP", ver: ["vecina"], deriva: { zoom: 0.02 }, nota: "ella sigue sonriendo, sin parpadear", a: (c) => encuadra({ p: H(c, "vecina", 19.9), yaw: 108, pitch: 5, fov: 32, dist: 1.8, sx: 0, sy: 0.1 }) }),
  S("calle", { id: "p2_14_recuerdos_dos", t0: 20.6, t1: 22.7, tipo: "fijo", escala: "PM", ver: ["vecina", "nico"], nota: "\"¡Y dale recuerdos a tu madre!\" (plano de dos desde la calle)", a: (c) => apunta(C(13.6, 10.2, 1.85), mid(H(c, "vecina", 21.5), H(c, "nico", 21.5)), 0, 0.05, 38) }),
  S("calle", { id: "p2_15_fiambrera", t0: 22.7, t1: 24.9, tipo: "deriva", escala: "PP", ver: ["vecina"], nota: "nube: \"…que aún me debe la fiambrera.\"", a: (c) => encuadra({ p: H(c, "vecina", 23.6), yaw: 118, pitch: 6, fov: 30, dist: 1.6, sx: 0.12, sy: 0.02 }) }),
  S("calle", { id: "p2_16_claro", t0: 24.9, t1: 26.0, tipo: "fijo", escala: "PP", ver: ["nico"], nota: "\"Claro…\" sonrisa forzada, mano a la nuca", a: (c) => encuadra({ p: H(c, "nico", 25.4), yaw: -40, pitch: 3, fov: 36, dist: 1.6, sx: 0.12, sy: 0.12 }) }),
  S("calle", { id: "p2_17_gnomo_dos", t0: 26.0, t1: 28.2, tipo: "fijo", escala: "PM", ver: ["vecina"], nota: "se gira hacia Gustavo, el gnomo (ternura)", a: (c) => apunta(C(12.25, 6.3, 1.75), mid(H(c, "vecina", 27), C(10.2, 7.65, 0.3), 0.35), 0, 0.05, 40) }),
  S("calle", { id: "p2_18_gnomo_inserto", t0: 28.2, t1: 30.0, tipo: "deriva", escala: "inserto", ver: ["vecina"], nota: "nube: \"Tú eres el único que me entiende, Gustavo.\" — le riega con mimo", a: (c) => apunta(C(10.95, 6.55, 0.75), mid(C(10.2, 7.65, 0.35), H(c, "vecina", 29), 0.55), 0, 0.0, 44) }),
  S("calle", { id: "p2_19_vecina_tierna", t0: 30.0, t1: 31.3, tipo: "deriva", escala: "PP", ver: ["vecina"], nota: "brillo en el gnomo; ella, embobada", a: (c) => encuadra({ p: H(c, "vecina", 30.6), yaw: 32, pitch: 8, fov: 32, dist: 1.9, sx: 0.1, sy: 0.1 }) }),
  S("calle", { id: "p2_20_poker", t0: 31.3, t1: 32.7, tipo: "deriva", escala: "PP", ver: ["nico"], deriva: { zoom: 0.014, pan: 0.01 }, nota: "Nico, cara de póker", a: (c) => encuadra({ p: H(c, "nico", 32.0), yaw: -36, pitch: 2, fov: 32, dist: 1.6, sx: 0.05, sy: 0.12 }) }),
  S("calle", { id: "p2_21_se_va", t0: 32.7, t1: 35.0, tipo: "seguimiento", escala: "PM", ver: ["nico"], sigue: { rol: "nico", k: 1 }, nota: "se aleja rígido (dolly atrás a su paso)", a: (c) => apunta(C(12.5, 11.8, 1.3), H(c, "nico", 32.7), 0, 0.1, 40) }),
  S("calle", { id: "p2_22_vecina_fondo", t0: 35.0, t1: 36.4, tipo: "fijo", escala: "PG", ver: ["nico"], nota: "desde atrás: la Vecina abraza la regadera junto a Gustavo", a: { pos: C(12.9, 5.0, 2.3), at: C(12.0, 11.5, 0.6), fov: 46 } }),
  S("calle", { id: "p2_23_mira_lados", t0: 36.4, t1: 37.6, tipo: "fijo", escala: "PP", ver: ["nico"], nota: "mira a los lados antes de cruzar (giros secos)", a: (c) => encuadra({ p: H(c, "nico", 37.0), yaw: 172, pitch: 4, fov: 38, dist: 1.8, sx: 0, sy: 0.12 }) }),
  S("calle", { id: "p2_24_panaderia_OTS", t0: 37.6, t1: 39.0, tipo: "deriva", escala: "OTS", deriva: { zoom: 0.02 }, ver: ["nico"], nota: "al otro lado: la panadería", a: (c) => apunta(C(11.55, 12.9, 1.55), C(23.6, 16.2, 1.9), 0, 0.05, 44) }),
  // ===================== ESC. 4 — panadería (39–89)
  S("calle", { id: "p2_25_cebra", t0: 39.0, t1: 40.4, tipo: "fijo", escala: "PG", ver: ["nico"], nota: "cruza la cebra a la carrera", a: { pos: C(17.0, 8.6, 4.2), at: C(17.0, 14.1, 0.4), fov: 52 } }),
  S("calle", { id: "p2_26_llega", t0: 40.4, t1: 41.6, tipo: "fijo", escala: "PM", ver: ["nico"], nota: "llega a la puerta de la panadería", a: { pos: C(21.9, 18.3, 1.35), at: C(23.6, 14.4, 1.3), fov: 46 } }),
  S("pan", { id: "p2_27_campanilla", t0: 41.6, t1: 42.8, tipo: "fijo", escala: "inserto", nota: "¡DING! la campanilla de la puerta", a: { pos: P(2.7, -1.2, 1.75), at: P(1.6, 0.0, 2.15), fov: 44 } }),
  S("pan", { id: "p2_28_entra", t0: 42.8, t1: 44.3, tipo: "fijo", escala: "PG", ver: ["nico"], nota: "entra hasta el mostrador; el Panadero de espaldas colocando panes", a: { pos: P(6.55, -3.1, 1.85), at: P(3.4, -1.4, 1.0), fov: 52 } }),
  S("pan", { id: "p2_29_campeon", t0: 44.3, t1: 47.0, tipo: "fijo", escala: "OTS", ver: ["panadero"], nota: "se gira de golpe: \"¡La barra de siempre, campeón!\"", a: (c) => ots({ front: H(c, "panadero", 45.3), back: H(c, "nico", 45.3), side: 1, fov: 30, tras: 1.35, lado: 0.95, alto: 0.12 }) }),
  S("pan", { id: "p2_30_barra", t0: 47.0, t1: 48.6, tipo: "fijo", escala: "PM", ver: ["panadero", "nico"], nota: "coge la barra de la cesta y se la tiende", a: (c) => apunta(P(2.9, -1.75, 1.55), mid(H(c, "panadero", 48), H(c, "nico", 48)), 0, 0.0, 44) }),
  S("pan", { id: "p2_31_de_ayer", t0: 48.6, t1: 50.0, tipo: "deriva", escala: "PP", ver: ["panadero"], nota: "nube: \"Es de ayer. Nadie nota nunca nada.\" (sonrisa de vendedor)", a: (c) => apunta(P(6.1, -1.5, 1.62), H(c, "panadero", 49.3), 0.15, 0.1, 30) }),
  S("pan", { id: "p2_32_nico_barra", t0: 50.0, t1: 51.4, tipo: "deriva", escala: "PM", ver: ["panadero"], nota: "Nico mira la barra (el Panadero, pensando, al fondo)", a: (c) => ots({ front: H(c, "panadero", 50.7), back: H(c, "nico", 50.7), side: -1, fov: 32, tras: 1.6, lado: 0.72, alto: 0.1 }) }),
  S("pan", { id: "p2_33_crac", t0: 51.4, t1: 53.0, tipo: "fijo", escala: "inserto", sacudida: [{ t: 52.0, amp: 0.02, f: 12 }], nota: "aprieta la barra: ¡CRAC! (como madera)", a: (c) => apunta(P(4.55, -2.15, 1.3), dn(H(c, "nico", 51.8), 0.42), 0, 0, 40) }),
  S("pan", { id: "p2_34_nico_mira", t0: 53.0, t1: 54.2, tipo: "deriva", escala: "PP", ver: ["nico"], nota: "pausa: Nico le mira, plano", a: (c) => apunta(P(4.35, -3.35, 1.5), H(c, "nico", 53.6), -0.1, 0.12, 30) }),
  S("pan", { id: "p2_35_panadero_congelado", t0: 54.2, t1: 55.2, tipo: "deriva", escala: "PP", ver: ["panadero"], nota: "la sonrisa congelada, gota de sudor", a: (c) => apunta(P(4.4, -1.3, 1.5), H(c, "panadero", 54.7), 0.0, 0.12, 28) }),
  S("pan", { id: "p2_36_silencio", t0: 55.2, t1: 56.0, tipo: "fijo", escala: "PG", ver: ["panadero", "nico"], nota: "silencio incómodo (tic-tac)", a: (c) => apunta(P(0.7, -0.7, 2.35), mid(H(c, "panadero", 55.6), H(c, "nico", 55.6)), 0, 0.05, 40) }),
  S("pan", { id: "p2_37_guino", t0: 56.0, t1: 57.0, tipo: "fijo", escala: "PP", ver: ["panadero"], nota: "le guiña un ojo", a: (c) => apunta(P(6.1, -1.5, 1.62), H(c, "panadero", 56.4), 0.0, 0.1, 24) }),
  S("pan", { id: "p2_38_push_rock", t0: 57.0, t1: 59.8, tipo: "push", m0: 58.6, escala: "PP", ver: ["panadero"], nota: "nube: \"En realidad, yo quería ser estrella del rock…\" → push-in 46 f y FLASH al entrar en su mente", a: (c) => apunta(P(4.4, -1.3, 1.5), H(c, "panadero", 57.6), 0.1, 0.05, 36), b: (c) => apunta(P(4.4, -1.3, 1.5), H(c, "panadero", 59.4), 0, 0.08, 16) }),
  S("estadio", { id: "p2_39_estadio_PG", t0: 59.8, t1: 61.2, tipo: "deriva", escala: "PG", ver: ["rock"], deriva: { zoom: 0.02 }, nota: "ESTADIO lleno: el Panadero en el escenario con su guitarra-barra", a: { pos: A(0, 4.6, 12.5), at: A(0, 2.3, 0), fov: 40 } }),
  S("estadio", { id: "p2_40_rasguea", t0: 61.2, t1: 62.4, tipo: "fijo", escala: "PM", ver: ["rock"], nota: "rasguea a tope, cabeceo de rockero (contrapicado)", a: (c) => encuadra({ p: H(c, "rock", 61.8), yaw: 22, pitch: -8, fov: 40, dist: 2.7, sx: 0, sy: 0.15 }) }),
  S("estadio", { id: "p2_41_harina", t0: 62.4, t1: 63.4, tipo: "fijo", escala: "inserto", sacudida: [{ t: 62.4, amp: 0.012, f: 10 }], nota: "¡explosión de harina! (confeti)", a: (c) => apunta(A(1.6, 2.2, 2.6), dn(H(c, "rock", 62.8), 0.45), 0, 0.1, 44) }),
  S("estadio", { id: "p2_42_publico", t0: 63.4, t1: 64.6, tipo: "deriva", escala: "PG", deriva: { pan: 0.015 }, ver: ["rock"], nota: "desde detrás: el público enloquece, lluvia de harina", a: { pos: A(-1.0, 3.1, -2.6), at: A(0.6, 2.2, 8), fov: 54 } }),
  S("estadio", { id: "p2_43_salto", t0: 64.6, t1: 66.0, tipo: "zoomBrusco", m0: 64.95, escala: "PP", ver: ["rock"], nota: "salto con las piernas abiertas → zoom brusco a su cara de rock", a: (c) => encuadra({ p: H(c, "rock", 64.6), yaw: 10, pitch: -6, fov: 46, dist: 3.4, sx: 0, sy: 0.1 }), b: (c) => { const q = encuadra({ p: H(c, "rock", 64.6), yaw: 10, pitch: -6, fov: 46, dist: 3.4, sx: 0, sy: 0.1 }); return apunta(q.pos, H(c, "rock", 65.1), 0, 0.1, 20); } }),
  S("estadio", { id: "p2_44_heroe", t0: 66.0, t1: 67.6, tipo: "fijo", escala: "PG", ver: ["rock"], nota: "pose heroica, guitarra arriba, harina por todas partes", a: (c) => apunta(A(-2.4, 1.7, 6.2), H(c, "rock", 66.6), 0.15, -0.05, 40) }),
  S("pan", { id: "p2_45_90cent", t0: 67.6, t1: 69.6, tipo: "fijo", escala: "PP", ver: ["panadero"], nota: "CORTE SECO a la tienda: serio, \"Son 90 céntimos.\"", a: (c) => apunta(P(6.1, -1.5, 1.62), H(c, "panadero", 68.4), 0.0, 0.08, 30) }),
  S("pan", { id: "p2_46_listillo", t0: 69.6, t1: 70.9, tipo: "deriva", escala: "PP", ver: ["nico"], nota: "Nico: sonrisa de listillo", a: (c) => apunta(P(4.35, -3.35, 1.5), H(c, "nico", 70.2), 0.0, 0.12, 26) }),
  S("pan", { id: "p2_47_45", t0: 70.9, t1: 73.3, tipo: "fijo", escala: "PM", ver: ["nico"], nota: "\"¿No serán 45? Es de ayer.\" (desde detrás del mostrador)", a: (c) => apunta(P(4.1, -3.4, 1.6), H(c, "nico", 71.8), -0.15, 0.1, 36) }),
  S("pan", { id: "p2_48_pillado", t0: 73.3, t1: 74.5, tipo: "zoomBrusco", m0: 73.32, escala: "PP", ver: ["panadero"], nota: "¡pillado! zoom brusco a su cara", a: (c) => apunta(P(6.1, -1.5, 1.62), H(c, "panadero", 73.4), 0, 0.05, 40), b: (c) => apunta(P(6.1, -1.5, 1.62), H(c, "panadero", 73.8), 0, 0.1, 15) }),
  S("pan", { id: "p2_49_como_lo_sabe", t0: 74.5, t1: 76.1, tipo: "deriva", escala: "PP", ver: ["panadero"], nota: "nube: \"¡¿Cómo lo sabe?!\"", a: (c) => apunta(P(4.4, -1.3, 1.5), H(c, "panadero", 75.2), 0.12, 0.02, 30) }),
  S("pan", { id: "p2_50_45cent", t0: 76.1, t1: 77.8, tipo: "fijo", escala: "PG", ver: ["panadero"], nota: "\"…45 céntimos.\" (derrotado)", a: (c) => apunta(P(0.7, -0.75, 2.3), mid(H(c, "panadero", 77), H(c, "nico", 77), 0.4), 0, 0.05, 36) }),
  S("pan", { id: "p2_51_monedas", t0: 77.8, t1: 79.4, tipo: "fijo", escala: "inserto", nota: "las monedas en el mármol", a: { pos: P(4.45, -2.05, 1.32), at: P(5.3, -2.52, 0.96), fov: 32 } }),
  S("pan", { id: "p2_52_se_va", t0: 79.4, t1: 81.0, tipo: "fijo", escala: "PG", ver: ["nico"], nota: "se va con la barra bajo el brazo", a: { pos: P(6.55, -3.2, 1.85), at: P(2.0, -0.6, 1.0), fov: 50 } }),
  S("calle", { id: "p2_53_sale", t0: 81.0, t1: 82.4, tipo: "fijo", escala: "PM", ver: ["nico"], nota: "¡DING! sale de la panadería", a: { pos: C(21.3, 11.6, 1.45), at: C(23.9, 14.4, 1.3), fov: 42 } }),
  S("pan", { id: "p2_54_air_guitar", t0: 82.4, t1: 84.2, tipo: "fijo", escala: "PM", ver: ["panadero"], nota: "el Panadero, a solas, un rasgueo con una barra", a: (c) => apunta(P(5.6, -0.9, 1.5), H(c, "panadero", 83.3), 0, 0.0, 40) }),
  S("calle", { id: "p2_55_bocado", t0: 84.2, t1: 86.2, tipo: "seguimiento", escala: "PM", ver: ["nico"], sigue: { rol: "nico", k: 1 }, nota: "por la acera: muerde la barra (crac)", a: (c) => apunta(C(22.3, 17.7, 1.3), H(c, "nico", 84.2), 0, 0.1, 40) }),
  S("calle", { id: "p2_56_hacia_taller", t0: 86.2, t1: 89.0, tipo: "seguimiento", escala: "PG", ver: ["nico"], sigue: { rol: "nico", k: 1 }, nota: "travelling lateral hacia el taller", a: (c) => apunta(C(18.9, 19.6, 1.5), H(c, "nico", 86.2), -0.2, 0.0, 44) }),
  // ===================== ESC. 5 — taller (89–134)
  S("calle", { id: "p2_57_taller_PG", t0: 89.0, t1: 91.2, tipo: "fijo", escala: "PG", ver: ["nico"], nota: "el taller: el Tío trabajando, la bici en la puerta; llega Nico", a: { pos: C(19.4, 21.6, 2.0), at: C(24.6, 26.0, 1.1), fov: 48 } }),
  S("calle", { id: "p2_58_como_nueva", t0: 91.2, t1: 93.8, tipo: "fijo", escala: "OTS", ver: ["tio"], nota: "sale limpiándose las manos: \"¡Nico! Tu bici está como nueva.\"", a: (c) => ots({ front: H(c, "tio", 92.4), back: H(c, "nico", 92.4), side: -1, fov: 32, tras: 1.7, lado: 0.75, alto: 0.12 }) }),
  S("calle", { id: "p2_59_bici_brilla", t0: 93.8, t1: 95.0, tipo: "deriva", escala: "inserto", deriva: { zoom: 0.02 }, nota: "la bici reluce (brillos)", a: { pos: C(22.15, 26.9, 0.85), at: C(23.25, 25.6, 0.45), fov: 38 } }),
  S("calle", { id: "p2_60_ni_idea", t0: 95.0, t1: 96.8, tipo: "fijo", escala: "PM", ver: ["tio"], nota: "nube: \"No tengo ni idea de qué le pasaba…\" (pulgar arriba)", a: (c) => encuadra({ p: H(c, "tio", 95.9), yaw: -62, pitch: 4, fov: 36, dist: 2.1, sx: 0.12, sy: 0.05 }) }),
  S("calle", { id: "p2_61_aceite", t0: 96.8, t1: 98.6, tipo: "fijo", escala: "PM", ver: ["tio"], nota: "\"…Le he dado aceite a todo.\" — gotea aceite (contrapicado desde la bici)", a: (c) => apunta(C(22.95, 25.15, 0.5), H(c, "tio", 97.7), 0.15, 0.05, 46) }),
  S("calle", { id: "p2_62_duda", t0: 98.6, t1: 99.9, tipo: "deriva", escala: "PP", ver: ["nico"], nota: "Nico, poco convencido", a: (c) => encuadra({ p: H(c, "nico", 99.2), yaw: 62, pitch: 3, fov: 34, dist: 1.5, sx: -0.1, sy: 0.12 }) }),
  S("calle", { id: "p2_63_se_monta", t0: 99.9, t1: 101.8, tipo: "fijo", escala: "PG", ver: ["nico"], nota: "deja la barra en la cesta y se monta", a: (c) => apunta(C(19.9, 24.3, 1.25), C(23.0, 25.3, 0.75), 0, 0.05, 42) }),
  S("calle", { id: "p2_64_pedalea", t0: 101.8, t1: 103.0, tipo: "fijo", escala: "PM", ver: ["nico"], nota: "pedalea dos metros…", a: (c) => apunta(C(22.9, 20.6, 1.0), C(23.25, 24.2, 0.75), 0, 0.05, 42) }),
  S("calle", { id: "p2_65_clonc", t0: 103.0, t1: 104.2, tipo: "zoomBrusco", m0: 103.25, escala: "inserto", nota: "¡CLONC! la cadena al suelo → zoom brusco", a: { pos: C(21.95, 22.85, 0.9), at: C(23.3, 23.8, 0.05), fov: 40 }, b: { pos: C(21.95, 22.85, 0.9), at: C(23.3, 23.8, 0.05), fov: 14 } }),
  S("calle", { id: "p2_66_quieto", t0: 104.2, t1: 105.7, tipo: "deriva", escala: "PP", ver: ["nico"], deriva: { zoom: 0.018 }, nota: "Nico, inmóvil en la bici", a: (c) => encuadra({ p: H(c, "nico", 104.9), yaw: -8, pitch: 2, fov: 34, dist: 1.6, sx: 0, sy: 0.12 }) }),
  S("calle", { id: "p2_67_normal", t0: 105.7, t1: 108.0, tipo: "fijo", escala: "PM", ver: ["tio"], nota: "\"¡Eso es normal! Es… el rodaje.\" (risa nerviosa)", a: (c) => apunta(C(22.6, 22.0, 1.5), H(c, "tio", 106.9), 0.1, 0.08, 38) }),
  S("calle", { id: "p2_68_que_no_caiga", t0: 108.0, t1: 110.45, tipo: "deriva", escala: "PP", ver: ["tio"], nota: "nube: \"Que no se caiga, que no se caiga.\" (dedos cruzados)", a: (c) => encuadra({ p: H(c, "tio", 109.1), yaw: -118, pitch: 4, fov: 32, dist: 1.6, sx: 0.1, sy: 0.08 }) }),
  S("calle", { id: "p2_69_pedal", t0: 110.45, t1: 111.4, tipo: "fijo", escala: "inserto", nota: "¡CLINC! se cae el pedal", a: { pos: C(22.2, 22.6, 0.4), at: C(23.2, 23.5, 0.12), fov: 36 } }),
  S("calle", { id: "p2_70_miradas", t0: 111.4, t1: 112.6, tipo: "fijo", escala: "PM", ver: ["nico", "tio"], nota: "el Tío, helado; Nico gira la cabeza despacio hacia él", a: (c) => apunta(C(20.2, 23.9, 1.4), mid(H(c, "nico", 112), H(c, "tio", 112)), 0, 0.05, 40) }),
  S("calle", { id: "p2_71_a_mano", t0: 112.6, t1: 114.2, tipo: "fijo", escala: "PG", ver: ["nico"], nota: "se baja y se lleva la bici de la mano; el Tío dice adiós flojito", a: { pos: C(21.8, 18.6, 1.8), at: C(23.4, 23.4, 0.9), fov: 44 } }),
  S("calle", { id: "p2_72_vuelve", t0: 114.2, t1: 116.8, tipo: "seguimiento", escala: "PM", ver: ["nico"], sigue: { rol: "nico", k: 1 }, nota: "vuelve a casa empujando la bici; la Tía se acerca por la acera", a: (c) => apunta(C(23.0, 19.6, 1.35), H(c, "nico", 114.2), 0.1, 0.1, 40) }),
  S("calle", { id: "p2_73_tia_gas", t0: 116.8, t1: 119.4, tipo: "fijo", escala: "PM", ver: ["tia", "nico"], nota: "la Tía pasa: nube pequeña \"¿Habré cerrado el gas?\"", a: (c) => apunta(C(18.3, 19.0, 1.55), mid(H(c, "nico", 118), H(c, "tia", 118)), 0, 0.05, 36) }),
  S("calle", { id: "p2_74_lunes", t0: 119.4, t1: 121.8, tipo: "fijo", escala: "OTS", ver: ["panadero_puerta"], nota: "el Panadero en su puerta: \"Odio los lunes.\"", a: (c) => apunta(C(22.9, 22.2, 1.6), H(c, "panadero_puerta", 120.5), 0.15, 0.05, 32) }),
  S("calle", { id: "p2_75_perro", t0: 121.8, t1: 124.0, tipo: "deriva", escala: "PG", deriva: { zoom: 0.02 }, ver: ["vecina_fondo"], nota: "al otro lado de la calle, la Vecina: \"¿Ese perro me mira?\"", a: (c) => apunta(C(22.2, 17.8, 1.45), H(c, "vecina_fondo", 123), 0, 0, 16) }),
  S("calle", { id: "p2_76_mas_voces", t0: 124.0, t1: 126.2, tipo: "fijo", escala: "PM", ver: ["nico"], nota: "más y más voces: Nico mira a todas partes", a: (c) => encuadra({ p: H(c, "nico", 125), yaw: 8, pitch: 4, fov: 42, dist: 2.3, sx: 0, sy: 0.05 }) }),
  S("calle", { id: "p2_77_orejas", t0: 126.2, t1: 128.6, tipo: "push", m0: 126.4, escala: "PP", ver: ["nico"], nota: "se tapa las orejas (no sirve: son pensamientos) — push-in", a: (c) => encuadra({ p: H(c, "nico", 126.6), yaw: -10, pitch: 4, fov: 44, dist: 2.2, sx: 0, sy: 0.05 }), b: (c) => encuadra({ p: H(c, "nico", 127.4), yaw: -10, pitch: 4, fov: 27, dist: 2.2, sx: 0, sy: 0.1 }) }),
  S("calle", { id: "p2_78_calle_nubes", t0: 128.6, t1: 130.8, tipo: "deriva", escala: "PG", deriva: { zoom: 0.02 }, ver: ["nico"], nota: "la calle llena de pensamientos", a: { pos: C(18.2, 11.5, 5.4), at: C(22.6, 17.5, 1.0), fov: 50 } }),
  S("calle", { id: "p2_79_agobio", t0: 130.8, t1: 134.0, tipo: "zoomBrusco", m0: 131.0, escala: "PP", ver: ["nico"], nota: "zoom brusco a su cara agobiada (sigue en la parte 3)", a: (c) => encuadra({ p: H(c, "nico", 131.5), yaw: 12, pitch: 4, fov: 40, dist: 2.0, sx: 0, sy: 0.08 }), b: (c) => { const q = encuadra({ p: H(c, "nico", 131.5), yaw: 12, pitch: 4, fov: 40, dist: 2.0, sx: 0, sy: 0.08 }); return apunta(q.pos, H(c, "nico", 131.5), 0, 0.12, 19); } }),
];
export const EVENTS: ShotEvent[] = [{ t: 59.8, tipo: "flash", on: 1, off: 12, peak: 0.88 }];
export const T_SHOTS = 134.0;
const bx = (a: V3, b: V3, nombre: string): Box => ({ nombre, min: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], max: [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])] });
/** cajas de vista: calle (fuera de las fachadas), interior de la panadería, taller y estadio (lado +z) */
export const CAJAS: Box[] = [bx(C(6.7, -12, 0.1), C(24.0, 34, 8), "calle"), bx(P(0.15, -0.05, 0.4), P(6.9, -4.5, 2.9), "panaderia"), bx(C(24.3, 21.9, 0.2), C(33, 33.9, 3.4), "taller"), bx(A(-6, 1.2, -4), A(6, 15, 17), "estadio")];
export const ALLOW_CLOSE = [{ rol: "panadero", t0: 59.5, t1: 59.8 }];
export const SHOTLIST = new ShotList(SHOTS, headOf, EVENTS);
export const setAt = (t: number): SetK => (SHOTS[SHOTLIST.index(t)] as ShotP2).set;
export const camAtP2 = (t: number, ref = t) => SHOTLIST.at(t, ref);
export const camAtMente = camAtP2;
export const CUTS = SHOTLIST.cuts();
export const BUBBLE_UP = 0.36;
export const anchorOf = (l: Line, t: number): V3 => { const hd = headOf(ROLE_OF[l.who]?.(t) ?? "", t); if (hd) return [hd[0], hd[1] + BUBBLE_UP, hd[2]]; return lineAt(l, t); };
void LINES;
