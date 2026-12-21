// "La última barra de pan": tus personajes de El Barrio en la ciudad 3D. Una cámara continua, 60 fps, sin voz.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import { WorldMente } from "./worldMente";
import { camAt, CUTS, T_END, LINES, TITLE, Line } from "./storyMente";
import { loadCast } from "./cast3d";
import { MotionBlurEffect } from "./motionblur";
import { AOEffect } from "./aofx";
import "@fontsource/archivo-black/latin-400.css";

export const FPS = 60;
export const MENTE_FRAMES = Math.round(T_END * FPS);
let WORLD: WorldMente | null = null;
const camOf = (t: number, ref: number) => { const c = camAt(t, ref); return { pos: c.pos, look: c.at, fov: c.fov, roll: c.roll }; };

const Inner: React.FC<{ t: number }> = ({ t }) => {
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => (WORLD ??= new WorldMente()), []);
  const ip = getInputProps() as any;
  const fx = useMemo(() => ({
    ao: new AOEffect({ radius: 0.9, intensity: 1.6, bias: 0.15, samples: 12, tint: [0.25, 0.22, 0.32] }),
    mblur: new MotionBlurEffect({ taps: 10, maxPx: 22, gain: 0.5 }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 0.95, luminanceSmoothing: 0.25, mipmapBlur: true, radius: 0.65 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    vig: new VignetteEffect({ offset: 0.32, darkness: 0.38 }),
  }), []);
  const cam = camera as THREE.PerspectiveCamera;
  const c = ip.cam ? { pos: ip.cam.pos, at: ip.cam.at, fov: ip.cam.fov, roll: 0 } : camAt(t);
  cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.fov = c.fov; cam.near = 0.05; cam.far = 6000; cam.up.set(0, 1, 0);
  const focus = new THREE.Vector3(c.at[0], c.at[1], c.at[2]);
  cam.lookAt(focus); if (c.roll) cam.rotateZ(c.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.localClippingEnabled = true;
  world.pose(t, scene, gl, cam, focus);
  fx.ao.setCam(cam);
  fx.mblur.update2(cam, camOf(t - 1 / FPS, t), camOf(t + 1 / FPS, t));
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
    <div style={{ transform: `scale(${0.6 + 0.4 * ease(k)})`, opacity: Math.min(1, k * 2), textAlign: "center", fontFamily: "Archivo Black", fontSize: 120, lineHeight: 1.05, color: "#fff",
      WebkitTextStroke: "12px #1a1020", paintOrder: "stroke fill", textShadow: "6px 9px 2px rgba(8,5,12,0.85)", padding: "0 50px" }}>
      {lines.map((l, i) => <div key={i} style={{ color: i === accent ? "#ffc93a" : "#fff" }}>{l}</div>)}
    </div>
  </AbsoluteFill>
);
const project = (t: number, p: [number, number, number]) => {
  const c = camAt(t); const cam = new THREE.PerspectiveCamera(c.fov, 1920 / 1080, 0.05, 6000);
  cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.lookAt(c.at[0], c.at[1], c.at[2]); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam); return { x: (v.x * 0.5 + 0.5) * 1920, y: (-v.y * 0.5 + 0.5) * 1080, front: v.z < 1 };
};
const COL: Record<string, string> = { NICO: "#f2b51b", ABUELA: "#c8344f", PADRE: "#1d8a9a", HERMANA: "#f2902a", ABUELO: "#8a8f3c" };
const LineView: React.FC<{ b: Line; t: number }> = ({ b, t }) => {
  if (t < b.t0 || t > b.t1) return null;
  const kin = Math.min(1, (t - b.t0) / 0.25), kout = Math.min(1, (b.t1 - t) / 0.15), s = 0.4 + 0.6 * ease(kin);
  const a = project(t, b.at); if (!a.front) return null;
  const Wd = Math.min(760, 260 + b.text.length * 15), x = Math.max(30 + Wd / 2, Math.min(1890 - Wd / 2, a.x)), y = Math.max(250, Math.min(820, a.y));
  const tailX = Math.max(-Wd / 2 + 50, Math.min(Wd / 2 - 50, a.x - x));
  const typed = Math.min(b.text.length, Math.ceil(((t - b.t0) / Math.max(0.5, Math.min(1.3, (b.t1 - b.t0) * 0.55))) * b.text.length));
  const th = !!b.think, ink = th ? "#3a1f7a" : "#1a1020", bg = th ? "#f1e9ff" : "#fffdf7";
  return (
    <div style={{ position: "absolute", left: x - Wd / 2, top: y, width: Wd, transform: `translateY(-100%) translateY(-${th ? 70 : 44}px) scale(${s})`, transformOrigin: `${Wd / 2 + tailX}px 115%`, opacity: kout }}>
      <div style={{ background: bg, border: `6px solid ${ink}`, borderRadius: th ? 60 : 30, padding: th ? "18px 34px 22px" : "16px 26px 20px", boxShadow: th ? "0 0 40px rgba(150,90,255,0.65), 7px 10px 0 rgba(20,8,40,0.45)" : "7px 10px 0 rgba(10,6,16,0.5)", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
          <div style={{ fontFamily: "Archivo Black", fontSize: 24, color: "#fff", background: COL[b.who] ?? "#333", padding: "3px 12px", borderRadius: 9, border: `3px solid ${ink}` }}>{b.who}</div>
          {th ? <div style={{ fontFamily: "Archivo Black", fontSize: 22, color: "#7a4ad8", letterSpacing: 1 }}>PIENSA…</div> : null}
        </div>
        <div style={{ fontFamily: "Archivo Black", fontSize: th ? 40 : 42, color: ink, lineHeight: 1.12, minHeight: 46 }}>{b.text.slice(0, Math.max(0, typed))}</div>
        {th ? (<>
          <div style={{ position: "absolute", left: Wd / 2 + tailX - 22, bottom: -40, width: 34, height: 34, borderRadius: 30, background: bg, border: `5px solid ${ink}` }} />
          <div style={{ position: "absolute", left: Wd / 2 + tailX - 10, bottom: -70, width: 18, height: 18, borderRadius: 20, background: bg, border: `4px solid ${ink}` }} />
        </>) : (<>
          <div style={{ position: "absolute", left: Wd / 2 + tailX - 26, bottom: -40, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderTop: `40px solid ${ink}` }} />
          <div style={{ position: "absolute", left: Wd / 2 + tailX - 17, bottom: -27, width: 0, height: 0, borderLeft: "17px solid transparent", borderRight: "17px solid transparent", borderTop: `28px solid ${bg}` }} />
        </>)}
      </div>
    </div>
  );
};
const Overlay: React.FC<{ t: number }> = ({ t }) => {
  const kt = t > TITLE.t0 && t < TITLE.t1 ? Math.min(1, (t - TITLE.t0) / 0.3, (TITLE.t1 - t) / 0.25) : 0;
  let flash = 0; for (const c of CUTS) { const u = t - c; if (u > -0.12 && u < 0.3) flash = Math.max(flash, u < 0 ? (u + 0.12) / 0.12 : 1 - u / 0.3); }
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {flash > 0 ? <AbsoluteFill style={{ background: `radial-gradient(circle, rgba(255,255,255,${flash}) 0%, rgba(200,160,255,${flash * 0.9}) 70%)` }} /> : null}
      {LINES.map((b, i) => <LineView key={i} b={b} t={t} />)}
      {kt > 0 ? <BigText lines={TITLE.lines} k={kt} /> : null}
    </AbsoluteFill>
  );
};

export const MenteEp1: React.FC = () => {
  const f = useCurrentFrame(), ip = getInputProps() as any;
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender("personajes y fuente", { timeoutInMilliseconds: 300000 }));
  useEffect(() => { Promise.all([loadCast(), document.fonts.load('400 104px "Archivo Black"').catch(() => null)]).then(() => { setReady(true); continueRender(h); }).catch((e) => { console.error(e); continueRender(h); }); }, [h]);
  const t = ip.t !== undefined ? ip.t + f / FPS : f / FPS;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {ready ? (
        <ThreeCanvas width={1920} height={1080} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 6000 }}>
          <Inner t={t} />
        </ThreeCanvas>
      ) : null}
      {ip.noq ? null : <Overlay t={t} />}
    </AbsoluteFill>
  );
};
