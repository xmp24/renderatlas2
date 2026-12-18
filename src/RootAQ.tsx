import React from 'react';
import {Composition} from 'remotion';
import {AQ, aqFrames} from './AQ';
export const RootAQ: React.FC = () => (<>
  <Composition id="AQN" component={AQ} durationInFrames={aqFrames('aq')} fps={30} width={1920} height={1080} defaultProps={{audio: false, v: 'aq'}} />
</>);
