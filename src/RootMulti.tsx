import React from 'react';
import {Composition} from 'remotion';
import {MultiVideo} from './Multi';
import TS from './tl_school.json';
import TC from './tl_cruise.json';
import TK from './tl_cooking.json';
const tls: [string, any][] = [['School', TS], ['Cruise', TC], ['Cooking', TK]];
export const RootMulti: React.FC = () => (<>
  {tls.map(([id, tl]) => <Composition key={id} id={id} component={MultiVideo} defaultProps={{tl}} durationInFrames={tl.total} fps={60} width={1920} height={1080} />)}
</>);
