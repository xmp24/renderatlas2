import React from 'react';
import {Composition} from 'remotion';
import {Lang, LANG_FRAMES} from './Lang';
import {Thumb} from './Thumb';
import {loadFonts} from './fonts';
loadFonts();
export const Root: React.FC = () => (<>
  <Composition id="Idiomas" component={Lang} durationInFrames={LANG_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="IdiomasMap" component={Lang} defaultProps={{mapOnly: true}} durationInFrames={LANG_FRAMES} fps={60} width={1920} height={1080} />
  {[1, 2, 3].map((v) => <Composition key={v} id={`Thumb${v}`} component={Thumb} defaultProps={{v}} durationInFrames={1} fps={60} width={1280} height={720} />)}
</>);
