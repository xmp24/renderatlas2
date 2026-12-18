import React from 'react';
import {AbsoluteFill, useCurrentFrame, Easing} from 'remotion';
import {Stage, Actor, flagWave, FLAGS} from './Stage';
import {MapLayer} from './MapLayer';
import {at, fr, end, wd, lin, pop, Face, txt, Pill, DateCard, COL, W, H, hash, FONTS, Swipe, clamp, SC, beatK} from './lib';
import G from './geo.json';
import BTL from './beats.json';
import {setBeats} from './lib';
import {Confetti, PhotoCard, CurveArrow as CArrow, Stamp as StampFx, FlagDefs} from './Fx';

// ---------- reparto (nuevo para este vídeo) ----------
const JEF = {outfit: 'colonial', top: '#5a3b26', vest: '#b8342e', hat: 'hair', hair: '#c4683f', hairStyle: 'queue', shoes: '#2b1f1c'};
const MON = {outfit: 'colonial', top: '#2c3f66', vest: '#d9c9a0', hat: 'wig', hairStyle: 'queue'};
const NAP = {outfit: 'napoleon', hat: 'bicorne', hair: '#2a1d16'};
const TAL = {outfit: 'colonial', top: '#4a2a5a', vest: '#e8dcc0', hat: 'wig', hairStyle: 'queue', trimCol: '#e6e2d6'};
const LIV = {outfit: 'colonial', top: '#3e4f3a', vest: '#caa35c', hat: 'wig', hairStyle: 'queue'};
const FARM = {outfit: 'overalls', top: '#e8d7b0', pants: '#5d7a9a', hat: 'flatcap', hatCol: '#6b5a48', beard: '#6b4a2a'};
const SOLD = {outfit: 'soldierfr', hat: 'tricorn', hatCol: '#1c1c24'};
const CROWD = [
  {outfit: 'colonial', top: '#7a2f2f', vest: '#e0c890', hat: 'tricornwig', hairStyle: 'queue'},
  {outfit: 'dress', top: '#3d6b8e', hairStyle: 'bun', hair: '#4a2e1e', hat: 'hair'},
  {outfit: 'apron', top: '#efe2c4', hat: 'flatcap', hatCol: '#4b3a2a'},
  {outfit: 'colonial', top: '#2f5a3a', vest: '#d9c9a0', hat: 'tricorn'},
  {outfit: 'dress', top: '#9a4f6e', hairStyle: 'long', hair: '#6b3a1e', hat: 'hair'},
  {outfit: 'tee', top: '#c79a4a', pants: '#4a3a2a', hat: 'curly', hair: '#1e1714'},
  {outfit: 'colonial', top: '#30304a', vest: '#c9a35c', hat: 'wig', hairStyle: 'queue'},
];

// movimiento propio de cada personaje (ritmo y amplitud distintos)
const idle = (f: number, seed: number, extra: any = {}) => {
  const sp = 14 + hash(seed) * 10, ph = hash(seed + 1) * 6;
  const per = 80 + Math.floor(hash(seed + 2) * 70), b = (f + Math.floor(hash(seed + 3) * per)) % per;
  return {squash: Math.sin(f / sp + ph) * 0.014 + beatK(f + Math.floor(hash(seed) * 4), 3 + hash(seed) * 3) * (0.018 + hash(seed + 5) * 0.012), headTilt: Math.sin(f / (sp * 1.7) + ph) * 2.5, blink: b < 4, look: Math.sin(f / (sp * 2.3) + ph) * 0.3, ...extra};
};
const arm = (f: number, t: number, a: string, b: string, d = 7) => (f < t ? a : f > t + d ? b : {a, b, t: Easing.out(Easing.back(1.4))((f - t) / d)});
const talk = (f: number, a: number, b: number) => (f > a && f < b ? (Math.sin(f * 0.85) > 0 ? 0.8 : 0.3) : 0);
const camK = (f: number, a: number, b: number, c0: number[], c1: number[]) => { const k = lin(f, a, b, 0, 1, Easing.inOut(Easing.quad)); return {x: c0[0] + (c1[0] - c0[0]) * k, y: c0[1] + (c1[1] - c0[1]) * k, z: c0[2] + (c1[2] - c0[2]) * k}; };
// mundo -> pantalla
const scr = (cam: any, x: number, y: number) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2];

// globo de diálogo con pictogramas (sin inventar frases de personajes reales)
const Bubble: React.FC<{f: number; t: number; out: number; x: number; y: number; children: any; flip?: boolean}> = ({f, t, out, x, y, children, flip}) => {
  const p = pop(f, t, 9) * (f > out ? lin(f, out, out + 6, 1, 0) : 1);
  if (p <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${p})`, transformOrigin: flip ? '80% 100%' : '20% 100%'}}>
      <div style={{background: '#fff', border: '6px solid #1a1210', borderRadius: 40, padding: '18px 30px', boxShadow: '0 8px 0 rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', gap: 16, fontFamily: 'PF, Georgia, serif', fontWeight: 900, fontSize: 52, color: '#1a1210'}}>{children}</div>
      <div style={{position: 'absolute', bottom: -30, [flip ? 'right' : 'left']: 50, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: '34px solid #1a1210'}} />
    </div>
  );
};
const LouisianaIcon: React.FC<{s?: number; col?: string}> = ({s = 1, col = COL.fr}) => {
  const g: any = G;
  return <svg width={160 * s} height={150 * s} viewBox={`${g.bb.lp[0]} ${g.bb.lp[1]} ${g.bb.lp[2] - g.bb.lp[0]} ${g.bb.lp[3] - g.bb.lp[1]}`}><path d={g.lp} fill={col} stroke="#111" strokeWidth={28} /></svg>;
};
const PinIcon = () => <svg width={60} height={70} viewBox="-30 -60 60 70"><path d="M0,8 C-6,-10 -24,-22 -24,-36 A24,24 0 1 1 24,-36 C24,-22 6,-10 0,8Z" fill="#e02424" stroke="#111" strokeWidth={5} /><circle cy={-36} r={9} fill="#fff" /></svg>;
const NameTag: React.FC<{f: number; t: number; out: number; x: number; y: number; name: string}> = ({f, t, out, x, y, name}) => {
  const p = pop(f, t, 12) * (f > out ? lin(f, out, out + 6, 1, 0) : 1);
  if (p <= 0.001) return null;
  return <div style={{position: 'absolute', left: Math.max(260, Math.min(W - 260, x)), top: H - 130, transform: `translate(-50%,0) scale(${p})`, ...txt(52), whiteSpace: 'nowrap'}}>{name}</div>;
};

// ---------- documento (estilo pergamino) ----------
const Doc: React.FC<{f: number; a: number; b: number; title: string; date: string; stamp: string; stampCol: string; stampT: number; left: {col: string; mood: any}; right: {col: string; mood: any}; sign?: number}> = ({f, a, b, title, date, stamp, stampCol, stampT, left, right, sign}) => {
  const k = pop(f, a + 4, 12), sw = Math.sin(f / 40) * 1.2;
  const sp = pop(f, stampT, 7);
  const blob = (side: number, c: any, seed: number) => {
    const p = pop(f, a + 10 + seed * 4, 10);
    return (
      <div style={{position: 'absolute', [side < 0 ? 'left' : 'right']: -180 + 170 * p, top: 330 + Math.sin(f / (17 + seed * 4)) * 14 - beatK(f + seed * 2, 4) * 18, width: 360, height: 360, borderRadius: '46% 54% 50% 50%', background: c.col, border: '7px solid #111', transform: `rotate(${side * 8}deg)`}}>
        <svg width={360} height={360} style={{position: 'absolute', inset: 0}}><g transform={`translate(${side < 0 ? 250 : 110},170)`}><Face f={f} size={150} mood={c.mood} appear={a + 10 + seed * 4} seed={seed + 20} look={[side < 0 ? 1 : -1, 0]} /></g></svg>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(20,60,80,.35), rgba(5,20,30,.72))', backdropFilter: 'blur(6px)'}}>
      <AbsoluteFill style={{transformOrigin: '50% 72%', transform: `scale(${1 + 0.28 * lin(f, a + 14, stampT - 4) - 0.2 * lin(f, stampT - 4, stampT + 6) + 0.02 * Math.sin(f / 37)}) translate(${Math.sin(f / 53) * 12}px,${Math.cos(f / 47) * 8}px)`}}>
      {blob(-1, left, 1)}{blob(1, right, 2)}
      <div style={{position: 'absolute', left: W / 2, top: H / 2, width: 640, height: 820, transform: `translate(-50%,-50%) scale(${0.5 + 0.5 * k}) rotate(${(1 - k) * -14 + sw}deg)`,
        background: 'radial-gradient(ellipse at 40% 30%, #f7ead0, #e2c991 75%, #c9a868)', border: '3px solid #8a6a3a', borderRadius: 8, boxShadow: '0 30px 60px rgba(0,0,0,.6)', padding: '60px 56px', boxSizing: 'border-box', textAlign: 'center'}}>
        <div style={{fontFamily: 'Fell, Georgia, serif', fontSize: 64, color: '#2a1a0c', lineHeight: 1.05}}>{title}</div>
        <div style={{fontFamily: 'Fell, Georgia, serif', fontStyle: 'italic', fontSize: 44, color: '#4a3218', marginTop: 16}}>{date}</div>
        {Array.from({length: 9}).map((_, i) => <div key={i} style={{height: 6, margin: '22px auto 0', width: `${70 + hash(i + title.length) * 25}%`, background: '#7a5c32', opacity: 0.45, borderRadius: 3, clipPath: `inset(0 ${100 - clamp((f - a - 8 - i * 2) / 10) * 100}% 0 0)`}} />)}
        {sign !== undefined && <svg width={420} height={90} style={{marginTop: 26}}><path d="M10,60 C40,10 60,80 90,40 S140,10 160,55 S220,70 240,30 S300,20 320,60 S380,50 410,35" fill="none" stroke="#1d1208" strokeWidth={5} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - lin(f, sign, sign + 24))} /></svg>}
      </div>
      </AbsoluteFill>
      {sp > 0.001 && <div style={{position: 'absolute', left: W / 2 + 90, top: H / 2 + 190, transform: `translate(-50%,-50%) rotate(-14deg) scale(${2.4 - 1.4 * sp})`, opacity: clamp(sp * 1.4), border: `10px solid ${stampCol}`, borderRadius: 16, padding: '6px 34px', fontFamily: 'PF, Georgia, serif', fontWeight: 900, fontSize: 96, color: stampCol, letterSpacing: 6, mixBlendMode: 'multiply'}}>{stamp}</div>}
    </AbsoluteFill>
  );
};

// nota de la misión: tachón rojo + círculo verde dibujados a mano
const MissionNote: React.FC<{f: number; a: number; cross: number}> = ({f, a, cross}) => {
  const k = pop(f, a + 2, 11);
  const c1 = lin(f, cross, cross + 10), c2 = lin(f, cross + 10, cross + 26);
  return (
    <div style={{position: 'absolute', left: 120, top: 120, width: 620, height: 420, transform: `scale(${k}) rotate(${-5 + Math.sin(f / 30)}deg)`, transformOrigin: '0 0',
      background: 'radial-gradient(ellipse at 40% 30%, #f7ead0, #e2c991 75%, #c9a868)', boxShadow: '0 24px 50px rgba(0,0,0,.55)', borderRadius: 6, padding: '34px 40px', boxSizing: 'border-box'}}>
      <div style={{fontFamily: 'Fell, Georgia, serif', fontSize: 44, color: '#4a3218', fontStyle: 'italic'}}>Mission:</div>
      <div style={{position: 'relative', fontFamily: 'Fell, Georgia, serif', fontSize: 64, color: '#2a1a0c', marginTop: 10}}>Buy New Orleans
        <svg style={{position: 'absolute', left: -10, top: 22, overflow: 'visible'}} width={520} height={40}><path d="M0,22 C120,8 300,34 510,14" fill="none" stroke="#c41b22" strokeWidth={9} strokeLinecap="round" strokeDasharray={540} strokeDashoffset={540 * (1 - c1)} /></svg></div>
      <div style={{position: 'relative', fontFamily: 'PF, Georgia, serif', fontWeight: 900, fontSize: 58, color: '#1f7a34', marginTop: 34, opacity: lin(f, cross + 8, cross + 14)}}>ALL OF LOUISIANA?!
        <svg style={{position: 'absolute', left: -30, top: -26, overflow: 'visible'}} width={620} height={120}><path d="M300,6 C560,0 600,96 300,104 C40,108 -10,20 280,10" fill="none" stroke="#25a244" strokeWidth={8} strokeLinecap="round" strokeDasharray={1500} strokeDashoffset={1500 * (1 - c2)} /></svg></div>
    </div>
  );
};

// ---------- escenas con personajes ----------
type Scene = {a: number; b: number; render: (f: number) => React.ReactNode; see?: boolean};
const scenes = (): Scene[] => {
  const L: Scene[] = [];
  const S = (a: number, b: number, render: (f: number) => React.ReactNode, see = false) => L.push({a, b, render, see});

  // s03: Jefferson solo quería una ciudad
  S(at('s03'), end('s03'), (f) => {
    const cam = camK(f, at('s03'), end('s03'), [960, 560, 1.0], [900, 520, 1.16]);
    const up = wd('s03', 'one');
    return <>
      <Stage f={f} set="study" photo="ph/bg_study.jpg" cam={cam} actors={[{o: JEF, x: 860, y: 1010, s: 1.0, opts: idle(f, 1, {expr: f < wd('s03', 'never') ? 'smirk' : f < up ? 'think' : 'grin', L: 'hip', R: arm(f, up - 4, 'chin', 'holdUp'), propR: f > up ? 'paper' : null})}]} />
      <NameTag f={f} t={at('s03', 0.3)} out={end('s03') - 6} x={scr(cam, 860, 1010)[0]} y={scr(cam, 860, 1010)[1] + 10} name="Thomas Jefferson" />
      <PhotoCard f={f} t={at('s03')} out={wd('s03', 'never') - 2} src="ph/card_jefferson.jpg" caption="Thomas Jefferson" w={520} h={640} rot={-5} />
      <Bubble f={f} t={up} out={end('s03') - 4} x={scr(cam, 980, 300)[0]} y={scr(cam, 980, 300)[1]}><PinIcon /><span>New Orleans</span></Bubble>
    </>;
  });
  // s06a: granjero bajando el río
  S(at('s06'), fr('s06', 0.47), (f) => {
    const bx = lin(f, at('s06'), fr('s06', 0.47), 380, 1000, (x) => x);
    const cam = {x: bx + 220, y: 560, z: 1.05};
    const boat = (g: CanvasRenderingContext2D, ff: number) => {
      const y = 900 + Math.sin(ff / 9) * 6;
      g.beginPath(); g.moveTo(bx - 330, y); g.lineTo(bx + 380, y); g.lineTo(bx + 340, y + 70); g.lineTo(bx - 300, y + 70); g.closePath(); g.fillStyle = '#7a4a24'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#2e211d'; g.stroke();
      for (let i = 0; i < 6; i++) { const x = bx - 290 + i * 46, yy = y - 2; g.beginPath(); g.roundRect(x - 0, yy - 90 - (i % 2) * 0, 0, 0, 0); }
      for (let i = 0; i < 7; i++) { const x = bx + 90 + (i % 4) * 66, yy = y - 64 - Math.floor(i / 4) * 64; g.beginPath(); g.roundRect(x, yy, 58, 64, 18); g.fillStyle = '#9a6232'; g.fill(); g.lineWidth = 5; g.stroke(); g.beginPath(); g.moveTo(x, yy + 20); g.lineTo(x + 58, yy + 20); g.moveTo(x, yy + 44); g.lineTo(x + 58, yy + 44); g.lineWidth = 4; g.stroke(); }
      g.beginPath(); g.moveTo(bx - 120, y - 520); g.lineTo(bx - 210 - Math.sin(ff / 12) * 30, y + 160); g.lineWidth = 12; g.strokeStyle = '#2e211d'; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#a8743f'; g.stroke();
    };
    return <>
      <Stage f={f} set="river" photo="ph/bg_river.jpg" cam={cam} extra={boat} actors={[{o: FARM, x: bx - 130, y: 900 + Math.sin(f / 9) * 6, s: 0.62, opts: idle(f, 7, {expr: 'grin', L: 'staff', R: 'staff'}), flip: false}]} />
      <Pill f={f} t={wd('s06', 'kentucky')} x={420} y={180} bg="#fff">Kentucky</Pill>
      <Pill f={f} t={wd('s06', 'tennessee')} x={960} y={130} bg="#fff">Tennessee</Pill>
      <Pill f={f} t={wd('s06', 'ohio')} x={1500} y={180} bg="#fff">Ohio</Pill>
    </>;
  });
  // s09a: tratado secreto
  S(at('s09'), fr('s09', 0.55), (f) => <Doc f={f} a={at('s09')} b={fr('s09', 0.55)} title="Treaty of San Ildefonso" date="October 1800" stamp="SECRET" stampCol="#b3121b" stampT={wd('s09', 'secretly')} left={{col: COL.sp, mood: 'smug'}} right={{col: COL.fr, mood: 'happy'}} />, true);
  // s10: Napoleón
  S(at('s10'), end('s10'), (f) => {
    const cam = camK(f, at('s10'), end('s10'), [960, 600, 1.12], [960, 520, 1.0]);
    const pt = wd('s10', 'dreamed');
    return <>
      <Stage f={f} set="palace" photo="ph/bg_palace.jpg" cam={cam} actors={[{o: NAP, x: 960, y: 1020, s: 1.02, opts: idle(f, 3, {expr: f < pt ? 'smirk' : 'smugsmile', L: 'hip', R: arm(f, pt, 'hip', 'point'), weight: 1.05})}]} />
      <PhotoCard f={f} t={at('s10')} out={wd('s10', 'dreamed') - 4} src="ph/card_napoleon.jpg" caption="Napoleon Bonaparte" w={500} h={680} rot={4} from={-1} />
      <NameTag f={f} t={wd('s10', 'napoleon')} out={end('s10') - 6} x={scr(cam, 960, 1020)[0]} y={scr(cam, 960, 1020)[1] + 6} name="Napoleon Bonaparte" />
    </>;
  });
  // s12a: Jefferson envía a Monroe
  S(at('s12'), fr('s12', 0.52), (f) => {
    const cam = camK(f, at('s12'), fr('s12', 0.52), [980, 560, 1.0], [1020, 540, 1.1]);
    const tb = wd('s12', 'buy');
    return <>
      <Stage f={f} set="study" photo="ph/bg_study.jpg" cam={cam} actors={[
        {o: JEF, x: 690, y: 1010, s: 0.96, opts: idle(f, 1, {expr: 'stern', L: 'hip', R: arm(f, wd('s12', 'sent'), 'hang', 'point'), talk: talk(f, tb - 4, tb + 30)})},
        {o: MON, x: 1270, y: 1020, s: 0.96, flip: true, opts: idle(f, 4, {expr: f < tb ? 'neutral' : 'grin', L: arm(f, tb + 6, 'hang', 'hold'), propL: f > tb + 6 ? 'briefcase' : null, R: 'hang'})},
      ]} />
      <NameTag f={f} t={wd('s12', 'monroe')} out={fr('s12', 0.52) - 6} x={scr(cam, 1270, 1020)[0]} y={scr(cam, 1270, 1020)[1] + 6} name="James Monroe" />
      <Bubble f={f} t={tb - 2} out={fr('s12', 0.52) - 4} x={scr(cam, 820, 330)[0]} y={scr(cam, 820, 330)[1]}><span>Buy</span><PinIcon /><span>New Orleans</span></Bubble>
    </>;
  });
  // s14b: la fiebre amarilla destruye al ejército
  S(fr('s14', 0.5), end('s14'), (f) => {
    const a = fr('s14', 0.5);
    const cam = camK(f, a, end('s14'), [960, 560, 1.12], [960, 560, 1.0]);
    const xs = [520, 820, 1120, 1420];
    const actors: Actor[] = xs.map((x, i) => {
      const tf = wd('s14', 'wiped') + i * 5;
      return {o: SOLD, x, y: 1000 + (i % 2) * 24, s: 0.74, opts: idle(f, 30 + i, {expr: f > tf ? 'shock' : 'nervous', L: 'hang', R: i % 2 ? 'staff' : 'hang', propR: i % 2 ? 'musket' : null, squash: Math.sin(f / (5 + i)) * 0.03})};
    });
    const fall = (g: CanvasRenderingContext2D, ff: number) => {
      for (let i = 0; i < 60; i++) { const x = (hash(i) * 2000 + Math.sin(ff / 4 + i) * 30), y = 300 + hash(i + 7) * 500 + Math.cos(ff / 5 + i * 2) * 20; g.fillStyle = '#1a1a1a'; g.beginPath(); g.ellipse(x, y, 4, 2.5, 0, 0, 7); g.fill(); }
    };
    return <>
      <Stage f={f} set="camp" photo="ph/bg_haiti.jpg" cam={cam} actors={actors} extra={fall} tint="rgba(90,160,40,.10)" />
      <Pill f={f} t={wd('s14', 'yellow')} x={960} y={150} bg="#f6e05a">YELLOW FEVER</Pill>
    </>;
  });
  // s15: Napoleón furioso, necesita dinero
  S(at('s15'), end('s15'), (f) => {
    const cam = camK(f, at('s15'), end('s15'), [960, 540, 1.0], [960, 500, 1.18]);
    const ang = wd('s15', 'war'), mon = wd('s15', 'money');
    const shake = f > ang && f < ang + 12 ? Math.sin(f * 3) * 6 : 0;
    return <>
      <Stage f={f} set="palace" photo="ph/bg_palace.jpg" cam={{...cam, x: cam.x + shake}} actors={[{o: NAP, x: 960, y: 1020, s: 1.02, opts: idle(f, 3, {expr: f < ang ? 'stern' : 'angry', L: arm(f, ang, 'hip', 'up'), R: arm(f, ang + 3, 'hip', 'up'), squash: f > ang ? Math.abs(Math.sin(f / 4)) * -0.03 : 0})}]} />
      <Bubble f={f} t={ang} out={end('s15') - 4} x={scr(cam, 1180, 280)[0]} y={scr(cam, 1180, 280)[1]}><span style={{color: '#b3121b'}}>WAR</span><span>vs</span><span style={{color: '#b3121b'}}>BRITAIN</span></Bubble>
      <Pill f={f} t={mon} x={960} y={920} bg="#7dff8a" size={64}>$ $ $</Pill>
    </>;
  });
  // s16: Talleyrand y Livingston
  S(at('s16'), end('s16'), (f) => {
    const cam = camK(f, at('s16'), end('s16'), [960, 560, 1.0], [1000, 540, 1.1]);
    const q = wd('s16', 'what');
    return <>
      <Stage f={f} set="salon" photo="ph/bg_salon.jpg" cam={cam} actors={[
        {o: TAL, x: 590, y: 1030, s: 0.95, opts: idle(f, 11, {expr: f < q ? 'smirk' : 'sly', L: 'hip', R: arm(f, q - 3, 'hang', 'point'), talk: talk(f, q, q + 40)})},
        {o: LIV, x: 1330, y: 1030, s: 0.95, flip: true, opts: idle(f, 12, {expr: f < q + 20 ? 'neutral' : 'shock', L: 'hang', R: arm(f, q + 22, 'hang', 'mouth')})},
      ]} />
      <PhotoCard f={f} t={wd('s16', 'talleyrand') - 4} out={wd('s16', 'robert') - 2} src="ph/card_talleyrand.jpg" caption="Talleyrand" x={560} w={420} h={560} rot={-6} from={-1} />
      <PhotoCard f={f} t={wd('s16', 'robert') - 2} out={wd('s16', 'what') - 4} src="ph/card_livingston.jpg" caption="Robert Livingston" x={1360} w={420} h={560} rot={5} />
      <NameTag f={f} t={wd('s16', 'talleyrand')} out={q - 2} x={scr(cam, 590, 1030)[0]} y={scr(cam, 590, 1030)[1] + 6} name="Talleyrand" />
      <NameTag f={f} t={wd('s16', 'robert')} out={q - 2} x={scr(cam, 1330, 1030)[0]} y={scr(cam, 1330, 1030)[1] + 6} name="Robert Livingston" />
      <Bubble f={f} t={q} out={end('s16') + 10} x={scr(cam, 760, 300)[0]} y={scr(cam, 760, 300)[1]}><span>ALL of</span><LouisianaIcon s={0.7} /><span style={{color: '#2f8a3a'}}>$ ?</span></Bubble>
    </>;
  });
  // s17a: Livingston en shock
  S(at('s17'), fr('s17', 0.45), (f) => {
    const cam = camK(f, at('s17'), fr('s17', 0.45), [1250, 520, 1.25], [1300, 470, 1.7]);
    return <><Stage f={f} set="salon" photo="ph/bg_salon.jpg" cam={cam} actors={[
      {o: TAL, x: 590, y: 1030, s: 0.95, opts: idle(f, 11, {expr: 'smugsmile', L: 'hip', R: 'hip'})},
      {o: LIV, x: 1330, y: 1030, s: 0.95, flip: true, opts: idle(f, 12, {expr: 'shock', L: 'up', R: 'up', squash: Math.sin(f / 3) * 0.02})},
    ]} /><MissionNote f={f} a={at('s17')} cross={wd('s17', 'now')} /></>;
  });
  // s19: tratado firmado
  S(at('s19'), end('s19'), (f) => <Doc f={f} a={at('s19')} b={end('s19')} title="Louisiana Purchase Treaty" date="April 30, 1803" stamp="SIGNED" stampCol="#1f7a34" stampT={wd('s19', 'napoleon') - 6} sign={at('s19', 0.8)} left={{col: COL.fr, mood: f > wd('s19', 'money') ? 'happy' : 'smug'}} right={{col: COL.us, mood: f > wd('s19', 'west') ? 'happy' : 'normal'}} />, true);
  // s20: ¿es constitucional?
  S(at('s20'), end('s20'), (f) => {
    const cam = camK(f, at('s20'), end('s20'), [960, 560, 1.0], [880, 500, 1.2]);
    const good = wd('s20', 'too');
    return <>
      <Stage f={f} set="study" photo="ph/bg_study.jpg" cam={cam} actors={[{o: JEF, x: 860, y: 1010, s: 1.0, opts: idle(f, 1, {expr: f < wd('s20', 'constitution') ? 'think' : f < good ? 'nervous' : 'grin', L: f < good ? 'hip' : arm(f, good, 'hip', 'thumb'), R: arm(f, wd('s20', 'constitution'), 'hang', 'holdUp'), propR: f > wd('s20', 'constitution') ? 'scroll' : null})}]} />
      <Bubble f={f} t={wd('s20', 'constitution') + 4} out={good - 2} x={scr(cam, 1000, 300)[0]} y={scr(cam, 1000, 300)[1]}><span style={{fontFamily: 'Fell, Georgia, serif', fontWeight: 400}}>Constitution</span><span style={{color: '#b3121b', fontSize: 80}}>?</span></Bubble>
      <Bubble f={f} t={good} out={end('s20') + 8} x={scr(cam, 1000, 300)[0]} y={scr(cam, 1000, 300)[1]}><span style={{color: '#2f8a3a', fontSize: 70}}>✓</span><LouisianaIcon s={0.6} col={COL.us} /></Bubble>
    </>;
  });
  // s21: cambio de bandera en Nueva Orleans
  S(at('s21'), end('s21'), (f) => {
    const cam = camK(f, at('s21'), end('s21'), [960, 520, 1.12], [960, 560, 1.0]);
    const down = wd('s21', 'down'), up = wd('s21', 'went');
    const fy = lin(f, down - 14, down + 16, 300, 640), uy = lin(f, up - 10, up + 28, 640, 300);
    const cheer = f > up + 10;
    const pole = (g: CanvasRenderingContext2D, ff: number) => {
      g.beginPath(); g.moveTo(1290, 980); g.lineTo(1290, 270); g.lineWidth = 14; g.strokeStyle = '#2e211d'; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#d9d2c2'; g.stroke();
      g.beginPath(); g.arc(1290, 266, 14, 0, 7); g.fillStyle = '#d9b24a'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#2e211d'; g.stroke();
      if (f < down + 18) flagWave(g, 1298, fy, 260, 170, ff, FLAGS.fr);
      if (f > up - 12) flagWave(g, 1298, uy, 260, 170, ff + 7, FLAGS.us15);
    };
    const actors: Actor[] = CROWD.map((o, i) => {
      const x = 280 + i * 230 + (i % 2) * 40, y = 1020 + (i % 2) * 40;
      const seed = 40 + i, ct = up + 10 + Math.floor(hash(i) * 10);
      return {o, x, y, s: 0.64, flip: x > 960, opts: idle(f, seed, {expr: f > ct ? (i % 3 ? 'beam' : 'laugh') : 'neutral', L: f > ct ? (Math.sin(f / (4 + hash(i) * 3)) > 0 ? 'up' : 'wave') : 'hang', R: f > ct && i % 2 ? 'wave' : 'hang', squash: f > ct ? Math.abs(Math.sin(f / (3 + hash(i) * 2))) * -0.04 : 0})};
    });
    return <>
      <Stage f={f} set="square" photo="ph/bg_square.jpg" cam={cam} extra={pole} actors={actors} />
      <Pill f={f} t={at('s21', 0.3)} x={960} y={120} bg="#7dff8a" out={wd('s21', 'december') - 4}>Senate: APPROVED ✓</Pill>
      <PhotoCard f={f} t={wd('s21', 'december') - 4} out={wd('s21', 'french') - 2} src="ph/card_flag.jpg" caption="New Orleans, December 1803" w={560} h={700} rot={-3} />
      <Confetti f={f} t={wd('s21', 'went') + 12} />
      <DateCard f={f} t={wd('s21', 'december')} out={end('s21') - 2} big="Dec 20, 1803" small="NEW ORLEANS" />
    </>;
  });
  return L;
};

let SCN: Scene[] | null = null;
export const Video: React.FC = () => {
  const f = useCurrentFrame();
  setBeats((BTL as any).beats, (BTL as any).down);
  SCN = SCN || scenes();
  const act = SCN.filter((s) => f >= s.a && f <= s.b + 10);
  // ¿la capa del mapa está tapada del todo? (ahorra render)
  const covered = act.some((s) => !s.see && f >= s.a + 10 && f <= s.b - 9);
  return (
    <AbsoluteFill style={{background: '#0c2c45'}}>
      <style>{FONTS}</style>
      {!covered && <MapLayer f={f} />}
      {act.map((s, i) => {
        const next = SCN!.find((n) => n.a >= s.b - 2 && n.a <= s.b + 2);
        const b = next ? s.b + 9 : s.b + 9;
        return <Swipe key={s.a} f={f} a={s.a} b={b}>{s.render(f)}</Swipe>;
      })}
      {/* grano ligero */}
      <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.06, background: `repeating-linear-gradient(${(f * 37) % 180}deg, #000 0 1px, transparent 1px 3px)`}} />
    </AbsoluteFill>
  );
};
