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
  look?: V2;                            // mirada de reojo: ojos desplazados en la cara [-1..1 a su izquierda (+X), -1..1 arriba] (capa 5)
  brow?: number;                        // subir cejas (m en el modelo)
  browTilt?: number;                    // grados: + enfado/sospecha, - tristeza/preocupación
  mouth?: number;                       // 0 sonrisa, 1 boca abierta
  squash?: number;                      // 1 normal
  hide?: string[];                      // nodos a ocultar (p. ej. M_extra)
};

const D = THREE.MathUtils.degToRad;
/** desplazamiento máximo de los ojos al mirar de reojo (unidades del GLB, cabeza ≈ 0,18 de radio) */
const LOOK_X = 0.013, LOOK_Y = 0.009;
// QA capa 5: boca abierta cartoon en forma de D (antes: esfera roja brillante que sobresalía de la cara = "nariz de payaso")
const MOUTH_IN = new THREE.MeshStandardMaterial({ color: "#3b1418", roughness: 0.9 });
const MOUTH_RIM = new THREE.MeshStandardMaterial({ color: "#613838", roughness: 0.8 });
const TONGUE = new THREE.MeshStandardMaterial({ color: "#e8737f", roughness: 0.7 });
const TEETH = new THREE.MeshStandardMaterial({ color: "#fbf6ee", roughness: 0.5 });
/** tope del agrandado de ojos (sorpresa): en primeros planos 1,5× se leía como "ojos enormes" */
const EYE_MAX = 1.22;
/** eje de menor varianza de una malla (normal de una calcomanía de la cara) + extensiones en el plano */
function decalFrame(g: THREE.BufferGeometry) {
  const pos = g.getAttribute("position"), n = pos.count, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) c.add(v.fromBufferAttribute(pos, i)); c.multiplyScalar(1 / n);
  const C = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).sub(c); const a = [v.x, v.y, v.z]; for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) C[r * 3 + q] += a[r] * a[q]; }
  const tr = C[0] + C[4] + C[8]; const B = C.map((x, i) => (i % 4 === 0 ? tr : 0) - x);   // máximo de (tr·I − C) = mínimo de C
  let e = new THREE.Vector3(0.3, 0.2, 1).normalize();
  for (let k = 0; k < 60; k++) e = new THREE.Vector3(B[0] * e.x + B[1] * e.y + B[2] * e.z, B[3] * e.x + B[4] * e.y + B[5] * e.z, B[6] * e.x + B[7] * e.y + B[8] * e.z).normalize();
  if (e.z < 0) e.negate();                                   // la cara mira a +Z
  const up0 = new THREE.Vector3(0, 1, 0), right = new THREE.Vector3().crossVectors(up0, e).normalize(), up = new THREE.Vector3().crossVectors(e, right);
  let w = 0, h = 0; for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).sub(c); w = Math.max(w, Math.abs(v.dot(right))); h = Math.max(h, Math.abs(v.dot(up))); }
  return { c, n: e, right, up, w, h };
}
/** forma de D (borde superior casi recto con leve sonrisa, abajo semicírculo), w = semiancho, hgt = alto */
function dShape(w: number, hgt: number) {
  const s = new THREE.Shape(); s.moveTo(-w, 0);
  s.quadraticCurveTo(0, -hgt * 0.12, w, 0);                 // labio superior (leve curva)
  s.bezierCurveTo(w, -hgt * 0.75, w * 0.55, -hgt, 0, -hgt); s.bezierCurveTo(-w * 0.55, -hgt, -w, -hgt * 0.75, -w, 0);
  return s;
}
/** malla plana curvada sobre la cara (esfera de radio R) a una altura dz sobre la superficie */
function faceDecal(shape: THREE.Shape, mat: THREE.Material, dz: number, R: number) {
  const g = new THREE.ShapeGeometry(shape, 24), p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, dz - (x * x + y * y) / (2 * R)); }
  g.computeVertexNormals(); return new THREE.Mesh(g, mat);
}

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
    const b = this.n["Boca"] as THREE.Mesh;
    if (b && b.isMesh) {
      // QA capa 5: D oscura con contorno, lengua abajo y filo de dientes arriba, curvada sobre la cara y orientada con su normal
      const f = decalFrame(b.geometry), w = Math.max(0.026, Math.min(0.04, f.w * 0.95)), hh = w * 1.15, R = 0.2;
      const inner = new THREE.Group();
      const rim = faceDecal(dShape(w * 1.12, hh * 1.12), MOUTH_RIM, 0.0016, R); rim.position.y = hh * 0.06;
      const hole = faceDecal(dShape(w, hh), MOUTH_IN, 0.0024, R);
      const tongueS = new THREE.Shape(); tongueS.absellipse(0, -hh * 0.78, w * 0.62, hh * 0.34, 0, Math.PI * 2, false, 0);
      const tongue = faceDecal(tongueS, TONGUE, 0.0030, R);
      const teethS = new THREE.Shape(); teethS.moveTo(-w * 0.86, -hh * 0.03); teethS.quadraticCurveTo(0, -hh * 0.15, w * 0.86, -hh * 0.03);
      teethS.lineTo(w * 0.8, -hh * 0.16); teethS.quadraticCurveTo(0, -hh * 0.28, -w * 0.8, -hh * 0.16); teethS.lineTo(-w * 0.86, -hh * 0.03);
      const teeth = faceDecal(teethS, TEETH, 0.0030, R);
      for (const m of [rim, hole, tongue, teeth]) { m.castShadow = false; m.receiveShadow = true; }
      inner.add(rim, hole, tongue, teeth);
      // base: X = derecha de la cara, Y = arriba, Z = normal; el borde superior de la D en la línea de la sonrisa
      const basis = new THREE.Matrix4().makeBasis(f.right, f.up, f.n);
      this.mouthO.quaternion.setFromRotationMatrix(basis);
      this.mouthO.position.copy(b.position).add(f.c).addScaledVector(f.up, f.h * 0.6).addScaledVector(f.n, -0.002);
      this.mouthO.add(inner);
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
    const e0 = p.eyes ?? 1, e = e0 > 1 ? 1 + (Math.min(e0, 1.6) - 1) * (EYE_MAX - 1) / 0.6 : e0;   // QA capa 5: sorpresa 1,6 → 1,22
    const ey = Math.max(0.06, e), ew = e > 1 ? e : 1;
    for (const k of ["Ojo_L", "Ojo_R", "Brillo_L", "Brillo_R"]) { const o = this.n[k]; if (o) o.scale.set(this.restS[k].x * ew, this.restS[k].y * ey, this.restS[k].z * ew); }
    for (const k of ["Brillo_L", "Brillo_R"]) { const o = this.n[k]; if (o) o.visible = e > 0.35; }
    const lk = p.look ?? [0, 0];
    for (const k of ["Ojo_L", "Ojo_R", "Brillo_L", "Brillo_R"]) { const o = this.n[k]; if (o) o.position.set(this.rest[k].x + lk[0] * LOOK_X, this.rest[k].y + lk[1] * LOOK_Y, this.rest[k].z); }
    for (const k of ["Ceja_L", "Ceja_R"]) { const o = this.n[k]; if (o) { o.position.copy(this.rest[k]).add(new THREE.Vector3(0, p.brow ?? 0, 0)); o.rotation.set(0, 0, D((p.browTilt ?? 0) * (k === "Ceja_L" ? 1 : -1))); } }
    const mo = p.mouth ?? 0; if (this.n["Boca"]) this.n["Boca"].visible = mo < 0.5; this.mouthO.visible = mo >= 0.5;
    if (mo >= 0.5) { const k = Math.min(1, mo); this.mouthO.scale.set(0.85 + 0.15 * k, 0.7 + 0.35 * k, 1); }   // abre más en alto que en ancho
    for (const k of Object.keys(this.n)) if (k.startsWith("M_")) this.n[k].visible = !(p.hide ?? []).includes(k);
  }
  hide() { this.root.visible = false; }
  // ---- pies pegados al suelo (regla anti "camina por encima / se hunde"): el punto más bajo del cuerpo visible se apoya en y
  private lowPts: { o: THREE.Mesh; idx: number[] }[] | null = null;
  lowestY() {
    if (!this.lowPts) {
      this.lowPts = [];
      this.body.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const pos = m.geometry.getAttribute("position"); const all = /pie|pierna/.test(m.name);
        const step = all ? 1 : Math.max(1, Math.floor(pos.count / 64)); const idx: number[] = []; for (let i = 0; i < pos.count; i += step) idx.push(i); this.lowPts!.push({ o: m, idx }); });
    }
    this.root.updateMatrixWorld(true);
    let low = Infinity; const v = new THREE.Vector3();
    for (const { o, idx } of this.lowPts) {
      let vis = true; for (let q: THREE.Object3D | null = o; q && q !== this.root; q = q.parent) if (!q.visible) { vis = false; break; } if (!vis) continue;
      const pos = o.geometry.getAttribute("position"); for (const i of idx) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); if (v.y < low) low = v.y; }
    }
    return low;
  }
  /** apoya el cuerpo en el suelo y (sube si se hunde, baja si flota); devuelve la corrección aplicada */
  groundTo(y: number, w = 1) { const d = (y - this.lowestY()) * w; if (Number.isFinite(d)) { this.root.position.y += d; this.root.updateMatrixWorld(true); } return d; }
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
    else if (k === "look") o[k] = v;
    else o[k] = v;
  }
  return o;
};
