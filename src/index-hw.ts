import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {UsaWar, warFrames} from './UsaWar';
const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, {id: 'UsaWar', component: UsaWar, durationInFrames: warFrames(60), fps: 60, width: 1920, height: 1080}));
registerRoot(Root);
