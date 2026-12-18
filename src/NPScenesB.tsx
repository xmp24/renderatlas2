// Beach volleyball, tug of war, dodgeball final, podium, closing question, fact cards, CTA
import React from 'react';
import {Char, Cam, Line, LINES, byId, clamp, eIO, eOut, lerp, hash, jump, kf, sceneLines, lastOpt, Burst, Stamp, Puff, Sparkle, Confetti, INK, FlagDot, back, W, H, Expr} from './NPCore';
import {Built, P, speakingExpr, curLine} from './NPScenesA';

const camFrom = (s: any, f: number, shot: (l: Line | null) => Cam, d = 24): Cam => {
  const ls = sceneLines(s).filter((l) => l.start <= f);
  const c1 = shot(ls[ls.length - 1] || null), c0 = shot(ls[ls.length - 2] || null); const u = ls.length ? eIO((f - ls[ls.length - 1].start) / d) : 1;
  return {x: lerp(c0.x, c1.x, u), y: lerp(c0.y, c1.y, u), z: lerp(c0.z, c1.z, u)};
};
const BallSvg: React.FC<{x: number; y: number; r: number; kind: 'volley' | 'dodge'; rot?: number}> = ({x, y, r, kind, rot = 0}) => <svg style={{position: 'absolute', left: x - r, top: y - r, overflow: 'visible'}} width={r * 2} height={r * 2}>
  <g transform={`rotate(${rot} ${r} ${r})`}>{kind === 'volley' ? <><circle cx={r} cy={r} r={r - 2} fill="#fffdf2" stroke={INK} strokeWidth={4} /><path d={`M${r},2 Q${r * 0.4},${r} ${r},${2 * r - 2} M3,${r * 0.8} Q${r},${r * 1.1} ${2 * r - 3},${r * 0.8} M${r * 0.3},${r * 1.6} Q${r},${r * 0.7} ${r * 1.7},${r * 1.6}`} stroke="#f4a300" strokeWidth={4} fill="none" /></>
    : <><circle cx={r} cy={r} r={r - 2} fill="#e63946" stroke={INK} strokeWidth={4} /><ellipse cx={r * 0.7} cy={r * 0.6} rx={r * 0.3} ry={r * 0.18} fill="#fff" opacity={0.5} /></>}</g>
</svg>;
// ball along a list of [x, y, frame] points with arcs
const arcPath = (pts: [number, number, number, number?][], f: number) => {
  if (f <= pts[0][2]) return {x: pts[0][0], y: pts[0][1], on: f >= pts[0][2] - 1};
  for (let i = 1; i < pts.length; i++) if (f < pts[i][2]) {
    const [x0, y0, t0] = pts[i - 1], [x1, y1, t1, hh = 260] = pts[i]; const u = (f - t0) / Math.max(1, t1 - t0);
    return {x: lerp(x0, x1, u), y: lerp(y0, y1, u) - Math.sin(u * Math.PI) * hh, on: true};
  }
  const l = pts[pts.length - 1]; return {x: l[0], y: l[1], on: true};
};
// ================================================================== BEACH VOLLEYBALL
const BH: Record<string, P> = {ID: {x: 180, y: 930, r: 70}, IN: {x: 350, y: 830, r: 66}, US: {x: 530, y: 890, r: 74}, BR: {x: 1460, y: 905, r: 70}, AU: {x: 1730, y: 990, r: 74}};
export const buildBeach = (s: any, f: number): Built => {
  const cur = curLine(f, s);
  const acts: Record<string, P> = {};
  const huddle = ['IN_ba2a44fc16', 'IN_71ebc7e6a5', 'N_daba517170', 'IN_a51f8080e4', 'ID_6116b7d9a6', 'N_7feab9f43b'].map(byId);
  const inHuddle = f >= huddle[0].end && f < huddle[5].end + 10;
  const sc = lastOpt(f, 'sc', s.start).v || '0-0';
  const [a, b] = sc.split('-').map(Number);
  const rally = LINES.filter((l) => l.o.rally && l.start >= s.start && l.start <= f).pop();
  const rk = rally ? f - rally.start : 999;
  const rep = byId('N_2c5d3ca507');
  const isRep = f >= rep.start && f < rep.end + 10;
  const rf = isRep ? byId('US_07f6af2f26').start - 50 + (f - rep.start) * 0.45 : f;
  // per-rally ball keyframes (relative frames) + hitters
  let pts: [number, number, number, number?][] = []; const hits: [string, number][] = []; let landBurst: [string, number, number, number] | null = null;
  const NET = [940, 300];
  const R = (k: number, l: Line) => l.start + k;
  const rl = isRep ? byId('N_58818fa462') : rally;
  if (rl) {
    const t = (k: number) => R(k, rl);
    switch (rl.o.rally) {
      case 'ace': pts = [[1460, 840, t(10)], [1000, 220, t(36), 120], [230, 1030, t(60), 60]]; hits.push(['BR', t(10)]); landBurst = ['ACE!', 260, 860, t(60)]; break;
      case 'ace2': pts = [[1720, 930, t(5)], [960, 260, t(30), 120], [520, 880, t(50), 40], [700, 1040, t(70), 120]]; hits.push(['AU', t(5)]); landBurst = ['BONK!', 520, 760, t(50)]; break;
      case 'bonk': pts = [[1460, 840, t(5)], [940, 260, t(30), 140], [380, 900, t(55), 80]]; hits.push(['BR', t(5)]); landBurst = ['CRASH!', 380, 760, t(55)]; break;
      case 'combo': pts = [[1460, 840, t(10)], [960, 250, t(36), 140], [200, 930, t(56), 60], [340, 740, t(90), 260], [520, 800, t(124), 200], [1500, 1000, byId('US_07f6af2f26').start + 14, 40]]; hits.push(['BR', t(10)], ['ID', t(56)], ['IN', t(90)], ['US', t(124)]); landBurst = ['SPIKE!', 1450, 820, byId('US_07f6af2f26').start + 14]; break;
      case 'run': { const seq: [number, number, number][] = []; for (let i = 0; i < 8; i++) { const left = i % 2 === 0; seq.push([left ? 1460 : 520, left ? 840 : 840, t(i * 34)]); } pts = seq.map((p) => [p[0], p[1], p[2], 300] as [number, number, number, number]); for (let i = 0; i < 8; i++) hits.push([i % 2 === 0 ? 'BR' : (['ID', 'IN', 'US'][i % 3]), t(i * 34)]); break; }
      case 'win': pts = [[200, 930, t(10)], [340, 740, t(40), 240], [520, 800, t(70), 200], [1620, 1010, t(92), 40]]; hits.push(['ID', t(10)], ['IN', t(40)], ['US', t(70)]); landBurst = ['POINT!', 1600, 860, t(92)]; break;
    }
  }
  const hitK = (c: string) => { let best = 999; for (const [h, t] of hits) if (h === c && rf >= t - 14 && rf - t < best) best = rf - t; return best; };
  const items: React.ReactNode[] = [];
  for (const c of ['ID', 'IN', 'US', 'BR', 'AU']) {
    let p = {...BH[c]};
    if (inHuddle && ['US', 'IN', 'ID'].includes(c)) p = {US: {x: 580, y: 960, r: 84}, IN: {x: 420, y: 890, r: 80}, ID: {x: 260, y: 980, r: 80}}[c] as P;
    const hk = hitK(c); const ex: any = {};
    if (hk > -14 && hk < 24) { const u = (hk + 14) / 38; ex.dy = -Math.sin(u * Math.PI) * (c === 'US' ? 170 : 90); ex.sy = hk < -8 ? 0.86 : 1.06; ex.sx = hk < -8 ? 1.12 : 0.95; ex.rot = c === 'ID' ? Math.sin(u * Math.PI) * -50 : 0; }
    if (rl && rl.o.rally === 'bonk' && ['US', 'IN', 'ID'].includes(c) && rk > 35 && rk < 120) { p = {...p, x: lerp(p.x, 380, clamp((rk - 35) / 20))}; ex.rot = Math.sin(rk) * 8; }
    let e: Expr = ['BR', 'AU'].includes(c) ? (a > b ? 'shock' : 'smug') : (b > a + 4 && a < 10 ? 'angry' : 'happy');
    if (rl && rl.o.rally === 'bonk' && ['US', 'IN', 'ID'].includes(c) && rk > 55 && rk < 160) e = 'dead';
    if (a >= 21) e = ['BR', 'AU'].includes(c) ? 'shock' : 'laugh';
    acts[c] = p;
    items.push(<Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: speakingExpr(c, f, e), look: ['BR', 'AU'].includes(c) ? -1 : 1}} f={f} ex={{...ex, acc: ['US', 'IN', 'ID'].includes(c) ? ['teamband'] : undefined}} />);
  }
  const bp = pts.length ? arcPath(pts, rf) : {x: 1500, y: 980, on: true};
  const showBall = !inHuddle;
  const world = <>
    {items}
    {showBall && bp.on && <BallSvg x={bp.x} y={bp.y} r={26} kind="volley" rot={rf * 12} />}
    {landBurst && <Puff x={landBurst[1]} y={landBurst[2] + 150} k={rf - landBurst[3]} col="#f1d9a6" n={12} />}
  </>;
  const screen = <>
    {landBurst && <Burst x={960} y={300} k={rf - landBurst[3]} text={landBurst[0]} col={landBurst[0] === 'SPIKE!' || landBurst[0] === 'POINT!' ? '#06d6a0' : '#ff4d6d'} size={landBurst[0] === 'SPIKE!' ? 120 : 90} life={60} />}
    {inHuddle && f >= huddle[1].start && <TacticBoard f={f} k={f - huddle[1].start} />}
    {isRep && <ReplayTag f={f} />}
    {a >= 21 && <Confetti f={f} k={f - byId('N_196f7725bd').start - 140} n={60} />}
  </>;
  const shot = (l: Line | null): Cam => {
    if (!l) return {x: 960, y: 640, z: 1};
    if (l.o.fact) return inHuddle ? {x: 420, y: 800, z: 1.45} : {x: 960, y: 640, z: 1.02};
    if (inHuddle || ['IN_ba2a44fc16', 'IN_71ebc7e6a5', 'IN_a51f8080e4', 'ID_6116b7d9a6'].includes(l.id)) return {x: 430, y: 800, z: 1.5};
    if (l.o.rally || l.spk === 'N') return l.o.rep ? {x: 1100, y: 640, z: 1.15} : {x: 960, y: 620, z: 1.0};
    if (l.id === 'US_07f6af2f26') return {x: 900, y: 620, z: 1.1};
    const p = acts[l.spk]; return p ? {x: p.x, y: p.y - 120, z: 1.5} : {x: 960, y: 640, z: 1};
  };
  return {cam: camFrom(s, f, shot), plate: 'beach_volley_court', acts, world, screen, filter: isRep ? 'sepia(0.3) saturate(1.2)' : undefined};
};
const ReplayTag: React.FC<{f: number}> = ({f}) => <><div style={{position: 'absolute', left: 260, top: 180, fontFamily: 'Lilita', fontSize: 54, color: '#fff', textShadow: `0 4px 0 ${INK}`, display: 'flex', alignItems: 'center', gap: 14}}><div style={{width: 28, height: 28, borderRadius: 14, background: '#ff2a2a', opacity: Math.floor(f / 20) % 2 ? 1 : 0.3}} />REPLAY</div><div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.07) 0 2px, transparent 2px 5px)'}} /></>;
const TacticBoard: React.FC<{f: number; k: number}> = ({f, k}) => {
  const d = (t: number) => clamp((k - t) / 30);
  return <div style={{position: 'absolute', left: 1080, top: 170, width: 640, height: 430, transform: `rotate(2deg) scale(${back(k / 14)})`, background: '#2f5d43', border: '14px solid #a9875a', borderRadius: 10, boxShadow: '0 12px 0 rgba(0,0,0,.35)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 8, textAlign: 'center', fontFamily: 'Lilita', fontSize: 36, color: '#f4f8f0'}}>THE PLAN</div>
    <svg width={612} height={402} style={{position: 'absolute', left: 0, top: 0}}>
      <line x1={306} y1={70} x2={306} y2={390} stroke="#fff" strokeWidth={5} strokeDasharray="12 10" opacity={0.8} />
      {[['ID', 90, 320, 'DEFEND'], ['IN', 170, 150, 'SET'], ['US', 250, 260, 'ATTACK']].map(([c, x, y, t], i) => <g key={c as string} opacity={d(i * 25)}><circle cx={x as number} cy={y as number} r={28} fill="none" stroke="#fff" strokeWidth={5} /><text x={x as number} y={(y as number) + 12} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#ffd166">{c as string}</text><text x={(x as number)} y={(y as number) + 62} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={22} fill="#fff">{t as string}</text></g>)}
      <path d={`M110,300 Q140,200 160,175`} stroke="#ffd166" strokeWidth={5} fill="none" strokeDasharray="300" strokeDashoffset={300 * (1 - d(80))} />
      <path d={`M190,150 Q230,180 245,235`} stroke="#ffd166" strokeWidth={5} fill="none" strokeDasharray="300" strokeDashoffset={300 * (1 - d(110))} />
      <path d={`M270,250 Q400,120 520,300`} stroke="#ff4d6d" strokeWidth={7} fill="none" strokeDasharray="600" strokeDashoffset={600 * (1 - d(140))} />
      {d(170) > 0 && <text x={520} y={350} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#ff4d6d" opacity={d(170)}>BOOM</text>}
    </svg>
  </div>;
};

// ================================================================== TUG OF WAR
export const buildTug = (s: any, f: number): Built => {
  const ls = sceneLines(s);
  let tug = 0;
  { const tl = ls.filter((l) => l.o.tug !== undefined); let prev = 0, val = 0; for (const l of tl) { if (l.start <= f) { prev = val; val = l.o.tug; const u = eIO((f - l.start) / 50); tug = lerp(prev, val, u); } } }
  const pulseL = ls.find((l) => l.id === 'IN_11e1032ab1')!;
  const pulse = f >= pulseL.start && ls.some((l) => l.o.pulse && l.start <= f && f < l.end + 30);
  const pp = pulse ? Math.max(0, Math.sin((f - pulseL.start) * 0.16)) : 0;
  const dx = -tug * 240 - pp * 18;
  const fall = byId('N_bb8091e7cf'); const fk = f - fall.start;
  const usMud = byId('US_63f62e00ea');
  const acts: Record<string, P> = {};
  const items: React.ReactNode[] = [];
  const ropeY = 790;
  const left = [['US', 610], ['IN', 440], ['ID', 270]] as [string, number][];
  const right = [['UK', 1320], ['DE', 1490], ['FR', 1660]] as [string, number][];
  for (const [c, x0] of left) {
    const x = x0 + dx; const strain = Math.abs(tug) > 0.3 || pulse;
    acts[c] = {x, y: ropeY + 20, r: 70};
    const e: Expr = speakingExpr(c, f, tug < -0.3 ? 'scared' : pulse || tug > 0.3 ? 'furious' : 'angry');
    items.push(<Char key={c} a={{c, x, y: ropeY + 20, r: 70, e, look: 1}} f={f} ex={{rot: -16 - (strain ? 8 : 0) + Math.sin(f * 0.8) * (strain ? 3 : 0), acc: ['teamband'], mud: c === 'US' && f > usMud.start + 30 ? 0.6 : 0, calm: true, dy: c === 'US' && f > usMud.start && f < byId('ID_93b6f85c33').start ? 20 : 0}} />);
  }
  for (const [c, x0] of right) {
    let x = x0 + dx, y = ropeY + 20; let rot = 16 + Math.sin(f * 0.7) * 2;
    let mud = 0;
    if (fk > 0) { const j = jump(fk / 45, x0 + dx, y, 940 + (c === 'UK' ? 0 : c === 'DE' ? 120 : 240) - 60, 860, 160, 200); x = j.x; y = j.y; rot = j.rot; mud = clamp((fk - 45) / 6); }
    acts[c] = {x, y, r: 68};
    items.push(<Char key={c} a={{c, x, y, r: 68, e: speakingExpr(c, f, fk > 45 ? 'dead' : tug > 0.3 ? 'shock' : 'smug'), look: -1}} f={f} ex={{rot, mud, calm: true}} />);
  }
  const rope = <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={H}>
    <path d={`M-100,${ropeY + 6} Q960,${ropeY + 18 + Math.sin(f * 0.9) * (pp * 6)} 2020,${ropeY + 6}`} stroke="#8a5a2b" strokeWidth={16} fill="none" />
    <path d={`M-100,${ropeY + 6} Q960,${ropeY + 18} 2020,${ropeY + 6}`} stroke="#c49a5a" strokeWidth={8} fill="none" strokeDasharray="14 10" strokeDashoffset={dx} />
    <rect x={960 + dx - 10} y={ropeY - 30} width={20} height={64} rx={4} fill="#e63946" stroke={INK} strokeWidth={3} />
  </svg>;
  const words = ['EK!', 'DO!', 'TEEN!', 'PULL!'];
  const pk = f - (pulseL.start + Math.round((pulseL.end - pulseL.start) * 0.45));
  const screen = <>
    {pk > 0 && pk < 4 * 22 + 30 && words.map((w, i) => <Burst key={w} x={420 + i * 360} y={330} k={pk - i * 22} text={w} col="#ff9933" size={w === 'PULL!' ? 110 : 80} life={40} />)}
    {fk > 40 && fk < 140 && <Burst x={960} y={330} k={fk - 40} text="SPLASH!" col="#a0522d" size={110} life={100} />}
    {f > usMud.start + 20 && f < usMud.start + 90 && <Burst x={760} y={380} k={f - usMud.start - 20} text="SPLAT!" col="#a0522d" size={70} life={70} />}
  </>;
  const mudFx = fk > 40 && fk < 120 ? <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>{Array.from({length: 22}, (_, i) => { const u = (fk - 40) / 80; const a = Math.PI * (0.1 + hash(i) * 0.8); const d = eOut(u) * (200 + hash(i + 3) * 260); return <ellipse key={i} cx={1080 + Math.cos(a) * d * (i % 2 ? 1 : -1)} cy={860 - Math.sin(a) * d + u * u * 300} rx={16} ry={11} fill="#6b4423" stroke={INK} strokeWidth={2} opacity={1 - u} />; })}</svg> : null;
  const shot = (l: Line | null): Cam => {
    if (!l || l.spk === 'N') return fk > 0 ? {x: 1000, y: 700, z: 1.15} : {x: 960, y: 640, z: 1.0};
    const p = acts[l.spk]; return p ? {x: p.x + (p.x < 960 ? 120 : -120), y: p.y - 120, z: 1.45} : {x: 960, y: 640, z: 1};
  };
  return {cam: camFrom(s, f, shot), plate: 'tug_of_war_mud_field', acts, world: <>{rope}{items}{mudFx}</>, screen, shake: pp > 0.8 ? 4 : fk > 40 && fk < 70 ? 8 : 0};
};
export const tugValue = (f: number) => { const tl = LINES.filter((l) => l.o.tug !== undefined && l.start <= f); return tl.length ? tl[tl.length - 1].o.tug : 0; };

// ================================================================== DODGEBALL
const DH: Record<string, P> = {US: {x: 760, y: 860, r: 78}, IN: {x: 510, y: 770, r: 70}, ID: {x: 540, y: 910, r: 72}, UK: {x: 1260, y: 860, r: 78}, FR: {x: 1480, y: 770, r: 70}, DE: {x: 1450, y: 915, r: 72}, JP: {x: 1680, y: 850, r: 68}};
const OUTP: Record<string, P> = {IN: {x: 170, y: 720, r: 42}, ID: {x: 290, y: 735, r: 42}, DE: {x: 1660, y: 720, r: 42}, JP: {x: 1770, y: 735, r: 42}, FR: {x: 1550, y: 730, r: 42}, UK: {x: 1450, y: 725, r: 42}};
export const dodgeOut = (c: string, f: number): number | null => {
  const t = (id: string, k: number) => byId(id).start + k;
  const outs: Record<string, [number, number?][]> = {
    DE: [[t('N_9e7b5e3f04', 110)]], JP: [[t('N_9e7b5e3f04', 190)]],
    IN: [[t('N_9e3cc6dd05', 70), t('N_d112199d9a', 120)]], ID: [[t('N_9e3cc6dd05', 150), t('N_d112199d9a', 140)]],
    FR: [[t('N_d112199d9a', 70)]], UK: [[t('N_aed50646e7', 150)]],
  };
  for (const [a, b] of outs[c] || []) if (f >= a && (b === undefined || f < b)) return f - a;
  return null;
};
export const buildDodge = (s: any, f: number): Built => {
  const pre = !!s.p.pre;
  const acts: Record<string, P> = {};
  const items: React.ReactNode[] = [];
  const balls: React.ReactNode[] = []; const bursts: React.ReactNode[] = [];
  const t = (id: string, k = 0) => byId(id).start + k;
  const rep = byId('N_52c78713d2'); const isRep = f >= rep.start && f < rep.end + 10;
  const rf = isRep ? t('N_1a28b85d18', -20) + (f - rep.start) * 0.5 : f;
  const islands = rf >= t('N_1a28b85d18', -30) && rf < t('N_52c78713d2', isRep ? 9999 : 0);
  const win = f >= t('N_820240d17f');
  for (const c of pre ? ['US', 'IN', 'ID'] : Object.keys(DH)) {
    let p = {...DH[c]}; const ex: any = {}; let e: Expr = ['US', 'IN', 'ID'].includes(c) ? 'angry' : 'smug';
    if (pre) { p = {US: {x: 740, y: 930, r: 90}, IN: {x: 960, y: 890, r: 86}, ID: {x: 1180, y: 940, r: 86}}[c] as P; e = 'calm'; }
    const ok = pre ? null : dodgeOut(c, rf);
    if (ok !== null) { const j = jump(ok / 40, p.x, p.y, OUTP[c].x, OUTP[c].y, 260, c === 'UK' ? 720 : 360); p = {x: j.x, y: j.y, r: lerp(p.r, OUTP[c].r, clamp(ok / 40))}; ex.rot = j.rot; e = ok < 120 ? 'dead' : 'sad'; if (ok < 60) bursts.push(<Burst key={'o' + c} x={-9999} y={0} k={-1} text="" />); }
    if (c === 'ID' && islands && ok === null) {
      // Indonesia splits into islands
      const u = clamp((rf - t('N_1a28b85d18', -30)) / 20);
      for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; const ix = p.x + Math.cos(a) * 150 * u, iy = p.y - 60 + Math.sin(a) * 80 * u; items.push(<Char key={'isl' + i} a={{c: 'ID', x: ix, y: iy, r: lerp(56, 24, u), e: 'laugh'}} f={f + i * 7} ex={{acc: ['teamband']}} />); }
      acts.ID = p; continue;
    }
    if (win && ['US', 'IN', 'ID'].includes(c)) { e = 'laugh'; ex.dy = -Math.abs(Math.sin((f + c.charCodeAt(1) * 3) * 0.2)) * 90; }
    if (c === 'US' && f >= t('US_eb2d6674d7') && f < t('N_d112199d9a', 80)) e = 'furious';
    acts[c] = p;
    items.push(<Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: speakingExpr(c, f, e), look: ['US', 'IN', 'ID'].includes(c) ? 1 : -1}} f={f} ex={{...ex, acc: ['US', 'IN', 'ID'].includes(c) ? ['teamband'] : undefined}} />);
  }
  if (!pre) {
    const throwB = (k: string, from: [number, number], to: [number, number], t0: number, dur: number, h = 80, miss = false, label = '') => {
      const u = (rf - t0) / dur; if (u < 0 || u > (miss ? 1.6 : 1.05)) return;
      const x = lerp(from[0], to[0], u), y = lerp(from[1], to[1], u) - Math.sin(clamp(u) * Math.PI) * h;
      balls.push(<BallSvg key={k} x={x} y={y} r={24} kind="dodge" rot={rf * 20} />);
      if (label && u > 0.95 && u < 1.05) bursts.push(<Burst key={'b' + k} x={960} y={300} k={0} text={label} col="#ff4d6d" size={1} life={1} />);
    };
    // four balls at Indonesia (miss through the islands)
    const i4 = t('N_76fa6b5901', 20);
    [[1480, 770], [1450, 915], [1680, 850], [1260, 860]].forEach((p, i) => throwB('i4' + i, p as any, [-200, 900 + i * 40], i4 + i * 30 + 60, 70, 60, true));
    // India's cricket bowl: hits Germany then Japan
    const bw = t('N_9e7b5e3f04', 20);
    throwB('bowl1', [510, 770], [1450, 905], bw, 90, 40); throwB('bowl2', [1450, 905], [1680, 845], bw + 90, 90, 160);
    // France hits India and Indonesia
    const fr = t('N_9e3cc6dd05', 10);
    throwB('fr1', [1480, 770], [510, 770], fr, 60, 60); throwB('fr2', [1480, 770], [540, 910], fr + 80, 60, 60);
    // the catch
    const ct = t('N_d112199d9a', -10);
    { const u = (rf - ct) / 50; if (u > 0 && u < 1) balls.push(<BallSvg key="ct" x={lerp(1480, 790, u)} y={lerp(770, 840, u) - Math.sin(u * Math.PI) * 60} r={24} kind="dodge" rot={rf * 20} />); else if (u >= 1 && rf < t('N_aed50646e7')) balls.push(<BallSvg key="cth" x={800} y={840} r={24} kind="dodge" />); }
    // three balls at UK
    const f3 = t('N_aed50646e7', 60);
    [['US', 760, 860], ['IN', 510, 770], ['ID', 540, 910]].forEach(([c, x, y], i) => throwB('f3' + i, [x as number, y as number], [1260, 860], f3 + i * 6, 80, 90));
    const B = (txt: string, t0: number, col = '#ff4d6d', x = 960, y = 300, size = 100) => bursts.push(<Burst key={txt + t0} x={x} y={y} k={rf - t0} text={txt} col={col} size={size} life={60} />);
    B('MISS!', i4 + 100, '#ffd166', 520, 260, 70); B('MISS!', i4 + 130, '#ffd166', 760, 300, 70); B('MISS!', i4 + 160, '#ffd166', 1000, 260, 70); B('MISS!', i4 + 190, '#ffd166', 1240, 300, 80);
    B('OUT!', bw + 90, '#ff4d6d', 1300, 300); B('DOUBLE!', bw + 180, '#06d6a0', 1400, 280);
    B('HIT!', fr + 60, '#ff4d6d', 600, 300, 80); B('HIT!', fr + 140, '#ff4d6d', 700, 320, 80);
    B('CATCH!', ct + 50, '#06d6a0', 900, 280, 120);
    B('OUT!!!', f3 + 85, '#ffd166', 1200, 280, 130);
  }
  const shot = (l: Line | null): Cam => {
    if (pre) { if (!l || l.spk === 'N') return {x: 960, y: 660, z: 1.05}; const p = acts[l.spk]; return p ? {x: lerp(960, p.x, 0.6), y: p.y - 120, z: 1.5} : {x: 960, y: 640, z: 1}; }
    if (!l || l.spk === 'N') { if (l && (l.o.dg === 'id4' || l.id === 'N_1a28b85d18' || l.o.rep)) return {x: 700, y: 760, z: 1.2}; if (l && l.o.dg === 'catch') return {x: 900, y: 760, z: 1.2}; return {x: 960, y: 640, z: 1.0}; }
    const p = acts[l.spk]; return p ? {x: p.x + (p.x < 960 ? 100 : -100), y: p.y - 120, z: 1.45} : {x: 960, y: 640, z: 1.0};
  };
  return {cam: camFrom(s, f, shot, 18), plate: 'dodgeball_gym', acts, world: <>{items}{balls}</>, screen: <>{bursts}{isRep && <ReplayTag f={f} />}{win && <Confetti f={f} k={f - t('N_820240d17f')} n={80} />}</>, filter: isRep ? 'sepia(0.3) saturate(1.2)' : undefined};
};
export const dodgeAlive = (f: number) => {
  const L = ['US', 'IN', 'ID'].filter((c) => dodgeOut(c, f) === null).length, R = ['UK', 'FR', 'DE', 'JP'].filter((c) => dodgeOut(c, f) === null).length;
  return [L, R];
};

// ================================================================== PODIUM
export const buildPodium = (s: any, f: number): Built => {
  const k = f - s.start;
  const acts: Record<string, P> = {US: {x: 880, y: 680, r: 42}, IN: {x: 962, y: 672, r: 42}, ID: {x: 1044, y: 680, r: 42}, UK: {x: 752, y: 720, r: 42}, BR: {x: 1170, y: 745, r: 42}, CH: {x: 420, y: 960, r: 62}};
  const items: React.ReactNode[] = [];
  for (const c of ['UK', 'BR', 'CH', 'US', 'IN', 'ID']) {
    const p = acts[c]; const trio = ['US', 'IN', 'ID'].includes(c);
    const ex: any = {acc: trio ? ['teamband', 'medal'] : undefined};
    if (trio) ex.dy = -Math.abs(Math.sin((f + c.charCodeAt(1) * 5) * 0.16)) * 26;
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
  const shot = (l: Line | null): Cam => {
    if (!l) return {x: 960, y: 560, z: 1.0};
    if (l.spk === 'REF') return {x: 700, y: 760, z: 1.25};
    if (l.spk === 'UK') return {x: 820, y: 660, z: 1.6};
    if (l.spk === 'N') return {x: 960, y: 600, z: l.id === 'N_f65e2ec522' ? 1.5 : 1.15};
    return {x: 962, y: 640, z: 1.7};
  };
  return {cam: camFrom(s, f, shot, 30), plate: 'podium_night_fireworks', acts, world: <><svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>{fw}</svg>{items}{trophy}</>, screen: <Confetti f={f} k={k} n={70} />};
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
