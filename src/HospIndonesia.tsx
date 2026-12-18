// "Nadie vino al asado de Argentina (excepto UN país)" - countryballs, 1080p60
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {Ball, Expr, FlagDot, Flag, INK} from './HospChars';
import TLJ from './HospTimeline.json';

const fh = delayRender('hosp-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

const TL: any = TLJ;
export const ASADO_FRAMES = TL.total as number;
const W = 1920, H = 1080, XF = 14;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
const eIO = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const back = (u: number) => { u = clamp(u); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
const NAME: Record<string, string> = {...TL.names, ALL: 'Todos'};
const CARDS: string[] = TL.cards; const CROWD: string[] = TL.crowd; const MSG: Record<string, string> = TL.cardmsg;
const ACC: Record<string, string[]> = {AU: ['akubra'], DE: ['tophat'], ES: ['flower'], AR: ['beret'], UY: ['panama'], BR: ['flower'], US: ['cap'], KR: ['shades'], IN: [], JP: ['headband'], MX: ['sombrero'], CO: ['strawhat'], CL: ['beanie']};
const BALL: Record<string, string> = {NS: 'CH'};
const bc = (c: string) => BALL[c] || c;
// motion personality: bob speed/amp, tilt, talk squash, phase, hop period
const STY: Record<string, {sp: number; amp: number; tilt: number; sq: number; ph: number; hopEvery: number}> = {
  PE: {sp: 0.06, amp: 3, tilt: 2.5, sq: 0.1, ph: 0, hopEvery: 0},
  UY: {sp: 0.06, amp: 4, tilt: 3, sq: 0.09, ph: 1.4, hopEvery: 0},
  NS: {sp: 0.05, amp: 2, tilt: 0.8, sq: 0.06, ph: 1.1, hopEvery: 0},
  BO: {sp: 0.07, amp: 4, tilt: 3, sq: 0.1, ph: 0.6, hopEvery: 0},
  MX: {sp: 0.14, amp: 9, tilt: 6, sq: 0.12, ph: 0.9, hopEvery: 70},
  AR: {sp: 0.1, amp: 6, tilt: 5, sq: 0.11, ph: 2.6, hopEvery: 0},
  ES: {sp: 0.09, amp: 5, tilt: 4, sq: 0.1, ph: 1.9, hopEvery: 110},
  CO: {sp: 0.15, amp: 8, tilt: 7, sq: 0.12, ph: 3.3, hopEvery: 56},
  CL: {sp: 0.05, amp: 3, tilt: 2, sq: 0.07, ph: 4.7, hopEvery: 0},
  JP: {sp: 0.09, amp: 2, tilt: 0.5, sq: 0.06, ph: 2.0, hopEvery: 0},
  NL: {sp: 0.04, amp: 2.5, tilt: 1.2, sq: 0.05, ph: 2.4, hopEvery: 0},
  IN: {sp: 0.13, amp: 9, tilt: 4, sq: 0.1, ph: 1.7, hopEvery: 95},
  US: {sp: 0.12, amp: 14, tilt: 7, sq: 0.13, ph: 5.2, hopEvery: 64},
  AU: {sp: 0.035, amp: 10, tilt: 5, sq: 0.06, ph: 4.0, hopEvery: 0},
  CN: {sp: 0.16, amp: 3, tilt: 0.8, sq: 0.06, ph: 3.1, hopEvery: 140},
  KR: {sp: 0.2, amp: 7, tilt: 6, sq: 0.12, ph: 0.3, hopEvery: 48},
  SA: {sp: 0.05, amp: 3, tilt: 1.5, sq: 0.05, ph: 2.9, hopEvery: 0},
  BR: {sp: 0.17, amp: 10, tilt: 9, sq: 0.12, ph: 1.3, hopEvery: 40},
  PH: {sp: 0.11, amp: 8, tilt: 4, sq: 0.1, ph: 3.7, hopEvery: 80},
  SG: {sp: 0.08, amp: 3, tilt: 1.5, sq: 0.07, ph: 4.4, hopEvery: 0},
  TH: {sp: 0.07, amp: 5, tilt: 3, sq: 0.08, ph: 5.9, hopEvery: 120},
};
const sty = (c: string) => STY[c] || STY.IN;

// ---------------------------------------------------------------- timeline helpers
type Line = {spk: string; text: string; start: number; end: number; o: any; env: number[]};
const LINES: Line[] = TL.lines;
const SCENES: any[] = TL.scenes;
const WINS: {c: string; a: number; b: number; arrive: boolean}[] = TL.cardwins;
const lineAt = (f: number) => { for (let i = LINES.length - 1; i >= 0; i--) if (LINES[i].start <= f) return LINES[i]; return null; };
const amp = (spk: string, f: number) => {
  for (const l of LINES) if (l.start <= f && f < l.end) {
    if (l.spk === spk || (l.spk === 'ALL' && spk !== 'N' && spk !== 'AR')) return l.env[f - l.start] || 0;
  }
  return 0;
};
const optAt = (f: number, key: string, s0: number, s1: number) => { let v: any = undefined, at = -1; for (const l of LINES) if (l.start <= f && l.start >= s0 && l.start < s1 && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
const lastOpt = (f: number, key: string) => { let v: any = undefined, at = -1; for (const l of LINES) if (l.start <= f && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
const ARRIVALS = WINS.filter((w) => w.arrive);
const nCards = (f: number) => ARRIVALS.filter((w) => w.a + 40 <= f).length;
const visitLine = LINES.find((l) => l.o.visit);
const crowdScene = SCENES.find((s) => s.p.crowd);
const nVisited = (f: number) => (crowdScene && f >= crowdScene.start + 70 ? 12 : visitLine && f >= visitLine.start + 20 ? 1 : 0);

// ---------------------------------------------------------------- shared UI
const Glass: React.FC<{children: any; style?: any}> = ({children, style}) => (
  <div style={{background: 'linear-gradient(180deg, rgba(28,30,46,.9), rgba(18,20,32,.92))', border: '2px solid rgba(255,255,255,.14)', borderRadius: 20, boxShadow: '0 14px 40px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.1)', ...style}}>{children}</div>
);
const Subtitle: React.FC<{f: number}> = ({f}) => {
  const l = lineAt(f); if (!l || f > l.end + 40) return null;
  const words = l.text.split(' ');
  const dur = Math.max(1, l.end - l.start);
  const nW = Math.ceil(clamp((f - l.start) / (dur * 0.9)) * words.length);
  const pop = eOut((f - l.start) / 8);
  const narr = l.spk === 'N', isAll = l.spk === 'ALL';
  const col = narr ? '#ffd166' : l.spk === 'NS' ? '#ff8a80' : l.spk === 'AR' ? '#8fd3ff' : '#b9f6ca';
  return <div style={{position: 'absolute', left: 40, top: 26, width: 1080, transform: `translateY(${(1 - pop) * -14}px)`, opacity: pop}}>
    <Glass style={{padding: '14px 26px 18px 26px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4}}>
        {!narr && !isAll && <FlagDot c={bc(l.spk)} s={32} />}
        {isAll && <div style={{display: 'flex'}}>{['CL', ...CROWD.slice(0, 8)].map((c, i) => <div key={c} style={{marginLeft: i ? -10 : 0}}><FlagDot c={c} s={28} /></div>)}</div>}
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: col, letterSpacing: 0.5, textTransform: 'uppercase'}}>{narr ? 'Narrador' : NAME[l.spk]}</div>
      </div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 35, lineHeight: 1.22, color: '#fff', fontStyle: narr ? 'italic' : 'normal', textShadow: '0 2px 0 rgba(0,0,0,.35)'}}>
        {words.map((w, i) => <span key={i} style={{opacity: i < nW ? 1 : 0}}>{w} </span>)}
      </div>
    </Glass>
  </div>;
};
const CTA: React.FC<{f: number}> = ({f}) => {
  let L: Line | null = null;
  for (const l of LINES) if (l.o.cta && f >= l.start + 15 && f < l.end + 100) L = l;
  if (!L) return null;
  const k = f - L.start - 15, out = clamp((L.end + 100 - f) / 14);
  const pop = back(k / 16) * out;
  const cta: string = L.o.cta;
  if (cta === 'like') {
    const press = k > 40 ? 1 : 0;
    const bump = press ? 1 + 0.25 * Math.max(0, Math.sin(clamp((k - 40) / 14) * Math.PI)) : 1;
    const cx = lerp(1900, 1750, eOut(k / 36)), cy = lerp(420, 215, eOut(k / 36));
    return <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', right: 50, top: 165, transform: `scale(${pop * bump})`, transformOrigin: 'right center', display: 'flex', alignItems: 'center', gap: 12, padding: '14px 30px', borderRadius: 50, background: press ? 'linear-gradient(180deg,#3ea6ff,#1877f2)' : '#ffffff', color: press ? '#fff' : '#111', fontFamily: 'Lilita', fontSize: 38, boxShadow: '0 10px 30px rgba(0,0,0,.4)'}}>
        <svg width={40} height={40} viewBox="0 0 24 24"><path d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6c-.4.4-.6.9-.6 1.4V19a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z" fill={press ? '#fff' : '#111'} /></svg>
        {press ? '¡HECHO!' : 'LIKE'}
      </div>
      {k < 70 && <svg style={{position: 'absolute', left: cx, top: cy, opacity: out}} width={46} height={56} viewBox="0 0 20 24"><path d="M2 1 L2 19 L6.5 15 L9.5 22 L12.5 20.7 L9.6 14 L15.5 14 Z" fill="#fff" stroke="#000" strokeWidth={1.4} strokeLinejoin="round" /></svg>}
    </div>;
  }
  const txt = cta.split(':')[1] || '';
  const typed = txt.slice(0, Math.floor(clamp((k - 8) / 30) * txt.length));
  return <div style={{position: 'absolute', right: 40, top: 165, transform: `scale(${pop})`, transformOrigin: 'right center', display: 'flex', alignItems: 'center', gap: 14, padding: '14px 32px 14px 20px', borderRadius: 50, background: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,.4)'}}>
    <svg width={40} height={40} viewBox="0 0 24 24"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2z" fill="#e5383b" /><circle cx={8} cy={10.5} r={1.4} fill="#fff" /><circle cx={12} cy={10.5} r={1.4} fill="#fff" /><circle cx={16} cy={10.5} r={1.4} fill="#fff" /></svg>
    <div style={{fontFamily: 'Lilita', fontSize: 36, color: txt === '♥' ? '#e5383b' : '#1b1430', minWidth: 40}}>{typed}{typed.length < txt.length || (f % 40) < 20 ? '|' : ''}</div>
  </div>;
};

// ---------------------------------------------------------------- characters
type Actor = {c: string; x: number; y: number; r: number; e: Expr; look?: number; lookY?: number};
const Char: React.FC<{a: Actor; f: number; ex?: {dy?: number; rot?: number; sx?: number; sy?: number; acc?: string[]; wet?: number; still?: boolean}}> = ({a, f, ex = {}}) => {
  const st = sty(a.c);
  const A = amp(a.c, f);
  const bob = ex.still ? 0 : Math.sin(f * st.sp + st.ph) * st.amp;
  const hopPh = st.hopEvery && !ex.still ? (f + st.ph * 30) % st.hopEvery : 999;
  const hop = hopPh < 16 ? Math.sin((hopPh / 16) * Math.PI) * st.amp * 3 : 0;
  const talk = A * st.sq;
  const sy = (1 + talk * 0.9 - (hopPh < 3 ? 0.06 : 0)) * (ex.sy || 1);
  const sx = (1 - talk * 0.55 + (hopPh < 3 ? 0.06 : 0)) * (ex.sx || 1);
  const tilt = (ex.still ? 0 : Math.sin(f * st.sp * 0.7 + st.ph * 2) * st.tilt) + A * 4 * Math.sin(f * 0.35 + st.ph) + (ex.rot || 0);
  const y = a.y - Math.abs(bob) * 0.4 - hop - A * 8 + (ex.dy || 0);
  const shadowS = 1 - clamp((a.y - y) / 300) * 0.5;
  return <div style={{position: 'absolute', left: a.x - a.r * 2.2, top: y - a.r * 2.2, width: a.r * 4.4, height: a.r * 4.4}}>
    {!ex.still && <div style={{position: 'absolute', left: a.r * 2.2 - a.r * 0.9 * shadowS, top: a.r * 2.2 + a.r * 0.92 + (a.y - y), width: a.r * 1.8 * shadowS, height: a.r * 0.3 * shadowS, borderRadius: '50%', background: 'radial-gradient(rgba(10,5,25,.4), rgba(10,5,25,0) 70%)'}} />}
    <Ball c={bc(a.c)} r={a.r} e={a.e} t={f} look={a.look || 0} lookY={a.lookY || 0} blinkSeed={(a.c.charCodeAt(0) + a.c.charCodeAt(1)) % 9} sx={sx} sy={sy} rot={tilt} acc={ex.acc || ACC[a.c] || []} wet={ex.wet} />
  </div>;
};

// ---------------------------------------------------------------- shared (clock, call card, counter, party)
const parseClock = (s: string) => { const m = s.match(/(\d+):(\d+)/)!; return +m[1] * 60 + +m[2]; };
const fmtClock = (mins: number) => { const h = Math.floor(mins / 60) % 24; const m = Math.floor(mins % 60); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
const clockAt = (f: number) => {
  let prev: any = null, cur: any = null;
  for (const s of SCENES) if (s.p.clock && s.start <= f) { if (cur && cur.p.clock !== s.p.clock) prev = cur; cur = s; }
  if (!cur) return {mins: 13 * 60 + 50, flash: 0};
  const target = parseClock(cur.p.clock);
  let first = cur; for (const s of SCENES) if (s.p.clock === cur.p.clock && s.start <= f) { first = s; break; }
  if (!prev) return {mins: target, flash: 0};
  const u = eIO((f - first.start) / 45);
  return {mins: lerp(parseClock(prev.p.clock), target, u), flash: clamp(1 - (f - first.start) / 55)};
};
const Rain: React.FC<{f: number; n: number; w: number; h: number; sp?: number; a?: number; slant?: number}> = ({f, n, w, h, sp = 22, a = 0.55, slant = 4}) => <g>
  {Array.from({length: n}, (_, i) => { const x = (hash(i * 3) * (w + 60) + f * slant * 0.2) % (w + 60) - 30; const y = (hash(i * 7) * h + f * sp * (0.7 + hash(i) * 0.6)) % (h + 40) - 40; return <line key={i} x1={x} y1={y} x2={x - slant} y2={y + 26} stroke="#dfe9ff" strokeWidth={2} opacity={a * (0.5 + hash(i * 5) * 0.5)} strokeLinecap="round" />; })}
</g>;
// big talking get-well card (the absent country speaks through it)
const BigCard: React.FC<{f: number}> = ({f}) => {
  const w = WINS.find((w) => f >= w.a && f < w.b + 34);
  if (!w) return null;
  const k = f - w.a, out = f - w.b;
  const inU = w.arrive ? eOut(k / 26) : back(k / 16);
  let x = 1440, y = 560, sc = 1, rot = 0, op = 1;
  if (w.arrive) { x = lerp(2250, 1440, inU); rot = lerp(25, -3, inU); } else { sc = inU; }
  if (out > 0) { // fly to the windowsill
    const idx = ARRIVALS.findIndex((a) => a.c === w.c); const u = eIO(out / 34);
    const tx = 1700 + 0 * idx, ty = 960;
    x = lerp(x, tx + (idx >= 6 ? 0 : 0), u); y = lerp(y, ty, u); sc = lerp(sc, 0.12, u); rot = lerp(rot, 0, u); op = 1;
  }
  const A = amp(w.c, f);
  const st = sty(w.c);
  return <div style={{position: 'absolute', left: x - 230, top: y - 290, width: 460, height: 580, transform: `scale(${sc}) rotate(${rot + Math.sin(f * 0.05) * 1.2}deg)`, opacity: op, transformOrigin: 'center center'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: '#fffaf0', border: `7px solid ${INK}`, boxShadow: '0 24px 50px rgba(0,0,0,.45)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, overflow: 'hidden'}}><svg width={460} height={150} viewBox="0 0 460 150" preserveAspectRatio="none"><Flag c={w.c} w={460} h={150} /></svg></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, height: 8, background: INK}} />
      <div style={{position: 'absolute', left: 18, top: 18, padding: '6px 16px', borderRadius: 12, background: INK, color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, letterSpacing: 1.5}}>✆ VIDEOLLAMADA</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: 'Lilita', fontSize: 46, color: INK}}>{NAME[w.c]}</div>
      <div style={{position: 'absolute', left: 30, right: 30, top: 232, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, lineHeight: 1.15, color: '#c1121f'}}>{MSG[w.c]}</div>
      <div style={{position: 'absolute', left: 230 - 110 * 2.2, top: 440 - 110 * 2.2 + Math.sin(f * st.sp + st.ph) * st.amp * 0.5}}>
        <div style={{width: 110 * 4.4, height: 110 * 4.4}}><Ball c={w.c} r={110} e={A > 0.05 ? 'happy' : 'normal'} t={f} look={-0.8} sx={1 - A * 0.05} sy={1 + A * 0.08} rot={Math.sin(f * st.sp * 0.7 + st.ph) * st.tilt + A * 5 * Math.sin(f * 0.4)} acc={ACC[w.c] || []} blinkSeed={4} /></div>
      </div>
    </div>
  </div>;
};

const Counter: React.FC<{f: number; show: number}> = ({f, show}) => {
  const n = nCards(f), v = nVisited(f);
  if (show <= 0 || n === 0) return null;
  const lastA = ARRIVALS[n - 1].a + 40; const bump = 1 + 0.18 * Math.max(0, Math.sin(clamp((f - lastA) / 16) * Math.PI));
  const vA = v === 1 ? visitLine!.start + 20 : crowdScene ? crowdScene.start + 70 : 0; const vb = v ? 1 + 0.3 * Math.max(0, Math.sin(clamp((f - vA) / 18) * Math.PI)) : 1;
  const first = ARRIVALS[0].a + 40; const pop = back((f - first) / 18) * show;
  return <div style={{position: 'absolute', right: 34, bottom: 30, width: 330, transform: `scale(${pop}) rotate(-2deg)`, transformOrigin: 'bottom right'}}>
    <div style={{background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 14, padding: '12px 18px 10px', boxShadow: '0 10px 0 rgba(27,20,48,.5)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 38px, rgba(80,120,200,.18) 38px 40px)'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 27, color: '#c1121f', textAlign: 'center'}}>¿QUIÉN VINO AL ASADO?</div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: INK, marginTop: 4}}><span>✆ Cancelaron</span><span style={{fontFamily: 'Lilita', fontSize: 40, transform: `scale(${bump})`}}>{n}</span></div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: INK}}><span>♥ Vinieron</span><span style={{fontFamily: 'Lilita', fontSize: 40, color: v ? '#2a9d8f' : '#c1121f', transform: `scale(${vb})`}}>{v}</span></div>
    </div>
  </div>;
};

const Balloons: React.FC<{f: number; k: number}> = ({f, k}) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
  {Array.from({length: 16}, (_, i) => {
    const x0 = 80 + hash(i * 11) * 1760, delay = hash(i * 5) * 50, u = eOut((k - delay) / 70);
    const x = x0 + Math.sin(f / 40 + i) * 14, y = lerp(1200, 120 + hash(i * 3) * 260, u);
    const col = ['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#ffffff', '#f4a261'][i % 7];
    return <g key={i}><path d={`M${x},${y + 52} q${8},40 ${-4},90`} stroke="#555" strokeWidth={2} fill="none" /><ellipse cx={x} cy={y} rx={42} ry={52} fill={col} stroke={INK} strokeWidth={4} /><ellipse cx={x - 14} cy={y - 18} rx={9} ry={14} fill="#fff" opacity={0.5} /><path d={`M${x - 6},${y + 52} l6,8 l6,-8 Z`} fill={col} stroke={INK} strokeWidth={3} /></g>;
  })}
</svg>;
const Bunting: React.FC<{f: number; k: number}> = ({f, k}) => {
  const fl = ['PE', 'BO', 'JP', 'US', 'ES', 'MX', 'AR', 'CN', 'BR', 'CO', 'CL', 'PE', 'BO', 'CH', 'PE'];
  const u = eOut(k / 50);
  return <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
    <path d={`M0,${lerp(-80, 150, u)} Q960,${lerp(-40, 260, u)} 1920,${lerp(-80, 150, u)}`} stroke={INK} strokeWidth={4} fill="none" />
    {fl.map((c, i) => { const t = (i + 0.5) / fl.length; const x = t * 1920; const y = lerp(-80, 150, u) + (lerp(-40, 260, u) - lerp(-80, 150, u)) * 2 * t * (1 - t) * 2; return <g key={c} transform={`translate(${x},${y}) rotate(${Math.sin(f / 20 + i) * 5})`}><clipPath id={`bt${i}`}><path d="M-30,0 L30,0 L0,56 Z" /></clipPath><g clipPath={`url(#bt${i})`}><g transform="translate(-34,0)"><Flag c={c} w={68} h={56} /></g></g><path d="M-30,0 L30,0 L0,56 Z" fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" /></g>; })}
  </svg>;
};

// ---------------------------------------------------------------- the patio (illustrated backgrounds + animated fire + HUDs)
const BGS: Record<string, string> = {day: 'bg/ar_patio.jpg', eve: 'bg/ar_patio.jpg', night: 'bg/ar_terrace.jpg', party: 'bg/ar_terrace.jpg'};
const FIRE: Record<string, [number, number, number]> = {day: [390, 575, 1], eve: [390, 575, 1], night: [255, 655, 1], party: [255, 655, 1]};
const CHECK: string[] = TL.check || [];
const checkAt = (f: number) => { let c = -1, at = -1; for (const s of SCENES) if (s.start <= f && s.p.check !== undefined) { c = Math.max(c, s.p.check); if (s.p.check === c) at = s.start; } return {c, at}; };
const Fire: React.FC<{f: number; x: number; y: number; k: number}> = ({f, x, y, k}) => <svg style={{position: 'absolute', left: x - 170, top: y - 260, mixBlendMode: 'screen'}} width={340} height={340}>
  <defs><radialGradient id="emb" cx="0.5" cy="0.8" r="0.6"><stop offset="0" stopColor="#ffb347" stopOpacity={0.9 * k} /><stop offset="0.5" stopColor="#ff5a1f" stopOpacity={0.45 * k} /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0" /></radialGradient></defs>
  <ellipse cx={170} cy={270} rx={150 + Math.sin(f * 0.21) * 8} ry={70 + Math.sin(f * 0.33) * 6} fill="url(#emb)" />
  {Array.from({length: 14}, (_, i) => { const ph = ((f * (0.9 + hash(i) * 0.8) + i * 37) % 120) / 120; return <circle key={i} cx={100 + hash(i * 7) * 140 + Math.sin(f * 0.1 + i) * 10} cy={280 - ph * 230} r={3 + hash(i) * 3} fill="#ffcf6b" opacity={(1 - ph) * k} />; })}
</svg>;
const Smoke: React.FC<{f: number; x: number; y: number; k: number}> = ({f, x, y, k}) => <svg style={{position: 'absolute', left: x - 200, top: y - 560}} width={400} height={560}>
  {Array.from({length: 7}, (_, i) => { const ph = ((f + i * 40) % 280) / 280; return <circle key={i} cx={200 + Math.sin(ph * 5 + i) * 40 + ph * 60} cy={520 - ph * 480} r={30 + ph * 70} fill="#e9e4dc" opacity={(1 - ph) * 0.28 * k} />; })}
</svg>;
const ClockHud: React.FC<{f: number; night: number}> = ({f, night}) => {
  const {mins, flash} = clockAt(f);
  return <div style={{position: 'absolute', right: 40, top: 32, display: 'flex', alignItems: 'center', gap: 14, padding: '10px 22px', borderRadius: 18, background: 'rgba(20,16,36,.88)', border: '3px solid rgba(255,255,255,.18)', transform: `scale(${1 + flash * 0.12})`, transformOrigin: 'right top'}}>
    <svg width={44} height={44} viewBox="-22 -22 44 44">{night > 0.5 ? <path d="M6,-16 A16,16 0 1 0 14,8 A12,12 0 1 1 6,-16 Z" fill="#ffe08a" /> : <g><circle r={9} fill="#ffd166" />{Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={-13} x2={0} y2={-19} stroke="#ffd166" strokeWidth={3} transform={`rotate(${i * 45 + f * 0.5})`} />)}</g>}</svg>
    <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#cfd3ff', letterSpacing: 1}}>DOMINGO</div>
    <div style={{fontFamily: 'Lilita', fontSize: 44, color: flash > 0.2 ? '#ffd166' : '#7ef0b0'}}>{fmtClock(mins)}</div>
  </div>;
};
const Checklist: React.FC<{f: number; show: number}> = ({f, show}) => {
  const {c, at} = checkAt(f); if (c < 0 || show <= 0) return null;
  const pop = back((f - SCENES.find((s) => s.p.check === 0)!.start) / 18) * show;
  return <div style={{position: 'absolute', left: 34, bottom: 30, width: 400, transform: `scale(${pop}) rotate(-1.5deg)`, transformOrigin: 'bottom left'}}>
    <div style={{background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 14, padding: '10px 18px 8px', boxShadow: '0 10px 0 rgba(27,20,48,.5)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 38px, rgba(80,120,200,.18) 38px 40px)'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 30, color: '#c1121f', textAlign: 'center'}}>EL ASADO DE HOY</div>
      {CHECK.map((t, i) => { const on = i <= c; const u = on ? (i === c ? back((f - at - 30) / 14) : 1) : 0; return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 23, color: on ? INK : '#9a9488', height: 38}}>
        <div style={{width: 28, height: 28, border: `3px solid ${INK}`, borderRadius: 6, background: '#fff', position: 'relative'}}>{on && <div style={{position: 'absolute', left: -2, top: -14, fontFamily: 'Lilita', fontSize: 38, color: '#2a9d8f', transform: `scale(${u})`}}>✔</div>}</div>{t}</div>; })}
    </div>
  </div>;
};
const CROWD_POS: Record<string, [number, number, number]> = {
  CL: [1180, 860, 100], UY: [1420, 900, 90], BR: [520, 960, 86], US: [1660, 960, 88], KR: [300, 880, 78], IN: [700, 760, 78], JP: [1530, 740, 74], MX: [1820, 800, 82], CO: [1080, 1000, 80],
  DE: [130, 990, 80], ES: [1300, 720, 74], AU: [1790, 1010, 80],
};
const crowdEnter = (c: string, k: number, tx: number, ty: number) => {
  const i = CROWD.indexOf(c); const d0 = i * 6;
  const u = clamp((k - d0) / (c === 'JP' ? 30 : c === 'US' ? 34 : c === 'IN' ? 56 : 42));
  const sx = 2100, sy = 760;
  let x = lerp(sx, tx, c === 'KR' ? Math.floor(u * 5) / 5 + eOut((u * 5) % 1) / 5 : eOut(u)), y = lerp(sy, ty, eOut(u)), rot = 0;
  if (c === 'US') y -= Math.sin(u * Math.PI) * 300;
  if (c === 'MX') rot = (1 - u) * -360;
  if (c === 'BR') rot = (1 - eOut(u)) * 540;
  if (c === 'CO' || c === 'UY') y -= Math.abs(Math.sin(u * Math.PI * 3)) * 60 * (1 - u);
  if (c === 'IN') y -= Math.sin(u * Math.PI) * 120;
  return {x, y, rot, vis: k >= d0};
};
const Patio: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p, k = f - s.start, s0 = s.start, s1 = s.end;
  const tod = p.tod || 'day';
  let prevTod = tod, first = s; for (let i = s.i - 1; i >= 0; i--) { if (SCENES[i].type !== 'patio') break; if (SCENES[i].p.tod !== tod) { prevTod = SCENES[i].p.tod; break; } first = SCENES[i]; }
  const xu = prevTod !== tod && BGS[prevTod] !== BGS[tod] ? eIO((f - first.start) / 70) : 1;
  const night = tod === 'night' || tod === 'party' ? 1 : 0;
  const hop = optAt(f, 'hop', s0, s1); const shake = optAt(f, 'shake', s0, s1);
  let eAR: Expr = (lastOpt(f, 'expr').v as Expr) || 'happy';
  const lastL = lineAt(f);
  const cardOn = WINS.some((w) => f >= w.a && f < w.b + 34);
  const cast: string[] = p.cast || []; const crowd = !!p.crowd, final = !!p.final;
  if (crowd) eAR = lastL && lastL.spk === 'AR' && lastL.o.expr ? lastL.o.expr : final ? 'happy' : 'laugh';
  let look = 0.5; if (lastL && f < lastL.end + 30) { if (cardOn || lastL.spk === 'CL' || crowd) look = 1.1; else if (lastL.spk === 'N') look = 0.2; }
  const shakeX = shake.v && f - shake.at < 30 ? Math.sin(f * 2.1) * 9 * (1 - (f - shake.at) / 30) : 0;
  const hopY = hop.v && f - hop.at < 36 ? -Math.sin(((f - hop.at) / 36) * Math.PI) * 50 : 0;
  const lonely = tod === 'night' && !cast.length ? 1 : 0;
  const fireK = lonely ? 0.35 : tod === 'eve' && p.music === 'lonely' ? 0.6 : 1;
  const cam = 1.03 + 0.015 * Math.sin((f - s0) / 400);
  const [fx, fy] = FIRE[tod];
  const food = optAt(f, 'food', 0, 1e9), wine = optAt(f, 'wine', 0, 1e9);
  const tint = tod === 'eve' ? 0.18 : 0;
  return <AbsoluteFill style={{overflow: 'hidden', transform: `translateX(${shakeX}px)`, background: '#1b1430'}}>
    <AbsoluteFill style={{transform: `scale(${cam})`}}>
      {xu < 1 && <Img src={staticFile(BGS[prevTod])} style={{position: 'absolute', width: W, height: H}} />}
      <Img src={staticFile(BGS[tod])} style={{position: 'absolute', width: W, height: H, opacity: xu}} />
      <Fire f={f} x={fx} y={fy} k={fireK} /><Smoke f={f} x={fx} y={fy - 60} k={fireK} />
    </AbsoluteFill>
    {tint > 0 && <AbsoluteFill style={{background: `rgba(255,140,60,${tint})`, mixBlendMode: 'soft-light'}} />}
    {lonely > 0 && <AbsoluteFill style={{background: 'rgba(10,14,40,.28)'}} />}
    {/* Argentina, the asador */}
    <Char a={{c: 'AR', x: crowd ? 860 : 900, y: (crowd ? 830 : 860) + hopY, r: 125, e: eAR, look}} f={f} ex={{acc: crowd ? ['beret', 'partyhat'] : ['beret']}} />
    {/* Chile arrives */}
    {cast.includes('CL') && (() => {
      const ent = p.enter === 'CL' ? eOut((k - 40) / 60) : 1;
      const x = crowd ? CROWD_POS.CL[0] : lerp(2150, 1250, ent), y = crowd ? CROWD_POS.CL[1] : 860 - Math.abs(Math.sin(ent * Math.PI * 3)) * 40 * (1 - ent);
      const clE: Expr = crowd ? 'laugh' : (lastL && lastL.spk === 'CL' && f < lastL.end + 20 ? 'happy' : 'calm');
      return <>
        <Char a={{c: 'CL', x, y, r: 110, e: clE, look: -1}} f={f} ex={{acc: crowd ? ['beanie', 'partyhat'] : ['beanie', 'snowcap']}} />
        {food.v && f >= food.at && <svg style={{position: 'absolute', left: x - 260, top: y + 10, transform: `scale(${back((f - food.at) / 14)})`}} width={170} height={110} viewBox="0 0 170 110"><ellipse cx={85} cy={86} rx={80} ry={18} fill="#fff" stroke={INK} strokeWidth={4} />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${36 + i * 48},${68 - (i === 1 ? 12 : 0)})`}><path d="M-30,0 A30,26 0 0 1 30,0 Z" fill="#e0a14a" stroke={INK} strokeWidth={4} /><path d="M-24,-2 q6,-6 12,0 q6,-6 12,0 q6,-6 12,0 q6,-6 12,0" stroke="#a8682a" strokeWidth={3} fill="none" /></g>)}</svg>}
        {wine.v && f >= wine.at && <svg style={{position: 'absolute', left: x + 90, top: y - 120, transform: `scale(${back((f - wine.at) / 14)}) rotate(8deg)`}} width={70} height={200} viewBox="0 0 70 200"><path d="M24,0 h22 v50 q24,16 24,46 v96 q0,8 -8,8 h-54 q-8,0 -8,-8 v-96 q0,-30 24,-46 Z" fill="#5a1630" stroke={INK} strokeWidth={4} /><rect x={8} y={110} width={54} height={50} rx={4} fill="#f6efe0" stroke={INK} strokeWidth={3} /><path d="M16,124 h38 M16,138 h30" stroke="#5a1630" strokeWidth={4} /></svg>}
      </>;
    })()}
    {crowd && CROWD.map((c) => {
      const [tx, ty, r] = CROWD_POS[c];
      const en = crowdScene && s.start === crowdScene.start ? crowdEnter(c, k, tx, ty) : {x: tx, y: ty, rot: 0, vis: true};
      if (!en.vis) return null;
      return <Char key={c} a={{c, x: en.x, y: en.y, r, e: c === 'JP' || c === 'IN' ? 'happy' : 'laugh', look: en.x < 900 ? 1 : -1}} f={f + CROWD.indexOf(c) * 11} ex={{rot: en.rot}} />;
    })}
    {crowd && <Balloons f={f} k={crowdScene ? f - crowdScene.start : k} />}
    {crowd && <Bunting f={f} k={crowdScene ? f - crowdScene.start : k} />}
    {crowd && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 50}, (_, i) => { const x = (hash(i) * W + Math.sin(f / 40 + i) * 40) % W; const y = (hash(i * 9) * H + f * (2 + hash(i * 4) * 3)) % H; return <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={['#75AADB', '#ffffff', '#ffd166', '#D52B1E', '#2a9d8f'][i % 5]} transform={`rotate(${f * 4 + i * 37} ${x + 6} ${y + 10})`} />; })}</svg>}
    <ClockHud f={f} night={night} />
    <Checklist f={f} show={crowd ? 0 : 1} />
    <BigCard f={f} />
    <Counter f={f} show={1} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- night crossing of the Andes (Chile)
const Andes: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const st = optAt(f, 'andes', s0, s1); const stage = (st.v as number) || 0;
  const scroll = k * (stage >= 2 ? 7 : 4.5);
  const cx = lerp(560, 1000, eOut(k / 200));
  return <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg,#0d1433,#27346b 60%,#3d4f8a)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      {Array.from({length: 70}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={hash(i * 5) * 500} r={1 + hash(i) * 2} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f * 0.03 + i))} />)}
      <circle cx={1580} cy={170} r={60} fill="#f4f1de" opacity={0.95} />
      <g transform={`translate(${-(scroll * 0.15) % 700},0)`}>{Array.from({length: 5}, (_, j) => <g key={j} transform={`translate(${j * 700},0)`}><path d="M-100,760 L180,260 L330,420 L470,200 L760,760 Z" fill="#4b5a8c" /><path d="M180,260 L240,370 L200,350 L160,400 L130,330 Z M470,200 L530,320 L480,300 L440,350 L420,290 Z" fill="#eef3ff" /></g>)}</g>
      <g transform={`translate(${-(scroll * 0.5) % 900},0)`}>{Array.from({length: 4}, (_, j) => <g key={j} transform={`translate(${j * 900},0)`}><path d="M-120,900 L250,420 L520,700 L760,480 L1020,900 Z" fill="#33406e" stroke={INK} strokeWidth={5} /><path d="M250,420 L320,520 L270,500 L220,560 L190,500 Z M760,480 L820,570 L780,555 L730,600 L705,550 Z" fill="#ffffff" /></g>)}</g>
      <path d="M0,880 C400,840 800,900 1200,860 C1500,830 1700,870 1920,850 L1920,1080 L0,1080 Z" fill="#e9eef8" stroke="#b8c7dc" strokeWidth={4} />
      {/* the road sign */}
      <g transform={`translate(${1500 - (scroll % 2600)},700)`}><rect x={-6} y={0} width={12} height={180} fill="#6b5a45" /><rect x={-190} y={-110} width={380} height={110} rx={10} fill="#1f6f3f" stroke="#fff" strokeWidth={6} /><text y={-62} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#fff">PASO CRISTO REDENTOR</text><text y={-20} textAnchor="middle" fontFamily="Lilita" fontSize={32} fill="#ffd166">ARGENTINA →</text></g>
      {Array.from({length: stage >= 2 ? 130 : 70}, (_, i) => { const x = (hash(i * 3) * (W + 100) - f * (2 + hash(i) * 2)) % (W + 100); const y = (hash(i * 7) * H + f * (2.5 + hash(i * 2) * 3)) % H; return <circle key={i} cx={x < 0 ? x + W + 100 : x} cy={y} r={2 + hash(i * 9) * 4} fill="#fff" opacity={0.85} />; })}
    </svg>
    <Char a={{c: 'CL', x: cx, y: 820 - Math.abs(Math.sin(f * 0.18)) * 26, r: 110, e: stage >= 1 ? 'proud' : 'calm', look: 1}} f={f} ex={{acc: ['beanie', 'snowcap'], rot: Math.sin(f * 0.18) * 6}} />
    <svg style={{position: 'absolute', left: cx - 200, top: 860}} width={160} height={40}>{[0, 1, 2].map((i) => <ellipse key={i} cx={140 - i * 50 - ((k * 4.5) % 50)} cy={20} rx={16} ry={7} fill="#b8c7dc" opacity={0.7 - i * 0.2} />)}</svg>
    <div style={{position: 'absolute', left: 40, bottom: 40, padding: '12px 26px', borderRadius: 14, background: 'rgba(20,16,36,.85)', fontFamily: 'Lilita', fontSize: 40, color: '#ffd166', letterSpacing: 2, transform: `translateY(${(1 - eOut(k / 20)) * 80}px)`}}>MIENTRAS TANTO · LOS ANDES</div>
  </AbsoluteFill>;
};


// ---------------------------------------------------------------- flashback: dawn at Machu Picchu, the stairs, the alpaca
const Alpaca: React.FC<{x: number; y: number; s: number; f: number; chew?: boolean; look?: number}> = ({x, y, s, f, chew = true, look = -1}) => {
  const jaw = chew ? Math.sin(f * 0.35) * 3 : 0, bob = Math.sin(f * 0.07) * 3;
  return <g transform={`translate(${x},${y + bob}) scale(${s * look},${s})`}>
    <ellipse cx={10} cy={6} rx={92} ry={20} fill="rgba(20,10,30,.25)" />
    {[-55, -25, 25, 55].map((lx, i) => <rect key={i} x={lx - 9} y={-40} width={18} height={44} rx={8} fill="#efe6d6" stroke={INK} strokeWidth={5} />)}
    <ellipse cx={0} cy={-70} rx={88} ry={56} fill="#f7f0e3" stroke={INK} strokeWidth={6} />
    {Array.from({length: 9}, (_, i) => <circle key={i} cx={-70 + i * 18} cy={-118 + Math.sin(i) * 4} r={14} fill="#f7f0e3" stroke={INK} strokeWidth={4} />)}
    <path d="M-60,-100 C-80,-160 -86,-200 -78,-240 L-40,-240 C-40,-200 -34,-150 -20,-110 Z" fill="#f7f0e3" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={-62} cy={-262} rx={40} ry={34} fill="#f7f0e3" stroke={INK} strokeWidth={6} />
    {Array.from({length: 5}, (_, i) => <circle key={i} cx={-86 + i * 12} cy={-292} r={11} fill="#f7f0e3" stroke={INK} strokeWidth={3} />)}
    <path d="M-84,-288 l-10,-34 l18,14 Z M-48,-290 l4,-36 l12,20 Z" fill="#e8d9c2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={-92} cy={-252 + jaw * 0.3} rx={16} ry={12 + jaw * 0.3} fill="#e8d9c2" stroke={INK} strokeWidth={4} />
    <circle cx={-72} cy={-268} r={8} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={-74} cy={-267} r={4} fill={INK} />
    <circle cx={-50} cy={-270} r={8} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={-52} cy={-269} r={4} fill={INK} />
    <path d="M-80,-280 l14,4 M-56,-282 l12,-2" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    {[0, 1, 2].map((i) => <rect key={i} x={-60} y={-150 + i * 12} width={40} height={8} fill={['#e63946', '#ffd166', '#2a9d8f'][i]} />)}
  </g>;
};
const Flash: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const fl = optAt(f, 'fl', s0, s1); const st = (fl.v as number) || 0;
  const hitT = (() => { for (const l of LINES) if (l.o.fl === 3 && l.start >= s0 && l.start < s1) return l.start - 50; return 1e9; })();
  const hp = f - hitT;
  // stairs scroll while climbing; stop at the top
  const climb = hp < 0 ? f - s0 : hitT - s0;
  const scroll = climb * (st >= 2 ? 6 : 9);
  const stepW = 150, stepH = 64;
  const stepPh = (scroll % stepW) / stepW;
  let bx = 700, by = 760 - Math.abs(Math.sin(stepPh * Math.PI)) * 46, brot = Math.sin(f * 0.5) * 5, be: Expr = st === 2 ? 'laugh' : 'proud';
  if (st >= 2 && hp < 0) bx = lerp(700, 1010, eIO((f - fl.at) / 110));
  if (hp >= 0) { const u = clamp(hp / 70); bx = lerp(1010, 420, eOut(u)); by = 700 - Math.sin(u * Math.PI) * 260 + u * 160 + Math.abs(Math.sin(u * Math.PI * 4)) * -40 * (1 - u); brot = -hp * 16; be = 'shock'; if (hp >= 70) { by = 900; brot = -90; be = st >= 4 ? 'cry' : 'dead'; } }
  const dawn = clamp(k / 400);
  return <AbsoluteFill style={{overflow: 'hidden', filter: 'sepia(0.25) saturate(1.05)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      <defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dawn > 0.5 ? '#6fa8dc' : '#3d4f8a'} /><stop offset="0.6" stopColor="#f6b17a" /><stop offset="1" stopColor="#ffd9a0" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#dawn)" />
      <circle cx={1500} cy={lerp(620, 300, dawn)} r={90} fill="#ffe08a" opacity={0.9} />
      {/* far Andes */}
      <g transform={`translate(${-(scroll * 0.08) % 400},0)`}>{Array.from({length: 7}, (_, j) => <path key={j} d={`M${j * 400 - 200},640 L${j * 400 - 40},${300 + (j % 3) * 40} L${j * 400 + 60},${380 + (j % 2) * 30} L${j * 400 + 200},${260 + (j % 2) * 60} L${j * 400 + 360},640 Z`} fill="#6c7fa6" opacity={0.75} />)}</g>
      {/* Huayna Picchu + citadel terraces appear near the top */}
      <g transform={`translate(${lerp(2200, 1380, eOut((st >= 2 ? f - fl.at : 0) / 90))},0)`}>
        <path d="M-260,700 C-200,520 -120,260 -40,220 C20,200 60,260 120,420 C170,560 230,640 300,700 Z" fill="#3f7d4f" stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-300 + i * 30} y={560 + i * 28} width={420 - i * 40} height={22} fill="#8a9a6a" stroke={INK} strokeWidth={3} />)}
        {[0, 1, 2].map((i) => <g key={i} transform={`translate(${-250 + i * 70},530)`}><rect width={52} height={34} fill="#b8a98a" stroke={INK} strokeWidth={3} /><path d="M-6,0 L26,-22 L58,0 Z" fill="#7a5a3a" stroke={INK} strokeWidth={3} /></g>)}
      </g>
      {/* near jungle hill */}
      <path d={`M0,760 C300,600 700,640 1000,560 C1300,480 1600,560 1920,520 L1920,1080 L0,1080 Z`} fill="#4e8f5a" />
      {/* the stone stairs (scrolling diagonally) */}
      <g transform={`translate(${-(scroll % stepW)},${(scroll % stepW) / stepW * stepH})`}>
        {Array.from({length: 18}, (_, i) => { const x = -300 + i * stepW, y = 1080 - i * stepH + 200; return <g key={i}><rect x={x} y={y - 40} width={stepW + 4} height={1080} fill={i % 2 ? '#a89f8c' : '#b5ac98'} stroke={INK} strokeWidth={5} /><path d={`M${x + 20},${y - 20} h40 M${x + 80},${y - 8} h50`} stroke="#8a8170" strokeWidth={4} /></g>; })}
      </g>
      {/* the alpaca on the top step */}
      {st >= 2 && <Alpaca x={1180} y={lerp(560, 600, 0)} s={0.95} f={f} look={-1} />}
      {st >= 2 && hp < 0 && <text x={1170} y={250} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke">¿"escaloncito"?</text>}
      {hp >= 0 && hp < 34 && <text x={1060} y={420} textAnchor="middle" fontFamily="Lilita" fontSize={170} fill="#ffd166" stroke={INK} strokeWidth={11} paintOrder="stroke" transform={`rotate(-8 1060 420)`}>¡PUM!</text>}
      {hp >= 0 && hp < 60 && Array.from({length: 14}, (_, i) => { const a = -Math.PI * (0.1 + hash(i) * 0.8), v = 5 + hash(i * 3) * 9; return <circle key={i} cx={1040 + Math.cos(a) * v * hp} cy={640 + Math.sin(a) * v * hp + 0.3 * hp * hp} r={8} fill="#f7f0e3" stroke={INK} strokeWidth={3} opacity={1 - hp / 60} />; })}
    </svg>
    <Char a={{c: 'PE', x: bx, y: by, r: 104, e: be, look: 1}} f={f} ex={{rot: brot, acc: ['chullo']}} />
    {hp >= 70 && st >= 4 && <svg style={{position: 'absolute', left: bx - 100, top: by - 200}} width={200} height={100}>{[0, 1, 2].map((i) => { const a = f * 0.1 + i * 2.1; return <text key={i} x={100 + Math.cos(a) * 70} y={60 + Math.sin(a) * 20} fontSize={36} fill="#ffd166" stroke={INK} strokeWidth={2}>★</text>; })}</svg>}
    <div style={{position: 'absolute', left: 40, bottom: 40, padding: '12px 26px', borderRadius: 14, background: 'rgba(30,26,20,.85)', fontFamily: 'Lilita', fontSize: 40, color: '#ffd166', letterSpacing: 2, transform: `translateY(${(1 - eOut(k / 20)) * 80}px)`}}>TRES DÍAS ANTES · CUSCO</div>
    <AbsoluteFill style={{boxShadow: 'inset 0 0 220px rgba(40,25,10,.55)'}} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- history cutaways (beige illustrated style)
const PAPER = '#efe3c8', INK2 = '#3b2f24';
const CutFrame: React.FC<{k: number; label: string; year: string; children: any}> = ({k, label, year, children}) => <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
  <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
    {Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i * 13) * W} cy={hash(i * 7) * H} r={40 + hash(i) * 120} fill="#e6d6b4" opacity={0.25} />)}
  </svg>
  {children}
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 74, background: 'rgba(59,47,36,.92)', transform: `translateY(${(1 - eOut(k / 18)) * 80}px)`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px'}}>
    <div style={{fontFamily: 'Lilita', fontSize: 38, color: '#f6e7c1', letterSpacing: 2}}>{label}</div>
    <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: '#ffd166', letterSpacing: 2}}>{year}</div>
  </div>
  <AbsoluteFill style={{boxShadow: 'inset 0 0 200px rgba(90,60,20,.35)'}} />
</AbsoluteFill>;
const FlagPole: React.FC<{c: string; x: number; y: number; w: number; f: number; s?: number}> = ({c, x, y, w, f, s = 1}) => {
  const h = w * 0.66; const wav = (i: number) => Math.sin(f * 0.12 + i) * 5;
  return <g transform={`translate(${x},${y}) scale(${s})`}><line x1={0} y1={0} x2={0} y2={h * 3} stroke={INK2} strokeWidth={6} /><circle cy={-4} r={7} fill="#c9a227" stroke={INK2} strokeWidth={3} />
    <clipPath id={`fp${c}${x}`}><path d={`M0,0 Q${w / 3},${wav(1)} ${(2 * w) / 3},${wav(2)} T${w},${wav(3)} V${h + wav(3)} Q${(2 * w) / 3},${h + wav(2)} ${w / 3},${h + wav(1)} T0,${h} Z`} /></clipPath>
    <g clipPath={`url(#fp${c}${x})`}><Flag c={c} w={w} h={h + 10} /></g>
    <path d={`M0,0 Q${w / 3},${wav(1)} ${(2 * w) / 3},${wav(2)} T${w},${wav(3)} V${h + wav(3)} Q${(2 * w) / 3},${h + wav(2)} ${w / 3},${h + wav(1)} T0,${h} Z`} fill="none" stroke={INK2} strokeWidth={4} />
  </g>;
};
const Peek: React.FC<{c: string; f: number; k: number; x?: number; e?: Expr}> = ({c, f, k, x = 1640, e = 'happy'}) => <div style={{position: 'absolute', left: x - 242, bottom: -60 + (1 - eOut((k - 20) / 20)) * -240 + 60, width: 484, height: 484}}>
  <Ball c={bc(c)} r={110} e={e} t={f} look={-1} lookY={-0.5} rot={-8 + Math.sin(f * 0.08) * 5} acc={ACC[c] || []} blinkSeed={2} sy={1 + amp(c, f) * 0.08} />
</div>;
const Big: React.FC<{x: number; y: number; k: number; t0: number; children: any; size?: number; color?: string; rot?: number}> = ({x, y, k, t0, children, size = 90, color = '#c1121f', rot = -4}) => <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back((k - t0) / 16)}) rotate(${rot}deg)`, fontFamily: 'Lilita', fontSize: size, color, WebkitTextStroke: `4px ${INK2}`, textShadow: `0 6px 0 ${INK2}`, whiteSpace: 'nowrap'}}>{children}</div>;

const Stamp: React.FC<{k: number}> = ({k}) => <div style={{position: 'absolute', right: 50, top: 40, transform: `rotate(6deg) scale(${back((k - 10) / 14)})`, padding: '8px 22px', border: `6px solid #2a9d8f`, borderRadius: 14, fontFamily: 'Lilita', fontSize: 44, color: '#2a9d8f', background: 'rgba(255,255,255,.75)'}}>✔ DATO REAL</div>;
const Pop: React.FC<{k: number; t0: number; x: number; y: number; children: any; r?: number}> = ({k, t0, x, y, children, r = 0}) => <g transform={`translate(${x},${y}) scale(${back((k - t0) / 16)}) rotate(${r})`}>{children}</g>;
const Num: React.FC<{k: number; t0: number; to: number; dur?: number}> = ({k, t0, to, dur = 50}) => <>{Math.round(to * eOut((k - t0) / dur)).toLocaleString('es-ES')}</>;
const Cow: React.FC<{s?: number}> = ({s = 1}) => <g transform={`scale(${s})`}>
  {[-40, -16, 18, 42].map((lx, i) => <rect key={i} x={lx - 7} y={10} width={14} height={34} rx={5} fill="#f4f1ea" stroke={INK2} strokeWidth={4} />)}
  <ellipse rx={62} ry={34} fill="#f4f1ea" stroke={INK2} strokeWidth={5} /><ellipse cx={-14} cy={-8} rx={18} ry={12} fill="#3b2f24" /><ellipse cx={24} cy={10} rx={12} ry={9} fill="#3b2f24" />
  <g transform="translate(-62,-22)"><ellipse rx={24} ry={20} fill="#f4f1ea" stroke={INK2} strokeWidth={5} /><ellipse cx={-10} cy={8} rx={12} ry={9} fill="#f2b8b8" stroke={INK2} strokeWidth={3} /><circle cx={2} cy={-6} r={3.5} fill={INK2} /><path d="M10,-18 l12,-10 M-14,-18 l-8,-12" stroke={INK2} strokeWidth={4} strokeLinecap="round" /></g>
</g>;
const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p, u = k / Math.max(1, d);
  const cam = `scale(${1.02 + 0.06 * u}) translate(${-20 * u}px,0)`;
  let body: any = null;
  const img = p.img;
  const svg = (ch: any) => <svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>{ch}</svg>;
  if (img === 'vacas') {
    body = <>{svg(<>
      <path d="M0,640 C500,600 1300,680 1920,620 L1920,1080 L0,1080 Z" fill="#a7c27a" stroke={INK2} strokeWidth={6} />
      {Array.from({length: 22}, (_, i) => <Pop key={i} k={k} t0={10 + i * 3} x={140 + (i % 8) * 220 + (Math.floor(i / 8) % 2) * 100} y={720 + Math.floor(i / 8) * 120}><Cow s={0.9 + hash(i) * 0.3} /></Pop>)}
      <Pop k={k} t0={90} x={1500} y={330}><rect x={-260} y={-90} width={520} height={180} rx={20} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={-10} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#c1121f">MÁS VACAS</text><text y={52} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill={INK2}>QUE PERSONAS</text></Pop>
    </>)}<Big x={620} y={330} k={k} t0={40} size={130} color="#1d4e89">+<Num k={k} t0={40} to={50} dur={40} /> MILLONES</Big></>;
  } else if (img === 'yerba') {
    body = <>{svg(<>
      <path d="M0,700 C400,660 900,720 1300,680 C1600,650 1800,690 1920,670 L1920,1080 L0,1080 Z" fill="#7a3b1f" />
      {Array.from({length: 4}, (_, r) => Array.from({length: 9}, (_, c) => <Pop key={r + '_' + c} k={k} t0={5 + c * 3 + r * 4} x={120 + c * 210 + (r % 2) * 100} y={720 + r * 90}><ellipse rx={70} ry={38} fill="#3f7d4f" stroke={INK2} strokeWidth={4} /><ellipse cx={-20} cy={-10} rx={24} ry={12} fill="#5d9c66" /></Pop>))}
      <Pop k={k} t0={50} x={1450} y={380}><path d="M-80,-60 Q-90,80 0,110 Q90,80 80,-60 Z" fill="#8b5a2b" stroke={INK2} strokeWidth={7} /><ellipse cy={-60} rx={80} ry={22} fill="#5d9c66" stroke={INK2} strokeWidth={6} /><path d="M20,-70 L80,-200" stroke="#c9a227" strokeWidth={12} strokeLinecap="round" /><rect x={70} y={-215} width={26} height={20} rx={6} fill="#c9a227" stroke={INK2} strokeWidth={4} /></Pop>
    </>)}<Big x={600} y={330} k={k} t0={30} size={96} color="#2a7d3f">N.º 1 DEL MUNDO</Big></>;
  } else if (img === 'uruguay') {
    body = <>{svg(<>
      <path d="M0,640 C500,600 1300,680 1920,620 L1920,1080 L0,1080 Z" fill="#a7c27a" stroke={INK2} strokeWidth={6} />
      <g transform="translate(480,620)"><FlagPole c="UY" x={0} y={-330} w={200} f={f} />{[0, 1, 2].map((i) => <Pop key={i} k={k} t0={40 + i * 14} x={140 + i * 150} y={180}><Cow /></Pop>)}<Pop k={k} t0={20} x={-60} y={160}><circle r={36} fill="#ffd8b0" stroke={INK2} strokeWidth={5} /><text y={12} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill={INK2}>1</text></Pop></g>
      <text x={700} y={930} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill={INK2}>1 PERSONA · 3 VACAS</text>
    </>)}<Big x={1380} y={380} k={k} t0={80} size={84} color="#1d4e89">RÉCORD MUNDIAL</Big><Peek c="UY" f={f} k={k} x={1680} e="smug" /></>;
  } else if (img === 'rodizio') {
    body = <>{svg(<>
      <rect x={200} y={680} width={1520} height={60} rx={10} fill="#8b5a2b" stroke={INK2} strokeWidth={6} />
      {Array.from({length: 4}, (_, i) => { const x = 360 + i * 380; const up = Math.sin(f * 0.08 + i) * 12; return <Pop key={i} k={k} t0={15 + i * 10} x={x} y={430 + up}><line x1={0} y1={-200} x2={0} y2={240} stroke="#bfc6cf" strokeWidth={12} strokeLinecap="round" />{[0, 1, 2, 3].map((j) => <ellipse key={j} cy={-140 + j * 70} rx={56} ry={30} fill={j % 2 ? '#a0461f' : '#c0632b'} stroke={INK2} strokeWidth={5} />)}</Pop>; })}
      <Pop k={k} t0={70} x={700} y={900}><rect x={-70} y={-40} width={140} height={80} rx={10} fill="#2a9d8f" stroke={INK2} strokeWidth={5} /><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#fff">SÍ</text></Pop>
      <Pop k={k} t0={90} x={1220} y={900}><rect x={-70} y={-40} width={140} height={80} rx={10} fill="#c1121f" stroke={INK2} strokeWidth={5} /><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#fff">NO</text></Pop>
    </>)}<Peek c="BR" f={f} k={k} x={1720} e="laugh" /></>;
  } else if (img === 'kbbq') {
    body = <>{svg(<>
      <Pop k={k} t0={10} x={960} y={620}><ellipse rx={420} ry={150} fill="#6b4b33" stroke={INK2} strokeWidth={7} /><circle r={170} fill="#3a3a3a" stroke={INK2} strokeWidth={7} />{Array.from({length: 7}, (_, i) => <line key={i} x1={-150} y1={-120 + i * 40} x2={150} y2={-120 + i * 40} stroke="#888" strokeWidth={5} />)}
        {[0, 1, 2].map((i) => <g key={i} transform={`translate(${-80 + i * 80},${-20 + (i % 2) * 40})`}><rect x={-50} y={-20} width={100} height={40} rx={6} fill="#f2c1a8" stroke={INK2} strokeWidth={4} /><rect x={-50} y={-6} width={100} height={8} fill="#c96a4a" /><rect x={-50} y={8} width={100} height={6} fill="#f7dccd" /></g>)}</Pop>
      {[[-330, 0], [330, 0], [0, -230]].map(([x, y], i) => <Pop key={i} k={k} t0={40 + i * 10} x={960 + x} y={620 + y}><ellipse rx={70} ry={40} fill="#6fbf5a" stroke={INK2} strokeWidth={5} /></Pop>)}
    </>)}<Big x={1380} y={300} k={k} t0={70} size={120} color="#c1121f">3 / 3</Big><Big x={1380} y={430} k={k} t0={90} size={50} color={INK2} rot={0}>"TRES CAPAS"</Big></>;
  } else if (img === 'india') {
    body = <>{svg(<>
      {[['IN', 0.06], ['JP', 0.35], ['BR', 0.7], ['US', 0.95], ['AR', 0.9]].map(([c, v], i) => <g key={i} transform={`translate(420,${240 + i * 140})`}><svg width={90} height={60} style={{overflow: 'visible'}}><Flag c={c as string} w={90} h={60} /></svg><rect width={90} height={60} fill="none" stroke={INK2} strokeWidth={3} /><rect x={120} y={8} width={Math.max(14, 900 * (v as number) * eOut((k - 20 - i * 10) / 40))} height={44} rx={10} fill={i === 0 ? '#2a9d8f' : '#9c8a6a'} stroke={INK2} strokeWidth={4} /></g>)}
      <text x={540} y={960} fontFamily="Lilita" fontSize={44} fill={INK2}>CARNE POR PERSONA (APROX.)</text>
    </>)}<Peek c="IN" f={f} k={k} x={1700} e="happy" /></>;
  } else if (img === 'wagyu') {
    body = <>{svg(<>
      <Pop k={k} t0={10} x={760} y={560}><rect x={-300} y={-170} width={600} height={340} rx={60} fill="#c94f4f" stroke={INK2} strokeWidth={8} />{Array.from({length: 40}, (_, i) => <path key={i} d={`M${-260 + hash(i) * 520},${-140 + hash(i * 3) * 280} q${20 + hash(i * 5) * 30},${-10 + hash(i * 7) * 20} ${40 + hash(i * 9) * 40},0`} stroke="#fbe9e7" strokeWidth={6 + hash(i) * 6} fill="none" strokeLinecap="round" />)}</Pop>
      <Pop k={k} t0={50} x={1420} y={380}><rect x={-230} y={-90} width={460} height={180} rx={18} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={-16} textAnchor="middle" fontFamily="Lilita" fontSize={50} fill="#c1121f">RAZA TAJIMA</text><text y={46} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={INK2}>HYOGO · JAPÓN</text></Pop>
    </>)}<Peek c="JP" f={f} k={k} x={1700} e="calm" /></>;
  } else if (img === 'pastor') {
    const rot = f * 3;
    body = <>{svg(<>
      <g transform="translate(700,560)"><line x1={0} y1={-330} x2={0} y2={330} stroke="#9aa3ad" strokeWidth={14} />
        <g>{Array.from({length: 9}, (_, i) => { const w = 150 - Math.abs(i - 4) * 18; return <rect key={i} x={-w} y={-240 + i * 52} width={w * 2} height={52} rx={22} fill={i % 2 ? '#c0632b' : '#d9822b'} stroke={INK2} strokeWidth={4} />; })}<path d={`M-120,${-300} q120,-60 240,0 l-30,40 q-90,-30 -180,0 Z`} fill="#f2c14e" stroke={INK2} strokeWidth={5} transform={`rotate(${Math.sin(rot / 60) * 6})`} /></g>
        {[-1, 1].map((d) => <path key={d} d={`M${d * 190},-100 q${d * 40},100 0,200`} stroke="#ffb347" strokeWidth={8} fill="none" opacity={0.6 + 0.3 * Math.sin(f * 0.2)} />)}</g>
      <Pop k={k} t0={40} x={1380} y={420}><rect x={-260} y={-80} width={520} height={160} rx={18} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={-10} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill="#c1121f">SHAWARMA</text><text y={50} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={INK2}>LÍBANO → MÉXICO</text></Pop>
    </>)}<Peek c="MX" f={f} k={k} x={1700} e="laugh" /></>;
  } else if (img === 'frontera') {
    const L = clamp((k - 10) / 140);
    body = <>{svg(<>
      <rect x={760} y={60} width={400} height={940} fill="#e8dcc0" stroke={INK2} strokeWidth={6} />
      <path d="M960,80 C930,200 990,300 950,420 C920,540 990,640 950,760 C930,860 980,940 960,990" stroke="#c1121f" strokeWidth={10} fill="none" strokeDasharray="1200" strokeDashoffset={1200 * (1 - L)} />
      {Array.from({length: 14}, (_, i) => <path key={i} d={`M${930 + (i % 2) * 30},${100 + i * 64} l20,-34 l20,34 Z`} fill="#8a8a9a" stroke={INK2} strokeWidth={3} opacity={eOut((k - i * 6) / 20)} />)}
      <text x={850} y={540} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2} transform="rotate(-90 850 540)">CHILE</text><text x={1080} y={540} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2} transform="rotate(90 1080 540)">ARGENTINA</text>
    </>)}<Big x={1500} y={330} k={k} t0={60} size={110} color="#c1121f">+<Num k={k} t0={60} to={5000} /> KM</Big><Peek c="CL" f={f} k={k} x={320} e="calm" /><Peek c="AR" f={f} k={k} x={1650} e="sad" /></>;
  } else if (img === 'cristo') {
    body = <>{svg(<>
      <path d="M0,820 L300,420 L520,620 L760,300 L1000,560 L1240,320 L1500,600 L1920,380 L1920,1080 L0,1080 Z" fill="#cfd8e6" stroke={INK2} strokeWidth={6} />
      <Pop k={k} t0={10} x={960} y={700}><rect x={-90} y={-60} width={180} height={140} fill="#b9ab90" stroke={INK2} strokeWidth={6} /><rect x={-30} y={-300} width={60} height={250} rx={20} fill="#8f8a7a" stroke={INK2} strokeWidth={6} /><path d="M-30,-250 L-170,-290 L-170,-260 L-30,-215 Z M30,-250 L170,-290 L170,-260 L30,-215 Z" fill="#8f8a7a" stroke={INK2} strokeWidth={5} /><circle cy={-330} r={34} fill="#8f8a7a" stroke={INK2} strokeWidth={6} /></Pop>
      <FlagPole c="CL" x={560} y={420} w={180} f={f} s={eOut((k - 40) / 30)} /><FlagPole c="AR" x={1260} y={420} w={180} f={f} s={eOut((k - 50) / 30)} />
    </>)}<Big x={1450} y={300} k={k} t0={70} size={100} color="#1d4e89">1904 · PAZ</Big></>;
  } else if (img === 'cruce') {
    const t = clamp((k - 20) / 220);
    body = <>{svg(<>
      <path d="M0,900 L260,520 L420,700 L640,360 L860,640 L1080,300 L1320,640 L1560,420 L1920,820 L1920,1080 L0,1080 Z" fill="#9aa7b8" stroke={INK2} strokeWidth={6} />
      <path d="M640,360 L690,430 L650,420 L610,460 Z M1080,300 L1130,380 L1090,365 L1050,400 Z" fill="#fff" />
      <path d="M1700,860 C1500,760 1300,520 1080,420 C860,520 600,640 260,760" stroke="#c1121f" strokeWidth={9} fill="none" strokeDasharray="24 18" />
      {Array.from({length: 8}, (_, i) => { const tt = clamp(t - i * 0.04); const x = lerp(1700, 260, tt), y = 860 - Math.sin(tt * Math.PI) * 440; return <g key={i} transform={`translate(${x},${y})`}><rect x={-10} y={-48} width={6} height={48} fill={INK2} /><rect x={-4} y={-48} width={34} height={22} fill="#75AADB" stroke={INK2} strokeWidth={2} /><rect x={-4} y={-41} width={34} height={8} fill="#fff" /><circle cy={6} r={14} fill="#3b2f24" /></g>; })}
      <text x={1720} y={940} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>MENDOZA</text><text x={240} y={840} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>CHILE</text>
    </>)}<Big x={1450} y={250} k={k} t0={30} size={110} color="#c1121f">1817</Big></>;
  } else if (img === 'oktober') {
    body = <>{svg(<>
      <rect x={300} y={360} width={1320} height={440} fill="#fffaf0" stroke={INK2} strokeWidth={7} />
      {Array.from({length: 11}, (_, i) => <path key={i} d={`M${300 + i * 120},360 L${360 + i * 120},260 L${420 + i * 120},360 Z`} fill={i % 2 ? '#1f5fbf' : '#fff'} stroke={INK2} strokeWidth={5} />)}
      {Array.from({length: 6}, (_, i) => <Pop key={i} k={k} t0={20 + i * 8} x={420 + i * 220} y={640}><rect x={-40} y={-70} width={80} height={110} rx={10} fill="#f2c14e" stroke={INK2} strokeWidth={5} /><rect x={-40} y={-80} width={80} height={24} rx={8} fill="#fff" stroke={INK2} strokeWidth={4} /><path d="M40,-40 q30,0 30,30 q0,30 -30,30" stroke={INK2} strokeWidth={6} fill="none" /></Pop>)}
    </>)}<Big x={1500} y={190} k={k} t0={60} size={100} color="#1f5fbf">1810</Big><Big x={960} y={930} k={k} t0={90} size={64} color={INK2} rot={0}>~6 MILLONES DE VISITANTES</Big></>;
  } else if (img === 'jamon') {
    body = <>{svg(<>
      <Pop k={k} t0={10} x={760} y={560}><path d="M-300,40 C-280,-160 40,-200 220,-90 C300,-40 310,40 260,90 L-240,130 Z" fill="#a0461f" stroke={INK2} strokeWidth={8} /><path d="M-260,60 C-200,-60 60,-90 200,-40" stroke="#f3c7b2" strokeWidth={14} fill="none" /><rect x={250} y={60} width={180} height={34} rx={14} fill="#e8d3b0" stroke={INK2} strokeWidth={5} transform="rotate(-20 250 60)" /></Pop>
      <Pop k={k} t0={40} x={1400} y={420}><rect x={-250} y={-90} width={500} height={180} rx={18} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={-14} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#c1121f">N.º 1 DE LA UE</text><text y={50} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={INK2}>CARNE DE CERDO</text></Pop>
    </>)}<Peek c="ES" f={f} k={k} x={1700} e="proud" /></>;
  } else if (img === 'aubbq') {
    body = <>{svg(<>
      <rect y={720} width={W} height={360} fill="#f1d9a0" /><path d="M0,720 C400,700 900,740 1400,712 C1650,700 1800,720 1920,716 L1920,600 L0,600 Z" fill="#4fa3d8" />
      <Pop k={k} t0={15} x={800} y={720}><rect x={-200} y={-90} width={400} height={120} rx={10} fill="#bfc6cf" stroke={INK2} strokeWidth={7} /><rect x={-170} y={-110} width={340} height={30} rx={6} fill="#3a3a3a" stroke={INK2} strokeWidth={5} />{[0, 1, 2].map((i) => <ellipse key={i} cx={-100 + i * 100} cy={-118} rx={40} ry={14} fill="#a0461f" stroke={INK2} strokeWidth={4} />)}<rect x={-150} y={30} width={40} height={120} fill="#8a8f96" stroke={INK2} strokeWidth={5} /><rect x={110} y={30} width={40} height={120} fill="#8a8f96" stroke={INK2} strokeWidth={5} /><rect x={-60} y={-60} width={120} height={50} rx={8} fill="#2a9d8f" stroke={INK2} strokeWidth={4} /><text y={-26} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill="#fff">GRATIS</text></Pop>
    </>)}<Big x={1350} y={300} k={k} t0={60} size={96} color="#1d4e89">PARRILLA PÚBLICA</Big><Peek c="AU" f={f} k={k} x={1700} e="laugh" /></>;
  } else if (img === 'malbec') {
    body = <>{svg(<>
      <path d="M0,760 L300,420 L560,620 L860,360 L1160,620 L1460,400 L1920,700 L1920,1080 L0,1080 Z" fill="#9aa7b8" stroke={INK2} strokeWidth={6} />
      {Array.from({length: 5}, (_, r) => Array.from({length: 10}, (_, c) => <Pop key={r + '_' + c} k={k} t0={4 + c * 2 + r * 4} x={120 + c * 190 + (r % 2) * 90} y={800 + r * 60}><path d="M0,0 L0,-40" stroke="#6b4b33" strokeWidth={6} /><circle cy={-48} r={18} fill="#4e8f5a" stroke={INK2} strokeWidth={3} />{[0, 1, 2].map((j) => <circle key={j} cx={-6 + j * 6} cy={-30 + (j % 2) * 6} r={6} fill="#4b1a3a" />)}</Pop>))}
      <Pop k={k} t0={50} x={1460} y={330}><path d="M-60,-150 h120 v60 q40,30 40,80 v160 q0,10 -10,10 h-180 q-10,0 -10,-10 v-160 q0,-50 40,-80 Z" fill="#5a1630" stroke={INK2} strokeWidth={6} /><rect x={-70} y={10} width={140} height={90} rx={6} fill="#f6efe0" stroke={INK2} strokeWidth={4} /><text y={66} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#5a1630">MALBEC</text></Pop>
    </>)}<Big x={720} y={250} k={k} t0={30} size={100} color="#5a1630">N.º 1 DEL MUNDO</Big></>;
  }
  return <CutFrame k={k} label={p.label} year={p.year}>{body}<Stamp k={k} /></CutFrame>;
};


// ---------------------------------------------------------------- the giant card
const NOTES: [string, string, number, number, number, string][] = [
  ['UY', '¡Bien ahí, vecino!', 330, 470, -4, '#1d4e89'], ['BR', 'Que churrasco, amigo!', 800, 450, 3, '#2a9d8f'], ['US', 'Best BBQ ever!', 1260, 470, -2, '#c1121f'],
  ['KR', '¡Masisseoyo!', 1600, 540, 4, '#7b2cbf'], ['IN', '¡Viva la provoleta!', 360, 640, 3, '#e76f51'], ['JP', '¡Oishii!', 800, 640, -3, '#c1121f'],
  ['MX', '¡Qué chido, güey!', 1240, 650, 2, '#2a9d8f'], ['CO', '¡Qué delicia, parce!', 1600, 700, -3, '#1d4e89'], ['UY', '¡Un aplauso!', 560, 820, -2, '#e76f51'],
];
const BigCardScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const open = eOut(k / 30);
  return <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg,#bfe3ff,#e9f6ff)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      {Array.from({length: 14}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={(hash(i * 5) * H - f * (1 + hash(i))) % H + (f * (1 + hash(i)) > hash(i * 5) * H ? H : 0)} r={30 + hash(i) * 40} fill={['#ffd166', '#ef476f', '#06d6a0', '#118ab2'][i % 4]} opacity={0.25} />)}
      <g transform={`translate(960,${lerp(1300, 640, open)}) rotate(${lerp(10, -1.5, open)})`}>
        <rect x={-860} y={-330} width={1720} height={690} rx={60} fill="#fffdf6" stroke={INK} strokeWidth={10} />
        <path d="M-860,-200 H860" stroke="#e8dcc0" strokeWidth={4} /><text y={-232} textAnchor="middle" fontFamily="Lilita" fontSize={84} fill="#c1121f" stroke={INK} strokeWidth={4} paintOrder="stroke">¡UN APLAUSO PARA EL ASADOR!</text>
      </g>
    </svg>
    {['CL', ...CROWD].map((c, i) => <div key={c} style={{position: 'absolute', left: 150 + i * 135 - 22, top: lerp(1200, 205, eOut((k - 10 - i * 3) / 26)) + Math.sin(f * 0.1 + i) * 6 - 22, width: 88, height: 88}}><Ball c={c} r={40} e="laugh" t={f + i * 7} look={0} blinkSeed={i} rot={Math.sin(f * 0.08 + i) * 8} /></div>)}
    {NOTES.map(([c, txt, x, y, rot, col], i) => { const u = eOut((k - 30 - i * 7) / 14); const yy = y - 640 + lerp(1300, 640, open); return <div key={c} style={{position: 'absolute', left: x, top: yy, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${u})`, display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: col, whiteSpace: 'nowrap'}}><FlagDot c={c} s={36} />{txt}</div>; })}
    {(() => { const ln = LINES.find((l) => l.start >= s.start && l.start < s.end && l.spk === 'AR'); const t0 = ln ? ln.start - s.start - 30 : 120; const u = back((k - t0) / 18); const yy = 690 - 640 + lerp(1300, 640, open); return <div style={{position: 'absolute', left: 960, top: yy, transform: `translate(-50%,-50%) rotate(-3deg) scale(${u * 1.0})`, display: 'flex', alignItems: 'center', gap: 16, padding: '10px 30px', background: '#fff3b0', border: `5px solid ${INK}`, borderRadius: 20, fontFamily: 'Lilita', fontSize: 66, color: '#1d4e89'}}><FlagDot c="CL" s={60} />¡Gracias, vecino!</div>; })()}
  </AbsoluteFill>;
};

const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #3b2f6b, #15112b)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', transform: `scale(${back(k / 14)})`, fontFamily: 'Lilita', fontSize: 108, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: '4px #1b1430', textShadow: '0 8px 0 #1b1430'}}>¿A QUÉ PAÍS INVITARÍAS<br />A TU ASADO?</div>
    {['CL', 'AR', 'UY', 'BR', 'US', 'MX', 'KR', 'JP'].map((c, i) => <Char key={c} a={{c, x: 260 + i * 200, y: 880 + (i % 2) * 24 + (1 - eOut((k - i * 3) / 16)) * 300, r: 78, e: 'laugh', look: i < 4 ? 1 : -1}} f={f + i * 13} ex={{acc: c === 'AR' ? ['beret'] : undefined}} />)}
  </AbsoluteFill>;
};

const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'patio') return <Patio s={s} f={f} />;
  if (s.type === 'andes') return <Andes s={s} f={f} />;
  if (s.type === 'flash') return <Flash s={s} f={f} />;
  if (s.type === 'cut') return <CutScene s={s} f={f} />;
  if (s.type === 'bigcard') return <BigCardScene s={s} f={f} />;
  if (s.type === 'question') return <QuestionScene s={s} f={f} />;
  return null;
};
const sameSet = (a: any, b: any) => a.type === 'patio' && b.type === 'patio' && (BGS[a.p.tod || 'day'] === BGS[b.p.tod || 'day']);

export const AsadoAR: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end);
  if (i < 0) i = SCENES.length - 1;
  const s = SCENES[i];
  const prev = i > 0 ? SCENES[i - 1] : null;
  const kk = f - s.start;
  const xf = prev && kk < XF && !sameSet(prev, s);
  const u = xf ? eIO(kk / XF) : 1;
  return <AbsoluteFill style={{background: '#a9cfc2'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    {s.type !== 'question' && <Subtitle f={f} />}
    <CTA f={f} />
  </AbsoluteFill>;
};
