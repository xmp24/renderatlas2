// Capa 5 People — herramientas de actuación según referencia/RECETAS.md (valores medidos en el vídeo de referencia, pasados a 60 fps).
// Todo es función pura del tiempo (la auditoría y los stills evalúan fotogramas sueltos).
export const F = 1 / 60;   // un fotograma a 60 fps, en segundos

// ---------------------------------------------------------------- curvas (cubic-bezier como en CSS) — RECETAS §7
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (s: number) => ((ax * s + bx) * s + cx) * s, Y = (s: number) => ((ay * s + by) * s + cy) * s;
  const dX = (s: number) => (3 * ax * s + 2 * bx) * s + cx;
  return (t: number) => { if (t <= 0) return 0; if (t >= 1) return 1; let s = t; for (let i = 0; i < 8; i++) { const e = X(s) - t, d = dX(s); if (Math.abs(e) < 1e-5 || !d) break; s -= e / d; } return Y(Math.min(1, Math.max(0, s))); };
}
export const EASE = {
  lin: (t: number) => Math.min(1, Math.max(0, t)),
  io: (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); },          // pausado (Abuela)
  sine: (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t))),
  out: bezier(0.2, 0.6, 0.35, 1),            // revelar / frenar
  in: bezier(0.55, 0, 1, 1),                 // acelera (crash)
  gesto: bezier(0.3, 0, 0.2, 1.1),           // levantar brazo / señalar: overshoot 5–10 % (RECETAS §4 Gestos)
  llegada: bezier(0.1, 0.7, 0.3, 1),
  snap: bezier(0.2, 0.9, 0.3, 1.15),         // tarjeta / gesto seco con rebote
};
export type EaseName = keyof typeof EASE;

/** claves [t, valor, curva del tramo que LLEGA a esta clave]; antes de la primera y después de la última, valor fijo */
export type Key = [number, number, EaseName?];
export function kf(t: number, keys: Key[]): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i]; if (t <= t1) { const [t0, v0] = keys[i - 1]; const u = (t - t0) / Math.max(1e-6, t1 - t0); return v0 + (v1 - v0) * EASE[e ?? "io"](u); }
  }
  return keys[keys.length - 1][1];
}
/** lo mismo para vectores: claves [t, [v...], curva] */
export type KeyV = [number, number[], EaseName?];
export function kfv(t: number, keys: KeyV[]): number[] {
  const n = keys[0][1].length; const out: number[] = [];
  for (let j = 0; j < n; j++) out.push(kf(t, keys.map(([tt, v, e]) => [tt, v[j], e] as Key)));
  return out;
}

// ---------------------------------------------------------------- ojos
const hh = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** parpadeo (0 abierto … 1 cerrado) que empieza en t0. normal: cierre 3 f + abre 4 f; lento "chulesco": 7 + 10 + 9 f */
export const blinkShape = (t: number, t0: number, slow = false) => {
  const [c, h, o] = slow ? [7, 10, 9] : [3, 0, 4]; const f = (t - t0) * 60;
  if (f < 0 || f > c + h + o) return 0; return f < c ? f / c : f < c + h ? 1 : 1 - (f - c - h) / o;
};
/** parpadeos automáticos cada `min`–`max` s (semilla por personaje) + parpadeos forzados (lista de [t, lento?]) */
export function blinks(t: number, seed: number, min: number, max: number, forced: [number, boolean?][] = [], slowEvery = 0): number {
  let b = 0;
  let tb = hh(seed) * min;
  for (let n = 0; tb < t + 0.5 && n < 400; n++) { const slow = slowEvery > 0 && n % slowEvery === slowEvery - 1; b = Math.max(b, blinkShape(t, tb, slow)); tb += min + (max - min) * hh(seed * 7 + n); }
  for (const [tf, slow] of forced) b = Math.max(b, blinkShape(t, tf, !!slow));
  return b;
}

// ---------------------------------------------------------------- caras por sustitución (RECETAS §4 Cara)
export type Face = { eyes?: number; brow?: number; browTilt?: number; mouth?: number; look?: [number, number] };
/** cambios de cara: [t, cara, modo]. "pop" = sustitución instantánea (1 f); "blink" = los ojos cierran 5 f, la cara cambia
 *  cerrada y abre en 4 f (total ≈ 9 f, el cambio queda escondido en el parpadeo). Devuelve la cara y el cierre extra de ojos. */
export type FaceKey = [number, Face, ("pop" | "blink")?];
export function faceAt(t: number, keys: FaceKey[]): { face: Face; close: number } {
  let face: Face = {}; let close = 0;
  for (const [tk, f, mode] of keys) {
    if (t >= tk) face = { ...face, ...f };
    if (mode === "blink") { const d = (t - tk) * 60; if (d > -5 && d < 0) close = Math.max(close, (d + 5) / 5); else if (d >= 0 && d < 4) close = Math.max(close, 1 - d / 4); }
  }
  return { face, close };
}
/** mirada que salta entre objetivos (pupilas de reojo en 5 f, ease-out): [t, [x, y]] */
export function lookAt(t: number, keys: [number, [number, number]][]): [number, number] {
  let cur: [number, number] = keys.length ? keys[0][1] : [0, 0];
  for (let i = 0; i < keys.length; i++) {
    const [tk, v] = keys[i]; if (t < tk) break;
    const prev = i > 0 ? keys[i - 1][1] : v; const u = EASE.out((t - tk) * 12);   // 5 f
    cur = [prev[0] + (v[0] - prev[0]) * u, prev[1] + (v[1] - prev[1]) * u];
  }
  return cur;
}

// ---------------------------------------------------------------- boca al hablar: cambia de forma cada 5 f (= "en doses" a 25 fps)
const MOUTHS = [0.6, 1.0, 0.0, 0.85, 0.55, 1.0, 0.7, 0.0];
export function talk(t: number, a: number, b: number, seed = 0): number {
  if (t < a || t > b) return 0; const k = Math.floor((t - a) * 12); return MOUTHS[(k + seed * 3) % MOUTHS.length];
}

// ---------------------------------------------------------------- respiración / idle (nunca congelado del todo)
/** idle: periodo `per` s, torso ±`lean`°, cabeza ±`head`° (RECETAS: periodo 60 f, bob ±0,5 %, torso ±1°) */
export const idle = (t: number, seed: number, per = 1.0, lean = 1, head = 2) => {
  const w = (2 * Math.PI) / per;
  return { lean: Math.sin(t * w + seed) * lean, head: [Math.sin(t * w * 0.5 + seed * 2) * head * 0.6, Math.sin(t * w * 0.31 + seed * 3) * head, Math.sin(t * w * 0.43 + seed) * head * 0.5] as [number, number, number],
    armL: [Math.sin(t * w + seed) * 1.5, 0] as [number, number], armR: [Math.sin(t * w + seed + 0.4) * 1.5, 0] as [number, number] };
};
/** temblor nervioso (grados) */
export const shake = (t: number, amp: number, hz = 14, seed = 0) => amp * (Math.sin(t * hz * 6.283 + seed) * 0.7 + Math.sin(t * hz * 2.31 * 6.283 + seed * 3) * 0.3);
/** ventana 0→1→0 con entrada/salida suaves */
export const win = (t: number, a: number, b: number, fi = 0.2, fo = 0.2, e: EaseName = "io") => Math.min(EASE[e]((t - a) / fi), 1 - EASE[e]((t - (b - fo)) / fo));
