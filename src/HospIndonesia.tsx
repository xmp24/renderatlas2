// "Nadie fue al cumpleaños de España (excepto UN país)" - countryballs, 1080p60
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
const ACC: Record<string, string[]> = {ES: ['flower'], PH: ['strawhat'], AD: ['scarf'], PT: ['scarf'], FR: ['beret'], IT: ['chefhat'], UK: ['tophat'], DE: [], AR: ['beret'], US: ['cap'], JP: ['headband'], MX: ['sombrero'], CO: ['bowred'], MA: []};
const HOST = 'ES';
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
  FR: {sp: 0.07, amp: 4, tilt: 5, sq: 0.08, ph: 0.4, hopEvery: 0},
  IT: {sp: 0.16, amp: 9, tilt: 8, sq: 0.12, ph: 2.2, hopEvery: 60},
  UK: {sp: 0.05, amp: 2.5, tilt: 1.5, sq: 0.06, ph: 3.9, hopEvery: 0},
  PT: {sp: 0.08, amp: 5, tilt: 3, sq: 0.09, ph: 5.1, hopEvery: 0},
  DE: {sp: 0.06, amp: 2, tilt: 0.8, sq: 0.05, ph: 1.0, hopEvery: 0},
  MA: {sp: 0.1, amp: 6, tilt: 4, sq: 0.1, ph: 2.8, hopEvery: 90},
  AD: {sp: 0.09, amp: 4, tilt: 2, sq: 0.08, ph: 4.2, hopEvery: 0},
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
    if (l.spk === spk || (l.spk === 'ALL' && spk !== 'N' && spk !== HOST)) return l.env[f - l.start] || 0;
  }
  return 0;
};
const optAt = (f: number, key: string, s0: number, s1: number) => { let v: any = undefined, at = -1; for (const l of LINES) if (l.start <= f && l.start >= s0 && l.start < s1 && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
const lastOpt = (f: number, key: string) => { let v: any = undefined, at = -1; for (const l of LINES) if (l.start <= f && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
const ARRIVALS = WINS.filter((w) => w.arrive);
const nCards = (f: number) => ARRIVALS.filter((w) => w.a + 40 <= f).length;
const visitLine = LINES.find((l) => l.o.visit);
const VEV = LINES.filter((l) => l.o.visit || l.o.unvisit);
const crowdScene = SCENES.find((s) => s.p.crowd);
const nVisited = (f: number) => { if (crowdScene && f >= crowdScene.start + 70) return 13; let v = 0; for (const l of VEV) if (f >= l.start + 20) v = l.o.visit ? 1 : 0; return v; };
const lastVA = (f: number) => { let a = 0; for (const l of VEV) if (f >= l.start + 20) a = l.start + 20; return a; };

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
  const col = narr ? '#fff3c4' : l.spk === 'NS' ? '#ff8a80' : l.spk === HOST ? '#ffd166' : narr ? '#ffd166' : '#b9f6ca';
  return <div style={{position: 'absolute', left: 40, top: 26, width: 1080, transform: `translateY(${(1 - pop) * -14}px)`, opacity: pop}}>
    <Glass style={{padding: '14px 26px 18px 26px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4}}>
        {!narr && !isAll && <FlagDot c={bc(l.spk)} s={32} />}
        {isAll && <div style={{display: 'flex'}}>{['PH', ...CROWD.slice(0, 8)].map((c, i) => <div key={c} style={{marginLeft: i ? -10 : 0}}><FlagDot c={c} s={28} /></div>)}</div>}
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
  const vA = v === 13 && crowdScene ? crowdScene.start + 70 : lastVA(f); const vb = v ? 1 + 0.3 * Math.max(0, Math.sin(clamp((f - vA) / 18) * Math.PI)) : 1;
  const first = ARRIVALS[0].a + 40; const pop = back((f - first) / 18) * show;
  return <div style={{position: 'absolute', right: 34, bottom: 30, width: 330, transform: `scale(${pop}) rotate(-2deg)`, transformOrigin: 'bottom right'}}>
    <div style={{background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 14, padding: '12px 18px 10px', boxShadow: '0 10px 0 rgba(27,20,48,.5)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 38px, rgba(80,120,200,.18) 38px 40px)'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 27, color: '#c1121f', textAlign: 'center'}}>¿QUIÉN VINO A MI CUMPLE?</div>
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
  const fl = ['ES', 'PH', 'PT', 'FR', 'ES', 'IT', 'UK', 'ES', 'DE', 'AD', 'ES', 'MX', 'AR', 'ES', 'US', 'JP', 'ES', 'MA', 'CO', 'ES'];
  const u = eOut(k / 50);
  return <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
    <path d={`M0,${lerp(-80, 150, u)} Q960,${lerp(-40, 260, u)} 1920,${lerp(-80, 150, u)}`} stroke={INK} strokeWidth={4} fill="none" />
    {fl.map((c, i) => { const t = (i + 0.5) / fl.length; const x = t * 1920; const y = lerp(-80, 150, u) + (lerp(-40, 260, u) - lerp(-80, 150, u)) * 2 * t * (1 - t) * 2; return <g key={c} transform={`translate(${x},${y}) rotate(${Math.sin(f / 20 + i) * 5})`}><clipPath id={`bt${i}`}><path d="M-30,0 L30,0 L0,56 Z" /></clipPath><g clipPath={`url(#bt${i})`}><g transform="translate(-34,0)"><Flag c={c} w={68} h={56} /></g></g><path d="M-30,0 L30,0 L0,56 Z" fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" /></g>; })}
  </svg>;
};

// ---------------------------------------------------------------- the patio (illustrated backgrounds + animated fire + HUDs)
const BGS: Record<string, string> = {day: 'bg/es_day.jpg', eve: 'bg/es_day.jpg', night: 'bg/es_night.jpg', party: 'bg/es_night.jpg'};
const FIRE: Record<string, [number, number, number]> = {day: [362, 560, 1], eve: [362, 560, 1], night: [252, 600, 1], party: [252, 600, 1]};
const candleOff = LINES.find((l) => l.o.candles === 0);
const Candles: React.FC<{f: number; on: number}> = ({f, on}) => <svg style={{position: 'absolute', left: 1068 - 60, top: 545}} width={120} height={60}>{[0, 1, 2, 3, 4].map((i) => { const x = 16 + i * 22, fl = 1 + Math.sin(f * 0.5 + i * 2) * 0.15; return <g key={i}><ellipse cx={x} cy={30} rx={12 * on} ry={16 * on} fill="#ffd166" opacity={0.35 * on} /><path d={`M${x},${36} q-5,-8 0,${-16 * fl * on} q5,8 0,${16 * fl * on} Z`} fill="#ffb347" stroke="#ff7b00" strokeWidth={1.5} opacity={on} />{on < 0.5 && <path d={`M${x},${30} q6,-14 -2,-26`} stroke="#ccc" strokeWidth={2} fill="none" opacity={0.6 * (1 - on)} />}</g>; })}</svg>;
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
    <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#cfd3ff', letterSpacing: 1}}>{mins < 300 ? '13 OCTUBRE' : '12 OCTUBRE'}</div>
    <div style={{fontFamily: 'Lilita', fontSize: 44, color: flash > 0.2 ? '#ffd166' : '#7ef0b0'}}>{fmtClock(mins)}</div>
  </div>;
};
const Checklist: React.FC<{f: number; show: number}> = ({f, show}) => {
  const {c, at} = checkAt(f); if (c < 0 || show <= 0) return null;
  const pop = back((f - SCENES.find((s) => s.p.check === 0)!.start) / 18) * show;
  return <div style={{position: 'absolute', left: 34, bottom: 30, width: 400, transform: `scale(${pop}) rotate(-1.5deg)`, transformOrigin: 'bottom left'}}>
    <div style={{background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 14, padding: '10px 18px 8px', boxShadow: '0 10px 0 rgba(27,20,48,.5)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 38px, rgba(80,120,200,.18) 38px 40px)'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 30, color: '#c1121f', textAlign: 'center'}}>MI CUMPLE · 12 OCT</div>
      {CHECK.map((t, i) => { const on = i <= c; const u = on ? (i === c ? back((f - at - 30) / 14) : 1) : 0; return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 23, color: on ? INK : '#9a9488', height: 38}}>
        <div style={{width: 28, height: 28, border: `3px solid ${INK}`, borderRadius: 6, background: '#fff', position: 'relative'}}>{on && <div style={{position: 'absolute', left: -2, top: -14, fontFamily: 'Lilita', fontSize: 38, color: '#2a9d8f', transform: `scale(${u})`}}>✔</div>}</div>{t}</div>; })}
    </div>
  </div>;
};
const CROWD_POS: Record<string, [number, number, number]> = {
  PH: [1180, 860, 100], PT: [1420, 900, 90], FR: [520, 960, 86], US: [1660, 960, 88], IT: [300, 880, 78], AD: [700, 760, 72], JP: [1530, 740, 74], MX: [1820, 800, 82], CO: [1080, 1000, 80],
  DE: [130, 990, 80], UK: [1300, 720, 76], MA: [1790, 1010, 80], AR: [110, 770, 78],
};
const crowdEnter = (c: string, k: number, tx: number, ty: number) => {
  const i = CROWD.indexOf(c); const d0 = i * 6;
  const u = clamp((k - d0) / (c === 'JP' ? 30 : c === 'US' ? 34 : c === 'UK' ? 56 : c === 'DE' ? 48 : 42));
  const sx = 2100, sy = 760;
  let x = lerp(sx, tx, c === 'IT' ? Math.floor(u * 5) / 5 + eOut((u * 5) % 1) / 5 : eOut(u)), y = lerp(sy, ty, eOut(u)), rot = 0;
  if (c === 'US') y -= Math.sin(u * Math.PI) * 300;
  if (c === 'MX') rot = (1 - u) * -360;
  if (c === 'FR' || c === 'AR') rot = (1 - eOut(u)) * 540;
  if (c === 'CO' || c === 'PT' || c === 'MA') y -= Math.abs(Math.sin(u * Math.PI * 3)) * 60 * (1 - u);
  if (c === 'UK' || c === 'AD') y -= Math.sin(u * Math.PI) * 120;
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
  if (crowd) eAR = lastL && lastL.spk === HOST && lastL.o.expr ? lastL.o.expr : final ? 'happy' : 'laugh';
  let look = 0.5; if (lastL && f < lastL.end + 30) { if (cardOn || (cast.length && lastL.spk === cast[0]) || crowd) look = 1.1; else if (lastL.spk === 'N') look = 0.2; }
  const shakeX = shake.v && f - shake.at < 30 ? Math.sin(f * 2.1) * 9 * (1 - (f - shake.at) / 30) : 0;
  const hopY = hop.v && f - hop.at < 36 ? -Math.sin(((f - hop.at) / 36) * Math.PI) * 50 : 0;
  const lonely = tod === 'night' && !cast.length ? 1 : 0;
  const fireK = lonely ? 0.35 : tod === 'eve' && p.music === 'lonely' ? 0.6 : 1;
  const cam = (p.music === 'lonely' || p.music === 'night' || lonely) ? 1.03 + 0.1 * eIO((f - s0) / Math.max(1, s1 - s0)) : 1.03 + 0.015 * Math.sin((f - s0) / 400);
  const [fx, fy] = FIRE[tod];
  const food = optAt(f, 'food', 0, 1e9), wine = optAt(f, 'wine', 0, 1e9);
  const tint = tod === 'eve' ? 0.18 : 0;
  return <AbsoluteFill style={{overflow: 'hidden', transform: `translateX(${shakeX}px)`, background: '#1b1430'}}>
    <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '900px 760px'}}>
      {xu < 1 && <Img src={staticFile(BGS[prevTod])} style={{position: 'absolute', width: W, height: H}} />}
      <Img src={staticFile(BGS[tod])} style={{position: 'absolute', width: W, height: H, opacity: xu}} />
      <Fire f={f} x={fx} y={fy} k={fireK} /><Smoke f={f} x={fx} y={fy - 60} k={fireK} />
    </AbsoluteFill>
    {night > 0 && <Candles f={f} on={crowd ? 1 : candleOff && f > candleOff.start + 60 ? clamp(1 - (f - candleOff.start - 60) / 20) : 1} />}
    {tint > 0 && <AbsoluteFill style={{background: `rgba(255,140,60,${tint})`, mixBlendMode: 'soft-light'}} />}
    {lonely > 0 && <AbsoluteFill style={{background: 'rgba(10,14,40,.28)'}} />}
    {/* Spain, the birthday host */}
    <Char a={{c: HOST, x: crowd ? 860 : 900, y: (crowd ? 830 : 860) + hopY, r: 125, e: eAR, look}} f={f} ex={{acc: crowd || night ? ['flower', 'partyhat'] : ['flower']}} />
    {/* the visitor (Andorra mid-story, Philippines at the end) */}
    {cast.length > 0 && (() => {
      const G = cast[0];
      const ent = p.enter === G ? eOut((k - 40) / 60) : 1;
      const lv = p.leave === G ? (() => { const ll = LINES.filter((l) => l.start >= s0 && l.start < s1 && l.spk === HOST).pop(); const t0 = ll ? ll.start + 30 - s0 : 1e9; return eIO((k - t0) / 50); })() : 0;
      let x = crowd ? CROWD_POS[G][0] : lerp(2150, 1250, ent), y = crowd ? CROWD_POS[G][1] : 860 - Math.abs(Math.sin(ent * Math.PI * 3)) * 40 * (1 - ent);
      if (lv > 0) { x = lerp(1250, 2200, lv); y = 860 - Math.abs(Math.sin(lv * Math.PI * 4)) * 50; }
      const clE: Expr = crowd ? 'laugh' : (lastL && lastL.spk === G && f < lastL.end + 20 ? 'happy' : 'calm');
      const plate = G === 'PH';
      return <>
        <Char a={{c: G, x, y, r: G === 'AD' ? 90 : 110, e: clE, look: lv > 0 ? 1 : -1}} f={f} ex={{acc: crowd ? [...(ACC[G] || []), 'partyhat'] : ACC[G] || []}} />
        {food.v && f >= food.at && !crowd && (LINES.find((l) => l.start === food.at) || {spk: ''}).spk === G && (plate
          ? <svg style={{position: 'absolute', left: x - 290, top: y + 10, transform: `scale(${back((f - food.at) / 14)})`}} width={200} height={120} viewBox="0 0 200 120"><ellipse cx={100} cy={96} rx={92} ry={20} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M30,92 Q32,40 70,36 Q90,20 120,34 Q160,36 162,92 Z" fill="#c8742e" stroke={INK} strokeWidth={4} /><path d="M58,60 q14,-10 28,0 M96,54 q14,-10 28,0" stroke="#8a4a18" strokeWidth={4} fill="none" /><g transform="translate(150,70)"><path d="M-26,22 L-20,-4 Q0,-14 20,-4 L26,22 Z" fill="#f2c14e" stroke={INK} strokeWidth={4} /><path d="M-20,-4 Q0,-14 20,-4 Q0,4 -20,-4 Z" fill="#8a4a18" /></g></svg>
          : <svg style={{position: 'absolute', left: x - 70, top: y + 70 - (lv > 0 ? 0 : 0), transform: `scale(${back((f - food.at) / 14)}) rotate(-6deg)`, display: lv > 0 ? 'none' : undefined}} width={140} height={90} viewBox="0 0 140 90"><rect x={6} y={14} width={128} height={70} rx={10} fill="#c1121f" stroke={INK} strokeWidth={4} /><path d="M70,14 V84 M6,48 H134" stroke="#ffd166" strokeWidth={8} /><path d="M70,14 q-22,-18 -30,-4 q10,8 30,4 q22,-18 30,-4 q-10,8 -30,4" fill="#ffd166" stroke={INK} strokeWidth={3} /></svg>)}
      </>;
    })()}
    {crowd && CROWD.map((c) => {
      const [tx, ty, r] = CROWD_POS[c] || [960, 900, 80];
      const en = crowdScene && s.start === crowdScene.start ? crowdEnter(c, k, tx, ty) : {x: tx, y: ty, rot: 0, vis: true};
      if (!en.vis) return null;
      return <Char key={c} a={{c, x: en.x, y: en.y, r, e: c === 'JP' || c === 'UK' ? 'happy' : 'laugh', look: en.x < 900 ? 1 : -1}} f={f + CROWD.indexOf(c) * 11} ex={{rot: en.rot, acc: [...(ACC[c] || []), 'partyhat']}} />;
    })}
    {crowd && <Balloons f={f} k={crowdScene ? f - crowdScene.start : k} />}
    {crowd && <Bunting f={f} k={crowdScene ? f - crowdScene.start : k} />}
    {crowd && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 50}, (_, i) => { const x = (hash(i) * W + Math.sin(f / 40 + i) * 40) % W; const y = (hash(i * 9) * H + f * (2 + hash(i * 4) * 3)) % H; return <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={['#AA151B', '#F1BF00', '#ffffff', '#0038A8', '#2a9d8f'][i % 5]} transform={`rotate(${f * 4 + i * 37} ${x + 6} ${y + 10})`} />; })}</svg>}
    <ClockHud f={f} night={night} />
    <Checklist f={f} show={crowd ? 0 : 1} />
    <BigCard f={f} />
    <Counter f={f} show={1} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- night crossing of the Andes (Chile)
const Andes: React.FC<{s: any; f: number}> = ({s, f}) => {
  // night flight Manila -> Madrid (Philippines rides a little plane)
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const st = optAt(f, 'andes', s0, s1); const stage = (st.v as number) || 0;
  const sp = stage >= 2 ? 9 : 5; const scroll = k * sp;
  const cx = lerp(520, 980, eOut(k / 200)), cy = 470 + Math.sin(f * 0.05) * 30;
  const prog = clamp(k / Math.max(1, s1 - s0));
  return <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg,#0b1230,#1f2d63 55%,#3b4f8f)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      {Array.from({length: 80}, (_, i) => <circle key={i} cx={(hash(i * 3) * W - scroll * 0.05 + W * 4) % W} cy={hash(i * 5) * 560} r={1 + hash(i) * 2} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f * 0.03 + i))} />)}
      <circle cx={1580} cy={160} r={64} fill="#f4f1de" opacity={0.95} /><circle cx={1556} cy={146} r={12} fill="#e4dfc6" /><circle cx={1600} cy={180} r={8} fill="#e4dfc6" />
      <path d={`M0,${900} ${Array.from({length: 21}, (_, i) => `L${i * 96},${880 + Math.sin(i * 1.3 + f * 0.04) * 14}`).join(' ')} L1920,1080 L0,1080 Z`} fill="#16264f" />
      {Array.from({length: 40}, (_, i) => { const x = ((hash(i * 7) * W * 2 - scroll * 0.6) % (W * 2) + W * 2) % (W * 2) - 100; return <path key={i} d={`M${x},${930 + hash(i) * 120} q20,-8 40,0`} stroke="#9fb4e8" strokeWidth={3} fill="none" opacity={0.5} />; })}
      {Array.from({length: 7}, (_, i) => { const x = ((hash(i * 11) * 2600 - scroll * (0.9 + hash(i) * 0.6)) % 2600 + 2600) % 2600 - 300; const y = 200 + hash(i * 4) * 560; const sc = 0.7 + hash(i * 2) * 0.9; return <g key={i} transform={`translate(${x},${y}) scale(${sc})`} opacity={0.85}><ellipse rx={150} ry={42} fill="#dfe6fb" stroke={INK} strokeWidth={4} /><ellipse cx={-50} cy={-26} rx={70} ry={44} fill="#dfe6fb" stroke={INK} strokeWidth={4} /><ellipse cx={40} cy={-34} rx={80} ry={52} fill="#dfe6fb" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={6} rx={146} ry={36} fill="#dfe6fb" /></g>; })}
      {/* trail */}
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={cx - 260 - i * 70 - ((k * sp) % 70)} cy={cy + 70 + Math.sin(f * 0.05 - i) * 10} r={20 - i * 3} fill="#fff" opacity={0.5 - i * 0.09} />)}
      {/* plane */}
      <g transform={`translate(${cx},${cy + 80}) rotate(${Math.sin(f * 0.05) * 3})`}>
        <path d="M-230,0 Q-240,-40 -170,-44 L170,-40 Q250,-30 260,0 Q250,30 170,34 L-170,34 Q-240,34 -230,0 Z" fill="#f4f6fb" stroke={INK} strokeWidth={6} />
        <path d="M-40,10 L-120,120 L-60,120 L60,14 Z" fill="#0038A8" stroke={INK} strokeWidth={5} /><path d="M-190,-40 L-240,-130 L-195,-130 L-130,-42 Z" fill="#CE1126" stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-100 + i * 50} cy={-8} r={12} fill="#9fd3ff" stroke={INK} strokeWidth={3} />)}
        <path d="M200,-26 Q238,-20 246,-4 L206,-4 Z" fill="#9fd3ff" stroke={INK} strokeWidth={3} />
      </g>
    </svg>
    <Char a={{c: 'PH', x: cx + 20, y: cy - 40 - Math.abs(Math.sin(f * 0.12)) * 14, r: 100, e: stage >= 1 ? 'proud' : 'happy', look: 1}} f={f} ex={{acc: ['strawhat'], rot: Math.sin(f * 0.1) * 6}} />
    {/* route HUD */}
    <div style={{position: 'absolute', right: 40, top: 36, padding: '14px 26px', borderRadius: 18, background: 'rgba(20,16,36,.88)', border: '3px solid rgba(255,255,255,.18)', transform: `translateY(${(1 - eOut(k / 20)) * -120}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, fontFamily: 'Lilita', fontSize: 40, color: '#fff'}}><FlagDot c="PH" s={44} />MANILA<span style={{color: '#ffd166'}}>✈</span>MADRID<FlagDot c="ES" s={44} /></div>
      <div style={{position: 'relative', height: 14, marginTop: 12, borderRadius: 7, background: 'rgba(255,255,255,.15)'}}><div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${prog * 100}%`, borderRadius: 7, background: 'linear-gradient(90deg,#0038A8,#CE1126,#F1BF00)'}} /></div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 26, color: '#7ef0b0', marginTop: 6}}>{Math.round(prog * 11000).toLocaleString('es-ES')} / 11.000 KM</div>
    </div>
    <div style={{position: 'absolute', left: 40, bottom: 40, padding: '12px 26px', borderRadius: 14, background: 'rgba(20,16,36,.85)', fontFamily: 'Lilita', fontSize: 40, color: '#ffd166', letterSpacing: 2, transform: `translateY(${(1 - eOut(k / 20)) * 80}px)`}}>MIENTRAS TANTO · A 11.000 KM</div>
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
  const T = (x: number, y: number, t: string, sz: number, col: string = INK2, a: any = 'middle') => <text x={x} y={y} textAnchor={a} fontFamily="Lilita" fontSize={sz} fill={col}>{t}</text>;
  const card = (w: number, h: number, ch: any, fill = '#fffaf0') => <><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={fill} stroke={INK2} strokeWidth={6} />{ch}</>;
  const ESF = (x: number, y: number, w: number) => <g transform={`translate(${x},${y})`}><rect width={w} height={w * 0.66} fill="#AA151B" stroke={INK2} strokeWidth={4} /><rect y={w * 0.165} width={w} height={w * 0.33} fill="#F1BF00" /></g>;
  if (img === 'fiesta') {
    body = <>{svg(<>
      <rect x={0} y={0} width={W} height={H} fill="#bfe3ff" opacity={0.6} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => { const u = clamp((k - 10 - i * 4) / 90); const x = lerp(-300, 2300, u) - i * 40, y = 220 + Math.abs(i - 3) * 60; return <g key={i}><path d={`M${x - 40},${y + 6} L${x - 1400},${y + 6}`} stroke={['#AA151B', '#F1BF00', '#AA151B', '#F1BF00', '#AA151B', '#F1BF00', '#AA151B'][i]} strokeWidth={34} strokeLinecap="round" opacity={0.85} /><g transform={`translate(${x},${y})`}><path d="M-60,0 L40,-10 L70,0 L40,10 Z" fill="#e9eef8" stroke={INK2} strokeWidth={4} /><path d="M-10,-6 L-40,-40 L-20,-40 L14,-6 Z M-10,6 L-40,40 L-20,40 L14,6 Z" fill="#c9d3e8" stroke={INK2} strokeWidth={3} /></g></g>; })}
      <path d="M0,860 L200,760 L320,800 L460,700 L620,790 L780,720 L960,780 L1140,690 L1320,770 L1500,720 L1700,790 L1920,740 L1920,1080 L0,1080 Z" fill="#c98b5a" stroke={INK2} strokeWidth={6} />
      <Pop k={k} t0={60} x={1430} y={560}>{card(560, 230, <>{T(0, -20, '12 DE OCTUBRE', 70, '#AA151B')}{T(0, 60, 'FIESTA NACIONAL', 50)}</>)}</Pop>
    </>)}<Peek c="ES" f={f} k={k} x={300} e="laugh" /></>;
  } else if (img === 'tortilla') {
    body = <>{svg(<>
      <Pop k={k} t0={8} x={700} y={600}><ellipse rx={420} ry={120} fill="#fff" stroke={INK2} strokeWidth={6} /><ellipse cy={-40} rx={330} ry={100} fill="#f2c14e" stroke={INK2} strokeWidth={6} /><path d="M-330,-40 Q-320,40 0,50 Q320,40 330,-40" fill="#e0a83a" stroke={INK2} strokeWidth={6} /><path d="M0,-40 L330,-60 Q300,10 0,-40 Z" fill="#fff2b8" stroke={INK2} strokeWidth={4} />{[[-150, -60], [-60, -90], [80, -80], [180, -50], [-220, -30]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={26} ry={12} fill="#d9902a" opacity={0.8} />)}</Pop>
      <Pop k={k} t0={40} x={1450} y={400}><g transform="rotate(4)"><rect x={-260} y={-190} width={520} height={380} fill="#f3e6c4" stroke={INK2} strokeWidth={6} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-220,${-110 + i * 50} q110,${-10 + (i % 2) * 20} 220,0 q110,${(i % 2) * -20} 220,0`} stroke="#6b5a45" strokeWidth={5} fill="none" />)}{T(0, -140, 'NAVARRA', 46, '#7a3b1f')}</g></Pop>
    </>)}<Big x={1450} y={760} k={k} t0={70} size={130} color="#e0a83a">1817</Big><Peek c="ES" f={f} k={k} x={1750} e="proud" /></>;
  } else if (img === 'paella') {
    body = <>{svg(<>
      <path d="M0,520 C500,480 1300,560 1920,500 L1920,1080 L0,1080 Z" fill="#a9d18e" />
      {Array.from({length: 7}, (_, r) => <path key={r} d={`M0,${560 + r * 70} C600,${530 + r * 70} 1300,${590 + r * 70} 1920,${550 + r * 70}`} stroke="#7fb36a" strokeWidth={10} fill="none" />)}
      <Pop k={k} t0={10} x={700} y={700}><ellipse rx={420} ry={170} fill="#2d2d2d" stroke={INK2} strokeWidth={8} /><ellipse cy={-12} rx={380} ry={145} fill="#f0b429" stroke={INK2} strokeWidth={5} /><path d="M-420,0 L-520,-10 M420,0 L520,-10" stroke="#2d2d2d" strokeWidth={22} strokeLinecap="round" />{Array.from({length: 26}, (_, i) => <circle key={i} cx={Math.cos(i * 2.4) * (60 + (i * 37) % 280)} cy={-12 + Math.sin(i * 2.4) * (24 + (i * 13) % 100)} r={i % 3 ? 14 : 22} fill={i % 3 ? '#7ab648' : '#c96a3a'} stroke={INK2} strokeWidth={3} />)}</Pop>
      <Pop k={k} t0={50} x={1440} y={330}>{card(620, 220, <>{T(0, -10, 'PAELLA = SARTÉN', 64, '#c1121f')}{T(0, 60, '(EN VALENCIANO)', 40)}</>)}</Pop>
    </>)}<Peek c="ES" f={f} k={k} x={1700} e="happy" /></>;
  } else if (img === 'jamon') {
    body = <>{svg(<>
      <path d="M0,700 C500,660 1200,740 1920,690 L1920,1080 L0,1080 Z" fill="#d9c27a" stroke={INK2} strokeWidth={6} />
      {[[200, 560, 1.2], [520, 520, 0.9], [1580, 540, 1.1], [1820, 600, 0.8]].map(([x, y, sc], i) => <g key={i} transform={`translate(${x},${y}) scale(${sc})`}><rect x={-16} y={40} width={32} height={140} fill="#6b4b33" stroke={INK2} strokeWidth={4} /><ellipse rx={130} ry={90} fill="#4e7d3a" stroke={INK2} strokeWidth={5} /><ellipse cx={-40} cy={-20} rx={60} ry={40} fill="#5f9446" /></g>)}
      {Array.from({length: 5}, (_, i) => <Pop key={i} k={k} t0={14 + i * 8} x={520 + i * 230} y={860 + (i % 2) * 40}><g transform={`translate(0,${Math.abs(Math.sin(f * 0.1 + i)) * -10}) scale(${i % 2 ? -1 : 1},1)`}><ellipse rx={90} ry={50} fill="#4a3a3f" stroke={INK2} strokeWidth={5} /><ellipse cx={86} cy={-6} rx={36} ry={28} fill="#4a3a3f" stroke={INK2} strokeWidth={5} /><ellipse cx={116} cy={0} rx={12} ry={10} fill="#6b5257" stroke={INK2} strokeWidth={3} /><circle cx={92} cy={-14} r={4} fill="#fff" />{[-50, -20, 30, 60].map((lx) => <rect key={lx} x={lx - 8} y={36} width={16} height={34} rx={5} fill="#3b2f33" stroke={INK2} strokeWidth={3} />)}</g></Pop>)}
      {Array.from({length: 12}, (_, i) => <Pop key={i} k={k} t0={40 + i * 3} x={300 + hash(i) * 1300} y={820 + hash(i * 3) * 160}><ellipse rx={14} ry={20} fill="#8a5a2b" stroke={INK2} strokeWidth={3} /><path d="M-14,-10 Q0,-30 14,-10" fill="#6b4b33" stroke={INK2} strokeWidth={3} /></Pop>)}
      <Pop k={k} t0={60} x={1100} y={300}>{card(560, 190, <>{T(0, 0, 'MONTANERA', 76, '#7a3b1f')}{T(0, 60, 'OTOÑO + INVIERNO', 40)}</>)}</Pop>
    </>)}</>;
  } else if (img === 'olivo') {
    body = <>{svg(<>
      <path d="M0,520 C600,480 1300,540 1920,500 L1920,1080 L0,1080 Z" fill="#d9b77a" />
      {Array.from({length: 5}, (_, r) => Array.from({length: 11}, (_, c) => { const sc = 0.5 + r * 0.18; return <Pop key={r + '_' + c} k={k} t0={4 + c * 2 + r * 5} x={60 + c * 180 + (r % 2) * 90} y={560 + r * 100}><g transform={`scale(${sc})`}><path d="M-8,0 Q-14,40 -4,80 L10,80 Q18,40 8,0 Z" fill="#6b4b33" stroke={INK2} strokeWidth={4} /><ellipse cy={-30} rx={80} ry={52} fill="#7c9a4d" stroke={INK2} strokeWidth={4} /><circle cx={-30} cy={-30} r={7} fill="#3b2f24" /><circle cx={24} cy={-18} r={7} fill="#3b2f24" /></g></Pop>; }))}
      <Pop k={k} t0={50} x={1480} y={260}><path d="M-50,-170 h100 v60 q50,30 50,90 v200 q0,14 -14,14 h-172 q-14,0 -14,-14 v-200 q0,-60 50,-90 Z" fill="#b7c94a" stroke={INK2} strokeWidth={6} opacity={0.95} /><rect x={-70} y={20} width={140} height={90} rx={8} fill="#f6efe0" stroke={INK2} strokeWidth={4} />{T(0, 78, 'ACEITE', 34, '#4e6b1f')}</Pop>
    </>)}<Big x={700} y={260} k={k} t0={30} size={110} color="#4e6b1f">N.º 1 DEL MUNDO</Big></>;
  } else if (img === 'reloj') {
    const ang = Math.min(1, k / 80) * 30;
    body = <>{svg(<>
      <Pop k={k} t0={6} x={620} y={520}><circle r={300} fill="#fffaf0" stroke={INK2} strokeWidth={12} />{Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-270} x2={0} y2={-235} stroke={INK2} strokeWidth={10} transform={`rotate(${i * 30})`} />)}<line x1={0} y1={0} x2={0} y2={-150} stroke={INK2} strokeWidth={16} strokeLinecap="round" transform={`rotate(${300 + ang})`} /><line x1={0} y1={0} x2={0} y2={-230} stroke="#c1121f" strokeWidth={10} strokeLinecap="round" transform={`rotate(${f * 6})`} /><circle r={18} fill={INK2} /></Pop>
      <Pop k={k} t0={40} x={1400} y={380}>{card(700, 300, <>{T(0, -70, '1940', 90, '#c1121f')}{T(0, 10, '+1 HORA', 64)}{T(0, 90, 'HORA DE EUROPA CENTRAL', 40, '#1d4e89')}</>)}</Pop>
      <Pop k={k} t0={80} x={1400} y={720}><g>{[['PT', -230], ['UK', 0], ['ES', 230]].map(([c, x]) => <g key={c as string} transform={`translate(${x},0)`}><rect x={-100} y={-70} width={200} height={140} rx={16} fill="#1b1430" stroke={INK2} strokeWidth={4} /><text y={20} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill={c === 'ES' ? '#ffd166' : '#7ef0b0'}>{c === 'ES' ? '22:00' : '21:00'}</text><text y={56} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={24} fill="#cfd3ff">{c === 'ES' ? 'ESPAÑA' : c === 'PT' ? 'PORTUGAL' : 'REINO UNIDO'}</text></g>)}</g></Pop>
    </>)}<Peek c="ES" f={f} k={k} x={240} e="shock" /></>;
  } else if (img === 'raya') {
    const u = eOut((k - 20) / 80);
    body = <>{svg(<>
      <path d="M0,0 L1920,0 L1920,1080 L0,1080 Z" fill="#cfe7f5" />
      <path d="M560,120 L1500,140 L1640,300 L1560,520 L1660,700 L1380,900 L900,960 L760,900 L700,760 L640,560 L600,380 Z" fill="#f1d9a0" stroke={INK2} strokeWidth={6} />
      <path d="M560,120 L760,130 L720,300 L760,420 L700,560 L740,700 L700,880 L640,900 L560,820 L520,640 L470,460 L500,300 Z" fill="#b9dca0" stroke={INK2} strokeWidth={6} />
      <path d="M760,130 L720,300 L760,420 L700,560 L740,700 L700,880" stroke="#c1121f" strokeWidth={12} fill="none" strokeDasharray="1400" strokeDashoffset={1400 * (1 - u)} strokeLinecap="round" />
      {T(600, 520, 'PORTUGAL', 40, '#2f6b2f')}{T(1150, 520, 'ESPAÑA', 64, '#AA151B')}
    </>)}<Big x={1450} y={820} k={k} t0={60} size={100} color="#c1121f">1.214 KM</Big><Big x={1450} y={935} k={k} t0={90} size={70} color="#1d4e89">DESDE 1297</Big></>;
  } else if (img === 'turistas') {
    const bar = (x: number, v: number, c: string, lab: string, col: string) => { const h = 560 * v * eOut((k - 20) / 60); return <g><rect x={x - 130} y={900 - h} width={260} height={h} rx={14} fill={col} stroke={INK2} strokeWidth={6} /><g transform={`translate(${x - 70},${940})`}><Flag c={c} w={140} h={94} /></g>{T(x, 880 - h, lab, 64)}</g>; };
    body = <>{svg(<>
      {bar(700, 1, 'FR', '100 M', '#4f7cc9')}{bar(1200, 0.94, 'ES', '94 M', '#e8a33a')}
      <Pop k={k} t0={80} x={1580} y={260}>{card(420, 150, T(0, 22, 'N.º 1 vs N.º 2', 54, '#c1121f'))}</Pop>
    </>)}<Peek c="FR" f={f} k={k} x={300} e="smug" /></>;
  } else if (img === 'arroz') {
    body = <>{svg(<>
      <path d="M0,600 C600,560 1300,640 1920,590 L1920,1080 L0,1080 Z" fill="#8fc6d6" />
      {Array.from({length: 4}, (_, r) => Array.from({length: 14}, (_, c) => <Pop key={r + '_' + c} k={k} t0={4 + c * 2 + r * 3} x={60 + c * 140 + (r % 2) * 70} y={640 + r * 100}><path d="M0,40 Q-6,0 -20,-40 M0,40 Q4,-10 10,-50 M0,40 Q8,0 26,-34" stroke="#5f9a3a" strokeWidth={6} fill="none" /><ellipse cx={10} cy={-54} rx={7} ry={12} fill="#e8d27a" /></Pop>))}
      <Pop k={k} t0={50} x={600} y={300}><g><g transform="translate(-140,-80)"><Flag c="IT" w={240} h={160} /></g><rect x={-140} y={-80} width={240} height={160} fill="none" stroke={INK2} strokeWidth={5} />{T(-20, 140, 'N.º 1', 70, '#2a9d8f')}</g></Pop>
      <Pop k={k} t0={70} x={1250} y={330}><g transform="scale(0.8)"><g transform="translate(-120,-80)"><Flag c="ES" w={240} h={160} /></g><rect x={-120} y={-80} width={240} height={160} fill="none" stroke={INK2} strokeWidth={5} />{T(0, 140, 'N.º 2', 70, '#c1121f')}</g></Pop>
    </>)}<Peek c="IT" f={f} k={k} x={1700} e="smug" /></>;
  } else if (img === 'britanicos') {
    body = <>{svg(<>
      <rect x={0} y={560} width={W} height={520} fill="#f3dc9b" /><rect x={0} y={420} width={W} height={150} fill="#3d9bd1" />
      {Array.from({length: 18}, (_, i) => <Pop key={i} k={k} t0={6 + i * 3} x={100 + (i % 9) * 210} y={680 + Math.floor(i / 9) * 180}><path d="M-60,-40 Q0,-110 60,-40 Z" fill={['#c1121f', '#ffffff', '#1d4e89'][i % 3]} stroke={INK2} strokeWidth={4} /><line x1={0} y1={-60} x2={0} y2={40} stroke={INK2} strokeWidth={5} /><rect x={-50} y={40} width={100} height={22} rx={8} fill={['#ff8fab', '#ffd166', '#8fd3ff'][i % 3]} stroke={INK2} strokeWidth={3} /></Pop>)}
      <Pop k={k} t0={40} x={1380} y={250}>{card(640, 220, <>{T(0, -10, '+18 MILLONES', 76, '#1d4e89')}{T(0, 60, 'DE BRITÁNICOS EN 2024', 40)}</>)}</Pop>
    </>)}<Peek c="UK" f={f} k={k} x={360} e="happy" /></>;
  } else if (img === 'abendbrot') {
    body = <>{svg(<>
      <rect x={0} y={640} width={W} height={440} fill="#c98b5a" stroke={INK2} strokeWidth={6} />
      <Pop k={k} t0={8} x={640} y={700}><ellipse rx={360} ry={70} fill="#fff" stroke={INK2} strokeWidth={6} /><path d="M-240,-10 Q-240,-120 -100,-120 L100,-120 Q240,-120 240,-10 Z" fill="#b5793d" stroke={INK2} strokeWidth={6} />{[-150, -60, 30, 120].map((x) => <path key={x} d={`M${x},-110 q20,20 0,40`} stroke="#8a5528" strokeWidth={5} fill="none" />)}<g transform="translate(260,-20)"><path d="M-60,30 L60,30 L40,-40 L-40,-40 Z" fill="#ffd166" stroke={INK2} strokeWidth={5} /><circle cx={-10} cy={0} r={7} fill="#e8b23a" /></g><g transform="translate(-300,-14)"><ellipse rx={70} ry={30} fill="#d0675a" stroke={INK2} strokeWidth={5} /><circle cx={-20} r={8} fill="#f6c8b8" /><circle cx={20} cy={6} r={6} fill="#f6c8b8" /></g></Pop>
      <Pop k={k} t0={40} x={1420} y={360}><g>{[['DE', -230, '18:00', '#7ef0b0'], ['ES', 230, '22:00', '#ffd166']].map(([c, x, t, col]) => <g key={c as string} transform={`translate(${x},0)`}><rect x={-190} y={-110} width={380} height={220} rx={20} fill="#1b1430" stroke={INK2} strokeWidth={5} /><g transform="translate(-40,-90)"><Flag c={c as string} w={80} h={52} /></g><text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={90} fill={col as string}>{t}</text></g>)}</g></Pop>
    </>)}<Big x={1420} y={620} k={k} t0={70} size={90} color="#3b2f24">HORA DE CENAR</Big></>;
  } else if (img === 'andorra') {
    body = <>{svg(<>
      <path d="M0,760 L260,380 L460,560 L760,260 L1060,560 L1300,340 L1600,600 L1920,420 L1920,1080 L0,1080 Z" fill="#8aa0b8" stroke={INK2} strokeWidth={6} />
      <path d="M260,380 L320,470 L280,450 L230,500 L210,440 Z M760,260 L830,370 L780,350 L720,400 L700,340 Z M1300,340 L1360,430 L1320,410 L1270,460 L1250,400 Z" fill="#fff" />
      <FlagPole c="FR" x={560} y={420} w={260} f={f} /><FlagPole c="ES" x={1200} y={420} w={260} f={f} />
      <Pop k={k} t0={50} x={560} y={975}>{T(0, 0, 'PRESIDENTE DE FRANCIA', 42, '#1d4e89')}</Pop><Pop k={k} t0={70} x={1330} y={975}>{T(0, 0, 'OBISPO DE URGELL', 42, '#AA151B')}</Pop>
    </>)}<Big x={1400} y={250} k={k} t0={20} size={90} color="#0018A8">2 JEFES DE ESTADO</Big><Peek c="AD" f={f} k={k} x={960} e="scared" /></>;
  } else if (img === 'hablantes') {
    body = <>{svg(<>
      {Array.from({length: 13}, (_, i) => <Pop key={i} k={k} t0={6 + i * 3} x={180 + (i % 13) * 120} y={720}><g><circle r={44} fill="#006847" stroke={INK2} strokeWidth={4} /><circle r={30} fill="#fff" /><circle r={14} fill="#ce1126" /></g></Pop>)}
      {Array.from({length: 5}, (_, i) => <Pop key={i} k={k} t0={50 + i * 4} x={180 + i * 120} y={880}><g><circle r={44} fill="#F1BF00" stroke={INK2} strokeWidth={4} /><circle r={18} fill="#AA151B" /></g></Pop>)}
      {T(80, 650, 'MÉXICO: +130 M', 54, '#006847', 'start')}{T(80, 960, 'ESPAÑA: ~49 M', 54, '#AA151B', 'start')}
      <Pop k={k} t0={40} x={1500} y={330}>{card(560, 200, <>{T(0, -4, '×3', 110, '#006847')}{T(0, 70, 'CASI TRES VECES', 40)}</>)}</Pop>
    </>)}<Peek c="MX" f={f} k={k} x={1720} e="laugh" /></>;
  } else if (img === 'columbus') {
    body = <>{svg(<>
      <rect x={0} y={700} width={W} height={380} fill="#9aa3ad" /><rect x={0} y={690} width={W} height={20} fill="#e9e4dc" />
      {Array.from({length: 8}, (_, i) => { const x = ((i * 260 + k * 3) % 2200) - 140; return <g key={i} transform={`translate(${x},640)`}><rect x={-6} y={-200} width={12} height={200} fill="#6b5a45" /><g transform="translate(6,-200)"><Flag c="US" w={150} h={80} /></g></g>; })}
      <Pop k={k} t0={20} x={1300} y={300}><g transform="rotate(-3)"><rect x={-250} y={-180} width={500} height={360} rx={18} fill="#fff" stroke={INK2} strokeWidth={6} /><rect x={-250} y={-180} width={500} height={90} rx={18} fill="#c1121f" stroke={INK2} strokeWidth={6} />{T(0, -118, 'OCTUBRE', 52, '#fff')}{T(0, 40, '2.º LUNES', 70, INK2)}{T(0, 120, 'DESDE 1937', 44, '#1d4e89')}</g></Pop>
    </>)}<Peek c="US" f={f} k={k} x={400} e="laugh" /></>;
  } else if (img === 'coria') {
    body = <>{svg(<>
      <path d="M0,720 C500,690 1300,760 1920,700 L1920,1080 L0,1080 Z" fill="#5fa8d3" stroke={INK2} strokeWidth={6} />
      <g transform="translate(300,560)"><path d="M-200,0 L-120,-150 L120,-150 L200,0 Z" fill="#7a3b1f" stroke={INK2} strokeWidth={6} /><rect x={-150} y={0} width={300} height={160} fill="#f6efe0" stroke={INK2} strokeWidth={6} /></g>
      <Pop k={k} t0={20} x={1000} y={420}><g><rect x={-150} y={-250} width={300} height={500} rx={10} fill="#f6efe0" stroke={INK2} strokeWidth={6} /><circle r={80} fill="#BC002D" /><g transform="translate(0,160)">{T(0, 0, 'HASEKURA', 44, INK2)}</g></g></Pop>
      <Pop k={k} t0={55} x={1500} y={320}>{card(560, 220, <>{T(0, -10, '~700', 100, '#BC002D')}{T(0, 70, 'SE APELLIDAN «JAPÓN»', 40)}</>)}</Pop>
    </>)}<Big x={1500} y={600} k={k} t0={80} size={90} color="#1d4e89">1614</Big><Peek c="JP" f={f} k={k} x={1760} e="happy" /></>;
  } else if (img === 'estrecho') {
    const u = eOut((k - 30) / 60);
    body = <>{svg(<>
      <rect x={0} y={0} width={W} height={H} fill="#4fa3d1" />
      <path d="M0,0 L1920,0 L1920,330 Q1400,380 1100,340 Q800,300 400,380 Q160,420 0,400 Z" fill="#f1d9a0" stroke={INK2} strokeWidth={6} />
      <path d="M0,1080 L1920,1080 L1920,760 Q1500,700 1100,740 Q800,780 400,700 Q160,660 0,690 Z" fill="#e6b980" stroke={INK2} strokeWidth={6} />
      {T(1500, 200, 'ESPAÑA', 70, '#AA151B')}{T(1500, 950, 'MARRUECOS', 70, '#006233')}
      <line x1={1000} y1={350} x2={1000} y2={350 + 380 * u} stroke="#fff" strokeWidth={10} strokeDasharray="30 18" />
      {Array.from({length: 12}, (_, i) => <path key={i} d={`M${(i * 170 + f * 2) % 2000 - 40},${480 + (i % 3) * 70} q20,-10 40,0`} stroke="#bfe3ff" strokeWidth={4} fill="none" />)}
    </>)}<Big x={1320} y={540} k={k} t0={60} size={120} color="#fff">14 KM</Big><Big x={560} y={540} k={k} t0={90} size={70} color="#ffd166">MUNDIAL 2030</Big></>;
  } else if (img === 'idioma') {
    body = <>{svg(<>
      <Pop k={k} t0={6} x={620} y={540}><circle r={330} fill="#4fa3d1" stroke={INK2} strokeWidth={8} /><path d="M-200,-180 Q-120,-240 -40,-200 Q0,-120 -60,-60 Q-140,-20 -120,80 Q-100,200 -180,160 Q-280,60 -260,-80 Z" fill="#f1d9a0" stroke={INK2} strokeWidth={5} /><path d="M60,-240 Q160,-260 220,-160 Q260,-40 180,40 Q120,120 160,220 Q60,260 40,140 Q20,20 60,-80 Z" fill="#f1d9a0" stroke={INK2} strokeWidth={5} /></Pop>
      {Array.from({length: 24}, (_, i) => { const a = i * 0.9 + f * 0.01, rr = 380 + (i % 3) * 30; return <g key={i} transform={`translate(${620 + Math.cos(a) * rr},${540 + Math.sin(a) * rr * 0.8}) scale(${eOut((k - i * 2) / 20)})`}><rect x={-34} y={-22} width={68} height={44} rx={14} fill="#fff" stroke={INK2} strokeWidth={3} /><text y={10} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#AA151B">¡Ñ!</text></g>; })}
    </>)}<Big x={1430} y={430} k={k} t0={30} size={130} color="#AA151B"><Num k={k} t0={30} to={635} dur={50} /> M</Big><Big x={1430} y={600} k={k} t0={60} size={60} color="#3b2f24">HABLAN ESPAÑOL</Big></>;
  } else if (img === 'filipinas') {
    body = <>{svg(<>
      <rect x={0} y={0} width={W} height={H} fill="#7cc0e0" />
      {[[700, 300, 1.2], [820, 520, 1.6], [760, 760, 1.1], [980, 640, 0.9], [620, 580, 0.7]].map(([x, y, sc], i) => <Pop key={i} k={k} t0={8 + i * 6} x={x} y={y}><g transform={`scale(${sc})`}><path d="M-90,0 Q-70,-70 0,-60 Q80,-70 90,0 Q60,60 0,50 Q-70,60 -90,0 Z" fill="#7fbf6a" stroke={INK2} strokeWidth={5} /><path d="M-30,-20 l10,-40 l10,40" stroke="#4e7d3a" strokeWidth={6} fill="none" /></g></Pop>)}
      <Pop k={k} t0={40} x={1450} y={380}>{card(620, 300, <>{T(0, -80, 'FELIPE', 90, '#0038A8')}{T(0, 10, '→ FILIPINAS', 70, '#CE1126')}{T(0, 100, '1543', 60, INK2)}</>)}</Pop>
    </>)}<Peek c="PH" f={f} k={k} x={1700} e="proud" /></>;
  } else if (img === 'palabras') {
    const W2: [string, string][] = [['MESA', 'MESA'], ['SILLA', 'SILYA'], ['CUCHARA', 'KUTSARA'], ['TENEDOR', 'TINIDOR'], ['LAS DOS', 'ALAS DOS']];
    body = <>{svg(<>
      {W2.map(([es, tl], i) => <Pop key={i} k={k} t0={10 + i * 14} x={960} y={270 + i * 145}><g><rect x={-700} y={-55} width={560} height={110} rx={18} fill="#fff3b0" stroke={INK2} strokeWidth={5} />{T(-420, 22, es, 60, '#AA151B')}<path d="M-120,0 L120,0 M90,-26 L120,0 L90,26" stroke={INK2} strokeWidth={10} fill="none" strokeLinecap="round" /><rect x={140} y={-55} width={560} height={110} rx={18} fill="#d6e6ff" stroke={INK2} strokeWidth={5} />{T(420, 22, tl, 60, '#0038A8')}</g></Pop>)}
    </>)}<Peek c="PH" f={f} k={k} x={1800} e="laugh" /></>;
  } else if (img === 'baler') {
    body = <>{svg(<>
      <path d="M0,760 C500,730 1300,790 1920,740 L1920,1080 L0,1080 Z" fill="#7fae5c" stroke={INK2} strokeWidth={6} />
      {[150, 1700, 1820, 60].map((x, i) => <g key={i} transform={`translate(${x},${700 - (i % 2) * 40})`}><path d="M0,0 Q10,-180 0,-260" stroke="#6b4b33" strokeWidth={16} fill="none" />{[0, 1, 2, 3, 4].map((j) => <path key={j} d={`M0,-260 q${-90 + j * 45},-30 ${-120 + j * 60},40`} stroke="#3f7d4f" strokeWidth={14} fill="none" strokeLinecap="round" />)}</g>)}
      <Pop k={k} t0={10} x={1000} y={720}><g transform="scale(0.78)"><rect x={-260} y={-200} width={520} height={400} fill="#efe1c0" stroke={INK2} strokeWidth={6} /><path d="M-300,-200 L0,-360 L300,-200 Z" fill="#a4562d" stroke={INK2} strokeWidth={6} /><rect x={-60} y={40} width={120} height={160} rx={60} fill="#5a3a22" stroke={INK2} strokeWidth={5} /><rect x={-40} y={-460} width={80} height={110} fill="#efe1c0" stroke={INK2} strokeWidth={5} /><path d="M0,-460 L0,-560" stroke={INK2} strokeWidth={6} /><g transform="translate(0,-560)"><rect width={110} height={70} fill="#AA151B" /><rect y={17} width={110} height={36} fill="#F1BF00" /></g></g></Pop>
    </>)}<Big x={430} y={380} k={k} t0={40} size={140} color="#AA151B"><Num k={k} t0={40} to={337} dur={60} /></Big><Big x={430} y={520} k={k} t0={60} size={60} color="#3b2f24">DÍAS</Big><Big x={1420} y={400} k={k} t0={90} size={52} color="#0038A8">30 JUNIO: DÍA DE LA AMISTAD</Big></>;
  } else if (img === 'redes') {
    body = <>{svg(<>
      <Pop k={k} t0={6} x={700} y={560}><g><rect x={-200} y={-380} width={400} height={760} rx={50} fill="#1b1430" stroke={INK2} strokeWidth={8} /><rect x={-176} y={-330} width={352} height={640} rx={20} fill="#fffaf0" /><rect x={-150} y={-280} width={300} height={260} rx={14} fill="#cfe7f5" /><rect x={-130} y={-120} width={260} height={70} rx={10} fill="#f4f1de" stroke={INK2} strokeWidth={3} /><circle cx={0} cy={-200} r={50} fill="#F1BF00" stroke={INK2} strokeWidth={4} /><circle cx={0} cy={-200} r={22} fill="#AA151B" />{T(0, 60, '¡NADIE FUE!', 40, '#c1121f')}</g></Pop>
      {Array.from({length: 16}, (_, i) => { const u = ((k * 0.012 + hash(i)) % 1); return <text key={i} x={760 + Math.sin(i * 3 + f * 0.03) * 160 + i * 6} y={900 - u * 800} fontFamily="Lilita" fontSize={50 + hash(i * 3) * 30} fill={['#ef476f', '#118ab2', '#ffd166'][i % 3]} opacity={1 - u} textAnchor="middle">{['♥', '👍', '↻'][i % 3]}</text>; })}
    </>)}<Big x={1450} y={420} k={k} t0={30} size={120} color="#0038A8">+3 H/DÍA</Big><Big x={1450} y={560} k={k} t0={60} size={56} color="#3b2f24">EN REDES SOCIALES</Big><Peek c="PH" f={f} k={k} x={1750} e="laugh" /></>;
  }
  return <CutFrame k={k} label={p.label} year={p.year}>{body}<Stamp k={k} /></CutFrame>;
};


// ---------------------------------------------------------------- the giant card
const NOTES: [string, string, number, number, number, string][] = [
  ['PH', '¡Maligayang kaarawan!', 330, 470, -4, '#0038A8'], ['PT', '¡Parabéns, vizinha!', 800, 450, 3, '#2a9d8f'], ['FR', 'Joyeux anniversaire !', 1260, 470, -2, '#1d4e89'],
  ['IT', '¡Tanti auguri!', 1600, 540, 4, '#2a9d8f'], ['UK', 'Happy birthday, darling!', 360, 640, 3, '#c1121f'], ['DE', 'Alles Gute!', 800, 640, -3, '#3b2f24'],
  ['MX', '¡Feliz cumple, güey!', 1240, 650, 2, '#2a9d8f'], ['AR', '¡Feliz cumple, che!', 1600, 700, -3, '#1d4e89'], ['MA', '¡Mabrouk!', 560, 820, -2, '#c1121f'],
];
const BigCardScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const open = eOut(k / 30);
  return <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg,#bfe3ff,#e9f6ff)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      {Array.from({length: 14}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={(hash(i * 5) * H - f * (1 + hash(i))) % H + (f * (1 + hash(i)) > hash(i * 5) * H ? H : 0)} r={30 + hash(i) * 40} fill={['#ffd166', '#ef476f', '#06d6a0', '#118ab2'][i % 4]} opacity={0.25} />)}
      <g transform={`translate(960,${lerp(1300, 640, open)}) rotate(${lerp(10, -1.5, open)})`}>
        <rect x={-860} y={-330} width={1720} height={690} rx={60} fill="#fffdf6" stroke={INK} strokeWidth={10} />
        <path d="M-860,-200 H860" stroke="#e8dcc0" strokeWidth={4} /><text y={-232} textAnchor="middle" fontFamily="Lilita" fontSize={84} fill="#c1121f" stroke={INK} strokeWidth={4} paintOrder="stroke">¡FELIZ CUMPLEAÑOS, ESPAÑA!</text>
      </g>
    </svg>
    {['PH', ...CROWD].map((c, i) => <div key={c} style={{position: 'absolute', left: 130 + i * 135 - 22, top: lerp(1200, 205, eOut((k - 10 - i * 3) / 26)) + Math.sin(f * 0.1 + i) * 6 - 22, width: 88, height: 88}}><Ball c={c} r={40} e="laugh" t={f + i * 7} look={0} blinkSeed={i} rot={Math.sin(f * 0.08 + i) * 8} /></div>)}
    {NOTES.map(([c, txt, x, y, rot, col], i) => { const u = eOut((k - 30 - i * 7) / 14); const yy = y - 640 + lerp(1300, 640, open); return <div key={c} style={{position: 'absolute', left: x, top: yy, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${u})`, display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: col, whiteSpace: 'nowrap'}}><FlagDot c={c} s={36} />{txt}</div>; })}
    {(() => { const ln = LINES.find((l) => l.start >= s.start && l.start < s.end && l.spk === HOST); const t0 = ln ? ln.start - s.start - 30 : 120; const u = back((k - t0) / 18); const yy = 690 - 640 + lerp(1300, 640, open); return <div style={{position: 'absolute', left: 960, top: yy, transform: `translate(-50%,-50%) rotate(-3deg) scale(${u * 1.0})`, display: 'flex', alignItems: 'center', gap: 16, padding: '10px 30px', background: '#fff3b0', border: `5px solid ${INK}`, borderRadius: 20, fontFamily: 'Lilita', fontSize: 66, color: '#1d4e89'}}><FlagDot c="PH" s={60} />¡Salamat, Filipinas!</div>; })()}
  </AbsoluteFill>;
};

const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #3b2f6b, #15112b)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', transform: `scale(${back(k / 14)})`, fontFamily: 'Lilita', fontSize: 108, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: '4px #1b1430', textShadow: '0 8px 0 #1b1430'}}>¿A QUÉ PAÍS INVITARÍAS<br />A TU CUMPLE?</div>
    {['PH', 'ES', 'PT', 'FR', 'MX', 'AR', 'IT', 'JP'].map((c, i) => <Char key={c} a={{c, x: 260 + i * 200, y: 880 + (i % 2) * 24 + (1 - eOut((k - i * 3) / 16)) * 300, r: 78, e: 'laugh', look: i < 4 ? 1 : -1}} f={f + i * 13} ex={{acc: ACC[c]}} />)}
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
