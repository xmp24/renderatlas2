// What If Indonesia Died? main composition, 1080p60
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {SCENES, eIO, Narration, CTA, TL} from './Core';
import {MapScene, Room, News, Call, CutScene, Meeting, Funeral, TitleCard, QuestionScene} from './ThemeScenes';
const fh = delayRender('fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));
export const FRAMES = TL.total as number;
const XF = 16;
const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  switch (s.type) {
    case 'map': return <MapScene s={s} f={f} />;
    case 'room': return <Room s={s} f={f} />;
    case 'news': return <News s={s} f={f} />;
    case 'call': return <Call s={s} f={f} />;
    case 'cut': return <CutScene s={s} f={f} />;
    case 'meeting': return <Meeting s={s} f={f} />;
    case 'funeral': return <Funeral s={s} f={f} />;
    case 'titlecard': return <TitleCard s={s} f={f} />;
    case 'question': return <QuestionScene s={s} f={f} />;
  }
  return null;
};
const same = (a: any, b: any) => a.type === b.type && (a.type === 'meeting' || a.type === 'funeral' || (a.type === 'room' && a.p.bg === b.p.bg) || (a.type === 'call' && a.p.who.join() === b.p.who.join()));
export const Main: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s: any) => s.start <= f && f < s.end);
  if (i < 0) i = f < SCENES[0].start ? 0 : SCENES.length - 1;
  const s = SCENES[i]; const prev = i > 0 ? SCENES[i - 1] : null;
  const kk = f - s.start; const xf = !!(prev && kk < XF && !same(prev, s));
  const u = xf ? eIO(kk / XF) : 1;
  return <AbsoluteFill style={{background: '#1b1430'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    {s.type !== 'question' && s.type !== 'titlecard' && <Narration f={f} bottom={s.type === 'cut' ? 92 : s.type === 'news' || (s.type === 'room' && s.p.props === 'ticker') ? 80 : 40} />}
    <CTA f={f} />
  </AbsoluteFill>;
};
