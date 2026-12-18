// "Nadie fue a la boda de Colombia... excepto UN país" v2 - Nation Games style: illustrated 2D plates + countryballs + HUDs
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {Ball, Expr, FlagDot, INK} from './BodaChars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, NAME, ACC, LINES, SCENES, WINS, lineAt, amp, linesIn, Char, Bubble, Narration, Shout, CTA, sty, Rain, Confetti, Petals, Cafe, Line} from './BodaCore';
import {CallPanel} from './BodaChurch';
import {CutScene, Msgs} from './BodaCO';

const fh = delayRender('boda-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

export const BODA_FRAMES = TL.total as number;
const XF = 14;
export const CLEAN = {v: false};
type Cam = {x: number; y: number; z: number};
type Act = {c: string; x: number; y: number; r: number; e: Expr; look?: number; lookY?: number; rot?: number; sx?: number; sy?: number; dy?: number; acc?: string[]; wet?: number; vis?: boolean; still?: boolean};

// ---------------------------------------------------------------- helpers
const sceneLines = (s: any) => linesIn(s);
const curLine = (s: any, f: number): Line | null => { let L: Line | null = null; for (const l of sceneLines(s)) if (l.start <= f) L = l; return L; };
const coExpr = (s: any, f: number, def: Expr): Expr => { let e: Expr = def; for (const l of sceneLines(s)) if (l.start <= f && l.spk === 'CO' && l.o.e) e = l.o.e; return e; };
const talking = (c: string, f: number) => amp(c, f) > 0.04;
const toScreen = (cam: Cam, x: number, y: number) => ({x: (x - cam.x) * cam.z + W / 2, y: (y - cam.y) * cam.z + H / 2});
const clampCam = (c: Cam): Cam => { const z = Math.max(1, c.z); const hw = W / 2 / z, hh = H / 2 / z; return {z, x: clamp(c.x, hw, W - hw), y: clamp(c.y, hh, H - hh)}; };
// enter animation: style roll|drop|pop|slide ; returns offsets in plate space
const enter = (style: string, k: number, d: number, dur = 26, from = -1) => {
  const u = clamp((k - d) / dur);
  if (k < d) return {vis: false, dx: 0, dy: 0, rot: 0, sx: 1, sy: 1};
  if (style === 'roll') return {vis: true, dx: (1 - eOut(u)) * 900 * from, dy: -Math.abs(Math.sin(u * Math.PI * 3)) * 60 * (1 - u), rot: (1 - eOut(u)) * 540 * -from, sx: 1, sy: 1};
  if (style === 'drop') { const land = u >= 1 ? clamp((k - d - dur) / 12) : 0; const sq = u >= 1 ? Math.sin(land * Math.PI) * 0.22 : 0; return {vis: true, dx: 0, dy: -(1 - eIO(u)) * 900, rot: 0, sx: 1 + sq, sy: 1 - sq}; }
  if (style === 'pop') return {vis: true, dx: 0, dy: (1 - back(u)) * 260, rot: 0, sx: 1, sy: 1};
  return {vis: true, dx: (1 - eOut(u)) * 1100 * from, dy: 0, rot: (1 - eOut(u)) * 12 * from, sx: 1, sy: 1};
};
const bgOf: Record<string, string> = {open: 'street', cafe: 'coffee', church: 'church', flowers: 'flowers', band: 'band', kitchen: 'kitchen', invites: 'street', calls: 'dressing', msgs: 'dressing',
  lonely: 'church', reception: 'reception', rainout: 'rainchurch', run: 'rainstreet', door: 'church', surprise: 'church', vows: 'altar', fiesta: 'plaza', question: 'plaza'};
const grade: Record<string, string> = {lonely: 'saturate(0.55) brightness(0.72) contrast(1.05)', reception: 'saturate(0.6) brightness(0.7)', rainout: 'brightness(0.85)', run: 'brightness(0.95)', door: 'saturate(0.6) brightness(0.68)',
  invites: 'saturate(1.1) brightness(1.05)', question: 'blur(6px) brightness(0.55)', msgs: 'blur(7px) brightness(0.6) saturate(0.8)', open: 'saturate(1.05)'};

// ---------------------------------------------------------------- ambient FX (plate space)
const Motes: React.FC<{f: number; n?: number; col?: string}> = ({f, n = 26, col = '#fff3c4'}) => <g>{Array.from({length: n}, (_, i) => { const x = (hash(i * 3) * W + f * (0.3 + hash(i) * 0.5) + Math.sin(f * 0.02 + i) * 20) % W; const y = (hash(i * 7) * H * 0.8 + Math.sin(f * 0.013 + i * 2) * 40); return <circle key={i} cx={x} cy={y} r={2 + hash(i * 5) * 3.5} fill={col} opacity={0.25 + 0.35 * Math.abs(Math.sin(f * 0.04 + i))} />; })}</g>;
const SunRays: React.FC<{f: number; x: number; y: number; op?: number}> = ({f, x, y, op = 0.18}) => <g style={{mixBlendMode: 'screen'} as any}>{Array.from({length: 9}, (_, i) => { const a = -0.3 + i * 0.16 + Math.sin(f * 0.01 + i) * 0.02; return <path key={i} d={`M${x},${y} L${x + Math.cos(a + 1.2) * 2600},${y + Math.sin(a + 1.2) * 2600} L${x + Math.cos(a + 1.26) * 2600},${y + Math.sin(a + 1.26) * 2600} Z`} fill="#fff1b8" opacity={op * (0.5 + 0.5 * Math.sin(f * 0.03 + i * 1.7))} />; })}</g>;
const Birds: React.FC<{f: number; k: number; n: number}> = ({f, k, n}) => <g>{Array.from({length: n}, (_, i) => {
  const d = i * 9; const u = (k - d) / 150; if (u < 0 || u > 1.2) return null;
  const sx = 960 + (hash(i) - 0.5) * 300, sy = 820; const ang = (hash(i * 3) - 0.5) * 2.6 - Math.PI / 2; const dist = eOut(u) * 1500;
  const x = sx + Math.cos(ang) * dist + Math.sin(f * 0.1 + i) * 20, y = sy + Math.sin(ang) * dist * 0.75; const fl = Math.sin(f * 0.6 + i) * 18;
  const cols = ['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#ff8fab', '#f77f00'];
  return <g key={i} transform={`translate(${x},${y}) scale(${1 - u * 0.4})`}>
    <ellipse rx={26} ry={16} fill={cols[i % 6]} stroke={INK} strokeWidth={4} /><circle cx={22} cy={-10} r={12} fill={cols[i % 6]} stroke={INK} strokeWidth={4} /><circle cx={26} cy={-12} r={3} fill={INK} /><path d="M33,-10 l12,4 l-12,4 Z" fill="#f4a261" stroke={INK} strokeWidth={2} />
    <path d={`M-6,-6 q-10,${-30 - fl} -34,${-26 - fl}`} fill={cols[(i + 2) % 6]} stroke={INK} strokeWidth={4} />
    <g transform="translate(-6,22) rotate(-8)"><rect x={-20} y={-12} width={40} height={26} rx={3} fill="#fffdf6" stroke={INK} strokeWidth={3} /><path d="M-20,-12 L0,4 L20,-12" fill="none" stroke={INK} strokeWidth={2.5} /><circle cx={0} cy={4} r={5} fill="#c1121f" /></g>
  </g>; })}</g>;
const Steam: React.FC<{f: number; pts: [number, number][]}> = ({f, pts}) => <g>{pts.map(([x, y], j) => [0, 1].map((i) => { const ph = ((f * 0.8 + i * 45 + j * 23) % 90) / 90; return <path key={j + '-' + i} d={`M${x + i * 18},${y - ph * 90} q-14,-22 0,-44 q14,-22 0,-44`} stroke="#ffffff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={(1 - ph) * 0.6} />; }))}</g>;
const Notes: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => <g>{Array.from({length: 6}, (_, i) => { const ph = ((f + i * 25) % 150) / 150; return <text key={i} x={x + (i - 3) * 60 + Math.sin(f * 0.05 + i) * 30} y={y - ph * 300} fontSize={54} fontFamily="Lilita" fill={['#ffd166', '#ff8fab', '#06d6a0'][i % 3]} stroke={INK} strokeWidth={3} paintOrder="stroke" opacity={Math.sin(ph * Math.PI)}>{i % 2 ? '♪' : '♫'}</text>; })}</g>;
const Twinkle: React.FC<{f: number; pts: [number, number][]; col?: string}> = ({f, pts, col = '#fff6c2'}) => <g>{pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10 + 4 * Math.sin(f * 0.15 + i)} fill={col} opacity={0.25 + 0.3 * Math.abs(Math.sin(f * 0.09 + i * 1.3))} />)}</g>;
const Fireworks: React.FC<{f: number; seed?: number}> = ({f, seed = 0}) => <g>{Array.from({length: 4}, (_, j) => { const per = 150 + j * 23; const k = (f + j * 61 + seed * 37) % per; const cx = 300 + hash(j * 7 + Math.floor((f + j * 61) / per) * 3 + seed) * 1320, cy = 120 + hash(j * 11 + Math.floor((f + j * 61) / per)) * 220; const u = k / 70; if (u > 1) return null; const col = ['#ffd166', '#ff4d6d', '#06d6a0', '#4cc9f0'][j]; return <g key={j}>{Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 2; return <circle key={i} cx={cx + Math.cos(a) * eOut(u) * 130} cy={cy + Math.sin(a) * eOut(u) * 130 + u * u * 40} r={6 * (1 - u) + 1} fill={col} opacity={1 - u} />; })}</g>; })}</g>;
const Hearts: React.FC<{f: number; x: number; y: number; n?: number}> = ({f, x, y, n = 6}) => <g>{Array.from({length: n}, (_, i) => { const ph = ((f * 0.8 + i * 23) % 120) / 120; const hx = x + (i - n / 2) * 40 + Math.sin(f * 0.06 + i) * 20, hy = y - ph * 260; return <path key={i} d={`M${hx},${hy} c-12,-14 -30,-2 -18,14 l18,16 l18,-16 c12,-16 -6,-28 -18,-14 Z`} fill="#ff4d6d" stroke={INK} strokeWidth={3} opacity={Math.sin(ph * Math.PI)} />; })}</g>;
const Tears: React.FC<{f: number; x: number; y: number; r: number}> = ({f, x, y, r}) => <g>{[-1, 1].map((s) => [0, 1, 2].map((i) => { const ph = ((f + i * 14 + (s > 0 ? 7 : 0)) % 42) / 42; return <ellipse key={s + '' + i} cx={x + s * r * 0.55 + s * ph * r * 0.35} cy={y - r * 0.05 + ph * r * 0.9} rx={r * 0.06} ry={r * 0.09} fill="#7cc6ff" stroke={INK} strokeWidth={2} opacity={1 - ph} />; }))}</g>;
const Lightning = (f: number, s: any) => { const ph = (f - s.start) % 230; return ph < 5 ? 0.85 : ph > 9 && ph < 13 ? 0.5 : 0; };

// ---------------------------------------------------------------- props drawn over plates
const Banner: React.FC<{f: number; open: number; x: number; y: number}> = ({f, open, x, y}) => {
  const w = 40 + open * 1080;
  return <g transform={`translate(${x},${y}) rotate(${Math.sin(f * 0.05) * 1.2})`}>
    <rect x={-w / 2} y={-70} width={w} height={140} rx={10} fill="#fffdf6" stroke={INK} strokeWidth={6} />
    {open > 0.85 && <text x={0} y={22} textAnchor="middle" fontFamily="Lilita" fontSize={58} fill="#c1121f" stroke={INK} strokeWidth={3} paintOrder="stroke" opacity={clamp((open - 0.85) / 0.15)}>¡FELICIDADES, COLOMBIA Y CAFÉ!</text>}
    {[-1, 1].map((s) => <g key={s} transform={`translate(${(s * w) / 2},0)`}><rect x={-22} y={-86} width={44} height={172} rx={20} fill="#e9c46a" stroke={INK} strokeWidth={5} /></g>)}
    {open > 0.85 && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-w / 2 + 70 + i * ((w - 140) / 5)} cy={-48} r={9} fill={['#FCD116', '#003893', '#CE1126', '#00247D', '#ffd166', '#06d6a0'][i]} />)}
  </g>;
};
const RolledBanner: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = -20}) => <g transform={`translate(${x},${y}) rotate(${rot})`}><rect x={-130} y={-26} width={260} height={52} rx={24} fill="#fffdf6" stroke={INK} strokeWidth={5} /><path d="M-90,-26 V26 M-30,-26 V26 M30,-26 V26 M90,-26 V26" stroke="#e9c46a" strokeWidth={4} /><ellipse cx={130} cy={0} rx={12} ry={26} fill="#e9c46a" stroke={INK} strokeWidth={4} /></g>;
const Splash: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => <g>{[0, 1, 2].map((i) => { const ph = ((f + i * 6) % 18) / 18; return <ellipse key={i} cx={x - 40 - ph * 120} cy={y} rx={20 + ph * 60} ry={6 + ph * 10} fill="none" stroke="#cfe3ff" strokeWidth={4} opacity={1 - ph} />; })}</g>;

// ---------------------------------------------------------------- HUDs
const mins = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const fmt = (v: number) => `${Math.floor(v / 60) % 24}:${String(Math.floor(v % 60)).padStart(2, '0')}`;
const clockAt = (f: number) => {
  let cur: any = null, prev: any = null;
  for (const s of SCENES) if (s.p.clock && s.start <= f) { if (cur && cur.p.clock !== s.p.clock) prev = cur; cur = s; }
  if (!cur) return {m: 360, flash: 0};
  let first = cur; for (const s of SCENES) if (s.p.clock === cur.p.clock) { first = s; break; }
  if (!prev) return {m: mins(cur.p.clock), flash: 0};
  const u = eIO((f - first.start) / 40);
  return {m: lerp(mins(prev.p.clock), mins(cur.p.clock), u), flash: clamp(1 - (f - first.start) / 50)};
};
const msgsS = SCENES.find((s) => s.type === 'msgs');
const surpriseS = SCENES.find((s) => s.type === 'surprise');
const invites2 = SCENES.find((s) => s.p.rsvp);
const confirmedAt = (f: number) => {
  if (invites2 && f < invites2.start) return 0;
  if (invites2 && f < invites2.start + 200) return Math.round(eIO((f - invites2.start - 20) / 170) * 195);
  let n = 195;
  for (const w of WINS) if (f >= w.a + 70) n -= 1;
  if (msgsS && f >= msgsS.start) { const u = eIO((f - msgsS.start - 40) / 300); n -= Math.round(u * 185); }
  return Math.max(0, n);
};
const guestsAt = (f: number) => surpriseS && f >= surpriseS.start ? Math.min(195, Math.round(eOut((f - surpriseS.start) / 120) * 195)) : 0;
const LED: React.FC<{f: number; s: any}> = ({f, s}) => {
  const guests = surpriseS && f >= surpriseS.start - 1;
  const v = guests ? guestsAt(f) : confirmedAt(f);
  const prev = guests ? guestsAt(f - 6) : confirmedAt(f - 6);
  const hit = v !== prev ? 1 : 0;
  const col = guests ? '#3ddc84' : v > 100 ? '#ffd23f' : v > 0 ? '#ff8c42' : '#ff3b3b';
  const label = guests ? 'INVITADOS EN LA IGLESIA' : 'INVITADOS CONFIRMADOS';
  return <div style={{position: 'absolute', right: 28, top: 24, width: 380, padding: '10px 16px 10px', borderRadius: 16, background: 'linear-gradient(180deg,#1a1a1f,#0c0c10)', border: `5px solid ${INK}`, boxShadow: '0 10px 0 rgba(0,0,0,.35), inset 0 0 20px rgba(0,0,0,.9)', transform: `scale(${1 + hit * 0.05})`, transformOrigin: 'right top'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 17, letterSpacing: 1.5, color: '#bbb'}}><div style={{width: 10, height: 10, borderRadius: 5, background: (f % 40) < 20 ? col : '#333'}} />{label}</div>
    <div style={{position: 'relative', height: 82, marginTop: 2, fontFamily: 'Lilita', fontSize: 84, lineHeight: '84px', textAlign: 'right', letterSpacing: 6}}>
      <div style={{position: 'absolute', right: 70, color: 'rgba(255,255,255,.06)'}}>888</div>
      <div style={{position: 'absolute', right: 70, color: col, textShadow: `0 0 18px ${col}, 0 0 4px ${col}`}}>{v}</div>
      <div style={{position: 'absolute', right: 0, bottom: 6, fontSize: 30, color: '#777'}}>/195</div>
    </div>
  </div>;
};
const Clock: React.FC<{f: number}> = ({f}) => {
  const {m, flash} = clockAt(f); const late = m >= 17 * 60 && m < 18 * 60;
  const ang = (m % 720) / 720 * 360, mang = (m % 60) / 60 * 360;
  return <div style={{position: 'absolute', left: 28, top: 24, display: 'flex', alignItems: 'center', gap: 14, padding: '8px 22px 8px 10px', borderRadius: 18, background: '#fffdf6', border: `5px solid ${INK}`, boxShadow: '0 8px 0 rgba(27,20,48,.45)', transform: `scale(${1 + flash * 0.12}) rotate(${flash * -3}deg)`, transformOrigin: 'left top'}}>
    <svg width={72} height={72} viewBox="-40 -40 80 80"><circle r={34} fill="#fff" stroke={INK} strokeWidth={5} />{Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-28} x2={0} y2={-23} stroke={INK} strokeWidth={3} transform={`rotate(${i * 30})`} />)}<line x1={0} y1={0} x2={0} y2={-16} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${ang})`} /><line x1={0} y1={0} x2={0} y2={-25} stroke="#c1121f" strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${mang})`} /><circle r={4} fill={INK} /></svg>
    <div><div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 16, letterSpacing: 2, color: '#c1121f'}}>BODA 💍 17:00</div><div style={{fontFamily: 'Lilita', fontSize: 48, lineHeight: 1, color: late ? '#c1121f' : INK}}>{fmt(m)}</div></div>
  </div>;
};
// spiral notepad checklist
const PREP = ['Iglesia', 'Flores', 'Música', 'Comida', 'Invitaciones'];
const CALLERS = ['MX', 'AR', 'ES', 'BR', 'PE', 'EC', 'CL', 'US', 'JP', 'VE'];
const Notepad: React.FC<{f: number; s: any; x: number; y: number; mode: 'prep' | 'rsvp'; scale?: number}> = ({f, s, x, y, mode, scale = 1}) => {
  const k = f - s.start;
  const inU = back(clamp((k - 4) / 16));
  const rows = mode === 'prep' ? PREP.map((t, i) => {
    const done = s.p.check !== undefined && (i < s.p.check || (i === s.p.check && k > 40));
    const pop = i === s.p.check ? clamp((k - 40) / 10) : 1;
    return {t, mark: done ? '✔' : '', col: '#2a9d8f', pop, strike: false};
  }) : CALLERS.map((c) => {
    const w = WINS.find((w) => w.c === c); const gone = w && f >= w.a + 70; const pop = w ? clamp((f - w.a - 70) / 10) : 0;
    return {t: NAME[c], c, mark: gone ? '✘' : '✔', col: gone ? '#c1121f' : '#2a9d8f', pop: gone ? pop : 1, strike: !!gone};
  });
  return <div style={{position: 'absolute', left: x, top: y, width: 300, transform: `scale(${inU * scale}) rotate(-3deg)`, transformOrigin: 'left top'}}>
    <div style={{position: 'absolute', left: 20, right: 20, top: -16, height: 30, display: 'flex', justifyContent: 'space-between'}}>{Array.from({length: 8}, (_, i) => <div key={i} style={{width: 14, height: 30, borderRadius: 7, border: `4px solid ${INK}`, background: '#ccc'}} />)}</div>
    <div style={{background: '#fffbe8', border: `5px solid ${INK}`, borderRadius: 14, padding: '20px 18px 12px 46px', boxShadow: '0 10px 0 rgba(27,20,48,.4)', backgroundImage: 'linear-gradient(90deg, transparent 34px, rgba(220,60,60,.45) 34px 37px, transparent 37px), repeating-linear-gradient(180deg, transparent 0 37px, rgba(80,120,200,.22) 37px 39px)'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 28, color: '#c1121f', marginBottom: 4}}>{mode === 'prep' ? 'LISTA DE LA BODA' : 'RSVP · ¿VIENEN?'}</div>
      {rows.map((r: any, i) => <div key={i} style={{display: 'flex', alignItems: 'center', gap: 8, height: mode === 'prep' ? 39 : 33, fontFamily: 'Fredoka', fontWeight: 700, fontSize: mode === 'prep' ? 27 : 23, color: INK}}>
        {r.c && <FlagDot c={r.c} s={24} />}
        <span style={{position: 'relative'}}>{r.t}{r.strike && <span style={{position: 'absolute', left: -4, top: '52%', height: 4, width: `${r.pop * 110}%`, background: '#c1121f', borderRadius: 2}} />}</span>
        <span style={{marginLeft: 'auto', fontFamily: 'Lilita', fontSize: 30, color: r.col, display: 'inline-block', transform: `scale(${r.mark ? 0.6 + 0.4 * back(r.pop) : 0})`}}>{r.mark}</span>
      </div>)}
    </div>
  </div>;
};
const TagChip: React.FC<{k: number; txt: string; col?: string}> = ({k, txt, col = '#c1121f'}) => <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', opacity: clamp((150 - k) / 15)}}>
  <div style={{padding: '10px 30px', borderRadius: 18, background: '#fffdf6', border: `5px solid ${INK}`, fontFamily: 'Lilita', fontSize: 50, color: col, boxShadow: '0 8px 0 rgba(0,0,0,.3)', transform: `scale(${back(k / 14)}) rotate(-2deg)`}}>{txt}</div></div>;

// ---------------------------------------------------------------- cast per scene (plate coords)
const CROWD: string[] = TL.crowd;
const PEW: [number, number, number][] = [ // rows back->front : x, y, r
  [430, 548, 46], [560, 548, 46], [690, 548, 46], [1230, 548, 46], [1360, 548, 46], [1490, 548, 46],
  [330, 575, 56], [480, 575, 56], [630, 575, 56], [770, 575, 52], [1150, 575, 52], [1290, 575, 56], [1440, 575, 56], [1590, 575, 56],
  [210, 605, 68], [380, 605, 68], [550, 605, 68], [1380, 605, 68], [1550, 605, 68], [1720, 605, 68], [1210, 605, 66],
];
const crowdPos = (c: string) => PEW[CROWD.indexOf(c)] || [960, 600, 50];
type Spec = {acts: Act[]; cafe?: {x: number; y: number; s: number; e?: Expr; love?: number; dy?: number}; base: Cam};
const castOf = (s: any, f: number): Spec => {
  const k = f - s.start; const t = s.type;
  const L = curLine(s, f);
  const coT = talking('CO', f);
  const e = (d: Expr) => coExpr(s, f, d);
  const hop = (per: number, h: number, ph = 0) => { const q = (k + ph) % per; return q < 18 ? -Math.sin((q / 18) * Math.PI) * h : 0; };
  if (t === 'open') {
    const en = enter('roll', k, 50, 34, 1);
    const shout = L && L.spk === 'CO' ? hop(26, 90) : 0;
    return {acts: [{c: 'CO', x: 960 + en.dx, y: 850 + en.dy + shout, r: 120, e: k < 90 ? 'shock' : e('laugh'), rot: en.rot, vis: en.vis, look: 0}], base: {x: 960, y: lerp(560, 640, eIO(k / 300)), z: lerp(1.0, 1.15, eIO(k / 400))}};
  }
  if (t === 'cafe') {
    const en = enter('slide', k, 4, 24, -1);
    return {acts: [{c: 'CO', x: 720 + en.dx, y: 870 + hop(70, 40), r: 115, e: e('happy'), look: 1, vis: en.vis}], cafe: {x: 1180, y: 930, s: 0.9, e: 'happy', love: 1, dy: enter('drop', k, 30, 22).dy}, base: {x: 960, y: 600, z: 1.06 + 0.05 * eIO(k / 600)}};
  }
  if (t === 'church') {
    const x = lerp(700, 1150, eIO(k / 300));
    return {acts: [{c: 'CO', x, y: 850 + hop(40, 50), r: 105, e: e('proud'), look: 1}], base: {x: 960, y: 620, z: 1.08}};
  }
  if (t === 'flowers') return {acts: [{c: 'CO', x: lerp(1500, 960, eOut(k / 40)), y: 840 + hop(46, 55), r: 110, e: e('laugh'), rot: (1 - eOut(k / 40)) * -200, look: -0.5, acc: ['veil', 'flower']}], base: {x: 960, y: 620, z: 1.05 + 0.06 * eIO(k / 400)}};
  if (t === 'band') return {acts: [{c: 'CO', x: 1250 + Math.sin(f * 0.1) * 40, y: 870 + hop(22, 45), r: 108, e: e('laugh'), rot: Math.sin(f * 0.2) * 10, look: -1}], base: {x: 1000, y: 630, z: 1.08}};
  if (t === 'kitchen') return {acts: [{c: 'CO', x: lerp(1650, 1380, eOut(k / 30)), y: 840 + hop(60, 40), r: 110, e: e('proud'), look: -1}], base: {x: 980, y: 620, z: 1.08 + 0.05 * eIO(k / 500)}};
  if (t === 'invites') return {acts: [{c: 'CO', x: 960, y: 850 + (s.p.rsvp ? hop(30, 70) : hop(55, 40)), r: 115, e: e('laugh'), lookY: -0.6}], base: {x: 960, y: s.p.rsvp ? 640 : 600, z: s.p.rsvp ? 1.12 : 1.0 + 0.08 * eIO(k / 300)}};
  if (t === 'calls') return {acts: [{c: 'CO', x: 520, y: 880 + (coT ? hop(30, 20) : 0), r: 125, e: e(s.p.clock >= '14' ? 'sad' : 'normal'), look: 1}], base: {x: 960, y: 540, z: 1.0}};
  if (t === 'lonely') return {acts: [{c: 'CO', x: 890, y: 900, r: 110, e: e('sad'), look: 0.6, lookY: 0.3}], cafe: {x: 1120, y: 970, s: 0.62, e: 'sad'}, base: {x: 960, y: lerp(760, 560, eIO(k / 500)), z: lerp(1.6, 1.0, eIO(k / 500))}};
  if (t === 'reception') return {acts: [{c: 'CO', x: 760, y: 880, r: 112, e: e('cry'), look: 1}], base: {x: lerp(900, 1100, eIO(k / 600)), y: 600, z: lerp(1.05, 1.22, eIO(k / 600))}};
  if (t === 'rainout') return {acts: [{c: 'CO', x: 990, y: 860, r: 92, e: e('cry'), wet: 1, lookY: -0.4}], base: {x: 980, y: lerp(560, 660, eIO(k / 400)), z: lerp(1.0, 1.3, eIO(k / 450))}};
  if (t === 'run') {
    const camx = lerp(700, 1220, k / Math.max(1, s.end - s.start));
    return {acts: [{c: 'VE', x: camx - 220 + (k % 2), y: 800 + hop(14, 50), r: 100, e: 'scared', rot: 12 + Math.sin(f * 0.5) * 6, wet: 1, look: 1}], base: {x: camx, y: 600, z: 1.25}};
  }
  if (t === 'door') {
    const ban = !!s.p.banner; const bk = s.p.x_bang || 120;
    const en = ban ? {vis: true, dx: 0, dy: 0, rot: 0, sx: 1, sy: 1} : enter('drop', k, bk + 30, 22);
    const jumpIn = ban ? 0 : (k >= bk + 30 && k < bk + 52 ? -Math.sin(((k - bk - 30) / 22) * Math.PI) * 300 : 0);
    const veX = ban ? 1110 : lerp(960, 1140, clamp((k - bk - 30) / 22)), veY = ban ? 920 : lerp(1300, 930, eOut((k - bk - 30) / 22));
    return {acts: [{c: 'CO', x: 820, y: ban ? 880 : 780, r: ban ? 105 : 82, e: e(k < bk && !ban ? 'sad' : 'shock'), look: ban ? 0.8 : 0, lookY: 0.4}, {c: 'VE', x: veX, y: veY + jumpIn, r: 112, e: ban ? 'smug' : 'happy', vis: ban || k >= bk + 30, look: -1, rot: en.rot}], base: ban ? {x: 980, y: 640, z: 1.15} : {x: 960, y: lerp(600, 640, eIO(k / 300)), z: lerp(1.25, 1.05, eIO((k - bk) / 40))}};
  }
  if (t === 'surprise') {
    const acts: Act[] = CROWD.map((c, i) => {
      const [x, y, r] = crowdPos(c);
      const d = 4 + i * 3; const u = clamp((k - d) / 14);
      const popL = LINES.find((l) => l.spk === c && l.o.pop && l.start >= s.start && l.start < s.end);
      const pj = popL && f >= popL.start && f < popL.end ? Math.abs(Math.sin((f - popL.start) * 0.18)) * -r * 0.7 : 0;
      return {c, x, y: y + (1 - back(u)) * r * 2.2 + pj + hop(36 + (i % 5) * 7, r * 0.35, i * 9), r, e: k < 90 ? 'laugh' : (popL && f >= popL.start ? 'laugh' : 'happy'), look: x < 960 ? 0.7 : -0.7, vis: k >= d} as Act;
    });
    acts.push({c: 'CO', x: 860, y: 900 + hop(50, 30), r: 104, e: e(k < 30 ? 'shock' : 'laugh'), look: 0}, {c: 'VE', x: 1080, y: 930 + hop(40, 40, 11), r: 100, e: 'laugh', look: -1});
    return {acts, cafe: {x: 680, y: 980, s: 0.52, e: 'happy', love: 1}, base: {x: 960, y: 600, z: 1.0}};
  }
  if (t === 'vows') return {acts: [{c: 'CO', x: 800, y: 860, r: 106, e: e('happy'), look: 1}, {c: 'VE', x: 420, y: 960, r: 92, e: 'cry', look: 1}], cafe: {x: 1140, y: 920, s: 0.78, e: 'happy', love: k > 200 ? 1 : 0}, base: {x: 960, y: lerp(620, 560, eIO(k / 400)), z: lerp(1.25, 1.08, eIO(k / 400))}};
  if (t === 'fiesta' || t === 'question') {
    const front = ['MX', 'AR', 'CO', 'VE', 'BR'], back2 = ['PE', 'EC', 'ES', 'CL', 'US', 'JP', 'CU', 'DO', 'IT'];
    const acts: Act[] = [];
    back2.forEach((c, i) => acts.push({c, x: 180 + i * 195, y: 780 + Math.abs(Math.sin(f * 0.13 + i)) * -40, r: 64, e: 'laugh', rot: Math.sin(f * 0.11 + i) * 14, look: i < 4 ? 1 : -1}));
    front.forEach((c, i) => acts.push({c, x: 320 + i * 320, y: 900 + Math.abs(Math.sin(f * (c === 'BR' ? 0.2 : 0.14) + i * 1.3)) * -55, r: c === 'CO' ? 108 : 92, e: c === 'CO' ? e('laugh') : 'laugh', rot: Math.sin(f * 0.12 + i * 2) * 16, look: i < 2 ? 1 : -1}));
    return {acts, cafe: {x: 1640, y: 990, s: 0.48, e: 'happy', love: 1, dy: Math.abs(Math.sin(f * 0.15)) * -30}, base: {x: 960, y: 560, z: 1.04}};
  }
  return {acts: [], base: {x: 960, y: 540, z: 1}};
};
// speaker -> plate position for camera focus & bubbles
const posOf = (spec: Spec, c: string) => { const a = spec.acts.find((a) => a.c === c && a.vis !== false); return a ? {x: a.x, y: a.y - a.r, r: a.r} : null; };
const camAt = (s: any, f: number): Cam => {
  const spec = castOf(s, f); let base = spec.base;
  if (['cut', 'msgs', 'calls', 'question', 'run'].includes(s.type)) return clampCam(base);
  const ls = sceneLines(s);
  const target = (l: Line | null, ff: number): Cam => {
    if (!l) return base;
    const sp = castOf(s, ff); const p = posOf(sp, l.spk);
    if (!p) return sp.base;
    const k = s.type === 'surprise' && l.o.pop ? 0.6 : 0.3;
    const zz = s.type === 'surprise' && l.o.pop ? 1.3 : sp.base.z * 1.06;
    return {x: lerp(sp.base.x, p.x, k), y: lerp(sp.base.y, p.y + p.r * 0.6, k * 0.8), z: zz};
  };
  let li = -1; for (let i = 0; i < ls.length; i++) if (ls[i].start <= f) li = i;
  const cur = target(li >= 0 ? ls[li] : null, f);
  const prv = target(li > 0 ? ls[li - 1] : null, f);
  const u = li >= 0 ? eIO((f - ls[li].start) / 34) : 1;
  return clampCam({x: lerp(prv.x, cur.x, u), y: lerp(prv.y, cur.y, u), z: lerp(prv.z, cur.z, u)});
};

// ---------------------------------------------------------------- plate scene
const OCC: Record<string, string> = { // foreground occluders (front pews) for the crowd
  church: 'polygon(5% 57%, 38% 57%, 38% 78%, 5% 78%, 5% 57%, 62% 57%, 95% 57%, 95% 78%, 62% 78%)',
};
const PlateScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start; const t = s.type;
  const cam = camAt(s, f); const spec = castOf(s, f);
  const bg = bgOf[t];
  const bk = s.p.x_bang || 120;
  const shake = (t === 'door' && !s.p.banner && k >= bk && k < bk + 20) || (t === 'surprise' && k < 16) ? Math.sin(f * 2.3) * 10 * (1 - ((k % 140) % 20) / 20) : 0;
  const tf = `translate(${W / 2 + shake}px,${H / 2}px) scale(${cam.z}) translate(${-cam.x}px,${-cam.y}px)`;
  const flash = t === 'rainout' || t === 'run' ? Lightning(f, s) : 0;
  const doorLight = t === 'door' && !s.p.banner ? clamp((k - bk) / 6) * clamp(1 - (k - bk - 40) / 120) : 0;
  const L = curLine(s, f);
  const plateImg = (style?: any) => <Img src={staticFile(`bg/${bg}.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, filter: grade[t] || undefined, ...style}} />;
  const act = (a: Act, i: number) => a.vis === false ? null : <Char key={a.c + i} a={{c: a.c, x: a.x, y: a.y, r: a.r, e: a.e, look: a.look, lookY: a.lookY}} f={f + i * 17} ex={{rot: a.rot, acc: a.acc, wet: a.wet, dy: a.dy}} />;
  const crowd = t === 'surprise' ? spec.acts.filter((a) => CROWD.includes(a.c)) : [];
  const main = t === 'surprise' ? spec.acts.filter((a) => !CROWD.includes(a.c)) : spec.acts;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1b1430'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: tf, transformOrigin: '0 0'}}>
      {plateImg()}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {(t === 'open' || t === 'cafe' || t === 'invites') && <SunRays f={f} x={t === 'cafe' ? 640 : 1000} y={-80} op={t === 'open' ? 0.2 : 0.14} />}
        {(t === 'open' || t === 'church' || t === 'cafe' || t === 'altar' || t === 'vows' || t === 'lonely') && <Motes f={f} />}
        {t === 'kitchen' && <Steam f={f} pts={[[330, 560], [560, 545], [760, 560], [470, 330]]} />}
        {t === 'reception' && <Twinkle f={f} pts={Array.from({length: 16}, (_, i) => [200 + i * 100, 80 + Math.sin(i) * 40])} col="#ffe9a8" />}
        {(t === 'fiesta' || t === 'question') && <><Fireworks f={f} /><Twinkle f={f} pts={Array.from({length: 22}, (_, i) => [60 + i * 85, 150 + Math.sin(i * 0.7) * 60])} col="#ffef9f" /></>}
        {t === 'band' && <Notes f={f} x={720} y={560} />}
      </svg>
      {t === 'surprise' && <>{crowd.map(act)}<div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, clipPath: OCC.church}}>{plateImg()}</div></>}
      {t === 'surprise' && <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><Banner f={f} open={eIO(clamp((k - 30) / 40))} x={960} y={330} /></svg>}
      {spec.cafe && <Cafe x={spec.cafe.x} y={spec.cafe.y} s={spec.cafe.s} f={f} e={spec.cafe.e} love={spec.cafe.love || 0} steam={t === 'lonely' ? clamp(1 - k / 600) : 1} dy={spec.cafe.dy || 0} look={-0.5} />}
      {main.map((a, i) => act(a, i + 30))}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {t === 'door' && s.p.banner && <RolledBanner x={1150} y={985} />}
        {t === 'door' && !s.p.banner && k >= bk + 30 && <RolledBanner x={spec.acts[1].x + 70} y={spec.acts[1].y + 15} rot={-30} />}
        {t === 'run' && <><RolledBanner x={spec.acts[0].x + 60} y={spec.acts[0].y + 20} rot={-14} /><Splash f={f} x={spec.acts[0].x} y={spec.acts[0].y + 100} /></>}
        {(t === 'reception' || t === 'rainout' || (t === 'lonely' && coExpr(s, f, 'sad') === 'cry')) && spec.acts[0] && <Tears f={f} x={spec.acts[0].x} y={spec.acts[0].y} r={spec.acts[0].r} />}
        {t === 'vows' && k > 150 && <Hearts f={f} x={980} y={700} n={8} />}
        {t === 'cafe' && <Hearts f={f} x={940} y={760} n={4} />}
        {t === 'flowers' && <Petals f={f} n={40} w={W} h={H} seed={2} />}
        {(t === 'surprise' || t === 'fiesta' || t === 'question') && <Confetti f={f} n={t === 'surprise' ? 90 : 50} w={W} h={H} seed={5} />}
      </svg>
    </div>
    {(t === 'rainout' || t === 'run') && <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><Rain f={f} n={220} w={W} h={H} sp={30} slant={7} op={0.55} /></svg>}
    {t === 'lonely' && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 70%, rgba(0,0,0,0) 30%, rgba(10,10,40,.6) 100%)'}} />}
    {(t === 'rainout' || t === 'run') && <AbsoluteFill style={{background: 'rgba(20,30,70,.25)'}} />}
    {flash > 0 && <AbsoluteFill style={{background: `rgba(220,235,255,${flash * 0.55})`}} />}
    {doorLight > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 110%, rgba(255,248,220,${doorLight}) 0%, rgba(255,240,200,${doorLight * 0.5}) 35%, rgba(255,240,200,0) 75%)`}} />}
    {t === 'invites' && <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><Birds f={f} k={k - 20} n={s.p.rsvp ? 0 : 26} /></svg>}
    {t === 'invites' && s.p.rsvp && <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>{Array.from({length: 22}, (_, i) => { const kk = k - 10 - i * 7; if (kk < 0 || kk > 60) return null; const u = kk / 60; return <g key={i} transform={`translate(${200 + hash(i) * 1520},${-60 + eOut(u) * (300 + hash(i * 2) * 300)}) rotate(${(hash(i * 5) - 0.5) * 40}) scale(${1 - u * 0.2})`} opacity={1 - u * u}><rect x={-34} y={-22} width={68} height={44} rx={5} fill="#fffdf6" stroke={INK} strokeWidth={4} /><text x={0} y={12} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#2a9d8f">SÍ ✔</text></g>; })}</svg>}
    {!CLEAN.v && <>{/* bubbles */}
    {L && L.spk !== 'N' && L.spk !== 'ALL' && f <= L.end + 26 && (() => { const p = posOf(spec, L.spk); if (!p) return null; const q = toScreen(cam, p.x, p.y); return <Bubble l={L} f={f} x={q.x} y={q.y - 10} />; })()}
    {t === 'calls' && <CallPanel f={f} />}
    {t === 'calls' && L && L.spk !== 'CO' && L.spk !== 'N' && f <= L.end + 26 && <Bubble l={L} f={f} x={1420} y={1060} />}
    {s.p.check !== undefined && t !== 'invites' && <Notepad f={f} s={s} x={40} y={150} mode="prep" scale={0.9} />}
    {t === 'invites' && !s.p.rsvp && <Notepad f={f} s={s} x={40} y={150} mode="prep" scale={0.9} />}
    {t === 'calls' && <Notepad f={f} s={s} x={36} y={150} mode="rsvp" scale={0.82} />}
    {t === 'open' && k < 150 && <TagChip k={k} txt="CARTAGENA DE INDIAS · DÍA DE LA BODA" />}</>}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- question (~3 s)
const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill><PlateScene s={s} f={f} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', transform: `scale(${back(k / 12)})`, fontFamily: 'Lilita', fontSize: 120, lineHeight: 1.08, color: '#ffd166', WebkitTextStroke: '5px #1b1430', textShadow: '0 9px 0 #1b1430'}}>¿Y TÚ, A QUÉ BODA<br />IRÍAS? 💍</div>
  </AbsoluteFill>;
};
const MsgsScene: React.FC<{s: any; f: number}> = ({s, f}) => <AbsoluteFill>
  <Img src={staticFile('bg/dressing.jpg')} style={{position: 'absolute', inset: 0, width: W, height: H, filter: grade.msgs, transform: `scale(${1.08 + (f - s.start) * 0.0002})`}} />
  <div style={{position: 'absolute', inset: 0}}><Msgs s={s} f={f} /></div>
</AbsoluteFill>;

const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'cut') return <CutScene s={s} f={f} />;
  if (s.type === 'msgs') return <MsgsScene s={s} f={f} />;
  if (s.type === 'question') return <QuestionScene s={s} f={f} />;
  return <PlateScene s={s} f={f} />;
};
const sameSet = (a: any, b: any) => a.type === b.type && a.type === 'calls';
const HUDS = new Set(['church', 'flowers', 'band', 'kitchen', 'invites', 'calls', 'msgs', 'lonely', 'reception', 'rainout', 'run', 'door', 'surprise', 'vows', 'cafe', 'open']);
export const BodaV2: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end);
  if (i < 0) i = SCENES.length - 1;
  const s = SCENES[i]; const prev = i > 0 ? SCENES[i - 1] : null;
  const kk = f - s.start;
  const xf = prev && kk < XF && !sameSet(prev, s);
  const u = xf ? eIO(kk / XF) : 1;
  const showLed = !['open', 'cafe', 'cut', 'question', 'fiesta'].includes(s.type) && !(s.type === 'invites' && !s.p.rsvp) && !['church', 'flowers', 'band', 'kitchen'].includes(s.type);
  return <AbsoluteFill style={{background: '#1b1430'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.08})`, filter: `blur(${u * 8}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.08 - u * 0.08})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    {!CLEAN.v && <>{HUDS.has(s.type) && <Clock f={f} />}
    {showLed && <LED f={f} s={s} />}
    {s.type !== 'cut' && s.type !== 'msgs' && <Narration f={f} />}
    {s.type === 'cut' && <Narration f={f} bottom={122} />}
    <Shout f={f} />
    <CTA f={f} /></>}
  </AbsoluteFill>;
};

export const BodaClean: React.FC = () => { CLEAN.v = true; return <BodaV2 />; };
