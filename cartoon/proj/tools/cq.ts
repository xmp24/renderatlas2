import * as THREE from "three";
import { TRACKS, layersAt, T_END } from "../pisa/src/videos/tower/story";
const cam = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.1, 5000), prev = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.1, 5000);
const set = (c: THREE.PerspectiveCamera, s: any) => { c.position.set(...(s.pos as [number, number, number])); c.fov = s.fov; c.up.set(0, 1, 0); c.lookAt(new THREE.Vector3(...(s.at as [number, number, number]))); c.updateProjectionMatrix(); c.updateMatrixWorld(); };
const out: number[][] = [];
for (let f = 1; f < T_END * 60; f++) {
  const t = f / 60, L = layersAt(t), id = L[L.length - 1].id;
  const a = TRACKS[id].at(t), b = TRACKS[id].at(t - 1 / 60);
  set(cam, a); set(prev, b);
  const d = Math.hypot(a.pos[0] - a.at[0], a.pos[1] - a.at[1], a.pos[2] - a.at[2]);
  let mx = 0; const sp: number[] = [];
  for (const u of [-0.7, 0, 0.7]) for (const v of [-0.7, 0, 0.7]) for (const dk of [0.6, 1.5]) {
    const p = new THREE.Vector3(u, v, 0.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(d * dk).add(cam.position);
    const p1 = p.clone().project(cam), p0 = p.clone().project(prev);
    const s = Math.hypot((p1.x - p0.x) * 540, (p1.y - p0.y) * 960); sp.push(s); mx = Math.max(mx, s);
  }
  sp.sort((x, y) => x - y);
  out.push([f, sp[Math.floor(sp.length / 2)], mx]);
}
(window as any).RES = out; (window as any).DONE = true;
