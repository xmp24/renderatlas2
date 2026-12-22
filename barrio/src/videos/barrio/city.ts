// Paris 1925, procedural and physically shaded: Haussmann blocks (limestone facades painted per bay with real
// window glass roughness, continuous iron balconies, cornices, zinc mansards with dormers and chimney stacks),
// the avenue toward the tower with plane trees, gas lamps, Morris columns, a café terrace, the Seine with quays and
// a bridge, the Champ de Mars, the grand hotel, the station and the prison. All static geometry is merged per material.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { cv, rng, colTex, normalFrom, noise, blotch, cobbles, slabs, grass, gravel, zinc, brick, stone, ripples, PBR, pbr } from "./tex";

export type V3 = [number, number, number];
// ------------------------------------------------------------------------------------------------ layout
export const AV = { x0: -16, x1: 16, z0: 215, z1: 760 };          // the avenue (looks toward the tower at z=0)
export const PARK = { x0: -75, x1: 75, z0: 28, z1: 215 };
export const SEINE = { z0: -78, z1: -36 };
export const TOWER: V3 = [0, 0, 0];
export const CAFE: V3 = [21, 0, 300];      // terrace on the east sidewalk
export const ATTIC = { x: -16, z: 352, floor: 5 };               // Lustig's attic window (west side, top floor)
export const HOTEL = { x0: 16, x1: 76, z0: 415, z1: 470 };       // grand hotel on the east side of the avenue
export const STATION = { z: 700 };
export const PRISON = { x: -170, z: 140 };

const BAY = 3.6;
export const FLOORS = [4.6, 3.4, 3.1, 3.0, 2.9]; // ground, 1st (noble), 2nd, 3rd, 4th
export const FH = FLOORS.reduce((a, b) => a + b, 0) + 0.6;     // 17.6 m to the cornice top
const PX = 72; // px per metre in facade textures

// ------------------------------------------------------------------------------------------------ facade textures
type FacadeVariant = { stone: string; shop: string; glass: string; awn?: string; seed: number; kind?: "shop" | "hotel" | "plain" | "station" };
const VARIANTS: FacadeVariant[] = [
  { stone: "#cdbb98", shop: "#2c4a3a", glass: "#2a3440", awn: "#a8322a", seed: 1 },
  { stone: "#d4c4a4", shop: "#5a2a2a", glass: "#26303a", awn: "#2a5a3a", seed: 2 },
  { stone: "#c4b090", shop: "#1e2a44", glass: "#2c3642", awn: "#c8a040", seed: 3 },
  { stone: "#cfbf9e", shop: "#4a3a22", glass: "#283240", awn: "#8a2a4a", seed: 4, kind: "plain" },
  { stone: "#e6dcc4", shop: "#3a2a22", glass: "#2a3440", seed: 5, kind: "plain" },
  { stone: "#8a8478", shop: "#2a2a2a", glass: "#1a2028", seed: 6, kind: "plain" },
];

/** one window bay, full height: albedo / height / roughness canvases */
function bayCanvases(v: FacadeVariant, floors = FLOORS) {
  const H = Math.round(FH * PX), W = Math.round(BAY * PX), r = rng(v.seed * 97);
  const a = cv(W, H), h = cv(W, H), ro = cv(W, H), me = cv(W, H);
  const g = a.getContext("2d")!, gh = h.getContext("2d")!, gr = ro.getContext("2d")!;
  const stoneC = new THREE.Color(v.stone);
  g.fillStyle = v.stone; g.fillRect(0, 0, W, H); gh.fillStyle = "#808080"; gh.fillRect(0, 0, W, H); gr.fillStyle = "#e0e0e0"; gr.fillRect(0, 0, W, H);
  // stone courses (ashlar joints)
  for (let y = 0; y < H; y += 0.55 * PX) { g.fillStyle = "rgba(90,80,64,0.18)"; g.fillRect(0, y, W, 2); gh.fillStyle = "#5a5a5a"; gh.fillRect(0, y, W, 2); }
  noise(g, W, H, 9000, r, ["#9a8e78", "#f2ead8", "#b8ab92"], [1, 2], 0.18);
  blotch(g, W, H, 14, r, "#5a5040", [10, 50], 0.07);
  // top-down soot streaks
  for (let i = 0; i < 6; i++) { const x = r() * W; const gg = g.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, "rgba(60,52,44,0.10)"); gg.addColorStop(1, "rgba(60,52,44,0)"); g.fillStyle = gg; g.fillRect(x, 0, 6 + r() * 14, H); }
  let y = H; // from the ground up (canvas y down)
  const win = (x: number, top: number, w: number, hgt: number, pedi: number, rail: boolean) => {
    // surround
    g.fillStyle = `#${stoneC.clone().multiplyScalar(1.06).getHexString()}`; g.fillRect(x - 10, top - 10, w + 20, hgt + 14);
    gh.fillStyle = "#c8c8c8"; gh.fillRect(x - 10, top - 10, w + 20, hgt + 14);
    if (pedi) { g.fillStyle = `#${stoneC.clone().multiplyScalar(1.1).getHexString()}`; g.beginPath(); g.moveTo(x - 16, top - 12); g.lineTo(x + w / 2, top - 12 - pedi); g.lineTo(x + w + 16, top - 12); g.closePath(); g.fill(); gh.fillStyle = "#ffffff"; gh.beginPath(); gh.moveTo(x - 16, top - 12); gh.lineTo(x + w / 2, top - 12 - pedi); gh.lineTo(x + w + 16, top - 12); gh.closePath(); gh.fill(); g.fillStyle = "rgba(60,50,40,0.35)"; g.fillRect(x - 16, top - 12, w + 32, 4); }
    // glass with reflection gradient, curtains, mullions
    const gg = g.createLinearGradient(x, top, x + w, top + hgt); gg.addColorStop(0, v.glass); gg.addColorStop(0.5, "#3e4c5c"); gg.addColorStop(1, v.glass);
    g.fillStyle = gg; g.fillRect(x, top, w, hgt);
    g.fillStyle = "rgba(240,230,210,0.35)"; g.fillRect(x + 3, top + 3, w * 0.22, hgt - 6); g.fillRect(x + w * 0.78 - 3, top + 3, w * 0.22, hgt - 6);
    g.fillStyle = "#efe9dc"; g.fillRect(x + w / 2 - 3, top, 6, hgt); g.fillRect(x, top + hgt * 0.36, w, 5); g.fillRect(x, top, w, 5); g.fillRect(x, top + hgt - 5, w, 5); g.fillRect(x, top, 5, hgt); g.fillRect(x + w - 5, top, 5, hgt);
    gh.fillStyle = "#202020"; gh.fillRect(x, top, w, hgt);
    gr.fillStyle = "#1a1a1a"; gr.fillRect(x + 5, top + 5, w - 10, hgt - 10);
    // window sill
    g.fillStyle = `#${stoneC.clone().multiplyScalar(1.12).getHexString()}`; g.fillRect(x - 14, top + hgt, w + 28, 8); gh.fillStyle = "#ffffff"; gh.fillRect(x - 14, top + hgt, w + 28, 8);
    g.fillStyle = "rgba(40,30,20,0.35)"; g.fillRect(x - 14, top + hgt + 8, w + 28, 5);
    if (rail) { // low iron guard rail across the window (garde-corps)
      const ry = top + hgt - 0.95 * PX; g.strokeStyle = "#1c1a1c"; g.lineWidth = 3; g.strokeRect(x - 4, ry, w + 8, 0.9 * PX);
      for (let k = 0; k <= 10; k++) { const xx = x - 4 + (k * (w + 8)) / 10; g.beginPath(); g.moveTo(xx, ry); g.lineTo(xx, ry + 0.9 * PX); g.stroke(); }
      g.beginPath(); for (let k = 0; k < 5; k++) { const cx = x + (k + 0.5) * (w / 5); g.moveTo(cx + 9, ry + 0.45 * PX); g.arc(cx, ry + 0.45 * PX, 9, 0, 7); } g.stroke();
    }
  };
  const ww = 1.25 * PX, wx = (W - ww) / 2;
  floors.forEach((fh, i) => {
    const fpx = fh * PX, top = y - fpx;
    if (i === 0) {
      if (v.kind === "plain") { // carriage door / residential ground floor
        g.fillStyle = `#${stoneC.clone().multiplyScalar(0.95).getHexString()}`; g.fillRect(0, top, W, fpx);
        for (let yy = top; yy < y; yy += 0.42 * PX) { g.fillStyle = "rgba(60,50,40,0.35)"; g.fillRect(0, yy, W, 4); gh.fillStyle = "#303030"; gh.fillRect(0, yy, W, 4); }
        const dw = 1.6 * PX, dh = 3.4 * PX, dx = (W - dw) / 2;
        g.fillStyle = "#2a2a30"; g.beginPath(); g.moveTo(dx, y); g.lineTo(dx, y - dh + dw / 2); g.arc(dx + dw / 2, y - dh + dw / 2, dw / 2, Math.PI, 0); g.lineTo(dx + dw, y); g.fill();
        g.fillStyle = "#3a5a4a"; g.fillRect(dx + 6, y - dh + dw / 2, dw - 12, dh - dw / 2);
        g.strokeStyle = "#1a2a22"; g.lineWidth = 3; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(dx + 6, y - dh + dw / 2 + k * (dh - dw / 2) / 4); g.lineTo(dx + dw - 6, y - dh + dw / 2 + k * (dh - dw / 2) / 4); g.stroke(); }
        gh.fillStyle = "#101010"; gh.fillRect(dx, y - dh, dw, dh);
      } else { // shopfront: sign band, big glass, painted wood frame
        g.fillStyle = v.shop; g.fillRect(0, top + 0.5 * PX, W, fpx - 0.5 * PX);
        g.fillStyle = "#d8b24a"; g.fillRect(0, top + 0.5 * PX, W, 5); g.fillRect(0, top + 1.25 * PX, W, 4);
        const gx = 0.25 * PX, gw = W - 0.5 * PX, gt = top + 1.4 * PX, gb = y - 0.5 * PX;
        const gg = g.createLinearGradient(0, gt, 0, gb); gg.addColorStop(0, "#56626e"); gg.addColorStop(0.4, "#2a323a"); gg.addColorStop(1, "#3a3028");
        g.fillStyle = gg; g.fillRect(gx, gt, gw, gb - gt);
        // warm interior hints (goods on shelves)
        for (let k = 0; k < 18; k++) { g.fillStyle = ["#c8823a", "#e0c070", "#8a4a3a", "#d8d0b8", "#5a7a9a"][(r() * 5) | 0]; g.globalAlpha = 0.55; g.fillRect(gx + 6 + r() * (gw - 30), gb - 0.4 * PX - r() * 1.2 * PX, 10 + r() * 16, 8 + r() * 14); }
        g.globalAlpha = 1;
        g.fillStyle = v.shop; g.fillRect(gx + gw / 2 - 3, gt, 6, gb - gt);
        gh.fillStyle = "#303030"; gh.fillRect(gx, gt, gw, gb - gt); gr.fillStyle = "#151515"; gr.fillRect(gx, gt, gw, gb - gt);
        g.fillStyle = "#3a3632"; g.fillRect(0, y - 0.5 * PX, W, 0.5 * PX);
      }
      // string course
      g.fillStyle = `#${stoneC.clone().multiplyScalar(1.1).getHexString()}`; g.fillRect(0, top - 6, W, 14); gh.fillStyle = "#ffffff"; gh.fillRect(0, top - 6, W, 14);
    } else {
      const wh = Math.min(fh - 0.75, 2.35) * PX, wt = top + (fpx - wh) * 0.42;
      win(wx, wt, ww, wh, i === 1 ? 0.35 * PX : 0, i === 2 || i === 3);
      if (i === 1) { g.fillStyle = "rgba(60,50,40,0.25)"; g.fillRect(0, top + 4, W, 3); }
    }
    y = top;
  });
  // cornice band at top
  g.fillStyle = `#${stoneC.clone().multiplyScalar(1.08).getHexString()}`; g.fillRect(0, 0, W, 0.6 * PX); gh.fillStyle = "#e0e0e0"; gh.fillRect(0, 0, W, 0.6 * PX);
  for (let x = 4; x < W; x += 18) { g.fillStyle = "rgba(60,50,40,0.4)"; g.fillRect(x, 0.32 * PX, 8, 0.2 * PX); gh.fillStyle = "#fff"; gh.fillRect(x, 0.32 * PX, 8, 0.2 * PX); }
  // metalness: none
  void me;
  return { a, h, ro };
}

const matCache = new Map<string, THREE.MeshStandardMaterial>();
export function facadeMat(i: number) {
  const k = "fac" + i;
  if (matCache.has(k)) return matCache.get(k)!;
  const c = bayCanvases(VARIANTS[i]);
  const m = new THREE.MeshStandardMaterial({ map: colTex(c.a), normalMap: colTex(normalFrom(c.h, 3), undefined, false), roughnessMap: colTex(c.ro, undefined, false), roughness: 1, metalness: 0, envMapIntensity: 1 });
  m.normalScale.set(1, -1);
  matCache.set(k, m);
  return m;
}

// ------------------------------------------------------------------------------------------------ geometry helpers
/** a quad with explicit corners (counter-clockwise seen from the front) and uv rectangle */
function quad(p0: V3, p1: V3, p2: V3, p3: V3, u0: number, v0: number, u1: number, v1: number) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([...p0, ...p1, ...p2, ...p0, ...p2, ...p3], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], 2));
  g.computeVertexNormals();
  return g;
}
const boxAt = (w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
/** UV-scaled box: uv repeat in metres / s */
const boxUV = (w: number, h: number, d: number, s: number) => {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)); const su = nx > 0.5 ? d : w, sv = ny > 0.5 ? d : h; uv.setXY(i, uv.getX(i) * su / s, uv.getY(i) * sv / s); }
  return g;
};

type Bucket = Map<THREE.Material, THREE.BufferGeometry[]>;
const push = (b: Bucket, m: THREE.Material, g: THREE.BufferGeometry) => { const l = b.get(m); if (l) l.push(g); else b.set(m, [g]); };
const flush = (b: Bucket, root: THREE.Object3D, shadow = true) => {
  for (const [m, gs] of b) {
    const gs2 = gs.map((g) => (g.index ? g.toNonIndexed() : g));
    for (const g of gs2) { for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k); }
    const merged = mergeGeometries(gs2, false);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, m); mesh.castShadow = shadow; mesh.receiveShadow = true; root.add(mesh);
  }
};

// ------------------------------------------------------------------------------------------------ materials
export const M = (() => {
  const cb = cobbles(), sl = slabs(), gr = grass(), gv = gravel(), zn = zinc(), br = brick(), st = stone("#8f877a"), qs = stone("#a69a84", 43);
  const std = (p: Partial<THREE.MeshStandardMaterialParameters>) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...p });
  const tp = (x: PBR, rep: [number, number] = [1, 1]) => { for (const t of [x.map, x.normalMap, x.roughnessMap]) if (t) t.repeat.set(rep[0], rep[1]); return x; };
  const zinc_ = tp(pbr(zn.a, zn.h, zn.ro, undefined, 3));
  const railCv = (() => { const W = 512, H = 64, c = cv(W, H), g = c.getContext("2d")!; g.strokeStyle = "#141216"; g.lineWidth = 4; g.strokeRect(2, 4, W - 4, H - 8); for (let x = 0; x < W; x += 12) { g.beginPath(); g.moveTo(x, 4); g.lineTo(x, H - 4); g.stroke(); } g.lineWidth = 3; for (let x = 24; x < W; x += 48) { g.beginPath(); g.arc(x, H / 2, 12, 0, 7); g.stroke(); } return c; })();
  const railT = colTex(railCv); railT.wrapT = THREE.ClampToEdgeWrapping;
  return {
    road: std({ ...pbr(cb.a, cb.h, cb.ro, undefined, 2.5), roughness: 1 }),
    walk: std({ ...pbr(sl.a, sl.h, undefined, undefined, 1.5), roughness: 0.8 }),
    grass: std({ map: colTex(gr.a), roughness: 0.95 }),
    gravel: std({ ...pbr(gv.a, gv.h, undefined, undefined, 1.5), roughness: 0.95 }),
    zinc: std({ ...zinc_, roughness: 0.75, metalness: 0.35 }),
    brick: std({ ...pbr(br.a, br.h, undefined, undefined, 2), roughness: 0.9 }),
    stone: std({ ...pbr(st.a, st.h, undefined, undefined, 2.5), roughness: 0.9 }),
    quay: std({ ...pbr(qs.a, qs.h, undefined, undefined, 2.5), roughness: 0.9 }),
    lime: std({ color: "#d8ccb4", roughness: 0.8 }),
    iron: std({ color: "#1d1b1f", roughness: 0.45, metalness: 0.6 }),
    rail: new THREE.MeshStandardMaterial({ map: railT, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.5, color: "#ffffff" }),
    green: std({ color: "#2f4a3a", roughness: 0.5, metalness: 0.3 }),
    bark: std({ color: "#7a6e5e", roughness: 0.95 }),
    dark: std({ color: "#18161a", roughness: 0.7 }),
    gold: std({ color: "#c9a24a", roughness: 0.3, metalness: 0.9 }),
    lampGlass: new THREE.MeshStandardMaterial({ color: "#fff2c8", emissive: "#ffcf7a", emissiveIntensity: 0, roughness: 0.2 }),
    chimney: std({ color: "#b57a5a", roughness: 0.9 }),
    pot: std({ color: "#c0603a", roughness: 0.8 }),
  };
})();

// ------------------------------------------------------------------------------------------------ buildings
type Lot = { x: number; z: number; w: number; d: number; ry: number; floors: number; variant: number; hero?: string };
/** one Haussmann building: front facade on its local +z face (street side), depth d going -z. */
function building(b: Bucket, L: Lot, r: () => number) {
  const nb = Math.max(2, Math.round(L.w / BAY)), w = nb * BAY, d = L.d;
  const fl = FLOORS.slice(0, L.floors), H = fl.reduce((a, c) => a + c, 0) + 0.6, vTop = H / FH;
  const fm = facadeMat(L.variant);
  const m4 = new THREE.Matrix4().makeRotationY(L.ry).setPosition(L.x, 0, L.z);
  const add = (m: THREE.Material, g: THREE.BufferGeometry) => { g.applyMatrix4(m4); push(b, m, g); };
  // facades: front + back + sides (sides use the plain bay, cut to depth)
  const hw = w / 2;
  const v0 = 1 - vTop; // texture v from bottom: canvas painted ground at bottom -> use v range [1-vTop.. 1]? (canvas y=0 top => v=1 top)
  add(fm, quad([-hw, 0, 0], [hw, 0, 0], [hw, H, 0], [-hw, H, 0], 0, v0, nb, 1));
  add(facadeMat(3), quad([hw, 0, -d], [-hw, 0, -d], [-hw, H, -d], [hw, H, -d], 0, v0, nb, 1));
  const nd = Math.max(1, Math.round(d / BAY));
  add(facadeMat(3), quad([hw, 0, 0], [hw, 0, -d], [hw, H, -d], [hw, H, 0], 0, v0, nd, 1));
  add(facadeMat(3), quad([-hw, 0, -d], [-hw, 0, 0], [-hw, H, 0], [-hw, H, -d], 0, v0, nd, 1));
  // string course + cornice + continuous balconies (1st and 4th floors)
  add(M.lime, boxAt(w + 0.2, 0.35, 0.45, 0, fl[0], 0.15));
  add(M.lime, boxAt(w + 0.5, 0.45, 0.8, 0, H - 0.2, 0.3));
  const balc = [fl[0] + fl[1]];
  if (fl.length >= 5) balc.push(fl[0] + fl[1] + fl[2] + fl[3]);
  for (const y of balc) {
    add(M.lime, boxAt(w, 0.18, 0.9, 0, y - 0.05, 0.45));
    const rg = quad([-hw, y + 0.04, 0.88], [hw, y + 0.04, 0.88], [hw, y + 1.04, 0.88], [-hw, y + 1.04, 0.88], 0, 0, w / 4, 1);
    add(M.rail, rg);
  }
  // mansard (truncated hip), zinc
  const mh = 4.2, inset = 2.2;
  const p = [[-hw, H, 0.2], [hw, H, 0.2], [hw, H, -d - 0.2], [-hw, H, -d - 0.2]] as V3[];
  const q = [[-hw + inset, H + mh, -inset], [hw - inset, H + mh, -inset], [hw - inset, H + mh, -d + inset], [-hw + inset, H + mh, -d + inset]] as V3[];
  const sz = 0.35;
  add(M.zinc, quad(p[0], p[1], q[1], q[0], 0, 0, w * sz, mh * sz));
  add(M.zinc, quad(p[1], p[2], q[2], q[1], 0, 0, d * sz, mh * sz));
  add(M.zinc, quad(p[2], p[3], q[3], q[2], 0, 0, w * sz, mh * sz));
  add(M.zinc, quad(p[3], p[0], q[0], q[3], 0, 0, d * sz, mh * sz));
  add(M.zinc, quad(q[0], q[1], q[2], q[3], 0, 0, w * sz, d * sz));
  // dormers on the front slope, one per bay
  for (let i = 0; i < nb; i++) {
    const x = -hw + BAY * (i + 0.5), y = H + 0.4, z = -0.55;
    add(M.lime, boxAt(1.25, 1.8, 1.4, x, y + 0.9, z));
    add(M.zinc, boxAt(1.45, 0.25, 1.6, x, y + 1.9, z));
    add(M.dark, boxAt(0.7, 1.1, 0.1, x, y + 0.85, z + 0.68));
  }
  // chimney stacks along the party walls, with pots
  for (const sx of [-hw + 0.8, hw - 0.8]) {
    if (r() < 0.25) continue;
    const zc = -d * (0.3 + r() * 0.4), ch = H + mh + 1.2 + r() * 0.8;
    add(M.chimney, boxAt(0.9, ch - H, 2.4 + r() * 1.5, sx, (H + ch) / 2, zc));
    for (let k = 0; k < 3; k++) add(M.pot, boxAt(0.22, 0.6, 0.22, sx, ch + 0.3, zc - 0.6 + k * 0.6));
  }
}

/** fills the 4 street faces of a rectangular block with lots (perimeter block with an inner courtyard) */
function block(b: Bucket, x0: number, x1: number, z0: number, z1: number, r: () => number, skip?: (x: number, z: number) => boolean) {
  const D = 15;
  const lots: Lot[] = [];
  const along = (len: number) => { const out: number[] = []; let left = len; while (left > BAY * 2.5) { let nb = 3 + Math.floor(r() * 4); if ((left - nb * BAY) < BAY * 2) nb = Math.floor(left / BAY); out.push(nb * BAY); left -= nb * BAY; } return out; };
  const fl = () => (r() < 0.75 ? 5 : 4);
  // north (-z street) face: front faces -z  => ry = PI ; south (+z) face: front faces +z => ry = 0
  let x = x0; for (const w of along(x1 - x0)) { lots.push({ x: x + w / 2, z: z1, w, d: D, ry: 0, floors: fl(), variant: (r() * 4) | 0 }); x += w; }
  x = x1; for (const w of along(x1 - x0)) { lots.push({ x: x - w / 2, z: z0, w, d: D, ry: Math.PI, floors: fl(), variant: (r() * 4) | 0 }); x -= w; }
  // east (+x) face: front faces +x => ry = PI/2 ; west face: ry = -PI/2
  let z = z1 - D; for (const w of along(z1 - z0 - 2 * D)) { lots.push({ x: x1, z: z - w / 2, w, d: D, ry: Math.PI / 2, floors: fl(), variant: (r() * 4) | 0 }); z -= w; }
  z = z0 + D; for (const w of along(z1 - z0 - 2 * D)) { lots.push({ x: x0, z: z + w / 2, w, d: D, ry: -Math.PI / 2, floors: fl(), variant: (r() * 4) | 0 }); z += w; }
  for (const L of lots) if (!skip || !skip(L.x, L.z)) building(b, L, r);
  // courtyard ground (dark)
  push(b, M.stone, (() => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0.02, (z0 + z1) / 2); return g; })());
}

// ------------------------------------------------------------------------------------------------ street furniture
function tree(b: Bucket, x: number, z: number, r: () => number, leaf: THREE.Material) {
  const h = 6 + r() * 2;
  push(b, M.bark, (() => { const g = new THREE.CylinderGeometry(0.18, 0.28, h, 7); g.translate(x, h / 2, z); return g; })());
  for (let i = 0; i < 7; i++) {
    const s = 1.6 + r() * 1.3, g = new THREE.IcosahedronGeometry(s, 1);
    const pos = g.attributes.position as THREE.BufferAttribute; for (let k = 0; k < pos.count; k++) { const f = 0.85 + r() * 0.3; pos.setXYZ(k, pos.getX(k) * f, pos.getY(k) * f * 0.85, pos.getZ(k) * f); }
    g.translate(x + (r() - 0.5) * 3.2, h + 0.6 + r() * 2.6, z + (r() - 0.5) * 3.2); push(b, leaf, g);
  }
}
function lamp(b: Bucket, x: number, z: number) {
  push(b, M.green, (() => { const g = new THREE.CylinderGeometry(0.07, 0.14, 4.3, 8); g.translate(x, 2.15, z); return g; })());   // llega al farol (antes quedaba un hueco de 5 cm)
  push(b, M.green, (() => { const g = new THREE.CylinderGeometry(0.2, 0.26, 0.5, 8); g.translate(x, 0.25, z); return g; })());
  push(b, M.lampGlass, (() => { const g = new THREE.CylinderGeometry(0.28, 0.16, 0.6, 6); g.translate(x, 4.55, z); return g; })());
  push(b, M.green, (() => { const g = new THREE.ConeGeometry(0.36, 0.35, 6); g.translate(x, 5.0, z); return g; })());
}
function morris(b: Bucket, x: number, z: number, poster: THREE.Material) {
  push(b, poster, (() => { const g = new THREE.CylinderGeometry(0.75, 0.75, 3, 16, 1, true); g.translate(x, 1.9, z); return g; })());
  push(b, M.green, (() => { const g = new THREE.CylinderGeometry(0.85, 0.85, 0.4, 16); g.translate(x, 0.2, z); return g; })());
  push(b, M.green, (() => { const g = new THREE.SphereGeometry(0.85, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.6, 1); g.translate(x, 3.4, z); return g; })());
}
function bench(b: Bucket, x: number, z: number, ry: number) {
  const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z);
  const a = (g: THREE.BufferGeometry, mat: THREE.Material) => { g.applyMatrix4(m); push(b, mat, g); };
  a(boxAt(1.8, 0.08, 0.5, 0, 0.45, 0), M.green); a(boxAt(1.8, 0.46, 0.06, 0, 0.72, -0.24), M.green);   // respaldo apoyado en el asiento (antes flotaba 6 cm)
  for (const s of [-0.8, 0.8]) a(boxAt(0.08, 0.45, 0.5, s, 0.22, 0), M.iron);
}

// ------------------------------------------------------------------------------------------------ painted signs
export const signTex = (text: string, bg: string, fg: string, w = 1024, h = 160, font = "Georgia", border = "#d8b24a") => {
  const c = cv(w, h), g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = border; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = fg; g.font = `bold ${h * 0.55}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 4);
  return colTex(c);
};
const posterMat = () => {
  const c = cv(1024, 256), g = c.getContext("2d")!, r = rng(77);
  const cols = ["#c8402a", "#e8c050", "#2a5a8a", "#f2ead8", "#3a7a4a", "#8a2a5a"];
  for (let i = 0; i < 8; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; g.fillRect(i * 128, 0, 128, 256); g.fillStyle = "rgba(0,0,0,0.65)"; g.font = "bold 30px Georgia"; g.fillText(["CINÉMA", "DUBONNET", "BAL", "OPÉRA", "CIRQUE", "THÉÂTRE", "LU", "BYRRH"][i], i * 128 + 8, 60); g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(i * 128 + 14, 90, 100, 110); }
  return new THREE.MeshStandardMaterial({ map: colTex(c), roughness: 0.8 });
};
const leafMat = () => {
  const W = 256, c = cv(W, W), g = c.getContext("2d")!, r = rng(23);
  g.fillStyle = "#3d6a22"; g.fillRect(0, 0, W, W);
  noise(g, W, W, 6000, r, ["#1f3e10", "#5a8a2a", "#7aa83a", "#2a5218"], [2, 7], 0.8);
  const h = cv(W, W), gh = h.getContext("2d")!; gh.fillStyle = "#808080"; gh.fillRect(0, 0, W, W); noise(gh, W, W, 4000, r, ["#000", "#fff"], [2, 6], 0.6);
  return new THREE.MeshStandardMaterial({ map: colTex(c, [3, 3]), normalMap: colTex(normalFrom(h, 3), [3, 3], false), roughness: 0.9, flatShading: false });
};

// ------------------------------------------------------------------------------------------------ the city
export type City = { root: THREE.Object3D; water: THREE.Mesh; lamps: THREE.MeshStandardMaterial; heroes: Record<string, THREE.Object3D> };
export { quad, boxAt, boxUV, push, flush, building, tree, lamp, bench, leafMat, BAY };
export type { Bucket };
export function buildCity(): City {
  const root = new THREE.Group(), b: Bucket = new Map(), r = rng(1234);
  const heroes: Record<string, THREE.Object3D> = {};
  // ground planes -------------------------------------------------------------------------------------
  const plane = (x0: number, x1: number, z0: number, z1: number, y: number, m: THREE.MeshStandardMaterial, rep: number) => {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / rep, uv.getY(i) * (z1 - z0) / rep);
    push(b, m, g);
  };
  plane(-900, 900, SEINE.z1, 1200, 0, M.road, 4);                // everything south of the river is paved by default
  plane(-900, 900, -1200, SEINE.z0, 0, M.road, 4);
  plane(PARK.x0, PARK.x1, PARK.z0 - 60, PARK.z1, 0.03, M.gravel, 5);
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const z0 = PARK.z0 + 8 + k * 46; plane(sx > 0 ? 14 : PARK.x0 + 8, sx > 0 ? PARK.x1 - 8 : -14, z0, z0 + 38, 0.06, M.grass, 6); }
  plane(AV.x0 - 6, AV.x0, AV.z0, AV.z1, 0.15, M.walk, 2); plane(AV.x1, AV.x1 + 6, AV.z0, AV.z1, 0.15, M.walk, 2);
  push(b, M.lime, boxAt(0.3, 0.15, AV.z1 - AV.z0, AV.x0 - 0.15, 0.075, (AV.z0 + AV.z1) / 2));
  push(b, M.lime, boxAt(0.3, 0.15, AV.z1 - AV.z0, AV.x1 + 0.15, 0.075, (AV.z0 + AV.z1) / 2));
  // the Seine ------------------------------------------------------------------------------------------
  const rip = ripples();
  const wn = colTex(normalFrom(rip.h, 2), [30, 4], false);
  const waterMat = new THREE.MeshStandardMaterial({ color: "#2b4a52", roughness: 0.08, metalness: 0.1, normalMap: wn, envMapIntensity: 1.2 });
  waterMat.normalScale.set(0.6, 0.6);
  const water = new THREE.Mesh((() => { const g = new THREE.PlaneGeometry(1800, SEINE.z1 - SEINE.z0); g.rotateX(-Math.PI / 2); g.translate(0, -3, (SEINE.z0 + SEINE.z1) / 2); return g; })(), waterMat);
  water.receiveShadow = true; root.add(water);
  for (const z of [SEINE.z0, SEINE.z1]) { const g = boxUV(1800, 4, 3, 3); g.translate(0, -1.5, z + (z === SEINE.z0 ? -1.5 : 1.5)); push(b, M.quay, g); push(b, M.lime, boxAt(1800, 0.9, 0.6, 0, 0.45, z + (z === SEINE.z0 ? -0.3 : 0.3))); }
  // Pont d'Iéna (stone arches) on the tower axis
  for (const sx of [-1, 1]) { const g = boxUV(1.2, 1.1, SEINE.z1 - SEINE.z0 + 6, 3); g.translate(sx * 10.5, 0.55, (SEINE.z0 + SEINE.z1) / 2); push(b, M.lime, g); }
  { const g = boxUV(20, 1.2, SEINE.z1 - SEINE.z0 + 6, 4); g.translate(0, -0.6, (SEINE.z0 + SEINE.z1) / 2); push(b, M.quay, g); }
  for (let k = 0; k < 4; k++) { const z = SEINE.z0 + 4 + k * ((SEINE.z1 - SEINE.z0 - 8) / 3); const g = boxUV(22, 3.5, 3, 3); g.translate(0, -3, z); push(b, M.quay, g); }
  // city blocks -------------------------------------------------------------------------------------------
  const bx = [-560, -470, -380, -290, -205, -110, -75];
  const isHero = (x: number, z: number) => (x > HOTEL.x0 - 2 && x < HOTEL.x1 + 20 && z > HOTEL.z0 - 2 && z < HOTEL.z1 + 2) || (Math.abs(x - PRISON.x) < 45 && Math.abs(z - PRISON.z) < 45) || (z > STATION.z - 40 && z < STATION.z + 110 && Math.abs(x) < 130);
  // west and east of the park (rue Saint-Dominique side)
  for (const sx of [-1, 1]) {
    const xs = sx < 0 ? [-560, -470, -380, -290, -205, -95] : [95, 205, 290, 380, 470, 560];
    for (let i = 0; i < xs.length - 1; i++) {
      const xa = sx < 0 ? xs[i] : xs[i] + 0, xb = xs[i + 1] - (sx < 0 ? 0 : 0);
      for (const [z0, z1] of [[-20, 70], [90, 190], [210, 290], [310, 400], [420, 510], [530, 620], [640, 690], [800, 900]]) {
        const X0 = Math.min(xa, xb) + 10, X1 = Math.max(xa, xb) - 10;
        if (Math.abs(X0) < 90 && z0 < 215 && z1 > -20) continue; // keep Champ de Mars open
        block(b, X0, X1, z0, z1, r, isHero);
      }
    }
  }
  // the avenue's own blocks (directly lining it, x 16..95 and -95..-16) for z 215..690
  for (const sx of [-1, 1]) for (const [z0, z1] of [[225, 320], [330, 405], [415, 470], [480, 560], [570, 640]]) {
    const X0 = sx < 0 ? -90 : AV.x1 + 6, X1 = sx < 0 ? AV.x0 - 6 : 90;
    block(b, X0, X1, z0, z1, r, (x, z) => isHero(x, z) || (sx < 0 && z > ATTIC.z - 12 && z < ATTIC.z + 12 && x > -40));
  }
  // across the river (Trocadéro side, background)
  for (let i = -6; i < 6; i++) for (const [z0, z1] of [[-180, -100], [-280, -200], [-380, -300]]) { if (i === -1 || i === 0) { if (z0 > -300) continue; } block(b, i * 90 + 10, i * 90 + 80, z0, z1, r); }
  // trees, lamps, kiosks along the avenue and the park --------------------------------------------------------
  const leaf = leafMat(), poster = posterMat();
  for (let z = AV.z0 + 8; z < AV.z1; z += 11) { for (const x of [AV.x0 - 3, AV.x1 + 3]) { if (Math.abs(z - CAFE[2]) < 14 && x > 0) continue; if (z > 425 && z < 460 && x > 0) continue; if (z > STATION.z - 40) continue; tree(b, x, z, r, leaf); } }
  for (let z = AV.z0 + 14; z < STATION.z - 30; z += 22) for (const x of [AV.x0 - 0.8, AV.x1 + 0.8]) lamp(b, x, z);
  for (const z of [262, 388, 520]) morris(b, AV.x0 - 3.5, z, poster);
  for (const sx of [-1, 1]) for (let z = PARK.z0 + 20; z < PARK.z1; z += 14) { tree(b, sx * (PARK.x1 - 3), z, r, leaf); tree(b, sx * 18, z + 5, r, leaf); }
  for (const sx of [-1, 1]) for (let z = PARK.z0 + 30; z < PARK.z1; z += 40) bench(b, sx * 13, z, sx * Math.PI / 2);
  // quai trees
  for (let x = -300; x < 300; x += 12) { if (Math.abs(x) < 30) continue; tree(b, x, SEINE.z1 + 6, r, leaf); }
  flush(b, root);
  const lampMat = M.lampGlass;
  return { root, water, lamps: lampMat, heroes };
}
