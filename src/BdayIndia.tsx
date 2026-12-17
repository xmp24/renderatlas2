// Bday India: "Nobody came to India's birthday... except one country" (countryballs, 1080p60)
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {Ball, Expr, FlagDot, RectFlag, INK} from './BdayChars';
import TLJ from './BdayTimeline.json';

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

const NAME: Record<string, string> = {IN: 'India', NP: 'Nepal', UK: 'UK', JP: 'Japan', US: 'USA', BT: 'Bhutan', ID: 'Indonesia', N: 'Narrator', ALL: 'Everyone', ALL2: 'Everyone'};
const ACC: Record<string, string[]> = {IN: ['partyhat'], UK: ['tophat', 'monocle'], JP: ['headband'], US: ['cap'], BT: [], ID: ['flower'], NP: []};
const CAST_ALL = ['IN', 'ID', 'NP', 'UK', 'JP', 'BT', 'US'];
// motion personality: bob speed, bob amp, tilt amp, talk squash, phase
const STY: Record<string, {sp: number; amp: number; tilt: number; sq: number; ph: number; hopEvery: number}> = {
  IN: {sp: 0.105, amp: 7, tilt: 3.5, sq: 0.11, ph: 0, hopEvery: 0},
  ID: {sp: 0.13, amp: 9, tilt: 4, sq: 0.1, ph: 1.7, hopEvery: 95},
  NP: {sp: 0.21, amp: 6, tilt: 6, sq: 0.12, ph: 0.6, hopEvery: 52},
  UK: {sp: 0.045, amp: 2.5, tilt: 1.2, sq: 0.05, ph: 2.4, hopEvery: 0},
  JP: {sp: 0.16, amp: 3, tilt: 0.8, sq: 0.06, ph: 3.1, hopEvery: 140},
  BT: {sp: 0.035, amp: 10, tilt: 5, sq: 0.06, ph: 4.0, hopEvery: 0},
  US: {sp: 0.12, amp: 14, tilt: 7, sq: 0.13, ph: 5.2, hopEvery: 64},
};

// ---------------------------------------------------------------- timeline helpers
type Line = {spk: string; text: string; start: number; end: number; o: any; env: number[]};
const LINES: Line[] = TL.lines;
const SCENES: any[] = TL.scenes;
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
  if (c === 'IN') { const {v} = optAt(f, 'expr', s0, s1); return (v as Expr) || def; }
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
        <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 18, color: '#b8b3d9'}}>15 AUGUST</div>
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

// background image with day/sunset/night/party, slow drift
const BG: Record<string, string> = {day: 'party_day.jpg', sunset: 'party_sunset.jpg', night: 'party_night.jpg', party: 'party_fest.jpg'};
const Backdrop: React.FC<{bg: string; f: number; zoom?: number; blur?: number; fx?: number; fy?: number}> = ({bg, f, zoom = 1, blur = 0, fx = 960, fy = 700}) => {
  const z = zoom * (1.03 + 0.012 * Math.sin(f / 300));
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Img src={staticFile('bday/' + (BG[bg] || bg))} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `scale(${z})`, transformOrigin: `${fx}px ${fy}px`, filter: blur ? `blur(${blur}px)` : undefined}} />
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
  const st = STY[a.c] || STY.IN;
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
  const tiers = [{w: 520, h: 150, c: '#138808', d: '#0e6b06'}, {w: 400, h: 130, c: '#ffffff', d: '#e7e1d6'}, {w: 290, h: 120, c: '#FF9933', d: '#e57f1c'}];
  let y = 0; const parts: any[] = [];
  tiers.forEach((t, i) => {
    const top = -y - t.h;
    parts.push(<g key={i}>
      <rect x={-t.w / 2} y={top} width={t.w} height={t.h} rx={18} fill={t.c} />
      <rect x={-t.w / 2} y={top} width={t.w} height={t.h} rx={18} fill="url(#tierSh)" stroke={INK} strokeWidth={6} />
      <path d={`M${-t.w / 2 + 4},${top + 22} ` + Array.from({length: 9}, (_, k) => `q${t.w / 18},${28 + (k % 3) * 10} ${t.w / 9 - 0.9},0`).join(' ') + ` V${top + 4} H${-t.w / 2 + 4} Z`} fill={i === 1 ? '#ffd166' : '#fff5e0'} opacity={0.95} />
      {Array.from({length: 7}, (_, k) => <circle key={k} cx={-t.w / 2 + (k + 0.5) * (t.w / 7)} cy={top + t.h * 0.66} r={9} fill={['#ff4d6d', '#ffd166', '#06d6a0', '#118ab2'][(k + i) % 4]} stroke={INK} strokeWidth={3} />)}
    </g>);
    y += t.h - 4;
  });
  // candles on top + "79"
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
        <rect x={cx - 5} y={topY - 58 - (k % 2) * 8} width={10} height={58 + (k % 2) * 8} rx={3} fill={k % 3 === 0 ? '#ff9933' : k % 3 === 1 ? '#fff' : '#22c55e'} stroke={INK} strokeWidth={2.5} />
        {fl > 0.02 && <g transform={`translate(${cx},${topY - 70 - (k % 2) * 8}) scale(${fl})`}>
          <ellipse cx={0} cy={-6} rx={16} ry={22} fill="#ffcf5a" opacity={0.25} />
          <path d={`M0,-22 C8,-10 8,0 0,4 C-8,0 -8,-10 0,-22 Z`} fill="#ffb703" transform={`rotate(${Math.sin(f * 0.5 + k) * 8})`} />
          <path d={`M0,-12 C4,-5 4,0 0,2 C-4,0 -4,-5 0,-12 Z`} fill="#fff3b0" />
        </g>}
        {smoke > 0 && <path d={`M${cx},${topY - 66} q${8 * Math.sin(k)},-30 0,-60 q-8,-30 0,-60`} stroke="#d9d9e8" strokeWidth={4} fill="none" opacity={smoke * 0.6} strokeDasharray="6 6" strokeDashoffset={-f} />}
      </g>;
    })}
    <g transform={`translate(0,${topY - 130})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily="Lilita" fontSize={110} fill="#ffd166" stroke={INK} strokeWidth={8} paintOrder="stroke">79</text>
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
  const caller = who === 'US' ? 'NEW YORK · 9:30 AM' : who === 'UK' ? 'LONDON' : who === 'JP' ? 'TOKYO' : who === 'NP' ? 'MOUNT EVEREST' : who === 'BT' ? 'THIMPHU' : '';
  const gx = glitch ? (hash(f) - 0.5) * 14 : 0;
  return <div style={{position: 'absolute', left: 1270 + gx, top: 300, width: 520, height: 600, transform: `scale(${s}) rotate(${(1 - s) * 6}deg)`, transformOrigin: '60% 80%'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 54, background: 'linear-gradient(160deg,#2b2253,#120d26)', border: '8px solid #0b0818', boxShadow: '0 30px 60px rgba(0,0,0,.55), inset 0 0 0 2px rgba(255,255,255,.08)'}} />
    <div style={{position: 'absolute', left: 26, top: 26, right: 26, bottom: 120, borderRadius: 34, overflow: 'hidden', background: who === 'US' ? 'linear-gradient(180deg,#7cc6ff,#d9f0ff)' : who === 'UK' ? 'linear-gradient(180deg,#8a96a8,#c9d1dc)' : who === 'NP' ? 'linear-gradient(180deg,#9fd3ff,#ffffff)' : who === 'JP' ? 'linear-gradient(180deg,#ffd1dc,#fff4f6)' : 'linear-gradient(180deg,#bfe6c8,#f4fff6)'}}>
      {who === 'UK' && Array.from({length: 30}, (_, i) => <div key={i} style={{position: 'absolute', left: (hash(i) * 470 + f * 0.5) % 470, top: (hash(i * 3) * 460 + f * 9) % 460, width: 3, height: 22, background: 'rgba(255,255,255,.6)', transform: 'rotate(12deg)'}} />)}
      {who === 'NP' && <svg style={{position: 'absolute', left: 0, top: 200}} width={470} height={260}><path d="M0,260 L120,60 L170,120 L250,10 L340,140 L400,90 L470,170 L470,260 Z" fill="#e9f1ff" stroke="#9db4d6" strokeWidth={4} /><path d="M215,60 L250,10 L285,62 L262,52 L250,64 L235,50 Z" fill="#fff" /></svg>}
      <div style={{position: 'absolute', left: 235 - 130, top: 110}}>
        <div style={{position: 'relative', width: 260, height: 260}}>
          <div style={{position: 'absolute', left: -110 + (who === 'NP' ? 0 : 0), top: -110 + Math.sin(f * STY[who].sp) * STY[who].amp * 0.6}}>
            <Ball c={who} r={110} e={who === 'UK' && glitch ? 'scared' : who === 'BT' ? 'calm' : who === 'UK' ? 'smug' : 'happy'} t={f} sx={1 - A * 0.05} sy={1 + A * 0.09} rot={Math.sin(f * 0.07 + 1) * 4 + A * 5 * Math.sin(f * 0.4)} acc={ACC[who]} blinkSeed={3} />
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
  ['DE', 'Germany', 'So sorry! Working late. Very efficiently.'],
  ['FR', 'France', 'Bonne fête! Can\'t come... strike today.'],
  ['IT', 'Italy', 'Pasta emergency. Next year!!'],
  ['SE', 'Sweden', 'Still assembling my chair. Sorry.'],
  ['NL', 'Netherlands', 'Cycling there. ETA: 6 weeks.'],
  ['RU', 'Russia', 'Too far. Even for me.'],
  ['TH', 'Thailand', 'Stuck in Bangkok traffic!'],
  ['NG', 'Nigeria', 'Happy birthday!! Can\'t make it'],
];

const PartyScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, p = s.p;
  const cast: string[] = p.cast || ['IN'];
  const final = !!p.final;
  const s0 = s.start, s1 = s.end;
  // India state
  const inE = exprFor('IN', f, s0, s1, p.bg === 'night' ? 'sad' : 'happy');
  const cr = optAt(f, 'cricket', s0, s1);
  const pyr = optAt(f, 'pyr', s0, s1);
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
  if (n === 1) slots.IN = {x: 600, y: 880, r: 135};
  else if (n === 2) { slots.IN = {x: 700, y: 880, r: 130}; slots.ID = {x: 1130, y: 880, r: 120}; }
  else {
    const order = ['US', 'BT', 'NP', 'IN', 'ID', 'JP', 'UK'].filter((c) => cast.includes(c));
    const span = Math.min(1720, 250 * order.length);
    order.forEach((c, i) => { slots[c] = {x: 960 - span / 2 + (i + 0.5) * (span / order.length), y: 880 + (i % 2) * 36, r: c === 'IN' ? 110 : 92}; });
  }
  // pyramid layout overrides
  const P = pyr.v as number | undefined;
  if (P !== undefined) {
    const kk = f - pyr.at;
    const tgt: Record<string, {x: number; y: number}> = {NP: {x: 760, y: 900}, ID: {x: 960, y: 900}, BT: {x: 1160, y: 900}, JP: {x: 860, y: 712}, US: {x: 1060, y: 712}, IN: {x: 960, y: 526}, UK: {x: 1560, y: 890}};
    const stage: Record<string, number> = {NP: 1, ID: 1, BT: 2, JP: 3, US: 4, IN: 5, UK: 4};
    const wait: Record<string, {x: number; y: number}> = {US: {x: 210, y: 900}, IN: {x: 400, y: 890}, JP: {x: 1390, y: 900}, BT: {x: 1550, y: 890}, UK: {x: 1720, y: 900}, NP: {x: 560, y: 900}, ID: {x: 1230, y: 890}};
    for (const c of cast) {
      const st = stage[c];
      const base = {...slots[c], ...wait[c]};
      const fp = LINES.find((l) => l.o.pyr !== undefined && l.start >= s0)!.start;
      const u0 = eIO((f - fp) / 36);
      const from = slots[c];
      const wpos = {x: lerp(from.x, base.x, u0), y: lerp(from.y, base.y, u0) - Math.sin(u0 * Math.PI) * 30, r: lerp(from.r, 98, u0)};
      if (P < st) slots[c] = wpos;
      if (P >= st) {
        const u = P === st ? eIO(kk / 34) : 1;
        slots[c] = {x: lerp(wpos.x, tgt[c].x, u), y: lerp(wpos.y, tgt[c].y, u) - (P === st ? Math.sin(u * Math.PI) * 120 : 0), r: 98};
        if (c === 'IN' && P === 6) slots[c].y -= Math.max(0, Math.sin(clamp(kk / 50) * Math.PI * 0.5)) * 140;
        if (c === 'IN' && P >= 7) slots[c].y -= Math.max(0, 140 - (f - pyr.at) * 6);
      }
    }
  }
  // enter animation for newcomer
  const enter = p.enter as string | undefined;
  const wob = P !== undefined && P >= 5 && P < 7 ? Math.sin(f * 0.22) * (P === 5 ? 7 : 4) : 0;
  const smashK = P !== undefined && P >= 7 ? f - pyr.at : -1;
  // camera
  let camZ = 1, camX = 960, camY = 760;
  if (close) { const u = eIO((f - close) / 50); camZ = lerp(1, 1.32, u); camX = 600; camY = 820; }
  if (P !== undefined && P >= 1) { camZ = 1.08; camX = 960; camY = 650; }
  const shakeX = shake.v && f - shake.at < 30 ? Math.sin(f * 2.1) * 9 * (1 - (f - shake.at) / 30) : 0;
  const tint = p.bg === 'night' ? 'rgba(20,24,70,.18)' : 'rgba(0,0,0,0)';

  const actors = cast.map((c) => {
    const sl = slots[c];
    let x = sl.x, y = sl.y, e: Expr = c === 'IN' ? inE : 'happy';
    let ex: any = {};
    if (c !== 'IN') {
      if (c === 'BT') e = 'calm';
      if (c === 'UK') e = 'smug';
      if (c === 'NP' && faint.v && f >= faint.at + 50) { e = 'dead'; ex.rot = Math.min(90, (f - faint.at - 50) * 6); ex.dy = Math.min(40, (f - faint.at - 50) * 3); }
      if (c === 'JP' && bow.v && f >= bow.at) { const u = Math.sin(clamp((f - bow.at) / 50) * Math.PI); ex.rot = -u * 35; ex.dy = u * 20; e = 'sad'; }
      if (c === 'JP' && bow.v && f < bow.at) e = 'sad';
    }
    if (c === 'IN' && p.bg === 'night' && !final && cast.length > 2 && inE === 'sad') e = 'happy';
    if (c === 'IN' && hop.v && f - hop.at < 40) ex.dy = -Math.sin(((f - hop.at) / 40) * Math.PI) * 70;
    if (c === 'IN' && dance.v && f - dance.at < 160) { ex.rot = Math.sin((f - dance.at) * 0.3) * 14; x += Math.sin((f - dance.at) * 0.15) * 30; }
    if (c === 'IN') { x += shakeX; }
    if (P !== undefined && P >= 1 && c !== 'UK') { ex.rot = (ex.rot || 0) + wob * (c === 'IN' ? 2 : 1); e = P >= 5 && P < 7 ? 'scared' : P >= 7 ? 'laugh' : e; if (c === 'JP' && P >= 5 && P < 7) e = 'scared'; }
    if (P !== undefined && P >= 8 && c === 'UK') e = 'sad';
    if (smashK >= 0 && c !== 'UK') ex.wet = clamp(smashK / 10);
    if (c === 'UK' && P !== undefined && P >= 8) ex.wet = 0.6;
    if (final) { e = c === 'IN' ? (inE === 'cry' ? 'cry' : 'laugh') : c === 'BT' ? 'calm' : 'laugh'; }
    const ALL2 = LINES.find((l) => l.spk === 'ALL2');
    if (final && ALL2 && f >= ALL2.start - 6) { e = c === 'ID' ? 'shock' : 'scared'; }
    if (final && ALL2 && f >= ALL2.start - 6 && c !== 'ID') ex.rot = (ex.rot || 0) + (c === 'US' ? 10 : -6);
    // entering
    if (c === enter) {
      const u = clamp(k / (c === 'UK' ? 90 : c === 'BT' ? 80 : c === 'JP' ? 70 : c === 'US' ? 40 : 46));
      const sx0 = 1990, sy0 = 860;
      const uu = c === 'UK' ? u : c === 'JP' ? Math.floor(u * 6) / 6 + eOut((u * 6) % 1) / 6 : eOut(u);
      x = lerp(sx0, x, uu); y = lerp(sy0, y, uu);
      if (c === 'US') y -= Math.sin(u * Math.PI) * 260;
      if (c === 'NP') ex.rot = (ex.rot || 0) - (1 - u) * 25;
      if (c === 'ID') y -= Math.abs(Math.sin(u * Math.PI * 4)) * 40 * (1 - u);
      if (c === 'JP') y -= Math.abs(Math.sin(u * Math.PI * 6)) * 24 * (1 - u);
      if (u < 1) e = c === 'NP' ? 'laugh' : e;
    }
    return {c, x, y, r: sl.r, e, ex, look: c === 'IN' && cast.length > 1 ? 1 : c === 'IN' ? 0.4 : -0.6};
  });
  // India looks toward the gate when asked
  const look = optAt(f, 'look', s0, s1);

  // cricket gag
  let cricketEl: any = null;
  const crEnd = (() => { if (cr.v === undefined) return 0; const i = LINES.findIndex((l) => l.start === cr.at); const nx = LINES.slice(i + 1).find((l) => l.o.cricket === undefined); return nx ? nx.start : 1e9; })();
  if (cr.v !== undefined && f < crEnd) {
    const ck = f - cr.at, c = cr.v as number;
    const roles = ['GULLY CRICKET', 'BOWLER', 'BATTER', 'UMPIRE', 'THE BALL?!'];
    const ix = actors.findIndex((a) => a.c === 'IN');
    if (ix >= 0) {
      const a = actors[ix];
      if (c === 1) a.x = 1150;
      if (c === 2) a.x = 640;
      if (c === 3) a.x = 900;
      if (c === 4) { a.r = lerp(135, 40, eOut(ck / 30)); a.x = 900 + ck * 6; a.y = 960; a.ex.rot = ck * 12; }
    }
    cricketEl = <>
      <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
        {[0, 1, 2].map((i) => <rect key={i} x={420 + i * 22} y={810} width={10} height={140} rx={4} fill="#f5deb3" stroke={INK} strokeWidth={4} />)}
        <rect x={414} y={800} width={68} height={10} rx={4} fill="#f5deb3" stroke={INK} strokeWidth={3} />
        {c === 1 && <circle cx={lerp(1080, 520, eOut(ck / 30))} cy={850 - Math.sin(clamp(ck / 30) * Math.PI) * 120} r={18} fill="#c1121f" stroke={INK} strokeWidth={4} />}
        {c === 2 && <g transform={`translate(760,860) rotate(${lerp(40, -80, eOut(ck / 10))})`}><rect x={-14} y={-200} width={28} height={70} rx={8} fill="#8d5524" stroke={INK} strokeWidth={4} /><rect x={-24} y={-140} width={48} height={150} rx={12} fill="#e0b97a" stroke={INK} strokeWidth={5} /></g>}
        {c === 2 && ck > 8 && <circle cx={760 + (ck - 8) * 30} cy={800 - (ck - 8) * 22} r={16} fill="#c1121f" stroke={INK} strokeWidth={4} />}
        {c === 3 && <g transform="translate(900,700)"><ellipse cx={0} cy={0} rx={110} ry={26} fill="#fff" stroke={INK} strokeWidth={5} /><path d="M-80,0 Q0,-90 80,0 Z" fill="#fff" stroke={INK} strokeWidth={5} /></g>}
      </svg>
      <div style={{position: 'absolute', left: W / 2, top: 230, transform: `translateX(-50%) scale(${back((f - cr.at) / 14)}) rotate(-4deg)`, fontFamily: 'Lilita', fontSize: 74, color: '#fff', WebkitTextStroke: '3px #1b1430', textShadow: '0 6px 0 #1b1430'}}>{roles[c]}</div>
      {c === 2 && ck > 20 && ck < 120 && <div style={{position: 'absolute', left: 1240, top: 380, transform: `scale(${back((ck - 20) / 12)}) rotate(8deg)`, fontFamily: 'Lilita', fontSize: 130, color: '#ffd166', WebkitTextStroke: '4px #1b1430'}}>SIX!</div>}
      {c === 3 && <div style={{position: 'absolute', left: 1180, top: 420, fontFamily: 'Lilita', fontSize: 100, color: (f - cr.at) < 70 ? '#ff4d6d' : '#4ade80', WebkitTextStroke: '4px #1b1430', transform: `rotate(-6deg) scale(${back(((f - cr.at) % 70) / 10)})`}}>{(f - cr.at) < 70 ? 'OUT!' : 'NOT OUT!'}</div>}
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
        <path d={`M300,120 Q960,${210 + Math.sin(f * 0.05) * 6} 1620,120`} stroke="#6b4423" strokeWidth={6} fill="none" />
        {(P === undefined || P < 7) && <g transform={`translate(${960 + Math.sin(f * 0.05) * 8},${250 + (P !== undefined && P >= 6 ? Math.sin(f * 0.9) * 4 : 0)})`}>
          <line x1={0} y1={-90} x2={0} y2={-10} stroke="#6b4423" strokeWidth={5} />
          <ellipse cx={0} cy={40} rx={78} ry={62} fill="#b5542b" stroke={INK} strokeWidth={6} />
          <ellipse cx={0} cy={-6} rx={42} ry={14} fill="#8a3b1a" stroke={INK} strokeWidth={5} />
          <path d="M-70,30 Q0,60 70,30" stroke="#ffd166" strokeWidth={8} fill="none" />
          {[-40, 0, 40].map((x) => <circle key={x} cx={x} cy={52} r={7} fill="#ff9933" />)}
        </g>}
        {P !== undefined && P >= 7 && Array.from({length: 40}, (_, i) => {
          const a = hash(i) * Math.PI * 2, sp = 6 + hash(i * 3) * 14, tt = smashK;
          const x = 960 + Math.cos(a) * sp * tt, y = 260 + Math.sin(a) * sp * tt + 0.35 * tt * tt;
          return i < 14 ? <path key={i} d="M-14,-10 L14,-6 L8,12 L-12,8 Z" fill="#b5542b" stroke={INK} strokeWidth={3} transform={`translate(${x},${y}) rotate(${tt * 10 + i * 30})`} /> : <circle key={i} cx={x} cy={y} r={8 + hash(i * 5) * 12} fill="#fffdf2" stroke="#e8e2d0" strokeWidth={2} />;
        })}
      </svg>}
      {cricketEl}
      {actors.map((a) => <Char key={a.c} a={{c: a.c, x: a.x, y: a.y, r: a.r, e: a.e, look: a.c === 'IN' && look.v && f - look.at < 200 ? 1.4 : a.look, flip: false}} f={f} extra={{...a.ex, acc: a.c === 'UK' ? ['tophat', 'monocle'] : undefined}} />)}
      {/* props for arrivals */}
      {actors.filter((a) => a.c === 'UK').map((a) => <svg key="tea" style={{position: 'absolute', left: a.x + 70, top: a.y - 10}} width={90} height={80} viewBox="0 0 90 80"><path d="M10,20 H60 V50 Q60,70 35,70 Q10,70 10,50 Z" fill="#fff" stroke={INK} strokeWidth={4} /><path d="M60,28 Q80,30 76,44 Q72,54 60,50" fill="none" stroke={INK} strokeWidth={4} /><rect x={6} y={68} width={58} height={8} rx={4} fill="#fff" stroke={INK} strokeWidth={3} />{[0, 1].map((i) => <path key={i} d={`M${26 + i * 14},14 q6,-8 0,-14`} stroke="#ccc" strokeWidth={3} fill="none" opacity={0.6 + 0.4 * Math.sin(f * 0.1 + i)} />)}</svg>)}
      {actors.filter((a) => a.c === 'US').map((a) => <svg key="pan" style={{position: 'absolute', left: a.x - 150, top: a.y - 20}} width={90} height={80} viewBox="0 0 90 80">{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={45} cy={62 - i * 11} rx={38} ry={12} fill="#e9b872" stroke={INK} strokeWidth={3} />)}<rect x={36} y={14} width={18} height={10} rx={3} fill="#fff3a0" stroke={INK} strokeWidth={2} /><path d="M45,22 q-4,10 -2,20" stroke="#c77d1a" strokeWidth={4} fill="none" /></svg>)}
      {actors.filter((a) => a.c === 'BT' && enter === 'BT' && k < 140).map((a) => <svg key="bike" style={{position: 'absolute', left: a.x - 150, top: a.y + 30, opacity: clamp((140 - k) / 20)}} width={300} height={140} viewBox="0 0 300 140"><circle cx={60} cy={90} r={42} fill="none" stroke={INK} strokeWidth={8} /><circle cx={240} cy={90} r={42} fill="none" stroke={INK} strokeWidth={8} />{[0, 1, 2, 3].map((i) => <line key={i} x1={60} y1={90} x2={60 + Math.cos(f * 0.3 + i * 1.57) * 40} y2={90 + Math.sin(f * 0.3 + i * 1.57) * 40} stroke={INK} strokeWidth={3} />)}<path d="M60,90 L130,40 L240,90 M130,40 L200,40 L240,90" stroke="#16a34a" strokeWidth={9} fill="none" strokeLinejoin="round" /></svg>)}
      {actors.filter((a) => a.c === 'ID').map((a) => <svg key="gift" style={{position: 'absolute', left: a.x + 70, top: a.y + 10}} width={100} height={100} viewBox="0 0 100 100"><rect x={10} y={36} width={80} height={58} rx={6} fill="#e70011" stroke={INK} strokeWidth={5} /><rect x={4} y={24} width={92} height={18} rx={5} fill="#ff4d6d" stroke={INK} strokeWidth={5} /><rect x={44} y={24} width={12} height={70} fill="#fff" /><path d="M50,24 q-26,-24 -30,-4 q2,8 30,4 q28,4 30,-4 q-4,-20 -30,4" fill="#fff" stroke={INK} strokeWidth={4} /></svg>)}
      {final && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 60}, (_, i) => { const x = (hash(i) * W + Math.sin(f / 40 + i) * 40) % W; const y = (hash(i * 9) * H + f * (2 + hash(i * 4) * 3)) % H; return <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={['#ff9933', '#ffffff', '#22c55e', '#ffd166', '#ff4d6d', '#60a5fa'][i % 6]} transform={`rotate(${f * 4 + i * 37} ${x + 6} ${y + 10})`} />; })}</svg>}
    </div>
    {montage && <Montage f={f} k={k} />}
    {p.gate && k < 120 && <div style={{position: 'absolute', left: 1500, top: 560, fontFamily: 'Lilita', fontSize: 54, color: '#ffd166', WebkitTextStroke: '3px #1b1430', transform: `rotate(-6deg) scale(${back(k / 14)})`}}>PARTY TIME!</div>}
  </AbsoluteFill>;
};

const Montage: React.FC<{f: number; k: number}> = ({f, k}) => {
  return <div style={{position: 'absolute', right: 40, top: 170, width: 640}}>
    {MONTAGE.map((m, i) => {
      const t0 = 30 + i * 30; const u = back((k - t0) / 14);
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

const PEEK: Record<string, string> = {redfort: 'IN', moon: 'IN', everest: 'NP', tea: 'IN', kohinoor: 'UK', train: 'JP', bhutan: 'BT', dakota: 'ID', republic: 'ID'};
const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start, p = s.p;
  const u = k / Math.max(1, d);
  const z = 1.06 + 0.1 * u;
  const dirs: Record<string, [number, number]> = {redfort: [0, -30], moon: [-40, 0], everest: [30, -20], tea: [-30, 10], kohinoor: [0, 20], train: [-50, 0], bhutan: [40, 0], dakota: [-60, -10], republic: [0, -30]};
  const [dx, dy] = dirs[p.img] || [0, 0];
  const pk = PEEK[p.img];
  const chipPop = back((k - 20) / 16);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b0818'}}>
    <Img src={staticFile(`bday/${p.img}.jpg`)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `translate(${dx * u}px,${dy * u}px) scale(${z})`}} />
    {p.img === 'moon' && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i) * W} cy={hash(i * 3) * 400} r={1.5 + hash(i * 5) * 1.5} fill="#fff" opacity={0.3 + 0.7 * Math.abs(Math.sin(f / 20 + i))} />)}</svg>}
    {p.img === 'kohinoor' && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{[0, 1, 2, 3, 4].map((i) => { const t = (f / 30 + i / 5) % 1; return <path key={i} d="M0,-22 L5,-5 L22,0 L5,5 L0,22 L-5,5 L-22,0 L-5,-5 Z" fill="#fff" opacity={Math.sin(t * Math.PI)} transform={`translate(${880 + hash(i) * 160},${420 + hash(i * 7) * 140}) scale(${Math.sin(t * Math.PI) * 1.3})`} />; })}</svg>}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)'}} />
    <div style={{position: 'absolute', left: 40, bottom: 44, transform: `translateY(${(1 - eOut(k / 18)) * 40}px)`, opacity: eOut(k / 18), display: 'flex', alignItems: 'center', gap: 12, padding: '12px 22px', borderRadius: 16, background: 'rgba(14,10,30,.82)', border: '2px solid rgba(255,255,255,.16)'}}>
      <svg width={26} height={26} viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" fill="#ffd166" /></svg>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 28, color: '#fff', letterSpacing: 1}}>{p.label}</div>
    </div>
    {p.chip && <div style={{position: 'absolute', right: 50, top: 190, transform: `scale(${chipPop}) rotate(3deg)`, padding: '14px 30px', borderRadius: 18, background: 'linear-gradient(180deg,#ffd166,#ff9f1c)', border: '5px solid #1b1430', fontFamily: 'Lilita', fontSize: 58, color: '#1b1430', boxShadow: '0 10px 0 #1b1430'}}>{p.chip}</div>}
    {pk && <div style={{position: 'absolute', right: 90, bottom: -40 + (1 - eOut((k - 25) / 20)) * 220}}>
      <div style={{position: 'relative', width: 240, height: 240}}><div style={{position: 'absolute', left: -110, top: -100}}>
        <Ball c={pk} r={110} e={p.img === 'kohinoor' ? 'scared' : 'happy'} t={f} look={-1} lookY={-0.6} rot={-8 + Math.sin(f * 0.08) * 5} acc={ACC[pk]} blinkSeed={2} />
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
      <Char a={{c: 'IN', x: 420, y: 880, r: 140, e: 'happy', look: 1}} f={f} />
      <Char a={{c: 'ID', x: 1500, y: 880, r: 128, e: 'happy', look: -1}} f={f} />
    </>}
    {!p.two && night && <Char a={{c: 'IN', x: 400, y: 900, r: 150, e: lit < 0.5 ? 'cry' : 'sad', look: 1, lookY: -0.4} as any} f={f} />}
    {flash > 0 && <AbsoluteFill style={{background: `rgba(255,255,255,${flash})`}} />}
  </AbsoluteFill>;
};

const ClocksScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const half = (side: number) => {
    const day = side === 1;
    const mins = day ? 9 * 60 + 30 : 19 * 60;
    const hA = ((mins / 60) % 12) * 30, mA = (mins % 60) * 6;
    const u = back((k - side * 10) / 18);
    return <div style={{position: 'absolute', left: side * 960, top: 0, width: 960, height: H, overflow: 'hidden', background: day ? 'linear-gradient(180deg,#7cc6ff,#e9f6ff)' : 'linear-gradient(180deg,#0b1240,#2a2470)'}}>
      {!day && Array.from({length: 50}, (_, i) => <div key={i} style={{position: 'absolute', left: hash(i) * 960, top: hash(i * 3) * 600, width: 4, height: 4, borderRadius: 2, background: '#fff', opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 25 + i))}} />)}
      {day && <div style={{position: 'absolute', left: 700, top: 90, width: 150, height: 150, borderRadius: 75, background: 'radial-gradient(#fff6b0,#ffd23f)', boxShadow: '0 0 80px #ffe066'}} />}
      {!day && <div style={{position: 'absolute', left: 120, top: 90, width: 120, height: 120, borderRadius: 60, background: '#f4f1de', boxShadow: '0 0 60px rgba(255,255,220,.5)'}} />}
      <div style={{position: 'absolute', left: 480 - 190, top: 170, transform: `scale(${u})`}}>
        <svg width={380} height={380} viewBox="-100 -100 200 200">
          <circle r={92} fill="#fff" stroke="#1b1430" strokeWidth={10} />
          {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-78} x2={0} y2={-66} stroke="#1b1430" strokeWidth={5} transform={`rotate(${i * 30})`} />)}
          <line x1={0} y1={8} x2={0} y2={-44} stroke="#1b1430" strokeWidth={9} strokeLinecap="round" transform={`rotate(${hA})`} />
          <line x1={0} y1={10} x2={0} y2={-68} stroke="#ff4d6d" strokeWidth={6} strokeLinecap="round" transform={`rotate(${mA})`} />
          <circle r={8} fill="#1b1430" />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 580, textAlign: 'center', fontFamily: 'Lilita', fontSize: 92, color: day ? '#1b1430' : '#fff'}}>{day ? '9:30 AM' : '7:00 PM'}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 38, color: day ? '#1b3a6b' : '#c7c9ff'}}>{day ? 'NEW YORK  ·  UTC−4' : 'DELHI  ·  UTC+5:30'}</div>
      <Char a={{c: day ? 'US' : 'IN', x: day ? 780 : 190, y: 860, r: 115, e: day ? 'happy' : 'smug', look: day ? -1 : 1}} f={f} extra={{acc: day ? ['cap'] : ['partyhat']}} />
    </div>;
  };
  return <AbsoluteFill>
    {half(0)}{half(1)}
    <div style={{position: 'absolute', left: 960 - 170, top: 820, width: 340, transform: `scale(${back((k - 40) / 16)})`, textAlign: 'center', padding: '16px 0', borderRadius: 24, background: '#ffd166', border: '6px solid #1b1430', fontFamily: 'Lilita', fontSize: 56, color: '#1b1430', boxShadow: '0 10px 0 #1b1430'}}>+9 h 30 min</div>
  </AbsoluteFill>;
};

const NameCardScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  let rev = -1; for (const l of LINES) if (l.o.reveal && l.start >= s.start && l.start < s.end) rev = l.start;
  const spot = rev >= 0 ? eOut((f - rev) / 30) : 0;
  const fallen = [['UK', -560], ['JP', -330], ['US', 330], ['NP', 560]];
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <Backdrop bg="night" f={f} zoom={1.6} blur={12} fx={960} fy={700} />
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 60%, rgba(255,220,150,${0.18 + 0.25 * spot}) 0%, rgba(5,5,25,${0.55 + 0.25 * spot}) 55%)`}} />
    <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>
      <rect x={0} y={760} width={W} height={320} fill="#efe9dc" />
      <rect x={0} y={760} width={W} height={18} fill="#d8cfbd" />
      {fallen.map(([c, x], i) => <g key={i} transform={`translate(${960 + (x as number)},${800}) rotate(${(i % 2 ? 6 : -5)})`}><rect x={-120} y={-10} width={240} height={60} rx={8} fill="#fff" stroke="#b9b0a0" strokeWidth={4} /><text x={0} y={32} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#9a917f">{(({UK: 'UK', JP: 'JAPAN', US: 'USA', NP: 'NEPAL'} as any)[c as string])}</text></g>)}
    </svg>
    <div style={{position: 'absolute', left: 960 - 200, top: 520 + (1 - eOut(k / 24)) * 60, width: 400, height: 250, transform: `scale(${1 + spot * 0.12})`}}>
      <svg width={400} height={250} viewBox="0 0 400 250">
        <path d="M30,240 L70,40 L330,40 L370,240 Z" fill="#fffdf7" stroke="#1b1430" strokeWidth={6} />
        <g transform="translate(160,70)"><RectFlagG c="ID" w={80} /></g>
        <text x={200} y={190} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill="#1b1430">INDONESIA</text>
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
    {CAST_ALL.map((c, i) => <Char key={c} a={{c, x: 330 + i * 210, y: 880 + (i % 2) * 20, r: 80, e: c === 'BT' ? 'calm' : 'laugh'}} f={f + i * 13} />)}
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

export const BdayIndia: React.FC = () => {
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
