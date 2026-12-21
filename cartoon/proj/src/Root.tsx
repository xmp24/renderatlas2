import React from "react";
import { Composition } from "remotion";
import { V1, V1_FRAMES, FPS, W, H } from "./videos/v1/V1";
export const Root: React.FC = () => (
  <Composition id="TamanoV1" component={V1} durationInFrames={V1_FRAMES} fps={FPS} width={W} height={H} />
);
