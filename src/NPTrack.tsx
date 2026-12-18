// v4 RELAY: one continuous tracking shot on a long panorama track; real exchange zones; overtakes; slow-motion photo finish
import React from 'react';
import {Img, staticFile} from 'remotion';
import {Char, Cam, LINES, byId, clamp, eIO, eOut, lerp, hash, Burst, Puff, INK, FlagDot, back, W, H, Expr, hopCycle, camKeys, sty} from './NPCore';
import {Built, P, speakingExpr} from './NPScenesA';
import EVJ from './NPEvents.json';

const EVR: any = (EVJ as any).relay;
export const RELAY = EVR;
const TW = Math.round(3061 * 1080 / 1312);   // panorama tile width in world px
const SX = 700;                               // world x of the start line
const {LEG, D, G, PS, FC, EH1, EDROP, EPICK, EH2, WL0, WL1} = EVR;
const T0: number = EVR.start;
const TEAMS: Record<string, string[]> = {crown: ['UK', 'DE', 'FR'], samba: ['BR', 'JP', 'AU'], left: ['US', 'IN', 'ID']};
const FOOT: Record<string, number> = {crown: 742, samba: 832, left: 948};
const RAD: Record<string, number> = {crown: 50, samba: 58, left: 66};
const HOFF: Record<string, number> = {crown: 0, samba: 0, left: 30};
export const pos = (team: string, f: number) => { const a = EVR.P[team]; const i = clamp(Math.round(f) - T0, 0, a.length - 1); return a[i]; };
const posF = (team: string, f: number) => { const a = EVR.P[team]; const x = clamp(f - T0, 0, a.length - 1); const i = Math.floor(x); const fr = x - i; return lerp(a[i], a[Math.min(a.length - 1, i + 1)], fr); };
const laneOff = (f: number) => { const a = EVR.lane; return a[clamp(Math.round(f) - T0, 0, a.length - 1)]; };
const wx = (p: number) => SX + p;
// frame at which a team's baton passes position q (first time)
const tAt = (team: string, q: number) => { const a = EVR.P[team]; for (let i = 0; i < a.length; i++) if (a[i] >= q) return T0 + i; return 1e9; };
const HT: Record<string, number[]> = {};
for (const t of ['crown', 'samba', 'left']) HT[t] = [t === 'left' ? EH1 : tAt(t, LEG), tAt(t, 2 * LEG + HOFF[t])];

const Baton: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = -20}) => <svg style={{position: 'absolute', left: x - 30, top: y - 30, overflow: 'visible'}} width={60} height={60}><g transform={`rotate(${rot} 30 30)`}><rect x={6} y={24} width={48} height={12} rx={6} fill="#ff8a00" stroke={INK} strokeWidth={3} /><rect x={16} y={24} width={6} height={12} fill="#fff" opacity={0.6} /></g></svg>;

type RunnerState = {c: string; p: number; v: number; e: Expr; look: number; extraY?: number; still?: boolean};
// where is every runner of a team at frame f
const teamRunners = (team: string, f: number): {rs: RunnerState[]; carrier: number; baton: {p: number; y: number; rot: number} | null} => {
  const [c0, c1, c2] = TEAMS[team];
  const p = posF(team, f), pv = p - posF(team, f - 1);
  const rs: RunnerState[] = [];
  const h1 = HT[team][0], h2 = HT[team][1];
  const H1 = LEG + HOFF[team], H2 = 2 * LEG + HOFF[team];
  const coast = (ph: number, th: number) => ph + 240 * (1 - Math.exp(-Math.max(0, f - th) / 26));
  const waitCome = (H: number, pp: number) => { const w = H - 220; if (pp < H - 560) return w; return lerp(w, pp + 46, eIO((pp - (H - 560)) / 560)); };
  let carrier = 0; let baton: any = null;
  const runE: Expr = 'angry';
  if (f < h1) {
    rs.push({c: c0, p, v: pv, e: runE, look: 1});
    const p1 = waitCome(H1, p);
    rs.push({c: c1, p: p1, v: p1 - waitCome(H1, posF(team, f - 1)), e: f < G ? 'normal' : p > H1 - 900 ? 'angry' : 'normal', look: p > H1 - 900 && p1 < H1 - 200 ? -1 : 1});
    rs.push({c: c2, p: 2 * LEG + HOFF[team] - 220, v: 0, e: 'normal', look: -1});
    baton = {p: p + RAD[team] * 0.8, y: 0, rot: -20};
  } else if (team === 'left' && f < EPICK + 4) {
    // ---- the fumble: US arrives, wrong hand, baton bounces, India goes back for it
    const k = f - EH1;
    const usP = H1 - 40 + 160 * (1 - Math.exp(-k / 18));
    rs.push({c: 'US', p: usP, v: Math.max(0, 9 * Math.exp(-k / 18)), e: k < 130 ? 'shock' : 'sad', look: 1});
    const inFwd = H1 + 60 + 150 * (1 - Math.exp(-k / 22));
    let inP = inFwd, inV = Math.max(0, 7 * Math.exp(-k / 22)), lookIn = -1;
    if (f > EDROP + 20) { const u = clamp((f - EDROP - 20) / (EPICK - EDROP - 20)); inP = lerp(H1 + 210, LEG + 80 + 20, eIO(u)); inV = u > 0 && u < 1 ? 5 : 0; lookIn = -1; }
    rs.push({c: 'IN', p: inP, v: inV, e: 'shock', look: lookIn});
    rs.push({c: 'ID', p: 2 * LEG + 30 - 220, v: 0, e: 'scared', look: -1});
    // baton: juggled between hands, then bouncing on the track
    if (f < EDROP) { const kk = f - EH1; const bp = lerp(H1 - 10, inFwd + 10, clamp(kk / 30)); baton = {p: bp + Math.sin(kk * 0.25) * 30, y: -90 - Math.abs(Math.sin(kk * 0.14)) * 90, rot: kk * 17}; }
    else { const kk = f - EDROP; const bp = lerp(H1 + 150, LEG + 80, eOut(clamp(kk / 50))); baton = {p: bp, y: -Math.abs(Math.sin(kk * 0.22)) * 70 * Math.exp(-kk / 30), rot: 90 + kk * 9 * Math.exp(-kk / 40), ground: true}; }
    carrier = 1;
    return {rs, carrier, baton};
  } else if (f < h2) {
    const ph = team === 'left' ? LEG + 30 : posF(team, h1);
    rs.push({c: c0, p: team === 'left' ? LEG + 100 + 120 * (1 - Math.exp(-(f - EPICK) / 30)) : coast(ph, h1), v: 0.5, e: team === 'left' ? 'sad' : 'happy', look: 1, still: true});
    rs.push({c: c1, p, v: pv, e: runE, look: 1});
    const p2 = waitCome(H2, p);
    rs.push({c: c2, p: p2, v: p2 - waitCome(H2, posF(team, f - 1)), e: p > H2 - 900 ? 'angry' : 'normal', look: p > H2 - 900 && p2 < H2 - 200 ? -1 : 1});
    baton = {p: p + RAD[team] * 0.8, y: 0, rot: -20}; carrier = 1;
  } else {
    rs.push({c: c1, p: coast(posF(team, h2), h2), v: 0.5, e: 'happy', look: 1, still: true});
    rs.push({c: c2, p, v: pv, e: runE, look: 1});
    baton = {p: p + RAD[team] * 0.8, y: 0, rot: -20}; carrier = 2;
  }
  return {rs, carrier, baton};
};

// fans in the stands: little flag balls (no humans), sparse, waving
const FANS = ['BR', 'UK', 'US', 'IN', 'ID', 'FR', 'DE', 'JP', 'AU', 'MX', 'CA', 'IT', 'KR', 'ES', 'NL', 'SE', 'CN', 'NG', 'TH', 'FI'];
const Fans: React.FC<{f: number; x0: number; x1: number; hype: number}> = ({f, x0, x1, hype}) => {
  const out: React.ReactNode[] = [];
  const step = 150;
  for (let gx = Math.floor(x0 / step) * step; gx < x1; gx += step) {
    const i = Math.round(gx / step); const rows = [400, 470];
    rows.forEach((ry, j) => {
      const hsh = hash(i * 7 + j * 131); if (hsh < 0.35) return;
      const c = FANS[Math.floor(hash(i * 3 + j) * FANS.length)];
      const jumpy = Math.max(0, Math.sin(f * (0.12 + hsh * 0.08) + i)) * (6 + hype * 16);
      out.push(<div key={i + '_' + j} style={{position: 'absolute', left: gx + hsh * 60, top: ry - jumpy + j * 6}}><FlagDot c={c} s={30 + j * 4} /></div>);
    });
  }
  return <>{out}</>;
};
// painted track furniture
const Furniture: React.FC<{x0: number; x1: number; f: number}> = ({x0, x1, f}) => {
  const els: React.ReactNode[] = [];
  const vis = (x: number, m = 400) => x > x0 - m && x < x1 + m;
  // start line + blocks
  if (vis(wx(0))) els.push(<svg key="start" style={{position: 'absolute', left: wx(0) - 60, top: 640, overflow: 'visible'}} width={120} height={440}>
    <path d="M58,8 L48,440 L64,440 L70,8 Z" fill="#fff" stroke={INK} strokeWidth={2} opacity={0.95} />
    <text x={-50} y={432} fontFamily="Lilita" fontSize={30} fill="#fff" stroke={INK} strokeWidth={1.5}>START</text>
  </svg>);
  // exchange zones (yellow boundaries + triangles)
  for (const z of [LEG, 2 * LEG]) {
    for (const [dz, col] of [[-320, '#ffd166'], [320, '#ffd166']] as [number, string][]) {
      const x = wx(z + dz); if (!vis(x)) continue;
      els.push(<svg key={z + 'b' + dz} style={{position: 'absolute', left: x - 20, top: 646, overflow: 'visible'}} width={40} height={434}><rect x={14} y={0} width={10} height={434} fill={col} stroke={INK} strokeWidth={1.5} /></svg>);
    }
    const xc = wx(z); if (vis(xc, 900)) {
      els.push(<svg key={z + 'z'} style={{position: 'absolute', left: xc - 320, top: 646, overflow: 'visible'}} width={640} height={434}>
        <rect x={0} y={0} width={640} height={434} fill="#ffd166" opacity={0.13} />
        {[60, 140, 260].map((y, i) => <path key={i} d={`M${300},${y} l40,18 l-40,18 Z`} fill="#ffd166" stroke={INK} strokeWidth={2} />)}
        <text x={320} y={420} textAnchor="middle" fontFamily="Lilita" fontSize={38} fill="#fff" stroke={INK} strokeWidth={2} opacity={0.9}>EXCHANGE ZONE</text>
      </svg>);
    }
  }
  // finish: checkered band + gantry with banner + photo-finish camera
  const xf = wx(D);
  if (vis(xf, 1200)) {
    els.push(<svg key="fin" style={{position: 'absolute', left: xf - 40, top: 520, overflow: 'visible'}} width={80} height={560}>
      {Array.from({length: 44}, (_, i) => <rect key={i} x={i % 2 ? 28 : 40} y={126 + Math.floor(i / 2) * 20} width={12} height={20} fill={(i + Math.floor(i / 2)) % 2 ? '#111' : '#fff'} />)}
    </svg>);
    els.push(<div key="gantry" style={{position: 'absolute', left: xf - 520, top: 300, width: 1040, height: 360}}>
      <svg width={1040} height={360} style={{overflow: 'visible'}}>
        <rect x={18} y={40} width={26} height={330} fill="#9aa3ad" stroke={INK} strokeWidth={4} />
        <rect x={996} y={40} width={26} height={330} fill="#9aa3ad" stroke={INK} strokeWidth={4} />
        <rect x={0} y={20} width={1040} height={86} rx={12} fill="#e63946" stroke={INK} strokeWidth={5} />
        <rect x={10} y={30} width={1020} height={14} rx={6} fill="#fff" opacity={0.25} />
        {Array.from({length: 26}, (_, i) => <rect key={i} x={i * 40} y={106} width={20} height={14} fill={i % 2 ? '#111' : '#fff'} stroke={INK} strokeWidth={1} />)}
        <text x={520} y={86} textAnchor="middle" fontFamily="Lilita" fontSize={64} fill="#fff" stroke={INK} strokeWidth={3} letterSpacing={10}>FINISH</text>
        <g transform="translate(1009,10)"><rect x={-26} y={-34} width={52} height={36} rx={6} fill="#2b2d42" stroke={INK} strokeWidth={4} /><circle cx={0} cy={-16} r={11} fill="#4fc3ff" stroke={INK} strokeWidth={3} /><circle cx={0} cy={-16} r={4} fill="#fff" opacity={Math.floor(f / 10) % 2 ? 1 : 0.4} /></g>
      </svg>
    </div>);
  }
  return <>{els}</>;
};
// the whole running world (track + fans + runners) for a given camera — used by the main shot and the picture-in-picture insets
const RunWorld: React.FC<{f: number; cam: Cam; slow?: boolean}> = ({f, cam}) => {
  const hw = W / 2 / cam.z; const x0 = cam.x - hw, x1 = cam.x + hw;
  const tiles: React.ReactNode[] = [];
  for (let i = Math.floor((x0 - 100) / TW); i * TW < x1 + 100; i++) tiles.push(<Img key={i} src={staticFile('bg/relay_pano.jpg')} style={{position: 'absolute', left: i * TW, top: 0, width: TW + 1, height: H, transform: i % 2 ? 'scaleX(-1)' : undefined}} />);
  const hype = f >= G ? 1 : 0.3;
  const runners: {y: number; el: React.ReactNode}[] = [];
  for (const team of ['crown', 'samba', 'left']) {
    const {rs, baton} = teamRunners(team, f);
    const r = RAD[team];
    rs.forEach((q, j) => {
      let foot = FOOT[team];
      if (team === 'left' && q.c === 'ID') foot += laneOff(f) * (FOOT.left - FOOT.samba) + 0;
      const X = wx(q.p); if (X < x0 - 200 || X > x1 + 200) return;
      const moving = clamp(Math.abs(q.v) / 3.2);
      const hc = hopCycle(q.c, q.p * 1.0, moving, Math.sign(q.v) || 1, 0.55 + 0.25 * moving);
      let e: Expr = speakingExpr(q.c, f, q.e);
      const ex: any = {sx: hc.sx, sy: hc.sy, rot: hc.lean * 1.4, dy: -hc.lift, acc: team === 'left' ? ['teamband'] : undefined};
      // set position (crouch) on the blocks
      if (f < G && j === 0 && f >= byId('N_08144f7494').start) { ex.sx = 1.12; ex.sy = 0.88; ex.rot = 14; e = 'angry'; }
      if (team === 'left' && q.c === 'ID' && f >= WL0 && f < WL1) e = 'scared';
      if (f > FC + 20 && j === rs.length - 1) e = team === 'crown' ? 'laugh' : team === 'samba' ? 'happy' : 'sad';
      runners.push({y: foot, el: <Char key={team + q.c} a={{c: q.c, x: X, y: foot - r * 0.92, r, e, look: q.look}} f={f} ex={ex} />});
      if (moving > 0.6 && (Math.floor(q.p / 90) % 2 === 0)) runners.push({y: foot - 1, el: <Puff key={'pf' + team + q.c} x={X - r * 0.9} y={foot - 6} k={((q.p % 180) / 180) * 30} n={4} s={0.45} col="#e9b48a" />});
    });
    if (baton) {
      const car = rs.find((q) => q.p >= baton.p - r * 2) || rs[0];
      const bx = wx(baton.p), by = (baton as any).ground ? FOOT[team] - 10 + baton.y : FOOT[team] - r * 0.7 + baton.y;
      runners.push({y: FOOT[team] + 0.5, el: <Baton key={'bt' + team} x={bx} y={by} rot={baton.rot} />});
    }
  }
  // finish tape
  const tapeBroken = f >= FC - 2;
  const xf = wx(D);
  const tape = xf > x0 - 300 && xf < x1 + 300 ? <svg key="tape" style={{position: 'absolute', left: xf - 200, top: 640, overflow: 'visible'}} width={400} height={440}>
    {!tapeBroken ? <path d={`M200,40 L200,400`} stroke="#fff" strokeWidth={6} /> : <>
      <path d={`M200,40 Q${200 - 60 * clamp((f - FC) / 40)},120 ${200 - 120 * clamp((f - FC) / 60)},${160 + 60 * clamp((f - FC) / 60)}`} stroke="#fff" strokeWidth={6} fill="none" />
      <path d={`M200,400 Q${200 - 50 * clamp((f - FC) / 40)},320 ${200 - 110 * clamp((f - FC) / 60)},${300 - 40 * clamp((f - FC) / 60)}`} stroke="#fff" strokeWidth={6} fill="none" /></>}
  </svg> : null;
  return <>
    {tiles}
    <Fans f={f} x0={x0} x1={x1} hype={hype} />
    <Furniture x0={x0} x1={x1} f={f} />
    {runners.sort((a, b) => a.y - b.y).map((a) => a.el)}
    {tape}
  </>;
};
const WorldAt: React.FC<{f: number; cam: Cam; filter?: string}> = ({f, cam, filter}) => <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', filter, transform: `translate(${W / 2 - cam.x * cam.z}px, ${H / 2 - cam.y * cam.z}px) scale(${cam.z})`}}><RunWorld f={f} cam={cam} /></div>;
// picture-in-picture broadcast inset
const Inset: React.FC<{f: number; cam: Cam; k: number; out: number; label: string; x: number; y: number}> = ({f, cam, k, out, label, x, y}) => {
  const w = 600, h = 338; const s = back(clamp(k / 14)) * clamp(out);
  if (s <= 0.01) return null;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${s})`, transformOrigin: 'center', borderRadius: 14, border: `6px solid ${INK}`, overflow: 'hidden', boxShadow: '0 10px 0 rgba(0,0,0,.3)', background: '#9fd3f0'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${w / W})`, transformOrigin: '0 0'}}><WorldAt f={f} cam={cam} /></div>
    <div style={{position: 'absolute', left: 10, top: 10, padding: '3px 12px', background: '#e63946', border: `3px solid ${INK}`, borderRadius: 8, fontFamily: 'Lilita', fontSize: 24, color: '#fff', letterSpacing: 1.5, display: 'flex', gap: 8, alignItems: 'center'}}><div style={{width: 12, height: 12, borderRadius: 6, background: '#fff', opacity: Math.floor(f / 18) % 2 ? 1 : 0.4}} />{label}</div>
  </div>;
};
// broadcast race tracker (top centre)
const Tracker: React.FC<{f: number}> = ({f}) => {
  const w = 720, x0 = 600; const u = (p: number) => clamp(p / D) * w;
  const op = f < G - 60 ? 0 : clamp((f - G + 60) / 20) * (f > EVR.reveal ? clamp((EVR.reveal + 15 - f) / 15) : 1);
  if (op <= 0) return null;
  return <div style={{position: 'absolute', left: x0, top: 26, width: w + 40, height: 70, opacity: op}}>
    <div style={{position: 'absolute', left: 20, top: 30, width: w, height: 14, borderRadius: 7, background: '#c8553d', border: `3px solid ${INK}`}} />
    {[LEG, 2 * LEG].map((z) => <div key={z} style={{position: 'absolute', left: 20 + u(z) - 14, top: 30, width: 28, height: 14, background: '#ffd166', opacity: 0.9, border: `2px solid ${INK}`}} />)}
    <div style={{position: 'absolute', left: 20 + w - 6, top: 18, width: 12, height: 38, background: 'repeating-linear-gradient(0deg,#111 0 6px,#fff 6px 12px)', border: `2px solid ${INK}`}} />
    {(['crown', 'samba', 'left'] as const).map((t, i) => { const c = TEAMS[t][Math.min(2, Math.floor(pos(t, f) / LEG))]; return <div key={t} style={{position: 'absolute', left: 20 + u(pos(t, f)) - 18, top: [-2, 8, 18][i] + (t === 'left' ? 30 : 0)}}><FlagDot c={c} s={t === 'left' ? 40 : 32} /></div>; })}
  </div>;
};
// the frozen photo-finish print (overlay, no cut)
const PhotoCard: React.FC<{f: number}> = ({f}) => {
  const r0 = EVR.reveal; const k = f - r0; if (k < 0) return null;
  const s = back(clamp(k / 16)); const out = clamp((byId('FR_11a63be35c').end + 30 - f) / 16);
  const fcam: Cam = {x: wx(D) + 10, y: 820, z: 2.6};
  const lab = (t: string, col: string, kk: number, y: number) => <div style={{position: 'absolute', right: 20, top: y, padding: '4px 14px', background: col, border: `4px solid ${INK}`, borderRadius: 10, fontFamily: 'Lilita', fontSize: 34, color: '#fff', transform: `scale(${back(clamp((k - kk) / 12))})`, transformOrigin: 'right center', whiteSpace: 'nowrap'}}>{t}</div>;
  const L = byId('N_r5'); const d = L.end - L.start;
  return <div style={{position: 'absolute', left: 330, top: 150, width: 1260, height: 700, transform: `rotate(-2deg) scale(${s * out})`, background: '#fffdf4', border: `6px solid ${INK}`, borderRadius: 8, boxShadow: '0 16px 0 rgba(0,0,0,.35)'}}>
    <div style={{position: 'absolute', left: 24, top: 22, width: 900, height: 560, overflow: 'hidden', border: `4px solid ${INK}`}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${900 / W}) translate(0px, ${(H * (560 / 506) - H) * 0}px)`, transformOrigin: '0 0'}}><WorldAt f={FC + 3} cam={fcam} filter="sepia(0.45) contrast(1.1)" /></div>
      <svg style={{position: 'absolute', left: 0, top: 0}} width={900} height={560}><line x1={452} y1={0} x2={452} y2={560} stroke="#e63946" strokeWidth={4} strokeDasharray="14 8" /></svg>
    </div>
    <div style={{position: 'absolute', left: 30, bottom: 26, fontFamily: 'Lilita', fontSize: 46, color: INK}}>PHOTO FINISH · RELAY SPRINT</div>
    {lab('1ST  CROWN', '#e9a400', d * 0.25, 40)}
    {lab('2ND  SAMBA', '#8d99ae', d * 0.5, 120)}
    {lab('3RD  LEFTOVERS', '#b5651d', d * 0.75, 200)}
    {k > d * 0.85 && <div style={{position: 'absolute', right: 40, top: 300, fontFamily: 'Lilita', fontSize: 70, color: '#e63946', transform: `rotate(-6deg) scale(${back(clamp((k - d * 0.85) / 12))})`}}>BY 1 CM!</div>}
  </div>;
};

export const buildTrack = (s: any, f: number): Built => {
  const k0 = s.start;
  const startCam: Cam = {x: wx(0) + 250, y: 760, z: 1.18};
  const camRaw = EVR.cam[clamp(f - T0, 0, EVR.cam.length - 1)] as number;
  const follow: Cam = {x: wx(camRaw) + 140, y: 800, z: 1.22};
  let cam: Cam;
  if (f < G) cam = camKeys(f, [[k0, {x: wx(0) + 300, y: 720, z: 1.08}], [k0 + 1, startCam, 260], [byId('N_08144f7494').start, {x: wx(0) + 200, y: 790, z: 1.3}, 120]]);
  else {
    const u = eIO(clamp((f - G) / 110));
    const a: Cam = {x: wx(0) + 200, y: 790, z: 1.3};
    cam = {x: lerp(a.x, follow.x, u), y: lerp(a.y, follow.y, u), z: lerp(a.z, follow.z, u)};
    // photo finish: slow push-in onto the finish line
    const fin: Cam = {x: wx(D) - 30, y: 830, z: 1.85};
    const pu = eIO(clamp((f - PS + 20) / 90));
    cam = {x: lerp(cam.x, fin.x, pu), y: lerp(cam.y, fin.y, pu), z: lerp(cam.z, fin.z, pu)};
    // ease back a little for the reveal
    const ru = eIO(clamp((f - EVR.reveal + 10) / 80));
    cam = {x: lerp(cam.x, wx(D) + 80, ru), y: lerp(cam.y, 720, ru), z: lerp(cam.z, 1.15, ru)};
  }
  cam.y = clamp(cam.y, H / 2 / cam.z, H - H / 2 / cam.z);
  const slow = f >= PS && f < EVR.reveal;
  const screen: React.ReactNode[] = [];
  screen.push(<WorldAt key="w" f={f} cam={cam} filter={slow ? 'saturate(1.15) contrast(1.05)' : undefined} />);
  // insets during the intro (broadcast cameras on the exchange zones)
  const idL = byId('ID_8fa2209d87'), jpL = byId('JP_16a41282ee'), inL = byId('IN_431849ae68');
  if (f >= idL.start - 10 && f < idL.end + 30) screen.push(<Inset key="i2" f={f} cam={{x: wx(2 * LEG) - 220, y: 840, z: 2.0}} k={f - idL.start + 10} out={(idL.end + 30 - f) / 10} label="LIVE · ZONE 2" x={1250} y={250} />);
  if (f >= jpL.start - 10 && f < inL.end + 30) screen.push(<Inset key="i1" f={f} cam={{x: wx(LEG) - 220, y: 800, z: 1.9}} k={f - jpL.start + 10} out={(inL.end + 30 - f) / 10} label="LIVE · ZONE 1" x={1250} y={250} />);
  // slow motion treatment
  if (slow) {
    const kk = f - PS;
    screen.push(<div key="vig" style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.35) 100%)', opacity: clamp(kk / 20)}} />);
    screen.push(<div key="sm" style={{position: 'absolute', right: 40, top: 150, fontFamily: 'Lilita', fontSize: 50, color: '#fff', textShadow: `0 4px 0 ${INK}`, display: 'flex', alignItems: 'center', gap: 14, opacity: clamp(kk / 10)}}><div style={{width: 26, height: 26, borderRadius: 13, background: '#ff2a2a', opacity: Math.floor(f / 20) % 2 ? 1 : 0.3}} />SLOW-MO · PHOTO FINISH</div>);
    if (f >= FC - 2 && f < FC + 6) screen.push(<div key="flash" style={{position: 'absolute', inset: 0, background: '#fff', opacity: 0.7 * (1 - (f - FC + 2) / 8)}} />);
  }
  if (f >= G && f < G + 50) screen.push(<Burst key="go" x={960} y={360} k={f - G} text="GO!" col="#06d6a0" size={120} life={50} />);
  if (f >= EDROP && f < EDROP + 70) screen.push(<Burst key="fum" x={1100} y={380} k={f - EDROP} text="FUMBLE!" col="#ff4d6d" size={80} life={70} />);
  if (f >= WL0 + 20 && f < WL0 + 110) screen.push(<Burst key="wl" x={1150} y={380} k={f - WL0 - 20} text="WRONG LANE!" col="#ffd166" size={66} life={90} />);
  screen.push(<Tracker key="tr" f={f} />);
  screen.push(<PhotoCard key="pc" f={f} />);
  const acts: Record<string, P> = {};
  for (const team of ['crown', 'samba', 'left']) for (const q of teamRunners(team, f).rs) {
    const r = RAD[team]; const X = (wx(q.p) - cam.x) * cam.z + W / 2; const Y = (FOOT[team] - r * 0.92 - cam.y) * cam.z + H / 2;
    if (X > 60 && X < W - 60) acts[q.c] = {x: X, y: Y, r: r * cam.z};
  }
  return {cam: {x: 960, y: 540, z: 1}, acts, world: null, screen: <>{screen}</>, noBubble: false, noClamp: true} as any;
};
