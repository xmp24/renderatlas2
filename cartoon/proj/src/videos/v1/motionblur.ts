// Camera motion blur (STYLE_REF_v3: the references smear every fast move: pans streak sideways, pushes and fly-throughs
// streak radially, whips are a full smear). Deterministic, per frame, from the KNOWN camera path:
//   - JS computes the camera matrices of frame f-1 and f+1 (cam2 paths are pure functions of the frame);
//   - the shader rebuilds each pixel's world position from depth, projects it with the previous and next cameras and
//     gathers TAPS samples along that screen-space segment (shutter = SHUTTER of the frame interval, centred).
// So a static camera costs ~nothing (segment < 0.5 px -> passthrough), a push blurs radially (zoom blur), an arc or a
// whip blurs along the motion. Character cards and effect cards are in the depth buffer, so they smear with the
// camera too (their own motion is not added: the references' characters stay readable while the world streaks).
// It is a CONVOLUTION effect, so <EffectComposer> gives it its own pass; put it after ink + DOF, before bloom.
import { Effect, EffectAttribute, BlendFunction } from "postprocessing";
import { Uniform, Matrix4, PerspectiveCamera, Vector3 } from "three";
import type { Cam } from "./cam2";

const frag = /* glsl */ `
uniform mat4 uInvProj;     // current camera projection inverse
uniform mat4 uCamWorld;    // current camera matrixWorld
uniform mat4 uPrevVP;      // previous frame view-projection
uniform mat4 uNextVP;      // next frame view-projection
uniform float uMaxPx;      // clamp of the half-segment, px at 1080x1920
uniform float uGain;       // 0 = off

vec2 projectUv(mat4 vp, vec3 w) {
  vec4 c = vp * vec4(w, 1.0);
  return (c.xy / max(c.w, 1e-4)) * 0.5 + 0.5;
}

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  if (uGain <= 0.0) { outputColor = inputColor; return; }
  float d = min(depth, 0.99995);                       // sky: treat as very far (rotation blur only)
  vec4 ndc = vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  vec4 vpos = uInvProj * ndc; vpos /= vpos.w;
  vec3 w = (uCamWorld * vec4(vpos.xyz, 1.0)).xyz;
  vec2 a = projectUv(uPrevVP, w), b = projectUv(uNextVP, w);
  // centred shutter: from halfway-to-previous to halfway-to-next, scaled by the shutter gain
  vec2 v = (b - a) * 0.5 * uGain;                      // uv per frame (full segment) * shutter
  float s = resolution.y / 1920.0;
  vec2 vpx = v / texelSize;
  float L = length(vpx);
  float M = uMaxPx * s;
  if (L > M) { v *= M / L; L = M; }
  if (L < 0.75) { outputColor = inputColor; return; }
  vec3 acc = vec3(0.0); float ws = 0.0;
  for (int i = 0; i < TAPS; i++) {
    float t = (float(i) + 0.5) / float(TAPS) - 0.5;    // -0.5 .. 0.5
    vec2 suv = clamp(uv + v * t, vec2(0.0), vec2(1.0));
    float wt = 1.0 - abs(t) * 0.6;                      // slightly centre-weighted: soft streak ends
    acc += texture2D(inputBuffer, suv).rgb * wt; ws += wt;
  }
  outputColor = vec4(acc / ws, inputColor.a);
}`;

export class MotionBlurEffect extends Effect {
  constructor({ taps = 16, maxPx = 90, gain = 1.0 } = {}) {
    super("MotionBlurEffect", frag, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION,
      defines: new Map([["TAPS", String(taps)]]),
      uniforms: new Map<string, Uniform>([
        ["uInvProj", new Uniform(new Matrix4())], ["uCamWorld", new Uniform(new Matrix4())],
        ["uPrevVP", new Uniform(new Matrix4())], ["uNextVP", new Uniform(new Matrix4())],
        ["uMaxPx", new Uniform(maxPx)], ["uGain", new Uniform(gain)],
      ]),
    });
  }
  set gain(v: number) { this.uniforms.get("uGain")!.value = v; }
  /** call every frame after the camera is posed: prev / next are the lens of frame f-1 and f+1 (same rules as world.ts) */
  update2(cam: PerspectiveCamera, prev: Cam, next: Cam) {
    this.uniforms.get("uInvProj")!.value.copy(cam.projectionMatrixInverse);
    this.uniforms.get("uCamWorld")!.value.copy(cam.matrixWorld);
    this.uniforms.get("uPrevVP")!.value.copy(vpOf(prev, cam.aspect));
    this.uniforms.get("uNextVP")!.value.copy(vpOf(next, cam.aspect));
  }
}

const tmp = new PerspectiveCamera();
const vpOf = (c: Cam, aspect: number) => {
  tmp.position.set(...c.pos); tmp.up.set(0, 1, 0); tmp.lookAt(new Vector3(...c.look)); tmp.rotateZ(c.roll);
  tmp.fov = c.fov; tmp.aspect = aspect; tmp.near = 0.2; tmp.far = 1500; tmp.updateProjectionMatrix(); tmp.updateMatrixWorld();
  return new Matrix4().multiplyMatrices(tmp.projectionMatrix, tmp.matrixWorldInverse);
};
