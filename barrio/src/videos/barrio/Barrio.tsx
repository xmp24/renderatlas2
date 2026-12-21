// "La última barra de pan": tus personajes de El Barrio en la ciudad 3D. Una cámara continua, 60 fps, sin voz.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import { World3D } from "./world3d";
import { TRACK, T_END } from "./story3d";
import { loadCast } from "./cast3d";
import { MotionBlurEffect } from "./motionblur";
import { AOEffect } from "./aofx";
import "@fontsource/archivo-black/latin-400.css";

export const FPS = 60;
export const BARRIO_FRAMES = Math.round(T_END * FPS);
let WORLD: World3D | null = null;
const camOf = (t: number) => { const c = TRACK.at(t); return { pos: c.pos, look: c.at, fov: c.fov, roll: c.roll }; };

const Inner: React.FC<{ t: number }> = ({ t }) => {
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => (WORLD ??= new World3D()), []);
  const ip = getInputProps() as any;
  const fx = useMemo(() => ({
    ao: new AOEffect({ radius: 0.9, intensity: 1.6, bias: 0.15, samples: 12, tint: [0.25, 0.22, 0.32] }),
    mblur: new MotionBlurEffect({ taps: 10, maxPx: 22, gain: 0.5 }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 0.95, luminanceSmoothing: 0.25, mipmapBlur: true, radius: 0.65 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    vig: new VignetteEffect({ offset: 0.32, darkness: 0.38 }),
  }), []);
  const cam = camera as THREE.PerspectiveCamera;
  const c = ip.cam ? { pos: ip.cam.pos, at: ip.cam.at, fov: ip.cam.fov, roll: 0 } : TRACK.at(t);
  cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.fov = c.fov; cam.near = 0.05; cam.far = 6000; cam.up.set(0, 1, 0);
  const focus = new THREE.Vector3(c.at[0], c.at[1], c.at[2]);
  cam.lookAt(focus); if (c.roll) cam.rotateZ(c.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.localClippingEnabled = true;
  world.pose(t, scene, gl, cam, focus);
  fx.ao.setCam(cam);
  fx.mblur.update2(cam, camOf(t - 1 / FPS), camOf(t + 1 / FPS));
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {ip.nopost ? null : (
        <EffectComposer multisampling={4}>
          <primitive object={fx.ao} dispose={null} />
          <primitive object={fx.mblur} dispose={null} />
          <primitive object={fx.bloom} dispose={null} />
          <primitive object={fx.tone} dispose={null} />
          <primitive object={fx.vig} dispose={null} />
        </EffectComposer>
      )}
    </>
  );
};

const Question: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.max(0, Math.min(1, (t - 56.3) / 0.35)); if (k <= 0) return null;
  const s = 0.6 + 0.4 * (1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ transform: `scale(${s})`, opacity: k, textAlign: "center", fontFamily: "Archivo Black", fontSize: 104, lineHeight: 1.05, color: "#fff",
        WebkitTextStroke: "12px #1a1020", paintOrder: "stroke fill", textShadow: "6px 9px 2px rgba(8,5,12,0.85)", padding: "0 60px" }}>
        ¿QUIÉN SE<br />MERECÍA<br /><span style={{ color: "#ffc93a" }}>LA BARRA?</span>
      </div>
    </AbsoluteFill>
  );
};

export const BarrioShort: React.FC = () => {
  const f = useCurrentFrame(), ip = getInputProps() as any;
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender("personajes y fuente", { timeoutInMilliseconds: 300000 }));
  useEffect(() => { Promise.all([loadCast(), document.fonts.load('400 104px "Archivo Black"').catch(() => null)]).then(() => { setReady(true); continueRender(h); }).catch((e) => { console.error(e); continueRender(h); }); }, [h]);
  const t = ip.t !== undefined ? ip.t + f / FPS : f / FPS;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {ready ? (
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 6000 }}>
          <Inner t={t} />
        </ThreeCanvas>
      ) : null}
      {ip.noq ? null : <Question t={t} />}
    </AbsoluteFill>
  );
};
