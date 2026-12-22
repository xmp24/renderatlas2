// Mundo de la PARTE 2: calle + panadería (horneadas) + estadio sin ring (concierto del Panadero), reparto y atrezzo hecho en three.js.
import * as THREE from "three";
import { buildEnv, Env, MOODS } from "../env";
import { FxPool } from "../fx";
import { Figure } from "../cast3d";
import { HOUSE, ARENA } from "../house";
import { getSetP2, LUZ_P2, CIELOS, envOn } from "./setsP2";
import type { SetK } from "./storyP2";
import { ROLES, T_ESC, BREAD, CHAIN_DROP, PEDAL_DROP, COINS, bikeAt, bikeYaw, bikeDist, RIDE, VEC_CAN, STAGE_Y, thinkers, ROLE_OF, C, P, A } from "./storyP2";
import FIJO from "../sets/estadio_publico_fijo.json";

type V3 = [number, number, number];
export const LOOKP2 = { charEnv: 0.35, hemiK: 0.35 };
const std = (c: string, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const cast = (o: THREE.Object3D) => { o.traverse((m: any) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

// ---------------------------------------------------------------- atrezzo
function makeBaguette(len = 0.55, r = 0.034) {
  const g = new THREE.Group(); g.name = "barra";
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(r, len - 2 * r, 6, 14), std("#d99a4e", 0.75)); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.8); g.add(body);
  for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.32, r * 1.2, 3, 8), std("#f2d9a6", 0.9)); c.position.set(-len * 0.32 + i * len * 0.16, r * 0.62, 0); c.rotation.set(0, 0.5, Math.PI / 2 - 0.3); g.add(c); }
  return cast(g);
}
function makeBike() {
  const g = new THREE.Group(); g.name = "bici"; const red = std("#d23a2e", 0.35, 0.3), blk = std("#1e1c20", 0.8), steel = std("#c8c8cc", 0.3, 0.9), R = 0.27;
  const wheel = () => { const w = new THREE.Group(); w.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.028, 8, 28), blk)); w.add(new THREE.Mesh(new THREE.TorusGeometry(R - 0.03, 0.008, 4, 24), steel));
    for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, R - 0.03, 3), steel); s.position.set(Math.cos(i * 0.5236) * (R - 0.03) / 2, Math.sin(i * 0.5236) * (R - 0.03) / 2, 0); s.rotation.z = i * 0.5236 - Math.PI / 2; w.add(s); }
    w.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.07, 10).rotateX(Math.PI / 2), steel)); w.rotation.y = Math.PI / 2; return w; };
  const wf = wheel(), wb = wheel(); wf.position.set(0, R, 0.42); wb.position.set(0, R, -0.42); g.add(wf, wb);
  const tube = (a: V3, b: V3, r = 0.02, m = red) => { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, v.length(), 8), m); c.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); g.add(c); return c; };
  const BB: V3 = [0, 0.27, -0.02], ST: V3 = [0, 0.58, -0.16], HD: V3 = [0, 0.62, 0.3];
  tube(BB, ST); tube(ST, HD); tube(BB, HD); tube(BB, [0, R, -0.42], 0.014); tube(ST, [0, R, -0.42], 0.014); tube(HD, [0, R, 0.42], 0.016, steel);
  tube([0, 0.62, 0.3], [0, 0.74, 0.27], 0.016, steel); tube([-0.24, 0.75, 0.25], [0.24, 0.75, 0.25], 0.014, steel);
  for (const s of [-1, 1]) { const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 8), blk); gr.rotation.z = Math.PI / 2; gr.position.set(s * 0.22, 0.75, 0.25); g.add(gr); }
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.2), blk); seat.position.set(0, 0.63, -0.18); g.add(seat); tube(ST, [0, 0.62, -0.17], 0.012, steel);
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.2), std("#c9a36a", 0.9)); basket.position.set(0, 0.62, 0.46); g.add(basket);
  const crank = new THREE.Group(); crank.position.set(0, 0.27, -0.02); g.add(crank);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 18).rotateZ(Math.PI / 2), steel); ring.position.x = 0.045; crank.add(ring);
  const pedals: THREE.Object3D[] = [];
  for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.14, 0.02), steel); arm.position.set(s * 0.075, -s * 0.06, 0); crank.add(arm); const pd = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.05), blk); pd.position.set(s * 0.11, -s * 0.13, 0); pd.name = "pedal" + s; crank.add(pd); pedals.push(pd); }
  // cadena: lazo entre el plato y el piñón (cae al suelo en CHAIN_DROP)
  const pts: THREE.Vector3[] = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; const z = Math.cos(a) > 0 ? -0.02 + Math.cos(a) * 0.075 : -0.42 + Math.cos(a) * 0.04; pts.push(new THREE.Vector3(0.05, 0.27 + Math.sin(a) * (Math.cos(a) > 0 ? 0.075 : 0.04) + (Math.cos(a) > 0 ? 0 : 0), z)); }
  const chain = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, 0.006, 5, true), std("#5a5a60", 0.4, 0.8)); chain.name = "cadena"; g.add(chain);
  return { g: cast(g), wf, wb, crank, chain, pedals };
}
function makeCan() {   // regadera rosa de la Vecina (pico hacia +z)
  const g = new THREE.Group(); const m = std("#e86a9a", 0.45, 0.1);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.16, 16), m); g.add(b);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.24, 8), m); sp.position.set(0, 0.06, 0.14); sp.rotation.x = 0.9; g.add(sp);
  const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.015, 0.03, 10), m); rose.position.set(0, 0.135, 0.235); rose.rotation.x = 0.9; g.add(rose);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.01, 6, 14, Math.PI), m); h.position.set(0, 0.1, -0.02); h.rotation.y = Math.PI / 2; g.add(h);
  return cast(g);
}
function makeGuitar() {   // guitarra eléctrica con forma de barra de pan (mástil = barra; cuerpo = dos hogazas)
  const g = new THREE.Group(); g.name = "guitarra";
  const neck = makeBaguette(0.95, 0.04); neck.position.x = 0.45; g.add(neck);
  for (const [x, y, s] of [[-0.08, 0.06, 0.2], [-0.1, -0.09, 0.22]] as const) { const lo = new THREE.Mesh(new THREE.SphereGeometry(s, 18, 12), std("#c98a42", 0.7)); lo.position.set(x, y, 0); lo.scale.set(1.1, 0.85, 0.42); g.add(lo); }
  for (let i = 0; i < 3; i++) { const pk = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.02), std("#202020", 0.4)); pk.position.set(-0.05 + i * 0.07, -0.02, 0.09); g.add(pk); }
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 1.1, 3), std("#f4f4f4", 0.2, 1)); s.rotation.z = Math.PI / 2; s.position.set(0.38, -0.024 + i * 0.016, 0.07); g.add(s); }
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.04), std("#3a1f12", 0.5)); head.position.set(0.95, 0, 0); g.add(head);
  return cast(g);
}
function makeStage() {   // tarima del concierto en el centro del estadio (sin ring)
  const g = new THREE.Group(); g.name = "escenario";
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, STAGE_Y, 5.0), std("#1c1a22", 0.7)); deck.position.set(0, STAGE_Y / 2, 0); g.add(deck);
  const top = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.04, 5.1), std("#2c2a34", 0.5)); top.position.set(0, STAGE_Y + 0.0, 0); g.add(top);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(7.32, 0.08, 0.06), new THREE.MeshStandardMaterial({ color: "#ffcf5a", emissive: "#ffb020", emissiveIntensity: 1.2 })); trim.position.set(0, STAGE_Y - 0.06, 2.55); g.add(trim);
  for (const s of [-1, 1]) { for (let k = 0; k < 2; k++) { const amp = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.75, 0.6), std("#111114", 0.6)); amp.position.set(s * 2.6, STAGE_Y + 0.38 + k * 0.76, -1.6); g.add(amp);
    const grill = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.6), std("#33303a", 0.9)); grill.position.set(s * 2.6, STAGE_Y + 0.38 + k * 0.76, -1.295); g.add(grill); } }
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 6), std("#888", 0.3, 0.9)); stand.position.set(-1.5, STAGE_Y + 0.75, 1.6); g.add(stand);
  const mic = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), std("#333", 0.3, 0.6)); mic.position.set(-1.5, STAGE_Y + 1.52, 1.6); g.add(mic);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 12), std("#333", 0.4, 0.5)); base.position.set(-1.5, STAGE_Y + 0.01, 1.6); g.add(base);
  return cast(g);
}

export class WorldP2 {
  root = new THREE.Group(); env: Env; fx: FxPool; figs = new Map<string, Figure>(); air: any = null;
  set = { root: new THREE.Group() } as { root: THREE.Group }; calle: THREE.Object3D | null; pan: THREE.Object3D | null; estadio: THREE.Group | null = null;
  bread = makeBaguette(); bread2 = makeBaguette(); can = makeCan(); bike = makeBike(); guitar = makeGuitar(); coins = new THREE.Group(); rag: THREE.Mesh;
  campanilla: THREE.Object3D | null = null; cancela: THREE.Object3D | null = null; puertaNico: THREE.Object3D | null = null;
  flour: THREE.InstancedMesh; crowd: { mesh: THREE.InstancedMesh; base: THREE.Matrix4[]; fijo: boolean[]; i0: number }[] = []; beams: THREE.Object3D[] = []; luces: THREE.Light[] = [];
  setK: SetK = "calle"; private envDone = false; private charEnvT: THREE.Texture | null | undefined = undefined; pm: Record<string, THREE.Texture> = {};
  constructor() {
    this.env = buildEnv();
    this.root.add(this.env.sky, this.env.sun, this.env.sun.target, this.env.hemi, this.env.clouds);
    this.root.add(this.set.root);
    // calle en el mundo de la casa; panadería con M_PAN
    const cs = getSetP2("calle"); this.calle = cs ? cs.scene.clone(true) : null;
    if (this.calle) { const g = new THREE.Group(); g.name = "set_calle"; g.position.copy(HOUSE); g.add(this.calle); this.set.root.add(g);
      this.cancela = this.calle.getObjectByName("INT_cancela_Vecina") ?? null; this.puertaNico = this.calle.getObjectByName("INT_puerta_Nico") ?? null; }
      // interior de la casa de Nico (no se carga la cocina en la parte 2): caja oscura cálida tras la fachada (puerta y ventanas no muestran cielo)
    { const box = new THREE.Mesh(new THREE.BoxGeometry(6.0, 5.4, 14.2), new THREE.MeshBasicMaterial({ color: "#2a1d16", side: THREE.BackSide })); const q = C(3.4, -4.0, 2.7); box.position.set(q[0], q[1], q[2]); box.name = "interior_casa_Nico"; this.set.root.add(box);
      const hall = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.3), new THREE.MeshBasicMaterial({ color: "#5a4030" })); const hq = C(5.2, 1.6, 1.15); hall.position.set(hq[0], hq[1], hq[2]); hall.rotation.y = Math.PI / 2; this.set.root.add(hall); }
    const ps = getSetP2("panaderia"); this.pan = ps ? ps.scene.clone(true) : null;
    if (this.pan) { const g = new THREE.Group(); g.name = "set_panaderia"; g.position.set(HOUSE.x + 24.3, 0, HOUSE.z - 12.9); g.rotation.y = Math.PI / 2; g.add(this.pan); this.set.root.add(g); this.campanilla = this.pan.getObjectByName("INT_campanilla") ?? null; }
    // estadio sin ring + escenario
    const es = getSetP2("estadio");
    if (es) {
      const g = new THREE.Group(); g.name = "mundo_estadio"; g.position.copy(ARENA); const s = es.scene.clone(true); s.traverse((o) => { if (/^Z_ring|^Z_led/.test(o.name)) o.visible = false; });   // sin ring ni letreros LED del Abuelo ("CAMPEÓN ¡ABUELO!") g.add(s); g.add(makeStage()); this.set.root.add(g); this.estadio = g;
      s.updateMatrixWorld(true);
      const fijos = (FIJO as any).personas.map((p: any) => new THREE.Vector3(...p.pies)); let i0 = 0; const tmp = new THREE.Matrix4(), pp = new THREE.Vector3();
      s.traverse((o: any) => { if (!o.isInstancedMesh) return; const base: THREE.Matrix4[] = [], fijo: boolean[] = []; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, tmp); base.push(tmp.clone()); pp.setFromMatrixPosition(tmp.clone().premultiply(o.matrixWorld)); fijo.push(fijos.some((f: THREE.Vector3) => f.distanceTo(pp) < 0.15)); } o.castShadow = false; o.frustumCulled = false; this.crowd.push({ mesh: o, base, fijo, i0 }); i0 += o.count; });
      const co = null as any;   // conos de luz fuera: tapaban y lavaban la imagen del escenario (sustituidos por focos + destellos)
      if (co) { const bm = new THREE.MeshBasicMaterial({ color: "#fff0c8", transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); const cc = co.scene.clone(true);
        for (let i = 1; i <= 8; i++) { const c = cc.getObjectByName("INT_cono_" + i); if (!c) continue; c.traverse((m: any) => { if (m.isMesh) { m.material = bm; m.castShadow = false; m.renderOrder = 5; } }); g.add(c); this.beams.push(c); } }
      const key = new THREE.SpotLight(new THREE.Color(1, 0.86, 0.7), 420, 0, 0.32, 0.5, 2); key.position.set(0, 9, 3); key.target.position.set(0, STAGE_Y + 1, 0.4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0004; g.add(key, key.target);
      const fill = new THREE.SpotLight(new THREE.Color(1, 0.9, 0.85), 220, 0, 0.4, 0.9, 2); fill.position.set(0, 4.5, 9); fill.target.position.set(0, STAGE_Y + 1, 0); g.add(fill, fill.target);
      const rimA = new THREE.SpotLight(new THREE.Color(1, 0.3, 0.8), 260, 0, 0.35, 0.6, 2); rimA.position.set(-4, 7, -4); rimA.target.position.set(0, STAGE_Y + 1, 0.4); g.add(rimA, rimA.target);
      const rimB = new THREE.SpotLight(new THREE.Color(0.3, 0.6, 1), 260, 0, 0.35, 0.6, 2); rimB.position.set(4, 7, -4); rimB.target.position.set(0, STAGE_Y + 1, 0.4); g.add(rimB, rimB.target);
      const hemi = new THREE.HemisphereLight(new THREE.Color(0.45, 0.3, 1.0), new THREE.Color(0.08, 0.04, 0.15), 0.6); g.add(hemi);
      this.luces = [key, fill, rimA, rimB, hemi];
      const flour = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.022, 1), new THREE.MeshStandardMaterial({ color: "#fffaf0", roughness: 1, emissive: "#fff6e0", emissiveIntensity: 0.25 }), 500); flour.frustumCulled = false; flour.castShadow = false; g.add(flour); this.flour = flour;
    } else this.flour = new THREE.InstancedMesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), new THREE.MeshBasicMaterial(), 1);
    this.root.add(this.bread, this.bread2, this.can, this.bike.g, this.guitar, this.coins);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.003, 14), std("#e6b84a", 0.3, 0.9)); c.castShadow = true; this.coins.add(c); }
    this.rag = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.11), std("#c0392b", 0.95)); this.rag.castShadow = true; this.root.add(this.rag);
    this.bread2.name = "barra_cesta";
    this.fx = new FxPool(this.root);
  }
  private envFor(gl: THREE.WebGLRenderer, k: string) {
    if (this.pm[k] || !CIELOS[k] || !(gl as any).capabilities) return this.pm[k] ?? null;
    const pm = new THREE.PMREMGenerator(gl); this.pm[k] = pm.fromEquirectangular(CIELOS[k]).texture; pm.dispose(); return this.pm[k];
  }
  pose(t: number, scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera, focus: THREE.Vector3, setK: SetK = "calle") {
    this.setK = setK;
    const imag = setK === "estadio";
    this.env.apply(scene, gl, imag ? MOODS.noon : MOODS.interior, imag ? "noon" : "interior", focus, cam);
    if (!this.envDone && (gl as any).capabilities) { const ec = this.envFor(gl, "calle"), ep = this.envFor(gl, "panaderia"); if (this.calle) envOn(this.calle, ec); if (this.pan) envOn(this.pan, ep); this.envDone = true; }
    scene.environment = null; if (scene.fog) (scene.fog as THREE.FogExp2).density = 0;
    const BROWSER = typeof (globalThis as any).Image === "function";
    if (this.estadio) this.estadio.visible = !BROWSER || imag;
    for (const l of this.luces) l.visible = imag;
    this.env.sky.visible = !imag; this.env.clouds.visible = false;
    const sun = this.env.sun;
    if (imag) { scene.background = new THREE.Color("#0a0618"); sun.intensity = 0; sun.castShadow = false; this.env.hemi.intensity = 0; }
    else {
      const L = LUZ_P2[setK], s = L.sol; scene.background = CIELOS.calle ?? new THREE.Color("#bcd6f0");
      sun.color.setRGB(s.color_lineal[0], s.color_lineal[1], s.color_lineal[2], THREE.LinearSRGBColorSpace); sun.intensity = s.intensity; sun.castShadow = true;
      const dsun = new THREE.Vector3(...(s.direccion_hacia_sol as V3)).normalize();
      if (setK === "pan") dsun.set(dsun.z, dsun.y, -dsun.x);   // luz.json de la panadería en sus ejes locales → mundo (rotación +90°)
      const c = focus.clone(); sun.target.position.copy(c); sun.position.copy(c).addScaledVector(dsun, 25); sun.target.updateMatrixWorld();
      const sc = sun.shadow.camera as THREE.OrthographicCamera, R = 7; sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 1; sc.far = 60; sc.updateProjectionMatrix();
      sun.shadow.bias = s.sombra.bias; sun.shadow.normalBias = s.sombra.normalBias; sun.shadow.radius = s.sombra.radius;
      const hm = L.hemisferica; this.env.hemi.intensity = hm.intensity * LOOKP2.hemiK;
      if (setK === "pan") { this.env.hemi.color.setRGB(1.0, 0.82, 0.6, THREE.LinearSRGBColorSpace); this.env.hemi.groundColor.setRGB(0.55, 0.4, 0.28, THREE.LinearSRGBColorSpace); }
      else { this.env.hemi.color.setRGB(hm.skyColor_lineal[0], hm.skyColor_lineal[1], hm.skyColor_lineal[2], THREE.LinearSRGBColorSpace); this.env.hemi.groundColor.setRGB(...(hm.groundColor_lineal as V3), THREE.LinearSRGBColorSpace); }
    }
    // ---- reparto
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const v = new THREE.Vector3(); const live = new Set<string>();
    for (const r of ROLES) {
      if (t < r.t0 || t > r.t1) continue;
      if ((r.id === "rock") !== imag) continue;   // el Panadero del concierto solo en el estadio (y el de la tienda nunca allí)
      const p = r.pose(t); v.set(p.pos[0], p.pos[1] + 1, p.pos[2]).sub(cam.position);
      if (BROWSER && (v.length() > 80 || v.dot(fwd) < -3)) continue;
      let f = this.figs.get(r.id); if (!f) { f = new Figure(this.root, r.who, 1.65); this.figs.set(r.id, f); this.charEnvT = undefined; }
      f.show(p); live.add(r.id);
      const ex = r.extra?.(t); if (ex?.wink && f.n["Ojo_R"]) { const k = ex.wink; for (const n of ["Ojo_R", "Brillo_R"]) { const o = f.n[n]; o.scale.y *= Math.max(0.08, 1 - k); } if (f.n["Brillo_R"]) f.n["Brillo_R"].visible = k < 0.5; }
      const sn = typeof r.snap === "function" ? r.snap(t) : r.snap, sw = sn === true ? 1 : +(sn || 0); if (sw > 0 && !((p.lift ?? 0) > 0.2)) f.groundTo(p.pos[1], sw);
    }
    for (const [id, f] of this.figs) if (!live.has(id)) f.hide();
    const want = imag ? null : this.pm[setK === "pan" ? "panaderia" : "calle"] ?? null;
    if (want !== this.charEnvT) { this.charEnvT = want; for (const f of this.figs.values()) f.body.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) for (const mt of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[]) { mt.envMap = want; mt.envMapIntensity = LOOKP2.charEnv; mt.needsUpdate = true; } }); }
    this.root.updateMatrixWorld(true);
    const fig = (id: string) => { const f = this.figs.get(id); return f && f.root.visible ? f : null; };
    // ---- puertas y cancela
    if (this.puertaNico) this.puertaNico.rotation.y = (Math.PI / 2) * Math.min(1, Math.max(0, (t - 0.15) / 0.4)) * (t < 30 ? 1 : 1);
    if (this.cancela) this.cancela.rotation.y = -(80 * Math.PI) / 180;   // abierta hacia el jardín
    if (this.campanilla) { let a = 0; for (const t0 of [41.85, 81.4]) { const u = t - t0; if (u > 0 && u < 1.4) a += 0.5 * Math.sin(u * 22) * Math.exp(-u * 3); } this.campanilla.rotation.z = a; }
    // ---- regadera (mano derecha de la Vecina, pico hacia delante)
    const vf = fig("vecina") ?? fig("vecina_fondo");
    this.can.visible = !!vf;
    if (vf) { const hp = vf.world("mano_R", [0, -0.06, 0.02]); this.can.position.copy(hp).add(new THREE.Vector3(0, -0.06, 0)); this.can.rotation.set(0, vf.root.rotation.y, 0); const tilt = Math.max(win(t, VEC_CAN.riega[0], VEC_CAN.riega[1]), win(t, VEC_CAN.salpica[0], VEC_CAN.salpica[1]), win(t, VEC_CAN.gnomo[0], VEC_CAN.gnomo[1])); this.can.rotateX(0.75 * tilt); }
    // ---- barra (cesta → mano del Panadero → mano de Nico → cesta de la bici)
    const nf = fig("nico"), pf = fig("panadero");
    this.bread.visible = false; this.bread2.visible = false;
    const putBread = (b: THREE.Object3D, pos: THREE.Vector3, yaw: number, pitch = 0) => { b.visible = true; b.position.copy(pos); b.rotation.set(0, yaw, 0); b.rotateZ(pitch); };
    if (t >= BREAD.pan && t < BREAD.nico && pf) putBread(this.bread, pf.world("mano_R", [0, -0.07, 0.02]), pf.root.rotation.y, 0.15);
    else if (t >= BREAD.nico && t < BREAD.cesta && nf) {
      const two = t > 51.4 && t < 52.95; const hR = nf.world("mano_R", [0, -0.07, 0.02]);
      if (two) { const hL = nf.world("mano_L", [0, -0.07, 0.02]); putBread(this.bread, hR.clone().add(hL).multiplyScalar(0.5), nf.root.rotation.y, 0); }
      else if (t > 85.15 && t < 85.9) putBread(this.bread, hR, nf.root.rotation.y - Math.PI / 2, 0.6);
      else putBread(this.bread, hR, nf.root.rotation.y - (t > 79.6 ? Math.PI / 2 : 0.25), t > 79.6 ? 0.25 : 0.1);
      if (t > 52.0) this.bread.scale.set(1, 1 - 0.25 * Math.min(1, (t - 52) / 0.08), 1);
    }
    // ---- bici
    const b = bikeAt(t), by = (bikeYaw(t) * Math.PI) / 180; this.bike.g.visible = t >= T_ESC.e5 - 0.5 || t < 0;
    this.bike.g.position.set(b[0], b[1] + 0.03, b[2]); this.bike.g.rotation.set(0, by, t < RIDE[0] || t > 113.25 ? (t > 113.25 ? 0 : 0.12) : 0);
    const d = bikeDist(t); this.bike.wf.rotation.x = -d / 0.27; this.bike.wb.rotation.x = -d / 0.27;
    this.bike.crank.rotation.x = -(t > CHAIN_DROP ? bikeDist(CHAIN_DROP) / 0.27 * 1.1 + (t < CHAIN_DROP + 0.5 ? (t - CHAIN_DROP) * 30 : 15) : d / 0.27 * 1.1);
    // cadena: cae (CHAIN_DROP) y queda en el suelo, detrás
    const cu = t - CHAIN_DROP; const ch = this.bike.chain;
    if (cu > 0) { const fall = Math.min(1, cu / 0.28); ch.position.set(0, -0.26 * fall * fall + (cu > 0.28 && cu < 0.45 ? 0.03 * Math.sin((cu - 0.28) * 18) : 0), 0); ch.rotation.set(0, 0, 1.45 * fall); ch.scale.set(1, 1 - 0.7 * fall, 1); } else { ch.position.set(0, 0, 0); ch.rotation.set(0, 0, 0); ch.scale.set(1, 1, 1); }
    if (cu > 0) { const fixD = bikeDist(CHAIN_DROP + 0.02) - d; ch.position.z += fixD; }   // se queda donde cayó (la bici sigue rodando)
    const pd = this.bike.pedals[1], pu = t - PEDAL_DROP;
    if (pu > 0) { pd.position.set(0.11, 0.13, 0); const W = new THREE.Vector3(); this.bike.crank.updateMatrixWorld(true); pd.visible = false; this.pedalFx = { t: pu }; } else { pd.visible = true; pd.position.set(0.11, -0.13, 0); this.pedalFx = null; }
    // barra en la cesta de la bici
    if (t >= BREAD.cesta) { const bb = this.bike.g.localToWorld(new THREE.Vector3(0, 0.74, 0.46)); putBread(this.bread, bb, by + Math.PI / 2, 0.35); }
    // trapo en la mano del Tío; monedas en el mostrador
    const tf = fig("tio"); this.rag.visible = !!tf && t < 112; if (tf) { this.rag.position.copy(tf.world("mano_L", [0, -0.08, 0.03])); this.rag.rotation.set(0.3, tf.root.rotation.y, 0.2); }
    this.coins.visible = t >= COINS && t < 84.2; if (this.coins.visible) this.coins.children.forEach((c, i) => { const q = P(5.3 + 0.06 * i - 0.06, -2.5, 0.962 + Math.max(0, 0.2 * (1 - (t - COINS - i * 0.08) / 0.12))); c.position.set(q[0], q[1], q[2]); });
    // ---- guitarra-barra del rockero
    const rf = fig("rock"); this.guitar.visible = !!rf;
    if (rf) { const L = rf.world("mano_L", [0, -0.06, 0]), Rr = rf.world("mano_R", [0, -0.06, 0]); const body = rf.world("pecho", [0, -0.12, 0.17]); this.guitar.position.copy(body.clone().lerp(Rr, 0.45)); const dir = L.clone().sub(this.guitar.position); this.guitar.lookAt(this.guitar.position.clone().add(new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize().negate())); this.guitar.rotateY(Math.PI / 2); this.guitar.rotateZ(Math.atan2(dir.y, Math.hypot(dir.x, dir.z))); }
    // ---- estadio: público que salta, focos, harina
    if (this.estadio && (imag || !BROWSER)) {
      this.beams.forEach((bm, i) => { bm.rotation.x = 0.16 * Math.sin(t * 1.3 + i); bm.rotation.z = 0.16 * Math.sin(t * 1.1 + i + 1.7); });
      const m = new THREE.Matrix4();
      for (const c of this.crowd) { for (let i = 0; i < c.base.length; i++) { const gi = c.i0 + i, dy = c.fijo[i] ? 0 : Math.max(0, Math.sin(t * 11 + gi * 0.7)) * 0.32; m.copy(c.base[i]); m.elements[13] += dy; c.mesh.setMatrixAt(i, m); } c.mesh.instanceMatrix.needsUpdate = true; }
      const q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), p3 = new THREE.Vector3();
      for (let i = 0; i < this.flour.count; i++) {
        const burst = t >= 62.4 ? Math.min(1, (t - 62.4) / 0.6) : 0, ph = (t * 0.3 + i * 0.618) % 1, an = i * 2.39996, r = 0.5 + (i % 9) * 0.6;
        p3.set(Math.cos(an) * r * (0.4 + burst), 9 - ph * 8.5, Math.sin(an) * r * (0.4 + burst) + 0.5); q.setFromEuler(new THREE.Euler(t * 3 + i, t * 2 + i, 0)); sc.setScalar(t > 61.0 || !BROWSER ? 1 : 0); m.compose(p3, q, sc); this.flour.setMatrixAt(i, m);
      }
      this.flour.instanceMatrix.needsUpdate = true;
    }
    // ---- efectos 2D en el mundo
    const at = (id: string, node: string, off: V3 = [0, 0, 0]): V3 | null => { const f = fig(id); if (!f || !f.n[node]) return null; const w = f.world(node, off); return [w.x, w.y, w.z]; };
    this.fx.begin();
    for (const e of fxP2(t, at, [cam.position.x, cam.position.y, cam.position.z], this)) this.fx.put(e.k, e.pos, e.size, cam, { rot: e.rot, alpha: e.alpha, add: e.add, tint: e.tint, flat: e.flat });
    this.fx.end();
  }
  pedalFx: { t: number } | null = null;
}
const win = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / 0.3, (b - t) / 0.3));

// ---------------------------------------------------------------- efectos (brillo de pensamiento, agua, sudor, migas, harina, aceite…)
type Fx = { k: string; pos: V3; size: number; rot?: number; alpha?: number; add?: boolean; tint?: string; flat?: boolean };
const POPK = [[0, 0.3], [4, 1], [7, 1.1], [10, 1]];
const popInK = (f: number) => { if (f <= 0) return POPK[0][1]; for (let i = 1; i < POPK.length; i++) if (f <= POPK[i][0]) { const u = (f - POPK[i - 1][0]) / (POPK[i][0] - POPK[i - 1][0]); return POPK[i - 1][1] + (POPK[i][1] - POPK[i - 1][1]) * u; } return 1; };
const popOutK = (fo: number) => (fo >= 10 ? 1 : fo >= 7 ? 1 + 0.1 * (10 - fo) / 3 : 0.3 + 0.8 * Math.max(0, fo) / 7);
const awayFrom = (c: V3, cam: V3 | undefined, d: number): V3 => { if (!cam) return c; const v = [c[0] - cam[0], c[1] - cam[1], c[2] - cam[2]], l = Math.hypot(v[0], v[1], v[2]) || 1; return [c[0] + (v[0] / l) * d, c[1] + (v[1] / l) * d, c[2] + (v[2] / l) * d]; };
const smq = (x: number) => x * x * (3 - 2 * x);
function fxP2(t: number, at: (id: string, node: string, off?: V3) => V3 | null, cam: V3, w: WorldP2): Fx[] {
  const out: Fx[] = [];
  for (const th of thinkers(t)) {
    const id = ROLE_OF[th.who](t); const c0 = at(id, "cabeza", [0, 0.12, 0]); if (!c0) continue;
    const te = th.t0 - 0.2, f = (t - te) * 60, fo = (th.t1 + 0.1 - t) * 60;
    const sc = popInK(f) * popOutK(fo), al = Math.min(1, f / 4) * Math.min(1, Math.max(0, fo) / 10);
    const pulse = f < 12 ? Math.sin((Math.PI * f) / 12) : 0, breathe = 1 + 0.06 * Math.sin(((t - te) * Math.PI * 2) / 1.6);
    const c = awayFrom(c0, cam, 0.14), cb = awayFrom(c0, cam, 0.22);
    out.push({ k: "glow", pos: c, size: 0.95 * sc * breathe, alpha: (0.62 + 0.45 * pulse) * al, add: true });
    for (let i = 0; i < 2; i++) { const u = ((t - te) * 0.8 + i * 0.5) % 1; if (f < 4 + i * 20) continue; out.push({ k: "ring", pos: cb, size: (0.45 + u * 0.7) * sc, alpha: (1 - u) * 0.75 * al, add: true }); }
    for (let i = 0; i < 7; i++) { const ph = ((t - te) * 0.6 + i / 7) % 1, ang = i * 2.4 + (t - te) * 1.3; out.push({ k: "mote", pos: [cb[0] + Math.cos(ang) * 0.3, cb[1] - 0.2 + ph * 0.6, cb[2] + Math.sin(ang) * 0.3], size: 0.055 * sc, alpha: Math.sin(ph * Math.PI) * al, add: true }); }
    // hilo de pensamiento hacia Nico (él lo "oye")
    const n = at("nico", "cabeza", [0, 0.1, 0]); if (!n) continue;
    const mid: V3 = [(c0[0] + n[0]) / 2, Math.max(c0[1], n[1]) + 0.42, (c0[2] + n[2]) / 2], TRIP = 0.95, N = 12, e0 = te + 0.15;
    for (let i = 0; i < N; i++) {
      const u = (t - e0) / TRIP - i / N; if (u < 0) continue; const born = e0 + (Math.floor(u) + i / N) * TRIP; if (born > th.t1 - TRIP * 0.5) continue;
      const ph = u % 1, s = smq(ph), a1 = 1 - s;
      const p: V3 = [a1 * a1 * c0[0] + 2 * a1 * s * mid[0] + s * s * n[0], a1 * a1 * c0[1] + 2 * a1 * s * mid[1] + s * s * n[1], a1 * a1 * c0[2] + 2 * a1 * s * mid[2] + s * s * n[2]];
      out.push({ k: i % 3 ? "mote" : "spark", pos: awayFrom(p, cam, 0.12 * Math.min(1, Math.min(ph, 1 - ph) * 6 + 0.2)), size: (i % 3 ? 0.05 : 0.07) * (1 - 0.45 * ph) * Math.min(1, sc), alpha: Math.sin(Math.PI * Math.min(1, ph * 1.15)) * 0.9 * al, add: true, rot: (t - born) * 4 + i, tint: i % 3 ? undefined : "#dcc6ff" });
    }
  }
  const pop = (t0: number, dd: number) => { const u = (t - t0) / dd; return u > 0 && u < 1 ? u : -1; };
  // agua de la regadera
  if (w.can.visible && (win(t, VEC_CAN.riega[0], VEC_CAN.riega[1]) > 0.5 || win(t, VEC_CAN.salpica[0], VEC_CAN.salpica[1]) > 0.3 || win(t, VEC_CAN.gnomo[0], VEC_CAN.gnomo[1]) > 0.5)) {
    const tip = w.can.localToWorld(new THREE.Vector3(0, 0.12, 0.25));
    for (let i = 0; i < 10; i++) { const ph = (t * 2.2 + i / 10) % 1; out.push({ k: "sweat", pos: [tip.x + Math.sin(i * 3.1) * 0.05 + (tip.x - w.can.position.x) * ph, tip.y - ph * 0.9, tip.z + Math.cos(i * 2.3) * 0.05 + (tip.z - w.can.position.z) * ph], size: 0.04, alpha: 0.85 * (1 - ph * 0.5), tint: "#bfe6ff" }); }
  }
  // notas del tarareo
  if (t > 5.2 && t < 8.7) for (let i = 0; i < 2; i++) { const ph = (t * 0.7 + i * 0.5) % 1; const h = at("vecina", "cabeza", [0.15 + ph * 0.15, 0.25 + ph * 0.3, 0.05]); if (h) out.push({ k: "note", pos: h, size: 0.12, alpha: Math.sin(ph * Math.PI), rot: Math.sin(t * 3 + i) * 0.3 }); }
  // sudor de Nico (pie en el césped, ¡crac!, cadena, agobio) y del Panadero / Tío
  for (const [t0, dd, id] of [[15.2, 1.5, "nico"], [73.4, 1.6, "panadero"], [105.8, 1.6, "tio"], [111.4, 1.4, "nico"], [126.4, 1.5, "nico"], [129.0, 1.5, "nico"], [53.9, 1.4, "panadero"]] as [number, number, string][]) {
    const u = pop(t0, dd); if (u < 0) continue; const h = at(id, "cabeza", [0.2, 0.12, 0.08]); if (h) out.push({ k: "sweat", pos: [h[0], h[1] - u * 0.15, h[2]], size: 0.09 });
  }
  // exclamación / interrogación
  for (const [t0, dd, k, id] of [[12.3, 0.9, "ex", "nico"], [73.35, 0.9, "ex", "panadero"], [103.05, 0.9, "ex", "tio"], [117.0, 0.6, "q", "nico"], [26.2, 0.8, "q", "nico"]] as [number, number, string, string][]) {
    const u = pop(t0, dd); if (u < 0) continue; const h = at(id, "cabeza", [0, 0.36, 0]); if (h) out.push({ k, pos: h, size: 0.28 * Math.min(1, u * 5) });
  }
  // migas del ¡crac! y del bocado
  for (const t0 of [52.0, 85.4]) { const u = t - t0; if (u < 0 || u > 0.7) continue; const b = w.bread.position; for (let i = 0; i < 9; i++) { const a = i * 2.1; out.push({ k: "dust", pos: [b.x + Math.cos(a) * u * 0.5, b.y + 0.05 + u * 0.3 - u * u * 1.2, b.z + Math.sin(a) * u * 0.5], size: 0.035, alpha: 1 - u / 0.7, tint: "#e8c58a" }); } }
  // brillo del gnomo (Gustavo) al final de la nube
  { const u = pop(29.8, 0.9); if (u >= 0) { const g = C(10.2, 7.65, 0.55); out.push({ k: "spark", pos: g, size: 0.22 * Math.sin(u * Math.PI), add: true, rot: u * 3 }); } }
  // bici reluciente (93,8) y goteo de aceite (95–98,6)
  { const u = pop(93.8, 1.0); if (u >= 0) for (let i = 0; i < 3; i++) { const q = w.bike.g.localToWorld(new THREE.Vector3(i * 0.1 - 0.1, 0.5 + i * 0.1, -0.3 + i * 0.35)); out.push({ k: "spark", pos: [q.x, q.y, q.z], size: 0.18 * Math.sin(Math.min(1, u * 1.6 - i * 0.2) * Math.PI), add: true, rot: u * 4 + i }); } }
  if (t > 94.5 && t < 99) for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + i / 3) % 1; const q = w.bike.g.localToWorld(new THREE.Vector3(0.05, 0.27 - ph * 0.27, -0.1 + i * 0.25)); out.push({ k: "sweat", pos: [q.x, q.y, q.z], size: 0.04, tint: "#3a2a10", alpha: 0.9 }); }
  // polvo al caer la cadena y el pedal
  for (const t0 of [CHAIN_DROP + 0.27, PEDAL_DROP + 0.3]) { const u = t - t0; if (u < 0 || u > 0.5) continue; const q = w.bike.g.localToWorld(new THREE.Vector3(0.08, 0.02, t0 > 105 ? 0 : -0.25)); for (let i = 0; i < 4; i++) out.push({ k: "dust", pos: [q.x + Math.cos(i * 1.7) * u * 0.4, q.y + u * 0.15, q.z + Math.sin(i * 1.7) * u * 0.4], size: 0.08 + u * 0.1, alpha: 1 - u / 0.5 }); }
  // el pedal que cae y rebota
  if (w.pedalFx) { const u = w.pedalFx.t; const q = w.bike.g.localToWorld(new THREE.Vector3(0.16 + Math.min(u, 0.6) * 0.3, Math.max(0.01, 0.15 - 2.2 * u * u + (u > 0.26 ? 0.05 * Math.abs(Math.sin((u - 0.26) * 12)) * Math.exp(-(u - 0.26) * 6) : 0)), -0.02)); out.push({ k: "coin", pos: [q.x, q.y + 0.01, q.z], size: 0.06, tint: "#333333", rot: u * 9 }); }
  // estadio: destellos y nubes de harina
  if (t > T_ESC.imag0 && t < T_ESC.imag1) {
    for (let i = 0; i < 6; i++) { const ph = (t * 1.5 + i / 6) % 1; out.push({ k: "spark", pos: A(Math.cos(i * 1.1) * 3, 6 - ph * 4, Math.sin(i * 1.1) * 3), size: 0.3 * Math.sin(ph * Math.PI), add: true }); }
    const u = t - 62.4; if (u > 0 && u < 1.2) for (let i = 0; i < 8; i++) { const a = i * 0.785; out.push({ k: "puff", pos: A(Math.cos(a) * (0.4 + u * 2), STAGE_Y + 1.2 + u * 0.8, 0.6 + Math.sin(a) * (0.4 + u * 2)), size: 0.5 + u * 1.2, alpha: Math.max(0, 1 - u / 1.2) * 0.9 }); }
    const r = t - 65.55; if (r > 0 && r < 0.7) for (let i = 0; i < 6; i++) { const a = i * 1.05; out.push({ k: "puff", pos: A(Math.cos(a) * (0.3 + r * 1.4), STAGE_Y + 0.15, 0.4 + Math.sin(a) * (0.3 + r * 1.4)), size: 0.3 + r * 0.6, alpha: 1 - r / 0.7 }); }
  }
  return out;
}
