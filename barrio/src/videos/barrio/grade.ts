// Capa 5 (cocina horneada): exposición antes del tone mapping AgX y GRADING global después (saturación / contraste / temperatura).
// Decisión del coordinador (22 dic): los sets salen muy saturados (S 140–164 frente a 56 de la referencia) → se corrige aquí, no en
// los materiales. Valores por defecto en GRADE_DEF (objetivo S media ≈ 100/255 en HSV); se pueden cambiar por inputProps.grade.
import { Uniform, ShaderChunk } from "three";
import { BlendFunction, Effect } from "postprocessing";

/** multiplica el HDR por 2^EV antes del tone mapping (luz.json: exposición 2^2,5 = 5,657 en la cocina) */
export class ExposureEffect extends Effect {
  constructor(exposure = 1) {
    super("Exposure", `uniform float uExp; void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){ outputColor = vec4(inputColor.rgb * uExp, inputColor.a); }`,
      { blendFunction: BlendFunction.SRC, uniforms: new Map([["uExp", new Uniform(exposure)]]) });
  }
  set exposure(v: number) { this.uniforms.get("uExp")!.value = v; }
}

export type Grade = { sat: number; contrast: number; warm: number; lift: number };
/** sat: 1 = sin cambio. Medido (22 dic): con AgX + exposición la cocina horneada sale a S≈60 sin grading → 1,45 la lleva a S≈100; contrast: curva S alrededor del gris medio (AgX "Medium High Contrast" ≈ 1,18);
 *  warm: + cálido / − frío (desplaza R y B); lift: sube negros */
export const GRADE_DEF: Grade = { sat: 1.0, contrast: 1.0, warm: 0.08, lift: 0.0 };   // tras el export corregido (QA X01/X02) + AgX con look 1,2/1,3 basta un toque cálido
/** corrección de exposición sobre la de luz.json (2^2,5): calibrada contra cocina/04_color/render_C2.png (pared, mesa, suelo, caras; NOTAS.md) */
export const EV_COCINA = 0;   // con el export corregido la exposición de luz.json ya casa con Cycles (antes −0,75)
export const GRADE_OFF: Grade = { sat: 1, contrast: 1, warm: 0, lift: 0 };

/** después del tone mapping: el color ya está en 0..1 (lineal); se trabaja en sRGB aproximado (pow 1/2,2) */
export class GradeEffect extends Effect {
  constructor(g: Grade = GRADE_DEF) {
    super("Grade", `uniform float uSat; uniform float uCon; uniform float uWarm; uniform float uLift;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
  vec3 c = pow(max(inputColor.rgb, 0.0), vec3(1.0/2.2));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSat);
  c = clamp(c, 0.0, 1.0);
  vec3 s = c * c * (3.0 - 2.0 * c);                 // curva S
  c = mix(c, s, clamp(uCon - 1.0, -1.0, 1.0) * 1.6);
  c += vec3(uWarm, uWarm * 0.25, -uWarm) * 0.06;
  c = uLift + c * (1.0 - uLift);
  outputColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(2.2)), inputColor.a);
}`, { blendFunction: BlendFunction.SRC, uniforms: new Map([["uSat", new Uniform(g.sat)], ["uCon", new Uniform(g.contrast)], ["uWarm", new Uniform(g.warm)], ["uLift", new Uniform(g.lift)]]) });
  }
  set(g: Grade) { this.uniforms.get("uSat")!.value = g.sat; this.uniforms.get("uCon")!.value = g.contrast; this.uniforms.get("uWarm")!.value = g.warm; this.uniforms.get("uLift")!.value = g.lift; }
}

/** [QA export M01] AgX de three con "look" dentro de la curva (como AgX Medium High Contrast de Blender): pow(c, P) + saturación S antes del
 *  outset (mismo código que qa/export/tools_qa/visor_qa.mjs). La exposición la pone ExposureEffect (aquí toneMappingExposure = 1). */
export class AgXLookEffect extends Effect {
  constructor(P = 1.2, S = 1.3) {
    const src = ShaderChunk.tonemapping_pars_fragment; const a = src.indexOf("vec3 AgXToneMapping( vec3 color )"); const b = src.indexOf("vec3 NeutralToneMapping");
    const fn = src.slice(a, b).replace("vec3 AgXToneMapping( vec3 color )", "vec3 AgXLook( vec3 color )").replace("color *= toneMappingExposure;", "")
      .replace("color = AgXOutsetMatrix * color;", "{ color = pow(max(color, vec3(0.0)), vec3(uP)); float l2 = dot(color, vec3(0.2126, 0.7152, 0.0722)); color = vec3(l2) + uS * (color - vec3(l2)); }\n\tcolor = AgXOutsetMatrix * color;");
    const pre = src.slice(0, a).replace("uniform float toneMappingExposure;", "const float toneMappingExposure = 1.0;");
    super("AgXLook", `uniform float uP; uniform float uS;\n${pre}\n${fn}\nvoid mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){ outputColor = vec4(AgXLook(inputColor.rgb), inputColor.a); }`,
      { blendFunction: BlendFunction.SRC, uniforms: new Map([["uP", new Uniform(P)], ["uS", new Uniform(S)]]) });
  }
  look(P: number, S: number) { this.uniforms.get("uP")!.value = P; this.uniforms.get("uS")!.value = S; }
}
/** look por defecto de la cocina (REVISION QA: salón 1,2/1,3); ajustable con inputProps.look = [P, S] */
export const LOOK_COCINA: [number, number] = [1.2, 1.3];
/** [MEJORAS] look por set leído de su luz.json ("look": {contraste, saturacion}); sin clave → LOOK_COCINA */
export const lookDe = (luz: any): [number, number] => (luz?.look ? [luz.look.contraste, luz.look.saturacion] : LOOK_COCINA);
