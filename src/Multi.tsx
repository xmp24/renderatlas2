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
type CS = {c: string; x: number; y: number; s: number; vis: boolean; moving: number; dir: number; outk: number; outw: string};
function walk(c: string, f: number, x0: number, moves: [number, number][]) {
  let x = x0, moving = 0, dir = 1;
  for (const [fr, tx] of moves) {
    if (fr > f) break;
    const dist = tx - x, trav = pp(c).spd * (f - fr) / FPS;
    if (trav >= Math.abs(dist)) x = tx; else { x += Math.sign(dist) * trav; moving = 1; dir = Math.sign(dist) || 1; break; }
  }
  return {x, moving, dir};
}
function castState(sc: Scene, f: number): CS[] {
  const p = sc.p, sl = sceneLines(sc.i);
  const cast: string[] = (p.cast || CAST).filter((c: string) => p.keep || !isOut(c, sc.start));
  const S = slots(cast.length, p.lay);
  return cast.map((c, k) => {
    let x = S[k].x, y = S[k].y, s = S[k].s, vis = true, moving = 0, dir = 1;
    if (p.pos && p.pos[c]) { x = p.pos[c][0]; y = p.pos[c][1]; s = p.pos[c][2] || s; }
    const mv: [number, number][] = [];
    let x0 = x;
    const el = sl.find((l) => (l.o.enter || []).includes(c) || (l.o.enterR || []).includes(c));
    if (el) { const fromR = (el.o.enterR || []).includes(c); const idx = (fromR ? el.o.enterR : el.o.enter).indexOf(c); const fr = el.start + 4 + idx * 14; if (f < fr) vis = false; x0 = fromR ? 2120 : -200; mv.push([fr, x]); }
    for (const l of sl) if (l.o.move && l.o.move[c] !== undefined) mv.push([l.start + 6, l.o.move[c]]);
    const ex = sl.find((l) => (l.o.exit || []).includes(c));
    if (ex) mv.push([ex.start + 20 + ex.o.exit.indexOf(c) * 10, ex.o.exitL ? -260 : 2180]);
    mv.sort((a, b) => a[0] - b[0]);
    if (mv.length) { const w = walk(c, f, x0, mv); x = w.x; moving = w.moving; dir = w.dir; }
    if (x < -240 || x > 2160) vis = false;
    const ol = sl.find((l) => [].concat(l.o.out || []).includes(c as never)); let outk = 0, outw = '';
    if (ol && f >= ol.start + 20) { outk = (f - ol.start - 20) / 40; outw = ol.o.outw || 'ELIMINATED'; if (f > ol.end + 50) { const w = walk(c, f, x, [[ol.end + 50, ol.o.outL ? -260 : 2180]]); x = w.x; moving = 1; dir = w.dir; if (x < -240 || x > 2160) vis = false; } }
    return {c, x, y, s, vis, moving, dir, outk, outw};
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
    {tm && tm.v > 0 && (() => { const v = Math.max(0, Math.round(tm.v - (f - tm.fr) / FPS * (latest(sl, f, 'trate')?.v || 6))); const hot = v <= 10;
      return <div style={at(820, 26, {width: 280, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, background: hot ? '#ffe3e3' : '#fff', border: `6px solid ${INK}`, borderRadius: 24, padding: '4px 10px', transform: `scale(${hot ? 1 + Math.abs(Math.sin(t * 6)) * 0.06 : 1})`})}>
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
  // camera: slow drift, gentle lean towards the speaker, close-up on cu lines
  let cx = 960 + Math.sin(lf / FPS * 0.22 + sc.i) * 26, cy = 540 + Math.sin(lf / FPS * 0.17 + sc.i) * 8, zs = 1.04 + 0.03 * Math.sin(lf / FPS * 0.16 + sc.i * 1.3);
  if (spkC && !hookOv) { const k = eio((f - cur!.start) / 40); cx += (cl(spkC.x, 400, 1520) - 960) * 0.12 * k; }
  const cu = !hookOv && cur && cur.o.cu && spkC && f < cur.end;
  if (cu) { const k = eio((f - cur!.start) / 18); cx = cx + (cl(spkC!.x, 560, 1360) - cx) * k; cy = cy + (cl(spkC!.y - 140, 380, 560) - cy) * k; zs = zs + (1.5 + 0.03 * ((f - cur!.start) / FPS) - zs) * k; }
  let rotW = 0, shx = 0, shy = 0;
  if (has('tilt')) rotW = Math.sin(t * 0.9) * 2.6;
  if (has('tilt2')) { const q = collect(sl, f, 'fx').find((x) => x.v === 'tilt2'); const k = q ? cl((f - q.fr) / 600) : 1; rotW = Math.sin(t * 1.1) * 3 + 7 * k; }
  const qk = lat('quake'); if (qk && f - qk.fr < 50) { const a = (1 - (f - qk.fr) / 50) * 16; shx = Math.sin(f * 2.1) * a; shy = Math.cos(f * 2.7) * a; }
  if (has('storm')) { shx += Math.sin(f * 0.7) * 2; }
  const slide = !hookOv ? 1 - eout(lf / 16) : 0;
  const W2S = (x: number, y: number) => ({x: (x - cx) * zs + 960 + slide * -240, y: (y - cy) * zs + 540});
  const tint = p.tod === 'eve' ? 'rgba(255,120,50,.16)' : p.tod === 'night' ? 'rgba(20,30,100,.38)' : p.tod === 'storm' ? 'rgba(20,30,60,.42)' : 'rgba(0,0,0,0)';
  const allOut = new Set(OUTS.filter((o) => o.fr <= f).map((o) => o.c));
  const holds: Record<string, string> = {}; for (const q of collect(sl, f, 'hold')) { const [c, e] = String(q.v).split(':'); if (e) holds[c] = e; else delete holds[c]; }
  if (hookOv?.holds) Object.assign(holds, hookOv.holds);
  const extraAcc: Record<string, string[]> = {}; for (const q of collect(sl, f, 'acc')) { const [c, a] = String(q.v).split(':'); (extraAcc[c] = extraAcc[c] || []).push(a); }
  const reactAll = lat('react');
  const balls = visible.map((c, k) => {
    const P0 = pp(c.c); const isS = !!cur && (cur.spk === c.c || cur.spk === 'ALL' || (cur.o.duo || []).includes(c.c));
    let x = c.x, y = c.y, sx = 1, sy = 1, rot = 0; const tt = t + P0.ph;
    y -= Math.abs(Math.sin(tt * P0.bf * Math.PI * 0.5)) * P0.ba * 0.6; x += Math.sin(tt * 0.37 * P0.bf) * P0.sway; rot = Math.sin(tt * P0.bf * 0.8) * P0.wob;
    if (has('dance')) { y -= Math.abs(Math.sin(t * Math.PI * (1.8 + P0.bf * 0.15) + k)) * 30 * P0.hop; rot = Math.sin(t * 4 + k) * 12; }
    if (c.moving) { const st = Math.abs(Math.sin(t * P0.spd / 38)); y -= st * 26 * P0.hop; rot = c.dir * 8 + Math.sin(t * P0.spd / 38) * 4; sy = 1 - st * 0.05; }
    if (isS && cur) { const env = 0.5 + 0.5 * Math.abs(Math.sin((f - cur.start) * 0.42 + k)); sy *= 1 + env * 0.06; sx *= 1 - env * 0.04; y -= env * 6; }
    if (isS && cur && cur.o.hop) { const h = (f - cur.start) / 26; if (h < 1) y -= Math.sin(h * Math.PI) * 90 * P0.hop; }
    if (isS && cur && cur.o.shake && f - cur.start < 45) x += Math.sin((f - cur.start) * 1.9) * 9;
    if (cur && cur.spk === 'ALL') { const h = (f - cur.start - k * 3) / 22; if (h > 0 && h < 1) y -= Math.sin(h * Math.PI) * 55 * P0.hop; }
    if (has('panic') && !(cur?.o.calm || []).includes(c.c)) { x += Math.sin(t * (2.5 + k * 0.4) + k * 2) * (90 + k * 8); y -= Math.abs(Math.sin(t * (8 + k))) * 36; rot = Math.sin(t * 10 + k) * 14; }
    if (has('shiver') || has('storm')) x += Math.sin(f * 2.3 + k) * 3;
    if (has('sleep')) { sy *= 0.96; rot = Math.sin(t * 0.8 + k) * 4; }
    if (rotW) y += Math.sin(t * 0.9) * (x - 960) * 0.02;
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
    {sorted.map(({c, x, y, sx, sy, rot, e, look, acc, gray}) => { const r = BR * pp(c.c).r * c.s; const hold = holds[c.c];
      return <div key={c.c} style={at(x - r - 20, y - r - 20)}>
        <div style={at(r * 0.15 + 20, r * 1.85 + 20, {width: r * 1.7, height: r * 0.32, borderRadius: '50%', background: 'rgba(0,0,0,.22)'})} />
        <Ball c={c.c} r={r} e={e} t={f} look={c.moving ? c.dir : look} sx={sx} sy={sy} rot={rot} acc={acc} gray={gray} blinkSeed={hash(c.c) * 9} />
        {hold && <div style={at(r * 1.55 + 20, r * 0.7 + 20, {transform: `rotate(${Math.sin(t * 3 + x) * 10}deg)`})}><Emo n={hold} s={r * 0.95} /></div>}
      </div>; })}
    {has('waves') && <div style={{opacity: 0.55}}><Waves t={t + 1.3} y={(p.wavey || 930) + 60} col="#1c6fb0" /></div>}
    {waterQ && (() => { const lvl = 1080 - eout((f - waterQ.fr) / 900) * 420; return <div style={at(-140, lvl, {width: 2200, height: 1200, background: 'linear-gradient(#5fb4f0cc, #1d5f9ecc)', borderTop: `6px solid ${INK}`})} />; })()}
  </div>;
  // pops (emoji above a ball), stamps (elimination), signs
  const pops = !hookOv ? sl.filter((l) => l.o.pop && f >= l.start && f < l.end + 30) : [];
  const signL = !hookOv ? [...sl].reverse().find((l) => l.o.sign && l.start <= f) : null; const sign = signL && f <= Math.max(signL.end, signL.start + 240) ? {v: signL.o.sign, fr: signL.start} : null; const stamp = cur && cur.o.stamp ? {v: cur.o.stamp, fr: cur.start} : null;
  let bubble: any = null;
  if (cur && cur.spk !== 'N' && f < cur.end + 6) {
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
  const lf = f - sc.start, t = f / FPS, p = sc.p, col = COLS[(p.col ?? 0) % 8];
  const k = back(lf / 22), out = cl((lf - (sc.end - sc.start - 10)) / 10);
  const alive = CAST.filter((c) => !isOut(c, sc.start));
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, ${col}, ${col}cc 50%, #2b2140 140%)`, overflow: 'hidden'}}>
    {Array.from({length: 18}, (_, i) => <div key={i} style={at(((i * 211 + lf * (4 + i % 3)) % 2100) - 90, (i * 97) % 1080, {width: 40, height: 40, borderRadius: i % 2 ? 8 : 20, background: '#ffffff33', transform: `rotate(${lf * 3 + i * 40}deg)`})} />)}
    <div style={at(510, 120, {width: 900, height: 560, transform: `perspective(1600px) rotateX(${(1 - k) * 80}deg) translateY(${out * -900}px)`, transformOrigin: 'top center'})}>
      <div style={{width: 900, height: 560, background: '#fff', border: `10px solid ${INK}`, borderRadius: 40, boxShadow: '0 20px 0 rgba(0,0,0,.3)', overflow: 'hidden'}}>
        <div style={{height: 130, background: '#e03131', borderBottom: `10px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18}}>{p.emoji && <Emo n={p.emoji} s={84} />}<Txt s={78} sw={8}>{p.label}</Txt></div>
        <div style={{textAlign: 'center', marginTop: 46, padding: '0 30px'}}><Txt s={p.title.length > 18 ? 92 : p.title.length > 12 ? 112 : 140} c={INK} sw={0} style={{textShadow: 'none'}}>{p.title}</Txt></div>
        {p.sub && <div style={{textAlign: 'center', marginTop: 18}}><Txt s={50} c={ORA} sw={6}>{p.sub}</Txt></div>}
      </div>
    </div>
    {alive.map((c, i) => { const P0 = pp(c); const w = Math.min(150, 1800 / alive.length); const y = 1010 - Math.abs(Math.sin(t * P0.bf * 1.6 + P0.ph)) * 40 - eout((lf - i * 3) / 20) * 70;
      return <div key={c} style={at(960 + (i - (alive.length - 1) / 2) * w - 72, y - 72)}><Ball c={c} r={56} e={i % 3 === 0 ? 'happy' : (p.mood || 'normal')} t={f} look={Math.sin(t + i)} rot={Math.sin(t * 2 + i) * 8} acc={accOf(c)} /></div>; })}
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
const Hook: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, D = sc.end - sc.start, t = f / FPS, shots = sc.p.shots;
  const n = shots.length, T = (D - 150) / n; const k = Math.min(n - 1, Math.floor(lf / T)); const sh = shots[k];
  const title = lf > n * T, lfs = title ? lf - n * T : lf - k * T;
  const cast = sh.cast.filter((c: string) => P[c]);
  const cs: CS[] = slots(cast.length, sh.lay).map((s, i) => ({c: cast[i], x: s.x, y: s.y, s: s.s, vis: true, moving: 0, dir: 1, outk: sh.out === cast[i] ? 1 : 0, outw: 'ELIMINATED'}));
  const fake: Scene = {type: 'room', start: sc.start + Math.round(k * T), end: sc.end, p: {...sh, hud: ''}, i: 900 + k};
  return <AbsoluteFill>
    {!title && <AbsoluteFill style={{transform: `scale(${1.06 + lfs / T * 0.12}) rotate(${(k % 2 ? 1 : -1) * 1.2}deg)`}}>
      <Room sc={fake} f={f} li={-1} hookOv={{cs, fx: sh.fx || [], p: fake.p, flags: sh.flags || {}, holds: sh.holds, cur: {spk: sh.spk || 'ALL', o: {expr: sh.expr}, start: fake.start, end: fake.start + 999, i: -5 - k, text: '', sc: -1}}} /></AbsoluteFill>}
    {!title && <div style={at(0, 380, {width: 1920, textAlign: 'center', transform: `scale(${back(lfs / 14)}) rotate(-3deg)`})}><Txt s={150} c={YEL} sw={14}>{sh.word}</Txt></div>}
    {title && <AbsoluteFill style={{background: 'radial-gradient(circle, #ff8a1f, #c2255c 70%, #2b2140)'}}>
      {CAST.map((c, i) => { const a = (i / CAST.length) * Math.PI * 2 + t * 0.5; return <div key={c} style={at(960 + Math.cos(a) * 760 - 80, 540 + Math.sin(a) * 380 - 80)}><Ball c={c} r={70} e={['shock', 'angry', 'laugh', 'scared'][i % 4] as Expr} t={f} rot={Math.sin(t * 5 + i) * 12} acc={accOf(c, sc.p.acc || [])} /></div>; })}
      <div style={at(0, 330, {width: 1920, textAlign: 'center', transform: `scale(${back(lfs / 16)})`})}><Txt s={120} sw={13}>{sc.p.t1}</Txt><Txt s={120} c={YEL} sw={13}>{sc.p.t2}</Txt></div>
    </AbsoluteFill>}
    <AbsoluteFill style={{background: '#fff', opacity: cl(1 - lfs / 6) * 0.8}} />
  </AbsoluteFill>;
};
const Question: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS;
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, #ffd43b, #ff8a1f 60%, #c2255c)', overflow: 'hidden'}}>
    <div style={at(0, 170, {width: 1920, textAlign: 'center', transform: `scale(${back(lf / 18)})`})}><Txt s={96} sw={10}>{sc.p.q1}</Txt><Txt s={120} c={YEL} sw={12}>{sc.p.q2}</Txt></div>
    {CAST.map((c, i) => { const P0 = pp(c); const w = 1760 / CAST.length; const y = 840 - Math.abs(Math.sin(t * P0.bf * 1.4 + P0.ph)) * 50;
      return <div key={c} style={at(80 + (i + 0.5) * w - 76, y - 76)}><Ball c={c} r={Math.min(70, w * 0.45)} e={i % 2 ? 'smug' : 'shock'} t={f} look={0} rot={Math.sin(t * 3 + i) * 8} acc={accOf(c)} /></div>; })}
    <div style={at(1720, 60, {transform: `rotate(${Math.sin(t * 6) * 15}deg)`})}><Emo n="red-question-mark" s={150} /></div>
  </AbsoluteFill>;
};
const FONTS = <style>{`@font-face{font-family:Lilita;src:url(${staticFile('lilita.woff2')})}@font-face{font-family:Fredoka;font-weight:600;src:url(${staticFile('fredoka600.woff2')})}@font-face{font-family:Fredoka;font-weight:700;src:url(${staticFile('fredoka700.woff2')})}`}</style>;
export const MultiVideo: React.FC<{tl: any}> = ({tl}) => {
  setTL(tl);
  const f = useCurrentFrame(); const si = sceneAt(f), sc = SCENES[si], li = lineAt(f); const L = li >= 0 ? LINES[li] : null;
  const showCap = L && L.spk === 'N' && f < L.end + 12 && sc.type !== 'question' && sc.type !== 'card';
  return <AbsoluteFill style={{background: '#2b2140'}}>{FONTS}
    {sc.type === 'room' && <Room sc={sc} f={f} li={li} />}
    {sc.type === 'card' && <Card sc={sc} f={f} />}
    {sc.type === 'fact' && <Fact sc={sc} f={f} />}
    {sc.type === 'hook' && <Hook sc={sc} f={f} />}
    {sc.type === 'question' && <Question sc={sc} f={f} />}
    {showCap && <Caption text={L!.text} p={(f - L!.start) / Math.max(1, L!.end - L!.start)} k={(f - L!.start) / FPS} />}
  </AbsoluteFill>;
};
