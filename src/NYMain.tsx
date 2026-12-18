import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {camClamp, TL, SCENES, LINES, W, H, clamp, eIO, lineAt, byId, World, Bubble, Narration, WorldClock, Guests, Tracker, StoryTag, toScreen, optLine, INK} from './NYCore';
import {Built, buildRoom, buildMap, buildCall, buildMidnight, buildFinale, buildQuestion, FactCard, Calendar} from './NYScenes';

const fh = delayRender('ny-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((x) => (document as any).fonts.add(x)); continueRender(fh); }).catch(() => continueRender(fh));

export const NY_FRAMES: number = TL.total;
const build = (s: any, f: number): Built => {
  switch (s.type) {
    case 'room': return buildRoom(s, f);
    case 'map': return buildMap(s, f);
    case 'call': return buildCall(s, f);
    case 'midnight': return buildMidnight(s, f);
    case 'finale': return buildFinale(s, f);
    default: return buildQuestion(s, f);
  }
};
const SceneView: React.FC<{s: any; f: number; clean?: boolean}> = ({s, f, clean}) => {
  const b = build(s, f); const cam = camClamp(b.cam);
  const l = lineAt(f, s);
  let bub: React.ReactNode = null;
  if (!clean && l && !b.noBubble && l.spk !== 'N' && f <= l.end + 24) {
    {
      const p = b.acts[l.spk];
      if (p) { const sp = toScreen(cam, p.x, p.y - p.r * 1.05); bub = <Bubble l={l} f={f} x={sp.x} y={sp.y} scale={b.bubScale} />; }
    }
  }
  return <AbsoluteFill style={{overflow: 'hidden', background: '#0e1630'}}>
    <World cam={cam} f={f} plate={b.plate} filter={b.filter} shake={b.shake}>{b.world}</World>
    {b.screen}
    {bub}
  </AbsoluteFill>;
};
const g1 = optLine('guest1').start, grid = optLine('grid').start;
const Hud: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'question') return null;
  const city = s.p.city || 'NEW YORK'; const tz = s.p.tz ?? -5;
  const showGuests = !['map'].includes(s.type);
  const showTrack = ['call', 'midnight'].includes(s.type) && !(s.type === 'call' && f < 5000);
  const enter = clamp((f - 20) / 24);
  return <div style={{opacity: enter}}>
    <StoryTag />
    {showGuests && <Guests f={f} n={f < g1 ? '0' : '1'} sub={f < g1 ? 'OF 12 INVITED' : 'SAMOA CAME!'} flash={g1} />}
    <WorldClock f={f} city={city} tz={tz} />
    {showTrack && <Tracker f={f} />}
  </div>;
};
const XF = 26;
const pk = (s: any) => s.type + ':' + (s.p.plate || '') + (s.type === 'call' ? s.p.cplate : '');
export const NYMain: React.FC<{clean?: boolean}> = ({clean}) => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end); if (i < 0) i = SCENES.length - 1;
  const s = SCENES[i]; const prev = i > 0 ? SCENES[i - 1] : null; const kk = f - s.start;
  const xf = !!prev && kk < XF && pk(prev) !== pk(s); const u = xf ? eIO(kk / XF) : 1;
  return <AbsoluteFill style={{background: '#0e1630', overflow: 'hidden'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06}) translateX(${-u * 90}px)`, filter: `blur(${u * 7}px)`}}><SceneView s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06}) translateX(${(1 - u) * 90}px)` : undefined}}><SceneView s={s} f={f} clean={clean} /></AbsoluteFill>
    {!clean && <><Hud s={s} f={f} />
    <Calendar f={f} />
    <FactCard f={f} />
    {s.type !== 'question' && <Narration f={f} />}</>}
  </AbsoluteFill>;
};
