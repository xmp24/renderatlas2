// Sistema de movimiento reutilizable: claves con suavizado continuo (posición de bolas y cámara).

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const suave = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const entrar = (x: number) => x * x * x; // acelera
export const rebote = (x: number) => {
  // llega, se pasa un poco y vuelve (sensación de peso)
  const c1 = 1.9, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export type Curva = 'suave' | 'entrar' | 'rebote' | 'lineal';
const CURVAS: Record<Curva, (x: number) => number> = {suave, entrar, rebote, lineal: (x) => x};

// Una clave: a partir del instante t, ir hacia v en d segundos con la curva indicada.
export type Clave<V> = {t: number; v: V; d: number; c?: Curva};

const mezclar = (a: number | number[], b: number | number[], p: number): any =>
  Array.isArray(a) ? a.map((x, i) => x + ((b as number[])[i] - x) * p) : (a as number) + ((b as number) - (a as number)) * p;

// Evalúa claves de forma continua: si una clave empieza antes de que acabe la anterior, parte desde donde estaba.
export function evaluar<V extends number | number[]>(claves: Clave<V>[], t: number): V {
  let est: V = claves[0].v;
  for (let i = 1; i < claves.length; i++) {
    const k = claves[i];
    if (t < k.t) break;
    const fin = i + 1 < claves.length ? Math.min(t, claves[i + 1].t) : t;
    const p = clamp((fin - k.t) / Math.max(0.001, k.d));
    est = mezclar(est, k.v, CURVAS[k.c ?? 'suave'](p));
  }
  return est;
}

// Arco de salto: devuelve la altura (positiva hacia arriba) de un salto que empieza en t0 y dura d.
export const salto = (t: number, t0: number, d: number, h: number) => {
  const u = (t - t0) / d;
  return u <= 0 || u >= 1 ? 0 : 4 * h * u * (1 - u);
};

// Pseudoaleatorio determinista.
export const azar = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
