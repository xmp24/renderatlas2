// "Tak Ada yang Mau ke Borobudur... Kecuali SATU Negara" - Nation Games, 1080p60
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, delayRender, continueRender} from 'remotion';
import {TL, eIO, SCENES, Narration} from './BoroCore';
import {Stage, Question, HUD} from './BoroScenes';

const fh = delayRender('boro-fonts');
Promise.all([
  new FontFace('Lilita', `url(${staticFile('lilita.woff2')})`).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka700.woff2')})`, {weight: '700'}).load(),
  new FontFace('Fredoka', `url(${staticFile('fredoka600.woff2')})`, {weight: '600'}).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fh); }).catch(() => continueRender(fh));

export const BORO_FRAMES = TL.total as number;
const XF = 16;
const Scene: React.FC<{s: any; f: number}> = ({s, f}) => s.type === 'question' ? <Question s={s} f={f} /> : <Stage s={s} f={f} />;
const Grade: React.FC = () => <>
  <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(180deg, rgba(255,214,150,.07) 0%, rgba(0,0,0,0) 45%, rgba(10,14,40,.06) 100%)', mixBlendMode: 'soft-light'}} />
  <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(5,8,22,.28) 100%)'}} />
</>;
export const BoroID: React.FC = () => {
  const f = useCurrentFrame();
  let i = SCENES.findIndex((s) => s.start <= f && f < s.end);
  if (i < 0) i = SCENES.length - 1;
  const s = SCENES[i];
  const prev = i > 0 ? SCENES[i - 1] : null;
  const kk = f - s.start;
  const xf = prev && kk < XF;
  const u = xf ? eIO(kk / XF) : 1;
  return <AbsoluteFill style={{background: '#1a1030'}}>
    {xf && prev && <AbsoluteFill style={{transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px)`}}><Scene s={prev} f={f} /></AbsoluteFill>}
    <AbsoluteFill style={{opacity: u, transform: xf ? `scale(${1.06 - u * 0.06})` : undefined}}><Scene s={s} f={f} /></AbsoluteFill>
    <Grade />
    <HUD f={f} s={s} />
    {s.type !== 'question' && <Narration f={f} />}
  </AbsoluteFill>;
};
