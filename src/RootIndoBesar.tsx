import React from 'react';
import {Composition} from 'remotion';
import {IndoBesar, ibFrames} from './IndoBesar';
export const RootIndoBesar: React.FC = () => (<><Composition id="IndoBesar" component={IndoBesar} durationInFrames={ibFrames(60)} fps={60} width={1920} height={1080} /></>);
