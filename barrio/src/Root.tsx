import React from "react";
import { Composition } from "remotion";
import { BarrioShort, BARRIO_FRAMES } from "./videos/barrio/Barrio";
import { IdiomasShort, IDIOMAS_FRAMES } from "./videos/barrio/Idiomas";
import { MenteEp1, MENTE_FRAMES } from "./videos/barrio/Mente";
import { MenteP3, P3_FRAMES } from "./videos/barrio/parte3/MenteP3";
export const Root: React.FC = () => (
  <>
    <Composition id="BarrioShort" component={BarrioShort} durationInFrames={BARRIO_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="MenteEp1" component={MenteEp1} durationInFrames={MENTE_FRAMES} fps={60} width={1920} height={1080} />
    {/* preview de revisión (PIPELINE: nada de 1080p60 hasta el final): 30 fps; renderizar con --scale=0.5 → 960×540 */}
    <Composition id="MenteEp1Preview" component={MenteEp1} defaultProps={{ fps: 30 }} durationInFrames={Math.round(MENTE_FRAMES / 2)} fps={30} width={1920} height={1080} />
    {/* parte 3 (escenas 6–8): final 60 fps y preview 30 fps (--scale=0.5 → 960×540) */}
    <Composition id="MenteP3" component={MenteP3} durationInFrames={P3_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="MenteP3Preview" component={MenteP3} defaultProps={{ fps: 30 }} durationInFrames={Math.round(P3_FRAMES / 2)} fps={30} width={1920} height={1080} />
    <Composition id="IdiomasShort" component={IdiomasShort} durationInFrames={IDIOMAS_FRAMES} fps={60} width={1080} height={1920} />
  </>
);
