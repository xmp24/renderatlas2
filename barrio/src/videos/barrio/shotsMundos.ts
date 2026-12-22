// [mundos] CAPA 7 CAMERA — planos de 37,3–61 s de «¿Y si pudieras leer la mente?» (parte 1): mente de la Hermana (dino en bici), vuelta al salón,
// mente del Abuelo (estadio) y salón final. Mismo sistema que shotsMente.ts (shots.ts: una pista por plano, cortes secos; RECETAS.md).
// Se añaden a SHOTS/EVENTS/CAJAS de shotsMente.ts (solo entradas ≥ 37,3 s). Las cabezas llegan por ctx.head (= headOf de shotsMente).
// Montaje del tramo (23,7 s): 16 planos → 40,5 cortes/min; mediana 81 f60; quieta / deriva / rápido ≈ 62 / 27 / 11 % del tiempo.
// Gag del dino en 5 tiempos: planteamiento (01 PG) → acción (02, dispara) → resultado (03, la hamburguesa viene a cámara) →
//   reacción en primer plano (04 el dino chulo · y al volver, 05 Nico alucinando) → remate (06 la Hermana: "Nada.").
// Gag del Abuelo: planteamiento (09 PG estadio) → acción (10 levanta el cinturón) → resultado (11 zoom brusco a su cara) → hold (12) →
//   corte seco a la realidad (13 pasa la página tan tranquilo) → reacción (14 Nico).
import { Shot, ShotEvent, Box, Ctx, V3, encuadra, encuadraDos, apunta, ots } from "./shots";
import { h, d, a, dinoX } from "./storyMente";
import { riderY } from "./mundos";

const H = (c: Ctx, r: string, t: number): V3 => { const v = c.head(r, t); if (!v) throw new Error(`sin cabeza: ${r} @ ${t}`); return v; };
/** "cabeza" del dino (centro del cráneo, analítico: rider en (dinoX, riderY, 6), frente +x) */
export const dinoHead = (t: number): V3 => d(dinoX(t) + 0.12, riderY(t) + 2.62, 6);
const dinoBody = (t: number): V3 => d(dinoX(t), riderY(t) + 1.55, 6);
const add = (p: V3, q: V3): V3 => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];

export const T_MUNDOS = [37.3, 61.0] as const;
export const SHOTS_MUNDOS: Shot[] = [
  // ===== MENTE DE LA HERMANA: dinosaurio rosa en bici que dispara hamburguesas (37,3–42,3; todas las cámaras en el lado +z del carril)
  { id: "26_dino_PG_entra", t0: 37.3, t1: 38.8, tipo: "fijo", escala: "PG", nota: "planteamiento: el mundo de caramelo; el dino entra en bici por la izquierda (flash de entrada en 37,3)",
    a: { pos: d(-6.5, 2.7, 16.5), at: d(-8.8, 1.7, 6), fov: 36 } },
  { id: "27_dino_dispara", t0: 38.8, t1: 39.55, tipo: "deriva", escala: "PM", nota: "acción: travelling con el dino (a su velocidad); abre la boca y el cañón dispara (38,82 / 39,24)",
    a: () => apunta(add(dinoBody(38.8), [3.4, 0.35, 3.7]), add(dinoBody(38.8), [0.2, 0.25, 0]), 0.08, 0.05, 40),
    b: () => apunta(add(dinoBody(39.55), [3.4, 0.35, 3.7]), add(dinoBody(39.55), [0.2, 0.25, 0]), 0.08, 0.05, 40) },
  { id: "28_hamburguesa_a_camara", t0: 39.55, t1: 40.45, tipo: "fijo", escala: "PM", nota: "resultado: cámara baja por delante; dos hamburguesas vienen a cámara y pasan rozando (llegan 39,72 / 40,14) con el dino detrás",
    a: { pos: d(4.6, 1.25, 9.3), at: d(-1.2, 1.95, 6), fov: 42 } },
  { id: "29_dino_PP_chulo", t0: 40.45, t1: 42.3, tipo: "deriva", escala: "PP", nota: "reacción en primer plano: el dino (ojos a cámara) pedalea y sigue disparando; travelling a su velocidad",
    a: () => apunta(add(dinoHead(40.45), [2.9, 0.0, 2.75]), dinoHead(40.45), -0.14, 0.02, 33),
    b: () => apunta(add(dinoHead(42.3), [2.9, 0.0, 2.75]), dinoHead(42.3), -0.14, 0.02, 33) },
  // ===== SALÓN: vuelta a la realidad (42,3–47,5). Eje Nico–Hermana: cámaras al ESTE (x > 3), como 20–25
  { id: "30_nico_alucina", t0: 42.3, t1: 44.25, tipo: "zoomBrusco", m0: 42.32, escala: "PP", ver: ["nico_s"], nota: "corte seco de vuelta: Nico alucinando → zoom brusco 19 f a su cara + gota; \"Pero… ¿qué te pasa a ti?\"",
    a: (c) => encuadra({ p: H(c, "nico_s", 42.8), yaw: 136, pitch: 4, fov: 40, dist: 1.7, sx: 0.0, sy: 0.1 }),
    b: (c) => { const q = encuadra({ p: H(c, "nico_s", 42.8), yaw: 136, pitch: 4, fov: 40, dist: 1.7, sx: 0.0, sy: 0.1 }); return apunta(q.pos, H(c, "nico_s", 43.2), 0.06, 0.12, 31); } },
  { id: "31_hermana_nada", t0: 44.25, t1: 45.55, tipo: "deriva", deriva: { zoom: 0.014, pan: 0.012 }, escala: "PP", ver: ["hermana"], nota: "remate: \"Nada.\" con sonrisa malvada (PP de 3/4, como 25)",
    a: (c) => encuadra({ p: H(c, "hermana", 44.8), yaw: 52, pitch: 6, fov: 32, dist: 1.75, sx: -0.1, sy: 0.05 }) },
  { id: "32_nico_mira_abuelo", t0: 45.55, t1: 46.45, tipo: "paneo", m0: 45.62, mf: 34, escala: "PM", ver: ["nico_s"], nota: "Nico se levanta, da tres pasitos (1 paso / 12 f) y se gira hacia el Abuelo: paneo 34 f que le acompaña",
    a: (c) => apunta(h(3.75, 1.4, 10.3), H(c, "nico_s", 45.6), 0.05, 0.05, 44), b: (c) => apunta(h(3.75, 1.4, 10.3), H(c, "nico_s", 46.4), -0.12, 0.08, 44) },
  { id: "33_push_abuelo_mente", t0: 46.45, t1: 47.5, tipo: "push", m0: 46.6, escala: "PP", ver: ["abuelo"], nota: "el Abuelo lee tan tranquilo → push-in 46 f a su cabeza y FLASH blanco al entrar en su mente (47,5)",
    a: (c) => encuadra({ p: H(c, "abuelo", 46.9), yaw: -60, pitch: 8, fov: 40, dist: 1.9, sx: 0.12, sy: 0.15 }),
    b: (c) => encuadra({ p: H(c, "abuelo", 47.3), yaw: -60, pitch: 8, fov: 22, dist: 1.9, sx: 0.02, sy: 0.12 }) },
  // ===== MENTE DEL ABUELO: campeón del mundo (47,5–53,5). Todas las cámaras en el lado +z (caja de vista x ±6, y 1,2–15, z −4…17)
  { id: "34_estadio_PG", t0: 47.5, t1: 48.55, tipo: "deriva", deriva: { zoom: 0.014 }, escala: "PG", ver: ["abuelo_arena"], nota: "planteamiento: estadio lleno, el Abuelo en el ring en pose de culturista; el público salta",
    a: { pos: a(0, 5.4, 11.2), at: a(0, 2.1, 0), fov: 36 } },
  { id: "35_abuelo_cinturon", t0: 48.55, t1: 49.75, tipo: "fijo", escala: "PM", ver: ["abuelo_arena"], nota: "acción: levanta el cinturón con las dos manos (48,6–49,1); contrapicado suave desde dentro del ring",
    a: (c) => apunta(a(1.1, 1.5, 2.45), H(c, "abuelo_arena", 49.2), -0.1, -0.12, 46) },
  { id: "36_abuelo_zoom", t0: 49.75, t1: 50.75, tipo: "zoomBrusco", m0: 49.78, escala: "PP", ver: ["abuelo_arena"], nota: "resultado: \"¡…EL ABUELO!\" → zoom brusco 19 f a su cara (ojos visibles) y hold",
    a: (c) => encuadra({ p: H(c, "abuelo_arena", 50.2), yaw: -12, pitch: -6, fov: 42, dist: 2.3, sx: 0.05, sy: 0.12 }),
    b: (c) => { const q = encuadra({ p: H(c, "abuelo_arena", 50.2), yaw: -12, pitch: -6, fov: 42, dist: 2.3, sx: 0.05, sy: 0.12 }); return apunta(q.pos, H(c, "abuelo_arena", 50.3), 0.0, 0.18, 17); } },
  { id: "37_estadio_heroe", t0: 50.75, t1: 53.5, tipo: "fijo", escala: "PG", ver: ["abuelo_arena"], nota: "hold: plano heroico desde la grada baja, confeti, focos barriendo, público en pie",
    a: (c) => apunta(a(-2.3, 2.6, 4.9), H(c, "abuelo_arena", 51.5), 0.15, -0.12, 40) },   // cámara sobre la cuerda alta: la línea a la cara pasa por encima (antes la cuerda le cruzaba la cara)
  // ===== SALÓN: realidad (53,5–61). Eje Nico–Abuelo: cámaras al NORTE del eje (lado +z, como 32–33), Hermana al fondo
  { id: "38_abuelo_pagina", t0: 53.5, t1: 55.2, tipo: "fijo", escala: "PM", ver: ["abuelo"], nota: "corte seco a la realidad: el Abuelo pasa la página (54,2–55,0), tan tranquilo",
    a: (c) => encuadra({ p: H(c, "abuelo", 54.4), yaw: -60, pitch: 10, fov: 40, dist: 2.2, sx: 0.15, sy: 0.12 }) },
  { id: "39_nico_reaccion", t0: 55.2, t1: 56.3, tipo: "deriva", deriva: { zoom: 0.014, pan: -0.01 }, escala: "PP", ver: ["nico_s"], nota: "reacción: Nico, ojos como platos, mira al Abuelo",
    a: (c) => encuadra({ p: H(c, "nico_s", 55.7), yaw: 14, pitch: 4, fov: 36, dist: 1.5, sx: -0.1, sy: 0.2 }) },
  { id: "40_nico_suficiente", t0: 56.3, t1: 58.4, tipo: "fijo", escala: "PM", ver: ["nico_s"], nota: "\"Creo que ya he visto suficiente.\" y echa a andar (57,2) con pasos cómicos de 12 f",
    a: (c) => apunta(h(4.25, 1.55, 10.05), H(c, "nico_s", 56.9), -0.1, 0.1, 44) },   // punch-out en el eje desde 39 (PP → PM, RECETAS §1): Nico de cara al hablar; al irse se aleja de cámara
  { id: "41_nico_se_va", t0: 58.4, t1: 61.0, tipo: "paneo", m0: 59.2, mf: 34, escala: "PG", ver: ["hermana"], nota: "se va del salón: paneo 34 f que le sigue hacia la cocina; la Hermana en el sofá se queda (fin de la parte 1)",
    a: (c) => apunta(h(3.75, 1.65, 10.5), H(c, "nico_s", 58.4), 0.45, 0.03, 46)   /* continuidad 40→41: Nico en el mismo sitio de la pantalla (x ≈ 0,45) */, b: (c) => apunta(h(3.75, 1.65, 10.5), H(c, "nico_s", 60.3), -0.1, 0.0, 46) },   // al ESTE del eje Nico–Hermana (como 30–31)
];
/** flash blanco 5 + 12 f al ENTRAR en la mente del Abuelo (la de la Hermana ya está en shotsMente: 37,3). Las salidas (42,3 y 53,5), cortes secos */
export const EVENTS_MUNDOS: ShotEvent[] = [{ t: 47.5, tipo: "flash", on: 1, off: 12 }]   // 2 f de blanco (on 1 + primer fotograma del fundido) + 12 f de fundido (coordinador: nunca un fotograma entero en blanco plano al inicio del corte);
/** cajas de vista de los mundos (VISTA_CAJAS de tools/configs/{dino,estadio}.json en coordenadas del motor: Blender (x, y, z) → (x, z, −y)) */
export const CAJAS_MUNDOS: Box[] = [
  { nombre: "dino", min: d(-17, 0.8, 8.5), max: d(15, 5.5, 18) },
  { nombre: "estadio", min: a(-6, 1.2, -4), max: a(6, 15, 17) },
];
/** acercamientos buscados (auditor → permitido): push a la cabeza del Abuelo para entrar en su mente (como el de la Hermana) */
export const ALLOW_MUNDOS = [{ rol: "abuelo", t0: 47.2, t1: 47.5 }];
