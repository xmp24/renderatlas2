// v1 composition: 1920x1080 @ 60 fps. One 3D canvas (the current shot, hard cuts), post chain with our new ink
// lines and grade, then the 2D overlays (inserts, day chips, iris, closing question).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import { World } from "./world";
import { TRACKS, T_END, shotAt, insertAt, SHOTS } from "./story";
import { MotionBlurEffect } from "./motionblur";
import { AOEffect } from "./aofx";
import { InkEffect, GradeEffect } from "./look";
import { loadProps } from "./props";
import { ClockCard, TicketCard, DayChip, Iris, Question } from "./Inserts";
import "@fontsource/archivo-black/latin-400.css";
import "@fontsource/caveat/latin-700.css";

export const FPS = 60, W = 1920, H = 1080;
export const V1_FRAMES = Math.round(T_END * FPS);

let WORLD: World | null = null;
const camOf = (id: string, t: number) => { const c = TRACKS[id].at(t); return { pos: c.pos, look: c.at, fov: c.fov, roll: c.roll }; };

const Inner: React.FC<{ id: string; t: number }> = ({ id, t }) => {
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => (WORLD ??= new World()), []);
  const ip = getInputProps() as any; (globalThis as any).__dbg = ip.dbg;
  const fx = useMemo(() => ({
    ao: new AOEffect({ radius: 0.9, intensity: 1.5, bias: 0.15, samples: 12, tint: [0.2, 0.24, 0.32] }),
    ink: new InkEffect({ width: 1.4, thresh: 0.05, strength: 0.8 }),
    mblur: new MotionBlurEffect({ taps: 10, maxPx: 26, gain: 0.5 }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 0.95, luminanceSmoothing: 0.25, mipmapBlur: true, radius: 0.65 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    grade: new GradeEffect(),
    vig: new VignetteEffect({ offset: 0.3, darkness: 0.45 }),
  }), []);
  const sh = SHOTS.find((s) => s.id === id)!;
  const cam = camera as THREE.PerspectiveCamera;
  const c = ip.cam ? { pos: ip.cam.pos, at: ip.cam.at, fov: ip.cam.fov, roll: 0 } : TRACKS[id].at(t);
  cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.fov = c.fov; cam.near = sh.near ?? 0.08; cam.far = 6000; cam.up.set(0, 1, 0);
  const focus = new THREE.Vector3(c.at[0], c.at[1], c.at[2]);
  cam.lookAt(focus); if (c.roll) cam.rotateZ(c.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping;
  world.pose(id, t, scene, gl, cam, focus);
  if (ip.dbg) console.log("CAM", id, t.toFixed(2), JSON.stringify(c));
  fx.ao.setCam(cam); fx.ink.setCam(cam);
  fx.mblur.update2(cam, camOf(id, t - 1 / FPS), camOf(id, t + 1 / FPS));
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {ip.nopost ? null : (
        <EffectComposer multisampling={4}>
          <primitive object={fx.ao} dispose={null} />
          <primitive object={fx.ink} dispose={null} />
          <primitive object={fx.mblur} dispose={null} />
          <primitive object={fx.bloom} dispose={null} />
          <primitive object={fx.tone} dispose={null} />
          <primitive object={fx.grade} dispose={null} />
          <primitive object={fx.vig} dispose={null} />
        </EffectComposer>
      )}
    </>
  );
};

const useReady = () => {
  const [h] = useState(() => delayRender("fonts + props"));
  useEffect(() => {
    Promise.all([document.fonts.load('400 80px "Archivo Black"'), document.fonts.load('700 70px "Caveat"'), loadProps()])
      .then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
  }, [h]);
};

export const V1: React.FC = () => {
  const f = useCurrentFrame(), ip = getInputProps() as any;
  useReady();
  const [ok, setOk] = useState(false);
  useEffect(() => { loadProps().then(() => setOk(true)); }, []);
  const t = ip.t !== undefined ? ip.t + f / FPS : f / FPS;
  const ins = insertAt(t);
  const sh = shotAt(t);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {ok && !ins && (
        <ThreeCanvas width={W} height={H} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.08, far: 6000 }}>
          <Inner id={ip.shot ?? sh.id} t={t} />
        </ThreeCanvas>
      )}
      {ins && ins.kind === "clock" && <ClockCard ins={ins} t={t} />}
      {ins && ins.kind === "ticket" && <TicketCard ins={ins} t={t} />}
      <DayChip t={t} />
      <Iris t={t} tc={23.55} />
      <Question t={t} t0={56.9} />
      {ip.audio ? <Audio src={staticFile("mix.wav")} /> : null}
    </AbsoluteFill>
  );
};
