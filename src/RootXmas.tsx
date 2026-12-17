import React from 'react';
import {Composition} from 'remotion';
import {XmasUSA, XMAS_FRAMES} from './XmasUSA';
export const RootXmas: React.FC = () => (<>
  <Composition id="XmasUSA" component={XmasUSA} durationInFrames={XMAS_FRAMES} fps={60} width={1920} height={1080} />
</>);
