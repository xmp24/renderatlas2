import React from 'react';
import {Composition} from 'remotion';
import {WhoStole, wsFrames} from './WhoStole';
export const RootWs: React.FC = () => (<><Composition id="WhoStole" component={WhoStole} durationInFrames={wsFrames()} fps={60} width={1920} height={1080} /></>);
