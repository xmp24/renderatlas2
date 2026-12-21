// "Every Country Entered the Same Cooking Show" v2 engine. Derived from Multi.tsx (106 batch).
// New: 3 seated judges behind a real table (bg overlay), cooking stations with counters in the foreground (balls never float),
// pans/flames/smoke/ingredients/sweat, market race, audience of countryballs, judge paddles + /30 scoreboard, show logo, judge cards,
// contestant lineup, shot-based camera (med / cu / duo / pan / wide) with eased moves and depth-of-field blur.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Ball, Expr, FlagDot, INK} from './HospChars';
import {EMO} from './emoji';

const FPS = 60;
type Line = {i: number; spk: string; text: string; start: number; end: number; o: any; sc: number};
type Scene = {type: string; start: number; end: number; p: any; i: number};
let TL: any = null, LINES: Line[] = [], SCENES: Scene[] = [], CAST: string[] = [], NAMES: Record<string, string> = {}, ACC: Record<string, string[]> = {};
let SL: Record<number, Line[]> = {}, OUTS: {c: string; fr: number}[] = [], TOT: {fr: number; c: string; v: number}[] = [];
function setTL(t: any) {
  if (TL === t) return; TL = t; LINES = t.lines; SCENES = t.scenes; CAST = t.cast; NAMES = t.names; ACC = t.acc || {};
  SL = {}; for (const l of LINES) (SL[l.sc] = SL[l.sc] || []).push(l);
  OUTS = LINES.filter((l) => l.o.out).flatMap((l) => [].concat(l.o.out).map((c: string) => ({c, fr: l.start + 40})));
  TOT = []; for (const l of LINES) if (l.o.tot) for (const [c, v] of Object.entries(l.o.tot)) TOT.push({fr: l.start + 30, c, v: v as number});
  for (const l of LINES) if (l.o.score) for (const [c, v] of Object.entries(l.o.score)) TOT.push({fr: l.start + 90, c, v: (v as number[]).reduce((a, b) => a + b, 0)});
}
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const eout = (v: number) => 1 - Math.pow(1 - cl(v), 3);
const eio = (v: number) => { v = cl(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const back = (v: number) => { v = cl(v); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2); };
const hash = (s: string) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h / 9973; };
const LIL = 'Lilita'; const FRE = 'Fredoka'; const YEL = '#ffd23f', ORA = '#ff8a1f', RED = '#e03131';
type PP = {bf: number; ba: number; sway: number; spd: number; r: number; ph: number; hop: number; wob: number};
const P: Record<string, PP> = {
  US: {bf: 2.5, ba: 13, sway: 7, spd: 560, r: 1.08, ph: 0.1, hop: 1.35, wob: 3}, UK: {bf: 1.1, ba: 3.5, sway: 1.5, spd: 300, r: 0.97, ph: 1.7, hop: 0.55, wob: 0.5},
  DE: {bf: 0.9, ba: 2.5, sway: 0, spd: 360, r: 1.0, ph: 2.9, hop: 0.45, wob: 0}, FR: {bf: 1.0, ba: 3, sway: 4, spd: 250, r: 1.0, ph: 0.6, hop: 0.6, wob: 2},
  IT: {bf: 2.1, ba: 9, sway: 11, spd: 430, r: 1.0, ph: 3.7, hop: 1.0, wob: 6}, JP: {bf: 0.6, ba: 1.5, sway: 0, spd: 480, r: 0.95, ph: 4.4, hop: 0.5, wob: 0},
  AU: {bf: 1.3, ba: 10, sway: 13, spd: 330, r: 1.03, ph: 2.2, hop: 1.2, wob: 6}, ES: {bf: 1.2, ba: 6, sway: 10, spd: 290, r: 0.97, ph: 6.1, hop: 0.9, wob: 4},
  RU: {bf: 0.8, ba: 3, sway: 1, spd: 340, r: 1.1, ph: 0.9, hop: 0.5, wob: 0.5}, IN: {bf: 2.3, ba: 7, sway: 6, spd: 420, r: 1.0, ph: 3.1, hop: 1.0, wob: 6},
  ID: {bf: 2.0, ba: 8, sway: 7, spd: 400, r: 0.97, ph: 4.9, hop: 1.0, wob: 3}, BR: {bf: 2.8, ba: 12, sway: 12, spd: 520, r: 1.02, ph: 5.7, hop: 1.3, wob: 7},
  MX: {bf: 2.0, ba: 9, sway: 8, spd: 380, r: 1.0, ph: 1.3, hop: 1.05, wob: 4}, AR: {bf: 1.6, ba: 6, sway: 8, spd: 360, r: 0.98, ph: 2.6, hop: 0.9, wob: 3},
  CO: {bf: 2.4, ba: 10, sway: 10, spd: 450, r: 0.96, ph: 3.4, hop: 1.1, wob: 5}, KR: {bf: 3.0, ba: 6, sway: 3, spd: 500, r: 0.95, ph: 5.1, hop: 1.15, wob: 2},
  PH: {bf: 2.2, ba: 9, sway: 9, spd: 440, r: 0.97, ph: 0.4, hop: 1.1, wob: 5},
};
const pp = (c: string) => P[c] || {bf: 1.5, ba: 6, sway: 4, spd: 380, r: 1, ph: hash(c) * 6, hop: 1, wob: 3};
const accOf = (c: string, extra: string[] = []) => [...(ACC[c] || []), ...extra];
const BR = 72;
const COLS = ['#ff6b6b', '#ffa94d', '#4dabf7', '#51cf66', '#845ef7', '#f06595', '#ffd43b', '#20c997'];
const Emo: React.FC<{n: string; s: number; style?: React.CSSProperties}> = ({n, s, style}) =>
  <svg width={s} height={s} viewBox="0 0 36 36" style={{overflow: 'visible', ...style}} dangerouslySetInnerHTML={{__html: EMO[n] || EMO.star || ''}} />;
const at = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});
// v3: hand-drawn prop sprites (Google Flow sheets, cut to PNG)
const SPA: Record<string, number> = {basket: 1.007, board: 0.623, bowl: 0.739, chefhat: 0.982, cloche: 0.751, counter: 0.456, fire: 0.81, gasring: 0.845, knife: 1.064, ladle: 1.165, paddle: 1.399, pan: 0.824, plate: 0.568, redpot: 0.817, salt: 1.514, smallpan: 0.609, smoke: 1.02, sparkle3: 0.984, sparkles: 0.988, spatula: 1.104, spatula_mitt: 1.335, splash: 0.789, spoon: 0.96, star: 1.0, steam: 1.091, steelpot: 0.832, sweat: 0.875, trophy: 1.253, whisk: 1.353, wok: 0.741};
const Sp: React.FC<{n: string; x: number; y: number; w: number; ax?: number; ay?: number; rot?: number; op?: number; style?: React.CSSProperties}> = ({n, x, y, w, ax = 0.5, ay = 0.5, rot = 0, op = 1, style}) => {
  const h = w * (SPA[n] || 1);
  return <Img src={staticFile(`props/${n}.png`)} style={at(x - w * ax, y - h * ay, {width: w, height: h, transform: rot ? `rotate(${rot}deg)` : undefined, transformOrigin: `${ax * 100}% ${ay * 100}%`, opacity: op, ...style})} />;
};
const SPRITE = new Set(Object.keys(SPA));
const Txt: React.FC<{s: number; c?: string; st?: string; sw?: number; children: any; style?: React.CSSProperties; f?: string}> = ({s, c = '#fff', st = INK, sw, children, style, f = LIL}) =>
  <div style={{fontFamily: f, fontSize: s, color: c, WebkitTextStroke: `${sw ?? s * 0.09}px ${st}`, paintOrder: 'stroke fill', lineHeight: 1.05, textShadow: `0 ${s * 0.07}px 0 ${st}`, ...style}}>{children}</div>;
// a ball drawn by its centre
const BallC: React.FC<{c: string; x: number; y: number; r: number; e: Expr; f: number; look?: number; sx?: number; sy?: number; rot?: number; acc?: string[]; gray?: number}> = (q) =>
  <div style={at(q.x - q.r * 2.2, q.y - q.r * 2.2)}><Ball c={q.c} r={q.r} e={q.e} t={q.f} look={q.look ?? 0} sx={q.sx ?? 1} sy={q.sy ?? 1} rot={q.rot ?? 0} acc={q.acc ?? accOf(q.c)} gray={q.gray ?? 0} blinkSeed={hash(q.c) * 9} /></div>;

const lineAt = (f: number) => { let lo = 0, hi = LINES.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (LINES[m].start <= f) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
const sceneAt = (f: number) => { let lo = 0, hi = SCENES.length - 1, r = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (SCENES[m].start <= f) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
const sceneLines = (si: number) => SL[si] || [];
function latest(sl: Line[], f: number, k: string): {v: any; fr: number} | null { let r: any = null; for (const l of sl) if (l.start <= f && l.o[k] !== undefined) r = {v: l.o[k], fr: l.start}; return r; }
const isOut = (c: string, f: number) => OUTS.some((o) => o.c === c && o.fr <= f);
function totalAt(f: number) { const s: Record<string, number> = {}; for (const x of TOT) if (x.fr <= f) s[x.c] = x.v; return s; }
// map-type state: scene p[k] then every line's o[k] merged in order (null value deletes)
function mapState(p: any, sl: Line[], f: number, k: string): Record<string, any> {
  const m: Record<string, any> = {...(p[k] || {})};
  for (const l of sl) { if (l.start > f) break; const v = l.o[k]; if (v) for (const [a, b] of Object.entries(v)) { if (b === null) delete m[a]; else m[a] = b; } }
  return m;
}
function listState(p: any, sl: Line[], f: number, k: string, off: string): Set<string> {
  const s = new Set<string>([].concat(p[k] || []));
  for (const l of sl) { if (l.start > f) break; for (const c of [].concat(l.o[k] || [])) s.add(c); for (const c of [].concat(l.o[off] || [])) s.delete(c); }
  return s;
}
function events(sl: Line[], f: number, k: string, win = 240): {v: any; fr: number; l: Line}[] { const r: any[] = []; for (const l of sl) { if (l.start > f) break; if (l.o[k] !== undefined && f - l.start < win) r.push({v: l.o[k], fr: l.start, l}); } return r; }

// ---------- layout
const JUD: Record<string, [number, number, number]> = {IT: [605, 520, 1.2], FR: [960, 506, 1.32], JP: [1310, 520, 1.2]};
const PRES: [number, number][] = [[1660, 930], [260, 930], [1500, 985]];
const TABLE_Y = 590;
type CS = {c: string; x: number; y: number; s: number; vis: boolean; moving: number; dir: number; outk: number; outw: string; judge?: boolean};
function walk(c: string, f: number, x0: number, moves: [number, number][]) {
  let x = x0, moving = 0, dir = 1;
  for (const [fr, tx] of moves) {
    if (fr > f) break;
    const dist = tx - x, trav = pp(c).spd * (f - fr) / FPS;
    if (trav >= Math.abs(dist)) x = tx; else { x += Math.sign(dist) * trav; moving = 1; dir = Math.sign(dist) || 1; break; }
  }
  return {x, moving, dir};
}
function basePos(p: any, n: number): {x: number; y: number; s: number}[] {
  const out: {x: number; y: number; s: number}[] = [];
  if (p.set === 'stations') { const w = p.sw || 270; for (let k = 0; k < n; k++) out.push({x: 960 + (k - (n - 1) / 2) * w, y: 636, s: 1}); return out; }
  if (p.set === 'judges') { for (let k = 0; k < n; k++) out.push({x: PRES[k % 3][0], y: PRES[k % 3][1], s: 1}); return out; }
  const fy = p.fy || 842;
  if (n > 8) { const nb = Math.ceil(n / 2), nf = n - nb; for (let k = 0; k < n; k++) { const b = k < nb; const j = b ? k : k - nb, m = b ? nb : nf, w = Math.min(215, 1640 / m); out.push({x: 960 + (j - (m - 1) / 2) * w + (b ? 0 : w / 2 - 50), y: b ? fy - 90 : fy + 40, s: b ? 0.86 : 1}); } return out; }
  for (let k = 0; k < n; k++) { const w = Math.min(230, 1600 / Math.max(1, n)); out.push({x: 960 + (k - (n - 1) / 2) * w, y: fy + (k % 2) * 18, s: 1}); }
  return out;
}
function castState(sc: Scene, f: number): CS[] {
  const p = sc.p, sl = sceneLines(sc.i);
  const cast: string[] = (p.cast || CAST);
  const S = basePos(p, cast.length);
  const res: CS[] = cast.map((c, k) => {
    let x = S[k].x, y = S[k].y, s = S[k].s, vis = true, moving = 0, dir = 1;
    if (p.pos && p.pos[c]) { x = p.pos[c][0]; y = p.pos[c][1]; s = p.pos[c][2] || s; }
    const mv: [number, number][] = []; let x0 = x;
    const el = sl.find((l) => (l.o.enter || []).includes(c) || (l.o.enterR || []).includes(c));
    if (el) { const fromR = (el.o.enterR || []).includes(c); const idx = (fromR ? el.o.enterR : el.o.enter).indexOf(c); const fr = el.start + 4 + idx * 12; if (f < fr) vis = false; x0 = fromR ? 2200 : -260; mv.push([fr, x]); }
    for (const l of sl) if (l.o.move && l.o.move[c] !== undefined) mv.push([l.start + 6, l.o.move[c]]);
    const ex = sl.find((l) => (l.o.exit || []).includes(c));
    if (ex) mv.push([ex.start + 20 + ex.o.exit.indexOf(c) * 10, ex.o.exitL ? -300 : 2220]);
    mv.sort((a, b) => a[0] - b[0]);
    if (mv.length) { const w = walk(c, f, x0, mv); x = w.x; moving = w.moving; dir = w.dir; }
    let outk = 0, outw = '';
    const ol = sl.find((l) => [].concat(l.o.out || []).includes(c as never));
    if (ol && f >= ol.start + 20) {
      outk = (f - ol.start - 20) / 40; outw = ol.o.outw || 'ELIMINATED';
      if (!ol.o.stay && f > ol.end + 40) { const side = x < 960 ? -320 : 2240; const w = walk(c, f, x, [[ol.end + 40, side]]); x = w.x; moving = 1; dir = w.dir; }
    }
    if (x < -300 || x > 2220) vis = false;
    return {c, x, y, s, vis, moving, dir, outk, outw};
  });
  if (p.set === 'judges') for (const j of (p.judges || ['IT', 'FR', 'JP'])) res.push({c: j, x: JUD[j][0], y: JUD[j][1], s: JUD[j][2], vis: true, moving: 0, dir: 1, outk: 0, outw: '', judge: true});
  return res;
}
const REACT: Record<string, Expr> = {angry: 'scared', furious: 'shock', laugh: 'happy', cry: 'sad', sad: 'sad', shock: 'shock', scared: 'scared', proud: 'normal', smug: 'angry'};

// ---------- small drawn things
const Flame: React.FC<{x: number; y: number; s: number; t: number; seed: number; big?: number}> = ({x, y, s, t, seed, big = 0}) => {
  const k = 1 + Math.sin(t * 19 + seed) * 0.08 + Math.sin(t * 31 + seed * 2) * 0.06 + big * 0.9;
  return <svg width={s * 2} height={s * 2.6} style={at(x - s, y - s * 2.4 * k + s * 0.2, {overflow: 'visible'})} viewBox={`${-s} ${-s * 2.4} ${s * 2} ${s * 2.6}`}>
    <g transform={`scale(${1 + Math.sin(t * 13 + seed) * 0.05},${k})`}>
      <path d={`M${-s * 0.75},0 C${-s * 0.9},${-s * 0.9} ${-s * 0.2},${-s * 1.1} 0,${-s * 2.1} C${s * 0.2},${-s * 1.1} ${s * 0.95},${-s * 0.9} ${s * 0.75},0 Z`} fill="#ff6a1a" stroke={INK} strokeWidth={s * 0.08} />
      <path d={`M${-s * 0.42},0 C${-s * 0.5},${-s * 0.6} ${-s * 0.1},${-s * 0.7} 0,${-s * 1.3} C${s * 0.1},${-s * 0.7} ${s * 0.5},${-s * 0.6} ${s * 0.42},0 Z`} fill="#ffd23f" />
    </g></svg>;
};
const Puffs: React.FC<{x: number; y: number; t: number; n: number; col: string; op: number; rise: number; size: number; seed: number}> = ({x, y, t, n, col, op, rise, size, seed}) => <>{Array.from({length: n}, (_, i) => {
  const ph = ((t * (0.55 + hash(seed + 'p' + i) * 0.4) + i / n) % 1); const r = size * (0.5 + ph);
  return <div key={i} style={at(x - r + Math.sin(t * 2 + i * 2 + seed) * 18 * ph + (hash(i + 'q' + seed) - 0.5) * 30, y - ph * rise - r, {width: r * 2, height: r * 2, borderRadius: '50%', background: col, opacity: op * Math.sin(ph * Math.PI), filter: 'blur(3px)'})} />;
})}</>;
const Sweat: React.FC<{x: number; y: number; r: number; t: number; seed: number}> = ({x, y, r, t, seed}) => <>{[0, 1].map((i) => {
  const ph = (t * 0.9 + i * 0.5 + seed) % 1; const sx = x + (i ? -0.72 : 0.78) * r, sy = y - 0.5 * r + ph * r * 0.9;
  return <svg key={i} width={r * 0.3} height={r * 0.42} viewBox="0 0 30 42" style={at(sx - r * 0.15, sy, {opacity: 1 - ph * 0.6})}><path d="M15,2 C22,16 28,24 28,30 A13,12 0 0 1 2,30 C2,24 8,16 15,2 Z" fill="#8fd3ff" stroke={INK} strokeWidth={3} /><circle cx={10} cy={28} r={3} fill="#fff" /></svg>;
})}</>;
const Tears: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => <>{Array.from({length: 8}, (_, i) => {
  const side = i % 2 ? -1 : 1; const ph = (t * 1.6 + i * 0.13) % 1;
  return <div key={i} style={at(x + side * (0.32 * r + ph * r * 0.9), y - 0.05 * r + ph * ph * r * 1.3 - Math.sin(ph * Math.PI) * r * 0.45, {width: r * 0.13, height: r * 0.13, borderRadius: '50%', background: '#6cc6ff', border: `3px solid ${INK}`, opacity: 1 - ph * 0.7})} />;
})}</>;
const Dizzy: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => <>{[0, 1, 2].map((i) => {
  const a = t * 5 + i * 2.1; return <div key={i} style={at(x + Math.cos(a) * r * 0.9 - 22, y - r * 1.05 + Math.sin(a) * r * 0.25 - 22)}><Emo n="star" s={44} /></div>;
})}</>;
const PanW: React.FC<{x: number; y: number; dish?: string; t: number; seed: number; burn: boolean; tossK: number; s?: number}> = ({x, y, dish, t, seed, burn, tossK, s = 1}) => {
  const jump = tossK > 0 && tossK < 1 ? Math.sin(tossK * Math.PI) * 150 * s : 0; const spin = tossK > 0 && tossK < 1 ? tossK * 360 : 0;
  return <>
    <svg width={190 * s} height={60 * s} style={at(x - 70 * s, y - 22 * s)} viewBox="0 0 190 60"><rect x={118} y={16} width={70} height={13} rx={6} fill="#3a3340" stroke={INK} strokeWidth={4} transform={`rotate(${-6 + (tossK > 0 && tossK < 1 ? -Math.sin(tossK * Math.PI) * 14 : 0)} 118 22)`} /><ellipse cx={70} cy={24} rx={68} ry={20} fill={burn ? '#1b1b1b' : '#4a4452'} stroke={INK} strokeWidth={5} /><ellipse cx={70} cy={20} rx={56} ry={12} fill={burn ? '#2a1a10' : '#6b6475'} /></svg>
    {dish && <div style={at(x - 46 * s, y - 70 * s - jump, {transform: `rotate(${spin}deg)`, filter: burn ? 'brightness(.35) sepia(1)' : undefined})}><Emo n={dish} s={92 * s} /></div>}
  </>;
};

const COOKW: Record<string, string> = {KR: 'wok', ID: 'wok', PH: 'wok', JP: 'wok', IN: 'steelpot', MX: 'redpot', RU: 'steelpot', BR: 'redpot', DE: 'steelpot', CO: 'redpot', IT: 'steelpot', ES: 'pan', AR: 'pan', US: 'pan', UK: 'smallpan', AU: 'pan', FR: 'pan'};
const isPot = (c: string) => (COOKW[c] || 'pan').endsWith('pot');
const Cookware: React.FC<{c: string; x: number; y: number; dish?: string; t: number; seed: number; burn: boolean; tossK: number; busy: boolean}> = ({c, x, y, dish, t, seed, burn, tossK, busy}) => {
  const kind = COOKW[c] || 'pan', pot = kind.endsWith('pot');
  const tk = tossK > 0 && tossK < 1 ? tossK : 0;
  const jump = tk ? Math.sin(tk * Math.PI) * 180 : 0, spin = tk * 360, tilt = tk ? -Math.sin(tk * Math.PI) * 16 : 0;
  const rattle = pot && busy ? Math.sin(t * 38 + seed) * 1.6 : 0; // lid rattling on the boil
  const W = pot ? 122 : kind === 'smallpan' ? 150 : kind === 'wok' ? 172 : 165;
  const ds = pot ? 62 : 72; const dishEl = dish ? <div style={at(x - ds / 2 + (pot ? 0 : -6), y - (pot ? 104 : 64) - jump, {transform: `rotate(${spin}deg)`, filter: burn ? 'brightness(.35) sepia(1)' : undefined})}><Emo n={dish} s={ds} /></div> : null;
  const st = t * 2.4 + seed;
  const ut = busy && !tk ? (pot ? <Sp n={c === 'IN' || c === 'RU' ? 'ladle' : 'spoon'} x={x + 10 + Math.cos(st * 2.2) * 24} y={y - 78 + Math.sin(st * 2.2) * 6} w={72} ax={0.22} ay={0.88} rot={18 + Math.sin(st * 2.2) * 14} />
    : <Sp n={c === 'FR' || c === 'UK' ? 'whisk' : 'spatula'} x={x + 26 + Math.sin(st * 3) * 16} y={y - 46 - Math.abs(Math.sin(st * 3)) * 30} w={c === 'FR' || c === 'UK' ? 62 : 80} ax={0.2} ay={0.88} rot={32 + Math.sin(st * 3) * 26} />) : null;
  const fl = {filter: burn ? 'brightness(.45) saturate(.6)' : undefined};
  return <>
    <Sp n="gasring" x={x + (pot ? 0 : -6)} y={y + 20} w={124} op={0.95} />
    {pot ? <><Sp n={kind} x={x} y={y + 6} w={W} ax={0.5} ay={0.72} rot={rattle} style={fl} />{dishEl}</>
      : <><Sp n={kind} x={x} y={y} w={W} ax={0.36} ay={0.62} rot={tilt} style={fl} />{dishEl}</>}
    {ut}
  </>;
};
// ---------- bubbles / captions / hud
const nameOf = (c: string) => c === 'ALL' ? 'EVERYONE' : (NAMES[c] || c).toUpperCase();
const Bubble: React.FC<{x: number; y: number; spk: string; text: string; k: number; big?: boolean; tail?: boolean; tx?: number}> = ({x, y, spk, text, k, big, tail = true}) => {
  const fs = big ? 48 : text.length > 80 ? 34 : text.length > 50 ? 38 : 42, w = Math.min(big ? 860 : 680, 140 + text.length * fs * 0.43);
  const bx = cl(x - w / 2, 30, 1890 - w);
  const judge = ['FR', 'IT', 'JP'].includes(spk);
  return <div style={at(bx, y, {width: w, transform: `translateY(-100%) scale(${back(k * 3)})`, transformOrigin: `${x - bx}px 100%`})}>
    <div style={{position: 'relative', background: judge ? '#fff8e1' : '#fff', border: `6px solid ${INK}`, borderRadius: 34, padding: '20px 28px 18px', boxShadow: '0 8px 0 rgba(0,0,0,.25)'}}>
      <div style={{position: 'absolute', left: 22, top: -34, display: 'flex', alignItems: 'center', gap: 8, background: judge ? '#ffc107' : COLS[Math.floor(hash(spk) * 8)], border: `5px solid ${INK}`, borderRadius: 20, padding: '2px 14px 2px 6px'}}>
        {spk !== 'ALL' ? <FlagDot c={spk} s={34} /> : <Emo n="speech-balloon" s={34} />}<Txt s={28} sw={4}>{nameOf(spk)}</Txt>{judge && <Emo n="crown" s={28} />}</div>
      <div style={{fontFamily: FRE, fontWeight: 700, fontSize: fs, color: INK, lineHeight: 1.18, textAlign: 'center'}}>{text}</div>
    </div>
    {tail && <svg width={60} height={44} style={at(cl(x - bx - 30, 30, w - 90), 0, {top: '100%', marginTop: -10})}><path d="M4,0 L56,0 L18,42 Z" fill={judge ? '#fff8e1' : '#fff'} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={8} y={0} width={44} height={9} fill={judge ? '#fff8e1' : '#fff'} /></svg>}
  </div>;
};
const Caption: React.FC<{text: string; p: number; k: number}> = ({text, p, k}) => {
  const words = text.split(' '); const n = Math.max(1, Math.ceil(words.length * cl(p * 1.25 + 0.1)));
  return <div style={at(160, 1046, {width: 1600, display: 'flex', justifyContent: 'center', transform: `translateY(-100%) translateY(${(1 - eout(k * 3)) * 40}px)`, opacity: cl(k * 4)})}>
    <div style={{background: 'rgba(27,20,48,.88)', border: `5px solid ${YEL}`, borderRadius: 22, padding: '12px 30px', maxWidth: 1560}}>
      <div style={{fontFamily: FRE, fontWeight: 700, fontSize: 42, color: '#fff', lineHeight: 1.2, textAlign: 'center'}}>
        {words.map((w, i) => <span key={i} style={{opacity: i < n ? 1 : 0.3, color: i === n - 1 ? YEL : '#fff'}}>{w} </span>)}
      </div></div></div>;
};
const LiveBug: React.FC<{p: any; t: number}> = ({p, t}) => <div style={at(30, 26, {display: 'flex', alignItems: 'stretch', filter: 'drop-shadow(0 7px 0 rgba(0,0,0,.28))'})}>
  <div style={{background: RED, border: `6px solid ${INK}`, borderRadius: '22px 0 0 22px', padding: '6px 16px', display: 'flex', alignItems: 'center', gap: 10}}>
    <div style={{width: 20, height: 20, borderRadius: 10, background: '#fff', opacity: 0.55 + 0.45 * Math.sin(t * 5)}} /><Txt s={34} sw={4}>LIVE</Txt></div>
  <div style={{background: '#fff', borderTop: `6px solid ${INK}`, borderBottom: `6px solid ${INK}`, padding: '4px 18px', display: 'flex', alignItems: 'center', gap: 10}}>
    <Emo n="cooking" s={46} /><div><div style={{fontFamily: LIL, fontSize: 22, color: '#868e96', lineHeight: 1}}>THE WORLD KITCHEN</div><div style={{fontFamily: LIL, fontSize: 34, color: INK, lineHeight: 1.05}}>{p.hud}</div></div></div>
  <div style={{background: COLS[(p.chipc ?? 2) % 8], border: `6px solid ${INK}`, borderRadius: '0 22px 22px 0', padding: '4px 18px', display: 'flex', alignItems: 'center'}}><Txt s={42} sw={5}>{p.chip}</Txt></div>
</div>;
const Roster: React.FC<{f: number}> = ({f}) => {
  const tot = totalAt(f), alive = CAST.filter((c) => !isOut(c, f)).length, cols = 7;
  return <div style={at(1880 - cols * 60 - 24, 26, {background: 'rgba(255,255,255,.95)', border: `6px solid ${INK}`, borderRadius: 22, padding: '6px 12px 8px', boxShadow: '0 7px 0 rgba(0,0,0,.28)'})}>
    <div style={{fontFamily: LIL, fontSize: 26, color: INK, textAlign: 'center'}}>STILL COOKING <span style={{color: '#e8590c'}}>{alive}/{CAST.length}</span></div>
    <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, 54px)`, gap: 6, marginTop: 2}}>{CAST.map((c) => { const o = isOut(c, f); const s = tot[c];
      return <div key={c} style={{position: 'relative', width: 54, height: 54}}><div style={{filter: o ? 'grayscale(1) brightness(.75)' : undefined, opacity: o ? 0.5 : 1}}><FlagDot c={c} s={52} /></div>
        {o && <div style={at(6, -10, {fontFamily: LIL, fontSize: 56, color: RED, WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill'})}>✖</div>}
        {s !== undefined && !o && <div style={at(28, 30, {minWidth: 30, textAlign: 'center', fontFamily: LIL, fontSize: 20, color: INK, background: YEL, borderRadius: 8, border: `3px solid ${INK}`, padding: '0 3px'})}>{s}</div>}</div>; })}</div>
  </div>;
};
const Timer: React.FC<{sl: Line[]; f: number; t: number}> = ({sl, f, t}) => {
  const tm = latest(sl, f, 'timer'); if (!tm || !(tm.v > 0)) return null;
  const tot = latest(sl, f, 'tmax')?.v || tm.v; const v = Math.max(0, Math.round(tm.v - (f - tm.fr) / FPS * (latest(sl, f, 'trate')?.v || 6)));
  const fr = v / tot, hot = fr < 0.2; const R0 = 46, C = 2 * Math.PI * R0;
  return <div style={at(760, 22, {width: 400, display: 'flex', justifyContent: 'center', transform: `scale(${hot ? 1 + Math.abs(Math.sin(t * 7)) * 0.07 : 1}) rotate(${hot ? Math.sin(t * 30) * 1.5 : 0}deg)`})}>
    <div style={{display: 'flex', alignItems: 'center', gap: 12, background: hot ? '#ffe3e3' : '#fff', border: `6px solid ${INK}`, borderRadius: 60, padding: '6px 26px 6px 8px', boxShadow: '0 7px 0 rgba(0,0,0,.28)'}}>
      <svg width={108} height={108} viewBox="-54 -54 108 108"><circle r={R0} fill="#f1f3f5" stroke={INK} strokeWidth={5} /><circle r={R0 - 4} fill="none" stroke={hot ? RED : '#40c057'} strokeWidth={14} strokeDasharray={`${C * fr} ${C}`} transform="rotate(-90)" /><foreignObject x={-30} y={-30} width={60} height={60}><Emo n="stopwatch" s={60} /></foreignObject></svg>
      <Txt s={74} c={hot ? RED : INK} sw={0} style={{textShadow: 'none', fontVariantNumeric: 'tabular-nums'}}>{`${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`}</Txt></div></div>;
};
const LowerThird: React.FC<{c: string; text: string; k: number}> = ({c, text, k}) => <div style={at(40 - (1 - eout(k * 3)) * 700, 900, {display: 'flex', alignItems: 'center', filter: 'drop-shadow(0 8px 0 rgba(0,0,0,.3))'})}>
  <div style={{background: '#fff', border: `6px solid ${INK}`, borderRadius: '50%', padding: 4}}><FlagDot c={c} s={92} /></div>
  <div style={{marginLeft: -14, background: INK, border: `6px solid ${INK}`, borderRadius: '0 20px 20px 0', overflow: 'hidden'}}>
    <div style={{background: YEL, padding: '2px 26px'}}><Txt s={40} c={INK} sw={0} style={{textShadow: 'none'}}>{nameOf(c)}</Txt></div>
    <div style={{padding: '4px 26px', fontFamily: FRE, fontWeight: 700, fontSize: 32, color: '#fff'}}>{text}</div></div></div>;
const ScoreBoard: React.FC<{c: string; s: number[]; k: number}> = ({c, s, k}) => {
  const tot = s.reduce((a, b) => a + b, 0), shown = Math.round(tot * cl((k - 1.4) / 0.8));
  return <div style={at(960 - 470, 1080 - 150 + (1 - eout(k * 2.5)) * 220, {width: 940, height: 128, display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(27,20,48,.94)', border: `6px solid ${YEL}`, borderRadius: 30, padding: '0 22px', boxShadow: '0 8px 0 rgba(0,0,0,.35)'})}>
    <FlagDot c={c} s={86} /><Txt s={44} sw={5} style={{width: 210}}>{nameOf(c)}</Txt>
    {['IT', 'FR', 'JP'].map((j, i) => { const kk = cl((k - 0.35 - i * 0.22) * 4);
      return <div key={j} style={{display: 'flex', alignItems: 'center', gap: 6, transform: `scale(${back(kk)})`, opacity: kk > 0 ? 1 : 0}}><FlagDot c={j} s={40} /><div style={{width: 74, height: 74, borderRadius: 16, background: '#fff', border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Txt s={50} c={s[i] >= 8 ? '#2b8a3e' : s[i] <= 3 ? RED : INK} sw={0} style={{textShadow: 'none'}}>{s[i]}</Txt></div></div>; })}
    <div style={{marginLeft: 'auto', textAlign: 'center'}}><div style={{fontFamily: LIL, fontSize: 24, color: '#adb5bd'}}>TOTAL</div><Txt s={60} c={YEL} sw={5}>{shown}<span style={{fontSize: 34, color: '#fff'}}>/30</span></Txt></div>
  </div>;
};

// ---------- the set (room)
type Cam = {x: number; y: number; z: number};
const Room: React.FC<{sc: Scene; f: number; li: number}> = ({sc, f, li}) => {
  const p = sc.p; const sl = sceneLines(sc.i); const t = f / FPS; const lf = f - sc.start;
  const L = li >= 0 ? LINES[li] : null;
  const cur: Line | null = L && L.sc === sc.i && f < L.end + 20 ? L : null;
  const lat = (k: string) => latest(sl, f, k);
  const cs = castState(sc, f); const visible = cs.filter((c) => c.vis);
  const spkC = cur ? visible.find((c) => c.c === cur.spk) : null;
  let fx: string[] = [...(p.fx || [])];
  for (const l of sl) { if (l.start > f) break; for (const v of [].concat(l.o.fx || [])) fx.push(v); for (const v of [].concat(l.o.fxoff || [])) fx = fx.filter((x) => x !== v); }
  if (cur && cur.o.fx1) fx = fx.concat(cur.o.fx1);
  const has = (k: string) => fx.includes(k);
  const ST = p.set === 'stations', JG = p.set === 'judges';
  const rOf = (c: CS) => BR * pp(c.c).r * c.s;
  const posOf = (c: string) => { const q = visible.find((v) => v.c === c) || cs.find((v) => v.c === c); return q ? {x: q.x, y: q.y, r: rOf(q)} : {x: 960, y: 600, r: 72}; };
  // ----- camera
  const shot = (l: Line | null, fr: number): Cam => {
    const base: Cam = {x: 960 + Math.sin(fr / FPS * 0.21 + sc.i) * 30, y: JG ? 610 : 540, z: p.z || (ST ? 1.1 : JG ? 1.06 : 1.08)};
    if (p.cam0 && (!l || l.o.cam === undefined && l.spk === 'N')) { const [x, y, z] = p.cam0; Object.assign(base, {x, y, z}); }
    if (!l) return base;
    const cam = l.o.cam;
    if (cam === 'wide') return {...base, z: (p.z || 1.06)};
    if (Array.isArray(cam)) return {x: cam[0], y: cam[1], z: cam[2]};
    const who = (cam && typeof cam === 'string' && cam.startsWith('on:')) ? cam.slice(3) : l.spk;
    if (cam === 'pan') { const xs = visible.filter((v) => !v.judge).map((v) => v.x); const a = Math.min(...xs), b = Math.max(...xs); const k = eio((fr - l.start) / Math.max(1, l.end - l.start)); return {x: lerp(a, b, k), y: ST ? 560 : 760, z: 1.45}; }
    if (cam === 'duo' || l.o.duo) { const d = l.o.duo || [l.spk]; const P0 = d.map(posOf); const x0 = Math.min(...P0.map((q) => q.x)), x1 = Math.max(...P0.map((q) => q.x)); const y = P0.reduce((a, q) => a + q.y, 0) / P0.length;
      return {x: (x0 + x1) / 2, y: y - 40, z: cl(1500 / (x1 - x0 + 560), 1.15, 1.75)}; }
    if (JG && l.o.score && cam === undefined) return {x: 960, y: 500, z: 1.3};
    if (l.spk === 'N' || l.spk === 'ALL') return base;
    const q = posOf(who); const zc = cam === 'cu' ? 2.05 : (ST ? 1.55 : JG ? (['FR', 'IT', 'JP'].includes(who) ? 1.6 : 1.3) : 1.32);
    return {x: q.x + (ST ? 40 : 0), y: q.y - q.r * (cam === 'cu' ? 0.35 : 0.1) + (JG && !['FR', 'IT', 'JP'].includes(who) ? -150 : 0), z: zc};
  };
  const curL = L && L.sc === sc.i ? L : null;
  const prevL = curL ? sl[sl.indexOf(curL) - 1] || null : null;
  let C = shot(curL, f);
  if (curL) { const P0 = prevL ? shot(prevL, prevL.end) : shot(null, f); const k = eio((f - curL.start) / 32); C = {x: lerp(P0.x, C.x, k), y: lerp(P0.y, C.y, k), z: lerp(P0.z, C.z, k)}; }
  C.z *= 1 + 0.012 * cl((f - (curL ? curL.start : sc.start)) / FPS, 0, 6); // slow push-in
  if (C.z > 1.25) { C.x += Math.sin(t * 1.3 + sc.i) * 4; C.y += Math.sin(t * 1.7) * 3; }
  C.z = Math.max(C.z, 1.0);
  C.x = cl(C.x, -140 + 960 / C.z, 2060 - 960 / C.z); C.y = cl(C.y, -80 + 540 / C.z, 1160 - 540 / C.z);
  let shx = 0, shy = 0; const qk = lat('quake'); if (qk && f - qk.fr < 50) { const a = (1 - (f - qk.fr) / 50) * 16; shx = Math.sin(f * 2.1) * a; shy = Math.cos(f * 2.7) * a; }
  const slide = 1 - eout(lf / 16);
  const W2S = (x: number, y: number) => ({x: (x - C.x) * C.z + 960 + slide * -240 + shx, y: (y - C.y) * C.z + 540 + shy});
  const blur = cl((C.z - 1.3) * 5, 0, 4);
  // ----- state
  const dish = mapState(p, sl, f, 'dish'); const burn = listState(p, sl, f, 'burn', 'unburn'); const sweat = listState(p, sl, f, 'sweat', 'nosweat');
  const plate = mapState(p, sl, f, 'plate'); const holds = mapState(p, sl, f, 'hold'); const board = mapState(p, sl, f, 'board');
  const firstFr = (k: string) => { const m: Record<string, number> = {}; for (const l of sl) { if (l.start > f) break; const v = l.o[k]; if (v) for (const [a, b] of Object.entries(v)) { if (b === null) delete m[a]; else if (m[a] === undefined) m[a] = l.start; } } return m; };
  const boardFr = firstFr('board'), plateFr = firstFr('plate');
  const fallen = listState(p, sl, f, 'fall', 'up'); const faint = listState(p, sl, f, 'faint', 'unfaint'); const cry = listState(p, sl, f, 'tears', 'notears');
  const bgk = p.bg;
  const allOut = new Set(OUTS.filter((o) => o.fr <= f).map((o) => o.c));
  const balls = visible.map((c, k) => {
    const P0 = pp(c.c); const isS = !!cur && (cur.spk === c.c || cur.spk === 'ALL' && !c.judge || (cur.o.duo || []).includes(c.c));
    let x = c.x, y = c.y, sx = 1, sy = 1, rot = 0; const tt = t + P0.ph; const r = rOf(c);
    // idle: personal rhythm; stations/judges keep the base planted (no hopping off the counter)
    const planted = ST || c.judge;
    y -= Math.abs(Math.sin(tt * P0.bf * Math.PI * 0.5)) * P0.ba * (planted ? 0.25 : 0.6); x += Math.sin(tt * 0.37 * P0.bf) * P0.sway * (planted ? 0.4 : 1); rot = Math.sin(tt * P0.bf * 0.8) * P0.wob;
    if (ST && dish[c.c] && !isS) { rot += Math.sin(tt * 6 + k) * 5; x += Math.sin(tt * 6 + k) * 6; } // busy cooking
    if (has('dance')) { y -= Math.abs(Math.sin(t * Math.PI * (1.8 + P0.bf * 0.15) + k)) * 26 * P0.hop; rot = Math.sin(t * 4 + k) * 12; }
    if (c.moving) { const st = Math.abs(Math.sin(t * P0.spd / 38)); y -= st * 22 * P0.hop; rot = c.dir * 8 + Math.sin(t * P0.spd / 38) * 4; sy = 1 - st * 0.05; }
    if (isS && cur) { const ev: string | undefined = (cur as any).env; const vi = Math.floor((f - cur.start - ((cur as any).voff || 0)) / 2);
      const env = ev ? (vi >= 0 && vi < ev.length ? Number(ev[vi]) / 9 : 0) : 0.5 + 0.5 * Math.abs(Math.sin((f - cur.start) * 0.42 + k));
      sy *= 1 + env * 0.1; sx *= 1 - env * 0.06; y -= env * 9; rot += Math.sin(f * 0.21 + k) * env * 4; }
    if (bgk === 'k_market' && !c.judge && !isS && !c.moving && !fallen.has(c.c)) { const rk = Math.sin(t * (0.9 + P0.bf * 0.12) + k * 1.7); x += rk * 60; y -= Math.abs(Math.sin(t * 7 + k)) * 14 * P0.hop; rot += Math.cos(t * (0.9 + P0.bf * 0.12) + k * 1.7) * 7; }
    if (isS && cur && cur.o.hop) { const h = (f - cur.start) / 26; if (h < 1) y -= Math.sin(h * Math.PI) * (planted ? 40 : 90) * P0.hop; }
    if (isS && cur && cur.o.shake && f - cur.start < 45) x += Math.sin((f - cur.start) * 1.9) * 9;
    if (cur && cur.spk === 'ALL' && !c.judge) { const h = (f - cur.start - k * 3) / 22; if (h > 0 && h < 1) y -= Math.sin(h * Math.PI) * (planted ? 30 : 55) * P0.hop; }
    if (has('panic') && !c.judge) { x += Math.sin(t * (2.5 + k * 0.4) + k * 2) * (ST ? 14 : 80 + k * 6); y -= Math.abs(Math.sin(t * (8 + k))) * (ST ? 10 : 30); rot = Math.sin(t * 10 + k) * 14; }
    if (c.judge) { const tq = events(sl, f, 'taste', 200).find(() => true); if (tq) { const kk = (f - tq.fr - 40 - (c.c === 'IT' ? 0 : c.c === 'FR' ? 14 : 28)) / 60; if (kk > 0 && kk < 1.6) { const ch = Math.abs(Math.sin(kk * 18)); sy *= 1 - ch * 0.05; sx *= 1 + ch * 0.03; } } }
    let jr: {e: Expr; fx: string; s: number} | null = null;
    if (c.judge && !isS) { const tq = events(sl, f, 'taste', 99999).slice(-1)[0];
      if (tq) { const sline = sl.find((l) => l.start >= tq.fr && l.o.score); const ji = ['IT', 'FR', 'JP'].indexOf(c.c); const kk = (f - tq.fr - 40 - ji * 14) / 60;
        if (sline && kk > 0.75 && f < sline.end + 30) { const sv = (Object.values(sline.o.score)[0] as number[])[ji];
          jr = sv >= 8 ? {e: c.c === 'IT' ? 'laugh' : c.c === 'FR' ? 'proud' : 'happy', fx: c.c === 'IT' ? 'hearts' : 'sparkle', s: sv} : sv <= 3 ? {e: c.c === 'FR' ? 'smug' : c.c === 'IT' ? 'furious' : 'angry', fx: c.c === 'FR' ? 'smoke' : 'shake', s: sv} : {e: 'calm', fx: 'nod', s: sv};
          const tt2 = (f - tq.fr) / FPS;
          if (jr.fx === 'shake') rot += Math.sin(tt2 * 16) * 9; if (jr.fx === 'nod') y += Math.abs(Math.sin(tt2 * 5)) * 6; if (jr.fx === 'hearts' || jr.fx === 'sparkle') y -= Math.abs(Math.sin(tt2 * 6)) * 10; } } }
    let e: Expr = 'normal';
    if (isS && cur) e = (cur.o.expr || 'normal') as Expr;
    else if (cur) { const re = cur.o.react && !String(cur.o.react).includes(':') ? cur.o.react : REACT[(cur.o.expr || '') as string]; e = re && hash(c.c + cur.i) > 0.3 ? re : (hash(c.c + 'n' + cur.i) > 0.78 ? 'happy' : 'normal'); }
    const re2 = cur?.o.react && String(cur.o.react).includes(':') ? [].concat(cur.o.react).map((s: string) => s.split(':')) : [];
    for (const [cc, ee] of re2) if (cc === c.c && !isS) e = ee as Expr;
    if (sweat.has(c.c) && !isS && e === 'normal') e = 'scared';
    if (has('panic') && !isS && !c.judge) e = 'scared';
    if (has('dance') && !isS) e = 'laugh';
    if (c.outk > 0) e = 'cry';
    if (jr && !re2.some(([cc]) => cc === c.c)) e = jr.e;
    if (fallen.has(c.c)) { rot = 90 * (hash(c.c) > 0.5 ? 1 : -1); y += r * 0.18; e = 'dead'; }
    if (faint.has(c.c)) { rot = -38 + Math.sin(t * 2) * 3; y += 10; e = 'dead'; }
    const look = cur && spkC && !isS ? cl((spkC.x - c.x) / 300, -1, 1) : Math.sin(tt * 0.3) * 0.4;
    return {c, x, y, r, sx, sy, rot, e, look, isS, jr, gray: (allOut.has(c.c) || c.outk > 0.5) && !p.keep ? 1 : 0};
  });
  const sorted = [...balls].sort((a, b) => a.c.y - b.c.y);
  const props: any[] = [...(p.props || []).map((q: any) => ({q, fr: sc.start - 999})), ...sl.filter((l) => l.start <= f && l.o.prop).flatMap((l) => (Array.isArray(l.o.prop[0]) ? l.o.prop : [l.o.prop]).map((q: any) => ({q, fr: l.start})))];
  const tint = p.tod === 'night' ? 'rgba(20,30,100,.38)' : p.tod === 'dim' ? 'rgba(10,0,30,.35)' : 'rgba(0,0,0,0)';
  const BG = <Img src={staticFile(`bg/${bgk}.jpg`)} style={at(-140, -80, {width: 2200, height: 1240, filter: blur > 0.2 ? `blur(${blur}px)` : undefined})} />;
  const stations = ST ? visible.filter((v) => !v.judge) : [];
  const drops = events(sl, f, 'drop', 200); const tosses = events(sl, f, 'toss', 400); const flares = events(sl, f, 'flare', 150); const grabs = events(sl, f, 'grab', 120);
  const tossK = (c: string) => { for (const q of tosses) if ([].concat(q.v).includes(c as never)) { const a = (f - q.fr) / 50; const b = (f - q.fr - 110) / 50; if (a < 1) return a; if (b > 0 && b < 1 && f < q.l.end) return b; } return 0; };
  const taste = events(sl, f, 'taste', 99999).slice(-1)[0];
  const world = <div style={{position: 'absolute', width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${960 + slide * -240 + shx}px,${540 + shy}px) scale(${C.z}) translate(${-C.x}px,${-C.y}px)`}}>
    {BG}
    <div style={at(-140, -80, {width: 2200, height: 1240, background: tint})} />
    {props.filter(({q}) => !q[5]).map(({q, fr}, i) => <PropE key={i} q={q} t={t} k={(f - fr) / 20} />)}
    {/* contact shadows for floor balls */}
    {!ST && sorted.filter((b) => !b.c.judge).map((b) => <div key={'sh' + b.c.c} style={at(b.c.x - b.r * 0.85, b.c.y + b.r * 0.86, {width: b.r * 1.7, height: b.r * 0.3, borderRadius: '50%', background: 'rgba(0,0,0,.3)', filter: 'blur(2px)', transform: `scale(${1 - (b.c.y - b.y) / 300})`})} />)}
    {(() => { const drawB = (b: any) => { const hold = holds[b.c.c];
      return <React.Fragment key={b.c.c}>
        <BallC c={b.c.c} x={b.x} y={b.y} r={b.r} e={b.e} f={f} look={b.c.moving ? b.c.dir : b.look} sx={b.sx} sy={b.sy} rot={b.rot} acc={accOf(b.c.c, [...(p.acc || [])])} gray={b.gray} />
        {hold && !ST && !(bgk === 'k_market' && hold === 'basket') && (SPRITE.has(hold) ? <Sp n={hold} x={b.x + b.r * 1.05} y={b.y + b.r * 0.1} w={b.r * 1.1} rot={Math.sin(t * 3 + b.x) * 8} />
          : <div style={at(b.x + b.r * 0.62, b.y - b.r * 0.1, {transform: `rotate(${Math.sin(t * 3 + b.x) * 10}deg)`})}><Emo n={hold} s={b.r * 0.95} /></div>)}
        {bgk === 'k_market' && !b.c.judge && !fallen.has(b.c.c) && (() => { const got = sl.filter((l) => l.start + 50 <= f && l.o.grab && l.o.grab[b.c.c]).map((l) => l.o.grab[b.c.c] as string); const bx = b.x + b.r * 0.95, by = b.y + b.r * 0.42, bw = b.r * 1.25;
          return <>{got.slice(-3).map((em, i) => <div key={i} style={at(bx - bw * 0.3 + i * bw * 0.2, by - bw * 0.62 - (i % 2) * 8, {transform: `rotate(${(i - 1) * 18}deg)`})}><Emo n={em} s={bw * 0.5} /></div>)}<Sp n="basket" x={bx} y={by} w={bw} rot={Math.sin(t * 4 + b.x) * 5} /></>; })()}
        {b.jr && b.jr.fx === 'hearts' && [0, 1, 2].map((i) => { const ph = (t * 0.8 + i / 3) % 1; return <div key={'h' + i} style={at(b.x - 30 + (i - 1) * b.r * 0.7, b.y - b.r * 1.1 - ph * 120, {opacity: Math.sin(ph * Math.PI)})}><Emo n="red-heart" s={54} /></div>; })}
        {b.jr && b.jr.fx === 'sparkle' && <Sp n="sparkles" x={b.x + b.r * 0.9} y={b.y - b.r * 0.9} w={b.r * 0.9} rot={t * 40} op={0.6 + 0.4 * Math.sin(t * 8)} />}
        {b.jr && b.jr.fx === 'smoke' && [0, 1].map((i) => { const ph = (t * 0.7 + i * 0.5) % 1; return <Sp key={'js' + i} n="smoke" x={b.x + (i ? 30 : -30)} y={b.y - b.r * 1.05 - ph * 90} w={70 + ph * 50} op={Math.sin(ph * Math.PI) * 0.8} />; })}
        {sweat.has(b.c.c) && <Sweat x={b.x} y={b.y} r={b.r} t={t} seed={hash(b.c.c)} />}
        {cry.has(b.c.c) && <Tears x={b.x} y={b.y} r={b.r} t={t} />}
        {fallen.has(b.c.c) && <Dizzy x={b.x} y={b.y} r={b.r} t={t} />}
      </React.Fragment>; }; return <>{sorted.filter((b) => !JG || b.c.judge).map(drawB)}{JG && <Img src={staticFile(`bg/${bgk}.jpg`)} style={at(-140, -80, {width: 2200, height: 1240, clipPath: 'polygon(330px 668px, 1860px 668px, 1880px 1000px, 310px 1000px)', filter: blur > 0.2 ? `blur(${blur}px)` : undefined})} />}{JG && sorted.filter((b) => !b.c.judge).map(drawB)}</>; })()}
    {/* judges table: the bg's own table redrawn in front of the seated judges */}
    {JG && taste && (() => { const d = taste.v; const k = (f - taste.fr) / 30; return (['IT', 'FR', 'JP'] as const).map((j, i) => { const [jx] = JUD[j]; const sx = lerp(jx - 700, jx, eout(k - i * 0.25));
      const fk = (f - taste.fr - 40 - i * 14) / 60; const lift = fk > 0 && fk < 1 ? Math.sin(fk * Math.PI) : 0;
      const ck = cl((f - taste.fr - 22 - i * 6) / 22);
      return <React.Fragment key={j}><Sp n="plate" x={sx} y={640} w={160} />
        <div style={at(sx - 34, 584, {opacity: fk > 0.5 ? 0.85 : 1, transform: `scale(${fk > 0.5 ? 0.85 : 1})`})}><Emo n={d} s={68} /></div>
        {ck < 1 && <Sp n="cloche" x={sx + ck * 60} y={612 - eout(ck) * 150} w={150} rot={ck * 25} op={1 - ck * ck} />}
        {ck > 0 && ck < 1 && <Sp n="steam" x={sx} y={600 - ck * 60} w={80} ay={1} op={Math.sin(ck * Math.PI) * 0.8} />}
        <div style={at(jx + 62 - lift * 50, 610 - lift * 80, {transform: `rotate(${-30 - lift * 40}deg)`})}><Emo n="fork-and-knife" s={56} /></div></React.Fragment>; }); })()}
    {JG && events(sl, f, 'score', 99999).slice(-1).map((q) => { const s = Object.values(q.v)[0] as number[]; const k = (f - q.fr) / FPS; if (k > (q.l.end - q.l.start) / FPS + 1.2) return null;
      return (['IT', 'FR', 'JP'] as const).map((j, i) => { const kk = eout((k - 0.35 - i * 0.22) * 3); if (kk <= 0) return null; const [jx, jy] = JUD[j];
        return <div key={j} style={at(jx + 60, jy - 60 - kk * 90 + Math.sin(t * 3 + i) * 4, {width: 120, height: 170, transform: `rotate(${(i - 1) * 6 + 8}deg) scale(${back(kk)})`, transformOrigin: '50% 100%'})}>
          <Sp n="paddle" x={60} y={85} w={120} />
          <div style={at(8, 12, {width: 104, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center'})}><Txt s={70} c={s[i] >= 8 ? '#2b8a3e' : s[i] <= 3 ? RED : INK} sw={0} style={{textShadow: 'none'}}>{s[i]}</Txt></div></div>; }); })}
    {has('spot') && [0, 1, 2].map((k) => <div key={'sp' + k} style={at(100 + k * 700, -260, {width: 380, height: 1500, background: 'linear-gradient(rgba(255,250,200,.22), rgba(255,250,200,0))', transform: `rotate(${Math.sin(t * 0.6 + k * 2) * 20}deg)`, transformOrigin: 'top center', filter: 'blur(10px)'})} />)}
    {/* stations: counters in the foreground, everyone stands behind their own counter */}
    {ST && <div style={at(-200, 818, {width: 2320, height: 500, background: 'linear-gradient(#4a3b5e, #2a2038 40%, #17111f)', borderTop: `6px solid ${INK}`, boxShadow: 'inset 0 14px 0 rgba(255,255,255,.08)'})}>
      <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 3px, transparent 3px 160px)', opacity: 0.8}} /></div>}
    {ST && stations.map((v, k) => { const w = (p.sw || 270) - 14; const x0 = v.x - w / 2; const col = COLS[(CAST.indexOf(v.c) + 2) % 8]; const d = dish[v.c]; const bu = burn.has(v.c); const px = v.x + (p.panx ?? 74), py = 700;
      const fl = flares.find((q) => [].concat(q.v).includes(v.c as never)); const flk = fl ? cl(1 - (f - fl.fr) / 120) : 0;
      return <React.Fragment key={'st' + v.c}>
        {(() => { const SW = w + 16, SH = SW * 0.66, sx0 = v.x - SW / 2, sy0 = 676; const spr = ['st_red', 'st_blue', 'st_yellow', 'st_green'][(CAST.indexOf(v.c) + 4) % 4];
          return <><div style={at(sx0 + 10, sy0 + SH - 16, {width: SW - 20, height: 34, borderRadius: '50%', background: 'rgba(0,0,0,.35)', filter: 'blur(4px)'})} />
            <Img src={staticFile(`props/${spr}.png`)} style={at(sx0, sy0, {width: SW, height: SH})} />
            <div style={at(v.x - SW * 0.1, sy0 + SH * 0.43, {width: SW * 0.2, height: SH * 0.3, borderRadius: 6, background: bu ? `rgba(255,${90 + Math.sin(t * 20) * 40},0,.75)` : `rgba(255,150,60,${0.22 + Math.sin(t * 3 + k) * 0.08})`, mixBlendMode: 'screen'})} />
            <div style={at(v.x - Math.min(w - 30, 230) / 2, sy0 + SH - 30, {width: Math.min(w - 30, 230), height: 50, background: '#fff', border: `5px solid ${INK}`, borderRadius: 14, display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px', boxShadow: '0 5px 0 rgba(0,0,0,.25)'})}><FlagDot c={v.c} s={36} /><div style={{fontFamily: LIL, fontSize: 24, color: INK, whiteSpace: 'nowrap', overflow: 'hidden'}}>{nameOf(v.c)}</div></div></>; })()}
        {board[v.c] && (() => { const bl = boardFr[v.c] ?? sc.start; const ck = (f - bl) / FPS; const chopping = ck < 3.2; const beat = chopping ? Math.abs(Math.sin(ck * Math.PI * 3.2)) : 0; const bx = v.x - w / 2 + 62;
          return <><Sp n="board" x={bx} y={686 - beat * 3} w={128} />
            <div style={at(bx - 30, 628 - beat * 6, {transform: `scaleY(${1 - beat * 0.06})`})}><Emo n={board[v.c]} s={56} /></div>
            {chopping && [0, 1, 2, 3].map((i) => { const ph = (ck * 1.6 + i * 0.25) % 1; return <div key={i} style={at(bx - 10 + (i - 1.5) * 22 * (0.4 + ph), 660 - Math.sin(ph * Math.PI) * 46, {opacity: 1 - ph, transform: `rotate(${ph * 300 + i * 50}deg) scale(${0.32 + 0.1 * (i % 2)})`})}><Emo n={board[v.c]} s={56} /></div>; })}
            {chopping && <Sp n="knife" x={bx + 26} y={676 - beat * 22} w={58} ax={0.15} ay={0.85} rot={-30 + beat * 26} />}</>; })()}
        {(bu || flk > 0) && <Sp n="fire" x={px} y={668 - flk * 40} w={150 + flk * 170 + (bu ? 40 + Math.sin(t * 9) * 10 : 0)} ay={0.85} op={bu ? 0.9 : cl(flk * 1.6)} style={{transform: `scaleY(${1 + Math.sin(t * 14 + k) * 0.06})`}} />}
        {!p.nofire && <><Flame x={px} y={706} s={30} t={t} seed={k * 1.7} big={bu ? 1.4 : flk * 2.5} /><Flame x={px - 34} y={706} s={22} t={t + 0.3} seed={k * 2.3} big={bu ? 1.2 : flk * 2} /><Flame x={px + 34} y={706} s={22} t={t + 0.6} seed={k * 3.1} big={bu ? 1.2 : flk * 2} /></>}
        {plate[v.c] ? (() => { const pf = plateFr[v.c] ?? sc.start; const pk = cl((f - pf - 6) / 34); const ex = lerp(px - 110, px, eout(pk)), ey = lerp(py - 60, py - 80, pk) - Math.sin(pk * Math.PI) * 140;
            return <><Sp n="plate" x={px} y={py} w={180} /><div style={at(ex - 46, ey, {transform: `rotate(${(1 - pk) * -200}deg) scale(${0.8 + 0.2 * pk})`})}><Emo n={plate[v.c]} s={92} /></div>
              {pk >= 1 && f - pf < 110 && <Sp n="sparkles" x={px + 50} y={py - 90} w={90} op={cl(1 - (f - pf - 40) / 70)} rot={(f - pf) * 2} />}
              {pk < 1 && <Cookware c={v.c} x={px - 110} y={py - 6} t={t} seed={k} burn={bu} tossK={0} busy={false} />}</>; })()
          : <Cookware c={v.c} x={px} y={py - 6} dish={d} t={t} seed={k} burn={bu} tossK={tossK(v.c)} busy={!!d && !(cur && cur.spk === v.c)} />}
        {d && !plate[v.c] && !bu && [0, 1].map((i) => { const ph = (t * 0.5 + i * 0.5 + k * 0.13) % 1; return <Sp key={'stm' + i} n="steam" x={px + (isPot(v.c) ? 0 : -14) + Math.sin(t * 1.5 + i * 3) * 10} y={py - (isPot(v.c) ? 140 : 90) - ph * 150} w={70 + ph * 40} ay={1} op={Math.sin(ph * Math.PI) * 0.75} />; })}
        {d && !plate[v.c] && bu && [0, 1, 2].map((i) => { const ph = (t * 0.45 + i / 3 + k * 0.1) % 1; return <Sp key={'smk' + i} n="smoke" x={px + Math.sin(t + i * 2) * 30 * ph} y={py - 90 - ph * 380} w={110 + ph * 160} op={Math.sin(ph * Math.PI) * 0.9} rot={ph * 40} />; })}
        {drops.filter((q) => q.v[v.c]).flatMap((q) => [].concat(q.v[v.c]).map((em: string, i: number) => { const kk = (f - q.fr - i * 16) / 34; if (kk < 0 || kk > 1.15) return null;
          return <React.Fragment key={q.fr + em + i}><div style={at(px - 30 + (i % 2 ? 16 : -16) * (1 - kk), py - 420 + eio(kk) * 340, {transform: `rotate(${kk * 300}deg) scale(${kk > 1 ? 1 - (kk - 1) * 6 : 1})`})}><Emo n={em} s={60} /></div>
            {kk > 0.92 && <Sp n="splash" x={px - 8} y={py - (isPot(v.c) ? 110 : 52)} w={60 + (kk - 0.92) * 400} op={cl(1 - (kk - 0.92) * 4.5)} />}</React.Fragment>; }))}
      </React.Fragment>; })}
    {grabs.flatMap((q) => Object.entries(q.v).map(([c, em]) => { const b = balls.find((z) => z.c.c === c); if (!b) return null; const kk = (f - q.fr - 10) / 40; if (kk < 0 || kk > 1) return null;
      const sx0 = b.c.x + (hash(c) > 0.5 ? 260 : -260), sy0 = 420; const tx = bgk === 'k_market' ? b.x + b.r * 0.95 : b.x + b.r * 0.6, ty = bgk === 'k_market' ? b.y - b.r * 0.2 : b.y - 20;
      return <div key={c + q.fr} style={at(lerp(sx0, tx, kk) - 35, lerp(sy0, ty, kk) - Math.sin(kk * Math.PI) * 160 - 35, {transform: `rotate(${kk * 360}deg)`})}><Emo n={em as string} s={70} /></div>; }))}
    {props.filter(({q}) => q[5]).map(({q, fr}, i) => <PropE key={'f' + i} q={q} t={t} k={(f - fr) / 20} />)}
  </div>;
  // ----- overlays in screen space
  const pops = sl.filter((l) => l.o.pop && f >= l.start && f < l.end + 30);
  const signL = [...sl].reverse().find((l) => l.o.sign && l.start <= f); const sign = signL && f <= Math.max(signL.end, signL.start + 240) ? {v: signL.o.sign, fr: signL.start} : null;
  const stamp = cur && cur.o.stamp ? {v: cur.o.stamp, fr: cur.start} : null;
  let bubble: any = null;
  if (cur && cur.spk !== 'N' && f < cur.end + 6) {
    const k = (f - cur.start) / FPS;
    if (cur.spk === 'ALL' || !spkC) bubble = <Bubble x={960} y={cur.spk === 'ALL' ? 400 : 360} spk={cur.spk} text={cur.text} k={k} big={cur.spk === 'ALL'} tail={false} />;
    else { const b = balls.find((q) => q.c.c === cur.spk)!; const s = W2S(b.x, b.y - b.r * 1.15 - 10); bubble = <Bubble x={cl(s.x, 140, 1780)} y={cl(s.y, sign ? 500 : 340, 860)} spk={cur.spk} text={cur.text} k={k} />; }
  }
  const outs = visible.filter((c) => c.outk > 0);
  const lt = cur && cur.o.lt ? cur : null;
  const sb = events(sl, f, 'score', 99999).slice(-1)[0];
  const showSB = sb && f < sb.l.end + 50;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2b2140'}}>
    {world}
    {has('steam') && <Puffs x={960} y={1150} t={t} n={6} col="#fff" op={0.12} rise={700} size={120} seed={7} />}
    {/* v3: ambient life in every set: drifting light motes + slow light sweep, so no frame is ever static */}
    {Array.from({length: 18}, (_, i) => { const r1 = hash('m' + i + sc.i), r2 = hash(i + 'n' + sc.i); const ph = (t * (0.05 + r2 * 0.06) + r1) % 1;
      return <div key={'mt' + i} style={at((r1 * 1920 + Math.sin(t * 0.7 + i) * 40), 1080 - ph * 1180, {width: 6 + r2 * 8, height: 6 + r2 * 8, borderRadius: '50%', background: 'rgba(255,240,200,.75)', opacity: Math.sin(ph * Math.PI) * 0.55, filter: 'blur(1px)'})} />; })}
    <div style={at(-600 + ((t * 90 + sc.i * 300) % 3200), -200, {width: 260, height: 1600, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.07), rgba(255,255,255,0))', transform: 'rotate(18deg)'})} />
    {has('confetti') && Array.from({length: 40}, (_, i) => { const r1 = hash('cf' + i), r2 = hash(i + 'cg'); return <div key={i} style={at((r1 * 1980 + Math.sin(t * 2 + i) * 40) % 1980, ((t * (180 + r2 * 120) + r2 * 1200) % 1250) - 120, {width: 18, height: 10, background: COLS[i % 8], transform: `rotate(${t * 200 + i * 40}deg)`})} />; })}
    {has('dark') && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 60%, rgba(5,5,25,.2), rgba(5,5,25,.78) 75%)'}} />}
    {has('vignette') && <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 42%, rgba(10,0,30,.55))'}} />}
    {has('redalert') && <AbsoluteFill style={{boxShadow: `inset 0 0 ${120 + Math.sin(t * 8) * 40}px rgba(255,30,30,.55)`}} />}
    {pops.map((l, i) => { const [c, e] = String(l.o.pop).split(':'); const b = balls.find((q) => q.c.c === c); if (!b) return null; const s = W2S(b.x, b.y - b.r * 1.5); const k = (f - l.start) / 18;
      return <div key={i} style={at(s.x - 55, s.y - 110, {transform: `scale(${back(k)}) translateY(${Math.sin(t * 5) * 6}px)`})}><Emo n={e} s={110} /></div>; })}
    {outs.map((c, i) => { const b = balls.find((q) => q.c.c === c.c)!; const s = W2S(b.x, b.y); const fade = c.outk > 2.6 ? cl(1 - (c.outk - 2.6) * 1.5) : 1; if (fade <= 0) return null;
      return <div key={c.c} style={at(s.x - 230, s.y - 70 - (i % 2) * 130, {width: 460, textAlign: 'center', transform: `rotate(${i % 2 ? 8 : -12}deg) scale(${c.outk < 1 ? 2.6 - 1.6 * eout(c.outk) : 1})`, opacity: cl(c.outk * 3) * fade})}>
        <div style={{display: 'inline-block', border: `8px solid ${RED}`, borderRadius: 16, padding: '2px 16px', background: 'rgba(255,255,255,.88)'}}><Txt s={c.outw.length > 11 ? 50 : 62} c={RED} sw={4} st="#7a0f0f">{c.outw}</Txt></div></div>; })}
    {sign && sign.v && (() => { const k = (f - sign.fr) / 22; const txt = String(sign.v); return <div style={at(0, 150, {width: 1920, display: 'flex', justifyContent: 'center'})}><div style={{transform: `scale(${back(k)}) rotate(${Math.sin(t * 2.4) * 2}deg)`, background: (signL?.o.signc) || '#fff', border: `8px solid ${INK}`, borderRadius: 26, padding: '10px 34px', boxShadow: '0 10px 0 rgba(0,0,0,.3)', display: 'flex', alignItems: 'center', gap: 16}}>
      {(signL?.o.signe) && <Emo n={signL!.o.signe} s={86} />}<Txt s={txt.length > 22 ? 60 : 78} c={(signL?.o.signc) ? '#fff' : RED} sw={7}>{txt}</Txt></div></div>; })()}
    {stamp && (() => { const k = (f - stamp.fr) / 14; return <div style={at(0, JG ? 110 : 330, {width: 1920, textAlign: 'center', transform: `rotate(-6deg) scale(${k < 1 ? 2.4 - 1.4 * eout(k) : 1})`, opacity: cl(k * 2)})}><Txt s={140} c={YEL} sw={14}>{stamp.v}</Txt></div>; })()}
    {p.word && (() => { const k = lf / 12; return <div style={at(0, p.wordy ?? 70, {width: 1920, textAlign: 'center', transform: `scale(${k < 1 ? 2.2 - 1.2 * eout(k) : 1 + (lf - 12) * 0.0015}) rotate(-4deg)`})}><Txt s={150} c={YEL} sw={15}>{p.word}</Txt></div>; })()}
    {p.hud && <LiveBug p={p} t={t} />}
    {p.hud && !p.noroster && <Roster f={f} />}
    <Timer sl={sl} f={f} t={t} />
    {lt && <LowerThird c={lt.spk} text={lt.o.lt} k={(f - lt.start) / FPS} />}
    {showSB && (() => { const [c, s] = Object.entries(sb.v)[0] as [string, number[]]; return <ScoreBoard c={c} s={s} k={(f - sb.fr) / FPS} />; })()}
    {bubble}
    {lat('flash') && f - lat('flash')!.fr < 14 && <AbsoluteFill style={{background: '#fff', opacity: 0.85 * (1 - (f - lat('flash')!.fr) / 14)}} />}
    {p.word && <AbsoluteFill style={{background: '#fff', opacity: cl(1 - lf / 6) * 0.8}} />}
  </AbsoluteFill>;
};
const PropE: React.FC<{q: any[]; t: number; k: number}> = ({q, t, k}) => {
  const [n, x, y, s = 110, anim] = q; let dy = 0, rot = 0, sc = back(k * 1.5);
  if (anim === 'bob') dy = Math.sin(t * 2 + x) * 10; if (anim === 'spin') rot = t * 90; if (anim === 'sway') rot = Math.sin(t * 1.4 + x) * 8;
  if (anim === 'shake') rot = Math.sin(t * 30) * 6; if (anim === 'pulse') sc *= 1 + Math.sin(t * 6) * 0.06; if (anim === 'flicker') sc *= 1 + Math.sin(t * 17) * 0.05 + Math.sin(t * 23) * 0.04;
  if (anim === 'fly') { dy = -Math.sin(cl(k / 3) * Math.PI) * 300; rot = k * 120; }
  if (SPRITE.has(n)) return <div style={at(x - s / 2, y - s / 2 + dy, {width: s, height: s, transform: `scale(${sc}) rotate(${rot}deg)`})}><Sp n={n} x={s / 2} y={s / 2} w={s / Math.max(1, SPA[n])} /></div>;
  return <div style={at(x - s / 2, y - s / 2 + dy, {transform: `scale(${sc}) rotate(${rot}deg)`})}><Emo n={n} s={s} /></div>;
};

// ---------- audience of countryballs (procedural bleachers so nobody floats)
const AUD = ['CA', 'CN', 'NL', 'SE', 'PT', 'CH', 'MA', 'NG', 'TH', 'VN', 'SA', 'CL', 'PE', 'MY', 'SG', 'FI', 'EC', 'UY', 'CU', 'VE', 'PY', 'BO', 'CR', 'PA', 'DO'];
// v3: audience sits in the real seats of a Google Flow grandstand (seat positions measured on the image)
const SEATS: [number, number, number[]][] = [
  [343, 417, [228, 299, 370, 444, 511, 583, 653, 723, 793, 866, 935, 1003, 1077, 1147, 1207]],
  [418, 496, [198, 274, 349, 425, 498, 575, 651, 725, 801, 876, 952, 1027, 1098, 1177]],
  [499, 583, [104, 182, 260, 337, 415, 491, 571, 649, 728, 806, 886, 961, 1039, 1116, 1194, 1271]],
  [585, 680, [63, 145, 231, 314, 397, 478, 562, 646, 732, 815, 900, 983, 1064, 1147, 1232, 1312]]];
const Audience: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS, p = sc.p, mood = p.aud || 'cheer';
  const z = 1.04 + lf / FPS * 0.025 + (mood === 'gasp' ? eout(lf / 20) * 0.06 : 0);
  const KX = 2200 / 1376, KY = 1238 / 768; let n = 0;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1b1430'}}>
    <div style={{position: 'absolute', width: 1920, height: 1080, transform: `scale(${z}) translateX(${Math.sin(t * 0.4) * 16}px)`, transformOrigin: '50% 55%'}}>
      <Img src={staticFile('bg/k_stands.jpg')} style={at(-140, -80, {width: 2200, height: 1238})} />
      {SEATS.map(([top, bot, xs], ri) => xs.map((sx, i) => { const k = n++; const c = AUD[(k * 7 + ri * 3) % AUD.length]; if (hash(c + k) < 0.12) return null;
        const r = (bot - top) * KY * 0.5; const x = -140 + sx * KX, y = -80 + bot * KY - r * 0.95; const ph = hash(c + ri) * 6; const sp = 0.8 + hash(c + 'sp' + ri) * 0.6;
        const jump = mood === 'cheer' ? Math.max(0, Math.sin(t * 6 * sp + ph)) * r * 0.5 : mood === 'laugh' ? Math.abs(Math.sin(t * 10 * sp + ph)) * r * 0.16 : mood === 'gasp' ? (lf < 24 ? Math.sin(lf / 24 * Math.PI) * r * (0.3 + hash(c) * 0.5) : 0) : 0;
        const e: Expr = mood === 'cheer' ? (i % 3 ? 'happy' : 'laugh') : mood === 'laugh' ? 'laugh' : mood === 'gasp' ? (i % 4 ? 'shock' : 'scared') : mood === 'boo' ? 'angry' : 'scared';
        return <BallC key={'a' + k} c={c} x={x + Math.sin(t * 1.3 * sp + ph) * r * 0.06} y={y - jump} r={r} e={e} f={f + i * 17} look={Math.sin(i + t * 0.5 * sp) * 0.5} rot={mood === 'laugh' ? Math.sin(t * 9 * sp + ph) * 10 : Math.sin(t * 2 * sp + ph) * 5} acc={[]} />; }))}
      {mood === 'cheer' && Array.from({length: 30}, (_, i) => { const r1 = hash('ac' + i), r2 = hash(i + 'ad'); return <div key={i} style={at((r1 * 1980) % 1980, ((t * (200 + r2 * 120) + r2 * 1200) % 1250) - 120, {width: 18, height: 10, background: COLS[i % 8], transform: `rotate(${t * 200 + i * 40}deg)`})} />; })}
    </div>
    <div style={at(0, 60, {width: 1920, textAlign: 'center', transform: `scale(${back(lf / 12)}) rotate(-3deg)`})}><Txt s={92} c={YEL} sw={10}>{p.word || ({cheer: 'THE CROWD GOES WILD', laugh: 'HA HA HA!', gasp: 'GASP!', boo: 'BOOOO!'} as any)[mood]}</Txt></div>
  </AbsoluteFill>;
};

// ---------- show logo, judge cards, lineup, cards, facts, question
const TitleBG: React.FC<{t: number; tint: string; op?: number}> = ({t, tint, op = 0.35}) => <>
  <Img src={staticFile('bg/k_title.jpg')} style={at(-140, -80, {width: 2200, height: 1238, transform: `scale(${1.02 + Math.sin(t * 0.3) * 0.015}) rotate(${Math.sin(t * 0.2) * 0.4}deg)`})} />
  <AbsoluteFill style={{background: tint, opacity: op, mixBlendMode: 'multiply'}} />
  {Array.from({length: 22}, (_, i) => { const r1 = hash('tb' + i), r2 = hash(i + 'tc'); const ph = (t * (0.25 + r2 * 0.3) + r1) % 1; return <div key={'tb' + i} style={at(r1 * 1920, 1080 - ph * 1150, {opacity: Math.sin(ph * Math.PI) * 0.9, transform: `rotate(${t * 60 + i * 30}deg)`})}><Emo n="sparkles" s={26 + r2 * 26} /></div>; })}
</>;
const Logo: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS;
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #7048e8, #3b1d8f 55%, #140b2e)', overflow: 'hidden'}}><TitleBG t={t} tint={'#5f3dc4'} />
    <div style={at(960 - 1400, 540 - 1400, {width: 2800, height: 2800, background: 'repeating-conic-gradient(rgba(255,255,255,.09) 0 10deg, transparent 10deg 20deg)', transform: `rotate(${t * 14}deg)`})} />
    {Array.from({length: 10}, (_, i) => { const a = i / 10 * Math.PI * 2 + t * 0.6; const R = 640 + Math.sin(t + i) * 30; const ems = ['shallow-pan-of-food', 'taco', 'sushi', 'pizza', 'hamburger', 'curry-rice', 'cut-of-meat', 'pot-of-food', 'hot-dog', 'poultry-leg'];
      return <div key={i} style={at(960 + Math.cos(a) * R - 60, 520 + Math.sin(a) * R * 0.52 - 60, {transform: `scale(${back((lf - i * 3) / 16)}) rotate(${Math.sin(t * 2 + i) * 15}deg)`})}><div style={{width: 120, height: 120, borderRadius: 60, background: '#fff', border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Emo n={ems[i]} s={84} /></div></div>; })}
    <div style={at(960 - 120, 150, {transform: `scale(${back(lf / 14)}) rotate(${Math.sin(t * 3) * 6}deg)`})}><Emo n="cooking" s={240} /></div>
    <div style={at(0, 400, {width: 1920, textAlign: 'center', transform: `scale(${back((lf - 8) / 16)})`})}><Txt s={110} sw={12}>THE WORLD</Txt></div>
    <div style={at(0, 500, {width: 1920, textAlign: 'center', transform: `scale(${back((lf - 16) / 16)}) rotate(-2deg)`})}><Txt s={190} c={YEL} sw={17}>KITCHEN</Txt></div>
    <div style={at(0, 760, {width: 1920, display: 'flex', justifyContent: 'center', gap: 22, opacity: cl((lf - 34) / 10)})}>
      {['14 CHEFS', '3 JUDGES', '1 TROPHY'].map((s, i) => <div key={s} style={{background: COLS[i * 2], border: `6px solid ${INK}`, borderRadius: 20, padding: '6px 24px', transform: `translateY(${(1 - eout((lf - 34 - i * 6) / 14)) * 80}px)`}}><Txt s={54} sw={6}>{s}</Txt></div>)}
    </div>
    {Array.from({length: 24}, (_, i) => { const r1 = hash('lg' + i); const ph = (t * 0.7 + r1) % 1; return <div key={i} style={at(r1 * 1920, 1080 - ph * 1150, {opacity: Math.sin(ph * Math.PI)})}><Emo n="sparkles" s={34 + r1 * 30} /></div>; })}
  </AbsoluteFill>;
};
const JCard: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS, p = sc.p; const col = p.col || '#1c7ed6';
  return <AbsoluteFill style={{background: `linear-gradient(120deg, ${col}, #1b1430 75%)`, overflow: 'hidden'}}><TitleBG t={t} tint={col} />
    {Array.from({length: 12}, (_, i) => <div key={i} style={at(-200 + i * 200 + (lf * 3) % 200, -100, {width: 70, height: 1400, background: 'rgba(255,255,255,.05)', transform: 'rotate(20deg)'})} />)}
    <div style={at(250, 845, {width: 420, height: 60, borderRadius: '50%', background: 'rgba(0,0,0,.4)', filter: 'blur(4px)'})} />
    <div style={at(460 - 300, -100, {width: 600, height: 900, background: 'linear-gradient(rgba(255,250,200,.35), rgba(255,250,200,0))', clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)'})} />
    <BallC c={p.c} x={460} y={660 - Math.abs(Math.sin(t * 2.2)) * 14 + (1 - eout(lf / 18)) * 300} r={200} e={(lf > 90 ? p.e2 : p.e) || 'smug'} f={f} look={0.4} rot={Math.sin(t * 1.5) * 4} acc={accOf(p.c)} />
    <div style={at(800 + (1 - eout((lf - 6) / 18)) * 1200, 120, {width: 1060})}>
      <div style={{display: 'inline-block', background: RED, border: `6px solid ${INK}`, borderRadius: 16, padding: '4px 22px'}}><Txt s={44} sw={5}>{p.role}</Txt></div>
      <Txt s={140} c={YEL} sw={13} style={{marginTop: 10}}>{p.name}</Txt>
      <div style={{marginTop: 18, background: '#fff', border: `7px solid ${INK}`, borderRadius: 26, padding: '18px 28px', boxShadow: '0 10px 0 rgba(0,0,0,.3)'}}>
        {p.stats.map(([lab, v, txt]: [string, number, string], i: number) => { const k = eout((lf - 20 - i * 10) / 30);
          return <div key={lab} style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12}}>
            <div style={{width: 340, fontFamily: LIL, fontSize: 44, color: INK}}>{lab}</div>
            <div style={{flex: 1, height: 46, background: '#e9ecef', border: `5px solid ${INK}`, borderRadius: 19, overflow: 'hidden'}}><div style={{width: `${v * k}%`, height: '100%', background: v > 90 ? RED : '#40c057'}} /></div>
            <div style={{width: 170, fontFamily: LIL, fontSize: 44, color: v > 90 ? RED : INK, textAlign: 'right'}}>{txt}</div></div>; })}
        <div style={{fontFamily: FRE, fontWeight: 700, fontSize: 42, color: '#495057', marginTop: 8, opacity: cl((lf - 60) / 14)}}>“{p.quote}”</div>
      </div></div>
  </AbsoluteFill>;
};
const Lineup: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS, items: [string, string, string][] = sc.p.items;
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, #ff922b, #d9480f 55%, #5c1a0b)', overflow: 'hidden'}}><TitleBG t={t} tint={'#d9480f'} />
    <div style={at(0, 34, {width: 1920, textAlign: 'center', transform: `scale(${back(lf / 14)})`})}><Txt s={84} sw={9}>{sc.p.title || 'TONIGHT\'S CHEFS'}</Txt></div>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + lf / FPS * 0.012})`}}>
    {items.map(([c, em, dish], i) => { const col = i % 7, row = Math.floor(i / 7); const x = 140 + col * 250, y = 190 + row * 430; const k = (lf - 8 - i * 7) / 16;
      return <div key={c} style={at(x - 115, y + (1 - eout(k)) * 500, {width: 230, height: 400, opacity: cl(k * 3)})}>
        <div style={{width: 230, height: 400, background: '#fff', border: `7px solid ${INK}`, borderRadius: 26, boxShadow: '0 10px 0 rgba(0,0,0,.3)', overflow: 'hidden', position: 'relative'}}>
          <div style={{height: 190, background: COLS[i % 8], borderBottom: `6px solid ${INK}`}} />
          <div style={at(115 - 9 - 2 * 70 * 0 - 0, 0)} />
          <div style={at(0, 214, {width: 216, textAlign: 'center'})}><Txt s={36} c={INK} sw={0} style={{textShadow: 'none'}}>{nameOf(c)}</Txt></div>
          <div style={at(56, 258)}><Emo n={em} s={100} /></div>
          <div style={at(0, 352, {width: 216, textAlign: 'center', fontFamily: FRE, fontWeight: 700, fontSize: 24, color: '#495057'})}>{dish}</div>
        </div>
        <BallC c={c} x={115} y={112 - Math.abs(Math.sin(t * pp(c).bf * 1.4 + pp(c).ph)) * 12} r={70} e={i % 3 === 0 ? 'happy' : i % 3 === 1 ? 'smug' : 'proud'} f={f} look={Math.sin(t + i) * 0.5} rot={Math.sin(t * 2 + i) * 5} />
      </div>; })}
    </div>
  </AbsoluteFill>;
};
const Card: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS, p = sc.p, col = COLS[(p.col ?? 0) % 8];
  const k = back(lf / 22), out = cl((lf - (sc.end - sc.start - 10)) / 10);
  const alive = CAST.filter((c) => !isOut(c, sc.start));
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, ${col}, ${col}cc 50%, #2b2140 140%)`, overflow: 'hidden'}}><TitleBG t={t} tint={col} />
    <div style={at(960 - 1400, 400 - 1400, {width: 2800, height: 2800, background: 'repeating-conic-gradient(rgba(255,255,255,.12) 0 9deg, transparent 9deg 18deg)', transform: `rotate(${t * 18}deg)`})} />
    <div style={at(510, 110, {width: 900, height: 560, transform: `perspective(1600px) rotateX(${(1 - k) * 80}deg) translateY(${out * -900}px)`, transformOrigin: 'top center'})}>
      <div style={{width: 900, height: 560, background: '#fff', border: `10px solid ${INK}`, borderRadius: 40, boxShadow: '0 20px 0 rgba(0,0,0,.3)', overflow: 'hidden'}}>
        <div style={{height: 130, background: RED, borderBottom: `10px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18}}>{p.emoji && <Emo n={p.emoji} s={84} />}<Txt s={78} sw={8}>{p.label}</Txt></div>
        <div style={{textAlign: 'center', marginTop: 46, padding: '0 30px'}}><Txt s={p.title.length > 18 ? 92 : p.title.length > 12 ? 112 : 140} c={INK} sw={0} style={{textShadow: 'none'}}>{p.title}</Txt></div>
        {p.sub && <div style={{textAlign: 'center', marginTop: 18}}><Txt s={50} c={ORA} sw={6}>{p.sub}</Txt></div>}
      </div>
    </div>
    <div style={at(0, 860, {width: 1920, height: 300, background: 'rgba(40,20,60,.35)', borderTop: `8px solid ${INK}`})} />
    {alive.map((c, i) => { const P0 = pp(c); const w = Math.min(150, 1800 / alive.length); const hop = Math.abs(Math.sin(t * P0.bf * 1.6 + P0.ph)) * 26 * P0.hop; const r = 56;
      return <React.Fragment key={c}><div style={at(960 + (i - (alive.length - 1) / 2) * w - r * 0.8, 852, {width: r * 1.6, height: 18, borderRadius: '50%', background: 'rgba(0,0,0,.35)'})} />
        <BallC c={c} x={960 + (i - (alive.length - 1) / 2) * w} y={862 - r - hop - (1 - eout((lf - i * 3) / 20)) * 400} r={r} e={i % 3 === 0 ? 'happy' : (p.mood || 'normal')} f={f} look={Math.sin(t + i)} rot={Math.sin(t * 2 + i) * 6} /></React.Fragment>; })}
  </AbsoluteFill>;
};
const Fact: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS; const p = sc.p;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2b2140'}}>
    <Img src={staticFile(`bg/${p.img}.jpg`)} style={{width: 1920, height: 1080, transform: `scale(${1.12 + lf / FPS * 0.012})`, filter: 'blur(14px) saturate(1.2) brightness(.6)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 30%, rgba(43,33,64,.65))'}} />
    <div style={at(160, 210, {width: 1600, height: 600, transform: `scale(${back(lf / 24)}) rotate(${Math.sin(t * 0.8) * 0.6}deg)`})}>
      <div style={{width: 1600, height: 600, background: '#2b2140', border: `10px solid ${INK}`, borderRadius: 46, boxShadow: '0 18px 0 rgba(0,0,0,.35)'}} />
      <div style={at(46, 60, {width: 620, height: 470, borderRadius: 30, border: `8px solid ${INK}`, overflow: 'hidden', transform: `rotate(${Math.sin(t * 1.5) * 1.5}deg)`})}>
        <Img src={staticFile(`bg/${p.img}.jpg`)} style={{width: 840, height: 472, marginLeft: -110, transform: `scale(${1.05 + lf / FPS * 0.02})`}} /></div>
      <div style={at(540, 400, {width: 170, height: 170, borderRadius: 40, background: '#ffe8cc', border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${Math.sin(t * 2) * 8}deg) translateY(${Math.sin(t * 2.6) * 8}px)`})}><Emo n={p.icon || 'star'} s={120} /></div>
      <div style={at(730, 90, {width: 820})}>
        <Txt s={p.head.length > 26 ? 66 : p.head.length > 18 ? 78 : 92} c={YEL} sw={9}>{p.head}</Txt>
        <div style={{fontFamily: FRE, fontWeight: 700, fontSize: p.sub.length > 120 ? 36 : 40, color: '#fff', lineHeight: 1.22, marginTop: 22, opacity: cl((lf - 14) / 16)}}>{p.sub}</div>
      </div>
      <div style={at(1220, -60, {transform: `rotate(8deg) scale(${lf < 10 ? 2.4 - lf * 0.14 : 1})`, opacity: cl(lf / 8)})}>
        <div style={{background: RED, border: `8px solid ${INK}`, borderRadius: 18, padding: '8px 26px'}}><Txt s={60} sw={7}>REAL FACT ✔</Txt></div></div>
    </div>
  </AbsoluteFill>;
};
const Question: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS;
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, #ffd43b, #ff8a1f 60%, #c2255c)', overflow: 'hidden'}}><TitleBG t={t} tint={'#ff8a1f'} />
    <div style={at(0, 170, {width: 1920, textAlign: 'center', transform: `scale(${back(lf / 18)})`})}><Txt s={96} sw={10}>{sc.p.q1}</Txt><Txt s={120} c={YEL} sw={12}>{sc.p.q2}</Txt></div>
    <div style={at(0, 900, {width: 1920, height: 200, background: 'rgba(60,20,40,.35)', borderTop: `8px solid ${INK}`})} />
    {CAST.map((c, i) => { const P0 = pp(c); const w = 1760 / CAST.length; const r = Math.min(66, w * 0.45); const y = 900 - r - Math.abs(Math.sin(t * P0.bf * 1.4 + P0.ph)) * 30;
      return <BallC key={c} c={c} x={80 + (i + 0.5) * w} y={y} r={r} e={i % 2 ? 'smug' : 'shock'} f={f} look={0} rot={Math.sin(t * 3 + i) * 8} />; })}
    <div style={at(1720, 60, {transform: `rotate(${Math.sin(t * 6) * 15}deg)`})}><Emo n="red-question-mark" s={150} /></div>
  </AbsoluteFill>;
};
const FONTS = <style>{`@font-face{font-family:Lilita;src:url(${staticFile('lilita.woff2')})}@font-face{font-family:Fredoka;font-weight:600;src:url(${staticFile('fredoka600.woff2')})}@font-face{font-family:Fredoka;font-weight:700;src:url(${staticFile('fredoka700.woff2')})}`}</style>;
export const CookVideo: React.FC<{tl: any}> = ({tl}) => {
  setTL(tl);
  const f = useCurrentFrame(); const si = sceneAt(f), sc = SCENES[si], li = lineAt(f); const L = li >= 0 ? LINES[li] : null;
  const showCap = L && L.spk === 'N' && L.sc === si && f < L.end + 12 && sc.type === 'room';
  return <AbsoluteFill style={{background: '#2b2140'}}>{FONTS}
    {sc.type === 'room' && <Room sc={sc} f={f} li={li} />}
    {sc.type === 'aud' && <Audience sc={sc} f={f} />}
    {sc.type === 'logo' && <Logo sc={sc} f={f} />}
    {sc.type === 'jcard' && <JCard sc={sc} f={f} />}
    {sc.type === 'lineup' && <Lineup sc={sc} f={f} />}
    {sc.type === 'card' && <Card sc={sc} f={f} />}
    {sc.type === 'fact' && <Fact sc={sc} f={f} />}
    {sc.type === 'question' && <Question sc={sc} f={f} />}
    {showCap && <Caption text={L!.text} p={(f - L!.start) / Math.max(1, L!.end - L!.start)} k={(f - L!.start) / FPS} />}
  </AbsoluteFill>;
};
