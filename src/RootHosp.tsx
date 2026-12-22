import React from 'react';
import {Composition} from 'remotion';
import {Mundial, MUNDIAL_FRAMES} from './Mundial';
import {Thumb} from './Thumb';
export const RootHosp: React.FC = () => (<>
  <Composition id="Mundial" component={Mundial} durationInFrames={MUNDIAL_FRAMES} fps={60} width={1920} height={1080} />
  {[1, 2, 3].map((v) => <Composition key={v} id={`Thumb${v}`} component={Thumb} defaultProps={{v}} durationInFrames={1} fps={60} width={1920} height={1080} />)}
</>);
