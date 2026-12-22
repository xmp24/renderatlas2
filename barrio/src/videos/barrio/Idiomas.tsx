// "La última barra de pan": tus personajes de El Barrio en la ciudad 3D. Una cámara continua, 60 fps, sin voz.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import { WorldIdiomas } from "./worldIdiomas";
import { TRACK, T_END, BUBBLES, TITLE, QUESTION, Bubble, bubbleAt } from "./storyIdiomas";
import { loadCast } from "./cast3d";
import { MotionBlurEffect } from "./motionblur";
import { AOEffect } from "./aofx";
import "@fontsource/archivo-black/latin-400.css";

export const FPS = 60;
export const IDIOMAS_FRAMES = Math.round(T_END * FPS);
let WORLD: WorldIdiomas | null = null;
const camOf = (t: number) => { const c = TRACK.at(t); return { pos: c.pos, look: c.at, fov: c.fov, roll: c.roll }; };

const Inner: React.FC<{ t: number }> = ({ t }) => {
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => (WORLD ??= new WorldIdiomas()), []);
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

const ease = (k: number) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
const BigText: React.FC<{ lines: string[]; k: number; accent?: number }> = ({ lines, k, accent = lines.length - 1 }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
    <div style={{ transform: `scale(${0.6 + 0.4 * ease(k)})`, opacity: Math.min(1, k * 2), textAlign: "center", fontFamily: "Archivo Black", fontSize: 100, lineHeight: 1.05, color: "#fff",
      WebkitTextStroke: "12px #1a1020", paintOrder: "stroke fill", textShadow: "6px 9px 2px rgba(8,5,12,0.85)", padding: "0 50px" }}>
      {lines.map((l, i) => <div key={i} style={{ color: i === accent ? "#ffc93a" : "#fff" }}>{l}</div>)}
    </div>
  </AbsoluteFill>
);
const project = (t: number, p: [number, number, number]) => {
  const c = TRACK.at(t); const cam = new THREE.PerspectiveCamera(c.fov, 1080 / 1920, 0.05, 6000);
  cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.lookAt(c.at[0], c.at[1], c.at[2]); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam); return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920, front: v.z < 1 };
};
const Flag: React.FC<{ c: string[] }> = ({ c }) => (
  <div style={{ display: "flex", width: 54, height: 36, borderRadius: 6, overflow: "hidden", border: "3px solid #1a1020", flexShrink: 0 }}>{c.map((x, i) => <div key={i} style={{ flex: 1, background: x }} />)}</div>
);
const BubbleView: React.FC<{ b: Bubble; t: number }> = ({ b, t }) => {
  if (t < b.t0 || t > b.t1) return null;
  const kin = Math.min(1, (t - b.t0) / 0.28), kout = Math.min(1, (b.t1 - t) / 0.18), s = 0.4 + 0.6 * ease(kin);
  const a = project(t, bubbleAt(b, t)); if (!a.front) return null;
  const W = 820, x = Math.max(40 + W / 2, Math.min(1080 - 40 - W / 2, a.x)), y = Math.max(330, Math.min(1500, a.y));
  const tailX = Math.max(-W / 2 + 60, Math.min(W / 2 - 60, a.x - x));
  const typed = Math.min(b.es.length, Math.floor(((t - b.t0 - 0.35) / 1.1) * b.es.length));
  return (
    <div style={{ position: "absolute", left: x - W / 2, top: y, width: W, transform: `translateY(-100%) translateY(-40px) scale(${s})`, transformOrigin: `${W / 2 + tailX}px 110%`, opacity: kout }}>
      <div style={{ background: "#fffdf7", border: "7px solid #1a1020", borderRadius: 34, padding: "22px 30px 26px", boxShadow: "8px 12px 0 rgba(10,6,16,0.55)", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 10 }}>
          <Flag c={b.flag} />
          <div style={{ fontFamily: "Archivo Black", fontSize: 30, color: "#fff", background: "#1a1020", padding: "4px 14px", borderRadius: 10, letterSpacing: 2 }}>{b.lang}</div>
        </div>
        <div style={{ fontFamily: "Archivo Black", fontSize: 34, color: "#8a8296", lineHeight: 1.15, marginBottom: 10 }}>{b.orig}</div>
        <div style={{ fontFamily: "Archivo Black", fontSize: 50, color: "#1a1020", lineHeight: 1.1, minHeight: 55 }}>{b.es.slice(0, Math.max(0, typed))}</div>
        <div style={{ position: "absolute", left: W / 2 + tailX - 30, bottom: -44, width: 0, height: 0, borderLeft: "30px solid transparent", borderRight: "30px solid transparent", borderTop: "44px solid #1a1020" }} />
        <div style={{ position: "absolute", left: W / 2 + tailX - 20, bottom: -30, width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: "31px solid #fffdf7" }} />
      </div>
    </div>
  );
};
const Overlay: React.FC<{ t: number }> = ({ t }) => {
  const kt = t > TITLE.t0 && t < TITLE.t1 ? Math.min(1, (t - TITLE.t0) / 0.35, (TITLE.t1 - t) / 0.25) : 0;
  const kq = Math.max(0, Math.min(1, (t - QUESTION.t0) / 0.35));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {BUBBLES.map((b, i) => <BubbleView key={i} b={b} t={t} />)}
      {kt > 0 ? <BigText lines={TITLE.lines} k={kt} /> : null}
      {kq > 0 ? <BigText lines={QUESTION.lines} k={kq} /> : null}
    </AbsoluteFill>
  );
};

export const IdiomasShort: React.FC = () => {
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
      {ip.noq ? null : <Overlay t={t} />}
    </AbsoluteFill>
  );
};
