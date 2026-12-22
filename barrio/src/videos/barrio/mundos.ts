// [mundos 37,3–61] Mundos imaginarios HORNEADOS de la parte 1 (estudio/dino y estadio, INTEGRAR.md de cada set + qa/mundos/MEJORAS.md).
// Sustituyen a buildDinoWorld / buildArena de house.ts (que solo quedan de reserva si falta un GLB).
//  · Sets en modo "completa": todo MeshBasic (luz horneada). La exposición y el look de su luz.json los pone Mente.tsx (MUNDO_POST):
//    dino = exterior 2^0 = 1,0 · estadio = 2^−0,3 = 0,812 (la cocina, interior, va a 2^2,5).
//  · Las luces dinámicas de aquí solo tocan a lo dinámico (dino, bici, hamburguesas · Abuelo, cinturón, público, confeti).
//  · Dino: rig por nodos INT_* con pivote, IK de pedaleo, rueda apoyada en las galletas (dino_rig.json → camino_y), hamburguesas que
//    salen de la boca del cañón y acaban 0,8 m POR DETRÁS de la cámara, desplazadas a un lado (nunca "pop" en cuadro).
//  · Estadio: público en instancias GPU que salta, salvo las 7 personas sin grada debajo (estadio_publico_fijo.json); conos aditivos.
//  · En el navegador cada set solo es visible en su tramo; en Node (auditor, check_shots) siempre (geometría estática para las pruebas).
import * as THREE from "three";
import { DINO, ARENA } from "./house";
import { getSet, MUNDO_CIELOS, LUZ_SETS } from "./setCocina";
import { dinoX } from "./storyMente";
import RIG from "./sets/dino_rig.json";
import FOCOS from "./sets/estadio_focos.json";
import FIJO from "./sets/estadio_publico_fijo.json";

const BROWSER = typeof (globalThis as any).Image === "function";
export const T_DINO: [number, number] = [37.3, 42.3];
export const T_ARENA: [number, number] = [47.5, 53.5];
export type MundoK = "dino" | "estadio" | null;
export const mundoAt = (t: number): MundoK => (t >= T_DINO[0] && t < T_DINO[1] ? "dino" : t >= T_ARENA[0] && t < T_ARENA[1] ? "estadio" : null);
/** post de cada mundo: exposición (luz.json → renderer) y look AgX [contraste, saturación] */
export const MUNDO_POST = (k: "dino" | "estadio") => { const L = LUZ_SETS[k]; return { exp: L.renderer.toneMappingExposure as number, look: [L.look.contraste, L.look.saturacion] as [number, number] }; };

// cada mundo trabaja sobre CLONES de los GLB (geometría y materiales compartidos): se pueden crear varios WorldMente (auditor) sin robarse los nodos
const CL = new Map<string, THREE.Object3D>();
const clon = (k: string) => { let c = CL.get(k); if (!c) { const s = getSet(k); if (!s) throw new Error(`falta el set ${k}`); c = s.scene.clone(true); CL.set(k, c); } return c; };
const TK = new Map<string, THREE.Object3D>();
const take = (k: string, n: string) => { const key = k + "/" + n; let o = TK.get(key) ?? clon(k).getObjectByName(n); if (!o) throw new Error(`falta ${n} en ${k}`); TK.set(key, o); return o; };
const reparent = (parent: THREE.Object3D, child: THREE.Object3D) => { child.position.sub(parent.position); parent.add(child); };   // nodos sin rotación ni escala (repivotar.mjs)
const shadowsOn = (o: THREE.Object3D) => o.traverse((m: any) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; } });

// =============================================================================================== DINO
export type DinoSet = {
  root: THREE.Group; set: THREE.Object3D; rider: THREE.Group; cuerpo: THREE.Object3D; cabeza: THREE.Object3D; mandibula: THREE.Object3D; cola: THREE.Object3D;
  muslos: THREE.Object3D[]; piernas: THREE.Object3D[]; wheels: THREE.Object3D[]; bielas: THREE.Object3D; pedales: THREE.Object3D[]; cannon: THREE.Object3D;
  burgers: THREE.Object3D[]; sombra: THREE.Mesh; atrezzo: THREE.Object3D[]; env: THREE.Texture | null;
};
export function buildDinoSet(parent: THREE.Object3D): DinoSet | null {
  const s = getSet("dino"), da = getSet("dino_dinosaurio"), bi = getSet("dino_bici"), hb = getSet("dino_hamburguesa"); if (!s || !da || !bi || !hb) return null;
  CL.clear(); TK.clear(); const g = new THREE.Group(); g.name = "mundo_dino"; g.position.copy(DINO); parent.add(g); const setO = clon("dino"); g.add(setO);
  const rider = new THREE.Group(); rider.name = "dino_rider"; g.add(rider);
  const D = (n: string) => take("dino_dinosaurio", "INT_dino_" + n), B = (n: string) => take("dino_bici", "INT_bici_" + n);
  for (const n of ["cuadro", "rueda_tras", "rueda_del", "bielas", "pedal_L", "pedal_R", "canon"]) rider.add(B(n));
  const cuerpo = D("cuerpo"); rider.add(cuerpo);
  const cabeza = D("cabeza"), mandibula = D("mandibula"), cola = D("cola"), muslos = [D("muslo_L"), D("muslo_R")], piernas = [D("pierna_L"), D("pierna_R")];
  for (const o of [cabeza, cola, D("brazo_L"), D("brazo_R"), ...muslos]) reparent(cuerpo, o);
  reparent(cabeza, mandibula); reparent(muslos[0], piernas[0]); reparent(muslos[1], piernas[1]);
  shadowsOn(rider);
  const proto = take("dino_hamburguesa", "INT_hamburguesa"); proto.removeFromParent(); shadowsOn(proto);
  const burgers = Array.from({ length: 8 }, (_, i) => { const b = proto.clone(); b.name = `burger_${i}`; b.visible = false; g.add(b); return b; });
  // sombra del atrezzo sobre el camino (el set es MeshBasic y no recibe sombras)
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(60, 4), new THREE.ShadowMaterial({ opacity: 0.35, color: "#5a2a4a" }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.set(0, 0.003, 6); sombra.receiveShadow = true; sombra.name = "dino_sombra"; g.add(sombra);
  return { root: g, set: setO, rider, cuerpo, cabeza, mandibula, cola, muslos, piernas, wheels: [B("rueda_tras"), B("rueda_del")], bielas: B("bielas"),
    pedales: [B("pedal_L"), B("pedal_R")], cannon: B("canon"), burgers, sombra, atrezzo: [rider, ...burgers], env: null };
}
// --- rig (dino_rig.json, motor local del rider; frente +z)
const RV = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const BB = RV(RIG.eje_bielas), R_RUEDA = RIG.radio_rueda, BIELA = RIG.biela;
const camino = (x: number) => { const c = RIG.camino_y as any; const f = (x - c.x0) / c.dx, i = Math.max(0, Math.min(c.y.length - 2, Math.floor(f))), u = Math.max(0, Math.min(1, f - i)); return c.y[i] * (1 - u) + c.y[i + 1] * u; };
/** altura del rider: la rueda que pisa más alto manda (galletas a 0,000 / 0,012, juntas a −0,03) */
export const riderY = (t: number) => Math.max(camino(dinoX(t) + RIG.rueda_tras[2]), camino(dinoX(t) + RIG.rueda_del[2]));
const fase = (t: number) => ((dinoX(t) - dinoX(T_DINO[0])) / R_RUEDA) * 0.55;   // cadencia (piñones 0,55)
const pedal = (phi: number, side: number) => { const a = phi + (side < 0 ? 0 : Math.PI); return new THREE.Vector3(side * RIG.pedal_x, BB.y - BIELA * Math.sin(a), BB.z + BIELA * Math.cos(a)); };
const ang = (v: THREE.Vector3) => Math.atan2(v.z, v.y);
function ik(hip: THREE.Vector3, ankle: THREE.Vector3, L1 = RIG.muslo, L2 = RIG.espinilla) {
  const Dv = ankle.clone().sub(hip); const dd = Math.min(Dv.length(), L1 + L2 - 1e-3); const u = Dv.normalize();
  const a = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), hh = Math.sqrt(Math.max(L1 * L1 - a * a, 0));
  const n = new THREE.Vector3(0, 0, 1).addScaledVector(u, -u.z).normalize();   // rodilla hacia delante
  return hip.clone().addScaledVector(u, a).addScaledVector(n, hh);
}
/** disparos: uno cada 0,42 s desde 38,4 (8 hamburguesas), vuelo 0,9 s */
export const BURGER_T0 = (i: number) => 38.4 + i * 0.42;
const BURGER_VUELO = 0.9;
const canonAng = (t: number) => -0.9 + Math.sin(t * 3) * 0.2;
/** boca del cañón en coordenadas de MUNDO en t (analítico: no depende del fotograma anterior) */
export function bocaCanon(t: number): THREE.Vector3 {
  const a = canonAng(t), m = new THREE.Vector3(0, 0.2, 0.58).applyAxisAngle(new THREE.Vector3(0, 1, 0), a).add(RV(RIG.canon));   // rider local
  return new THREE.Vector3(DINO.x + dinoX(t) + m.z, DINO.y + riderY(t) + m.y, DINO.z + 6 - m.x);   // rider.rotation.y = π/2: (x, z) → (z, −x)
}
type CamFn = (t: number) => { pos: [number, number, number]; at: [number, number, number] };
/** posición de la hamburguesa i en t: de la boca del cañón (t0) a 0,8 m por DETRÁS de la cámara del instante de llegada, a un lado y arriba/abajo
 *  (MEJORAS mundos: antes desaparecía a 1 m de la cámara dentro del encuadre) */
export function burgerPos(t: number, i: number, camAt: CamFn): { pos: THREE.Vector3; rot: number } | null {
  const t0 = BURGER_T0(i), u = (t - t0) / BURGER_VUELO; if (u < 0 || u > 1) return null;
  const s = bocaCanon(t0), c = camAt(t0 + BURGER_VUELO), P = new THREE.Vector3(...c.pos), f = new THREE.Vector3(...c.at).sub(P).normalize();
  const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(r, f);
  const e = P.clone().addScaledVector(f, -0.8).addScaledVector(r, (i % 2 ? 1 : -1) * (0.7 + 0.2 * (i % 3))).addScaledVector(up, i % 2 ? 0.35 : -0.35);
  const p = s.clone().lerp(e, u); p.y += Math.sin(u * Math.PI) * 1.2;
  return { pos: p, rot: t * 9 + i };
}
const pulso = (t: number) => { let k = 0; for (let i = 0; i < 8; i++) { const d = (t - BURGER_T0(i)) / 0.25; if (d > 0 && d < 1) k = Math.max(k, Math.sin(d * Math.PI)); } return k; };
export function poseDino(dn: DinoSet, t: number, camAt: CamFn) {
  dn.root.visible = !BROWSER || mundoAt(t) === "dino" || (t >= T_DINO[0] - 0.05 && t < T_DINO[1] + 0.05);
  const x = dinoX(t); dn.rider.position.set(x, riderY(t), 6); dn.rider.rotation.set(0, Math.PI / 2, 0);
  const d = x - dinoX(T_DINO[0]); for (const w of dn.wheels) w.rotation.x = d / R_RUEDA;
  const phi = fase(t); dn.bielas.rotation.x = phi;
  dn.pedales[0].position.copy(pedal(phi, -1)); dn.pedales[1].position.copy(pedal(phi, 1));
  // balanceo del cuerpo (pivote en el sillín) ANTES de la IK: la cadera real se mueve con él (±2,5 cm)
  dn.cuerpo.position.set(0, 1.2 + Math.abs(Math.sin(phi)) * 0.025, -0.05); dn.cuerpo.rotation.set(0, 0, Math.sin(phi) * 0.04);
  for (const [k, s] of [[0, -1], [1, 1]] as const) {
    const side = s < 0 ? "L" : "R", H = RV((RIG as any)["cadera_" + side]), A = pedal(phi, s).add(new THREE.Vector3(s * 0.04, 0.15, -0.05));
    const Hc = H.clone().add(new THREE.Vector3(0, dn.cuerpo.position.y - 1.2, 0));   // la cadera sube con el cuerpo
    const K = ik(Hc, A), K0 = RV((RIG.rodilla_reposo as any)[side]), A0 = RV((RIG.tobillo_reposo as any)[side]);
    dn.muslos[k].rotation.x = ang(K.clone().sub(Hc)) - ang(K0.clone().sub(H));
    dn.piernas[k].rotation.x = ang(A.clone().sub(K)) - ang(A0.clone().sub(K0)) - dn.muslos[k].rotation.x;
  }
  dn.cabeza.rotation.x = Math.sin(t * 6) * 0.05; dn.cola.rotation.y = Math.sin(t * 5) * 0.18;
  dn.mandibula.rotation.x = 0.35 * pulso(t);   // boca abierta en cada disparo
  dn.cannon.rotation.y = canonAng(t);
  // pop-in de 10 f al salir del cañón (RECETAS §5: 0,3 → 1 (f4) → 1,1 (f7) → 1): no "aparece" de golpe en la boca
  dn.burgers.forEach((b, i) => { const s = burgerPos(t, i, camAt); b.visible = !!s; if (s) { const f = (t - BURGER_T0(i)) * 60; b.scale.setScalar(f >= 10 ? 1 : f < 4 ? 0.3 + 0.7 * (f / 4) : f < 7 ? 1 + 0.1 * ((f - 4) / 3) : 1.1 - 0.1 * ((f - 7) / 3)); b.position.copy(s.pos).sub(DINO); b.rotation.set(s.rot, s.rot * 0.7, 0); } });
}

// =============================================================================================== ESTADIO
export type ArenaSet = {
  root: THREE.Group; set: THREE.Object3D; beams: THREE.Object3D[]; crowd: { mesh: THREE.InstancedMesh; base: THREE.Matrix4[]; fijo: boolean[]; i0: number }[];
  belt: THREE.Object3D; confetti: THREE.InstancedMesh; luces: THREE.Light[]; sombra: THREE.Mesh;
};
const BEAM_MAT = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  uniforms: { uCol: { value: new THREE.Color("#fff2d8") }, uOp: { value: 0.1 } },
  // degradado: se apaga con la distancia a la lente (origen del nodo) y en los bordes del cono (fresnel)
  vertexShader: "varying float vD; varying vec3 vN; varying vec3 vV; void main(){ vD = length(position); vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
  fragmentShader: "uniform vec3 uCol; uniform float uOp; varying float vD; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); float k = (1.0 - smoothstep(0.4, 7.6, vD)) * smoothstep(0.0, 0.6, vD); gl_FragColor = vec4(uCol * uOp * f * k * 2.0, 1.0); }",
});
export function buildArenaSet(parent: THREE.Object3D): ArenaSet | null {
  const s = getSet("estadio"), ci = getSet("estadio_cinturon"), co = getSet("estadio_conos"); if (!s || !ci || !co) return null;
  CL.clear(); TK.clear(); const g = new THREE.Group(); g.name = "mundo_estadio"; g.position.copy(ARENA); parent.add(g); const setO = clon("estadio"); g.add(setO);
  setO.updateMatrixWorld(true);
  // público: InstancedMesh del GLB (EXT_mesh_gpu_instancing). Matriz original de cada instancia; las 7 sin grada debajo no saltan
  const fijos = (FIJO as any).personas.map((p: any) => new THREE.Vector3(...p.pies));
  const crowd: ArenaSet["crowd"] = []; let i0 = 0; const tmp = new THREE.Matrix4(), pp = new THREE.Vector3();
  setO.traverse((o: any) => {
    if (!o.isInstancedMesh) return; const base: THREE.Matrix4[] = [], fijo: boolean[] = [];
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, tmp); base.push(tmp.clone()); pp.setFromMatrixPosition(tmp.clone().premultiply(o.matrixWorld)); fijo.push(fijos.some((f: THREE.Vector3) => f.distanceTo(pp) < 0.15)); }
    o.castShadow = false; o.frustumCulled = false; crowd.push({ mesh: o, base, fijo, i0 }); i0 += o.count;
  });
  const beams: THREE.Object3D[] = []; const bm = BEAM_MAT();
  for (let i = 1; i <= 8; i++) { const c = take("estadio_conos", "INT_cono_" + i); c.traverse((m: any) => { if (m.isMesh) { m.material = bm; m.castShadow = false; m.renderOrder = 5; } }); g.add(c); beams.push(c); }
  const belt = take("estadio_cinturon", "INT_cinturon"); shadowsOn(belt); belt.visible = false; g.add(belt);
  // confeti (como antes): paleta del espectáculo
  const cols = ["#ff5a5a", "#5ab0ff", "#ffd23a", "#7cff7a", "#ff8ae0", "#ffffff", "#ffa24a"], col = new THREE.Color();
  const confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.06, 0.1), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5, metalness: 0.3, fog: false }), 400);
  for (let i = 0; i < 400; i++) confetti.setColorAt(i, col.set(cols[i % cols.length])); confetti.frustumCulled = false; confetti.visible = false; g.add(confetti);
  // luces dinámicas (luz.json → luces_dinamicas_motor): SOLO Abuelo, cinturón, público y confeti
  const L = LUZ_SETS.estadio, ld = (L.luces_dinamicas_motor?.luces ?? []) as any[], luces: THREE.Light[] = [];
  const cen = new THREE.SpotLight(new THREE.Color().setRGB(1, 0.84, 0.64, THREE.LinearSRGBColorSpace), 8 * 51.725, 0, 0.3, 0.45, 2);
  cen.position.set(0, 8, 0); cen.target.position.set(0, 1.06, 0); cen.castShadow = true; cen.shadow.mapSize.set(1024, 1024); cen.shadow.bias = -0.0004; cen.shadow.normalBias = 0.02;
  g.add(cen, cen.target); luces.push(cen);
  for (const l of ld.filter((x) => /^Contra_/.test(x.nombre))) {
    const sp = new THREE.SpotLight(new THREE.Color().setRGB(l.color_lineal[0], l.color_lineal[1], l.color_lineal[2], THREE.LinearSRGBColorSpace), l.intensity, 0, l.angle ?? 0.19, l.penumbra ?? 0.5, 2);
    sp.position.set(...(l.posicion as [number, number, number])); sp.target.position.set(...(l.apunta_a as [number, number, number])); g.add(sp, sp.target); luces.push(sp);
  }
  // relleno frontal suave (no está en luz.json): con solo el cenital la cara del Abuelo quedaba en sombra bajo las cejas (stills de integración)
  const fill = new THREE.SpotLight(new THREE.Color().setRGB(1, 0.9, 0.8, THREE.LinearSRGBColorSpace), 170, 0, 0.32, 0.9, 2); fill.position.set(0, 4.6, 8.5); fill.target.position.set(0, 2.3, 0); g.add(fill, fill.target); luces.push(fill);
  const hemi = new THREE.HemisphereLight(new THREE.Color().setRGB(0.45, 0.3, 1.0, THREE.LinearSRGBColorSpace), new THREE.Color().setRGB(0.08, 0.04, 0.15, THREE.LinearSRGBColorSpace), 0.6); g.add(hemi); luces.push(hemi);
  for (const l of luces) l.visible = false;
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 5.9), new THREE.ShadowMaterial({ opacity: 0.45 })); sombra.rotation.x = -Math.PI / 2; sombra.position.set(0, 1.063, 0); sombra.receiveShadow = true; sombra.name = "lona_sombra"; g.add(sombra);
  return { root: g, set: setO, beams, crowd, belt, confetti, luces, sombra };
}
export function poseArena(ar: ArenaSet, t: number, cam: THREE.Camera, manos: [THREE.Vector3, THREE.Vector3] | null) {
  const on = mundoAt(t) === "estadio"; ar.root.visible = !BROWSER || on || (t >= T_ARENA[0] - 0.05 && t < T_ARENA[1] + 0.05);
  for (const l of ar.luces) l.visible = on;
  if (!(t > T_ARENA[0] - 0.5 && t < T_ARENA[1] + 0.5)) return;
  // conos: barrido suave desde la lente
  ar.beams.forEach((b, i) => { b.rotation.x = 0.12 * Math.sin(t * 0.8 + i); b.rotation.z = 0.12 * Math.sin(t * 0.8 + i + 1.7); });
  // público que salta (Δy = max(0, sin(t·9 + i·0,7))·0,25), los fijos no
  const m = new THREE.Matrix4();
  for (const c of ar.crowd) { for (let i = 0; i < c.base.length; i++) { const gi = c.i0 + i, dy = c.fijo[i] ? 0 : Math.max(0, Math.sin(t * 9 + gi * 0.7)) * 0.25; m.copy(c.base[i]); m.elements[13] += dy; c.mesh.setMatrixAt(i, m); } c.mesh.instanceMatrix.needsUpdate = true; }
  // cinturón entre las manos del Abuelo, de cara a la cámara (frente +z local)
  if (manos) { ar.belt.visible = true; ar.belt.position.copy(manos[0]).add(manos[1]).multiplyScalar(0.5).sub(ARENA); ar.belt.lookAt(cam.position); } else ar.belt.visible = false;
  const q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), p3 = new THREE.Vector3();
  for (let i = 0; i < ar.confetti.count; i++) { const ph = (t * 0.25 + i * 0.6180339) % 1, an = i * 2.39996; p3.set(Math.cos(an) * (1 + (i % 7)), 9 - ph * 9, Math.sin(an) * (1 + (i % 7))); q.setFromEuler(new THREE.Euler(t * 3 + i, t * 2 + i, 0)); m.compose(p3, q, sc); ar.confetti.setMatrixAt(i, m); }
  ar.confetti.instanceMatrix.needsUpdate = true; ar.confetti.visible = t > 48.6;
}

// =============================================================================================== luz/cielo por fotograma
let PM_DINO: THREE.Texture | null = null;
/** cielo, niebla, sol y reflejos de los mundos. Llamar DESPUÉS de env.apply (lo sobrescribe en los mundos y lo deja como estaba fuera) */
export function luzMundo(k: MundoK, scene: THREE.Scene, gl: THREE.WebGLRenderer, env: { sky: THREE.Object3D; clouds: THREE.Object3D; sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight },
  dn: DinoSet | null, ar: ArenaSet | null) {
  const mine = (k === "dino" && !!dn) || (k === "estadio" && !!ar);
  env.sky.visible = !mine; env.clouds.visible = !mine;
  if (!mine) { if ((scene as any).__mundoBg) { scene.background = null; (scene as any).__mundoBg = false; } env.sun.castShadow = true; return; }
  (scene as any).__mundoBg = true; scene.environment = null;
  if (scene.fog) (scene.fog as THREE.FogExp2).density = 0;
  env.hemi.intensity = 0;
  if (k === "dino" && dn) {
    const L = LUZ_SETS.dino, s = L.sol, sun = env.sun, cielo = MUNDO_CIELOS.dino;
    scene.background = cielo ?? new THREE.Color("#ffc6dc");
    if (cielo && !PM_DINO && (gl as any).capabilities) { const pm = new THREE.PMREMGenerator(gl); PM_DINO = pm.fromEquirectangular(cielo).texture; pm.dispose(); }
    if (PM_DINO && dn.env !== PM_DINO) { dn.env = PM_DINO; for (const o of dn.atrezzo) o.traverse((m: any) => { if (!m.isMesh) return; for (const mt of (Array.isArray(m.material) ? m.material : [m.material])) if (mt.isMeshStandardMaterial) { mt.envMap = PM_DINO; mt.envMapIntensity = 1; mt.needsUpdate = true; } }); }
    sun.color.setRGB(s.color_lineal[0], s.color_lineal[1], s.color_lineal[2], THREE.LinearSRGBColorSpace); sun.intensity = s.intensity; sun.castShadow = true;
    // sombra ortográfica ±3 m que sigue al rider
    const c = dn.rider.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 1.2, 0)), dir = new THREE.Vector3(...(s.direccion_hacia_sol as [number, number, number])).normalize();
    sun.target.position.copy(c); sun.position.copy(c).addScaledVector(dir, 20); sun.target.updateMatrixWorld();
    const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -3; sc.right = 3; sc.top = 3; sc.bottom = -3; sc.near = 1; sc.far = 45; sc.updateProjectionMatrix();
    sun.shadow.bias = s.sombra.bias; sun.shadow.normalBias = s.sombra.normalBias; sun.shadow.radius = s.sombra.radius;
  } else {
    scene.background = new THREE.Color("#0a0618"); env.sun.intensity = 0; env.sun.castShadow = false;
  }
}
