// Nation Games: shared timeline helpers, characters, UI (speech bubbles, commentator strip, CTA)
import React from 'react';
import {Ball, Expr, FlagDot, INK} from './TeamChars';
import TLJ from './TeamTimeline.json';

export const TL: any = TLJ;
export const CFG = {clean: false, plate: true, noamb: false};
export const W = 1920, H = 1080;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const eOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const eIO = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const back = (u: number) => { u = clamp(u); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
export const NAME: Record<string, string> = {...TL.names, TRIO: 'The Leftovers', MX: 'Mexico', CA: 'Canada', IT: 'Italy', KR: 'South Korea', ES: 'Spain'};
export const HEROES = ['US', 'IN', 'ID'];
export const LEFT_BAND = 'band:#ff7a1a';
export const ACC: Record<string, string[]> = {
  US: [LEFT_BAND], IN: [LEFT_BAND], ID: [LEFT_BAND], UK: ['crown'], FR: ['beret'], DE: ['band:#1b1b1b'], JP: ['headband'], BR: ['band:#ffdf00'], AU: ['akubra'],
  MX: [], CA: ['toque'], IT: [], KR: ['band:#0047A0'], ES: [],
};
// motion personality: bob speed/amp, tilt, talk squash, phase, hop period, sway (side drift); run = running speed feel
export const STY: Record<string, {sp: number; amp: number; tilt: number; sq: number; ph: number; hopEvery: number; sway?: number}> = {
  US: {sp: 0.15, amp: 10, tilt: 6, sq: 0.14, ph: 0, hopEvery: 64},
  IN: {sp: 0.09, amp: 6, tilt: 3, sq: 0.1, ph: 1.7, hopEvery: 0, sway: 5},
  ID: {sp: 0.21, amp: 8, tilt: 8, sq: 0.12, ph: 3.1, hopEvery: 40},
  UK: {sp: 0.05, amp: 2, tilt: 0.8, sq: 0.06, ph: 2.2, hopEvery: 0},
  FR: {sp: 0.06, amp: 3, tilt: 2.5, sq: 0.06, ph: 0.4, hopEvery: 0, sway: 3},
  DE: {sp: 0.045, amp: 3, tilt: 1.2, sq: 0.07, ph: 1.1, hopEvery: 0},
  JP: {sp: 0.12, amp: 2.5, tilt: 0.6, sq: 0.06, ph: 2.0, hopEvery: 0},
  BR: {sp: 0.19, amp: 10, tilt: 10, sq: 0.12, ph: 1.3, hopEvery: 38, sway: 8},
  AU: {sp: 0.035, amp: 10, tilt: 5, sq: 0.06, ph: 4.0, hopEvery: 0, sway: 6},
  MX: {sp: 0.17, amp: 11, tilt: 8, sq: 0.12, ph: 0.7, hopEvery: 44},
  CA: {sp: 0.09, amp: 5, tilt: 3, sq: 0.09, ph: 5.1, hopEvery: 0},
  IT: {sp: 0.12, amp: 6, tilt: 9, sq: 0.13, ph: 3.3, hopEvery: 0, sway: 10},
  KR: {sp: 0.21, amp: 7, tilt: 6, sq: 0.12, ph: 0.3, hopEvery: 48},
  ES: {sp: 0.14, amp: 8, tilt: 5, sq: 0.1, ph: 2.9, hopEvery: 52},
};
export const sty = (c: string) => STY[c] || STY.FR;

export type Line = {id: string; spk: string; text: string; start: number; end: number; o: any; env: number[]; cam?: string};
export const LINES: Line[] = TL.lines;
export const SCENES: any[] = TL.scenes;
export const lineAt = (f: number) => { for (let i = LINES.length - 1; i >= 0; i--) if (LINES[i].start <= f) return LINES[i]; return null; };
export const amp = (spk: string, f: number) => {
  for (const l of LINES) if (l.start <= f && f < l.end) {
    if (l.spk === spk || (l.spk === 'TRIO' && HEROES.includes(spk))) return l.env[f - l.start] || 0;
  }
  return 0;
};
export const optAt = (f: number, key: string, s0: number, s1: number) => { let v: any = undefined, at = -1; for (const l of LINES) if (l.start <= f && l.start >= s0 && l.start < s1 && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
export const lastOpt = (f: number, key: string) => { let v: any = undefined, at = -1; for (const l of LINES) if (l.start <= f && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
export const linesIn = (s: any) => LINES.filter((l) => l.start >= s.start && l.start < s.end);

// ---------------------------------------------------------------- character
export type Actor = {c: string; x: number; y: number; r: number; e: Expr; look?: number; lookY?: number};
export const Char: React.FC<{a: Actor; f: number; ex?: {dy?: number; dx?: number; rot?: number; sx?: number; sy?: number; acc?: string[]; wet?: number; mud?: number; still?: boolean; shadow?: boolean; gray?: number}}> = ({a, f, ex = {}}) => {
  const st = sty(a.c);
  const A = amp(a.c, f);
  const bob = ex.still ? 0 : Math.sin(f * st.sp + st.ph) * st.amp;
  const hopPh = st.hopEvery && !ex.still ? (f + st.ph * 30) % st.hopEvery : 999;
  const hop = hopPh < 16 ? Math.sin((hopPh / 16) * Math.PI) * st.amp * 3 : 0;
  const sway = st.sway && !ex.still ? Math.sin(f * st.sp * 0.5 + st.ph) * st.sway : 0;
  const talk = A * st.sq;
  const sy = (1 + talk * 0.9 - (hopPh < 3 ? 0.07 : 0)) * (ex.sy || 1);
  const sx = (1 - talk * 0.55 + (hopPh < 3 ? 0.07 : 0)) * (ex.sx || 1);
  const tilt = (ex.still ? 0 : Math.sin(f * st.sp * 0.7 + st.ph * 2) * st.tilt) + A * 4 * Math.sin(f * 0.35 + st.ph) + (ex.rot || 0);
  const y = a.y - Math.abs(bob) * 0.4 - hop - A * 8 + (ex.dy || 0);
  const x = a.x + sway + (ex.dx || 0);
  const shadowS = 1 - clamp((a.y - y) / 300) * 0.5;
  return <div style={{position: 'absolute', left: x - a.r * 2.2, top: y - a.r * 2.2, width: a.r * 4.4, height: a.r * 4.4}}>
    {ex.shadow !== false && !ex.still && <div style={{position: 'absolute', left: a.r * 2.2 - a.r * 0.9 * shadowS, top: a.r * 2.2 + a.r * 0.92 + (a.y - y), width: a.r * 1.8 * shadowS, height: a.r * 0.3 * shadowS, borderRadius: '50%', background: 'radial-gradient(rgba(10,5,25,.42), rgba(10,5,25,0) 70%)'}} />}
    <Ball c={a.c} r={a.r} e={a.e} t={f} look={a.look || 0} lookY={a.lookY || 0} blinkSeed={(a.c.charCodeAt(0) + a.c.charCodeAt(1)) % 9} sx={sx} sy={sy} rot={tilt} acc={ex.acc || ACC[a.c] || []} wet={ex.wet} mud={ex.mud} gray={ex.gray} />
  </div>;
};

// ---------------------------------------------------------------- speech bubble (comic style, word-by-word)
const SPKCOL: Record<string, string> = {US: '#e8590c', IN: '#e8590c', ID: '#e8590c', TRIO: '#e8590c', UK: '#1d3c8f', FR: '#1d3c8f', DE: '#1d3c8f', BR: '#138a3d', AU: '#138a3d', JP: '#138a3d'};
export const Bubble: React.FC<{l: Line; f: number; x: number; y: number; side?: boolean}> = ({l, f, x, y}) => {
  if (CFG.clean) return null;
  if (f > l.end + 26) return null;
  const words = l.text.split(' ');
  const dur = Math.max(1, l.end - l.start);
  const nW = Math.ceil(clamp((f - l.start) / (dur * 0.88)) * words.length);
  const k = f - l.start, out = clamp((l.end + 26 - f) / 10);
  const pop = back(k / 9) * out;
  const chars = l.text.length;
  const bw = Math.min(660, Math.max(260, chars * 19.5 + 56));
  const nLines = Math.ceil((chars * 19.5) / (bw - 56));
  const bh = nLines * 42 + 34;
  let left = clamp(x - bw / 2, 30, W - 30 - bw);
  let bottom = y - 26; // bubble bottom edge (screen y)
  if (bottom - bh - 40 < 120) bottom = 120 + bh + 40;
  if (bottom > H - 60) bottom = H - 60;
  const tailX = clamp(x - left, 40, bw - 40);
  const tailDown = y > bottom;
  const name = NAME[l.spk];
  return <div style={{position: 'absolute', left, top: bottom - bh, width: bw, transform: `scale(${pop})`, transformOrigin: `${tailX}px ${bh + 20}px`}}>
    <div style={{position: 'absolute', left: 14, top: -34, display: 'flex', alignItems: 'center', gap: 8, padding: '4px 14px 4px 6px', borderRadius: 20, background: SPKCOL[l.spk] || INK, border: `3px solid ${INK}`, boxShadow: '0 4px 0 rgba(0,0,0,.25)'}}>
      {l.spk === 'TRIO' ? HEROES.map((c) => <FlagDot key={c} c={c} s={24} />) : <FlagDot c={l.spk} s={26} />}
      <span style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, color: '#fff', letterSpacing: 1, textTransform: 'uppercase'}}>{name}</span>
    </div>
    <div style={{background: '#fffdf8', border: `5px solid ${INK}`, borderRadius: 30, padding: '14px 24px 16px', boxShadow: '0 10px 0 rgba(20,12,40,.28)', minHeight: bh - 30}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 34, lineHeight: '42px', color: INK}}>
        {words.map((w, i) => <span key={i} style={{opacity: i < nW ? 1 : 0.32}}>{w} </span>)}
      </div>
    </div>
    {tailDown && <svg style={{position: 'absolute', left: tailX - 26, top: bh - 7, overflow: 'visible'}} width={52} height={40}><path d="M4,0 L26,34 L46,0" fill="#fffdf8" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={8} y={-6} width={36} height={8} fill="#fffdf8" /></svg>}
  </div>;
};
// commentator caption (sports broadcast lower third)
export const Narration: React.FC<{f: number; bottom?: number}> = ({f, bottom = 46}) => {
  if (CFG.clean) return null;
  const l = lineAt(f); if (!l || l.spk !== 'N' || f > l.end + 22) return null;
  const words = l.text.split(' ');
  const dur = Math.max(1, l.end - l.start);
  const nW = Math.ceil(clamp((f - l.start) / (dur * 0.88)) * words.length);
  const k = f - l.start, out = clamp((l.end + 22 - f) / 9);
  const live = (Math.floor(f / 30) % 2) === 0;
  return <div style={{position: 'absolute', left: 0, right: 0, bottom, display: 'flex', justifyContent: 'center', opacity: out, transform: `translateY(${(1 - eOut(k / 9)) * 30}px)`}}>
    <div style={{display: 'flex', alignItems: 'stretch', maxWidth: 1340, boxShadow: '0 14px 30px rgba(0,0,0,.45)', transform: `skewX(-8deg)`, clipPath: `inset(0 ${(1 - eOut(k / 10)) * 100}% 0 0)`}}>
      <div style={{background: 'linear-gradient(180deg,#ff8a1f,#e8590c)', padding: '0 20px', display: 'flex', alignItems: 'center', gap: 10}}>
        <svg width={30} height={30} viewBox="0 0 24 24" style={{transform: 'skewX(8deg)'}}><rect x={8} y={2} width={8} height={13} rx={4} fill="#fff" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" /></svg>
        <span style={{fontFamily: 'Lilita', fontSize: 26, color: '#fff', letterSpacing: 1, transform: 'skewX(8deg)'}}>LIVE</span>
        <div style={{width: 12, height: 12, borderRadius: 6, background: live ? '#fff' : 'rgba(255,255,255,.35)', transform: 'skewX(8deg)'}} />
      </div>
      <div style={{background: 'linear-gradient(180deg, rgba(14,20,44,.95), rgba(8,12,30,.97))', borderTop: '3px solid #ffb703', padding: '12px 30px 14px'}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 35, lineHeight: 1.2, color: '#fff', textAlign: 'center', transform: 'skewX(8deg)'}}>
          {words.map((w, i) => <span key={i} style={{opacity: i < nW ? 1 : 0.32}}>{w} </span>)}
        </div>
      </div>
    </div>
  </div>;
};
// ---------------------------------------------------------------- CTA (like / comment)
export const CTA: React.FC<{f: number}> = ({f}) => {
  if (CFG.clean) return null;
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
