// PARTE 3 de "¿Y si pudieras leer la mente?" (escenas 6–8, 3:15–… del episodio). Mismo motor y look que la parte 1 (Mente.tsx):
// sets horneados, AgX + exposición y look de luz.json POR SET (la calle con su propia exposición), grading global, AO, rayo de sol,
// motion blur, bloom, viñeta. Bocadillos blancos (dice), nubes moradas con brillo (piensa) y el murmullo de nubecitas de la escena 6.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { Effect, BlendFunction, BloomEffect, VignetteEffect } from "postprocessing";
import { WorldP3, SetK } from "./worldP3";
import { T_END, T_NEGRO, LINES, PREGUNTA, MURMURS, MURMUR_CUT, Line, Murmur } from "./storyP3";
import { camAtP3 as camAt, anchorOf, headOf } from "./shotsP3";
import { loadCast } from "../cast3d";
import { MotionBlurEffect } from "../motionblur";
import { SunShaftEffect, AIR } from "../air";
import { AOEffect } from "../aofx";
import { loadSets, COCINA_LUZ, LUZ_SETS } from "../setCocina";
import { ExposureEffect, GradeEffect, GRADE_DEF, AgXLookEffect, LOOK_COCINA, lookDe } from "../grade";
import "@fontsource/archivo-black/latin-400.css";

export const FPS = 60;
const NOOP = new Effect("noop", "void mainImage(const in vec4 i, const in vec2 uv, out vec4 o){ o = i; }");
export const P3_FRAMES = Math.round(T_END * FPS);
let WORLD: WorldP3 | null = null;
let CIELO: THREE.Texture | null = null;
const loadCielo = () => new THREE.TextureLoader().loadAsync(staticFile("barrio/sets/calle_cielo.png")).then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; CIELO = t; }).catch(() => null);
const camOf = (t: number, ref: number) => { const c = camAt(t, ref); return { pos: c.pos, look: c.at, fov: c.fov, roll: c.roll }; };
/** exposición por set: cada uno la de su luz.json (la calle 2^1,2; cocina 2^2,5; el salón usa la de la cocina, como en la parte 1) */
const EXPO: Record<SetK, number> = { calle: LUZ_SETS.calle.renderer.toneMappingExposure, cocina: COCINA_LUZ.renderer.toneMappingExposure, salon: COCINA_LUZ.renderer.toneMappingExposure };

const Inner: React.FC<{ t: number }> = ({ t }) => {
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => (WORLD ??= new WorldP3()), []);
  const ip = getInputProps() as any;
  const fx = useMemo(() => ({
    shaft: new SunShaftEffect(),
    ao: new AOEffect({ radius: 0.9, intensity: 1.6, bias: 0.15, samples: 12, tint: [0.25, 0.22, 0.32] }),
    mblur: new MotionBlurEffect({ taps: 10, maxPx: 22, gain: 0.5 }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 1.6, luminanceSmoothing: 0.25, mipmapBlur: true, radius: 0.65 }),
    expo: new ExposureEffect(1), agx: new AgXLookEffect(...LOOK_COCINA), grade: new GradeEffect(GRADE_DEF),
    vig: new VignetteEffect({ offset: 0.32, darkness: 0.38 }),
  }), []);
  world.cielo = CIELO;
  const cam = camera as THREE.PerspectiveCamera;
  const c = ip.cam ? { pos: ip.cam.pos, at: ip.cam.at, fov: ip.cam.fov, roll: 0 } : camAt(t);
  cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.fov = c.fov; cam.near = 0.1; cam.far = 6000; cam.up.set(0, 1, 0);
  const focus = new THREE.Vector3(c.at[0], c.at[1], c.at[2]);
  cam.lookAt(focus); if (c.roll) cam.rotateZ(c.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.localClippingEnabled = true;
  if (ip.air) Object.assign(AIR, ip.air);
  const airOff = (ip.fxoff ?? []).includes("air"); world.airOff = airOff;
  const setK: SetK = ip.lookSet ?? WorldP3.setOf(c.pos as any);
  world.pose(t, scene, gl, cam, focus, setK);
  fx.expo.exposure = EXPO[setK] * Math.pow(2, (ip.ev ?? 0) + (setK === "calle" ? ip.evCalle ?? 0 : 0));
  fx.agx.look(...((ip.look ?? lookDe(LUZ_SETS[setK])) as [number, number]));
  fx.grade.set({ ...GRADE_DEF, ...(ip.grade ?? {}) });
  (fx.ao as any).uniforms.get("uIntensity").value = 0.7;
  fx.ao.setCam(cam);
  fx.shaft.setFrame(cam, world.air, setK === "cocina" && !airOff, t + 100);
  fx.mblur.update2(cam, camOf(t - 1 / FPS, t), camOf(t + 1 / FPS, t));
  const off = (k: string) => (ip.fxoff ?? []).includes(k);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {ip.nopost ? null : (
        <EffectComposer multisampling={4}>
          <primitive object={off("ao") ? NOOP : fx.ao} dispose={null} />
          <primitive object={airOff ? NOOP : fx.shaft} dispose={null} />
          <primitive object={off("mblur") ? NOOP : fx.mblur} dispose={null} />
          <primitive object={off("bloom") ? NOOP : fx.bloom} dispose={null} />
          <primitive object={fx.expo} dispose={null} />
          <primitive object={fx.agx} dispose={null} />
          <primitive object={fx.grade} dispose={null} />
          <primitive object={fx.vig} dispose={null} />
        </EffectComposer>
      )}
    </>
  );
};

const ease = (k: number) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
const project = (t: number, p: [number, number, number]) => {
  const c = camAt(t); const cam = new THREE.PerspectiveCamera(c.fov, 1920 / 1080, 0.05, 6000);
  cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.lookAt(c.at[0], c.at[1], c.at[2]); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam); return { x: (v.x * 0.5 + 0.5) * 1920, y: (-v.y * 0.5 + 0.5) * 1080, front: v.z < 1 && v.z > -1 };
};
const COL: Record<string, string> = { NICO: "#f2b51b", ABUELA: "#c8344f", PADRE: "#1d8a9a", HERMANA: "#f2902a", MADRE: "#d4508a", "TÍA": "#7a4fc4", PANADERO: "#b8762a", VECINA: "#3f9a52", "TÍO": "#4a6ab8" };
const MX = 1920 * 0.04 + 10, MY = 1080 * 0.04;
/** bocadillo (dice) o nube (piensa) — como la parte 1; el texto se escribe según t − t0 (no se reinicia al cortar); siempre ≥ 4 % dentro del cuadro */
const LineView: React.FC<{ b: Line; t: number }> = ({ b, t }) => {
  if (t < b.t0 || t > b.t1) return null;
  const kin = Math.min(1, (t - b.t0) / 0.25), kout = Math.min(1, (b.t1 - t) / 0.15), s = 0.4 + 0.6 * ease(kin);
  const an = anchorOf(b, t); const a = an ? project(t, an) : null;
  const Wd = Math.min(760, 260 + b.text.length * 15);
  const th = !!b.think, fsz = th ? 40 : 42, cpl = Math.max(8, Math.floor((Wd - (th ? 80 : 64)) / (fsz * 0.58))), nl = Math.ceil((b.text.length * 1.05) / cpl);
  const hgt = (th ? 70 : 44) + 12 + (th ? 40 : 36) + 42 + nl * fsz * 1.12 + 8;   // alto del bocadillo completo + rabo
  const ax = a && a.front ? a.x : 960, ay = a && a.front ? a.y : 420;
  const x = Math.max(MX + Wd / 2, Math.min(1920 - MX - Wd / 2, ax));
  const y = Math.max(MY + hgt, Math.min(1080 - MY - 10, ay));
  const tailX = Math.max(-Wd / 2 + 50, Math.min(Wd / 2 - 50, ax - x));
  const typed = Math.min(b.text.length, Math.ceil(((t - b.t0) / Math.max(0.5, Math.min(1.3, (b.t1 - b.t0) * 0.55))) * b.text.length));
  const ink = th ? "#3a1f7a" : "#1a1020", bg = th ? "#f1e9ff" : "#fffdf7";
  return (
    <div style={{ position: "absolute", zIndex: 5, left: x - Wd / 2, top: y, width: Wd, transform: `translateY(-100%) translateY(-${th ? 70 : 44}px) scale(${s})`, transformOrigin: `${Wd / 2 + tailX}px 115%`, opacity: kout }}>
      <div style={{ background: bg, border: `6px solid ${ink}`, borderRadius: th ? 60 : 30, padding: th ? "18px 34px 22px" : "16px 26px 20px", boxShadow: th ? "0 0 40px rgba(150,90,255,0.65), 7px 10px 0 rgba(20,8,40,0.45)" : "7px 10px 0 rgba(10,6,16,0.5)", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
          <div style={{ fontFamily: "Archivo Black", fontSize: 24, color: "#fff", background: COL[b.who] ?? "#333", padding: "3px 12px", borderRadius: 9, border: `3px solid ${ink}` }}>{b.who}</div>
          {th ? <div style={{ fontFamily: "Archivo Black", fontSize: 22, color: "#7a4ad8", letterSpacing: 1 }}>PIENSA…</div> : null}
        </div>
        <div style={{ fontFamily: "Archivo Black", fontSize: fsz, color: ink, lineHeight: 1.12, minHeight: 46 }}>{b.text.slice(0, Math.max(0, typed))}</div>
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
/** nubecita del murmullo (escena 6): pop 10 f con rebote, leve vaivén; ancladas a una cabeza o fijas en pantalla */
const MurmurView: React.FC<{ m: Murmur; t: number; i: number }> = ({ m, t, i }) => {
  const t1 = Math.min(m.t1, MURMUR_CUT); if (t < m.t0 || t > t1) return null;
  let px: number, py: number;
  if (m.rol) { const hd = headOf(m.rol, t); if (!hd) return null; const a = project(t, [hd[0] + m.off![0], hd[1] + m.off![1], hd[2] + m.off![2]]); if (!a.front || a.x < -100 || a.x > 2020 || a.y < -100 || a.y > 1180) return null; px = a.x; py = a.y; }
  else { px = m.sx! * 1920; py = m.sy! * 1080; }
  const f = (t - m.t0) * 60, fo = (t1 - t) * 60;
  const sc = (f < 4 ? 0.3 + 0.7 * f / 4 : f < 7 ? 1 + 0.12 * (f - 4) / 3 : f < 10 ? 1.12 - 0.12 * (f - 7) / 3 : 1) * (fo < 6 ? Math.max(0.2, fo / 6) : 1);
  const W = 64 + m.text.length * 19, Hh = 86, OV = 1.13;   // ancho medido (Archivo Black 30 px ≈ 19 px/carácter + relleno); OV = rebote del pop
  px += Math.sin(t * 2.3 + i) * 10; py += Math.cos(t * 1.9 + i * 2) * 6;
  const x = Math.max(MX + (W * OV) / 2 + 6, Math.min(1920 - MX - (W * OV) / 2 - 6, px)), y = Math.max(MY + (Hh * OV) / 2 + 6, Math.min(1080 - MY - (Hh * OV) / 2 - 6, py));
  // el bocadillo de Nico («¡Fuera de mi cabeza!», franja superior central) va encima y legible: las nubes que caen debajo se apartan y se atenúan
  const nico = t > 13.95 && t < 15.65, under = nico && Math.abs(x - 960) < 360 + W / 2 && y < 330 + Hh / 2;
  return (
    <div style={{ position: "absolute", left: x - W / 2, top: y - Hh / 2, width: W, height: Hh, transform: `scale(${sc}) rotate(${Math.sin(i * 1.7) * 3}deg)`, opacity: Math.min(1, f / 3, Math.max(0, fo) / 4) * (under ? 0.25 : 0.97), zIndex: 1,
      background: "#f1e9ff", border: "5px solid #3a1f7a", borderRadius: 46, boxShadow: "0 0 26px rgba(150,90,255,0.6), 5px 7px 0 rgba(20,8,40,0.4)", display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "Archivo Black", fontSize: 30, color: "#3a1f7a", whiteSpace: "nowrap", overflow: "hidden" }}>{m.text}</div>
  );
};
const BigText: React.FC<{ lines: string[]; k: number }> = ({ lines, k }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
    <div style={{ transform: `scale(${0.6 + 0.4 * ease(k)})`, opacity: Math.min(1, k * 2), textAlign: "center", fontFamily: "Archivo Black", fontSize: 120, lineHeight: 1.05, color: "#fff",
      WebkitTextStroke: "12px #1a1020", paintOrder: "stroke fill", textShadow: "6px 9px 2px rgba(8,5,12,0.85)", padding: "0 50px" }}>
      {lines.map((l, i) => <div key={i} style={{ color: i === lines.length - 1 ? "#ffc93a" : "#fff" }}>{l}</div>)}
    </div>
  </AbsoluteFill>
);
const Overlay: React.FC<{ t: number }> = ({ t }) => {
  const kq = t > PREGUNTA.t0 && t < PREGUNTA.t1 ? Math.min(1, (t - PREGUNTA.t0) / 0.3) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {MURMURS.map((m, i) => <MurmurView key={"m" + i} m={m} t={t} i={i} />)}
      {LINES.map((b, i) => <LineView key={i} b={b} t={t} />)}
      {kq > 0 ? <><AbsoluteFill style={{ background: `rgba(20,10,40,${0.35 * Math.min(1, kq)})` }} /><BigText lines={PREGUNTA.lines} k={kq} /></> : null}
      {t >= T_NEGRO ? <AbsoluteFill style={{ background: "#000" }} /> : null}
    </AbsoluteFill>
  );
};

export const MenteP3: React.FC<{ fps?: number }> = ({ fps }) => {
  const f = useCurrentFrame(), ip = getInputProps() as any;
  const [ready, setReady] = useState(false);
  const [hd] = useState(() => delayRender("parte 3: personajes, sets y fuente", { timeoutInMilliseconds: 300000 }));
  useEffect(() => { Promise.all([loadCast(), loadSets(), loadCielo(), document.fonts.load('400 104px "Archivo Black"').catch(() => null)]).then(() => { setReady(true); continueRender(hd); }).catch((e) => { console.error(e); continueRender(hd); }); }, [hd]);
  const fr = fps ?? FPS;
  const t = ip.t !== undefined ? ip.t + f / fr : f / fr;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {ready && t < T_NEGRO ? (
        <ThreeCanvas width={1920} height={1080} dpr={ip.dpr ?? 1} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 6000 }}>
          <Inner t={t} />
        </ThreeCanvas>
      ) : null}
      {ip.noq || !ready ? null : <Overlay t={t} />}
    </AbsoluteFill>
  );
};
