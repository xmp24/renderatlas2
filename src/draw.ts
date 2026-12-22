import {T, CTRY, PATHS, MAIN, ISOS, PAIRS, GRAT, SOUTH, PEV} from './geo';
import {View} from './cam';

export const SAND = [233, 223, 199];
const ICE = [238, 244, 248];
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const BC: Record<string, number[]> = {};
for (const k of Object.keys(T.blocks)) BC[k] = hex(T.blocks[k].col);
const LC: Record<string, number[]> = {};
for (const k of Object.keys(T.lcol)) LC[k] = hex(T.lcol[k]);
export const keyCol = (key: string | null, iso: string): number[] => {
  if (!key) return iso === 'ATA' || CTRY[MAIN[iso]]?.name === 'Antarctica' ? ICE : SAND;
  if (key === 'L') return LC[iso] || SAND;
  if (key.startsWith('L:')) return LC[key.slice(2)] || SAND;
  return BC[key] || SAND;
};
const mix = (a: number[], b: number[], u: number) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const rgb = (c: number[], a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eo = (u: number) => 1 - Math.pow(1 - u, 3);
export const hash = (s: string, n = 0) => { let h = 2166136261 ^ n; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; };

export type CState = {iso: string; col: number[]; key: string | null; p: number; pop: number; painted: boolean};
export const stateOf = (iso: string, t: number): CState => {
  const ev = PEV[iso];
  let key: string | null = null, prev: string | null = null, p = 1;
  if (ev) {
    for (let i = 0; i < ev.length; i++) {
      if (ev[i][0] <= t) { prev = i > 0 ? ev[i - 1][2] : null; key = ev[i][2]; p = clamp((t - ev[i][0]) / ev[i][3]); }
    }
  }
  const col = mix(keyCol(prev, iso), keyCol(key, iso), eo(p));
  const pop = key && key !== prev && p < 1 ? Math.sin(Math.PI * p) : 0;
  const owner = p >= 0.5 ? key : prev;
  return {iso, col, key: owner, p, pop, painted: !!owner};
};
const chaosAmt = (t: number) => {
  for (const c of T.cards) if (c.kind === 'chaos' && t >= c.t0 - 0.3 && t <= c.t1 + 0.3) return clamp(Math.min((t - c.t0 + 0.3) / 0.3, (c.t1 + 0.3 - t) / 0.3));
  return 0;
};
export const hsl = (h: number, s: number, l: number) => {
  const a = s * Math.min(l, 1 - l); const f = (n: number) => { const k = (n + h * 12) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0) * 255, f(8) * 255, f(4) * 255];
};
// ---------------------------------------------------------------- personalities
export const motion = (style: string, t: number, amp: number, seed: number) => {
  const s = (f: number, ph = 0) => Math.sin(2 * Math.PI * f * t + seed * 6.28 + ph);
  let dx = 0, dy = 0, rot = 0, sx = 1, sy = 1;
  switch (style) {
    case 'tick': rot = 0.05 * Math.tanh(4 * s(1.4)); dy = -1.5 * Math.abs(s(1.4)); break;
    case 'float': dy = 4 * s(0.45); rot = 0.035 * s(0.3, 1); break;
    case 'wobble': rot = 0.13 * s(2.1); dx = 2.5 * s(2.1, 0.5); break;
    case 'jump': dy = -10 * Math.abs(s(1.7)); sy = 1 + 0.07 * s(3.4); sx = 2 - sy; break;
    case 'heavy': rot = 0.045 * s(0.5); dy = 2.5 * s(0.5, 1.4); sx = 1 + 0.02 * s(0.5); break;
    case 'sway': rot = 0.07 * s(0.8); dx = 3 * s(0.8); break;
    case 'bounce': dy = -6 * Math.abs(s(2.3)); rot = 0.03 * s(1.15); break;
    case 'shrug': sy = 1 + 0.06 * Math.max(0, s(1.1)); dy = -3 * Math.max(0, s(1.1)); rot = 0.04 * s(0.55); break;
    case 'groove': dx = 4.5 * s(1.05); rot = 0.06 * s(2.1); dy = -2 * Math.abs(s(2.1)); break;
    case 'samba': dy = -5 * Math.abs(s(2.6)); dx = 3.5 * s(1.3); rot = 0.06 * s(1.3, 0.7); break;
    case 'droop': rot = -0.07 + 0.025 * s(0.6); dy = 3 + 1.5 * s(0.6); break;
    case 'proud': rot = -0.05 + 0.03 * s(0.9); sy = 1.04 + 0.02 * s(0.9); dy = -2; break;
    case 'swagger': dx = 6 * s(0.85); rot = 0.08 * s(0.85, 0.3); dy = -2 * Math.abs(s(1.7)); break;
    default: { const f = 0.35 + seed * 0.5; dy = 2.5 * s(f); rot = 0.03 * s(f * 0.7, 2); }
  }
  return {dx: dx * amp, dy: dy * amp, rot: rot * amp, sx: 1 + (sx - 1) * amp, sy: 1 + (sy - 1) * amp};
};
// ---------------------------------------------------------------- faces
export const drawFace = (ctx: CanvasRenderingContext2D, x: number, y: number, R: number, o: {look: number[]; blink: number; mouth: number; talk: boolean; brow: number; big: boolean}) => {
  const er = R * 0.33, ex = R * 0.4, ey = -R * 0.1;
  ctx.lineWidth = Math.max(1, R * 0.075); ctx.strokeStyle = '#1b1f2a';
  for (const sgn of [-1, 1]) {
    const cx = x + sgn * ex, cy = y + ey;
    const h = er * 1.12 * (1 - 0.92 * o.blink);
    ctx.beginPath(); ctx.ellipse(cx, cy, er, Math.max(h, er * 0.08), 0, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.stroke();
    if (o.blink < 0.6) {
      const px = cx + o.look[0] * er * 0.38, py = cy + o.look[1] * er * 0.38;
      ctx.beginPath(); ctx.arc(px, py, er * 0.52, 0, Math.PI * 2); ctx.fillStyle = '#1b1f2a'; ctx.fill();
      ctx.beginPath(); ctx.arc(px - er * 0.18, py - er * 0.2, er * 0.17, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    }
    if (o.big) { // eyebrows
      ctx.beginPath(); const by = cy - er * 1.45 - o.brow * er * 0.15; const tilt = o.brow * er * 0.35 * sgn;
      ctx.moveTo(cx - er * 0.75, by + tilt); ctx.lineTo(cx + er * 0.75, by - tilt); ctx.lineWidth = Math.max(1.5, R * 0.09); ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = Math.max(1, R * 0.075);
    }
  }
  if (o.big) {
    const my = y + R * 0.42;
    if (o.talk && o.mouth > 0.08) {
      const w = R * (0.24 + 0.06 * o.mouth), h = R * (0.06 + 0.26 * o.mouth);
      ctx.beginPath(); ctx.ellipse(x, my, w, h, 0, 0, Math.PI * 2); ctx.fillStyle = '#5a1420'; ctx.fill(); ctx.stroke();
      ctx.save(); ctx.clip(); ctx.beginPath(); ctx.ellipse(x, my + h * 0.75, w * 0.7, h * 0.55, 0, 0, Math.PI * 2); ctx.fillStyle = '#ff6f7d'; ctx.fill(); ctx.restore();
    } else {
      ctx.beginPath(); ctx.arc(x, my - R * 0.12, R * 0.22, 0.2 * Math.PI, 0.8 * Math.PI); ctx.lineWidth = Math.max(1.5, R * 0.08); ctx.lineCap = 'round'; ctx.stroke();
    }
  }
};
// ---------------------------------------------------------------- map
let SHADE: HTMLImageElement | null = null;
export const setShade = (im: HTMLImageElement) => { SHADE = im; };
const liftAmt = (iso: string, t: number) => {
  let a = 0;
  for (const l of T.lift) if (l[2] === iso && t > l[0] - 0.01 && t < l[1] + 0.3) a = Math.max(a, clamp(Math.min((t - l[0]) / 0.3, (l[1] + 0.3 - t) / 0.3)));
  return eo(a);
};
const speakerAt = (t: number) => { for (const s of T.spk) if (t >= s.t0 - 0.05 && t <= s.t1 + 0.1) return s; return null; };
// 0..1 talking weight with soft in/out so the country never jerks when it starts or stops speaking
const talkAmt = (iso: string, t: number) => { let a = 0; for (const s of T.spk) if (s.iso === iso) { const u = clamp(Math.min((t - s.t0 + 0.25) / 0.3, (s.t1 + 0.4 - t) / 0.35)); a = Math.max(a, u * u * (3 - 2 * u)); } return a; };
const mouthAt = (t: number) => {
  const s = speakerAt(t); if (!s) return 0; const m = T.mouth[s.i]; if (!m) return 0;
  const j = Math.floor((t - s.t0) * 60); if (j < 0 || j >= m.length) return 0; return parseInt(m[j], 10) / 9;
};
const BROW: Record<string, number> = {PAK: 1, CHN: -0.6, PRT: -0.8, ARG: 0.5, MEX: -0.3, GBR: -0.3, CHE: -0.6, FRA: -0.6, KOR: -0.4};
export const drawMap = (ctx: CanvasRenderingContext2D, t: number, v: View) => {
  const z = v[2];
  // ocean
  const g = ctx.createRadialGradient(960, 480, 120, 960, 540, 1250);
  g.addColorStop(0, '#16708f'); g.addColorStop(0.55, '#0f4f6e'); g.addColorStop(1, '#082f47');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
  ctx.setTransform(z, 0, 0, z, 960 - v[0] * z, 540 - v[1] * z);
  if (GRAT) { ctx.strokeStyle = 'rgba(190,235,255,0.07)'; ctx.lineWidth = 1.2 / z; ctx.stroke(GRAT); }
  const n = CTRY.length;
  const st: CState[] = new Array(n);
  const cache: Record<string, CState> = {};
  const ch = chaosAmt(t);
  for (let i = 0; i < n; i++) {
    const iso = CTRY[i].iso; let s = cache[iso];
    if (!s) {
      s = stateOf(iso, t);
      if (ch > 0 && iso !== 'ATA') { const h = hash(iso, Math.floor(t * 7)); s = {...s, col: mix(s.col, hsl(h, 0.75, 0.6), ch)}; }
      cache[iso] = s;
    }
    st[i] = s;
  }
  // coastal shallow-water halo + soft land shadow
  ctx.strokeStyle = 'rgba(120,215,240,0.13)'; ctx.lineWidth = 16 / z; ctx.lineJoin = 'round';
  for (let i = 0; i < n; i++) if (CTRY[i].a > 2) ctx.stroke(PATHS[i]!);
  ctx.strokeStyle = 'rgba(150,230,250,0.2)'; ctx.lineWidth = 6 / z;
  for (let i = 0; i < n; i++) ctx.stroke(PATHS[i]!);
  ctx.save(); ctx.translate(0, 3.5 / z); ctx.fillStyle = 'rgba(3,22,38,0.45)';
  for (let i = 0; i < n; i++) ctx.fill(PATHS[i]!);
  ctx.restore();
  // unpainted land
  for (let i = 0; i < n; i++) if (!st[i].painted) { ctx.fillStyle = rgb(st[i].col); ctx.fill(PATHS[i]!); }
  // painted: outline strokes first (outer half stays visible), then fills
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(20,30,45,0.85)'; ctx.lineWidth = 7 / z;
  for (let i = 0; i < n; i++) if (st[i].painted && CTRY[i].iso !== 'ATA') ctx.stroke(PATHS[i]!);
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4.4 / z;
  for (let i = 0; i < n; i++) if (st[i].painted && CTRY[i].iso !== 'ATA') ctx.stroke(PATHS[i]!);
  for (let i = 0; i < n; i++) if (st[i].painted) { ctx.fillStyle = rgb(st[i].col); ctx.fill(PATHS[i]!); }
  // hillshade relief
  if (SHADE) { ctx.globalCompositeOperation = 'soft-light'; ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = Math.max(0.3, Math.min(0.62, 0.62 - (z - 0.9) * 0.2)); ctx.drawImage(SHADE, 0, 0, 3840, 2160); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  // popping countries (scale pulse while they join)
  for (let i = 0; i < n; i++) {
    const s = st[i]; if (s.pop <= 0.01 || CTRY[i].a < 0.5) continue;
    const c = CTRY[MAIN[s.iso]].lp; const k = 1 + 0.16 * s.pop;
    ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(k, k); ctx.translate(-c[0], -c[1]);
    ctx.strokeStyle = `rgba(255,255,255,${0.9 * s.pop})`; ctx.lineWidth = 5 / z / k; ctx.stroke(PATHS[i]!);
    ctx.fillStyle = rgb(mix(s.col, [255, 255, 255], 0.35 * s.pop)); ctx.fill(PATHS[i]!);
    ctx.restore();
  }
  // borders between countries
  ctx.lineCap = 'round';
  for (const pr of PAIRS) {
    const a = cache[pr.a], b = cache[pr.b]; if (!a || !b) continue;
    let al = 0.55;
    if (a.key && a.key === b.key && a.key !== 'L') al = 0.55 - 0.42 * Math.min(a.p, b.p);
    ctx.strokeStyle = `rgba(45,38,30,${al})`; ctx.lineWidth = (a.key && a.key === b.key ? 1.0 : 1.3) / z; ctx.stroke(pr.p!);
  }
  // highlighted regions
  for (const r of T.regions) {
    if (t < r.t0 - 0.3 || t > r.t1 + 0.4) continue;
    const a = clamp(Math.min((t - r.t0 + 0.3) / 0.4, (r.t1 + 0.4 - t) / 0.4)); const pulse = 0.5 + 0.5 * Math.sin(t * 6);
    if (r.d) { for (const p of SOUTH) { ctx.fillStyle = `rgba(255,255,255,${0.28 * a + 0.12 * a * pulse})`; ctx.fill(p); ctx.strokeStyle = `rgba(255,255,255,${0.9 * a})`; ctx.lineWidth = 2.2 / z; ctx.stroke(p); } }
    if (r.circle) {
      const [c, rad] = r.circle; ctx.beginPath(); ctx.arc(c[0], c[1], rad * (0.9 + 0.1 * eo(a)), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,210,63,${0.22 * a + 0.08 * pulse * a})`; ctx.fill(); ctx.setLineDash([10 / z, 7 / z]); ctx.strokeStyle = `rgba(255,210,63,${a})`; ctx.lineWidth = 3 / z; ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // lifted speakers / characters: country rises and moves in its own way
  const spk = speakerAt(t);
  const lifted = ISOS.filter((iso) => liftAmt(iso, t) > 0.001);
  const faceT: Record<string, any> = {};
  for (const iso of lifted) {
    const L = liftAmt(iso, t); const i0 = MAIN[iso]; const c = CTRY[i0].lp; const s = cache[iso] || stateOf(iso, t);
    const talking = spk && spk.iso === iso;
    const mv = motion(T.style[iso] || '', t, 0.35 + 0.65 * (0.3 + 0.7 * talkAmt(iso, t)), hash(iso));
    const k = 1 + 0.05 * L;
    const pieces = CTRY.map((cc, j) => (cc.iso === iso ? j : -1)).filter((j) => j >= 0);
    const tf = () => { ctx.translate(c[0] + mv.dx / z * L, c[1] + (mv.dy - 10 * L) / z); ctx.rotate(mv.rot * L * 0.5); ctx.scale(k * mv.sx, k * mv.sy); ctx.translate(-c[0], -c[1]); };
    ctx.save(); ctx.translate(0, 9 / z * L); ctx.translate(c[0], c[1]); ctx.scale(k, k); ctx.translate(-c[0], -c[1]);
    ctx.fillStyle = `rgba(0,15,30,${0.4 * L})`; for (const j of pieces) ctx.fill(PATHS[j]!); ctx.restore();
    ctx.save(); tf();
    ctx.strokeStyle = 'rgba(20,30,45,0.9)'; ctx.lineWidth = 7 / z; for (const j of pieces) ctx.stroke(PATHS[j]!);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4.6 / z; for (const j of pieces) ctx.stroke(PATHS[j]!);
    ctx.fillStyle = rgb(s.painted ? s.col : SAND); for (const j of pieces) ctx.fill(PATHS[j]!);
    if (SHADE) { ctx.save(); const p = new Path2D(); for (const j of pieces) p.addPath(PATHS[j]!); ctx.clip(p); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = Math.max(0.3, Math.min(0.62, 0.62 - (z - 0.9) * 0.2)); ctx.drawImage(SHADE, 0, 0, 3840, 2160); ctx.restore(); }
    ctx.restore();
    faceT[iso] = {L, mv, k};
  }
  // faces
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const spPos = spk ? CTRY[MAIN[spk.iso]].lp : null;
  const spS = spPos ? [(spPos[0] - v[0]) * z + 960, (spPos[1] - v[1]) * z + 540] : null;
  const mth = mouthAt(t);
  const faceList: [number, string][] = [];
  for (const iso of ISOS) { const s = cache[iso]; if ((s && s.painted && s.p > 0.3) || faceT[iso]) faceList.push([CTRY[MAIN[iso]].a, iso]); }
  faceList.sort((a, b) => b[0] - a[0]);
  const out: any[] = [];
  for (const [, iso] of faceList) {
    const c0 = CTRY[MAIN[iso]]; if (iso === 'ATA' || c0.name === 'Antarctica') continue;
    const ft = faceT[iso]; const talking = !!(spk && spk.iso === iso);
    let R = Math.min(Math.max(c0.lr * 0.6, 2), 46) * z;
    if (ft) R = Math.max(R, 30 * ft.L + R * (1 - ft.L));
    R = Math.max(R, R + (36 - R) * talkAmt(iso, t));
    R = Math.min(R, 70);
    if (R < 5) continue;
    let x = (c0.lp[0] - v[0]) * z + 960, y = (c0.lp[1] - v[1]) * z + 540;
    if (x < -80 || x > 2000 || y < -80 || y > 1160) continue;
    const seed = hash(iso);
    const mv = ft ? ft.mv : {dx: 0, dy: 0, rot: 0.03 * Math.sin(t * 0.8 + seed * 6), sx: 1, sy: 1};
    x += mv.dx * (ft ? ft.L : 1); y += mv.dy * (ft ? 1 : 0.6) - (ft ? 10 * ft.L : 0);
    // blink every few seconds
    const per = 2.6 + 2.4 * seed; const ph = (t + seed * 7) % per; const blink = ph < 0.13 ? Math.sin((ph / 0.13) * Math.PI) : 0;
    let look = [Math.sin(t * 0.7 + seed * 9) * 0.5, Math.sin(t * 0.5 + seed * 5) * 0.3];
    if (spS && !talking) { const dx = spS[0] - x, dy = spS[1] - y; const d = Math.hypot(dx, dy) || 1; look = [dx / d, dy / d]; }
    const big = R >= 15 || !!ft;
    ctx.save(); ctx.translate(x, y); ctx.rotate(mv.rot * 0.6); ctx.scale(mv.sx, mv.sy);
    drawFace(ctx, 0, 0, R, {look, blink, mouth: talking ? mth : 0, talk: talking, brow: BROW[iso] ?? 0, big});
    ctx.restore();
    out.push(iso);
  }
  return {cache, faceT};
};
