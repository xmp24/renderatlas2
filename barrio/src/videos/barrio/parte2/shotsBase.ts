// Copia de ../shots.ts (con "peak" del flash) para que la parte 2 no dependa de la versión del repo de render.
// CAPA 7 CAMERA — cámara POR PLANO (referencia/RECETAS.md §0–§3, BIBLIA_ANIMACION.md (a)/(b)/(e)).
// Una pista por plano y CORTES SECOS entre planos: nada se interpola ni se filtra a través de un corte.
//   fijo        cámara quieta todo el plano (≈ 62 % del tiempo en la referencia)
//   deriva      "respiración" lineal: zoom 1,4 %/s (FOV × 0,986 por s) o paneo lento; 60 % hacia dentro (≈ 27 %)
//   paneo/push/pull   movimiento rápido ease-in-out SIN rebote (pico a mitad, llega parada): 34 / 46 / 30 f60
//   zoomBrusco  crash zoom a detalle: 19 f60, ease-in puro + parada seca, luego hold ≥ 30 f
//   seguimiento la mira (y opcionalmente la cámara) siguen a un rol, con suavizado causal DENTRO del plano
// Transiciones especiales (flash blanco 5 + 12 f60, temblor de impacto…) = EVENTOS, no curvas de cámara.
// Sin dependencias del episodio: la posición de las cabezas llega por un HeadFn que da el episodio (shotsMente.ts).
export type V3 = [number, number, number];
export type Bez = [number, number, number, number];
export type CamPose = { pos: V3; at: V3; fov: number; roll?: number };
export type CamOut = { pos: V3; at: V3; fov: number; roll: number; cutIndex: number; shot: Shot; tipo: ShotType; moving: boolean };
export type ShotType = "fijo" | "deriva" | "paneo" | "push" | "pull" | "zoomBrusco" | "seguimiento";
/** cabeza (centro, coordenadas de mundo) de un rol en t; null si no está en escena */
export type HeadFn = (rol: string, t: number) => V3 | null;
type Lazy<T> = T | ((ctx: Ctx) => T);
export type Ctx = { head: HeadFn; t0: number; t1: number };

export type Shot = {
  id: string; t0: number; t1: number; tipo: ShotType;
  /** escala del plano (solo etiqueta para el storyboard y las estadísticas) */
  escala?: "PG" | "PM" | "PMC" | "PP" | "PPP" | "OTS" | "inserto" | "2D";
  /** pose de inicio (o función perezosa: se resuelve UNA vez, con las cabezas reales, y se memoriza) */
  a: Lazy<CamPose>;
  /** pose final de paneo/push/pull/zoomBrusco, o fin de una deriva lineal (si falta, la deriva es zoom 1,4 %/s) */
  b?: Lazy<CamPose>;
  /** inicio del movimiento rápido (s, absoluto) y duración en f60; por defecto empieza con el plano y dura lo de RECETAS */
  m0?: number; mf?: number;
  curva?: Bez;
  /** deriva sin b: velocidad de zoom (fracción/s, + hacia dentro; RECETAS 0,014) y/o paneo (fracción del ancho/s, + a la derecha) */
  deriva?: { zoom?: number; pan?: number; tilt?: number };
  /** seguimiento: rol cuya cabeza se sigue; mantener su posición de pantalla del primer fotograma; mover también la cámara (k 0..1) */
  sigue?: { rol: string; k?: number; suave?: number; off?: V3 };
  /** temblor de impacto (RECETAS §2): amplitud 1,5 % del ancho el primer fotograma, amortiguado exp(−f/4), 8–12 f */
  sacudida?: { t: number; amp?: number; f?: number }[];
  /** roles que deben verse (quien habla/piensa); el verificador lo comprueba por proyección */
  ver?: string[];
  nota?: string;
};
export type ShotEvent = { t: number; tipo: "flash" | "flashFoto"; /** f60 en blanco 100 % y f60 de fundido */ on?: number; off?: number; /** [mundos] opacidad máxima (1 por defecto; < 1 = nunca un fotograma blanco plano) */ peak?: number };

// ------------------------------------------------------------------------------------------ curvas (RECETAS §7, cubic-bezier CSS)
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (s: number) => ((ax * s + bx) * s + cx) * s, Y = (s: number) => ((ay * s + by) * s + cy) * s;
  const dX = (s: number) => (3 * ax * s + 2 * bx) * s + cx;
  return (t: number) => { if (t <= 0) return 0; if (t >= 1) return 1; let s = t; for (let i = 0; i < 8; i++) { const e = X(s) - t, d = dX(s); if (Math.abs(e) < 1e-6 || !d) break; s -= e / d; } s = Math.min(1, Math.max(0, s));
    // bisección de seguridad si Newton no converge (curvas muy planas al inicio, p. ej. crash 0.55,0,1,1)
    if (Math.abs(X(s) - t) > 1e-4) { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { s = (lo + hi) / 2; if (X(s) < t) lo = s; else hi = s; } }
    return Y(s); };
}
export const CURVA: Record<string, Bez> = {
  paneo: [0.31, 0.15, 0.67, 0.99], push: [0.41, 0.26, 0.67, 0.99], pull: [0.38, 0.18, 0.6, 1.0],
  crash: [0.55, 0, 1, 1], revelar: [0.2, 0.6, 0.35, 1], llegada: [0.1, 0.7, 0.3, 1], lineal: [0, 0, 1, 1],
};
/** duración por defecto del movimiento (f60) y curva por tipo (RECETAS §2) */
export const MOV: Record<string, { f: number; c: Bez }> = {
  paneo: { f: 34, c: CURVA.paneo }, push: { f: 46, c: CURVA.push }, pull: { f: 30, c: CURVA.pull }, zoomBrusco: { f: 19, c: CURVA.crash },
};
export const DERIVA_ZOOM = 0.014;   // 1,4 %/s
const BZ = new Map<string, (t: number) => number>();
const ease = (c: Bez) => { const k = c.join(","); let f = BZ.get(k); if (!f) BZ.set(k, (f = bezier(...c))); return f; };

// ------------------------------------------------------------------------------------------ vectores
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scl = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const dist = (a: V3, b: V3) => len(sub(a, b));
export const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const R2D = 180 / Math.PI, D2R = Math.PI / 180;

/** base de cámara (como three: mira a −Z local, up global +Y): adelante, derecha, arriba */
export function basis(pos: V3, at: V3, roll = 0) {
  const f = norm(sub(at, pos)); let r = cross(f, [0, 1, 0]); if (len(r) < 1e-6) r = [1, 0, 0]; r = norm(r); let u = cross(r, f);
  if (roll) { const c = Math.cos(roll), s = Math.sin(roll); const r2 = add(scl(r, c), scl(u, s)), u2 = add(scl(u, c), scl(r, -s)); r = r2; u = u2; }
  return { f, r, u };
}
/** proyección a NDC (−1..1, y arriba) con la cámara de un CamPose; front = delante del plano cercano */
export function ndc(c: CamPose, p: V3, aspect = 16 / 9) {
  const { f, r, u } = basis(c.pos, c.at, c.roll ?? 0), v = sub(p, c.pos), z = dot(v, f);
  const tv = Math.tan((c.fov * D2R) / 2), th = tv * aspect;
  return { x: dot(v, r) / (z * th), y: dot(v, u) / (z * tv), z, front: z > 0.05 };
}
/** alto del cuadro (m) a la distancia d con FOV vertical fov */
export const frameH = (fov: number, d: number) => 2 * d * Math.tan((fov * D2R) / 2);
/** distancia para que un objeto de alto `h` ocupe la fracción `frac` del alto del cuadro */
export const distFor = (fov: number, h: number, frac: number) => h / (frac * 2 * Math.tan((fov * D2R) / 2));
/** dirección desde el sujeto hacia la cámara: yaw (0 = cámara en +Z mirando −Z, 90 = en +X), pitch (+ = cámara arriba) */
export const dirYP = (yaw: number, pitch: number): V3 => [Math.sin(yaw * D2R) * Math.cos(pitch * D2R), Math.sin(pitch * D2R), Math.cos(yaw * D2R) * Math.cos(pitch * D2R)];
/** canales interpolables: posición, yaw/pitch de la mirada, log distancia a la mira, log tan(fov/2), roll */
const chans = (c: CamPose) => { const d = sub(c.at, c.pos), L = len(d) || 1; return [c.pos[0], c.pos[1], c.pos[2], Math.atan2(d[0], d[2]), Math.asin(d[1] / L), Math.log(L), Math.log(Math.tan((c.fov * D2R) / 2)), c.roll ?? 0]; };
const unchan = (v: number[]): CamPose => { const L = Math.exp(v[5]), cp = Math.cos(v[4]); return { pos: [v[0], v[1], v[2]], at: [v[0] + Math.sin(v[3]) * cp * L, v[1] + Math.sin(v[4]) * L, v[2] + Math.cos(v[3]) * cp * L], fov: 2 * Math.atan(Math.exp(v[6])) * R2D, roll: v[7] }; };
export function mixPose(a: CamPose, b: CamPose, k: number): CamPose {
  const A = chans(a), B = chans(b); let dy = B[3] - A[3]; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; B[3] = A[3] + dy;
  return unchan(A.map((x, i) => x + (B[i] - x) * k));
}

// ------------------------------------------------------------------------------------------ encuadre automático
/**
 * Coloca la cámara para que el punto `p` (cabeza) quede en (sx, sy) NDC — tercios: sx ±0,333; ojos algo por encima del centro: sy ≈ +0,15…+0,3.
 * `yaw/pitch`: de dónde mira la cámara respecto al sujeto (dirYP). Distancia: `dist` o `frac` (alto de la cabeza / alto del cuadro, PP 0,40–0,60)
 * con `headH` (alto de la cabeza, m). Devuelve el CamPose (la mira queda a la distancia del sujeto: deriva/zoom estables).
 */
export function encuadra(o: { p: V3; yaw: number; pitch: number; fov: number; sx?: number; sy?: number; dist?: number; frac?: number; headH?: number; aspect?: number }): CamPose {
  const aspect = o.aspect ?? 16 / 9, d = o.dist ?? distFor(o.fov, o.headH ?? 0.5, o.frac ?? 0.45);
  const pos = add(o.p, scl(dirYP(o.yaw, o.pitch), d));
  return apunta(pos, o.p, o.sx ?? 0, o.sy ?? 0, o.fov, aspect);
}
/** con la cámara en `pos`, gira la mira para que `p` caiga en (sx, sy) NDC; la mira queda a la distancia de p */
export function apunta(pos: V3, p: V3, sx: number, sy: number, fov: number, aspect = 16 / 9): CamPose {
  const tv = Math.tan((fov * D2R) / 2), th = tv * aspect, D = dist(pos, p);
  let f = norm(sub(p, pos));
  for (let i = 0; i < 6; i++) {   // f' tal que p = f' + sx·th·r' + sy·tv·u' (normalizado): punto fijo
    const { r, u } = basis(pos, add(pos, f)); const g = norm(sub(p, pos));
    f = norm(sub(g, add(scl(r, sx * th * dot(g, f)), scl(u, sy * tv * dot(g, f)))));
  }
  return { pos, at: add(pos, scl(f, D)), fov };
}
/** plano de dos: los puntos a y b en (ax, ay) y (bx, by) NDC aprox.; la cámara en la dirección yaw/pitch desde el punto medio */
export function encuadraDos(o: { a: V3; b: V3; yaw: number; pitch: number; fov: number; ancho?: number; sy?: number; aspect?: number; sx?: number }): CamPose {
  const aspect = o.aspect ?? 16 / 9, m = lerp3(o.a, o.b, 0.5), dir = dirYP(o.yaw, o.pitch);
  const { r } = basis(add(m, dir), m); const sep = Math.abs(dot(sub(o.b, o.a), r)) || 0.3;
  const th = Math.tan((o.fov * D2R) / 2) * aspect, d = sep / ((o.ancho ?? 0.62) * th);   // separación = ancho·(semiancho del cuadro)·2/2
  return apunta(add(m, scl(dir, d)), m, o.sx ?? 0, o.sy ?? 0.1, o.fov, aspect);
}
/**
 * Plano por encima del hombro (OTS): cámara detrás de la cabeza `back` (a `tras` m), desplazada `lado` m hacia `side` (+1 = derecha de
 * quien está de espaldas mirando a `front`) y `alto` m por encima; `front` queda en el tercio del mismo lado (sx = side·0,3) y la nuca
 * de `back` entra por el borde contrario. Distancia a la cabeza de espaldas ≥ 0,35 m (con radio 0,27).
 */
export function ots(o: { front: V3; back: V3; side: 1 | -1; fov: number; tras?: number; lado?: number; alto?: number; sx?: number; sy?: number; aspect?: number }): CamPose {
  const d0 = sub(o.front, o.back), dir = norm([d0[0], 0, d0[2]]), right = norm(cross(dir, [0, 1, 0]));
  const pos = add(add(add(o.back, scl(dir, -(o.tras ?? 0.62))), scl(right, o.side * (o.lado ?? 0.34))), [0, o.alto ?? 0.1, 0]);
  return apunta(pos, o.front, o.side * (o.sx ?? 0.3), o.sy ?? 0.12, o.fov, o.aspect ?? 16 / 9);
}
/** Caja de vista (mín, máx) en coordenadas de mundo. */
export type Box = { min: V3; max: V3; nombre?: string };
export const dentro = (p: V3, b: Box, m = 0) => p[0] >= b.min[0] + m && p[0] <= b.max[0] - m && p[1] >= b.min[1] + m && p[1] <= b.max[1] - m && p[2] >= b.min[2] + m && p[2] <= b.max[2] - m;
/** fuerza la cámara dentro de la caja de vista más cercana (con margen); la mira se desplaza igual (encuadre conservado) */
export function enCaja(c: CamPose, cajas: Box[], m = 0.05): CamPose {
  if (cajas.some((b) => dentro(c.pos, b, m))) return c;
  let best: V3 | null = null, bd = Infinity;
  for (const b of cajas) { const q: V3 = [0, 1, 2].map((i) => Math.min(b.max[i] - m, Math.max(b.min[i] + m, c.pos[i]))) as V3; const d = dist(q, c.pos); if (d < bd) { bd = d; best = q; } }
  if (!best) return c; const dlt = sub(best, c.pos); return { ...c, pos: best, at: add(c.at, dlt) };
}
/** aleja la cámara de las cabezas cercanas (distancia mínima 0,35 m, RECETAS / auditor camClear) retrocediendo por su eje de mira */
export function lejosDeCabezas(c: CamPose, heads: V3[], min = 0.35, headR = 0.27): CamPose {
  let pos = c.pos;
  for (let it = 0; it < 12; it++) {
    const near = heads.map((h) => ({ h, d: dist(pos, h) - headR })).filter((x) => x.d < min);
    if (!near.length) break;
    const f = norm(sub(c.at, pos)); pos = sub(pos, scl(f, 0.04));
  }
  return { ...c, pos };
}
/** ¿se cortan los ojos? (ojos ~0,06 m sobre el centro de la cabeza): NDC y de los ojos y del centro dentro de ±lim */
export function ojosEnCuadro(c: CamPose, head: V3, lim = 0.92, aspect = 16 / 9) {
  const e = ndc(c, add(head, [0, 0.06, 0]), aspect), m = ndc(c, head, aspect);
  return e.front && Math.abs(e.x) < lim && Math.abs(e.y) < lim && Math.abs(m.y) < lim;
}

// ------------------------------------------------------------------------------------------ evaluación
const memo = new WeakMap<object, CamPose>();
const resolve = (s: Shot, k: "a" | "b", head: HeadFn): CamPose | undefined => {
  const v = s[k]; if (!v) return undefined; if (typeof v !== "function") return v;
  const key = v as object; let r = memo.get(key); if (!r) { r = (v as (c: Ctx) => CamPose)({ head, t0: s.t0, t1: s.t1 }); memo.set(key, r); } return r;
};
/** pose de una deriva sin b: zoom (FOV) y/o paneo/tilt lineales a partir de a */
function deriva(a: CamPose, s: Shot, dt: number, aspect: number): CamPose {
  const z = s.deriva?.zoom ?? (s.deriva?.pan || s.deriva?.tilt ? 0 : DERIVA_ZOOM), pan = s.deriva?.pan ?? 0, tilt = s.deriva?.tilt ?? 0;
  const fov = 2 * Math.atan(Math.tan((a.fov * D2R) / 2) * Math.pow(1 - z, dt)) * R2D;
  if (!pan && !tilt) return { ...a, fov };
  const { f, r, u } = basis(a.pos, a.at), L = dist(a.pos, a.at), tv = Math.tan((a.fov * D2R) / 2), th = tv * aspect;
  const nf = norm(add(f, add(scl(r, 2 * th * pan * dt), scl(u, 2 * tv * tilt * dt))));
  return { ...a, at: add(a.pos, scl(nf, L)), fov };
}
/** cámara de UN plano en el tiempo t (t ya limitado al plano) */
export function evalShot(s: Shot, t: number, head: HeadFn, aspect = 16 / 9): { c: CamPose; moving: boolean } {
  const a = resolve(s, "a", head)!, b = resolve(s, "b", head), dt = t - s.t0;
  let c: CamPose = a, moving = false;
  switch (s.tipo) {
    case "fijo": c = a; break;
    case "deriva": c = b ? mixPose(a, b, (t - s.t0) / Math.max(1e-3, s.t1 - s.t0)) : deriva(a, s, dt, aspect); break;
    case "paneo": case "push": case "pull": case "zoomBrusco": {
      const M = MOV[s.tipo], m0 = s.m0 ?? s.t0, mf = s.mf ?? M.f, u = (t - m0) / (mf / 60);
      const k = u <= 0 ? 0 : u >= 1 ? 1 : ease(s.curva ?? M.c)(u); moving = u > 0 && u < 1;
      c = mixPose(a, b ?? a, k);
      // deriva opcional antes/después del movimiento (p. ej. push y luego respiración)
      if (s.deriva && u >= 1) c = deriva(c, s, t - (m0 + mf / 60), aspect);
      break; }
    case "seguimiento": {
      const fl = s.sigue!; const h0 = head(fl.rol, s.t0); if (!h0) { c = a; break; }
      // suavizado causal dentro del plano (media de 7 muestras en [t − suave, t], sin salir del plano): determinista por fotograma
      const sv = fl.suave ?? 0.25; let acc: V3 = [0, 0, 0], n = 0;
      for (let i = 0; i < 7; i++) { const tt = Math.max(s.t0, t - (sv * i) / 6); const h = head(fl.rol, tt); if (h) { acc = add(acc, h); n++; } }
      const hm = n ? scl(acc, 1 / n) : h0, d = sub(hm, h0), off = fl.off ?? [0, 0, 0];
      c = { ...a, at: add(add(a.at, d), off), pos: add(a.pos, scl(d, fl.k ?? 0)) };
      if (s.deriva) c = deriva(c, s, dt, aspect);
      break; }
  }
  // temblor de impacto (1,5 % del ancho, exp(−f/4), 8–12 f): desplaza la mira en el plano de la imagen
  for (const q of s.sacudida ?? []) {
    const f = (t - q.t) * 60, F = q.f ?? 10; if (f < 0 || f > F) continue;
    const { r, u } = basis(c.pos, c.at), L = dist(c.pos, c.at), w = 2 * L * Math.tan((c.fov * D2R) / 2) * aspect;
    const A = (q.amp ?? 0.015) * w * Math.exp(-f / 4), ph = Math.floor(f / 2);   // cambia cada 2 f (temblor "a doses")
    const sx = Math.sin(ph * 2.7 + 1.3), sy = Math.cos(ph * 1.9 + 0.4);
    c = { ...c, at: add(c.at, add(scl(r, A * sx), scl(u, A * 0.6 * sy))) }; moving = true;
  }
  return { c, moving };
}
export class ShotList {
  shots: Shot[]; events: ShotEvent[]; head: HeadFn; aspect: number;
  constructor(shots: Shot[], head: HeadFn, events: ShotEvent[] = [], aspect = 16 / 9) {
    this.shots = shots.slice().sort((x, y) => x.t0 - y.t0); this.head = head; this.events = events; this.aspect = aspect;
    for (let i = 1; i < this.shots.length; i++) { const p = this.shots[i - 1], q = this.shots[i]; if (Math.abs(p.t1 - q.t0) > 1e-6) throw new Error(`planos no contiguos: ${p.id} acaba ${p.t1}, ${q.id} empieza ${q.t0}`); }
  }
  get t0() { return this.shots[0].t0; } get t1() { return this.shots[this.shots.length - 1].t1; }
  index(ref: number) { let lo = 0, hi = this.shots.length - 1; if (ref < this.shots[0].t0) return 0; if (ref >= this.shots[hi].t0) return hi; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (this.shots[m].t0 <= ref) lo = m; else hi = m - 1; } return lo; }
  /** cámara en t; `ref` elige el plano (motion blur: t ± 1/60 se evalúa DENTRO del plano de ref → el desenfoque no cruza el corte) */
  at(t: number, ref = t): CamOut {
    const i = this.index(ref), s = this.shots[i], tt = Math.max(s.t0, Math.min(s.t1 - 1e-4, t));
    const { c, moving } = evalShot(s, tt, this.head, this.aspect);
    return { pos: c.pos, at: c.at, fov: c.fov, roll: c.roll ?? 0, cutIndex: i, shot: s, tipo: s.tipo, moving };
  }
  /** tiempos de corte (inicio de cada plano salvo el primero) */
  cuts() { return this.shots.slice(1).map((s) => s.t0); }
  /** intensidad del flash blanco en t (0..1): `on` f60 al 100 % + `off` f60 de fundido ease-out (RECETAS §3: 5 + 12) */
  flash(t: number) {
    let k = 0; for (const e of this.events) { if (e.tipo !== "flash" && e.tipo !== "flashFoto") continue; const f = (t - e.t) * 60, on = e.on ?? 5, off = e.off ?? 12;
      const p = e.peak ?? 1;
      if (f >= 0 && f < on) k = Math.max(k, p); else if (f >= on && f < on + off) { const u = (f - on) / off; k = Math.max(k, p * (1 - u) * (1 - u)); } }
    return k;
  }
}
