import React from "react";
import { Composition } from "remotion";
import { BarrioShort, BARRIO_FRAMES } from "./videos/barrio/Barrio";
import { IdiomasShort, IDIOMAS_FRAMES } from "./videos/barrio/Idiomas";
import { MenteEp1, MENTE_FRAMES } from "./videos/barrio/Mente";
export const Root: React.FC = () => (
  <>
    <Composition id="BarrioShort" component={BarrioShort} durationInFrames={BARRIO_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="MenteEp1" component={MenteEp1} durationInFrames={MENTE_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="IdiomasShort" component={IdiomasShort} durationInFrames={IDIOMAS_FRAMES} fps={60} width={1080} height={1920} />
  </>
);
