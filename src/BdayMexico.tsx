// Bday Mexico: "Nobody came to Mexico's birthday... except one country" (countryballs, 1080p60)
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {Ball, Expr, FlagDot, RectFlag, INK, Flag} from './BdayChars';
import TLJ from './BdayTimeline.json';
import {Courtyard, CutArt, Pinata, Fireworks} from './MxScenery';

const fh = delayRender('bday-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

const TL: any = TLJ;
export const BDAY_FRAMES = TL.total as number;
const W = 1920, H = 1080, XF = 14;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
const eIO = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const back = (u: number) => { u = clamp(u); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };

const NAME: Record<string, string> = {MX: 'Mexico', GT: 'Guatemala', ES: 'Spain', JP: 'Japan', US: 'USA', CA: 'Canada', BZ: 'Belize', N: 'Narrator', ALL: 'Everyone', ALL2: 'Everyone'};
const ACC: Record<string, string[]> = {MX: ['partyhat'], ES: ['cordobes'], JP: ['headband'], US: ['cap'], CA: ['toque'], BZ: ['strawhat'], GT: ['flower']};
const CAST_ALL = ['MX', 'BZ', 'GT', 'ES', 'JP', 'CA', 'US'];
// motion personality: bob speed, bob amp, tilt amp, talk squash, phase
const STY: Record<string, {sp: number; amp: number; tilt: number; sq: number; ph: number; hopEvery: number}> = {
  MX: {sp: 0.105, amp: 7, tilt: 3.5, sq: 0.11, ph: 0, hopEvery: 0},
  BZ: {sp: 0.13, amp: 9, tilt: 4, sq: 0.1, ph: 1.7, hopEvery: 95},
  GT: {sp: 0.21, amp: 6, tilt: 6, sq: 0.12, ph: 0.6, hopEvery: 52},
  ES: {sp: 0.045, amp: 2.5, tilt: 1.2, sq: 0.05, ph: 2.4, hopEvery: 0},
  JP: {sp: 0.16, amp: 3, tilt: 0.8, sq: 0.06, ph: 3.1, hopEvery: 140},
  CA: {sp: 0.035, amp: 10, tilt: 5, sq: 0.06, ph: 4.0, hopEvery: 0},
  US: {sp: 0.12, amp: 14, tilt: 7, sq: 0.13, ph: 5.2, hopEvery: 64},
};

// ---------------------------------------------------------------- timeline helpers
type Line = {spk: string; text: string; start: number; end: number; o: any; env: number[]};
const LINES: Line[] = TL.lines;
const SCENES: any[] = TL.scenes;
const MARKS: Record<string, number[]> = TL.marks || {};
const lineAt = (f: number) => { for (let i = LINES.length - 1; i >= 0; i--) if (LINES[i].start <= f) return {l: LINES[i], i}; return null; };
const amp = (spk: string, f: number) => {
  for (const l of LINES) if (l.start <= f && f < l.end) {
    if (l.spk === spk || ((l.spk === 'ALL' || l.spk === 'ALL2') && spk !== 'N')) return l.env[f - l.start] || 0;
  }
  return 0;
};
const optAt = (f: number, key: string, s0: number, s1: number) => { let v: any = undefined, at = -1; for (const l of LINES) if (l.start <= f && l.start >= s0 && l.start < s1 && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };
// expression for a character at frame f within scene bounds
const exprFor = (c: string, f: number, s0: number, s1: number, def: Expr): Expr => {
  if (c === 'MX') { const {v} = optAt(f, 'expr', s0, s1); return (v as Expr) || def; }
  return def;
};

// ---------------------------------------------------------------- shared UI
const Glass: React.FC<{x: number; y: number; w: number; h?: number; children: any; style?: any}> = ({x, y, w, h, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: 'linear-gradient(180deg, rgba(24,18,48,.86), rgba(14,10,30,.9))', border: '2px solid rgba(255,255,255,.16)', borderRadius: 22, boxShadow: '0 14px 40px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.12)', ...style}}>{children}</div>
);

const Subtitle: React.FC<{f: number}> = ({f}) => {
  const L = lineAt(f); if (!L) return null;
  const {l} = L; if (f > l.end + 40) return null;
  const words = l.text.split(' ');
  const dur = Math.max(1, l.end - l.start);
  const shown = clamp((f - l.start) / (dur * 0.92));
  const nW = Math.ceil(shown * words.length);
  const pop = eOut((f - l.start) / 8);
  const narr = l.spk === 'N';
  const isAll = l.spk === 'ALL' || l.spk === 'ALL2';
  return <div style={{position: 'absolute', left: 40, top: 30, width: 1040, transform: `translateY(${(1 - pop) * -16}px)`, opacity: pop}}>
    <Glass x={0} y={0} w={1040} style={{padding: '18px 26px 20px 26px', position: 'relative'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6}}>
        {!narr && !isAll && <FlagDot c={l.spk} s={34} />}
        {isAll && <div style={{display: 'flex'}}>{CAST_ALL.map((c, i) => <div key={c} style={{marginLeft: i ? -10 : 0}}><FlagDot c={c} s={30} /></div>)}</div>}
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 25, color: narr ? '#ffd166' : '#8fd3ff', letterSpacing: 0.5, textTransform: 'uppercase'}}>{narr ? 'Story' : NAME[l.spk]}</div>
      </div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 36, lineHeight: 1.22, color: '#fff', fontStyle: narr ? 'italic' : 'normal', textShadow: '0 2px 0 rgba(0,0,0,.35)'}}>
        {words.map((w, i) => <span key={i} style={{opacity: i < nW ? 1 : 0.0}}>{w} </span>)}
      </div>
    </Glass>
  </div>;
};

const parseClock = (s: string) => { const m = s.match(/(\d+):(\d+) (AM|PM)/)!; let h = +m[1] % 12; if (m[3] === 'PM') h += 12; if (m[3] === 'AM' && +m[1] === 12) h = 24; return h * 60 + +m[2]; };
const fmtClock = (mins: number) => { let h = Math.floor(mins / 60) % 24; const m = Math.round(mins % 60); const pm = h >= 12; let hh = h % 12; if (hh === 0) hh = 12; return `${hh}:${String(m).padStart(2, '0')} ${pm ? 'PM' : 'AM'}`; };
const clockAt = (f: number) => {
  let prev: any = null, cur: any = null;
  for (const s of SCENES) if (s.p.clock && s.start <= f) { if (cur && cur.p.clock !== s.p.clock) prev = cur; cur = s; }
  if (!cur) return {mins: 16 * 60 + 30, flash: 0};
  const target = parseClock(cur.p.clock);
  if (!prev) return {mins: target, flash: 0};
  const from = parseClock(prev.p.clock);
  // find first scene with this clock value
  let first = cur; for (const s of SCENES) if (s.p.clock === cur.p.clock && s.start <= f) { first = s; break; }
  const u = eIO((f - first.start) / 40);
  return {mins: lerp(from, target, u), flash: clamp(1 - (f - first.start) / 50)};
};
const Clock: React.FC<{f: number; night: boolean}> = ({f, night}) => {
  const {mins, flash} = clockAt(f);
  const hA = ((mins / 60) % 12) * 30, mA = (mins % 60) * 6;
  const sc = 1 + flash * 0.12 * Math.sin(flash * 9);
  return <div style={{position: 'absolute', right: 40, top: 30, transform: `scale(${sc})`, transformOrigin: 'top right'}}>
    <Glass x={-260} y={0} w={260} h={108} style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 14, padding: '0 18px'}}>
      <svg width={76} height={76} viewBox="-40 -40 80 80">
        <circle r={36} fill={night ? '#1e2550' : '#fff8e6'} stroke="#ffd166" strokeWidth={4} />
        {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-30} x2={0} y2={-25} stroke={night ? '#cfd8ff' : INK} strokeWidth={3} transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={4} x2={0} y2={-18} stroke={night ? '#fff' : INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${hA})`} />
        <line x1={0} y1={5} x2={0} y2={-27} stroke="#ff7a59" strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${mA})`} />
        <circle r={4} fill="#ffd166" />
      </svg>
      <div>
        <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 18, color: '#b8b3d9'}}>16 SEPTEMBER</div>
        <div style={{fontFamily: 'Lilita', fontSize: 40, color: flash > 0.2 ? '#ffd166' : '#fff', lineHeight: 1}}>{fmtClock(mins)}</div>
      </div>
    </Glass>
  </div>;
};

// call-to-action pills
const CTA: React.FC<{f: number}> = ({f}) => {
  let L: Line | null = null;
  for (const l of LINES) if (l.o.cta && f >= l.start + 15 && f < l.end + 110) L = l;
  if (!L) return null;
  const k = f - L.start - 15, out = clamp((L.end + 110 - f) / 14);
  const pop = back(k / 16) * out;
  const cta: string = L.o.cta;
  if (cta === 'like') {
    const press = k > 40 ? 1 : 0;
    const bump = press ? 1 + 0.25 * Math.max(0, Math.sin(clamp((k - 40) / 14) * Math.PI)) : 1;
    const cx = lerp(1900, 1760, eOut(k / 36)), cy = lerp(420, 215, eOut(k / 36));
    return <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, pointerEvents: 'none'}}>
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
    <svg width={40} height={40} viewBox="0 0 24 24"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2z" fill="#6d5dfc" /><circle cx={8} cy={10.5} r={1.4} fill="#fff" /><circle cx={12} cy={10.5} r={1.4} fill="#fff" /><circle cx={16} cy={10.5} r={1.4} fill="#fff" /></svg>
    <div style={{fontFamily: 'Lilita', fontSize: 36, color: '#1b1430', minWidth: 40}}>{typed}{typed.length < txt.length || (f % 40) < 20 ? '|' : ''}</div>
  </div>;
};

// code-drawn hacienda courtyard (day / sunset / night / party)
const BG: Record<string, 'day' | 'sunset' | 'night' | 'party'> = {day: 'day', sunset: 'sunset', night: 'night', party: 'party'};
const Backdrop: React.FC<{bg: string; f: number; zoom?: number; blur?: number; fx?: number; fy?: number}> = ({bg, f, zoom = 1, blur = 0, fx = 960, fy = 700}) => {
  const z = zoom * (1.0 + 0.012 * Math.sin(f / 300));
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${z})`, transformOrigin: `${fx}px ${fy}px`, filter: blur ? `blur(${blur}px)` : undefined}}><Courtyard tod={BG[bg] || 'day'} f={f} /></div>
  </div>;
};

// ambient particles: fireflies at night, petals by day
const Ambient: React.FC<{bg: string; f: number}> = ({bg, f}) => {
  const night = bg === 'night' || bg === 'party';
  return <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
    {Array.from({length: night ? 26 : 14}, (_, i) => {
      const sp = 0.3 + hash(i) * 0.6;
      const x = (hash(i * 7) * W + f * sp * (night ? 0.4 : 1.1)) % W;
      const y = night ? 300 + hash(i * 3) * 600 + Math.sin(f / 50 + i) * 30 : (hash(i * 3) * H + f * sp * 1.4) % H;
      const a = night ? 0.35 + 0.6 * Math.max(0, Math.sin(f / (25 + i) + i)) : 0.8;
      return night ? <circle key={i} cx={x} cy={y} r={2.5 + hash(i * 5) * 2.5} fill="#ffe9a8" opacity={a} style={{filter: 'blur(1px)'}} />
        : <ellipse key={i} cx={x} cy={y} rx={7} ry={4} fill={i % 2 ? '#ff9933' : '#ffb000'} opacity={0.75} transform={`rotate(${f * 2 + i * 40} ${x} ${y})`} />;
    })}
  </svg>;
};

// ---------------------------------------------------------------- a character placed in the world
type Actor = {c: string; x: number; y: number; r: number; e: Expr; look?: number; flip?: boolean};
const Char: React.FC<{a: Actor; f: number; extra?: {dy?: number; rot?: number; sx?: number; sy?: number; acc?: string[]; wet?: number}}> = ({a, f, extra = {}}) => {
  const st = STY[a.c] || STY.MX;
  const A = amp(a.c, f);
  const bob = Math.sin(f * st.sp + st.ph) * st.amp;
  const hopPh = st.hopEvery ? (f + st.ph * 30) % st.hopEvery : 999;
  const hop = hopPh < 16 ? Math.sin((hopPh / 16) * Math.PI) * st.amp * 3.2 : 0;
  const talkSq = A * st.sq;
  const sy = (1 + talkSq * 0.9 - (hopPh < 3 ? 0.06 : 0)) * (extra.sy || 1);
  const sx = (1 - talkSq * 0.55 + (hopPh < 3 ? 0.06 : 0)) * (extra.sx || 1);
  const tilt = Math.sin(f * st.sp * 0.7 + st.ph * 2) * st.tilt + A * 4 * Math.sin(f * 0.35 + st.ph) + (extra.rot || 0);
  const y = a.y - Math.abs(bob) * 0.4 - hop - A * 10 + (extra.dy || 0);
  const shadowS = 1 - clamp((a.y - y) / 300) * 0.5;
  return <div style={{position: 'absolute', left: a.x - a.r * 2.2, top: y - a.r * 2.2, width: a.r * 4.4, height: a.r * 4.4}}>
    <div style={{position: 'absolute', left: a.r * 2.2 - a.r * 0.9 * shadowS, top: a.r * 2.2 + a.r * 0.92 + (a.y - y), width: a.r * 1.8 * shadowS, height: a.r * 0.3 * shadowS, borderRadius: '50%', background: 'radial-gradient(rgba(10,5,25,.45), rgba(10,5,25,0) 70%)'}} />
    <div style={{transform: a.flip ? 'scaleX(-1)' : undefined, width: '100%', height: '100%'}}>
      <Ball c={a.c} r={a.r} e={a.e} t={f} look={(a.look || 0) * (a.flip ? -1 : 1)} blinkSeed={CAST_ALL.indexOf(a.c) + 1} sx={sx} sy={sy} rot={tilt} acc={extra.acc || ACC[a.c]} wet={extra.wet} />
    </div>
  </div>;
};

// ---------------------------------------------------------------- props
const Cake: React.FC<{f: number; lit: number; s?: number; smoke?: number}> = ({f, lit, s = 1, smoke = 0}) => {
  const tiers = [{w: 520, h: 150, c: '#0b8a4d', d: '#086b3b'}, {w: 400, h: 130, c: '#ffffff', d: '#e7e1d6'}, {w: 290, h: 120, c: '#e0262d', d: '#b81b21'}];
  let y = 0; const parts: any[] = [];
  tiers.forEach((t, i) => {
    const top = -y - t.h;
    parts.push(<g key={i}>
      <rect x={-t.w / 2} y={top} width={t.w} height={t.h} rx={18} fill={t.c} />
      <rect x={-t.w / 2} y={top} width={t.w} height={t.h} rx={18} fill="url(#tierSh)" stroke={INK} strokeWidth={6} />
      <path d={`M${-t.w / 2 + 4},${top + 22} ` + Array.from({length: 9}, (_, k) => `q${t.w / 18},${28 + (k % 3) * 10} ${t.w / 9 - 0.9},0`).join(' ') + ` V${top + 4} H${-t.w / 2 + 4} Z`} fill={i === 1 ? '#ff9db5' : '#fff5e0'} opacity={0.95} />
      {Array.from({length: 7}, (_, k) => <circle key={k} cx={-t.w / 2 + (k + 0.5) * (t.w / 7)} cy={top + t.h * 0.66} r={9} fill={['#ff4d6d', '#ffd166', '#06d6a0', '#118ab2'][(k + i) % 4]} stroke={INK} strokeWidth={3} />)}
    </g>);
    y += t.h - 4;
  });
  // candles on top + "216"
  const topY = -y;
  const cand = Array.from({length: 13}, (_, k) => -130 + k * 21.6);
  return <g transform={`scale(${s})`}>
    <defs><linearGradient id="tierSh" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0.25" /><stop offset="0.35" stopColor="#fff" stopOpacity="0" /><stop offset="0.8" stopColor="#000" stopOpacity="0.08" /><stop offset="1" stopColor="#000" stopOpacity="0.28" /></linearGradient></defs>
    <ellipse cx={0} cy={26} rx={360} ry={40} fill="rgba(0,0,0,.25)" />
    <ellipse cx={0} cy={18} rx={330} ry={30} fill="#e9e4da" stroke={INK} strokeWidth={6} />
    {parts}
    {cand.map((cx, k) => {
      const fl = lit * (0.85 + 0.15 * Math.sin(f * 0.6 + k * 1.7));
      return <g key={k}>
        <rect x={cx - 5} y={topY - 58 - (k % 2) * 8} width={10} height={58 + (k % 2) * 8} rx={3} fill={k % 3 === 0 ? '#e0262d' : k % 3 === 1 ? '#fff' : '#16a34a'} stroke={INK} strokeWidth={2.5} />
        {fl > 0.02 && <g transform={`translate(${cx},${topY - 70 - (k % 2) * 8}) scale(${fl})`}>
          <ellipse cx={0} cy={-6} rx={16} ry={22} fill="#ffcf5a" opacity={0.25} />
          <path d={`M0,-22 C8,-10 8,0 0,4 C-8,0 -8,-10 0,-22 Z`} fill="#ffb703" transform={`rotate(${Math.sin(f * 0.5 + k) * 8})`} />
          <path d={`M0,-12 C4,-5 4,0 0,2 C-4,0 -4,-5 0,-12 Z`} fill="#fff3b0" />
        </g>}
        {smoke > 0 && <path d={`M${cx},${topY - 66} q${8 * Math.sin(k)},-30 0,-60 q-8,-30 0,-60`} stroke="#d9d9e8" strokeWidth={4} fill="none" opacity={smoke * 0.6} strokeDasharray="6 6" strokeDashoffset={-f} />}
      </g>;
    })}
    <g transform={`translate(0,${topY - 130})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily="Lilita" fontSize={104} fill="#ffd166" stroke={INK} strokeWidth={8} paintOrder="stroke">216</text>
    </g>
  </g>;
};

const Phone: React.FC<{who: string; f: number; k: number; scene: any}> = ({who, f, k, scene}) => {
  const pop = back(k / 18);
  const end = scene.end - scene.start;
  const hang = (() => { for (const l of LINES) if (l.o.hangup && l.spk === who && l.start >= scene.start && l.start < scene.end) return l.end - scene.start; return 1e9; })();
  const out = clamp(1 - (k - hang - 6) / 12);
  const glitch = (() => { for (const l of LINES) if (l.o.glitch && l.start <= f && f < l.end + 30 && l.start >= scene.start) return 1; return 0; })();
  const s = pop * out;
  if (s <= 0.01) return null;
  const secs = Math.floor(k / 60);
  const A = amp(who, f);
  const caller = who === 'US' ? 'USA · ON THE ROAD' : who === 'ES' ? 'MADRID' : who === 'JP' ? 'TOKYO AIRPORT' : who === 'GT' ? 'TIKAL TEMPLE' : who === 'CA' ? 'OTTAWA' : '';
  const gx = glitch ? (hash(f) - 0.5) * 14 : 0;
  return <div style={{position: 'absolute', left: 1270 + gx, top: 300, width: 520, height: 600, transform: `scale(${s}) rotate(${(1 - s) * 6}deg)`, transformOrigin: '60% 80%'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 54, background: 'linear-gradient(160deg,#2b2253,#120d26)', border: '8px solid #0b0818', boxShadow: '0 30px 60px rgba(0,0,0,.55), inset 0 0 0 2px rgba(255,255,255,.08)'}} />
    <div style={{position: 'absolute', left: 26, top: 26, right: 26, bottom: 120, borderRadius: 34, overflow: 'hidden', background: who === 'US' ? 'linear-gradient(180deg,#7cc6ff,#d9f0ff)' : who === 'ES' ? 'linear-gradient(180deg,#ffd27a,#fff1cf)' : who === 'GT' ? 'linear-gradient(180deg,#9fe3d0,#e8fff6)' : who === 'JP' ? 'linear-gradient(180deg,#ffd1dc,#fff4f6)' : 'linear-gradient(180deg,#bfe6c8,#f4fff6)'}}>
      {who === 'ES' && Array.from({length: 6}, (_, i) => <div key={i} style={{position: 'absolute', left: 60 + (i % 3) * 140 + Math.sin(f / 20 + i) * 8, top: 380 - ((f * 1.2 + i * 60) % 330), fontFamily: 'Lilita', fontSize: 40 + (i % 3) * 14, color: 'rgba(60,40,120,.45)'}}>Z</div>)}
      {who === 'GT' && <svg style={{position: 'absolute', left: 0, top: 150}} width={470} height={320}><path d="M0,320 V200 Q60,150 120,190 Q180,130 260,180 Q340,120 470,200 V320 Z" fill="#2f8f5a" /><path d="M170,320 L195,110 H275 L300,320 Z" fill="#d9caa0" stroke="#8d7f58" strokeWidth={4} /><rect x={200} y={70} width={70} height={46} fill="#d2c39a" stroke="#8d7f58" strokeWidth={4} /><rect x={218} y={40} width={34} height={34} fill="#d9caa0" stroke="#8d7f58" strokeWidth={4} />{[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={186 + i * 3} y1={290 - i * 30} x2={284 - i * 3} y2={290 - i * 30} stroke="#8d7f58" strokeWidth={3} />)}</svg>}
      <div style={{position: 'absolute', left: 235 - 130, top: 110}}>
        <div style={{position: 'relative', width: 260, height: 260}}>
          <div style={{position: 'absolute', left: -110 + (who === 'GT' ? 0 : 0), top: -110 + Math.sin(f * STY[who].sp) * STY[who].amp * 0.6}}>
            <Ball c={who} r={110} e={who === 'ES' && glitch ? 'scared' : who === 'CA' ? 'calm' : who === 'ES' ? 'smug' : 'happy'} t={f} sx={1 - A * 0.05} sy={1 + A * 0.09} rot={Math.sin(f * 0.07 + 1) * 4 + A * 5 * Math.sin(f * 0.4)} acc={ACC[who]} blinkSeed={3} />
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 22, color: 'rgba(20,15,40,.65)', letterSpacing: 2}}>{caller}</div>
      {glitch > 0 && <div style={{position: 'absolute', inset: 0, background: `repeating-linear-gradient(0deg, rgba(255,255,255,.0) 0 ${6 + (f % 5)}px, rgba(255,255,255,.35) ${7 + (f % 5)}px ${9 + (f % 5)}px)`, mixBlendMode: 'overlay'}} />}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 64, textAlign: 'center', fontFamily: 'Lilita', fontSize: 40, color: '#fff'}}>{NAME[who]}</div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, fontFamily: 'Fredoka', fontWeight: 600, fontSize: 22, color: '#8ef0b0'}}>
      <span style={{width: 12, height: 12, borderRadius: 6, background: '#3ddc84', boxShadow: '0 0 10px #3ddc84', opacity: 0.5 + 0.5 * Math.sin(f * 0.2)}} />
      {out < 1 ? 'CALL ENDED' : `LIVE CALL · 0:${String(secs).padStart(2, '0')}`}
    </div>
    <div style={{position: 'absolute', right: 30, top: 34, display: 'flex', gap: 4, alignItems: 'flex-end', height: 34}}>
      {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{width: 7, height: 8 + A * 26 * (0.5 + 0.5 * Math.sin(f * 0.5 + i * 1.3)), background: '#3ddc84', borderRadius: 3}} />)}
    </div>
  </div>;
};

// ringing phone icon over the scene
const Ringing: React.FC<{f: number}> = ({f}) => {
  let L: Line | null = null;
  for (const l of LINES) if (l.o.ring && f >= l.start + (l.end - l.start) * 0.5 && f < l.end + 60) L = l;
  if (!L) return null;
  const k = f - L.start - (L.end - L.start) * 0.5;
  const sh = Math.sin(k * 1.6) * 10 * (Math.floor(k / 20) % 2 === 0 ? 1 : 0.2);
  return <div style={{position: 'absolute', left: 1480, top: 470, transform: `rotate(${sh}deg) scale(${back(k / 12)})`}}>
    <div style={{width: 170, height: 170, borderRadius: 85, background: 'radial-gradient(#4ade80,#16a34a)', border: '8px solid #fff', boxShadow: `0 0 0 ${10 + (k % 30)}px rgba(74,222,128,${0.4 - (k % 30) / 80})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <svg width={90} height={90} viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" fill="#fff" /></svg>
    </div>
    <div style={{textAlign: 'center', marginTop: 10, fontFamily: 'Lilita', fontSize: 34, color: '#fff', textShadow: '0 3px 8px rgba(0,0,0,.6)'}}>{NAME[L.o.ring]} calling...</div>
  </div>;
};

// ---------------------------------------------------------------- scenes
const MONTAGE = [
  ['AR', 'Argentina', 'Che, happy birthday! Asado emergency. Sorry!'],
  ['BR', 'Brazil', 'Feliz aniversário! Carnival rehearsal... can\'t come!'],
  ['CO', 'Colombia', 'Feliz cumple! Stuck in coffee traffic.'],
  ['CU', 'Cuba', 'My 1957 taxi won\'t start. Sorry!'],
  ['FR', 'France', 'Bonne fête! Can\'t come. I owe you pastries. Long story.'],
  ['CL', 'Chile', 'Happy birthday! My own party is on the 18th!'],
  ['PE', 'Peru', 'Sorry! My ceviche is ready. Can\'t leave it!'],
  ['IT', 'Italy', 'Pizza emergency. Next year!!'],
];

const PartyScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, p = s.p;
  const cast: string[] = p.cast || ['MX'];
  const final = !!p.final;
  const s0 = s.start, s1 = s.end;
  // main character state
  const inE = exprFor('MX', f, s0, s1, p.bg === 'night' ? 'sad' : 'happy');
  const cr = optAt(f, 'cricket', s0, s1);
  const pyr = optAt(f, 'pin', s0, s1);
  const pot = optAt(f, 'pot', s0, s1).v || pyr.v;
  const closeO = optAt(f, 'close', s0, s1); const close = closeO.v ? closeO.at : 0;
  const dance = optAt(f, 'dance', s0, s1);
  const hop = optAt(f, 'hop', s0, s1);
  const shake = optAt(f, 'shake', s0, s1);
  const faint = optAt(f, 'faint', s0, s1);
  const bow = optAt(f, 'bow', s0, s1);
  // layout
  const n = cast.length;
  const slots: Record<string, {x: number; y: number; r: number}> = {};
  if (n === 1) slots.MX = {x: 600, y: 880, r: 135};
  else if (n === 2) { slots.MX = {x: 700, y: 880, r: 130}; slots.BZ = {x: 1130, y: 880, r: 120}; }
  else {
    const order = ['US', 'CA', 'GT', 'MX', 'BZ', 'JP', 'ES'].filter((c) => cast.includes(c));
    const span = Math.min(1720, 250 * order.length);
    order.forEach((c, i) => { slots[c] = {x: 960 - span / 2 + (i + 0.5) * (span / order.length), y: 880 + (i % 2) * 36, r: c === 'MX' ? 110 : 92}; });
  }
  // pinata game layout
  const P = pyr.v as number | undefined;
  const smashAt = (() => { let m = -1; for (const t of MARKS.smash || []) if (t >= s0 - 1200 && t < s1) m = t; return m; })();
  const broke = smashAt >= 0 && f >= smashAt;
  const SW: Record<number, string> = {2: 'GT', 3: 'BZ', 4: 'JP', 5: 'US', 6: 'MX', 7: 'MX', 8: 'MX', 9: 'MX'};
  const WAIT: Record<string, {x: number; y: number}> = {US: {x: 170, y: 925}, GT: {x: 330, y: 935}, MX: {x: 480, y: 925}, CA: {x: 640, y: 935}, BZ: {x: 1290, y: 925}, JP: {x: 1480, y: 935}, ES: {x: 1680, y: 925}};
  const CEN = {x: 960, y: 840, r: 108};
  let stageAt = pyr.at; let swinger = ''; let swK = 0;
  const caHit = LINES.find((l) => l.spk === 'CA' && l.o.pin === 5 && l.start >= s0 && l.start < s1);
  if (P !== undefined) {
    let prevPin: any = undefined;
    for (const l of LINES) { if (l.start < s0 || l.start >= s1 || l.o.pin === undefined || l.start > f) continue; if (l.o.pin === P && prevPin !== P) stageAt = l.start; prevPin = l.o.pin; }
    const kk = f - stageAt; swK = kk; swinger = SW[P] || '';
    const prevSw = SW[P - 1] || '';
    const fp = LINES.find((l) => l.o.pin !== undefined && l.start >= s0)!.start;
    for (const c of cast) {
      const from = slots[c];
      const u0 = eIO((f - fp) / 36);
      let pos = {x: lerp(from.x, WAIT[c].x, u0), y: lerp(from.y, WAIT[c].y, u0) - Math.sin(u0 * Math.PI) * 30, r: lerp(from.r, 84, u0)};
      if (c === swinger) { const u = eIO(kk / 30); pos = {x: lerp(pos.x, CEN.x, u), y: lerp(pos.y, CEN.y, u) - Math.sin(u * Math.PI) * 60, r: lerp(pos.r, CEN.r, u)}; }
      else if (c === prevSw && prevSw !== swinger) { const u = eIO(kk / 30); pos = {x: lerp(CEN.x, pos.x, u), y: lerp(CEN.y, pos.y, u) - Math.sin(u * Math.PI) * 60, r: lerp(CEN.r, pos.r, u)}; }
      slots[c] = pos;
    }
  }
  // stick angle (deg, 0 = up, + = back to the right, - = through the piñata)
  const SWING = 72;
  const swPh = (kk: number) => (kk % SWING) / SWING;
  let stickA = 60; let missJump = 0;
  if (swinger) {
    if (P === 7 || P === 8 || P === 9) {
      if (smashAt >= 0 && f >= smashAt) stickA = lerp(85, -15, eOut((f - smashAt) / 8)) + (f - smashAt > 14 ? (f - smashAt - 14) * 1.8 : 0);
      else stickA = 70 + Math.sin(f * 0.12) * 12 + clamp((f - stageAt) / 40) * 14;
      if (P >= 8) stickA = clamp(stickA, -15, 70);
    } else {
      const ph = swPh(swK);
      stickA = ph < 0.15 ? 60 : ph < 0.55 ? lerp(60, 85, eIO((ph - 0.15) / 0.4)) : ph < 0.68 ? lerp(85, -15, eOut((ph - 0.55) / 0.13)) : lerp(-15, 60, eIO((ph - 0.68) / 0.32));
      missJump = 150 * Math.sin(clamp((ph - 0.5) / 0.3) * Math.PI);
      if (P === 5 && caHit && f >= caHit.start - 10 && f < caHit.start + 50) stickA = lerp(stickA, -100, eOut((f - caHit.start + 10) / 10)) * (f < caHit.start + 30 ? 1 : lerp(1, 0.2, (f - caHit.start - 30) / 20));
    }
  }
  // enter animation for newcomer
  const enter = p.enter as string | undefined;
  const wob = 0;
  const smashK = broke ? f - smashAt : -1;
  // camera
  let camZ = 1, camX = 960, camY = 760;
  if (close) { const u = eIO((f - close) / 50); camZ = lerp(1, 1.32, u); camX = 600; camY = 820; }
  if (P !== undefined && P >= 1) { camZ = 1.08; camX = 960; camY = 650; }
  const shakeX = shake.v && f - shake.at < 30 ? Math.sin(f * 2.1) * 9 * (1 - (f - shake.at) / 30) : 0;
  const tint = p.bg === 'night' ? 'rgba(20,24,70,.18)' : 'rgba(0,0,0,0)';

  const actors = cast.map((c) => {
    const sl = slots[c];
    let x = sl.x, y = sl.y, e: Expr = c === 'MX' ? inE : 'happy';
    let ex: any = {};
    if (c !== 'MX') {
      if (c === 'CA') e = 'calm';
      if (c === 'ES') e = 'smug';
      if (c === 'GT' && faint.v && f >= faint.at + 50) { e = 'dead'; ex.rot = Math.min(90, (f - faint.at - 50) * 6); ex.dy = Math.min(40, (f - faint.at - 50) * 3); }
      if (c === 'JP' && bow.v && f >= bow.at) { const u = Math.sin(clamp((f - bow.at) / 50) * Math.PI); ex.rot = -u * 35; ex.dy = u * 20; e = 'sad'; }
      if (c === 'JP' && bow.v && f < bow.at) e = 'sad';
    }
    if (c === 'MX' && p.bg === 'night' && !final && cast.length > 2 && inE === 'sad') e = 'happy';
    if (c === 'MX' && hop.v && f - hop.at < 40) ex.dy = -Math.sin(((f - hop.at) / 40) * Math.PI) * 70;
    if (c === 'MX' && dance.v && f - dance.at < 160) { ex.rot = Math.sin((f - dance.at) * 0.3) * 14; x += Math.sin((f - dance.at) * 0.15) * 30; }
    if (c === 'MX') { x += shakeX; }
    if (P !== undefined && P >= 1) {
      if (c !== swinger) e = c === 'ES' ? (P >= 9 ? 'sad' : 'smug') : c === 'CA' && caHit && f >= caHit.start - 10 && f < caHit.start + 90 ? 'shock' : c === 'CA' ? 'calm' : P >= 8 ? 'laugh' : 'happy';
      else { e = 'normal'; ex.acc = [...(ACC[c] || []), ...(P < 8 || (P === 8 && !broke) ? ['blindfold'] : [])]; }
      if (c === 'MX' && P >= 6) { e = P >= 8 ? 'laugh' : 'scared'; if (P === 6) ex.rot = (ex.rot || 0) + Math.sin(f * 0.33) * 16; if (P >= 8) ex.acc = ACC.MX; }
      if (c === 'CA' && caHit && f >= caHit.start - 6 && f < caHit.start + 40) { ex.rot = (ex.rot || 0) + Math.sin((f - caHit.start) * 0.9) * 14; ex.dy = -Math.max(0, Math.sin(clamp((f - caHit.start + 6) / 22) * Math.PI)) * 40; }
      if (c === 'JP' && P === 6) ex.rot = (ex.rot || 0) + Math.sin(f * 0.3) * 12;
    }
    if (final) { e = c === 'MX' ? (inE === 'cry' ? 'cry' : 'laugh') : c === 'CA' ? 'calm' : 'laugh'; }
    const ALL2 = LINES.find((l) => l.spk === 'ALL2');
    if (final && ALL2 && f >= ALL2.start - 6) { e = c === 'BZ' ? 'shock' : 'scared'; }
    if (final && ALL2 && f >= ALL2.start - 6 && c !== 'BZ') ex.rot = (ex.rot || 0) + (c === 'US' ? 10 : -6);
    // entering
    if (c === enter) {
      const u = clamp(k / (c === 'ES' ? 90 : c === 'CA' ? 80 : c === 'JP' ? 70 : c === 'US' ? 40 : 46));
      const sx0 = 1990, sy0 = 860;
      const uu = c === 'ES' ? u : c === 'JP' ? Math.floor(u * 6) / 6 + eOut((u * 6) % 1) / 6 : eOut(u);
      x = lerp(sx0, x, uu); y = lerp(sy0, y, uu);
      if (c === 'US') y -= Math.sin(u * Math.PI) * 260;
      if (c === 'GT') ex.rot = (ex.rot || 0) - (1 - u) * 25;
      if (c === 'BZ') y -= Math.abs(Math.sin(u * Math.PI * 4)) * 40 * (1 - u);
      if (c === 'JP') y -= Math.abs(Math.sin(u * Math.PI * 6)) * 24 * (1 - u);
      if (u < 1) e = c === 'GT' ? 'laugh' : e;
    }
    return {c, x, y, r: sl.r, e, ex, look: c === 'MX' && cast.length > 1 ? 1 : c === 'MX' ? 0.4 : -0.6};
  });
  // India looks toward the gate when asked
  const look = optAt(f, 'look', s0, s1);

  // football gag (the lonely 'play by myself' sequence): goal posts, ball, striker, referee, 'am I the ball?'
  let cricketEl: any = null;
  const crEnd = (() => { if (cr.v === undefined) return 0; const i = LINES.findIndex((l) => l.start === cr.at); const nx = LINES.slice(i + 1).find((l) => l.o.cricket === undefined); return nx ? nx.start : 1e9; })();
  if (cr.v !== undefined && f < crEnd) {
    const ck = f - cr.at, c = cr.v as number;
    const roles = ['FOOTBALL TIME', 'THE STRIKER', 'SHOOTS...', 'THE REFEREE', 'THE BALL?!'];
    const ix = actors.findIndex((a) => a.c === 'MX');
    if (ix >= 0) {
      const a = actors[ix];
      if (c === 1) a.x = 1150;
      if (c === 2) a.x = 800;
      if (c === 3) a.x = 960;
      if (c === 4) { a.r = lerp(135, 40, eOut(ck / 30)); a.x = 900 + ck * 6; a.y = 960; a.ex.rot = ck * 12; }
    }
    const ball = (cx: number, cy: number, r: number, rot: number) => <g transform={`translate(${cx},${cy}) rotate(${rot})`}><circle r={r} fill="#fff" stroke={INK} strokeWidth={4} /><path d={`M0,${-r * 0.45} l${r * 0.43},${r * 0.31} l${-r * 0.17},${r * 0.5} h${-r * 0.52} l${-r * 0.17},${-r * 0.5} Z`} fill={INK} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={Math.cos(i * 1.2566 - 1.57) * r * 0.85} cy={Math.sin(i * 1.2566 - 1.57) * r * 0.85} r={r * 0.17} fill={INK} />)}</g>;
    const gx = ck;
    cricketEl = <>
      <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
        <g>
          <rect x={150} y={640} width={330} height={240} fill="rgba(255,255,255,.14)" />
          {Array.from({length: 9}, (_, i) => <line key={'v' + i} x1={150 + i * 41} y1={640} x2={150 + i * 41} y2={880} stroke="rgba(255,255,255,.55)" strokeWidth={2} />)}
          {Array.from({length: 7}, (_, i) => <line key={'h' + i} x1={150} y1={640 + i * 40} x2={480} y2={640 + i * 40} stroke="rgba(255,255,255,.55)" strokeWidth={2} />)}
          <path d="M150,880 V640 H480 V880" fill="none" stroke="#fff" strokeWidth={14} strokeLinejoin="round" /><path d="M150,880 V640 H480 V880" fill="none" stroke={INK} strokeWidth={3} opacity={0.4} />
        </g>
        {c === 1 && ball(lerp(1030, 330, eOut(ck / 36)), 850 - Math.sin(clamp(ck / 36) * Math.PI) * 90, 24, ck * 14)}
        {c === 2 && ck < 50 && ball(lerp(780, 320, eOut(ck / 14)), 850 - Math.sin(clamp(ck / 14) * Math.PI) * 70 - ck * 1.6, 24, ck * 24)}
        {c === 2 && ck >= 50 && ball(300, 800 + Math.min(40, (ck - 50) * 1.2), 24, 0)}
        {c === 3 && <g transform={`translate(1130,640) rotate(${-8 + Math.sin(f * 0.2) * 3})`}><rect x={-44} y={-60} width={88} height={120} rx={10} fill={ck < 70 ? '#ffd23f' : '#22c55e'} stroke={INK} strokeWidth={6} /></g>}
        {c === 3 && ball(520, 868, 24, 0)}
        {c === 0 && ball(960, 872, 24, 0)}
      </svg>
      <div style={{position: 'absolute', left: W / 2, top: 230, transform: `translateX(-50%) scale(${back((f - cr.at) / 14)}) rotate(-4deg)`, fontFamily: 'Lilita', fontSize: 74, color: '#fff', WebkitTextStroke: '3px #1b1430', textShadow: '0 6px 0 #1b1430'}}>{roles[c]}</div>
      {c === 2 && ck > 18 && ck < 140 && <div style={{position: 'absolute', left: 1020, top: 400, transform: `scale(${back((ck - 18) / 12)}) rotate(8deg)`, fontFamily: 'Lilita', fontSize: 130, color: '#ffd166', WebkitTextStroke: '4px #1b1430'}}>GOOOAL!</div>}
      {c === 3 && <div style={{position: 'absolute', left: 1180, top: 420, fontFamily: 'Lilita', fontSize: 92, color: ck < 70 ? '#ffd23f' : '#4ade80', WebkitTextStroke: '4px #1b1430', transform: `rotate(-6deg) scale(${back((ck % 70) / 10)})`}}>{ck < 70 ? 'YELLOW CARD!' : 'NO CARD!'}</div>}
    </>;
  }

  // name cards on the table (simple tent cards) - only while India alone in the evening
  const montage = p.montage;
  const potK = pyr.v !== undefined ? f - pyr.at : 0;

  return <AbsoluteFill>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${camZ})`, transformOrigin: `${camX}px ${camY}px`}}>
      <Backdrop bg={p.bg} f={f} />
      <AbsoluteFill style={{background: tint}} />
      {p.bg !== 'day' && <Ambient bg={p.bg} f={f} />}
      {p.bg === 'day' && <Ambient bg="day" f={f} />}
      {pot && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
        {(!broke || f < smashAt + 3) && (() => { const sw = Math.sin(f * 0.05) * 9, py = 470 - missJump + (P === 6 ? Math.sin(f * 0.4) * 10 : 0); return <g>
          <line x1={960} y1={-20} x2={960 + sw * 0.4} y2={py - 95} stroke="#6b4423" strokeWidth={6} />
          <Pinata x={960 + sw} y={py} s={1.15} f={f} rot={Math.sin(f * 0.05) * 7 + (missJump > 20 ? -10 : 0)} />
        </g>; })()}
        {swinger && <g transform={`translate(${(slots[swinger] || CEN).x + 30},${(slots[swinger] || CEN).y - 40}) rotate(${stickA})`}>
          <rect x={-8} y={-390} width={16} height={430} rx={8} fill="#c9742a" stroke={INK} strokeWidth={4} />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-8} y={-380 + i * 62} width={16} height={22} fill={['#e0262d', '#fff', '#0b8a4d'][i % 3]} stroke={INK} strokeWidth={2} />)}
          <path d="M0,-388 l-16,-22 M0,-388 l16,-22 M0,-388 l0,-30" stroke="#ff3d81" strokeWidth={5} strokeLinecap="round" />
        </g>}
        {broke && Array.from({length: 90}, (_, i) => {
          const t = f - smashAt; if (t < 1) return null;
          const vx = (hash(i) - 0.5) * 20, vy0 = -(6 + hash(i * 3) * 18), g = 0.75, fy = 930 + hash(i * 7) * 90;
          const x0 = 960 + (hash(i * 11) - 0.5) * 60, y0 = 470;
          const tl = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * g * (fy - y0))) / g;
          let x = x0 + vx * Math.min(t, tl + 30) * 0.8, y = y0 + vy0 * t + 0.5 * g * t * t;
          if (t > tl) { const bt = t - tl; y = fy - Math.abs(Math.sin(bt * 0.28)) * 46 * Math.exp(-bt / 22); }
          const col = ['#ff3d81', '#ffd23f', '#2ec4b6', '#3a86ff', '#ff9f1c', '#9b5de5', '#7bd96b'][i % 7];
          const rot = t < tl ? t * (8 + hash(i * 5) * 14) : 30 * hash(i);
          return i < 62 ? <g key={i} transform={`translate(${x},${y}) rotate(${rot})`}><ellipse rx={13} ry={8} fill={col} stroke={INK} strokeWidth={2.5} /><path d="M-13,0 l-9,-7 v14 Z M13,0 l9,-7 v14 Z" fill={col} stroke={INK} strokeWidth={2} /></g>
            : <path key={i} d="M-16,-10 L16,-6 L9,12 L-13,9 Z" fill={col} stroke={INK} strokeWidth={3} transform={`translate(${x},${y}) rotate(${rot})`} />;
        })}
      </svg>}
      {cricketEl}
      {actors.map((a) => <Char key={a.c} a={{c: a.c, x: a.x, y: a.y, r: a.r, e: a.e, look: a.c === 'MX' && look.v && f - look.at < 200 ? 1.4 : a.look, flip: false}} f={f} extra={{...a.ex}} />)}
      {/* props for arrivals */}
      {actors.filter((a) => a.c === 'ES' && P === undefined && !final).map((a) => <svg key="cup" style={{position: 'absolute', left: a.x + 70, top: a.y - 10}} width={110} height={90} viewBox="0 0 110 90"><path d="M10,24 H62 V54 Q62,76 36,76 Q10,76 10,54 Z" fill="#fff" stroke={INK} strokeWidth={4} /><ellipse cx={36} cy={26} rx={26} ry={6} fill="#6b3216" /><path d="M62,32 Q82,34 78,48 Q74,58 62,54" fill="none" stroke={INK} strokeWidth={4} /><rect x={4} y={72} width={64} height={8} rx={4} fill="#fff" stroke={INK} strokeWidth={3} />{[0, 1, 2].map((i) => <rect key={i} x={74 + i * 9} y={14 + i * 3} width={7} height={38} rx={3} fill="#e8a23c" stroke={INK} strokeWidth={2} transform={`rotate(${12 - i * 10} ${77 + i * 9} 33)`} />)}{[0, 1].map((i) => <path key={i} d={`M${26 + i * 14},14 q6,-8 0,-14`} stroke="#ccc" strokeWidth={3} fill="none" opacity={0.6 + 0.4 * Math.sin(f * 0.1 + i)} />)}</svg>)}
      {actors.filter((a) => a.c === 'US' && P === undefined && !final).map((a) => <svg key="burrito" style={{position: 'absolute', left: a.x - 150, top: a.y - 20}} width={110} height={80} viewBox="0 0 110 80"><g transform="rotate(-18 55 40)"><rect x={8} y={20} width={94} height={40} rx={20} fill="#f0d6a0" stroke={INK} strokeWidth={4} /><path d="M70,22 q18,8 0,36" fill="none" stroke="#c9a36a" strokeWidth={4} /><rect x={8} y={20} width={40} height={40} rx={20} fill="#d9b878" opacity={0.6} /><circle cx={96} cy={40} r={9} fill="#5fb034" /><circle cx={98} cy={38} r={4} fill="#d8344c" /></g></svg>)}
      {actors.filter((a) => a.c === 'CA' && enter === 'CA' && k < 150).map((a) => <svg key="canoe" style={{position: 'absolute', left: a.x - 190, top: a.y + 40, opacity: clamp((150 - k) / 20)}} width={380} height={130} viewBox="0 0 380 130"><path d="M10,40 Q190,110 370,40 L340,28 Q190,76 40,28 Z" fill="#c9742a" stroke={INK} strokeWidth={5} /><path d="M10,40 Q190,110 370,40" fill="none" stroke="#8a4a12" strokeWidth={5} /><g transform={`rotate(${Math.sin(f * 0.25) * 18} 300 30)`}><rect x={296} y={-30} width={10} height={130} rx={5} fill="#8a4a12" stroke={INK} strokeWidth={3} /><ellipse cx={301} cy={100} rx={18} ry={26} fill="#e0262d" stroke={INK} strokeWidth={3} /></g>{[0, 1, 2].map((i) => <ellipse key={i} cx={40 + i * 150 + (f * 4) % 50} cy={112} rx={30} ry={6} fill="rgba(255,255,255,.5)" />)}</svg>)}
      {actors.filter((a) => a.c === 'BZ').map((a) => <svg key="gift" style={{position: 'absolute', left: a.x + 70, top: a.y + 10}} width={100} height={100} viewBox="0 0 100 100"><rect x={10} y={36} width={80} height={58} rx={6} fill="#003F87" stroke={INK} strokeWidth={5} /><rect x={4} y={24} width={92} height={18} rx={5} fill="#CE1126" stroke={INK} strokeWidth={5} /><rect x={44} y={24} width={12} height={70} fill="#fff" /><path d="M50,24 q-26,-24 -30,-4 q2,8 30,4 q28,4 30,-4 q-4,-20 -30,4" fill="#fff" stroke={INK} strokeWidth={4} /></svg>)}
      {final && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 60}, (_, i) => { const x = (hash(i) * W + Math.sin(f / 40 + i) * 40) % W; const y = (hash(i * 9) * H + f * (2 + hash(i * 4) * 3)) % H; return <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={['#e0262d', '#ffffff', '#0b8a4d', '#ffd166', '#ff4d6d', '#60a5fa'][i % 6]} transform={`rotate(${f * 4 + i * 37} ${x + 6} ${y + 10})`} />; })}</svg>}
    </div>
    {montage && <Montage f={f} k={k} />}
    {p.gate && k < 120 && <div style={{position: 'absolute', left: 1500, top: 560, fontFamily: 'Lilita', fontSize: 54, color: '#ffd166', WebkitTextStroke: '3px #1b1430', transform: `rotate(-6deg) scale(${back(k / 14)})`}}>PARTY TIME!</div>}
  </AbsoluteFill>;
};

const Montage: React.FC<{f: number; k: number}> = ({f, k}) => {
  return <div style={{position: 'absolute', right: 40, top: 170, width: 640}}>
    {MONTAGE.map((m, i) => {
      const t0 = 30 + i * 42; const u = back((k - t0) / 14);
      if (k < t0) return null;
      const stackY = Math.max(0, (Math.floor((k - 30) / 30) - i)) * 0;
      return <div key={i} style={{transform: `translateX(${(1 - clamp(u)) * 300}px) scale(${0.8 + 0.2 * clamp(u)})`, opacity: clamp(u), marginBottom: 14, marginTop: stackY}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', borderRadius: 22, background: 'rgba(255,255,255,.95)', boxShadow: '0 8px 24px rgba(0,0,0,.35)'}}>
          <RectFlag c={m[0]} w={64} />
          <div>
            <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 22, color: '#6b6b80'}}>{m[1]} · now</div>
            <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 28, color: '#1b1430'}}>{m[2]}</div>
          </div>
        </div>
      </div>;
    })}
  </div>;
};

const PEEK: Record<string, string> = {dolores: 'MX', cholula: 'MX', tikal: 'GT', cacao: 'ES', spanish: 'ES', pacific: 'JP', canada: 'CA', reef: 'BZ', maya: 'BZ'};
const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p;
  const u = k / Math.max(1, d);
  const z = 1.04 + 0.07 * u;
  const dirs: Record<string, [number, number]> = {dolores: [0, -24], cholula: [0, -20], tikal: [-30, 0], cacao: [0, 10], spanish: [0, 0], pacific: [0, 0], canada: [20, 0], reef: [-30, 10], maya: [0, -20]};
  const [dx, dy] = dirs[p.img] || [0, 0];
  const pk = PEEK[p.img];
  const chipPop = back((k - 20) / 16);
  const still = p.img === 'spanish' || p.img === 'pacific';
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b0818'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: still ? undefined : `translate(${dx * u}px,${dy * u}px) scale(${z})`, transformOrigin: '50% 55%'}}><CutArt id={p.img} f={f} k={k} d={d} /></div>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)'}} />
    <div style={{position: 'absolute', left: 40, bottom: 44, transform: `translateY(${(1 - eOut(k / 18)) * 40}px)`, opacity: eOut(k / 18), display: 'flex', alignItems: 'center', gap: 12, padding: '12px 22px', borderRadius: 16, background: 'rgba(14,10,30,.82)', border: '2px solid rgba(255,255,255,.16)'}}>
      <svg width={26} height={26} viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" fill="#ffd166" /></svg>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: '#fff', letterSpacing: 1}}>{p.label}</div>
    </div>
    {p.chip && <div style={{position: 'absolute', right: 50, top: 190, transform: `scale(${chipPop}) rotate(3deg)`, padding: '14px 30px', borderRadius: 18, background: 'linear-gradient(180deg,#ffd166,#ff9f1c)', border: '5px solid #1b1430', fontFamily: 'Lilita', fontSize: 58, color: '#1b1430', boxShadow: '0 10px 0 #1b1430'}}>{p.chip}</div>}
    {pk && <div style={{position: 'absolute', right: 90, bottom: -40 + (1 - eOut((k - 25) / 20)) * 220}}>
      <div style={{position: 'relative', width: 240, height: 240}}><div style={{position: 'absolute', left: -110, top: -100}}>
        <Ball c={pk} r={110} e={p.img === 'cacao' || p.img === 'spanish' ? 'smug' : 'happy'} t={f} look={-1} lookY={-0.6} rot={-8 + Math.sin(f * 0.08) * 5} acc={ACC[pk]} blinkSeed={2} />
      </div></div>
    </div>}
  </AbsoluteFill>;
};

const CakeScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, p = s.p;
  // candles out after the 'blow' (a line with candles='out' inside this scene)
  let out = -1; for (const l of LINES) if (l.o.candles === 'out' && l.start >= s.start - 80 && l.start < s.end) out = l.start - 66;
  const lit = out >= 0 && f >= out ? clamp(1 - (f - out) / 10) : clamp(k / 12);
  const smoke = out >= 0 && f >= out ? clamp(1 - (f - out - 80) / 120) : 0;
  let flash = 0; for (const l of LINES) if (l.o.photo && l.start >= s.start && l.start < s.end) { const fk = f - l.end - 8; if (fk >= 0 && fk < 24) flash = 1 - fk / 24; }
  const night = !!p.night;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <Backdrop bg={night ? 'night' : 'day'} f={f} zoom={1.25} blur={10} fx={960} fy={650} />
    <AbsoluteFill style={{background: night ? 'radial-gradient(ellipse at 50% 55%, rgba(255,190,90,' + (0.35 * lit) + ') 0%, rgba(8,8,30,.75) 60%)' : 'rgba(255,240,220,.12)'}} />
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      <rect x={-20} y={968} width={W + 40} height={140} fill={night ? '#3a3350' : '#f4eee2'} />
      <rect x={-20} y={960} width={W + 40} height={16} fill={night ? '#4b4466' : '#fffaf0'} />
      <g transform={`translate(960,${960 + (1 - eOut(k / 20)) * 80}) scale(${1.05 + 0.03 * (k / 600)})`}><Cake f={f} lit={lit} smoke={smoke} /></g>
    </svg>
    {p.two && <>
      <Char a={{c: 'MX', x: 420, y: 880, r: 140, e: 'happy', look: 1}} f={f} />
      <Char a={{c: 'BZ', x: 1500, y: 880, r: 128, e: 'happy', look: -1}} f={f} />
    </>}
    {!p.two && night && <Char a={{c: 'MX', x: 400, y: 900, r: 150, e: lit < 0.5 ? 'cry' : 'sad', look: 1, lookY: -0.4} as any} f={f} />}
    {flash > 0 && <AbsoluteFill style={{background: `rgba(255,255,255,${flash})`}} />}
  </AbsoluteFill>;
};

const ClocksScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const u = back((k - 10) / 18);
  const cars = Array.from({length: 4}, (_, i) => ({x: ((f * (2 + i * 0.7) + i * 300) % 1100) - 100, c: ['#e0262d', '#3a86ff', '#ffd23f', '#fff'][i]}));
  return <AbsoluteFill style={{overflow: 'hidden', background: '#87ceeb'}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <defs><linearGradient id="bdUS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a8fe0" /><stop offset="1" stopColor="#cfe6ff" /></linearGradient><linearGradient id="bdMX" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb347" /><stop offset="1" stopColor="#fff0c9" /></linearGradient></defs>
      <rect width={960} height={H} fill="url(#bdUS)" /><rect x={960} width={960} height={H} fill="url(#bdMX)" />
      <circle cx={1500} cy={170} r={80} fill="#fff6b0" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={40 + i * 140} y={380 - (i % 3) * 70} width={110} height={420 + (i % 3) * 70} fill={['#6a7fa8', '#8a9cc2', '#5a6f98'][i % 3]} stroke={INK} strokeWidth={4} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={'w' + i} x={60 + i * 140} y={410 - (i % 3) * 70} width={70} height={50} fill="#ffe9a8" opacity={0.7} />)}
      {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${1010 + i * 170},${740 - (i % 2) * 20})`}><rect x={0} y={-150} width={130} height={150} fill={['#ff6f91', '#ffd23f', '#2ec4b6', '#3a86ff', '#ff9f1c'][i]} stroke={INK} strokeWidth={4} /><rect x={40} y={-90} width={50} height={90} fill="#5b3a1e" /><path d="M-10,-150 H140" stroke={INK} strokeWidth={8} /></g>)}
      <Cactus2 x={1790} y={800} s={0.9} /><Cactus2 x={1560} y={810} s={0.6} />
      <rect y={800} width={W} height={280} fill="#8a8f99" /><rect x={960} y={800} width={960} height={280} fill="#c9a06a" />
      <path d="M0,930 H960" stroke="#fff" strokeWidth={8} strokeDasharray="60 40" />
      {cars.map((c, i) => <g key={i} transform={`translate(${c.x},${850 + (i % 2) * 70})`}><rect x={0} y={-30} width={130} height={40} rx={12} fill={c.c} stroke={INK} strokeWidth={4} /><rect x={28} y={-56} width={70} height={30} rx={10} fill="#bfe6ff" stroke={INK} strokeWidth={4} /><circle cx={28} cy={14} r={14} fill={INK} /><circle cx={102} cy={14} r={14} fill={INK} /></g>)}
      <rect x={950} y={330} width={20} height={600} fill="#fff" />
      {Array.from({length: 12}, (_, i) => <rect key={i} x={950} y={330 + i * 50} width={20} height={25} fill={i % 2 ? '#0b8a4d' : '#e0262d'} />)}
    </svg>
    <div style={{position: 'absolute', left: 140, top: 240, fontFamily: 'Lilita', fontSize: 80, color: '#fff', WebkitTextStroke: '3px #1b1430', textShadow: '0 5px 0 #1b1430'}}>USA</div>
    <div style={{position: 'absolute', left: 1500, top: 330, fontFamily: 'Lilita', fontSize: 80, color: '#fff', WebkitTextStroke: '3px #1b1430', textShadow: '0 5px 0 #1b1430'}}>MEXICO</div>
    <Char a={{c: 'US', x: 600, y: 860, r: 115, e: 'happy', look: 1}} f={f} extra={{acc: ['cap']}} />
    <Char a={{c: 'MX', x: 1330, y: 860, r: 115, e: 'smug', look: -1}} f={f} extra={{acc: ['partyhat']}} />
    <div style={{position: 'absolute', left: 960 - 270, top: 180, width: 540, transform: `scale(${u})`, textAlign: 'center', padding: '16px 0', borderRadius: 24, background: '#ffd166', border: '6px solid #1b1430', fontFamily: 'Lilita', fontSize: 62, color: '#1b1430', boxShadow: '0 10px 0 #1b1430'}}>~3,100 km of border</div>
  </AbsoluteFill>;
};
const Cactus2: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-14} y={-150} width={28} height={150} rx={14} fill="#3d8b3d" stroke="#215a26" strokeWidth={3} /><path d="M-14,-90 h-26 a12,12 0 0 1 -12,-12 v-40 a12,12 0 0 1 24,0 v28 h14 Z" fill="#3d8b3d" stroke="#215a26" strokeWidth={3} /><path d="M14,-70 h26 a12,12 0 0 0 12,-12 v-40 a12,12 0 0 0 -24,0 v28 h-14 Z" fill="#3d8b3d" stroke="#215a26" strokeWidth={3} /></g>;

const NameCardScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  let rev = -1; for (const l of LINES) if (l.o.reveal && l.start >= s.start && l.start < s.end) rev = l.start;
  const spot = rev >= 0 ? eOut((f - rev) / 30) : 0;
  const fallen = [['ES', -560], ['JP', -330], ['US', 330], ['GT', 560]];
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <Backdrop bg="night" f={f} zoom={1.6} blur={12} fx={960} fy={700} />
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 60%, rgba(255,220,150,${0.18 + 0.25 * spot}) 0%, rgba(5,5,25,${0.55 + 0.25 * spot}) 55%)`}} />
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      <rect x={0} y={760} width={W} height={320} fill="#efe9dc" />
      <rect x={0} y={760} width={W} height={18} fill="#d8cfbd" />
      {fallen.map(([c, x], i) => <g key={i} transform={`translate(${960 + (x as number)},${800}) rotate(${(i % 2 ? 6 : -5)})`}><rect x={-120} y={-10} width={240} height={60} rx={8} fill="#fff" stroke="#b9b0a0" strokeWidth={4} /><text x={0} y={32} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#9a917f">{(({ES: 'SPAIN', JP: 'JAPAN', US: 'USA', GT: 'GUATEMALA'} as any)[c as string])}</text></g>)}
    </svg>
    <div style={{position: 'absolute', left: 960 - 200, top: 520 + (1 - eOut(k / 24)) * 60, width: 400, height: 250, transform: `scale(${1 + spot * 0.12})`}}>
      <svg width={400} height={250} viewBox="0 0 400 250">
        <path d="M30,240 L70,40 L330,40 L370,240 Z" fill="#fffdf7" stroke="#1b1430" strokeWidth={6} />
        <g transform="translate(130,66)"><svg width={140} height={96} viewBox="0 0 140 96"><clipPath id="nzc"><rect width={140} height={96} rx={8} /></clipPath><g clipPath="url(#nzc)"><Flag c="BZ" w={140} h={96} /></g><rect width={140} height={96} rx={8} fill="none" stroke="#1b1430" strokeWidth={4} /></svg></g>
        <text x={200} y={190} textAnchor="middle" fontFamily="Lilita" fontSize={60} fill="#1b1430">BELIZE</text>
      </svg>
    </div>
  </AbsoluteFill>;
};
const RectFlagG: React.FC<{c: string; w: number}> = ({w}) => <g><rect width={w} height={w / 3} fill="#E70011" /><rect y={w / 3} width={w} height={w / 3} fill="#fff" /><rect width={w} height={(w * 2) / 3} fill="none" stroke="#1b1430" strokeWidth={3} /></g>;

const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <Backdrop bg="party" f={f} zoom={1.15} blur={8} />
    <AbsoluteFill style={{background: 'rgba(15,10,40,.55)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', transform: `scale(${back(k / 16)})`, fontFamily: 'Lilita', fontSize: 104, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: '4px #1b1430', textShadow: '0 8px 0 #1b1430'}}>WHICH COUNTRY WOULD COME<br />TO YOUR BIRTHDAY FIRST?</div>
    {CAST_ALL.map((c, i) => <Char key={c} a={{c, x: 330 + i * 210, y: 880 + (i % 2) * 20, r: 80, e: c === 'CA' ? 'calm' : 'laugh'}} f={f + i * 13} />)}
  </AbsoluteFill>;
};

const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'party') return <PartyScene s={s} f={f} />;
  if (s.type === 'call') {
    const base = {...s, type: 'party', p: {...s.p}};
    return <AbsoluteFill><PartyScene s={base} f={f} /><Phone who={s.p.who} f={f} k={f - s.start} scene={s} /></AbsoluteFill>;
  }
  if (s.type === 'cut') return <CutScene s={s} f={f} />;
  if (s.type === 'cake') return <CakeScene s={s} f={f} />;
  if (s.type === 'clocks') return <ClocksScene s={s} f={f} />;
  if (s.type === 'namecard') return <NameCardScene s={s} f={f} />;
  if (s.type === 'question') return <QuestionScene s={s} f={f} />;
  return null;
};

// party scenes that continue the same background should not crossfade (same set)
const sameSet = (a: any, b: any) => (a.type === 'party' || a.type === 'call') && (b.type === 'party' || b.type === 'call') && a.p.bg === b.p.bg;

export const BdayMexico: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end);
  if (i < 0) i = SCENES.length - 1;
  const s = SCENES[i];
  const prev = i > 0 ? SCENES[i - 1] : null;
  const kk = f - s.start;
  const xf = prev && kk < XF && !sameSet(prev, s);
  const u = xf ? eIO(kk / XF) : 1;
  const night = (s.p.bg || '') === 'night' || (s.p.bg || '') === 'party' || (s.type === 'cake' && s.p.night);
  const showClock = s.type === 'party' || s.type === 'call';
  return <AbsoluteFill style={{background: '#0b0818'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    {s.type === 'party' || s.type === 'call' ? <Ringing f={f} /> : null}
    {showClock && <Clock f={f} night={night} />}
    {s.type !== 'question' && <Subtitle f={f} />}
    <CTA f={f} />
    <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(0,0,0,.28) 100%)'}} />
  </AbsoluteFill>;
};
