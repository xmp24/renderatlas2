// Procedural PBR textures painted on canvases: albedo + roughness + a normal map derived from a height canvas.
// Everything is deterministic (seeded) so stills and the final render match.
import * as THREE from "three";

export const rng = (seed: number) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
export const cv = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

export const colTex = (c: HTMLCanvasElement, repeat?: [number, number], srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  return t;
};

/** height canvas (grey) -> tangent-space normal map canvas */
export const normalFrom = (h: HTMLCanvasElement, strength = 2) => {
  const w = h.width, H = h.height, src = h.getContext("2d")!.getImageData(0, 0, w, H).data;
  const out = cv(w, H), g = out.getContext("2d")!, img = g.createImageData(w, H), d = img.data;
  const at = (x: number, y: number) => src[(((y + H) % H) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d[i] = (-dx / l * 0.5 + 0.5) * 255; d[i + 1] = (dy / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return out;
};

export type PBR = { map: THREE.Texture; normalMap?: THREE.Texture; roughnessMap?: THREE.Texture };
export const pbr = (alb: HTMLCanvasElement, height?: HTMLCanvasElement, rough?: HTMLCanvasElement, repeat?: [number, number], nStr = 2): PBR => ({
  map: colTex(alb, repeat),
  normalMap: height ? colTex(normalFrom(height, nStr), repeat, false) : undefined,
  roughnessMap: rough ? colTex(rough, repeat, false) : undefined,
});

/** speckle/noise over a canvas region */
export const noise = (g: CanvasRenderingContext2D, w: number, h: number, n: number, r: () => number, cols: string[], size = [1, 3], alpha = 0.2) => {
  for (let i = 0; i < n; i++) { g.globalAlpha = alpha * (0.4 + r() * 0.6); g.fillStyle = cols[(r() * cols.length) | 0]; const s = size[0] + r() * (size[1] - size[0]); g.fillRect(r() * w, r() * h, s, s); }
  g.globalAlpha = 1;
};
/** soft large-scale blotches (dirt, weathering) */
export const blotch = (g: CanvasRenderingContext2D, w: number, h: number, n: number, r: () => number, col: string, rad = [20, 80], alpha = 0.08) => {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rr = rad[0] + r() * (rad[1] - rad[0]);
    const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = alpha * (0.5 + r()); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  g.globalAlpha = 1;
};

// ------------------------------------------------------------------------------------------------ library
const cache = new Map<string, any>();
const memo = <T>(k: string, f: () => T): T => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

/** cobblestones (pavés) */
export const cobbles = () => memo("cobbles", () => {
  const W = 512, a = cv(W, W), h = cv(W, W), ro = cv(W, W), r = rng(7);
  const ga = a.getContext("2d")!, gh = h.getContext("2d")!, gr = ro.getContext("2d")!;
  ga.fillStyle = "#4a443e"; ga.fillRect(0, 0, W, W); gh.fillStyle = "#000"; gh.fillRect(0, 0, W, W); gr.fillStyle = "#d8d8d8"; gr.fillRect(0, 0, W, W);
  const rows = 16, cw = W / 12, rh = W / rows;
  for (let j = 0; j < rows; j++) for (let i = -1; i < 13; i++) {
    const x = i * cw + (j % 2) * cw * 0.5 + (r() - 0.5) * 4, y = j * rh + (r() - 0.5) * 3, w = cw - 5, hh = rh - 5;
    const v = 0.85 + r() * 0.3, c = [118 * v, 112 * v, 104 * v + r() * 8];
    ga.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; ga.beginPath(); ga.roundRect(x + 2, y + 2, w, hh, 7); ga.fill();
    const gg = gh.createRadialGradient(x + w / 2, y + hh / 2, 2, x + w / 2, y + hh / 2, w * 0.6); gg.addColorStop(0, "#fff"); gg.addColorStop(1, "#555");
    gh.fillStyle = gg; gh.beginPath(); gh.roundRect(x + 2, y + 2, w, hh, 7); gh.fill();
    gr.fillStyle = `rgb(${150 + r() * 60},${150 + r() * 60},${150 + r() * 60})`; gr.beginPath(); gr.roundRect(x + 4, y + 4, w - 4, hh - 4, 6); gr.fill();
  }
  noise(ga, W, W, 6000, r, ["#2a2622", "#9a9288", "#6a625a"], [1, 2], 0.25);
  blotch(ga, W, W, 30, r, "#1a1612", [20, 60], 0.12);
  return { a, h, ro };
});

/** smooth limestone sidewalk slabs */
export const slabs = () => memo("slabs", () => {
  const W = 512, a = cv(W, W), h = cv(W, W), r = rng(11);
  const ga = a.getContext("2d")!, gh = h.getContext("2d")!;
  ga.fillStyle = "#b9b0a2"; ga.fillRect(0, 0, W, W); gh.fillStyle = "#fff"; gh.fillRect(0, 0, W, W);
  const n = 4, s = W / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = 0.92 + r() * 0.12; ga.fillStyle = `rgb(${185 * v | 0},${176 * v | 0},${162 * v | 0})`; ga.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); }
  gh.strokeStyle = "#000"; gh.lineWidth = 4; for (let i = 0; i <= n; i++) { gh.beginPath(); gh.moveTo(i * s, 0); gh.lineTo(i * s, W); gh.moveTo(0, i * s); gh.lineTo(W, i * s); gh.stroke(); }
  ga.strokeStyle = "#7e776c"; ga.lineWidth = 3; for (let i = 0; i <= n; i++) { ga.beginPath(); ga.moveTo(i * s, 0); ga.lineTo(i * s, W); ga.moveTo(0, i * s); ga.lineTo(W, i * s); ga.stroke(); }
  noise(ga, W, W, 9000, r, ["#8a8276", "#d8d0c2", "#a29a8c"], [1, 2], 0.25);
  blotch(ga, W, W, 25, r, "#5a5248", [20, 90], 0.08);
  return { a, h };
});

/** grass with mown stripes */
export const grass = () => memo("grass", () => {
  const W = 512, a = cv(W, W), r = rng(5), g = a.getContext("2d")!;
  g.fillStyle = "#5f8a3a"; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "rgba(255,255,200,0.06)" : "rgba(0,30,0,0.06)"; g.fillRect(0, i * W / 8, W, W / 8); }
  noise(g, W, W, 30000, r, ["#3f6a28", "#7aa24a", "#8db85a", "#4e7a30"], [1, 3], 0.5);
  blotch(g, W, W, 30, r, "#2f4a18", [20, 70], 0.12);
  return { a };
});

/** gravel paths (Champ de Mars sand) */
export const gravel = () => memo("gravel", () => {
  const W = 512, a = cv(W, W), h = cv(W, W), r = rng(9), g = a.getContext("2d")!, gh = h.getContext("2d")!;
  g.fillStyle = "#c9b48e"; g.fillRect(0, 0, W, W); gh.fillStyle = "#808080"; gh.fillRect(0, 0, W, W);
  noise(g, W, W, 40000, r, ["#a8946e", "#e0cfa8", "#8a7a5a", "#d6c39a"], [1, 3], 0.6);
  noise(gh, W, W, 30000, r, ["#000", "#fff"], [1, 3], 0.5);
  blotch(g, W, W, 20, r, "#6a5a3a", [30, 90], 0.08);
  return { a, h };
});

/** zinc roof with standing seams */
export const zinc = () => memo("zinc", () => {
  const W = 256, a = cv(W, W), h = cv(W, W), ro = cv(W, W), r = rng(3);
  const g = a.getContext("2d")!, gh = h.getContext("2d")!, gr = ro.getContext("2d")!;
  g.fillStyle = "#6d7a86"; g.fillRect(0, 0, W, W); gh.fillStyle = "#404040"; gh.fillRect(0, 0, W, W); gr.fillStyle = "#909090"; gr.fillRect(0, 0, W, W);
  for (let i = 0; i < 8; i++) { const x = i * W / 8; g.fillStyle = `rgba(${90 + r() * 30},${100 + r() * 30},${112 + r() * 30},1)`; g.fillRect(x + 3, 0, W / 8 - 3, W); gh.fillStyle = "#fff"; gh.fillRect(x, 0, 3, W); g.fillStyle = "#4a5560"; g.fillRect(x, 0, 2, W); }
  blotch(g, W, W, 18, r, "#2a3038", [10, 50], 0.18); blotch(g, W, W, 10, r, "#b0b8c0", [10, 40], 0.1);
  noise(gr, W, W, 3000, r, ["#606060", "#c0c0c0"], [1, 4], 0.4);
  return { a, h, ro };
});

/** terracotta chimney pots / brick */
export const brick = () => memo("brick", () => {
  const W = 256, a = cv(W, W), h = cv(W, W), r = rng(13), g = a.getContext("2d")!, gh = h.getContext("2d")!;
  g.fillStyle = "#cfc2aa"; g.fillRect(0, 0, W, W); gh.fillStyle = "#000"; gh.fillRect(0, 0, W, W);
  const rows = 16, bw = W / 6, rh = W / rows;
  for (let j = 0; j < rows; j++) for (let i = -1; i < 7; i++) { const x = i * bw + (j % 2) * bw / 2, v = 0.8 + r() * 0.35; g.fillStyle = `rgb(${168 * v | 0},${86 * v | 0},${58 * v | 0})`; g.fillRect(x + 2, j * rh + 2, bw - 4, rh - 4); gh.fillStyle = "#fff"; gh.fillRect(x + 2, j * rh + 2, bw - 4, rh - 4); }
  noise(g, W, W, 4000, r, ["#5a2a1a", "#d89a7a"], [1, 2], 0.3);
  return { a, h };
});

/** dark wood planks (interiors: parquet / floorboards) */
export const planks = (tone = "#7a4e2e", seed = 21) => memo("planks" + tone, () => {
  const W = 512, a = cv(W, W), h = cv(W, W), r = rng(seed), g = a.getContext("2d")!, gh = h.getContext("2d")!;
  g.fillStyle = tone; g.fillRect(0, 0, W, W); gh.fillStyle = "#fff"; gh.fillRect(0, 0, W, W);
  const n = 8, pw = W / n;
  for (let i = 0; i < n; i++) {
    const off = r() * W, v = 0.82 + r() * 0.3;
    const base = new THREE.Color(tone).multiplyScalar(v);
    g.fillStyle = `#${base.getHexString()}`; g.fillRect(i * pw, 0, pw, W);
    g.strokeStyle = "rgba(30,15,5,0.25)"; g.lineWidth = 1.5;
    for (let k = 0; k < 7; k++) { g.beginPath(); const x0 = i * pw + 4 + r() * (pw - 8); g.moveTo(x0, 0); for (let y = 0; y <= W; y += 16) g.lineTo(x0 + Math.sin(y * 0.02 + k) * 3, y); g.stroke(); }
    gh.fillStyle = "#000"; gh.fillRect(i * pw, 0, 3, W); gh.fillRect(i * pw, off, pw, 3);
    g.fillStyle = "rgba(20,10,5,0.6)"; g.fillRect(i * pw, 0, 2, W); g.fillRect(i * pw, off, pw, 2);
  }
  return { a, h };
});

/** wallpaper with damask-ish stripes + wainscot (interiors) */
export const wallpaper = (c1: string, c2: string, seed = 31) => memo("wp" + c1 + c2, () => {
  const W = 256, a = cv(W, W), r = rng(seed), g = a.getContext("2d")!;
  g.fillStyle = c1; g.fillRect(0, 0, W, W);
  g.fillStyle = c2; for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 26, 0, 12, W);
  g.globalAlpha = 0.5; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.save(); g.translate(i * 64 + 0, j * 64 + 32); g.beginPath(); g.ellipse(0, 0, 9, 16, 0, 0, 7); g.fillStyle = c2; g.fill(); g.restore(); }
  g.globalAlpha = 1;
  noise(g, W, W, 3000, r, ["#000", "#fff"], [1, 2], 0.05);
  return { a };
});

/** rough stone blocks (prison, quays) */
export const stone = (tone = "#8f877a", seed = 41) => memo("stone" + tone, () => {
  const W = 512, a = cv(W, W), h = cv(W, W), r = rng(seed), g = a.getContext("2d")!, gh = h.getContext("2d")!;
  g.fillStyle = "#5a554e"; g.fillRect(0, 0, W, W); gh.fillStyle = "#000"; gh.fillRect(0, 0, W, W);
  const rows = 6, rh = W / rows;
  for (let j = 0; j < rows; j++) { let x = -r() * 80; while (x < W) { const w = 70 + r() * 70, v = 0.8 + r() * 0.35, c = new THREE.Color(tone).multiplyScalar(v); g.fillStyle = `#${c.getHexString()}`; g.fillRect(x + 3, j * rh + 3, w - 6, rh - 6); const gg = gh.createLinearGradient(0, j * rh, 0, j * rh + rh); gg.addColorStop(0, "#999"); gg.addColorStop(0.15, "#fff"); gg.addColorStop(0.85, "#ddd"); gg.addColorStop(1, "#666"); gh.fillStyle = gg; gh.fillRect(x + 3, j * rh + 3, w - 6, rh - 6); x += w; } }
  noise(g, W, W, 12000, r, ["#3a3530", "#b0a898", "#6a6258"], [1, 3], 0.3);
  blotch(g, W, W, 30, r, "#2a2620", [20, 80], 0.15);
  return { a, h };
});

/** water normal (tileable ripples), used scrolled */
export const ripples = () => memo("ripples", () => {
  const W = 512, h = cv(W, W), r = rng(17), g = h.getContext("2d")!;
  g.fillStyle = "#808080"; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 260; i++) {
    const x = r() * W, y = r() * W, rx = 20 + r() * 60, ry = 4 + r() * 8;
    for (const ox of [-W, 0, W]) for (const oy of [-W, 0, W]) { const gg = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rx); gg.addColorStop(0, r() > 0.5 ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)"); gg.addColorStop(1, "rgba(128,128,128,0)"); g.save(); g.translate(x + ox, y + oy); g.scale(1, ry / rx); g.translate(-(x + ox), -(y + oy)); g.fillStyle = gg; g.fillRect(x + ox - rx, y + oy - rx, rx * 2, rx * 2); g.restore(); }
  }
  return { h };
});

/** soft painted cloud sprite */
export const cloudSprite = (seed: number) => memo("cloud" + seed, () => {
  const W = 512, H = 256, c = cv(W, H), r = rng(seed), g = c.getContext("2d")!;
  for (let i = 0; i < 26; i++) {
    const x = 90 + r() * 330, y = 150 - Math.sin(((x - 90) / 330) * Math.PI) * 70 * r(), rr = 40 + r() * 60;
    const gg = g.createRadialGradient(x, y - rr * 0.3, rr * 0.1, x, y, rr); gg.addColorStop(0, "rgba(255,255,255,0.95)"); gg.addColorStop(0.6, "rgba(250,246,240,0.8)"); gg.addColorStop(1, "rgba(240,236,232,0)");
    g.fillStyle = gg; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
  }
  // shaded bottom
  g.globalCompositeOperation = "source-atop"; const sh = g.createLinearGradient(0, 80, 0, 230); sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(120,110,140,0.45)"); g.fillStyle = sh; g.fillRect(0, 0, W, H);
  return c;
});
