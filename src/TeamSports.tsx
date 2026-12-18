// Nation Games: action scenes (relay track, beach volleyball, tug of war, dodgeball)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, FlagDot, INK} from './TeamChars';
import {W, H, clamp, eOut, eIO, back, lerp, hash, LINES, Line, Char, Bubble, HEROES, sty, amp} from './TeamCore';
import {Shot, toScreen, camAt, World, curLine, sceneLines, Stadium, Crowd, CrowdDefs, SpeedLines, HLines, Confetti, Flash, Replay, EventHUD, Jumbo, Plate, HUDBoard} from './TeamWorld';
import {CFG} from './TeamCore';

export type Pos = {x: number; y: number; r: number};
const EMO: Record<string, Expr> = {excited: 'happy', happy: 'happy', angry: 'angry', sad: 'sad', surprised: 'shock', scared: 'scared', calm: 'calm', neutral: 'normal'};
export const exprOf = (s: any, f: number, c: string, base: Expr): Expr => {
  const l = curLine(s, f);
  if (l && f < l.end + 20 && (l.spk === c || (l.spk === 'TRIO' && HEROES.includes(c)))) return (l.o.expr as Expr) || EMO[(l as any).emo] || base;
  return base;
};
// first line in the scene carrying opt key (=val)
export const lw = (s: any, key: string, val?: any): Line | null => { for (const l of sceneLines(s)) if (l.o[key] !== undefined && (val === undefined || l.o[key] === val)) return l; return null; };
export const nextLine = (l: Line | null): Line | null => { if (!l) return null; const i = LINES.indexOf(l); return LINES[i + 1] || null; };
// speech bubble anchored over the speaker
export const Talk: React.FC<{s: any; f: number; cam: Shot; act: Record<string, Pos>}> = ({s, f, cam, act}) => {
  const l = curLine(s, f); if (!l || l.spk === 'N') return null;
  let p: Pos | undefined = act[l.spk];
  if (l.spk === 'TRIO') { const ps = HEROES.map((c) => act[c]).filter(Boolean); if (ps.length) p = {x: ps.reduce((a, q) => a + q.x, 0) / ps.length, y: Math.min(...ps.map((q) => q.y)), r: ps[0].r}; }
  if (!p) return <Bubble l={l} f={f} x={W / 2} y={H - 150} />;
  const q = toScreen({x: p.x, y: p.y - p.r * 1.25}, cam);
  return <Bubble l={l} f={f} x={clamp(q.x, 200, W - 200)} y={clamp(q.y, 260, H - 60)} />;
};
const arc = (a: {x: number; y: number}, b: {x: number; y: number}, h: number, u: number) => ({x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) - h * 4 * u * (1 - u)});
// slow-motion time warp: inside [tc-half, tc+half] time runs at k
export const warp = (f: number, tc: number, half: number, k: number) => f - (1 - k) * clamp(f - (tc - half), 0, 2 * half);

// ---------------------------------------------------------------- props
export const BallProp: React.FC<{x: number; y: number; r: number; kind?: 'volley' | 'dodge'; rot?: number; trail?: {x: number; y: number}[]}> = ({x, y, r, kind = 'volley', rot = 0, trail = []}) => <g>
  {trail.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={r * (0.5 + 0.5 * i / trail.length)} fill={kind === 'volley' ? '#fff3c4' : '#ff6b3d'} opacity={0.08 + 0.3 * i / trail.length} />)}
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    {kind === 'volley' ? <g>
      <circle r={r} fill="#fffdf2" stroke={INK} strokeWidth={r * 0.12} />
      <path d={`M${-r},0 Q0,${-r * 0.5} ${r},0`} stroke="#2a6fdb" strokeWidth={r * 0.28} fill="none" opacity={0.9} />
      <path d={`M0,${-r} Q${r * 0.4},0 0,${r}`} stroke="#ffcc00" strokeWidth={r * 0.28} fill="none" opacity={0.95} />
      <path d={`M${-r},0 Q0,${-r * 0.5} ${r},0 M0,${-r} Q${r * 0.4},0 0,${r}`} stroke={INK} strokeWidth={r * 0.06} fill="none" opacity={0.6} />
    </g> : <g>
      <circle r={r} fill="#ff5a36" stroke={INK} strokeWidth={r * 0.12} />
      <path d={`M${-r * 0.9},${-r * 0.2} Q0,${r * 0.25} ${r * 0.9},${-r * 0.2}`} stroke="#c23a1c" strokeWidth={r * 0.1} fill="none" />
    </g>}
    <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.25} fill="#fff" opacity={0.5} />
  </g>
</g>;
const Puff: React.FC<{x: number; y: number; k: number; col?: string; n?: number; s?: number}> = ({x, y, k, col = '#f1d9a6', n = 10, s = 1}) => {
  if (k < 0 || k > 40) return null; const u = k / 40;
  return <g>{Array.from({length: n}, (_, i) => { const a = Math.PI * (1 + i / (n - 1)); const d = eOut(u) * (60 + hash(i) * 70) * s; return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.6} r={(16 + hash(i * 3) * 18) * s * (1 - u * 0.5)} fill={col} opacity={0.85 * (1 - u)} />; })}</g>;
};
const Stars: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => <g>{[0, 1, 2].map((i) => { const a = f * 0.15 + i * 2.1; return <path key={i} d={star5(x + Math.cos(a) * 60, y + Math.sin(a) * 16, 14)} fill="#ffd166" stroke={INK} strokeWidth={3} />; })}</g>;
const star5 = (cx: number, cy: number, r: number) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; };
const Shock: React.FC<{x: number; y: number; k: number; col?: string}> = ({x, y, k, col = '#fff'}) => { if (k < 0 || k > 24) return null; const u = k / 24; return <g><ellipse cx={x} cy={y} rx={40 + u * 260} ry={(40 + u * 260) * 0.35} fill="none" stroke={col} strokeWidth={14 * (1 - u)} opacity={1 - u} />
  {Array.from({length: 10}, (_, i) => { const a = i * 0.628; return <line key={i} x1={x + Math.cos(a) * (40 + u * 120)} y1={y + Math.sin(a) * (40 + u * 120) * 0.6} x2={x + Math.cos(a) * (80 + u * 220)} y2={y + Math.sin(a) * (80 + u * 220) * 0.6} stroke="#ffd166" strokeWidth={8 * (1 - u)} strokeLinecap="round" />; })}</g>; };
const BigWord: React.FC<{f: number; t0: number; text: string; x?: number; y?: number; col?: string; size?: number; rot?: number}> = ({f, t0, text, x = W / 2, y = 330, col = '#ffd166', size = 150, rot = -6}) => {
  const k = f - t0; if (k < 0 || k > 50) return null;
  return <div style={{position: 'absolute', left: x - 700, width: 1400, top: y - size * 0.6, textAlign: 'center', transform: `scale(${back(k / 10) * (1 + k * 0.004)}) rotate(${rot}deg)`, opacity: clamp((50 - k) / 10), fontFamily: 'Lilita', fontSize: size, color: col, WebkitTextStroke: `7px ${INK}`, textShadow: `0 10px 0 ${INK}`, pointerEvents: 'none'}}>{text}</div>;
};

// ================================================================ RELAY TRACK
const LEG = 4000, X0 = 400, FIN = X0 + 3 * LEG;
const LANE_Y = [610, 735, 880], LANE_R = [50, 56, 64];
const TEAMS = [['UK', 'DE', 'FR'], ['BR', 'JP', 'AU'], ['US', 'IN', 'ID']];
const TrackGround: React.FC<{f: number; cx: number}> = ({f, cx}) => <svg width={FIN + 1600} height={1300} style={{position: 'absolute', left: -400, top: 0}}>
  <g transform="translate(400,0)">
    <rect x={-400} y={520} width={FIN + 1600} height={40} fill="#3f8f3a" />
    {Array.from({length: Math.ceil((FIN + 1600) / 300)}, (_, i) => <rect key={i} x={-400 + i * 300} y={520} width={150} height={40} fill="#4aa043" />)}
    <rect x={-400} y={556} width={FIN + 1600} height={420} fill="#c8553d" />
    <rect x={-400} y={556} width={FIN + 1600} height={420} fill="url(#tartan)" opacity={0.4} />
    {[556, 670, 800, 970].map((y, i) => <rect key={i} x={-400} y={y - 3} width={FIN + 1600} height={7} fill="#fff" opacity={0.95} />)}
    <rect x={-400} y={976} width={FIN + 1600} height={330} fill="#2e6e2b" />
    {Array.from({length: 13}, (_, i) => <g key={i}><text x={X0 + i * 1000} y={1040} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#fff" opacity={0.5}>{i * 100}m</text><rect x={X0 + i * 1000 - 3} y={960} width={6} height={18} fill="#fff" /></g>)}
    {[X0 + LEG, X0 + 2 * LEG].map((x, i) => <g key={i}>{[0, 1, 2].map((ln) => <g key={ln}><rect x={x - 300} y={[560, 674, 804][ln]} width={600} height={10} fill="#ffd166" opacity={0.8} /><path d={`M${x - 300},${[600, 720, 870][ln]} l40,-20 l0,40 Z`} fill="#ffd166" opacity={0.7} /></g>)}<text x={x} y={548} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#ffd166">EXCHANGE ZONE</text></g>)}
    {[0, 1, 2].map((ln) => <g key={ln}><text x={X0 - 140} y={[625, 750, 900][ln]} fontFamily="Lilita" fontSize={56} fill="#fff" opacity={0.85}>{ln + 1}</text>
      <rect x={X0 - 40} y={[600, 718, 860][ln]} width={30} height={46} rx={4} fill="#3b3f52" stroke={INK} strokeWidth={3} /></g>)}
    <rect x={X0 - 6} y={556} width={12} height={420} fill="#fff" />
    {/* finish line */}
    {Array.from({length: 28}, (_, i) => <rect key={i} x={FIN + (i % 2) * 20} y={556 + Math.floor(i / 2) * 30} width={20} height={30} fill={i % 4 < 2 ? '#111' : '#fff'} />)}
    <rect x={FIN - 20} y={380} width={14} height={600} fill="#ddd" stroke={INK} strokeWidth={3} /><rect x={FIN + 50} y={380} width={14} height={600} fill="#ddd" stroke={INK} strokeWidth={3} />
    <rect x={FIN - 40} y={350} width={124} height={50} rx={8} fill="#e8590c" stroke={INK} strokeWidth={4} /><text x={FIN + 22} y={386} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#fff">FINISH</text>
  </g>
</svg>;
const raceX = (t: number, t0: number, t1: number) => X0 + 3 * LEG * (t <= t0 ? 0 : t >= t1 ? 1 : (() => { const u = (t - t0) / (t1 - t0); return u < 0.08 ? (u * u) / 0.16 : 0.04 + (u - 0.08) * (0.96 / 0.92); })());
export const TrackScene: React.FC<{s: any; f: number; src?: any}> = ({s, f: f0, src}) => {
  // in replay mode, time comes from the original track scene, slowed down around the baton fumble
  const S0 = src || s;
  const lGo = lw(S0, 'kf', 'go'), lF = lw(S0, 'kf', 'fumble'), lI = lw(S0, 'kf', 'idrun'), lE = lw(S0, 'kf', 'finish');
  const lN2 = nextLine(lF), lWr = nextLine(lI);
  const tGo = lGo ? lGo.start + 10 : S0.start + 200, tF = lF ? lF.start : tGo + 300, tN2 = lN2 ? lN2.start : tF + 200, tI = lI ? lI.start : tN2 + 200, tE = lE ? lE.start : tI + 400;
  const tW = lWr ? lWr.start : tI + 120, tWe = lWr ? (nextLine(lWr)?.end || tW + 200) : tW + 200;
  const f = src ? lerp(tF - 50, tN2 + 40, clamp((f0 - s.start) / Math.max(1, s.end - s.start))) : f0;
  const tA = tN2 + Math.round((lN2 ? lN2.end - lN2.start : 200) * 0.55);
  const tIn = tI + Math.round((lI ? lI.end - lI.start : 120) * 0.5);
  const tIdEnd = tE + Math.round((lE ? lE.end - lE.start : 200) * 0.8);
  // baton positions
  const rivals = [raceX(f, tGo, tE + 12), raceX(f, tGo, tE + 50)];
  let lx: number, legL: number, dropped = false;
  if (f < tF) { lx = X0 + LEG * Math.pow(clamp((f - tGo) / Math.max(1, tF - tGo)), 1.25); legL = 0; }
  else if (f < tA) { lx = X0 + LEG - 40 - 220 * eOut(clamp((f - tF) / 60)) + 140 * clamp((f - tF - 60) / Math.max(1, tA - tF - 60)); legL = 1; dropped = true; }
  else if (f < tIn) { lx = lerp(X0 + LEG - 120, X0 + 2 * LEG, eIO(clamp((f - tA) / Math.max(1, tIn - tA)))); legL = 1; }
  else { lx = lerp(X0 + 2 * LEG, FIN + 60, clamp((f - tIn) / Math.max(1, tIdEnd - tIn))); legL = 2; }
  const runners: {c: string; x: number; lane: number; run: number; has: boolean}[] = [];
  const legOf = (x: number) => clamp(Math.floor((x - X0) / LEG), 0, 2);
  [0, 1].forEach((ln) => {
    const bx = rivals[ln], cur = legOf(bx - 1);
    TEAMS[ln].forEach((c, k) => {
      let x: number, run = 0;
      if (k === cur && bx < FIN) { x = bx; run = 1; }
      else if (k < cur || bx >= FIN) { const end = X0 + (k + 1) * LEG; x = k === 2 ? Math.min(bx, FIN) + Math.min(300, Math.max(0, bx - FIN)) : end + 260 * clamp((bx - end) / 600); run = k === 2 && bx > FIN ? clamp(1 - (bx - FIN) / 300) : clamp(1 - (bx - end) / 400); if (k === 2 && bx >= FIN) x = FIN + 300 * eOut(clamp((f - (ln ? tE + 50 : tE + 12)) / 60)); }
      else { x = X0 + k * LEG - 90 - (k === cur + 1 ? 140 * clamp(1 - (X0 + k * LEG - bx) / 500) : 0); run = 0; }
      runners.push({c, x, lane: ln, run, has: k === cur && bx < FIN});
    });
  });
  TEAMS[2].forEach((c, k) => {
    let x: number, run = 0;
    if (k === legL && !(k === 2 && f > tIdEnd)) { x = lx; run = dropped ? 0.4 : 1; if (dropped && k === 1) x = X0 + LEG + 40 + Math.sin((f - tF) * 0.25) * 30 * clamp((tA - f) / 60); }
    else if (k < legL) { const end = X0 + (k + 1) * LEG; x = end + (k === 0 ? 120 * eOut(clamp((f - tF) / 30)) : 220 * clamp((lx - end) / 600)); run = 0; }
    else if (k === 2 && f > tIdEnd) { x = FIN + 160 * eOut(clamp((f - tIdEnd) / 40)); run = 0; }
    else { x = X0 + k * LEG - 80; run = 0; }
    runners.push({c, x, lane: 2, run, has: k === legL && !dropped});
  });
  // Indonesia's wrong-lane zigzag
  const zig = f > tW && f < tWe + 40 ? Math.sin(clamp((f - tW) / Math.max(1, tWe + 40 - tW)) * Math.PI) * (LANE_Y[2] - LANE_Y[1]) * (0.8 + 0.2 * Math.sin(f * 0.2)) : 0;
  const pos: Record<string, Pos> = {};
  runners.forEach((rn) => { pos[rn.c] = {x: rn.x, y: LANE_Y[rn.lane] - (rn.c === 'ID' ? zig : 0), r: LANE_R[rn.lane]}; });
  const lead = Math.max(rivals[0], rivals[1]);
  const shots: Record<string, Shot> = {wide: {x: 1300, y: 620, z: 0.62}, start: {x: X0 + 200, y: 700, z: 1.0}, lane1: {x: X0 + 60, y: 600, z: 1.5}, lane2: {x: X0 + 60, y: 700, z: 1.5}, finish: {x: FIN, y: 700, z: 0.95}, swap: {x: X0 + LEG, y: 820, z: 1.35}, spk: {x: 1000, y: 700, z: 1}};
  const dyn = (name: string, l: Line | null): Shot | null => {
    if (name === 'follow') return {x: lead + 250, y: 720, z: 0.9};
    if (name === 'usrun') return {x: (pos.US?.x || 0) + 120, y: 800, z: 1.25};
    if (name === 'idrun') return {x: (pos.ID?.x || 0) + 180, y: 780, z: 1.15};
    if (name === 'lane1') return {x: pos.UK.x + 100, y: 640, z: 1.5};
    if (name === 'lane2') return {x: pos.BR.x + 100, y: 720, z: 1.5};
    if (name === 'finish') return {x: FIN - 100 + 0.3 * clamp(f - tE, 0, 200), y: 720, z: 0.95};
    return null;
  };
  const camB0 = camAt(src ? s : S0, src ? f0 : f, shots, src ? 'swap' : 'wide', dyn, 0);
  const cam0 = src ? {...shots.swap, z: 1.5 + 0.15 * clamp((f0 - s.start) / 300)} : camB0;
  const cam = CFG.plate ? {...cam0, y: cam0.y - 240 / Math.max(0.62, cam0.z) * 0.62} : cam0;
  const speed = runners.some((r) => r.run > 0.8) ? 1 : 0;
  const batonDrop = f >= tF && f < tA;
  const bdk = f - tF;
  const bat = batonDrop ? {x: X0 + LEG - 40 - 220 * eOut(clamp(bdk / 60)), y: LANE_Y[2] + 40 - Math.abs(Math.sin(bdk * 0.16)) * 120 * Math.exp(-bdk / 40)} : null;
  const camFixed = src ? cam : cam;
  const par = camFixed.x * 0.55;
  return <AbsoluteFill style={{background: '#3a8ee6', overflow: 'hidden', filter: src ? 'saturate(.55) contrast(1.1) sepia(.15)' : undefined}}>
    {CFG.plate && <Plate set="relay_track" c={camFixed} base={shots.wide} f={f} tile par={0.35} />}
    <World c={camFixed} w={FIN + 1200} h={1300}>
      <div style={{position: 'absolute', left: par - 1400, top: -200}}><Stadium f={f} w={7200} h={760} fy={720} excite={0.6} wave={1} rows={9} seed={3} crowdR={17} /></div>
      <svg width={0} height={0}><defs><pattern id="tartan" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx={3} cy={3} r={1.6} fill="#8a2f1d" /><circle cx={10} cy={9} r={1.4} fill="#e47a5f" /></pattern></defs></svg>
      {!CFG.plate && <TrackGround f={f} cx={cam.x} />}
      {runners.sort((a, b) => a.lane - b.lane).map((rn) => {
        const p = pos[rn.c]; const st = sty(rn.c);
        const ph = f * (0.55 + st.sp) + st.ph * 3;
        const bob = rn.run * Math.abs(Math.sin(ph)) * p.r * 0.35;
        const wait = rn.run < 0.1 ? Math.sin(f * st.sp * 2 + st.ph) * 4 : 0;
        const e: Expr = rn.c === 'IN' && batonDrop ? 'shock' : rn.c === 'ID' && zig > 20 ? 'scared' : rn.run > 0.5 ? (rn.c === 'US' && f < tF ? 'laugh' : 'angry') : rn.lane < 2 && f > tE + 30 && rn.c === TEAMS[rn.lane][2] ? 'happy' : 'normal';
        const look = rn.run > 0.1 ? 1 : (rn.c === 'IN' && f > tF - 60 && f < tF + 20 ? -1 : 1);
        return <React.Fragment key={rn.c}>
          {rn.run > 0.5 && Array.from({length: 5}, (_, i) => <div key={i} style={{position: 'absolute', left: p.x - p.r * (1.4 + i * 0.6), top: p.y + p.r * 0.55 - hash(i + Math.floor(f / 4)) * 14, width: p.r * (0.5 + 0.2 * i), height: p.r * (0.4 + 0.15 * i), borderRadius: '50%', background: '#e7b49a', opacity: 0.5 - i * 0.09}} />)}
          {rn.run > 0.5 && Array.from({length: 4}, (_, i) => <div key={'l' + i} style={{position: 'absolute', left: p.x - p.r * 3.2 - i * 30, top: p.y - p.r * 0.6 + i * p.r * 0.4, width: p.r * 1.8, height: 5, borderRadius: 3, background: '#fff', opacity: 0.55}} />)}
          <Char a={{c: rn.c, x: p.x, y: p.y, r: p.r, e: exprOf(S0, f, rn.c, e), look}} f={f} ex={{dy: -bob + wait, rot: rn.run * 12 + (rn.c === 'ID' && zig ? Math.sin(f * 0.4) * 10 : 0), still: rn.run > 0.5}} />
          {rn.has && rn.run > 0.3 && <div style={{position: 'absolute', left: p.x + p.r * 0.7, top: p.y - bob - 6, width: p.r * 0.9, height: p.r * 0.22, borderRadius: 6, background: 'linear-gradient(180deg,#ffe08a,#d4a017)', border: `3px solid ${INK}`, transform: `rotate(${-20 + Math.sin(f * 0.6) * 25}deg)`}} />}
        </React.Fragment>;
      })}
      {bat && <div style={{position: 'absolute', left: bat.x, top: bat.y, width: 60, height: 15, borderRadius: 6, background: 'linear-gradient(180deg,#ffe08a,#d4a017)', border: `3px solid ${INK}`, transform: `rotate(${bdk * 18}deg)`}} />}
    </World>
    {speed > 0 && !src && <HLines f={f} s={0.8} />}
    {!src && <EventHUD f={f0} ev={1} label="RELAY SPRINT" t0={s.start} />}
    {f > tE && f < tE + 100 && !src && <BigWord f={f} t0={tE + 10} text="TEAM CROWN WINS!" col="#ffffff" size={110} y={250} />}
    {batonDrop && !src && <BigWord f={f} t0={tF + 30} text="FUMBLE!" col="#ff5a5f" size={130} y={240} />}
    {src && <Replay f={f0} t0={s.start} />}
    <Talk s={s} f={f0} cam={camFixed} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ BEACH VOLLEYBALL
const NETX = 1100, SAND = 760;
const HOME: Record<string, {x: number; y: number}> = {US: {x: 820, y: 880}, IN: {x: 600, y: 800}, ID: {x: 420, y: 930}, BR: {x: 1420, y: 840}, AU: {x: 1720, y: 900}};
const BeachBG: React.FC<{f: number; huddle?: boolean}> = ({f, huddle}) => <svg width={2400} height={1400} style={{position: 'absolute', left: -240, top: -160}}>
  <CrowdDefs />
  <defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f9be8" /><stop offset="1" stopColor="#bfeaff" /></linearGradient>
    <linearGradient id="bsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1aa3c9" /><stop offset="1" stopColor="#5fd3e0" /></linearGradient>
    <linearGradient id="bsand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3d79c" /><stop offset="1" stopColor="#e2b86e" /></linearGradient></defs>
  <rect width={2400} height={700} fill="url(#bsky)" />
  <circle cx={1960} cy={200} r={90} fill="#fff4c2" /><circle cx={1960} cy={200} r={140} fill="#fff4c2" opacity={0.25} />
  {Array.from({length: 4}, (_, i) => { const x = ((i * 700 + f * 0.4) % 2800) - 200; return <g key={i} opacity={0.85}><ellipse cx={x} cy={150 + i * 40} rx={120} ry={30} fill="#fff" /><ellipse cx={x + 60} cy={130 + i * 40} rx={70} ry={34} fill="#fff" /></g>; })}
  <path d="M0,560 L300,470 L520,540 L760,450 L1000,560 Z" fill="#3c8d5a" opacity={0.8} />
  <rect y={560} width={2400} height={200} fill="url(#bsea)" />
  {Array.from({length: 7}, (_, i) => <path key={i} d={`M${-200 + ((i * 420 + f * 1.2) % 2800)},${600 + (i % 3) * 40} q40,-12 80,0 t80,0`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.6} />)}
  {/* bleachers with fans */}
  <rect x={180} y={640} width={2040} height={140} fill="#7a5a3a" stroke={INK} strokeWidth={4} />
  <Crowd f={f} x0={200} y0={672} w={2000} rows={3} r={14} rh={30} excite={0.5} seed={7} flags={0.2} />
  <rect y={760} width={2400} height={640} fill="url(#bsand)" />
  {Array.from({length: 60}, (_, i) => <circle key={i} cx={hash(i * 3) * 2400} cy={780 + hash(i * 5) * 600} r={2 + hash(i) * 3} fill="#c99a52" opacity={0.6} />)}
  {/* court lines */}
  <path d={`M${240 + 240},${840} L${2160 - 240},${840} L${2260 - 240},${1260} L${140 + 240},${1260} Z`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.9} />
  {/* palms */}
  {[[130, 760, -1], [2290, 760, 1]].map(([x, y, d], i) => <g key={i}><path d={`M${x},${y} q${d * 30},-200 ${d * -20},-420`} stroke="#8a5a2b" strokeWidth={26} fill="none" strokeLinecap="round" />
    {Array.from({length: 6}, (_, k) => { const a = -Math.PI / 2 + (k - 2.5) * 0.55 + Math.sin(f * 0.04 + k) * 0.05; return <path key={k} d={`M${x + d * -20},${y - 420} q${Math.cos(a) * 120},${Math.sin(a) * 120 - 40} ${Math.cos(a) * 240},${Math.sin(a) * 240 + 80}`} stroke="#2f8f3a" strokeWidth={22} fill="none" strokeLinecap="round" />; })}</g>)}
  {/* net */}
  <g transform={`translate(${NETX + 240},0)`}>
    <rect x={-12} y={420} width={24} height={500} fill="#ddd" stroke={INK} strokeWidth={4} />
    <rect x={-6} y={480} width={12} height={170} fill="#222" />
    {Array.from({length: 8}, (_, i) => <line key={i} x1={-6} y1={488 + i * 20} x2={6} y2={488 + i * 20} stroke="#ccc" strokeWidth={2} />)}
    <rect x={-10} y={474} width={20} height={12} fill="#fff" />
  </g>
</svg>;
const rallyPath = (kind: string, k: number, d: number, spikeK: number) => {
  // returns ball position + who acts; k = frames since rally line start
  const BRp = {x: 1700, y: 780}, AUp = {x: 1750, y: 820};
  if (kind === 'ace' || kind === 'ace2') {
    const sv = kind === 'ace' ? BRp : AUp; const land = kind === 'ace' ? {x: 520, y: 930} : {x: 710, y: 860};
    if (k < 36) return {b: arc(sv, {x: sv.x, y: sv.y - 220}, 0, k / 36), land: -1};
    const u = clamp((k - 36) / 26); return {b: arc({x: sv.x, y: sv.y - 220}, land, 60, u), land: 62};
  }
  if (kind === 'bonk') {
    const u = clamp(k / 70); const b = arc({x: 1500, y: 700}, {x: 700, y: 640}, 260, u);
    if (k < 70) return {b, land: -1};
    const u2 = clamp((k - 70) / 40); return {b: arc({x: 700, y: 640}, {x: 640, y: 930}, 80, u2), land: 110};
  }
  // combo (also win/run cycles): BR spike -> ID dig -> IN set -> US spike at spikeK
  const P1 = {x: 1250, y: 600}, P2 = {x: 440, y: 900}, P3 = {x: 640, y: 740}, P4 = {x: 900, y: 600}, P5 = {x: 1640, y: 950};
  const a = 0, b = spikeK * 0.22, c = spikeK * 0.55, e = spikeK;
  if (k < b) return {b: arc(P1, P2, 30, k / b), land: -1};
  if (k < c) return {b: arc(P2, P3, 360, (k - b) / (c - b)), land: -1};
  if (k < e) return {b: arc(P3, P4, 300, (k - c) / (e - c)), land: -1};
  return {b: arc(P4, P5, -40, clamp((k - e) / 14)), land: e + 14};
};
export const BeachScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.p.huddle) return <Huddle s={s} f={f} />;
  const L = curLine(s, f);
  // active rally = latest rally/rep line at or before f
  let R: Line | null = null; for (const l of sceneLines(s)) if (l.start <= f && (l.o.rally || l.o.rep)) R = l;
  const kind = R ? (R.o.rep ? 'rep' : R.o.rally) : '';
  let ff = f, spikeK = 0, rk = 0;
  let ball: {x: number; y: number} | null = null, land = -1, cyc = 0;
  const comboL = lw(s, 'rally', 'combo');
  if (kind === 'combo' || kind === 'rep' || kind === 'win' || kind === 'run') {
    const base = kind === 'rep' ? comboL! : R!;
    let sk = kind === 'combo' || kind === 'rep' ? (nextLine(comboL)!.start - comboL!.start + 15) : 110;
    let k = f - base.start;
    if (kind === 'rep') { k = lerp(sk - 70, sk + 30, clamp((f - R!.start) / Math.max(1, R!.end - R!.start + 40))); }
    if (kind === 'run') { cyc = Math.floor((f - R!.start) / 100); k = (f - R!.start) % 100; sk = 70; }
    if (kind === 'combo') k = warp(k, sk, 18, 0.3);
    rk = k; spikeK = sk;
    const rp = rallyPath('combo', k, 0, sk); ball = rp.b; land = rp.land;
  } else if (kind) { rk = f - R!.start; const rp = rallyPath(kind, rk, 0, 0); ball = rp.b; land = rp.land; }
  // actors
  const pos: Record<string, Pos> = {};
  const jump = (c: string) => {
    if (!kind) return 0;
    if (kind === 'bonk' && HEROES.includes(c)) { const u = clamp((rk - 40) / 30); return rk < 70 ? Math.sin(u * Math.PI / 2) * 200 : Math.max(0, 200 - (rk - 70) * 9); }
    if (['combo', 'rep', 'win', 'run'].includes(kind)) {
      if (c === 'US') { const u = clamp((rk - (spikeK - 32)) / 50); return Math.sin(u * Math.PI) * 300; }
      if (c === 'BR' && rk < spikeK * 0.25) return Math.sin(clamp(rk / (spikeK * 0.22)) * Math.PI) * 220;
      if (c === 'IN') { const t = spikeK * 0.55; return Math.sin(clamp((rk - t + 14) / 28) * Math.PI) * 60; }
    }
    if ((kind === 'ace' && c === 'BR') || (kind === 'ace2' && c === 'AU')) return Math.sin(clamp((rk - 22) / 30) * Math.PI) * 120;
    return 0;
  };
  for (const c of ['ID', 'IN', 'US', 'BR', 'AU']) {
    let x = HOME[c].x, y = HOME[c].y;
    if (kind === 'bonk' && HEROES.includes(c)) { const u = clamp((rk - 40) / 30); x = lerp(x, 700 + (c === 'US' ? 40 : c === 'IN' ? 0 : -40), eOut(u)); if (rk > 70) x += (c === 'US' ? 60 : c === 'ID' ? -60 : 0) * clamp((rk - 70) / 20); }
    if (['combo', 'rep', 'win', 'run'].includes(kind)) {
      if (c === 'ID') { const t = spikeK * 0.22; x = lerp(x, 440, clamp((rk - t + 30) / 30)); }
      if (c === 'IN') x = lerp(x, 640, clamp(rk / 30));
      if (c === 'US') x = lerp(x, 900, clamp((rk - (spikeK - 40)) / 30));
      if (c === 'BR') x = lerp(x, 1250, clamp(rk / 20)) + (rk > spikeK + 10 ? 160 * eOut(clamp((rk - spikeK - 10) / 20)) : 0);
      if (c === 'AU' && rk > spikeK + 10) x += 140 * eOut(clamp((rk - spikeK - 10) / 20));
    }
    if (kind === 'win' && f > R!.start + 130 && HEROES.includes(c)) y -= Math.abs(Math.sin((f - R!.start) * 0.18 + HEROES.indexOf(c))) * 90;
    pos[c] = {x, y: y - jump(c), r: 66};
  }
  const dig = ['combo', 'rep', 'win', 'run'].includes(kind) && rk > spikeK * 0.15 && rk < spikeK * 0.35;
  const shots: Record<string, Shot> = {court: {x: 1060, y: 700, z: 0.92}, left: {x: 640, y: 760, z: 1.35}, right: {x: 1560, y: 760, z: 1.35}, board: {x: 1060, y: 650, z: 0.92}, spike: {x: 960, y: 640, z: 1.2}, close: {x: 820, y: 780, z: 1.7}, spk: {x: 960, y: 700, z: 1.2}};
  const dyn = (name: string, l: Line | null): Shot | null => {
    if (name === 'spike' && kind === 'rep') return {x: lerp(900, 1300, clamp((f - R!.start) / 200)), y: 640, z: 1.55};
    if (name === 'court' && ball && kind !== '') return {x: lerp(1060, ball.x, 0.25), y: lerp(700, ball.y, 0.15), z: 0.95};
    return null;
  };
  const impact = land > 0 && rk >= land && rk < land + 24;
  const cam = camAt(s, f, shots, 'court', dyn, impact ? 9 * (1 - (rk - land) / 24) : 0);
  // score (interpolated during the run montage)
  let sc = '0-0'; for (const l of sceneLines(s)) if (l.start <= f && l.o.sc) sc = l.o.sc;
  if (kind === 'run') { const [a0, b0] = [1, 10], [a1, b1] = (R!.o.sc as string).split('-').map(Number); const u = clamp((f - R!.start) / (R!.end - R!.start)); sc = `${Math.round(lerp(a0, a1, u))}-${Math.round(lerp(b0, b1, u))}`; }
  if ((kind === 'ace' || kind === 'ace2' || kind === 'bonk') && land > 0 && rk < land) { const prev = sceneLines(s).filter((l) => l.start < R!.start && l.o.sc).pop(); if (prev) sc = prev.o.sc; }
  const exprB = (c: string): Expr => {
    if (kind === 'bonk' && HEROES.includes(c) && rk > 70) return 'dead';
    if ((kind === 'ace' || kind === 'ace2') && HEROES.includes(c) && rk > 50) return 'shock';
    if (c === 'US' && ['combo', 'rep', 'win'].includes(kind) && rk > spikeK - 30 && rk < spikeK + 40) return 'furious';
    if (c === 'ID' && dig) return 'angry';
    if ((c === 'BR' || c === 'AU') && kind === 'win') return 'shock';
    if ((c === 'BR' || c === 'AU') && (kind === 'ace' || kind === 'ace2' || kind === 'bonk')) return 'smug';
    if (HEROES.includes(c) && kind === 'win' && f > R!.start + 120) return 'laugh';
    return 'normal';
  };
  const slow = (kind === 'combo' && Math.abs(rk - spikeK) < 18) || kind === 'rep';
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2f9be8', filter: kind === 'rep' ? 'saturate(.6) contrast(1.1) sepia(.12)' : undefined}}>
    {CFG.plate && <Plate set="beach_volley" c={cam} base={shots.court} f={f} />}
    <World c={cam} w={2200} h={1240}>
      {!CFG.plate && <BeachBG f={f} />}
      {['AU', 'BR', 'ID', 'IN', 'US'].sort((a, b) => pos[a].y - pos[b].y).map((c) => {
        const p = pos[c]; const g = HOME[c].y; const air = g - p.y;
        return <React.Fragment key={c}>
          <div style={{position: 'absolute', left: p.x - 60 * (1 - air / 600), top: g + 60, width: 120 * (1 - air / 600), height: 24, borderRadius: '50%', background: 'rgba(90,60,20,.35)'}} />
          <Char a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, exprB(c)), look: c === 'BR' || c === 'AU' ? -1 : 1}} f={f} ex={{rot: c === 'ID' && dig ? -70 : c === 'US' && air > 100 ? -14 : 0, shadow: false, sx: c === 'ID' && dig ? 1.15 : 1, sy: c === 'ID' && dig ? 0.85 : 1}} />
        </React.Fragment>;
      })}
      {kind === 'bonk' && rk > 70 && rk < 200 && <svg width={2200} height={1240} style={{position: 'absolute', left: 0, top: 0}}><Stars x={700} y={560} f={f} /></svg>}
      <svg width={2200} height={1240} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {land > 0 && <Puff x={(ball || {x: 0}).x} y={SAND + 190} k={rk - land} n={14} s={kind === 'ace' || kind === 'ace2' ? 1 : 1.6} />}
        {land > 0 && kind !== 'ace' && kind !== 'ace2' && kind !== 'bonk' && <Shock x={1640} y={950} k={rk - land} />}
        {ball && (land < 0 || rk < land + 60) && <BallProp x={ball.x} y={ball.y} r={30} rot={f * 9} trail={slow || (rk > spikeK && kind !== 'ace') ? Array.from({length: 6}, (_, i) => { const kk = rk - (6 - i) * 2; const rp = kind === 'ace' || kind === 'ace2' || kind === 'bonk' ? rallyPath(kind, kk, 0, 0) : rallyPath('combo', kk, 0, spikeK); return rp.b; }) : []} />}
      </svg>
    </World>
    {slow && <SpeedLines f={f} s={0.9} />}
    {kind === 'combo' && <Flash f={rk} t0={spikeK} d={10} />}
    {kind === 'combo' && Math.abs(rk - spikeK) < 18 && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,.45) 100%)'}} />}
    {(kind === 'ace' || kind === 'ace2') && land > 0 && <BigWord f={rk} t0={land} text="ACE!" col="#ff5a5f" />}
    {kind === 'bonk' && <BigWord f={rk} t0={72} text="BONK!" col="#ffd166" />}
    {kind === 'win' && land > 0 && <BigWord f={rk} t0={land} text="LEFTOVERS WIN!" col="#ffd166" size={120} />}
    {kind === 'win' && <Confetti f={rk} t0={land > 0 ? land : 9999} />}
    <EventHUD f={f} ev={2} label="BEACH VOLLEYBALL" score={sc} teams={['LEFT', 'SAMBA']} t0={s.start} />
    {kind === 'rep' && <Replay f={f} t0={R!.start} />}
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};
// tactics huddle (India's chess plan) - close shot with an animated chalk board
const Huddle: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = s.end - s.start;
  const z = 1 + 0.06 * eIO(k / d);
  const pos: Record<string, Pos> = {US: {x: 1340, y: 760, r: 120}, IN: {x: 960, y: 690, r: 120}, ID: {x: 580, y: 760, r: 120}};
  const draw = (t0: number) => clamp((k - t0) / 40);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2f9be8'}}>
    {CFG.plate ? <Plate set="beach_volley" f={f} blur={7} zoom={1.35 * z} fy={0.7} /> : <div style={{position: 'absolute', inset: 0, transform: `scale(${1.5 * z}) translate(-60px,-80px)`, transformOrigin: '50% 60%', filter: 'blur(5px) saturate(.9)'}}><BeachBG f={f} huddle /></div>}
    <div style={{position: 'absolute', left: 560, top: 70, width: 800, height: 420, borderRadius: 18, background: '#1f4d3a', border: `10px solid #8a5a2b`, boxShadow: '0 20px 40px rgba(0,0,0,.4)', transform: `rotate(-2deg) translateY(${(1 - eOut(k / 16)) * -500}px)`}}>
      <svg width={780} height={400} viewBox="0 0 780 400">
        <rect x={40} y={40} width={700} height={320} fill="none" stroke="#f4f1e6" strokeWidth={4} strokeDasharray="10 8" opacity={0.7} />
        <line x1={390} y1={30} x2={390} y2={370} stroke="#f4f1e6" strokeWidth={6} />
        {[['ID', 120, 280, 'DEFEND', 30], ['IN', 250, 150, 'SET', 70], ['US', 330, 250, 'ATTACK', 110]].map(([c, x, y, t, t0]: any) => <g key={c} opacity={draw(t0)}>
          <circle cx={x} cy={y} r={30} fill="none" stroke="#ffd166" strokeWidth={5} /><text x={x} y={y + 10} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill="#f4f1e6">{c}</text>
          <text x={x} y={y + 64} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#ffd166">{t}</text></g>)}
        {[['M150,270 Q200,140 240,160', 60], ['M270,150 Q330,120 340,230', 100], ['M360,240 Q500,180 640,240', 140]].map(([p, t0]: any, i) => <path key={i} d={p} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="600" strokeDashoffset={600 * (1 - draw(t0))} markerEnd="" />)}
        {[0, 1].map((i) => <text key={i} x={560 + i * 90} y={140} fontFamily="Lilita" fontSize={50} fill="#ff8a80" opacity={draw(40)}>X</text>)}
        <g opacity={draw(10)} transform="translate(650,330) scale(.9)"><path d="M-20,20 h40 l-6,-14 q10,-20 -4,-36 q-10,-10 -26,-6 q8,10 0,18 l-10,4 z" fill="#f4f1e6" /></g>
      </svg>
    </div>
    {['ID', 'IN', 'US'].map((c) => { const p = pos[c]; return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, c === 'IN' ? 'calm' : 'normal'), look: c === 'IN' ? 0 : c === 'US' ? -1 : 1}} f={f} />; })}
    <EventHUD f={f} ev={2} label="TIME OUT" t0={s.start} />
    <Talk s={s} f={f} cam={{x: W / 2, y: H / 2, z: 1}} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ TUG OF WAR
const MUDX = 1200;
export const TugScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const ls = sceneLines(s);
  // rope value: ease between line targets (carry over from previous tug scene)
  const all = LINES.filter((l) => l.o.tug !== undefined);
  let prev = 0, tgt = 0, t0 = s.start;
  for (const l of all) { if (l.start <= f) { prev = tgt; tgt = l.o.tug; t0 = l.start; } }
  const pulseL = all.filter((l) => l.o.pulse && l.start <= f).pop();
  const u = eIO(clamp((f - t0) / 50));
  const pulse = pulseL && f < pulseL.end + 30 ? Math.max(0, Math.sin((f - pulseL.start) * 0.21)) ** 3 * 0.08 : 0;
  const shiver = Math.sin(f * 1.3) * 0.01 + Math.sin(f * 0.37) * 0.015;
  const v = lerp(prev, tgt, u) + pulse + shiver;
  const off = -v * 330; // world x shift of everything on the rope
  const muddy = (lw(s, 'tug', 1.3) && f >= lw(s, 'tug', 1.3)!.start + 30) ? 1 : 0;
  const finT = lw(s, 'tug', 1.3)?.start ?? 1e9;
  const pos: Record<string, Pos> = {};
  const L = [['US', 470], ['IN', 640], ['ID', 800]], R = [['UK', 1600], ['FR', 1770], ['DE', 1940]];
  [...L, ...R].forEach(([c, x]: any) => { let X = x + off; let Y = 930; if (muddy && R.some((q) => q[0] === c)) { const k = f - finT - 20; X = lerp(X, MUDX + (c === 'UK' ? -60 : c === 'FR' ? 60 : 160), eOut(clamp(k / 30))); Y = 930 + 40 * eOut(clamp(k / 30)); } pos[c] = {x: X, y: Y, r: 70}; });
  const ropeY = 925;
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 760, z: 0.85}, left: {x: 680 + off, y: 820, z: 1.45}, right: {x: 1760 + off, y: 820, z: 1.45}, mud: {x: 1000, y: 860, z: 1.6}, mud2: {x: 1200, y: 860, z: 1.5}, spk: {x: 1200, y: 760, z: 1}};
  const cam = camAt(s, f, shots, 'wide', undefined, Math.abs(tgt - prev) > 0.3 && f - t0 < 40 ? 4 : (f - finT > 20 && f - finT < 50 ? 10 : 0));
  const inL = ls.find((l) => l.spk === 'IN' && l.o.pulse);
  const count = inL ? Math.floor(((f - inL.start) / Math.max(1, inL.end - inL.start)) * 7) : -1;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#3a8ee6'}}>
    {CFG.plate && <Plate set="tug_of_war" c={cam} base={shots.wide} f={f} />}
    <World c={cam} w={2400} h={1350}>
      <Stadium f={f} w={2400} h={800} fy={780} excite={0.5 + 0.5 * clamp(Math.abs(v))} rows={8} seed={11} crowdR={18} />
      <svg width={2400} height={1350} style={{position: 'absolute', left: 0, top: 0}}>
        {!CFG.plate && <><rect y={780} width={2400} height={570} fill="#4c9b3f" />
        {Array.from({length: 12}, (_, i) => <rect key={i} x={i * 200} y={780} width={100} height={570} fill="#56a848" />)}</>}
        <ellipse cx={MUDX} cy={990} rx={240} ry={70} fill="#5a3a1c" stroke="#3e2712" strokeWidth={6} />
        <ellipse cx={MUDX - 40} cy={975} rx={150} ry={34} fill="#6b4626" />
        {Array.from({length: 6}, (_, i) => <circle key={i} cx={MUDX - 150 + i * 60} cy={990 + Math.sin(f * 0.1 + i) * 6} r={8} fill="#7a5230" opacity={0.7} />)}
        <line x1={MUDX} y1={880} x2={MUDX} y2={1080} stroke="#fff" strokeWidth={6} strokeDasharray="20 14" opacity={0.8} />
        {/* rope */}
        <path d={`M${300 + off},${ropeY - 10} Q${MUDX + off},${ropeY + 18 + Math.sin(f * 0.5) * 4} ${2100 + off},${ropeY - 10}`} stroke="#b8894a" strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d={`M${300 + off},${ropeY - 10} Q${MUDX + off},${ropeY + 18 + Math.sin(f * 0.5) * 4} ${2100 + off},${ropeY - 10}`} stroke="#8a6230" strokeWidth={22} fill="none" strokeDasharray="10 12" opacity={0.7} />
        <rect x={MUDX + off - 10} y={ropeY - 14} width={20} height={60} fill="#e63946" stroke={INK} strokeWidth={3} />
        {muddy > 0 && <Puff x={MUDX} y={980} k={f - finT - 40} col="#6b4423" n={16} s={1.8} />}
      </svg>
      {Object.entries(pos).sort((a, b) => a[1].y - b[1].y).map(([c, p]) => {
        const left = L.some((q) => q[0] === c);
        const strain = Math.sin(f * (0.5 + sty(c).sp) + sty(c).ph) * 3;
        const fall = muddy && !left ? eOut(clamp((f - finT - 20) / 25)) : 0;
        const e: Expr = muddy ? (left ? 'laugh' : 'sad') : v < -0.6 ? (left ? 'scared' : 'smug') : v > 0.3 ? (left ? 'furious' : 'shock') : 'angry';
        return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, e), look: left ? 1 : -1}} f={f} ex={{rot: (left ? -18 : 18) * (1 - fall) + strain + fall * (c === 'FR' ? 80 : -70), mud: !left ? muddy * clamp((f - finT - 40) / 20) : 0, dy: fall * 20}} />;
      })}
    </World>
    {count >= 0 && count < 6 && f < inL!.end + 20 && <div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', fontFamily: 'Lilita', fontSize: 150, color: count >= 3 ? '#ff7a1a' : '#fff', WebkitTextStroke: `7px ${INK}`, transform: `scale(${back(((f - inL!.start) % ((inL!.end - inL!.start) / 7)) / 8)})`}}>{['EK!', 'DO!', 'TEEN!', 'PULL!', 'PULL!', 'PULL!'][count]}</div>}
    {muddy > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: 'Lilita', fontSize: 140, color: '#ffd166', WebkitTextStroke: `7px ${INK}`, transform: `scale(${back((f - finT - 30) / 10)}) rotate(-5deg)`, opacity: clamp((finT + 160 - f) / 20)}}>SPLASH!</div>}
    <EventHUD f={f} ev={3} label="TUG OF WAR" t0={s.start} />
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ DODGEBALL (final + cold open)
const DHOME: Record<string, {x: number; y: number}> = {US: {x: 800, y: 980}, IN: {x: 560, y: 880}, ID: {x: 600, y: 1120}, UK: {x: 1640, y: 980}, FR: {x: 1840, y: 880}, DE: {x: 1800, y: 1120}, JP: {x: 1980, y: 1010}};
const OUTP: Record<string, {x: number; y: number}> = {IN: {x: 200, y: 1250}, ID: {x: 340, y: 1270}, DE: {x: 2200, y: 1250}, JP: {x: 2060, y: 1270}, FR: {x: 2280, y: 1170}, UK: {x: 2140, y: 1150}};
const GymBG: React.FC<{f: number; cold?: boolean}> = ({f, cold}) => CFG.plate ? null : <>
  <Stadium f={f} w={2400} h={760} fy={740} tod="night" excite={0.7} wave={cold ? 0 : 1} rows={9} seed={21} crowdR={17} />
  <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
    <defs><linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c98b4f" /><stop offset="1" stopColor="#e0a865" /></linearGradient>
      <radialGradient id="spot" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stopColor="#fff" stopOpacity="0.25" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
    <rect y={740} width={2400} height={660} fill="url(#wood)" />
    {Array.from({length: 24}, (_, i) => <line key={i} x1={i * 100} y1={740} x2={i * 100 - 40} y2={1400} stroke="#b37a43" strokeWidth={3} opacity={0.6} />)}
    <rect x={160} y={800} width={2080} height={520} fill="none" stroke="#fff" strokeWidth={8} />
    <line x1={1200} y1={800} x2={1200} y2={1320} stroke="#fff" strokeWidth={8} />
    <circle cx={1200} cy={1060} r={110} fill="none" stroke="#fff" strokeWidth={8} />
    <rect x={160} y={800} width={1040} height={520} fill="#e8590c" opacity={0.12} /><rect x={1200} y={800} width={1040} height={520} fill="#1d3c8f" opacity={0.14} />
    <text x={680} y={1300} textAnchor="middle" fontFamily="Lilita" fontSize={60} fill="#fff" opacity={0.25}>LEFTOVERS</text>
    <text x={1720} y={1300} textAnchor="middle" fontFamily="Lilita" fontSize={60} fill="#fff" opacity={0.25}>TEAM CROWN</text>
    <rect width={2400} height={1400} fill="url(#spot)" />
  </svg>
</>;
export const DodgeScene: React.FC<{s: any; f: number; replayOf?: number}> = ({s, f: f0}) => {
  const cold = !!s.p.cold;
  // the final's timeline (cold open borrows the 'catch' moment)
  const fin = cold ? null : s;
  const dl = (k: string) => fin ? lw(fin, 'dg', k) : null;
  const lStart = dl('start'), lId4 = dl('id4'), lBowl = dl('bowl'), lHit = dl('hitin'), lCatch = dl('catch'), lF3 = dl('final3'), lWin = dl('win');
  const lIdSay = nextLine(lId4), lMiss = nextLine(lIdSay), lBowlN = nextLine(lBowl), lCatchN = nextLine(lCatch);
  const repL = fin ? lw(fin, 'rep', 1) : null;
  let f = f0;
  // replay: re-run the island dodge slowly
  const inRep = repL && f0 >= repL.start && f0 < repL.end + 30;
  if (inRep && lMiss) f = lerp(lMiss.start - 10, lMiss.end, clamp((f0 - repL!.start) / Math.max(1, repL!.end + 30 - repL!.start)));
  const at = (l: Line | null, u: number) => l ? l.start + (l.end - l.start) * u : 1e9;
  const pos: Record<string, Pos> = {};
  const outs: Record<string, number> = {}; // c -> time out
  const backIn = at(lCatchN, 0.5);
  if (!cold) {
    outs.DE = at(lBowlN, 0.32); outs.JP = at(lBowlN, 0.66); outs.IN = at(lHit, 0.32); outs.ID = at(lHit, 0.58); outs.FR = at(lCatchN, 0.15); outs.UK = at(lF3, 0.62);
  }
  const balls: {x: number; y: number; r?: number}[] = [];
  for (const c of Object.keys(DHOME)) {
    let {x, y} = DHOME[c]; const st = sty(c);
    if (cold) { if (c === 'IN' || c === 'ID' || c === 'DE' || c === 'JP') { x = OUTP[c].x; y = OUTP[c].y; } }
    else {
      const to = outs[c];
      if (to !== undefined && f > to) { const back = (c === 'IN' || c === 'ID') && f > backIn; const u = eIO(clamp((f - to - 20) / 40)); x = lerp(x, OUTP[c].x, u); y = lerp(y, OUTP[c].y, u); if (back) { const b = eIO(clamp((f - backIn) / 40)); x = lerp(OUTP[c].x, DHOME[c].x, b); y = lerp(OUTP[c].y, DHOME[c].y, b); } }
      if (lStart && f < lStart.start + 60) { const u = eOut(clamp((f - lStart.start) / 60)); x = lerp(c in {US: 1, IN: 1, ID: 1} ? 300 : 2100, x, u); }
      if (c === 'IN' && lBowl && f > lBowl.start && f < at(lBowlN, 0.2)) x += 120 * Math.sin(clamp((f - lBowl.start) / Math.max(1, at(lBowlN, 0.15) - lBowl.start)) * Math.PI);
      if (c === 'US' && lCatchN && f > lCatch!.start && f < at(lCatchN, 0.4)) x -= 60 * eOut(clamp((f - at(lCatchN, 0.05)) / 20));
      if (lF3 && f > lF3.start - 60 && f < lF3.start && HEROES.includes(c)) x = lerp(x, x + 120, eOut(clamp((f - lF3.start + 60) / 40)));
      if (lWin && f > lWin.start && HEROES.includes(c)) y -= Math.abs(Math.sin((f - lWin.start) * (0.14 + st.sp * 0.3) + HEROES.indexOf(c))) * 120;
    }
    pos[c] = {x, y, r: 64};
  }
  // ---- balls
  const throwBall = (from: {x: number; y: number}, to: {x: number; y: number}, t0: number, t1: number, h = 80) => { if (f >= t0 && f <= t1) balls.push(arc(from, to, h, (f - t0) / (t1 - t0))); };
  let split = 0;
  if (cold) {
    // frozen moment: ball inching toward USA
    const u = clamp((f0 - s.start) / (s.end - s.start));
    balls.push(arc({x: 1640, y: 960}, {x: 820, y: 960}, 60, 0.35 + u * 0.25));
  } else {
    if (lId4 && lMiss) {
      const tA = lId4.start + 20, tB = lMiss.start + 10;
      ['UK', 'FR', 'DE', 'JP'].forEach((c, i) => {
        const tPass = at(lMiss, 0.15 + i * 0.2);
        const from = DHOME[c], tgt = {x: DHOME.ID.x + (i - 1.5) * 50, y: DHOME.ID.y - 30 + (i % 2) * 40};
        if (f >= tA && f < tB) { const u = clamp((f - tA) / (tB - tA)); balls.push(arc(from, {x: lerp(from.x, tgt.x, 0.85), y: lerp(from.y, tgt.y, 0.85)}, 120, 0.86 * eOut(u) + 0.0 * u)); }
        else if (f >= tB && f < tPass + 40) { const u = clamp((f - tB) / Math.max(1, tPass + 40 - tB)); const p0 = arc(from, {x: lerp(from.x, tgt.x, 0.85), y: lerp(from.y, tgt.y, 0.85)}, 120, 0.86); balls.push({x: lerp(p0.x, -200, Math.pow(u, 1.6) * (f > tPass - 10 ? 1 : 0.15)), y: p0.y + 30 * u}); }
      });
      if (f > lIdSay!.start + 10 && f < lMiss.end + 40) split = eOut(clamp((f - lIdSay!.start - 10) / 30)) * (1 - eOut(clamp((f - lMiss.end) / 30)));
    }
    if (lBowl && lBowlN) {
      const rel = at(lBowlN, 0.12), hitDE = outs.DE, hitJP = outs.JP;
      const from = {x: DHOME.IN.x + 120, y: DHOME.IN.y - 40};
      if (f >= rel && f < hitDE) { const u = (f - rel) / (hitDE - rel); balls.push({x: lerp(from.x, DHOME.DE.x, u), y: lerp(from.y, DHOME.DE.y, u) + Math.sin(u * Math.PI * 2) * 90}); }
      else if (f >= hitDE && f < hitJP) { const u = (f - hitDE) / (hitJP - hitDE); balls.push(arc(DHOME.DE, DHOME.JP, 240, u)); }
      else if (f >= hitJP && f < hitJP + 40) balls.push(arc(DHOME.JP, {x: 2300, y: 1300}, 120, (f - hitJP) / 40));
    }
    if (lHit) { throwBall(DHOME.FR, DHOME.IN, at(lHit, 0.12), outs.IN, 60); throwBall(DHOME.FR, DHOME.ID, at(lHit, 0.4), outs.ID, 60); }
    if (lCatchN) {
      const tc = outs.FR - 12; const fw = warp(f, tc, 30, 0.25);
      if (f >= lCatch!.end - 30 && f < tc) { const u = clamp((fw - (lCatch!.end - 30)) / Math.max(1, warp(tc, tc, 30, 0.25) - (lCatch!.end - 30))); balls.push(arc(DHOME.FR, {x: DHOME.US.x + 60, y: DHOME.US.y - 30}, 50, u)); }
      else if (f >= tc && f < lF3!.start + 20) balls.push({x: pos.US.x + 70, y: pos.US.y - 10 + Math.sin(f * 0.2) * 4});
    }
    if (lF3) { const t0 = at(lF3, 0.15); HEROES.forEach((c, i) => throwBall({x: pos[c].x + 60, y: pos[c].y - 30}, {x: DHOME.UK.x, y: DHOME.UK.y - 10 + (i - 1) * 30}, t0 + i * 4, outs.UK, 140 - i * 40)); }
  }
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 900, z: 0.82}, right: {x: 1800, y: 960, z: 1.35}, idd: {x: 820, y: 1040, z: 1.3}, bowl: {x: 900, y: 950, z: 1.15}, bowl2: {x: 1500, y: 980, z: 0.95}, out: {x: 420, y: 1120, z: 1.25}, usd: {x: 1100, y: 960, z: 1.2}, three: {x: 700, y: 990, z: 1.3}, two: {x: 690, y: 940, z: 1.45}, two2: {x: 590, y: 1010, z: 1.45}, board: {x: 1200, y: 920, z: 0.9}, final: {x: 1250, y: 960, z: 0.98}, spk: {x: 1200, y: 960, z: 1}};
  const ev = (t: number | undefined) => t !== undefined && f > t && f < t + 26;
  const hitShake = ['DE', 'JP', 'IN', 'ID', 'FR', 'UK'].some((c) => ev(outs[c]));
  const cam0 = cold ? {x: lerp(1100, 1000, clamp((f0 - s.start) / (s.end - s.start))), y: 950, z: lerp(1.15, 1.5, eIO(clamp((f0 - s.start) / (s.end - s.start))))} : camAt(s, f0, shots, 'wide', undefined, hitShake ? 7 : 0);
  const cam = CFG.plate ? {...cam0, y: cam0.y - 230} : cam0;
  // clock
  const clockS = cold ? 10 : s.p.pre ? 90 : (() => { const a = s.start, b = outs.FR ?? s.end; if (f < b) return Math.round(lerp(90, 10, clamp((f - a) / Math.max(1, b - a)))); return Math.max(1, Math.round(lerp(10, 3, clamp((f - b) / Math.max(1, (lWin?.start ?? s.end) - b))))); })();
  const exprD = (c: string): Expr => {
    const to = outs[c];
    if (to !== undefined && f > to && f < to + 40) return 'dead';
    if (to !== undefined && f > to && !(HEROES.includes(c) && f > backIn) ) return c === 'UK' || c === 'FR' ? 'sad' : 'sad';
    if (cold) return HEROES.includes(c) ? (c === 'US' ? 'scared' : 'shock') : 'smug';
    if (lWin && f > lWin.start) return HEROES.includes(c) ? 'laugh' : 'sad';
    if (c === 'ID' && split > 0.1) return 'laugh';
    if (c === 'US' && lCatchN && f > lCatch!.start && f < at(lCatchN, 0.6)) return f > outs.FR - 12 ? 'proud' : 'furious';
    if (s.p.pre) return HEROES.includes(c) ? 'happy' : 'smug';
    return HEROES.includes(c) ? 'angry' : 'smug';
  };
  const slowCatch = lCatchN && Math.abs(f - (outs.FR - 12)) < 30;
  const IDp = pos.ID;
  const chunks = [[0, 0, 40, 0, 60, 40, 30, 70, 0, 60], [55, 5, 100, 10, 95, 55, 60, 50], [5, 60, 50, 50, 45, 100, 0, 95], [55, 55, 100, 60, 95, 100, 50, 100], [30, 30, 60, 25, 70, 60, 35, 70]];
  const dirs = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.4]];
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1030', filter: cold ? 'saturate(.8) contrast(1.08)' : inRep ? 'saturate(.55) contrast(1.1) sepia(.15)' : undefined}}>
    {CFG.plate && <Plate set="dodgeball_arena" c={cam} base={shots.wide} f={f} dim={cold ? 0.25 : 0} />}
    <World c={cam} w={2400} h={1400}>
      <GymBG f={f} cold={cold} />
      {!CFG.plate && <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <Jumbo x={1200} y={300} w={560} h={200} f={f} text={`${Math.floor(clockS / 60)}:${String(clockS % 60).padStart(2, '0')}`} sub={cold ? 'THE FINAL' : 'LEFTOVERS vs CROWN'} col={clockS <= 10 ? '#ff5a5f' : '#ffb703'} />
      </svg>}
      {Object.keys(DHOME).filter((c) => !(c === 'ID' && split > 0.02)).sort((a, b) => pos[a].y - pos[b].y).map((c) => {
        const p = pos[c]; const hitR = outs[c] !== undefined && f > outs[c] && f < outs[c] + 30;
        return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f0, c, exprD(c)), look: HEROES.includes(c) ? 1 : -1}} f={f} ex={{rot: hitR ? (f - outs[c]) * 24 : 0, gray: outs[c] !== undefined && f > outs[c] + 40 && !(HEROES.includes(c) && f > backIn) ? 0.6 : 0}} />;
      })}
      {split > 0.02 && chunks.map((poly, i) => {
        const pts: string[] = []; for (let k = 0; k < poly.length; k += 2) pts.push(`${poly[k]}% ${poly[k + 1]}%`);
        const d = split * 150; const r = IDp.r;
        return <div key={i} style={{position: 'absolute', left: IDp.x - r * 2.2 + dirs[i][0] * d, top: IDp.y - r * 2.2 + dirs[i][1] * d * 0.8 + Math.sin(f * 0.3 + i) * 8 * split, width: r * 4.4, height: r * 4.4, clipPath: `polygon(${pts.join(',')})`, transform: `rotate(${split * (i - 2) * 12}deg)`}}>
          <Ball c="ID" r={r} e={exprOf(s, f0, 'ID', 'laugh')} t={f} acc={['band:#ff7a1a']} /></div>;
      })}
      {split > 0.3 && <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>{Array.from({length: 7}, (_, i) => <path key={i} d={`M${IDp.x - 200 + i * 60},${IDp.y + 70} q20,-8 40,0`} stroke="#5fd3e0" strokeWidth={6} fill="none" opacity={0.6 * split} />)}</svg>}
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {balls.map((b, i) => <BallProp key={i} x={b.x} y={b.y} r={34} kind="dodge" rot={f * 12 + i * 40} />)}
        {Object.entries(outs).map(([c, t]) => <Shock key={c} x={DHOME[c].x} y={DHOME[c].y} k={f - t} col="#ffd166" />)}
      </svg>
    </World>
    {CFG.plate && <HUDBoard bh={200} cy={300}><Jumbo x={1200} y={300} w={560} h={200} f={f} text={`${Math.floor(clockS / 60)}:${String(clockS % 60).padStart(2, '0')}`} sub={cold ? 'THE FINAL' : 'LEFTOVERS vs CROWN'} col={clockS <= 10 ? '#ff5a5f' : '#ffb703'} /></HUDBoard>}
    {(slowCatch || split > 0.2 || cold) && <SpeedLines f={f} s={cold ? 0.5 : 0.8} />}
    {cold && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,.6) 100%)'}} />}
    {cold && f0 > s.end - 40 && <div style={{position: 'absolute', inset: 0, background: `repeating-linear-gradient(0deg, rgba(255,255,255,.12) 0 3px, rgba(0,0,0,0) 3px 9px)`, transform: `translateY(${(f0 * 23) % 40}px)`}}><div style={{position: 'absolute', left: 60, top: 60, fontFamily: 'Lilita', fontSize: 60, color: '#fff'}}>◀◀ REWIND</div></div>}
    {!cold && <EventHUD f={f0} ev={4} label="THE FINAL · DODGEBALL" t0={s.start} />}
    {!cold && outs.DE && <BigWord f={f} t0={outs.DE} text="OUT!" col="#ff5a5f" size={120} y={260} />}
    {!cold && outs.JP && <BigWord f={f} t0={outs.JP} text="DOUBLE!" col="#ffd166" size={130} y={260} />}
    {!cold && outs.FR && <BigWord f={f} t0={outs.FR - 10} text="CAUGHT!" col="#06d6a0" size={130} y={260} />}
    {!cold && outs.UK && <BigWord f={f} t0={outs.UK} text="OUT!" col="#ff5a5f" size={140} y={260} />}
    {lWin && <Confetti f={f0} t0={lWin.start} />}
    {lWin && <Flash f={f0} t0={lWin.start} d={14} col="#ffd166" />}
    {inRep && <Replay f={f0} t0={repL!.start} />}
    <Talk s={s} f={f0} cam={cam} act={{...pos, ...(split > 0.02 ? {ID: {...IDp, y: IDp.y - 120 * split}} : {})}} />
  </AbsoluteFill>;
};
