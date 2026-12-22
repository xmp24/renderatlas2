import React from 'react';
import {Composition} from 'remotion';
import {Colors, TL} from './Colors';
import red from './red_tl.json';
import blue from './blue_tl.json';
import green from './green_tl.json';
import earth from './earth_tl.json';
import {EarthWrap, ETL} from './EarthWrap';
export const RootColors: React.FC = () => <>
  <Composition id="Red" component={Colors as any} durationInFrames={(red as any).total} fps={60} width={1920} height={1080} defaultProps={{tl: red as unknown as TL}} />
  <Composition id="Blue" component={Colors as any} durationInFrames={(blue as any).total} fps={60} width={1920} height={1080} defaultProps={{tl: blue as unknown as TL}} />
  <Composition id="Green" component={Colors as any} durationInFrames={(green as any).total} fps={60} width={1920} height={1080} defaultProps={{tl: green as unknown as TL}} />
  <Composition id="Earth" component={EarthWrap as any} durationInFrames={(earth as any).total} fps={60} width={1920} height={1080} defaultProps={{tl: earth as unknown as ETL}} />
</>;
