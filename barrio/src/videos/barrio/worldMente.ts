// Mundo del episodio 1: la casa, los dos mundos imaginarios, tus personajes y los objetos.
import * as THREE from "three";
import { buildEnv, Env, MOODS } from "./env";
import { FxPool } from "./fx";
import { Figure } from "./cast3d";
import { buildHouse, buildDinoWorld, buildArena, makeMuffin, makeKeys, makeNewspaper, Dino, Arena, DINO } from "./house";
import { ROLES, fxAt, keysOn, paperOn, paperFlip, dinoX, burgerAt, MOOD_AT, h } from "./storyMente";
import { V3 } from "./cam";

export class WorldMente {
  root = new THREE.Group(); env: Env; fx: FxPool; figs = new Map<string, Figure>();
  dino: Dino; arena: Arena; muffin = makeMuffin(); keys = makeKeys(); paper = makeNewspaper();
  constructor() {
    this.env = buildEnv();
    this.root.add(this.env.sky, this.env.sun, this.env.sun.target, this.env.hemi, this.env.clouds);
    buildHouse(this.root); this.dino = buildDinoWorld(this.root); this.arena = buildArena(this.root);
    this.root.add(this.muffin, this.keys, this.paper);
    this.muffin.position.set(...h(3.2, 0.83, 2.4));
    this.fx = new FxPool(this.root);
  }
  pose(t: number, scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera, focus: THREE.Vector3) {
    const imag = MOOD_AT(t) === "imag", inArena = t >= 47.5 && t < 53.5;
    this.env.apply(scene, gl, imag ? MOODS.noon : MOODS.interior, imag ? "noon" : "interior", focus, cam);
    if (inArena) { this.env.sun.intensity = 0.25; this.env.hemi.intensity = 0.35; }
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const v = new THREE.Vector3(); const live = new Set<string>();
    for (const r of ROLES) {
      if (t < r.t0 || t > r.t1) continue;
      const p = r.pose(t); v.set(p.pos[0], p.pos[1] + 1, p.pos[2]).sub(cam.position);
      if (v.length() > 60 || v.dot(fwd) < -2) continue;
      let f = this.figs.get(r.id); if (!f) { f = new Figure(this.root, r.who, r.who === "Hermana" ? 1.6 : 1.65, r.clipY); this.figs.set(r.id, f); }
      f.show(p); live.add(r.id);
    }
    for (const [id, f] of this.figs) if (!live.has(id)) f.hide();
    this.root.updateMatrixWorld(true);
    // llaves en el cinturón del padre
    const pf = this.figs.get("padre"); this.keys.visible = keysOn(t) && !!pf && pf.root.visible;
    if (this.keys.visible && pf) { const n = pf.n["cadera"]; this.keys.position.copy(n.localToWorld(new THREE.Vector3(0.1, 0.055, 0.09))); this.keys.scale.setScalar(1.6); this.keys.rotation.set(0, (pf.root.rotation.y), Math.sin(t * 6) * 0.15); }
    // periódico del abuelo
    this.paper.visible = paperOn(t) && !(t >= 47.5 && t < 53.5);
    this.paper.position.set(...h(4.72, 0.88, 8.6)); this.paper.rotation.set(0, Math.PI / 2, 0); this.paper.rotateX(-0.2);
    ((this.paper as any).flip as THREE.Object3D).rotation.y = Math.PI * paperFlip(t);
    // dinosaurio en bici disparando hamburguesas
    const dn = this.dino; const dx = dinoX(t);
    dn.rider.position.set(dx, 0, 6); dn.rider.rotation.set(0, Math.PI / 2, Math.sin(t * 6) * 0.05);
    for (const w of dn.wheels) w.rotation.x = -t * 8;
    dn.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 8 + i * Math.PI) * 0.7));
    dn.cannon.rotation.y = -0.9 + Math.sin(t * 3) * 0.2;
    dn.burgers.forEach((b, i) => { const s = burgerAt(t, i); b.visible = !!s; if (s) { b.position.set(...s.pos); b.rotation.set(s.rot, s.rot * 0.7, 0); } });
    void DINO;
    // arena: focos, público que salta, cinturón entre las manos, confeti
    const ar = this.arena; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), p3 = new THREE.Vector3();
    if (t > 47 && t < 54) {
      ar.beams.forEach((b, i) => { const ang = t * 0.8 + i * 1.05; b.position.set(ar.root.position.x + Math.cos(ang) * 3, 7, ar.root.position.z + Math.sin(ang) * 3); b.lookAt(ar.root.position.x, 0, ar.root.position.z); b.rotateX(-Math.PI / 2); b.position.y = 7; });
      for (let i = 0; i < ar.crowd.count; i++) { const row = i % 12, ang = (Math.floor(i / 12) / (ar.crowd.count / 12)) * Math.PI * 2, r = 9 + row * 0.9; p3.set(Math.cos(ang) * r, 0.5 + row * 0.55 + Math.max(0, Math.sin(t * 9 + i * 0.7)) * 0.25, Math.sin(ang) * r); m4.compose(p3, q, sc); ar.crowd.setMatrixAt(i, m4); }
      ar.crowd.instanceMatrix.needsUpdate = true;
      const af = this.figs.get("abuelo_arena");
      if (af && af.root.visible) { const L = af.world("mano_L", [0, -0.09, 0]), Rr = af.world("mano_R", [0, -0.09, 0]); ar.belt.visible = true; ar.belt.position.copy(L).add(Rr).multiplyScalar(0.5); ar.belt.lookAt(cam.position); } else ar.belt.visible = false;
      for (let i = 0; i < ar.confetti.count; i++) { const ph = (t * 0.25 + i * 0.6180339) % 1, ang = i * 2.39996; p3.set(Math.cos(ang) * (1 + (i % 7)), 9 - ph * 9, Math.sin(ang) * (1 + (i % 7))); q.setFromEuler(new THREE.Euler(t * 3 + i, t * 2 + i, 0)); m4.compose(p3, q, sc); ar.confetti.setMatrixAt(i, m4); }
      ar.confetti.instanceMatrix.needsUpdate = true; ar.confetti.visible = t > 48.6;
    }
    const at = (id: string, node: string, off: V3 = [0, 0, 0]): V3 | null => { const f = this.figs.get(id); if (!f || !f.root.visible || !f.n[node]) return null; const w = f.world(node, off); return [w.x, w.y, w.z]; };
    this.fx.begin(); for (const e of fxAt(t, at)) this.fx.put(e.k, e.pos, e.size, cam, { rot: e.rot, alpha: e.alpha, add: e.add }); this.fx.end();
  }
}
