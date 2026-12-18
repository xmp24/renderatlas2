// v4 Beach volleyball (3 vs 3, real rallies inside the court) and Tug of war (3v3 close-up -> reveal 6 vs 3, cartoon pop-gun gag)
import React from 'react';
import {Char, Cam, Line, LINES, byId, clamp, eIO, eOut, lerp, hash, jump, sceneLines, lastOpt, Burst, Stamp, Puff, Sparkle, Confetti, INK, FlagDot, back, W, H, Expr, hopCycle, camKeys, travel} from './NPCore';
import {Built, P, speakingExpr, curLine, look, walk} from './NPScenesA';
import EVJ from './NPEvents.json';
const EVT: any = (EVJ as any).tug;

export const BallSvg: React.FC<{x: number; y: number; r: number; kind: 'volley' | 'dodge'; rot?: number; sx?: number; sy?: number}> = ({x, y, r, kind, rot = 0, sx = 1, sy = 1}) => <svg style={{position: 'absolute', left: x - r, top: y - r, overflow: 'visible'}} width={r * 2} height={r * 2}>
  <g transform={`translate(${r} ${r}) scale(${sx} ${sy}) translate(${-r} ${-r}) rotate(${rot} ${r} ${r})`}>{kind === 'volley' ? <><circle cx={r} cy={r} r={r - 2} fill="#fffdf2" stroke={INK} strokeWidth={4} /><path d={`M${r},2 Q${r * 0.4},${r} ${r},${2 * r - 2} M3,${r * 0.8} Q${r},${r * 1.1} ${2 * r - 3},${r * 0.8} M${r * 0.3},${r * 1.6} Q${r},${r * 0.7} ${r * 1.7},${r * 1.6}`} stroke="#f4a300" strokeWidth={4} fill="none" /></>
    : <><circle cx={r} cy={r} r={r - 2} fill="#e63946" stroke={INK} strokeWidth={4} /><ellipse cx={r * 0.7} cy={r * 0.6} rx={r * 0.3} ry={r * 0.18} fill="#fff" opacity={0.5} /></>}</g>
</svg>;
export const ReplayTag: React.FC<{f: number; x?: number}> = ({f, x = 40}) => <><div style={{position: 'absolute', right: x, top: 150, fontFamily: 'Lilita', fontSize: 50, color: '#fff', textShadow: `0 4px 0 ${INK}`, display: 'flex', alignItems: 'center', gap: 14}}><div style={{width: 26, height: 26, borderRadius: 13, background: '#ff2a2a', opacity: Math.floor(f / 20) % 2 ? 1 : 0.3}} />REPLAY · SLOW-MO</div><div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.06) 0 2px, transparent 2px 5px)'}} /></>;

// ================================================================== BEACH VOLLEYBALL
// court (from beach_court_v4.jpg): net runs from front post (1044,1027) to back post (894,650); net top ~234 (front) .. 365 (back)
const netX = (y: number) => 1044 - (1027 - y) * 0.4;
const netTop = (y: number) => 234 + clamp((1027 - y) / 377) * 131;
const rAt = (y: number) => lerp(56, 72, clamp((y - 700) / 240));
const HOMEB: Record<string, [number, number]> = {ID: [330, 905], IN: [600, 770], US: [790, 880], BR: [1290, 880], JP: [1470, 770], AU: [1690, 905]};
type Touch = [string, number, string, number, number];  // who, rel frame, kind, ground x, ground y
const RALLIES: Record<string, Touch[]> = {
  N_4dfa5d929a: [['BR', 8, 'serve', 1770, 880], ['-', 64, 'land', 470, 850]],
  AU_46c9fba5a5: [['AU', 6, 'serve', 1780, 905], ['US', 52, 'bonk', 760, 880], ['-', 96, 'land', 600, 1000]],
  US_f86d691eef: [['BR', 0, 'serve', 1770, 880], ['US', 48, 'crash', 590, 860], ['IN', 48, 'crash', 560, 820], ['ID', 48, 'crash', 530, 890], ['-', 92, 'land', 560, 935]],
  N_58818fa462: [['AU', 0, 'bump', 1620, 900], ['JP', 42, 'set', 1390, 790], ['BR', 84, 'spike', 1170, 860], ['ID', 124, 'dig', 400, 905], ['IN', 196, 'set', 700, 790], ['US', 340, 'spike', 885, 860], ['-', 366, 'land', 1520, 930]],
  N_aa0b4b81ca: [['BR', 0, 'serve', 1770, 880], ['ID', 52, 'bump', 360, 900], ['IN', 98, 'set', 690, 790], ['US', 140, 'spike', 880, 860], ['-', 164, 'land', 1560, 950],
    ['AU', 210, 'serve', 1780, 905], ['ID', 262, 'bump', 340, 880], ['IN', 308, 'set', 690, 780], ['US', 350, 'spike', 870, 860], ['-', 374, 'land', 1360, 1000]],
  N_6dcd6f6fd7: [['JP', 0, 'set', 1390, 790], ['BR', 42, 'spike', 1170, 860], ['ID', 96, 'dive', 260, 960], ['IN', 176, 'set', 700, 800], ['US', 226, 'spike', 885, 860], ['-', 250, 'land', 1600, 900]],
  N_196f7725bd: [['BR', 0, 'serve', 1770, 880], ['ID', 56, 'bump', 370, 900], ['IN', 106, 'set', 700, 790], ['US', 160, 'spike', 885, 860], ['-', 186, 'land', 1470, 930]],
};
const JUMP: Record<string, number> = {serve: 260, bump: 30, set: 90, spike: 560, dig: 20, dive: 40, bonk: 120, crash: 380};
type RT = {who: string; t: number; kind: string; gx: number; gy: number; cx: number; cy: number};
// absolute touches with contact points
const RT_ALL: Record<string, RT[]> = {};
for (const [id, ts] of Object.entries(RALLIES)) {
  const L = byId(id); if (!L) continue;
  RT_ALL[id] = ts.map(([who, k, kind, gx, gy]) => { const r = rAt(gy); return {who, t: L.start + k, kind, gx, gy, cx: gx + (who === '-' ? 0 : (HOMEB[who] && HOMEB[who][0] < 1000 ? 18 : -18)), cy: who === '-' ? gy - 14 : gy - r * 1.7 - (JUMP[kind] || 0)}; });
}
const ballAt = (ts: RT[], f: number) => {
  if (f < ts[0].t - 30) return null;
  if (f < ts[0].t) { const a = ts[0]; const u = (f - (a.t - 30)) / 30; return {x: a.cx, y: a.cy + 170 - Math.sin(u * Math.PI) * 170 * 1.0 - (1 - u) * 0, rot: f * 6, spin: 1}; }  // toss up for the serve
  for (let i = 1; i < ts.length; i++) if (f < ts[i].t) {
    const a = ts[i - 1], b = ts[i]; const u = (f - a.t) / (b.t - a.t);
    const cross = (a.cx < netX(a.gy)) !== (b.cx < netX(b.gy));
    let h = a.kind === 'spike' ? 40 : a.kind === 'serve' ? 300 : a.kind === 'set' ? 230 : 300;
    if (cross) { // keep the arc above the net
      const um = clamp((netX((a.gy + b.gy) / 2) - a.cx) / (b.cx - a.cx)); const yl = lerp(a.cy, b.cy, um); const need = yl - (netTop((a.gy + b.gy) / 2) - 50);
      h = Math.max(h, need / Math.max(0.2, Math.sin(um * Math.PI)));
    }
    const uu = a.kind === 'spike' ? u : u;
    return {x: lerp(a.cx, b.cx, uu), y: lerp(a.cy, b.cy, uu) - Math.sin(uu * Math.PI) * h, rot: f * (a.kind === 'spike' ? 24 : 10), spin: 1};
  }
  const last = ts[ts.length - 1]; const k = f - last.t; if (k > 90) return null;
  // small bounce and roll after landing
  return {x: last.cx + k * 2.2 * (last.cx > 960 ? 1 : -1) * Math.exp(-k / 40), y: last.cy - Math.abs(Math.sin(k * 0.18)) * 60 * Math.exp(-k / 18), rot: f * 4, spin: 0};
};
export const buildBeach = (s: any, f: number): Built => {
  const cur = curLine(f, s);
  const acts: Record<string, P> = {};
  const huddleA = byId('IN_ba2a44fc16').end, huddleB = byId('N_7feab9f43b').end + 10;
  const inHuddle = f >= huddleA && f < huddleB;
  const sc = (lastOpt(f, 'sc', s.start).v || '0-0') as string;
  const [a, b] = sc.split('-').map(Number);
  const rep = byId('N_2c5d3ca507'); const isRep = f >= rep.start && f < rep.end + 10;
  const combo = RT_ALL.N_58818fa462;
  // replay: the end of the combo (set -> US spike) at 40% speed
  const rf = isRep ? combo[4].t - 10 + (f - rep.start) * 0.42 : f;
  // active rally
  let ts: RT[] | null = null;
  for (const id of Object.keys(RT_ALL)) { const r = RT_ALL[id]; if (rf >= r[0].t - 30 && rf <= r[r.length - 1].t + 90) ts = r; }
  const items: {y: number; el: React.ReactNode}[] = [];
  const screen: React.ReactNode[] = [];
  for (const c of ['ID', 'IN', 'US', 'BR', 'JP', 'AU']) {
    const left = ['US', 'IN', 'ID'].includes(c);
    let [hx, hy] = HOMEB[c];
    if (inHuddle && left) [hx, hy] = ({US: [600, 950], IN: [450, 880], ID: [300, 965]} as any)[c];
    let x = hx, y = hy; const ex: any = {acc: left ? ['teamband'] : undefined};
    // move to my touches and back
    if (ts) for (const t of ts) if (t.who === c) {
      const apr = t.kind === 'dive' ? 34 : 44;
      const k = rf - t.t;
      if (k > -apr && k < 70) {
        const uIn = eIO(clamp((k + apr) / apr)), uOut = eIO(clamp((k - 22) / 48));
        const tx = lerp(lerp(hx, t.gx, uIn), hx, uOut), ty = lerp(lerp(hy, t.gy, uIn), hy, uOut);
        const moving = (k < 0 && k > -apr) || (k > 22 && k < 70);
        const hc = hopCycle(c, Math.abs(tx - hx) + Math.abs(ty - hy), moving ? 1 : 0, Math.sign(t.gx - hx) || 1, 0.6);
        x = tx; y = ty; ex.sx = hc.sx; ex.sy = hc.sy; ex.rot = hc.lean * (k < 0 ? 1 : -1); ex.dy = -hc.lift;
        // the action itself
        const jh = JUMP[t.kind] || 0;
        if (t.kind === 'dive') { const u = clamp((k + 26) / 40); ex.rot = (c === 'ID' ? -1 : 1) * 70 * Math.sin(u * Math.PI); ex.dy = -Math.sin(u * Math.PI) * 40; ex.sx = 1.12; ex.sy = 0.9; }
        else if (jh > 0) { const up = jh > 200 ? 26 : 14; const j = jump((k + up) / (up * 2), 0, 0, 0, 0, jh); if (k > -up - 8 && k < up + 6) { ex.dy = j.y; ex.sx = j.sx; ex.sy = j.sy; if (t.kind === 'spike') ex.rot = k < 0 ? -12 * (left ? 1 : -1) : 25 * (left ? 1 : -1); } }
        if (t.kind === 'crash' && k > 0 && k < 70) { ex.rot = (c === 'US' ? 1 : -1) * 40 * Math.sin(clamp(k / 30) * Math.PI); }
      }
    }
    let e: Expr = left ? (b > a + 4 && a < 10 ? 'angry' : 'happy') : (a > b ? 'shock' : 'smug');
    if (ts && ts === RT_ALL.US_f86d691eef && left && rf > ts[1].t && rf < ts[1].t + 110) e = 'dead';
    if (ts && ts === RT_ALL.AU_46c9fba5a5 && c === 'US' && rf > ts[1].t && rf < ts[1].t + 90) e = 'dead';
    if (a >= 21) e = left ? 'laugh' : 'shock';
    const r = rAt(y);
    acts[c] = {x, y: y - r * 0.92, r};
    // eyes follow the ball
    const bp = ts ? ballAt(ts, rf) : null;
    const lk = bp ? look(x, bp.x) : look(x, left ? 1400 : 500);
    const lkY = bp ? clamp((bp.y - (y - r)) / 400, -1, 0.3) : 0;
    items.push({y, el: <Char key={c} a={{c, x, y: y - r * 0.92, r, e: speakingExpr(c, f, e), look: lk, lookY: lkY}} f={f} ex={ex} />});
  }
  // ball + bursts
  if (ts && !inHuddle) {
    const bp = ballAt(ts, rf);
    if (bp) {
      // shadow on the sand
      const gy = lerp(ts[0].gy, ts[ts.length - 1].gy, clamp((rf - ts[0].t) / (ts[ts.length - 1].t - ts[0].t)));
      items.push({y: gy - 1, el: <div key="bsh" style={{position: 'absolute', left: bp.x - 22, top: gy - 8, width: 44, height: 14, borderRadius: '50%', background: 'rgba(60,40,10,.3)'}} />});
      items.push({y: 3000, el: <BallSvg key="ball" x={bp.x} y={bp.y} r={24} kind="volley" rot={bp.rot} />});
    }
    for (const t of ts) {
      const k = rf - t.t;
      if (t.who === '-' && k >= 0 && k < 40) items.push({y: t.gy, el: <Puff key={'pf' + t.t} x={t.cx} y={t.gy} k={k} col="#f1d9a6" n={12} />});
      if (t.kind === 'spike' && k >= 0 && k < 8) screen.push(<div key={'imp' + t.t} style={{position: 'absolute', inset: 0, background: '#fff', opacity: 0.35 * (1 - k / 8)}} />);
    }
    const lab = (txt: string, t: RT | undefined, col: string, size = 90) => { if (!t) return; const k = rf - t.t; if (k >= 0 && k < 60) screen.push(<Burst key={txt + t.t} x={960} y={300} k={k} text={txt} col={col} size={size} life={60} />); };
    const last = ts[ts.length - 1];
    const bonk = ts.find((t) => t.kind === 'bonk'), crash = ts.find((t) => t.kind === 'crash');
    if (bonk) lab('BONK!', bonk, '#ffd166');
    else if (crash) lab('CRASH!', crash, '#ff4d6d', 100);
    else if (ts === RT_ALL.N_4dfa5d929a) lab('ACE!', last, '#ff4d6d', 100);
    else if (last.cx > 960) lab(ts === RT_ALL.N_196f7725bd ? 'MATCH POINT!' : 'SPIKE!', last, '#06d6a0', 100);
    else lab('POINT!', last, '#ff4d6d');
    const dig = ts.find((t) => t.kind === 'dive' || t.kind === 'dig'); if (dig) { const k = rf - dig.t; if (k >= 0 && k < 50) screen.push(<Burst key="dig" x={500} y={420} k={k} text={dig.kind === 'dive' ? 'SAVED!' : 'DIG!'} col="#ffd166" size={64} life={50} />); }
  }
  const ls = sceneLines(s);
  const cam = camKeys(f, [[rep.start, {x: 900, y: 600, z: 1.28}, 30], [rep.end + 10, {x: 960, y: 600, z: 1.02}, 60], [s.start, {x: 960, y: 600, z: 1.04}], [huddleA, {x: 560, y: 760, z: 1.3}, 90], [huddleA + 100, {x: 520, y: 790, z: 1.42}, 1100], [huddleB, {x: 960, y: 600, z: 1.0}, 90],
    [byId('N_196f7725bd').start, {x: 1000, y: 620, z: 1.08}, 120], [byId('AU_6bfa177247').start, {x: 960, y: 640, z: 1.06}, 120]]);
  if (inHuddle && f >= byId('IN_71ebc7e6a5').start) screen.push(<TacticBoard key="tb" f={f} k={f - byId('IN_71ebc7e6a5').start} />);
  if (isRep) screen.push(<ReplayTag key="rp" f={f} />);
  if (a >= 21) screen.push(<Confetti key="cf" f={f} k={f - RT_ALL.N_196f7725bd[4].t} n={60} />);
  return {cam, plate: 'beach_court_v4', acts, world: <>{items.sort((p, q) => p.y - q.y).map((i) => i.el)}</>, screen: <>{screen}</>, filter: isRep ? 'sepia(0.3) saturate(1.2)' : undefined};
};
const TacticBoard: React.FC<{f: number; k: number}> = ({f, k}) => {
  const d = (t: number) => clamp((k - t) / 30);
  return <div style={{position: 'absolute', left: 1120, top: 210, width: 620, height: 420, transform: `rotate(2deg) scale(${back(clamp(k / 14))})`, background: '#2f5d43', border: '14px solid #a9875a', borderRadius: 10, boxShadow: '0 12px 0 rgba(0,0,0,.35)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 10, textAlign: 'center', fontFamily: 'Lilita', fontSize: 36, color: '#f4f8f0', letterSpacing: 2}}>THE PLAN</div>
    <svg width={592} height={392} style={{position: 'absolute', left: 0, top: 0}}>
      <line x1={330} y1={70} x2={330} y2={380} stroke="#fff" strokeWidth={5} strokeDasharray="12 10" opacity={0.8} />
      {[['ID', 90, 300, 'DEFEND'], ['IN', 180, 160, 'SET'], ['US', 270, 270, 'ATTACK']].map(([c, x, y, t], i) => <g key={c as string} opacity={d(i * 25)}><circle cx={x as number} cy={y as number} r={30} fill="none" stroke="#fff" strokeWidth={5} /><text x={x as number} y={(y as number) + 11} textAnchor="middle" fontFamily="Lilita" fontSize={28} fill="#ffd166">{c as string}</text><text x={x as number} y={(y as number) + 60} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={22} fill="#fff">{t as string}</text></g>)}
      <path d="M110,280 Q140,200 165,185" stroke="#ffd166" strokeWidth={5} fill="none" strokeDasharray="300" strokeDashoffset={300 * (1 - d(80))} />
      <path d="M200,160 Q240,190 255,245" stroke="#ffd166" strokeWidth={5} fill="none" strokeDasharray="300" strokeDashoffset={300 * (1 - d(110))} />
      <path d="M290,255 Q410,120 520,290" stroke="#ff4d6d" strokeWidth={7} fill="none" strokeDasharray="600" strokeDashoffset={600 * (1 - d(140))} />
      {d(170) > 0 && <text x={520} y={340} textAnchor="middle" fontFamily="Lilita" fontSize={40} fill="#ff4d6d" opacity={d(170)}>BOOM</text>}
    </svg>
  </div>;
};

// ================================================================== TUG OF WAR
const ROPE_Y = 800;
const LEFTX: [string, number][] = [['US', 820], ['IN', 690], ['ID', 560]];
const CROWNX: [string, number][] = [['UK', 1100], ['DE', 1220], ['FR', 1340], ['NL', 1540], ['CN', 1660], ['TH', 1780]];
const SHOT: Record<string, number> = {CN: EVT.shot1, NL: EVT.shot2};
// rope offset (px, + = towards Team Crown)
export const tugDX = (f: number) => {
  const cnt = byId('IN_11e1032ab1'), N2 = byId('N_537535cab8'), FRh = byId('FR_d15a4eabf0'), USp = byId('US_13c51c88fe');
  const k: [number, number][] = [[EVT.start, 0], [EVT.pull, 0], [EVT.pull + 60, 70], [byId('US_0cce7132fd').end, 120], [EVT.slide, 125], [EVT.shot1, 130], [EVT.shot2 + 40, 110],
    [cnt.start + 120, 110], [cnt.end, 40], [N2.end, -40], [FRh.end, -90], [USp.end, -150], [EVT.winpull, -170], [EVT.winpull + 40, -330]];
  let v = k[0][1];
  for (let i = 1; i < k.length; i++) { if (f < k[i][0]) { const u = (f - k[i - 1][0]) / Math.max(1, k[i][0] - k[i - 1][0]); v = lerp(k[i - 1][1], k[i][1], eIO(u)); break; } v = k[i][1]; }
  // rhythmic pulls on India's count
  if (f > cnt.start + 120 && f < USp.end) v -= Math.max(0, Math.sin((f - cnt.start) * 0.21)) * 22;
  return v + Math.sin(f * 0.13) * 3;
};
export const tugValue = (f: number) => -tugDX(f) / 150;
const Gun: React.FC<{x: number; y: number; k: number; rec: number}> = ({x, y, k, rec}) => <svg style={{position: 'absolute', left: x - 20, top: y - 60, overflow: 'visible'}} width={10} height={10}>
  <g transform={`translate(${-rec * 18} 0) rotate(${-rec * 18} 0 40) scale(${clamp(k / 10)})`}>
    <rect x={-6} y={26} width={36} height={46} rx={10} fill="#ff8a00" stroke={INK} strokeWidth={5} transform="rotate(14 12 50)" />
    <rect x={0} y={0} width={150} height={44} rx={16} fill="#3c78d8" stroke={INK} strokeWidth={5} />
    <rect x={140} y={6} width={44} height={32} rx={8} fill="#ffd166" stroke={INK} strokeWidth={5} />
    <circle cx={60} cy={22} r={9} fill="#fff" stroke={INK} strokeWidth={3} /><rect x={20} y={8} width={70} height={8} rx={4} fill="#fff" opacity={0.5} />
    <text x={88} y={34} fontFamily="Lilita" fontSize={18} fill="#fff">POP</text>
  </g>
</svg>;
const Stars: React.FC<{x: number; y: number; f: number; r: number}> = ({x, y, f, r}) => <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={1} height={1}>{Array.from({length: 4}, (_, i) => { const a = f * 0.25 + (i * Math.PI) / 2; const sx = Math.cos(a) * r, sy = Math.sin(a) * r * 0.35; const q = 13; return <path key={i} d={`M${sx},${sy - q} L${sx + q * 0.3},${sy - q * 0.3} L${sx + q},${sy} L${sx + q * 0.3},${sy + q * 0.3} L${sx},${sy + q} L${sx - q * 0.3},${sy + q * 0.3} L${sx - q},${sy} L${sx - q * 0.3},${sy - q * 0.3} Z`} fill="#ffd166" stroke={INK} strokeWidth={2} />; })}</svg>;
export const buildTug = (s: any, f: number): Built => {
  const dx = tugDX(f);
  const items: {y: number; el: React.ReactNode}[] = []; const screen: React.ReactNode[] = [];
  const acts: Record<string, P> = {};
  const strain = (f >= EVT.pull ? 1 : 0.4);
  const fall = f >= EVT.winpull + 30; const fk = f - (EVT.winpull + 30);
  const cnt = byId('IN_11e1032ab1');
  for (const [c, x0] of LEFTX) {
    let x = x0 + dx; let y = ROPE_Y + 30; const r = 70;
    const ex: any = {acc: ['teamband'], rot: -14 * strain - (f > cnt.start + 120 ? Math.max(0, Math.sin((f - cnt.start) * 0.21)) * 10 : 0)};
    let e: Expr = dx > 60 ? 'scared' : dx < -60 ? 'furious' : 'angry';
    if (c === 'US' && f >= EVT.slide && f < EVT.draw) { e = 'scared'; ex.mud = 0.5; ex.rot = -30; }
    if (c === 'US' && f >= EVT.draw) { ex.mud = 0.5; e = f < EVT.shot2 + 60 ? 'smug' : e; }
    if (f >= EVT.winpull + 40) { e = 'laugh'; const j = jump(((f - EVT.winpull - 60) % 70) / 50, 0, 0, 0, 0, 90); if (f > EVT.winpull + 60) { ex.dy = j.y; ex.sx = j.sx; ex.sy = j.sy; ex.rot = 0; } }
    acts[c] = {x, y: y - r * 0.9, r};
    items.push({y, el: <Char key={c} a={{c, x, y: y - r * 0.9, r, e: speakingExpr(c, f, e), look: 1}} f={f} ex={ex} />});
    // feet digging in
    if (Math.abs(dx) > 40 && f % 24 < 12) items.push({y: y + 1, el: <Puff key={'d' + c} x={x - 40} y={y + 50} k={(f % 24) * 2.5} n={3} s={0.4} col="#8b5a2b" />});
  }
  for (const [c, x00] of CROWNX) {
    const x0 = c === 'TH' && f >= EVT.shot2 + 40 + 60 ? 1450 : x00;
    let x = x0 + dx, y = ROPE_Y + 30; const r = 66;
    const ex: any = {rot: 14 * strain};
    let e: Expr = dx > 60 ? 'smug' : dx < -60 ? 'shock' : 'angry';
    if (SHOT[c] && f >= SHOT[c]) {
      // slapstick: popped off the rope, flies away spinning with dizzy stars
      const k = f - SHOT[c]; const u = k / 70;
      x = x0 + dx + k * 14; y = ROPE_Y + 30 - (Math.sin(clamp(u) * Math.PI * 0.8) * 520) + Math.max(0, k - 50) * 6;
      ex.rot = k * 16; e = 'dead';
      if (k > 160) continue;
      items.push({y: 4000, el: <Stars key={'st' + c} x={x} y={y - r * 1.5} f={f} r={r * 0.9} />});
    }
    if (fall) { const j = jump(fk / 46, x0 + dx, y, 960 + (x0 - 1120) * 0.35, 900, 170, 240); x = j.x; y = j.y + 30 * clamp(fk / 46); ex.rot = j.rot; ex.mud = clamp((fk - 40) / 8); e = fk > 46 ? 'dead' : 'shock'; }
    // after the pop-gun gag Thailand shuffles up to close the gap
    if (c === 'TH' && f >= EVT.shot2 + 40 && !fall) { const tr = travel('TH', f, EVT.shot2 + 40, x00 + dx, y, 1450 + dx, y, 0.8); x = tr.x; ex.dy = -tr.lift; ex.sx = tr.sx; ex.sy = tr.sy; if (tr.done) x = 1450 + dx; }
    acts[c] = {x, y: y - r * 0.9, r};
    items.push({y, el: <Char key={c} a={{c, x, y: y - r * 0.9, r, e: speakingExpr(c, f, e), look: -1}} f={f} ex={ex} />});
  }
  // referee watching from the front-right (covers eyes for "I didn't see anything")
  const refL = byId('REF_t1');
  acts.CH = {x: 1560, y: 1010 - 64, r: 70};
  items.push({y: 1010, el: <Char key="CH" a={{c: 'CH', x: 1560, y: 1010 - 64, r: 70, e: f >= refL.start && f < refL.end + 40 ? 'calm' : 'happy', look: f >= refL.start && f < refL.end + 40 ? 1 : -1}} f={f} ex={{rot: f >= refL.start && f < refL.end + 40 ? 10 : 0}} />});
  // rope (covers the painted one) + centre flag
  const ropeEl = <svg key="rope" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={H}>
    <path d={`M-200,${ROPE_Y - 4} Q960,${ROPE_Y + 10} 2120,${ROPE_Y - 4}`} stroke="#6e4a24" strokeWidth={22} fill="none" />
    <path d={`M-200,${ROPE_Y - 4} Q960,${ROPE_Y + 10} 2120,${ROPE_Y - 4}`} stroke="#c49a5a" strokeWidth={14} fill="none" strokeDasharray="16 9" strokeDashoffset={-dx} />
    <path d={`M${960 + dx},${ROPE_Y} l-14,46 l28,0 Z`} fill="#e63946" stroke={INK} strokeWidth={3} />
  </svg>;
  items.push({y: ROPE_Y + 5, el: ropeEl});
  // tumbleweed behind the Leftovers at the reveal (nobody else on their side)
  const tw = f - EVT.reveal - 20; if (tw > 0 && tw < 260) { const tx = lerp(-150, 520, tw / 260), ty = 905 - Math.abs(Math.sin(tw * 0.1)) * 50; items.push({y: 905, el: <svg key="tw" style={{position: 'absolute', left: tx - 50, top: ty - 50, overflow: 'visible'}} width={100} height={100}><g transform={`rotate(${tw * 6} 50 50)`}>{Array.from({length: 8}, (_, i) => <ellipse key={i} cx={50} cy={50} rx={44 - i * 3} ry={26 + i * 2} fill="none" stroke={i % 2 ? '#8a5a2b' : '#b07d46'} strokeWidth={4} transform={`rotate(${i * 40} 50 50)`} />)}</g></svg>}); }
  // gun gag
  const usx = LEFTX[0][1] + dx;
  if (f >= EVT.draw && f < EVT.shot2 + 70) {
    const k = f - EVT.draw; const rec = Math.max(0, ...[EVT.shot1, EVT.shot2].map((t) => (f >= t && f < t + 10 ? 1 - (f - t) / 10 : 0)));
    items.push({y: 5000, el: <Gun key="gun" x={usx + 40} y={ROPE_Y - 30} k={k} rec={rec} />});
    for (const [c, t] of Object.entries(SHOT)) {
      const kk = f - t;
      if (kk >= -12 && kk < 0) { const u = (kk + 12) / 12; const tx = (CROWNX.find((q) => q[0] === c)![1] + dx); items.push({y: 5001, el: <svg key={'cork' + c} style={{position: 'absolute', left: lerp(usx + 220, tx, u) - 14, top: lerp(ROPE_Y - 20, ROPE_Y - 70, u) - Math.sin(u * Math.PI) * 60 - 10, overflow: 'visible'}} width={28} height={20}><rect width={28} height={20} rx={6} fill="#d4a373" stroke={INK} strokeWidth={3} /></svg>}); }
      if (kk >= -14 && kk < 30) screen.push(<Burst key={'pop' + c} x={c === 'CN' ? 1250 : 1050} y={330} k={kk + 14} text="POP!" col="#ffd166" size={86} life={40} rot={c === 'CN' ? -10 : 8} />);
      if (kk >= 0 && kk < 4) screen.push(<div key={'fl' + c} style={{position: 'absolute', inset: 0, background: '#fff', opacity: 0.4 * (1 - kk / 4)}} />);
    }
  }
  // count bursts
  const words = ['EK!', 'DO!', 'TEEN!', 'PULL!']; const pk = f - (cnt.start + Math.round((cnt.end - cnt.start) * 0.45));
  if (pk > 0 && pk < 4 * 22 + 40) words.forEach((w, i) => screen.push(<Burst key={w} x={440 + i * 350} y={330} k={pk - i * 22} text={w} col="#ff9933" size={w === 'PULL!' ? 106 : 76} life={40} />));
  if (fall && fk > 40 && fk < 140) screen.push(<Burst key="spl" x={960} y={320} k={fk - 40} text="SPLASH!" col="#a0522d" size={106} life={100} />);
  const mudFx = fall && fk > 40 && fk < 120 ? <svg key="mud" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>{Array.from({length: 22}, (_, i) => { const u = (fk - 40) / 80; const a = Math.PI * (0.1 + hash(i) * 0.8); const d = eOut(u) * (200 + hash(i + 3) * 260); return <ellipse key={i} cx={1060 + Math.cos(a) * d * (i % 2 ? 1 : -1)} cy={880 - Math.sin(a) * d + u * u * 300} rx={16} ry={11} fill="#6b4423" stroke={INK} strokeWidth={2} opacity={1 - u} />; })}</svg> : null;
  if (mudFx) items.push({y: 6000, el: mudFx});
  // camera: tight 3v3 -> sudden (eased) zoom-out reveal -> stable wide; small push for the gun gag
  const cam = camKeys(f, [[s.start, {x: 950, y: 700, z: 1.9}], [EVT.reveal, {x: 960, y: 620, z: 1.0}, 52], [byId('US_t1').start + 30, {x: 1110, y: 690, z: 1.13}, 110], [EVT.draw - 10, {x: 1100, y: 660, z: 1.12}, 70], [EVT.shot2 + 50, {x: 1000, y: 640, z: 1.06}, 80],
    [EVT.winpull, {x: 1000, y: 700, z: 1.2}, 70], [EVT.mud + 120, {x: 960, y: 640, z: 1.05}, 90]]);
  const shake = f >= EVT.reveal && f < EVT.reveal + 14 ? 5 * (1 - (f - EVT.reveal) / 14) : fall && fk > 40 && fk < 62 ? 7 : 0;
  return {cam, plate: 'tug_of_war_mud_field', acts, world: <>{items.sort((a, b) => a.y - b.y).map((i) => i.el)}</>, screen: <>{screen}</>, shake};
};
