// "La última barra de pan": tus personajes de El Barrio en la ciudad 3D. Una cámara continua, 60 fps, sin voz.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { Effect, BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import { WorldMente, LOOK } from "./worldMente";
import { T_END, LINES, TITLE, Line, h } from "./storyMente";
// capa 7 CAMERA: cámara por planos con cortes secos (shotsMente.ts); desde 37,3 s, la cámara anterior
import { camAtMente as camAt, FLASH_NEW, FLASH_OLD, anchorOf } from "./shotsMente";
import { loadCast } from "./cast3d";
import { MotionBlurEffect } from "./motionblur";
import { SunShaftEffect, AIR } from "./air";
import { AOEffect } from "./aofx";
import { loadSets, COCINA_LUZ, LUZ_SETS } from "./setCocina";
import { MUNDO_POST } from "./mundos";
import { ExposureEffect, GradeEffect, GRADE_DEF, GRADE_OFF, EV_COCINA, AgXLookEffect, LOOK_COCINA, lookDe } from "./grade";
import "@fontsource/archivo-black/latin-400.css";

export const FPS = 60;
// efecto vacío para apagar efectos por inputProps.fxoff (diagnóstico)
const NOOP = new Effect("noop", "void mainImage(const in vec4 i, const in vec2 uv, out vec4 o){ o = i; }");
export const MENTE_FRAMES = Math.round(T_END * FPS);
let WORLD: WorldMente | null = null;
const camOf = (t: number, ref: number) => { const c = camAt(t, ref); return { pos: c.pos, look: c.at, fov: c.fov, roll: c.roll }; };

const Inner: React.FC<{ t: number }> = ({ t }) => {
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => (WORLD ??= new WorldMente()), []);
  const ip = getInputProps() as any;
  const fx = useMemo(() => ({
    shaft: new SunShaftEffect(),
    ao: new AOEffect({ radius: 0.9, intensity: 1.6, bias: 0.15, samples: 12, tint: [0.25, 0.22, 0.32] }),
    mblur: new MotionBlurEffect({ taps: 10, maxPx: 22, gain: 0.5 }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 0.95, luminanceSmoothing: 0.25, mipmapBlur: true, radius: 0.65 }),
    expo: new ExposureEffect(1),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    agx: new AgXLookEffect(...LOOK_COCINA),
    grade: new GradeEffect(GRADE_DEF),
    vig: new VignetteEffect({ offset: 0.32, darkness: 0.38 }),
  }), []);
  const cam = camera as THREE.PerspectiveCamera;
  const c = ip.cam ? { pos: ip.cam.pos, at: ip.cam.at, fov: ip.cam.fov, roll: 0 } : camAt(t);
  cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.fov = c.fov; cam.near = 0.1; cam.far = 6000; cam.up.set(0, 1, 0);
  const focus = new THREE.Vector3(c.at[0], c.at[1], c.at[2]);
  cam.lookAt(focus); if (c.roll) cam.rotateZ(c.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.localClippingEnabled = true;
  if (ip.charEnv !== undefined) LOOK.charEnv = ip.charEnv;
  if (ip.hemiK !== undefined) LOOK.hemiK = ip.hemiK;
  if (world.set?.calle) world.set.calle.visible = !ip.nocalle;
  // capa 6 AIR: parámetros por inputProps.air = {shaft, mote, steam, breeze, hazeK…}; fxoff ["air"] lo quita todo (diagnóstico)
  if (ip.air) Object.assign(AIR, ip.air);
  const airOff = (ip.fxoff ?? []).includes("air"); world.airOff = airOff;
  world.pose(t, scene, gl, cam, focus);
  // cocina horneada: AgX + exposición de luz.json + grading global (inputProps.grade = {sat, contrast, warm, lift}; grade:false = sin grading)
  // [mundos 37,3–61] los mundos imaginarios también van horneados: AgX + SU exposición (dino 2^0, estadio 2^−0,3; la cocina, interior, 2^2,5) + su look + el mismo grading global
  const mw = world.mundo, baked = world.baked || !!mw;
  fx.expo.exposure = mw ? MUNDO_POST(mw).exp * Math.pow(2, ip.evMundo ?? 0) : baked ? COCINA_LUZ.renderer.toneMappingExposure * Math.pow(2, ip.ev ?? EV_COCINA) : 1;
  // cocina: AgX con look dentro de la curva ([QA export M01], inputProps.look = [P, S]); fuera: ACES como antes
  // [MEJORAS capa 5] set del plano por la posición de la cámara (coordenadas de la casa): calle fuera de la fachada (x > 6,4),
  // salón al sur del tabique (z > 5,0), si no cocina; inputProps.lookSet lo fuerza y inputProps.look = [P, S] lo sobreescribe todo
  const o = h(0, 0, 0), lx = c.pos[0] - o[0], lz = c.pos[2] - o[2];
  const lookSet: string = ip.lookSet ?? mw ?? (lx > 6.4 ? "calle" : lz > 5.0 ? "salon" : "cocina");
  fx.agx.look(...((ip.look ?? lookDe(LUZ_SETS[lookSet])) as [number, number]));   // [MEJORAS] look de luz.json del set
  fx.grade.set(ip.grade === false ? GRADE_OFF : baked ? { ...GRADE_DEF, ...(ip.grade ?? {}) } : { ...GRADE_OFF, ...(ip.gradeImag ?? {}) });
  fx.bloom.luminanceMaterial.threshold = baked ? 1.6 : 0.95;
  (fx.ao as any).uniforms.get("uIntensity").value = baked ? 0.7 : 1.6;   // el lightmap ya lleva oclusión
  fx.ao.setCam(cam);
  fx.shaft.setFrame(cam, world.air, world.baked && !airOff, t);
  fx.mblur.update2(cam, camOf(t - 1 / FPS, t), camOf(t + 1 / FPS, t));
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {ip.nopost ? null : (
        <EffectComposer multisampling={4}>
          <primitive object={(ip.fxoff ?? []).includes("ao") ? NOOP : fx.ao} dispose={null} />
          <primitive object={airOff ? NOOP : fx.shaft} dispose={null} />
          <primitive object={(ip.fxoff ?? []).includes("mblur") ? NOOP : fx.mblur} dispose={null} />
          <primitive object={(ip.fxoff ?? []).includes("bloom") ? NOOP : fx.bloom} dispose={null} />
          <primitive object={fx.expo} dispose={null} />
          <primitive object={baked ? fx.agx : fx.tone} dispose={null} />
          <primitive object={fx.grade} dispose={null} />
          <primitive object={fx.vig} dispose={null} />
        </EffectComposer>
      )}
    </>
  );
};

const ease = (k: number) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
const BigText: React.FC<{ lines: string[]; k: number; accent?: number; dy?: number }> = ({ lines, k, accent = lines.length - 1, dy = 0 }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
    <div style={{ transform: `translateY(${dy}px) scale(${0.6 + 0.4 * ease(k)})`, opacity: Math.min(1, k * 2), textAlign: "center", fontFamily: "Archivo Black", fontSize: 120, lineHeight: 1.05, color: "#fff",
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
  const a = project(t, anchorOf(b, t)); if (!a.front) return null;
  const mx = b.t0 < 37.3 ? 1920 * 0.04 + 10 : 30;   // [cierre cocina] ≥ 4 % (+ sombra de 7 px) también a los lados en 0–37; ≥ 37,3 s sin cambios
  const Wd = Math.min(760, 260 + b.text.length * 15), x = Math.max(mx + Wd / 2, Math.min(1920 - mx - Wd / 2, a.x));
  // [MEJORAS capa 7] margen seguro: el bocadillo COMPLETO (texto entero, no el tecleado) y su etiqueta quedan ≥ 4 % por debajo del borde de arriba
  // (antes y ≥ 250 fijo: el de 3 líneas de la Abuela salía cortado por arriba y sin etiqueta). Alto estimado: borde + relleno + etiqueta + líneas.
  const thk = !!b.think, fsz = thk ? 40 : 42, cpl = Math.max(8, Math.floor((Wd - (thk ? 80 : 64)) / (fsz * 0.58))), nl = Math.ceil((b.text.length * 1.05) / cpl);   // medido: 82 car. = 3 líneas, 32 car. = 2
  const yMin = 1080 * 0.04 + (thk ? 70 : 44) + 12 + (thk ? 40 : 36) + 42 + nl * fsz * 1.12 + 8;
  const y = Math.max(b.t0 < 37.3 ? Math.max(250, yMin) : 250, Math.min(820, a.y));   // ≥ 37,3 s (mundos) sin cambios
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
  const white = FLASH_NEW(t); let flash = 0; for (const c of FLASH_OLD) { const u = t - c; if (u > -0.12 && u < 0.3) flash = Math.max(flash, u < 0 ? (u + 0.12) / 0.12 : 1 - u / 0.3); }
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {white > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${white})` }} /> : null}
      {flash > 0 ? <AbsoluteFill style={{ background: `radial-gradient(circle, rgba(255,255,255,${flash}) 0%, rgba(200,160,255,${flash * 0.9}) 70%)` }} /> : null}
      {LINES.map((b, i) => <LineView key={i} b={b} t={t} />)}
      {kt > 0 ? <BigText lines={TITLE.lines} k={kt} dy={t < 26.2 ? 360 : 0} /> : null}{/* [MEJORAS capa 7] plano 18 (25,4–26,2): título sobre el suelo vacío del tercio inferior, por debajo de los pies del Padre ([cierre cocina] 300→360: a 300 pisaba sus piernas; borde de abajo a 54 px); en el corte a 19 vuelve al centro */}
    </AbsoluteFill>
  );
};

export const MenteEp1: React.FC<{ fps?: number }> = ({ fps }) => {
  const f = useCurrentFrame(), ip = getInputProps() as any;
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender("personajes y fuente", { timeoutInMilliseconds: 300000 }));
  useEffect(() => { Promise.all([loadCast(), loadSets(), document.fonts.load('400 104px "Archivo Black"').catch(() => null)]).then(() => { setReady(true); continueRender(h); }).catch((e) => { console.error(e); continueRender(h); }); }, [h]);
  const fr = fps ?? FPS;   // [mundos] preview MenteEp1Preview a 30 fps: mismo tiempo de escena, la mitad de fotogramas
  const t = ip.t !== undefined ? ip.t + f / fr : f / fr;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {ready ? (
        <ThreeCanvas width={1920} height={1080} dpr={ip.dpr ?? 1} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 6000 }}>
          <Inner t={t} />
        </ThreeCanvas>
      ) : null}
      {ip.noq ? null : <Overlay t={t} />}
    </AbsoluteFill>
  );
};
