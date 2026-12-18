// "Nadie eligió a Argentina": story + sport scenes (countryballs, 1080p60)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, FlagDot, INK} from './ArgChars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, LINES, Line, Char, ACC, amp, NAME, CFG, sty} from './ArgCore';
import {Shot, toScreen, camAt, World, curLine, sceneLines, Stadium, SpeedLines, HLines, Confetti, Flash, Jumbo} from './ArgWorld';
import {Talk, exprOf, Pos, lw, BallProp, Puff, Stars, Shock, BigWord} from './ArgSports';
import {Word, Stamp, Field, Rain, CutFrame, Peek, Big, INK2} from './ArgBase';
import EMOJ from './Emo.json';

const CAST: string[] = TL.cast;
const UP = (c: string) => (NAME[c] || c).toUpperCase();
const RIVALS = ['ES', 'BR', 'US', 'JP', 'IT', 'FR', 'DE', 'MX'];
const hop = (a: {x: number; y: number}, b: {x: number; y: number}, u: number, h: number) => ({x: lerp(a.x, b.x, eIO(u)), y: lerp(a.y, b.y, eIO(u)) - h * 4 * u * (1 - u)});
const linesK = (s: any, key: string) => sceneLines(s).filter((l) => l.o[key] !== undefined);
const active = (l: Line | null | undefined, f: number, pad = 20) => !!l && f >= l.start && f < l.end + pad;

// ---------------------------------------------------------------- props
export const EmoDiv: React.FC<{n: string; s: number; style?: React.CSSProperties}> = ({n, s, style}) =>
  <svg width={s} height={s} viewBox="0 0 36 36" style={style} dangerouslySetInnerHTML={{__html: (EMOJ as any)[n] || ''}} />;
const EmoG: React.FC<{n: string; s: number; x: number; y: number; rot?: number; op?: number}> = ({n, s, x, y, rot = 0, op = 1}) =>
  <g opacity={op} transform={`translate(${x},${y}) rotate(${rot}) scale(${s / 36}) translate(-18,-18)`} dangerouslySetInnerHTML={{__html: (EMOJ as any)[n] || ''}} />;
export const Mate: React.FC<{x: number; y: number; s?: number; f: number; steam?: boolean; rot?: number}> = ({x, y, s = 1, f, steam = true, rot = 0}) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  {steam && [0, 1, 2].map((i) => { const ph = ((f + i * 22) % 66) / 66; return <path key={i} d={`M${-10 + i * 10},${-62 - ph * 60} q10,-14 0,-28 q-10,-14 0,-28`} stroke="#fff" strokeWidth={5} fill="none" opacity={(1 - ph) * 0.55} strokeLinecap="round" />; })}
  <g transform="rotate(14)"><rect x={2} y={-96} width={8} height={70} rx={3} fill="#d9dde3" stroke={INK} strokeWidth={3} /><rect x={-2} y={-100} width={16} height={8} rx={3} fill="#c0c4cc" stroke={INK} strokeWidth={3} /></g>
  <path d="M-32,-40 Q-44,0 -22,22 Q0,36 22,22 Q44,0 32,-40 Z" fill="#8a5a2b" stroke={INK} strokeWidth={5} />
  <ellipse cx={0} cy={-40} rx={33} ry={9} fill="#5b8f3a" stroke={INK} strokeWidth={4} />
  <path d="M-34,-30 Q0,-20 34,-30" stroke="#c9a227" strokeWidth={7} fill="none" />
  <path d="M-20,-18 Q-26,2 -13,15" stroke="#fff" strokeWidth={4} opacity={0.35} fill="none" />
</g>;
const pent = (cx: number, cy: number, r: number, a0 = -Math.PI / 2) => { let d = ''; for (let i = 0; i < 5; i++) { const a = a0 + i * 2 * Math.PI / 5; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1); } return d + 'Z'; };
export const Foot: React.FC<{x: number; y: number; r: number; rot?: number}> = ({x, y, r, rot = 0}) => <g transform={`translate(${x},${y}) rotate(${rot})`}>
  <clipPath id={`fb${Math.round(r)}`}><circle r={r} /></clipPath>
  <circle r={r} fill="#fff" />
  <g clipPath={`url(#fb${Math.round(r)})`}><path d={pent(0, 0, r * 0.38)} fill={INK} />{[0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return <path key={i} d={pent(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.3, a + Math.PI)} fill={INK} />; })}</g>
  <circle r={r} fill="none" stroke={INK} strokeWidth={r * 0.12} />
  <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.2} fill="#fff" opacity={0.55} />
</g>;
const GiftCard: React.FC<{x: number; y: number; f: number; t0: number; g: string; small?: boolean}> = ({x, y, f, t0, g, small}) => {
  const k = f - t0; if (k < 0) return null; const [ic, txt] = g.split('|');
  const sc = back(k / 12) * (small ? 0.62 : 1);
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${sc}) rotate(${Math.sin(f * 0.07 + x) * 4}deg)`, transformOrigin: '50% 100%', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 22px 8px 12px', background: '#fffdf6', border: `5px solid ${INK}`, borderRadius: 22, boxShadow: '0 8px 0 rgba(0,0,0,.25)', whiteSpace: 'nowrap'}}>
    <EmoDiv n={ic} s={62} /><span style={{fontFamily: 'Lilita', fontSize: 36, color: INK}}>{txt}</span>
    <div style={{position: 'absolute', left: '50%', bottom: -22, width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: `20px solid ${INK}`, transform: 'translateX(-50%)'}} />
  </div>;
};
const Bang: React.FC<{x: number; y: number; f: number; t0: number}> = ({x, y, f, t0}) => { const k = f - t0; if (k < 0 || k > 70) return null; return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back(k / 8) * (k > 58 ? (70 - k) / 12 : 1)})`, fontFamily: 'Lilita', fontSize: 90, color: '#ffd166', WebkitTextStroke: `5px ${INK}`}}>!</div>; };
const Hearts: React.FC<{x: number; y: number; f: number; seed?: number; n?: number}> = ({x, y, f, seed = 0, n = 3}) => <g>{Array.from({length: n}, (_, i) => { const ph = ((f + i * 31 + seed * 17) % 90) / 90; return <EmoG key={i} n="red-heart" s={34 + 10 * hash(i + seed)} x={x + Math.sin(f * 0.05 + i * 2 + seed) * 40} y={y - ph * 160} op={Math.sin(ph * Math.PI)} />; })}</g>;
const RunPose = (f: number, sp = 0.5) => ({dy: -Math.abs(Math.sin(f * sp)) * 34, rot: 12 + Math.sin(f * sp * 2) * 4});

// ================================================================ COLD OPEN + AUCTION (everyone wants Argentina)
const SLOTS: Record<string, {x: number; y: number}> = {ES: {x: 820, y: 940}, BR: {x: 1580, y: 940}, US: {x: 600, y: 1070}, JP: {x: 1800, y: 1070}, IT: {x: 930, y: 1170}, FR: {x: 1470, y: 1170}, DE: {x: 470, y: 900}, MX: {x: 1930, y: 900}};
export const AuctionScene: React.FC<{s: any; f: number}> = ({s, f: f0}) => {
  const cold = s.type === 'cold';
  const rw = lw(s, 'rewind');
  const tR = rw ? rw.end - 30 : 1e9;
  const f = f0 > tR ? tR - (f0 - tR) * 2.5 : f0;   // VHS rewind: time runs backwards
  const k = f0 - s.start;
  const begs = linesK(s, 'beg');
  const brawl = lw(s, 'brawl'); const tB = brawl ? brawl.start + 24 : 1e9;
  const cur = curLine(s, f0);
  const AR = {x: f0 >= tB ? lerp(1200, 1700, eOut((f0 - tB) / 30)) : 1200, y: 1000, r: 108};
  const pos: Record<string, Pos> = {AR};
  RIVALS.forEach((c, i) => {
    const sl = SLOTS[c]; const st = sty(c);
    const pulse = 0.5 + 0.5 * Math.sin(f * st.sp * 1.3 + st.ph);
    let x = sl.x + (AR.x - sl.x) * 0.05 * pulse, y = sl.y;
    const bl = begs.find((l) => l.o.beg === c && f0 >= l.start);
    if (bl) { const u = eOut((f0 - bl.start) / 12) * (f0 < bl.end + 40 ? 1 : 0.5); x = lerp(x, AR.x + (sl.x < AR.x ? -240 : 240), u * 0.55); y = lerp(y, 1010, u * 0.4); }
    if (f0 >= tB) { const u = eOut((f0 - tB) / 24); x = lerp(x, 760 + (i % 4) * 90, u); y = lerp(y, 990 + Math.floor(i / 4) * 70, u); }
    pos[c] = {x, y, r: bl && f0 < bl.end + 20 ? 86 : 74};
  });
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 900, z: 0.98}, ar: {x: AR.x, y: 940, z: 1.65}};
  const dyn = (name: string, l: Line | null): Shot | null => { if (name === 'spk' && l && pos[l.spk] && l.spk !== 'N') { const p = pos[l.spk]; return {x: lerp(p.x, AR.x, 0.35), y: 900, z: 1.4}; } if (name === 'spk') return {x: 1200, y: 900, z: 1.1}; return null; };
  const cam = camAt(s, f0, shots, cold ? 'ar' : 'wide', dyn, f0 >= tB ? 2.5 : cold ? 1 : 0);
  const rival = (c: string): Expr => { const bl = begs.find((l) => l.o.beg === c); if (bl && active(bl, f0)) return 'happy'; return f0 >= tB ? 'angry' : cold ? 'happy' : 'smug'; };
  const arE: Expr = cur && cur.spk === 'AR' ? (cur.o.expr || 'shock') : f0 >= tB ? 'shock' : cold ? 'shock' : 'proud';
  const order = Object.keys(pos).sort((a, b) => pos[a].y - pos[b].y);
  const fu = Math.max(0, f0 - tR);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1030', filter: fu > 0 ? `saturate(${1 - clamp(fu / 20) * 0.7}) contrast(1.15)` : undefined}}>
    <World c={cam} w={2400} h={1400}>
      <Stadium f={f} w={2400} h={1400} fy={760} tod={cold ? 'night' : 'day'} excite={1} wave={1} rows={9} seed={cold ? 21 : 22} crowdR={16}
        board={<Jumbo x={1200} y={330} w={640} h={220} f={f} text={cold ? 'LA FINAL' : 'MERCADO DE PASES'} sub={cold ? 'FÚTBOL' : 'TODOS QUIEREN A ARGENTINA'} t0={s.start} col={cold ? '#ffd166' : '#74ACDF'} />} />
      <Field w={2400} h={1400} fy={760} tod={cold ? 'night' : 'day'} />
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <ellipse cx={AR.x} cy={1110} rx={260} ry={46} fill="#fffbe0" opacity={0.16 + 0.05 * Math.sin(f * 0.1)} />
        {!cold && RIVALS.map((c, i) => <Hearts key={c} x={pos[c].x} y={pos[c].y - 90} f={f} seed={i} n={2} />)}
      </svg>
      {order.map((c, i) => {
        if (f0 >= tB + 20 && c !== 'AR') return null;
        const p = pos[c];
        if (c === 'AR') {
          const juggle = Math.abs(Math.sin(f * 0.11)) * 90;
          return <React.Fragment key={c}>
            <Char a={{c, x: p.x, y: p.y, r: p.r, e: arE, look: Math.sin(f * 0.05) * 0.9, lookY: -0.1}} f={f} />
            <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}><Foot x={p.x + 70} y={p.y + 70 - juggle} r={30} rot={f * 9} /></svg>
          </React.Fragment>;
        }
        return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f0, c, rival(c)), look: clamp((AR.x - p.x) / 300, -1, 1), lookY: -0.1}} f={f + i * 13} ex={{acc: ACC[c]}} />;
      })}
      {f0 >= tB && <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: 26}, (_, i) => { const a = hash(i * 7) * 6.283 + f0 * 0.05 * (i % 2 ? 1 : -1); const d = 90 + hash(i * 3) * 170; const sc = clamp((f0 - tB) / 16); return <circle key={i} cx={900 + Math.cos(a) * d * 1.3} cy={1000 + Math.sin(a) * d * 0.6} r={(60 + hash(i) * 70) * sc} fill={i % 3 ? '#f4f1ea' : '#d8d2c4'} stroke={INK} strokeWidth={4} />; })}
        {RIVALS.map((c, i) => { const a = f0 * 0.09 + i * 0.785; return <g key={c} transform={`translate(${900 + Math.cos(a) * 230},${1000 + Math.sin(a) * 110})`}><circle r={34} fill="#fff" /><foreignObject x={-30} y={-30} width={60} height={60}><FlagDot c={c} s={60} /></foreignObject></g>; })}
        {[0, 1, 2].map((i) => { const ph = ((f0 - tB + i * 14) % 42) / 42; return <text key={i} x={760 + i * 160} y={860 - ph * 60} fontFamily="Lilita" fontSize={70} fill="#ffd166" stroke={INK} strokeWidth={5} paintOrder="stroke" opacity={Math.sin(ph * Math.PI)} transform={`rotate(${-10 + i * 10} ${760 + i * 160} 860)`}>{['¡PAF!', '¡POW!', '¡ZAS!'][i]}</text>; })}
        <Stars x={900} y={830} f={f0} />
      </svg>}
      {begs.map((l) => f0 >= l.start + 6 && l.o.gift ? <GiftCard key={l.id} x={pos[l.o.beg].x} y={pos[l.o.beg].y - pos[l.o.beg].r * 1.25 - 10} f={f0} t0={l.start + 6} g={l.o.gift} small={f0 > l.end + 20} /> : null)}
      {!cold && k < 120 && RIVALS.map((c, i) => <Bang key={c} x={pos[c].x} y={pos[c].y - 140} f={f0} t0={s.start + 8 + i * 5} />)}
    </World>
    <Talk s={s} f={f0} cam={cam} act={pos} />
    {fu > 0 && <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.07) 0 3px, rgba(0,0,0,0) 3px 7px)'}}>
      <div style={{position: 'absolute', left: 70, top: 70, fontFamily: 'Lilita', fontSize: 74, color: '#fff', textShadow: '0 0 16px #74ACDF, 0 5px 0 #000', opacity: (f0 % 30) < 20 ? 1 : 0.4}}>◀◀ REBOBINANDO</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', transform: `scale(${back((fu - 20) / 12)})`, fontFamily: 'Lilita', fontSize: 150, color: '#ffd166', WebkitTextStroke: `6px ${INK}`, textShadow: `0 10px 0 ${INK}`}}>3 DÍAS ANTES</div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};

// ================================================================ TITLE CARD
export const TitleCard: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 45%, #8cc4ee, #1d4f8f)'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>{Array.from({length: 18}, (_, i) => <path key={i} d={`M960,540 L${960 + Math.cos(i / 18 * 6.283 + k * 0.01) * 1600},${540 + Math.sin(i / 18 * 6.283 + k * 0.01) * 1600} L${960 + Math.cos((i + 0.5) / 18 * 6.283 + k * 0.01) * 1600},${540 + Math.sin((i + 0.5) / 18 * 6.283 + k * 0.01) * 1600} Z`} fill="#fff" opacity={0.09} />)}</svg>
    <HLines f={f} s={0.6} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center'}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 64, color: '#fff', letterSpacing: 8, textShadow: `0 4px 0 ${INK}`, transform: `scale(${back(k / 12)})`}}>NADIE ELIGIÓ A...</div>
      <div style={{fontFamily: 'Lilita', fontSize: 190, lineHeight: 1.0, color: '#ffd166', WebkitTextStroke: `7px ${INK}`, textShadow: `0 14px 0 ${INK}`, transform: `scale(${back((k - 12) / 12)}) rotate(-3deg)`}}>ARGENTINA</div>
      <div style={{fontFamily: 'Lilita', fontSize: 78, color: '#fff', WebkitTextStroke: `4px ${INK}`, textShadow: `0 7px 0 ${INK}`, transform: `scale(${back((k - 34) / 12)})`, marginTop: 8}}>...EXCEPTO UN PAÍS</div>
    </div>
    <Char a={{c: 'AR', x: 960, y: lerp(1400, 850, eOut((k - 4) / 22)), r: 135, e: 'sad', look: 0.4, lookY: 0.3}} f={f} />
    <div style={{position: 'absolute', left: lerp(2100, 1560, eOut((k - 40) / 20)), top: 760, width: 200, height: 200, borderRadius: 100, background: '#173a6a', border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Lilita', fontSize: 130, color: '#8cc4ee', transform: `rotate(${Math.sin(k * 0.1) * 8}deg)`}}>?</div>
  </AbsoluteFill>;
};

// ================================================================ STADIUM intro
export const StadiumScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const xs: Record<string, number> = {};
  const pos: Record<string, Pos> = {};
  CAST.forEach((c, i) => { const bx = 380 + i * 182, ph = hash(i * 9) * 6; const x = bx + Math.sin(f * (0.012 + hash(i) * 0.02) + ph) * 46; pos[c] = {x, y: 1000 + (i % 3) * 40, r: c === 'AR' ? 66 : 54}; xs[c] = x; });
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 660, z: 0.82}, crowd: {x: 900, y: 430, z: 1.5}, board: {x: 1200, y: 330, z: 1.35}};
  const dyn = (name: string): Shot | null => name === 'ar' ? {x: pos.AR.x - 120, y: 900, z: 1.7} : null;
  const cam = camAt(s, f, shots, 'wide', dyn);
  const sbl = sceneLines(s).filter((l) => l.o.sb && l.start <= f).pop();
  return <AbsoluteFill style={{overflow: 'hidden', background: '#43a047'}}>
    <World c={cam} w={2400} h={1400}>
      <Stadium f={f} w={2400} h={1400} fy={760} excite={0.8} wave={1} rows={9} seed={3} crowdR={16}
        board={<Jumbo x={1200} y={330} w={660} h={220} f={f} text={sbl ? sbl.o.sb : (s.p.title || 'JUEGOS')} sub={sbl ? 'EN VIVO' : 'DÍA 1'} t0={sbl ? sbl.start : s.start} />} />
      <Field w={2400} h={1400} fy={760} />
      {CAST.map((c, i) => <Char key={c} a={{c, x: pos[c].x, y: pos[c].y, r: pos[c].r, e: exprOf(s, f, c, c === 'AR' ? 'happy' : 'normal'), look: Math.sin(f * 0.02 + i)}} f={f + i * 11} ex={{acc: ACC[c]}} />)}
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>{Array.from({length: 7}, (_, i) => { const u = ((k * 0.004 + i / 7) % 1); return <g key={i} transform={`translate(${300 + i * 300},${200 - u * 240})`} opacity={1 - u}><circle r={8} fill="#ffd166" /></g>; })}
        {f >= (lw(s, 'cta')?.start || 1e9) && <Mate x={pos.AR.x + 95} y={pos.AR.y + 40} s={0.8} f={f} />}</svg>
    </World>
    <Flash f={f} t0={s.start + 2} d={10} />
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ EVENT BOARD
const SPORT_ICON: Record<string, string> = {'BÁSQUET': 'basketball', 'VÓLEY': 'volleyball', 'RELEVOS 4 × 100': 'person-running', 'NATACIÓN': 'person-swimming', 'FÚTBOL': 'soccer-ball'};
export const BoardScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, ev = s.p.ev, fin = !!s.p.final, cap = s.p.cap;
  const col = fin ? '#5a1a8a' : ['#e8590c', '#0f7fc0', '#2a8a4a', '#0a6fa8', '#7a1fa0', '#7a1fa0'][ev - 1];
  return <AbsoluteFill style={{overflow: 'hidden', background: `radial-gradient(ellipse at 50% 40%, ${col}, #0b0f24)`}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>{Array.from({length: 24}, (_, i) => { const a = i / 24 * 6.283 + k * 0.006; return <path key={i} d={`M960,500 L${960 + Math.cos(a) * 1700},${500 + Math.sin(a) * 1700} L${960 + Math.cos(a + 0.12) * 1700},${500 + Math.sin(a + 0.12) * 1700} Z`} fill="#fff" opacity={0.06} />; })}</svg>
    <HLines f={f} s={0.6} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', transform: `translateX(${(1 - eOut(k / 14)) * -1400}px)`}}>
      <div style={{display: 'inline-block', padding: '8px 40px', background: '#ffb703', transform: 'skewX(-10deg)', fontFamily: 'Lilita', fontSize: 64, color: INK, letterSpacing: 4}}>{fin ? 'DEPORTE 8 · LA FINAL' : `DEPORTE ${ev} / 8`}</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 185, textAlign: 'center', transform: `scale(${back((k - 8) / 14)})`, fontFamily: 'Lilita', fontSize: fin ? 190 : 160, color: '#fff', WebkitTextStroke: `6px ${INK}`, textShadow: `0 12px 0 ${INK}`}}>{s.p.label}</div>
    <div style={{position: 'absolute', left: W / 2 - 90, top: 430, transform: `scale(${back((k - 18) / 12)}) translateY(${-Math.abs(Math.sin(k * 0.12)) * 30}px) rotate(${k * (fin ? 3 : 1.5)}deg)`}}><EmoDiv n={SPORT_ICON[s.p.label] || 'trophy'} s={180} /></div>
    {!fin && <>
      <Char a={{c: cap, x: lerp(W + 250, 1500, eOut((k - 6) / 22)), y: 850, r: 120, e: 'smug', look: -1}} f={f} ex={{acc: [...(ACC[cap] || []), 'crown']}} />
      <div style={{position: 'absolute', left: 1500, top: 1000, transform: `translate(-50%,0) scale(${back((k - 20) / 12)})`, padding: '6px 22px', background: 'rgba(8,12,30,.92)', border: '3px solid #ffb703', borderRadius: 14, fontFamily: 'Lilita', fontSize: 38, color: '#ffd166', whiteSpace: 'nowrap'}}>CAPITÁN: {UP(cap)}</div>
      <Char a={{c: 'AR', x: lerp(-250, 420, eOut((k - 12) / 18)), y: 860, r: 105, e: ev > 2 ? 'sad' : 'happy', look: 1, lookY: -0.2}} f={f + 9} ex={{dy: ev <= 2 ? -Math.abs(Math.sin(k * 0.2)) * 40 : 0}} />
      <div style={{position: 'absolute', left: 420, top: 690, transform: `translate(-50%,-50%) scale(${back((k - 26) / 10)})`, fontFamily: 'Lilita', fontSize: 80, color: '#fff', WebkitTextStroke: `4px ${INK}`}}>{ev > 2 ? '¿...?' : '¿YO?'}</div>
    </>}
    {fin && CAST.map((c, i) => { const x = 210 + i * 167; const isA = c === 'AR'; return <Char key={c} a={{c, x: isA ? W / 2 : x + (i >= CAST.indexOf('AR') ? 0 : 0), y: isA ? lerp(1500, 860, eOut((k - 30) / 20)) : lerp(1400, 1000, eOut((k - 4 - i * 2) / 16)), r: isA ? 120 : 62, e: isA ? 'proud' : 'shock', look: isA ? 0 : clamp((W / 2 - x) / 400, -1, 1), lookY: -0.2}} f={f + i * 7} ex={{acc: ACC[c]}} />; }).filter((_, i) => CAST[i] !== 'AR' || true)}
    {fin && k > 40 && <Flash f={f} t0={s.start + 40} d={12} col="#74ACDF" />}
  </AbsoluteFill>;
};

// ================================================================ PICK (captain chooses, Argentina asks and gets rejected)
const pickTimes = (s: any) => {
  const t: Record<string, number> = {};
  for (const l of sceneLines(s)) if (l.o.picks) { const cs = (l.o.picks as string).split(','); cs.forEach((c, j) => { t[c] = l.start + Math.round((l.end - l.start) * ((j + 0.6) / cs.length)); }); }
  return t;
};
export const PickScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const cap: string = s.p.cap; const cast: string[] = (s.p.cast as string).split(',');
  const PT = pickTimes(s);
  const ask = lw(s, 'ask'), rej = lw(s, 'rej');
  const tAsk = ask ? ask.start : 1e9, tRej = rej ? rej.start + 20 : 1e9, tBack = rej ? rej.end + 10 : 1e9;
  const pos: Record<string, Pos> = {};
  pos[cap] = {x: 520 + Math.sin(f * 0.02) * 8, y: 890, r: 96};
  const picked = cast.filter((c) => PT[c] !== undefined).sort((a, b) => PT[a] - PT[b]);
  cast.forEach((c, i) => {
    let p = {x: 1080 + i * 168, y: 1040};
    const t0 = PT[c];
    if (t0 !== undefined && f >= t0) { const j = picked.indexOf(c); p = hop(p, {x: 300 + (j % 3) * 200, y: 1090 + Math.floor(j / 3) * 110}, clamp((f - t0) / 24), 170); }
    if (c === 'AR') {
      if (f >= tAsk) p = hop(p, {x: 960, y: 990}, clamp((f - tAsk) / 22), 120);
      if (f >= tBack) p = hop({x: 960, y: 990}, {x: 2160, y: 1060}, clamp((f - tBack) / 40), 30);
    }
    pos[c] = {...p, r: c === 'AR' ? 66 : 58};
  });
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 780, z: 0.8}};
  const dyn = (name: string, l: Line | null): Shot | null => {
    if (name === 'ar') return {x: clamp(pos.AR.x - 180, 800, 1700), y: 900, z: 1.45};
    if (name === 'cap') return {x: lerp(pos[cap].x, pos.AR.x, 0.4) + 60, y: 880, z: 1.3};
    if (name === 'spk' && l && pos[l.spk]) return {x: clamp(pos[l.spk].x, 700, 1700), y: 900, z: 1.4};
    return null;
  };
  const cam = camAt(s, f, shots, 'wide', dyn);
  const n = picked.filter((c) => f >= PT[c]).length;
  const arE: Expr = f >= tRej ? (f >= tBack ? 'sad' : 'shock') : f >= tAsk ? 'happy' : 'normal';
  const waving = active(ask, f, 0);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#43a047'}}>
    <World c={cam} w={2400} h={1400}>
      <Stadium f={f} w={2400} h={1400} fy={760} excite={0.45} rows={9} seed={5 + s.p.ev} crowdR={16}
        board={<Jumbo x={1200} y={330} w={640} h={220} f={f} text={s.p.label} sub={`CAPITÁN: ${UP(cap)} · ELEGIDOS: ${n}`} t0={s.start} />} />
      <Field w={2400} h={1400} fy={760} />
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={150} y={840} width={740} height={380} rx={30} fill="#1d3c8f" opacity={0.22} stroke="#fff" strokeWidth={5} strokeDasharray="20 12" />
        <text x={520} y={1270} textAnchor="middle" fontFamily="Lilita" fontSize={50} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke">EQUIPO {UP(cap)}</text>
        <rect x={2030} y={1080} width={300} height={22} rx={8} fill="#a86b3c" stroke={INK} strokeWidth={5} /><rect x={2050} y={1100} width={16} height={60} fill="#6b4226" /><rect x={2294} y={1100} width={16} height={60} fill="#6b4226" />
        <text x={2180} y={1200} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#fff" opacity={0.7}>BANCO</text>
      </svg>
      {Object.keys(pos).sort((a, b) => pos[a].y - pos[b].y).map((c, i) => {
        const p = pos[c]; const isA = c === 'AR';
        const base: Expr = c === cap ? 'smug' : PT[c] !== undefined && f >= PT[c] ? (f < PT[c] + 60 ? 'laugh' : 'happy') : 'normal';
        const ex: any = {acc: c === cap ? [...(ACC[c] || []), 'crown'] : ACC[c]};
        if (isA && waving) ex.dy = -Math.abs(Math.sin(f * 0.26)) * 60;
        if (isA && f >= tRej && f < tBack) { ex.dx = Math.sin(f * 1.3) * 4; ex.sy = lerp(1, 0.9, clamp((f - tRej) / 20)); }
        if (isA && f >= tBack) { ex.gray = 0.25; ex.sy = 0.92; }
        return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, isA ? arE : base), look: c === cap ? 1 : clamp((pos[cap].x - p.x) / 400, -1, 1)}} f={f + i * 7} ex={ex} />;
      })}
    </World>
    {rej && f >= tRej && f < tBack + 30 && (() => { const q = toScreen({x: pos.AR.x, y: pos.AR.y - 150}, cam); return <Stamp f={f} t0={tRej} x={q.x} y={clamp(q.y, 140, H - 120)} text="NO ELEGIDO" size={50} />; })()}
    {Object.entries(PT).map(([c, t]) => f >= t && f < t + 40 ? (() => { const q = toScreen({x: pos[c].x, y: pos[c].y - 100}, cam); return <div key={c} style={{position: 'absolute', left: q.x, top: q.y - (f - t) * 2, transform: `translate(-50%,-50%) scale(${back((f - t) / 10)})`, opacity: clamp((t + 40 - f) / 10), fontFamily: 'Lilita', fontSize: 44, color: '#ffd166', WebkitTextStroke: `3px ${INK}`, whiteSpace: 'nowrap'}}>¡ELEGIDO!</div>; })() : null)}
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ SPORT GAMES (volley / relay / swim) with Argentina trying from outside
export const GameScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.p.kind === 'relay') return <RelayGame s={s} f={f} />;
  if (s.p.kind === 'swim') return <SwimGame s={s} f={f} />;
  return <VolleyGame s={s} f={f} />;
};
const HUD: React.FC<{f: number; t0: number; label: string; sub: string}> = ({f, t0, label, sub}) => {
  if (CFG.clean) return null; const a = eOut((f - t0) / 14);
  return <div style={{position: 'absolute', left: 34, top: 30, transform: `translateX(${(1 - a) * -500}px)`, display: 'flex', boxShadow: '0 8px 20px rgba(0,0,0,.4)'}}>
    <div style={{background: '#2f7fc1', color: '#fff', fontFamily: 'Lilita', fontSize: 28, padding: '6px 16px'}}>{label}</div>
    <div style={{background: 'rgba(10,14,34,.92)', color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 26, padding: '6px 18px'}}>{sub}</div>
  </div>;
};
const VolleyGame: React.FC<{s: any; f: number}> = ({s, f}) => {
  const hitL = lw(s, 'hit'); const tH = hitL ? hitL.start + Math.round((hitL.end - hitL.start) * 0.72) : 1e9;
  const P = 64; const k = f - s.start;
  const seq = ['BR', 'JP', 'IT', 'MX'];
  const home: Record<string, {x: number; y: number}> = {BR: {x: 640, y: 930}, IT: {x: 930, y: 1060}, JP: {x: 1480, y: 940}, MX: {x: 1760, y: 1060}};
  const arX = 1200 + Math.sin(f * 0.021) * 760, arY = 1230;
  const pos: Record<string, Pos> = {};
  const idx = Math.floor(k / P), ph = (k % P) / P;
  const A = seq[idx % 4], B = seq[(idx + 1) % 4];
  Object.entries(home).forEach(([c, h], i) => { const st = sty(c); pos[c] = {x: h.x + Math.sin(f * st.sp * 0.6 + st.ph) * 40, y: h.y, r: 70}; });
  pos.AR = {x: arX, y: arY, r: 62};
  const head = (c: string) => ({x: pos[c].x, y: pos[c].y - 110});
  let ball = hop(head(A), head(B), ph, 420);
  let rot = k * 8;
  const near = (c: string) => { const j = seq.indexOf(c); const d = ((k - (((j - idx % 4 + 4) % 4)) * 0) % P); return d; };
  // during the bonk the ball flies into Argentina
  if (f >= tH - 34 && f < tH + 50) {
    const u = clamp((f - (tH - 34)) / 34);
    ball = f < tH ? hop(head('BR'), {x: pos.AR.x, y: pos.AR.y - 60}, u, 300) : {x: pos.AR.x + (f - tH) * 9, y: pos.AR.y - 60 - Math.sin(clamp((f - tH) / 30) * Math.PI) * 220};
  }
  const jumpOf = (c: string) => { const d = Math.min(Math.abs(ph - 1) * P, ph * P); const isHit = c === B && ph > 0.8 || c === A && ph < 0.2; return isHit ? Math.sin(clamp(1 - d / 14) * Math.PI / 2) * 90 : 0; };
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 860, z: 0.86}};
  const dyn = (name: string): Shot | null => name === 'ar' ? {x: clamp(pos.AR.x, 800, 1600), y: 1060, z: 1.5} : null;
  const cam = camAt(s, f, shots, 'wide', dyn);
  const bonk = f >= tH && f < tH + 90;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#7ecbff'}}>
    <World c={cam} w={2400} h={1400}>
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <defs><linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4aa8f0" /><stop offset="1" stopColor="#c8ecff" /></linearGradient></defs>
        <rect width={2400} height={760} fill="url(#vsky)" />
        <circle cx={1900} cy={200} r={90} fill="#fff3b0" /><circle cx={1900} cy={200} r={130} fill="#fff3b0" opacity={0.3} />
        {Array.from({length: 4}, (_, i) => { const x = ((i * 700 + f * 0.4) % 2800) - 200; return <g key={i} opacity={0.85}><ellipse cx={x} cy={150 + i * 40} rx={120} ry={32} fill="#fff" /><ellipse cx={x + 60} cy={130 + i * 40} rx={70} ry={30} fill="#fff" /></g>; })}
        <rect y={600} width={2400} height={170} fill="#1f8fd1" />
        {Array.from({length: 14}, (_, i) => <path key={i} d={`M${i * 190 - 60 + Math.sin(f * 0.04 + i) * 30},${650 + (i % 3) * 35} q40,-16 80,0`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.6} />)}
        <rect y={760} width={2400} height={640} fill="#f1d9a6" />
        {Array.from({length: 60}, (_, i) => <circle key={i} cx={hash(i * 3) * 2400} cy={780 + hash(i * 5) * 600} r={3 + hash(i) * 4} fill="#d9bd85" />)}
        <path d="M300,1170 L2100,1170 L1900,800 L500,800 Z" fill="none" stroke="#fff" strokeWidth={7} opacity={0.8} />
        {/* net */}
        <rect x={1192} y={600} width={16} height={560} fill="#6b4226" stroke={INK} strokeWidth={4} />
        <rect x={1060} y={640} width={280} height={150} fill="none" stroke={INK} strokeWidth={5} transform="skewY(0)" />
        {Array.from({length: 10}, (_, i) => <line key={i} x1={1060 + i * 28} y1={640} x2={1060 + i * 28} y2={790} stroke={INK} strokeWidth={2} opacity={0.6} />)}
        {Array.from({length: 5}, (_, i) => <line key={'h' + i} x1={1060} y1={640 + i * 30} x2={1340} y2={640 + i * 30} stroke={INK} strokeWidth={2} opacity={0.6} />)}
        <rect x={1060} y={630} width={280} height={16} fill="#fff" stroke={INK} strokeWidth={3} />
        {/* ball basket next to Argentina */}
        <g transform="translate(2120,1250)"><path d="M-70,-60 L70,-60 L54,40 L-54,40 Z" fill="#d9a066" stroke={INK} strokeWidth={5} />{[0, 1, 2].map((i) => <BallProp key={i} x={-40 + i * 40} y={-72} r={22} />)}</g>
      </svg>
      {Object.keys(pos).sort((a, b) => pos[a].y - pos[b].y).map((c, i) => {
        const p = pos[c];
        if (c === 'AR') { const run = bonk ? {dy: 0, rot: f < tH + 30 ? -40 * Math.sin(clamp((f - tH) / 30) * Math.PI) : 0} : RunPose(f, 0.42); const dir = Math.cos(f * 0.021);
          return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: bonk ? 'dead' : exprOf(s, f, c, 'happy'), look: dir > 0 ? 1 : -1, lookY: -0.6}} f={f} ex={{dy: run.dy, rot: bonk ? run.rot : run.rot * (dir > 0 ? 1 : -1), acc: ['cap']}} />; }
        return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, bonk ? 'laugh' : 'happy'), look: clamp((ball.x - p.x) / 300, -1, 1), lookY: -0.6}} f={f + i * 9} ex={{dy: -jumpOf(c), acc: ACC[c]}} />;
      })}
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <ellipse cx={ball.x} cy={Math.min(1180, ball.y + 300)} rx={26} ry={8} fill="#000" opacity={0.15} />
        <BallProp x={ball.x} y={ball.y} r={26} rot={rot} />
        {bonk && <><Stars x={pos.AR.x} y={pos.AR.y - 90} f={f} /><Puff x={pos.AR.x} y={pos.AR.y + 50} k={f - tH} /></>}
      </svg>
    </World>
    {bonk && <Word f={f} t0={tH} text="¡BONK!" y={260} size={120} col="#ffd166" out={tH + 60} />}
    <HUD f={f} t0={s.start} label="VÓLEY" sub="EQUIPO BRASIL · ARGENTINA: RECOGEPELOTAS" />
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};
const RelayGame: React.FC<{s: any; f: number}> = ({s, f}) => {
  const win = lw(s, 'win'); const mate = lw(s, 'mate');
  const t0 = s.start + 24, tF = win ? win.end - 10 : s.end - 30;
  const X0 = 700, LEG = 1500, FIN = X0 + 4 * LEG;
  const T1 = ['JP', 'US', 'DE', 'FR'], T2 = ['ES', 'IT', 'MX', 'BR'];
  const LY = [1010, 880], AY = 1210;
  const prog = (u: number) => u <= 0 ? 0 : u >= 1 ? 1 : u < 0.06 ? u * u / 0.12 : 0.03 + (u - 0.06) * (0.97 / 0.94);
  const u = prog(clamp((f - t0) / (tF - t0)));
  const lead = [X0 + (FIN - X0) * u, X0 + (FIN - X0) * u * 0.94];
  const tMate = mate ? mate.start + 20 : 1e9;
  const arSp = (FIN - X0) / (tF - t0) * 0.72;
  const arX = X0 + Math.max(0, Math.min(f, tMate) - t0) * arSp;
  const pos: Record<string, Pos> = {};
  [T1, T2].forEach((T, li) => T.forEach((c, j) => {
    const a = X0 + j * LEG, b = a + LEG; const x = lead[li];
    let px: number;
    if (x < a) px = a; else if (x <= b) px = x; else px = Math.min(b + 260, b + (x - b) * 0.12);
    pos[c] = {x: px, y: LY[li], r: 60};
  }));
  pos.AR = {x: arX, y: AY, r: 64};
  const running = (c: string, li: number, j: number) => { const a = X0 + j * LEG, b = a + LEG; return lead[li] >= a && lead[li] <= b && f < tF + 2; };
  const shots: Record<string, Shot> = {};
  const dyn = (name: string): Shot | null => name === 'ar' ? {x: pos.AR.x + 100, y: 1080, z: 1.35} : {x: lead[0] + 150, y: 960, z: 0.85};
  const cam = camAt(s, f, shots, 'wide', dyn);
  const done = f >= tF;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#3a8ee6'}}>
    <World c={cam} w={FIN + 1600} h={1400}>
      <Stadium f={f} w={FIN + 1600} h={1400} fy={760} excite={done ? 1 : 0.7} wave={1} rows={5} seed={31} crowdR={18} />
      <svg width={FIN + 1600} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <rect y={760} width={FIN + 1600} height={640} fill="#4caf50" />
        <rect y={800} width={FIN + 1600} height={290} fill="#c8553d" />
        {[800, 945, 1090].map((y) => <line key={y} x1={0} y1={y} x2={FIN + 1600} y2={y} stroke="#fff" strokeWidth={6} />)}
        {[0, 1, 2, 3].map((j) => <g key={j}><rect x={X0 + j * LEG - 6} y={800} width={12} height={290} fill="#ffd166" opacity={0.85} /><text x={X0 + j * LEG} y={1140} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke">{j === 0 ? 'SALIDA' : `RELEVO ${j}`}</text></g>)}
        {Array.from({length: 12}, (_, i) => <rect key={i} x={FIN - 20 + (i % 2) * 20} y={800 + Math.floor(i / 2) * 48} width={20} height={48} fill={(i + Math.floor(i / 2)) % 2 ? '#fff' : INK} />)}
        <text x={FIN} y={780} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke">META</text>
        <text x={300} y={AY + 120} fontFamily="Lilita" fontSize={36} fill="#fff" opacity={0.6}>CARRIL EXTRA (NO OFICIAL)</text>
      </svg>
      {Object.keys(pos).sort((a, b) => pos[a].y - pos[b].y).map((c, i) => {
        const p = pos[c];
        if (c === 'AR') { const stopped = f >= tMate; const rp = stopped ? {dy: 0, rot: 0} : RunPose(f, 0.5);
          return <React.Fragment key={c}><Char a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, stopped ? 'calm' : 'happy'), look: stopped ? -0.3 : 1, lookY: stopped ? 0.2 : -0.2}} f={f} ex={{dy: rp.dy, rot: rp.rot, acc: ['band:#74ACDF']}} />
            {stopped && <svg width={FIN + 1600} height={1400} style={{position: 'absolute', left: 0, top: 0}}><Mate x={p.x + 60} y={p.y + 20 - Math.abs(Math.sin((f - tMate) * 0.05)) * 20} s={0.75} f={f} rot={-20} /></svg>}</React.Fragment>; }
        const li = T1.includes(c) ? 0 : 1, j = (li ? T2 : T1).indexOf(c);
        const run = running(c, li, j); const rp = run ? RunPose(f + i * 5, 0.55 + li * 0.04) : {dy: -Math.abs(Math.sin(f * 0.15 + i)) * 10, rot: 0};
        const champ = done && li === 0;
        return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: champ ? 'laugh' : run ? 'angry' : 'normal', look: run ? 1 : -1}} f={f + i * 9} ex={{dy: champ ? -Math.abs(Math.sin(f * 0.2 + i)) * 50 : rp.dy, rot: rp.rot, acc: ACC[c]}} />;
      })}
      <svg width={FIN + 1600} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        {[0, 1].map((li) => !done && <rect key={li} x={lead[li] + 40} y={LY[li] - 10} width={46} height={14} rx={6} fill="#ffd166" stroke={INK} strokeWidth={4} transform={`rotate(${Math.sin(f * 0.5) * 20} ${lead[li] + 60} ${LY[li]})`} />)}
        {!done && [0, 1, 2].map((i) => <line key={i} x1={lead[0] - 90 - i * 30} y1={LY[0] - 30 + i * 22} x2={lead[0] - 200 - i * 40} y2={LY[0] - 30 + i * 22} stroke="#fff" strokeWidth={6} opacity={0.5} strokeLinecap="round" />)}
      </svg>
    </World>
    {done && <><Flash f={f} t0={tF} d={10} /><Confetti f={f} t0={tF} n={110} /><Word f={f} t0={tF} text="¡GANA EL EQUIPO JAPÓN!" y={230} size={96} /></>}
    <HUD f={f} t0={s.start} label="RELEVOS 4 × 100" sub="EQUIPO JAPÓN vs EQUIPO ESPAÑA" />
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};
const SwimGame: React.FC<{s: any; f: number}> = ({s, f}) => {
  const hitL = lw(s, 'hit'); const tP = hitL ? hitL.start + Math.round((hitL.end - hitL.start) * 0.62) : 1e9;
  const sw = ['IT', 'ES', 'JP'];
  const lanes = [860, 960, 1060];
  const pos: Record<string, Pos> = {};
  sw.forEach((c, i) => { const sp = [0.009, 0.0105, 0.0098][i]; const u = (f * sp + i * 0.3) % 2; const x = 330 + (u < 1 ? u : 2 - u) * 1740; pos[c] = {x, y: lanes[i], r: 52}; });
  pos.FR = {x: 2180, y: 760, r: 70};
  pos.AR = {x: 1160, y: 1250, r: 66};
  const pop = f >= tP; const pu = clamp((f - tP) / 25);
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 940, z: 0.86}};
  const dyn = (name: string): Shot | null => name === 'ar' ? {x: 1200, y: 1130, z: 1.5} : null;
  const cam = camAt(s, f, shots, 'wide', dyn);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#bfe6ff'}}>
    <World c={cam} w={2400} h={1400}>
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <rect width={2400} height={700} fill="#dff2ff" />
        {Array.from({length: 12}, (_, i) => <rect key={i} x={i * 210} y={250} width={170} height={300} rx={10} fill="#bfe3f7" stroke="#9cc9e6" strokeWidth={4} />)}
        <text x={1200} y={200} textAnchor="middle" fontFamily="Lilita" fontSize={90} fill="#0a6fa8" opacity={0.75}>PISCINA OLÍMPICA</text>
        <rect y={700} width={2400} height={700} fill="#e9eef2" />
        {Array.from({length: 24}, (_, i) => <line key={i} x1={i * 100} y1={700} x2={i * 100} y2={1400} stroke="#d3dbe2" strokeWidth={3} />)}
        <rect x={250} y={800} width={1900} height={330} rx={12} fill="#2aa7e0" stroke="#fff" strokeWidth={10} />
        {Array.from({length: 18}, (_, i) => <path key={i} d={`M${280 + i * 105 + Math.sin(f * 0.05 + i) * 20},${830 + (i % 4) * 75} q26,-10 52,0`} stroke="#bff0ff" strokeWidth={5} fill="none" opacity={0.7} />)}
        {[910, 1010].map((y) => <g key={y}>{Array.from({length: 38}, (_, i) => <circle key={i} cx={270 + i * 50} cy={y} r={9} fill={i % 2 ? '#e63946' : '#fff'} stroke={INK} strokeWidth={2} />)}</g>)}
      </svg>
      {sw.map((c, i) => { const p = pos[c]; const dir = Math.cos(f * [0.009, 0.0105, 0.0098][i] * Math.PI + i) >= 0 ? 1 : -1; const st = Math.sin(f * 0.3 + i); return <div key={c} style={{position: 'absolute', left: 0, top: 0, clipPath: `inset(0 0 ${1400 - p.y - 8}px 0)`, width: 2400, height: 1400}}>
        <Char a={{c, x: p.x, y: p.y + 12, r: p.r, e: 'angry', look: dir, lookY: 0}} f={f + i * 11} ex={{rot: 20 * dir + st * 6, dy: st * 5, acc: [...(ACC[c] || []), 'cap']}} /></div>; })}
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        {sw.map((c, i) => <g key={c}>{Array.from({length: 6}, (_, j) => { const ph = ((f * 1.6 + j * 9 + i * 13) % 40) / 40; return <circle key={j} cx={pos[c].x + (j - 3) * 16 + Math.sin(j) * 10} cy={pos[c].y + 4 - Math.sin(ph * Math.PI) * 50} r={6 + (j % 3) * 2} fill="#e8fbff" opacity={1 - ph} />; })}</g>)}
        {/* kiddie pool */}
        <g transform={`translate(1160,1290) scale(1,${pop ? lerp(1, 0.35, pu) : 1})`}>
          <ellipse rx={pop ? lerp(220, 300, pu) : 220} ry={70} fill="#ff8fab" stroke={INK} strokeWidth={6} />
          <ellipse rx={pop ? lerp(170, 280, pu) : 170} ry={44} fill="#6fd0ff" />
          {!pop && [0, 1, 2, 3].map((i) => <ellipse key={i} cx={-180 + i * 120} cy={-20} rx={30} ry={14} fill="#fff" opacity={0.4} />)}
          <g transform={`translate(150,${-30 + Math.sin(f * 0.1) * 6})`}><ellipse rx={30} ry={22} fill="#ffd166" stroke={INK} strokeWidth={4} /><circle cx={18} cy={-22} r={16} fill="#ffd166" stroke={INK} strokeWidth={4} /><path d="M32,-22 l14,4 l-14,4 Z" fill="#ff8c1a" /></g>
        </g>
        {pop && f < tP + 50 && Array.from({length: 12}, (_, j) => { const a = j / 12 * 6.283; const d = (f - tP) * 9; return <circle key={j} cx={1160 + Math.cos(a) * d * 1.6} cy={1290 + Math.sin(a) * d * 0.4} r={12} fill="#6fd0ff" opacity={1 - (f - tP) / 50} />; })}
        <Mate x={2300} y={850} s={0.6} f={f} steam={false} />
      </svg>
      <div style={{position: 'absolute', left: 0, top: 0, width: 2400, height: 1400, clipPath: pop ? undefined : 'inset(0 0 100px 0)'}}>
        <Char a={{c: 'AR', x: pos.AR.x, y: pos.AR.y - (pop ? -20 * pu : 0), r: pos.AR.r, e: pop ? 'shock' : exprOf(s, f, 'AR', 'happy'), look: Math.sin(f * 0.08), lookY: -0.3}} f={f} ex={{rot: pop ? 0 : Math.sin(f * 0.25) * 14, dy: pop ? 0 : -Math.abs(Math.sin(f * 0.25)) * 14, acc: ['cap', 'shades']}} />
      </div>
      <Char a={{c: 'FR', x: pos.FR.x, y: pos.FR.y, r: pos.FR.r, e: exprOf(s, f, 'FR', pop ? 'laugh' : 'smug'), look: -1}} f={f} ex={{acc: ['beret', 'crown']}} />
      {!pop && <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>{Array.from({length: 8}, (_, j) => { const ph = ((f * 1.3 + j * 7) % 36) / 36; return <circle key={j} cx={1160 + (j - 4) * 34} cy={1220 - Math.sin(ph * Math.PI) * 80} r={8} fill="#e8fbff" opacity={1 - ph} />; })}</svg>}
    </World>
    {pop && <Word f={f} t0={tP} text="¡PFFFFF!" y={250} size={120} col="#ff8fab" out={tP + 70} />}
    <HUD f={f} t0={s.start} label="NATACIÓN" sub="EQUIPO FRANCIA · ARGENTINA: PILETA PROPIA" />
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ MONTAGE of quick rejections
const PANEL_ICON: Record<string, string> = {CINCHADA: 'flexed-biceps', CICLISMO: 'person-biking', 'LUCHA LIBRE': 'people-wrestling'};
const PANEL_COL = ['#2a8a4a', '#c1121f', '#6a3fb5'];
export const MontageScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const ls = sceneLines(s); const cur = curLine(s, f) || ls[0];
  const rj = ls.filter((l) => l.o.rej);
  const i = rj.indexOf(cur);
  if (i < 0 || !cur) {   // Argentina proud, surrounded by the sports it is good at
    const k = f - (cur ? cur.start : s.start);
    const icons = ['field-hockey', 'rugby-football', 'volleyball', 'basketball', 'soccer-ball', 'trophy', '1st-place-medal'];
    return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 50%, #8cc4ee, #1d4f8f)'}}>
      <SpeedLines f={f} s={0.4} />
      <svg width={W} height={H} style={{position: 'absolute'}}>{icons.map((n, j) => { const a = j / icons.length * 6.283 + f * 0.02; return <EmoG key={n} n={n} s={130} x={960 + Math.cos(a) * 560 * eOut(k / 20)} y={500 + Math.sin(a) * 300 * eOut(k / 20)} rot={Math.sin(f * 0.05 + j) * 15} />; })}</svg>
      <Char a={{c: 'AR', x: 960, y: 560, r: 170, e: 'proud', look: Math.sin(f * 0.04) * 0.6, lookY: -0.3}} f={f} />
    </AbsoluteFill>;
  }
  const l = cur, k = f - l.start, c = l.o.rej, col = PANEL_COL[i % 3];
  const slide = 1 - eOut(k / 12);
  const tNo = l.start + Math.round((l.end - l.start) * 0.45);
  return <AbsoluteFill style={{overflow: 'hidden', background: col}}>
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${slide * W}px)`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>{Array.from({length: 20}, (_, j) => { const a = j / 20 * 6.283 + f * 0.004; return <path key={j} d={`M560,620 L${560 + Math.cos(a) * 1800},${620 + Math.sin(a) * 1800} L${560 + Math.cos(a + 0.12) * 1800},${620 + Math.sin(a + 0.12) * 1800} Z`} fill="#fff" opacity={0.07} />; })}
        <rect x={1180} y={0} width={20} height={H} fill="#fff" opacity={0.8} transform="skewX(-8)" /></svg>
      <div style={{position: 'absolute', left: 80, top: 60, display: 'flex', alignItems: 'center', gap: 20, padding: '8px 30px', background: 'rgba(8,12,30,.9)', borderRadius: 18, transform: 'skewX(-8deg)'}}>
        <EmoDiv n={PANEL_ICON[l.o.panel] || 'trophy'} s={80} /><span style={{fontFamily: 'Lilita', fontSize: 70, color: '#fff'}}>{l.o.panel}</span>
      </div>
      <Char a={{c, x: 560, y: 720, r: 170, e: exprOf(s, f, c, 'smug'), look: 1}} f={f} ex={{acc: [...(ACC[c] || []), 'crown']}} />
      <Char a={{c: 'AR', x: 1500, y: 760 + (f >= tNo ? 30 : 0), r: 140, e: f >= tNo ? 'cry' : 'happy', look: -1, lookY: f >= tNo ? 0.5 : -0.2}} f={f + 5} ex={{dy: f < tNo ? -Math.abs(Math.sin(f * 0.25)) * 50 : 0, gray: f >= tNo ? 0.3 : 0}} />
      {f >= tNo && <Stamp f={f} t0={tNo} x={1500} y={480} text="NO" size={110} />}
      <div style={{position: 'absolute', right: 60, top: 70, fontFamily: 'Lilita', fontSize: 54, color: '#fff', opacity: 0.85}}>DEPORTE {i + 5} / 8</div>
    </div>
    <Talk s={s} f={f} cam={{x: W / 2, y: H / 2, z: 1}} act={{[c]: {x: 560, y: 760, r: 170}}} />
  </AbsoluteFill>;
};

// ================================================================ BENCH (lonely in the rain / Uruguay arrives at sunset)
export const BenchScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const tod = s.p.tod || 'lonely'; const lonely = tod === 'lonely';
  const join = LINES.find((l) => l.o.join === 'UY');
  const tJ = join ? join.start + 40 : 1e9;
  const mateL = lw(s, 'mate'); const tM = mateL ? mateL.start + 70 : 1e9;
  const uyIn = f >= tJ;
  const pos: Record<string, Pos> = {AR: {x: 1090, y: 1010, r: 96}};
  if (uyIn) pos.UY = {...hop({x: 2500, y: 1010}, {x: 1330, y: 1010}, clamp((f - tJ) / 44), 120), r: 96};
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 760, z: 0.86}, close: {x: 1090, y: 900, z: 2.0}, two: {x: 1210, y: 900, z: 1.65}, uy: {x: 1330, y: 900, z: 1.95}};
  const cam = camAt(s, f, shots, 'wide');
  const sbl = sceneLines(s).filter((l) => l.o.sb && l.start <= f).pop();
  const mu = clamp((f - tM) / 30);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1a2236'}}>
    <World c={cam} w={2400} h={1400}>
      <Stadium f={f} w={2400} h={1400} fy={760} tod={tod} excite={lonely ? 0 : 0.5} rows={9} seed={8} crowdR={16} empty={lonely}
        board={<Jumbo x={1200} y={330} w={640} h={220} f={f} text={sbl ? sbl.o.sb : lonely ? 'EQUIPOS COMPLETOS' : 'FÚTBOL: PRÓXIMAMENTE'} sub={sbl ? '¡NOTICIA!' : lonely ? 'ARGENTINA: 0 EQUIPOS' : 'DEPORTE 8'} t0={sbl ? sbl.start : s.start} col={sbl ? '#74ACDF' : '#ffb703'} />} />
      <Field w={2400} h={1400} fy={760} tod={tod === 'up' ? 'day' : tod} />
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={760} y={1040} width={880} height={34} rx={10} fill="#a86b3c" stroke={INK} strokeWidth={6} />
        <rect x={760} y={960} width={880} height={26} rx={10} fill="#b97a48" stroke={INK} strokeWidth={6} />
        {[800, 1600].map((x) => <rect key={x} x={x - 12} y={1070} width={24} height={80} fill="#6b4226" stroke={INK} strokeWidth={5} />)}
        <text x={1200} y={1210} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#fff" opacity={0.5}>SUPLENTES</text>
        {lonely && <g transform="translate(880,1060)"><circle r={26} fill="#fff" stroke={INK} strokeWidth={4} /><path d={pent(0, 0, 9)} fill={INK} /></g>}
        {lonely && <Mate x={1260} y={1050} s={0.55} f={f} steam={false} />}
      </svg>
      {Object.keys(pos).map((c, i) => {
        const p = pos[c]; const isA = c === 'AR';
        const base: Expr = isA ? (lonely ? 'sad' : 'happy') : 'calm';
        const still = lonely && isA && amp(c, f) < 0.05;
        return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, base), look: isA ? (uyIn ? 0.8 : 0.2) : -0.8, lookY: lonely && isA && !uyIn ? 0.5 : 0}} f={f + i * 13} ex={{still, acc: isA && !lonely ? [] : ACC[c]}} />;
      })}
      {mateL && f >= mateL.start && <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <Mate x={lerp(1450, 1210, eIO(mu))} y={1010 - Math.sin(mu * Math.PI) * 60} s={0.8} f={f} rot={lerp(10, -15, mu)} /></svg>}
    </World>
    {lonely && <Rain f={f} />}
    {lonely && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 70%, rgba(0,0,0,0) 35%, rgba(5,8,20,.55) 100%)'}} />}
    {join && f >= tJ && f < tJ + 60 && <><Flash f={f} t0={tJ + 30} d={10} col="#74ACDF" /><Word f={f} t0={tJ + 30} text="+ URUGUAY" y={200} size={90} col="#8cc4ee" out={tJ + 90} /></>}
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ REAL FACT cards
type Ic = {n: string; cap?: string; gray?: boolean};
const CUTS: Record<string, {icons: Ic[]; big: string; sub?: string; peeks: [string, Expr][]; flags?: string[]}> = {
  basket: {icons: [{n: 'basketball'}, {n: '1st-place-medal', cap: 'ORO'}], big: 'ORO', sub: 'SEMIFINAL: ARGENTINA › EE. UU.', peeks: [['AR', 'proud'], ['US', 'shock']]},
  volley: {icons: [{n: 'volleyball'}, {n: '3rd-place-medal', cap: 'BRONCE'}], big: '3 – 2', sub: 'ARGENTINA vs BRASIL', peeks: [['AR', 'proud'], ['BR', 'shock']], flags: ['AR', 'BR']},
  hockey: {icons: [{n: 'field-hockey'}, {n: 'trophy', cap: '2002'}, {n: 'trophy', cap: '2010'}, {n: 'trophy', cap: '2026'}], big: '★★★', sub: 'LAS LEONAS', peeks: [['AR', 'proud']]},
  rugby: {icons: [{n: 'rugby-football'}, {n: '3rd-place-medal', cap: '3.º'}], big: '3.º', sub: 'ARGENTINA 34 – 10 FRANCIA', peeks: [['AR', 'proud'], ['FR', 'shock']]},
  clasico: {icons: [{n: 'soccer-ball'}, {n: 'stadium'}], big: 'N.º 1', sub: 'EL CLÁSICO DEL RÍO DE LA PLATA', peeks: [['AR', 'happy'], ['UY', 'happy']], flags: ['UY', 'AR']},
  worldcup: {icons: [{n: 'trophy', cap: '1978'}, {n: 'trophy', cap: '1986'}, {n: 'trophy', cap: '2022'}], big: '×3', sub: '+ FINALISTA EN 2026', peeks: [['AR', 'proud']]},
  copa: {icons: [{n: 'trophy', gray: true, cap: 'COPA AMÉRICA'}], big: '16', sub: 'RÉCORD HISTÓRICO', peeks: [['AR', 'proud']]},
  olympic: {icons: [{n: 'soccer-ball'}, {n: '1st-place-medal', cap: '2004'}, {n: '1st-place-medal', cap: '2008'}], big: '×2', sub: 'ORO OLÍMPICO SEGUIDO', peeks: [['AR', 'proud']]},
  final1930: {icons: [{n: 'stadium'}, {n: 'trophy', cap: '1930'}], big: '4 – 2', sub: 'URUGUAY – ARGENTINA', peeks: [['UY', 'proud'], ['AR', 'smug']], flags: ['UY', 'AR']},
  uruguay: {icons: [{n: 'trophy', cap: '1930'}, {n: 'trophy', cap: '1950'}], big: '×2', sub: '3,5 MILLONES DE HABITANTES', peeks: [['UY', 'proud']]},
};
export const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = Math.max(60, s.end - s.start), p = s.p;
  const C = CUTS[p.img] || CUTS.worldcup;
  const z = 1 + 0.06 * eIO(k / d);
  const n = C.icons.length;
  return <CutFrame k={k} label={p.label} year={p.year} src={p.src}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z}) translate(${-k * 0.04}px,0)`}}>
      <div style={{position: 'absolute', left: 60, top: 200, width: 860, height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34}}>
        {C.icons.map((ic, i) => <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${back((k - 10 - i * 8) / 14)}) translateY(${-Math.abs(Math.sin(k * 0.08 + i)) * 18}px) rotate(${Math.sin(k * 0.05 + i) * 6}deg)`}}>
          <EmoDiv n={ic.n} s={n > 3 ? 170 : 230} style={{filter: ic.gray ? 'grayscale(1) brightness(1.25)' : undefined}} />
          {ic.cap && <div style={{marginTop: 10, padding: '4px 18px', background: INK2, borderRadius: 12, fontFamily: 'Lilita', fontSize: 44, color: '#ffd166', whiteSpace: 'nowrap'}}>{ic.cap}</div>}
        </div>)}
      </div>
      {C.flags && <div style={{position: 'absolute', left: 1000, top: 210, display: 'flex', gap: 30, alignItems: 'center', transform: `scale(${back((k - 30) / 14)})`}}><FlagDot c={C.flags[0]} s={120} /><span style={{fontFamily: 'Lilita', fontSize: 64, color: INK2}}>VS</span><FlagDot c={C.flags[1]} s={120} /></div>}
      <Big x={1240} y={C.flags ? 520 : 420} k={k} t0={34} size={190} color="#c1121f">{C.big}</Big>
      {C.sub && <div style={{position: 'absolute', left: 1240, top: C.flags ? 680 : 600, transform: `translate(-50%,0) scale(${back((k - 50) / 14)})`, padding: '8px 26px', background: '#fffaf0', border: `5px solid ${INK2}`, borderRadius: 16, fontFamily: 'Lilita', fontSize: 42, color: INK2, whiteSpace: 'nowrap'}}>{C.sub}</div>}
    </div>
    {C.peeks.map(([c, e], i) => <Peek key={c} c={c} f={f} k={k - i * 8} x={i === 0 ? 1740 : 200} e={e} />)}
  </CutFrame>;
};

// ================================================================ THE CHOICE
export const ChoiceScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const walk = lw(s, 'walk'), pk = lw(s, 'pickuy'), fl = lw(s, 'flash');
  const tW0 = walk ? walk.start + 10 : 1e9, tW1 = walk ? walk.end + 40 : 1e9, tP = pk ? pk.start + 20 : 1e9;
  const rv = ['ES', 'BR', 'US', 'JP', 'IT', 'FR'];
  const pos: Record<string, Pos> = {};
  rv.forEach((c, i) => { pos[c] = {x: 250 + i * 150 + (i % 2) * 20, y: 960 + (i % 2) * 90, r: 66}; });
  const wu = clamp((f - tW0) / (tW1 - tW0));
  const steps = 7; const st = Math.floor(wu * steps), fr = wu * steps - st;
  const ax = lerp(1160, 1640, wu >= 1 ? 1 : (st + eIO(fr)) / steps);
  pos.AR = {x: f >= tP ? lerp(1640, 1720, eOut((f - tP) / 10)) : ax, y: 1000 - (wu > 0 && wu < 1 ? Math.sin(fr * Math.PI) * 50 : 0), r: 96};
  pos.UY = {x: 1890, y: 1000, r: 96};
  const shots: Record<string, Shot> = {wide: {x: 1250, y: 860, z: 0.84}, flash: {x: 1250, y: 860, z: 0.84}, two: {x: 1770, y: 900, z: 1.6}, rivals: {x: 660, y: 900, z: 1.35}};
  const dyn = (name: string): Shot | null => name === 'walk' ? {x: Math.min(pos.AR.x + 80, 1660), y: 900, z: 1.3} : null;
  const cam = camAt(s, f, shots, 'wide', dyn);
  const after = f >= tP;
  const gifts = ['shallow-pan-of-food|PAELLA', 'party-popper|CARNAVAL', 'hamburger|1 CAMIÓN', 'robot|ROBOT', 'pizza|PIZZA', 'croissant|CROISSANTS'];
  const fk = fl ? f - fl.start : -1; const fOn = fl && f >= fl.start && f < fl.end + 30;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1030'}}>
    <World c={cam} w={2400} h={1400}>
      <Stadium f={f} w={2400} h={1400} fy={760} tod="up" excite={after ? 1 : 0.2} rows={9} seed={41} crowdR={16}
        board={<Jumbo x={1200} y={330} w={640} h={220} f={f} text={after ? '¡ELIGIÓ A URUGUAY!' : 'ARGENTINA ELIGE...'} sub={after ? 'EQUIPO RÍO DE LA PLATA' : '¿QUIÉN SERÁ?'} t0={after ? tP : s.start} col={after ? '#74ACDF' : '#ffb703'} />} />
      <Field w={2400} h={1400} fy={760} tod="day" />
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M1750,0 L2030,0 L2190,1140 L1590,1140 Z`} fill="#fffbe0" opacity={0.18 + 0.04 * Math.sin(f * 0.1)} />
        <ellipse cx={1890} cy={1110} rx={190} ry={40} fill="#fffbe0" opacity={0.25} />
      </svg>
      {Object.keys(pos).sort((a, b) => pos[a].y - pos[b].y).map((c, i) => {
        const p = pos[c];
        if (c === 'AR' || c === 'UY') { const jump = after ? Math.abs(Math.sin((f - tP) * (c === 'AR' ? 0.16 : 0.12))) * (c === 'AR' ? 70 : 40) : 0;
          return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, after ? 'laugh' : c === 'UY' ? 'calm' : 'normal'), look: c === 'AR' ? (wu > 0 ? 1 : -0.6) : -1, lookY: -0.1}} f={f + i * 9} ex={{dy: -jump, rot: c === 'AR' && wu > 0 && wu < 1 ? 8 : 0}} />; }
        return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, after ? 'shock' : 'happy'), look: clamp((pos.AR.x - p.x) / 400, -1, 1)}} f={f + i * 9} ex={{acc: ACC[c], dx: after ? Math.sin(f * 1.2 + i) * 3 : 0}} />;
      })}
      {rv.map((c, i) => !after || f < tP + 30 ? <GiftCard key={c} x={pos[c].x} y={pos[c].y - 110} f={f} t0={s.start + 6 + i * 6} g={gifts[i]} small /> : null)}
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}><Mate x={2000} y={1010} s={0.85} f={f} rot={-10} />{after && <Hearts x={1800} y={880} f={f} n={4} />}</svg>
    </World>
    {fOn && <div style={{position: 'absolute', left: W / 2 - 380, top: 90, width: 760, height: 400, borderRadius: 30, overflow: 'hidden', border: '10px solid #fff', boxShadow: '0 20px 50px rgba(0,0,0,.5)', transform: `scale(${back(fk / 14) * clamp((fl!.end + 30 - f) / 10)}) rotate(-2deg)`, filter: 'sepia(.85) contrast(1.05)'}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#ffb36b,#ffd9a0)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, height: 150, background: '#5aa35e'}} />
      <div style={{position: 'absolute', left: 170, top: 270, width: 420, height: 24, borderRadius: 8, background: '#a86b3c', border: `4px solid ${INK}`}} />
      <div style={{position: 'absolute', left: 0, top: 0, transform: 'scale(0.5)', transformOrigin: '0 0', width: 1520, height: 800}}>
        <Char a={{c: 'AR', x: 620, y: 470, r: 100, e: 'cry', look: 0.8}} f={f} />
        <Char a={{c: 'UY', x: 900, y: 470, r: 100, e: 'happy', look: -0.8}} f={f + 5} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontFamily: 'Lilita', fontSize: 46, color: '#fff', WebkitTextStroke: `3px ${INK}`}}>"TE ELIJO A VOS"</div>
      <div style={{position: 'absolute', right: 16, bottom: 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#fff'}}>RECUERDO</div>
    </div>}
    {after && <><Flash f={f} t0={tP} d={12} col="#74ACDF" /><Word f={f} t0={tP} text="¡ELIJO A URUGUAY!" y={210} size={110} col="#8cc4ee" out={tP + 110} /></>}
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ THE FOOTBALL FINAL
type KF = {t: number; x: number; y: number; who?: string; hold?: number; arc?: number};
const MHOME: Record<string, {x: number; y: number}> = {UY: {x: 560, y: 1020}, AR: {x: 1000, y: 980}, ES: {x: 1400, y: 970}, BR: {x: 1640, y: 1090}, FR: {x: 1960, y: 1010}};
const GL = 250, GR = 2150;
const mcache: Record<number, {kf: KF[]; goals: {t: number; side: number; who: string}[]; save: number; end: number; kick: number; ev: {t: number; type: string}[]}> = {};
const matchPlan = (s: any) => {
  if (mcache[s.start]) return mcache[s.start];
  const ls = sceneLines(s);
  const ev = ls.filter((l) => l.o.mt).map((l) => ({type: l.o.mt as string, t: l.o.mt === 'kick' || l.o.mt === 'end' ? l.start + 20 : Math.round(l.start + (l.end - l.start) * (l.o.at || 0.8)), l}));
  const kf: KF[] = []; const goals: {t: number; side: number; who: string}[] = []; let save = 1e9, end = 1e9, kick = s.start;
  const C = {x: 1200, y: 1040};
  const win: [number, number][] = [];
  for (const e of ev) {
    const t = e.t;
    if (e.type === 'kick') { kick = t; kf.push({t, x: C.x, y: C.y, who: 'ES', hold: 20}); }
    if (e.type === 'goalW') { kf.push({t: t - 110, x: 1300, y: 1000, who: 'ES', hold: 14}, {t: t - 78, x: 1000, y: 1090, who: 'BR', hold: 12, arc: 30}, {t: t - 48, x: 760, y: 1010, who: 'FR', hold: 16, arc: 60}, {t, x: GL - 40, y: 990, arc: 90});
      goals.push({t, side: 0, who: 'FR'}); win.push([t - 110, t + 80]); kf.push({t: t + 80, x: C.x, y: C.y, who: 'AR', hold: 10}); }
    if (e.type === 'goalA') { kf.push({t: t - 130, x: 700, y: 1030, who: 'UY', hold: 12}, {t: t - 100, x: 1050, y: 990, who: 'AR', hold: 4, arc: 40});
      for (let j = 1; j <= 5; j++) kf.push({t: t - 100 + j * 14, x: 1050 + j * 150, y: 990 + (j % 2 ? 50 : -40), who: 'AR', hold: 2});
      kf.push({t, x: GR + 40, y: 980, arc: 70}); goals.push({t, side: 1, who: 'AR'}); win.push([t - 130, t + 90]); kf.push({t: t + 90, x: C.x, y: C.y, who: 'ES', hold: 10}); }
    if (e.type === 'save') { save = t; kf.push({t: t - 60, x: 1400, y: 1010, who: 'BR', hold: 30}, {t, x: 430, y: 980, arc: 50}, {t: t + 30, x: 760, y: 1120, who: 'UY', hold: 10, arc: 160}); win.push([t - 60, t + 40]); }
    if (e.type === 'goalU') { kf.push({t: t - 140, x: 900, y: 1040, who: 'AR', hold: 10}, {t: t - 112, x: 1250, y: 980, who: 'UY', hold: 8, arc: 30}, {t: t - 86, x: 1500, y: 1080, who: 'AR', hold: 8, arc: 30}, {t: t - 60, x: 1760, y: 990, who: 'UY', hold: 22, arc: 40}, {t, x: GR + 40, y: 990, arc: 80});
      goals.push({t, side: 1, who: 'UY'}); win.push([t - 140, t + 1e6]); }
    if (e.type === 'end') end = t;
  }
  // free play between scripted windows: short passes between nearby players
  const order = ['ES', 'BR', 'AR', 'UY', 'FR', 'AR', 'ES', 'UY', 'BR', 'AR'];
  const free: KF[] = [];
  const inWin = (t: number) => win.some(([a, b]) => t >= a - 30 && t <= b + 10);
  let j = 0;
  for (let t = kick + 40; t < s.end; t += 34) {
    if (inWin(t)) continue;
    const c = order[j++ % order.length]; const h = MHOME[c];
    free.push({t, x: h.x + (hash(t) - 0.5) * 300, y: 990 + hash(t * 3) * 120, who: c, hold: 8, arc: 20 + hash(t * 7) * 60});
  }
  const all = [...kf, ...free].sort((a, b) => a.t - b.t);
  return (mcache[s.start] = {kf: all, goals, save, end, kick, ev: ev.map((e) => ({t: e.t, type: e.type}))});
};
export const MatchScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const M = matchPlan(s); const kf = M.kf;
  let i = 0; while (i + 1 < kf.length && kf[i + 1].t <= f) i++;
  const A = kf[i], B = kf[i + 1];
  let ball = {x: A.x, y: A.y, h: 0}; let owner: string | undefined = A.who; let recv: string | undefined;
  if (f < A.t) { ball = {x: 1200, y: 1040, h: 0}; owner = undefined; }
  else if (B) {
    const dep = A.t + (A.hold || 0);
    if (f >= dep) { const u = clamp((f - dep) / Math.max(1, B.t - dep)); ball = {x: lerp(A.x, B.x, u), y: lerp(A.y, B.y, u), h: (B.arc || 0) * 4 * u * (1 - u)}; owner = undefined; recv = B.who; }
    else ball = {x: A.x + Math.sin(f * 0.6) * 6, y: A.y, h: Math.abs(Math.sin(f * 0.3)) * 8};
  }
  const goalAt = (t: number) => M.goals.filter((g) => g.t <= t);
  const sc = [goalAt(f).filter((g) => g.side === 1).length, goalAt(f).filter((g) => g.side === 0).length];
  const lastG = M.goals.filter((g) => g.t <= f).pop();
  const pos: Record<string, Pos> = {};
  Object.entries(MHOME).forEach(([c, h]) => {
    const st = sty(c); const ch = {UY: 0.22, AR: 0.42, ES: 0.38, BR: 0.32, FR: 0.18}[c] as number;
    let x = h.x + (ball.x - h.x) * ch + Math.sin(f * st.sp * 0.7 + st.ph) * 26, y = h.y + (ball.y - h.y) * 0.25;
    if (owner === c) { x = ball.x + (c === 'AR' || c === 'UY' ? -55 : 55); y = ball.y - 10; }
    if (recv === c && B && f >= A.t + (A.hold || 0)) { const u = clamp((f - (A.t + (A.hold || 0))) / Math.max(1, B.t - A.t - (A.hold || 0))); x = lerp(x, B.x + (c === 'AR' || c === 'UY' ? -55 : 55), eOut(u)); y = lerp(y, B.y - 10, eOut(u)); }
    pos[c] = {x, y, r: 74};
  });
  if (Math.abs(f - M.save) < 40) { const u = clamp(1 - Math.abs(f - M.save) / 40); pos.UY = {x: lerp(pos.UY.x, 440, u), y: lerp(pos.UY.y, 980, u), r: 74}; }
  const cel = lastG && f < lastG.t + 80 ? lastG : null;
  const ended = f >= M.end;
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 880, z: 0.82}, rivals: {x: (pos.ES.x + pos.FR.x) / 2, y: 900, z: 1.35}};
  const dyn = (name: string): Shot | null => name === 'ball' ? {x: clamp(ball.x, 820, 1580), y: 930, z: 1.2} : null;
  const cam = camAt(s, f, shots, 'wide', dyn, cel && f - cel.t < 20 ? 6 : 0);
  const minute = Math.min(90, Math.round(clamp((f - M.kick) / Math.max(1, M.end - M.kick)) * 90));
  const net = (side: number) => M.goals.some((g) => g.side === side && f >= g.t && f < g.t + 30) ? Math.sin((f % 30) / 30 * Math.PI) * 30 : 0;
  const Goal: React.FC<{x: number; dir: number; side: number}> = ({x, dir, side}) => <g>
    <path d={`M${x},${780} L${x + dir * 150 + dir * net(side)},${800} L${x + dir * 150 + dir * net(side)},${1060} L${x},${1080}`} fill="#fff" opacity={0.25} stroke="#fff" strokeWidth={3} />
    {Array.from({length: 8}, (_, k) => <line key={k} x1={x} y1={790 + k * 38} x2={x + dir * 150 + dir * net(side)} y2={805 + k * 33} stroke="#fff" strokeWidth={2} opacity={0.5} />)}
    <rect x={x - 8} y={770} width={16} height={320} fill="#fff" stroke={INK} strokeWidth={4} /><rect x={x - 8} y={762} width={dir * 150 + 16} height={14} fill="#fff" stroke={INK} strokeWidth={4} />
  </g>;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1030'}}>
    <World c={cam} w={2400} h={1400}>
      <Stadium f={f} w={2400} h={1400} fy={760} tod="night" excite={cel || ended ? 1 : 0.7} wave={ended ? 1 : 0} rows={9} seed={51} crowdR={16}
        board={<Jumbo x={1200} y={330} w={640} h={220} f={f} text={`${sc[0]} – ${sc[1]}`} sub={`RÍO DE LA PLATA vs EQUIPO MUNDO · ${minute}'`} t0={lastG ? lastG.t : s.start} col="#74ACDF" />} />
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <rect y={760} width={2400} height={640} fill="#2f8a3e" />
        {Array.from({length: 12}, (_, k) => k % 2 ? <rect key={k} x={k * 200} y={760} width={200} height={640} fill="#2a7d38" /> : null)}
        <path d="M150,1120 L2250,1120 L2150,790 L250,790 Z" fill="none" stroke="#fff" strokeWidth={6} opacity={0.75} />
        <line x1={1200} y1={790} x2={1200} y2={1120} stroke="#fff" strokeWidth={6} opacity={0.75} />
        <ellipse cx={1200} cy={955} rx={190} ry={70} fill="none" stroke="#fff" strokeWidth={6} opacity={0.75} />
        <Goal x={GL} dir={-1} side={0} /><Goal x={GR} dir={1} side={1} />
      </svg>
      {Object.keys(pos).sort((a, b) => pos[a].y - pos[b].y).map((c, k) => {
        const p = pos[c]; const mine = c === 'AR' || c === 'UY';
        const scorer = cel && cel.who === c; const happy = ended ? mine : cel ? (cel.side === 1) === mine : false;
        const sad = (ended && !mine) || (cel && (cel.side === 1) !== mine);
        const moving = !ended && !cel;
        const rp = moving ? RunPose(f + k * 9, 0.4 + k * 0.03) : {dy: 0, rot: 0};
        const jump = happy ? Math.abs(Math.sin(f * (0.16 + k * 0.02))) * (scorer ? 110 : 60) : 0;
        const dive = c === 'UY' && Math.abs(f - M.save) < 24 ? -70 * Math.sin(clamp(1 - Math.abs(f - M.save) / 24) * Math.PI / 2) : 0;
        return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, happy ? 'laugh' : sad ? 'sad' : 'angry'), look: clamp((ball.x - p.x) / 200, -1, 1), lookY: -0.1}} f={f + k * 11} ex={{dy: rp.dy * 0.7 - jump, rot: dive || rp.rot * (ball.x > p.x ? 1 : -1) * 0.6, acc: c === 'UY' ? [] : ACC[c]}} />;
      })}
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <ellipse cx={ball.x} cy={ball.y + 32} rx={30} ry={9} fill="#000" opacity={0.25} />
        <Foot x={ball.x} y={ball.y - ball.h} r={30} rot={f * 11} />
        {Math.abs(f - M.save) < 30 && <Shock x={430} y={960} k={f - M.save} />}
        {ended && <Mate x={pos.UY.x + 90} y={pos.UY.y + 30} s={0.8} f={f} />}
      </svg>
    </World>
    {cel && <><Flash f={f} t0={cel.t} d={12} col={cel.side ? '#74ACDF' : '#fff'} /><BigWord f={f} t0={cel.t} text="¡GOOOOL!" y={300} col={cel.side ? '#8cc4ee' : '#ffd166'} /></>}
    {Math.abs(f - M.save) < 50 && f >= M.save && <Word f={f} t0={M.save} text="¡QUÉ ATAJADA!" y={220} size={100} col="#8cc4ee" out={M.save + 50} />}
    {ended && <><Confetti f={f} t0={M.end} n={160} /><Word f={f} t0={M.end + 10} text="¡CAMPEONES!" y={230} size={130} col="#8cc4ee" /></>}
    {!CFG.clean && <div style={{position: 'absolute', left: W / 2, top: 26, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', background: 'rgba(8,12,30,.93)', borderRadius: 14, overflow: 'hidden', boxShadow: '0 10px 24px rgba(0,0,0,.45)', border: '3px solid #74ACDF'}}>
      <div style={{display: 'flex', gap: 4, padding: '8px 12px', background: '#2f7fc1'}}><FlagDot c="AR" s={40} /><FlagDot c="UY" s={40} /></div>
      <div style={{fontFamily: 'Lilita', fontSize: 30, color: '#fff', padding: '0 14px'}}>RÍO DE LA PLATA</div>
      <div style={{fontFamily: 'Lilita', fontSize: 52, color: '#ffd166', padding: '0 16px', background: '#000'}}>{sc[0]} – {sc[1]}</div>
      <div style={{fontFamily: 'Lilita', fontSize: 30, color: '#fff', padding: '0 14px'}}>EQUIPO MUNDO</div>
      <div style={{display: 'flex', gap: 4, padding: '8px 12px', background: '#7a1f2a'}}><FlagDot c="ES" s={40} /><FlagDot c="BR" s={40} /><FlagDot c="FR" s={40} /></div>
      <div style={{fontFamily: 'Lilita', fontSize: 34, color: '#74ACDF', padding: '0 16px'}}>{minute}'</div>
    </div>}
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ PODIUM / CELEBRATION
export const PodiumScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const mateL = LINES.find((l) => l.o.mate && l.spk === 'UY' && l.start >= s.start && l.start < s.end);
  const tM = mateL ? mateL.start + 20 : 1e9;
  const pos: Record<string, Pos> = {AR: {x: 1110, y: 676, r: 100}, UY: {x: 1290, y: 676, r: 100}, ES: {x: 810, y: 856, r: 78}, BR: {x: 1590, y: 906, r: 72}};
  const fans = ['US', 'JP', 'IT', 'FR', 'DE', 'MX'];
  fans.forEach((c, i) => { pos[c] = {x: 420 + i * 312 + (i >= 3 ? 120 : 0) - (i >= 3 ? 0 : 0), y: 1140, r: 56}; });
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 700, z: 0.98}, two: {x: 1200, y: 620, z: 1.6}};
  const cam = camAt(s, f, shots, 'wide');
  const mu = clamp((f - tM) / 24);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1030'}}>
    <World c={cam} w={2400} h={1400}>
      <Stadium f={f} w={2400} h={1400} fy={760} tod="night" excite={1} wave={1} rows={9} seed={13} crowdR={16}
        board={<Jumbo x={1200} y={235} w={560} h={160} f={f} text="CAMPEONES" sub="RÍO DE LA PLATA" t0={s.start} col="#8cc4ee" />} />
      <Field w={2400} h={1400} fy={760} tod="night" />
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: 4}, (_, i) => { const t0 = (i * 47) % 130; const ph = ((k + t0) % 130) / 130; const cx = 300 + i * 600 + hash(i) * 200, cy = 150 + hash(i * 3) * 150; return <g key={i} opacity={ph < 0.7 ? 1 - ph / 0.7 : 0}>{Array.from({length: 14}, (_, j) => { const a = j / 14 * 6.283; const d = eOut(ph / 0.7) * 150; return <circle key={j} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} r={7} fill={['#74ACDF', '#fff', '#ffd166', '#0038A8'][(i + j) % 4]} />; })}</g>; })}
        <rect x={980} y={780} width={440} height={300} fill="#ffd166" stroke={INK} strokeWidth={7} /><text x={1200} y={950} textAnchor="middle" fontFamily="Lilita" fontSize={130} fill={INK}>1</text>
        <rect x={640} y={920} width={340} height={160} fill="#cfd8e3" stroke={INK} strokeWidth={7} /><text x={810} y={1030} textAnchor="middle" fontFamily="Lilita" fontSize={100} fill={INK}>2</text>
        <rect x={1420} y={970} width={340} height={110} fill="#d9a066" stroke={INK} strokeWidth={7} /><text x={1590} y={1050} textAnchor="middle" fontFamily="Lilita" fontSize={84} fill={INK}>3</text>
        <g transform={`translate(1200,${445 + Math.sin(f * 0.09) * 8}) rotate(${Math.sin(f * 0.05) * 4})`}>
          <circle r={130} fill="#ffd166" opacity={0.18 + 0.08 * Math.sin(f * 0.2)} />
          <path d="M-70,-90 H70 Q70,10 0,30 Q-70,10 -70,-90 Z" fill="#ffc300" stroke={INK} strokeWidth={6} />
          <path d="M-70,-70 Q-120,-70 -100,-20 Q-90,0 -55,0 M70,-70 Q120,-70 100,-20 Q90,0 55,0" stroke={INK} strokeWidth={8} fill="none" />
          <rect x={-14} y={30} width={28} height={40} fill="#e0a800" stroke={INK} strokeWidth={5} /><rect x={-50} y={66} width={100} height={26} rx={6} fill="#7a4a1e" stroke={INK} strokeWidth={5} />
          <path d="M-40,-70 Q-30,-20 -10,0" stroke="#fff" strokeWidth={8} opacity={0.6} fill="none" />
        </g>
      </svg>
      {Object.entries(pos).map(([c, p], i) => {
        const hero = c === 'AR' || c === 'UY';
        const jump = hero ? Math.max(0, Math.sin(f * (c === 'AR' ? 0.15 : 0.1) + i)) * (c === 'AR' ? 50 : 26) : fans.includes(c) ? Math.abs(Math.sin(f * sty(c).sp * 1.4 + i)) * 30 : 0;
        return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, hero ? 'laugh' : c === 'ES' || c === 'BR' ? 'sad' : 'happy'), look: hero ? (c === 'AR' ? 0.6 : -0.6) : (p.x < 1200 ? 1 : -1), lookY: hero ? -0.4 : -0.2}} f={f + i * 11} ex={{dy: -jump, acc: hero ? [] : ACC[c]}} />;
      })}
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <Mate x={lerp(1395, 1200, eIO(mu))} y={lerp(720, 640, eIO(mu)) - Math.sin(mu * Math.PI) * 50} s={0.8} f={f} rot={lerp(-10, 0, mu)} />
        {mu >= 1 && <Hearts x={1200} y={560} f={f} n={4} />}
      </svg>
    </World>
    <Confetti f={f} t0={s.start} n={170} />
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ QUESTION (~3 s)
export const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const row = ['BR', 'ES', 'AR', 'UY', 'US', 'FR'];
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #8cc4ee, #1d4f8f)'}}>
    <SpeedLines f={f} s={0.5} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', transform: `scale(${back(k / 10)})`, fontFamily: 'Lilita', fontSize: 120, lineHeight: 1.05, color: '#fff', WebkitTextStroke: `5px ${INK}`, textShadow: `0 10px 0 ${INK}`}}>¿Y TÚ A QUIÉN<br /><span style={{color: '#ffd166'}}>ELEGIRÍAS PRIMERO?</span></div>
    {row.map((c, i) => { const hero = c === 'AR' || c === 'UY'; const x = 260 + i * 280; return <React.Fragment key={c}>
      <Char a={{c, x, y: lerp(1300, hero ? 790 : 830, eOut((k - i * 3) / (12 + i * 2))), r: hero ? 120 : 96, e: hero ? 'laugh' : 'happy', look: (2.5 - i) * 0.3, lookY: -0.4}} f={f + i * 13} ex={{acc: ACC[c]}} />
      <div style={{position: 'absolute', left: x, top: 960, transform: `translate(-50%,0) scale(${back((k - 8 - i * 3) / 10)})`, fontFamily: 'Lilita', fontSize: 44, color: '#fff', WebkitTextStroke: `3px ${INK}`, whiteSpace: 'nowrap'}}>{UP(c)}</div>
    </React.Fragment>; })}
  </AbsoluteFill>;
};
