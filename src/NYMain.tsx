import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {camClamp, TL, SCENES, LINES, W, H, clamp, eIO, lineAt, byId, World, Bubble, Narration, WorldClock, Guests, Tracker, StoryTag, toScreen, optLine, INK} from './NYCore';
import {Built, buildRoom, buildStatus, buildMap, buildCall, buildMidnight, buildIndia, buildFinale, buildQuestion, FactCard, Calendar} from './NYScenes';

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
    case 'status': return buildStatus(s, f);
    case 'map': return buildMap(s, f);
    case 'call': return buildCall(s, f);
    case 'midnight': return buildMidnight(s, f);
    case 'india': return buildIndia(s, f);
    case 'finale': return buildFinale(s, f);
    default: return buildQuestion(s, f);
  }
};
const SceneView: React.FC<{s: any; f: number; clean?: boolean}> = ({s, f, clean}) => {
  const b = build(s, f); const cam = camClamp(b.cam);
  const l = lineAt(f, s);
  let bub: React.ReactNode = null;
  if (!clean && l && !b.noBubble && l.spk !== 'N' && f <= l.end + 24) {
    if (l.spk === 'BOTH') {
      const a = b.acts.IN, c = b.acts.ID;
      if (a && c) { const p1 = toScreen(cam, (a.x + c.x) / 2, Math.min(a.y - a.r, c.y - c.r) - 10); bub = <Bubble l={l} f={f} x={p1.x} y={p1.y} scale={b.bubScale} />; }
    } else {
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
const g2 = optLine('guests2').start, grid = optLine('grid').start;
const Hud: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'question') return null;
  const city = s.p.city || 'JAKARTA'; const tz = s.p.tz ?? 7;
  const showGuests = !['map'].includes(s.type);
  const showTrack = ['call', 'midnight', 'india'].includes(s.type);
  const enter = clamp((f - 20) / 24);
  return <div style={{opacity: enter}}>
    <StoryTag />
    {showGuests && <Guests f={f} n={f < g2 ? '0' : f < grid ? '2' : '15'} sub={f < g2 ? 'OF 12 INVITED' : f < grid ? 'INDIA + INDONESIA' : 'THE WHOLE WORLD!'} flash={f < grid ? g2 : grid} />}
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
