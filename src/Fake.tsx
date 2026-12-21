// "What If X Faked Its Death?" — Nation Games style engine (silent version: bubbles + captions). Built on HospChars + House v2 helpers.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import TLraw from './FakeTimeline.json';
import WORLD from './world.json';
import {geoNaturalEarth1, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import {Ball, Expr, FlagDot, RectFlag, INK} from './HospChars';
import {EMO} from './emoji';

const TL: any = TLraw;
const FPS = 60;
export const FAKE_FRAMES: number = TL.total;
type Line = {i: number; spk: string; text: string; start: number; end: number; o: any; sc: number};
type Scene = {type: string; start: number; end: number; p: any; i: number};
const LINES: Line[] = TL.lines; const SCENES: Scene[] = TL.scenes; const NAMES: Record<string, string> = TL.names; const HOST: string = TL.host;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eout = (v: number) => 1 - Math.pow(1 - cl(v), 3);
const eio = (v: number) => { v = cl(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const back = (v: number) => { v = cl(v); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2); };
const hash = (s: string) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h / 9973; };
const LIL = 'Lilita'; const FRE = 'Fredoka'; const YEL = '#ffd23f', ORA = '#ff8a1f';
const TAGCOL = ['#ff6b6b', '#ffa94d', '#4dabf7', '#51cf66', '#845ef7', '#f06595', '#22b8cf', '#fab005'];
const Emo: React.FC<{n: string; s: number; style?: React.CSSProperties}> = ({n, s, style}) =>
  <svg width={s} height={s} viewBox="0 0 36 36" style={{overflow: 'visible', ...style}} dangerouslySetInnerHTML={{__html: EMO[n] || ''}} />;
const at = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});
const Txt: React.FC<{s: number; c?: string; st?: string; sw?: number; children: any; style?: React.CSSProperties; f?: string}> = ({s, c = '#fff', st = INK, sw, children, style, f = LIL}) =>
  <div style={{fontFamily: f, fontSize: s, color: c, WebkitTextStroke: `${sw ?? s * 0.09}px ${st}`, paintOrder: 'stroke fill', lineHeight: 1.05, textShadow: `0 ${s * 0.07}px 0 ${st}`, ...style}}>{children}</div>;

// ---------- personalities: every country moves its own way
type PP = {bf: number; ba: number; sway: number; r: number; acc: string[]; ph: number; hop: number; wob: number};
const PO: Record<string, Partial<PP>> = {
  US: {bf: 2.5, ba: 13, sway: 7, r: 1.1, acc: ['cap'], hop: 1.35, wob: 3}, CA: {bf: 1.5, ba: 6, sway: 4, acc: ['toque'], hop: 0.8, wob: 2},
  MX: {bf: 2.6, ba: 12, sway: 10, acc: ['sombrero'], hop: 1.2, wob: 5}, UK: {bf: 1.0, ba: 3, sway: 1, r: 0.97, acc: ['tophat'], hop: 0.5, wob: 0.5},
  FR: {bf: 1.4, ba: 5, sway: 9, acc: ['beret'], hop: 0.8, wob: 4}, CN: {bf: 1.2, ba: 4, sway: 2, r: 1.06, hop: 0.6, wob: 1},
  JP: {bf: 3.2, ba: 5, sway: 2, r: 0.9, acc: ['headband'], hop: 1.1, wob: 1}, DE: {bf: 0.9, ba: 2.5, sway: 0, hop: 0.45, wob: 0},
  BR: {bf: 2.8, ba: 12, sway: 14, hop: 1.3, wob: 6}, KR: {bf: 2.6, ba: 7, sway: 3, r: 0.93, hop: 1.0, wob: 2},
  AU: {bf: 1.3, ba: 10, sway: 13, r: 1.03, acc: ['akubra'], hop: 1.2, wob: 6}, IT: {bf: 2.1, ba: 9, sway: 11, hop: 1.0, wob: 5},
  IN: {bf: 2.2, ba: 10, sway: 8, r: 1.08, hop: 1.1, wob: 4}, PK: {bf: 2.4, ba: 11, sway: 5, hop: 1.2, wob: 3}, BD: {bf: 1.8, ba: 8, sway: 6, r: 0.95, hop: 0.9, wob: 5},
  NP: {bf: 2.0, ba: 9, sway: 3, r: 0.9, hop: 1.0, wob: 2}, LK: {bf: 1.4, ba: 6, sway: 10, r: 0.92, hop: 0.8, wob: 3}, BT: {bf: 1.1, ba: 4, sway: 3, r: 0.85, hop: 0.6, wob: 1},
  ID: {bf: 1.6, ba: 8, sway: 10, r: 1.06, acc: ['songkok'], hop: 1.0, wob: 3}, MY: {bf: 2.3, ba: 9, sway: 5, hop: 1.1, wob: 3}, SG: {bf: 1.1, ba: 3, sway: 0, r: 0.84, hop: 0.6, wob: 0},
  PH: {bf: 2.7, ba: 12, sway: 8, r: 0.96, hop: 1.3, wob: 4}, NL: {bf: 1.0, ba: 4, sway: 2, r: 1.04, hop: 0.6, wob: 1}, TL: {bf: 1.9, ba: 5, sway: 3, r: 0.82, hop: 0.8, wob: 2},
  TH: {bf: 2.0, ba: 7, sway: 6, hop: 0.9, wob: 3}, VN: {bf: 2.2, ba: 6, sway: 3, r: 0.94, hop: 0.9, wob: 2}, SA: {bf: 1.0, ba: 3, sway: 1, r: 1.05, hop: 0.5, wob: 0.5},
};
const PC: Record<string, PP> = {};
const P = (c: string): PP => { if (!PC[c]) { const h = hash(c); PC[c] = {bf: 1.2 + h * 1.8, ba: 4 + h * 8, sway: (h * 97) % 10, r: 1, acc: [], ph: h * 6.28, hop: 0.6 + h * 0.6, wob: (h * 37) % 5, ...PO[c]} as PP; PC[c].ph = h * 6.28; } return PC[c]; };

// ---------- line / scene lookups
const lineAt = (f: number) => { let lo = 0, hi = LINES.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (LINES[m].start <= f) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
const sceneAt = (f: number) => { let lo = 0, hi = SCENES.length - 1, r = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (SCENES[m].start <= f) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
const SL: Record<number, Line[]> = {}; for (const l of LINES) (SL[l.sc] = SL[l.sc] || []).push(l);
const sLines = (si: number) => SL[si] || [];
function exprOf(si: number, c: string, f: number, def: Expr = 'normal'): Expr {
  let e: any = SCENES[si].p.mood?.[c] || def;
  for (const l of sLines(si)) { if (l.start > f) break; if (l.o.r && l.o.r[c]) e = l.o.r[c]; if (l.o.all) e = l.o.all; if (l.spk === c && l.o.e) e = l.o.e; }
  return e;
}
const unmasked = (f: number) => { for (const l of LINES) { if (l.start > f) return -1; if (l.o.unmask) return l.start; } return -1; };
const UNMASK = LINES.find(l => l.o.unmask)?.start ?? 1e9;

// ---------- bubbles / captions
const Bubble: React.FC<{x: number; y: number; spk: string; text: string; k: number; s?: number; whisper?: boolean; maxw?: number; p?: number}> = ({x, y, spk, text, k, s = 1, whisper, maxw = 660, p = 1}) => {
  const T = text.toUpperCase(); const fs = (T.length > 80 ? 30 : 35) * s, w = Math.min(maxw * s, (110 + T.length * 35 * 0.5) * s);
  const bx = cl(x - w / 2, 24, 1896 - w); const nch = Math.ceil(T.length * cl(p * 1.25 + 0.05));
  return <div style={at(bx, y, {width: w, transform: `translateY(-100%) scale(${back(k * 3.2)})`, transformOrigin: `${x - bx}px 100%`, zIndex: 50})}>
    <div style={{position: 'relative', background: whisper ? '#eef1f4' : '#fff', border: `${5 * s}px ${whisper ? 'dashed' : 'solid'} ${INK}`, borderRadius: 14 * s, padding: `${14 * s}px ${22 * s}px ${14 * s}px`, boxShadow: '0 7px 0 rgba(0,0,0,.28)'}}>
      <div style={{position: 'absolute', left: 16 * s, top: -27 * s, display: 'flex', alignItems: 'center', gap: 7 * s, background: TAGCOL[Math.floor(hash(spk) * 8)], border: `${4 * s}px solid ${INK}`, borderRadius: 10 * s, padding: `${1 * s}px ${12 * s}px ${1 * s}px ${5 * s}px`}}>
        {spk.length === 2 && <FlagDot c={spk} s={28 * s} />}<Txt s={24 * s} sw={4 * s}>{(NAMES[spk] || spk).toUpperCase()}</Txt></div>
      <div style={{fontFamily: LIL, fontSize: fs, color: INK, lineHeight: 1.15, textAlign: 'left', letterSpacing: 0.5, fontStyle: whisper ? 'italic' : 'normal'}}>
        <span>{T.slice(0, nch)}</span><span style={{opacity: 0}}>{T.slice(nch)}</span></div>
    </div>
    <svg width={50 * s} height={36 * s} viewBox="0 0 50 36" style={at(cl(x - bx - 25 * s, 24 * s, w - 74 * s), 0, {top: '100%', marginTop: -9 * s})}><path d="M6,0 L44,0 L22,34 Z" fill={whisper ? '#eef1f4' : '#fff'} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={9} y={0} width={32} height={8} fill={whisper ? '#eef1f4' : '#fff'} /></svg>
  </div>;
};
const Caption: React.FC<{text: string; p: number; k: number; y?: number}> = ({text, p, k, y = 1040}) => { if (text.startsWith('Real fact')) return null;
  const words = text.split(' '); const n = Math.max(1, Math.ceil(words.length * cl(p * 1.1 + 0.05)));
  return <div style={at(160, y, {width: 1600, display: 'flex', justifyContent: 'center', transform: `translateY(-100%) translateY(${(1 - eout(k * 3)) * 40}px)`, opacity: cl(k * 4), zIndex: 60})}>
    <div style={{position: 'relative', background: 'rgba(27,20,48,.86)', border: `5px solid ${YEL}`, borderRadius: 22, padding: '14px 32px 12px', maxWidth: 1500}}>
      <div style={{position: 'absolute', left: 24, top: -22, background: YEL, border: `4px solid ${INK}`, borderRadius: 12, padding: '0 12px'}}><Txt s={24} c={INK} sw={0} style={{textShadow: 'none'}}>NARRATOR</Txt></div>
      <div style={{fontFamily: FRE, fontWeight: 700, fontSize: 40, color: '#fff', lineHeight: 1.2, textAlign: 'center'}}>
        {words.map((w, i) => <span key={i} style={{opacity: i < n ? 1 : 0.3, color: i === n - 1 && p < 0.6 ? YEL : '#fff'}}>{w} </span>)}
      </div></div></div>;
};
const curLine = (si: number, f: number): Line | null => { const li = lineAt(f); if (li < 0) return null; const l = LINES[li]; return l.sc === si && f < l.end + 6 ? l : null; };
const lk = (l: Line, f: number) => cl(Math.min((f - l.start) / FPS, (l.end + 6 - f) / 10 * 3 / FPS * FPS / FPS));
const kIn = (l: Line, f: number) => Math.min(cl((f - l.start) / FPS), cl((l.end + 6 - f) / 9));

// ---------- particles / fx
const FX: React.FC<{kind: string; f: number; seed?: number}> = ({kind, f, seed = 1}) => {
  const t = f / FPS; const ks = kind.split(',');
  return <AbsoluteFill style={{pointerEvents: 'none'}}>{ks.map(k => {
    if (k === 'fireworks') return <svg key={k} width={1920} height={1080} style={{position: 'absolute'}}>{Array.from({length: 5}, (_, i) => {
      const per = 2.1 + i * 0.37, ph = ((t + i * 0.71 + seed) % per) / per; const cx = 200 + ((i * 397 + Math.floor((t + i * 0.71 + seed) / per) * 263) % 1520), cy = 110 + ((i * 131 + Math.floor((t + i) / per) * 71) % 300);
      const col = ['#ffd43b', '#ff6b6b', '#74c0fc', '#b197fc', '#63e6be'][i]; const R = eout(ph * 1.4) * (90 + i * 14);
      return <g key={i} opacity={cl(1.4 - ph * 1.4)}>{Array.from({length: 14}, (_, j) => { const a = j / 14 * Math.PI * 2; return <circle key={j} cx={cx + Math.cos(a) * R} cy={cy + Math.sin(a) * R + ph * 30} r={5 - ph * 3} fill={col} />; })}<circle cx={cx} cy={cy} r={R * 0.15} fill="#fff" opacity={cl(1 - ph * 3)} /></g>; })}</svg>;
    if (k === 'confetti' || k === 'petals' || k === 'money' || k === 'snow') return <React.Fragment key={k}>{Array.from({length: k === 'money' ? 14 : 34}, (_, i) => {
      const sp = 70 + (i * 37) % 90, x = (i * 173 + Math.sin(t * 1.3 + i) * 40) % 1920, y = ((t * sp + i * 97) % 1200) - 80;
      if (k === 'money') return <div key={i} style={at(x, y, {transform: `rotate(${t * 60 + i * 40}deg)`})}><Emo n="dollar-banknote" s={54} /></div>;
      const col = k === 'petals' ? ['#ff922b', '#fcc419', '#ff6b6b'][i % 3] : k === 'snow' ? '#fff' : TAGCOL[i % 8];
      return <div key={i} style={at(x, y, {width: k === 'confetti' ? 16 : 18, height: k === 'confetti' ? 9 : 14, borderRadius: k === 'confetti' ? 2 : 9, background: col, transform: `rotate(${t * 140 + i * 33}deg)`, opacity: 0.9})} />; })}</React.Fragment>;
    if (k === 'lanterns' || k === 'diyas') return <React.Fragment key={k}>{Array.from({length: 16}, (_, i) => {
      const sp = 22 + (i * 13) % 30, x = (i * 151 + Math.sin(t * 0.6 + i) * 30) % 1920, y = 1100 - ((t * sp + i * 113) % 1250);
      return <div key={i} style={at(x, y, {width: 30, height: 38, borderRadius: '40% 40% 30% 30%', background: 'radial-gradient(circle at 50% 60%, #fff3bf, #ff922b 60%, #e8590c)', boxShadow: '0 0 30px 10px rgba(255,146,43,.45)', opacity: 0.85})} />; })}</React.Fragment>;
    if (k === 'rain') return <svg key={k} width={1920} height={1080} style={{position: 'absolute'}}>{Array.from({length: 70}, (_, i) => { const x = (i * 97) % 1920, y = ((t * 900 + i * 151) % 1200) - 100; return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 30} stroke="#d0ebff" strokeWidth={3} opacity={0.55} />; })}</svg>;
    if (k === 'sparkle') return <React.Fragment key={k}>{Array.from({length: 18}, (_, i) => { const ph = (t * 0.8 + i * 0.37) % 1; return <div key={i} style={at((i * 211) % 1880, (i * 137) % 700 + 40, {transform: `scale(${Math.sin(ph * Math.PI)})`})}><Emo n="sparkle" s={34} /></div>; })}</React.Fragment>;
    if (k === 'flash') return <React.Fragment key={k}>{Array.from({length: 6}, (_, i) => { const ph = (t * 1.7 + i * 0.53) % 1; return <div key={i} style={at((i * 331) % 1800, 300 + (i * 97) % 400, {width: 120, height: 120, borderRadius: 60, background: 'radial-gradient(circle, #fff, transparent 70%)', opacity: ph < 0.12 ? 1 - ph * 8 : 0})} />; })}</React.Fragment>;
    return null;
  })}</AbsoluteFill>;
};

// ---------- props
const Portrait: React.FC<{x: number; y: number; t: number; f: number; s?: number}> = ({x, y, t, f, s = 1}) => <div style={at(x - 170 * s, y - 470 * s, {width: 340 * s, height: 520 * s})}>
  <svg width={340 * s} height={520 * s} viewBox="0 0 340 520" style={{position: 'absolute'}}><path d="M90,330 L40,520 M250,330 L300,520 M170,330 L170,510" stroke="#7a4a21" strokeWidth={16} strokeLinecap="round" /></svg>
  <div style={at(40 * s, 0, {width: 260 * s, height: 330 * s, background: 'linear-gradient(#fff9db,#ffe8a3)', border: `${14 * s}px solid #c99a2e`, outline: `${5 * s}px solid ${INK}`, borderRadius: 14 * s, overflow: 'hidden', boxShadow: '0 10px 0 rgba(0,0,0,.3)'})}>
    <div style={at(-46 * s, -6 * s)}><Ball c={HOST} r={80 * s} e="proud" t={f} acc={P(HOST).acc} /></div>
    <div style={at(170 * s, -40 * s, {width: 34 * s, height: 150 * s, background: '#111', transform: 'rotate(45deg)'})} />
  </div>
  <div style={at(60 * s, 296 * s, {width: 220 * s, background: '#343a40', border: `${4 * s}px solid ${INK}`, borderRadius: 10 * s, textAlign: 'center', padding: `${2 * s}px 0`})}><Txt s={24 * s} c="#fff" sw={0} style={{textShadow: 'none'}}>{`${(NAMES[HOST] || HOST).toUpperCase()} · R.I.P.`}</Txt></div>
</div>;
const Banner: React.FC<{text: string; t: number; col?: string}> = ({text, t, col = '#c92a2a'}) => <div style={at(360, 40 + Math.sin(t * 1.3) * 4, {width: 1200, display: 'flex', justifyContent: 'center', transform: `rotate(${Math.sin(t * 0.9) * 0.8}deg)`})}>
  <div style={{background: col, border: `7px solid ${INK}`, borderRadius: 16, padding: '6px 40px', boxShadow: '0 10px 0 rgba(0,0,0,.3)'}}><Txt s={54} sw={7}>{text}</Txt></div></div>;
const Stocks: React.FC<{t: number; up?: number}> = ({t, up}) => { const rows = ['DOW', 'S&P', 'NASDAQ', 'GOLD']; return <div style={at(1300, 140, {width: 520, background: '#111', border: `8px solid ${INK}`, borderRadius: 18, padding: 14, boxShadow: '0 10px 0 rgba(0,0,0,.35)'})}>
  {rows.map((r, i) => { const v = (up ? 1 : -1) * (2 + Math.abs(Math.sin(t * 3 + i)) * 9); return <div key={r} style={{display: 'flex', justifyContent: 'space-between', fontFamily: LIL, fontSize: 40, color: v < 0 ? '#ff6b6b' : '#69db7c'}}><span>{r}</span><span>{v < 0 ? '▼' : '▲'} {Math.abs(v).toFixed(1)}%</span></div>; })}</div>; };
const TV: React.FC<{x: number; y: number; text: string; t: number}> = ({x, y, text, t}) => <div style={at(x - 230, y - 300, {width: 460, height: 300})}>
  <div style={{width: 460, height: 270, background: '#212529', border: `9px solid ${INK}`, borderRadius: 24, padding: 14, boxShadow: '0 10px 0 rgba(0,0,0,.35)'}}>
    <div style={{width: '100%', height: '100%', borderRadius: 12, overflow: 'hidden', background: 'linear-gradient(#1c7ed6,#1864ab)', position: 'relative'}}>
      <div style={at(16, 20)}><RectFlag c={HOST} w={150} /></div><div style={at(186, 30, {width: 230})}><Txt s={34} sw={5}>{text}</Txt></div>
      <div style={at(0, 186, {width: 420, height: 46, background: '#e03131', display: 'flex', alignItems: 'center', paddingLeft: 12})}><Txt s={30} sw={4}>{`● LIVE  ${Math.floor(t) % 2 ? 'BREAKING' : 'NEWS'}`}</Txt></div></div></div>
</div>;
const Table: React.FC<{items: string[]; t: number}> = ({items, t}) => <div style={at(560, 770, {width: 800})}>
  <div style={{display: 'flex', justifyContent: 'space-around', paddingBottom: 4}}>{items.map((e, i) => <Emo key={i} n={e} s={86} style={{transform: `translateY(${Math.sin(t * 3 + i) * 4}px)`}} />)}</div>
  <div style={{height: 46, background: 'repeating-linear-gradient(90deg,#fff 0 40px,#ffe3e3 40px 80px)', border: `6px solid ${INK}`, borderRadius: 12}} /></div>;
const Candles: React.FC<{t: number; n?: number; e?: string; y?: number}> = ({t, n = 10, e = 'candle', y = 930}) => <>{Array.from({length: n}, (_, i) => <div key={i} style={at(130 + i * (1660 / n), y + (i % 2) * 18)}>
  <div style={{width: 80, height: 80, borderRadius: 40, background: 'radial-gradient(circle, rgba(255,212,59,.55), transparent 70%)', position: 'absolute', left: -12, top: -40, opacity: 0.7 + Math.sin(t * 9 + i * 2) * 0.3}} /><Emo n={e} s={58} /></div>)}</>;

// ---------- disguise
const Moustache: React.FC<{r: number; t: number}> = ({r, t}) => <svg width={r * 1.3} height={r * 0.5} viewBox="0 0 130 50" style={{overflow: 'visible'}}>
  <path d={`M65,14 C50,0 20,4 6,${26 + Math.sin(t * 6) * 3} C24,36 48,34 65,24 C82,34 106,36 124,${26 + Math.sin(t * 6 + 1) * 3} C110,4 80,0 65,14 Z`} fill="#3b2314" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></svg>;
const Fedora: React.FC<{r: number}> = ({r}) => <svg width={r * 2.2} height={r} viewBox="0 0 220 100" style={{overflow: 'visible'}}>
  <ellipse cx={110} cy={80} rx={108} ry={18} fill="#495057" stroke={INK} strokeWidth={6} /><path d="M45,80 C45,20 60,5 110,8 C160,5 175,20 175,80 Z" fill="#5c636a" stroke={INK} strokeWidth={6} /><rect x={47} y={56} width={126} height={16} fill="#212529" /></svg>;

// ---------- one countryball on stage
type BS = {gold?: number; c: string; x: number; y: number; r: number; e: Expr; vis: number; spk: number; disg: number; look: number; t0: number; hopK: number; shake: number; enterDir: number};
const BallOn: React.FC<{b: BS; f: number}> = ({b, f}) => {
  const t = f / FPS, pp = P(b.c); const r = b.r * pp.r;
  const bob = Math.abs(Math.sin(t * pp.bf * 1.5 + pp.ph)) * pp.ba * (b.e === 'sad' || b.e === 'cry' ? 0.35 : 1);
  const sw = Math.sin(t * pp.bf * 0.7 + pp.ph) * pp.sway * 0.6;
  const hop = b.hopK > 0 ? Math.sin(cl(b.hopK) * Math.PI) * 60 * pp.hop : 0;
  const talk = b.spk ? Math.sin(t * 15 + pp.ph) * 0.035 : 0;
  const sh = b.shake ? Math.sin(t * 50) * 7 * b.shake : 0;
  const sx = 1 + talk + (b.e === 'laugh' ? Math.sin(t * 20) * 0.03 : 0), sy = 1 - talk;
  const rot = Math.sin(t * pp.bf + pp.ph) * pp.wob + (b.e === 'laugh' ? Math.sin(t * 18) * 6 : 0);
  const ex = b.enterDir * (1 - eout(b.vis)) * 1300;
  const x = b.x + sw + sh + ex, y = b.y - bob - hop; const pad = r * 2.2;
  const um = UNMASK, uk = cl((f - um) / 40);
  return <div style={at(0, 0)}>
    <div style={at(x - r * 0.9, b.y + r * 0.82, {width: r * 1.8, height: r * 0.32, borderRadius: '50%', background: 'rgba(0,0,0,.25)', transform: `scale(${1 - (bob + hop) / 260})`})} />
    <div style={at(x - pad, y - pad, {filter: b.c === HOST && b.gold ? STATUEF[CFG.statue || 'gold'] : undefined})}><Ball c={b.c} r={r} e={b.e} t={f} look={b.look} sx={sx} sy={sy} rot={rot} acc={b.disg && uk < 1 ? ['shades'] : pp.acc} blinkSeed={hash(b.c) * 9} wet={b.e === 'cry' ? 1 : 0} /></div>
    {b.disg ? <>
      <div style={at(x - r * 0.65 + (uk > 0 ? uk * 260 : 0), y + r * 0.12 + (uk > 0 ? uk * uk * 500 : 0), {transform: `rotate(${rot + uk * 540}deg)`, opacity: 1 - cl((f - um - 30) / 10)})}><Moustache r={r} t={t} /></div>
      <div style={at(x - r * 1.1 - uk * 300, y - r * 1.55 - uk * 420 + uk * uk * 300, {transform: `rotate(${rot - uk * 400}deg)`, opacity: 1 - cl((f - um - 30) / 10)})}><Fedora r={r} /></div></> : null}
  </div>;
};

// ---------- camera helpers
function camOf(l: Line | null, pos: Record<string, {x: number; y: number}>) { const who = l ? (l.o.focus || l.spk) : ''; if (!l || !l.o.cu || !pos[who]) return {s: 1, x: 960, y: 540}; const p = pos[who]; const s = typeof l.o.cu === 'number' && l.o.cu > 1 ? l.o.cu : 1.5; return {s, x: cl(p.x, 960 / s, 1920 - 960 / s), y: cl(p.y - 120, 540 / s, 1080 - 540 / s)}; }


// ================= V2: HUD, statue, props, fact chips =================
const CFG: any = TL.cfg || {};
const METV: Record<string, number> = {dry: -62, fake: 0, real: 62};
function hudState(f: number) {
  let needle = -62, chip = '', chipC = '', chipV = '', drops = 0, nd = 0, nf = 0, nr = 0, lastReset = 0, rec = 0, mStart = -999;
  for (const l of LINES) { if (l.start > f) break;
    if (l.o.meter) { const who = l.o.mc || l.spk; chipC = who; chipV = l.o.meter; needle = METV[l.o.meter]; mStart = l.start; if (l.o.meter === 'dry') nd++; else if (l.o.meter === 'fake') nf++; else nr++; }
    if (l.o.drops) drops += l.o.drops;
    if (l.o.blurt) { rec = Math.max(rec, l.start - lastReset); lastReset = l.start; }
    if (l.o.silent && l.start > lastReset) { rec = Math.max(rec, l.start - lastReset); lastReset = l.start; } }
  return {needle, chipC, chipV, drops, nd, nf, nr, lastReset, rec, mStart};
}
const fmt = (fr: number) => { const t = Math.max(0, fr) / FPS; const m = Math.floor(t / 60), ss = Math.floor(t % 60), cs = Math.floor((t * 100) % 100); return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(cs).padStart(2, '0')}`; };
const HudBox: React.FC<{x: number; y: number; w: number; h: number; children: any}> = ({x, y, w, h, children}) => <div style={at(x, y, {width: w, height: h, background: 'rgba(22,18,34,.88)', border: '4px solid #c9a227', borderRadius: 14, boxShadow: '0 6px 0 rgba(0,0,0,.35), inset 0 0 0 3px #1b1430'})}>{children}</div>;
const Hud2: React.FC<{f: number; sc: Scene}> = ({f, sc}) => {
  const H = hudState(f); const t = f / FPS; const lk = cl((f - sc.start) / 20);
  const na = H.needle + Math.sin(t * 9) * 2.5 + (f - H.mStart < 40 ? Math.sin((f - H.mStart) * 0.6) * 18 * (1 - (f - H.mStart) / 40) : 0);
  const quiet = f - H.lastReset; const flash = f - H.lastReset < 30 && H.lastReset > 0;
  const chipCol = H.chipV === 'real' ? '#4dabf7' : H.chipV === 'fake' ? '#ff922b' : '#adb5bd';
  const lvl = cl(H.drops / (CFG.jarMax || 45));
  return <div style={{position: 'absolute', inset: 0, opacity: lk, zIndex: 40}}>
    <HudBox x={22} y={20} w={330} h={104}>
      <div style={at(10, 6, {fontFamily: LIL, fontSize: 18, color: '#c9a227', letterSpacing: 1})}>MADE-UP STORY · REAL FACTS</div>
      <div style={at(10, 30, {fontFamily: LIL, fontSize: 18, color: '#ced4da'})}>{CFG.silent || 'SILENT FOR'}</div>
      <div style={at(10, 50, {fontFamily: LIL, fontSize: 42, color: flash ? '#ff6b6b' : YEL, transform: flash ? `translateX(${Math.sin(f) * 4}px)` : undefined})}>{fmt(quiet)}</div>
      <div style={at(220, 32, {fontFamily: LIL, fontSize: 16, color: '#ced4da', textAlign: 'right', width: 100})}>RECORD</div>
      <div style={at(200, 54, {fontFamily: LIL, fontSize: 24, color: '#fff', textAlign: 'right', width: 120})}>{fmt(Math.max(H.rec, quiet)).slice(0, 5)}</div>
    </HudBox>
    <HudBox x={1500} y={20} w={398} h={128}>
      <div style={at(12, 6, {fontFamily: LIL, fontSize: 18, color: '#c9a227', letterSpacing: 1})}>{CFG.meter || 'TEAR-O-METER'}</div>
      <svg width={150} height={92} viewBox="-75 -80 150 92" style={at(10, 30)}>
        <path d="M-62,0 A62,62 0 0 1 -31,-53.7" stroke="#adb5bd" strokeWidth={14} fill="none" /><path d="M-31,-53.7 A62,62 0 0 1 31,-53.7" stroke="#ff922b" strokeWidth={14} fill="none" /><path d="M31,-53.7 A62,62 0 0 1 62,0" stroke="#4dabf7" strokeWidth={14} fill="none" />
        <text x={-60} y={10} fontSize={11} fill="#fff" fontFamily="Lilita">DRY</text><text x={-12} y={-64} fontSize={11} fill="#fff" fontFamily="Lilita">FAKE</text><text x={40} y={10} fontSize={11} fill="#fff" fontFamily="Lilita">REAL</text>
        <g transform={`rotate(${na})`}><path d="M-3,0 L0,-58 L3,0 Z" fill="#fa5252" stroke="#fff" strokeWidth={1} /></g><circle r={7} fill="#c9a227" stroke="#fff" strokeWidth={2} />
      </svg>
      {H.chipC && <div style={at(170, 34, {display: 'flex', alignItems: 'center', gap: 6, background: chipCol, border: `3px solid ${INK}`, borderRadius: 10, padding: '2px 10px 2px 4px', transform: `scale(${back((f - H.mStart) / 14)})`})}><FlagDot c={H.chipC} s={26} /><span style={{fontFamily: LIL, fontSize: 21, color: INK}}>{`${(NAMES[H.chipC] || H.chipC).toUpperCase()}: ${H.chipV.toUpperCase()}`}</span></div>}
      <div style={at(170, 84, {display: 'flex', gap: 14, fontFamily: LIL, fontSize: 21})}><span style={{color: '#adb5bd'}}>{`DRY ${H.nd}`}</span><span style={{color: '#ff922b'}}>{`FAKE ${H.nf}`}</span><span style={{color: '#4dabf7'}}>{`REAL ${H.nr}`}</span></div>
    </HudBox>
    <HudBox x={22} y={918} w={300} h={140}>
      <div style={at(108, 8, {fontFamily: LIL, fontSize: 18, color: '#c9a227'})}>{CFG.jar || 'TEAR BUCKET'}</div>
      <div style={at(108, 32, {fontFamily: LIL, fontSize: 17, color: '#ced4da'})}>REAL TEARS</div>
      <div style={at(108, 54, {fontFamily: LIL, fontSize: 52, color: '#4dabf7'})}>{H.drops}</div>
      <div style={at(16, 14, {width: 76, height: 110, border: `4px solid #e9ecef`, borderRadius: '6px 6px 14px 14px', overflow: 'hidden', background: '#212529'})}>
        <div style={at(0, 102 * (1 - lvl), {width: 76, height: 110, background: 'linear-gradient(#74c0fc,#1971c2)'})}><svg width={76} height={10} style={at(0, -5)}><path d={`M0,5 Q${10 + Math.sin(t * 4) * 6},0 19,5 T38,5 T57,5 T76,5`} fill="#74c0fc" /></svg></div></div>
    </HudBox>
  </div>;
};
const FactLayer: React.FC<{f: number}> = ({f}) => { const fl = [...LINES].reverse().find(l => l.o.fact && l.start <= f && f < l.end + 150); return fl ? <FactChip text={fl.o.fact} k={Math.min((f - fl.start) / 18, (fl.end + 150 - f) / 18)} /> : null; };
const FactChip: React.FC<{text: string; k: number}> = ({text, k}) => <div style={at(400, 150, {width: 1120, transform: `translateY(${(1 - eout(k)) * -220}px)`, opacity: cl(k * 2), zIndex: 58})}>
  <div style={{background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 14, padding: '12px 20px 10px', boxShadow: '0 8px 0 rgba(0,0,0,.3)', position: 'relative'}}>
    <div style={{position: 'absolute', left: 16, top: -20, background: '#2f9e44', border: `4px solid ${INK}`, borderRadius: 8, padding: '0 10px'}}><Txt s={22} sw={3}>✔ REAL FACT</Txt></div>
    <div style={{fontFamily: LIL, fontSize: 30, color: INK, lineHeight: 1.12}}>{text}</div></div></div>;
const STATUEF: Record<string, string> = {gold: 'sepia(1) saturate(4.2) hue-rotate(-12deg) brightness(1.08) contrast(1.12)', stone: 'grayscale(1) sepia(.35) brightness(1.12) contrast(1.05)', moss: 'grayscale(1) sepia(.55) hue-rotate(40deg) brightness(.95) contrast(1.1)'};
const Pedestal0: React.FC<{x: number; y: number; s: number; kind: string}> = ({x, y, s, kind}) => { const c = kind === 'gold' ? ['#f1e3b8', '#cdb87a'] : ['#dee2e6', '#adb5bd'];
  return <div style={at(x - 120 * s, y, {width: 240 * s, height: 330 * s})}>
    <div style={{width: 240 * s, height: 34 * s, background: c[0], border: `${5 * s}px solid ${INK}`, borderRadius: 6 * s}} />
    <div style={{margin: `0 ${30 * s}px`, height: 230 * s, background: `repeating-linear-gradient(90deg, ${c[0]} 0 ${22 * s}px, ${c[1]} ${22 * s}px ${30 * s}px)`, borderLeft: `${5 * s}px solid ${INK}`, borderRight: `${5 * s}px solid ${INK}`}} />
    <div style={{width: 240 * s, height: 40 * s, background: c[0], border: `${5 * s}px solid ${INK}`, borderRadius: 6 * s}} />
    {CFG.plaque && <div style={at(60 * s, 120 * s, {width: 120 * s, background: '#343a40', border: `${3 * s}px solid #c9a227`, borderRadius: 6 * s, textAlign: 'center'})}><span style={{fontFamily: LIL, fontSize: 18 * s, color: '#ffd43b'}}>{CFG.plaque}</span></div>}
  </div>; };
function statueState(si: number, f: number) { let tw = 0, crack = 0, um = -1; for (const l of sLines(si)) { if (l.start > f) break; if (l.o.twitch && f - l.start < 50) tw = 1 - (f - l.start) / 50; if (l.o.crack) crack = l.o.crack; if (l.o.unmask) um = l.start; } return {tw, crack, um}; }
const Statue: React.FC<{si: number; f: number; x: number; y: number; s: number}> = ({si, f, x, y, s}) => {
  const st = statueState(si, f); const t = f / FPS; const r = 96 * s; const kind = CFG.statue || 'gold'; const uk = st.um >= 0 ? cl((f - st.um) / 30) : 0;
  const jit = st.tw ? Math.sin(f * 2.3) * 7 * st.tw : 0; const cur = curLine(si, f); const talk = cur && cur.spk === HOST && st.um >= 0;
  const e: Expr = st.um >= 0 ? exprOf(si, HOST, f, 'laugh') : (st.tw > 0.3 ? 'shock' : 'calm');
  const hop = st.um >= 0 ? Math.abs(Math.sin(t * 5)) * 30 : 0;
  return <div style={at(0, 0)}>
    <Pedestal x={x} y={y + r * 0.85} s={s} kind={kind} />
    <div style={at(x - r * 2.2 + jit, y - r * 2.2 + r * 0.05 - hop, {filter: uk < 1 ? `${STATUEF[kind]} ${uk > 0 ? `opacity(${1 - uk})` : ''}` : undefined})}><Ball c={HOST} r={r} e={e} t={f} look={0} acc={[]} rot={jit * 0.6} sx={talk ? 1 + Math.sin(t * 15) * 0.03 : 1} /></div>
    {uk > 0 && <div style={at(x - r * 2.2, y - r * 2.2 - hop, {opacity: uk})}><Ball c={HOST} r={r} e={e} t={f} acc={P(HOST).acc} sx={talk ? 1 + Math.sin(t * 15) * 0.03 : 1} /></div>}
    {st.crack > 0 && uk < 1 && <svg width={r * 2} height={r * 2} viewBox="-50 -50 100 100" style={at(x - r, y - r, {opacity: 1 - uk})}>
      {[['M-8,-48 L-2,-20 L-14,-4 L-4,14', 1], ['M30,-38 L18,-14 L26,2', 2], ['M-40,10 L-20,18 L-26,34 L-10,44', 2], ['M10,20 L22,30 L14,46', 3], ['M-30,-30 L-16,-24', 3]].filter(c => (c[1] as number) <= st.crack).map((c, i) => <path key={i} d={c[0] as string} stroke="#3b2a10" strokeWidth={2.6} fill="none" strokeLinejoin="round" />)}</svg>}
    {st.crack >= 2 && uk === 0 && <div style={at(x + r * 0.28, y - r * 0.05 + ((f % 90) / 90) * r * 0.7, {width: 10 * s, height: 16 * s, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: CFG.statue === 'gold' ? '#ffd43b' : '#74c0fc', border: '2px solid #fff'})} />}
    {st.um >= 0 && f - st.um < 70 && Array.from({length: 14}, (_, i) => { const a = i / 14 * Math.PI * 2, k2 = (f - st.um) / 70; return <div key={i} style={at(x + Math.cos(a) * k2 * 420 - 14, y + Math.sin(a) * k2 * 300 + k2 * k2 * 380 - 14, {width: 28 * s, height: 22 * s, background: kind === 'gold' ? '#e9c46a' : '#ced4da', border: `3px solid ${INK}`, transform: `rotate(${k2 * 700 + i * 40}deg)`, opacity: 1 - k2})} />; })}
  </div>;
};

// ---------- Flow-made prop sprites (public/props/*.png), anchored at bottom-centre, always gently animated
const Spr: React.FC<{n: string; x: number; y: number; w: number; t: number; sw?: number; ph?: number; bob?: number; children?: any}> = ({n, x, y, w, t, sw = 1.5, ph = 0, bob = 0, children}) =>
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, transformOrigin: '50% 100%', transform: `translateY(-100%) rotate(${Math.sin(t * 1.3 + ph) * sw}deg) translateY(${Math.sin(t * 2 + ph) * bob}px) scaleY(${1 + Math.sin(t * 2.2 + ph) * 0.006})`}}>
    <Img src={staticFile(`props/${n}.png`)} style={{width: w, display: 'block'}} />{children}</div>;
const Wreath0: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => <div style={at(x - 90 * s, y - 230 * s)}>
  <svg width={180 * s} height={330 * s} viewBox="0 0 180 330"><path d="M90,170 L40,330 M90,170 L140,330 M90,170 L90,320" stroke="#5c3d1e" strokeWidth={8} />
    {Array.from({length: 18}, (_, i) => { const a = i / 18 * Math.PI * 2; return <circle key={i} cx={90 + Math.cos(a) * 62} cy={95 + Math.sin(a) * 62} r={20} fill={i % 3 === 0 ? '#f8f9fa' : i % 3 === 1 ? '#c92a2a' : '#2b8a3e'} stroke={INK} strokeWidth={3} />; })}
    <path d={`M70,150 L60,${215 + Math.sin(t * 2) * 4} M110,150 L120,${215 + Math.sin(t * 2 + 1) * 4}`} stroke="#111" strokeWidth={14} /><path d="M62,140 L118,140 L90,160 Z" fill="#111" /></svg></div>;

const Wreath: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => <Spr n="p_wreath" x={x} y={y + 50} w={230 * s} t={t} sw={1.8} ph={x / 100} />;
const Grill: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => <div style={at(0, 0)}>
  {Array.from({length: 6}, (_, i) => { const ph = (t * 0.55 + i / 6) % 1; return <div key={i} style={at(x - 40 + i * 14 + Math.sin(t * 2 + i) * 14, y - 250 - ph * 160, {width: 46, height: 46, borderRadius: 23, background: '#e9ecef', opacity: (1 - ph) * 0.55, filter: 'blur(3px)'})} />; })}
  <Spr n="p_grill" x={x} y={y + 20} w={270} t={t} sw={0.4} />
  {[0, 1, 2].map(i => <div key={i} style={at(x - 70 + i * 60, y - 175, {width: 50, height: 22, borderRadius: 11, background: '#ff922b', filter: 'blur(8px)', opacity: 0.35 + 0.35 * Math.sin(t * 9 + i * 2)})} />)}</div>;
const Paper: React.FC<{x: number; y: number; t: number; head: string}> = ({x, y, t, head}) => <Spr n="p_newspaper" x={x} y={y + 30} w={250} t={t} sw={3} bob={3}>
  <div style={at(55, 40, {width: 140, transform: 'rotate(-8deg)', fontFamily: LIL, fontSize: 26, color: '#c92a2a', lineHeight: 1, textAlign: 'center', WebkitTextStroke: '1px #fff'})}>{head}</div></Spr>;
const Trolley: React.FC<{x: number; y: number}> = ({x, y}) => { const f = useCurrentFrame(); return <Spr n="p_trolley" x={x} y={y + 50} w={300} t={f / FPS} sw={0.6} />; };
const Mic: React.FC<{x: number; y: number}> = ({x, y}) => { const f = useCurrentFrame(); return <Spr n="p_mic" x={x} y={y + 10} w={120} t={f / FPS} sw={1.2} ph={2} />; };
const Pedestal: React.FC<{x: number; y: number; s: number; kind: string}> = ({x, y, s, kind}) => { const f = useCurrentFrame();
  return <div style={at(0, 0)}><Spr n={kind === 'gold' ? 'p_pedestal_gold' : 'p_pedestal_marble'} x={x} y={y + (kind === 'gold' ? 245 : 290) * s - 10 * s} w={(kind === 'gold' ? 250 : 240) * s} t={f / FPS} sw={0} />
    {CFG.plaque && <div style={at(x - 60 * s, y + 120 * s, {width: 120 * s, background: '#343a40', border: `${3 * s}px solid #c9a227`, borderRadius: 6 * s, textAlign: 'center'})}><span style={{fontFamily: LIL, fontSize: 18 * s, color: '#ffd43b'}}>{CFG.plaque}</span></div>}</div>; };
const Device: React.FC<{x: number; y: number; t: number; f: number}> = ({x, y, t, f}) => { const H = hudState(f); const lvl = cl(H.drops / (CFG.jarMax || 45)); const na = H.needle + Math.sin(t * 8) * 3 + (f - H.mStart < 40 ? Math.sin((f - H.mStart) * 0.6) * 18 * (1 - (f - H.mStart) / 40) : 0);
  const G = CFG.gauge || [0.48, 1.01, 0.25]; const W = 200;
  return <div style={at(0, 0)}><Spr n="p_tearmeter" x={x} y={y + 30} w={W} t={t} sw={0.8}>
    <svg width={W} height={W} viewBox="-50 -50 100 100" style={{position: 'absolute', left: W * G[0] - W / 2, top: W * G[1] - W / 2, width: W, height: W, overflow: 'visible', pointerEvents: 'none'}}>
      <g transform={`rotate(${na})`}><path d={`M-2,0 L0,${-G[2] * 92} L2,0 Z`} fill="#c92a2a" /></g><circle r={2.6} fill="#1b1430" /></svg></Spr>
    <div style={at(x + 70, y - 115, {width: 86})}>{CFG.jarImg ? <Spr n={CFG.jarImg} x={43} y={110} w={86} t={t} sw={2} ph={1}><div style={at(10, 30 + 40 * (1 - lvl), {width: 66, height: Math.max(2, 40 * lvl), background: 'rgba(77,171,247,.7)', borderRadius: 6})} /></Spr>
      : <div style={{width: 70, height: 90, border: `4px solid ${INK}`, borderRadius: '4px 4px 12px 12px', overflow: 'hidden', background: CFG.jarBg, position: 'relative'}}><div style={at(0, 86 * (1 - lvl), {width: 70, height: 90, background: 'rgba(77,171,247,.85)'})} /></div>}</div></div>; };
const Device0: React.FC<{x: number; y: number; t: number; f: number}> = ({x, y, t, f}) => { const H = hudState(f); const lvl = cl(H.drops / (CFG.jarMax || 45)); const na = H.needle + Math.sin(t * 8) * 3;
  return <div style={at(x - 90, y - 400, {width: 180, height: 420})}>
    <svg width={180} height={420} viewBox="0 0 180 420">
      <path d="M90,250 L40,420 M90,250 L140,420 M90,250 L90,410" stroke="#7a4a21" strokeWidth={7} />
      <path d="M30,10 L150,10 L100,90 L100,140 L80,140 L80,90 Z" fill="#ced4da" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={90} cy={190} r={46} fill="#fff9db" stroke="#a07c2c" strokeWidth={8} /><g transform={`translate(90,200) rotate(${na})`}><path d="M-3,0 L0,-36 L3,0 Z" fill="#c92a2a" /></g><circle cx={90} cy={200} r={5} fill={INK} />
      <path d="M100,140 C140,150 150,240 140,300" stroke="#c92a2a" strokeWidth={5} fill="none" />
    </svg>
    <div style={at(110, 290, {width: 70, height: 90, border: `4px solid ${INK}`, borderRadius: '4px 4px 12px 12px', overflow: 'hidden', background: CFG.jarBg || 'repeating-linear-gradient(90deg,#fff 0 12px,#e03131 12px 24px)'})}>
      <div style={at(0, 86 * (1 - lvl), {width: 70, height: 90, background: 'rgba(77,171,247,.85)'})} /></div>
  </div>; };
const Grill0: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => <div style={at(x - 110, y - 230)}>
  {Array.from({length: 5}, (_, i) => { const ph = (t * 0.6 + i * 0.2) % 1; return <div key={i} style={at(60 + i * 22 + Math.sin(t * 2 + i) * 10, 40 - ph * 120, {width: 40, height: 40, borderRadius: 20, background: '#dee2e6', opacity: (1 - ph) * 0.6})} />; })}
  <svg width={220} height={230} viewBox="0 0 220 230"><path d="M30,140 L60,230 M190,140 L160,230" stroke={INK} strokeWidth={8} /><path d="M10,90 L210,90 Q205,150 110,150 Q15,150 10,90 Z" fill="#343a40" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map(i => <g key={i}><ellipse cx={45 + i * 44} cy={82} rx={18} ry={9} fill="#8b4513" stroke={INK} strokeWidth={3} /><circle cx={45 + i * 44} cy={92} r={10} fill="#ff922b" opacity={0.5 + 0.5 * Math.sin(t * 9 + i)} /></g>)}</svg></div>;
const Paper0: React.FC<{x: number; y: number; t: number; head: string}> = ({x, y, t, head}) => <div style={at(x - 110, y - 160, {width: 220, height: 160, background: '#f8f9fa', border: `5px solid ${INK}`, borderRadius: 6, transform: `rotate(${-6 + Math.sin(t * 1.7) * 2}deg) skewY(${Math.sin(t * 2.3) * 1.5}deg)`, boxShadow: '0 8px 0 rgba(0,0,0,.25)', padding: 10})}>
  <div style={{fontFamily: 'serif', fontWeight: 900, fontSize: 14, color: '#495057', borderBottom: '2px solid #495057'}}>THE DAILY WORLD</div>
  <div style={{fontFamily: LIL, fontSize: 30, color: INK, lineHeight: 1, marginTop: 6}}>{head}</div>
  <div style={{marginTop: 8, height: 6, background: '#ced4da', width: '90%'}} /><div style={{marginTop: 5, height: 6, background: '#ced4da', width: '70%'}} /></div>;
const Trolley0: React.FC<{x: number; y: number}> = ({x, y}) => <svg width={300} height={120} viewBox="0 0 300 120" style={at(x - 150, y - 40)}><path d="M20,10 L20,70" stroke="#495057" strokeWidth={8} /><rect x={20} y={60} width={260} height={20} rx={6} fill="#a0703c" stroke={INK} strokeWidth={5} /><circle cx={60} cy={100} r={16} fill="#343a40" /><circle cx={240} cy={100} r={16} fill="#343a40" /></svg>;
const Mic0: React.FC<{x: number; y: number}> = ({x, y}) => <svg width={80} height={340} viewBox="0 0 80 340" style={at(x - 40, y - 330)}><path d="M40,60 L40,330 M10,330 L70,330" stroke="#343a40" strokeWidth={7} /><rect x={22} y={10} width={36} height={60} rx={18} fill="#868e96" stroke={INK} strokeWidth={5} /><path d="M24,30 L56,30 M24,44 L56,44" stroke="#495057" strokeWidth={3} /></svg>;

// ---------- STAGE
function parseCast(cast: string[]) { const n = cast.length; const xs: number[] = [];
  return cast.map((s, i) => { const [c, pos] = s.split('@'); if (pos) { const [x, y, sc] = pos.split(',').map(Number); return {c, x, y, s: sc || 1}; }
    const span = Math.min(1560, 220 * n), x0 = 960 - span / 2 + span / Math.max(1, n) * (i + 0.5); xs.push(x0); return {c, x: x0, y: 885 + (n > 6 ? (i % 2) * 40 - 20 : 0), s: n > 7 ? 0.82 : 1}; }); }
const Stage: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const p = sc.p, lf = f - sc.start, D = sc.end - sc.start, t = f / FPS;
  const cast = parseCast(p.cast || []); const sl = sLines(sc.i); const cur = curLine(sc.i, f);
  const pos: Record<string, {x: number; y: number}> = {}; for (const c of cast) pos[c.c] = {x: c.x, y: c.y}; if (p.statue) { const [qx, qy] = String(p.statue).split(',').map(Number); pos[HOST] = {x: qx, y: qy + 120}; }
  // camera: blend previous line target -> current
  const li = cur ? sl.indexOf(cur) : -1; const prevL = li > 0 ? sl[li - 1] : null;
  const ca = camOf(prevL, pos), cb = camOf(cur, pos), k = cur ? eio((f - cur.start) / 22) : 1;
  let cam = {s: ca.s + (cb.s - ca.s) * k, x: ca.x + (cb.x - ca.x) * k, y: ca.y + (cb.y - ca.y) * k};
  if (cur && !cur.o.cu && prevL && !prevL.o.cu) cam = {s: 1, x: 960, y: 540};
  const drift = (p.pan ?? (sc.i % 2 ? 1 : -1)) * (lf / Math.max(D, 1) - 0.5) * 50;
  const S = cam.s * 1.04; const tx = cl(960 - cam.x * S + drift + Math.sin(t * 0.37) * 6, 1920 - 1975 * S, 55 * S), ty = cl(540 - cam.y * S + Math.sin(t * 0.29) * 5, 1080 - 1103 * S, 35 * S);
  const balls: BS[] = cast.map(c => {
    let vis = 1, enterDir = 0;
    for (const l of sl) { if (l.o.enter === c.c || (Array.isArray(l.o.enter) && l.o.enter.includes(c.c))) { vis = cl((f - l.start) / 36); enterDir = c.x > 960 ? 1 : -1; } }
    const spk = cur && cur.spk === c.c ? 1 : 0; const hopK = cur && cur.spk === c.c && cur.o.hop ? (f - cur.start) / 24 : (cur && cur.o.jump && (cur.o.jump === 'all' || cur.o.jump.includes(c.c)) ? (f - cur.start - hash(c.c) * 10) / 24 : 0);
    const look = cur && cur.spk !== c.c && pos[cur.spk] ? cl((pos[cur.spk].x - c.x) / 300, -1, 1) : Math.sin(t * 0.5 + hash(c.c) * 6) * 0.3;
    return {c: c.c, x: c.x, y: c.y, r: 92 * c.s, e: exprOf(sc.i, c.c, f), vis, spk, disg: p.disg && c.c === HOST && f < UNMASK + 60 ? 1 : 0, look, t0: 0, hopK: cl(hopK) < 1 ? hopK : 0, shake: cur && cur.o.shake && (cur.spk === c.c || cur.o.shake === 'all') ? 1 : 0, enterDir, gold: c.c === HOST && sl.some(l => l.o.statue_on && l.start <= f) ? 1 : 0};
  }).filter(b => b.vis > 0 || b.enterDir === 0);
  const bg = p.bg; const props: string[] = p.props || [];
  const spkB = cur ? balls.find(b => b.c === cur.spk) : undefined;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2b2140'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px,${ty}px) scale(${S})`}}>
      <Img src={staticFile(`bg/${bg}.jpg`)} style={at(-60, -40, {width: 2040, height: 1148, transform: `scale(${1.02 + 0.02 * Math.sin(t * 0.2)})`, filter: p.night ? 'brightness(.62) saturate(1.1) hue-rotate(-8deg)' : p.rec ? 'saturate(.75) contrast(1.05)' : undefined})} />
      {p.fx && <FX kind={p.fx} f={f} seed={sc.i} />}
      {props.includes('wreaths') && <><Wreath x={p.statue ? Number(String(p.statue).split(',')[0]) - 320 : 560} y={880} t={t} /><Wreath x={p.statue ? Number(String(p.statue).split(',')[0]) + 520 : 1360} y={880} t={t + 1} /></>}
      {props.includes('portrait') && <Portrait x={960} y={760} t={t} f={f} />}
      {props.includes('grill') && <Grill x={250} y={900} t={t} />}
      {props.includes('trolley') && <Trolley x={300} y={940} />}
      {props.includes('mic') && <Mic x={p.statue ? Number(String(p.statue).split(',')[0]) + 200 : 1200} y={960} />}
      {props.includes('paper') && <Paper x={1560} y={720} t={t} head={CFG.paper || 'GONE?!'} />}
      {props.includes('device') && <Device x={p.statue ? Number(String(p.statue).split(',')[0]) + 250 : 700} y={960} t={t} f={f} />}
      {p.statue && (() => { const [sx2, sy2, ss2] = String(p.statue).split(',').map(Number); return <Statue si={sc.i} f={f} x={sx2} y={sy2} s={ss2 || 1} />; })()}
      {props.includes('candles') && <Candles t={t} />}
      {props.includes('diyas') && <Candles t={t} e="diya-lamp" n={14} y={960} />}
      {props.includes('flowers') && <div style={at(700, 700, {display: 'flex', gap: 30})}>{['bouquet', 'white-flower', 'rose', 'bouquet', 'wilted-flower'].map((e, i) => <Emo key={i} n={e} s={90} style={{transform: `rotate(${Math.sin(t * 1.5 + i) * 6}deg)`}} />)}</div>}
      {p.table && <Table items={p.table} t={t} />}
      {p.tv && <TV x={1560} y={560} text={p.tv} t={t} />}
      {props.includes('stocks') && <Stocks t={t} />}
      {balls.map(b => <BallOn key={b.c} b={b} f={f} />)}
      {cur && cur.o.emo && spkB && <div style={at(spkB.x + 60, spkB.y - spkB.r * 2.1 - eout((f - cur.start) / 14) * 40, {transform: `scale(${back((f - cur.start) / 14)}) rotate(${Math.sin(t * 5) * 10}deg)`})}><Emo n={cur.o.emo} s={90} /></div>}
      {sl.filter(l => l.o.pop && l.start <= f && f < l.end + 30).map(l => <div key={l.i} style={at(pos[l.spk]?.x - 45 || 900, (pos[l.spk]?.y || 700) - 260 - (f - l.start) * 0.8, {transform: `scale(${back((f - l.start) / 14)})`, opacity: cl((l.end + 30 - f) / 20)})}><Emo n={l.o.pop} s={100} /></div>)}
    </div>
    {p.banner && <Banner text={p.banner} t={t} col={p.bcol} />}
    {(p.hud || sl.some(l => l.o.silent && l.start <= f)) && <Hud2 f={f} sc={sc} />}
<FactLayer f={f} />
    {p.rec && <RecOverlay f={f} label={p.rec} />}
    {p.tag && <div style={at(28, p.rec ? 96 : 26, {display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,.95)', border: `5px solid ${INK}`, borderRadius: 18, padding: '4px 18px 4px 10px', transform: `translateX(${(1 - eout(lf / 20)) * -400}px)`})}>{p.flag && <FlagDot c={p.flag} s={36} />}<Txt s={32} c={INK} sw={0} style={{textShadow: 'none'}}>{p.tag}</Txt></div>}
    {p.ticker && <Ticker text={p.ticker} f={f} />}
    {cur && cur.spk !== 'N' && (() => { const kk = kIn(cur, f); const b = spkB; const sx = (x: number) => (x * S + tx), sy = (y: number) => (y * S + ty);
      if (!b && cur.spk === HOST && p.statue) { const [qx, qy, qs] = String(p.statue).split(',').map(Number); return <Bubble x={sx(qx)} y={sy(qy - 120 * (qs || 1))} spk={cur.spk} text={cur.text} k={kk} whisper={cur.o.whisper} p={(f - cur.start) / Math.max(1, cur.end - cur.start)} />; }
      if (b) return <Bubble x={sx(b.x)} y={sy(b.y - b.r * 1.25 * P(b.c).r) - 10 - (b.disg ? 30 : 0)} spk={cur.spk} text={cur.text} k={kk} whisper={cur.o.whisper} p={(f - cur.start) / Math.max(1, cur.end - cur.start)} />;
      return <Bubble x={960} y={260} spk={cur.spk} text={cur.text} k={kk} whisper={cur.o.whisper} />; })()}
    {cur && cur.spk === 'N' && <Caption text={cur.text} p={(f - cur.start) / Math.max(1, cur.end - cur.start)} k={kIn(cur, f)} y={p.ticker ? 1000 : 1046} />}
  </AbsoluteFill>;
};
const RecOverlay: React.FC<{f: number; label: string}> = ({f, label}) => { const t = f / FPS; const ss = Math.floor(t) % 60, mm = Math.floor(t / 60);
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.07) 0 2px, transparent 2px 5px)'}} />
    {[[30, 30, 0], [1890, 30, 90], [1890, 1050, 180], [30, 1050, 270]].map(([x, y, a], i) => <div key={i} style={at(x - 0, y - 0, {width: 70, height: 70, borderLeft: '8px solid #fff', borderTop: '8px solid #fff', transform: `rotate(${a}deg)`, transformOrigin: '0 0', opacity: 0.9})} />)}
    <div style={at(1500, 40, {display: 'flex', alignItems: 'center', gap: 12})}><div style={{width: 30, height: 30, borderRadius: 15, background: '#fa5252', opacity: Math.floor(t * 2) % 2 ? 1 : 0.25}} /><Txt s={40} sw={5}>{`REC 00:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`}</Txt></div>
    <div style={at(40, 40, {background: '#fa5252', border: `5px solid ${INK}`, borderRadius: 14, padding: '0 14px'})}><Txt s={36} sw={5}>{label}</Txt></div>
  </AbsoluteFill>; };
const Ticker: React.FC<{text: string; f: number}> = ({text, f}) => <div style={at(0, 1026, {width: 1920, height: 54, background: '#fff', borderTop: `5px solid ${INK}`, overflow: 'hidden', zIndex: 55})}>
  <div style={at(0, 0, {height: 54, background: '#e03131', padding: '0 18px', display: 'flex', alignItems: 'center', zIndex: 2})}><Txt s={32} sw={4}>BREAKING</Txt></div>
  <div style={at(1920 - ((f * 4) % (text.length * 40 + 1920)), 4, {whiteSpace: 'nowrap', fontFamily: LIL, fontSize: 36, color: INK})}>{text}</div></div>;

// ---------- CALLS
const TILE: Record<number, [number, number, number, number][]> = {
  1: [[360, 150, 1200, 760]], 2: [[70, 190, 870, 640], [980, 190, 870, 640]],
  3: [[40, 250, 600, 540], [660, 250, 600, 540], [1280, 250, 600, 540]], 4: [[110, 130, 830, 440], [980, 130, 830, 440], [110, 600, 830, 440], [980, 600, 830, 440]]};
const Calls: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const p = sc.p, lf = f - sc.start, t = f / FPS; const tiles: [string, string][] = p.tiles; const L = TILE[tiles.length]; const cur = curLine(sc.i, f);
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 0%, #3b2a6b, #1b1430 75%)', overflow: 'hidden'}}>
    {Array.from({length: 22}, (_, i) => <div key={i} style={at((i * 263 + lf * (0.4 + (i % 3) * 0.3)) % 1960 - 20, (i * 149) % 1080, {width: 8, height: 8, borderRadius: 4, background: '#b197fc', opacity: 0.35})} />)}
    <div style={at(0, tiles.length === 4 ? 40 : 70, {width: 1920, textAlign: 'center'})}><Txt s={50} c={YEL} sw={6}>{p.head || 'VIDEO CALL'}</Txt></div>
    {tiles.map(([c, bg], i) => { const [x, y, w, h] = L[i]; const on = cur && cur.spk === c; const kk = eout((lf - i * 6) / 18);
      const r = Math.min(w, h) * 0.24; const pp = P(c); const e = exprOf(sc.i, c, f);
      return <div key={i} style={at(x, y, {width: w, height: h, borderRadius: 26, overflow: 'hidden', border: `8px solid ${on ? YEL : '#e9ecef'}`, boxShadow: on ? `0 0 40px ${YEL}` : '0 10px 0 rgba(0,0,0,.35)', transform: `scale(${(0.6 + 0.4 * kk) * (on ? 1.02 : 1)})`, opacity: kk})}>
        <Img src={staticFile(`bg/${bg}.jpg`)} style={at(-40, -30, {width: w + 80, height: h + 60, objectFit: 'cover', transform: `translateX(${Math.sin(t * 0.3 + i) * 20}px) scale(1.05)`})} />
        <div style={at(w / 2 - r * 2.2 + Math.sin(t * pp.bf * 0.6 + pp.ph) * pp.sway, h - r * 1.25 - r * 2.2 - Math.abs(Math.sin(t * pp.bf * 1.5 + pp.ph)) * pp.ba * 0.8)}><Ball c={c} r={r * pp.r} e={e} t={f} acc={pp.acc} rot={Math.sin(t * pp.bf + pp.ph) * pp.wob} sx={on ? 1 + Math.sin(t * 15) * 0.03 : 1} wet={e === 'cry' ? 1 : 0} blinkSeed={hash(c) * 9} /></div>
        <div style={at(14, 14, {display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(27,20,48,.8)', borderRadius: 14, padding: '4px 14px 4px 6px'})}><FlagDot c={c} s={34} /><Txt s={28} sw={0} style={{textShadow: 'none'}}>{(NAMES[c] || c).toUpperCase()}</Txt>{on && <div style={{width: 14, height: 14, borderRadius: 7, background: '#51cf66', marginLeft: 6}} />}</div>
      </div>; })}
    {p.spy && <div style={at(tiles.length === 4 ? 1690 : 1560, tiles.length === 4 ? 6 : 820, {width: tiles.length === 4 ? 220 : 330, height: tiles.length === 4 ? 118 : 220, borderRadius: 20, overflow: 'hidden', border: `6px solid #fa5252`, background: '#212529'})}>
      <Img src={staticFile(`bg/${p.spy}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.6)'}} />
      <div style={at(tiles.length === 4 ? 0 : 55, (tiles.length === 4 ? -30 : 30) + Math.sin(t * 2) * 6)}><Ball c={HOST} r={tiles.length === 4 ? 36 : 50} e={exprOf(sc.i, HOST, f, 'smug')} t={f} acc={['shades']} look={Math.sin(t * 0.8)} /></div>
      <div style={at(8, 8, {background: '#fa5252', borderRadius: 8, padding: '0 8px'})}><Txt s={22} sw={3}>SECRETLY WATCHING</Txt></div></div>}
    {cur && cur.spk !== 'N' && (() => { const i = tiles.findIndex(tt => tt[0] === cur.spk); const kk = kIn(cur, f);
      if (i < 0) return <Bubble x={960} y={300} spk={cur.spk} text={cur.text} k={kk} />;
      const [x, y, w, h] = L[i]; const r = Math.min(w, h) * 0.24; return <Bubble x={x + w / 2} y={y + h - r * 2.6 - 18} spk={cur.spk} text={cur.text} k={kk} maxw={Math.max(520, w - 30)} s={tiles.length >= 3 ? 0.9 : 1} />; })()}
    {cur && cur.spk === 'N' && <Caption text={cur.text} p={(f - cur.start) / Math.max(1, cur.end - cur.start)} k={kIn(cur, f)} />}
  </AbsoluteFill>;
};

// ---------- MAP
const WF: any = feature(WORLD as any, (WORLD as any).objects.countries);
const PROJ = geoNaturalEarth1().fitExtent([[20, 60], [1900, 1060]], WF); const PATH = geoPath(PROJ);
const CPATH: {d: string; id: string}[] = WF.features.map((g: any) => ({d: PATH(g) || '', id: String(g.id)}));
const ISO: Record<string, string> = {US: '840', IN: '356', ID: '360'};
const LL: Record<string, [number, number]> = {US: [-98, 39], IN: [79, 22], ID: [114, -1], PK: [69, 30], BD: [90, 24], NP: [84, 28.3], LK: [80.7, 7.8], BT: [90.4, 27.5], CN: [104, 35], JP: [138.5, 36.5], UK: [-2, 53], FR: [2, 46.5], DE: [10, 51], IT: [12.5, 42.5], ES: [-4, 40], BR: [-52, -10], MX: [-102, 23], CA: [-100, 57], AU: [134, -25], MY: [102, 4], SG: [103.8, 1.35], PH: [122, 12], NL: [5.3, 52.2], TL: [125.8, -8.8], KR: [128, 36.3], SA: [45, 24], TH: [101, 15], VN: [106, 16], NG: [8, 9], AR: [-64, -34], NZ: [172, -41], AE: [54, 24], EG: [30, 27], TR: [35, 39]};
const pj = (c: string) => PROJ(LL[c] || [0, 0]) as [number, number];
const MapScene: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const p = sc.p, lf = f - sc.start, D = sc.end - sc.start, t = f / FPS; const cur = curLine(sc.i, f); const sl = sLines(sc.i);
  const [flon, flat, z0] = p.focus || [20, 20, 1]; const fc = PROJ([flon, flat]) as [number, number]; const z = z0 * (1 + 0.06 * lf / Math.max(D, 1));
  const cx = cl(fc[0], 960 / z, 1920 - 960 / z), cy = cl(fc[1], 540 / z, 1080 - 540 / z); const tx = 960 - cx * z, ty = 540 - cy * z;
  const pins: string[] = p.pins || []; const hid = ISO[HOST];
  let sad = 0, happy = 0;
  const pinS = pins.map((c, i) => { const spokeAt = sl.find(l => l.spk === c)?.start; const appear = spokeAt !== undefined ? Math.min(spokeAt, sc.start + 30 + i * 22) : sc.start + 30 + i * 22;
    const e = exprOf(sc.i, c, f, p.mood?.[c] || 'shock'); const k = cl((f - appear) / 16); if (k > 0) { if (['cry', 'sad', 'shock', 'scared'].includes(e)) sad++; else if (['laugh', 'smug', 'happy'].includes(e)) happy++; } return {c, e, k}; });
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #4dabf7, #1971c2 80%)', overflow: 'hidden'}}>
    <svg width={1920} height={1080} style={{position: 'absolute'}}>{Array.from({length: 16}, (_, i) => <path key={i} d={`M${-100 + ((t * 20 + i * 140) % 2100)},${(i * 71) % 1080} q20,-10 40,0 t40,0`} stroke="#a5d8ff" strokeWidth={4} fill="none" opacity={0.35} />)}</svg>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px,${ty}px) scale(${z})`}}>
      <svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible'}}>
        {CPATH.map((c, i) => <path key={i} d={c.d} fill={c.id === hid ? (f >= UNMASK ? '#ffd43b' : '#adb5bd') : ['#f4e4c1', '#e9d8a6', '#f1dca7', '#ead9b5'][i % 4]} stroke={INK} strokeWidth={2.2 / z} strokeDasharray={c.id === hid && f < UNMASK ? `${8 / z} ${6 / z}` : undefined} />)}
        {(() => { const [hx, hy] = pj(HOST); return Array.from({length: 3}, (_, i) => { const ph = ((t * 0.7 + i / 3) % 1); return <circle key={i} cx={hx} cy={hy} r={(20 + ph * 220) / z} fill="none" stroke={f >= UNMASK ? '#ffd43b' : '#fa5252'} strokeWidth={5 / z} opacity={1 - ph} />; }); })()}
      </svg>
      {(() => { const [hx, hy] = pj(HOST); return <div style={at(hx - 90 / z, hy - 50 / z, {transform: `scale(${1 / z})`, transformOrigin: '0 0'})}><div style={{background: f >= UNMASK ? '#2f9e44' : '#343a40', border: `5px solid ${INK}`, borderRadius: 12, padding: '0 12px'}}><Txt s={34} sw={4}>{f >= UNMASK ? 'ALIVE!' : 'R.I.P.?'}</Txt></div></div>; })()}
      {pinS.map(({c, e, k}) => { if (k <= 0) return null; const [x, y] = pj(c); const pp = P(c); const r = 46; const on = cur && cur.spk === c;
        return <div key={c} style={at(x, y, {transform: `scale(${back(k) / z * (on ? 1.25 : 1)})`, transformOrigin: '0 0'})}>
          <div style={at(-r * 2.2, -r * 2.2 - r - Math.abs(Math.sin(t * pp.bf * 1.4 + pp.ph)) * pp.ba)}><Ball c={c} r={r} e={e} t={f} acc={pp.acc} rot={Math.sin(t * pp.bf + pp.ph) * pp.wob} wet={e === 'cry' ? 1 : 0} /></div>
          <div style={at(-6, -6, {width: 12, height: 12, borderRadius: 6, background: INK})} />
          {p.headlines && <div style={at(30, -40, {width: 150, background: '#f8f9fa', border: `4px solid ${INK}`, borderRadius: 4, padding: '4px 8px', transform: `rotate(${(hash(c) - 0.5) * 16}deg) scale(${back((k - 0.3) * 1.5)})`})}><div style={{fontFamily: 'serif', fontWeight: 900, fontSize: 11, color: '#495057'}}>{`${(NAMES[c] || c).toUpperCase()} TIMES`}</div><div style={{fontFamily: LIL, fontSize: 22, color: '#c92a2a', lineHeight: 1}}>{CFG.paper || 'GONE?!'}</div></div>}
          </div>; })}
      {p.planes && pins.map((c, i) => { const [ax, ay] = pj(c); const dest = PROJ(CFG.dest || [-118, 34]) as [number, number]; const k2 = cl((lf - 40 - i * 25) / 260); if (k2 <= 0 || k2 >= 1) return null; const px = ax + (dest[0] - ax) * k2, py = ay + (dest[1] - ay) * k2 - Math.sin(k2 * Math.PI) * 120; const ang = Math.atan2(dest[1] - ay, dest[0] - ax) * 180 / Math.PI;
        return <div key={'pl' + c} style={at(px - 24 / z, py - 24 / z, {transform: `scale(${1 / z})`, transformOrigin: '0 0'})}><div style={{transform: `rotate(${ang + 45}deg)`}}><Emo n="airplane" s={52} /></div></div>; })}
    </div>
    <div style={at(28, 26, {display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,255,255,.95)', border: `6px solid ${INK}`, borderRadius: 22, padding: '6px 22px 6px 12px'})}><Emo n="globe-showing-americas" s={46} /><Txt s={40} c={INK} sw={0} style={{textShadow: 'none'}}>{p.head || 'WORLD REACTIONS'}</Txt></div>
    <div style={at(1450, 900, {width: 440, background: 'rgba(255,255,255,.95)', border: `6px solid ${INK}`, borderRadius: 22, padding: '8px 18px'})}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}><Emo n="loudly-crying-face" s={40} /><div style={{fontFamily: LIL, fontSize: 30, color: INK, flex: 1}}>DEVASTATED</div><Txt s={38} c="#4dabf7" sw={4}>{sad}</Txt></div>
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}><Emo n="smirking-face" s={40} /><div style={{fontFamily: LIL, fontSize: 30, color: INK, flex: 1}}>SECRETLY HAPPY</div><Txt s={38} c="#ff922b" sw={4}>{happy}</Txt></div></div>
    {cur && cur.spk !== 'N' && (() => { const pi = pins.indexOf(cur.spk); if (pi < 0) return <Bubble x={960} y={260} spk={cur.spk} text={cur.text} k={kIn(cur, f)} />; const [x, y] = pj(cur.spk); return <Bubble x={x * z + tx} y={(y) * z + ty - 46 * 3.6 - 20} spk={cur.spk} text={cur.text} k={kIn(cur, f)} />; })()}
    {cur && cur.spk === 'N' && <Caption text={cur.text} p={(f - cur.start) / Math.max(1, cur.end - cur.start)} k={kIn(cur, f)} />}
    <FactLayer f={f} />
  </AbsoluteFill>;
};

// ---------- NEWS studio (all CSS)
const News: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const p = sc.p, lf = f - sc.start, t = f / FPS; const cur = curLine(sc.i, f); const a = p.anchor || 'UK'; const pp = P(a); const e = exprOf(sc.i, a, f, 'shock');
  const cu = cur && cur.o.cu ? eio((f - cur.start) / 20) : 0; const S = 1 + cu * 0.25;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1d3a'}}>
    <div style={{position: 'absolute', inset: 0, transformOrigin: '33% 60%', transform: `scale(${S * (1.03 + 0.02 * Math.sin(t * 0.4))}) translateX(${Math.sin(t * 0.3) * 10}px)`}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 30% 30%, #1c7ed6, #0b1d3a 70%)'}} />
      {Array.from({length: 8}, (_, i) => <div key={i} style={at(i * 260 - 100, -200, {width: 60, height: 1500, background: 'linear-gradient(rgba(255,255,255,.12), transparent)', transform: `rotate(${18 + Math.sin(t * 0.5 + i) * 4}deg)`})} />)}
      <div style={at(980, 120, {width: 820, height: 500, background: '#111', border: `10px solid ${INK}`, borderRadius: 24, overflow: 'hidden', boxShadow: '0 0 60px rgba(77,171,247,.5)'})}>
        {p.screen ? <Img src={staticFile(`bg/${p.screen}.jpg`)} style={{width: 820, height: 500, objectFit: 'cover', transform: `scale(${1.05 + lf / 6000})`}} /> : <div style={{width: '100%', height: '100%', background: 'linear-gradient(#495057,#212529)'}} />}
        <div style={at(30, 30)}><RectFlag c={HOST} w={260} /></div>
        <div style={at(30, 210, {background: f >= UNMASK ? '#2f9e44' : '#e03131', border: `6px solid ${INK}`, borderRadius: 14, padding: '0 20px', transform: `rotate(-4deg) scale(${1 + Math.sin(t * 4) * 0.03})`})}><Txt s={70} sw={7}>{p.stamp || 'GONE?!'}</Txt></div>
      </div>
      <div style={at(0, 760, {width: 1920, height: 330, background: 'linear-gradient(#1864ab,#0b3d75)', borderTop: `8px solid ${INK}`})} />
      <div style={at(440 - 290 + Math.sin(t * pp.bf * 0.6) * pp.sway, 600 - 290 - Math.abs(Math.sin(t * pp.bf * 1.5 + pp.ph)) * pp.ba * 0.5)}><Ball c={a} r={130} e={e} t={f} acc={pp.acc} rot={Math.sin(t * pp.bf + pp.ph) * pp.wob} sx={cur && cur.spk === a ? 1 + Math.sin(t * 15) * 0.03 : 1} /></div>
      <div style={at(180, 700, {width: 560, height: 150, background: 'linear-gradient(#e9ecef,#adb5bd)', border: `8px solid ${INK}`, borderRadius: '20px 20px 0 0'})}><div style={at(160, 30)}><Txt s={56} c="#1864ab" sw={5} st="#fff">WNN</Txt></div></div>
    </div>
    <div style={at(40, 40, {display: 'flex', alignItems: 'center', gap: 10, background: '#e03131', border: `5px solid ${INK}`, borderRadius: 12, padding: '2px 16px'})}><div style={{width: 20, height: 20, borderRadius: 10, background: '#fff', opacity: Math.floor(t * 2) % 2 ? 1 : 0.3}} /><Txt s={36} sw={4}>LIVE</Txt></div>
    <div style={at(0, 836, {width: 1920})}>
      <div style={{display: 'flex', transform: `translateX(${(1 - eout(lf / 20)) * -1920}px)`}}><div style={{background: '#e03131', padding: '6px 28px', border: `5px solid ${INK}`}}><Txt s={46} sw={5}>BREAKING NEWS</Txt></div></div>
      <div style={{background: '#fff', borderTop: `5px solid ${INK}`, borderBottom: `5px solid ${INK}`, padding: '8px 30px', transform: `translateX(${(1 - eout((lf - 8) / 20)) * 1920}px)`}}><Txt s={50} c={INK} sw={0} style={{textShadow: 'none'}}>{p.head}</Txt></div>
    </div>
    {p.ticker && <Ticker text={p.ticker} f={f} />}
    {cur && cur.spk !== 'N' && <Bubble x={cur.spk === a ? 470 : 960} y={cur.spk === a ? 300 - cu * 30 : 260} spk={cur.spk} text={cur.text} k={kIn(cur, f)} />}
    {cur && cur.spk === 'N' && <Caption text={cur.text} p={(f - cur.start) / Math.max(1, cur.end - cur.start)} k={kIn(cur, f)} y={860} />}
  </AbsoluteFill>;
};

// ---------- CHAT (phone group chat)
const Chat: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const p = sc.p, lf = f - sc.start, t = f / FPS; const sl = sLines(sc.i).filter(l => l.spk !== 'N'); const cur = curLine(sc.i, f);
  const shown = sl.filter(l => l.start <= f); const last = shown.slice(-6); const spk = cur && cur.spk !== 'N' ? cur.spk : (last.length ? last[last.length - 1].spk : HOST);
  const typing = sl.find(l => l.o.typing && l.start > f && l.start - f < 80);
  const pp = P(spk); const e = exprOf(sc.i, spk, f, 'normal');
  return <AbsoluteFill style={{background: 'linear-gradient(135deg,#845ef7,#f06595)', overflow: 'hidden'}}>
    {Array.from({length: 12}, (_, i) => <div key={i} style={at((i * 167) % 1900, ((i * 211) - lf * (1 + i % 3)) % 1200 + 1200 - 1200, {opacity: 0.25})}><Emo n={['speech-balloon', 'red-heart', 'eyes', 'mobile-phone'][i % 4]} s={70} /></div>)}
    <div style={at(150 + Math.sin(t * pp.bf * 0.6) * pp.sway, 330 - Math.abs(Math.sin(t * pp.bf * 1.5 + pp.ph)) * pp.ba)}><Ball c={spk} r={170} e={e} t={f} acc={spk === HOST && p.disg ? ['shades'] : pp.acc} rot={Math.sin(t * pp.bf + pp.ph) * pp.wob} wet={e === 'cry' ? 1 : 0} /></div>
    <div style={at(1060, 30, {width: 620, height: 1020, background: '#212529', borderRadius: 70, border: `10px solid ${INK}`, padding: 22, transform: `rotate(${Math.sin(t * 0.7) * 1.2}deg) translateY(${(1 - eout(lf / 24)) * 900}px)`})}>
      <div style={{width: '100%', height: '100%', background: '#f1f3f5', borderRadius: 50, overflow: 'hidden', position: 'relative'}}>
        <div style={{background: '#20c997', padding: '26px 24px 14px', display: 'flex', alignItems: 'center', gap: 12}}><Emo n="globe-showing-asia-australia" s={52} /><div><Txt s={34} sw={4}>{p.title || 'WORLD GROUP CHAT'}</Txt><div style={{fontFamily: FRE, fontWeight: 600, fontSize: 22, color: '#fff'}}>{p.members || '194 members'}</div></div></div>
        <div style={at(0, 120, {width: '100%', height: 830, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '0 16px 20px', gap: 14})}>
          {last.map(l => { const me = l.spk === HOST; const k = eout((f - l.start) / 12); return <div key={l.i} style={{alignSelf: me ? 'flex-end' : 'flex-start', display: 'flex', gap: 8, alignItems: 'flex-end', transform: `scale(${0.6 + 0.4 * k})`, opacity: k, transformOrigin: me ? 'right bottom' : 'left bottom'}}>
            {!me && <FlagDot c={l.spk} s={46} />}
            <div style={{maxWidth: 440, background: me ? '#d3f9d8' : '#fff', border: `4px solid ${INK}`, borderRadius: 22, padding: '8px 16px'}}><div style={{fontFamily: LIL, fontSize: 22, color: TAGCOL[Math.floor(hash(l.spk) * 8)]}}>{(NAMES[l.spk] || l.spk).toUpperCase()}</div><div style={{fontFamily: FRE, fontWeight: 700, fontSize: 30, color: INK, lineHeight: 1.15}}>{l.text}</div></div></div>; })}
          {typing && <div style={{alignSelf: typing.spk === HOST ? 'flex-end' : 'flex-start', background: '#fff', border: `4px solid ${INK}`, borderRadius: 22, padding: '6px 16px', fontFamily: FRE, fontWeight: 700, fontSize: 26, color: '#868e96'}}>{`${(NAMES[typing.spk] || typing.spk)} is typing${'.'.repeat(1 + Math.floor(t * 3) % 3)}`}</div>}
        </div></div></div>
    {cur && cur.spk === 'N' && <Caption text={cur.text} p={(f - cur.start) / Math.max(1, cur.end - cur.start)} k={kIn(cur, f)} />}
  </AbsoluteFill>;
};

// ---------- REAL FACT card
const Fact: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const p = sc.p, lf = f - sc.start, t = f / FPS; const cur = curLine(sc.i, f);
  return <AbsoluteFill style={{background: '#f3ead7', overflow: 'hidden'}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(#e3d5b8 2px, transparent 2px)', backgroundSize: '34px 34px', transform: `translate(${(lf * 0.4) % 34}px, ${(lf * 0.2) % 34}px)`}} />
    <div style={at(110, 120, {width: 820, height: 600, background: '#fff', padding: 22, paddingBottom: 70, boxShadow: '0 14px 30px rgba(0,0,0,.3)', transform: `rotate(${-4 + Math.sin(t * 0.6) * 0.6}deg) scale(${back(lf / 22)})`})}>
      <div style={{width: '100%', height: '100%', overflow: 'hidden'}}><Img src={staticFile(`bg/${p.img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.08 + lf / 3000}) translateX(${-lf / 40}px)`}} /></div>
      <div style={at(-30, -24, {width: 160, height: 46, background: 'rgba(255,212,59,.75)', transform: 'rotate(-12deg)'})} />
    </div>
    <div style={at(720, 540, {width: 260, height: 260, borderRadius: 130, background: '#fff', border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${back((lf - 10) / 18)}) translateY(${Math.sin(t * 2.2) * 10}px) rotate(${Math.sin(t * 1.4) * 6}deg)`, boxShadow: '0 10px 0 rgba(0,0,0,.25)'})}>
      {p.flag ? <FlagDot c={p.flag} s={210} /> : <Emo n={p.icon || 'star'} s={170} />}</div>
    <div style={at(1040, 210, {width: 820})}>
      <div style={{display: 'inline-block', background: '#2f9e44', border: `5px solid ${INK}`, borderRadius: 12, padding: '2px 18px', transform: `scale(${lf < 12 ? 2.2 - lf * 0.1 : 1}) rotate(-3deg)`, opacity: cl(lf / 8)}}><Txt s={44} sw={5}>✔ REAL FACT</Txt></div>
      <div style={{marginTop: 26, transform: `scale(${back((lf - 8) / 18)})`, transformOrigin: 'left center'}}><Txt s={p.big.length > 9 ? 108 : 150} c={ORA} sw={10} style={{WebkitTextStroke: `10px ${INK}`, textShadow: `0 10px 0 ${INK}`}}>{p.big}</Txt></div>
      <div style={{marginTop: 22, fontFamily: LIL, fontSize: 50, color: INK, lineHeight: 1.1, opacity: cl((lf - 18) / 14)}}>{p.label}</div>
    </div>
    {p.src && <div style={at(30, 1046, {fontFamily: FRE, fontWeight: 700, fontSize: 20, color: '#7a6a4f'})}>{`SOURCE: ${p.src}`}</div>}
    {cur && cur.spk === 'N' && <Caption text={cur.text} p={(f - cur.start) / Math.max(1, cur.end - cur.start)} k={kIn(cur, f)} y={1030} />}
    {cur && cur.spk !== 'N' && <Bubble x={1300} y={880} spk={cur.spk} text={cur.text} k={kIn(cur, f)} />}
  </AbsoluteFill>;
};

// ---------- TITLE / QUESTION
const Title: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const p = sc.p, lf = f - sc.start, t = f / FPS; const ring: string[] = p.ring || [];
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <Img src={staticFile(`bg/${p.bg}.jpg`)} style={{width: 1920, height: 1080, filter: 'blur(10px) brightness(.55)', transform: `scale(${1.1 + lf / 2000})`}} />
    {ring.map((c, i) => { const a = (i / ring.length) * Math.PI * 2 + t * 0.5; const pp = P(c); return <div key={c} style={at(960 + Math.cos(a) * 760 - 150, 560 + Math.sin(a) * 380 - 150)}><Ball c={c} r={68} e={i % 2 ? 'cry' : 'smug'} t={f} acc={pp.acc} rot={Math.sin(t * 4 + i) * 10} wet={i % 2 ? 1 : 0} /></div>; })}
    <div style={at(960 - 176, 300 - 176 + Math.sin(t * 3) * 10)}><Ball c={HOST} r={80} e="smug" t={f} acc={['shades']} rot={Math.sin(t * 2) * 6} /></div>
    <div style={at(960 - 52, 300 + 8)}><Moustache r={80} t={t} /></div>
    <div style={at(0, 430, {width: 1920, textAlign: 'center', transform: `scale(${back(lf / 18)})`})}><Txt s={120} sw={13}>{p.l1}</Txt><Txt s={140} c={YEL} sw={14} style={{marginTop: 10}}>{p.l2}</Txt></div>
  </AbsoluteFill>;
};
const Question: React.FC<{sc: Scene; f: number}> = ({sc, f}) => {
  const p = sc.p, lf = f - sc.start, t = f / FPS; const cast: string[] = p.cast || [];
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, #ffd43b, #ff8a1f 60%, #c2255c)', overflow: 'hidden'}}>
    <div style={at(0, 150, {width: 1920, textAlign: 'center', transform: `scale(${back(lf / 16)})`})}><Txt s={92} sw={10}>{p.l1}</Txt><Txt s={118} c={YEL} sw={12} style={{marginTop: 8}}>{p.l2}</Txt></div>
    {cast.map((c, i) => { const pp = P(c); const y = 850 - Math.abs(Math.sin(t * pp.bf * 1.4 + pp.ph)) * 50; return <div key={c} style={at(960 + (i - (cast.length - 1) / 2) * 220 - 190, y - 190)}><Ball c={c} r={86} e={(['cry', 'smug', 'shock', 'happy'] as Expr[])[i % 4]} t={f} rot={Math.sin(t * 3 + i) * 8} acc={pp.acc} wet={i % 4 === 0 ? 1 : 0} /></div>; })}
    <div style={at(1700, 110, {transform: `rotate(${Math.sin(t * 6) * 15}deg)`})}><Emo n="red-question-mark" s={150} /></div>
  </AbsoluteFill>;
};

// ---------- transition: colourful swipe (never black)
const Swipe: React.FC<{lf: number; col: string}> = ({lf, col}) => { if (lf > 16) return null; const k = eio(lf / 16);
  return <AbsoluteFill style={{pointerEvents: 'none'}}><div style={at(-400 + k * 2900, -200, {width: 900, height: 1500, background: `repeating-linear-gradient(90deg, ${col} 0 120px, ${YEL} 120px 160px)`, transform: 'rotate(14deg)', boxShadow: '0 0 40px rgba(0,0,0,.3)'})} /></AbsoluteFill>; };

const FONTS = <style>{`@font-face{font-family:Lilita;src:url(${staticFile('lilita.woff2')})}@font-face{font-family:Fredoka;font-weight:600;src:url(${staticFile('fredoka600.woff2')})}@font-face{font-family:Fredoka;font-weight:700;src:url(${staticFile('fredoka700.woff2')})}`}</style>;
export const FakeVideo: React.FC = () => {
  const f = useCurrentFrame(); const si = sceneAt(f); const sc = SCENES[si]; const lf = f - sc.start;
  const prev = SCENES[si - 1]; const sameBg = prev && prev.type === 'stage' && sc.type === 'stage' && prev.p.bg === sc.p.bg;
  const C = sc.type === 'stage' ? Stage : sc.type === 'calls' ? Calls : sc.type === 'map' ? MapScene : sc.type === 'news' ? News : sc.type === 'chat' ? Chat : sc.type === 'fact' ? Fact : sc.type === 'title' ? Title : Question;
  const zin = sameBg || !prev ? 1 : 1 + 0.06 * (1 - eout(lf / 20));
  return <AbsoluteFill style={{background: '#2b2140'}}>{FONTS}
    <AbsoluteFill style={{transform: `scale(${zin})`}}><C sc={sc} f={f} /></AbsoluteFill>
    {!sameBg && prev && <Swipe lf={lf} col={TAGCOL[si % 8]} />}
  </AbsoluteFill>;
};

// ---------- THUMBNAIL plate (text added later with PIL)
export const FakeThumb: React.FC<{host: string; bg: string; left: string[]; right: string[]; variant: number}> = ({host, bg, left, right, variant}) => {
  const f = 30;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2b2140'}}>{FONTS}
    <Img src={staticFile(`bg/${bg}.jpg`)} style={{width: 1920, height: 1080, transform: 'scale(1.08)', filter: 'saturate(1.25) contrast(1.05)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(circle at 70% 60%, transparent 35%, rgba(20,10,40,.55))'}} />
    {variant === 3 ? <>
      <div style={at(1300 - 120 * 1.6, 600 + 96 * 1.6 * 0.85)}><Pedestal x={120 * 1.6} y={0} s={1.6} kind={CFG.statue || 'gold'} /></div>
      <div style={at(1300 - 96 * 1.6 * 2.2, 600 - 96 * 1.6 * 2.2, {filter: STATUEF[CFG.statue || 'gold']})}><Ball c={host} r={96 * 1.6} e="calm" t={f} acc={[]} /></div>
      <svg width={310} height={310} viewBox="-50 -50 100 100" style={at(1300 - 155, 600 - 155)}>{['M-8,-48 L-2,-20 L-14,-4 L-4,14', 'M30,-38 L18,-14 L26,2', 'M-40,10 L-20,18 L-26,34 L-10,44'].map((d, i) => <path key={i} d={d} stroke="#3b2a10" strokeWidth={2.6} fill="none" />)}</svg>
      <div style={at(1300 + 40, 600 + 10, {width: 26, height: 40, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#74c0fc', border: '4px solid #fff'})} />
      {left.map((c, i) => <div key={c} style={at(160 + i * 380, 520 + i * 60)}><Ball c={c} r={190 - i * 40} e="cry" t={f} acc={P(c).acc} wet={1} rot={i ? 8 : -6} /></div>)}
    </> : variant === 1 ? <>
      <div style={at(1350 - 660, 650 - 660)}><Ball c={host} r={300} e="smug" t={f} acc={['shades']} rot={-6} /></div>
      <div style={at(1350 - 195, 650 + 36)}><Moustache r={300} t={0} /></div>
      <div style={at(1350 - 330, 650 - 465)}><Fedora r={300} /></div>
      {left.map((c, i) => <div key={c} style={at(-120 + i * 300, 700 - i * 40)}><Ball c={c} r={150} e="cry" t={f} acc={P(c).acc} wet={1} rot={i % 2 ? 8 : -8} /></div>)}
    </> : <>
      <div style={at(560 - 300 * 2.2, 640 - 300 * 2.2)}><Ball c={host} r={300} e="cry" t={f} acc={P(host).acc} wet={1} rot={6} /></div>
      {right.map((c, i) => <div key={c} style={at(1020 + i * 330, 480 + (i % 2) * 60)}><Ball c={c} r={150} e="laugh" t={f} acc={P(c).acc} rot={i % 2 ? -10 : 10} /></div>)}
      <div style={at(1080, 470, {transform: 'rotate(-12deg)'})}><Emo n="face-with-tears-of-joy" s={150} /></div>
    </>}
  </AbsoluteFill>;
};
