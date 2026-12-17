// "Indonesia Lebih BESAR dari yang Kamu Kira" — fill countries with Indonesia's area, true-size overlays, VS cards
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import {PIECES} from './PolyWorld';
import {flagK, drawCover} from './flagfit';
import DJ from './hw/indobesar.json';

const fh = delayRender('ib-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Lilita', `url(${staticFile('lilita-ext.woff2')})`, {unicodeRange: 'U+0100-024F'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

const D: any = DJ;
const W = 1920, H = 1080;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eOut = (u: number) => 1 - Math.pow(1 - u, 3);
const back = (u: number) => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
const nf = (v: number) => { const s = Math.round(v).toString(); return s.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
const RED = '#e70011';
const FLY = 0.45; // hex flight time

// ---------- geometry ----------
const BYK = new Map<number, number[]>();
PIECES.forEach((p, i) => { if (!BYK.has(p.k)) BYK.set(p.k, []); BYK.get(p.k)!.push(i); });
// keep only pieces near the main piece (drops Greenland for Denmark, overseas territories, etc.)
BYK.forEach((arr, k) => { const an = (D.anc as any)[k]; const mi = an ? arr.reduce((b, i) => (Math.hypot(PIECES[i].c[0] - an[0], PIECES[i].c[1] - an[1]) < Math.hypot(PIECES[b].c[0] - an[0], PIECES[b].c[1] - an[1]) ? i : b), arr[0]) : arr.reduce((b, i) => (PIECES[i].area > PIECES[b].area ? i : b), arr[0]); const mc = PIECES[mi].c; const R = Math.max(100, 9.2 * Math.sqrt(PIECES[mi].area));
  BYK.set(k, arr.filter((i) => i === mi || (Math.hypot(PIECES[i].c[0] - mc[0], PIECES[i].c[1] - mc[1]) < R && PIECES[i].bbox[2] - PIECES[i].bbox[0] < 1600))); });
const kPath = new Map<number, Path2D>();
const countryPath = (k: number) => { let p = kPath.get(k); if (!p && typeof Path2D !== 'undefined') { p = new Path2D(); for (const i of BYK.get(k) || []) if (PIECES[i].path) p.addPath(PIECES[i].path!); kPath.set(k, p); } return p!; };
const kBox = (k: number) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const i of BYK.get(k) || []) { const b = PIECES[i].bbox; x0 = Math.min(x0, b[0] / 4); y0 = Math.min(y0, b[1] / 4); x1 = Math.max(x1, b[2] / 4); y1 = Math.max(y1, b[3] / 4); } return [x0, y0, x1, y1]; };
const ovPath = new Map<string, Path2D>();
const OVP = (n: string) => { let p = ovPath.get(n); if (!p) { p = new Path2D(D.ov[n].d); ovPath.set(n, p); } return p; };
let IDP: Path2D | null = null; const idPath = () => (IDP = IDP || new Path2D(D.idd));
const ISL: any[] = D.islands; const islP: (Path2D | null)[] = ISL.map(() => null);
const islPath = (i: number) => (islP[i] = islP[i] || new Path2D(ISL[i].d));

// hex discs
const hexDisc = (rings: number) => { const out: number[][] = []; for (let q = -rings; q <= rings; q++) for (let r = Math.max(-rings, -q - rings); r <= Math.min(rings, -q + rings); r++) out.push([1.5 * q, Math.sqrt(3) * (r + q / 2), Math.max(Math.abs(q), Math.abs(r), Math.abs(-q - r))]); out.sort((a, b) => a[2] - b[2] || Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])); return out; };
const hexPath = (p: Path2D, x: number, y: number, r: number) => { for (let k = 0; k < 6; k++) { const a = (Math.PI / 3) * k; const px = x + r * Math.cos(a), py = y + r * Math.sin(a); if (k === 0) p.moveTo(px, py); else p.lineTo(px, py); } p.closePath(); };
const BH = hexDisc(7); const NBH = BH.length; const BR = Math.sqrt(D.ida / NBH / 2.598);
const TH = hexDisc(5); const NTH = TH.length;
// island -> hex allocation
const ISUM = ISL.reduce((a, b) => a + b.a, 0);
let acc = 0; ISL.forEach((s, i) => { s.h0 = Math.floor((acc / ISUM) * NBH); acc += s.a; s.h1 = i === ISL.length - 1 ? NBH : Math.floor((acc / ISUM) * NBH);
  let x = 0, y = 0; const n = Math.max(1, s.h1 - s.h0); for (let j = s.h0; j < Math.max(s.h0 + 1, s.h1); j++) { const h = BH[Math.min(NBH - 1, j)]; x += h[0]; y += h[1]; } s.tx = D.idc[0] + (x / n) * BR; s.ty = D.idc[1] + (y / n) * BR;
  s.st = D.gather[0] + 0.15 + 0.9 * hash(i * 7 + 3) * (i > 6 ? 1 : 0.3); s.du = 0.9 + 0.5 * hash(i * 13 + 1); });
const hexArrive = new Float64Array(NBH); ISL.forEach((s) => { for (let j = s.h0; j < s.h1; j++) hexArrive[j] = s.st + s.du - 0.1 + 0.25 * hash(j * 5 + 9); });

// ---------- timeline ----------
const camAt = (t: number) => { const K = D.cam as number[][]; let st = {x: K[0][1], y: K[0][2], z: K[0][3]};
  for (let i = 1; i < K.length; i++) { const [t0, x, y, z, dur] = K[i]; if (t < t0) break; const u = dur > 0 ? ease(clamp((t - t0) / dur)) : 1;
    st = {x: st.x + (x - st.x) * u, y: st.y + (y - st.y) * u, z: Math.exp(Math.log(st.z) + (Math.log(z) - Math.log(st.z)) * u)}; }
  return st; };
const ROUNDS: any[] = D.rounds;
const roundAt = (t: number) => { let r = ROUNDS[0]; for (const x of ROUNDS) if (t >= x.t) r = x; return r; };
const FILLS: any[] = D.fills; const FAILS: any[] = D.fails; const VS: any[] = D.vs; const SPANS: any[] = D.spans;
const fillsOf = (r: number) => FILLS.filter((e) => e.r === r);
const FBY = new Map<number, any[]>(); for (const e of FILLS) { if (!FBY.has(e.r)) FBY.set(e.r, []); FBY.get(e.r)!.push(e); }
const tankState = (t: number) => { const rd = roundAt(t); const fs = FBY.get(rd.i) || []; let cum = 0, cnt = 0, gone = 0; let last: any = null;
  for (const e of fs) { if (t >= e.t + 0.05) gone = e.cum; if (t >= e.t + FLY) { cum = e.cum; cnt = e.cnt; last = e; } }
  return {rd, fs, cum, cnt, gone, last}; };

// ---------- drawing helpers ----------
const idFlag = (ctx: CanvasRenderingContext2D, b: number[]) => { const h = b[3] - b[1]; ctx.fillStyle = RED; ctx.fillRect(b[0] - 2, b[1] - 2, b[2] - b[0] + 4, h / 2 + 2); ctx.fillStyle = '#fff'; ctx.fillRect(b[0] - 2, b[1] + h / 2, b[2] - b[0] + 4, h / 2 + 2); };
const face = (ctx: CanvasRenderingContext2D, x: number, y: number, e: number, t: number, mood: number, look = 0) => {
  e = Math.max(0.5, e); const scared = mood >= 2, worry = mood >= 1; const blink = ((t + x * 0.01) % 3.7) < 0.12 ? 0.15 : 1; const gap = e * 1.15;
  ctx.fillStyle = 'rgba(255,110,140,0.45)'; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sg * gap * 1.25, y + e * 0.95, e * 0.45, e * 0.25, 0, 0, Math.PI * 2); ctx.fill(); }
  for (const sg of [-1, 1]) { const ex = x + sg * gap * 0.8, ey = y; const ry = e * (scared ? 1.0 : 0.85) * blink;
    ctx.beginPath(); ctx.ellipse(ex, ey, e * 0.62, ry, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = Math.max(2, e * 0.13); ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.save(); ctx.clip(); const pr = e * (scared ? 0.22 : 0.34); ctx.beginPath(); ctx.arc(ex + look * e * 0.2, ey + e * 0.08, pr, 0, Math.PI * 2); ctx.fillStyle = '#111'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + look * e * 0.2 - pr * 0.35, ey + e * 0.08 - pr * 0.4, pr * 0.32, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
    if (worry) { ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, e * 0.16); ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.moveTo(ex - sg * e * 0.55, ey - e * 1.0); ctx.lineTo(ex + sg * e * 0.35, ey - e * 1.3); ctx.stroke(); } }
  ctx.lineCap = 'round'; ctx.strokeStyle = '#111'; ctx.lineWidth = Math.max(2, e * 0.14);
  if (scared) { ctx.beginPath(); ctx.ellipse(x, y + e * 1.35, e * 0.28, e * 0.36, 0, 0, Math.PI * 2); ctx.fillStyle = '#5a1010'; ctx.fill(); ctx.stroke(); }
  else if (worry) { ctx.beginPath(); ctx.moveTo(x - e * 0.4, y + e * 1.35); for (let k = 0; k <= 4; k++) ctx.lineTo(x - e * 0.4 + k * e * 0.2, y + e * 1.35 + (k % 2 ? -1 : 1) * e * 0.08); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(x, y + e * 1.0, e * 0.42, 0.12 * Math.PI, 0.88 * Math.PI); ctx.fillStyle = '#5a1010'; ctx.fill(); ctx.stroke(); }
  if (worry) { const k = (t * 1.3) % 1; const sx = x + gap * 1.5, sy = y - e * 0.6 + k * e * 1.2; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.moveTo(sx, sy - e * 0.35); ctx.quadraticCurveTo(sx + e * 0.22, sy, sx, sy + e * 0.12); ctx.quadraticCurveTo(sx - e * 0.22, sy, sx, sy - e * 0.35); ctx.fillStyle = '#7fd3ff'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1; }
};
const tag = (ctx: CanvasRenderingContext2D, x: number, y: number, txt: string, sc: number, col = '#fff') => {
  if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = '34px Lilita'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = '#111'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };

// ---------- main canvas ----------
const drawWorld = (ctx: CanvasRenderingContext2D, t: number) => {
  const cam = camAt(t); const z = cam.z; const ox = W / 2 - cam.x * z, oy = H / 2 - cam.y * z;
  const toS = (x: number, y: number) => [x * z + ox, y * z + oy];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5fb0e6'); g.addColorStop(1, '#3f93d4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const vx0 = cam.x - W / 2 / z, vx1 = cam.x + W / 2 / z, vy0 = cam.y - H / 2 / z, vy1 = cam.y + H / 2 / z;
  const rd = roundAt(t); const wrap = vx1 > 1915 ? D.wwid : 0;
  const world = (dx: number) => ctx.setTransform(z, 0, 0, z, ox + dx * z, oy);
  // land
  for (const dx of wrap ? [0, wrap] : [0]) { world(dx);
    for (const p of PIECES) { if (!p.path) continue; const b = p.bbox; if (b[2] / 4 + dx < vx0 || b[0] / 4 + dx > vx1 || b[3] / 4 < vy0 || b[1] / 4 > vy1) continue;
      ctx.fillStyle = '#f3ead2'; ctx.fill(p.path); ctx.lineWidth = 1.1 / z; ctx.strokeStyle = '#b9aa85'; ctx.stroke(p.path); } }
  world(0);
  // Indonesia itself (flag) — hidden while it is gathered into the blob
  const g0 = D.gather[0], g1 = D.gather[1]; const ie = D.introEnd;
  const vsOn = VS.some((v) => t > v.t0 - 0.6 && t < v.t1 + 0.6); const idA = (t < g0 ? 1 : t < ie ? 0 : clamp((t - ie) / 0.8)) * (vsOn ? 0.12 : 1);
  if (idA > 0) { ctx.save(); ctx.globalAlpha = idA; ctx.clip(idPath()); idFlag(ctx, D.idb); ctx.restore(); ctx.save(); ctx.globalAlpha = idA; ctx.lineWidth = 1.6 / z; ctx.strokeStyle = '#7a0010'; ctx.stroke(idPath()); ctx.restore(); }
  // intro: islands fly together into a hex blob
  if (t >= g0 && t < ie + 0.6) {
    const fadeOut = t < ie ? 1 : 1 - clamp((t - ie) / 0.6);
    ctx.save(); ctx.globalAlpha = fadeOut;
    ISL.forEach((s, i) => { const u = clamp((t - s.st) / s.du); if (u >= 1) return; const k = ease(u);
      const x = s.c[0] + (s.tx - s.c[0]) * k, y = s.c[1] + (s.ty - s.c[1]) * k - Math.sin(Math.PI * u) * (10 + 25 * hash(i)); const sc = 1 - 0.75 * k;
      ctx.save(); ctx.translate(x, y); ctx.rotate((hash(i + 5) - 0.5) * 0.8 * Math.sin(Math.PI * u)); ctx.scale(sc, sc); ctx.translate(-s.c[0], -s.c[1]);
      const P = islPath(i); ctx.save(); ctx.clip(P); idFlag(ctx, D.idb); ctx.restore(); ctx.lineWidth = 1.2 / (z * sc); ctx.strokeStyle = '#fff'; ctx.stroke(P); ctx.restore(); });
    const blob = new Path2D(); let any = false; const pops: number[][] = [];
    for (let j = 0; j < NBH; j++) { const ta = hexArrive[j]; if (t < ta) continue; const u = clamp((t - ta) / 0.3); const r = BR * (u < 1 ? back(u) : 1) * 1.02; hexPath(blob, D.idc[0] + BH[j][0] * BR, D.idc[1] + BH[j][1] * BR, r); any = true; if (u < 1) pops.push([j, u]); }
    if (any) { const bb = [D.idc[0] - 8 * BR * 1.6, D.idc[1] - 8 * BR * 1.6, D.idc[0] + 8 * BR * 1.6, D.idc[1] + 8 * BR * 1.6];
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = RED; ctx.fill(blob); ctx.restore();
      ctx.save(); ctx.clip(blob); const yb = D.idc[1] - 7 * BR * 1.73, ye = D.idc[1] + 7 * BR * 1.73; idFlag(ctx, [bb[0], yb, bb[2], ye]); ctx.restore();
      ctx.lineWidth = 0.9 / z; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke(blob);
      const full = clamp((t - g1 + 0.2) / 0.5); if (full > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); const [sx, sy] = toS(D.idc[0], D.idc[1]); face(ctx, sx, sy - 4, Math.min(46, BR * 7 * z * 0.17) * back(full), t, 0); world(0); } }
    ctx.restore();
  }
  // previous + current round fills
  const prev = ROUNDS.filter((x) => x.t <= t); const cur = prev[prev.length - 1]; const pr = prev.length > 1 ? prev[prev.length - 2] : null;
  const layers: [any, number][] = [[cur, 1]]; if (pr && t - cur.t < 0.5) layers.unshift([pr, 1 - (t - cur.t) / 0.5]);
  for (const [r, al] of layers) {
    for (const e of FBY.get(r.i) || []) { const ta = e.t + FLY; if (t < ta) continue; const u = clamp((t - ta) / 0.35); const P = countryPath(e.k); const b = kBox(e.k);
      const dx = e.m[0] > 1920 ? D.wwid : 0; world(dx);
      ctx.save(); ctx.globalAlpha = al; ctx.clip(P); ctx.beginPath(); ctx.arc(e.m[0] - dx, e.m[1], Math.max(b[2] - b[0], b[3] - b[1]) * 1.2 * eOut(u) + 0.01, 0, Math.PI * 2); ctx.clip(); idFlag(ctx, b); ctx.restore();
      ctx.save(); ctx.globalAlpha = al; ctx.lineWidth = 1.6 / z; ctx.strokeStyle = '#7a0010'; ctx.stroke(P); ctx.restore();
      ctx.setTransform(1, 0, 0, 1, 0, 0); const [sx, sy] = toS(e.m[0], e.m[1]); const sz = e.sz * z;
      if (sz < 10) { const rr = Math.max(0.5, 7 * back(clamp((t - ta) / 0.3))); ctx.save(); ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.save(); ctx.clip(); ctx.fillStyle = RED; ctx.fillRect(sx - rr, sy - rr, 2 * rr, rr); ctx.fillStyle = '#fff'; ctx.fillRect(sx - rr, sy, 2 * rr, rr); ctx.restore(); ctx.lineWidth = 2; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.restore(); }
      const pu = (t - ta) / 0.6; if (pu < 1) { ctx.beginPath(); ctx.arc(sx, sy, 10 + 60 * eOut(pu), 0, Math.PI * 2); ctx.lineWidth = 4 * (1 - pu); ctx.strokeStyle = `rgba(255,255,255,${1 - pu})`; ctx.stroke(); }
      if (e.lab && r === cur) { const lu = t - ta; if (lu < 1.7) tag(ctx, sx, sy - Math.min(60, Math.max(22, sz * 0.25)), e.n.toUpperCase(), back(clamp(lu / 0.3)) * (1 - clamp((lu - 1.4) / 0.3))); }
      world(0); }
  }
  // fails
  for (const e of FAILS) { if (t < e.t || t > e.t1) continue; const u = clamp((t - e.t) / 0.3); const o = 1 - clamp((t - e.t1 + 0.3) / 0.3); const dx = e.m[0] > 1920 ? D.wwid : 0;
    const sh = Math.sin(t * 55) * 5 * (1 - clamp((t - e.t) / 0.8)) / z; const P = countryPath(e.k); const b = kBox(e.k);
    world(dx); ctx.save(); ctx.translate(sh, 0); ctx.globalAlpha = o * u; ctx.save(); ctx.clip(P); drawCover(ctx, flagK(e.k), b[0], b[1], b[2] - b[0], b[3] - b[1]); ctx.fillStyle = `rgba(230,30,30,${0.3 + 0.15 * Math.sin(t * 10)})`; ctx.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); ctx.restore();
    ctx.lineWidth = 3 / z; ctx.strokeStyle = '#e53935'; ctx.stroke(P); ctx.restore(); world(0); }
  // overlays (VS + spans)
  const drawOv = (name: string, t0: number, t1: number, pattern: 'id' | 'jp', mood: number, idx: number) => {
    const o = D.ov[name]; const u = clamp((t - t0) / 0.8); const out = clamp((t - t1) / 0.35); if (u <= 0 || out >= 1) return;
    const k = back(u); const dxs = -(1 - k) * 700 / z, dys = -(1 - k) * 220 / z; const P = OVP(name);
    const land = clamp((t - t0 - 0.8) / 0.25); const sq = 1 + 0.06 * Math.sin(Math.PI * land) ;
    world(0); ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(o.c[0] + dxs, o.c[1] + dys); ctx.scale(sq, 2 - sq); ctx.translate(-o.c[0], -o.c[1]);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; ctx.fillStyle = 'rgba(231,0,17,0.6)'; ctx.fill(P); ctx.restore();
    ctx.save(); ctx.clip(P); ctx.globalAlpha = (1 - out) * 0.86; if (pattern === 'id') idFlag(ctx, o.b); else drawCover(ctx, flagK(D.jpk ?? 0), o.b[0], o.b[1], o.b[2] - o.b[0], o.b[3] - o.b[1]); ctx.restore();
    ctx.lineWidth = 3.2 / z; ctx.strokeStyle = '#fff'; ctx.stroke(P); ctx.lineWidth = 1.4 / z; ctx.strokeStyle = '#111'; ctx.stroke(P); ctx.restore();
    if (u > 0.6) { ctx.setTransform(1, 0, 0, 1, 0, 0); const [sx, sy] = toS(o.c[0] + dxs - (idx === 1 ? 0.28 * (o.b[2] - o.b[0]) : 0), o.c[1] + dys); const fe = clamp(Math.sqrt((o.b[2] - o.b[0]) * (o.b[3] - o.b[1])) * z * 0.07, 12, 40); ctx.globalAlpha = 1 - out; face(ctx, sx, sy, fe * back(clamp((u - 0.6) / 0.4)), t + idx, mood, 0); ctx.globalAlpha = 1; world(0); }
  };
  for (const v of VS) { if (t < v.t0 - 0.6 || t > v.t1 + 0.6) continue; const o = 1 - clamp((t - v.t1) / 0.4) ; const a0 = clamp((t - v.t0 + 0.6) / 0.4);
    const P = countryPath(v.k); const b = kBox(v.k); world(0);
    ctx.save(); ctx.globalAlpha = Math.min(o, a0); ctx.clip(P); drawCover(ctx, flagK(v.k), b[0], b[1], b[2] - b[0], b[3] - b[1]); ctx.restore();
    ctx.save(); ctx.globalAlpha = Math.min(o, a0); ctx.lineWidth = 2.4 / z; ctx.strokeStyle = '#111'; ctx.stroke(P); ctx.restore();
    drawOv(v.ov, v.t0, v.t1, 'id', t > v.t0 + 1.6 ? (v.win ? 0 : 1) : 0, 1);
    if (v.face) { ctx.setTransform(1, 0, 0, 1, 0, 0); const [sx, sy] = toS(v.m[0] + 0.22 * (b[2] - b[0]), v.m[1]); const fe = clamp(Math.sqrt((b[2] - b[0]) * (b[3] - b[1])) * z * 0.06, 12, 36); ctx.globalAlpha = Math.min(o, a0); face(ctx, sx, sy, fe, t + 3, t > v.t0 + 1.6 ? (v.win ? 1 : 0) : 0, -1); ctx.globalAlpha = 1; world(0); }
  }
  for (const s of SPANS) {
    if (s.kind === 'sabang') { if (t < s.t0 || t > s.t1 + 0.5) continue; const u = ease(clamp((t - s.t0) / 1.4)); const o = 1 - clamp((t - s.t1) / 0.5);
      ctx.setTransform(1, 0, 0, 1, 0, 0); const [ax, ay] = toS(D.pts.Sabang[0], D.pts.Sabang[1]); const [bx, by] = toS(D.pts.Merauke[0], D.pts.Merauke[1]);
      const yy = Math.min(ay, by) - 70; ctx.globalAlpha = o; ctx.setLineDash([16, 10]); ctx.lineWidth = 6; ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.moveTo(ax, yy); ctx.lineTo(ax + (bx - ax) * u, yy); ctx.stroke(); ctx.setLineDash([]);
      for (const [px, py, nm, show] of [[ax, ay, 'SABANG', 1], [bx, by, 'MERAUKE', u > 0.97 ? 1 : 0]] as any[]) { if (!show) continue; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, yy); ctx.lineWidth = 3; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); tag(ctx, px, py + 34, nm, 0.85); }
      if (u > 0.3) tag(ctx, (ax + bx) / 2, yy - 38, '5.100 km', 1.4 * back(clamp((u - 0.3) / 0.4)), '#ffd23f'); ctx.globalAlpha = 1; world(0); continue; }
    if (t < s.t0 - 0.2 || t > s.t1 + 0.6) continue;
    if (s.kind === 'jp') { drawOv('jp', s.t0, s.t1, 'jp', 0, 2); continue; }
    drawOv(s.ov, s.t0, s.t1, 'id', 0, 3);
    const o = D.ov[s.ov]; const u = ease(clamp((t - s.t0 - 1.0) / 1.0)); const out = 1 - clamp((t - s.t1) / 0.35);
    if (u > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); const [ax, ay] = toS(o.b[0], o.b[1]); const [bx] = toS(o.b[2], o.b[1]); const yy = ay - 30; ctx.globalAlpha = out;
      ctx.lineWidth = 6; ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.moveTo(ax, yy); ctx.lineTo(ax + (bx - ax) * u, yy); ctx.stroke();
      for (const px of [ax, ax + (bx - ax) * u]) { ctx.beginPath(); ctx.moveTo(px, yy - 14); ctx.lineTo(px, yy + 14); ctx.stroke(); }
      if (u > 0.5) tag(ctx, (ax + bx) / 2, yy - 34, '± 5.100 km', 1.2 * back(clamp((u - 0.5) / 0.4)), '#ffd23f'); ctx.globalAlpha = 1; world(0); }
  }
};
const drawTop = (ctx: CanvasRenderingContext2D, t: number) => {
  const cam = camAt(t); const z = cam.z; const ox = W / 2 - cam.x * z, oy = H / 2 - cam.y * z; const toS = (x: number, y: number) => [x * z + ox, y * z + oy];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  const ts = tankState(t); const tankA = ts.rd.tank ? clamp((t - ts.rd.t) / 0.4) : 0;
  const TX = 1622, TY = 128, TR = 8.2;
  if (tankA > 0) {
    const rem = D.inA - ts.gone; const vis = Math.round((NTH * rem) / D.inA); const refill = clamp((t - ts.rd.t) / 0.8);
    const p = new Path2D(); for (let j = 0; j < Math.min(vis, Math.round(NTH * refill)); j++) hexPath(p, TX + TH[j][0] * TR, TY + TH[j][1] * TR, TR * 1.02);
    ctx.save(); ctx.globalAlpha = tankA; ctx.fillStyle = RED; ctx.fill(p); ctx.save(); ctx.clip(p); ctx.fillStyle = '#fff'; ctx.fillRect(TX - 100, TY, 200, 100); ctx.restore();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.stroke(p);
    const fr = rem / D.inA; face(ctx, TX, TY - 6, 9 + 9 * Math.sqrt(fr), t, fr < 0.15 ? 2 : fr < 0.45 ? 1 : 0, ts.last ? -1 : 0); ctx.restore();
  }
  // flying hexes
  if (ts.rd.tank) for (const e of ts.fs) { if (t < e.t || t > e.t + FLY + 0.05) continue; const n = Math.max(1, Math.min(10, Math.round((e.a / D.inA) * NTH)));
    const [txs, tys] = toS(e.m[0], e.m[1]); const j0 = Math.round((NTH * (D.inA - e.cum + e.a)) / D.inA);
    for (let q = 0; q < n; q++) { const st = e.t + 0.12 * (q / n); const u = clamp((t - st) / (FLY - 0.08)); if (u <= 0 || u >= 1) continue; const k = eOut(u);
      const hj = TH[Math.max(0, Math.min(NTH - 1, j0 - 1 - q))]; const sx0 = TX + hj[0] * TR, sy0 = TY + hj[1] * TR;
      const x = sx0 + (txs - sx0) * k, y = sy0 + (tys - sy0) * k - Math.sin(Math.PI * u) * (80 + 60 * hash(e.cnt * 31 + q));
      const p = new Path2D(); hexPath(p, x, y, TR * (1.1 - 0.4 * u)); ctx.fillStyle = q % 2 ? '#fff' : RED; ctx.fill(p); ctx.lineWidth = 1.5; ctx.strokeStyle = '#111'; ctx.stroke(p); } }
};
const TopCanvas: React.FC<{t: number}> = ({t}) => { const ref = useRef<HTMLCanvasElement>(null); useLayoutEffect(() => { const c = ref.current; if (c) drawTop(c.getContext('2d')!, t); }); return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />; };
const MapCanvas: React.FC<{t: number}> = ({t}) => { const ref = useRef<HTMLCanvasElement>(null); useLayoutEffect(() => { const c = ref.current; if (c) drawWorld(c.getContext('2d')!, t); }); return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />; };

// ---------- HUD ----------
const F = {fontFamily: 'Lilita', letterSpacing: 0.5} as const;
const FR = {fontFamily: 'Fredoka', fontWeight: 700} as const;
const stroke = (c = '#111', w = 5) => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'} as any);
const flagSrc = (c: string) => staticFile(`wflags/${c.toLowerCase()}.svg`);
const box = {background: '#fff', border: '4px solid #111', boxShadow: '0 5px 0 #111', borderRadius: 14} as const;
const Hud: React.FC<{t: number}> = ({t}) => {
  const ts = tankState(t); const rd = ts.rd; if (rd.i < 0) return null;
  const a = clamp((t - rd.t) / 0.35);
  const rem = D.inA - ts.cum; const pct = (rem / D.inA) * 100;
  const shown = ts.fs.filter((e) => t >= e.t + FLY); const list = shown.slice(-7);
  const pulse = ts.last && t < ts.last.t + FLY + 0.25 ? 1 + 0.14 * Math.sin(((t - ts.last.t - FLY) / 0.25) * Math.PI) : 1;
  return (<AbsoluteFill>
    {rd.title && <div style={{position: 'absolute', left: 22, top: 20, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', ...box, opacity: Math.max(0.0001, clamp((t - rd.t) / 0.3))}}>
      <span style={{...F, fontSize: 24, color: '#fff', background: '#1e63d6', padding: '2px 10px', borderRadius: 8}}>{rd.title}</span><span style={{...F, fontSize: 28, color: '#111'}}>{rd.sub}</span></div>}
    {rd.tank && <div style={{opacity: a}}>
      <div style={{position: 'absolute', right: 22, top: 18, width: 360, height: 236, ...box}}>
        <div style={{position: 'absolute', left: 190, top: 14, width: 160, ...F, fontSize: 21, color: '#111', lineHeight: 1.05}}>SISA LUAS INDONESIA</div>
        <div style={{position: 'absolute', left: 190, top: 72, width: 160, ...F, fontSize: 30, color: RED}}>{nf(rem)}</div>
        <div style={{position: 'absolute', left: 190, top: 106, ...FR, fontSize: 17, color: '#555'}}>km²</div>
        <div style={{position: 'absolute', left: 16, right: 16, bottom: 14, height: 30, borderRadius: 9, background: '#e9e9e9', border: '3px solid #111', overflow: 'hidden'}}>
          <div style={{width: `${pct}%`, height: '100%', background: pct < 15 ? '#ff9800' : '#43c943'}} />
          <div style={{position: 'absolute', inset: 0, textAlign: 'center', ...F, fontSize: 20, lineHeight: '25px', color: '#111'}}>{pct.toFixed(1).replace('.', ',')}% TERSISA</div></div>
      </div>
      <div style={{position: 'absolute', right: 22, top: 270, width: 360, padding: '8px 14px 10px', ...box, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div style={{...F, fontSize: 24, color: '#111', lineHeight: 1}}>NEGARA<br />TERISI</div>
        <div style={{...F, fontSize: 74, lineHeight: 0.95, color: '#111', transform: `scale(${pulse})`}}>{ts.cnt}</div></div>
      <div style={{position: 'absolute', right: 22, top: 380, width: 360, display: 'flex', flexDirection: 'column', gap: 8}}>
        {list.map((e: any) => { const u = back(clamp((t - e.t - FLY) / 0.3)); return (
          <div key={e.c + e.r} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '6px 10px', borderRadius: 10, background: '#fff', border: '3px solid #111', transform: `translateX(${(1 - u) * 120}px)`, opacity: clamp(u)}}>
            <Img src={flagSrc(e.c)} style={{width: 54, height: 36, objectFit: 'cover', border: '2px solid #111', borderRadius: 4}} />
            <div style={{flex: 1, ...F, fontSize: e.n.length > 16 ? 20 : 25, color: '#111', lineHeight: 1}}>{e.n.toUpperCase()}</div>
            <div style={{...FR, fontSize: 15, color: '#666'}}>{e.a < 1000 ? nf(e.a) : nf(e.a / 1000) + 'rb'} km²</div></div>); })}
      </div></div>}
  </AbsoluteFill>);
};

// ---------- cards ----------
const ratioTxt = (big: number, small: number) => { const r = big / small; if (r >= 1.95) { const v = r < 10 ? (Math.round(r * 10) / 10).toString().replace('.', ',') : Math.round(r).toString(); return `${v}× LEBIH BESAR`; } return `${Math.max(1, Math.round((r - 1) * 100))}% LEBIH BESAR`; };
const Cards: React.FC<{t: number}> = ({t}) => {
  const out: React.ReactNode[] = []; const rd = roundAt(t); const cx = rd.tank ? 770 : 960;
  for (const c of D.cards as any[]) {
    if (t < c.t0 || t >= c.t1) continue;
    const u = back(clamp((t - c.t0) / 0.35)); const o = 1 - clamp((t - c.t1 + 0.3) / 0.3); const key = c.k + c.t0;
    const top = (y: number, inner: React.ReactNode, extra: any = {}) => out.push(<div key={key} style={{position: 'absolute', top: y, left: cx, opacity: o, transform: `translateX(-50%) scale(${u})`, textAlign: 'center', whiteSpace: 'nowrap', ...extra}}>{inner}</div>);
    if (c.k === 'title') out.push(<AbsoluteFill key={key} style={{opacity: o}}><div style={{position: 'absolute', top: 90, width: '100%', textAlign: 'center'}}>
      <div style={{...F, fontSize: 118, color: '#fff', ...stroke('#111', 14), transform: `scale(${u})`}}>INDONESIA <span style={{color: '#ffd23f'}}>LEBIH BESAR</span></div>
      <div style={{...F, fontSize: 84, color: '#fff', ...stroke('#111', 12), transform: `scale(${back(clamp((t - c.t0 - 0.25) / 0.35))})`}}>DARI YANG KAMU KIRA!</div></div></AbsoluteFill>);
    if (c.k === 'pulau') { const n = Math.round(17000 * eOut(clamp((t - c.t0) / 1.6))); top(860, <div style={{padding: '10px 34px', ...box}}><span style={{...F, fontSize: 70, color: RED}}>{nf(n)}+</span> <span style={{...F, fontSize: 52, color: '#111'}}>PULAU</span></div>); }
    if (c.k === 'area') { const n = Math.round(D.inA * eOut(clamp((t - c.t0) / 1.8))); top(70, <div style={{padding: '12px 36px 16px', ...box}}><div style={{...F, fontSize: 38, color: '#1e63d6'}}>LUAS TOTAL INDONESIA</div><div style={{...F, fontSize: 96, color: RED, lineHeight: 1}}>{nf(n)} km²</div></div>); }
    if (c.k === 'ukuran') top(60, <div style={{padding: '12px 36px 14px', ...box, background: '#ffd23f'}}><div style={{...F, fontSize: 60, color: '#111', lineHeight: 1}}>SEMUA UKURAN ASLI</div><div style={{...F, fontSize: 32, color: '#111'}}>PERBANDINGAN LUAS SEBENARNYA</div></div>, {transform: `translateX(-50%) rotate(-1.5deg) scale(${u})`});
    if (c.k === 'question') top(780, <div style={{...F, fontSize: 92, color: '#fff', ...stroke('#111', 12)}}>SEBERAPA BESAR <span style={{color: '#ffd23f'}}>INDONESIA?</span></div>);
    if (c.k === 'banner') top(360, <div style={{padding: '14px 50px 20px', borderRadius: 22, background: '#fff', border: '6px solid #111', boxShadow: '0 9px 0 #111', minWidth: 560}}><div style={{...F, fontSize: 42, color: '#1e63d6'}}>{c.a}</div><div style={{...F, fontSize: c.b.length > 14 ? 70 : 92, color: '#111', lineHeight: 1}}>{c.b}</div></div>);
    if (c.k === 'mode') top(70, <div style={{padding: '10px 32px 14px', borderRadius: 18, background: '#ffd23f', border: '5px solid #111', boxShadow: '0 7px 0 #111'}}><div style={{...F, fontSize: 58, color: '#111', lineHeight: 1}}>MODE MAKSIMAL</div><div style={{...F, fontSize: 30, color: '#111'}}>MULAI DARI NEGARA TERKECIL</div></div>, {transform: `translateX(-50%) rotate(-2deg) scale(${u})`});
    if (c.k === 'result') top(70, <div style={{padding: '12px 40px 16px', borderRadius: 20, background: '#fff', border: '6px solid #111', boxShadow: '0 9px 0 #111'}}><div style={{...F, fontSize: 110, color: '#2fae3a', lineHeight: 1, ...stroke('#111', 6)}}>{c.n} {c.a}</div><div style={{...F, fontSize: 36, color: '#111'}}>{c.b}</div></div>);
    if (c.k === 'final') out.push(<AbsoluteFill key={key}><AbsoluteFill style={{background: `rgba(15,25,45,${0.45 * clamp((t - c.t0) / 0.3) * o})`}} /><div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', opacity: o, transform: `scale(${u})`}}>
      <div style={{...F, fontSize: 56, color: '#fff', ...stroke('#111', 8)}}>INDONESIA BISA MENGISI</div>
      <div style={{...F, fontSize: 200, color: '#ffd23f', lineHeight: 1, ...stroke('#111', 16)}}>{c.n} NEGARA</div>
      <div style={{...F, fontSize: 56, color: '#fff', ...stroke('#111', 8)}}>DI SELURUH DUNIA!</div></div></AbsoluteFill>);
    if (c.k === 'rank') out.push(<div key={key} style={{position: 'absolute', top: 800, left: 960, opacity: o, transform: `translateX(-50%) rotate(-2deg) scale(${u})`, padding: '10px 34px', borderRadius: 16, background: RED, border: '5px solid #111', boxShadow: '0 7px 0 #111', whiteSpace: 'nowrap'}}><span style={{...F, fontSize: 54, color: '#fff'}}>NEGARA TERBESAR KE-14 DI DUNIA</span></div>);
    if (c.k === 'q') out.push(<AbsoluteFill key={key}><AbsoluteFill style={{background: 'rgba(15,25,45,0.55)'}} /><div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', transform: `scale(${u})`}}>
      <div style={{...F, fontSize: 84, color: '#fff', ...stroke('#111', 12)}}>NEGARA MANA YANG</div>
      <div style={{...F, fontSize: 104, color: '#ffd23f', ...stroke('#111', 14)}}>PALING MENGEJUTKAN?</div>
      <div style={{...F, fontSize: 52, color: '#fff', ...stroke('#111', 7), marginTop: 6}}>TULIS DI KOMENTAR!</div></div></AbsoluteFill>);
  }
  for (const e of FAILS) { if (t < e.t + 0.2 || t >= e.t1) continue; const u = back(clamp((t - e.t - 0.2) / 0.3)); const o = 1 - clamp((t - e.t1 + 0.3) / 0.3);
    out.push(<div key={'f' + e.t} style={{position: 'absolute', top: 70, left: cx, opacity: o, transform: `translateX(-50%) scale(${u})`, padding: '12px 30px 14px', borderRadius: 18, background: '#fff', border: '5px solid #111', boxShadow: '0 7px 0 #111', whiteSpace: 'nowrap', textAlign: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'center'}}><Img src={flagSrc(e.c)} style={{width: 78, height: 52, objectFit: 'cover', border: '3px solid #111', borderRadius: 6}} /><div style={{...F, fontSize: 60, color: '#e53935', lineHeight: 1}}>{e.n.toUpperCase()} TIDAK MUAT!</div></div>
      <div style={{...F, fontSize: 32, color: '#111', marginTop: 4}}>KURANG {nf(e.short)} km²</div></div>); }
  for (const v of VS) { if (t < v.t0 + 0.3 || t >= v.t1 + 0.2) continue; const u = back(clamp((t - v.t0 - 0.3) / 0.35)); const o = 1 - clamp((t - v.t1 + 0.1) / 0.3);
    const mx = Math.max(v.wa, v.a); const bar = (val: number, col: string, k: number) => { const g = eOut(clamp((t - v.t0 - 0.6 - k * 0.25) / 0.8)); return <div style={{width: 330, height: 26, borderRadius: 8, background: '#e9e9e9', border: '3px solid #111', overflow: 'hidden'}}><div style={{width: `${(val / mx) * 100 * g}%`, height: '100%', background: col}} /></div>; };
    const vr = clamp((t - v.t0 - 1.6) / 0.3); const winName = v.win ? v.who : v.n.toUpperCase(); const tight = Math.max(v.wa, v.a) / Math.min(v.wa, v.a) < 1.05;
    const row = (fl: string, nm: string, val: number, col: string, k: number) => <div style={{display: 'flex', alignItems: 'center', gap: 12, height: 50}}><Img src={flagSrc(fl)} style={{width: 60, height: 40, objectFit: 'cover', border: '3px solid #111', borderRadius: 5}} /><div style={{width: 300, ...F, fontSize: nm.length > 14 ? 26 : 32, color: '#111', textAlign: 'left'}}>{nm}</div><div style={{width: 190, ...F, fontSize: 28, color: '#333', textAlign: 'right'}}>{nf(val)} km²</div>{bar(val, col, k)}</div>;
    out.push(<div key={'v' + v.t0} style={{position: 'absolute', top: 20, left: 960, opacity: o, transform: `translateX(-50%) scale(${u})`, padding: '10px 22px 12px', borderRadius: 18, background: '#fff', border: '5px solid #111', boxShadow: '0 7px 0 #111', whiteSpace: 'nowrap'}}>
      {row('id', v.who, v.wa, RED, 0)}{row(v.c, v.n.toUpperCase(), v.a, '#1e63d6', 1)}
      <div style={{position: 'absolute', left: '50%', bottom: -62, transform: `translateX(-50%) rotate(-2deg) scale(${back(vr)})`, opacity: vr > 0 ? 1 : 0, padding: '6px 26px', borderRadius: 14, background: v.win ? '#2fae3a' : '#e53935', border: '4px solid #111', boxShadow: '0 5px 0 #111', ...F, fontSize: 38, color: '#fff'}}>{winName} MENANG{tight ? ' TIPIS' : ''}! · {ratioTxt(mx, Math.min(v.wa, v.a))}</div></div>); }
  for (const s of SPANS) { if (s.kind === 'sabang' || t < s.t0 + 0.5 || t >= s.t1) continue; const u = back(clamp((t - s.t0 - 0.5) / 0.35)); const o = 1 - clamp((t - s.t1 + 0.3) / 0.3);
    out.push(<div key={'s' + s.t0} style={{position: 'absolute', bottom: 40, left: 960, opacity: o, transform: `translateX(-50%) scale(${u})`, padding: '10px 30px', borderRadius: 16, background: '#ffd23f', border: '5px solid #111', boxShadow: '0 7px 0 #111', whiteSpace: 'nowrap', ...F, fontSize: 46, color: '#111'}}>{s.lab}</div>); }
  return <AbsoluteFill>{out}</AbsoluteFill>;
};
export const IndoBesar: React.FC = () => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  return (<AbsoluteFill style={{background: '#4fa3df'}}><MapCanvas t={t} /><Hud t={t} /><TopCanvas t={t} /><Cards t={t} /></AbsoluteFill>); };
export const ibFrames = (fps: number) => Math.round(D.dur * fps);
