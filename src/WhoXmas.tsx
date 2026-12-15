// Who Stole the Christmas Presents? 195 suspects — map engine (Names2 base) + case-file UI. Data: src/who/tl.json (ep/who/build.py)
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import MAPJ from './names/map.json';
import TLJ from './who/tl.json';

const M: any = MAPJ; const T: any = TLJ;
const W = 1920, H = 1080, FPS = 60, CIRC: number = T.circ;
export const whoXmasFrames = () => Math.round(T.dur * FPS);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const eIO = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eOut = (u: number) => 1 - Math.pow(1 - u, 3);
const back = (u: number) => { u = clamp(u); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const hash = (s: string | number) => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };

// ---------------- assets ----------------
const hold = delayRender('xmas-assets');
const FLAG: Record<string, HTMLImageElement> = {};
const loadImg = (src: string) => new Promise<HTMLImageElement>((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(im); im.src = src; });
const ISOS = new Set<string>(['IS']); for (const c of M.countries) ISOS.add(c.c);
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load().then((f) => document.fonts.add(f)),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load().then((f) => document.fonts.add(f)),
  ...[...ISOS].map((c) => loadImg(staticFile(`wflags/${c.toLowerCase()}.svg`)).then((im) => { FLAG[c] = im; })),
]).then(() => continueRender(hold)).catch(() => continueRender(hold));

// ---------------- geometry ----------------
const mkPath = (rings: number[][], q: number) => { const p = new Path2D(); for (const r of rings) { p.moveTo(r[0] / q, r[1] / q); for (let i = 2; i < r.length; i += 2) p.lineTo(r[i] / q, r[i + 1] / q); p.closePath(); } return p; };
type CT = {c: string; n: string; bb: number[]; f: number[]; A: Path2D; B: Path2D; sus: boolean};
const SUS = new Set<string>(Object.keys(T.elim).concat(T.alive));
const CTS: CT[] = M.countries.map((c: any) => ({c: c.c, n: c.n, bb: c.bb, f: c.f, A: mkPath(c.A, 1), B: mkPath(c.B, 10), sus: SUS.has(c.c)}));
const CMAP: Record<string, CT> = {}; for (const c of CTS) CMAP[c.c] = c;
const FACE: Record<string, number[]> = {NO: [860, -9050, 520], NZ: [19150, 5350, 420], NL: [610, -6900, 90], US: [-10700, -4900, 1500], CA: [-12400, -8300, 1900], RU: [10000, -9300, 2700], CI: [-620, -840, 250], ES: [-406, -4782, 367], EC: [-8693, 133, 197], BR: [-5450, 1406, 1106]};
const FB: Record<string, number[]> = {CA: [-15700, -13000, -5850, -5100], NO: [100, -11400, 3750, -7900], NZ: [18400, 4200, 19900, 6100], NL: [350, -7150, 850, -6700], US: [-14200, -6600, -7400, -2800], RU: [3000, -12800, 20015, -5035], FR: [-700, -6400, 1000, -4800], ES: [-1050, -5430, 480, -4150], EC: [-9050, -185, -8364, 558], BR: [-8230, -586, -3870, 3990]};
const US_EXTRA = [[-19500, -12500, -13500, -8500], [-18200, -3400, -16400, -2400]]; // Alaska, Hawaii flag boxes
const faceOf = (c: CT) => FACE[c.c] || c.f;
const boxOf = (c: CT) => FB[c.c] || c.bb;
const ELIM: Record<string, number> = T.elim;
const ELT: number[] = Object.values(ELIM).map((v) => v as number).sort((a, b) => a - b);
const aliveCount = (t: number) => { let n = 0; for (const v of ELT) if (v + 0.35 <= t) n++; return T.total - n; };
const lastChange = (t: number) => { let l = -9; for (const v of ELT) if (v + 0.35 <= t) l = v + 0.35; return l; };
const LINE: Record<string, any> = {}; for (const l of T.lines) LINE[l.k] = l;
const CAM: any[] = T.cam;
const camAt = (t: number) => {
  if (t <= CAM[0][0]) return [CAM[0][1], CAM[0][2], CAM[0][3]];
  for (let i = 0; i < CAM.length - 1; i++) {
    const a = CAM[i], b = CAM[i + 1];
    if (t >= a[0] && t < b[0]) { let u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); u = b[4] === 'lin' ? u : eIO(u); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u))]; }
  }
  const l = CAM[CAM.length - 1]; return [l[1], l[2], l[3]];
};
const focusAt = (t: number) => { for (const f of T.focus) if (t >= f.t0 - 0.2 && t < f.t1 + 0.6) return f; return null; };
const speaking = (t: number) => { for (const f of T.focus) if (t >= f.t0 && t < f.t1) { const l = LINE[f.k]; const i = Math.floor((t - f.t0) * 30); return {iso: f.iso, a: l.env ? l.env[Math.min(l.env.length - 1, i)] : 0.5}; } return null; };
const clueAt = (t: number) => { let c: any = null; for (const x of T.clues) if (t >= x.t0) c = x; return c; };
const mercY = (lat: number) => -6378.137 * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const LAT: Record<number, [number, string]> = {1: [0, 'EQUATOR  0°'], 2: [23.44, 'TROPIC OF CANCER  23.4° N'], 3: [40, '40° N']};

// ---------------- drawing helpers ----------------
const gift = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, col: string, rot = 0) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.strokeStyle = '#111'; ctx.lineWidth = Math.max(1, s * 0.07);
  ctx.beginPath(); ctx.rect(-s / 2, -s / 2, s, s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe14a'; ctx.fillRect(-s * 0.09, -s / 2, s * 0.18, s); ctx.fillRect(-s / 2, -s * 0.09, s, s * 0.18);
  ctx.beginPath(); ctx.ellipse(-s * 0.16, -s * 0.6, s * 0.17, s * 0.11, -0.5, 0, 7); ctx.ellipse(s * 0.16, -s * 0.6, s * 0.17, s * 0.11, 0.5, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
};
const flake = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3; ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(-Math.cos(a) * r, -Math.sin(a) * r); } ctx.stroke(); ctx.restore();
};
const GCOL = ['#e53935', '#2e9d4f', '#2f6fe0', '#f59e0b', '#9c27b0'];

const ballFace = (ctx: CanvasRenderingContext2D, x: number, y: number, R: number, t: number, id: string, ex: string, mouth: number, lookx: number, looky: number, rot = 0) => {
  if (R < 2.2) return;
  const e = R * 0.26, gap = R * 0.34;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const blink = (t * 0.7 + hash(id) * 9) % 3.7 < 0.1 ? 0.12 : 1;
  for (const sg of [-1, 1]) {
    const ex0 = sg * gap, ey0 = -R * 0.08;
    ctx.beginPath(); ctx.ellipse(ex0, ey0, e * (ex === 's' ? 1.2 : 1), e * 1.15 * blink * (ex === 's' ? 1.25 : 1), 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    if (R > 5) { ctx.lineWidth = Math.max(1, R * 0.045); ctx.strokeStyle = '#111'; ctx.stroke(); }
    const pr = e * (ex === 's' ? 0.38 : 0.55);
    ctx.beginPath(); ctx.arc(ex0 + lookx * e * 0.45, ey0 + looky * e * 0.45 * blink, pr, 0, 7); ctx.fillStyle = '#111'; ctx.fill();
    if (R > 9) { ctx.beginPath(); ctx.arc(ex0 + lookx * e * 0.45 - pr * 0.3, ey0 + looky * e * 0.45 - pr * 0.35, pr * 0.3, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
    if (R > 10 && (ex === 'sad' || ex === 'o')) { ctx.strokeStyle = '#111'; ctx.lineWidth = R * 0.06; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ex0 - sg * e * 0.9, ey0 - e * (1.35 + (ex === 'sad' ? 0.1 : 0.0))); ctx.lineTo(ex0 + sg * e * 0.5, ey0 - e * (ex === 'sad' ? 1.9 : 1.6)); ctx.stroke(); }
  }
  if (R > 9) {
    ctx.strokeStyle = '#111'; ctx.fillStyle = '#5a1010'; ctx.lineWidth = R * 0.07; ctx.lineCap = 'round';
    const my = R * 0.36;
    if (mouth > 0.05) { ctx.beginPath(); ctx.ellipse(0, my, R * 0.2, R * (0.05 + 0.22 * mouth), 0, 0, 7); ctx.fill(); ctx.stroke(); }
    else if (ex === 's') { ctx.beginPath(); ctx.ellipse(0, my, R * 0.13, R * 0.17, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    else if (ex === 'sad') { ctx.beginPath(); ctx.arc(0, my + R * 0.25, R * 0.22, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
    else if (ex === 'o') { ctx.beginPath(); for (let k = 0; k <= 4; k++) ctx.lineTo(-R * 0.25 + k * R * 0.125, my + (k % 2 ? -1 : 1) * R * 0.04); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0, my - R * 0.08, R * 0.24, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,110,140,0.4)'; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * R * 0.62, my - R * 0.02, R * 0.13, R * 0.08, 0, 0, 7); ctx.fill(); }
  }
  ctx.restore();
};

// ---------------- hook: presents under trees (drawn BEFORE faces so faces stay visible) ----------------
const HOOKISO = ['US', 'BR', 'GB', 'FR', 'DE', 'RU', 'IN', 'CN', 'JP', 'AU', 'MX', 'EG', 'ZA', 'CA', 'AR', 'NG', 'TR', 'ID', 'IT', 'ES', 'SE', 'PL', 'KR', 'SA', 'KE', 'CO', 'PE', 'TH', 'PH', 'UA', 'NO', 'FI', 'IR', 'PK', 'DZ', 'CL'];
const tree = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#6b3b12'; ctx.fillRect(-s * 0.08, 0, s * 0.16, s * 0.3);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = k % 2 ? '#2e9d4f' : '#238a40'; ctx.strokeStyle = '#0d3b1c'; ctx.lineWidth = Math.max(1, s * 0.04); ctx.beginPath(); ctx.moveTo(0, -s * 0.9 - (2 - k) * s * 0.36); ctx.lineTo(-s * (0.3 + k * 0.17), s * (-0.45 + k * 0.28)); ctx.lineTo(s * (0.3 + k * 0.17), s * (-0.45 + k * 0.28)); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, -s * 1.02, s * 0.07, 0, 7); ctx.fill(); ctx.restore();
};
const drawHook = (ctx: CanvasRenderingContext2D, t: number, cx: number, cy: number, s: number) => {
  if (t > 3.6) return;
  HOOKISO.forEach((id, i) => {
    const cc = CMAP[id]; if (!cc) return; const f = faceOf(cc); const X = (f[0] - cx) * s + W / 2 + 34, Y = (f[1] - cy) * s + H / 2 + 52;
    if (X < -50 || X > W + 50) return; const tv = 0.55 + hash('v' + i) * 1.5; const sz = 54;
    tree(ctx, X, Y - 22, sz * 0.9);
    const age = t - tv; const sc = age < 0 ? 1 : Math.max(0, 1 - age / 0.28);
    if (sc > 0) for (let g = 0; g < 3; g++) gift(ctx, X + (g - 1) * sz * 0.5, Y + 16 + (g % 2) * 6, sz * 0.38 * sc, GCOL[(i + g) % 5], (g - 1) * 0.15);
    if (age > 0 && age < 0.7) { ctx.strokeStyle = '#fff'; ctx.globalAlpha = 1 - age / 0.7; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X, Y + 16, 10 + age * 90, 0, 7); ctx.stroke(); for (let k = 0; k < 6; k++) { const a2 = k * 1.05 + i; flake(ctx, X + Math.cos(a2) * age * 90, Y + 16 + Math.sin(a2) * age * 90, 7, age * 5); } ctx.globalAlpha = 1; }
  });
};

// ---------------- map ----------------
const drawMap = (ctx: CanvasRenderingContext2D, t: number) => {
  const [cx, cy, cw] = camAt(t); const s = W / cw;
  const sx = (x: number) => (x - cx) * s + W / 2, sy = (y: number) => (y - cy) * s + H / 2;
  const clue = clueAt(t); const fo = focusAt(t); const sp = speaking(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#173b73'); g.addColorStop(1, '#0c2347'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.07; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) { const yy = ((i * 97 + t * 14) % (H + 40)) - 20; ctx.beginPath(); for (let xx = 0; xx <= W; xx += 40) ctx.lineTo(xx, yy + Math.sin(xx / 120 + t + i) * 6); ctx.stroke(); }
  ctx.globalAlpha = 1;
  const view = [cx - cw / 2, cy - (cw * H / W) / 2, cx + cw / 2, cy + (cw * H / W) / 2];
  const useA = cw > 9000;
  const offs = [-CIRC, 0, CIRC];
  const setM = (o: number) => ctx.setTransform(s, 0, 0, s, (o - cx) * s + W / 2, -cy * s + H / 2);
  const drawFlag = (im: HTMLImageElement, b: number[], o: number) => {
    const x0 = sx(b[0] + o), y0 = sy(b[1]), x1 = sx(b[2] + o), y1 = sy(b[3]);
    const w = x1 - x0, h = y1 - y0, kk = Math.max(w / im.width, h / im.height);
    ctx.drawImage(im, x0 + (w - im.width * kk) / 2, y0 + (h - im.height * kk) / 2, im.width * kk, im.height * kk);
  };
  const flagIn = (c: CT, path: Path2D, alpha: number, o: number) => {
    const im = FLAG[c.c]; if (!im || !im.width || alpha <= 0.01) return;
    ctx.save(); setM(o); ctx.clip(path); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha;
    drawFlag(im, boxOf(c), o);
    if (c.c === 'US') for (const bb of US_EXTRA) drawFlag(im, bb, o);
    ctx.restore();
  };
  ctx.lineJoin = 'round';
  const failing = new Set<string>();
  if (clue) { const cc = clue.n; for (const w of T.waves) if (w.clue === cc && t >= clue.t0 + 1.2 && t < w.t0 + 2) for (const i of w.iso) failing.add(i); }
  for (const o of offs) {
    if (view[2] < -CIRC / 2 + o || view[0] > CIRC / 2 + o) continue;
    for (const c of CTS) {
      const b = c.bb; if (b[2] + o < view[0] || b[0] + o > view[2] || b[3] < view[1] || b[1] > view[3]) continue;
      const p = useA ? c.A : c.B; setM(o);
      const te = ELIM[c.c]; const ep = te === undefined ? 0 : clamp((t - te) / 0.7);
      if (!c.sus) { ctx.fillStyle = '#9fb3c8'; ctx.fill(p); ctx.globalAlpha = 0.55; flagIn(c, p, 0.5, o); ctx.globalAlpha = 1; setM(o); ctx.fillStyle = 'rgba(210,225,240,0.35)'; ctx.fill(p); ctx.lineWidth = 1.1 / s; ctx.strokeStyle = 'rgba(20,35,55,0.5)'; ctx.stroke(p); continue; }
      ctx.fillStyle = '#d7e4f2'; ctx.fill(p); flagIn(c, p, 0.96 * (1 - 0.8 * ep), o);
      setM(o);
      if (ep > 0) { ctx.fillStyle = `rgba(235,245,255,${0.62 * ep})`; ctx.fill(p); }
      ctx.lineWidth = 1.3 / s; ctx.strokeStyle = ep > 0.9 ? 'rgba(120,150,180,0.7)' : 'rgba(15,28,45,0.7)'; ctx.stroke(p);
      if (failing.has(c.c) && ep < 1) { ctx.lineWidth = 4 / s; ctx.strokeStyle = `rgba(255,60,60,${0.45 + 0.4 * Math.sin(t * 9 + hash(c.c) * 6)})`; ctx.stroke(p); }
    }
  }
  if (fo) { const c = CMAP[fo.iso]; const u = clamp((t - fo.t0 + 0.2) / 0.3); for (const o of offs) { setM(o); ctx.save(); ctx.shadowColor = 'rgba(255,255,255,0.95)'; ctx.shadowBlur = 26 * u; ctx.lineWidth = 3.2 / s; ctx.strokeStyle = `rgba(255,255,255,${0.9 * u})`; ctx.stroke(useA ? c.A : c.B); ctx.restore(); } }
  if (clue && LAT[clue.n]) {
    const [lat, label] = LAT[clue.n]; const u = clamp((t - clue.t0 - 0.2) / 0.5) * (1 - clamp((t - clue.t0 - 9.6) / 1.2)); if (u > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); const yy = sy(mercY(lat)); ctx.save(); ctx.globalAlpha = u; ctx.shadowColor = '#7fe0ff'; ctx.shadowBlur = 18; ctx.strokeStyle = '#bff3ff'; ctx.lineWidth = 5; ctx.setLineDash([26, 14]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
      ctx.font = '40px Lilita'; ctx.textAlign = 'left'; ctx.lineWidth = 7; ctx.strokeStyle = '#0a1a33'; ctx.strokeText(label, 480, yy - 14); ctx.fillStyle = '#bff3ff'; ctx.fillText(label, 480, yy - 14); ctx.restore();
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); drawHook(ctx, t, cx, cy, s);
  const aliveN = aliveCount(t); const nerv = aliveN <= 11 ? 1 : 0;
  const cl = clue ? clue.t0 : -9;
  for (const o of offs) {
    for (const c of CTS) {
      if (!c.sus) continue;
      const te = ELIM[c.c]; const age = te === undefined ? -1 : t - te; if (age > 0.9) continue;
      const f = faceOf(c); const X0 = sx(f[0] + o), Y0 = sy(f[1]); let R = f[2] * s * 0.9; R = Math.min(R, 120);
      if (X0 < -150 || X0 > W + 150 || Y0 < -150 || Y0 > H + 150) continue;
      const id = c.c; const fr = 0.5 + hash(id + 'f') * 1.6, ph = hash(id + 'p') * 6.28, amp = 0.5 + hash(id + 'a') * 0.9; const kind = Math.floor(hash(id + 'k') * 4);
      const hopT = (t - (cl + 1.6 + hash(id + 'h') * 1.2)); const hop = hopT > 0 && hopT < 0.5 && age < 0 ? Math.sin((hopT / 0.5) * Math.PI) * R * 0.5 : 0;
      let dy = Math.sin(t * fr * 6.28 + ph) * R * 0.1 * amp, dx = kind === 1 ? Math.sin(t * fr * 3.1 + ph) * R * 0.12 : 0; const rot = kind === 2 ? Math.sin(t * fr * 4 + ph) * 0.12 : kind === 3 ? Math.sin(t * fr * 2 + ph) * 0.05 : 0;
      if (nerv && age < 0) { dx += Math.sin(t * 38 + ph) * R * 0.05; }
      let ex = nerv && age < 0 ? 'o' : 'n'; let mouth = 0; let lookx = clamp((cx - f[0]) / (cw * 0.5), -1, 1) * -1, looky = 0.2;
      if (sp && sp.iso === id) { mouth = sp.a; dy -= Math.abs(Math.sin(t * 9)) * R * 0.08; ex = 'h'; lookx = 0; looky = 0; R *= 1.12; }
      if (id === 'IS' && t >= T.ev.reveal) { ex = 'h'; dy -= Math.abs(Math.sin(t * 5)) * R * 0.1; }
      if (age >= 0) { ex = age < 0.35 ? 's' : 'sad'; dy += age * R * 0.2; }
      ctx.globalAlpha = age >= 0 ? 1 - clamp((age - 0.45) / 0.45) : 1;
      ballFace(ctx, X0 + dx, Y0 + dy - hop, R, t, id, ex, mouth, lookx, looky, rot);
      ctx.globalAlpha = 1;
    }
  }
  for (const o of offs) for (const id in ELIM) {
    const age = t - ELIM[id]; if (age < 0 || age > 1.1) continue; const c = CMAP[id]; if (!c) continue; const f = faceOf(c);
    const X0 = sx(f[0] + o), Y0 = sy(f[1]); if (X0 < -200 || X0 > W + 200 || Y0 < -200 || Y0 > H + 200) continue;
    const bw = (c.bb[2] - c.bb[0]) * s, bh = (c.bb[3] - c.bb[1]) * s; const rr = clamp(Math.max(bw, bh) * 0.6, 14, 260) * eOut(age / 1.1);
    ctx.globalAlpha = 1 - age / 1.1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X0, Y0, rr, 0, 7); ctx.stroke();
    ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { const a = hash(id + k) * 6.28, d = rr * (0.4 + 0.6 * hash(id + 'd' + k)); flake(ctx, X0 + Math.cos(a) * d, Y0 + Math.sin(a) * d - age * 30, 4 + 5 * hash(id + 's' + k), age * 3 + k); }
    ctx.globalAlpha = 1;
  }
  const mg = fo ? faceOf(CMAP[fo.iso]) : null; const mu = fo ? clamp((t - fo.t0 + 0.2) / 0.3) : 0;
  const cluePulse = clue && t < clue.t0 + 2.4 ? clamp((t - clue.t0) / 0.3) * (1 - clamp((t - clue.t0 - 1.8) / 0.6)) : 0;
  if (mg && mu > 0) magnifier(ctx, sx(mg[0]), sy(mg[1]) - 10, 150 * mu, t);
  else if (cluePulse > 0) magnifier(ctx, W / 2 + 60, H / 2 - 80, 170 * cluePulse, t);
};
const magnifier = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t: number) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2) * 0.03);
  ctx.strokeStyle = '#6b3b12'; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.72, r * 0.72); ctx.lineTo(r * 1.45, r * 1.45); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, r * 1.05, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.95, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(0, 0, r * 0.75, 3.6, 4.4); ctx.stroke(); ctx.restore();
};

const SnowLayer: React.FC<{t: number}> = ({t}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return; const ctx = c.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff';
    for (let i = 0; i < 160; i++) {
      const z = 0.3 + hash('z' + i) * 0.9; const sp = 40 + 110 * z; const x = (hash('x' + i) * (W + 200) + Math.sin(t * 0.7 + i) * 30 * z - t * 20 * z + 4000) % (W + 200) - 100; const y = (hash('y' + i) * H + t * sp) % (H + 40) - 20;
      ctx.globalAlpha = 0.35 + 0.5 * z; ctx.lineWidth = 1.5 * z; if (i % 5 === 0) flake(ctx, x, y, 7 * z + 3, t * 0.8 + i); else { ctx.beginPath(); ctx.arc(x, y, 2.2 * z + 0.8, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { const z = 0.6 + hash('gz' + i) * 0.5; const x = (hash('gx' + i) * W + Math.sin(t * 0.5 + i) * 60) % W; const y = (hash('gy' + i) * (H + 200) + t * 38 * z) % (H + 200) - 100; ctx.globalAlpha = 0.9; gift(ctx, x, y, 34 * z, GCOL[i % 5], Math.sin(t + i) * 0.4); }
    ctx.globalAlpha = 1;
  });
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} />;
};

// ---------------- UI ----------------
const F = {fontFamily: 'Lilita', letterSpacing: 0.5} as const;
const stroke = (c = '#111', w = 6) => ({WebkitTextStroke: `${w}px ${c}`, paintOrder: 'stroke fill'} as any);
const CaseFile: React.FC<{t: number}> = ({t}) => {
  const n = aliveCount(t); const lc = lastChange(t); const pul = 1 + 0.18 * Math.max(0, 1 - (t - lc) / 0.28); const clue = clueAt(t);
  const o = clamp((t - 4.2) / 0.6); const done = clue ? clue.n : 0; const reveal = t >= T.ev.reveal;
  return (<div style={{position: 'absolute', left: 24, top: 22, opacity: o, transform: `translateY(${(1 - o) * -30}px)`}}>
    <div style={{width: 128, height: 26, background: '#e8c477', border: '4px solid #111', borderBottom: 'none', borderRadius: '12px 12px 0 0', ...F, fontSize: 17, color: '#5a3a0a', textAlign: 'center', lineHeight: '22px'}}>CASE FILE</div>
    <div style={{width: 300, padding: '8px 16px 12px', background: '#f6dc9a', border: '4px solid #111', borderRadius: '0 14px 14px 14px', boxShadow: '0 6px 0 #111'}}>
      <div style={{...F, fontSize: 22, color: '#7a1f1f', lineHeight: 1}}>{reveal ? 'THE THIEF' : 'SUSPECTS LEFT'}</div>
      <div style={{...F, fontSize: 108, lineHeight: 0.95, color: n <= 11 ? '#d62828' : '#111', transform: `scale(${pul})`, transformOrigin: 'left center'}}>{n}</div>
      <div style={{display: 'flex', gap: 5, marginTop: 6}}>{Array.from({length: 9}).map((_, i) => <div key={i} style={{width: 26, height: 26, borderRadius: 6, border: '3px solid #111', background: i < done ? '#43c943' : '#e8d6a8', ...F, fontSize: 16, color: '#111', textAlign: 'center', lineHeight: '20px'}}>{i < done ? '✓' : i + 1}</div>)}</div>
    </div></div>);
};
const HookCounter: React.FC<{t: number}> = ({t}) => {
  const a = T.ev.counter; if (t < a || t > 5.4) return null; const u = back((t - a) / 0.35); const out = eIO(clamp((t - 4.3) / 0.9));
  return (<AbsoluteFill style={{opacity: 1 - out, transform: `translate(${-out * 600}px,${-out * 330}px) scale(${u * (1 - 0.6 * out)})`}}>
    <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', transform: 'rotate(-3deg)'}}>
      <div style={{...F, fontSize: 330, lineHeight: 0.9, color: '#ffd23f', ...stroke('#111', 22), textShadow: '0 14px 0 #111'}}>195</div>
      <div style={{...F, fontSize: 150, lineHeight: 1, color: '#fff', ...stroke('#c1121f', 26)}}>SUSPECTS</div></div></AbsoluteFill>);
};
const TitleTag: React.FC<{t: number}> = ({t}) => { if (t < 5.4 || t > 12) return null; const u = back((t - 5.4) / 0.4); const o = 1 - clamp((t - 11) / 0.8);
  return (<div style={{position: 'absolute', top: 40, left: '50%', transform: `translateX(-50%) scale(${u})`, opacity: o, padding: '10px 36px', borderRadius: 16, background: '#fff', border: '5px solid #111', boxShadow: '0 7px 0 #111', whiteSpace: 'nowrap'}}>
    <span style={{...F, fontSize: 54, color: '#c1121f'}}>WHO STOLE THE </span><span style={{...F, fontSize: 54, color: '#1e8a3a'}}>CHRISTMAS PRESENTS?</span></div>); };
const ClueUI: React.FC<{t: number}> = ({t}) => {
  const out: React.ReactNode[] = [];
  for (const c of T.clues) {
    if (t < c.t0 || t >= c.t1) continue; const u = t - c.t0;
    const st = clamp(u / 0.25); const stampO = 1 - clamp((u - 1.3) / 0.35);
    if (stampO > 0) out.push(<AbsoluteFill key={'s' + c.n}><div style={{position: 'absolute', top: 360, width: '100%', textAlign: 'center', opacity: stampO, transform: `rotate(-6deg) scale(${1 + (1 - eOut(st)) * 2.2})`}}>
      <span style={{...F, fontSize: 190, color: '#d62828', border: '16px solid #d62828', borderRadius: 26, padding: '0 46px', background: 'rgba(255,255,255,0.88)'}}>CLUE #{c.n}</span></div></AbsoluteFill>);
    const bo = back((u - 0.5) / 0.4);
    out.push(<div key={'b' + c.n} style={{position: 'absolute', top: 22, left: '50%', transform: `translateX(-30%) scale(${bo})`, transformOrigin: 'top center', padding: '8px 26px 10px', borderRadius: 16, background: '#fff', border: '5px solid #111', boxShadow: '0 6px 0 #111', textAlign: 'center', minWidth: 560}}>
      <div style={{...F, fontSize: 24, color: '#fff', background: '#d62828', borderRadius: 8, display: 'inline-block', padding: '0 14px'}}>CLUE #{c.n} of 9</div>
      <div style={{...F, fontSize: 48, color: '#111', lineHeight: 1.05}}>{c.title}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#444'}}>{c.sub}</div></div>);
  }
  return <>{out}</>;
};
const Eliminated: React.FC<{t: number}> = ({t}) => {
  const out: React.ReactNode[] = [];
  for (const w of T.waves) {
    const u = t - w.t0; if (u < -0.1 || u > 2.6) continue;
    const sw = clamp((u + 0.1) / 0.8); const o = 1 - clamp((u - 1.7) / 0.7);
    out.push(<div key={'w' + w.t0} style={{position: 'absolute', left: 0, top: 262, width: W, height: 120, overflow: 'hidden', opacity: o, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 0, left: 0, width: W * 1.2, height: 120, background: 'linear-gradient(90deg,#b0101d,#e53935 50%,#b0101d)', transform: `translateX(${(1 - eIO(sw)) * -W * 1.25}px) skewX(-14deg)`, borderTop: '6px solid #111', borderBottom: '6px solid #111', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30}}>
        <span style={{...F, fontSize: 84, color: '#fff', ...stroke('#111', 10)}}>ELIMINATED</span><span style={{...F, fontSize: 96, color: '#ffd23f', ...stroke('#111', 10)}}>−{w.n}</span></div></div>);
  }
  for (const s of T.singles) { const u = t - s.t; if (u < -0.1 || u > 1.5) continue;
    out.push(<div key={'x' + s.iso} style={{position: 'absolute', left: '50%', top: 300, opacity: 1 - clamp((u - 0.9) / 0.6), transform: `translateX(-50%) rotate(-5deg) scale(${back((u + 0.1) / 0.3)})`}}>
      <span style={{...F, fontSize: 118, color: '#e53935', border: '10px solid #e53935', borderRadius: 18, padding: '0 28px', background: 'rgba(255,255,255,0.9)'}}>CLEARED</span></div>); }
  return <>{out}</>;
};
const Caption: React.FC<{t: number}> = ({t}) => {
  if (t >= T.ev.close) return null;
  for (const l of T.lines) { if (t < l.t0 || t >= l.t1 + 0.12) continue;
    for (const c of l.ch) { if (t < c.t0 || t >= c.t1 + (c === l.ch[l.ch.length - 1] ? 0.12 : 0)) continue; const u = back((t - c.t0) / 0.14);
      const iso = l.v !== 'N' ? l.v : null; const nch = c.w.reduce((a: number, w: any) => a + w[0].length, 0) + c.w.length * 1.6; const fs = Math.min(88, 1740 / (nch * 0.56));
      return (<div style={{position: 'absolute', left: 0, right: 0, bottom: 60, textAlign: 'center', transform: `scale(${0.88 + 0.12 * u})`, padding: '0 90px'}}>
        {iso && <div style={{...F, fontSize: 30, color: '#fff', background: '#1e63d6', display: 'inline-block', borderRadius: 10, border: '4px solid #111', padding: '0 16px', marginBottom: 8}}>{CMAP[l.v] ? CMAP[l.v].n.toUpperCase() : l.v} SPEAKS</div>}
        <div style={{...F, fontSize: fs, lineHeight: 1.05, color: '#fff', ...stroke('#111', Math.round(fs * 0.16)), textShadow: '0 8px 0 rgba(0,0,0,0.55)'}}>
          {c.w.map((w: any, i: number) => <span key={i} style={w[1] ? {color: '#ffd23f', display: 'inline-block', transform: 'scale(1.1)', margin: '0 14px'} : {margin: '0 14px'}}>{w[0].toUpperCase()}</span>)}</div></div>); } }
  return null;
};

// ---------------- crime scene illustration ----------------
const CrimeScene: React.FC<{t: number; shoe: boolean; mag: boolean; w?: number}> = ({t, shoe, mag, w = 1000}) => {
  const h = w * 0.62;
  return (<svg width={w} height={h} viewBox="0 0 1000 620" style={{display: 'block'}}>
    <defs><linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1b3e" /><stop offset="1" stopColor="#27437f" /></linearGradient></defs>
    <rect width="1000" height="620" fill="url(#nsky)" />
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={hash('sx' + i) * 1000} cy={hash('sy' + i) * 330} r={1 + hash('sr' + i) * 2} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}
    <circle cx="140" cy="90" r="50" fill="#fff6d2" />
    <path d="M0 430 Q250 380 500 420 T1000 400 L1000 620 L0 620Z" fill="#eaf3ff" /><path d="M0 500 Q300 460 600 500 T1000 480 L1000 620 L0 620Z" fill="#fff" />
    <g transform="translate(300,470)"><rect x="-14" y="-10" width="28" height="60" fill="#6b3b12" stroke="#111" strokeWidth="4" />{[0, 1, 2].map((k) => <polygon key={k} points={`0,${-250 + k * 70} ${-90 - k * 38},${-80 + k * 62} ${90 + k * 38},${-80 + k * 62}`} fill={k % 2 ? '#2e9d4f' : '#238a40'} stroke="#0d3b1c" strokeWidth="5" />)}
      <circle cx="0" cy="-262" r="14" fill="#ffd23f" stroke="#111" strokeWidth="3" />{[[-40, -120], [30, -60], [-60, -40], [50, -170]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill={['#e53935', '#2f6fe0', '#ffd23f', '#e53935'][i]} stroke="#111" strokeWidth="2" />)}</g>
    <ellipse cx="300" cy="530" rx="150" ry="22" fill="#d4e3f7" /><text x="300" y="592" textAnchor="middle" fontFamily="Lilita" fontSize="32" fill="#c1121f">PRESENTS: 0</text>
    {Array.from({length: 7}).map((_, i) => <ellipse key={i} cx={470 + i * 52} cy={545 + (i % 2) * 16 - i * 4} rx="13" ry="22" transform={`rotate(${i % 2 ? 12 : -10} ${470 + i * 52} ${545})`} fill="#b3c6e2" />)}
    <g transform="translate(700,170)"><rect width="230" height="250" rx="8" fill="#2a1a0a" stroke="#111" strokeWidth="6" /><rect x="14" y="14" width="202" height="210" fill="#ffd98a" /><rect x="109" y="14" width="12" height="210" fill="#2a1a0a" /><rect x="14" y="108" width="202" height="12" fill="#2a1a0a" />
      <rect x="-14" y="236" width="258" height="26" rx="6" fill="#6b3b12" stroke="#111" strokeWidth="5" />
      {shoe && <g transform="translate(60,160)"><path d="M0 40 L0 6 Q4 -6 22 -6 L30 -6 Q38 6 52 14 Q86 22 96 36 L96 42 Z" fill="#a8541a" stroke="#111" strokeWidth="5" /><path d="M0 42 L96 42" stroke="#111" strokeWidth="7" /><ellipse cx="26" cy="-2" rx="26" ry="15" fill="#8d5a2e" stroke="#111" strokeWidth="4" /></g>}
      {shoe && <g transform="translate(156,208)"><ellipse rx="30" ry="22" fill="#6e5a3a" stroke="#111" strokeWidth="4" transform="rotate(-12)" /><circle cx="-10" cy="-6" r="4" fill="#3d311f" /><circle cx="10" cy="4" r="3" fill="#3d311f" /></g>}
    </g>
    {mag && <g><circle cx="770" cy="372" r="92" fill="rgba(255,255,255,0.12)" stroke="#ffd23f" strokeWidth="12" /><circle cx="770" cy="372" r="100" fill="none" stroke="#111" strokeWidth="4" /><line x1="838" y1="440" x2="930" y2="530" stroke="#6b3b12" strokeWidth="22" strokeLinecap="round" /></g>}
  </svg>);
};
const CrimeOverlay: React.FC<{t: number}> = ({t}) => {
  for (const [a, b] of T.ev.scene) { if (t < a || t >= b) continue; const u = back((t - a) / 0.45); const o = 1 - clamp((t - b + 0.4) / 0.4); const plant = t >= T.ev.plant;
    return (<div style={{position: 'absolute', left: 520, top: 150, opacity: o, transform: `rotate(-2deg) scale(${u})`, background: '#fff', padding: '16px 16px 54px', border: '5px solid #111', boxShadow: '0 12px 0 rgba(0,0,0,0.5)'}}>
      <div style={{position: 'absolute', top: -22, left: 380, width: 220, height: 44, background: 'rgba(255,220,90,0.85)', transform: 'rotate(3deg)'}} />
      <CrimeScene t={t} shoe={a > 40 ? plant : false} mag={false} w={900} />
      <div style={{...F, fontSize: 40, color: '#c1121f', position: 'absolute', bottom: 8, left: 24}}>EXHIBIT {a > 40 ? 'B: THE WINDOWSILL' : 'A: THE CRIME SCENE'}</div></div>); }
  return null;
};

const Arrest: React.FC<{t: number}> = ({t}) => {
  const a = T.ev.arrest, f = T.ev.falsealarm; const f1 = camAt(t); const c = CMAP.CA; const ff = faceOf(c); const s = W / f1[2];
  const X = (ff[0] - f1[0]) * s + W / 2, Y = (ff[1] - f1[1]) * s + H / 2;
  if (t >= a && t < a + 5) { const u = back((t - a - 0.3) / 0.3); return <div style={{position: 'absolute', left: X - 250, top: Y - 70, transform: `rotate(-8deg) scale(${u})`}}><span style={{...F, fontSize: 110, color: '#fff', background: '#c1121f', border: '8px solid #111', borderRadius: 18, padding: '0 26px'}}>ARRESTED?</span></div>; }
  if (t >= f && t < f + 3) { const u = back((t - f) / 0.3); return <div style={{position: 'absolute', left: 560, top: 380, transform: `rotate(6deg) scale(${u})`, opacity: 1 - clamp((t - f - 2.3) / 0.7)}}><span style={{...F, fontSize: 120, color: '#1e8a3a', background: '#fff', border: '10px solid #1e8a3a', borderRadius: 18, padding: '0 30px'}}>FALSE ALARM</span></div>; }
  return null;
};
const Countdown: React.FC<{t: number}> = ({t}) => { const [a, b] = T.ev.countdown; if (t < a || t >= b + 0.2) return null; const k = Math.floor((t - (b - 2.7)) / 0.9); if (k < 0 || k > 2) return null; const u = (t - (b - 2.7)) / 0.9 - k;
  return <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', transform: `scale(${1 + (1 - eOut(clamp(u * 3))) * 0.8})`, opacity: 1 - clamp((u - 0.8) / 0.2)}}><span style={{...F, fontSize: 340, color: '#fff', ...stroke('#c1121f', 24)}}>{3 - k}</span></div>; };

const LADS = [['Sheepcote Clod', '🐑'], ['Gully Gawk', '🥛'], ['Stubby', '🍳'], ['Spoon Licker', '🥄'], ['Pot Scraper', '🍲'], ['Bowl Licker', '🥣'], ['Door Slammer', '🚪'], ['Skyr Gobbler', '🍶'], ['Sausage Swiper', '🌭'], ['Window Peeper', '👀'], ['Doorway Sniffer', '👃'], ['Meat Hook', '🍖'], ['Candle Beggar', '🕯️']];
const Lad: React.FC<{i: number; u: number}> = ({i, u}) => (<div style={{width: 138, textAlign: 'center', transform: `scale(${u}) translateY(${(1 - u) * 60}px)`}}>
  <svg width="96" height="110" viewBox="0 0 96 110" style={{display: 'block', margin: '0 auto'}}><polygon points="48,2 14,48 82,48" fill="#d62828" stroke="#111" strokeWidth="4" /><rect x="10" y="44" width="76" height="14" rx="7" fill="#fff" stroke="#111" strokeWidth="4" /><circle cx="48" cy="2" r="8" fill="#fff" stroke="#111" strokeWidth="3" />
    <circle cx="48" cy="76" r="26" fill="#f6d2a8" stroke="#111" strokeWidth="4" /><circle cx="39" cy="72" r="4" fill="#111" /><circle cx="57" cy="72" r="4" fill="#111" /><path d="M24 82 Q48 112 72 82 Q60 92 48 92 Q36 92 24 82Z" fill="#fff" stroke="#111" strokeWidth="3" /></svg>
  <div style={{fontSize: 40, marginTop: -4}}>{LADS[i][1]}</div><div style={{...F, fontSize: 21, color: '#fff', ...stroke('#111', 6), lineHeight: 1}}>{LADS[i][0].toUpperCase()}</div></div>);
const Reveal: React.FC<{t: number}> = ({t}) => {
  const e = T.ev; const out: React.ReactNode[] = [];
  if (t >= e.reveal) { const u = back((t - e.reveal) / 0.4); const o = 1 - clamp((t - e.revealclue + 0.2) / 0.4);
    if (o > 0) out.push(<div key="th" style={{position: 'absolute', top: 120, left: '50%', opacity: o, transform: `translateX(-50%) rotate(-3deg) scale(${u})`, textAlign: 'center'}}>
      <div style={{...F, fontSize: 70, color: '#fff', ...stroke('#111', 12)}}>THE THIEF IS...</div>
      <div style={{...F, fontSize: 220, lineHeight: 1, color: '#ffd23f', ...stroke('#c1121f', 22), textShadow: '0 14px 0 #111'}}>ICELAND</div>
      <span style={{...F, fontSize: 90, color: '#c1121f', border: '10px solid #c1121f', borderRadius: 18, padding: '0 28px', background: 'rgba(255,255,255,0.9)', display: 'inline-block', transform: `rotate(5deg) scale(${back((t - e.reveal - 0.9) / 0.3)})`}}>GUILTY</span></div>); }
  if (t >= e.revealclue && t < e.lads) { const u = back((t - e.revealclue) / 0.5); const o = 1 - clamp((t - e.lads + 0.4) / 0.4);
    out.push(<div key="rc" style={{position: 'absolute', left: 430, top: 130, opacity: o, transform: `rotate(2deg) scale(${u})`, background: '#fff', padding: '16px 16px 54px', border: '5px solid #111', boxShadow: '0 12px 0 rgba(0,0,0,0.5)'}}>
      <CrimeScene t={t} shoe mag={t > e.revealclue + 1.2} w={900} /><div style={{...F, fontSize: 44, color: '#c1121f', position: 'absolute', bottom: 6, left: 24}}>THE PLANTED CLUE: A SHOE + A POTATO</div></div>); }
  if (t >= e.lads && t < e.facts) { const o = 1 - clamp((t - e.facts + 0.5) / 0.5);
    const [la, lb] = e.lads2; out.push(<div key="ld" style={{position: 'absolute', left: 0, right: 0, bottom: 210, opacity: o, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', rowGap: 6, padding: '0 60px'}}>
      {LADS.map((_, i) => { const ti = la + 0.2 + (i * (lb - la - 0.6)) / 12; const u = back((t - ti) / 0.3); return <Lad key={i} i={i} u={t >= ti ? u : 0} />; })}</div>);
    out.push(<div key="lt" style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', opacity: o}}><span style={{...F, fontSize: 84, color: '#fff', ...stroke('#111', 14)}}>13 YULE LADS · 1 PER NIGHT</span></div>); }
  if (t >= e.facts) { const o = 1 - clamp((t - e.close + 0.3) / 0.3); const rows = ['NORTHERN HEMISPHERE', 'OUTSIDE THE TROPICS', 'NORTH OF 40° N', 'HAS A SEA COAST', 'NOT IN THE EU', 'NATO MEMBER', 'NORTH ATLANTIC', 'UNDER 10 MILLION', 'ZERO LAND BORDERS'];
    out.push(<div key="ck" style={{position: 'absolute', right: 40, top: 70, width: 560, opacity: o, padding: '12px 22px 16px', background: '#fff', border: '5px solid #111', borderRadius: 16, boxShadow: '0 8px 0 #111'}}>
      <div style={{...F, fontSize: 40, color: '#c1121f', textAlign: 'center'}}>ICELAND · 9 FOR 9</div>
      {rows.map((r, i) => { const u = clamp((t - e.facts - 0.8 - i * 0.55) / 0.2); return <div key={i} style={{...F, fontSize: 30, color: '#111', display: 'flex', gap: 12, alignItems: 'center', opacity: 0.25 + 0.75 * u}}><span style={{color: '#1e8a3a', width: 34}}>{u > 0.5 ? '✓' : '·'}</span>{r}</div>; })}</div>); }
  if (t >= e.party && t < e.close) { for (let i = 0; i < 22; i++) { const x = hash('cx' + i) * W; const y = ((t - e.party) * (180 + hash('cs' + i) * 220) + hash('cy' + i) * H) % (H + 100) - 50; out.push(<div key={'cf' + i} style={{position: 'absolute', left: x, top: y, width: 18, height: 28, background: GCOL[i % 5], border: '3px solid #111', transform: `rotate(${t * 200 + i * 40}deg)`}} />); } }
  return <>{out}</>;
};
const Close: React.FC<{t: number}> = ({t}) => { const a = T.ev.close; if (t < a) return null; const u = back((t - a) / 0.3);
  return (<AbsoluteFill><AbsoluteFill style={{background: `rgba(10,20,45,${0.55 * clamp((t - a) / 0.3)})`}} /><div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', transform: `scale(${u * (1 + 0.02 * Math.sin((t - a) * 3))})`}}>
    <div style={{...F, fontSize: 130, color: '#fff', ...stroke('#111', 16)}}>WHO DID</div><div style={{...F, fontSize: 250, lineHeight: 0.95, color: '#ffd23f', ...stroke('#111', 22)}}>YOU</div><div style={{...F, fontSize: 130, color: '#fff', ...stroke('#111', 16)}}>SUSPECT?</div></div></AbsoluteFill>); };

export const WhoXmas: React.FC = () => {
  const frame = useCurrentFrame(); const t = frame / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current; if (!c) return; const x = c.getContext('2d'); if (x) drawMap(x, t); }, [t]);
  return (<AbsoluteFill style={{background: '#0c2347'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <SnowLayer t={t} />
    <CrimeOverlay t={t} /><Arrest t={t} /><ClueUI t={t} /><Eliminated t={t} /><CaseFile t={t} /><TitleTag t={t} /><HookCounter t={t} /><Countdown t={t} /><Reveal t={t} /><Caption t={t} /><Close t={t} />
  </AbsoluteFill>);
};
