import React from 'react';
import {Composition} from 'remotion';
import {A8, a8Frames} from './A8';
export const RootA8: React.FC = () => (<>
  <Composition id="A84" component={A8} durationInFrames={a8Frames('a84')} fps={30} width={1920} height={1080} defaultProps={{audio: false, v: 'a84'}} />
  <Composition id="A85" component={A8} durationInFrames={a8Frames('a85')} fps={30} width={1920} height={1080} defaultProps={{audio: false, v: 'a85'}} />
</>);
