import React from 'react';
import {Composition} from 'remotion';
import {XmasARG, XMAS_FRAMES} from './XmasARG';
export const RootXmas: React.FC = () => (<>
  <Composition id="XmasARG" component={XmasARG} durationInFrames={XMAS_FRAMES} fps={60} width={1920} height={1080} />
</>);
