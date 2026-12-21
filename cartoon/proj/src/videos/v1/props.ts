// Hero props modelled in Blender (blender/props.py) and loaded as GLB before the first frame.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";

export const PROPS: Record<string, THREE.Object3D> = {};
let loading: Promise<void> | null = null;
export function loadProps() {
  if (loading) return loading;
  const L = new GLTFLoader();
  loading = Promise.all(["clock", "croissant", "cup"].map((n) => L.loadAsync(staticFile(n + ".glb")).then((g) => {
    g.scene.traverse((m) => {
      const mm = m as THREE.Mesh;
      if (mm.isMesh) { const mat = mm.material as THREE.MeshStandardMaterial; mat.envMapIntensity = 0.8; }
    });
    PROPS[n] = g.scene;
  }))).then(() => undefined);
  return loading;
}
