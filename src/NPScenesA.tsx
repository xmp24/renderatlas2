// v4 Field (hook / picking / alone), event board, locker room — grounded locomotion, stable eased cameras
import React from 'react';
import {Char, Cam, Line, LINES, byId, clamp, eIO, eOut, lerp, hash, jump, kf, sceneLines, Burst, Stamp, Sparkle, Wind, INK, FlagDot, back, W, H, Expr, travel, travelDur, hopCycle, camKeys} from './NPCore';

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
  return <Burst x={x} y={y} k={f - (l.start - 40)} text="TWEEET!" col="#7fd3ff" size={50} rot={-10} life={60} />;
};
export const look = (x: number, tx: number) => clamp((tx - x) / 300, -1, 1);
// a walker that follows a list of [frame, x, y] waypoints using the country's own hop gait
export const walk = (c: string, f: number, way: [number, number, number][], k = 1) => {
  let x = way[0][1], y = way[0][2], lift = 0, sx = 1, sy = 1, rot = 0, moving = false;
  for (let i = 1; i < way.length; i++) {
    const [t0, x1, y1] = way[i];
    if (f < t0) break;
    const tr = travel(c, f, t0, x, y, x1, y1, k);
    if (!tr.done) { lift = tr.lift; sx = tr.sx; sy = tr.sy; rot = tr.rot; moving = true; x = tr.x; y = tr.y; break; }
    x = x1; y = y1;
    // landing settle after arriving
    const tEnd = t0 + travelDur(c, way[i - 1][1], way[i - 1][2], x1, y1, k); const ks = f - tEnd;
    if (ks >= 0 && ks < 14) { const q = Math.sin((ks / 14) * Math.PI) * 0.1; sx = 1 + q; sy = 1 - q; } else { sx = 1; sy = 1; }
  }
  return {x, y, lift, sx, sy, rot, moving};
};

// ================================================================== FIELD
const TEAM_UK = ['FR', 'DE', 'CA', 'IT', 'ES', 'NL', 'CN', 'TH'], TEAM_BR = ['AU', 'JP', 'MX', 'KR', 'SE', 'NG', 'FI'];
const HOME: Record<string, P> = {};
const ROWS = [['FR', 'DE', 'AU', 'JP', 'NL', 'SE'], ['CN', 'NG', 'TH', 'MX', 'CA', 'IT'], ['KR', 'US', 'IN', 'ID', 'ES', 'FI']];
ROWS.forEach((row, j) => row.forEach((c, i) => (HOME[c] = {x: 530 + i * 172 + (j === 1 ? 40 : 0), y: [705, 812, 935][j], r: [48, 55, 64][j]})));
const slot = (c: string): P => {
  const uk = TEAM_UK.indexOf(c);
  if (uk >= 0) return {x: [120, 228, 336, 444][uk % 4] + (uk >= 4 ? 40 : 0), y: uk < 4 ? 700 : 810, r: 50};
  const br = TEAM_BR.indexOf(c);
  return {x: [1800, 1692, 1584, 1476][br % 4] - (br >= 4 ? 40 : 0), y: br < 4 ? 700 : 810, r: 50};
};
// when is each country picked
export const PICKT: Record<string, number> = {};
for (const l of LINES) {
  if (l.o.pick) PICKT[l.o.pick] = l.o.fast ? l.start + 6 : l.start + Math.max(4, l.end - l.start - 34);
  if (l.o.picks) (l.o.picks as string).split(',').forEach((c, i) => (PICKT[c] = l.start + Math.round((l.end - l.start) * 0.5 * (i + 0.5) / 5)));
}
export const pickedCount = (f: number) => Object.values(PICKT).filter((t) => t <= f).length;
const PK = 1.7;  // picked balls travel a bit faster than their stroll speed (excited)

export const buildField = (s: any, f: number): Built => {
  const ph = s.p.phase as string;
  const cur = curLine(f, s);
  const items: {y: number; el: React.ReactNode}[] = [];
  const acts: Record<string, P> = {};
  const scr: React.ReactNode[] = [];
  const ref2 = byId('REF_2'), ref3 = byId('REF_3'), ref4 = byId('REF_4');
  const add = (c: string, p: P, e: Expr, ex: any = {}) => { acts[c] = p; items.push({y: p.y, el: <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: speakingExpr(c, f, e), look: ex.look ?? 0}} f={f} ex={ex} />}); };
  const spkX = (l: Line | null) => !l ? 960 : l.spk === 'UK' ? 230 : l.spk === 'BR' ? 1690 : l.spk === 'REF' ? (acts.CH?.x ?? 960) : HOME[l.spk]?.x ?? 960;
  let cam: Cam;
  if (ph !== 'alone') {
    const leave0 = ref3.start + 60;
    // captains walk in from the sides, then lead their teams out
    for (const [c, x0, p, t0, side] of [['UK', -220, {x: 230, y: 960, r: 68}, ref2.start + 40, -1], ['BR', 2140, {x: 1690, y: 960, r: 68}, ref2.start + 95, 1]] as [string, number, P, number, number][]) {
      if (f < t0) continue;
      const w = walk(c, f, [[0, x0, p.y], [t0, p.x, p.y], [leave0, p.x + side * 1500, p.y]]);
      if (w.x > -260 && w.x < 2180) add(c, {x: w.x, y: w.y, r: p.r}, c === 'UK' ? 'smug' : 'happy', {sx: w.sx, sy: w.sy, rot: w.rot, dy: -w.lift, look: side < 0 ? 1 : -1});
    }
    // candidates
    for (const c of ROWS.flat()) {
      const h = HOME[c], tp = PICKT[c];
      let x = h.x, y = h.y, r = h.r; let ex: any = {}; let e: Expr = 'normal';
      const trio = ['US', 'IN', 'ID'].includes(c);
      if (trio) e = c === 'US' ? 'smug' : c === 'IN' ? 'calm' : 'happy';
      if (tp !== undefined && f >= tp - 10) {
        const d = slot(c); const side = TEAM_UK.includes(c) ? -1 : 1;
        // small "yay!" anticipation, then travel to the captain, then later walk out with the team
        const go = tp + 8;
        const w = walk(c, f, [[0, h.x, h.y], [go, d.x, d.y], [leave0 + 10 + hash(c.charCodeAt(0) * 7 + c.charCodeAt(1)) * 40, d.x + side * 1500, d.y]], PK);
        x = w.x; y = w.y; const prog = clamp((f - go) / travelDur(c, h.x, h.y, d.x, d.y, PK));
        r = lerp(h.r, d.r, eIO(prog));
        ex = {sx: w.sx, sy: w.sy, rot: w.rot, dy: -w.lift};
        if (f < go) { const q = Math.sin(clamp((f - tp + 10) / 18) * Math.PI) * 0.12; ex.sx = 1 + q; ex.sy = 1 - q; }
        e = f < go + 140 ? 'laugh' : 'happy';
      }
      if (!trio && (tp === undefined || f < tp - 10)) e = f > (PICKT.FR ?? 1e9) + 120 ? 'scared' : 'normal';
      if (trio) {
        const wv = LINES.find((l) => l.o.wave === c && l.start <= f && f < l.end + 10);
        if (wv) { const hc = hopCycle(c, (f - wv.start) * 6, Math.min(1, (wv.end + 10 - f) / 10), 0, 0.7); ex.dy = -hc.lift; ex.sx = hc.sx; ex.sy = hc.sy; ex.rot = Math.sin((f - wv.start) * 0.18) * 6; e = 'happy'; }
        const rj = LINES.find((l) => l.o.rej === c && l.end - 12 <= f);
        if (rj) { const kk = f - rj.end; e = kk < 100 ? 'shock' : 'sad'; const q = clamp(kk / 30); ex.sy = 1 - 0.07 * q; ex.sx = 1 + 0.05 * q; }
        if (f > byId('N_c0471d5887').start && !rj && c === 'ID') e = 'scared';
        if (f > ref3.start) e = 'sad';
      }
      const lk = look(x, spkX(cur));
      if (x > -260 && x < 2180) add(c, {x, y, r}, e, {...ex, look: lk});
    }
    // NOT PICKED stamps
    for (const l of LINES.filter((l) => l.o.rej && l.start >= s.start && l.start < s.end)) {
      const p = HOME[l.o.rej];
      if (f < l.end + 150) items.push({y: 2000, el: <div key={'st' + l.id} style={{opacity: clamp((l.end + 150 - f) / 14)}}><Stamp x={p.x} y={p.y - 10} k={f - (l.end - 12)} text="NOT PICKED" /></div>});
    }
    // referee: front centre, then strolls to the back, then leaves
    const rw = walk('CH', f, [[0, 960, 1010], [ref2.end + 6, 1190, 610], [ref3.end + 10, 2200, 610]]);
    const rr = lerp(70, 40, clamp((rw.y - 1010) / (610 - 1010)));
    if (rw.x < 2150) add('CH', {x: rw.x, y: rw.y, r: rr}, 'happy', {sx: rw.sx, sy: rw.sy, rot: rw.rot, dy: -rw.lift, look: rw.moving ? 1 : 0});
    // camera: few slow eased moves, stable during dialogue
    const nThree = byId('N_c0471d5887'), nBut = byId('N_f8347f6a8c');
    cam = ph === 'hook'
      ? camKeys(f, [[s.start, {x: 960, y: 830, z: 1.3}], [s.start + 1, {x: 960, y: 820, z: 1.38}, 400], [nBut.start, {x: 960, y: 720, z: 1.08}, 110], [ref2.start, {x: 960, y: 700, z: 1.0}, 90]])
      : camKeys(f, [[s.start, {x: 960, y: 700, z: 1.0}], [nThree.start, {x: 960, y: 800, z: 1.12}, 110], [ref3.start + 20, {x: 960, y: 660, z: 1.0}, 100]]);
  } else {
    // ---------------- alone on the empty field
    const jUS = byId('IN_bfdf3efdfe'), jID = byId('US_62affdb9f0'), jIN = byId('ID_fe34b6ebb4');
    const done = jIN.end - 10;
    const way: Record<string, [number, number, number][]> = {
      US: [[0, 640, 900], [jUS.end - 30, 760, 900]], IN: [[0, 960, 900], [jUS.end - 70, 945, 900]], ID: [[0, 1280, 900], [jID.end - 40, 1120, 900]],
    };
    const joined = f > done;
    const nameL = (c: string) => LINES.find((l) => l.spk === c && l.text.startsWith('Team') && l.start <= f && f < l.end + 30);
    for (const c of ['US', 'IN', 'ID']) {
      const w = walk(c, f, way[c]);
      let e: Expr = 'sad'; const ex: any = {sx: w.sx, sy: w.sy, rot: w.rot, dy: -w.lift};
      if (c === 'ID' && f < jUS.start) e = 'cry';
      if (f > jUS.end - 40) e = 'happy';
      if (joined) { e = 'laugh'; ex.acc = ['teamband']; }
      if (f > done && f < done + 56) { const j = jump((f - done) / 48, 0, 0, 0, 0, 150); ex.dy = j.y; ex.sx = j.sx; ex.sy = j.sy; }
      if (nameL(c)) { e = 'proud'; ex.sy = (ex.sy || 1) * 1.05; }
      if (f >= byId('US_34f7881fd2').start && f < byId('US_34f7881fd2').end + 30) e = 'shock';
      const tx = cur && cur.spk !== 'N' && cur.spk !== c ? (cur.spk === 'REF' ? 1450 : {US: 760, IN: 945, ID: 1120}[cur.spk as 'US'] ?? 945) : 945;
      add(c, {x: w.x, y: w.y, r: 86}, e, {...ex, look: look(w.x, tx)});
    }
    if (f >= ref4.start - 60) {
      const w = walk('CH', f, [[0, 2150, 920], [ref4.start - 60, 1480, 920]]);
      add('CH', {x: w.x, y: w.y, r: 76}, 'happy', {sx: w.sx, sy: w.sy, rot: w.rot, dy: -w.lift, look: -1});
    }
    // tumbleweed
    const tw0 = s.start + 30, tx = lerp(2150, -250, clamp((f - tw0) / 420));
    if (f > tw0 && f < tw0 + 420) { const ty = 980 - Math.abs(Math.sin((f - tw0) * 0.09)) * 70; items.push({y: 980, el: <svg key="tw" style={{position: 'absolute', left: tx - 60, top: ty - 60, overflow: 'visible'}} width={120} height={120}><g transform={`rotate(${-(f - tw0) * 5} 60 60)`}>{Array.from({length: 9}, (_, i) => <ellipse key={i} cx={60} cy={60} rx={52 - i * 3} ry={30 + i * 2} fill="none" stroke={i % 2 ? '#8a5a2b' : '#b07d46'} strokeWidth={4} transform={`rotate(${i * 40} 60 60)`} />)}</g></svg>});
    }
    cam = camKeys(f, [[s.start, {x: 960, y: 640, z: 1.0}], [s.start + 30, {x: 960, y: 760, z: 1.2}, 340], [jUS.start, {x: 950, y: 760, z: 1.28}, 120],
      [byId('N_64901243ab').start, {x: 960, y: 660, z: 1.05}, 90], [ref4.start - 60, {x: 1120, y: 720, z: 1.12}, 100], [byId('ID_49b743d1b2').start, {x: 960, y: 720, z: 1.15}, 90]]);
    if (f < jUS.end) scr.push(<Wind key="w" f={f} />);
    for (const c of ['US', 'IN', 'ID']) { const l = LINES.find((l) => l.spk === c && l.text.startsWith('Team') && l.start <= f && f < l.end + 40 && l.start >= s.start); if (l) scr.push(<Burst key={'tb' + c} x={c === 'US' ? 540 : c === 'IN' ? 960 : 1380} y={330} k={f - l.start} text={l.text.replace('We need a name. Something scary. ', '').toUpperCase().replace('!', '?')} col={c === 'US' ? '#3c78d8' : c === 'IN' ? '#ff9933' : '#e70011'} size={60} life={l.end - l.start + 40} />); }
    const sb = LINES.find((l) => l.o.sb && l.start >= s.start && l.start < s.end);
    if (sb && f >= sb.start + 30) scr.push(<Stamp key="sb" x={960} y={300} k={f - sb.start - 30} text="TEAM: THE LEFTOVERS" col="#ff7a00" />);
    if (f > done && f < done + 70) scr.push(<Burst key="team" x={960} y={330} k={f - done} text="WE'RE A TEAM!" col="#ffd166" size={78} life={70} />);
    if (f > done - 4 && f < done + 50) scr.push(<Sparkle key="sp" x={960} y={760} k={f - done} n={10} />);
  }
  const whistle = acts.CH ? <Whistle f={f} x={(acts.CH.x + acts.CH.r * 0.9 - cam.x) * cam.z + W / 2} y={(acts.CH.y - acts.CH.r * 1.4 - cam.y) * cam.z + H / 2} /> : null;
  return {cam, plate: ph === 'alone' ? 'picking_field_empty' : 'picking_field', acts, world: <>{sortY(items)}</>, screen: <>{scr}{whistle}</>,
    filter: ph === 'alone' && f < byId('IN_bfdf3efdfe').end ? 'saturate(0.78) brightness(0.97)' : undefined};
};

// ================================================================== EVENT BOARD (LED stadium screen)
export const buildBoard = (s: any, f: number): Built => {
  const k = f - s.start; const fin = !!s.p.final;
  const col = fin ? '#ffcf33' : '#ff3b3b';
  const reveal = (t: string, k0: number) => t.split('').map((ch, i) => <span key={i} style={{opacity: clamp((k - k0 - i * 1.5) / 4, 0.08, 1)}}>{ch}</span>);
  const z = 1 + eIO(k / 144) * 0.05;
  const opp = s.p.ev === 2 ? ['BR', 'AU', 'JP'] : ['UK', 'FR', 'DE'];
  const world = <>
    <div style={{position: 'absolute', left: 540, top: 216, width: 840, height: 584, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, backgroundImage: 'radial-gradient(rgba(255,255,255,.07) 1.5px, transparent 2px)', backgroundSize: '9px 9px'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 60, color: '#ffb547', letterSpacing: 8, textShadow: '0 0 16px #ffb547'}}>{reveal(fin ? 'DOUBLE POINTS' : `EVENT ${s.p.ev} / 4`, 0)}</div>
      <div style={{fontFamily: 'Lilita', fontSize: s.p.label.length > 12 ? 100 : 124, color: col, letterSpacing: 6, textShadow: `0 0 24px ${col}, 0 0 60px ${col}88`, transform: `scale(${clamp(0.4 + 0.6 * back((k - 16) / 16), 0, 2)})`, opacity: clamp((k - 14) / 6), textAlign: 'center', lineHeight: 1}}>{s.p.label}</div>
      <div style={{display: 'flex', gap: 20, marginTop: 14, opacity: clamp((k - 40) / 12), alignItems: 'center'}}>{['US', 'IN', 'ID'].map((c) => <FlagDot key={c} c={c} s={60} />)}<div style={{fontFamily: 'Lilita', fontSize: 46, color: '#fff', margin: '0 10px'}}>VS</div>{opp.map((c) => <FlagDot key={c} c={c} s={60} />)}</div>
    </div>
    {[250, 1385].map((x, i) => <div key={i} style={{position: 'absolute', left: x, top: 230, width: 285, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.9}}><div style={{fontFamily: 'Lilita', fontSize: 60, color: i ? '#4fc3ff' : '#ff8a00', writingMode: 'vertical-rl', letterSpacing: 10, textShadow: '0 0 14px currentColor', opacity: 0.75 + 0.25 * Math.sin(k * 0.2 + i * 2)}}>NATION GAMES</div></div>)}
  </>;
  const w = walk('CH', f, [[0, 2060, 950], [s.start + 2, 1660, 950]], 1.4);
  return {cam: {x: 960, y: 540, z}, plate: 'scoreboard_wall', acts: {CH: {x: w.x, y: w.y, r: 70}}, world: <>{world}<Char a={{c: 'CH', x: w.x, y: w.y, r: 70, e: 'happy', look: -1}} f={f} ex={{sx: w.sx, sy: w.sy, rot: w.rot, dy: -w.lift}} /></>,
    screen: <><Burst x={1480} y={700} k={k - 40} text="TWEEET!" col="#7fd3ff" size={50} life={46} /></>};
};

// ================================================================== LOCKER ROOM
export const buildLocker = (s: any, f: number): Built => {
  const cur = curLine(f, s);
  const acts: Record<string, P> = {US: {x: 640, y: 930, r: 76}, IN: {x: 970, y: 900, r: 72}, ID: {x: 1300, y: 940, r: 70}};
  const items = ['US', 'IN', 'ID'].map((c) => {
    const p = acts[c]; const talkNow = !!cur && cur.spk === c && f < cur.end + 10;
    const e: Expr = speakingExpr(c, f, 'angry');
    const ex: any = {};
    if (talkNow && cur!.o.expr === 'furious') { ex.dx = Math.sin(f * 1.3) * 2.5; }
    // Indonesia's little bounce of excitement only on its gag line
    if (c === 'ID' && byId('ID_1338a73aed').start <= f && f < byId('ID_1338a73aed').end) { const hc = hopCycle('ID', (f - byId('ID_1338a73aed').start) * 5, 1, 0, 0.6); ex.dy = -hc.lift; ex.sx = hc.sx; ex.sy = hc.sy; }
    const tx = cur && cur.spk !== c && acts[cur.spk] ? acts[cur.spk].x : (c === 'US' ? 970 : 640);
    return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e, look: look(p.x, tx)}} f={f} ex={ex} />;
  });
  // volleyball rolls in at the end and bonks USA
  const nx = byId('N_8da343ed37');
  const k = f - nx.start;
  const bx = lerp(2000, 720, eOut(clamp(k / 80))), by = 960 - Math.abs(Math.sin(clamp(k / 80) * Math.PI * 3)) * 90 * (1 - clamp(k / 80));
  const ball = k > 0 && k < 200 ? <svg style={{position: 'absolute', left: bx - 36, top: by - 36, overflow: 'visible'}} width={72} height={72}><g transform={`rotate(${-eOut(clamp(k / 80)) * 900} 36 36)`}><circle cx={36} cy={36} r={34} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M36,2 Q20,36 36,70 M4,30 Q36,40 68,30 M10,56 Q36,30 62,56" stroke="#f4a300" strokeWidth={5} fill="none" /></g></svg> : null;
  const steam = cur && cur.o.expr === 'furious' && f < cur.end ? <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>{[0, 1, 2].map((i) => { const p = acts[cur.spk]; const u = ((f * 0.03 + i * 0.33) % 1); return <circle key={i} cx={p.x + (i - 1) * 40} cy={p.y - p.r * 1.2 - u * 110} r={18 + u * 26} fill="#f1f1f1" stroke={INK} strokeWidth={3} opacity={1 - u} />; })}</svg> : null;
  const cam = camKeys(f, [[s.start, {x: 960, y: 660, z: 1.06}], [s.start + 10, {x: 970, y: 760, z: 1.22}, 260], [nx.start, {x: 900, y: 720, z: 1.12}, 90]]);
  return {cam, plate: 'locker_room', acts, world: <>{items}{steam}{ball}{k > 78 && k < 130 && <Burst x={720} y={770} k={k - 78} text="BONK!" col="#ffd166" size={48} life={50} />}</>, screen: null};
};
export {back, H, kf};
