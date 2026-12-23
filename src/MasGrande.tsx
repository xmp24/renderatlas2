// "X es MÁS GRANDE de lo que crees" (El Mapa Curioso) — mismo formato que IndoBesar, por datos (hero, textos, Mercator, reglas, bocadillos)
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import {PIECES} from './PolyWorld';
import {flagK, drawCover} from './flagfit';
import {geoMercator, geoNaturalEarth1, geoPath, geoRotation, geoArea} from 'd3-geo';
import {feature} from 'topojson-client';
import TOPO from './worldtopo.json';
import WJ0 from './world.json';
import DJ from './hw/mg_cur.json';

const fh = delayRender('mg-fonts');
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
const EN = !!D.en; const UF = EN ? 0.386102159 : 1; const UN = EN ? 'sq mi' : 'km²'; const LN = EN ? 'mi' : 'km';
const TX = EN ? {left: 'FREE', filled: ['COUNTRIES', 'FILLED'], big: 'BIGGER', times: '× BIGGER', only: (n: string) => `ONLY ${n} MORE`, mode: 'MAX MODE', mode2: 'SMALLEST FIRST', win: 'WINS', tight: ' BY A HAIR', nofit: "DOESN'T FIT!", short: 'SHORT BY', t2: 'IS WAY BIGGER', t3: 'THAN YOU THINK', area: 'ALL 50 STATES', q: 'HOW BIG IS', fin1: 'YOU COULD FIT', fin2: 'COUNTRIES', fin3: 'INSIDE THE USA. AT ONCE!', com: 'TELL ME IN THE COMMENTS!', merc: 'CLASSIC MAP (MERCATOR)', looks: 'LOOKS LIKE', real: 'REALLY IS', same: 'ALL THE SAME SIZE', eq: 'EQUATOR'} : {left: 'LIBRE', filled: ['PAÍSES', 'LLENOS'], big: 'MÁS GRANDE', times: '× MÁS GRANDE', only: (n: string) => `SOLO ${n} MÁS`, mode: 'MODO MÁXIMO', mode2: 'EMPEZANDO POR EL MÁS CHIQUITO', win: '¡GANA', tight: ' POR POQUITO', nofit: 'NO CABE!', short: 'FALTAN', t2: 'MÁS GRANDE', t3: 'DE LO QUE CREES', area: 'SUPERFICIE DE ', q: '¿QUÉ TAN GRANDE ES', fin1: 'CABEN', fin2: 'PAÍSES', fin3: '¡A LA VEZ!', com: '¡DÉJALO EN LOS COMENTARIOS!', merc: 'MAPA CLÁSICO (MERCATOR)', looks: 'PARECE', real: 'MIDE', same: 'TODOS MIDEN LO MISMO', eq: 'ECUADOR'};
const nr = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : '.'); const nf = (v: number) => nr(v * UF); const dc = (x: string) => (EN ? x : x.replace('.', ','));
const RED = D.col as string; const EDGE = D.edge as string; const HN = D.heroN as string; const HC = D.heroC as string;
const FLY = 0.45; // hex flight time

// ---------- geometry ----------
const BYK = new Map<number, number[]>();
PIECES.forEach((p, i) => { if (p.k === undefined) return; if (!BYK.has(p.k)) BYK.set(p.k, []); BYK.get(p.k)!.push(i); });
const PCODE: string[] = (WJ0 as any).pieces.map((p: any) => p.code); const REAL = PIECES.map((_, i) => (!/^[XYQ]/.test(PCODE[i]) || PCODE[i] === 'YE' || PCODE[i] === 'QA'));
// keep only pieces near the main piece (drops Greenland for Denmark, overseas territories, etc.)
BYK.forEach((arr, k) => { const an = (D.anc as any)[k]; const mi = an ? arr.reduce((b, i) => (Math.hypot(PIECES[i].c[0] - an[0], PIECES[i].c[1] - an[1]) < Math.hypot(PIECES[b].c[0] - an[0], PIECES[b].c[1] - an[1]) ? i : b), arr[0]) : arr.reduce((b, i) => (PIECES[i].area > PIECES[b].area ? i : b), arr[0]); const mc = PIECES[mi].c; const R = Math.max(100, 9.2 * Math.sqrt(PIECES[mi].area));
  BYK.set(k, arr.filter((i) => i === mi || (Math.hypot(PIECES[i].c[0] - mc[0], PIECES[i].c[1] - mc[1]) < R && PIECES[i].bbox[2] - PIECES[i].bbox[0] < 1600))); });
const MAINB = new Map<number, number[]>(); BYK.forEach((arr, k) => { const m = arr.reduce((b, i) => (PIECES[i].area > PIECES[b].area ? i : b), arr[0]); const b = PIECES[m].bbox; MAINB.set(k, [b[0] / 4, b[1] / 4, b[2] / 4, b[3] / 4]); });
const kPath = new Map<number, Path2D>();
const countryPath = (k: number) => { let p = kPath.get(k); if (!p && typeof Path2D !== 'undefined') { p = new Path2D(); for (const i of BYK.get(k) || []) if (PIECES[i].path) p.addPath(PIECES[i].path!); kPath.set(k, p); } return p!; };
const kBox = (k: number) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const i of BYK.get(k) || []) { const b = PIECES[i].bbox; x0 = Math.min(x0, b[0] / 4); y0 = Math.min(y0, b[1] / 4); x1 = Math.max(x1, b[2] / 4); y1 = Math.max(y1, b[3] / 4); } return [x0, y0, x1, y1]; };
const ovPath = new Map<string, Path2D>();
const OVP = (n: string) => { let p = ovPath.get(n); if (!p) { p = new Path2D(D.ov[n].d); ovPath.set(n, p); } return p; };
let IDP: Path2D | null = null; const idPath = () => (IDP = IDP || new Path2D(D.idd));
// hex discs
const hexDisc = (rings: number) => { const out: number[][] = []; for (let q = -rings; q <= rings; q++) for (let r = Math.max(-rings, -q - rings); r <= Math.min(rings, -q + rings); r++) out.push([1.5 * q, Math.sqrt(3) * (r + q / 2), Math.max(Math.abs(q), Math.abs(r), Math.abs(-q - r))]); out.sort((a, b) => a[2] - b[2] || Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])); return out; };
const hexPath = (p: Path2D, x: number, y: number, r: number) => { for (let k = 0; k < 6; k++) { const a = (Math.PI / 3) * k; const px = x + r * Math.cos(a), py = y + r * Math.sin(a); if (k === 0) p.moveTo(px, py); else p.lineTo(px, py); } p.closePath(); };
const BH = hexDisc(7); const NBH = BH.length; const BR = D.br as number;
const TH = hexDisc(5); const NTH = TH.length;
// el país se parte en NBH píxeles hexagonales de la misma superficie y se reagrupa
const CELLS = (D.cells as number[][]).map((c, i) => ({c, tx: D.idc[0] + BH[i][0] * BR, ty: D.idc[1] + BH[i][1] * BR, st: D.gather[0] + 0.75 + (D.gather[1] - D.gather[0] - 1.6) * (0.75 * (i / NBH) + 0.25 * hash(i * 7 + 3)), du: 0.75 + 0.25 * hash(i * 13 + 1)}));

// ---------- timeline ----------
const camAt = (t: number) => { const s = camRaw(t); const z = s.z * (1 + 0.010 * Math.sin(t * 0.42)); return {x: s.x + (5 * Math.sin(t * 0.31)) / z, y: s.y + (4 * Math.cos(t * 0.27)) / z, z}; };
const camRaw = (t: number) => { const K = D.cam as number[][]; let st = {x: K[0][1], y: K[0][2], z: K[0][3]};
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
const flagRot = new Map<string, HTMLCanvasElement>();
const tallFlag = (k: number, horiz = false) => { const key = 'r' + k + horiz; let c = flagRot.get(key); if (c) return c; c = document.createElement('canvas'); c.width = horiz ? 900 : 300; c.height = horiz ? 300 : 900; const x = c.getContext('2d')!; const B = D.bands as string[]; B.forEach((col, i) => { x.fillStyle = col; if (horiz) x.fillRect(((B.length - 1 - i) * 900) / B.length, 0, 900 / B.length + 1, 300); else x.fillRect(0, (i * 900) / B.length, 300, 900 / B.length + 1); }); flagRot.set(key, c); return c; };
// bandera sin deformar; en países larguísimos va a lo largo del país
const putFlag = (ctx: CanvasRenderingContext2D, k: number, b: number[]) => { const w = b[2] - b[0], h = b[3] - b[1]; if (k === D.idk && D.long && h > 1.4 * w) { const f = tallFlag(k); if (f) ctx.drawImage(f, b[0], b[1], w, h); return; } if (k === D.idk && D.long && w > 1.4 * h) { const f = tallFlag(k, true); if (f) ctx.drawImage(f, b[0], b[1], w, h); return; } drawCover(ctx, flagK(k), b[0] - 1, b[1] - 1, w + 2, h + 2); };
const cFlag = (ctx: CanvasRenderingContext2D, fk: number, k: number, b: number[]) => { const m = MAINB.get(k) || b; if (b[2] - b[0] > 1.25 * (m[2] - m[0]) || b[3] - b[1] > 1.25 * (m[3] - m[1])) drawCover(ctx, flagK(fk), b[0], b[1], b[2] - b[0], b[3] - b[1]); if (fk === D.idk) { ctx.fillStyle = RED; ctx.fillRect(b[0] - 1, b[1] - 1, b[2] - b[0] + 2, b[3] - b[1] + 2); } putFlag(ctx, fk, m); };
const idFlag = (ctx: CanvasRenderingContext2D, b: number[]) => { if (D.idparts) for (const q of D.idparts) { ctx.save(); ctx.clip(new Path2D(q.d)); drawCover(ctx, flagK(D.idk), q.b[0], q.b[1], q.b[2] - q.b[0], q.b[3] - q.b[1]); ctx.restore(); } else putFlag(ctx, D.idk, b); };
// boca siguiendo la voz del protagonista
const talkAt = (t: number) => { for (const b of D.bub as any[]) if (t >= b.t0 && t < b.t1 && b.env) { const x = (t - b.ts) * 30; const i = Math.floor(x); if (x < 0 || i >= b.env.length - 1) return 0; return b.env[i] + (b.env[i + 1] - b.env[i]) * (x - i); } return -1; };
const face = (ctx: CanvasRenderingContext2D, x: number, y: number, e: number, t: number, mood: number, look = 0, talk = -1) => {
  e = Math.max(0.5, e); const scared = mood >= 2, worry = mood >= 1; const blink = ((t + x * 0.01) % 3.7) < 0.12 ? 0.15 : 1; const gap = e * 1.15;
  ctx.fillStyle = 'rgba(255,110,140,0.45)'; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sg * gap * 1.25, y + e * 0.95, e * 0.45, e * 0.25, 0, 0, Math.PI * 2); ctx.fill(); }
  for (const sg of [-1, 1]) { const ex = x + sg * gap * 0.8, ey = y; const ry = e * (scared ? 1.0 : 0.85) * blink;
    ctx.beginPath(); ctx.ellipse(ex, ey, e * 0.62, ry, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = Math.max(2, e * 0.13); ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.save(); ctx.clip(); const pr = e * (scared ? 0.22 : 0.34); ctx.beginPath(); ctx.arc(ex + look * e * 0.2, ey + e * 0.08, pr, 0, Math.PI * 2); ctx.fillStyle = '#111'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + look * e * 0.2 - pr * 0.35, ey + e * 0.08 - pr * 0.4, pr * 0.32, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
    if (worry) { ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, e * 0.16); ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.moveTo(ex - sg * e * 0.55, ey - e * 1.0); ctx.lineTo(ex + sg * e * 0.35, ey - e * 1.3); ctx.stroke(); } }
  ctx.lineCap = 'round'; ctx.strokeStyle = '#111'; ctx.lineWidth = Math.max(2, e * 0.14);
  if (talk >= 0) { ctx.beginPath(); ctx.ellipse(x, y + e * 1.3, e * (0.42 - 0.08 * talk), e * (0.08 + 0.38 * talk), 0, 0, Math.PI * 2); ctx.fillStyle = '#5a1010'; ctx.fill(); ctx.stroke(); }
  else if (scared) { ctx.beginPath(); ctx.ellipse(x, y + e * 1.35, e * 0.28, e * 0.36, 0, 0, Math.PI * 2); ctx.fillStyle = '#5a1010'; ctx.fill(); ctx.stroke(); }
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
    for (let pi = 0; pi < PIECES.length; pi++) { const p = PIECES[pi]; if (!p.path || !REAL[pi]) continue; const b = p.bbox; if (b[2] / 4 + dx < vx0 || b[0] / 4 + dx > vx1 || b[3] / 4 < vy0 || b[1] / 4 > vy1) continue;
      ctx.fillStyle = '#f3ead2'; ctx.fill(p.path); ctx.lineWidth = 1.1 / z; ctx.strokeStyle = '#b9aa85'; ctx.stroke(p.path); } }
  world(0);
  // Indonesia itself (flag) — hidden while it is gathered into the blob
  const g0 = D.gather[0], g1 = D.gather[1]; const ie = D.introEnd;
  const vsOn = VS.some((v) => t > v.t0 - 0.6 && t < v.t1 + 0.6); const idA = (t < g0 ? 1 : t < ie ? 0 : clamp((t - ie) / 0.8)) * (vsOn ? 0.12 : 1);
  if (idA > 0) { ctx.save(); ctx.globalAlpha = idA; ctx.clip(idPath()); idFlag(ctx, D.idb); ctx.restore(); ctx.save(); ctx.globalAlpha = idA; ctx.lineWidth = 1.6 / z; ctx.strokeStyle = EDGE; ctx.stroke(idPath()); ctx.restore(); }
  // intro: el país se convierte en píxeles y se junta en un bloque
  if (t >= g0 && t < ie + 0.6) {
    const fadeOut = t < ie ? 1 : 1 - clamp((t - ie) / 0.6); ctx.save(); ctx.globalAlpha = fadeOut;
    const cut = clamp((t - g0) / 0.6); if (cut < 1) { ctx.save(); ctx.globalAlpha = fadeOut * (1 - cut); ctx.save(); ctx.clip(idPath()); idFlag(ctx, D.idb); ctx.restore(); ctx.restore(); }
    const mv: any[] = []; const home = new Path2D(), dest = new Path2D(); let nd = 0;
    CELLS.forEach((s, i) => { const u = clamp((t - s.st) / s.du); if (u <= 0) hexPath(home, s.c[0], s.c[1], BR * 1.02 * cut + 0.001); else if (u >= 1) { hexPath(dest, s.tx, s.ty, BR * 1.02); nd++; } else mv.push([s, u, i]); });
    ctx.save(); ctx.clip(home); if (D.idparts) { for (const q of D.idparts) { ctx.save(); ctx.beginPath(); ctx.rect(q.b[0] - BR, q.b[1] - BR, q.b[2] - q.b[0] + 2 * BR, q.b[3] - q.b[1] + 2 * BR); ctx.clip(); drawCover(ctx, flagK(D.idk), q.b[0] - BR, q.b[1] - BR, q.b[2] - q.b[0] + 2 * BR, q.b[3] - q.b[1] + 2 * BR); ctx.restore(); } } else idFlag(ctx, D.idb); ctx.restore(); ctx.lineWidth = 1.4 / z; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke(home);
    const R8 = 7.6 * BR * 1.76; const bb = [D.idc[0] - 11.6 * BR, D.idc[1] - R8, D.idc[0] + 11.6 * BR, D.idc[1] + R8];
    if (nd) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = RED; ctx.fill(dest); ctx.restore(); ctx.save(); ctx.clip(dest); drawCover(ctx, flagK(D.idk), bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); ctx.restore(); ctx.lineWidth = 0.9 / z; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke(dest); }
    for (const [s, u, i] of mv) { const k = ease(u); const x = s.c[0] + (s.tx - s.c[0]) * k, y = s.c[1] + (s.ty - s.c[1]) * k - Math.sin(Math.PI * u) * (8 + 20 * hash(i)); const p = new Path2D(); hexPath(p, x, y, BR * (1 + 0.25 * Math.sin(Math.PI * u))); ctx.save(); ctx.clip(p); ctx.save(); ctx.globalAlpha = fadeOut * (1 - k); ctx.translate(x - s.c[0], y - s.c[1]); idFlag(ctx, D.idb); ctx.restore(); ctx.save(); ctx.globalAlpha = fadeOut * k; ctx.translate(x - s.tx, y - s.ty); drawCover(ctx, flagK(D.idk), bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); ctx.restore(); ctx.restore(); ctx.lineWidth = 1.6 / z; ctx.strokeStyle = '#fff'; ctx.stroke(p); }
    const full = clamp((t - g1 + 0.2) / 0.5); if (full > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); const [sx, sy] = toS(D.idc[0], D.idc[1]); face(ctx, sx, sy - 4, Math.min(46, BR * 7 * z * 0.24) * Math.max(0, back(full)), t, 0, 0, talkAt(t)); world(0); }
    ctx.restore();
  }
  // cara del protagonista en casa antes de pixelarse
  for (const h of D.homeFace as number[][]) if (t >= h[0] && t < h[1]) { ctx.setTransform(1, 0, 0, 1, 0, 0); const [sx, sy] = toS(D.hf[0], D.hf[1]); ctx.globalAlpha = Math.min(clamp((t - h[0]) / 0.25), clamp((h[1] - t) / 0.25)); face(ctx, sx, sy, clamp(D.hf[2] * z * 0.5, 20, 44), t, 0, 0, talkAt(t)); ctx.globalAlpha = 1; world(0); }
  // previous + current round fills
  const prev = ROUNDS.filter((x) => x.t <= t); const cur = prev[prev.length - 1]; const pr = prev.length > 1 ? prev[prev.length - 2] : null;
  const layers: [any, number][] = [[cur, 1]]; if (pr && t - cur.t < 0.5) layers.unshift([pr, 1 - (t - cur.t) / 0.5]);
  for (const [r, al] of layers) {
    for (const e of FBY.get(r.i) || []) { const ta = e.t + FLY; if (t < ta) continue; const u = clamp((t - ta) / 0.5); const P = countryPath(e.k); const b = P && BYK.get(e.k) ? kBox(e.k) : [e.m[0] - 0.05, e.m[1] - 0.05, e.m[0] + 0.05, e.m[1] + 0.05];
      const dx = e.m[0] > 1920 ? D.wwid : 0; world(dx);
      ctx.save(); ctx.globalAlpha = al; ctx.clip(P); if (u < 1 && e.sz * z > 24) { const bw = b[2] - b[0], bh = b[3] - b[1]; const hr = Math.max(bw, bh) / 26; const q = new Path2D(); const mx = e.m[0] - dx, my = e.m[1]; const far = Math.max(Math.hypot(b[0] - mx, b[1] - my), Math.hypot(b[2] - mx, b[3] - my), Math.hypot(b[0] - mx, b[3] - my), Math.hypot(b[2] - mx, b[1] - my)) + hr; const nx = Math.ceil(far / (1.5 * hr)), ny = Math.ceil(far / (1.732 * hr)); for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) { const hx = mx + 1.5 * hr * i, hy = my + 1.732 * hr * (j + (i & 1) / 2); if (hx < b[0] - hr || hx > b[2] + hr || hy < b[1] - hr || hy > b[3] + hr) continue; const v = clamp((u * 1.45 - (Math.hypot(hx - mx, hy - my) / far) - 0.15 * hash(i * 91 + j * 17)) / 0.28); if (v > 0) hexPath(q, hx, hy, hr * 1.03 * v); } ctx.clip(q); } cFlag(ctx, D.idk, e.k, b); ctx.restore();
      ctx.save(); ctx.globalAlpha = al; ctx.lineWidth = 1.6 / z; ctx.strokeStyle = EDGE; ctx.stroke(P); ctx.restore();
      ctx.setTransform(1, 0, 0, 1, 0, 0); const [sx, sy] = toS(e.m[0], e.m[1]); const sz = e.sz * z;
      if (sz < 10) { const rr = Math.max(0.5, 8 * back(clamp((t - ta) / 0.3))); ctx.save(); ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.save(); ctx.clip(); drawCover(ctx, flagK(D.idk), sx - rr, sy - rr, 2 * rr, 2 * rr); ctx.restore(); ctx.lineWidth = 2; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.restore(); }
      const pu = (t - ta) / 0.6; if (pu < 1) { ctx.beginPath(); ctx.arc(sx, sy, 10 + 60 * eOut(pu), 0, Math.PI * 2); ctx.lineWidth = 4 * (1 - pu); ctx.strokeStyle = `rgba(255,255,255,${1 - pu})`; ctx.stroke(); }
      if (sz > 95 && e.fp && r === cur) { const fu = clamp((t - ta - 0.35) / 0.3); if (fu > 0) { const [fx, fy] = toS(e.fp[0], e.fp[1]); face(ctx, fx, fy, clamp(e.fp[2] * z * 0.5, 9, 26) * Math.max(0, back(fu)), t + e.k, 0, 0); } }
      if (e.lab && r === cur) { const lu = t - ta; if (lu < 1.7) tag(ctx, sx, sy - Math.min(70, Math.max(24, sz * 0.3)), e.n.toUpperCase(), back(clamp(lu / 0.3)) * (1 - clamp((lu - 1.4) / 0.3))); }
      world(0); }
  }
  // fails
  for (const e of FAILS) { if (t < e.t || t > e.t1) continue; const u = clamp((t - e.t) / 0.3); const o = 1 - clamp((t - e.t1 + 0.3) / 0.3); const dx = e.m[0] > 1920 ? D.wwid : 0;
    const sh = Math.sin(t * 55) * 5 * (1 - clamp((t - e.t) / 0.8)) / z; const P = countryPath(e.k); const b = kBox(e.k);
    world(dx); ctx.save(); ctx.translate(sh, 0); ctx.globalAlpha = o * u; ctx.save(); ctx.clip(P); cFlag(ctx, e.k, e.k, b); ctx.fillStyle = `rgba(230,30,30,${0.3 + 0.15 * Math.sin(t * 10)})`; ctx.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); ctx.restore();
    ctx.lineWidth = 3 / z; ctx.strokeStyle = '#e53935'; ctx.stroke(P); ctx.restore(); world(0); }
  // overlays (VS + spans)
  const drawOv = (name: string, t0: number, t1: number, k0: number, mood: number, idx: number, talk = -1) => {
    const o = D.ov[name]; const u = clamp((t - t0) / 0.8); const out = clamp((t - t1) / 0.35); if (u <= 0 || out >= 1) return;
    const k = back(u); const dxs = -(1 - k) * 700 / z, dys = -(1 - k) * 220 / z; const P = OVP(name);
    const land = clamp((t - t0 - 0.8) / 0.25); const sq = 1 + 0.06 * Math.sin(Math.PI * land) ;
    world(0); ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(o.c[0] + dxs, o.c[1] + dys); ctx.scale(sq, 2 - sq); ctx.translate(-o.c[0], -o.c[1]);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill(P); ctx.restore();
    ctx.save(); ctx.clip(P); ctx.globalAlpha = (1 - out) * 0.86; if (o.parts) for (const q of o.parts) { ctx.save(); ctx.clip(new Path2D(q.d)); drawCover(ctx, flagK(k0), q.b[0], q.b[1], q.b[2] - q.b[0], q.b[3] - q.b[1]); ctx.restore(); } else putFlag(ctx, k0, o.b); ctx.restore();
    ctx.lineWidth = 3.2 / z; ctx.strokeStyle = '#fff'; ctx.stroke(P); ctx.lineWidth = 1.4 / z; ctx.strokeStyle = '#111'; ctx.stroke(P); ctx.restore();
    if (o.names && u >= 1 && out <= 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); for (const n of o.names) { const [nx, ny] = toS(n[1], n[2]); tag(ctx, nx, ny, n[0], 0.72); } world(0); }
    if (u > 0.6) { ctx.setTransform(1, 0, 0, 1, 0, 0); const [sx, sy] = toS(o.f[0] + dxs, o.f[1] + dys); const fe = clamp(o.f[2] * z * 0.5, D.long ? 17 : 15, 42); ctx.globalAlpha = 1 - out; face(ctx, sx, sy, fe * Math.max(0, back(clamp((u - 0.6) / 0.4))), t + idx, mood, 0, talk); ctx.globalAlpha = 1; world(0); }
  };
  for (const v of VS) { if (t < v.t0 - 0.6 || t > v.t1 + 0.6) continue; const o = 1 - clamp((t - v.t1) / 0.4) ; const a0 = clamp((t - v.t0 + 0.6) / 0.4);
    const P = countryPath(v.k); const b = kBox(v.k); world(0);
    ctx.save(); ctx.globalAlpha = Math.min(o, a0); ctx.clip(P); cFlag(ctx, v.k, v.k, b); ctx.restore();
    ctx.save(); ctx.globalAlpha = Math.min(o, a0); ctx.lineWidth = 2.4 / z; ctx.strokeStyle = '#111'; ctx.stroke(P); ctx.restore();
    drawOv(v.ov, v.t0, v.t1, D.idk, t > v.t0 + 1.6 ? (v.win ? 0 : 1) : 0, 1, talkAt(t));
    { const ia = clamp((t - v.t0 - 0.95) / 0.35) * o; if (ia > 0) { ctx.save(); if (v.in) { ctx.globalAlpha = ia * 0.95; ctx.save(); ctx.clip(P); cFlag(ctx, v.k, v.k, b); ctx.restore(); ctx.lineWidth = 4.6 / z; ctx.strokeStyle = '#fff'; ctx.stroke(P); ctx.lineWidth = 2.2 / z; ctx.strokeStyle = '#111'; ctx.stroke(P); } else { ctx.globalAlpha = ia; ctx.setLineDash([9 / z, 7 / z]); ctx.lineWidth = 2.4 / z; ctx.strokeStyle = '#111'; ctx.stroke(P); } ctx.restore(); } }
    if (v.face) { ctx.setTransform(1, 0, 0, 1, 0, 0); const [sx, sy] = toS(v.of[0], v.of[1]); const fe = clamp(v.of[2] * z * 0.5, 12, 36); ctx.globalAlpha = Math.min(o, a0); face(ctx, sx, sy, fe, t + 3, t > v.t0 + 1.6 ? (v.win ? 1 : 0) : 0, -1); ctx.globalAlpha = 1; world(0); }
  }
  for (const s of SPANS) {
    if (t < s.t0 - 0.2 || t > s.t1 + 0.6) continue;
    drawOv(s.ov, s.t0, s.t1, s.k ?? D.idk, 0, 3, talkAt(t));
    const o = D.ov[s.ov]; const out = 1 - clamp((t - s.t1) / 0.35); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (s.rule) { const u = ease(clamp((t - s.t0 - 1.0) / 1.1)); if (u > 0) { let [ax, ay] = toS(o.e[0][0], o.e[0][1]), [bx, by] = toS(o.e[1][0], o.e[1][1]); const L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L; const off = s.off * z; ax += nx * off; bx += nx * off; ay += ny * off; by += ny * off; const cx = ax + (bx - ax) * u, cy = ay + (by - ay) * u; ctx.globalAlpha = out; ctx.lineCap = 'round';
        for (const [lw, col] of [[13, '#111'], [6, '#ffd23f']] as any[]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cx, cy); ctx.moveTo(ax - nx * 16, ay - ny * 16); ctx.lineTo(ax + nx * 16, ay + ny * 16); ctx.moveTo(cx - nx * 16, cy - ny * 16); ctx.lineTo(cx + nx * 16, cy + ny * 16); ctx.stroke(); }
        const hz = Math.abs(nx) < 0.5; tag(ctx, (ax + bx) / 2 + (hz ? 0 : Math.sign(nx * off) * 120), (ay + by) / 2 + (hz ? (ny * off < 0 ? -46 : 46) : 0), nr(s.km * u * (EN ? 0.621371 : 1)) + ' ' + LN, 1.45, '#ffd23f');
        const la = clamp((t - s.t0 - 1.0) / 0.3), lb = clamp((u - 0.9) / 0.1); if (s.lab0) tag(ctx, ax + (hz ? -10 : 0), ay + (hz ? 52 : -40), s.lab0, back(la) * 0.95); if (s.lab1) tag(ctx, bx + (hz ? 10 : 0), by + (hz ? 52 : 44), s.lab1, back(lb) * 0.95); ctx.globalAlpha = 1; } }
    world(0);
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
    ctx.save(); ctx.globalAlpha = tankA; ctx.fillStyle = RED; ctx.fill(p); ctx.save(); ctx.clip(p); drawCover(ctx, flagK(D.idk), TX - 98, TY - 76, 196, 152); ctx.restore();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.stroke(p);
    const fr = rem / D.inA; face(ctx, TX, TY - 6, 9 + 9 * Math.sqrt(fr), t, fr < 0.15 ? 2 : fr < 0.45 ? 1 : 0, ts.last ? -1 : 0, talkAt(t)); ctx.restore();
  }
  // flying hexes
  if (ts.rd.tank) for (const e of ts.fs) { if (t < e.t || t > e.t + FLY + 0.05) continue; const n = Math.max(1, Math.min(10, Math.round((e.a / D.inA) * NTH)));
    const [txs, tys] = toS(e.m[0], e.m[1]); const j0 = Math.round((NTH * (D.inA - e.cum + e.a)) / D.inA);
    for (let q = 0; q < n; q++) { const st = e.t + 0.12 * (q / n); const u = clamp((t - st) / (FLY - 0.08)); if (u <= 0 || u >= 1) continue; const k = eOut(u);
      const hj = TH[Math.max(0, Math.min(NTH - 1, j0 - 1 - q))]; const sx0 = TX + hj[0] * TR, sy0 = TY + hj[1] * TR;
      const x = sx0 + (txs - sx0) * k, y = sy0 + (tys - sy0) * k - Math.sin(Math.PI * u) * (80 + 60 * hash(e.cnt * 31 + q));
      const p = new Path2D(); hexPath(p, x, y, TR * (1.1 - 0.4 * u)); ctx.fillStyle = D.px[(q + e.cnt) % D.px.length]; ctx.fill(p); ctx.lineWidth = 1.5; ctx.strokeStyle = '#111'; ctx.stroke(p); } }
};
// ---------- escena Mercator: el país se desliza y cambia de tamaño ----------
const M0: any = D.merc; const MS = 1920 / (2 * Math.PI); const mproj = geoMercator().scale(MS).translate([960, 900]); const mpath = geoPath(mproj);
let MW: Path2D | null = null; const mercWorld = () => { if (!MW) { MW = new Path2D(); for (const g of (feature(TOPO as any, (TOPO as any).objects.countries) as any).features) { const d = mpath(g); if (d) MW.addPath(new Path2D(d)); } } return MW; };
const mObjs: any[] = (M0?.objs || []).map((o: any) => { const f: any = {type: 'MultiPolygon', coordinates: o.ll.map((r: any) => [r])}; let sa = 0; for (const r of o.ll) { const a = geoArea({type: 'Polygon', coordinates: [r]} as any); sa += Math.min(a, 4 * Math.PI - a); } return {...o, f, sa}; });
const mAt = (o: any, t: number) => { let p = [o.keys[0][1], o.keys[0][2]]; for (let i = 1; i < o.keys.length; i++) { const [t0, lo, la, d] = o.keys[i]; if (t < t0) break; const u = ease(clamp((t - t0) / d)); p = [p[0] + (lo - p[0]) * u, p[1] + (la - p[1]) * u]; } return p; };
const mShape = (o: any, t: number) => { const B = mAt(o, t); const ra = geoRotation([-o.home[0], -o.home[1]]), rb = geoRotation([-B[0], -B[1]]); const P = new Path2D(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0; for (const r of o.ll) { let sx = 0, px = 0, py = 0, fx = 0, fy = 0; for (let i = 0; i < r.length; i++) { const q: any = rb.invert!(ra(r[i]) as any); const [x, y] = mproj([q[0], Math.max(-84, Math.min(84, q[1]))]) as number[]; if (i === 0) { P.moveTo(x, y); fx = x; fy = y; } else { P.lineTo(x, y); sx += px * y - x * py; } px = x; py = y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } sx += px * fy - fx * py; P.closePath(); ar += Math.abs(sx) / 2; } return {P, b: [x0, y0, x1, y1], app: ar / (MS * MS) / o.sa}; };
const mCam = (t: number) => { const K = M0.cam; let st = {x: K[0][1], y: K[0][2], z: K[0][3]}; for (let i = 1; i < K.length; i++) { const [t0, x, y, z, d] = K[i]; if (t < t0) break; const u = ease(clamp((t - t0) / d)); st = {x: st.x + (x - st.x) * u, y: st.y + (y - st.y) * u, z: Math.exp(Math.log(st.z) + (Math.log(z) - Math.log(st.z)) * u)}; } return {...st, x: st.x + 3 * Math.sin(t * 0.3), z: st.z * (1 + 0.008 * Math.sin(t * 0.4))}; };
const mPos = (t: number) => { const o = mObjs.find((q) => q.c === HC); const c = mCam(t); const S = mShape(o, t); return [((S.b[0] + S.b[2]) / 2 - c.x) * c.z + W / 2, ((S.b[1] + S.b[3]) / 2 - c.y) * c.z + H / 2]; };
const mercA = (t: number) => (M0 ? Math.min(clamp((t - M0.t0) / 0.45), clamp((M0.t1 - t) / 0.45)) : 0);
const drawMerc = (ctx: CanvasRenderingContext2D, t: number) => { const a = mercA(t); if (a <= 0) return; const c = mCam(t); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4c9bd6'); g.addColorStop(1, '#3a86c8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const w = () => ctx.setTransform(c.z, 0, 0, c.z, W / 2 - c.x * c.z, H / 2 - c.y * c.z); const sc = (x: number, y: number) => [(x - c.x) * c.z + W / 2, (y - c.y) * c.z + H / 2]; w();
  ctx.lineWidth = 1 / c.z; ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); for (let lo = -180; lo <= 180; lo += 15) { const x = mproj([lo, 0])![0]; ctx.moveTo(x, mproj([0, 84])![1]); ctx.lineTo(x, mproj([0, -70])![1]); } for (let la = -60; la <= 80; la += 10) { const y = mproj([0, la])![1]; ctx.moveTo(0, y); ctx.lineTo(1920, y); } ctx.stroke();
  ctx.fillStyle = '#f3ead2'; ctx.fill(mercWorld()); ctx.lineWidth = 0.9 / c.z; ctx.strokeStyle = '#b9aa85'; ctx.stroke(mercWorld());
  const ye = mproj([0, 0])![1]; ctx.setLineDash([12 / c.z, 8 / c.z]); ctx.lineWidth = 3.5 / c.z; ctx.strokeStyle = '#e53935'; ctx.beginPath(); ctx.moveTo(0, ye); ctx.lineTo(1920, ye); ctx.stroke(); ctx.setLineDash([]);
  ctx.setTransform(1, 0, 0, 1, 0, 0); tag(ctx, 110, sc(0, ye)[1] - 24, TX.eq, 0.9, '#ff8a80');
  if (M0.tis && t > M0.tis[0] && t < M0.tis[1]) { const oa = clamp((M0.tis[1] - t) / 0.4); let i = 0; for (const la of [0, 30, 48, 61, 70]) { const u = clamp((t - M0.tis[0] - i * 0.42) / 0.4); i++; if (u <= 0) continue; const p = mproj([M0.tis[2], la]) as number[]; const R0 = (MS * 6.5 * Math.PI) / 180 / Math.cos((la * Math.PI) / 180); const [x, y] = sc(p[0], p[1]); ctx.globalAlpha = a * oa * 0.92; ctx.beginPath(); ctx.arc(x, y, R0 * c.z * Math.max(0, back(u)) * (1 + 0.03 * Math.sin(t * 4 + i)), 0, Math.PI * 2); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#111'; ctx.stroke(); } ctx.globalAlpha = a * oa; const u = clamp((t - M0.tis[0] - 2.2) / 0.3); if (u > 0) { const [x, y] = sc((mproj([M0.tis[2], -12]) as number[])[0], (mproj([0, -13]) as number[])[1]); tag(ctx, x, y + 14, TX.same, back(u) * 1.1, '#ffd23f'); } ctx.globalAlpha = a; }
  for (const o of mObjs) { const oa = clamp((t - o.t0) / 0.4) * clamp((o.t1 - t) / 0.4); if (oa <= 0) continue; const S = mShape(o, t); const B = mAt(o, t); const mvd = Math.hypot(B[0] - o.home[0], B[1] - o.home[1]) > 1; w(); ctx.globalAlpha = a * oa;
    if (mvd) { const G = mShape({...o, keys: [[0, o.home[0], o.home[1], 1]]}, 0); ctx.fillStyle = 'rgba(40,60,90,0.35)'; ctx.fill(G.P); ctx.setLineDash([6 / c.z, 5 / c.z]); ctx.lineWidth = 2.2 / c.z; ctx.strokeStyle = '#fff'; ctx.stroke(G.P); ctx.setLineDash([]); }
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 18; ctx.fillStyle = '#fff'; ctx.fill(S.P); ctx.restore(); ctx.save(); ctx.clip(S.P); if (o.c === 'GL') { ctx.fillStyle = '#eef6fb'; ctx.fillRect(S.b[0], S.b[1], S.b[2] - S.b[0], S.b[3] - S.b[1]); } else putFlag(ctx, o.k, S.b); ctx.restore(); ctx.lineWidth = 2.4 / c.z; ctx.strokeStyle = '#111'; ctx.stroke(S.P);
    ctx.setTransform(1, 0, 0, 1, 0, 0); const [fx, fy] = sc((S.b[0] + S.b[2]) / 2, (S.b[1] + S.b[3]) / 2); const e = clamp(Math.min(S.b[2] - S.b[0], S.b[3] - S.b[1]) * c.z * 0.13, 15, 46); face(ctx, fx, fy, e, t + o.k, o.c === HC ? 0 : mvd ? 1 : 0, 0, o.c === HC ? talkAt(t) : -1); tag(ctx, fx, sc(0, S.b[3])[1] + 32, o.n.toUpperCase(), 0.95); }
  ctx.restore(); };
const PL: any = D.polar; const polA = (t: number) => (PL ? Math.min(clamp((t - PL.t0) / 0.45), clamp((PL.t1 - t) / 0.45)) : 0); let PW: Path2D | null = null, PAN: Path2D | null = null;
const drawPolar = (ctx: CanvasRenderingContext2D, t: number) => { const a = polA(t); if (a <= 0) return; if (!PW) { PW = new Path2D(PL.world); PAN = new Path2D(PL.ant.d); } const z = 1 + 0.03 * ease(clamp((t - PL.t0) / 9)) + 0.006 * Math.sin(t * 0.4), cx = 960, cy = 560; const S = () => ctx.setTransform(z, 0, 0, z, 960 - cx * z + PL.sx, 600 - cy * z + PL.sy); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5fb0e6'); g.addColorStop(1, '#3f93d4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); S();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.5; for (const r of [150, 300, 450, 600, 750]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); } for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 1100 * Math.cos((k * Math.PI) / 6), cy + 1100 * Math.sin((k * Math.PI) / 6)); ctx.stroke(); }
  ctx.fillStyle = '#f3ead2'; ctx.fill(PW!); ctx.lineWidth = 1.2; ctx.strokeStyle = '#b9aa85'; ctx.stroke(PW!); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18; ctx.fillStyle = '#f7fbff'; ctx.fill(PAN!); ctx.restore(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#4a6a88'; ctx.stroke(PAN!);
  PL.parts.forEach((q: any, i: number) => { const u = clamp((t - PL.drop - i * 0.35) / 0.8); if (u <= 0) return; const k = back(u); const p = new Path2D(q.d); ctx.save(); S(); ctx.translate(-(1 - k) * 900, -(1 - k) * 300); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 20; ctx.fillStyle = '#fff'; ctx.fill(p); ctx.restore(); ctx.save(); ctx.clip(p); ctx.globalAlpha = a * 0.9; drawCover(ctx, flagK(D.idk), q.b[0], q.b[1], q.b[2] - q.b[0], q.b[3] - q.b[1]); ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(p); ctx.lineWidth = 2; ctx.strokeStyle = '#111'; ctx.stroke(p); if (u > 0.6 && q.f) face(ctx, q.f[0], q.f[1], q.f[2] * Math.max(0, back((u - 0.6) / 0.4)), t + i, 0, 0); if (u > 0.8) tag(ctx, q.c[0], q.b[3] + 18, q.n, 0.85); ctx.restore(); });
  ctx.restore(); };
const MercHud: React.FC<{t: number}> = ({t}) => { const a = mercA(t); if (a <= 0) return null; const vis = mObjs.filter((o) => t >= o.t0 && t < o.t1);
  return (<AbsoluteFill style={{opacity: a}}><div style={{position: 'absolute', left: 22, top: 20, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', ...box}}><span style={{...F, fontSize: 28, color: '#111'}}>{TX.merc}</span></div>
    <div style={{position: 'absolute', right: 22, top: 20, display: 'flex', flexDirection: 'column', gap: 12}}>{vis.map((o) => { const u = back(clamp((t - o.t0 - 0.2) / 0.35)); const app = mShape(o, t).app; return (<div key={o.c} style={{width: 400, padding: '10px 16px 12px', ...box, transform: `scale(${u})`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12}}><Img src={flagSrc(o.fl || o.c)} style={{width: 60, height: 40, objectFit: 'cover', border: '3px solid #111', borderRadius: 5}} /><div style={{...F, fontSize: 32, color: '#111'}}>{o.n.toUpperCase()}</div></div>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 6, ...F, fontSize: 25}}><span style={{color: '#555'}}>{TX.looks}</span><span style={{color: '#e53935'}}>{nr(Math.round((o.a * app * UF) / 1000) * 1000)} {UN}</span></div>
      <div style={{display: 'flex', justifyContent: 'space-between', ...F, fontSize: 25}}><span style={{color: '#555'}}>{TX.real}</span><span style={{color: '#2fae3a'}}>{nf(o.a)} {UN}</span></div></div>); })}</div></AbsoluteFill>); };

// ---------- bocadillos del protagonista (siempre encima/al lado de quien habla) ----------
const bubW = (b: any) => { const w = Math.max(...b.lines.map((l: string) => l.length)) * 19.5 + 60; return [Math.max(150, w), b.lines.length * 44 + 34]; };
const spk = (b: any, t: number): number[] => { const cam = camAt(t); const S = (x: number, y: number) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2];
  if (b.at === 'tank') return [1622, 122, 34]; if (b.at === 'merc') return [...mPos(t), 40]; if (b.at === 'home') return [...S(D.hf[0], D.hf[1]), clamp(D.hf[2] * cam.z * 0.5, 20, 44) * 1.7]; if (b.at === 'blob') return [...S(D.idc[0], D.idc[1]), 80]; const o = D.ov[b.at]; return [...S(o.f[0], o.f[1]), clamp(o.f[2] * cam.z * 0.5, 17, 42) * 1.8]; };
const hit = (a: number[], b: number[]) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
for (const b of D.bub as any[]) { const t = (b.t0 + b.t1) / 2 + 0.2; const [x, y, r] = spk(b, t); const [w, h] = bubW(b); const cam = camAt(t); const avoid: number[][] = [[0, 0, 620, 86]]; const mc = mercA(t) > 0.5;
  if (mc) avoid.push([1480, 0, 1920, 420]); else { const rd = roundAt(t); if (rd.tank) avoid.push([1520, 0, 1920, 1080]); for (const v of VS) if (t > v.t0 - 0.5 && t < v.t1 + 0.4) { avoid.push([440, 0, 1480, 236]); const ox = (v.of[0] - cam.x) * cam.z + W / 2, oy = (v.of[1] - cam.y) * cam.z + H / 2; avoid.push([ox - 75, oy - 70, ox + 75, oy + 80]); }
    for (const s of SPANS) if (t > s.t0 && t < s.t1) avoid.push([500, 930, 1420, 1080]); for (const c of D.cards as any[]) if (t > c.t0 - 0.2 && t < c.t1 && c.k !== 'q') avoid.push(c.k === 'title' ? [150, 60, 1770, 330] : [250, 40, 1350, 260]); }
  let best = 1e18; for (const [dx, dy] of [[0, -1], [0.65, -1], [-0.65, -1], [1.1, -0.5], [-1.1, -0.5], [1.2, 0.2], [-1.2, 0.2], [0.7, 1.1], [-0.7, 1.1]]) for (const gap of [46, 90]) { const cx = x + dx * (w / 2 + (Math.abs(dx) > 1 ? r + gap : 0)), cy = y + dy * (h / 2 + (Math.abs(dy) >= 1 ? r + gap : 0)); const bx = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]; let pen = gap * 3 + Math.abs(dx) * 20 + (dy > 0 ? 90 : 0); pen += 1e4 * (Math.max(0, 16 - bx[0]) + Math.max(0, bx[2] - 1904) + Math.max(0, 16 - bx[1]) + Math.max(0, bx[3] - 1064)); for (const q of avoid) pen += 10 * hit(bx, q); pen += 40 * hit(bx, [x - r, y - r, x + r, y + r]); if (pen < best) { best = pen; b.dx = cx - x; b.dy = cy - y; b.pen = Math.round(pen); } } }
export const BUBS = D.bub;
const drawBub = (ctx: CanvasRenderingContext2D, t: number) => { for (const b of D.bub as any[]) { if (t < b.t0 || t > b.t1) continue; const u = Math.max(0, back(clamp((t - b.t0) / 0.28))) * (1 - clamp((t - b.t1 + 0.2) / 0.2)); if (u <= 0.01) continue; const [x, y, r] = spk(b, t); const [w, h] = bubW(b); const cx = x + b.dx, cy = y + b.dy; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const L = Math.hypot(b.dx, b.dy); const tx = x + (b.dx / L) * r * 1.05, ty = y + (b.dy / L) * r * 1.05; ctx.translate(tx, ty); ctx.scale(u, u); ctx.translate(-tx, -ty);
    const px = -(cy - ty), py = cx - tx, pl = Math.hypot(px, py) || 1; const tail = () => { ctx.beginPath(); ctx.moveTo(cx + (px / pl) * 24, cy + (py / pl) * 24); ctx.lineTo(tx, ty); ctx.lineTo(cx - (px / pl) * 24, cy - (py / pl) * 24); ctx.closePath(); }; const rr = () => { ctx.beginPath(); (ctx as any).roundRect(cx - w / 2, cy - h / 2, w, h, 26); };
    ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#111'; tail(); ctx.stroke(); rr(); ctx.stroke(); ctx.fillStyle = '#fff'; tail(); ctx.fill(); rr(); ctx.fill(); ctx.fillStyle = '#111'; ctx.font = '40px Lilita'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; b.lines.forEach((l: string, i: number) => ctx.fillText(l, cx, cy + (i - (b.lines.length - 1) / 2) * 44 + 2)); ctx.restore(); } };
const TopCanvas: React.FC<{t: number}> = ({t}) => { const ref = useRef<HTMLCanvasElement>(null); useLayoutEffect(() => { const c = ref.current; if (c) { drawTop(c.getContext('2d')!, t); drawBub(c.getContext('2d')!, t); } }); return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />; };
const MapCanvas: React.FC<{t: number}> = ({t}) => { const ref = useRef<HTMLCanvasElement>(null); useLayoutEffect(() => { const c = ref.current; if (c) { const x = c.getContext('2d')!; if (mercA(t) < 1 && polA(t) < 1) drawWorld(x, t); drawMerc(x, t); drawPolar(x, t); } }); return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />; };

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
        <div style={{position: 'absolute', left: 190, top: 14, width: 160, ...F, fontSize: 21, color: '#111', lineHeight: 1.05}}>{D.tankT}</div>
        <div style={{position: 'absolute', left: 190, top: 72, width: 160, ...F, fontSize: 30, color: RED}}>{nf(rem)}</div>
        <div style={{position: 'absolute', left: 190, top: 106, ...FR, fontSize: 17, color: '#555'}}>{UN}</div>
        <div style={{position: 'absolute', left: 16, right: 16, bottom: 14, height: 30, borderRadius: 9, background: '#e9e9e9', border: '3px solid #111', overflow: 'hidden'}}>
          <div style={{width: `${pct}%`, height: '100%', background: pct < 15 ? '#ff9800' : '#43c943'}} />
          <div style={{position: 'absolute', inset: 0, textAlign: 'center', ...F, fontSize: 20, lineHeight: '25px', color: '#111'}}>{dc(pct.toFixed(1))}% {TX.left}</div></div>
      </div>
      <div style={{position: 'absolute', right: 22, top: 270, width: 360, padding: '8px 14px 10px', ...box, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div style={{...F, fontSize: 24, color: '#111', lineHeight: 1}}>{TX.filled[0]}<br />{TX.filled[1]}</div>
        <div style={{...F, fontSize: 74, lineHeight: 0.95, color: '#111', transform: `scale(${pulse})`}}>{ts.cnt}</div></div>
      <div style={{position: 'absolute', right: 22, top: 380, width: 360, display: 'flex', flexDirection: 'column', gap: 8}}>
        {list.map((e: any) => { const u = back(clamp((t - e.t - FLY) / 0.3)); return (
          <div key={e.c + e.r} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '6px 10px', borderRadius: 10, background: '#fff', border: '3px solid #111', transform: `translateX(${(1 - u) * 120}px)`, opacity: clamp(u)}}>
            <Img src={flagSrc(e.c)} style={{width: 54, height: 36, objectFit: 'cover', border: '2px solid #111', borderRadius: 4}} />
            <div style={{flex: 1, ...F, fontSize: e.n.length > 16 ? 20 : 25, color: '#111', lineHeight: 1}}>{e.n.toUpperCase()}</div>
            <div style={{...FR, fontSize: 18, color: '#555'}}>{e.a < 1 ? (EN ? '0.17' : '0,44') : e.a < 1000 ? nf(e.a) : (EN ? (e.a * UF / 1000 < 10 ? (e.a * UF / 1000).toFixed(1) : nf(e.a / 1000)) + 'K' : nf(e.a / 1000) + ' mil')} {UN}</div></div>); })}
      </div></div>}
  </AbsoluteFill>);
};

// ---------- cards ----------
const ratioTxt = (big: number, small: number) => { const r = big / small; if (r < 1.01) return TX.only(nf(big - small) + ' ' + UN); if (r >= 1.95) { const v = r < 50 ? (Math.round(r * 10) / 10).toString().replace('.', EN ? '.' : ',') : Math.round(r).toString(); return `${v}${TX.times}`; } return `${Math.max(1, Math.round((r - 1) * 100))}% ${TX.big}`; };
const Cards: React.FC<{t: number}> = ({t}) => {
  const out: React.ReactNode[] = []; const rd = roundAt(t); const cx = rd.tank ? 770 : 960;
  for (const c of D.cards as any[]) {
    if (t < c.t0 || t >= c.t1) continue;
    const u = back(clamp((t - c.t0) / 0.35)); const o = 1 - clamp((t - c.t1 + 0.3) / 0.3); const key = c.k + c.t0;
    const top = (y: number, inner: React.ReactNode, extra: any = {}) => out.push(<div key={key} style={{position: 'absolute', top: y, left: cx, opacity: o, transform: `translateX(-50%) scale(${u})`, textAlign: 'center', whiteSpace: 'nowrap', ...extra}}>{inner}</div>);
    if (c.k === 'title') out.push(<AbsoluteFill key={key} style={{opacity: o}}><div style={{position: 'absolute', top: 70, width: '100%', textAlign: 'center'}}>
      <div style={{...F, fontSize: 118, color: '#fff', ...stroke('#111', 14), transform: `scale(${u})`}}>{EN ? 'THE USA' : HN.toUpperCase() + ' ES'} <span style={{color: '#ffd23f'}}>{TX.t2}</span></div>
      <div style={{...F, fontSize: 84, color: '#fff', ...stroke('#111', 12), transform: `scale(${back(clamp((t - c.t0 - 0.25) / 0.35))})`}}>{TX.t3}</div></div></AbsoluteFill>);
    if (c.k === 'area') { const n = Math.round(D.inA * eOut(clamp((t - c.t0) / 1.8))); top(60, <div style={{padding: '12px 36px 16px', ...box}}><div style={{...F, fontSize: 38, color: '#1e63d6'}}>{EN ? TX.area : TX.area + HN.toUpperCase()}</div><div style={{...F, fontSize: 96, color: RED, lineHeight: 1}}>{nf(n)} {UN}</div></div>); }
    if (c.k === 'dato') top(c.y ?? 60, <div style={{padding: '12px 36px 16px', ...box}}><div style={{...F, fontSize: 38, color: '#1e63d6'}}>{c.a}</div><div style={{...F, fontSize: c.b.length > 16 ? 66 : 92, color: '#111', lineHeight: 1.02}}>{c.b}</div>{c.s && <div style={{...F, fontSize: 32, color: '#555'}}>{c.s}</div>}</div>);
    if (c.k === 'pct') { const n = Math.round(c.p * eOut(clamp((t - c.t0 - 0.35) / 1.4))); const cells: React.ReactNode[] = []; const tot = 100; for (let i = 0; i < Math.max(tot, c.p); i++) { const on = i < n; const col = i % 10, row = Math.floor(i / 10); cells.push(<div key={i} style={{position: 'absolute', left: 20 + col * 33, bottom: 20 + row * 29, width: 29, height: 25, borderRadius: 5, border: '2px solid #111', background: on ? (row >= 10 ? '#ffd23f' : D.px[(row * 3 + col) % D.px.length]) : '#e8e2d0'}} />); } const rows = Math.ceil(Math.max(tot, c.p) / 10);
      out.push(<div key={key} style={{position: 'absolute', right: 28, top: 250, width: 368, height: rows * 29 + 150, opacity: o, transform: `scale(${u})`, transformOrigin: '100% 0%', ...box}}><div style={{...F, fontSize: 78, color: RED, textAlign: 'center', lineHeight: 1, marginTop: 10}}>{n}%</div><div style={{...F, fontSize: 28, color: '#111', textAlign: 'center'}}>{c.a}</div>{cells}</div>); }
    if (c.k === 'ukuran') top(60, <div style={{padding: '12px 36px 14px', ...box, background: '#ffd23f'}}><div style={{...F, fontSize: 60, color: '#111', lineHeight: 1}}>TODO A TAMAÑO REAL</div><div style={{...F, fontSize: 32, color: '#111'}}>COMPARAMOS LA SUPERFICIE DE VERDAD</div></div>, {transform: `translateX(-50%) rotate(-1.5deg) scale(${u})`});
    if (c.k === 'question') top(800, <div style={{...F, fontSize: 92, color: '#fff', ...stroke('#111', 12)}}>{TX.q} <span style={{color: '#ffd23f'}}>{HN.toUpperCase()}?</span></div>);
    if (c.k === 'banner') top(360, <div style={{padding: '14px 50px 20px', borderRadius: 22, background: '#fff', border: '6px solid #111', boxShadow: '0 9px 0 #111', minWidth: 560}}><div style={{...F, fontSize: 42, color: '#1e63d6'}}>{c.a}</div><div style={{...F, fontSize: c.b.length > 14 ? 70 : 92, color: '#111', lineHeight: 1}}>{c.b}</div></div>);
    if (c.k === 'mode') top(70, <div style={{padding: '10px 32px 14px', borderRadius: 18, background: '#ffd23f', border: '5px solid #111', boxShadow: '0 7px 0 #111'}}><div style={{...F, fontSize: 58, color: '#111', lineHeight: 1}}>{TX.mode}</div><div style={{...F, fontSize: 30, color: '#111'}}>{TX.mode2}</div></div>, {transform: `translateX(-50%) rotate(-2deg) scale(${u})`});
    if (c.k === 'result') top(70, <div style={{padding: '12px 40px 16px', borderRadius: 20, background: '#fff', border: '6px solid #111', boxShadow: '0 9px 0 #111'}}><div style={{...F, fontSize: Math.min(110, 2050 / (String(c.n) + c.a).length), color: '#2fae3a', lineHeight: 1, ...stroke('#111', 6)}}>{c.n} {c.a}</div><div style={{...F, fontSize: 36, color: '#111'}}>{c.b}</div></div>);
    if (c.k === 'final') out.push(<AbsoluteFill key={key}><AbsoluteFill style={{background: `rgba(15,25,45,${0.45 * clamp((t - c.t0) / 0.3) * o})`}} /><div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', opacity: o, transform: `scale(${u})`}}>
      <div style={{...F, fontSize: 56, color: '#fff', ...stroke('#111', 8)}}>{EN ? TX.fin1 : 'EN ' + HN.toUpperCase() + ' CABEN'}</div>
      <div style={{...F, fontSize: 200, color: '#ffd23f', lineHeight: 1, ...stroke('#111', 16)}}>{c.n} {TX.fin2}</div>
      <div style={{...F, fontSize: 56, color: '#fff', ...stroke('#111', 8)}}>{TX.fin3}</div></div></AbsoluteFill>);
    if (c.k === 'rank') out.push(<div key={key} style={{position: 'absolute', top: 800, left: 960, opacity: o, transform: `translateX(-50%) rotate(-2deg) scale(${u})`, padding: '10px 34px', borderRadius: 16, background: RED, border: '5px solid #111', boxShadow: '0 7px 0 #111', whiteSpace: 'nowrap'}}><span style={{...F, fontSize: 54, color: '#fff'}}>{c.a}</span></div>);
    if (c.k === 'q') out.push(<AbsoluteFill key={key}><AbsoluteFill style={{background: 'rgba(15,25,45,0.55)'}} /><div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', transform: `scale(${u})`}}>
      <div style={{...F, fontSize: 84, color: '#fff', ...stroke('#111', 12)}}>{c.a}</div>
      <div style={{...F, fontSize: 104, color: '#ffd23f', ...stroke('#111', 14)}}>{c.b}</div>
      <div style={{...F, fontSize: 52, color: '#fff', ...stroke('#111', 7), marginTop: 6}}>{TX.com}</div></div></AbsoluteFill>);
  }
  for (const e of FAILS) { if (t < e.t + 0.2 || t >= e.t1) continue; const u = back(clamp((t - e.t - 0.2) / 0.3)); const o = 1 - clamp((t - e.t1 + 0.3) / 0.3);
    out.push(<div key={'f' + e.t} style={{position: 'absolute', top: 70, left: cx, opacity: o, transform: `translateX(-50%) scale(${u})`, padding: '12px 30px 14px', borderRadius: 18, background: '#fff', border: '5px solid #111', boxShadow: '0 7px 0 #111', whiteSpace: 'nowrap', textAlign: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'center'}}><Img src={flagSrc(e.c)} style={{width: 78, height: 52, objectFit: 'cover', border: '3px solid #111', borderRadius: 6}} /><div style={{...F, fontSize: 60, color: '#e53935', lineHeight: 1}}>{EN ? '' : '¡'}{e.n.toUpperCase()} {TX.nofit}</div></div>
      <div style={{...F, fontSize: 32, color: '#111', marginTop: 4}}>{TX.short} {nf(e.short)} {UN}</div></div>); }
  for (const v of VS) { if (t < v.t0 + 0.3 || t >= v.t1 + 0.2) continue; const u = back(clamp((t - v.t0 - 0.3) / 0.35)); const o = 1 - clamp((t - v.t1 + 0.1) / 0.3);
    const mx = Math.max(v.wa, v.a); const bar = (val: number, col: string, k: number) => { const g = eOut(clamp((t - v.t0 - 0.6 - k * 0.25) / 0.8)); return <div style={{width: 330, height: 26, borderRadius: 8, background: '#e9e9e9', border: '3px solid #111', overflow: 'hidden'}}><div style={{width: `${(val / mx) * 100 * g}%`, height: '100%', background: col}} /></div>; };
    const vr = clamp((t - v.t0 - 1.6) / 0.3); const winName = v.win ? v.who : v.n.toUpperCase(); const tight = Math.max(v.wa, v.a) / Math.min(v.wa, v.a) < 1.05;
    const row = (fl: string, nm: string, val: number, col: string, k: number) => <div style={{display: 'flex', alignItems: 'center', gap: 12, height: 50}}><Img src={flagSrc(fl)} style={{width: 60, height: 40, objectFit: 'cover', border: '3px solid #111', borderRadius: 5}} /><div style={{width: 300, ...F, fontSize: nm.length > 14 ? 26 : 32, color: '#111', textAlign: 'left'}}>{nm}</div><div style={{width: EN ? 216 : 190, ...F, fontSize: 28, color: '#333', textAlign: 'right'}}>{nf(val)} {UN}</div>{bar(val, col, k)}</div>;
    out.push(<div key={'v' + v.t0} style={{position: 'absolute', top: 20, left: 960, opacity: o, transform: `translateX(-50%) scale(${u})`, padding: '10px 22px 12px', borderRadius: 18, background: '#fff', border: '5px solid #111', boxShadow: '0 7px 0 #111', whiteSpace: 'nowrap'}}>
      {row(D.heroC, v.who, v.wa, RED, 0)}{row(v.c, v.n.toUpperCase(), v.a, '#1e63d6', 1)}
      <div style={{position: 'absolute', left: '50%', bottom: -62, transform: `translateX(-50%) rotate(-2deg) scale(${back(vr)})`, opacity: vr > 0 ? 1 : 0, padding: '6px 26px', borderRadius: 14, background: v.win ? '#2fae3a' : '#e53935', border: '4px solid #111', boxShadow: '0 5px 0 #111', ...F, fontSize: 38, color: '#fff'}}>{EN ? `${winName} WINS${tight ? TX.tight : ''}!` : `¡GANA ${winName}${tight ? TX.tight : ''}!`} · {ratioTxt(mx, Math.min(v.wa, v.a))}</div></div>); }
  for (const s of SPANS) { if (!s.lab || t < s.t0 + 0.5 || t >= s.t1) continue; const u = back(clamp((t - s.t0 - 0.5) / 0.35)); const o = 1 - clamp((t - s.t1 + 0.3) / 0.3);
    out.push(<div key={'s' + s.t0} style={{position: 'absolute', bottom: 40, left: 960, opacity: o, transform: `translateX(-50%) scale(${u})`, padding: '10px 30px', borderRadius: 16, background: '#ffd23f', border: '5px solid #111', boxShadow: '0 7px 0 #111', whiteSpace: 'nowrap', ...F, fontSize: 46, color: '#111'}}>{s.lab}</div>); }
  return <AbsoluteFill>{out}</AbsoluteFill>;
};
export const MasGrande: React.FC = () => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  return (<AbsoluteFill style={{background: '#4fa3df'}}><MapCanvas t={t} /><MercHud t={t} />{mercA(t) < 0.5 && polA(t) < 0.5 && <Hud t={t} />}<TopCanvas t={t} /><Cards t={t} /></AbsoluteFill>); };
export const mgFrames = (fps: number) => Math.round(D.dur * fps);
