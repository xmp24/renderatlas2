// Field (hook / picking / alone), event board, relay track, locker room
import React from 'react';
import {Img, staticFile} from 'remotion';
import {Char, Cam, Line, LINES, byId, clamp, eIO, eOut, lerp, hash, jump, kf, sceneLines, Burst, Stamp, Puff, Sparkle, Wind, SpeedLines, INK, FlagDot, back, W, H, Expr} from './NPCore';

export type P = {x: number; y: number; r: number};
export type Built = {cam: Cam; plate?: string; acts: Record<string, P>; world: React.ReactNode; screen?: React.ReactNode; filter?: string; shake?: number; noBubble?: boolean};
export const speakingExpr = (c: string, f: number, base: Expr): Expr => {
  for (const l of LINES) if (l.start <= f && f < l.end + 10 && (l.spk === c || (l.spk === 'REF' && c === 'CH'))) return (l.o.expr as Expr) || base;
  return base;
};
export const curLine = (f: number, s: any) => { const ls = sceneLines(s).filter((l) => l.start <= f); return ls.length ? ls[ls.length - 1] : null; };
const sortY = (arr: {y: number; el: React.ReactNode}[]) => arr.sort((a, b) => a.y - b.y).map((a) => a.el);
export const Whistle: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => {
  const l = LINES.find((l) => l.o.whistle && l.start - 40 <= f && f < l.start + 30);
  if (!l) return null;
  return <Burst x={x} y={y} k={f - (l.start - 40)} text="TWEEET!" col="#7fd3ff" size={54} rot={-10} life={60} />;
};
const look = (x: number, tx: number) => clamp((tx - x) / 300, -1, 1);

// ================================================================== FIELD
const BACKROW = ['FR', 'DE', 'AU', 'JP', 'NL', 'SE', 'CN', 'NG', 'TH'], FRONTROW = ['MX', 'CA', 'IT', 'US', 'IN', 'ID', 'KR', 'ES', 'FI'];
const TEAM_UK = ['FR', 'DE', 'CA', 'IT', 'ES', 'NL', 'CN', 'TH'], TEAM_BR = ['AU', 'JP', 'MX', 'KR', 'SE', 'NG', 'FI'];
const HOME: Record<string, P> = {};
const ROWS = [['FR', 'DE', 'AU', 'JP', 'NL', 'SE'], ['CN', 'NG', 'TH', 'MX', 'CA', 'IT'], ['KR', 'US', 'IN', 'ID', 'ES', 'FI']];
ROWS.forEach((row, j) => row.forEach((c, i) => (HOME[c] = {x: 530 + i * 172 + (j === 1 ? 40 : 0), y: [705, 812, 935][j], r: [48, 55, 64][j]})));
const slot = (c: string): P => {
  const uk = TEAM_UK.indexOf(c);
  if (uk >= 0) return {x: [70, 180, 290, 400][uk % 4] + (uk >= 4 ? 40 : 0), y: uk < 4 ? 690 : 800, r: 48};
  const br = TEAM_BR.indexOf(c);
  return {x: [1850, 1740, 1630, 1520][br % 4] - (br >= 4 ? 40 : 0), y: br < 4 ? 690 : 800, r: 48};
};
// when is each country picked
export const PICKT: Record<string, number> = {};
for (const l of LINES) {
  if (l.o.pick) PICKT[l.o.pick] = l.o.fast ? l.start + 4 : l.start + Math.max(4, l.end - l.start - 34);
  if (l.o.picks) (l.o.picks as string).split(',').forEach((c, i) => (PICKT[c] = l.start + Math.round((l.end - l.start) * 0.5 * (i + 0.5) / 5)));
}
export const pickedCount = (f: number) => Object.values(PICKT).filter((t) => t <= f).length;
const JD = 38;
const lnOpt = (key: string, val?: any) => LINES.find((l) => l.o[key] !== undefined && (val === undefined || l.o[key] === val));

export const buildField = (s: any, f: number): Built => {
  const ph = s.p.phase as string;
  const ls = sceneLines(s);
  const cur = curLine(f, s);
  const items: {y: number; el: React.ReactNode}[] = [];
  const acts: Record<string, P> = {};
  const screen: React.ReactNode[] = [];
  const spkX = cur ? (acts[cur.spk]?.x ?? 960) : 960;
  const ref2 = byId('REF_2'), ref3 = byId('REF_3'), ref4 = byId('REF_4');
  const add = (c: string, p: P, e: Expr, ex: any = {}) => { acts[c] = p; items.push({y: p.y, el: <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: speakingExpr(c, f, e), look: ex.look ?? 0}} f={f} ex={ex} />}); };
  if (ph !== 'alone') {
    // captains
    const capIn = (c: string, t0: number, x0: number, p: P) => {
      if (f < t0) return {x: x0, y: p.y, r: p.r, sx: 1, sy: 1, rot: 0};
      const j = jump((f - t0) / 40, x0, p.y, p.x, p.y, 260, c === 'BR' ? 360 : 0);
      return {x: j.x, y: j.y, r: p.r, sx: j.sx, sy: j.sy, rot: j.rot};
    };
    const leaveK = f - (ref3.start + 50);
    for (const [c, x0, p, t0] of [['UK', -200, {x: 230, y: 950, r: 68}, ref2.start + 50], ['BR', 2120, {x: 1690, y: 950, r: 68}, ref2.start + 115]] as [string, number, P, number][]) {
      const q = capIn(c, t0, x0, p);
      let x = q.x; const side = c === 'UK' ? -1 : 1;
      if (leaveK > 0) x += side * Math.pow(leaveK, 1.6) * 0.9;
      const run = leaveK > 0 ? -Math.abs(Math.sin(f * 0.5)) * 28 : 0;
      if (f >= t0 - 2 && x > -260 && x < 2180) add(c, {x, y: q.y, r: p.r}, c === 'UK' ? 'smug' : 'happy', {sx: q.sx, sy: q.sy, rot: q.rot + (leaveK > 0 ? side * 12 : 0), dy: run});
    }
    // candidates
    for (const c of [...BACKROW, ...FRONTROW]) {
      const h = HOME[c], tp = PICKT[c];
      let x = h.x, y = h.y, r = h.r, ex: any = {}, e: Expr = 'normal';
      const trio = ['US', 'IN', 'ID'].includes(c);
      if (trio) e = c === 'US' ? 'smug' : c === 'IN' ? 'calm' : 'happy';
      if (tp !== undefined && f >= tp) {
        const d = slot(c); const u = (f - tp) / JD;
        const j = jump(u, h.x, h.y, d.x, d.y, 230, TEAM_BR.includes(c) ? -360 : 0);
        x = j.x; y = j.y; r = lerp(h.r, d.r, clamp(u)); ex = {sx: j.sx, sy: j.sy, rot: j.rot};
        e = u < 3.5 ? 'laugh' : 'happy';
        if (u > 1 && u < 2.2) ex.dy = -Math.abs(Math.sin((u - 1) * Math.PI * 2)) * 34;
        if (leaveK > 0) { const side = TEAM_UK.includes(c) ? -1 : 1; x += side * Math.pow(Math.max(0, leaveK - hash(c.charCodeAt(0)) * 25), 1.6) * 0.9; ex.dy = -Math.abs(Math.sin(f * 0.45 + c.charCodeAt(1))) * 26; ex.rot = side * 14; }
        if (u > 0 && u < 0.3) screen.push(null);
      } else if (tp !== undefined && f >= tp - 8) { ex = {sx: 1.12, sy: 0.86}; e = 'shock'; }
      // waiting reactions
      if (!trio && (tp === undefined || f < tp - 8)) { e = f > (PICKT.FR ?? 1e9) ? 'scared' : 'normal'; }
      if (trio) {
        const w = LINES.find((l) => l.o.wave === c && l.start <= f && f < l.end + 20);
        if (w) { ex.dy = -Math.abs(Math.sin((f - w.start) * 0.32)) * 46; ex.rot = Math.sin((f - w.start) * 0.32) * 10; e = 'happy'; }
        const rj = LINES.find((l) => l.o.rej === c && l.end - 12 <= f);
        if (rj) { e = f < rj.end + 100 ? 'shock' : 'sad'; ex.sy = 1 - 0.08 * clamp((f - rj.end) / 30); ex.sx = 1 + 0.05 * clamp((f - rj.end) / 30); }
        if (f > byId('N_c0471d5887').start && !rj && c === 'ID') e = 'scared';
        if (f > ref3.start) e = 'sad';
      }
      const tx = cur ? (cur.spk === 'UK' ? 250 : cur.spk === 'BR' ? 1680 : cur.spk === 'REF' ? 960 : spkX) : 960;
      if (x > -260 && x < 2180) add(c, {x, y, r}, e, {...ex, look: look(x, tx)});
    }
    // stamps for rejected
    for (const l of LINES.filter((l) => l.o.rej && l.start >= s.start && l.start < s.end)) {
      const p = HOME[l.o.rej];
      if (f < l.end + 140) items.push({y: 2000, el: <div key={'st' + l.id} style={{opacity: clamp((l.end + 140 - f) / 12)}}><Stamp x={p.x} y={p.y - 10} k={f - (l.end - 12)} text="NOT PICKED" /></div>});
    }
    // referee
    let rp: P = {x: 960, y: 1010, r: 70}; let rex: any = {};
    if (f > ref2.end + 6) { const j = jump((f - ref2.end - 6) / 40, 960, 1010, 1180, 600, 180); rp = {x: j.x, y: j.y, r: lerp(70, 38, clamp((f - ref2.end - 6) / 40))}; rex = {sx: j.sx, sy: j.sy}; }
    if (f > ref3.end + 10) { rp = {...rp, x: rp.x + Math.pow(f - ref3.end - 10, 1.5) * 0.8}; rex.dy = -Math.abs(Math.sin(f * 0.4)) * 14; }
    if (rp.x < 2100) add('CH', rp, 'happy', rex);
    if (ph === 'hook' || f < ref2.end + 40) screen.push(<Whistle key="wh" f={f} x={0} y={0} />);
  } else {
    // ---------------- alone on the empty field
    const jUS = byId('IN_bfdf3efdfe'), jID = byId('US_62affdb9f0'), jIN = byId('ID_fe34b6ebb4');
    const done = jIN.end - 10;
    const pos = (c: string): P => {
      const base: Record<string, number> = {US: 640, IN: 960, ID: 1280};
      const fin: Record<string, number> = {US: 760, IN: 940, ID: 1120};
      let x = base[c];
      if (c === 'IN') x = kf(f, [[jUS.end - 40, 960], [jUS.end + 5, fin.IN]]);
      if (c === 'US') x = kf(f, [[jUS.end - 20, 640], [jUS.end + 20, fin.US]]);
      if (c === 'ID') x = kf(f, [[jID.end - 30, 1280], [jID.end + 10, fin.ID]]);
      return {x, y: 900, r: 86};
    };
    const joined = f > done;
    const nameL = (c: string) => LINES.find((l) => l.spk === c && l.text.startsWith('Team') && l.start <= f && f < l.end + 30);
    for (const c of ['US', 'IN', 'ID']) {
      const p = pos(c);
      let e: Expr = 'sad'; const ex: any = {calm: !joined};
      if (c === 'ID' && f < jUS.start) e = 'cry';
      if (f > jUS.end - 40) e = 'happy';
      if (joined) { e = 'laugh'; ex.acc = ['teamband', ...(c === 'US' ? [] : [])]; }
      const hopping = (c === 'IN' && f > jUS.end - 40 && f < jUS.end + 5) || (c === 'ID' && f > jID.end - 30 && f < jID.end + 10) || (c === 'US' && f > jUS.end - 20 && f < jUS.end + 20);
      if (hopping) ex.dy = -Math.sin(clamp((f % 40) / 40) * Math.PI) * 120;
      if (f > done && f < done + 60) { ex.dy = -Math.sin(((f - done) / 60) * Math.PI) * 170; ex.rot = ((f - done) / 60) * 360 * (c === 'IN' ? 1 : -1); }
      if (nameL(c)) { e = 'proud'; ex.sy = 1.08; }
      if (f >= byId('US_34f7881fd2').start && f < byId('US_34f7881fd2').end + 30) e = 'shock';
      add(c, p, e, {...ex, look: look(p.x, cur ? (acts[cur.spk]?.x ?? 900) : 900)});
    }
    if (f > done - 4) screen.push(<Sparkle key="sp" x={-1} y={-1} k={-1} />);
    if (f >= ref4.start - 40) {
      const j = jump((f - ref4.start + 40) / 40, 2100, 920, 1450, 920, 200);
      add('CH', {x: j.x, y: j.y, r: 76}, 'happy', {sx: j.sx, sy: j.sy});
    }
    // tumbleweed
    const tw0 = s.start + 30, tx = lerp(2150, -250, clamp((f - tw0) / 420));
    if (f > tw0 && f < tw0 + 420) { const ty = 980 - Math.abs(Math.sin((f - tw0) * 0.09)) * 70; items.push({y: 980, el: <svg key="tw" style={{position: 'absolute', left: tx - 60, top: ty - 60, overflow: 'visible'}} width={120} height={120}><g transform={`rotate(${-(f - tw0) * 5} 60 60)`}>{Array.from({length: 9}, (_, i) => <ellipse key={i} cx={60} cy={60} rx={52 - i * 3} ry={30 + i * 2} fill="none" stroke={i % 2 ? '#8a5a2b' : '#b07d46'} strokeWidth={4} transform={`rotate(${i * 40} 60 60)`} />)}</g></svg>});
    }
  }
  // camera
  const shot = (l: Line | null): Cam => {
    if (!l) return ph === 'hook' ? {x: 960, y: 820, z: 1.32} : {x: 960, y: 700, z: 1};
    const P = (c: string) => acts[c] || (c === 'REF' ? acts.CH : null);
    if (ph === 'hook') { if (l.id === 'REF_1') return {x: 960, y: 820, z: 1.45}; if (l.id === 'REF_2') return {x: 960, y: 780, z: 1.12}; return {x: 960, y: 640, z: 1.0}; }
    if (ph === 'alone') {
      if (l.spk === 'N') return l.id === 'N_alone' ? {x: 960, y: 640, z: 1.0} : {x: 940, y: 760, z: 1.3};
      if (l.spk === 'REF') return {x: 1200, y: 780, z: 1.35};
      const p = P(l.spk); if (!p) return {x: 940, y: 780, z: 1.3};
      if (l.o.join || l.id === 'N_50eb9b006d') return {x: 940, y: 780, z: 1.4};
      return {x: lerp(940, p.x, 0.6), y: 780, z: 1.65};
    }
    if (l.spk === 'REF') return l.o.leave ? {x: 960, y: 640, z: 1.0} : {x: 1100, y: 700, z: 1.3};
    if (l.o.pick) { const c = l.spk === 'UK' ? 230 : 1690; const t = HOME[l.o.pick]; return l.o.fast ? {x: (c + t.x) / 2, y: 800, z: 1.25} : {x: (c * 0.6 + t.x * 0.4), y: 820, z: 1.45}; }
    if (l.o.rej) { const c = l.spk === 'UK' ? 230 : 1690; const t = HOME[l.o.rej]; return {x: (c + t.x) / 2, y: 840, z: 1.35}; }
    if (l.o.picks || l.spk === 'N') return l.o.three ? {x: 1130, y: 860, z: 1.7} : {x: 960, y: 700, z: 1.0};
    if (['US', 'IN', 'ID'].includes(l.spk)) return {x: lerp(1130, HOME[l.spk].x, 0.5), y: 860, z: 1.8};
    const p = P(l.spk); if (p) return {x: p.x, y: p.y - 80, z: 1.6};
    return {x: 960, y: 700, z: 1};
  };
  const lsIn = ls.filter((l) => l.start <= f);
  const c1 = shot(lsIn.length ? lsIn[lsIn.length - 1] : null), c0 = shot(lsIn.length > 1 ? lsIn[lsIn.length - 2] : null);
  const u = lsIn.length ? eIO((f - lsIn[lsIn.length - 1].start) / 26) : 1;
  let cam: Cam = {x: lerp(c0.x, c1.x, u), y: lerp(c0.y, c1.y, u), z: lerp(c0.z, c1.z, u) + (ph === 'alone' && f < byId('IN_bfdf3efdfe').start ? (f - s.start) * 0.00012 : 0)};
  // screen-space FX
  const scr: React.ReactNode[] = [];
  if (ph === 'alone' && f < byId('IN_bfdf3efdfe').end) scr.push(<Wind key="w" f={f} />);
  for (const c of ['US', 'IN', 'ID']) { const l = LINES.find((l) => l.spk === c && l.text.startsWith('Team') && l.start <= f && f < l.end + 40 && l.start >= s.start); if (l) scr.push(<Burst key={'tb' + c} x={c === 'US' ? 520 : c === 'IN' ? 960 : 1400} y={300} k={f - l.start} text={l.text.replace('We need a name. Something scary. ', '').toUpperCase().replace('!', '?')} col={c === 'US' ? '#3c78d8' : c === 'IN' ? '#ff9933' : '#e70011'} size={64} life={l.end - l.start + 40} />); }
  const sb = LINES.find((l) => l.o.sb && l.start >= s.start && l.start < s.end);
  if (sb && f >= sb.start + 30) scr.push(<Stamp key="sb" x={960} y={250} k={f - sb.start - 30} text="TEAM: THE LEFTOVERS" col="#ff7a00" />);
  if (ph === 'alone') { const jd = byId('ID_fe34b6ebb4').end - 10; if (f > jd && f < jd + 60) scr.push(<Burst key="team" x={960} y={330} k={f - jd} text="WE'RE A TEAM!" col="#ffd166" size={80} life={60} />); }
  const wh = <Whistle key="wh" f={f} x={0} y={0} />;
  return {cam, plate: ph === 'alone' ? 'picking_field_empty' : 'picking_field', acts, world: <>{sortY(items)}</>, screen: <>{scr}{wh && <WhistleAt f={f} acts={acts} cam={cam} />}</>, filter: ph === 'alone' && f < byId('IN_bfdf3efdfe').end ? 'saturate(0.75) brightness(0.96)' : undefined};
};
const WhistleAt: React.FC<{f: number; acts: Record<string, P>; cam: Cam}> = ({f, acts, cam}) => {
  const p = acts.CH; if (!p) return null;
  return <Whistle f={f} x={(p.x + p.r * 0.9 - cam.x) * cam.z + W / 2} y={(p.y - p.r * 1.3 - cam.y) * cam.z + H / 2} />;
};

// ================================================================== EVENT BOARD (LED stadium screen)
export const buildBoard = (s: any, f: number): Built => {
  const k = f - s.start; const fin = !!s.p.final;
  const col = fin ? '#ffcf33' : '#ff3b3b';
  const reveal = (t: string, k0: number) => t.split('').map((ch, i) => <span key={i} style={{opacity: k > k0 + i * 2 ? 1 : 0.08}}>{ch}</span>);
  const z = 1 + eOut(k / 140) * 0.06;
  const world = <>
    <div style={{position: 'absolute', left: 540, top: 216, width: 840, height: 584, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, backgroundImage: 'radial-gradient(rgba(255,255,255,.07) 1.5px, transparent 2px)', backgroundSize: '9px 9px'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 64, color: '#ffb547', letterSpacing: 8, textShadow: '0 0 16px #ffb547'}}>{reveal(fin ? 'DOUBLE POINTS' : `EVENT ${s.p.ev} / 4`, 0)}</div>
      <div style={{fontFamily: 'Lilita', fontSize: s.p.label.length > 12 ? 104 : 128, color: col, letterSpacing: 6, textShadow: `0 0 24px ${col}, 0 0 60px ${col}88`, transform: `scale(${back((k - 18) / 14)})`, textAlign: 'center', lineHeight: 1}}>{s.p.label}</div>
      <div style={{display: 'flex', gap: 26, marginTop: 14, opacity: clamp((k - 40) / 10)}}>{['US', 'IN', 'ID'].map((c, i) => <div key={c} style={{transform: `translateY(${-Math.abs(Math.sin((k + i * 8) * 0.18)) * 14}px)`}}><FlagDot c={c} s={64} /></div>)}<div style={{fontFamily: 'Lilita', fontSize: 50, color: '#fff', alignSelf: 'center'}}>VS</div>{(s.p.ev === 2 ? ['BR', 'AU'] : ['UK', 'FR', 'DE']).map((c) => <FlagDot key={c} c={c} s={64} />)}</div>
    </div>
    {[250, 1385].map((x, i) => <div key={i} style={{position: 'absolute', left: x, top: 230, width: 285, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.9}}><div style={{fontFamily: 'Lilita', fontSize: 60, color: i ? '#4fc3ff' : '#ff8a00', writingMode: 'vertical-rl', letterSpacing: 10, textShadow: '0 0 14px currentColor', opacity: (Math.floor(k / 10) + i) % 2 ? 1 : 0.55}}>NATION GAMES</div></div>)}
  </>;
  const rp = jump((k - 4) / 30, 2050, 950, 1640, 950, 160);
  return {cam: {x: 960, y: 540, z}, plate: 'scoreboard_wall', acts: {CH: {x: rp.x, y: rp.y, r: 70}}, world: <>{world}<Char a={{c: 'CH', x: rp.x, y: rp.y, r: 70, e: 'happy'}} f={f} ex={{sx: rp.sx, sy: rp.sy}} /></>,
    screen: <><Burst x={1460} y={720} k={k - 34} text="TWEEET!" col="#7fd3ff" size={56} life={50} /><div style={{position: 'absolute', inset: 0, background: '#fff', opacity: k < 6 ? 0.6 * (1 - k / 6) : 0}} /></>};
};

// ================================================================== RELAY TRACK
const TEAMS: Record<string, string[]> = {crown: ['UK', 'DE', 'FR'], samba: ['BR', 'JP', 'AU'], left: ['US', 'IN', 'ID']};
const LANE = {crown: 660, samba: 780, left: 900}, LR = {crown: 56, samba: 64, left: 74};
const LEG = 3000;
const trackKeys = () => {
  const G = byId('N_6783ce27f8').start, FUM = byId('IN_275a753835').start, AAC = byId('N_aac5c33804').start, IDR = byId('ID_fe7705a5bb').start, FIN = byId('N_0d5c27f385').start;
  return {G, FUM, AAC, IDR, FIN};
};
export const racePos = (team: string, f: number) => {
  const {G, FUM, AAC, IDR, FIN} = trackKeys();
  if (f < G) return 0;
  if (team === 'crown') return 9000 * Math.pow(clamp((f - G) / (FIN - 25 - G), 0, 1.4), 1.25);
  if (team === 'samba') return 9000 * Math.pow(clamp((f - G) / (FIN + 15 - G), 0, 1.4), 1.3);
  return kf(f, [[G, 0], [FUM, 3000], [AAC + 50, 3000], [IDR, 6000], [FIN, 8100], [FIN + 160, 9000]], (u) => u);
};
const runner = (team: string, x: number) => TEAMS[team][Math.min(2, Math.floor(Math.max(0, x - 1) / LEG))];
const Baton: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = -30}) => <svg style={{position: 'absolute', left: x - 30, top: y - 30, overflow: 'visible'}} width={60} height={60}><g transform={`rotate(${rot} 30 30)`}><rect x={4} y={24} width={52} height={12} rx={6} fill="#ff8a00" stroke={INK} strokeWidth={3} /><rect x={14} y={24} width={6} height={12} fill="#fff" opacity={0.6} /></g></svg>;
const RunView: React.FC<{f: number; camX: number; tint?: boolean}> = ({f, camX, tint}) => {
  const {FUM, AAC, IDR, FIN} = trackKeys();
  const S = 0.32; const sx = (x: number) => 760 + (x - camX) * S;
  const off = camX * S;
  const lanes = [610, 720, 840, 990];
  const els: React.ReactNode[] = [];
  for (const team of ['crown', 'samba', 'left']) {
    const x = racePos(team, f); let c = runner(team, x); let ly = (LANE as any)[team]; const r = (LR as any)[team];
    let e: Expr = 'angry'; const ex: any = {dy: -Math.abs(Math.sin(f * 0.55 + ly)) * 26, rot: 14, still: true};
    if (team === 'left') {
      if (f >= FUM && f < AAC + 50) { c = 'IN'; e = 'shock'; ex.rot = Math.sin(f * 0.6) * 20; ex.dy = -Math.abs(Math.sin(f * 0.3)) * 40; }
      if (c === 'US') e = 'laugh';
      if (c === 'ID' && f > byId('N_00b5ff7803').start - 20) { ly += Math.sin((f - IDR) * 0.08) * 150; e = 'scared'; ex.rot = Math.sin((f - IDR) * 0.08) * 30; }
      if (c === 'ID' && f > FIN) e = 'dead';
    }
    const X = sx(x);
    if (X > -200 && X < 2200) {
      els.push(<div key={team} style={{position: 'absolute', left: 0, top: 0}}><Char a={{c, x: X, y: ly, r, e}} f={f} ex={ex} /></div>);
      const fumble = team === 'left' && f >= FUM && f < AAC + 50;
      if (fumble) { const k = f - FUM; const bx = X + 60 + Math.sin(k * 0.13) * 90, by = ly + 20 - Math.abs(Math.sin(k * 0.17)) * 140; els.push(<Baton key="bt" x={bx} y={by} rot={k * 15} />); els.push(<div key="us" style={{position: 'absolute', left: 0, top: 0}}><Char a={{c: 'US', x: X - 150, y: ly + 10, r, e: 'shock'}} f={f} /></div>); }
      else els.push(<Baton key={'b' + team} x={X + r * 0.85} y={ly + r * 0.25} />);
      if (f % 9 === 0 || true) els.push(<Puff key={'p' + team} x={X - r} y={ly + r * 0.85} k={(f % 18) * 1.8} n={4} s={0.5} />);
    }
  }
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', filter: tint ? 'sepia(0.35) saturate(1.2) hue-rotate(-10deg)' : undefined}}>
    {[0, 1, 2, 3].map((i) => { const tw = W; const base = -((off * 0.45) % (2 * tw)); return <div key={i} style={{position: 'absolute', left: base + i * tw, top: 0, width: tw, height: 640, overflow: 'hidden', transform: i % 2 ? 'scaleX(-1)' : undefined}}><Img src={staticFile('bg/relay_track_start.jpg')} style={{width: tw, height: H, marginTop: -20}} /></div>; })}
    <svg style={{position: 'absolute', left: 0, top: 0}} width={W} height={H}>
      <rect x={0} y={600} width={W} height={480} fill="#c8553d" />
      <rect x={0} y={600} width={W} height={18} fill="#4f9a3a" />
      {lanes.map((y, i) => <rect key={i} x={0} y={y} width={W} height={6} fill="#fff" opacity={0.9} />)}
      {Array.from({length: 14}, (_, i) => { const x = ((i * 300 - off) % 4200 + 4200) % 4200 - 300; return <rect key={'m' + i} x={x} y={1060} width={120} height={8} fill="#fff" opacity={0.5} />; })}
      {[3000, 6000].map((m) => { const x = sx(m); return x > -100 && x < W + 100 ? <g key={m}><rect x={x - 6} y={620} width={12} height={460} fill="#ffd166" opacity={0.8} /><text x={x + 14} y={1050} fontFamily="Lilita" fontSize={34} fill="#fff">EXCHANGE</text></g> : null; })}
    </svg>
    {els}
    <SpeedLines f={f} op={0.35} dir={1} />
  </div>;
};
export const buildTrack = (s: any, f: number): Built => {
  const {G, FUM, AAC, FIN} = trackKeys();
  const rep = byId('N_a554bb9a68');
  const cur = curLine(f, s);
  if (f < G) {
    // start line view
    const startX = (y: number) => 650 - (y - 745) * 0.6;
    const acts: Record<string, P> = {};
    const items: React.ReactNode[] = [];
    for (const team of ['crown', 'samba', 'left']) {
      const y0 = (LANE as any)[team], r = (LR as any)[team];
      TEAMS[team].forEach((c, i) => {
        const x = startX(y0) + 70 - i * 165, y = y0 + i * 6;
        const set = f >= byId('N_08144f7494').start;
        acts[c] = {x, y, r: r * (i ? 0.85 : 1)};
        items.push(<Char key={c} a={{c, x, y, r: r * (i ? 0.85 : 1), e: speakingExpr(c, f, i === 0 && set ? 'angry' : c === 'ID' ? 'happy' : 'normal'), look: 1}} f={f} ex={i === 0 && set ? {sx: 1.12, sy: 0.88, rot: 16, calm: true} : {}} />);
      });
    }
    const shot = (l: Line | null): Cam => {
      if (!l || l.spk === 'N') return {x: 900, y: 760, z: 1.12};
      const p = acts[l.spk]; return p ? {x: p.x + 120, y: p.y - 80, z: 1.5} : {x: 900, y: 760, z: 1.12};
    };
    const ls = sceneLines(s).filter((l) => l.start <= f && l.start < G);
    const c1 = shot(ls[ls.length - 1] || null), c0 = shot(ls[ls.length - 2] || null); const u = ls.length ? eIO((f - ls[ls.length - 1].start) / 24) : 1;
    return {cam: {x: lerp(c0.x, c1.x, u), y: lerp(c0.y, c1.y, u), z: lerp(c0.z, c1.z, u)}, plate: 'relay_track_start', acts, world: <>{items}</>};
  }
  if (f >= FIN && f < rep.start) {
    // finish line view
    const k = f - FIN;
    const items: React.ReactNode[] = []; const acts: Record<string, P> = {};
    const lineX = (y: number) => 1250 + (y - 1040) * 0.14;
    const put = (c: string, y: number, r: number, tCross: number, e: Expr, after: Expr) => {
      const x = lerp(lineX(y) - 900, lineX(y) + 260, clamp((k - tCross + 40) / 60));
      const done = k > tCross + 20;
      acts[c] = {x, y, r};
      items.push(<Char key={c} a={{c, x, y, r, e: done ? after : e}} f={f} ex={done ? (after === 'laugh' ? {dy: -Math.abs(Math.sin(f * 0.25)) * 40} : {rot: 25, dy: 10}) : {dy: -Math.abs(Math.sin(f * 0.55)) * 24, rot: 14}} />);
    };
    put('FR', 760, 46, -20, 'angry', 'laugh'); put('AU', 860, 52, 16, 'angry', 'happy');
    put('ID', 990, 62, 150, 'scared', 'dead');
    return {cam: {x: 1050, y: 760, z: 1.12}, plate: 'relay_track_finish', acts, world: <>{items}</>,
      screen: <><Burst x={1300} y={260} k={k - 10} text="CROWN 1ST!" col="#ffd166" size={70} life={120} /><Burst x={700} y={420} k={k - 170} text="...3RD" col="#c9c9c9" size={60} life={110} /></>};
  }
  // running view (live or slow-motion replay of the fumble)
  const replay = f >= rep.start;
  const rf = replay ? FUM - 70 + (f - rep.start) * 0.42 : f;
  const camX = replay ? 3000 : racePos('left', f) + (f > AAC + 50 ? 0 : 0);
  const smoothX = replay ? 2950 : lerp(racePos('left', Math.max(G, f - 20)), camX, 0.5);
  const screen = <>
    <RunView f={rf} camX={smoothX} tint={replay} />
    {replay && <><div style={{position: 'absolute', left: 70, top: 180, fontFamily: 'Lilita', fontSize: 56, color: '#fff', textShadow: `0 4px 0 ${INK}`, display: 'flex', alignItems: 'center', gap: 14}}><div style={{width: 30, height: 30, borderRadius: 15, background: '#ff2a2a', opacity: Math.floor(f / 20) % 2 ? 1 : 0.3}} />REPLAY · SLOW-MO</div>
      <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.08) 0 2px, transparent 2px 5px)'}} /></>}
    {!replay && f >= G && f < G + 50 && <Burst x={960} y={380} k={f - G} text="GO!" col="#06d6a0" size={130} life={50} />}
    {!replay && f >= FUM + 30 && f < FUM + 110 && <Burst x={1250} y={360} k={f - FUM - 30} text="FUMBLE!" col="#ff4d6d" size={84} life={80} />}
    {!replay && byId('N_00b5ff7803').start <= f && f < byId('N_00b5ff7803').end + 40 && <Burst x={1200} y={330} k={f - byId('N_00b5ff7803').start - 40} text="WRONG LANE!" col="#ffd166" size={70} life={110} />}
  </>;
  const {FUM: _f} = trackKeys();
  return {cam: {x: 960, y: 540, z: 1}, acts: {}, world: null, screen, noBubble: false};
};

// ================================================================== LOCKER ROOM
export const buildLocker = (s: any, f: number): Built => {
  const cur = curLine(f, s);
  const acts: Record<string, P> = {US: {x: 640, y: 930, r: 76}, IN: {x: 970, y: 900, r: 72}, ID: {x: 1300, y: 940, r: 70}};
  const angryNow = (c: string) => cur && cur.spk === c && f < cur.end + 10;
  const items = ['US', 'IN', 'ID'].map((c) => {
    const p = acts[c]; const ang = angryNow(c);
    const e: Expr = speakingExpr(c, f, f > byId('ID_1338a73aed').start && c !== 'ID' ? 'angry' : 'angry');
    const ex: any = {look: c === 'US' ? 1 : -1};
    if (ang) { ex.dx = Math.sin(f * 1.7) * 5; ex.sy = 1.06; }
    if (c === 'ID' && byId('US_6babd49a45').start <= f && f < byId('ID_1338a73aed').start) ex.dy = -Math.abs(Math.sin(f * 0.3)) * 50;
    return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e, look: ex.look}} f={f} ex={ex} />;
  });
  // volleyball rolls in at the end and bonks USA
  const nx = byId('N_8da343ed37');
  const k = f - nx.start;
  const ball = k > 0 ? <svg style={{position: 'absolute', left: lerp(2000, 700, clamp(k / 70)) - 36, top: 960 - Math.abs(Math.sin(k * 0.12)) * 90 - 36, overflow: 'visible'}} width={72} height={72}><g transform={`rotate(${-k * 9} 36 36)`}><circle cx={36} cy={36} r={34} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M36,2 Q20,36 36,70 M4,30 Q36,40 68,30 M10,56 Q36,30 62,56" stroke="#2b6cb0" strokeWidth={5} fill="none" /></g></svg> : null;
  const steam = cur && cur.o.expr === 'furious' ? <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>{[0, 1, 2].map((i) => { const p = acts[cur.spk]; const u = ((f * 0.04 + i * 0.33) % 1); return <circle key={i} cx={p.x + (i - 1) * 40} cy={p.y - p.r * 1.2 - u * 110} r={18 + u * 26} fill="#f1f1f1" stroke={INK} strokeWidth={3} opacity={1 - u} />; })}</svg> : null;
  const shot = (l: Line | null): Cam => {
    if (!l || l.spk === 'N') return {x: 960, y: 640, z: 1.05};
    if (l.id === 'US_6babd49a45' || l.id === 'ID_1338a73aed') return {x: 970, y: 800, z: 1.3};
    const p = acts[l.spk]; return p ? {x: p.x, y: p.y - 110, z: 1.5} : {x: 960, y: 640, z: 1.05};
  };
  const ls = sceneLines(s).filter((l) => l.start <= f);
  const c1 = shot(ls[ls.length - 1] || null), c0 = shot(ls[ls.length - 2] || null); const u = ls.length ? eIO((f - ls[ls.length - 1].start) / 22) : 1;
  const sym = cur && cur.spk !== 'N' && f < cur.end ? <Burst x={(acts[cur.spk].x)} y={acts[cur.spk].y - 300} k={(f - cur.start) % 40} text={['#@!', '%&$!', '!!!'][cur.start % 3]} col="#ff4d6d" size={44} life={40} rot={(cur.start % 20) - 10} /> : null;
  return {cam: {x: lerp(c0.x, c1.x, u), y: lerp(c0.y, c1.y, u), z: lerp(c0.z, c1.z, u)}, plate: 'locker_room', acts, world: <>{items}{steam}{ball}{k > 70 && k < 120 && <Burst x={700} y={760} k={k - 70} text="BONK!" col="#ffd166" size={50} life={50} />}</>, shake: cur && cur.o.expr === 'furious' ? 3 : 0, screen: null};
};
export {back, H};
