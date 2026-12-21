// USA <-> India swap V2 (Nation Games) main composition, 1080p60
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {TL, SCENES, eIO, Narration, CTA} from './Core';
import {Loc, Call, Airport, TitleCard, DayCard, Fact, QuestionScene, Cold, Rewind, Finale, StrikeFX} from './Scenes2';

const fh = delayRender('fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

export const FRAMES = TL.total as number;
const XF = 16;
const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  if (s.type === 'loc') return <Loc s={s} f={f} />;
  if (s.type === 'call') return <Call s={s} f={f} />;
  if (s.type === 'airport') return <Airport s={s} f={f} />;
  if (s.type === 'titlecard') return <TitleCard s={s} f={f} />;
  if (s.type === 'day') return <DayCard s={s} f={f} />;
  if (s.type === 'fact') return <Fact s={s} f={f} />;
  if (s.type === 'cold') return <Cold s={s} f={f} />;
  if (s.type === 'rewind') return <Rewind s={s} f={f} />;
  if (s.type === 'finale') return <Finale s={s} f={f} />;
  if (s.type === 'question') return <QuestionScene s={s} f={f} />;
  return null;
};
const same = (a: any, b: any) => a.type === 'loc' && b.type === 'loc' && a.p.bg === b.p.bg || a.type === 'call' && b.type === 'call' || a.type === 'call' && b.type === 'finale' || b.type === 'rewind' || a.type === 'cold' && b.type === 'cold';
export const Main: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end);
  if (i < 0) i = f < SCENES[0].start ? 0 : SCENES.length - 1;
  const s = SCENES[i]; const prev = i > 0 ? SCENES[i - 1] : null;
  const kk = f - s.start; const xf = prev && kk < XF && !same(prev, s);
  const u = xf ? eIO(kk / XF) : 1;
  return <AbsoluteFill style={{background: '#1b1430'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    {s.type !== 'question' && s.type !== 'rewind' && (s.type === 'loc' || s.type === 'cold' ? <Narration f={f} top={14} maxW={1040} /> : s.type === 'airport' ? <Narration f={f} top={180} maxW={1100} skipRules /> : <Narration f={f} bottom={40} />)}
    <StrikeFX f={f} />
    <CTA f={f} />
  </AbsoluteFill>;
};
