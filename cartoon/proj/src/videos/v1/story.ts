// v1 "¿Y si cada mañana tu despertador decidiera cuánto mides?" — horizontal 16:9, 60 fps, ~59 s.
// Long-form style: a SHOT LIST with hard cuts every ~1.5-3 s (the reference cuts every ~1.5 s), each shot with its own
// eased camera move (never static), plus full-frame 2D inserts (clock card, ticket card) drawn in HTML on top.
import { Track, CKey, V3, orbit } from "./cam";
import { Perf, Path, Talk } from "./actors";
import { SALON, WIN_Z, DOOR } from "./sets";

export const T_END = 59.0;
export type TrackId = string;

// ------------------------------------------------------------------------------------------------ places
export const G: V3 = [70, 0, 60];                  // the giant, beside the tower in the park
export const SG = 150;                              // giant scale (card 1.8 m -> ~270 m)
const SY = SALON.y0;
export const CLK: V3 = [25.15, SY + 0.86, WIN_Z + 0.45]; // alarm clock on the salon table ("your room")
export const TAB: V3 = [19.3, 0.94, 300];           // café table top centre
export const CRO: V3 = [TAB[0] - 0.05, TAB[1], TAB[2] - 0.12]; // croissant
export const TINY: V3 = [TAB[0] + 0.12, TAB[1], TAB[2] + 0.04]; // tiny you
export const ST = 0.03;                              // tiny scale (5.4 cm)
const head = (p: V3, h = 1.45): V3 => [p[0], p[1] + h, p[2]];

// ------------------------------------------------------------------------------------------------ shots
export type Shot = { id: string; t0: number; t1: number; mood: string; keys: CKey[]; near?: number };
const S: Shot[] = [];
const shot = (id: string, t0: number, t1: number, mood: string, keys: [number, V3, V3, number][], near?: number) =>
  S.push({ id, t0, t1, mood, near, keys: keys.map(([u, pos, at, fov]) => ({ t: t0 + u * (t1 - t0), pos, at, fov })) });

const ME: V3 = [24.1, SY, WIN_Z + 1.75];             // you, standing in the salon
// s1 push in on the ringing clock
shot("s1", 0.0, 1.9, "interior", [[0, [CLK[0] - 0.9, CLK[1] + 0.35, CLK[2] - 0.75], [CLK[0], CLK[1] + 0.14, CLK[2]], 40], [1, [CLK[0] - 0.42, CLK[1] + 0.16, CLK[2] - 0.33], [CLK[0], CLK[1] + 0.14, CLK[2]], 36]], 0.02);
// s2 you, medium, the idea lands
shot("s2", 1.9, 4.2, "interior", [[0, [ME[0] + 3.0, SY + 1.4, ME[2] - 0.9], head(ME, 1.05), 38], [1, [ME[0] + 2.3, SY + 1.4, ME[2] - 0.7], head(ME, 1.12), 34]]);
// (insert 4.2-7.1: clock card 1,80 -> 500 m)
// s3 street level: the giant rises behind the rooftops of the avenue
shot("s3", 7.1, 9.6, "morning", [[0, [4, 1.4, 300], [30, 40, 120], 58], [1, [3, 1.2, 280], [40, 95, 70], 58]]);
// s4 wide: tower and giant side by side
shot("s4", 9.6, 11.4, "morning", [[0, [-60, 40, 520], [35, 125, 40], 44], [1, [-50, 48, 470], [38, 130, 40], 44]]);
// s5 up the tower: its tip only reaches your waist
shot("s5", 11.4, 13.2, "morning", [[0, [-30, 95, 120], [10, 110, 20], 50], [1, [-38, 140, 150], [40, 140, 40], 52]]);
// s6 clouds tickle the nose
shot("s6", 13.2, 15.8, "morning", [[0, [150, 250, 215], [70, 246, 60], 34], [1, [136, 249, 188], [70, 247, 60], 30]]);
// s7 the crowd on the avenue looks up
shot("s7", 15.8, 17.8, "morning", [[0, [1.5, 0.9, 247], [8, 30, 130], 62], [1, [0.5, 0.7, 244], [12, 45, 120], 60]]);
// s8 the gendarme writes the ticket
const GD: V3 = [-2.2, 0, 236.5];
shot("s8", 17.8, 20.3, "morning", [[0, [GD[0] + 2.2, 1.35, GD[2] + 2.0], head(GD, 1.3), 40], [1, [GD[0] + 1.5, 1.45, GD[2] + 1.5], head(GD, 1.35), 36]]);
// (insert 20.3-22.7: ticket card)
// s9 giant face, sad, close
shot("s9", 22.7, 23.55, "morning", [[0, [125, 215, 170], [70, 220, 60], 30], [1, [118, 216, 158], [70, 221, 60], 27]]);
// s10 next morning: the clock rings again (orbit)
shot("s10", 23.55, 26.5, "interior", [[0, [CLK[0] - 0.45, CLK[1] + 0.2, CLK[2] - 0.45], [CLK[0], CLK[1] + 0.14, CLK[2]], 38], [0.5, [CLK[0] - 0.05, CLK[1] + 0.16, CLK[2] - 0.55], [CLK[0], CLK[1] + 0.14, CLK[2]], 34], [1, [CLK[0] + 0.25, CLK[1] + 0.12, CLK[2] - 0.38], [CLK[0], CLK[1] + 0.14, CLK[2]], 30]], 0.02);
// (insert 26.5-28.1: clock card 500 m -> 5 cm)
// s11 macro on the café table: tiny you next to the croissant
shot("s11", 28.1, 30.4, "noon", [[0, [TAB[0] + 0.55, TAB[1] + 0.12, TAB[2] + 0.42], [TAB[0] + 0.05, TAB[1] + 0.035, TAB[2] - 0.03], 40], [1, [TAB[0] + 0.42, TAB[1] + 0.08, TAB[2] + 0.3], [TAB[0] + 0.05, TAB[1] + 0.03, TAB[2] - 0.03], 36]], 0.01);
// s12 close: you eat one crumb
shot("s12", 30.4, 33.0, "noon", [[0, [TINY[0] + 0.14, TINY[1] + 0.04, TINY[2] + 0.12], [TINY[0], TINY[1] + 0.03, TINY[2]], 34], [1, [TINY[0] + 0.11, TINY[1] + 0.035, TINY[2] + 0.09], [TINY[0], TINY[1] + 0.03, TINY[2]], 30]], 0.005);
// s13 POV from the table: the waiter towers over you
shot("s13", 33.0, 34.9, "noon", [[0, [TINY[0] - 0.05, TINY[1] + 0.03, TINY[2] - 0.1], [20.4, 1.7, 301.2], 64], [1, [TINY[0] - 0.04, TINY[1] + 0.02, TINY[2] - 0.08], [20.2, 1.4, 300.9], 60]], 0.005);
// s14 the cup comes down on you
shot("s14", 34.9, 36.6, "noon", [[0, [TINY[0] + 0.3, TINY[1] + 0.03, TINY[2] + 0.26], [TINY[0], TINY[1] + 0.16, TINY[2]], 50], [1, [TINY[0] + 0.33, TINY[1] + 0.03, TINY[2] + 0.29], [TINY[0], TINY[1] + 0.09, TINY[2]], 50]], 0.005);
// s15 dive, impact, phew
shot("s15", 36.6, 38.4, "noon", [[0, [TINY[0] + 0.32, TINY[1] + 0.06, TINY[2] + 0.12], [TINY[0] + 0.05, TINY[1] + 0.03, TINY[2]], 40], [1, [TINY[0] + 0.28, TINY[1] + 0.05, TINY[2] + 0.18], [TINY[0] + 0.07, TINY[1] + 0.025, TINY[2] + 0.04], 36]], 0.005);
// s16 three hours of pavement: ultra-low tracking shot on the sidewalk
const W0: V3 = [17.6, 0.15, 296.0];
shot("s16", 38.4, 40.9, "dusk", [[0, [W0[0] + 0.28, 0.19, W0[2] + 0.05], [W0[0], 0.2, W0[2] - 0.15], 48], [1, [W0[0] + 0.3, 0.18, W0[2] - 0.12], [W0[0], 0.2, W0[2] - 0.32], 46]], 0.005);
// s17 tired, sitting on the kerb at dusk
shot("s17", 40.9, 43.4, "dusk", [[0, [W0[0] + 0.12, 0.19, W0[2] - 0.32], [W0[0], 0.18, W0[2] - 0.42], 36], [1, [W0[0] + 0.1, 0.185, W0[2] - 0.35], [W0[0], 0.18, W0[2] - 0.42], 32]], 0.005);
// (insert 43.4-46.8: clock card 5 cm -> 1,80 m, ¡POR FIN!)
// s18 out of the door, happy
const OUT0: V3 = [DOOR[0] - 0.6, 0.15, DOOR[2]], OUT1: V3 = [DOOR[0] - 7.5, 0.15, DOOR[2] - 4];
shot("s18", 46.8, 50.1, "morning", [[0, [DOOR[0] - 6, 1.6, DOOR[2] - 4.5], head(OUT0, 1.2), 44], [1, [DOOR[0] - 8.5, 1.55, DOOR[2] - 6.2], head(OUT1, 1.2), 44]]);
// s19 the face: wait...
shot("s19", 50.1, 51.6, "morning", [[0, [OUT1[0] - 1.6, 1.5, OUT1[2] - 1.4], head(OUT1, 1.3), 38], [1, [OUT1[0] - 1.1, 1.5, OUT1[2] - 0.95], head(OUT1, 1.33), 32]]);
// s20 reveal: everyone else is a giant now
shot("s20", 51.6, 54.6, "morning", [[0, [OUT1[0] - 5, 0.5, OUT1[2] - 6], [OUT1[0], 4.5, OUT1[2] + 2], 62], [1, [OUT1[0] - 13, 1.6, OUT1[2] - 15], [OUT1[0], 5.5, OUT1[2] + 3], 64]]);
// s21 the question to camera
shot("s21", 54.6, T_END, "morning", [[0, [OUT1[0] - 2.4, 1.0, OUT1[2] - 2.2], head(OUT1, 1.15), 46], [1, [OUT1[0] - 1.5, 1.2, OUT1[2] - 1.3], head(OUT1, 1.25), 40]]);

export const SHOTS = S;
export const TRACKS: Record<TrackId, Track> = Object.fromEntries(S.map((s) => [s.id, new Track(s.keys)]));
export const MOOD: Record<TrackId, string> = Object.fromEntries(S.map((s) => [s.id, s.mood]));

// 2D full-frame inserts (drawn in HTML by Inserts.tsx); the 3D is not rendered under them
export type Insert = { t0: number; t1: number; kind: "clock" | "ticket"; from?: string; to?: string; extra?: string };
export const INSERTS: Insert[] = [
  { t0: 4.2, t1: 7.1, kind: "clock", from: "1,80 m", to: "500 m" },
  { t0: 20.3, t1: 22.7, kind: "ticket" },
  { t0: 26.5, t1: 28.1, kind: "clock", from: "500 m", to: "5 cm" },
  { t0: 43.4, t1: 46.8, kind: "clock", from: "5 cm", to: "1,80 m", extra: "¡POR FIN!" },
];
export const insertAt = (t: number) => INSERTS.find((i) => t >= i.t0 && t < i.t1) ?? null;
export const shotAt = (t: number) => S.find((s) => t >= s.t0 && t < s.t1) ?? S[S.length - 1];

// ------------------------------------------------------------------------------------------------ cast
export type Role = {
  id: string; look: string; t0: number; t1: number; path: Path; perf: Perf; scale?: number; shadow?: boolean;
  hide?: (t: number) => boolean; mirror?: boolean | ((t: number) => boolean); walkAuto?: boolean; stride?: number; lift?: (t: number) => number; spin?: (t: number) => number; posFn?: (t: number) => V3;
};
const R: Role[] = [];
const role = (r: Role) => { R.push(r); return r; };
const still = (p: V3): Path => new Path([[0, p[0], p[2], p[1]]]);
const say = (a: number, b: number, e = 1): Talk => [a, b, e];

// you in the salon (s2)
role({ id: "me1", look: "you", t0: 1.8, t1: 4.3, path: still(ME), perf: { seed: 1, cues: [
  { t: 0, face: "sleepy", pose: "idle", look: [0.3, 0] },
  { t: 2.45, face: "think", pose: "chin", look: [0.5, -0.4], tilt: 6 },
  { t: 3.3, face: "shock", pose: "flail", pop: 1, look: [0, 0] },
] } });
// the giant (s3-s9)
role({ id: "giant", look: "you", t0: 7.0, t1: 23.6, path: still(G), scale: SG, shadow: false, perf: { seed: 2, cues: [
  { t: 7.0, face: "nervous", pose: "cross", look: [-0.3, 0.3] },
  { t: 8.4, face: "embarrassed", pose: "face", tilt: -5 },
  { t: 9.6, face: "doubt", pose: "point", look: [-0.7, 0.6], turn: -0.3 },
  { t: 11.4, face: "gasp", pose: "hips", look: [-0.6, 0.8], pop: 0.6 },
  { t: 13.2, face: "sly", pose: "idle", look: [0.5, -0.4], tilt: 8 },
  { t: 14.4, face: "joy", pose: "armsUp", pop: 0.8, tilt: -6 },
  { t: 22.7, face: "sad", pose: "pocket", look: [0, 0.6], tilt: 7 },
] } });
// the crowd and the gendarme on the avenue (s7-s8)
const CROWD: [string, V3, number][] = [["citizen", [-1.5, 0, 240.5], 1.0], ["lady", [3.0, 0, 241.5], -0.6], ["citizen2", [5.5, 0, 239.0], 0.4], ["painter", [-4.0, 0, 238.0], -0.2], ["lady2", [1.0, 0, 236.5], 0.8]];
CROWD.forEach(([look, p, lx], i) => role({ id: "crowd" + i, look, t0: 15.7, t1: 17.9, path: still(p), perf: { seed: 10 + i, cues: [
  { t: 15.7, face: "shock", pose: i % 2 ? "armsUp" : "point", look: [lx, -0.9], turn: lx * 0.4 },
  { t: 16.4 + i * 0.12, face: i % 2 ? "gasp" : "scared", pop: 0.7, look: [lx, -1] },
] } }));
role({ id: "gend", look: "gendarme", t0: 17.7, t1: 20.4, path: still(GD), perf: { seed: 20, cues: [
  { t: 17.7, face: "angry", pose: "holdR", propR: "papers", look: [0.4, -0.8] },
  { t: 18.6, face: "annoyed", pose: "stamp", look: [0, 0.4] },
  { t: 19.6, face: "shout", pose: "point", pop: 0.8, look: [0.6, -0.9] },
], talk: [say(19.6, 20.2)] } });
// tiny you on the café table (s11-s15)
const tinyPos = (t: number): V3 => {
  if (t < 36.75) return TINY;
  const u = Math.min(1, (t - 36.75) / 0.45), e = 1 - (1 - u) ** 3;
  return [TINY[0] + 0.07 * e, TINY[1], TINY[2] + 0.06 * e];
};
role({ id: "tiny", look: "you", t0: 28.0, t1: 38.5, hide: (t) => t > 33.0 && t < 34.9, path: still(TINY), posFn: tinyPos, scale: ST, lift: (t) => (t > 36.75 && t < 37.2 ? Math.sin(((t - 36.75) / 0.45) * Math.PI) * 0.025 : 0), perf: { seed: 3, cues: [
  { t: 28.0, face: "starry", pose: "present", look: [-0.7, 0.2], turn: -0.3 },
  { t: 29.3, face: "happy", pose: "cheer", pop: 0.6 },
  { t: 30.4, face: "joy", pose: "holdR", propR: "coin", look: [0, 0.3] },
  { t: 31.6, face: "happy", pose: "rub", tilt: 6 },
  { t: 33.0, face: "doubt", pose: "idle", look: [-0.5, -1] },
  { t: 34.9, face: "scared", pose: "flail", look: [0, -1], pop: 1 },
  { t: 36.7, face: "gasp", pose: "run", tilt: -12 },
  { t: 37.3, face: "nervous", pose: "wipe", look: [-0.6, 0] },
] } });
// the waiter brings the cup (s13)
role({ id: "waiter", look: "waiter", t0: 32.9, t1: 36.7, path: new Path([[32.9, 21.4, 302.3], [34.4, 20.3, 301.0], [36.7, 20.15, 300.85]]), walkAuto: true, perf: { seed: 21, cues: [
  { t: 32.9, face: "smile", pose: "holdR", propR: "tray", look: [-0.4, 0.5] },
  { t: 34.4, face: "neutral", pose: "give", look: [-0.6, 0.8] },
] } });
// sidewalk: tiny you walks, then sits (s16-s17)
role({ id: "tinyW", look: "you", t0: 38.3, t1: 43.5, path: new Path([[38.3, W0[0], W0[2]], [40.9, W0[0], W0[2] - 0.42]]), walkAuto: true, stride: 0.045, scale: ST, posFn: (t) => { const p = new Path([[38.3, W0[0], W0[2], 0.15], [40.9, W0[0], W0[2] - 0.42, 0.15]]).at(Math.min(t, 40.9)); return p; }, perf: { seed: 4, cues: [
  { t: 38.3, face: "bored", pose: "idle" },
  { t: 40.9, face: "sleepy", pose: "chin", sit: 1, tilt: 8, look: [0.4, -0.3] },
  { t: 42.2, face: "think", pose: "chin", sit: 1, look: [0.6, -0.6] },
] } });
// pedestrians' feet stomping past the tiny you
[["citizen", 38.2, 296.6, 293.6], ["lady", 39.3, 293.2, 297.0]].forEach(([look, t, z0, z1], i) =>
  role({ id: "ped" + i, look: look as string, t0: t as number, t1: (t as number) + 2.6, path: new Path([[t as number, 17.9 - i * 0.4, z0 as number], [(t as number) + 2.6, 17.9 - i * 0.4, z1 as number]]), walkAuto: true, perf: { seed: 30 + i, cues: [{ t: 0, face: "neutral", pose: "pocket" }] } }));
// day 3: you, normal, step out (s18-s21)
role({ id: "me2", look: "you", t0: 46.7, t1: T_END, path: new Path([[46.8, OUT0[0], OUT0[2]], [49.6, OUT1[0], OUT1[2]]]), walkAuto: true, perf: { seed: 5, cues: [
  { t: 46.8, face: "joy", pose: "wave", look: [-0.3, 0] },
  { t: 48.2, face: "happy", pose: "cheer", pop: 0.5 },
  { t: 50.1, face: "doubt", pose: "idle", look: [0.6, -0.3] },
  { t: 50.75, face: "shock", pose: "flail", pop: 1, look: [0.2, -1] },
  { t: 52.6, face: "scared", pose: "cross", look: [-0.5, -1] },
  { t: 54.6, face: "sly", pose: "shrug", look: [0, 0] },
  { t: 56.0, face: "wink", pose: "point", pop: 0.5 },
], talk: [] } });
// everyone else is huge now
const GIANTS: [string, V3, V3, number][] = [["citizen2", [OUT1[0] - 1, 0, OUT1[2] + 9], [OUT1[0] - 1, 0, OUT1[2] + 4], 5.5], ["lady", [OUT1[0] + 9, 0, OUT1[2] - 1], [OUT1[0] + 5, 0, OUT1[2] + 2], 6.5], ["gendarme", [OUT1[0] - 12, 0, OUT1[2] + 2], [OUT1[0] - 7, 0, OUT1[2] + 6], 6.0]];
GIANTS.forEach(([look, a, b, s], i) => role({ id: "big" + i, look, t0: 51.5, t1: i === 1 ? 54.6 : T_END, scale: s, shadow: false, path: new Path([[51.5, a[0], a[2]], [55.5, b[0], b[2]]]), walkAuto: true, stride: 1.1 * s, perf: { seed: 40 + i, cues: [
  { t: 51.5, face: "neutral", pose: "pocket", look: [0.3, 0.8] },
  { t: 53.0 + i * 0.3, face: "doubt", pose: "chin", look: [0, 0.9] },
] } }));
export const ROLES = R;

// ------------------------------------------------------------------------------------------------ props (Blender GLBs)
const CLK_YAW = Math.atan2(-0.6, -0.75); // face (+Z in glTF) toward the s1/s10 cameras
export type PropState = { pos: V3; rot: V3; scale: number; visible: boolean };
export function propAt(name: string, t: number): PropState {
  if (name === "clock") {
    const ring = (t < 1.9) || (t > 23.55 && t < 26.5);
    const sh = ring ? Math.sin(t * 70) * 0.09 : 0;
    return { pos: [CLK[0], CLK[1] + (ring ? Math.abs(Math.sin(t * 35)) * 0.006 : 0), CLK[2]], rot: [0, CLK_YAW + sh * 0.4, sh], scale: 1.6, visible: true };
  }
  if (name === "croissant") return { pos: CRO, rot: [0, 0.6, 0], scale: 1, visible: true };
  if (name === "cup") {
    // held by the waiter above the table, then lowered onto the spot where you stood
    const tx: V3 = [TINY[0] - 0.005, TAB[1], TINY[2] - 0.01];
    if (t < 34.9) return { pos: [tx[0], tx[1] + 0.6, tx[2]], rot: [0, 0, 0], scale: 1, visible: false };
    const u = Math.min(1, (t - 34.9) / 2.05), e = u < 0.75 ? 0.75 * (u / 0.75) ** 1.4 : 0.75 + 0.25 * (1 - (1 - (u - 0.75) / 0.25) ** 2);
    return { pos: [tx[0], tx[1] + 0.32 * (1 - e), tx[2]], rot: [0, 1.2, 0], scale: 1, visible: true };
  }
  return { pos: [0, -100, 0], rot: [0, 0, 0], scale: 1, visible: false };
}

// ------------------------------------------------------------------------------------------------ effects
export type FxDraw = { k: string; pos: V3; size: number; rot?: number; alpha?: number; add?: boolean; flat?: boolean };
export function fxAt(_s: TrackId, t: number): FxDraw[] {
  const out: FxDraw[] = [];
  // clouds drifting across the giant's face
  if (t > 13.0 && t < 15.9) for (let k = 0; k < 6; k++) {
    const x = G[0] - 70 + ((k * 31 + (t - 13) * (9 + k * 2)) % 110), y = 222 + (k % 3) * 16, z = G[2] + 14 + (k % 2) * 8;
    out.push({ k: "puff", pos: [x, y, z], size: 16 + (k % 3) * 7, alpha: 0.9 });
  }
  // "!" over the crowd
  if (t > 16.4 && t < 17.8) out.push({ k: "ex", pos: [2.5, 2.9, 240], size: 0.7 }, { k: "ex", pos: [-2.5, 2.7, 238.5], size: 0.6 });
  // sad sweat on the giant
  if (t > 22.8 && t < 23.6) out.push({ k: "sweat", pos: [G[0] + 18, 238, G[2] + 20], size: 14 });
  // crumb sparkle
  if (t > 30.5 && t < 31.5) out.push({ k: "spark", pos: [TINY[0] + 0.012, TINY[1] + 0.04, TINY[2] + 0.01], size: 0.02 * (1 - (t - 30.5)), add: true });
  // impact puff when the cup lands
  if (t > 36.8 && t < 37.8) { const u = (t - 36.8) / 1.0; for (let k = 0; k < 5; k++) out.push({ k: "dust", pos: [TINY[0] + Math.cos(k * 1.3) * 0.05 * (0.5 + u), TAB[1] + 0.01 + u * 0.02, TINY[2] + Math.sin(k * 1.3) * 0.05 * (0.5 + u)], size: 0.03 + u * 0.03, alpha: 1 - u }); }
  // "?" at the reveal
  if (t > 50.8 && t < 54.6) out.push({ k: "q", pos: [OUT1[0] - 0.4, 2.25, OUT1[2]], size: 0.45 });
  return out;
}
export const trainX = (_t: number) => 23;
void orbit;
