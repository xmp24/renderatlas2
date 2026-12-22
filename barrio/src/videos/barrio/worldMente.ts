// Mundo del episodio 1: la casa, los dos mundos imaginarios, tus personajes y los objetos.
import * as THREE from "three";
import { buildEnv, Env, MOODS } from "./env";
import { FxPool } from "./fx";
import { Figure } from "./cast3d";
import { buildHouse, buildDinoWorld, buildArena, makeMuffin, makeKeys, makeNewspaper, Dino, Arena, DINO, HOUSE } from "./house";
import { buildCocina, CocinaSet, COCINA_LUZ, prepEnv, applyEnv } from "./setCocina";
import { ROLES, fxAt, keysOn, keysHeld, paperOn, paperFlip, dinoX, burgerAt, MOOD_AT, h } from "./storyMente";
import { V3 } from "./cam";
import { Air } from "./air";
// [mundos 37,3–61] sets imaginarios horneados (mundos.ts) y la cámara por planos (para apuntar las hamburguesas)
import { buildDinoSet, buildArenaSet, poseDino, poseArena, luzMundo, mundoAt, DinoSet, ArenaSet, MundoK } from "./mundos";
import { camAtMente } from "./shotsMente";

/** luz de los personajes en la cocina horneada (la exposición 5,66 de luz.json está pensada para los lightmaps): envMap del cielo y factor del sol
 *  sobre ellos. Ajustable por inputProps (charEnv, charSun) — ver cocina/05_people/NOTAS.md */
export const LOOK = { charEnv: 0.15, hemiK: 0.3, hemiSky: [1.0, 0.82, 0.6] as [number, number, number], hemiGround: [0.55, 0.4, 0.28] as [number, number, number] };
/** [cierre cocina] salón 20–25 (27,8–37,3): la sombra de las lamas de la persiana y del ficus (fundidas en los atlas) dejaba manchas en caras y pelo.
 *  Solo en los materiales mates de los personajes (piel, pelo, ropa; no ojos, brillos, boca ni zapatillas) la sombra del sol se multiplica por
 *  CHAR_SOMBRA (0,4 ahí, 1 fuera = sin cambios). Fondos, suelo y ojos igual. Solo este módulo (Mente.tsx); las partes 2/3 no lo usan. */
const CHAR_SOMBRA = { value: 1 };
const sombraSuave = (mt: THREE.Material) => {
  const m = mt as THREE.MeshStandardMaterial;
  if (m.userData.charSombra || !m.name || (m.roughness ?? 0) < 0.35 || /^(Ojo|BlancoBrillo|BocaLinea|Oro)/.test(m.name)) return;
  m.userData.charSombra = true; const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.uniforms.uCharSombra = CHAR_SOMBRA;
    sh.fragmentShader = "uniform float uCharSombra;\n" + sh.fragmentShader.replace("#include <lights_fragment_begin>",
      THREE.ShaderChunk.lights_fragment_begin.replace("directionalLightShadow.shadowIntensity,", "directionalLightShadow.shadowIntensity * uCharSombra,")); };
  const key = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => key() + "|charSombra"; m.needsUpdate = true;
};
export class WorldMente {
  root = new THREE.Group(); env: Env; fx: FxPool; figs = new Map<string, Figure>();
  dino: Dino | null = null; arena: Arena | null = null; muffin: THREE.Object3D; keys = makeKeys(); paper = makeNewspaper();
  /** [mundos] sets horneados (null = de reserva, los procedurales de house.ts); mundo = el del fotograma (Mente.tsx elige exposición y look) */
  dinoSet: DinoSet | null = null; arenaSet: ArenaSet | null = null; mundo: MundoK = null;
  /** cocina horneada (capa 5); null = casa procedural de house.ts */
  /** capa 6 AIR: rayo de sol, polvo, vapor, brisa, migas (air.ts) */
  air: Air | null = null; airOff = false;
  set: CocinaSet | null; baked = false; private envReady = false; private charEnv: THREE.Texture | null | undefined = undefined;
  constructor() {
    this.env = buildEnv();
    this.root.add(this.env.sky, this.env.sun, this.env.sun.target, this.env.hemi, this.env.clouds);
    this.set = buildCocina(this.root, HOUSE);
    buildHouse(this.root, { kitchen: !this.set, salon: !this.set?.salonSet }); this.dinoSet = buildDinoSet(this.root); if (!this.dinoSet) this.dino = buildDinoWorld(this.root);
    this.arenaSet = buildArenaSet(this.root); if (!this.arenaSet) this.arena = buildArena(this.root);
    if (this.set?.muffin) this.muffin = this.set.muffin;   // la magdalena horneada del set (plato en (3,2, 2,4), FICHA §4)
    else { this.muffin = makeMuffin(); this.root.add(this.muffin); this.muffin.position.set(...h(3.2, 0.83, 2.4)); }
    this.root.add(this.keys, this.paper);
    this.fx = new FxPool(this.root);
    if (this.set) { this.air = new Air(this.set.root, this.env.sun); this.air.applyBreeze(this.set.root.children[0]); }
  }
  pose(t: number, scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera, focus: THREE.Vector3) {
    const imag = MOOD_AT(t) === "imag", inArena = t >= 47.5 && t < 53.5;
    this.env.apply(scene, gl, imag ? MOODS.noon : MOODS.interior, imag ? "noon" : "interior", focus, cam);
    if (inArena) { this.env.sun.intensity = 0.25; this.env.hemi.intensity = 0.35; }
    // [mundos] cielo equirect, sin niebla, sol del dino / luces del estadio (fuera de los mundos lo deja todo como estaba)
    this.mundo = (mundoAt(t) === "dino" && this.dinoSet) || (mundoAt(t) === "estadio" && this.arenaSet) ? mundoAt(t) : null;
    luzMundo(this.mundo, scene, gl, this.env, this.dinoSet, this.arenaSet);
    // cocina horneada: luz de luz.json (sol dinámico, sin hemisférica ni IBL difuso en los estáticos: ya van en los lightmaps)
    this.baked = !!this.set && !imag;
    if (this.set && !this.envReady) { applyEnv(this.set, prepEnv(gl)); this.envReady = true; }
    if (this.baked) {
      const L = COCINA_LUZ, s = L.sol, oc = s.sombra.camara_orto, sun = this.env.sun;
      scene.environment = null;
      // hemisférica SOLO para personajes/calle (los estáticos la ignoran en su shader). Dentro de la cocina el ambiente que les llega es el
      // rebote cálido de paredes mantequilla y suelo, no el cielo azul de luz.json (con el cielo las pieles salían grises): colores medidos
      // del lightmap de paredes/suelo, intensidad LOOK.hemiK × la de luz.json.
      const hm = L.hemisferica; this.env.hemi.color.setRGB(...LOOK.hemiSky, THREE.LinearSRGBColorSpace);
      this.env.hemi.groundColor.setRGB(...LOOK.hemiGround, THREE.LinearSRGBColorSpace); this.env.hemi.intensity = hm.intensity * LOOK.hemiK;
      sun.color.setRGB(s.color_lineal[0], s.color_lineal[1], s.color_lineal[2], THREE.LinearSRGBColorSpace); sun.intensity = s.intensity;   // (el sol sí es el de luz.json: la mancha de sol del set depende de él)
      const c = new THREE.Vector3(oc.centro[0], oc.centro[1], oc.centro[2]).add(HOUSE), dsun = new THREE.Vector3(...(s.direccion_hacia_sol as [number, number, number])).normalize();
      sun.target.position.copy(c); sun.position.copy(c).addScaledVector(dsun, 20); sun.target.updateMatrixWorld();
      const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -oc.semi_ancho; sc.right = oc.semi_ancho; sc.top = oc.semi_ancho; sc.bottom = -oc.semi_ancho; sc.near = oc.near; sc.far = oc.far; sc.updateProjectionMatrix();
      sun.shadow.bias = s.sombra.bias; sun.shadow.normalBias = s.sombra.normalBias; sun.shadow.radius = s.sombra.radius;
      if (scene.fog) (scene.fog as THREE.FogExp2).density = 0;
    }
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const v = new THREE.Vector3(); const live = new Set<string>();
    for (const r of ROLES) {
      if (t < r.t0 || t > r.t1) continue;
      const p = r.pose(t); v.set(p.pos[0], p.pos[1] + 1, p.pos[2]).sub(cam.position);
      if (v.length() > 60 || v.dot(fwd) < -2) continue;
      let f = this.figs.get(r.id); if (!f) { f = new Figure(this.root, r.who, r.who === "Hermana" ? 1.6 : 1.65, r.clipY); this.figs.set(r.id, f); this.charEnv = undefined; }
      f.show(p); live.add(r.id);
      const sn = typeof r.snap === "function" ? r.snap(t) : r.snap, sw = sn === true ? 1 : +(sn || 0); if (sw > 0 && !((p.lift ?? 0) > 0.2)) f.groundTo(p.pos[1], sw);
    }
    for (const [id, f] of this.figs) if (!live.has(id)) f.hide();
    CHAR_SOMBRA.value = t >= 27.8 && t < 37.3 ? 0.4 : 1;   // [cierre cocina] ver sombraSuave
    for (const f of this.figs.values()) if (!(f as any).__charSombra) { (f as any).__charSombra = true; f.body.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) for (const mt of (Array.isArray(m.material) ? m.material : [m.material])) sombraSuave(mt); }); }
    // personajes: en la cocina horneada, reflejo + ambiente del cielo por material (envMap), como dice luz.json
    const want = this.baked ? this.set!.envTex : null;
    if (want !== this.charEnv) { this.charEnv = want; for (const f of this.figs.values()) f.body.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) for (const mt of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[]) { mt.envMap = want; mt.envMapIntensity = LOOK.charEnv; mt.needsUpdate = true; } }); }
    this.root.updateMatrixWorld(true);
    // llaves en el cinturón del padre
    const pf = this.figs.get("padre"); this.keys.visible = keysOn(t) && !!pf && pf.root.visible;
    if (this.keys.visible && pf) {
      if (keysHeld(t)) { this.keys.position.copy(pf.world("mano_L", [0, -0.075, 0.01])); this.keys.scale.setScalar(1.6); this.keys.rotation.set(0, pf.root.rotation.y, Math.sin(t * 9) * 0.35 * Math.exp(-Math.max(0, t - 20.3) * 1.5)); }   // las ha cogido: cuelgan de su mano y tintinean
      else { const n = pf.n["cadera"]; this.keys.position.copy(n.localToWorld(new THREE.Vector3(0.1, 0.055, 0.09))); this.keys.scale.setScalar(1.6); this.keys.rotation.set(0, (pf.root.rotation.y), Math.sin(t * 6) * 0.15 + (t > 16 && t < 19 ? Math.sin(t * 19) * 0.3 : 0)); }   // tintinean con las palmadas
    }
    // periódico del abuelo
    this.paper.visible = paperOn(t) && !(t >= 47.5 && t < 53.5);
    this.paper.position.set(...h(4.76, 0.95, 8.6));   // [mundos] +5 cm con el Abuelo (asiento −0,12)
      // capa 5: entre sus manos (medido: manos en x 4,78; antes flotaba 18 cm por delante) this.paper.rotation.set(0, Math.PI / 2, 0); this.paper.rotateX(-0.2);
    ((this.paper as any).flip as THREE.Object3D).rotation.y = Math.PI * paperFlip(t);
    // dinosaurio en bici disparando hamburguesas — [mundos] set horneado + rig (mundos.ts); de reserva, el procedural
    if (this.dinoSet) poseDino(this.dinoSet, t, (tt) => camAtMente(tt));
    else if (this.dino) { const dn = this.dino; const dx = dinoX(t);
    dn.rider.position.set(dx, 0, 6); dn.rider.rotation.set(0, Math.PI / 2, Math.sin(t * 6) * 0.05);
    for (const w of dn.wheels) w.rotation.x = -t * 8;
    dn.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 8 + i * Math.PI) * 0.7));
    dn.cannon.rotation.y = -0.9 + Math.sin(t * 3) * 0.2;
    dn.burgers.forEach((b, i) => { const s = burgerAt(t, i); b.visible = !!s; if (s) { b.position.set(...s.pos); b.rotation.set(s.rot, s.rot * 0.7, 0); } }); }
    void DINO;
    // arena: focos, público que salta, cinturón entre las manos, confeti — [mundos] estadio horneado (mundos.ts)
    if (this.arenaSet) { const af = this.figs.get("abuelo_arena"); poseArena(this.arenaSet, t, cam, af && af.root.visible && t >= 47.5 && t < 53.5 ? [af.world("mano_L", [0, -0.09, 0]), af.world("mano_R", [0, -0.09, 0])] : null); }
    const ar = this.arena; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), p3 = new THREE.Vector3();
    if (ar && t > 47 && t < 54) {
      ar.beams.forEach((b, i) => { const ang = t * 0.8 + i * 1.05; b.position.set(ar.root.position.x + Math.cos(ang) * 3, 7, ar.root.position.z + Math.sin(ang) * 3); b.lookAt(ar.root.position.x, 0, ar.root.position.z); b.rotateX(-Math.PI / 2); b.position.y = 7; });
      for (let i = 0; i < ar.crowd.count; i++) { const row = i % 12, ang = (Math.floor(i / 12) / (ar.crowd.count / 12)) * Math.PI * 2, r = 9 + row * 0.9; p3.set(Math.cos(ang) * r, 0.5 + row * 0.55 + Math.max(0, Math.sin(t * 9 + i * 0.7)) * 0.25, Math.sin(ang) * r); m4.compose(p3, q, sc); ar.crowd.setMatrixAt(i, m4); }
      ar.crowd.instanceMatrix.needsUpdate = true;
      const af = this.figs.get("abuelo_arena");
      if (af && af.root.visible) { const L = af.world("mano_L", [0, -0.09, 0]), Rr = af.world("mano_R", [0, -0.09, 0]); ar.belt.visible = true; ar.belt.position.copy(L).add(Rr).multiplyScalar(0.5); ar.belt.lookAt(cam.position); } else ar.belt.visible = false;
      for (let i = 0; i < ar.confetti.count; i++) { const ph = (t * 0.25 + i * 0.6180339) % 1, ang = i * 2.39996; p3.set(Math.cos(ang) * (1 + (i % 7)), 9 - ph * 9, Math.sin(ang) * (1 + (i % 7))); q.setFromEuler(new THREE.Euler(t * 3 + i, t * 2 + i, 0)); m4.compose(p3, q, sc); ar.confetti.setMatrixAt(i, m4); }
      ar.confetti.instanceMatrix.needsUpdate = true; ar.confetti.visible = t > 48.6;
    }
    const at = (id: string, node: string, off: V3 = [0, 0, 0]): V3 | null => { const f = this.figs.get(id); if (!f || !f.root.visible || !f.n[node]) return null; const w = f.world(node, off); return [w.x, w.y, w.z]; };
    this.fx.begin(); for (const e of fxAt(t, at, [cam.position.x, cam.position.y, cam.position.z])) this.fx.put(e.k, e.pos, e.size, cam, { rot: e.rot, alpha: e.alpha, add: e.add, tint: e.tint }); this.fx.end();
    // capa 6 AIR: sólo en la casa horneada (en los mundos imaginarios no hay rayo ni tazas)
    this.air?.update(t, cam, gl, this.baked && !this.airOff);
  }
}
