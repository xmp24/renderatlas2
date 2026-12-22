// How Many Countries Does It Take to SURROUND X? — real-size country chain around a ring (no voice; text-driven)
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {PIECES} from './PolyWorld';
import {KOF, MAINCOL} from './HexWorld';
import {flagK, drawCover} from './flagfit';
import DIN from './hw/sur_in.json';
import DID from './hw/sur_id.json';

const fh = delayRender('sur-fonts');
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
const prep = (D: Data) => {
  if (D._prep) return D;
  D._prep = true;
  D.EV.forEach((e: any, i: number) => {
    e.idx = i; e.ez = EASES[Math.floor(hash(i * 13 + 4) * EASES.length)]; e.arc = 0.4 + 0.6 * hash(i * 7 + 1); e.k = KOF[e.c];
    // bbox of final shape (for flag cover)
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of e.F) for (let j = 0; j < q.length; j += 2) { x0 = Math.min(x0, q[j]); x1 = Math.max(x1, q[j]); y0 = Math.min(y0, q[j + 1]); y1 = Math.max(y1, q[j + 1]); }
    e.fb = [x0, y0, x1, y1];
    let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
    for (const q of e.R) for (let j = 0; j < q.length; j += 2) { a0 = Math.min(a0, q[j]); a1 = Math.max(a1, q[j]); b0 = Math.min(b0, q[j + 1]); b1 = Math.max(b1, q[j + 1]); }
    e.rb = [a0, b0, a1, b1];
  });
  D.HOSTP = D.EV.length >= 0 ? null : null;
  D.cam = D.cam as number[];
  return D;
};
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
// interpolated shape of event at time t
const shapeAt = (e: any, t: number) => {
  let u = 0; let pop = 1;
  if (t < e.tf) { pop = back(clamp((t - e.t) / 0.35)); u = 0; } else u = e.ez(clamp((t - e.tf) / Math.max(0.05, e.te - e.tf)));
  const lift = Math.pow(Math.sin(Math.PI * u), 2) * e.arc * Math.max(4, Math.min(30, (e.rb[2] - e.rb[0]) * 0.25));
  const bob = t < e.tf ? Math.sin((t - e.t) * 5 + e.idx) * 0.6 : 0;
  const p = new Path2D(); const rcx = e.rc[0], rcy = e.rc[1];
  for (let qi = 0; qi < e.F.length; qi++) {
    const A = e.R[qi], B = e.F[qi];
    for (let j = 0; j < B.length; j += 2) {
      let ax = A[j], ay = A[j + 1];
      if (pop !== 1) { ax = rcx + (ax - rcx) * pop; ay = rcy + (ay - rcy) * pop; }
      const x = ax + (B[j] - ax) * u, y = ay + (B[j + 1] - ay) * u - lift + bob;
      if (j === 0) p.moveTo(x, y); else p.lineTo(x, y);
    }
    p.closePath();
  }
  const cx = e.rc[0] + (e.fc[0] - e.rc[0]) * u, cy = e.rc[1] + (e.fc[1] - e.rc[1]) * u - lift + bob;
  const bx = u < 1 ? [Math.min(e.rb[0], e.fb[0]) - 2, Math.min(e.rb[1], e.fb[1]) - 2 - lift, Math.max(e.rb[2], e.fb[2]) + 2, Math.max(e.rb[3], e.fb[3]) + 2] : e.fb;
  const zs = (e.zoom > 1 ? e.zoom + (1 - e.zoom) * u : 1);
  return {p, cx, cy, u, bx, zs};
};
const FPATH = new Map<any, Path2D>();
const finalPath = (e: any) => { let p = FPATH.get(e); if (!p) { p = new Path2D(); for (const q of e.F) { for (let j = 0; j < q.length; j += 2) { if (j === 0) p.moveTo(q[j], q[j + 1]); else p.lineTo(q[j], q[j + 1]); } p.closePath(); } FPATH.set(e, p); } return p; };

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

const roundCov = (D: Data, t: number) => {
  const {r} = roundAt(D, t); let cnt = 0, km = 0; let cur: any = null;
  for (const e of D.EV) { if (e.r !== r || t < e.t) continue; cur = e; if (t >= e.tf) { const u = clamp((t - e.tf) / Math.max(0.05, e.te - e.tf)); km = e.s0 + (e.s1 - e.s0) * u; if (u >= 1) cnt = e.cnt; else cnt = e.cnt - 1; } }
  return {r, cnt, km, cur};
};

const drawWorld = (ctx: CanvasRenderingContext2D, D: Data, f: number, t: number, TH?: any) => {
  const cam = TH ? {cx: TH.cx, cy: TH.cy, z: TH.z} : camAt(D, f); const EYE = TH ? TH.eye : 1; const z = cam.z; const ox = W / 2 - cam.cx * z, oy = H / 2 - cam.cy * z;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5fb0e6'); g.addColorStop(1, '#3f93d4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(z, 0, 0, z, ox, oy);
  const vx0 = cam.cx - W / 2 / z, vx1 = cam.cx + W / 2 / z, vy0 = cam.cy - H / 2 / z, vy1 = cam.cy + H / 2 / z;
  for (const p of PIECES) {
    if (!p.path) continue; const b = p.bbox; if (b[2] / 4 < vx0 || b[0] / 4 > vx1 || b[3] / 4 < vy0 || b[1] / 4 > vy1) continue;
    ctx.fillStyle = '#f3ead2'; ctx.fill(p.path); ctx.lineWidth = 1.1 / z; ctx.strokeStyle = '#c4b590'; ctx.stroke(p.path);
  }
  // host with its flag
  const HP = hostPath(D); const hb = HOSTB[D.host]; const fl = flagK(KOF[D.host]);
  ctx.save(); ctx.clip(HP); if (fl) drawCover(ctx, fl, hb[0], hb[1], hb[2] - hb[0], hb[3] - hb[1]); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(hb[0], hb[1], hb[2] - hb[0], hb[3] - hb[1]); ctx.restore();
  ctx.lineWidth = 3 / z; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(HP);
  // ring (dashed) – drawn in when the intro starts
  const ring = D.ring as number[]; const nR = ring.length / 2; const drawU = clamp((t - 0.6) / 3.2);
  const st = roundCov(D, t);
  if (drawU > 0) {
    const m = Math.floor(nR * ease(drawU));
    ctx.beginPath(); for (let i = 0; i <= m; i++) { const j = i % nR; if (i === 0) ctx.moveTo(ring[j * 2], ring[j * 2 + 1]); else ctx.lineTo(ring[j * 2], ring[j * 2 + 1]); }
    ctx.lineWidth = 4.5 / z; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.setLineDash([]); ctx.stroke();
    ctx.lineWidth = 3 / z; ctx.strokeStyle = '#ffffff'; ctx.setLineDash([12 / z, 9 / z]); ctx.lineDashOffset = -t * 30 / z; ctx.stroke(); ctx.setLineDash([]);
  }
  // countries of this round (+ previous round fading out)
  const {r, rt} = roundAt(D, t);
  const fadeOld = clamp((t - rt) / 0.6);
  const drawn: any[] = [];
  for (const e of D.EV) {
    let a = 1;
    if (e.r === r) { if (t < e.t) continue; } else if (e.r === r - 1 && fadeOld < 1 && t >= e.te) { a = 1 - fadeOld; } else continue;
    const sh = t >= e.te ? {p: finalPath(e), cx: e.fc[0], cy: e.fc[1], u: 1, bx: e.fb, zs: 1} : shapeAt(e, t);
    ctx.save(); ctx.globalAlpha = a;
    if (sh.u < 1) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = MAINCOL[e.k] || '#999'; ctx.fill(sh.p); ctx.restore(); }
    else { ctx.fillStyle = MAINCOL[e.k] || '#999'; ctx.fill(sh.p); }
    const fe = flagK(e.k); ctx.save(); ctx.clip(sh.p); if (fe) drawCover(ctx, fe, sh.bx[0], sh.bx[1], sh.bx[2] - sh.bx[0], sh.bx[3] - sh.bx[1]); ctx.restore();
    ctx.lineWidth = 2.6 / z; ctx.strokeStyle = '#fff'; ctx.stroke(sh.p); ctx.lineWidth = 1.2 / z; ctx.strokeStyle = '#111'; ctx.stroke(sh.p);
    ctx.restore();
    drawn.push({e, sh, a});
  }
  // landing flash on the ring
  for (const e of D.EV) { if (e.r !== r || t < e.te || t > e.te + 0.45) continue; const u = (t - e.te) / 0.45; ctx.beginPath(); ctx.arc(e.fc[0], e.fc[1], (6 + 26 * eOut(u)) / z * Math.max(1, z / 4), 0, Math.PI * 2); ctx.lineWidth = 4 / z; ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - u)})`; ctx.stroke(); }
  // screen-space overlays drawn with the same camera transform
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const S = (x: number, y: number) => [x * z + ox, y * z + oy];
  // host face
  const [fx, fy] = S(D.face[0], D.face[1]); const fr = TH ? TH.face : clamp(z * 7, 14, 40);
  const pct = st.km / D.ringL; const scared = pct > 0.75 ? 1 : 0;
  const look = st.cur ? (() => { const [qx, qy] = S(st.cur.rc[0], st.cur.rc[1]); const d = Math.hypot(qx - fx, qy - fy) || 1; return [(qx - fx) / d, (qy - fy) / d]; })() : [0, 0];
  ctx.fillStyle = 'rgba(255,110,140,0.45)'; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + sgn * fr * 1.9, fy + fr * 1.0, fr * 0.45, fr * 0.25, 0, 0, Math.PI * 2); ctx.fill(); }
  drawEyes(ctx, fx, fy, fr, t, 0.3, look[0], look[1], scared);
  ctx.lineCap = 'round'; ctx.strokeStyle = '#111'; ctx.lineWidth = Math.max(2, fr * 0.16);
  if (scared) { ctx.beginPath(); ctx.ellipse(fx, fy + fr * 1.45, fr * 0.3, fr * 0.38, 0, 0, Math.PI * 2); ctx.fillStyle = '#5a1010'; ctx.fill(); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(fx, fy + fr * 1.05, fr * 0.4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  // eyes + labels on countries
  for (const {e, sh, a} of drawn) {
    const [X, Y] = S(sh.cx, sh.cy); const er = clamp(e.es * z * (sh.zs || 1) * EYE, 0, 22 * EYE);
    ctx.globalAlpha = a;
    if (er >= 3.5) drawEyes(ctx, X, Y, er, t, hash(e.idx), (fx - X) / (Math.hypot(fx - X, fy - Y) || 1), (fy - Y) / (Math.hypot(fx - X, fy - Y) || 1));
    // label while staged / flying and a moment after landing
    if (!TH && e.r === r && t < e.te + 1.1) {
      const lo = t < e.te + 0.6 ? 1 : 1 - (t - e.te - 0.6) / 0.5; const pu = back(clamp((t - e.t) / 0.3));
      const by = (sh.bx[3] - sh.bx[1]) * z * 0.5 * (sh.zs || 1);
      const LY = Y + Math.min(260, Math.max(er * 1.6 + 16, by * 0.55)) + 18;
      ctx.save(); ctx.globalAlpha = a * lo; ctx.translate(X, LY); ctx.scale(pu, pu);
      ctx.font = '30px Lilita'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const txt = e.n.toUpperCase(); ctx.lineWidth = 7; ctx.strokeStyle = '#111'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = '#fff'; ctx.fillText(txt, 0, 0);
      ctx.font = '24px Lilita'; const t2 = `${e.L < 1 ? '<1' : nf(e.L)} km long`; ctx.lineWidth = 6; ctx.strokeText(t2, 0, 28); ctx.fillStyle = '#ffd23f'; ctx.fillText(t2, 0, 28);
      if (e.zoom > 1 && t < e.tf + 0.2) { const t3 = `ZOOM ×${e.zoom}`; ctx.font = '22px Lilita'; ctx.strokeText(t3, 0, -32 - er); ctx.fillStyle = '#7fd3ff'; ctx.fillText(t3, 0, -32 - er); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  // speech bubbles anchored to the map
  for (const b of D.BUB) {
    if (TH) break;
    if (t < b.t0 || t >= b.t1) continue;
    let X = fx, Y = fy - fr * 1.6;
    if (b.ev >= 0) { const d = drawn.find((q) => q.e.idx === b.ev); const e = D.EV[b.ev]; const sh = d ? d.sh : {cx: e.fc[0], cy: e.fc[1]}; const p = S(sh.cx, sh.cy); X = p[0]; Y = p[1] - clamp(e.es * z, 4, 22) - 8; }
    const u = back(clamp((t - b.t0) / 0.3)); const o = 1 - clamp((t - b.t1 + 0.25) / 0.25);
    if (b.side) { const er = b.ev < 0 ? fr * 1.6 : clamp(D.EV[b.ev].es * z, 4, 22); drawSide(ctx, X, b.ev < 0 ? Y + er : Y + er + 8, er, b.txt, u, o, b.ev < 0, b.side); } else drawBubble(ctx, X, Y, b.txt, u, o, b.ev < 0);
  }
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
// bubble placed beside the country (used when there is no room above it)
const drawSide = (ctx: CanvasRenderingContext2D, X: number, CY: number, er: number, txt: string, u: number, o: number, host: boolean, side: string) => {
  ctx.save(); ctx.font = '700 34px Fredoka'; const lines: string[] = []; let cur = '';
  for (const w of txt.split(' ')) { const s = cur ? cur + ' ' + w : w; if (ctx.measureText(s).width > 420 && cur) { lines.push(cur); cur = w; } else cur = s; } if (cur) lines.push(cur);
  const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 44, bh = lines.length * 40 + 26, d = er * 1.9 + 44; const R = side === 'r';
  const bx = clamp(R ? X + d : X - d - bw, 20, W - bw - 20), by = clamp(CY - bh / 2, 96, H - bh - 140);
  const ex = R ? bx : bx + bw, tipX = X + (R ? 1 : -1) * (er * 1.9 + 6), my = clamp(CY, by + 30, by + bh - 30);
  ctx.globalAlpha = o; ctx.translate(ex, my); ctx.scale(u, u); ctx.translate(-ex, -my);
  const box = new Path2D(); box.roundRect(bx, by, bw, bh, 22); const tail = new Path2D(); tail.moveTo(ex + (R ? 3 : -3), my - 13); tail.lineTo(tipX, CY); tail.lineTo(ex + (R ? 3 : -3), my + 13); tail.closePath();
  ctx.save(); ctx.translate(0, 6); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fill(box); ctx.restore();
  const bg = host ? '#fff3c4' : '#ffffff'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.stroke(tail); ctx.fillStyle = bg; ctx.fill(box); ctx.lineWidth = 5; ctx.stroke(box); ctx.fillStyle = bg; ctx.fill(tail);
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, by + 33 + i * 40)); ctx.restore();
};
const MapCanvas: React.FC<{D: Data; f: number; t: number; TH?: any}> = ({D, f, t, TH}) => { const ref = useRef<HTMLCanvasElement>(null); useLayoutEffect(() => { const c = ref.current; if (c) drawWorld(c.getContext('2d')!, D, f, t, TH); }); return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />; };

// ---------- HUD ----------
const box = {borderRadius: 14, background: '#fff', border: '4px solid #111', boxShadow: '0 5px 0 #111'} as const;
const Hud: React.FC<{D: Data; t: number}> = ({D, t}) => {
  const rd0 = D.ROUNDS[0]; if (t < rd0.t - 0.3) return null;
  const end = D.CARDS.find((c: any) => c.k === 'answer'); if (end && t >= end.t0) return null;
  const st = roundCov(D, t); const rd = D.ROUNDS.find((x: any) => x.i === st.r);
  const pct = Math.min(100, (st.km / D.ringL) * 100); const closed = pct >= 99.999;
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
    if (c.k === 'fail') out.push(<AbsoluteFill key={key}><Dim a={0.35 * o} /><Panel top={330} u={u} o={o} rot={-2}>
      <div style={{...F, fontSize: 120, color: '#e53935', lineHeight: 1, ...stroke('#111', 5)}}>{c.a}</div><div style={{...F, fontSize: 44, color: '#111'}}>{c.b}</div></Panel></AbsoluteFill>);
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
    out.push(<div key={'c' + c.t0} style={{position: 'absolute', top: c.bot ? 934 : 132, left: '50%', opacity: o, transform: `translateX(-50%) rotate(-1.5deg) scale(${u})`, padding: '10px 28px', borderRadius: 14, background: bg, border: '4px solid #111', boxShadow: '0 6px 0 #111', ...F, fontSize: 46, color: '#111', whiteSpace: 'nowrap'}}>{c.txt}</div>);
  }
  return <AbsoluteFill>{out}</AbsoluteFill>;
};
const Sur: React.FC<{D: Data}> = ({D}) => { const f = useCurrentFrame(); const t = f / 60; prep(D);
  return (<AbsoluteFill style={{background: '#4fa3df'}}><MapCanvas D={D} f={f} t={t} /><Hud D={D} t={t} /><Cards D={D} t={t} /></AbsoluteFill>); };
export const SurIndia: React.FC = () => <Sur D={DIN as any} />;
export const SurThumb: React.FC<{k: string; t: number; cx: number; cy: number; z: number; eye: number; face: number}> = (p) => { const D = prep((p.k === 'in' ? DIN : DID) as any); return (<AbsoluteFill style={{background: '#4fa3df'}}><MapCanvas D={D} f={0} t={p.t} TH={p} /></AbsoluteFill>); };
export const SurIndo: React.FC = () => <Sur D={DID as any} />;
export const surFrames = (k: 'in' | 'id') => Math.round(((k === 'in' ? DIN : DID) as any).dur * 60);
