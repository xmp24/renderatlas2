// Nobody Picked v3: timeline, camera, characters with personality, comic bubbles, HUDs (Nation Games style)
import React from 'react';
import {Img, staticFile} from 'remotion';
import {Ball, Expr, FlagDot, INK} from './NPChars';
import TLJ from './NPTimeline.json';

export const TL: any = TLJ;
export const W = 1920, H = 1080, FPS = 60;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const eOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const eIO = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const back = (u: number) => { u = clamp(u); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const hash = (i: number) => { let x = (i * 2654435761) | 0; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
export const kf = (f: number, keys: [number, number][], ease = eIO) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f < keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; return lerp(va, vb, ease((f - a) / Math.max(1, b - a))); }
  return keys[keys.length - 1][1];
};

export type Line = {id: string; spk: string; text: string; start: number; end: number; o: any; env: number[]};
export const LINES: Line[] = TL.lines;
export const SCENES: any[] = TL.scenes;
export const NAME: Record<string, string> = {N: 'Narrator', REF: 'Referee', US: 'USA', IN: 'India', ID: 'Indonesia', UK: 'United Kingdom', BR: 'Brazil', FR: 'France', DE: 'Germany', JP: 'Japan', AU: 'Australia', TRIO: 'The Leftovers'};
export const lineAt = (f: number, s?: any) => { for (let i = LINES.length - 1; i >= 0; i--) { const l = LINES[i]; if (l.start <= f && (!s || l.start >= s.start)) return l; } return null; };
export const sceneLines = (s: any) => LINES.filter((l) => l.start >= s.start && l.start < s.end);
export const findLine = (pred: (l: Line) => boolean) => LINES.find(pred) || null;
export const byId = (id: string) => LINES.find((l) => l.id === id) as Line;
export const amp = (c: string, f: number) => {
  for (const l of LINES) if (l.start <= f && f < l.end) {
    if (l.spk === c || (l.spk === 'TRIO' && ['US', 'IN', 'ID'].includes(c)) || (l.spk === 'REF' && c === 'CH')) return l.env[f - l.start] || 0;
  }
  return 0;
};
export const talking = (c: string, f: number) => LINES.some((l) => l.start <= f && f < l.end && (l.spk === c || (l.spk === 'REF' && c === 'CH') || (l.spk === 'TRIO' && ['US', 'IN', 'ID'].includes(c))));
// options accumulated within a scene
export const lastOpt = (f: number, key: string, s0 = 0) => { let v: any, at = -1; for (const l of LINES) if (l.start <= f && l.start >= s0 && l.o[key] !== undefined) { v = l.o[key]; at = l.start; } return {v, at}; };

// ---------------------------------------------------------------- personality (bob speed/amp, tilt, talk squash, phase, hop period, sway, walk style)
export const STY: Record<string, {sp: number; amp: number; tilt: number; sq: number; ph: number; hop: number; sway?: number}> = {
  US: {sp: 0.13, amp: 8, tilt: 5, sq: 0.15, ph: 0, hop: 74}, IN: {sp: 0.09, amp: 5, tilt: 7, sq: 0.11, ph: 1.7, hop: 0, sway: 7}, ID: {sp: 0.2, amp: 9, tilt: 6, sq: 0.14, ph: 0.9, hop: 46},
  UK: {sp: 0.05, amp: 2, tilt: 0.8, sq: 0.06, ph: 2.2, hop: 0}, BR: {sp: 0.19, amp: 10, tilt: 10, sq: 0.12, ph: 1.3, hop: 38, sway: 8}, FR: {sp: 0.06, amp: 3, tilt: 2.5, sq: 0.06, ph: 0.4, hop: 0},
  DE: {sp: 0.045, amp: 3, tilt: 1.2, sq: 0.07, ph: 1.1, hop: 0}, JP: {sp: 0.1, amp: 2.5, tilt: 0.6, sq: 0.06, ph: 2.0, hop: 0}, AU: {sp: 0.035, amp: 10, tilt: 5, sq: 0.06, ph: 4.0, hop: 0, sway: 6},
  MX: {sp: 0.17, amp: 11, tilt: 8, sq: 0.12, ph: 0.7, hop: 44}, CA: {sp: 0.09, amp: 5, tilt: 3, sq: 0.09, ph: 5.1, hop: 0}, IT: {sp: 0.12, amp: 6, tilt: 9, sq: 0.13, ph: 3.3, hop: 0, sway: 10},
  KR: {sp: 0.21, amp: 7, tilt: 6, sq: 0.12, ph: 0.3, hop: 48}, ES: {sp: 0.15, amp: 8, tilt: 7, sq: 0.11, ph: 2.9, hop: 60}, NL: {sp: 0.05, amp: 3, tilt: 1.5, sq: 0.05, ph: 2.4, hop: 0, sway: 4},
  SE: {sp: 0.07, amp: 4, tilt: 2, sq: 0.07, ph: 5.9, hop: 0}, CN: {sp: 0.08, amp: 4, tilt: 2, sq: 0.08, ph: 4.4, hop: 0}, NG: {sp: 0.16, amp: 9, tilt: 7, sq: 0.12, ph: 3.8, hop: 52},
  TH: {sp: 0.11, amp: 5, tilt: 4, sq: 0.09, ph: 1.9, hop: 0, sway: 5}, FI: {sp: 0.03, amp: 1.5, tilt: 0.5, sq: 0.04, ph: 4.6, hop: 0}, CH: {sp: 0.08, amp: 4, tilt: 3, sq: 0.1, ph: 0.2, hop: 0},
};
export const sty = (c: string) => STY[c] || STY.FR;
export const ACC: Record<string, string[]> = {UK: ['crown'], FR: ['beret'], JP: ['headband'], AU: ['akubra'], BR: ['shades'], CH: ['refcap', 'whistle'], IT: ['chefhat'], MX: [], DE: []};

export type Actor = {c: string; x: number; y: number; r: number; e: Expr; look?: number; lookY?: number};
export type Ex = {dy?: number; dx?: number; rot?: number; sx?: number; sy?: number; acc?: string[]; still?: boolean; shadow?: boolean; mud?: number; gray?: number; op?: number; calm?: boolean};
// one countryball with its own idle, talk squash, hops and blink
export const Char: React.FC<{a: Actor; f: number; ex?: Ex}> = ({a, f, ex = {}}) => {
  const st = sty(a.c);
  const A = amp(a.c, f);
  const k = ex.calm ? 0.35 : 1;
  const bob = ex.still ? 0 : Math.sin(f * st.sp + st.ph) * st.amp * k;
  const hopPh = st.hop && !ex.still && !ex.calm ? (f + st.ph * 30) % st.hop : 999;
  const hop = hopPh < 16 ? Math.sin((hopPh / 16) * Math.PI) * st.amp * 3 : 0;
  const sway = st.sway && !ex.still ? Math.sin(f * st.sp * 0.5 + st.ph) * st.sway * k : 0;
  const talk = A * st.sq * 1.4;
  const land = hopPh < 3 || (hopPh > 15 && hopPh < 19) ? 0.08 : 0;
  const sy = (1 + talk * 0.9 - land) * (ex.sy || 1);
  const sx = (1 - talk * 0.55 + land) * (ex.sx || 1);
  const tilt = (ex.still ? 0 : Math.sin(f * st.sp * 0.7 + st.ph * 2) * st.tilt * k) + A * 5 * Math.sin(f * 0.35 + st.ph) + (ex.rot || 0);
  const y = a.y - Math.abs(bob) * 0.4 - hop - A * 10 + (ex.dy || 0);
  const x = a.x + sway + (ex.dx || 0);
  const shadowS = 1 - clamp((a.y - y) / 300) * 0.6;
  return <div style={{position: 'absolute', left: x - a.r * 2.2, top: y - a.r * 2.2, width: a.r * 4.4, height: a.r * 4.4, opacity: ex.op ?? 1}}>
    {ex.shadow !== false && <div style={{position: 'absolute', left: a.r * 2.2 - a.r * 0.95 * shadowS, top: a.r * 2.2 + a.r * 0.9 + (a.y - y) + (ex.dy && ex.dy < 0 ? 0 : 0), width: a.r * 1.9 * shadowS, height: a.r * 0.32 * shadowS, borderRadius: '50%', background: 'radial-gradient(rgba(20,10,5,.45), rgba(20,10,5,0) 70%)'}} />}
    <Ball c={a.c} r={a.r} e={a.e} t={f} look={a.look || 0} lookY={a.lookY || 0} blinkSeed={(a.c.charCodeAt(0) + a.c.charCodeAt(1)) % 9} sx={sx} sy={sy} rot={tilt} acc={ex.acc || ACC[a.c] || []} mud={ex.mud} gray={ex.gray} />
  </div>;
};
// parabolic jump with squash & stretch (u 0..1), returns dx/dy/sx/sy/rot
export const jump = (u: number, x0: number, y0: number, x1: number, y1: number, hgt = 220, spin = 0) => {
  const v = clamp(u);
  const x = lerp(x0, x1, eIO(v)), y = lerp(y0, y1, v) - Math.sin(v * Math.PI) * hgt;
  const pre = u < 0 ? clamp(1 + u * 6) : 1;  // crouch before jump
  const s = v > 0 && v < 1 ? 0.12 * Math.sin(v * Math.PI) : 0;
  const landSq = u >= 1 && u < 1.25 ? Math.sin(((u - 1) / 0.25) * Math.PI) * 0.18 : 0;
  return {x, y, sx: (1 - s + landSq) * (u < 0 && u > -0.17 ? 1.1 : 1), sy: (1 + s - landSq) * (u < 0 && u > -0.17 ? 0.88 : 1) * pre / pre, rot: v > 0 && v < 1 ? spin * v : 0};
};

// ---------------------------------------------------------------- camera
export type Cam = {x: number; y: number; z: number};
export const camClamp = (c: Cam): Cam => { const hw = W / 2 / c.z, hh = H / 2 / c.z; return {x: clamp(c.x, hw, W - hw), y: clamp(c.y, hh, H - hh), z: c.z}; };
// smooth between shots chosen per line (ease over 24 frames from each line start)
export const camAt = (f: number, s: any, shot: (l: Line | null, f: number) => Cam, dur = 24): Cam => {
  const ls = sceneLines(s).filter((l) => l.start <= f);
  const cur = ls.length ? ls[ls.length - 1] : null, prev = ls.length > 1 ? ls[ls.length - 2] : null;
  const c1 = shot(cur, f);
  if (!cur) return camClamp(c1);
  const c0 = shot(prev, cur.start);
  const u = eIO((f - cur.start) / dur);
  return camClamp({x: lerp(c0.x, c1.x, u), y: lerp(c0.y, c1.y, u), z: lerp(c0.z, c1.z, u)});
};
export const toScreen = (c: Cam, x: number, y: number) => ({x: (x - c.x) * c.z + W / 2, y: (y - c.y) * c.z + H / 2});
export const World: React.FC<{cam: Cam; f: number; plate?: string; children?: React.ReactNode; shake?: number; filter?: string}> = ({cam, f, plate, children, shake = 0, filter}) => {
  const sx = shake ? Math.sin(f * 2.3) * shake : 0, sy = shake ? Math.cos(f * 3.1) * shake : 0;
  const drift = Math.sin(f * 0.01) * 3;
  return <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', filter,
    transform: `translate(${W / 2 - cam.x * cam.z + sx + drift}px, ${H / 2 - cam.y * cam.z + sy}px) scale(${cam.z})`}}>
    {plate && <Img src={staticFile(`bg/${plate}.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H}} />}
    {children}
  </div>;
};

// ---------------------------------------------------------------- comic speech bubble (uppercase, black outline, word reveal)
export const Bubble: React.FC<{l: Line; f: number; x: number; y: number}> = ({l, f, x, y}) => {
  if (f > l.end + 22 || f < l.start) return null;
  const txt = l.text.toUpperCase();
  const words = txt.split(' ');
  const dur = Math.max(1, l.end - l.start);
  const nW = Math.ceil(clamp((f - l.start) / (dur * 0.86)) * words.length);
  const k = f - l.start, out = clamp((l.end + 22 - f) / 8);
  const pop = back(k / 8) * out;
  const chars = txt.length;
  const big = chars < 14;
  const fs = big ? 52 : 38, cw = fs * 0.62, lh = fs * 1.14;
  const bw = Math.min(700, Math.max(big ? 200 : 280, chars * cw + 60));
  const nLines = Math.max(1, Math.ceil((chars * cw) / (bw - 60)));
  const bh = nLines * lh + 34;
  const left = clamp(x - bw / 2, 24, W - 24 - bw);
  let bottom = y - 30;
  if (bottom - bh < 150) bottom = 150 + bh;
  const tailX = clamp(x - left, 40, bw - 40);
  const flip = bottom > y;  // bubble below the head: tail up
  const top = flip ? Math.max(y + 40, bottom - bh) : bottom - bh;
  const jit = Math.sin(f * 0.9) * (l.text.includes('!') && k < 20 ? 2 : 0);
  return <div style={{position: 'absolute', left: left + jit, top, width: bw, transform: `scale(${pop})`, transformOrigin: `${tailX}px ${flip ? -20 : bh + 20}px`}}>
    <div style={{background: '#fff', border: `5px solid ${INK}`, borderRadius: 22, padding: '14px 26px 16px', boxShadow: '0 8px 0 rgba(20,12,40,.25)', minHeight: bh - 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: fs, lineHeight: `${lh}px`, color: INK, textAlign: 'center', letterSpacing: 0.5}}>
        {words.map((w, i) => <span key={i} style={{opacity: i < nW ? 1 : 0}}>{w} </span>)}
      </div>
    </div>
    <svg style={{position: 'absolute', left: tailX - 22, top: flip ? -26 : bh - 4, overflow: 'visible', transform: flip ? 'scaleY(-1)' : undefined}} width={44} height={30}>
      <path d="M2,0 L22,26 L42,0" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={6} y={-7} width={32} height={9} fill="#fff" />
    </svg>
  </div>;
};
// narrator: commentator strip with mic tag
export const Narration: React.FC<{f: number}> = ({f}) => {
  const l = lineAt(f); if (!l || l.spk !== 'N' || f > l.end + 20) return null;
  const fact = l.o.fact;
  const words = l.text.split(' ');
  const dur = Math.max(1, l.end - l.start);
  const nW = Math.ceil(clamp((f - l.start) / (dur * 0.86)) * words.length);
  const k = f - l.start, out = clamp((l.end + 20 - f) / 8);
  const col = fact ? '#2fb344' : '#ff7a00';
  return <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, display: 'flex', justifyContent: 'center', opacity: out, transform: `translateY(${(1 - eOut(k / 10)) * 30}px)`}}>
    <div style={{position: 'relative', maxWidth: 1100, padding: '12px 26px 12px', borderRadius: 10, background: '#fffdf6', border: `4px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,.3)'}}>
      <div style={{position: 'absolute', left: 18, top: -22, padding: '3px 12px', background: col, border: `3px solid ${INK}`, borderRadius: 6, fontFamily: 'Lilita', fontSize: 22, color: '#fff', letterSpacing: 1.5}}>{fact ? 'REAL FACT' : 'COMMENTATOR'}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 32, lineHeight: 1.2, color: INK, textAlign: 'center'}}>
        {words.map((w, i) => <span key={i} style={{opacity: i < nW ? 1 : 0.18}}>{w} </span>)}
      </div>
    </div>
  </div>;
};

// ---------------------------------------------------------------- HUD pieces
const LEDTXT: React.FC<{t: string; size: number; col?: string}> = ({t, size, col = '#ff2a2a'}) => <span style={{fontFamily: 'Lilita', fontSize: size, color: col, letterSpacing: size * 0.08, textShadow: `0 0 ${size * 0.25}px ${col}, 0 0 ${size * 0.6}px ${col}88`}}>{t}</span>;
// dark LED board (top-right) — label lines + big value
export const LedBoard: React.FC<{f: number; top: string; lines: string[]; value: string; flash?: number; col?: string}> = ({f, top, lines, value, flash = -999, col = '#ff3030'}) => {
  const fl = f - flash < 30 && f >= flash ? (Math.floor((f - flash) / 5) % 2 ? 0.35 : 1) : 1;
  const bump = f - flash < 14 && f >= flash ? 1 + 0.08 * Math.sin(((f - flash) / 14) * Math.PI) : 1;
  return <div style={{position: 'absolute', right: 26, top: 22, width: 300, height: 104, borderRadius: 12, background: 'linear-gradient(#17171c,#0c0c10)', border: '4px solid #3a3a44', boxShadow: '0 6px 0 rgba(0,0,0,.4), inset 0 0 18px #000', transform: `scale(${bump})`, transformOrigin: 'top right', overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.06) 1px, transparent 1.5px)', backgroundSize: '6px 6px'}} />
    <div style={{position: 'absolute', left: 14, top: 6, fontFamily: 'Lilita', fontSize: 15, color: '#ffb547', letterSpacing: 2}}>{top}</div>
    <div style={{position: 'absolute', left: 14, top: 30, lineHeight: 1.0}}>{lines.map((s, i) => <div key={i}><LEDTXT t={s} size={lines.length > 1 ? 24 : 30} col={col} /></div>)}</div>
    <div style={{position: 'absolute', right: 14, top: 22, opacity: fl}}><LEDTXT t={value} size={value.length > 5 ? 36 : 52} col={col} /></div>
  </div>;
};
// green chalkboard (top-left): title + big number + tally
export const Chalk: React.FC<{title: string; big: string; sub: string; tally?: number}> = ({title, big, sub, tally = 0}) => <div style={{position: 'absolute', left: 14, top: 40, width: 214, height: 118, borderRadius: 6, background: 'linear-gradient(135deg,#4b7b58,#3a6649)', border: '6px solid #a9875a', boxShadow: '0 6px 0 rgba(0,0,0,.35)'}}>
  <div style={{position: 'absolute', left: 0, right: 0, top: 4, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 600, fontSize: 15, color: '#eef5ea', letterSpacing: 1.5, opacity: 0.9}}>{title}</div>
  <div style={{position: 'absolute', left: 12, top: 22, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 50, color: '#f4f8f0', opacity: 0.92}}>{big}</div>
  <svg style={{position: 'absolute', left: 92, top: 34}} width={110} height={44}>{Array.from({length: tally}, (_, i) => { const g = Math.floor(i / 5), j = i % 5; return j < 4 ? <line key={i} x1={g * 34 + j * 7} y1={4} x2={g * 34 + j * 7 + 2} y2={38} stroke="#f2f2ea" strokeWidth={3} strokeLinecap="round" /> : <line key={i} x1={g * 34 - 4} y1={30} x2={g * 34 + 28} y2={10} stroke="#f2f2ea" strokeWidth={3} strokeLinecap="round" />; })}</svg>
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 4, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 600, fontSize: 14, color: '#e8f0e4', letterSpacing: 1, opacity: 0.85}}>{sub}</div>
</div>;
export const StoryTag: React.FC = () => <div style={{position: 'absolute', left: 14, top: 10, padding: '2px 10px', background: '#fff', border: `2px solid ${INK}`, borderRadius: 4, fontFamily: 'Lilita', fontSize: 15, color: INK, letterSpacing: 1}}>MADE-UP STORY · REAL FACTS</div>;
// notepad checklist (bottom-right): events with stamps
export const EVENTS = ['RELAY SPRINT', 'BEACH VOLLEYBALL', 'TUG OF WAR', 'DODGEBALL FINAL'];
export const Notepad: React.FC<{f: number; state: ('lost' | 'won' | 'now' | '')[]; stampAt?: number[]; leftovers?: boolean}> = ({f, state, stampAt = [], leftovers}) => <div style={{position: 'absolute', right: 16, bottom: 14, width: 260, padding: '26px 14px 12px', background: '#fffdf3', border: '3px solid #c9a96a', borderRadius: 4, boxShadow: '0 6px 0 rgba(0,0,0,.3)', transform: 'rotate(1.5deg)'}}>
  <div style={{position: 'absolute', left: 12, top: -14, padding: '1px 10px', background: '#e9c46a', border: `2px solid ${INK}`, borderRadius: 4, fontFamily: 'Lilita', fontSize: 14, color: INK}}>NATION GAMES · 4 EVENTS</div>
  <div style={{fontFamily: 'Lilita', fontSize: 16, color: INK, textAlign: 'center', marginBottom: 4}}>{leftovers ? 'TEAM LEFTOVERS' : 'TEAM ???'}</div>
  {EVENTS.map((e, i) => {
    const st = state[i]; const k = stampAt[i] !== undefined ? f - stampAt[i] : 99;
    const sc = st === 'won' || st === 'lost' ? (k < 12 ? 2.2 - 1.2 * eOut(k / 12) : 1) : 1;
    return <div key={e} style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 8, height: 26, borderBottom: '1px solid #9cc3e4'}}>
      <div style={{width: 16, height: 16, border: `2px solid ${INK}`, borderRadius: 2, background: st === 'now' ? '#ffd166' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Lilita', fontSize: 16, color: st === 'won' ? '#1e9e3e' : '#d62828'}}>{st === 'won' ? '✓' : st === 'lost' ? '✗' : ''}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 15, color: st === 'now' ? '#c1121f' : '#3a3550', textDecoration: st === 'lost' ? 'line-through' : undefined}}>{e}</div>
      {(st === 'won' || st === 'lost') && <div style={{position: 'absolute', right: 0, top: 2, padding: '0 6px', border: `2px solid ${st === 'won' ? '#1e9e3e' : '#d62828'}`, borderRadius: 3, fontFamily: 'Lilita', fontSize: 14, color: st === 'won' ? '#1e9e3e' : '#d62828', transform: `rotate(-8deg) scale(${sc})`, opacity: clamp(k / 4)}}>{st === 'won' ? 'WON' : 'LOST'}</div>}
    </div>;
  })}
</div>;

// ---------------------------------------------------------------- FX
export const Puff: React.FC<{x: number; y: number; k: number; col?: string; n?: number; s?: number}> = ({x, y, k, col = '#efe3c8', n = 9, s = 1}) => {
  if (k < 0 || k > 34) return null; const u = k / 34;
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>{Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.3; const d = eOut(u) * 80 * s * (0.7 + hash(i) * 0.6); return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.35 - u * 20} r={(18 - u * 10) * s * (0.6 + hash(i + 9) * 0.6)} fill={col} stroke={INK} strokeWidth={2} opacity={(1 - u) * 0.9} />; })}</svg>;
};
export const Sparkle: React.FC<{x: number; y: number; k: number; col?: string; n?: number}> = ({x, y, k, col = '#ffd166', n = 8}) => {
  if (k < 0 || k > 40) return null; const u = k / 40;
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>{Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2; const d = eOut(u) * 110; const cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d; const r = 12 * (1 - u); return <path key={i} d={`M${cx},${cy - r} L${cx + r * 0.3},${cy - r * 0.3} L${cx + r},${cy} L${cx + r * 0.3},${cy + r * 0.3} L${cx},${cy + r} L${cx - r * 0.3},${cy + r * 0.3} L${cx - r},${cy} L${cx - r * 0.3},${cy - r * 0.3} Z`} fill={col} stroke={INK} strokeWidth={1.5} />; })}</svg>;
};
// comic word burst (POW style)
export const Burst: React.FC<{x: number; y: number; k: number; text: string; col?: string; size?: number; rot?: number; life?: number}> = ({x, y, k, text, col = '#ffd166', size = 90, rot = -8, life = 50}) => {
  if (k < 0 || k > life) return null;
  const s = back(k / 10) * clamp((life - k) / 8);
  const pts = Array.from({length: 24}, (_, i) => { const a = (i / 24) * Math.PI * 2, rr = (i % 2 ? 0.72 : 1) * size * (1.2 + text.length * 0.16); return `${Math.cos(a) * rr * 1.25},${Math.sin(a) * rr * 0.75}`; }).join(' ');
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`}}>
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><polygon points={pts} fill="#fff" stroke={INK} strokeWidth={5} /></svg>
    <div style={{position: 'relative', transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', fontFamily: 'Lilita', fontSize: size, color: col, WebkitTextStroke: `${size * 0.06}px ${INK}`, textShadow: `0 ${size * 0.07}px 0 ${INK}`}}>{text}</div>
  </div>;
};
export const Stamp: React.FC<{x: number; y: number; k: number; text: string; col?: string}> = ({x, y, k, text, col = '#e01e37'}) => {
  if (k < 0) return null;
  const s = k < 10 ? 2.4 - 1.4 * eOut(k / 10) : 1;
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-12deg) scale(${s})`, opacity: clamp(k / 3), padding: '4px 16px', border: `6px solid ${col}`, borderRadius: 8, fontFamily: 'Lilita', fontSize: 46, color: col, whiteSpace: 'nowrap', background: 'rgba(255,255,255,.85)'}}>{text}</div>;
};
export const Confetti: React.FC<{f: number; k: number; n?: number}> = ({f, k, n = 70}) => {
  if (k < 0) return null;
  const cols = ['#ff4d6d', '#ffd166', '#06d6a0', '#118ab2', '#ff8a00', '#ffffff'];
  return <svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>{Array.from({length: n}, (_, i) => {
    const x = hash(i) * W + Math.sin(k * 0.05 + i) * 40; const y = -40 + ((k * (3 + hash(i + 7) * 4) + hash(i + 3) * 300) % (H + 80));
    return <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={cols[i % cols.length]} transform={`rotate(${k * (4 + hash(i) * 8) + i * 30} ${x + 6} ${y + 10})`} />;
  })}</svg>;
};
export const SpeedLines: React.FC<{f: number; op?: number; dir?: number}> = ({f, op = 0.5, dir = 1}) => <svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>{Array.from({length: 26}, (_, i) => {
  const y = hash(i) * H; const len = 200 + hash(i + 5) * 400; const x = ((hash(i + 2) * W - f * 70 * dir * (1 + hash(i))) % (W + len) + W + len) % (W + len) - len;
  return <rect key={i} x={x} y={y} width={len} height={3 + hash(i + 9) * 4} fill="#fff" opacity={op * (0.4 + hash(i + 1) * 0.6)} />;
})}</svg>;
export const Wind: React.FC<{f: number}> = ({f}) => <svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>{Array.from({length: 9}, (_, i) => {
  const ph = ((f * 0.9 + i * 47) % 160) / 160; const y = 300 + hash(i) * 600; const x = -300 + ph * (W + 600);
  return <path key={i} d={`M${x},${y} q120,-30 240,0 t240,0`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={Math.sin(ph * Math.PI) * 0.55} />;
})}{Array.from({length: 12}, (_, i) => {
  const ph = ((f * (1.4 + hash(i + 4)) + i * 83) % 300) / 300; const x = -60 + ph * (W + 120); const y = 650 + hash(i + 9) * 380 + Math.sin(f * 0.08 + i) * 30;
  return <ellipse key={'l' + i} cx={x} cy={y} rx={14} ry={7} fill={i % 2 ? '#b5651d' : '#d4a017'} stroke={INK} strokeWidth={2} transform={`rotate(${f * 6 + i * 40} ${x} ${y})`} />;
})}</svg>;
export const ThoughtCloud: React.FC<{x: number; y: number; k: number; children: React.ReactNode}> = ({x, y, k, children}) => k < 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${back(k / 12)})`}}>
  <div style={{padding: '12px 22px', background: '#fff', border: `4px solid ${INK}`, borderRadius: 40}}>{children}</div>
</div>;
export {Ball, FlagDot, INK};
export type {Expr};
