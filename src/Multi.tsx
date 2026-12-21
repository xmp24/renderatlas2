// 106 "Every Country..." batch engine (School / Cruise / Cooking). Derived from the Rich House v2 sitcom engine.
// No voices: dialogue = comic bubbles, narrator = captions. One engine, three timelines.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Ball, Expr, FlagDot, INK} from './HospChars';
import {EMO} from './emoji';

const FPS = 60;
type Line = {i: number; spk: string; text: string; start: number; end: number; o: any; sc: number};
type Scene = {type: string; start: number; end: number; p: any; i: number};
let TL: any = null, LINES: Line[] = [], SCENES: Scene[] = [], CAST: string[] = [], NAMES: Record<string, string> = {}, ACC: Record<string, string[]> = {};
let SL: Record<number, Line[]> = {}, OUTS: {c: string; fr: number; w: string}[] = [], SCORES: {fr: number; s: Record<string, any>}[] = [];
export function setTL(t: any) {
  if (TL === t) return; TL = t; LINES = t.lines; SCENES = t.scenes; CAST = t.cast; NAMES = t.names; ACC = t.acc || {};
  SL = {}; for (const l of LINES) (SL[l.sc] = SL[l.sc] || []).push(l);
  OUTS = LINES.filter((l) => l.o.out).flatMap((l) => [].concat(l.o.out).map((c: string) => ({c, fr: l.start + 40, w: l.o.outw || 'ELIMINATED'})));
  SCORES = LINES.filter((l) => l.o.score).map((l) => ({fr: l.start + 20, s: l.o.score}));
}
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eout = (v: number) => 1 - Math.pow(1 - cl(v), 3);
const eio = (v: number) => { v = cl(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const back = (v: number) => { v = cl(v); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2); };
const hash = (s: string) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h / 9973; };
const LIL = 'Lilita'; const FRE = 'Fredoka'; const YEL = '#ffd23f', ORA = '#ff8a1f';
type PP = {bf: number; ba: number; sway: number; spd: number; r: number; acc: string[]; ph: number; hop: number; wob: number};
const P: Record<string, PP> = {
  US: {bf: 2.5, ba: 13, sway: 7, spd: 560, r: 1.08, acc: ['cap'], ph: 0.1, hop: 1.35, wob: 3},
  UK: {bf: 1.1, ba: 3.5, sway: 1.5, spd: 300, r: 0.97, acc: ['tophat'], ph: 1.7, hop: 0.55, wob: 0.5},
  DE: {bf: 0.9, ba: 2.5, sway: 0, spd: 360, r: 1.0, acc: [], ph: 2.9, hop: 0.45, wob: 0},
  FR: {bf: 1.4, ba: 5, sway: 9, spd: 250, r: 0.95, acc: ['beret'], ph: 0.6, hop: 0.8, wob: 4},
  IT: {bf: 2.1, ba: 9, sway: 11, spd: 430, r: 1.0, acc: [], ph: 3.7, hop: 1.0, wob: 5},
  JP: {bf: 3.1, ba: 5.5, sway: 2, spd: 480, r: 0.9, acc: ['headband'], ph: 4.4, hop: 1.1, wob: 1},
  CA: {bf: 1.7, ba: 7, sway: 4, spd: 380, r: 0.98, acc: ['toque'], ph: 5.2, hop: 0.9, wob: 2},
  AU: {bf: 1.3, ba: 10, sway: 13, spd: 330, r: 1.03, acc: ['akubra'], ph: 2.2, hop: 1.2, wob: 6},
  ES: {bf: 1.9, ba: 8, sway: 10, spd: 290, r: 0.97, acc: ['flower'], ph: 6.1, hop: 1.0, wob: 4},
  RU: {bf: 0.8, ba: 3, sway: 1, spd: 340, r: 1.1, acc: ['snowcap'], ph: 0.9, hop: 0.5, wob: 0.5},
  IN: {bf: 2.3, ba: 7, sway: 6, spd: 420, r: 1.0, acc: [], ph: 3.1, hop: 1.0, wob: 6},
  ID: {bf: 2.0, ba: 8, sway: 7, spd: 400, r: 0.97, acc: ['songkok'], ph: 4.9, hop: 1.0, wob: 3},
  BR: {bf: 2.8, ba: 12, sway: 12, spd: 520, r: 1.02, acc: [], ph: 5.7, hop: 1.3, wob: 7},
  MX: {bf: 2.0, ba: 9, sway: 8, spd: 380, r: 1.0, acc: ['sombrero'], ph: 1.3, hop: 1.05, wob: 4},
  AR: {bf: 1.6, ba: 6, sway: 8, spd: 360, r: 0.98, acc: ['scarfar'], ph: 2.6, hop: 0.9, wob: 3},
  FI: {bf: 0.7, ba: 2, sway: 1, spd: 300, r: 1.05, acc: [], ph: 1.9, hop: 0.4, wob: 0.5},
  CO: {bf: 2.4, ba: 10, sway: 10, spd: 450, r: 0.96, acc: ['strawhat'], ph: 3.4, hop: 1.1, wob: 5},
};
const pp = (c: string) => P[c] || P.DE;
const accOf = (c: string, extra: string[] = []) => [...(ACC[c] || pp(c).acc), ...extra];
const BR = 72;
const COLS = ['#ff6b6b', '#ffa94d', '#4dabf7', '#51cf66', '#845ef7', '#f06595', '#ffd43b', '#20c997'];
const Emo: React.FC<{n: string; s: number; style?: React.CSSProperties}> = ({n, s, style}) =>
  <svg width={s} height={s} viewBox="0 0 36 36" style={{overflow: 'visible', ...style}} dangerouslySetInnerHTML={{__html: EMO[n] || EMO.star || ''}} />;
const at = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});
const Txt: React.FC<{s: number; c?: string; st?: string; sw?: number; children: any; style?: React.CSSProperties; f?: string}> = ({s, c = '#fff', st = INK, sw, children, style, f = LIL}) =>
  <div style={{fontFamily: f, fontSize: s, color: c, WebkitTextStroke: `${sw ?? s * 0.09}px ${st}`, paintOrder: 'stroke fill', lineHeight: 1.05, textShadow: `0 ${s * 0.07}px 0 ${st}`, ...style}}>{children}</div>;

const lineAt = (f: number) => { let lo = 0, hi = LINES.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (LINES[m].start <= f) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
const sceneAt = (f: number) => { let lo = 0, hi = SCENES.length - 1, r = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (SCENES[m].start <= f) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
const sceneLines = (si: number) => SL[si] || [];
function latest(sl: Line[], f: number, k: string): {v: any; fr: number} | null { let r: any = null; for (const l of sl) if (l.start <= f && l.o[k] !== undefined) r = {v: l.o[k], fr: l.start}; return r; }
function collect(sl: Line[], f: number, k: string): {v: any; fr: number}[] { const r: any[] = []; for (const l of sl) if (l.start <= f && l.o[k] !== undefined) for (const v of (Array.isArray(l.o[k]) && typeof l.o[k][0] === 'string' && k === 'prop' ? [l.o[k]] : [].concat(l.o[k]))) r.push({v, fr: l.start}); return r; }
const isOut = (c: string, f: number) => OUTS.some((o) => o.c === c && o.fr <= f);
function scoreAt(f: number) { const s: Record<string, any> = {}; for (const x of SCORES) if (x.fr <= f) Object.assign(s, x.s); return s; }

// ---------- layout + walking
function slots(n: number, lay = 'row'): {x: number; y: number; s: number}[] {
  const out: {x: number; y: number; s: number}[] = [];
  if ((lay === 'row' || lay === 'tight') && n > 8) {
    const span = lay === 'tight' ? 980 : 1640;
    const nb = Math.ceil(n / 2), nf = n - nb, wb = Math.min(215, span / nb), wf = Math.min(215, span / nf);
    for (let k = 0; k < n; k++) { const b = k < nb; const j = b ? k : k - nb; const m = b ? nb : nf; const w = b ? wb : wf; out.push({x: 960 + (j - (m - 1) / 2) * w, y: b ? 690 : 838, s: b ? 0.86 : 1}); }
    return out;
  }
  if (lay === 'stations') { for (let k = 0; k < n; k++) { const w = Math.min(250, 1640 / n); out.push({x: 960 + (k - (n - 1) / 2) * w, y: 780, s: 0.95}); } return out; }
  for (let k = 0; k < n; k++) { const w = Math.min(205, 1600 / Math.max(1, n)); out.push({x: 960 + (k - (n - 1) / 2) * w, y: 800 + (k % 2) * 26, s: 1 - (k % 2 ? 0 : 0.05)}); }
  return out;
}
type Seat = {floor: number; row: number; grp: number; gx: number};
type CS = {c: string; x: number; y: number; s: number; vis: boolean; moving: number; dir: number; outk: number; outw: string; seat?: Seat; arr?: number};
type Furn = {kind: string; x: number; w: number; floor: number; s: number; row: number; c?: string};
const DISH: Record<string, string> = {IT: 'spaghetti', MX: 'taco', ID: 'cooked-rice', IN: 'curry-rice', UK: 'teapot', ES: 'shallow-pan-of-food', BR: 'meat-on-bone', AR: 'cut-of-meat', CO: 'hot-beverage', RU: 'pancakes', JP: 'bento-box', DE: 'pretzel', US: 'hamburger', AU: 'hot-dog'};
// seated layouts: rows from front (floor 1015) to back; every ball rests on a stool / chair / bench, tables drawn in front
const ROWS: Record<string, [number, number][]> = {lab: [[1012, 1.0], [800, 0.76]], desks: [[1012, 1.0], [872, 0.82], [762, 0.68]], cafe: [[1012, 1.0], [835, 0.78]], exam: [[1000, 1.22]]};
const SEATH: Record<string, number> = {lab: 128, desks: 98, cafe: 92, exam: 98};
const seatY = (kind: string, floor: number, S: number, rr: number) => kind === 'lab' ? floor - 119 * S - rr * 0.95 : kind === 'desks' ? floor - 197 * S - 0.45 * rr : kind === 'exam' ? floor - 175 * S - 0.45 * rr : floor - 100 * S - 0.45 * rr;
function layoutSeats(p: any, students: string[]): {pos: Record<string, {x: number; y: number; s: number; seat: Seat}>; furn: Furn[]} {
  const kind = p.furn, rows = ROWS[kind], cx0 = p.furnCx || 900, pos: any = {}, furn: Furn[] = [];
  const perRow: number[] = []; let left = students.length;
  const cap = kind === 'lab' ? [4, 6] : kind === 'desks' ? [5, 5, 6] : kind === 'cafe' ? [6, 8] : [4];
  for (let r = 0; r < rows.length; r++) { const n = r === rows.length - 1 ? left : Math.min(cap[r], left); perRow.push(n); left -= n; }
  let k = 0;
  perRow.forEach((n, r) => {
    const [floor, sc] = rows[r]; const S = sc * (p.furnS || 1); const h = SEATH[kind] * S;
    if (kind === 'lab') {
      const nb = Math.ceil(n / 2), sp = Math.min(560 * S, 1560 / nb);
      for (let b = 0; b < nb; b++) { const bx = cx0 + (b - (nb - 1) / 2) * sp; furn.push({kind: 'bench', x: bx, w: 460 * S, floor, s: S, row: r});
        for (let j = 0; j < 2 && k < students.length && b * 2 + j < n; j++) { const c = students[k++]; const x = bx + (j ? 1 : -1) * 84 * S; const rr = BR * pp(c).r * S; pos[c] = {x, y: seatY(kind, floor, S, rr), s: S, seat: {floor, row: r, grp: furn.length - 1, gx: bx}}; furn.push({kind: 'stool', x, w: 80 * S, floor, s: S, row: r}); } }
    } else if (kind === 'cafe') {
      const sp = Math.min(205 * S, 1560 / n); furn.push({kind: 'longtable', x: cx0, w: sp * n + 80 * S, floor, s: S, row: r});
      for (let j = 0; j < n; j++) { const c = students[k++]; const x = cx0 + (j - (n - 1) / 2) * sp; const rr = BR * pp(c).r * S; pos[c] = {x, y: seatY(kind, floor, S, rr), s: S, seat: {floor, row: r, grp: Math.floor(j / 2), gx: x}}; furn.push({kind: 'tray', x, w: 90 * S, floor, s: S, row: r, c}); }
    } else {
      const sp = Math.min((kind === 'exam' ? 420 : 285) * S, 1600 / n);
      for (let j = 0; j < n; j++) { const c = students[k++]; const x = cx0 + (j - (n - 1) / 2) * sp; const rr = BR * pp(c).r * S; pos[c] = {x, y: seatY(kind, floor, S, rr), s: S, seat: {floor, row: r, grp: j, gx: x}}; furn.push({kind: kind === 'exam' ? 'examdesk' : 'desk', x, w: (kind === 'exam' ? 300 : 230) * S, floor, s: S, row: r}); }
    }
  });
  return {pos, furn};
}
const WOOD = '#b8814f', WOOD2 = '#8a5a33', METAL = '#7b8794';
const PI = (n: string, x: number, y: number, w: number, h: number, extra: React.CSSProperties = {}) => <Img src={staticFile(`props/${n}.png`)} style={at(x, y, {width: w, height: h, ...extra})} />;
const FurnBack: React.FC<{u: Furn}> = ({u}) => {
  const S = u.s;
  if (u.kind === 'stool') return PI('stool', u.x - 40 * S, u.floor - 119 * S, 80 * S, 119 * S);
  if (u.kind === 'longtable') { const h = 92 * S; return <div style={at(u.x - u.w / 2 + 30 * S, u.floor - h)}>
    <div style={{width: u.w - 60 * S, height: 20 * S, background: '#339af0', border: `${4 * S}px solid ${INK}`, borderRadius: 6 * S}} />
    {Array.from({length: Math.max(2, Math.round(u.w / (300 * S)))}, (_, i) => <div key={i} style={at(((u.w - 90 * S) * i) / (Math.max(2, Math.round(u.w / (300 * S))) - 1), 18 * S, {width: 10 * S, height: h - 20 * S, background: METAL, border: `${3 * S}px solid ${INK}`})} />)}</div>; }
  return null;
};
const FurnFront: React.FC<{u: Furn; t: number; fl?: any}> = ({u, t, fl = {}}) => {
  const S = u.s;
  if (u.kind === 'bench') { const h = u.w * 0.328, top = u.floor - h; return <div style={at(u.x - u.w / 2, top)}>
    {PI('bench', 0, 0, u.w, h)}
    <div style={at(u.w * 0.5 - 24 * S, -50 * S)}><Emo n="test-tube" s={46 * S} style={{transform: `rotate(${Math.sin(t * 2 + u.x) * 4}deg)`}} /></div>
    <div style={at(u.w * 0.5 + 16 * S, -46 * S)}><Emo n="alembic" s={44 * S} /></div>
    {[0, 1, 2, 3].map((i) => { const q = ((t * 0.9 + i * 0.25 + u.x * 0.001) % 1); return <div key={i} style={at(u.w * 0.5 + 34 * S + Math.sin(q * 9 + i) * 6 * S, -48 * S - q * 70 * S, {width: 9 * S, height: 9 * S, borderRadius: '50%', border: `${2 * S}px solid ${INK}`, background: ['#ff8cc6', '#8ce99a', '#74c0fc', '#ffe066'][(i + Math.round(u.x)) % 4], opacity: 1 - q})} />; })}
    {fl.foam > 0 && Array.from({length: 9}, (_, i) => { const g = eout(cl(fl.foam * 1.3 - i * 0.06)); const rr2 = (40 + (i % 3) * 18) * S * g; return <div key={'f' + i} style={at(u.w * 0.5 - rr2 + Math.sin(i * 2.3) * u.w * 0.42, -rr2 * 1.2 - (i % 4) * 26 * S * g + Math.sin(t * 3 + i) * 3, {width: rr2 * 2, height: rr2 * 2, borderRadius: '50%', background: i % 2 ? '#ffd6ec' : '#fff', border: `${3 * S}px solid ${INK}`})} />; })}</div>; }
  if (u.kind === 'desk' || u.kind === 'examdesk') { const ex = u.kind === 'examdesk'; const h = u.w * (ex ? 0.584 : 0.858), top = u.floor - h; const pw = u.w * 0.3;
    const px = ((t * 22 + u.x) % 70) / 70;
    return <div style={at(u.x - u.w / 2, top)}>
    {PI(ex ? 'examdesk' : 'desk', 0, 0, u.w, h)}
    <div style={at(u.w * 0.5 - pw / 2, -10 * S, {width: pw, height: 16 * S, background: '#fff', border: `${3 * S}px solid ${INK}`, transform: 'rotate(-4deg)', overflow: 'hidden'})}>
      {fl.write ? Array.from({length: 3}, (_, i) => <div key={i} style={at(5 * S, (2 + i * 4) * S, {width: Math.max(0, Math.min(1, px * 3 - i)) * (pw - 14 * S), height: 2 * S, background: '#495057'})} />) : null}</div>
    {fl.write ? PI('pencil', u.w * 0.5 - pw / 2 + px * pw * 0.8, -46 * S + Math.abs(Math.sin(t * 14 + u.x)) * 6 * S, 44 * S, 44 * S, {transform: 'rotate(-80deg)'}) : PI('pencil', u.w * 0.68, -14 * S, 40 * S, 40 * S, {transform: 'rotate(-40deg)'})}
  </div>; }
  if (u.kind === 'tray') { const top = u.floor - 100 * S; const eat = fl.eat === u.c; return <div style={at(u.x - 50 * S, top - 44 * S)}>
    {PI('tray', 0, 0, 100 * S, 59 * S)}
    <div style={at(26 * S, -4 * S - (eat ? Math.abs(Math.sin(t * 9)) * 10 * S : 0), {transform: `scale(${eat ? 1 + Math.sin(t * 9) * 0.06 : 1})`})}><Emo n={DISH[u.c || 'US'] || 'green-salad'} s={48 * S} /></div>
    {[0, 1].map((i) => { const q = (t * 0.6 + i * 0.5) % 1; return <div key={i} style={at(46 * S + Math.sin(q * 6 + i) * 6 * S, -8 * S - q * 40 * S, {width: 10 * S, height: 10 * S, borderRadius: '50%', background: '#fff', opacity: 0.5 * (1 - q)})} />; })}</div>; }
  if (u.kind === 'longtable') return PI('ctable', u.x - u.w / 2, u.floor - 100 * S, u.w, 100 * S);
  return null;
};

function walk(c: string, f: number, x0: number, moves: [number, number][]) {
  let x = x0, moving = 0, dir = 1, arr = -999;
  for (const [fr, tx] of moves) {
    if (fr > f) break;
    const dist = tx - x, trav = pp(c).spd * (f - fr) / FPS;
    if (trav >= Math.abs(dist)) { arr = fr + Math.abs(dist) / pp(c).spd * FPS; x = tx; } else { x += Math.sign(dist) * trav; moving = 1; dir = Math.sign(dist) || 1; break; }
  }
  return {x, moving, dir, arr};
}
function castState(sc: Scene, f: number): CS[] {
  const p = sc.p, sl = sceneLines(sc.i);
  const cast: string[] = (p.cast || CAST).filter((c: string) => p.keep || !isOut(c, sc.start));
  const S = slots(cast.length, p.lay);
  const LS = p.furn ? layoutSeats(p, cast.filter((c) => !(p.pos && p.pos[c]))) : null;
  return cast.map((c, k) => {
    let x = S[k].x, y = S[k].y, s = S[k].s, vis = true, moving = 0, dir = 1, seat: Seat | undefined;
    if (LS && LS.pos[c]) { x = LS.pos[c].x; y = LS.pos[c].y; s = LS.pos[c].s; seat = LS.pos[c].seat; }
    if (p.pos && p.pos[c]) { x = p.pos[c][0]; y = p.pos[c][1]; s = p.pos[c][2] || s; }
    const mv: [number, number][] = [];
    let x0 = x;
    const el = sl.find((l) => (l.o.enter || []).includes(c) || (l.o.enterR || []).includes(c));
    if (el) { const fromR = (el.o.enterR || []).includes(c); const idx = (fromR ? el.o.enterR : el.o.enter).indexOf(c); const fr = el.start + 4 + idx * 14; if (f < fr) vis = false; x0 = fromR ? 2120 : -200; mv.push([fr, x]); }
    for (const l of sl) if (l.o.move && l.o.move[c] !== undefined) mv.push([l.start + 6, l.o.move[c]]);
    const ex = sl.find((l) => (l.o.exit || []).includes(c));
    if (ex) mv.push([ex.start + 20 + ex.o.exit.indexOf(c) * 10, ex.o.exitL ? -260 : 2180]);
    mv.sort((a, b) => a[0] - b[0]);
    let arr = -999;
    if (mv.length) { const w = walk(c, f, x0, mv); x = w.x; moving = w.moving; dir = w.dir; arr = w.arr; }
    if (x < -240 || x > 2160) vis = false;
    const ol = sl.find((l) => [].concat(l.o.out || []).includes(c as never)); let outk = 0, outw = '';
    if (ol && f >= ol.start + 20) { outk = (f - ol.start - 20) / 40; outw = ol.o.outw || 'ELIMINATED'; if (f > ol.end + 50) { const w = walk(c, f, x, [[ol.end + 50, ol.o.outL ? -260 : 2180]]); x = w.x; moving = 1; dir = w.dir; if (x < -240 || x > 2160) vis = false; } }
    return {c, x, y, s, vis, moving, dir, outk, outw, seat, arr};
  });
}
const REACT: Record<string, Expr> = {angry: 'scared', furious: 'shock', laugh: 'happy', cry: 'sad', sad: 'sad', shock: 'shock', scared: 'scared', proud: 'normal', smug: 'angry'};

// ---------- fx layers
const Particles: React.FC<{kind: string; t: number; n?: number}> = ({kind, t, n = 18}) => <>{Array.from({length: n}, (_, i) => {
  const r1 = hash(kind + i), r2 = hash(i + kind + 'b');
  if (kind === 'dust') return <div key={i} style={at((r1 * 2000 + t * 12 * (r2 - 0.5)) % 2000 - 40, 1100 - ((t * (14 + r2 * 18) + r2 * 1100) % 1200), {width: 6 + r2 * 6, height: 6 + r2 * 6, borderRadius: 9, background: '#fff8d0', opacity: 0.25 + 0.25 * Math.sin(t * 2 + i)})} />;
  if (kind === 'rain') return <div key={i} style={at((r1 * 2200 + t * 300) % 2200 - 100, ((t * 1500 + r2 * 1200) % 1300) - 150, {width: 4, height: 70, background: 'rgba(200,220,255,.55)', transform: 'rotate(14deg)'})} />;
  if (kind === 'confetti') return <div key={i} style={at((r1 * 1980 + Math.sin(t * 2 + i) * 40) % 1980, ((t * (180 + r2 * 120) + r2 * 1200) % 1250) - 120, {width: 18, height: 10, background: COLS[i % 8], transform: `rotate(${t * 200 + i * 40}deg)`})} />;
  if (kind === 'steam') return <div key={i} style={at(200 + (i % 6) * 300 + Math.sin(t * 1.5 + i) * 30, 760 - ((t * 60 + r2 * 400) % 420), {width: 70, height: 70, borderRadius: 40, background: '#fff', opacity: 0.22 * (1 - ((t * 60 + r2 * 400) % 420) / 420), filter: 'blur(6px)'})} />;
  if (kind === 'birds') { const x = ((t * (60 + r2 * 40) + r1 * 2400) % 2400) - 200; return <svg key={i} width={60} height={30} style={at(x, 80 + r2 * 260 + Math.sin(t * 2 + i) * 10)}><path d={`M2,${14 + Math.sin(t * 9 + i) * 8} Q16,4 30,16 Q44,4 58,${14 + Math.sin(t * 9 + i) * 8}`} stroke={INK} strokeWidth={4} fill="none" /></svg>; }
  if (kind === 'sparks') return <div key={i} style={at(940 + Math.sin(t * 3 + i * 2) * 60 * r1, 860 - ((t * 120 + r2 * 300) % 300), {width: 8, height: 8, borderRadius: 4, background: '#ffb400', opacity: 1 - ((t * 120 + r2 * 300) % 300) / 300})} />;
  return null;
})}</>;
const Waves: React.FC<{t: number; y: number; col?: string}> = ({t, y, col = '#2b8fd6'}) => <svg width={1920} height={1080 - y + 60} style={at(0, y - 60)}>
  {[0, 1].map((k) => <path key={k} d={`M0,${60 + k * 30} ${Array.from({length: 25}, (_, i) => `L${i * 80},${60 + k * 30 + Math.sin(t * (2 + k) + i * 0.7 + k) * 16}`).join(' ')} L1920,${60 + k * 30} L1920,2000 L0,2000 Z`} fill={k ? col : '#7cc6ff'} stroke={INK} strokeWidth={k ? 0 : 5} opacity={k ? 0.92 : 0.85} />)}</svg>;
const Prop: React.FC<{n: string; x: number; y: number; s: number; anim?: string; t: number; k?: number}> = ({n, x, y, s, anim, t, k = 1}) => {
  let dy = 0, rot = 0, sc = back(k * 1.5);
  if (anim === 'bob') dy = Math.sin(t * 2 + x) * 10;
  if (anim === 'spin') rot = t * 90;
  if (anim === 'sway') rot = Math.sin(t * 1.4 + x) * 8;
  if (anim === 'shake') { rot = Math.sin(t * 30) * 6; }
  if (anim === 'pulse') sc *= 1 + Math.sin(t * 6) * 0.06;
  if (anim === 'flicker') { sc *= 1 + Math.sin(t * 17) * 0.05 + Math.sin(t * 23) * 0.04; }
  return <div style={at(x - s / 2, y - s / 2 + dy, {transform: `scale(${sc}) rotate(${rot}deg)`})}><Emo n={n} s={s} /></div>;
};

// ---------- bubbles / captions / hud
const Bubble: React.FC<{x: number; y: number; spk: string; text: string; k: number; big?: boolean; tail?: boolean}> = ({x, y, spk, text, k, big, tail = true}) => {
  const fs = big ? 46 : text.length > 80 ? 32 : text.length > 50 ? 36 : 40, w = Math.min(big ? 820 : 640, 130 + text.length * fs * 0.43);
  const bx = cl(x - w / 2, 30, 1890 - w);
  const name = spk === 'ALL' ? 'EVERYONE' : (NAMES[spk] || spk).toUpperCase();
  return <div style={at(bx, y, {width: w, transform: `translateY(-100%) scale(${back(k * 3)})`, transformOrigin: `${x - bx}px 100%`})}>
    <div style={{position: 'relative', background: '#fff', border: `6px solid ${INK}`, borderRadius: 34, padding: '18px 26px 18px', boxShadow: '0 8px 0 rgba(0,0,0,.25)'}}>
      <div style={{position: 'absolute', left: 22, top: -32, display: 'flex', alignItems: 'center', gap: 8, background: COLS[Math.floor(hash(spk) * 8)], border: `5px solid ${INK}`, borderRadius: 20, padding: '2px 14px 2px 6px'}}>
        {spk !== 'ALL' && P[spk] ? <FlagDot c={spk} s={34} /> : <Emo n="speech-balloon" s={34} />}<Txt s={28} sw={4}>{name}</Txt></div>
      <div style={{fontFamily: FRE, fontWeight: 700, fontSize: fs, color: INK, lineHeight: 1.18, textAlign: 'center'}}>{text}</div>
    </div>
    {tail && <svg width={60} height={44} style={at(cl(x - bx - 30, 30, w - 90), 0, {top: '100%', marginTop: -10})}><path d="M4,0 L56,0 L18,42 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={8} y={0} width={44} height={9} fill="#fff" /></svg>}
  </div>;
};
const Caption: React.FC<{text: string; p: number; k: number}> = ({text, p, k}) => {
  const words = text.split(' '); const n = Math.max(1, Math.ceil(words.length * cl(p * 1.25 + 0.1)));
  return <div style={at(160, 1046, {width: 1600, display: 'flex', justifyContent: 'center', transform: `translateY(-100%) translateY(${(1 - eout(k * 3)) * 40}px)`, opacity: cl(k * 4)})}>
    <div style={{background: 'rgba(27,20,48,.86)', border: `5px solid ${YEL}`, borderRadius: 22, padding: '12px 30px', maxWidth: 1560}}>
      <div style={{fontFamily: FRE, fontWeight: 700, fontSize: 42, color: '#fff', lineHeight: 1.2, textAlign: 'center'}}>
        {words.map((w, i) => <span key={i} style={{opacity: i < n ? 1 : 0.3, color: i === n - 1 ? YEL : '#fff'}}>{w} </span>)}
      </div></div></div>;
};
const Hud: React.FC<{p: any; f: number; sl: Line[]; cur: Line | null}> = ({p, f, sl}) => {
  const t = f / FPS, cfg = TL.cfg || {}, sc = scoreAt(f), alive = CAST.filter((c) => !isOut(c, f)).length;
  const tm = latest(sl, f, 'timer');
  const cols = Math.min(8, Math.ceil(CAST.length / 2));
  return <>
    {p.hud && <div style={at(34, 30, {display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(255,255,255,.95)', border: `6px solid ${INK}`, borderRadius: 26, padding: '8px 22px 8px 12px', boxShadow: '0 8px 0 rgba(0,0,0,.25)'})}>
      <div style={{background: COLS[(p.chipc ?? 0) % 8], border: `5px solid ${INK}`, borderRadius: 16, padding: '2px 14px'}}><Txt s={42} sw={5}>{p.chip || ''}</Txt></div>
      <div><div style={{fontFamily: LIL, fontSize: 34, color: INK}}>{p.hud}</div>{p.clock && <div style={{fontFamily: FRE, fontWeight: 700, fontSize: 26, color: '#495057', display: 'flex', alignItems: 'center', gap: 6}}><Emo n={cfg.clockIcon || 'alarm-clock'} s={28} />{p.clock}</div>}</div>
    </div>}
    <div style={at(1880 - cols * 62 - 20, 30, {background: 'rgba(255,255,255,.95)', border: `6px solid ${INK}`, borderRadius: 24, padding: '8px 12px 10px', boxShadow: '0 8px 0 rgba(0,0,0,.25)'})}>
      <div style={{fontFamily: LIL, fontSize: 28, color: INK, textAlign: 'center'}}>{(cfg.roster || 'STILL IN')} <span style={{color: '#e8590c'}}>{alive}/{CAST.length}</span></div>
      <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, 56px)`, gap: 6, marginTop: 4}}>{CAST.map((c) => { const o = isOut(c, f); const s = sc[c];
        return <div key={c} style={{position: 'relative', width: 56, height: s !== undefined ? 76 : 56}}><div style={{filter: o ? 'grayscale(1) brightness(.8)' : undefined, opacity: o ? 0.55 : 1}}><FlagDot c={c} s={54} /></div>
          {o && <div style={at(4, -8, {fontFamily: LIL, fontSize: 60, color: '#e03131', WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill'})}>✖</div>}
          {s !== undefined && !o && <div style={at(-2, 50, {width: 60, textAlign: 'center', fontFamily: LIL, fontSize: 24, color: INK, background: YEL, borderRadius: 8, border: `3px solid ${INK}`})}>{s}</div>}</div>; })}</div>
    </div>
    {cfg.track && p.chip && cfg.track.includes(p.chip) && <div style={at(960 - cfg.track.length * 34, 28, {display: 'flex', gap: 8, background: 'rgba(255,255,255,.92)', border: `5px solid ${INK}`, borderRadius: 40, padding: '6px 12px', boxShadow: '0 6px 0 rgba(0,0,0,.2)'})}>{cfg.track.map((q: string, i: number) => { const on = q === p.chip; const done = cfg.track.indexOf(p.chip) > i;
      return <div key={q} style={{width: 52, height: 52, borderRadius: 26, background: on ? YEL : done ? '#51cf66' : '#e9ecef', border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 1.12 + Math.sin(t * 5) * 0.04 : 1})`}}><Txt s={done ? 26 : 19} c={INK} sw={0} style={{textShadow: 'none'}}>{done ? '✔' : q}</Txt></div>; })}</div>}
    {tm && tm.v > 0 && (() => { const v = Math.max(0, Math.round(tm.v - (f - tm.fr) / FPS * (latest(sl, f, 'trate')?.v || 6))); const hot = v <= 10;
      return <div style={at(820, cfg.track ? 112 : 26, {width: 280, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, background: hot ? '#ffe3e3' : '#fff', border: `6px solid ${INK}`, borderRadius: 24, padding: '4px 10px', transform: `scale(${hot ? 1 + Math.abs(Math.sin(t * 6)) * 0.06 : 1})`})}>
        <Emo n="stopwatch" s={56} /><Txt s={62} c={hot ? '#e03131' : INK} sw={0} style={{textShadow: 'none'}}>{`${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`}</Txt></div>; })()}
  </>;
};

// ---------- room
const BALL_EMO: Record<string, string> = {};
const Room: React.FC<{sc: Scene; f: number; li: number; hookOv?: any}> = ({sc, f, li, hookOv}) => {
  const p = hookOv ? hookOv.p : sc.p; const sl = hookOv ? [] : sceneLines(sc.i); const t = f / FPS; const lf = f - sc.start;
  const L = li >= 0 ? LINES[li] : null;
  const cur: Line | null = hookOv ? hookOv.cur : (L && L.sc === sc.i && f < L.end + 20 ? L : null);
  const lat = (k: string) => hookOv ? (hookOv.flags?.[k] !== undefined ? {v: hookOv.flags[k], fr: sc.start} : null) : latest(sl, f, k);
  const kin = (k: string, d = 25) => { const q = lat(k); return q ? cl((f - q.fr) / d) : 0; };
  const cs: CS[] = hookOv ? hookOv.cs : castState(sc, f);
  const visible = cs.filter((c) => c.vis);
  const spkC = cur ? visible.find((c) => c.c === cur.spk) : null;
  let fx: string[] = [...(p.fx || []), ...(hookOv ? hookOv.fx || [] : [])];
  if (!hookOv) for (const l of sl) { if (l.start > f) break; for (const v of [].concat(l.o.fx || [])) fx.push(v); for (const v of [].concat(l.o.fxoff || [])) fx = fx.filter((x) => x !== v); }
  if (cur && cur.o.fx1) fx = fx.concat(cur.o.fx1);
  const has = (k: string) => fx.includes(k);
  // camera: wide drift on narration; shots that frame the speaker (or the pair at a lab bench); eased between lines
  const ZB: Record<string, number> = {lab: 1.62, desks: 1.42, cafe: 1.45, exam: 1.3};
  const wide = (ff: number) => ({x: 960 + Math.sin((ff - sc.start) / FPS * 0.22 + sc.i) * 30, y: 540 + Math.sin((ff - sc.start) / FPS * 0.17 + sc.i) * 10, z: 1.05 + 0.03 * Math.sin((ff - sc.start) / FPS * 0.16 + sc.i * 1.3)});
  const fitTo = (pts: {x: number; y: number; r: number}[], zmax: number) => {
    const x0 = Math.min(...pts.map((q) => q.x - q.r * 1.6)), x1 = Math.max(...pts.map((q) => q.x + q.r * 1.6)), y0 = Math.min(...pts.map((q) => q.y - q.r * 2.6)), y1 = Math.max(...pts.map((q) => q.y + q.r * 1.4));
    const z = Math.min(zmax, 1920 / Math.max(500, (x1 - x0) * 1.25), 1080 / Math.max(300, (y1 - y0) * 1.3)); return {x: (x0 + x1) / 2, y: (y0 + y1) / 2 + 30 / z, z: Math.max(1.05, z)};
  };
  const shotFor = (ln: Line | null, ff: number) => {
    const w = wide(ff); if (!ln || hookOv || ln.o.wide) return w;
    const tp = (ln.i * 7 + sc.i * 3) % 4;
    if (ln.spk === 'N' || ln.spk === 'ALL') { if (!p.furn || ln.spk === 'ALL' || tp === 0 || tp === 3) return w; const side = tp === 1 ? -1 : 1; return {x: 960 + side * 330, y: 600, z: 1.32}; }
    const b = cs.find((q) => q.c === ln.spk && q.vis); if (!b) return w;
    const r = BR * pp(b.c).r * b.s; const me = {x: b.x, y: b.y, r};
    let z = (ZB[p.furn] || 1.24) / Math.sqrt(b.s);
    if (ln.o.cu || tp === 0 || tp === 2) { if (ln.o.cu) z *= 1.18; return {x: b.seat && p.furn === 'lab' && tp === 2 ? b.seat.gx : b.x, y: b.y - r * 0.55 + 60 / z, z: Math.min(z * (tp === 2 ? 0.92 : 1.05), 2.1)}; }
    const others = cs.filter((q) => q.vis && q.c !== b.c);
    if (tp === 3 && p.pos) { const tch = others.find((q) => p.pos[q.c]); if (tch && tch.c !== b.c) return fitTo([me, {x: tch.x, y: tch.y, r: BR * pp(tch.c).r * tch.s}], 1.7); }
    const nb = [...others].sort((q1, q2) => Math.abs(q1.x - b.x) + Math.abs(q1.y - b.y) * 2 - Math.abs(q2.x - b.x) - Math.abs(q2.y - b.y) * 2)[0];
    return nb ? fitTo([me, {x: nb.x, y: nb.y, r: BR * pp(nb.c).r * nb.s}], 1.9) : {x: b.x, y: b.y - r * 0.5, z};
  };
  const Lsc = L && L.sc === sc.i ? L : null; const prevL = Lsc && Lsc.i > 0 && LINES[Lsc.i - 1].sc === sc.i ? LINES[Lsc.i - 1] : null;
  const A0 = shotFor(prevL, f), B0 = shotFor(Lsc, f); const kk = Lsc ? eio((f - Lsc.start) / 30) : 1;
  let zs = A0.z + (B0.z - A0.z) * kk; let cx = A0.x + (B0.x - A0.x) * kk, cy = A0.y + (B0.y - A0.y) * kk;
  cx += Math.sin(lf / FPS * 0.31) * 8; zs += 0.012 * Math.sin(lf / FPS * 0.4);
  cx = cl(cx, -140 + 960 / zs, 2060 - 960 / zs); cy = cl(cy, -80 + 540 / zs, 1160 - 540 / zs);
  let rotW = 0, shx = 0, shy = 0;
  if (has('tilt')) rotW = Math.sin(t * 0.9) * 2.6;
  if (has('tilt2')) { const q = collect(sl, f, 'fx').find((x) => x.v === 'tilt2'); const k = q ? cl((f - q.fr) / 600) : 1; rotW = Math.sin(t * 1.1) * 3 + 7 * k; }
  const qk = lat('quake'); if (qk && f - qk.fr < 50) { const a = (1 - (f - qk.fr) / 50) * 16; shx = Math.sin(f * 2.1) * a; shy = Math.cos(f * 2.7) * a; }
  if (has('storm')) { shx += Math.sin(f * 0.7) * 2; }
  const slide = !hookOv ? 1 - eout(lf / 16) : 0;
  const W2S = (x: number, y: number) => ({x: (x - cx) * zs + 960 + slide * -240, y: (y - cy) * zs + 540});
  const tint = p.tod === 'eve' ? 'rgba(255,120,50,.16)' : p.tod === 'night' ? 'rgba(20,30,100,.38)' : p.tod === 'storm' ? 'rgba(20,30,60,.42)' : 'rgba(0,0,0,0)';
  const allOut = new Set(OUTS.filter((o) => o.fr <= f).map((o) => o.c));
  const holds: Record<string, string> = {}, holdFr: Record<string, number> = {}; for (const q of collect(sl, f, 'hold')) { const [c, e] = String(q.v).split(':'); if (e) { if (holds[c] !== e) holdFr[c] = q.fr; holds[c] = e; } else delete holds[c]; }
  if (hookOv?.holds) Object.assign(holds, hookOv.holds);
  const extraAcc: Record<string, string[]> = {}; for (const q of collect(sl, f, 'acc')) { const [c, a] = String(q.v).split(':'); (extraAcc[c] = extraAcc[c] || []).push(a); }
  const reactAll = lat('react');
  const balls = visible.map((c, k) => {
    const P0 = pp(c.c); const isS = !!cur && (cur.spk === c.c || cur.spk === 'ALL' || (cur.o.duo || []).includes(c.c));
    let x = c.x, y = c.y, sx = 1, sy = 1, rot = 0; const tt = t + P0.ph; const r0 = BR * P0.r * c.s; const st = !!c.seat, cs0 = c.s;
    // grounded idle: breathing squash + sway, never leaves the floor / seat
    sy = 1 + 0.022 * Math.sin(tt * P0.bf * 1.6); rot = Math.sin(tt * P0.bf * 0.8) * P0.wob * (st ? 0.5 : 1); if (!st) x += Math.sin(tt * 0.37 * P0.bf) * P0.sway * 0.6;
    { const cc = c.c; // personal tics: every country moves its own way
      if (cc === 'JP') { const ph = (t + P0.ph * 3) % 7; if (ph < 0.9) rot += Math.sin(ph / 0.9 * Math.PI) * 14; }
      else if (cc === 'DE' || cc === 'UK' || cc === 'FI') rot *= 0.3;
      else if (cc === 'ES') { rot += -5 + Math.sin(t * 0.5) * 3; sy *= 0.985; }
      else if (cc === 'BR') rot += Math.sin(t * 4.2) * 6;
      else if (cc === 'IN') rot += Math.sin(t * 9) * 4 * (Math.sin(t * 0.7 + 1) > 0.3 ? 1 : 0);
      else if (cc === 'CO') x += Math.sin(t * 31) * 1.6;
      else if (cc === 'US') sy *= 1 + Math.abs(Math.sin(t * 3.2)) * 0.03;
      else if (cc === 'AU') rot += -5;
      else if (cc === 'RU') rot *= 0.4;
      else if (cc === 'MX') rot += Math.sin(t * 2.2) * 5;
      if (isS && (cc === 'IT' || cc === 'AR' || cc === 'MX' || cc === 'BR')) rot += Math.sin(t * (cc === 'IT' ? 6 : 3.4)) * 8; }
    if (st && (c.moving || f - (c.arr ?? -999) < 0)) y = c.seat!.floor - r0;
    if (st && !c.moving && f - (c.arr ?? -999) < 16) { const q = cl((f - (c.arr ?? -999)) / 16); y = (c.seat!.floor - r0) + (c.y - (c.seat!.floor - r0)) * eio(q) - Math.sin(q * Math.PI) * 40 * cs0; }
    if (has('dance')) { y -= st ? 0 : Math.abs(Math.sin(t * Math.PI * (1.8 + P0.bf * 0.15) + k)) * 18 * P0.hop; rot = Math.sin(t * 4 + k) * (st ? 8 : 12); sy *= 1 + Math.abs(Math.sin(t * 7 + k)) * 0.04; }
    if (c.moving) { const q = Math.abs(Math.sin(t * P0.spd / 38)); y -= q * 12 * P0.hop * cs0; rot = c.dir * 8 + Math.sin(t * P0.spd / 38) * 4; sy *= 1 - q * 0.04; }
    if (isS && cur) { const env = 0.5 + 0.5 * Math.abs(Math.sin((f - cur.start) * 0.42 + k)); sy *= 1 + env * 0.055; sx *= 1 - env * 0.035; }
    if (isS && cur && cur.o.hop) { const h = (f - cur.start) / 26; if (h < 1) y -= Math.sin(h * Math.PI) * (st ? 34 : 70) * P0.hop * cs0; }
    if (isS && cur && cur.o.shake && f - cur.start < 45) x += Math.sin((f - cur.start) * 1.9) * 7;
    if (cur && cur.spk === 'ALL') { const h = (f - cur.start - k * 3) / 22; if (h > 0 && h < 1) y -= Math.sin(h * Math.PI) * (st ? 16 : 34) * P0.hop * cs0; }
    if (has('panic') && !(cur?.o.calm || []).includes(c.c)) { if (st) { x += Math.sin(t * 22 + k) * 5; rot = Math.sin(t * 12 + k) * 10; } else { x += Math.sin(t * (2.5 + k * 0.4) + k * 2) * (90 + k * 8); y -= Math.abs(Math.sin(t * (9 + k))) * 10; rot = Math.sin(t * 10 + k) * 14; } }
    if (has('shiver') || has('storm')) x += Math.sin(f * 2.3 + k) * 3;
    if (has('sleep')) { sy *= 0.96; rot = Math.sin(t * 0.8 + k) * 4; }
    if (rotW) y += Math.sin(t * 0.9) * (x - 960) * 0.02;
    y -= (sy - 1) * r0;
    let e: Expr = 'normal';
    if (isS && cur) e = (cur.o.expr || 'normal') as Expr;
    else if (cur) { const re = cur.o.react && !String(cur.o.react).includes(':') ? cur.o.react : REACT[(cur.o.expr || '') as string]; e = re && hash(c.c + cur.i) > 0.3 ? re : (hash(c.c + 'n' + cur.i) > 0.78 ? 'happy' : 'normal'); }
    if (reactAll && reactAll.v && !isS && typeof reactAll.v === 'string' && reactAll.v.includes(':')) { const [cc, ee] = reactAll.v.split(':'); if (cc === c.c) e = ee as Expr; }
    if (has('panic') && !isS) e = 'scared';
    if (has('sleep') && !isS) e = 'calm';
    if (has('dance') && !isS) e = 'laugh';
    if (c.outk > 0) e = 'cry';
    const look = cur && spkC && !isS ? cl((spkC.x - c.x) / 300, -1, 1) : Math.sin(tt * 0.3) * 0.4;
    const acc = accOf(c.c, [...(p.acc || []), ...(extraAcc[c.c] || [])]);
    return {c, x, y, sx, sy, rot, e, look, acc, isS, gray: !p.keep && (allOut.has(c.c) || c.outk > 0.5) ? 1 : 0};
  });
  const sorted = [...balls].sort((a, b) => a.c.y - b.c.y);
  const fq = lat('foam'); const tmq = latest(sl, f, 'timer');
  const ffl = {write: (hookOv ? p.write : (p.write || (cur && cur.o.write))) && !(tmq && tmq.v === 0) ? 1 : 0, foam: fq && fq.v ? cl((f - fq.fr) / 90) : (hookOv && p.foam ? 1 : 0), eat: cur && cur.o.eat ? cur.o.eat : (cur && p.furn === 'cafe' && cur.spk !== 'N' && cur.spk !== 'ALL' && cur.o.hold ? String(cur.o.hold).split(':')[0] : '')};
  const furnL: Furn[] = p.furn ? layoutSeats(p, (p.cast || CAST).filter((c: string) => (p.keep || !isOut(c, sc.start)) && !(p.pos && p.pos[c])).filter((c: string) => hookOv ? cs.some((q) => q.c === c) : true)).furn : [];
  const bgk = p.bg;
  const props: any[] = [...(p.props || []).map((q: any) => ({q, fr: sc.start - 999})), ...collect(sl, f, 'prop').map((q) => ({q: q.v, fr: q.fr}))];
  const waterQ = collect(sl, f, 'fx').find((x) => x.v === 'water');
  const world = <div style={{position: 'absolute', width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${960 + slide * -240 + shx}px,${540 + shy}px) rotate(${rotW}deg) scale(${zs}) translate(${-cx}px,${-cy}px)`}}>
    <Img src={staticFile(`bg/${bgk}.jpg`)} style={at(-140, -80, {width: 2200, height: 1240, transform: has('bgsway') ? `translateX(${Math.sin(t * 0.5) * 20}px)` : undefined})} />
    <div style={at(-140, -80, {width: 2200, height: 1240, background: tint})} />
    {has('sun') && <div style={at(1500, -200, {width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,240,170,.55), rgba(255,240,170,0) 70%)', transform: `scale(${1 + Math.sin(t) * 0.05})`})} />}
    {has('fire') && <div style={at((p.firex || 960) - 500, (p.firey || 860) - 480, {width: 1000, height: 800, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,150,40,${0.38 + Math.sin(t * 9) * 0.05 + Math.sin(t * 13) * 0.04}), rgba(255,120,20,0) 65%)`})} />}
    {has('fire') && <Prop n="fire" x={p.firex || 960} y={p.firey || 860} s={150} anim="flicker" t={t} />}
    {has('fire') && <div style={at((p.firex || 960) - 940, (p.firey || 860) - 860)}><Particles kind="sparks" t={t} n={10} /></div>}
    {props.map(({q, fr}, i) => <Prop key={i} n={q[0]} x={q[1]} y={q[2]} s={q[3] || 110} anim={q[4]} t={t} k={(f - fr) / 20} />)}
    {p.raft && (() => { const outs = OUTS.filter((o) => o.fr <= Math.min(f, sc.start)).map((o) => o.c); if (!outs.length) return null; const [rx, ry] = p.raftxy || [1660, 560]; const n = outs.length;
      return <div style={at(rx - 150, ry + Math.sin(t * 1.3) * 6, {transform: `scale(${p.raftS || 1.5}) rotate(${Math.sin(t * 1.1) * 3}deg)`})}>
        {outs.map((c, i) => <div key={c} style={at(20 + (i % 6) * 46 - (n > 6 && i >= 6 ? -23 : 0), -40 - (i >= 6 ? 30 : 0) - Math.abs(Math.sin(t * 3 + i)) * 8)}><Ball c={c} r={24} e={i % 2 ? 'laugh' : 'happy'} t={f + i * 13} rot={Math.sin(t * 3 + i) * 10} acc={accOf(c)} /></div>)}
        <div style={{position: 'absolute', left: 0, top: 0, width: 300, height: 34, background: 'repeating-linear-gradient(90deg,#b5793f 0 28px,#8d5524 28px 32px)', border: `5px solid ${INK}`, borderRadius: 8}} />
        <div style={at(250, -110, {width: 6, height: 110, background: INK})} /><div style={at(256, -110, {width: 70, height: 44, background: '#e03131', border: `4px solid ${INK}`, fontFamily: LIL, fontSize: 16, color: '#fff', textAlign: 'center', lineHeight: '36px'})}>LOSERS</div>
      </div>; })()}
    {has('waves') && <Waves t={t} y={p.wavey || 930} />}
    {[...furnL.map((u, i) => ({z: u.floor, l: 0, i, u, b: null as any})), ...furnL.map((u, i) => ({z: u.floor, l: 2, i, u, b: null as any})), ...sorted.map((b, i) => ({z: b.c.seat ? b.c.seat.floor : b.y + BR * pp(b.c.c).r * b.c.s, l: 1, i, u: null as any, b}))].sort((a, b) => a.z - b.z || a.l - b.l || a.i - b.i).map((it) => {
      if (it.l === 0) return <FurnBack key={'fb' + it.i} u={it.u} />; if (it.l === 2) return <FurnFront key={'ff' + it.i} u={it.u} t={t} fl={ffl} />;
      const {c, x, y, sx, sy, rot, e, look, acc, gray} = it.b; const r = BR * pp(c.c).r * c.s; const hold = holds[c.c]; const seated = c.seat && !c.moving;
      return <div key={c.c} style={at(x - r * 2.2, y - r * 2.2)}>
        {!seated && <div style={at(r * 1.35, r * 3.04, {width: r * 1.7, height: r * 0.32, borderRadius: '50%', background: 'rgba(0,0,0,.22)'})} />}
        <Ball c={c.c} r={r} e={e} t={f} look={c.moving ? c.dir : look} sx={sx} sy={sy} rot={rot} acc={acc} gray={gray} blinkSeed={hash(c.c) * 9} />
        {hold && (() => { const k = cl((f - (holdFr[c.c] ?? -999)) / 16); const e2 = eio(k); const hx = r * 1.7 + (r * 2.75 - r * 1.7) * e2, hy = r * 3.1 + (r * 1.9 - r * 3.1) * e2 - Math.sin(k * Math.PI) * r * 0.8;
          return <div style={at(hx, hy, {transform: `rotate(${Math.sin(t * 3 + x) * 10 + (1 - e2) * -40}deg) scale(${0.6 + 0.4 * e2 + (k < 1 ? Math.sin(k * Math.PI) * 0.15 : 0)})`})}><Emo n={hold} s={r * 0.95} /></div>; })()}
      </div>; })}
    {has('waves') && <div style={{opacity: 0.55}}><Waves t={t + 1.3} y={(p.wavey || 930) + 60} col="#1c6fb0" /></div>}
    {waterQ && (() => { const lvl = 1080 - eout((f - waterQ.fr) / 900) * 420; return <div style={at(-140, lvl, {width: 2200, height: 1200, background: 'linear-gradient(#5fb4f0cc, #1d5f9ecc)', borderTop: `6px solid ${INK}`})} />; })()}
  </div>;
  // pops (emoji above a ball), stamps (elimination), signs
  const pops = !hookOv ? sl.filter((l) => l.o.pop && f >= l.start && f < l.end + 30) : [];
  const signL = !hookOv ? [...sl].reverse().find((l) => l.o.sign && l.start <= f) : null; const sign = signL && f <= Math.max(signL.end, signL.start + 240) ? {v: signL.o.sign, fr: signL.start} : null; const stamp = cur && cur.o.stamp ? {v: cur.o.stamp, fr: cur.start} : null;
  let bubble: any = null;
  if (cur && cur.spk !== 'N' && cur.text && f < cur.end + 6) {
    const k = (f - cur.start) / FPS;
    if (cur.spk === 'ALL' || !spkC) bubble = <Bubble x={960} y={cur.spk === 'ALL' ? 420 : 380} spk={cur.spk} text={cur.text} k={k} big={cur.spk === 'ALL'} tail={false} />;
    else { const b = balls.find((q) => q.c.c === cur.spk)!; const s = W2S(b.x, b.y - BR * pp(b.c.c).r * b.c.s - 26); bubble = <Bubble x={cl(s.x, 120, 1800)} y={cl(s.y, 330, 900)} spk={cur.spk} text={cur.text} k={k} />; }
  }
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2b2140'}}>
    {world}
    {(has('dust')) && <Particles kind="dust" t={t} />}
    {has('steam') && <Particles kind="steam" t={t} n={14} />}
    {has('birds') && <Particles kind="birds" t={t} n={6} />}
    {(has('rain') || has('storm')) && <Particles kind="rain" t={t} n={70} />}
    {has('storm') && (() => { const ph = (t + sc.i) % 6.3; return ph < 0.25 ? <AbsoluteFill style={{background: '#fff', opacity: ph < 0.08 || (ph > 0.14 && ph < 0.2) ? 0.65 : 0}} /> : null; })()}
    {has('confetti') && <Particles kind="confetti" t={t} n={40} />}
    {has('spot') && [0, 1].map((k) => <div key={k} style={at(k ? 1300 : 200, -200, {width: 420, height: 1500, background: 'linear-gradient(rgba(255,250,200,.35), rgba(255,250,200,0))', transform: `rotate(${Math.sin(t * 0.7 + k * 2) * 22}deg)`, transformOrigin: 'top center', filter: 'blur(8px)'})} />)}
    {has('dark') && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 70%, rgba(5,5,25,.25), rgba(5,5,25,.78) 75%)'}} />}
    {has('vignette') && <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 40%, rgba(10,0,30,.55))'}} />}
    {cur && cur.o.hand && [].concat(cur.o.hand).map((hc: string) => { const b = balls.find((q) => q.c.c === hc); if (!b) return null; const r = BR * pp(hc).r * b.c.s; const s2 = W2S(b.x + r * 0.95, b.y - r * 0.2); const k = eout((f - cur.start) / 12);
      return <div key={'h' + hc} style={at(s2.x - r * 0.6 * zs, s2.y - (r * 0.5 + k * r * 1.0) * zs, {transform: `rotate(${Math.sin(t * 10) * 12}deg) scale(${back(k)})`, transformOrigin: 'bottom center'})}><Emo n="raised-hand" s={r * 1.15 * zs} /></div>; })}
    {pops.map((l, i) => { const [c, e] = String(l.o.pop).split(':'); const b = balls.find((q) => q.c.c === c); if (!b) return null; const s = W2S(b.x, b.y - BR * 1.6); const k = (f - l.start) / 18;
      return <div key={i} style={at(s.x - 55, s.y - 140, {transform: `scale(${back(k)}) translateY(${Math.sin(t * 5) * 6}px)`})}><Emo n={e} s={110} /></div>; })}
    {visible.filter((c) => c.outk > 0).map((c) => { const b = balls.find((q) => q.c.c === c.c)!; const s = W2S(b.x, b.y);
      return <div key={c.c} style={at(s.x - 230, s.y - 70, {width: 460, textAlign: 'center', transform: `rotate(-12deg) scale(${c.outk < 1 ? 2.6 - 1.6 * eout(c.outk) : 1})`, opacity: cl(c.outk * 3)})}>
        <div style={{display: 'inline-block', border: `8px solid #e03131`, borderRadius: 16, padding: '2px 16px', background: 'rgba(255,255,255,.85)'}}><Txt s={c.outw.length > 11 ? 50 : 62} c="#e03131" sw={4} st="#7a0f0f">{c.outw}</Txt></div></div>; })}
    {sign && sign.v && (() => { const k = (f - sign.fr) / 22; const txt = String(sign.v); return <div style={at(0, 140, {width: 1920, display: 'flex', justifyContent: 'center'})}><div style={{transform: `scale(${back(k)}) rotate(${Math.sin(t * 2.4) * 2}deg)`, background: (signL?.o.signc) || '#fff', border: `8px solid ${INK}`, borderRadius: 26, padding: '10px 34px', boxShadow: '0 10px 0 rgba(0,0,0,.3)', display: 'flex', alignItems: 'center', gap: 16}}>
      {(signL?.o.signe) && <Emo n={signL!.o.signe} s={86} />}<Txt s={txt.length > 22 ? 60 : 78} c={(signL?.o.signc) ? '#fff' : '#e03131'} sw={7}>{txt}</Txt></div></div>; })()}
    {stamp && (() => { const k = (f - stamp.fr) / 14; return <div style={at(0, 330, {width: 1920, textAlign: 'center', transform: `rotate(-6deg) scale(${k < 1 ? 2.4 - 1.4 * eout(k) : 1})`, opacity: cl(k * 2)})}><Txt s={140} c={YEL} sw={14}>{stamp.v}</Txt></div>; })()}
    {!hookOv && <Hud p={p} f={f} sl={sl} cur={cur} />}
    {bubble}
    {lat('flash') && f - lat('flash')!.fr < 14 && <AbsoluteFill style={{background: '#fff', opacity: 0.85 * (1 - (f - lat('flash')!.fr) / 14)}} />}
  </AbsoluteFill>;
};

const Card: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS, p = sc.p, col = COLS[(p.col ?? 0) % 8], D = sc.end - sc.start;
  const nx = SCENES.slice(sc.i + 1).find((q) => q.type === 'room'); const bg = nx ? nx.p.bg : 's_class';
  const k = eout(lf / 16), out = cl((lf - (D - 12)) / 12); const TR = (TL.cfg || {}).track as string[] | undefined;
  return <AbsoluteFill style={{overflow: 'hidden', background: INK}}>
    <Img src={staticFile(`bg/${bg}.jpg`)} style={{width: 1920, height: 1080, transform: `scale(${1.15 + lf / D * 0.08}) translateX(${-lf * 0.6}px)`, filter: `blur(${12 - out * 10}px) brightness(${0.6 + out * 0.4})`}} />
    <AbsoluteFill style={{background: `radial-gradient(circle, ${col}55, rgba(20,10,40,.6) 80%)`, opacity: 1 - out}} />
    <div style={at(470, 150, {width: 980, height: 560, transform: `translateY(${(1 - k) * 700 - out * 900}px) rotate(${(1 - k) * 12 - 2 + Math.sin(t * 1.2) * 0.6}deg)`})}>
      <div style={{width: 980, height: 560, background: '#fffdf4', border: `9px solid ${INK}`, borderRadius: 20, boxShadow: '0 22px 0 rgba(0,0,0,.35)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent 0 52px, rgba(70,110,200,.25) 52px 56px)'}} />
        <div style={at(110, 0, {width: 5, height: 560, background: 'rgba(230,60,60,.65)'})} />
      </div>
      {Array.from({length: 9}, (_, i) => <div key={i} style={at(80 + i * 100, -26, {width: 34, height: 60, borderRadius: 17, border: `7px solid ${METAL}`, background: 'transparent', outline: `3px solid ${INK}`})} />)}
      <div style={at(300, -48, {transform: 'rotate(-3deg)', background: col, border: `7px solid ${INK}`, borderRadius: 16, padding: '6px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 8px 0 rgba(0,0,0,.25)'})}>{p.emoji && <Emo n={p.emoji} s={70} style={{transform: `rotate(${Math.sin(t * 9) * (lf < 50 ? 14 : 2)}deg)`}} />}<Txt s={64} sw={7}>{p.label}</Txt></div>
      <div style={at(130, 150, {width: 800, textAlign: 'center'})}><Txt s={p.title.length > 18 ? 96 : p.title.length > 12 ? 118 : 150} c={INK} sw={0} style={{textShadow: '5px 6px 0 rgba(0,0,0,.12)', transform: `scale(${back((lf - 6) / 14)})`}}>{p.title}</Txt>
        {p.sub && <div style={{marginTop: 22, display: 'inline-block', background: '#ffe066', padding: '2px 18px', transform: `rotate(-1.5deg) scale(${back((lf - 14) / 12)})`}}><Txt s={50} c="#e8590c" sw={0} style={{textShadow: 'none'}}>{p.sub}</Txt></div>}</div>
    </div>
    {TR && <div style={at(960 - TR.length * 50, 800, {display: 'flex', gap: 16, opacity: k * (1 - out)})}>{TR.map((q, i) => { const on = q === p.chip; const done = TR.indexOf(p.chip) > i;
      return <div key={q} style={{width: 84, height: 84, borderRadius: 42, background: on ? YEL : done ? '#51cf66' : '#fff', border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 1.2 + Math.sin(t * 6) * 0.05 : 1})`}}><Txt s={done ? 40 : 30} c={INK} sw={0} style={{textShadow: 'none'}}>{done ? '✔' : q}</Txt></div>; })}</div>}
  </AbsoluteFill>;
};
const Fact: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS; const p = sc.p;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2b2140'}}>
    <Img src={staticFile(`bg/${p.img}.jpg`)} style={{width: 1920, height: 1080, transform: `scale(${1.12 + lf / FPS * 0.012})`, filter: 'blur(14px) saturate(1.2) brightness(.6)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 30%, rgba(43,33,64,.65))'}} />
    {Array.from({length: 14}, (_, i) => <div key={i} style={at((i * 173) % 1920, 1080 - ((lf * (1 + i % 3) * 1.3 + i * 90) % 1200), {width: 14, height: 14, borderRadius: 7, background: YEL, opacity: 0.35})} />)}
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
        <div style={{background: '#e03131', border: `8px solid ${INK}`, borderRadius: 18, padding: '8px 26px'}}><Txt s={60} sw={7}>REAL FACT ✔</Txt></div></div>
    </div>
  </AbsoluteFill>;
};
const Ribbon: React.FC<{text: string; k: number; y: number; col?: string; sub?: string}> = ({text, k, y, col = YEL, sub}) => {
  const e = eout(k * 2.2);
  return <div style={at(-60, y, {width: 2040, transform: `rotate(-4deg) translateX(${(1 - e) * -2100}px)`})}>
    <div style={{background: INK, padding: '10px 0', boxShadow: '0 14px 0 rgba(0,0,0,.3)'}}><div style={{background: col, borderTop: `6px solid #fff`, borderBottom: `6px solid #fff`, padding: '6px 0', textAlign: 'center'}}>
      <Txt s={132} c="#fff" sw={14} style={{letterSpacing: 2, transform: `scale(${back(k * 2.4 - 0.3)})`}}>{text}</Txt></div></div>
    {sub && <div style={at(1180, 210, {transform: `rotate(3deg) scale(${back(k * 2.4 - 0.8)})`, background: '#e03131', border: `6px solid ${INK}`, borderRadius: 14, padding: '4px 22px'})}><Txt s={46} sw={5}>{sub}</Txt></div>}
  </div>;
};
const Chrome: React.FC<{f: number; label: string}> = ({f, label}) => <>
  {[[40, 40, 0], [1880, 40, 90], [1880, 1040, 180], [40, 1040, 270]].map(([x, y, r], i) => <div key={i} style={at(x - 40, y - 40, {width: 80, height: 80, borderLeft: '8px solid #fff', borderTop: '8px solid #fff', transform: `rotate(${r}deg)`, opacity: 0.9, filter: 'drop-shadow(0 3px 0 rgba(0,0,0,.5))'})} />)}
  <div style={at(90, 64, {display: 'flex', alignItems: 'center', gap: 12})}><div style={{width: 26, height: 26, borderRadius: 13, background: '#ff3b3b', opacity: Math.floor(f / 20) % 2 ? 1 : 0.25}} /><Txt s={40} sw={5}>REC</Txt></div>
  <div style={at(1540, 64)}><Txt s={40} sw={5}>{label}</Txt></div>
</>;
const Hook: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, D = sc.end - sc.start, t = f / FPS, shots = sc.p.shots;
  const n = shots.length, T = (D - 150) / n; const k = Math.min(n - 1, Math.floor(lf / T)); const sh = shots[k];
  const title = lf > n * T, lfs = title ? lf - n * T : lf - k * T;
  const cast = sh.cast.filter((c: string) => P[c]);
  const LS = sh.furn ? layoutSeats(sh, cast) : null;
  const cs: CS[] = slots(cast.length, sh.lay).map((s, i) => { const q = LS && LS.pos[cast[i]]; return {c: cast[i], x: q ? q.x : s.x, y: q ? q.y : s.y, s: q ? q.s : s.s, seat: q ? q.seat : undefined, vis: true, moving: 0, dir: 1, outk: sh.out === cast[i] ? 1 : 0, outw: 'EXPELLED'}; });
  const fake: Scene = {type: 'room', start: sc.start + Math.round(k * T), end: sc.end, p: {...sh, cast, hud: ''}, i: 900 + k};
  const whipIn = cl(1 - lfs / 9), whipOut = title ? 0 : cl((lfs - (T - 9)) / 9);
  const z0 = sh.z0 || 1.0, z1 = sh.z1 || 1.22, fx0 = sh.fx0 ?? 0, fy0 = sh.fy0 ?? 0;
  return <AbsoluteFill style={{overflow: 'hidden', background: INK}}>
    {!title && <AbsoluteFill style={{transform: `translateX(${(whipIn * 520 - whipOut * 520)}px) scale(${z0 + (z1 - z0) * eio(lfs / T)}) translate(${fx0 * eio(lfs / T)}px,${fy0 * eio(lfs / T)}px) rotate(${(k % 2 ? 1 : -1) * 1.2 * eio(lfs / T)}deg)`, filter: whipIn + whipOut > 0.05 ? `blur(${(whipIn + whipOut) * 18}px)` : undefined}}>
      <Room sc={fake} f={f} li={-1} hookOv={{cs, fx: sh.fx || [], p: fake.p, flags: sh.flags || {}, holds: sh.holds, cur: {spk: sh.spk || 'ALL', o: {expr: sh.expr}, start: fake.start, end: fake.start + 999, i: -5 - k, text: '', sc: -1}}} /></AbsoluteFill>}
    {!title && <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 45%, rgba(10,5,30,.55))'}} />}
    {!title && <Ribbon text={sh.word} k={lfs / T} y={sh.ry || 120} col={COLS[(k * 3 + 1) % 8]} sub={sh.sub} />}
    {!title && <Chrome f={f} label={sh.clock || '08:00 AM'} />}
    {title && (() => { const bg = sc.p.tbg || 's_class'; const cl0 = CAST; const zz = 1.0 + lfs / 600;
      return <AbsoluteFill>
        <Img src={staticFile(`bg/${bg}.jpg`)} style={{width: 1920, height: 1080, transform: `scale(${1.1 * zz})`, filter: 'blur(10px) brightness(.55) saturate(1.2)'}} />
        <div style={at(250, 90, {width: 1420, height: 620, transform: `scale(${back(lfs / 18)}) rotate(${Math.sin(t * 0.7) * 0.6}deg)`})}>
          <div style={{width: 1420, height: 620, background: 'linear-gradient(160deg,#2f6b4f,#1f4d38)', border: `22px solid ${WOOD}`, outline: `8px solid ${INK}`, borderRadius: 18, boxShadow: '0 24px 0 rgba(0,0,0,.35), inset 0 0 80px rgba(0,0,0,.35)'}} />
          {Array.from({length: 22}, (_, i) => <div key={i} style={at(80 + hash('c' + i) * 1240, 60 + hash('d' + i) * 480, {width: 60 + hash('e' + i) * 140, height: 5, background: 'rgba(255,255,255,.07)', transform: `rotate(${hash('f' + i) * 30 - 15}deg)`})} />)}
          <div style={at(0, 110, {width: 1420, textAlign: 'center'})}>
            <div style={{fontFamily: LIL, fontSize: 112, color: '#fff', textShadow: '0 0 2px #fff, 4px 6px 0 rgba(0,0,0,.35)', letterSpacing: 3}}>{String(sc.p.t1).split('').map((ch, i) => <span key={i} style={{opacity: lfs > i * 0.55 ? 1 : 0}}>{ch}</span>)}</div>
            <div style={{fontFamily: LIL, fontSize: 132, color: YEL, textShadow: '4px 6px 0 rgba(0,0,0,.35)', marginTop: 10, transform: `scale(${back((lfs - 14) / 12)}) rotate(-2deg)`}}>{sc.p.t2}</div>
          </div>
          <div style={at(1100, 520, {transform: `rotate(${-20 + Math.sin(t * 8) * 6}deg)`})}><Emo n="bell" s={120} /></div>
          <div style={at(130, 520)}><Emo n="graduation-cap" s={110} /></div>
        </div>
        <div style={at(0, 1000, {width: 1920, height: 80, background: '#c98a54', borderTop: `8px solid ${INK}`})} />
        {cl0.map((c, i) => { const w = 1840 / cl0.length; const r = Math.min(56, w * 0.44); const x = 40 + (i + 0.5) * w; const ent = eout((lfs - 6 - i * 2.5) / 14);
          const sq = 1 + 0.03 * Math.sin(t * 5 + i); return <div key={c} style={at(x - 2.2 * r + (1 - ent) * (i % 2 ? 300 : -300), 1000 - r * sq - 2.2 * r, {opacity: ent})}><Ball c={c} r={r} e={(['happy', 'shock', 'laugh', 'smug', 'normal'] as Expr[])[i % 5]} t={f} sy={sq} look={(960 - x) / 900} rot={Math.sin(t * 2 + i) * 4} acc={accOf(c)} /></div>; })}
      </AbsoluteFill>; })()}
    {lfs < 5 && <AbsoluteFill style={{background: '#fff', opacity: (1 - lfs / 5) * (title ? 0.7 : 0.35)}} />}
  </AbsoluteFill>;
};
const Roster: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS, D = sc.end - sc.start, R = sc.p.roster as [string, string][];
  const cols = 7, cw = 248, ch = 390;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#ffe8a3'}}>
    <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, transparent 0 46px, rgba(70,110,200,.25) 46px 50px)'}} />
    <div style={at(150, 0, {width: 6, height: 1080, background: 'rgba(230,60,60,.6)'})} />
    <div style={at(0, 34, {width: 1920, textAlign: 'center', transform: `scale(${back(lf / 14)}) rotate(-1.5deg)`})}><Txt s={92} c="#e03131" sw={10} st="#fff">{sc.p.title || 'MEET THE CLASS'}</Txt></div>
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${Math.sin(lf / D * Math.PI) * -20}px) scale(${1 + lf / D * 0.04})`}}>
      {R.map(([c, trait], i) => { const col = i % cols, row = Math.floor(i / cols); const x = 105 + col * (cw + 16), y = 170 + row * (ch + 26); const k = (lf - 6 - i * 4) / 14; if (k <= 0) return null;
        const rot = (hash(c) - 0.5) * 7; const tag = COLS[i % 8];
        return <div key={c} style={at(x, y, {width: cw, height: ch, transform: `translateY(${(1 - eout(k)) * -500}px) rotate(${rot * eout(k) + (1 - eout(k)) * 40}deg)`, background: '#fff', border: `7px solid ${INK}`, borderRadius: 22, boxShadow: '0 10px 0 rgba(0,0,0,.25)', overflow: 'hidden'})}>
          <div style={{height: 52, background: tag, borderBottom: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Txt s={28} sw={4}>STUDENT ID</Txt></div>
          <div style={at(34, 66, {width: 170, height: 170, borderRadius: 18, background: '#dbe4ff', border: `5px solid ${INK}`, overflow: 'hidden'})}>
            <div style={at(80 - 145, 92 - 145)}><Ball c={c} r={66} e={(['happy', 'smug', 'laugh', 'normal', 'proud'] as Expr[])[i % 5]} t={f + i * 31} acc={accOf(c)} blinkSeed={i} sy={1 + 0.02 * Math.sin(t * 3 + i)} /></div></div>
          <div style={at(0, 246, {width: cw, textAlign: 'center'})}><Txt s={36} c={INK} sw={0} style={{textShadow: 'none'}}>{(NAMES[c] || c).toUpperCase()}</Txt></div>
          <div style={at(12, 292, {width: cw - 24, textAlign: 'center', fontFamily: FRE, fontWeight: 700, fontSize: 25, color: '#495057', lineHeight: 1.12})}>{trait}</div>
          <div style={at(cw - 86, ch - 92, {transform: `rotate(-14deg) scale(${k < 1.6 ? 2 - eout(k - 0.6) : 1})`, opacity: cl(k - 0.6), border: '4px solid #2f9e44', borderRadius: 10, padding: '0 8px', fontFamily: LIL, fontSize: 24, color: '#2f9e44'})}>ENROLLED</div>
        </div>; })}
    </div>
    {lf < 5 && <AbsoluteFill style={{background: '#fff', opacity: 1 - lf / 5}} />}
  </AbsoluteFill>;
};
const Question: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS;
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, #ffd43b, #ff8a1f 60%, #c2255c)', overflow: 'hidden'}}>
    <div style={at(0, 170, {width: 1920, textAlign: 'center', transform: `scale(${back(lf / 18)})`})}><Txt s={96} sw={10}>{sc.p.q1}</Txt><Txt s={120} c={YEL} sw={12}>{sc.p.q2}</Txt></div>
    {CAST.map((c, i) => { const P0 = pp(c); const w = 1760 / CAST.length; const y = 940 - Math.min(70, w * 0.45);
      return <div key={c} style={at(80 + (i + 0.5) * w - 2.2 * Math.min(70, w * 0.45), y - 2.2 * Math.min(70, w * 0.45))}><Ball c={c} r={Math.min(70, w * 0.45)} e={i % 2 ? 'smug' : 'shock'} t={f} look={0} rot={Math.sin(t * 3 + i) * 8} acc={accOf(c)} /></div>; })}
    <div style={at(1720, 60, {transform: `rotate(${Math.sin(t * 6) * 15}deg)`})}><Emo n="red-question-mark" s={150} /></div>
  </AbsoluteFill>;
};
const FONTS = <style>{`@font-face{font-family:Lilita;src:url(${staticFile('lilita.woff2')})}@font-face{font-family:Fredoka;font-weight:600;src:url(${staticFile('fredoka600.woff2')})}@font-face{font-family:Fredoka;font-weight:700;src:url(${staticFile('fredoka700.woff2')})}`}</style>;
export const MultiVideo: React.FC<{tl: any}> = ({tl}) => {
  setTL(tl);
  const f = useCurrentFrame(); const si = sceneAt(f), sc = SCENES[si], li = lineAt(f); const L = li >= 0 ? LINES[li] : null;
  const showCap = L && L.spk === 'N' && f < L.end + 12 && sc.type !== 'question' && sc.type !== 'card' && sc.type !== 'roster';
  return <AbsoluteFill style={{background: '#2b2140'}}>{FONTS}
    {sc.type === 'room' && <Room sc={sc} f={f} li={li} />}
    {sc.type === 'card' && <Card sc={sc} f={f} />}
    {sc.type === 'fact' && <Fact sc={sc} f={f} />}
    {sc.type === 'hook' && <Hook sc={sc} f={f} />}
    {sc.type === 'roster' && <Roster sc={sc} f={f} />}
    {sc.type === 'question' && <Question sc={sc} f={f} />}
    {showCap && <Caption text={L!.text} p={(f - L!.start) / Math.max(1, L!.end - L!.start)} k={(f - L!.start) / FPS} />}
  </AbsoluteFill>;
};
