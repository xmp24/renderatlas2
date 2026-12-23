import React from 'react'; import {Composition} from 'remotion'; import {Video} from './Video'; import {T} from './map'; import {loadFonts} from './fonts';
loadFonts();
export const Root: React.FC = () => <Composition id="Self" component={Video} durationInFrames={T.total} fps={60} width={1920} height={1080} />;
