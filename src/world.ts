import {T, G, ST, BY, NBR, St, View, clamp, ss, hash, outAt, lineAt} from './data';
export type Simp = boolean | number;
export type Dem = {h: Float32Array; gw: number; gh: number; g: number; shade: HTMLImageElement};
export const DEM: Record<string, Dem> = {};
// 8 warm land colours, assigned greedily so that neighbours differ (no blues: blue is always water)
const PAL = ['#F2A93B', '#E8674F', '#8CBF4B', '#B784D9', '#F4D35E', '#5FB57A', '#F08FB0', '#D98B5F'];
const COL: Record<string, string> = {};
{ const near = (a: St, b: St) => a.w === b.w && a.bb[0] < b.bb[2] + 3 && b.bb[0] < a.bb[2] + 3 && a.bb[1] < b.bb[3] + 3 && b.bb[1] < a.bb[3] + 3;
  const use: Record<string, number> = {};
  for (const s of [...ST].sort((a, b) => a.lp[0] - b.lp[0])) { const bad = new Set(ST.filter((o) => o !== s && COL[o.k] && near(s, o)).map((o) => COL[o.k])); const c = [...PAL].sort((a, b) => (use[a] || 0) - (use[b] || 0)).find((x) => !bad.has(x)) || PAL[Math.floor(hash(s.k) * 8)]; COL[s.k] = c; use[c] = (use[c] || 0) + 1; } }
export const colOf = (k: string) => COL[k];
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const BUF: Record<string, any> = {};
const buf = (id: string, w: number, h: number) => { let b = BUF[id]; if (!b || b.w !== w || b.h !== h) { b = BUF[id] = {w, h, land: cv(w, h), wat: cv(w, h), H: new Float32Array(w * h), img: null}; b.img = b.wat.getContext('2d')!.createImageData(w, h); } return b; };
const ocean = (ctx: CanvasRenderingContext2D, w: number, h: number, v: View, t: number) => {
  const g = ctx.createRadialGradient(w * 0.5, h * 0.45, h * 0.1, w * 0.5, h * 0.5, w * 0.68); g.addColorStop(0, '#1b7fa3'); g.addColorStop(0.55, '#125d80'); g.addColorStop(1, '#0a3a57');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(190,238,255,0.13)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; const s = 118;
  const ox = -(v[0] * v[2]) % (s * 2), oy = -(v[1] * v[2]) % (s * 2);
  for (let j = -2; j < h / s + 3; j++) for (let i = -2; i < w / s + 3; i++) {
    const x = i * s + ox + (((j % 2) + 2) % 2) * s * 0.5 + 9 * Math.sin(t * 0.9 + i * 1.7 + j), y = j * s + oy + 5 * Math.sin(t * 1.3 + i + j * 2.1);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 9, y - 8, x + 18, y); ctx.quadraticCurveTo(x + 27, y + 8, x + 36, y); ctx.stroke(); }
};
// draws one projected world (us / ak / hi) in ctx (size w x h) with the sea at `ft` feet
export const drawWorld = (ctx: CanvasRenderingContext2D, wid: string, w: number, h: number, v: View, t: number, ft: number, simple: Simp = false) => {
  const d = DEM[wid], W = G.worlds[wid], z = v[2], b = buf(wid, w, h); const ox = w / 2 - v[0] * z, oy = h / 2 - v[1] * z;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ocean(ctx, w, h, v, t);
  const L = b.land.getContext('2d')!; L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1; L.clearRect(0, 0, w, h); L.setTransform(z, 0, 0, z, ox, oy);
  const vis = ST.filter((s) => s.w === wid);
  L.fillStyle = '#B9B4A6'; for (const p of NBR[wid]) L.fill(p); L.strokeStyle = 'rgba(60,55,45,0.45)'; L.lineWidth = 1.2 / z; for (const p of NBR[wid]) L.stroke(p);
  L.lineJoin = 'round';
  for (const s of vis) { L.fillStyle = COL[s.k]; L.fill(s.p); }
  if (d.shade) { L.globalCompositeOperation = 'source-atop'; const tmp = 0.9; L.save(); L.globalCompositeOperation = 'hard-light'; L.globalAlpha = tmp; L.imageSmoothingQuality = 'high';
    const T2 = buf(wid + '_s', w, h).land; const q = T2.getContext('2d')!; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.setTransform(z, 0, 0, z, ox, oy); q.imageSmoothingQuality = 'high'; q.drawImage(d.shade, 0, 0, W.w, W.h);
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(b.land, 0, 0); L.setTransform(1, 0, 0, 1, 0, 0); L.drawImage(T2, 0, 0); L.restore(); L.setTransform(z, 0, 0, z, ox, oy); }
  L.globalCompositeOperation = 'source-over'; L.strokeStyle = 'rgba(255,255,255,0.92)'; L.lineWidth = Math.min(2.6, 1.5 + z * 0.35) / z; for (const s of vis) L.stroke(s.p);
  // ---- water over the land, per pixel, from the real elevation grid
  if (ft > 0.5) {
    const lv = ft * 0.3048, H = b.H as Float32Array, A = d.h, gw = d.gw, gh = d.gh, k = 1 / (z * d.g), px = (0.5 - ox) * k - 0.5, py = (0.5 - oy) * k - 0.5;
    for (let y = 0, i = 0; y < h; y++) { let gy = py + y * k; gy = gy < 0 ? 0 : gy > gh - 1.001 ? gh - 1.001 : gy; const j = gy | 0, fy = gy - j, r0 = j * gw, r1 = r0 + gw;
      for (let x = 0; x < w; x++, i++) { let gx = px + x * k; gx = gx < 0 ? 0 : gx > gw - 1.001 ? gw - 1.001 : gx; const c = gx | 0, fx = gx - c;
        const a = A[r0 + c] + (A[r0 + c + 1] - A[r0 + c]) * fx, e = A[r1 + c] + (A[r1 + c + 1] - A[r1 + c]) * fx; H[i] = a + (e - a) * fy; } }
    const D = b.img.data as Uint8ClampedArray; const ph = t * 2.2;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const dep = lv - H[i]; const o = i * 4; if (dep < -40) { D[o + 3] = 0; continue; }
      const hx = x < w - 1 ? H[i + 1] - H[i] : 0, hy = y < h - 1 ? H[i + w] - H[i] : 0; const gr = Math.sqrt(hx * hx + hy * hy) + 0.02; const dist = dep / gr; // approx px from the waterline
      const al = dist < -0.7 ? 0 : dist > 0.7 ? 1 : (dist + 0.7) / 1.4; if (al <= 0) { D[o + 3] = 0; continue; }
      const u = 1 - Math.exp(-dep / 55); const foam = dist < 5 ? Math.max(0, 1 - Math.abs(dist - 1.6 - 0.8 * Math.sin(ph + (x + y) * 0.05)) / 1.9) : 0;
      let R = 92 - 74 * u, Gg = 205 - 106 * u, B = 224 - 92 * u; R += (240 - R) * foam * 0.85; Gg += (252 - Gg) * foam * 0.85; B += (255 - B) * foam * 0.85;
      D[o] = R; D[o + 1] = Gg; D[o + 2] = B; D[o + 3] = al * (205 + 40 * u);
    }
    b.wat.getContext('2d')!.putImageData(b.img, 0, 0);
    L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-atop'; L.drawImage(b.wat, 0, 0); L.globalCompositeOperation = 'source-over';
  }
  // land casts a soft coast halo + shadow on the sea
  ctx.save(); ctx.shadowColor = 'rgba(130,225,245,0.5)'; ctx.shadowBlur = 16; ctx.drawImage(b.land, 0, 0); ctx.restore();
  // state borders stay visible as ghosts under water
  ctx.setTransform(z, 0, 0, z, ox, oy); ctx.strokeStyle = 'rgba(215,245,255,0.38)'; ctx.lineWidth = 1.3 / z; ctx.lineJoin = 'round'; for (const s of vis) ctx.stroke(s.p);
  // eliminated states: flash, then a dark ghost
  for (const s of vis) { const o = outAt[s.k]; if (o === undefined || t < o) continue; const u = t - o; ctx.fillStyle = `rgba(8,34,54,${0.42 * clamp(u / 0.8)})`; ctx.fill(s.p); if (u < 0.6) { ctx.fillStyle = `rgba(255,70,60,${0.6 * (1 - u / 0.6)})`; ctx.fill(s.p); } }
  // speaking state gets a bright outline
  const sp = lineAt(t); if (sp && BY[sp.st].w === wid) { const a = clamp(Math.min((t - sp.t0 + 0.05) / 0.2, (sp.t1 + 0.1 - t) / 0.2)); ctx.strokeStyle = `rgba(20,28,44,${0.85 * a})`; ctx.lineWidth = 9 / z; ctx.stroke(BY[sp.st].p); ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 5 / z; ctx.stroke(BY[sp.st].p); }
  drawFaces(ctx, wid, w, h, v, t, ft, simple);
};
const ST_MOVE: Record<string, string> = {FL: 'jump', LA: 'sway', CO: 'heavy', TX: 'swagger', CA: 'groove', NY: 'bounce', AK: 'float', HI: 'samba'};
const KINDS = ['tick', 'float', 'wobble', 'sway', 'bounce', 'heavy', 'groove'];
const motion = (st: string, t: number, sd: number) => { const s = (f: number, p = 0) => Math.sin(6.2832 * f * t + sd * 6.28 + p);
  switch (st) { case 'tick': return [0, -1.5 * Math.abs(s(1.1)), 0.05 * Math.tanh(4 * s(1.1))]; case 'wobble': return [2 * s(1.3, 0.5), 0, 0.1 * s(1.3)]; case 'jump': return [0, -8 * Math.abs(s(1.5)), 0.04 * s(0.75)]; case 'heavy': return [0, 2 * s(0.4), 0.04 * s(0.4)];
    case 'sway': return [3 * s(0.6), 0, 0.07 * s(0.6)]; case 'bounce': return [0, -5 * Math.abs(s(1.9)), 0.03 * s(0.9)]; case 'groove': return [4 * s(0.9), -2 * Math.abs(s(1.8)), 0.06 * s(1.8)]; case 'samba': return [3 * s(1.2), -4 * Math.abs(s(2.4)), 0.06 * s(1.2)]; case 'swagger': return [5 * s(0.7), 0, 0.08 * s(0.7)]; }
  return [0, 3 * s(0.4), 0.03 * s(0.3)]; };
export const faceAt = (s: St, v: View, w: number, h: number, t: number, ft: number, simple: Simp) => {
  const z = v[2]; const sp = lineAt(t); const talk = !!(sp && sp.st === s.k); const r = ft / s.ft; const q0 = ss(r, 0.3, 0.92), qn = Math.max(q0, ss(ft, T.le[s.k] * 0.78, T.le[s.k] * 1.12)); const q = t > T.back && s.k !== 'AK' ? 0 : q0 + (qn - q0) * ss(t, T.smp, T.smp + 1.2); // the face retreats to the last dry land: the summit
  const x = (s.lp[0] + (s.pk[0] - s.lp[0]) * q - v[0]) * z + w / 2, y = (s.lp[1] + (s.pk[1] - s.lp[1]) * q - v[1]) * z + h / 2;
  let R = Math.min(s.lr * 0.52, 46) * z * (typeof simple === 'number' ? simple : simple ? 2.1 : 1); R = Math.min(R, 62); const big = t > T.smp ? clamp(z / 1.45, 1, 1.75) * ss(t, T.smp, T.smp + 1) + 1 - ss(t, T.smp, T.smp + 1) : 1; const tg = Math.max(Math.min(R, 26 * big), t > T.smp ? 13 * big : 0); R = R + (tg - R) * q * 0.8;
  if (talk) { const a = clamp(Math.min((t - sp.t0 + 0.05) / 0.22, (sp.t1 + 0.1 - t) / 0.22)); R += (Math.max(R, 40) - R) * a; }
  return {x, y, R, r, q, talk, sp};
};
// how much of the last mountain is still dry (1 = tall island, 0 = just the summit)
export const dryOf = (s: St, ft: number, t: number) => { const r = ft / s.ft; return Math.pow(clamp((1 - r) / 0.3), 0.45) * ss(r, 0.6, 0.71) * ss(t, T.smp, T.smp + 1) * (['KS', 'OK', 'NE', 'ND'].includes(s.k) ? 0.12 : clamp(s.ft / 6000, 0.22, 1)); };
export const island = (ctx: CanvasRenderingContext2D, x: number, y: number, R: number, k: number, col: string, a: number, t: number, sd: number, snow = true) => { const by = y + R * 1.12, H = R * (1.05 + 3.2 * k), W = R * (1.05 + 1.9 * k); ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(190,240,250,0.35)'; ctx.beginPath(); ctx.ellipse(x, by, W * (1.22 + 0.03 * Math.sin(t * 2 + sd * 9)), R * 0.42, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = 'rgba(240,252,255,0.9)'; ctx.lineWidth = Math.max(1.5, R * 0.08); ctx.stroke();
  const P = [[-1, 0], [-0.76, 0.3], [-0.6, 0.38], [-0.38, 0.74], [-0.27, 0.72], [-0.07, 0.97], [0.03, 1], [0.2, 0.8], [0.33, 0.82], [0.56, 0.45], [0.72, 0.38], [1, 0]]; ctx.beginPath(); P.forEach(([a1, b1], i) => (i ? ctx.lineTo(x + a1 * W, by - b1 * H) : ctx.moveTo(x + a1 * W, by - b1 * H))); ctx.quadraticCurveTo(x, by + R * 0.45, x - W, by); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(20,28,40,0.2)'; ctx.beginPath(); ctx.moveTo(x, by - H); ctx.lineTo(x + W, by - H); ctx.lineTo(x + W, by + R); ctx.lineTo(x + W * 0.12, by + R); ctx.lineTo(x + W * 0.2, by - H * 0.5); ctx.closePath(); ctx.fill(); if (snow) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - W, by - H * 1.1); ctx.lineTo(x - W * 0.4, by - H * 0.66); ctx.lineTo(x - W * 0.16, by - H * 0.74); ctx.lineTo(x, by - H * 0.63); ctx.lineTo(x + W * 0.14, by - H * 0.72); ctx.lineTo(x + W * 0.4, by - H * 0.66); ctx.lineTo(x + W, by - H * 1.1); ctx.closePath(); ctx.fill(); } ctx.restore();
  ctx.strokeStyle = '#161c28'; ctx.lineWidth = Math.max(1.6, R * 0.09); ctx.beginPath(); P.forEach(([a1, b1], i) => (i ? ctx.lineTo(x + a1 * W, by - b1 * H) : ctx.moveTo(x + a1 * W, by - b1 * H))); ctx.stroke(); ctx.restore(); };
const hot = (k: string, t: number) => (outAt[k] !== undefined && t > outAt[k] - 4 && t < outAt[k] + 1.5 ? 1 : 0);
export const FLAG = {noface: false};
const drawFaces = (ctx: CanvasRenderingContext2D, wid: string, w: number, h: number, v: View, t: number, ft: number, simple: Simp) => {
  if (FLAG.noface) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0); const sp = lineAt(t); let sx = 0, sy = 0, has = false; if (sp && BY[sp.st].w === wid) { const f = faceAt(BY[sp.st], v, w, h, t, ft, simple); sx = f.x; sy = f.y; has = true; }
  const list = ST.filter((s) => s.w === wid).sort((a, b) => (sp && sp.st === a.k ? 1 : sp && sp.st === b.k ? -1 : t > T.smp + 1 ? (hot(a.k, t) - hot(b.k, t)) || a.pk[1] - b.pk[1] : b.lr - a.lr));
  for (const s of list) {
    const f = faceAt(s, v, w, h, t, ft, simple); let {x, y, R} = f; const back = t > T.back && s.k !== 'AK'; const o = back ? undefined : outAt[s.k]; if (R < 5.5 || x < -90 || x > w + 90 || y < -90 || y > h + 90) continue;
    const sd = hash(s.k); const m = motion(ST_MOVE[s.k] || KINDS[Math.floor(sd * 7)], t, sd), am = clamp(R / 30) * (f.talk ? 1 : 0.55); const calm = back || s.k === 'AK' || (s.k === 'HI' && f.talk); const panic = calm ? 0 : ss(f.r, 0.8, 1), worry = calm ? 0 : ss(f.r, 0.4, 0.8);
    x += m[0] * am + panic * 1.6 * Math.sin(t * 43 + sd * 9); y += m[1] * am + panic * 1.2 * Math.sin(t * 37 + sd * 5); let al = back ? ss(t, T.back, T.back + 0.35) : 1;
    if (o !== undefined && t >= o) { const u = t - o; if (f.talk) { al = 0.9; } else { if (u > 1.5) continue; y += 16 * u + 26 * u * u; al = clamp((1.5 - u) / 0.9); }  if (u <= 1.5) { ctx.strokeStyle = `rgba(230,250,255,${0.8 * (1 - u / 1.5)})`; ctx.lineWidth = 4; for (const e of [0, 0.35]) if (u > e) { ctx.beginPath(); ctx.ellipse(f.x, f.y + 12, (u - e) * 90 + R * 0.6, (u - e) * 34 + R * 0.25, 0, 0, 6.2832); ctx.stroke(); }
      for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(f.x + Math.sin(i * 2.4 + u * 5) * R * 0.8, f.y + 20 - u * (26 + 9 * i), 3 + (i % 3) * 2, 0, 6.2832); ctx.stroke(); } } }
    const per = 2.4 + 2.6 * sd, ph = (t + sd * 7) % per, bl = ph < 0.14 ? Math.sin((ph / 0.14) * Math.PI) : 0;
    let lk = [Math.sin(t * 0.7 + sd * 9) * 0.5, 0.25 + Math.sin(t * 0.5 + sd * 5) * 0.4]; if (has && !f.talk) { const dx = sx - x, dy = sy - y, e = Math.hypot(dx, dy) || 1; lk = [dx / e, dy / e]; }
    const dk = back || (o !== undefined && t >= o) ? 0 : dryOf(s, ft, t); if (dk > 0.02 && f.q > 0.8) island(ctx, f.x, f.y, R, dk, COL[s.k], ss(f.q, 0.8, 0.97), t, sd, s.ft > 5000);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(m[2] * am);
    if (f.q > 0.55) { ctx.beginPath(); ctx.arc(0, 0, R * 1.12, 0, 6.2832); ctx.globalAlpha = al * ss(f.q, 0.55, 0.9); ctx.fillStyle = COL[s.k]; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, R * 0.12); ctx.stroke(); ctx.globalAlpha = al; } // tiny island ball
    face(ctx, R, lk, bl, f.talk ? (parseInt(f.sp.mouth[Math.floor((t - f.sp.t0) * 60)] || '0', 10) / 9) : 0, f.talk, worry, panic, o !== undefined && t >= o && !f.talk); ctx.restore();
    if (panic > 0.3 && !(o !== undefined && t >= o)) { for (const g of [-1, 1]) { const u = (t * 1.6 + (g > 0 ? 0.5 : 0)) % 1; ctx.fillStyle = `rgba(150,225,255,${1 - u})`; ctx.beginPath(); ctx.arc(x + g * R * (0.9 + u * 0.7), y - R * (0.7 + u * 0.5) + u * u * R, Math.max(2, R * 0.13), 0, 6.2832); ctx.fill(); } }
  }
};
export const face = (ctx: CanvasRenderingContext2D, R: number, lk: number[], bl: number, mo: number, talk: boolean, worry: number, panic: number, dead: boolean) => {
  const er = R * (0.33 + 0.06 * panic), ex = R * 0.4, ey = -R * 0.12; ctx.strokeStyle = '#161c28'; ctx.lineCap = 'round';
  for (const g of [-1, 1]) { const cx = g * ex; ctx.lineWidth = Math.max(1.2, R * 0.08);
    if (dead) { ctx.lineWidth = Math.max(2, R * 0.13); ctx.beginPath(); ctx.moveTo(cx - er * 0.6, ey - er * 0.6); ctx.lineTo(cx + er * 0.6, ey + er * 0.6); ctx.moveTo(cx + er * 0.6, ey - er * 0.6); ctx.lineTo(cx - er * 0.6, ey + er * 0.6); ctx.stroke(); continue; }
    ctx.beginPath(); ctx.ellipse(cx, ey, er, Math.max(er * 0.1, er * 1.12 * (1 - 0.92 * bl)), 0, 0, 6.2832); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
    if (bl < 0.6) { const px = cx + lk[0] * er * 0.38, py = ey + lk[1] * er * 0.38, pr = er * (0.54 - 0.16 * panic); ctx.beginPath(); ctx.arc(px, py, pr, 0, 6.2832); ctx.fillStyle = '#161c28'; ctx.fill(); ctx.beginPath(); ctx.arc(px - pr * 0.35, py - pr * 0.4, pr * 0.33, 0, 6.2832); ctx.fillStyle = '#fff'; ctx.fill(); }
    if (R > 13) { const by = ey - er * (1.4 + 0.25 * worry), tl = worry * er * 0.38 * g; ctx.lineWidth = Math.max(1.6, R * 0.09); ctx.beginPath(); ctx.moveTo(cx - er * 0.7, by - tl * 0 + (g < 0 ? worry * er * 0.4 : -worry * er * 0.2)); ctx.lineTo(cx + er * 0.7, by + (g < 0 ? -worry * er * 0.2 : worry * er * 0.4)); ctx.stroke(); } }
  if (R < 9) return; const my = R * 0.44; ctx.lineWidth = Math.max(1.4, R * 0.08);
  if (talk && mo > 0.08) { const w = R * (0.24 + 0.05 * mo), h = R * (0.05 + 0.27 * mo); ctx.beginPath(); ctx.ellipse(0, my, w, h, 0, 0, 6.2832); ctx.fillStyle = '#5a1420'; ctx.fill(); ctx.stroke(); ctx.save(); ctx.clip(); ctx.beginPath(); ctx.ellipse(0, my + h * 0.75, w * 0.7, h * 0.55, 0, 0, 6.2832); ctx.fillStyle = '#ff6f7d'; ctx.fill(); ctx.restore(); }
  else if (panic > 0.5 || dead) { ctx.beginPath(); ctx.ellipse(0, my, R * 0.17, R * 0.2, 0, 0, 6.2832); ctx.fillStyle = '#5a1420'; ctx.fill(); ctx.stroke(); }
  else { const k = 1 - 2 * worry; ctx.beginPath(); ctx.moveTo(-R * 0.2, my - R * 0.05 * k); ctx.quadraticCurveTo(0, my + R * 0.17 * k, R * 0.2, my - R * 0.05 * k); ctx.stroke(); }
};
