// How Many Countries Does It Take to SURROUND X? — real-size country chain around a ring (no voice; text-driven)
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {PIECES} from './PolyWorld';
import {KOF, MAINCOL, IMG} from './HexWorld';
import {flagK, flagTrue, drawCover} from './flagfit';
import DIN from './hw/px_in.json';
import DID from './hw/px_id.json';

const vh = delayRender('px-va'); if (typeof Image !== 'undefined') { const im = new Image(); im.onload = () => { IMG['f-VA'] = im; continueRender(vh); }; im.onerror = () => continueRender(vh); im.src = staticFile('wflags/va.svg'); } else continueRender(vh);
const fh = delayRender('px-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Lilita', `url(${staticFile('lilita-ext.woff2')})`, {unicodeRange: 'U+0100-024F'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

const W = 1920, H = 1080;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eOut = (u: number) => 1 - Math.pow(1 - u, 3);
const back = (u: number) => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
const EASES = [(u: number) => ease(u), (u: number) => eOut(u), (u: number) => 1 - Math.pow(1 - u, 4), (u: number) => Math.sin((u * Math.PI) / 2), (u: number) => ease(u) * 0.6 + eOut(u) * 0.4];
const nf = (v: number) => Math.round(v).toLocaleString('en-US');
const flagSrc = (c: string) => staticFile(`wflags/${c.toLowerCase()}.svg`);
const F = {fontFamily: 'Lilita', letterSpacing: 0.5} as const;
const FR = {fontFamily: 'Fredoka', fontWeight: 700} as const;
const stroke = (c = '#111', w = 5) => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'} as any);

type Data = any;
const prep = (D: Data) => { if (!D._prep) { D._prep = true; D.EV.forEach((e: any, i: number) => { e.idx = i; e.k = KOF[e.c]; }); } return D; };
const roundAt = (D: Data, t: number) => { let r = -1, rt = 0; for (const x of D.ROUNDS) if (t >= x.t) { r = x.i; rt = x.t; } return {r, rt}; };
const camAt = (D: Data, f: number) => { const n = D.cam.length / 3; const i = Math.max(0, Math.min(n - 1, f)); return {cx: D.cam[i * 3], cy: D.cam[i * 3 + 1], z: D.cam[i * 3 + 2] / 1000}; };
let HOSTPATH: Record<string, Path2D> = {}; let HOSTB: Record<string, number[]> = {};
const hostPath = (D: Data) => {
  if (!HOSTPATH[D.host] && typeof Path2D !== 'undefined') {
    const p = new Path2D(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const k = KOF[D.host];
    PIECES.forEach((q) => { if (q.k === k && q.path) { p.addPath(q.path); x0 = Math.min(x0, q.bbox[0] / 4); y0 = Math.min(y0, q.bbox[1] / 4); x1 = Math.max(x1, q.bbox[2] / 4); y1 = Math.max(y1, q.bbox[3] / 4); } });
    HOSTPATH[D.host] = p; HOSTB[D.host] = [x0, y0, x1, y1];
  }
  return HOSTPATH[D.host];
};
const drawEyes = (ctx: CanvasRenderingContext2D, X: number, Y: number, r: number, t: number, seed: number, lookX: number, lookY: number, mood = 0) => {
  if (r < 3) return;
  const blink = ((t + seed * 3.7) % 4.3) < 0.11 ? 0.15 : 1;
  for (const sgn of [-1, 1]) {
    const ex = X + sgn * r * 0.95, ey = Y;
    ctx.beginPath(); ctx.ellipse(ex, ey, r * 0.72, r * 0.9 * blink, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * 0.16); ctx.strokeStyle = '#111'; ctx.stroke();
    if (blink > 0.5) { const pr = r * 0.36; ctx.beginPath(); ctx.arc(ex + lookX * r * 0.25, ey + lookY * r * 0.25, pr, 0, Math.PI * 2); ctx.fillStyle = '#111'; ctx.fill();
      ctx.beginPath(); ctx.arc(ex + lookX * r * 0.25 - pr * 0.35, ey + lookY * r * 0.25 - pr * 0.4, pr * 0.32, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); }
    if (mood > 0) { ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.5, r * 0.18); ctx.beginPath(); ctx.moveTo(ex - sgn * r * 0.6, ey - r * (1.05 + 0.2 * mood)); ctx.lineTo(ex + sgn * r * 0.4, ey - r * (1.05 + 0.4 * mood)); ctx.stroke(); }
  }
};


// ---------- pixel strip (buffer(country) - country, clipped square pixels) ----------
const lineAt = (D: Data, s: number) => { const l = D.line, n = l.n; const u = (((s / l.L) % 1) + 1) % 1 * n; const i = Math.floor(u) % n, j = (i + 1) % n, f = u - Math.floor(u);
  return [l.C[i * 2] * (1 - f) + l.C[j * 2] * f, l.C[i * 2 + 1] * (1 - f) + l.C[j * 2 + 1] * f, l.N[i * 2] * (1 - f) + l.N[j * 2] * f, l.N[i * 2 + 1] * (1 - f) + l.N[j * 2 + 1] * f]; };
const addPoly = (p: Path2D, q: number[]) => { p.moveTo(q[0], q[1]); for (let j = 2; j < q.length; j += 2) p.lineTo(q[j], q[j + 1]); p.closePath(); };
const LP = (D: Data) => { const l = D.line; if (!l._B) { l._B = new Path2D(); for (const g of l.B) for (const r of g) addPoly(l._B, r); l._E = new Path2D(); addPoly(l._E, l.E); l._ch = l.ch.map((c: number[][]) => { const p = new Path2D(); for (const q of c) addPoly(p, q); return p; }); } return l; };
const flagData = new Map<string, {w: number; h: number; d: Uint8ClampedArray}>();
const flagPx = (k: string, w: number, h: number) => { const key = k + '_' + w + '_' + h; let r = flagData.get(key); if (!r) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', {willReadFrequently: true})!; const im = flagTrue(k) as any; if (im) x.drawImage(im, 0, 0, w, h); else { x.fillStyle = '#999'; x.fillRect(0, 0, w, h); } r = {w, h, d: x.getImageData(0, 0, w, h).data}; flagData.set(key, r); } return r; };
const hx2 = (r: number, g: number, b: number) => '#' + ((1 << 24) + (Math.round(r) << 16) + (Math.round(g) << 8) + Math.round(b)).toString(16).slice(1);
const mixc = (a: number[], b: number[], u: number) => hx2(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
// dominant colour of a block (keeps flag colours crisp instead of averaging them to mud)
const dominant = (f: {w: number; d: Uint8ClampedArray}, x0: number, y0: number, w: number, h: number) => { const m = new Map<number, number[]>(); let best: number[] = [0, 0, 0, 0];
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const i = (y * f.w + x) * 4; const k = (f.d[i] >> 5) * 64 + (f.d[i + 1] >> 5) * 8 + (f.d[i + 2] >> 5); let v = m.get(k); if (!v) { v = [0, 0, 0, 0]; m.set(k, v); } v[0] += f.d[i]; v[1] += f.d[i + 1]; v[2] += f.d[i + 2]; v[3]++; if (v[3] > best[3]) best = v; }
  return [best[0] / best[3], best[1] / best[3], best[2] / best[3]]; };
// stepwise downscale so small emblems stay smooth
const small = (im: any) => { if (!im) return im; let c = im; while (c.width > 220) { const n = document.createElement('canvas'); n.width = Math.round(c.width / 2); n.height = Math.round(c.height / 2); const x = n.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height); c = n; } return c; };
const build = (D: Data, e: any) => {
  if (e._b) return e._b; const N = e.cel.length as number; const im: any = flagTrue(e.c); const iw = im ? im.width : 3, ih = im ? im.height : 2; const FW = 120, FH = 80; const f = flagPx(e.c, FW, FH);
  const cd: number[][] = []; const paths = new Map<string, Path2D>(); const grid = new Path2D(); const seg = new Path2D(); for (const q of e.seg) addPoly(seg, q); const cp: Path2D[] = [];
  for (let q = 0; q < N; q++) { const x = Math.round(clamp(e.uv[q * 2] * FW - 6, 0, FW - 12)), y = Math.round(clamp(e.uv[q * 2 + 1] * FH - 7, 0, FH - 14)); const col = dominant(f, x, y, 12, 14); cd.push(col); const h = hx2(col[0], col[1], col[2]); let p = paths.get(h); if (!p) { p = new Path2D(); paths.set(h, p); } addPoly(p, e.cel[q]); addPoly(grid, e.cel[q]); const o = new Path2D(); addPoly(o, e.cel[q]); cp.push(o); }
  const w = e.sb[2] - e.sb[0], h = e.sb[3] - e.sb[1]; const sc = Math.max(w / iw, h / ih); const F2 = flagPx(e.c, 300, Math.max(2, Math.round(300 * ih / iw)));
  const sx = (e.sb[0] + e.sb[2]) / 2 - iw * sc / 2, sy = (e.sb[1] + e.sb[3]) / 2 - ih * sc / 2; const src: number[][] = new Array(N);
  for (let q = 0; q < N; q++) { const X = clamp((e.px[q * 2] - sx) / (iw * sc), 0, 0.999), Y = clamp((e.px[q * 2 + 1] - sy) / (ih * sc), 0, 0.999); const i = (Math.floor(Y * F2.h) * F2.w + Math.floor(X * F2.w)) * 4; src[q] = [F2.d[i], F2.d[i + 1], F2.d[i + 2]]; }
  const sil = new Path2D(); for (const q of e.S) addPoly(sil, q);
  e._b = {N, cd, paths, grid, seg, cp, src, sil, sil2: src.map((c) => hx2(c[0], c[1], c[2])), im: small(im)}; return e._b;
};
const relT = (e: any, q: number) => e.tb + (e.te - e.fl - e.tb) * clamp(e.rel[q] * 0.97 + 0.03 * hash(q * 7 + e.idx));
// true-proportion flags printed on the placed pixels (background keeps the pixel colours)
const drawFlags = (ctx: CanvasRenderingContext2D, e: any, b: any, z: number, al: number) => { if (al <= 0 || !b.im) return; ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.clip(b.seg); ctx.globalAlpha *= al; for (const [x, y, an, w, h] of e.flg) { ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.drawImage(b.im, -w / 2, -h / 2, w, h); ctx.restore(); } ctx.restore(); };
const covOf = (e: any, t: number) => clamp((t - e.tb - e.fl) / Math.max(0.05, e.te - e.fl - e.tb));
const roundCov = (D: Data, t: number) => {
  const {r} = roundAt(D, t); let cnt = 0, km = 0; let cur: any = null;
  for (const e of D.EV) { if (e.r !== r || t < e.t) continue; cur = e; if (t >= e.tb + e.fl) { const u = covOf(e, t); km = Math.max(km, e.s0 + (e.s1 - e.s0) * u); cnt = u >= 1 ? e.cnt : Math.max(cnt, e.cnt - 1); } }
  return {r, cnt, km, cur};
};
const drawWorld = (ctx: CanvasRenderingContext2D, D: Data, f: number, t: number, TH?: any) => {
  const cam = TH ? {cx: TH.cx, cy: TH.cy, z: TH.z} : camAt(D, f); const z = cam.z; const ox = W / 2 - cam.cx * z, oy = H / 2 - cam.cy * z;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5fb0e6'); g.addColorStop(1, '#3f93d4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(z, 0, 0, z, ox, oy);
  const vx0 = cam.cx - W / 2 / z, vx1 = cam.cx + W / 2 / z, vy0 = cam.cy - H / 2 / z, vy1 = cam.cy + H / 2 / z;
  for (const p of PIECES) { if (!p.path) continue; const b = p.bbox; if (b[2] / 4 < vx0 || b[0] / 4 > vx1 || b[3] / 4 < vy0 || b[1] / 4 > vy1) continue; ctx.fillStyle = '#f3ead2'; ctx.fill(p.path); ctx.lineWidth = 1.1 / z; ctx.strokeStyle = '#c4b590'; ctx.stroke(p.path); }
  const HP = hostPath(D); const hb = HOSTB[D.host]; const fl = flagK(KOF[D.host]); const ln = LP(D); const tw = ln.T as number; const RLm = ln.L as number;
  const {r, rt} = roundAt(D, t); const st = roundCov(D, t); const fadeOld = clamp((t - rt) / 0.6);
  const vis = D.EV.filter((e: any) => (e.r === r && t >= e.t) || (e.r === r - 1 && fadeOld < 1));
  if (ln.isl) { ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fill(ln._E); }
  // empty strip glued to the border
  const dU = ease(clamp((t - 0.6) / 3.2)) * ln.ch.length; if (dU > 0) { if (dU >= ln.ch.length) { ctx.fillStyle = '#dbe9f5'; ctx.fill(ln._B, 'evenodd'); ctx.lineWidth = 2.5 / z; ctx.strokeStyle = 'rgba(20,40,70,0.6)'; ctx.stroke(ln._B); } else for (let i = 0; i < dU; i++) { ctx.fillStyle = '#dbe9f5'; ctx.strokeStyle = '#dbe9f5'; ctx.lineWidth = 0.6 / z; ctx.fill(ln._ch[i]); ctx.stroke(ln._ch[i]); } }
  // --- placed pixels ---
  for (const e of vis) {
    if (t < e.tb + e.fl * 0.9) continue; const b = build(D, e); ctx.globalAlpha = e.r === r ? 1 : 1 - fadeOld;
    if (t >= e.te + 0.2) { for (const [c, p] of b.paths) { ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = 0.8 / z; ctx.fill(p); ctx.stroke(p); } drawFlags(ctx, e, b, z, clamp((t - e.te - 0.2) / 0.3)); ctx.lineWidth = 1 / z; ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.stroke(b.grid); ctx.lineWidth = 2.6 / z; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.stroke(b.seg); }
    else for (let q = 0; q < b.N; q++) { const la = relT(e, q) + e.fl; if (t < la) continue; const w = clamp(1 - (t - la) / 0.2) * 0.7; const c = mixc(b.cd[q], [255, 255, 255], w); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = 0.8 / z; ctx.fill(b.cp[q]); ctx.stroke(b.cp[q]); ctx.lineWidth = 1 / z; ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.stroke(b.cp[q]); }
    ctx.globalAlpha = 1;
  }
  const CH = ln._ch as Path2D[]; const nC = CH.length; const glow = (i: number, c: string) => { ctx.fillStyle = c; ctx.fill(CH[i]); };
  // --- missing gap when a round fails ---
  const fail = D.CARDS.find((c: any) => c.k === 'fail' && t >= c.t0 - 0.05 && t < c.t1); let gap: any = null;
  if (fail) { const a = st.km / D.ringL; const pu = 0.6 + 0.2 * Math.sin((t - fail.t0) * 7); const u = clamp((t - fail.t0) / 0.3) * clamp((fail.t1 - t) / 0.3); for (let i = Math.ceil(a * nC); i < nC; i++) glow(i, `rgba(229,57,53,${pu * u})`); gap = {s: (a + 1) / 2 * RLm, km: D.ringL - st.km, u}; }
  // --- light wave when the ring closes ---
  const clo = vis.find((e: any) => e.closer && e.r === r && t >= e.te && t < e.te + 1.9);
  if (clo) { const h = (t - clo.te) / 1.5 * nC; for (let i = 0; i < nC; i++) { const d = h - i; if (d >= 0 && d < nC * 0.16) glow(i, `rgba(255,250,200,${0.85 * (1 - d / (nC * 0.16))})`); } const v = clamp(1 - Math.abs(t - clo.te - 1.6) / 0.3); if (v > 0) { ctx.fillStyle = `rgba(255,255,255,${0.6 * v})`; ctx.fill(ln._B, 'evenodd'); } }
  // host on top: the inner edge of the strip IS its border
  ctx.save(); ctx.clip(HP); if (fl) drawCover(ctx, fl, hb[0], hb[1], hb[2] - hb[0], hb[3] - hb[1]); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(hb[0], hb[1], hb[2] - hb[0], hb[3] - hb[1]); ctx.restore();
  ctx.lineJoin = 'round'; ctx.lineWidth = (ln.isl ? 1.8 : 3) / z; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(HP); if (ln.isl) { ctx.lineWidth = 2.6 / z; ctx.stroke(ln._E); }
  // --- staged silhouettes and flying pixels ---
  for (const e of vis) {
    if (e.r !== r || t >= e.te + 0.05) continue; const b = build(D, e); const pop = back(clamp((t - e.t) / 0.32)); const br = clamp((t - e.tb + 0.14) / 0.18);
    if (br < 1) { ctx.save(); ctx.translate(e.rc[0], e.rc[1]); ctx.scale(pop, pop); ctx.translate(-e.rc[0], -e.rc[1]); ctx.globalAlpha = 1;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = MAINCOL[e.k] || '#999'; ctx.fill(b.sil); ctx.restore();
      ctx.save(); ctx.clip(b.sil); const fe = flagTrue(e.c); if (fe) drawCover(ctx, fe, e.sb[0], e.sb[1], e.sb[2] - e.sb[0], e.sb[3] - e.sb[1]); ctx.restore();
      ctx.lineJoin = 'round'; ctx.lineWidth = 3 / z; ctx.strokeStyle = '#fff'; ctx.stroke(b.sil); ctx.lineWidth = 1.4 / z; ctx.strokeStyle = '#111'; ctx.stroke(b.sil); ctx.restore(); }
    if (br > 0) { const ss = e.ss;
      for (let q = 0; q < b.N; q++) { const tr = relT(e, q); const u = clamp((t - tr) / e.fl); if (u >= 1) continue; const x0 = e.px[q * 2], y0 = e.px[q * 2 + 1];
        if (u <= 0) { ctx.globalAlpha = br; ctx.fillStyle = b.sil2[q]; ctx.fillRect(x0 - ss * 0.5, y0 - ss * 0.5, ss, ss); if (ss * z > 4) { ctx.lineWidth = 0.8 / z; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.strokeRect(x0 - ss * 0.5, y0 - ss * 0.5, ss, ss); } ctx.globalAlpha = 1; continue; }
        const k = u * u * (3 - 2 * u); const x1 = e.cc[q * 2], y1 = e.cc[q * 2 + 1]; const d = Math.hypot(x1 - x0, y1 - y0); const arc = Math.sin(Math.PI * u) * clamp(d * 0.22, 12 / z, 90 / z) * (0.75 + 0.5 * hash(q + e.idx * 31));
        const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - arc; const s = (ss + (e.ca[q] - ss) * k) * (1 + 0.25 * Math.sin(Math.PI * u)); const an = Math.sin(Math.PI * k) * (hash(q * 3 + 1) - 0.5) * 1.6; const c = Math.cos(an), sn = Math.sin(an);
        const w = s / 2; ctx.beginPath(); ctx.moveTo(x - w * c + w * sn, y - w * sn - w * c); ctx.lineTo(x + w * c + w * sn, y + w * sn - w * c); ctx.lineTo(x + w * c - w * sn, y + w * sn + w * c); ctx.lineTo(x - w * c - w * sn, y - w * sn + w * c); ctx.closePath();
        ctx.fillStyle = mixc(b.src[q], b.cd[q], k); ctx.fill(); ctx.lineWidth = 1 / z; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.stroke(); } }
  }
  // ---------- overlays (screen space, same transform) ----------
  ctx.setTransform(1, 0, 0, 1, 0, 0); const S = (x: number, y: number) => [x * z + ox, y * z + oy];
  const [fx, fy] = S(D.face[0], D.face[1]); const fr = TH ? TH.face : clamp(z * 7, 14, 40); const pct = st.km / D.ringL; const scared = pct > 0.75 ? 1 : 0;
  const look = st.cur ? (() => { const [qx, qy] = S(st.cur.rc[0], st.cur.rc[1]); const d = Math.hypot(qx - fx, qy - fy) || 1; return [(qx - fx) / d, (qy - fy) / d]; })() : [0, 0];
  ctx.fillStyle = 'rgba(255,110,140,0.45)'; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + sgn * fr * 1.9, fy + fr, fr * 0.45, fr * 0.25, 0, 0, Math.PI * 2); ctx.fill(); }
  drawEyes(ctx, fx, fy, fr, t, 0.3, look[0], look[1], scared); ctx.lineCap = 'round'; ctx.strokeStyle = '#111'; ctx.lineWidth = Math.max(2, fr * 0.16);
  if (scared) { ctx.beginPath(); ctx.ellipse(fx, fy + fr * 1.45, fr * 0.3, fr * 0.38, 0, 0, Math.PI * 2); ctx.fillStyle = '#5a1010'; ctx.fill(); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(fx, fy + fr * 1.05, fr * 0.4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  // names and faces on the strip (follow a smoothed centre line so the text never shakes)
  const labs = vis.filter((e: any) => e.r === r && e.lab && t >= e.te + 0.05); const nR = D.EV.filter((e: any) => e.r === r).length;
  for (const e of vis) { if (t < e.te + 0.05) continue; const a = clamp((t - e.te - 0.05) / 0.25) * (e.r === r ? 1 : 1 - fadeOld); ctx.globalAlpha = a;
    if (e.gl.length) { const fs = e.fs * z; ctx.font = `${fs}px Lilita`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; for (const pass of [0, 1]) for (const [ch, x, y, an] of e.gl) { const [X, Y] = S(x, y); ctx.save(); ctx.translate(X, Y); ctx.rotate(an); if (!pass) { ctx.lineWidth = fs * 0.27; ctx.strokeStyle = '#111'; ctx.strokeText(ch, 0, 0); } else { ctx.fillStyle = '#fff'; ctx.fillText(ch, 0, 0); } ctx.restore(); } }
    if (e.eye) { const [X, Y] = S(e.eye[0], e.eye[1]); ctx.save(); ctx.translate(X, Y); ctx.rotate(e.eye[2]); drawEyes(ctx, 0, 0, tw * z * 0.25, t, hash(e.idx), 0, 0); ctx.restore(); }
    if (!fail && e.lab && e.r === r && (e.s1m - e.s0m) * z > 26) { const age = labs.length - 1 - labs.indexOf(e); const la = nR <= 10 ? 1 : age < 1 && !vis.some((q: any) => q.r === r && t < q.tb + 0.1) ? 1 : 0; if (la) { const l = lineAt(D, (e.s0m + e.s1m) / 2); const [X0, Y0] = S(l[0] + l[2] * 1.15, l[1] + l[3] * 1.15); const nn = Math.hypot(l[2], l[3]) || 1; const nx = l[2] / nn, ny = l[3] / nn; ctx.font = '21px Lilita'; const txt = e.n.toUpperCase(); const w = ctx.measureText(txt).width; const X = X0 + nx * (w / 2 + 10), Y = Y0 + ny * 18; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#111'; ctx.strokeText(txt, X, Y); ctx.fillStyle = '#fff'; ctx.fillText(txt, X, Y); } }
    ctx.globalAlpha = 1; }
  // staged country: face, name, ruler with km
  for (const e of vis) { if (e.r !== r || t >= e.tb + 0.12) continue; const pop = back(clamp((t - e.t) / 0.32)); const a = 1 - clamp((t - e.tb + 0.08) / 0.2); const [X, Y] = S(e.rc[0], e.rc[1]); ctx.globalAlpha = a; const er = clamp(e.es * z, 0, 24) * pop; if (er > 3) drawEyes(ctx, X, Y, er, t, hash(e.idx), 0.3, 0.3);
    const ru = eOut(clamp((t - e.t - 0.18) / Math.min(0.55, (e.tb - e.t) * 0.55))); const [ax, ay] = S(e.rul[0], e.rul[1]), [bx, by] = S(e.rul[2], e.rul[3]); 
    const pl = (s: string, x: number, y: number, fs: number, col: string) => { ctx.font = `${fs}px Lilita`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.24; ctx.strokeStyle = '#111'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); };
    if (ru > 0) { const ex = ax + (bx - ax) * ru, ey = ay + (by - ay) * ru; const L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L; const line = (w: number, c: string) => { ctx.lineCap = 'round'; ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); for (const [px, py, h] of [[ax, ay, 13], [ex, ey, 13]] as number[][]) { ctx.moveTo(px - nx * h, py - ny * h); ctx.lineTo(px + nx * h, py + ny * h); } if (L > 60) for (let i = 1; i < 10; i++) if (i / 10 < ru) { const px = ax + (bx - ax) * i / 10, py = ay + (by - ay) * i / 10; ctx.moveTo(px - nx * 6, py - ny * 6); ctx.lineTo(px + nx * 6, py + ny * 6); } ctx.stroke(); }; line(9, '#111'); line(4, '#ffd23f'); }
    const by2 = (e.sb[3] - e.sb[1]) * z / 2; const LY = Y + Math.max(er * 1.5 + 22, Math.min(by2 + 24, 150)); pl(e.n.toUpperCase(), X, LY, 32 * pop, '#fff'); pl(`${e.L < 1 ? '<1' : nf(e.L * ru)} km`, X, LY + 32, 30 * pop, '#ffd23f'); if (e.zoom > 1) pl(`ZOOM ×${e.zoom}`, X, Y - by2 - 26, 20, '#7fd3ff'); ctx.globalAlpha = 1; }
  if (gap) { ctx.font = '46px Lilita'; const gw = ctx.measureText(`${nf(gap.km)} km MISSING`).width + 44; let x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let q = 0; q < ln.E.length; q += 2) { x1 = Math.max(x1, ln.E[q]); y0 = Math.min(y0, ln.E[q + 1]); y1 = Math.max(y1, ln.E[q + 1]); } const rx = (x1 + tw) * z + ox, by = (y1 + tw) * z + oy; const side = rx + gw + 40 < W; const X = side ? rx + 20 + gw / 2 : clamp(fx, gw / 2 + 20, W - gw / 2 - 20), Y = side ? clamp(((y0 + y1) / 2) * z + oy + 60, 360, H - 160) : Math.min(by + 60, H - 60); ctx.globalAlpha = gap.u; ctx.font = '46px Lilita'; const s = `${nf(gap.km)} km MISSING`; const w = ctx.measureText(s).width + 44; ctx.beginPath(); (ctx as any).roundRect(X - w / 2, Y - 36, w, 72, 16); ctx.fillStyle = '#e53935'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, X, Y + 2); ctx.globalAlpha = 1; }
  if (TH) return;
  for (const b of D.BUB) { if (t < b.t0 || t >= b.t1) continue; const u = back(clamp((t - b.t0) / 0.3)); const o = 1 - clamp((t - b.t1 + 0.25) / 0.25); if (b.ev < 0) { drawBubble(ctx, fx, fy - fr * 1.6, b.txt, u, o, true); continue; }
    const p = S(D.EV[b.ev].rc[0], D.EV[b.ev].rc[1]); drawFree(ctx, p[0] + b.ox, p[1] + b.oy, p[0] + b.tx, p[1] + b.ty, b.txt, u, o); }
};
const drawBubble = (ctx: CanvasRenderingContext2D, X: number, Y: number, txt: string, u: number, o: number, host: boolean) => {
  ctx.save(); ctx.font = '34px Fredoka'; ctx.font = '700 34px Fredoka';
  const words = txt.split(' '); const lines: string[] = []; let cur = '';
  for (const w of words) { const s = cur ? cur + ' ' + w : w; if (ctx.measureText(s).width > 420 && cur) { lines.push(cur); cur = w; } else cur = s; }
  if (cur) lines.push(cur);
  const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 44; const bh = lines.length * 40 + 26;
  // keep bubble on screen
  let bx = X - bw / 2, by = Y - 34 - bh;
  bx = clamp(bx, 20, W - bw - 20); by = clamp(by, 150, H - bh - 140);
  const tx = clamp(X, bx + 24, bx + bw - 24);
  ctx.globalAlpha = o; ctx.translate(tx, by + bh); ctx.scale(u, u); ctx.translate(-tx, -(by + bh));
  ctx.beginPath(); const rr = 22;
  ctx.moveTo(bx + rr, by); ctx.lineTo(bx + bw - rr, by); ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + rr); ctx.lineTo(bx + bw, by + bh - rr); ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - rr, by + bh);
  ctx.lineTo(tx + 16, by + bh); ctx.lineTo(clamp(X, tx - 40, tx + 40), Math.min(Y, by + bh + 34)); ctx.lineTo(tx - 12, by + bh);
  ctx.lineTo(bx + rr, by + bh); ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - rr); ctx.lineTo(bx, by + rr); ctx.quadraticCurveTo(bx, by, bx + rr, by); ctx.closePath();
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.save(); ctx.translate(0, 6); ctx.fill(); ctx.restore();
  ctx.fillStyle = host ? '#fff3c4' : '#ffffff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#111'; ctx.stroke();
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, by + 13 + 20 + i * 40));
  ctx.restore();
};
// speech bubble at a precomputed free spot; the tail points at the country
const drawFree = (ctx: CanvasRenderingContext2D, CX: number, CY: number, tx: number, ty: number, txt: string, u: number, o: number) => {
  ctx.save(); ctx.font = '700 34px Fredoka'; const lines: string[] = []; let cur = '';
  for (const w of txt.split(' ')) { const s = cur ? cur + ' ' + w : w; if (ctx.measureText(s).width > 420 && cur) { lines.push(cur); cur = w; } else cur = s; } if (cur) lines.push(cur);
  const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 44, bh = lines.length * 40 + 26; const bx = clamp(CX - bw / 2, 20, W - bw - 20), by = clamp(CY - bh / 2, 90, H - bh - 20); const cx = bx + bw / 2, cy = by + bh / 2;
  const L = Math.hypot(tx - cx, ty - cy) || 1; const nx = -(ty - cy) / L * 17, ny = (tx - cx) / L * 17; const Lm = Math.min(L, Math.min(bw / 2 / Math.max(0.01, Math.abs(tx - cx) / L), bh / 2 / Math.max(0.01, Math.abs(ty - cy) / L)) + 240); const ex = cx + (tx - cx) / L * Lm, ey = cy + (ty - cy) / L * Lm;
  ctx.globalAlpha = o; ctx.translate(cx, cy); ctx.scale(u, u); ctx.translate(-cx, -cy); const box = new Path2D(); (box as any).roundRect(bx, by, bw, bh, 22); const tail = new Path2D(); tail.moveTo(cx + nx, cy + ny); tail.lineTo(ex, ey); tail.lineTo(cx - nx, cy - ny); tail.closePath();
  ctx.save(); ctx.translate(0, 6); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fill(box); ctx.restore(); ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.stroke(tail); ctx.stroke(box); ctx.fillStyle = '#fff'; ctx.fill(box); ctx.fill(tail);
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, cx, by + 33 + i * 40)); ctx.restore();
};
const MapCanvas: React.FC<{D: Data; f: number; t: number; TH?: any}> = ({D, f, t, TH}) => { const ref = useRef<HTMLCanvasElement>(null); useLayoutEffect(() => { const c = ref.current; if (c) drawWorld(c.getContext('2d')!, D, f, t, TH); }); return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />; };

// ---------- HUD ----------
const box = {borderRadius: 14, background: '#fff', border: '4px solid #111', boxShadow: '0 5px 0 #111'} as const;
const Hud: React.FC<{D: Data; t: number}> = ({D, t}) => {
  const rd0 = D.ROUNDS[0]; if (t < rd0.t - 0.3) return null;
  const end = D.CARDS.find((c: any) => c.k === 'answer'); if (end && t >= end.t0) return null;
  const st = roundCov(D, t); const rd = D.ROUNDS.find((x: any) => x.i === st.r);
  const pct = Math.min(100, (st.km / D.ringL) * 100); const closed = pct >= 99.99;
  const o = clamp((t - rd0.t + 0.3) / 0.4);
  const cur = st.cur && t < st.cur.te + 1.2 ? st.cur : null; const curU = cur ? back(clamp((t - cur.t) / 0.35)) : 0;
  const queue = D.EV.filter((e: any) => e.r === st.r && e.t > t).slice(0, 4);
  const last = D.EV.filter((e: any) => e.r === st.r && e.te <= t).pop(); const pulse = last && t < last.te + 0.25 ? 1 + 0.14 * Math.sin(((t - last.te) / 0.25) * Math.PI) : 1;
  const barCol = closed ? '#2fae3a' : pct > 90 ? '#ff9800' : '#ffd23f';
  return (
    <AbsoluteFill style={{opacity: o}}>
      {rd && <div style={{position: 'absolute', left: 22, top: 20, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', ...box}}>
        <span style={{...F, fontSize: 24, color: '#fff', background: '#1e63d6', padding: '2px 10px', borderRadius: 8}}>{rd.title}</span>
        <span style={{...F, fontSize: 28, color: '#111'}}>{rd.sub}</span></div>}
      <div style={{position: 'absolute', right: 22, top: 20, width: 420, padding: '10px 16px 12px', ...box}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 8}}><Img src={flagSrc(D.host)} style={{width: 42, height: 28, objectFit: 'cover', border: '2px solid #111', borderRadius: 4}} /><div style={{...F, fontSize: 24, color: '#111', lineHeight: 1}}>AROUND {D.facts.name}<br /><span style={{fontSize: 18, color: '#666'}}>COUNTRIES USED</span></div></div>
          <div style={{...F, fontSize: 58, lineHeight: 0.9, color: '#111', transform: `scale(${pulse})`}}>{st.cnt}</div>
        </div>
        <div style={{position: 'relative', height: 30, marginTop: 8, borderRadius: 9, background: '#e9e9e9', border: '3px solid #111', overflow: 'hidden'}}>
          <div style={{width: `${pct}%`, height: '100%', background: barCol}} />
          <div style={{position: 'absolute', inset: 0, textAlign: 'center', ...F, fontSize: 21, lineHeight: '25px', color: '#111'}}>{closed ? 'RING CLOSED!' : `${pct < 10 ? pct.toFixed(2) : pct.toFixed(1)}% SURROUNDED`}</div>
        </div>
        <div style={{...FR, fontSize: 17, color: '#444', marginTop: 5, textAlign: 'center'}}>{nf(Math.min(st.km, D.ringL))} / {nf(D.ringL)} km of ring</div>
      </div>
      {cur && <div style={{position: 'absolute', left: 22, bottom: 22, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', ...box, background: '#fff7d6', transform: `scale(${curU})`, transformOrigin: 'left bottom'}}>
        <Img src={flagSrc(cur.c)} style={{width: 72, height: 48, objectFit: 'cover', border: '3px solid #111', borderRadius: 5}} />
        <div><div style={{...F, fontSize: cur.n.length > 16 ? 26 : 32, color: '#111', lineHeight: 1}}>{cur.n.toUpperCase()}</div>
          <div style={{...FR, fontSize: 20, color: '#444'}}>{cur.L < 1 ? '<1' : nf(cur.L)} km long</div></div>
        <div style={{...F, fontSize: 26, color: '#fff', background: '#1e63d6', borderRadius: 10, padding: '4px 10px', border: '3px solid #111'}}>+{((cur.L / D.ringL) * 100).toFixed(cur.L / D.ringL < 0.01 ? 2 : 1)}%</div>
      </div>}
      {queue.length > 0 && <div style={{position: 'absolute', right: 22, bottom: 22, display: 'flex', gap: 10, padding: '8px 12px', ...box, alignItems: 'center'}}>
        <span style={{...F, fontSize: 18, color: '#777'}}>NEXT</span>
        {queue.map((e: any, i: number) => <Img key={e.idx} src={flagSrc(e.c)} style={{width: 54 - i * 6, height: 36 - i * 4, objectFit: 'cover', border: '2px solid #111', borderRadius: 4, opacity: 1 - i * 0.15}} />)}
      </div>}
    </AbsoluteFill>
  );
};

// ---------- cards ----------
const Panel: React.FC<{top: number; u: number; o: number; children: React.ReactNode; bg?: string; rot?: number; w?: number}> = ({top, u, o, children, bg = '#fff', rot = 0, w}) => (
  <div style={{position: 'absolute', top, left: '50%', opacity: o, transform: `translateX(-50%) rotate(${rot}deg) scale(${u})`, padding: '16px 36px 20px', borderRadius: 20, background: bg, border: '6px solid #111', boxShadow: '0 9px 0 #111', textAlign: 'center', width: w, whiteSpace: w ? undefined : 'nowrap'}}>{children}</div>);
const Dim: React.FC<{a: number}> = ({a}) => <AbsoluteFill style={{background: `rgba(15,25,45,${a})`}} />;
const Cards: React.FC<{D: Data; t: number}> = ({D, t}) => {
  const out: React.ReactNode[] = [];
  const HN = D.facts.name as string;
  for (const c of D.CARDS as any[]) {
    if (t < c.t0 || t >= c.t1) continue;
    const u = back(clamp((t - c.t0) / 0.35)); const o = 1 - clamp((t - c.t1 + 0.3) / 0.3); const key = c.k + c.t0;
    const g = (d: number) => back(clamp((t - c.t0 - d) / 0.35));
    if (c.k === 'title') out.push(<AbsoluteFill key={key} style={{opacity: o}}><div style={{position: 'absolute', top: 110, width: '100%', textAlign: 'center'}}>
      <div style={{...F, fontSize: 84, color: '#fff', ...stroke('#111', 12), transform: `scale(${u})`}}>HOW MANY COUNTRIES DOES IT TAKE</div>
      <div style={{...F, fontSize: 128, color: '#ffd23f', ...stroke('#111', 14), transform: `scale(${g(0.25)})`}}>TO SURROUND {HN}?</div></div></AbsoluteFill>);
    if (c.k === 'facts') out.push(<AbsoluteFill key={key}><Panel top={90} u={u} o={o}>
      <div style={{...F, fontSize: 40, color: '#1e63d6'}}>{HN}'S EDGE</div>
      <div style={{display: 'flex', gap: 26, marginTop: 6}}>{c.lines.map((l: string[], i: number) => <div key={i} style={{transform: `scale(${g(0.3 + i * 0.45)})`, padding: '6px 18px', borderRadius: 14, background: i === c.lines.length - 1 ? '#ffd23f' : '#eef4ff', border: '4px solid #111'}}>
        <div style={{...F, fontSize: 26, color: '#555'}}>{l[0]}</div><div style={{...F, fontSize: 52, color: '#111', lineHeight: 1}}>{l[1]}</div></div>)}</div>
      <div style={{...FR, fontSize: 18, color: '#777', marginTop: 8}}>Source: {c.src}</div></Panel></AbsoluteFill>);
    if (c.k === 'rule' || c.k === 'fact') out.push(<AbsoluteFill key={key}><Panel top={c.k === 'rule' ? 90 : 130} u={u} o={o} bg={c.k === 'fact' ? '#ffd23f' : '#fff'} rot={c.k === 'fact' ? -1.5 : 0} w={1100}>
      <div style={{...F, fontSize: 44, color: c.k === 'fact' ? '#111' : '#e53935'}}>{c.a}</div>
      <div style={{...F, fontSize: 42, color: '#111', lineHeight: 1.15}}>{c.b}</div>
      <div style={{...F, fontSize: 42, color: c.k === 'fact' ? '#1e63d6' : '#2f8f2f', lineHeight: 1.15}}>{c.c}</div></Panel></AbsoluteFill>);
    if (c.k === 'guess') out.push(<AbsoluteFill key={key}><Panel top={100} u={u} o={o} bg="#ffd23f" rot={-2}>
      <div style={{...F, fontSize: 60, color: '#111'}}>HOW MANY? GUESS NOW!</div>
      <div style={{...F, fontSize: 34, color: '#111'}}>WRITE YOUR NUMBER IN THE COMMENTS · WE CHECK AT THE END</div></Panel></AbsoluteFill>);
    if (c.k === 'round') out.push(<AbsoluteFill key={key}><Panel top={380} u={u} o={o}>
      <div style={{...F, fontSize: 40, color: '#1e63d6'}}>{c.a}</div><div style={{...F, fontSize: 82, color: '#111', lineHeight: 1}}>{c.b}</div></Panel></AbsoluteFill>);
    if (c.k === 'fail') { const bs = (c.b as string).split(' · '); out.push(<div key={key} style={{position: 'absolute', left: 22, top: D.host === 'ID' ? 700 : 110, width: D.host === 'ID' ? 430 : 500, opacity: o, transform: `rotate(-2deg) scale(${u})`, transformOrigin: 'left top', padding: '14px 18px 18px', borderRadius: 20, background: '#fff', border: '6px solid #111', boxShadow: '0 9px 0 #111', textAlign: 'center'}}>
      <div style={{...F, fontSize: Math.min(110, (D.host === 'ID' ? 640 : 780) / (c.a as string).length), color: '#e53935', lineHeight: 1.05, ...stroke('#111', 4)}}>{c.a}</div>{bs.map((q, i) => <div key={i} style={{...F, fontSize: Math.min(36, (D.host === 'ID' ? 800 : 950) / q.length), color: '#111', lineHeight: 1.2}}>{q}</div>)}</div>); }
    if (c.k === 'duel') { const win = c.la >= c.lb ? 0 : 1; const rv = clamp((t - c.t0 - 1.2) / 1.3); const sh = t > c.t0 + 2.6; const mx = Math.max(c.la, c.lb);
      out.push(<AbsoluteFill key={key}><Dim a={0.45 * o} /><Panel top={170} u={u} o={o} w={1240}>
        <div style={{...F, fontSize: 52, color: '#111'}}>{c.title}</div>
        {[[c.a, c.an, c.la], [c.b, c.bn, c.lb]].map(([cc, nm, L]: any, i: number) => <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 18, transform: `scale(${g(0.2 + 0.25 * i)}) ${sh && win === i ? 'scale(1.04)' : ''}`}}>
          <Img src={flagSrc(cc)} style={{width: 96, height: 64, objectFit: 'cover', border: '4px solid #111', borderRadius: 6}} />
          <div style={{...F, fontSize: 40, width: 300, textAlign: 'left', color: '#111'}}>{nm.toUpperCase()}</div>
          <div style={{flex: 1, height: 46, background: '#eee', borderRadius: 10, border: '4px solid #111', overflow: 'hidden', position: 'relative'}}>
            <div style={{width: `${(L / mx) * 100 * eOut(rv)}%`, height: '100%', background: sh ? (win === i ? '#2fae3a' : '#e57373') : '#ffd23f'}} /></div>
          <div style={{...F, fontSize: 40, width: 200, textAlign: 'right', color: '#111'}}>{nf(L * eOut(rv))} km</div></div>)}
        {sh && <div style={{...F, fontSize: 46, color: '#2fae3a', marginTop: 14, transform: `scale(${back(clamp((t - c.t0 - 2.6) / 0.35))})`}}>{(win === 0 ? c.an : c.bn).toUpperCase()} WINS BY {nf(Math.abs(c.la - c.lb))} km!</div>}
      </Panel></AbsoluteFill>); }
    if (c.k === 'board') out.push(<AbsoluteFill key={key}><Dim a={0.45 * o} /><Panel top={120} u={u} o={o} w={900}>
      <div style={{...F, fontSize: 50, color: '#111'}}>SCOREBOARD · FEWEST COUNTRIES</div>
      {c.rows.map((rw: string[], i: number) => <div key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 18px', marginTop: 6, borderRadius: 12, background: i === 0 ? '#ffd23f' : '#f2f2f2', border: '3px solid #111', transform: `scale(${g(0.3 + i * 0.2)})`}}>
        <span style={{...F, fontSize: 34, color: '#111'}}>{i + 1}. {rw[0]}</span><span style={{...F, fontSize: 40, color: '#1e63d6'}}>{rw[1]}</span></div>)}
    </Panel></AbsoluteFill>);
    if (c.k === 'quiz') { const q = t - c.t0; const cd = c.cd as number[]; let n = 0; for (let i = 0; i < cd.length; i++) if (q >= cd[i]) n = 3 - i;
      out.push(<AbsoluteFill key={key}><Dim a={0.5 * o} />
        <Panel top={110} u={u} o={o} bg="#ffd23f" rot={-2}><div style={{...F, fontSize: 70, color: '#111', lineHeight: 1}}>QUICK QUIZ</div></Panel>
        <div style={{position: 'absolute', top: 270, width: '100%', textAlign: 'center', opacity: o * clamp((q - 0.3) / 0.3)}}><div style={{...F, fontSize: 58, color: '#fff', ...stroke('#111', 10)}}>{c.q}</div><div style={{...F, fontSize: 40, color: '#ffd23f', ...stroke('#111', 8)}}>(SMALLEST TO LARGEST, UNTIL THE RING CLOSES)</div></div>
        <div style={{position: 'absolute', top: 440, width: '100%', display: 'flex', justifyContent: 'center', gap: 60, opacity: o}}>
          {c.opts.map((v: string, i: number) => <div key={i} style={{width: 280, padding: '16px 0 22px', borderRadius: 24, background: '#fff', border: '7px solid #111', boxShadow: '0 10px 0 #111', textAlign: 'center', transform: `scale(${g(0.8 + 0.4 * i)}) rotate(${(i - 1) * 2}deg)`}}>
            <div style={{...F, fontSize: 46, color: ['#e53935', '#1e63d6', '#2fae3a'][i], lineHeight: 1}}>{'ABC'[i]}</div><div style={{...F, fontSize: 120, color: '#111', lineHeight: 1.05}}>{v}</div></div>)}
        </div>
        {n > 0 && <div style={{position: 'absolute', top: 790, width: '100%', textAlign: 'center', opacity: o}}><div style={{display: 'inline-block', width: 170, height: 170, borderRadius: 85, background: '#e53935', border: '8px solid #111', ...F, fontSize: 120, color: '#fff', lineHeight: '158px', ...stroke('#111', 6)}}>{n}</div></div>}
      </AbsoluteFill>); }
    if (c.k === 'answer') out.push(<AbsoluteFill key={key}><Dim a={0.5 * clamp((t - c.t0) / 0.3) * o} /><Panel top={200} u={u} o={o} w={1150}>
      <div style={{...F, fontSize: 46, color: '#1e63d6'}}>THE ANSWER</div>
      <div style={{...F, fontSize: 140, color: '#2fae3a', lineHeight: 1, ...stroke('#111', 6)}}>{c.n} COUNTRIES</div>
      <div style={{...F, fontSize: 40, color: '#111'}}>FROM THE SMALLEST UP, TO SURROUND {HN}</div>
      <div style={{marginTop: 16, display: 'inline-block', padding: '8px 24px', borderRadius: 14, background: '#ffd23f', border: '4px solid #111', transform: `scale(${g(1.2)})`}}>
        <span style={{...F, fontSize: 44, color: '#111'}}>FEWEST POSSIBLE: {c.small} · {c.smalln}</span></div></Panel></AbsoluteFill>);
    if (c.k === 'end') out.push(<AbsoluteFill key={key}><Dim a={0.55 * clamp((t - c.t0) / 0.3)} /><div style={{position: 'absolute', top: 340, width: '100%', textAlign: 'center', transform: `scale(${u})`}}>
      <div style={{...F, fontSize: 100, color: '#fff', ...stroke('#111', 12)}}>WHICH COUNTRY</div>
      <div style={{...F, fontSize: 112, color: '#ffd23f', ...stroke('#111', 14)}}>SHOULD WE SURROUND NEXT?</div>
      <div style={{...F, fontSize: 54, color: '#fff', ...stroke('#111', 6), marginTop: 6}}>COMMENT BELOW!</div></div></AbsoluteFill>);
  }
  for (const c of D.CALL as any[]) {
    if (t < c.t0 || t >= c.t1) continue; const u = back(clamp((t - c.t0) / 0.3)); const o = 1 - clamp((t - c.t1 + 0.3) / 0.3);
    const bg = c.col === 'g' ? '#7be07b' : c.col === 'o' ? '#ffb74d' : '#ffd23f';
    const pt = (c.txt as string).split(' · '); out.push(<div key={'c' + c.t0} style={{position: 'absolute', top: 205, right: 22, width: 392, opacity: o, transform: `rotate(-1.5deg) scale(${u})`, transformOrigin: 'right top', padding: '10px 14px', borderRadius: 14, background: bg, border: '4px solid #111', boxShadow: '0 6px 0 #111', ...F, color: '#111', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.05}}>{pt.map((q, i) => <div key={i} style={{fontSize: Math.min(50, 640 / Math.max(8, q.length))}}>{q}</div>)}</div>);
  }
  return <AbsoluteFill>{out}</AbsoluteFill>;
};
const Sur: React.FC<{D: Data}> = ({D}) => { const f = useCurrentFrame(); const t = f / 60; prep(D);
  return (<AbsoluteFill style={{background: '#4fa3df'}}><MapCanvas D={D} f={f} t={t} /><Hud D={D} t={t} /><Cards D={D} t={t} /></AbsoluteFill>); };
export const PxIndia: React.FC = () => <Sur D={DIN as any} />;
export const PxThumb: React.FC<{k: string; t: number; cx: number; cy: number; z: number; eye: number; face: number}> = (p) => { const D = prep((p.k === 'in' ? DIN : DID) as any); return (<AbsoluteFill style={{background: '#4fa3df'}}><MapCanvas D={D} f={0} t={p.t} TH={p} /></AbsoluteFill>); };
export const PxIndo: React.FC = () => <Sur D={DID as any} />;
export const pxFrames = (k: 'in' | 'id') => Math.round(((k === 'in' ? DIN : DID) as any).dur * 60);
