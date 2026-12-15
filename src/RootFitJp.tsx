import React from 'react';
import {Composition} from 'remotion';
import {FitJp, fitFrames} from './FitJp';
export const RootFitJp: React.FC = () => (<><Composition id="FitJp" component={FitJp} durationInFrames={fitFrames(60)} fps={60} width={1920} height={1080} /></>);
