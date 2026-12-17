// "Nobody Visited Indonesia in the Hospital (Except One Country)" - countryballs, 1080p60
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {Ball, Expr, FlagDot, Flag, INK} from './HospChars';
import TLJ from './HospTimeline.json';

const fh = delayRender('hosp-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

const TL: any = TLJ;
export const HOSP_FRAMES = TL.total as number;
const W = 1920, H = 1080, XF = 14;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
const eIO = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const back = (u: number) => { u = clamp(u); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
const NAME: Record<string, string> = {...TL.names, ALL: 'Everyone'};
const CARDS: string[] = TL.cards; const CROWD: string[] = TL.crowd; const MSG: Record<string, string> = TL.cardmsg;
const ACC: Record<string, string[]> = {ID: ['bandage'], NS: ['nursecap'], JP: ['headband'], NL: ['tulip'], CN: ['hardhat'], US: ['cap'], AU: ['akubra'], IN: ['flower'], MY: ['songkok']};
const BALL: Record<string, string> = {NS: 'CH'};
const bc = (c: string) => BALL[c] || c;
// motion personality: bob speed/amp, tilt, talk squash, phase, hop period
const STY: Record<string, {sp: number; amp: number; tilt: number; sq: number; ph: number; hopEvery: number}> = {
  ID: {sp: 0.06, amp: 3, tilt: 2.5, sq: 0.1, ph: 0, hopEvery: 0},
  NS: {sp: 0.05, amp: 2, tilt: 0.8, sq: 0.06, ph: 1.1, hopEvery: 0},
  MY: {sp: 0.12, amp: 6, tilt: 5, sq: 0.11, ph: 0.6, hopEvery: 0},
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
    if (l.spk === spk || (l.spk === 'ALL' && spk !== 'N' && spk !== 'ID')) return l.env[f - l.start] || 0;
  }
  return 0;
};
const optAt = (f: number, key: string, s0: number, s1: number) => { let v: any = undefined, at = -1; for (const l of LINES) if (l.start <= f && l.start >= s0 && l.start < s1 && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
const lastOpt = (f: number, key: string) => { let v: any = undefined, at = -1; for (const l of LINES) if (l.start <= f && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
const ARRIVALS = WINS.filter((w) => w.arrive);
const nCards = (f: number) => ARRIVALS.filter((w) => w.a + 40 <= f).length;
const visitLine = LINES.find((l) => l.o.visit);
const crowdScene = SCENES.find((s) => s.p.crowd);
const nVisited = (f: number) => (crowdScene && f >= crowdScene.start + 70 ? 13 : visitLine && f >= visitLine.start + 20 ? 1 : 0);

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
  const col = narr ? '#ffd166' : l.spk === 'NS' ? '#ff8a80' : l.spk === 'ID' ? '#8fd3ff' : '#b9f6ca';
  return <div style={{position: 'absolute', left: 40, top: 26, width: 1080, transform: `translateY(${(1 - pop) * -14}px)`, opacity: pop}}>
    <Glass style={{padding: '14px 26px 18px 26px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4}}>
        {!narr && !isAll && <FlagDot c={bc(l.spk)} s={32} />}
        {isAll && <div style={{display: 'flex'}}>{['MY', ...CROWD.slice(0, 8)].map((c, i) => <div key={c} style={{marginLeft: i ? -10 : 0}}><FlagDot c={c} s={28} /></div>)}</div>}
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: col, letterSpacing: 0.5, textTransform: 'uppercase'}}>{narr ? 'Story' : NAME[l.spk]}</div>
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
        {press ? 'LIKED' : 'LIKE'}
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

// ---------------------------------------------------------------- the hospital room
type Light = {day: number; eve: number; night: number; storm: number; party: number};
const TOD: Record<string, Light> = {day: {day: 1, eve: 0, night: 0, storm: 0, party: 0}, eve: {day: 0, eve: 1, night: 0, storm: 0, party: 0}, night: {day: 0, eve: 0, night: 1, storm: 0, party: 0}, storm: {day: 0, eve: 0, night: 0, storm: 1, party: 0}, party: {day: 0, eve: 0, night: 0, storm: 0, party: 1}};
const lightAt = (s: any, f: number): Light => {
  const cur = TOD[s.p.tod || 'day'];
  let prev: any = null; for (let i = s.i - 1; i >= 0; i--) { if (SCENES[i].type !== 'room') break; if (SCENES[i].p.tod !== s.p.tod) { prev = SCENES[i]; break; } }
  // find first room scene of this tod run
  let first = s; for (let i = s.i - 1; i >= 0; i--) { if (SCENES[i].type !== 'room' || SCENES[i].p.tod !== s.p.tod) break; first = SCENES[i]; }
  if (!prev || SCENES[first.i - 1] !== prev) return cur;
  const u = eIO((f - first.start) / 90); const p = TOD[prev.p.tod];
  return {day: lerp(p.day, cur.day, u), eve: lerp(p.eve, cur.eve, u), night: lerp(p.night, cur.night, u), storm: lerp(p.storm, cur.storm, u), party: lerp(p.party, cur.party, u)};
};
const parseClock = (s: string) => { const m = s.match(/(\d+):(\d+) (AM|PM)/)!; let h = +m[1] % 12; if (m[3] === 'PM') h += 12; return h * 60 + +m[2]; };
const fmtClock = (mins: number) => { const h = Math.floor(mins / 60) % 24; const m = Math.floor(mins % 60); let hh = h % 12; if (hh === 0) hh = 12; return `${hh}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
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
const Skyline: React.FC<{f: number; L: Light; w: number; h: number; lightning: number}> = ({f, L, w, h, lightning}) => {
  const dark = L.night + L.storm + L.party * 0.8;
  const sky = dark > 0.5 ? (L.storm > 0.5 ? '#1c2340' : '#1f2a4f') : L.eve > 0.5 ? '#c98a72' : '#9aa7b8';
  const sky2 = dark > 0.5 ? '#2c3a66' : L.eve > 0.5 ? '#e7b48a' : '#c4ccd8';
  const bld = dark > 0.5 ? '#141a30' : L.eve > 0.5 ? '#6d5566' : '#6f7b8e';
  const B = [[0, 150, 70], [60, 210, 55], [110, 120, 80], [180, 240, 50], [222, 170, 66], [282, 200, 48], [322, 140, 70]];
  return <g>
    <rect width={w} height={h} fill={sky} /><rect y={h * 0.45} width={w} height={h * 0.55} fill={sky2} opacity={0.6} />
    {lightning > 0 && <rect width={w} height={h} fill="#e8eeff" opacity={lightning * 0.8} />}
    {/* Monas: obelisk with golden flame */}
    <g transform={`translate(${w * 0.52},${h})`}>
      <rect x={-34} y={-46} width={68} height={46} fill={bld} /><path d={`M-12,-46 L-7,-250 L7,-250 L12,-46 Z`} fill={bld} /><rect x={-20} y={-262} width={40} height={14} fill={bld} />
      <path d={`M0,-300 C10,-284 12,-270 0,-262 C-12,-270 -10,-284 0,-300 Z`} fill="#f4c542" opacity={dark > 0.5 ? 1 : 0.85} />
    </g>
    {B.map(([x, bh, bw], i) => <g key={i}><rect x={x} y={h - bh} width={bw} height={bh} fill={bld} />
      {Array.from({length: Math.floor(bh / 26)}, (_, r) => Array.from({length: Math.floor(bw / 18)}, (_, c2) => { const on = hash(i * 100 + r * 10 + c2) > 0.45; return <rect key={r + '_' + c2} x={x + 6 + c2 * 18} y={h - bh + 10 + r * 26} width={8} height={10} fill={dark > 0.5 ? (on ? '#ffd27a' : '#232a45') : '#8d99ab'} opacity={dark > 0.5 ? (on ? 0.9 : 1) : 0.45} />; }))}
    </g>)}
    <Rain f={f} n={L.storm > 0.5 ? 70 : 40} w={w} h={h} sp={L.storm > 0.5 ? 34 : 20} slant={L.storm > 0.5 ? 10 : 3} />
  </g>;
};
const lightningAt = (f: number, storm: number) => { if (storm < 0.5) return 0; const p = f % 420; return p < 6 ? 1 : p > 12 && p < 18 ? 0.6 : 0; };

const Monitor: React.FC<{f: number; fast: number; on: boolean}> = ({f, fast, on}) => {
  const per = fast > 0 ? 18 : 46;
  const pts = Array.from({length: 60}, (_, i) => { const x = i * 3; const ph = (i * 3 + f * 4) % (per * 3); const y = ph < 6 ? 0 : ph < 9 ? -26 : ph < 12 ? 18 : ph < 15 ? -6 : 0; return `${x},${40 + y}`; }).join(' ');
  return <g transform="translate(400,180)">
    <rect x={-8} y={-8} width={196} height={110} rx={14} fill="#2a2e3c" stroke={INK} strokeWidth={5} />
    <rect width={180} height={94} rx={8} fill="#0d1f1a" />
    <polyline points={pts} fill="none" stroke={fast > 0 ? '#ff6b6b' : '#3ddc84'} strokeWidth={4} strokeLinejoin="round" transform="translate(0,6)" />
    <text x={170} y={22} textAnchor="end" fontFamily="Lilita" fontSize={20} fill={fast > 0 ? '#ff6b6b' : '#3ddc84'}>{fast > 0 ? 132 : 78}</text>
    <circle cx={14} cy={14} r={5} fill={(f % per) < 8 ? '#ff6b6b' : '#5a2a2a'} />
  </g>;
};

const MiniCard: React.FC<{c: string; w: number; wig?: number}> = ({c, w, wig = 0}) => <svg width={w} height={w * 1.25} viewBox="0 0 80 100" style={{overflow: 'visible'}}>
  <g transform={`rotate(${wig})`} style={{transformOrigin: '40px 100px'}}>
    <path d="M6,8 L74,4 L76,96 L4,98 Z" fill="#fffdf6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <g transform="translate(16,16)"><svg width={48} height={32} viewBox="0 0 48 32"><Flag c={c} w={48} h={32} /></svg></g>
    <rect x={16} y={16} width={48} height={32} fill="none" stroke={INK} strokeWidth={2} />
    <path d="M18,62 H62 M18,74 H54 M18,86 H46" stroke="#b9b0a0" strokeWidth={4} strokeLinecap="round" />
  </g>
</svg>;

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
    const tx = 82 + (idx % 6) * 52, ty = 486 - Math.floor(idx / 6) * 0;
    x = lerp(x, tx + (idx >= 6 ? 0 : 0), u); y = lerp(y, ty, u); sc = lerp(sc, 0.12, u); rot = lerp(rot, 0, u); op = 1;
  }
  const A = amp(w.c, f);
  const st = sty(w.c);
  return <div style={{position: 'absolute', left: x - 230, top: y - 290, width: 460, height: 580, transform: `scale(${sc}) rotate(${rot + Math.sin(f * 0.05) * 1.2}deg)`, opacity: op, transformOrigin: 'center center'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: '#fffaf0', border: `7px solid ${INK}`, boxShadow: '0 24px 50px rgba(0,0,0,.45)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, overflow: 'hidden'}}><svg width={460} height={150} viewBox="0 0 460 150" preserveAspectRatio="none"><Flag c={w.c} w={460} h={150} /></svg></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, height: 8, background: INK}} />
      <div style={{position: 'absolute', left: 18, top: 18, padding: '6px 16px', borderRadius: 12, background: INK, color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, letterSpacing: 1.5}}>SENT A CARD</div>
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
      <div style={{fontFamily: 'Lilita', fontSize: 27, color: '#c1121f', textAlign: 'center'}}>WHO VISITED INDONESIA?</div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: INK, marginTop: 4}}><span>✉ Sent a card</span><span style={{fontFamily: 'Lilita', fontSize: 40, transform: `scale(${bump})`}}>{n}</span></div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: INK}}><span>♥ Visited</span><span style={{fontFamily: 'Lilita', fontSize: 40, color: v ? '#2a9d8f' : '#c1121f', transform: `scale(${vb})`}}>{v}</span></div>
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
  const fl = ['ID', 'MY', 'JP', 'US', 'AU', 'IN', 'NL', 'CN', 'KR', 'SA', 'BR', 'PH', 'SG', 'TH', 'CH'];
  const u = eOut(k / 50);
  return <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
    <path d={`M0,${lerp(-80, 150, u)} Q960,${lerp(-40, 260, u)} 1920,${lerp(-80, 150, u)}`} stroke={INK} strokeWidth={4} fill="none" />
    {fl.map((c, i) => { const t = (i + 0.5) / fl.length; const x = t * 1920; const y = lerp(-80, 150, u) + (lerp(-40, 260, u) - lerp(-80, 150, u)) * 2 * t * (1 - t) * 2; return <g key={c} transform={`translate(${x},${y}) rotate(${Math.sin(f / 20 + i) * 5})`}><clipPath id={`bt${i}`}><path d="M-30,0 L30,0 L0,56 Z" /></clipPath><g clipPath={`url(#bt${i})`}><g transform="translate(-34,0)"><Flag c={c} w={68} h={56} /></g></g><path d="M-30,0 L30,0 L0,56 Z" fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" /></g>; })}
  </svg>;
};

// crowd layout for the finale (each with its own entry path)
const CROWD_POS: Record<string, [number, number, number]> = {
  MY: [1170, 640, 100], US: [1010, 905, 90], JP: [1260, 905, 82], AU: [1560, 770, 86], NL: [1830, 720, 80], IN: [760, 930, 88], CN: [240, 930, 84],
  KR: [470, 945, 80], BR: [1420, 990, 80], PH: [1690, 560, 74], SG: [880, 760, 74], TH: [120, 760, 76], SA: [1030, 690, 78],
};
const crowdEnter = (c: string, k: number, tx: number, ty: number) => {
  const i = CROWD.indexOf(c); const d0 = i * 6;
  const u = clamp((k - d0) / (c === 'NL' ? 60 : c === 'US' ? 34 : c === 'JP' ? 30 : 42));
  const sx = 1640, sy = 640;
  let x = lerp(sx, tx, c === 'CN' ? Math.floor(u * 5) / 5 + eOut((u * 5) % 1) / 5 : c === 'NL' ? u : eOut(u)), y = lerp(sy, ty, eOut(u));
  let rot = 0;
  if (c === 'US') y -= Math.sin(u * Math.PI) * 300;
  if (c === 'AU') rot = (1 - u) * -360;
  if (c === 'KR') rot = (1 - eOut(u)) * 540;
  if (c === 'BR' || c === 'IN') y -= Math.abs(Math.sin(u * Math.PI * 3)) * 60 * (1 - u);
  if (c === 'PH') y -= Math.sin(u * Math.PI) * 120;
  return {x, y, rot, vis: k >= d0};
};

const Room: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p, k = f - s.start, s0 = s.start, s1 = s.end;
  const L = lightAt(s, f);
  const dark = clamp(L.night + L.storm + L.party * 0.55);
  const lightning = lightningAt(f, L.storm);
  const wall = L.eve > 0.5 ? '#9fc3b6' : '#a9cfc2';
  const {mins, flash} = clockAt(f);
  const hA = ((mins / 60) % 12) * 30, mA = (mins % 60) * 6;
  const beep = optAt(f, 'beep', 0, 1e9); const fast = beep.v && f - beep.at < 200 ? 1 : 0;
  const hop = optAt(f, 'hop', s0, s1); const shake = optAt(f, 'shake', s0, s1);
  const exprO = lastOpt(f, 'expr');
  let eID: Expr = (exprO.v as Expr) || 'sad';
  const lastL = lineAt(f);
  const cardOn = WINS.some((w) => f >= w.a && f < w.b + 34);
  const cast: string[] = p.cast || [];
  const crowd = !!p.crowd, final = !!p.final;
  if (crowd) eID = final ? 'happy' : 'laugh';
  // Indonesia looks at whoever talks
  let look = 0.6;
  if (lastL && f < lastL.end + 30) { if (cardOn || lastL.spk === 'NS' || lastL.spk === 'MY' || crowd) look = 1.2; else if (lastL.spk === 'N') look = 0.2; }
  const shakeX = shake.v && f - shake.at < 30 ? Math.sin(f * 2.1) * 9 * (1 - (f - shake.at) / 30) : 0;
  const hopY = hop.v && f - hop.at < 36 ? -Math.sin(((f - hop.at) / 36) * Math.PI) * 40 : 0;
  // nurse
  const prevRoom = s.i > 0 && SCENES[s.i - 1].type === 'room' ? SCENES[s.i - 1] : null;
  const nextRoom = s.i + 1 < SCENES.length && SCENES[s.i + 1].type === 'room' ? SCENES[s.i + 1] : null;
  let nurseX = -999; const nurseY = 800;
  if (p.nurse) {
    const home = cardOn ? 1050 : 1330;
    nurseX = home;
    if (!prevRoom || !prevRoom.p.nurse) nurseX = lerp(1640, home, eOut(k / 40));
    if (nextRoom && !nextRoom.p.nurse) nurseX = lerp(nurseX, 1700, eIO((f - (s1 - 40)) / 40));
  }
  const nurseSmooth = p.nurse ? nurseX : -999;
  const door = (p.nurse && (!prevRoom || !prevRoom.p.nurse) && k < 50) || (p.nurse && nextRoom && !nextRoom.p.nurse && f > s1 - 50) || (p.enter && k < 70) || (crowd && k < 120) ? 1 : 0;
  const doorOpen = door ? Math.min(1, Math.sin(clamp(crowd ? k / 120 : p.enter ? k / 70 : (k < 50 ? k : f - (s1 - 50)) / 50) * Math.PI) * 1.4) : 0;
  const closed = !!p.closed;
  const tea = optAt(f, 'tea', s0, s1), food = optAt(f, 'food', s0, s1);
  const thomas = lastOpt(f, 'thomas'); const thK = thomas.v ? f - thomas.at : -1;
  const thL = thomas.v ? LINES.find((l) => l.start === thomas.at)! : null;
  const talkC = lastOpt(f, 'talkcards'); const tcK = talkC.v && lastL && lastL.o.talkcards ? f - talkC.at : -1;
  const nShown = ARRIVALS.filter((w) => w.b + 34 <= f).length;
  const tint = L.night * 0.5 + L.storm * 0.58 + L.party * 0.12;
  const tintCol = L.party > 0.5 ? '255,190,120' : '20,28,80';
  return <AbsoluteFill style={{overflow: 'hidden', transform: `translateX(${shakeX}px)`}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      <defs>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9c4b8" /><stop offset="1" stopColor="#a8a296" /></linearGradient>
        <radialGradient id="lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.55" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
        <radialGradient id="spot" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff6d0" stopOpacity="0.5" /><stop offset="1" stopColor="#fff6d0" stopOpacity="0" /></radialGradient>
      </defs>
      {/* wall + wainscot + floor */}
      <rect width={W} height={H} fill={wall} />
      {Array.from({length: 24}, (_, i) => <rect key={i} x={i * 84} y={0} width={42} height={590} fill="#fff" opacity={0.06} />)}
      <rect y={590} width={W} height={150} fill="#6fa596" /><rect y={584} width={W} height={12} fill="#e8f1ec" stroke={INK} strokeWidth={3} />
      <rect y={740} width={W} height={340} fill="url(#floor)" />
      {Array.from({length: 13}, (_, i) => <line key={i} x1={i * 160 - 100} y1={740} x2={i * 200 - 300} y2={1080} stroke="#8f897d" strokeWidth={2} opacity={0.5} />)}
      {[800, 880, 980].map((y) => <line key={y} x1={0} y1={y} x2={W} y2={y} stroke="#8f897d" strokeWidth={2} opacity={0.45} />)}
      {/* window with Jakarta skyline */}
      <g transform="translate(46,140)">
        <rect x={-14} y={-14} width={372} height={362} rx={8} fill="#f4f1ea" stroke={INK} strokeWidth={6} />
        <svg x={0} y={0} width={344} height={334} viewBox="0 0 344 334"><Skyline f={f} L={L} w={344} h={334} lightning={lightning} /></svg>
        <rect x={166} y={0} width={12} height={334} fill="#f4f1ea" stroke={INK} strokeWidth={3} /><rect x={0} y={160} width={344} height={12} fill="#f4f1ea" stroke={INK} strokeWidth={3} />
        <rect x={0} y={0} width={344} height={334} fill="none" stroke={INK} strokeWidth={4} />
        <rect x={-30} y={334} width={404} height={22} rx={4} fill="#f4f1ea" stroke={INK} strokeWidth={5} />
      </g>
      {/* monitor, clock, IV, sign */}
      <Monitor f={f} fast={fast} on />
      <line x1={490} y1={282} x2={510} y2={560} stroke="#3a3f52" strokeWidth={4} />
      <g transform="translate(690,240)">
        <circle r={62} fill="#fff" stroke={INK} strokeWidth={7} />
        {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-52} x2={0} y2={-44} stroke={INK} strokeWidth={4} transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={6} x2={0} y2={-30} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${hA})`} />
        <line x1={0} y1={8} x2={0} y2={-46} stroke="#e63946" strokeWidth={4} strokeLinecap="round" transform={`rotate(${mA})`} />
        <circle r={6} fill={INK} />
        <g transform={`translate(78,-22) scale(${1 + flash * 0.15})`}>
          <rect width={156} height={46} rx={12} fill={INK} /><text x={78} y={33} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill={flash > 0.2 ? '#ffd166' : '#7ef0b0'}>{fmtClock(mins)}</text>
        </g>
      </g>
      <g transform="translate(1180,170)">
        <rect width={270} height={92} rx={10} fill="#fff" stroke={INK} strokeWidth={5} />
        <text x={135} y={38} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={24} fill={INK}>VISITING HOURS</text>
        <text x={135} y={74} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#c1121f">2 PM – 8 PM</text>
        {closed && <g transform="translate(135,48) rotate(-8)"><rect x={-118} y={-34} width={236} height={68} rx={8} fill="#fff" stroke="#e63946" strokeWidth={6} /><text y={18} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill="#e63946">CLOSED</text></g>}
      </g>
      <g transform="translate(1040,0)"><line x1={0} y1={170} x2={0} y2={790} stroke="#7d8396" strokeWidth={8} /><path d="M-40,790 h80" stroke="#7d8396" strokeWidth={8} /><rect x={-26} y={176} width={52} height={74} rx={14} fill="#dff3ff" stroke={INK} strokeWidth={4} opacity={0.95} /><rect x={-22} y={210} width={44} height={36} rx={10} fill="#9fd8ff" opacity={0.7} /><path d="M0,250 Q-30,400 -250,520" stroke="#aac" strokeWidth={3} fill="none" /></g>
      {/* door */}
      <g transform="translate(1500,170)">
        <rect x={-14} y={-14} width={308} height={600} fill="#e8e2d4" stroke={INK} strokeWidth={6} />
        <rect width={280} height={572} fill="#2d3142" />
        <g transform={`translate(0,0) scale(${1 - doorOpen * 0.78},1)`}><rect width={280} height={572} fill="#cfd8dc" stroke={INK} strokeWidth={5} /><rect x={60} y={60} width={160} height={150} rx={8} fill="#a9c6d6" stroke={INK} strokeWidth={4} /><circle cx={240} cy={300} r={12} fill="#9aa" stroke={INK} strokeWidth={3} /><text x={140} y={262} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill={INK}>12</text></g>
      </g>
      {/* visitor chair + spotlight */}
      {!crowd && !cast.includes('MY') && <ellipse cx={1170} cy={600} rx={150} ry={300} fill="url(#spot)" opacity={0.6 + 0.2 * dark} />}
      <g transform="translate(1080,560)">
        <rect x={0} y={0} width={180} height={150} rx={18} fill="#5d7a8c" stroke={INK} strokeWidth={5} />
        <rect x={-10} y={140} width={200} height={40} rx={10} fill="#4b6576" stroke={INK} strokeWidth={5} />
        <line x1={12} y1={180} x2={12} y2={260} stroke={INK} strokeWidth={8} /><line x1={168} y1={180} x2={168} y2={260} stroke={INK} strokeWidth={8} />
        <rect x={40} y={34} width={100} height={36} rx={6} fill="#fff" stroke={INK} strokeWidth={3} /><text x={90} y={60} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={19} fill={INK}>VISITOR</text>
      </g>
      {/* nightstand with mini cards */}
      <g transform="translate(110,640)"><rect width={220} height={200} rx={10} fill="#e8e2d4" stroke={INK} strokeWidth={5} /><rect x={20} y={70} width={180} height={50} rx={6} fill="#d6cfbf" stroke={INK} strokeWidth={3} /><rect x={20} y={130} width={180} height={50} rx={6} fill="#d6cfbf" stroke={INK} strokeWidth={3} />
        {(dark > 0.3) && <ellipse cx={170} cy={-60} rx={240} ry={200} fill="url(#lamp)" opacity={dark} />}
        <path d="M150,0 v-50 M130,-50 h40 l-10,-40 h-20 Z" stroke={INK} strokeWidth={4} fill="#ffe8a3" />
        {tea.v && <g transform="translate(40,-46)"><rect width={50} height={46} rx={8} fill="#fff" stroke={INK} strokeWidth={4} /><rect x={4} y={10} width={42} height={30} fill="#c08552" /><path d="M50,12 q16,6 0,20" stroke={INK} strokeWidth={4} fill="none" />{[0, 1].map((i) => <path key={i} d={`M${14 + i * 18},0 q-8,-14 0,-28`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.6 + 0.3 * Math.sin(f * 0.1 + i)} />)}</g>}
      </g>
      {/* bed */}
      <g transform="translate(360,560)">
        <rect x={0} y={-90} width={20} height={300} rx={8} fill="#9aa3b5" stroke={INK} strokeWidth={4} />
        <rect x={630} y={-10} width={20} height={220} rx={8} fill="#9aa3b5" stroke={INK} strokeWidth={4} />
        <rect x={10} y={60} width={640} height={70} rx={14} fill="#f7f7f2" stroke={INK} strokeWidth={5} />
        <rect x={10} y={130} width={640} height={26} fill="#9aa3b5" stroke={INK} strokeWidth={4} />
        <circle cx={60} cy={216} r={14} fill="#555" stroke={INK} strokeWidth={4} /><circle cx={600} cy={216} r={14} fill="#555" stroke={INK} strokeWidth={4} />
        <rect x={40} y={10} width={200} height={70} rx={30} fill="#fff" stroke={INK} strokeWidth={5} />
        <path d="M230,50 Q440,30 650,50 L650,124 L230,124 Z" fill="#e85d75" stroke={INK} strokeWidth={5} />
        <path d="M250,60 Q440,44 640,60" stroke="#fff" strokeWidth={6} fill="none" opacity={0.5} />
        {/* the cast (leg) in a sling */}
        <line x1={560} y1={-150} x2={560} y2={-260} stroke="#7d8396" strokeWidth={6} /><line x1={400} y1={-260} x2={680} y2={-260} stroke="#7d8396" strokeWidth={8} />
        <path d="M560,-150 L530,-110" stroke="#cfc8b8" strokeWidth={5} />
        <g transform={`translate(420,40) rotate(${-38 + Math.sin(f * 0.03) * 1.5})`}>
          <rect x={0} y={-36} width={250} height={72} rx={36} fill="#fbfaf5" stroke={INK} strokeWidth={6} />
          {[40, 80, 120, 160, 200].map((x) => <path key={x} d={`M${x},-34 q10,34 0,68`} stroke="#ddd6c6" strokeWidth={4} fill="none" />)}
          {nShown > 0 && <text x={110} y={10} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={20} fill="#c1121f" transform="rotate(4 110 10)">{nShown >= 3 ? 'GET WELL!' : '♥'}</text>}
          {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={258} cy={-24 + i * 12} r={8} fill="#fbfaf5" stroke={INK} strokeWidth={3} />)}
        </g>
      </g>
      {/* mini cards on the windowsill */}
      {CARDS.map((c, i) => { if (i >= nShown) return null; const wig = (tcK >= 0 && c === 'JP') ? Math.sin(tcK * 0.3) * 10 : Math.sin(f * 0.04 + i) * 1.5; return <g key={c} transform={`translate(${30 + (i % 7) * 50},${i < 7 ? 432 : 380}) `}><MiniCard c={c} w={44} wig={wig} /></g>; })}
    </svg>
    {/* Indonesia in bed */}
    <Char a={{c: 'ID', x: 500, y: 556 + hopY, r: 118, e: eID, look, lookY: -0.1}} f={f} ex={{acc: crowd ? ['bandage', 'partyhat'] : ['bandage'], rot: -6}} />
    {/* Malaysia in the visitor chair (after the visit) */}
    {cast.includes('MY') && (() => {
      const ent = p.enter === 'MY' ? eOut(k / 60) : 1;
      const x = lerp(1640, 1170, ent), y = lerp(700, 600, ent) - Math.abs(Math.sin(ent * Math.PI * 3)) * 40 * (1 - ent);
      const wet = crowd ? 0 : 1;
      const myE: Expr = crowd ? 'laugh' : (lastL && lastL.spk === 'MY' && f < lastL.end + 20 ? 'happy' : 'calm');
      return <>
        <Char a={{c: 'MY', x, y, r: 104, e: myE, look: -1}} f={f} ex={{wet, acc: crowd ? ['songkok'] : ['helmet']}} />
        {!crowd && <svg style={{position: 'absolute', left: x - 120, top: y - 140}} width={240} height={360}>{Array.from({length: 6}, (_, i) => { const ph = ((f + i * 23) % 60) / 60; return <ellipse key={i} cx={30 + i * 36} cy={110 + ph * 220} rx={5} ry={8} fill="#8fd3ff" opacity={1 - ph} />; })}</svg>}
        {food.v && !crowd && <svg style={{position: 'absolute', left: x + 80, top: y + 10}} width={110} height={120} viewBox="0 0 110 120"><rect x={20} y={16} width={70} height={30} rx={8} fill="#2a9d8f" stroke={INK} strokeWidth={4} /><rect x={20} y={46} width={70} height={30} rx={8} fill="#e9c46a" stroke={INK} strokeWidth={4} /><rect x={20} y={76} width={70} height={30} rx={8} fill="#e76f51" stroke={INK} strokeWidth={4} /><path d="M30,16 Q55,-10 80,16" stroke={INK} strokeWidth={5} fill="none" /></svg>}
      </>;
    })()}
    {/* nurse */}
    {nurseSmooth > -900 && <Char a={{c: 'NS', x: nurseSmooth, y: nurseY, r: 96, e: lastL && lastL.spk === 'NS' && lastL.o && (lastL.text.includes('NOT') || lastL.text.includes('Excuse')) ? 'angry' : crowd && !final ? 'shock' : 'calm', look: -1}} f={f} />}
    {/* crowd */}
    {crowd && CROWD.map((c) => {
      const [tx, ty, r] = CROWD_POS[c];
      const en = crowdScene && s.start === crowdScene.start ? crowdEnter(c, k, tx, ty) : {x: tx, y: ty, rot: 0, vis: true};
      if (!en.vis) return null;
      return <Char key={c} a={{c, x: en.x, y: en.y, r, e: c === 'NL' || c === 'SA' || c === 'SG' ? 'happy' : 'laugh', look: c === 'TH' || c === 'CN' || c === 'KR' || c === 'IN' ? 1 : -1}} f={f + CROWD.indexOf(c) * 11} ex={{rot: en.rot}} />;
    })}
    {crowd && <Balloons f={f} k={crowdScene ? f - crowdScene.start : k} />}
    {crowd && <Bunting f={f} k={crowdScene ? f - crowdScene.start : k} />}
    {crowd && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 50}, (_, i) => { const x = (hash(i) * W + Math.sin(f / 40 + i) * 40) % W; const y = (hash(i * 9) * H + f * (2 + hash(i * 4) * 3)) % H; return <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={['#e63946', '#ffffff', '#ffd166', '#06d6a0', '#118ab2'][i % 5]} transform={`rotate(${f * 4 + i * 37} ${x + 6} ${y + 10})`} />; })}</svg>}
    {/* light */}
    <AbsoluteFill style={{background: `rgba(${tintCol},${tint})`, mixBlendMode: 'multiply'}} />
    {L.eve > 0 && <AbsoluteFill style={{background: `rgba(255,150,70,${0.16 * L.eve})`, mixBlendMode: 'soft-light'}} />}
    {lightning > 0 && <AbsoluteFill style={{background: `rgba(220,230,255,${lightning * 0.22})`}} />}
    {dark > 0.3 && <AbsoluteFill style={{background: `radial-gradient(ellipse at 360px 560px, rgba(255,210,130,${0.22 * dark}) 0%, rgba(0,0,0,0) 45%)`}} />}
    <BigCard f={f} />
    <Counter f={f} show={1} />
    {thK >= 0 && thL && f < thL.end + 30 && <div style={{position: 'absolute', left: 1190, top: 300, transform: `scale(${back(thK / 16) * clamp((thL.end + 30 - f) / 12)}) rotate(4deg)`}}>
      <svg width={300} height={340} viewBox="0 0 300 340"><path d="M70,40 h160 v60 q0,90 -80,110 q-80,-20 -80,-110 Z" fill="#ffd166" stroke={INK} strokeWidth={8} /><path d="M70,60 q-50,0 -40,40 q10,30 45,30 M230,60 q50,0 40,40 q-10,30 -45,30" stroke={INK} strokeWidth={8} fill="none" /><rect x={130} y={210} width={40} height={50} fill="#ffd166" stroke={INK} strokeWidth={7} /><rect x={80} y={260} width={140} height={44} rx={8} fill="#8d5a2b" stroke={INK} strokeWidth={7} /><text x={150} y={150} textAnchor="middle" fontFamily="Lilita" fontSize={72} fill={INK}>14×</text><text x={150} y={292} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={22} fill="#fff">THOMAS CUP</text></svg>
    </div>}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- flashback: rainy Jakarta, scooter, puddle
const Flash: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const fl = optAt(f, 'fl', s0, s1); const st = (fl.v as number) || 0; const sk = fl.v ? f - fl.at : k;
  const splashT = (() => { for (const l of LINES) if (l.o.fl === 3 && l.start >= s0 && l.start < s1) return l.start - 66; return 1e9; })();
  const sp = f - splashT;
  const scroll = st < 3 ? f * 9 : splashT * 9 + Math.max(0, 40 - sp) * 2;
  let bx = 760, by = 790, brot = Math.sin(f * 0.5) * 2, be: Expr = st === 2 ? 'laugh' : 'proud';
  if (st >= 2 && sp < 0) bx = lerp(760, 980, eIO((f - fl.at) / 120));
  if (sp >= 0) { const u = clamp(sp / 60); bx = lerp(980, 1500, u); by = 790 - Math.sin(u * Math.PI) * 420 + (u >= 1 ? 0 : 0); brot = sp * 14; be = 'shock'; if (sp >= 60) { by = 860; brot = 90; be = st >= 4 ? 'cry' : 'dead'; } }
  const sepia = 'sepia(0.35) saturate(0.9)';
  return <AbsoluteFill style={{overflow: 'hidden', background: '#7f8a9c', filter: sepia}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      <rect width={W} height={H} fill="#8d97a8" />
      {/* far skyline with Monas */}
      <g transform={`translate(${-(scroll * 0.2) % 600},0)`}>{Array.from({length: 8}, (_, j) => <g key={j} transform={`translate(${j * 600},0)`}>
        {[[0, 260, 90], [100, 340, 70], [180, 220, 110], [300, 380, 80], [390, 280, 100], [500, 320, 90]].map(([x, h, w], i) => <rect key={i} x={x} y={640 - h} width={w} height={h} fill="#6c768a" />)}
        {j % 2 === 0 && <g transform="translate(260,640)"><rect x={-40} y={-50} width={80} height={50} fill="#5d6679" /><path d="M-14,-50 L-8,-330 L8,-330 L14,-50 Z" fill="#5d6679" /><path d="M0,-380 C12,-362 14,-346 0,-336 C-14,-346 -12,-362 0,-380 Z" fill="#e0b33c" /></g>}
      </g>)}</g>
      {/* road */}
      <rect y={640} width={W} height={440} fill="#4a4f5c" />
      <g transform={`translate(${-scroll % 240},0)`}>{Array.from({length: 10}, (_, i) => <rect key={i} x={i * 240} y={850} width={120} height={14} fill="#e8e2c8" opacity={0.7} />)}</g>
      {/* traffic: cars / bajaj, no people visible */}
      {[0, 1, 2, 3].map((i) => { const x = ((i * 520 - (scroll * (0.6 + i * 0.1))) % 2400 + 2400) % 2400 - 300; const col = ['#e9c46a', '#2a9d8f', '#e76f51', '#264653'][i]; return i % 2 ? <g key={i} transform={`translate(${x},700)`}><path d="M0,60 V20 Q0,0 30,0 H120 Q150,0 150,30 V60 Z" fill={col} stroke={INK} strokeWidth={5} /><rect x={20} y={10} width={50} height={26} rx={6} fill="#2b3245" /><circle cx={30} cy={66} r={16} fill={INK} /><circle cx={124} cy={66} r={16} fill={INK} /></g> : <g key={i} transform={`translate(${x},690)`}><rect x={0} y={20} width={230} height={60} rx={18} fill={col} stroke={INK} strokeWidth={5} /><path d="M40,20 L70,-14 H170 L200,20 Z" fill={col} stroke={INK} strokeWidth={5} /><rect x={76} y={-8} width={88} height={26} rx={4} fill="#2b3245" /><circle cx={50} cy={84} r={20} fill={INK} /><circle cx={182} cy={84} r={20} fill={INK} /></g>; })}
      {/* the puddle */}
      <g transform={`translate(${1100 - (scroll - splashT * 9) * (st < 3 && sp < 0 ? 0 : 0)},900)`}><ellipse rx={260} ry={46} fill="#5d7c9a" stroke="#3b4f66" strokeWidth={5} /><ellipse cx={-60} cy={-10} rx={90} ry={10} fill="#a9c6d6" opacity={0.6} />{st >= 2 && sp < 0 && <text x={0} y={-70} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">"tiny"</text>}</g>
      {/* office building on the right */}
      {st >= 2 && <g transform={`translate(${lerp(2000, 1560, eOut((f - (fl.v === 2 ? fl.at : splashT - 120)) / 50))},640)`}><rect x={0} y={-420} width={300} height={420} fill="#d8d2c0" stroke={INK} strokeWidth={6} />{Array.from({length: 12}, (_, i) => <rect key={i} x={30 + (i % 3) * 90} y={-390 + Math.floor(i / 3) * 90} width={60} height={60} fill="#9fb3c8" stroke={INK} strokeWidth={3} />)}<rect x={110} y={-80} width={80} height={80} fill="#6b4f3a" stroke={INK} strokeWidth={4} /><text x={150} y={-430} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">OFFICE</text></g>}
      {/* splash */}
      {sp >= 0 && sp < 70 && Array.from({length: 26}, (_, i) => { const a = -Math.PI * (0.1 + hash(i) * 0.8), v = 8 + hash(i * 3) * 14; const x = 1100 + Math.cos(a) * v * sp, y = 900 + Math.sin(a) * v * sp + 0.5 * sp * sp * 0.6; return <ellipse key={i} cx={x} cy={y} rx={10} ry={16} fill="#a9d6f5" stroke="#3b4f66" strokeWidth={3} opacity={1 - sp / 70} />; })}
      {sp >= 0 && sp < 30 && <text x={1100} y={700} textAnchor="middle" fontFamily="Lilita" fontSize={150} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke" transform={`rotate(-6 1100 700) scale(${back(sp / 10)})`} style={{transformOrigin: '1100px 700px'}}>SPLASH!</text>}
      {/* scooter */}
      {(sp < 0 || true) && (() => { const sx = sp >= 0 ? lerp(980, 1400, eOut(sp / 50)) : bx; const srot = sp >= 0 ? Math.min(80, sp * 4) : Math.sin(f * 0.4) * 1.5; return <g transform={`translate(${sx},${880}) rotate(${srot})`}><circle cx={-110} cy={0} r={42} fill={INK} /><circle cx={-110} cy={0} r={18} fill="#999" /><circle cx={110} cy={0} r={42} fill={INK} /><circle cx={110} cy={0} r={18} fill="#999" /><path d="M-150,-30 Q-140,-90 -40,-90 L40,-90 Q90,-90 120,-40 L130,-20 L-150,-20 Z" fill="#e63946" stroke={INK} strokeWidth={6} /><path d="M90,-90 L120,-180 M100,-180 h50" stroke={INK} strokeWidth={10} strokeLinecap="round" /><circle cx={146} cy={-150} r={14} fill="#ffe08a" stroke={INK} strokeWidth={4} /></g>; })()}
      <Rain f={f} n={120} w={W} h={H} sp={30} slant={8} a={0.6} />
    </svg>
    <Char a={{c: 'ID', x: bx, y: by - (sp < 0 ? 120 : 0), r: 110, e: be, look: 1}} f={f} ex={{rot: brot, acc: ['helmet']}} />
    {sp >= 60 && st >= 4 && <svg style={{position: 'absolute', left: bx - 100, top: by - 200}} width={200} height={100}>{[0, 1, 2].map((i) => { const a = f * 0.1 + i * 2.1; return <text key={i} x={100 + Math.cos(a) * 70} y={60 + Math.sin(a) * 20} fontSize={36} fill="#ffd166" stroke={INK} strokeWidth={2}>★</text>; })}</svg>}
    <div style={{position: 'absolute', left: 40, bottom: 40, padding: '12px 26px', borderRadius: 14, background: 'rgba(30,26,20,.85)', fontFamily: 'Lilita', fontSize: 40, color: '#ffd166', letterSpacing: 2, transform: `translateY(${(1 - eOut(k / 20)) * 80}px)`}}>THREE DAYS AGO · JAKARTA</div>
    <AbsoluteFill style={{boxShadow: 'inset 0 0 220px rgba(40,25,10,.6)'}} />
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

const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p, u = k / Math.max(1, d);
  const cam = `scale(${1.02 + 0.06 * u}) translate(${-20 * u}px,0)`;
  let body: any = null;
  const img = p.img;
  if (img === 'redcross') {
    const sw = eIO((k - 150) / 50);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform="translate(560,500)"><rect x={-200} y={-200} width={400} height={400} rx={20} fill={sw < 0.5 ? '#DA291C' : '#fff'} stroke={INK2} strokeWidth={8} transform={`scale(${1 - Math.sin(sw * Math.PI) * 0.15},1)`} /><g fill={sw < 0.5 ? '#fff' : '#DA291C'} transform={`scale(${1 - Math.sin(sw * Math.PI) * 0.15},1)`}><rect x={-40} y={-130} width={80} height={260} /><rect x={-130} y={-40} width={260} height={80} /></g></g>
      <g transform="translate(1260,560)"><path d="M-260,180 L0,-170 L260,180 Z" fill="#f7f1e3" stroke={INK2} strokeWidth={8} /><path d="M-60,180 L0,40 L60,180 Z" fill="#cbbfa6" stroke={INK2} strokeWidth={6} /><rect x={-40} y={-60} width={80} height={80} fill="#fff" stroke={INK2} strokeWidth={4} opacity={eOut((k - 200) / 30)} /><g fill="#DA291C" opacity={eOut((k - 200) / 30)}><rect x={-10} y={-50} width={20} height={60} /><rect x={-30} y={-30} width={60} height={20} /></g><text y={250} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill={INK2}>GENEVA</text></g>
      <path d="M800,500 h140 l-20,-20 M940,500 l-20,20" stroke={INK2} strokeWidth={10} fill="none" strokeLinecap="round" opacity={eOut((k - 120) / 20)} />
    </svg><Big x={960} y={880} k={k} t0={160} size={70} color="#ffd166">COLOURS SWAPPED!</Big><Peek c="NS" f={f} k={k} /></>;
  } else if (img === 'mrt') {
    const tx = lerp(-900, 2100, ((k * 7) % 3600) / 3600 * 1.0);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <rect y={0} width={W} height={330} fill="#d8c9a6" /><path d="M0,330 H1920" stroke={INK2} strokeWidth={6} />
      {[200, 700, 1300].map((x, i) => <g key={i} transform={`translate(${x},330)`}><rect x={0} y={-180} width={160} height={180} fill="#cdbb93" stroke={INK2} strokeWidth={5} /><rect x={200} y={-250} width={120} height={250} fill="#c4b085" stroke={INK2} strokeWidth={5} /></g>)}
      <g transform="translate(1020,330)"><rect x={-30} y={-90} width={60} height={90} fill="#c4b085" stroke={INK2} strokeWidth={5} /><path d="M-10,-90 L-6,-260 L6,-260 L10,-90 Z" fill="#c4b085" stroke={INK2} strokeWidth={5} /><path d="M0,-300 C9,-286 10,-272 0,-264 C-10,-272 -9,-286 0,-300 Z" fill="#e0b33c" /></g>
      <rect y={330} width={W} height={750} fill="#bfa77c" />
      <rect x={0} y={520} width={W} height={330} rx={160} fill="#3e3a33" stroke={INK2} strokeWidth={8} />
      <rect x={0} y={800} width={W} height={14} fill="#8a8170" />
      <g transform={`translate(${tx},560)`}>{[0, 1, 2].map((c) => <g key={c} transform={`translate(${c * 420},0)`}><rect width={400} height={230} rx={c === 2 ? 90 : 26} fill="#f2f2f2" stroke={INK2} strokeWidth={7} /><rect x={0} y={150} width={400} height={26} fill="#1d4e89" /><rect x={0} y={176} width={400} height={10} fill="#e63946" />{[30, 130, 230].map((wx) => <rect key={wx} x={wx} y={40} width={80} height={80} rx={12} fill="#a9d6f5" stroke={INK2} strokeWidth={4} />)}</g>)}</g>
      <g transform="translate(160,420)"><rect width={300} height={70} rx={14} fill="#1d4e89" stroke={INK2} strokeWidth={5} /><text x={150} y={50} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#fff">MRT JAKARTA</text></g>
    </svg><Big x={1500} y={300} k={k} t0={60} size={74} color="#ffd166">OPENED 2019</Big><Peek c="JP" f={f} k={k} x={1700} /></>;
  } else if (img === 'apology') {
    const ph2 = k > d * 0.48; const u2 = eOut((k - d * 0.48) / 30);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      {!ph2 && <g><path d="M0,760 Q480,720 960,760 T1920,760 V1080 H0 Z" fill="#9fb8c2" stroke={INK2} strokeWidth={6} />
        {[0, 1].map((i) => { const x = 300 + i * 800 + Math.sin(f * 0.02 + i) * 20; return <g key={i} transform={`translate(${x},${700 + Math.sin(f * 0.06 + i) * 8})`}><path d="M-200,0 H220 L170,90 H-160 Z" fill="#8a5a2b" stroke={INK2} strokeWidth={7} /><line x1={0} y1={0} x2={0} y2={-330} stroke={INK2} strokeWidth={9} /><path d="M10,-310 Q120,-260 10,-180 Z M10,-170 Q140,-110 10,-30 Z" fill="#f7f1e3" stroke={INK2} strokeWidth={5} /><g transform="translate(-60,-360) scale(0.6)"><FlagPole c="NL" x={0} y={0} w={120} f={f} /></g></g>; })}
        <g transform="translate(980,620)">{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 70},${-i * 10})`}><path d="M0,60 Q-10,0 30,-10 Q70,0 60,60 Z" fill="#c9a66b" stroke={INK2} strokeWidth={5} /><text x={30} y={44} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={14} fill={INK2}>SPICE</text></g>)}</g>
        <text x={1300} y={330} textAnchor="middle" fontFamily="Lilita" fontSize={70} fill={INK2}>1600s: THE SPICE SHIPS</text></g>}
      {ph2 && <g opacity={u2}><rect x={560} y={620} width={800} height={30} fill="#8a5a2b" stroke={INK2} strokeWidth={6} />
        <FlagPole c="ID" x={640} y={260} w={220} f={f} /><FlagPole c="NL" x={1100} y={260} w={220} f={f} />
        <text x={1500} y={240} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill={INK2}>2020: AN APOLOGY</text></g>}
    </svg>{ph2 && <><div style={{position: 'absolute', left: 520, top: 520, width: 484, height: 484, opacity: u2}}><Ball c="NL" r={100} e="sad" t={f} look={1} rot={18 * eOut((k - d * 0.55) / 30)} acc={['tulip']} blinkSeed={3} /></div><div style={{position: 'absolute', left: 940, top: 520, width: 484, height: 484, opacity: u2}}><Ball c="ID" r={100} e="calm" t={f} look={-1} acc={['bandage']} blinkSeed={5} /></div></>}</>;
  } else if (img === 'bandung') {
    const nflag = Math.min(29, Math.floor(clamp((k - 40) / 200) * 29));
    const cols = ['ID', 'IN', 'CN', 'JP', 'TH', 'PH', 'NG', 'VN', 'SA', 'MY', 'BR', 'DE', 'IT', 'FR', 'NL', 'SE', 'RU', 'SG', 'AU', 'US', 'KR', 'TH', 'PH', 'NG', 'VN', 'CN', 'IN', 'JP', 'SA'];
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform="translate(960,760)"><rect x={-520} y={-380} width={1040} height={380} fill="#f7f1e3" stroke={INK2} strokeWidth={8} /><rect x={-560} y={-420} width={1120} height={50} fill="#e9dcc0" stroke={INK2} strokeWidth={7} />{Array.from({length: 9}, (_, i) => <rect key={i} x={-480 + i * 118} y={-370} width={40} height={370} fill="#fff" stroke={INK2} strokeWidth={5} />)}<rect x={-120} y={-200} width={240} height={200} fill="#8a6a4a" stroke={INK2} strokeWidth={6} /><text y={-430} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill={INK2}>GEDUNG MERDEKA</text></g>
      <rect y={760} width={W} height={320} fill="#d8c9a6" />
      {cols.slice(0, nflag).map((c, i) => <g key={i} transform={`translate(${70 + i * 63},${800 + (i % 2) * 40}) scale(${back(clamp((k - 40 - i * (200 / 29)) / 12))})`}><line x1={0} y1={0} x2={0} y2={130} stroke={INK2} strokeWidth={4} /><g transform="translate(0,0)"><svg width={54} height={36} style={{overflow: 'visible'}}><Flag c={c} w={54} h={36} /></svg></g><rect width={54} height={36} fill="none" stroke={INK2} strokeWidth={2.5} /></g>)}
    </svg><Big x={1560} y={300} k={k} t0={30} size={82} color="#ffd166">{nflag} COUNTRIES</Big><Peek c="IN" f={f} k={k} x={1720} /></>;
  } else if (img === 'menteng') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <rect y={700} width={W} height={380} fill="#cdb98f" />
      <g transform="translate(260,700)"><rect x={0} y={-330} width={560} height={330} fill="#f2e6cc" stroke={INK2} strokeWidth={7} /><path d="M-30,-330 L280,-470 L590,-330 Z" fill="#b5523b" stroke={INK2} strokeWidth={7} />{[60, 220, 380].map((x) => <rect key={x} x={x} y={-260} width={110} height={110} fill="#a9c6d6" stroke={INK2} strokeWidth={5} />)}<rect x={230} y={-120} width={100} height={120} fill="#8a6a4a" stroke={INK2} strokeWidth={5} /><text x={280} y={-350} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={INK2}>SEKOLAH</text></g>
      <g transform={`translate(${lerp(2000, 1180, eOut((k - 20) / 60))},700)`}><rect x={0} y={-200} width={300} height={160} rx={10} fill="#4f8a8b" stroke={INK2} strokeWidth={7} /><rect x={0} y={-250} width={300} height={50} fill="#f7f1e3" stroke={INK2} strokeWidth={6} /><text x={150} y={-214} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill="#c1121f">BAKSO</text><circle cx={50} cy={-20} r={36} fill={INK2} /><circle cx={250} cy={-20} r={36} fill={INK2} /><g transform="translate(150,-120)"><path d="M-60,0 Q0,70 60,0 Z" fill="#fff" stroke={INK2} strokeWidth={5} />{[-24, 0, 24].map((x) => <circle key={x} cx={x} cy={-4} r={16} fill="#a0704a" stroke={INK2} strokeWidth={3} />)}{[0, 1, 2].map((i) => <path key={i} d={`M${-30 + i * 30},-30 q-10,-24 0,-48`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.5 + 0.4 * Math.sin(f * 0.1 + i)} />)}</g></g>
    </svg><Big x={1400} y={300} k={k} t0={d * 0.55} size={62} color="#ffd166">BAKSO & NASI GORENG ♥</Big><Peek c="US" f={f} k={k} x={1720} /></>;
  } else if (img === 'bali') {
    const lu = eOut((k - 140) / 60);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <rect width={W} height={H} fill="#cfe3d9" opacity={0.5} />
      {/* sketch map: Perth, Bali, Sydney */}
      <path d="M760,520 Q900,480 1060,560 Q1240,520 1420,600 Q1520,760 1420,900 Q1200,980 980,900 Q800,880 760,760 Z" fill="#e8c98f" stroke={INK2} strokeWidth={6} />
      <path d="M520,250 Q600,230 680,260 L700,280 Q620,300 520,280 Z" fill="#e8c98f" stroke={INK2} strokeWidth={5} />
      <circle cx={640} cy={268} r={12} fill="#c1121f" /><text x={600} y={220} fontFamily="Lilita" fontSize={42} fill={INK2}>BALI</text>
      <circle cx={800} cy={800} r={12} fill={INK2} /><text x={640} y={860} fontFamily="Lilita" fontSize={40} fill={INK2}>PERTH</text>
      <circle cx={1440} cy={820} r={12} fill={INK2} /><text x={1460} y={880} fontFamily="Lilita" fontSize={40} fill={INK2}>SYDNEY</text>
      <path d="M800,800 Q700,520 640,268" stroke="#c1121f" strokeWidth={8} fill="none" strokeDasharray="1000" strokeDashoffset={1000 * (1 - lu)} />
      <path d="M800,800 Q1120,900 1440,820" stroke={INK2} strokeWidth={8} fill="none" strokeDasharray="1000" strokeDashoffset={1000 * (1 - lu)} />
      <g opacity={lu}><rect x={560} y={500} width={200} height={56} rx={10} fill="#c1121f" /><text x={660} y={540} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill="#fff">2,600 km</text><rect x={1020} y={920} width={200} height={56} rx={10} fill={INK2} /><text x={1120} y={960} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill="#fff">3,300 km</text></g>
      {/* waves */}
      {Array.from({length: 6}, (_, i) => <path key={i} d={`M${-100 + ((i * 360 + f * 3) % 2200)},420 q40,-40 80,0 t80,0`} stroke="#4fa3c7" strokeWidth={6} fill="none" />)}
    </svg><Big x={1450} y={300} k={k} t0={30} size={76} color="#ffd166">1,000,000+ / YEAR</Big><Peek c="AU" f={f} k={k} x={300} /></>;
  } else if (img === 'whoosh') {
    const sp = Math.min(350, Math.floor(eOut((k - 30) / 120) * 350));
    body = <><svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      <rect y={720} width={W} height={360} fill="#cdb98f" />
      {Array.from({length: 14}, (_, i) => <rect key={i} x={((i * 160 - f * 30) % 2240 + 2240) % 2240 - 160} y={760} width={90} height={16} fill="#8a7a5a" />)}
      <rect y={740} width={W} height={10} fill={INK2} />
      {Array.from({length: 18}, (_, i) => <line key={i} x1={((hash(i) * W - f * 40) % W + W) % W} y1={300 + hash(i * 3) * 400} x2={((hash(i) * W - f * 40) % W + W) % W + 160} y2={300 + hash(i * 3) * 400} stroke={INK2} strokeWidth={4} opacity={0.35} />)}
      <g transform={`translate(${lerp(1900, 260, eOut(k / 60)) + Math.sin(f * 0.6) * 2},540)`}>
        <path d="M0,200 V80 Q0,0 160,0 H1400 V200 Z" fill="#f2f2f2" stroke={INK2} strokeWidth={8} />
        <path d="M0,200 V80 Q0,0 160,0 H320 Q140,40 120,200 Z" fill="#e63946" stroke={INK2} strokeWidth={6} />
        <rect x={0} y={150} width={1400} height={20} fill="#e63946" />{Array.from({length: 9}, (_, i) => <rect key={i} x={360 + i * 112} y={50} width={70} height={60} rx={10} fill="#a9d6f5" stroke={INK2} strokeWidth={4} />)}
        <text x={900} y={140} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#c1121f">WHOOSH</text>
      </g>
      <g transform="translate(1600,260)"><circle r={150} fill="#fff" stroke={INK2} strokeWidth={8} /><path d={`M0,0 L${Math.cos(Math.PI * (0.85 + sp / 350 * 1.3)) * 120},${Math.sin(Math.PI * (0.85 + sp / 350 * 1.3)) * 120}`} stroke="#c1121f" strokeWidth={10} strokeLinecap="round" /><text y={80} textAnchor="middle" fontFamily="Lilita" fontSize={58} fill={INK2}>{sp}</text><text y={118} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill={INK2}>km/h</text></g>
    </svg><Big x={700} y={340} k={k} t0={d * 0.55} size={72} color="#ffd166">JAKARTA → BANDUNG</Big><Peek c="CN" f={f} k={k} x={1660} /></>;
  } else if (img === 'kpop') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform="translate(560,540)"><rect x={-200} y={-380} width={400} height={760} rx={50} fill="#2b2b33" stroke={INK2} strokeWidth={8} /><rect x={-176} y={-340} width={352} height={680} rx={24} fill="#f7f1e3" />
        {Array.from({length: 6}, (_, i) => { const yy = 280 - ((k * 3 + i * 110) % 660); return <g key={i} transform={`translate(-150,${yy})`}><rect width={300} height={84} rx={16} fill="#fff" stroke={INK2} strokeWidth={4} /><circle cx={40} cy={42} r={24} fill={['#e63946', '#118ab2', '#ffd166'][i % 3]} /><rect x={80} y={24} width={180} height={12} rx={6} fill="#cbbfa6" /><rect x={80} y={48} width={130} height={12} rx={6} fill="#cbbfa6" /><text x={270} y={76} fontSize={26} fill="#e63946">♥</text></g>; })}
      </g>
      {[['ID', 1.0], ['JP', 0.7], ['PH', 0.6], ['US', 0.55], ['TH', 0.5]].map(([c, v], i) => <g key={i} transform={`translate(980,${260 + i * 130})`}><svg width={84} height={56} style={{overflow: 'visible'}}><Flag c={c as string} w={84} h={56} /></svg><rect width={84} height={56} fill="none" stroke={INK2} strokeWidth={3} /><rect x={110} y={6} width={700 * (v as number) * eOut((k - 30 - i * 12) / 40)} height={44} rx={10} fill={i === 0 ? '#c1121f' : '#9c8a6a'} stroke={INK2} strokeWidth={4} /><text x={124 + 700 * (v as number) * eOut((k - 30 - i * 12) / 40)} y={42} fontFamily="Lilita" fontSize={36} fill={INK2}>#{i + 1}</text></g>)}
    </svg><Big x={1380} y={905} k={k} t0={20} size={56} color="#ffd166">#1 K-POP COUNTRY</Big><Peek c="KR" f={f} k={k} x={1740} /></>;
  } else if (img === 'hajj') {
    const pu = eIO((k - 30) / Math.max(60, d - 80));
    const P0 = [1500, 760], P1 = [440, 380], C = [1000, 140];
    const bez = (t: number) => [(1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * C[0] + t * t * P1[0], (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * C[1] + t * t * P1[1]];
    const [px, py] = bez(pu); const [qx, qy] = bez(Math.min(1, pu + 0.01));
    const cnt = Math.floor(eOut((k - 40) / 160) * 241000);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <path d="M200,300 Q400,200 600,320 Q640,520 500,640 Q300,600 200,300 Z" fill="#e8c98f" stroke={INK2} strokeWidth={6} />
      <path d="M1280,700 Q1400,640 1560,700 Q1700,760 1640,820 Q1460,840 1300,780 Z" fill="#e8c98f" stroke={INK2} strokeWidth={6} />
      <circle cx={1500} cy={760} r={12} fill="#c1121f" /><text x={1440} y={880} fontFamily="Lilita" fontSize={42} fill={INK2}>JAKARTA</text>
      <circle cx={440} cy={380} r={12} fill="#006C35" /><text x={360} y={330} fontFamily="Lilita" fontSize={42} fill={INK2}>JEDDAH</text>
      <path d="M1500,760 Q1000,140 440,380" stroke={INK2} strokeWidth={6} fill="none" strokeDasharray="20 16" />
      <g transform={`translate(${px},${py}) rotate(${Math.atan2(qy - py, qx - px) * 180 / Math.PI})`}><path d="M-40,0 L40,0 M10,0 L-10,-40 M10,0 L-10,40 M-34,0 L-44,-16 M-34,0 L-44,16" stroke={INK2} strokeWidth={12} strokeLinecap="round" /><path d="M-40,0 L40,0" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></g>
    </svg><Big x={1000} y={560} k={k} t0={30} size={96} color="#ffd166">{cnt.toLocaleString('en-US')}+</Big><Peek c="SA" f={f} k={k} x={1740} /></>;
  } else if (img === 'java') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <path d="M300,900 Q500,600 760,420" stroke="#5a4632" strokeWidth={18} fill="none" />
      {Array.from({length: 7}, (_, i) => <g key={i} transform={`translate(${340 + i * 64},${860 - i * 66}) rotate(${-30 + (i % 2) * 60})`}><path d="M0,0 Q60,-50 130,0 Q60,50 0,0 Z" fill="#4f7a3a" stroke={INK2} strokeWidth={5} />{[0, 1, 2].map((j) => <circle key={j} cx={20 + j * 18} cy={-24 + (j % 2) * 10} r={14} fill="#b5232f" stroke={INK2} strokeWidth={3} />)}</g>)}
      <g transform="translate(1260,640)"><path d="M-170,-120 H170 L140,170 Q0,210 -140,170 Z" fill="#f7f1e3" stroke={INK2} strokeWidth={9} /><path d="M170,-60 Q270,-40 240,40 Q220,90 150,80" stroke={INK2} strokeWidth={14} fill="none" /><ellipse cx={0} cy={-120} rx={170} ry={36} fill="#5a3a22" stroke={INK2} strokeWidth={7} /><text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={90} fill="#5a3a22">JAVA</text>{[0, 1, 2].map((i) => <path key={i} d={`M${-60 + i * 60},-170 q-30,-60 0,-120 q30,-60 0,-120`} stroke="#8a7a6a" strokeWidth={8} fill="none" opacity={0.4 + 0.3 * Math.sin(f * 0.08 + i)} />)}</g>
    </svg><Big x={1300} y={280} k={k} t0={d * 0.5} size={78} color="#ffd166">"A CUP OF JAVA"</Big><Peek c="BR" f={f} k={k} x={200} /></>;
  } else if (img === 'asean') {
    const order = ['ID', 'TH', 'MY', 'PH', 'SG'];
    const ln = LINES.find((l) => l.start >= s.start && l.start < s.end && l.spk === 'N');
    const tN = (i: number) => ln ? (ln.start - s.start) + (ln.end - ln.start) * (0.12 + i * 0.13) : 40 + i * 30;
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <rect x={260} y={640} width={1400} height={40} fill="#8a5a2b" stroke={INK2} strokeWidth={7} /><rect x={300} y={680} width={30} height={260} fill="#8a5a2b" /><rect x={1590} y={680} width={30} height={260} fill="#8a5a2b" />
      <g transform="translate(960,560) rotate(-3)"><rect x={-260} y={-80} width={520} height={160} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={-28} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={INK2}>ASEAN DECLARATION</text><text y={14} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill={INK2}>BANGKOK · 8 AUGUST 1967</text><path d="M-200,50 q30,-20 60,0 t60,0 M20,50 q30,-20 60,0 t60,0" stroke="#1d4e89" strokeWidth={4} fill="none" /></g>
      {order.map((c, i) => { const sc = back(clamp((k - tN(i)) / 14)); return <g key={c} transform={`translate(${380 + i * 300},250) scale(${sc})`}><FlagPole c={c} x={0} y={0} w={200} f={f} /></g>; })}
    </svg><Peek c="TH" f={f} k={k} x={1780} /></>;
  } else if (img === 'borneo') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <path d="M700,260 Q860,170 1040,230 Q1180,180 1260,300 Q1320,420 1240,560 Q1220,720 1080,820 Q900,880 780,800 Q640,720 660,560 Q600,420 700,260 Z" fill="#e8c98f" stroke={INK2} strokeWidth={8} />
      <clipPath id="bor"><path d="M700,260 Q860,170 1040,230 Q1180,180 1260,300 Q1320,420 1240,560 Q1220,720 1080,820 Q900,880 780,800 Q640,720 660,560 Q600,420 700,260 Z" /></clipPath>
      <g clipPath="url(#bor)"><path d="M600,470 Q800,420 960,380 Q1120,330 1340,300 V100 H600 Z" fill="#d7a9a9" opacity={0.6} /><path d="M600,470 Q800,420 960,380 Q1120,330 1340,300" stroke={INK2} strokeWidth={6} strokeDasharray="18 12" fill="none" /></g>
      <text x={960} y={300} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill={INK2}>MALAYSIA</text><text x={960} y={660} textAnchor="middle" fontFamily="Lilita" fontSize={54} fill={INK2}>INDONESIA</text>
    </svg>
      <div style={{position: 'absolute', left: 1300 - 220, top: 260 - 220, width: 440, height: 440}}><Ball c="MY" r={90} e="happy" t={f} look={-1} rot={Math.sin(f * 0.12) * 6} acc={['songkok']} blinkSeed={2} /></div>
      <div style={{position: 'absolute', left: 600 - 220, top: 720 - 220, width: 440, height: 440}}><Ball c="ID" r={90} e="sad" t={f} look={1} lookY={-0.5} rot={Math.sin(f * 0.06) * 3} acc={['bandage']} blinkSeed={5} /></div>
      <Big x={1500} y={760} k={k} t0={d * 0.55} size={60} color="#ffd166">"KAMU NGERTI?" "FAHAM!"</Big></>;
  } else if (img === 'rendang') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform="translate(1380,460)"><rect x={-220} y={0} width={440} height={200} fill="#f2e6cc" stroke={INK2} strokeWidth={6} /><path d="M-260,0 Q-200,-60 -240,-190 Q-120,-90 0,-80 Q120,-90 240,-190 Q200,-60 260,0 Z" fill="#7a4a2a" stroke={INK2} strokeWidth={7} /><path d="M-240,-190 L-262,-230 M240,-190 L262,-230" stroke={INK2} strokeWidth={8} strokeLinecap="round" /><text y={260} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={INK2}>RUMAH GADANG</text></g>
      <g transform="translate(640,640)"><ellipse rx={360} ry={90} fill="#4f7a3a" stroke={INK2} strokeWidth={7} /><ellipse rx={300} ry={66} fill="#6a9a4a" />{Array.from({length: 14}, (_, i) => <path key={i} d={`M${-220 + (i % 7) * 70},${-30 + Math.floor(i / 7) * 40} q20,-26 46,-4 q10,26 -24,30 q-30,0 -22,-26 Z`} fill="#5a2e16" stroke={INK2} strokeWidth={4} />)}{[0, 1, 2, 3].map((i) => <path key={i} d={`M${-150 + i * 100},-60 q-20,-50 0,-100 q20,-50 0,-100`} stroke="#8a7a6a" strokeWidth={8} fill="none" opacity={0.35 + 0.3 * Math.sin(f * 0.09 + i)} />)}</g>
    </svg><Big x={640} y={420} k={k} t0={30} size={86} color="#ffd166">RENDANG</Big><Peek c="MY" f={f} k={k} x={1760} /></>;
  } else if (img === 'serumpun') {
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <path d="M960,900 Q900,700 760,540 M960,900 Q1020,700 1160,540" stroke="#6b4a2a" strokeWidth={40} fill="none" strokeLinecap="round" />
      <path d="M760,900 Q860,860 960,900 Q1060,860 1160,900 L1260,960 H660 Z" fill="#6b4a2a" stroke={INK2} strokeWidth={6} />
      {Array.from({length: 18}, (_, i) => { const a = (i / 18) * Math.PI * 2; return <circle key={i} cx={960 + Math.cos(a) * 340} cy={420 + Math.sin(a) * 200} r={110 + hash(i) * 40} fill={i % 2 ? '#5b8c45' : '#6fa456'} stroke={INK2} strokeWidth={5} />; })}
      {['makan', 'rumah', 'terima kasih', 'cinta', 'saudara'].map((w, i) => <g key={w} transform={`translate(${720 + (i % 3) * 230},${340 + Math.floor(i / 3) * 140}) scale(${back(clamp((k - 30 - i * 20) / 14))})`}><rect x={-100} y={-34} width={200} height={60} rx={14} fill="#fffaf0" stroke={INK2} strokeWidth={4} /><text y={8} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill={INK2}>{w}</text></g>)}
    </svg>
      <div style={{position: 'absolute', left: 560 - 220, top: 860 - 220, width: 440, height: 440}}><Ball c="ID" r={90} e="happy" t={f} look={1} rot={Math.sin(f * 0.06) * 4} acc={['bandage']} blinkSeed={5} /></div>
      <div style={{position: 'absolute', left: 1360 - 220, top: 860 - 220, width: 440, height: 440}}><Ball c="MY" r={90} e="happy" t={f} look={-1} rot={Math.sin(f * 0.12) * 6} acc={['songkok']} blinkSeed={2} /></div></>;
  }
  return <CutFrame k={k} label={p.label} year={p.year}>{body}</CutFrame>;
};

// ---------------------------------------------------------------- night corridor: Malaysia arrives
const Hall: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, s0 = s.start, s1 = s.end;
  const h = optAt(f, 'hall', s0, s1);
  const mx = lerp(1000, 1060, eOut((k - 10) / 80)) + (h.v === 2 ? lerp(0, 160, eOut((f - h.at) / 80)) : 0);
  const my = lerp(560, 760, eOut((k - 10) / 80));
  const mr = lerp(50, 110, eOut((k - 10) / 80));
  const lightning = lightningAt(f + 200, 1);
  const lastL = lineAt(f);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1d2236'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      <path d="M0,0 L660,300 L1260,300 L1920,0 Z" fill="#2c3350" /><path d="M0,1080 L660,720 L1260,720 L1920,1080 Z" fill="#3a4060" />
      <path d="M0,0 L660,300 L660,720 L0,1080 Z" fill="#323a5a" /><path d="M1920,0 L1260,300 L1260,720 L1920,1080 Z" fill="#2a3150" />
      <rect x={660} y={300} width={600} height={420} fill="#141a2e" stroke={INK} strokeWidth={6} />
      <g><rect x={780} y={330} width={360} height={390} fill="#22304d" stroke="#8fa3c8" strokeWidth={6} />{lightning > 0 && <rect x={780} y={330} width={360} height={390} fill="#dfe8ff" opacity={lightning * 0.8} />}<svg x={780} y={330} width={360} height={390}><Rain f={f} n={60} w={360} h={390} sp={34} slant={10} a={0.7} /></svg><line x1={960} y1={330} x2={960} y2={720} stroke="#8fa3c8" strokeWidth={5} /></g>
      {[160, 400, 1500, 1740].map((x, i) => <rect key={i} x={x} y={i < 2 ? 120 + i * 80 : 120 + (3 - i) * 80} width={40} height={i < 2 ? 700 - i * 160 : 700 - (3 - i) * 160} fill="#4a5378" opacity={0.7} />)}
      {[0, 1, 2].map((i) => <rect key={i} x={760 + i * 140} y={260 - i * 0} width={100} height={18} rx={9} fill="#e8f1ff" opacity={0.6 + 0.1 * Math.sin(f * 0.3 + i)} />)}
      {/* wet footprints */}
      {Array.from({length: 6}, (_, i) => <ellipse key={i} cx={980 + i * 30 * (h.v === 2 ? 1.6 : 1)} cy={740 + i * 50} rx={22} ry={10} fill="#5d7c9a" opacity={clamp((k - 40 - i * 15) / 20) * 0.7} />)}
      {/* nurses' desk */}
      <g transform="translate(120,620)"><rect width={560} height={260} fill="#cfd8dc" stroke={INK} strokeWidth={6} /><rect y={-30} width={600} height={40} fill="#e8eef0" stroke={INK} strokeWidth={6} /><rect x={170} y={80} width={220} height={60} rx={10} fill="#fff" stroke={INK} strokeWidth={4} /><text x={280} y={122} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={INK}>NURSES</text></g>
    </svg>
    <Char a={{c: 'NS', x: 400, y: 560, r: 100, e: lastL && lastL.spk === 'NS' && lastL.text.includes('Excuse') && f < lastL.end + 20 ? 'angry' : 'smug', look: 1}} f={f} />
    <Char a={{c: 'MY', x: mx, y: my, r: mr, e: lastL && lastL.spk === 'MY' ? 'happy' : 'calm', look: -1}} f={f} ex={{wet: 1, acc: ['helmet']}} />
    <svg style={{position: 'absolute', left: mx - 120, top: my - 140}} width={240} height={360}>{Array.from({length: 6}, (_, i) => { const ph = ((f + i * 23) % 60) / 60; return <ellipse key={i} cx={30 + i * 36} cy={110 + ph * 220} rx={5} ry={8} fill="#8fd3ff" opacity={1 - ph} />; })}</svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 960px 600px, rgba(0,0,0,0) 30%, rgba(0,0,10,.55) 100%)'}} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- the giant card
const NOTES: [string, string, number, number, number, string][] = [
  ['JP', 'Ride the MRT soon!', 300, 470, -4, '#1d4e89'], ['NL', 'Beterschap!', 760, 450, 3, '#e76f51'], ['IN', 'Get well, dost!', 1200, 470, -2, '#2a9d8f'],
  ['US', 'Bakso party soon!', 1600, 520, 4, '#1d4e89'], ['AU', 'No worries, mate', 330, 620, 3, '#2a9d8f'], ['CN', 'Fast recovery!', 760, 620, -3, '#c1121f'],
  ['KR', 'Hwaiting!!', 1240, 640, 2, '#7b2cbf'], ['SA', 'Get well, my friend', 1580, 680, -3, '#006C35'], ['BR', 'Força, amigo!', 330, 800, -2, '#2a9d8f'],
  ['PH', 'Ingat ka!', 700, 830, 4, '#1d4e89'], ['SG', 'Steady lah!', 1300, 830, -4, '#c1121f'], ['TH', 'Get well krub!', 1620, 830, 3, '#7b2cbf'],
];
const BigCardScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const open = eOut(k / 30);
  return <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg,#bfe3ff,#e9f6ff)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      {Array.from({length: 14}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={(hash(i * 5) * H - f * (1 + hash(i))) % H + (f * (1 + hash(i)) > hash(i * 5) * H ? H : 0)} r={30 + hash(i) * 40} fill={['#ffd166', '#ef476f', '#06d6a0', '#118ab2'][i % 4]} opacity={0.25} />)}
      <g transform={`translate(960,${lerp(1300, 640, open)}) rotate(${lerp(10, -1.5, open)})`}>
        <rect x={-860} y={-330} width={1720} height={690} rx={60} fill="#fffdf6" stroke={INK} strokeWidth={10} />
        <path d="M-860,-200 H860" stroke="#e8dcc0" strokeWidth={4} /><text y={-232} textAnchor="middle" fontFamily="Lilita" fontSize={84} fill="#c1121f" stroke={INK} strokeWidth={4} paintOrder="stroke">GET WELL SOON, INDONESIA!</text>
      </g>
    </svg>
    {['MY', ...CROWD].map((c, i) => <div key={c} style={{position: 'absolute', left: 150 + i * 125 - 22, top: lerp(1200, 205, eOut((k - 10 - i * 3) / 26)) + Math.sin(f * 0.1 + i) * 6 - 22, width: 88, height: 88}}><Ball c={c} r={40} e="laugh" t={f + i * 7} look={0} blinkSeed={i} rot={Math.sin(f * 0.08 + i) * 8} /></div>)}
    {NOTES.map(([c, txt, x, y, rot, col], i) => { const u = eOut((k - 30 - i * 7) / 14); const yy = y - 640 + lerp(1300, 640, open); return <div key={c} style={{position: 'absolute', left: x, top: yy, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${u})`, display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: col, whiteSpace: 'nowrap'}}><FlagDot c={c} s={36} />{txt}</div>; })}
    {(() => { const ln = LINES.find((l) => l.start >= s.start && l.start < s.end && l.spk === 'ID'); const t0 = ln ? ln.start - s.start - 30 : 120; const u = back((k - t0) / 18); const yy = 690 - 640 + lerp(1300, 640, open); return <div style={{position: 'absolute', left: 960, top: yy, transform: `translate(-50%,-50%) rotate(-3deg) scale(${u * 1.0})`, display: 'flex', alignItems: 'center', gap: 16, padding: '10px 30px', background: '#fff3b0', border: `5px solid ${INK}`, borderRadius: 20, fontFamily: 'Lilita', fontSize: 66, color: '#1d4e89'}}><FlagDot c="MY" s={60} />Lekas sembuh, saudaraku!</div>; })()}
  </AbsoluteFill>;
};

const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #3b2f6b, #15112b)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', transform: `scale(${back(k / 14)})`, fontFamily: 'Lilita', fontSize: 108, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: '4px #1b1430', textShadow: '0 8px 0 #1b1430'}}>WHO WOULD VISIT<br />YOUR COUNTRY FIRST?</div>
    {['MY', 'ID', 'JP', 'US', 'IN', 'AU', 'KR', 'BR'].map((c, i) => <Char key={c} a={{c, x: 260 + i * 200, y: 880 + (i % 2) * 24 + (1 - eOut((k - i * 3) / 16)) * 300, r: 78, e: 'laugh', look: i < 4 ? 1 : -1}} f={f + i * 13} ex={{acc: c === 'ID' ? ['bandage'] : undefined}} />)}
  </AbsoluteFill>;
};

const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'room') return <Room s={s} f={f} />;
  if (s.type === 'flash') return <Flash s={s} f={f} />;
  if (s.type === 'cut') return <CutScene s={s} f={f} />;
  if (s.type === 'hall') return <Hall s={s} f={f} />;
  if (s.type === 'bigcard') return <BigCardScene s={s} f={f} />;
  if (s.type === 'question') return <QuestionScene s={s} f={f} />;
  return null;
};
const sameSet = (a: any, b: any) => a.type === 'room' && b.type === 'room';

export const HospIndonesia: React.FC = () => {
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
