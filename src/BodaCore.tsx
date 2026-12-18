// Boda Colombia: shared timeline helpers, characters, UI (speech bubbles, HUD, CTA)
import React from 'react';
import {Ball, Expr, FlagDot, INK, Eyes} from './BodaChars';
import TLJ from './BodaTimeline.json';

export const TL: any = TLJ;
export const W = 1920, H = 1080;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const eOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const eIO = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const back = (u: number) => { u = clamp(u); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
export const NAME: Record<string, string> = {...TL.names, ALL: 'Todos', BO: 'Bolivia', CU: 'Cuba', DO: 'Rep. Dominicana', PA: 'Panamá', CR: 'Costa Rica', UY: 'Uruguay', PY: 'Paraguay', IT: 'Italia', FR: 'Francia', DE: 'Alemania', PT: 'Portugal', KR: 'Corea del Sur', CAFE: 'El Café'};
export const CROWD: string[] = TL.crowd;
export const ALLV: string[] = TL.allv;
export const ACC: Record<string, string[]> = {
  CO: ['veil'], VE: ['cap', 'bowred'], MX: ['sombrero', 'bowtie'], AR: ['scarfar'], ES: ['carnation', 'bowtie'], BR: ['shades'], PE: ['chullo'], EC: ['panama'],
  CL: ['beanie'], US: ['cap'], JP: ['headband', 'bowtie'], BO: ['chullo'], CU: ['strawhat'], DO: ['bowred'], PA: ['panama'], CR: ['flower'], UY: ['strawhat'],
  PY: ['bowtie'], IT: ['chefhat'], FR: ['beret'], DE: ['tophat'], PT: ['bowred'], KR: ['earmuffs'],
};
// motion personality: bob speed/amp, tilt, talk squash, phase, hop period, sway (side drift)
export const STY: Record<string, {sp: number; amp: number; tilt: number; sq: number; ph: number; hopEvery: number; sway?: number}> = {
  CO: {sp: 0.12, amp: 8, tilt: 6, sq: 0.12, ph: 0, hopEvery: 66, sway: 5},
  VE: {sp: 0.17, amp: 10, tilt: 7, sq: 0.13, ph: 1.2, hopEvery: 46},
  MX: {sp: 0.15, amp: 11, tilt: 8, sq: 0.12, ph: 0.7, hopEvery: 40},
  AR: {sp: 0.09, amp: 6, tilt: 9, sq: 0.12, ph: 2.2, hopEvery: 0, sway: 7},
  ES: {sp: 0.05, amp: 3, tilt: 3, sq: 0.09, ph: 5.5, hopEvery: 0, sway: 3},
  BR: {sp: 0.21, amp: 10, tilt: 11, sq: 0.12, ph: 1.3, hopEvery: 32, sway: 9},
  PE: {sp: 0.06, amp: 4, tilt: 1.5, sq: 0.07, ph: 4.4, hopEvery: 0},
  EC: {sp: 0.13, amp: 7, tilt: 4, sq: 0.1, ph: 3.7, hopEvery: 58},
  CL: {sp: 0.05, amp: 3, tilt: 2, sq: 0.07, ph: 1.1, hopEvery: 0, sway: 2},
  US: {sp: 0.11, amp: 6, tilt: 4, sq: 0.1, ph: 0.9, hopEvery: 0, sway: 4},
  JP: {sp: 0.1, amp: 2.5, tilt: 0.6, sq: 0.06, ph: 2.0, hopEvery: 0},
  BO: {sp: 0.07, amp: 4, tilt: 2, sq: 0.07, ph: 2.9, hopEvery: 0},
  CU: {sp: 0.19, amp: 9, tilt: 9, sq: 0.11, ph: 0.5, hopEvery: 0, sway: 10},
  DO: {sp: 0.2, amp: 8, tilt: 7, sq: 0.11, ph: 3.3, hopEvery: 36},
  PA: {sp: 0.12, amp: 6, tilt: 4, sq: 0.1, ph: 4.9, hopEvery: 0, sway: 5},
  CR: {sp: 0.1, amp: 7, tilt: 3, sq: 0.09, ph: 5.8, hopEvery: 70},
  UY: {sp: 0.045, amp: 3, tilt: 2.5, sq: 0.07, ph: 2.6, hopEvery: 0, sway: 4},
  PY: {sp: 0.14, amp: 7, tilt: 5, sq: 0.1, ph: 1.9, hopEvery: 54},
  IT: {sp: 0.12, amp: 6, tilt: 9, sq: 0.13, ph: 3.3, hopEvery: 0, sway: 10},
  FR: {sp: 0.06, amp: 3, tilt: 2.5, sq: 0.06, ph: 0.4, hopEvery: 0},
  DE: {sp: 0.045, amp: 3, tilt: 1.2, sq: 0.07, ph: 1.1, hopEvery: 0},
  PT: {sp: 0.09, amp: 5, tilt: 4, sq: 0.08, ph: 4.2, hopEvery: 0, sway: 3},
  KR: {sp: 0.22, amp: 7, tilt: 6, sq: 0.12, ph: 0.3, hopEvery: 44},
};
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

// ---------------------------------------------------------------- character
export type Actor = {c: string; x: number; y: number; r: number; e: Expr; look?: number; lookY?: number};
export const Char: React.FC<{a: Actor; f: number; ex?: {dy?: number; rot?: number; sx?: number; sy?: number; acc?: string[]; wet?: number; still?: boolean; shadow?: boolean}}> = ({a, f, ex = {}}) => {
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
  const x = a.x + sway;
  const shadowS = 1 - clamp((a.y - y) / 300) * 0.5;
  return <div style={{position: 'absolute', left: x - a.r * 2.2, top: y - a.r * 2.2, width: a.r * 4.4, height: a.r * 4.4}}>
    {ex.shadow !== false && !ex.still && <div style={{position: 'absolute', left: a.r * 2.2 - a.r * 0.9 * shadowS, top: a.r * 2.2 + a.r * 0.92 + (a.y - y), width: a.r * 1.8 * shadowS, height: a.r * 0.3 * shadowS, borderRadius: '50%', background: 'radial-gradient(rgba(10,5,25,.42), rgba(10,5,25,0) 70%)'}} />}
    <Ball c={a.c} r={a.r} e={a.e} t={f} look={a.look || 0} lookY={a.lookY || 0} blinkSeed={(a.c.charCodeAt(0) + a.c.charCodeAt(1)) % 9} sx={sx} sy={sy} rot={tilt} acc={ex.acc || ACC[a.c] || []} wet={ex.wet} />
  </div>;
};

// ---------------------------------------------------------------- speech bubble (comic style, word-by-word)
const SPKCOL: Record<string, string> = {N: '#ffd166', CO: '#d4a017', VE: '#00247D'};
export const Bubble: React.FC<{l: Line; f: number; x: number; y: number; side?: boolean}> = ({l, f, x, y}) => {
  if (f > l.end + 26) return null;
  const words = l.text.split(' ');
  const dur = Math.max(1, l.end - l.start);
  const nW = Math.ceil(clamp((f - l.start) / (dur * 0.88)) * words.length);
  const k = f - l.start, out = clamp((l.end + 26 - f) / 10);
  const pop = back(k / 9) * out;
  const chars = l.text.length;
  const bw = Math.min(660, Math.max(260, chars * 17.5 + 56));
  const nLines = Math.ceil((chars * 17.5) / (bw - 56));
  const bh = nLines * 42 + 34;
  let left = clamp(x - bw / 2, 30, W - 30 - bw);
  let bottom = y - 26; // bubble bottom edge (screen y)
  if (bottom - bh - 40 < 120) bottom = 120 + bh + 40;
  if (bottom > H - 60) bottom = H - 60;
  const tailX = clamp(x - left, 40, bw - 40);
  const tailDown = y > bottom;
  const name = l.spk === 'ALL' ? 'Todos' : NAME[l.spk];
  return <div style={{position: 'absolute', left, top: bottom - bh, width: bw, transform: `scale(${pop})`, transformOrigin: `${tailX}px ${bh + 20}px`}}>
    <div style={{position: 'absolute', left: 14, top: -34, display: 'flex', alignItems: 'center', gap: 8, padding: '4px 14px 4px 6px', borderRadius: 20, background: SPKCOL[l.spk] || INK, border: `3px solid ${INK}`, boxShadow: '0 4px 0 rgba(0,0,0,.25)'}}>
      {l.spk !== 'ALL' && l.spk !== 'NR' && <FlagDot c={l.spk} s={26} />}
      <span style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, color: '#fff', letterSpacing: 1, textTransform: 'uppercase'}}>{name}</span>
    </div>
    <div style={{background: '#fffdf8', border: `5px solid ${INK}`, borderRadius: 30, padding: '14px 24px 16px', boxShadow: '0 10px 0 rgba(20,12,40,.28)', minHeight: bh - 30}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 34, lineHeight: '42px', color: INK}}>
        {words.map((w, i) => <span key={i} style={{opacity: i < nW ? 1 : 0}}>{w} </span>)}
      </div>
    </div>
    {tailDown && <svg style={{position: 'absolute', left: tailX - 26, top: bh - 7, overflow: 'visible'}} width={52} height={40}><path d="M4,0 L26,34 L46,0" fill="#fffdf8" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={8} y={-6} width={36} height={8} fill="#fffdf8" /></svg>}
  </div>;
};
// narrator caption (storybook strip)
export const Narration: React.FC<{f: number; bottom?: number}> = ({f, bottom = 40}) => {
  const l = lineAt(f); if (!l || l.spk !== 'N' || f > l.end + 24) return null;
  const words = l.text.split(' ');
  const dur = Math.max(1, l.end - l.start);
  const nW = Math.ceil(clamp((f - l.start) / (dur * 0.88)) * words.length);
  const k = f - l.start, out = clamp((l.end + 24 - f) / 10);
  return <div style={{position: 'absolute', left: 0, right: 0, bottom, display: 'flex', justifyContent: 'center', opacity: eOut(k / 8) * out, transform: `translateY(${(1 - eOut(k / 10)) * 16}px)`}}>
    <div style={{maxWidth: 1180, padding: '14px 30px 16px', borderRadius: 18, background: 'linear-gradient(180deg, rgba(36,22,18,.92), rgba(24,14,12,.94))', border: '3px solid #e9c46a', boxShadow: '0 12px 30px rgba(0,0,0,.45)'}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 34, lineHeight: 1.22, color: '#fff7e6', fontStyle: 'italic', textAlign: 'center', textShadow: '0 2px 0 rgba(0,0,0,.4)'}}>
        {words.map((w, i) => <span key={i} style={{opacity: i < nW ? 1 : 0}}>{w} </span>)}
      </div>
    </div>
  </div>;
};
// big shout for group lines
export const Shout: React.FC<{f: number}> = ({f}) => {
  const l = lineAt(f); if (!l || l.spk !== 'ALL' || f > l.end + 50) return null;
  const k = f - l.start;
  return <div style={{position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', lineHeight: 1.05, transform: `scale(${back(k / 12)}) rotate(-3deg)`, fontFamily: 'Lilita', fontSize: 118, color: '#ffd166', WebkitTextStroke: `6px ${INK}`, textShadow: `0 10px 0 ${INK}`}}>{l.text.toUpperCase()}</div>;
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
        {press ? '¡HECHO!' : 'ME GUSTA'}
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

// ---------------------------------------------------------------- rain (tropical downpour), confetti, petals
export const Rain: React.FC<{f: number; n: number; w: number; h: number; sp?: number; slant?: number; op?: number; seed?: number}> = ({f, n, w, h, sp = 26, slant = 5, op = 0.5, seed = 0}) => <g>
  {Array.from({length: n}, (_, i) => {
    const j = i + seed * 997; const L = 26 + hash(j) * 30; const v = sp * (0.75 + hash(j * 3) * 0.5);
    const x = ((hash(j * 7) * (w + 300) + f * slant) % (w + 300)) - 150;
    const y = ((hash(j * 11) * (h + 100) + f * v) % (h + 100)) - 50;
    return <line key={i} x1={x} y1={y} x2={x + slant * 1.2} y2={y + L} stroke="#cfe3ff" strokeWidth={2 + hash(j * 5) * 1.5} opacity={op * (0.5 + hash(j * 13) * 0.5)} strokeLinecap="round" />;
  })}
</g>;
export const Confetti: React.FC<{f: number; n: number; w: number; h: number; seed?: number; cols?: string[]}> = ({f, n, w, h, seed = 0, cols = ['#FCD116', '#003893', '#CE1126', '#ffffff', '#ff8fab', '#06d6a0']}) => <g>
  {Array.from({length: n}, (_, i) => {
    const j = i + seed * 611; const x = (hash(j) * w + Math.sin(f / 40 + j) * 40 + w) % w; const y = (hash(j * 9) * h + f * (2 + hash(j * 4) * 3)) % h;
    return <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={cols[i % cols.length]} transform={`rotate(${f * 4 + j * 37} ${x + 6} ${y + 10})`} />;
  })}
</g>;
export const Petals: React.FC<{f: number; n: number; w: number; h: number; seed?: number}> = ({f, n, w, h, seed = 0}) => <g>
  {Array.from({length: n}, (_, i) => {
    const j = i + seed * 313; const x = (hash(j * 3) * w + Math.sin(f * 0.03 + j) * 50 + f * 0.6 + w) % w; const y = (hash(j * 7) * h + f * (1.1 + hash(j) * 1.2)) % h;
    return <ellipse key={i} cx={x} cy={y} rx={9} ry={5} fill={['#ff8fab', '#ffd166', '#e63946', '#ffffff', '#c77dff'][i % 5]} opacity={0.9} transform={`rotate(${f * 2 + j * 50} ${x} ${y})`} />;
  })}
</g>;

// ---------------------------------------------------------------- El Café (the groom): a cup of Colombian coffee with a face
export const Cafe: React.FC<{x: number; y: number; s?: number; f: number; e?: Expr; steam?: number; love?: number; look?: number; dy?: number}> = ({x, y, s = 1, f, e = 'happy', steam = 1, love = 0, look = 0, dy = 0}) => {
  const A = amp('CAFE', f);
  const bob = Math.sin(f * 0.06 + 2) * 3;
  const tilt = Math.sin(f * 0.04) * 2.5;
  return <div style={{position: 'absolute', left: x - 150 * s, top: y - 250 * s + bob + dy, width: 300 * s, height: 300 * s}}>
    <svg width={300 * s} height={300 * s} viewBox="-150 -250 300 300" style={{overflow: 'visible'}}>
      <ellipse cx={0} cy={40} rx={120} ry={16} fill="rgba(10,5,25,.35)" />
      <g transform={`rotate(${tilt})`}>
        {/* saucer */}
        <ellipse cx={0} cy={26} rx={130} ry={24} fill="#fffdf6" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={22} rx={80} ry={10} fill="#ece6d8" />
        {/* handle */}
        <path d="M86,-110 Q150,-110 146,-60 Q142,-14 84,-24" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <path d="M86,-110 Q150,-110 146,-60 Q142,-14 84,-24" fill="none" stroke="#fffdf6" strokeWidth={18} strokeLinecap="round" />
        {/* cup body */}
        <path d="M-100,-150 H100 L84,-8 Q80,20 50,20 H-50 Q-80,20 -84,-8 Z" fill="#fffdf6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M-96,-118 H96 L93,-96 H-93 Z" fill="#FCD116" /><path d="M-93,-96 H93 L91,-84 H-91 Z" fill="#003893" /><path d="M-91,-84 H91 L90,-72 H-90 Z" fill="#CE1126" />
        <path d="M-70,-140 Q-80,-60 -60,0" stroke="#ffffff" strokeWidth={14} fill="none" opacity={0.7} strokeLinecap="round" />
        {/* coffee surface */}
        <ellipse cx={0} cy={-150} rx={100} ry={20} fill="#5a3217" stroke={INK} strokeWidth={6} /><ellipse cx={-10} cy={-152} rx={56} ry={9} fill="#7b4a26" /><path d="M-22,-153 q12,-8 26,0 q-12,8 -26,0" fill="#e8c9a0" opacity={0.85} />
        {/* face */}
        <g transform={`translate(0,${-40 - A * 4}) scale(${1 - A * 0.04},${1 + A * 0.06})`}><Eyes r={70} e={e} look={look} blink={((f + 40) % 190) < 7 ? 1 : 0} t={f} /></g>
        {e !== 'sad' && e !== 'cry' ? <path d={`M-22,${8 - 30} Q0,${30 - 30 + A * 14} 22,${8 - 30}`} fill={A > 0.1 ? '#7a1f2b' : 'none'} stroke={INK} strokeWidth={5} strokeLinecap="round" /> : <path d="M-18,-12 Q0,-26 18,-12" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
        {/* groom bow tie */}
        <g transform="translate(0,6)"><path d="M0,0 L-30,-14 L-30,14 Z M0,0 L30,-14 L30,14 Z" fill="#1b1430" stroke={INK} strokeWidth={3} strokeLinejoin="round" /><circle r={7} fill="#3a2f5a" /></g>
        {/* steam */}
        {[0, 1, 2].map((i) => { const ph = ((f * 0.7 + i * 33) % 100) / 100; return <path key={i} d={`M${-40 + i * 40},${-175 - ph * 60} q-16,-26 0,-52 q16,-26 0,-52`} stroke="#ffffff" strokeWidth={9} fill="none" strokeLinecap="round" opacity={steam * (1 - ph) * 0.75} />; })}
        {love > 0 && [0, 1, 2, 3].map((i) => { const ph = ((f * 0.9 + i * 25) % 100) / 100; const hx = -50 + i * 34 + Math.sin(f * 0.08 + i) * 14, hy = -200 - ph * 160; return <path key={'h' + i} d={`M${hx},${hy} c-10,-12 -26,-2 -16,12 l16,14 l16,-14 c10,-14 -6,-24 -16,-12 Z`} fill="#ff4d6d" stroke={INK} strokeWidth={3} opacity={love * (1 - ph)} transform={`scale(${0.9 + 0.3 * (1 - ph)})`} style={{transformOrigin: `${hx}px ${hy}px`}} />; })}
      </g>
    </svg>
  </div>;
};
