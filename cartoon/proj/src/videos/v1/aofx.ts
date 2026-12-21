// Depth-only SAO (scalable ambient obscurance) for the v5 realism pass: contact shadows where walls meet floors,
// under eaves, between stacked crates, inside rooms (the references read ~5-30 % of the frame in deep shade; our flat
// toon world read 4 %). Normals are rebuilt from the depth buffer, samples spiral in a world-radius disk, the result
// darkens the image multiplicatively (tinted toward a cool violet so shade stays colourful). n8ao is incompatible with
// three 0.187's render targets, so this is our own pass. Characters (flat cards) receive almost none: their depth is
// flat and they stand on the ground, so only their feet pick up a contact shade.
import { Effect, EffectAttribute, BlendFunction } from "postprocessing";
import { Uniform, Matrix4, PerspectiveCamera, Vector3 } from "three";

const frag = /* glsl */ `
uniform mat4 uInvProj;
uniform mat4 uProj;
uniform float uRadius;     // world metres
uniform float uIntensity;
uniform float uBias;
uniform vec3 uTint;

vec3 viewPos(vec2 uv) {
  float d = readDepth(uv);
  vec4 ndc = vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  vec4 v = uInvProj * ndc; return v.xyz / v.w;
}
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  if (depth >= 0.9999) { outputColor = inputColor; return; }
  vec3 P = viewPos(uv);
  vec3 Px = viewPos(uv + vec2(texelSize.x, 0.0)), Py = viewPos(uv + vec2(0.0, texelSize.y));
  vec3 N = normalize(cross(Px - P, Py - P));
  if (dot(N, P) > 0.0) N = -N;
  float rpx = uRadius * uProj[1][1] * 0.5 / max(-P.z, 0.1);              // radius in uv (height units)
  rpx = min(rpx, 0.12);
  float occ = 0.0;
  float ang = fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453) * 6.2831;
  for (int i = 0; i < SAMPLES; i++) {
    float t = (float(i) + 0.5) / float(SAMPLES);
    float a = ang + t * 6.2831 * 7.0;
    vec2 o = vec2(cos(a), sin(a)) * t * rpx;
    o.x *= resolution.y / resolution.x;
    vec2 su = uv + o;
    if (su.x < 0.0 || su.y < 0.0 || su.x > 1.0 || su.y > 1.0) continue;
    vec3 Q = viewPos(su), w = Q - P;
    float l2 = dot(w, w);
    float vn = dot(w, N) / sqrt(l2 + 1e-4);
    float fall = max(0.0, 1.0 - l2 / (uRadius * uRadius));
    occ += max(0.0, vn - uBias) * fall;
  }
  occ = clamp(occ / float(SAMPLES) * uIntensity, 0.0, 0.8);
  vec3 k = mix(vec3(1.0), uTint, occ);
  outputColor = vec4(inputColor.rgb * k, inputColor.a);
}`;

export class AOEffect extends Effect {
  constructor({ radius = 1.2, intensity = 2.0, bias = 0.12, samples = 14, tint = [0.32, 0.27, 0.42] as [number, number, number] } = {}) {
    super("AOEffect", frag, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH,
      defines: new Map([["SAMPLES", String(samples)]]),
      uniforms: new Map<string, Uniform>([
        ["uInvProj", new Uniform(new Matrix4())], ["uProj", new Uniform(new Matrix4())],
        ["uRadius", new Uniform(radius)], ["uIntensity", new Uniform(intensity)], ["uBias", new Uniform(bias)],
        ["uTint", new Uniform(new Vector3(...tint))],
      ]),
    });
  }
  set radius(v: number) { this.uniforms.get("uRadius")!.value = v; }
  set intensity(v: number) { this.uniforms.get("uIntensity")!.value = v; }
  setCam(cam: PerspectiveCamera) {
    this.uniforms.get("uInvProj")!.value.copy(cam.projectionMatrixInverse);
    this.uniforms.get("uProj")!.value.copy(cam.projectionMatrix);
  }
}
