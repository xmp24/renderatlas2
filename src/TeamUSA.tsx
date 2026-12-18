// "Nobody Picked USA for Their Team... Except ONE Country" - countryballs sports day, 1080p60
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {TL, eIO, SCENES, Narration, CTA} from './TeamCore';
import {Wipe, Grade} from './TeamWorld';
import {TrackScene, BeachScene, TugScene, DodgeScene} from './TeamSports';
import {HookScene, TitleCard, StadiumScene, PickScene, BenchScene, BoardScene, LockerScene, CutScene, PodiumScene, QuestionScene} from './TeamScenes';

const fh = delayRender('team-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

export const TEAM_FRAMES = TL.total as number;
const XF = 14;
const Scene: React.FC<{s: any; f: number}> = ({s, f}) => {
  switch (s.type) {
    case 'dodge': return <DodgeScene s={s} f={f} />;
    case 'hook': return <HookScene s={s} f={f} />;
    case 'titlecard': return <TitleCard s={s} f={f} />;
    case 'stadium': return <StadiumScene s={s} f={f} />;
    case 'pick': return <PickScene s={s} f={f} />;
    case 'bench': return <BenchScene s={s} f={f} />;
    case 'board': return <BoardScene s={s} f={f} />;
    case 'track': { const src = s.p.replay ? [...SCENES].reverse().find((q) => q.type === 'track' && !q.p.replay && q.start < s.start) : undefined; return <TrackScene s={s} f={f} src={src} />; }
    case 'locker': return <LockerScene s={s} f={f} />;
    case 'cut': return <CutScene s={s} f={f} />;
    case 'beach': return <BeachScene s={s} f={f} />;
    case 'tug': return <TugScene s={s} f={f} />;
    case 'podium': return <PodiumScene s={s} f={f} />;
    case 'question': return <QuestionScene s={s} f={f} />;
  }
  return null;
};
const WIPE = new Set<string>([]);  // v2: no solid wipes (QA B4) - zoom-blur crossfades everywhere
export const TeamUSA: React.FC = () => {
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
  return <AbsoluteFill style={{background: '#0b1030'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    <Grade warm={0.07} vig={0.3} />
    {s.type !== 'titlecard' && s.type !== 'question' && <Narration f={f} />}
    <CTA f={f} />
    {wipe && kk < 9 && <Wipe f={f} at={s.start} />}
    {next && (WIPE.has(next.type) || WIPE.has(s.type)) && f >= next.start - 9 && <Wipe f={f} at={next.start} />}
  </AbsoluteFill>;
};
