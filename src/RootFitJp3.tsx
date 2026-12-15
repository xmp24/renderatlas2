import React from 'react';
import {Composition} from 'remotion';
import {FitJp3, fitFrames} from './FitJp3';
export const RootFitJp3: React.FC = () => (<><Composition id="FitJp3" component={FitJp3} durationInFrames={fitFrames(60)} fps={60} width={1920} height={1080} /></>);
