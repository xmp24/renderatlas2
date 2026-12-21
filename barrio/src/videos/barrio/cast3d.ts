// Tus personajes de El Barrio como figuras 3D articuladas (GLB exportado de Blender).
// Cada pieza cuelga de un nodo-articulación orientado como el mundo: +X = su izquierda, +Y arriba, +Z = hacia donde mira.
// Rotaciones en grados: X negativo = adelante (brazos/piernas), Z positivo abre el brazo izquierdo hacia fuera.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";

export const NAMES = ["Abuela", "Hermano", "Padre", "Abuelo", "Madre", "Hermana", "Tia", "Panadero", "Vecina", "Tio"] as const;
export type Name = (typeof NAMES)[number];
const SRC = new Map<string, THREE.Object3D>();
let loading: Promise<void> | null = null;
export const loadCast = () => (loading ??= Promise.all(NAMES.map((n) => new Promise<void>((res, rej) =>
  new GLTFLoader().load(staticFile(`barrio/${n}.glb`), (g) => { SRC.set(n, g.scene); res(); }, undefined, rej)))).then(() => undefined));

export type V3 = [number, number, number];
export type V2 = [number, number];
export type Pose = {
  pos: V3; yaw: number;                 // yaw en grados (0 = mira a +Z)
  pitch?: number; roll?: number;        // inclinación de todo el cuerpo (caídas)
  lift?: number;                        // altura extra (saltos)
  lean?: number; twist?: number; side?: number;   // pecho
  hip?: number;
  armL?: V2; armR?: V2; foreL?: V2; foreR?: V2; handL?: number; handR?: number;   // [X, Z]
  legL?: V2; legR?: V2; kneeL?: number; kneeR?: number; footL?: number; footR?: number;
  head?: V3;                            // [X (asentir), Y (girar), Z (ladear)]
  eyes?: number;                        // 1 normal, 0 cerrados, 1.4 sorpresa
  brow?: number;                        // subir cejas (m en el modelo)
  browTilt?: number;                    // grados: + enfado/sospecha, - tristeza/preocupación
  mouth?: number;                       // 0 sonrisa, 1 boca abierta
  squash?: number;                      // 1 normal
  hide?: string[];                      // nodos a ocultar (p. ej. M_extra)
};

const D = THREE.MathUtils.degToRad;
const OPEN_MOUTH = new THREE.MeshStandardMaterial({ color: "#3a0810", roughness: 0.3 });
const TONGUE = new THREE.MeshStandardMaterial({ color: "#f07a86", roughness: 0.5 });

export class Figure {
  root = new THREE.Group(); body: THREE.Object3D; n: Record<string, THREE.Object3D> = {};
  rest: Record<string, THREE.Vector3> = {}; restS: Record<string, THREE.Vector3> = {};
  mouthO: THREE.Group; scale: number;
  constructor(parent: THREE.Object3D, name: Name, scale = 1.65, clipY?: number) {
    this.scale = scale;
    this.body = SRC.get(name)!.clone(true);
    this.body.traverse((o) => {
      this.n[o.name] = o; this.rest[o.name] = o.position.clone(); this.restS[o.name] = o.scale.clone();
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true; m.receiveShadow = true;
        if (clipY !== undefined) {
          const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((x) => { const c = (x as THREE.Material).clone(); c.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -clipY)]; return c; });
          m.material = Array.isArray(m.material) ? mats : mats[0];
        }
      }
    });
    this.root.add(this.body); this.root.scale.setScalar(scale);
    // boca abierta: óvalo oscuro con lengua, en el sitio de la sonrisa
    this.mouthO = new THREE.Group();
    const b = this.n["Boca"];
    if (b) {
      const o = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), OPEN_MOUTH); o.scale.set(0.034, 0.03, 0.012);
      const tg = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), TONGUE); tg.scale.set(0.02, 0.012, 0.008); tg.position.set(0, -0.014, 0.004);
      this.mouthO.add(o, tg); this.mouthO.position.copy(b.position).add(new THREE.Vector3(0, -0.012, -0.004));
      b.parent!.add(this.mouthO); this.mouthO.visible = false;
    }
    if (clipY !== undefined) this.mouthO.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.material = (m.material as THREE.Material).clone(); (m.material as THREE.Material).clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -clipY)]; } });
    parent.add(this.root);
  }
  private rot(name: string, x = 0, y = 0, z = 0) { const o = this.n[name]; if (o) o.rotation.set(D(x), D(y), D(z), "YXZ"); }
  show(p: Pose) {
    this.root.visible = true;
    const sq = p.squash ?? 1, s = this.scale;
    this.root.position.set(p.pos[0], p.pos[1] + (p.lift ?? 0), p.pos[2]);
    this.root.rotation.set(D(p.pitch ?? 0), D(p.yaw), D(p.roll ?? 0), "YXZ");
    this.root.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
    this.rot("cadera", p.hip ?? 0, 0, 0);
    this.rot("pecho", p.lean ?? 0, p.twist ?? 0, p.side ?? 0);
    const h = p.head ?? [0, 0, 0]; this.rot("cabeza", h[0], h[1], h[2]);
    const A = (k: string, v?: V2) => this.rot(k, v?.[0] ?? 0, 0, v?.[1] ?? 0);
    A("brazo_L", p.armL); A("brazo_R", p.armR); A("antebrazo_L", p.foreL); A("antebrazo_R", p.foreR);
    this.rot("mano_L", p.handL ?? 0); this.rot("mano_R", p.handR ?? 0);
    A("muslo_L", p.legL); A("muslo_R", p.legR);
    this.rot("pierna_L", p.kneeL ?? 0); this.rot("pierna_R", p.kneeR ?? 0);
    this.rot("pie_L", p.footL ?? 0); this.rot("pie_R", p.footR ?? 0);
    // cara
    const e = p.eyes ?? 1, ey = Math.max(0.06, e), ew = e > 1 ? e : 1;
    for (const k of ["Ojo_L", "Ojo_R", "Brillo_L", "Brillo_R"]) { const o = this.n[k]; if (o) o.scale.set(this.restS[k].x * ew, this.restS[k].y * ey, this.restS[k].z * ew); }
    for (const k of ["Brillo_L", "Brillo_R"]) { const o = this.n[k]; if (o) o.visible = e > 0.35; }
    for (const k of ["Ceja_L", "Ceja_R"]) { const o = this.n[k]; if (o) { o.position.copy(this.rest[k]).add(new THREE.Vector3(0, p.brow ?? 0, 0)); o.rotation.set(0, 0, D((p.browTilt ?? 0) * (k === "Ceja_L" ? 1 : -1))); } }
    const mo = p.mouth ?? 0; if (this.n["Boca"]) this.n["Boca"].visible = mo < 0.5; this.mouthO.visible = mo >= 0.5;
    if (mo >= 0.5) this.mouthO.scale.setScalar(0.8 + 0.4 * Math.min(1, mo));
    for (const k of Object.keys(this.n)) if (k.startsWith("M_")) this.n[k].visible = !(p.hide ?? []).includes(k);
  }
  hide() { this.root.visible = false; }
  /** posición en el mundo de un nodo (p. ej. "mano_R") con un desplazamiento local */
  world(node: string, off: V3 = [0, 0, 0]) { const v = new THREE.Vector3(...off); this.n[node].updateWorldMatrix(true, false); return this.n[node].localToWorld(v); }
}

// ------------------------------------------------------------------------------------------ andares
export type Gait = { leg: number; knee: number; arm: number; elbow: number; bob: number; lean: number; sway: number; rate: number; armOut?: number; stiff?: boolean };
/** cada personaje se mueve a su manera */
export const GAITS: Record<string, Gait> = {
  Padre: { leg: 26, knee: 30, arm: 22, elbow: 20, bob: 0.03, lean: 4, sway: 5, rate: 0.85 },
  Abuelo: { leg: 14, knee: 14, arm: 6, elbow: 10, bob: 0.012, lean: 12, sway: 3, rate: 0.6, stiff: true },
  Madre: { leg: 30, knee: 35, arm: 24, elbow: 25, bob: 0.025, lean: 3, sway: 2, rate: 1.0 },
  Hermana: { leg: 36, knee: 45, arm: 35, elbow: 30, bob: 0.06, lean: 2, sway: 4, rate: 1.35 },
  Tia: { leg: 52, knee: 75, arm: 58, elbow: 85, bob: 0.045, lean: 14, sway: 1, rate: 1.15 },
  Panadero: { leg: 40, knee: 55, arm: 70, elbow: 40, bob: 0.05, lean: 8, sway: 6, rate: 1.05, armOut: 25 },
  Vecina: { leg: 16, knee: 18, arm: 14, elbow: 20, bob: 0.015, lean: 2, sway: 2, rate: 1.5 },
  Tio: { leg: 42, knee: 55, arm: 45, elbow: 60, bob: 0.05, lean: 10, sway: 5, rate: 0.95 },
  Hermano: { leg: 40, knee: 50, arm: 40, elbow: 50, bob: 0.04, lean: 8, sway: 3, rate: 1.1 },
};
/** ciclo de andar/correr: phase en radianes, amt 0..1 (cuánto anda), run 0..1 (cuánto corre) */
export function gait(name: string, phase: number, amt: number, run = 0): Partial<Pose> {
  const g = GAITS[name], k = amt * (0.75 + 0.5 * run), s = Math.sin(phase), c = Math.cos(phase);
  const lift = Math.abs(Math.sin(phase)) * g.bob * (1 + run) * amt;
  return {
    legL: [-g.leg * s * k, 0], legR: [g.leg * s * k, 0],
    kneeL: g.knee * Math.max(0, -c) * k + 4 * amt, kneeR: g.knee * Math.max(0, c) * k + 4 * amt,
    footL: -8 * s * k, footR: 8 * s * k,
    armL: [g.arm * s * k, (g.armOut ?? 6) * k], armR: [-g.arm * s * k, -(g.armOut ?? 6) * k],
    foreL: [-g.elbow * (0.5 + 0.5 * run) * amt - (g.stiff ? 0 : 8 * Math.max(0, s)) * k, 0],
    foreR: [-g.elbow * (0.5 + 0.5 * run) * amt - (g.stiff ? 0 : 8 * Math.max(0, -s)) * k, 0],
    lean: g.lean * (0.4 * amt + 0.8 * run), roll: g.sway * s * k * 0.5, twist: 6 * s * k, lift,
    head: [-g.lean * 0.4 * run, -6 * s * k, 0],
  };
}
export const mix = (a: Partial<Pose>, b: Partial<Pose>): Partial<Pose> => {
  const o: any = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (v === undefined) continue;
    const av = (a as any)[k];
    if (Array.isArray(v) && Array.isArray(av) && k !== "pos" && k !== "hide") o[k] = (v as number[]).map((x: number, i: number) => x + (av[i] ?? 0));
    else if (typeof v === "number" && typeof av === "number" && !["yaw", "eyes", "mouth", "squash"].includes(k)) o[k] = av + v;
    else o[k] = v;
  }
  return o;
};
