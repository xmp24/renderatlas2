// v4 Dodgeball final: wind-ups, impact frames, hit-stop, Indonesia island-split slow motion, replays
import React from 'react';
import {Char, LINES, byId, clamp, eIO, eOut, lerp, hash, jump, Burst, Stamp, Puff, Sparkle, Confetti, INK, back, W, H, Expr, camKeys, hopCycle} from './NPCore';
import {Built, P, speakingExpr, look} from './NPScenesA';
import {BallSvg, ReplayTag} from './NPBeachTug';
import EVJ from './NPEvents.json';
const E: any = (EVJ as any).dodge;

const DH: Record<string, P> = {US: {x: 780, y: 850, r: 78}, IN: {x: 330, y: 745, r: 68}, ID: {x: 580, y: 930, r: 72}, UK: {x: 1260, y: 860, r: 78}, FR: {x: 1480, y: 770, r: 70}, DE: {x: 1450, y: 915, r: 72}, JP: {x: 1680, y: 850, r: 68}};
const OUTP: Record<string, P> = {IN: {x: 170, y: 690, r: 44}, ID: {x: 290, y: 700, r: 44}, DE: {x: 1660, y: 690, r: 44}, JP: {x: 1780, y: 700, r: 44}, FR: {x: 1540, y: 695, r: 44}, UK: {x: 1420, y: 690, r: 44}};
const OUT: Record<string, [number, number?][]> = {DE: [[E.deOut]], JP: [[E.jpOut]], IN: [[E.frHit1, E.back]], ID: [[E.frHit2, E.back]], FR: [[E.frOut]], UK: [[E.ukOut]]};
export const dodgeOut = (c: string, f: number): number | null => { for (const [a, b] of OUT[c] || []) if (f >= a && (b === undefined || f < b)) return f - a; return null; };
export const dodgeAlive = (f: number) => [['US', 'IN', 'ID'].filter((c) => dodgeOut(c, f) === null).length, ['UK', 'FR', 'DE', 'JP'].filter((c) => dodgeOut(c, f) === null).length];
const head = (c: string) => ({x: DH[c].x, y: DH[c].y - DH[c].r * 0.95});
// ball 1 path parameter (normal -> extreme slow motion through the islands -> exits)
const B1A = 0.42, B1B = 0.62;
const s1 = (f: number) => {
  const b1 = E.sm0 - 25;
  if (f < b1) return -1;
  if (f < E.sm0) return B1A * (f - b1) / 25;
  if (f < E.sm1) return lerp(B1A, B1B, (f - E.sm0) / (E.sm1 - E.sm0));
  return B1B + (1 - B1B) * clamp((f - E.sm1) / 22);
};
const b1Pos = (s: number) => ({x: lerp(1260, -260, s), y: 800 + 290 * s});
const ID_S = (1260 - 580) / 1520;  // where ball 1 meets Indonesia
const splitOf = (s: number) => clamp((s - (ID_S - 0.07)) / 0.045) * (1 - clamp((s - (ID_S + 0.05)) / 0.025));
// quick extra throws at Indonesia (each splits and snaps back)
const QUICK: [string, number][] = [['FR', E.b2], ['DE', E.b3], ['JP', E.b4]];
const quickS = (t0: number, f: number) => (f - t0) / 26;
const qPos = (c: string, s: number) => { const m = qMeet(c); const y0 = head(c).y; return {x: lerp(head(c).x, -240, s), y: y0 + (930 - y0) * (s / m) - Math.sin(clamp(s / m) * Math.PI) * 40}; };
const qMeet = (c: string) => (head(c).x - 580) / (head(c).x + 240);
const ISL: [number, number, number, string][] = [[-150, -120, 34, 'SUMATRA'], [0, -150, 30, 'KALIMANTAN'], [150, -115, 32, 'SULAWESI'], [-140, 120, 30, 'JAVA'], [10, 150, 26, 'BALI'], [155, 110, 34, 'PAPUA']];

// a thrown ball with wind-up on the thrower; returns render + impact info
type Throw = {from: string; to: [number, number]; t0: number; t1: number; h: number; hit?: string; spin?: number};
const THROWS = (): Throw[] => [
  ...QUICK.map(([c, t]) => ({from: c, to: [-240, 830] as [number, number], t0: t, t1: t + 26, h: 50})),
  {from: 'IN', to: [DH.DE.x, DH.DE.y - 60], t0: E.bowl, t1: E.deOut, h: 40, hit: 'DE', spin: 1},
  {from: 'DE', to: [DH.JP.x, DH.JP.y - 60], t0: E.deOut, t1: E.jpOut, h: 160, hit: 'JP', spin: 1},
  {from: 'FR', to: [DH.IN.x, DH.IN.y - 60], t0: E.frHit1 - 30, t1: E.frHit1, h: 60, hit: 'IN'},
  {from: 'FR', to: [DH.ID.x, DH.ID.y - 60], t0: E.frHit2 - 30, t1: E.frHit2, h: 60, hit: 'ID'},
  {from: 'FR', to: [DH.US.x + 40, DH.US.y - 70], t0: E.catchT, t1: E.catch, h: 70},
  ...(['US', 'IN', 'ID'] as const).map((c, i) => ({from: c, to: [DH.UK.x - 20 + i * 14, DH.UK.y - 70 + i * 10] as [number, number], t0: E.f3 + i * 5, t1: E.ukOut - (2 - i) * 2, h: 90 + i * 30, hit: i === 1 ? 'UK' : undefined})),
];
// slow motion for the final triple shot and the catch
const warpT = (th: Throw, f: number) => {
  const u = (f - th.t0) / (th.t1 - th.t0);
  if (u < 0 || u > 1) return u;
  // the catch and the final triple shot: fast release, then a slow-motion approach
  if (th.t1 >= E.ukOut - 4 || (th.from === 'FR' && th.t1 === E.catch)) return u < 0.5 ? u * 1.4 : 0.7 + (u - 0.5) * 0.6;
  return u;
};
export const buildDodge = (s: any, f: number): Built => {
  const pre = !!s.p.pre;
  const acts: Record<string, P> = {};
  const items: {y: number; el: React.ReactNode}[] = []; const screen: React.ReactNode[] = [];
  const isRep = f >= E.rep0 && f < E.rep1;
  // ball-1 parameter (live or replay)
  const sB = isRep ? lerp(ID_S - 0.12, ID_S + 0.12, (f - E.rep0) / (E.rep1 - E.rep0)) : s1(f);
  let split = sB >= 0 ? splitOf(sB) : 0;
  for (const [c, t] of QUICK) { const q = quickS(t, f); if (q > 0 && q < 1.2) { const m = qMeet(c); split = Math.max(split, clamp((q - (m - 0.14)) / 0.08) * (1 - clamp((q - (m + 0.1)) / 0.06))); } }
  const win = !pre && f >= E.win;
  const throws = pre ? [] : THROWS();
  let shake = 0; let impact = -1;
  for (const c of pre ? ['US', 'IN', 'ID'] : Object.keys(DH)) {
    let p = {...DH[c]}; const ex: any = {}; const left = ['US', 'IN', 'ID'].includes(c);
    let e: Expr = left ? 'angry' : 'smug';
    if (pre) { p = ({US: {x: 740, y: 930, r: 92}, IN: {x: 960, y: 890, r: 88}, ID: {x: 1180, y: 940, r: 88}} as any)[c]; e = 'calm'; }
    else {
      // light defensive shuffle (no hopping)
      p.x += Math.sin(f * 0.035 + c.charCodeAt(0)) * 10;
    }
    const ok = pre ? null : dodgeOut(c, f);
    if (ok !== null) {
      // hit-stop 5 frames, then flies to the bench spinning, dizzy
      const k = Math.max(0, ok - 5);
      const j = jump(k / 42, p.x, p.y, OUTP[c].x, OUTP[c].y, 300, (left ? -1 : 1) * (c === 'UK' ? 720 : 400));
      if (ok < 5) { ex.sx = 1.25; ex.sy = 0.78; ex.dx = (left ? -1 : 1) * 10; } else { p = {x: j.x, y: j.y, r: lerp(p.r, OUTP[c].r, clamp(k / 42))}; ex.rot = j.rot; }
      e = ok < 140 ? 'dead' : 'sad';
    }
    // returning to the court after the catch
    if (left && c !== 'US' && !pre && f >= E.back && f < E.back + 60) { const u = eIO((f - E.back) / 60); const o = OUTP[c]; p = {x: lerp(o.x, DH[c].x, u), y: lerp(o.y, DH[c].y, u), r: lerp(o.r, DH[c].r, u)}; const hc = hopCycle(c, u * 500, Math.sin(u * Math.PI) * 2, 1); ex.dy = -hc.lift; ex.sx = hc.sx; ex.sy = hc.sy; e = 'laugh'; }
    // throwers wind up
    for (const th of throws) if (th.from === c && ok === null) {
      const k = f - th.t0;
      if (k > -20 && k < 0) { const u = (k + 20) / 20; ex.sx = 1 + 0.14 * u; ex.sy = 1 - 0.12 * u; ex.rot = (left ? -1 : 1) * 22 * u * (c === 'IN' && th.spin ? -1 : 1); if (c === 'IN' && th.spin) ex.rot = -360 * eIO(u); e = 'angry'; }
      if (k >= 0 && k < 12) { const u = k / 12; ex.dx = (left ? 1 : -1) * 30 * Math.sin(u * Math.PI); ex.rot = (left ? 1 : -1) * 18 * (1 - u); ex.sx = 0.9; ex.sy = 1.1; }
    }
    // Indonesia: island split
    if (c === 'ID' && !pre && ok === null && split > 0.02) {
      const sp = eOut(split);
      for (const [i, [ox, oy, rr, name]] of ISL.entries()) {
        const x = p.x + ox * sp, y = p.y + oy * sp;
        items.push({y: p.y + i * 0.01, el: <Char key={'isl' + i} a={{c: 'ID', x, y, r: lerp(p.r * 0.7, rr, sp), e: 'laugh', look: 1}} f={f + i * 13} ex={{acc: ['teamband'], rot: Math.sin(f * 0.05 + i) * 8, shadow: false}} />});
        if (sp > 0.6 && (isRep || (f >= E.sm0 && f < E.sm1))) items.push({y: 9000, el: <div key={'lb' + i} style={{position: 'absolute', left: x - 60, top: y - rr - 34, width: 120, textAlign: 'center', fontFamily: 'Lilita', fontSize: 18, color: '#fff', textShadow: `0 2px 0 ${INK}, 0 0 4px ${INK}`, opacity: (sp - 0.6) / 0.4}}>{name}</div>});
      }
      continue;  // no anchored bubble while split (speech goes to the top banner)
    }
    if (c === 'ID' && !pre && ok === null && split <= 0.02) { // snap-back squash after reuniting
      const lastSnap = isRep ? -1 : (sB > ID_S + 0.075 && sB < ID_S + 0.12 ? (sB - ID_S - 0.075) / 0.045 : -1);
      if (lastSnap >= 0 && lastSnap < 1) { const q = Math.sin(lastSnap * Math.PI) * 0.18; ex.sx = 1 + q; ex.sy = 1 - q; }
    }
    if (win && left) { e = 'laugh'; const j = jump(((f - E.win + hash(c.charCodeAt(0)) * 30) % 64) / 46, 0, 0, 0, 0, 110); ex.dy = j.y; ex.sx = j.sx; ex.sy = j.sy; }
    if (c === 'US' && !pre && f >= E.catch && f < E.f3) e = 'proud';
    acts[c] = {x: p.x, y: p.y - p.r * 0.1, r: p.r};
    const tx = left ? 1300 : 600;
    items.push({y: p.y, el: <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: speakingExpr(c, f, e), look: look(p.x, tx)}} f={f} ex={{...ex, acc: left ? ['teamband'] : undefined}} />});
    if (ok !== null && ok >= 5 && ok < 120) items.push({y: 9001, el: <StarsD key={'sd' + c} x={p.x} y={p.y - p.r * 1.4} f={f} r={p.r * 0.9} />});
  }
  if (!pre) {
    // ball 1 (and its replay)
    if (sB >= 0 && sB <= 1) { const b = b1Pos(sB); items.push({y: 8000, el: <Trail key="b1" x={b.x} y={b.y} dx={22} rot={f * 20} />}); }
    for (const [c, t] of QUICK) { const q = quickS(t, f); if (q >= 0 && q <= 1) { const b = qPos(c, q); items.push({y: 8000, el: <Trail key={'q' + c} x={b.x} y={b.y} dx={30} rot={f * 22} />}); } }
    for (const th of throws.slice(3)) {
      const u = warpT(th, f); if (u < 0 || u > 1.02) continue;
      const fr = head(th.from); const x = lerp(fr.x, th.to[0], u), y = lerp(fr.y, th.to[1], u) - Math.sin(clamp(u) * Math.PI) * th.h;
      items.push({y: 8000, el: <Trail key={'t' + th.t0 + th.from} x={x} y={y} dx={(th.to[0] - fr.x) / Math.max(1, th.t1 - th.t0) * 1.4} rot={f * 25} spin={!!th.spin} />});
    }
    // the caught ball stays in USA's hands
    if (f >= E.catch && f < E.f3) items.push({y: 8000, el: <BallSvg key="held" x={DH.US.x + 46} y={DH.US.y - 64} r={24} kind="dodge" />});
    // impacts (impact frame + shake)
    const IMP: [number, string, number, number, string][] = [[E.deOut, 'OUT!', 1300, 300, '#ff4d6d'], [E.jpOut, 'DOUBLE!', 1400, 280, '#06d6a0'], [E.frHit1, 'HIT!', 620, 300, '#ff4d6d'], [E.frHit2, 'HIT!', 720, 320, '#ff4d6d'], [E.catch, 'CATCH!', 900, 280, '#06d6a0'], [E.ukOut, 'OUT!!!', 1200, 280, '#ffd166']];
    for (const [t, txt, x, y, col] of IMP) {
      const k = f - t;
      if (k >= 0 && k < 60) screen.push(<Burst key={txt + t} x={x} y={y} k={k} text={txt} col={col} size={txt.length > 5 ? 110 : 96} life={60} />);
      if (k >= 0 && k < 3) impact = k;
      if (k >= 0 && k < 14) shake = Math.max(shake, 9 * (1 - k / 14));
    }
    const MISS: [number, number][] = [[E.sm1 - 30, 520], [E.b2 + 16, 700], [E.b3 + 16, 900], [E.b4 + 16, 1100]];
    MISS.forEach(([t, x], i) => { const k = f - t; if (k >= 0 && k < 50) screen.push(<Burst key={'m' + i} x={x} y={i % 2 ? 300 : 260} k={k} text="MISS!" col="#ffd166" size={72 + i * 6} life={50} />); });
    if (isRep) { const k = f - E.rep0 - 60; if (k > 0) screen.push(<Stamp key="z" x={1340} y={330} k={k} text="17,000 ISLANDS · 0 HITS" col="#e70011" />); }
    if (impact >= 0) screen.push(<ImpactFrame key="if" k={impact} />);
  }
  // slow-motion treatment for the island split
  const sm = !pre && f >= E.sm0 - 5 && f < E.sm1 + 10;
  if (sm || isRep) {
    const kk = isRep ? f - E.rep0 : f - E.sm0 + 5;
    screen.push(<div key="vig" style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,.4) 100%)', opacity: clamp(kk / 15) * (isRep ? 1 : clamp((E.sm1 + 10 - f) / 15))}} />);
    if (!isRep) screen.push(<div key="smt" style={{position: 'absolute', right: 40, top: 150, fontFamily: 'Lilita', fontSize: 50, color: '#fff', textShadow: `0 4px 0 ${INK}`, opacity: clamp(kk / 10) * clamp((E.sm1 - f) / 10)}}>SLOW-MO</div>);
  }
  if (isRep) screen.push(<ReplayTag key="rp" f={f} />);
  if (win) screen.push(<Confetti key="cf" f={f} k={f - E.win} n={80} />);
  const cam = pre ? camKeys(f, [[s.start, {x: 960, y: 640, z: 1.04}], [s.start + 20, {x: 960, y: 740, z: 1.2}, 300]])
    : camKeys(f, [[s.start, {x: 960, y: 640, z: 1.0}], [E.sm0 - 10, {x: 560, y: 860, z: 1.8}, 50], [E.sm1, {x: 960, y: 640, z: 1.0}, 60], [E.rep0, {x: 580, y: 880, z: 2.1}, 36], [E.rep1, {x: 960, y: 640, z: 1.0}, 60],
      [E.bowl - 20, {x: 1060, y: 660, z: 1.08}, 70], [E.catchT - 20, {x: 900, y: 720, z: 1.3}, 60], [E.back + 40, {x: 960, y: 640, z: 1.0}, 70],
      [E.f3 + 10, {x: 1120, y: 720, z: 1.4}, 50], [E.ukOut + 40, {x: 960, y: 640, z: 1.0}, 80]]);
  return {cam, plate: 'dodgeball_gym', acts, world: <>{items.sort((a, b) => a.y - b.y).map((i) => i.el)}</>, screen: <>{screen}</>, shake, filter: isRep ? 'sepia(0.3) saturate(1.2)' : impact === 0 ? 'contrast(1.6) saturate(1.6)' : undefined};
};
const Trail: React.FC<{x: number; y: number; dx: number; rot: number; spin?: boolean}> = ({x, y, dx, rot, spin}) => <>
  {[3, 2, 1].map((i) => <div key={i} style={{position: 'absolute', left: x - dx * i * 0.9 - 24, top: y - 24, width: 48, height: 48, borderRadius: 24, background: spin ? '#ffd166' : '#ff8a8a', opacity: 0.12 * (4 - i)}} />)}
  <BallSvg x={x} y={y} r={24} kind="dodge" rot={rot} />
</>;
const StarsD: React.FC<{x: number; y: number; f: number; r: number}> = ({x, y, f, r}) => <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={1} height={1}>{Array.from({length: 3}, (_, i) => { const a = f * 0.22 + (i * Math.PI * 2) / 3; const sx = Math.cos(a) * r, sy = Math.sin(a) * r * 0.3; const q = 11; return <path key={i} d={`M${sx},${sy - q} L${sx + q * 0.3},${sy - q * 0.3} L${sx + q},${sy} L${sx + q * 0.3},${sy + q * 0.3} L${sx},${sy + q} L${sx - q * 0.3},${sy + q * 0.3} L${sx - q},${sy} L${sx - q * 0.3},${sy - q * 0.3} Z`} fill="#ffd166" stroke={INK} strokeWidth={2} />; })}</svg>;
// manga-style impact frame (2-3 frames): radial speed lines + flash
const ImpactFrame: React.FC<{k: number}> = ({k}) => <svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>
  <rect width={W} height={H} fill="#fff" opacity={0.45 - k * 0.12} />
  {Array.from({length: 36}, (_, i) => { const a = (i / 36) * Math.PI * 2; const r0 = 320 + hash(i) * 120; return <line key={i} x1={960 + Math.cos(a) * r0} y1={540 + Math.sin(a) * r0} x2={960 + Math.cos(a) * 1400} y2={540 + Math.sin(a) * 1400} stroke={INK} strokeWidth={4 + hash(i + 3) * 8} opacity={0.55 - k * 0.15} />; })}
</svg>;
