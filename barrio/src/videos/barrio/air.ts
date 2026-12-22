// Capa 6 AIR (cocina, episodio "mente"): atmósfera, aire y partículas. TODO determinista por fotograma (función pura de t):
// sin Math.random, sin estado entre fotogramas → cada trozo del render en GitHub da los mismos píxeles.
//  1) SunShaftEffect: rayo de sol volumétrico por la ventana este. Post-proceso con profundidad: el rayo de cada píxel se recorta
//     con el PRISMA de la ventana (hueco 1,01–2,19 × 1,46–3,54 barrido en la dirección del sol, no niebla global) y se integra hasta
//     la superficie. La oclusión dentro del volumen sale del MAPA DE SOMBRAS del sol → travesaños, montante, cortinas, plantas del
//     alféizar Y los personajes (el Padre cruza el rayo) recortan el haz. Fase Henyey-Greenstein (contraluz). Además: perspectiva
//     aérea suave en la calle vista por la ventana.
//  2) Polvo (Points): motas instanciadas con deriva + movimiento browniano lento (sumas de senos con semilla); brillan sólo donde el
//     mapa de sombras dice que les da el sol (dentro del rayo) con destello suave; muy pocas y tenues fuera del sol.
//  3) Vapor de las dos tazas (Points): columna que asciende con oscilación coherente + curl noise analítico, se disipa.
//  4) Estela: posiciones de manos/pecho de los personajes muestreadas (tabla precalculada a 30 Hz con figuras-sonda) → el vapor y
//     el polvo se apartan y remolinean cuando alguien pasa o mueve la mano cerca.
//  5) Brisa: cortinas que respiran (convección del radiador bajo la ventana), hojas de albahaca/monstera/potus/margaritas con
//     micro-movimiento (desplazamiento de vértices en los materiales de doble cara del atrezzo, acotado por cajas).
//  6) Migas y azúcar de la magdalena (respingo de Nico, 2,50 s): balística cerrada con rebote en el plato.
// Coordenadas: locales de la casa (set_cocina en HOUSE); motor = Blender (x, z, −y). Valores en cocina/06_air/NOTAS.md.
import * as THREE from "three";
import { Effect, EffectAttribute, BlendFunction } from "postprocessing";
import { Uniform } from "three";
import { Figure } from "./cast3d";
import { ROLES } from "./storyMente";

/** parámetros (ajustables por inputProps.air = {...}) */
export const AIR = {
  shaft: 0.04,         // densidad de dispersión del rayo (1/m) ×(fase) — sutil
  shaftSteps: 20,
  haze: [0.62, 0.74, 0.95] as [number, number, number], hazeK: 0.004, hazeL: 0.42,   // perspectiva aérea fuera (color normalizado × nivel, 1/m)
  mote: 0.14,          // brillo de motas en el rayo
  moteAmb: 0.02,       // brillo de motas fuera del sol
  steam: 2.2,          // opacidad del vapor
  steamAmb: [0.11, 0.1, 0.095] as [number, number, number],   // luz ambiente del vapor (lineal, antes de exposición)
  breeze: 1.0,
};
// geometría (coordenadas locales de la casa)
export const WIN = { x: 6.45, y0: 1.01, y1: 2.19, z0: 1.46, z1: 3.54 };
export const CUPS: [number, number, number][] = [[3.46, 0.862, 2.05], [2.94, 0.862, 2.75]];   // centro del borde de la taza (GLB INT_tazas)
export const MUFFIN: [number, number, number] = [3.1995, 0.789, 2.3994];
const T_WAKE = [0, 27.2];   // escena 1 (cocina)

// ------------------------------------------------------------------------------------------ azar con semilla
const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ------------------------------------------------------------------------------------------ estela de los personajes
/** cuerpos que mueven el aire: [rol, nodo, radio de influencia (m), ganancia] */
const BODIES: [string, string, number, number][] = [
  ["nico_k", "mano_R", 0.22, 1.0], ["nico_k", "pecho", 0.45, 1.0], ["abuela", "mano_R", 0.22, 1.0], ["padre", "pecho", 0.5, 1.0], ["padre", "mano_L", 0.25, 0.8],
];
export const NW = 60;               // muestras de estela por fotograma (cuerpos × historia)
const WK = 12, WDT = 0.2;           // 12 muestras cada 0,2 s → 2,4 s de memoria del aire
class WakeTable {
  hz = 30; n = Math.ceil((T_WAKE[1] - T_WAKE[0]) * 30) + 1; data: Float32Array[] = []; ok = false;
  build(house: THREE.Vector3) {
    const probeRoot = new THREE.Group(); const probes = new Map<string, Figure>(); const t0 = performance.now();
    BODIES.forEach(([id, node], b) => {
      const r = ROLES.find((q) => q.id === id); const arr = new Float32Array(this.n * 3).fill(NaN); this.data[b] = arr; if (!r) return;
      let f = probes.get(id); if (!f) { f = new Figure(probeRoot, r.who, r.who === "Hermana" ? 1.6 : 1.65, r.clipY); probes.set(id, f); }
      for (let i = 0; i < this.n; i++) {
        const t = T_WAKE[0] + i / this.hz; if (t < r.t0 || t > r.t1) continue;
        f.show(r.pose(t)); const w = f.world(node); arr[i * 3] = w.x - house.x; arr[i * 3 + 1] = w.y - house.y; arr[i * 3 + 2] = w.z - house.z;
      }
    });
    probeRoot.clear(); this.ok = true;
    console.log(`[air] tabla de estela ${BODIES.length}×${this.n} en ${((performance.now() - t0) / 1000).toFixed(2)} s`);
  }
  at(b: number, t: number, o: THREE.Vector3) {
    const u = (t - T_WAKE[0]) * this.hz, i = Math.floor(u), k = u - i, a = this.data[b];
    if (i < 0 || i + 1 >= this.n || Number.isNaN(a[i * 3]) || Number.isNaN(a[i * 3 + 3])) return false;
    o.set(a[i * 3] + (a[i * 3 + 3] - a[i * 3]) * k, a[i * 3 + 1] + (a[i * 3 + 4] - a[i * 3 + 1]) * k, a[i * 3 + 2] + (a[i * 3 + 5] - a[i * 3 + 2]) * k); return true;
  }
  /** rellena uWP (pos, peso·dt) y uWV (vel, radio) para el tiempo t */
  fill(t: number, P: THREE.Vector4[], V: THREE.Vector4[]) {
    const p = new THREE.Vector3(), q = new THREE.Vector3(); let j = 0;
    for (let b = 0; b < BODIES.length; b++) for (let k = 0; k < WK; k++) {
      const a = k * WDT, ts = t - a, wP = P[j], wV = V[j]; j++;
      wP.set(0, 0, 0, 0); wV.set(0, 0, 0, BODIES[b][2]);
      if (!this.ok || !this.at(b, ts, p) || !this.at(b, ts - 1 / 15, q)) continue;
      const vx = (p.x - q.x) * 15, vy = (p.y - q.y) * 15, vz = (p.z - q.z) * 15;
      // el aire guarda el empujón ~0,5 s y lo suelta suavemente (sin saltos al salir de la ventana de memoria)
      const w = BODIES[b][3] * WDT * Math.exp(-a / 0.55) * (1 - smooth(1.6, 2.35, a));
      wP.set(p.x, p.y, p.z, w); wV.set(vx, vy, vz, BODIES[b][2]);
    }
  }
}
const smooth = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

// ------------------------------------------------------------------------------------------ GLSL común
const GLSL_WAKE = /* glsl */ `
uniform vec4 uWP[${NW}]; uniform vec4 uWV[${NW}];
// desplazamiento del aire por las estelas: empuje en la dirección del movimiento + remolino vertical alrededor del cuerpo
vec3 wake(vec3 p) {
  vec3 d = vec3(0.0);
  for (int i = 0; i < ${NW}; i++) {
    vec4 a = uWP[i]; if (a.w <= 0.0) continue;
    vec4 v = uWV[i]; vec3 r = p - a.xyz; float f = exp(-dot(r, r) / (v.w * v.w));
    float sp = length(v.xyz); if (sp < 0.02) continue;
    vec3 sw = cross(vec3(0.0, 1.0, 0.0), r) / v.w * sp * 0.6 * sign(dot(cross(v.xyz, r), vec3(0.0, 1.0, 0.0)) + 1e-4);
    d += (v.xyz * 0.9 + sw + vec3(0.0, sp * 0.25, 0.0)) * f * a.w;
  }
  return d;
}`;
const GLSL_SUN = /* glsl */ `
uniform sampler2DShadow uShadow; uniform mat4 uShadowM; uniform float uHasShadow;
uniform vec3 uSunDir; uniform vec3 uSunCol;
float sunVis(vec3 pw) {
  if (uHasShadow < 0.5) return 0.0;
  vec4 sc = uShadowM * vec4(pw, 1.0); sc.xyz /= sc.w;
  if (sc.x < 0.0 || sc.y < 0.0 || sc.x > 1.0 || sc.y > 1.0 || sc.z > 1.0) return 0.0;
  return texture(uShadow, vec3(sc.xy, sc.z - 0.0006));
}
float hg(float c, float g) { float g2 = g * g; return (1.0 - g2) / (12.566 * pow(max(1e-4, 1.0 + g2 - 2.0 * g * c), 1.5)); }`;
// curl de un potencial de senos (divergencia nula: volutas sin fuentes ni sumideros)
const GLSL_CURL = /* glsl */ `
vec3 curlS(vec3 p, float t) {
  float ay = 1.7, az = 2.3, bz = 1.9, bx = 2.1, cx = 1.5, cy = 2.7;
  float dAx_dy = ay * cos(ay * p.y + t * 0.9), dAx_dz = az * cos(az * p.z - t * 0.7);
  float dAy_dz = bz * cos(bz * p.z + t * 0.8), dAy_dx = bx * cos(bx * p.x + t * 0.6);
  float dAz_dx = cx * cos(cx * p.x - t * 0.5), dAz_dy = cy * cos(cy * p.y + t * 1.1);
  return vec3(dAz_dy - dAy_dz, dAx_dz - dAz_dx, dAy_dx - dAx_dy) * 0.25;
}`;

// ------------------------------------------------------------------------------------------ 1) rayo volumétrico (post)
const SHAFT_FRAG = /* glsl */ `
uniform mat4 uInvProj; uniform mat4 uCamWorld; uniform vec3 uCamPos; uniform vec3 uHouse;
uniform float uOn; uniform float uDensity; uniform float uT; uniform vec4 uWin; uniform float uWinX;
uniform vec4 uHaze;
${GLSL_SUN}
void slab(inout vec2 tr, float a, float b, float lo, float hi) {
  if (abs(b) < 1e-6) { if (a < lo || a > hi) tr = vec2(1.0, 0.0); return; }
  float t0 = (lo - a) / b, t1 = (hi - a) / b; if (t0 > t1) { float k = t0; t0 = t1; t1 = k; }
  tr.x = max(tr.x, t0); tr.y = min(tr.y, t1);
}
// polvo en suspensión: densidad que deriva despacio (0,5 m de escala) — el haz "respira" sin parpadear
float dustDen(vec3 p) {
  float a = sin(dot(p, vec3(3.1, 1.7, 2.3)) + uT * 0.21) * sin(dot(p, vec3(-1.3, 2.9, 1.1)) * 1.7 - uT * 0.13);
  float b = sin(dot(p, vec3(7.3, -4.1, 5.9)) - uT * 0.37) * 0.5;
  return 0.72 + 0.2 * a + 0.08 * b;
}
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  if (uOn < 0.5) { outputColor = inputColor; return; }
  vec4 vp = uInvProj * vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0); vp /= vp.w;
  vec3 wp = (uCamWorld * vec4(vp.xyz, 1.0)).xyz;
  vec3 O = uCamPos - uHouse, P = wp - uHouse, D = P - O; float tmax = length(D); D /= max(tmax, 1e-5);
  bool sky = depth >= 0.99999; if (sky) tmax = 80.0;
  vec3 col = inputColor.rgb;
  // perspectiva aérea: sólo lo que está fuera de la fachada (x > 6,64), en función de los metros recorridos fuera
  if (!sky && P.x > 6.64 && O.x < 6.64) {
    float dOut = tmax * clamp((P.x - 6.64) / max(P.x - O.x, 1e-3), 0.0, 1.0);
    float hz = (1.0 - exp(-dOut * uHaze.w));
    col = mix(col, uHaze.rgb, hz);
  }
  // prisma del rayo: s = distancia recorrida desde el plano de la ventana; Q = punto de entrada en ese plano
  vec3 d = uSunDir;
  float s0 = (uWinX - O.x) / d.x, s1 = -D.x / d.x;
  float y0 = O.y + s0 * d.y, y1 = D.y + s1 * d.y, z0 = O.z + s0 * d.z, z1 = D.z + s1 * d.z;
  vec2 tr = vec2(0.0, tmax);
  slab(tr, s0, s1, 0.0, 6.8); slab(tr, y0, y1, uWin.x - 0.03, uWin.y + 0.03); slab(tr, z0, z1, uWin.z - 0.03, uWin.w + 0.03);
  if (tr.y > tr.x) {
    float dt = (tr.y - tr.x) / float(STEPS);
    float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));   // IGN fijo (estable entre fotogramas)
    float L = 0.0;
    for (int i = 0; i < STEPS; i++) {
      float tau = tr.x + (float(i) + j) * dt; vec3 p = O + tau * D; float s = s0 + tau * s1;
      float vis = sunVis(p + uHouse); if (vis <= 0.0) continue;
      // más polvo cerca de la ventana (convección del radiador), se apaga suave al entrar y hacia el fondo; nunca en la cara de la cámara
      float w = smoothstep(0.0, 0.18, s) * (1.0 - 0.45 * smoothstep(0.8, 5.5, s)) * smoothstep(0.12, 0.7, tau);
      L += vis * w * dustDen(p) * dt;
    }
    // QA capa 6: el suelo isótropo 0,12 lavaba los planos de espaldas al sol con la cámara dentro del haz (negros p5 29→74 a 16,8 s);
    // 0,035 + 0,9·HG: de espaldas ≈ 1/3 de antes; a contraluz el lóbulo delantero compensa la saturación del recorrido
    float ph = 0.035 + 0.9 * hg(dot(D, d), 0.5);
    // QA capa 6: saturación suave del recorrido iluminado. Con la cámara DENTRO del haz mirando a lo largo de él (16,8 / 20,6 s) se integraban
    // 3–4 m de polvo y el velo lavaba el plano; de lado o a contraluz el recorrido es < 1 m y apenas cambia.
    L = 0.8 * (1.0 - exp(-L / 0.8));
    col += uSunCol * (ph * uDensity * L);
  }
  outputColor = vec4(col, inputColor.a);
}`;

export class SunShaftEffect extends Effect {
  constructor(steps = AIR.shaftSteps) {
    super("SunShaftEffect", SHAFT_FRAG, {
      blendFunction: BlendFunction.NORMAL, attributes: EffectAttribute.DEPTH, defines: new Map([["STEPS", String(steps)]]),
      uniforms: new Map<string, Uniform>([
        ["uInvProj", new Uniform(new THREE.Matrix4())], ["uCamWorld", new Uniform(new THREE.Matrix4())], ["uCamPos", new Uniform(new THREE.Vector3())],
        ["uHouse", new Uniform(new THREE.Vector3())], ["uOn", new Uniform(0)], ["uDensity", new Uniform(AIR.shaft)], ["uT", new Uniform(0)],
        ["uWin", new Uniform(new THREE.Vector4(WIN.y0, WIN.y1, WIN.z0, WIN.z1))], ["uWinX", new Uniform(WIN.x)], ["uHaze", new Uniform(new THREE.Vector4())],
        ["uShadow", new Uniform(null)], ["uShadowM", new Uniform(new THREE.Matrix4())], ["uHasShadow", new Uniform(0)],
        ["uSunDir", new Uniform(new THREE.Vector3(1, 0, 0))], ["uSunCol", new Uniform(new THREE.Vector3())],
      ]),
    });
  }
  private sun: THREE.DirectionalLight | null = null;
  setFrame(cam: THREE.PerspectiveCamera, air: Air | null, on: boolean, t: number) {
    const U = this.uniforms; U.get("uOn")!.value = on && !!air ? 1 : 0; if (!air) return;
    U.get("uInvProj")!.value.copy(cam.projectionMatrixInverse); U.get("uCamWorld")!.value.copy(cam.matrixWorld);
    U.get("uCamPos")!.value.setFromMatrixPosition(cam.matrixWorld); U.get("uHouse")!.value.copy(air.house); U.get("uT")!.value = t;
    U.get("uDensity")!.value = AIR.shaft; U.get("uSunDir")!.value.copy(air.sunDir); U.get("uSunCol")!.value.copy(air.sunCol);
    U.get("uHaze")!.value.set(AIR.haze[0] * AIR.hazeL, AIR.haze[1] * AIR.hazeL, AIR.haze[2] * AIR.hazeL, AIR.hazeK);
    this.sun = air.sun;
  }
  // el mapa de sombras existe ya cuando corre el pase de efectos (el RenderPass acaba de dibujar la escena)
  update() { const s = this.sun?.shadow; const tex = (s?.map as any)?.depthTexture ?? null; this.uniforms.get("uShadow")!.value = tex; this.uniforms.get("uHasShadow")!.value = tex ? 1 : 0; if (s) this.uniforms.get("uShadowM")!.value.copy(s.matrix); }
}

// ------------------------------------------------------------------------------------------ 2) polvo y 3) vapor (Points en GPU)
const MOTE_VS = /* glsl */ `
attribute vec4 aSeed; attribute vec4 aSeed2;
uniform float uT; uniform vec3 uBoxMin; uniform vec3 uBoxMax; uniform float uPxPerM; uniform float uK; uniform float uAmb; uniform vec3 uCamL;
${GLSL_WAKE}
${GLSL_SUN}
varying vec3 vCol; varying float vA;
void main() {
  vec3 sz = uBoxMax - uBoxMin;
  // deriva lenta del aire de la cocina (+ corriente ascendente cerca de la ventana: radiador debajo)
  vec3 base = aSeed.xyz * sz;
  vec3 drift = vec3(-0.006, 0.0025, 0.004) * uT;
  vec3 q = mod(base + drift, sz);
  vec3 p = uBoxMin + q;
  float up = smoothstep(5.4, 6.35, p.x);
  p.y += up * 0.018 * sin(uT * 0.21 + aSeed2.x * 6.28);
  // browniano: 3 octavas de senos con fase y frecuencia por mota (2–4 cm, muy lento)
  vec3 ph = aSeed2.xyz * 6.2832; float f = 0.6 + aSeed.w;
  p += vec3(sin(uT * 0.31 * f + ph.x), sin(uT * 0.27 * f + ph.y), sin(uT * 0.35 * f + ph.z)) * 0.022;
  p += vec3(sin(uT * 0.83 * f + ph.y * 1.3), sin(uT * 0.71 * f + ph.z * 1.7), sin(uT * 0.9 * f + ph.x * 1.1)) * 0.009;
  p += vec3(sin(uT * 2.1 * f + ph.z * 2.1), sin(uT * 1.9 * f + ph.x * 2.3), sin(uT * 2.3 * f + ph.y * 1.9)) * 0.0025;
  p += wake(p);
  // borde de la caja: fundido (la vuelta del módulo no se ve)
  vec3 e = min(q, sz - q); float edge = smoothstep(0.0, 0.12, min(e.x, min(e.y, e.z)));
  vec4 wp = modelMatrix * vec4(p, 1.0); vec4 mv = viewMatrix * wp;
  vec3 V = normalize(p - uCamL);
  float vis = sunVis(wp.xyz);
  float glint = 0.55 + 0.45 * pow(0.5 + 0.5 * sin(uT * (2.0 + 5.0 * aSeed2.y) + ph.x * 3.0), 3.0);   // la mota gira: destello suave
  float ph2 = mix(hg(dot(V, uSunDir), 0.7), 0.0796, 0.3);
  vec3 c = uSunCol * (vis * ph2 * glint * uK) + vec3(1.0, 0.92, 0.82) * uAmb;
  float dist = -mv.z; float diam = (0.00025 + 0.0006 * aSeed2.y) * uPxPerM / max(dist, 0.05);   // tamaño real 0,25–0,85 mm en píxeles
  float disp = max(diam, 1.8); float coc = clamp((0.55 - dist) / 0.4, 0.0, 1.0) * 7.0; disp = max(disp, coc * aSeed2.y);   // muy cerca: desenfocada
  float energy = (diam * diam) / (disp * disp) * 9.0;
  vCol = c * energy * edge; vA = 1.0;
  float lum = dot(vCol, vec3(0.3, 0.6, 0.1));
  gl_PointSize = lum < 0.0008 || dist < 0.12 ? 0.0 : disp * 2.0;   // apagada: no se rasteriza
  gl_Position = projectionMatrix * mv;
}`;
const MOTE_FS = /* glsl */ `
varying vec3 vCol; varying float vA;
void main() { vec2 c = gl_PointCoord * 2.0 - 1.0; float r2 = dot(c, c); if (r2 > 1.0) discard; float a = exp(-r2 * 4.0); gl_FragColor = vec4(vCol * a, 1.0); }`;

const STEAM_VS = /* glsl */ `
attribute vec4 aSeed; attribute float aCup;
uniform float uT; uniform vec3 uCup0; uniform vec3 uCup1; uniform float uPxPerM; uniform float uK; uniform vec3 uAmb; uniform vec3 uCamL;
${GLSL_WAKE}
${GLSL_SUN}
${GLSL_CURL}
varying vec3 vCol; varying float vA; varying vec2 vSeed;
void main() {
  vec3 cup = aCup < 0.5 ? uCup0 : uCup1; float cph = aCup * 2.7;
  float L = 2.3 + 0.9 * aSeed.w; float age = fract(uT / L + aSeed.x);
  float hh = 0.30 * pow(age, 0.78);                                   // sube rápido al salir y se frena
  float ang = aSeed.y * 6.2832, rr = sqrt(aSeed.z);
  float spread = 0.022 * (1.0 - 0.45 * smoothstep(0.0, 0.25, age)) + 0.09 * age * age;   // se estrecha al salir y se abre al disiparse
  vec3 p = cup + vec3(cos(ang) * rr * spread, 0.004 + hh, sin(ang) * rr * spread);
  // la columna entera ondula (todas las partículas a la misma altura se mueven igual → volutas continuas)
  float A = 0.004 + 0.11 * hh * hh;
  p.x += A * sin(16.0 * hh - 2.1 * uT + cph) + 0.4 * A * sin(37.0 * hh - 3.7 * uT + 1.3 + cph);
  p.z += A * sin(13.0 * hh - 1.7 * uT + 2.1 + cph) + 0.4 * A * sin(29.0 * hh - 3.3 * uT + 0.4 + cph);
  // turbulencia: curl noise a dos escalas, crece con la altura
  p += curlS(p * 18.0 + vec3(0.0, -uT * 1.2, 0.0), uT * 0.6 + cph) * (0.016 * hh * 3.0);
  p += curlS(p * 47.0 + vec3(0.0, -uT * 2.4, 0.0), uT * 1.1 + cph) * (0.004 * age);
  // corriente general de la cocina (hacia el oeste, lejos del radiador) y estelas de manos/cuerpos
  p += vec3(-0.05, 0.0, 0.02) * hh * age;
  p += wake(p) * (0.35 + 0.65 * smoothstep(0.0, 0.3, age));
  vec4 wp = modelMatrix * vec4(p, 1.0); vec4 mv = viewMatrix * wp;
  vec3 V = normalize(p - uCamL);
  float vis = sunVis(wp.xyz);
  float ph = mix(hg(dot(V, uSunDir), 0.55), 0.0796, 0.25);
  vCol = uAmb + uSunCol * vis * ph * 0.55;
  vA = uK * 0.085 * smoothstep(0.0, 0.09, age) * pow(1.0 - age, 1.6);
  vSeed = aSeed.yz;
  float size = 0.014 + 0.065 * age;
  gl_PointSize = size * uPxPerM / max(-mv.z, 0.05);
  gl_Position = projectionMatrix * mv;
}`;
const STEAM_FS = /* glsl */ `
varying vec3 vCol; varying float vA; varying vec2 vSeed;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; float r2 = dot(c, c); if (r2 > 1.0) discard;
  // borde algo irregular (volutas, no bolas)
  float n = 0.75 + 0.25 * sin(c.x * 5.0 + vSeed.x * 40.0) * sin(c.y * 4.0 + vSeed.y * 40.0);
  float a = vA * exp(-r2 * 3.2) * n;
  gl_FragColor = vec4(vCol * a, a * 0.25);   // dispersa luz (suma) y apenas absorbe
}`;

// ------------------------------------------------------------------------------------------ 5) brisa en cortinas y plantas
const BREEZE_GLSL = /* glsl */ `
{
  vec3 P0 = transformed; float bt = uAirT;
  // cortinas (sur z 1,0–1,4 · norte z 3,6–4,0; tela x 6,22–6,38; de la barra 2,42 al bajo 0,88): respiración lenta + ondas pequeñas
  float zc = max(smoothstep(0.96, 1.02, P0.z) * (1.0 - smoothstep(1.38, 1.44, P0.z)), smoothstep(3.56, 3.62, P0.z) * (1.0 - smoothstep(3.98, 4.04, P0.z)));
  float inC = zc * step(6.18, P0.x) * step(P0.x, 6.40) * step(0.84, P0.y) * step(P0.y, 2.42);
  if (inC > 0.0) {
    float w = pow(1.0 - smoothstep(0.9, 2.40, P0.y), 1.4);
    float br = (0.55 + 0.45 * sin(bt * 0.85 + P0.z * 1.3)) * (0.65 + 0.35 * sin(bt * 0.31 + 1.0));
    float rip = sin(bt * 2.3 - P0.y * 6.0 + P0.z * 11.0) * (0.6 + 0.4 * sin(bt * 0.53));
    transformed.x -= inC * w * (0.011 * br + 0.0022 * rip) * uAirK;
    transformed.z += inC * w * 0.0035 * sin(bt * 0.7 + P0.y * 2.2) * uAirK;
  }
  // plantas: (centro x, z, y base, y alto, amplitud de vaivén, frecuencia) — vaivén de la mata + aleteo de hojas con fase espacial suave
  vec3 pl[4]; vec4 pa[4];
  pl[0] = vec3(6.33, 1.70, 1.10); pa[0] = vec4(1.45, 0.0032, 1.3, 0.19);   // albahaca del alféizar (la más cerca del aire del radiador)
  pl[1] = vec3(6.05, 4.65, 0.45); pa[1] = vec4(1.75, 0.0035, 0.55, 0.45);  // monstera NE
  pl[2] = vec3(3.08, 0.12, 1.66); pa[2] = vec4(1.0, 0.0028, 0.42, 0.42);   // potus colgante (se mueve abajo)
  pl[3] = vec3(2.50, 0.22, 1.12); pa[3] = vec4(1.42, 0.0016, 0.9, 0.16);   // margaritas del aparador
  for (int i = 0; i < 4; i++) {
    vec2 dxz = P0.xz - pl[i].xy; float rad = pa[i].w;
    if (dot(dxz, dxz) > rad * rad) continue;
    float y0 = pl[i].z, y1 = pa[i].x; float hw = y1 > y0 ? smoothstep(y0, y1, P0.y) : 1.0 - smoothstep(y1, y0, P0.y);
    if (P0.y < min(y0, y1) - 0.01 || P0.y > max(y0, y1) + 0.25) continue;
    float A = pa[i].y * hw * uAirK, fr = pa[i].z;
    float sway = sin(bt * fr + float(i) * 1.7) + 0.35 * sin(bt * fr * 2.3 + 0.6);
    float flut = sin(bt * (3.1 + fr) + P0.x * 41.0 + P0.z * 37.0 + P0.y * 29.0) * 0.45;
    transformed.x += A * (sway * 0.8 + flut) * (i == 0 ? -1.0 : 1.0);
    transformed.z += A * (0.6 * sin(bt * fr * 0.8 + 2.0 + float(i)) + flut * 0.7);
    transformed.y += A * 0.35 * flut;
  }
}`;

// ------------------------------------------------------------------------------------------ 6) migas
const CRUMB_T = 2.5;   // respingo de Nico al leer a la Abuela (su mano roza el copete)
type Crumb = { p0: THREE.Vector3; v0: THREE.Vector3; s: number; sugar: boolean; spin: THREE.Vector3 };
const G = 9.81;
// [MEJORAS capa 6] superficie REAL del plato de la magdalena (rayos sobre cocina/05_people/export prep.blend): fondo 0,789 hasta r 0,11 m
// del centro (MUFFIN) y el ala sube ~0,14 m/m hasta 0,7932 en r 0,14. Antes PLATE_Y = 0,797 fijo → las migas quedaban 7–9 mm en el aire.
const plateY = (x: number, z: number) => { const r = Math.hypot(x - MUFFIN[0], z - MUFFIN[2]); return 0.789 + Math.max(0, Math.min(r, 0.16) - 0.11) * 0.14; };
function crumbAt(c: Crumb, u: number, out: THREE.Vector3) {
  // vuelo → rebote (restitución 0,28, fricción 0,5) → pequeño deslizamiento → quieta
  // apoyo: mitad de su tamaño (escala Y 0,75 y giro aleatorio) sobre la cara del plato donde cae
  const ground = plateY(c.p0.x + c.v0.x * 0.2, c.p0.z + c.v0.z * 0.2) + c.s * 0.6;
  const vy = c.v0.y, h0 = c.p0.y - ground, t1 = (vy + Math.sqrt(vy * vy + 2 * G * h0)) / G;
  if (u <= t1) { out.set(c.p0.x + c.v0.x * u, c.p0.y + vy * u - 0.5 * G * u * u, c.p0.z + c.v0.z * u); return 0; }
  const x1 = c.p0.x + c.v0.x * t1, z1 = c.p0.z + c.v0.z * t1, vy2 = (G * t1 - vy) * 0.28, vx2 = c.v0.x * 0.5, vz2 = c.v0.z * 0.5, t2 = (2 * vy2) / G;
  if (u <= t1 + t2) { const w = u - t1; out.set(x1 + vx2 * w, ground + vy2 * w - 0.5 * G * w * w, z1 + vz2 * w); return 1; }
  const x2 = x1 + vx2 * t2, z2 = z1 + vz2 * t2, w = u - t1 - t2, ts = 0.18, k = Math.min(w, ts), sl = k - (k * k) / (2 * ts);   // frena en 0,18 s
  const xf = x2 + vx2 * sl, zf = z2 + vz2 * sl; out.set(xf, plateY(xf, zf) + c.s * 0.6, zf); return 2;   // sigue el ala del plato al deslizar
}

// ------------------------------------------------------------------------------------------ montaje
export class Air {
  house: THREE.Vector3; sun: THREE.DirectionalLight; sunDir = new THREE.Vector3(1, 0, 0); sunCol = new THREE.Vector3();
  group = new THREE.Group(); wake = new WakeTable();
  uT = { value: 0 }; uK = { value: 1 };
  wakeP = Array.from({ length: NW }, () => new THREE.Vector4()); wakeV = Array.from({ length: NW }, () => new THREE.Vector4());
  shared: Record<string, THREE.IUniform>;
  motes: THREE.Points; ambient: THREE.Points; steam: THREE.Points; crumbs: THREE.InstancedMesh; crumbList: Crumb[] = [];
  private mats: THREE.ShaderMaterial[] = [];
  constructor(setRoot: THREE.Object3D, sun: THREE.DirectionalLight) {
    this.house = setRoot.position.clone(); this.sun = sun; this.group.name = "air"; setRoot.add(this.group);
    this.shared = {
      uT: this.uT, uWP: { value: this.wakeP }, uWV: { value: this.wakeV },
      uShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uHasShadow: { value: 0 },
      uSunDir: { value: this.sunDir }, uSunCol: { value: this.sunCol }, uPxPerM: { value: 1000 }, uCamL: { value: new THREE.Vector3() },
    };
    // polvo dentro del rayo: caja que envuelve el haz (x 2,0–6,4 · y 0,45–2,3 · z 0,7–4,2: cocina/03_luz/NOTAS.md, "acotado al rayo")
    this.motes = this.points(900, 11, MOTE_VS, MOTE_FS, THREE.AdditiveBlending, { uBoxMin: { value: new THREE.Vector3(2.0, 0.45, 0.7) }, uBoxMax: { value: new THREE.Vector3(6.38, 2.3, 4.2) }, uK: { value: AIR.mote }, uAmb: { value: 0 } });
    // muy pocas en el resto de la cocina (sólo luz ambiente, casi invisibles salvo de cerca)
    this.ambient = this.points(160, 23, MOTE_VS, MOTE_FS, THREE.AdditiveBlending, { uBoxMin: { value: new THREE.Vector3(0.3, 0.4, 0.3) }, uBoxMax: { value: new THREE.Vector3(6.2, 2.5, 4.9) }, uK: { value: AIR.mote * 0.6 }, uAmb: { value: AIR.moteAmb } });
    // vapor: 2 tazas × 110 partículas
    const ns = 220, r = rng(77), seed = new Float32Array(ns * 4), cup = new Float32Array(ns);
    for (let i = 0; i < ns; i++) { for (let k = 0; k < 4; k++) seed[i * 4 + k] = r(); cup[i] = i % 2; }
    const gs = new THREE.BufferGeometry(); gs.setAttribute("position", new THREE.BufferAttribute(new Float32Array(ns * 3), 3)); gs.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4)); gs.setAttribute("aCup", new THREE.BufferAttribute(cup, 1));
    const ms = new THREE.ShaderMaterial({ vertexShader: STEAM_VS, fragmentShader: STEAM_FS, transparent: true, depthWrite: false, blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...this.shared, uCup0: { value: new THREE.Vector3(...CUPS[0]) }, uCup1: { value: new THREE.Vector3(...CUPS[1]) }, uK: { value: AIR.steam }, uAmb: { value: new THREE.Vector3(...AIR.steamAmb) } } });
    this.steam = new THREE.Points(gs, ms); this.steam.frustumCulled = false; this.steam.renderOrder = 4; this.group.add(this.steam); this.mats.push(ms); this.hook(this.steam);
    // migas (bizcocho dorado) y granos de azúcar
    const cr = rng(5);
    for (let i = 0; i < 14; i++) {
      const sugar = i >= 9, a = -Math.PI / 2 + (cr() - 0.5) * 1.9, rad = 0.045 + cr() * 0.015;
      const p0 = new THREE.Vector3(MUFFIN[0] + Math.cos(a) * rad, MUFFIN[1] + 0.085 + cr() * 0.02, MUFFIN[2] + Math.sin(a) * rad);
      const sp = 0.12 + cr() * 0.22, v0 = new THREE.Vector3(Math.cos(a) * sp, 0.15 + cr() * 0.35, Math.sin(a) * sp);
      this.crumbList.push({ p0, v0, s: sugar ? 0.0011 + cr() * 0.0006 : 0.0022 + cr() * 0.0022, sugar, spin: new THREE.Vector3(cr() * 30 - 15, cr() * 30 - 15, cr() * 30 - 15) });
    }
    this.crumbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 }), this.crumbList.length);
    this.crumbList.forEach((c, i) => this.crumbs.setColorAt(i, new THREE.Color(c.sugar ? "#f4efe6" : i % 3 ? "#b8783e" : "#d59a55")));
    this.crumbs.castShadow = false; this.crumbs.receiveShadow = true; this.crumbs.frustumCulled = false; this.group.add(this.crumbs);
  }
  private points(n: number, seedN: number, vs: string, fs: string, blending: THREE.Blending, extra: Record<string, THREE.IUniform>) {
    const r = rng(seedN), a = new Float32Array(n * 4), b = new Float32Array(n * 4);
    for (let i = 0; i < n * 4; i++) { a[i] = r(); b[i] = r(); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("aSeed", new THREE.BufferAttribute(a, 4)); g.setAttribute("aSeed2", new THREE.BufferAttribute(b, 4));
    const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending, uniforms: { ...this.shared, ...extra } });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 4; this.group.add(p); this.mats.push(m); this.hook(p); return p;
  }
  // el mapa de sombras del sol se dibuja al principio de render(): se coge justo antes de dibujar cada objeto
  private hook(o: THREE.Object3D) {
    o.onBeforeRender = () => { const s = this.sun.shadow; const tex = (s.map as any)?.depthTexture ?? null; this.shared.uShadow.value = tex; this.shared.uHasShadow.value = tex ? 1 : 0; (this.shared.uShadowM.value as THREE.Matrix4).copy(s.matrix); };
  }
  /** brisa: materiales de doble cara del atrezzo (cortinas, hojas); el resto del set no se toca */
  applyBreeze(setScene: THREE.Object3D) {
    const done = new Set<THREE.Material>(); const U = { uAirT: this.uT, uAirK: this.uK };
    setScene.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh || !/^Z_atrezzo/.test(m.name) && !/^Z_atrezzo/.test(m.parent?.name ?? "")) return;
      for (const mt of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[]) {
        if (done.has(mt) || !/_2c$/.test(mt.name)) continue; done.add(mt);
        const prev = mt.onBeforeCompile, key = mt.customProgramCacheKey();
        mt.onBeforeCompile = (sh, r) => { prev.call(mt, sh, r); Object.assign(sh.uniforms, U);
          sh.vertexShader = "uniform float uAirT; uniform float uAirK;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n" + BREEZE_GLSL); };
        mt.customProgramCacheKey = () => key + "|air-breeze"; mt.needsUpdate = true;
        console.log("[air] brisa en", mt.name);
      }
    });
  }
  update(t: number, cam: THREE.PerspectiveCamera, gl: THREE.WebGLRenderer, on: boolean) {
    this.group.visible = on; if (!on) return;
    if (!this.wake.ok) this.wake.build(this.house);
    this.uT.value = t; this.uK.value = AIR.breeze;
    this.sunDir.copy(this.sun.position).sub(this.sun.target.position).normalize();
    this.sunCol.set(this.sun.color.r, this.sun.color.g, this.sun.color.b).multiplyScalar(this.sun.intensity);
    const sz = new THREE.Vector2(); gl.getDrawingBufferSize(sz);
    this.shared.uPxPerM.value = sz.y / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
    (this.shared.uCamL.value as THREE.Vector3).copy(cam.position).sub(this.house);
    (this.motes.material as THREE.ShaderMaterial).uniforms.uK.value = AIR.mote;
    (this.steam.material as THREE.ShaderMaterial).uniforms.uK.value = AIR.steam;
    this.wake.fill(t, this.wakeP, this.wakeV);
    // migas
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
    const u = t - CRUMB_T;
    this.crumbList.forEach((c, i) => {
      if (u < 0) { s.setScalar(0); m4.compose(c.p0, q.identity(), s); this.crumbs.setMatrixAt(i, m4); return; }
      const st = crumbAt(c, u, p), tr = st === 0 ? u : Math.min(u, 0.6);
      e.set(c.spin.x * tr, c.spin.y * tr, c.spin.z * tr); q.setFromEuler(e); s.set(c.s, c.s * 0.75, c.s * 0.9); m4.compose(p, q, s); this.crumbs.setMatrixAt(i, m4);
    });
    this.crumbs.instanceMatrix.needsUpdate = true;
  }
}
