// How Long to Walk Across Every Country? — map walker video (Atlas of War). Data: src/walk/map.json + src/walk/tl.json (ep/walk/build.py)
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import MAPJ from './walk/map.json';
import TLJ from './walk/tl.json';

const M: any = MAPJ; const T: any = TLJ;
const W = 1920, H = 1080, FPS = 60;
export const walkFrames = () => Math.round(T.dur * FPS);
const CIRC: number = T.circ;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const eIO = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eOut = (u: number) => 1 - Math.pow(1 - u, 3);
const back = (u: number) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const popT = (t: number, t0: number, d = 0.35) => clamp((t - t0) / d);
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

// ---------------- assets ----------------
const hold = delayRender('walk-assets');
const FLAG: Record<string, HTMLImageElement> = {};
const loadImg = (src: string) => new Promise<HTMLImageElement>((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(im); im.src = src; });
const ISOS = new Set<string>(['VA', 'RU', 'GB', 'DE', 'JP', 'IN', 'AU', 'US', 'CA']);
for (const s of T.scenes) ISOS.add(s.iso);
for (const c of M.countries) ISOS.add(c.c); // every country: neighbours are drawn with their flag
const SCS: any[] = [...T.scenes, ...(T.fin || [])];
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load().then((f) => document.fonts.add(f)),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load().then((f) => document.fonts.add(f)),
  ...[...ISOS].map((c) => loadImg(staticFile(`wflags/${c.toLowerCase()}.svg`)).then((im) => { FLAG[c] = im; })),
]).then(() => continueRender(hold)).catch(() => continueRender(hold));

// ---------------- geometry ----------------
type CT = {c: string; n: string; bb: number[]; f: number[]; A: Path2D; B: Path2D; col: string};
const PAL = ['#e8d9a8', '#cfe2b0', '#f0c9a2', '#d8c6e6', '#bfe0d6', '#f3e2a4', '#e7bdb8', '#c9d8ee', '#dfe9b8', '#f1d3b3'];
const mkPath = (rings: number[][], q: number) => { const p = new Path2D(); for (const r of rings) { p.moveTo(r[0] / q, r[1] / q); for (let i = 2; i < r.length; i += 2) p.lineTo(r[i] / q, r[i + 1] / q); p.closePath(); } return p; };
const CTS: CT[] = M.countries.map((c: any) => ({c: c.c, n: c.n, bb: c.bb, f: c.f, A: mkPath(c.A, 1), B: mkPath(c.B, 10), col: PAL[Math.floor(hash(c.c) * PAL.length)]}));
const CMAP: Record<string, CT> = {}; for (const c of CTS) CMAP[c.c] = c;
// micro patches: rings in metres relative to the patch origin (keeps float precision at street zoom)
const PATCH: Record<string, {bb: number[]; items: {c: string; p: Path2D}[]}> = {};
for (const k of Object.keys(M.patch)) {
  const pa = M.patch[k]; const ox = pa.bb[0] * 1000, oy = pa.bb[1] * 1000;
  PATCH[k] = {bb: pa.bb, items: pa.items.map((it: any) => { const p = new Path2D(); for (const r of it[1]) { p.moveTo(r[0] - ox, r[1] - oy); for (let i = 2; i < r.length; i += 2) p.lineTo(r[i] - ox, r[i + 1] - oy); p.closePath(); } return {c: it[0], p}; })};
}

// ---------------- timeline helpers ----------------
const CAM: any[] = T.cam;
const camAt = (t: number) => {
  if (t <= CAM[0][0]) return [CAM[0][1], CAM[0][2], CAM[0][3]];
  for (let i = 0; i < CAM.length - 1; i++) {
    const a = CAM[i], b = CAM[i + 1];
    if (t >= a[0] && t < b[0]) {
      let u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
      u = b[4] === 'lin' ? u : b[4] === 'out' ? eOut(u) : eIO(u);
      const lw = lerp(Math.log(a[3]), Math.log(b[3]), u); const wz = Math.exp(lw);
      const da = 1 / a[3], db = 1 / b[3]; const pu = Math.abs(db - da) < 1e-12 || Math.abs(Math.log(b[3] / a[3])) < 0.05 ? u : (1 / wz - da) / (db - da);
      return [lerp(a[1], b[1], pu), lerp(a[2], b[2], pu), wz];
    }
  }
  const l = CAM[CAM.length - 1]; return [l[1], l[2], l[3]];
};
const RT: any = T.routes;
// walking objects: scenes + hook sprints
type WO = {key: string; iso: string; r: string; km: number; unit: string; res: string; sub: string; t0: number; t1: number; kf: number[][]; tres: number; hook?: boolean; scene?: any; days?: number};
const WOS: WO[] = [];
for (const o of T.ov) if (o.k === 'hookwalk') WOS.push({key: 'hook' + o.r, iso: o.c, r: o.r, km: o.km, unit: o.unit, res: o.res, sub: '', t0: o.t0, t1: o.t1, kf: [[o.w[0], 0], [o.w[1], 1]], tres: o.w[1], hook: true});
for (const s of T.scenes) WOS.push({key: s.key, iso: s.iso, r: s.r, km: s.km, unit: s.unit, res: s.res, sub: s.sub, t0: s.arr ?? s.t0, t1: s.case ? s.case.t0 + 0.6 : s.t1, kf: s.kf, tres: s.tres, scene: s, days: s.days});
for (const x of (T.cross || [])) WOS.push({key: x.key, iso: '', r: x.r, km: x.km, unit: 'd', res: x.res, sub: x.sub, t0: x.t0, t1: x.t1, kf: x.kf, tres: x.tres, days: x.days});
const kfAt = (kf: number[][], t: number, smooth = false) => {
  if (t <= kf[0][0]) return kf[0][1];
  for (let i = 0; i < kf.length - 1; i++) {
    if (t < kf[i + 1][0]) { let u = (t - kf[i][0]) / (kf[i + 1][0] - kf[i][0]); if (smooth) u = eIO(u); return lerp(kf[i][1], kf[i + 1][1], u); }
  }
  return kf[kf.length - 1][1];
};
const kfInv = (kf: number[][], p: number) => { for (let i = 0; i < kf.length - 1; i++) { if (p <= kf[i + 1][1] + 1e-9) { const d = kf[i + 1][1] - kf[i][1]; return d <= 0 ? kf[i][0] : lerp(kf[i][0], kf[i + 1][0], (p - kf[i][1]) / d); } } return kf[kf.length - 1][0]; };
const routePos = (r: any, p: number) => { // p in cf space -> [x, y, leg, ckFraction]
  const cf: number[] = r.cf; p = clamp(p);
  let i = 0; while (i < cf.length - 2 && p > cf[i + 1]) i++;
  const u = cf[i + 1] > cf[i] ? (p - cf[i]) / (cf[i + 1] - cf[i]) : 1;
  const a = r.P[i], b = r.P[i + 1];
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), i, lerp(r.ck[i], r.ck[i + 1], u)];
};
const sceneAt = (t: number) => { let s: any = null; for (const x of T.scenes) if (t >= x.t0) s = x; return s; };
const ovAt = (t: number, k: string) => T.ov.find((o: any) => o.k === k && t >= o.t0 && t < o.t1);

// ---------------- walker sprite ----------------
const drawWalker = (x: CanvasRenderingContext2D, px: number, py: number, ph: number, dir: number, shirt: string, moving: boolean, boat: boolean, sc = 1) => {
  x.save(); x.translate(px, py); x.scale(dir * sc, sc);
  x.fillStyle = 'rgba(0,0,0,0.28)'; x.beginPath(); x.ellipse(0, 2, 20, 6, 0, 0, Math.PI * 2); x.fill();
  if (boat) {
    x.fillStyle = '#ffffff'; x.strokeStyle = '#0d2338'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(-30, -8); x.lineTo(30, -8); x.lineTo(20, 6); x.lineTo(-22, 6); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#e63946'; x.fillRect(-6, -26, 14, 18); x.strokeRect(-6, -26, 14, 18);
    x.restore(); return;
  }
  const sw = moving ? Math.sin(ph) : 0, sw2 = moving ? Math.sin(ph + Math.PI) : 0, bob = moving ? Math.abs(Math.cos(ph)) * 2.5 : 0;
  x.translate(0, -bob); x.lineCap = 'round'; x.lineJoin = 'round';
  const leg = (s: number, c: string) => { x.strokeStyle = '#0d2338'; x.lineWidth = 9; x.beginPath(); x.moveTo(0, -22); x.lineTo(s * 9, -10); x.lineTo(s * 13, 0); x.stroke(); x.strokeStyle = c; x.lineWidth = 5.5; x.stroke(); };
  leg(sw2, '#3b4a6b');
  // backpack
  x.fillStyle = '#9c5b2e'; x.strokeStyle = '#0d2338'; x.lineWidth = 3; x.beginPath(); x.roundRect(-15, -47, 11, 22, 4); x.fill(); x.stroke();
  leg(sw, '#4a5b80');
  // body
  x.fillStyle = shirt; x.beginPath(); x.roundRect(-8, -50, 17, 30, 7); x.fill(); x.stroke();
  // arm
  x.strokeStyle = '#0d2338'; x.lineWidth = 7.5; x.beginPath(); x.moveTo(1, -44); x.lineTo(1 + sw * 9, -30); x.stroke(); x.strokeStyle = '#f2c79b'; x.lineWidth = 4.5; x.stroke();
  // head + cap
  x.fillStyle = '#f2c79b'; x.beginPath(); x.arc(1, -60, 10, 0, Math.PI * 2); x.fill(); x.lineWidth = 3; x.strokeStyle = '#0d2338'; x.stroke();
  x.fillStyle = '#e63946'; x.beginPath(); x.arc(1, -62, 10.5, Math.PI, 0); x.fill(); x.stroke(); x.fillRect(4, -64, 12, 4);
  x.fillStyle = '#0d2338'; x.beginPath(); x.arc(6, -59, 1.8, 0, Math.PI * 2); x.fill();
  x.restore();
};

// ---------------- map canvas ----------------
const drawMap = (ctx: CanvasRenderingContext2D, t: number, camOv?: number[], mode: 'normal' | 'main' | 'ins' = 'normal') => {
  const [cx, cy, cw] = camOv ?? camAt(t); const s = W / cw; const clean = mode === 'ins';
  const sx = (x: number) => (x - cx) * s + W / 2, sy = (y: number) => (y - cy) * s + H / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b7cc4'); g.addColorStop(1, '#1c5a9c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // subtle ocean shimmer lines
  ctx.globalAlpha = 0.06; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) { const yy = ((i * 97 + t * 12) % (H + 40)) - 20; ctx.beginPath(); for (let xx = 0; xx <= W; xx += 40) ctx.lineTo(xx, yy + Math.sin(xx / 120 + t + i) * 6); ctx.stroke(); }
  ctx.globalAlpha = 1;
  const view = [cx - cw / 2, cy - (cw * H / W) / 2, cx + cw / 2, cy + (cw * H / W) / 2];
  const useA = cw > 9000;
  const sc = sceneAt(t); const ov = T.ov.find((o: any) => o.k === 'hookwalk' && t >= o.t0 && t < o.t1);
  const focus: string | null = ov ? ov.c : sc && t < sc.t1 ? sc.iso : null;
  const tq = T.ov.find((o: any) => o.k === 'question'); const ttl = T.ov.find((o: any) => o.k === 'title');
  const visitedAt: Record<string, number> = {};
  for (const x of T.scenes) visitedAt[x.iso] = x.tres;
  const sceneOrder: string[] = T.scenes.map((x: any) => x.iso);
  const introEnd = T.scenes[0].nbT ?? T.scenes[0].t0; const gray = t < introEnd; const hk: any = null;
  const xc = (T.cross || []).find((x: any) => t >= x.t0 && t < x.t1 + 0.4);
  const colOf = (cc: any) => (gray ? '#c3c7cd' : clean && cc.c !== focus ? '#e3e8ee' : cc.col);
  const flagAmt = (c: string) => {
    let a = 0;
    if (gray) return 0;
    if (clean && c !== focus) return 0;
    if (visitedAt[c] !== undefined && t >= visitedAt[c]) a = 0.92;
    if (xc) a = Math.max(a, 0.92 * clamp((t - xc.t0) / 0.5) * clamp((xc.t1 + 0.4 - t) / 0.4));
    if (ttl && t >= ttl.t0 && t < ttl.t1 + 0.6) { const i = sceneOrder.indexOf(c); if (i >= 0) { const on = clamp((t - ttl.t0 - 0.3 - i * 0.07) / 0.25); const off = clamp((ttl.t1 + 0.6 - t) / 0.6); a = Math.max(a, on * off); } }
    if (tq && t >= tq.t0 && visitedAt[c] !== undefined) a = 1;
    if (c !== focus) { // neighbours keep their own flag (never grey)
      if (hk) a = Math.max(a, 0.92 * clamp((t - hk.t0 + 0.2) / 0.2));
      else if (sc && t >= (sc.nbT ?? sc.arr ?? sc.t0 + 0.2) && t < sc.t1) a = Math.max(a, 0.92 * clamp((t - (sc.nbT ?? sc.arr ?? sc.t0 + 0.2)) / 0.5) * clamp((sc.t1 - t) / 0.4));
    }
    return a;
  };
  const drawFlagIn = (c: CT, path: Path2D, alpha: number, tf?: number[], wo = 0) => {
    const im = FLAG[c.c]; if (!im || !im.width) return;
    if (tf) ctx.setTransform(tf[0], 0, 0, tf[0], tf[1], tf[2]);
    const fb = (T.scenes.find((x: any) => x.iso === c.c) || {}).fb || (T.fbm || {})[c.c] || c.bb;
    const x0 = sx(fb[0] + wo), y0 = sy(fb[1]), x1 = sx(fb[2] + wo), y1 = sy(fb[3]);
    let w = x1 - x0, h = y1 - y0; let bx = x0, by = y0; const iw = im.width, ih = im.height;
    // huge neighbour (e.g. Italy around the Vatican): glide the flag box towards the screen so its colours stay visible
    const bu = clamp(Math.max(w / W, h / H) / 1.5 - 1) ; if (bu > 0) { bx = lerp(x0, 0, bu); by = lerp(y0, 0, bu); w = lerp(w, W, bu); h = lerp(h, H, bu); }
    const k = Math.max(w / iw, h / ih);
    ctx.save(); ctx.clip(path); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha;
    ctx.drawImage(im, bx + (w - iw * k) / 2, by + (h - ih * k) / 2, iw * k, ih * k); ctx.restore();
  };
  // which patch is in use
  let patch: any = null, pk = '';
  for (const k of Object.keys(PATCH)) { const b = PATCH[k].bb; if (cw < (b[2] - b[0]) * 3.5 && cx > b[0] && cx < b[2] && cy > b[1] && cy < b[3]) { patch = PATCH[k]; pk = k; } }
  if (mode !== 'normal' && focus && PATCH[focus]) { patch = PATCH[focus]; pk = focus; }
  const FW = clean ? 11 : cw < 400 ? 7 : 4; // focus outline (px): thicker for small countries
  const offs = [-CIRC, 0, CIRC];
  const drawAll = (pass: 'fill' | 'stroke' | 'focus') => {
    for (const o of offs) {
      if (view[2] < -CIRC / 2 + o || view[0] > CIRC / 2 + o) continue;
      for (const c of CTS) {
        const b = c.bb; if (b[2] + o < view[0] || b[0] + o > view[2] || b[3] < view[1] || b[1] > view[3]) continue;
        if (pass === 'focus' && c.c !== focus) continue;
        const p = useA ? c.A : c.B;
        ctx.setTransform(s, 0, 0, s, (o - cx) * s + W / 2, -cy * s + H / 2);
        if (pass === 'fill') {
          ctx.fillStyle = colOf(c); ctx.fill(p);
          const fa = flagAmt(c.c); if (fa > 0 && c.c !== focus) drawFlagIn(c, p, fa, undefined, o);
        } else if (pass === 'stroke') {
          ctx.lineWidth = 1.3 / s; ctx.strokeStyle = 'rgba(20,35,55,0.55)'; ctx.stroke(p);
        } else {
          ctx.fillStyle = c.col; ctx.fill(p); drawFlagIn(c, p, 1, undefined, o);
          ctx.setTransform(s, 0, 0, s, (o - cx) * s + W / 2, -cy * s + H / 2);
          ctx.lineWidth = FW / s; ctx.strokeStyle = '#ffffff'; ctx.stroke(p);
        }
      }
    }
  };
  ctx.lineJoin = 'round';
  drawAll('fill'); drawAll('stroke');
  if (patch) { // precise micro geometry on top
    const ox = patch.bb[0], oy = patch.bb[1];
    for (const it of patch.items) {
      if (mode === 'main' && it.c !== focus) continue;
      ctx.setTransform(s / 1000, 0, 0, s / 1000, (ox - cx) * s + W / 2, (oy - cy) * s + H / 2);
      const cc = CMAP[it.c]; ctx.fillStyle = cc ? colOf(cc) : '#ddd'; ctx.fill(it.p);
      if (it.c === focus || flagAmt(it.c) > 0) { if (cc) drawFlagIn(cc, it.p, it.c === focus ? 1 : flagAmt(it.c), [s / 1000, (ox - cx) * s + W / 2, (oy - cy) * s + H / 2]); ctx.setTransform(s / 1000, 0, 0, s / 1000, (ox - cx) * s + W / 2, (oy - cy) * s + H / 2); }
      if (it.c === focus) { ctx.lineWidth = FW * 1000 / s; ctx.strokeStyle = '#ffffff'; ctx.stroke(it.p); }
    }
  }
  if (cw < 60 && !clean) { // city-scale: faint street grid so tiny countries read as real places
    const k = clamp((60 - cw) / 30) * 0.22; const step = cw < 8 ? 0.12 : 0.6; const ang = 0.35;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(ang); ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 2;
    const R2 = Math.hypot(W, H) / 2; const ox2 = ((cx * Math.cos(ang) + cy * Math.sin(ang)) % step) * s, oy2 = ((-cx * Math.sin(ang) + cy * Math.cos(ang)) % step) * s;
    for (let v = -R2 - ox2; v < R2; v += step * s) { ctx.beginPath(); ctx.moveTo(v, -R2); ctx.lineTo(v, R2); ctx.stroke(); }
    for (let v = -R2 - oy2; v < R2; v += step * s * 1.4) { ctx.beginPath(); ctx.moveTo(-R2, v); ctx.lineTo(R2, v); ctx.stroke(); }
    ctx.restore();
  }
  // focus: dim the rest, redraw the focus country with its flag + glow
  if (focus) {
    const fs = ov ? clamp((t - ov.t0) / 0.4) : clamp((t - (sc.arr ?? sc.t0) - 0.3) / 0.5) * clamp((sc.t1 - t) / 0.4);
    if (fs > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(8,20,40,${0.1 * fs})`; ctx.fillRect(0, 0, W, H);
      if (!patch) {
        ctx.save(); ctx.shadowColor = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = (clean ? 36 : 26) * fs; drawAll('focus'); ctx.restore();
      } else {
        const ox = patch.bb[0], oy = patch.bb[1];
        for (const it of patch.items) if (it.c === focus) {
          ctx.save(); ctx.setTransform(s / 1000, 0, 0, s / 1000, (ox - cx) * s + W / 2, (oy - cy) * s + H / 2);
          ctx.shadowColor = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = 26 * fs; const cc = CMAP[it.c]; ctx.fillStyle = cc.col; ctx.fill(it.p); ctx.restore();
          drawFlagIn(cc, it.p, 1, [s / 1000, (ox - cx) * s + W / 2, (oy - cy) * s + H / 2]); ctx.save(); ctx.setTransform(s / 1000, 0, 0, s / 1000, (ox - cx) * s + W / 2, (oy - cy) * s + H / 2);
          ctx.lineWidth = FW * 1000 / s; ctx.strokeStyle = '#fff'; ctx.stroke(it.p); ctx.restore();
        }
      }
      // eyes on the focus country (looks at the walker)
      const c = CMAP[focus];
      if (c && fs > 0.5) {
        const fx = sx(c.f[0]), fy = sy(c.f[1]); const rr = c.f[2] * s;
        const er = clamp(rr * 0.16, 9, 30);
        const wo = WOS.find((w) => w.iso === focus && t >= w.t0 && t < w.t1);
        let lx = 0, ly = 0;
        if (wo) { const p = kfAt(wo.kf, t); const q = routePos(RT[wo.r], p); const dx = sx(q[0]) - fx, dy = sy(q[1]) - fy; const d = Math.hypot(dx, dy) || 1; lx = dx / d; ly = dy / d; }
        const blink = (t % 3.3) < 0.12 ? 0.15 : 1;
        if (rr > 40) for (const side of [-1, 1]) {
          const ex = fx + side * er * 1.25, ey = fy - er * 0.2;
          ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = Math.max(2, er * 0.18);
          ctx.beginPath(); ctx.ellipse(ex, ey, er, er * 1.15 * blink, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (blink > 0.5) { ctx.fillStyle = '#0d2338'; ctx.beginPath(); ctx.arc(ex + lx * er * 0.42, ey + ly * er * 0.45, er * 0.48, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + lx * er * 0.42 - er * 0.15, ey + ly * er * 0.45 - er * 0.18, er * 0.14, 0, Math.PI * 2); ctx.fill(); }
        }
      }
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // ---------------- routes + walkers ----------------
  const drawRoute = (r: any, p: number, col: string, alpha: number, kf: number[][] | null, showDays: number | null, tagName: string | null, done: boolean, mkf?: number[][]) => {
    // the route may run past the date line (Bushby): draw it on the world copy whose walker is on screen
    const c0 = routePos(r, p); let off = 0, bd = 1e18;
    for (const o of [-CIRC, 0, CIRC]) { const d = Math.abs(c0[0] + o - cx); if (d < bd) { bd = d; off = o; } }
    for (const o of [off - CIRC, off + CIRC]) { const xs = r.P.map((q: number[]) => q[0] + o); if (Math.max(...xs) > view[0] && Math.min(...xs) < view[2]) drawRouteAt(r, p, col, alpha * 0.999, kf, showDays, null, done, mkf, o, false); }
    drawRouteAt(r, p, col, alpha, kf, showDays, tagName, done, mkf, off, true);
  };
  const drawRouteAt = (r: any, p: number, col: string, alpha: number, kf: number[][] | null, showDays: number | null, tagName: string | null, done: boolean, mkf: number[][] | undefined, off: number, withWalker: boolean) => {
    const kfm = mkf || kf;
    const pts = r.P.map((q: number[]) => [sx(q[0] + off), sy(q[1])]);
    const cur = routePos(r, p); const cx2 = sx(cur[0] + off), cy2 = sy(cur[1]); const leg = cur[2];
    ctx.globalAlpha = alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // planned (ahead)
    ctx.setLineDash([10, 12]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.moveTo(cx2, cy2); for (let i = leg + 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); ctx.setLineDash([]);
    // walked
    for (let i = 0; i <= leg; i++) {
      const a = pts[i], b = i === leg ? [cx2, cy2] : pts[i + 1]; const ferry = r.lt[i] === 'f';
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      if (ferry) { ctx.setLineDash([6, 9]); ctx.lineWidth = 4; ctx.strokeStyle = '#bfe8ff'; ctx.stroke(); ctx.setLineDash([]); }
      else { ctx.lineWidth = 10; ctx.strokeStyle = '#0d2338'; ctx.stroke(); ctx.lineWidth = 5.5; ctx.strokeStyle = col; ctx.stroke(); }
    }
    // start pin
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // city milestones
    if (kf) for (let i = 1; i < pts.length; i++) {
      const lab = r.lab[i]; if (!lab) continue;
      if (p + 1e-6 < r.cf[i]) continue;
      const tr = kfInv(kf, r.cf[i]); const u = popT(t, tr, 0.3); const sc2 = back(u);
      const [lx, ly] = pts[i];
      if (lx < -100 || lx > W + 100 || ly < -50 || ly > H + 50) continue;
      ctx.save(); ctx.translate(lx, ly);
      if (t >= tr && t - tr < 0.6) { ctx.strokeStyle = `rgba(255,255,255,${1 - (t - tr) / 0.6})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 8 + (t - tr) * 60, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = col; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, Math.max(0.5, 7 * sc2), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const recent = t - tr < 2.2 || i === pts.length - 1;
      ctx.globalAlpha = alpha * (recent ? 1 : 0.75);
      const up = i % 2 === 0 ? -1 : 1;
      ctx.scale(Math.max(0.01, sc2), Math.max(0.01, sc2));
      ctx.font = `${recent ? 26 : 20}px Lilita`; const tw = ctx.measureText(lab).width;
      const dtxt = showDays !== null ? `DAY ${Math.max(1, Math.round(r.ck[i] * showDays))}` : '';
      ctx.font = `${recent ? 20 : 16}px Fredoka`; const dw = dtxt ? ctx.measureText(dtxt).width + 16 : 0;
      const bw = tw + 20 + (dw ? dw + 6 : 0), bh = recent ? 36 : 28, by = up < 0 ? -bh - 14 - 80 * clamp(1 - (t - tr - 1.2) / 0.8) : 14; // V4: fresh label rides above the walker's head
      ctx.fillStyle = 'rgba(13,35,56,0.88)'; ctx.beginPath(); ctx.roundRect(-bw / 2, by, bw, bh, 9); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `${recent ? 26 : 20}px Lilita`; ctx.textBaseline = 'middle'; ctx.fillText(lab, -bw / 2 + 10, by + bh / 2 + 1);
      if (dtxt) { const dx0 = -bw / 2 + 10 + tw + 8; ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.roundRect(dx0, by + 5, dw, bh - 10, 6); ctx.fill(); ctx.fillStyle = '#0d2338'; ctx.font = `${recent ? 20 : 16}px Fredoka`; ctx.fillText(dtxt, dx0 + 8, by + bh / 2 + 1); }
      ctx.restore(); ctx.globalAlpha = alpha;
    }
    // walker
    const moving = !done && kfm !== null && kfm !== undefined && t < kfm[kfm.length - 1][0] && t > kfm[0][0];
    let dir = 1; { const q2 = routePos(r, Math.min(1, p + 0.01)); const q1 = routePos(r, Math.max(0, p - 0.01)); dir = sx(q2[0]) - sx(q1[0]) < -0.5 ? -1 : 1; }
    const boat = r.lt[Math.min(leg, r.lt.length - 1)] === 'f' && moving;
    if (withWalker) drawWalker(ctx, cx2, cy2, t * 2 * Math.PI * 2.1, dir, col === '#ffd23f' ? '#ffb703' : '#ff6b3d', moving, boat, 1.1);
    if (tagName && withWalker) { ctx.font = '22px Lilita'; const tw = ctx.measureText(tagName).width; ctx.fillStyle = '#ff6b3d'; ctx.strokeStyle = '#0d2338'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(cx2 - tw / 2 - 10, cy2 - 112, tw + 20, 32, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(tagName, cx2 - tw / 2, cy2 - 95); }
    ctx.globalAlpha = 1;
  };
  for (const wo of WOS) {
    if (mode === 'main' || t < wo.t0 || t >= wo.t1 + 0.5) continue;
    const a = clamp((t - wo.t0) / 0.3) * clamp((wo.t1 + 0.5 - t) / 0.5);
    const p = kfAt(wo.kf, t);
    drawRoute(RT[wo.r], p, '#ffd23f', a, wo.hook ? null : wo.kf, wo.unit === 'd' && !wo.hook ? wo.km / 30 : null, null, false, wo.kf);
  }
  for (const s2 of SCS) {
    const c = s2.case; if (mode === 'main' || !c || t < c.t0 || t >= c.t1 + 0.4) continue;
    const a = clamp((t - c.t0) / 0.3) * clamp((c.t1 + 0.4 - t) / 0.4);
    const kf = [[c.walk[0], 0], [c.walk[1], 1]];
    const p = kfAt(kf, t, true);
    drawRoute(RT[c.r], p, '#ff6b3d', a, kf, null, c.title.split(',')[0].split(' & ')[0].replace('BHARAT JODO YATRA', 'YATRA'), t > c.walk[1]);
    // "approximate route" tag near the start
    const p0 = RT[c.r].P[0]; ctx.globalAlpha = a * 0.95; ctx.font = '18px Fredoka'; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(13,35,56,0.9)'; ctx.lineWidth = 5;
    const tx = 'approximate route'; ctx.strokeText(tx, sx(p0[0]) + 14, sy(p0[1]) + 26); ctx.fillText(tx, sx(p0[0]) + 14, sy(p0[1]) + 26); ctx.globalAlpha = 1;
  }
  // speed streaks during fast camera moves
  const [ax, ay, aw] = camAt(t - 1 / 30); const sp = Math.abs(Math.log(cw / aw)) * 30 + Math.hypot(cx - ax, cy - ay) / cw * 30;
  if (false && sp > 0.8) {
    const k = clamp((sp - 0.8) / 2.5) * 0.35; ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 3;
    for (let i = 0; i < 40; i++) { const an = hash('s' + i) * Math.PI * 2, r0 = 380 + hash('r' + i) * 300, l = 120 + hash('l' + i) * 260; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(an) * r0, H / 2 + Math.sin(an) * r0); ctx.lineTo(W / 2 + Math.cos(an) * (r0 + l), H / 2 + Math.sin(an) * (r0 + l)); ctx.stroke(); }
  }
  // vignette
  if (!clean) { const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,10,25,0.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }
};

// ---------------- DOM overlays ----------------
const INK = '#0d2338', YEL = '#ffd23f', ORA = '#ff6b3d';
const stroke = (w: number, c = INK) => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'} as any);
const FlagBox: React.FC<{c: string; h: number}> = ({c, h}) => (<img src={staticFile(`wflags/${c.toLowerCase()}.svg`)} style={{height: h, width: h * 1.5, objectFit: 'cover', borderRadius: 6, border: `3px solid ${INK}`, boxShadow: '0 3px 0 rgba(0,0,0,0.3)'}} />);
const timeStr = (unit: string, km: number, kmDone: number, frac: number) => {
  if (unit === 'min') return [`${Math.round(kmDone / 5 * 60)}`, 'MIN'];
  if (unit === 'h') { const m = Math.round(kmDone / 5 * 60); return [`${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}`, 'TIME']; }
  return [`${Math.max(1, Math.ceil(kmDone / 30 - 1e-6))}`, 'DAY'];
};
const Counter: React.FC<{t: number}> = ({t}) => {
  // case counter has priority
  for (const s of SCS) {
    const c = s.case; if (!c || t < c.t0 || t >= c.t1) continue;
    const a = clamp((t - c.t0) / 0.3) * clamp((c.t1 - t) / 0.3);
    const p = kfAt([[c.walk[0], 0], [c.walk[1], 1]], t, true); const q = routePos(RT[c.r], p);
    const km = q[3] * c.km; const v = p * c.tot;
    const lab = c.unit === 'y' ? 'YEAR' : c.unit === 'mo' ? 'MONTH' : 'DAY';
    const val = c.unit === 'y' ? `${p >= 0.999 ? 2026 : Math.min(2026, 1998 + Math.floor(v))}` : `${Math.max(1, Math.ceil(v - 1e-6))}`;
    return <CounterBox a={a} km={km} kmLabel={c.km >= 10000 ? 'KM' : 'KM'} val={val} lab={c.unit === 'y' ? 'YEAR' : lab} frac={p} col={ORA} />;
  }
  for (const wo of WOS) {
    if (t < wo.t0 + 0.2 || t >= Math.min(wo.t1, wo.tres + 2.6)) continue;
    const a = clamp((t - wo.t0 - 0.2) / 0.3) * clamp((Math.min(wo.t1, wo.tres + 2.6) - t) / 0.3);
    const p = kfAt(wo.kf, t); const q = routePos(RT[wo.r], p); const km = q[3] * wo.km;
    const [val, lab] = timeStr(wo.unit, wo.km, km, p);
    return <CounterBox a={a} km={km} kmLabel="KM" val={val} lab={lab} frac={q[3]} col={YEL} />;
  }
  return null;
};
const CounterBox: React.FC<{a: number; km: number; kmLabel: string; val: string; lab: string; frac: number; col: string}> = ({a, km, val, lab, frac, col}) => {
  const kmS = km < 10 ? km.toFixed(2) : km < 100 ? km.toFixed(1) : fmt(km);
  return (<div style={{position: 'absolute', left: W / 2 - 330, bottom: 34, width: 660, opacity: a, transform: `translateY(${(1 - a) * 40}px)`}}>
    <div style={{display: 'flex', gap: 14, justifyContent: 'center'}}>
      {[[kmS, 'KM'], [val, lab]].map(([v, l], i) => (
        <div key={i} style={{background: 'rgba(13,35,56,0.92)', border: `4px solid ${col}`, borderRadius: 18, padding: '6px 22px 4px', minWidth: 250, textAlign: 'center', boxShadow: '0 6px 0 rgba(0,0,0,0.35)'}}>
          <div style={{fontFamily: 'Fredoka', fontSize: 22, color: col, letterSpacing: 3}}>{l}</div>
          <div style={{fontFamily: 'Fredoka', fontSize: 62, color: '#fff', lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{v}</div>
        </div>))}
    </div>
    <div style={{marginTop: 12, height: 14, background: 'rgba(13,35,56,0.85)', borderRadius: 8, border: `3px solid ${INK}`, overflow: 'hidden'}}><div style={{width: `${clamp(frac) * 100}%`, height: '100%', background: col}} /></div>
  </div>);
};
const ResultCard: React.FC<{t: number}> = ({t}) => {
  for (const wo of WOS) {
    const t1 = Math.min(wo.t1 - 0.1, wo.tres + 2.3); if (t < wo.tres || t >= t1) continue;
    const u = popT(t, wo.tres, 0.32); const out = clamp((t1 - t) / 0.25);
    const shake = t - wo.tres < 0.25 ? Math.sin(t * 90) * 6 * (1 - (t - wo.tres) / 0.25) : 0;
    const big = wo.res.length > 10 ? 104 : 132;
    return (<div style={{position: 'absolute', left: 0, right: 330, top: 0, bottom: 210, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: out}}>
      <div style={{transform: `translate(${shake}px,0) rotate(-3deg) scale(${back(u) * (0.9 + 0.1 * out)})`, textAlign: 'center'}}>
        <div style={{fontFamily: 'Lilita', fontSize: big, color: YEL, lineHeight: 1, ...stroke(16), textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>{wo.res}</div>
        {wo.sub ? <div style={{display: 'inline-block', marginTop: 10, fontFamily: 'Fredoka', fontSize: 30, color: '#fff', background: 'rgba(13,35,56,0.9)', borderRadius: 12, padding: '4px 18px'}}>{wo.sub}</div> : null}
      </div></div>);
  }
  return null;
};
const NameChip: React.FC<{t: number}> = ({t}) => {
  const s = sceneAt(t); if (!s || t >= s.t1) return null;
  const inCase = s.case && t >= s.case.t0;
  let a = clamp((t - (s.arr ?? s.t0) - 0.5) / 0.3) * clamp(((inCase ? s.case.t0 : s.t1) - t) / 0.3);
  for (const o of T.ov) if (o.k === 'cont') a *= clamp(Math.min(o.t0 - t + 0.2, t - o.t1 - 0.1) / -0.3 + 0) * 0 + (t < o.t0 - 0.2 || t > o.t1 + 0.4 ? 1 : t > o.t1 + 0.1 ? clamp((t - o.t1 - 0.1) / 0.3) : 0);
  if (a <= 0) return null;
  return (<div style={{position: 'absolute', left: 36, top: 30, display: 'flex', alignItems: 'center', gap: 16, opacity: a, transform: `translateX(${(1 - a) * -60}px)`}}>
    <FlagBox c={s.iso} h={64} />
    <div><div style={{fontFamily: 'Lilita', fontSize: 58, color: '#fff', lineHeight: 1, ...stroke(10)}}>{s.name}</div>
      <div style={{fontFamily: 'Fredoka', fontSize: 24, color: YEL, ...stroke(6)}}>TIP TO TIP · {s.sub.split(' ·')[0].replace(' + FERRIES', '')}</div></div>
  </div>);
};
const CaseCard: React.FC<{t: number}> = ({t}) => {
  for (const s of SCS) {
    const c = s.case; if (!c || t < c.t0 || t >= c.t1) continue;
    const a = clamp((t - c.t0) / 0.35) * clamp((c.t1 - t) / 0.3); const u = back(popT(t, c.t0, 0.4));
    return (<div style={{position: 'absolute', left: 36, top: 30, width: 560, opacity: a, transform: `translateX(${(1 - u) * -80}px)`}}>
      <div style={{display: 'inline-block', fontFamily: 'Lilita', fontSize: 30, color: '#fff', background: '#e63946', border: `3px solid ${INK}`, borderRadius: 10, padding: '2px 14px', transform: 'rotate(-2deg)'}}>REAL STORY</div>
      <div style={{marginTop: 10, background: 'rgba(13,35,56,0.92)', border: `4px solid ${ORA}`, borderRadius: 18, padding: '14px 20px', boxShadow: '0 6px 0 rgba(0,0,0,0.35)'}}>
        <div style={{fontFamily: 'Lilita', fontSize: c.title.length > 22 ? 34 : 44, color: '#fff', lineHeight: 1.05}}>{c.title}</div>
        <div style={{fontFamily: 'Fredoka', fontSize: 24, color: '#bfe8ff', marginTop: 6}}>{c.sub}</div>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12}}>{c.stats.map((x: string, i: number) => (
          <div key={i} style={{fontFamily: 'Fredoka', fontSize: 24, color: INK, background: i === 0 ? YEL : '#fff', borderRadius: 10, padding: '3px 12px', opacity: popT(t, c.t0 + 0.4 + i * 0.35, 0.2), transform: `scale(${back(popT(t, c.t0 + 0.4 + i * 0.35, 0.25))})`}}>{x}</div>))}</div>
        <div style={{fontFamily: 'Fredoka', fontSize: 16, color: 'rgba(255,255,255,0.7)', marginTop: 10}}>Map: approximate route</div>
      </div></div>);
  }
  return null;
};
const TierBar: React.FC<{t: number}> = ({t}) => {
  const s = sceneAt(t); if (!s) return null; const fq = T.ov.find((o: any) => o.k === 'final');
  const a = clamp((t - T.scenes[0].t0) / 0.5) * clamp((fq.t0 - t) / 0.4); if (a <= 0) return null;
  const cur = s.tier;
  return (<div style={{position: 'absolute', right: 28, top: 30, display: 'flex', flexDirection: 'column', gap: 6, opacity: a, alignItems: 'flex-end'}}>
    {T.tiers.map((x: string, i: number) => { const on = i === cur, done = i < cur; return (
      <div key={i} style={{fontFamily: 'Lilita', fontSize: on ? 28 : 20, color: on ? INK : done ? '#fff' : 'rgba(255,255,255,0.55)', background: on ? YEL : done ? 'rgba(13,35,56,0.85)' : 'rgba(13,35,56,0.5)', border: `3px solid ${on ? INK : 'transparent'}`, borderRadius: 10, padding: on ? '2px 14px' : '1px 10px', transform: on ? `scale(${1 + 0.06 * Math.sin(t * 5)})` : 'none'}}>{done ? '✓ ' : ''}{x}</div>); })}
  </div>);
};
const Board: React.FC<{t: number}> = ({t}) => {
  const fq = T.ov.find((o: any) => o.k === 'final'); if (t >= fq.t0) return null;
  const done = T.scenes.filter((s: any) => t >= s.tres + 0.5);
  const last = done.slice(-6);
  return (<div style={{position: 'absolute', right: 28, top: 300, width: 290, display: 'flex', flexDirection: 'column', gap: 6}}>
    {last.map((s: any, i: number) => { const u = back(popT(t, s.tres + 0.5, 0.3)); const isLast = i === last.length - 1; return (
      <div key={s.key} style={{display: 'flex', alignItems: 'center', gap: 10, background: isLast ? 'rgba(13,35,56,0.95)' : 'rgba(13,35,56,0.75)', borderRadius: 10, padding: '4px 10px', transform: `translateX(${(1 - u) * 120}px)`, border: isLast ? `3px solid ${YEL}` : '3px solid transparent'}}>
        <FlagBox c={s.iso} h={26} />
        <div style={{fontFamily: 'Lilita', fontSize: 20, color: '#fff', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{s.name}</div>
        <div style={{fontFamily: 'Fredoka', fontSize: 20, color: YEL, whiteSpace: 'nowrap'}}>{s.res.replace('MINUTES', 'MIN').replace('HOURS', 'H')}</div>
      </div>); })}
  </div>);
};
const Hook: React.FC<{t: number}> = ({t}) => {
  const out: React.ReactNode[] = [];
  const ttl = ovAt(t, 'title');
  if (ttl) {
    const u = back(popT(t, ttl.t0, 0.45)); const o = clamp((ttl.t1 - t) / 0.3);
    out.push(<div key="ttl" style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: o}}>
      <div style={{fontFamily: 'Lilita', fontSize: 92, color: '#fff', textAlign: 'center', lineHeight: 1.02, ...stroke(16), transform: `scale(${u})`, textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>HOW LONG TO WALK<br />ACROSS <span style={{color: YEL}}>EVERY COUNTRY?</span></div>
    </div>);
  }
  const ru = ovAt(t, 'rules');
  if (ru) {
    const o = clamp((t - ru.t0) / 0.25) * clamp((ru.t1 - t) / 0.25); const b = ru.beats;
    const item = (i: number, big: string, small: string, col = '#fff') => { const u = back(popT(t, b[i], 0.3)); return (
      <div style={{textAlign: 'center', transform: `scale(${u})`, opacity: popT(t, b[i], 0.15)}}><div style={{fontFamily: 'Fredoka', fontSize: 96, color: col, lineHeight: 1, ...stroke(14)}}>{big}</div><div style={{fontFamily: 'Lilita', fontSize: 32, color: '#fff', ...stroke(8)}}>{small}</div></div>); };
    const sym = (i: number, s: string) => <div style={{fontFamily: 'Lilita', fontSize: 80, color: '#fff', ...stroke(12), opacity: popT(t, b[i], 0.15)}}>{s}</div>;
    out.push(<div key="ru" style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, opacity: o, background: 'rgba(8,20,40,0.35)'}}>
      {item(0, '5 KM/H', 'WALKING SPEED')}{sym(1, '×')}{item(1, '6 H', 'PER DAY')}{sym(2, '=')}{item(2, '30 KM', 'PER DAY', YEL)}
    </div>);
  }
  const r2 = ovAt(t, 'rules2');
  if (r2) {
    const o = clamp((t - r2.t0) / 0.25) * clamp((r2.t1 - t) / 0.25);
    const chips = ['TIP TO TIP', 'NO CARS', 'NO TRAINS', 'JUST YOUR FEET'];
    out.push(<div key="r2" style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: o, background: 'rgba(8,20,40,0.35)'}}>
      {chips.map((c, i) => { const tt = r2.t0 + i * (r2.t1 - r2.t0 - 0.6) / 4; return <div key={i} style={{fontFamily: 'Lilita', fontSize: 50, color: i === 3 ? INK : '#fff', background: i === 3 ? YEL : i === 0 ? '#2a9d8f' : '#e63946', border: `4px solid ${INK}`, borderRadius: 16, padding: '6px 22px', transform: `scale(${back(popT(t, tt, 0.3))}) rotate(${i % 2 ? 2 : -2}deg)`, opacity: popT(t, tt, 0.12)}}>{c}</div>; })}
    </div>);
  }
  const q = ovAt(t, 'question');
  if (q) {
    const u = back(popT(t, q.t0 + 0.1, 0.4));
    out.push(<div key="q" style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(8,20,40,0.35)'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 96, color: '#fff', textAlign: 'center', lineHeight: 1.05, ...stroke(16), transform: `scale(${u})`, textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>HOW LONG WOULD IT TAKE<br />TO CROSS <span style={{color: YEL}}>YOUR</span> COUNTRY?</div>
    </div>);
  }
  // Chile: narrowest-width card
  for (const s of T.scenes) if (s.narrow && t >= s.narrow.t0 && t < s.narrow.t1) {
    const n = s.narrow; const o = clamp((t - n.t0 - 0.8) / 0.25) * clamp((n.t1 - t) / 0.25);
    out.push(<div key="nar" style={{position: 'absolute', left: 36, top: 150, opacity: o, transform: `scale(${back(popT(t, n.t0 + 0.8, 0.3))})`, transformOrigin: 'left top'}}>
      <div style={{background: 'rgba(13,35,56,0.92)', border: `4px solid ${YEL}`, borderRadius: 16, padding: '10px 20px'}}>
        <div style={{fontFamily: 'Fredoka', fontSize: 24, color: YEL}}>AT ITS NARROWEST</div>
        <div style={{fontFamily: 'Lilita', fontSize: 56, color: '#fff', lineHeight: 1.05}}>64 KM ≈ 2 DAYS</div>
      </div></div>);
  }
  return <>{out}</>;
};


const ContCard: React.FC<{t: number}> = ({t}) => {
  const o = T.ov.find((x: any) => x.k === 'cont' && t >= x.t0 && t < x.t1); if (!o) return null;
  const u = back(popT(t, o.t0, 0.4)); const out = clamp((o.t1 - t) / 0.25); const big = o.name.length > 12 ? 118 : 150;
  return (<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: out}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, height: 470, background: 'linear-gradient(90deg, rgba(8,20,40,0), rgba(8,20,40,0.78) 14%, rgba(8,20,40,0.78) 86%, rgba(8,20,40,0))', transform: `scaleY(${clamp((t - o.t0) / 0.2)})`}} />
    <div style={{position: 'relative', transform: `scale(${u}) rotate(-2deg)`, textAlign: 'center'}}>
      <div style={{fontFamily: 'Lilita', fontSize: big, color: '#fff', lineHeight: 1, ...stroke(18), textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>{o.name}</div>
      <div style={{display: 'inline-block', marginTop: 10, fontFamily: 'Fredoka', fontSize: 38, color: INK, background: YEL, border: `4px solid ${INK}`, borderRadius: 14, padding: '2px 20px', letterSpacing: 2}}>{o.sub}</div>
      <div style={{display: 'flex', gap: 14, justifyContent: 'center', marginTop: 22}}>{o.flags.map((c: string, i: number) => { const v = back(popT(t, o.t0 + 0.25 + i * 0.07, 0.3)); return <div key={c} style={{transform: `scale(${v}) rotate(${i % 2 ? 3 : -3}deg)`, opacity: popT(t, o.t0 + 0.25 + i * 0.07, 0.12)}}><FlagBox c={c} h={58} /></div>; })}</div>
    </div></div>);
};
const RuleChip: React.FC<{t: number}> = ({t}) => {
  const o = T.ov.find((x: any) => x.k === 'rulechip' && t >= x.t0 && t < x.t1); if (!o) return null;
  const a = clamp((t - o.t0) / 0.2) * clamp((o.t1 - t) / 0.3);
  const it = (i: number, big: string, small: string, col = '#fff') => { const v = back(popT(t, o.t0 + 0.15 + i * 0.5, 0.3)); return (<div style={{textAlign: 'center', transform: `scale(${v})`, opacity: popT(t, o.t0 + 0.15 + i * 0.5, 0.12)}}><div style={{fontFamily: 'Fredoka', fontSize: 50, color: col, lineHeight: 1, ...stroke(9)}}>{big}</div><div style={{fontFamily: 'Lilita', fontSize: 20, color: '#fff', ...stroke(5)}}>{small}</div></div>); };
  const sy = (i: number, x: string) => <div style={{fontFamily: 'Lilita', fontSize: 40, color: '#fff', ...stroke(8), opacity: popT(t, o.t0 + 0.15 + i * 0.5 - 0.2, 0.1)}}>{x}</div>;
  return (<div style={{position: 'absolute', left: 36, top: 112, display: 'flex', alignItems: 'center', gap: 16, opacity: a, background: 'rgba(8,20,40,0.55)', borderRadius: 18, padding: '8px 22px'}}>
    {it(0, '5 KM/H', 'SPEED')}{sy(1, '×')}{it(1, '6 H', 'PER DAY')}{sy(2, '=')}{it(2, '30 KM', 'PER DAY', YEL)}</div>);
};
const Recap: React.FC<{t: number}> = ({t}) => {
  const o = T.ov.find((x: any) => x.k === 'recap' && t >= x.t0 && t < x.t1); if (!o) return null;
  const a = clamp((t - o.t0) / 0.25) * clamp((o.t1 - t) / 0.3);
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: a}}>
    <div style={{width: 880, background: 'rgba(8,20,40,0.82)', border: `5px solid ${YEL}`, borderRadius: 24, padding: '16px 26px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 40, color: YEL, marginBottom: 8, letterSpacing: 2}}>RECORDS</div>
      {o.rows.map((r: any, i: number) => { const v = back(popT(t, r.t, 0.3)); const days = parseInt(r.val, 10); const isMin = r.val.includes('MIN'); const wpct = isMin ? 1.5 : days / 300 * 100;
        return (<div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 10, transform: `translateX(${(1 - v) * 260}px)`, opacity: popT(t, r.t, 0.12)}}>
          <FlagBox c={r.iso} h={44} />
          <div style={{fontFamily: 'Lilita', fontSize: 34, color: '#fff', width: 270}}>{r.name}</div>
          <div style={{flex: 1, height: 30, background: 'rgba(255,255,255,0.15)', borderRadius: 10, overflow: 'hidden'}}><div style={{width: `${wpct * clamp((t - r.t) / 0.5)}%`, height: '100%', background: isMin ? '#2a9d8f' : YEL}} /></div>
          <div style={{fontFamily: 'Fredoka', fontSize: 32, color: isMin ? '#7ee0d2' : YEL, width: 190, textAlign: 'right'}}>{r.val}</div>
        </div>); })}
    </div></div>);
};

const CrossCard: React.FC<{t: number}> = ({t}) => {
  const x = (T.cross || []).find((q: any) => t >= q.t0 && t < q.t1 + 0.3); if (!x) return null;
  const a = clamp((t - x.t0) / 0.3) * clamp((x.t1 + 0.3 - t) / 0.3); const u = back(popT(t, x.t0, 0.4));
  return (<div style={{position: 'absolute', left: 36, top: 30, opacity: a, transform: `translateX(${(1 - u) * -80}px)`}}>
    <div style={{display: 'inline-block', fontFamily: 'Lilita', fontSize: 30, color: '#fff', background: x.key === 'XWO' ? '#e63946' : '#2a9d8f', border: `3px solid ${INK}`, borderRadius: 10, padding: '2px 14px', transform: 'rotate(-2deg)'}}>{x.tag}</div>
    <div style={{marginTop: 10, background: 'rgba(13,35,56,0.92)', border: `4px solid ${YEL}`, borderRadius: 18, padding: '12px 20px', boxShadow: '0 6px 0 rgba(0,0,0,0.35)'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 46, color: '#fff', lineHeight: 1.05}}>{x.name}</div>
      <div style={{fontFamily: 'Fredoka', fontSize: 26, color: '#bfe8ff', marginTop: 4}}>{x.route}</div>
      <div style={{fontFamily: 'Fredoka', fontSize: 16, color: 'rgba(255,255,255,0.7)', marginTop: 6}}>Map: approximate route</div>
    </div></div>);
};

// ---------------- V4: inset lens for tiny countries (camera is capped, the country is drawn big and clean in a panel) ----------------
let OFF: HTMLCanvasElement | null = null;
const IX = 930, IY = 185, IW = 640, IH = 640;
const insetAt = (t: number) => {
  for (const o of T.ov) if (o.k === 'hookwalk' && o.ins && t >= (o.ins.m0 ?? o.ins.t0) && t < o.ins.t1 + 0.4) return {...o.ins, iso: o.c};
  for (const sc of T.scenes) if (sc.ins && t >= (sc.ins.m0 ?? sc.ins.t0) && t < sc.ins.t1 + 0.4) return {...sc.ins, iso: sc.iso};
  return null;
};
const drawInset = (x: CanvasRenderingContext2D, off: HTMLCanvasElement, ins: any, t: number) => {
  const a = clamp((t - ins.t0) / 0.6) * clamp((ins.t1 + 0.4 - t) / 0.4); if (a <= 0) return;
  const [mx, my, mw] = camAt(t); const ms = W / mw;
  const px = (ins.pc[0] - mx) * ms + W / 2, py = (ins.pc[1] - my) * ms + H / 2;
  const u = back(clamp((t - ins.t0) / 0.6)); const k = 0.88 + 0.12 * Math.min(1, u);
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a;
  // marker on the real map: where this country sits, linked to the lens
  const pulse = 1 + 0.12 * Math.sin(t * 5);
  x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 5; x.setLineDash([12, 12]); x.lineDashOffset = -t * 30; x.beginPath(); x.moveTo(px + 34, py); x.lineTo(IX, IY + IH / 2); x.stroke(); x.setLineDash([]);
  x.beginPath(); x.arc(px, py, 30 * pulse, 0, Math.PI * 2); x.lineWidth = 9; x.strokeStyle = '#0d2338'; x.stroke(); x.lineWidth = 5; x.strokeStyle = '#ffd23f'; x.stroke();
  // lens panel
  x.translate(IX + IW / 2, IY + IH / 2); x.scale(k, k); x.translate(-IX - IW / 2, -IY - IH / 2);
  x.shadowColor = 'rgba(0,0,0,0.4)'; x.shadowBlur = 30; x.shadowOffsetY = 12; x.fillStyle = '#e3e8ee'; x.beginPath(); x.roundRect(IX, IY, IW, IH, 40); x.fill(); x.shadowColor = 'transparent';
  x.save(); x.beginPath(); x.roundRect(IX, IY, IW, IH, 40); x.clip();
  x.drawImage(off, W / 2 - IW / 2, H / 2 - IH / 2, IW, IH, IX, IY, IW, IH); x.restore();
  x.lineJoin = 'round'; x.beginPath(); x.roundRect(IX, IY, IW, IH, 40); x.lineWidth = 16; x.strokeStyle = '#0d2338'; x.stroke(); x.lineWidth = 8; x.strokeStyle = '#ffffff'; x.stroke();
  const zf = Math.round(mw / ins.cam[2]); const lab = `ZOOM x${zf}`; x.font = '30px Lilita'; const tw = x.measureText(lab).width;
  x.fillStyle = '#ffd23f'; x.strokeStyle = '#0d2338'; x.lineWidth = 5; x.beginPath(); x.roundRect(IX + IW / 2 - tw / 2 - 18, IY - 24, tw + 36, 46, 14); x.fill(); x.stroke();
  x.fillStyle = '#0d2338'; x.textBaseline = 'middle'; x.fillText(lab, IX + IW / 2 - tw / 2, IY - 0);
  x.restore();
};

export const Walk: React.FC = () => {
  const frame = useCurrentFrame(); const t = frame / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return; const x = c.getContext('2d'); if (!x) return;
    const ins = insetAt(t);
    if (!ins) { drawMap(x, t); return; }
    drawMap(x, t, undefined, 'main');
    if (t < ins.t0) return;
    if (!OFF) { OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; }
    const ox = OFF.getContext('2d'); if (!ox) return;
    drawMap(ox, t, ins.cam, 'ins');
    drawInset(x, OFF, ins, t);
  }, [t]);
  return (<AbsoluteFill style={{background: '#1c5a9c'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <NameChip t={t} /><CaseCard t={t} /><TierBar t={t} /><Board t={t} /><Counter t={t} /><ResultCard t={t} /><Hook t={t} /><CrossCard t={t} /><RuleChip t={t} /><Recap t={t} /><ContCard t={t} />
  </AbsoluteFill>);
};
