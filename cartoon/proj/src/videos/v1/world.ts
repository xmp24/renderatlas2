// The whole world in one scene graph: env (sky/sun/IBL), city, tower, hero sets, Blender props, actors and effects.
import * as THREE from "three";
import { buildCity, City } from "./city";
import { buildTower, Tower } from "./eiffel";
import { buildEnv, Env, MOODS } from "./env";
import { buildCafe, buildHotel, buildStation, buildBase } from "./sets";
import { Actor, perform, walkState } from "./actors";
import { FxPool } from "./fx";
import { ROLES, TrackId, MOOD, fxAt, propAt } from "./story";
import { PROPS } from "./props";

const CHAR_TINT: Record<string, string> = { morning: "#fffaf2", noon: "#ffffff", interior: "#fff0dc", dusk: "#ffd9bf", night: "#b9c4f2" };

export class World {
  root = new THREE.Group();
  env: Env; city: City; tower: Tower; fx: FxPool; salonLights: THREE.PointLight[];
  actors = new Map<string, Actor>();
  props = new Map<string, THREE.Object3D>();
  cafeFill: THREE.PointLight;
  constructor() {
    this.env = buildEnv();
    this.city = buildCity();
    this.tower = buildTower();
    this.root.add(this.env.sky, this.env.sun, this.env.sun.target, this.env.hemi, this.env.clouds, this.city.root, this.tower.root);
    const sets = new THREE.Group(); this.root.add(sets);
    buildCafe(sets);
    this.salonLights = buildHotel(sets).lights;
    buildStation(sets);
    buildBase(sets);
    for (const [k, src] of Object.entries(PROPS)) {
      const o = src.clone(true);
      o.traverse((m) => { const mm = m as THREE.Mesh; if (mm.isMesh) { mm.castShadow = true; mm.receiveShadow = true; } });
      this.props.set(k, o); this.root.add(o);
    }
    this.cafeFill = new THREE.PointLight("#ffe6c4", 0, 2.2, 1.6); this.cafeFill.position.set(19.75, 1.45, 300.45); this.root.add(this.cafeFill);
    this.fx = new FxPool(this.root);
  }
  pose(track: TrackId, t: number, scene: THREE.Scene, gl: THREE.WebGLRenderer, cam: THREE.PerspectiveCamera, focus: THREE.Vector3) {
    const mood = MOOD[track], m = MOODS[mood];
    this.env.apply(scene, gl, m, mood, focus, cam);
    this.city.lamps.emissiveIntensity = m.lamps * 6;
    this.tower.bulbs.visible = m.bulbs; (this.tower.beacon.material as THREE.MeshStandardMaterial).emissiveIntensity = m.bulbs ? 8 : 0;
    const wm = this.city.water.material as THREE.MeshStandardMaterial;
    if (wm.normalMap) wm.normalMap.offset.set(t * 0.012, t * 0.02);
    for (const L of this.salonLights) L.visible = mood === "interior";
    this.cafeFill.intensity = t > 28 && t < 38.4 ? 1.6 : 0;
    // props
    for (const [k, o] of this.props) {
      const s = propAt(k, t);
      o.visible = s.visible; o.position.set(...s.pos); o.rotation.set(s.rot[0], s.rot[1], s.rot[2], "YXZ"); o.scale.setScalar(s.scale);
    }
    // actors
    const outH = gl.getDrawingBufferSize(new THREE.Vector2()).y;
    const tint = new THREE.Color(CHAR_TINT[mood] ?? "#ffffff");
    const seen = new Set<string>();
    const v = new THREE.Vector3(), fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
    for (const r of ROLES) {
      if (t < r.t0 || t > r.t1 || (r.hide && r.hide(t))) continue;
      const pos = r.posFn ? r.posFn(t) : r.path.at(t);
      const s = r.scale ?? 1;
      v.set(pos[0], pos[1] + s, pos[2]).sub(cam.position);
      const dist = v.length();
      if (dist > 160 * Math.max(1, s) || v.dot(fwd) < -1.5 * s) continue;
      let a = this.actors.get(r.id); if (!a) { a = new Actor(this.root, r.look); this.actors.set(r.id, a); }
      seen.add(r.id);
      const base: any = {};
      let mirror = typeof r.mirror === "function" ? r.mirror(t) : r.mirror;
      if (r.walkAuto) {
        const w = walkState(r.path, t, r.stride ?? 1.1 * s);
        // Path speeds are in world m/s: normalise by scale so tiny/huge walkers still read as walking
        base.walk = s < 1 ? Math.min(1, (r.path.speed(t) / s) / 0.6) : w.walk; base.phase = w.phase; base.run = s < 1 ? 0 : w.run; base.bob = -Math.abs(Math.sin(w.phase)) * 22 * base.walk;
        if (mirror === undefined && base.walk > 0.05) {
          const p0 = new THREE.Vector3(pos[0], pos[1], pos[2]).project(cam), p1 = new THREE.Vector3(pos[0] + w.dx, pos[1], pos[2] + w.dz).project(cam);
          mirror = p1.x < p0.x;
        }
      }
      const d = perform(t, r.perf, base);
      if (r.walkAuto && (base.walk ?? 0) > 0.05) d.lean += 5 * base.walk + 9 * (base.run ?? 0);
      a.show(d, pos as [number, number, number], cam, outH, { scale: s, mirror: !!mirror, tint, floorY: pos[1], shadow: r.shadow ?? true, lift: r.lift ? r.lift(t) : 0, spin: r.spin ? r.spin(t) : 0 });
    }
    for (const [id, a] of this.actors) if (!seen.has(id)) a.hide();
    if ((globalThis as any).__dbg) console.log('ACT', t.toFixed(2), [...seen].join(','));
    // effects
    this.fx.begin();
    for (const e of fxAt(track, t)) this.fx.put(e.k, e.pos, e.size, cam, { rot: e.rot, alpha: e.alpha, add: e.add, flat: e.flat });
    this.fx.end();
  }
}
