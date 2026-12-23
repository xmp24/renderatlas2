import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {T} from './data';
import {loadFonts} from './fonts';
loadFonts();
export const Root: React.FC = () => <Composition id="LostStates" component={Main} durationInFrames={T.total} fps={60} width={1920} height={1080} />;
