// Nadie quiso celebrar el Año Nuevo con Argentina: scene builders (Nation Games style)
import React from 'react';
import {Img, staticFile} from 'remotion';
import {geoPath, geoEquirectangular} from 'd3-geo';
import {feature} from 'topojson-client';
import WORLD from 'world-atlas/countries-110m.json';
import {Char, LINES, SCENES, byId, clamp, eOut, eIO, back, lerp, hash, jump, travel, camKeys, Cam, W, H, INK, Expr, Line, sceneLines,
  Burst, Stamp, Confetti, Fireworks, Toast, FlagDot, NAME, CITY, clockAt, fmt, FLAGCOL, BOOM, FACTS, talking, optLine, CC} from './NYCore';

export type P = {x: number; y: number; r: number};
export type Built = {cam: Cam; plate?: string; filter?: string; acts: Record<string, P>; world: React.ReactNode; screen?: React.ReactNode; noBubble?: boolean; shake?: number; bubScale?: number};
export const exprOf = (c: string, f: number, s: any, dflt: Expr = 'normal'): Expr => {
  let e: Expr = dflt;
  for (const l of sceneLines(s)) { if (l.start > f) break; if (l.spk === c && l.o.expr) e = l.o.expr; }
  if (talking(c, f) && e === 'normal') e = 'happy';
  return e;
};
const opt = (s: any, key: string) => sceneLines(s).find((l) => l.o[key] !== undefined);

// ---------------------------------------------------------------- small props
const Phone: React.FC<{x: number; y: number; f: number; k: number; ring?: boolean}> = ({x, y, f, k, ring}) => {
  if (k < 0) return null; const vib = k < 90 ? Math.sin(f * 2.2) * 5 : 0; const s = back(k / 10);
  return <svg style={{position: 'absolute', left: x - 40 + vib, top: y - 70, overflow: 'visible', transform: `scale(${s}) rotate(${vib * 1.5}deg)`}} width={80} height={140}>
    <rect x={4} y={4} width={72} height={132} rx={14} fill="#1d1d24" stroke={INK} strokeWidth={5} /><rect x={12} y={18} width={56} height={98} rx={6} fill={ring ? '#2fb344' : '#4fc3ff'} />
    {ring && <path d="M28,58 q12,-14 24,0 M33,66 q7,-8 14,0" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />}
    {!ring && <g><rect x={18} y={30} width={44} height={10} rx={4} fill="#fff" /><rect x={18} y={48} width={34} height={10} rx={4} fill="#fff" opacity={0.7} /><rect x={18} y={66} width={40} height={10} rx={4} fill="#fff" opacity={0.5} /></g>}
    {k < 120 && [0, 1].map((i) => <path key={i} d={`M${-10 - i * 12},${50 - i * 6} q-8,20 0,40 M${90 + i * 12},${50 - i * 6} q8,20 0,40`} stroke="#ffd166" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f * 0.5 + i)} />)}
  </svg>;
};
const Zzz: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => k < 0 || k > 400 ? null : <>{[0, 1, 2].map((i) => { const u = ((k + i * 30) % 90) / 90; return <div key={i} style={{position: 'absolute', left: x + u * 70 + i * 6, top: y - u * 110, opacity: Math.sin(u * Math.PI), fontFamily: 'Lilita', fontSize: 34 + i * 8, color: '#cfe0ff', WebkitTextStroke: `2px ${INK}`}}>Z</div>; })}</>;
const AClock: React.FC<{x: number; y: number; r: number; m: number; k: number}> = ({x, y, r, m, k}) => {
  if (k < 0) return null; const hA = ((m / 60) % 12) / 12 * 360, mA = (m % 60) / 60 * 360;
  return <svg style={{position: 'absolute', left: x - r - 10, top: y - r - 10, overflow: 'visible', transform: `scale(${back(k / 14)})`}} width={2 * r + 20} height={2 * r + 20}>
    <circle cx={r + 10} cy={r + 10} r={r} fill="#fffdf3" stroke={INK} strokeWidth={7} />
    {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={r + 10 + Math.sin(a) * r * 0.78} y1={r + 10 - Math.cos(a) * r * 0.78} x2={r + 10 + Math.sin(a) * r * 0.9} y2={r + 10 - Math.cos(a) * r * 0.9} stroke={INK} strokeWidth={i % 3 ? 3 : 6} />; })}
    <line x1={r + 10} y1={r + 10} x2={r + 10 + Math.sin((hA * Math.PI) / 180) * r * 0.5} y2={r + 10 - Math.cos((hA * Math.PI) / 180) * r * 0.5} stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <line x1={r + 10} y1={r + 10} x2={r + 10 + Math.sin((mA * Math.PI) / 180) * r * 0.78} y2={r + 10 - Math.cos((mA * Math.PI) / 180) * r * 0.78} stroke="#c1121f" strokeWidth={5} strokeLinecap="round" />
    <circle cx={r + 10} cy={r + 10} r={8} fill={INK} />
  </svg>;
};


// ================================================================== small Argentina props
const Thermo: React.FC<{x: number; y: number; f: number; k: number; t0: number}> = ({x, y, f, k, t0}) => {
  if (k < 0) return null; const u = eOut(clamp((f - t0) / 90)); const lvl = lerp(0.25, 0.92, u); const deg = Math.round(lerp(20, 35, u));
  const hot = u > 0.95 ? 1 + 0.04 * Math.sin(f * 0.4) : 1;
  return <div style={{position: 'absolute', left: x, top: y, transform: `scale(${back(k / 14) * hot})`, transformOrigin: '50% 100%'}}>
    <svg width={150} height={300} style={{overflow: 'visible'}}>
      {Array.from({length: 8}, (_, i) => { const a = (i / 8) * Math.PI * 2 + f * 0.01; return <line key={i} x1={75 + Math.cos(a) * 60} y1={250 + Math.sin(a) * 60} x2={75 + Math.cos(a) * (78 + 6 * Math.sin(f * 0.15 + i))} y2={250 + Math.sin(a) * (78 + 6 * Math.sin(f * 0.15 + i))} stroke="#ffb703" strokeWidth={7} strokeLinecap="round" opacity={u} />; })}
      <rect x={52} y={20} width={46} height={220} rx={23} fill="#fff" stroke={INK} strokeWidth={6} />
      <rect x={63} y={30 + (1 - lvl) * 200} width={24} height={lvl * 200 + 10} rx={12} fill="#e63946" />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={98} x2={112} y1={50 + i * 40} y2={50 + i * 40} stroke={INK} strokeWidth={4} />)}
      <circle cx={75} cy={250} r={40} fill="#e63946" stroke={INK} strokeWidth={6} /><circle cx={63} cy={238} r={10} fill="#ff8a8a" />
    </svg>
    <div style={{position: 'absolute', left: 120, top: 40, fontFamily: 'Lilita', fontSize: 76, color: '#ffd166', WebkitTextStroke: `5px ${INK}`, textShadow: `0 7px 0 ${INK}`, whiteSpace: 'nowrap'}}>{deg}°C</div>
    {u > 0.9 && <div style={{position: 'absolute', left: 126, top: 128, padding: '2px 12px', background: '#e63946', border: `3px solid ${INK}`, borderRadius: 8, fontFamily: 'Lilita', fontSize: 26, color: '#fff', transform: `rotate(-5deg) scale(${back((f - t0 - 80) / 12)})`, whiteSpace: 'nowrap'}}>¡VERANO!</div>}
  </div>;
};
const Checklist: React.FC<{x: number; y: number; f: number; l: Line; items: string[]; title: string; out?: number}> = ({x, y, f, l, items, title, out = 1e9}) => {
  const k = f - l.start; if (k < 0 || f > out) return null; const d = l.end - l.start; const o = clamp((out - f) / 14);
  return <div style={{position: 'absolute', left: x, top: y, width: 400, padding: '34px 20px 14px', background: '#fffdf3', border: `4px solid ${INK}`, borderRadius: 8, boxShadow: '0 8px 0 rgba(0,0,0,.3)', transform: `rotate(2deg) translateY(${(1 - eOut(k / 16)) * -500}px)`, opacity: o,
    backgroundImage: 'repeating-linear-gradient(#fffdf3 0 37px, #9cc3e4 37px 39px)'}}>
    <div style={{position: 'absolute', left: 14, top: -18, padding: '2px 14px', background: '#ffd166', border: `3px solid ${INK}`, borderRadius: 6, fontFamily: 'Lilita', fontSize: 24, color: INK}}>{title}</div>
    {items.map((it, i) => { const ti = Math.round(d * (0.05 + (i / items.length) * 0.8)); const done = k >= ti; const kk = k - ti;
      return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, height: 39}}>
        <div style={{width: 28, height: 28, border: `3px solid ${INK}`, borderRadius: 5, background: '#fff', position: 'relative'}}>{done && <div style={{position: 'absolute', left: -4, top: -16, fontFamily: 'Lilita', fontSize: 40, color: '#1e9e3e', transform: `scale(${2 - eOut(kk / 10)})`}}>✔</div>}</div>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 27, color: done ? INK : '#9a96ae'}}>{it}</div></div>; })}
  </div>;
};
const Papers: React.FC<{f: number; k: number; n?: number; op?: number}> = ({f, k, n = 70, op = 1}) => {
  if (k < 0) return null;
  return <svg style={{position: 'absolute', left: 0, top: 0, opacity: op}} width={W} height={H}>{Array.from({length: n}, (_, i) => {
    const sp = 1.3 + hash(i + 5) * 2.2; const y = -60 + ((k * sp + hash(i + 2) * 900) % (H + 120)); const x = hash(i) * W + Math.sin(k * 0.04 + i * 1.3) * 60;
    const rot = Math.sin(k * 0.05 + i) * 50 + i * 23; const fl = 0.35 + 0.65 * Math.abs(Math.cos(k * 0.08 + i));
    return <g key={i} transform={`translate(${x},${y}) rotate(${rot}) scale(${fl},1)`}><rect x={-16} y={-21} width={32} height={42} fill={i % 7 === 0 ? '#ffe9a8' : '#ffffff'} stroke="#6b6883" strokeWidth={1.6} />
      {[0, 1, 2].map((j) => <line key={j} x1={-10} x2={10} y1={-11 + j * 9} y2={-11 + j * 9} stroke="#9aa3c7" strokeWidth={1.6} />)}</g>;
  })}</svg>;
};
const Briefs: React.FC<{s: number; col: string}> = ({s, col}) => <svg width={110 * s} height={80 * s} viewBox="0 0 110 80"><path d="M6,10 H104 L98,30 Q80,38 72,72 H38 Q30,38 12,30 Z" fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M6,10 H104" stroke="#fff" strokeWidth={6} opacity={0.6} /><path d="M50,72 Q55,56 60,72" fill="none" stroke={INK} strokeWidth={3} /></svg>;
const Grapes: React.FC<{s: number}> = ({s}) => <svg width={90 * s} height={90 * s} viewBox="0 0 90 90"><path d="M45,4 Q50,14 46,20" stroke="#5a3d1e" strokeWidth={5} fill="none" /><path d="M48,10 Q66,2 70,16 Q58,20 48,10 Z" fill="#3f8f3a" stroke={INK} strokeWidth={3} />
  {[[30, 28], [45, 28], [60, 28], [37, 42], [52, 42], [44, 56], [30, 50], [60, 50], [45, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} fill="#8e5bd8" stroke={INK} strokeWidth={3} />)}</svg>;
const Suitcase: React.FC<{s: number}> = ({s}) => <svg width={100 * s} height={90 * s} viewBox="0 0 100 90"><rect x={36} y={6} width={28} height={16} rx={6} fill="none" stroke={INK} strokeWidth={6} /><rect x={8} y={20} width={84} height={60} rx={10} fill="#e63946" stroke={INK} strokeWidth={5} /><rect x={8} y={44} width={84} height={8} fill="#b51f2c" /><circle cx={24} cy={84} r={5} fill={INK} /><circle cx={76} cy={84} r={5} fill={INK} /></svg>;
const Panettone: React.FC<{s: number}> = ({s}) => <svg width={110 * s} height={100 * s} viewBox="0 0 110 100"><path d="M14,50 Q14,8 55,8 Q96,8 96,50 Z" fill="#b5651d" stroke={INK} strokeWidth={5} /><rect x={14} y={48} width={82} height={44} rx={4} fill="#f2c14e" stroke={INK} strokeWidth={5} />
  {[[30, 62], [52, 72], [74, 60], [40, 82], [68, 82]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4.5} fill={i % 2 ? '#c1121f' : '#3f8f3a'} />)}<path d="M14,48 H96" stroke="#fff" strokeWidth={4} opacity={0.5} /></svg>;
const Mate: React.FC<{s: number}> = ({s}) => <svg width={80 * s} height={100 * s} viewBox="0 0 80 100"><path d="M48,4 L52,40" stroke="#c0c6cf" strokeWidth={6} strokeLinecap="round" /><path d="M14,40 Q10,92 40,94 Q70,92 66,40 Z" fill="#7a4a24" stroke={INK} strokeWidth={5} /><ellipse cx={40} cy={40} rx={26} ry={8} fill="#5a8f3a" stroke={INK} strokeWidth={4} /><path d="M20,60 Q40,66 60,60" stroke="#c9935a" strokeWidth={4} fill="none" /></svg>;
const Lentils: React.FC<{s: number}> = ({s}) => <svg width={120 * s} height={80 * s} viewBox="0 0 120 80"><path d="M10,30 Q60,96 110,30 Z" fill="#fff" stroke={INK} strokeWidth={5} /><ellipse cx={60} cy={30} rx={50} ry={10} fill="#8a5a2e" stroke={INK} strokeWidth={4} />
  {Array.from({length: 12}, (_, i) => <ellipse key={i} cx={20 + (i % 6) * 16} cy={27 + Math.floor(i / 6) * 6} rx={5} ry={3} fill="#c98a4a" />)}<path d="M88,24 L116,2" stroke="#c0c6cf" strokeWidth={6} strokeLinecap="round" /></svg>;
const DDL: React.FC<{s: number; rot?: number}> = ({s, rot = 0}) => <svg width={120 * s} height={140 * s} viewBox="0 0 120 140" style={{transform: `rotate(${rot}deg)`, overflow: 'visible'}}><rect x={22} y={6} width={76} height={20} rx={6} fill="#e63946" stroke={INK} strokeWidth={5} />
  <path d="M16,30 H104 V120 Q104,134 90,134 H30 Q16,134 16,120 Z" fill="#c8864a" stroke={INK} strokeWidth={5} /><rect x={22} y={60} width={76} height={44} rx={6} fill="#fffdf3" stroke={INK} strokeWidth={3} />
  <text x={60} y={80} textAnchor="middle" fontFamily="Lilita" fontSize={15} fill={INK}>DULCE</text><text x={60} y={98} textAnchor="middle" fontFamily="Lilita" fontSize={15} fill={INK}>DE LECHE</text><path d="M26,40 Q34,36 40,44" stroke="#e8b27a" strokeWidth={5} fill="none" /></svg>;
const Ferry: React.FC<{f: number; k: number; x: number; y: number}> = ({f, k, x, y}) => {
  if (k < 0) return null; const u = eIO(clamp((k - 20) / 160)); const out = 1;
  return <div style={{position: 'absolute', left: x, top: y, width: 560, transform: `scale(${back(k / 14) * out}) rotate(2deg)`, background: '#2a6fb0', border: `5px solid ${INK}`, borderRadius: 18, overflow: 'hidden', boxShadow: '0 8px 0 rgba(0,0,0,.35)'}}>
    <svg width={560} height={250}><defs><pattern id="wvf" width={40} height={20} patternUnits="userSpaceOnUse"><path d="M0,10 q10,-6 20,0 t20,0" stroke="#fff" strokeWidth={1.5} fill="none" opacity={0.25} /></pattern></defs>
      <rect width={560} height={250} fill="#8a7a55" opacity={0.25} /><rect width={560} height={250} fill="url(#wvf)" />
      <path d="M0,0 H560 V60 Q420,80 300,50 Q160,20 0,70 Z" fill="#9bd06b" stroke={INK} strokeWidth={4} />
      <path d="M0,250 V200 Q140,170 280,196 Q420,222 560,186 V250 Z" fill="#9bd06b" stroke={INK} strokeWidth={4} />
      <circle cx={430} cy={48} r={9} fill="#0038a8" stroke="#fff" strokeWidth={3} /><text x={430} y={34} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke">COLONIA</text>
      <circle cx={120} cy={206} r={9} fill="#74acdf" stroke="#fff" strokeWidth={3} /><text x={120} y={240} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke">BUENOS AIRES</text>
      <path d="M430,60 Q300,120 130,196" stroke="#fff" strokeWidth={4} strokeDasharray="10 10" fill="none" opacity={0.8} />
      <g transform={`translate(${lerp(430, 130, u)},${lerp(60, 196, u) + Math.sin(f * 0.2) * 3 - 8 + 40 * Math.sin(u * Math.PI) * 0.6}) rotate(${-20})`}>
        <path d="M-34,0 H34 L24,16 H-24 Z" fill="#fff" stroke={INK} strokeWidth={3} /><rect x={-18} y={-14} width={34} height={14} rx={3} fill="#e63946" stroke={INK} strokeWidth={3} /><rect x={-6} y={-24} width={8} height={10} fill={INK} />
      </g>
      <text x={280} y={140} textAnchor="middle" fontFamily="Lilita" fontSize={22} fill="#e9f4ff" opacity={0.85}>RÍO DE LA PLATA</text>
    </svg>
    <div style={{background: '#fffdf3', padding: '4px 0', textAlign: 'center', fontFamily: 'Lilita', fontSize: 36, color: INK, borderTop: `4px solid ${INK}`}}>FERRY · ~1 H 15 MIN</div>
  </div>;
};
const SkyTint: React.FC<{u: number}> = ({u}) => u <= 0 ? null : <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H * 0.62, background: `linear-gradient(${u > 0.6 ? '#141a46' : '#4a2a6a'}, rgba(255,120,60,${0.5 * (1 - u)}))`, opacity: Math.min(0.85, u * 0.9), mixBlendMode: 'multiply'}} />;
const hideAfter = (ls: Line[], l: Line) => { const i = ls.indexOf(l); const nx = ls.slice(i + 1).find((m) => m.o.msgs || m.o.posts); return nx ? nx.start - 4 : l.end + 120; };

// ================================================================== ROOM (Argentina: patio, microcentro, terrace)
const CANCEL: Record<string, string> = {BR: 'Copacabana, desculpa', ES: 'Tengo mis campanadas', MX: '¡No puedo, güey!', CL: 'Fuegos en Valparaíso', IT: 'Cenone con la nonna', UY: 'Festejo MEJOR en casa'};
const POSTS: Record<string, string> = {AU: '¡Feliz 2027 desde Sídney!', JP: '¡Feliz 2027 desde Tokio!', KR: '¡Feliz 2027 desde Seúl!'};
export const buildRoom = (s: any, f: number): Built => {
  const k = f - s.start; const office = !!s.p.office; const gy = office ? 1000 : 965; const R = office ? 104 : 110;
  const acts: Record<string, P> = {}; const items: React.ReactNode[] = []; const scr: React.ReactNode[] = []; const wscr: React.ReactNode[] = [];
  const ls = sceneLines(s); const run = opt(s, 'run'); const arrive = opt(s, 'arrive'); const alone = !!s.p.alone;
  const papers = opt(s, 'papers');
  let x = alone ? 1100 : office ? 760 : 820; const ex: any = {acc: []};
  if (k < 80 && !s.p.montage && !alone && s.start > 0) { const tr = travel('AR', k, 0, x - 340, gy, x, gy, 1.2); x = tr.x; ex.lift = tr.lift; ex.sx = tr.sx; ex.sy = tr.sy; ex.rot = tr.rot; }
  for (const l of ls) {
    if (l.spk !== 'AR') continue; const kk = f - l.start;
    if (l.o.hop && kk >= 0 && kk < 70) { const j = jump((kk - 8) / 32, 90); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
    if (l.o.papers && kk >= 0 && kk < l.end - l.start + 40) { const ph = (kk % 26) / 26; ex.rot = Math.sin(ph * Math.PI * 2) * 9; ex.sy = (ex.sy || 1) * (1 + 0.04 * Math.sin(ph * Math.PI * 2)); }
    if (l.o.sleepy && kk >= 0) { const w = clamp(kk / 50) * (1 - clamp((f - (optLine('doorbell')?.start || 1e9) - 6) / 8)); ex.rot = (ex.rot || 0) - 14 * w; ex.dy = (ex.dy || 0) + 8 * w; }
  }
  const db = opt(s, 'doorbell'); if (db && f >= db.start + 8 && f < db.start + 40) { const j = jump((f - db.start - 8) / 22, 60); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
  if (run && f >= run.start + 40) { const tr = travel('AR', f, run.start + 40, x, gy, 2300, gy, 2.4); x = tr.x; ex.lift = tr.lift; ex.sx = tr.sx; ex.sy = tr.sy; ex.rot = tr.rot; }
  const e = exprOf('AR', f, s, alone ? 'sad' : 'normal');
  // Uruguay arrives on the terrace
  let ux = -300; const uex: any = {acc: []};
  if (arrive) {
    const t0 = arrive.start - 30; if (f >= t0) { const tr = travel('UY', f, t0, -200, gy, 760, gy, 1.5); ux = tr.x; uex.lift = tr.lift; uex.sx = tr.sx; uex.sy = tr.sy; uex.rot = tr.rot; }
    for (const l of ls) { if (l.spk !== 'UY') continue; const kk = f - l.start; if (kk >= 0 && kk < 50 && l !== arrive) { const j = jump((kk - 6) / 30, 50); uex.dy = j.dy; uex.sx = j.sx; uex.sy = j.sy; } }
    const g1 = opt(s, 'guest1'); if (g1 && f >= g1.start) { const kk = f - g1.start; if (kk < 60) { const j = jump((kk - 4) / 26, 70); uex.dy = j.dy; } }
  }
  const lookAR = ux > -100 ? -1 : x > 1250 ? 1 : 0;
  items.push(<Char key="AR" a={{c: 'AR', x, y: gy - R * 0.98, r: R, e, look: lookAR}} f={f} ex={ex} />);
  acts.AR = {x, y: gy - R * 0.98 + (ex.dy || 0) - (ex.lift || 0), r: R};
  if (arrive && ux > -250) { items.push(<Char key="UY" a={{c: 'UY', x: ux, y: gy - R * 0.98, r: R * 0.97, e: exprOf('UY', f, s, 'happy'), look: 1}} f={f} ex={uex} />); acts.UY = {x: ux, y: gy - R * 0.98 + (uex.dy || 0) - (uex.lift || 0), r: R}; }
  for (const l of ls) {
    const kk = f - l.start; const nT = Math.round((l.end - l.start) / 3.2);
    if (l.o.thermo) scr.push(<Thermo key="th" x={60} y={200} f={f} k={kk} t0={l.start} />);
    if (l.o.props) scr.push(<Checklist key="ck" x={1440} y={250} f={f} l={l} title="LISTA PARA LA FIESTA" items={['PARRILLA', 'SIDRA FRÍA', 'PAN DULCE', 'COHETES']} out={(ls.find((m) => m.o.buzz) || l).start + 10} />);
    if (l.o.buzz) scr.push(<Phone key={'ph' + l.id} x={1560} y={660} f={f} k={kk} />);
    if (l.o.msgs) { const out = hideAfter(ls, l); if (f < out) l.o.msgs.split(',').forEach((c: string, i: number) => scr.push(<Toast key={l.id + c} f={f} t0={l.start + i * nT} c={c} i={i} txt={CANCEL[c] || '¡Perdón!'} />)); }
    if (l.o.posts) { const out = hideAfter(ls, l); if (f < out) l.o.posts.split(',').forEach((c: string, i: number) => scr.push(<Toast key={l.id + c} f={f} t0={l.start + i * nT} c={c} i={i} txt={POSTS[c] || '¡Feliz 2027!'} stamp="YA EN 2027 ✔" scol="#1e9e3e" />)); }
    if (l.o.zero) scr.push(<Stamp key={'z' + l.id} x={960} y={330} k={f - l.end + 30} text="0 INVITADOS" size={80} />);
    if (l.o.ring) { scr.push(<Phone key={'r' + l.id} x={acts.AR.x + 210} y={640} f={f} k={kk} ring />); scr.push(<Burst key={'rb' + l.id} x={1350} y={330} k={kk - 10} text="¡RING RING!" size={64} col="#06d6a0" />); }
    if (l.o.run) scr.push(<Burst key="runb" x={1300} y={420} k={kk - 30} text="¡AL CENTRO!" size={70} col="#ff8a00" />);
    if (l.o.hop && s.p.montage) scr.push(<Burst key={'hb' + l.id} x={1350} y={360} k={kk - 6} text="¡ASADO PARA UNO!" size={56} col="#ffd166" life={70} />);
    if (l.o.papers) { scr.push(<Burst key="pb" x={1320} y={380} k={kk - 12} text="¡CHAU, PAPELES!" size={66} col="#ffffff" life={80} />);
      if (kk >= 0) wscr.push(<svg key="pthrow" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={H}>{Array.from({length: 14}, (_, i) => { const t = ((kk + i * 9) % 60) / 60; const a = -1.2 - hash(i) * 0.9; const d = t * (260 + hash(i + 3) * 200);
        return <rect key={i} x={x + Math.cos(a) * d - 14} y={gy - R * 1.6 + Math.sin(a) * d + t * t * 260} width={28} height={36} fill="#fff" stroke="#6b6883" strokeWidth={1.5} transform={`rotate(${t * 400 + i * 40} ${x + Math.cos(a) * d} ${gy - R * 1.6 + Math.sin(a) * d + t * t * 260})`} opacity={1 - t * 0.3} />; })}</svg>); }
    if (l.o.cabalas && kk >= 0) { const d = l.end - l.start; scr.push(<div key="cab" style={{position: 'absolute', left: 1240, top: 230, display: 'flex', flexDirection: 'column', gap: 16}}>{[['ROPA INTERIOR ROSA', 0], ['12 UVAS', 1], ['VALIJA', 2]].map(([t, i]: any) => { const k2 = kk - Math.round(d * (0.02 + i * 0.3)); if (k2 < 0) return <div key={t} style={{height: 104}} />;
      return <div key={t} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '8px 18px', width: 520, background: '#fffdf3', border: `4px solid ${INK}`, borderRadius: 16, boxShadow: '0 6px 0 rgba(0,0,0,.3)', transform: `scale(${back(k2 / 12)}) rotate(${(i - 1) * 2}deg)`, height: 88, boxSizing: 'border-box'}}>
        {i === 0 ? <Briefs s={0.8} col="#ff7eb6" /> : i === 1 ? <Grapes s={0.8} /> : <Suitcase s={0.8} />}<div style={{fontFamily: 'Lilita', fontSize: 34, color: INK, flex: 1}}>{t}</div><div style={{fontFamily: 'Lilita', fontSize: 46, color: '#1e9e3e', transform: `scale(${2 - eOut(clamp((k2 - 8) / 10))})`, opacity: clamp((k2 - 8) / 4)}}>✔</div></div>; })}</div>); }
    if (l.o.chairs && kk >= 0 && f < (optLine('doorbell')?.start || 1e9)) scr.push(<Stamp key="ch" x={1290} y={300} k={kk - 30} text="12 SILLAS · 0 INVITADOS" size={50} col="#e01e37" />);
    if (l.o.doorbell && kk >= 0) { scr.push(<Burst key="dd" x={520} y={360} k={kk - 4} text="¡DING DONG!" size={84} col="#ffd166" life={90} />);
      if (kk < 18) scr.push(<div key="dfl" style={{position: 'absolute', inset: 0, background: '#fff', opacity: (1 - kk / 18) * 0.25}} />); }
    if (l.o.boat && f < l.end + 90) scr.push(<Ferry key="fe" f={f} k={kk} x={1290} y={250} />);
    if (l.o.guest1) scr.push(<Burst key="g1" x={960} y={330} k={kk - 10} text="¡1 INVITADO!" size={90} col="#06d6a0" life={100} />);
  }
  if (papers) wscr.push(<Papers key="prain" f={f} k={f - papers.start - 10} n={80} op={clamp((s.end - 20 - f) / 30)} />);
  // montage: afternoon → dusk on the patio
  const clk = clockAt(f); const darkU = s.p.montage ? clamp((clk - 1000) / 220) : 0;
  const keys: [number, Cam, number?][] = [[s.start, {x: 960, y: 560, z: 1.0}], [s.start + 30, {x: 940, y: gy - 360, z: 1.1}, 320]];
  if (office) keys.splice(1, 1, [s.start + 30, {x: 900, y: gy - 380, z: 1.08}, 320]);
  if (alone) { keys.splice(0, 2, [s.start, {x: 1080, y: 620, z: 1.18}], [s.start + 20, {x: 1060, y: gy - 380, z: 1.26}, 360]); if (db) keys.push([db.start, {x: 960, y: 560, z: 1.0}, 50]); if (arrive) keys.push([arrive.start + 30, {x: 930, y: gy - 360, z: 1.1}, 160]); }
  if (run) keys.push([run.start + 40, {x: 1150, y: gy - 360, z: 1.06}, 120]);
  const cam = camKeys(f, keys);
  const filter = alone ? 'brightness(0.92) saturate(1.02)' : `brightness(${1 - darkU * 0.45}) saturate(${1 - darkU * 0.2})`;
  const clkEl = s.p.montage ? <AClock key="ac" x={520} y={250} r={86} m={clk} k={k - 10} /> : null;
  const lamp = darkU > 0.3 ? <div key="lamp" style={{position: 'absolute', left: 0, top: 0, width: W, height: H, background: 'radial-gradient(circle at 900px 700px, rgba(255,200,120,.25), rgba(0,0,0,0) 45%)', opacity: darkU}} /> : null;
  const heat = s.p.heat ? <div key="heat" style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 85% 8%, rgba(255,220,120,.35), rgba(0,0,0,0) 40%)'}} /> : null;
  return {cam, plate: s.p.plate, filter, acts, world: <><SkyTint u={darkU} />{clkEl}{items}{wscr}</>, screen: <>{heat}{lamp}{scr}</>};
};

// ================================================================== MAP (time zones: Tokyo vs Buenos Aires, then the UTC−3 club)
const geoW: any = feature(WORLD as any, (WORLD as any).objects.countries);
const proj = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2 + 30]);
const gpath = geoPath(proj);
const WP = geoW.features.filter((ft: any) => ft.id !== '010').map((ft: any) => ({id: String(ft.id), d: gpath(ft) || ''}));
const SAM = ['032', '858', '600', '152', '076'];
const SAC: Record<string, string> = {'032': 'AR', '858': 'UY', '600': 'PY', '152': 'CL', '076': 'BR'};
const pt = (lon: number, lat: number) => proj([lon, lat]) as [number, number];
export const buildMap = (s: any, f: number): Built => {
  const a = sceneLines(s); const l7 = a[0], l8 = a[1], l9 = a[2];
  const d8 = l8.end - l8.start; const zT = (i: number) => l8.start + d8 * (0.3 + i * 0.1);
  const order = ['AR', 'UY', 'PY', 'CL', 'BR'];
  const fillOf = (id: string) => { const c = SAC[id]; if (!c) return '#e9dcb4'; const i = order.indexOf(c); const kk = f - zT(i); return kk >= 0 ? '#ffd166' : '#e9dcb4'; };
  const pulse = (id: string) => { const c = SAC[id]; if (!c) return 0; const kk = f - zT(order.indexOf(c)); return kk >= 0 && kk < 20 ? Math.sin((kk / 20) * Math.PI) : 0; };
  const ba = pt(-58.4, -34.6), tk = pt(139.7, 35.7), sa = pt(-60, -24);
  const cam = camKeys(f, [[s.start, {x: 960, y: 560, z: 1.05}], [l7.start + 10, {x: 960, y: 540, z: 1.0}, 160], [l8.start, {x: sa[0], y: sa[1], z: 2.45}, 170], [l9.end - 40, {x: sa[0] + 10, y: sa[1], z: 2.3}, 200]]);
  const midX = tk[0];
  const k7 = f - l7.start; const showWorld = f < l8.start + 30;
  const fwK = f - l9.start; const alone = l9.start + Math.round((l9.end - l9.start) * 0.55);
  const world = <>
    <div style={{position: 'absolute', left: -200, top: -200, width: W + 400, height: H + 400, background: 'linear-gradient(#2a8fd6,#1c6fb3)'}} />
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={H}>
      <defs><pattern id="wv" width={60} height={30} patternUnits="userSpaceOnUse"><path d="M0,15 q15,-8 30,0 t30,0" stroke="#ffffff" strokeWidth={1.5} fill="none" opacity={0.18} /></pattern></defs>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#wv)" />
      {WP.map((p: any) => <path key={p.id} d={p.d} fill={fillOf(p.id)} stroke={INK} strokeWidth={SAM.includes(p.id) ? 0.9 : 0.7} strokeLinejoin="round" transform={pulse(p.id) ? `translate(0,${-pulse(p.id) * 3})` : undefined} />)}
      {showWorld && k7 >= 0 && <g opacity={clamp((l8.start + 30 - f) / 25)}>
        <rect x={midX} y={0} width={W - midX} height={H} fill="#0b1236" opacity={0.18 * clamp(k7 / 30)} />
        <line x1={midX} x2={midX} y1={0} y2={H} stroke="#ffd166" strokeWidth={5} opacity={clamp(k7 / 30)} />
      </g>}
    </svg>
    {showWorld && k7 >= 20 && <>
      <Pin x={tk[0]} y={tk[1]} k={k7 - 20} c="JP" t1="TOKIO" t2="00:00 · ¡2027!" col="#ffd166" f={f} fw />
      <Pin x={ba[0]} y={ba[1]} k={k7 - 50} c="AR" t1="BUENOS AIRES" t2="12:00 · ☀" col="#ffffff" f={f} />
    </>}
    {f >= l8.start && order.map((c, i) => { const kk = f - zT(i); if (kk < 0) return null; const p = pt(...(CC[c] as [number, number]));
      return <div key={c} style={{position: 'absolute', left: p[0], top: p[1], transform: `translate(-50%,-50%) scale(${back(kk / 12) / 2.4})`}}><FlagDot c={c} s={78} /></div>; })}
    {fwK >= 0 && f < alone && order.map((c, i) => { const p = pt(...(CC[c] as [number, number])); const t = (fwK + i * 13) % 50; const u = t / 50;
      return <svg key={'fw' + c} style={{position: 'absolute', left: p[0] - 40, top: p[1] - 70, overflow: 'visible'}} width={80} height={80}>{Array.from({length: 10}, (_, j) => { const an = (j / 10) * Math.PI * 2; return <line key={j} x1={40 + Math.cos(an) * u * 8} y1={30 + Math.sin(an) * u * 8} x2={40 + Math.cos(an) * u * 26} y2={30 + Math.sin(an) * u * 26} stroke={['#ff4d6d', '#ffd166', '#4fc3ff', '#06d6a0', '#fff'][i]} strokeWidth={2.4} opacity={1 - u} strokeLinecap="round" />; })}</svg>; })}
    {f >= alone && order.map((c, i) => { const kk = f - alone - i * 6; if (kk < 0) return null; const p = pt(...(CC[c] as [number, number]));
      return <svg key={'h' + c} style={{position: 'absolute', left: p[0] - 16, top: p[1] - 34, overflow: 'visible', transform: `scale(${back(kk / 10)})`, transformOrigin: '16px 30px'}} width={32} height={32}><path d="M3,15 L16,4 L29,15 V29 H3 Z" fill="#fffdf3" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" /><rect x={12} y={19} width={8} height={10} fill="#e9c46a" stroke={INK} strokeWidth={1.5} /></svg>; })}
  </>;
  const k8 = f - (zT(4) + 20);
  const scr = <>
    {k8 >= 0 && f < l9.end + 10 && <div style={{position: 'absolute', left: 80, top: 210, transform: `scale(${back(k8 / 14)}) rotate(-4deg)`, fontFamily: 'Lilita', fontSize: 120, color: '#ffd166', WebkitTextStroke: `7px ${INK}`, textShadow: `0 9px 0 ${INK}`, lineHeight: 1}}>UTC−3<div style={{fontSize: 46, color: '#fff', WebkitTextStroke: `5px ${INK}`}}>¡LA MISMA HORA!</div></div>}
    {fwK >= 20 && f < alone && <Stamp x={1420} y={300} k={fwK - 20} text="¡EL MISMO SEGUNDO!" col="#1e9e3e" size={54} />}
    {f >= alone && <Stamp x={1400} y={300} k={f - alone - 10} text="...CADA UNO EN SU CASA" col="#e01e37" size={50} />}
  </>;
  return {cam, acts: {}, world, screen: scr, noBubble: true};
};
const Pin: React.FC<{x: number; y: number; k: number; c: string; t1: string; t2: string; col: string; f: number; fw?: boolean}> = ({x, y, k, c, t1, t2, col, f, fw}) => {
  const flip = x > 1400;
  if (k < 0) return null; const s = back(k / 14);
  return <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 0'}}>
    {fw && Array.from({length: 3}, (_, i) => { const t = ((k + i * 23) % 70) / 70; return <div key={i} style={{position: 'absolute', left: -60 + i * 50 - t * 10, top: -150 - i * 10, width: 120 * t, height: 120 * t, marginLeft: -60 * t, marginTop: -60 * t, borderRadius: '50%', border: `5px dotted ${['#ff4d6d', '#ffd166', '#4fc3ff'][i]}`, opacity: 1 - t}} />; })}
    <div style={{position: 'absolute', left: -10, top: -10, width: 20, height: 20, borderRadius: 10, background: '#e63946', border: `4px solid ${INK}`}} />
    <div style={{position: 'absolute', ...(flip ? {right: 18} : {left: 18}), top: -96, display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px 6px 8px', background: '#fffdf3', border: `4px solid ${INK}`, borderRadius: 40, boxShadow: '0 6px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap'}}>
      <FlagDot c={c} s={52} /><div><div style={{fontFamily: 'Lilita', fontSize: 26, color: INK, lineHeight: 1}}>{t1}</div><div style={{fontFamily: 'Lilita', fontSize: 30, color: col === '#ffd166' ? '#c1121f' : '#1c6fb3', lineHeight: 1.1}}>{t2}</div></div></div>
  </div>;
};

// ================================================================== CALL (video call UI) — Argentina watches in the foreground
const TZ: Record<string, number> = {IT: 1, ES: 1, UY: -3, BR: -3, CL: -3};
const ACC: Record<string, string[]> = {IT: ['chefhat'], ES: [], UY: [], BR: ['shades'], CL: ['cap']};
const midFrame = (c: string) => { if (c === 'IT' || c === 'ES') { const l = LINES.find((l) => l.o.mid === 'IT'); return l ? l.start : 1e9; } return 1e9; };
const Tile: React.FC<{c: string; plate: string; x: number; y: number; w: number; h: number; f: number; t0: number; s: any}> = ({c, plate, x, y, w, h, f, t0, s}) => {
  const k = f - t0; const ring = 46; const open = eIO(clamp((k - ring) / 22));
  const hang = sceneLines(s).find((l) => l.o.hang && l.spk === c); const hk = hang ? f - hang.end : -1; const closing = hang && hk >= 0 ? eIO(clamp(hk / 18)) : 0;
  const mf = midFrame(c); const isMid = f >= mf; const mk = f - mf;
  const lm = clockAt(f) + ((TZ[c] ?? -3) + 3) * 60; const shown = isMid ? Math.max(1440, lm) : Math.min(lm, 1439);
  const date = isMid ? '1 ENE' : '31 DIC';
  const R = Math.min(w, h) * 0.2;
  const ex: any = {acc: [...(ACC[c] || []), ...(isMid ? ['partyhat'] : [])]}; const ls = sceneLines(s);
  for (const l of ls) { const kk = f - l.start;
    if (l.spk === c && kk >= 0 && kk < 50) { const j = jump((kk - 6) / 30, R * 0.5); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; } }
  if (isMid && mk < 200) { const ph = ((mk + c.length * 9 + (c === 'ES' ? 17 : 0)) % 40) / 40; const j = jump(ph * 1.2 - 0.1, R * 0.7); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
  const e: Expr = exprOf(c, f, s, talking(c, f) ? 'laugh' : isMid ? 'laugh' : c === 'UY' ? 'smug' : 'happy');
  const tone = s.p.night ? 'brightness(0.9)' : '';
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h + 64, transform: `scale(${(0.85 + 0.15 * back(clamp(k / 16))) * (1 - closing * 0.9)})`, opacity: clamp(k / 8) * (1 - closing)}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: 58, background: 'linear-gradient(#2b2d3a,#1d1f29)', border: `5px solid ${INK}`, borderBottom: 'none', borderRadius: '22px 22px 0 0', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', boxSizing: 'border-box'}}>
      <FlagDot c={c} s={36} /><div style={{fontFamily: 'Lilita', fontSize: w > 900 ? 28 : 24, color: '#fff', letterSpacing: 1, whiteSpace: 'nowrap'}}>{NAME[c]}</div>
      {w > 900 && <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 18, color: '#9aa3c7'}}>· {CITY[c]}</div>}
      <div style={{flex: 1}} />
      {open > 0.5 && <div style={{display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'Lilita', fontSize: 18, color: '#ff5a5a'}}><div style={{width: 12, height: 12, borderRadius: 6, background: '#ff3b3b', opacity: Math.floor(f / 20) % 2 ? 0.3 : 1}} />EN VIVO</div>}
      <div style={{marginLeft: 8, padding: '0 8px', background: isMid ? '#1e9e3e' : '#3a3b48', borderRadius: 6, fontFamily: 'Lilita', fontSize: 18, color: '#fff'}}>{date}</div>
      <div style={{marginLeft: 6, padding: '0 10px', background: '#0b0c10', borderRadius: 6, fontFamily: 'Lilita', fontSize: 28, color: isMid ? '#ffd166' : '#ff3b3b', textShadow: `0 0 8px ${isMid ? '#ffd166' : '#ff3b3b'}`, transform: `scale(${mk >= 0 && mk < 20 ? 1 + 0.3 * Math.sin((mk / 20) * Math.PI) : 1})`}}>{fmt(shown)}</div>
    </div>
    <div style={{position: 'absolute', left: 0, top: 58, width: w, height: h, overflow: 'hidden', border: `5px solid ${INK}`, borderRadius: '0 0 22px 22px', boxSizing: 'border-box', background: '#141622'}}>
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${open * 120}% at 50% 60%)`}}>
        <Img src={staticFile(`bg/${plate}.jpg`)} style={{position: 'absolute', left: -w * 0.06, top: -h * 0.04, width: w * 1.12, height: h * 1.12, objectFit: 'cover', transform: `scale(${1 + 0.05 * clamp(k / 900)})`, filter: `${tone} ${isMid ? 'brightness(1.06)' : 'brightness(0.96)'}`}} />
        {isMid && <Fireworks t={mk} n={5} area={[w * 0.08, h * 0.05, w * 0.92, h * 0.42]} seed={c.charCodeAt(0) + c.length} big={w / 1500} />}
        {c === 'CL' && <Fireworks t={k + 40} n={4} area={[w * 0.1, h * 0.05, w * 0.9, h * 0.35]} seed={9} big={w / 1700} op={0.8} />}
        <TileGag c={c} f={f} w={w} h={h} s={s} />
        <div style={{position: 'absolute', left: -x, top: -y - 58}}>
          <Char a={{c, x: x + w / 2, y: y + 58 + h * 0.86 - R * 0.98, r: R, e, look: 0}} f={f} ex={ex} />
        </div>
        {isMid && mk < 70 && <div style={{position: 'absolute', left: 0, right: 0, top: h * 0.12, textAlign: 'center', fontFamily: 'Lilita', fontSize: w * 0.075, color: '#ffd166', WebkitTextStroke: `4px ${INK}`, transform: `scale(${back(mk / 14)})`, opacity: clamp((70 - mk) / 12)}}>00:00!</div>}
      </div>
      {open < 1 && <div style={{position: 'absolute', inset: 0, opacity: 1 - open, background: 'radial-gradient(circle at 50% 45%, #3b3f5c, #15172a)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
        <div style={{transform: `scale(${1 + 0.08 * Math.sin(f * 0.25)})`, borderRadius: '50%', boxShadow: `0 0 0 ${10 + 8 * Math.sin(f * 0.25)}px rgba(47,179,68,.35)`}}><FlagDot c={c} s={Math.min(170, h * 0.32)} /></div>
        <div style={{fontFamily: 'Lilita', fontSize: 40, color: '#fff'}}>{NAME[c]}</div>
        <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 24, color: '#9aa3c7', letterSpacing: 2}}>VIDEOLLAMADA ENTRANTE...</div>
      </div>}
    </div>
  </div>;
};
const TileGag: React.FC<{c: string; f: number; w: number; h: number; s: any}> = ({c, f, w, h, s}) => {
  const ls = sceneLines(s); const g: React.ReactNode[] = [];
  for (const l of ls) { const kk = f - l.start; const live = kk >= 0 && f < l.end + 60;
    const pop = (node: React.ReactNode, key: string, px: number, py: number) => g.push(<div key={key} style={{position: 'absolute', left: px, top: py, transform: `scale(${back(kk / 12)}) rotate(${Math.sin(f * 0.08) * 6}deg)`}}>{node}</div>);
    if (l.o.red && c === 'IT' && live) pop(<Briefs s={w / 700} col="#e01e37" />, 'red', w * 0.62, h * 0.32);
    if (l.o.panettone && c === 'IT' && kk >= 0) pop(<Panettone s={w / 700} />, 'pan', w * 0.64, h * 0.36);
    if (l.o.mate && c === 'UY' && kk >= 0) pop(<Mate s={w / 800} />, 'mate', w * 0.68, h * 0.38);
    if (l.o.lentils && c === 'CL' && live) pop(<Lentils s={w / 800} />, 'len', w * 0.66, h * 0.5);
  }
  return <>{g}</>;
};
export const buildCall = (s: any, f: number): Built => {
  const k = f - s.start; const ls = sceneLines(s); const list: string[] = s.p.callers; const t0 = s.start;
  const one = {x: 560, y: 96, w: 1200, h: 620}; const two = [{x: 470, y: 150, w: 700, h: 480}, {x: 1190, y: 150, w: 700, h: 480}];
  const tiles = list.length === 2 ? two : [one];
  const plates = [s.p.cplate, s.p.cplate2 || s.p.cplate];
  const tone = s.p.night ? 'brightness(0.5) saturate(0.85) hue-rotate(10deg)' : s.p.dusk ? 'brightness(0.68) sepia(0.35) saturate(1.2) hue-rotate(-14deg)' : 'brightness(0.75)';
  const acts: Record<string, P> = {}; const fg: React.ReactNode[] = [];
  { const x = 250; const y = 1010; const R = 124; const ex: any = {acc: []};
    for (const l of ls) { const kk = f - l.start;
      if (l.spk === 'AR' && kk >= 0 && kk < 60) { const j = jump((kk - 6) / 30, l.o.expr === 'sad' ? 0 : 40); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
      if (l.o.hands && kk >= 0 && kk < l.end - l.start + 20) { ex.rot = Math.sin(kk * 0.35) * 12; }
    }
    const e: Expr = exprOf('AR', f, s, 'happy');
    fg.push(<Char key="AR" a={{c: 'AR', x, y: y - R * 0.98, r: R, e, look: 1, lookY: -1}} f={f} ex={ex} />);
    acts.AR = {x: x + (ex.dx || 0), y: y - R * 0.98 + (ex.dy || 0) - (ex.lift || 0), r: R};
  }
  const tl = list.map((c, i) => <Tile key={c} c={c} plate={plates[i]} {...tiles[i]} f={f} t0={t0 + i * 10} s={s} />);
  for (const [i, c] of list.entries()) { const t = tiles[i]; const R = Math.min(t.w, t.h) * 0.2; acts[c] = {x: t.x + t.w / 2, y: t.y + 58 + t.h * 0.86 - R * 1.6, r: R}; }
  const gx: React.ReactNode[] = [];
  for (const l of ls) { const kk = f - l.start;
    if (l.o.hands && kk >= 0) gx.push(<Burst key="hd" x={1180} y={860} k={kk - 6} text="¡CON LAS MANOS!" size={62} col="#ffd166" life={80} />);
    if (l.o.hang && kk >= 0) gx.push(<Stamp key="hg" x={1160} y={420} k={f - l.end - 14} text="LLAMADA FINALIZADA" col="#e01e37" size={52} />);
    if (l.o.mid && kk >= 0 && kk < 30) gx.push(<div key={'mf' + l.id} style={{position: 'absolute', inset: 0, background: '#fff', opacity: (1 - kk / 30) * 0.35}} />);
  }
  return {cam: {x: 960, y: 540, z: 1}, acts, world: null, plate: undefined, screen: <>
    <Img src={staticFile(`bg/${s.p.plate}.jpg`)} style={{position: 'absolute', left: -60, top: -40, width: W + 120, height: H + 80, filter: `blur(7px) ${tone}`, transform: `scale(${1 + 0.02 * Math.sin(k * 0.004)})`}} />
    {tl}{gx}{fg}
  </>, bubScale: 0.95};
};

// ================================================================== MIDNIGHT: Buenos Aires terrace, Argentina + Uruguay
const CountDown: React.FC<{l: Line; f: number}> = ({l, f}) => {
  const k = f - l.start; if (k < -30 || f > l.end + 6) return null;
  const beats = l.beats || [0, 50, 100, 150, 200]; let i = -1; for (let j = 0; j < beats.length; j++) if (k >= beats[j] - 2) i = j;
  const n = 5 - Math.max(0, i); const kk = i >= 0 ? k - beats[i] : 0; const s = i >= 0 ? 1.5 - 0.5 * eOut(kk / 12) : 0.8;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <div style={{padding: '6px 40px', background: 'linear-gradient(#17171c,#0c0c10)', border: '6px solid #3a3a44', borderRadius: 20, boxShadow: '0 10px 0 rgba(0,0,0,.45), 0 0 60px rgba(255,59,59,.35)', transform: `scale(${s})`}}>
      <span style={{fontFamily: 'Lilita', fontSize: 170, color: '#ff3b3b', textShadow: '0 0 30px #ff3b3b, 0 0 70px #ff3b3b88', letterSpacing: 8}}>{i < 0 ? '...' : n}</span>
    </div>
  </div>;
};
const NYTitle: React.FC<{k: number; sub: string; line2?: string}> = ({k, sub, line2}) => k < 0 || k > 360 ? null : <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: clamp((360 - k) / 30)}}>
  <div style={{transform: `scale(${back(k / 22)}) rotate(-2deg)`, fontFamily: 'Lilita', fontSize: 140, lineHeight: 1, color: '#ffd166', WebkitTextStroke: `8px ${INK}`, textShadow: `0 12px 0 ${INK}`}}>{line2 || '¡FELIZ AÑO NUEVO!'}</div>
  <div style={{marginTop: 22, display: 'inline-block', transform: `scale(${back((k - 18) / 16)})`, padding: '6px 26px', background: INK, borderRadius: 12, fontFamily: 'Lilita', fontSize: 48, color: '#fff', letterSpacing: 3}}>{sub}</div>
</div>;
const warp = (k: number) => k < 0 ? k : k < 150 ? k * 0.3 : 45 + (k - 150) * lerp(0.3, 1, clamp((k - 150) / 60));
const SIM = ['AR', 'UY', 'PY', 'CL', 'BR'];
const SimGrid: React.FC<{f: number; gk: number; out: number}> = ({f, gk, out}) => {
  if (gk < 0 || f > out) return null; const o = clamp((out - f) / 14);
  return <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', gap: 18, opacity: o}}>{SIM.map((c, i) => { const kk = gk - i * 7; if (kk < 0) return <div key={c} style={{width: 300}} />;
    const j = jump(((kk + i * 13) % 50) / 34 - 0.2, 22);
    return <div key={c} style={{position: 'relative', width: 300, height: 220, transform: `scale(${back(kk / 12)})`, background: '#141622', border: `5px solid ${INK}`, borderRadius: 16, overflow: 'hidden', boxShadow: '0 6px 0 rgba(0,0,0,.35)'}}>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${FLAGCOL[c] || '#3a5bd9'}, #15172a)`}} />
      <Fireworks t={kk + i * 20} n={3} area={[20, 10, 280, 90]} seed={i + 3} big={0.3} />
      <div style={{position: 'absolute', left: -800, top: -800}}><Char a={{c, x: 800 + 150, y: 800 + 120 + j.dy, r: 56, e: 'laugh'}} f={f} ex={{acc: ['partyhat'], sx: j.sx, sy: j.sy}} /></div>
      <div style={{position: 'absolute', left: 8, top: 6, padding: '0 8px', background: '#0b0c10', borderRadius: 6, fontFamily: 'Lilita', fontSize: 24, color: '#ffd166'}}>00:00</div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '2px 0', background: 'rgba(0,0,0,.6)', textAlign: 'center', fontFamily: 'Lilita', fontSize: 22, color: '#fff', letterSpacing: 1}}>{CITY[c] === 'RÍO DE JANEIRO' ? 'RÍO' : CITY[c] === 'VALPARAÍSO' ? 'SANTIAGO' : CITY[c]}</div>
    </div>; })}</div>;
};
export const buildMidnight = (s: any, f: number): Built => {
  const k = f - s.start; const ls = sceneLines(s); const gy = 965; const R = 112;
  const cd = ls.find((l) => l.o.cd)!; const boom = ls.find((l) => l.o.boom)!; const bk = f - boom.start; const after = bk >= 0;
  const grid = ls.find((l) => l.o.grid)!; const cider = ls.find((l) => l.o.cider)!; const gk = f - grid.start;
  const acts: Record<string, P> = {}; const items: React.ReactNode[] = [];
  ([['AR', 1080, 34], ['UY', 800, 27]] as [string, number, number][]).forEach(([c, x, per], i) => {
    const ex: any = {acc: after ? ['partyhat'] : []};
    if (after && bk < 320) { const w = warp(bk + i * 6); const ph = (w % per) / per; const j = jump(ph * 1.1 - 0.05, c === 'AR' ? 130 : 105); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; ex.rot = Math.sin(w * 0.1 + i) * 10; }
    for (const l of ls) { if (l.spk !== c || l.o.cd || l.o.boom) continue; const kk = f - l.start; if (kk >= 0 && kk < 50 && !(after && bk < 320)) { const j = jump((kk - 6) / 30, 50); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; } }
    if (!after && f >= cd.start - 20) { ex.sy = (ex.sy || 1) * (1 + 0.03 * Math.sin(f * 0.6 + i)); }
    const e: Expr = after && bk < 320 ? 'laugh' : f >= cd.start && !after ? 'shock' : exprOf(c, f, s, 'happy');
    items.push(<Char key={c} a={{c, x, y: gy - R * 0.98, r: c === 'UY' ? R * 0.97 : R, e, look: i === 0 ? -1 : 1, lookY: f >= cd.start && !after ? -1 : 0}} f={f} ex={ex} />);
    acts[c] = {x, y: gy - R * 0.98 + (ex.dy || 0), r: R};
  });
  const fwT = after ? warp(bk) : -1; const calm = f >= grid.start ? 0.6 : 1;
  const cam = camKeys(f, [[s.start, {x: 950, y: 620, z: 1.16}], [cd.start - 30, {x: 950, y: 600, z: 1.22}, 200], [boom.start, {x: 960, y: 520, z: 1.0}, 50], [grid.start + 10, {x: 960, y: 540, z: 1.0}, 60], [cider.start, {x: 960, y: 640, z: 1.12}, 160]]);
  const bright = after ? lerp(1.15, 1.0, clamp(bk / 60)) : 0.8;
  const flash = after && bk < 14 ? 1 - bk / 14 : 0;
  const ck = f - cider.start;
  return {cam, plate: s.p.plate, filter: `brightness(${bright}) saturate(${after ? 1.1 : 0.9})`, acts, shake: after && bk < 30 ? (30 - bk) / 6 : 0,
    world: <>{after && <Fireworks t={fwT} n={11} area={[80, 40, 1840, 430]} seed={5} op={calm} big={1.2} />}{items}</>,
    screen: <>
      <CountDown l={cd} f={f} />
      {!after && f >= cd.start - 60 && <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 ${200 + 60 * Math.sin(f * 0.2)}px rgba(0,0,0,.7)`}} />}
      <NYTitle k={f < grid.start ? bk : -1} sub="2027 · BUENOS AIRES · MONTEVIDEO" />
      {after && <Confetti k={warp(bk)} n={90} />}
      <SimGrid f={f} gk={gk} out={cider.start + 20} />
      {ck >= 0 && <Burst x={1350} y={420} k={ck - 8} text="¡POP!" size={110} col="#ffd166" life={70} />}
      {flash > 0 && <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} />}
    </>};
};

// ================================================================== FINALE + QUESTION
export const buildFinale = (s: any, f: number): Built => {
  const k = f - s.start; const ls = sceneLines(s); const R = 112; const gy = 965;
  const ddl = ls.find((l) => l.o.ddl)!; const fight = ls.find((l) => l.o.fact === 'ddl')!; const dk = f - ddl.start;
  const end = ls[ls.length - 1]; const peace = f >= (ls.find((l) => l.spk === 'UY' && l !== ddl)?.start || 1e9);
  const tug = dk >= 40 && !peace ? Math.sin((dk - 40) * 0.12) * 34 : 0;
  const acts: Record<string, P> = {}; const items: React.ReactNode[] = [];
  (['AR', 'UY'] as const).forEach((c, i) => {
    const x = (i === 0 ? 1190 : 730) + (dk >= 40 && !peace ? tug * 0.6 : 0); const ex: any = {acc: ['partyhat']};
    if (dk >= 40 && !peace) ex.rot = (i === 0 ? 8 : -8) + tug * 0.2;
    for (const l of ls) if (l.spk === c) { const kk = f - l.start; if (kk >= 0 && kk < 60) { const j = jump((kk - 6) / 30, l.o.hop ? 120 : 50); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; } }
    if (f >= end.start) { const ph = ((f - end.start + i * 11) % 44) / 44; const j = jump(ph * 1.4 - 0.2, 70); ex.dy = j.dy; ex.sx = j.sx; ex.sy = j.sy; }
    items.push(<Char key={c} a={{c, x, y: gy - R * 0.98, r: c === 'UY' ? R * 0.97 : R, e: exprOf(c, f, s, 'happy'), look: i === 0 ? -1 : 1}} f={f} ex={ex} />);
    acts[c] = {x, y: gy - R * 0.98 + (ex.dy || 0), r: R};
  });
  const jar = dk >= 10 ? <div style={{position: 'absolute', left: 960 - 90 + tug, top: gy - 225 + (dk < 30 ? (1 - eOut((dk - 10) / 20)) * -300 : 0), transform: `scale(${peace ? 1 : 1.05})`}}><DDL s={1.5} rot={tug * 0.4} /></div> : null;
  const cam = camKeys(f, [[s.start, {x: 960, y: 620, z: 1.15}], [ddl.start + 10, {x: 960, y: 640, z: 1.2}, 200], [fight.start, {x: 960, y: 600, z: 1.1}, 200], [end.start - 30, {x: 960, y: 560, z: 1.04}, 160]]);
  return {cam, plate: s.p.plate, filter: 'brightness(1.02)', acts, world: <><Fireworks t={k + 300} n={10} area={[60, 40, 1860, 420]} seed={21} big={1.1} />{items}{jar}</>,
    screen: <>{dk >= 50 && !peace && <Burst x={480} y={360} k={dk - 50} text="¡ES MÍO!" size={80} col="#ff4d6d" life={120} rot={-10} />}
      {dk >= 50 && !peace && <Burst x={1450} y={360} k={dk - 70} text="¡NO, MÍO!" size={80} col="#4fc3ff" life={100} rot={8} />}
      <Confetti k={k} n={40} speed={0.8} /></>};
};
export const buildQuestion = (s: any, f: number): Built => {
  const k = f - s.start;
  const items = (['AR', 'UY'] as const).map((c, i) => { const x = 560 + i * 800; const u = (k - i * 8) / 18; const j = jump(u, 160); const y = lerp(1300, 800, eOut(clamp(u * 1.5)));
    return <div key={c}><Char a={{c, x, y: y + j.dy, r: 150, e: 'smug', look: i === 0 ? 1 : -1}} f={f} ex={{acc: ['partyhat'], sx: j.sx, sy: j.sy}} />
      <div style={{position: 'absolute', left: x - 170, top: y + 165, width: 340, textAlign: 'center', fontFamily: 'Lilita', fontSize: 54, color: '#fff', WebkitTextStroke: `5px ${INK}`, opacity: clamp((k - 14) / 8)}}>{NAME[c]}</div></div>; });
  return {cam: {x: 960, y: 540, z: 1}, plate: 'ar_terrace', filter: 'blur(6px) brightness(0.5)', acts: {}, noBubble: true, world: null, screen: <>
    <Fireworks t={k + 200} n={6} seed={33} op={0.7} />{items}
    <div style={{position: 'absolute', left: 960 - 108, top: 560, transform: `scale(${back((k - 10) / 14)})`}}><DDL s={1.8} /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', transform: `scale(${back(k / 14)}) rotate(-2deg)`, fontFamily: 'Lilita', fontSize: 112, lineHeight: 1.05, color: '#ffd166', WebkitTextStroke: `7px ${INK}`, textShadow: `0 10px 0 ${INK}`}}>¿DE QUIÉN ES EL<br /><span style={{color: '#fff'}}>DULCE DE LECHE?</span></div>
  </>};
};

// ================================================================== DATO REAL card
const FACTC: Record<string, string> = {papeles: 'AR', utc3: 'AR', rosa: 'AR', pandulce: 'IT', italia: 'IT', mate: 'UY', brasil: 'BR', valpo: 'CL', lentejas: 'CL', ferry: 'UY', ddl: 'UY'};
const sceneType = (f: number) => { const s = SCENES.find((s: any) => s.start <= f && f < s.end); return s ? s.type : ''; };
export const FactCard: React.FC<{f: number}> = ({f}) => {
  const l = LINES.find((l) => l.o.fact && l.start <= f && f < l.end + 20); if (!l) return null;
  const [big, sub] = FACTS[l.o.fact]; const k = f - l.start; const out = clamp((l.end + 20 - f) / 12);
  const st = sceneType(f); const call = st === 'call';
  const top = call ? 150 : st === 'map' ? 610 : 190; const left = call ? 600 : st === 'map' ? 1110 : 580;
  return <div style={{position: 'absolute', left, top, width: 760, transform: `rotate(-1.2deg) scale(${(0.6 + 0.4 * back(k / 14)) * out * (call ? 0.85 : st === 'map' ? 0.9 : 1)})`, transformOrigin: 'center', opacity: clamp(k / 6) * out, background: '#fffdf6', border: `5px solid ${INK}`, borderRadius: 14, boxShadow: '0 12px 0 rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', gap: 22, padding: '16px 24px'}}>
    <div style={{position: 'absolute', left: 20, top: -24, padding: '2px 14px', background: '#2fb344', border: `3px solid ${INK}`, borderRadius: 6, fontFamily: 'Lilita', fontSize: 24, color: '#fff', letterSpacing: 2}}>✔ DATO REAL</div>
    <div style={{borderRadius: '50%', border: `5px solid ${INK}`, transform: `rotate(${Math.sin(f * 0.06) * 6}deg)`}}><FlagDot c={FACTC[l.o.fact] || 'AR'} s={96} /></div>
    <div><div style={{fontFamily: 'Lilita', fontSize: 48, color: '#c1121f', lineHeight: 1.02}}>{big}</div><div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 25, color: INK, marginTop: 6, lineHeight: 1.15}}>{sub}</div></div>
  </div>;
};
export const Calendar: React.FC<{f: number}> = () => null;
