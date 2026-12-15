import React from 'react';
import {Composition} from 'remotion';
import {Names, namesFrames} from './Names';
export const RootNames: React.FC = () => (<>
  <Composition id="Names" component={Names} durationInFrames={namesFrames()} fps={60} width={1920} height={1080} />
</>);
