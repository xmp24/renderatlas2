// Mundo de la PARTE 3: la casa horneada (cocina + salón + calle, mismas coordenadas), el reparto de storyP3 y los objetos
// (puerta de Nico que se abre y da el portazo, migas en la barbilla de la Abuela, llaves del Padre). Copia adaptada de worldMente.ts.
import * as THREE from "three";
import { buildEnv, Env, MOODS } from "../env";
import { FxPool } from "../fx";
import { Figure } from "../cast3d";
import { makeKeys, HOUSE } from "../house";
import { buildCocina, CocinaSet, COCINA_LUZ, prepEnv, applyEnv, LUZ_SETS, CALLE_LM_K } from "../setCocina";
import { Air } from "../air";
import { ROLES, fxAt, keysOnP3, doorAngle, V3 } from "./storyP3";

export type SetK = "calle" | "cocina" | "salon";
/** luz de los personajes: en interiores la de la parte 1 (rebote cálido); en la calle cielo azul de calle_luz.json */
export const LOOKP3 = { charEnv: 0.15, hemiK: 0.3, hemiSky: [1.0, 0.82, 0.6] as [number, number, number], hemiGround: [0.55, 0.4, 0.28] as [number, number, number],
  extEnv: 0.5, extHemiK: 0.35 };
export class WorldP3 {
  root = new THREE.Group(); env: Env; fx: FxPool; figs = new Map<string, Figure>(); keys = makeKeys();
  air: Air | null = null; airOff = false; set: CocinaSet | null; door: THREE.Object3D | null = null; crumbs = new THREE.Group();
  setK: SetK = "cocina"; private envReady = false; private charEnv: THREE.Texture | null | undefined = undefined; private extLM = false;
  private calleMats: THREE.MeshStandardMaterial[] = []; cielo: THREE.Texture | null = null;
  constructor() {
    this.env = buildEnv();
    this.root.add(this.env.sky, this.env.sun, this.env.sun.target, this.env.hemi);
    this.set = buildCocina(this.root, HOUSE);
    if (this.set?.muffin) this.set.muffin.visible = false;   // escena 7: la magdalena ya se la ha comido la Abuela (plato vacío)
    this.set?.calle?.traverse((o) => { if (o.name === "INT_puerta_Nico") this.door = o; const m = o as THREE.Mesh; if (m.isMesh) for (const mt of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[]) if (mt.lightMap && !this.calleMats.includes(mt)) this.calleMats.push(mt); });
    this.root.add(this.keys);
    // migas de magdalena en la barbilla de la Abuela
    const cm = [new THREE.MeshStandardMaterial({ color: "#c98a45", roughness: 0.85 }), new THREE.MeshStandardMaterial({ color: "#e0a960", roughness: 0.85 })];
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), cm[i % 2]); m.castShadow = false; this.crumbs.add(m); }
    this.root.add(this.crumbs);
    // recibidor detrás de la puerta de Nico (la calle no tiene interior: por la puerta abierta se veía el terreno a −0,40): suelo, paredes y fondo cálidos en penumbra
    const hall = new THREE.Group(), wm = new THREE.MeshStandardMaterial({ color: "#5a4636", roughness: 0.9 }), fm = new THREE.MeshStandardMaterial({ color: "#6b4a30", roughness: 0.8 });
    const box = (w: number, hh: number, d: number, x: number, y: number, z: number, m: THREE.Material) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); b.position.set(x, y, z); b.receiveShadow = true; hall.add(b); };
    box(1.5, 0.04, 1.6, 5.75, -0.02, -1.6, fm); box(0.06, 2.4, 1.6, 5.0, 1.2, -1.6, wm); box(1.5, 2.4, 0.06, 5.75, 1.2, -0.78, wm); box(1.5, 2.4, 0.06, 5.75, 1.2, -2.42, wm); box(1.5, 0.06, 1.6, 5.75, 2.4, -1.6, wm);
    hall.name = "recibidor_p3"; hall.position.copy(HOUSE); this.root.add(hall);
    this.fx = new FxPool(this.root);
    if (this.set) { this.air = new Air(this.set.root, this.env.sun); this.air.applyBreeze(this.set.root.children[0]); }
  }
  /** set del plano según la cámara (coordenadas de la casa): calle fuera de la fachada (x > 6,4), salón al norte del tabique (z > 5) */
  static setOf(camPos: V3): SetK { const lx = camPos[0] - HOUSE.x, lz = camPos[2] - HOUSE.z; return lx > 6.4 || lz < 0 ? "calle" : lz > 5.0 ? "salon" : "cocina"; }
  pose(t: number, scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera, focus: THREE.Vector3, setK: SetK) {
    this.setK = setK; const ext = setK === "calle";
    this.env.apply(scene, gl, MOODS.interior, "interior", focus, cam);
    if (this.set && !this.envReady && (gl as any).getContext) { applyEnv(this.set, prepEnv(gl)); this.envReady = true; }
    // luz de luz.json (sol dinámico; la indirecta de los estáticos va en sus lightmaps)
    const L = ext ? LUZ_SETS.calle : COCINA_LUZ, s = L.sol, oc = s.sombra.camara_orto, sun = this.env.sun;
    scene.environment = null;
    if (ext) { const hm = L.hemisferica; this.env.hemi.color.setRGB(hm.skyColor_lineal[0], hm.skyColor_lineal[1], hm.skyColor_lineal[2], THREE.LinearSRGBColorSpace); this.env.hemi.groundColor.setRGB(hm.groundColor_lineal[0], hm.groundColor_lineal[1], hm.groundColor_lineal[2], THREE.LinearSRGBColorSpace); this.env.hemi.intensity = hm.intensity * LOOKP3.extHemiK; }
    else { this.env.hemi.color.setRGB(...LOOKP3.hemiSky, THREE.LinearSRGBColorSpace); this.env.hemi.groundColor.setRGB(...LOOKP3.hemiGround, THREE.LinearSRGBColorSpace); this.env.hemi.intensity = COCINA_LUZ.hemisferica.intensity * LOOKP3.hemiK; }
    sun.color.setRGB(s.color_lineal[0], s.color_lineal[1], s.color_lineal[2], THREE.LinearSRGBColorSpace); sun.intensity = s.intensity;
    const c = new THREE.Vector3(oc.centro[0], oc.centro[1], oc.centro[2]).add(HOUSE), dsun = new THREE.Vector3(...(s.direccion_hacia_sol as [number, number, number])).normalize();
    sun.target.position.copy(c); sun.position.copy(c).addScaledVector(dsun, 20); sun.target.updateMatrixWorld();
    const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -oc.semi_ancho; sc.right = oc.semi_ancho; sc.top = oc.semi_ancho; sc.bottom = -oc.semi_ancho; sc.near = oc.near; sc.far = oc.far; sc.updateProjectionMatrix();
    sun.shadow.bias = s.sombra.bias; sun.shadow.normalBias = s.sombra.normalBias; sun.shadow.radius = s.sombra.radius;
    if (scene.fog) (scene.fog as THREE.FogExp2).density = 0;
    // exterior: su propia exposición (calle_luz 2^1,2) → los lightmaps de la calle vuelven a su intensidad nativa; cielo equirect de fondo
    if (ext !== this.extLM) { for (const m of this.calleMats) m.lightMapIntensity *= ext ? 1 / CALLE_LM_K : CALLE_LM_K; this.extLM = ext; }
    this.env.sky.visible = !ext || !this.cielo;
    scene.background = ext && this.cielo ? this.cielo : null; (scene as any).backgroundIntensity = (LUZ_SETS.calle.fondo?.intensidad ?? 3.2);
    if (this.door) this.door.rotation.y = doorAngle(t);
    // reparto
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const v = new THREE.Vector3(); const live = new Set<string>();
    for (const r of ROLES) {
      if (t < r.t0 || t > r.t1) continue;
      const p = r.pose(t); v.set(p.pos[0], p.pos[1] + 1, p.pos[2]).sub(cam.position);
      if (v.length() > 70 || v.dot(fwd) < -3) continue;
      let f = this.figs.get(r.id); if (!f) { f = new Figure(this.root, r.who, r.who === "Hermana" ? 1.6 : 1.65, r.clipY); this.figs.set(r.id, f); this.charEnv = undefined; }
      f.show(p); live.add(r.id);
      if (p.wink) { const o = f.n["Ojo_R"], b = f.n["Brillo_R"]; const k = Math.max(0.06, 1 - p.wink); if (o) o.scale.y *= k; if (b) b.visible = b.visible && k > 0.35; }
      const sn = typeof r.snap === "function" ? r.snap(t) : r.snap, sw = sn === true ? 1 : +(sn || 0); if (sw > 0 && !((p.lift ?? 0) > 0.2)) f.groundTo(p.pos[1], sw);
    }
    for (const [id, f] of this.figs) if (!live.has(id)) f.hide();
    const want = this.set ? this.set.envTex : null, k = ext ? LOOKP3.extEnv : LOOKP3.charEnv;
    if (want !== this.charEnv || (this as any)._k !== k) { this.charEnv = want; (this as any)._k = k; for (const f of this.figs.values()) f.body.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) for (const mt of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[]) { mt.envMap = want; mt.envMapIntensity = k; mt.needsUpdate = true; } }); }
    this.root.updateMatrixWorld(true);
    // llaves en la mano izquierda del Padre (escena 8)
    const pf = this.figs.get("padre8"); this.keys.visible = keysOnP3(t) && !!pf && pf.root.visible;
    if (this.keys.visible && pf) { this.keys.position.copy(pf.world("mano_L", [0, -0.075, 0.01])); this.keys.scale.setScalar(1.6); this.keys.rotation.set(0, pf.root.rotation.y, Math.sin(t * 9) * 0.35); }
    // migas en la barbilla de la Abuela
    const af = this.figs.get("abuela7"); this.crumbs.visible = !!af && af.root.visible;
    if (this.crumbs.visible && af) this.crumbs.children.forEach((m, i) => { m.position.copy(af.world("cabeza", [(i - 2.5) * 0.02, 0.07 - (i % 3) * 0.01, 0.168 - Math.abs(i - 2.5) * 0.008])); m.scale.setScalar(0.0055 + (i % 3) * 0.0015); m.rotation.set(i, i * 2, 0); });
    const at = (id: string, node: string, off: V3 = [0, 0, 0]): V3 | null => { const f = this.figs.get(id); if (!f || !f.root.visible || !f.n[node]) return null; const w = f.world(node, off); return [w.x, w.y, w.z]; };
    this.fx.begin(); for (const e of fxAt(t, at, [cam.position.x, cam.position.y, cam.position.z])) this.fx.put(e.k, e.pos, e.size, cam, { rot: e.rot, alpha: e.alpha, add: e.add, tint: e.tint }); this.fx.end();
    // aire (rayo de sol, polvo, vapor) solo en la cocina; fuera del tramo de la estela de la parte 1 (t + 100): migas posadas, sin estela
    this.air?.update(t + 100, cam, gl, setK === "cocina" && !this.airOff);
  }
}
