// New in v1 (not in the v6 short engine):
//  - InkEffect: thin dark ink lines on the 3D world (silhouettes + creases) from a Sobel-like test on LINEAR depth,
//    scaled relative to distance so far geometry does not turn into noise. Gives the "toon 3D" read of the references.
//  - GradeEffect: our own look. Split-tone (teal shadows, warm highlights), a soft S-curve and extra saturation.
import { Effect, EffectAttribute, BlendFunction } from "postprocessing";
import { Uniform, Vector3, PerspectiveCamera } from "three";

const inkFrag = /* glsl */ `
uniform float uNear;
uniform float uFar;
uniform float uWidth;      // px
uniform float uThresh;     // relative depth jump
uniform float uStrength;
uniform vec3 uInk;
float lin(float d) { return (uNear * uFar) / (uFar - d * (uFar - uNear)); }
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  float zc = lin(depth);
  vec2 px = texelSize * uWidth;
  float z1 = lin(readDepth(uv + vec2(px.x, 0.0))), z2 = lin(readDepth(uv - vec2(px.x, 0.0)));
  float z3 = lin(readDepth(uv + vec2(0.0, px.y))), z4 = lin(readDepth(uv - vec2(0.0, px.y)));
  // silhouettes: the nearer side gets the line (so lines hug objects, not the background)
  float zn = min(min(z1, z2), min(z3, z4));
  float sil = (zc - zn) / max(zn, 1e-4);
  // creases: second derivative of depth (planes meeting) relative to depth
  float cr = abs(z1 + z2 - 2.0 * zc) + abs(z3 + z4 - 2.0 * zc);
  cr /= max(zc, 1e-4);
  float e = max(smoothstep(uThresh, uThresh * 2.2, sil), 0.6 * smoothstep(uThresh * 0.5, uThresh * 1.4, cr));
  e *= 1.0 - smoothstep(0.55, 1.0, depth > 0.99999 ? 1.0 : 0.0);  // no ink inside the sky
  outputColor = vec4(mix(inputColor.rgb, uInk, e * uStrength), inputColor.a);
}`;

export class InkEffect extends Effect {
  constructor({ width = 1.3, thresh = 0.045, strength = 0.85, ink = [0.09, 0.07, 0.1] } = {}) {
    super("InkEffect", inkFrag, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map<string, Uniform>([
        ["uNear", new Uniform(0.08)], ["uFar", new Uniform(6000)], ["uWidth", new Uniform(width)],
        ["uThresh", new Uniform(thresh)], ["uStrength", new Uniform(strength)], ["uInk", new Uniform(new Vector3(...ink))],
      ]),
    });
  }
  setCam(c: PerspectiveCamera) { this.uniforms.get("uNear")!.value = c.near; this.uniforms.get("uFar")!.value = c.far; }
}

const gradeFrag = /* glsl */ `
uniform float uSat;
uniform float uContrast;
uniform vec3 uShadow;
uniform vec3 uHigh;
uniform float uSplit;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = clamp(inputColor.rgb, 0.0, 1.0);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  // split tone
  c += uSplit * (uShadow * (1.0 - smoothstep(0.0, 0.5, l)) + uHigh * smoothstep(0.5, 1.0, l));
  // soft S-curve around mid grey
  c = mix(c, c * c * (3.0 - 2.0 * c), uContrast);
  // saturation
  float l2 = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l2), c, uSat);
  outputColor = vec4(clamp(c, 0.0, 1.0), inputColor.a);
}`;

export class GradeEffect extends Effect {
  constructor({ sat = 1.16, contrast = 0.22, split = 0.06, shadow = [-0.35, 0.15, 0.25], high = [0.3, 0.12, -0.2] } = {}) {
    super("GradeEffect", gradeFrag, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform>([
        ["uSat", new Uniform(sat)], ["uContrast", new Uniform(contrast)], ["uSplit", new Uniform(split)],
        ["uShadow", new Uniform(new Vector3(...shadow))], ["uHigh", new Uniform(new Vector3(...high))],
      ]),
    });
  }
}
