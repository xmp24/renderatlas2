// Capa 5 People: la cocina HORNEADA de Blender (cocina/04_color/color_final.blend → tools/export_set.py → cocina.glb + luz.json)
// sustituye a la cocina procedural de house.ts. Contrato (tools/EXPORT.md):
//  - lightmap por material en userData.barrio_lightmap (índice de textura) → material.lightMap (sRGB, uv 0, flipY false, × intensidad)
//  - userData.barrio_sin_luz → MeshBasicMaterial (exterior horneado; en la cocina definitiva no hay: la calle va aparte)
//  - vidrios y barrio_sin_sombra no proyectan sombra; sol dinámico de luz.json; sin hemisférica en los estáticos
//  - metales/cerámica: envMap PMREM del cielo SOLO especular (se quita la irradiancia difusa del IBL: ya va en el lightmap)
// La calle oficial (calle.glb) y el salón oficial (salon.glb) van como sets aparte en las mismas coordenadas (sin transformación).
// El salón provisional del GLB (atlas salon_*) se oculta por defecto: la escena 2 sigue usando el salón de house.ts hasta montar salon/.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import SALON_LUZ from "./sets/salon_luz.json";
import CALLE_LUZ from "./sets/calle_luz.json";
import { staticFile } from "remotion";
import LUZ from "./sets/cocina_luz.json";
// [mundos 37,3–61] sets imaginarios horneados (estudio/dino, estadio): misma carga; su exposición y look los pone Mente.tsx (mundos.ts)
import DINO_LUZ from "./sets/dino_luz.json";
import ESTADIO_LUZ from "./sets/estadio_luz.json";

// salón DEFINITIVO (salon/05_export, Draco): en el navegador con DRACOLoader; el auditor (Node, sin Draco) lee una copia sin comprimir con la misma geometría
const BROWSER = typeof (globalThis as any).Image === "function";
// todos los sets oficiales van con Draco 16 bits: el auditor (Node, sin Draco) lee <set>_geom_auditor.glb (misma geometría y pivotes, sin comprimir)
const F = (n: string) => (BROWSER ? `barrio/sets/${n}.glb` : `barrio/sets/${n}_geom_auditor.glb`);
export const SET_FILES = { cocina: F("cocina"), calle: F("calle"), salon: F("salon"), cielo: "barrio/sets/cocina_cielo.png" };
/** la exposición es una sola (la de la cocina, 2^2,5): los lightmaps del salón (calibrados a 2^2,7) se multiplican por la diferencia */
export const SALON_LM_K = (SALON_LUZ as any).renderer.toneMappingExposure / (LUZ as any).renderer.toneMappingExposure;
/** idem para la calle (2^1,2 frente a 2^2,5: por la ventana el exterior se ve más claro que la cocina, como en Cycles) */
export const CALLE_LM_K = (CALLE_LUZ as any).renderer.toneMappingExposure / (LUZ as any).renderer.toneMappingExposure;
export const COCINA_LUZ: any = LUZ;
/** [MEJORAS] luz.json por set (el look de cada set va en luz.look; Mente usa inputProps.lookSet = "cocina" | "salon" | "calle") */
export const LUZ_SETS: Record<string, any> = { cocina: LUZ, salon: SALON_LUZ, calle: CALLE_LUZ, dino: DINO_LUZ, estadio: ESTADIO_LUZ };
/** [mundos] GLB de los mundos imaginarios (set + atrezzo animado) y sus cielos equirect */
export const MUNDO_FILES: Record<string, string> = { dino: F("dino"), dino_dinosaurio: F("dino_dinosaurio"), dino_bici: F("dino_bici"), dino_hamburguesa: F("dino_hamburguesa"),
  estadio: F("estadio"), estadio_cinturon: F("estadio_cinturon"), estadio_conos: F("estadio_conos") };
export const MUNDO_CIELOS: Record<string, THREE.Texture> = {};
type Loaded = { scene: THREE.Object3D; parser?: any };
const SETS = new Map<string, Loaded>();
let CIELO: THREE.Texture | null = null;
let loading: Promise<void> | null = null;
let DRACO: DRACOLoader | null = null;
const loader = () => { const l = new GLTFLoader(); if (BROWSER && (l as any).setDRACOLoader) { DRACO ??= new DRACOLoader().setDecoderPath(staticFile("barrio/draco/")); l.setDRACOLoader(DRACO); } return l; };
const load = (k: string, url: string) => new Promise<void>((res) => loader().load(staticFile(url), (g: any) => { SETS.set(k, g); res(); }, undefined, (e: any) => { console.warn("set no cargado", url, e); res(); }));
/** carga los sets (si un fichero falta, el mundo usa la casa procedural de house.ts) */
export const loadSets = () => (loading ??= Promise.all([
  load("cocina", SET_FILES.cocina).then(() => (SETS.has("cocina") ? processCocina(SETS.get("cocina")!) : undefined)), load("calle", SET_FILES.calle).then(() => (SETS.has("calle") ? processCocina(SETS.get("calle")!, CALLE_LM_K) : undefined)), load("salon", SET_FILES.salon).then(() => (SETS.has("salon") ? processCocina(SETS.get("salon")!, SALON_LM_K) : undefined)),
  typeof (globalThis as any).Image === "function" ? new THREE.TextureLoader().loadAsync(staticFile(SET_FILES.cielo)).then((t) => { CIELO = t; }).catch(() => null) : Promise.resolve(),
  // [mundos] sets imaginarios (lmK 1: la exposición propia de cada set va en el post de Mente.tsx) y cielos
  ...Object.entries(MUNDO_FILES).map(([k, u]) => load(k, u).then(() => (SETS.has(k) ? processCocina(SETS.get(k)!) : undefined))),
  ...(BROWSER ? ["dino", "estadio"].map((k) => new THREE.TextureLoader().loadAsync(staticFile(`barrio/sets/${k}_cielo.png`)).then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; MUNDO_CIELOS[k] = t; }).catch(() => null)) : []),
]).then(() => undefined));
export const hasCocina = () => SETS.has("cocina");
/** [mundos] GLB cargado (escena + parser) o undefined */
export const getSet = (k: string) => SETS.get(k);

/** [QA export M02] divisor de la oclusión especular (qa/export/REVISION.md: 3) */
export const SPEC_OCC = 3;
// irradiancia difusa del IBL y de la hemisférica fuera (el lightmap ya la lleva); se conserva el reflejo especular del cielo
const specOnly = (m: THREE.MeshStandardMaterial) => {
  // también fuera la HemisphereLight: en la cocina horneada solo ilumina a personajes, calle y salón provisional (luz.json: "solo dinámicos")
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader
    // [QA export M02] oclusión especular por lightmap (el reflejo del cielo no entra en rincones oscuros); los metales quedan fuera
    .replace("#include <lights_fragment_maps>", THREE.ShaderChunk.lights_fragment_maps.replace("iblIrradiance += getIBLIrradiance( geometryNormal );", "")
      .replace("radiance += iblRadiance;", `radiance += iblRadiance * mix( saturate( dot( lightMapIrradiance, vec3( 0.2126, 0.7152, 0.0722 ) ) / ${SPEC_OCC.toFixed(3)} ), 1.0, saturate( metalnessFactor ) );`))
    .replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replace("irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );", "")); };
  m.customProgramCacheKey = () => "specOnly" + SPEC_OCC;
};

export type CocinaSet = { root: THREE.Group; salon: THREE.Object3D[]; salonSet: THREE.Object3D | null; muffin: THREE.Object3D | null; calle: THREE.Object3D | null;
  envTex: THREE.Texture | null; setSalon: (v: boolean) => void };

export function prepEnv(gl: THREE.WebGLRenderer) {
  if (!CIELO) return null;
  CIELO.mapping = THREE.EquirectangularReflectionMapping; CIELO.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(gl); const t = pm.fromEquirectangular(CIELO).texture; pm.dispose(); return t;
}

/** prepara materiales del GLB de la cocina (lightmaps resueltos ANTES del primer fotograma) */
async function processCocina(src: Loaded, lmK = 1) {
  const fixed = new Map<THREE.Material, THREE.Material>(); const lmTex: Record<number, Promise<THREE.Texture>> = {};
  const pending: Promise<void>[] = [];
  src.scene.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const ms = (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[];
    const out = ms.map((mt) => {
      if (fixed.has(mt)) return fixed.get(mt)!;
      let n: THREE.Material = mt; const u = (mt.userData || {}) as any;
      if (u.barrio_sin_luz) n = new THREE.MeshBasicMaterial({ map: mt.map, side: mt.side, color: new THREE.Color(u.barrio_escala || 1, u.barrio_escala || 1, u.barrio_escala || 1) });
      else if (u.barrio_lightmap !== undefined && src.parser) {
        const i = u.barrio_lightmap;
        pending.push((lmTex[i] ??= src.parser.getDependency("texture", i)).then((t: THREE.Texture) => {
          t.colorSpace = THREE.SRGBColorSpace; t.channel = u.barrio_lightmap_uv || 0; t.flipY = false; t.needsUpdate = true;
          mt.lightMap = t; mt.lightMapIntensity = u.barrio_lightmap_intensidad * lmK; mt.needsUpdate = true;
        }).catch((e: any) => console.warn("lightmap no encontrado", i, mt.name, e)));
        if ((mt as any).isMeshStandardMaterial) specOnly(mt);
      }
      fixed.set(mt, n); return n;
    });
    m.material = Array.isArray(m.material) ? out : out[0];
    const u0 = (out[0].userData || {}) as any, ou = (m.userData || {}) as any;
    const glass = !u0.barrio_vidrio_opaco && (!!u0.barrio_vidrio || ((out[0] as any).transmission ?? 0) > 0.5);
    // [QA export M03] vidrio fino: transparencia en vez de transmisión (el pase de transmisión de three lavaba lo de detrás)
    if (glass) for (const g of out as any[]) { g.transmission = 0; g.transparent = true; g.opacity = 0.12; g.depthWrite = false; g.needsUpdate = true; }
    m.castShadow = !(ou.barrio_sin_sombra || u0.barrio_sin_sombra || glass || (out[0] as any).isMeshBasicMaterial);   // SIN_SOMBRA_ATLAS (EXPORT.md)
    m.receiveShadow = !(out[0] as any).isMeshBasicMaterial;
  });
  await Promise.all(pending);
}

/** monta la cocina (y la calle) bajo `parent` en la posición de la casa `at` */
export function buildCocina(parent: THREE.Object3D, at: THREE.Vector3): CocinaSet | null {
  const src = SETS.get("cocina"); if (!src) return null;
  const root = new THREE.Group(); root.name = "set_cocina"; root.position.copy(at); parent.add(root);
  root.add(src.scene);
  const salon: THREE.Object3D[] = []; let muffin: THREE.Object3D | null = null;
  src.scene.traverse((o) => { if (/^Z_salon/.test(o.name)) salon.push(o); if (o.name === "INT_magdalena_heroe") muffin = o; });
  let calle: THREE.Object3D | null = null;
  const cs = SETS.get("calle");
  if (cs) {
    calle = cs.scene; calle.name = "set_calle"; root.add(calle);
    // QA capa 5 (franja oscura de CTRL_A): las fachadas de la calle son cajas cuya cara interior coincide con las paredes de la cocina
    // (casa de Nico X 6,4: misma cara que la pared este) → z-fighting y ganaba a trozos la cara interior de la calle (oscura).
    // Se empuja la profundidad de TODA la calle un poco hacia atrás: en caras coplanares gana siempre la cocina; fuera no cambia nada.
    calle.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return;
      for (const mt of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.Material[]) { mt.polygonOffset = true; mt.polygonOffsetFactor = 2; mt.polygonOffsetUnits = 8; } });
    // calle oficial (calle/05_export vía public/barrio/sets): materiales ya preparados en processCocina (lightmaps × CALLE_LM_K, vidrio fino, sombras)
  }
  if (calle) src.scene.traverse((o) => { if (/^Z_ext/.test(o.name)) o.visible = false; });   // por si el GLB trae el exterior provisional (la calle lo sustituye)
  // salón definitivo (mismo mundo, sin transformación); si está, el provisional de la cocina (Z_salon*) no se usa nunca
  const ss = SETS.get("salon"); let salonSet: THREE.Object3D | null = null;
  if (ss) { salonSet = ss.scene; salonSet.name = "set_salon"; root.add(salonSet); }
  const set: CocinaSet = { root, salon, salonSet, muffin, calle, envTex: null, setSalon: (v) => salon.forEach((s) => (s.visible = v)) };
  set.setSalon(false);
  return set;
}

/** envMap del cielo: especular en los estáticos con lightmap, completo en la calle y en los personajes */
export function applyEnv(set: CocinaSet, env: THREE.Texture | null) {
  set.envTex = env; if (!env) return;
  set.root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    for (const mt of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[]) if ((mt as any).isMeshStandardMaterial) { mt.envMap = env; mt.envMapIntensity = 1; mt.needsUpdate = true; }
  });
}
