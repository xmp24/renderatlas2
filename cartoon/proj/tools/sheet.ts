import { drawChar, LOOKS, FACES, POSES, CW, CH, Draw } from "../pisa/src/videos/tower/char";
const base = (o: Partial<Draw>): Draw => ({ t: 0.3, seed: 1, face: FACES.neutral, talk: 0, blink: 0, lookX: 0, lookY: 0, turn: 0, headTilt: 0, lean: 0, squash: 1, bob: 0, armA: POSES.idle, armB: POSES.idle, armK: 0, armJitter: 0, walk: 0, phase: 0, run: 0, tuck: 0, sit: 0, ...o });
const items: [string, Partial<Draw>][] = (window as any).ITEMS;
const sc = 0.32, cols = 6;
const cv = document.createElement("canvas"); cv.width = cols * CW * sc; cv.height = Math.ceil(items.length / cols) * CH * sc; document.body.appendChild(cv);
const g = cv.getContext("2d")!; g.fillStyle = "#8aa0b8"; g.fillRect(0, 0, cv.width, cv.height);
items.forEach(([look, o], i) => {
  g.save(); g.translate((i % cols) * CW * sc, Math.floor(i / cols) * CH * sc); g.scale(sc, sc);
  const oo: any = { ...o }; if (typeof oo.face === "string") oo.face = FACES[oo.face]; if (typeof oo.armA === "string") oo.armA = POSES[oo.armA]; if (typeof oo.armB === "string") oo.armB = POSES[oo.armB];
  drawChar(g, LOOKS[look], base(oo)); g.restore();
});
(window as any).DONE = true;
