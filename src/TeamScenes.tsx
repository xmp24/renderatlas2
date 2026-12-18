// Nation Games: story scenes (hook, title, stadium, picking teams, bench, event boards, locker room, real-fact cards, podium, question)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, FlagDot, INK} from './TeamChars';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, LINES, Line, Char, Bubble, HEROES, ACC, LEFT_BAND, amp, NAME} from './TeamCore';
import {Shot, toScreen, camAt, World, curLine, sceneLines, Stadium, Crowd, CrowdDefs, SpeedLines, HLines, Confetti, Flash, Jumbo, Plate, Grade, HUDBoard} from './TeamWorld';
import {CFG} from './TeamCore';
import {Talk, exprOf, Pos} from './TeamSports';

const LINEUP: string[] = TL.lineup;
const CROWN: string[] = TL.crown;   // captain first
const SAMBA: string[] = TL.samba;
const HCOL: Record<string, string> = {US: '#3C3B6E', IN: '#FF9933', ID: '#E70011'};
// motion personality for heroes (used for hops/entrances): USA big bouncy, India steady sway, Indonesia quick zippy
const ENT: Record<string, {d: number; h: number}> = {US: {d: 20, h: 140}, IN: {d: 30, h: 50}, ID: {d: 12, h: 90}};
const hopArc = (a: {x: number; y: number}, b: {x: number; y: number}, u: number, h: number) => ({x: lerp(a.x, b.x, eIO(u)), y: lerp(a.y, b.y, eIO(u)) - h * 4 * u * (1 - u)});

// big pop word (screen space)
export const Word: React.FC<{f: number; t0: number; text: string; x?: number; y?: number; size?: number; col?: string; rot?: number; out?: number}> = ({f, t0, text, x = W / 2, y = 200, size = 110, col = '#ffd166', rot = -4, out = 1e9}) => {
  const k = f - t0; if (k < 0 || f > out) return null;
  const o = clamp((out - f) / 8);
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back(k / 12)}) rotate(${rot + Math.sin(k * 0.15) * 1.5}deg)`, opacity: o, fontFamily: 'Lilita', fontSize: size, color: col, WebkitTextStroke: `5px ${INK}`, textShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap', pointerEvents: 'none'}}>{text}</div>;
};
const Stamp: React.FC<{f: number; t0: number; x: number; y: number; text: string; col?: string; size?: number}> = ({f, t0, x, y, text, col = '#e63946', size = 64}) => {
  const k = f - t0; if (k < 0) return null;
  const s = k < 8 ? lerp(2.4, 1, eOut(k / 8)) : 1;
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-12deg) scale(${s})`, opacity: clamp(k / 4), padding: '6px 22px', border: `7px solid ${col}`, borderRadius: 14, fontFamily: 'Lilita', fontSize: size, color: col, letterSpacing: 3, background: 'rgba(255,255,255,.82)', whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(0,0,0,.3)'}}>{text}</div>;
};
// grass field under a stadium (world coords)
const Field: React.FC<{w: number; h: number; fy: number; tod?: string; col?: [string, string]}> = ({w, h, fy, tod = 'day', col}) => {
  const dark = tod === 'night' || tod === 'lonely';
  const c = col || (dark ? ['#2d5a3a', '#264f33'] : ['#4caf50', '#43a047']);
  h = h + 500;
  if (CFG.plate) return null;
  return <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
    <rect x={0} y={fy} width={w} height={h - fy} fill={c[0]} />
    {Array.from({length: Math.ceil(w / 160)}, (_, i) => i % 2 ? <path key={i} d={`M${i * 160},${fy} L${i * 160 + 160},${fy} L${i * 160 + 160 + (i * 160 + 80 - w / 2) * 0.35},${h} L${i * 160 + (i * 160 - 80 - w / 2) * 0.35},${h} Z`} fill={c[1]} /> : null)}
    <path d={`M0,${fy + 120} H${w}`} stroke="#fff" strokeWidth={6} opacity={0.6} />
    <ellipse cx={w / 2} cy={fy + 330} rx={360} ry={90} fill="none" stroke="#fff" strokeWidth={6} opacity={0.5} />
    {tod === 'lonely' && <rect x={0} y={fy} width={w} height={h - fy} fill="#0a1020" opacity={0.35} />}
  </svg>;
};
const Rain: React.FC<{f: number; n?: number}> = ({f, n = 120}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
  {Array.from({length: n}, (_, i) => { const sp = 22 + hash(i) * 14; const x = (hash(i * 3) * (W + 300) + f * 4) % (W + 300) - 150; const y = (hash(i * 7) * (H + 200) + f * sp) % (H + 200) - 100; return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke="#cfe3ff" strokeWidth={2} opacity={0.35} />; })}
</svg>;

// ================================================================ HOOK: "Nobody picked X" (spotlights)
export const HookScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const ls = sceneLines(s);
  const cur = curLine(s, f);
  const who = cur ? cur.o.who : 'US';
  const tOf = (c: string) => { const l = ls.find((q) => q.o.who === c); return l ? l.start : 1e9; };
  const tAll = tOf('ALL');
  const order = ['US', 'IN', 'ID'];
  const z = 1 + 0.08 * eIO(k / Math.max(1, s.end - s.start));
  return <AbsoluteFill style={{overflow: 'hidden', background: '#070a18'}}>
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, filter: 'saturate(.85)'}}>
      {CFG.plate ? <Plate set="stadium_night_finale" f={f} dim={0.5} blur={2} /> : <><div style={{position: 'absolute', inset: 0, opacity: 0.55}}><Stadium f={f} w={W} h={H} fy={760} tod="night" excite={0.05} rows={8} seed={4} crowdR={15} /></div>
      <svg width={W} height={H} style={{position: 'absolute'}}><rect y={760} width={W} height={H - 760} fill="#1d3a28" /><rect width={W} height={H} fill="#050814" opacity={0.45} /></svg></>}
    </div>
    {order.map((c, i) => {
      const t0 = tOf(c); if (f < t0) return null;
      const u = eOut((f - t0) / ENT[c].d);
      const solo = f < tAll && who === c;
      const tx = f < tAll ? (solo ? W / 2 : 380 + i * 580) : 560 + i * 400;
      const ty = f < tAll ? (solo ? 640 : 820) : 700;
      const r = f < tAll ? (solo ? 170 : 90) : 130;
      const ua = f >= tAll ? eOut((f - tAll) / 22) : 0;
      const x = lerp(lerp(W / 2, tx, solo ? 1 : eOut((f - t0 - 30) / 20)), 560 + i * 400, ua);
      const y = lerp(lerp(-300, ty, u), 700, ua) - (f >= tAll ? Math.abs(Math.sin((f - tAll) * (0.12 + i * 0.05))) * 40 : 0);
      const rr = lerp(r, 130, ua);
      const e: Expr = f >= tAll ? 'laugh' : solo ? 'sad' : 'cry';
      return <React.Fragment key={c}>
        <div style={{position: 'absolute', left: x - 330, top: -200, width: 660, height: y + rr + 260, background: `linear-gradient(180deg, rgba(255,250,220,0) 0%, rgba(255,250,220,${solo ? 0.22 : 0.08}) 100%)`, clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)'}} />
        <Char a={{c, x, y, r: rr, e, look: f >= tAll ? (i - 1) * -0.8 : 0, lookY: solo ? 0.3 : 0.5}} f={f} ex={{acc: f >= tAll ? [LEFT_BAND] : []}} />
        {f < tAll && <Stamp f={f} t0={t0 + 18} x={x} y={y - rr - 40} text="NOT PICKED" size={solo ? 60 : 34} />}
      </React.Fragment>;
    })}
    {f >= tAll && <><Flash f={f} t0={tAll} d={12} col="#ff7a1a" /><Word f={f} t0={tAll + 20} text="THEY PICKED EACH OTHER" y={230} size={96} col="#ff9a3c" /></>}
  </AbsoluteFill>;
};

// ================================================================ TITLE CARD
export const TitleCard: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(135deg,#ff7a1a,#c1121f)'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>{Array.from({length: 18}, (_, i) => <path key={i} d={`M960,540 L${960 + Math.cos(i / 18 * 6.283 + k * 0.01) * 1600},${540 + Math.sin(i / 18 * 6.283 + k * 0.01) * 1600} L${960 + Math.cos((i + 0.5) / 18 * 6.283 + k * 0.01) * 1600},${540 + Math.sin((i + 0.5) / 18 * 6.283 + k * 0.01) * 1600} Z`} fill="#fff" opacity={0.08} />)}</svg>
    <HLines f={f} s={0.7} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', transform: `scale(${back(k / 12)})`}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 62, color: '#fff', letterSpacing: 8, textShadow: `0 4px 0 ${INK}`}}>NOBODY PICKED THEM...</div>
      <div style={{fontFamily: 'Lilita', fontSize: 150, lineHeight: 1.0, color: '#ffd166', WebkitTextStroke: `6px ${INK}`, textShadow: `0 12px 0 ${INK}`, transform: `scale(${back((k - 18) / 12)})`}}>THE LEFTOVERS</div>
    </div>
    {HEROES.map((c, i) => <Char key={c} a={{c, x: 560 + i * 400, y: lerp(1400, 800, eOut((k - 6 - i * 5) / ENT[c].d)), r: 135, e: 'proud', look: (1 - i) * 0.5, lookY: -0.3}} f={f + i * 17} ex={{acc: [LEFT_BAND]}} />)}
  </AbsoluteFill>;
};

// ================================================================ STADIUM intro
export const StadiumScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 640, z: 0.82}, crowd: {x: 900, y: 420, z: 1.55}, board: {x: 1200, y: 330, z: 1.35}};
  const cam = camAt(s, f, shots, 'wide');
  const sbl = sceneLines(s).filter((l) => l.o.sb && l.start <= f).pop();
  const all = ['FR', 'JP', 'DE', 'AU', 'MX', 'CA', 'IT', 'KR', 'ES', 'UK', 'BR', 'US', 'IN', 'ID'];
  return <AbsoluteFill style={{overflow: 'hidden', background: '#43a047'}}>
    {CFG.plate && <Plate set="stadium_wide" c={cam} base={shots.wide} f={f} />}
    <World c={cam} w={2400} h={1400}>
      <Stadium f={f} w={2400} h={1400} fy={760} excite={0.8} wave={1} rows={9} seed={3} crowdR={16}
        board={<Jumbo x={1200} y={330} w={620} h={220} f={f} text={sbl ? sbl.o.sb : (s.p.title || 'NATION GAMES')} sub={sbl ? 'LIVE' : 'WORLD SPORTS DAY'} t0={sbl ? sbl.start : s.start} />} />
      <Field w={2400} h={1400} fy={760} />
      {all.map((c, i) => {
        const bx = 250 + i * 145, ph = hash(i * 9) * 6;
        const x = bx + Math.sin(f * (0.012 + hash(i) * 0.02) + ph) * 60;
        return <Char key={c} a={{c, x, y: 1000 + (i % 3) * 40, r: 52, e: HEROES.includes(c) ? 'happy' : 'normal', look: Math.sin(f * 0.02 + ph)}} f={f + i * 11} />;
      })}
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>{Array.from({length: 7}, (_, i) => { const u = ((k * 0.004 + i / 7) % 1); return <g key={i} transform={`translate(${300 + i * 300},${200 - u * 240})`} opacity={1 - u}><circle r={8} fill="#ffd166" /></g>; })}</svg>
    </World>
    {CFG.plate && <HUDBoard bh={220}><Jumbo x={1200} y={330} w={620} h={220} f={f} text={sbl ? sbl.o.sb : (s.p.title || 'NATION GAMES')} sub={sbl ? 'LIVE' : 'WORLD SPORTS DAY'} t0={sbl ? sbl.start : s.start} /></HUDBoard>}
    <Flash f={f} t0={s.start + 2} d={10} />
  </AbsoluteFill>;
};

// ================================================================ PICKING TEAMS
const pickTimes = (s: any) => {
  const t: Record<string, number> = {};
  for (const l of sceneLines(s)) {
    if (l.o.pick) t[l.o.pick] = l.start + 10;
    if (l.o.picks) { const cs = (l.o.picks as string).split(','); cs.forEach((c, j) => { t[c] = l.start + Math.round((l.end - l.start) * (j / cs.length)) + 4; }); }
  }
  return t;
};
export const PickScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const PT = pickTimes(s);
  const lThree = sceneLines(s).find((l) => l.o.cam === 'three');
  const tThree = lThree ? lThree.start : 1e9;
  const slotOf = (c: string) => {
    const crown = CROWN.slice(1).filter((q) => PT[q] !== undefined).sort((a, b) => PT[a] - PT[b]);
    const samba = SAMBA.slice(1).filter((q) => PT[q] !== undefined).sort((a, b) => PT[a] - PT[b]);
    const ci = crown.indexOf(c), si = samba.indexOf(c);
    if (ci >= 0) return {x: 230 + (ci % 3) * 120 + (ci > 2 ? 60 : 0), y: 900 + Math.floor(ci / 3) * 110};
    if (si >= 0) return {x: 2170 - (si % 3) * 120 - (si > 2 ? 60 : 0), y: 900 + Math.floor(si / 3) * 110};
    return null;
  };
  const pos: Record<string, Pos> = {};
  pos.UK = {x: 330 + Math.sin(f * 0.02) * 6, y: 760 + 40, r: 74};
  pos.BR = {x: 2070 + Math.sin(f * 0.07) * 18, y: 800, r: 74};
  LINEUP.forEach((c, i) => {
    let p = {x: 600 + i * 110, y: 1030};
    if (HEROES.includes(c) && f >= tThree) p = hopArc(p, {x: 1000 + (i - 9) * 200, y: 1040}, clamp((f - tThree) / ENT[c].d), 40);
    const sl = slotOf(c); const t0 = PT[c];
    if (sl && t0 !== undefined && f >= t0) p = hopArc(p, sl, clamp((f - t0) / 26), 160);
    pos[c] = {...p, r: HEROES.includes(c) && f >= tThree ? 74 : 56};
  });
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 760, z: 0.8}, caps: {x: 1200, y: 820, z: 0.82}, line: {x: 1200, y: 920, z: 1.1}, three: {x: 1200, y: 920, z: 1.55}};
  const dyn = (name: string, l: Line | null): Shot | null => {
    if (!l) return null;
    if (name === 'cap' || name === 'spk') { const p = pos[l.spk]; if (p) return {x: clamp(p.x + (p.x < 1200 ? 260 : -260), 700, 1700), y: Math.min(p.y - 60, 1000), z: 1.45}; }
    return null;
  };
  const cam = camAt(s, f, shots, 'wide', dyn);
  const cur = curLine(s, f);
  const rej = cur && cur.o.rej ? cur.o.rej : null;
  const all = Object.keys(pos);
  const baseE = (c: string): Expr => {
    if (HEROES.includes(c)) { if (f >= tThree) return rej === c ? 'sad' : 'normal'; return 'happy'; }
    if (PT[c] !== undefined && f >= PT[c] && f < PT[c] + 60) return 'laugh';
    return 'normal';
  };
  return <AbsoluteFill style={{overflow: 'hidden', background: '#43a047'}}>
    {CFG.plate && <Plate set="team_pick_line" c={cam} base={shots.wide} f={f} />}
    <World c={cam} w={2400} h={1400}>
      <Stadium f={f} w={2400} h={1400} fy={760} excite={0.45} rows={9} seed={5} crowdR={16}
        board={<Jumbo x={1200} y={330} w={620} h={220} f={f} text="PICKING TEAMS" sub={`CROWN ${CROWN.filter((q) => q === 'UK' || (PT[q] !== undefined && f >= PT[q])).length} · SAMBA ${SAMBA.filter((q) => q === 'BR' || (PT[q] !== undefined && f >= PT[q])).length}`} t0={s.start} />} />
      <Field w={2400} h={1400} fy={760} />
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <defs><radialGradient id="tzc"><stop offset="0" stopColor="#4d7dff" stopOpacity="0.55" /><stop offset="1" stopColor="#4d7dff" stopOpacity="0" /></radialGradient>
          <radialGradient id="tzs"><stop offset="0" stopColor="#3ddc84" stopOpacity="0.55" /><stop offset="1" stopColor="#3ddc84" stopOpacity="0" /></radialGradient></defs>
        <ellipse cx={350} cy={1080} rx={330} ry={120} fill="url(#tzc)" /><ellipse cx={350} cy={1080} rx={300} ry={100} fill="none" stroke="#9db8ff" strokeWidth={4} opacity={0.6} />
        <ellipse cx={2050} cy={1080} rx={330} ry={120} fill="url(#tzs)" /><ellipse cx={2050} cy={1080} rx={300} ry={100} fill="none" stroke="#a8f5c8" strokeWidth={4} opacity={0.6} />
        {(() => { const q = toScreen({x: 350, y: 1240}, cam); return q.x - 175 * cam.z > 12 && q.x + 175 * cam.z < W - 12 && q.y < H - 8; })() && <text x={350} y={1240} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke">TEAM CROWN</text>}
        {(() => { const q = toScreen({x: 2050, y: 1240}, cam); return q.x - 175 * cam.z > 12 && q.x + 175 * cam.z < W - 12 && q.y < H - 8; })() && <text x={2050} y={1240} textAnchor="middle" fontFamily="Lilita" fontSize={52} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke">TEAM SAMBA</text>}
      </svg>
      {all.sort((a, b) => pos[a].y - pos[b].y).map((c, i) => {
        const p = pos[c]; const sh = rej === c ? Math.sin(f * 1.3) * 4 : 0;
        return <Char key={c} a={{c, x: p.x + sh, y: p.y, r: p.r, e: exprOf(s, f, c, baseE(c)), look: cur && pos[cur.spk] ? clamp((pos[cur.spk].x - p.x) / 300, -1, 1) : 0}} f={f + i * 7} ex={{acc: HEROES.includes(c) ? [] : ACC[c]}} />;
      })}
    </World>
    {CFG.plate && <HUDBoard bh={220}><Jumbo x={1200} y={330} w={620} h={220} f={f} text="PICKING TEAMS" sub={`CROWN ${CROWN.filter((q) => q === 'UK' || (PT[q] !== undefined && f >= PT[q])).length} · SAMBA ${SAMBA.filter((q) => q === 'BR' || (PT[q] !== undefined && f >= PT[q])).length}`} t0={s.start} /></HUDBoard>}
    {rej && cur && (() => { const q = toScreen({x: pos[rej].x, y: pos[rej].y - pos[rej].r * 1.9}, cam); return <Stamp f={f} t0={cur.start + 20} x={q.x} y={clamp(q.y, 120, H - 100)} text="REJECTED" size={46} />; })()}
    {Object.entries(PT).map(([c, t]) => f >= t && f < t + 40 ? (() => { const q = toScreen({x: pos[c].x, y: pos[c].y - 90}, cam); return <div key={c} style={{position: 'absolute', left: q.x, top: q.y - (f - t) * 2, transform: `translate(-50%,-50%) scale(${back((f - t) / 10)})`, opacity: clamp((t + 40 - f) / 10), fontFamily: 'Lilita', fontSize: 44, color: '#ffd166', WebkitTextStroke: `3px ${INK}`}}>PICKED!</div>; })() : null)}
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ BENCH (lonely / up / night)
export const BenchScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const tod = s.p.tod || 'lonely';
  const ls = sceneLines(s);
  const joinT: Record<string, number> = {};
  for (const l of LINES) if (l.o.join && l.start <= s.end) joinT[l.o.join] = l.start + 30;
  const pos: Record<string, Pos> = {US: {x: 1000, y: 1010, r: 92}, IN: {x: 1200, y: 1016, r: 92}, ID: {x: 1400, y: 1008, r: 92}};
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 760, z: 0.86}, three: {x: 1200, y: 900, z: 1.45}, two: {x: 1100, y: 920, z: 1.75}, two2: {x: 1300, y: 920, z: 1.75}, board: {x: 1200, y: 360, z: 1.35}, close: {x: 1400, y: 900, z: 2.0}};
  const dyn = (name: string, l: Line | null): Shot | null => { if (name === 'spk' && l && pos[l.spk]) return {x: pos[l.spk].x, y: 900, z: 1.95}; return null; };
  const cam = camAt(s, f, shots, 'wide', dyn);
  const sbl = ls.filter((l) => l.o.sb && l.start <= f).pop();
  const lonely = tod === 'lonely';
  const base: Expr = lonely ? 'sad' : tod === 'night' ? 'calm' : 'happy';
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1a2236'}}>
    {CFG.plate && <Plate set="bench_sideline" c={cam} base={shots.wide} f={f} dim={lonely ? 0.3 : tod === 'night' ? 0.2 : 0} tint={tod === 'up' ? 'rgba(255,170,80,.55)' : lonely ? 'rgba(40,70,140,.5)' : undefined} />}
    <World c={cam} w={2400} h={1400}>
      <Stadium f={f} w={2400} h={1400} fy={760} tod={tod} excite={lonely ? 0 : tod === 'up' ? 0.5 : 0.15} rows={9} seed={8} crowdR={16} empty={lonely}
        board={<Jumbo x={1200} y={330} w={620} h={220} f={f} text={sbl ? sbl.o.sb : lonely ? 'TEAMS FULL' : tod === 'night' ? 'FINAL TOMORROW' : 'NEW TEAM?'} sub={sbl ? 'TEAM NAME' : lonely ? 'CROWN 5 · SAMBA 6' : ''} t0={sbl ? sbl.start : s.start} col={sbl ? '#ff9a3c' : '#ffb703'} />} />
      <Field w={2400} h={1400} fy={760} tod={tod === 'up' ? 'day' : tod} />
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={760} y={1040} width={880} height={34} rx={10} fill="#a86b3c" stroke={INK} strokeWidth={6} />
        <rect x={760} y={960} width={880} height={26} rx={10} fill="#b97a48" stroke={INK} strokeWidth={6} />
        {[800, 1600].map((x) => <rect key={x} x={x - 12} y={1070} width={24} height={80} fill="#6b4226" stroke={INK} strokeWidth={5} />)}
        <text x={1200} y={1210} textAnchor="middle" fontFamily="Lilita" fontSize={44} fill="#fff" opacity={0.5}>SUBSTITUTES</text>
      </svg>
      {HEROES.map((c, i) => {
        const p = pos[c]; const jt = joinT[c];
        const joined = jt !== undefined && f >= jt;
        const jump = jt !== undefined && f >= jt && f < jt + 30 ? Math.sin(((f - jt) / 30) * Math.PI) * ENT[c].h : 0;
        return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, joined && !lonely ? 'happy' : base), look: c === 'US' ? 0.7 : c === 'ID' ? -0.7 : Math.sin(f * 0.03), lookY: lonely ? 0.5 : 0}} f={f + i * 13} ex={{dy: -jump, acc: joined || !lonely ? [LEFT_BAND] : [], still: lonely && amp(c, f) < 0.05 && !jump}} />;
      })}
    </World>
    {CFG.plate && <HUDBoard bh={220}><Jumbo x={1200} y={330} w={620} h={220} f={f} text={sbl ? sbl.o.sb : lonely ? 'TEAMS FULL' : tod === 'night' ? 'FINAL TOMORROW' : 'NEW TEAM?'} sub={sbl ? 'TEAM NAME' : lonely ? 'CROWN 5 · SAMBA 6' : ''} t0={sbl ? sbl.start : s.start} col={sbl ? '#ff9a3c' : '#ffb703'} /></HUDBoard>}
    {lonely && <Rain f={f} />}
    {lonely && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 70%, rgba(0,0,0,0) 35%, rgba(5,8,20,.55) 100%)'}} />}
    {Object.entries(joinT).map(([c, t]) => f >= t && f < t + 50 ? <React.Fragment key={c}><Flash f={f} t0={t} d={10} col="#ff9a3c" /><Word f={f} t0={t} text={`+ ${NAME[c].toUpperCase()}`} y={200} size={80} col="#ff9a3c" out={t + 50} /></React.Fragment> : null)}
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ EVENT BOARD (between events)
export const BoardScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const ev = s.p.ev, fin = !!s.p.final;
  const rival = ev === 2 ? ['BR', 'AU', 'JP'] : ['UK', 'FR', 'DE'];
  const rcol = ev === 2 ? '#138a3d' : '#1d3c8f';
  const wins = ev === 1 ? [0, 0] : ev === 2 ? [0, 1] : ev === 3 ? [1, 1] : [2, 1];
  return <AbsoluteFill style={{overflow: 'hidden', background: fin ? 'radial-gradient(ellipse at 50% 40%, #5a1a8a, #12062a)' : `radial-gradient(ellipse at 50% 40%, ${['#e8590c', '#0f7fc0', '#2a8a4a', '#7a1fa0'][ev - 1]}, #0b0f24)`}}>
    {CFG.plate && <Plate set={fin ? 'dodgeball_arena' : ['relay_track', 'beach_volley', 'tug_of_war', 'dodgeball_arena'][ev - 1]} f={f} blur={7} dim={0.5} zoom={1 + 0.08 * eOut(k / 200)} tint={fin ? 'rgba(120,40,200,.5)' : undefined} />}
    <svg width={W} height={H} style={{position: 'absolute'}}>{Array.from({length: 24}, (_, i) => { const a = i / 24 * 6.283 + k * 0.006; return <path key={i} d={`M960,500 L${960 + Math.cos(a) * 1700},${500 + Math.sin(a) * 1700} L${960 + Math.cos(a + 0.12) * 1700},${500 + Math.sin(a + 0.12) * 1700} Z`} fill="#fff" opacity={0.06} />; })}</svg>
    <HLines f={f} s={0.6} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', transform: `translateX(${(1 - eOut(k / 14)) * -1400}px)`}}>
      <div style={{display: 'inline-block', padding: '8px 40px', background: '#ffb703', transform: 'skewX(-10deg)', fontFamily: 'Lilita', fontSize: 64, color: INK, letterSpacing: 4}}>{fin ? 'EVENT 4 · THE FINAL' : `EVENT ${ev} / 4`}</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', transform: `scale(${back((k - 8) / 14)})`, fontFamily: 'Lilita', fontSize: 150, color: '#fff', WebkitTextStroke: `6px ${INK}`, textShadow: `0 12px 0 ${INK}`}}>{fin ? 'DODGEBALL' : s.p.label}</div>
    {fin && <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', transform: `scale(${back((k - 24) / 14)})`, fontFamily: 'Lilita', fontSize: 58, color: '#ffd166', WebkitTextStroke: `3px ${INK}`}}>×2 POINTS · FOR THE GOLDEN TROPHY 🏆</div>}
    {/* teams face off */}
    {HEROES.map((c, i) => <Char key={c} a={{c, x: lerp(-200, 240 + i * 190, eOut((k - 6 - i * 4) / ENT[c].d)), y: 860 - (i === 1 ? 30 : 0), r: 95, e: fin ? 'angry' : ev === 1 ? 'proud' : 'angry', look: 1}} f={f + i * 9} ex={{acc: [LEFT_BAND]}} />)}
    {rival.map((c, i) => <Char key={c} a={{c, x: lerp(W + 200, W - 240 - i * 190, eOut((k - 6 - i * 4) / 22)), y: 860 - (i === 1 ? 30 : 0), r: 95, e: 'smug', look: -1}} f={f + i * 5} />)}
    <div style={{position: 'absolute', left: W / 2, top: 800, transform: `translate(-50%,-50%) scale(${back((k - 20) / 12)}) rotate(${Math.sin(k * 0.2) * 4}deg)`, fontFamily: 'Lilita', fontSize: 130, color: '#ff5a5f', WebkitTextStroke: `5px ${INK}`, textShadow: `0 10px 0 ${INK}`}}>VS</div>
    {/* standings */}
    <div style={{position: 'absolute', left: W / 2, top: 975, transform: `translate(-50%,0) translateY(${(1 - eOut((k - 16) / 14)) * 200}px)`, display: 'flex', gap: 30, padding: '10px 30px', background: 'rgba(8,12,30,.9)', borderRadius: 16, border: '3px solid #ffb703', fontFamily: 'Lilita', fontSize: 38, color: '#fff'}}>
      <span style={{color: '#ff9a3c'}}>LEFTOVERS {wins[0]}</span><span>·</span><span style={{color: '#8fb0ff'}}>CROWN {wins[1]}</span>
    </div>
    <div style={{position: 'absolute', left: 0, top: 60, bottom: 0, width: 16, background: '#ff7a1a'}} /><div style={{position: 'absolute', right: 0, top: 60, bottom: 0, width: 16, background: rcol}} />
  </AbsoluteFill>;
};

// ================================================================ LOCKER ROOM argument
export const LockerScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const pos: Record<string, Pos> = {US: {x: 760, y: 900, r: 110}, IN: {x: 1200, y: 880, r: 110}, ID: {x: 1640, y: 905, r: 110}};
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 700, z: 0.9}, two: {x: 1420, y: 800, z: 1.35}};
  const dyn = (name: string, l: Line | null): Shot | null => { if (name === 'spk' && l && pos[l.spk]) return {x: lerp(1200, pos[l.spk].x, 0.75), y: 780, z: 1.5}; return null; };
  const cur = curLine(s, f);
  const angry = cur && cur.spk !== 'N' && /angry|furious/.test(cur.o.expr || '');
  const cam = camAt(s, f, shots, 'wide', dyn, angry ? 3 : 0);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2b3448'}}>
    {CFG.plate && <Plate set="locker_room" c={cam} base={shots.wide} f={f} />}
    <World c={cam} w={2400} h={1400}>
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        {!CFG.plate && <><rect width={2400} height={1400} fill="#3d4a66" />
        {Array.from({length: 14}, (_, i) => <g key={i} transform={`translate(${120 + i * 160},180)`}>
          <rect width={150} height={640} rx={8} fill={['#2f6db5', '#2a5f9e'][i % 2]} stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3, 4, 5].map((j) => <rect key={j} x={40} y={40 + j * 14} width={70} height={6} rx={3} fill="#1b2f55" />)}
          <rect x={110} y={300} width={14} height={60} rx={6} fill="#c9d1e0" stroke={INK} strokeWidth={3} />
          {i === 5 && <g transform="translate(20,180)"><FlagDotSvg c="US" /></g>}
          {i === 7 && <g transform="translate(20,180)"><FlagDotSvg c="IN" /></g>}
          {i === 9 && <g transform="translate(20,180)"><FlagDotSvg c="ID" /></g>}
        </g>)}
        <rect y={820} width={2400} height={580} fill="#b9c2cf" />
        {Array.from({length: 30}, (_, i) => <line key={i} x1={i * 90} y1={820} x2={i * 90 - 300} y2={1400} stroke="#9aa4b4" strokeWidth={3} />)}</>}
        <rect x={300} y={1010} width={1800} height={30} rx={10} fill="#a86b3c" stroke={INK} strokeWidth={6} />
        <g transform="translate(1980,760)"><circle r={60} fill="#fff" stroke={INK} strokeWidth={6} /><line x1={0} y1={0} x2={Math.cos(f * 0.02) * 40} y2={Math.sin(f * 0.02) * 40} stroke={INK} strokeWidth={6} /><line x1={0} y1={0} x2={Math.cos(f * 0.0017) * 28} y2={Math.sin(f * 0.0017) * 28} stroke={INK} strokeWidth={8} /></g>
        <g transform="translate(220,880)"><rect x={-60} y={-40} width={120} height={80} rx={10} fill="#f4f4f4" stroke={INK} strokeWidth={5} /><text y={14} textAnchor="middle" fontFamily="Lilita" fontSize={30} fill="#c1121f">3RD</text></g>
      </svg>
      {HEROES.map((c, i) => {
        const p = pos[c]; const mad = exprOf(s, f, c, 'angry');
        const isT = cur && cur.spk === c;
        const lean = isT ? (c === 'US' ? 40 : c === 'ID' ? -40 : 0) : 0;
        return <React.Fragment key={c}>
          <Char a={{c, x: p.x + lean, y: p.y, r: p.r, e: mad, look: c === 'US' ? 1 : c === 'ID' ? -1 : (Math.sin(f * 0.05) > 0 ? 1 : -1)}} f={f + i * 19} ex={{acc: [LEFT_BAND], dx: isT && /angry|furious/.test(mad) ? Math.sin(f * 1.1) * 4 : 0}} />
          {isT && /angry|furious/.test(mad) && <svg width={300} height={200} style={{position: 'absolute', left: p.x - 150, top: p.y - p.r - 220}}>{[0, 1, 2].map((j) => { const u = ((f * 0.03 + j / 3) % 1); return <circle key={j} cx={150 + (j - 1) * 60 + Math.sin(f * 0.2 + j) * 10} cy={200 - u * 180} r={18 + u * 30} fill="#fff" opacity={(1 - u) * 0.7} />; })}</svg>}
        </React.Fragment>;
      })}
    </World>
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};
const FlagDotSvg: React.FC<{c: string}> = ({c}) => <circle cx={55} cy={40} r={36} fill={HCOL[c] || '#999'} stroke={INK} strokeWidth={4} />;

// ================================================================ REAL FACT cut-aways
const PAPER = '#f4ead2', INK2 = '#3b2f24';
const CutFrame: React.FC<{k: number; label: string; year: string; src: string; children: any}> = ({k, label, year, src, children}) => <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
  <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 40}, (_, i) => <circle key={i} cx={hash(i * 13) * W} cy={hash(i * 7) * H} r={40 + hash(i) * 120} fill="#e6d6b4" opacity={0.25} />)}</svg>
  {children}
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 96, background: 'rgba(59,47,36,.94)', transform: `translateY(${(1 - eOut(k / 18)) * -100}px)`, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 22}}>
    <div style={{padding: '6px 16px', borderRadius: 10, background: '#2a9d5c', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#fff', letterSpacing: 1.5, transform: `scale(${back((k - 8) / 12)})`}}>✔ REAL FACT</div>
    <div style={{display: 'flex', flexDirection: 'column'}}>
      <div style={{fontFamily: 'Lilita', fontSize: 38, color: '#f6e7c1', letterSpacing: 2, lineHeight: 1.05}}>{label}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 20, color: '#cdbb93'}}>{src}</div>
    </div>
    <div style={{marginLeft: 'auto', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: '#ffd166', letterSpacing: 2}}>{year}</div>
  </div>
  <AbsoluteFill style={{boxShadow: 'inset 0 0 200px rgba(90,60,20,.35)'}} />
</AbsoluteFill>;
const Peek: React.FC<{c: string; f: number; k: number; x?: number; e?: Expr}> = ({c, f, k, x = 1700, e = 'proud'}) => <div style={{position: 'absolute', left: x - 242, bottom: 150 + (1 - eOut((k - 20) / 20)) * -400, width: 484, height: 484}}>
  <Ball c={c} r={110} e={e} t={f} look={x > 960 ? -1 : 1} lookY={-0.5} rot={-8 + Math.sin(f * 0.08) * 5} acc={ACC[c] || []} blinkSeed={2} sy={1 + amp(c, f) * 0.08} />
</div>;
const Big: React.FC<{x: number; y: number; k: number; t0: number; children: any; size?: number; color?: string; rot?: number}> = ({x, y, k, t0, children, size = 90, color = '#c1121f', rot = -4}) => <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${back((k - t0) / 16)}) rotate(${rot}deg)`, fontFamily: 'Lilita', fontSize: size, color, WebkitTextStroke: `4px ${INK2}`, textShadow: `0 6px 0 ${INK2}`, whiteSpace: 'nowrap'}}>{children}</div>;
export const CutScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start, d = Math.max(60, s.end - s.start), p = s.p, img = p.img;
  const z = 1 + 0.06 * eIO(k / d);
  const cam = `scale(${z}) translate(${-k * 0.05}px,0)`;
  let body: React.ReactNode = null;
  if (img === 'volley') {
    const u = ((k % 90) / 90);
    const bx = lerp(500, 1300, u), by = 520 - Math.sin(u * Math.PI) * 300;
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <rect x={200} y={700} width={1300} height={20} fill={INK2} />
      <rect x={890} y={420} width={10} height={300} fill={INK2} /><rect x={790} y={420} width={210} height={90} fill="none" stroke={INK2} strokeWidth={5} />
      {Array.from({length: 8}, (_, i) => <line key={i} x1={790 + i * 30} y1={420} x2={790 + i * 30} y2={510} stroke={INK2} strokeWidth={2} />)}
      <g transform={`translate(${bx},${by}) rotate(${k * 6})`}><circle r={46} fill="#fff7e0" stroke={INK2} strokeWidth={6} /><path d="M-46,0 Q0,-30 46,0 M0,-46 Q-24,0 0,46" stroke={INK2} strokeWidth={4} fill="none" /></g>
      <g transform="translate(1500,330)"><rect x={-170} y={-60} width={340} height={120} rx={14} fill="#fffaf0" stroke={INK2} strokeWidth={6} /><text y={18} textAnchor="middle" fontFamily="Lilita" fontSize={54} fill={INK2}>MINTONETTE</text><line x1={-150} y1={0} x2={150} y2={0} stroke="#c1121f" strokeWidth={10} opacity={eOut((k - 110) / 20)} /></g>
    </svg><Big x={1500} y={490} k={k} t0={120} size={80} color="#ffd166">→ VOLLEYBALL</Big><Big x={600} y={250} k={k} t0={20} size={96}>1895</Big><Peek c="US" f={f} k={k} x={300} /></>;
  } else if (img === 'chess') {
    const mv = Math.floor(k / 40);
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform="translate(560,180) rotate(-3)">{Array.from({length: 64}, (_, i) => <rect key={i} x={(i % 8) * 80} y={Math.floor(i / 8) * 80} width={80} height={80} fill={(i + Math.floor(i / 8)) % 2 ? '#8a5a2b' : '#f2e2bd'} stroke={INK2} strokeWidth={1} />)}
        <rect width={640} height={640} fill="none" stroke={INK2} strokeWidth={10} />
        {Array.from({length: 8}, (_, i) => { const moved = i < mv % 9; return <g key={i} transform={`translate(${i * 80 + 40},${(moved ? 4 : 6) * 80 + 40 - (moved && i === (mv % 9) - 1 ? (1 - eOut((k % 40) / 14)) * 80 : 0)})`}><circle r={24} fill="#fffaf0" stroke={INK2} strokeWidth={4} /><circle cy={-26} r={13} fill="#fffaf0" stroke={INK2} strokeWidth={4} /></g>; })}
        {Array.from({length: 8}, (_, i) => <g key={'b' + i} transform={`translate(${i * 80 + 40},${80 + 40})`}><circle r={24} fill="#3b2f24" stroke={INK2} strokeWidth={4} /><circle cy={-26} r={13} fill="#3b2f24" stroke={INK2} strokeWidth={4} /></g>)}
        <g transform="translate(280,40)"><path d="M-30,30 L-20,-30 L0,-10 L20,-30 L30,30 Z" fill="#3b2f24" stroke={INK2} strokeWidth={4} /></g>
        <g transform="translate(280,600)"><path d="M-30,30 L-20,-30 L0,-10 L20,-30 L30,30 Z" fill="#ffd166" stroke={INK2} strokeWidth={4} /></g>
      </g>
    </svg><Big x={1460} y={330} k={k} t0={20} size={92} color="#ff9933">CHATURANGA</Big><Big x={1460} y={460} k={k} t0={60} size={60} color="#138808" rot={3}>~1,500 YEARS AGO</Big><Peek c="IN" f={f} k={k} x={1560} /></>;
  } else if (img === 'badminton') {
    const u = (k % 70) / 70; const sx = lerp(400, 1300, u < 0.5 ? u * 2 : 2 - u * 2), sy = 450 - Math.sin((u < 0.5 ? u * 2 : 2 - u * 2) * Math.PI) * 220;
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <rect x={820} y={480} width={10} height={300} fill={INK2} /><rect x={700} y={480} width={250} height={70} fill="none" stroke={INK2} strokeWidth={4} />
      <rect x={200} y={780} width={1300} height={16} fill={INK2} />
      <g transform={`translate(${sx},${sy}) rotate(${u < 0.5 ? 90 : -90})`}><circle r={14} fill="#fffaf0" stroke={INK2} strokeWidth={4} /><path d="M-10,-8 L-40,-30 L40,-30 L10,-8 Z" fill="#fff" stroke={INK2} strokeWidth={3} /></g>
      <g transform="translate(1460,600)" opacity={eOut((k - 40) / 20)}><path d="M-40,-200 L0,-80 L40,-200 Z" fill="#c1121f" stroke={INK2} strokeWidth={4} /><circle r={90} fill="#ffd166" stroke={INK2} strokeWidth={7} /><circle r={66} fill="none" stroke="#c99a1e" strokeWidth={5} /><text y={20} textAnchor="middle" fontFamily="Lilita" fontSize={56} fill={INK2}>1st</text></g>
    </svg><Big x={1460} y={260} k={k} t0={20} size={92} color="#ffd166">GOLD!</Big><Big x={600} y={230} k={k} t0={50} size={64} color="#E70011" rot={3}>BARCELONA 1992</Big><Peek c="ID" f={f} k={k} x={320} /></>;
  } else if (img === 'gotong') {
    const lift = eOut((k - 30) / Math.max(40, d * 0.6));
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <path d="M0,780 Q480,740 960,770 T1920,760 V1080 H0 Z" fill="#9cc58a" stroke={INK2} strokeWidth={6} />
      {[300, 1650].map((x) => <g key={x} transform={`translate(${x},760)`}><rect x={-8} y={-260} width={16} height={260} fill="#7a5230" />{Array.from({length: 6}, (_, i) => <path key={i} d={`M0,-260 Q${Math.cos(i) * 90},${-300 + Math.sin(i) * 30} ${Math.cos(i) * 160},${-220 + Math.sin(i * 2) * 30}`} stroke="#3f8a3a" strokeWidth={14} fill="none" />)}</g>)}
      <g transform={`translate(960,${760 - lift * 140})`}>
        <path d="M-260,-60 L0,-260 L260,-60 Z" fill="#b5523b" stroke={INK2} strokeWidth={7} />
        <rect x={-210} y={-60} width={420} height={160} fill="#e2c48e" stroke={INK2} strokeWidth={7} />
        {[-150, 150].map((x) => <rect key={x} x={x - 8} y={100} width={16} height={140} fill="#7a5230" stroke={INK2} strokeWidth={4} />)}
      </g>
      {Array.from({length: 12}, (_, i) => { const x = 700 + (i % 6) * 104; const y = 880 - lift * 140 + (i > 5 ? 60 : 0) + Math.abs(Math.sin(f * 0.15 + i)) * -10; return <g key={i} transform={`translate(${x},${y})`}><circle r={34} fill={i % 2 ? '#E70011' : '#fff'} stroke={INK2} strokeWidth={4} /><rect x={-34} y={-34} width={68} height={34} fill="#E70011" opacity={i % 2 ? 0 : 1} /><circle r={34} fill="none" stroke={INK2} strokeWidth={4} /><circle cx={-10} cy={-4} r={5} fill={INK2} /><circle cx={10} cy={-4} r={5} fill={INK2} /></g>; })}
    </svg><Big x={960} y={220} k={k} t0={20} size={100} color="#E70011">GOTONG ROYONG</Big><Big x={960} y={340} k={k} t0={60} size={56} color="#2a9d5c" rot={2}>EVERYONE HELPS</Big></>;
  } else if (img === 'tug') {
    const pull = Math.sin(k * 0.06) * 40;
    body = <><svg style={{position: 'absolute', inset: 0, transform: cam}} width={W} height={H}>
      <g transform="translate(960,330)">{[[-220, 0, '#0085C7'], [0, 0, '#222'], [220, 0, '#DF0024'], [-110, 90, '#F4C300'], [110, 90, '#009F3D']].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={95} fill="none" stroke={c as string} strokeWidth={22} />)}</g>
      <path d={`M200,${760} Q960,${740 + Math.sin(k * 0.1) * 10} 1720,760`} stroke="#c9a86a" strokeWidth={22} fill="none" transform={`translate(${pull},0)`} />
      <rect x={950 + pull} y={730} width={20} height={60} fill="#c1121f" />
      {Array.from({length: 4}, (_, i) => <g key={i} transform={`translate(${300 + i * 110 + pull},${770})`}><circle r={44} fill="#e2c48e" stroke={INK2} strokeWidth={5} /></g>)}
      {Array.from({length: 4}, (_, i) => <g key={'r' + i} transform={`translate(${1620 - i * 110 + pull},${770})`}><circle r={44} fill="#b9a27a" stroke={INK2} strokeWidth={5} /></g>)}
      <rect x={160} y={820} width={1600} height={10} fill={INK2} />
    </svg><Big x={960} y={560} k={k} t0={30} size={90} color="#ffd166">1900 – 1920</Big></>;
  }
  return <CutFrame k={k} label={p.label} year={p.year} src={p.src || ''}>{body}</CutFrame>;
};

// ================================================================ PODIUM
export const PodiumScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  const pos: Record<string, Pos> = {US: {x: 1030, y: 684, r: 90}, IN: {x: 1200, y: 672, r: 92}, ID: {x: 1370, y: 686, r: 90}, UK: {x: 840, y: 860, r: 80}, FR: {x: 700, y: 940, r: 60}, BR: {x: 1560, y: 900, r: 78}, AU: {x: 1700, y: 960, r: 58}};
  const shots: Record<string, Shot> = {wide: {x: 1200, y: 700, z: 1.0}, trophy: {x: 1200, y: 560, z: 1.45}, uk: {x: 950, y: 780, z: 1.5}, three: {x: 1200, y: 640, z: 1.35}};
  const cam = camAt(s, f, shots, 'wide');
  const cur = curLine(s, f);
  const trioJump = cur && cur.spk === 'TRIO';
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0b1030'}}>
    {CFG.plate && <Plate set="stadium_night_finale" c={cam} base={shots.wide} f={f} blur={2} />}
    <World c={cam} w={2400} h={1400}>
      <Stadium f={f} w={2400} h={1400} fy={760} tod="night" excite={1} wave={1} rows={9} seed={13} crowdR={16}
        board={<Jumbo x={1200} y={300} w={560} h={160} f={f} text="CHAMPIONS" sub="THE LEFTOVERS" t0={s.start} col="#ffd166" />} />
      <Field w={2400} h={1400} fy={760} tod="night" />
      <svg width={2400} height={1400} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={980} y={780} width={440} height={300} fill="#ffd166" stroke={INK} strokeWidth={7} /><text x={1200} y={950} textAnchor="middle" fontFamily="Lilita" fontSize={130} fill={INK}>1</text>
        <rect x={640} y={920} width={340} height={160} fill="#cfd8e3" stroke={INK} strokeWidth={7} /><text x={810} y={1030} textAnchor="middle" fontFamily="Lilita" fontSize={100} fill={INK}>2</text>
        <rect x={1420} y={970} width={340} height={110} fill="#d9a066" stroke={INK} strokeWidth={7} /><text x={1590} y={1050} textAnchor="middle" fontFamily="Lilita" fontSize={84} fill={INK}>3</text>
        {/* trophy held above the trio */}
        <g transform={`translate(1200,${445 + Math.sin(f * 0.09) * 8}) rotate(${Math.sin(f * 0.05) * 4})`}>
          <circle r={130} fill="#ffd166" opacity={0.18 + 0.08 * Math.sin(f * 0.2)} />
          <path d="M-70,-90 H70 Q70,10 0,30 Q-70,10 -70,-90 Z" fill="#ffc300" stroke={INK} strokeWidth={6} />
          <path d="M-70,-70 Q-120,-70 -100,-20 Q-90,0 -55,0 M70,-70 Q120,-70 100,-20 Q90,0 55,0" stroke={INK} strokeWidth={8} fill="none" />
          <rect x={-14} y={30} width={28} height={40} fill="#e0a800" stroke={INK} strokeWidth={5} /><rect x={-50} y={66} width={100} height={26} rx={6} fill="#7a4a1e" stroke={INK} strokeWidth={5} />
          <path d="M-40,-70 Q-30,-20 -10,0" stroke="#fff" strokeWidth={8} opacity={0.6} fill="none" />
        </g>
      </svg>
      {Object.entries(pos).map(([c, p], i) => {
        const hero = HEROES.includes(c);
        const jump = hero ? Math.max(0, Math.sin(f * (0.11 + i * 0.03) + i)) * (trioJump ? 60 : 26) : 0;
        return <Char key={c} a={{c, x: p.x, y: p.y, r: p.r, e: exprOf(s, f, c, hero ? 'laugh' : c === 'UK' ? 'sad' : 'normal'), look: hero ? (i - 1) * 0.5 : (p.x < 1200 ? 1 : -1), lookY: hero ? -0.5 : -0.2}} f={f + i * 11} ex={{dy: -jump, acc: hero ? [LEFT_BAND] : c === 'UK' ? ['crown'] : ACC[c], mud: c === 'UK' ? 0.6 : 0}} />;
      })}
    </World>
    {CFG.plate && <HUDBoard bh={160} cy={300}><Jumbo x={1200} y={300} w={560} h={160} f={f} text="CHAMPIONS" sub="THE LEFTOVERS" t0={s.start} col="#ffd166" /></HUDBoard>}
    <Confetti f={f} t0={s.start} n={160} />
    <Talk s={s} f={f} cam={cam} act={pos} />
  </AbsoluteFill>;
};

// ================================================================ QUESTION (~3 s)
export const QuestionScene: React.FC<{s: any; f: number}> = ({s, f}) => {
  const k = f - s.start;
  return <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 40%, #ff7a1a, #7a1f0b)'}}>
    {CFG.plate && <Plate set="podium_trophy" f={f + 400} blur={5} dim={0.25} tint="rgba(255,120,30,.45)" zoom={1 + 0.06 * eOut(k / 180)} />}
    <SpeedLines f={f} s={0.5} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', transform: `scale(${back(k / 10)})`, fontFamily: 'Lilita', fontSize: 120, lineHeight: 1.05, color: '#fff', WebkitTextStroke: `5px ${INK}`, textShadow: `0 10px 0 ${INK}`}}>WHO'S YOUR<br /><span style={{color: '#ffd166'}}>FIRST PICK?</span></div>
    {HEROES.map((c, i) => <React.Fragment key={c}>
      <Char a={{c, x: 560 + i * 400, y: lerp(1300, 820, eOut((k - i * 4) / ENT[c].d)), r: 120, e: 'happy', look: (1 - i) * 0.4, lookY: -0.4}} f={f + i * 13} ex={{acc: [LEFT_BAND]}} />
      <div style={{position: 'absolute', left: 560 + i * 400, top: 990, transform: `translate(-50%,0) scale(${back((k - 10 - i * 4) / 10)})`, fontFamily: 'Lilita', fontSize: 50, color: '#fff', WebkitTextStroke: `3px ${INK}`}}>{['USA', 'INDIA', 'INDONESIA'][i]}</div>
    </React.Fragment>)}
  </AbsoluteFill>;
};
