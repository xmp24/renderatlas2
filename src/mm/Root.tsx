import React from 'react';
import {Composition, Sequence, useCurrentFrame} from 'remotion';
import {Planet, TLS} from './Planet';
export const LANGS = ['en', 'es', 'ru', 'hi', 'id'];
export const BODIES = ['moon', 'mars'];
export const ORDER = BODIES.flatMap((b) => LANGS.map((l) => [b, l]));
export const SLOT = Math.ceil(Math.max(...BODIES.map((b) => TLS[b].frames)) / 2) * 2;
const Batch: React.FC = () => {
  let off = 0;
  return <>{ORDER.map(([b, l]) => {const f = SLOT; const s = <Sequence key={b + l} from={off} durationInFrames={f}><Planet body={b} lang={l} /></Sequence>; off += f; return s;})}</>;
};
export const Root: React.FC = () => (
  <>
    {ORDER.map(([b, l]) => <Composition key={b + l} id={`MM-${b}-${l}`} component={Planet} defaultProps={{body: b, lang: l}} durationInFrames={TLS[b].frames} fps={30} width={1080} height={1920} />)}
    <Composition id="MMAll" component={Batch} durationInFrames={ORDER.length * SLOT} fps={30} width={1080} height={1920} />
  </>
);
