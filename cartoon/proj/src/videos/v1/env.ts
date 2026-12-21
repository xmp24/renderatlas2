// Sky, sun, image-based lighting and time-of-day presets. A physical Sky (three/examples) is rendered once per preset
// into a PMREM cube that lights every PBR surface (realistic soft ambient + reflections in glass, water and metal).
import * as THREE from "three";
import { cloudSprite } from "./tex";

export type Mood = {
  sunEl: number; sunAz: number;          // degrees
  sunCol: string; sunI: number;          // directional light
  hemiSky: string; hemiGround: string; hemiI: number;
  envI: number;                          // environment (IBL) intensity
  zen: string; hor: string; glow: string;
  fog: string; fogD: number;             // exp2 density
  charTint: string;                      // multiply on character cards
  exposure: number;
  lamps: number;                         // street lamp / window emissive 0..1
  bulbs: boolean;                        // tower sparkle
};
export const MOODS: Record<string, Mood> = {
  morning: { sunEl: 38, sunAz: 292, sunCol: "#ffe2b8", sunI: 3.2, hemiSky: "#bcd4ff", hemiGround: "#8a7a62", hemiI: 0.35, envI: 0.32, zen: "#3f7fd0", hor: "#bcd6ec", glow: "#ffd7a0", fog: "#b8cbe0", fogD: 0.0009, charTint: "#fff7ee", exposure: 0.85, lamps: 0, bulbs: false },
  noon: { sunEl: 48, sunAz: 150, sunCol: "#fff1dc", sunI: 3.4, hemiSky: "#bcd4ff", hemiGround: "#8a7a62", hemiI: 0.35, envI: 0.32, zen: "#3a7ad4", hor: "#b6d2ee", glow: "#fff0d0", fog: "#bfd0e2", fogD: 0.0008, charTint: "#ffffff", exposure: 0.85, lamps: 0, bulbs: false },
  interior: { sunEl: 30, sunAz: 120, sunCol: "#ffdcb0", sunI: 2.4, hemiSky: "#ffe4c4", hemiGround: "#6a4a32", hemiI: 0.5, envI: 0.25, zen: "#3f7fd0", hor: "#bcd6ec", glow: "#ffd7a0", fog: "#c9d6e4", fogD: 0.0021, charTint: "#fff0dc", exposure: 1.0, lamps: 1, bulbs: false },
  dusk: { sunEl: 11, sunAz: 282, sunCol: "#ffa868", sunI: 3.2, hemiSky: "#a0a0d8", hemiGround: "#7a5a4a", hemiI: 0.6, envI: 0.45, zen: "#3a3f86", hor: "#f2a070", glow: "#ff7a3a", fog: "#d6a890", fogD: 0.0026, charTint: "#ffe2cc", exposure: 1.15, lamps: 1, bulbs: true },
  night: { sunEl: 25, sunAz: 245, sunCol: "#8a9ae8", sunI: 0.9, hemiSky: "#4a5aa0", hemiGround: "#22223a", hemiI: 0.9, envI: 0.5, zen: "#0c1430", hor: "#2a3a6a", glow: "#4a5a9a", fog: "#28304e", fogD: 0.0035, charTint: "#c8d0ff", exposure: 1.3, lamps: 1, bulbs: true },
};

export type Env = { sky: THREE.Mesh; sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; clouds: THREE.Group; envs: Map<string, THREE.Texture>; apply: (scene: THREE.Scene, gl: THREE.WebGLRenderer, m: Mood, key: string, focus: THREE.Vector3, cam: THREE.Camera) => void };

const skyMat = () => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uGround: { value: new THREE.Color() } },
  vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }",
  fragmentShader: `uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uGlow; uniform vec3 uSun; uniform vec3 uGround; varying vec3 vD;
  void main(){ vec3 d = normalize(vD); float h = d.y;
    vec3 c = mix(uHor, uZen, pow(clamp(h, 0.0, 1.0), 0.55));
    float s = max(dot(d, normalize(uSun)), 0.0);
    c += uGlow * (pow(s, 6.0) * 0.45 + pow(s, 400.0) * 3.0) * smoothstep(-0.1, 0.05, h);
    c = mix(c, uGround, smoothstep(0.0, -0.08, h));
    gl_FragColor = vec4(c, 1.0); }`,
});
const setSky = (m: THREE.ShaderMaterial, mo: Mood, sunDir: THREE.Vector3) => { const u = m.uniforms; u.uZen.value.set(mo.zen); u.uHor.value.set(mo.hor); u.uGlow.value.set(mo.glow); u.uSun.value.copy(sunDir); u.uGround.value.set(mo.hemiGround); };

export function buildEnv(): Env {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(4500, 32, 16), skyMat()); sky.frustumCulled = false; sky.renderOrder = -10;
  const sun = new THREE.DirectionalLight("#ffffff", 3);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
  const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.near = 1; sc.far = 900;
  const hemi = new THREE.HemisphereLight("#bcd4ff", "#8a7a62", 0.6);
  // painted cloud sprites, a ring of them around the city
  const clouds = new THREE.Group();
  for (let i = 0; i < 26; i++) {
    const tex = new THREE.CanvasTexture(cloudSprite(i % 6 + 1)); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    const a = (i / 26) * Math.PI * 2 + Math.sin(i * 7) * 0.2, d = 2600 + (i % 5) * 300, s = 700 + (i % 4) * 260;
    m.position.set(Math.cos(a) * d, 380 + (i % 6) * 110, Math.sin(a) * d + 300); m.scale.set(s, s, 1); m.lookAt(0, m.position.y, 300);
    clouds.add(m);
  }
  const envs = new Map<string, THREE.Texture>();
  const sunDir = new THREE.Vector3();
  const apply: Env["apply"] = (scene, gl, m, key, focus, cam) => {
        sunDir.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - m.sunEl), THREE.MathUtils.degToRad(m.sunAz));
    setSky(sky.material as THREE.ShaderMaterial, m, sunDir);
    if (!envs.has(key)) {
      const pm = new THREE.PMREMGenerator(gl); const s2 = new THREE.Scene(); const sk = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), skyMat()); setSky(sk.material as THREE.ShaderMaterial, m, sunDir);
      s2.add(sk);
      const g = new THREE.Mesh(new THREE.SphereGeometry(900, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: m.hemiGround, side: THREE.BackSide })); s2.add(g);
      envs.set(key, pm.fromScene(s2, 0.02).texture); pm.dispose();
    }
    scene.environment = envs.get(key)!; (scene as any).environmentIntensity = m.envI;
    sun.color.set(m.sunCol); sun.intensity = m.sunEl > -2 ? m.sunI : m.sunI * 0.6;
    hemi.color.set(m.hemiSky); hemi.groundColor.set(m.hemiGround); hemi.intensity = m.hemiI;
    if (!scene.fog) scene.fog = new THREE.FogExp2(m.fog, m.fogD); else { (scene.fog as THREE.FogExp2).color.set(m.fog); (scene.fog as THREE.FogExp2).density = m.fogD; }
    // shadow frustum centred on the focus point, snapped to texels (no shimmer while the camera travels)
    const span = Math.min(700, Math.max(0.4, cam.position.distanceTo(focus) * 1.6));
    sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span; sc.updateProjectionMatrix();
    const texel = (2 * span) / 4096;
    const f = focus.clone();
    // snap in light space
    const lq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), sunDir.clone().normalize());
    const inv = lq.clone().invert(); const lp = f.clone().applyQuaternion(inv); lp.x = Math.round(lp.x / texel) * texel; lp.y = Math.round(lp.y / texel) * texel; f.copy(lp.applyQuaternion(lq));
    sun.target.position.copy(f); sun.position.copy(f).addScaledVector(sunDir, 400);
    sun.target.updateMatrixWorld();
    for (const c of clouds.children) (((c as THREE.Mesh).material) as THREE.MeshBasicMaterial).color.set(m.sunEl < 8 ? (m.sunEl < 0 ? "#5a6088" : "#ffc8a8") : "#ffffff");
  };
  return { sky, sun, hemi, clouds, envs, apply };
}
