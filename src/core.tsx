import React from 'react';
import {staticFile} from 'remotion';
import {Ball, FlagDot, Flag, Expr, INK} from './HospChars';
import TL from './Timeline.json';

export const T: any = TL;
export const FPS = 60;
export const W = 1920, H = 1080;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * clamp(u);
export const eOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const eIn = (u: number) => Math.pow(clamp(u), 3);
export const eIO = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const back = (u: number) => { u = clamp(u); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const FONTS = `
@font-face{font-family:'Lilita';src:url(${staticFile('lilita.woff2')}) format('woff2');}
@font-face{font-family:'Fredoka';font-weight:600;src:url(${staticFile('fredoka600.woff2')}) format('woff2');}
@font-face{font-family:'Fredoka';font-weight:700;src:url(${staticFile('fredoka700.woff2')}) format('woff2');}
@font-face{font-family:'Caveat';font-weight:700;src:url(${staticFile('caveat.woff2')}) format('woff2');}
`;
export const NAME: Record<string, string> = {ES: 'España', FR: 'Francia', DE: 'Alemania', IT: 'Italia', NL: 'Holanda', CH: 'Suiza', UK: 'Inglaterra', PY: 'Paraguay', PT: 'Portugal'};
export const ACC: Record<string, string[]> = {ES: [], FR: ['beret'], DE: [], IT: ['chefhat'], NL: ['tulip'], CH: [], UK: ['tophat'], PY: ['strawhat'], PT: ['scarf']};
export const TILE: Record<string, string> = {FR: '#2d4a8a', DE: '#3b3b3b', IT: '#2f7a46', NL: '#c8662a', CH: '#a8322c', UK: '#24407a', PY: '#8a2f3a', ES: '#7a2a2a', PT: '#2b6a3a'};
// motion personality per country: bob speed, bob amp, tilt, talk squash, phase
export const STY: Record<string, {sp: number; amp: number; tilt: number; sq: number; ph: number}> = {
  ES: {sp: 0.075, amp: 5, tilt: 3, sq: 0.1, ph: 0}, FR: {sp: 0.06, amp: 4, tilt: 4, sq: 0.08, ph: 1}, DE: {sp: 0.045, amp: 2, tilt: 1, sq: 0.06, ph: 2},
  IT: {sp: 0.08, amp: 5, tilt: 5, sq: 0.12, ph: 3}, NL: {sp: 0.055, amp: 3, tilt: 2, sq: 0.07, ph: 4}, CH: {sp: 0.04, amp: 2, tilt: 1, sq: 0.05, ph: 5},
  UK: {sp: 0.05, amp: 2.5, tilt: 1.5, sq: 0.06, ph: 6}, PY: {sp: 0.07, amp: 4, tilt: 3, sq: 0.09, ph: 7}, PT: {sp: 0.065, amp: 4, tilt: 3, sq: 0.1, ph: 8}, HOOD: {sp: 0.06, amp: 3, tilt: 2, sq: 0.05, ph: 9},
};

// ---------------------------------------------------------------- timeline helpers
export type Ctx = {f: number; lf: number; dur: number; shot: any; p: any; lines: any[]; beats: any[]};
export const lineAt = (f: number) => {
  const L = T.lines; let lo = 0, hi = L.length - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (L[m].s <= f) { r = m; lo = m + 1; } else hi = m - 1; }
  return r;
};
export const talkAmp = (c: string, f: number) => {
  const i = lineAt(f); if (i < 0) return 0; const l = T.lines[i];
  if (l.spk !== c || f > l.e) return 0;
  const k = (f - l.s) / 2; const a = l.env[Math.floor(k)] || 0, b = l.env[Math.floor(k) + 1] || 0;
  return lerp(a, b, k - Math.floor(k));
};
export const speaking = (c: string, f: number) => { const i = lineAt(f); return i >= 0 && T.lines[i].spk === c && f <= T.lines[i].e + 6; };
// cue: latest line/beat in the shot (<= f) carrying option key -> {at, v}
export const cue = (ctx: Ctx, key: string) => {
  let r: any = null;
  for (const l of ctx.lines) if (l.s <= ctx.f && l.o[key] !== undefined) r = {at: l.s, end: l.e, v: l.o[key], l};
  for (const b of ctx.beats) if (b.s <= ctx.f && b.o[key] !== undefined && (!r || b.s > r.at)) r = {at: b.s, end: b.e, v: b.o[key]};
  return r;
};
export const cueFirst = (ctx: Ctx, key: string) => {
  for (const l of ctx.lines) if (l.o[key] !== undefined) return {at: l.s, end: l.e, v: l.o[key], l};
  for (const b of ctx.beats) if (b.o[key] !== undefined) return {at: b.s, end: b.e, v: b.o[key]};
  return null;
};
export const cuesAll = (ctx: Ctx, key: string) => ctx.lines.filter((l) => l.o[key] !== undefined).map((l) => ({at: l.s, end: l.e, v: l.o[key], l}));
// expression of character c at frame f inside the shot: speaker uses line expr; others keep their last spoken expr (or default)
export const exprOf = (ctx: Ctx, c: string, def: Expr = 'normal'): Expr => {
  let e: Expr = def;
  for (const l of ctx.lines) {
    if (l.s > ctx.f) break;
    if (l.spk === c) e = l.ex;
    if (l.o.react && l.o.react[c]) e = l.o.react[c];
  }
  return e;
};

// ---------------------------------------------------------------- golden cup (generic trophy, no logos)
export const Cup: React.FC<{h: number; shine?: number; rot?: number}> = ({h, shine = 0, rot = 0}) => {
  const w = h * 0.62;
  return <svg width={w} height={h} viewBox="0 0 62 100" style={{overflow: 'visible', transform: `rotate(${rot}deg)`}}>
    <defs>
      <linearGradient id="cg" x1="0" x2="1"><stop offset="0" stopColor="#9a6a08" /><stop offset="0.28" stopColor="#ffe27a" /><stop offset="0.5" stopColor="#f3b922" /><stop offset="0.78" stopColor="#c98a0c" /><stop offset="1" stopColor="#7a5206" /></linearGradient>
      <linearGradient id="cb" x1="0" x2="1"><stop offset="0" stopColor="#3b2410" /><stop offset="0.5" stopColor="#6b4220" /><stop offset="1" stopColor="#2e1b0b" /></linearGradient>
    </defs>
    {/* handles */}
    <path d="M10,22 C-6,22 -4,46 16,50" fill="none" stroke="#7a5206" strokeWidth="6.5" strokeLinecap="round" />
    <path d="M10,22 C-6,22 -4,46 16,50" fill="none" stroke="url(#cg)" strokeWidth="4.2" strokeLinecap="round" />
    <path d="M52,22 C68,22 66,46 46,50" fill="none" stroke="#7a5206" strokeWidth="6.5" strokeLinecap="round" />
    <path d="M52,22 C68,22 66,46 46,50" fill="none" stroke="url(#cg)" strokeWidth="4.2" strokeLinecap="round" />
    {/* bowl */}
    <path d="M7,10 H55 C55,40 46,56 31,58 C16,56 7,40 7,10 Z" fill="url(#cg)" stroke="#6b4705" strokeWidth="1.6" />
    <ellipse cx="31" cy="10" rx="24" ry="4.5" fill="#ffe9a0" stroke="#6b4705" strokeWidth="1.4" />
    <ellipse cx="31" cy="10.6" rx="20" ry="2.8" fill="#c48a12" />
    {/* star emblem (generic) */}
    <path d="M31,24 l2.6,5.6 6,0.6 -4.6,4 1.4,6 -5.4,-3.2 -5.4,3.2 1.4,-6 -4.6,-4 6,-0.6 Z" fill="#fff3c4" opacity="0.85" />
    {/* stem */}
    <path d="M27,58 H35 L34,70 H28 Z" fill="url(#cg)" stroke="#6b4705" strokeWidth="1.2" />
    <ellipse cx="31" cy="71" rx="9" ry="3" fill="url(#cg)" stroke="#6b4705" strokeWidth="1.2" />
    {/* base */}
    <path d="M17,76 H45 L48,96 H14 Z" fill="url(#cb)" stroke="#1d1006" strokeWidth="1.4" />
    <rect x="15.5" y="84" width="31" height="3.4" fill="url(#cg)" />
    <ellipse cx="31" cy="76" rx="14" ry="3" fill="url(#cg)" stroke="#6b4705" strokeWidth="1.2" />
    {/* shine */}
    <path d="M14,14 C14,32 18,44 24,52" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
    {shine > 0 && <g opacity={shine}><path d="M44,16 l1.6,5 5,1.6 -5,1.6 -1.6,5 -1.6,-5 -5,-1.6 5,-1.6 Z" fill="#fff" /></g>}
  </svg>;
};

// ---------------------------------------------------------------- character with mouth, cup and personality
export type CharP = {c: string; x: number; y: number; r: number; e?: Expr; f: number; look?: number; lookY?: number; cup?: 'r' | 'l' | 'up' | null; cupAmt?: number; acc?: string[]; rot?: number; hop?: number; still?: boolean; talk?: number; wet?: number; gray?: number; sx?: number; sy?: number; z?: number; noBob?: boolean; mouth?: string; opacity?: number; blanket?: boolean};
export const Char: React.FC<CharP> = (p) => {
  const {c, r, f} = p;
  const st = STY[c] || STY.ES;
  const talk = p.talk ?? talkAmp(c, f);
  const bob = p.still || p.noBob ? 0 : Math.sin(f * st.sp + st.ph) * st.amp;
  const hopY = p.hop !== undefined && p.hop >= 0 && p.hop < 40 ? -Math.sin((p.hop / 40) * Math.PI) * r * 0.45 : 0;
  const sq = talk * st.sq;
  const sx = (p.sx ?? 1) * (1 + sq * 0.5), sy = (p.sy ?? 1) * (1 - sq * 0.4 + (bob / Math.max(1, st.amp)) * 0.012);
  const rot = (p.rot ?? 0) + (p.still ? 0 : Math.sin(f * st.sp * 0.7 + st.ph) * st.tilt) + talk * Math.sin(f * 0.35) * 3;
  const pad = r * 2.2;
  const e = p.e || 'normal';
  const mouthOpen = talk > 0.04;
  const mo = clamp(talk * 1.3);
  const my = 0.4 * r;
  let mouth: React.ReactNode = null;
  if (mouthOpen) {
    const rx = r * (0.11 + mo * 0.05), ry = r * (0.03 + mo * 0.12);
    mouth = <g><ellipse cx={-0.03 * r} cy={my} rx={rx} ry={ry} fill="#3a0f1e" stroke={INK} strokeWidth={r * 0.035} /><ellipse cx={-0.03 * r} cy={my + ry * 0.5} rx={rx * 0.6} ry={ry * 0.4} fill="#ff6f8e" /></g>;
  } else if (e === 'laugh' || p.mouth === 'smile') {
    mouth = <path d={`M${-0.16 * r},${my - 0.04 * r} Q${-0.03 * r},${my + 0.2 * r} ${0.12 * r},${my - 0.04 * r} Z`} fill="#3a0f1e" stroke={INK} strokeWidth={r * 0.035} strokeLinejoin="round" />;
  } else if (e === 'shock') {
    mouth = <ellipse cx={-0.03 * r} cy={my + 0.02 * r} rx={0.07 * r} ry={0.09 * r} fill="#3a0f1e" stroke={INK} strokeWidth={r * 0.035} />;
  }
  const cupH = r * 1.35;
  const cupAmt = p.cupAmt ?? 1;
  const cup = p.cup && cupAmt > 0.01 ? (() => {
    let cx = p.cup === 'r' ? r * 0.95 : p.cup === 'l' ? -r * 0.95 : 0;
    let cy = p.cup === 'up' ? -r * 1.55 : r * 0.05;
    const s = p.cup === 'up' ? 1.05 : 1;
    return <div style={{position: 'absolute', left: pad + cx - (cupH * s * 0.62) / 2, top: pad + cy - (cupH * s) / 2 + Math.sin(f * 0.06 + 1) * 2, opacity: cupAmt, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,.35))'}}><Cup h={cupH * s} rot={p.cup === 'r' ? 6 : p.cup === 'l' ? -6 : 0} shine={0.5 + 0.5 * Math.sin(f * 0.05)} /></div>;
  })() : null;
  const isHood = c === 'HOOD';
  return <div style={{position: 'absolute', left: p.x - pad, top: p.y - pad + bob + hopY, width: pad * 2, height: pad * 2, zIndex: p.z, opacity: p.opacity ?? 1}}>
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={pad * 2} height={pad * 2}><ellipse cx={pad} cy={pad + r * 1.0 - bob - hopY} rx={r * 0.8 * (1 + hopY / (r * 3))} ry={r * 0.12} fill="#000" opacity={0.22} /></svg>
    <div style={{position: 'absolute', left: 0, top: 0, width: pad * 2, height: pad * 2}}>
      {isHood ? <Hooded r={r} f={f} pad={pad} rot={rot} blanket={p.blanket} e={e} /> :
        <Ball c={c} r={r} e={e} t={f} look={p.look ?? 0} lookY={p.lookY ?? 0} blinkSeed={(c.charCodeAt(0) + c.charCodeAt(1)) % 9} sx={sx} sy={sy} rot={rot} acc={p.acc ?? ACC[c] ?? []} wet={p.wet} gray={p.gray} />}
      {!isHood && mouth && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={pad * 2} height={pad * 2} viewBox={`${-pad} ${-pad} ${pad * 2} ${pad * 2}`}><g transform={`rotate(${rot}) scale(${sx},${sy})`}>{mouth}</g></svg>}
      {!isHood && p.blanket && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={pad * 2} height={pad * 2} viewBox={`${-pad} ${-pad} ${pad * 2} ${pad * 2}`}><Blanket r={r} /></svg>}
    </div>
    {cup}
  </div>;
};
const Blanket: React.FC<{r: number}> = ({r}) => <g>
  <path d={`M${-r * 1.02},${r * 0.05} Q0,${-r * 0.2} ${r * 1.02},${r * 0.05} L${r * 0.85},${r * 0.75} Q0,${r * 1.1} ${-r * 0.85},${r * 0.75} Z`} fill="#c0392b" stroke={INK} strokeWidth={r * 0.04} />
  {[-0.6, -0.2, 0.2, 0.6].map((x) => <path key={x} d={`M${x * r},${-r * 0.05} V${r * 0.95}`} stroke="#f5e6c8" strokeWidth={r * 0.05} opacity={0.8} />)}
  <path d={`M${-r * 0.95},${r * 0.42} Q0,${r * 0.25} ${r * 0.95},${r * 0.42}`} stroke="#f5e6c8" strokeWidth={r * 0.05} fill="none" opacity={0.8} />
</g>;
// the mysterious hooded traveller: black ball, hood, two white eyes, old sack on the back
export const Hooded: React.FC<{r: number; f: number; pad: number; rot: number; blanket?: boolean; e?: string}> = ({r, f, pad, rot, blanket}) => {
  const blink = (f % 190) < 7;
  return <svg width={pad * 2} height={pad * 2} viewBox={`${-pad} ${-pad} ${pad * 2} ${pad * 2}`} style={{overflow: 'visible'}}>
    <g transform={`rotate(${rot})`}>
      <ellipse cx={-r * 0.95} cy={r * 0.25} rx={r * 0.42} ry={r * 0.5} fill="#7a5a36" stroke={INK} strokeWidth={r * 0.05} />
      <path d={`M${-r * 1.15},${-r * 0.15} q${r * 0.2},${-r * 0.2} ${r * 0.4},0`} stroke="#5a3f22" strokeWidth={r * 0.06} fill="none" />
      <circle r={r} fill="#15131c" stroke={INK} strokeWidth={r * 0.06} />
      <path d={`M${-r * 1.02},${r * 0.1} Q${-r * 1.05},${-r * 1.25} 0,${-r * 1.3} Q${r * 1.05},${-r * 1.25} ${r * 1.02},${r * 0.1} Q${r * 0.75},${-r * 0.55} 0,${-r * 0.62} Q${-r * 0.75},${-r * 0.55} ${-r * 1.02},${r * 0.1} Z`} fill="#2c2a38" stroke={INK} strokeWidth={r * 0.05} />
      {blink ? [-0.22, 0.22].map((x) => <path key={x} d={`M${x * r - r * 0.1},${-r * 0.05} h${r * 0.2}`} stroke="#fff" strokeWidth={r * 0.06} strokeLinecap="round" />)
        : [-0.22, 0.22].map((x) => <ellipse key={x} cx={x * r} cy={-r * 0.06} rx={r * 0.12} ry={r * 0.15} fill="#fff" />)}
      {blanket && <g transform={`translate(0,${r * 0.2})`}><Blanket r={r} /></g>}
    </g>
  </svg>;
};

// ---------------------------------------------------------------- subtitles (white pill + flag dot)
export const Caption: React.FC<{f: number}> = ({f}) => {
  const i = lineAt(f); if (i < 0) return null; const l = T.lines[i];
  if (f > l.e + 10) return null;
  let k = 0; for (let j = 0; j < l.ch.length; j++) if (l.ch[j].t <= f) k = j;
  const c = l.ch[k]; const a = clamp((f - c.t) / 5);
  const big = l.o.question;
  return <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, display: 'flex', justifyContent: 'center', zIndex: 50}}>
    <div style={{background: '#fff', borderRadius: 22, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(0,0,0,.35)', transform: `scale(${0.94 + a * 0.06})`, opacity: 0.4 + a * 0.6}}>
      {l.spk !== 'N' && <FlagDot c={l.spk} s={44} />}
      <span style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: big ? 46 : 42, color: '#1b1430', whiteSpace: 'nowrap'}}>{c.text}</span>
    </div>
  </div>;
};

// ---------------------------------------------------------------- HUD "ALGUIEN EN CAMINO"
export const Hud: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const h = ctx.p.hud; if (!h) return null;
  const km = Math.round(lerp(h[0], h[1], ctx.lf / ctx.dur));
  const ns = ctx.p.nosignal; const arrived = ctx.p.arrived;
  const blink = 0.5 + 0.5 * Math.sin(ctx.f * 0.15);
  return <div style={{position: 'absolute', left: 30, top: 28, zIndex: 40, background: 'rgba(20,14,40,.88)', border: `4px solid ${ns ? '#ff5a6a' : '#ffd54a'}`, borderRadius: 14, padding: '8px 22px 8px 46px', fontFamily: 'Fredoka', fontWeight: 700}}>
    <div style={{position: 'absolute', left: 16, top: 22, width: 16, height: 16, borderRadius: 8, background: arrived ? '#4cff7a' : '#ff3b55', opacity: arrived ? 1 : blink}} />
    <div style={{color: '#fff', fontSize: 24, letterSpacing: 0.5}}>{arrived ? 'ALGUIEN LLEGÓ' : ns ? 'SIN SEÑAL' : 'ALGUIEN EN CAMINO'}</div>
    <div style={{color: '#ffd54a', fontSize: 32, lineHeight: '34px'}}>a {km.toLocaleString('es-ES')} km</div>
  </div>;
};

// ---------------------------------------------------------------- generic helpers
export const Sky: React.FC<{f: number; top?: string; bot?: string; stars?: number; moon?: boolean}> = ({f, top = '#0d1030', bot = '#2a2e6a', stars = 120, moon}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
  <defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient></defs>
  <rect width={W} height={H} fill="url(#skyg)" />
  {Array.from({length: stars}, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 99) * H * 0.75} r={0.8 + rnd(i + 7) * 1.8} fill="#fff" opacity={0.35 + 0.5 * (0.5 + 0.5 * Math.sin(f * 0.05 + i))} />)}
  {moon && <g transform="translate(1640,150)"><circle r={56} fill="#fff6d0" /><circle cx={24} cy={-16} r={50} fill={top} /></g>}
</svg>;
export const Rain: React.FC<{f: number; n?: number; op?: number; slant?: number}> = ({f, n = 160, op = 0.45, slant = 0.25}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, zIndex: 30, pointerEvents: 'none'}}>
  {Array.from({length: n}, (_, i) => { const sp = 26 + rnd(i) * 14; const y = ((rnd(i + 3) * H + f * sp) % (H + 120)) - 60; const x = ((rnd(i + 5) * (W + 300)) - y * slant) % (W + 300); return <line key={i} x1={x} y1={y} x2={x - 40 * slant} y2={y + 40} stroke="#b8c8ff" strokeWidth={2} opacity={op} />; })}
</svg>;
export const Confetti: React.FC<{f: number; n?: number; cols?: string[]; t0?: number}> = ({f, n = 90, cols = ['#c60b1e', '#ffc400', '#ffffff', '#ff8a00'], t0 = 0}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, zIndex: 25, pointerEvents: 'none'}}>
  {Array.from({length: n}, (_, i) => { const t = f - t0; const sp = 2.2 + rnd(i) * 2.5; const y = ((rnd(i + 11) * H + t * sp) % (H + 60)) - 30; const x = rnd(i + 21) * W + Math.sin(t * 0.03 + i) * 30; const rot = t * (2 + rnd(i) * 4) + i * 40; return <rect key={i} x={x} y={y} width={10 + rnd(i + 4) * 8} height={6 + rnd(i + 8) * 5} fill={cols[i % cols.length]} transform={`rotate(${rot} ${x} ${y})`} opacity={0.9} />; })}
</svg>;
export const Blur: React.FC<{px?: number; dim?: number; children: React.ReactNode}> = ({px = 9, dim = 0.25, children}) => <div style={{position: 'absolute', inset: 0, filter: `blur(${px}px)`, transform: 'scale(1.04)'}}>{children}<div style={{position: 'absolute', inset: 0, background: `rgba(10,6,30,${dim})`}} /></div>;
export const Abs: React.FC<{x: number; y: number; w?: number; h?: number; z?: number; style?: any; children?: React.ReactNode}> = ({x, y, w, h, z, style, children}) => <div style={{position: 'absolute', left: x, top: y, width: w, height: h, zIndex: z, ...style}}>{children}</div>;
export {Flag, FlagDot, Ball, INK};
export type {Expr};
