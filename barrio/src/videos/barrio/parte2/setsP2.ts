// PARTE 2 (escenas 3–5): sets horneados de la calle, la panadería y el estadio (mundo imaginario del Panadero).
// Copia de la preparación de materiales de setCocina.ts (processCocina / specOnly) para NO tocar el módulo común:
//  - lightmap por material (userData.barrio_lightmap) · vidrio fino con transparencia · sin_luz → MeshBasic
//  - cada set se carga con lmK = 1: la exposición la pone MenteP2.tsx POR PLANO con la de su luz.json
//    (calle 2^1,2 · panadería 2^2,6 · estadio 2^−0,3), y las luces dinámicas de los personajes salen de ese mismo luz.json.
// Coordenadas: la calle y la panadería van en el mundo de la casa (HOUSE, Blender (x,y,z) → motor (x, z, −y));
// la panadería con M_PAN = T(24,30, 12,90, 0)·Rz(+90°) (calle/00_ficha §3) → en el motor rotation.y = +90°.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { staticFile } from "remotion";
import CALLE_LUZ from "../sets/calle_luz.json";
import ESTADIO_LUZ from "../sets/estadio_luz.json";
import PAN_LUZ from "./panaderia_luz.json";

const BROWSER = typeof (globalThis as any).Image === "function";
const F = (n: string) => (BROWSER ? `barrio/sets/${n}.glb` : `barrio/sets/${n}_geom_auditor.glb`);
export const LUZ_P2: Record<"calle" | "pan" | "estadio", any> = { calle: CALLE_LUZ, pan: PAN_LUZ, estadio: ESTADIO_LUZ };
/** look AgX [contraste, saturación] por set: calle y estadio de su luz.json; panadería (sin clave) 1,2/1,3 como la cocina y el salón */
export const LOOK_P2: Record<"calle" | "pan" | "estadio", [number, number]> = {
  calle: [CALLE_LUZ.look.contraste, CALLE_LUZ.look.saturacion], pan: [1.2, 1.3], estadio: [ESTADIO_LUZ.look.contraste, ESTADIO_LUZ.look.saturacion],
};
export const EXP_P2 = { calle: CALLE_LUZ.renderer.toneMappingExposure as number, pan: PAN_LUZ.renderer.toneMappingExposure as number, estadio: ESTADIO_LUZ.renderer.toneMappingExposure as number };

type Loaded = { scene: THREE.Object3D; parser?: any };
const SETS = new Map<string, Loaded>();
export const CIELOS: Record<string, THREE.Texture> = {};
let loading: Promise<void> | null = null;
let DRACO: DRACOLoader | null = null;
const loader = () => { const l = new GLTFLoader(); if (BROWSER && (l as any).setDRACOLoader) { DRACO ??= new DRACOLoader().setDecoderPath(staticFile("barrio/draco/")); l.setDRACOLoader(DRACO); } return l; };
const load = (k: string, url: string) => new Promise<void>((res) => loader().load(staticFile(url), (g: any) => { SETS.set(k, g); res(); }, undefined, (e: any) => { console.error("set no cargado", url, String(e)); res(); }));
export const loadSetsP2 = () => (loading ??= Promise.all([
  ...(["calle", "panaderia", "estadio", "estadio_conos"] as const).map((k) => load(k, F(k)).then(() => (SETS.has(k) ? prep(SETS.get(k)!) : undefined))),
  ...(BROWSER ? ["calle", "panaderia", "estadio"].map((k) => new THREE.TextureLoader().loadAsync(staticFile(`barrio/sets/${k}_cielo.png`)).then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; CIELOS[k] = t; }).catch(() => null)) : []),
]).then(() => undefined));
export const getSetP2 = (k: string) => SETS.get(k);

const SPEC_OCC = 3;
const specOnly = (m: THREE.MeshStandardMaterial) => {
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader
    .replace("#include <lights_fragment_maps>", THREE.ShaderChunk.lights_fragment_maps.replace("iblIrradiance += getIBLIrradiance( geometryNormal );", "")
      .replace("radiance += iblRadiance;", `radiance += iblRadiance * mix( saturate( dot( lightMapIrradiance, vec3( 0.2126, 0.7152, 0.0722 ) ) / ${SPEC_OCC.toFixed(3)} ), 1.0, saturate( metalnessFactor ) );`))
    .replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replace("irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );", "")); };
  m.customProgramCacheKey = () => "specOnly" + SPEC_OCC;
};
async function prep(src: Loaded, lmK = 1) {
  const fixed = new Map<THREE.Material, THREE.Material>(); const lmTex: Record<number, Promise<THREE.Texture>> = {}; const pending: Promise<void>[] = [];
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
    if (glass) for (const g of out as any[]) { g.transmission = 0; g.transparent = true; g.opacity = 0.12; g.depthWrite = false; g.needsUpdate = true; }
    m.castShadow = !(ou.barrio_sin_sombra || u0.barrio_sin_sombra || glass || (out[0] as any).isMeshBasicMaterial);
    m.receiveShadow = !(out[0] as any).isMeshBasicMaterial;
  });
  await Promise.all(pending);
}
/** envMap PMREM (especular) para los estáticos con lightmap de un set */
export function envOn(root: THREE.Object3D, env: THREE.Texture | null) {
  if (!env) return;
  root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return;
    for (const mt of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[]) if ((mt as any).isMeshStandardMaterial && !(mt as any).__p2env) { mt.envMap = env; mt.envMapIntensity = 1; (mt as any).__p2env = 1; mt.needsUpdate = true; } });
}
