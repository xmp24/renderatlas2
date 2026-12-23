// "Nadie fue al cumpleaños de España (excepto UN país)" - countryballs, 1080p60
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {Ball, Expr, FlagDot, Flag, INK} from './HospChars';
import TLJ from './HospTimeline.json';

const fh = delayRender('hosp-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('NoteJP', `url(${staticFile('notejp.woff2')})`).load(),
  new FontFace('NoteEL', `url(${staticFile('noteel.woff2')})`).load(),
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
// v4: camera that always covers the frame (no black borders): clamp translation for scale z about (ox,oy)
const fitT = (ox: number, oy: number, z: number, tx: number, ty: number) => { z = Math.max(1, z); return [Math.max((1 - z) * (1920 - ox), Math.min((z - 1) * ox, tx)), Math.max((1 - z) * (1080 - oy), Math.min((z - 1) * oy, ty))]; };
const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
const CFG: any = TL.cfg; const TREE: number[] = CFG.tree || CFG.table;
const NAME: Record<string, string> = {...TL.names, ALL: TL.cfg.all || 'Everyone'};
const CARDS: string[] = TL.cards; const CROWD: string[] = TL.crowd; const MSG: Record<string, string> = TL.cardmsg;
const ACC: Record<string, string[]> = {ES: ['flower'], PH: ['strawhat'], AD: ['scarf'], PT: ['scarf'], FR: ['beret'], IT: ['chefhat'], UK: ['tophat'], DE: [], AR: ['beret'], US: ['cap'], JP: ['headband'], MX: ['sombrero'], CO: ['bowred'], MA: []};
Object.assign(ACC, CFG.acc || {});
const HOST: string = CFG.host; const GIFT = CFG.gift || (HOST === 'FR' ? 'props/gift_blue.png' : 'props/gift_red.png'); const PHAT: string = CFG.partyHat || 'partyhat';
const HACC: string[] = ACC[HOST] || [];
const POS: Record<string, any> = {}; const CUR = {f: -1}; const BUBF = {f: -1, s: -1}; const XT = {f: -1, ox: 0, oy: 0, tx: 0, ty: 0, z: 1}; const CUTT = {t: '', o: ''};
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
Object.assign(STY, {AT: {sp: 0.08, amp: 4, tilt: 3, sq: 0.09, ph: 0.7, hopEvery: 0}, PL: {sp: 0.1, amp: 6, tilt: 4, sq: 0.1, ph: 2.1, hopEvery: 100}, DK: {sp: 0.06, amp: 3, tilt: 2, sq: 0.07, ph: 3.3, hopEvery: 0},
  TR: {sp: 0.13, amp: 8, tilt: 6, sq: 0.11, ph: 4.1, hopEvery: 72}, BE: {sp: 0.07, amp: 4, tilt: 3, sq: 0.08, ph: 5.5, hopEvery: 0}, SN: {sp: 0.14, amp: 9, tilt: 7, sq: 0.12, ph: 0.2, hopEvery: 58},
  CA: {sp: 0.1, amp: 7, tilt: 4, sq: 0.1, ph: 1.6, hopEvery: 90}, MC: {sp: 0.06, amp: 3, tilt: 2, sq: 0.06, ph: 2.6, hopEvery: 0}, LU: {sp: 0.07, amp: 3, tilt: 2, sq: 0.07, ph: 4.8, hopEvery: 0}});
Object.assign(STY, {SM: {sp: 0.19, amp: 5, tilt: 7, sq: 0.14, ph: 0.9, hopEvery: 46}, EG: {sp: 0.045, amp: 4, tilt: 3.5, sq: 0.07, ph: 2.3, hopEvery: 0}, GR: {sp: 0.12, amp: 8, tilt: 7, sq: 0.11, ph: 3.6, hopEvery: 84}, SE: {sp: 0.055, amp: 3, tilt: 2, sq: 0.06, ph: 1.2, hopEvery: 0}, CA: {sp: 0.09, amp: 3, tilt: 6, sq: 0.08, ph: 1.6, hopEvery: 0}, AR: {sp: 0.13, amp: 9, tilt: 8, sq: 0.13, ph: 2.6, hopEvery: 66}});
const sty = (c: string) => STY[c] || STY.IN;

// ---------------------------------------------------------------- timeline helpers
type Line = {spk: string; text: string; start: number; end: number; o: any; env: number[]};
const LINES: Line[] = TL.lines;
const SCENES: any[] = TL.scenes;
const WINS: {c: string; a: number; b: number; arrive: boolean}[] = TL.cardwins;
const lineAt = (f: number) => { for (let i = LINES.length - 1; i >= 0; i--) if (LINES[i].start <= f) return LINES[i]; return null; };
const amp = (spk: string, f: number) => {
  for (const l of LINES) if (l.start <= f && f < l.end) {
    if (l.spk === spk || (l.spk === 'ALL' && spk !== 'N' && spk !== HOST)) { const i0 = f - l.start; let m = 0, n = 0; for (let d = -4; d <= 4; d++) { const v = l.env[i0 + d]; if (v !== undefined) { const w = 5 - Math.abs(d); m += v * w; n += w; } } const edge = Math.min(1, i0 / 6, (l.end - f) / 8); return n ? (m / n) * 0.85 * Math.max(0, edge) : 0; }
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
const nVisited = (f: number) => { if (crowdScene && f >= crowdScene.start + 70) return CROWD.length + 1; let v = 0; for (const l of VEV) if (f >= l.start + 20) v = l.o.visit ? 1 : 0; return v; };
const lastVA = (f: number) => { let a = 0; for (const l of VEV) if (f >= l.start + 20) a = l.start + 20; return a; };

// ---------------------------------------------------------------- shared UI
const Glass: React.FC<{children: any; style?: any}> = ({children, style}) => (
  <div style={{background: 'linear-gradient(180deg, rgba(28,30,46,.9), rgba(18,20,32,.92))', border: '2px solid rgba(255,255,255,.14)', borderRadius: 20, boxShadow: '0 14px 40px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.1)', ...style}}>{children}</div>
);
const Subtitle: React.FC<{f: number}> = ({f}) => {
  const l = lineAt(f); if (!l || f > l.end + 40) return null;
  if (l.spk !== 'N' && BUBF.f === f && BUBF.s === l.start) return null;
  if (l.spk !== 'N' && f > l.end + 8) return null;
  const words = l.text.split(' ');
  const dur = Math.max(1, l.end - l.start);
  const nW = Math.ceil(clamp((f - l.start) / (dur * 0.4)) * words.length);
  const pop = eOut((f - l.start) / 8);
  const narr = l.spk === 'N', isAll = l.spk === 'ALL';
  const col = narr ? '#fff3c4' : l.spk === 'NS' ? '#ff8a80' : l.spk === HOST ? '#ffd166' : narr ? '#ffd166' : '#b9f6ca';
  return <div style={{position: 'absolute', left: 40, top: 26, width: SCENES.some((s) => s.type === 'rules' && f >= s.start && f < s.end) ? 585 : 1080, transform: `translateY(${(1 - pop) * -14}px)`, opacity: pop}}>
    <Glass style={{padding: '14px 26px 18px 26px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4}}>
        {!narr && !isAll && <FlagDot c={bc(l.spk)} s={32} />}
        {isAll && <div style={{display: 'flex'}}>{[CFG.surprise, ...CROWD.slice(0, 8)].map((c, i) => <div key={c} style={{marginLeft: i ? -10 : 0}}><FlagDot c={c} s={28} /></div>)}</div>}
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: col, letterSpacing: 0.5, textTransform: 'uppercase'}}>{narr ? (CFG.narr || 'Narrator') : NAME[l.spk]}</div>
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
        {press ? (CFG.liked || 'LIKED!') : (CFG.like || 'LIKE')}
      </div>
      {k < 70 && <svg style={{position: 'absolute', left: cx, top: cy, opacity: out}} width={46} height={56} viewBox="0 0 20 24"><path d="M2 1 L2 19 L6.5 15 L9.5 22 L12.5 20.7 L9.6 14 L15.5 14 Z" fill="#fff" stroke="#000" strokeWidth={1.4} strokeLinejoin="round" /></svg>}
    </div>;
  }
  const txt = cta.split(':')[1] || '';
  const typed = txt.slice(0, Math.floor(clamp((k - 8) / 30) * txt.length));
  return <div style={{position: 'absolute', right: 40, bottom: 70, transform: `scale(${pop})`, transformOrigin: 'right center', display: 'flex', alignItems: 'center', gap: 14, padding: '14px 32px 14px 20px', borderRadius: 50, background: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,.4)'}}>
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
  POS[a.c] = {x: a.x, y, r: a.r, f: CUR.f};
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
  POS[w.c] = {x, y: y + 188, r: 92 * sc, f: CUR.f, card: 1, cx: x, cy: y};
  return <div style={{position: 'absolute', left: x - 230, top: y - 290, width: 460, height: 580, transform: `scale(${sc}) rotate(${rot + Math.sin(f * 0.05) * 1.2}deg)`, opacity: op, transformOrigin: 'center center'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: '#fffaf0', border: `7px solid ${INK}`, boxShadow: '0 24px 50px rgba(0,0,0,.45)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, overflow: 'hidden'}}><svg width={460} height={150} viewBox="0 0 460 150" preserveAspectRatio="none"><Flag c={w.c} w={460} h={150} /></svg></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, height: 8, background: INK}} />{(CFG.cardbg || {})[w.c] && <><div style={{position: 'absolute', left: 0, right: 0, top: 318, bottom: 0, overflow: 'hidden', borderTop: `6px solid ${INK}`}}><Img src={staticFile(CFG.cardbg[w.c])} style={{position: 'absolute', height: 300, width: 533, left: -36 + Math.sin(f * 0.012) * 26, top: -10}} /></div></>}
      <div style={{position: 'absolute', left: 18, top: 18, padding: '6px 16px', borderRadius: 12, background: INK, color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, letterSpacing: 1.5}}>{CFG.vcall || '✆ VIDEO CALL'}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: 'Lilita', fontSize: 46, color: INK}}>{NAME[w.c]}</div>
      <div style={{position: 'absolute', left: 30, right: 30, top: 232, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, lineHeight: 1.15, color: '#c1121f'}}>{MSG[w.c]}</div>
      <div style={{position: 'absolute', left: 230 - 92 * 2.2, top: 478 - 92 * 2.2 + Math.sin(f * st.sp + st.ph) * st.amp * 0.4}}>
        <div style={{width: 92 * 4.4, height: 92 * 4.4}}><Ball c={w.c} r={92} e={(() => { const q = LINES.filter((l) => l.spk === w.c && l.start <= f).pop() as any; const tg = q ? q.tag : ''; return tg === 'sad' ? 'sad' : tg === 'laughs' ? 'laugh' : A > 0.05 ? (tg === 'calm' ? 'normal' : 'happy') : tg === 'calm' ? 'smug' : 'normal'; })() as Expr} t={f} look={-0.8} sx={1 - A * 0.05} sy={1 + A * 0.08} rot={Math.sin(f * st.sp * 0.7 + st.ph) * st.tilt + A * 5 * Math.sin(f * 0.4)} acc={ACC[w.c] || []} blinkSeed={4} /></div>
      </div>
    </div>
  </div>;
};

const Counter: React.FC<{f: number; show: number; top?: boolean}> = ({f, show, top}) => {
  const n = nCards(f), v = nVisited(f);
  if (show <= 0 || n === 0) return null;
  const lastA = ARRIVALS[n - 1].a + 40; const bump = 1 + 0.18 * Math.max(0, Math.sin(clamp((f - lastA) / 16) * Math.PI));
  const vA = v === CROWD.length + 1 && crowdScene ? crowdScene.start + 70 : lastVA(f); const vb = v ? 1 + 0.3 * Math.max(0, Math.sin(clamp((f - vA) / 18) * Math.PI)) : 1;
  const first = ARRIVALS[0].a + 40; const pop = back((f - first) / 18) * show;
  return <div style={{position: 'absolute', right: 34, ...(top ? {top: 125} : {bottom: 30}), width: 330, transform: `scale(${pop}) rotate(-2deg)`, transformOrigin: top ? 'top right' : 'bottom right'}}>
    <div style={{background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 14, padding: '12px 18px 10px', boxShadow: '0 10px 0 rgba(27,20,48,.5)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 38px, rgba(80,120,200,.18) 38px 40px)'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 27, color: '#c1121f', textAlign: 'center'}}>{CFG.counter}</div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: INK, marginTop: 4}}><span>{CFG.row1 || '✆ Cancelled'}</span><span style={{fontFamily: 'Lilita', fontSize: 40, transform: `scale(${bump})`}}>{n}</span></div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: INK}}><span>{CFG.row2 || '♥ Came'}</span><span style={{fontFamily: 'Lilita', fontSize: 40, color: v ? '#2a9d8f' : '#c1121f', transform: `scale(${vb})`}}>{v}</span></div>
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
  const fl: string[] = CFG.bunting;
  const u = eOut(k / 50);
  return <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
    <path d={`M0,${lerp(-80, 150, u)} Q960,${lerp(-40, 260, u)} 1920,${lerp(-80, 150, u)}`} stroke={INK} strokeWidth={4} fill="none" />
    {fl.map((c, i) => { const t = (i + 0.5) / fl.length; const x = t * 1920; const y = lerp(-80, 150, u) + (lerp(-40, 260, u) - lerp(-80, 150, u)) * 2 * t * (1 - t) * 2; return <g key={i} transform={`translate(${x},${y}) rotate(${Math.sin(f / 20 + i) * 5})`}><clipPath id={`bt${i}`}><path d="M-30,0 L30,0 L0,56 Z" /></clipPath><g clipPath={`url(#bt${i})`}><g transform="translate(-34,0)"><Flag c={c} w={68} h={56} /></g></g><path d="M-30,0 L30,0 L0,56 Z" fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" /></g>; })}
  </svg>;
};

// ---------------------------------------------------------------- v2: ambient motion layers
const CloudShape: React.FC<{s: number; op: number; col?: string}> = ({s, op, col = '#ffffff'}) => <g transform={`scale(${s})`} opacity={op}>
  <ellipse cx={0} cy={0} rx={110} ry={34} fill={col} stroke={INK} strokeWidth={3} /><ellipse cx={-40} cy={-22} rx={52} ry={34} fill={col} stroke={INK} strokeWidth={3} /><ellipse cx={30} cy={-30} rx={60} ry={40} fill={col} stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={4} rx={106} ry={28} fill={col} />
</g>;
const Clouds: React.FC<{f: number; n?: number; y0?: number; y1?: number; sp?: number; op?: number; col?: string; seed?: number}> = ({f, n = 4, y0 = 30, y1 = 150, sp = 0.35, op = 0.92, col, seed = 0}) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
  {Array.from({length: n}, (_, i) => { const j = i + seed * 17; const v = sp * (0.6 + hash(j * 3) * 0.8); const x = ((hash(j) * 2500 + f * v) % 2500) - 280; const y = y0 + hash(j * 5) * (y1 - y0); return <g key={i} transform={`translate(${x},${y})`}><CloudShape s={0.45 + hash(j * 7) * 0.4} op={op} col={col} /></g>; })}
</svg>;
const Birds: React.FC<{f: number; period?: number; y?: number; seed?: number; col?: string}> = ({f, period = 400, y = 200, seed = 0, col = '#2b2238'}) => {
  const cyc = Math.floor((f + seed * 97) / period), ph = ((f + seed * 97) % period) / period;
  const dir = hash(cyc + seed) > 0.5 ? 1 : -1; const yy = y + hash(cyc * 3 + seed) * 120 - 60;
  const x0 = dir > 0 ? -150 : W + 150; const x = x0 + dir * ph * (W + 300);
  return <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
    {[0, 1, 2, 3, 4].map((i) => { const fl = Math.sin(f * 0.5 + i * 1.7); const bx = x - dir * (i % 3) * 38 - dir * i * 10, by = yy + (i % 2) * 22 - i * 6 + Math.sin(f * 0.08 + i) * 6; return <path key={i} d={`M${bx - 14},${by} Q${bx - 7},${by - 10 * fl} ${bx},${by} Q${bx + 7},${by - 10 * fl} ${bx + 14},${by}`} stroke={col} strokeWidth={3.5} fill="none" strokeLinecap="round" />; })}
  </svg>;
};
const Stars: React.FC<{f: number; n?: number; h?: number}> = ({f, n = 46, h = 300}) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
  {Array.from({length: n}, (_, i) => <circle key={i} cx={hash(i * 13 + 5) * W} cy={hash(i * 29 + 1) * h} r={1.2 + hash(i) * 2.2} fill="#fff6d0" opacity={0.25 + 0.75 * Math.abs(Math.sin(f * (0.02 + hash(i * 3) * 0.05) + i))} />)}
</svg>;
const Motes: React.FC<{f: number; n?: number; col?: string; y0?: number; y1?: number; sz?: number; up?: number}> = ({f, n = 26, col = '#fff2b0', y0 = 0, y1 = H, sz = 4, up = 0.5}) => <svg style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}} width={W} height={H}>
  {Array.from({length: n}, (_, i) => { const L = y1 - y0; const y = y1 - ((hash(i * 7) * L + f * up * (0.5 + hash(i))) % L); const x = hash(i * 11) * W + Math.sin(f * 0.02 + i) * 30; return <circle key={i} cx={x} cy={y} r={sz * (0.5 + hash(i * 3))} fill={col} opacity={0.25 + 0.5 * Math.abs(Math.sin(f * 0.04 + i))} />; })}
</svg>;
const Falling: React.FC<{f: number; n?: number; cols: string[]; sp?: number; seed?: number}> = ({f, n = 22, cols, sp = 1.4, seed = 0}) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
  {Array.from({length: n}, (_, i) => { const j = i + seed * 31; const y = ((hash(j * 9) * (H + 80) + f * sp * (0.6 + hash(j) * 0.8)) % (H + 80)) - 40; const x = (hash(j * 5) * W + Math.sin(f * 0.03 + j) * 50 + f * 0.4) % W; return <ellipse key={i} cx={x} cy={y} rx={9} ry={5} fill={cols[i % cols.length]} stroke={INK} strokeWidth={1.5} transform={`rotate(${f * 3 + j * 40} ${x} ${y})`} />; })}
</svg>;
const SteamPuffs: React.FC<{f: number; x: number; y: number; k?: number; s?: number}> = ({f, x, y, k = 1, s = 1}) => <svg style={{position: 'absolute', left: x - 160 * s, top: y - 420 * s}} width={320 * s} height={420 * s}>
  {Array.from({length: 6}, (_, i) => { const ph = ((f * 1.1 + i * 37) % 200) / 200; return <circle key={i} cx={(160 + Math.sin(ph * 6 + i) * 30 + ph * 30) * s} cy={(400 - ph * 380) * s} r={(18 + ph * 50) * s} fill="#f4f0ea" opacity={(1 - ph) * 0.35 * k} />; })}
</svg>;
const Sparkle: React.FC<{f: number; x0: number; x1: number; y0: number; y1: number; n?: number}> = ({f, x0, x1, y0, y1, n = 18}) => <svg style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}} width={W} height={H}>
  {Array.from({length: n}, (_, i) => { const ph = f * 0.09 + i * 2.3; const a = Math.max(0, Math.sin(ph)); const cyc = Math.floor(ph / (2 * Math.PI)); const x = x0 + hash(i * 3 + cyc * 17) * (x1 - x0), y = y0 + hash(i * 7 + cyc * 13) * (y1 - y0); return <path key={i} d={`M${x - 10 * a},${y} L${x + 10 * a},${y} M${x},${y - 7 * a} L${x},${y + 7 * a}`} stroke="#ffffff" strokeWidth={3} opacity={a} strokeLinecap="round" />; })}
</svg>;
const Jets: React.FC<{f: number; k: number; y?: number; every?: number}> = ({f, k, y = 150, every = 330}) => {
  const c = Math.floor(k / every), u = clamp(((k % every) - 10) / 150);
  return <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = lerp(-300, 2400, u) - i * 46 - Math.abs(i - 3) * 40, yy = y + (i - 3) * 30 + (c % 2 ? 40 : 0); const col = i % 2 ? '#F1BF00' : '#AA151B'; return <g key={i}><path d={`M${x - 40},${yy} L${x - 900},${yy + 8}`} stroke={col} strokeWidth={22} strokeLinecap="round" opacity={0.75} /><g transform={`translate(${x},${yy})`}><path d="M-44,0 L30,-7 L52,0 L30,7 Z" fill="#e9eef8" stroke={INK} strokeWidth={3} /><path d="M-6,-4 L-28,-28 L-14,-28 L10,-4 Z M-6,4 L-28,28 L-14,28 L10,4 Z" fill="#c9d3e8" stroke={INK} strokeWidth={2} /></g></g>; })}
  </svg>;
};
const PapelPicado: React.FC<{f: number; y?: number}> = ({f, y = 0}) => {
  const cols = ['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#f4a261'];
  return <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
    <path d={`M0,${y + 20} Q960,${y + 70} 1920,${y + 20}`} stroke={INK} strokeWidth={3} fill="none" />
    {Array.from({length: 16}, (_, i) => { const t = (i + 0.5) / 16, x = t * W, yy = y + 20 + 50 * 4 * t * (1 - t) * 0.5 * 2; const sw = Math.sin(f * 0.07 + i * 0.9) * 7; return <g key={i} transform={`translate(${x},${yy}) rotate(${sw}) skewX(${sw * 0.6})`}><rect x={-46} y={0} width={92} height={70} fill={cols[i % 6]} stroke={INK} strokeWidth={2.5} /><circle cx={-18} cy={26} r={8} fill="#fffaf0" opacity={0.85} /><circle cx={18} cy={26} r={8} fill="#fffaf0" opacity={0.85} /><path d="M-30,52 L-20,44 L-10,52 L0,44 L10,52 L20,44 L30,52" stroke="#fffaf0" strokeWidth={4} fill="none" opacity={0.85} /></g>; })}
  </svg>;
};
// ---------------------------------------------------------------- navidad: tree twinkle, snow, fireworks, gift pile
const TreeLights: React.FC<{f: number; on?: number}> = ({f, on = 1}) => { const T: number[] = CFG.tree; if (!T) return null; const tw = CFG.treeW || 220, th = CFG.treeH || 520;
  return <svg style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}} width={W} height={H}>{Array.from({length: 34}, (_, i) => { const v = hash(i * 7 + 3), yy = T[1] - th * (0.05 + 0.88 * v); const half = tw * Math.max(0.06, 1 - (T[1] - yy) / th); const x = T[0] + (hash(i * 13) * 2 - 1) * half * 0.95; const a = 0.35 + 0.65 * Math.max(0, Math.sin(f * (0.06 + hash(i) * 0.08) + i * 1.7)); const col = ['#ffd166', '#ff6b6b', '#7ef0ff', '#b6ff8a', '#ffffff'][i % 5];
    return <g key={i}><circle cx={x} cy={yy} r={9 * a * on} fill={col} opacity={0.35 * a * on} /><circle cx={x} cy={yy} r={3.2} fill={col} opacity={a * on} /></g>; })}
    <path d={`M${T[0]},${T[1] - th - 22} l6,14 l15,0 l-12,9 l5,15 l-14,-9 l-14,9 l5,-15 l-12,-9 l15,0 Z`} fill="#fff6c0" opacity={(0.25 + 0.35 * Math.abs(Math.sin(f * 0.05))) * on} transform={`rotate(${Math.sin(f * 0.03) * 4} ${T[0]} ${T[1] - th})`} /></svg>; };
const Snow: React.FC<{f: number; n?: number; rect?: number[]; sp?: number; big?: number}> = ({f, n = 60, rect, sp = 1.3, big = 1}) => { const [x0, y0, w, h] = rect || [0, 0, W, H];
  return <svg style={{position: 'absolute', left: x0, top: y0, overflow: 'hidden'}} width={w} height={h}>{Array.from({length: n}, (_, i) => { const y = ((hash(i * 9) * (h + 40) + f * sp * (0.5 + hash(i) * 0.8)) % (h + 40)) - 20; const x = (hash(i * 5) * w + Math.sin(f * 0.025 + i) * 18 * big) % w; return <circle key={i} cx={x} cy={y} r={(1.6 + hash(i * 3) * 2.6) * big} fill="#ffffff" opacity={0.55 + 0.4 * hash(i * 11)} />; })}</svg>; };
const Fireworks: React.FC<{f: number; rect?: number[]; n?: number; period?: number}> = ({f, rect, n = 4, period = 150}) => { const [x0, y0, w, h] = rect || [0, 0, W, 420];
  return <svg style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}} width={W} height={H}>{Array.from({length: n}, (_, j) => { const ph = (f + j * Math.floor(period / n)) % period; const cyc = Math.floor((f + j * Math.floor(period / n)) / period); const cx = x0 + hash(cyc * 7 + j) * w, cy = y0 + 40 + hash(cyc * 3 + j * 5) * (h - 80); const col = ['#ffd166', '#ff5d8f', '#7ef0ff', '#b6ff8a', '#c59bff'][(cyc + j) % 5];
    if (ph < 22) { const u = ph / 22; return <circle key={j} cx={cx} cy={y0 + h + 60 - (y0 + h + 60 - cy) * eOut(u)} r={4} fill="#fff3c0" />; }
    const u = (ph - 22) / (period * 0.45); if (u > 1) return null; const R = 30 + 110 * eOut(u);
    return <g key={j} opacity={1 - u}>{Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2; return <line key={i} x1={cx + Math.cos(a) * R * 0.55} y1={cy + Math.sin(a) * R * 0.55 + u * 20} x2={cx + Math.cos(a) * R} y2={cy + Math.sin(a) * R + u * 30} stroke={col} strokeWidth={4} strokeLinecap="round" />; })}<circle cx={cx} cy={cy} r={10 * (1 - u)} fill="#fff" /></g>; })}</svg>; };
const SkyFx: React.FC<{f: number; night: number}> = ({f, night}) => <>{CFG.snowRect && <Snow f={f} rect={CFG.snowRect} n={46} sp={1.1} />}{night > 0 && CFG.skyRect && CFG.season === 'summer' && <Fireworks f={f} rect={CFG.skyRect} n={2} period={240} />}</>;
const GiftPile: React.FC<{f: number; n: number; k?: number; x?: number; y?: number; s?: number}> = ({f, n, k = 999, x, y, s = 1}) => { const T: number[] = CFG.tree || [1600, 800]; const bx = x ?? T[0], by = y ?? T[1] + 40;
  const cols = [['#e63946', '#ffd166'], ['#118ab2', '#ffffff'], ['#06d6a0', '#e63946'], ['#ffd166', '#118ab2'], ['#ef476f', '#ffffff'], ['#8338ec', '#ffd166'], ['#fb8500', '#06d6a0']];
  return <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={W} height={H}>{Array.from({length: n}, (_, i) => { const row = i < 6 ? 0 : i < 10 ? 1 : 2; const ii = row === 0 ? i : row === 1 ? i - 6 : i - 10; const nn = row === 0 ? 6 : row === 1 ? 4 : 3;
    const gw = (70 - row * 8 + (hash(i) * 22)) * s, gh = (54 + hash(i * 3) * 26) * s; const gx = bx + (ii - (nn - 1) / 2) * 78 * s * (1 - row * 0.12) + (hash(i * 5) - 0.5) * 14; const gy = by - row * 46 * s;
    const u = back((k - i * 6) / 14); if (u <= 0) return null; const [c1, c2] = cols[i % cols.length]; const wob = Math.sin(f * 0.06 + i) * 1.5;
    return <g key={i} transform={`translate(${gx},${gy - (1 - Math.min(1, u)) * 160}) scale(${Math.min(1.15, u)}) rotate(${wob})`}><rect x={-gw / 2} y={-gh} width={gw} height={gh} rx={6} fill={c1} stroke={INK} strokeWidth={4} /><rect x={-7 * s} y={-gh} width={14 * s} height={gh} fill={c2} /><rect x={-gw / 2} y={-gh * 0.62} width={gw} height={11 * s} fill={c2} /><path d={`M0,${-gh} q-22,-26 -30,-6 q8,10 30,6 q22,-26 30,-6 q-8,10 -30,6`} fill={c2} stroke={INK} strokeWidth={3} /></g>; })}</svg>; };
const AmbFx: React.FC<{t?: string; f: number}> = ({t, f}) => {
  if (!t) return null;
  if (t === 'sun') return <><Motes f={f} n={22} col="#fff6cf" y0={150} y1={1000} sz={4} up={0.4} /><Sparkle f={f} x0={0} x1={1920} y0={100} y1={600} n={14} /><Clouds f={f} n={3} y0={30} y1={120} sp={0.45} /></>;
  if (t === 'motes') return <Motes f={f} n={28} col="#ffe7a8" y0={100} y1={1000} sz={4} up={0.4} />;
  if (t === 'steam') return <><SteamPuffs f={f} x={760} y={640} k={1.1} s={1.2} /><SteamPuffs f={f + 70} x={560} y={700} k={0.8} s={0.9} /><Motes f={f} n={16} col="#fff2c0" y0={150} y1={900} /></>;
  if (t === 'lanterns') return <><Motes f={f} n={30} col="#ffcf6b" y0={100} y1={1000} sz={5} up={0.5} /><Sparkle f={f} x0={0} x1={1920} y0={0} y1={500} n={16} /></>;
  if (t === 'lights') return <><Sparkle f={f} x0={0} x1={1920} y0={0} y1={600} n={26} /><Motes f={f} n={20} col="#ffd27a" y0={200} y1={1000} /></>;
  if (t === 'birds') return <><Birds f={f} period={300} y={170} /><Clouds f={f} n={3} y0={30} y1={130} sp={0.4} /></>;
  if (t === 'fireworks') return <><Fireworks f={f} rect={[100, 0, 1720, 430]} n={4} period={140} /><Sparkle f={f} x0={0} x1={1920} y0={0} y1={500} n={18} /></>;
  if (t === 'snow') return <Snow f={f} n={90} sp={1.4} />;
  if (t === 'confetti') return <Falling f={f} n={34} cols={['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#ffffff']} sp={2} />;
  return null;
};
const Fireflies: React.FC<{f: number; n?: number; col?: string; y0?: number; y1?: number}> = ({f, n = 18, col = '#f6ff9e', y0 = 250, y1 = 900}) => <svg style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}} width={W} height={H}>{Array.from({length: n}, (_, i) => { const x = hash(i * 17) * W + Math.sin(f * (0.011 + hash(i) * 0.01) + i) * 90; const y = y0 + hash(i * 23) * (y1 - y0) + Math.cos(f * (0.013 + hash(i * 2) * 0.01) + i * 2) * 50; const a = Math.max(0, Math.sin(f * (0.05 + hash(i * 5) * 0.05) + i * 3)); return <g key={i}><circle cx={x} cy={y} r={9} fill={col} opacity={0.25 * a} /><circle cx={x} cy={y} r={2.6} fill={col} opacity={0.4 + 0.6 * a} /></g>; })}</svg>;
const Gnats: React.FC<{f: number; cx: number; cy: number; n?: number}> = ({f, cx, cy, n = 7}) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: n}, (_, i) => { const x = cx + Math.sin(f * (0.21 + i * 0.03) + i * 1.3) * (22 + i * 4) + Math.sin(f * 0.04 + i) * 18; const y = cy + Math.cos(f * (0.17 + i * 0.04) + i) * (14 + i * 3); return <circle key={i} cx={x} cy={y} r={2} fill="#2b2238" opacity={0.75} />; })}</svg>;
const Butterfly: React.FC<{f: number; seed: number; col: string}> = ({f, seed, col}) => { const P = 900; const ph = ((f + seed * 211) % P) / P; const x = -80 + ph * (W + 160); const y = 380 + Math.sin(ph * 9 + seed) * 120 + seed * 60; const fl = Math.abs(Math.sin(f * 0.45 + seed)); return <svg style={{position: 'absolute', left: x - 30, top: y - 30, overflow: 'visible'}} width={60} height={60}><g transform={`translate(30,30) rotate(${Math.sin(f * 0.05 + seed) * 20})`}><ellipse cx={-10 * fl - 2} cy={-4} rx={12 * fl + 2} ry={10} fill={col} stroke={INK} strokeWidth={2.5} /><ellipse cx={10 * fl + 2} cy={-4} rx={12 * fl + 2} ry={10} fill={col} stroke={INK} strokeWidth={2.5} /><rect x={-2} y={-12} width={4} height={20} rx={2} fill={INK} /></g></svg>; };
const BulbTwinkle: React.FC<{f: number}> = ({f}) => { const B: number[][] = CFG.bulbs || []; return <svg style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}} width={W} height={H}>{B.map(([x, y], i) => { const a = 0.4 + 0.6 * Math.max(0, Math.sin(f * 0.07 + i * 1.9)); return <circle key={i} cx={x} cy={y} r={16} fill="#ffe08a" opacity={0.32 * a} />; })}</svg>; };
const HearthGlow: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => { const a = 0.22 + 0.08 * Math.sin(f * 0.31) + 0.05 * Math.sin(f * 0.83); return <div style={{position: 'absolute', left: x - 520, top: y - 420, width: 1040, height: 840, borderRadius: '50%', background: `radial-gradient(rgba(255,150,60,${a}), rgba(255,150,60,0) 62%)`, mixBlendMode: 'screen'}} />; };
// slow eased Ken Burns for a full-bleed illustrated plate
const Plate: React.FC<{src: string; k: number; d: number; dir?: number; s0?: number; s1?: number; ox?: number; oy?: number}> = ({src, k, d, dir = 1, s0 = 1.04, s1 = 1.13, ox = 50, oy = 50}) => {
  const u = eIO(k / Math.max(1, d));
  return <AbsoluteFill style={{transform: `scale(${lerp(s0, s1, u)}) translateX(${dir * lerp(-22, 22, u)}px)`, transformOrigin: `${ox}% ${oy}%`}}><Img src={staticFile(src)} style={{width: W, height: H}} /></AbsoluteFill>;
};
// ---------------------------------------------------------------- the patio (illustrated backgrounds + animated fire + HUDs)
const BGS: Record<string, string> = CFG.bgs;
const FIRE: Record<string, [number, number, number]> = CFG.fire;
const candleOff = LINES.find((l) => l.o.candles === 0);
const Candles: React.FC<{f: number; on: number}> = ({f, on}) => <svg style={{position: 'absolute', left: CFG.candle[0] - 60, top: CFG.candle[1]}} width={120} height={60}>{[0, 1, 2, 3, 4].map((i) => { const x = 16 + i * 22, fl = 1 + Math.sin(f * 0.5 + i * 2) * 0.15; return <g key={i}><ellipse cx={x} cy={30} rx={12 * on} ry={16 * on} fill="#ffd166" opacity={0.35 * on} /><path d={`M${x},${36} q-5,-8 0,${-16 * fl * on} q5,8 0,${16 * fl * on} Z`} fill="#ffb347" stroke="#ff7b00" strokeWidth={1.5} opacity={on} />{on < 0.5 && <path d={`M${x},${30} q6,-14 -2,-26`} stroke="#ccc" strokeWidth={2} fill="none" opacity={0.6 * (1 - on)} />}</g>; })}</svg>;
const CHECK: string[] = TL.check || [];
const CALLS0 = (SCENES.find((s) => s.p.music === 'calls') || {start: 1e9}).start;
const checkAt = (f: number) => { let c = -1, at = -1; for (const s of SCENES) if (s.start <= f && s.p.check !== undefined) { c = Math.max(c, s.p.check); if (s.p.check === c) at = s.start; } return {c, at}; };
const Fire: React.FC<{f: number; x: number; y: number; k: number}> = ({f, x, y, k}) => <svg style={{position: 'absolute', left: x - 170, top: y - 260, mixBlendMode: 'screen'}} width={340} height={340}>
  <defs><radialGradient id="emb" cx="0.5" cy="0.8" r="0.6"><stop offset="0" stopColor="#ffb347" stopOpacity={0.9 * k} /><stop offset="0.5" stopColor="#ff5a1f" stopOpacity={0.45 * k} /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0" /></radialGradient></defs>
  <ellipse cx={170} cy={270} rx={150 + Math.sin(f * 0.21) * 8} ry={70 + Math.sin(f * 0.33) * 6} fill="url(#emb)" />
  {Array.from({length: 14}, (_, i) => { const ph = ((f * (0.9 + hash(i) * 0.8) + i * 37) % 120) / 120; return <circle key={i} cx={100 + hash(i * 7) * 140 + Math.sin(f * 0.1 + i) * 10} cy={280 - ph * 230} r={3 + hash(i) * 3} fill="#ffcf6b" opacity={(1 - ph) * k} />; })}
</svg>;
const Smoke: React.FC<{f: number; x: number; y: number; k: number}> = ({f, x, y, k}) => <svg style={{position: 'absolute', left: x - 200, top: y - 560}} width={400} height={560}>
  {Array.from({length: 9}, (_, i) => { const ph = ((f * 1.2 + i * 31) % 280) / 280; return <circle key={i} cx={200 + Math.sin(ph * 5 + i) * 40 + ph * 60} cy={520 - ph * 480} r={30 + ph * 70} fill="#e9e4dc" opacity={(1 - ph) * 0.32 * k} />; })}
</svg>;
const ClockHud: React.FC<{f: number; night: number}> = ({f, night}) => {
  const {mins, flash} = clockAt(f);
  return <div style={{position: 'absolute', right: 40, top: 32, display: 'flex', alignItems: 'center', gap: 14, padding: '10px 22px', borderRadius: 18, background: 'rgba(20,16,36,.88)', border: '3px solid rgba(255,255,255,.18)', transform: `scale(${1 + flash * 0.12})`, transformOrigin: 'right top'}}>
    <svg width={44} height={44} viewBox="-22 -22 44 44">{night > 0.5 ? <path d="M6,-16 A16,16 0 1 0 14,8 A12,12 0 1 1 6,-16 Z" fill="#ffe08a" /> : <g><circle r={9} fill="#ffd166" />{Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={-13} x2={0} y2={-19} stroke="#ffd166" strokeWidth={3} transform={`rotate(${i * 45 + f * 0.5})`} />)}</g>}</svg>
    <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#cfd3ff', letterSpacing: 1}}>{mins < 300 ? CFG.dateNext : CFG.date}</div>
    <div style={{fontFamily: 'Lilita', fontSize: 44, color: flash > 0.2 ? '#ffd166' : '#7ef0b0'}}>{fmtClock(mins)}</div>
  </div>;
};
const Checklist: React.FC<{f: number; show: number}> = ({f, show}) => {
  const {c, at} = checkAt(f); if (c < 0 || show <= 0) return null;
  const pop = back((f - SCENES.find((s) => s.p.check === 0)!.start) / 18) * show;
  return <div style={{position: 'absolute', left: 34, bottom: 30, width: 400, transform: `scale(${pop}) rotate(-1.5deg)`, transformOrigin: 'bottom left'}}>
    <div style={{background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 14, padding: '10px 18px 8px', boxShadow: '0 10px 0 rgba(27,20,48,.5)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 38px, rgba(80,120,200,.18) 38px 40px)'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 30, color: '#c1121f', textAlign: 'center'}}>{CFG.checkTitle}</div>
      {CHECK.map((t, i) => { const on = i <= c; const u = on ? (i === c ? back((f - at - 30) / 14) : 1) : 0; return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 23, color: on ? INK : '#9a9488', height: 38}}>
        <div style={{width: 28, height: 28, border: `3px solid ${INK}`, borderRadius: 6, background: '#fff', position: 'relative'}}>{on && <div style={{position: 'absolute', left: -2, top: -14, fontFamily: 'Lilita', fontSize: 38, color: '#2a9d8f', transform: `scale(${u})`}}>✔</div>}</div>{t}</div>; })}
    </div>
  </div>;
};
const CROWD_POS: Record<string, [number, number, number]> = CFG.crowdPos;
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
// ---- v2: Spain's blocking (where she stands + what she is doing) per patio scene
const LONELY_FROM = (SCENES.find((s) => s.p.music === 'lonely') || {start: 1e9}).start;
const isLonely = (s: any) => s.p.tod === 'night' && !(s.p.cast || []).length && s.start >= LONELY_FROM;
const actOf = (s: any): string => {
  const p = s.p;
  if (p.crowd || (p.cast || []).length) return 'still';
  if (p.act) return p.act;
  if (p.check === 0) return 'pan'; if (p.check === 1) return 'spoon'; if (p.check === 2) return 'knife'; if (p.check === 3) return 'oil'; if (p.check === 4) return 'siesta'; if (p.check === 5) return 'cake';
  if (p.tod === 'day') return s.p.clock === '09:15' ? 'plates' : 'prep';
  if (isLonely(s)) return 'lonely';
  return 'phone';
};
const WAY: Record<string, number[]> = {moka: [780, 940, 700], tomato: [900, 1060, 780], pizza: [760, 920, 700], pasta: [940, 1080, 820], tiramisu: [980, 1100, 860], paper: [880, 1020, 780], pandulce: [880, 1040, 760], sidra: [900, 760, 1060], cava: [900, 760, 1060], wrap: [860, 1020, 760], ticket: [900, 1080, 780], turron: [1000, 860, 1120], gambas: [900, 1060, 780], star: [1150, 1300, 1050], grill: [760, 900, 700], stein: [1000, 1200, 900], pretzel: [900, 1080, 760], baguette: [1050, 860, 1200], cheese: [1100, 980, 1220], dress: [900, 1100, 780],prep: [900, 1120, 760, 1000], plates: [1050, 1260, 1450, 1180], pan: [900, 760, 1010], spoon: [760, 880, 700], knife: [1120, 1000, 1180], oil: [900, 1080, 780], siesta: [900], cake: [900, 1040, 820], phone: [900, 760, 1000, 840], lonely: [900, 1150, 1340, 1020, 760], still: [900]};
const SEG = 300, MOVE = 54;
const START_X: Record<number, number> = {};
const spainRaw = (s: any, f: number, x0: number) => {
  const act = actOf(s); const wp = [x0, ...(WAY[act] || [900])];
  const k = Math.max(0, f - s.start); const n = Math.floor(k / SEG), ph = k % SEG;
  const a = n < wp.length - 1 ? wp[n] : wp[1 + ((n - 1) % (wp.length - 1))], b = n + 1 < wp.length ? wp[n + 1] : wp[1 + (n % (wp.length - 1))];
  return {a, b, ph, act, n};
};
{ let last = 900; for (const sc of SCENES) { if (sc.type !== 'patio') continue; START_X[sc.i] = last; const r = spainRaw(sc, sc.end - 1, last); const u = r.n === 0 ? clamp(r.ph / MOVE) : clamp((r.ph - (SEG - MOVE)) / MOVE); last = lerp(r.a, r.b, eIO(u)); if (sc.p.crowd || (sc.p.cast || []).length) last = 900; } }
const spainAt = (s: any, f: number) => {
  const r0 = spainRaw(s, f, START_X[s.i] ?? 900); const act = r0.act; const a = r0.a, b = r0.b, ph = r0.ph;
  const slow = act === 'lonely' ? 2.2 : 1;
  const u = r0.n === 0 ? clamp(ph / (MOVE * slow)) : clamp((ph - (SEG - MOVE * slow)) / (MOVE * slow));
  const x = lerp(a, b, eIO(u)); const walking = u > 0 && u < 1 && a !== b;
  const hopY = walking ? -Math.abs(Math.sin(u * Math.PI * (act === 'lonely' ? 3 : 4))) * (act === 'lonely' ? 16 : 34) : 0;
  return {x, hopY, act, walking, face: b >= a ? 1 : -1, w: walking ? Math.sin(u * Math.PI) : 0};
};
// small props held by Spain (drawn relative to her position)
const Prop: React.FC<{act: string; x: number; y: number; f: number; k: number; face: number}> = (pp) => { const side = pp.act === 'phone' ? -1 : 1; const hx = pp.x + side * (pp.act === 'spoon' ? 160 : pp.act === 'knife' ? 240 : pp.act === 'stein' ? 150 : 205), hy = pp.y - 10; const el = PropIn({...pp, hx, hy, side}); return el ? <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: 'scale(1.3)', transformOrigin: `${hx}px ${hy}px`}}>{el}</div> : null; };
const PropIn = ({act, f, k, hx, hy, side}: {act: string; x: number; y: number; f: number; k: number; face: number; hx: number; hy: number; side: number}): any => {
  if (act === 'grill') { const c = k % 160, up = c < 40 ? Math.sin((c / 40) * Math.PI) : 0; return <svg style={{position: 'absolute', left: hx - 130, top: hy - 250}} width={260} height={300}>
    <g transform={`translate(130,230) rotate(${-10 + up * 18})`}><path d="M-10,0 L120,40 M-10,8 L120,48" stroke="#8d99ae" strokeWidth={9} strokeLinecap="round" />
      <g transform={`translate(-30,${-up * 70}) rotate(${up * 200})`}><rect x={-62} y={-15} width={124} height={30} rx={15} fill="#b5651d" stroke={INK} strokeWidth={5} /><path d="M-40,-6 l14,10 M-10,-6 l14,10 M20,-6 l14,10" stroke="#7a3b10" strokeWidth={4} /></g></g></svg>; }
  if (act === 'stein') { const lift = Math.max(0, Math.sin(f * 0.05)) * 30; return <svg style={{position: 'absolute', left: hx - 80, top: hy - 200 - lift}} width={170} height={210}>
    <rect x={20} y={50} width={100} height={130} rx={12} fill="#f4b41a" stroke={INK} strokeWidth={6} /><path d="M120,80 q40,0 40,40 q0,40 -40,40" fill="none" stroke={INK} strokeWidth={10} />
    <path d="M14,56 q10,-34 34,-22 q16,-26 40,-6 q22,-18 38,8 q6,18 -8,22 L22,62 Z" fill="#fffdf2" stroke={INK} strokeWidth={5} /><rect x={36} y={88} width={12} height={70} rx={6} fill="#ffe08a" opacity={0.8} />
    <text x={70} y={150} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill="#7a3b10">BIER</text></svg>; }
  if (act === 'pretzel') { const tw = Math.sin(f * 0.09) * 12; return <svg style={{position: 'absolute', left: hx - 100, top: hy - 220}} width={200} height={200}>
    <g transform={`translate(100,110) rotate(${tw})`}><path d="M-60,30 C-90,-40 -20,-70 0,-10 C20,-70 90,-40 60,30 C40,60 -40,60 -60,30 Z M-30,-10 L30,40 M30,-10 L-30,40" fill="none" stroke="#7a3b10" strokeWidth={26} strokeLinecap="round" /><path d="M-60,30 C-90,-40 -20,-70 0,-10 C20,-70 90,-40 60,30 C40,60 -40,60 -60,30 Z M-30,-10 L30,40 M30,-10 L-30,40" fill="none" stroke="#b5651d" strokeWidth={16} strokeLinecap="round" />{[[-50, -10], [40, -20], [0, 40], [-20, 20], [55, 20]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={3.5} fill="#fff" />)}</g></svg>; }
  if (act === 'baguette') { const sw = Math.sin(f * 0.08) * 20; return <svg style={{position: 'absolute', left: hx - 160, top: hy - 260}} width={320} height={300}>
    <g transform={`translate(160,200) rotate(${-50 + sw})`}><rect x={-140} y={-22} width={280} height={44} rx={22} fill="#e0a046" stroke={INK} strokeWidth={6} />{[-90, -40, 10, 60, 105].map((x) => <path key={x} d={`M${x - 14},-12 q14,8 28,0`} stroke="#9c5a1c" strokeWidth={5} fill="none" />)}</g></svg>; }
  if (act === 'cheese') { const c = k % 120, cut = c < 30 ? Math.sin((c / 30) * Math.PI) : 0; return <svg style={{position: 'absolute', left: hx - 120, top: hy - 220}} width={260} height={240}>
    <path d="M30,190 L220,190 L220,130 L30,150 Z" fill="#f9d56e" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M30,150 L220,130 L160,80 Z" fill="#ffe8a3" stroke={INK} strokeWidth={6} strokeLinejoin="round" />{[[80, 170, 10], [150, 160, 13], [190, 176, 8]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#e9b949" />)}
    <g transform={`translate(${120},${40 + cut * 70})`}><rect x={-6} y={0} width={12} height={70} fill="#ccd" stroke={INK} strokeWidth={4} /><rect x={-10} y={-50} width={20} height={52} rx={6} fill="#3b2f24" /></g></svg>; }
  if (act === 'dress') { const sp = Math.sin(f * 0.1) * 0.3 + 1; return <svg style={{position: 'absolute', left: hx - 110, top: hy - 260}} width={220} height={280}>
    <g transform={`translate(110,150) scale(${sp},1)`}><path d="M-20,-110 L20,-110 L36,-60 L80,110 L-80,110 L-36,-60 Z" fill="#e63946" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M-36,-60 L36,-60" stroke="#ffd166" strokeWidth={8} /></g>
    <path d="M110,20 L110,40 M90,40 L130,40" stroke={INK} strokeWidth={5} /></svg>; }
  if (act === 'pan') { const c = (k % 200), up = c < 44 ? Math.sin((c / 44) * Math.PI) : 0; return <svg style={{position: 'absolute', left: hx - 120, top: hy - 260}} width={240} height={300}>
    <g transform={`translate(120,240) rotate(${-8 + up * 14})`}><path d={`M${-side * 70},6 L${-side * 160},26`} stroke="#3b2f24" strokeWidth={14} strokeLinecap="round" /><ellipse rx={78} ry={22} fill="#2d2d2d" stroke={INK} strokeWidth={5} /></g>
    <g transform={`translate(120,${226 - up * 170}) rotate(${(c / 44) * 180 * (c < 44 ? 1 : 0)})`}><ellipse rx={62} ry={16} fill="#f2c14e" stroke={INK} strokeWidth={4} /><ellipse cx={-14} cy={-3} rx={12} ry={4} fill="#d9902a" /></g></svg>; }
  if (act === 'spoon') { const a = Math.sin(f * 0.16) * 28; return <svg style={{position: 'absolute', left: hx - 90, top: hy - 200}} width={180} height={220}><g transform={`translate(90,170) rotate(${a})`}><rect x={-6} y={-150} width={12} height={150} rx={6} fill="#b5793d" stroke={INK} strokeWidth={4} /><ellipse cy={-160} rx={22} ry={30} fill="#c98b4a" stroke={INK} strokeWidth={4} /></g></svg>; }
  if (act === 'knife') { const c = Math.sin(f * 0.22); return <svg style={{position: 'absolute', left: hx - 130, top: hy - 150}} width={260} height={200}>
    <g transform="translate(110,120) rotate(-18)"><path d="M-90,10 Q-100,-40 -40,-46 Q40,-50 70,-10 Q60,30 -20,34 Q-80,36 -90,10 Z" fill="#9b3b2f" stroke={INK} strokeWidth={5} /><path d="M70,-10 L120,-20 L124,0 L72,8 Z" fill="#e8d9c2" stroke={INK} strokeWidth={4} /><path d="M-60,-10 Q-20,-30 30,-14" stroke="#f3c9b8" strokeWidth={6} fill="none" /></g>
    <g transform={`translate(${130 + c * 40},${70 - Math.abs(c) * 10}) rotate(-30)`}><rect x={-8} y={-10} width={70} height={14} rx={3} fill="#dfe6ee" stroke={INK} strokeWidth={3} /><rect x={-36} y={-12} width={30} height={18} rx={5} fill="#3b2f24" /></g>
    {[0, 1, 2].map((i) => { const ph = ((f + i * 25) % 75) / 75; return <path key={i} d={`M${150 + i * 10},${100 + ph * 60} q14,-6 28,0`} stroke="#d97a6c" strokeWidth={6} fill="none" opacity={1 - ph} />; })}</svg>; }
  if (act === 'oil') { const tilt = 30 + Math.sin(f * 0.07) * 25; const pour = tilt > 40; return <svg style={{position: 'absolute', left: hx - 120, top: hy - 220}} width={240} height={320}>
    <g transform={`translate(120,140) rotate(${side * tilt})`}><path d="M-22,-70 h44 v30 q24,14 24,40 v80 q0,8 -8,8 h-76 q-8,0 -8,-8 v-80 q0,-26 24,-40 Z" fill="#b7c94a" stroke={INK} strokeWidth={5} opacity={0.95} /><rect x={-10} y={-92} width={20} height={24} fill="#3b2f24" /></g>
    {pour && Array.from({length: 6}, (_, i) => <circle key={i} cx={120 + side * (60 + i * 3)} cy={130 + i * 26 + ((f * 4) % 26)} r={6} fill="#d8c235" stroke={INK} strokeWidth={1.5} />)}</svg>; }
  if (act === 'phone') { const ring = (f % 150) < 30; const w = WINS.find((w) => f >= w.a - 10 && f < w.b + 34); const ph = 170; return <div style={{position: 'absolute', left: hx - 60, top: hy - 105, width: 120, height: ph, transform: `rotate(${ring ? Math.sin(f * 2.4) * 12 : side * 8 + Math.sin(f * 0.06) * 3}deg) translateY(${Math.sin(f * 0.09) * 4}px)`}}>
    <Img src={staticFile('props/phone.png')} style={{position: 'absolute', left: 0, top: 0, width: 120 * 341 / 341, height: ph, objectFit: 'contain'}} />
    {w && <div style={{position: 'absolute', left: 60 - 22, top: ph * 0.27 - 22}}><FlagDot c={w.c} s={44} /></div>}
    {ring && <svg style={{position: 'absolute', left: 118, top: 20, overflow: 'visible'}} width={10} height={10}>{[0, 1].map((i) => <path key={i} d={`M${i * 10},${-i * 6} q16,34 0,68`} stroke="#ffd166" strokeWidth={5} fill="none" opacity={1 - ((f % 30) / 30) * i * 0.6} />)}</svg>}
  </div>; }
  if (SPRITE_ACTS.includes(act)) return <SpriteAct act={act} f={f} k={k} hx={hx} hy={hy} />;
  if (act === 'pandulce') { const c = k % 180, cut = c < 40 ? Math.sin((c / 40) * Math.PI) : 0; return <svg style={{position: 'absolute', left: hx - 120, top: hy - 230}} width={260} height={260}>
    <g transform={`translate(120,200) rotate(${Math.sin(f * 0.05) * 4})`}><ellipse cy={10} rx={95} ry={16} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M-70,6 L-70,-60 Q-70,-120 0,-124 Q70,-120 70,-60 L70,6 Z" fill="#d98b3a" stroke={INK} strokeWidth={6} /><path d="M-70,-60 Q-70,-120 0,-124 Q70,-120 70,-60 Q0,-80 -70,-60 Z" fill="#8a4a18" stroke={INK} strokeWidth={4} />
      {[[-40, -30, '#e63946'], [-10, -10, '#2a9d8f'], [25, -36, '#ffd166'], [45, -6, '#e63946'], [-45, -2, '#ffd166'], [8, -50, '#2a9d8f']].map(([x, y, c], i) => <rect key={i} x={x as number} y={y as number} width={11} height={9} rx={2} fill={c as string} stroke={INK} strokeWidth={1.5} />)}</g>
    <g transform={`translate(${190},${60 + cut * 90}) rotate(-20)`}><rect x={-6} y={0} width={12} height={80} fill="#dfe6ee" stroke={INK} strokeWidth={3} /><rect x={-10} y={-44} width={20} height={46} rx={6} fill="#3b2f24" /></g>
    {cut > 0.5 && [0, 1, 2].map((i) => <circle key={i} cx={150 + i * 12} cy={170 + ((f * 3 + i * 9) % 30)} r={3} fill="#d98b3a" />)}</svg>; }
  if (act === 'sidra' || act === 'cava') { const c = k % 220; const pop = c > 60 && c < 100; const pu = clamp((c - 60) / 40); const gold = act === 'cava'; return <svg style={{position: 'absolute', left: hx - 120, top: hy - 300, overflow: 'visible'}} width={240} height={340}>
    <g transform={`translate(120,250) rotate(${side * (c < 60 ? Math.sin(f * 0.25) * 8 : -12)})`}><path d="M-16,-150 h32 v26 q22,14 22,40 v96 q0,8 -8,8 h-60 q-8,0 -8,-8 v-96 q0,-26 22,-40 Z" fill={gold ? '#1f3d2b' : '#2d6a4f'} stroke={INK} strokeWidth={5} /><rect x={-30} y={-40} width={60} height={40} rx={4} fill={gold ? '#e9c46a' : '#ffd166'} stroke={INK} strokeWidth={3} /><rect x={-16} y={-160} width={32} height={18} fill={gold ? '#e9c46a' : '#c0c0c0'} stroke={INK} strokeWidth={3} />
      {c < 62 && <rect x={-11} y={-180} width={22} height={22} rx={5} fill="#c8a165" stroke={INK} strokeWidth={3} />}</g>
    {pop && <g><rect x={109} y={60 - pu * 260} width={22} height={22} rx={5} fill="#c8a165" stroke={INK} strokeWidth={3} transform={`rotate(${pu * 720} 120 ${70 - pu * 260})`} /><text x={150} y={40} fontFamily="Lilita" fontSize={56 * (1 - pu * 0.4)} fill="#ffd166" stroke={INK} strokeWidth={4} paintOrder="stroke" opacity={1 - pu}>¡POP!</text></g>}
    {c >= 60 && Array.from({length: 14}, (_, i) => { const ph = ((f * 2 + i * 23) % 90) / 90; return <circle key={i} cx={120 + Math.sin(i * 2.1 + f * 0.1) * (10 + ph * 40)} cy={80 - ph * 160} r={3 + hash(i) * 4} fill="#fff8d6" stroke={INK} strokeWidth={1.2} opacity={1 - ph} />; })}</svg>; }
  if (act === 'wrap') { const c = k % 200, spin = c < 50 ? eIO(c / 50) : 0; return <div style={{position: 'absolute', left: hx - 80, top: hy - 210, width: 160, height: 160, transform: `rotate(${spin * 360}deg) translateY(${-Math.sin(spin * Math.PI) * 40}px) scale(${1 + Math.sin(spin * Math.PI) * 0.12})`}}><Img src={staticFile(GIFT)} style={{width: 160, height: 160}} />
    {c > 50 && c < 90 && <svg style={{position: 'absolute', left: 0, top: -40, overflow: 'visible'}} width={160} height={60}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${30 + i * 25},${40 - (c - 50)} l4,-10 l4,10 l10,4 l-10,4 l-4,10 l-4,-10 l-10,-4 Z`} fill="#ffd166" opacity={1 - (c - 50) / 40} />)}</svg>}</div>; }
  if (act === 'ticket') { const w = Math.sin(f * 0.12) * 10; return <svg style={{position: 'absolute', left: hx - 130, top: hy - 230}} width={260} height={220}><g transform={`translate(130,110) rotate(${-8 + w})`}><rect x={-110} y={-62} width={220} height={124} rx={8} fill="#f6efe0" stroke={INK} strokeWidth={5} /><rect x={-110} y={-62} width={220} height={30} fill="#c1121f" /><text y={-40} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#fff">{CFG.ticketTxt || 'LOTERÍA · 22 DIC'}</text><text y={28} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill={INK} letterSpacing={4}>{CFG.ticketNum || '24124'}</text><path d="M-110,-62 v124 M110,-62 v124" stroke={INK} strokeWidth={4} strokeDasharray="6 6" /></g>
    {Array.from({length: 6}, (_, i) => { const a = f * 0.05 + i; return <path key={i} d={`M${130 + Math.cos(a) * 120},${110 + Math.sin(a) * 90} l4,-10 l4,10 l10,4 l-10,4 l-4,10 l-4,-10 l-10,-4 Z`} fill="#ffd166" opacity={0.5 + 0.5 * Math.sin(f * 0.2 + i)} />; })}</svg>; }
  if (act === 'turron') { const c = Math.sin(f * 0.2); return <svg style={{position: 'absolute', left: hx - 130, top: hy - 160}} width={270} height={200}>
    <g transform="translate(120,130) rotate(-8)"><rect x={-100} y={-26} width={200} height={52} rx={6} fill="#f3e2b8" stroke={INK} strokeWidth={5} />{[-70, -40, -10, 20, 50, 78].map((x, i) => <ellipse key={i} cx={x} cy={(i % 2) * 10 - 5} rx={9} ry={6} fill="#c8742e" stroke={INK} strokeWidth={1.5} />)}<path d="M-100,-26 h200" stroke="#fff" strokeWidth={4} opacity={0.6} /></g>
    <g transform={`translate(${150 + c * 50},${50 - Math.abs(c) * 12}) rotate(-28)`}><rect x={-8} y={-10} width={80} height={14} rx={3} fill="#dfe6ee" stroke={INK} strokeWidth={3} /><rect x={-38} y={-12} width={32} height={18} rx={5} fill="#3b2f24" /></g>
    {[0, 1, 2].map((i) => { const ph = ((f + i * 25) % 70) / 70; return <circle key={i} cx={170 + i * 10} cy={140 + ph * 50} r={3.5} fill="#f3e2b8" stroke={INK} strokeWidth={1} opacity={1 - ph} />; })}</svg>; }
  if (act === 'gambas') { const c = k % 160, up = c < 40 ? Math.sin((c / 40) * Math.PI) : 0; return <svg style={{position: 'absolute', left: hx - 120, top: hy - 220}} width={240} height={260}>
    <g transform={`translate(120,210) rotate(${-6 + up * 10})`}><ellipse rx={100} ry={22} fill="#fff" stroke={INK} strokeWidth={5} />{[-60, -25, 10, 45].map((x, i) => <g key={i} transform={`translate(${x},${-14 - (i === 1 ? up * 120 : 0)}) rotate(${i === 1 ? up * 300 : i * 20})`}><path d="M-18,0 Q-20,-24 4,-26 Q22,-24 20,-4 Q12,6 4,0 Q-4,-12 -10,-2 Z" fill="#ff7f50" stroke={INK} strokeWidth={3} /><path d="M20,-4 l12,-8 M18,-10 l14,-14" stroke="#ff7f50" strokeWidth={2.5} /></g>)}</g></svg>; }
  if (act === 'star') { const c = k % 240, u = c < 60 ? eIO(c / 60) : 1; return <svg style={{position: 'absolute', left: hx - 90, top: hy - 250, overflow: 'visible'}} width={180} height={200}><g transform={`translate(90,${120 - Math.sin(u * Math.PI) * 40}) rotate(${u * 360 + Math.sin(f * 0.05) * 6})`}><path d="M0,-52 L14,-16 L52,-16 L22,8 L32,46 L0,24 L-32,46 L-22,8 L-52,-16 L-14,-16 Z" fill="#ffd166" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
    {Array.from({length: 8}, (_, i) => { const a = i * 0.785 + f * 0.04; const r = 70 + 10 * Math.sin(f * 0.2 + i); return <circle key={i} cx={90 + Math.cos(a) * r} cy={120 + Math.sin(a) * r} r={4} fill="#fff6c0" opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.15 + i))} />; })}</svg>; }
  if (act === 'cake') return <svg style={{position: 'absolute', left: hx - 110, top: hy - 170}} width={220} height={200}><g transform="translate(110,150)"><rect x={-80} y={-60} width={160} height={60} rx={10} fill="#f7d1e0" stroke={INK} strokeWidth={5} /><rect x={-80} y={-60} width={160} height={16} fill="#fff" stroke={INK} strokeWidth={3} /><ellipse cy={4} rx={98} ry={14} fill="#fff" stroke={INK} strokeWidth={4} />{[-50, -25, 0, 25, 50].map((cx, i) => <g key={i}><rect x={cx - 4} y={-90} width={8} height={30} fill={i % 2 ? '#F1BF00' : '#AA151B'} /><path d={`M${cx},-92 q-6,-8 0,${-14 - Math.sin(f * 0.5 + i) * 3} q6,8 0,${14 + Math.sin(f * 0.5 + i) * 3} Z`} fill="#ffb347" /></g>)}</g></svg>;
  if (act === 'plates') { return <svg style={{position: 'absolute', left: hx - 80, top: hy - 120}} width={160} height={140}>{Array.from({length: 3}, (_, i) => <ellipse key={i} cx={80} cy={100 - i * 12} rx={60} ry={14} fill="#fff" stroke={INK} strokeWidth={4} />)}</svg>; }
  if (act === 'prep') { const c = k % 240; const fl = c < 120 ? 1 : 0; return <svg style={{position: 'absolute', left: hx - 70, top: hy - 260}} width={140} height={300}><path d={`M70,300 q${Math.sin(f * 0.1) * 10},-80 0,-160`} stroke="#555" strokeWidth={2.5} fill="none" /><g transform={`translate(70,${110 + Math.sin(f * 0.07) * 8}) scale(${0.85 + fl * 0.15})`}><ellipse rx={44} ry={56} fill={CFG.balloon || "#AA151B"} stroke={INK} strokeWidth={4} /><ellipse cx={-14} cy={-20} rx={9} ry={14} fill="#fff" opacity={0.5} /></g></svg>; }
  return null;
};
const SPR = (n: string) => staticFile(`props/${n}.png`);
const Spr: React.FC<{n: string; x: number; y: number; w: number; rot?: number; sx?: number; sy?: number; op?: number}> = ({n, x, y, w, rot = 0, sx = 1, sy = 1, op = 1}) => <Img src={SPR(n)} style={{position: 'absolute', left: x - w / 2, top: y - w / 2, width: w, height: w, objectFit: 'contain', opacity: op, transform: `rotate(${rot}deg) scale(${sx},${sy})`}} />;
const SpriteAct: React.FC<{act: string; f: number; k: number; hx: number; hy: number}> = ({act, f, k, hx, hy}) => {
  const fl = Math.sin(f * 0.07) * 5;
  if (act === 'moka') { const j = k % 150 < 40 ? Math.sin(f * 0.9) * 1.6 : 0; return <><Spr n="moka" x={hx} y={hy - 30 + fl * 0.4} w={150} rot={j} /><SteamPuffs f={f} x={hx + 18} y={hy - 90} k={0.9} s={0.5} /></>; }
  if (act === 'tomato') { const c = k % 170, u = clamp(c / 70); return <><Spr n="tomato" x={hx} y={hy - 30 - Math.sin(u * Math.PI) * 190} w={120} rot={u * 360} sy={c > 70 && c < 82 ? 0.88 : 1} />{c > 84 && c < 130 && <svg style={{position: 'absolute', left: hx + 30, top: hy - 130, overflow: 'visible'}} width={10} height={10}><path d="M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z" fill="#fff" opacity={Math.sin(((c - 84) / 46) * Math.PI)} transform={`scale(${1.4})`} /></svg>}</>; }
  if (act === 'pizza') { const c = k % 190, u = clamp(c / 95), h = Math.sin(u * Math.PI); return <Spr n="pizza" x={hx} y={hy - 40 - h * 330} w={170 + h * 30} rot={u * 720} sy={lerp(1, 0.55, h)} />; }
  if (act === 'pasta') { const w = Math.sin(f * 0.05); return <Spr n="spaghetti" x={hx + 6} y={hy - 50 + fl} w={190} rot={-18 + w * 7} />; }
  if (act === 'tiramisu') { const c = k % 240, bite = c > 150 && c < 176 ? Math.sin(((c - 150) / 26) * Math.PI) : 0; return <Spr n="tiramisu" x={hx - bite * 60} y={hy - 20 + fl * 0.5 - bite * 14} w={170} rot={bite * -12} />; }
  if (act === 'paper') return <Spr n="scroll" x={hx} y={hy - 40 + fl} w={180} rot={Math.sin(f * 0.045) * 6} />;
  return null; };
const SPRITE_ACTS = ['moka', 'tomato', 'pizza', 'pasta', 'tiramisu', 'paper'];
const Zzz: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => <svg style={{position: 'absolute', left: x + 40, top: y - 330}} width={260} height={260}>{[0, 1, 2].map((i) => { const ph = ((f + i * 40) % 120) / 120; return <text key={i} x={40 + ph * 120 + i * 10} y={230 - ph * 200} fontFamily="Lilita" fontSize={60 + ph * 50} fill="#cfd3ff" stroke={INK} strokeWidth={3} paintOrder="stroke" opacity={1 - ph}>Z</text>; })}</svg>;
// ---- v2: cutaways inside long patio scenes (kitchen close-up, reaction shot, empty-table close-up)
type Ins = {a: number; b: number; t: string};
const INSERTS: Ins[] = (() => {
  const out: Ins[] = []; let firstSiesta = SCENES.find((s) => s.p.check === 4); const lim = firstSiesta ? firstSiesta.start : 0;
  let n = 0;
  for (const s of SCENES) {
    if (s.type !== 'patio' || s.p.crowd || s.p.final || s.p.tod === 'day') continue;
    const d = s.end - s.start; if (d < 9.5 * 60) continue;
    for (let t = s.start + 270; t + 156 < s.end - 50; t += 540) {
      let ty = 'react';
      if (s.p.tod === 'day' && s.start < lim) continue;
      else if (isLonely(s)) ty = n % 2 ? 'react' : 'chairs';
      else if ((s.p.cast || []).length) ty = 'react2';
      out.push({a: t, b: t + 156, t: ty}); n++;
    }
  }
  // v4: fast "shot director" cuts in the day/prep patio scenes (every ~1.7 s in the first minute, ~2.8 s later)
  let m = 0;
  for (const s of SCENES) {
    if (s.type !== 'patio' || s.p.crowd || s.p.final || s.p.tod !== 'day' || (s.p.cast || []).length) continue;
    const ls = LINES.filter((l: any) => l.start >= s.start && l.start < s.end).map((l: any) => l.start);
    let t = s.start + 16;
    while (t < s.end - 40) {
      const cad = t < 60 * 60 ? 100 : 165;
      const nl = ls.find((x: number) => x > t + 55 && x < t + cad);
      const b = Math.min(s.end - 6, nl !== undefined ? nl : t + cad);
      const ln = LINES.find((l: any) => l.start <= t + 4 && t < l.end + 20 && l.start >= s.start);
      const host = ln && ln.spk === HOST;
      const cyc = ['table', 'wide', 'fire', 'hostmed', 'wide2'];
      const ty = host ? (m % 2 ? 'hostmed' : 'host') : cyc[m % cyc.length];
      if (b - t > 30) out.push({a: t, b, t: 'shot:' + ty + ':' + (m % 2)});
      t = b; m++;
    }
  }
  out.sort((x, y) => x.a - y.a);
  return out;
})();
const insertAt = (f: number): Ins | null => (INSERTS.length < 0 ? INSERTS[0] : null);
const KitchenInsert: React.FC<{f: number; k: number; e: Expr}> = ({f, k, e}) => {
  const c = (k + 20) % 130, up = c < 46 ? Math.sin((c / 46) * Math.PI) : 0;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${1.08 + k * 0.0004}) translateX(${-k * 0.12}px)`, transformOrigin: '30% 70%'}}><Img src={staticFile('bg/kitchen.jpg')} style={{width: W, height: H}} />
      <SteamPuffs f={f} x={440} y={760} k={1.2} s={1.2} />
      <svg style={{position: 'absolute', left: 300, top: 420}} width={300} height={400}><g transform={`translate(150,${350 - up * 260}) rotate(${(c / 46) * 180 * (c < 46 ? 1 : 0)})`}><ellipse rx={112} ry={30} fill="#f2c14e" stroke={INK} strokeWidth={5} /><ellipse cx={-30} cy={-6} rx={20} ry={6} fill="#d9902a" /><ellipse cx={34} cy={4} rx={16} ry={5} fill="#d9902a" /></g></svg>
    </AbsoluteFill>
    <Char a={{c: HOST, x: 1300, y: 830 - up * 30, r: 190, e, look: -1, lookY: -0.4 - up * 0.4}} f={f} ex={{acc: ['flower']}} />
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- no-voice: comic speech bubbles anchored to the speaker
const Bubble: React.FC<{f: number}> = ({f}) => {
  const l = lineAt(f); if (!l || l.spk === 'N' || f > l.end + 10) return null;
  const P = POS[l.spk === 'ALL' ? HOST : l.spk]; if (!P || P.f !== f) return null;
  BUBF.f = f; BUBF.s = l.start;
  let px = P.x, py = P.y, pr = P.r;
  if (!P.card && XT.f === f) { px = XT.ox + XT.tx + (P.x - XT.ox) * XT.z; py = XT.oy + XT.ty + (P.y - XT.oy) * XT.z; pr = P.r * XT.z; }
  const k = f - l.start, out = clamp((l.end + 10 - f) / 8), pop = back(k / 9) * out;
  const words = l.text.split(' '); const nW = Math.ceil(clamp((k + 4) / Math.max(1, (l.end - l.start) * 0.35)) * words.length);
  const fs = l.text.length > 110 ? 31 : 35;
  const wB = Math.min(SCENES.some((s) => s.type === 'rules' && f >= s.start && f < s.end) ? 585 : 720, Math.round(Math.max(320, Math.sqrt(l.text.length) * 64)));
  const cpl = (wB - 56) / (fs * 0.52); const nl = Math.max(1, Math.ceil(l.text.length / cpl)); const hB = nl * fs * 1.22 + 84;
  const shout = ['angry', 'furious', 'shock'].includes(l.o.expr || l.o.emo || '') || /!!|!$/.test(l.text) && ((l as any).tag === 'shouting');
  let bx: number, by: number, tx: number, ty: number;
  if (P.card) { bx = P.cx - 240 - wB; by = clamp(P.cy - 150, 150, 1000 - hB); tx = P.cx - 236; ty = by + hB * 0.62; }
  else {
    const rulesS = SCENES.some((s) => s.type === 'rules' && f >= s.start && f < s.end); const crowdS = crowdScene && f >= crowdScene.start; const cardUp = WINS.some((w) => f >= w.a && f < w.b + 34); const right = l.spk === HOST && cardUp ? false : l.spk === 'SM' && !crowdS ? true : px < 1000; bx = right ? px + pr * 0.25 : px - pr * 0.25 - wB; bx = clamp(bx, 30, 1890 - wB);
    by = clamp(py - pr * 1.25 - hB - 40, 170, 1040 - hB); if (crowdS) by = Math.min(by, 590 - hB); if (rulesS) { bx = 40; by = clamp(py - pr * 1.25 - hB - 40, 190, 1040 - hB); } tx = px + (right ? 0.25 : -0.25) * pr; ty = py - pr * 1.0;
  }
  const ax = clamp(tx, bx + 50, bx + wB - 50), ay = by + hB - 6;
  const col = l.spk === HOST ? '#fff8d6' : '#ffffff';
  const sideFlag = l.spk === 'ALL' ? HOST : l.spk;
  return <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <svg style={{position: 'absolute', inset: 0, opacity: out}} width={W} height={H}>
      {P.card ? <path d={`M${bx + wB - 6},${ty - 26} L${tx},${ty} L${bx + wB - 6},${ty + 10} Z`} fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        : <path d={`M${ax - 26},${ay} L${lerp(ax, tx, 0.85 * pop)},${lerp(ay, ty, 0.85 * pop)} L${ax + 26},${ay} Z`} fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
    </svg>
    <div style={{position: 'absolute', left: bx, top: by, width: wB, minHeight: hB, transform: `scale(${pop}) rotate(0deg)`, transformOrigin: `${ax - bx}px ${hB}px`, background: col, border: `6px solid ${shout ? '#e63946' : INK}`, borderRadius: 34, boxShadow: '0 10px 0 rgba(20,14,40,.35)', padding: '14px 26px 16px', boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', left: 22, top: -26, display: 'flex', alignItems: 'center', gap: 8, padding: '4px 14px 4px 6px', borderRadius: 20, background: INK, color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 22, letterSpacing: 1, textTransform: 'uppercase'}}><FlagDot c={bc(sideFlag)} s={28} />{NAME[l.spk]}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: fs, lineHeight: 1.22, color: INK, marginTop: 10}}>{words.map((w, i) => <span key={i} style={{opacity: i < nW ? 1 : 0.0}}>{w} </span>)}</div>
    </div>
  </div>;
};
// ---------------------------------------------------------------- v3: party food held by guests (bite cycles) + handover
const FOODS: Record<string, string> = {DE: 'stein', FR: 'croissant', BE: 'fries', ES: 'churro', IT: 'pizza', UK: 'tea', US: 'burger', MA: 'tea', SN: 'drum', CH: 'choc', JP: 'onigiri', BR: 'juice', CA: 'syrup', MC: 'macaron',
  AT: 'cake', NL: 'cheese', PL: 'pierogi', DK: 'cake', TR: 'doner', CL: 'cake'};
Object.assign(FOODS, CFG.foods || {});
const FSPR: Record<string, string> = CFG.foodSprites || {};
const FoodItem: React.FC<{t: string; s?: number}> = ({t, s = 1}) => {
  if (FSPR[t]) return <image href={SPR(FSPR[t])} x={-46 * s} y={-46 * s} width={92 * s} height={92 * s} />;
  const st = {stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const};
  let g: any;
  if (t === 'stein') g = <g><rect x={-22} y={-18} width={44} height={52} rx={6} fill="#f4b41a" {...st} /><path d="M22,-6 q18,0 18,16 q0,16 -18,16" fill="none" stroke={INK} strokeWidth={6} /><path d="M-26,-16 q6,-18 20,-10 q10,-14 24,-2 q14,-6 12,12 L-24,-10 Z" fill="#fffdf2" {...st} /></g>;
  else if (t === 'croissant') g = <path d="M-34,10 Q-30,-22 0,-24 Q30,-22 34,10 Q20,0 12,6 Q0,-6 -12,6 Q-20,0 -34,10 Z" fill="#e0a046" {...st} />;
  else if (t === 'fries') g = <g>{[-14, -5, 4, 13].map((x, i) => <rect key={i} x={x - 3} y={-34 + (i % 2) * 6} width={7} height={34} fill="#ffd166" stroke={INK} strokeWidth={2} />)}<path d="M-22,-6 L22,-6 L16,30 L-16,30 Z" fill="#e63946" {...st} /></g>;
  else if (t === 'churro') g = <g transform="rotate(-30)"><rect x={-6} y={-36} width={12} height={72} rx={6} fill="#c8742e" {...st} /></g>;
  else if (t === 'pizza') g = <g><path d="M-30,-20 L30,-20 L0,32 Z" fill="#ffd166" {...st} /><path d="M-30,-20 L30,-20" stroke="#c8742e" strokeWidth={9} /><circle cx={-8} cy={-6} r={5} fill="#c1121f" /><circle cx={8} cy={4} r={5} fill="#c1121f" /></g>;
  else if (t === 'tea') g = <g><rect x={-20} y={-14} width={36} height={34} rx={8} fill="#fff" {...st} /><path d="M16,-6 q14,0 14,10 q0,10 -14,10" fill="none" stroke={INK} strokeWidth={5} /><path d="M-8,-22 q4,-8 0,-14 M4,-22 q4,-8 0,-14" stroke="#ccc" strokeWidth={3} fill="none" /></g>;
  else if (t === 'burger') g = <g><path d="M-28,-2 Q-28,-26 0,-26 Q28,-26 28,-2 Z" fill="#e0a046" {...st} /><rect x={-30} y={-2} width={60} height={8} fill="#6a3d1e" stroke={INK} strokeWidth={3} /><rect x={-30} y={6} width={60} height={5} fill="#7cb518" /><rect x={-26} y={11} width={52} height={12} rx={5} fill="#e0a046" {...st} /></g>;
  else if (t === 'drum') g = <g><ellipse cx={-4} cy={-6} rx={22} ry={16} fill="#b5651d" {...st} /><rect x={12} y={0} width={24} height={8} rx={4} fill="#fff" {...st} /></g>;
  else if (t === 'choc') g = <g><rect x={-24} y={-16} width={48} height={32} rx={4} fill="#6a3d1e" {...st} /><path d="M-8,-16 V16 M8,-16 V16 M-24,0 H24" stroke="#4a2a12" strokeWidth={3} /></g>;
  else if (t === 'onigiri') g = <g><path d="M0,-28 Q24,8 22,20 L-22,20 Q-24,8 0,-28 Z" fill="#fff" {...st} /><rect x={-12} y={4} width={24} height={16} fill="#1b4332" /></g>;
  else if (t === 'juice') g = <g><path d="M-16,-22 L16,-22 L12,26 L-12,26 Z" fill="#ffb703" {...st} /><rect x={4} y={-40} width={4} height={22} fill="#e63946" /></g>;
  else if (t === 'syrup') g = <g><path d="M-14,-10 Q-16,30 0,30 Q16,30 14,-10 L8,-16 L8,-28 L-8,-28 L-8,-16 Z" fill="#b5651d" {...st} /><path d="M-6,4 l6,-8 l6,8 l-6,10 Z" fill="#c1121f" /></g>;
  else if (t === 'macaron') g = <g><ellipse cy={-8} rx={24} ry={10} fill="#f4a6c8" {...st} /><ellipse cy={8} rx={24} ry={10} fill="#f4a6c8" {...st} /><rect x={-22} y={-4} width={44} height={8} fill="#fff" /></g>;
  else if (t === 'cheese') g = <path d="M-26,18 L26,18 L26,-6 L-26,4 Z M-26,4 L26,-6 L8,-22 Z" fill="#f9d56e" {...st} />;
  else if (t === 'doner') g = <g><path d="M-18,30 L-26,-20 Q0,-36 26,-20 L18,30 Z" fill="#f2d7a8" {...st} /><path d="M-20,-14 Q0,-26 20,-14 L16,-4 Q0,-12 -16,-4 Z" fill="#8a4a18" /><circle cx={-6} cy={-18} r={3} fill="#7cb518" /><circle cx={8} cy={-20} r={3} fill="#c1121f" /></g>;
  else if (t === 'gift') g = <g><rect x={-26} y={-20} width={52} height={42} rx={5} fill="#e63946" {...st} /><rect x={-5} y={-20} width={10} height={42} fill="#ffd166" /><path d="M0,-20 q-16,-18 -22,-4 q6,8 22,4 q16,-18 22,-4 q-6,8 -22,4" fill="#ffd166" stroke={INK} strokeWidth={3} /></g>;
  else if (t === 'mate') g = <g><path d="M-18,-14 Q-24,26 0,28 Q24,26 18,-14 Z" fill="#8a5a2b" {...st} /><ellipse cy={-14} rx={18} ry={6} fill="#7cb518" stroke={INK} strokeWidth={3} /><rect x={6} y={-44} width={5} height={34} rx={2} fill="#c0c0c0" stroke={INK} strokeWidth={2} transform="rotate(14)" /></g>;
  else if (t === 'turron') g = <g><rect x={-30} y={-12} width={60} height={26} rx={4} fill="#f3e2b8" {...st} />{[-18, -4, 10, 22].map((x, i) => <circle key={i} cx={x} cy={0} r={4} fill="#c8742e" />)}</g>;
  else if (t === 'cider') g = <g><path d="M-9,-40 h18 v12 q12,8 12,22 v40 q0,4 -4,4 h-34 q-4,0 -4,-4 v-40 q0,-14 12,-22 Z" fill="#2d6a4f" {...st} /><rect x={-14} y={2} width={28} height={18} fill="#ffd166" /></g>;
  else if (t === 'pierogi') g = <path d="M-28,8 Q0,-30 28,8 Q0,18 -28,8 Z" fill="#f2d7a8" {...st} />;
  else g = <g><path d="M-26,-4 L26,-4 L22,22 L-22,22 Z" fill="#5b2a12" {...st} /><path d="M-26,-4 Q0,-20 26,-4" fill="#fff" {...st} /><circle cy={-14} r={7} fill="#c1121f" stroke={INK} strokeWidth={3} /></g>;
  return <g transform={`scale(${s})`}>{g}</g>;
};
// one guest eating: returns [itemX, itemY, rot, bite01] relative offsets for a ball at (x,y,r)
const biteOf = (c: string, f: number) => { const i = (c.charCodeAt(0) * 7 + c.charCodeAt(1) * 3) % 17; const P = 150 + i * 13; const ph = (f + i * 37) % P; return ph < 26 ? Math.sin((ph / 26) * Math.PI) : 0; };
const Crumbs: React.FC<{x: number; y: number; f: number; c: string}> = ({x, y, f, c}) => { const i = (c.charCodeAt(0) * 7 + c.charCodeAt(1) * 3) % 17; const P = 150 + i * 13; const ph = (f + i * 37) % P - 18; if (ph < 0 || ph > 40) return null;
  return <svg style={{position: 'absolute', left: x - 40, top: y - 10, overflow: 'visible'}} width={80} height={80}>{[0, 1, 2, 3, 4].map((j) => <circle key={j} cx={40 + (j - 2) * 9 + Math.sin(j * 2) * 4} cy={10 + ph * (1.4 + j * 0.25) + ph * ph * 0.03} r={3.5} fill="#e0a046" stroke={INK} strokeWidth={1.5} opacity={1 - ph / 40} />)}</svg>; };
// v2: continuous camera = symmetric-kernel average of a piecewise target (eases every change over ~2.5 s, no cuts)
const CT: Record<number, number[]> = {};
const camTarget = (f: number): number[] => { if (CT[f]) return CT[f]; const r = camTarget0(f); CT[f] = r; return r; };
const camTarget0 = (f: number): number[] => {
  const s = SCENES.find((x) => x.start <= f && f < x.end); if (!s || s.type !== 'patio') return [960, 620, 1.04];
  const p = s.p; if (p.crowd) return [960, 640, 1.02];
  const l = lineAt(f); const cast: string[] = p.cast || [];
  const hx = cast.length ? 900 : spainAt(s, f).x;
  const cardOn = WINS.some((w) => f >= w.a - 30 && f < w.b + 40);
  if (cardOn) return [Math.min(1100, hx + 120), 650, 1.06];
  if (cast.length) return [(hx + 1250) / 2, 700, 1.16];
  if (isLonely(s)) { const u = clamp((f - s.start) / Math.max(1, s.end - s.start)); return [lerp(960, (hx + TREE[0]) / 2, u), lerp(640, 720, u), lerp(1.08, 1.3, u)]; }
  if (l && l.spk === HOST && f < l.end + 30) return [hx, 720, 1.24];
  return [lerp(960, hx, 0.35), 650, 1.09];
};
const CAMC: Record<number, number[]> = {};
const camAt = (f: number): number[] => {
  if (CAMC[f]) return CAMC[f];
  let ox = 0, oy = 0, z = 0, wsum = 0;
  for (let d = -90; d <= 90; d += 1) { const w = 1 - Math.abs(d) / 91; const t = camTarget(f + d); ox += t[0] * w; oy += t[1] * w; z += t[2] * w; wsum += w; }
  const r = [ox / wsum, oy / wsum, z / wsum]; CAMC[f] = r; return r;
};
const Snap: React.FC<{f: number}> = ({f}) => { const l = LINES.find((x) => x.o.fx === 'snap' && f >= x.start - 16 && f < x.start + 44); if (!l) return null; const k = f - l.start + 16, u = back(k / 9), o = clamp((60 - k) / 10); return <svg style={{position: 'absolute', left: 1290, top: 560, overflow: 'visible', opacity: o}} width={10} height={10}><g transform={`rotate(-10) scale(${u})`}><path d="M-170,0 L-120,-30 L-150,-80 L-80,-66 L-50,-116 L-6,-70 L46,-114 L66,-60 L140,-78 L116,-24 L176,4 L116,30 L142,82 L70,62 L42,112 L-6,72 L-56,112 L-76,58 L-146,78 L-122,28 Z" fill="#ffd166" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><text y={26} textAnchor="middle" fontFamily="Lilita" fontSize={78} fill="#e63946" stroke={INK} strokeWidth={6} paintOrder="stroke">SNAP!</text></g></svg>; };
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
  const shakeX = shake.v === 2 && f - shake.at < 24 ? Math.sin(f * 1.6) * 4 * (1 - (f - shake.at) / 24) : 0;
  const hopY = hop.v && f - hop.at < 36 ? -Math.sin(((f - hop.at) / 36) * Math.PI) * 50 : 0;
  const lonely = isLonely(s) ? 1 : 0;
  const fireK = lonely ? 0.35 : 1;
  // slow continuous drift (continuous across consecutive patio scenes: depends on absolute frame), plus a slow push in the sad scenes
  const camS = 1.075 + 0.03 * Math.sin((f / (60 * 31)) * 2 * Math.PI) ;
  const camX = 34 * Math.sin((f / (60 * 23)) * 2 * Math.PI), camY = 10 * Math.sin((f / (60 * 17)) * 2 * Math.PI);
  const [fx, fy] = FIRE[tod];
  const food = optAt(f, 'food', 0, 1e9);
  const sp = spainAt(s, f); const act = sp.act;
  const spX = crowd ? 860 : cast.length ? 900 : sp.x, spY = (crowd ? 830 : 860) + hopY + sp.hopY;
  // siesta: asleep from the "sobremesa" line until the "shock" line
  const sl = LINES.filter((l) => l.start >= s0 && l.start < s1);
  const zA = sl.find((l) => l.spk === HOST && l.o.expr === 'calm'), zB = sl.find((l) => l.o.expr === 'shock');
  const asleep = act === 'siesta' && zA && f > zA.start + 120 && (!zB || f < zB.start);
  if (asleep) eAR = 'calm';
  const ins = insertAt(f);
  const insK = ins ? f - ins.a : 0;
  let worldT: string | undefined; let worldO = '960px 540px';
  { let cam: number[] | null = null; // ox, oy, z, screen x, screen y
    if (ins && (ins.t === 'react' || ins.t === 'react2')) cam = [ins.t === 'react2' ? (spX + 1250) / 2 : spX, spY - 70, (ins.t === 'react2' ? 1.45 : 1.75) + insK * 0.0006, 960, 600];
    if (ins && ins.t === 'chairs') cam = [CFG.table[0], CFG.table[1], 1.85 + insK * 0.0008, 960, 560];
    if (ins && ins.t.startsWith('shot:') && !cardOn) {
      const [, ty, dd] = ins.t.split(':'); const dr = dd === '1' ? 1 : -1; const pk = 1 + 0.045 * (1 - eOut(insK / 10));
      if (ty === 'host') cam = [spX, spY - 40, 1.6 * pk + insK * 0.0009, 960 + dr * insK * 0.22, 600];
      if (ty === 'hostmed') cam = [(spX + CFG.table[0]) / 2, spY - 100, 1.28 * pk + insK * 0.0008, 960 + dr * insK * 0.3, 560];
      if (ty === 'table') cam = [CFG.table[0], CFG.table[1], 1.55 * pk + insK * 0.0009, 1000 + dr * insK * 0.35, 560];
      if (ty === 'fire') cam = [FIRE[tod][0], FIRE[tod][1] - 80, 1.5 * pk + insK * 0.0009, 900 + dr * insK * 0.3, 560];
      if (ty === 'wide2') cam = [960, 600, 1.12 * pk + insK * 0.0007, 960 + dr * insK * 0.4, 600];
    }
    if (!cam) { const [ox, oy, z] = camAt(f); cam = [ox, oy, z, 960, 590]; }
    if (cam) { const [ox, oy, z, sx, sy] = cam; const [tx, ty] = fitT(ox, oy, z, sx - ox, sy - oy); worldO = `${ox}px ${oy}px`; worldT = `translate(${tx}px, ${ty}px) scale(${z})`; XT.f = f; XT.ox = ox; XT.oy = oy; XT.tx = tx; XT.ty = ty; XT.z = z; }
    else { XT.f = f; XT.ox = 0; XT.oy = 0; XT.tx = 0; XT.ty = 0; XT.z = 1; } }
  const showHud = true;
  const world = <AbsoluteFill style={{transform: worldT, transformOrigin: worldO}}>
    <AbsoluteFill style={{transform: `translate(${camX}px,${camY}px) scale(${camS})`, transformOrigin: '900px 700px'}}>
      {xu < 1 && <Img src={staticFile(BGS[prevTod])} style={{position: 'absolute', width: W, height: H}} />}
      <Img src={staticFile(BGS[tod])} style={{position: 'absolute', width: W, height: H, opacity: xu}} />
      {night ? <Stars f={f} n={40} h={230} /> : <Clouds f={f} n={5} y0={20} y1={120} sp={0.45} op={0.88} col={tod === 'eve' ? '#ffd9c2' : '#ffffff'} seed={tod === 'eve' ? 2 : 0} />}
      {!night && <Birds f={f} period={380} y={200} seed={s.i} />}
      {FIRE[tod][2] > 0 && <><Fire f={f} x={fx} y={fy} k={fireK} /><Smoke f={f} x={fx} y={fy - 60} k={fireK} /></>}
      {night > 0 && <Candles f={f} on={crowd ? 1 : candleOff && f > candleOff.start + 60 ? clamp(1 - (f - candleOff.start - 60) / 20) : 1} />}
      <TreeLights f={f} on={night ? 1 : tod === 'eve' ? 0.6 : 0.25} />
      {(night > 0 || tod === 'eve') && <BulbTwinkle f={f} />}
      {CFG.season === 'summer' && (night > 0 || tod === 'eve') && <Fireflies f={f} n={night ? 22 : 10} />}
      {CFG.season === 'summer' && !night && <><Butterfly f={f} seed={1} col="#ffd166" /><Butterfly f={f} seed={4} col="#7ec8ff" /></>}
      {CFG.season === 'summer' && (CFG.gnats || []).map((g: number[], i: number) => <Gnats key={i} f={f + i * 50} cx={g[0]} cy={g[1]} />)}
      {CFG.season !== 'summer' && <HearthGlow f={f} x={fx} y={fy} />}
      <SkyFx f={f} night={night} />
      {tod === 'party' && CFG.skyRect && <Fireworks f={f} rect={CFG.skyRect} n={4} period={150} />}
      {crowd && !CFG.noGifts && <GiftPile f={f} n={CROWD.length + 1} k={crowdScene ? f - crowdScene.start - 40 : 999} />}
      {night > 0 && <Motes f={f} n={22} col="#ffd27a" y0={300} y1={1000} sz={4} up={0.35} />}
      {!night && <Motes f={f} n={14} col="#fff6cf" y0={200} y1={900} sz={3} up={0.3} />}
    </AbsoluteFill>
    {lonely > 0 && <AbsoluteFill style={{background: 'rgba(10,14,40,.28)'}} />}
    {/* Spain, the birthday host */}
    {!(ins && ins.t === 'chairs') && <Char a={{c: HOST, x: spX, y: spY + (asleep ? 30 : 0), r: 125, e: eAR, look: lerp(look, sp.face * 1.1, sp.w)}} f={f} ex={{acc: crowd || night ? (CFG.hatSwap ? [PHAT] : [...HACC, PHAT]) : HACC, rot: asleep ? -14 : sp.face * 6 * sp.w, still: asleep}} />}
    {!crowd && !cast.length && !asleep && !(ins && ins.t === 'chairs') && <Prop act={act} x={spX} y={spY} f={f} k={k} face={sp.face} />}
    {asleep && <Zzz f={f} x={spX} y={spY} />}
    {/* the visitor (Andorra mid-story, Philippines at the end) */}
    {cast.length > 0 && (() => {
      const G = cast[0];
      const ent = p.enter === G ? eOut((k - 40) / 60) : 1;
      const lv = p.leave === G ? (() => { const ll = LINES.filter((l) => l.start >= s0 && l.start < s1 && l.spk === HOST).pop(); const t0 = ll ? ll.start + 30 - s0 : 1e9; return eIO((k - t0) / 50); })() : 0;
      let x = crowd ? CROWD_POS[G][0] : lerp(2150, 1250, ent), y = crowd ? CROWD_POS[G][1] : 860 - Math.abs(Math.sin(ent * Math.PI * 3)) * 40 * (1 - ent);
      if (lv > 0) { x = lerp(1250, 2200, lv); y = 860 - Math.abs(Math.sin(lv * Math.PI * 4)) * 50; }
      const eg = LINES.filter((l) => l.spk === G && l.start <= f && l.start >= s0 && l.o.emo).pop(); const clE: Expr = crowd ? 'laugh' : eg && f < eg.end + 60 ? (eg.o.emo === 'excited' ? 'laugh' : eg.o.emo) : 'happy';
      const GR_ = G === 'SM' ? 62 : 110; const gdy = G === 'SM' ? 58 : 0;
      const plate = (LINES.find((l) => l.o.food && l.spk === G) || {o: {}}).o.food === 'plate';
      return <>
        <Char a={{c: G, x, y: crowd ? y : y + gdy, r: crowd ? CROWD_POS[G][2] : GR_, e: clE, look: lv > 0 ? 1 : -1}} f={f} ex={{acc: crowd ? [...(ACC[G] || []), PHAT] : ACC[G] || []}} />
        {food.v === 'box' && f >= food.at && !crowd && (() => { const u = eIO((f - food.at - 20) / 46), open = 1; const px = lerp(x - 150, spX + 175, u), py = lerp(y + 20, spY + 30, u) - Math.sin(u * Math.PI) * 170; const bite = CFG.biteAt !== undefined && f > CFG.biteAt ? 1 : 0; return <><Spr n="argpizza" x={px} y={py - 20} w={210 * back((f - food.at) / 14) * open} rot={Math.sin(f * 0.05) * 3 * u} />{u >= 1 && <SteamPuffs f={f} x={px} y={py - 70} k={0.9} s={0.7} />}</>; })()}
        {food.v && food.v !== 'box' && f >= food.at && !crowd && (LINES.find((l) => l.start === food.at) || {spk: ''}).spk === G && (() => {
          const u = eIO((f - food.at - 20) / 40), arr = f - food.at - 60;
          const hx = spX + 150, hy = spY + 40, vx = x - 150, vy = y + 30;
          const px = lerp(vx, hx, u), py = lerp(vy, hy, u) - Math.sin(u * Math.PI) * 220, sc = back((f - food.at) / 14), rot = plate ? 0 : u * 360 * (u < 1 ? 1 : 0);
          const lid = arr > 0 && !plate ? eOut(arr / 22) : 0;
          return <>
            <svg style={{position: 'absolute', left: px - 100, top: py - 60, overflow: 'visible', transform: `scale(${sc}) rotate(${rot}deg)`, display: lv > 0 && u < 1 ? 'none' : undefined}} width={200} height={120} viewBox="0 0 200 120">
              {plate ? <><ellipse cx={100} cy={96} rx={92} ry={20} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M30,92 Q32,40 70,36 Q90,20 120,34 Q160,36 162,92 Z" fill="#c8742e" stroke={INK} strokeWidth={4} /><path d="M58,60 q14,-10 28,0 M96,54 q14,-10 28,0" stroke="#8a4a18" strokeWidth={4} fill="none" /><g transform="translate(150,70)"><path d="M-26,22 L-20,-4 Q0,-14 20,-4 L26,22 Z" fill="#f2c14e" stroke={INK} strokeWidth={4} /><path d="M-20,-4 Q0,-14 20,-4 Q0,4 -20,-4 Z" fill="#8a4a18" /></g></>
                : <image href={staticFile(GIFT)} x={100 - 75 * (1 + lid * 0.35)} y={30 - 70 * (1 + lid * 0.35) + lid * -30} width={150 * (1 + lid * 0.35)} height={150 * (1 + lid * 0.35)} opacity={1 - lid} />}
            </svg>
            {arr > 0 && arr < 60 && <svg style={{position: 'absolute', left: hx - 150, top: hy - 220, overflow: 'visible'}} width={300} height={300}>{Array.from({length: 18}, (_, j) => { const a = (j / 18) * Math.PI * 2, d = eOut(arr / 40) * (90 + (j % 3) * 30); return <rect key={j} x={150 + Math.cos(a) * d} y={190 + Math.sin(a) * d * 0.7 + arr * arr * 0.04} width={10} height={16} rx={3} fill={['#ffd166', '#ef476f', '#06d6a0', '#118ab2'][j % 4]} opacity={1 - arr / 60} transform={`rotate(${j * 40 + arr * 8} ${150 + Math.cos(a) * d} ${190 + Math.sin(a) * d * 0.7})`} />; })}</svg>}
            {plate && arr > 0 && <SteamPuffs f={f} x={hx} y={hy - 30} k={clamp(arr / 30)} s={0.7} />}
          </>;
        })()}
      </>;
    })()}
    {crowd && CROWD.map((c) => {
      const [tx, ty, r] = CROWD_POS[c] || [960, 900, 80];
      const en = crowdScene && s.start === crowdScene.start ? crowdEnter(c, k, tx, ty) : {x: tx, y: ty, rot: 0, vis: true};
      if (!en.vis) return null;
      const bt = (CFG.reveal ? final : k > 90) ? biteOf(c, f) : 0; const side = en.x < 960 ? 1 : -1; const rl = CFG.reveal ? LINES.find((l) => l.spk === c && crowdScene && l.start >= crowdScene.start) : null; const holdK = rl ? back((f - rl.start - 4) / 16) : clamp((k - 70) / 20);
      const fx2 = en.x + side * r * lerp(1.05, 0.45, bt), fy2 = en.y + r * lerp(0.35, -0.05, bt) + Math.sin(f * 0.07 + r) * 4;
      return <React.Fragment key={c}><Char a={{c, x: en.x, y: en.y, r, e: bt > 0.3 ? 'happy' : (c === 'JP' || c === 'UK' ? 'happy' : 'laugh'), look: en.x < 900 ? 1 : -1}} f={f + CROWD.indexOf(c) * 11} ex={{rot: en.rot, sy: 1 - bt * 0.07, sx: 1 + bt * 0.05, acc: [...(ACC[c] || []), PHAT]}} />
        {holdK > 0 && <svg style={{position: 'absolute', left: fx2 - 50, top: fy2 - 50, overflow: 'visible', transform: `scale(${holdK * r / 66}) rotate(${side * (-15 + bt * 35)}deg)`}} width={100} height={100}><g transform="translate(50,50)"><FoodItem t={FOODS[c] || 'cake'} /></g></svg>}
        {holdK > 0 && (!CFG.reveal || final) && <Crumbs x={en.x + side * r * 0.5} y={en.y + r * 0.2} f={f} c={c} />}</React.Fragment>;
    })}
    {crowd && (CFG.reveal ? final : k > 120) && (() => { const bt = biteOf(HOST, f); const fx2 = spX + 125 * lerp(1.05, 0.45, bt), fy2 = spY + 125 * lerp(0.35, -0.05, bt); return <svg style={{position: 'absolute', left: fx2 - 50, top: fy2 - 50, overflow: 'visible', transform: `scale(${clamp((k - 120) / 20) * 1.6}) rotate(${-15 + bt * 35}deg)`}} width={100} height={100}><g transform="translate(50,50)"><FoodItem t={FOODS[HOST] || 'cake'} /></g></svg>; })()}
    {crowd && !CFG.noBalloons && <Balloons f={f} k={crowdScene ? f - crowdScene.start : k} />}
    {crowd && <Bunting f={f} k={crowdScene ? f - crowdScene.start : k} />}
    {crowd && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 50}, (_, i) => { const x = (hash(i) * W + Math.sin(f / 40 + i) * 40) % W; const y = (hash(i * 9) * H + f * (2 + hash(i * 4) * 3)) % H; return <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={['#AA151B', '#F1BF00', '#ffffff', '#0038A8', '#2a9d8f'][i % 5]} transform={`rotate(${f * 4 + i * 37} ${x + 6} ${y + 10})`} />; })}</svg>}
  </AbsoluteFill>;
  return <AbsoluteFill style={{overflow: 'hidden', transform: `translateX(${shakeX}px)`, background: '#1b1430'}}>
    {ins && ins.t === 'kitchen' ? <KitchenInsert f={f} k={insK} e={eAR === 'calm' ? 'happy' : eAR} /> : world}
    {showHud && <ClockHud f={f} night={night} />}
    <Checklist f={f} show={crowd ? 0 : clamp(1 - (f - CALLS0) / 20)} />
    <BigCard f={f} />
    <Counter f={f} show={1} top={crowd} />
    <Snap f={f} />
    <Bubble f={f} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- night crossing of the Andes (Chile)
const FL: any = CFG.flight || {c: 'PH', a: 'MANILA', b: 'MADRID', km: 11000, label: 'MIENTRAS TANTO · A 11.000 KM', acc: ['strawhat'], cols: ['#0038A8', '#CE1126']};
const Andes: React.FC<{s: any; f: number}> = ({s, f}) => {
  // night flight Manila -> Madrid (Philippines rides a little plane)
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const st = optAt(f, 'andes', s0, s1); const stage = (st.v as number) || 0;
  const sp = stage >= 2 ? 9 : 5; const scroll = k * sp;
  const cx = lerp(520, 980, eOut(k / 200)), cy = 470 + Math.sin(f * 0.05) * 30;
  const prog = clamp(k / Math.max(1, s1 - s0));
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1230'}}>
    {(() => { const off = (scroll * 0.18) % (W * 2); return [0, 1, 2].map((j) => <Img key={j} src={staticFile('bg/flight.jpg')} style={{position: 'absolute', left: j * W - off, top: 0, width: W + 2, height: H, transform: j % 2 ? 'scaleX(-1)' : undefined}} />); })()}
    <Stars f={f} n={30} h={300} />
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      {Array.from({length: 7}, (_, i) => { const x = ((hash(i * 11) * 2600 - scroll * (0.9 + hash(i) * 0.6)) % 2600 + 2600) % 2600 - 300; const y = 200 + hash(i * 4) * 560; const sc = 0.7 + hash(i * 2) * 0.9; return <g key={i} transform={`translate(${x},${y}) scale(${sc})`} opacity={0.85}><ellipse rx={150} ry={42} fill="#c9d2f2" stroke={INK} strokeWidth={4} /><ellipse cx={-50} cy={-26} rx={70} ry={44} fill="#dfe6fb" stroke={INK} strokeWidth={4} /><ellipse cx={40} cy={-34} rx={80} ry={52} fill="#dfe6fb" stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={6} rx={146} ry={36} fill="#dfe6fb" /></g>; })}
      {/* trail */}
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={cx - 260 - i * 70 - ((k * sp) % 70)} cy={cy + 70 + Math.sin(f * 0.05 - i) * 10} r={20 - i * 3} fill="#fff" opacity={0.5 - i * 0.09} />)}
      {/* plane */}
      <g transform={`translate(${cx},${cy + 80}) rotate(${Math.sin(f * 0.05) * 3})`}>
        <path d="M-230,0 Q-240,-40 -170,-44 L170,-40 Q250,-30 260,0 Q250,30 170,34 L-170,34 Q-240,34 -230,0 Z" fill="#f4f6fb" stroke={INK} strokeWidth={6} />
        <path d="M-40,10 L-120,120 L-60,120 L60,14 Z" fill={FL.cols[0]} stroke={INK} strokeWidth={5} /><path d="M-190,-40 L-240,-130 L-195,-130 L-130,-42 Z" fill={FL.cols[1]} stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-100 + i * 50} cy={-8} r={12} fill="#9fd3ff" stroke={INK} strokeWidth={3} />)}
        <path d="M200,-26 Q238,-20 246,-4 L206,-4 Z" fill="#9fd3ff" stroke={INK} strokeWidth={3} />
      </g>
    </svg>
    <Char a={{c: FL.c, x: cx + 20, y: cy - 40 - Math.abs(Math.sin(f * 0.12)) * 14, r: 100, e: stage >= 1 ? 'proud' : 'happy', look: 1}} f={f} ex={{acc: FL.acc, rot: Math.sin(f * 0.1) * 6}} />{FL.gift !== 0 && <Img src={staticFile(GIFT)} style={{position: 'absolute', left: cx + 120, top: cy - 70 + Math.sin(f * 0.11) * 6, width: 110, height: 110, transform: `rotate(${Math.sin(f * 0.07) * 8}deg)`}} />}
    {/* route HUD */}
    <div style={{position: 'absolute', right: 40, top: 36, padding: '14px 26px', borderRadius: 18, background: 'rgba(20,16,36,.88)', border: '3px solid rgba(255,255,255,.18)', transform: `translateY(${(1 - eOut(k / 20)) * -120}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, fontFamily: 'Lilita', fontSize: 40, color: '#fff'}}><FlagDot c={FL.c} s={44} />{FL.a}<span style={{color: '#ffd166'}}>✈</span>{FL.b}<FlagDot c={HOST} s={44} /></div>
      <div style={{position: 'relative', height: 14, marginTop: 12, borderRadius: 7, background: 'rgba(255,255,255,.15)'}}><div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${prog * 100}%`, borderRadius: 7, background: 'linear-gradient(90deg,#0038A8,#CE1126,#F1BF00)'}} /></div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 26, color: '#7ef0b0', marginTop: 6}}>{Math.round(prog * FL.km).toLocaleString('es-ES')} / {FL.km.toLocaleString('es-ES')} KM</div>
    </div>
    <div style={{position: 'absolute', left: 40, bottom: 40, padding: '12px 26px', borderRadius: 14, background: 'rgba(20,16,36,.85)', fontFamily: 'Lilita', fontSize: 40, color: '#ffd166', letterSpacing: 2, transform: `translateY(${(1 - eOut(k / 20)) * 80}px)`}}>{FL.label}</div>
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

const Stamp: React.FC<{k: number}> = ({k}) => <div style={{position: 'absolute', right: 50, top: 40, transform: `rotate(6deg) scale(${back((k - 10) / 14)})`, padding: '8px 22px', border: `6px solid #2a9d8f`, borderRadius: 14, fontFamily: 'Lilita', fontSize: 44, color: '#2a9d8f', background: 'rgba(255,255,255,.75)'}}>{CFG.fact || '✔ REAL FACT'}</div>;
const Pop: React.FC<{k: number; t0: number; x: number; y: number; children: any; r?: number}> = ({k, t0, x, y, children, r = 0}) => <g transform={`translate(${x},${y}) scale(${back((k - t0) / 16)}) rotate(${r})`}>{children}</g>;
const Num: React.FC<{k: number; t0: number; to: number; dur?: number}> = ({k, t0, to, dur = 50}) => <>{Math.round(to * eOut((k - t0) / dur)).toLocaleString('es-ES')}</>;
const Cow: React.FC<{s?: number}> = ({s = 1}) => <g transform={`scale(${s})`}>
  {[-40, -16, 18, 42].map((lx, i) => <rect key={i} x={lx - 7} y={10} width={14} height={34} rx={5} fill="#f4f1ea" stroke={INK2} strokeWidth={4} />)}
  <ellipse rx={62} ry={34} fill="#f4f1ea" stroke={INK2} strokeWidth={5} /><ellipse cx={-14} cy={-8} rx={18} ry={12} fill="#3b2f24" /><ellipse cx={24} cy={10} rx={12} ry={9} fill="#3b2f24" />
  <g transform="translate(-62,-22)"><ellipse rx={24} ry={20} fill="#f4f1ea" stroke={INK2} strokeWidth={5} /><ellipse cx={-10} cy={8} rx={12} ry={9} fill="#f2b8b8" stroke={INK2} strokeWidth={3} /><circle cx={2} cy={-6} r={3.5} fill={INK2} /><path d="M10,-18 l12,-10 M-14,-18 l-8,-12" stroke={INK2} strokeWidth={4} strokeLinecap="round" /></g>
</g>;
const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p;
  let body: any = null; let amb: any = null;
  const img = p.img;
  const ov = (ch: any) => <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{ch}</svg>;
  const T = (x: number, y: number, t: string, sz: number, col: string = INK2, a: any = 'middle') => <text x={x} y={y} textAnchor={a} fontFamily="Lilita" fontSize={sz} fill={col}>{t}</text>;
  const card = (w: number, h: number, ch: any, fill = '#fffaf0') => <><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={fill} stroke={INK2} strokeWidth={6} />{ch}</>;
  const dir = s.i % 2 ? 1 : -1;
  let plate = {ox: 50, oy: 50}; let zs = [1.03, 1.11];
  if (img === 'fiesta') { plate = {ox: 78, oy: 14}; zs = [1.24, 1.34]; }
  if (img === 'fiesta') {
    amb = <><Jets f={f} k={k} y={300} every={300} /><Clouds f={f} n={4} y0={30} y1={110} sp={0.5} /></>;
    body = <>{ov(<Pop k={k} t0={60} x={1430} y={430}>{card(560, 230, <>{T(0, -20, '12 DE OCTUBRE', 70, '#AA151B')}{T(0, 60, 'FIESTA NACIONAL', 50)}</>)}</Pop>)}<Peek c="ES" f={f} k={k} x={300} e="laugh" /></>;
  } else if (img === 'tortilla') {
    amb = <><SteamPuffs f={f} x={720} y={600} k={1} s={1} /><Motes f={f} n={18} col="#fff2c0" y0={150} y1={800} /></>;
    body = <><Big x={1500} y={330} k={k} t0={40} size={150} color="#e0a83a">1817</Big><Big x={1500} y={480} k={k} t0={70} size={60} color="#7a3b1f">NAVARRA</Big><Peek c="ES" f={f} k={k} x={1750} e="proud" /></>;
  } else if (img === 'paella') {
    amb = <><Fire f={f} x={545} y={900} k={1} /><SteamPuffs f={f} x={545} y={760} k={1.2} s={1.2} /><Birds f={f} period={300} y={160} /></>;
    body = <>{ov(<Pop k={k} t0={50} x={1440} y={330}>{card(620, 220, <>{T(0, -10, 'PAELLA = SARTÉN', 64, '#c1121f')}{T(0, 60, '(EN VALENCIANO)', 40)}</>)}</Pop>)}<Peek c="ES" f={f} k={k} x={1700} e="happy" /></>;
  } else if (img === 'jamon') {
    amb = <><Falling f={f} n={24} cols={['#d9902a', '#b5793d', '#e8b23a']} sp={1.2} /><Clouds f={f} n={3} y0={40} y1={140} sp={0.4} /></>;
    body = <>{ov(<Pop k={k} t0={60} x={1250} y={300}>{card(560, 190, <>{T(0, 0, 'MONTANERA', 76, '#7a3b1f')}{T(0, 60, 'OTOÑO + INVIERNO', 40)}</>)}</Pop>)}</>;
  } else if (img === 'olivo') {
    amb = <><Birds f={f} period={260} y={170} /><Motes f={f} n={22} col="#fff3b0" y0={300} y1={1000} /></>;
    body = <><Big x={1240} y={300} k={k} t0={30} size={110} color="#4e6b1f">N.º 1 DEL MUNDO</Big><Big x={1240} y={430} k={k} t0={55} size={56} color="#3b2f24">ACEITE DE OLIVA</Big></>;
  } else if (img === 'reloj') {
    const ang = Math.min(1, k / 80) * 30;
    amb = <><Stars f={f} n={30} h={200} /><Motes f={f} n={20} col="#ffd27a" y0={500} y1={1000} /></>;
    body = <>{ov(<>
      <Pop k={k} t0={30} x={1450} y={330}>{card(620, 280, <>{T(0, -60, '1940', 90, '#c1121f')}{T(0, 20, '+1 HORA', 64)}{T(0, 95, 'HORA DE EUROPA CENTRAL', 36, '#1d4e89')}</>)}</Pop>
      <Pop k={k} t0={80} x={1220} y={760}><g>{[['PT', -230], ['UK', 0], ['ES', 230]].map(([c, x]) => <g key={c as string} transform={`translate(${x},0)`}><rect x={-100} y={-70} width={200} height={140} rx={16} fill="#1b1430" stroke={INK2} strokeWidth={4} /><text y={20} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill={c === 'ES' ? '#ffd166' : '#7ef0b0'}>{c === 'ES' ? '22:00' : '21:00'}</text><text y={56} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={24} fill="#cfd3ff">{c === 'ES' ? 'ESPAÑA' : c === 'PT' ? 'PORTUGAL' : 'REINO UNIDO'}</text></g>)}</g></Pop>
      <Pop k={k} t0={14} x={330} y={330}><circle r={110} fill="#fffaf0" stroke={INK2} strokeWidth={8} />{Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-98} x2={0} y2={-84} stroke={INK2} strokeWidth={5} transform={`rotate(${i * 30})`} />)}<line x1={0} y1={0} x2={0} y2={-55} stroke={INK2} strokeWidth={9} strokeLinecap="round" transform={`rotate(${300 + ang})`} /><line x1={0} y1={0} x2={0} y2={-84} stroke="#c1121f" strokeWidth={5} strokeLinecap="round" transform={`rotate(${f * 6})`} /><circle r={9} fill={INK2} /></Pop>
    </>)}<Peek c="ES" f={f} k={k} x={240} e="shock" /></>;
  } else if (img === 'raya') {
    amb = <><Sparkle f={f} x0={500} x1={1500} y0={760} y1={980} /><Birds f={f} period={280} y={180} /><Clouds f={f} n={3} y0={40} y1={140} sp={0.4} /></>;
    body = <>{ov(<><FlagPole c="PT" x={240} y={300} w={190} f={f} /><FlagPole c="ES" x={1500} y={300} w={190} f={f} /></>)}<Big x={1300} y={680} k={k} t0={60} size={100} color="#c1121f">1.214 KM</Big><Big x={1300} y={800} k={k} t0={90} size={64} color="#1d4e89">DESDE 1297</Big></>;
  } else if (img === 'turistas') {
    const bar = (x: number, v: number, c: string, lab: string, col: string) => { const h = 360 * v * eOut((k - 20) / 60); return <g><rect x={x - 100} y={960 - h} width={200} height={h} rx={14} fill={col} stroke={INK2} strokeWidth={6} opacity={0.95} /><g transform={`translate(${x - 55},${880 - h - 150})`}><Flag c={c} w={110} h={74} /></g><rect x={x - 55} y={880 - h - 150} width={110} height={74} fill="none" stroke={INK2} strokeWidth={4} />{T(x, 945 - h - 15, lab, 60, '#fff')}</g>; };
    amb = <><Clouds f={f} n={3} y0={30} y1={120} sp={0.5} /><Birds f={f} period={300} y={220} /></>;
    body = <>{ov(<><rect x={640} y={430} width={640} height={560} rx={24} fill="rgba(20,16,36,.62)" />{bar(820, 1, 'FR', '100 M', '#4f7cc9')}{bar(1100, 0.94, 'ES', '94 M', '#e8a33a')}<Pop k={k} t0={80} x={960} y={300}>{card(420, 130, T(0, 20, 'N.º 1 vs N.º 2', 54, '#c1121f'))}</Pop></>)}<Peek c="FR" f={f} k={k} x={300} e="smug" /></>;
  } else if (img === 'arroz') {
    amb = <><Sparkle f={f} x0={0} x1={1920} y0={620} y1={1050} n={24} /><Birds f={f} period={260} y={150} /><Clouds f={f} n={3} y0={30} y1={110} sp={0.4} /></>;
    body = <>{ov(<><Pop k={k} t0={50} x={1180} y={320}><g><g transform="translate(-120,-80)"><Flag c="IT" w={240} h={160} /></g><rect x={-120} y={-80} width={240} height={160} fill="none" stroke={INK2} strokeWidth={5} /><g transform="translate(0,140)"><rect x={-110} y={-50} width={220} height={74} rx={14} fill="#fffaf0" stroke={INK2} strokeWidth={4} />{T(0, 8, 'N.º 1', 60, '#2a9d8f')}</g></g></Pop>
      <Pop k={k} t0={70} x={1500} y={360}><g transform="scale(0.8)"><g transform="translate(-120,-80)"><Flag c="ES" w={240} h={160} /></g><rect x={-120} y={-80} width={240} height={160} fill="none" stroke={INK2} strokeWidth={5} /><g transform="translate(0,140)"><rect x={-110} y={-50} width={220} height={74} rx={14} fill="#fffaf0" stroke={INK2} strokeWidth={4} />{T(0, 8, 'N.º 2', 60, '#c1121f')}</g></g></Pop></>)}<Peek c="IT" f={f} k={k} x={1720} e="smug" /></>;
  } else if (img === 'britanicos') {
    amb = <><Sparkle f={f} x0={900} x1={1920} y0={330} y1={520} n={20} /><Birds f={f} period={240} y={190} col="#f4f4f4" /><Clouds f={f} n={3} y0={30} y1={110} sp={0.4} /></>;
    body = <>{ov(<Pop k={k} t0={40} x={1380} y={300}>{card(640, 220, <>{T(0, -10, '+18 MILLONES', 76, '#1d4e89')}{T(0, 60, 'DE BRITÁNICOS EN 2024', 40)}</>)}</Pop>)}<Peek c="UK" f={f} k={k} x={360} e="happy" /></>;
  } else if (img === 'abendbrot') {
    amb = <><Motes f={f} n={26} col="#ffe7a8" y0={100} y1={900} /></>;
    body = <>{ov(<Pop k={k} t0={40} x={1340} y={330}><g>{[['DE', -210, '18:00', '#7ef0b0'], ['ES', 210, '22:00', '#ffd166']].map(([c, x, t, col]) => <g key={c as string} transform={`translate(${x},0)`}><rect x={-180} y={-110} width={360} height={220} rx={20} fill="#1b1430" stroke={INK2} strokeWidth={5} /><g transform="translate(-40,-90)"><Flag c={c as string} w={80} h={52} /></g><text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={90} fill={col as string}>{t}</text></g>)}</g></Pop>)}<Big x={1340} y={560} k={k} t0={70} size={80} color="#fff">HORA DE CENAR</Big></>;
  } else if (img === 'andorra') {
    amb = <><Clouds f={f} n={4} y0={30} y1={160} sp={0.35} /><Birds f={f} period={320} y={230} /></>;
    body = <>{ov(<><FlagPole c="FR" x={1330} y={380} w={200} f={f} /><FlagPole c="ES" x={1620} y={380} w={200} f={f} /><Pop k={k} t0={50} x={1430} y={900}><rect x={-260} y={-40} width={520} height={110} rx={14} fill="#fffaf0" stroke={INK2} strokeWidth={4} />{T(0, 0, 'PRESIDENTE DE FRANCIA', 36, '#1d4e89')}{T(0, 50, '+ OBISPO DE URGELL', 36, '#AA151B')}</Pop></>)}<Big x={1400} y={250} k={k} t0={20} size={86} color="#0018A8">2 JEFES DE ESTADO</Big><Peek c="AD" f={f} k={k} x={520} e="scared" /></>;
  } else if (img === 'hablantes') {
    amb = <><PapelPicado f={f} y={-10} /><Motes f={f} n={14} col="#fff2b0" y0={200} y1={900} /></>;
    body = <>{ov(<g>
      <rect x={30} y={600} width={900} height={380} rx={20} fill="rgba(255,250,240,.88)" stroke={INK2} strokeWidth={5} />
      {Array.from({length: 13}, (_, i) => <Pop key={i} k={k} t0={6 + i * 3} x={100 + i * 64} y={760}><g><circle r={28} fill="#006847" stroke={INK2} strokeWidth={3} /><circle r={19} fill="#fff" /><circle r={9} fill="#ce1126" /></g></Pop>)}
      {Array.from({length: 5}, (_, i) => <Pop key={i} k={k} t0={50 + i * 4} x={100 + i * 64} y={900}><g><circle r={28} fill="#F1BF00" stroke={INK2} strokeWidth={3} /><circle r={11} fill="#AA151B" /></g></Pop>)}
      {T(70, 700, 'MÉXICO: +130 M', 48, '#006847', 'start')}{T(440, 915, 'ESPAÑA: ~49 M', 48, '#AA151B', 'start')}
      <Pop k={k} t0={40} x={1450} y={330}>{card(520, 200, <>{T(0, -4, '×3', 110, '#006847')}{T(0, 70, 'CASI TRES VECES', 40)}</>)}</Pop></g>)}<Peek c="MX" f={f} k={k} x={1720} e="laugh" /></>;
  } else if (img === 'columbus') {
    amb = <><Falling f={f} n={40} cols={['#B22234', '#ffffff', '#3C3B6E', '#ffd166']} sp={2.2} /></>;
    body = <>{ov(<Pop k={k} t0={20} x={1450} y={330}><g transform="rotate(-3)"><rect x={-230} y={-170} width={460} height={340} rx={18} fill="#fff" stroke={INK2} strokeWidth={6} /><rect x={-230} y={-170} width={460} height={86} rx={18} fill="#c1121f" stroke={INK2} strokeWidth={6} />{T(0, -110, 'OCTUBRE', 50, '#fff')}{T(0, 40, '2.º LUNES', 66, INK2)}{T(0, 115, 'DESDE 1937', 42, '#1d4e89')}</g></Pop>)}<Peek c="US" f={f} k={k} x={400} e="laugh" /></>;
  } else if (img === 'coria') {
    amb = <><Falling f={f} n={30} cols={['#ffc4d6', '#ffb0c8', '#fff0f5']} sp={1.0} /><Sparkle f={f} x0={0} x1={600} y0={760} y1={1060} n={12} /></>;
    body = <>{ov(<Pop k={k} t0={40} x={1460} y={330}>{card(540, 220, <>{T(0, -10, '~700', 100, '#BC002D')}{T(0, 70, 'SE APELLIDAN «JAPÓN»', 38)}</>)}</Pop>)}<Big x={1460} y={560} k={k} t0={80} size={90} color="#1d4e89">1614</Big><Peek c="JP" f={f} k={k} x={1760} e="happy" /></>;
  } else if (img === 'estrecho') {
    const u = eOut((k - 30) / 60);
    amb = <><Sparkle f={f} x0={0} x1={1800} y0={400} y1={700} n={26} /><Birds f={f} period={220} y={160} col="#f4f4f4" /><Clouds f={f} n={3} y0={30} y1={110} sp={0.45} /></>;
    body = <>{ov(<><line x1={700} y1={760} x2={700 + 0 * u} y2={760 - 330 * u} stroke="#fff" strokeWidth={10} strokeDasharray="28 18" strokeLinecap="round" /><circle cx={700} cy={760} r={14} fill="#AA151B" stroke="#fff" strokeWidth={4} /><circle cx={700} cy={430} r={14 * u} fill="#006233" stroke="#fff" strokeWidth={4} /></>)}<Big x={960} y={600} k={k} t0={60} size={110} color="#fff">14 KM</Big><Big x={1400} y={820} k={k} t0={90} size={70} color="#ffd166">MUNDIAL 2030</Big></>;
  } else if (img === 'idioma') {
    amb = <><Motes f={f} n={30} col="#ffe7a8" y0={100} y1={1000} /></>;
    body = <>{ov(<>{Array.from({length: 16}, (_, i) => { const a = i * 0.39 * 1 + f * 0.012, rr = 230 + (i % 3) * 26; return <g key={i} transform={`translate(${990 + Math.cos(a) * rr},${700 + Math.sin(a) * rr * 0.55}) scale(${eOut((k - i * 2) / 20)})`}><rect x={-30} y={-20} width={60} height={40} rx={12} fill="#fff" stroke={INK2} strokeWidth={3} /><text y={10} textAnchor="middle" fontFamily="Lilita" fontSize={24} fill="#AA151B">¡Ñ!</text></g>; })}</>)}<Big x={1450} y={300} k={k} t0={30} size={130} color="#AA151B"><Num k={k} t0={30} to={635} dur={50} /> M</Big><Big x={1450} y={450} k={k} t0={60} size={56} color="#fff">HABLAN ESPAÑOL</Big></>;
  } else if (img === 'filipinas') {
    amb = <><Clouds f={f} n={4} y0={30} y1={150} sp={0.5} /><Birds f={f} period={260} y={220} /><Sparkle f={f} x0={900} x1={1920} y0={420} y1={760} n={20} /></>;
    body = <>{ov(<Pop k={k} t0={40} x={1450} y={330}>{card(620, 300, <>{T(0, -80, 'FELIPE', 90, '#0038A8')}{T(0, 10, '→ FILIPINAS', 70, '#CE1126')}{T(0, 100, '1543', 60, INK2)}</>)}</Pop>)}<Peek c="PH" f={f} k={k} x={1700} e="proud" /></>;
  } else if (img === 'palabras') {
    const W2: [string, string][] = [['MESA', 'MESA'], ['SILLA', 'SILYA'], ['CUCHARA', 'KUTSARA'], ['TENEDOR', 'TINIDOR'], ['LAS DOS', 'ALAS DOS']];
    amb = <><Motes f={f} n={20} col="#ffe7a8" y0={100} y1={1000} /></>;
    body = <>{ov(<>{W2.map(([es, tl], i) => <Pop key={i} k={k} t0={10 + i * 14} x={900} y={290 + i * 135}><g><rect x={-620} y={-52} width={500} height={104} rx={18} fill="#fff3b0" stroke={INK2} strokeWidth={5} />{T(-370, 22, es, 58, '#AA151B')}<path d="M-100,0 L100,0 M72,-24 L100,0 L72,24" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" /><path d="M-100,0 L100,0 M72,-24 L100,0 L72,24" stroke={INK2} strokeWidth={6} fill="none" strokeLinecap="round" /><rect x={120} y={-52} width={500} height={104} rx={18} fill="#d6e6ff" stroke={INK2} strokeWidth={5} />{T(370, 22, tl, 58, '#0038A8')}</g></Pop>)}</>)}<Peek c="PH" f={f} k={k} x={1790} e="laugh" /></>;
  } else if (img === 'baler') {
    amb = <><Birds f={f} period={300} y={200} /><Motes f={f} n={18} col="#fff2b0" y0={300} y1={1000} /></>;
    body = <><Big x={420} y={380} k={k} t0={40} size={150} color="#AA151B"><Num k={k} t0={40} to={337} dur={60} /></Big><Big x={420} y={520} k={k} t0={60} size={64} color="#fff">DÍAS</Big><Big x={1380} y={860} k={k} t0={90} size={50} color="#ffd166">30 JUNIO: DÍA DE LA AMISTAD</Big></>;
  } else if (img === 'redes') {
    amb = <><Motes f={f} n={30} col="#9fd3ff" y0={0} y1={1080} sz={5} up={0.8} /></>;
    body = <>{ov(<>
      <Pop k={k} t0={6} x={620} y={560}><g><rect x={-200} y={-380} width={400} height={760} rx={50} fill="#1b1430" stroke={INK2} strokeWidth={8} /><rect x={-176} y={-330} width={352} height={640} rx={20} fill="#fffaf0" /><rect x={-150} y={-280} width={300} height={260} rx={14} fill="#cfe7f5" /><circle cx={0} cy={-200} r={50} fill="#F1BF00" stroke={INK2} strokeWidth={4} /><circle cx={0} cy={-200} r={22} fill="#AA151B" />{T(0, 60, '¡NADIE FUE!', 40, '#c1121f')}{T(0, 150, `♥ ${Math.round(12 + k * 7.3).toLocaleString('es-ES')}`, 40, '#ef476f')}</g></Pop>
      {Array.from({length: 16}, (_, i) => { const u = ((k * 0.012 + hash(i)) % 1); return <text key={i} x={700 + Math.sin(i * 3 + f * 0.03) * 160 + i * 6} y={900 - u * 800} fontFamily="Lilita" fontSize={50 + hash(i * 3) * 30} fill={['#ef476f', '#118ab2', '#ffd166'][i % 3]} opacity={1 - u} textAnchor="middle" stroke={INK2} strokeWidth={2}>{['♥', '★', '↻'][i % 3]}</text>; })}
    </>)}<Big x={1450} y={420} k={k} t0={30} size={120} color="#0038A8">+3 H/DÍA</Big><Big x={1450} y={560} k={k} t0={60} size={56} color="#fff">EN REDES SOCIALES</Big><Peek c="PH" f={f} k={k} x={1750} e="laugh" /></>;
  }
  if (!amb && p.amb) amb = <AmbFx t={p.amb} f={f} />;
  if (p.gifts) amb = <>{amb}<GiftPile f={f} n={p.gifts} k={k - 20} x={p.gx} y={p.gy} s={p.gs || 1} /></>;
  if (p.big || p.num) body = <>{(p.big || p.num) && <Big x={p.bx || 1380} y={p.by || 330} k={k} t0={30} size={p.bs || 130} color={p.bc || '#ffd166'}>{p.num ? <>{p.pre || ''}<Num k={k} t0={30} to={p.num} dur={60} />{p.suf || ''}</> : p.big}</Big>}
    {p.sub && <Big x={p.bx || 1380} y={(p.by || 330) + (p.bs || 130) * 0.62 + 36} k={k} t0={58} size={p.ss || 58} color="#ffffff" rot={2}>{p.sub}</Big>}
    {p.peek && <Peek c={p.peek} f={f} k={k} x={p.px || ((p.bx || 1380) > 960 ? 300 : 1640)} e={p.pe || 'happy'} />}
    {p.flags && ov(<>{(p.flags as string[]).map((c, i) => <FlagPole key={c + i} c={c} x={(p.fx || 1180) + i * 260} y={p.fy || 520} w={190} f={f + i * 9} />)}</>)}</>;
  const src = img === 'palabras' ? 'bg/palabras.jpg' : img === 'baler' ? 'bg/baler.jpg' : img === 'redes' ? 'bg/redes.jpg' : `bg/${img}.jpg`;
  return <AbsoluteFill style={{background: '#1b1430', overflow: 'hidden'}}>
    {(() => { const h = d; const B = false; const kk = B ? k - h : k, dd = B ? d - h : h; const uu = eIO(kk / Math.max(1, dd)); const z = B ? lerp(zs[1] + 0.1, zs[1] + 0.18, uu) * (1 + 0.04 * (1 - eOut(kk / 10))) : lerp(zs[0], zs[1], uu); const ox = (B ? (dir > 0 ? 34 : 66) : plate.ox) * 19.2, oy = (B ? 42 : plate.oy) * 10.8; const [tx, ty] = fitT(ox, oy, z, dir * (B ? -1 : 1) * lerp(-30, 30, uu), 0); CUTT.t = `translate(${tx}px,${ty}px) scale(${z})`; CUTT.o = `${ox}px ${oy}px`; return null; })()}
    <AbsoluteFill style={{transform: CUTT.t, transformOrigin: CUTT.o}}>
      <Img src={staticFile(src)} style={{width: W, height: H}} />
      {amb}
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,8,20,.28) 0%, rgba(10,8,20,0) 26%, rgba(10,8,20,0) 78%, rgba(10,8,20,.32) 100%)'}} />
    {body}
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 74, background: 'rgba(59,47,36,.92)', transform: `translateY(${(1 - eOut(k / 18)) * 80}px)`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 38, color: '#f6e7c1', letterSpacing: 2}}>{p.label}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: '#ffd166', letterSpacing: 2}}>{p.year}</div>
    </div>
    {!p.nostamp && <Stamp k={k} />}
  </AbsoluteFill>;
};


// ---------------------------------------------------------------- the giant card
const NOTES: [string, string, number, number, number, string][] = CFG.notes;
const BigCardScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const open = eOut(k / 30);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2a2350'}}>
    <Img src={staticFile(BGS.party)} style={{position: 'absolute', width: W, height: H, filter: 'blur(6px) brightness(1.12)', transform: `scale(${1.08 + k * 0.0002})`}} />
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      {Array.from({length: 14}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={(hash(i * 5) * H - f * (1 + hash(i))) % H + (f * (1 + hash(i)) > hash(i * 5) * H ? H : 0)} r={30 + hash(i) * 40} fill={['#ffd166', '#ef476f', '#06d6a0', '#118ab2'][i % 4]} opacity={0.45} />)}
      <g transform={`translate(960,${lerp(1300, 640, open)}) rotate(${lerp(10, -1.5, open)})`}>
        <rect x={-860} y={-330} width={1720} height={690} rx={60} fill="#fffdf6" stroke={INK} strokeWidth={10} />
        <text y={-222} textAnchor="middle" fontFamily="Lilita" fontSize={84} fill="#c1121f" stroke={INK} strokeWidth={4} paintOrder="stroke">{CFG.bigTitle}</text>
      </g>
    </svg>
    {[CFG.surprise, ...CROWD].map((c, i) => <div key={c} style={{position: 'absolute', left: 960 - ((CROWD.length + 1) * 135) / 2 + 45 + i * 135 - 22, top: lerp(1200, 205, eOut((k - 10 - i * 3) / 26)) + Math.sin(f * 0.1 + i) * 6 - 22, width: 88, height: 88}}><Ball c={c} r={40} e="laugh" t={f + i * 7} look={0} blinkSeed={i} rot={Math.sin(f * 0.08 + i) * 8} /></div>)}
    {NOTES.map(([c, txt, x, y, rot, col], i) => { const u = eOut((k - 30 - i * 7) / 14); const yy = y - 640 + lerp(1300, 640, open); return <div key={c} style={{position: 'absolute', left: x, top: yy, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${u})`, display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Fredoka, NoteEL, NoteJP', fontWeight: 700, fontSize: 40, color: col, whiteSpace: 'nowrap'}}><FlagDot c={c} s={36} />{txt}</div>; })}
    {(() => { const ln = LINES.find((l) => l.start >= s.start && l.start < s.end && l.spk === HOST); const t0 = ln ? ln.start - s.start - 30 : 120; const u = back((k - t0) / 18); const yy = 725 - 640 + lerp(1300, 640, open); return <div style={{position: 'absolute', left: 960, top: yy, transform: `translate(-50%,-50%) rotate(-3deg) scale(${u * 1.0})`, display: 'flex', alignItems: 'center', gap: 16, padding: '10px 30px', background: '#fff3b0', border: `5px solid ${INK}`, borderRadius: 20, fontFamily: 'Lilita', fontSize: 66, color: '#1d4e89'}}><FlagDot c={CFG.surprise} s={60} />{CFG.thanks}</div>; })()}
  </AbsoluteFill>;
};

const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#15112b'}}><Img src={staticFile(BGS.night)} style={{position: 'absolute', width: W, height: H, filter: 'blur(7px)', transform: `scale(${1.1 + k * 0.0002})`}} /><AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(40,28,90,.35), rgba(15,10,40,.78))'}} /><Motes f={f} n={26} col="#ffd27a" y0={100} y1={1000} sz={5} up={0.5} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', transform: `scale(${back(k / 14)})`, fontFamily: 'Lilita', fontSize: 108, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: '4px #1b1430', textShadow: '0 8px 0 #1b1430'}}>{CFG.q1}<br />{CFG.q2}</div>
    {(CFG.qballs as string[]).map((c, i) => <Char key={c} a={{c, x: 260 + i * 200, y: 880 + (i % 2) * 24 + (1 - eOut((k - i * 3) / 16)) * 300, r: 78, e: 'laugh', look: i < 4 ? 1 : -1}} f={f + i * 13} ex={{acc: ACC[c]}} />)}
  </AbsoluteFill>;
};


// ---------------------------------------------------------------- v3: cold-open hook (empty party, slam text, "12 HORAS ANTES")
const HookScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  // v2 cold open: ONE continuous night shot (slow dolly toward the host alone beside the empty tree), then VHS rewind over the day set
  const k = f - s.start, d = s.end - s.start, le = s.p.lineEnd - s.start as number;
  const t2 = d - 62; const bump = clamp((k - t2) / 6);
  const slam = (t: number) => k < t ? 0 : back((k - t) / 12);
  const hx = TREE[0] - 330, hy = TREE[1] + 40;
  const u = eIO(clamp(k / Math.max(1, t2)));
  const ox = lerp(960, (hx + TREE[0]) / 2, u), oy = lerp(600, TREE[1] - 160, u), z = lerp(1.02, 1.42, u);
  const [tx, ty] = fitT(ox, oy, z, lerp(0, 960 - ox, u), lerp(0, 560 - oy, u));
  const clockTxt = (CFG.hookClock || s.p.clock || '21:00') as string;
  const tA = Math.round(le * 0.18), tB = Math.round(le * 0.5), tC = le + 6;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b0a18'}}>
    <AbsoluteFill style={{transform: `translate(${tx}px,${ty}px) scale(${z})`, transformOrigin: `${ox}px ${oy}px`}}>
      <Img src={staticFile(BGS.night)} style={{position: 'absolute', width: W, height: H}} />
      <Stars f={f} n={40} h={230} />
      {FIRE.night[2] > 0 && <Fire f={f} x={FIRE.night[0]} y={FIRE.night[1]} k={0.35} />}
      <Candles f={f} on={1} />
      <TreeLights f={f} />
      <SkyFx f={f} night={1} />
      {CFG.season === 'summer' && <Fireflies f={f} n={16} />}
      {CFG.season !== 'summer' && <HearthGlow f={f} x={FIRE.night[0]} y={FIRE.night[1]} />}
      <Motes f={f} n={26} col="#ffd27a" y0={300} y1={1000} sz={4} up={0.35} />
      <Char a={{c: HOST, x: hx, y: hy + Math.sin(k * 0.05) * 3, r: 120, e: k > tB ? 'cry' : 'sad', look: 1.1, lookY: 0.3}} f={f} ex={{acc: [...HACC, PHAT], rot: Math.sin(k * 0.04) * 3}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 60%, rgba(0,0,0,0) 40%, rgba(5,5,20,.45) 100%)'}} />
    <div style={{position: 'absolute', right: 40, top: 40, transform: `scale(${slam(tA)})`, transformOrigin: 'right top', display: 'flex', alignItems: 'center', gap: 16, padding: '10px 28px', borderRadius: 22, background: 'rgba(20,16,36,.9)', border: '5px solid #ffd166', fontFamily: 'Lilita', fontSize: 72, color: '#fffaf0'}}>
      <svg width={64} height={64} viewBox="-32 -32 64 64"><circle r={28} fill="#fffaf0" stroke="#ffd166" strokeWidth={5} /><line x1={0} y1={0} x2={0} y2={-14} stroke="#1b1430" strokeWidth={5} strokeLinecap="round" transform={`rotate(${-30 + k * 0.2})`} /><line x1={0} y1={0} x2={0} y2={-22} stroke="#e63946" strokeWidth={3} strokeLinecap="round" transform={`rotate(${k * 6})`} /></svg>
      <span>{clockTxt}</span></div>
    <div style={{position: 'absolute', left: 90, top: 330, display: 'flex', transform: `scale(${slam(tB)}) rotate(-4deg)`, transformOrigin: 'left center'}}>
      <div style={{padding: '6px 40px', border: '10px solid #e63946', borderRadius: 22, fontFamily: 'Lilita', fontSize: 140, color: '#e63946', background: 'rgba(255,255,255,.94)', boxShadow: '0 14px 0 rgba(0,0,0,.35)'}}>{CFG.hookA}</div></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', opacity: clamp((k - tC) / 10), transform: `translateY(${(1 - eOut((k - tC) / 14)) * 30}px)`, fontFamily: 'Lilita', fontSize: 84, color: '#ffd166', WebkitTextStroke: '5px #1b1430', textShadow: '0 8px 0 #1b1430'}}>{CFG.hookC}</div>
    {bump > 0 && <AbsoluteFill style={{opacity: bump, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateX(${Math.sin(k * 1.7) * 14}px) scale(${1.08 - clamp((k - t2) / 62) * 0.06})`, filter: 'saturate(0.75) contrast(1.1) hue-rotate(-8deg)'}}><Img src={staticFile(BGS.day)} style={{width: W, height: H}} /><Clouds f={-f * 6} n={5} y0={20} y1={120} sp={0.45} op={0.88} /><TreeLights f={f} on={0.3} /></AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,30,80,.28), rgba(20,30,80,.18))', mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{background: 'repeating-linear-gradient(180deg, rgba(255,255,255,.06) 0 2px, rgba(0,0,0,0) 2px 5px)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: ((k * 23) % 1300) - 120, height: 70, background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,.22), rgba(255,255,255,0))', transform: `translateX(${Math.sin(k) * 20}px)`}} />
      {Array.from({length: 9}, (_, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: ((i * 137 + (k - t2) * 38) % 1180) - 60, height: 6 + (i % 3) * 5, background: 'rgba(255,255,255,.14)'}} />)}
      <div style={{position: 'absolute', left: 60, top: 50, fontFamily: 'Lilita', fontSize: 70, color: '#fffaf0', WebkitTextStroke: '4px #1b1430', opacity: (Math.floor(k / 8) % 2) ? 1 : 0.45}}>{CFG.rewind || '◀◀ REWIND'}</div>
      <svg width={180} height={180} viewBox="-90 -90 180 180" style={{transform: `scale(${back((k - t2) / 10)})`}}><circle r={80} fill="#fffaf0" stroke="#ffd166" strokeWidth={10} />{Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-70} x2={0} y2={-58} stroke="#1b1430" strokeWidth={5} transform={`rotate(${i * 30})`} />)}<line x1={0} y1={0} x2={0} y2={-40} stroke="#1b1430" strokeWidth={9} strokeLinecap="round" transform={`rotate(${-(k - t2) * 14})`} /><line x1={0} y1={0} x2={0} y2={-62} stroke="#e63946" strokeWidth={5} strokeLinecap="round" transform={`rotate(${-(k - t2) * 40})`} /><circle r={7} fill="#1b1430" /></svg>
      <div style={{fontFamily: 'Lilita', fontSize: 104, color: '#ffd166', letterSpacing: 3, WebkitTextStroke: '5px #1b1430', textShadow: '0 8px 0 #1b1430', transform: `scale(${back((k - t2 - 3) / 10)})`}}>{CFG.hookD}</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- v3: arrival at the door (guest rolls up the path, host peeks out)
const DoorScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, G = s.p.guest as string;
  const [dx, dy] = CFG.doorPos || [960, 560];
  const st = sty(G); const u = eIO(clamp(k / (d * 0.62)));
  const gx = lerp(-180, dx - 170, u), gy = lerp(1010, dy + 300, u) - Math.abs(Math.sin(k * st.sp * 2.2)) * 26 * (1 - u);
  const peek = eOut(clamp((k - d * 0.55) / 22));
  const z = 1.0 + 0.12 * eIO(k / d);
  const glow = 0.55 + 0.25 * Math.sin(k * 0.12);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b0a18'}}>
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${dx}px ${dy + 120}px`}}>
      <Img src={staticFile(CFG.door)} style={{position: 'absolute', width: W, height: H}} />
      <Stars f={f} n={30} h={200} />
      {CFG.season !== 'summer' && <Snow f={f} n={70} sp={1.2} />}
      <Sparkle f={f} x0={dx - 300} x1={dx + 300} y0={dy - 260} y1={dy + 260} n={14} />
      <div style={{position: 'absolute', left: dx - 260, top: dy - 260, width: 520, height: 600, borderRadius: '50%', background: `radial-gradient(rgba(255,200,110,${glow * 0.55}), rgba(255,200,110,0) 65%)`, mixBlendMode: 'screen'}} />
      {peek > 0 && <Char a={{c: HOST, x: dx + 40, y: dy + 170 + (1 - peek) * 60, r: 80, e: 'shock', look: -1}} f={f} ex={{acc: CFG.hatSwap ? [PHAT] : [...HACC, PHAT]}} />}
      <Char a={{c: G, x: gx, y: gy, r: 105, e: 'happy', look: 1}} f={f} ex={{acc: ACC[G] || [], rot: (1 - u) * Math.sin(k * 0.3) * 8}} />
      <Img src={staticFile(CFG.doorItem || GIFT)} style={{position: 'absolute', left: gx + 50, top: gy - 70, width: 150, height: 150, transform: `rotate(${Math.sin(k * 0.2) * 6}deg) translateY(${-Math.abs(Math.sin(k * 0.15)) * 8}px)`}} />
    </AbsoluteFill>
    <Motes f={f} n={18} col="#ffd27a" y0={300} y1={1000} sz={4} up={0.35} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- h119: cold open - the pineapple disturbance
const DreamScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start; const L1 = LINES.find((l) => l.spk === HOST && l.start >= s.start)!; const t1 = L1.start - s.start - 10; const t2 = L1.end - s.start + 4;
  const z1 = eIO(k / t1), wake = back((k - t1) / 12), push = eIO((k - t2) / Math.max(1, d - t2)); const awake = k >= t1;
  const z = lerp(1.05, 1.16, z1) + 0.42 * eOut((k - t1) / 16) - 0.2 * push; const [tx, ty] = fitT(930, 760, z, 0, -40);
  const lightning = Math.max(0, 1 - Math.abs(k - t1 - 3) / 9) * 0.55; const pz = clamp(k / 26);
  const drop = clamp((k - t1 * 0.52) / 34); const fallY = lerp(-520, 0, drop * drop);
  const ph = clamp((t1 + 10 - k) / 16);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1230'}}>
    <AbsoluteFill style={{transform: `translate(${tx}px,${ty}px) scale(${z})`, transformOrigin: '930px 760px'}}>
      <Img src={staticFile(BGS.night)} style={{position: 'absolute', width: W, height: H}} /><Stars f={f} n={60} h={260} /><Fireflies f={f} n={18} />
      <Char a={{c: HOST, x: 930, y: 800, r: 125, e: awake ? (k < t2 + 40 ? 'shock' : 'sad') : 'calm', look: 0}} f={f} ex={{acc: ['nightcap'], still: !awake, rot: awake ? 0 : -12, sy: awake ? 1 + 0.16 * (1 - Math.min(1, Math.abs(1 - wake) * 6)) : 1 + Math.sin(k * 0.05) * 0.02}} />
      {!awake && <Zzz f={f} x={930} y={800} />}
      {awake && k < t2 + 30 && <svg style={{position: 'absolute', left: 930, top: 800, overflow: 'visible'}} width={10} height={10}>{Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 2 + 0.1, r0 = 190 + 26 * Math.sin(f * 0.5 + i), r1 = r0 + 46 + (i % 3) * 18; return <path key={i} d={`M${Math.cos(a) * r0},${Math.sin(a) * r0} L${Math.cos(a) * r1},${Math.sin(a) * r1}`} stroke="#ffd166" strokeWidth={9} strokeLinecap="round" opacity={clamp((t2 + 30 - k) / 20)} />; })}</svg>}
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,10,40,.42), rgba(8,10,40,.12))'}} />
    {ph > 0 && <div style={{position: 'absolute', left: 1130, top: 330, width: 620, height: 470, transform: `scale(${back(pz) * eIO(ph)}) rotate(${Math.sin(k * 0.04) * 1.5}deg)`, transformOrigin: '0% 90%'}}>
      <svg style={{position: 'absolute', left: -190, top: 0, overflow: 'visible'}} width={800} height={470}><path d="M190,235 C190,60 330,0 500,0 C690,0 810,70 810,235 C810,390 690,470 500,470 C400,470 330,450 280,420 L150,470 L215,370 C197,335 190,290 190,235 Z" fill="#fffdf4" stroke={INK} strokeWidth={10} strokeLinejoin="round" /></svg>
      <div style={{position: 'absolute', left: 60, top: 40, width: 500, height: 390, overflow: 'hidden', borderRadius: 60}}>
        <Spr n="pizza" x={250} y={250} w={330} rot={Math.sin(k * 0.03) * 4} />
        {[[-70, -30, 0], [60, -50, 9], [-10, 40, 18], [90, 44, 26], [-90, 56, 33]].map(([dx, dy, dl], i) => { const u = clamp((k - t1 * 0.5 - dl) / 24); return u <= 0 ? null : <svg key={i} style={{position: 'absolute', left: 250 + dx, top: 250 + dy + lerp(-420, 0, u * u), overflow: 'visible'}} width={10} height={10}><path d="M-34,14 Q-30,-26 0,-30 Q30,-26 34,14 Q0,34 -34,14 Z M-10,0 Q0,-12 10,0" fill="#ffe14d" stroke={INK} strokeWidth={6} strokeLinejoin="round" transform={`rotate(${i * 50 + (1 - u) * 200}) scale(${1 + (u >= 1 ? Math.max(0, 0.25 - (k - t1 * 0.5 - dl - 24) * 0.02) : 0)})`} /></svg>; })}
      </div></div>}
    <div style={{position: 'absolute', right: 50, top: 40, padding: '10px 26px', borderRadius: 18, background: 'rgba(20,16,36,.88)', border: '3px solid rgba(255,255,255,.18)', fontFamily: 'Lilita', fontSize: 50, color: '#ff6b6b'}}>{Math.floor(f / 30) % 2 ? '03:00' : '03 00'}</div>
    {lightning > 0 && <AbsoluteFill style={{background: `rgba(230,235,255,${lightning})`}} />}
    <Snap f={f} /><Bubble f={f} />
  </AbsoluteFill>;
};
// the invitation: Italy reads his own rules and crosses them out
const RULES: [number, string][] = CFG.rules || [];
const RulesScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end; const RH = 104, top = 150;
  const keys = LINES.filter((l) => l.start >= s0 && l.start < s1 && (l.o.rule !== undefined || l.o.cross !== undefined)).map((l) => ({t: l.start, r: l.o.cross === 99 ? 4 : (l.o.cross ?? l.o.rule) as number}));
  const tgt = (g: number) => { let r = 1.5; for (const q of keys) if (q.t - 20 <= g) r = q.r; return r; };
  let sc = 0, ws = 0; for (let j = -54; j <= 54; j += 2) { const w = 55 - Math.abs(j); sc += tgt(f + j) * w; ws += w; } sc /= ws;
  const all = LINES.find((l) => l.o.cross === 99 && l.start >= s0); const cr: Record<number, number> = {}; for (const l of LINES) if (l.o.cross !== undefined && l.o.cross !== 99 && l.start >= s0) cr[l.o.cross] = l.start + 26;
  if (all) RULES.forEach((_, i) => { if (cr[i] === undefined) cr[i] = all.start + 20 + i * 9; });
  const nw = all ? clamp((f - all.start - 130) / 60) : 0; const nu = all ? back((f - all.start - 124) / 18) : 0;
  const yOff = 430 - sc * RH; const e = (lastOpt(f, 'expr').v as Expr) || 'sad'; const hx = 330, hy = 800;
  const penOn = Object.entries(cr).find(([, t]) => f >= t - 22 && f < t + 34);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#10142c'}}>
    <AbsoluteFill style={{transform: `scale(${1.12 + 0.05 * eIO(k / (s1 - s0))}) translate(${Math.sin(f * 0.004) * 14}px,0)`}}><Img src={staticFile(BGS.night)} style={{position: 'absolute', width: W, height: H, filter: 'blur(3px)'}} /><Stars f={f} n={40} h={230} /><Fireflies f={f} n={18} /></AbsoluteFill>
    <AbsoluteFill style={{background: 'rgba(8,10,34,.42)'}} />
    <div style={{position: 'absolute', left: 660, top: lerp(1100, 118, eOut(k / 34)), width: 1130, height: 900, transform: `rotate(${1.2 + Math.sin(f * 0.02) * 0.5}deg)`}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg,#e9d29b,#fbeec6 12%,#fdf3d4 60%,#ecd6a0)', border: `8px solid ${INK}`, borderRadius: 18, boxShadow: '0 26px 60px rgba(0,0,0,.5)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: yOff}}>
          {RULES.map(([n, t], i) => { const c = cr[i] !== undefined ? clamp((f - cr[i]) / 16) : 0; const hot = Math.max(0, 1 - Math.abs(sc - i) * 1.3); return <div key={i} style={{position: 'absolute', left: 50, top: top + i * RH - 60, width: 1030, height: RH - 12, display: 'flex', alignItems: 'center', gap: 22, opacity: 1 - c * 0.45, transform: `scale(${1 + hot * 0.03})`, transformOrigin: 'left center'}}>
            <div style={{position: 'absolute', left: -20, right: -10, top: 4, bottom: 4, borderRadius: 16, background: `rgba(255,209,102,${hot * 0.55})`}} />
            <div style={{position: 'relative', width: 88, textAlign: 'center', fontFamily: 'Lilita', fontSize: 52, color: '#c1121f'}}>{n}</div>
            <div style={{position: 'relative', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 43, color: INK, whiteSpace: 'nowrap'}}>{t}{c > 0 && <svg style={{position: 'absolute', left: -14, top: 8, overflow: 'visible'}} width="100%" height={50}><path d="M0,26 Q180,8 360,28 T740,22" pathLength={1} stroke="#e63946" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - c} /></svg>}</div>
          </div>; })}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 118, background: 'linear-gradient(180deg,#fbeec6 82%,rgba(251,238,198,0))', textAlign: 'center', paddingTop: 16, fontFamily: 'Lilita', fontSize: 62, color: '#0a7a3d'}}>MY 47 LITTLE RULES</div>
      </div>
      {nu > 0 && <div style={{position: 'absolute', left: 130, top: 330, width: 870, transform: `scale(${nu}) rotate(-4deg)`, background: '#fffdf4', border: `9px solid ${INK}`, borderRadius: 30, padding: '30px 20px', textAlign: 'center', fontFamily: 'Lilita', fontSize: 118, color: '#e63946', boxShadow: '0 20px 0 rgba(20,14,40,.35)'}}>{'COME HUNGRY'.slice(0, Math.ceil(nw * 11))}<span style={{opacity: nw < 1 ? 1 : 0}}>|</span></div>}
      {penOn && (() => { const i = +penOn[0], u = clamp((f - (penOn[1] as number)) / 16); return <div style={{position: 'absolute', left: 150 + u * 720, top: yOff + top + i * RH - 118 + Math.sin(u * 9) * 8, fontSize: 0}}><svg style={{overflow: 'visible'}} width={10} height={10}><g transform="translate(0,80) rotate(28)"><path d="M0,0 L-13,-30 L-13,-150 L13,-150 L13,-30 Z" fill="#118ab2" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M0,0 L-7,-18 L7,-18 Z" fill={INK} /></g></svg></div>; })()}
    </div>
    <Char a={{c: HOST, x: hx, y: hy, r: 150, e, look: 1.1, lookY: -0.2}} f={f} ex={{acc: [PHAT], rot: penOn ? Math.sin(f * 0.8) * 1.6 : 0}} />
    <ClockHud f={f} night={1} />
    <Bubble f={f} />
  </AbsoluteFill>;
};
const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'dream') return <DreamScene s={s} f={f} />;
  if (s.type === 'rules') return <RulesScene s={s} f={f} />;
  if (s.type === 'hook') return <HookScene s={s} f={f} />;
  if (s.type === 'patio') return <Patio s={s} f={f} />;
  if (s.type === 'andes') return <Andes s={s} f={f} />;
  if (s.type === 'flash') return <Flash s={s} f={f} />;
  if (s.type === 'cut') return <CutScene s={s} f={f} />;
  if (s.type === 'door') return <DoorScene s={s} f={f} />;
  if (s.type === 'bigcard') return <BigCardScene s={s} f={f} />;
  if (s.type === 'question') return <QuestionScene s={s} f={f} />;
  return null;
};
const sameSet = (a: any, b: any) => a.type === 'patio' && b.type === 'patio' && (BGS[a.p.tod || 'day'] === BGS[b.p.tod || 'day']);

export const AsadoAR: React.FC = () => {
  const f = useCurrentFrame(); CUR.f = f;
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
    {s.type !== 'cut' && <CTA f={f} />}
  </AbsoluteFill>;
};
