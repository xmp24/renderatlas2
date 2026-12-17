// Banderas sin deformar: caché con la proporción real del SVG y dibujo tipo "cover" (rellena y recorta)
import {IMG, CODE, flagBmp} from './HexWorld';
import EXJ from './hw/extra_pieces.json';
const CACHE = new Map<string, HTMLCanvasElement>();
export const flagTrue = (code: string): HTMLCanvasElement | null => {
  let c = CACHE.get(code); if (c) return c;
  const im = IMG['f-' + code]; if (!im) return null;
  const iw = im.naturalWidth || 640, ih = im.naturalHeight || 480; const r = ih / iw;
  c = document.createElement('canvas'); c.width = 900; c.height = Math.max(200, Math.round(900 * r));
  c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height);
  CACHE.set(code, c); return c;
};
export const flagK = (k: number) => flagTrue(CODE[k]) || (flagBmp(k) as any);
// dibuja la bandera cubriendo la caja (x,y,w,h) sin deformarla; mínimo un poco más grande para que el centro de la bandera quede centrado
export const drawCover = (ctx: CanvasRenderingContext2D, img: any, x: number, y: number, w: number, h: number) => {
  if (!img) return;
  const iw = img.width, ih = img.height; const sc = Math.max(w / iw, h / ih);
  const dw = iw * sc, dh = ih * sc;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
};
export type XP = {code: string; owner: string | null; d: string; bbox: number[]; c: number[]; area: number; path: Path2D | null};
export const EXTRA: XP[] = (EXJ as any[]).map((p) => ({...p, path: typeof Path2D !== 'undefined' ? new Path2D(p.d) : null}));
