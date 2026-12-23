import React from 'react';
import {Composition} from 'remotion';
import {MasGrande, mgFrames} from './MasGrande';
export const RootMasGrande: React.FC = () => (<><Composition id="MasGrande" component={MasGrande} durationInFrames={mgFrames(60)} fps={60} width={1920} height={1080} /></>);
