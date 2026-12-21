// v6 character drawer (STYLE_REF_v6): reference proportions measured at 30 fps.
// - HUGE near-round head (~1.25x torso width), very thick ink (~4 % of head width)
// - near-white face with a soft radial shade (tinted by the scene light at render time)
// - small vertical oval eyes, thick angled brow bars; ring eyes for shock; ^ arcs for happy; lids for bored/smug
// - bean torso with the costume printed on it, rubber-hose stick arms with ball hands, stick legs (no feet)
// EVERY parameter is continuous (no quantization): the canvas is redrawn every frame, so bob, sway, lean, arm and
// leg motion, head tilt/turn and lid closing are smooth at 60 fps. Only the face "drawing" (expression) swaps
// instantly, as in the references (hidden behind blinks by the performer).
// Canvas units: the character is 1000 units tall (feet at y = 1000), card is CW x CH units, origin x at CW/2.

export const CW = 900, CH = 1150, FOOT = 1100; // card units; feet line at y = FOOT (room for jumps/props below head)
export const INK = "#1b1418";
export const LW = 13;                        // main ink width (head width 320 -> ~4 %)

export type Hair = "none" | "side" | "slick" | "bowl" | "curly" | "bun" | "bald" | "tuft" | "long";
export type Hat = "none" | "fedora" | "bowler" | "top" | "kepi" | "beret" | "flatcap" | "cloche" | "conductor" | "chef" | "boater";
export type Tache = "none" | "pencil" | "walrus" | "curl" | "beard" | "stubble";
export type Suit = "suit" | "vest" | "uniform" | "stripes" | "apron" | "dress" | "overalls" | "coat" | "prison";
export type Look = {
  skin?: string; hair: Hair; hairCol: string; hat: Hat; hatCol: string; hatBand?: string; tache: Tache; tacheCol?: string;
  suit: Suit; body: string; body2: string; tie?: string; shirt?: string; belly?: number; tall?: number; glasses?: boolean; monocle?: boolean;
  grey?: number; // 0..1 grey hair streaks (old age)
};

export type Eyes = "dot" | "ring" | "happy" | "lid" | "squint" | "wide" | "closed" | "dizzy" | "money" | "star" | "angry" | "sad";
export type Mouth = "smile" | "grin" | "teeth" | "grit" | "flat" | "frown" | "o" | "open" | "smirk" | "wavy" | "shout" | "tongue" | "kiss" | "drool" | "tiny";
export type Face = { eyes: Eyes; mouth: Mouth; brow: number; browY?: number; browTilt?: number; sweat?: number; blush?: number; tear?: number; vein?: number; teethShow?: number };
/** expression library (matched to the reference faces) */
export const FACES: Record<string, Face> = {
  neutral: { eyes: "dot", mouth: "flat", brow: 0 },
  smug: { eyes: "lid", mouth: "smirk", brow: -0.35, browTilt: 0.45 },
  sly: { eyes: "lid", mouth: "smile", brow: -0.5, browTilt: 0.6 },
  happy: { eyes: "happy", mouth: "grin", brow: 0.35 },
  joy: { eyes: "happy", mouth: "open", brow: 0.5, blush: 0.6 },
  smile: { eyes: "dot", mouth: "smile", brow: 0.15 },
  grin: { eyes: "dot", mouth: "teeth", brow: 0.25 },
  manic: { eyes: "ring", mouth: "teeth", brow: 0.55 },
  shock: { eyes: "ring", mouth: "o", brow: 0.8 },
  gasp: { eyes: "ring", mouth: "open", brow: 0.85, sweat: 1 },
  scared: { eyes: "ring", mouth: "grit", brow: 0.7, sweat: 1 },
  nervous: { eyes: "dot", mouth: "wavy", brow: 0.5, browTilt: -0.6, sweat: 1 },
  angry: { eyes: "angry", mouth: "grit", brow: -0.9, vein: 1 },
  shout: { eyes: "angry", mouth: "shout", brow: -0.8 },
  annoyed: { eyes: "lid", mouth: "frown", brow: -0.45 },
  bored: { eyes: "lid", mouth: "flat", brow: 0 },
  doubt: { eyes: "squint", mouth: "wavy", brow: -0.3, browTilt: 0.9 },
  think: { eyes: "dot", mouth: "tiny", brow: 0.2, browTilt: 0.8 },
  sad: { eyes: "sad", mouth: "frown", brow: 0.4, browTilt: -0.9 },
  cry: { eyes: "closed", mouth: "wavy", brow: 0.4, browTilt: -0.9, tear: 1 },
  embarrassed: { eyes: "closed", mouth: "wavy", brow: 0.3, browTilt: -0.7, blush: 1, sweat: 1 },
  greedy: { eyes: "money", mouth: "drool", brow: 0.4 },
  starry: { eyes: "star", mouth: "open", brow: 0.6, blush: 0.4 },
  wink: { eyes: "happy", mouth: "smirk", brow: 0.2 },
  dizzy: { eyes: "dizzy", mouth: "wavy", brow: 0.3 },
  whisper: { eyes: "lid", mouth: "kiss", brow: -0.2, browTilt: 0.5 },
  determined: { eyes: "angry", mouth: "flat", brow: -0.6 },
  sleepy: { eyes: "closed", mouth: "tiny", brow: 0 },
  wide: { eyes: "wide", mouth: "tiny", brow: 0.6 },
  tongue: { eyes: "happy", mouth: "tongue", brow: 0.3 },
};

export type Hand = [number, number, number?]; // hand target relative to shoulder: dx (outward +), dy (down +), elbow bend (-1..1)
export type ArmPose = { l: Hand; r: Hand; lTop?: boolean; rTop?: boolean; lProp?: string; rProp?: string };
/** arm poses; x is OUTWARD from the body (mirrored per side), y down, in card units from the shoulder */
export const POSES: Record<string, ArmPose> = {
  idle: { l: [40, 225, 0.25], r: [40, 225, 0.25] },
  hips: { l: [95, 150, -1], r: [95, 150, -1] },
  wave: { l: [40, 225, 0.25], r: [120, -210, 0.5], rTop: true },
  point: { l: [40, 225, 0.25], r: [270, -20, 0.0] },
  pointUp: { l: [40, 225, 0.25], r: [90, -250, 0.2], rTop: true },
  shrug: { l: [160, -10, -0.9], r: [160, -10, -0.9] },
  cheer: { l: [130, -230, 0.3], r: [130, -230, 0.3], lTop: true, rTop: true },
  fists: { l: [70, 40, -0.9], r: [70, 40, -0.9] },
  hold: { l: [-30, 90, -0.6], r: [-30, 90, -0.6] },          // both hands in front holding something
  holdR: { l: [40, 225, 0.25], r: [-10, 80, -0.7] },
  give: { l: [40, 225, 0.25], r: [200, 40, 0.2] },             // offering forward
  chin: { l: [-60, 70, -0.7], r: [-30, -60, -0.9], rTop: true },
  rub: { l: [-55, 60, -0.6], r: [-55, 60, -0.6] },              // rubbing hands (greedy)
  shh: { l: [40, 225, 0.25], r: [-70, -105, -0.9], rTop: true },
  whisper: { l: [40, 225, 0.25], r: [-40, -110, -0.8], rTop: true },
  face: { l: [-70, -80, -0.9], r: [-70, -80, -0.9], lTop: true, rTop: true }, // hands over face
  flail: { l: [170, -160, 0.7], r: [190, -120, -0.5], lTop: true, rTop: true },
  run: { l: [60, 120, 0.8], r: [60, 120, 0.8] },
  pocket: { l: [20, 160, 0.4], r: [20, 160, 0.4] },
  cross: { l: [-80, 85, -0.8], r: [-80, 95, -0.8] },
  stamp: { l: [40, 225, 0.25], r: [60, -150, 0.6], rTop: true },
  count: { l: [-40, 100, -0.6], r: [20, 30, -0.8] },
  present: { l: [40, 225, 0.25], r: [230, -110, 0.3] },
  salute: { l: [40, 225, 0.25], r: [-10, -150, -0.9], rTop: true },
  beckon: { l: [40, 225, 0.25], r: [150, -40, -0.6] },
  armsUp: { l: [80, -240, 0.1], r: [80, -240, 0.1], lTop: true, rTop: true },
  bars: { l: [70, -70, -0.6], r: [70, -70, -0.6], lTop: true, rTop: true },
  sign: { l: [-20, -60, -0.8], r: [-20, -60, -0.8], lTop: true, rTop: true },
  phone: { l: [40, 225, 0.25], r: [-40, -40, -0.9], rTop: true },
  wipe: { l: [40, 225, 0.25], r: [-70, -90, -0.9], rTop: true },
  handshake: { l: [40, 225, 0.25], r: [230, 70, 0.1] },
};

export type Draw = {
  t: number;            // seconds (idle motion)
  seed: number;         // per character
  face: Face;
  talk: number;         // 0..1 mouth open amount (continuous)
  blink: number;        // 0..1 lids closed
  lookX: number; lookY: number; // -1..1 pupils
  turn: number;         // -1..1 head 3/4 turn (features shift)
  headTilt: number;     // degrees
  lean: number;         // degrees, body
  squash: number;       // >1 squashed (wider/shorter), <1 stretched
  bob: number;          // card units, body vertical offset (idle breathe, walk bob)
  armA: ArmPose; armB: ArmPose; armK: number; // pose blend A->B
  armJitter: number;    // 0..1 gesture energy (talk hand wiggle)
  walk: number;         // 0..1 walk amount
  phase: number;        // walk cycle phase (radians)
  run: number;          // 0..1 running (bigger strides, lean)
  tuck: number;         // 0..1 legs tucked (jump)
  sit: number;          // 0..1 seated
  propL?: string; propR?: string; propK?: number;
  hatOff?: number;      // hat pop height (units)
  tint?: string; tintK?: number; // painted colour wash (green with envy, red with embarrassment)
};

const rad = (d: number) => (d * Math.PI) / 180;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

type G = CanvasRenderingContext2D;
const ink = (g: G, w = LW) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; };

// ------------------------------------------------------------------ body
const TORSO_TOP = 360, TORSO_BOT = 690, HEAD_CY = 205, HEAD_RX = 162, HEAD_RY = 153;
/** bean torso outline (pear: narrower shoulders, round wide bottom) */
const torsoPath = (g: G, w: number, belly: number) => {
  const top = TORSO_TOP, bot = TORSO_BOT, sw = 92 * w, bw = (128 + 22 * belly) * w;
  g.beginPath();
  g.moveTo(-sw, top + 20);
  g.bezierCurveTo(-sw - 6, top - 22, sw + 6, top - 22, sw, top + 20);
  g.bezierCurveTo(bw + 8, top + 150, bw + 6, bot - 40, bw * 0.62, bot - 6);
  g.bezierCurveTo(bw * 0.3, bot + 10, -bw * 0.3, bot + 10, -bw * 0.62, bot - 6);
  g.bezierCurveTo(-bw - 6, bot - 40, -bw - 8, top + 150, -sw, top + 20);
  g.closePath();
};
const halfWidthAt = (y: number, w: number, belly: number) => {
  const k = Math.max(0, Math.min(1, (y - TORSO_TOP) / (TORSO_BOT - TORSO_TOP)));
  return lerp(92 * w, (128 + 22 * belly) * w, Math.sin(k * Math.PI * 0.6));
};

const costume = (g: G, L: Look, w: number) => {
  const belly = L.belly ?? 0;
  g.save(); torsoPath(g, w, belly); g.clip();
  const top = TORSO_TOP - 30, bot = TORSO_BOT + 20;
  // base + soft form shading (lighter centre-left, darker right/bottom)
  const gr = g.createLinearGradient(-150, 0, 150, 0);
  gr.addColorStop(0, shade(L.body, 1.08)); gr.addColorStop(0.45, L.body); gr.addColorStop(1, shade(L.body, 0.72));
  g.fillStyle = gr; g.fillRect(-200, top, 400, bot - top);
  const gb = g.createLinearGradient(0, TORSO_BOT - 120, 0, TORSO_BOT + 10);
  gb.addColorStop(0, "rgba(0,0,0,0)"); gb.addColorStop(1, "rgba(20,10,30,0.28)");
  g.fillStyle = gb; g.fillRect(-200, TORSO_BOT - 120, 400, 140);
  const shirt = L.shirt ?? "#f4f1ea";
  const V = (depth: number, col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(-58, top); g.lineTo(0, TORSO_TOP + depth); g.lineTo(58, top); g.closePath(); g.fill(); };
  switch (L.suit) {
    case "suit": case "coat": {
      V(150, shirt);
      if (L.tie) { g.fillStyle = L.tie; g.beginPath(); g.moveTo(-12, TORSO_TOP + 4); g.lineTo(12, TORSO_TOP + 4); g.lineTo(20, TORSO_TOP + 120); g.lineTo(0, TORSO_TOP + 150); g.lineTo(-20, TORSO_TOP + 120); g.closePath(); g.fill(); ink(g, 5); g.stroke(); }
      // lapels
      g.strokeStyle = shade(L.body, 0.55); g.lineWidth = 7; g.beginPath(); g.moveTo(-62, top + 8); g.lineTo(-4, TORSO_TOP + 160); g.lineTo(-40, TORSO_TOP + 175); g.moveTo(62, top + 8); g.lineTo(4, TORSO_TOP + 160); g.lineTo(40, TORSO_TOP + 175); g.stroke();
      g.fillStyle = shade(L.body, 0.5); for (const y of [TORSO_TOP + 205, TORSO_TOP + 255]) { g.beginPath(); g.arc(14, y, 8, 0, 7); g.fill(); }
      // breast pocket square
      g.fillStyle = "#f6f2ea"; g.beginPath(); g.moveTo(-88, TORSO_TOP + 110); g.lineTo(-58, TORSO_TOP + 104); g.lineTo(-62, TORSO_TOP + 122); g.closePath(); g.fill();
      if (L.suit === "coat") { g.strokeStyle = shade(L.body, 0.6); g.lineWidth = 6; g.beginPath(); g.moveTo(-150, TORSO_TOP + 215); g.lineTo(150, TORSO_TOP + 215); g.stroke(); }
      break;
    }
    case "vest": {
      g.fillStyle = shirt; g.fillRect(-200, top, 400, bot - top);
      g.fillStyle = L.body; g.beginPath(); g.moveTo(-200, top); g.lineTo(-40, top); g.lineTo(0, TORSO_TOP + 120); g.lineTo(40, top); g.lineTo(200, top); g.lineTo(200, TORSO_TOP + 250); g.lineTo(-200, TORSO_TOP + 250); g.fill();
      if (L.tie) { g.fillStyle = L.tie; g.beginPath(); g.moveTo(-26, TORSO_TOP + 2); g.lineTo(26, TORSO_TOP + 2); g.lineTo(0, TORSO_TOP + 24); g.fill(); g.beginPath(); g.moveTo(-26, TORSO_TOP + 2); g.lineTo(-26, TORSO_TOP + 40); g.lineTo(0, TORSO_TOP + 24); g.lineTo(26, TORSO_TOP + 40); g.lineTo(26, TORSO_TOP + 2); g.fill(); }
      g.fillStyle = INK; for (const y of [TORSO_TOP + 150, TORSO_TOP + 195, TORSO_TOP + 240]) { g.beginPath(); g.arc(0, y, 6, 0, 7); g.fill(); }
      g.fillStyle = L.body2; g.fillRect(-200, TORSO_TOP + 250, 400, 200); // trousers
      break;
    }
    case "apron": {
      g.fillStyle = L.body; g.fillRect(-200, top, 400, bot - top);
      V(90, shirt);
      if (L.tie) { g.fillStyle = L.tie; g.beginPath(); g.moveTo(-24, TORSO_TOP + 4); g.lineTo(24, TORSO_TOP + 4); g.lineTo(0, TORSO_TOP + 22); g.fill(); g.beginPath(); g.moveTo(-24, TORSO_TOP - 6); g.lineTo(-24, TORSO_TOP + 30); g.lineTo(24, TORSO_TOP - 6); g.lineTo(24, TORSO_TOP + 30); g.fill(); }
      g.fillStyle = "#f8f6f0"; g.beginPath(); g.moveTo(-95, TORSO_TOP + 150); g.lineTo(95, TORSO_TOP + 150); g.lineTo(125, bot); g.lineTo(-125, bot); g.fill();
      g.strokeStyle = "#d9d3c8"; g.lineWidth = 5; g.beginPath(); g.moveTo(-95, TORSO_TOP + 150); g.lineTo(95, TORSO_TOP + 150); g.stroke();
      break;
    }
    case "uniform": {
      g.fillStyle = L.body; g.fillRect(-200, top, 400, bot - top);
      g.fillStyle = shade(L.body, 0.75); g.beginPath(); g.moveTo(-60, top); g.lineTo(0, TORSO_TOP + 60); g.lineTo(60, top); g.fill();
      g.fillStyle = L.body2; g.fillRect(-200, TORSO_TOP + 205, 400, 26); // belt
      g.fillStyle = "#d8b24a"; g.fillRect(-16, TORSO_TOP + 203, 32, 30);
      for (const y of [TORSO_TOP + 90, TORSO_TOP + 140, TORSO_TOP + 270]) { g.beginPath(); g.arc(0, y, 8, 0, 7); g.fill(); }
      g.strokeStyle = "#d8b24a"; g.lineWidth = 6; g.beginPath(); g.moveTo(-92, TORSO_TOP + 18); g.lineTo(-58, TORSO_TOP + 8); g.moveTo(92, TORSO_TOP + 18); g.lineTo(58, TORSO_TOP + 8); g.stroke();
      break;
    }
    case "stripes": case "prison": {
      g.fillStyle = L.body; g.fillRect(-200, top, 400, bot - top);
      g.fillStyle = L.body2; for (let y = top + 30; y < bot; y += 56) g.fillRect(-200, y, 400, 26);
      if (L.suit === "prison") { g.fillStyle = "#f2efe6"; g.fillRect(-46, TORSO_TOP + 120, 92, 46); g.fillStyle = INK; g.font = "bold 34px Arial"; g.textAlign = "center"; g.fillText("1947", 0, TORSO_TOP + 156); }
      break;
    }
    case "overalls": {
      g.fillStyle = L.body2; g.fillRect(-200, top, 400, bot - top);
      g.fillStyle = L.body; g.fillRect(-80, TORSO_TOP + 90, 160, 400); g.fillRect(-200, TORSO_TOP + 230, 400, 300);
      g.fillRect(-80, top, 22, 140); g.fillRect(58, top, 22, 140);
      g.fillStyle = "#d8b24a"; g.beginPath(); g.arc(-69, TORSO_TOP + 100, 9, 0, 7); g.arc(69, TORSO_TOP + 100, 9, 0, 7); g.fill();
      g.fillStyle = "rgba(255,255,255,0.75)"; for (const [x, y] of [[-40, 520], [30, 560], [60, 470], [-70, 600]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } // paint flecks
      break;
    }
    case "dress": {
      g.fillStyle = L.body; g.fillRect(-200, top, 400, bot - top);
      g.fillStyle = L.body2; g.fillRect(-200, TORSO_TOP + 190, 400, 18);
      g.fillStyle = shade(L.body, 1.25); for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-110 + (i % 3) * 110 + (i % 2) * 20, TORSO_TOP + 260 + Math.floor(i / 3) * 60, 9, 0, 7); g.fill(); }
      g.fillStyle = shirt; g.beginPath(); g.ellipse(0, TORSO_TOP + 6, 70, 26, 0, 0, Math.PI); g.fill();
      break;
    }
  }
  g.restore();
  torsoPath(g, w, belly); ink(g); g.stroke();
};

// ------------------------------------------------------------------ head
const headPath = (g: G) => { g.beginPath(); g.ellipse(0, 0, HEAD_RX, HEAD_RY, 0, 0, Math.PI * 2); };
const skinFill = (g: G, skin: string, turn: number) => {
  const cx = -40 + turn * 30;
  const gr = g.createRadialGradient(cx, -50, 20, cx * 0.4, 0, HEAD_RX * 1.18);
  gr.addColorStop(0, shade(skin, 1.03)); gr.addColorStop(0.55, skin); gr.addColorStop(0.86, shade(skin, 0.9)); gr.addColorStop(1, shade(skin, 0.8));
  g.fillStyle = gr; headPath(g); g.fill();
};

const hairBack = (g: G, L: Look) => {
  if (L.hair === "long") { g.fillStyle = L.hairCol; g.beginPath(); g.ellipse(0, 40, HEAD_RX + 22, HEAD_RY + 40, 0, Math.PI * 1.0, Math.PI * 2.0); g.lineTo(HEAD_RX + 26, 190); g.lineTo(-HEAD_RX - 26, 190); g.closePath(); g.fill(); ink(g); g.stroke(); }
  if (L.hair === "bun") { g.fillStyle = L.hairCol; g.beginPath(); g.arc(0, -HEAD_RY - 18, 52, 0, 7); g.fill(); ink(g); g.stroke(); }
};
const hairFront = (g: G, L: Look, turn: number) => {
  const c = L.hairCol, ox = turn * 20;
  g.save(); headPath(g); g.clip();
  const streaks = (pts: number[][], col: string) => { g.strokeStyle = col; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); for (const p of pts) { g.moveTo(p[0] + ox, p[1]); g.quadraticCurveTo(p[2] + ox, p[3], p[4] + ox, p[5]); } g.stroke(); };
  const dark = shade(c, 0.62);
  switch (L.hair) {
    case "side": {
      g.fillStyle = c; g.beginPath(); g.moveTo(-200, 20); g.lineTo(-170, -30); g.bezierCurveTo(-120, -60, -40, -40, 30 + ox, -78); g.bezierCurveTo(90 + ox, -60, 140, -20, 200, 0); g.lineTo(200, -300); g.lineTo(-200, -300); g.closePath(); g.fill();
      streaks([[-110, -110, -60, -125, 0, -100], [-40, -130, 20, -140, 60, -100], [30, -140, 80, -130, 110, -80]], dark);
      break;
    }
    case "slick": {
      g.fillStyle = c; g.beginPath(); g.moveTo(-200, -10); g.bezierCurveTo(-150, -60, -60, -88, 20 + ox, -86); g.bezierCurveTo(100 + ox, -84, 160, -50, 200, -10); g.lineTo(200, -300); g.lineTo(-200, -300); g.closePath(); g.fill();
      g.fillStyle = "rgba(255,255,255,0.28)"; g.beginPath(); g.ellipse(-40 + ox, -122, 70, 12, -0.15, 0, 7); g.fill(); // shine
      streaks([[-120, -100, -40, -140, 60, -120], [-60, -95, 10, -125, 100, -105]], dark);
      g.strokeStyle = dark; g.lineWidth = 5; g.beginPath(); g.moveTo(-60 + ox, -150); g.lineTo(-48 + ox, -92); g.stroke(); // parting
      break;
    }
    case "bowl": {
      g.fillStyle = c; g.beginPath(); g.moveTo(-200, 10); g.lineTo(-150, 10); g.bezierCurveTo(-130, -60, 130, -60, 150, 10); g.lineTo(200, 10); g.lineTo(200, -300); g.lineTo(-200, -300); g.closePath(); g.fill();
      streaks([[-90, -90, -50, -110, -10, -80], [10, -100, 50, -115, 90, -80]], dark);
      break;
    }
    case "curly": {
      g.fillStyle = c; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * 0.11); g.beginPath(); g.arc(Math.cos(a) * 140 + ox, Math.sin(a) * 125 - 10, 46, 0, 7); g.fill(); }
      g.fillRect(-200, -300, 400, 170);
      break;
    }
    case "bun": case "long": {
      g.fillStyle = c; g.beginPath(); g.moveTo(-200, 40); g.bezierCurveTo(-140, -70, -20, -70, 10 + ox, -60); g.bezierCurveTo(60, -80, 150, -60, 200, 40); g.lineTo(200, -300); g.lineTo(-200, -300); g.closePath(); g.fill();
      streaks([[-100, -100, -40, -120, 10, -70], [20, -120, 70, -110, 120, -60]], dark);
      break;
    }
    case "bald": case "tuft": {
      g.fillStyle = c; g.beginPath(); g.ellipse(-HEAD_RX + 10, 10, 40, 60, 0, 0, 7); g.ellipse(HEAD_RX - 10, 10, 40, 60, 0, 0, 7); g.fill();
      g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.ellipse(-50 + ox, -110, 40, 14, -0.3, 0, 7); g.fill();
      break;
    }
  }
  if ((L.grey ?? 0) > 0 && L.hair !== "none") { g.globalAlpha = L.grey!; g.fillStyle = "#cfcfd4"; g.fillRect(-200, -300, 140, 600); g.fillRect(70, -300, 140, 600); g.globalAlpha = 1; }
  g.restore();
  if (L.hair === "tuft") { ink(g, 7); g.beginPath(); g.moveTo(-6, -HEAD_RY); g.quadraticCurveTo(-20, -HEAD_RY - 40, 10, -HEAD_RY - 50); g.moveTo(6, -HEAD_RY); g.quadraticCurveTo(20, -HEAD_RY - 30, 34, -HEAD_RY - 30); g.stroke(); }
  // hairline ink (cap edge) for solid caps
  if (L.hair === "side" || L.hair === "slick" || L.hair === "bowl" || L.hair === "bun" || L.hair === "long") {
    g.save(); headPath(g); g.clip();
    g.strokeStyle = shade(c, 0.45); g.lineWidth = 6;
    g.beginPath();
    if (L.hair === "side") { g.moveTo(-200, 20); g.lineTo(-170, -30); g.bezierCurveTo(-120, -60, -40, -40, 30 + ox, -78); g.bezierCurveTo(90 + ox, -60, 140, -20, 200, 0); }
    else if (L.hair === "slick") { g.moveTo(-200, -10); g.bezierCurveTo(-150, -60, -60, -88, 20 + ox, -86); g.bezierCurveTo(100 + ox, -84, 160, -50, 200, -10); }
    else if (L.hair === "bowl") { g.moveTo(-150, 10); g.bezierCurveTo(-130, -60, 130, -60, 150, 10); }
    else { g.moveTo(-200, 40); g.bezierCurveTo(-140, -70, -20, -70, 10 + ox, -60); g.bezierCurveTo(60, -80, 150, -60, 200, 40); }
    g.stroke(); g.restore();
  }
};

const hat = (g: G, L: Look, pop: number) => {
  if (L.hat === "none") return;
  const c = L.hatCol, band = L.hatBand ?? shade(c, 0.5);
  g.save(); g.translate(0, -pop);
  const fillInk = (col: string) => { g.fillStyle = col; g.fill(); ink(g); g.stroke(); };
  const Y = -HEAD_RY + 30; // brim line
  switch (L.hat) {
    case "fedora": {
      g.beginPath(); g.ellipse(0, Y + 6, 205, 30, 0, 0, Math.PI * 2); fillInk(shade(c, 0.85));
      g.beginPath(); g.moveTo(-122, Y); g.bezierCurveTo(-130, Y - 120, -60, Y - 138, 0, Y - 112); g.bezierCurveTo(60, Y - 138, 130, Y - 120, 122, Y); g.closePath(); fillInk(c);
      g.fillStyle = band; g.fillRect(-124, Y - 34, 248, 30); ink(g, 6); g.strokeRect(-124, Y - 34, 248, 30);
      g.strokeStyle = shade(c, 0.6); g.lineWidth = 6; g.beginPath(); g.moveTo(0, Y - 110); g.lineTo(0, Y - 60); g.stroke();
      break;
    }
    case "bowler": {
      g.beginPath(); g.ellipse(0, Y + 6, 190, 26, 0, 0, Math.PI * 2); fillInk(shade(c, 0.9));
      g.beginPath(); g.ellipse(0, Y, 128, 125, 0, Math.PI, Math.PI * 2); g.closePath(); fillInk(c);
      g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.ellipse(-50, Y - 80, 40, 18, -0.4, 0, 7); g.fill();
      g.fillStyle = band; g.fillRect(-128, Y - 26, 256, 22);
      break;
    }
    case "top": {
      g.beginPath(); g.ellipse(0, Y + 6, 190, 26, 0, 0, Math.PI * 2); fillInk(shade(c, 0.9));
      g.beginPath(); g.moveTo(-115, Y); g.lineTo(-120, Y - 230); g.lineTo(120, Y - 230); g.lineTo(115, Y); g.closePath(); fillInk(c);
      g.fillStyle = band; g.fillRect(-117, Y - 50, 234, 36);
      g.fillStyle = "rgba(255,255,255,0.2)"; g.fillRect(-90, Y - 220, 26, 160);
      break;
    }
    case "kepi": {
      g.beginPath(); g.moveTo(-118, Y + 10); g.lineTo(-108, Y - 120); g.lineTo(108, Y - 120); g.lineTo(118, Y + 10); g.closePath(); fillInk(c);
      g.fillStyle = band; g.fillRect(-114, Y - 40, 228, 40);
      g.beginPath(); g.moveTo(-60, Y + 8); g.quadraticCurveTo(0, Y + 60, 100, Y + 14); g.lineTo(60, Y + 4); g.closePath(); fillInk("#16131a"); // visor
      g.fillStyle = "#d8b24a"; g.beginPath(); g.arc(0, Y - 70, 14, 0, 7); g.fill();
      break;
    }
    case "beret": {
      g.beginPath(); g.ellipse(-20, Y - 20, 175, 62, -0.12, 0, Math.PI * 2); fillInk(c);
      ink(g, 9); g.beginPath(); g.moveTo(-20, Y - 80); g.lineTo(-14, Y - 104); g.stroke();
      break;
    }
    case "flatcap": {
      g.beginPath(); g.moveTo(-150, Y + 10); g.bezierCurveTo(-150, Y - 110, 140, Y - 110, 160, Y - 10); g.quadraticCurveTo(230, Y + 10, 200, Y + 26); g.lineTo(-150, Y + 14); g.closePath(); fillInk(c);
      g.strokeStyle = shade(c, 0.6); g.lineWidth = 5; g.beginPath(); g.moveTo(-120, Y - 30); g.quadraticCurveTo(0, Y - 70, 150, Y - 20); g.stroke();
      break;
    }
    case "cloche": {
      g.beginPath(); g.moveTo(-178, Y + 50); g.bezierCurveTo(-178, Y - 140, 178, Y - 140, 178, Y + 50); g.quadraticCurveTo(0, Y + 20, -178, Y + 50); g.closePath(); fillInk(c);
      g.fillStyle = band; g.fillRect(-170, Y - 6, 340, 26);
      g.fillStyle = "#f3d36b"; g.beginPath(); g.arc(110, Y + 6, 20, 0, 7); g.fill();
      break;
    }
    case "conductor": {
      g.beginPath(); g.moveTo(-120, Y + 6); g.lineTo(-128, Y - 96); g.lineTo(128, Y - 96); g.lineTo(120, Y + 6); g.closePath(); fillInk(c);
      g.fillStyle = band; g.fillRect(-122, Y - 36, 244, 30);
      g.beginPath(); g.moveTo(-90, Y + 6); g.quadraticCurveTo(0, Y + 50, 120, Y + 10); g.closePath(); fillInk("#16131a");
      break;
    }
    case "chef": {
      g.beginPath(); g.moveTo(-110, Y + 6); g.lineTo(-112, Y - 70); for (let i = 0; i < 4; i++) g.arc(-84 + i * 56, Y - 110, 52, Math.PI, Math.PI * 2); g.lineTo(112, Y - 70); g.lineTo(110, Y + 6); g.closePath(); fillInk("#fbfaf6");
      break;
    }
    case "boater": {
      g.beginPath(); g.ellipse(0, Y + 4, 200, 30, 0, 0, Math.PI * 2); fillInk(shade(c, 0.92));
      g.beginPath(); g.moveTo(-118, Y); g.lineTo(-114, Y - 72); g.lineTo(114, Y - 72); g.lineTo(118, Y); g.closePath(); fillInk(c);
      g.fillStyle = band; g.fillRect(-116, Y - 32, 232, 26);
      break;
    }
  }
  g.restore();
};

const tache = (g: G, L: Look, ox: number, talk: number) => {
  if (L.tache === "none") return;
  const c = L.tacheCol ?? L.hairCol, y = 58 + talk * 4;
  g.fillStyle = c; ink(g, 6);
  switch (L.tache) {
    case "pencil": { g.beginPath(); g.moveTo(ox - 58, y + 8); g.quadraticCurveTo(ox - 30, y - 8, ox, y); g.quadraticCurveTo(ox + 30, y - 8, ox + 58, y + 8); g.quadraticCurveTo(ox + 30, y + 2, ox, y + 8); g.quadraticCurveTo(ox - 30, y + 2, ox - 58, y + 8); g.fill(); break; }
    case "walrus": { g.beginPath(); g.moveTo(ox - 78, y + 34); g.bezierCurveTo(ox - 70, y - 16, ox - 10, y - 18, ox, y - 4); g.bezierCurveTo(ox + 10, y - 18, ox + 70, y - 16, ox + 78, y + 34); g.bezierCurveTo(ox + 40, y + 22, ox + 10, y + 18, ox, y + 18); g.bezierCurveTo(ox - 10, y + 18, ox - 40, y + 22, ox - 78, y + 34); g.closePath(); g.fill(); g.stroke(); break; }
    case "curl": { g.beginPath(); g.moveTo(ox, y); g.bezierCurveTo(ox - 40, y - 16, ox - 70, y + 10, ox - 64, y - 12); g.moveTo(ox, y); g.bezierCurveTo(ox + 40, y - 16, ox + 70, y + 10, ox + 64, y - 12); ink(g, 11); g.strokeStyle = c; g.stroke(); break; }
    case "beard": { g.save(); headPath(g); g.clip(); g.beginPath(); g.moveTo(-170, 30); g.quadraticCurveTo(ox, 230, 170, 30); g.quadraticCurveTo(ox, 110, -170, 30); g.fill(); g.restore(); break; }
    case "stubble": { g.fillStyle = "rgba(60,50,60,0.25)"; g.save(); headPath(g); g.clip(); g.beginPath(); g.ellipse(ox, 95, 120, 70, 0, 0, 7); g.fill(); g.restore(); break; }
  }
};

// eyes ---------------------------------------------------------------------------------------------------
const EX = 56, EY = 6;
const eye = (g: G, kind: Eyes, x: number, side: number, lookX: number, lookY: number, blink: number) => {
  const px = lookX * 7, py = lookY * 6;
  g.save(); g.translate(x, EY);
  const lid = (k: number) => { // dark lid line across the top of the eye, covering k of it
    if (k <= 0.02) return;
    g.fillStyle = shadeSkin; g.beginPath(); g.rect(-34, -40, 68, 22 + k * 40); g.fill();
    ink(g, 9); g.beginPath(); g.moveTo(-24, -18 + k * 40); g.lineTo(24, -18 + k * 40); g.stroke();
  };
  switch (kind) {
    case "dot": case "angry": case "sad": case "lid": case "wide": {
      const big = kind === "wide" ? 1.25 : 1;
      g.fillStyle = INK; g.beginPath(); g.ellipse(px, py, 12 * big, 18 * big, 0, 0, 7); g.fill();
      g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.arc(px - 4, py - 7, 3.5, 0, 7); g.fill();
      if (kind === "lid") lid(0.48 + blink * 0.52); else lid(blink);
      if (kind === "angry") { g.fillStyle = shadeSkin; g.beginPath(); g.moveTo(-30, -40); g.lineTo(30, -40); g.lineTo(30 * side, -2); g.lineTo(-30 * side, -26); g.fill(); }
      if (kind === "sad") { g.fillStyle = shadeSkin; g.beginPath(); g.moveTo(-30, -40); g.lineTo(30, -40); g.lineTo(-30 * side, -4); g.lineTo(30 * side, -24); g.fill(); }
      break;
    }
    case "ring": {
      const r = 30 * (1 - blink * 0.9);
      g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(0, 0, 30, r, 0, 0, 7); g.fill(); ink(g, 9); g.stroke();
      if (blink < 0.6) { g.fillStyle = INK; g.beginPath(); g.arc(px * 1.4, py * 1.3, 9, 0, 7); g.fill(); }
      break;
    }
    case "happy": { ink(g, 10); g.beginPath(); g.moveTo(-20, 6); g.quadraticCurveTo(0, -22, 20, 6); g.stroke(); break; }
    case "closed": { ink(g, 10); g.beginPath(); g.moveTo(-20, -2); g.quadraticCurveTo(0, 14, 20, -2); g.stroke(); break; }
    case "squint": { ink(g, 10); g.beginPath(); g.moveTo(-22 * side, -10); g.lineTo(20 * side, 0); g.lineTo(-22 * side, 10); g.stroke(); break; }
    case "dizzy": { ink(g, 6); g.beginPath(); for (let a = 0; a < 12; a += 0.3) { const r = a * 2.2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); break; }
    case "money": { g.fillStyle = "#2f9b45"; g.font = "bold 64px Georgia"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 0, 2); ink(g, 4); g.strokeText("$", 0, 2); break; }
    case "star": { g.fillStyle = "#ffd23a"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 13 : 30; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); ink(g, 6); g.stroke(); break; }
  }
  g.restore();
};
let shadeSkin = "#f3f0f2";

const mouth = (g: G, kind: Mouth, ox: number, talk: number, teeth: number) => {
  const y = 78;
  g.save(); g.translate(ox, y);
  const openD = (w: number, h: number, withTeeth: boolean) => {
    g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(0, -h * 0.15, w, 0); g.quadraticCurveTo(w * 0.9, h * 1.2, 0, h * 1.15); g.quadraticCurveTo(-w * 0.9, h * 1.2, -w, 0); g.closePath();
    g.fillStyle = "#3a1c24"; g.fill();
    g.save(); g.clip();
    g.fillStyle = "#e0606a"; g.beginPath(); g.ellipse(0, h * 1.05, w * 0.6, h * 0.42, 0, 0, 7); g.fill();
    if (withTeeth) { g.fillStyle = "#fbfaf6"; g.fillRect(-w, -4, w * 2, Math.min(h * 0.42, 26)); ink(g, 3); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * w * 0.32, -4); g.lineTo(i * w * 0.32, Math.min(h * 0.42, 26)); g.stroke(); } }
    g.restore();
    ink(g, 8); g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(0, -h * 0.15, w, 0); g.quadraticCurveTo(w * 0.9, h * 1.2, 0, h * 1.15); g.quadraticCurveTo(-w * 0.9, h * 1.2, -w, 0); g.closePath(); g.stroke();
  };
  // talking: blend toward an open shape with the talk amount (continuous)
  const tk = Math.max(0, Math.min(1, talk));
  const talkable = kind === "smile" || kind === "flat" || kind === "smirk" || kind === "frown" || kind === "tiny" || kind === "wavy" || kind === "grin";
  if (talkable && tk > 0.12) {
    const w = 26 + tk * 12, h = 10 + tk * 34;
    openD(w, h, kind === "grin" || teeth > 0.5);
  } else switch (kind) {
    case "smile": ink(g, 9); g.beginPath(); g.moveTo(-30, -2); g.quadraticCurveTo(0, 26, 30, -2); g.stroke(); break;
    case "tiny": ink(g, 9); g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(0, 6, 10, 0); g.stroke(); break;
    case "flat": ink(g, 9); g.beginPath(); g.moveTo(-22, 4); g.lineTo(22, 4); g.stroke(); break;
    case "frown": ink(g, 9); g.beginPath(); g.moveTo(-28, 14); g.quadraticCurveTo(0, -12, 28, 14); g.stroke(); break;
    case "smirk": ink(g, 9); g.beginPath(); g.moveTo(-26, 6); g.quadraticCurveTo(10, 12, 32, -10); g.stroke(); break;
    case "wavy": ink(g, 8); g.beginPath(); g.moveTo(-34, 6); for (let i = 1; i <= 8; i++) g.lineTo(-34 + i * 8.5, 6 + (i % 2 ? -8 : 8)); g.stroke(); break;
    case "o": { const r = 14 + tk * 10; g.fillStyle = "#3a1c24"; g.beginPath(); g.ellipse(0, 10, r * 0.8, r, 0, 0, 7); g.fill(); ink(g, 8); g.stroke(); break; }
    case "kiss": { ink(g, 8); g.beginPath(); g.arc(0, 8, 9, 0, 7); g.stroke(); break; }
    case "grin": openD(44, 24, true); break;
    case "teeth": {
      g.beginPath(); g.moveTo(-58, -4); g.quadraticCurveTo(0, 8, 58, -4); g.quadraticCurveTo(46, 58 + tk * 14, 0, 62 + tk * 14); g.quadraticCurveTo(-46, 58 + tk * 14, -58, -4); g.closePath();
      g.fillStyle = "#fbfaf6"; g.fill();
      g.save(); g.clip(); g.fillStyle = "#3a1c24"; g.fillRect(-60, 24 + tk * 4, 120, 6 + tk * 10); ink(g, 4); for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 16, -4); g.lineTo(i * 16, 70); g.stroke(); } g.restore();
      ink(g, 8); g.beginPath(); g.moveTo(-58, -4); g.quadraticCurveTo(0, 8, 58, -4); g.quadraticCurveTo(46, 58 + tk * 14, 0, 62 + tk * 14); g.quadraticCurveTo(-46, 58 + tk * 14, -58, -4); g.closePath(); g.stroke();
      break;
    }
    case "grit": {
      const h = 34 + tk * 8;
      g.fillStyle = "#fbfaf6"; g.beginPath(); g.roundRect(-40, -4, 80, h, 10); g.fill();
      ink(g, 4); for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 20, -4); g.lineTo(i * 20, h - 4); g.stroke(); }
      g.beginPath(); g.moveTo(-40, h / 2 - 4); g.lineTo(40, h / 2 - 4); g.stroke();
      ink(g, 8); g.beginPath(); g.roundRect(-40, -4, 80, h, 10); g.stroke();
      break;
    }
    case "open": openD(34 + tk * 6, 30 + tk * 12, false); break;
    case "shout": openD(48 + tk * 6, 44 + tk * 10, true); break;
    case "tongue": { ink(g, 9); g.beginPath(); g.moveTo(-30, -2); g.quadraticCurveTo(0, 26, 30, -2); g.stroke(); g.fillStyle = "#e0606a"; g.beginPath(); g.ellipse(10, 18, 14, 18, 0, 0, Math.PI); g.fill(); ink(g, 6); g.stroke(); break; }
    case "drool": { openD(34, 26, false); g.fillStyle = "#bfe4ff"; g.beginPath(); g.ellipse(22, 46 + tk * 6, 7, 14, 0, 0, 7); g.fill(); ink(g, 4); g.stroke(); break; }
  }
  g.restore();
};

const browBars = (g: G, f: Face, ox: number, lookY: number) => {
  if (f.eyes === "money" || f.eyes === "star" || f.eyes === "dizzy") return;
  const b = f.brow, tilt = f.browTilt ?? 0;
  const y = EY - 44 - b * 16 + lookY * 3 + (f.browY ?? 0);
  ink(g, 12);
  for (const s of [-1, 1]) {
    // angry (b<0): inner ends down; worried (tilt<0): inner ends up; asym tilt (>0): one brow raised (smug/doubt)
    const inner = b < 0 ? -b * 14 : -b * 4;
    const raise = tilt > 0 && s > 0 ? -tilt * 22 : 0;
    const wor = tilt < 0 ? tilt * 14 : 0;
    const x0 = ox + s * (EX - 26), x1 = ox + s * (EX + 26);
    g.beginPath(); g.moveTo(x0, y + inner + wor + raise); g.lineTo(x1, y - inner * 0.3 - wor * 0.4 + raise); g.stroke();
  }
};

// ------------------------------------------------------------------ props
const prop = (g: G, name: string, x: number, y: number, rot: number) => {
  g.save(); g.translate(x, y); g.rotate(rot);
  const F = (col: string) => { g.fillStyle = col; g.fill(); ink(g, 7); g.stroke(); };
  switch (name) {
    case "newspaper": {
      g.beginPath(); g.rect(-150, -200, 300, 220); F("#efe9da");
      g.fillStyle = INK; g.font = "bold 40px Georgia"; g.textAlign = "center"; g.fillText("LE MATIN", 0, -158);
      g.fillRect(-130, -146, 260, 6);
      g.font = "bold 26px Georgia"; g.fillText("LA TOUR EIFFEL", 0, -112); g.fillStyle = "#b02a22"; g.fillText("ROUILLE !", 0, -82);
      g.fillStyle = "#8a7f72"; for (let i = 0; i < 6; i++) g.fillRect(-130 + (i % 2) * 135, -60 + Math.floor(i / 2) * 22, 120, 9);
      ink(g, 4); g.beginPath(); g.moveTo(-40, -60); g.lineTo(-40, 10); g.stroke();
      break;
    }
    case "papers": { g.beginPath(); g.rect(-60, -80, 120, 160); F("#f6f2e6"); g.fillStyle = "#3c5aa8"; g.fillRect(-44, -60, 88, 12); g.fillStyle = "#9a9284"; for (let i = 0; i < 5; i++) g.fillRect(-44, -36 + i * 18, 88, 6); g.fillStyle = "#c0392b"; g.beginPath(); g.arc(26, 52, 16, 0, 7); g.fill(); break; }
    case "letter": { g.beginPath(); g.rect(-60, -40, 120, 80); F("#f6f0de"); ink(g, 5); g.beginPath(); g.moveTo(-60, -40); g.lineTo(0, 8); g.lineTo(60, -40); g.stroke(); g.fillStyle = "#b8322a"; g.beginPath(); g.arc(0, 10, 12, 0, 7); g.fill(); break; }
    case "stamp": { g.beginPath(); g.roundRect(-22, -110, 44, 90, 12); F("#7a4a2a"); g.beginPath(); g.rect(-50, -20, 100, 34); F("#3a3036"); break; }
    case "envelope": { g.beginPath(); g.rect(-80, -50, 160, 100); F("#d9c08a"); g.fillStyle = "#4f8f4a"; g.fillRect(-60, -70, 40, 30); g.fillRect(-10, -76, 40, 34); ink(g, 4); g.beginPath(); g.moveTo(-80, -50); g.lineTo(0, 8); g.lineTo(80, -50); g.stroke(); break; }
    case "money": { for (let i = 0; i < 3; i++) { g.save(); g.rotate((i - 1) * 0.25); g.beginPath(); g.rect(-70, -38, 140, 76); F("#8fc58a"); g.fillStyle = "#3d7a3a"; g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill(); g.restore(); } break; }
    case "moneybag": { g.beginPath(); g.moveTo(-30, -90); g.lineTo(30, -90); g.lineTo(18, -60); g.bezierCurveTo(110, -40, 100, 70, 0, 70); g.bezierCurveTo(-100, 70, -110, -40, -18, -60); g.closePath(); F("#c9a86a"); g.fillStyle = "#3d7a3a"; g.font = "bold 70px Georgia"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("₣", 0, 12); break; }
    case "suitcase": { g.beginPath(); g.roundRect(-110, -70, 220, 150, 18); F("#7a4a2c"); g.fillStyle = "#c79a4a"; g.fillRect(-114, -10, 228, 14); ink(g, 8); g.beginPath(); g.moveTo(-36, -70); g.lineTo(-36, -100); g.lineTo(36, -100); g.lineTo(36, -70); g.stroke(); for (const [bx, by] of [[-70, -86], [50, -94], [90, -80]]) { g.save(); g.translate(bx, by); g.rotate(bx * 0.01); g.beginPath(); g.rect(-30, -14, 60, 28); F("#8fc58a"); g.restore(); } break; }
    case "pointer": { ink(g, 10); g.strokeStyle = "#5b3a22"; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -260); g.stroke(); break; }
    case "brush": { ink(g, 12); g.strokeStyle = "#8a5a32"; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -180); g.stroke(); g.beginPath(); g.rect(-30, -250, 60, 70); F("#c9532c"); break; }
    case "sign": { ink(g, 10); g.strokeStyle = "#7a5a3a"; g.beginPath(); g.moveTo(0, 60); g.lineTo(0, -160); g.stroke(); g.beginPath(); g.rect(-130, -330, 260, 170); F("#f3ead2"); g.fillStyle = "#b02a22"; g.font = "bold 46px Georgia"; g.textAlign = "center"; g.fillText("À BAS", 0, -265); g.fillText("LA TOUR!", 0, -205); break; }
    case "whistle": { g.beginPath(); g.roundRect(-10, -14, 50, 26, 8); F("#c9c3b4"); break; }
    case "glass": { g.beginPath(); g.moveTo(-26, -70); g.lineTo(26, -70); g.lineTo(18, 10); g.lineTo(-18, 10); g.closePath(); F("rgba(220,240,255,0.7)"); g.fillStyle = "#6b3a1e"; g.fillRect(-21, -30, 42, 38); break; }
    case "cup": { g.beginPath(); g.moveTo(-34, -40); g.lineTo(34, -40); g.lineTo(26, 14); g.lineTo(-26, 14); g.closePath(); F("#fbfaf6"); g.beginPath(); g.ellipse(0, 18, 56, 10, 0, 0, 7); F("#fbfaf6"); break; }
    case "deed": { g.beginPath(); g.rect(-70, -110, 140, 190); F("#f3ead2"); g.fillStyle = INK; g.font = "bold 22px Georgia"; g.textAlign = "center"; g.fillText("CONTRAT", 0, -78); g.fillStyle = "#9a9284"; for (let i = 0; i < 5; i++) g.fillRect(-50, -60 + i * 20, 100, 6); g.fillStyle = "#b02a22"; g.beginPath(); g.arc(30, 50, 20, 0, 7); g.fill(); break; }
    case "baton": { ink(g, 14); g.strokeStyle = "#f1efe8"; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -130); g.stroke(); break; }
    case "tray": { g.beginPath(); g.ellipse(0, 0, 110, 18, 0, 0, 7); F("#c9c3b4"); g.beginPath(); g.moveTo(-20, -60); g.lineTo(20, -60); g.lineTo(14, -2); g.lineTo(-14, -2); g.closePath(); F("rgba(220,240,255,0.7)"); break; }
  }
  g.restore();
};

// ------------------------------------------------------------------ main
/** draw one character frame. Canvas must be CW x CH units (scaled by caller). */
export function drawChar(g: G, L: Look, d: Draw) {
  g.save();
  g.translate(CW / 2, FOOT - 1000); // y 0..1000 = head top region .. feet
  const sk = L.skin ?? "#f6f3f5";
  shadeSkin = sk;
  const tall = L.tall ?? 1;
  // squash/stretch about the feet
  g.translate(0, 1000); g.scale(1 / Math.sqrt(d.squash) , d.squash > 0 ? 1 / d.squash : 1); g.translate(0, -1000);
  if (tall !== 1) { g.translate(0, 1000); g.scale(1, tall); g.translate(0, -1000); }

  // ---- legs (behind torso)
  const hipY = TORSO_BOT - 40 + d.bob, legLen = 1000 - hipY;
  const run = d.run, stride = (0.42 + 0.55 * run) * d.walk;
  ink(g, 13);
  for (const s of [-1, 1]) {
    const ph = d.phase + (s > 0 ? Math.PI : 0);
    let fx = s * 40 + Math.sin(ph) * legLen * stride * 0.62;
    let fy = 1000 - Math.max(0, Math.cos(ph)) * legLen * (0.1 + 0.18 * run) * d.walk;
    // seated: feet forward/up a bit; tuck: knees up
    fy -= d.sit * 140 + d.tuck * 190; fx += d.tuck * s * 40;
    const kx = (s * 40 + fx) / 2 + (d.walk > 0.05 ? Math.cos(d.phase + (s > 0 ? Math.PI : 0)) * 20 * d.walk : 0) + d.tuck * s * 70 + d.sit * s * 30;
    const ky = (hipY + fy) / 2 - d.tuck * 60;
    g.beginPath(); g.moveTo(s * 40, hipY); g.quadraticCurveTo(kx, ky, fx, fy); g.stroke();
    // little foot nub
    g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + 14 * (s < 0 ? -1 : 1) * 0.6, fy); g.stroke();
  }

  // ---- upper body pivot (lean around hips)
  g.save();
  g.translate(0, hipY); g.rotate(rad(d.lean)); g.translate(0, -hipY + d.bob * 0.6);

  // arm drawing helper
  const pose = (side: "l" | "r"): [Hand, boolean] => {
    const A = d.armA[side], B = d.armB[side], k = d.armK;
    const top = k < 0.5 ? !!d.armA[(side + "Top") as "lTop"] : !!d.armB[(side + "Top") as "rTop"];
    return [[lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2] ?? 0, B[2] ?? 0, k)], top];
  };
  const shoulderY = TORSO_TOP + 70;
  const w = 1, belly = L.belly ?? 0;
  const armDraw = (side: "l" | "r", wantTop: boolean) => {
    const s = side === "l" ? -1 : 1;
    const [h, top] = pose(side);
    if (top !== wantTop) return;
    const sx = s * (halfWidthAt(shoulderY, w, belly) - 8), sy = shoulderY;
    // talk wiggle / idle sway
    const jig = d.armJitter * (Math.sin(d.t * 7.3 + d.seed + s) * 10);
    let hx = sx + s * h[0] + jig, hy = sy + h[1] + jig * 0.6 + Math.sin(d.t * 2 + s + d.seed) * 4;
    // walking arm swing
    if (d.walk > 0.02) { const sw = Math.sin(d.phase + (s > 0 ? 0 : Math.PI)) * (60 + 60 * d.run) * d.walk; hx += sw * 0.5 * s * 0 + sw; hy -= Math.abs(sw) * 0.2; }
    const bend = h[2] ?? 0;
    const mx = (sx + hx) / 2, my = (sy + hy) / 2, dx = hx - sx, dy = hy - sy, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const ex = mx + nx * bend * 70 * s, ey = my + ny * bend * 70 * s;
    ink(g, 12); g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, hx, hy); g.stroke();
    const pr = side === "l" ? d.propL : d.propR;
    if (pr) pending.push([pr, hx, hy, (side === "l" ? -1 : 1) * 0.15 * (d.propK ?? 0)]);
    hands.push([hx, hy]);
  };
  const pending: [string, number, number, number][] = [], hands: [number, number][] = [];
  const flushProps = () => { for (const [pr, x, y, r] of pending) prop(g, pr, x, y, r); g.fillStyle = INK; for (const [x, y] of hands) { g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); } pending.length = 0; hands.length = 0; };

  armDraw("l", false); armDraw("r", false);
  costume(g, L, w);
  flushProps();

  // ---- head
  g.save();
  const hb = Math.sin(d.t * 2.1 + d.seed) * 3;
  g.translate(d.turn * 6, HEAD_CY + hb + d.bob * 0.4);
  g.rotate(rad(d.headTilt));
  hairBack(g, L);
  skinFill(g, sk, d.turn);
  if (d.tint && (d.tintK ?? 0) > 0) { g.save(); headPath(g); g.clip(); g.globalAlpha = Math.min(1, d.tintK!) * 0.75; g.fillStyle = d.tint; g.fillRect(-200, -200, 400, 400); g.restore(); }
  hairFront(g, L, d.turn);
  headPath(g); ink(g); g.stroke();
  const f = d.face, ox = d.turn * 48;
  // blush
  if ((f.blush ?? 0) > 0) { g.fillStyle = `rgba(240,110,120,${0.45 * f.blush!})`; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(ox + s * 92, 52, 34, 18, 0, 0, 7); g.fill(); } }
  if (L.glasses) { ink(g, 7); for (const s of [-1, 1]) { g.beginPath(); g.arc(ox + s * EX, EY, 32, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(ox - EX + 32, EY); g.lineTo(ox + EX - 32, EY); g.stroke(); }
  for (const s of [-1, 1]) eye(g, f.eyes, ox + s * EX, s, d.lookX, d.lookY, d.blink);
  if (L.monocle) { ink(g, 6); g.beginPath(); g.arc(ox + EX, EY, 34, 0, 7); g.stroke(); g.beginPath(); g.moveTo(ox + EX + 30, EY + 16); g.quadraticCurveTo(ox + EX + 60, EY + 90, ox + EX + 40, EY + 150); g.stroke(); }
  browBars(g, f, ox, d.lookY);
  tache(g, L, ox, d.talk);
  mouth(g, f.mouth, ox + 4, d.talk, f.teethShow ?? 0);
  if ((f.sweat ?? 0) > 0) { g.save(); g.translate(ox + 130, -60 + Math.sin(d.t * 3) * 6); g.fillStyle = "#9fd6ff"; g.beginPath(); g.moveTo(0, -26); g.bezierCurveTo(18, 0, 16, 22, 0, 22); g.bezierCurveTo(-16, 22, -18, 0, 0, -26); g.fill(); ink(g, 5); g.stroke(); g.restore(); }
  if ((f.tear ?? 0) > 0) { for (const s of [-1, 1]) { g.fillStyle = "#9fd6ff"; g.beginPath(); g.ellipse(ox + s * EX, EY + 40 + ((d.t * 80) % 60), 9, 14, 0, 0, 7); g.fill(); } }
  if ((f.vein ?? 0) > 0) { ink(g, 8); g.strokeStyle = "#c0392b"; const vx = ox + 92, vy = -78; g.beginPath(); for (const a of [0.6, 2.2, 3.8, 5.4]) { g.moveTo(vx + Math.cos(a) * 8, vy + Math.sin(a) * 8); g.lineTo(vx + Math.cos(a) * 26, vy + Math.sin(a) * 26); } g.stroke(); }
  hat(g, L, d.hatOff ?? 0);
  g.restore();

  armDraw("l", true); armDraw("r", true);
  flushProps();
  g.restore();
  g.restore();
}

// ------------------------------------------------------------------ cast
export const LOOKS: Record<string, Look> = {
  you: { hair: "tuft", hairCol: "#2a1e1a", hat: "none", hatCol: "#000", tache: "none", suit: "stripes", body: "#ff7a2a", body2: "#1f8a8a" },
  lustig: { hair: "slick", hairCol: "#1f1a22", hat: "fedora", hatCol: "#4a4f5c", hatBand: "#22202a", tache: "pencil", suit: "suit", body: "#3b4458", body2: "#2a3040", tie: "#b03030", shirt: "#f5f3ee" },
  lustigOld: { hair: "slick", hairCol: "#2a262c", grey: 0.55, hat: "none", hatCol: "#000", tache: "pencil", tacheCol: "#8d8a90", suit: "prison", body: "#e9e6dc", body2: "#45464f" },
  poisson: { hair: "bald", hairCol: "#7a5136", hat: "bowler", hatCol: "#5a3b26", hatBand: "#2c1d14", tache: "walrus", tacheCol: "#7a5136", suit: "vest", body: "#8a5a34", body2: "#4b3a30", tie: "#2f5e9a", shirt: "#f3efe4", belly: 1 },
  dealer2: { hair: "side", hairCol: "#a5683a", hat: "top", hatCol: "#26222c", tache: "curl", tacheCol: "#7a4a2a", suit: "suit", body: "#4d6b4a", body2: "#33452f", tie: "#e0b040", monocle: true },
  dealer3: { hair: "bowl", hairCol: "#d8c27a", hat: "boater", hatCol: "#e8d49a", hatBand: "#b03030", tache: "none", suit: "suit", body: "#8c3b3b", body2: "#5a2626", tie: "#22202a", glasses: true },
  dealer4: { hair: "curly", hairCol: "#3a2a22", hat: "flatcap", hatCol: "#6f6a5e", tache: "beard", tacheCol: "#3a2a22", suit: "coat", body: "#6b5a7a", body2: "#4a3e56", tie: "#d8d0c0", belly: 0.6 },
  dealer5: { hair: "tuft", hairCol: "#7c7c86", hat: "bowler", hatCol: "#3c3c46", tache: "stubble", suit: "suit", body: "#c08a3a", body2: "#7a5626", tie: "#3b6aa8", glasses: false },
  gendarme: { hair: "side", hairCol: "#3a2a22", hat: "kepi", hatCol: "#1e2a4e", hatBand: "#b8322a", tache: "walrus", tacheCol: "#3a2a22", suit: "uniform", body: "#24335e", body2: "#141a30" },
  gendarme2: { hair: "bowl", hairCol: "#a06a3a", hat: "kepi", hatCol: "#1e2a4e", hatBand: "#b8322a", tache: "none", suit: "uniform", body: "#24335e", body2: "#141a30" },
  waiter: { hair: "slick", hairCol: "#3a2a22", hat: "none", hatCol: "#000", tache: "curl", tacheCol: "#3a2a22", suit: "apron", body: "#22202a", body2: "#111", tie: "#16131a", shirt: "#f7f5f0" },
  painter: { hair: "side", hairCol: "#c46a2a", hat: "beret", hatCol: "#2a2f4a", tache: "none", suit: "overalls", body: "#e8e2d2", body2: "#3b6aa8" },
  painter2: { hair: "bowl", hairCol: "#2a2226", hat: "flatcap", hatCol: "#8a7a5a", tache: "stubble", suit: "stripes", body: "#f2efe6", body2: "#2a4a8a" },
  lady: { hair: "bun", hairCol: "#6a3a2a", hat: "cloche", hatCol: "#b84a5a", hatBand: "#3a1a22", tache: "none", suit: "dress", body: "#d98a6a", body2: "#7a3a2a" },
  lady2: { hair: "long", hairCol: "#e0b860", hat: "none", hatCol: "#000", tache: "none", suit: "dress", body: "#5a8ab8", body2: "#2a4a6a" },
  citizen: { hair: "side", hairCol: "#5a3a26", hat: "flatcap", hatCol: "#4a4a52", tache: "none", suit: "vest", body: "#5a6a3a", body2: "#3a3a3a", shirt: "#e9e2d0" },
  citizen2: { hair: "tuft", hairCol: "#8a8a92", hat: "bowler", hatCol: "#2e2a30", tache: "walrus", tacheCol: "#c8c8cc", suit: "coat", body: "#5a4a3a", body2: "#3a2e24", tie: "#7a2222", belly: 0.8 },
  conductor: { hair: "side", hairCol: "#2a2226", hat: "conductor", hatCol: "#22283e", hatBand: "#d8b24a", tache: "walrus", tacheCol: "#2a2226", suit: "uniform", body: "#2c3450", body2: "#1a1e2e" },
  official: { hair: "bald", hairCol: "#6a6a72", hat: "top", hatCol: "#1e1c22", tache: "beard", tacheCol: "#b9b6bc", suit: "coat", body: "#2a2a34", body2: "#1a1a20", tie: "#f2efe6", glasses: true, belly: 0.7 },
};
