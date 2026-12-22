import React from 'react';
import {Ctx, Char, Cup, W, H, clamp, lerp, eOut, eIO, back, rnd, cue, cueFirst, exprOf, Confetti, Rain, Flag, INK, Abs, talkAmp} from './core';

export const CHAIRS = ['PT', 'PY', 'UK', 'CH', 'NL', 'IT', 'DE', 'FR'];
export const chairX = (i: number) => (i < 4 ? 610 + i * 112 : 1214 + (i - 4) * 112);
const TABLE_Y = 545;

// camera: point (cx,cy) to centre at scale s, clamped so the frame is always covered
export const camT = (s: number, cx: number, cy: number) => {
  let tx = W / 2 - cx * s, ty = H / 2 - cy * s;
  tx = Math.min(0, Math.max(W - W * s, tx)); ty = Math.min(0, Math.max(H - H * s, ty));
  return {tx, ty, s};
};
export const Cam: React.FC<{c: {tx: number; ty: number; s: number}; children: React.ReactNode}> = ({c, children}) => <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${c.tx}px,${c.ty}px) scale(${c.s})`}}>{children}</div>;
const CAMS: Record<string, [number, number, number]> = {wide: [1.0, 960, 540], door: [1.42, 1500, 650], left: [1.3, 760, 640], floor: [1.22, 1000, 700], hug: [1.5, 1460, 690], two: [1.12, 1150, 620], crowd: [1.0, 960, 540], toast: [1.04, 960, 560], chairs: [1.28, 1100, 520]};

const Bunting: React.FC<{f: number; y?: number}> = ({f, y = 18}) => <svg width={W} height={120} style={{position: 'absolute', left: 0, top: y}}>
  <path d={`M0,10 Q${W / 4},50 ${W / 2},12 Q${(3 * W) / 4},50 ${W},10`} stroke="#3b2a4a" strokeWidth={3} fill="none" />
  {Array.from({length: 30}, (_, i) => { const x = 20 + i * 64; const u = (x % (W / 2)) / (W / 2); const yy = 10 + Math.sin(u * Math.PI) * 30; const sw = Math.sin(f * 0.04 + i) * 3; return <path key={i} d={`M${x - 22},${yy} L${x + 22},${yy} L${x + sw},${yy + 46} Z`} fill={i % 2 ? '#ffc400' : '#c60b1e'} stroke="#3b2a4a" strokeWidth={2} />; })}
</svg>;
const Balloons: React.FC<{x: number; y: number; f: number; cols: string[]; ph?: number}> = ({x, y, f, cols, ph = 0}) => <svg width={300} height={520} style={{position: 'absolute', left: x - 150, top: y - 80, overflow: 'visible'}}>
  {cols.map((c, i) => { const bx = 150 + (i - (cols.length - 1) / 2) * 62 + Math.sin(f * 0.03 + i + ph) * 6; const by = 70 + (i % 2) * 40 + Math.sin(f * 0.025 + i * 2 + ph) * 5; return <g key={i}>
    <path d={`M${bx},${by + 50} Q${bx + 10},${by + 200} ${150},${420}`} stroke="#ddd" strokeWidth={2} fill="none" />
    <ellipse cx={bx} cy={by} rx={40} ry={50} fill={c} stroke="#3b2a4a" strokeWidth={3} />
    <ellipse cx={bx - 13} cy={by - 18} rx={9} ry={14} fill="#fff" opacity={0.5} />
    <path d={`M${bx - 6},${by + 52} h12 l-6,-8 z`} fill={c} stroke="#3b2a4a" strokeWidth={2} /></g>; })}
</svg>;
export const Speaker: React.FC<{x: number; y: number; f: number; beat?: number}> = ({x, y, f, beat = 0}) => {
  const k = 1 + beat * 0.06 * Math.abs(Math.sin(f * 0.21));
  return <svg width={150} height={240} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <rect x={5} y={5} width={140} height={230} rx={14} fill="#2f6b3a" stroke="#1b2a1d" strokeWidth={5} />
    <circle cx={75} cy={65} r={34 * k} fill="#1c2b1f" stroke="#c9b24a" strokeWidth={5} /><circle cx={75} cy={65} r={12} fill="#555" />
    <circle cx={75} cy={160} r={46 * k} fill="#1c2b1f" stroke="#c9b24a" strokeWidth={6} /><circle cx={75} cy={160} r={16} fill="#555" />
  </svg>;
};
const Cake: React.FC<{lit: number; f: number}> = ({lit, f}) => <svg width={220} height={200} style={{position: 'absolute', left: 1080 - 110, top: TABLE_Y - 170, overflow: 'visible'}}>
  <ellipse cx={110} cy={168} rx={100} ry={14} fill="#e8e8ef" stroke="#3b2a4a" strokeWidth={3} />
  <rect x={25} y={100} width={170} height={64} rx={10} fill="#fff4f4" stroke="#3b2a4a" strokeWidth={3} />
  <path d="M25,118 q21,18 42,0 q21,18 42,0 q21,18 43,0 q21,18 42,0" fill="none" stroke="#c60b1e" strokeWidth={8} />
  <rect x={55} y={58} width={110} height={46} rx={8} fill="#ffd54a" stroke="#3b2a4a" strokeWidth={3} />
  <rect x={55} y={74} width={110} height={10} fill="#c60b1e" />
  {[80, 110, 140].map((x, i) => <g key={x}>
    <rect x={x - 4} y={28} width={8} height={30} fill={i === 1 ? '#c60b1e' : '#4a90e2'} stroke="#3b2a4a" strokeWidth={2} />
    {lit > 0 && <g opacity={lit}><ellipse cx={x} cy={18 + Math.sin(f * 0.4 + i) * 1.5} rx={7 + Math.sin(f * 0.6 + i) * 1.2} ry={12} fill="#ffb02e" /><ellipse cx={x} cy={21} rx={3.5} ry={6} fill="#fff6c8" /><circle cx={x} cy={18} r={26} fill="#ffcf6b" opacity={0.18} /></g>}
    {lit <= 0.05 && <path d={`M${x},${26} q${6},-14 0,-26 q-6,-12 2,-24`} stroke="#bbb" strokeWidth={3} fill="none" opacity={0.6} />}
  </g>)}
</svg>;
const Chair: React.FC<{c: string; x: number; op?: number; dy?: number}> = ({c, x, op = 1, dy = 0}) => <svg width={120} height={200} style={{position: 'absolute', left: x - 60, top: 388 + dy, opacity: op, overflow: 'visible'}}>
  <rect x={6} y={0} width={108} height={96} rx={10} fill="#5a3a22" stroke="#2b1a0e" strokeWidth={4} />
  <svg x={14} y={9} width={92} height={62}><Flag c={c} w={92} h={62} /></svg>
  <rect x={14} y={9} width={92} height={62} fill="none" stroke="#2b1a0e" strokeWidth={3} />
  <rect x={14} y={76} width={6} height={110} fill="#4a2e18" /><rect x={100} y={76} width={6} height={110} fill="#4a2e18" />
</svg>;
const Table: React.FC<{plates?: number}> = ({plates = 1}) => <svg width={W} height={260} style={{position: 'absolute', left: 0, top: TABLE_Y - 10}}>
  <rect x={560} y={10} width={1100} height={34} rx={6} fill="#fbfbff" stroke="#3b2a4a" strokeWidth={4} />
  {Array.from({length: 22}, (_, i) => <rect key={i} x={560 + i * 50} y={44} width={50} height={150} fill={i % 2 ? '#ffc400' : '#c60b1e'} />)}
  <rect x={560} y={44} width={1100} height={150} fill="none" stroke="#3b2a4a" strokeWidth={4} />
  <rect x={560} y={180} width={1100} height={14} fill="#000" opacity={0.12} />
  {plates > 0 && CHAIRS.map((c, i) => { const x = chairX(i); return <g key={c}><ellipse cx={x} cy={22} rx={42} ry={10} fill="#fff" stroke="#3b2a4a" strokeWidth={3} /><path d={`M${x - 24},${20} a24,14 0 0 1 48,0 z`} fill="#f2c14e" stroke="#8a5a1a" strokeWidth={2.5} /><path d={`M${x - 24},${20} h48`} stroke="#c9902a" strokeWidth={3} /></g>; })}
</svg>;
const Window: React.FC<{f: number; storm?: boolean}> = ({f, storm}) => <svg width={300} height={320} style={{position: 'absolute', left: 60, top: 140}}>
  <rect x={6} y={6} width={280} height={290} fill="#121640" stroke="#f3efe6" strokeWidth={12} />
  {Array.from({length: 14}, (_, i) => <circle key={i} cx={20 + rnd(i + 3) * 250} cy={20 + rnd(i + 9) * 260} r={1.5 + rnd(i) * 1.5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f * 0.05 + i)} />)}
  {storm && Array.from({length: 26}, (_, i) => { const y = (rnd(i) * 300 + f * 18) % 300; const x = rnd(i + 4) * 280; return <line key={'r' + i} x1={x} y1={y} x2={x - 6} y2={y + 22} stroke="#9fb4ff" strokeWidth={2} opacity={0.6} />; })}
  <rect x={140} y={6} width={10} height={290} fill="#f3efe6" /><rect x={6} y={145} width={280} height={10} fill="#f3efe6" />
  <rect x={-6} y={296} width={304} height={18} rx={4} fill="#f3efe6" />
</svg>;
const Door: React.FC<{open: number; knock: number; f: number; storm?: boolean; light?: boolean}> = ({open, knock, f, storm, light}) => {
  const sh = knock > 0 ? Math.sin(f * 1.6) * 4 * knock : 0;
  return <svg width={260} height={520} style={{position: 'absolute', left: 1640, top: 236, overflow: 'visible'}}>
    <rect x={0} y={0} width={240} height={510} fill="#2a1a12" stroke="#f3efe6" strokeWidth={12} />
    {open > 0.02 && <g>
      <rect x={6} y={6} width={228} height={498} fill={light ? '#2b3060' : '#0b0d22'} />
      {storm && Array.from({length: 24}, (_, i) => { const y = (rnd(i) * 500 + f * 20) % 500; const x = 10 + rnd(i + 4) * 220; return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 26} stroke="#9fb4ff" strokeWidth={2} opacity={0.55} />; })}
    </g>}
    <g transform={`translate(${234 + sh},6) scale(${1 - open * 0.86},1) translate(-228,0)`}>
      <rect x={0} y={0} width={228} height={498} fill="#8a4a2a" stroke="#3b1e10" strokeWidth={5} />
      <rect x={28} y={34} width={172} height={170} rx={6} fill="none" stroke="#5a2e18" strokeWidth={6} />
      <rect x={28} y={250} width={172} height={210} rx={6} fill="none" stroke="#5a2e18" strokeWidth={6} />
      <circle cx={30} cy={270} r={12} fill="#f4c542" stroke="#3b1e10" strokeWidth={3} />
    </g>
  </svg>;
};
export const PhoneBuzz: React.FC<{x: number; y: number; f: number; t0: number}> = ({x, y, f, t0}) => {
  const k = f - t0; if (k < 0 || k > 90) return null;
  const a = clamp(k / 8) * clamp((90 - k) / 10);
  return <div style={{position: 'absolute', left: x + Math.sin(k * 2.2) * 6, top: y, opacity: a, zIndex: 20}}>
    <svg width={90} height={150} style={{overflow: 'visible'}}><rect x={4} y={4} width={80} height={140} rx={14} fill="#7b5cff" stroke={INK} strokeWidth={5} /><rect x={14} y={18} width={60} height={104} rx={6} fill="#fff" /><text x={44} y={86} fontFamily="Lilita" fontSize={44} textAnchor="middle" fill="#7b5cff">?</text>
      {[0, 1].map((i) => <path key={i} d={`M${100 + i * 14},${40} q${12},${34} 0,${68}`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.7} />)}</svg>
  </div>;
};
const Hearts: React.FC<{f: number; x: number; y: number; t0: number}> = ({f, x, y, t0}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, zIndex: 22, pointerEvents: 'none'}}>
  {Array.from({length: 10}, (_, i) => { const k = f - t0 - i * 9; if (k < 0) return null; const u = (k % 110) / 110; const hx = x + (rnd(i) - 0.5) * 260 + Math.sin(k * 0.08 + i) * 16; const hy = y - u * 300; const s = 1 + rnd(i + 3) * 0.8; return <path key={i} transform={`translate(${hx},${hy}) scale(${s})`} d="M0,6 C-14,-8 -26,6 0,24 C26,6 14,-8 0,6 Z" fill="#ff4d6d" stroke="#7a1030" strokeWidth={2} opacity={1 - u} />; })}
</svg>;

// ---------------------------------------------------------------- the party room
export const Room: React.FC<{ctx: Ctx}> = ({ctx}) => {
  const {f, lf, p} = ctx;
  const tod = p.tod || 'night';
  // camera
  let cs = CAMS[p.cam || 'wide'];
  const pan = cue(ctx, 'pan');
  let cam = camT(cs[0] * (1 + lf * 0.000025), cs[1], cs[2]);
  if (pan) { const u = eIO((f - pan.at) / 70); const c2 = CAMS[pan.v]; cam = camT(lerp(cs[0], c2[0], u), lerp(cs[1], c2[1], u), lerp(cs[2], c2[2], u)); }
  const walk = cue(ctx, 'walk');
  if (walk && p.cam === 'wide') { const u = eIO((f - walk.at) / 120); const c2 = CAMS.door; cam = camT(lerp(cs[0], c2[0], u), lerp(cs[1], c2[1], u), lerp(cs[2], c2[2], u)); }
  // candles
  let lit = p.candles ? 1 : 0;
  const blow = cue(ctx, 'blow'); if (blow) lit = 1 - clamp((f - blow.at - 30) / 10);
  const relight = cue(ctx, 'relight'); if (relight) lit = clamp((f - relight.at - 20) / 15);
  // door
  const dc = cue(ctx, 'door');
  let open = p.door ? 1 : 0; if (dc && !p.door) open = eOut((f - dc.at - (p.cam === 'wide' ? 150 : 30)) / 25);
  if (dc && p.door && p.guest === 'IT') open = eOut((f - ctx.shot.s - 20) / 40);
  const leave = cue(ctx, 'leave');
  const kn = cue(ctx, 'knock'); const knock = kn ? ((f - kn.at > 10 && f - kn.at < 70) ? (Math.floor((f - kn.at - 10) / 20) % 1 === 0 && ((f - kn.at - 10) % 20) < 8 ? 1 : 0) : 0) : 0;
  const storm = tod === 'late' || p.guest === 'IT';
  // chairs present
  const stack = cue(ctx, 'stack');
  const chairOp = (c: string) => {
    if (!stack) return (p.removed || []).includes(c) ? 0 : 1;
    const k = f - stack.at; const d = stack.end - stack.at;
    if (c === 'FR') return 1 - clamp((k - d * 0.12) / 20);
    if (c === 'DE') return 1 - clamp((k - d * 0.4) / 20);
    return 1;
  };
  const lightsOff = cue(ctx, 'lightsOff');
  let dark = tod === 'late' ? 0.38 : 0; if (p.dark) dark = 0.5;
  if (lightsOff) dark = lerp(0.38, 0.78, (f - lightsOff.at - 60) / 30);
  const party = tod === 'party2';
  // ---------------- characters
  const chars: any[] = [];
  const seatedCue = cue(ctx, 'seated');
  const seatedAll = p.seated || false;
  const lift = cue(ctx, 'lift');
  const hop = (c: string) => { const h = ctx.lines.filter((l) => l.spk === c && l.o.hop && l.s <= f).pop(); return h ? f - h.s : -1; };
  const eES = exprOf(ctx, 'ES', tod === 'late' ? 'sad' : 'normal');
  let esX = 1200, esY = 835, esR = 150, esLook = 0, esRot = 0;
  if (p.cam === 'door') { esX = 1330; esY = 840; esR = 135; esLook = 1; }
  if (p.cam === 'left') { esX = 760; esY = 860; }
  if (p.cam === 'floor') { esX = 1000; esY = 860; esR = 150; }
  if (p.cam === 'hug') { esX = 1360; esY = 830; esR = 150; esLook = 1; }
  if (p.cam === 'two') { esX = 1020; esY = 860; esR = 150; esLook = 1; }
  if (p.cam === 'crowd' || p.cam === 'toast') { esX = 960; esY = 880; esR = 145; }
  if (walk) { const u = eIO((f - walk.at) / 150); esX = lerp(esX, 1460, u); esLook = u > 0.05 ? 1 : esLook; }
  if (p.cam === 'door' && p.guest === 'PT' && dc) { const u = eIO((f - dc.at) / 45); esX = lerp(1220, 1340, u); }
  if (p.cam === 'door' && p.guest === 'PT' && !dc) { esX = 1250; esY = 870; }
  const point = cue(ctx, 'point'); if (point) esLook = Math.sin((f - point.at) * 0.04) > 0 ? -1 : 0.4;
  const reh = cue(ctx, 'rehearse'); if (reh) { esRot = Math.sin((f - reh.at) * 0.12) * 10; }
  const lookChair = cue(ctx, 'lookChair'); if (lookChair) esLook = -1;
  let esCup: any = 'r';
  if (p.cam === 'door') esCup = 'l';
  const hug = cue(ctx, 'hug');
  if (hug) { const u = eIO((f - hug.at - 20) / 40); esX = lerp(esX, 1420, u); }
  const hugcup = cue(ctx, 'hugcup');
  const dance = cue(ctx, 'dance');
  let danceY = 0; if (dance) danceY = -Math.abs(Math.sin((f - dance.at) * 0.16)) * 40;
  if (lightsOff) { const u = eIO((f - lightsOff.at - 30) / 60); esCup = u > 0.5 ? null : esCup; }
  let liftY = 0; if (lift) { liftY = 0; esCup = 'up'; }
  const esZ = 10;
  if (!p.noES) chars.push({c: 'ES', x: esX, y: esY + danceY, r: esR, e: hugcup ? 'cry' : eES, look: esLook, rot: esRot, cup: esCup, hop: hop('ES'), z: esZ});
  // cup left on the floor after lights off
  const cupOnFloor = lightsOff && f - lightsOff.at > 60;
  // guest
  const gq = cueFirst(ctx, 'guest'); const gc = p.guest || (gq ? gq.v : null);
  if (gc) {
    let gx = 1765, gy = 720, gr = 120, gop = 1, ge = exprOf(ctx, gc, gc === 'IT' ? 'sad' : 'normal'), glook = -1;
    const gin = cue(ctx, 'guestIn');
    if (p.guestIn || gin) { const u = p.guestIn ? 1 : eIO((f - gin!.at) / 60); gx = lerp(1765, 1640, u); gy = lerp(720, 850, u); gr = lerp(120, 130, u); }
    if (gc === 'PT' && !dc && p.cam === 'door') gop = 0;
    if (gc === 'PT' && dc && p.cam === 'door') { gop = clamp((f - dc.at - 30) / 15); const u = eIO((f - dc.at - 70) / 60); gx = lerp(1765, 1650, u); gy = lerp(720, 845, u); gr = lerp(120, 130, u); }
    if (gc === 'IT' && p.cam === 'door') { const u = eIO((f - ctx.shot.s - 40) / 60); gx = lerp(1765, 1660, u); gy = lerp(720, 840, u); gop = clamp((f - ctx.shot.s - 20) / 15); }
    const almost = cue(ctx, 'almostSit'); let gsy = 1;
    if (almost && !leave) { const k = (f - almost.at) / (almost.end - almost.at); gsy = 1 - Math.sin(clamp(k) * Math.PI) * 0.12; gx -= Math.sin(clamp(k) * Math.PI) * 40; }
    if (leave) { const u = eIO((f - leave.at) / 40); gx = lerp(1640, 1790, u); gy = lerp(850, 720, u); gop = 1 - clamp((f - leave.at - 50) / 15); }
    if (p.cam === 'hug') { gx = 1570; gy = 830; gr = 145; if (hug) { const u = eIO((f - hug.at - 20) / 40); gx = lerp(1570, 1530, u); } }
    if (p.cam === 'two') { gx = 1300; gy = 860; gr = 145; glook = -1; }
    const wetL = gc === 'IT' || gc === 'PT' ? (p.cam === 'two' ? 0 : 1) : 0;
    if (gop > 0.01) chars.push({c: gc, x: gx, y: gy + (dance ? -Math.abs(Math.sin((f - dance.at) * 0.16 + 1.5)) * 40 : 0), r: gr, e: ge, look: glook, opacity: gop, wet: wetL, sy: gsy, z: 9});
  }
  if (p.others) for (const o of p.others) chars.push({c: o, x: 1080, y: 860, r: 130, e: exprOf(ctx, o, 'happy'), look: 1, z: 8});
  // crowd
  const crowdOrder = ['PY', 'NL', 'UK', 'FR', 'DE', 'CH', 'IT', 'PT'];
  const front: Record<string, [number, number]> = {CH: [110, 935], UK: [330, 870], PY: [540, 925], PT: [745, 900], IT: [1180, 900], NL: [1390, 925], FR: [1600, 870], DE: [1815, 935]};
  const seated: any[] = [];
  if (p.crowd) {
    const ea = cue(ctx, 'enterAll');
    crowdOrder.forEach((c, i) => {
      const ci = CHAIRS.indexOf(c); const [fx, fy] = front[c];
      let x = fx, y = fy, r = 98, op = 1;
      if (ea && !seatedAll && !seatedCue) { const u = eIO((f - ea.at - i * 14) / 50); x = lerp(1765, fx, u); y = lerp(720, fy, u); op = clamp((f - ea.at - i * 14) / 10); if (c === 'PT' || c === 'IT') { x = fx; y = fy; op = 1; } }
      if (seatedAll || seatedCue) {
        const u = seatedAll ? 1 : eIO((f - seatedCue.at - i * 6) / 50);
        if (u >= 1) { seated.push({c, x: chairX(ci), y: 468, r: 70, e: lift ? 'laugh' : exprOf(ctx, c, 'happy'), look: 0}); return; }
        x = lerp(fx, chairX(ci), u); y = lerp(fy, 468, u); r = lerp(98, 70, u);
      }
      chars.push({c, x, y, r, e: exprOf(ctx, c, 'happy'), look: x < esX ? 1 : -1, opacity: op, z: 7, wet: c === 'IT' && !seatedAll ? 0.6 : 0});
    });
  }
  // lift: PT joins ES front
  if (lift) {
    const pt = seated.findIndex((s) => s.c === 'PT');
    if (pt >= 0) seated.splice(pt, 1);
    chars.push({c: 'PT', x: 1150, y: 880, r: 135, e: 'laugh', look: -1, z: 9});
    const ei = chars.findIndex((c) => c.c === 'ES'); if (ei >= 0) chars[ei].x = 830;
  }
  const party2 = party || p.crowd;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#000'}}>
    <Cam c={cam}>
      {/* wall */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect width={W} height={745} fill="#6b4a7e" />
        {Array.from({length: 40}, (_, i) => <rect key={i} x={i * 50} y={0} width={24} height={745} fill="#7a5690" />)}
        <rect y={700} width={W} height={45} fill="#4e3560" />
        <rect y={745} width={W} height={H - 745} fill="#8a5a36" />
        {Array.from({length: 8}, (_, i) => <rect key={i} y={760 + i * 44} width={W} height={3} fill="#6e4426" />)}
        {Array.from({length: 30}, (_, i) => <rect key={'v' + i} x={(i * 173) % W} y={760 + (i % 8) * 44} width={3} height={44} fill="#6e4426" />)}
      </svg>
      <Window f={f} storm={storm} />
      <Door open={open} knock={knock} f={f} storm={storm} />
      <Bunting f={f} />
      <div style={{position: 'absolute', left: 700, top: 70, width: 760, height: 100, background: '#fff', border: '6px solid #3b2a4a', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Lilita', fontSize: 64, color: '#c60b1e', letterSpacing: 1}}>¡SOMOS CAMPEONES!</div>
      <Balloons x={560} y={130} f={f} cols={['#c60b1e', '#ffc400', '#ffffff']} />
      <Balloons x={1560} y={120} f={f} cols={['#ffc400', '#c60b1e', '#ffffff']} ph={2} />
      <Speaker x={400} y={505} f={f} beat={dance || party2 ? 1 : 0} />
      {CHAIRS.map((c, i) => <Chair key={c} c={c} x={chairX(i)} op={chairOp(c)} />)}
      {seated.map((s) => <Char key={s.c} {...s} f={f + s.c.charCodeAt(0) * 7} />)}
      <Cake lit={lit} f={f} />
      <Table />
      {cupOnFloor && <div style={{position: 'absolute', left: 1120, top: 860, opacity: clamp((f - lightsOff.at - 60) / 10)}}><Cup h={150} /></div>}
      {chars.sort((a, b) => (a.z || 0) - (b.z || 0)).map((s) => <Char key={s.c} {...s} f={f} />)}
      {hug && <Hearts f={f} x={1480} y={700} t0={hug.at + 50} />}
      {(cue(ctx, 'buzz')) && <PhoneBuzz x={esX + (p.cam === 'door' ? -260 : 170)} y={esY - 300} f={f} t0={cue(ctx, 'buzz').at} />}
    </Cam>
    {party2 && <Confetti f={f} n={60} />}
    {dance && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at ${50 + 30 * Math.sin(f * 0.05)}% 40%, rgba(255,80,160,.22), transparent 45%), radial-gradient(circle at ${50 - 30 * Math.sin(f * 0.04)}% 50%, rgba(80,200,255,.2), transparent 45%)`, mixBlendMode: 'screen'}} />}
    {dark > 0 && <div style={{position: 'absolute', inset: 0, background: `rgba(8,6,30,${dark})`}} />}
    {(tod === 'late' && !lightsOff) && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 55% 75%, rgba(255,200,120,.12), transparent 50%)'}} />}
  </div>;
};
