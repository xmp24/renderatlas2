// Effect sprites: painted once to a canvas, then posed per frame (position, size, rotation, opacity).
import * as THREE from "three";
import { INK } from "./char";

type Painter = (g: CanvasRenderingContext2D, w: number, h: number) => void;
const ink = (g: CanvasRenderingContext2D, w: number) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; };
const P: Record<string, [number, number, Painter]> = {
  letter: [256, 180, (g) => { g.fillStyle = "#f4ecd6"; g.fillRect(14, 14, 228, 152); ink(g, 9); g.strokeRect(14, 14, 228, 152); g.beginPath(); g.moveTo(14, 14); g.lineTo(128, 100); g.lineTo(242, 14); g.stroke(); g.fillStyle = "#b8322a"; g.beginPath(); g.arc(128, 100, 20, 0, 7); g.fill(); ink(g, 5); g.stroke(); }],
  bill: [300, 150, (g) => { g.fillStyle = "#9cc890"; g.fillRect(12, 12, 276, 126); ink(g, 8); g.strokeRect(12, 12, 276, 126); g.strokeStyle = "#3d7a3a"; g.lineWidth = 4; g.strokeRect(30, 28, 240, 94); g.fillStyle = "#3d7a3a"; g.beginPath(); g.arc(150, 75, 30, 0, 7); g.fill(); g.font = "bold 40px Georgia"; g.textAlign = "center"; g.fillText("1000", 150, 60 - 30); g.fillStyle = "#f4ecd6"; g.font = "bold 34px Georgia"; g.fillText("₣", 150, 87); }],
  puff: [256, 256, (g) => { const gr = g.createRadialGradient(128, 118, 20, 128, 128, 120); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.6, "rgba(240,236,232,0.95)"); gr.addColorStop(1, "rgba(220,214,210,0)"); g.fillStyle = gr; for (const [x, y, r] of [[128, 140, 90], [80, 120, 60], [176, 116, 64], [128, 80, 62]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }],
  dust: [256, 256, (g) => { g.fillStyle = "#d8c8a8"; for (const [x, y, r] of [[128, 150, 80], [70, 140, 50], [190, 140, 56], [128, 96, 54]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } ink(g, 8); for (const [x, y, r] of [[128, 150, 80], [70, 140, 50], [190, 140, 56], [128, 96, 54]]) { g.beginPath(); g.arc(x, y, r, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); } }],
  speed: [512, 128, (g) => { ink(g, 7); for (let i = 0; i < 6; i++) { const y = 14 + i * 20, x0 = 20 + (i % 3) * 60; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + 240 + (i % 2) * 120, y); g.stroke(); } }],
  spark: [128, 128, (g) => { g.fillStyle = "#fff6c8"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 18 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); }],
  q: [160, 220, (g) => { g.font = "bold 200px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; ink(g, 18); g.strokeText("?", 80, 118); g.fillStyle = "#ffd23a"; g.fillText("?", 80, 118); }],
  ex: [160, 220, (g) => { g.font = "bold 200px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; ink(g, 18); g.strokeText("!", 80, 118); g.fillStyle = "#ff5a3a"; g.fillText("!", 80, 118); }],
  bulb: [200, 260, (g) => { g.fillStyle = "#fff07a"; g.beginPath(); g.arc(100, 100, 74, 0, 7); g.fill(); ink(g, 10); g.stroke(); g.fillStyle = "#c8c0b0"; g.fillRect(70, 170, 60, 50); g.strokeRect(70, 170, 60, 50); ink(g, 6); for (const a of [-2.4, -1.57, -0.7]) { g.beginPath(); g.moveTo(100 + Math.cos(a) * 92, 100 + Math.sin(a) * 92); g.lineTo(100 + Math.cos(a) * 118, 100 + Math.sin(a) * 118); g.stroke(); } }],
  note: [140, 180, (g) => { ink(g, 10); g.fillStyle = INK; g.beginPath(); g.ellipse(50, 140, 28, 20, -0.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(76, 134); g.lineTo(76, 20); g.lineTo(120, 40); g.stroke(); }],
  stamp: [512, 220, (g) => { g.save(); g.translate(256, 110); g.rotate(-0.12); g.strokeStyle = "#c8281e"; g.lineWidth = 16; g.strokeRect(-230, -80, 460, 160); g.fillStyle = "#c8281e"; g.font = "bold 120px Georgia"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("VENDU!", 0, 8); g.restore(); }],
  tons: [600, 240, (g) => { g.font = "bold 150px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; ink(g, 26); g.strokeText("7000 T", 300, 120); g.fillStyle = "#ffd23a"; g.fillText("7000 T", 300, 120); }],
  heart: [200, 180, (g) => { g.fillStyle = "#ff4a6a"; g.beginPath(); g.moveTo(100, 160); g.bezierCurveTo(-20, 80, 30, -10, 100, 50); g.bezierCurveTo(170, -10, 220, 80, 100, 160); g.fill(); ink(g, 9); g.stroke(); }],
  sweat: [80, 110, (g) => { g.fillStyle = "#9fd6ff"; g.beginPath(); g.moveTo(40, 10); g.bezierCurveTo(70, 50, 66, 96, 40, 96); g.bezierCurveTo(14, 96, 10, 50, 40, 10); g.fill(); ink(g, 6); g.stroke(); }],
  coin: [128, 128, (g) => { g.fillStyle = "#e8c050"; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); ink(g, 8); g.stroke(); g.strokeStyle = "#b08a2a"; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 38, 0, 7); g.stroke(); }],
  steam: [256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 124); gr.addColorStop(0, "rgba(250,250,250,0.95)"); gr.addColorStop(0.7, "rgba(235,235,240,0.6)"); gr.addColorStop(1, "rgba(220,220,230,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }],
  rays: [512, 512, (g) => { g.translate(256, 256); for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.fillStyle = i % 2 ? "rgba(255,240,180,0.0)" : "rgba(255,236,170,0.5)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, -256); g.lineTo(40, -256); g.fill(); } }],
  glow: [256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, "rgba(200,150,255,0.9)"); gr.addColorStop(0.5, "rgba(150,90,255,0.35)"); gr.addColorStop(1, "rgba(120,60,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }],
  ring: [256, 256, (g) => { g.strokeStyle = "rgba(190,140,255,0.9)"; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.stroke(); g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); }],
  mote: [64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 30); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(210,170,255,0.9)"); gr.addColorStop(1, "rgba(150,90,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }],
};

export class FxPool {
  root = new THREE.Group(); private tex = new Map<string, THREE.Texture>(); private meshes: THREE.Mesh[] = []; private used = 0;
  constructor(parent: THREE.Object3D) { parent.add(this.root); }
  private t(k: string) {
    if (!this.tex.has(k)) { const [w, h, p] = P[k]; const c = document.createElement("canvas"); c.width = w; c.height = h; p(c.getContext("2d")!, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.tex.set(k, t); }
    return this.tex.get(k)!;
  }
  begin() { this.used = 0; }
  /** one sprite: size = height in metres; facing camera unless `flatY` (lying) ; additive for glows */
  put(k: string, pos: [number, number, number], size: number, cam: THREE.Camera, o: { rot?: number; alpha?: number; add?: boolean; flat?: boolean; tint?: string; depth?: boolean; yaw?: number } = {}) {
    let m = this.meshes[this.used];
    if (!m) { m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 5; this.root.add(m); this.meshes.push(m); }
    this.used++;
    const mat = m.material as THREE.MeshBasicMaterial, tex = this.t(k), [w, h] = P[k];
    mat.map = tex; mat.opacity = o.alpha ?? 1; mat.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; mat.color.set(o.tint ?? "#ffffff"); mat.depthTest = o.depth ?? true; mat.needsUpdate = mat.userData.k !== k + (o.add ? "a" : ""); mat.userData.k = k + (o.add ? "a" : "");
    m.visible = true; m.position.set(...pos); m.scale.set((size * w) / h, size, 1);
    if (o.flat) { m.rotation.set(-Math.PI / 2, 0, o.rot ?? 0); }
    else if (o.yaw !== undefined) { m.rotation.set(0, o.yaw, o.rot ?? 0); }
    else { m.quaternion.copy(cam.quaternion); m.rotateZ(o.rot ?? 0); }
  }
  end() { for (let i = this.used; i < this.meshes.length; i++) this.meshes[i].visible = false; }
}
