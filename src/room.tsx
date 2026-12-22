import React from 'react';
import {Ctx, Char, Cup, W, H, clamp, lerp, eOut, eIO, back, rnd, cue, cueFirst, exprOf, Confetti, Rain, Flag, INK, Abs, talkAmp} from './core';

export const CHAIRS = ['PT', 'PY', 'CO', 'MX', 'NL', 'AR', 'DE', 'FR'];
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

const Lights: React.FC<{f: number; y?: number; party?: number}> = ({f, y = 40, party = 0}) => <svg width={W} height={200} style={{position: 'absolute', left: 0, top: y, overflow: 'visible'}}>
  {[0, 1].map((row) => { const yy = row * 70; const pts = Array.from({length: 23}, (_, i) => { const x = -40 + i * 90; const u = (i % 11) / 11; return [x, yy + 18 + Math.sin(u * Math.PI) * 46]; });
    return <g key={row}><path d={'M' + pts.map((q) => q.join(',')).join(' L')} stroke="#3a2a1a" strokeWidth={3} fill="none" />
      {pts.map(([x, yy2], i) => { const on = 0.75 + 0.25 * Math.sin(f * (0.05 + party * 0.1) + i * 1.3 + row); const col = party ? ['#ffd23f', '#ff5a5a', '#7fd3ff', '#9dff7a'][(i + row) % 4] : '#ffd98a';
        return <g key={i}><rect x={x - 5} y={yy2 + 2} width={10} height={10} fill="#3a2a1a" /><ellipse cx={x} cy={yy2 + 24} rx={10} ry={14} fill={col} opacity={on} /><circle cx={x} cy={yy2 + 24} r={34} fill={col} opacity={0.16 * on} /></g>; })}</g>; })}
</svg>;
const Beams: React.FC = () => <svg width={W} height={70} style={{position: 'absolute', left: 0, top: 0}}><rect width={W} height={26} fill="#4a2c18" />{Array.from({length: 9}, (_, i) => <path key={i} d={`M${i * 240 - 20},0 h70 l-10,64 h-50 z`} fill="#5c3820" stroke="#2e1a0c" strokeWidth={3} />)}</svg>;
const Balloons: React.FC<{x: number; y: number; f: number; cols: string[]; ph?: number}> = ({x, y, f, cols, ph = 0}) => <svg width={300} height={520} style={{position: 'absolute', left: x - 150, top: y - 80, overflow: 'visible'}}>
  {cols.map((c, i) => { const bx = 150 + (i - (cols.length - 1) / 2) * 58 + Math.sin(f * 0.03 + i + ph) * 7; const by = 80 + (i % 2) * 46 + Math.sin(f * 0.025 + i * 2 + ph) * 6; return <g key={i}>
    <path d={`M${bx},${by + 52} q${12},60 -4,120 q-14,60 ${150 - bx},${250}`} stroke="#fff" strokeOpacity={0.7} strokeWidth={2} fill="none" />
    <path d={`M${bx},${by - 54} C${bx + 52},${by - 54} ${bx + 46},${by + 30} ${bx},${by + 52} C${bx - 46},${by + 30} ${bx - 52},${by - 54} ${bx},${by - 54} Z`} fill={c} stroke="#2a1a3a" strokeWidth={3} />
    <path d={`M${bx - 22},${by - 26} q6,-16 18,-20`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.55} fill="none" /></g>; })}
</svg>;
export const Speaker: React.FC<{x: number; y: number; f: number; beat?: number}> = ({x, y, f, beat = 0}) => {
  const k = 1 + beat * 0.08 * Math.abs(Math.sin(f * 0.21));
  return <svg width={240} height={170} style={{position: 'absolute', left: x - 40, top: y + 70, overflow: 'visible'}}>
    <path d="M60,20 Q120,-20 180,20" stroke="#2a1a3a" strokeWidth={8} fill="none" />
    <rect x={8} y={20} width={224} height={140} rx={22} fill="#d8343c" stroke="#2a1a3a" strokeWidth={5} />
    <rect x={20} y={32} width={200} height={22} rx={8} fill="#2a1a3a" opacity={0.25} />
    {[62, 178].map((cx) => <g key={cx}><circle cx={cx} cy={104} r={40 * k} fill="#2a1a3a" /><circle cx={cx} cy={104} r={24 * k} fill="#3d3550" stroke="#ffc400" strokeWidth={4} /><circle cx={cx} cy={104} r={7} fill="#ffc400" /></g>)}
    <rect x={104} y={70} width={32} height={60} rx={6} fill="#ffc400" stroke="#2a1a3a" strokeWidth={3} />
    {beat > 0 && [0, 1, 2].map((i) => { const u = ((f * 0.02 + i / 3) % 1); return <text key={i} x={200 + u * 40} y={10 - u * 90} fontSize={34} fill="#ffd23f" opacity={1 - u}>♪</text>; })}
  </svg>;
};
const Cake: React.FC<{lit: number; f: number}> = ({lit, f}) => <svg width={220} height={200} style={{position: 'absolute', left: 1080 - 110, top: TABLE_Y - 172, overflow: 'visible'}}>
  <ellipse cx={110} cy={170} rx={104} ry={16} fill="#e9e2d6" stroke="#2a1a3a" strokeWidth={3} />
  <path d="M22,100 h176 v56 q-88,22 -176,0 z" fill="#6b3a22" stroke="#2a1a3a" strokeWidth={3} />
  <path d="M22,100 q22,26 44,0 q22,26 44,0 q22,26 44,0 q22,26 44,0" fill="#ffc400" stroke="#2a1a3a" strokeWidth={3} />
  <ellipse cx={110} cy={100} rx={88} ry={16} fill="#e3262f" stroke="#2a1a3a" strokeWidth={3} />
  {Array.from({length: 8}, (_, i) => <circle key={i} cx={40 + i * 20} cy={98 + Math.sin(i) * 4} r={4} fill="#fff" />)}
  {[80, 110, 140].map((x, i) => <g key={x}>
    <rect x={x - 4} y={52} width={8} height={44} rx={3} fill={['#ffc400', '#fff', '#ffc400'][i]} stroke="#2a1a3a" strokeWidth={2} />
    {lit > 0 && <g opacity={lit}><path d={`M${x},${22 + Math.sin(f * 0.5 + i) * 2} q9,14 0,26 q-9,-12 0,-26`} fill="#ff9a2e" /><circle cx={x} cy={40} r={4} fill="#fff6c8" /><circle cx={x} cy={38} r={30} fill="#ffb84a" opacity={0.2} /></g>}
    {lit <= 0.05 && <path d={`M${x},${50} q${6},-14 0,-26 q-6,-12 2,-24`} stroke="#bbb" strokeWidth={3} fill="none" opacity={0.6} />}
  </g>)}
</svg>;
const Chair: React.FC<{c: string; x: number; op?: number; dy?: number}> = ({c, x, op = 1, dy = 0}) => <svg width={130} height={220} style={{position: 'absolute', left: x - 65, top: 378 + dy, opacity: op, overflow: 'visible'}}>
  <path d="M14,8 Q65,-12 116,8 L110,150 H20 Z" fill="#8a5530" stroke="#2e1a0c" strokeWidth={4} />
  <path d="M30,24 Q65,10 100,24 L96,60 H34 Z" fill="#a8703f" />
  <path d="M20,150 L14,210 M110,150 L116,210" stroke="#5c3820" strokeWidth={8} strokeLinecap="round" />
  <g transform="translate(65,92)"><path d="M-36,-30 H36 V8 Q36,30 0,40 Q-36,30 -36,8 Z" fill="#fff" stroke="#2e1a0c" strokeWidth={4} />
    <clipPath id={`sh${c}`}><path d="M-32,-26 H32 V8 Q32,26 0,35 Q-32,26 -32,8 Z" /></clipPath>
    <g clipPath={`url(#sh${c})`}><svg x={-46} y={-26} width={92} height={62}><Flag c={c} w={92} h={62} /></svg></g></g>
</svg>;
const Table: React.FC<{plates?: number}> = ({plates = 1}) => <svg width={W} height={280} style={{position: 'absolute', left: 0, top: TABLE_Y - 10}}>
  <path d="M540,10 H1680 L1700,44 H520 Z" fill="#7a4a26" stroke="#2e1a0c" strokeWidth={4} />
  <path d="M530,40 H1690 V176 Q1110,200 530,176 Z" fill="#fbf6ea" stroke="#2e1a0c" strokeWidth={4} />
  <path d="M530,150 Q1110,174 1690,150" stroke="#e3262f" strokeWidth={10} fill="none" />
  <path d="M530,164 Q1110,188 1690,164" stroke="#ffc400" strokeWidth={6} fill="none" />
  {Array.from({length: 24}, (_, i) => <path key={i} d={`M${548 + i * 48},62 l10,14 10,-14`} stroke="#e3262f" strokeWidth={3} fill="none" opacity={0.5} />)}
  {plates > 0 && CHAIRS.map((c, i) => { const x = chairX(i); return <g key={c}><ellipse cx={x} cy={26} rx={44} ry={11} fill="#fff" stroke="#2e1a0c" strokeWidth={3} /><ellipse cx={x} cy={26} rx={30} ry={7} fill="#2a6ab0" opacity={0.35} /><path d={`M${x - 22},${22} a22,12 0 0 1 44,0 z`} fill="#f2c14e" stroke="#8a5a1a" strokeWidth={2.5} /></g>; })}
</svg>;
const Window: React.FC<{f: number; storm?: boolean; late?: boolean}> = ({f, storm, late}) => <svg width={320} height={380} style={{position: 'absolute', left: 70, top: 150}}>
  <defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={late ? '#0b1030' : '#1b2a6a'} /><stop offset="1" stopColor={late ? '#1a2350' : '#5a4a9a'} /></linearGradient></defs>
  <path d="M20,360 V130 A140,120 0 0 1 300,130 V360 Z" fill="#f4e6cc" stroke="#2e1a0c" strokeWidth={5} />
  <path d="M40,350 V134 A120,104 0 0 1 280,134 V350 Z" fill="url(#wsky)" />
  <circle cx={210} cy={110} r={26} fill="#fff6d0" /><circle cx={222} cy={102} r={22} fill={late ? '#0b1030' : '#1b2a6a'} />
  {Array.from({length: 12}, (_, i) => <circle key={i} cx={60 + rnd(i + 3) * 200} cy={60 + rnd(i + 9) * 240} r={1.5 + rnd(i) * 1.5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f * 0.05 + i)} />)}
  {storm && Array.from({length: 26}, (_, i) => { const y = (rnd(i) * 300 + f * 18) % 320 + 40; const x = 44 + rnd(i + 4) * 230; return <line key={'r' + i} x1={x} y1={y} x2={x - 6} y2={y + 22} stroke="#9fb4ff" strokeWidth={2} opacity={0.6} />; })}
  <path d="M160,30 V350 M40,230 H280" stroke="#2e1a0c" strokeWidth={6} />
  {Array.from({length: 7}, (_, i) => <path key={'g' + i} d={`M${60 + i * 34},350 V250`} stroke="#2e1a0c" strokeWidth={4} opacity={0.8} />)}
  <rect x={10} y={352} width={300} height={22} rx={6} fill="#c96a3a" stroke="#2e1a0c" strokeWidth={4} />
  {[50, 130, 210].map((x) => <g key={x}><path d={`M${x},350 l10,-24 10,24 z`} fill="#3a8a3a" /><circle cx={x + 6} cy={326} r={8} fill="#e3262f" /><circle cx={x + 16} cy={330} r={7} fill="#ff5a7a" /></g>)}
</svg>;
const Door: React.FC<{open: number; knock: number; f: number; storm?: boolean; light?: boolean}> = ({open, knock, f, storm}) => {
  const sh = knock > 0 ? Math.sin(f * 1.6) * 4 * knock : 0;
  return <svg width={270} height={540} style={{position: 'absolute', left: 1630, top: 214, overflow: 'visible'}}>
    <path d="M0,532 V110 A125,110 0 0 1 250,110 V532 Z" fill="#f4e6cc" stroke="#2e1a0c" strokeWidth={5} />
    <clipPath id="dclip"><path d="M14,530 V114 A111,98 0 0 1 236,114 V530 Z" /></clipPath>
    <g clipPath="url(#dclip)">
      <rect x={0} y={0} width={260} height={540} fill="#0b0d22" />
      {open > 0.02 && storm && Array.from({length: 24}, (_, i) => { const y = (rnd(i) * 520 + f * 20) % 520; const x = 14 + rnd(i + 4) * 220; return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 26} stroke="#9fb4ff" strokeWidth={2} opacity={0.55} />; })}
      <g transform={`translate(${236 + sh},0) scale(${1 - open * 0.88},1) translate(-222,0)`}>
        <rect x={0} y={0} width={222} height={540} fill="#7a3e1e" stroke="#2e1a0c" strokeWidth={4} />
        {Array.from({length: 5}, (_, i) => <rect key={i} x={i * 44} y={0} width={44} height={540} fill={i % 2 ? '#84462a' : '#723a1c'} stroke="#4a2410" strokeWidth={2} />)}
        {[180, 380].map((y) => <rect key={y} x={0} y={y} width={222} height={16} fill="#3a3a44" />)}
        {Array.from({length: 10}, (_, i) => <circle key={i} cx={22 + (i % 5) * 44} cy={i < 5 ? 188 : 388} r={5} fill="#9a9aa8" />)}
        <circle cx={30} cy={300} r={14} fill="none" stroke="#3a3a44" strokeWidth={6} />
      </g>
    </g>
  </svg>;
};
const Lantern: React.FC<{x: number; f: number; on: number}> = ({x, f, on}) => <svg width={120} height={260} style={{position: 'absolute', left: x - 60, top: 0, overflow: 'visible'}}>
  <line x1={60} y1={0} x2={60} y2={120} stroke="#2e1a0c" strokeWidth={4} />
  <path d="M30,120 h60 l-10,60 h-40 z" fill="#3a2a1a" stroke="#2e1a0c" strokeWidth={3} /><path d="M38,128 h44 l-8,46 h-28 z" fill="#ffd98a" opacity={0.3 + on * 0.7} />
  <circle cx={60} cy={160} r={150} fill="#ffcf7a" opacity={on * 0.12} />
</svg>;
const Fore: React.FC<{tx: number; f: number}> = ({tx, f}) => <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', transform: `translateX(${tx * 0.35}px)`, zIndex: 35}}>
  <svg width={W + 400} height={H} style={{position: 'absolute', left: -200, top: 0, filter: 'blur(5px)'}}>
    {[[10, 1], [2310, -1]].map(([x, d], i) => <g key={i} transform={`translate(${x},${H - 20}) scale(${d},1)`}>
      <path d="M-90,0 L-70,-150 H70 L90,0 Z" fill="#b9562e" stroke="#5a2410" strokeWidth={6} /><rect x={-80} y={-170} width={160} height={30} rx={8} fill="#c96a3a" stroke="#5a2410" strokeWidth={6} />
      {Array.from({length: 7}, (_, k) => <ellipse key={k} cx={-60 + k * 20} cy={-200 - (k % 3) * 40 + Math.sin(f * 0.03 + k) * 4} rx={34} ry={60} fill={k % 2 ? '#2f7a3a' : '#3a9a46'} transform={`rotate(${-30 + k * 10} ${-60 + k * 20} ${-200})`} />)}
      {Array.from({length: 4}, (_, k) => <circle key={'f' + k} cx={-40 + k * 26} cy={-250 - (k % 2) * 30} r={16} fill="#e3262f" />)}
    </g>)}
  </svg>
</div>;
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
  const dir = ctx.shot.i % 2 ? 1 : -1; const du = lf / Math.max(1, ctx.dur);
  let cam = camT(cs[0] * 1.06, cs[1] + dir * (du - 0.5) * 90, cs[2] + Math.sin(du * Math.PI) * -12);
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
  if (dc && p.door && p.guest === 'AR') open = eOut((f - ctx.shot.s - 20) / 40);
  const leave = cue(ctx, 'leave');
  const kn = cue(ctx, 'knock'); const knock = kn ? ((f - kn.at > 10 && f - kn.at < 70) ? (Math.floor((f - kn.at - 10) / 20) % 1 === 0 && ((f - kn.at - 10) % 20) < 8 ? 1 : 0) : 0) : 0;
  const storm = tod === 'late' || p.guest === 'AR';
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
  const late = tod === 'late';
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
    let gx = 1765, gy = 720, gr = 120, gop = 1, ge = exprOf(ctx, gc, gc === 'AR' ? 'sad' : 'normal'), glook = -1;
    const gin = cue(ctx, 'guestIn');
    if (p.guestIn || gin) { const u = p.guestIn ? 1 : eIO((f - gin!.at) / 60); gx = lerp(1765, 1640, u); gy = lerp(720, 850, u); gr = lerp(120, 130, u); }
    if (gc === 'PT' && !dc && p.cam === 'door') gop = 0;
    if (gc === 'PT' && dc && p.cam === 'door') { gop = clamp((f - dc.at - 30) / 15); const u = eIO((f - dc.at - 70) / 60); gx = lerp(1765, 1650, u); gy = lerp(720, 845, u); gr = lerp(120, 130, u); }
    if (gc === 'AR' && p.cam === 'door') { const u = eIO((f - ctx.shot.s - 40) / 60); gx = lerp(1765, 1660, u); gy = lerp(720, 840, u); gop = clamp((f - ctx.shot.s - 20) / 15); }
    const almost = cue(ctx, 'almostSit'); let gsy = 1;
    if (almost && !leave) { const k = (f - almost.at) / (almost.end - almost.at); gsy = 1 - Math.sin(clamp(k) * Math.PI) * 0.12; gx -= Math.sin(clamp(k) * Math.PI) * 40; }
    if (leave) { const u = eIO((f - leave.at) / 40); gx = lerp(1640, 1790, u); gy = lerp(850, 720, u); gop = 1 - clamp((f - leave.at - 50) / 15); }
    if (p.cam === 'hug') { gx = 1570; gy = 830; gr = 145; if (hug) { const u = eIO((f - hug.at - 20) / 40); gx = lerp(1570, 1530, u); } }
    if (p.cam === 'two') { gx = 1300; gy = 860; gr = 145; glook = -1; }
    const wetL = gc === 'AR' || gc === 'PT' ? (p.cam === 'two' ? 0 : 1) : 0;
    if (gop > 0.01) chars.push({c: gc, x: gx, y: gy + (dance ? -Math.abs(Math.sin((f - dance.at) * 0.16 + 1.5)) * 40 : 0), r: gr, e: ge, look: glook, opacity: gop, wet: wetL, sy: gsy, z: 9});
  }
  if (p.others) for (const o of p.others) chars.push({c: o, x: 1080, y: 860, r: 130, e: exprOf(ctx, o, 'happy'), look: 1, z: 8});
  // crowd
  const crowdOrder = ['PY', 'NL', 'MX', 'FR', 'DE', 'CO', 'AR', 'PT'];
  const front: Record<string, [number, number]> = {CO: [110, 935], MX: [330, 870], PY: [540, 925], PT: [745, 900], AR: [1180, 900], NL: [1390, 925], FR: [1600, 870], DE: [1815, 935]};
  const seated: any[] = [];
  if (p.crowd) {
    const ea = cue(ctx, 'enterAll');
    crowdOrder.forEach((c, i) => {
      const ci = CHAIRS.indexOf(c); const [fx, fy] = front[c];
      let x = fx, y = fy, r = 98, op = 1;
      if (ea && !seatedAll && !seatedCue) { const u = eIO((f - ea.at - i * 14) / 50); x = lerp(1765, fx, u); y = lerp(720, fy, u); op = clamp((f - ea.at - i * 14) / 10); if (c === 'PT' || c === 'AR') { x = fx; y = fy; op = 1; } }
      if (seatedAll || seatedCue) {
        const u = seatedAll ? 1 : eIO((f - seatedCue.at - i * 6) / 50);
        if (u >= 1) { seated.push({c, x: chairX(ci), y: 468, r: 70, e: lift ? 'laugh' : exprOf(ctx, c, 'happy'), look: 0}); return; }
        x = lerp(fx, chairX(ci), u); y = lerp(fy, 468, u); r = lerp(98, 70, u);
      }
      chars.push({c, x, y, r, e: exprOf(ctx, c, 'happy'), look: x < esX ? 1 : -1, opacity: op, z: 7, wet: c === 'AR' && !seatedAll ? 0.6 : 0});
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
      {/* wall: warm plaster + azulejo band + terracotta floor */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs><radialGradient id="wallg" cx="0.55" cy="0.35" r="0.8"><stop offset="0" stopColor={late ? '#9a7a68' : '#f3d2a2'} /><stop offset="1" stopColor={late ? '#4a3a44' : '#c98e5e'} /></radialGradient>
          <pattern id="azul" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#f6f1e6" /><path d="M30,4 L56,30 L30,56 L4,30 Z" fill="#2a6ab0" /><circle cx="30" cy="30" r="9" fill="#ffc400" /><circle cx="30" cy="30" r="4" fill="#e3262f" /><path d="M0,0 h60 v60 h-60 z" fill="none" stroke="#c9b89a" strokeWidth="2" /></pattern>
          <pattern id="terra" width="120" height="60" patternUnits="userSpaceOnUse"><rect width="120" height="60" fill="#b8643a" /><rect x="2" y="2" width="56" height="56" fill="#c4703f" /><rect x="62" y="2" width="56" height="56" fill="#a85a32" /></pattern></defs>
        <rect width={W} height={745} fill="url(#wallg)" />
        {Array.from({length: 60}, (_, i) => <ellipse key={i} cx={rnd(i + 70) * W} cy={60 + rnd(i + 80) * 480} rx={30 + rnd(i) * 60} ry={8 + rnd(i + 2) * 12} fill="#fff" opacity={0.06} />)}
        <rect y={560} width={W} height={185} fill="url(#azul)" opacity={late ? 0.6 : 1} />
        <rect y={552} width={W} height={12} fill="#7a4a26" />
        <rect y={745} width={W} height={H - 745} fill="url(#terra)" />
        <rect y={745} width={W} height={H - 745} fill="#000" opacity={late ? 0.35 : 0.08} />
      </svg>
      <Beams />
      <Window f={f} storm={storm} late={late} />
      <Door open={open} knock={knock} f={f} storm={storm} />
      <Lights f={f} y={70} party={party2 ? 1 : 0} />
      <div style={{position: 'absolute', left: 760, top: 150, width: 640, height: 150, transform: `rotate(${-1.5 + Math.sin(f * 0.02) * 0.6}deg)`, transformOrigin: '50% 0'}}>
        <svg width={640} height={170} style={{position: 'absolute', left: 0, top: -60, overflow: 'visible'}}><path d="M120,60 L320,0 L520,60" stroke="#5a3a22" strokeWidth={4} fill="none" /><circle cx={320} cy={0} r={8} fill="#5a3a22" /></svg>
        <div style={{width: 640, height: 150, background: '#24352c', border: '12px solid #8a5530', borderRadius: 10, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 0 rgba(0,0,0,.25)'}}>
          <div style={{fontFamily: 'Caveat', fontWeight: 700, fontSize: 36, color: '#ffd23f', lineHeight: '34px'}}>★ ¡Por fin! ★</div>
          <div style={{fontFamily: 'Luckiest', fontSize: 54, color: '#fdfaf0', letterSpacing: 2, lineHeight: '58px'}}>CAMPEONES DEL MUNDO</div></div>
      </div>
      <Lantern x={560} f={f} on={late ? (lightsOff ? 0.1 : 0.5) : 1} />
      <Lantern x={1500} f={f} on={late ? (lightsOff ? 0.1 : 0.5) : 1} />
      <Balloons x={500} y={260} f={f} cols={['#e3262f', '#ffc400', '#e3262f']} />
      <Balloons x={1580} y={240} f={f} cols={['#ffc400', '#e3262f', '#ffc400']} ph={2} />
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
    <Fore tx={cam.tx + Math.sin(f * 0.004) * 40} f={f} />
    {party2 && <Confetti f={f} n={60} />}
    {dance && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at ${50 + 30 * Math.sin(f * 0.05)}% 40%, rgba(255,80,160,.22), transparent 45%), radial-gradient(circle at ${50 - 30 * Math.sin(f * 0.04)}% 50%, rgba(80,200,255,.2), transparent 45%)`, mixBlendMode: 'screen'}} />}
    {dark > 0 && <div style={{position: 'absolute', inset: 0, background: `rgba(10,14,40,${dark})`}} />}
    {late && <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(140,170,255,.0) 10%, rgba(160,190,255,.16) 22%, rgba(140,170,255,0) 34%)', mixBlendMode: 'screen'}} />}
    <div style={{position: 'absolute', inset: 0, background: party2 ? 'radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(60,20,0,.35) 100%)' : late ? 'radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,10,40,.55) 100%)' : 'radial-gradient(ellipse at 50% 40%, rgba(255,200,120,.08), transparent 45%, rgba(40,10,0,.4) 100%)'}} />
    {(tod === 'late' && !lightsOff) && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 55% 75%, rgba(255,200,120,.12), transparent 50%)'}} />}
  </div>;
};
