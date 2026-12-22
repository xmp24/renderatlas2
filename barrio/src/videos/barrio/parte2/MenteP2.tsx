// «¿Y si pudieras leer la mente?» — PARTE 2 (1:01–3:15). Mismo post que la parte 1 (AO, motion blur por plano, bloom, AgX con look, grading),
// pero exposición y look POR PLANO según su set (calle 2^1,2 · panadería 2^2,6 · estadio 2^−0,3, de cada luz.json).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { Effect, BlendFunction, BloomEffect, VignetteEffect } from "postprocessing";
import { WorldP2 } from "./worldP2";
import { T_END, LINES, Line, ONO_T, bikeAt } from "./storyP2";
import { camAtP2 as camAt, anchorOf, setAt, SHOTLIST } from "./shotsP2";
import { loadCast } from "../cast3d";
import { MotionBlurEffect } from "../motionblur";
import { AOEffect } from "../aofx";
import { loadSetsP2, EXP_P2, LOOK_P2 } from "./setsP2";
import { ExposureEffect, GradeEffect, GRADE_DEF, AgXLookEffect } from "../grade";
import "@fontsource/archivo-black/latin-400.css";

export const FPS = 60;
const NOOP = new Effect("noop", "void mainImage(const in vec4 i, const in vec2 uv, out vec4 o){ o = i; }");
export const MENTE_P2_FRAMES = Math.round(T_END * FPS);
let WORLD: WorldP2 | null = null;
const camOf = (t: number, ref: number) => { const c = camAt(t, ref); return { pos: c.pos, look: c.at, fov: c.fov, roll: c.roll }; };

const Inner: React.FC<{ t: number }> = ({ t }) => {
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => (WORLD ??= new WorldP2()), []);
  const ip = getInputProps() as any;
  const fx = useMemo(() => ({
    ao: new AOEffect({ radius: 0.9, intensity: 0.7, bias: 0.15, samples: 12, tint: [0.25, 0.22, 0.32] }),
    mblur: new MotionBlurEffect({ taps: 10, maxPx: 22, gain: 0.5 }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 1.6, luminanceSmoothing: 0.25, mipmapBlur: true, radius: 0.65 }),
    expo: new ExposureEffect(1), agx: new AgXLookEffect(1.2, 1.3), grade: new GradeEffect(GRADE_DEF), vig: new VignetteEffect({ offset: 0.32, darkness: 0.38 }),
  }), []);
  const cam = camera as THREE.PerspectiveCamera;
  const c = ip.cam ? { pos: ip.cam.pos, at: ip.cam.at, fov: ip.cam.fov, roll: 0 } : camAt(t);
  cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.fov = c.fov; cam.near = 0.1; cam.far = 6000; cam.up.set(0, 1, 0);
  const focus = new THREE.Vector3(c.at[0], c.at[1], c.at[2]);
  cam.lookAt(focus); if (c.roll) cam.rotateZ(c.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping;
  const sk: "calle" | "pan" | "estadio" = ip.setK ?? setAt(t);
  world.pose(t, scene, gl, cam, focus, sk);
  fx.expo.exposure = EXP_P2[sk] * Math.pow(2, (ip.ev ?? {})[sk] ?? 0);
  fx.agx.look(...((ip.look ?? LOOK_P2[sk]) as [number, number]));
  fx.grade.set({ ...GRADE_DEF, ...(ip.grade ?? {}) });
  fx.ao.setCam(cam);
  fx.mblur.update2(cam, camOf(t - 1 / FPS, t), camOf(t + 1 / FPS, t));
  const off = (k: string) => (ip.fxoff ?? []).includes(k);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {ip.nopost ? null : (
        <EffectComposer multisampling={4}>
          <primitive object={off("ao") || sk === "estadio" ? NOOP : fx.ao} dispose={null} />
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
  const v = new THREE.Vector3(...p).project(cam); return { x: (v.x * 0.5 + 0.5) * 1920, y: (-v.y * 0.5 + 0.5) * 1080, front: v.z < 1 };
};
const COL: Record<string, string> = { NICO: "#f2b51b", VECINA: "#c8486e", PANADERO: "#d9822b", "TÍO": "#2f7fbf", "TÍA": "#8a5cc8" };
const M = 1920 * 0.04 + 10;   // ≥ 4 % de margen (+ sombra)
const LineView: React.FC<{ b: Line; t: number; slot: number }> = ({ b, t, slot }) => {
  if (t < b.t0 || t > b.t1) return null;
  const sm = !!b.small, kin = Math.min(1, (t - b.t0) / 0.25), kout = Math.min(1, (b.t1 - t) / 0.15), s = (0.4 + 0.6 * ease(kin)) * (sm ? 0.62 : 1);
  let a = project(t, anchorOf(b, t));
  if (!a.front) a = { x: a.x < 960 ? 1920 - M : M, y: 300, front: true };
  const th = !!b.think, fsz = th ? 40 : 42;
  const Wd = Math.min(760, 260 + b.text.length * 15), sW = Wd * s;
  const cpl = Math.max(8, Math.floor((Wd - (th ? 80 : 64)) / (fsz * 0.58))), nl = Math.ceil((b.text.length * 1.05) / cpl);
  const Hh = ((th ? 70 : 44) + 12 + (th ? 40 : 36) + 42 + nl * fsz * 1.12 + 8) * (sm ? 0.62 : 1);
  const x = Math.max(M + sW / 2, Math.min(1920 - M - sW / 2, a.x + (sm ? (slot % 2 ? 1 : -1) * 40 * slot : 0)));
  const y = Math.max(1080 * 0.04 + Hh + (sm ? slot * 0 : 0), Math.min(820, a.y + (sm ? -slot * 26 : 0)));
  const tailX = Math.max(-Wd / 2 + 50, Math.min(Wd / 2 - 50, (a.x - x) / (sm ? 0.62 : 1)));
  // escritura continua: depende de t − t0 (no del plano), así no se reinicia al cruzar un corte
  const typed = Math.min(b.text.length, Math.ceil(((t - b.t0) / Math.max(0.5, Math.min(1.3, (b.t1 - b.t0) * 0.55))) * b.text.length));
  const ink = th ? "#3a1f7a" : "#1a1020", bg = th ? "#f1e9ff" : "#fffdf7";
  return (
    <div style={{ position: "absolute", left: x - Wd / 2, top: y, width: Wd, transform: `translateY(-100%) translateY(-${th ? 70 : 44}px) scale(${s})`, transformOrigin: `${Wd / 2 + tailX}px 115%`, opacity: kout }}>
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
/** onomatopeya 2D con pop-in grande (RECETAS §5: 0,2 → 1 → 1,2 → 1,05 → 1 en 12 f) */
const Ono: React.FC<{ t: number; k: string; pos: { x: number; y: number } }> = ({ t, k, pos }) => {
  const [t0, t1, text, col] = ONO_T[k]; if (t < t0 || t > t1) return null;
  const f = (t - t0) * 60, kk = [[0, 0.2], [3, 1], [6, 1.2], [9, 1.05], [12, 1]] as const; let sc = 1; for (let i = 1; i < kk.length; i++) if (f <= kk[i][0]) { const u = (f - kk[i - 1][0]) / (kk[i][0] - kk[i - 1][0]); sc = kk[i - 1][1] + (kk[i][1] - kk[i - 1][1]) * u; break; }
  const op = Math.min(1, (t1 - t) / 0.12);
  return <div style={{ position: "absolute", left: pos.x, top: pos.y, transform: `translate(-50%,-50%) rotate(${-8 + 4 * Math.sin(f * 0.3)}deg) scale(${sc})`, opacity: op, fontFamily: "Archivo Black", fontSize: 128, color: col, WebkitTextStroke: "12px #1a1020", paintOrder: "stroke fill", textShadow: "7px 10px 0 rgba(8,5,12,0.8)" }}>{text}</div>;
};
const ONO_POS: Record<string, (t: number) => { x: number; y: number }> = {
  ding: () => ({ x: 1220, y: 300 }), ding2: () => ({ x: 1250, y: 260 }), crac: () => ({ x: 1300, y: 330 }), crac2: () => ({ x: 1180, y: 380 }),
  clonc: (t) => { const b = bikeAt(t); const p = project(t, [b[0], 0.15, b[2] - 0.0]); return { x: Math.max(300, Math.min(1620, p.x + 120)), y: Math.max(200, Math.min(880, p.y - 220)) }; },
  clinc: () => ({ x: 1250, y: 330 }),
};
const Overlay: React.FC<{ t: number }> = ({ t }) => {
  const white = SHOTLIST.flash(t); let slot = 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {white > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${white})` }} /> : null}
      {LINES.map((b, i) => { const on = t >= b.t0 && t <= b.t1; const sl = b.small && on ? slot++ : 0; return <LineView key={i} b={b} t={t} slot={sl} />; })}
      {Object.keys(ONO_T).map((k) => <Ono key={k} t={t} k={k} pos={ONO_POS[k](t)} />)}
    </AbsoluteFill>
  );
};

export const MenteP2: React.FC<{ fps?: number }> = ({ fps }) => {
  const f = useCurrentFrame(), ip = getInputProps() as any;
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender("parte 2: personajes, sets y fuente", { timeoutInMilliseconds: 300000 }));
  useEffect(() => { Promise.all([loadCast(), loadSetsP2(), document.fonts.load('400 104px "Archivo Black"').catch(() => null)]).then(() => { setReady(true); continueRender(h); }).catch((e) => { console.error(e); continueRender(h); }); }, [h]);
  const fr = fps ?? FPS;
  const t = ip.t !== undefined ? ip.t + f / fr : f / fr;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {ready ? (
        <ThreeCanvas width={1920} height={1080} dpr={ip.dpr ?? 1} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 6000 }}>
          <Inner t={t} />
        </ThreeCanvas>
      ) : null}
      {ip.noq || !ready ? null : <Overlay t={t} />}
    </AbsoluteFill>
  );
};
