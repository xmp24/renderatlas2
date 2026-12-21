// Thanksgiving USA: shared timeline helpers, characters, UI (speech bubbles, HUD, CTA)
import React from 'react';
import {Ball, Expr, FlagDot, INK} from './Chars';
import TLJ from './Timeline.json';

export const TL: any = TLJ;
export const W = 1920, H = 1080;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const eOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const eIO = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const back = (u: number) => { u = clamp(u); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
export const HOST: string = TL.host, GUEST: string = TL.guest;
export const NAMES0: Record<string, string> = {US: 'USA', UK: 'United Kingdom', CA: 'Canada', MX: 'Mexico', DE: 'Germany', FR: 'France', CN: 'China', PH: 'Philippines', BR: 'Brazil', IN: 'India', AU: 'Australia', NO: 'Norway', JP: 'Japan', IT: 'Italy', KR: 'South Korea', ES: 'Spain', AR: 'Argentina', FI: 'Finland', SE: 'Sweden', NL: 'Netherlands', TR: 'Türkiye',
  TX: 'Texas', AK: 'Alaska', HI: 'Hawaii', VT: 'Vermont', CAL: 'California', LA: 'Louisiana', DEL: 'Delaware', FL: 'Florida', TN: 'Tennessee', NY: 'New York', MA: 'Massachusetts', OK: 'Oklahoma', OH: 'Ohio', AZ: 'Arizona', GA: 'Georgia', NV: 'Nevada', WA: 'Washington', CO: 'Colorado'};
export const NAME: Record<string, string> = {...NAMES0, ...TL.names, ALL: 'Everyone'};
export const CROWD: string[] = TL.crowd;
export const ALLV: string[] = TL.allv;
export const ACC: Record<string, string[]> = {
  US: [], UK: ['tophat'], MX: [], JP: ['headband'], IT: ['chefhat'], CA: ['toque'], BR: ['shades'], DE: ['beanie'], FR: ['beret'], IN: ['flower'],
  TX: ['cowboyhat'], TN: ['cowboyhat2'], CAL: ['shades'], HI: ['lei'], LA: [], VT: ['beanie'], DEL: [], FL: ['shades'], AK: ['toque'], NY: [], MA: [], OK: [], GA: [], AZ: [],
  ...(TL.acc || {}),
};
// motion personality: bob speed/amp, tilt, talk squash, phase, hop period, sway (side drift)
export const STY: Record<string, {sp: number; amp: number; tilt: number; sq: number; ph: number; hopEvery: number; sway?: number}> = {
  US: {sp: 0.13, amp: 9, tilt: 5, sq: 0.13, ph: 0, hopEvery: 70},
  DE: {sp: 0.045, amp: 3, tilt: 1.2, sq: 0.07, ph: 1.1, hopEvery: 0},
  UK: {sp: 0.05, amp: 2, tilt: 0.8, sq: 0.06, ph: 2.2, hopEvery: 0},
  MX: {sp: 0.17, amp: 11, tilt: 8, sq: 0.12, ph: 0.7, hopEvery: 44},
  JP: {sp: 0.1, amp: 2.5, tilt: 0.6, sq: 0.06, ph: 2.0, hopEvery: 0},
  IT: {sp: 0.12, amp: 6, tilt: 9, sq: 0.13, ph: 3.3, hopEvery: 0, sway: 10},
  AU: {sp: 0.035, amp: 10, tilt: 5, sq: 0.06, ph: 4.0, hopEvery: 0, sway: 6},
  PH: {sp: 0.14, amp: 8, tilt: 4, sq: 0.1, ph: 3.7, hopEvery: 58},
  CA: {sp: 0.09, amp: 5, tilt: 3, sq: 0.09, ph: 5.1, hopEvery: 0},
  FI: {sp: 0.03, amp: 1.5, tilt: 0.5, sq: 0.04, ph: 4.6, hopEvery: 0},
  NL: {sp: 0.06, amp: 4, tilt: 2, sq: 0.08, ph: 2.4, hopEvery: 0, sway: 3},
  BR: {sp: 0.19, amp: 10, tilt: 10, sq: 0.12, ph: 1.3, hopEvery: 38, sway: 8},
  FR: {sp: 0.06, amp: 3, tilt: 2.5, sq: 0.06, ph: 0.4, hopEvery: 0},
  KR: {sp: 0.21, amp: 7, tilt: 6, sq: 0.12, ph: 0.3, hopEvery: 48},
  IN: {sp: 0.13, amp: 9, tilt: 4, sq: 0.1, ph: 1.7, hopEvery: 92},
  SE: {sp: 0.07, amp: 4, tilt: 2, sq: 0.07, ph: 5.9, hopEvery: 0},
  NR: {sp: 0.05, amp: 2, tilt: 0.5, sq: 0.05, ph: 0, hopEvery: 0},
  TR: {sp: 0.11, amp: 6, tilt: 5, sq: 0.11, ph: 2.9, hopEvery: 0, sway: 5},
  LR: {sp: 0.15, amp: 8, tilt: 4, sq: 0.1, ph: 1.9, hopEvery: 52},
  TL: {sp: 0.05, amp: 2, tilt: 0.5, sq: 0.05, ph: 0, hopEvery: 0},
};
Object.assign(STY, {
  TX: {sp: 0.12, amp: 9, tilt: 5, sq: 0.13, ph: 0, hopEvery: 74, sway: 4}, TN: {sp: 0.06, amp: 4, tilt: 2.5, sq: 0.08, ph: 2.4, hopEvery: 0, sway: 3},
  VT: {sp: 0.05, amp: 2.5, tilt: 1, sq: 0.06, ph: 1.4, hopEvery: 0}, CAL: {sp: 0.08, amp: 8, tilt: 9, sq: 0.1, ph: 3.1, hopEvery: 0, sway: 12},
  LA: {sp: 0.16, amp: 9, tilt: 7, sq: 0.12, ph: 0.6, hopEvery: 50, sway: 6}, DEL: {sp: 0.22, amp: 6, tilt: 3, sq: 0.11, ph: 4.4, hopEvery: 36},
  FL: {sp: 0.09, amp: 6, tilt: 6, sq: 0.1, ph: 5.3, hopEvery: 0, sway: 8}, HI: {sp: 0.07, amp: 5, tilt: 6, sq: 0.08, ph: 2.7, hopEvery: 0, sway: 14},
  AK: {sp: 0.06, amp: 3, tilt: 2, sq: 0.07, ph: 3.9, hopEvery: 0}, NO: {sp: 0.05, amp: 2, tilt: 1, sq: 0.05, ph: 1.2, hopEvery: 0},
  CN: {sp: 0.1, amp: 4, tilt: 2, sq: 0.08, ph: 0.9, hopEvery: 0}, NY: {sp: 0.2, amp: 6, tilt: 3, sq: 0.1, ph: 2.2, hopEvery: 40}, MA: {sp: 0.05, amp: 2, tilt: 1, sq: 0.05, ph: 3.3, hopEvery: 0},
  OK: {sp: 0.11, amp: 7, tilt: 4, sq: 0.1, ph: 1.6, hopEvery: 60}, GA: {sp: 0.1, amp: 6, tilt: 4, sq: 0.1, ph: 2.9, hopEvery: 0}, AZ: {sp: 0.08, amp: 5, tilt: 3, sq: 0.09, ph: 4.8, hopEvery: 0},
});
export const sty = (c: string) => STY[c] || STY.FR;

export type Line = {id: string; spk: string; text: string; start: number; end: number; o: any; env: number[]; cam?: string};
export const LINES: Line[] = TL.lines;
export const SCENES: any[] = TL.scenes;
export const WINS: {c: string; a: number; b: number; arrive: boolean}[] = TL.callwins;
export const lineAt = (f: number) => { for (let i = LINES.length - 1; i >= 0; i--) if (LINES[i].start <= f) return LINES[i]; return null; };
export const amp = (spk: string, f: number) => {
  for (const l of LINES) if (l.start <= f && f < l.end) {
    if (l.spk === spk || (l.spk === 'ALL' && ALLV.includes(spk))) return l.env[f - l.start] || 0;
  }
  return 0;
};
export const optAt = (f: number, key: string, s0: number, s1: number) => { let v: any = undefined, at = -1; for (const l of LINES) if (l.start <= f && l.start >= s0 && l.start < s1 && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
export const lastOpt = (f: number, key: string) => { let v: any = undefined, at = -1; for (const l of LINES) if (l.start <= f && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
export const linesIn = (s: any) => LINES.filter((l) => l.start >= s.start && l.start < s.end);

// talk window (0..1): ramps in/out around a speaker's lines; idle characters only breathe
export const talkW = (spk: string, f: number) => {
  let v = 0;
  for (const l of LINES) { if (l.start - 12 > f) break; if (l.spk !== spk && !(l.spk === 'ALL' && ALLV.includes(spk))) continue; if (f < l.end + 24) v = Math.max(v, clamp((f - l.start + 12) / 14) * clamp((l.end + 24 - f) / 18)); }
  return v;
};
// ---------------------------------------------------------------- character
export type Actor = {c: string; x: number; y: number; r: number; e: Expr; look?: number; lookY?: number};
export const Char: React.FC<{a: Actor; f: number; ex?: {dy?: number; rot?: number; sx?: number; sy?: number; acc?: string[]; wet?: number; still?: boolean; shadow?: boolean; lively?: number}}> = ({a, f, ex = {}}) => {
  const st = sty(a.c);
  const A = amp(a.c, f);
  const act = ex.still ? 0 : Math.max(talkW(a.c, f), ex.lively || 0); // 0 = idle (breathing only), 1 = full personality motion
  const breath = Math.sin(f * 0.055 + st.ph) * 0.012;
  const bob = Math.sin(f * st.sp + st.ph) * st.amp * act;
  const hopPh = st.hopEvery && act > 0.5 ? (f + st.ph * 30) % st.hopEvery : 999;
  const hop = hopPh < 16 ? Math.sin((hopPh / 16) * Math.PI) * st.amp * 3 * act : 0;
  const sway = st.sway ? Math.sin(f * st.sp * 0.5 + st.ph) * st.sway * act : 0;
  const talk = A * st.sq;
  const sy = (1 + breath + talk * 0.9 - (hopPh < 3 ? 0.07 : 0)) * (ex.sy || 1);
  const sx = (1 - breath * 0.6 - talk * 0.55 + (hopPh < 3 ? 0.07 : 0)) * (ex.sx || 1);
  const tilt = Math.sin(f * st.sp * 0.7 + st.ph * 2) * st.tilt * act + A * 4 * Math.sin(f * 0.35 + st.ph) + (ex.rot || 0);
  const y = a.y - Math.abs(bob) * 0.4 - hop - A * 8 + (ex.dy || 0);
  const x = a.x + sway;
  const shadowS = 1 - clamp((a.y - y) / 300) * 0.5;
  return <div style={{position: 'absolute', left: x - a.r * 2.2, top: y - a.r * 2.2, width: a.r * 4.4, height: a.r * 4.4}}>
    {ex.shadow !== false && <div style={{position: 'absolute', left: a.r * 2.2 - a.r * 0.9 * shadowS, top: a.r * 2.2 + a.r * 0.92 + (a.y - y), width: a.r * 1.8 * shadowS, height: a.r * 0.3 * shadowS, borderRadius: '50%', background: 'radial-gradient(rgba(10,5,25,.42), rgba(10,5,25,0) 70%)'}} />}
    <Ball c={a.c} r={a.r} e={a.e} t={f} look={a.look || 0} lookY={a.lookY || 0} blinkSeed={(a.c.charCodeAt(0) + a.c.charCodeAt(1)) % 9} sx={sx} sy={sy} rot={tilt} acc={ex.acc || ACC[a.c] || []} wet={ex.wet} />
  </div>;
};

const wordOp = (f: number, l: Line, i: number, n: number) => { const p = clamp((f - l.start) / (Math.max(1, l.end - l.start) * 0.86)) * n; return clamp((p - i) * 1.6 + 0.4); };
// ---------------------------------------------------------------- speech bubble (comic style, word-by-word)
const SPKCOL: Record<string, string> = {N: '#ffd166', US: '#1d4e89', TX: '#bf0a30', DE: '#c1121f', ...(TL.spkcol || {})};
export const Bubble: React.FC<{l: Line; f: number; x: number; y: number; side?: boolean}> = ({l, f, x, y}) => {
  if (f > l.end + 26) return null;
  const words = l.text.split(' ');
  const k = f - l.start, out = clamp((l.end + 26 - f) / 12);
  const pop = (0.88 + 0.12 * eOut(k / 14)) * (0.9 + 0.1 * out); const bop = eOut(k / 10) * out;
  const chars = l.text.length;
  const bw = Math.min(700, Math.max(260, chars * 19.5 + 56));
  const nLines = Math.ceil((chars * 19.5) / (bw - 66));
  const bh = nLines * 42 + 34;
  let left = clamp(x - bw / 2, 30, W - 30 - bw);
  let bottom = y - 26; // bubble bottom edge (screen y)
  if (bottom - bh - 40 < 120) bottom = 120 + bh + 40;
  if (bottom > H - 60) bottom = H - 60;
  const tailX = clamp(x - left, 40, bw - 40);
  const tailDown = y > bottom;
  const name = l.spk === 'ALL' ? 'Everyone' : NAME[l.spk];
  return <div style={{position: 'absolute', left, top: bottom - bh, width: bw, transform: `scale(${pop})`, opacity: bop, transformOrigin: `${tailX}px ${bh + 20}px`}}>
    <div style={{position: 'absolute', left: 14, top: -34, display: 'flex', alignItems: 'center', gap: 8, padding: '4px 14px 4px 6px', borderRadius: 20, background: SPKCOL[l.spk] || INK, border: `3px solid ${INK}`, boxShadow: '0 4px 0 rgba(0,0,0,.25)'}}>
      {l.spk !== 'ALL' && l.spk !== 'NR' && l.spk !== 'TL' && <FlagDot c={l.spk} s={26} />}
      <span style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, color: '#fff', letterSpacing: 1, textTransform: 'uppercase'}}>{name}</span>
    </div>
    <div style={{background: '#fffdf8', border: `5px solid ${INK}`, borderRadius: 30, padding: '14px 24px 16px', boxShadow: '0 10px 0 rgba(20,12,40,.28)', minHeight: bh - 30}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 33, lineHeight: '42px', color: INK, textTransform: 'uppercase', letterSpacing: 0.3}}>
        {words.map((w, i) => { const o = wordOp(f, l, i, words.length); return <span key={i} style={{opacity: o, display: 'inline-block', transform: `translateY(${(1 - o) * 8}px)`, whiteSpace: 'pre'}}>{w} </span>; })}
      </div>
    </div>
    {tailDown && <svg style={{position: 'absolute', left: tailX - 26, top: bh - 7, overflow: 'visible'}} width={52} height={40}><path d="M4,0 L26,34 L46,0" fill="#fffdf8" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={8} y={-6} width={36} height={8} fill="#fffdf8" /></svg>}
  </div>;
};
// narrator caption (storybook strip)
export const Narration: React.FC<{f: number; bottom?: number; top?: number; maxW?: number; skipRules?: boolean}> = ({f, bottom = 40, top, maxW = 1240, skipRules}) => {
  const l = lineAt(f); if (!l || l.spk !== 'N' || f > l.end + 24) return null;
  if (skipRules && (l as any).o && (l as any).o.rules) return null;
  const pos: any = top !== undefined ? {top: top + 22} : {bottom};
  const words = l.text.split(' ');
  const k = f - l.start, out = clamp((l.end + 24 - f) / 12);
  return <div style={{position: 'absolute', left: 0, right: 0, ...pos, display: 'flex', justifyContent: 'center', opacity: eOut(k / 10) * out, transform: `translateY(${(1 - eOut(k / 14)) * (top !== undefined ? -18 : 18)}px)`}}>
    <div style={{position: 'relative', maxWidth: maxW, padding: '18px 40px 18px 92px', borderRadius: 22, background: 'linear-gradient(180deg,#fff8e8,#f3e2bf)', border: `5px solid ${INK}`, boxShadow: `0 8px 0 ${INK}, 0 18px 34px rgba(0,0,0,.35)`}}>
      <svg style={{position: 'absolute', left: 18, top: '50%', marginTop: -30}} width={60} height={60} viewBox="-30 -30 60 60"><circle r={27} fill="#e76f24" stroke={INK} strokeWidth={4} /><path d="M0,-15 C12,-8 12,8 0,16 C-12,8 -12,-8 0,-15 Z" fill="#ffd166" stroke={INK} strokeWidth={2.5} /><line x1={0} y1={-12} x2={0} y2={18} stroke={INK} strokeWidth={2.5} /></svg>
      <div style={{position: 'absolute', left: 30, top: -22, padding: '2px 14px', borderRadius: 10, background: '#e76f24', border: `3px solid ${INK}`, fontFamily: 'Lilita', fontSize: 20, letterSpacing: 2, color: '#fff'}}>NARRATOR</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 34, lineHeight: 1.22, color: '#3b2414', textAlign: 'center'}}>
        {words.map((w, i) => { const o = wordOp(f, l, i, words.length); return <span key={i} style={{opacity: o, display: 'inline-block', transform: `translateY(${(1 - o) * 8}px)`, whiteSpace: 'pre'}}>{w} </span>; })}
      </div>
    </div>
  </div>;
};
// big shout for group lines
export const Shout: React.FC<{f: number}> = ({f}) => {
  const l = lineAt(f); if (!l || l.spk !== 'ALL' || f > l.end + 50) return null;
  const k = f - l.start;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', transform: `scale(${back(k / 12)}) rotate(-3deg)`, fontFamily: 'Lilita', fontSize: 128, color: '#ffd166', WebkitTextStroke: `6px ${INK}`, textShadow: `0 10px 0 ${INK}`}}>{l.text.toUpperCase()}</div>;
};

// ---------------------------------------------------------------- CTA (like / comment)
export const CTA: React.FC<{f: number}> = ({f}) => {
  let L: Line | null = null;
  for (const l of LINES) if (l.o.cta && f >= l.start + 15 && f < l.end + 100) L = l;
  if (!L) return null;
  const k = f - L.start - 15, out = clamp((L.end + 100 - f) / 14);
  const pop = back(k / 16) * out;
  const cta: string = L.o.cta;
  if (cta === 'like') {
    const press = k > 40 ? 1 : 0;
    const bump = press ? 1 + 0.25 * Math.max(0, Math.sin(clamp((k - 40) / 14) * Math.PI)) : 1;
    const cx = lerp(1900, 1750, eOut(k / 36)), cy = lerp(420, 275, eOut(k / 36));
    return <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', right: 50, top: 225, transform: `scale(${pop * bump})`, transformOrigin: 'right center', display: 'flex', alignItems: 'center', gap: 12, padding: '14px 30px', borderRadius: 50, background: press ? 'linear-gradient(180deg,#3ea6ff,#1877f2)' : '#ffffff', color: press ? '#fff' : '#111', fontFamily: 'Lilita', fontSize: 38, boxShadow: '0 10px 30px rgba(0,0,0,.4)'}}>
        <svg width={40} height={40} viewBox="0 0 24 24"><path d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6c-.4.4-.6.9-.6 1.4V19a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z" fill={press ? '#fff' : '#111'} /></svg>
        {press ? 'LIKED' : 'LIKE'}
      </div>
      {k < 70 && <svg style={{position: 'absolute', left: cx, top: cy, opacity: out}} width={46} height={56} viewBox="0 0 20 24"><path d="M2 1 L2 19 L6.5 15 L9.5 22 L12.5 20.7 L9.6 14 L15.5 14 Z" fill="#fff" stroke="#000" strokeWidth={1.4} strokeLinejoin="round" /></svg>}
    </div>;
  }
  const txt = cta.split(':')[1] || '';
  const typed = Array.from(txt).slice(0, Math.floor(clamp((k - 8) / 30) * Array.from(txt).length)).join('');
  return <div style={{position: 'absolute', right: 40, top: 225, transform: `scale(${pop})`, transformOrigin: 'right center', display: 'flex', alignItems: 'center', gap: 14, padding: '14px 32px 14px 20px', borderRadius: 50, background: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,.4)'}}>
    <svg width={40} height={40} viewBox="0 0 24 24"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2z" fill="#e5383b" /><circle cx={8} cy={10.5} r={1.4} fill="#fff" /><circle cx={12} cy={10.5} r={1.4} fill="#fff" /><circle cx={16} cy={10.5} r={1.4} fill="#fff" /></svg>
    <div style={{fontFamily: 'Lilita', fontSize: 36, color: '#1b1430', minWidth: 40}}>{typed}{typed.length < txt.length || (f % 40) < 20 ? '|' : ''}</div>
  </div>;
};

// ---------------------------------------------------------------- snow
export const Snow: React.FC<{f: number; n: number; w: number; h: number; sp?: number; wind?: number; size?: number; op?: number; seed?: number}> = ({f, n, w, h, sp = 1.6, wind = 0.6, size = 1, op = 0.9, seed = 0}) => <g>
  {Array.from({length: n}, (_, i) => {
    const j = i + seed * 1000; const r = (2 + hash(j * 3) * 5) * size; const v = sp * (0.6 + hash(j) * 0.8) * (r / 4);
    const x = ((hash(j * 7) * (w + 200) + f * wind * v + Math.sin(f * 0.03 + j) * 18) % (w + 200) + (w + 200)) % (w + 200) - 100;
    const y = ((hash(j * 11) * (h + 60) + f * v) % (h + 60)) - 30;
    return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={op * (0.55 + hash(j * 5) * 0.45)} />;
  })}
</g>;

// ---------------------------------------------------------------- autumn leaves & rain
const LEAFC = ['#d9480f', '#f59f00', '#c92a2a', '#e8590c', '#a0522d', '#fab005'];
export const Leaves: React.FC<{f: number; n: number; w: number; h: number; sp?: number; wind?: number; size?: number; op?: number; seed?: number}> = ({f, n, w, h, sp = 1.2, wind = 0.8, size = 1, op = 1, seed = 0}) => <g>
  {Array.from({length: n}, (_, i) => {
    const j = i + seed * 1000; const r = (9 + hash(j * 3) * 9) * size; const v = sp * (0.6 + hash(j) * 0.8);
    const x = ((hash(j * 7) * (w + 200) + f * wind * v * 1.6 + Math.sin(f * 0.04 + j) * 30) % (w + 200) + (w + 200)) % (w + 200) - 100;
    const y = ((hash(j * 11) * (h + 80) + f * v) % (h + 80)) - 40;
    const rot = f * (2 + hash(j * 5) * 4) * (j % 2 ? 1 : -1) + j * 40;
    return <g key={i} transform={`translate(${x},${y}) rotate(${rot}) scale(1,${0.5 + 0.5 * Math.abs(Math.sin(f * 0.07 + j))})`} opacity={op}><path d={`M0,${-r} C${r * 0.8},${-r * 0.5} ${r * 0.8},${r * 0.5} 0,${r} C${-r * 0.8},${r * 0.5} ${-r * 0.8},${-r * 0.5} 0,${-r} Z`} fill={LEAFC[j % 6]} stroke="#3b2414" strokeWidth={1.5} /><line x1={0} y1={-r} x2={0} y2={r} stroke="#3b2414" strokeWidth={1.2} opacity={0.6} /></g>;
  })}
</g>;
export const Rain: React.FC<{f: number; n: number; w: number; h: number; sp?: number; wind?: number; op?: number}> = ({f, n, w, h, sp = 22, wind = -6, op = 0.5}) => <g>
  {Array.from({length: n}, (_, i) => { const L = 30 + hash(i * 3) * 40; const x = ((hash(i * 7) * (w + 300) + f * -wind) % (w + 300)) - 150; const y = ((hash(i * 11) * (h + 100) + f * sp * (0.8 + hash(i) * 0.4)) % (h + 100)) - 50; return <line key={i} x1={x} y1={y} x2={x + wind * 2} y2={y + L} stroke="#cfe3ff" strokeWidth={2.5} opacity={op * (0.5 + hash(i * 5) * 0.5)} strokeLinecap="round" />; })}
</g>;
