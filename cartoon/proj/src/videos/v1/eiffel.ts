// The Eiffel Tower, procedural lattice (scaled: 135 m to the tip). Four curved legs of latticed box columns join at
// the first platform; the shaft tapers to the second and top platforms. Members are instanced boxes (one draw call),
// platforms, arches and the top cabin are separate meshes. Paint: "Eiffel brown" bronze, PBR metallic, with rust
// patches on one side (the newspaper's "LA TOUR ROUILLE"). Night bulbs are an emissive instanced point cloud.
import * as THREE from "three";
import { cv, rng, colTex, noise, blotch } from "./tex";

const H1 = 24, H2 = 48, H3 = 104, HT = 122; // platform heights, top
/** half spread of the tower outline at height y (corner of the outer envelope) */
export const towerHalf = (y: number) => {
  if (y <= H2) { const k = y / H2; return 31 * Math.pow(1 - k, 1.65) + 7.2; }
  const k = (y - H2) / (H3 - H2); return 7.2 * Math.pow(1 - k, 1.25) + 2.1 * k;
};

export type Tower = { root: THREE.Object3D; bulbs: THREE.InstancedMesh; beacon: THREE.Mesh };
export function buildTower(): Tower {
  const root = new THREE.Group(), r = rng(99);
  // material: painted iron, slight rust blotches
  const c = cv(256, 256), g = c.getContext("2d")!; g.fillStyle = "#6e5646"; g.fillRect(0, 0, 256, 256);
  noise(g, 256, 256, 3000, r, ["#4a3a30", "#8a6a54", "#5a4434"], [1, 3], 0.4); blotch(g, 256, 256, 12, r, "#a0522d", [10, 40], 0.25);
  const mat = new THREE.MeshStandardMaterial({ map: colTex(c, [1, 1]), color: "#ffffff", roughness: 0.55, metalness: 0.55, envMapIntensity: 1.1 });
  const mats: THREE.Matrix4[] = [];
  const beam = (a: THREE.Vector3, b: THREE.Vector3, t: number) => {
    const d = b.clone().sub(a), len = d.length(); if (len < 1e-3) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    m.compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(t, len, t)); mats.push(m);
  };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  // ---- legs: four latticed columns from the ground to H2, each between the outer envelope and an inner envelope
  const inner = (y: number) => Math.max(0, towerHalf(y) - lerpLeg(y));
  function lerpLeg(y: number) { return 9.5 * (1 - y / H2) + 5.0 * (y / H2); } // column width along the diagonal
  const step = 2.6;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const ring = (y: number) => { const o = towerHalf(y), i = inner(y); return [V(sx * o, y, sz * o), V(sx * i, y, sz * o), V(sx * i, y, sz * i), V(sx * o, y, sz * i)]; };
    for (let y = 0; y < H2 - 0.01; y += step) {
      const y2 = Math.min(H2, y + step), A = ring(y), B = ring(y2);
      for (let k = 0; k < 4; k++) {
        beam(A[k], B[k], 0.55);                        // corner members
        beam(B[k], B[(k + 1) % 4], 0.22);              // ring
        beam(A[k], B[(k + 1) % 4], 0.14);              // X bracing
        beam(A[(k + 1) % 4], B[k], 0.14);
      }
    }
  }
  // ---- arches between the legs under the first platform (decorative), and the platform girders
  for (let f = 0; f < 4; f++) {
    const ang = (f * Math.PI) / 2, cs = Math.cos(ang), sn = Math.sin(ang);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) { const u = -1 + (2 * i) / 24, x = u * 22, y = 6 + Math.sqrt(Math.max(0, 1 - u * u)) * (H1 - 9), o = towerHalf(Math.max(0, y)) * 0.98; pts.push(V(x * cs - o * sn * 0 + (sn !== 0 ? 0 : 0), y, 0)); void o; }
    // place arch on face: face normal along (cs, sn) in xz -> arch spans perpendicular
    const face = (u: number, y: number) => { const o = Math.min(towerHalf(y), towerHalf(H1)) ; void o; const off = towerHalf(Math.min(y, H1)) - 3; return V(cs * off - sn * u * 1, y, sn * off + cs * u * 1); };
    for (let i = 0; i < 24; i++) {
      const u0 = -1 + (2 * i) / 24, u1 = -1 + (2 * (i + 1)) / 24;
      const y0 = 6 + Math.sqrt(Math.max(0, 1 - u0 * u0)) * (H1 - 8), y1 = 6 + Math.sqrt(Math.max(0, 1 - u1 * u1)) * (H1 - 8);
      const w0 = towerHalf(y0) - 4, w1 = towerHalf(y1) - 4;
      beam(face(u0 * w0, y0), face(u1 * w1, y1), 0.7);
    }
  }
  // ---- shaft from H2 to H3: one latticed column (outer envelope)
  for (let y = H2; y < H3 - 0.01; y += step) {
    const y2 = Math.min(H3, y + step), o1 = towerHalf(y), o2 = towerHalf(y2);
    const A = [V(o1, y, o1), V(-o1, y, o1), V(-o1, y, -o1), V(o1, y, -o1)], B = [V(o2, y2, o2), V(-o2, y2, o2), V(-o2, y2, -o2), V(o2, y2, -o2)];
    for (let k = 0; k < 4; k++) { beam(A[k], B[k], 0.5); beam(B[k], B[(k + 1) % 4], 0.2); beam(A[k], B[(k + 1) % 4], 0.12); beam(A[(k + 1) % 4], B[k], 0.12); }
  }
  // inner shaft between platforms 1 and 2 (the four legs merge visually)
  const box = new THREE.BoxGeometry(1, 1, 1);
  const inst = new THREE.InstancedMesh(box, mat, mats.length);
  mats.forEach((m, i) => inst.setMatrixAt(i, m)); inst.castShadow = true; inst.receiveShadow = true; root.add(inst);
  // ---- platforms (decks with a skirt and railings)
  const deckMat = new THREE.MeshStandardMaterial({ color: "#5e4a3c", roughness: 0.6, metalness: 0.5 });
  const deck = (y: number, half: number, skirt: number, holeHalf: number) => {
    const s = new THREE.Shape(); s.moveTo(-half, -half); s.lineTo(half, -half); s.lineTo(half, half); s.lineTo(-half, half); s.closePath();
    if (holeHalf > 0) { const h = new THREE.Path(); h.moveTo(-holeHalf, -holeHalf); h.lineTo(-holeHalf, holeHalf); h.lineTo(holeHalf, holeHalf); h.lineTo(holeHalf, -holeHalf); h.closePath(); s.holes.push(h); }
    const geo = new THREE.ExtrudeGeometry(s, { depth: skirt, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); geo.translate(0, y - skirt, 0);
    const m = new THREE.Mesh(geo, deckMat); m.castShadow = true; m.receiveShadow = true; root.add(m);
    // arcaded skirt detail: ring of small arches = thin beams
    for (let k = 0; k < 4; k++) for (let i = 0; i <= 16; i++) {
      const u = -half + (2 * half * i) / 16, ang = (k * Math.PI) / 2, cs = Math.cos(ang), sn = Math.sin(ang);
      const p = V(cs * half - sn * u, y - skirt * 0.5, sn * half + cs * u); const m4 = new THREE.Matrix4().compose(p, new THREE.Quaternion(), V(0.25, skirt * 0.9, 0.25)); mats.push(m4);
    }
    // railing
    const rail = new THREE.Mesh(new THREE.BoxGeometry(half * 2, 1.1, half * 2), new THREE.MeshStandardMaterial({ color: "#3a2e26", roughness: 0.6, metalness: 0.5, transparent: true, opacity: 0.0 }));
    void rail;
  };
  deck(H1, towerHalf(H1) + 1.2, 2.6, towerHalf(H1) - 8);
  deck(H2, towerHalf(H2) + 1.0, 1.8, 2.8);
  deck(H3, towerHalf(H3) + 1.6, 1.2, 0);
  // re-instance the skirt pillars added after the first InstancedMesh
  const inst2 = new THREE.InstancedMesh(box, mat, mats.length); mats.forEach((m, i) => inst2.setMatrixAt(i, m)); inst2.castShadow = true; inst2.receiveShadow = true;
  root.remove(inst); root.add(inst2);
  // ---- top: cabin, lantern, antenna
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 5, 8), deckMat); cab.position.y = H3 + 2.5; root.add(cab);
  const cab2 = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 4, 8), deckMat); cab2.position.y = H3 + 7; root.add(cab2);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), deckMat); dome.position.y = H3 + 9; root.add(dome);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, HT - H3 - 8, 6), deckMat); ant.position.y = (H3 + 10 + HT + 2) / 2; root.add(ant);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), new THREE.MeshStandardMaterial({ color: "#fff4d0", emissive: "#ffd27a", emissiveIntensity: 0 }));
  beacon.position.y = H3 + 9.5; root.add(beacon);
  // ---- night bulbs: points along the legs' outer corners and the platforms
  const pts: THREE.Vector3[] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let y = 1; y < H3; y += 1.6) { const o = towerHalf(y) + 0.25; pts.push(V(sx * o, y, sz * o)); }
  for (const [y, h] of [[H1, towerHalf(H1) + 1.3], [H2, towerHalf(H2) + 1.1]] as [number, number][]) for (let k = 0; k < 4; k++) for (let i = 0; i <= 20; i++) { const u = -h + (2 * h * i) / 20, ang = (k * Math.PI) / 2; pts.push(V(Math.cos(ang) * h - Math.sin(ang) * u, y - 0.6, Math.sin(ang) * h + Math.cos(ang) * u)); }
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.1, 1.6), toneMapped: true });
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 6, 4), bulbMat, pts.length);
  pts.forEach((p, i) => bulbs.setMatrixAt(i, new THREE.Matrix4().setPosition(p))); bulbs.visible = false; root.add(bulbs);
  return { root, bulbs, beacon };
}
export const TOWER_H = { H1, H2, H3, HT };
