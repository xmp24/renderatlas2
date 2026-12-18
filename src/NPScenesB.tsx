// podium, question, fact card, CTA
import React from 'react';
import {Char, LINES, byId, clamp, eOut, hash, jump, Confetti, INK, back, W, H, Expr, camKeys} from './NPCore';
import {Built, P, speakingExpr} from './NPScenesA';
// ================================================================== PODIUM
export const buildPodium = (s: any, f: number): Built => {
  const k = f - s.start;
  const acts: Record<string, P> = {US: {x: 880, y: 680, r: 42}, IN: {x: 962, y: 672, r: 42}, ID: {x: 1044, y: 680, r: 42}, UK: {x: 752, y: 720, r: 42}, BR: {x: 1170, y: 745, r: 42}, CH: {x: 420, y: 960, r: 62}};
  const items: React.ReactNode[] = [];
  for (const c of ['UK', 'BR', 'CH', 'US', 'IN', 'ID']) {
    const p = acts[c]; const trio = ['US', 'IN', 'ID'].includes(c);
    const ex: any = {acc: trio ? ['teamband', 'medal'] : undefined};
    if (trio) { const ph = (f + c.charCodeAt(1) * 23) % 110; if (ph < 40) { const j = jump(ph / 40, 0, 0, 0, 0, 60); ex.dy = j.y; ex.sx = j.sx; ex.sy = j.sy; } }
    const e: Expr = trio ? 'laugh' : c === 'CH' ? 'happy' : c === 'UK' && f >= byId('UK_8ef9178b33').start ? 'sad' : 'normal';
    items.push(<Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: speakingExpr(c, f, e), look: c === 'UK' ? 1 : c === 'BR' ? -1 : 0}} f={f} ex={ex} />);
  }
  const ty = 560 - Math.abs(Math.sin(f * 0.08)) * 14;
  const trophy = <svg style={{position: 'absolute', left: 962 - 60, top: ty - 90, overflow: 'visible'}} width={120} height={140}>
    <path d="M25,10 H95 V40 Q95,80 60,88 Q25,80 25,40 Z" fill="#ffcf33" stroke={INK} strokeWidth={5} />
    <path d="M25,22 Q0,22 6,44 Q12,62 30,62 M95,22 Q120,22 114,44 Q108,62 90,62" fill="none" stroke={INK} strokeWidth={6} />
    <rect x={52} y={86} width={16} height={22} fill="#e0a800" stroke={INK} strokeWidth={4} /><rect x={34} y={106} width={52} height={18} rx={3} fill="#8a5a2b" stroke={INK} strokeWidth={4} />
    <path d="M40,22 Q44,56 58,70" stroke="#fff" strokeWidth={6} fill="none" opacity={0.6} />
  </svg>;
  const fw = Array.from({length: 6}, (_, i) => { const per = 70 + i * 9; const kk = (k + i * 23) % per; const cx = 200 + hash(i + Math.floor((k + i * 23) / per) * 7) * 1520, cy = 120 + hash(i * 3 + Math.floor((k + i * 23) / per)) * 260; const cols = ['#ff4d6d', '#ffd166', '#06d6a0', '#4fc3ff', '#c77dff', '#ff8a00']; return <g key={i} opacity={1 - kk / per}>{Array.from({length: 14}, (_, j) => { const a = (j / 14) * Math.PI * 2; const d = eOut(kk / per) * 120; return <circle key={j} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d + (kk / per) ** 2 * 40} r={5} fill={cols[i]} />; })}</g>; });
  const cam = camKeys(f, [[s.start, {x: 960, y: 560, z: 1.0}], [byId('REF_5').start - 10, {x: 760, y: 740, z: 1.18}, 90], [byId('N_e9e0ac4e0c').start, {x: 960, y: 600, z: 1.1}, 100],
    [byId('N_f65e2ec522').start, {x: 962, y: 620, z: 1.42}, 360], [byId('UK_8ef9178b33').start, {x: 860, y: 650, z: 1.45}, 80], [byId('TRIO_25d9c85a47').start, {x: 962, y: 640, z: 1.55}, 70]]);
  return {cam, plate: 'podium_night_fireworks', acts, world: <><svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>{fw}</svg>{items}{trophy}</>, screen: <Confetti f={f} k={k} n={70} />};
};

// ================================================================== QUESTION (~3 s)
export const buildQuestion = (s: any, f: number): Built => {
  const k = f - s.start;
  const items = (['US', 'IN', 'ID'] as const).map((c, i) => { const x = 520 + i * 440; const u = (k - i * 8) / 16; const j = jump(u, x, 1300, x, 760, 160); return <div key={c}><Char a={{c, x: j.x, y: j.y, r: 140, e: 'happy', look: 0}} f={f} ex={{sx: j.sx, sy: j.sy, acc: ['teamband']}} /><div style={{position: 'absolute', left: x - 160, top: 950, width: 320, textAlign: 'center', fontFamily: 'Lilita', fontSize: 50, color: '#fff', WebkitTextStroke: `3px ${INK}`, opacity: clamp((k - 20 - i * 8) / 8)}}>{['USA', 'INDIA', 'INDONESIA'][i]}</div></div>; });
  return {cam: {x: 960, y: 540, z: 1}, plate: 'podium_night_fireworks', acts: {}, noBubble: true, filter: 'blur(6px) brightness(0.55)',
    world: null, screen: <>{items}<div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', transform: `scale(${back(k / 14)}) rotate(-2deg)`, fontFamily: 'Lilita', fontSize: 120, color: '#ffd166', WebkitTextStroke: `7px ${INK}`, textShadow: `0 10px 0 ${INK}`}}>WHO'S YOUR FIRST PICK?</div></>};
};

// ================================================================== REAL FACT card
const FACT: Record<string, {big: string; sub: string}> = {
  volley: {big: '1895 · USA', sub: 'VOLLEYBALL WAS FIRST CALLED "MINTONETTE"'}, chess: {big: '~1,500 YEARS AGO', sub: 'CHESS STARTED IN INDIA AS "CHATURANGA"'},
  badminton: {big: 'BARCELONA 1992', sub: "INDONESIA'S FIRST OLYMPIC GOLDS: BADMINTON"}, gotong: {big: 'GOTONG ROYONG', sub: 'INDONESIAN TRADITION OF MUTUAL HELP'}, tug: {big: '1900 – 1920', sub: 'TUG OF WAR WAS AN OLYMPIC SPORT'},
};
const FactIcon: React.FC<{k: string; f: number}> = ({k, f}) => {
  const s = 1 + Math.sin(f * 0.1) * 0.04;
  if (k === 'volley') return <svg width={150} height={150} style={{transform: `rotate(${f * 1.5}deg)`}}><circle cx={75} cy={75} r={66} fill="#fffdf2" stroke={INK} strokeWidth={6} /><path d="M75,9 Q40,75 75,141 M10,62 Q75,82 140,62 M20,112 Q75,58 130,112" stroke="#f4a300" strokeWidth={7} fill="none" /></svg>;
  if (k === 'chess') return <svg width={150} height={150} style={{transform: `scale(${s})`}}>{Array.from({length: 16}, (_, i) => <rect key={i} x={11 + (i % 4) * 32} y={11 + Math.floor(i / 4) * 32} width={32} height={32} fill={(i + Math.floor(i / 4)) % 2 ? '#7a4b2a' : '#f3dfb6'} />)}<rect x={11} y={11} width={128} height={128} fill="none" stroke={INK} strokeWidth={6} /><path d="M60,118 H100 L96,104 Q112,80 98,56 Q86,40 70,46 L62,40 L60,52 Q48,62 52,74 L66,72 L58,104 Z" fill="#1d1d24" stroke="#fff" strokeWidth={3} /></svg>;
  if (k === 'badminton') return <svg width={150} height={150}><g transform={`rotate(${Math.sin(f * 0.08) * 12} 75 75)`}><path d="M50,30 L100,30 L88,92 L62,92 Z" fill="#fff" stroke={INK} strokeWidth={5} /><path d="M60,30 L66,92 M75,30 L75,92 M90,30 L84,92" stroke="#bbb" strokeWidth={3} /><ellipse cx={75} cy={102} rx={18} ry={14} fill="#ffcf33" stroke={INK} strokeWidth={5} /></g><circle cx={118} cy={118} r={24} fill="#ffcf33" stroke={INK} strokeWidth={4} /><text x={118} y={128} textAnchor="middle" fontFamily="Lilita" fontSize={26} fill={INK}>1</text></svg>;
  if (k === 'gotong') return <svg width={150} height={150} style={{transform: `scale(${s})`}}><path d="M30,80 L75,40 L120,80 V130 H30 Z" fill="#e9c46a" stroke={INK} strokeWidth={5} /><path d="M20,84 L75,30 L130,84" fill="none" stroke="#a0522d" strokeWidth={10} strokeLinecap="round" /><rect x={64} y={96} width={22} height={34} fill="#8a5a2b" stroke={INK} strokeWidth={4} />{[20, 130].map((x) => <circle key={x} cx={x} cy={120} r={14} fill="#E70011" stroke={INK} strokeWidth={4} />)}</svg>;
  return <svg width={150} height={150}><path d="M5,80 Q75,96 145,80" stroke="#8a5a2b" strokeWidth={12} fill="none" /><rect x={68} y={64} width={14} height={36} fill="#e63946" stroke={INK} strokeWidth={3} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={30 + i * 22 + (i > 2 ? 0 : 0)} cy={32 + (i % 2) * 14} r={12} fill="none" stroke={['#0085c7', '#f4c300', '#000', '#009f3d', '#df0024'][i]} strokeWidth={4} opacity={0} />)}<text x={75} y={40} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill={INK}>OLYMPIC</text></svg>;
};
export const FactCard: React.FC<{f: number}> = ({f}) => {
  const l = LINES.find((l) => l.o.fact && l.start <= f && f < l.end + 16); if (!l) return null;
  const d = FACT[l.o.fact]; const k = f - l.start; const out = clamp((l.end + 16 - f) / 10);
  return <div style={{position: 'absolute', left: 960 - 330, top: 150, width: 660, transform: `rotate(-1.5deg) scale(${back(k / 12) * out})`, background: '#fffdf6', border: `5px solid ${INK}`, borderRadius: 10, boxShadow: '0 12px 0 rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', gap: 20, padding: '18px 26px'}}>
    <div style={{position: 'absolute', left: 20, top: -24, padding: '2px 14px', background: '#2fb344', border: `3px solid ${INK}`, borderRadius: 6, fontFamily: 'Lilita', fontSize: 24, color: '#fff', letterSpacing: 2}}>REAL FACT</div>
    <FactIcon k={l.o.fact} f={f} />
    <div><div style={{fontFamily: 'Lilita', fontSize: 52, color: '#c1121f', lineHeight: 1.05}}>{d.big}</div><div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 26, color: INK, marginTop: 8, lineHeight: 1.15}}>{d.sub}</div></div>
  </div>;
};
// ================================================================== CTA (like / comment)
export const CTA: React.FC<{f: number}> = ({f}) => {
  const L = LINES.find((l) => (l.id === 'US_e02e6188f3' || l.id === 'ID_49b743d1b2') && f >= l.start + 10 && f < l.end + 90); if (!L) return null;
  const k = f - L.start - 10, out = clamp((L.end + 90 - f) / 14), pop = back(k / 16) * out;
  if (L.id === 'US_e02e6188f3') {
    const press = k > 40; const bump = press ? 1 + 0.25 * Math.max(0, Math.sin(clamp((k - 40) / 14) * Math.PI)) : 1;
    return <div style={{position: 'absolute', right: 50, top: 170, transform: `scale(${pop * bump})`, transformOrigin: 'right center', display: 'flex', alignItems: 'center', gap: 12, padding: '14px 30px', borderRadius: 50, background: press ? 'linear-gradient(180deg,#3ea6ff,#1877f2)' : '#fff', color: press ? '#fff' : '#111', fontFamily: 'Lilita', fontSize: 40, border: `4px solid ${INK}`}}>
      <svg width={42} height={42} viewBox="0 0 24 24"><path d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6c-.4.4-.6.9-.6 1.4V19a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z" fill={press ? '#fff' : '#111'} /></svg>{press ? 'LIKED!' : 'LIKE'}</div>;
  }
  const txt = 'I PICK...'; const typed = txt.slice(0, Math.floor(clamp((k - 8) / 30) * txt.length));
  return <div style={{position: 'absolute', right: 40, top: 170, transform: `scale(${pop})`, transformOrigin: 'right center', display: 'flex', alignItems: 'center', gap: 14, padding: '14px 32px 14px 20px', borderRadius: 50, background: '#fff', border: `4px solid ${INK}`}}>
    <svg width={40} height={40} viewBox="0 0 24 24"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2z" fill="#e5383b" /></svg>
    <div style={{fontFamily: 'Lilita', fontSize: 38, color: INK, minWidth: 40}}>{typed}{(f % 40) < 20 ? '|' : ''}</div></div>;
};
