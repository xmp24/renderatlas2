// "Nadie visitó a Perú en el hospital (excepto UN país)" - countryballs, 1080p60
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
const NAME: Record<string, string> = {...TL.names, ALL: 'Todos'};
const CARDS: string[] = TL.cards; const CROWD: string[] = TL.crowd; const MSG: Record<string, string> = TL.cardmsg;
const ACC: Record<string, string[]> = {PE: ['bandage'], NS: ['nursecap'], JP: ['headband'], ES: ['beret'], CN: ['hardhat'], US: ['cap'], MX: ['sombrero'], AR: ['scarfar'], BR: ['flower'], CO: ['strawhat'], CL: ['shades'], BO: ['chullo']};
const BALL: Record<string, string> = {NS: 'CH'};
const bc = (c: string) => BALL[c] || c;
// motion personality: bob speed/amp, tilt, talk squash, phase, hop period
const STY: Record<string, {sp: number; amp: number; tilt: number; sq: number; ph: number; hopEvery: number}> = {
  PE: {sp: 0.06, amp: 3, tilt: 2.5, sq: 0.1, ph: 0, hopEvery: 0},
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
    if (l.spk === spk || (l.spk === 'ALL' && spk !== 'N' && spk !== 'PE')) return l.env[f - l.start] || 0;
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
  const col = narr ? '#ffd166' : l.spk === 'NS' ? '#ff8a80' : l.spk === 'PE' ? '#8fd3ff' : '#b9f6ca';
  return <div style={{position: 'absolute', left: 40, top: 26, width: 1080, transform: `translateY(${(1 - pop) * -14}px)`, opacity: pop}}>
    <Glass style={{padding: '14px 26px 18px 26px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4}}>
        {!narr && !isAll && <FlagDot c={bc(l.spk)} s={32} />}
        {isAll && <div style={{display: 'flex'}}>{['BO', ...CROWD.slice(0, 8)].map((c, i) => <div key={c} style={{marginLeft: i ? -10 : 0}}><FlagDot c={c} s={28} /></div>)}</div>}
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
const Skyline: React.FC<{f: number; L: Light; w: number; h: number; lightning: number}> = ({f, L, w, h, lightning}) => {
  const dark = L.night + L.storm + L.party * 0.8;
  const sky = dark > 0.5 ? (L.storm > 0.5 ? '#1c2340' : '#1f2a4f') : L.eve > 0.5 ? '#c98a72' : '#9aa7b8';
  const sky2 = dark > 0.5 ? '#2c3a66' : L.eve > 0.5 ? '#e7b48a' : '#c4ccd8';
  const bld = dark > 0.5 ? '#141a30' : L.eve > 0.5 ? '#6d5566' : '#6f7b8e';
  const B = [[0, 150, 70], [60, 210, 55], [110, 120, 80], [180, 240, 50], [222, 170, 66], [282, 200, 48], [322, 140, 70]];
  return <g>
    <rect width={w} height={h} fill={sky} /><rect y={h * 0.45} width={w} height={h * 0.55} fill={sky2} opacity={0.6} />
    {lightning > 0 && <rect width={w} height={h} fill="#e8eeff" opacity={lightning * 0.8} />}
    {/* Lima: cathedral towers */}
    <g transform={`translate(${w * 0.55},${h})`}>{[-40, 40].map((dx) => <g key={dx}><rect x={dx - 18} y={-170} width={36} height={170} fill={bld} /><rect x={dx - 22} y={-186} width={44} height={18} fill={bld} /><path d={`M${dx - 14},-186 Q${dx},-226 ${dx + 14},-186 Z`} fill={bld} /><rect x={dx - 2} y={-240} width={4} height={30} fill={bld} /></g>)}<rect x={-30} y={-110} width={60} height={110} fill={bld} /></g>
    {B.map(([x, bh, bw], i) => <g key={i}><rect x={x} y={h - bh} width={bw} height={bh} fill={bld} />
      {Array.from({length: Math.floor(bh / 26)}, (_, r) => Array.from({length: Math.floor(bw / 18)}, (_, c2) => { const on = hash(i * 100 + r * 10 + c2) > 0.45; return <rect key={r + '_' + c2} x={x + 6 + c2 * 18} y={h - bh + 10 + r * 26} width={8} height={10} fill={dark > 0.5 ? (on ? '#ffd27a' : '#232a45') : '#8d99ab'} opacity={dark > 0.5 ? (on ? 0.9 : 1) : 0.45} />; }))}
    </g>)}
    {L.storm > 0.3 && <Rain f={f} n={45} w={w} h={h} sp={14} slant={2} a={0.4} />}
  </g>;
};
const lightningAt = (f: number, storm: number) => { if (storm < 2) return 0; const p = f % 420; return p < 6 ? 1 : p > 12 && p < 18 ? 0.6 : 0; };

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
      <div style={{position: 'absolute', left: 18, top: 18, padding: '6px 16px', borderRadius: 12, background: INK, color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, letterSpacing: 1.5}}>TE MANDÓ UNA TARJETA</div>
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
      <div style={{fontFamily: 'Lilita', fontSize: 27, color: '#c1121f', textAlign: 'center'}}>¿QUIÉN VISITÓ A PERÚ?</div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: INK, marginTop: 4}}><span>✉ Tarjetas</span><span style={{fontFamily: 'Lilita', fontSize: 40, transform: `scale(${bump})`}}>{n}</span></div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: INK}}><span>♥ Visitas</span><span style={{fontFamily: 'Lilita', fontSize: 40, color: v ? '#2a9d8f' : '#c1121f', transform: `scale(${vb})`}}>{v}</span></div>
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

// crowd layout for the finale (each with its own entry path)
const CROWD_POS: Record<string, [number, number, number]> = {
  BO: [1170, 640, 100], US: [1010, 905, 90], JP: [1260, 905, 82], ES: [1560, 770, 86], MX: [1830, 720, 84], AR: [760, 930, 88], CN: [240, 930, 84],
  BR: [470, 945, 82], CO: [1420, 990, 80], CL: [1690, 560, 76],
};
const crowdEnter = (c: string, k: number, tx: number, ty: number) => {
  const i = CROWD.indexOf(c); const d0 = i * 6;
  const u = clamp((k - d0) / (c === 'CL' ? 60 : c === 'US' ? 34 : c === 'JP' ? 30 : 42));
  const sx = 1640, sy = 640;
  let x = lerp(sx, tx, c === 'CN' ? Math.floor(u * 5) / 5 + eOut((u * 5) % 1) / 5 : c === 'CL' ? u : eOut(u)), y = lerp(sy, ty, eOut(u));
  let rot = 0;
  if (c === 'US') y -= Math.sin(u * Math.PI) * 300;
  if (c === 'MX') rot = (1 - u) * -360;
  if (c === 'BR') rot = (1 - eOut(u)) * 540;
  if (c === 'CO' || c === 'AR') y -= Math.abs(Math.sin(u * Math.PI * 3)) * 60 * (1 - u);
  if (c === 'ES') y -= Math.sin(u * Math.PI) * 120;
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
  // Peru looks at whoever talks
  let look = 0.6;
  if (lastL && f < lastL.end + 30) { if (cardOn || lastL.spk === 'NS' || lastL.spk === 'BO' || crowd) look = 1.2; else if (lastL.spk === 'N') look = 0.2; }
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
        <text x={135} y={38} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={24} fill={INK}>HORARIO DE VISITAS</text>
        <text x={135} y={74} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#c1121f">14:00 – 20:00</text>
        {closed && <g transform="translate(135,48) rotate(-8)"><rect x={-118} y={-34} width={236} height={68} rx={8} fill="#fff" stroke="#e63946" strokeWidth={6} /><text y={18} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill="#e63946">CERRADO</text></g>}
      </g>
      <g transform="translate(1040,0)"><line x1={0} y1={170} x2={0} y2={790} stroke="#7d8396" strokeWidth={8} /><path d="M-40,790 h80" stroke="#7d8396" strokeWidth={8} /><rect x={-26} y={176} width={52} height={74} rx={14} fill="#dff3ff" stroke={INK} strokeWidth={4} opacity={0.95} /><rect x={-22} y={210} width={44} height={36} rx={10} fill="#9fd8ff" opacity={0.7} /><path d="M0,250 Q-30,400 -250,520" stroke="#aac" strokeWidth={3} fill="none" /></g>
      {/* door */}
      <g transform="translate(1500,170)">
        <rect x={-14} y={-14} width={308} height={600} fill="#e8e2d4" stroke={INK} strokeWidth={6} />
        <rect width={280} height={572} fill="#2d3142" />
        <g transform={`translate(0,0) scale(${1 - doorOpen * 0.78},1)`}><rect width={280} height={572} fill="#cfd8dc" stroke={INK} strokeWidth={5} /><rect x={60} y={60} width={160} height={150} rx={8} fill="#a9c6d6" stroke={INK} strokeWidth={4} /><circle cx={240} cy={300} r={12} fill="#9aa" stroke={INK} strokeWidth={3} /><text x={140} y={262} textAnchor="middle" fontFamily="Lilita" fontSize={34} fill={INK}>12</text></g>
      </g>
      {/* visitor chair + spotlight */}
      {!crowd && !cast.includes('BO') && <ellipse cx={1170} cy={600} rx={150} ry={300} fill="url(#spot)" opacity={0.6 + 0.2 * dark} />}
      <g transform="translate(1080,560)">
        <rect x={0} y={0} width={180} height={150} rx={18} fill="#5d7a8c" stroke={INK} strokeWidth={5} />
        <rect x={-10} y={140} width={200} height={40} rx={10} fill="#4b6576" stroke={INK} strokeWidth={5} />
        <line x1={12} y1={180} x2={12} y2={260} stroke={INK} strokeWidth={8} /><line x1={168} y1={180} x2={168} y2={260} stroke={INK} strokeWidth={8} />
        <rect x={40} y={34} width={100} height={36} rx={6} fill="#fff" stroke={INK} strokeWidth={3} /><text x={90} y={60} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={19} fill={INK}>VISITAS</text>
      </g>
      {/* nightstand with mini cards */}
      <g transform="translate(110,640)"><rect width={220} height={200} rx={10} fill="#e8e2d4" stroke={INK} strokeWidth={5} /><rect x={20} y={70} width={180} height={50} rx={6} fill="#d6cfbf" stroke={INK} strokeWidth={3} /><rect x={20} y={130} width={180} height={50} rx={6} fill="#d6cfbf" stroke={INK} strokeWidth={3} />
        {(dark > 0.3) && <ellipse cx={170} cy={-60} rx={240} ry={200} fill="url(#lamp)" opacity={dark} />}
        <path d="M150,0 v-50 M130,-50 h40 l-10,-40 h-20 Z" stroke={INK} strokeWidth={4} fill="#ffe8a3" />
        {tea.v && <g transform="translate(40,-46)"><rect width={50} height={46} rx={8} fill="#fff" stroke={INK} strokeWidth={4} /><rect x={4} y={10} width={42} height={30} fill="#6a2c70" /><path d="M50,12 q16,6 0,20" stroke={INK} strokeWidth={4} fill="none" />{[0, 1].map((i) => <path key={i} d={`M${14 + i * 18},0 q-8,-14 0,-28`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.6 + 0.3 * Math.sin(f * 0.1 + i)} />)}</g>}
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
          {nShown > 0 && <text x={110} y={10} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={20} fill="#c1121f" transform="rotate(4 110 10)">{nShown >= 3 ? '¡ÁNIMO!' : '♥'}</text>}
          {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={258} cy={-24 + i * 12} r={8} fill="#fbfaf5" stroke={INK} strokeWidth={3} />)}
        </g>
      </g>
      {/* mini cards on the windowsill */}
      {CARDS.map((c, i) => { if (i >= nShown) return null; const wig = (tcK >= 0 && c === 'JP') ? Math.sin(tcK * 0.3) * 10 : Math.sin(f * 0.04 + i) * 1.5; return <g key={c} transform={`translate(${30 + (i % 7) * 50},${i < 7 ? 432 : 380}) `}><MiniCard c={c} w={44} wig={wig} /></g>; })}
    </svg>
    {/* Peru in bed */}
    <Char a={{c: 'PE', x: 500, y: 556 + hopY, r: 118, e: eID, look, lookY: -0.1}} f={f} ex={{acc: crowd ? ['bandage', 'partyhat'] : ['bandage'], rot: -6}} />
    {/* Malaysia in the visitor chair (after the visit) */}
    {cast.includes('BO') && (() => {
      const ent = p.enter === 'BO' ? eOut(k / 60) : 1;
      const x = lerp(1640, 1170, ent), y = lerp(700, 600, ent) - Math.abs(Math.sin(ent * Math.PI * 3)) * 40 * (1 - ent);
      const wet = crowd ? 0 : 1;
      const myE: Expr = crowd ? 'laugh' : (lastL && lastL.spk === 'BO' && f < lastL.end + 20 ? 'happy' : 'calm');
      return <>
        <Char a={{c: 'BO', x, y, r: 104, e: myE, look: -1}} f={f} ex={{wet, acc: crowd ? ['chullo', 'partyhat'] : ['chullo', 'scarf']}} />
        {!crowd && <svg style={{position: 'absolute', left: x - 120, top: y - 140}} width={240} height={360}>{Array.from({length: 6}, (_, i) => { const ph = ((f + i * 23) % 60) / 60; return <ellipse key={i} cx={30 + i * 36} cy={110 + ph * 220} rx={5} ry={8} fill="#8fd3ff" opacity={1 - ph} />; })}</svg>}
        {food.v && !crowd && <svg style={{position: 'absolute', left: x + 70, top: y + 20}} width={150} height={110} viewBox="0 0 150 110"><ellipse cx={75} cy={86} rx={70} ry={18} fill="#fff" stroke={INK} strokeWidth={4} />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${30 + i * 45},${70 - (i === 1 ? 14 : 0)})`}><path d="M-26,0 Q-24,-34 0,-36 Q24,-34 26,0 Z" fill="#d9822b" stroke={INK} strokeWidth={4} /><path d="M-18,-30 q4,-8 8,0 q4,-8 8,0 q4,-8 8,0 q4,-8 8,0" stroke="#a0561a" strokeWidth={4} fill="none" /></g>)}{[0, 1].map((i) => <path key={i} d={`M${50 + i * 40},30 q-8,-14 0,-28`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.7} />)}</svg>}
      </>;
    })()}
    {/* nurse */}
    {nurseSmooth > -900 && <Char a={{c: 'NS', x: nurseSmooth, y: nurseY, r: 96, e: lastL && lastL.spk === 'NS' && lastL.o && lastL.o.angry ? 'angry' : crowd && !final ? 'shock' : 'calm', look: -1}} f={f} />}
    {/* crowd */}
    {crowd && CROWD.map((c) => {
      const [tx, ty, r] = CROWD_POS[c];
      const en = crowdScene && s.start === crowdScene.start ? crowdEnter(c, k, tx, ty) : {x: tx, y: ty, rot: 0, vis: true};
      if (!en.vis) return null;
      return <Char key={c} a={{c, x: en.x, y: en.y, r, e: c === 'CL' || c === 'JP' || c === 'BO' ? 'happy' : 'laugh', look: c === 'CN' || c === 'AR' || c === 'BR' ? 1 : -1}} f={f + CROWD.indexOf(c) * 11} ex={{rot: en.rot}} />;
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
const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p, u = k / Math.max(1, d);
  const cam = `scale(${1.02 + 0.06 * u}) translate(${-20 * u}px,0)`;
  let body: any = null;
  const img = p.img;
  const svg = (ch: any) => <svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>{ch}</svg>;
  if (img === 'redcross') {
    const sw = eIO((k - 150) / 50);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform="translate(560,500)"><rect x={-200} y={-200} width={400} height={400} rx={20} fill={sw < 0.5 ? '#DA291C' : '#fff'} stroke={INK2} strokeWidth={8} transform={`scale(${1 - Math.sin(sw * Math.PI) * 0.15},1)`} /><g fill={sw < 0.5 ? '#fff' : '#DA291C'} transform={`scale(${1 - Math.sin(sw * Math.PI) * 0.15},1)`}><rect x={-40} y={-130} width={80} height={260} /><rect x={-130} y={-40} width={260} height={80} /></g></g>
      <g transform="translate(1260,560)"><path d="M-260,180 L0,-170 L260,180 Z" fill="#f7f1e3" stroke={INK2} strokeWidth={8} /><path d="M-60,180 L0,40 L60,180 Z" fill="#cbbfa6" stroke={INK2} strokeWidth={6} /><rect x={-40} y={-60} width={80} height={80} fill="#fff" stroke={INK2} strokeWidth={4} opacity={eOut((k - 200) / 30)} /><g fill="#DA291C" opacity={eOut((k - 200) / 30)}><rect x={-10} y={-50} width={20} height={60} /><rect x={-30} y={-30} width={60} height={20} /></g><text y={250} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill={INK2}>GINEBRA</text></g>
      <path d="M800,500 h140 l-20,-20 M940,500 l-20,20" stroke={INK2} strokeWidth={10} fill="none" strokeLinecap="round" opacity={eOut((k - 120) / 20)} />
    </svg><Big x={960} y={880} k={k} t0={160} size={70} color="#ffd166">¡COLORES AL REVÉS!</Big><Peek c="NS" f={f} k={k} /></>;
  } else if (img === 'machu') {
    body = <>{svg(<>
      <path d="M200,900 C400,560 560,420 700,380 C840,340 900,420 1000,520 C1100,600 1300,640 1720,900 Z" fill="#7fa86a" stroke={INK2} strokeWidth={7} />
      <path d="M1180,760 C1240,520 1320,300 1400,250 C1470,220 1520,320 1580,480 C1640,640 1700,720 1760,760 Z" fill="#5d8a52" stroke={INK2} strokeWidth={7} />
      {Array.from({length: 6}, (_, i) => <rect key={i} x={460 + i * 18} y={560 + i * 46} width={640 - i * 36} height={30} fill="#a6b07e" stroke={INK2} strokeWidth={4} opacity={eOut((k - 10 - i * 6) / 20)} />)}
      {Array.from({length: 7}, (_, i) => <g key={i} transform={`translate(${560 + (i % 4) * 110},${470 + Math.floor(i / 4) * 70}) scale(${back((k - 30 - i * 5) / 14)})`}><rect x={-38} y={-26} width={76} height={50} fill="#cbbd98" stroke={INK2} strokeWidth={4} /><path d="M-46,-26 L0,-60 L46,-26 Z" fill="#8b6a45" stroke={INK2} strokeWidth={4} /></g>)}
      <Pop k={k} t0={70} x={1460} y={170}><circle r={90} fill="#ffd166" stroke={INK2} strokeWidth={7} /><text y={-8} textAnchor="middle" fontFamily="Lilita" fontSize={54} fill={INK2}>7</text><text y={36} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={22} fill={INK2}>MARAVILLAS</text></Pop>
      <Pop k={k} t0={50} x={1040} y={250} r={-6}><rect x={-150} y={-50} width={300} height={100} rx={14} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={46} fill="#1d4e89">UNESCO 1983</text></Pop>
    </>)}<Peek c="PE" f={f} k={k} x={1720} e="proud" /></>;
  } else if (img === 'nikkei') {
    const sx = lerp(-400, 1100, eOut(k / 160));
    body = <>{svg(<>
      <rect y={700} width={W} height={380} fill="#6fa3c7" />{Array.from({length: 9}, (_, i) => <path key={i} d={`M${i * 240 - (f * 2) % 240},740 q60,-20 120,0 t120,0`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.6} />)}
      <g transform={`translate(${sx},700)`}><path d="M-260,0 L260,0 L210,90 L-210,90 Z" fill="#7a3b2e" stroke={INK2} strokeWidth={7} /><rect x={-150} y={-70} width={220} height={70} fill="#efe3c8" stroke={INK2} strokeWidth={6} /><rect x={-40} y={-170} width={36} height={100} fill="#3b2f24" /><rect x={-60} y={-190} width={76} height={24} fill="#c1121f" stroke={INK2} strokeWidth={4} />
        <g transform="translate(120,-120)"><line y1={0} y2={110} stroke={INK2} strokeWidth={5} /><svg x={0} y={0} width={90} height={60}><Flag c="JP" w={90} h={60} /></svg><rect width={90} height={60} fill="none" stroke={INK2} strokeWidth={3} /></g>
        <text y={60} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#ffd166">SAKURA MARU</text></g>
      <Pop k={k} t0={150} x={1450} y={320}><rect x={-230} y={-100} width={460} height={200} rx={20} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={-20} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#c1121f">CEVICHE NIKKEI</text><text y={50} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={INK2}>PERÚ + JAPÓN</text></Pop>
    </>)}<Big x={600} y={330} k={k} t0={30} size={110}>1899</Big></>;
  } else if (img === 'papa') {
    const cols = ['#7b4b2a', '#c98b4b', '#6a2c70', '#e0b84c', '#b5442b', '#3b2f24', '#d99a6c', '#8e5c9e'];
    body = <>{svg(<>
      <path d="M0,820 L300,520 L520,700 L760,420 L1000,680 L1240,460 L1500,700 L1920,560 L1920,1080 L0,1080 Z" fill="#9aa77a" stroke={INK2} strokeWidth={6} />
      {Array.from({length: 40}, (_, i) => { const x = 140 + (i % 10) * 170 + (Math.floor(i / 10) % 2) * 80, y = 640 + Math.floor(i / 10) * 100; return <g key={i} transform={`translate(${x},${y}) scale(${back((k - 10 - i * 2.2) / 12)}) rotate(${hash(i) * 60 - 30})`}><ellipse rx={50 + hash(i * 3) * 20} ry={34 + hash(i * 5) * 10} fill={cols[i % cols.length]} stroke={INK2} strokeWidth={5} />{[0, 1, 2].map((j) => <circle key={j} cx={-20 + j * 20} cy={-6 + (j % 2) * 10} r={3} fill={INK2} opacity={0.5} />)}</g>; })}
    </>)}<Big x={1200} y={270} k={k} t0={60} size={150} color="#6a2c70">+<Num k={k} t0={60} to={3000} /></Big><Big x={1200} y={410} k={k} t0={90} size={60} color={INK2} rot={0}>VARIEDADES DE PAPA</Big></>;
  } else if (img === 'culinary') {
    body = <>{svg(<>
      {Array.from({length: 8}, (_, i) => { const yr = 2012 + i; const x = 220 + i * 210; return <Pop key={i} k={k} t0={20 + i * 12} x={x} y={600}><path d="M-60,-120 h120 v40 q0,70 -60,84 q-60,-14 -60,-84 Z" fill="#ffd166" stroke={INK2} strokeWidth={6} /><rect x={-14} y={4} width={28} height={40} fill="#ffd166" stroke={INK2} strokeWidth={5} /><rect x={-50} y={44} width={100} height={30} rx={6} fill="#8d5a2b" stroke={INK2} strokeWidth={5} /><text y={-60} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill={INK2}>{yr}</text></Pop>; })}
    </>)}<Big x={960} y={260} k={k} t0={130} size={96}>8 AÑOS SEGUIDOS</Big><Peek c="PE" f={f} k={k} x={1700} e="proud" /></>;
  } else if (img === 'sanmartin') {
    body = <>{svg(<>
      <rect x={300} y={360} width={1320} height={460} fill="#e9d8b4" stroke={INK2} strokeWidth={7} />
      {Array.from({length: 9}, (_, i) => <rect key={i} x={340 + i * 140} y={420} width={70} height={130} rx={34} fill="#9c7b55" stroke={INK2} strokeWidth={5} />)}
      <rect x={260} y={330} width={1400} height={40} fill="#c9b48a" stroke={INK2} strokeWidth={6} />
      <FlagPole c="PE" x={960} y={180} w={300} f={f} s={eOut((k - 20) / 40)} />
      <Pop k={k} t0={60} x={960} y={720}><rect x={-330} y={-60} width={660} height={120} rx={18} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={18} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#c1121f">28 DE JULIO DE 1821</text></Pop>
    </>)}<Peek c="AR" f={f} k={k} x={1700} e="proud" /><Peek c="PE" f={f} k={k} x={240} e="happy" /></>;
  } else if (img === 'amazon') {
    const L = clamp((k - 10) / 120);
    const pts = [[420, 760], [520, 640], [700, 600], [880, 520], [1080, 500], [1260, 430], [1480, 420], [1700, 360], [1900, 330]];
    const dd = pts.map((q, i) => (i ? 'L' : 'M') + q[0] + ',' + q[1]).join(' ');
    body = <>{svg(<>
      <path d="M200,1080 L200,900 L340,700 L460,800 L560,620 L640,820 L700,1080 Z" fill="#a39b8a" stroke={INK2} strokeWidth={6} />
      {Array.from({length: 26}, (_, i) => <circle key={i} cx={760 + (i % 9) * 140} cy={640 + Math.floor(i / 9) * 140 + (i % 2) * 30} r={70} fill={i % 2 ? '#4e8f5a' : '#3f7d4f'} stroke={INK2} strokeWidth={4} />)}
      <path d={dd} stroke="#4f8fc6" strokeWidth={34} fill="none" strokeLinecap="round" strokeDasharray={3000} strokeDashoffset={3000 * (1 - L)} />
      <path d={dd} stroke="#8fc8f0" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={3000} strokeDashoffset={3000 * (1 - L)} />
      <Pop k={k} t0={20} x={420} y={680}><circle r={22} fill="#c1121f" stroke="#fff" strokeWidth={5} /><text y={-40} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill={INK2}>NACE AQUÍ</text></Pop>
    </>)}<Big x={1300} y={300} k={k} t0={120} size={84} color="#1d4e89">+60% DEL PERÚ ES SELVA</Big></>;
  } else if (img === 'yale') {
    const fly = (i: number) => clamp((k - 70 - i * 10) / 60);
    body = <>{svg(<>
      <g transform="translate(360,620)"><rect x={-200} y={-200} width={400} height={300} fill="#c9c2b0" stroke={INK2} strokeWidth={7} /><path d="M-230,-200 L0,-330 L230,-200 Z" fill="#1d3a6b" stroke={INK2} strokeWidth={7} /><text y={-230} textAnchor="middle" fontFamily="Lilita" fontSize={50} fill="#fff">YALE</text>{[-120, 0, 120].map((x) => <rect key={x} x={x - 26} y={-150} width={52} height={190} fill="#e8e2d4" stroke={INK2} strokeWidth={5} />)}</g>
      <g transform="translate(1560,640)"><path d="M-260,120 C-200,-40 -60,-160 20,-180 C100,-160 200,-40 260,120 Z" fill="#7fa86a" stroke={INK2} strokeWidth={7} /><text y={180} textAnchor="middle" fontFamily="Lilita" fontSize={50} fill={INK2}>CUSCO</text></g>
      {Array.from({length: 6}, (_, i) => { const t = eIO(fly(i)); const x = lerp(420, 1500, t), y = lerp(560, 560, t) - Math.sin(t * Math.PI) * 260; return <g key={i} transform={`translate(${x + i * 18},${y}) rotate(${t * 360})`}><path d="M-30,20 Q-36,-24 0,-30 Q36,-24 30,20 Z" fill="#c08552" stroke={INK2} strokeWidth={5} /><path d="M-18,0 h36" stroke={INK2} strokeWidth={4} /></g>; })}
    </>)}<Big x={1100} y={330} k={k} t0={20} size={100}>1912 → 2011</Big></>;
  } else if (img === 'chifa') {
    body = <>{svg(<>
      <rect x={260} y={300} width={1400} height={560} fill="#c1121f" stroke={INK2} strokeWidth={8} />
      <rect x={220} y={240} width={1480} height={90} fill="#ffd166" stroke={INK2} strokeWidth={7} /><text x={960} y={305} textAnchor="middle" fontFamily="Lilita" fontSize={70} fill="#c1121f">CHIFA</text>
      {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${420 + i * 360},${420 + Math.sin(f * 0.05 + i) * 6})`}><ellipse rx={40} ry={56} fill="#e63946" stroke={INK2} strokeWidth={5} /><rect x={-20} y={-70} width={40} height={14} fill="#ffd166" /><rect x={-20} y={56} width={40} height={14} fill="#ffd166" /></g>)}
      <Pop k={k} t0={30} x={700} y={700}><ellipse rx={200} ry={60} fill="#fff" stroke={INK2} strokeWidth={6} /><ellipse cy={-30} rx={150} ry={70} fill="#e8c06a" stroke={INK2} strokeWidth={5} />{Array.from({length: 12}, (_, i) => <circle key={i} cx={-110 + (i % 6) * 44} cy={-40 + Math.floor(i / 6) * 30} r={9} fill={i % 3 ? '#fff6d6' : '#3f7d4f'} />)}</Pop>
      <Pop k={k} t0={70} x={1260} y={700}><rect x={-220} y={-80} width={440} height={160} rx={18} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={-8} textAnchor="middle" fontFamily="Lilita" fontSize={48} fill="#c1121f">ARROZ CHAUFA</text><text y={46} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill={INK2}>PERÚ + CHINA</text></Pop>
    </>)}<Big x={1500} y={160} k={k} t0={110} size={80} color="#ffd166">DESDE 1849</Big></>;
  } else if (img === 'leticia') {
    const C = [['PE', 760, 560], ['CO', 1120, 470], ['BR', 1160, 760]] as const;
    body = <>{svg(<>
      {Array.from({length: 30}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={300 + hash(i * 7) * 780} r={60 + hash(i) * 50} fill={i % 2 ? '#4e8f5a' : '#5d9c66'} opacity={0.7} />)}
      <path d="M200,700 C500,640 800,700 960,640 C1120,580 1400,620 1720,560" stroke="#4f8fc6" strokeWidth={60} fill="none" strokeLinecap="round" />
      <path d="M960,640 L960,200 M960,640 L1700,900 M960,640 L240,960" stroke="#c1121f" strokeWidth={8} strokeDasharray="26 18" strokeDashoffset={-f * 2} />
      <Pop k={k} t0={20} x={960} y={640}><circle r={30} fill="#ffd166" stroke={INK2} strokeWidth={6} /></Pop>
    </>)}{C.map(([c, x, y], i) => <div key={c} style={{position: 'absolute', left: x - 220, top: y - 220 + (1 - eOut((k - 30 - i * 12) / 20)) * 600, width: 440, height: 440}}><Ball c={c} r={90} e="happy" t={f + i * 9} look={c === 'PE' ? 1 : -1} rot={Math.sin(f * 0.06 + i) * 5} blinkSeed={i} acc={ACC[c] || []} /></div>)}<Big x={1150} y={940} k={k} t0={70} size={64} color="#1d4e89">LETICIA · TABATINGA · SANTA ROSA</Big></>;
  } else if (img === 'pisco') {
    body = <>{svg(<>
      <rect y={740} width={W} height={340} fill="#e3cf9f" />
      {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${200 + i * 160},${760})`}><path d="M0,0 Q-30,-120 0,-200 Q30,-120 0,0" fill="#5d8a52" stroke={INK2} strokeWidth={4} />{[0, 1, 2].map((j) => <circle key={j} cx={-10 + j * 10} cy={-60 - j * 30} r={14} fill="#6a2c70" stroke={INK2} strokeWidth={3} />)}</g>)}
      <Pop k={k} t0={20} x={1280} y={560}><path d="M-60,180 L-60,-40 Q-60,-90 -20,-110 L-20,-200 L20,-200 L20,-110 Q60,-90 60,-40 L60,180 Z" fill="#dfeef2" stroke={INK2} strokeWidth={7} opacity={0.95} /><rect x={-60} y={10} width={120} height={110} fill="#fffaf0" stroke={INK2} strokeWidth={5} /><text y={78} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#c1121f">PISCO</text></Pop>
      <Pop k={k} t0={50} x={1520} y={640}><path d="M-50,-90 L50,-90 L30,80 L-30,80 Z" fill="#f8f1d8" stroke={INK2} strokeWidth={6} /><ellipse cy={-90} rx={50} ry={14} fill="#fffdf0" stroke={INK2} strokeWidth={5} /></Pop>
      <Pop k={k} t0={80} x={500} y={300} r={-4}><rect x={-230} y={-60} width={460} height={120} rx={18} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={18} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill={INK2}>📍 PISCO, ICA</text></Pop>
    </>)}<Peek c="PE" f={f} k={k} x={240} e="proud" /><Peek c="CL" f={f} k={k} x={1720} e="smug" /></>;
  } else if (img === 'titicaca') {
    body = <>{svg(<>
      <path d="M0,520 L240,300 L420,440 L640,240 L860,420 L1080,260 L1300,430 L1520,280 L1920,460 L1920,600 L0,600 Z" fill="#9aa7b8" stroke={INK2} strokeWidth={6} />
      <path d="M0,560 C400,520 800,600 1200,540 C1500,500 1700,560 1920,540 L1920,1080 L0,1080 Z" fill="#3f78b5" />
      {Array.from({length: 12}, (_, i) => <path key={i} d={`M${(i * 170 + f * 1.5) % 2000 - 80},${700 + (i % 4) * 80} q40,-14 80,0`} stroke="#bfe0ff" strokeWidth={5} fill="none" />)}
      <g transform={`translate(${900 + Math.sin(f * 0.02) * 30},760)`}><path d="M-140,0 Q0,60 140,0 L120,-20 Q0,20 -120,-20 Z" fill="#d9b25c" stroke={INK2} strokeWidth={5} /><path d="M-130,-14 Q-150,-50 -120,-70 M130,-14 Q150,-50 120,-70" stroke="#d9b25c" strokeWidth={14} fill="none" /><path d="M0,-20 V-150 L70,-60 Z" fill="#f4ecd8" stroke={INK2} strokeWidth={4} /></g>
      <line x1={960} y1={560} x2={960} y2={1080} stroke="#fff" strokeWidth={6} strokeDasharray="20 16" opacity={0.6} />
    </>)}<Big x={1350} y={300} k={k} t0={20} size={140} color="#1d4e89"><Num k={k} t0={20} to={3812} /> m</Big><Peek c="PE" f={f} k={k} x={320} e="sad" /><Peek c="BO" f={f} k={k} x={1600} e="calm" /></>;
  } else if (img === 'altoperu') {
    const m = eIO((k - 110) / 50);
    body = <>{svg(<>
      <g transform="translate(960,560)">
        <path d={`M${-420 + m * 20},-260 L${-60 + m * 20},-300 L${-20 + m * 20},220 L${-360 + m * 20},260 Z`} fill="#f1c9c9" stroke={INK2} strokeWidth={7} />
        <path d={`M${60 - m * 20},-300 L${420 - m * 20},-240 L${380 - m * 20},260 L${20 - m * 20},220 Z`} fill="#f6e6a8" stroke={INK2} strokeWidth={7} />
        <text x={-230} y={10} textAnchor="middle" fontFamily="Lilita" fontSize={54} fill={INK2}>BAJO PERÚ</text>
        <text x={230} y={10} textAnchor="middle" fontFamily="Lilita" fontSize={54} fill={INK2}>{k < 160 ? 'ALTO PERÚ' : 'BOLIVIA'}</text>
      </g>
      <Pop k={k} t0={170} x={960} y={900}><rect x={-380} y={-50} width={760} height={100} rx={18} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={16} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#c1121f">CONFEDERACIÓN 1836–1839</text></Pop>
    </>)}<Peek c="PE" f={f} k={k} x={240} e="happy" /><Peek c="BO" f={f} k={k} x={1700} e="happy" /></>;
  }
  return <CutFrame k={k} label={p.label} year={p.year}>{body}<Stamp k={k} /></CutFrame>;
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
      <g><rect x={780} y={330} width={360} height={390} fill="#22304d" stroke="#8fa3c8" strokeWidth={6} />{lightning > 0 && <rect x={780} y={330} width={360} height={390} fill="#dfe8ff" opacity={lightning * 0.8} />}<svg x={780} y={330} width={360} height={390}><Rain f={f} n={40} w={360} h={390} sp={14} slant={2} a={0.45} /></svg><line x1={960} y1={330} x2={960} y2={720} stroke="#8fa3c8" strokeWidth={5} /></g>
      {[160, 400, 1500, 1740].map((x, i) => <rect key={i} x={x} y={i < 2 ? 120 + i * 80 : 120 + (3 - i) * 80} width={40} height={i < 2 ? 700 - i * 160 : 700 - (3 - i) * 160} fill="#4a5378" opacity={0.7} />)}
      {[0, 1, 2].map((i) => <rect key={i} x={760 + i * 140} y={260 - i * 0} width={100} height={18} rx={9} fill="#e8f1ff" opacity={0.6 + 0.1 * Math.sin(f * 0.3 + i)} />)}
      {/* wet footprints */}
      {Array.from({length: 6}, (_, i) => <ellipse key={i} cx={980 + i * 30 * (h.v === 2 ? 1.6 : 1)} cy={740 + i * 50} rx={22} ry={10} fill="#5d7c9a" opacity={clamp((k - 40 - i * 15) / 20) * 0.7} />)}
      {/* nurses' desk */}
      <g transform="translate(120,620)"><rect width={560} height={260} fill="#cfd8dc" stroke={INK} strokeWidth={6} /><rect y={-30} width={600} height={40} fill="#e8eef0" stroke={INK} strokeWidth={6} /><rect x={170} y={80} width={220} height={60} rx={10} fill="#fff" stroke={INK} strokeWidth={4} /><text x={280} y={122} textAnchor="middle" fontFamily="Lilita" fontSize={36} fill={INK}>ENFERMERÍA</text></g>
    </svg>
    <Char a={{c: 'NS', x: 400, y: 560, r: 100, e: lastL && lastL.spk === 'NS' && lastL.o.angry && f < lastL.end + 20 ? 'angry' : 'smug', look: 1}} f={f} />
    <Char a={{c: 'BO', x: mx, y: my, r: mr, e: lastL && lastL.spk === 'BO' ? 'happy' : 'calm', look: -1}} f={f} ex={{wet: 1, acc: ['chullo', 'scarf']}} />
    <svg style={{position: 'absolute', left: mx - 120, top: my - 140}} width={240} height={360}>{Array.from({length: 6}, (_, i) => { const ph = ((f + i * 23) % 60) / 60; return <ellipse key={i} cx={30 + i * 36} cy={110 + ph * 220} rx={5} ry={8} fill="#8fd3ff" opacity={1 - ph} />; })}</svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 960px 600px, rgba(0,0,0,0) 30%, rgba(0,0,10,.55) 100%)'}} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- the giant card
const NOTES: [string, string, number, number, number, string][] = [
  ['JP', '¡Ganbatte, Perú!', 330, 470, -4, '#1d4e89'], ['ES', '¡Ánimo, majo!', 800, 450, 3, '#e76f51'], ['MX', '¡Échale ganas, carnal!', 1260, 470, -2, '#2a9d8f'],
  ['AR', '¡Fuerza, querido!', 1600, 540, 4, '#1d4e89'], ['BR', 'Força, amigo!', 360, 640, 3, '#2a9d8f'], ['US', 'Get well soon!', 800, 640, -3, '#c1121f'],
  ['CN', '¡Mejórate pronto!', 1240, 650, 2, '#7b2cbf'], ['CO', '¡Fuerza, parce!', 1600, 700, -3, '#c1121f'], ['CL', '¡Mejórate, po!', 560, 820, -2, '#1d4e89'],
];
const BigCardScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const open = eOut(k / 30);
  return <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg,#bfe3ff,#e9f6ff)'}}>
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      {Array.from({length: 14}, (_, i) => <circle key={i} cx={hash(i * 3) * W} cy={(hash(i * 5) * H - f * (1 + hash(i))) % H + (f * (1 + hash(i)) > hash(i * 5) * H ? H : 0)} r={30 + hash(i) * 40} fill={['#ffd166', '#ef476f', '#06d6a0', '#118ab2'][i % 4]} opacity={0.25} />)}
      <g transform={`translate(960,${lerp(1300, 640, open)}) rotate(${lerp(10, -1.5, open)})`}>
        <rect x={-860} y={-330} width={1720} height={690} rx={60} fill="#fffdf6" stroke={INK} strokeWidth={10} />
        <path d="M-860,-200 H860" stroke="#e8dcc0" strokeWidth={4} /><text y={-232} textAnchor="middle" fontFamily="Lilita" fontSize={84} fill="#c1121f" stroke={INK} strokeWidth={4} paintOrder="stroke">¡QUE TE MEJORES, PERÚ!</text>
      </g>
    </svg>
    {['BO', ...CROWD].map((c, i) => <div key={c} style={{position: 'absolute', left: 260 + i * 140 - 22, top: lerp(1200, 205, eOut((k - 10 - i * 3) / 26)) + Math.sin(f * 0.1 + i) * 6 - 22, width: 88, height: 88}}><Ball c={c} r={40} e="laugh" t={f + i * 7} look={0} blinkSeed={i} rot={Math.sin(f * 0.08 + i) * 8} /></div>)}
    {NOTES.map(([c, txt, x, y, rot, col], i) => { const u = eOut((k - 30 - i * 7) / 14); const yy = y - 640 + lerp(1300, 640, open); return <div key={c} style={{position: 'absolute', left: x, top: yy, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${u})`, display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: col, whiteSpace: 'nowrap'}}><FlagDot c={c} s={36} />{txt}</div>; })}
    {(() => { const ln = LINES.find((l) => l.start >= s.start && l.start < s.end && l.spk === 'PE'); const t0 = ln ? ln.start - s.start - 30 : 120; const u = back((k - t0) / 18); const yy = 690 - 640 + lerp(1300, 640, open); return <div style={{position: 'absolute', left: 960, top: yy, transform: `translate(-50%,-50%) rotate(-3deg) scale(${u * 1.0})`, display: 'flex', alignItems: 'center', gap: 16, padding: '10px 30px', background: '#fff3b0', border: `5px solid ${INK}`, borderRadius: 20, fontFamily: 'Lilita', fontSize: 66, color: '#1d4e89'}}><FlagDot c="BO" s={60} />¡Jallalla, hermano!</div>; })()}
  </AbsoluteFill>;
};

const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #3b2f6b, #15112b)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', transform: `scale(${back(k / 14)})`, fontFamily: 'Lilita', fontSize: 108, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: '4px #1b1430', textShadow: '0 8px 0 #1b1430'}}>¿QUÉ PAÍS VISITARÍA<br />PRIMERO A TU PAÍS?</div>
    {['BO', 'PE', 'JP', 'US', 'MX', 'AR', 'CO', 'BR'].map((c, i) => <Char key={c} a={{c, x: 260 + i * 200, y: 880 + (i % 2) * 24 + (1 - eOut((k - i * 3) / 16)) * 300, r: 78, e: 'laugh', look: i < 4 ? 1 : -1}} f={f + i * 13} ex={{acc: c === 'PE' ? ['bandage'] : undefined}} />)}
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
