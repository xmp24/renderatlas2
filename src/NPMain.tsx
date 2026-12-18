import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {camClamp, TL, SCENES, LINES, W, H, clamp, eIO, lineAt, byId, lastOpt, World, Bubble, Narration, LedBoard, Chalk, Notepad, StoryTag, toScreen, FlagDot, NAME, INK, eOut, back, RevealText, voiceProgress} from './NPCore';
import {Built, buildField, buildBoard, buildLocker, pickedCount} from './NPScenesA';
import {buildTrack, RELAY} from './NPTrack';
import {buildBeach, buildTug, tugValue} from './NPBeachTug';
import {buildDodge, dodgeAlive} from './NPDodge';
import {buildPodium, buildQuestion, FactCard, CTA} from './NPScenesB';

const fh = delayRender('np-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((x) => (document as any).fonts.add(x)); continueRender(fh); }).catch(() => continueRender(fh));

export const NP_FRAMES: number = TL.total;
const build = (s: any, f: number): Built => {
  switch (s.type) {
    case 'field': return buildField(s, f);
    case 'board': return buildBoard(s, f);
    case 'track': return buildTrack(s, f);
    case 'locker': return buildLocker(s, f);
    case 'beach': return buildBeach(s, f);
    case 'tug': return buildTug(s, f);
    case 'dodge': return buildDodge(s, f);
    case 'podium': return buildPodium(s, f);
    default: return buildQuestion(s, f);
  }
};
// speaker bubble off-screen fallback (flag + name tag)
const OffBubble: React.FC<{f: number; spk: string; l: any}> = ({f, spk, l}) => {
  if (f > l.end + 22) return null;
  const k = f - l.start; const out = clamp((l.end + 22 - f) / 10);
  return <div style={{position: 'absolute', left: 0, right: 0, top: 196, display: 'flex', justifyContent: 'center', opacity: out}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, maxWidth: 1060, padding: '14px 30px 14px 18px', background: '#fff', border: `5px solid ${INK}`, borderRadius: 26, boxShadow: '0 7px 0 rgba(0,0,0,.25)', transform: `scale(${0.6 + 0.4 * back(clamp(k / 9))})`}}>
      <FlagDot c={spk} s={62} />
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 36, lineHeight: 1.18, color: INK}}><RevealText text={l.text.toUpperCase()} p={voiceProgress(l, f)} /></div>
    </div>
  </div>;
};
const SceneView: React.FC<{s: any; f: number}> = ({s, f}) => {
  const b = build(s, f);
  if (!(b as any).noClamp) b.cam = camClamp(b.cam);
  const l = lineAt(f, s);
  let bub: React.ReactNode = null;
  if (l && !b.noBubble && l.spk !== 'N' && f <= l.end + 22) {
    const key = l.spk === 'REF' ? 'CH' : l.spk === 'TRIO' ? 'IN' : l.spk;
    const p = b.acts[key];
    if (p) { const sp = toScreen(b.cam, p.x, p.y - p.r * 1.05); bub = <Bubble l={l} f={f} x={sp.x} y={sp.y} />; }
    else if (s.type !== 'question') bub = <OffBubble f={f} spk={l.spk === 'TRIO' ? 'IN' : l.spk === 'REF' ? 'CH' : l.spk} l={l} />;
  }
  return <AbsoluteFill style={{overflow: 'hidden', background: '#9fd3f0'}}>
    <World cam={b.cam} f={f} plate={b.plate} shake={b.shake} filter={b.filter}>{b.world}</World>
    {b.screen}
    {bub}
  </AbsoluteFill>;
};
// ---------------------------------------------------------------- HUD state
const evIndex = (f: number) => { let ev = 0; for (const s of SCENES) if (s.type === 'board' && s.start <= f) ev = s.p.ev; return ev; };
const RESULT: [string, 'lost' | 'won'][] = [['N_r5', 'lost'], ['N_196f7725bd', 'won'], ['N_bb8091e7cf', 'won'], ['N_820240d17f', 'won']];
const Hud: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'question') return null;
  const ev = evIndex(f);
  const state: ('lost' | 'won' | 'now' | '')[] = ['', '', '', ''], stampAt: number[] = [];
  RESULT.forEach(([id, r], i) => { const t = byId(id).start + (r === 'lost' ? 30 : 60); if (f >= t) { state[i] = r; stampAt[i] = t; } else if (ev === i + 1) state[i] = 'now'; });
  const wins = state.filter((x) => x === 'won').length;
  const formed = f >= byId('ID_fe34b6ebb4').end;
  let led: React.ReactNode;
  if (s.type === 'field' || (s.type === 'board' && ev === 1)) {
    const n = pickedCount(f); const last = Math.max(...LINES.filter((l) => l.o.pick || l.o.picks).map((l) => l.start).filter((t) => t <= f), -999);
    led = f >= byId('N_64901243ab').start + 30 ? <LedBoard f={f} top="NEW TEAM" lines={[]} value="LEFTOVERS" flash={byId('N_64901243ab').start + 30} col="#ff8a00" /> : <LedBoard f={f} top="TEAM PICK" lines={['TEAMS', 'PICKED']} value={`${String(n).padStart(2, '0')}/18`} flash={last} />;
  } else if (s.type === 'track' || (s.type === 'locker')) {
    const G = RELAY.G, FIN = RELAY.reveal;
    const ft = (x: number) => x < RELAY.PS ? x : RELAY.PS + (x - RELAY.PS) * RELAY.SLOW;
    const tt = clamp((ft(Math.min(f, RELAY.FC)) - G) / 60, 0, 99);
    led = s.type === 'locker' || f >= FIN + 30 ? <LedBoard f={f} top="RELAY RESULT" lines={['LEFT-', 'OVERS']} value="3RD" /> : <LedBoard f={f} top="RELAY SPRINT" lines={['TIME']} value={f < G ? '0:00.0' : `0:${String(Math.floor(tt)).padStart(2, '0')}.${Math.floor((tt % 1) * 10)}`} col="#ffd166" />;
  } else if (s.type === 'beach' || (s.type === 'board' && ev === 2)) {
    const sc = (lastOpt(f, 'sc').v || '0-0') as string; const at = lastOpt(f, 'sc').at;
    led = <LedBoard f={f} top="LEFTOVERS · SAMBA" lines={['SCORE']} value={sc.replace('-', ' - ')} flash={at} />;
  } else if (s.type === 'tug' || (s.type === 'board' && ev === 3)) {
    const t = tugValue(f);
    led = <LedBoard f={f} top="TUG OF WAR" lines={['ROPE']} value={t > 0.2 ? '◀◀' : t < -0.2 ? '▶▶' : '◆'} col={t > 0.2 ? '#06d6a0' : '#ff3030'} />;
  } else if (s.type === 'dodge' || (s.type === 'board' && ev === 4)) {
    const st = SCENES.find((x) => x.type === 'dodge' && !x.p.pre); const end = byId('N_820240d17f').start;
    const rem = s.type === 'board' || s.p.pre ? 90 : Math.max(0, 90 - Math.floor(((Math.min(f, end) - st.start) / (end - st.start)) * 90));
    const [a, b] = s.type === 'dodge' && !s.p.pre ? dodgeAlive(f) : [3, 4];
    led = <LedBoard f={f} top={`ALIVE  ${a} vs ${b}`} lines={['TIME']} value={`${Math.floor(rem / 60)}:${String(rem % 60).padStart(2, '0')}`} col={rem < 15 ? '#ff3030' : '#ffd166'} />;
  } else led = <LedBoard f={f} top="NATION GAMES" lines={[]} value="CHAMPS" col="#ffcf33" flash={s.start} />;
  const chalk = ev === 0 ? (formed ? <Chalk title="TEAM LEFTOVERS" big="3" sub="NOBODY PICKED US" /> : <Chalk title="STILL NOT PICKED" big={String(18 - pickedCount(f))} sub="OUT OF 18 COUNTRIES" tally={pickedCount(f)} />)
    : <Chalk title="LEFTOVERS · WINS" big={String(wins)} sub={['', 'RELAY SPRINT', 'BEACH VOLLEY', 'TUG OF WAR', 'THE FINAL'][ev]} tally={wins} />;
  const enter = clamp((f - 30) / 20);
  return <>
    <StoryTag />
    <div style={{opacity: enter}}>{chalk}{led}</div>
    {s.type !== 'board' && <Notepad f={f} state={state} stampAt={stampAt} leftovers={formed} />}
  </>;
};
const XF = 24;
const plateKey = (s: any) => s.type === 'field' ? (s.p.phase === 'alone' ? 'empty' : 'field') : s.type;
export const NPMain: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end); if (i < 0) i = SCENES.length - 1;
  const s = SCENES[i]; const prev = i > 0 ? SCENES[i - 1] : null;
  const kk = f - s.start;
  const xf = !!prev && kk < XF && plateKey(prev) !== plateKey(s);
  const u = xf ? eIO(kk / XF) : 1;
  return <AbsoluteFill style={{background: '#9fd3f0'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.08}) translateX(${-u * 120}px)`, filter: `blur(${u * 8}px)`}}><SceneView s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.08 - u * 0.08}) translateX(${(1 - u) * 120}px)` : undefined}}><SceneView s={s} f={f} /></AbsoluteFill>
    <FactCard f={f} />
    {s.type !== 'question' && <Narration f={f} />}
    <Hud s={s} f={f} />
    <CTA f={f} />
  </AbsoluteFill>;
};
