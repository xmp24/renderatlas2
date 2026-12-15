import React from 'react';
import {Composition} from 'remotion';
import {FitPh, fitFrames} from './FitPh';
export const RootFitPh: React.FC = () => (<><Composition id="FitPh" component={FitPh} durationInFrames={fitFrames(60)} fps={60} width={1920} height={1080} /></>);
