// El mundo de la skill (ciudad, café, hotel, estación, cielo y sol) con tus personajes 3D y los objetos de la historia.
import * as THREE from "three";
import { buildCity, City } from "./city";
import { buildTower, Tower } from "./eiffel";
import { buildEnv, Env, MOODS } from "./env";
import { buildCafe, buildHotel, buildStation } from "./sets";
import { FxPool } from "./fx";
import { Figure } from "./cast3d";
import { ROLES, MOOD, trainX, TRAIN_Y, TRACK_Z, HERMANO, boardLift, skating, breadHold, breadLen, caneOn, fxAt, TABLE } from "./story3d";
import { V3 } from "./cam";

const std = (c: string, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
function makeBread() {
  const g = new THREE.Group(), L = 0.6;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, L - 0.096, 8, 20), std("#d9822a", 0.55)); body.position.y = -L / 2; body.scale.set(1, 1, 0.85);
  g.add(body);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), std("#f6dfae", 0.7)); c.scale.set(0.03, 0.009, 0.012); c.position.set(0, -0.1 - i * 0.13, 0.042); c.rotation.z = 0.5; g.add(c); }
  g.traverse((o) => { (o as THREE.Mesh).castShadow = true; });
  return g;
}
function makeBoard() {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.86), std("#5c1424", 0.35)); deck.position.y = 0.075; g.add(deck);
  const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.005, 0.4), std("#f2b51b", 0.4)); bolt.position.set(0, 0.095, 0); bolt.rotation.y = 0.35; g.add(bolt);
  for (const z of [-0.3, 0.3]) for (const x of [-0.09, 0.09]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 16), std("#e2343f", 0.4)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.032, z); g.add(w); }
  g.traverse((o) => { (o as THREE.Mesh).castShadow = true; });
  return g;
}
function makeCane() {
  const g = new THREE.Group(), m = std("#6b3a1f", 0.35);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 10), m); s.position.y = -0.38; g.add(s);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.018, 8, 16, Math.PI), m); hook.position.set(0.05, 0.09, 0); g.add(hook);
  g.traverse((o) => { (o as THREE.Mesh).castShadow = true; });
  return g;
}

export class World3D {
  root = new THREE.Group(); env: Env; city: City; tower: Tower; train: THREE.Group; fx: FxPool;
  figs = new Map<string, Figure>(); bread = makeBread(); board = makeBoard(); cane = makeCane();
  constructor() {
    this.env = buildEnv(); this.city = buildCity(); this.tower = buildTower();
    this.root.add(this.env.sky, this.env.sun, this.env.sun.target, this.env.hemi, this.env.clouds, this.city.root, this.tower.root);
    const sets = new THREE.Group(); this.root.add(sets);
    buildCafe(sets); const h = buildHotel(sets); for (const L of h.lights) L.visible = false;
    this.train = buildStation(sets).train;
    this.root.add(this.bread, this.board, this.cane);
    this.fx = new FxPool(this.root);
    this.awn = new THREE.PointLight("#ffe6c8", 18, 9, 1.4); this.awn.position.set(19.6, 2.7, 300.4); this.root.add(this.awn);
  }
  awn: THREE.PointLight;
  pose(t: number, scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera, focus: THREE.Vector3) {
    const m = MOODS[MOOD];
    this.env.apply(scene, gl, m, MOOD, focus, cam);
    this.city.lamps.emissiveIntensity = 0; this.tower.bulbs.visible = false;
    const wm = this.city.water.material as THREE.MeshStandardMaterial; if (wm.normalMap) wm.normalMap.offset.set(t * 0.012, t * 0.02);
    this.train.position.set(trainX(t), TRAIN_Y, TRACK_Z); this.awn.visible = t < 13;
    // personajes
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const v = new THREE.Vector3();
    const live = new Set<string>();
    for (const r of ROLES) {
      if (t < r.t0 || t > r.t1) continue;
      const p = r.pose(t);
      v.set(p.pos[0], p.pos[1] + 1, p.pos[2]).sub(cam.position);
      if (v.length() > 450 || v.dot(fwd) < -3) continue;   // antes 160 m: la gente "aparecía" de golpe al entrar en ese radio
      let f = this.figs.get(r.id); if (!f) { f = new Figure(this.root, r.who, r.who === "Hermana" ? 1.6 : 1.65, r.clipY); this.figs.set(r.id, f); }
      f.show(p); live.add(r.id);
      const sn = typeof r.snap === "function" ? r.snap(t) : r.snap, sw = sn === true ? 1 : +(sn || 0); if (sw > 0 && !((p.lift ?? 0) > 0.2)) f.groundTo(p.pos[1], sw);
    }
    for (const [id, f] of this.figs) if (!live.has(id)) f.hide();
    this.root.updateMatrixWorld(true);
    // monopatín
    if (skating(t)) {
      const p = HERMANO.at(t), d = HERMANO.dir(t), up = boardLift(t);
      this.board.position.set(p[0], p[1] + up, p[2]); this.board.rotation.set(up > 0.05 ? -0.25 * Math.sign(Math.cos(t)) * 0 - 0.2 : 0, Math.atan2(d[0], d[1]), 0, "YXZ");
    } else { this.board.position.set(0.25, 0.9, 709.2); this.board.rotation.set(0, 0.9, 0); }
    this.board.visible = t > 8.9;
    // barra de pan
    const h = breadHold(t), q = new THREE.Quaternion();
    this.bread.visible = true; this.bread.scale.set(1, breadLen(t), 1);
    if (h.kind === "table") { this.bread.position.set(TABLE[0] - 0.05, 0.985, TABLE[2] + 0.3); /* tumbada SOBRE la mesa (antes medio en el aire por fuera del borde) */ this.bread.rotation.set(Math.PI / 2, 0, 0); }
    else if (h.kind === "hand") {
      const f = this.figs.get(h.role);
      if (!f || !f.root.visible) this.bread.visible = false;
      else { const n = f.n[h.node]; this.bread.position.copy(n.localToWorld(new THREE.Vector3(...h.off))); n.getWorldQuaternion(q); this.bread.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...(h.rot.map((x) => THREE.MathUtils.degToRad(x)) as V3)))); }
    }
    // bastón del Abuelo
    const ab = this.figs.get("abuelo");
    this.cane.visible = caneOn(t) && !!ab && ab.root.visible;
    if (this.cane.visible && ab) { const n = ab.n["mano_L"]; this.cane.position.copy(n.localToWorld(new THREE.Vector3(0, -0.07, 0))); n.getWorldQuaternion(q); this.cane.quaternion.copy(q); }
    // efectos
    const at = (id: string, node: string, off: V3 = [0, 0, 0]): V3 | null => { const f = this.figs.get(id); if (!f || !f.root.visible || !f.n[node]) return null; const w = f.world(node, off); return [w.x, w.y, w.z]; };
    this.fx.begin();
    for (const e of fxAt(t, at)) this.fx.put(e.k, e.pos, e.size, cam, { rot: e.rot, alpha: e.alpha, add: e.add });
    this.fx.end();
  }
}
