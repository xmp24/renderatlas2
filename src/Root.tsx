import React from 'react';
import {Composition} from 'remotion';
import {Main, Thumbs} from './Main';
import {T} from './data';
import {loadFonts} from './fonts';
loadFonts();
export const Root: React.FC = () => <><Composition id="LostStates" component={Main} durationInFrames={T.total} fps={60} width={1920} height={1080} /><Composition id="Thumbs" component={Thumbs} durationInFrames={3} fps={60} width={1920} height={1080} /></>;
