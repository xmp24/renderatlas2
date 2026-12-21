import React from 'react';
import {Composition} from 'remotion';
import {FakeVideo, FAKE_FRAMES, FakeThumb} from './Fake';
export const RootHosp: React.FC = () => (<>
  <Composition id="AsadoAR" component={FakeVideo} durationInFrames={FAKE_FRAMES} fps={60} width={1920} height={1080} />
  <Composition id="Thumb" component={FakeThumb as any} durationInFrames={60} fps={60} width={1920} height={1080} defaultProps={{host: 'US', bg: 'church', left: [], right: [], variant: 1}} />
</>);
