import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {Dig, DUR, FPS, ThumbA, ThumbB, ThumbC, ThumbF1, ThumbF2, ThumbF3} from './Dig';
const h = typeof document !== 'undefined' ? delayRender('fonts') : null;
if (typeof document !== 'undefined') {
  const F: [string, string, string][] = [['Luckiest Guy', 'fonts/lg.woff2', '400'], ['Rubik', 'fonts/rubik900.woff2', '900'], ['Rubik', 'fonts/rubik700.woff2', '700']];
  Promise.all(F.map(([n, f, w]) => new FontFace(n, `url(${staticFile(f)})`, {weight: w}).load().then((ff) => (document.fonts as any).add(ff)))).then(() => h !== null && continueRender(h));
}
export const Root: React.FC = () => <>
  <Composition id="DigHole" component={Dig} durationInFrames={DUR} fps={FPS} width={1920} height={1080} />
  <Composition id="ThumbA" component={ThumbA} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  <Composition id="ThumbB" component={ThumbB} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  <Composition id="ThumbC" component={ThumbC} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  <Composition id="ThumbF1" component={ThumbF1} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  <Composition id="ThumbF2" component={ThumbF2} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  <Composition id="ThumbF3" component={ThumbF3} durationInFrames={1} fps={FPS} width={1920} height={1080} />
</>;
