// Casa de la familia (cocina + salón conectados) y los dos mundos imaginarios del episodio.
// Coordenadas locales de la casa: x 0..6.4, z 0..11, suelo y=0. La casa se coloca en HOUSE (lejos de la ciudad).
import * as THREE from "three";

export const HOUSE = new THREE.Vector3(-400, 0, 300);
export const DINO = new THREE.Vector3(-400, 0, 700);
export const ARENA = new THREE.Vector3(-400, 0, 1000);
export const H = (x: number, y: number, z: number): [number, number, number] => [HOUSE.x + x, HOUSE.y + y, HOUSE.z + z];

const std = (c: string, r = 0.6, m = 0, e?: string) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...(e ? { emissive: e, emissiveIntensity: 1 } : {}) });
const box = (g: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); return o;
};
const cyl = (g: THREE.Object3D, m: THREE.Material, r0: number, r1: number, h: number, x: number, y: number, z: number, seg = 24) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o;
};
const sph = (g: THREE.Object3D, m: THREE.Material, r: number, x: number, y: number, z: number, s: [number, number, number] = [1, 1, 1]) => {
  const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14), m); o.position.set(x, y, z); o.scale.set(...s); o.castShadow = o.receiveShadow = true; g.add(o); return o;
};
const canvasTex = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// suelos y paredes con textura pintada
const floorTex = (a: string, b: string, plank = true) => { const t = canvasTex(512, 512, (g) => { g.fillStyle = a; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; if (plank) g.fillRect(0, i * 64, 512, 62); else for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(j * 64, i * 64, 64, 64); } g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(0, i * 64 + 62, 512, 2); if (plank) g.fillRect(((i * 197) % 400) + 40, i * 64, 2, 64); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

/** opts.kitchen=false: la cocina (z 0..5), su tabique, su techo, su luz y el exterior los pone el set horneado (setCocina.ts); aquí solo el salón */
export function buildHouse(parent: THREE.Object3D, opts: { kitchen?: boolean; salon?: boolean } = {}) {
  const K = opts.kitchen !== false;
  const g = new THREE.Group(); g.position.copy(HOUSE); if (opts.salon !== false) parent.add(g);   // salon:false → nada de la casa procedural (sets horneados)
  const gk = K ? g : new THREE.Group();   // lo que solo existe con la cocina procedural se cuelga de un grupo que no se añade
  const W = 6.4, D = 11, HT = 2.9;
  const wood = floorTex("#c08a56", "#b07c4a"); wood.repeat.set(2.5, 4);
  const tiles = floorTex("#f1ece2", "#dcd4c4", false); tiles.repeat.set(4, 3);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, 5), new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.4 })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, 2.5); fl.receiveShadow = true; gk.add(fl);
  const fl2 = new THREE.Mesh(new THREE.PlaneGeometry(W, 6), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.55 })); fl2.rotation.x = -Math.PI / 2; fl2.position.set(W / 2, 0, 8); fl2.receiveShadow = true; g.add(fl2);
  const wallK = std("#f6dca0", 0.9), wallL = std("#a9d2c4", 0.9), trim = std("#ffffff", 0.5), ceil = std("#fbf6ee", 0.9);
  if (K) box(g, ceil, W, 0.1, D, W / 2, HT + 0.05, D / 2); else box(g, ceil, W, 0.1, D - 5.06, W / 2, HT + 0.05, (D + 5.06) / 2);
  // pared -x (encimera / estanterías) y pared z=0 (reloj) y z=D (tele)
  box(gk, wallK, 0.12, HT, 5, -0.06, HT / 2, 2.5); box(g, wallL, 0.12, HT, 6, -0.06, HT / 2, 8);
  box(gk, wallK, W, HT, 0.12, W / 2, HT / 2, -0.06); box(g, wallL, W, HT, 0.12, W / 2, HT / 2, D + 0.06);
  // pared +x con dos ventanas (entra el sol)
  const winWall = (z0: number, z1: number, wz0: number, wz1: number, m: THREE.Material) => {
    box(g, m, 0.12, HT, wz0 - z0, W + 0.06, HT / 2, (z0 + wz0) / 2); box(g, m, 0.12, HT, z1 - wz1, W + 0.06, HT / 2, (wz1 + z1) / 2);
    box(g, m, 0.12, 0.95, wz1 - wz0, W + 0.06, 0.475, (wz0 + wz1) / 2); box(g, m, 0.12, HT - 2.25, wz1 - wz0, W + 0.06, (HT + 2.25) / 2, (wz0 + wz1) / 2);
    box(g, trim, 0.2, 0.06, wz1 - wz0 + 0.1, W, 0.95, (wz0 + wz1) / 2); box(g, trim, 0.06, 1.3, 0.05, W + 0.04, 1.6, (wz0 + wz1) / 2);
    for (const zz of [wz0 - 0.18, wz1 + 0.18]) box(g, std("#e04a3a", 0.9), 0.08, 1.9, 0.36, W - 0.12, 1.55, zz);   // cortinas
  };
  if (K) winWall(0, 5, 1.4, 3.6, wallK); winWall(5, D, 7.0, 9.6, wallL);
  // tabique cocina/salón con hueco ancho
  box(gk, wallK, 1.6, HT, 0.12, 0.8, HT / 2, 5); box(gk, wallK, 1.4, HT, 0.12, W - 0.7, HT / 2, 5); box(gk, wallK, W - 3.0, 0.5, 0.12, 2.9, HT - 0.25, 5);
  // rodapiés
  for (const [w, d, x, z] of [[0.04, 5, 0.02, 2.5], [0.04, 6, 0.02, 8], [W, 0.04, W / 2, 0.02], [W, 0.04, W / 2, D - 0.02]] as const) box(z < 5 ? gk : g, trim, w, 0.1, d, x, 0.05, z);
  // exterior visto por las ventanas: jardín y casas de colores
  const out = new THREE.Group(); gk.add(out);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), std("#7cc35a", 0.95)); grass.rotation.x = -Math.PI / 2; grass.position.set(W + 40, -0.02, 5); out.add(grass);
  const houseCols = ["#f29a7a", "#8ec5e8", "#f5d76e", "#b8a3e0", "#9ad2a6"];
  for (let i = 0; i < 7; i++) { const h = 4 + (i % 3); box(out, std(houseCols[i % 5], 0.85), 6, h, 6, W + 18 + (i % 2) * 6, h / 2, -8 + i * 6.5); box(out, std("#b44a3a", 0.8), 6.6, 0.4, 6.6, W + 18 + (i % 2) * 6, h + 0.2, -8 + i * 6.5); }
  for (let i = 0; i < 9; i++) { const x = W + 6 + (i % 3) * 3.5, z = -2 + i * 1.6; cyl(out, std("#6b4a2a"), 0.15, 0.2, 2.2, x, 1.1, z, 8); sph(out, std("#4f9e45", 0.9), 1.1, x, 2.8, z); }
  box(out, std("#f4f1ea", 0.6), 0.1, 1.0, 14, W + 3.5, 0.5, 5.5);   // valla

  // ---------- cocina
  const cab = std("#4f8fbf", 0.5), counter = std("#f3efe6", 0.25), steel = std("#c9ced6", 0.25, 0.8);
  box(gk, cab, 0.62, 0.86, 3.6, 0.32, 0.43, 2.0); box(gk, counter, 0.68, 0.05, 3.7, 0.34, 0.885, 2.0);
  for (let i = 0; i < 6; i++) { box(gk, std("#3f7aa8", 0.5), 0.02, 0.7, 0.55, 0.64, 0.43, 0.5 + i * 0.6); sph(gk, steel, 0.02, 0.66, 0.7, 0.75 + i * 0.6); }
  box(gk, cab, 0.38, 0.7, 3.6, 0.2, 2.15, 2.0);  // armarios altos
  box(gk, steel, 0.5, 0.04, 0.6, 0.32, 0.9, 2.6); cyl(gk, steel, 0.015, 0.015, 0.3, 0.14, 1.05, 2.6, 8);   // fregadero y grifo
  // nevera con imanes
  box(gk, std("#f2f4f6", 0.3), 0.75, 1.9, 0.75, 0.4, 0.95, 4.35); box(gk, std("#d6dade", 0.3), 0.02, 0.02, 0.6, 0.78, 1.2, 4.35);
  const mag = ["#e94b3c", "#3fa7e0", "#f5c518", "#5ac05a", "#c86ad8"]; for (let i = 0; i < 7; i++) box(gk, std(mag[i % 5], 0.4), 0.02, 0.08, 0.08, 0.785, 1.35 + (i % 3) * 0.16, 4.12 + i * 0.07);
  // reloj de pared
  cyl(gk, std("#ffffff", 0.4), 0.22, 0.22, 0.04, 3.2, 2.2, 0.03, 32).rotation.x = Math.PI / 2;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 32), std("#e04a3a", 0.4)); ring.position.set(3.2, 2.2, 0.05); gk.add(ring);
  box(gk, std("#222"), 0.015, 0.14, 0.01, 3.2, 2.25, 0.07); box(gk, std("#222"), 0.1, 0.015, 0.01, 3.25, 2.2, 0.07);
  // plantas en la ventana
  for (const z of [1.8, 3.2]) { cyl(gk, std("#d0703a", 0.7), 0.1, 0.08, 0.18, W - 0.12, 1.06, z, 12); sph(gk, std("#4fae4a", 0.8), 0.16, W - 0.12, 1.25, z); }
  // mesa de madera + sillas
  const oak = std("#a8693a", 0.5), oak2 = std("#8a5530", 0.55);
  box(gk, oak, 1.7, 0.06, 1.0, 3.2, 0.78, 2.4);
  for (const [x, z] of [[2.45, 2.0], [3.95, 2.0], [2.45, 2.8], [3.95, 2.8]]) box(gk, oak2, 0.07, 0.75, 0.07, x, 0.375, z);
  const chairCols = ["#e8b04a", "#5fb0d8", "#e8735a", "#7cc36a"];
  const chair = (x: number, z: number, face: number, col: string) => {   // face: +1 respaldo en -z (mira a +z)
    box(gk, std(col, 0.6), 0.46, 0.05, 0.44, x, 0.47, z); box(gk, std(col, 0.6), 0.46, 0.5, 0.05, x, 0.74, z - face * 0.22);
    for (const ox of [-0.19, 0.19]) for (const oz of [-0.18, 0.18]) box(gk, oak2, 0.04, 0.45, 0.04, x + ox, 0.225, z + oz);
  };
  chair(3.2, 1.6, 1, chairCols[0]);    // Nico (mira a +z)
  chair(3.2, 3.2, -1, chairCols[1]);   // Abuela (mira a -z)
  chair(2.4, 3.2, -1, chairCols[2]); chair(4.0, 1.6, 1, chairCols[3]);
  // desayuno: platos, tazas, zumo, plato de magdalenas
  const plate = std("#ffffff", 0.25);
  for (const [x, z] of [[3.2, 2.05], [3.2, 2.75], [2.4, 2.75], [4.0, 2.05]]) { cyl(gk, plate, 0.13, 0.11, 0.02, x, 0.82, z, 28); }
  for (const [x, z, c] of [[3.45, 2.0, "#e74c3c"], [3.45, 2.8, "#3498db"], [2.65, 2.8, "#f1c40f"]] as const) { cyl(gk, std(c, 0.35), 0.045, 0.04, 0.1, x, 0.86, z, 16); }
  cyl(gk, std("#ffb43a", 0.2), 0.05, 0.05, 0.22, 2.75, 0.92, 2.4, 16); box(gk, std("#2e9a4a"), 0.03, 0.04, 0.03, 2.75, 1.05, 2.4);
  cyl(gk, plate, 0.17, 0.15, 0.02, 3.2, 0.82, 2.4, 32);
  // revistero, frutero
  cyl(gk, std("#c58a4a", 0.7), 0.16, 0.1, 0.08, 2.6, 0.85, 2.15, 20); for (const [dx, dz, c] of [[0, 0, "#e94b3c"], [0.07, 0.05, "#f5c518"], [-0.06, 0.05, "#7cc36a"]] as const) sph(gk, std(c, 0.4), 0.05, 2.6 + dx, 0.92, 2.15 + dz);
  // lámpara de techo
  cyl(gk, std("#f5c518", 0.4), 0.05, 0.32, 0.25, 3.2, 2.45, 2.4, 24); cyl(gk, std("#333"), 0.008, 0.008, 0.4, 3.2, 2.7, 2.4, 6);

  // ---------- salón
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.6, 48), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = "#e0745a"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#f6dca0"; c.lineWidth = 10; for (let r = 30; r < 128; r += 26) { c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); } }), roughness: 0.95 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(3.1, 0.005, 8.2); rug.receiveShadow = true; g.add(rug);
  // sofá (mira a +z, hacia la tele)
  const sofa = std("#5a62c8", 0.85);
  box(g, sofa, 2.2, 0.42, 0.9, 3.0, 0.21, 6.6); box(g, sofa, 2.2, 0.55, 0.22, 3.0, 0.62, 6.2); for (const x of [1.95, 4.05]) box(g, sofa, 0.2, 0.62, 0.9, x, 0.31, 6.6);
  for (const x of [2.45, 3.0, 3.55]) box(g, std("#6c74da", 0.85), 0.52, 0.12, 0.7, x, 0.48, 6.62);
  box(g, std("#f5c518", 0.85), 0.32, 0.3, 0.12, 2.1, 0.7, 6.4, 0.3);
  // mesa baja, tele, mueble
  // mesa baja 25 cm más hacia la tele: deja sitio a Nico arrodillado delante del sofá (antes le atravesaba el pie)
  box(g, oak, 1.0, 0.05, 0.55, 3.0, 0.42, 8.25); for (const [x, z] of [[2.6, 8.05], [3.4, 8.05], [2.6, 8.45], [3.4, 8.45]]) box(g, oak2, 0.05, 0.4, 0.05, x, 0.2, z);
  cyl(g, std("#ffffff", 0.3), 0.05, 0.04, 0.09, 2.8, 0.49, 8.25, 14);
  box(g, std("#7a4a2a", 0.6), 2.2, 0.5, 0.45, 3.0, 0.25, D - 0.3);
  box(g, std("#111418", 0.2), 1.5, 0.85, 0.06, 3.0, 1.15, D - 0.3);
  box(g, std("#111418", 0.3), 0.08, 0.23, 0.05, 3.0, 0.615, D - 0.3); box(g, std("#111418", 0.3), 0.42, 0.02, 0.24, 3.0, 0.51, D - 0.3);   // pie de la tele (antes flotaba 22 cm sobre el mueble)
  const scr = box(g, std("#1a2a4a", 0.3, 0, "#2a5a9a"), 1.4, 0.76, 0.01, 3.0, 1.15, D - 0.335); (scr.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.6;
  // estanterías con libros y fotos en la pared -x
  // baldas y cuadros pegados a la pared (antes quedaban 3 cm y 1,5 cm separados: flotaban)
  for (const y of [0.9, 1.4, 1.9]) { box(g, oak, 0.3, 0.04, 2.4, 0.15, y, 8.4); for (let i = 0; i < 9; i++) box(g, std(mag[(i + y * 10) % 5 | 0], 0.7), 0.22, 0.26 + (i % 3) * 0.04, 0.07, 0.15, y + 0.15, 7.4 + i * 0.22); }
  for (const [y, z, c] of [[2.35, 7.6, "#f29a7a"], [2.35, 8.3, "#8ec5e8"], [2.35, 9.0, "#f5d76e"]] as const) { box(g, std("#3a2a1a", 0.4), 0.03, 0.34, 0.42, 0.015, y, z); box(g, std(c, 0.7), 0.02, 0.26, 0.34, 0.035, y, z); }
  // sillón del abuelo junto a la ventana (mira a -x / al sofá)
  const arm = std("#3f8a5a", 0.85);
  // asiento menos profundo (0,6 m): las espinillas del abuelo sentado quedan por delante del asiento (antes lo atravesaban)
  box(g, arm, 0.6, 0.42, 0.8, 5.4, 0.21, 8.6); box(g, arm, 0.2, 0.95, 0.8, 5.65, 0.6, 8.6); for (const z of [8.25, 8.95]) box(g, arm, 0.6, 0.62, 0.15, 5.4, 0.31, z);
  box(g, std("#4fa06a", 0.85), 0.47, 0.1, 0.62, 5.34, 0.47, 8.6);
  // lámpara de pie
  cyl(g, std("#222", 0.4), 0.14, 0.16, 0.03, 5.3, 0.015, 9.6, 16); cyl(g, std("#222", 0.4), 0.015, 0.015, 1.6, 5.3, 0.8, 9.6, 8); cyl(g, std("#f6e2b0", 0.5, 0, "#ffd890"), 0.12, 0.22, 0.3, 5.3, 1.65, 9.6, 20);
  // plantas
  cyl(g, std("#d0703a", 0.7), 0.2, 0.16, 0.4, 0.4, 0.2, 10.5, 16); sph(g, std("#3f9a40", 0.85), 0.45, 0.4, 0.85, 10.5, [1, 1.3, 1]);
  // luces interiores (cálidas)
  const L1 = new THREE.PointLight("#ffe2b8", 9, 9, 1.5); L1.position.set(3.2, 2.3, 2.4); gk.add(L1);
  const L2 = new THREE.PointLight("#ffe2b8", 8, K ? 9 : 3.3, 1.5); L2.position.set(3.0, 2.4, K ? 8.0 : 8.4); g.add(L2);   // con el set horneado no debe alcanzar la cocina (z < 5): no tiene sombras y atravesaría el tabique
  const L3 = new THREE.PointLight("#ffd28a", 3, 4, 1.6); L3.position.set(5.3, 1.6, 9.5); g.add(L3);
  return g;
}

// ------------------------------------------------------------------------------------------ objetos animados
export function makeMuffin() {
  const g = new THREE.Group();
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.034, 0.05, 16), std("#e85a8a", 0.6)); cup.position.y = 0.025; g.add(cup);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), std("#b8743a", 0.75)); top.position.y = 0.05; top.scale.set(1, 0.9, 1); g.add(top);
  for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), std("#3a1a0a")); const a = i * 1.3; c.position.set(Math.cos(a) * 0.025, 0.088 - (i % 2) * 0.01, Math.sin(a) * 0.025); g.add(c); }
  g.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); return g;
}
export function makeKeys() {
  const g = new THREE.Group(), m = std("#d8d8dc", 0.25, 0.9), gold = std("#e8b84a", 0.25, 0.9);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.004, 6, 20), m); g.add(ring);
  for (const [a, mm] of [[0.3, m], [-0.25, gold]] as const) { const k = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.07, 0.004), mm); b.position.y = -0.05; const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.005, 14), mm); h.rotation.x = Math.PI / 2; h.position.y = -0.015; k.add(b, h); k.position.y = -0.02; k.rotation.z = a; g.add(k); }
  return g;
}
export function makeNewspaper() {
  const tex = canvasTex(512, 360, (c) => {
    c.fillStyle = "#f3efe4"; c.fillRect(0, 0, 512, 360); c.fillStyle = "#1a1a1a"; c.font = "bold 46px Georgia"; c.textAlign = "center"; c.fillText("EL DIARIO DEL BARRIO", 256, 56);
    c.fillRect(20, 70, 472, 4); c.font = "bold 30px Georgia"; c.fillText("¡LA PANADERÍA BATE RÉCORD!", 256, 112);
    for (let i = 0; i < 9; i++) { c.fillStyle = "#9a958a"; c.fillRect(24, 136 + i * 22, 220, 8); c.fillRect(268, 136 + i * 22, 220, 8); }
    c.fillStyle = "#c9c2b0"; c.fillRect(268, 136, 220, 90);
  });
  const g = new THREE.Group();
  const page = (side: number) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide })); p.position.x = side * 0.21; p.castShadow = true; const pv = new THREE.Group(); pv.add(p); return pv; };
  const L = page(-1), R = page(1); g.add(L, R); (g as any).flip = R;
  return g;
}

// ------------------------------------------------------------------------------------------ mundos imaginarios
const gradDome = (r: number, top: string, mid: string, bot: string) => {
  const tex = canvasTex(8, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot); c.fillStyle = gr; c.fillRect(0, 0, 8, 256); });
  return new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }));
};
export type Dino = { root: THREE.Group; rider: THREE.Group; wheels: THREE.Mesh[]; legs: THREE.Group[]; cannon: THREE.Object3D; burgers: THREE.Group[] };
export function buildDinoWorld(parent: THREE.Object3D): Dino {
  const g = new THREE.Group(); g.position.copy(DINO); parent.add(g);
  g.add(gradDome(60, "#ff7ad9", "#ffb36b", "#ffe6a8"));
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ map: (() => { const t = canvasTex(256, 256, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? "#ffd1f0" : "#c9a6ff"; c.fillRect(i * 32, j * 32, 32, 32); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); return t; })(), roughness: 0.8 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  // nubes de algodón y piruletas gigantes
  for (let i = 0; i < 14; i++) { const a = i * 0.9, r = 14 + (i % 4) * 6; const cl = new THREE.Group(); for (let k = 0; k < 4; k++) sph(cl, std("#ffffff", 0.9, 0, "#fff0fb"), 1 + (k % 2) * 0.5, k * 1.1 - 1.6, Math.sin(k) * 0.3, 0); cl.position.set(Math.cos(a) * r, 6 + (i % 3) * 2.5, Math.sin(a) * r + 8); g.add(cl); }
  for (let i = 0; i < 6; i++) { const x = -10 + i * 4.2, z = 9 + (i % 2) * 3; cyl(g, std("#ffffff", 0.5), 0.08, 0.08, 3, x, 1.5, z, 8); const lp = cyl(g, std(["#ff4f9a", "#59d0ff", "#ffd23a"][i % 3], 0.3), 0.8, 0.8, 0.18, x, 3.2, z, 32); lp.rotation.x = Math.PI / 2; }
  // dinosaurio rosa
  const pink = std("#ff6fb5", 0.45), belly = std("#ffd0e6", 0.5), dark = std("#24121e", 0.2);
  const rider = new THREE.Group(); g.add(rider);
  const body = sph(rider, pink, 0.55, 0, 1.75, 0, [1, 1.15, 0.85]); void body;
  sph(rider, belly, 0.42, 0, 1.7, 0.22, [0.9, 1.05, 0.6]);
  const head = new THREE.Group(); head.position.set(0, 2.55, 0.25); rider.add(head);
  sph(head, pink, 0.42, 0, 0, 0, [1, 0.9, 1.25]); sph(head, pink, 0.3, 0, -0.08, 0.38, [1.1, 0.75, 1]);
  for (const sx of [-1, 1]) { sph(head, std("#ffffff", 0.2), 0.11, sx * 0.2, 0.15, 0.3); sph(head, dark, 0.055, sx * 0.21, 0.16, 0.39); }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 8, 20, Math.PI), dark); mouth.position.set(0, -0.15, 0.6); mouth.rotation.z = Math.PI; head.add(mouth);
  for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 8), std("#ffd23a", 0.4)); sp.position.set(0, 2.9 - i * 0.3, -0.35 - i * 0.12); sp.rotation.x = -0.5 - i * 0.12; sp.castShadow = true; rider.add(sp); }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.5, 16), pink); tail.position.set(0, 1.3, -0.95); tail.rotation.x = -1.9; tail.castShadow = true; rider.add(tail);
  for (const sx of [-1, 1]) { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.35, 4, 8), pink); a.position.set(sx * 0.35, 2.0, 0.5); a.rotation.x = -1.2; rider.add(a); }
  const legs: THREE.Group[] = [];
  for (const sx of [-1, 1]) { const lg = new THREE.Group(); lg.position.set(sx * 0.32, 1.3, 0); const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.35, 4, 8), pink); th.position.y = -0.25; lg.add(th); const ft = sph(lg, pink, 0.13, 0, -0.55, 0.1, [1, 0.7, 1.4]); void ft; rider.add(lg); legs.push(lg); }
  // bici
  const frameM = std("#30c0ff", 0.3, 0.3), tire = std("#222", 0.7);
  const wheels: THREE.Mesh[] = [];
  for (const z of [-0.85, 0.95]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 10, 32), tire); w.position.set(0, 0.56, z); w.rotation.y = Math.PI / 2; w.castShadow = true; rider.add(w); wheels.push(w); for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.95, 0.02), std("#ddd", 0.3, 0.8)); sp.rotation.x = (k * Math.PI) / 4; w.add(sp); sp.rotation.set(0, 0, (k * Math.PI) / 4); } }
  const tube = (a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, d.length(), 8), frameM); t.position.copy(a).addScaledVector(d, 0.5); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); t.castShadow = true; rider.add(t); };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  tube(V(0, 0.56, -0.85), V(0, 1.15, -0.1)); tube(V(0, 0.56, -0.85), V(0, 0.6, 0.1)); tube(V(0, 0.6, 0.1), V(0, 1.15, -0.1)); tube(V(0, 1.15, -0.1), V(0, 1.35, 0.75)); tube(V(0, 0.6, 0.1), V(0, 1.35, 0.75)); tube(V(0, 1.35, 0.75), V(0, 0.56, 0.95));
  tube(V(-0.35, 1.55, 0.7), V(0.35, 1.55, 0.7));
  // cañón de hamburguesas
  const cannon = new THREE.Group(); cannon.position.set(0, 1.75, 0.95); rider.add(cannon);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.7, 20), std("#ffd23a", 0.35, 0.4)); barrel.rotation.x = Math.PI / 2; barrel.position.z = 0.25; barrel.castShadow = true; cannon.add(barrel);
  const burgers: THREE.Group[] = [];
  for (let i = 0; i < 8; i++) { const b = new THREE.Group(); const layer = (r: number, h: number, y: number, c: string) => cyl(b, std(c, 0.6), r, r, h, 0, y, 0, 20);
    layer(0.2, 0.08, 0, "#e3a04a"); layer(0.21, 0.03, 0.055, "#5cc04a"); layer(0.2, 0.06, 0.1, "#6b3a1a"); layer(0.2, 0.02, 0.14, "#ffd23a"); sph(b, std("#e3a04a", 0.6), 0.2, 0, 0.16, 0, [1, 0.6, 1]);
    b.visible = false; g.add(b); burgers.push(b); }
  return { root: g, rider, wheels, legs, cannon, burgers };
}
export type Arena = { root: THREE.Group; beams: THREE.Mesh[]; crowd: THREE.InstancedMesh; belt: THREE.Group; confetti: THREE.InstancedMesh };
export function buildArena(parent: THREE.Object3D): Arena {
  const g = new THREE.Group(); g.position.copy(ARENA); parent.add(g);
  g.add(gradDome(60, "#05030f", "#1a0f3a", "#2a1240"));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 48), std("#1a1426", 0.8)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  // ring
  box(g, std("#1f4fd0", 0.7), 6, 1.0, 6, 0, 0.5, 0); const mat = box(g, std("#e8e8f2", 0.8), 5.6, 0.06, 5.6, 0, 1.03, 0); void mat;
  for (const [x, z] of [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8], [2.8, 2.8]]) { cyl(g, std("#d8d8e0", 0.3, 0.8), 0.08, 0.08, 1.6, x, 1.8, z, 12); box(g, std("#e33a3a", 0.5), 0.2, 0.4, 0.2, x, 2.4, z); }
  const ropeCols = ["#e33a3a", "#ffffff", "#2a6af0"];
  for (let k = 0; k < 3; k++) { const y = 1.45 + k * 0.38; for (const [ax, x, z, len] of [[0, 0, -2.8, 5.6], [0, 0, 2.8, 5.6], [1, -2.8, 0, 5.6], [1, 2.8, 0, 5.6]] as const) { const r = cyl(g, std(ropeCols[k], 0.4), 0.035, 0.035, len, x, y, z, 8); r.rotation.set(ax ? Math.PI / 2 : 0, 0, ax ? 0 : Math.PI / 2); } }
  // gradas con público
  const N = 900; const crowd = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.22, 0.4, 4, 8), new THREE.MeshStandardMaterial({ roughness: 0.7 }), N);
  const m4 = new THREE.Matrix4(), col = new THREE.Color(); const cols = ["#ff5a5a", "#5ab0ff", "#ffd23a", "#7cff7a", "#ff8ae0", "#ffffff", "#ffa24a"];
  for (let i = 0; i < N; i++) { const row = i % 12, a = (Math.floor(i / 12) / (N / 12)) * Math.PI * 2, r = 9 + row * 0.9; m4.makeTranslation(Math.cos(a) * r, 0.5 + row * 0.55, Math.sin(a) * r); crowd.setMatrixAt(i, m4); crowd.setColorAt(i, col.set(cols[i % cols.length])); }
  g.add(crowd);
  for (let row = 0; row < 12; row++) { const st = new THREE.Mesh(new THREE.TorusGeometry(9 + row * 0.9, 0.3, 4, 64), std("#2a2040", 0.8)); st.rotation.x = Math.PI / 2; st.position.y = row * 0.55; g.add(st); }
  // focos
  const beams: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.2, 14, 24, 1, true), new THREE.MeshBasicMaterial({ color: ["#fff2b0", "#b0d8ff", "#ffb0e8"][i % 3], transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); g.add(c); beams.push(c); }
  const spot = new THREE.SpotLight("#fff2d8", 60, 30, 0.5, 0.5, 1.2); spot.position.set(0, 12, 2); spot.target.position.set(0, 1, 0); spot.castShadow = true; g.add(spot, spot.target);
  const amb = new THREE.PointLight("#8a6aff", 20, 30, 1.2); amb.position.set(0, 6, -6); g.add(amb);
  // cinturón de campeón
  const belt = new THREE.Group(); const strap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.02), std("#1a1a1a", 0.4)); belt.add(strap);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 32), std("#ffcf3a", 0.15, 1)); plate.rotation.x = Math.PI / 2; plate.position.z = 0.02; belt.add(plate);
  const gem = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), std("#e3263a", 0.1, 0.2, "#ff2a4a")); gem.position.z = 0.04; belt.add(gem);
  g.add(belt);
  // confeti
  const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.06, 0.1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), 400);
  for (let i = 0; i < 400; i++) conf.setColorAt(i, col.set(cols[i % cols.length]));
  g.add(conf);
  return { root: g, beams, crowd, belt, confetti: conf };
}
