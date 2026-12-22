// Mundo para "¿Y si entendieras todos los idiomas?": misma ciudad, tus personajes, moneda y tornillo.
import * as THREE from "three";
import { buildCity, City } from "./city";
import { buildTower, Tower } from "./eiffel";
import { buildEnv, Env, MOODS } from "./env";
import { buildCafe, buildHotel, buildStation } from "./sets";
import { FxPool } from "./fx";
import { Figure } from "./cast3d";
import { ROLES, coinOn, screwPos, screwHidden, fxAt } from "./storyIdiomas";
import { V3 } from "./cam";

export class WorldIdiomas {
  root = new THREE.Group(); env: Env; city: City; tower: Tower; fx: FxPool; figs = new Map<string, Figure>();
  coin: THREE.Mesh; screw: THREE.Mesh; awn: THREE.PointLight;
  constructor() {
    this.env = buildEnv(); this.city = buildCity(); this.tower = buildTower();
    this.root.add(this.env.sky, this.env.sun, this.env.sun.target, this.env.hemi, this.env.clouds, this.city.root, this.tower.root);
    const sets = new THREE.Group(); this.root.add(sets);
    buildCafe(sets); const h = buildHotel(sets); for (const L of h.lights) L.visible = false; buildStation(sets);
    this.coin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 24), new THREE.MeshStandardMaterial({ color: "#ffc93a", metalness: 1, roughness: 0.25 }));
    this.screw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10), new THREE.MeshStandardMaterial({ color: "#c9ccd2", metalness: 1, roughness: 0.3 }));
    this.coin.castShadow = this.screw.castShadow = true; this.root.add(this.coin, this.screw);
    this.awn = new THREE.PointLight("#ffe6c8", 16, 9, 1.4); this.awn.position.set(19.8, 2.7, 300.2); this.root.add(this.awn);
    this.fx = new FxPool(this.root);
  }
  pose(t: number, scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera, focus: THREE.Vector3) {
    this.env.apply(scene, gl, MOODS.morning, "morning", focus, cam);
    this.city.lamps.emissiveIntensity = 0; this.tower.bulbs.visible = false;
    this.awn.visible = t < 27;
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const v = new THREE.Vector3(); const live = new Set<string>();
    for (const r of ROLES) {
      if (t < r.t0 || t > r.t1) continue;
      const p = r.pose(t); v.set(p.pos[0], p.pos[1] + 1, p.pos[2]).sub(cam.position);
      if (v.length() > 450 || v.dot(fwd) < -3) continue;   // antes 160 m: la gente "aparecía" de golpe al entrar en ese radio
      let f = this.figs.get(r.id); if (!f) { f = new Figure(this.root, r.who, r.who === "Hermana" ? 1.6 : 1.65, r.clipY); this.figs.set(r.id, f); }
      f.show(p); live.add(r.id);
      const sn = typeof r.snap === "function" ? r.snap(t) : r.snap, sw = sn === true ? 1 : +(sn || 0); if (sw > 0 && !((p.lift ?? 0) > 0.2)) f.groundTo(p.pos[1], sw);
    }
    for (const [id, f] of this.figs) if (!live.has(id)) f.hide();
    this.root.updateMatrixWorld(true);
    this.coin.visible = coinOn(t); this.coin.position.set(19.42, 0.943, 300.22);
    const s = screwPos(t); this.screw.visible = !!s && !screwHidden(t); if (s) { this.screw.position.set(...s); this.screw.rotation.set(t * 9, 0, t * 6); }
    const at = (id: string, node: string, off: V3 = [0, 0, 0]): V3 | null => { const f = this.figs.get(id); if (!f || !f.root.visible || !f.n[node]) return null; const w = f.world(node, off); return [w.x, w.y, w.z]; };
    this.fx.begin(); for (const e of fxAt(t, at)) this.fx.put(e.k, e.pos, e.size, cam, { rot: e.rot, alpha: e.alpha, add: e.add }); this.fx.end();
  }
}
