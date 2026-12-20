import React from 'react';
import {Composition} from 'remotion';
import {FakeVideo, FAKE_FRAMES} from './Fake';
export const RootHosp: React.FC = () => (<>
  <Composition id="AsadoAR" component={FakeVideo} durationInFrames={FAKE_FRAMES} fps={60} width={1920} height={1080} />
</>);
