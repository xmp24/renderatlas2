// How Many Countries Fit Inside JAPAN? — hex fill, flags packed into Japan (1 hex = 500 km²)
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import {PIECES} from './PolyWorld';
import {COUNTRIES, MAINCOL} from './HexWorld';
import {flagK, drawCover} from './flagfit';
import DJ from './hw/fitjp2.json';

const fh = delayRender('fit-fonts');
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
// per-country easing families so no two countries move the same way
const EASES = [(u: number) => eOut(u), (u: number) => back(u), (u: number) => ease(u), (u: number) => 1 - Math.pow(1 - u, 5), (u: number) => Math.sin((u * Math.PI) / 2)];

// ---------- geometry ----------
const HX: number[][] = (D.hex as number[][]).map(([x, y]) => [x / 4, y / 4]);
const NH = HX.length; const HR = D.hr / 4;
const hexPath = (p: Path2D, x: number, y: number, r: number) => { for (let k = 0; k < 6; k++) { const a = (Math.PI / 3) * k; const px = x + r * Math.cos(a), py = y + r * Math.sin(a); if (k === 0) p.moveTo(px, py); else p.lineTo(px, py); } p.closePath(); };
let GRID: Path2D | null = null;
const grid = () => { if (!GRID && typeof Path2D !== 'undefined') { GRID = new Path2D(); for (const [x, y] of HX) hexPath(GRID, x, y, HR * 0.985); } return GRID!; };
const SUFX = new Float64Array(NH + 1), SUFY = new Float64Array(NH + 1);
for (let i = NH - 1; i >= 0; i--) { SUFX[i] = SUFX[i + 1] + HX[i][0]; SUFY[i] = SUFY[i + 1] + HX[i][1]; }
let INDIA: Path2D | null = null;
const india = () => { if (!INDIA && typeof Path2D !== 'undefined') { INDIA = new Path2D(); PIECES.forEach((p, i) => { if ((D.inPieces as number[]).includes(i) && p.path) INDIA!.addPath(p.path); }); } return INDIA!; };

type Ev = any;
const EV: Ev[] = D.ev;
EV.forEach((e: Ev, idx: number) => {
  e.idx = idx; e.h = hash(idx + 7);
  if (e.fit) { e.i0 = Math.ceil(e.s0 - 0.5); e.i1 = Math.max(e.i0, Math.ceil(e.s1 - 0.5)); e.frac = (e.s1 - e.s0); }
  e.bcx = (e.b[0] + e.b[2]) / 2; e.bcy = (e.b[1] + e.b[3]) / 2;
  e.flyT = 0.45 + 0.4 * hash(idx * 3 + 1);            // shape travel time
  e.hexT = 0.28 + 0.3 * hash(idx * 5 + 2);            // each hex flight time
  e.arc = (hash(idx * 11 + 3) - 0.5) * 2;              // arc direction/height
  e.ez = EASES[Math.floor(hash(idx * 13 + 4) * EASES.length)];
  e.spin = (hash(idx * 17 + 5) - 0.5) * 0.5;
});
const ROUNDS: any[] = D.rounds;
const roundAt = (t: number) => { let r = -1; for (const x of ROUNDS) if (t >= x.t) r = x.i; return r; };
const camAt = (t: number) => {
  const K = D.cam as number[][]; let st = {x: K[0][1], y: K[0][2], s: K[0][3]};
  for (let i = 1; i < K.length; i++) {
    const [t0, x, y, s, dur] = K[i]; if (t < t0) break;
    const u = dur > 0 ? ease(clamp((t - t0) / dur)) : 1;
    st = {x: st.x + (x - st.x) * u, y: st.y + (y - st.y) * u, s: Math.exp(Math.log(st.s) + (Math.log(s) - Math.log(st.s)) * u)};
  }
  return {cx: st.x, cy: st.y, s: st.s};
};
// state of the current round at time t
const roundState = (t: number) => {
  const r = roundAt(t); const evs = EV.filter((e) => e.r === r && t >= e.t);
  let filled = 0, cnt = 0, pct = 0; let cur: Ev | null = null; let nofit: Ev | null = null;
  for (const e of evs) {
    if (e.fit && t >= e.tp) { const u = clamp((t - e.tp) / Math.max(0.05, e.te - e.tp)); filled = Math.max(filled, e.i0 + Math.floor((e.i1 - e.i0) * u)); cnt = e.cnt; pct = e.pct; }
    if (!e.fit && t >= e.nofit && t < e.t1 + 0.4) nofit = e;
    cur = e;
  }
  if (cnt) { const last = evs.filter((e) => e.fit && t >= e.tp).pop(); if (last) { const u = clamp((t - last.tp) / Math.max(0.05, last.te - last.tp)); const prevPct = last.pct - (last.a / D.inA) * 100; pct = prevPct + (last.pct - prevPct) * u; } }
  return {r, evs, filled, cnt, pct, cur, nofit};
};

const piecesPath = (e: Ev) => { if (!e._p && typeof Path2D !== 'undefined') { e._p = new Path2D(); for (const i of e.pcs) { const p = PIECES[i]; if (p && p.path) e._p.addPath(p.path); } } return e._p as Path2D; };
const ownPath = (e: Ev, n: number) => { // path of the first n owned hexes (cached when complete)
  if (n >= e.i1 - e.i0 && e._own) return e._own as Path2D;
  const p = new Path2D(); for (let i = e.i0; i < e.i0 + n; i++) hexPath(p, HX[i][0], HX[i][1], HR * 1.04);
  if (n >= e.i1 - e.i0) e._own = p; return p;
};
const ownBox = (e: Ev) => { if (!e._bx) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = e.i0; i < e.i1; i++) { x0 = Math.min(x0, HX[i][0]); y0 = Math.min(y0, HX[i][1]); x1 = Math.max(x1, HX[i][0]); y1 = Math.max(y1, HX[i][1]); } e._bx = [x0 - HR, y0 - HR, x1 + HR, y1 + HR]; } return e._bx; };

// where the staged shape is at time t (world units) and its scale
const shapeAt = (e: Ev, t: number) => {
  const u = clamp((t - e.t) / e.flyT); const k = e.ez(u);
  const tx = e.sx, ty = e.sy; const ts = e.f * e.zoom;
  const x = e.bcx + (tx - e.bcx) * k, y = e.bcy + (ty - e.bcy) * k;
  const lift = Math.sin(Math.PI * clamp(u)) * e.arc * 60;
  const s = Math.exp(Math.log(Math.max(0.05, 1)) + (Math.log(ts) - Math.log(Math.max(0.05, 1))) * eOut(u));
  return {x: x + lift * 0.3, y: y - Math.abs(lift), s, u};
};

const drawWorld = (ctx: CanvasRenderingContext2D, t: number) => {
  const cam = camAt(t); const s = cam.s; const S4 = s * 4;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5fb0e6'); g.addColorStop(1, '#3f93d4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const ox = W / 2 - cam.cx * s, oy = H / 2 - cam.cy * s;
  ctx.setTransform(S4, 0, 0, S4, ox, oy);
  const vx0 = cam.cx - W / 2 / s, vx1 = cam.cx + W / 2 / s, vy0 = cam.cy - H / 2 / s, vy1 = cam.cy + H / 2 / s;
  // land
  for (const p of PIECES) {
    if (!p.path) continue; const b = p.bbox; if (b[2] < vx0 || b[0] > vx1 || b[3] < vy0 || b[1] > vy1) continue;
    ctx.fillStyle = '#f3ead2'; ctx.fill(p.path); ctx.lineWidth = 1.2 / S4; ctx.strokeStyle = '#c4b590'; ctx.stroke(p.path);
  }
  const st = roundState(t);
  const IP = india();
  // India: flag during title, then green with hex grid
  const greenU = clamp((t - D.greenT) / 1.2);
  ctx.save(); ctx.clip(IP);
  const ib = D.ib.map((v: number) => v);
  if (greenU < 1) { const fl = flagK(D.inK); if (fl) drawCover(ctx, fl, ib[0], ib[1], ib[2] - ib[0], ib[3] - ib[1]); }
  if (greenU > 0) {
    ctx.save(); const R = greenU * (ib[2] - ib[0]) * 1.6; ctx.beginPath(); ctx.arc(ib[0], (ib[1] + ib[3]) / 2, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#5cc44c'; ctx.fillRect(ib[0] - 5, ib[1] - 5, ib[2] - ib[0] + 10, ib[3] - ib[1] + 10);
    ctx.lineWidth = 1.1 / S4; ctx.strokeStyle = 'rgba(30,110,30,0.55)'; ctx.stroke(grid());
    ctx.restore();
  }
  // packed flags of this round
  const hlast = ROUNDS.find((x) => x.i === st.r);
  const resetU = hlast ? clamp((t - hlast.t) / 0.5) : 1;
  for (const e of st.evs) {
    if (!e.fit || t < e.tp) continue;
    const n = e.i1 - e.i0; const u = clamp((t - e.tp) / Math.max(0.05, e.te - e.tp)); const vis = Math.floor(n * u);
    const fl = flagK(e.k);
    if (n > 0 && vis > 0) {
      const bx = ownBox(e); ctx.save(); ctx.clip(ownPath(e, vis)); ctx.fillStyle = MAINCOL[e.k] || '#888'; ctx.fillRect(bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1]);
      if (fl) drawCover(ctx, fl, bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1]);
      ctx.restore();
    } else if (n === 0 && t >= e.te - 0.05) {
      // smaller than one hex: mini hex
      const j = Math.min(NH - 1, Math.max(0, Math.floor(e.s0))); const rr = HR * Math.max(0.3, Math.sqrt(Math.min(1, e.frac))) * back(clamp((t - e.te + 0.05) / 0.3));
      const p = new Path2D(); const jx = (hash(e.idx) - 0.5) * HR * 0.8, jy = (hash(e.idx + 99) - 0.5) * HR * 0.8; hexPath(p, HX[j][0] + jx, HX[j][1] + jy, rr);
      ctx.save(); ctx.clip(p); if (fl) drawCover(ctx, fl, HX[j][0] + jx - rr, HX[j][1] + jy - rr, rr * 2, rr * 2); ctx.restore();
      ctx.lineWidth = 0.6 / S4; ctx.strokeStyle = '#222'; ctx.stroke(p);
    }
  }
  // hex texture over flags
  ctx.lineWidth = 0.9 / S4; ctx.strokeStyle = 'rgba(0,0,0,0.22)'; if (st.filled > 0 || greenU > 0) ctx.stroke(grid());
  ctx.restore();
  ctx.lineWidth = 3.2 / S4; ctx.strokeStyle = '#1f6b1f'; ctx.stroke(IP);
  void resetU;

  // flying hexes (each country with its own flight time + arc)
  for (const e of st.evs) {
    if (!e.fit || t < e.tp - 0.6 || t > e.te + 0.6) continue;
    const n = Math.max(1, e.i1 - e.i0); const sh = shapeAt(e, e.tp);
    const col = MAINCOL[e.k] || '#999';
    for (let q = 0; q < n; q++) {
      const tj = e.tp + (e.te - e.tp) * (q / n); const u = (t - (tj - e.hexT)) / e.hexT; if (u <= 0 || u >= 1) continue;
      const i = Math.min(NH - 1, e.i0 + q);
      const hq = hash(e.idx * 1000 + q); const sx0 = sh.x + (hq - 0.5) * (e.b[2] - e.b[0]) * sh.s * 0.8, sy0 = sh.y + (hash(q * 7 + e.idx) - 0.5) * (e.b[3] - e.b[1]) * sh.s * 0.8;
      const k = e.ez(u); const x = sx0 + (HX[i][0] - sx0) * k, y = sy0 + (HX[i][1] - sy0) * k - Math.sin(Math.PI * u) * (8 + 14 * Math.abs(e.arc));
      const p = new Path2D(); hexPath(p, x, y, HR * (0.7 + 0.3 * u)); ctx.fillStyle = col; ctx.fill(p); ctx.lineWidth = 0.5 / S4; ctx.strokeStyle = '#0006'; ctx.stroke(p);
    }
  }
  // staged country shapes
  for (const e of st.evs) {
    const end = e.fit ? e.te : e.t1 + 0.6; if (t > end) continue;
    const sh = shapeAt(e, t);
    let a = 1; let sc = sh.s;
    if (e.fit && t > e.tp) { const u = clamp((t - e.tp) / Math.max(0.05, e.te - e.tp)); a = 1 - u; sc *= 1 - 0.25 * u; }
    let ox2 = 0, oy2 = 0;
    if (!e.fit && t > e.t1) { const u = clamp((t - e.t1) / 0.6); ox2 = -u * u * 3000; a = 1 - u; }
    if (!e.fit && !e.solo && t > e.nofit && t < e.t1) { ox2 += Math.sin(t * 60) * 3 * (1 - clamp((t - e.nofit) / 0.6)); }
    const bob = Math.sin(t * 3 + e.idx) * 2 * (1 - clamp((t - e.t) / 2));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(sh.x + ox2, sh.y + oy2 + bob); ctx.rotate(e.spin * (1 - sh.u)); ctx.scale(sc, sc); ctx.translate(-e.bcx, -e.bcy);
    const P = e.pcs.length ? piecesPath(e) : (() => { const q = new Path2D(); hexPath(q, e.bcx, e.bcy, (e.b[2] - e.b[0]) / 2); return q; })(); const fl = flagK(e.k);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.fillStyle = MAINCOL[e.k] || '#999'; ctx.fill(P); ctx.restore();
    ctx.save(); ctx.clip(P); if (fl) drawCover(ctx, fl, e.b[0], e.b[1], e.b[2] - e.b[0], e.b[3] - e.b[1]);
    if (!e.fit && !e.solo && t > e.nofit) { ctx.fillStyle = `rgba(230,30,30,${0.25 + 0.15 * Math.sin(t * 10)})`; ctx.fillRect(e.b[0], e.b[1], e.b[2] - e.b[0], e.b[3] - e.b[1]); }
    ctx.restore();
    ctx.lineWidth = 2.2 / (S4 * sc); ctx.strokeStyle = '#fff'; ctx.stroke(P); ctx.lineWidth = 1 / (S4 * sc); ctx.strokeStyle = '#111'; ctx.stroke(P);
    ctx.restore();
  }
  // India's face (centroid of the free space)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (greenU > 0.6) {
    const F = Math.min(NH - 1, st.filled); const free = NH - F; const cx = SUFX[F] / free, cy = SUFY[F] / free;
    const X = cx * S4 + ox, Y = cy * S4 + oy;
    const e = clamp(Math.sqrt(free) * HR * S4 * 0.13, 10, 46) * clamp((greenU - 0.6) / 0.4);
    drawFace(ctx, X, Y, e, t, st);
  }
  // zoom labels for tiny countries
  for (const e of st.evs) { if (e.zoom <= 1 || t > (e.fit ? e.tp : e.t1)) continue; const sh = shapeAt(e, t); if (sh.u < 0.9) continue;
    const X = sh.x * S4 + ox, Y = (sh.y + (e.b[3] - e.b[1]) * sh.s * 0.5) * S4 + oy + 22;
    ctx.font = '22px Lilita'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#111'; ctx.strokeText(`ZOOM ×${e.zoom}`, X, Y); ctx.fillStyle = '#ffd23f'; ctx.fillText(`ZOOM ×${e.zoom}`, X, Y); }
};
const drawFace = (ctx: CanvasRenderingContext2D, x: number, y: number, e: number, t: number, st: any) => {
  const pct = st.pct; const scared = !!st.nofit && !st.nofit.solo; const worry = clamp((pct - 55) / 35);
  const blink = (t % 4.1) < 0.12 ? 0.15 : 1; const gap = e * 1.15;
  const look = st.cur ? -1 : 0;
  // blush
  ctx.fillStyle = 'rgba(255,110,140,0.45)'; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sgn * gap * 1.25, y + e * 0.95, e * 0.45, e * 0.25, 0, 0, Math.PI * 2); ctx.fill(); }
  for (const sgn of [-1, 1]) {
    const ex = x + sgn * gap / 2 * 1.6, ey = y; const ry = e * (scared ? 1.0 : 0.85) * blink;
    ctx.beginPath(); ctx.ellipse(ex, ey, e * 0.62, ry, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = Math.max(2, e * 0.13); ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.save(); ctx.clip(); const pr = e * (scared ? 0.22 : 0.34); ctx.beginPath(); ctx.arc(ex + look * e * 0.18, ey + e * 0.08, pr, 0, Math.PI * 2); ctx.fillStyle = '#111'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + look * e * 0.18 - pr * 0.35, ey + e * 0.08 - pr * 0.4, pr * 0.32, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
    if (worry > 0.05 || scared) { ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, e * 0.16); ctx.strokeStyle = '#111'; const w = scared ? 1 : worry; ctx.beginPath(); ctx.moveTo(ex - sgn * e * 0.55, ey - e * (0.95 + 0.1 * w)); ctx.lineTo(ex + sgn * e * 0.35, ey - e * (0.95 + 0.35 * w)); ctx.stroke(); }
  }
  // mouth
  ctx.lineCap = 'round'; ctx.strokeStyle = '#111'; ctx.lineWidth = Math.max(2, e * 0.14);
  if (scared) { ctx.beginPath(); ctx.ellipse(x, y + e * 1.35, e * 0.28, e * 0.36, 0, 0, Math.PI * 2); ctx.fillStyle = '#5a1010'; ctx.fill(); ctx.stroke(); }
  else if (worry > 0.4) { ctx.beginPath(); ctx.moveTo(x - e * 0.4, y + e * 1.35); for (let k = 0; k <= 4; k++) ctx.lineTo(x - e * 0.4 + k * e * 0.2, y + e * 1.35 + (k % 2 ? -1 : 1) * e * 0.08); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(x, y + e * 1.05, e * 0.35, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  // sweat
  if (worry > 0.55 || scared) { const k = (t * 1.3) % 1; const sx = x + gap * 1.5, sy = y - e * 0.6 + k * e * 1.2; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.moveTo(sx, sy - e * 0.35); ctx.quadraticCurveTo(sx + e * 0.22, sy, sx, sy + e * 0.12); ctx.quadraticCurveTo(sx - e * 0.22, sy, sx, sy - e * 0.35); ctx.fillStyle = '#7fd3ff'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1; }
};
const MapCanvas: React.FC<{t: number}> = ({t}) => { const ref = useRef<HTMLCanvasElement>(null); useLayoutEffect(() => { const c = ref.current; if (c) drawWorld(c.getContext('2d')!, t); }); return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />; };

// ---------- HUD ----------
const F = {fontFamily: 'Lilita', letterSpacing: 0.5} as const;
const stroke = (c = '#111', w = 5) => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'} as any);
const nf = (v: number) => Math.round(v).toLocaleString('en-US');
const flagSrc = (c: string) => staticFile(`wflags/${c.toLowerCase()}.svg`);
const Hud: React.FC<{t: number}> = ({t}) => {
  if (t < D.introEnd - 0.3 || t >= D.endT) return null;
  const st = roundState(t); const rd = ROUNDS.find((x) => x.i === st.r);
  const o = clamp((t - D.introEnd + 0.3) / 0.4);
  const pct = Math.max(0, st.nofit ? st.nofit.pct : st.pct); const full = pct >= 99.95;
  const solo = !!(st.nofit && st.nofit.solo); const barCol = st.nofit ? (solo ? '#43c943' : '#e53935') : pct > 90 ? '#ff9800' : '#43c943';
  const cur = st.cur; const curU = cur ? back(clamp((t - cur.t) / 0.35)) : 0;
  const queue = rd ? EV.filter((e) => e.r === st.r && e.t > t).slice(0, 4) : [];
  const pulse = st.cur && st.cur.fit && t >= st.cur.tp && t < st.cur.tp + 0.25 ? 1 + 0.12 * Math.sin(((t - st.cur.tp) / 0.25) * Math.PI) : 1;
  return (
    <AbsoluteFill style={{opacity: o}}>
      {rd && <div style={{position: 'absolute', left: 22, top: 20, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', borderRadius: 12, background: '#fff', border: '4px solid #111', boxShadow: '0 5px 0 #111'}}>
        <span style={{...F, fontSize: 24, color: '#fff', background: '#1e63d6', padding: '2px 10px', borderRadius: 8}}>{rd.title}</span>
        <span style={{...F, fontSize: 26, color: '#111'}}>{rd.sub}</span></div>}
      <div style={{position: 'absolute', right: 22, top: 20, width: 330, padding: '10px 16px 14px', borderRadius: 14, background: '#fff', border: '4px solid #111', boxShadow: '0 5px 0 #111'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
          <div style={{...F, fontSize: 20, color: '#111'}}>INSIDE JAPAN 🇯🇵</div>
          <div style={{...F, fontSize: 54, lineHeight: 0.9, color: '#111', transform: `scale(${pulse})`}}>{st.cnt}</div>
        </div>
        <div style={{position: 'relative', height: 30, marginTop: 6, borderRadius: 9, background: '#e9e9e9', border: '3px solid #111', overflow: 'hidden'}}>
          <div style={{width: `${Math.min(100, pct)}%`, height: '100%', background: barCol}} />
          <div style={{position: 'absolute', inset: 0, textAlign: 'center', ...F, fontSize: 21, lineHeight: '25px', color: '#111'}}>{st.nofit ? (pct >= 1000 ? `${Math.round(pct / 100)}× TOO BIG!` : `${pct.toFixed(1)}% · ${solo ? 'FITS ALONE!' : "DOESN'T FIT!"}`) : `${pct < 10 ? pct.toFixed(2) : pct.toFixed(1)}% FULL${full ? '!' : ''}`}</div>
        </div>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 15, color: '#555', marginTop: 5}}>{nf(st.nofit ? st.nofit.left : D.inA * (1 - Math.min(100, pct) / 100))} km² free</div>
      </div>
      <div style={{position: 'absolute', left: 22, bottom: 22, display: 'flex', gap: 12, alignItems: 'flex-end'}}>
        <div style={{padding: '8px 12px', borderRadius: 12, background: '#fff', border: '4px solid #111', boxShadow: '0 5px 0 #111', ...F, fontSize: 20, color: '#111', textAlign: 'center', lineHeight: 1.1}}>⬢ 1 HEX<br /><span style={{fontSize: 16}}>= 500 km²</span></div>
        {cur && <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', borderRadius: 12, background: (cur.fit || cur.solo) ? '#fff7d6' : '#ffe0e0', border: '4px solid #111', boxShadow: '0 5px 0 #111', transform: `scale(${curU})`, transformOrigin: 'left bottom'}}>
          <Img src={flagSrc(cur.c)} style={{width: 72, height: 48, objectFit: 'cover', border: '3px solid #111', borderRadius: 5}} />
          <div><div style={{...F, fontSize: cur.n.length > 16 ? 26 : 32, color: '#111', lineHeight: 1}}>{cur.n.toUpperCase()}</div>
            <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 19, color: '#444'}}>{cur.a < 10 ? cur.a.toFixed(2) : nf(cur.a)} km²</div></div>
          <div style={{...F, fontSize: 30, color: '#fff', background: (cur.fit || cur.solo) ? '#2fae3a' : '#e53935', borderRadius: 999, width: 44, height: 44, textAlign: 'center', lineHeight: '44px', border: '3px solid #111'}}>{(cur.fit || cur.solo) ? '✓' : '✗'}</div>
        </div>}
      </div>
      {queue.length > 0 && <div style={{position: 'absolute', right: 22, bottom: 22, display: 'flex', gap: 10, padding: '8px 12px', borderRadius: 12, background: '#fff', border: '4px solid #111', boxShadow: '0 5px 0 #111', alignItems: 'center'}}>
        <span style={{...F, fontSize: 18, color: '#777'}}>NEXT</span>
        {queue.map((e, i) => <Img key={e.idx} src={flagSrc(e.c)} style={{width: 54 - i * 6, height: 36 - i * 4, objectFit: 'cover', border: '2px solid #111', borderRadius: 4, opacity: 1 - i * 0.15}} />)}
      </div>}
    </AbsoluteFill>
  );
};

// ---------- cards ----------
const Cards: React.FC<{t: number}> = ({t}) => {
  const out: React.ReactNode[] = [];
  for (const c of D.cards as any[]) {
    if (t < c.t0 || t >= c.t1) continue;
    const u = back(clamp((t - c.t0) / 0.35)); const o = 1 - clamp((t - c.t1 + 0.3) / 0.3);
    const key = c.k + c.t0;
    if (c.k === 'title') out.push(<AbsoluteFill key={key} style={{opacity: o}}><div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center'}}>
      <div style={{...F, fontSize: 96, color: '#fff', ...stroke('#111', 12), transform: `scale(${u})`}}>HOW MANY COUNTRIES</div>
      <div style={{...F, fontSize: 124, color: '#ffd23f', ...stroke('#111', 14), transform: `scale(${back(clamp((t - c.t0 - 0.25) / 0.35))})`}}>FIT INSIDE <span style={{color: '#ff3b3b'}}>JA</span><span style={{color: '#fff'}}>PAN</span>?</div></div></AbsoluteFill>);
    if (c.k === 'stats') out.push(<AbsoluteFill key={key} style={{opacity: o}}><div style={{position: 'absolute', top: 70, left: '50%', transform: `translateX(-50%) scale(${u})`, padding: '16px 30px', borderRadius: 18, background: '#fff', border: '5px solid #111', boxShadow: '0 7px 0 #111', textAlign: 'center'}}>
      <div style={{...F, fontSize: 52, color: '#111'}}>🇯🇵 JAPAN · {nf(D.inA)} km² <span style={{fontSize: 26}}>(LAND + WATER)</span></div>
      <div style={{...F, fontSize: 30, color: '#2f8f2f'}}>1 HEX = 500 km² · {nf(D.nh)} HEXAGONS</div></div></AbsoluteFill>);
    if (c.k === 'comment') out.push(<AbsoluteFill key={key} style={{opacity: o}}><div style={{position: 'absolute', top: 70, left: '50%', transform: `translateX(-50%) rotate(-2deg) scale(${u})`, padding: '16px 30px', borderRadius: 18, background: '#ffd23f', border: '5px solid #111', boxShadow: '0 7px 0 #111', textAlign: 'center'}}>
      <div style={{...F, fontSize: 50, color: '#111'}}>HOW MANY FIT? 🤔</div>
      <div style={{...F, fontSize: 30, color: '#111'}}>GUESS IN THE COMMENTS 👇 WE CHECK AT THE END</div></div></AbsoluteFill>);
    if (c.k === 'round') out.push(<AbsoluteFill key={key} style={{opacity: o}}><div style={{position: 'absolute', top: 380, left: '50%', transform: `translateX(-50%) scale(${u})`, padding: '14px 44px 20px', borderRadius: 20, background: '#fff', border: '6px solid #111', boxShadow: '0 9px 0 #111', textAlign: 'center', minWidth: 620}}>
      <div style={{...F, fontSize: 40, color: '#1e63d6'}}>{c.a}</div>
      <div style={{...F, fontSize: 80, color: '#111', lineHeight: 1}}>{c.b}</div></div></AbsoluteFill>);
    if (c.k === 'nofit') { const dk = clamp((t - c.t0) / 0.3) * o; out.push(<AbsoluteFill key={key}><AbsoluteFill style={{background: `rgba(15,25,45,${0.45 * dk})`}} /><div style={{position: 'absolute', top: 118, left: '50%', opacity: o, transform: `translateX(-50%) scale(${u})`, padding: '14px 36px 18px', borderRadius: 20, background: '#fff', border: '6px solid #111', boxShadow: '0 9px 0 #111', textAlign: 'center', whiteSpace: 'nowrap'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}><Img src={flagSrc(c.c)} style={{width: 84, height: 56, objectFit: 'cover', border: '3px solid #111', borderRadius: 6}} /><div style={{...F, fontSize: c.a.length > 22 ? 52 : 62, color: c.ok ? '#2fae3a' : '#e53935', lineHeight: 1}}>{c.a}</div></div>
      <div style={{...F, fontSize: 36, color: '#111', marginTop: 6}}>{c.b}</div>{c.lf && <div style={{...F, fontSize: 28, color: '#2f8f2f'}}>{c.lf}</div>}</div></AbsoluteFill>); }
    if (c.k === 'answer') out.push(<AbsoluteFill key={key}><AbsoluteFill style={{background: `rgba(15,25,45,${0.4 * o})`}} /><div style={{position: 'absolute', top: 300, left: '50%', opacity: o, transform: `translateX(-50%) scale(${u})`, padding: '20px 60px 26px', borderRadius: 24, background: '#fff', border: '7px solid #111', boxShadow: '0 10px 0 #111', textAlign: 'center'}}>
      <div style={{...F, fontSize: 44, color: '#1e63d6'}}>THE ANSWER</div>
      <div style={{...F, fontSize: 150, color: '#2fae3a', lineHeight: 1, ...stroke('#111', 6)}}>{c.n} COUNTRIES</div>
      <div style={{...F, fontSize: 48, color: '#111'}}>FIT INSIDE JAPAN 🇯🇵</div></div></AbsoluteFill>);
    if (c.k === 'final') out.push(<AbsoluteFill key={key}><AbsoluteFill style={{background: `rgba(15,25,45,${0.5 * clamp((t - c.t0) / 0.3)})`}} /><div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', transform: `scale(${u})`}}>
      <div style={{...F, fontSize: 92, color: '#fff', ...stroke('#111', 12)}}>WHICH COUNTRY</div>
      <div style={{...F, fontSize: 112, color: '#ffd23f', ...stroke('#111', 14)}}>SHOULD WE FILL NEXT?</div>
      <div style={{...F, fontSize: 50, color: '#fff', ...stroke('#111', 6), marginTop: 6}}>👇 COMMENT! 👇</div></div></AbsoluteFill>);
  }
  for (const c of D.call as any[]) {
    if (t < c.t0 || t >= c.t1) continue; const u = back(clamp((t - c.t0) / 0.3)); const o = 1 - clamp((t - c.t1 + 0.3) / 0.3);
    const bg = c.col === 'g' ? '#7be07b' : c.col === 'o' ? '#ffb74d' : '#ffd23f';
    out.push(<div key={'c' + c.t0} style={{position: 'absolute', top: 120, left: '50%', opacity: o, transform: `translateX(-50%) rotate(-1.5deg) scale(${u})`, padding: '10px 26px', borderRadius: 14, background: bg, border: '4px solid #111', boxShadow: '0 6px 0 #111', ...F, fontSize: 40, color: '#111', whiteSpace: 'nowrap'}}>{c.txt}</div>);
  }
  return <AbsoluteFill>{out}</AbsoluteFill>;
};

// ---------- quick quiz insert (time-warp: map frozen during the beat) ----------
const Quiz: React.FC<{q: number; W: any}> = ({q, W}) => {
  const d = W.d; const fo = 1 - clamp((q - (d - 0.45)) / 0.45);
  const dim = 0.4 + 0.18 * clamp(q / 0.3) * fo;
  const u = back(clamp(q / 0.4));
  const opts: [string, string][] = [['A', '72'], ['B', '96'], ['C', '120']];
  const cd = W.cd as number[]; let n = 0; for (let i = 0; i < cd.length; i++) if (q >= cd[i]) n = 3 - i;
  const ci = cd.findIndex((c, i) => q >= c && (i === cd.length - 1 || q < cd[i + 1]));
  const pulse = ci >= 0 ? back(clamp((q - cd[ci]) / 0.3)) : 0;
  const wob = Math.sin(q * 5) * 1.2;
  return (<AbsoluteFill><AbsoluteFill style={{background: `rgba(15,25,45,${dim})`}} />
    <div style={{position: 'absolute', top: 120, left: '50%', opacity: fo, transform: `translateX(-50%) rotate(${-2 + wob * 0.3}deg) scale(${u})`, padding: '12px 40px 16px', borderRadius: 18, background: '#ffd23f', border: '6px solid #111', boxShadow: '0 8px 0 #111', whiteSpace: 'nowrap'}}>
      <div style={{...F, fontSize: 70, color: '#111', lineHeight: 1}}>⚡ QUICK QUIZ ⚡</div></div>
    <div style={{position: 'absolute', top: 265, width: '100%', textAlign: 'center', opacity: fo * clamp((q - 0.25) / 0.3)}}>
      <div style={{...F, fontSize: 64, color: '#fff', ...stroke('#111', 10)}}>HOW MANY COUNTRIES FIT INSIDE JAPAN?</div></div>
    <div style={{position: 'absolute', top: 400, width: '100%', display: 'flex', justifyContent: 'center', gap: 60, opacity: fo}}>
      {opts.map(([L, v], i) => { const g = back(clamp((q - W.op[i]) / 0.35)); const hot = n > 0 ? 1 + 0.04 * Math.sin(q * 9 + i * 2) : 1;
        return (<div key={L} style={{width: 300, padding: '18px 0 24px', borderRadius: 24, background: '#fff', border: '7px solid #111', boxShadow: '0 10px 0 #111', textAlign: 'center', transform: `scale(${g * hot}) rotate(${(i - 1) * 2}deg)`}}>
          <div style={{...F, fontSize: 48, color: ['#e53935', '#1e63d6', '#2fae3a'][i], lineHeight: 1}}>{L}</div>
          <div style={{...F, fontSize: 130, color: '#111', lineHeight: 1.05}}>{v}</div></div>); })}
    </div>
    {ci >= 0 && <div style={{position: 'absolute', top: 760, width: '100%', textAlign: 'center', opacity: fo}}>
      <div style={{display: 'inline-block', width: 190, height: 190, borderRadius: 95, background: '#e53935', border: '8px solid #111', boxShadow: '0 10px 0 #111', transform: `scale(${pulse})`}}>
        <div style={{...F, fontSize: 140, color: '#fff', lineHeight: '178px', ...stroke('#111', 8)}}>{n}</div></div></div>}
    {ci < 0 && <div style={{position: 'absolute', top: 800, width: '100%', textAlign: 'center', opacity: fo * clamp((q - W.op[2] - 0.6) / 0.4)}}>
      <div style={{...F, fontSize: 52, color: '#ffd23f', ...stroke('#111', 8)}}>LOCK IN YOUR GUESS! 👇</div></div>}
  </AbsoluteFill>);
};
export const FitJp2: React.FC = () => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); const tr = f / fps; const W = (D as any).warp;
  let t = tr; let q = -1;
  if (W) { if (tr >= W.ti + W.d) t = tr - W.d; else if (tr >= W.ti) { t = W.tf; q = tr - W.ti; } }
  return (<AbsoluteFill style={{background: '#4fa3df'}}><MapCanvas t={t} /><Hud t={t} /><Cards t={t} />{q >= 0 && <Quiz q={q} W={W} />}</AbsoluteFill>); };
export const fitFrames = (fps: number) => Math.round(D.dur * fps);
