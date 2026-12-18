// "Nadie eligió a Argentina para su equipo... excepto UN país" - countryballs sports games, 1080p60
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {TL, eIO, SCENES, Narration, CTA} from './ArgCore';
import {Wipe} from './ArgWorld';
import {AuctionScene, TitleCard, StadiumScene, BoardScene, PickScene, GameScene, MontageScene, BenchScene, CutScene, ChoiceScene, MatchScene, PodiumScene, QuestionScene} from './ArgScenes';

const fh = delayRender('arg-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

export const ARG_FRAMES = TL.total as number;
const XF = 14;
const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  switch (s.type) {
    case 'cold': case 'auction': return <AuctionScene s={s} f={f} />;
    case 'titlecard': return <TitleCard s={s} f={f} />;
    case 'stadium': return <StadiumScene s={s} f={f} />;
    case 'board': return <BoardScene s={s} f={f} />;
    case 'pick': return <PickScene s={s} f={f} />;
    case 'game': return <GameScene s={s} f={f} />;
    case 'montage': return <MontageScene s={s} f={f} />;
    case 'bench': return <BenchScene s={s} f={f} />;
    case 'cut': return <CutScene s={s} f={f} />;
    case 'choice': return <ChoiceScene s={s} f={f} />;
    case 'match': return <MatchScene s={s} f={f} />;
    case 'podium': return <PodiumScene s={s} f={f} />;
    case 'question': return <QuestionScene s={s} f={f} />;
  }
  return null;
};
const WIPE = new Set(['board', 'titlecard', 'question', 'montage']);
export const ArgMain: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end);
  if (i < 0) i = SCENES.length - 1;
  const s = SCENES[i];
  const prev = i > 0 ? SCENES[i - 1] : null;
  const next = i + 1 < SCENES.length ? SCENES[i + 1] : null;
  const kk = f - s.start;
  const wipe = (prev && WIPE.has(s.type)) || (prev && WIPE.has(prev.type));
  const xf = prev && kk < XF && !wipe;
  const u = xf ? eIO(kk / XF) : 1;
  return <AbsoluteFill style={{background: '#1d4f8f'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    {s.type !== 'titlecard' && s.type !== 'question' && <Narration f={f} />}
    <CTA f={f} />
    {wipe && kk < 9 && <Wipe f={f} at={s.start} />}
    {next && (WIPE.has(next.type) || WIPE.has(s.type)) && f >= next.start - 9 && <Wipe f={f} at={next.start} />}
  </AbsoluteFill>;
};
