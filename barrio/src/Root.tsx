import React from "react";
import { Composition } from "remotion";
import { BarrioShort, BARRIO_FRAMES } from "./videos/barrio/Barrio";
import { IdiomasShort, IDIOMAS_FRAMES } from "./videos/barrio/Idiomas";
export const Root: React.FC = () => (
  <>
    <Composition id="BarrioShort" component={BarrioShort} durationInFrames={BARRIO_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="IdiomasShort" component={IdiomasShort} durationInFrames={IDIOMAS_FRAMES} fps={60} width={1080} height={1920} />
  </>
);
