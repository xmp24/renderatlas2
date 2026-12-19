// V2 "The Richest Countries Moved Into One House" — Nation Games style sitcom engine (countryballs from HospChars)
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import TLraw from './HouseTimeline.json';
import {Ball, Expr, FlagDot, INK} from './HospChars';
import {EMO} from './emoji';

const TL: any = TLraw;
const FPS = 60;
export const HOUSE_FRAMES: number = TL.total;
type Line = {i: number; spk: string; text: string; start: number; end: number; o: any; env: number[]; sc: number};
type Scene = {type: string; start: number; end: number; p: any; i: number};
const LINES: Line[] = TL.lines; const SCENES: Scene[] = TL.scenes;
const CAST: string[] = TL.cast; const NAMES: Record<string, string> = TL.names;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eout = (v: number) => 1 - Math.pow(1 - cl(v), 3);
const back = (v: number) => { v = cl(v); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2); };
const hash = (s: string) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h / 9973; };
const LIL = 'Lilita'; const FRE = 'Fredoka'; const YEL = '#ffd23f', ORA = '#ff8a1f';
const P: Record<string, {bf: number; ba: number; sway: number; spd: number; r: number; acc: string[]; ph: number; hop: number; wob: number}> = {
  US: {bf: 2.5, ba: 13, sway: 7, spd: 560, r: 1.1, acc: ['cap'], ph: 0.1, hop: 1.35, wob: 3},
  UK: {bf: 1.1, ba: 3.5, sway: 1.5, spd: 300, r: 0.97, acc: ['tophat'], ph: 1.7, hop: 0.55, wob: 0.5},
  DE: {bf: 0.9, ba: 2.5, sway: 0, spd: 360, r: 1.0, acc: [], ph: 2.9, hop: 0.45, wob: 0},
  FR: {bf: 1.4, ba: 5, sway: 9, spd: 250, r: 0.95, acc: ['beret'], ph: 0.6, hop: 0.8, wob: 4},
  IT: {bf: 2.1, ba: 9, sway: 11, spd: 430, r: 1.0, acc: ['chefhat'], ph: 3.7, hop: 1.0, wob: 5},
  JP: {bf: 3.1, ba: 5.5, sway: 2, spd: 480, r: 0.9, acc: ['headband'], ph: 4.4, hop: 1.1, wob: 1},
  CA: {bf: 1.7, ba: 7, sway: 4, spd: 380, r: 0.98, acc: ['toque'], ph: 5.2, hop: 0.9, wob: 2},
  AU: {bf: 1.3, ba: 10, sway: 13, spd: 330, r: 1.03, acc: ['akubra'], ph: 2.2, hop: 1.2, wob: 6},
  ES: {bf: 1.9, ba: 8, sway: 10, spd: 290, r: 0.97, acc: ['flower'], ph: 6.1, hop: 1.0, wob: 4},
  CH: {bf: 0.7, ba: 2, sway: 0, spd: 320, r: 1.02, acc: ['monocle'], ph: 1.1, hop: 0.4, wob: 0},
};
const BR = 74;
const BG: Record<string, string> = {front: 'h_front', living: 'h_living', kitchen: 'h_kitchen', bath: 'h_bath', garden: 'h_garden', roof: 'h_roof'};
const DAYCOL = ['#ff6b6b', '#ffa94d', '#4dabf7', '#51cf66', '#845ef7', '#f06595', '#ffd43b'];
const DAYNAME = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const Emo: React.FC<{n: string; s: number; style?: React.CSSProperties}> = ({n, s, style}) =>
  <svg width={s} height={s} viewBox="0 0 36 36" style={{overflow: 'visible', ...style}} dangerouslySetInnerHTML={{__html: EMO[n] || ''}} />;
const at = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});
const Txt: React.FC<{s: number; c?: string; st?: string; sw?: number; children: any; style?: React.CSSProperties; f?: string}> = ({s, c = '#fff', st = INK, sw, children, style, f = LIL}) =>
  <div style={{fontFamily: f, fontSize: s, color: c, WebkitTextStroke: `${sw ?? s * 0.09}px ${st}`, paintOrder: 'stroke fill', lineHeight: 1.05, textShadow: `0 ${s * 0.07}px 0 ${st}`, ...style}}>{children}</div>;
const Panel: React.FC<{x: number; y: number; w: number; k: number; children: any; bg?: string; rot?: number}> = ({x, y, w, k, children, bg = '#fff', rot = 0}) =>
  <div style={at(x, y, {width: w, background: bg, border: `8px solid ${INK}`, borderRadius: 24, padding: '10px 18px', boxShadow: '0 10px 0 rgba(0,0,0,.28)', transform: `scale(${back(k)}) rotate(${rot}deg)`, transformOrigin: 'top center'})}>{children}</div>;

// ---------- layouts
function slots(room: string, n: number, hug = 0, act = ''): {x: number; y: number; s: number}[] {
  const out: {x: number; y: number; s: number}[] = [];
  for (let k = 0; k < n; k++) {
    if (room === 'bath') out.push({x: 1440 - k * 152, y: 815 + (k % 2) * 14, s: 1});
    else if (room === 'garden') { // two groups, grill/table stays clear in the middle
      const left = k < 4; const j = left ? k : k - 4;
      out.push(act === 'bbq' ? {x: left ? 150 + j * 165 : 1250 + j * 150, y: 770 + (j % 2) * 22, s: 0.95} : {x: 300 + k * 165, y: 705 + (k % 2) * 10, s: 0.95});
    } else if (room === 'roof') { const w = hug ? 120 : 175; out.push({x: 960 + (k - (n - 1) / 2) * w, y: 815 - (k % 2) * 8, s: 1}); }
    else if (act === 'inspect') out.push({x: 170 + k * 162, y: 790 + (k % 2) * 30, s: 1 - (k % 2 ? 0 : 0.06)});
    else { const w = Math.min(195, 1500 / Math.max(1, n)); out.push({x: 960 + (k - (n - 1) / 2) * w, y: 790 + (k % 2) * 30, s: 1 - (k % 2 ? 0 : 0.06)}); }
  }
  return out;
}
const lineAt = (f: number) => { let lo = 0, hi = LINES.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (LINES[m].start <= f) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
const sceneAt = (f: number) => { for (let i = SCENES.length - 1; i >= 0; i--) if (SCENES[i].start <= f) return i; return 0; };
const SL: Record<number, Line[]> = {}; for (const l of LINES) (SL[l.sc] = SL[l.sc] || []).push(l);
const sceneLines = (si: number) => SL[si] || [];
function latest(sl: Line[], f: number, k: string): {v: any; fr: number} | null { let r: any = null; for (const l of sl) if (l.start <= f && l.o[k] !== undefined) r = {v: l.o[k], fr: l.start}; return r; }

type CS = {c: string; x: number; y: number; vis: boolean; moving: number; dir: number; r: number; hold?: string};
function walk(c: string, f: number, x0: number, moves: [number, number][]) {
  let x = x0, moving = 0, dir = 1;
  for (const [fr, tx] of moves) {
    if (fr > f) break;
    const dist = tx - x, trav = P[c].spd * (f - fr) / FPS;
    if (trav >= Math.abs(dist)) x = tx; else { x += Math.sign(dist) * trav; moving = 1; dir = Math.sign(dist) || 1; break; }
  }
  return {x, moving, dir};
}
const ALLY: Record<number, string[]> = {1: ['UK', 'CA', 'AU'], 2: ['US', 'IT', 'ES'], 3: ['FR', 'JP', 'DE']};
function castState(sc: Scene, f: number): CS[] {
  const p = sc.p, sl = sceneLines(sc.i), room = p.room;
  let cast: string[] = [...(p.cast || [])];
  if (p.act === 'arrive') cast = ['DE', 'UK', 'JP', 'US', 'IT', 'FR', 'CA', 'AU', 'ES'];
  const hug = latest(sl, f, 'hug');
  const sw = room === 'bath' ? latest(sl, f, 'swap') : null;
  let order = [...cast];
  if (sw) order = order.filter((c) => c !== 'AU').concat(['US']);
  const S = slots(room, order.length, hug ? 1 : 0, p.act);
  const out: CS[] = [];
  const ally = p.act === 'alliance' ? sl.filter((l) => l.o.ally) : [];
  order.forEach((c, k) => {
    let {x, y} = S[k]; let vis = true, moving = 0, dir = 1;
    const r = BR * P[c].r * S[k].s;
    if (p.act === 'arrive') {
      const el = sl.find((l) => (l.o.enter || []).includes(c));
      if (!el) vis = false; else { const fr = el.start + 6 + el.o.enter.indexOf(c) * 22; if (f < fr) vis = false; else { const w = walk(c, f, -180, [[fr, x]]); x = w.x; moving = w.moving; dir = w.dir; } }
    }
    if (ally.length) { // huddle into alliance groups
      const mv: [number, number][] = [];
      for (const l of ally) { const g = l.o.ally; const grp = ALLY[g]; if (grp.includes(c)) mv.push([l.start + 10 + grp.indexOf(c) * 8, (g === 1 ? 330 : g === 2 ? 1590 : 960) + (grp.indexOf(c) - 1) * 125]); }
      const w = walk(c, f, x, mv); x = w.x; moving = w.moving; dir = w.dir;
    }
    const ex = sl.find((l) => (l.o.exit || []).includes(c));
    if (ex && f >= ex.start + 30) { const w = walk(c, f, x, [[ex.start + 30, 2150]]); x = w.x; moving = w.moving; dir = w.dir; if (x > 2100) vis = false; }
    if (room === 'bath' && c === 'ES') {
      const s1 = sl.find((l) => l.o.sneak === 1), s3 = sl.find((l) => l.o.sneak === 3); const mv: [number, number][] = [];
      if (s1) mv.push([s1.start + 20, 1560]); if (s3) mv.push([s3.start + 40, S[k].x]);
      const w = walk(c, f, S[k].x, mv); x = w.x; moving = w.moving; dir = w.dir;
    }
    if (room === 'bath' && sw && c === 'US') { const w = walk(c, f, 1700, [[sw.fr + 10, S[k].x]]); x = w.x; moving = w.moving; dir = w.dir; }
    if (p.act === 'camera' && c === 'CA') { const w = walk(c, f, 300, [[sc.start + 40, 1350]]); x = w.x; moving = w.moving; dir = w.dir; }
    out.push({c, x, y, vis, moving, dir, r});
  });
  if (room === 'bath' && sw) { const sp2 = latest(sl, f, 'spider'); if (sp2 && sp2.v === 2) { const w = walk('AU', f, 1720, [[sp2.fr + 20, 1560]]); out.push({c: 'AU', x: w.x, y: 815, vis: true, moving: w.moving, dir: w.dir, r: BR * P.AU.r, hold: 'spider'}); } }
  if (p.act === 'inspect') { // Switzerland, the landlord, walks in and out
    const insl = LINES.filter((l) => SCENES[l.sc].p.act === 'inspect'); const el = insl.find((l) => (l.o.enter || []).includes('CH')); const ex = insl.find((l) => (l.o.exit || []).includes('CH'));
    if (el && f >= el.start) { const mv: [number, number][] = [[el.start + 10, 1740]]; if (ex) mv.push([ex.start + 20, 2200]); const w = walk('CH', f, 2150, mv); if (w.x < 2120) out.push({c: 'CH', x: w.x, y: 700, vis: true, moving: w.moving, dir: w.dir, r: BR * 1.15}); }
  }
  return out;
}
const REACT: Record<string, Expr> = {angry: 'scared', furious: 'shock', laugh: 'happy', cry: 'sad', sad: 'sad', shock: 'shock', scared: 'scared'};

// ---------- props
const Stink: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => <div style={at(x, y)}>
  {Array.from({length: 7}, (_, i) => { const tt = (t * 0.6 + i / 7) % 1; return <div key={i} style={at(Math.sin(i * 2.1 + t * 2) * 60 - 50, -tt * 360, {width: 120 + i * 8, height: 90, borderRadius: '50%', background: '#9be15d', opacity: 0.55 * (1 - tt), filter: 'blur(8px)'})} />; })}
  {Array.from({length: 3}, (_, i) => <svg key={'w' + i} width={60} height={140} style={at(-80 + i * 60, -200 - ((t * 80 + i * 40) % 120))}><path d={`M30,140 Q${10 + 20 * Math.sin(t * 4 + i)},100 30,70 Q50,40 30,0`} stroke="#5c940d" strokeWidth={6} fill="none" opacity={0.7} /></svg>)}
</div>;
const Fridge: React.FC<{x: number; y: number; open: number; labels: number; empty?: number}> = ({x, y, open, labels, empty}) => <div style={at(x - 150, y - 520)}>
  <div style={{position: 'absolute', width: 300, height: 520, background: 'linear-gradient(90deg,#f8f9fa,#dee2e6)', border: `7px solid ${INK}`, borderRadius: 26}} />
  {open > 0 ? <>
    <div style={at(14, 14, {width: 272, height: 492, background: '#e7f5ff', borderRadius: 14})}>
      {[120, 240, 360].map((yy) => <div key={yy} style={at(0, yy, {width: 272, height: 8, background: '#a5d8ff'})} />)}
      {empty ? <div style={at(80, 140)}><Emo n="red-question-mark" s={120} /></div> : <><div style={at(30, 50)}><Emo n="cheese-wedge" s={70} /></div><div style={at(140, 170)}><Emo n="pretzel" s={64} /></div><div style={at(40, 290)}><Emo n="glass-of-milk" s={64} /></div></>}
    </div>
    <div style={at(296, -4, {width: 110, height: 528, background: 'linear-gradient(90deg,#ced4da,#f1f3f5)', border: `7px solid ${INK}`, borderRadius: 18, transform: 'skewY(-8deg)', transformOrigin: 'left center'})} />
  </> : <>
    <div style={at(0, 170, {width: 300, height: 7, background: INK})} />
    <div style={at(246, 60, {width: 16, height: 80, background: '#868e96', borderRadius: 8})} /><div style={at(246, 230, {width: 16, height: 120, background: '#868e96', borderRadius: 8})} />
  </>}
  {labels > 0 && !open && [0, 1, 2, 3, 4].map((i) => <div key={i} style={at(30 + (i % 2) * 110, 200 + i * 52, {background: YEL, border: `3px solid ${INK}`, padding: '2px 10px', fontFamily: LIL, fontSize: 22, transform: `rotate(${(i % 2 ? 4 : -3)}deg) scale(${back(labels)})`})}>{['DE · YOGURT', 'NICHT ANFASSEN', 'DE ONLY', 'MO-FR', 'DE · 3/5'][i]}</div>)}
</div>;
const Bins: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => <div style={at(x, y)}>
  {[['#ffd43b', 'PLASTIC'], ['#4dabf7', 'PAPER'], ['#51cf66', 'GLASS'], ['#a0522d', 'BIO'], ['#495057', 'REST']].map(([c, n], i) =>
    <div key={n} style={at(i * 118, -150, {width: 104, height: 150, background: c, border: `6px solid ${INK}`, borderRadius: '10px 10px 16px 16px', transform: `scale(${back(k * 2 - i * 0.15)})`, transformOrigin: 'bottom'})}>
      <div style={{fontFamily: LIL, fontSize: 19, color: '#fff', WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill', textAlign: 'center', marginTop: 50}}>{n}</div>
      <div style={at(-10, -16, {width: 112, height: 20, background: c, border: `6px solid ${INK}`, borderRadius: 8})} />
    </div>)}
</div>;
const Door: React.FC<{x: number; y: number; t: number; sign: string; steam: number; notes: number; timer: number; tf: number}> = ({x, y, t, sign, steam, notes, timer, tf}) => <div style={at(x - 130, y - 430)}>
  <div style={{position: 'absolute', width: 260, height: 430, background: 'linear-gradient(90deg,#a9714b,#8b5a3c)', border: `8px solid ${INK}`, borderRadius: '16px 16px 0 0'}}>
    <div style={at(26, 30, {width: 190, height: 150, border: `5px solid #5c3a24`, borderRadius: 10})} /><div style={at(26, 210, {width: 190, height: 170, border: `5px solid #5c3a24`, borderRadius: 10})} />
    <div style={at(205, 220, {width: 26, height: 26, borderRadius: '50%', background: YEL, border: `4px solid ${INK}`})} />
  </div>
  <div style={at(40, 70, {background: '#e03131', border: `5px solid ${INK}`, borderRadius: 10, padding: '6px 14px', transform: `rotate(${Math.sin(t * 3) * 3}deg)`})}><Txt s={34} sw={5}>{sign}</Txt></div>
  {steam > 0 && Array.from({length: 6}, (_, i) => { const tt = (t * 0.5 + i / 6) % 1; return <div key={i} style={at(20 + i * 40, -tt * 200, {width: 90, height: 70, borderRadius: '50%', background: '#fff', opacity: 0.55 * (1 - tt), filter: 'blur(10px)'})} />; })}
  {notes > 0 && Array.from({length: 5}, (_, i) => { const tt = (t * 0.7 + i / 5) % 1; return <div key={'n' + i} style={at(200 + Math.sin(tt * 9 + i) * 40 + tt * 120, 80 - tt * 260, {opacity: 1 - tt, transform: `rotate(${Math.sin(t * 5 + i) * 20}deg)`})}><Emo n="musical-note" s={64} /></div>; })}
  {timer > 0 && <div style={at(-60, 160, {transform: `scale(${back(timer * 2)}) rotate(${Math.sin(t * 8) * 6}deg)`})}><Emo n="stopwatch" s={120} />
    <div style={at(130, 30, {background: '#fff', border: `5px solid ${INK}`, borderRadius: 12, padding: '2px 12px'})}><Txt s={40} c="#e03131" sw={0} style={{textShadow: 'none'}}>{`0${Math.max(0, 4 - Math.floor(tf / 60) % 5)}:${String(59 - (Math.floor(tf) % 60)).padStart(2, '0')}`}</Txt></div></div>}
</div>;
const Grill: React.FC<{x: number; y: number; t: number; lit: number}> = ({x, y, t, lit}) => <div style={at(x - 170, y - 150)}>
  {lit > 0 && Array.from({length: 8}, (_, i) => { const tt = (t * 0.35 + i / 8) % 1; return <div key={i} style={at(60 + Math.sin(i * 3 + t) * 50 + tt * 60, -40 - tt * 420, {width: 120 + tt * 120, height: 90 + tt * 80, borderRadius: '50%', background: '#dee2e6', opacity: 0.5 * (1 - tt), filter: 'blur(12px)'})} />; })}
  <div style={at(20, 60, {width: 300, height: 90, background: '#343a40', border: `7px solid ${INK}`, borderRadius: '0 0 120px 120px'})} />
  <div style={at(40, 150, {width: 10, height: 120, background: INK, transform: 'rotate(12deg)'})} /><div style={at(290, 150, {width: 10, height: 120, background: INK, transform: 'rotate(-12deg)'})} />
  {lit > 0 && [0, 1, 2, 3].map((i) => <div key={i} style={at(50 + i * 62, -10 + Math.sin(t * 9 + i) * 6, {transform: `scaleY(${1 + Math.sin(t * 13 + i * 2) * 0.15})`, transformOrigin: 'bottom'})}><Emo n="fire" s={78} /></div>)}
  <div style={at(14, 50, {width: 312, height: 16, background: '#868e96', border: `5px solid ${INK}`, borderRadius: 6})} />
  {lit > 0 && [0, 1, 2].map((i) => <div key={'s' + i} style={at(50 + i * 90, 0, {transform: `rotate(${-20 + i * 15 + Math.sin(t * 2 + i) * 4}deg)`})}><Emo n="hot-dog" s={84} /></div>)}
</div>;
const Thermo: React.FC<{temp: string; t: number; spin: number; k: number}> = ({temp, t, spin, k}) => {
  let n = parseFloat(temp); if (spin) n = 10 + Math.floor(((Math.sin(t * 7) + 1) / 2) * 26);
  const cel = temp.includes('°C') || spin; const v = temp === '72' ? 1 : cel ? cl((n - 8) / 28) : 0.5;
  const col = temp === '72' ? '#e8590c' : v < 0.3 ? '#1c7ed6' : v < 0.55 ? '#37b24d' : v < 0.75 ? '#f59f00' : '#e03131';
  return <div style={at(1590, 210, {width: 280, height: 330, transform: `scale(${back(k * 2)}) rotate(${spin ? Math.sin(t * 30) * 3 : 0}deg)`, transformOrigin: 'top right'})}>
    <div style={{position: 'absolute', width: 280, height: 330, background: '#f8f9fa', border: `8px solid ${INK}`, borderRadius: 40, boxShadow: '0 12px 0 rgba(0,0,0,.25)'}} />
    <div style={at(30, 16, {width: 220, textAlign: 'center'})}><Txt s={30} c={INK} sw={0} style={{textShadow: 'none'}}>THERMOSTAT</Txt></div>
    <svg width={220} height={220} style={at(30, 60)} viewBox="-110 -110 220 220">
      <circle r={96} fill="#fff" stroke={INK} strokeWidth={8} /><path d="M-70,60 A92,92 0 1 1 70,60" fill="none" stroke="url(#tg)" strokeWidth={18} strokeLinecap="round" />
      <defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stopColor="#1c7ed6" /><stop offset=".5" stopColor="#40c057" /><stop offset="1" stopColor="#e03131" /></linearGradient></defs>
      <g transform={`rotate(${-130 + 260 * v})`}><path d="M-8,0 L0,-78 L8,0 Z" fill={INK} /></g><circle r={12} fill={INK} />
    </svg>
    <div style={at(0, 262, {width: 280, textAlign: 'center'})}><Txt s={60} c={col} sw={6}>{spin ? `${n}°C` : temp === '72' ? '72°F' : temp}</Txt></div>
  </div>;
};
const Board: React.FC<{k: number; n: number}> = ({k, n}) => <div style={{transform: `scale(${back(k * 2)})`, transformOrigin: 'bottom center'}}>
  <div style={{width: 200, height: 250, background: '#c08552', border: `6px solid ${INK}`, borderRadius: 14, padding: 12, boxSizing: 'border-box'}}>
    <div style={{background: '#fff', height: '100%', borderRadius: 6, padding: '8px 10px', boxSizing: 'border-box'}}>
      <div style={{fontFamily: LIL, fontSize: 22, color: INK, textAlign: 'center'}}>HOUSE RULES</div>
      {Array.from({length: 7}, (_, i) => <div key={i} style={{display: 'flex', gap: 6, alignItems: 'center', marginTop: 6}}><div style={{fontFamily: LIL, fontSize: 14, color: '#e03131'}}>{i + 1}.</div><div style={{height: 6, flex: 1, background: '#adb5bd', borderRadius: 3}} /></div>)}
      <div style={{fontFamily: LIL, fontSize: 14, color: '#495057', textAlign: 'right'}}>…{n}</div>
    </div></div></div>;
const Chart: React.FC<{x: number; y: number; st: number; k: number; t: number}> = ({x, y, st, k, t}) => {
  const rows: [string, string][] = [['JP', 'broom'], ['US', 'wastebasket'], ['FR', 'baguette-bread'], ['IT', 'spaghetti'], ['UK', 'teapot'], ['CA', 'sponge'], ['AU', 'fire'], ['ES', 'zzz'], ['DE', 'clipboard']];
  return <div style={at(x, y, {width: 470, background: '#fff9db', border: `8px solid ${INK}`, borderRadius: 18, padding: '10px 18px', transform: `scale(${back(k * 2)}) rotate(-1.5deg)`, boxShadow: '0 10px 0 rgba(0,0,0,.25)'})}>
    <div style={{fontFamily: LIL, fontSize: 36, color: '#e8590c', textAlign: 'center', WebkitTextStroke: `2px ${INK}`}}>CHORE CHART</div>
    {rows.map(([c, e], i) => <div key={c} style={{display: 'flex', alignItems: 'center', gap: 12, height: 44, background: st >= 2 && i < 3 && Math.floor(t * 3) % 2 ? '#ffec99' : 'transparent', borderRadius: 8}}>
      <FlagDot c={c} s={36} /><div style={{fontFamily: FRE, fontWeight: 700, fontSize: 24, width: 120, color: INK}}>{NAMES[c]}</div><Emo n={e} s={34} />
      <div style={{flex: 1}} />{st >= 3 && i === 0 ? <Txt s={34} c="#2f9e44" sw={4}>✔ DONE</Txt> : <div style={{width: 30, height: 30, border: `4px solid ${INK}`, borderRadius: 6}} />}
    </div>)}
  </div>;
};
const DISH: Record<string, string> = {IT: 'spaghetti', FR: 'cheese-wedge', JP: 'sushi', US: 'hamburger', UK: 'teapot', CA: 'pancakes', ES: 'shallow-pan-of-food', DE: 'pretzel', AU: 'hot-dog'};
const Scatter: React.FC<{n: number; t: number; seed: number; items: string[]; y0?: number}> = ({n, t, seed, items, y0 = 830}) => <>{Array.from({length: n}, (_, i) =>
  <div key={i} style={at(((i * 337 + seed * 97) % 1700) + 80, y0 + ((i * 53) % 140), {transform: `rotate(${(i * 47) % 360}deg)`})}><Emo n={items[i % items.length]} s={70} /></div>)}</>;

// ---------- bubbles / captions
const Bubble: React.FC<{x: number; y: number; spk: string; text: string; k: number; big?: boolean}> = ({x, y, spk, text, k, big}) => {
  const fs = big ? 44 : text.length > 70 ? 33 : 38, w = Math.min(big ? 760 : 620, 120 + text.length * fs * 0.42);
  const bx = cl(x - w / 2, 30, 1890 - w);
  return <div style={at(bx, y, {width: w, transform: `translateY(-100%) scale(${back(k * 3)})`, transformOrigin: `${x - bx}px 100%`})}>
    <div style={{position: 'relative', background: '#fff', border: `6px solid ${INK}`, borderRadius: 34, padding: '16px 26px 18px', boxShadow: '0 8px 0 rgba(0,0,0,.25)'}}>
      {!big && <div style={{position: 'absolute', left: 22, top: -30, display: 'flex', alignItems: 'center', gap: 8, background: DAYCOL[Math.floor(hash(spk) * 7)], border: `5px solid ${INK}`, borderRadius: 20, padding: '2px 14px 2px 6px'}}>
        <FlagDot c={spk} s={34} /><Txt s={28} sw={4}>{NAMES[spk].toUpperCase()}</Txt></div>}
      <div style={{fontFamily: FRE, fontWeight: 700, fontSize: fs, color: INK, lineHeight: 1.18, textAlign: 'center'}}>{text}</div>
    </div>
    {!big && <svg width={60} height={44} style={at(cl(x - bx - 30, 30, w - 90), 0, {top: '100%', marginTop: -10})}><path d="M4,0 L56,0 L18,42 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={8} y={0} width={44} height={9} fill="#fff" /></svg>}
  </div>;
};
const Caption: React.FC<{text: string; p: number; k: number}> = ({text, p, k}) => {
  const words = text.split(' '); const n = Math.max(1, Math.ceil(words.length * cl(p * 1.15 + 0.08)));
  return <div style={at(160, 1040, {width: 1600, display: 'flex', justifyContent: 'center', transform: `translateY(-100%) translateY(${(1 - eout(k * 3)) * 40}px)`, opacity: cl(k * 4)})}>
    <div style={{background: 'rgba(27,20,48,.82)', border: `5px solid ${YEL}`, borderRadius: 22, padding: '12px 30px', maxWidth: 1560}}>
      <div style={{fontFamily: FRE, fontWeight: 700, fontSize: 40, color: '#fff', lineHeight: 1.2, textAlign: 'center'}}>
        {words.map((w, i) => <span key={i} style={{opacity: i < n ? 1 : 0.28, color: i === n - 1 ? YEL : '#fff'}}>{w} </span>)}
      </div></div></div>;
};
const MOOD = [0, 92, 72, 55, 42, 22, 12, 100];
const Hud: React.FC<{day: number; clock: string; rules: number; mood: number; f: number}> = ({day, clock, rules, mood, f}) => {
  const t = f / FPS, mc = mood > 66 ? '#40c057' : mood > 33 ? '#fab005' : '#fa5252';
  const face = mood > 66 ? 'partying-face' : mood > 33 ? 'sweat-droplets' : mood > 12 ? 'anger-symbol' : 'face-screaming-in-fear';
  return <>
    <div style={at(34, 30, {display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(255,255,255,.95)', border: `6px solid ${INK}`, borderRadius: 26, padding: '8px 22px 8px 12px', boxShadow: '0 8px 0 rgba(0,0,0,.25)'})}>
      <div style={{background: DAYCOL[day - 1], border: `5px solid ${INK}`, borderRadius: 16, padding: '2px 14px'}}><Txt s={46} sw={6}>{`DAY ${day}`}</Txt></div>
      <div><div style={{display: 'flex', gap: 6}}>{Array.from({length: 7}, (_, i) => <div key={i} style={{width: 20, height: 20, borderRadius: 6, border: `4px solid ${INK}`, background: i < day ? DAYCOL[i] : '#fff'}} />)}</div>
        <div style={{fontFamily: LIL, fontSize: 32, color: INK, marginTop: 2}}>{DAYNAME[day - 1]} · {clock}</div></div>
    </div>
    {rules > 0 && <div style={at(34, 168, {display: 'flex', alignItems: 'center', gap: 8, background: '#fff9db', border: `5px solid ${INK}`, borderRadius: 18, padding: '4px 16px 4px 8px'})}><Emo n="clipboard" s={40} /><Txt s={32} c={INK} sw={0} style={{textShadow: 'none'}}>{`HOUSE RULES: ${rules}`}</Txt></div>}
    <div style={at(1490, 30, {width: 400, background: 'rgba(255,255,255,.95)', border: `6px solid ${INK}`, borderRadius: 26, padding: '10px 18px', boxShadow: '0 8px 0 rgba(0,0,0,.25)'})}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}><Emo n={face} s={48} style={{transform: `rotate(${Math.sin(t * 4) * 8}deg)`}} /><div style={{fontFamily: LIL, fontSize: 30, color: INK}}>HOUSE MOOD</div><div style={{flex: 1}} /><div style={{fontFamily: LIL, fontSize: 30, color: mc}}>{Math.round(mood)}%</div></div>
      <div style={{height: 22, border: `5px solid ${INK}`, borderRadius: 12, marginTop: 6, overflow: 'hidden', background: '#e9ecef'}}><div style={{width: `${mood}%`, height: '100%', background: mc}} /></div>
    </div>
  </>;
};
function rulesAt(f: number) { let r = 0; for (const l of LINES) { if (l.start > f) break; if (l.o.board) r = Math.max(r, 40); if (l.o.rule) r = Math.max(r, l.o.rule); } return r; }
function moodAt(f: number, day: number, sc: Scene) {
  let m = MOOD[day]; const r100 = LINES.find((l) => l.o.rule === 100)!;
  if (day === 7) m = f >= r100.start ? 8 + 92 * eout((f - r100.start) / 90) : 8;
  const prev = MOOD[Math.max(1, day - 1)]; const k = eout((f - sc.start) / 90);
  return day > 1 && day < 7 && f - sc.start < 90 && SCENES[sc.i - 1]?.type === 'daycard' ? prev + (m - prev) * k : m;
}

// ---------- room
const Room: React.FC<{sc: Scene; f: number; li: number; hookOv?: any}> = ({sc, f, li, hookOv}) => {
  const p = {...sc.p, ...(hookOv?.p || {})}; const sl = hookOv ? [] : sceneLines(sc.i); const t = f / FPS; const lf = f - sc.start;
  const L = li >= 0 ? LINES[li] : null;
  const cur: any = hookOv ? hookOv.cur : (L && L.sc === sc.i && f < L.end + 25 ? L : null);
  const lat = (k: string) => hookOv ? (hookOv.flags[k] !== undefined ? {v: hookOv.flags[k], fr: sc.start} : null) : latest(sl, f, k);
  const cs: CS[] = hookOv ? hookOv.cs : castState(sc, f);
  const visible = cs.filter((c) => c.vis);
  const spkC = cur ? visible.find((c) => c.c === cur.spk) : null;
  let cx = 960 + Math.sin(lf / FPS * 0.25 + sc.i) * 18, cy = 540, zs = 1.03 + 0.03 * Math.sin(lf / FPS * 0.18 + sc.i * 1.3);
  const cu = cur && cur.o.cu && spkC && f < cur.end;
  if (cu) { cx = cl(spkC!.x, 560, 1360); cy = cl(spkC!.y - 120, 400, 560); zs = 1.55 + 0.04 * ((f - cur.start) / FPS); }
  const panic = lat('panic'), dark = lat('dark'), torches = lat('torches'), windows = lat('windows'), shiver = cur && cur.o.shiver;
  const disco = lat('disco'), cam = p.act === 'camera', cleanrun = lat('cleanrun');
  const slide = !hookOv ? 1 - eout(lf / 16) : 0;
  const W2S = (x: number, y: number) => ({x: (x - cx) * zs + 960 + slide * -240, y: (y - cy) * zs + 540});
  const bgk = BG[p.room] + (p.room === 'living' && (p.tod === 'night') ? '_n' : '');
  const tint = p.tod === 'eve' ? (p.room === 'garden' ? 'rgba(0,0,0,0)' : 'rgba(255,140,60,.16)') : p.tod === 'night' ? (p.room === 'kitchen' ? 'rgba(20,30,90,.4)' : p.room === 'living' && disco?.v !== 2 ? 'rgba(40,10,80,.25)' : 'rgba(20,30,90,.1)') : 'rgba(0,0,0,0)';
  const balls = visible.map((c, k) => {
    const pp = P[c.c]; const isS = !!cur && (cur.spk === c.c || cur.spk === 'ALL');
    const ei = cur ? cl(f - cur.start, 0, (cur.env?.length || 1) - 1) : 0; const env = isS && cur && cur.env ? cur.env[ei] || 0 : 0;
    let x = c.x, y = c.y, sx = 1, sy = 1, rot = 0; const tt = t + pp.ph;
    y -= Math.abs(Math.sin(tt * pp.bf * Math.PI * 0.5)) * pp.ba * 0.6; x += Math.sin(tt * 0.37 * pp.bf) * pp.sway; rot = Math.sin(tt * pp.bf * 0.8) * pp.wob;
    if (disco && disco.v === 1) { y -= Math.abs(Math.sin(t * Math.PI * 2.1 + k)) * 28 * pp.hop; rot = Math.sin(t * 4.2 + k) * 12; }
    if (c.moving) { const st = Math.abs(Math.sin(t * pp.spd / 38)); y -= st * 26 * pp.hop; rot = c.dir * 8 + Math.sin(t * pp.spd / 38) * 4; sy = 1 - st * 0.05; }
    if (isS) { sy *= 1 + env * 0.09; sx *= 1 - env * 0.06; y -= env * 10; }
    if (isS && cur.o.hop) { const h = (f - cur.start) / 26; if (h < 1) y -= Math.sin(h * Math.PI) * 90 * pp.hop; }
    if (isS && cur.o.shake && f - cur.start < 45) x += Math.sin((f - cur.start) * 1.9) * 9;
    if (cur && cur.spk === 'ALL') { const h = (f - cur.start - k * 3) / 22; if (h > 0 && h < 1) y -= Math.sin(h * Math.PI) * 55 * pp.hop; }
    if (panic && c.c !== 'AU') { x += Math.sin(t * (5 + k) + k * 2) * 140; y -= Math.abs(Math.sin(t * (9 + k))) * 40; rot = Math.sin(t * 12 + k) * 15; }
    if (cleanrun) { x += Math.sin(t * (4 + k * 0.7) + k) * 260; y -= Math.abs(Math.sin(t * (10 + k))) * 50; rot = Math.sin(t * 9 + k) * 18; }
    if (shiver || windows) x += Math.sin(f * 2.3 + k) * (shiver ? 5 : 2);
    if (p.act === 'meeting' && c.c === 'DE' && lat('votes') && lat('votes')!.v >= 8) { sy *= 0.94; y += 8; }
    if (p.act === 'chores' && c.c === 'JP' && lat('jpclean') && !(cur && cur.o.chart === 2)) { x += Math.sin(t * 6) * 520; y -= Math.abs(Math.sin(t * 14)) * 60 + (Math.sin(t * 2.1) > 0.6 ? 300 : 0); rot = Math.sin(t * 6) * 20; }
    if (p.act === 'strike' && c.c === 'CA' && lat('cadishes')) x += Math.sin(t * 9) * 12;
    if (cam && c.c === 'CA') { rot = Math.sin(t * 2) * 10; y += 6; }
    let e: Expr = 'normal';
    if (isS) e = (cur.o.expr || 'normal') as Expr;
    else if (cur) { const re = REACT[(cur.o.expr || '') as string]; e = re && hash(c.c + cur.i) > 0.3 ? re : (hash(c.c + 'n' + cur.i) > 0.75 ? 'happy' : 'normal'); }
    if (panic && c.c !== 'AU') e = 'scared';
    if (dark && !torches) e = 'scared';
    if (windows && !isS && c.c !== 'DE') e = 'scared';
    if (disco && disco.v === 1 && !isS && !panic) e = 'laugh';
    if (cam && c.c === 'CA') e = 'calm';
    if (p.act === 'meeting' && c.c === 'DE' && !isS && lat('votes')) e = lat('votes')!.v >= 9 ? 'cry' : 'sad';
    if (p.room === 'roof' && !isS) e = 'happy';
    if (lat('ally') && lat('ally')!.v === 3 && lat('eyes') && !isS) e = 'smug';
    const look = cur && spkC && !isS ? cl((spkC.x - c.x) / 300, -1, 1) : Math.sin(tt * 0.3) * 0.4;
    const acc = [...pp.acc]; if (lat('siesta') && c.c === 'ES' && !isS) acc.push('nightcap');
    if (p.act === 'lottery' && c.c === 'CA' && lat('keys') && lat('keys')!.v >= 4) acc.push('crown');
    if (disco && c.c !== 'DE' && c.c !== 'UK') acc.push('partyhat');
    if (cam && c.c === 'CA') acc.push('nightcap');
    return {c, x, y, sx, sy, rot, e, look, acc, isS};
  });
  const sorted = [...balls].sort((a, b) => a.c.y - b.c.y);
  const ofs = (c: string) => balls.find((b) => b.c.c === c);
  const day = p.day || 1;
  const dishList = (act: string) => { const out: string[] = act === 'feast' ? ['AU'] : []; for (const l of sl) if (l.o.dish && l.start <= f && !out.includes(l.o.dish)) out.push(l.o.dish); if (act === 'cook') for (const s2 of SCENES) if (s2.p.act === 'cook' && s2.i < sc.i) for (const l of sceneLines(s2.i)) if (l.o.dish && !out.includes(l.o.dish)) out.push(l.o.dish); return out; };
  const dishes = p.act === 'feast' || p.act === 'cook' ? dishList(p.act) : [];
  const flag = (k: string, v?: any) => { const q = lat(k); return q && (v === undefined || q.v === v) ? q : null; };
  const kin = (k: string, d = 25) => { const q = lat(k); return q ? cl((f - q.fr) / d) : 0; };
  const world = <div style={{position: 'absolute', width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${960 + slide * -240}px,540px) scale(${zs}) translate(${-cx}px,${-cy}px)`}}>
    <Img src={staticFile(`bg/${bgk}.jpg`)} style={at(-96, -54, {width: 2112, height: 1188})} />
    <div style={at(-96, -54, {width: 2112, height: 1188, background: tint})} />
    {p.room === 'roof' && Array.from({length: 40}, (_, i) => <div key={i} style={at((i * 397) % 1980 - 30, (i * 131) % 380, {width: 6, height: 6, borderRadius: 3, background: '#fff', opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * (0.8 + (i % 5) * 0.3) + i))})} />)}
    {p.room === 'roof' && (() => { const k = ((t + 3) % 9) / 1.2; return k < 1 ? <div style={at(300 + k * 900, 80 + k * 200, {width: 160, height: 4, background: 'linear-gradient(90deg,transparent,#fff)', transform: 'rotate(13deg)', opacity: 1 - k})} /> : null; })()}
    {p.act === 'queue' && <Door x={1680} y={850} t={t} sign="OCCUPIED" steam={1} notes={lat('sing') && !lat('swap') ? 1 : 0} timer={kin('timer', 30)} tf={f - (lat('timer')?.fr || 0)} />}
    {(p.act === 'fridge' || p.act === 'night' || p.act === 'coffee' || p.act === 'camera') && <Fridge x={1720} y={880} open={p.act === 'camera' ? (lat('cam') ? 1 : 0) : (lat('fridge')?.v === 3 ? 1 : 0)} empty={lat('fridge')?.v === 3 ? 1 : 0} labels={p.act === 'night' || p.act === 'fridge' ? 1 : 0} />}
    {lat('stink') && <Stink x={p.act === 'inspect' ? (ofs('FR')?.x || 900) : 1660} y={520} t={t} />}
    {p.act === 'chores' && <Chart x={1380} y={250} st={lat('chart')?.v || 0} k={kin('chart', 30)} t={t} />}
    {p.act === 'recycle' && lat('bins') && <Bins x={1300} y={850} k={kin('bins', 40)} />}
    {p.act === 'meeting' && <div style={at(560, 790, {width: 800, height: 150, borderRadius: '50%', background: '#8d5b3a', border: `8px solid ${INK}`})} />}
    {p.act === 'meeting' && lat('ballots') && Array.from({length: 9}, (_, i) => { const k2 = cl((f - lat('ballots')!.fr - i * 8) / 30); return <div key={i} style={at(700 + i * 60 - (1 - k2) * 200 * Math.sin(i), 840 - k2 * 20 - (1 - k2) * 300, {width: 50, height: 34, background: '#fff', border: `4px solid ${INK}`, transform: `rotate(${i * 17 + (1 - k2) * 360}deg)`, opacity: k2 > 0 ? 1 : 0})} />; })}
    {p.act === 'meeting' && <div style={at(900, 760, {transform: `rotate(${lat('gavel') && f - lat('gavel')!.fr < 40 ? -40 + Math.abs(Math.sin((f - lat('gavel')!.fr) / 6)) * 40 : 0}deg)`})}><Emo n="hammer" s={90} /></div>}
    {p.act === 'bbq' && <Grill x={960} y={830} t={t} lit={lat('fire') ? 1 : 0} />}
    {p.act === 'lottery' && lat('keys') && <div style={at(860, 540, {transform: `scale(${back(kin('keys', 20))})`})}><div style={{width: 200, height: 110, background: '#e9ecef', border: `7px solid ${INK}`, borderRadius: '0 0 100px 100px'}} />{lat('keys')!.v === 1 && Array.from({length: 9}, (_, i) => <div key={i} style={at(10 + i * 20, -30 - (i % 3) * 14, {transform: `rotate(${i * 40}deg)`})}><Emo n="key" s={46} /></div>)}</div>}
    {p.act === 'lottery' && lat('keys') && lat('keys')!.v >= 4 && <div style={at(1300, 260, {transform: `scale(${back(kin('keys', 20))}) rotate(-4deg)`, background: YEL, border: `7px solid ${INK}`, borderRadius: 20, padding: '8px 20px'})}><Txt s={56} sw={6}>BIG ROOM: CANADA</Txt></div>}
    {lat('bathsign') && <div style={at(820, 160, {transform: `scale(${back(kin('bathsign'))}) rotate(${Math.sin(t * 3) * 3}deg)`, background: '#fff', border: `8px solid ${INK}`, borderRadius: 26, padding: '10px 26px', display: 'flex', alignItems: 'center', gap: 14})}><Emo n="toilet" s={110} /><Txt s={110} c="#e03131" sw={10}>×1</Txt></div>}
    {p.act === 'arrive' && lat('truck') && (() => { const k2 = eout((f - lat('truck')!.fr) / 70); return <div style={at(2100 - k2 * 520, 640, {transform: `translateY(${Math.abs(Math.sin(t * 20)) * (k2 < 1 ? 6 : 0)}px)`})}><Emo n="delivery-truck" s={330} /><div style={at(40, 90, {fontFamily: LIL, fontSize: 30, color: '#fff', WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill'})}>XXL FRIDGE</div></div>; })()}
    {p.act === 'arrive' && lat('slippers') && Array.from({length: 4}, (_, i) => <div key={i} style={at(1140 + i * 90, 960, {transform: `scale(${back((f - lat('slippers')!.fr - i * 8) / 20)})`})}><Emo n="thong-sandal" s={70} /></div>)}
    {p.act === 'arrive' && lat('bump') && (() => { const ca = ofs('CA'); const k2 = (f - lat('bump')!.fr - 60) / 30; return ca && k2 > 0 && k2 < 1.5 ? <div style={at(ca.x + 40, ca.y - 140, {transform: `scale(${back(k2 * 2)})`})}><Emo n="collision" s={110} /></div> : null; })()}
    {lat('crumbs') && Array.from({length: 14}, (_, i) => <div key={i} style={at(1500 - i * 110 * kin('crumbs', 60), 905 - i * 4, {width: 16, height: 12, borderRadius: 6, background: '#c08552', border: `3px solid ${INK}`, opacity: i / 14 < kin('crumbs', 60) ? 1 : 0})} />)}
    {p.act === 'panic' && <Scatter n={lat('mess')?.v === 2 ? Math.max(0, Math.round(16 * (1 - kin('mess', 600)))) : 16} t={t} seed={3} items={['baguette-bread', 'cheese-wedge', 'pizza', 'wastebasket', 'socks', 'balloon']} />}
    {p.act === 'party' && Array.from({length: 7}, (_, i) => <div key={i} style={at(120 + i * 270, 120 + Math.sin(t * 1.3 + i) * 30)}><Emo n="balloon" s={90} /></div>)}
    {p.act === 'party' && <div style={at(900, -10, {transform: `rotate(${t * 60}deg)`})}><Emo n="mirror-ball" s={120} /></div>}
    {p.act === 'party' && <div style={at(1620, 640)}><Emo n="loudspeaker" s={200} /></div>}
    {p.act === 'party' && lat('kevin') && <div style={at(820 + Math.sin(t * 3) * 200, 360 + Math.abs(Math.sin(t * 5)) * -40, {transform: `rotate(${Math.sin(t * 6) * 20}deg)`})}><Emo n="spider" s={130} /></div>}
    {p.act === 'party' && lat('knock') && <div style={at(80, 380, {transform: `scale(${back(kin('knock', 15))}) rotate(-6deg)`})}><Emo n="door" s={200} /><div style={at(150, 10)}><Txt s={80} c="#e03131" sw={8}>KNOCK! KNOCK!</Txt></div></div>}
    {p.act === 'cook' && <div style={at(200, 870, {width: 1520, height: 24, background: '#8d5b3a', border: `6px solid ${INK}`, borderRadius: 12})} />}
    {p.act === 'cook' && dishes.map((d, i) => <div key={d} style={at(260 + i * 200, 790 + Math.sin(t * 2 + i) * 3)}><Emo n={DISH[d]} s={90} /></div>)}
    {p.act === 'cook' && lat('tallburger') && <div style={at(ofs('US') ? ofs('US')!.x + 70 : 700, 820)}>{Array.from({length: 7}, (_, i) => <div key={i} style={at(0, -i * 70 - 90, {opacity: i / 7 < kin('tallburger', 50) ? 1 : 0})}><Emo n="hamburger" s={100} /></div>)}</div>}
    {sorted.map((b) => {
      const r = b.c.r; const pad = r * 2.2;
      return <React.Fragment key={b.c.c}>
        <div style={at(b.c.x - r * 0.9 + (b.x - b.c.x), b.c.y + r * 0.86, {width: r * 1.8, height: r * 0.34, borderRadius: '50%', background: 'rgba(0,0,0,.28)', filter: 'blur(3px)'})} />
        <div style={at(b.x - pad, b.y - pad)}><Ball c={b.c.c} r={r} e={b.e} t={f} look={b.c.moving ? b.c.dir : b.look} sx={b.sx} sy={b.sy} rot={b.rot} acc={b.acc} blinkSeed={hash(b.c.c) * 9} /></div>
        {b.c.c === 'DE' && p.act === 'arrive' && lat('board') && <div style={at(b.x - r * 0.5 - 200, b.y - r * 1.6, {transform: 'rotate(-6deg)'})}><Board k={kin('board', 30)} n={40} /></div>}
        {b.c.c === 'IT' && p.act === 'arrive' && <div style={at(b.x - r * 2.1, b.y - 10, {transform: `rotate(${Math.sin(t * 3) * 4}deg)`})}><div style={{width: 90, height: 70, background: '#c92a2a', border: `5px solid ${INK}`, borderRadius: 12}} /><div style={at(10, -30)}><Emo n="spaghetti" s={60} /></div></div>}
        {b.c.c === 'FR' && p.act === 'arrive' && <div style={at(b.x + r * 0.7, b.y - 20)}><Emo n="cheese-wedge" s={70} /></div>}
        {b.c.c === 'UK' && lat('tea') && <div style={at(b.x + r * 0.7, b.y - 10, {transform: `rotate(${Math.sin(t * 2) * 5}deg)`})}><Emo n="hot-beverage" s={86} /></div>}
        {b.c.c === 'US' && lat('pancakes') && p.act === 'pancakes' && <div style={at(b.x + r * 0.7, b.y + 40)}>{Array.from({length: 12}, (_, i) => { const k2 = cl((f - lat('pancakes')!.fr - i * 6) / 12); return <div key={i} style={at(0, -i * 22 - 60 - (1 - k2) * 200, {opacity: k2 > 0 ? 1 : 0})}><Emo n="pancakes" s={92} /></div>; })}<div style={at(90, -40)}><Emo n="bacon" s={70} /></div></div>}
        {b.c.c === 'US' && p.act === 'coffee' && <div style={at(b.x + r * 0.6, b.y - 30, {transform: 'scale(1.5)'})}><Emo n="hot-beverage" s={80} /><div style={at(40, -20)}><Emo n="ice" s={40} /></div></div>}
        {b.c.c === 'IT' && p.act === 'coffee' && cur && cur.spk === 'IT' && <div style={at(b.x - 20, b.y - r * 1.2, {transform: `rotate(${Math.sin(f) * 10}deg)`})}><Emo n="anger-symbol" s={56} /></div>}
        {b.c.c === 'DE' && p.act === 'table' && <><div style={at(b.x - 40, b.y - r * 2.2, {transform: `rotate(${Math.sin(t * 10) * 10}deg)`})}><Emo n="alarm-clock" s={70} /></div><div style={at(b.x + r * 0.7, b.y + 10)}><Emo n="pretzel" s={70} /></div></>}
        {b.c.c === 'DE' && (p.act === 'fridge' || p.act === 'night') && lat('mystery') && <div style={at(b.x - 30, b.y - r * 2.1, {transform: `rotate(${Math.sin(t * 2) * 8}deg)`})}><Emo n="magnifying-glass-tilted-left" s={90} /></div>}
        {p.act === 'pasta' && b.c.c === 'IT' && <div style={at(b.x - r * 1.9, b.y)}><Emo n="spaghetti" s={90} /></div>}
        {p.act === 'pasta' && b.c.c === 'CA' && lat('pizza') && <div style={at(b.x + r * 0.5, b.y - 30, {transform: `rotate(${-10 + Math.sin(t * 3) * 6}deg)`})}><Emo n="pizza" s={100} /><div style={at(60, -30)}><Emo n="pineapple" s={56} /></div></div>}
        {p.act === 'recycle' && b.c.c === 'US' && lat('onebag') && <div style={at(b.x + r * 0.7, b.y - 40, {width: 150, height: 150, borderRadius: '45% 45% 50% 50%', background: '#212529', border: `6px solid ${INK}`})} />}
        {p.act === 'strike' && b.c.c === 'FR' && lat('baguettes') && <div style={at(b.x - 150, b.y - 30)}>{Array.from({length: 12}, (_, i) => <div key={i} style={at((i % 6) * 40, -Math.floor(i / 6) * 40 - (i % 2) * 8, {transform: `rotate(${-30 + i * 9}deg)`})}><Emo n="baguette-bread" s={80} /></div>)}</div>}
        {p.act === 'strike' && b.c.c === 'FR' && lat('sign') && <div style={at(b.x - 120, b.y - r - 250, {transform: `rotate(${Math.sin(t * 4) * 5}deg) scale(${back(kin('sign'))})`, transformOrigin: 'bottom center'})}>
          <div style={{width: 240, background: '#fff', border: `7px solid ${INK}`, borderRadius: 10, padding: '10px 6px', textAlign: 'center'}}><Txt s={44} c="#e03131" sw={4}>ON STRIKE</Txt><div style={{fontFamily: FRE, fontWeight: 700, fontSize: 22, color: INK}}>EN GRÈVE</div></div>
          <div style={at(112, '100%' as any, {width: 14, height: 130, background: '#8d5b3a', border: `4px solid ${INK}`})} /></div>}
        {p.act === 'strike' && b.c.c === 'CA' && lat('cadishes') && <div style={at(b.x + r * 0.5, b.y - 40)}>{Array.from({length: 5}, (_, i) => <div key={i} style={at(0, -i * 16, {width: 110, height: 22, borderRadius: '50%', background: '#f8f9fa', border: `4px solid ${INK}`})} />)}
          {Array.from({length: 5}, (_, i) => { const tt = (t * 0.6 + i / 5) % 1; return <div key={'b' + i} style={at(20 + Math.sin(i * 2 + t * 3) * 40, -60 - tt * 200, {opacity: 1 - tt})}><Emo n="bubbles" s={50} /></div>; })}</div>}
        {b.c.hold === 'spider' && <div style={at(b.x - 40, b.y - r - 120, {transform: `rotate(${Math.sin(t * 6) * 8}deg)`})}><Emo n="spider" s={120} /></div>}
        {lat('siesta') && b.c.c === 'ES' && !(cur && cur.spk === 'ES') && <div style={at(b.x + 30, b.y - r - 80 - ((t * 40) % 40))}><Emo n="zzz" s={60} /></div>}
        {cam && b.c.c === 'CA' && <><div style={at(b.x + 30, b.y - r - 80 - ((t * 40) % 40))}><Emo n="zzz" s={60} /></div>{lat('cam')?.v === 2 && <div style={at(b.x + r * 0.5, b.y - 20)}><Emo n="cheese-wedge" s={70} /></div>}</>}
        {p.act === 'chores' && b.c.c === 'JP' && lat('jpclean') && <>{[0, 1, 2].map((i) => <div key={i} style={at(b.x - 60 + i * 50 + Math.sin(t * 9 + i) * 20, b.y - 40 - i * 30, {opacity: 0.5 + 0.5 * Math.sin(t * 12 + i)})}><Emo n="sparkles" s={54} /></div>)}<div style={at(b.x + r * 0.4, b.y - 30, {transform: `rotate(${Math.sin(t * 12) * 30}deg)`})}><Emo n="broom" s={90} /></div></>}
        {cleanrun && ['JP', 'DE', 'UK'].includes(b.c.c) && <div style={at(b.x + r * 0.4, b.y - 30, {transform: `rotate(${Math.sin(t * 12) * 30}deg)`})}><Emo n={b.c.c === 'JP' ? 'broom' : b.c.c === 'DE' ? 'sponge' : 'soap'} s={80} /></div>}
        {lat('torches') && <div style={at(b.x + r * 0.6, b.y - 10, {transform: 'rotate(-30deg)'})}><Emo n="flashlight" s={60} /></div>}
        {p.act === 'cook' && lat('plugs') && ['US', 'IT', 'FR'].includes(b.c.c) && (() => { const k2 = cl((f - lat('plugs')!.fr - ['US', 'IT', 'FR'].indexOf(b.c.c) * 90) / 20); return k2 > 0 ? <div style={at(b.x - 30, b.y - r - 110, {transform: `scale(${back(k2)})`})}><Emo n={b.c.c === 'US' ? 'electric-plug' : b.c.c === 'IT' ? 'hot-beverage' : 'high-voltage'} s={76} /></div> : null; })()}
        {b.c.c === 'JP' && p.act === 'cook' && <div style={at(b.x + r * 0.5, b.y - 40, {transform: `rotate(${Math.sin(t * 2) * 6}deg)`})}><Emo n="clipboard" s={74} /></div>}
        {b.c.c === 'CH' && lat('glove') && <div style={at(b.x - r * 1.3, b.y - 10, {transform: `rotate(${Math.sin(t * 3) * 10}deg)`})}><Emo n="gloves" s={80} /></div>}
        {cur && cur.o.pop && cur.o.pop.split(':')[0] === b.c.c && <div style={at(b.x - 40, b.y - r - 130, {transform: `scale(${back((f - cur.start) / 15)})`})}><Emo n={cur.o.pop.split(':')[1]} s={90} /></div>}
        {lat('quiet') && b.c.c === 'DE' && <div style={at(b.x + r * 0.5, b.y - r - 60)}><Emo n="shushing-face" s={80} /></div>}
        {lat('washlet') && b.c.c === 'JP' && <div style={at(b.x - r * 2.4, b.y - 70, {transform: `scale(${back(kin('washlet', 20))})`})}><Emo n="toilet" s={110} />{[0, 1, 2].map((i) => <div key={i} style={at(-10 + i * 45, -30 - Math.abs(Math.sin(t * 4 + i)) * 20)}><Emo n="sparkles" s={40} /></div>)}<div style={at(10, 110, {background: '#fff', border: `4px solid ${INK}`, borderRadius: 10, padding: '0 8px'})}><Txt s={24} c={INK} sw={0} style={{textShadow: 'none'}}>12 BUTTONS</Txt></div></div>}
      </React.Fragment>;
    })}
    {p.act === 'feast' && <div style={at(240, 770, {width: 1440, height: 150, border: `8px solid ${INK}`, borderRadius: 20, backgroundImage: 'repeating-linear-gradient(90deg,#ffc9c9 0 40px,#fff5f5 40px 80px)'})}>
      {dishes.map((d, i) => <div key={d} style={at(40 + i * 150, -70 + Math.sin(t * 2 + i) * 3, {transform: `scale(${back((f - (sl.find((l) => l.o.dish === d)?.start || sc.start)) / 20)})`})}><Emo n={DISH[d]} s={110} /></div>)}
    </div>}
    {p.room === 'roof' && lat('hug') && Array.from({length: 8}, (_, i) => { const tt = (t * 0.4 + i / 8) % 1; return <div key={i} style={at(600 + i * 100 + Math.sin(tt * 8 + i) * 30, 760 - tt * 500, {opacity: 1 - tt})}><Emo n="red-heart" s={56} /></div>; })}
    {windows && Array.from({length: 70}, (_, i) => { const sp = 0.25 + (i % 7) * 0.05; const yy = ((t * sp + i * 0.137) % 1) * 1250 - 80; const xx = ((i * 271) % 2000) - 40 + Math.sin(t * 2 + i) * 40 - ((t * 260 + i * 30) % 300); return <div key={'s' + i} style={at(xx, yy, {opacity: 0.85})}><Emo n="snowflake" s={18 + (i % 4) * 8} /></div>; })}
    {disco && disco.v === 1 && Array.from({length: 40}, (_, i) => { const tt = (t * 0.3 + i / 40) % 1; return <div key={'c' + i} style={at((i * 211) % 1920, tt * 1100 - 40, {width: 14, height: 22, background: DAYCOL[i % 7], transform: `rotate(${t * 200 + i * 30}deg)`})} />; })}
  </div>;
  const vt = lat('votes');
  const bubble = !hookOv && cur && cur.spk !== 'N' && f < cur.end + 25 ? (() => {
    let bx = 960, by = 300, big = false;
    if (cur.spk === 'ALL') { big = true; by = 330; }
    else if (spkC) { const b = balls.find((x) => x.c.c === cur.spk)!; const s2 = W2S(b.x, b.y - b.c.r * (cu ? 1.25 : 1.35)); bx = s2.x; by = cl(s2.y - 26, 250, 900); }
    else if (p.room === 'bath') { bx = 1500; by = 330; }
    return <Bubble x={bx} y={by} spk={cur.spk === 'ALL' ? 'US' : cur.spk} text={cur.text} k={(f - cur.start) / FPS} big={big} />;
  })() : null;
  const allTag = cur && cur.spk === 'ALL' && !hookOv ? <div style={at(0, 100, {width: 1920, display: 'flex', justifyContent: 'center', gap: 4})}>{CAST.map((c, i) => <div key={c} style={{transform: `translateY(${-Math.abs(Math.sin(t * 6 + i)) * 10}px) scale(${back((f - cur.start - i * 2) / 10)})`}}><FlagDot c={c} s={46} /></div>)}</div> : null;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2b2140'}}>
    <AbsoluteFill style={{filter: (slide > 0.01 ? `blur(${slide * 10}px)` : '') + (cam ? ' grayscale(1) brightness(1.3) contrast(1.2)' : '') || undefined}}>{world}</AbsoluteFill>
    {cam && <AbsoluteFill style={{background: 'rgba(40,255,90,.32)', mixBlendMode: 'multiply'}} />}
    {cam && <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 2px, transparent 2px 5px)'}} />}
    {(cam || lat('rec')) && <div style={at(80, 60, {display: 'flex', alignItems: 'center', gap: 14, opacity: Math.floor(t * 2) % 2 ? 1 : 0.4})}><div style={{width: 40, height: 40, borderRadius: 20, background: '#e03131'}} /><Txt s={56} sw={5}>REC</Txt>{cam && <Txt s={44} sw={4} style={{marginLeft: 30}}>{`FRI 21:${String(7 + Math.floor(lf / 600)).padStart(2, '0')}:${String(Math.floor(lf / 60) % 60).padStart(2, '0')}`}</Txt>}</div>}
    {disco && disco.v === 1 && <AbsoluteFill style={{background: `conic-gradient(from ${t * 90}deg at 50% 0%, rgba(255,0,150,.22), rgba(0,200,255,.22), rgba(255,220,0,.22), rgba(120,0,255,.22), rgba(255,0,150,.22))`, mixBlendMode: 'screen'}} />}
    {dark && <svg width={1920} height={1080} style={at(0, 0)}>
      <defs><radialGradient id="tor"><stop offset="0" stopColor="#000" /><stop offset=".7" stopColor="#000" stopOpacity=".6" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <mask id="dk"><rect width={1920} height={1080} fill="#fff" />{torches && balls.map((b, i) => { const s2 = W2S(b.x, b.y); return <circle key={i} cx={s2.x + 40} cy={s2.y - 30} r={(170 + Math.sin(t * 3 + i) * 12) * zs} fill="url(#tor)" />; })}</mask></defs>
      <rect width={1920} height={1080} fill="#070b1e" opacity={torches ? 0.86 : 0.93} mask="url(#dk)" /></svg>}
    {dark && !torches && balls.map((b, i) => { const s2 = W2S(b.x, b.y); return <div key={i} style={at(s2.x - 40, s2.y - 30, {width: 80, height: 26, display: 'flex', justifyContent: 'space-between', opacity: (Math.floor(t * 2 + i) % 5) ? 1 : 0})}><div style={{width: 18, height: 22, borderRadius: '50%', background: '#fff'}} /><div style={{width: 18, height: 22, borderRadius: '50%', background: '#fff'}} /></div>; })}
    {windows && <AbsoluteFill style={{background: 'rgba(120,180,255,.18)'}} />}
    {lat('eyes') && <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 35%, rgba(10,0,30,.6))'}} />}
    {p.act === 'thermo' && lat('temp') && <Thermo temp={String(lat('temp')!.v)} t={t} spin={cur && cur.o.spin ? 1 : 0} k={cl((f - sc.start) / 30)} />}
    {(p.act === 'fridge' || hookOv?.p?.act === 'fridge') && lat('mystery') && <Panel x={1080} y={210} w={430} k={kin('mystery', 25) * 2} bg="#fff4e6" rot={2}>
      <div style={{fontFamily: LIL, fontSize: 36, color: '#c92a2a', textAlign: 'center'}}>WHO ATE IT?</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 6}}>{CAST.map((c) => <div key={c} style={{position: 'relative'}}><FlagDot c={c} s={64} /><div style={{fontFamily: LIL, fontSize: 30, color: '#c92a2a', position: 'absolute', left: 18, top: 10}}>?</div></div>)}</div>
      <div style={{display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8}}><Emo n="glass-of-milk" s={50} />{lat('mystery')!.v >= 2 && <Emo n="cheese-wedge" s={50} />}</div></Panel>}
    {p.act === 'letter' && lat('letter') && <Panel x={560} y={170} w={800} k={kin('letter', 20) * 2} bg="#fffdf5" rot={-2}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}><Emo n="envelope" s={90} /><div style={{fontFamily: LIL, fontSize: 52, color: INK}}>INSPECTION TODAY · 12:00</div></div>
      {lat('letter')!.v >= 2 && <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 10}}><FlagDot c="CH" s={70} /><div style={{fontFamily: FRE, fontWeight: 700, fontSize: 40, color: INK}}>Landlord: SWITZERLAND</div></div>}</Panel>}
    {p.act === 'inspect' && lat('checks') && <Panel x={70} y={260} w={420} k={kin('checks', 20) * 2} bg="#fff">
      <div style={{fontFamily: LIL, fontSize: 36, color: INK, textAlign: 'center'}}>INSPECTION</div>
      {['FLOOR', 'KITCHEN', 'BATHROOM', 'SMELL'].map((n, i) => <div key={n} style={{display: 'flex', justifyContent: 'space-between', fontFamily: FRE, fontWeight: 700, fontSize: 32, color: INK}}><span>{n}</span><span style={{color: i < 3 ? '#2f9e44' : lat('checks')!.v >= 4 ? '#f59f00' : '#e03131'}}>{i < 3 ? '✔' : lat('checks')!.v >= 4 ? '~' : '✖'}</span></div>)}</Panel>}
    {p.act === 'cook' && <Panel x={700} y={150} w={520} k={1} bg="#fff3bf"><div style={{fontFamily: LIL, fontSize: 44, color: '#e8590c', textAlign: 'center'}}>COOKING BATTLE</div>
      <div style={{display: 'flex', justifyContent: 'center', gap: 6}}>{CAST.map((c) => <div key={c} style={{opacity: dishes.includes(c) ? 1 : 0.35}}><FlagDot c={c} s={44} /></div>)}</div></Panel>}
    {lat('tv') && <Panel x={1240} y={220} w={520} k={kin('tv', 20) * 2} bg="#212529"><div style={{height: 230, background: 'rgba(40,255,90,.5)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Txt s={60} sw={5}>▶ BLACKOUT.MP4</Txt></div></Panel>}
    {p.act === 'meeting' && vt && <div style={at(560, 180, {width: 800, background: '#fff', border: `8px solid ${INK}`, borderRadius: 26, padding: '12px 20px', boxShadow: '0 10px 0 rgba(0,0,0,.3)', transform: `scale(${back((f - vt.fr) / 25 + 1)})`})}>
      <div style={{fontFamily: LIL, fontSize: 40, color: INK, textAlign: 'center'}}>VOTE: WHO LEAVES THE HOUSE?</div>
      <div style={{display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8}}>{Array.from({length: 9}, (_, i) => { const fv = sl.find((l) => l.o.votes); const n = fv && vt.v === 3 && f - fv.start < 200 ? Math.min(3, 1 + Math.floor((f - fv.start) / 55)) : vt.v; const on = i < n; return <div key={i} style={{width: 70, height: 80, borderRadius: 10, border: `5px solid ${INK}`, background: on ? '#fff3bf' : '#e9ecef', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{on ? <FlagDot c="DE" s={52} /> : <Txt s={40} c="#adb5bd" sw={0} style={{textShadow: 'none'}}>?</Txt>}</div>; })}</div>
    </div>}
    {lat('ally') && p.act === 'alliance' && [1, 2, 3].filter((g) => lat('ally')!.v >= g).map((g) => <div key={g} style={at(g === 1 ? 150 : g === 2 ? 1410 : 780, 470, {transform: `scale(${back((f - (sl.find((l) => l.o.ally === g)?.start || 0)) / 20)}) rotate(${g === 2 ? 3 : -3}deg)`, background: ['#74c0fc', '#ffa8a8', '#e9ecef'][g - 1], border: `6px solid ${INK}`, borderRadius: 18, padding: '6px 18px'})}><Txt s={40} sw={5}>{['TEA ALLIANCE', 'PARTY ALLIANCE', 'NO ALLIANCE?'][g - 1]}</Txt></div>)}
    {lat('silence') && cur && cur.o.silence && <div style={at(880, 520, {opacity: cl((f - cur.start) / 20)})}><Txt s={120} sw={10}>. . .</Txt></div>}
    {!hookOv && !cam && <Hud day={day} clock={p.clock || ''} rules={rulesAt(f)} mood={moodAt(f, day, sc)} f={f} />}
    {allTag}{bubble}
  </AbsoluteFill>;
};

const DayCard: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, d = sc.p.day, t = f / FPS, col = DAYCOL[d - 1];
  const k = back(lf / 22), out = cl((lf - (sc.end - sc.start - 10)) / 10);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, ${col}, ${col}cc 50%, #2b2140 140%)`, overflow: 'hidden'}}>
    {Array.from({length: 18}, (_, i) => <div key={i} style={at(((i * 211 + lf * (4 + i % 3)) % 2100) - 90, (i * 97) % 1080, {width: 40, height: 40, borderRadius: i % 2 ? 8 : 20, background: '#ffffff33', transform: `rotate(${lf * 3 + i * 40}deg)`})} />)}
    <div style={at(560, 150, {width: 800, height: 600, transform: `perspective(1600px) rotateX(${(1 - k) * 80}deg) translateY(${out * -900}px)`, transformOrigin: 'top center'})}>
      <div style={{width: 800, height: 600, background: '#fff', border: `10px solid ${INK}`, borderRadius: 40, boxShadow: '0 20px 0 rgba(0,0,0,.3)', overflow: 'hidden'}}>
        <div style={{height: 140, background: '#e03131', borderBottom: `10px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Txt s={84} sw={8}>{DAYNAME[d - 1]}</Txt></div>
        <div style={{textAlign: 'center', marginTop: 10}}><Txt s={230} c={INK} sw={0} style={{textShadow: 'none'}}>{`DAY ${d}`}</Txt></div>
        <div style={{textAlign: 'center', marginTop: -6}}><Txt s={sc.p.title.length > 16 ? 50 : 58} c={ORA} sw={6}>{sc.p.title}</Txt></div>
      </div>
      {[200, 570].map((x) => <div key={x} style={at(x, -30, {width: 30, height: 70, borderRadius: 15, background: '#adb5bd', border: `6px solid ${INK}`})} />)}
    </div>
    {CAST.map((c, i) => { const pp = P[c]; const y = 1020 - Math.abs(Math.sin(t * pp.bf * 1.6 + pp.ph)) * 40 - eout((lf - i * 3) / 20) * 70; return <div key={c} style={at(90 + i * 205 - 92, y - 92)}><Ball c={c} r={70} e={i % 3 === 0 ? 'happy' : 'normal'} t={f} look={Math.sin(t + i)} rot={Math.sin(t * 2 + i) * 8} acc={pp.acc} /></div>; })}
  </AbsoluteFill>;
};
const FICON: Record<string, string> = {teapot: 'teapot', hamburger: 'hamburger', cheese: 'cheese-wedge', clock: 'alarm-clock', pineapple: 'pineapple', broom: 'broom', recycle: 'recycling-symbol', speech: 'speech-balloon', window: 'window', bbq: 'fire', pasta: 'spaghetti', toilet: 'toilet', spider: 'spider', baguette: 'baguette-bread', maple: 'maple-leaf', grapes: 'grapes', zzz: 'shushing-face'};
const Fact: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS; const p = sc.p;
  let prev = SCENES[sc.i - 1]; while (prev && prev.type !== 'room') prev = SCENES[prev.i - 1];
  const bg = BG[prev?.p.room || 'living'] + (prev?.p.room === 'living' && prev?.p.tod === 'night' ? '_n' : '');
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2b2140'}}>
    <Img src={staticFile(`bg/${bg}.jpg`)} style={{width: 1920, height: 1080, transform: `scale(${1.12 + lf / FPS * 0.012})`, filter: 'blur(14px) saturate(1.2) brightness(.62)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 30%, rgba(43,33,64,.65))'}} />
    {Array.from({length: 14}, (_, i) => <div key={i} style={at((i * 173) % 1920, 1080 - ((lf * (1 + i % 3) * 1.3 + i * 90) % 1200), {width: 14, height: 14, borderRadius: 7, background: YEL, opacity: 0.35})} />)}
    <div style={at(260, 200, {width: 1400, height: 560, transform: `scale(${back(lf / 24)}) rotate(${Math.sin(t * 0.8) * 0.6}deg)`})}>
      <div style={{width: 1400, height: 560, background: '#2b2140', border: `10px solid ${INK}`, borderRadius: 46, boxShadow: '0 18px 0 rgba(0,0,0,.35)'}} />
      <div style={at(60, 120, {width: 330, height: 330, borderRadius: 60, background: '#ffe8cc', border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${Math.sin(t * 2) * 5}deg) translateY(${Math.sin(t * 2.6) * 10}px)`})}><Emo n={FICON[p.icon] || 'star'} s={240} /></div>
      <div style={at(440, 100, {width: 900})}>
        <Txt s={p.head.length > 22 ? 78 : 98} c={YEL} sw={9}>{p.head}</Txt>
        <div style={{fontFamily: FRE, fontWeight: 700, fontSize: 42, color: '#fff', lineHeight: 1.2, marginTop: 22, opacity: cl((lf - 14) / 16)}}>{p.sub}</div>
      </div>
      <div style={at(1040, -60, {transform: `rotate(10deg) scale(${lf < 10 ? 2.4 - lf * 0.14 : 1})`, opacity: cl(lf / 8)})}>
        <div style={{background: '#e03131', border: `8px solid ${INK}`, borderRadius: 18, padding: '8px 26px'}}><Txt s={64} sw={7}>REAL FACT ✔</Txt></div></div>
    </div>
  </AbsoluteFill>;
};
const HOOKSHOTS = [
  {p: {room: 'bath', act: 'queue', tod: 'day', day: 3}, cast: ['UK', 'DE', 'JP', 'FR', 'IT', 'CA', 'ES', 'AU'], flags: {sing: 1, timer: 1}, expr: 'angry', word: '1 BATHROOM'},
  {p: {room: 'living', act: 'thermo', tod: 'day', day: 5}, cast: CAST, flags: {windows: 1, temp: '9°C'}, expr: 'scared', word: '1 THERMOSTAT'},
  {p: {room: 'kitchen', act: 'fridge', tod: 'night', day: 2}, cast: ['IT', 'US', 'FR', 'DE', 'ES'], flags: {fridge: 3, mystery: 2}, expr: 'shock', word: '1 THIEF'},
  {p: {room: 'living', act: 'alliance', tod: 'night', day: 4}, cast: CAST, flags: {eyes: 1}, expr: 'smug', word: '1 BETRAYAL'},
];
const Hook: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, D = sc.end - sc.start, t = f / FPS;
  const n = 4, T = (D - 120) / n; const k = Math.min(n - 1, Math.floor(lf / T)); const sh = HOOKSHOTS[k];
  const title = lf > n * T, lfs = lf - k * T;
  const cs: CS[] = slots(sh.p.room, sh.cast.length).map((s, i) => ({c: sh.cast[i], x: s.x, y: s.y, vis: true, moving: 0, dir: 1, r: BR * P[sh.cast[i]].r * s.s}));
  const fake: Scene = {type: 'room', start: sc.start + Math.round(k * T), end: sc.end, p: sh.p, i: 900 + k};
  return <AbsoluteFill>
    {!title && <AbsoluteFill style={{transform: `scale(${1.08 + lfs / T * 0.12}) rotate(${(k % 2 ? 1 : -1) * 1.2}deg)`}}>
      <Room sc={fake} f={f} li={-1} hookOv={{cs, flags: sh.flags, p: sh.p, cur: {spk: 'ALL', o: {expr: sh.expr}, start: fake.start, end: fake.start + 999, env: [], i: -5, text: ''}}} /></AbsoluteFill>}
    {!title && <div style={at(0, 400, {width: 1920, textAlign: 'center', transform: `scale(${back(lfs / 14)}) rotate(-3deg)`})}><Txt s={150} c={YEL} sw={14}>{sh.word}</Txt></div>}
    {title && (() => { const lt = lf - n * T; return <AbsoluteFill style={{background: 'radial-gradient(circle, #ff8a1f, #c2255c 70%, #2b2140)'}}>
      {CAST.map((c, i) => { const a = (i / 9) * Math.PI * 2 + t * 0.6; return <div key={c} style={at(960 + Math.cos(a) * 620 - 90, 520 + Math.sin(a) * 330 - 90)}><Ball c={c} r={80} e={['shock', 'angry', 'laugh'][i % 3] as Expr} t={f} rot={Math.sin(t * 5 + i) * 12} acc={P[c].acc} /></div>; })}
      <div style={at(0, 300, {width: 1920, textAlign: 'center', transform: `scale(${back(lt / 16)})`})}><Txt s={130} sw={14}>9 COUNTRIES</Txt><Txt s={130} c={YEL} sw={14}>1 HOUSE · 7 DAYS</Txt></div>
    </AbsoluteFill>; })()}
    <AbsoluteFill style={{background: '#fff', opacity: cl(1 - lfs / 6) * 0.8}} />
  </AbsoluteFill>;
};
const Question: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const lf = f - sc.start, t = f / FPS;
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, #ffd43b, #ff8a1f 60%, #c2255c)', overflow: 'hidden'}}>
    <div style={at(0, 170, {width: 1920, textAlign: 'center', transform: `scale(${back(lf / 18)})`})}><Txt s={96} sw={10}>WHICH COUNTRY WOULD</Txt><Txt s={120} c={YEL} sw={12}>YOU NEVER LIVE WITH?</Txt></div>
    {CAST.map((c, i) => { const pp = P[c]; const y = 840 - Math.abs(Math.sin(t * pp.bf * 1.4 + pp.ph)) * 50; return <div key={c} style={at(150 + i * 202 - 100, y - 100)}><Ball c={c} r={84} e={i % 2 ? 'smug' : 'shock'} t={f} look={0} rot={Math.sin(t * 3 + i) * 8} acc={pp.acc} /></div>; })}
    <div style={at(1700, 120, {transform: `rotate(${Math.sin(t * 6) * 15}deg)`})}><Emo n="red-question-mark" s={160} /></div>
  </AbsoluteFill>;
};
const FONTS = <style>{`@font-face{font-family:Lilita;src:url(${staticFile('lilita.woff2')})}@font-face{font-family:Fredoka;font-weight:600;src:url(${staticFile('fredoka600.woff2')})}@font-face{font-family:Fredoka;font-weight:700;src:url(${staticFile('fredoka700.woff2')})}`}</style>;
export const HouseVideo: React.FC = () => {
  const f = useCurrentFrame(); const si = sceneAt(f), sc = SCENES[si], li = lineAt(f); const L = li >= 0 ? LINES[li] : null;
  const showCap = L && L.spk === 'N' && f < L.end + 20 && sc.type !== 'question' && sc.type !== 'daycard';
  return <AbsoluteFill style={{background: '#2b2140'}}>{FONTS}
    {sc.type === 'room' && <Room sc={sc} f={f} li={li} />}
    {sc.type === 'daycard' && <DayCard sc={sc} f={f} />}
    {sc.type === 'fact' && <Fact sc={sc} f={f} />}
    {sc.type === 'hook' && <Hook sc={sc} f={f} />}
    {sc.type === 'question' && <Question sc={sc} f={f} />}
    {showCap && <Caption text={L!.text} p={(f - L!.start) / Math.max(1, L!.end - L!.start)} k={(f - L!.start) / FPS} />}
  </AbsoluteFill>;
};
