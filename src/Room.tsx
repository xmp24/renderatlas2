// Thanksgiving USA: the dining room set (world 2400x1350 with a virtual camera), video calls, HUD
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ball, Expr, FlagDot, Flag, INK} from './Chars';
import {SetBack, SetFront, CallBG, THEME} from './Theme';
import {TL, W, H, clamp, eOut, eIO, back, lerp, hash, NAME, CROWD, ACC, LINES, SCENES, WINS, lineAt, amp, optAt, lastOpt, linesIn, Char, Bubble, Snow, Leaves, Rain, sty, Line, HOST, GUEST} from './Core';

const WW = 2400, WH = 1350;
const BACKS: [number, number, number][] = [[520, 806, 90], [700, 796, 94], [1365, 806, 86], [1560, 800, 90], [330, 806, 84], [1180, 790, 80]];
const FRONTS: [number, number, number][] = [[380, 1196, 100], [640, 1214, 98], [870, 1204, 104], [1150, 1200, 96], [1420, 1196, 102], [1700, 1190, 102], [1980, 1204, 94], [2200, 1200, 90]];
export const POS: Record<string, [number, number, number]> = {[HOST]: [980, 800, 112], [GUEST]: [1760, 812, 110]};
CROWD.forEach((c, i) => { POS[c] = i < 5 ? BACKS[i] : FRONTS[i - 5] || BACKS[5]; });
const SHOTS: Record<string, {x: number; y: number; z: number}> = {
  wide: {x: 1200, y: 675, z: 0.8}, table: {x: 1180, y: 860, z: 1.45}, us: {x: 1010, y: 740, z: 1.7}, close: {x: 990, y: 740, z: 2.3},
  two: {x: 1370, y: 760, z: 1.32}, nl: {x: 1740, y: 740, z: 1.8}, center: {x: 1400, y: 820, z: 1.75}, tv: {x: 2120, y: 700, z: 1.5}, door: {x: 1790, y: 560, z: 1.45},
  window: {x: 390, y: 430, z: 1.6}, clock: {x: 1200, y: 262, z: 2.4}, call: {x: 1335, y: 735, z: 1.4},
};
// ---------------------------------------------------------------- lighting moods
export type Mood = {eve: number; night: number; lonely: number; storm: number; warm: number; party: number};
const M0: Mood = {eve: 0, night: 0, lonely: 0, storm: 0, warm: 0, party: 0};
export const mood = (tod: string): Mood => ({...M0, [tod || 'eve']: 1});
const moodAt = (s: any, f: number): Mood => {
  const cur = mood(s.p.tod);
  let first = s; for (let i = s.i - 1; i >= 0; i--) { if (SCENES[i].type !== 'room' || SCENES[i].p.tod !== s.p.tod) break; first = SCENES[i]; }
  const prev = first.i > 0 && SCENES[first.i - 1].type === 'room' ? SCENES[first.i - 1] : null;
  if (!prev || prev.p.cold) return cur;
  const u = eIO((f - first.start) / 90); const p = mood(prev.p.tod);
  const o: any = {}; for (const k of Object.keys(M0)) o[k] = lerp((p as any)[k], (cur as any)[k], u); return o;
};
const parseClock = (s: string) => { const m = s.match(/(\d+):(\d+) (AM|PM)/)!; let h = +m[1] % 12; if (m[3] === 'PM') h += 12; return h * 60 + +m[2]; };
export const fmtClock = (mins: number) => { const h = Math.floor(mins / 60) % 24; const m = Math.floor(mins % 60); let hh = h % 12; if (hh === 0) hh = 12; return `${hh}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
const mins = (s: string) => { const v = parseClock(s); return v < 12 * 60 && s.includes('AM') ? v + 24 * 60 : v; };
export const clockAt = (f: number) => {
  let prev: any = null, cur: any = null;
  for (const s of SCENES) if (s.p.clock && s.start <= f) { if (cur && cur.p.clock !== s.p.clock) prev = cur; cur = s; }
  if (!cur) return {m: 18 * 60, flash: 0};
  const target = mins(cur.p.clock);
  let first = cur; for (const s of SCENES) if (s.p.clock === cur.p.clock && s.start <= f) { first = s; break; }
  if (!prev || prev.p.cold || cur.p.cold) return {m: target, flash: 0};
  const u = eIO((f - first.start) / 45);
  return {m: lerp(mins(prev.p.clock), target, u), flash: clamp(1 - (f - first.start) / 55)};
};
const flickerAt = (f: number) => { // storm power flicker
  const fl = SCENES.find((s) => s.type === 'room' && s.p.tod === 'storm');
  if (!fl) return 0;
  const k = f - fl.start; if (k < 0 || k > 120) return 0;
  return [0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0][Math.floor(k / 6) % 12] * (k < 72 ? 1 : 0);
};
// ---------------------------------------------------------------- camera
const shotOf = (s: any, l: any, f: number) => {
  let shot = (l && l.cam) || 'wide';
  if (s.p.enter === GUEST && f < s.start + 150) shot = 'two';
  if (s.p.crowd && !s.p.final && f < s.start + 140) shot = 'wide';
  let c = {...(SHOTS[shot] || SHOTS.wide)};
  if (shot === 'pan' && l) { const u = eIO((f - l.start) / Math.max(1, l.end - l.start)); c = {x: lerp(560, 1880, u), y: 860, z: 1.4}; }
  if (shot === 'spk' && l) { const p = POS[l.spk] || POS[HOST]; c = {x: p[0], y: p[1] - 70, z: 1.6}; }
  return {c, shot};
};
// slow, eased camera: each line's shot is reached with a 0.9 s ease-in-out from the previous one; no punch-zoom per line
const camAt = (s: any, f: number) => {
  const ls = linesIn(s);
  let li = -1; for (let i = 0; i < ls.length; i++) if (ls[i].start <= f) li = i;
  const cur = shotOf(s, li >= 0 ? ls[li] : ls[0], f);
  let c = cur.c;
  if (li >= 1) {
    const pv = shotOf(s, ls[li - 1], ls[li].start);
    const u = eIO((f - ls[li].start + 6) / 54);
    if (pv.shot !== cur.shot || pv.c.x !== cur.c.x) c = {x: lerp(pv.c.x, cur.c.x, u), y: lerp(pv.c.y, cur.c.y, u), z: lerp(pv.c.z, cur.c.z, u)};
  }
  const k = f - s.start;
  const z = c.z * (1 + 0.025 * Math.sin(k / 400));
  const vw = W / z, vh = H / z;
  const x = clamp(c.x + Math.sin(k / 260) * 8, vw / 2, WW - vw / 2), y = clamp(c.y, vh / 2, WH - vh / 2);
  return {x, y, z, shot: cur.shot};
};
const toScreen = (cam: any, x: number, y: number) => ({x: (x - cam.x) * cam.z + W / 2, y: (y - cam.y) * cam.z + H / 2});

// ---------------------------------------------------------------- video call panel
const PX = 1000, PY = 150, PW = 880, PH = 600;
const CallPanel: React.FC<{f: number}> = ({f}) => {
  const w = WINS.find((w) => f >= w.a && f < w.b + 30);
  if (!w) return null;
  const k = f - w.a, out = f - w.b;
  const inU = w.arrive ? back((k - 50) / 18) : back(k / 14);
  const ring = w.arrive && k < 60;
  let sc = inU, x = 0, rot = 0;
  if (out > 0) { const u = eIO(out / 30); sc = lerp(1, 0.2, u); x = lerp(0, 700, u); rot = lerp(0, 12, u); }
  const A = amp(w.c, f); const st = sty(w.c);
  const secs = Math.max(0, Math.floor((f - (w.a + 60)) / 60));
  const isNR = (THEME.hotline || []).includes(w.c);
  return <>
    {ring && <div style={{position: 'absolute', left: 1240, top: 300, transform: `rotate(${Math.sin(f * 1.3) * 14}deg) scale(${back(k / 10)})`}}>
      <div style={{width: 200, height: 200, borderRadius: 100, background: '#2ecc71', border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 ${18 + (k % 20)}px rgba(46,204,113,${0.35 - (k % 20) / 60})`}}>
        <svg width={110} height={110} viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="#fff" /></svg>
      </div>
      <div style={{marginTop: 14, textAlign: 'center', fontFamily: 'Lilita', fontSize: 40, color: '#fff', WebkitTextStroke: `2px ${INK}`}}>{NAME[w.c].toUpperCase()}</div>
    </div>}
    {!ring && <div style={{position: 'absolute', left: PX - 18, top: PY - 64, width: PW + 36, height: PH + 120, transform: `translateX(${x}px) scale(${sc}) rotate(${rot}deg)`, transformOrigin: '70% 50%'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: '#15151f', border: `6px solid ${INK}`, boxShadow: '0 30px 60px rgba(0,0,0,.5)'}} />
      <div style={{position: 'absolute', left: 30, top: 12, right: 30, height: 40, display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: '#fff'}}>
        <div style={{width: 14, height: 14, borderRadius: 7, background: (f % 50) < 25 ? '#ff3b30' : '#7a1a14'}} />{isNR ? 'HOTLINE' : 'VIDEO CALL'}
        {!isNR && <FlagDot c={w.c} s={30} />}<span>{NAME[w.c].toUpperCase()}</span>
        <span style={{marginLeft: 'auto', fontFamily: 'Lilita', color: '#7ef0b0'}}>{`0${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`}</span>
      </div>
      <div style={{position: 'absolute', left: 18, top: 58, width: PW, height: PH, borderRadius: 24, overflow: 'hidden'}}>
        <svg width={PW} height={PH}><CallBG c={w.c} f={f} /></svg>
        {!isNR && <div style={{position: 'absolute', left: 300 - 140 * 2.2, top: 420 - 140 * 2.2 + Math.sin(f * st.sp + st.ph) * st.amp * 0.6}}>
          <div style={{width: 140 * 4.4, height: 140 * 4.4}}><Ball c={w.c} r={140} e={A > 0.05 ? ((lineAt(f)?.o.ce as Expr) || 'happy') : 'normal'} t={f} look={-0.6} sx={1 - A * 0.06} sy={1 + A * 0.09} rot={Math.sin(f * st.sp * 0.7 + st.ph) * st.tilt + A * 6 * Math.sin(f * 0.4)} acc={ACC[w.c] || []} blinkSeed={4} wet={w.c === 'BR' || w.c === 'AU' ? 0 : 0} /></div>
        </div>}
        {isNR && <div style={{position: 'absolute', left: 560, top: 330, width: 260, height: 220, borderRadius: 20, background: 'rgba(0,0,0,.55)', border: '3px solid #3ddc84', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8}}>
          <svg width={110} height={110} viewBox="0 0 100 100"><circle cx={50} cy={50} r={40} fill="none" stroke="#3ddc84" strokeWidth={6} /><path d="M20,50 a30,30 0 0 1 60,0" fill="none" stroke="#3ddc84" strokeWidth={10} /><rect x={12} y={44} width={16} height={26} rx={6} fill="#3ddc84" /><rect x={72} y={44} width={16} height={26} rx={6} fill="#3ddc84" /><path d={`M30,${60 + amp('TL', f) * 10} q20,${10 + amp('TL', f) * 14} 40,0`} stroke="#3ddc84" strokeWidth={5} fill="none" /></svg>
          <div style={{fontFamily: 'Lilita', fontSize: 28, color: '#3ddc84'}}>OPERATOR</div>
        </div>}
        {/* self view */}
        <div style={{position: 'absolute', right: 16, top: 16, width: 170, height: 120, borderRadius: 14, overflow: 'hidden', background: '#a85a1c', border: '3px solid #fff'}}>
          <div style={{position: 'absolute', left: 85 - 50 * 2.2, top: 70 - 50 * 2.2}}><div style={{width: 220, height: 220}}><Ball c={HOST} r={50} e={'normal'} t={f} look={-0.3} acc={ACC[HOST]} blinkSeed={1} /></div></div>
        </div>
      </div>
      <div style={{position: 'absolute', left: PW / 2 - 30, bottom: 6, width: 72, height: 44, borderRadius: 22, background: '#ff3b30', border: `4px solid ${INK}`}} />
    </div>}
  </>;
};
export const callerBubbleAnchor = {x: PX + 300, y: PY + 230};
export const callActive = (f: number) => WINS.find((w) => f >= w.a + 60 && f < w.b);

// ---------------------------------------------------------------- HUD
const cancelsAt = (f: number) => {
  let n = WINS.filter((w) => w.arrive && !(THEME.notCancel || []).includes(w.c) && f >= w.b + 10).length;
  const ms = SCENES.find((s) => s.type === 'msgs');
  if (ms && f >= ms.start) n += Math.min(TL.texts.length, Math.max(0, Math.floor((f - ms.start - 50) / 42) + 1));
  return n;
};
const deScene = SCENES.find((s) => s.p.enter === GUEST);
const crowdScene = SCENES.find((s) => s.p.crowd);
export const guestsAt = (f: number) => {
  if (crowdScene && f >= crowdScene.start + 40) return Math.min(TL.totalGuests, 1 + Math.floor(eOut((f - crowdScene.start - 40) / 120) * (TL.totalGuests - 1)));
  if (deScene && f >= deScene.start + 50) return 1;
  return 0;
};
export const HUD: React.FC<{f: number; cold?: boolean}> = ({f, cold}) => {
  const g = guestsAt(f), {m, flash} = clockAt(f);
  const day = m >= 24 * 60 ? TL.date[0] + ' ' + TL.date[2] : TL.date[0] + ' ' + TL.date[1];
  const n = cancelsAt(f);
  const lastC = (() => { for (let t = f; t > f - 30; t--) if (cancelsAt(t - 1) < cancelsAt(t)) return f - t; return 99; })();
  const bump = lastC < 20 ? 1 + 0.25 * Math.sin((lastC / 20) * Math.PI) : 1;
  const gb = g > 0 && g < TL.totalGuests ? 1.08 : 1;
  const tree = deScene && f >= deScene.start + 60;
  return <>
    <div style={{position: 'absolute', right: 30, top: 26, width: 318, padding: '10px 18px 8px', borderRadius: 14, background: '#121212', border: '4px solid #3a3a3a', boxShadow: '0 8px 20px rgba(0,0,0,.5), inset 0 0 18px rgba(0,0,0,.8)'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 20, lineHeight: 1.05, color: g ? '#3ddc84' : '#ff4d4d', letterSpacing: 1.5}}><span dangerouslySetInnerHTML={{__html: TL.hudlabel}} /></div>
        <div style={{fontFamily: 'Lilita', fontSize: 64, lineHeight: 1, color: g ? '#3ddc84' : '#ff4d4d', textShadow: `0 0 14px ${g ? 'rgba(61,220,132,.7)' : 'rgba(255,77,77,.7)'}`, transform: `scale(${gb})`}}>{g}<span style={{fontSize: 28, opacity: 0.6}}>/{TL.totalGuests}</span></div>
      </div>
    </div>
    <div style={{position: 'absolute', left: 30, top: 26, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 18px 8px 10px', borderRadius: 14, background: 'rgba(255,253,246,.95)', border: `4px solid ${INK}`, boxShadow: '0 6px 0 rgba(27,20,48,.45)', transform: `scale(${1 + flash * 0.1})`, transformOrigin: 'left top'}}>
      <div style={{width: 62, borderRadius: 8, overflow: 'hidden', border: `3px solid ${INK}`, textAlign: 'center'}}><div style={{background: '#c1121f', color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 15}}>{TL.date[0]}</div><div style={{fontFamily: 'Lilita', fontSize: 30, lineHeight: 1.1, color: INK}}>{day.split(' ')[1]}</div></div>
      <div style={{fontFamily: 'Lilita', fontSize: 40, color: flash > 0.2 ? '#c1121f' : INK}}>{fmtClock(m)}</div>
    </div>
    {!cold && <div style={{position: 'absolute', right: 30, bottom: 26, width: 300, transform: 'rotate(-2deg)'}}>
      <div style={{background: '#fffdf4', border: `5px solid ${INK}`, borderRadius: 12, padding: '10px 16px 8px', boxShadow: '0 8px 0 rgba(27,20,48,.5)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 36px, rgba(80,120,200,.18) 36px 38px)'}}>
        <div style={{fontFamily: 'Lilita', fontSize: 25, color: '#c1121f', textAlign: 'center'}}>{THEME.listTitle}</div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: INK}}><span style={{color: '#2a9d8f'}}>✔ Said yes</span><span style={{fontFamily: 'Lilita', fontSize: 30}}>{TL.totalGuests}</span></div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: INK}}><span style={{color: '#c1121f'}}>✘ Cancelled</span><span style={{fontFamily: 'Lilita', fontSize: 30, color: '#c1121f', transform: `scale(${bump})`}}>{n}</span></div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 24, color: INK}}><span>{THEME.listItem}</span><span style={{fontFamily: 'Lilita', fontSize: 30, color: tree ? '#2a9d8f' : '#c1121f'}}>{tree ? '✔' : '✘'}</span></div>
      </div>
    </div>}
  </>;
};

// ---------------------------------------------------------------- crowd entry paths
const crowdEnter = (c: string, k: number, tx: number, ty: number) => {
  const i = CROWD.indexOf(c); const d0 = 6 + i * 5; const mode = i % 5;
  const speed = [44, 30, 56, 34, 26][mode];
  const u = clamp((k - d0) / speed);
  const sx = 1790, sy = 700;
  let x = lerp(sx, tx, mode === 3 ? Math.floor(u * 5) / 5 + eOut((u * 5) % 1) / 5 : mode === 2 ? eIO(u) : eOut(u)), y = lerp(sy, ty, eOut(u));
  let rot = 0;
  if (mode === 1) y -= Math.sin(u * Math.PI) * 320;
  if (mode === 0) rot = (1 - u) * -360;
  if (mode === 4) { rot = (1 - eOut(u)) * 540; y -= Math.abs(Math.sin(u * Math.PI * 3)) * 70 * (1 - u); }
  return {x, y, rot, vis: k >= d0};
};

// ---------------------------------------------------------------- the room scene
export const Room: React.FC<{s: any; f: number}> = ({s, f}) => {
  const p = s.p, k = f - s.start;
  const md = moodAt(s, f);
  const cam = camAt(s, f);
  const flick = md.storm > 0.5 ? flickerAt(f) : 0;
  const lastL = lineAt(f);
  const cast: string[] = p.cast || [];
  const crowd = !!p.crowd, final = !!p.final;
  const deIn = cast.includes(GUEST);
  const ent = p.enter === GUEST ? eOut((k - 10) / 80) : 1;
  const bloom = deIn ? (p.enter === GUEST ? clamp((k - 70) / 90) : 1) : 0;
  const door = crowd && !final ? Math.min(1, Math.sin(clamp(k / 150) * Math.PI) * 1.6) : p.enter === GUEST ? Math.min(1, Math.sin(clamp(k / 90) * Math.PI) * 1.5) : (lineAt(f)?.o.phone === undefined && optAt(f, 'cam', s.start, s.end).v === 'door' && false ? 0.2 : 0);
  const exprO = lastOpt(f, 'expr');
  let eUS: Expr = (exprO.v as Expr) || 'happy';
  if (crowd) eUS = final ? 'happy' : 'laugh';
  if (lastL && lastL.spk !== HOST && f < lastL.end + 30 && TL.callers.includes(lastL.spk) && !crowd) eUS = (exprO.v === 'angry' || exprO.v === 'shock') ? exprO.v : 'normal';
  const inCall = !!callActive(f);
  let lookUS = inCall ? 1 : 0.2;
  if (lastL && (lastL.spk === GUEST || crowd)) lookUS = 1;
  const hop = optAt(f, 'hop', s.start, s.end); const hopY = hop.v && f - hop.at < 36 ? -Math.sin(((f - hop.at) / 36) * Math.PI) * 60 : 0;
    const ph = lastOpt(f, 'phone'); const phK = ph.v && lastL && lastL.o.phone ? f - ph.at : -1;
  const sat = md.lonely * 0.45 + md.storm * 0.25;
  // actors (world coords)
  const actors: any[] = [];
  const [ux, uy, ur] = POS[HOST];
  const tasL = LINES.find((l: any) => l.text.includes('to right')); const tasR = tasL && f >= tasL.end - 20;
  actors.push({a: {c: HOST, x: ux, y: uy + hopY, r: ur, e: eUS, look: lookUS, lookY: md.lonely > 0.5 ? 0.4 : 0}, ex: {acc: [tasR ? 'mortarboardR' : 'mortarboard']}});
  if (deIn) {
    const [dx, dy, dr] = POS[GUEST];
    const x = lerp(1820, dx, ent), y = lerp(640, dy, ent) - Math.abs(Math.sin(ent * Math.PI * 2)) * 30 * (1 - ent);
    const eDE: Expr = crowd ? 'laugh' : lastL && lastL.spk === GUEST && f < lastL.end + 20 ? 'happy' : 'calm';
    const wetNL = p.enter === GUEST || (k < 600 && !crowd && s.i === (deScene ? deScene.i : -1));
    actors.push({a: {c: GUEST, x, y, r: dr, e: eDE, look: -1}, ex: {acc: wetNL ? (ACC[GUEST] || []).concat(THEME.wet) : ACC[GUEST], lively: p.enter === GUEST && k < 100 ? 1 : 0}});
  }
  if (crowd) for (const c of CROWD) {
    const [tx, ty, r] = POS[c];
    const en = crowdScene && s.start === crowdScene.start ? crowdEnter(c, k, tx, ty) : {x: tx, y: ty, rot: 0, vis: true};
    if (!en.vis) continue;
    const entering = crowdScene && s.start === crowdScene.start && k < 200;
    actors.push({a: {c, x: en.x, y: en.y, r, e: (CROWD.indexOf(c) % 3 === 1 ? 'happy' : 'laugh') as Expr, look: en.x > 1200 ? -1 : 1}, ex: {rot: en.rot, acc: (ACC[c] || []).concat(!final ? THEME.wet.filter((a: string) => a === 'drops') : []), lively: entering ? 1 : 0}, fo: CROWD.indexOf(c) * 11});
  }
  const back_ = actors.filter((x) => x.a.y < 1000), front = actors.filter((x) => x.a.y >= 1000);
  // speaker bubble position
  let bub: any = null;
  if (lastL && lastL.spk !== 'N' && lastL.spk !== 'ALL' && f <= lastL.end + 26) {
    const ac = actors.find((x) => x.a.c === lastL.spk);
    if (ac) { const sp = toScreen(cam, ac.a.x, ac.a.y - ac.a.r * 1.2); if (sp.x > 40 && sp.x < W - 40 && sp.y > 60 && sp.y < H) bub = {x: sp.x, y: sp.y}; else bub = {x: 520, y: 1000}; }
    else if (inCall || WINS.some((w) => w.c === lastL.spk && f >= w.a && f < w.b + 30)) bub = {x: callerBubbleAnchor.x, y: callerBubbleAnchor.y};
    else bub = {x: 520, y: 1000};
  }
  const tint = md.night * 0.22 + md.lonely * 0.4 + md.storm * 0.46 + md.party * 0.05;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1a0d10'}}>
    <AbsoluteFill style={{filter: sat > 0.02 ? `saturate(${1 - sat})` : undefined}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: WH, transformOrigin: '0 0', transform: `translate(${W / 2 - cam.x * cam.z}px,${H / 2 - cam.y * cam.z}px) scale(${cam.z})`}}>
        <SetBack f={f} s={s} md={md} bloom={bloom} door={door} flick={flick} chip={cam.shot === 'clock'} clock={clockAt(f)} />
        {back_.map((x) => <Char key={x.a.c} a={x.a} f={f + (x.fo || 0)} ex={x.ex} />)}
        <SetFront f={f} md={md} bloom={bloom} />
        {front.map((x) => <Char key={x.a.c} a={x.a} f={f + (x.fo || 0)} ex={x.ex} />)}
        {phK >= 0 && <div style={{position: 'absolute', left: POS[GUEST][0] + 70, top: POS[GUEST][1] - 290, transform: `rotate(6deg) scale(${back(phK / 12)})`}}>
          <div style={{width: 200, height: 330, borderRadius: 26, background: '#111', border: `5px solid ${INK}`, padding: 10, boxSizing: 'border-box'}}>
            <div style={{width: '100%', height: '100%', borderRadius: 16, background: 'linear-gradient(180deg,#1b2a4a,#0e1630)', position: 'relative', overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 8, top: 10, right: 8, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 15, color: '#fff', textAlign: 'center'}}>GROUP: EVERYBODY</div>
              {CROWD.slice(0, 6).map((c, i) => { const u = eOut((phK - 20 - i * 14) / 10); return <div key={c} style={{position: 'absolute', left: 8, top: 36 + i * 38, display: 'flex', gap: 6, alignItems: 'center', opacity: u, transform: `translateX(${(1 - u) * 30}px)`}}><FlagDot c={c} s={24} /><div style={{background: '#3ddc84', borderRadius: 10, padding: '3px 8px', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 13, color: INK}}>ON MY WAY!!</div></div>; })}
            </div>
          </div>
        </div>}
      </div>
      {/* lighting */}
      <AbsoluteFill style={{background: `rgba(${md.party + md.warm > 0.5 ? '255,180,110' : '18,26,80'},${tint})`, mixBlendMode: 'multiply'}} />
      {md.eve + md.warm > 0 && <AbsoluteFill style={{background: `rgba(255,160,60,${0.14 * md.eve + 0.2 * md.warm})`, mixBlendMode: 'soft-light'}} />}
      {flick > 0 && <AbsoluteFill style={{background: 'rgba(0,0,20,.55)'}} />}
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) ${md.lonely > 0.5 ? 30 : 48}%, rgba(10,4,12,${0.35 + md.lonely * 0.3 + md.storm * 0.2}) 100%)`}} />
    </AbsoluteFill>
    {crowd && <svg style={{position: 'absolute', inset: 0}} width={W} height={H}>{Array.from({length: 60}, (_, i) => { const x = (hash(i) * W + Math.sin(f / 40 + i) * 40) % W; const y = (hash(i * 9) * H + f * (2 + hash(i * 4) * 3)) % H; return i % 3 === 0 ? <circle key={i} cx={x} cy={y} r={6} fill="#fff" opacity={0.85} /> : <rect key={i} x={x} y={y} width={12} height={20} rx={3} fill={['#e63946', '#ffffff', '#ffd166', '#06d6a0', '#118ab2'][i % 5]} transform={`rotate(${f * 4 + i * 37} ${x + 6} ${y + 10})`} />; })}</svg>}
    <CallPanel f={f} />
    {bub && lastL && <Bubble l={lastL} f={f} x={bub.x} y={bub.y} />}
    <HUD f={f} cold={!!p.cold} />
    {p.chap && k < 100 && <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', transform: `scale(${back(k / 12) * clamp((100 - k) / 12)}) rotate(-4deg)`, fontFamily: 'Lilita', fontSize: 170, color: '#ffd166', WebkitTextStroke: `7px ${INK}`, textShadow: `0 12px 0 ${INK}`}}>{p.chap}</div>}
  </AbsoluteFill>;
};
export {SHOTS, POS as ROOMPOS};
