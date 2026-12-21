// Hero sets placed in the continuous city: café terrace, grand hotel (facade with a real open window + salon
// interior), the station with a moving train, the prison with a cell, and the tower-base props.
import * as THREE from "three";
import { quad, boxAt, boxUV, push, flush, building, Bucket, M, facadeMat, signTex, CAFE, HOTEL, STATION, PRISON, FLOORS, FH, BAY } from "./city";
import { cv, rng, colTex, planks, wallpaper, stone, normalFrom, noise, blotch } from "./tex";

export type V3 = [number, number, number];
const std = (p: Partial<THREE.MeshStandardMaterialParameters>) => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...p });
const cyl = (r0: number, r1: number, h: number, x: number, y: number, z: number, seg = 16) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg); g.translate(x, y, z); return g; };
const stripes = (a: string, b: string, n = 8) => { const c = cv(256, 64), g = c.getContext("2d")!; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect((i * 256) / n, 0, 256 / n, 64); } g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(0, 52, 256, 12); return colTex(c); };

// =================================================================================================== CAFÉ
// terrace on the east sidewalk, under a striped awning; Lustig's table at TABLE
export const TABLE: V3 = [19.3, 0.15, 300];
export function buildCafe(root: THREE.Object3D) {
  const b: Bucket = new Map(), [cx, , cz] = CAFE;
  const awn = std({ map: stripes("#a8322a", "#f2ece0"), side: THREE.DoubleSide, roughness: 0.9 });
  // awning: slanted from the facade (x=22, y=4.3) to x=17.2 (y=3.2), z 288..312
  push(b, awn, quad([22, 4.3, 312], [22, 4.3, 288], [17.2, 3.2, 288], [17.2, 3.2, 312], 0, 0, 6, 1));
  push(b, awn, quad([17.2, 3.2, 312], [17.2, 3.2, 288], [17.2, 2.75, 288], [17.2, 2.75, 312], 0, 0, 6, 0.3));
  for (const z of [288.2, 311.8]) push(b, M.iron, boxAt(0.05, 0.05, 0.05, 17.2, 3.2, z));
  const sign = std({ map: signTex("CAFÉ DU TROCADÉRO", "#1e2a24", "#e8c868", 1024, 128), roughness: 0.5 });
  push(b, sign, quad([21.9, 4.5, 311], [21.9, 4.5, 289], [21.9, 5.3, 289], [21.9, 5.3, 311], 0, 0, 1, 1));
  // tables + chairs (bistro: marble top, iron foot) in two rows
  const marble = std({ color: "#ece8e0", roughness: 0.25 }), wicker = std({ color: "#b07a3a", roughness: 0.8 }), red = std({ color: "#8a2a24", roughness: 0.7 });
  for (const z of [291, 295.5, 300, 304.5, 309]) for (const x of [19.3, 21]) {
    if (x === 21 && z === 300) continue;
    push(b, marble, cyl(0.38, 0.38, 0.04, x, 0.92, z, 20)); push(b, M.iron, cyl(0.03, 0.03, 0.75, x, 0.53, z, 6)); push(b, M.iron, cyl(0.22, 0.25, 0.04, x, 0.17, z, 12));
    for (const dz of [-0.62, 0.62]) { push(b, wicker, boxAt(0.42, 0.06, 0.42, x, 0.6, z + dz)); push(b, red, boxAt(0.42, 0.42, 0.05, x, 0.86, z + dz + (dz > 0 ? 0.2 : -0.2))); for (const ox of [-0.18, 0.18]) for (const oz of [-0.18, 0.18]) push(b, M.iron, boxAt(0.03, 0.45, 0.03, x + ox, 0.37, z + dz + oz)); }
  }
  // Lustig's table: cup, croissant plate
  push(b, marble, cyl(0.38, 0.38, 0.04, TABLE[0], 0.92, TABLE[2], 20)); push(b, M.iron, cyl(0.03, 0.03, 0.75, TABLE[0], 0.53, TABLE[2], 6));
  push(b, std({ color: "#fbfaf6", roughness: 0.3 }), cyl(0.05, 0.04, 0.08, TABLE[0] - 0.15, 0.98, TABLE[2] + 0.12, 12));
  push(b, std({ color: "#fbfaf6", roughness: 0.3 }), cyl(0.11, 0.11, 0.015, TABLE[0] - 0.15, 0.945, TABLE[2] + 0.12, 16));
  // planters
  for (const z of [286.5, 313.5]) { push(b, std({ color: "#3a4a3a" }), boxAt(0.6, 0.5, 1.4, 17.8, 0.4, z)); }
  flush(b, root);
  void cx; void cz;
}

// =================================================================================================== HOTEL
// facade on x = 22 facing -x, z 417..469. Salon behind the open noble-floor window at z = WIN_Z.
export const HX = 22, WIN_Z = 442, SALON = { x0: 22.4, x1: 36, z0: 432, z1: 452, y0: FLOORS[0], y1: FLOORS[0] + FLOORS[1] + FLOORS[2] };
export const HEAD: V3 = [33.6, SALON.y0, WIN_Z];   // Lustig at the head of the table
export const DOOR: V3 = [HX - 0.2, 0.15, 442];       // hotel entrance (ground floor)
export function buildHotel(root: THREE.Object3D) {
  const b: Bucket = new Map(), r = rng(55);
  const z0 = 417, z1 = 469, D = 34, H = FH, hm = facadeMat(4);
  const nb = Math.round((z1 - z0) / BAY), w = nb * BAY, zc = (z0 + z1) / 2, zs = zc - w / 2;
  const vb = (y: number) => y / FH; // v coordinate from height
  // facade quads with a hole at the noble-floor window bay
  const wb = Math.round((WIN_Z - zs) / BAY - 0.5), hz0 = zs + wb * BAY, hz1 = hz0 + BAY, hy0 = FLOORS[0] + 0.15, hy1 = FLOORS[0] + FLOORS[1] - 0.2;
  const fq = (za: number, zb: number, ya: number, yb: number) => { if (zb - za < 1e-3 || yb - ya < 1e-3) return; push(b, hm, quad([HX, ya, zb], [HX, ya, za], [HX, yb, za], [HX, yb, zb], (z1 - zb) / BAY, vb(ya), (z1 - za) / BAY, vb(yb))); };
  // (u runs along -z because the facade faces -x; seen from the street z increases to the right? street looks +x: right = -z)
  fq(zs, hz0, 0, H); fq(hz1, zs + w, 0, H); fq(hz0, hz1, 0, hy0); fq(hz0, hz1, hy1, H);
  // the rest of the building: back + sides + roof via building() with the front skipped -> just side/back walls
  const side = facadeMat(3);
  push(b, side, quad([HX + D, 0, zs + w], [HX, 0, zs + w], [HX, H, zs + w], [HX + D, H, zs + w], 0, 0, D / BAY, 1));
  push(b, side, quad([HX, 0, zs], [HX + D, 0, zs], [HX + D, H, zs], [HX, H, zs], 0, 0, D / BAY, 1));
  push(b, side, quad([HX + D, 0, zs], [HX + D, 0, zs + w], [HX + D, H, zs + w], [HX + D, H, zs], 0, 0, w / BAY, 1));
  push(b, M.zinc, (() => { const g = boxUV(D, 0.4, w, 3); g.translate(HX + D / 2, H, zc); return g; })());
  // mansard front slope + dormers
  push(b, M.zinc, quad([HX - 0.2, H, zs + w], [HX - 0.2, H, zs], [HX + 2.4, H + 4.4, zs], [HX + 2.4, H + 4.4, zs + w], 0, 0, w * 0.35, 1.5));
  push(b, M.zinc, quad([HX + 2.4, H + 4.4, zs + w], [HX + 2.4, H + 4.4, zs], [HX + D, H + 4.4, zs], [HX + D, H + 4.4, zs + w], 0, 0, w * 0.35, 3));
  for (let i = 0; i < nb; i++) { const z = zs + BAY * (i + 0.5); push(b, M.lime, boxAt(1.4, 1.9, 1.3, HX + 0.9, H + 1.3, z)); push(b, M.zinc, boxAt(1.6, 0.25, 1.5, HX + 0.9, H + 2.35, z)); push(b, M.dark, boxAt(0.1, 1.1, 0.7, HX + 0.22, H + 1.2, z)); }
  // cornice, string course, balconies, ground-floor arcade
  push(b, M.lime, boxAt(0.9, 0.5, w + 0.6, HX - 0.35, H - 0.2, zc)); push(b, M.lime, boxAt(0.5, 0.4, w + 0.2, HX - 0.2, FLOORS[0], zc));
  for (const y of [FLOORS[0], FLOORS[0] + FLOORS[1] + FLOORS[2] + FLOORS[3]]) { push(b, M.lime, boxAt(1.0, 0.2, w, HX - 0.5, y - 0.05, zc)); push(b, M.rail, quad([HX - 0.98, y + 0.05, zs + w], [HX - 0.98, y + 0.05, zs], [HX - 0.98, y + 1.05, zs], [HX - 0.98, y + 1.05, zs + w], 0, 0, w / 4, 1)); }
  // window hole: stone reveal, open French doors, curtains
  const rev = M.lime;
  push(b, rev, boxAt(0.5, hy1 - hy0, 0.25, HX + 0.25, (hy0 + hy1) / 2, hz0 + 0.12)); push(b, rev, boxAt(0.5, hy1 - hy0, 0.25, HX + 0.25, (hy0 + hy1) / 2, hz1 - 0.12)); push(b, rev, boxAt(0.5, 0.3, BAY, HX + 0.25, hy1 + 0.15, (hz0 + hz1) / 2));
  const frame = std({ color: "#ece6d8", roughness: 0.5 }), glass = new THREE.MeshStandardMaterial({ color: "#a8c0d0", roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.25 });
  for (const s of [-1, 1]) {
    const hinge = s < 0 ? hz0 + 0.25 : hz1 - 0.25, ang = s * 1.15, lw = (BAY - 0.5) / 2 - 0.05;
    const m4 = new THREE.Matrix4().makeRotationY(ang).setPosition(HX + 0.45, 0, hinge);
    const leaf = (g: THREE.BufferGeometry, m: THREE.Material) => { g.applyMatrix4(m4); push(b, m, g); };
    leaf(boxAt(0.05, hy1 - hy0 - 0.1, 0.07, 0, (hy0 + hy1) / 2, -s * 0.03), frame); leaf(boxAt(0.05, hy1 - hy0 - 0.1, 0.07, 0, (hy0 + hy1) / 2, -s * (lw - 0.03)), frame);
    leaf(boxAt(0.05, 0.08, lw, 0, hy0 + 0.1, -s * lw / 2), frame); leaf(boxAt(0.05, 0.08, lw, 0, hy1 - 0.1, -s * lw / 2), frame); leaf(boxAt(0.05, 0.06, lw, 0, (hy0 + hy1) / 2 + 0.4, -s * lw / 2), frame);
    leaf(boxAt(0.02, hy1 - hy0 - 0.2, lw - 0.06, 0, (hy0 + hy1) / 2, -s * lw / 2), glass);
  }
  // grand entrance canopy (marquise) + sign + flags + doorman lamps
  push(b, M.iron, quad([HX - 3.2, 4.0, 446], [HX - 3.2, 4.0, 438], [HX, 4.3, 438], [HX, 4.3, 446], 0, 0, 1, 1));
  const marq = new THREE.MeshStandardMaterial({ color: "#d8e8f0", roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
  push(b, marq, quad([HX - 3.1, 4.08, 445.8], [HX - 3.1, 4.08, 438.2], [HX - 0.1, 4.38, 438.2], [HX - 0.1, 4.38, 445.8], 0, 0, 1, 1));
  for (const z of [438.3, 445.7]) push(b, M.iron, cyl(0.05, 0.05, 4.0, HX - 3.1, 2.0, z, 8));
  const sg = std({ map: signTex("HÔTEL DE CRILLON", "#20283a", "#e8c868", 1600, 160), roughness: 0.4, metalness: 0.2 });
  push(b, sg, quad([HX - 0.05, H - 1.9, zc + 13], [HX - 0.05, H - 1.9, zc - 13], [HX - 0.05, H - 0.8, zc - 13], [HX - 0.05, H - 0.8, zc + 13], 0, 0, 1, 1));
  const flagT = (() => { const c = cv(96, 64), g = c.getContext("2d")!; ["#1f3a8a", "#f4f1ea", "#c0302a"].forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 32, 0, 32, 64); }); return colTex(c); })();
  const flag = std({ map: flagT, side: THREE.DoubleSide, roughness: 0.9 });
  for (const z of [425, 459]) { const m4 = new THREE.Matrix4().makeRotationZ(0.6).setPosition(HX - 0.2, 9.6, z); const pole = cyl(0.04, 0.04, 3.6, 0, 1.8, 0, 6); pole.applyMatrix4(m4); push(b, M.gold, pole); const fl = quad([0, 2.2, 0], [0, 2.2, -1.4], [0, 3.4, -1.4], [0, 3.4, 0], 0, 0, 1, 1); fl.applyMatrix4(new THREE.Matrix4().makeRotationZ(0.6).setPosition(HX - 0.2, 9.6, z)); push(b, flag, fl); }
  // ----- the salon interior
  const S = SALON, iz = (S.z0 + S.z1) / 2;
  const wpT = wallpaper("#d9c48e", "#c6ab6a"), wp = std({ map: colTex(wpT.a, [6, 2]), roughness: 0.9 });
  const pk = planks("#6a3e22", 5), parquet = std({ map: colTex(pk.a, [3, 3]), normalMap: colTex(normalFrom(pk.h, 2), [3, 3], false), roughness: 0.35 });
  const ceil = std({ color: "#efe6d2", roughness: 0.9 }), wains = std({ color: "#5a3a26", roughness: 0.5 });
  const room = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => {
    const fl = new THREE.PlaneGeometry(x1 - x0, z1 - z0); fl.rotateX(-Math.PI / 2); fl.translate((x0 + x1) / 2, y0 + 0.01, (z0 + z1) / 2); push(b, parquet, fl);
    const ce = new THREE.PlaneGeometry(x1 - x0, z1 - z0); ce.rotateX(Math.PI / 2); ce.translate((x0 + x1) / 2, y1, (z0 + z1) / 2); push(b, ceil, ce);
    const hgt = y1 - y0;
    push(b, wp, quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], 0, 0, (z1 - z0) / 3, hgt / 3));         // back wall (faces -x)
    push(b, wp, quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], 0, 0, (x1 - x0) / 3, hgt / 3));         // z0 wall faces +z
    push(b, wp, quad([x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1], 0, 0, (x1 - x0) / 3, hgt / 3));         // z1 wall faces -z
    // window wall (inner face of the facade, faces +x) with the hole
    const ww = (za: number, zb: number, ya: number, yb: number) => { if (zb - za > 1e-3 && yb - ya > 1e-3) push(b, wp, quad([x0, ya, za], [x0, ya, zb], [x0, yb, zb], [x0, yb, za], 0, 0, (zb - za) / 3, (yb - ya) / 3)); };
    ww(z0, hz0, y0, y1); ww(hz1, z1, y0, y1); ww(hz0, hz1, y0, hy0); ww(hz0, hz1, hy1, y1);
    // wainscot + skirting + cornice
    push(b, wains, boxAt(0.06, 1.0, z1 - z0, x1 - 0.03, y0 + 0.5, (z0 + z1) / 2)); push(b, wains, boxAt(x1 - x0, 1.0, 0.06, (x0 + x1) / 2, y0 + 0.5, z0 + 0.03)); push(b, wains, boxAt(x1 - x0, 1.0, 0.06, (x0 + x1) / 2, y0 + 0.5, z1 - 0.03));
    for (const [w_, d_, x_, z_] of [[0.25, z1 - z0, x1 - 0.12, (z0 + z1) / 2], [x1 - x0, 0.25, (x0 + x1) / 2, z0 + 0.12], [x1 - x0, 0.25, (x0 + x1) / 2, z1 - 0.12]] as number[][]) push(b, M.gold, boxAt(w_, 0.18, d_, x_, y1 - 0.12, z_));
  };
  room(S.x0, S.x1, S.z0, S.z1, S.y0, S.y1);
  // wall decor: gilt frames (paintings) + mirror on the back wall
  const paint = (seed: number) => { const c = cv(256, 192), g = c.getContext("2d")!, rr = rng(seed); const sky = g.createLinearGradient(0, 0, 0, 192); sky.addColorStop(0, "#7aa0c8"); sky.addColorStop(1, "#e8d0a0"); g.fillStyle = sky; g.fillRect(0, 0, 256, 192); g.fillStyle = "#4a6a3a"; g.fillRect(0, 130, 256, 62); noise(g, 256, 192, 800, rr, ["#2a4a2a", "#8a6a3a", "#c8b080"], [2, 6], 0.5); return std({ map: colTex(c), roughness: 0.6 }); };
  for (const [z, s] of [[S.z0 + 0.06, 1], [S.z1 - 0.06, -1]] as [number, number][]) for (const x of [26, 31]) { push(b, M.gold, boxAt(1.9, 1.5, 0.08, x, S.y0 + 3.1, z)); push(b, paint(x * 3 + s), quad(s > 0 ? [x - 0.8, S.y0 + 2.45, z + 0.05 * s] : [x + 0.8, S.y0 + 2.45, z + 0.05 * s], s > 0 ? [x + 0.8, S.y0 + 2.45, z + 0.05 * s] : [x - 0.8, S.y0 + 2.45, z + 0.05 * s], s > 0 ? [x + 0.8, S.y0 + 3.75, z + 0.05 * s] : [x - 0.8, S.y0 + 3.75, z + 0.05 * s], s > 0 ? [x - 0.8, S.y0 + 3.75, z + 0.05 * s] : [x + 0.8, S.y0 + 3.75, z + 0.05 * s], 0, 0, 1, 1)); }
  // table + chairs
  const cloth = std({ color: "#2f5a3e", roughness: 0.95 }), wood = std({ color: "#5a2e1a", roughness: 0.35 }), velvet = std({ color: "#8a2230", roughness: 0.85 });
  push(b, wood, boxAt(8.2, 0.08, 2.0, 28.6, S.y0 + 0.8, iz)); push(b, cloth, boxAt(8.0, 0.02, 1.8, 28.6, S.y0 + 0.85, iz));
  for (const x of [25, 32.2]) for (const z of [iz - 0.8, iz + 0.8]) push(b, wood, boxAt(0.12, 0.8, 0.12, x, S.y0 + 0.4, z));
  for (const x of [25.6, 28.2, 30.8]) for (const s of [-1, 1]) { const z = iz + s * 1.45; push(b, velvet, boxAt(0.55, 0.12, 0.55, x, S.y0 + 0.5, z)); if (s > 0) push(b, wood, boxAt(0.55, 0.9, 0.08, x, S.y0 + 0.95, z + s * 0.28)); for (const ox of [-0.22, 0.22]) push(b, wood, boxAt(0.06, 0.5, 0.06, x + ox, S.y0 + 0.25, z)); }
  // easel with the tower poster at the head of the table
  const poster = (() => { const c = cv(512, 720), g = c.getContext("2d")!; g.fillStyle = "#f1e6cc"; g.fillRect(0, 0, 512, 720); g.strokeStyle = "#5a4636"; g.lineWidth = 10; g.strokeRect(12, 12, 488, 696);
    g.strokeStyle = "#3a2a22"; g.lineWidth = 6; g.beginPath(); g.moveTo(256, 90); g.lineTo(140, 560); g.moveTo(256, 90); g.lineTo(372, 560); g.moveTo(170, 430); g.lineTo(342, 430); g.moveTo(205, 300); g.lineTo(307, 300); g.stroke();
    g.beginPath(); g.arc(256, 560, 90, Math.PI, 0); g.stroke(); for (let y = 120; y < 560; y += 22) { const hw = ((y - 90) / 470) * 116; g.beginPath(); g.moveTo(256 - hw, y); g.lineTo(256 + hw, y + 22); g.moveTo(256 + hw, y); g.lineTo(256 - hw, y + 22); g.lineWidth = 1.5; g.stroke(); }
    g.fillStyle = "#a8322a"; g.font = "bold 64px Georgia"; g.textAlign = "center"; g.fillText("7 000 T", 256, 650); g.fillStyle = "#3a2a22"; g.font = "bold 34px Georgia"; g.fillText("À VENDRE", 256, 60); return std({ map: colTex(c), roughness: 0.7 }); })();
  push(b, poster, quad([35.2, S.y0 + 1.3, iz + 0.9], [35.2, S.y0 + 1.3, iz - 0.9], [35.2, S.y0 + 3.85, iz - 0.9], [35.2, S.y0 + 3.85, iz + 0.9], 0, 0, 1, 1));
  for (const s of [-1, 1]) push(b, wood, (() => { const g = boxAt(0.06, 3.6, 0.06, 0, 0, 0); g.applyMatrix4(new THREE.Matrix4().makeRotationX(s * 0.12).setPosition(35.3, S.y0 + 1.75, iz + s * 0.75)); return g; })());
  // chandeliers (emissive bulbs) and a fireplace
  const bulb = new THREE.MeshStandardMaterial({ color: "#fff4d8", emissive: "#ffcf80", emissiveIntensity: 6 });
  for (const x of [26.2, 31]) { push(b, M.gold, cyl(0.02, 0.02, 1.4, x, S.y1 - 0.7, iz, 6)); push(b, M.gold, (() => { const g = new THREE.TorusGeometry(0.55, 0.035, 6, 24); g.rotateX(Math.PI / 2); g.translate(x, S.y1 - 1.45, iz); return g; })()); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; push(b, bulb, (() => { const g = new THREE.SphereGeometry(0.07, 8, 6); g.translate(x + Math.cos(a) * 0.55, S.y1 - 1.33, iz + Math.sin(a) * 0.55); return g; })()); } }
  push(b, std({ color: "#ece6dc", roughness: 0.3 }), boxAt(0.5, 1.3, 2.2, S.x1 - 0.25, S.y0 + 0.65, S.z1 - 3)); push(b, M.dark, boxAt(0.1, 0.8, 1.2, S.x1 - 0.52, S.y0 + 0.45, S.z1 - 3));
  // curtains each side of the window (inside)
  const curt = std({ color: "#9a2a32", roughness: 0.9, side: THREE.DoubleSide });
  for (const z of [hz0 - 0.35, hz1 + 0.35]) push(b, curt, boxAt(0.15, S.y1 - S.y0 - 0.3, 0.7, S.x0 + 0.15, (S.y0 + S.y1) / 2 - 0.1, z));
  flush(b, root);
  // warm practical lights in the salon
  const lights: THREE.PointLight[] = [];
  for (const x of [26.2, 31]) { const L = new THREE.PointLight("#ffc98a", 25, 14, 1.6); L.position.set(x, S.y1 - 1.6, iz); root.add(L); lights.push(L); }
  return { lights };
}

// =================================================================================================== STATION + TRAIN
export const TRACK_Z = 712, PLAT_Y = 0.9;
export function buildStation(root: THREE.Object3D) {
  const b: Bucket = new Map(), z = STATION.z;
  // plaza + platform + tracks
  const st = stone("#8f877a"); const plat = std({ map: colTex(st.a, [20, 1]), roughness: 0.9 });
  push(b, plat, boxAt(220, PLAT_Y, 8.8, 0, PLAT_Y / 2, z + 5.4));
  const ballast = std({ color: "#5a524a", roughness: 1 }); push(b, ballast, boxAt(600, 0.3, 4, 0, 0.15, TRACK_Z));
  for (const dz of [-0.72, 0.72]) push(b, M.iron, boxAt(600, 0.15, 0.08, 0, 0.38, TRACK_Z + dz));
  const sleeper = std({ color: "#3a2a20", roughness: 0.9 }); for (let x = -300; x < 300; x += 0.8) push(b, sleeper, boxAt(0.25, 0.08, 2.2, x, 0.3, TRACK_Z));
  // canopy: iron columns + glass roof
  for (let x = -70; x <= 70; x += 10) for (const zz of [z + 2, TRACK_Z + 3]) { push(b, M.green, cyl(0.12, 0.15, 6.2, x, 3.1, zz, 10)); }
  const roofG = new THREE.MeshStandardMaterial({ color: "#c8dce4", roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
  if (0) push(b, roofG, quad([-72, 6.2, z + 1.5], [72, 6.2, z + 1.5], [72, 7.6, (z + TRACK_Z) / 2 + 3], [-72, 7.6, (z + TRACK_Z) / 2 + 3], 0, 0, 10, 1));
  if (0) push(b, roofG, quad([-72, 7.6, (z + TRACK_Z) / 2 + 3], [72, 7.6, (z + TRACK_Z) / 2 + 3], [72, 6.2, TRACK_Z + 3.5], [-72, 6.2, TRACK_Z + 3.5], 0, 0, 10, 1));
  for (let x = -70; x <= 70; x += 5) push(b, M.green, boxAt(0.1, 0.12, TRACK_Z + 3.5 - z, x, 6.9, (z + TRACK_Z) / 2 + 1.5));
  // station building behind the tracks: big limestone hall with an arched window and a clock
  const hall = facadeMat(4);
  push(b, hall, quad([-60, 0, TRACK_Z + 10], [60, 0, TRACK_Z + 10], [60, 20, TRACK_Z + 10], [-60, 20, TRACK_Z + 10], 0, 0, 120 / BAY, 20 / FH).scale(1, 1, 1));
  void hall;
  const arch = std({ color: "#2a3440", roughness: 0.1, metalness: 0.4 });
  const ag = new THREE.CircleGeometry(9, 32, 0, Math.PI); ag.rotateY(Math.PI); ag.translate(0, 12, TRACK_Z + 9.95); push(b, arch, ag);
  const cl = (() => { const c = cv(256, 256), g = c.getContext("2d")!; g.fillStyle = "#f6f2e6"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = "#1a1a1a"; g.lineWidth = 8; g.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.lineTo(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116); g.stroke(); } g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(180, 140); g.stroke(); return colTex(c); })();
  const clk = new THREE.CircleGeometry(2.2, 32); clk.rotateY(Math.PI); clk.translate(0, 17.5, TRACK_Z + 9.9); push(b, std({ map: cl, roughness: 0.4 }), clk);
  push(b, std({ map: signTex("GARE DU NORD", "#20283a", "#e8c868", 1400, 160), roughness: 0.5 }), quad([9, 20.2, TRACK_Z + 9.9], [-9, 20.2, TRACK_Z + 9.9], [-9, 21.8, TRACK_Z + 9.9], [9, 21.8, TRACK_Z + 9.9], 0, 0, 1, 1));
  push(b, M.zinc, (() => { const g = boxUV(120, 3, 30, 3); g.translate(0, 21.5, TRACK_Z + 25); return g; })());
  push(b, facadeMat(3), boxAt(120, 20, 28, 0, 10, TRACK_Z + 24.2).scale(1, 1, 1));
  flush(b, root);
  // the train (moves along x): locomotive + tender + 3 coaches
  const train = new THREE.Group(); root.add(train);
  const blk = std({ color: "#1a181c", roughness: 0.35, metalness: 0.6 }), redW = std({ color: "#a8281e", roughness: 0.5, metalness: 0.3 }), coach = std({ color: "#2a4a3a", roughness: 0.4, metalness: 0.2 }), brass = M.gold, cream = std({ color: "#e8dcc0", roughness: 0.5 });
  const tb: Bucket = new Map();
  push(tb, blk, cyl(1.0, 1.0, 7, 0, 2.2, 0, 24).rotateZ(Math.PI / 2).translate(0, 0, 0));
  push(tb, blk, boxAt(3, 3.4, 2.8, -4.2, 2.6, 0)); push(tb, blk, boxAt(3.6, 0.2, 3.1, -4.2, 4.35, 0));
  push(tb, blk, cyl(0.35, 0.45, 1.6, 2.6, 3.8, 0, 12)); push(tb, brass, cyl(0.42, 0.42, 0.2, 2.6, 4.6, 0, 12)); push(tb, brass, cyl(0.35, 0.35, 0.6, 0, 3.4, 0, 12));
  push(tb, redW, boxAt(9, 0.5, 2.6, -1, 1.1, 0)); push(tb, blk, boxAt(1.2, 1.4, 2.6, 4.0, 1.5, 0));
  for (const x of [-3.5, -1.2, 1.1]) for (const s of [-1, 1]) push(tb, redW, cyl(0.85, 0.85, 0.15, x, 0.95, s * 1.25, 18).rotateX(Math.PI / 2).translate(0, 0, 0));
  // tender
  push(tb, blk, boxAt(4.5, 2.6, 2.7, -8.6, 2.1, 0));
  // coaches
  for (let i = 0; i < 3; i++) { const cx = -14 - i * 11.5; push(tb, coach, boxAt(10.5, 3.0, 2.9, cx, 2.5, 0)); push(tb, cream, boxAt(10.5, 0.9, 2.95, cx, 3.2, 0)); push(tb, blk, boxAt(10.8, 0.25, 3.1, cx, 4.1, 0)); for (let k = 0; k < 6; k++) push(tb, std({ color: "#1a2430", roughness: 0.1, metalness: 0.5 }), boxAt(0.9, 0.7, 2.98, cx - 4 + k * 1.6, 3.2, 0)); for (const x of [cx - 3.5, cx + 3.5]) for (const s of [-1, 1]) push(tb, redW, cyl(0.5, 0.5, 0.12, x, 0.85, s * 1.2, 14).rotateX(Math.PI / 2)); }
  flush(tb, train);
  train.position.set(0, 0.35, TRACK_Z);
  return { train };
}

// =================================================================================================== PRISON
export const CELL = { x0: PRISON.x - 4, x1: PRISON.x + 4, z0: PRISON.z - 3, z1: PRISON.z + 3, y0: 6, y1: 9.4 };
export function buildPrison(root: THREE.Object3D) {
  const b: Bucket = new Map(), C = CELL, px = PRISON.x, pz = PRISON.z;
  const st = stone("#77706a", 61), wall = std({ map: colTex(st.a, [3, 2]), normalMap: colTex(normalFrom(st.h, 2.5), [3, 2], false), roughness: 0.95 });
  const W = 40, D = 26, H = 16, wz = C.z1; // front facade at z = C.z1 facing +z (toward the tower side)
  const winX0 = px - 0.95, winX1 = px + 0.95, wy0 = C.y0 + 0.95, wy1 = C.y0 + 2.6;
  const fq = (xa: number, xb: number, ya: number, yb: number, z: number, out: boolean) => { if (xb - xa < 1e-3 || yb - ya < 1e-3) return; push(b, wall, out ? quad([xa, ya, z], [xb, ya, z], [xb, yb, z], [xa, yb, z], xa / 4, ya / 4, xb / 4, yb / 4) : quad([xb, ya, z], [xa, ya, z], [xa, yb, z], [xb, yb, z], xb / 4, ya / 4, xa / 4, yb / 4)); };
  // outside facade with the barred window hole
  fq(px - W / 2, winX0, 0, H, wz, true); fq(winX1, px + W / 2, 0, H, wz, true); fq(winX0, winX1, 0, wy0, wz, true); fq(winX0, winX1, wy1, H, wz, true);
  // body: everything except the cell pocket (x C.x0..C.x1, y C.y0..C.y1, z wz-6..wz-0.4)
  push(b, wall, boxAt(W, H, D - 6, px, H / 2, wz - 6 - (D - 6) / 2));
  push(b, wall, boxAt(C.x0 - (px - W / 2), H, 5.6, (px - W / 2 + C.x0) / 2, H / 2, wz - 3.2));
  push(b, wall, boxAt(px + W / 2 - C.x1, H, 5.6, (px + W / 2 + C.x1) / 2, H / 2, wz - 3.2));
  push(b, wall, boxAt(C.x1 - C.x0, C.y0, 5.6, px, C.y0 / 2, wz - 3.2));
  push(b, wall, boxAt(C.x1 - C.x0, H - C.y1, 5.6, px, (H + C.y1) / 2, wz - 3.2));
  push(b, M.zinc, boxAt(W + 1, 0.6, D + 1, px, H + 0.3, wz - D / 2));
  // inner cell (walls face inward)
  fq(winX0, winX1, C.y0, wy0, wz - 0.4, false); fq(C.x0, winX0, C.y0, C.y1, wz - 0.4, false); fq(winX1, C.x1, C.y0, C.y1, wz - 0.4, false); fq(winX0, winX1, wy1, C.y1, wz - 0.4, false);
  // window reveal
  push(b, wall, boxAt(0.1, wy1 - wy0, 0.4, winX0 - 0.05, (wy0 + wy1) / 2, wz - 0.2)); push(b, wall, boxAt(0.1, wy1 - wy0, 0.4, winX1 + 0.05, (wy0 + wy1) / 2, wz - 0.2)); push(b, wall, boxAt(winX1 - winX0, 0.1, 0.4, px, wy0 - 0.05, wz - 0.2)); push(b, wall, boxAt(winX1 - winX0, 0.1, 0.4, px, wy1 + 0.05, wz - 0.2));
  for (let k = 0; k < 6; k++) push(b, M.iron, cyl(0.03, 0.03, wy1 - wy0, winX0 + 0.15 + k * 0.3, (wy0 + wy1) / 2, wz - 0.2, 6));
  push(b, M.iron, boxAt(winX1 - winX0, 0.05, 0.05, px, (wy0 + wy1) / 2, wz - 0.2));
  // cell interior box (we are inside the main volume: carve by drawing inward-facing walls in front of it)
  const fl = new THREE.PlaneGeometry(C.x1 - C.x0, 5.6); fl.rotateX(-Math.PI / 2); fl.translate(px, C.y0 + 0.01, wz - 0.4 - 2.8); push(b, std({ color: "#5a5650", roughness: 0.95 }), fl);
  push(b, wall, quad([C.x0, C.y0, wz - 6], [C.x1, C.y0, wz - 6], [C.x1, C.y1, wz - 6], [C.x0, C.y1, wz - 6], 0, 0, 2, 1));
  push(b, wall, quad([C.x1, C.y0, wz - 6], [C.x1, C.y0, wz - 0.4], [C.x1, C.y1, wz - 0.4], [C.x1, C.y1, wz - 6], 0, 0, 1.4, 1));
  push(b, wall, quad([C.x0, C.y0, wz - 0.4], [C.x0, C.y0, wz - 6], [C.x0, C.y1, wz - 6], [C.x0, C.y1, wz - 0.4], 0, 0, 1.4, 1));
  const ce = new THREE.PlaneGeometry(C.x1 - C.x0, 5.6); ce.rotateX(Math.PI / 2); ce.translate(px, C.y1, wz - 3.2); push(b, std({ color: "#4a4640", roughness: 1 }), ce);
  // cot, bucket, stool
  push(b, std({ color: "#6a5a4a" }), boxAt(2.0, 0.12, 0.8, px + 2.6, C.y0 + 0.5, wz - 5.3)); push(b, std({ color: "#c8c0b0", roughness: 1 }), boxAt(1.9, 0.12, 0.7, px + 2.6, C.y0 + 0.62, wz - 5.3));
  for (const ox of [-0.9, 0.9]) push(b, M.iron, boxAt(0.05, 0.5, 0.7, px + 2.6 + ox, C.y0 + 0.25, wz - 5.3));
  push(b, M.iron, cyl(0.2, 0.17, 0.35, px - 3, C.y0 + 0.18, wz - 5.4, 12));
  // the main volume must not hide the cell: shrink it behind the cell's back wall
  flush(b, root);
  // moonlight in the cell
  const moon = new THREE.SpotLight("#9fb4ff", 30, 14, 0.6, 0.6, 1.2); moon.position.set(px - 1, C.y0 + 4.5, wz + 4); moon.target.position.set(px + 0.5, C.y0, wz - 4); root.add(moon, moon.target);
  return { moon };
}

// =================================================================================================== tower-base props
export function buildBase(root: THREE.Object3D) {
  const b: Bucket = new Map();
  // workmen's cart with tools and crowbars (Poisson's dismantling crew) near the tower front
  const wood = std({ color: "#8a5a32", roughness: 0.8 });
  push(b, wood, boxAt(2.4, 0.15, 1.3, 7, 0.7, 132)); for (const s of [-1, 1]) push(b, wood, boxAt(2.4, 0.5, 0.08, 7, 0.95, 132 + s * 0.62));
  for (const s of [-1, 1]) push(b, M.iron, cyl(0.45, 0.45, 0.08, 7, 0.45, 132 + s * 0.75, 16).rotateX(Math.PI / 2).translate(0, 0, 0));
  for (let k = 0; k < 6; k++) push(b, M.iron, (() => { const g = cyl(0.03, 0.03, 1.8, 0, 0, 0, 6); g.applyMatrix4(new THREE.Matrix4().makeRotationZ(1.2 + k * 0.05).setPosition(6.4 + k * 0.25, 1.05, 132 + (k % 3 - 1) * 0.3)); return g; })());
  // ticket booth / kiosk near the tower
  push(b, std({ color: "#2f4a3a", roughness: 0.5 }), boxAt(2.4, 2.6, 2.4, -9, 1.3, 128)); push(b, M.zinc, (() => { const g = new THREE.ConeGeometry(2.0, 1.3, 4); g.rotateY(Math.PI / 4); g.translate(-9, 3.25, 128); return g; })());
  push(b, std({ map: signTex("BILLETS", "#2f4a3a", "#e8c868", 512, 128), roughness: 0.5 }), quad([-10.2, 2.0, 129.21], [-7.8, 2.0, 129.21], [-7.8, 2.5, 129.21], [-10.2, 2.5, 129.21], 0, 0, 1, 1));
  flush(b, root);
}
void building; void blotch; void M;
